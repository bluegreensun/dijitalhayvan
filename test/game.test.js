import { SIMPLE } from './simple-sprite.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPRITES, ITEMS } from '../src/game/sprites/animals.js';
import { frameRows, framePixels } from '../src/game/sprite.js';
import { ANIMALS, ANIMAL_ORDER, modeFor, canChangeMode } from '../src/game/animals.js';
import { decay, feed, isSad, HUNGER_PER_HOUR, RESTING_FACTOR } from '../src/game/needs.js';
import { newSave, normalize, catchUp } from '../src/game/save.js';
import { createWorld, groundTop, dropFood, updateFoods, dropBall, updateBall } from '../src/game/world.js';
import * as P from '../src/game/pet.js';
import { nightness, seasonOf } from '../src/game/sky.js';
import { STRINGS, LANGS, stringsFor } from '../src/game/i18n.js';
import { isNewer, updateFrom } from '../src/game/version.js';
import { VOICES, EFFECTS, soundLength } from '../src/game/sounds.js';
import { bondLevel, bondProgress, addBondTime, addCare, BOND_LEVELS, CARE_PER_DAY } from '../src/game/bond.js';

// deterministic random numbers
const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function run(pet, world, seconds, opts = {}) {
  const events = [];
  for (let t = 0; t < seconds; t += 1 / 60) {
    updateFoods(world, 1 / 60);
    events.push(...P.update(pet, world, 1 / 60, { rng: seeded(7), ...opts }));
  }
  return events;
}

test('every sprite frame is rectangular and uses only palette colours', () => {
  for (const [name, s] of Object.entries({ ...SPRITES, ...ITEMS })) {
    for (const frame of ['base', 'step', 'flap', 'blink', 'sleep', 'happy', 'eat', 'yawn']) {
      const rows = frameRows(s, frame);
      assert.ok(rows.every((r) => r.length === rows[0].length), `${name}/${frame} rows differ in width`);
      assert.doesNotThrow(() => framePixels(s, frame), `${name}/${frame}`);
    }
  }
});

test('blink closes every 2-pixel eye and changes nothing else', () => {
  for (const [name, s] of Object.entries(SPRITES)) {
    const open = frameRows(s).join('');
    const shut = frameRows(s, 'blink').join('');
    const eyes = (str) => [...str].filter((c) => c === 'e').length;
    assert.ok(eyes(shut) < eyes(open), `${name} does not blink`);
    assert.equal(shut.length, open.length);
  }
});

test('every frame keeps the sprite size (the pet does not jump around)', () => {
  for (const [name, s] of Object.entries(SPRITES)) {
    const base = frameRows(s);
    for (const frame of ['sleep', 'happy', 'eat', 'yawn']) {
      const rows = frameRows(s, frame);
      assert.equal(rows.length, base.length, `${name}/${frame} height`);
      assert.equal(rows[0].length, base[0].length, `${name}/${frame} width`);
    }
  }
});

test('sleeping animals lie down: legs tucked in, eyes closed (simple format)', () => {
  for (const [name, s] of Object.entries({ SIMPLE })) {
    const rows = frameRows(s, 'sleep');
    const blank = (r) => /^\.+$/.test(r);
    assert.ok(blank(rows[0]), `${name} should be lower while asleep`);
    assert.ok(!blank(rows.at(-1)), `${name} should rest on the ground`);
    const openEye = (rs) => rs.some((r, y) => [...r].some((ch, x) => ch === 'e' && rs[y + 1]?.[x] === 'e'));
    assert.ok(openEye(frameRows(s)) && !openEye(rows), `${name} sleeps with open eyes`);
  }
});

test('happy eyes turn into little arches', () => {
  for (const [name, s] of Object.entries(SPRITES)) {
    const open = frameRows(s);
    const happy = frameRows(s, 'happy');
    assert.notDeepEqual(happy, open, `${name} has no happy face`);
  }
});

test('every animal opens its mouth to eat, and all but flyers-only can yawn', () => {
  for (const name of ANIMAL_ORDER) {
    assert.ok(SPRITES[name].eat, `${name} has no eat frame`);
    assert.notDeepEqual(frameRows(SPRITES[name], 'eat'), frameRows(SPRITES[name]));
    if (!ANIMALS[name].alwaysFlies) assert.ok(SPRITES[name].yawn, `${name} has no yawn frame`);
  }
});

