// Hunger and happiness. Both go from 0 (bad) to 100 (great).
// Pets never die: values stop at 0 and the pet just looks sad and slow.

export const HUNGER_PER_HOUR = 16; // full -> empty in ~6 hours of activity
export const HAPPY_PER_HOUR = 8;
export const RESTING_FACTOR = 0.25; // pets in the stable get hungry 4x slower
export const SAD_BELOW = 25;

const clamp = (v) => Math.max(0, Math.min(100, v));

export const freshNeeds = () => ({ hunger: 80, happiness: 80, bond: 0 });

/** Needs after `seconds` have passed. `factor` slows decay for resting pets. */
export function decay(needs, seconds, factor = 1) {
  const hours = (Math.max(0, seconds) / 3600) * factor;
  const hunger = clamp(needs.hunger - HUNGER_PER_HOUR * hours);
  // A hungry pet loses happiness twice as fast.
  const happyRate = needs.hunger < SAD_BELOW ? HAPPY_PER_HOUR * 2 : HAPPY_PER_HOUR;
  return { ...needs, hunger, happiness: clamp(needs.happiness - happyRate * hours) };
}

/** What each kind of food does: favourite food fills and delights, plain
 * food just fills, a treat barely fills but makes the pet very happy. */
export const FOODS = {
  favorite: { hunger: 35, happiness: 12 },
  plain: { hunger: 30, happiness: 3 },
  treat: { hunger: 3, happiness: 15 },
};

export const feed = (needs, type = 'favorite') => {
  const f = FOODS[type] || FOODS.favorite;
  return { ...needs, hunger: clamp(needs.hunger + f.hunger), happiness: clamp(needs.happiness + f.happiness) };
};

export const cheer = (needs, amount = 5) => ({ ...needs, happiness: clamp(needs.happiness + amount) });

export const isSad = (needs) => needs.hunger < SAD_BELOW || needs.happiness < SAD_BELOW;
