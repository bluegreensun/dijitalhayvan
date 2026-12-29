// The pet's behaviour: a small state machine with no DOM or Electron in it.
//
// Coordinates: x = centre of the pet, y = bottom of the pet (its feet), in
// window pixels. `loco` is how it moves right now: 'walk' | 'fly' | 'swim'.
// States: idle, move, eat, sleep, yawn, refuse, dragged, falling.
// `happy` counts down seconds of joy (after a pat or a meal); the renderer
// shows it as arched eyes and little hops.
import { ANIMALS } from './animals.js';
import { SPRITES } from './sprites/animals.js';
import { spriteSize, spriteScale } from './sprite.js';
import { GRAVITY, BALL_R, groundTop, restY, foodRestY, removeFood, kickBall } from './world.js';

const EAT_TIME = 1.6;
const YAWN_TIME = 1.6;
const HAPPY_TIME = 1.2;
const REFUSE_TIME = 1.0;
const TREAT_LIMIT = 2.5; // treats "in a row" before the pet says no more
const TREAT_FORGET = 60; // seconds to forget one treat
const canYawn = (pet) => Boolean(SPRITES[pet.kind].yawn) && pet.loco !== 'fly';
const REACH = 10; // px: close enough to a target

export function petSize(kind, scale) {
  const { w, h } = spriteSize(SPRITES[kind]);
  const s = spriteScale(SPRITES[kind], scale);
  return { w: w * s, h: h * s };
}

/** The natural way an animal moves in the current ground mode. */
export function homeLoco(kind, mode) {
  const a = ANIMALS[kind];
  if (a.alwaysFlies) return 'fly';
  if (a.habitat === 'water') return 'swim';
  if (mode === 'water') return a.canSwim ? 'swim' : 'fly';
  return 'walk';
}

export function createPet(kind, world, x = world.width / 2, rng = Math.random) {
  const { w, h } = petSize(kind, world.scale);
  const loco = homeLoco(kind, world.mode);
  return {
    kind, w, h, loco,
    x: clampX({ w }, world, x),
    y: restY(world, kind, h, loco, rng),
    vx: 0, vy: 0,
    facing: 1,
    state: 'idle',
    timer: 1 + rng() * 2,
    target: null, // { x, y, foodId? }
    fast: false,
    airTime: 0,
    bubble: null, // { kind: 'question' | 'heart', t }
    happy: 0,
    treats: 0, // recent treats, fades over time
  };
}

const clampX = (pet, world, x) => Math.max(pet.w / 2, Math.min(world.width - pet.w / 2, x));

function speedOf(pet, sad) {
  const a = ANIMALS[pet.kind];
  let s = pet.loco === 'fly' ? a.flySpeed || a.speed : a.speed;
  if (pet.fast) s = Math.max(s, a.runSpeed);
  return sad ? s * 0.6 : s;
}

// land: the way of moving to switch to on arrival. A flyer keeps flying until
// it touches down, so an interrupted landing never leaves a walker in mid-air.
function moveTo(pet, world, x, y, { fast = false, foodId = null, land = null } = {}) {
  pet.state = 'move';
  pet.fast = fast;
  pet.target = { x: clampX(pet, world, x), y, foodId, land };
}

/** Lowest y a pet that is not flying can rest at (smaller y = higher up). */
function highestRest(pet, world) {
  const top = groundTop(world);
  if (pet.loco === 'walk') return top + 4;
  return ANIMALS[pet.kind].habitat === 'water' ? top + pet.h + 6 : top + Math.round(pet.h * 0.3);
}

function goIdle(pet, rng, sad) {
  pet.state = 'idle';
  pet.fast = false;
  pet.target = null;
  pet.timer = (1.5 + rng() * 3) * (sad ? 2 : 1);
}

function setLoco(pet, _world, loco) {
  pet.loco = loco;
}

