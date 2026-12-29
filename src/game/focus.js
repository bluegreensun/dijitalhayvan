// Working together: focus sessions, tasks and the Mil they earn.
// Pure functions on `save.work` (no DOM, no timers): the app, the web demo and
// the tests all use these same rules. Every function returns a new object.
//
// Nothing that can be worked out is stored. The record holds finished blocks,
// completed tasks and purchases; the balance, the stars and the totals are
// always counted from it, so they can never disagree or be paid out twice.
import { today } from './bond.js';
import { PRICES, HOMES } from './shop.js';
import { CONSTELLATIONS } from './heavens.js';

export const BLOCK_MIN = 25; // one block of focus = one star
export const BLOCK_MS = BLOCK_MIN * 60000;
export const BLOCK_MIL = 25;
export const TASK_MIL = 10; // the first eligible task finished each day
/** Session length -> the break offered after it, in minutes. */
export const RESTS = { 25: 5, 50: 10 };
export const NAME_MAX = 80;
export const OPEN_TASKS_MAX = 50;
const DONE_TASKS_KEPT = 1000;

export const newWork = () => ({
  tasks: [], // { id, name, done }
  session: null, // { id, kind: 'focus' | 'rest', minutes, task, ms, running, away }
  blocks: [], // { s: session id, n: 1 | 2, at, day: 'YYYY-MM-DD', task }
  finished: [], // { task, day, bonus: day | null, open } one per task, kept when the task is deleted
  bought: [], // { item, price, day }
  home: null, // the house on show
  sky: null, // the constellation picked for the strip, null = the current one
  last: null, // summary of the last session, until it is closed
});

// ---- reading a save ------------------------------------------------------------------
const isDay = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d);
const isId = (id) => typeof id === 'string' && id.length > 0 && id.length <= 40;
const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const cleanName = (name) => String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
/** Keep the first of every key: a repeated entry never counts twice. */
function unique(items, keyOf) {
  const seen = new Set();
  return items.filter((x) => !seen.has(keyOf(x)) && seen.add(keyOf(x)));
}

function normalizeSession(s) {
  if (!s || typeof s !== 'object' || !isId(s.id)) return null;
  const lengths = s.kind === 'focus' ? Object.keys(RESTS).map(Number) : s.kind === 'rest' ? Object.values(RESTS) : [];
  if (!lengths.includes(s.minutes) || !Number.isFinite(s.ms) || s.ms < 0) return null;
  return {
    id: s.id, kind: s.kind, minutes: s.minutes, task: isId(s.task) ? s.task : null,
    ms: Math.min(s.ms, s.minutes * 60000), running: s.running === true, away: s.away === true,
  };
}

/** Fill gaps in an old or damaged record. A save from before this feature starts empty. */
export function normalizeWork(raw) {
  const base = newWork();
  if (!raw || typeof raw !== 'object') return base;
  const tasks = unique(
    list(raw.tasks).filter((t) => isId(t.id) && cleanName(t.name)).map((t) => ({ id: t.id, name: cleanName(t.name), done: t.done === true })),
    (t) => t.id,
  );
  const open = tasks.filter((t) => !t.done).slice(0, OPEN_TASKS_MAX);
  const last = raw.last && typeof raw.last === 'object' && ['minutes', 'blocks'].every((k) => Number.isFinite(raw.last[k])) ? raw.last : null;
  const bonusDays = new Set();
  const bought = unique(list(raw.bought).filter((b) => Object.hasOwn(PRICES, b.item ?? '') && Number.isFinite(b.price) && b.price >= 0), (b) => b.item)
    .map((b) => ({ item: b.item, price: b.price, day: isDay(b.day) ? b.day : null }));
  return {
    tasks: [...open, ...tasks.filter((t) => t.done).slice(-DONE_TASKS_KEPT)],
    session: normalizeSession(raw.session),
    blocks: unique(list(raw.blocks).filter((b) => isId(b.s) && (b.n === 1 || b.n === 2) && Number.isFinite(b.at) && isDay(b.day)), (b) => `${b.s}/${b.n}`)
      .map((b) => ({ s: b.s, n: b.n, at: b.at, day: b.day, task: isId(b.task) ? b.task : null })),
    finished: unique(list(raw.finished).filter((f) => isId(f.task) && isDay(f.day)), (f) => f.task).map((f) => {
      const bonus = isDay(f.bonus) && !bonusDays.has(f.bonus) ? f.bonus : null; // one bonus a day
      if (bonus) bonusDays.add(bonus);
      return { task: f.task, day: f.day, bonus, open: f.open === true };
    }),
    bought,
    home: HOMES.includes(raw.home) && bought.some((b) => b.item === raw.home) ? raw.home : null,
    sky: Object.hasOwn(CONSTELLATIONS, raw.sky ?? '') ? raw.sky : null,
    last: last && { minutes: last.minutes, blocks: last.blocks, rest: Object.values(RESTS).includes(last.rest) ? last.rest : null, task: isId(last.task) ? last.task : null },
  };
}

