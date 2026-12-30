// Main process: the transparent strip window at the bottom of the screen,
// the menu window, the tray icon and saving.
import { app, BrowserWindow, ipcMain, screen, globalShortcut, shell, net, powerMonitor } from 'electron';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { loadSave, writeSave } from './store.js';
import { isOpenAtLogin, setOpenAtLogin, startedAtLogin } from './login.js';
import { normalize } from '../game/save.js';
import { createTray } from './tray.js';
import { stringsFor } from '../game/i18n.js';
import { x11Args } from './platform.js';
import { updateFrom } from '../game/version.js';
import { tutorialStep } from '../game/tutorial.js';

const STRIP_HEIGHT = 220; // room above the ground for flying
const dir = import.meta.dirname;
const preload = join(dir, '..', 'preload.cjs');

let stage = null;
let menu = null;
let save = null;
let trayCtl = null;
let strings = null;
let ignoring = null;

// The window system is picked before this file runs, so changing it takes a restart.
const x11 = x11Args(process);
if (x11) {
  app.relaunch({ args: x11, execPath: process.env.APPIMAGE || process.execPath });
  app.exit(0);
  process.exit(0);
}

// A second copy just asks the first one to show its menu (see 'second-instance') and stops here.
if (!app.requestSingleInstanceLock()) {
  app.exit(0);
  process.exit(0);
}

/** No navigation and no new windows: the app's pages are all it ever shows. */
function lockDown(win) {
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
}

function stripBounds() {
  const { workArea } = screen.getPrimaryDisplay();
  return {
    x: workArea.x,
    y: workArea.y + workArea.height - STRIP_HEIGHT,
    width: workArea.width,
    height: STRIP_HEIGHT,
  };
}

function setIgnoreMouse(ignore) {
  if (!stage || ignore === ignoring) return;
  ignoring = ignore;
  stage.setIgnoreMouseEvents(ignore, { forward: true });
}

/**
 * The strip lives on one normal desktop, never over a full-screen app.
 * macOS puts a new window on the Space that is active when it first shows.
 * An app without a Dock icon (LSUIElement / dock.hide) may put it on a
 * full-screen Space, on top of that app's text. A normal app may not: its
 * window goes to a desktop Space. So the strip is shown while the app is
 * still a normal app, and the Dock icon is hidden only after that. `onShown`
 * runs once the strip is on screen.
 */
