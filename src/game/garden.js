// The "Gaza — Garden of Hope" theme: settings, the scene layout, the doves
// and the pet accessories. Pure functions (no DOM): used by the renderer, the
// menu, the build scripts and the tests.
import { frameRows, poseRows } from './sprite.js';
import { SPRITES } from './sprites/animals.js';
import { SHOP_ACCESSORIES } from './shop.js';


// ---- themes and their settings -------------------------------------------------------
export const THEMES = ['original', 'gaza'];
export const ACCESSORIES = ['none', 'keffiyeh', 'crown', 'bandana', 'collar', 'poppy'];
/** The olive branch crown is earned: it unlocks at this bond level. */
export const CROWN_LEVEL = 5;

/** Defaults: the original look, every Gaza option on, no accessories. */
export const defaultGarden = () => ({ flag: true, ambient: true, decor: true });

export function normalizeTheme(theme) {
  return THEMES.includes(theme) ? theme : 'original';
}

export function normalizeGarden(garden) {
  const base = defaultGarden();
  if (!garden || typeof garden !== 'object') return base;
  for (const k of Object.keys(base)) if (typeof garden[k] === 'boolean') base[k] = garden[k];
  return base;
}

/** { animal: accessory } with only known animals and accessories ('none' left out). `owned`: bought in the shop. */
export function normalizeAccessories(acc, animals, owned = []) {
  const out = {};
  if (!acc || typeof acc !== 'object') return out;
  const known = [...ACCESSORIES, ...SHOP_ACCESSORIES.filter((a) => owned.includes(a))];
  for (const k of animals) if (known.includes(acc[k]) && acc[k] !== 'none') out[k] = acc[k];
  return out;
}

// ---- time of day -----------------------------------------------------------------------
/**
 * Light of the day for the garden, from the real clock (local time):
 * morning (05–11), afternoon (11–17), sunset (17–20:30), night.
 * `glow` 0..1 is how golden the sunset light is, `fresh` 0..1 the morning light.
 */
export function dayLight(date = new Date()) {
  const h = date.getHours() + date.getMinutes() / 60;
  const ramp = (a, b) => Math.max(0, Math.min(1, (h - a) / (b - a)));
  const glow = h < 18 ? ramp(16.5, 18) : 1 - ramp(18.5, 20.5);
  const fresh = h < 7 ? ramp(5, 7) : 1 - ramp(9, 11);
  const phase = h >= 5 && h < 11 ? 'morning' : h >= 11 && h < 17 ? 'afternoon' : h >= 17 && h < 20.5 ? 'sunset' : 'night';
  return { phase, glow: Math.max(0, glow), fresh: Math.max(0, fresh) };
}

// ---- the scene --------------------------------------------------------------------------
/** Small seeded random numbers, so a layout is the same every frame. */
export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const VARIANTS = 4;
/** A different arrangement each day, so the garden does not feel the same. */
export const variantFor = (date = new Date()) =>
  Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000) % VARIANTS);

/** Widths of the bigger props in sprite pixels (for spacing; scale them by `scale`). */
export const PROP_WIDTH = { oliveA: 46, oliveB: 36, oliveC: 24, flag: 17, jasmine: 16, fence: 14, pot: 9, blackPot: 7, melon: 12, slice: 11 };

/**
 * Where everything goes along the bottom of the screen, as a list of
 * { sprite, x, dy?, flip?, phase } with x the bottom-centre in screen pixels.
 * Left: an olive tree and poppies. Centre: open grass for the pet. Right: the
 * flag, jasmine and stones. Watermelon near the ground. Wider screens get a
 * little more, narrow ones less, and the middle always stays open.
 *
 * mode 'water' gives the coast instead: boats far out and shells on the sea floor.
 * grown: what focusing has added (see GROWTH in heavens.js), null = nothing at all.
 * left: first free x after the Menu button. scale: screen pixels per sprite pixel.
 */
