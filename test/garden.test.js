// The "Gaza — Garden of Hope" theme: art, settings, persistence, layout, doves, accessories.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPRITES } from '../src/game/sprites/animals.js';
import { TREES, FLOWERS, PROPS, DOVES, BOATS, FLAG_FRAMES, LEAVES, butterfly, flagCloth, FLAG_W, FLAG_H, TATREEZ, TATREEZ_MOTIFS } from '../src/game/sprites/garden.js';
import { frameRows, framePixels } from '../src/game/sprite.js';
import { ANIMAL_ORDER } from '../src/game/animals.js';
import { newSave, normalize, catchUp } from '../src/game/save.js';
import { createWorld } from '../src/game/world.js';
import {
  THEMES, ACCESSORIES, CROWN_LEVEL, layoutGarden, variantFor, VARIANTS, PROP_WIDTH, createDove, updateDove, doveFrame, scareDove,
  accessoryPlacement, accessoryAllowed, eyeOf, dayLight,
} from '../src/game/garden.js';

const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const clean = (r) => r.replace(/ /g, '');

// ---- art ----------------------------------------------------------------------------------
test('every garden sprite frame is rectangular and uses only palette colours', () => {
  const all = { ...TREES, ...FLOWERS, ...PROPS, ...BOATS, ...LEAVES, ...butterfly(0) };
  for (const [name, s] of Object.entries(DOVES)) all[`dove ${name}`] = s;
  FLAG_FRAMES.forEach((f, i) => (all[`flag ${i}`] = f));
  for (const [name, s] of Object.entries(all)) {
    for (const frame of ['base', 'sway', 'swayBack']) {
      if (frame !== 'base' && !s[frame]) continue;
      const rows = frameRows(s, frame);
      assert.ok(rows.every((r) => r.length === rows[0].length), `${name} ${frame} not rectangular`);
      assert.doesNotThrow(() => framePixels(s, frame), `${name} ${frame}`);
      assert.equal(rows.length, frameRows(s).length, `${name} ${frame} changes height`);
    }
  }
  for (const [name, rows] of Object.entries(TATREEZ_MOTIFS)) {
    assert.ok(rows.every((r) => r.length === rows[0].length), name);
    for (const ch of rows.join('')) assert.ok(ch === '.' || TATREEZ[ch], `${name}: ${ch}`);
  }
});

test('there are at least three olive trees, and they sway without moving their roots', () => {
  assert.ok(Object.keys(TREES).length >= 3);
  for (const [name, t] of Object.entries(TREES)) {
    const base = frameRows(t);
    const sway = frameRows(t, 'sway');
    assert.notDeepEqual(sway, base, name);
    assert.deepEqual(sway.slice(-8), base.slice(-8), `${name}: the trunk stays put`);
  }
});

test('the flag of Palestine: black, white and green stripes, red triangle at the hoist', () => {
  const cloth = flagCloth();
  assert.equal(cloth.length, FLAG_H);
  const third = FLAG_H / 3;
  // the fly end (far from the pole) shows the three stripes in order
  cloth.forEach((row, y) => assert.equal(row.at(-1), y < third ? 'K' : y < 2 * third ? 'W' : 'G'));
  // the triangle sits on the whole hoist, its apex in the middle, a third of the length
  assert.ok(cloth.every((row) => row[0] === 'R'));
  const reach = cloth.map((row) => row.lastIndexOf('R') + 1);
  const mid = Math.floor(FLAG_H / 2);
  assert.equal(Math.max(...reach), reach[mid]);
  assert.equal(reach[mid], Math.round(FLAG_W / 3));
  assert.deepEqual(reach, [...reach].reverse()); // symmetric
  const f = FLAG_FRAMES[0];
  assert.equal(f.palette.K.toLowerCase(), '#252525');
  assert.equal(f.palette.G.toLowerCase(), '#138a4a');
  assert.ok(FLAG_FRAMES.length >= 3);
  assert.notDeepEqual(FLAG_FRAMES[0].base, FLAG_FRAMES[1].base); // it waves
});