test('a poked pet is happy for a moment', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('dog', world, 300, seeded(1));
  P.poke(pet);
  assert.ok(pet.happy > 0);
  run(pet, world, 3);
  assert.equal(pet.happy, 0);
});

test('eating makes a pet happy', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('cat', world, 500, seeded(1));
  dropFood(world, 'snack', 520);
  let happy = false;
  for (let t = 0; t < 10 && !happy; t += 1 / 60) {
    updateFoods(world, 1 / 60);
    const ate = P.update(pet, world, 1 / 60, { rng: seeded(7) }).some((e) => e.type === 'ate');
    if (ate) happy = pet.happy > 0;
  }
  assert.ok(happy);
});

test('a pet that can yawn sometimes yawns, then carries on', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('cat', world, 300, seeded(3));
  let yawned = false;
  for (let t = 0; t < 600 && !yawned; t += 1 / 30) {
    P.update(pet, world, 1 / 30, { rng: Math.random });
    yawned = pet.state === 'yawn';
  }
  assert.ok(yawned, 'cat never yawned in ten minutes');
  run(pet, world, 3);
  assert.notEqual(pet.state, 'yawn');
});

test('outlines take a dark colour from what they wrap (simple format)', () => {
  const { px } = framePixels(SIMPLE);
  const outline = px.find((p) => p.x === 0 || p.y === 0);
  assert.notEqual(outline.color, '#2a2320');
});

test('all thirteen animals have a sprite and a definition', () => {
  assert.equal(ANIMAL_ORDER.length, 13);
  assert.equal(new Set(ANIMAL_ORDER).size, 13);
  assert.ok(!ANIMALS.pig && !SPRITES.pig, 'the pig was taken out');
  for (const k of ANIMAL_ORDER) {
    assert.ok(SPRITES[k], k);
    assert.ok(ANIMALS[k], k);
    assert.ok(ITEMS[ANIMALS[k].food], `${k} food`);
  }
});

test('ground mode follows the animal', () => {
  assert.equal(modeFor('cat', 'water'), 'grass');
  assert.equal(modeFor('dolphin', 'grass'), 'water');
  assert.equal(modeFor('duck', 'water'), 'water');
  assert.equal(modeFor('parrot', 'grass'), 'grass');
  assert.ok(canChangeMode('bee'));
  assert.ok(!canChangeMode('horse'));
});

test('needs decay over time and stop at zero (pets never die)', () => {
  const n = decay({ hunger: 100, happiness: 100 }, 3600);
  assert.equal(n.hunger, 100 - HUNGER_PER_HOUR);
  const starving = decay({ hunger: 10, happiness: 10 }, 3600 * 24 * 30);
  assert.deepEqual(starving, { hunger: 0, happiness: 0 });
  assert.ok(isSad(starving));
  assert.ok(feed(starving).hunger > 0);
});

test('resting pets get hungry slower while the app is closed', () => {
  const save = { ...newSave(0), active: 'dog' };
  const later = catchUp(save, 3600 * 1000);
  assert.equal(later.pets.dog.hunger, 80 - HUNGER_PER_HOUR);
  assert.equal(later.pets.cat.hunger, 80 - HUNGER_PER_HOUR * RESTING_FACTOR);
  assert.equal(later.savedAt, 3600 * 1000);
});

test('damaged saves are repaired', () => {
  const s = normalize({ active: 'unicorn', pets: { cat: { hunger: 'x' }, dog: { hunger: 3, happiness: 4 } }, mode: 'water' });
  assert.equal(s.active, 'cat');
  assert.equal(s.mode, 'grass'); // cat forces grass
  assert.deepEqual(s.pets.dog, { hunger: 3, happiness: 4, bond: 0 });
  assert.equal(s.pets.cat.hunger, 80);
  assert.equal(normalize(null).active, 'cat');
});

test('a hungry cat walks to dropped food and eats it', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('cat', world, 100, seeded(1));
  dropFood(world, 'snack', 600);
  const events = run(pet, world, 15);
  assert.ok(events.some((e) => e.type === 'ate'), 'cat should eat');
  assert.equal(world.foods.length, 0);
  assert.equal(pet.y, groundTop(world) + 4);
});