/** Choose what to do next when idle. */
function decide(pet, world, rng, sad, joyful, night = 0) {
  const a = ANIMALS[pet.kind];
  if (world.ball && !world.ball.held && !sad) return chaseBall(pet, world, rng);
  if (joyful && rng() < 0.15) {
    // so happy it shows a heart all by itself
    pet.bubble = { kind: 'heart', t: HAPPY_TIME };
    pet.happy = HAPPY_TIME;
    return goIdle(pet, rng, sad);
  }
  const home = homeLoco(pet.kind, world.mode);
  const r = rng();

  // A flying animal that can land sometimes comes down.
  if (pet.loco === 'fly' && home !== 'fly' && r < 0.3) {
    return moveTo(pet, world, pet.x + (rng() - 0.5) * 200, restY(world, pet.kind, pet.h, home, rng), { land: home });
  }
  // Ground / water animals that can fly sometimes take off.
  if (pet.loco !== 'fly' && a.canFly && r < 0.15) {
    setLoco(pet, world, 'fly');
    return moveTo(pet, world, rng() * world.width, restY(world, pet.kind, pet.h, 'fly', rng));
  }
  if (a.canJump && pet.loco === 'swim' && r < 0.2) return jump(pet);
  if (r > 0.93 && canYawn(pet)) return yawn(pet);
  // sleepier when sad, and at night (night: 0 = day .. 1 = night)
  if (pet.loco !== 'fly' && r < Math.max(sad ? 0.35 : 0.12, 0.45 * night)) {
    pet.state = 'sleep';
    pet.timer = (6 + rng() * 6) * (1 + night * 2); // long naps at night
    return;
  }
  if (r < 0.75) {
    const x = pet.x + (rng() - 0.5) * Math.min(world.width, 600);
    return moveTo(pet, world, x, restY(world, pet.kind, pet.h, pet.loco, rng));
  }
  goIdle(pet, rng, sad);
}

/** While you focus: mostly resting, now and then a few slow steps. No games, no jumps, no taking off. */
function decideCalm(pet, world, rng) {
  const home = homeLoco(pet.kind, world.mode);
  const r = rng();
  if (pet.loco === 'fly' && home !== 'fly') return moveTo(pet, world, pet.x + 40 * pet.facing, restY(world, pet.kind, pet.h, home, rng), { land: home });
  if (pet.loco !== 'fly' && r < 0.45) {
    pet.state = 'sleep';
    pet.timer = 30 + rng() * 40;
    return;
  }
  if (r < 0.6) return moveTo(pet, world, pet.x + (rng() - 0.5) * 160, pet.loco === 'walk' ? restY(world, pet.kind, pet.h, 'walk', rng) : pet.y);
  goIdle(pet, rng, false);
  pet.timer = 8 + rng() * 10;
}

function chaseBall(pet, world, rng) {
  const b = world.ball;
  moveTo(pet, world, b.x, eatY(pet, world, rng), { fast: true, land: landingFor(pet, world) });
  pet.target.ball = true;
}

/** Close enough to the ball to give it a push? */
function touchesBall(pet, b) {
  return Math.abs(b.x - pet.x) < pet.w / 2 + BALL_R && b.y > pet.y - pet.h - BALL_R && b.y - BALL_R * 2 < pet.y + 4;
}

function yawn(pet) {
  pet.state = 'yawn';
  pet.timer = YAWN_TIME;
}

function jump(pet) {
  pet.state = 'falling';
  pet.vy = -520;
  pet.vx = pet.facing * 160;
  pet.airTime = 0;
}

function nearestFood(pet, world) {
  let best = null;
  for (const f of world.foods) {
    if (!best || Math.abs(f.x - pet.x) < Math.abs(best.x - pet.x)) best = f;
  }
  return best;
}

/** A flyer that can land comes down next to food or the ball. */
const landingFor = (pet, world) =>
  pet.loco === 'fly' && homeLoco(pet.kind, world.mode) !== 'fly' ? homeLoco(pet.kind, world.mode) : null;

/** y the pet should reach to eat food (or play with the ball), given how it is moving. */
function eatY(pet, world, rng) {
  if (pet.loco === 'swim' && ANIMALS[pet.kind].habitat === 'water') return groundTop(world) + pet.h + 2;
  // always-flyers hover where the food comes to rest (it may still be falling)
  if (pet.loco === 'fly' && homeLoco(pet.kind, world.mode) === 'fly') return Math.min(foodRestY(world), groundTop(world));
  return restY(world, pet.kind, pet.h, landingFor(pet, world) || pet.loco, rng);
}

/**
 * Advance the pet by dt seconds. Returns a list of events for the renderer:
 * { type: 'ate', food } | { type: 'splash', x } | { type: 'land', x }
 * manual = true stops the pet from deciding to wander (keyboard control).
 * calm = true: the player is focusing, see decideCalm.
 */
