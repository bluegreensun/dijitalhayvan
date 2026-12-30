// Draws the "Gaza — Garden of Hope" theme on the strip: olive trees, poppies
// and jasmine, the flag, watermelon and stones, doves, butterflies, falling
// olive leaves and the light of the day. Everything stays in the thin band
// at the bottom of the screen and is only ever drawn over itself, so the
// desktop is never tinted. Clicks: only the existing ground strip and small
// rectangles around doves standing on the grass take the mouse.
import { TREES, FLOWERS, PROPS, DOVES, BOATS, FLAG_FRAMES, LEAVES, butterfly, TATREEZ } from '../game/sprites/garden.js';
import { layoutGarden, variantFor, createDove, updateDove, doveFrame, scareDove, dayLight, accessoryPlacement } from '../game/garden.js';
import { PLANTS, KITE, KITE_BOWS } from '../game/sprites/sky.js';
import { framePixels } from '../game/sprite.js';
import { drawSprite, spriteCanvas } from './pixels.js';

export const PROP_SCALE = 3; // same pixel size as the pets and the food
const BOAT_SCALE = 2; // far out at sea, so a little smaller

const SPRITE = { ...TREES, ...FLOWERS, ...PROPS, ...BOATS, ...PLANTS };
const isTree = (name) => name in TREES || name in PLANTS;
const isFlower = (name) => name in FLOWERS;

// ---- colours of the ground in this theme ---------------------------------------------
export const GAZA_GRASS = {
  spring: { top: '#9cc06a', body: '#83a65a', dark: '#6b7d45', dots: ['#d93636', '#faf6ec'] },
  summer: { top: '#a3bd6a', body: '#83a65a', dark: '#6b7d45', dots: [] },
  autumn: { top: '#b9b46a', body: '#8f9a50', dark: '#6b7d45', dots: ['#c9b99a', '#a8b58a'] },
  winter: { top: '#93b86a', body: '#76a055', dark: '#5d7d40', dots: [] }, // Mediterranean winters are green
};
export const GAZA_WATER = { body: '#579db5', deep: '#3f7f9c', foam: '#e3f3f7', front: 'rgba(50, 125, 160, 0.32)', sand: '#e8d5af', sandDark: '#c9b99a' };
/** What falls from the sky in this theme: no snow, poppy petals and jasmine in spring, olive leaves in autumn. */
export const GAZA_FALLING = {
  spring: { every: 2.4, colors: ['#d93636', '#faf6ec', '#ef6a5e'], vy: [18, 30], drift: 30 },
  autumn: { every: 1.4, colors: ['#a8b58a', '#6b7d45', '#c9b99a'], vy: [25, 45], drift: 40 },
};

const rand = (a, b) => a + Math.random() * (b - a);

/** Pixels of a sprite that catch the light: top edges (and top-left corners). */
const rimCache = new Map();
export const forgetRims = () => rimCache.clear();
function rimCanvas(sprite, frame = 'base') {
  const key = `${sprite.base.join('/')}|${frame}`;
  let c = rimCache.get(key);
  if (c) return c;
  const { w, h, px } = framePixels(sprite, frame, { lit: false });
  const on = new Set(px.map((p) => `${p.x},${p.y}`));
  c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  for (const p of px) if (!on.has(`${p.x},${p.y - 1}`) || (!on.has(`${p.x - 1},${p.y}`) && !on.has(`${p.x - 1},${p.y - 1}`))) g.fillRect(p.x, p.y, 1, 1);
  rimCache.set(key, c);
  return c;
}

/** A rim of light, tinted, over a sprite drawn the same way as drawSprite. */
function drawRim(ctx, sprite, { x, y, scale, frame = 'base', flip = false, color, alpha }) {
  if (alpha <= 0.01) return;
  const rim = rimCanvas(sprite, frame);
  // tint the white rim once per colour
  const key = `${color}`;
  rim.tinted ||= {};
  let t = rim.tinted[key];
  if (!t) {
    t = document.createElement('canvas');
    t.width = rim.width;
    t.height = rim.height;
    const g = t.getContext('2d');
    g.drawImage(rim, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, t.width, t.height);
    rim.tinted[key] = t;
  }
  const w = t.width * scale;
  const h = t.height * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(x), Math.round(y));
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(t, Math.round(-w / 2), -h, w, h);
  ctx.restore();
}

/**
 * The garden. `get()` returns what it needs each frame:
 * { save, world, groundTop, season, night, now: Date, menuRight, grown }.
 */