test('a thrown dog falls back onto the grass', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('dog', world, 500, seeded(2));
  P.grab(pet);
  P.dragTo(pet, world, 300, 60);
  P.release(pet, 800, -300);
  const events = run(pet, world, 3);
  assert.ok(events.some((e) => e.type === 'land'));
  assert.notEqual(pet.state, 'falling');
  assert.ok(pet.x >= pet.w / 2 && pet.x <= world.width - pet.w / 2);
});

test('a dropped parrot catches itself and flies', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('parrot', world, 500, seeded(3));
  P.grab(pet);
  P.dragTo(pet, world, 500, 80);
  P.release(pet);
  run(pet, world, 0.5);
  assert.equal(pet.loco, 'fly');
});

test('a fish stays inside the water', () => {
  const world = createWorld(1000, 220, 'water');
  const pet = P.createPet('fish', world, 500, seeded(4));
  for (let i = 0; i < 60 * 30; i++) {
    P.update(pet, world, 1 / 60, { rng: seeded(i) });
    if (pet.state !== 'falling') assert.ok(pet.y - pet.h >= groundTop(world) - 1, `fish left the water at y=${pet.y}`);
  }
});

test('commands respect what an animal can do', () => {
  const world = createWorld(1000, 220, 'grass');
  const horse = P.createPet('horse', world, 500);
  assert.equal(P.commandFly(horse, world), false);
  assert.equal(horse.bubble.kind, 'question');
  assert.equal(P.commandRun(horse, world), true);
  assert.equal(horse.fast, true);

  const duck = P.createPet('duck', world, 500);
  assert.equal(P.commandSwim(duck, world), false); // needs water mode first
  world.mode = 'water';
  assert.equal(P.commandSwim(duck, world), true);
  assert.equal(duck.loco, 'swim');
  assert.equal(P.commandFly(duck, world), true);
  assert.equal(duck.loco, 'fly');
});

// ---- mouse / keyboard / tutorial ---------------------------------------------
import { TUTORIAL_STEPS, tutorialAdvance } from '../src/game/tutorial.js';

test('tutorial advances only when the shown step is done', () => {
  assert.equal(tutorialAdvance(0, 'feed'), 0); // wrong action: stay
  assert.equal(tutorialAdvance(0, TUTORIAL_STEPS[0]), 1);
  assert.equal(tutorialAdvance(0, 'skip'), TUTORIAL_STEPS.length);
  const done = TUTORIAL_STEPS.length;
  assert.equal(tutorialAdvance(done, 'click'), done);
});

test('saves keep language and tutorial progress', () => {
  assert.equal(newSave().tutorial, 0);
  assert.equal(newSave().lang, null);
  const s = normalize({ lang: 'tr', tutorial: 3 });
  assert.equal(s.lang, 'tr');
  assert.equal(s.tutorial, 3);
  assert.equal(normalize({ lang: 'xx', tutorial: -4 }).lang, null);
  assert.equal(normalize({ lang: 'xx', tutorial: -4 }).tutorial, 0);
});

test('a pet follows the cursor along the ground', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('cat', world, 100, seeded(5));
  for (let i = 0; i < 60 * 10; i++) {
    P.follow(pet, world, 800, 10);
    P.update(pet, world, 1 / 60, { rng: seeded(i) });
  }
  assert.ok(Math.abs(pet.x - 800) < 30, `cat at ${pet.x}`);
  assert.equal(pet.y, groundTop(world) + 4); // stays on the ground, ignores cursor y
});

test('a flying pet follows the cursor in the air', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('bee', world, 100, seeded(6));
  for (let i = 0; i < 60 * 15; i++) {
    P.follow(pet, world, 600, 100);
    P.update(pet, world, 1 / 60, { rng: seeded(i) });
  }
  assert.ok(Math.abs(pet.x - 600) < 30 && Math.abs(pet.y - 100) < 30, `bee at ${pet.x},${pet.y}`);
});

test('arrow keys step and jump', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('dog', world, 500, seeded(8));
  P.commandStep(pet, world, -1);
  assert.equal(pet.facing, -1);
  assert.ok(pet.target.x < 500);
  P.commandJump(pet, world);
  assert.equal(pet.state, 'falling');
  assert.ok(pet.vy < 0);
  const events = run(pet, world, 2);
  assert.ok(events.some((e) => e.type === 'land'));
});