export function layoutGarden({ width, mode = 'grass', variant = 0, flag = true, decor = true, left = 120, scale = 3, grown = null }) {
  const rng = seededRandom(variant * 7919 + Math.round(width));
  const out = [];
  const add = (sprite, x, extra = {}) => out.push({ sprite, x: Math.round(x), phase: rng() * Math.PI * 2, ...extra });
  const w = (name) => PROP_WIDTH[name] * scale;
  const W = width;
  const narrow = W < 800;
  const wide = W >= 1500;
  const medium = !narrow && W < 1100;

  if (mode === 'water') {
    // boats far out on the sea, the flag on one of them
    const boats = narrow ? 1 : wide ? 3 : 2;
    for (let i = 0; i < boats; i++) {
      const x = W * (0.18 + (i / boats) * 0.7) + rng() * 60;
      add(i === 0 && flag ? 'flagged' : 'boat', x, { layer: 'sea', flip: rng() < 0.5, drift: 2 + rng() * 3 });
    }
    if (!decor) return out;
    // shells and pebbles on the sandy sea floor
    const n = Math.round(W / (narrow ? 160 : 110));
    for (let i = 0; i < n; i++) {
      add(['shell', 'shellSpiral', 'pebble', 'stone'][Math.floor(rng() * 4)], 30 + rng() * (W - 60), { layer: 'floor', flip: rng() < 0.5 });
    }
    return out;
  }

  // the left: an olive tree with poppies at its feet
  const treeName = narrow ? 'oliveC' : ['oliveA', 'oliveB', 'oliveA', 'oliveB'][variant % 4];
  const treeX = left + w(treeName) / 2 + 6;
  if (decor) {
    add(treeName, treeX, { layer: 'back', flip: variant % 2 === 1 });
    const poppies = narrow ? 4 : medium ? 5 : 7;
    for (let i = 0; i < poppies; i++) {
      const x = treeX - w(treeName) * 0.45 + rng() * (w(treeName) * 0.9 + 90);
      add(['poppy', 'poppy', 'poppyHalf', 'poppyBud'][Math.floor(rng() * 4)], x, { layer: 'flower', flip: rng() < 0.5 });
    }
    if (!narrow && !medium) add('tuft', treeX + w(treeName) * 0.4, { layer: 'ground' });
    // watermelon near the ground by the tree
    const melonX = treeX + w(treeName) / 2 + 24 + rng() * 30;
    add('melon', melonX, { layer: 'ground' });
    add('slice', melonX + w('melon') / 2 + 14, { layer: 'ground' });
    if (variant === 2 || variant === 3) add('branch', treeX - w(treeName) * 0.3, { layer: 'ground' });
  }

  // the right: the flag, jasmine and stones
  const flagX = W - (narrow ? 60 : 110);
  if (flag) add('flag', flagX, { layer: 'back' });
  if (!decor) return out;
  add('jasmine', flagX + 36, { layer: 'flower' });
  add('jasmine', flagX - 50, { layer: 'flower', flip: true });
  add('stone', flagX - 18, { layer: 'ground' });
  add('pebble', flagX + 14, { layer: 'ground' });
  if (!narrow) {
    if (variant % 2 === 0) add('pot', flagX - 92, { layer: 'ground' });
    else add('blackPot', flagX - 88, { layer: 'ground' });
    if (variant === 1 || variant === 3) add('fence', flagX - 140, { layer: 'back' });
    if (!medium) add('shell', flagX - 70, { layer: 'ground' });
  }

  // wider screens: a young olive tree further along, with a few flowers, still leaving the middle open
  if (wide) {
    const youngX = W * (variant % 2 ? 0.58 : 0.66);
    add('oliveC', youngX, { layer: 'back', flip: variant % 2 === 0 });
    for (let i = 0; i < 3; i++) add(i ? 'poppy' : 'poppyBud', youngX - 40 + rng() * 80, { layer: 'flower', flip: rng() < 0.5 });
    add('pebble', youngX + 50, { layer: 'ground' });
    if (variant >= 2) add('slice', W * 0.42, { layer: 'ground', flip: true });
  }
  // a few lone poppies and jasmine across the grass, never in a crowd
  const lone = narrow ? 1 : Math.round(W / 420);
  for (let i = 0; i < lone; i++) add(rng() < 0.7 ? 'poppy' : 'poppyHalf', W * (0.35 + rng() * 0.4), { layer: 'flower', flip: rng() < 0.5 });

  // your own olive, right of the big tree; last, so it never moves the rest around
  if (grown) {
    const has = (what) => grown.includes(what);
    const x = Math.min(treeX + w(treeName) / 2 + w('melon') + w('slice') + 78, W * 0.42);
    add(has('fruit') ? 'oliveFruit' : has('tree') ? 'oliveC' : 'sapling', x, { layer: 'back', own: true });
    if (has('poppies')) for (const [dx, name] of [[-20, 'poppy'], [22, 'poppyHalf'], [34, 'poppy']]) add(name, x + dx, { layer: 'flower', flip: dx < 0, own: true });
    if (has('jasmine')) for (const dx of [-48, 58]) add('jasmine', x + dx, { layer: 'flower', flip: dx < 0, own: true });
  }
  return out;
}

