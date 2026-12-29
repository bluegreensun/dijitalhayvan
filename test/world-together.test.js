// The parts of working together that touch the pet, the garden and the art.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANIMALS, ANIMAL_ORDER, modeFor } from '../src/game/animals.js';
import { SPRITES } from '../src/game/sprites/animals.js';
import * as SKY from '../src/game/sprites/sky.js';
import { TREES } from '../src/game/sprites/garden.js';
import { createPet, update } from '../src/game/pet.js';
import { createWorld, dropFood, updateFoods } from '../src/game/world.js';
import { accessoryPlacement, layoutGarden, seededRandom, VARIANTS } from '../src/game/garden.js';
import { SHOP_ACCESSORIES, HOMES } from '../src/game/shop.js';
import { GROWTH } from '../src/game/heavens.js';

/** Share of ten minutes an animal spends moving, and whether it ever hurried, jumped or took off. */
function tenMinutes(kind, calm, joyful = true) {
  const world = createWorld(1400, 220, modeFor(kind, 'grass'), 3);
  const rng = seededRandom(11);
  const pet = createPet(kind, world, 700, rng);
  let moving = 0;
  let wild = 0;
  for (let i = 0; i < 6000; i++) {
    const was = pet.loco;
    update(pet, world, 0.1, { rng, calm, joyful });
    if (pet.state === 'move') moving++;
    if (pet.fast || pet.state === 'falling' || pet.bubble || (was !== 'fly' && pet.loco === 'fly')) wild++;
  }
  return { moving: moving / 6000, wild };
}

test('while focusing every animal is calm: little movement, no jumps, no hearts', () => {
  for (const kind of ANIMAL_ORDER) {
    const calm = tenMinutes(kind, true);
    assert.equal(calm.wild, 0, kind);
    assert.ok(calm.moving < 0.15, `${kind} moves ${calm.moving}`);
    assert.ok(calm.moving < tenMinutes(kind, false).moving, kind);
  }
});

test('a calm pet still eats', () => {
  const world = createWorld(1400, 220, 'grass', 3);
  const pet = createPet('cat', world, 700);
  dropFood(world, ANIMALS.cat.food, 800);
  let ate = false;
  for (let i = 0; i < 200; i++) {
    updateFoods(world, 0.1);
    ate ||= update(pet, world, 0.1, { calm: true }).some((e) => e.type === 'ate');
  }
  assert.ok(ate);
});

test('shop accessories fit every animal in every frame', () => {
  for (const kind of ANIMAL_ORDER) {
    const sprite = SPRITES[kind];
    const frames = ['base', 'sleep', 'eat', 'yawn', ...Object.entries(sprite.anims).flatMap(([n, a]) => a.frames.map((_, i) => `${n}:${i}`))];
    for (const item of SHOP_ACCESSORIES) {
      for (const frame of frames) {
        const a = accessoryPlacement(kind, item, frame);
        const where = `${kind} ${item} ${frame}`;
        const width = a.rows[0].length;
        assert.ok(a.rows.every((r) => r.length === width), `${where}: uneven rows`);
        for (const ch of a.rows.join('')) assert.ok(ch === '.' || a.palette[ch], `${where}: colour ${ch}`);
        // on the animal: its middle is inside the frame (a hat may stick out at the top)
        const cx = a.dx + width / 2;
        const cy = a.dy + a.rows.length / 2;
        assert.ok(cx > 0 && cx < 64 && cy > -4 && cy < 40, `${where}: at ${cx},${cy}`);
      }
    }
  }
});

test('sky and house art is well formed', () => {
  const all = [SKY.STAR, SKY.STAR_SMALL, SKY.MOON, SKY.KITE, SKY.MIL, SKY.PLANTS.sapling, TREES.oliveFruit, ...SKY.BIRDS, ...SKY.KITE_BOWS, ...Object.values(SKY.HOUSES), ...Object.values(SKY.CLOUDS).flatMap((c) => [c.day, c.dusk])];
  for (const s of all) {
    for (const row of s.base) {
      assert.equal(row.length, s.base[0].length);
      for (const ch of row) assert.ok(ch === '.' || s.palette[ch], ch);
    }
  }
  for (const h of HOMES) assert.ok(SKY.HOUSES[h].base.length * 3 < 130, 'houses leave the sky free');
});

test('the garden grows without moving anything that was there', () => {
  const opts = { width: 1512, left: 118 };
  for (let variant = 0; variant < VARIANTS; variant++) {
    const before = layoutGarden({ ...opts, variant });
    const start = layoutGarden({ ...opts, variant, grown: [] });
    const full = layoutGarden({ ...opts, variant, grown: Object.keys(GROWTH) });
    assert.deepEqual(start.slice(0, before.length), before);
    assert.deepEqual(full.slice(0, before.length), before);
    assert.deepEqual(start.filter((p) => p.own).map((p) => p.sprite), ['sapling']);
    assert.deepEqual(full.filter((p) => p.own).map((p) => p.sprite), ['oliveFruit', 'poppy', 'poppyHalf', 'poppy', 'jasmine', 'jasmine']);
  }
});
