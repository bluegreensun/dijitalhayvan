// Main process: the transparent strip window at the bottom of the screen,
// the stable window, the tray menu and saving.
import { app, BrowserWindow, ipcMain, screen } from 'electron';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { loadSave, writeSave } from './store.js';
import { createTray } from './tray.js';
import { stringsFor } from '../game/i18n.js';

const STRIP_HEIGHT = 220; // room above the ground for flying
const dir = import.meta.dirname;
const preload = join(dir, '..', 'preload.cjs');

let stage = null;
let stable = null;
let save = null;
let trayCtl = null;
let strings = null;
let ignoring = null;

if (!app.requestSingleInstanceLock()) app.quit();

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
  // forward: true keeps mouse-move events coming so the page can tell
  // when the cursor is over the pet and take the mouse back.
  stage.setIgnoreMouseEvents(ignore, { forward: true });
}

function createStage() {
  stage = new BrowserWindow({
    ...stripBounds(),
    transparent: true,
    frame: false,
    resizable: false,
    movable: false,
    hasShadow: false,
    skipTaskbar: true,
    focusable: false,
    backgroundColor: '#00000000',
    webPreferences: { preload, contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  stage.setAlwaysOnTop(true, 'floating');
  stage.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  setIgnoreMouse(true);
  stage.loadFile(join(dir, '..', 'renderer', 'stage.html'));
  stage.on('closed', () => (stage = null));
  if (process.env.DH_DEBUG) {
    stage.webContents.on('console-message', (e) => console.log('[stage]', e.message));
  }
  // Dev helper: DH_SNAPSHOT=out.png DH_SNAPSHOT_JS="code" npm start
  // runs optional code in the page, saves a picture of the strip and quits.
  if (process.env.DH_SNAPSHOT) {
    stage.webContents.once('did-finish-load', async () => {
      await new Promise((r) => setTimeout(r, 1500));
      if (process.env.DH_SNAPSHOT_JS) await stage.webContents.executeJavaScript(process.env.DH_SNAPSHOT_JS);
      await new Promise((r) => setTimeout(r, Number(process.env.DH_SNAPSHOT_WAIT || 2500)));
      const target = process.env.DH_SNAPSHOT_STABLE ? (openStable(), await new Promise((r) => setTimeout(r, 1500)), stable) : stage;
      const img = await target.webContents.capturePage();
      writeFileSync(process.env.DH_SNAPSHOT, img.toPNG());
      app.quit();
    });
  }
}

function openStable() {
  if (stable) return stable.show(), stable.focus();
  stable = new BrowserWindow({
    width: 600,
    height: 500,
    resizable: false,
    title: strings.stableTitle,
    backgroundColor: '#f7efd9',
    webPreferences: { preload, contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  stable.setMenuBarVisibility(false);
  stable.loadFile(join(dir, '..', 'renderer', 'stable.html'));
  stable.on('closed', () => (stable = null));
  if (process.platform === 'darwin') app.focus({ steal: true });
}

const command = (type, value) => stage?.webContents.send('cmd', { type, value });

let saveTimer = null;
function persistSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => writeSave(save), 1000);
}

ipcMain.handle('stage:ready', () => ({ save, strings }));
ipcMain.handle('stable:get', () => ({ save, strings }));
ipcMain.on('stage:ignore-mouse', (_e, ignore) => setIgnoreMouse(!!ignore));
ipcMain.on('stage:save', (_e, next) => {
  const activeChanged = next.active !== save.active || next.mode !== save.mode;
  save = next;
  persistSoon();
  stable?.webContents.send('stable:update', save);
  if (activeChanged) trayCtl?.rebuild();
});
ipcMain.on('stable:select', (_e, kind) => stage?.webContents.send('select', kind));

app.whenReady().then(() => {
  if (process.platform === 'darwin') app.dock?.hide(); // lives in the menu bar only
  strings = stringsFor(app.getLocale());
  save = loadSave();
  createStage();
  trayCtl = createTray({ strings, command, openStable, getSave: () => save });

  const reposition = () => stage?.setBounds(stripBounds());
  screen.on('display-metrics-changed', reposition);
  screen.on('display-added', reposition);
  screen.on('display-removed', reposition);
});

app.on('second-instance', openStable);
app.on('before-quit', () => {
  clearTimeout(saveTimer);
  if (save) writeSave(save);
});
// Keep running in the tray when the stable window is closed.
app.on('window-all-closed', () => {});
