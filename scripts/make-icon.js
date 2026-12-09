// Builds build/icon.png (1024x1024) from the cat sprite, for electron-builder.
import { writeFileSync, mkdirSync } from 'node:fs';
import { SPRITES } from '../src/game/sprites/animals.js';
import { framePixels } from '../src/game/sprite.js';
import { createImage } from './png.js';

const SIZE = 1024;
const img = createImage(SIZE, SIZE);
// rounded-ish square background made of big pixels
const bgPad = 64;
img.fillRect(bgPad, bgPad + 32, SIZE - bgPad * 2, SIZE - bgPad * 2 - 64, '#f7efd9');
img.fillRect(bgPad + 32, bgPad, SIZE - bgPad * 2 - 64, SIZE - bgPad * 2, '#f7efd9');
img.fillRect(bgPad, SIZE - 320, SIZE - bgPad * 2, 200, '#6cc35f');

const { w, h, px } = framePixels(SPRITES.cat);
const S = Math.floor(720 / Math.max(w, h)); // pixel size
const ox = Math.round((SIZE - w * S) / 2);
const oy = SIZE - 300 - h * S + S;
for (const p of px) img.fillRect(ox + p.x * S, oy + p.y * S, S, S, p.color);

mkdirSync('build', { recursive: true });
writeFileSync('build/icon.png', img.toPNG());
console.log('wrote build/icon.png');