export function update(pet, world, dt, { rng = Math.random, sad = false, manual = false, joyful = false, night = 0, calm = false } = {}) {
  const events = [];
  pet.treats = Math.max(0, pet.treats - dt / TREAT_FORGET);
  if (pet.bubble && (pet.bubble.t -= dt) <= 0) pet.bubble = null;
  pet.happy = Math.max(0, pet.happy - dt);

  switch (pet.state) {
    case 'dragged':
      return events;

    case 'falling':
      fall(pet, world, dt, rng, events);
      return events;

    case 'sleep':
      if (world.foods.length) goIdle(pet, rng, sad);
      else if ((pet.timer -= dt) <= 0) canYawn(pet) ? yawn(pet) : goIdle(pet, rng, sad); // wake up with a yawn
      return events;

    case 'refuse':
    case 'yawn':
      if ((pet.timer -= dt) <= 0 || world.foods.length) goIdle(pet, rng, sad);
      return events;

    case 'eat':
      if ((pet.timer -= dt) <= 0) {
        const food = world.foods.find((f) => f.id === pet.target?.foodId);
        if (food) {
          removeFood(world, food.id);
          events.push({ type: 'ate', food });
          pet.happy = food.type === 'plain' ? 0 : HAPPY_TIME;
          if (food.type === 'treat') pet.treats += 1;
        }
        goIdle(pet, rng, sad);
      }
      return events;
  }

  // idle / move: food always wins
  const food = nearestFood(pet, world);
  if (food && !pet.target?.foodId && !(pet.state === 'refuse')) {
    moveTo(pet, world, food.x, eatY(pet, world, rng), { fast: true, foodId: food.id, land: landingFor(pet, world) });
  }

  // safety net: something not flying is hanging in the air (e.g. after a resize) -> it drops
  if ((pet.state === 'idle' || pet.state === 'move') && pet.loco !== 'fly' && pet.y < highestRest(pet, world) - 8) {
    release(pet, 0, 0);
    return events;
  }

  // a flyer that stopped at the surface (an interrupted landing) is down: it walks or swims now
  if (pet.state === 'idle' && pet.loco === 'fly' && pet.y > groundTop(world)) {
    const home = homeLoco(pet.kind, world.mode);
    if (home !== 'fly') {
      setLoco(pet, world, home);
      pet.y = highestRest(pet, world); // settle onto the grass or the water
    } else moveTo(pet, world, pet.x, restY(world, pet.kind, pet.h, 'fly', rng));
  }

  if (pet.state === 'idle') {
    // manual: the player is steering (keyboard), so no wandering off
    if ((pet.timer -= dt) <= 0) manual ? goIdle(pet, rng, sad) : calm && !world.ball ? decideCalm(pet, world, rng) : decide(pet, world, rng, sad, joyful, night);
    return events;
  }

  // move
  const t = pet.target;
  if (t.ball) {
    const b = world.ball;
    if (!b || b.held) return goIdle(pet, rng, sad), events;
    if (touchesBall(pet, b)) {
      pet.facing = b.x >= pet.x ? 1 : -1;
      kickBall(world, pet.facing * (180 + rng() * 160), -(120 + rng() * 220));
      events.push({ type: 'play' });
      pet.happy = Math.max(pet.happy, 0.6);
      goIdle(pet, rng, sad);
      pet.timer = 0.4 + rng() * 0.8; // and again!
      return events;
    }
    t.x = clampX(pet, world, b.x); // the ball keeps rolling
  }
  const dx = t.x - pet.x;
  const dy = t.y - pet.y;
  const dist = Math.hypot(dx, dy);
  const step = speedOf(pet, sad) * dt;
  if (Math.abs(dx) > 1) pet.facing = Math.sign(dx);
  if (dist <= Math.max(step, REACH * (t.foodId ? 1 : 0.2))) {
    pet.x = t.x;
    pet.y = t.y;
    if (t.land && homeLoco(pet.kind, world.mode) !== 'fly') setLoco(pet, world, homeLoco(pet.kind, world.mode)); // touched down
    if (t.foodId) {
      const f = world.foods.find((x) => x.id === t.foodId);
      if (!f) return goIdle(pet, rng, sad), events;
      if (!f.landed) return events; // wait for it to land
      if (f.type === 'treat' && pet.treats > TREAT_LIMIT) {
        // "no more, thanks": turns away and the treat is gone
        removeFood(world, f.id);
        events.push({ type: 'refuse', food: f });
        pet.state = 'refuse';
        pet.timer = REFUSE_TIME;
        pet.facing = -pet.facing;
        pet.target = null;
        return events;
      }
      pet.state = 'eat';
      pet.timer = EAT_TIME;
      return events;
    }
    goIdle(pet, rng, sad);
    return events;
  }
  pet.x += (dx / dist) * step;
  pet.y += (dy / dist) * step;
  return events;
}

