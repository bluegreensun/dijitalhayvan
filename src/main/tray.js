// Menu bar / system tray icon and its menu.
import { LANGS } from '../game/i18n.js';
import { Tray, Menu, nativeImage } from 'electron';
import { ANIMALS, canChangeMode } from '../game/animals.js';

// 16x16 paw print, drawn at 2x for sharp retina menus.
const PAW = [
  '................',
  '....##....##....',
  '...####..####...',
  '...####..####...',
  '....##....##....',
  '.##..........##.',
  '####........####',
  '####..####..####',
  '.##..######..##.',
  '.....######.....',
  '....########....',
  '...##########...',
  '...##########...',
  '....###..###....',
  '................',
  '................',
];

/**
 * macOS tints a black template image itself. Windows and Linux show the icon as
 * it is, on a light or a dark bar: there the paw is orange with a dark edge.
 */
function pawIcon() {
  const mac = process.platform === 'darwin';
  const paw = (x, y) => PAW[y >> 1]?.[x >> 1] === '#';
  const size = 32;
  const buf = Buffer.alloc(size * size * 4); // BGRA, transparent
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      if (paw(x, y)) buf.set(mac ? [0, 0, 0, 255] : [71, 166, 255, 255], (y * size + x) * 4);
      else if (!mac && [-1, 0, 1].some((dy) => [-1, 0, 1].some((dx) => paw(x + dx, y + dy)))) buf.set([24, 36, 74, 255], (y * size + x) * 4);
  const img = nativeImage.createFromBitmap(buf, { width: size, height: size, scaleFactor: 2 });
  if (mac) img.setTemplateImage(true); // tinted for light/dark menu bars
  return img;
}

/**
 * Click opens the menu window; right-click shows a quick menu.
 * @param {object} h handlers from main.js: command(type, value), openMenu(),
 *   getSave(), getStrings(), isFollowing(), setFollow(on), isControlling(),
 *   setControl(on), controlShortcut
 */
export function createTray(h) {
  const tray = new Tray(pawIcon());
  let quickMenu = null;
  tray.on('click', () => {
    if (process.env.DH_DEBUG) console.log('[tray] click');
    h.openMenu();
  });
  tray.on('right-click', () => quickMenu && tray.popUpContextMenu(quickMenu));

  const rebuild = () => {
    const t = h.getStrings();
    tray.setToolTip(t.appName);
    const save = h.getSave();
    const a = ANIMALS[save.active];
    const modeEditable = canChangeMode(save.active);
    const login = h.isLogin();
    quickMenu = Menu.buildFromTemplate([
        { label: `${t.names[save.active]}`, enabled: false },
        { label: `🐾 ${t.openMenu}`, click: h.openMenu },
        { type: 'separator' },
        { label: `🍖 ${t.feed}`, click: () => h.command('feed') },
        { label: `🏃 ${t.run}`, click: () => h.command('run') },
        { label: `🪽 ${t.fly}`, enabled: !!a.canFly, click: () => h.command('fly') },
        { label: `🌊 ${t.swim}`, enabled: !!a.canSwim, click: () => h.command('swim') },
        { type: 'separator' },
        { label: `🧶 ${t.follow}`, type: 'checkbox', checked: h.isFollowing(), click: (i) => h.setFollow(i.checked) },
        {
          label: `⌨️ ${t.control}`,
          type: 'checkbox',
          checked: h.isControlling(),
          accelerator: h.controlShortcut,
          registerAccelerator: false, // registered globally in main.js
          click: (i) => h.setControl(i.checked),
        },
        { type: 'separator' },
        {
          label: modeEditable ? t.ground : t.groundLocked,
          submenu: ['grass', 'water'].map((m) => ({
            label: t[m],
            type: 'radio',
            checked: save.mode === m,
            enabled: modeEditable,
            click: () => h.command('mode', m),
          })),
        },
        {
          label: t.themeTitle,
          submenu: [['original', t.themeOriginal], ['gaza', t.themeGaza]].map(([theme, label]) => ({
            label,
            type: 'radio',
            checked: (save.theme || 'original') === theme,
            click: () => h.command('theme', theme),
          })),
        },
        { label: `💡 ${t.showTutorial}`, click: () => h.command('tutorial') },
        {
          label: t.language,
          submenu: [[null, t.system], ...LANGS].map(([lang, label]) => ({
            label,
            type: 'radio',
            checked: save.lang === lang,
            click: () => h.command('lang', lang),
          })),
        },
        { type: 'separator' },
        {
          label: t.openAtLogin,
          type: 'checkbox',
          checked: login,
          click: (item) => h.setLogin(item.checked), // also refreshes the menu window
        },
        { label: t.quit, role: 'quit' },
      ]);
    // Linux tray icons only open menus set with setContextMenu.
    if (process.platform === 'linux') tray.setContextMenu(quickMenu);
  };

  rebuild();
  return { tray, rebuild };
}
