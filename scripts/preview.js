// Renders every sprite and frame into one PNG sheet, for checking pixel art.
// Usage: npm run preview [-- out.png]
import { writeFileSync } from 'node:fs';
import { SPRITES, ITEMS } from '../src/game/sprites/animals.js';
import { framePixels } from '../src/game/sprite.js';
import { createImage } from './png.js';

const out = process.argv[2] || 'sprite-preview.png';
const S = 4; // preview scale
// standing, on the move (what the animal can do), then the other poses
const moves = ({ anims, step }) => (!anims ? [step && 'step'] : [anims.walk && 'walk:3', anims.run && 'run:1', anims.fly && 'fly:0', anims.swim && 'swim:2', anims.leap && 'leap:1']).filter(Boolean).slice(0, 3);
const columns = (sprite) => ['base', ...Array.from({ length: 3 }, (_, i) => moves(sprite)[i]), 'happy', 'sleep', 'eat', 'yawn'];
const names = Object.keys(SPRITES);
// room for the tallest frame
const CELL = (Math.max(...names.map((n) => SPRITES[n].base.length), ...names.map((n) => SPRITES[n].base[0].replace(/ /g, '').length)) + 4) * S;

const img = createImage(CELL * 8, CELL * names.length + S * 14, '#e8f4e8');
names.forEach((name, row) => {
  columns(SPRITES[name]).forEach((frame, col) => {
    if (!frame || (['eat', 'yawn'].includes(frame) && !SPRITES[name][frame])) return;
    const { h, px } = framePixels(SPRITES[name], frame);
    const top = row * CELL + S * 2 + (CELL / S - 4 - h) * S; // feet on a common line
    for (const p of px) img.fillRect(col * CELL + S * 2 + p.x * S, top + p.y * S, S, S, p.color);
  });
});
// items in the last row, smaller
let x = S;
for (const item of Object.values(ITEMS)) {
  const { w, px } = framePixels(item);
  for (const p of px) img.fillRect(x + p.x * S, names.length * CELL + S * 2 + p.y * S, S, S, p.color);
  x += (w + 2) * S;
}
writeFileSync(out, img.toPNG());
console.log('wrote', out);