// ---- what the record adds up to ------------------------------------------------------------
export const stars = (work) => work.blocks.length;
export const focusMinutes = (work) => work.blocks.length * BLOCK_MIN;
const bonuses = (work) => work.finished.filter((f) => f.bonus);
/** Everything ever earned. Spending does not change it. */
export const earned = (work) => work.blocks.length * BLOCK_MIL + bonuses(work).length * TASK_MIL;
export const balance = (work) => Math.max(0, earned(work) - work.bought.reduce((sum, b) => sum + b.price, 0));
export const owns = (work, item) => work.bought.some((b) => b.item === item);

const monthOf = (day) => day.slice(0, 7);
/** Totals of one month ('2026-12'), by the local day each thing happened. */
export function monthTotals(work, month) {
  const blocks = work.blocks.filter((b) => monthOf(b.day) === month);
  return {
    blocks,
    minutes: blocks.length * BLOCK_MIN,
    stars: blocks.length,
    mil: blocks.length * BLOCK_MIL + bonuses(work).filter((f) => monthOf(f.bonus) === month).length * TASK_MIL,
    tasks: work.finished.filter((f) => !f.open && monthOf(f.day) === month).length,
  };
}
/** Months with something in them plus the current one, oldest first. */
export function months(work, now = new Date()) {
  const all = new Set([monthOf(today(now))]);
  for (const b of work.blocks) all.add(monthOf(b.day));
  for (const f of work.finished) all.add(monthOf(f.day)), f.bonus && all.add(monthOf(f.bonus));
  return [...all].sort();
}