// ---- settings and saves --------------------------------------------------------------------
test('a new save uses the original theme, all garden options on, no accessories', () => {
  const s = newSave();
  assert.equal(s.theme, 'original');
  assert.deepEqual(s.garden, { flag: true, ambient: true, decor: true });
  assert.deepEqual(s.accessories, {});
  assert.deepEqual(THEMES, ['original', 'gaza']);
});

test('theme, garden options and accessories survive saving and loading', () => {
  const s = { ...newSave(0), theme: 'gaza', garden: { flag: false, ambient: false, decor: true }, accessories: { cat: 'keffiyeh', fish: 'collar' } };
  const loaded = normalize(JSON.parse(JSON.stringify(s)), 0);
  assert.equal(loaded.theme, 'gaza');
  assert.deepEqual(loaded.garden, { flag: false, ambient: false, decor: true });
  assert.deepEqual(loaded.accessories, { cat: 'keffiyeh', fish: 'collar' });
  assert.deepEqual(catchUp(loaded, 0).accessories, loaded.accessories);
});

test('damaged theme settings are repaired', () => {
  const s = normalize({ theme: 'neon', garden: { flag: 'yes', decor: false }, accessories: { cat: 'hat', dog: 'crown', unicorn: 'poppy', fox: 'none' } });
  assert.equal(s.theme, 'original');
  assert.deepEqual(s.garden, { flag: true, ambient: true, decor: false });
  assert.deepEqual(s.accessories, { dog: 'crown' });
  assert.deepEqual(normalize({ garden: null, accessories: 'x' }).garden, { flag: true, ambient: true, decor: true });
});

test('old saves (before themes) keep all their progress and start in the original theme', () => {
  const old = { version: 1, active: 'dog', mode: 'grass', lang: 'tr', tutorial: 5, sound: true, follow: true, savedAt: 1,
    pets: { dog: { hunger: 12, happiness: 34, bond: 500, care: 10, careDay: '2026-12-01' } } };
  const s = normalize(old, 1);
  assert.equal(s.theme, 'original');
  assert.deepEqual(s.pets.dog, old.pets.dog);
  assert.equal(s.active, 'dog');
  assert.equal(s.lang, 'tr');
  assert.equal(s.sound, true);
});

test('switching theme changes nothing else in the save', () => {
  const before = normalize({ ...newSave(5), active: 'horse', lang: 'de', sound: true, tutorial: 5,
    pets: { ...newSave(5).pets, horse: { hunger: 41, happiness: 77, bond: 300 } }, accessories: { horse: 'bandana' } }, 5);
  for (const theme of ['gaza', 'original']) {
    const after = normalize({ ...structuredClone(before), theme }, 5);
    assert.equal(after.theme, theme);
    const { theme: _a, ...restAfter } = after;
    const { theme: _b, ...restBefore } = before;
    assert.deepEqual(restAfter, restBefore);
  }
});

// ---- the scene ----------------------------------------------------------------------------
const WIDTHS = [480, 800, 1024, 1280, 1512, 1920, 2560, 3840];
const half = (p) => ((PROP_WIDTH[p.sprite] || 12) * 3) / 2;

test('the garden fits every screen width and keeps the middle open for the pet', () => {
  for (const width of WIDTHS)
    for (let variant = 0; variant < VARIANTS; variant++) {
      const items = layoutGarden({ width, variant, left: 110 });
      assert.ok(items.length > 0);
      for (const p of items) {
        assert.ok(p.x - half(p) >= 0 && p.x + half(p) <= width, `${width}/${variant}: ${p.sprite} at ${p.x} is off screen`);
      }
      // trees never sit behind the Menu button nor in the middle of the screen
      for (const t of items.filter((p) => p.sprite.startsWith('olive'))) {
        assert.ok(t.x - half(t) >= 110, `${width}: ${t.sprite} behind the Menu button`);
        assert.ok(t.x < width * 0.38 || t.x > width * 0.55, `${width}: ${t.sprite} in the middle`);
      }
      // a modest amount, growing with the width
      assert.ok(items.length <= 8 + width / 60, `${width}: too crowded (${items.length})`);
      // the flag is on the right
      const flag = items.find((p) => p.sprite === 'flag');
      assert.ok(flag && flag.x > width * 0.7);
    }
});

