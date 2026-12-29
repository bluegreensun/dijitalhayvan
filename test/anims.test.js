// The detailed animals and their many-frame animations.
import { test } from 'node:test';
import { SIMPLE } from './simple-sprite.js';
import assert from 'node:assert/strict';
import { SPRITES } from '../src/game/sprites/animals.js';
import { frameRows, framePixels, spriteSize, spriteScale, animFrame, animLength, inkBox } from '../src/game/sprite.js';
import { ANIMALS, ANIMAL_ORDER } from '../src/game/animals.js';
import { petSize } from '../src/game/pet.js';
import { ACCESSORIES, accessoryPlacement, eyeOf } from '../src/game/garden.js';

const DETAILED = ANIMAL_ORDER.filter((k) => SPRITES[k].anims);
const allFrames = (s) => Object.entries(s.anims).flatMap(([name, a]) => a.frames.map((_, i) => `${name}:${i}`));

test('every animal has an animation for everything it can do', () => {
  assert.deepEqual(DETAILED, ANIMAL_ORDER);
  for (const kind of ANIMAL_ORDER) {
    const { anims } = SPRITES[kind];
    const a = ANIMALS[kind];
    const has = (name, least) => assert.ok(anims[name]?.frames.length >= least && anims[name].ms > 0, `${kind} ${name}`);
    if (a.canWalk) for (const name of ['walk', 'run', 'idle', 'eat']) has(name, 4);
    if (a.canFly) has('fly', 4);
    if (a.alwaysFlies) has('flyEat', 2);
    if (a.canSwim) (has('swim', 4), has('swimEat', 2));
    if (a.canJump) has('leap', 5);
  }
});

test('every animation frame has the size of the base frame and known colours', () => {
  for (const kind of DETAILED) {
    const s = SPRITES[kind];
    const { w, h } = spriteSize(s);
    for (const frame of allFrames(s)) {
      const rows = frameRows(s, frame);
      if (frame.startsWith('leap')) continue; // drawn on its own, bigger canvas
      assert.equal(rows.length, h, `${kind} ${frame} height`);
      assert.ok(rows.every((r) => r.length === w), `${kind} ${frame} width`);
      assert.doesNotThrow(() => framePixels(s, frame), `${kind} ${frame}`);
    }
  }
});

test('feet stay on the ground: some frame of every walk touches the bottom row', () => {
  for (const kind of DETAILED.filter((k) => ANIMALS[k].canWalk)) {
    const s = SPRITES[kind];
    assert.ok(/[^.]/.test(frameRows(s).at(-1)), kind);
    // the frog is in the air for half of each hop
    const steps = kind === 'frog' ? [0, 1, 7] : s.anims.walk.frames.keys();
    for (const i of steps) assert.ok(/[^.]/.test(frameRows(s, `walk:${i}`).at(-1)), `${kind} walk ${i}`);
  }
});

test('detailed art keeps its drawn colours (no automatic light on top)', () => {
  const s = SPRITES.fox;
  const colours = new Set(Object.values(s.palette));
  for (const p of framePixels(s, 'walk:3').px) assert.ok(colours.has(p.color), p.color);
});

test('animFrame walks through the frames and wraps round', () => {
  const s = SPRITES.fox;
  const { ms, frames } = s.anims.walk;
  assert.equal(animFrame(s, 'walk', 0), 'walk:0');
  assert.equal(animFrame(s, 'walk', (ms * 1.5) / 1000), 'walk:1');
  assert.equal(animFrame(s, 'walk', (ms * (frames.length + 0.5)) / 1000), 'walk:0');
  assert.equal(animLength(s, 'walk'), (ms * frames.length) / 1000);
  assert.equal(animFrame(SIMPLE, 'walk', 1), null);
});

test('every animal has its own scale, and a sprite without one uses the usual scale', () => {
  for (const kind of ANIMAL_ORDER) assert.ok(SPRITES[kind].scale > 0, kind);
  assert.equal(spriteScale(SPRITES.fox, 3), 2);
  assert.equal(spriteScale({}, 3), 3);
  const { w, h } = spriteSize(SPRITES.fox);
  assert.deepEqual(petSize('fox', 3), { w: w * 2, h: h * 2 });
  for (const kind of ANIMAL_ORDER) assert.ok(petSize(kind, 3).h <= 100 && petSize(kind, 3).w <= 180, `${kind} is too big`);
});

test('the animals are in proportion to each other', () => {
  // length on screen, from nose to tail (or the height, when that is more)
  const size = (kind) => Math.max(inkBox(SPRITES[kind]).w, inkBox(SPRITES[kind]).h) * SPRITES[kind].scale;
  const order = ['horse', 'sheep', 'dolphin', 'fox', 'dog', 'cat', 'duck', 'chicken', 'parrot', 'fish', 'rabbit', 'frog', 'bee'];
  assert.deepEqual([...order].sort(), [...ANIMAL_ORDER].sort());
  order.slice(1).forEach((kind, i) => assert.ok(size(kind) <= size(order[i]), `${kind} is bigger than the ${order[i]}`));
  assert.ok(size('horse') > size('cat') * 1.8 && size('cat') > size('bee') * 2);
});

test('detailed animals sleep lower than they stand, with eyes shut', () => {
  const top = (rows) => rows.findIndex((r) => /[^.]/.test(r));
  for (const kind of DETAILED) {
    const s = SPRITES[kind];
    // swimmers sleep floating, and a frog already sits low
    if (ANIMALS[kind].habitat !== 'water') assert.ok(top(frameRows(s, 'sleep')) > top(frameRows(s)) + (kind === 'frog' ? 0 : 4), `${kind} stands while asleep`);
    assert.equal(eyeOf(frameRows(s, 'sleep')), null, kind);
  }
});

test('accessories stay on the animal and off its eyes in every animation frame', () => {
  for (const kind of DETAILED)
    for (const acc of ACCESSORIES.filter((a) => a !== 'none'))
      for (const frame of [...allFrames(SPRITES[kind]), 'sleep', 'yawn', 'blink']) {
        const rows = frameRows(SPRITES[kind], frame);
        const a = accessoryPlacement(kind, acc, frame);
        let touching = 0;
        a.rows.forEach((r, y) =>
          [...r].forEach((ch, x) => {
            if (ch === '.') return;
            const under = rows[a.dy + y]?.[a.dx + x];
            assert.notEqual(under, 'e', `${kind} ${acc} ${frame} covers an eye`);
            if (under && under !== '.') touching++;
          }),
        );
        assert.ok(touching >= 3, `${kind} ${acc} ${frame} floats in the air`);
      }
});