function createStage(onShown = () => {}) {
  stage = new BrowserWindow({
    ...stripBounds(),
    show: false,
    transparent: true,
    frame: false,
    resizable: false,
    movable: false,
    hasShadow: false,
    skipTaskbar: true,
    focusable: false,
    acceptFirstMouse: true, // macOS: the first click on the pet counts, it is not eaten by window activation
    backgroundColor: '#00000000',
    webPreferences: { preload, contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  lockDown(stage);
  stage.setAlwaysOnTop(true, 'floating');
  setIgnoreMouse(true);
  stage.loadFile(join(dir, '..', 'renderer', 'stage.html'));
  stage.once('ready-to-show', () => {
    stage.showInactive();
    if (process.platform === 'darwin') app.dock?.hide(); // menu bar only from now on
    onShown();
  });
  stage.on('closed', () => (stage = null));
  if (process.env.DH_DEBUG) {
    stage.webContents.on('console-message', (e) => console.log('[stage]', e.message));
  }
  // Dev helper: DH_SNAPSHOT=out.png DH_SNAPSHOT_JS="code" npm start
  // runs optional code in the page, saves a picture of the strip and quits.
  if (process.env.DH_SNAPSHOT) {
    stage.webContents.once('did-finish-load', async () => {
      await new Promise((r) => setTimeout(r, 1500));
      if (process.env.DH_SNAPSHOT_JS && !app.isPackaged) await stage.webContents.executeJavaScript(process.env.DH_SNAPSHOT_JS);
      await new Promise((r) => setTimeout(r, Number(process.env.DH_SNAPSHOT_WAIT || 2500)));
      const target = process.env.DH_SNAPSHOT_MENU ? (openMenu(), await new Promise((r) => setTimeout(r, 1500)), menu) : stage;
      if (process.env.DH_SNAPSHOT_MENU_JS && !app.isPackaged) {
        await target.webContents.executeJavaScript(process.env.DH_SNAPSHOT_MENU_JS);
        await new Promise((r) => setTimeout(r, 1200));
      }
      // a virtual display may drop its GPU process mid-picture: try again, but never hang
      for (let left = 5; left > 0; left--) {
        try {
          const img = await target.webContents.capturePage();
          writeFileSync(process.env.DH_SNAPSHOT, img.toPNG());
          return app.quit();
        } catch (e) {
          console.error('snapshot failed:', e.message);
          await new Promise((r) => setTimeout(r, 3000));
        }
      }
      app.exit(1);
    });
  }
}

// The menu: pick an animal, feed it, chase / keyboard toggles and settings.
function openMenu() {
  if (menu) return menu.show(), menu.focus();
  menu = new BrowserWindow({
    width: 720,
    height: 730,
    useContentSize: true,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    title: strings.menuTitle,
    backgroundColor: '#f7efd9',
    webPreferences: { preload, contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  lockDown(menu);
  menu.setMenuBarVisibility(false);
  menu.loadFile(join(dir, '..', 'renderer', 'menu.html'));
  menu.on('closed', () => (menu = null));
  if (process.env.DH_DEBUG) menu.once('show', () => console.log('[menu] shown', menu.getBounds(), menu.isVisible()));
  if (process.platform === 'darwin') app.focus({ steal: true });
  stage?.webContents.send('cmd', { type: 'menu-opened' });
}

/** The menu page tells us how tall it is (some languages need more room). */
function fitMenuHeight(h) {
  if (!menu || !Number.isFinite(h)) return;
  const max = screen.getDisplayMatching(menu.getBounds()).workAreaSize.height - 40;
  const height = Math.round(Math.max(400, Math.min(max, h)));
  const [w, now] = menu.getContentSize();
  if (height === now) return;
  menu.setContentSize(w, height);
  // keep the whole window on screen (Quit and Sound are at the bottom)
  const area = screen.getDisplayMatching(menu.getBounds()).workArea;
  const b = menu.getBounds();
  const y = Math.max(area.y, Math.min(b.y, area.y + area.height - b.height));
  if (y !== b.y) menu.setPosition(b.x, y);
}

const menuState = () => ({
  save,
  strings,
  following,
  controlling,
  login: isOpenAtLogin(),
  controlShortcut: CONTROL_SHORTCUT,
  update,
});

// ---- "a new version is out" (notify only: the menu shows a button that
// opens the release page; nothing is downloaded or installed) -------------------
const RELEASES = 'https://api.github.com/repos/bluegreensun/dijitalhayvan/releases/latest';
// Dev helper: DH_FAKE_UPDATE=9.9.9 pretends that version is out.
let update = process.env.DH_FAKE_UPDATE ? { version: process.env.DH_FAKE_UPDATE, url: 'https://github.com/bluegreensun/dijitalhayvan/releases' } : null; // { version, url }
async function checkForUpdate() {
  if (!app.isPackaged && !process.env.DH_UPDATE_CHECK) return; // not while developing
  try {
    const res = await net.fetch(RELEASES, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'dijitalhayvan-update-check' } });
    if (!res.ok) return;
    const next = updateFrom(await res.json(), app.getVersion());
    if (JSON.stringify(next) !== JSON.stringify(update)) (update = next), refreshMenu();
  } catch {
    // offline or GitHub unreachable: try again later
  }
}
const refreshMenu = () => menu?.webContents.send('menu:state', menuState());

const command = (type, value) => stage?.webContents.send('cmd', { type, value });
const stringsOf = (s) => stringsFor(s.lang || app.getLocale());

// ---- the mouse ----------------------------------------------------------------
// The strip lets clicks through to the desktop, except where the page says
// something is clickable (the pet, the ground, the tutorial ×). The page sends
// those rectangles; here we watch the real cursor and switch click-through on
// and off. This does not depend on the OS forwarding mouse moves to an
// unfocused window, which is unreliable on macOS.
let hit = { rects: [], hold: false };
let following = false;
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

setInterval(() => {
  if (!stage) return;
  const p = screen.getCursorScreenPoint();
  const b = stage.getBounds();
  const local = { x: p.x - b.x, y: p.y - b.y };
  setIgnoreMouse(!(hit.hold || hit.rects.some((r) => inside(local, r))));
  if (following) stage.webContents.send('cursor', local);
}, 33);

// A strip hidden behind a full-screen app has its timers slowed down. Focus time
// must not depend on that, so while a session runs the strip gets a nudge each second.
setInterval(() => save?.work.session?.running && command('beat'), 1000);

function setFollow(on) {
  following = on;
  stage?.webContents.send('follow', on);
  trayCtl?.rebuild();
  refreshMenu();
}

// ---- keyboard control: arrow keys are grabbed only while this is on ----------
export const CONTROL_SHORTCUT = 'CommandOrControl+Alt+P';
const CONTROL_KEYS = ['Left', 'Right', 'Up', 'Down', 'Space', 'Escape'];
let controlling = false;
function setControl(on) {
  controlling = on;
  for (const key of CONTROL_KEYS) {
    if (!on) globalShortcut.unregister(key);
    else globalShortcut.register(key, () => (key === 'Escape' ? setControl(false) : stage?.webContents.send('key', key)));
  }
  stage?.webContents.send('control', on);
  trayCtl?.rebuild();
  refreshMenu();
}

let saveTimer = null;
function persistSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => writeSave(save), 1000);
}

ipcMain.handle('stage:ready', () => ({ save, strings }));
ipcMain.handle('menu:get', menuState);
ipcMain.on('stage:open-menu', openMenu);
ipcMain.on('menu:select', (_e, kind) => stage?.webContents.send('select', kind));
function setLogin(on) {
  setOpenAtLogin(on);
  trayCtl?.rebuild();
  refreshMenu();
}

ipcMain.on('menu:cmd', (_e, msg) => {
  if (!msg || typeof msg.type !== 'string') return;
  const { type, value } = msg;
  if (type === 'follow') return setFollow(!!value);
  if (type === 'control') return setControl(!!value);
  if (type === 'login') return setLogin(!!value);
  if (type === 'quit') return app.quit();
  if (type === 'update') return update && shell.openExternal(update.url).catch(() => {});
  if (type === 'size') return fitMenuHeight(value);
  command(type, value);
});
const isRect = (r) => r && ['x', 'y', 'w', 'h'].every((k) => Number.isFinite(r[k]));
ipcMain.on('stage:hit', (_e, next) => {
  if (!next || !Array.isArray(next.rects)) return;
  hit = { rects: next.rects.filter(isRect), hold: next.hold === true };
});
ipcMain.on('stage:save', (_e, raw) => {
  if (!raw || typeof raw !== 'object') return;
  const next = normalize(raw); // whatever the page sends, only a valid save is kept
  const menuChanged = next.active !== save.active || next.mode !== save.mode || next.lang !== save.lang || next.theme !== save.theme;
  const langChanged = next.lang !== save.lang;
  save = next;
  persistSoon();
  if (langChanged) {
    strings = stringsOf(save);
    stage?.webContents.send('strings', strings);
    menu?.setTitle(strings.menuTitle);
    menu?.webContents.reload();
  } else refreshMenu();
  if (menuChanged) trayCtl?.rebuild();
});

app.whenReady().then(() => {
  save = loadSave();
  strings = stringsOf(save);
  // Open the menu by itself only on the first run (tutorial not finished), so
  // new players find it; afterwards only the tray, the Menu button or a
  // right-click opens it. Also stops it popping up at every login on macOS,
  // where "started at login" cannot always be told apart.
  const firstRun = tutorialStep(save.tutorial) !== null;
  createStage(() => firstRun && !startedAtLogin() && openMenu());
  trayCtl = createTray({
    command,
    openMenu,
    getSave: () => save,
    getStrings: () => strings,
    isFollowing: () => following,
    setFollow,
    isControlling: () => controlling,
    setControl,
    controlShortcut: CONTROL_SHORTCUT,
    isLogin: isOpenAtLogin,
    setLogin,
  });
  globalShortcut.register(CONTROL_SHORTCUT, () => setControl(!controlling));
  if (save.follow) setFollow(true);

  // the graphics process restarted: give it a moment, then have both windows draw everything again
  app.on('child-process-gone', (_e, { type }) => {
    if (type !== 'GPU') return;
    setTimeout(() => {
      command('redraw');
      if (menu && !menu.isDestroyed()) menu.webContents.reload();
    }, 1500);
  });

  // the computer goes to sleep: a running session pauses right away
  powerMonitor.on('suspend', () => command('focus', { do: 'sleep' }));

  checkForUpdate();
  setInterval(checkForUpdate, 6 * 60 * 60 * 1000); // and every six hours

  const reposition = () => stage?.setBounds(stripBounds());
  screen.on('display-metrics-changed', reposition);
  screen.on('display-added', reposition);
  screen.on('display-removed', reposition);
});

app.on('second-instance', openMenu);
// Dev helper: `kill -USR2 <pid>` opens the menu as if the tray icon was clicked.
if (process.env.DH_DEBUG) process.on('SIGUSR2', () => (console.log('[menu] open requested'), openMenu()));
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('before-quit', () => {
  clearTimeout(saveTimer);
  if (save) writeSave(save);
});
// Keep running in the tray when the menu window is closed.
app.on('window-all-closed', () => {});
