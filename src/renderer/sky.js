// The living sky on the strip: clouds, a few birds, the moon, faint stars and
// the constellation earned by focusing. All of it is thin and see-through, takes
// no clicks and runs inside the stage's one drawing loop (no timers of its own).
import { CLOUDS, STAR, STAR_SMALL, MOON, BIRDS, HOUSES } from '../game/sprites/sky.js';
import { TREES } from '../game/sprites/garden.js';
import { starPicture, shownShape, starsNeeded } from '../game/heavens.js';
import { dayLight, seededRandom } from '../game/garden.js';
import { drawSprite } from './pixels.js';

const rand = (a, b) => a + Math.random() * (b - a);
const HOUSE_SCALE = 3;
const STAR_STEP = 1.6; // screen pixels per constellation pixel
const REVEAL = 25; // seconds a new star shows, also by day

const CLOUD_SET = [
  { shape: 'big', at: 0.12, y: 44, speed: 2.4, scale: 3, alpha: 0.72 },
  { shape: 'wisp', at: 0.47, y: 24, speed: 1.5, scale: 2, alpha: 0.6 },
  { shape: 'small', at: 0.78, y: 58, speed: 3, scale: 3, alpha: 0.66 },
];

/** Points and thin lines of a constellation, also used by the album in the menu. */
export function drawConstellation(ctx, name, stars, { x, y, step, star = STAR_SMALL, scale = 1, rest = false, alpha = 1, twinkle = null, hide = -1 }) {
  const pic = starPicture(name, stars);
  const px = (v) => Math.round(v * step);
  ctx.save();
  ctx.fillStyle = '#c99a45';
  ctx.globalAlpha = alpha * 0.75;
  for (const [a, b, c, d] of pic.lines) {
    const n = Math.max(Math.abs(px(c) - px(a)), Math.abs(px(d) - px(b)));
    for (let i = 0; i <= n; i += 3) ctx.fillRect(x + px(a) + Math.round(((px(c) - px(a)) * i) / n), y + px(b) + Math.round(((px(d) - px(b)) * i) / n), 1, 1);
  }
  if (rest) {
    ctx.fillStyle = '#8f97b8';
    ctx.globalAlpha = alpha * 0.7;
    for (const [a, b] of pic.rest) ctx.fillRect(x + px(a) - 1, y + px(b) - 1, 2, 2);
  }
  ctx.restore();
  // (drawSprite keeps the composite mode the caller set)
  pic.points.forEach(([a, b], i) => {
    if (i === hide) return;
    drawSprite(ctx, star, { x: x + px(a), y: y + px(b) + Math.floor((star.base.length * scale) / 2) + 1, scale, alpha: alpha * (twinkle ? twinkle(i) : 1) });
  });
}

/** Where a house stands: left of the flag and the jasmine, well away from the Menu button. */
export const houseX = (width) => Math.round(width - (width < 800 ? 190 : 350));

/** A house with its olive tree, bottom-centre at (x, y). Also used by the shop. */
export function drawHouse(ctx, home, { x, y, scale = HOUSE_SCALE }) {
  if (home === 'olivehouse') drawSprite(ctx, TREES.oliveC, { x: x - 33 * scale, y, scale });
  drawSprite(ctx, HOUSES[home], { x, y, scale });
}

/** The lit window panes of a house, for after dark. */
const glowCache = new Map();
function windowsOf(home) {
  if (!glowCache.has(home)) {
    const { palette, base } = HOUSES[home];
    glowCache.set(home, { palette: { y: palette.y, w: palette.w }, base: base.map((r) => r.replace(/[^yw]/g, '.')) });
  }
  return glowCache.get(home);
}