// ---- sessions --------------------------------------------------------------------------------
const newId = (now) => `${now.toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
export const isFocusing = (work) => work.session?.kind === 'focus' && work.session.running;

/** Start focusing. `name` makes a new task and links it; `task` links an open one. */
export function startFocus(work, { minutes, task = null, name = '' }, now = Date.now()) {
  if (work.session || !Object.hasOwn(RESTS, minutes)) return work;
  let next = work;
  let linked = work.tasks.some((t) => t.id === task && !t.done) ? task : null;
  if (cleanName(name)) {
    next = addTask(work, name, now);
    if (next !== work) linked = next.tasks[next.tasks.length - 1].id;
  }
  return { ...next, last: null, session: { id: newId(now), kind: 'focus', minutes, task: linked, ms: 0, running: true, away: false } };
}

export function startRest(work, minutes, now = Date.now()) {
  if (work.session || !Object.values(RESTS).includes(minutes)) return work;
  return { ...work, session: { id: newId(now), kind: 'rest', minutes, task: null, ms: 0, running: true, away: false } };
}

/** `away`: the clock stopped by itself (sleep, the app was closed), the user did not press pause. */
export const pause = (work, away = false) => (work.session?.running ? { ...work, session: { ...work.session, running: false, away } } : work);
export const resume = (work) => (work.session && !work.session.running ? { ...work, session: { ...work.session, running: true, away: false } } : work);

const summaryOf = (work, s) => ({
  minutes: Math.floor(s.ms / 60000),
  blocks: work.blocks.filter((b) => b.s === s.id).length,
  rest: RESTS[s.minutes],
  task: s.task,
});

/** End early. Finished blocks stay, the unfinished part earns nothing. */
export function stop(work) {
  const s = work.session;
  if (!s) return work;
  const last = s.kind === 'focus' ? summaryOf(work, s) : work.last;
  return { ...work, session: null, last: last?.blocks ? last : null };
}

/** Write down block `n` of a session, once. */
export function recordBlock(work, session, n, at) {
  if (work.blocks.some((b) => b.s === session.id && b.n === n)) return work;
  return { ...work, blocks: [...work.blocks, { s: session.id, n, at, day: today(new Date(at)), task: session.task }] };
}

/**
 * `ms` of real, running time went by, ending at `now`. Returns { work, events }
 * with 'block', 'done' and 'rest-over'. However late it is called, each block is
 * dated to the moment it was completed.
 */
export function advance(work, ms, now = Date.now()) {
  const s = work.session;
  if (!s?.running || !(ms > 0)) return { work, events: [] };
  const events = [];
  const total = s.minutes * 60000;
  const reached = s.ms + ms;
  const session = { ...s, ms: Math.min(total, reached) };
  let next = { ...work, session };
  if (s.kind === 'focus') {
    for (let n = 1; n * BLOCK_MS <= session.ms; n++) {
      const after = recordBlock(next, session, n, Math.round(now - (reached - n * BLOCK_MS)));
      if (after !== next) events.push({ type: 'block', n });
      next = after;
    }
  }
  if (session.ms >= total) {
    events.push({ type: s.kind === 'focus' ? 'done' : 'rest-over' });
    next = { ...next, session: null, last: s.kind === 'focus' ? summaryOf(next, session) : next.last };
  }
  return { work: next, events };
}

export const closeSummary = (work) => (work.last ? { ...work, last: null } : work);

// ---- real time ---------------------------------------------------------------------------------
/**
 * A gap longer than this between two looks at the clock means the computer slept
 * or the page was frozen: it does not count and the session waits, paused.
 * Shorter gaps are only late timers (a hidden page may get one a minute) and count.
 */
export const MAX_GAP = 90000;

/**
 * Measures time between beats. `mono` (performance.now()) is what counts, so
 * changing the computer's clock earns nothing; `wall` (Date.now()) running far
 * ahead of it shows a sleep on systems where `mono` stops meanwhile.
 */
export function createStopwatch() {
  let last = null;
  return (wall, mono) => {
    const from = last;
    last = { wall, mono };
    if (!from) return { ms: 0, gap: false };
    const ms = Math.max(0, mono - from.mono);
    const gap = ms > MAX_GAP || wall - from.wall - ms > MAX_GAP;
    return { ms: gap ? 0 : ms, gap };
  };
}

// ---- tasks ----------------------------------------------------------------------------------------
export function addTask(work, name, now = Date.now()) {
  const text = cleanName(name);
  if (!text || work.tasks.filter((t) => !t.done).length >= OPEN_TASKS_MAX) return work;
  return { ...work, tasks: [...work.tasks, { id: newId(now), name: text, done: false }] };
}

/**
 * Tick a task off, or open it again. The first task finished each day earns a
 * bonus if at least one whole block went into it; one task earns it only once.
 */
export function toggleTask(work, id, now = Date.now()) {
  const task = work.tasks.find((t) => t.id === id);
  if (!task) return work;
  const done = !task.done;
  if (!done && work.tasks.filter((t) => !t.done).length >= OPEN_TASKS_MAX) return work;
  const tasks = work.tasks.map((t) => (t.id === id ? { ...t, done } : t));
  const before = work.finished.find((f) => f.task === id);
  if (!done) return { ...work, tasks, finished: work.finished.map((f) => (f === before ? { ...f, open: true } : f)) };
  const day = today(new Date(now));
  const eligible = !before?.bonus && work.blocks.some((b) => b.task === id) && !work.finished.some((f) => f.bonus === day);
  // a task without a bonus counts on the day it was really finished
  const entry = before?.bonus ? { ...before, open: false } : { task: id, day, bonus: eligible ? day : null, open: false };
  return { ...work, tasks, finished: [...work.finished.filter((f) => f !== before), entry] };
}

/** Gone with its name. Time, stars and Mil already earned stay. */
export const deleteTask = (work, id) => (work.tasks.some((t) => t.id === id) ? { ...work, tasks: work.tasks.filter((t) => t.id !== id) } : work);
export const taskName = (work, id) => work.tasks.find((t) => t.id === id)?.name ?? null;

// ---- the shop ----------------------------------------------------------------------------------------
export function buy(work, item, now = Date.now()) {
  if (!Object.hasOwn(PRICES, item) || owns(work, item) || balance(work) < PRICES[item]) return work;
  return { ...work, bought: [...work.bought, { item, price: PRICES[item], day: today(new Date(now)) }] };
}
/** Put a house you own on show, or null to put it away. */
export const placeHome = (work, item) => (item === null || (HOMES.includes(item) && owns(work, item)) ? { ...work, home: item } : work);

// ---- commands from the menu -----------------------------------------------------------------------------
/** { type: 'focus' | 'task' | 'shop' | 'sky', value: { do, ... } } -> the new record. */
export function workCommand(work, type, value, now = Date.now()) {
  const v = value && typeof value === 'object' ? value : {};
  switch (`${type}/${v.do}`) {
    case 'focus/start': return startFocus(work, v, now);
    case 'focus/rest': return startRest(work, v.minutes, now);
    case 'focus/pause': return pause(work);
    case 'focus/sleep': return pause(work, true);
    case 'focus/resume': return resume(work);
    case 'focus/stop': return stop(work);
    case 'focus/close': return closeSummary(work);
    case 'task/add': return addTask(work, v.name, now);
    case 'task/toggle': return toggleTask(work, v.id, now);
    case 'task/delete': return deleteTask(work, v.id);
    case 'shop/buy': return buy(work, v.item, now);
    case 'shop/home': return placeHome(work, v.item ?? null);
    case 'sky/pick': return v.name === null || (Object.hasOwn(CONSTELLATIONS, v.name) && stars(work) >= CONSTELLATIONS[v.name].points.length) ? { ...work, sky: v.name } : work;
    default: return work;
  }
}