export function createGarden(ctx, get) {
  let layout = [];
  let layoutKey = '';
  const doves = [];
  const butterflies = [];
  const bits = []; // falling leaves and petals
  const blooms = []; // flowers that grew when the bond did
  let clock = 0;
  let nextVisit = rand(25, 60);
  let nextPass = rand(15, 40);
  let restedThisSleep = false;
  let leafT = rand(4, 8);
  const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)');

  const opts = () => get().save.garden || { flag: true, ambient: true, decor: true };
  /** Moving things (doves, sway, leaves) only when wanted, and never with reduced motion. */
  const moving = () => opts().ambient && !reducedMotion?.matches;

  function relayout() {
    const { save, world, now, menuRight, grown } = get();
    const o = opts();
    const variant = variantFor(now);
    const key = [world.width, world.mode, variant, o.flag, o.decor, menuRight, grown].join('|');
    if (key === layoutKey) return;
    layoutKey = key;
    layout = layoutGarden({ width: world.width, mode: world.mode, variant, flag: o.flag, decor: o.decor, left: menuRight + 8, scale: PROP_SCALE, grown });
    butterflies.length = 0;
    void save;
  }

  // ---- update ----------------------------------------------------------------------------
  /** calm: the player is focusing, so nobody new comes to visit until the break. */
  function update(dt, { pet, joyful, calm = false }) {
    clock += calm ? dt * 0.4 : dt; // the wind drops too
    relayout();
    const { world, groundTop, night, season, now } = get();
    const light = dayLight(now);
    const grass = world.mode === 'grass';
    const asleep = pet.state === 'sleep';
    if (!asleep) restedThisSleep = false;

    // doves: visitors land near the pet, others just fly across; none at night
    if (moving() && grass && night < 0.5 && !calm) {
      if ((nextVisit -= dt) <= 0) {
        nextVisit = rand(70, 180);
        if (!doves.some((d) => d.state !== 'pass')) doves.push(createDove(world, { petX: pet.x }));
      }
      // a sleeping pet sometimes gets company
      if (asleep && !restedThisSleep && pet.timer > 0 && !doves.some((d) => d.rest)) {
        restedThisSleep = true;
        if (Math.random() < 0.6) doves.push(createDove(world, { petX: pet.x, rest: true }));
      }
      if ((nextPass -= dt) <= 0) {
        nextPass = rand(40, 110);
        const slow = light.phase === 'sunset';
        const first = createDove(world, { visit: false, slow });
        doves.push(first);
        if (Math.random() < 0.5) doves.push({ ...first, x: first.x - first.facing * 22, y: first.y + 10, t: 0.3 }); // a pair
      }
    }
    for (let i = doves.length - 1; i >= 0; i--) {
      const alive = updateDove(doves[i], world, dt, { petX: pet.state === 'dragged' || pet.state === 'falling' ? -999 : pet.x, petAsleep: asleep });
      if (doves[i].state !== 'pass' && pet.loco !== 'walk' && Math.abs(doves[i].x - pet.x) < 40) scareDove(doves[i]);
      if (!alive) doves.splice(i, 1);
    }

    // butterflies in the morning and afternoon, around the flowers; a happy pet draws one over
    const wantFlies = !calm && moving() && grass && night < 0.2 && light.phase !== 'sunset' && season !== 'winter' && opts().decor ? (world.width > 1200 ? 2 : 1) : 0;
    while (butterflies.length < wantFlies) {
      const homes = layout.filter((p) => isFlower(p.sprite));
      const home = homes[Math.floor(Math.random() * homes.length)] || { x: world.width / 2 };
      butterflies.push({ hx: home.x, x: home.x, y: groundTop - 30, t: rand(0, 10), color: butterflies.length + (light.phase === 'morning' ? 0 : 1), toPet: false });
    }
    butterflies.length = Math.min(butterflies.length, wantFlies);
    butterflies.forEach((b, i) => {
      b.t += dt;
      b.toPet = joyful && i === 0 && pet.loco === 'walk';
      const gx = b.toPet ? pet.x + Math.cos(b.t * 1.7) * (pet.w * 0.6) : b.hx + Math.sin(b.t * 0.7) * 50 + Math.sin(b.t * 1.9) * 12;
      const gy = b.toPet ? pet.y - pet.h - 14 + Math.sin(b.t * 2.3) * 6 : groundTop - 26 + Math.sin(b.t * 1.3) * 14;
      b.x += (gx - b.x) * Math.min(1, dt * 1.6);
      b.y += (gy - b.y) * Math.min(1, dt * 1.6);
    });

    // now and then an olive leaf lets go
    if (moving() && !calm && grass && (leafT -= dt) <= 0) {
      leafT = rand(5, 11);
      const tree = layout.find((p) => isTree(p.sprite));
      if (tree) dropLeaves(tree, 1);
    }
    for (const b of bits) {
      b.age += dt;
      b.vx += Math.sin(clock * 2 + b.sway) * 18 * dt;
      b.x += b.vx * dt;
      b.y = Math.min(b.y + b.vy * dt, groundTop + 2);
    }
    for (let i = bits.length - 1; i >= 0; i--) if (bits[i].age >= bits[i].life) bits.splice(i, 1);
    for (const b of blooms) b.age += dt;
    for (const p of layout) if (p.drift && moving()) p.x = ((p.x + p.drift * dt + 40) % (world.width + 80)) - 40;
  }

  function dropLeaves(tree, n) {
    const { groundTop } = get();
    const h = SPRITE[tree.sprite].base.length * PROP_SCALE;
    const w = SPRITE[tree.sprite].base[0].length * PROP_SCALE;
    for (let i = 0; i < n; i++) {
      bits.push({
        sprite: Math.random() < 0.5 ? LEAVES.a : LEAVES.b,
        x: tree.x + rand(-w * 0.4, w * 0.4), y: groundTop - h * rand(0.55, 0.85),
        vx: rand(-10, 10), vy: rand(18, 30), sway: rand(0, 6), age: 0, life: rand(5, 8),
      });
    }
  }

  // ---- interactions (all on the existing ground strip, or a dove's own small rectangle) ----
  /** Grounded doves: small rectangles that take the mouse while they visit. */
  function hitRects() {
    return doves
      .filter((d) => ['stand', 'walk', 'look', 'peck', 'rest'].includes(d.state))
      .map((d) => ({ x: d.x - 18, y: d.y - 32, w: 36, h: 34 }));
  }
  function overDove(x, y) {
    return hitRects().some((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
  }
  /** A click on a dove: it gently flies off. */
  function clickDove(x, y) {
    const d = doves.find((d) => Math.abs(d.x - x) < 20 && y > d.y - 34 && y < d.y + 4);
    if (d) scareDove(d);
    return !!d;
  }
  /** A click on the ground: under a tree some leaves fall, on a flower a few petals fly. */
  function clickGround(x, burst) {
    if (get().save.theme !== 'gaza') return;
    for (const p of layout) {
      if (isTree(p.sprite) && Math.abs(p.x - x) < 26) dropLeaves(p, 4 + Math.floor(Math.random() * 3));
      if (isFlower(p.sprite) && Math.abs(p.x - x) < 12 && p.sprite !== 'poppyBud') {
        burst(p.x, get().groundTop - 20, p.sprite === 'jasmine' ? '#faf6ec' : '#d93636', 6, 50);
      }
    }
    for (const d of doves) if (Math.abs(d.x - x) < 30) scareDove(d);
  }
  /** The bond grew: a poppy blooms by the pet. */
  function bloom(x) {
    blooms.push({ x: Math.round(x), age: 0, flip: Math.random() < 0.5 });
    if (blooms.length > 6) blooms.shift();
  }

  // ---- drawing ------------------------------------------------------------------------------
  const wind = (p, speed = 1.1) => (moving() ? Math.sin(clock * speed + p.phase + p.x * 0.004) : 0);

  function frameOf(p) {
    if (p.sprite === 'flag') return null;
    if (isTree(p.sprite)) return wind(p, 0.55) > 0.55 ? 'sway' : 'base';
    if (isFlower(p.sprite)) {
      const w = wind(p);
      return w > 0.5 ? 'sway' : w < -0.6 ? 'swayBack' : 'base';
    }
    return 'base';
  }

  function drawProp(p, groundTop, extra = {}) {
    if (p.sprite === 'flag') {
      const i = moving() ? Math.floor(clock * 5 + p.phase) % FLAG_FRAMES.length : 1;
      drawSprite(ctx, FLAG_FRAMES[i], { x: p.x, y: groundTop + 3, scale: PROP_SCALE, ...extra });
      return;
    }
    const sprite = SPRITE[p.sprite];
    const frame = frameOf(p);
    drawSprite(ctx, sprite, { x: p.x, y: groundTop + (isFlower(p.sprite) ? 2 : 3), scale: PROP_SCALE, frame, flip: !!p.flip, ...extra });
  }

  /** The kite from the 12th block on, over the olive or tied to a boat; its string fades towards you. */
  function drawKite() {
    const { world, groundTop, grown } = get();
    if (!grown?.includes('kite')) return;
    const post = layout.find((p) => (world.mode === 'water' ? p.layer === 'sea' : p.own));
    const t = moving() ? clock : 0;
    const fromX = Math.round(post?.x ?? world.width * 0.3);
    const x = Math.round(Math.min(world.width - 60, fromX + 92 + Math.sin(t * 0.35) * 10));
    const y = Math.round(groundTop - 104 + Math.sin(t * 0.6) * 5); // bottom of the kite
    const fromY = groundTop - 14;
    ctx.fillStyle = 'rgba(90, 74, 58, 0.7)';
    for (let i = 0; i <= 40; i++) {
      const k = i / 40; // a slack string
      ctx.fillRect(Math.round(fromX + (x - fromX) * k), Math.round(fromY + (y - 24 - fromY) * k + Math.sin(k * Math.PI) * 12), 2, 2);
    }
    for (let i = 1; i <= 9; i++) {
      const sway = Math.round(Math.sin(t * 1.6 - i * 0.55) * Math.min(6, i));
      ctx.fillStyle = '#8a6a4a';
      ctx.fillRect(x + sway - 1, y + i * 4 - 4, 2, 4);
      if (i % 3 === 0) drawSprite(ctx, KITE_BOWS[(i / 3) % 2], { x: x + sway, y: y + i * 4 + 2, scale: 2 });
    }
    drawSprite(ctx, KITE, { x, y, scale: 3 });
  }

  /** Behind the pet: the sea (boats, sea floor) or the garden (trees, flag, flowers, things on the grass). */
  function drawBack() {
    const { world, groundTop, night, now } = get();
    relayout();
    drawKite();
    if (world.mode === 'water') {
      // a sandy sea floor with shells, under the water tint
      ctx.fillStyle = GAZA_WATER.sand;
      ctx.fillRect(0, world.height - 8, world.width, 8);
      ctx.fillStyle = GAZA_WATER.sandDark;
      for (let x = 0; x < world.width; x += 12) if ((x * 7919) % 5 === 0) ctx.fillRect(x, world.height - 4, 4, 4);
      for (const p of layout) {
        if (p.layer === 'floor') drawSprite(ctx, SPRITE[p.sprite], { x: p.x, y: world.height, scale: PROP_SCALE, flip: p.flip });
        if (p.layer === 'sea') {
          const bob = moving() ? Math.round(Math.sin(clock * 1.2 + p.phase)) * BOAT_SCALE : 0;
          drawSprite(ctx, SPRITE[p.sprite], { x: p.x, y: groundTop + 6 + bob, scale: BOAT_SCALE, flip: p.flip });
        }
      }
      // the flag flies at the bow of a boat, so it keeps facing the hoist the right way
    } else {
      for (const layer of ['back', 'ground', 'flower']) for (const p of layout) if (p.layer === layer) drawProp(p, groundTop);
      for (const b of blooms) {
        const sprite = b.age < 0.8 ? FLOWERS.poppyBud : b.age < 1.6 ? FLOWERS.poppyHalf : FLOWERS.poppy;
        drawSprite(ctx, sprite, { x: b.x, y: groundTop + 2, scale: PROP_SCALE, flip: b.flip });
      }
      // at night doves sleep in the olive tree
      if (night > 0.6) {
        const tree = layout.find((p) => p.sprite in TREES && !p.own);
        if (tree) {
          const t = TREES[tree.sprite];
          const top = groundTop + 3 - t.base.length * PROP_SCALE;
          drawSprite(ctx, DOVES.sleep, { x: tree.x - 18, y: top + 7 * PROP_SCALE, scale: 2 });
          if (tree.sprite !== 'oliveC') drawSprite(ctx, DOVES.sleep, { x: tree.x + 30, y: top + 9 * PROP_SCALE, scale: 2, flip: true });
        }
      }
    }
    // the light of the day, on the garden only (drawn pixels only: the desktop stays clear)
    const light = dayLight(now);
    const tint = light.glow > 0 ? `rgba(244, 146, 92, ${0.3 * light.glow * (1 - night * 0.5)})` : light.fresh > 0 ? `rgba(255, 246, 200, ${0.1 * light.fresh})` : null;
    if (tint) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = tint;
      ctx.fillRect(0, groundTop - 140, world.width, world.height - groundTop + 140);
      ctx.restore();
    }
  }

  /** In front of the pet: doves, butterflies, falling leaves. */
  function drawFront() {
    for (const d of doves) {
      const frame = doveFrame(d);
      // passing doves are a little smaller, as if further away
      drawSprite(ctx, DOVES[frame], { x: d.x, y: d.y, scale: d.state === 'pass' ? 2 : 3, flip: d.facing < 0 });
    }
    butterflies.forEach((b, i) => {
      const f = butterfly(b.color);
      drawSprite(ctx, Math.floor(b.t / 0.12) % 2 ? f.open : f.shut, { x: b.x, y: b.y, scale: 3 });
      void i;
    });
    for (const b of bits) {
      const sprite = Math.floor(b.age * 3 + b.sway) % 2 ? LEAVES.a : LEAVES.b;
      drawSprite(ctx, sprite, { x: b.x, y: b.y, scale: 3, alpha: Math.min(1, (b.life - b.age) * 1.5) });
    }
  }

  /** After the night tint: rims of sunset gold, morning light or moonlight; glowing specks at night. */
  function drawLight() {
    const { world, groundTop, night, now } = get();
    if (world.mode !== 'grass') return;
    const light = dayLight(now);
    const rim = light.glow > night ? ['#ffc06a', 0.7 * light.glow] : night > 0.3 ? ['#cfe0ff', 0.45 * night] : light.glow > 0 ? ['#ffc874', 0.55 * light.glow] : light.fresh > 0 ? ['#fff3c4', 0.3 * light.fresh] : null;
    if (rim) {
      for (const p of layout) {
        if (!isTree(p.sprite) && p.sprite !== 'jasmine' && p.sprite !== 'flag') continue;
        const sprite = p.sprite === 'flag' ? FLAG_FRAMES[moving() ? Math.floor(clock * 5 + p.phase) % FLAG_FRAMES.length : 1] : SPRITE[p.sprite];
        const frame = p.sprite === 'flag' ? 'base' : frameOf(p);
        drawRim(ctx, sprite, { x: p.x, y: groundTop + 3, scale: PROP_SCALE, frame, flip: !!p.flip, color: rim[0], alpha: rim[1] });
      }
    }
    // night: jasmine gives off little glowing specks
    if (night > 0.3 && moving()) {
      for (const p of layout) {
        if (p.sprite !== 'jasmine') continue;
        for (let i = 0; i < 3; i++) {
          const t = (clock * 0.25 + i / 3 + p.phase) % 1;
          ctx.globalAlpha = night * Math.sin(t * Math.PI) * 0.8;
          ctx.fillStyle = '#fffbe6';
          ctx.fillRect(Math.round((p.x + Math.sin(t * 6 + i) * 14) / 3) * 3, Math.round((groundTop - 20 - t * 50) / 3) * 3, 3, 3);
        }
      }
      ctx.globalAlpha = 1;
    }
  }

  /** Dev helper: a dove comes to visit now (rest: it settles down next to a sleeping pet). */
  function inviteDove(petX, rest = false) {
    doves.push(createDove(get().world, { petX, rest }));
  }

  return { update, inviteDove, drawBack, drawFront, drawLight, hitRects, overDove, clickDove, clickGround, bloom, get doves() { return doves; }, get layout() { return layout; } };
}