function fall(pet, world, dt, rng, events) {
  const a = ANIMALS[pet.kind];
  pet.airTime += dt;
  pet.vy += GRAVITY * dt;
  pet.x += pet.vx * dt;
  pet.y += pet.vy * dt;
  pet.vx *= 1 - Math.min(1, dt * 0.8);

  // bounce off the sides of the screen
  if (pet.x < pet.w / 2 || pet.x > world.width - pet.w / 2) {
    pet.x = clampX(pet, world, pet.x);
    pet.vx = -pet.vx * 0.5;
  }
  if (pet.y < pet.h) {
    pet.y = pet.h;
    pet.vy = Math.max(0, pet.vy);
  }

  const top = groundTop(world);
  if (world.mode === 'water' && pet.vy > 0 && pet.y >= top + pet.h * 0.5) {
    // into the water
    events.push({ type: 'splash', x: pet.x });
    pet.vx = pet.vy = 0;
    pet.y = Math.min(pet.y, world.height - 4);
    if (!a.canSwim) {
      // a parrot or a bee: out of the water and up again
      setLoco(pet, world, 'fly');
      return moveTo(pet, world, pet.x + pet.facing * 40, restY(world, pet.kind, pet.h, 'fly', rng));
    }
    setLoco(pet, world, 'swim');
    const y = restY(world, pet.kind, pet.h, 'swim', rng);
    return moveTo(pet, world, pet.x + pet.facing * 40, y);
  }
  if (world.mode === 'grass') {
    const floor = top + 4;
    if (pet.y >= floor) {
      pet.y = floor;
      if (pet.vy > 450) {
        pet.vy = -pet.vy * 0.3; // little bounce
        return;
      }
      events.push({ type: 'land', x: pet.x });
      pet.vx = pet.vy = 0;
      setLoco(pet, world, homeLoco(pet.kind, world.mode));
      return goIdle(pet, rng, false);
    }
  }

  // Flyers catch themselves after a short tumble (dolphins never fly),
  // and rise again if they dipped below the surface.
  if (a.canFly && pet.airTime > 0.35) {
    setLoco(pet, world, 'fly');
    pet.vx = pet.vy = 0;
    if (pet.y > top) return moveTo(pet, world, pet.x, restY(world, pet.kind, pet.h, 'fly', rng));
    return goIdle(pet, rng, false);
  }
}

// ---- things the player does -------------------------------------------

export function grab(pet) {
  pet.state = 'dragged';
  pet.target = null;
  pet.vx = pet.vy = 0;
}

export function dragTo(pet, world, x, y) {
  pet.x = clampX(pet, world, x);
  pet.y = Math.max(pet.h, Math.min(world.height, y));
}

export function release(pet, vx = 0, vy = 0) {
  pet.state = 'falling';
  pet.vx = Math.max(-1500, Math.min(1500, vx));
  pet.vy = Math.max(-1500, Math.min(1500, vy));
  pet.airTime = 0;
}

/** Click on the pet: wake it up and show a heart. A sad pet turns its back. */
export function poke(pet, { sad = false } = {}) {
  if (pet.state === 'sleep' || pet.state === 'yawn') pet.state = 'idle';
  if (sad) {
    pet.facing = -pet.facing;
    pet.bubble = null;
    pet.happy = 0;
    return;
  }
  pet.bubble = { kind: 'heart', t: 1.2 };
  pet.happy = HAPPY_TIME;
}

const confused = (pet) => {
  pet.bubble = { kind: 'question', t: 1.5 };
  return false;
};

const busy = (pet) => pet.state === 'dragged' || pet.state === 'falling';

