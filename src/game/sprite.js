// Turns the text pixel maps in sprites/animals.js into plain pixel grids.
// Pure functions: usable from Electron renderer, Node tests and build scripts.

const clean = (row) => row.replace(/ /g, '');
const isFill = (ch) => ch !== undefined && ch !== '.' && ch !== 'k' && ch !== 'e';

/** The fill colour character left or right of (x, y), for closing an eye. */
function nearFill(rows, x, y) {
  for (const dx of [-1, 1, -2, 2]) if (isFill(rows[y][x + dx])) return rows[y][x + dx];
  return 'e';
}

/** Eyes shut: the top pixel of each 2-pixel eye takes the colour next to it. */
function closeEyes(rows) {
  return rows.map((row, y) =>
    [...row].map((ch, x) => (ch === 'e' && rows[y + 1]?.[x] === 'e' ? nearFill(rows, x, y) : ch)).join(''),
  );
}

/** Tightly shut (asleep, yawning): each 2-pixel eye becomes a short line (—). */
function shutEyes(rows) {
  const out = rows.map((row) => [...row]);
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch !== 'e' || rows[y + 1]?.[x] !== 'e') return;
      out[y][x] = nearFill(rows, x, y);
      if (isFill(rows[y + 1][x - 1])) out[y + 1][x - 1] = 'e';
    }),
  );
  return out.map((r) => r.join(''));
}

/** Happy eyes: each 2-pixel eye becomes a little arch (^). */
function happyEyes(rows) {
  const out = rows.map((row) => [...row]);
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch !== 'e' || rows[y + 1]?.[x] !== 'e') return;
      out[y + 1][x] = nearFill(rows, x, y + 1);
      for (const dx of [-1, 1]) if (isFill(rows[y + 1][x + dx])) out[y + 1][x + dx] = 'e';
    }),
  );
  return out.map((r) => r.join(''));
}

/**
 * Lying down, made automatically: the legs are tucked in (the bottom
 * `legRows` rows go), the body sinks onto the ground and gets a closing
 * outline under it. The sprite keeps its size.
 */
function lieDown(rows, legRows) {
  if (!legRows) return rows;
  const body = rows.slice(0, rows.length - legRows);
  const under = [...body.at(-1)].map((ch) => (ch === '.' ? '.' : 'k')).join('');
  const pad = Array(legRows - 1).fill('.'.repeat(rows[0].length));
  return [...pad, ...body, under];
}

function applyOverrides(rows, overrides) {
  if (Array.isArray(overrides)) return overrides.map(clean); // a whole new pose
  for (const [i, row] of Object.entries(overrides)) rows[Number(i)] = clean(row);
  return rows;
}

/** Rows of an animation frame ('walk:3'), or null when the sprite has no such frame. */
function animRows(sprite, frame) {
  const [name, i] = frame.split(':');
  return i === undefined ? null : sprite.anims?.[name]?.frames[Number(i)]?.map(clean) || null;
}

/** Name of the animation frame showing `time` seconds in ('walk:3'), or null without that animation. */
export function animFrame(sprite, name, time) {
  const a = sprite.anims?.[name];
  return a ? `${name}:${Math.floor((time * 1000) / a.ms) % a.frames.length}` : null;
}

/** How long one round of an animation takes, in seconds (0 without it). */
export function animLength(sprite, name) {
  const a = sprite.anims?.[name];
  return a ? (a.ms * a.frames.length) / 1000 : 0;
}

/** Screen pixels per art pixel: detailed sprites have their own, the others use `usual`. */
export const spriteScale = (sprite, usual) => sprite.scale ?? usual;

/**
 * Rows for a frame. Unknown frames fall back to base.
 *  - 'base', 'step', 'flap': drawn in animals.js ('step'/'flap' as row overrides).
 *  - 'blink': base with eyes closed (automatic).
 *  - 'happy': base with arched eyes (automatic).
 *  - 'sleep': the drawn `sleep` pose if there is one, else lying down
 *    (automatic), always with eyes closed.
 *  - 'eat': the drawn `eat` pose (mouth open), else base.
 *  - 'yawn': the drawn `yawn` pose (mouth wide open) with eyes closed.
 *  - 'walk:3': frame 3 of the `walk` animation (detailed sprites, see `anims`).
 */
export function frameRows(sprite, frame = 'base') {
  const drawn = animRows(sprite, frame);
  if (drawn) return drawn;
  let rows = sprite.base.map(clean);
  if (frame === 'blink') return closeEyes(rows);
  if (frame === 'happy') return happyEyes(rows);
  if (frame === 'sleep') {
    rows = sprite.sleep ? applyOverrides(rows, sprite.sleep) : lieDown(rows, sprite.legRows);
    return shutEyes(rows);
  }
  if (frame !== 'base' && sprite[frame]) rows = applyOverrides(rows, sprite[frame]);
  return frame === 'yawn' ? shutEyes(rows) : rows;
}

/**
 * Rows of a frame's pose before its eyes are changed (open, shut, happy):
 * where the head really is in that frame. Used to keep accessories on the head.
 */
