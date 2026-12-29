import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../src/game/focus.js';
import { PRICES, SHOP_ACCESSORIES, HOMES } from '../src/game/shop.js';
import { SHAPES, starsNeeded, unlocked, shownShape, starPicture, grown, nextGrowth, CONSTELLATIONS } from '../src/game/heavens.js';
import { newSave, normalize, catchUp } from '../src/game/save.js';
import { accessoryAllowed, ACCESSORIES } from '../src/game/garden.js';

const MIN = 60000;
const at = (s) => new Date(s).getTime(); // local time
const NOON = at('2026-12-10T12:00');

/** Run the clock second by second, the way the app does. */
function run(work, minutes, from) {
  const events = [];
  for (let s = 1; s <= minutes * 60; s++) {
    const r = F.advance(work, 1000, from + s * 1000);
    work = r.work;
    events.push(...r.events);
  }
  return { work, events, now: from + minutes * MIN };
}
const focus = (work, minutes, now, extra = {}) => run(F.startFocus(work, { minutes, ...extra }, now), minutes, now);
const withBlocks = (n, day = '2026-12-10') => ({ ...F.newWork(), blocks: [...Array(n)].map((_, i) => ({ s: `s${i}`, n: 1, at: NOON + i, day, task: null })) });

test('the first 25 minutes: 25 Mil, 1 star, +10 for the task, a hat, 10 Mil left after a restart', () => {
  let { work, events, now } = focus(F.newWork(), 25, NOON, { name: '  İstatistik   finaline hazırlan ' });
  assert.deepEqual(events.map((e) => e.type), ['block', 'done']);
  assert.equal(F.balance(work), 25);
  assert.equal(F.stars(work), 1);
  assert.deepEqual(work.last, { minutes: 25, blocks: 1, rest: 5, task: work.tasks[0].id });
  assert.equal(work.tasks[0].name, 'İstatistik finaline hazırlan');
  assert.equal(work.tasks[0].done, false, 'the end of a session does not finish the task');
  work = F.toggleTask(work, work.tasks[0].id, now);
  assert.equal(F.balance(work), 35);
  work = F.buy(work, 'strawhat', now);
  const save = { ...newSave(now), work, accessories: { cat: 'strawhat' } };
  const back = catchUp(normalize(JSON.parse(JSON.stringify(save)), now), now + 8 * 60 * MIN);
  assert.equal(F.balance(back.work), 10);
  assert.equal(F.stars(back.work), 1);
  assert.deepEqual(back.work.bought.map((b) => b.item), ['strawhat']);
  assert.equal(back.accessories.cat, 'strawhat');
});

test('50 minutes give exactly 50 Mil and 2 stars; stopping at 32 leaves 25 and 1', () => {
  const full = focus(F.newWork(), 50, NOON);
  assert.deepEqual(full.events.map((e) => e.type), ['block', 'block', 'done']);
  assert.equal(F.balance(full.work), 50);
  assert.equal(F.stars(full.work), 2);
  assert.equal(full.work.last.rest, 10);
  const early = F.stop(run(F.startFocus(F.newWork(), { minutes: 50 }, NOON), 32, NOON).work);
  assert.equal(F.balance(early), 25);
  assert.equal(F.stars(early), 1);
  assert.equal(early.last.minutes, 32);
  const short = F.stop(run(F.startFocus(F.newWork(), { minutes: 25 }, NOON), 24, NOON).work);
  assert.equal(F.earned(short), 0);
  assert.equal(short.last, null);
});

test('one session at a time, only the offered lengths', () => {
  const w = F.startFocus(F.newWork(), { minutes: 25 }, NOON);
  assert.equal(F.startFocus(w, { minutes: 50 }, NOON), w);
  assert.equal(F.startRest(w, 5, NOON), w);
  assert.equal(F.startFocus(F.newWork(), { minutes: 1 }, NOON).session, null);
});

test('pausing, breaks and repeated events earn nothing', () => {
  let { work, now } = run(F.startFocus(F.newWork(), { minutes: 25 }, NOON), 24, NOON);
  work = F.pause(work);
  ({ work, now } = run(work, 60, now));
  assert.equal(F.earned(work), 0);
  assert.equal(work.session.ms, 24 * MIN);
  ({ work, now } = run(F.resume(work), 1, now));
  assert.equal(F.earned(work), 25);
  const rest = run(F.startRest(work, 5, now), 5, now);
  assert.deepEqual(rest.events.map((e) => e.type), ['rest-over']);
  assert.equal(F.earned(rest.work), 25);
  assert.equal(rest.work.session, null);
  // the same block again, by hand and from a damaged file
  const s = { id: work.blocks[0].s, task: null };
  assert.equal(F.recordBlock(work, s, 1, now), work);
  assert.equal(F.earned(F.normalizeWork({ ...work, blocks: [...work.blocks, ...work.blocks] })), 25);
  assert.deepEqual(F.advance(work, 60 * MIN, now).events, []);
});

