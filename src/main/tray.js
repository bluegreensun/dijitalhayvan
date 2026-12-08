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
 * @param {object} h handlers: command(type, value), openStable(), getSave(), strings
 */
export function createTray(h) {
  const tray = new Tray(pawIcon());
  tray.setToolTip(h.strings.appName);

  const rebuild = () => {
    const t = h.strings;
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
        { label: `📍 ${t.goto}`, click: () => h.command('goto') },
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
