// Builds the browser demo into site/ (or the folder given):
//   node scripts/build-web.js [outDir]
// It uses the app's own game and renderer code unchanged; the only addition
// is web/bridge.js, loaded before each page's script in place of preload.cjs.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const BRIDGE = '<script src="bridge.js"></script>\n    <script type="module"';

export function buildWeb(out = join(root, 'site')) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  cpSync(join(root, 'src', 'game'), join(out, 'game'), { recursive: true });
  cpSync(join(root, 'src', 'renderer'), join(out, 'renderer'), { recursive: true });
  cpSync(join(root, 'web', 'index.html'), join(out, 'index.html'));
  cpSync(join(root, 'web', 'demo.js'), join(out, 'demo.js'));
  cpSync(join(root, 'web', 'bridge.js'), join(out, 'renderer', 'bridge.js'));
  cpSync(join(root, 'build', 'icon.png'), join(out, 'icon.png'));
  for (const page of ['stage.html', 'menu.html']) {
    const file = join(out, 'renderer', page);
    const html = readFileSync(file, 'utf8');
    if (!html.includes('<script type="module"')) throw new Error(`${page}: no module script to put the bridge before`);
    writeFileSync(file, html.replace('<script type="module"', BRIDGE));
  }
  writeFileSync(join(out, '.nojekyll'), ''); // GitHub Pages: serve files as they are
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(`web demo built in ${buildWeb(process.argv[2] ? resolve(process.argv[2]) : undefined)}`);
}