// ---- accessories, drawn over the pet exactly where its own pixels are -----------------------
const accCache = new Map();
export function drawAccessory(ctx, kind, accessory, { sprite, frame, legless, flip, x, y, scale }) {
  if (!accessory || accessory === 'none') return;
  const key = `${kind}|${accessory}|${frame}`;
  if (!accCache.has(key)) {
    const a = accessoryPlacement(kind, accessory, frame);
    accCache.set(key, a && { ...a, sprite: { palette: a.palette, base: a.rows } });
  }
  const a = accCache.get(key);
  if (!a) return;
  const pet = spriteCanvas(sprite, frame, legless);
  const acc = spriteCanvas(a.sprite);
  const w = pet.width * scale;
  const h = pet.height * scale;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(acc, Math.round(-w / 2) + a.dx * scale, -h + a.dy * scale, acc.width * scale, acc.height * scale);
  ctx.restore();
}

// ---- a strip of tatreez cross-stitch (menu borders, the Menu button) ----------------------------
/** Little diamonds and stitches along a line, `px` screen pixels per stitch. */
export function drawTatreezBand(ctx, x, y, width, px = 2) {
  const tile = ['..r..k', '.rgr.k', 'rgygrk', '.rgr.k', '..r..k'];
  for (let i = 0; i * 6 * px < width; i++)
    tile.forEach((row, ty) =>
      [...row].forEach((ch, tx) => {
        if (ch === '.' || (i * 6 + tx) * px >= width) return;
        ctx.fillStyle = TATREEZ[ch];
        ctx.fillRect(x + (i * 6 + tx) * px, y + ty * px, px, px);
      }),
    );
}
