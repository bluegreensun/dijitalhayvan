// The strip at the bottom of the screen: game loop, drawing and mouse input.
import { SPRITES, ITEMS } from '../game/sprites/animals.js';
import { ANIMALS, modeFor, canChangeMode } from '../game/animals.js';
import * as P from '../game/pet.js';
import { createWorld, groundTop, foodRestY, dropFood, updateFoods, dropBall, kickBall, updateBall, BALL_R } from '../game/world.js';
import { tutorialAdvance, tutorialStep } from '../game/tutorial.js';
import { decay, feed, cheer, isSad, RESTING_FACTOR } from '../game/needs.js';
import { addBondTime, addCare, bondLevel, today } from '../game/bond.js';
import { VOICES, EFFECTS, SAD_PITCH } from '../game/sounds.js';
import { animFrame, animLength, spriteScale } from '../game/sprite.js';
import { drawSprite, forgetSprites } from './pixels.js';
import { play, unlockAudio } from './sound.js';
import { nightness, seasonOf } from '../game/sky.js';
import { createGarden, drawAccessory, drawTatreezBand, GAZA_GRASS, GAZA_WATER, GAZA_FALLING, forgetRims } from './garden.js';
import { accessoryAllowed } from '../game/garden.js';
import * as F from '../game/focus.js';
import { grown, nextGrowth, SHAPES, starsNeeded } from '../game/heavens.js';
import { createSky } from './sky.js';
import { STAR } from '../game/sprites/sky.js';

const SCALE = 4; // ground, particles and items
const PET_SCALE = 3; // animals without a `scale` of their own (see sprites/animals.js)
const MAX_FOOD = 3;
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const api = window.pets;

const ready = await api.invoke('stage:ready');
let save = ready.save;
let strings = ready.strings;
const world = createWorld(innerWidth, innerHeight, save.mode, PET_SCALE);
let pet = P.createPet(save.active, world, innerWidth * 0.75);
const particles = [];
let clock = 0;
let lastState = ''; // to start the eat and idle animations at their first frame
let eatFrom = 0;
let idleFrom = 0;
let barsFor = 0; // seconds to keep the need bars visible
const gaza = () => save.theme === 'gaza';

// ---- sizing ---------------------------------------------------------------
function resize() {
  const dpr = devicePixelRatio || 1;
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  world.width = innerWidth;
  world.height = innerHeight;
  pet.x = Math.min(pet.x, world.width - pet.w / 2);
}
addEventListener('resize', resize);
/** The graphics process can restart (driver update, waking up): the canvas loses its scale, cached pictures go empty. */
function redrawAll() {
  forgetSprites();
  forgetRims();
  resize();
}
canvas.addEventListener('contextrestored', redrawAll);
resize();

// ---- saving -----------------------------------------------------------------
const saveNow = () => api.send('stage:save', save);
setInterval(saveNow, 5000);

const needs = () => save.pets[save.active];
const setNeeds = (n) => (save.pets[save.active] = n);

// ---- bond ---------------------------------------------------------------------
let levelUpFor = 0; // seconds to show the "bond grew" bubble
let levelShown = 1;
function growBond(next) {
  const before = bondLevel(needs().bond);
  setNeeds(next);
  const after = bondLevel(needs().bond);
  if (after <= before) return;
  levelShown = after;
  levelUpFor = 4;
  if (calm()) return saveNow();
  if (gaza() && world.mode === 'grass') garden.bloom(pet.x + pet.facing * -40);
  for (let i = 0; i < 5; i++) spawn({ item: 'heart', x: pet.x + rand(-30, 30), y: pet.y - pet.h - rand(0, 20), vy: rand(-60, -30), life: 1.6, scale: 3 });
  saveNow();
}
const care = (kind) => growBond(addCare(needs(), kind, today()));

// ---- working together (rules in focus.js) ------------------------------------------
const stopwatch = F.createStopwatch();
const calm = () => F.isFocusing(save.work); // the pet rests and nothing asks for attention
/** Counted again only when the record changes, not on every frame. */
let facts = {};
function workFacts() {
  if (facts.of !== save.work) {
    const minutes = F.focusMinutes(save.work);
    facts = { of: save.work, stars: F.stars(save.work), grown: grown(minutes), owned: save.work.bought.map((b) => b.item) };
  }
  return facts;
}
const notices = []; // quiet speech bubbles, one after the other
let noticeFor = 0;
function notice(text) {
  notices.push(text);
  if (notices.length === 1) noticeFor = 9;
}

/** Look at the clock: add the time that really went by, or pause after a sleep. */
function beat() {
  const { ms, gap } = stopwatch(Date.now(), performance.now());
  if (!save.work.session?.running) return;
  if (gap) return void ((save.work = F.pause(save.work, true)), saveNow());
  const { work, events } = F.advance(save.work, ms);
  save.work = work;
  if (!events.length) return;
  const t = strings.work;
  if (events.some((e) => e.type === 'rest-over')) notice(t.restOver);
  if (events.some((e) => e.type === 'done')) {
    const { minutes, blocks } = work.last;
    notice(`${t.focused.replace('{n}', minutes)} ${gainText(blocks)}`);
    celebrate(work.last.blocks);
    sky.rise(pet.x, pet.y - pet.h);
  }
  saveNow();
}
// always numbers, in every language
const gainText = (blocks) => strings.work.gain.replace('{n}', blocks * F.BLOCK_MIL).replace('{v}', blocks);

