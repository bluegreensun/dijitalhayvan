// What each animal can do. Speeds are in screen pixels per second.
//
// habitat: 'land'  -> walks on grass, ground switches to grass when chosen
//          'water' -> swims, ground switches to water when chosen
//          'any'   -> works on both; the user may switch the ground manually
// canFly / canSwim / canWalk decide which commands make sense.
// hop: moves in little jumps (rabbit, frog).

export const ANIMALS = {
  cat: { habitat: 'land', canWalk: true, speed: 40, runSpeed: 130, food: 'snack' },
  dog: { habitat: 'land', canWalk: true, speed: 50, runSpeed: 150, food: 'bone' },
  fox: { habitat: 'land', canWalk: true, speed: 50, runSpeed: 160, food: 'meat' },
  horse: { habitat: 'land', canWalk: true, speed: 60, runSpeed: 220, food: 'apple' },
  chicken: { habitat: 'land', canWalk: true, speed: 35, runSpeed: 100, food: 'seeds' },
  duck: { habitat: 'any', canWalk: true, canFly: true, canSwim: true, speed: 35, runSpeed: 90, flySpeed: 110, food: 'seeds' },
  parrot: { habitat: 'any', canWalk: true, canFly: true, speed: 30, runSpeed: 70, flySpeed: 120, food: 'seeds' },
  bee: { habitat: 'any', canFly: true, alwaysFlies: true, speed: 60, runSpeed: 150, flySpeed: 80, food: 'flower' },
  fish: { habitat: 'water', canSwim: true, speed: 50, runSpeed: 140, food: 'flakes' },
  dolphin: { habitat: 'water', canSwim: true, canJump: true, speed: 70, runSpeed: 190, food: 'snack' },
  rabbit: { habitat: 'land', canWalk: true, hop: true, speed: 45, runSpeed: 150, food: 'carrot' },
  pig: { habitat: 'land', canWalk: true, speed: 35, runSpeed: 110, food: 'apple' },
  sheep: { habitat: 'land', canWalk: true, speed: 30, runSpeed: 100, food: 'clover' },
  frog: { habitat: 'any', canWalk: true, canSwim: true, hop: true, speed: 35, runSpeed: 110, food: 'bug' },
};

export const ANIMAL_ORDER = [
  'cat', 'dog', 'rabbit', 'fox', 'pig', 'sheep', 'horse',
  'chicken', 'duck', 'parrot', 'bee', 'frog', 'fish', 'dolphin',
];

/**
 * Ground mode that goes with an animal. Land animals force grass, water
 * animals force water, 'any' animals keep whatever the user picked.
 */
export function modeFor(kind, currentMode) {
  const { habitat } = ANIMALS[kind];
  if (habitat === 'land') return 'grass';
  if (habitat === 'water') return 'water';
  return currentMode;
}

export const canChangeMode = (kind) => ANIMALS[kind].habitat === 'any';
