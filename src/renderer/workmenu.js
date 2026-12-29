// The menu's pages for working together: tabs, the focus timer and tasks, the
// shop and the album. It only shows the record and sends commands; every rule
// (what is earned, what may be bought) is in ../game/focus.js.
import * as F from '../game/focus.js';
import { PRICES, HOMES } from '../game/shop.js';
import { SHAPES, starsNeeded, unlocked, shownShape, starPicture, nextGrowth, grown, GROWTH } from '../game/heavens.js';
import { MIL, STAR, CLOUDS, HOUSES } from '../game/sprites/sky.js';
import { ITEMS, SPRITES } from '../game/sprites/animals.js';
import { spriteSize } from '../game/sprite.js';
import { drawSprite } from './pixels.js';
import { drawAccessory } from './garden.js';
import { drawConstellation, drawHouse } from './sky.js';

const $ = (id) => document.getElementById(id);
const TABS = ['pet', 'work', 'shop', 'album'];
const TAB_KEY = 'dh.tab';
const STARS_SHOWN = 400; // more than anyone earns in a month; keeps the page light

/** An element with plain text: whatever the player typed is never read as HTML. */
function el(tag, { text, cls, ...props } = {}, ...children) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  Object.assign(e, props);
  e.append(...children);
  return e;
}
/** A sprite as a small picture, `scale` CSS pixels per art pixel. */
function icon(sprite, scale) {
  const { w, h } = spriteSize(sprite);
  const c = el('canvas', { cls: 'px', width: w, height: h });
  c.style.width = `${w * scale}px`;
  c.style.height = `${h * scale}px`;
  c.setAttribute('aria-hidden', 'true');
  drawSprite(c.getContext('2d'), sprite, { x: Math.floor(w / 2), y: h, scale: 1 });
  return c;
}
const store = {
  get: () => { try { return sessionStorage.getItem(TAB_KEY); } catch { return null; } },
  set: (v) => { try { sessionStorage.setItem(TAB_KEY, v); } catch { /* storage blocked */ } },
};