// ---- doves --------------------------------------------------------------------------------
// A visiting dove: flies in, lands a little way from the pet, walks, pecks and
// looks around for a few seconds, then flies off. Next to a sleeping pet it
// may rest (head tucked in) until the pet wakes up. A dove passing by just
// flies across. Positions are bottom-centre, in screen pixels.

const FLY_SPEED = 110;
const WALK_SPEED = 14;

export function createDove(world, { petX = world.width / 2, visit = true, rest = false, slow = false, rng = Math.random } = {}) {
  const fromLeft = rng() < 0.5;
  const ground = groundOf(world);
  const side = petX < world.width / 2 ? 1 : -1;
  const targetX = Math.max(40, Math.min(world.width - 40, petX + side * (55 + rng() * 50)));
  return {
    x: fromLeft ? -20 : world.width + 20,
    y: 45 + rng() * 45, // bottom of the dove: keeps its wings inside the strip
    facing: fromLeft ? 1 : -1,
    state: visit ? 'fly-in' : 'pass',
    timer: 0,
    stay: rest ? Infinity : 4 + rng() * 5,
    rest,
    speed: FLY_SPEED * (slow ? 0.55 : 1) * (0.85 + rng() * 0.3),
    targetX,
    ground,
    t: 0,
  };
}

const groundOf = (world) => world.height - 16 + 2; // on the grass (GRASS_H = 16)

/** Make a dove on the ground fly away (a click, or the pet came too close). */
export function scareDove(dove) {
  if (['stand', 'walk', 'look', 'peck', 'rest', 'land'].includes(dove.state)) {
    dove.state = 'takeoff';
    dove.timer = 0.35;
  }
}

/**
 * One step. Returns false when the dove has left the screen.
 * petX / petAsleep / petNear (px): what the pet is doing.
 */
export function updateDove(dove, world, dt, { petX = -999, petAsleep = false, rng = Math.random } = {}) {
  dove.t += dt;
  dove.timer -= dt;
  const onGround = ['stand', 'walk', 'look', 'peck', 'rest'].includes(dove.state);
  if (onGround && Math.abs(dove.x - petX) < 26) scareDove(dove); // too close: off it goes
  switch (dove.state) {
    case 'pass':
      dove.x += dove.facing * dove.speed * dt;
      dove.y += Math.sin(dove.t * 1.5) * 6 * dt;
      break;
    case 'fly-in': {
      const dx = dove.targetX - dove.x;
      dove.facing = Math.sign(dx) || dove.facing;
      dove.x += Math.sign(dx) * Math.min(Math.abs(dx), dove.speed * dt);
      // glide down over the last stretch
      const left = Math.abs(dove.targetX - dove.x);
      if (left < 90) dove.y += (dove.ground - dove.y) * Math.min(1, dt * 4);
      if (left < 1 && dove.ground - dove.y < 6) {
        Object.assign(dove, { state: 'land', timer: 0.35, y: dove.ground });
      }
      break;
    }
    case 'land':
      if (dove.timer <= 0) Object.assign(dove, { state: dove.rest && petAsleep ? 'rest' : 'stand', timer: 1 });
      break;
    case 'stand':
    case 'look':
    case 'peck':
    case 'walk':
      dove.stay -= dt;
      if (dove.rest && petAsleep) {
        Object.assign(dove, { state: 'rest', timer: 1 });
        break;
      }
      if (dove.state === 'walk') dove.x = Math.max(12, Math.min(world.width - 12, dove.x + dove.facing * WALK_SPEED * dt));
      if (dove.stay <= 0 || (dove.rest && !petAsleep && dove.stay === Infinity)) {
        scareDove(dove);
        break;
      }
      if (dove.timer <= 0) {
        const r = rng();
        dove.state = r < 0.35 ? 'stand' : r < 0.6 ? 'look' : r < 0.8 ? 'peck' : 'walk';
        if (dove.state === 'walk' && rng() < 0.5) dove.facing *= -1;
        dove.timer = 0.6 + rng() * 1.2;
      }
      break;
    case 'rest':
      if (!petAsleep) Object.assign(dove, { state: 'look', timer: 1.2, stay: 1.5, rest: false });
      break;
    case 'takeoff':
      dove.y -= 40 * dt;
      if (dove.timer <= 0) {
        dove.state = 'fly-out';
        dove.facing = dove.x < world.width / 2 ? -1 : 1; // the nearest way off the screen
      }
      break;
    case 'fly-out':
      dove.x += dove.facing * dove.speed * dt;
      dove.y -= 45 * dt;
      break;
  }
  return dove.x > -40 && dove.x < world.width + 40 && dove.y > -40;
}