/** Shapes and garden news from this session, told only now that it is over. */
function celebrate(blocks) {
  const t = strings.work;
  const now = workFacts();
  const was = now.stars - blocks;
  for (const name of SHAPES) if (was < starsNeeded(name) && now.stars >= starsNeeded(name)) notice(t.shapeDone.replace('{n}', t.shapes[name]));
  if (!gaza()) return;
  const old = nextGrowth(was * F.BLOCK_MIN);
  if (old && now.grown.includes(old)) notice(`${t.gardenTitle}: ${t.growth[old]}`);
}
setInterval(beat, 1000);

function workAction(type, value) {
  beat(); // time up to this moment belongs to the old state
  const before = save.work;
  save.work = F.workCommand(before, type, value);
  if (save.work === before) return;
  if (type === 'focus') {
    if (value.do === 'start') notices.length = 0;
    if (value.do === 'stop' && save.work.last) {
      celebrate(save.work.last.blocks);
      sky.rise(pet.x, pet.y - pet.h);
    }
  }
}

// ---- night and seasons, from the real clock and calendar ------------------------------
let fakeTime = null; // dev: __dh.setTime('2026-01-10T22:00') to look at a winter night
const now = () => (fakeTime ? new Date(fakeTime) : new Date());
let night = nightness(now());
let season = seasonOf(now());
setInterval(() => ((night = nightness(now())), (season = seasonOf(now()))), 10000);

// ---- the Gaza theme's garden (see garden.js) ---------------------------------------
const garden = createGarden(ctx, () => ({
  save, world, groundTop: groundTop(world), season, night, now: now(),
  menuRight: menuRect ? menuRect.x + menuRect.w : 110, grown: workFacts().grown,
}));
const sky = createSky(ctx, () => {
  const { session, home, sky: picked } = save.work;
  return {
    world, groundTop: groundTop(world), night, now: now(), stars: workFacts().stars, picked, home, calm: calm(),
    focus: session?.kind === 'focus' ? session.ms / (session.minutes * 60000) : null,
  };
});

// Grass colours by season: top edge, body, dark tufts and little dots (flowers, leaves).
const GRASS = {
  spring: { top: '#7ccf63', body: '#55ad48', dark: '#3f8f3a', dots: ['#ff9ec7', '#ffe066', '#ffffff'] },
  summer: { top: '#6cc35f', body: '#4fa846', dark: '#3f8f3a', dots: [] },
  autumn: { top: '#c3b04c', body: '#8f9a3e', dark: '#6f7a2e', dots: ['#e07b39', '#c8452c', '#e8b23a'] },
  winter: { top: '#f4f8ff', body: '#7a9c74', dark: '#5f8259', dots: [] }, // snow on top
};
const WATER = {
  winter: { body: '#5f9ed6', deep: '#4b86bf', foam: '#e3f2ff' }, // a little icy
  other: { body: '#3d8fd6', deep: '#2f75b8', foam: '#9fd3f5' },
};
// what falls from the sky: snow in winter, leaves in autumn, petals in spring
const FALLING = {
  winter: { every: 0.12, colors: ['#ffffff', '#eef6ff'], vy: [22, 40], drift: 18 },
  autumn: { every: 1.1, colors: ['#e07b39', '#c8452c', '#e8b23a'], vy: [25, 45], drift: 40 },
  spring: { every: 2.2, colors: ['#ffb3d1', '#ffffff'], vy: [18, 30], drift: 30 },
};
let fallT = 0;
function updateFalling(dt) {
  const f = gaza() ? GAZA_FALLING[season] : FALLING[season];
  if (!f || (fallT -= dt) > 0) return;
  fallT = calm() ? f.every * 4 : f.every;
  const vy = rand(...f.vy);
  const top = groundTop(world);
  spawn({
    x: rand(0, world.width), y: -4, vx: rand(-f.drift, f.drift) / 2, vy, life: top / vy,
    color: f.colors[Math.floor(Math.random() * f.colors.length)], sway: rand(0, 6),
  });
}

// ---- sound (off unless turned on in the menu) ------------------------------------------
const sfx = (sound, pitch = 1) => save.sound && play(sound, pitch);

// ---- particles ----------------------------------------------------------------
function spawn(p) {
  particles.push({ vx: 0, vy: 0, life: 1, age: 0, size: SCALE, ...p });
}
const rand = (a, b) => a + Math.random() * (b - a);

function burst(x, y, color, n, speed = 120) {
  for (let i = 0; i < n; i++)
    spawn({ x, y, color, vx: rand(-speed, speed), vy: rand(-speed * 1.6, -speed * 0.3), gravity: 600, life: rand(0.4, 0.8) });
}
const floatItem = (item, x, y, scale = 3, life = 1.2) => spawn({ item, x, y, vy: -30, life, scale });

// ---- actions --------------------------------------------------------------------
// favourite = the animal's own food; plain food and treats are the same for everyone
const FOOD_ITEM = { plain: 'pellets', treat: 'cookie' };
function feedPet(type = 'favorite') {
  if (world.foods.length >= MAX_FOOD) return;
  const x = pet.x + pet.facing * rand(50, 120);
  dropFood(world, FOOD_ITEM[type] || ANIMALS[pet.kind].food, Math.max(20, Math.min(world.width - 20, x)), FOOD_ITEM[type] ? type : 'favorite');
}

function throwBall() {
  const dir = pet.x < world.width / 2 ? 1 : -1;
  dropBall(world, pet.x + dir * rand(120, 220), BALL_R * 2);
  kickBall(world, dir * rand(40, 120), 0);
  sfx(EFFECTS.whoosh);
}

function setMode(mode) {
  if (mode === world.mode) return;
  save.mode = world.mode = mode;
  P.resettle(pet, world);
}

