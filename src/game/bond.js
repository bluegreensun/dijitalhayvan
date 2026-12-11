// The bond between you and each animal. It only ever grows (pets never die,
// and they never hold a grudge either). Two balanced sources:
//  - time together: while the pet is on screen and not sad,
//  - care: feeding, pats and play, up to CARE_PER_DAY points a day so it
//    never turns into a clicking contest.
// With a few hours a day and normal care, level 5 takes about five or six days.

export const BOND_LEVELS = [0, 80, 220, 420, 700]; // points needed for levels 1..5
export const BOND_PER_HOUR = 20;
export const CARE_PER_DAY = 80;
export const CARE = { favorite: 6, plain: 3, treat: 2, poke: 1, play: 1 };

export function bondLevel(points = 0) {
  let level = 1;
  BOND_LEVELS.forEach((need, i) => points >= need && (level = i + 1));
  return level;
}

/** 0..1 progress towards the next level (1 at the top level). */
export function bondProgress(points = 0) {
  const level = bondLevel(points);
  if (level === BOND_LEVELS.length) return 1;
  const from = BOND_LEVELS[level - 1];
  return (points - from) / (BOND_LEVELS[level] - from);
}

/** Time on screen together. Returns new needs. */
export function addBondTime(needs, seconds, sad = false) {
  if (sad || seconds <= 0) return needs;
  return { ...needs, bond: (needs.bond || 0) + (BOND_PER_HOUR * seconds) / 3600 };
}

/** A caring act ('favorite', 'plain', 'treat', 'poke', 'play') on `day` (any day key, e.g. 2026-12-10). */
export function addCare(needs, kind, day) {
  const used = needs.careDay === day ? Math.max(0, Math.min(CARE_PER_DAY, needs.care || 0)) : 0;
  const gain = Math.max(0, Math.min(CARE[kind] || 0, CARE_PER_DAY - used)); // never takes bond away
  return { ...needs, bond: (needs.bond || 0) + gain, care: used + gain, careDay: day };
}

/** Today's key in local time, for the daily care limit. */
export const today = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
