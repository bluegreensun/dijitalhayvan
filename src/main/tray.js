// Menu bar / system tray icon and its menu.
import { Tray, Menu, nativeImage, app } from 'electron';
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

function pawIcon() {
  const size = 32;
  const buf = Buffer.alloc(size * size * 4); // BGRA, transparent
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      if (PAW[y >> 1][x >> 1] === '#') buf[(y * size + x) * 4 + 3] = 255; // black pixel
  const img = nativeImage.createFromBitmap(buf, { width: size, height: size, scaleFactor: 2 });
  img.setTemplateImage(true); // macOS tints it for light/dark menu bars
  return img;
}

/**
 * @param {object} h handlers from main.js: command(type, value), openStable(),
 *   getSave(), getStrings(), isFollowing(), setFollow(on), isControlling(),
 *   setControl(on), controlShortcut
 */
export function createTray(h) {
  const tray = new Tray(pawIcon());

  const rebuild = () => {
    const t = h.getStrings();
    tray.setToolTip(t.appName);
    const save = h.getSave();
    const a = ANIMALS[save.active];
    const modeEditable = canChangeMode(save.active);
    const login = app.getLoginItemSettings().openAtLogin;
    tray.setContextMenu(
      Menu.buildFromTemplate([
        { label: `${t.names[save.active]}`, enabled: false },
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
        { label: `🏠 ${t.stable}`, click: h.openStable },
        { label: `💡 ${t.showTutorial}`, click: () => h.command('tutorial') },
        {
          label: t.language,
          submenu: [
            [null, t.system],
            ['tr', 'Türkçe'],
            ['en', 'English'],
          ].map(([lang, label]) => ({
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
          click: (item) => app.setLoginItemSettings({ openAtLogin: item.checked }),
        },
        { label: t.quit, role: 'quit' },
      ]),
    );
  };

  rebuild();
  return { tray, rebuild };
}