function select(kind) {
  if (!ANIMALS[kind] || kind === save.active) return;
  floatItem('puff', pet.x, pet.y - pet.h / 2 + 12, 6, 0.6);
  save.active = kind;
  world.foods = [];
  world.ball = null;
  resetGesture(); // whatever was being held is gone
  save.mode = world.mode = modeFor(kind, save.mode);
  pet = P.createPet(kind, world, pet.x);
  barsFor = 3;
  saveNow();
}

// ---- tutorial ---------------------------------------------------------------------
let menuStepFor = 6; // the last step ends by itself after a few seconds (also after a restart)
function tutorial(action) {
  const next = tutorialAdvance(save.tutorial, action);
  if (next === save.tutorial) return;
  save.tutorial = next;
  menuStepFor = 6;
  if (action !== 'skip') floatItem('heart', pet.x, pet.y - pet.h - 8);
  saveNow();
}

// ---- follow the mouse / keyboard control (positions and keys come from main) ---------
let following = !!save.follow;
let cursor = null;
let controlling = false;
let hintFor = 0; // seconds to show the keyboard hint bubble
api.on('follow', (on) => {
  following = on;
  cursor = null;
  if (save.follow !== on) (save.follow = on), saveNow();
});
api.on('cursor', (c) => (cursor = c));
api.on('control', (on) => ((controlling = on), (hintFor = on ? 4 : 0)));
api.on('key', (key) => {
  if (key === 'Left') P.commandStep(pet, world, -1);
  if (key === 'Right') P.commandStep(pet, world, 1);
  if (key === 'Up' || key === 'Space') P.commandJump(pet, world);
  if (key === 'Down') P.commandDown(pet, world);
});
api.on('strings', (s) => (strings = s));

api.on('select', select);
api.on('cmd', ({ type, value }) => {
  if (type === 'redraw') return redrawAll();
  if (type === 'beat') return beat(); // from the app, because a hidden page's own timers run late
  if (['focus', 'task', 'shop', 'sky'].includes(type)) return workAction(type, value), saveNow();
  barsFor = 2;
  if (type === 'feed') feedPet(value || 'favorite');
  if (type === 'ball') throwBall();
  if (type === 'run') P.commandRun(pet, world);
  if (type === 'fly') P.commandFly(pet, world);
  if (type === 'swim') {
    if (ANIMALS[pet.kind].canSwim && world.mode !== 'water' && canChangeMode(pet.kind)) setMode('water');
    P.commandSwim(pet, world);
  }
  if (type === 'tutorial') save.tutorial = 0;
  if (type === 'menu-opened') return tutorial('menu');
  if (type === 'lang') save.lang = value;
  if (type === 'sound') {
    save.sound = !!value;
    sfx(VOICES[pet.kind]); // say hello so you know it works
  }
  if (type === 'mode' && canChangeMode(pet.kind)) setMode(value);
  if (type === 'theme') save.theme = value === 'gaza' ? 'gaza' : 'original';
  if (type === 'garden' && value && typeof value.key === 'string' && value.key in save.garden) save.garden[value.key] = !!value.on;
  if (type === 'accessory') {
    save.accessories = { ...save.accessories };
    if (!value || value === 'none') delete save.accessories[save.active];
    else if (accessoryAllowed(value, bondLevel(needs().bond), workFacts().owned)) save.accessories[save.active] = value;
  }
  saveNow();
});

// ---- mouse ------------------------------------------------------------------------
const mouse = { x: -1, y: -1, down: null, dragging: false, offset: null, samples: [] };

const overGround = (x, y) => y >= groundTop(world) - 2;
let skipRect = null; // the × on the tutorial bubble
const inRect = (r, x, y) => r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
const overSkip = (x, y) => inRect(skipRect, x, y);
let menuRect = null; // the always-visible "🐾 Menu" button on the left of the ground
const overMenuButton = (x, y) => inRect(menuRect, x, y);

function overBall(x, y) {
  const b = world.ball;
  return b && Math.abs(x - b.x) < BALL_R + 6 && y > b.y - BALL_R * 2 - 6 && y < b.y + 6;
}

function overPet(x, y) {
  const pad = 6;
  return x > pet.x - pet.w / 2 - pad && x < pet.x + pet.w / 2 + pad && y > pet.y - pet.h - pad && y < pet.y + pad;
}

// The window lets clicks through to the desktop except on these rectangles
// (the pet, the ground, the tutorial ×). main.js watches the cursor and
// switches click-through; while a button is held it keeps the mouse.
let lastHit = '';
function sendHit() {
  const pad = 8;
  const rects = [
    { x: pet.x - pet.w / 2 - pad, y: pet.y - pet.h - pad - 16, w: pet.w + pad * 2, h: pet.h + pad * 2 + 16 },
    { x: 0, y: groundTop(world) - 2, w: world.width, h: world.height },
  ];
  if (skipRect) rects.push(skipRect);
  if (menuRect) rects.push(menuRect);
  const b = world.ball;
  if (b) rects.push({ x: b.x - BALL_R - 6, y: b.y - BALL_R * 2 - 6, w: BALL_R * 2 + 12, h: BALL_R * 2 + 12 });
  if (gaza()) rects.push(...garden.hitRects()); // small, and only while a dove is on the grass
  const hit = { rects: rects.map((r) => ({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) })), hold: !!mouse.down || mouse.dragging };
  const key = JSON.stringify(hit);
  if (key !== lastHit) (lastHit = key), api.send('stage:hit', hit);
}