/** Run to the far side. Works for everyone, on foot, wing or fin. */
export function commandRun(pet, world, rng = Math.random) {
  if (busy(pet)) return false;
  const x = pet.x < world.width / 2 ? world.width * (0.7 + rng() * 0.25) : world.width * (0.05 + rng() * 0.25);
  moveTo(pet, world, x, pet.loco === 'fly' ? pet.y : restY(world, pet.kind, pet.h, pet.loco, rng), { fast: true });
  return true;
}

export function commandFly(pet, world, rng = Math.random) {
  if (busy(pet)) return false;
  if (!ANIMALS[pet.kind].canFly) return confused(pet);
  setLoco(pet, world, 'fly');
  moveTo(pet, world, rng() * world.width, restY(world, pet.kind, pet.h, 'fly', rng));
  return true;
}

/** Swim needs water mode; the caller switches the mode first when allowed. */
export function commandSwim(pet, world, rng = Math.random) {
  if (busy(pet)) return false;
  if (!ANIMALS[pet.kind].canSwim || world.mode !== 'water') return confused(pet);
  setLoco(pet, world, 'swim');
  moveTo(pet, world, rng() * world.width, restY(world, pet.kind, pet.h, 'swim', rng), { fast: true });
  return true;
}

export function commandGoTo(pet, world, x, rng = Math.random) {
  if (busy(pet)) return false;
  const y = pet.loco === 'fly' ? pet.y : restY(world, pet.kind, pet.h, pet.loco, rng);
  moveTo(pet, world, x, y, { fast: Math.abs(x - pet.x) > 300 });
  return true;
}

/** Take a few steps left (-1) or right (+1). */
export function commandStep(pet, world, dir, rng = Math.random) {
  if (busy(pet)) return false;
  pet.facing = dir;
  return commandGoTo(pet, world, pet.x + dir * 100, rng);
}

/** Hop. Flyers go up instead, and so do fish that cannot jump out. */
export function commandJump(pet, world) {
  if (busy(pet)) return false;
  if (pet.loco === 'fly') {
    moveTo(pet, world, pet.x + pet.facing * 30, Math.max(pet.h, pet.y - 60), { fast: true });
    return true;
  }
  release(pet, pet.facing * 120, -480);
  return true;
}

/** Go down: flyers descend (and land if they can), swimmers dive. */
export function commandDown(pet, world, rng = Math.random) {
  if (busy(pet)) return false;
  const top = groundTop(world);
  if (pet.loco === 'fly') {
    const home = homeLoco(pet.kind, world.mode);
    if (home !== 'fly' && pet.y > top - pet.h - 40) {
      moveTo(pet, world, pet.x, restY(world, pet.kind, pet.h, home, rng), { land: home });
    } else moveTo(pet, world, pet.x, Math.min(top - 24, pet.y + 60), { fast: true });
    return true;
  }
  if (pet.loco === 'swim' && ANIMALS[pet.kind].habitat === 'water') {
    moveTo(pet, world, pet.x, Math.min(world.height - 4, pet.y + 30));
    return true;
  }
  return false;
}

/**
 * Chase the cursor (called every frame while "follow the mouse" is on).
 * Walkers only use x; flyers and fish also follow y inside their zone.
 */
export function follow(pet, world, x, y) {
  if (busy(pet) || pet.state === 'eat' || world.foods.length) return;
  const top = groundTop(world);
  let ty = pet.y;
  if (pet.loco === 'fly') ty = Math.max(pet.h + 6, Math.min(top - 24, y));
  else if (pet.loco === 'swim' && ANIMALS[pet.kind].habitat === 'water') {
    ty = Math.max(top + pet.h + 6, Math.min(world.height - 4, y));
  }
  const tx = clampX(pet, world, x);
  const far = Math.hypot(tx - pet.x, ty - pet.y);
  if (far < 20) return; // close enough: let it play / idle
  moveTo(pet, world, tx, ty, { fast: far > 200 });
}

/** After the ground mode changes, drop the pet so it settles in the new mode. */
export function resettle(pet, world) {
  if (pet.loco === 'fly' && ANIMALS[pet.kind].canFly) {
    // keeps flying, but forgets a landing meant for the old ground
    if (pet.target?.land) Object.assign(pet, { state: 'idle', target: null, timer: 0.5 });
    if (pet.y > groundTop(world) && !busy(pet)) moveTo(pet, world, pet.x, restY(world, pet.kind, pet.h, 'fly'));
    return;
  }
  pet.loco = homeLoco(pet.kind, world.mode);
  release(pet, 0, -200);
}