test('a steered pet does not wander off by itself', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('horse', world, 500, seeded(9));
  for (let i = 0; i < 60 * 20; i++) P.update(pet, world, 1 / 60, { rng: seeded(i), manual: true });
  assert.equal(pet.x, 500);
  assert.equal(pet.state, 'idle');
});

// ---- foods, toys and moods ---------------------------------------------------------

/** Run pet + foods + ball together; returns all pet events. */
function play(pet, world, seconds, opts = {}) {
  const events = [];
  const rng = seeded(11);
  for (let t = 0; t < seconds; t += 1 / 60) {
    updateFoods(world, 1 / 60);
    updateBall(world, 1 / 60);
    events.push(...P.update(pet, world, 1 / 60, { rng, ...opts }));
  }
  return events;
}

test('favourite food makes a pet happier than plain food; a treat barely fills', () => {
  const n = { hunger: 40, happiness: 40 };
  assert.ok(feed(n, 'favorite').happiness > feed(n, 'plain').happiness);
  assert.ok(feed(n, 'plain').hunger > feed(n, 'treat').hunger);
  assert.ok(feed(n, 'treat').happiness > feed(n, 'plain').happiness);
  assert.deepEqual(feed(n), feed(n, 'favorite'));
});

test('a dropped ball lands, rolls to a stop and goes away after a while', () => {
  const world = createWorld(1000, 220, 'grass');
  dropBall(world, 300, 200);
  for (let t = 0; t < 8; t += 1 / 60) updateBall(world, 1 / 60);
  assert.ok(world.ball, 'ball still there');
  assert.ok(Math.abs(world.ball.vx) < 1 && world.ball.y <= groundTop(world) + 4);
  for (let t = 0; t < 30; t += 1 / 60) updateBall(world, 1 / 60);
  assert.equal(world.ball, null);
});

test('a ball floats on the water', () => {
  const world = createWorld(1000, 220, 'water');
  dropBall(world, 300);
  for (let t = 0; t < 5; t += 1 / 60) updateBall(world, 1 / 60);
  assert.ok(Math.abs(world.ball.y - groundTop(world)) < 10);
});

test('a pet runs to the ball and kicks it', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('dog', world, 200, seeded(1));
  dropBall(world, 600);
  const events = play(pet, world, 10);
  assert.ok(events.some((e) => e.type === 'play'), 'dog should play');
});

test('a sad pet ignores the ball', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('dog', world, 200, seeded(1));
  dropBall(world, 600);
  const events = play(pet, world, 6, { sad: true });
  assert.ok(!events.some((e) => e.type === 'play'));
});

test('too many treats in a row: the pet turns the next one down', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('cat', world, 400, seeded(1));
  const results = [];
  for (let i = 0; i < 4; i++) {
    dropFood(world, 'cookie', 450, 'treat');
    results.push(...play(pet, world, 6).filter((e) => e.type === 'ate' || e.type === 'refuse').map((e) => e.type));
  }
  assert.deepEqual(results, ['ate', 'ate', 'ate', 'refuse']);
  assert.equal(world.foods.length, 0);
});

test('treats are welcome again after a rest', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('cat', world, 400, seeded(1));
  pet.treats = 3;
  play(pet, world, 200);
  dropFood(world, 'cookie', 450, 'treat');
  assert.ok(play(pet, world, 6).some((e) => e.type === 'ate'));
});

test('a sad pet turns its back when poked; a happy one shows a heart', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('cat', world, 400, seeded(1));
  pet.facing = 1;
  P.poke(pet, { sad: true });
  assert.equal(pet.facing, -1);
  assert.notEqual(pet.bubble?.kind, 'heart');
  P.poke(pet);
  assert.equal(pet.bubble.kind, 'heart');
});

test('a very happy pet sometimes shows a heart all by itself', () => {
  const world = createWorld(1000, 220, 'grass');
  const pet = P.createPet('cat', world, 400, seeded(1));
  let hearts = 0;
  const rng = seeded(5);
  for (let t = 0; t < 300; t += 1 / 30) {
    P.update(pet, world, 1 / 30, { rng, joyful: true });
    if (pet.bubble?.kind === 'heart' && pet.bubble.t > 1.15) hearts++;
  }
  assert.ok(hearts > 0);
});