test('the flag and the decorations can be turned off', () => {
  const noFlag = layoutGarden({ width: 1920, flag: false });
  assert.ok(!noFlag.some((p) => p.sprite === 'flag'));
  const bare = layoutGarden({ width: 1920, decor: false });
  assert.deepEqual(bare.map((p) => p.sprite), ['flag']);
  assert.deepEqual(layoutGarden({ width: 1920, decor: false, flag: false }), []);
});

test('the arrangement changes from day to day', () => {
  const days = [0, 1, 2, 3].map((d) => variantFor(new Date(2026, 5, 10 + d)));
  assert.equal(new Set(days).size, VARIANTS);
  const a = JSON.stringify(layoutGarden({ width: 1920, variant: 0 }).map((p) => [p.sprite, p.x]));
  const b = JSON.stringify(layoutGarden({ width: 1920, variant: 1 }).map((p) => [p.sprite, p.x]));
  assert.notEqual(a, b);
});

test('the coast for water pets: boats far out, one with the flag, shells on the sea floor', () => {
  const sea = layoutGarden({ width: 1600, mode: 'water' });
  assert.ok(sea.some((p) => p.sprite === 'flagged'));
  assert.ok(sea.some((p) => p.layer === 'floor'));
  assert.ok(!sea.some((p) => p.sprite.startsWith('olive')));
  assert.ok(!layoutGarden({ width: 1600, mode: 'water', flag: false }).some((p) => p.sprite === 'flagged'));
});

test('the light of the day follows the clock', () => {
  const at = (h, m = 0) => dayLight(new Date(2026, 5, 10, h, m));
  assert.equal(at(8).phase, 'morning');
  assert.equal(at(14).phase, 'afternoon');
  assert.equal(at(18, 30).phase, 'sunset');
  assert.equal(at(23).phase, 'night');
  assert.equal(at(3).phase, 'night');
  assert.ok(at(18, 30).glow > 0.9);
  assert.equal(at(13).glow, 0);
  assert.ok(at(8).fresh > 0.9);
});

// ---- doves --------------------------------------------------------------------------------
function fly(dove, world, seconds, opts) {
  const states = new Set();
  let t = 0;
  for (; t < seconds; t += 1 / 30) {
    states.add(dove.state);
    if (!updateDove(dove, world, 1 / 30, { rng: seeded(3), ...opts })) return { states, gone: true, t };
  }
  return { states, gone: false, t };
}

test('a visiting dove lands near the pet, looks around, then flies away by itself', () => {
  const world = createWorld(1200, 220);
  const dove = createDove(world, { petX: 600, rng: seeded(2) });
  const { states, gone } = fly(dove, world, 40, { petX: 600 });
  for (const s of ['fly-in', 'land', 'takeoff', 'fly-out']) assert.ok(states.has(s), s);
  assert.ok(['stand', 'look', 'peck', 'walk'].some((s) => states.has(s)));
  assert.ok(gone, 'it leaves the screen');
});

test('a dove lands a little way from the pet, never on it', () => {
  const world = createWorld(1200, 220);
  for (let i = 1; i < 20; i++) {
    const dove = createDove(world, { petX: 300 + i * 30, rng: seeded(i) });
    assert.ok(Math.abs(dove.targetX - (300 + i * 30)) >= 50);
    assert.ok(dove.targetX >= 40 && dove.targetX <= world.width - 40);
  }
});

test('a dove rests by a sleeping pet until it wakes up', () => {
  const world = createWorld(1200, 220);
  const dove = createDove(world, { petX: 600, rest: true, rng: seeded(4) });
  const asleep = fly(dove, world, 60, { petX: 600, petAsleep: true });
  assert.ok(asleep.states.has('rest'));
  assert.equal(asleep.gone, false);
  assert.equal(doveFrame(dove), 'sleep');
  const awake = fly(dove, world, 30, { petX: 600, petAsleep: false });
  assert.ok(awake.gone);
});

