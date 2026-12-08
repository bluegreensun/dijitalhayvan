// Turns sprite pixel maps into small cached canvases and draws them scaled.
import { framePixels } from '../game/sprite.js';

const cache = new Map();

export function spriteCanvas(sprite, frame = 'base', legless = false) {
  const key = `${sprite.base.join('/')}|${frame}|${legless}`;
  let c = cache.get(key);
  if (!c) {
    const { w, h, px } = framePixels(sprite, frame, { legless });
    c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    for (const p of px) {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 1, 1);
    }
    cache.set(key, c);
  }
  return c;
}

/**
 * Draw a sprite with its bottom-centre at (x, y).
 * flip mirrors it horizontally (sprites face right).
 */
export function drawSprite(ctx, sprite, { x, y, scale, frame = 'base', legless = false, flip = false, alpha = 1 }) {
  const c = spriteCanvas(sprite, frame, legless);
  const w = c.width * scale;
  const h = c.height * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(x), Math.round(y));
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(c, Math.round(-w / 2), -h, w, h);
  ctx.restore();
}
