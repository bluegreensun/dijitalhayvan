// The strip at the bottom of the screen: its size, ground mode, food and the ball.
import { ANIMALS } from './animals.js';

export const GRASS_H = 16;
export const WATER_H = 64;
export const GRAVITY = 1400;

let nextFoodId = 1;

export function createWorld(width, height, mode = 'grass', scale = 4) {
  return { width, height, mode, scale, foods: [], ball: null };
}

/** y of the top of the grass or the water surface. */
export const groundTop = (world) => world.height - (world.mode === 'water' ? WATER_H : GRASS_H);

/** y where a pet's feet / belly rest for a given way of moving. */
export function restY(world, kind, h, loco, rng = Math.random) {
  const top = groundTop(world);
  if (loco === 'walk') return top + 4;
  if (loco === 'swim') {
    if (ANIMALS[kind].habitat !== 'water') return top + Math.round(h * 0.3); // floats (duck)
    const min = top + h + 6;
    const max = world.height - 4;
    return min >= max ? max : min + rng() * (max - min);
  }
  // fly: anywhere between the top of the window and a bit above the ground
  const min = h + 6;
  const max = top - 24;
  return min >= max ? min : min + rng() * (max - min);
}

/** Where a food item comes to rest: on the grass or floating on the water. */
export const foodRestY = (world) => groundTop(world) + (world.mode === 'water' ? 6 : 2);

/** type: 'favorite' | 'plain' | 'treat' (see FOODS in needs.js). */
export function dropFood(world, kind, x, type = 'favorite') {
  const food = { id: nextFoodId++, kind, type, x, y: 0, vy: 0, landed: false };
  world.foods.push(food);
  return food;
}

export function updateFoods(world, dt) {
  const rest = foodRestY(world);
  for (const f of world.foods) {
    if (f.landed) {
      f.y = rest; // follows the surface if the mode changes
      continue;
    }
    f.vy += GRAVITY * 0.5 * dt;
    f.y += f.vy * dt;
    if (f.y >= rest) {
      f.y = rest;
      f.landed = true;
    }
  }
}

export function removeFood(world, id) {
  world.foods = world.foods.filter((f) => f.id !== id);
}

// ---- the ball -------------------------------------------------------------------
// One ball at a time. It bounces on the grass and rolls to a stop, or floats
// on the water, and goes away by itself after BALL_LIFE seconds.

export const BALL_LIFE = 25;
export const BALL_R = 9; // px, half its drawn size

/** Where the ball's bottom rests: on the grass or half sunk in the water. */
const ballRestY = (world) => groundTop(world) + (world.mode === 'water' ? BALL_R : 2);

export function dropBall(world, x, y = 0) {
  world.ball = { x: Math.max(BALL_R, Math.min(world.width - BALL_R, x)), y, vx: 0, vy: 0, age: 0 };
  return world.ball;
}

/** Push the ball (a pet kicked it, or the player threw it). */
export function kickBall(world, vx, vy) {
  if (!world.ball) return;
  world.ball.vx = vx;
  world.ball.vy = vy;
}

export function updateBall(world, dt) {
  const b = world.ball;
  if (!b || b.held) return; // in the player's hand: no physics, and it does not expire
  if ((b.age += dt) >= BALL_LIFE) {
    world.ball = null;
    return;
  }
  const rest = ballRestY(world);
  b.vy += GRAVITY * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.x < BALL_R || b.x > world.width - BALL_R) {
    b.x = Math.max(BALL_R, Math.min(world.width - BALL_R, b.x));
    b.vx = -b.vx * 0.6;
  }
  if (b.y < BALL_R * 2) {
    b.y = BALL_R * 2;
    b.vy = Math.abs(b.vy) * 0.5;
  }
  if (b.y >= rest) {
    b.y = rest;
    if (world.mode === 'water') {
      b.vy = 0;
      b.vx *= 1 - Math.min(1, dt * 1.2); // water slows it down
    } else {
      b.vy = b.vy > 150 ? -b.vy * 0.45 : 0; // bounce, then roll
      b.vx *= 1 - Math.min(1, dt * 1.5);
    }
    if (Math.abs(b.vx) < 3) b.vx = 0;
  }
}