/** Which dove picture to show now. */
export function doveFrame(dove) {
  const flapping = Math.floor(dove.t / (dove.state === 'takeoff' ? 0.07 : 0.13)) % 2 ? 'up' : 'down';
  switch (dove.state) {
    case 'pass':
    case 'fly-in':
    case 'fly-out':
    case 'takeoff':
      return flapping;
    case 'land':
      return 'up';
    case 'walk':
      return Math.floor(dove.t / 0.18) % 2 ? 'walk' : 'stand';
    case 'peck':
      return Math.floor(dove.t / 0.25) % 2 ? 'peck' : 'stand';
    case 'look':
      return 'look';
    case 'rest':
      return 'sleep';
    default:
      return 'stand';
  }
}

// ---- pet accessories -------------------------------------------------------------------
// Drawn as an extra layer over the pet (the animal sprites are never changed).
// Each animal has two anchors, in its own base-frame pixels:
//  neck: [x, y, length, 'h' | 'v'] where a band goes (left end / top end),
//        'v' for animals without a neck (bee, fish, dolphin): a band across the body;
//  head: [centreX, topY, width] where a crown sits;  flower: [x, y] behind the ear.
// Anchors follow the head in every frame (lying down, eating...), see accessoryPlacement.
export const ANCHORS = {
  cat: { neck: [33, 14, 10, 'h'], head: [41, 5, 7], flower: [38, 5] },
  dog: { neck: [28, 13, 9, 'h'], head: [36, 2, 9], flower: [31, 4] },
  fox: { neck: [36, 11, 12, 'h'], head: [44, 4, 7], flower: [41, 5] },
  horse: { neck: [35, 10, 10, 'h'], head: [49, 3, 7], flower: [47, 4] },
  chicken: { neck: [18, 13, 8, 'h'], head: [22, 5, 7], flower: [20, 9] },
  duck: { neck: [17, 13, 8, 'h'], head: [22, 5, 7], flower: [19, 7] },
  parrot: { neck: [16, 15, 9, 'h'], head: [22, 7, 7], flower: [18, 9] },
  bee: { neck: [13, 13, 7, 'v'], head: [18, 12, 5], flower: [16, 13] },
  fish: { neck: [21, 6, 10, 'v'], head: [23, 6, 6], flower: [21, 7] },
  dolphin: { neck: [38, 7, 11, 'v'], head: [41, 7, 7], flower: [38, 8] },
  rabbit: { neck: [14, 11, 9, 'h'], head: [18, 6, 6], flower: [16, 7] },
  sheep: { neck: [30, 13, 8, 'h'], head: [37, 3, 9], flower: [33, 4] },
  frog: { neck: [24, 19, 9, 'h'], head: [30, 11, 5], flower: [26, 14] },
};

// Where the band goes when the neck itself points another way (grazing, curled
// up): [x, y, length, 'v', width], in that frame's own pixels, not moved further.
const framesFrom = (name, indexes, neck) => Object.fromEntries(indexes.map((i) => [`${name}:${i}`, neck]));
const NECKS = {
  fox: {
    ...framesFrom('eat', [0, 12], [36, 13, 8, 'v', 3]),
    ...framesFrom('eat', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [37, 13, 8, 'v', 3]),
    eat: [37, 13, 8, 'v', 3],
    sleep: [31, 20, 7, 'v', 3],
  },
  horse: {
    ...framesFrom('eat', [1, 11], [46, 7, 6, 'v', 3]),
    ...framesFrom('eat', [2, 10], [46, 9, 6, 'v', 3]),
    ...framesFrom('eat', [3, 9], [46, 11, 7, 'v', 3]),
    ...framesFrom('eat', [4, 5, 6, 7, 8], [47, 13, 6, 'v', 3]),
    ...framesFrom('idle', [2, 3, 4, 5, 11], [46, 7, 6, 'v', 3]),
    ...framesFrom('idle', [6, 10], [46, 9, 6, 'v', 3]),
    ...framesFrom('idle', [7, 9], [46, 11, 7, 'v', 3]),
    ...framesFrom('idle', [8], [47, 13, 6, 'v', 3]),
    eat: [47, 13, 6, 'v', 3],
  },
  rabbit: {
    ...framesFrom('eat', [1, 10], [18, 12, 6, 'v', 3]),
    ...framesFrom('eat', [2, 3, 4, 5, 6, 7, 8, 9], [19, 13, 6, 'v', 3]),
    ...framesFrom('idle', [2, 8], [18, 12, 6, 'v', 3]),
    ...framesFrom('idle', [3, 4, 5, 6, 7], [19, 13, 6, 'v', 3]),
    eat: [19, 13, 6, 'v', 3],
    sleep: [19, 13, 6, 'v', 3],
  },
};