test('the stopwatch: late timers count, sleep and clock changes do not', () => {
  const look = F.createStopwatch();
  assert.deepEqual(look(0, 0), { ms: 0, gap: false });
  assert.deepEqual(look(60000, 60000), { ms: 60000, gap: false }, 'a throttled timer');
  assert.deepEqual(look(60000 + 3600000, 61000), { ms: 0, gap: true }, 'slept, the counter stood still');
  assert.deepEqual(look(60000 + 7200000, 61000 + 3600000), { ms: 0, gap: true }, 'slept, the counter went on');
  assert.deepEqual(look(0, 61000 + 3601000), { ms: 1000, gap: false }, 'clock set back');
});

test('closing the app: the session comes back paused, and the time away is not work', () => {
  const { work, now } = run(F.startFocus(F.newWork(), { minutes: 25 }, NOON), 10, NOON);
  const back = catchUp(normalize({ ...newSave(now), work }, now), now + 5 * 60 * MIN);
  assert.equal(back.work.session.running, false);
  assert.equal(back.work.session.away, true);
  assert.equal(back.work.session.ms, 10 * MIN);
  assert.equal(F.earned(back.work), 0);
  assert.equal(normalize({ ...newSave(now), work }, now).work.session.running, true, 'an ordinary save does not pause it');
});

test('task bonus: needs a block, once per task, once per day', () => {
  let w = F.addTask(F.newWork(), 'No focus', NOON);
  w = F.toggleTask(w, w.tasks[0].id, NOON);
  assert.equal(F.earned(w), 0);
  let r = focus(w, 25, NOON, { name: 'One' });
  r = focus(r.work, 25, r.now, { name: 'Two' });
  const [, one, two] = r.work.tasks.map((t) => t.id);
  w = F.toggleTask(r.work, one, r.now);
  assert.equal(F.earned(w), 60);
  w = F.toggleTask(w, two, r.now);
  assert.equal(F.earned(w), 60, 'the second task of the day');
  const tomorrow = r.now + 24 * 60 * MIN;
  w = F.toggleTask(F.toggleTask(w, one, r.now), one, tomorrow);
  assert.equal(F.earned(w), 60, 'the same task on another day');
  w = F.toggleTask(F.toggleTask(w, two, tomorrow), two, tomorrow);
  assert.equal(F.earned(w), 70, 'a task that never had its bonus');
  assert.equal(F.earned(F.normalizeWork(JSON.parse(JSON.stringify(w)))), 70);
});

test('a linked task stays linked; deleting it forgets the name and keeps the rest', () => {
  let { work, now } = focus(F.newWork(), 25, NOON, { name: 'Secret' });
  const id = work.tasks[0].id;
  work = F.deleteTask(F.toggleTask(work, id, now), id);
  assert.ok(!JSON.stringify(work).includes('Secret'));
  assert.equal(F.earned(work), 35);
  assert.equal(F.stars(work), 1);
  assert.equal(F.monthTotals(work, '2026-12').tasks, 1);
  assert.equal(F.taskName(work, id), null);
});

test('task names are plain, short text and the list is limited', () => {
  assert.equal(F.addTask(F.newWork(), '   ').tasks.length, 0);
  assert.equal(F.addTask(F.newWork(), 'x'.repeat(500)).tasks[0].name.length, F.NAME_MAX);
  let w = F.newWork();
  for (let i = 0; i < 80; i++) w = F.addTask(w, `t${i}`);
  assert.equal(w.tasks.length, F.OPEN_TASKS_MAX);
});

test('shop: too little, twice, and other animals', () => {
  let w = withBlocks(1);
  assert.equal(F.buy(w, 'glasses'), w, 'not enough');
  assert.equal(F.buy(w, 'toString'), w);
  w = F.buy(F.buy(w, 'strawhat', NOON), 'strawhat', NOON); // a double click
  assert.equal(F.balance(w), 0);
  assert.equal(w.bought.length, 1);
  assert.equal(F.monthTotals(w, '2026-12').mil, 25, 'spending does not change what was earned');
  assert.equal(F.stars(w), 1);
  const save = normalize({ ...newSave(), work: w, active: 'horse', accessories: { cat: 'strawhat', horse: 'sunglasses' } });
  assert.deepEqual(save.accessories, { cat: 'strawhat' }, 'only what is owned is worn');
  assert.equal(F.balance(save.work), 0);
});

test('prices: 450 for accessories, 725 for houses; the free ones stay free', () => {
  const sum = (items) => items.reduce((s, i) => s + PRICES[i], 0);
  assert.equal(sum(SHOP_ACCESSORIES), 450);
  assert.equal(sum(HOMES), 725);
  for (const a of ACCESSORIES) assert.ok(!(a in PRICES) && (a === 'crown' || accessoryAllowed(a, 1)), a);
  assert.equal(accessoryAllowed('crown', 4), false);
  assert.equal(accessoryAllowed('keffiyeh2', 5), false);
  assert.equal(accessoryAllowed('keffiyeh2', 1, ['keffiyeh2']), true);
});