test('a click or a pet coming close makes a dove fly off', () => {
  const world = createWorld(1200, 220);
  const dove = createDove(world, { petX: 600, rng: seeded(5) });
  fly(dove, world, 15, { petX: 600 }); // landed by now
  if (['stand', 'look', 'peck', 'walk'].includes(dove.state)) {
    scareDove(dove);
    assert.equal(dove.state, 'takeoff');
  }
  const near = createDove(world, { petX: 600, rng: seeded(6) });
  fly(near, world, 12, { petX: 600 });
  updateDove(near, world, 1 / 30, { petX: near.x });
  assert.ok(['takeoff', 'fly-out'].includes(near.state));
});

// ---- accessories ----------------------------------------------------------------------------
const FRAMES = ['base', 'step', 'flap', 'blink', 'happy', 'sleep', 'eat', 'yawn'];

test('every animal can wear every accessory in every pose, near its own pixels', () => {
  for (const kind of ANIMAL_ORDER)
    for (const acc of ACCESSORIES.filter((a) => a !== 'none'))
      for (const frame of FRAMES) {
        const a = accessoryPlacement(kind, acc, frame);
        assert.ok(a, `${kind} ${acc}`);
        const rows = frameRows(SPRITES[kind], frame);
        assert.ok(a.rows.every((r) => r.length === a.rows[0].length), `${kind} ${acc} not rectangular`);
        for (const ch of a.rows.join('')) assert.ok(ch === '.' || a.palette[ch], `${kind} ${acc}: ${ch}`);
        // inside the animal's frame, give or take a few pixels
        assert.ok(a.dx >= -3 && a.dx + a.rows[0].length <= rows[0].length + 3, `${kind} ${acc} ${frame} x`);
        assert.ok(a.dy >= -3 && a.dy + a.rows.length <= rows.length + 5, `${kind} ${acc} ${frame} y`);
      }
});

test('accessories never cover the eyes', () => {
  for (const kind of ANIMAL_ORDER)
    for (const acc of ACCESSORIES.filter((a) => a !== 'none'))
      for (const frame of ['base', 'step', 'eat', 'sleep']) {
        const rows = frameRows(SPRITES[kind], frame);
        const a = accessoryPlacement(kind, acc, frame);
        a.rows.forEach((r, y) =>
          [...r].forEach((ch, x) => {
            if (ch === '.') return;
            assert.notEqual(rows[a.dy + y]?.[a.dx + x], 'e', `${kind} ${acc} ${frame} covers an eye`);
          }),
        );
      }
});

test('accessories follow the head when the pet lies down', () => {
  for (const kind of ['cat', 'dog', 'horse', 'sheep']) {
    const stand = accessoryPlacement(kind, 'keffiyeh', 'base');
    const sleep = accessoryPlacement(kind, 'keffiyeh', 'sleep');
    assert.ok(sleep.dy > stand.dy, `${kind}: scarf goes down with the head`);
  }
  assert.ok(eyeOf(frameRows(SPRITES.cat)));
});

test('the olive branch crown is earned at the top bond level', () => {
  assert.equal(accessoryAllowed('crown', CROWN_LEVEL - 1), false);
  assert.equal(accessoryAllowed('crown', CROWN_LEVEL), true);
  for (const a of ['none', 'keffiyeh', 'bandana', 'collar', 'poppy']) assert.ok(accessoryAllowed(a, 1));
  assert.equal(accessoryAllowed('top-hat', 5), false);
});

test('animal sprites are never changed by accessories', () => {
  const before = JSON.stringify(SPRITES);
  for (const kind of ANIMAL_ORDER) for (const acc of ACCESSORIES) accessoryPlacement(kind, acc, 'sleep');
  assert.equal(JSON.stringify(SPRITES), before);
  void clean;
});
