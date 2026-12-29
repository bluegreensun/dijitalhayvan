// Writes every animal frame as a 1:1 transparent PNG, e.g. for the
// pixel-art-studio quality checker (.claude/skills/pixel-art-studio).
// Usage: node scripts/export-sprites.js <out-dir>
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { SPRITES } from '../src/game/sprites/animals.js';
import { framePixels } from '../src/game/sprite.js';
import { createImage } from './png.js';

const out = process.argv[2] || 'sprite-export';
mkdirSync(out, { recursive: true });
for (const [name, sprite] of Object.entries(SPRITES)) {
  const anims = Object.entries(sprite.anims || {}).flatMap(([a, { frames }]) => frames.map((_, i) => `${a}:${i}`));
  for (const frame of ['base', 'step', 'flap', ...anims]) {
    if (['step', 'flap'].includes(frame) && !sprite[frame]) continue;
    const { w, h, px } = framePixels(sprite, frame);
    const img = createImage(w, h); // transparent
    for (const p of px) img.fillRect(p.x, p.y, 1, 1, p.color);
    writeFileSync(join(out, `${name}-${frame.replace(':', '')}.png`), img.toPNG());
  }
}
console.log('wrote', out);