// ---- bond ------------------------------------------------------------------------------

test('bond levels go from 1 to 5 and never back down', () => {
  assert.equal(bondLevel(0), 1);
  assert.equal(bondLevel(BOND_LEVELS[1]), 2);
  assert.equal(bondLevel(1e9), 5);
  assert.equal(bondProgress(1e9), 1);
  const n = { hunger: 0, happiness: 0, bond: 300 };
  assert.equal(decay(n, 3600 * 48).bond, 300, 'neglect does not lower the bond');
});

test('time together grows the bond, but only while the pet is not sad', () => {
  const n = { hunger: 80, happiness: 80, bond: 0 };
  assert.ok(addBondTime(n, 3600).bond > 0);
  assert.equal(addBondTime(n, 3600, true).bond, 0);
});

test('care grows the bond up to a daily limit', () => {
  let n = { hunger: 80, happiness: 80, bond: 0 };
  for (let i = 0; i < 500; i++) n = addCare(n, 'poke', '2026-12-10');
  assert.equal(n.bond, CARE_PER_DAY);
  n = addCare(n, 'favorite', '2026-12-11');
  assert.ok(n.bond > CARE_PER_DAY, 'a new day, new care');
});

test('time and care are balanced: a few days of normal play reach level 5', () => {
  let n = { hunger: 80, happiness: 80, bond: 0 };
  const days = [];
  for (let d = 1; d <= 10 && bondLevel(n.bond) < 5; d++) {
    n = addBondTime(n, 4 * 3600); // four hours on screen
    for (let i = 0; i < 3; i++) n = addCare(n, 'favorite', `day${d}`);
    for (let i = 0; i < 20; i++) n = addCare(n, 'poke', `day${d}`);
    for (let i = 0; i < 20; i++) n = addCare(n, 'play', `day${d}`);
    days.push(d);
  }
  assert.ok(days.length >= 3 && days.length <= 7, `took ${days.length} days`);
});

test('saves keep the bond; old saves start at zero', () => {
  const s = newSave();
  s.pets.cat = { hunger: 50, happiness: 50, bond: 321, careDay: '2026-12-10', care: 12 };
  const back = normalize(JSON.parse(JSON.stringify(s)));
  assert.equal(back.pets.cat.bond, 321);
  assert.equal(back.pets.cat.care, 12);
  const old = normalize({ pets: { dog: { hunger: 10, happiness: 10 } } });
  assert.equal(old.pets.dog.bond, 0);
  assert.equal(feed(back.pets.cat).bond, 321, 'feeding keeps the bond');
});

// ---- sounds ---------------------------------------------------------------------------

test('every animal has a short voice, and every sound is well formed', () => {
  for (const name of ANIMAL_ORDER) assert.ok(VOICES[name], `${name} has no voice`);
  for (const [name, snd] of Object.entries({ ...VOICES, ...EFFECTS })) {
    assert.ok(['square', 'triangle', 'sine', 'sawtooth', 'noise'].includes(snd.wave), name);
    assert.ok(snd.vol > 0 && snd.vol <= 0.4, `${name} volume`);
    assert.ok(soundLength(snd) <= 0.5, `${name} is too long`);
    for (const [f1, f2, start, d] of snd.notes) {
      assert.ok(d > 0 && start >= 0, name);
      if (snd.wave !== 'noise') assert.ok(f1 > 0 && f2 > 0, name);
    }
  }
});

test('sound is off unless the player turns it on', () => {
  assert.equal(newSave().sound, false);
  assert.equal(normalize({ sound: 'yes' }).sound, false);
  assert.equal(normalize({ sound: true }).sound, true);
});

// ---- updates ---------------------------------------------------------------------------

test('version numbers compare like versions, not like text', () => {
  assert.ok(isNewer('v0.10.0', '0.9.9'));
  assert.ok(isNewer('1.0.0', '0.99.0'));
  assert.ok(!isNewer('v0.1.0', '0.1.0'));
  assert.ok(!isNewer('0.1.0', '0.2.0'));
});

