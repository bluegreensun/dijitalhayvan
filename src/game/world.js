// The strip at the bottom of the screen: its size, ground mode and food.
import { ANIMALS } from './animals.js';

export const GRASS_H = 16;
export const WATER_H = 64;
export const GRAVITY = 1400;

let nextFoodId = 1;

export function createWorld(width, height, mode = 'grass', scale = 4) {
  return { width, height, mode, scale, foods: [] };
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

export function dropFood(world, kind, x) {
  const food = { id: nextFoodId++, kind, x, y: 0, vy: 0, landed: false };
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