test('houses: only your own, one at a time', () => {
  let w = withBlocks(9);
  assert.equal(F.placeHome(w, 'hut').home, null);
  w = F.placeHome(F.buy(w, 'hut'), 'hut');
  assert.equal(w.home, 'hut');
  assert.equal(F.placeHome(w, null).home, null);
  assert.equal(F.normalizeWork({ ...w, bought: [] }).home, null);
});

test('over midnight at the end of a month each star goes to its own month', () => {
  const { work } = focus(F.newWork(), 50, at('2026-11-30T23:30'));
  assert.deepEqual(work.blocks.map((b) => b.day), ['2026-11-30', '2026-12-01']);
  // the same if the clock was only looked at once, at the very end
  const late = F.advance(F.startFocus(F.newWork(), { minutes: 50 }, 0), 51 * MIN, at('2026-12-01T00:21')).work;
  assert.deepEqual(late.blocks.map((b) => b.day), ['2026-11-30', '2026-12-01']);
  assert.equal(F.monthTotals(work, '2026-11').stars, 1);
  assert.equal(F.monthTotals(work, '2026-12').minutes, 25);
  assert.equal(F.stars(work), 2);
  assert.equal(F.balance(work), 50);
  assert.deepEqual(F.months(work, new Date('2027-01-05T10:00')), ['2026-11', '2026-12', '2027-01']);
});

test('constellations open at 5, 10, 20 and 40 stars and the record goes on', () => {
  assert.deepEqual(SHAPES.map(starsNeeded), [5, 10, 20, 40]);
  for (const name of SHAPES) {
    const n = starsNeeded(name);
    assert.ok(!unlocked(name, n - 1) && unlocked(name, n), name);
    assert.equal(new Set(CONSTELLATIONS[name].points.map(String)).size, n, `${name}: every star has its own place`);
    for (const line of CONSTELLATIONS[name].lines) for (const i of line) assert.ok(i < n + (CONSTELLATIONS[name].bends?.length ?? 0), name);
  }
  assert.equal(shownShape(0), 'heart');
  assert.equal(shownShape(5), 'paw');
  assert.equal(shownShape(12, 'heart'), 'heart');
  assert.equal(shownShape(12, 'olive'), 'dove', 'not open yet');
  const { work } = focus(withBlocks(40), 25, NOON);
  assert.equal(F.stars(work), 41);
  assert.equal(F.workCommand(work, 'sky', { do: 'pick', name: 'dove' }).sky, 'dove');
  assert.equal(F.workCommand(withBlocks(5), 'sky', { do: 'pick', name: 'dove' }).sky, null);
});

test('1000 stars draw no more than one shape', () => {
  const w = F.normalizeWork(withBlocks(1000));
  assert.equal(F.stars(w), 1000);
  const pic = starPicture(shownShape(F.stars(w)), F.stars(w));
  assert.equal(pic.points.length, 40);
  assert.ok(pic.lines.length <= 60);
});

test('the garden: poppies with the 3rd block, the kite with the 12th', () => {
  const after = (n) => grown(F.focusMinutes(withBlocks(n)));
  assert.deepEqual(after(2), []);
  assert.deepEqual(after(3), ['poppies']);
  assert.ok(!after(11).includes('kite') && after(12).includes('kite'));
  assert.deepEqual(after(48), ['poppies', 'tree', 'kite', 'jasmine', 'fruit']);
  assert.equal(nextGrowth(0), 'poppies');
  assert.equal(nextGrowth(1200), null);
});

test('an older save opens with everything it had, and no focus time', () => {
  const old = newSave(NOON);
  delete old.work;
  Object.assign(old, { active: 'duck', mode: 'water', theme: 'gaza', lang: 'ar', tutorial: 5, accessories: { duck: 'keffiyeh', cat: 'crown' } });
  old.pets.duck = { hunger: 50, happiness: 60, bond: 712 };
  const now = normalize(JSON.parse(JSON.stringify(old)), NOON);
  assert.deepEqual(now.work, F.newWork());
  delete now.work;
  assert.deepEqual(now, old);
});

test('a damaged record never crashes the app', () => {
  const junk = [null, 3, 'x', {}, [], { id: '__proto__' }, { id: 5, name: {} }];
  for (const v of [null, 1, 'a', [], { tasks: junk, blocks: junk, finished: junk, bought: junk, session: junk, last: 7, sky: 'constructor', home: 'cat' }]) {
    const w = F.normalizeWork(v);
    assert.equal(F.balance(w), 0);
    assert.equal(w.session, null);
    assert.equal(w.sky, null);
  }
  for (const v of [undefined, null, 3, { do: 'x' }, { do: 'start' }]) for (const t of ['focus', 'task', 'shop', 'sky']) assert.ok(F.workCommand(F.newWork(), t, v));
});