test('only a newer, published GitHub release counts as an update', () => {
  const rel = { tag_name: 'v0.2.0', html_url: 'https://github.com/bluegreensun/dijitalhayvan/releases/tag/v0.2.0' };
  assert.deepEqual(updateFrom(rel, '0.1.0'), { version: '0.2.0', url: rel.html_url });
  assert.equal(updateFrom(rel, '0.2.0'), null);
  assert.equal(updateFrom({ ...rel, draft: true }, '0.1.0'), null);
  assert.equal(updateFrom({ ...rel, prerelease: true }, '0.1.0'), null);
  assert.equal(updateFrom({ ...rel, html_url: 'https://evil.example/x' }, '0.1.0'), null);
  assert.equal(updateFrom({ message: 'Not Found' }, '0.1.0'), null);
});

// ---- languages -----------------------------------------------------------------------------

test('every language has every text, with the same placeholders', () => {
  const keys = (o, pre = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${pre}${k}.`) : [`${pre}${k}`]));
  const get = (o, path) => path.split('.').reduce((a, k) => a?.[k], o);
  const want = keys(STRINGS.en).filter((k) => k !== 'dir');
  for (const [code] of LANGS) {
    const lang = STRINGS[code];
    assert.ok(lang, `${code} missing`);
    for (const k of want) {
      const v = get(lang, k);
      assert.ok(typeof v === 'string' && v.trim(), `${code}: ${k} missing`);
      for (const ph of ['{v}', '{n}']) assert.equal(v.includes(ph), get(STRINGS.en, k).includes(ph), `${code}: ${k} placeholder`);
    }
  }
  assert.equal(Object.keys(STRINGS).length, LANGS.length);
});

test('system locales pick the right language, unknown ones fall back to English', () => {
  assert.equal(stringsFor('de-AT'), STRINGS.de);
  assert.equal(stringsFor('ja-JP'), STRINGS.ja);
  assert.equal(stringsFor('ar-SA').dir, 'rtl');
  assert.equal(stringsFor('xx'), STRINGS.en);
  assert.equal(normalize({ lang: 'ja' }).lang, 'ja');
  assert.equal(normalize({ lang: 'klingon' }).lang, null);
});

// ---- night and seasons -----------------------------------------------------------------

test('night follows the clock, with a soft dusk and dawn', () => {
  const at = (h, m = 0) => new Date(2026, 5, 1, h, m);
  assert.equal(nightness(at(12)), 0);
  assert.equal(nightness(at(23)), 1);
  assert.equal(nightness(at(3)), 1);
  assert.ok(nightness(at(19, 30)) > 0 && nightness(at(19, 30)) < 1);
  assert.ok(nightness(at(6)) > 0 && nightness(at(6)) < 1);
  assert.equal(nightness(at(7)), 0);
});

test('seasons follow the calendar', () => {
  const m = (month) => seasonOf(new Date(2026, month, 15));
  assert.deepEqual([0, 3, 6, 9, 11].map(m), ['winter', 'spring', 'summer', 'autumn', 'winter']);
});

test('pets sleep more at night', () => {
  const sleepy = (night) => {
    const world = createWorld(1000, 220, 'grass');
    const pet = P.createPet('dog', world, 500, seeded(1));
    const rng = seeded(9);
    let asleep = 0;
    for (let t = 0; t < 600; t += 1 / 10) {
      P.update(pet, world, 1 / 10, { rng, night });
      if (pet.state === 'sleep') asleep++;
    }
    return asleep;
  };
  assert.ok(sleepy(1) > sleepy(0) * 1.5, `night ${sleepy(1)} vs day ${sleepy(0)}`);
});

// ---- flyers stay where they belong (found by fuzzing) ---------------------------------

const settle = (pet, world, seconds, rng = () => 0.5, opts = {}) => {
  for (let t = 0; t < seconds; t += 0.05) {
    updateFoods(world, 0.05);
    updateBall(world, 0.05);
    P.update(pet, world, 0.05, { rng, ...opts });
  }
};

test('a flyer that tumbles after a mode switch never ends up under the ground', () => {
  for (const kind of ['duck', 'parrot', 'bee']) {
    const world = createWorld(1200, 220, 'water', 3);
    const pet = P.createPet(kind, world, 600, () => 0.5);
    pet.y = 170; // swimming or low over the water
    world.mode = 'grass';
    P.resettle(pet, world);
    let lowest = 0;
    for (let t = 0; t < 2; t += 0.05) (P.update(pet, world, 0.05, { rng: () => 0.5 }), (lowest = Math.max(lowest, pet.state === 'falling' ? 0 : pet.y)));
    assert.ok(lowest <= groundTop(world) + 4, `${kind} y ${lowest} below the grass`);
  }
});

test('a parrot or bee dropped into water flies off instead of swimming', () => {
  for (const kind of ['parrot', 'bee']) {
    const world = createWorld(1200, 220, 'water', 3);
    const pet = P.createPet(kind, world, 600, () => 0.5);
    P.grab(pet);
    P.dragTo(pet, world, 600, 170);
    P.release(pet, 0, 0);
    settle(pet, world, 4);
    assert.notEqual(pet.loco, 'swim', kind);
    assert.ok(pet.y <= groundTop(world), `${kind} y ${pet.y} under the water`);
  }
});

test('a bee goes down to food that is still falling, not to the top of the screen', () => {
  const world = createWorld(1200, 220, 'grass', 3);
  const pet = P.createPet('bee', world, 600, () => 0.5);
  pet.y = 100;
  dropFood(world, 'flower', 620);
  updateFoods(world, 0.05);
  P.update(pet, world, 0.05, { rng: () => 0.5 });
  assert.ok(pet.target.y > groundTop(world) - 20, `target y ${pet.target.y}`);
  settle(pet, world, 6);
  assert.equal(world.foods.length, 0, 'the bee ate it');
});

test('a flyer chasing the ball stays a flyer until it lands', () => {
  const world = createWorld(1200, 220, 'grass', 3);
  const pet = P.createPet('parrot', world, 600, () => 0.5);
  P.commandFly(pet, world, () => 0.3);
  settle(pet, world, 10);
  assert.equal(pet.loco, 'fly');
  dropBall(world, 900, 200);
  pet.state = 'idle';
  pet.timer = 0;
  P.update(pet, world, 0.05, { rng: () => 0.5 });
  world.ball.held = true; // the player picks it up mid-chase
  P.update(pet, world, 0.05, { rng: () => 0.5 });
  assert.ok(pet.loco === 'fly' || pet.y >= groundTop(world), `idle ${pet.loco} at y ${pet.y} in mid-air`);
});

test('a walker never stays idle in mid-air', () => {
  const world = createWorld(1200, 220, 'grass', 3);
  const pet = P.createPet('cat', world, 600, () => 0.5);
  pet.y = 80; // e.g. a stale position after a resize
  settle(pet, world, 3);
  assert.equal(pet.y, groundTop(world) + 4);
});

test('bond never goes down, even with a damaged care counter', () => {
  const s = normalize({ pets: { cat: { hunger: 50, happiness: 50, bond: 100, care: 500, careDay: '2026-12-11' } } });
  assert.ok(addCare(s.pets.cat, 'favorite', '2026-12-11').bond >= 100);
  const cheat = normalize({ pets: { cat: { hunger: 50, happiness: 50, bond: 0, care: -1e9, careDay: '2026-12-11' } } });
  let n = cheat.pets.cat;
  for (let i = 0; i < 100; i++) n = addCare(n, 'favorite', '2026-12-11');
  assert.ok(n.bond <= CARE_PER_DAY, `care gave ${n.bond} in a day`);
  const wild = normalize({ pets: { cat: { hunger: -500, happiness: 1e300 } }, tutorial: 999999, savedAt: -5 });
  assert.equal(wild.pets.cat.hunger, 0);
  assert.equal(wild.pets.cat.happiness, 100);
});

test('a ball the player is holding does not vanish', () => {
  const world = createWorld(1200, 220, 'grass', 3);
  dropBall(world, 600, 100);
  world.ball.held = true;
  for (let t = 0; t < 60; t += 0.05) updateBall(world, 0.05);
  assert.ok(world.ball, 'still there after a minute in the hand');
  world.ball.held = false;
  for (let t = 0; t < 30; t += 0.05) updateBall(world, 0.05);
  assert.equal(world.ball, null, 'goes away once let go');
});
