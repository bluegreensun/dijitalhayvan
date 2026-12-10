// Renders every sprite and frame into one PNG sheet, for checking pixel art.
// Usage: npm run preview [-- out.png]
import { writeFileSync } from 'node:fs';
import { SPRITES, ITEMS } from '../src/game/sprites/animals.js';
import { framePixels } from '../src/game/sprite.js';
import { createImage } from './png.js';

const out = process.argv[2] || 'sprite-preview.png';
const S = 8; // preview scale
const frames = ['base', 'step', 'flap', 'blink', 'happy', 'sleep', 'eat', 'yawn'];
const names = Object.keys(SPRITES);
const CELL = (Math.max(...names.map((n) => SPRITES[n].base.length), ...names.map((n) => SPRITES[n].base[0].replace(/ /g, '').length)) + 4) * S;

const img = createImage(CELL * frames.length, CELL * (names.length + 1), '#e8f4e8');
names.forEach((name, row) => {
  frames.forEach((frame, col) => {
    if (['step', 'flap', 'eat', 'yawn'].includes(frame) && !SPRITES[name][frame]) return;
    const { px } = framePixels(SPRITES[name], frame);
    for (const p of px) img.fillRect(col * CELL + S * 2 + p.x * S, row * CELL + S * 2 + p.y * S, S, S, p.color);
  });
});
// items in the last row, smaller
let x = S;
for (const item of Object.values(ITEMS)) {
  const { w, px } = framePixels(item);
  for (const p of px) img.fillRect(x + p.x * (S / 2), names.length * CELL + S * 2 + p.y * (S / 2), S / 2, S / 2, p.color);
  x += (w + 2) * (S / 2);
}
writeFileSync(out, img.toPNG());
console.log('wrote', out);
