// Renders chosen animals and frames side by side, for drawing new poses.
// Usage: node scripts/frames.js out.png cat,dog base,sleep,eat
import { writeFileSync } from 'node:fs';
import { SPRITES } from '../src/game/sprites/animals.js';
import { framePixels } from '../src/game/sprite.js';
import { createImage } from './png.js';

const [out = 'frames.png', who = 'cat', which = 'base'] = process.argv.slice(2);
const names = who.split(',');
const frames = which.split(',');
const S = 10;
const CELL = 36 * S;
const img = createImage(CELL * frames.length, CELL * names.length, '#e8f4e8');
names.forEach((name, row) =>
  frames.forEach((frame, col) => {
    const { h, px } = framePixels(SPRITES[name], frame);
    const top = row * CELL + CELL - S * 3 - h * S; // feet on a common line
    for (const p of px) img.fillRect(col * CELL + S * 3 + p.x * S, top + p.y * S, S, S, p.color);
  }),
);
writeFileSync(out, img.toPNG());
console.log('wrote', out);