// The same, but measured from the front eye, so it moves with every step:
// one entry for a whole animation ('walk') or for a single frame ('eat:0').
const NECKS_BY_EYE = {
  sheep: {
    eat: [-14, -6, 9, 'v', 3],
    sleep: [-13, -2, 9, 'v', 3],
  },
  chicken: {
    eat: [-8, -5, 8, 'v', 3],
    'eat:0': [-9, -2, 8, 'v', 3],
    'eat:12': [-9, -2, 8, 'v', 3],
  },
  duck: {
    eat: [-10, -3, 9, 'v', 3],
    fly: [-9, 2, 8, 'v', 3],
    swimEat: [-10, -2, 8, 'v', 3],
  },
  cat: {
    walk: [-14, 0, 8, 'v', 3],
    run: [-14, 2, 8, 'v', 3],
    eat: [-14, -8, 9, 'v', 3],
    'eat:0': [-14, -4, 9, 'v', 3],
    'eat:12': [-14, -4, 9, 'v', 3],
    sleep: [-14, -5, 8, 'v', 3],
  },
  dog: {
    eat: [-14, 0, 8, 'v', 3],
    'eat:0': [-14, 4, 8, 'v', 3],
    'eat:12': [-14, 4, 8, 'v', 3],
    sleep: [-14, -1, 7, 'v', 3],
  },
};

/** The neck to use instead of the usual anchor in this frame, or null. */
function neckIn(kind, frame) {
  if (NECKS[kind]?.[frame]) return NECKS[kind][frame];
  const rel = NECKS_BY_EYE[kind]?.[frame] || NECKS_BY_EYE[kind]?.[frame.split(':')[0]];
  const eye = rel && eyeOf(poseRows(SPRITES[kind], frame));
  return eye ? [eye.x + rel[0], eye.y + rel[1], ...rel.slice(2)] : null;
}

const ACC_PALETTES = {
  keffiyeh: { k: '#252525', w: '#faf6ec', x: '#3b3434' },
  bandana: { G: '#2f6a2a', g: '#5f9a3e', w: '#faf6ec', r: '#e94f5d', s: '#252525', x: '#5a2a2a' },
  collar: { r: '#c8323b', k: '#252525', g: '#3f6b35', w: '#faf6ec', y: '#e8b85c', x: '#3b2a2f' },
  crown: { s: '#a8b58a', o: '#6b7d45', d: '#43552d', f: '#3b2b3c', x: '#2f3a22' },
  poppy: { r: '#d93636', R: '#ef6a5e', c: '#252525', l: '#7ea64e', d: '#9e2328' },
  // from the shop
  strawhat: { k: '#8a6330', y: '#f0d488', h: '#fbeab4', d: '#cda455', r: '#c8323b', R: '#9e2328' },
  glasses: { k: '#5a3a1e', h: '#fffdf2', g: '#d5e8f0' },
  sunglasses: { k: '#1d1b22', h: '#8fb4d8', b: '#3a3644' },
  jasmine: { w: '#ffffff', W: '#e6ddc6', y: '#e8b85c', g: '#5f8a3e' },
  bowtie: { x: '#6e151c', r: '#d3303a', R: '#ef6a5e', d: '#a3222b' },
  keffiyeh2: { w: '#faf6ec', g: '#4f7a34', d: '#2f5a2a', r: '#c8323b', x: '#7a1d25', y: '#e8b85c' },
};
/** Accessories that sit on the head or face instead of the neck. */
const ON_HEAD = ['crown', 'poppy', 'strawhat', 'glasses', 'sunglasses'];

