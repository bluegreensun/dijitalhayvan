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

/**
 * Pixel list for a frame: [{x, y, color}] with transparent pixels skipped.
 * Throws on a character that is not in the palette, so broken art fails loudly.
 */
export function framePixels(sprite, frame = 'base', { legless = false } = {}) {
  let rows = frameRows(sprite, frame);
  if (legless) rows = withoutLegs(rows, sprite.legRows || 0);
  const px = [];
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      const color = sprite.palette[ch];
      if (!color) throw new Error(`Unknown pixel '${ch}' at ${x},${y}`);
      px.push({ x, y, color });
    });
  });
  return { w: rows[0].length, h: rows.length, px };
}
