// "Open at login" on all three systems. macOS and Windows use Electron's login
// items; Electron has none on Linux, so there we write an XDG autostart file.
// Started at login, the app passes --hidden and does not pop up the menu.
import { app } from 'electron';
import { existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';

const HIDDEN = '--hidden';
const linuxFile = () =>
  join(process.env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'autostart', 'dijital-hayvan.desktop');
// the portable Windows build runs from a temporary folder: point at the real .exe
const winItem = () => ({ path: process.env.PORTABLE_EXECUTABLE_FILE || process.execPath, args: [HIDDEN] });

export function isOpenAtLogin() {
  try {
    if (process.platform === 'linux') return existsSync(linuxFile());
    if (process.platform === 'win32') return app.getLoginItemSettings(winItem()).openAtLogin;
    return app.getLoginItemSettings().openAtLogin;
  } catch {
    return false;
  }
}

export function setOpenAtLogin(on) {
  try {
    if (process.platform === 'linux') {
      const file = linuxFile();
      if (!on) return rmSync(file, { force: true });
      const exe = process.env.APPIMAGE || process.execPath;
      const appArg = app.isPackaged ? '' : ` "${app.getAppPath()}"`;
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(
        file,
        `[Desktop Entry]\nType=Application\nName=${app.getName()}\nExec="${exe}"${appArg} ${HIDDEN}\nX-GNOME-Autostart-enabled=true\n`,
      );
    } else if (process.platform === 'win32') app.setLoginItemSettings({ openAtLogin: !!on, ...winItem() });
    else app.setLoginItemSettings({ openAtLogin: !!on });
  } catch (err) {
    console.error('open at login:', err);
  }
}

export const startedAtLogin = () =>
  process.argv.includes(HIDDEN) || (process.platform === 'darwin' && app.getLoginItemSettings().wasOpenedAtLogin);