export function createWorkPages({ t: strings, cmd, fitScale, state }) {
  const t = strings.work;
  const say = (text, n, v) => text.replace('{n}', n).replace('{v}', v);
  let save = state.save;
  let seenAt = performance.now(); // when `save` arrived, to run the timer in between
  let chosen = null; // the task the next session is for
  let month = null; // null = the newest one
  let star = null; // the star asked about
  const drawn = {}; // part of the page -> what it was drawn from
  /** Redraw a part only when what it shows has changed, so typing and focus are left alone. */
  const when = (part, key, draw) => {
    const k = JSON.stringify(key);
    if (drawn[part] !== k) (drawn[part] = k), draw();
  };

  // ---- tabs ------------------------------------------------------------------------
  const tabIcon = { pet: [ITEMS.heart, 2], work: [CLOUDS.small.day, 1.4], shop: [MIL, 1.4], album: [STAR, 1.6] };
  const tabs = Object.fromEntries(TABS.map((name) => {
    const b = el('button', { type: 'button', id: `tab-${name}` }, icon(...tabIcon[name]), el('span', { text: t.tabs[name] }));
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', `page-${name}`);
    $(`page-${name}`).setAttribute('aria-labelledby', b.id);
    b.addEventListener('click', () => open(name));
    $('tabs').append(b);
    return [name, b];
  }));
  $('tabs').addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key] * (document.documentElement.dir === 'rtl' ? -1 : 1);
    if (!step) return;
    e.preventDefault();
    const now = TABS.findIndex((n) => tabs[n].getAttribute('aria-selected') === 'true');
    const next = TABS[(now + step + TABS.length) % TABS.length];
    open(next);
    tabs[next].focus();
  });
  function open(name) {
    for (const n of TABS) {
      $(`page-${n}`).hidden = n !== name;
      tabs[n].setAttribute('aria-selected', String(n === name));
      tabs[n].tabIndex = n === name ? 0 : -1;
    }
    $('foot').hidden = name !== 'pet';
    store.set(name);
  }

  // ---- fixed text ---------------------------------------------------------------------
  $('workHint').textContent = t.hint;
  $('taskName').placeholder = t.newTask;
  $('taskName').setAttribute('aria-label', t.newTask);
  $('bAdd').textContent = t.add;
  $('tTasks').textContent = t.tasks;
  $('bonusHint').textContent = t.bonusHint;
  $('shopHint').textContent = t.shopHint;
  $('tSky').textContent = t.skyTitle;
  $('tGrowth').textContent = t.gardenTitle;
  for (const [id, title, text] of [['milNote', t.milTitle, t.milNote], ['kiteStory', t.kiteTitle, t.kiteStory]]) {
    $(id).querySelector('summary').textContent = title;
    $(id).querySelector('p').textContent = text;
  }
  for (const [id, sign, label] of [['bPrev', '‹', t.prev], ['bNext', '›', t.next]]) {
    $(id).textContent = sign;
    $(id).title = label;
    $(id).setAttribute('aria-label', label);
  }

  // ---- focus ------------------------------------------------------------------------------
  // What was typed but not added yet becomes the task of the session.
  for (const minutes of Object.keys(F.RESTS).map(Number)) {
    const b = el('button', { type: 'button', cls: 'big', text: say(t.start, minutes) });
    b.addEventListener('click', () => {
      cmd('focus', { do: 'start', minutes, task: chosen, name: $('taskName').value });
      $('taskName').value = '';
      chosen = null;
    });
    $('starts').append(b);
  }
  $('taskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    cmd('task', { do: 'add', name: $('taskName').value });
    $('taskName').value = '';
  });
  // keyboard control of the pet takes the space bar and the arrows: not while typing
  $('taskName').addEventListener('focus', () => state.controlling && cmd('control', false));
  $('bPause').addEventListener('click', () => cmd('focus', { do: save.work.session?.running ? 'pause' : 'resume' }));
  $('bStop').addEventListener('click', () => cmd('focus', { do: 'stop' }));

  function drawTimer() {
    const s = save.work.session;
    if (!s) return;
    const total = s.minutes * 60000;
    const ms = Math.min(total, s.ms + (s.running ? performance.now() - seenAt : 0));
    const left = Math.ceil((total - ms) / 1000);
    $('left').textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
    $('track').querySelector('i').style.width = `${(ms / total) * 100}%`;
  }
  setInterval(drawTimer, 250);

  function drawSession() {
    const { session: s, last } = save.work;
    $('session').hidden = !s;
    $('starter').hidden = !!s;
    if (s) {
      $('phase').textContent = !s.running ? t.paused : s.kind === 'rest' ? t.resting : t.focusing;
      $('linked').textContent = s.kind === 'focus' ? F.taskName(save.work, s.task) ?? t.noTask : '';
      $('track').classList.toggle('rest', s.kind === 'rest');
      $('away').textContent = t.awayNote;
      $('away').hidden = s.running || !s.away;
      $('bPause').textContent = s.running ? t.pause : t.resume;
      $('bStop').textContent = s.kind === 'rest' ? t.stopRest : t.stop;
    }
    const box = $('summary');
    box.hidden = !last;
    if (!last) return box.replaceChildren();
    const { work } = save;
    const task = work.tasks.find((x) => x.id === last.task);
    // the dearest thing now within reach that is not owned yet
    const reach = Object.keys(PRICES).filter((i) => !F.owns(work, i) && PRICES[i] <= F.balance(work)).sort((a, b) => PRICES[b] - PRICES[a])[0];
    const buttons = el('div', { cls: 'row' });
    const add = (text, onclick) => buttons.append(el('button', { type: 'button', text, onclick }));
    if (task && !task.done) add(say(t.finishTask, task.name), () => cmd('task', { do: 'toggle', id: task.id }));
    if (last.rest && !s) add(say(t.rest, last.rest), () => cmd('focus', { do: 'rest', minutes: last.rest }));
    if (reach) add(t.toShop, () => open('shop'));
    add(t.close, () => cmd('focus', { do: 'close' }));
    box.replaceChildren(
      el('p', { cls: 'gain', text: `${say(t.focused, last.minutes)} ${say(t.gain, last.blocks * F.BLOCK_MIL, last.blocks)}` }),
      ...(reach ? [el('p', { cls: 'quiet', text: say(t.afford, t.items[reach]) })] : []),
      buttons,
    );
  }

  function drawTasks() {
    const { tasks, session } = save.work;
    if (!tasks.some((x) => x.id === chosen && !x.done)) chosen = null;
    const row = (task) => {
      const tick = el('input', { type: 'checkbox', checked: task.done, title: t.done, onchange: () => cmd('task', { do: 'toggle', id: task.id }) });
      tick.setAttribute('aria-label', `${t.done}: ${task.name}`);
      const name = el('span', { cls: 'name' }, el('bdi', { text: task.name })); // keeps its own direction in an RTL menu
      const li = el('li', { cls: task.done ? 'finished' : '' }, tick, name);
      if (!task.done) {
        const on = session ? session.task === task.id : chosen === task.id;
        const pick = el('button', { type: 'button', cls: `small${on ? ' on' : ''}`, text: t.link, disabled: !!session });
        pick.setAttribute('aria-pressed', String(on));
        pick.addEventListener('click', () => ((chosen = on ? null : task.id), (drawn.tasks = null), drawTasks()));
        li.append(pick);
      }
      const remove = el('button', { type: 'button', cls: 'small', text: t.delete, onclick: () => cmd('task', { do: 'delete', id: task.id }) });
      remove.setAttribute('aria-label', `${t.delete}: ${task.name}`);
      li.append(remove);
      return li;
    };
    const top = $('tasks').scrollTop;
    const done = tasks.filter((x) => x.done).slice(-100).reverse();
    $('tasks').replaceChildren(...tasks.filter((x) => !x.done).map(row), ...(done.length ? [el('li', { cls: 'quiet', text: t.finishedTasks })] : []), ...done.map(row));
    $('tasks').scrollTop = top;
  }

  // ---- the shop -------------------------------------------------------------------------------
  const goods = Object.fromEntries(Object.keys(PRICES).map((item) => {
    const pic = el('canvas', { cls: 'pic', width: 300, height: 192 });
    const b = el('button', { type: 'button' });
    b.addEventListener('click', () => {
      if (!F.owns(save.work, item)) return cmd('shop', { do: 'buy', item });
      if (HOMES.includes(item)) return cmd('shop', { do: 'home', item: save.work.home === item ? null : item });
      cmd('accessory', save.accessories[save.active] === item ? 'none' : item);
    });
    const price = el('span', { cls: 'price' }, icon(MIL, 1.4), el('span', { text: PRICES[item] }));
    const card = el('div', { cls: 'good' }, pic, el('span', { cls: 'n', text: t.items[item] }), price, b);
    $('goods').append(card);
    return [item, { card, pic, price, b }];
  }));

  /** Each thing as it will look: worn by the pet on screen, or standing on the grass. */
  function paintGood(item) {
    const { pic } = goods[item];
    const ctx = pic.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, pic.width, pic.height);
    if (HOMES.includes(item)) {
      const { w } = spriteSize(HOUSES[item]);
      const tree = item === 'olivehouse' ? 33 : 0; // its olive tree makes the picture wider
      drawHouse(ctx, item, { x: pic.width / 2 + tree * 1.5, y: pic.height - 12, scale: w > 40 ? 3 : 5 });
      ctx.fillStyle = '#83a65a';
      ctx.fillRect(0, pic.height - 14, pic.width, 14);
      return;
    }
    const kind = save.active;
    const sprite = SPRITES[kind];
    const { h } = spriteSize(sprite);
    const scale = fitScale(pic, sprite, 34); // room for a hat
    const place = { x: pic.width / 2, y: pic.height - Math.round((pic.height - h * scale) / 3), scale };
    drawSprite(ctx, sprite, place);
    drawAccessory(ctx, kind, item, { ...place, sprite, frame: 'base', legless: false, flip: false });
  }

  function drawShop() {
    const money = F.balance(save.work);
    for (const [item, { card, price, b }] of Object.entries(goods)) {
      const mine = F.owns(save.work, item);
      const home = HOMES.includes(item);
      const on = mine && (home ? save.work.home === item : save.accessories[save.active] === item);
      const short = PRICES[item] - money;
      price.style.visibility = mine ? 'hidden' : '';
      card.classList.toggle('on', on);
      b.disabled = !mine && short > 0;
      b.textContent = !mine ? (short > 0 ? say(t.missing, short) : t.buy) : home ? (on ? t.putAway : t.place) : on ? t.takeOff : t.wear;
      b.setAttribute('aria-label', `${b.textContent}: ${t.items[item]}`);
    }
    $('milNote').hidden = F.earned(save.work) === 0;
  }

  // ---- the album ---------------------------------------------------------------------------------
  const dateText = (date, opts) => new Intl.DateTimeFormat(strings.code, opts).format(date);
  const lasting = (min) => [Math.floor(min / 60) && `${Math.floor(min / 60)} ${t.hours}`, (min % 60 || !min) && `${min % 60} ${t.minutes}`].filter(Boolean).join(' ');
  const step = (by) => {
    const all = F.months(save.work);
    const i = month ? all.indexOf(month) : all.length - 1;
    month = all[Math.max(0, Math.min(all.length - 1, i + by))];
    star = null;
    drawAlbum();
  };
  $('bPrev').addEventListener('click', () => step(-1));
  $('bNext').addEventListener('click', () => step(1));

  function drawStarInfo() {
    const b = save.work.blocks.find((x) => `${x.s}/${x.n}` === star);
    for (const e of $('stars').children) e.setAttribute('aria-pressed', String(!!b && e.dataset.star === star));
    if (!b) return void ($('starInfo').textContent = $('stars').children.length ? t.pickStar : t.noStars);
    const name = F.taskName(save.work, b.task);
    $('starInfo').textContent = [dateText(new Date(b.at), { dateStyle: 'long', timeStyle: 'short' }), name].filter(Boolean).join(' · ');
  }

  function drawAlbum() {
    const all = F.months(save.work);
    const shown = all.includes(month) ? month : all[all.length - 1];
    const i = all.indexOf(shown);
    const [y, m] = shown.split('-').map(Number);
    $('month').textContent = dateText(new Date(y, m - 1, 1), { month: 'long', year: 'numeric' });
    $('bPrev').disabled = i === 0;
    $('bNext').disabled = i === all.length - 1;
    const sum = F.monthTotals(save.work, shown);
    $('totals').replaceChildren(...[[lasting(sum.minutes), t.focusTime], [sum.stars, t.stars], [sum.mil, t.mil], [sum.tasks, t.tasksDone]]
      .map(([value, label]) => el('div', {}, el('b', { text: value }), label)));
    $('stars').replaceChildren(...sum.blocks.slice(-STARS_SHOWN).map((b) => {
      const id = `${b.s}/${b.n}`;
      const e = el('button', { type: 'button' }, icon(STAR, 2));
      e.dataset.star = id;
      e.setAttribute('aria-label', dateText(new Date(b.at), { day: 'numeric', month: 'long' }));
      e.addEventListener('click', () => ((star = star === id ? null : id), drawStarInfo()));
      return e;
    }));
    drawStarInfo();
  }

  const shapes = Object.fromEntries(SHAPES.map((name) => {
    const pic = el('canvas', { width: 146, height: 84 });
    const count = el('span');
    const b = el('button', { type: 'button', onclick: () => cmd('sky', { do: 'pick', name: save.work.sky === name ? null : name }) });
    $('shapes').append(el('div', { cls: 'shape' }, pic, el('span', { text: t.shapes[name] }), count, b));
    return [name, { pic, count, b }];
  }));
  function drawShapes() {
    const n = F.stars(save.work);
    const up = shownShape(n, save.work.sky);
    for (const [name, { pic, count, b }] of Object.entries(shapes)) {
      const ctx = pic.getContext('2d');
      ctx.clearRect(0, 0, pic.width, pic.height);
      const { w, h } = starPicture(name, n);
      const k = Math.min(1.5, (pic.width - 14) / w, (pic.height - 12) / h);
      drawConstellation(ctx, name, n, { x: Math.round((pic.width - w * k) / 2), y: Math.round((pic.height - h * k) / 2), step: k, rest: true });
      count.textContent = `${Math.min(n, starsNeeded(name))} / ${starsNeeded(name)}`;
      b.disabled = !unlocked(name, n);
      b.textContent = name === up ? t.shown : t.show;
      b.classList.toggle('on', name === up);
      b.setAttribute('aria-label', `${t.shapes[name]}: ${b.textContent}`);
    }
  }
  function drawGrowth() {
    const minutes = F.focusMinutes(save.work);
    const next = nextGrowth(minutes);
    $('growth').hidden = save.theme !== 'gaza';
    $('nextGrowth').textContent = next ? say(t.nextGrowth, GROWTH[next] / 60) : t.grownAll;
    $('kiteStory').hidden = !grown(minutes).includes('kite');
  }

  // ---- all of it ------------------------------------------------------------------------------------
  function render(s) {
    state = s;
    save = s.save;
    seenAt = performance.now();
    const { work, active, accessories, theme } = save;
    const n = F.stars(work);
    const money = F.balance(work);
    when('purse', [money, n], () => {
      $('purseMil').replaceChildren(icon(MIL, 2), `${money} ${t.coin}`);
      $('purseStars').replaceChildren(icon(STAR, 2), String(n));
      $('purseMil').title = t.balance;
      $('purseStars').title = t.stars;
    });
    when('session', [{ ...work.session, ms: 0 }, work.last, work.tasks, money], drawSession);
    drawTimer();
    when('tasks', [work.tasks, work.session?.id], drawTasks);
    when('goods', active, () => Object.keys(PRICES).forEach(paintGood));
    when('shop', [money, work.bought, work.home, accessories[active], active], drawShop);
    when('album', [n, work.finished, work.tasks, F.months(work)], drawAlbum);
    when('shapes', [n, work.sky], drawShapes);
    when('growth', [n, theme], drawGrowth);
  }

  const wanted = store.get();
  open(state.save.work.session || state.save.work.last ? 'work' : TABS.includes(wanted) ? wanted : 'pet');
  return { render };
}