/** `get()` -> { world, groundTop, night, now, stars, picked, home, calm, focus: 0..1 | null }. */
export function createSky(ctx, get) {
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => !!reduced?.matches;
  let clock = 0;
  let flock = null;
  let nextFlock = rand(40, 100);
  let shooting = null;
  let nextShooting = rand(40, 120);
  let reveal = 0;
  let flight = null; // the newest star on its way up

  const spot = (world, name) => ({ name, x: Math.round(world.width * 0.46), y: 12 });

  function update(dt) {
    const { world, night, calm } = get();
    if (!still()) clock += dt;
    reveal = Math.max(0, reveal - dt);
    if (flight && (flight.t += dt / 2.6) >= 1) flight = null;
    if (still()) return void ((flock = shooting = null));
    if (flock) {
      flock.x += flock.dir * 46 * dt;
      flock.t += dt;
      if (flock.x < -120 || flock.x > world.width + 120) flock = null;
    } else if (!calm && night < 0.4 && (nextFlock -= dt) <= 0) {
      nextFlock = rand(90, 220);
      const dir = Math.random() < 0.5 ? 1 : -1;
      flock = { dir, x: dir > 0 ? -60 : world.width + 60, y: rand(34, 70), t: 0, n: 4 + Math.floor(Math.random() * 3) };
    }
    if (shooting) {
      if ((shooting.t += dt / 0.9) >= 1) shooting = null;
    } else if (!calm && night > 0.7 && (nextShooting -= dt) <= 0) {
      nextShooting = rand(60, 180);
      shooting = { x: rand(0.15, 0.85) * world.width, y: rand(8, 30), dir: Math.random() < 0.5 ? 1 : -1, t: 0 };
    }
  }

  /** Clouds and birds: before the ground and the pet, so the night tint falls on them too. */
  function drawBack() {
    const { world, night, now, focus } = get();
    const { glow } = dayLight(now);
    const cloud = (shape, x, y, scale, alpha) => {
      drawSprite(ctx, CLOUDS[shape].day, { x, y, scale, alpha });
      if (glow > 0) drawSprite(ctx, CLOUDS[shape].dusk, { x, y, scale, alpha: alpha * glow });
    };
    const span = world.width + 200;
    for (const c of CLOUD_SET.slice(0, world.width < 800 ? 2 : 3)) {
      cloud(c.shape, ((c.at * span + clock * c.speed) % span) - 100, c.y, c.scale, c.alpha * (1 - night * 0.55));
    }
    // the session's own little cloud: it crosses the sky once, from start to finish
    if (focus !== null) cloud('small', 60 + focus * (world.width - 120), 88, 3, 0.9);
    if (flock) {
      for (let i = 0; i < flock.n; i++) {
        const row = Math.ceil(i / 2);
        const frame = BIRDS[Math.floor(flock.t * 4 + i * 0.7) % 2];
        drawSprite(ctx, frame, { x: flock.x - flock.dir * row * 17, y: flock.y + (i % 2 ? -1 : 1) * row * 8, scale: 2, alpha: 0.8 });
      }
    }
  }

  /** The house you put out: on the grass, or on a jetty when the ground is water. */
  function drawHome() {
    const { world, groundTop, home } = get();
    if (!home) return;
    const x = houseX(world.width);
    if (world.mode !== 'water') return drawHouse(ctx, home, { x, y: groundTop + 4 });
    const deck = groundTop - 6;
    drawSprite(ctx, HOUSES.jetty, { x, y: deck + HOUSES.jetty.base.length * HOUSE_SCALE, scale: HOUSE_SCALE });
    drawSprite(ctx, HOUSES[home], { x, y: deck + 2, scale: HOUSE_SCALE });
  }

  /** After the night tint: window light, then moon and stars, painted behind everything already there. */
  function drawLight() {
    const { world, groundTop, night, home, stars, picked } = get();
    if (home && night > 0.2) {
      const y = world.mode === 'water' ? groundTop - 4 : groundTop + 4;
      drawSprite(ctx, windowsOf(home), { x: houseX(world.width), y, scale: HOUSE_SCALE, alpha: Math.min(1, night * 1.2) });
    }
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    const seen = Math.max(night, Math.min(1, reveal / 4));
    if (stars > 0 && seen > 0.05) {
      const at = spot(world, shownShape(stars, picked));
      const newest = Math.min(stars, starsNeeded(at.name)) - 1;
      const twinkle = still() ? null : (i) => 0.82 + 0.18 * Math.sin(clock * 1.1 + i * 2.1);
      drawConstellation(ctx, at.name, stars, { ...at, step: STAR_STEP, alpha: seen, twinkle, hide: flight ? newest : -1 });
    }
    if (night > 0.05) {
      drawSprite(ctx, MOON, { x: world.width * 0.86, y: 46, scale: 3, alpha: night * 0.95 });
      // faint, bluish and tiny: only scenery, unlike the golden ones
      const rng = seededRandom(77);
      const n = Math.min(26, Math.round(world.width / 70));
      for (let i = 0; i < n; i++) {
        const x = Math.round(rng() * world.width);
        const y = Math.round(6 + rng() * 84);
        ctx.globalAlpha = night * (0.45 + 0.3 * Math.sin(clock * 0.8 + i * 1.7));
        ctx.fillStyle = '#c3d3f5';
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    if (shooting) {
      ctx.save();
      ctx.fillStyle = '#eaf2ff';
      for (let i = 0; i < 9; i++) {
        const k = shooting.t * 120 - i * 5;
        ctx.globalAlpha = Math.max(0, Math.sin(shooting.t * Math.PI) * (1 - i / 9));
        ctx.fillRect(Math.round(shooting.x + shooting.dir * k), Math.round(shooting.y + k * 0.4), 3, 2);
      }
      ctx.restore();
    }
    if (flight) {
      const at = spot(world, shownShape(stars, picked));
      const pic = starPicture(at.name, stars);
      const [sx, sy] = pic.points[pic.points.length - 1];
      const k = 1 - (1 - flight.t) ** 3; // quick at first, then it settles
      const x = flight.x + (at.x + sx * STAR_STEP - flight.x) * k;
      const y = flight.y + (at.y + sy * STAR_STEP - flight.y) * k;
      drawSprite(ctx, STAR, { x, y: y + 7, scale: flight.t > 0.85 ? 1 : 2 });
    }
  }

  /** The session is over: its last star rises from the pet and takes its place. */
  function rise(x, y) {
    reveal = REVEAL;
    flight = still() ? null : { x, y, t: 0 };
  }

  return { update, drawBack, drawHome, drawLight, rise, dev: { flock: () => (nextFlock = 0), shoot: () => (nextShooting = 0) } };
}
