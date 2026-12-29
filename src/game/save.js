// Save file shape and the "time passed while the app was closed" rule.
import { ANIMAL_ORDER, modeFor } from './animals.js';
import { decay, freshNeeds, RESTING_FACTOR } from './needs.js';
import { LANGS } from './i18n.js';
import { CARE_PER_DAY } from './bond.js';
import { defaultGarden, normalizeTheme, normalizeGarden, normalizeAccessories } from './garden.js';
import { newWork, normalizeWork, pause } from './focus.js';

export const SAVE_VERSION = 1;

export function newSave(now = Date.now()) {
  return {
    version: SAVE_VERSION,
    active: 'cat',
    mode: 'grass',
    pets: Object.fromEntries(ANIMAL_ORDER.map((k) => [k, freshNeeds()])),
    lang: null, // null = follow the system language
    tutorial: 0, // tutorial progress, see tutorial.js
    follow: false, // pet chases the mouse cursor
    sound: false, // little 8-bit sounds, off until turned on
    theme: 'original', // 'original' | 'gaza' (Gaza — Garden of Hope)
    garden: defaultGarden(), // Gaza theme options: { flag, ambient, decor }
    accessories: {}, // { animal: 'keffiyeh' | 'crown' | ... }, nothing by default
    work: newWork(), // focus sessions, tasks, Mil and stars, see focus.js
    savedAt: now,
  };
}

/** Fill gaps in an old or damaged save so the game never crashes on load. */
export function normalize(save, now = Date.now()) {
  const base = newSave(now);
  if (!save || typeof save !== 'object') return base;
  const active = ANIMAL_ORDER.includes(save.active) ? save.active : base.active;
  const pets = { ...base.pets };
  for (const k of ANIMAL_ORDER) {
    const p = save.pets?.[k];
    if (!p || !Number.isFinite(p.hunger) || !Number.isFinite(p.happiness)) continue;
    const pct = (v) => Math.max(0, Math.min(100, v));
    pets[k] = { hunger: pct(p.hunger), happiness: pct(p.happiness), bond: Number.isFinite(p.bond) && p.bond > 0 ? p.bond : 0 };
    if (typeof p.careDay === 'string' && Number.isFinite(p.care)) {
      Object.assign(pets[k], { careDay: p.careDay.slice(0, 10), care: Math.max(0, Math.min(CARE_PER_DAY, p.care)) });
    }
  }
  const work = normalizeWork(save.work);
  const mode = save.mode === 'water' ? 'water' : 'grass';
  return {
    version: SAVE_VERSION,
    active,
    mode: modeFor(active, mode),
    pets,
    lang: LANGS.some(([code]) => code === save.lang) ? save.lang : null,
    tutorial: Number.isInteger(save.tutorial) && save.tutorial > 0 ? save.tutorial : 0,
    follow: save.follow === true,
    sound: save.sound === true,
    theme: normalizeTheme(save.theme),
    garden: normalizeGarden(save.garden),
    accessories: normalizeAccessories(save.accessories, ANIMAL_ORDER, work.bought.map((b) => b.item)),
    work,
    savedAt: Number.isFinite(save.savedAt) && save.savedAt > 0 ? save.savedAt : now,
  };
}

/**
 * Apply time passed since savedAt: active pet at full rate, others resting.
 * Time with the app closed is never focus time: a session comes back paused.
 */
export function catchUp(save, now = Date.now()) {
  const seconds = Math.max(0, (now - save.savedAt) / 1000);
  const pets = {};
  for (const [k, needs] of Object.entries(save.pets)) {
    pets[k] = decay(needs, seconds, k === save.active ? 1 : RESTING_FACTOR);
  }
  return { ...save, pets, work: pause(save.work, true), savedAt: now };
}