const repeat = (tile, n) => tile.repeat(Math.ceil(n / tile.length)).slice(0, n);
const transpose = (rows) => [...rows[0]].map((_, x) => rows.map((r) => r[x]).join(''));

/**
 * The accessory picture for an animal: { palette, rows, dx, dy }, where
 * (dx, dy) is the picture's top-left in the animal's base-frame pixels.
 */
export function accessorySprite(kind, accessory, neck = ANCHORS[kind]?.neck) {
  const a = ANCHORS[kind];
  if (!a || !ACC_PALETTES[accessory]) return null;
  const [nx, ny, len, dir, thick = 2] = neck;
  const palette = ACC_PALETTES[accessory];
  if (accessory === 'crown') {
    // a wreath of silver-green olive leaves with two little olives
    const [cx, top, hw] = a.head;
    const w = Math.max(5, hw);
    const leaves = [...Array(w)].map((_, x) => (x % 2 ? (x % 4 === 1 ? 's' : 'o') : '.')).join('');
    const band = [...Array(w)].map((_, x) => (x === 1 || x === w - 2 ? 'f' : x % 3 === 0 ? 'd' : x % 3 === 1 ? 'o' : 's')).join('');
    const under = 'x' + 'd'.repeat(w - 2) + 'x';
    return { palette, rows: [leaves, band, under], dx: cx - Math.floor(w / 2), dy: top - 2 };
  }
  if (accessory === 'poppy') {
    const [fx, fy] = a.flower;
    return { palette, rows: ['.Rr.', 'Rrrd', 'rcrd', '.dl.', '..l.'].slice(0, 4), dx: fx - 2, dy: fy - 2 };
  }
  if (accessory === 'strawhat') {
    const [cx, top, hw] = a.head;
    const c = Math.max(4, hw - 2); // the crown of the hat; the brim is 3 wider on each side
    const row = (l, fill, r) => '...' + l + fill.repeat(c - 2) + r + '...';
    const rows = [
      '....' + 'k'.repeat(c - 2) + '....', row('k', 'h', 'k'), row('k', 'y', 'k'), row('k', 'r', 'R'),
      'kk' + 'h' + 'y'.repeat(c) + 'dkk', '.k' + 'd'.repeat(c + 2) + 'k.',
    ].map((r) => r.padEnd(c + 6, '.'));
    return { palette, rows, dx: cx - Math.floor((c + 6) / 2), dy: top - 5 };
  }
  if (accessory === 'glasses' || accessory === 'sunglasses') {
    // round the front eye; animals facing us get two lenses, the others an arm to the ear
    const base = frameRows(SPRITES[kind], 'base');
    const eye = eyeOf(base);
    const other = base[eye.y].slice(0, eye.x - 2).lastIndexOf('e');
    const lens = (ex) => {
      const x0 = ex - (base[eye.y][ex - 1] === 'e' ? 3 : 2); // 5 wide, the eye in its middle
      if (accessory === 'sunglasses') return { x0, rows: ['.....', 'kkkkk', 'khbbk', 'kbbbk', '.kkk.'] };
      // clear glass: the eye itself stays uncovered
      const glass = [0, 1, 2].map((y) => [1, 2, 3].map((x) => (base[eye.y - 1 + y][x0 + x] === 'e' ? '.' : x + y === 1 ? 'h' : 'g')).join(''));
      return { x0, rows: ['.kkk.', ...glass.map((g) => `k${g}k`), '.kkk.'] };
    };
    const front = lens(eye.x);
    const back = other >= 0 ? lens(other) : { x0: front.x0 - 3, rows: ['', '', '', '', ''] };
    const gap = front.x0 - back.x0 - back.rows[0].length;
    return { palette, rows: front.rows.map((r, y) => back.rows[y] + (y === 1 ? 'k' : '.').repeat(gap) + r), dx: back.x0, dy: eye.y - 2 };
  }
  if (accessory === 'bowtie') {
    // under the chin: the front end of the neck, or the throat when the neck points down
    const at = dir === 'v' ? { dx: nx - 2, dy: ny + len - 3 } : { dx: nx + len - 6, dy: ny };
    return { palette, rows: ['xx...xx', 'xRrxrdx', 'xrrdrdx', 'xrdxrdx', 'xx...xx'], ...at };
  }
  // bands round the neck: drawn lying ('h'), then turned for 'v'
  let rows;
  if (accessory === 'keffiyeh') {
    // black and white fishnet weave, a bold stripe, and a tasselled end hanging behind
    const body = [repeat('kwwk', len), repeat('wkkw', len), 'x'.repeat(len)];
    const tail = ['wk', 'kw', 'k.'].map((t) => t + '.'.repeat(len - 2));
    rows = [...body, ...tail];
  } else if (accessory === 'bandana') {
    // a watermelon kerchief: green rind band, white, then a red triangle with seeds under the chin
    const tri = Math.min(5, len);
    const lead = '.'.repeat(len - tri);
    rows = [
      repeat('Gg', len),
      'w'.repeat(len),
      lead + 'rsrrr'.slice(0, tri),
      lead + '.' + 'rrs'.slice(0, tri - 2) + '.',
      lead + '..' + 'r'.repeat(Math.max(1, tri - 4)) + '..'.slice(0, Math.max(0, tri - 3)),
    ].map((r) => r.padEnd(len, '.').slice(0, len));
  } else if (accessory === 'collar') {
    // a cross-stitched band with a little diamond hanging in front
    const mid = Math.floor(len / 2);
    const pend = (row) => '.'.repeat(mid - 1) + row + '.'.repeat(Math.max(0, len - mid - 2));
    rows = [repeat('krkg', len), repeat('rwry', len), 'x'.repeat(len), pend('.r.'), pend('rgr'), pend('.r.')].map((r) => r.slice(0, len));
  } else if (accessory === 'jasmine') {
    // little white flowers on a green thread, one hanging in front
    const mid = Math.floor(len / 2);
    const pend = (row) => ('.'.repeat(mid - 1) + row).padEnd(len, '.');
    rows = [repeat('.w.g', len), repeat('wywg', len), repeat('.W.g', len), pend('.w.'), pend('wyw'), pend('.W.')].map((r) => r.slice(0, len));
  } else if (accessory === 'keffiyeh2') {
    // olive leaves woven in green, a red cross-stitch border and golden tassels
    const tail = ['gwd', 'wgw', 'rxr', 'y.y'].map((t) => t + '.'.repeat(len - 3));
    rows = [repeat('wgwd', len), repeat('gwdw', len), repeat('rxry', len), repeat('gwgw', len), ...tail];
  } else return null;
  if (dir === 'v') {
    // across the body: the band stands up, extra bits (tail, triangle) hang off the bottom
    const band = transpose(rows.slice(0, 3));
    return { palette, rows: band.map((r) => r.slice(0, thick)), dx: nx, dy: ny };
  }
  return { palette, rows, dx: nx, dy: ny };
}