export function poseRows(sprite, frame = 'base') {
  const drawn = animRows(sprite, frame);
  if (drawn) return drawn;
  const rows = sprite.base.map(clean);
  if (frame === 'sleep') return sprite.sleep ? applyOverrides(rows, sprite.sleep) : lieDown(rows, sprite.legRows);
  if (frame !== 'base' && sprite[frame] && frame !== 'blink' && frame !== 'happy') return applyOverrides(rows, sprite[frame]);
  return rows;
}

/** Remove `n` rows from the bottom (legs tucked in while flying / swimming). */
export function withoutLegs(rows, n) {
  return n > 0 ? rows.slice(0, rows.length - n) : rows;
}

export function spriteSize(sprite) {
  const rows = frameRows(sprite);
  return { w: rows[0].length, h: rows.length };
}

/** The part of the base frame that is really drawn: {x, y, w, h} without the empty margins. */
export function inkBox(sprite) {
  const { px } = framePixels(sprite);
  const xs = px.map((p) => p.x), ys = px.map((p) => p.y);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x + 1, h: Math.max(...ys) - y + 1 };
}

// ---- automatic light ------------------------------------------------------------
// Animals are drawn flat in animals.js; light comes from the top-left at render
// time: a fill pixel touching the outline above or left of it gets a warm
// highlight, one touching the outline below or right of it gets a cool shadow
// (hue-shifted ramp with a clear light direction, so no pillow shading).

function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

function hslToHex(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
  return '#' + [f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, '0')).join('');
}

/** Move hue `deg` degrees towards `target` (shortest way round). */
function hueToward(h, target, deg) {
  const diff = ((target - h + 540) % 360) - 180;
  return (h + Math.sign(diff) * Math.min(Math.abs(diff), deg) + 360) % 360;
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));

export function shadeColor(hex, kind) {
  const [h, s, l] = hexToHsl(hex);
  if (kind === 'shadow') {
    // greys and whites have no hue: give their shadow a cool blue tint
    return s < 0.08 ? hslToHex(220, 0.18, clamp01(l - 0.16)) : hslToHex(hueToward(h, 250, 10), clamp01(s * 0.8), clamp01(l - 0.1));
  }
  if (kind === 'outline') {
    // coloured outline: a deep, slightly purple version of the colour inside
    return hslToHex(hueToward(h, 280, 25), s < 0.08 ? 0.15 : clamp01(s * 0.55 + 0.1), Math.max(0.1, Math.min(0.24, l * 0.32)));
  }
  return s < 0.08 ? hex : hslToHex(hueToward(h, 55, 10), clamp01(s * 1.05), clamp01(l + 0.1));
}

/**
 * Outline pixels ('k') take a dark version of the fill they wrap, so a yellow
 * duck gets a brown line and a pink nose a plum one (cozy "coloured outlines").
 * Sprites without `tintOutline: false` and with an outline next to fills only.
 */
function outlineColor(sprite, rows, x, y) {
  // look next to it first; an outline buried in outline looks one step further
  for (const r of [1, 2]) {
    const count = {};
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        const ch = rows[y + dy]?.[x + dx];
        if (isFill(ch) && !sprite.flat?.includes(ch)) count[ch] = (count[ch] || 0) + (dx && dy ? 1 : 2);
      }
    const best = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
    if (best) return shadeColor(sprite.palette[best[0]], 'outline');
  }
  return sprite.palette.k;
}

/** Animals (sprites with legRows) get automatic light; small items stay flat. */
const isLit = (sprite) => sprite.legRows !== undefined;

/**
 * Pixel list for a frame: [{x, y, color}] with transparent pixels skipped.
 * Throws on a character that is not in the palette, so broken art fails loudly.
 */
export function framePixels(sprite, frame = 'base', { legless = false, lit = isLit(sprite) } = {}) {
  let rows = frameRows(sprite, frame);
  if (legless) rows = withoutLegs(rows, sprite.legRows || 0);
  const edge = (x, y) => {
    const ch = rows[y]?.[x];
    return ch === undefined || ch === '.' || ch === 'k';
  };
  const grid = rows.map((row, y) =>
    [...row].map((ch, x) => {
      if (ch === '.') return null;
      const base = sprite.palette[ch];
      if (!base) throw new Error(`Unknown pixel '${ch}' at ${x},${y}`);
      let color = base;
      if (lit && ch === 'k') color = outlineColor(sprite, rows, x, y);
      else if (lit && ch !== 'e' && !sprite.flat?.includes(ch)) {
        const light = edge(x, y - 1) || edge(x - 1, y);
        const dark = edge(x, y + 1) || edge(x + 1, y);
        if (dark && !light) color = shadeColor(base, 'shadow');
        else if (light && !dark) color = shadeColor(base, 'light');
      }
      return { base, color, outline: ch === 'k' };
    }),
  );
  // A lone shaded pixel reads as noise (an "orphan"): give it its flat colour back.
  const same = (x, y, c) => grid[y]?.[x]?.color === c;
  for (let y = 0; y < grid.length; y++)
    for (let x = 0; x < grid[y].length; x++) {
      const p = grid[y][x];
      if (!p || p.color === p.base || p.outline) continue;
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && same(x + dx, y + dy, p.color)) n++;
      if (!n) p.color = p.base;
    }
  const px = [];
  grid.forEach((row, y) => row.forEach((p, x) => p && px.push({ x, y, color: p.color })));
  return { w: rows[0].length, h: rows.length, px };
}
