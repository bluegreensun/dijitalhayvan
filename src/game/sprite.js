// Turns the text pixel maps in sprites/animals.js into plain pixel grids.
// Pure functions: usable from Electron renderer, Node tests and build scripts.

const clean = (row) => row.replace(/ /g, '');

/** Rows for a frame: 'base', 'step', 'flap'. Unknown frames fall back to base. */
export function frameRows(sprite, frame = 'base') {
  const rows = sprite.base.map(clean);
  const overrides = sprite[frame];
  if (frame !== 'base' && overrides) {
    for (const [i, row] of Object.entries(overrides)) rows[Number(i)] = clean(row);
  }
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
  return s < 0.08 ? hex : hslToHex(hueToward(h, 55, 10), clamp01(s * 1.05), clamp01(l + 0.1));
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
      if (lit && ch !== 'k' && !sprite.flat?.includes(ch)) {
        const light = edge(x, y - 1) || edge(x - 1, y);
        const dark = edge(x, y + 1) || edge(x + 1, y);
        if (dark && !light) color = shadeColor(base, 'shadow');
        else if (light && !dark) color = shadeColor(base, 'light');
      }
      return { base, color };
    }),
  );
  // A lone shaded pixel reads as noise (an "orphan"): give it its flat colour back.
  const same = (x, y, c) => grid[y]?.[x]?.color === c;
  for (let y = 0; y < grid.length; y++)
    for (let x = 0; x < grid[y].length; x++) {
      const p = grid[y][x];
      if (!p || p.color === p.base) continue;
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && same(x + dx, y + dy, p.color)) n++;
      if (!n) p.color = p.base;
    }
  const px = [];
  grid.forEach((row, y) => row.forEach((p, x) => p && px.push({ x, y, color: p.color })));
  return { w: rows[0].length, h: rows.length, px };
}