/** Top-left pixel of the rightmost 2-pixel eye (the pet's front eye), or null. */
export function eyeOf(rows) {
  let best = null;
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === 'e' && rows[y + 1]?.[x] === 'e' && rows[y - 1]?.[x] !== 'e' && (!best || x > best.x)) best = { x, y };
    }),
  );
  return best;
}

/**
 * Where an animal's accessory goes in a given frame: the base anchor moved
 * along with the head (lying down to sleep moves it down, and so on).
 * Returns { dx, dy } shift in sprite pixels.
 */
export function anchorShift(kind, frame = 'base') {
  const sprite = SPRITES[kind];
  const base = eyeOf(frameRows(sprite, 'base'));
  const pose = eyeOf(poseRows(sprite, frame));
  if (!base || !pose) return { dx: 0, dy: 0 };
  return { dx: pose.x - base.x, dy: pose.y - base.y };
}

/** Everything the renderer needs: picture plus its top-left in the frame's pixels. */
export function accessoryPlacement(kind, accessory, frame = 'base') {
  const neck = neckIn(kind, frame);
  if (neck && !ON_HEAD.includes(accessory)) return accessorySprite(kind, accessory, neck);
  const s = accessorySprite(kind, accessory);
  if (!s) return null;
  const { dx, dy } = anchorShift(kind, frame);
  return { ...s, dx: s.dx + dx, dy: s.dy + dy };
}

/** May this pet wear this accessory? (The crown is earned with a full bond, shop items are bought.) */
export function accessoryAllowed(accessory, level, owned = []) {
  if (SHOP_ACCESSORIES.includes(accessory)) return owned.includes(accessory);
  return ACCESSORIES.includes(accessory) && (accessory !== 'crown' || level >= CROWN_LEVEL);
}
