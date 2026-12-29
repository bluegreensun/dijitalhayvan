// Renders the Gaza theme art into one PNG sheet: every garden sprite, then
// every animal wearing every accessory (standing and asleep), for checking.
// Usage: npm run preview:garden [-- out.png]
import { writeFileSync } from 'node:fs';
import { SPRITES } from '../src/game/sprites/animals.js';
import { TREES, FLOWERS, PROPS, DOVES, BOATS, FLAG_FRAMES, LEAVES, butterfly, TATREEZ, TATREEZ_MOTIFS } from '../src/game/sprites/garden.js';
import { framePixels } from '../src/game/sprite.js';
import { ACCESSORIES as FREE, accessoryPlacement } from '../src/game/garden.js';
import { SHOP_ACCESSORIES } from '../src/game/shop.js';
import { ANIMAL_ORDER } from '../src/game/animals.js';
import { createImage } from './png.js';

const out = process.argv[2] || 'garden-preview.png';
const S = 5;
const ACCESSORIES = [...FREE, ...SHOP_ACCESSORIES];
const clean = (r) => r.replace(/ /g, '');

const art = [
  ...Object.entries(TREES).flatMap(([n, t]) => [[n, t, 'base'], [`${n} sway`, t, 'sway']]),
  ...Object.entries(FLOWERS).flatMap(([n, f]) => [[n, f, 'base'], [`${n} sway`, f, 'sway']]),
  ...Object.entries(PROPS).map(([n, p]) => [n, p, 'base']),
  ...Object.entries(DOVES).map(([n, d]) => [`dove ${n}`, d, 'base']),
  ...Object.entries(BOATS).map(([n, b]) => [n, b, 'base']),
  ...FLAG_FRAMES.map((f, i) => [`flag ${i}`, f, 'base']),
  ...Object.entries(LEAVES).map(([n, l]) => [`leaf ${n}`, l, 'base']),
  ...[0, 1, 2].flatMap((i) => [[`butterfly ${i}`, butterfly(i).open, 'base'], [`butterfly ${i} shut`, butterfly(i).shut, 'base']]),
  ...Object.entries(TATREEZ_MOTIFS).map(([n, rows]) => [`tatreez ${n}`, { palette: { ...TATREEZ, '.': undefined }, base: rows }, 'base']),
];

const rowsOf = (sprite, frame) => (frame === 'base' ? sprite.base : sprite[frame]).map(clean);
const artW = art.reduce((a, [, s, f]) => a + (rowsOf(s, f)[0].length + 3) * S, S);
const CELL = 66 * S;
const accW = CELL * ACCESSORIES.length * 2;
const W = Math.max(artW, accW);
const artH = 52 * S;
const H = artH + CELL * ANIMAL_ORDER.length;
const img = createImage(W, H, '#e9eedf');

// garden sprites along the top, bottoms lined up
let x = S;
for (const [, sprite, frame] of art) {
  const rows = rowsOf(sprite, frame);
  const top = artH - S * 2 - rows.length * S;
  rows.forEach((r, y) => [...r].forEach((ch, cx) => ch !== '.' && img.fillRect(x + cx * S, top + y * S, S, S, sprite.palette[ch])));
  x += (rows[0].length + 3) * S;
}

// animals wearing accessories: for each accessory, standing then asleep
ANIMAL_ORDER.forEach((kind, row) => {
  ACCESSORIES.forEach((acc, i) => {
    for (const [j, frame] of ['base', 'sleep'].entries()) {
      const ox = (i * 2 + j) * CELL + S * 3;
      const oy = artH + row * CELL + S * 3;
      const { px } = framePixels(SPRITES[kind], frame);
      for (const p of px) img.fillRect(ox + p.x * S, oy + p.y * S, S, S, p.color);
      const a = accessoryPlacement(kind, acc, frame);
      if (!a) continue;
      a.rows.forEach((r, y) => [...r].forEach((ch, cx) => ch !== '.' && img.fillRect(ox + (a.dx + cx) * S, oy + (a.dy + y) * S, S, S, a.palette[ch])));
    }
  });
});
writeFileSync(out, img.toPNG());
console.log('wrote', out);