function updateMouseCapture() {
  const { x, y } = mouse;
  sendHit();
  document.body.classList.toggle('hover', (overPet(x, y) || overBall(x, y) || overMenuButton(x, y) || (gaza() && garden.overDove(x, y))) && !mouse.dragging);
  document.body.classList.toggle('pick', !overPet(x, y) && overGround(x, y) && !mouse.dragging);
  document.body.classList.toggle('grab', mouse.dragging);
}

addEventListener('pointermove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  if (mouse.down && !mouse.dragging && Math.hypot(e.clientX - mouse.down.x, e.clientY - mouse.down.y) > 4) {
    mouse.dragging = true;
    if (!mouse.ball) P.grab(pet);
  }
  if (mouse.dragging) {
    if (mouse.ball) {
      if (world.ball) {
        world.ball.x = Math.max(BALL_R, Math.min(world.width - BALL_R, e.clientX));
        world.ball.y = Math.max(BALL_R * 2, Math.min(world.height, e.clientY + BALL_R));
        world.ball.age = 0; // playing with it keeps it around
      }
    } else P.dragTo(pet, world, e.clientX + mouse.offset.x, e.clientY + mouse.offset.y);
    mouse.samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    mouse.samples = mouse.samples.filter((s) => performance.now() - s.t < 100);
  }
  updateMouseCapture();
});

addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  if (save.sound) unlockAudio();
  if (overSkip(e.clientX, e.clientY)) return tutorial('skip');
  menuPress = overMenuButton(e.clientX, e.clientY);
  if (menuPress) return; // opens on release, so a stray press never pops the menu up
  mouse.ball = !overPet(e.clientX, e.clientY) && overBall(e.clientX, e.clientY);
  if (!overPet(e.clientX, e.clientY) && !mouse.ball) {
    if (gaza() && garden.clickDove(e.clientX, e.clientY)) return; // it flies off, gently
    if (overGround(e.clientX, e.clientY)) {
      P.commandGoTo(pet, world, e.clientX);
      burst(e.clientX, groundTop(world), world.mode === 'water' ? '#9fd3f5' : '#3f8f3a', 5, 50);
      garden.clickGround(e.clientX, burst);
      tutorial('ground');
    }
    return;
  }
  canvas.setPointerCapture(e.pointerId); // keep getting events while dragging off the strip
  if (mouse.ball) world.ball.held = true; // in hand from the first press
  mouse.down = { x: e.clientX, y: e.clientY };
  mouse.offset = { x: pet.x - e.clientX, y: pet.y - e.clientY };
  mouse.samples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
});

let menuPress = false; // a press that started on the Menu button
addEventListener('pointerup', (e) => {
  if (menuPress) {
    menuPress = false;
    if (overMenuButton(e.clientX, e.clientY)) api.send('stage:open-menu');
    return;
  }
  const s = mouse.samples;
  const fling = () => {
    const a = s[0];
    const b = s[s.length - 1];
    const dt = Math.max(16, b.t - a.t) / 1000;
    return { vx: (b.x - a.x) / dt, vy: (b.y - a.y) / dt };
  };
  const clampV = (v) => Math.max(-1200, Math.min(1200, v));
  if (mouse.ball) {
    if (world.ball) {
      world.ball.held = false;
      const v = mouse.dragging ? fling() : { vx: rand(-150, 150), vy: -350 }; // a click bumps it up
      kickBall(world, clampV(v.vx), clampV(v.vy));
      sfx(mouse.dragging ? EFFECTS.whoosh : EFFECTS.kick);
    }
  } else if (mouse.dragging) {
    const v = fling();
    P.release(pet, v.vx, v.vy);
    if (Math.hypot(v.vx, v.vy) > 400) sfx(EFFECTS.whoosh);
    setNeeds(cheer(needs(), 2));
    tutorial('drag');
  } else if (mouse.down && performance.now() - lastPoke > DOUBLE_CLICK) {
    // (the second click of a double-click feeds instead, see dblclick)
    lastPoke = performance.now();
    const sad = isSad(needs());
    P.poke(pet, { sad });
    sfx(VOICES[pet.kind], sad ? SAD_PITCH : 1);
    setNeeds(cheer(needs(), 3));
    care('poke');
    barsFor = 3;
    tutorial('click');
  }
  resetGesture();
});

const DOUBLE_CLICK = 400; // ms
let lastPoke = -Infinity;

/** Forget the press / drag in progress. */
function resetGesture() {
  if (world.ball) world.ball.held = false;
  mouse.ball = false;
  mouse.down = null;
  mouse.dragging = false;
  updateMouseCapture();
}

// The OS took the pointer away (a system gesture, the screen locked...): let go of
// whatever was held, so the strip never stays click-blocking.
function cancelGesture() {
  if (!mouse.down) return;
  if (mouse.dragging && !mouse.ball) P.release(pet, 0, 0);
  resetGesture();
}
addEventListener('pointercancel', cancelGesture);
canvas.addEventListener('lostpointercapture', cancelGesture);

addEventListener('dblclick', (e) => {
  if (overPet(e.clientX, e.clientY)) feedPet();
});
// Right-click on the pet opens the menu.
addEventListener('contextmenu', (e) => {
  e.preventDefault();
  if (overPet(e.clientX, e.clientY)) api.send('stage:open-menu');
});

// ---- game loop ----------------------------------------------------------------------
let last = performance.now();
let zzzT = 0;
let tearT = 0;
let chompT = 0;

function tick(now) {
  try {
    step(now);
  } catch (err) {
    console.error(err); // one bad frame must not freeze the pet for good
  }
  requestAnimationFrame(tick);
}

function step(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  clock += dt;
  barsFor = Math.max(0, barsFor - dt);

  // needs: the active pet at full rate, the ones in the stable slowly
  for (const k of Object.keys(save.pets)) save.pets[k] = decay(save.pets[k], dt, k === save.active ? 1 : RESTING_FACTOR);
  const sad = isSad(needs());
  const joyful = needs().happiness > 80 && needs().hunger > 50;
  growBond(addBondTime(needs(), dt, sad));
  if (!calm()) levelUpFor = Math.max(0, levelUpFor - dt); // while focusing it waits for the break

  hintFor = Math.max(0, hintFor - dt);
  if (tutorialStep(save.tutorial) === 'menu' && !calm() && (menuStepFor -= dt) <= 0) tutorial('menu');

  if (following && !calm() && cursor && cursor.x >= 0 && cursor.x <= world.width) {
    P.follow(pet, world, cursor.x, cursor.y);
    if (Math.abs(pet.x - cursor.x) < pet.w / 2) setNeeds(cheer(needs(), dt * 2)); // playing
  }

  updateFoods(world, dt);
  updateBall(world, dt);
  updateFalling(dt);
  if (gaza()) garden.update(dt, { pet, joyful, calm: calm() });
  sky.update(dt);
  if (notices.length && !calm() && (noticeFor -= dt) <= 0) notices.shift(), (noticeFor = 7);
  for (const ev of P.update(pet, world, dt, { sad, manual: controlling, joyful, night, calm: calm() })) {
    if (ev.type === 'ate') {
      tutorial('feed');
      setNeeds(feed(needs(), ev.food.type));
      care(ev.food.type);
      sfx(EFFECTS.yum);
      burst(pet.x + pet.facing * pet.w * 0.4, pet.y - 6, '#d9a066', 8, 60);
      if (ev.food.type !== 'plain') floatItem('heart', pet.x, pet.y - pet.h - 8);
      barsFor = 3;
      saveNow();
    }
    if (ev.type === 'refuse') floatItem('puff', ev.food.x, ev.food.y - 6, 4, 0.6);
    if (ev.type === 'play') {
      setNeeds(cheer(needs(), 3));
      care('play');
      sfx(EFFECTS.kick);
      burst(world.ball?.x ?? pet.x, groundTop(world), world.mode === 'water' ? '#9fd3f5' : '#c9b28f', 4, 60);
    }
    if (ev.type === 'splash') burst(ev.x, groundTop(world), '#9fd3f5', 16, 160), sfx(EFFECTS.splash);
    if (ev.type === 'land') burst(ev.x, pet.y, '#c9b28f', 6, 70), sfx(EFFECTS.land);
  }

  if (pet.state !== lastState) {
    if (pet.state === 'eat') eatFrom = clock;
    if (pet.state === 'idle') idleFrom = clock;
    lastState = pet.state;
  }

  // chewing noises while eating
  if (pet.state === 'eat') {
    if ((chompT -= dt) <= 0) (chompT = 0.5), sfx(EFFECTS.chomp);
  } else chompT = 0;

  if (pet.state === 'sleep' && (zzzT -= dt) <= 0) {
    zzzT = calm() ? 6 : 1.2;
    floatItem('zzz', pet.x + pet.facing * pet.w * 0.3, pet.y - pet.h, 2, 1.6);
  }
  if (sad && !calm() && pet.state !== 'sleep' && (tearT -= dt) <= 0) {
    tearT = 3;
    spawn({ item: 'tear', x: pet.x + pet.facing * pet.w * 0.3, y: pet.y - pet.h * 0.6, vy: 40, life: 0.8, scale: 2 });
  }

  for (const p of particles) {
    p.age += dt;
    if (p.sway !== undefined) p.vx += Math.sin(clock * 2 + p.sway) * 20 * dt; // flutter
    p.vy += (p.gravity || 0) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  for (let i = particles.length - 1; i >= 0; i--) if (particles[i].age >= particles[i].life) particles.splice(i, 1);

  draw();
  sendHit();
}

// ---- drawing ------------------------------------------------------------------------------
const hash = (i) => {
  let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  return Math.abs(Math.imul(h, 0xc2b2ae35) ^ (h >>> 16));
};

function drawGround() {
  const top = groundTop(world);
  const W = world.width;
  if (world.mode === 'grass') {
    const g = (gaza() ? GAZA_GRASS : GRASS)[season];
    ctx.fillStyle = g.body;
    ctx.fillRect(0, top + 4, W, world.height - top);
    ctx.fillStyle = g.top;
    ctx.fillRect(0, top, W, 4);
    for (let x = 0; x < W; x += 4) {
      const n = hash(x / 4) % 13; // fixed pseudo-random pattern
      if (n < 3) ctx.fillRect(x, top - 4, 4, 4);
      if (n === 0) ctx.fillRect(x, top - 8, 4, 4);
      if (n === 5 || n === 9) {
        ctx.fillStyle = g.dark;
        ctx.fillRect(x, top + 8 + (n % 2) * 4, 4, 4);
        ctx.fillStyle = g.top;
      }
      // flowers in spring, fallen leaves in autumn
      if (g.dots.length && hash(x / 4 + 999) % 11 === 0) {
        ctx.fillStyle = g.dots[hash(x) % g.dots.length];
        ctx.fillRect(x, top - 4 - (hash(x + 7) % 2) * 4, 4, 4);
        ctx.fillStyle = g.top;
      }
    }
  } else {
    const w = gaza() ? GAZA_WATER : season === 'winter' ? WATER.winter : WATER.other;
    ctx.fillStyle = w.body;
    ctx.fillRect(0, top, W, world.height - top);
    ctx.fillStyle = w.deep;
    ctx.fillRect(0, world.height - 8, W, 8);
  }
}

/** Night: tint everything drawn so far a deep blue, then light the fireflies. */
function drawNight() {
  if (night <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop'; // only over what is drawn, the desktop stays clear
  ctx.fillStyle = `rgba(18, 26, 70, ${0.42 * night})`;
  ctx.fillRect(0, 0, world.width, world.height);
  ctx.restore();
  if (season === 'winter') return; // no fireflies in the snow
  const top = groundTop(world);
  const count = Math.round((world.width / (calm() ? 300 : 90)) * night);
  for (let i = 0; i < count; i++) {
    const glow = (Math.sin(clock * (1.3 + (hash(i) % 7) / 5) + i) + 1) / 2;
    if (glow < 0.35) continue;
    const x = Math.round(((hash(i * 3) % 1000) / 1000) * world.width + Math.sin(clock * 0.4 + i) * 30);
    const y = Math.round(top - 14 - (hash(i * 5) % 70) + Math.sin(clock * 0.7 + i * 2) * 8);
    ctx.globalAlpha = glow * night;
    ctx.fillStyle = '#fff3a0';
    ctx.fillRect(Math.round(x / 4) * 4, Math.round(y / 4) * 4, 4, 4);
    ctx.globalAlpha = glow * night * 0.35;
    ctx.fillRect(Math.round(x / 4) * 4 - 4, Math.round(y / 4) * 4 - 4, 12, 12);
  }
  ctx.globalAlpha = 1;
}

function drawWaterFront() {
  if (world.mode !== 'water') return;
  const top = groundTop(world);
  ctx.fillStyle = gaza() ? GAZA_WATER.front : 'rgba(40, 115, 200, 0.35)';
  ctx.fillRect(0, top + 4, world.width, world.height - top);
  ctx.fillStyle = gaza() ? GAZA_WATER.foam : season === 'winter' ? WATER.winter.foam : WATER.other.foam;
  for (let x = 0; x < world.width; x += 8) {
    const up = Math.sin(x * 0.04 + clock * 2.5) > 0.3;
    ctx.fillRect(x, top + (up ? 0 : 4), 8, 4);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let x = 0; x < world.width; x += 96) {
    const sx = (x + clock * 20) % world.width;
    ctx.fillRect(Math.round(sx / 4) * 4, top + 16 + ((x / 96) % 3) * 12, 8, 4);
  }
}

/** Detailed animals (with `anims`): the same moods as petFrame below, with many more frames. */
const IDLE_REST = 7; // seconds standing still between two rounds of the idle animation
function detailedFrame(sprite, flip) {
  const px = spriteScale(sprite, PET_SCALE);
  const { fly, swim, leap } = sprite.anims;
  const pose = (frame, bob = 0) => ({ sprite, frame, flip, legless: false, bob });
  if (pet.state === 'falling') {
    if (leap) {
      // nose up while rising, down while diving; as low as the usual frames reach
      const i = Math.max(0, Math.min(4, Math.round(2 + pet.vy / 260)));
      return pose(`leap:${i}`, ((leap.frames[i].length - sprite.base.length) / 2) * px);
    }
    if (fly) return pose(animFrame(sprite, 'fly', clock * 2)); // a dropped bird flaps in a hurry
    if (swim && !sprite.anims.walk) return pose(animFrame(sprite, 'swim', clock * 2)); // a fish out of water
  }
  if (fly && pet.loco === 'fly' && pet.state !== 'sleep' && pet.state !== 'dragged') {
    const hover = pet.state === 'move' ? 0 : Math.round(Math.sin(clock * 5) * 2);
    if (pet.state === 'eat' && sprite.anims.flyEat) return pose(animFrame(sprite, 'flyEat', clock - eatFrom), hover);
    return pose(animFrame(sprite, 'fly', clock), hover);
  }
  if (swim && pet.loco === 'swim') {
    const deep = sprite.anims.walk ? 4 * px : 0; // land poses on the water: feet under the surface
    if (pet.state === 'eat') return pose(animFrame(sprite, 'swimEat', clock - eatFrom));
    if (pet.state === 'move') return pose(animFrame(sprite, 'swim', clock * (pet.fast ? 2 : 1)));
    if (pet.state === 'idle') return pet.happy > 0 ? pose('happy', deep) : pose(animFrame(sprite, 'swim', clock * 0.6));
    if (pet.state === 'yawn') return pose('yawn', deep);
    if (pet.state === 'refuse') return pose('blink', deep);
  }
  if (pet.state === 'move') return pose(animFrame(sprite, pet.fast ? 'run' : 'walk', clock));
  if (pet.state === 'eat') return pose(animFrame(sprite, 'eat', clock - eatFrom));
  if (pet.state === 'sleep') return pose('sleep', (Math.floor(clock / 0.8) % 2) * px);
  if (pet.state === 'refuse') return pose('blink');
  if (pet.state === 'yawn') return pose('yawn');
  if (pet.state !== 'idle') return pose('base');
  if (pet.happy > 0) return pose('happy', -Math.round(Math.abs(Math.sin(pet.happy * Math.PI * 2.5)) * 5) * px);
  const round = animLength(sprite, 'idle');
  const t = (clock - idleFrom - 1) % ((calm() ? IDLE_REST * 3 : IDLE_REST) + round);
  // only when there is time to finish it, so the head never jumps back up
  if (t >= 0 && t < round && t + pet.timer >= round) return pose(animFrame(sprite, 'idle', t));
  return pose(clock % 3.7 < 0.14 ? 'blink' : 'base');
}

function petFrame() {
  const sprite = SPRITES[pet.kind];
  if (sprite.anims) return detailedFrame(sprite, pet.facing < 0);
  const px = spriteScale(sprite, PET_SCALE);
  const moving = pet.state === 'move';
  const flip = pet.facing < 0;
  let legless = pet.loco === 'fly' || (pet.loco === 'swim' && ANIMALS[pet.kind].habitat !== 'water');
  let frame = 'base';
  let bob = 0;
  if (pet.loco === 'fly' && pet.state !== 'sleep') {
    frame = Math.floor(clock / 0.1) % 2 ? (sprite.flap ? 'flap' : 'step') : 'base';
    if (pet.state === 'eat' && sprite.eat && frame === 'base') frame = 'eat'; // hovering and nibbling
    if (!moving) bob = Math.round(Math.sin(clock * 5) * 1) * px;
  } else if (pet.state === 'falling' && ANIMALS[pet.kind].canFly) {
    frame = Math.floor(clock / 0.06) % 2 ? 'flap' : 'base';
  } else if (moving || (pet.loco === 'swim' && pet.state === 'idle')) {
    const rate = pet.fast ? 0.08 : pet.loco === 'swim' ? 0.25 : 0.16;
    frame = Math.floor(clock / rate) % 2 ? 'step' : 'base';
  } else if (pet.state === 'eat') {
    const chew = Math.floor(clock / 0.15) % 2;
    if (sprite.eat) frame = chew ? 'eat' : 'base';
    bob = chew * px;
  } else if (pet.state === 'sleep') {
    frame = 'sleep'; // lying down, eyes shut
    legless = false; // the sleep pose already tucks the legs in
    bob = (Math.floor(clock / 0.8) % 2) * px;
  } else if (pet.state === 'refuse') {
    frame = 'blink'; // "hmph", eyes shut, head shaking
  } else if (pet.state === 'yawn') {
    frame = 'yawn';
    bob = -Math.round(Math.sin((pet.timer / 1.6) * Math.PI) * 2) * px; // stretch up a little
  } else if (pet.happy > 0 && pet.state === 'idle') {
    frame = 'happy';
    if (pet.loco === 'walk') bob = -Math.round(Math.abs(Math.sin(pet.happy * Math.PI * 2.5)) * 4) * px; // happy hops
  } else if (pet.state === 'idle' && pet.loco !== 'fly' && clock % 3.7 < 0.14) {
    frame = 'blink';
  }
  // rabbits and frogs move in little hops
  if (moving && ANIMALS[pet.kind].hop && pet.loco === 'walk') {
    const phase = (clock / (pet.fast ? 0.3 : 0.45)) % 1;
    bob = -Math.round(Math.sin(phase * Math.PI) * (pet.fast ? 5 : 3)) * px;
    frame = phase < 0.5 ? 'step' : 'base';
  }
  return { sprite, frame, flip, legless, bob };
}

// Pixel speech bubble above the pet. Returns the rect of its × when closable.
// Small pixel button sitting on the grass / water at the left edge.
function drawMenuButton() {
  ctx.font = 'bold 12px ui-monospace, Menlo, Consolas, monospace';
  const label = `🐾 ${strings.menuButton}`;
  const w = Math.ceil(ctx.measureText(label).width) + 16;
  const h = 22;
  const x = 8;
  const y = groundTop(world) - h - 6;
  const hover = overMenuButton(mouse.x, mouse.y);
  ctx.fillStyle = '#2a2320';
  ctx.fillRect(x + 3, y + 3, w, h); // shadow
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = hover ? '#ffe39a' : '#fffaf0';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#2a2320';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 8, y + h / 2 + 1);
  if (gaza()) drawTatreezBand(ctx, x, y + h - 5, w, 1); // a thin line of cross-stitch
  const { session, last: summary } = save.work;
  if (session) {
    // how far along, without words or a ticking number
    ctx.fillStyle = '#d8cdb4';
    ctx.fillRect(x, y + h - 3, w, 3);
    ctx.fillStyle = session.kind === 'rest' ? '#6fae5c' : session.running ? '#e0a93b' : '#9a8f80';
    ctx.fillRect(x, y + h - 3, Math.round((w * session.ms) / (session.minutes * 60000)), 3);
  } else if (summary) drawSprite(ctx, STAR, { x: x + w, y: y + 5, scale: 2 }); // a summary is waiting inside
  menuRect = { x: x - 2, y: y - 2, w: w + 7, h: h + 7 };
}

const BUBBLE_FONT = 'bold 13px ui-monospace, Menlo, Consolas, monospace';
const ARABIC_FONT = 'bold 14px "Geeza Pro", "Noto Sans Arabic", "Segoe UI", sans-serif'; // joined-up letters
function drawBubble(text, closable) {
  ctx.font = strings.dir === 'rtl' ? ARABIC_FONT : BUBBLE_FONT;
  const pad = 8;
  const close = closable ? 18 : 0;
  const w = Math.ceil(ctx.measureText(text).width) + pad * 2 + close;
  const h = 26;
  const x = Math.round(Math.max(4, Math.min(world.width - w - 4, pet.x - w / 2)));
  let y = Math.round(pet.y - pet.h - h - 38); // room for the heart / ? icon over the pet
  if (y < 4) y = Math.round(Math.min(groundTop(world) - h - 4, pet.y + 8));
  ctx.fillStyle = '#2a2320';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(x, y, w, h);
  // little tail pointing at the pet
  const tx = Math.round(Math.max(x + 8, Math.min(x + w - 16, pet.x - 4)));
  if (y < pet.y - pet.h) {
    ctx.fillStyle = '#2a2320';
    ctx.fillRect(tx - 3, y + h, 14, 6);
    ctx.fillRect(tx, y + h + 6, 8, 4);
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(tx, y + h, 8, 4);
  }
  ctx.fillStyle = '#2a2320';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.direction = strings.dir || 'ltr'; // Arabic reads right to left
  ctx.fillText(text, x + pad, y + h / 2 + 1);
  ctx.direction = 'ltr';
  if (!closable) return null;
  ctx.fillStyle = '#8a7f74';
  ctx.fillText('×', x + w - close - 2, y + h / 2 + 1);
  return { x: x + w - close - 6, y, w: close + 6, h };
}

/** A speech bubble (news, tutorial, keyboard hint, bond level) shows instead of the bars. While focusing only the hint may. */
const speaking = () => hintFor > 0 || (!calm() && (notices.length > 0 || !!tutorialStep(save.tutorial) || levelUpFor > 0));
const barsVisible = () => overPet(mouse.x, mouse.y) || (!calm() && (barsFor > 0 || needs().hunger < 30));

function drawBars() {
  const n = needs();
  if (!barsVisible()) return;
  const w = 44;
  const x = Math.round(pet.x - w / 2);
  let y = Math.round(pet.y - pet.h - 22);
  if (y < 2) y = Math.round(pet.y + 6);
  const bar = (yy, value, color) => {
    ctx.fillStyle = '#2a2320';
    ctx.fillRect(x - 2, yy - 2, w + 4, 8);
    ctx.fillStyle = '#f7efd9';
    ctx.fillRect(x, yy, w, 4);
    ctx.fillStyle = color;
    ctx.fillRect(x, yy, Math.round((w * value) / 100 / 4) * 4, 4);
  };
  bar(y, n.hunger, n.hunger < 25 ? '#e03c31' : '#f0a030');
  bar(y + 8, n.happiness, '#ff6d8a');
}

function draw() {
  ctx.clearRect(0, 0, world.width, world.height);
  sky.drawBack();
  drawGround();
  sky.drawHome();
  if (gaza()) garden.drawBack();

  for (const f of world.foods) drawSprite(ctx, ITEMS[f.kind], { x: f.x, y: f.y, scale: 3 });
  if (world.ball) drawSprite(ctx, ITEMS.ball, { x: world.ball.x, y: world.ball.y, scale: 3 });

  const f = petFrame();
  // shaking: a sad pet wriggles when held, and every pet shakes its head to say no
  const wriggle = (pet.state === 'dragged' && isSad(needs())) || pet.state === 'refuse';
  const petScale = spriteScale(f.sprite, PET_SCALE);
  const shake = wriggle ? Math.round(Math.sin(clock * 40) * 1.5) * PET_SCALE : 0;
  drawSprite(ctx, f.sprite, { x: pet.x + shake, y: pet.y + f.bob, scale: petScale, frame: f.frame, flip: f.flip, legless: f.legless });
  const accessory = save.accessories?.[pet.kind];
  if (accessory && accessoryAllowed(accessory, bondLevel(needs().bond), workFacts().owned)) {
    drawAccessory(ctx, pet.kind, accessory, { ...f, x: pet.x + shake, y: pet.y + f.bob, scale: petScale });
  }

  drawWaterFront();
  if (gaza()) garden.drawFront();

  if (pet.bubble) {
    // above the need bars when they show, so the two never overlap
    const barsAbove = !speaking() && barsVisible() && pet.y - pet.h - 22 >= 2;
    const lift = barsAbove ? 26 : 6;
    drawSprite(ctx, ITEMS[pet.bubble.kind], { x: pet.x, y: pet.y - pet.h - lift, scale: 3 });
  }

  for (const p of particles) {
    const alpha = Math.max(0, 1 - p.age / p.life);
    if (p.item) {
      const scale = p.item === 'puff' ? p.scale * (0.6 + p.age / p.life) : p.scale;
      drawSprite(ctx, ITEMS[p.item], { x: p.x, y: p.y, scale: Math.round(scale), alpha });
    } else {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      ctx.globalAlpha = 1;
    }
  }
  // yarn ball under the cursor while following
  if (following && !calm() && cursor && cursor.x >= 0 && cursor.x <= world.width) {
    drawSprite(ctx, ITEMS.yarn, { x: cursor.x, y: foodRestY(world), scale: 3 });
  }
  drawNight(); // before the speech bubbles and bars, which stay easy to read
  if (gaza()) garden.drawLight();
  sky.drawLight();

  const step = tutorialStep(save.tutorial);
  skipRect = null;
  if (hintFor > 0 && (!step || calm())) drawBubble(strings.controlHint, false);
  else if (calm()) drawBars();
  else if (notices.length) drawBubble(notices[0], false);
  else if (step) skipRect = drawBubble(strings.tutorial[step], true);
  else if (levelUpFor > 0) drawBubble(`♥ ${strings.bondUp.replace('{n}', levelShown)}`, false);
  else drawBars();
  drawMenuButton();
}

// Handy from the dev tools console (and used by the DH_SNAPSHOT dev helper).
window.__dh = {
  setTime: (t) => ((fakeTime = t), (night = nightness(now())), (season = seasonOf(now()))),
  select, feedPet, throwBall, growBond, setMode, garden, sky, notice, get pet() { return pet; }, get save() { return save; }, P, world };

requestAnimationFrame(tick);
