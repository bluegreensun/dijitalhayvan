// The menu window: the pet on screen, care buttons, the animal picker and settings.
import { SPRITES } from '../game/sprites/animals.js';
import { ANIMALS, ANIMAL_ORDER, canChangeMode } from '../game/animals.js';
import { spriteSize, spriteScale, animFrame, inkBox } from '../game/sprite.js';
import { LANGS } from '../game/i18n.js';
import { bondLevel, bondProgress, BOND_LEVELS } from '../game/bond.js';
import { drawSprite } from './pixels.js';
import { ACCESSORIES, accessoryAllowed, CROWN_LEVEL } from '../game/garden.js';
import { TREES, FLOWERS, DOVES, FLAG_FRAMES } from '../game/sprites/garden.js';
import { createWorkPages } from './workmenu.js';
import { drawAccessory, drawTatreezBand, GAZA_GRASS } from './garden.js';

const api = window.pets;
const $ = (id) => document.getElementById(id);
const cmd = (type, value) => api.send('menu:cmd', { type, value });

let state = await api.invoke('menu:get');
const t = state.strings;

/**
 * The portrait canvases have 2 canvas pixels per CSS pixel, so the bigger,
 * detailed sprites can also be shown at 1.5x; the others stay at whole sizes.
 */
function fitScale(canvas, sprite, pad) {
  const { w, h } = spriteSize(sprite);
  const most = Math.max(1, Math.floor(Math.min((canvas.width - pad) / w, (canvas.height - pad) / h)));
  return sprite.anims ? most : Math.max(2, most - (most % 2));
}

/** Draw a sprite as big as fits in the canvas, bottom-centred. */
function paint(canvas, kind) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const { h } = spriteSize(SPRITES[kind]);
  const scale = fitScale(canvas, SPRITES[kind], SPRITES[kind].anims ? 6 : 12);
  drawSprite(ctx, SPRITES[kind], { x: canvas.width / 2, y: canvas.height - Math.round((canvas.height - h * scale) / 2), scale });
}

/** How long an animal is on the desktop, in screen pixels. */
const lengthOf = (kind) => {
  const box = inkBox(SPRITES[kind]);
  return Math.max(box.w, box.h) * spriteScale(SPRITES[kind], 3);
};
const LONGEST = Math.max(...ANIMAL_ORDER.map(lengthOf));

/**
 * The animals side by side, in proportion: the horse fills its card and the
 * others are smaller, but only by the square root, so the bee can still be seen.
 */
function paintCard(canvas, kind) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const box = inkBox(SPRITES[kind]);
  const { w, h } = spriteSize(SPRITES[kind]);
  const scale = ((canvas.width * 0.96) / Math.max(box.w, box.h)) * Math.sqrt(lengthOf(kind) / LONGEST);
  // all standing on one line, centred on what is drawn (frames have empty margins)
  const x = canvas.width / 2 + (w / 2 - box.x - box.w / 2) * scale;
  const y = canvas.height * 0.92 + (h - box.y - box.h) * scale;
  drawSprite(ctx, SPRITES[kind], { x, y, scale });
}

const hearts = (points) => {
  const level = bondLevel(points);
  return '♥'.repeat(level) + '♡'.repeat(BOND_LEVELS.length - level);
};

function setBar(el, value) {
  el.querySelector('i').style.width = `${Math.round(value)}%`;
  if (!el.classList.contains('happy')) el.classList.toggle('low', value < 25);
}

// ---- static text ------------------------------------------------------------
document.title = t.menuTitle;
document.documentElement.dir = t.dir || 'ltr';
$('lHunger').textContent = t.hunger;
$('lHappy').textContent = t.happiness;
$('lBond').textContent = t.bond;
$('heroBond').title = t.bondHint;
$('tActions').textContent = t.actionsTitle;
$('tPick').textContent = t.pickTitle;
$('pickHint').textContent = t.pickHint;
$('tSettings').textContent = t.settingsTitle;
$('followHint').textContent = t.followHint;
$('bFeed').textContent = `🍖 ${t.feedFavorite}`;
$('bPlain').textContent = `🥣 ${t.feedPlain}`;
$('bTreat').textContent = `🍪 ${t.treat}`;
$('bBall').textContent = `⚽ ${t.ball}`;
$('bFollow').textContent = `🧶 ${t.follow}`;
$('bRun').textContent = `🏃 ${t.run}`;
$('bFly').textContent = `🪽 ${t.fly}`;
$('bSwim').textContent = `🌊 ${t.swim}`;
$('bControl').textContent = `⌨️ ${t.control}`;
$('bControl').title = state.controlShortcut.replace('CommandOrControl', '⌘/Ctrl');
$('lGround').textContent = t.ground;
$('lLang').textContent = t.language;
$('bSound').textContent = `🔊 ${t.sound}`;
$('bLogin').textContent = t.openAtLogin;
$('bTutorial').textContent = `💡 ${t.showTutorial}`;
$('bQuit').textContent = t.quit;

for (const b of document.querySelectorAll('[data-cmd]')) b.addEventListener('click', () => cmd(b.dataset.cmd));
$('bPlain').addEventListener('click', () => cmd('feed', 'plain'));
$('bTreat').addEventListener('click', () => cmd('feed', 'treat'));
$('bBall').addEventListener('click', () => cmd('ball'));
$('bFollow').addEventListener('click', () => cmd('follow', !state.following));
$('bControl').addEventListener('click', () => cmd('control', !state.controlling));
$('bUpdate').addEventListener('click', () => cmd('update'));
$('bSound').addEventListener('click', () => cmd('sound', !state.save.sound));
$('bLogin').addEventListener('click', () => cmd('login', !state.login));
$('bTutorial').addEventListener('click', () => (cmd('tutorial'), window.close()));
$('bQuit').addEventListener('click', () => cmd('quit'));

function segmented(el, options, onPick) {
  const buttons = options.map(([value, label]) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.dataset.value = String(value);
    b.addEventListener('click', () => onPick(value));
    el.appendChild(b);
    return b;
  });
  return (current, enabled = true) =>
    buttons.forEach((b) => {
      b.classList.toggle('on', b.dataset.value === String(current));
      b.disabled = !enabled;
    });
}
const groundSeg = segmented($('ground'), [['grass', `🌱 ${t.grass}`], ['water', `💧 ${t.water}`]], (m) => cmd('mode', m));
for (const [code, name] of [['', t.system], ...LANGS]) $('lang').add(new Option(name, code));
$('lang').addEventListener('change', (e) => cmd('lang', e.target.value || null));
const langSeg = (lang) => ($('lang').value = lang || '');

// ---- animal picker ------------------------------------------------------------
const cards = {};
for (const kind of ANIMAL_ORDER) {
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `<canvas width="432" height="360"></canvas><span class="n">${t.names[kind]}</span>
    <span class="hearts"></span><div class="bar"><i></i></div><div class="bar happy"><i></i></div>`;
  paintCard(card.querySelector('canvas'), kind);
  card.addEventListener('click', () => api.send('menu:select', kind));
  $('grid').appendChild(card);
  cards[kind] = card;
}

// ---- theme: animated previews, garden options, accessories -----------------------------
$('tTheme').textContent = t.themeTitle;
$('themeHint').textContent = t.themeHint;
$('nOriginal').textContent = t.themeOriginal;
$('nGaza').textContent = `🫒 ${t.themeGaza}`;
$('tAccessory').textContent = t.accessoryTitle;
$('bFlag').textContent = `🇵🇸 ${t.gardenFlag}`;
$('bAmbient').textContent = `🕊️ ${t.gardenAmbient}`;
$('bDecor').textContent = `🌿 ${t.gardenDecor}`;
$('thOriginal').addEventListener('click', () => cmd('theme', 'original'));
$('thGaza').addEventListener('click', () => cmd('theme', 'gaza'));
for (const [id, key] of [['bFlag', 'flag'], ['bAmbient', 'ambient'], ['bDecor', 'decor']]) {
  $(id).addEventListener('click', () => cmd('garden', { key, on: !state.save.garden[key] }));
}

const still = matchMedia('(prefers-reduced-motion: reduce)');
/** A tiny moving picture of each theme with the pet on screen. */
function drawPreview(canvas, theme, time) {
  const w = (canvas.width = Math.round(canvas.clientWidth) || canvas.width);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, canvas.height);
  const S = 2;
  const ground = canvas.height - 10;
  const kind = state.save.active;
  const sprite = SPRITES[kind];
  const gaza = theme === 'gaza';
  if (gaza) {
    ctx.fillStyle = '#eaf1f4';
    ctx.fillRect(0, 0, w, ground);
    drawSprite(ctx, TREES.oliveC, { x: 34, y: ground + 2, scale: S, frame: Math.sin(time * 0.8) > 0.5 ? 'sway' : 'base' });
    for (const [x, f] of [[62, 'poppy'], [76, 'poppyHalf'], [14, 'poppy'], [w - 20, 'jasmine'], [w - 82, 'poppy']]) {
      drawSprite(ctx, FLOWERS[f], { x, y: ground + 1, scale: S, frame: Math.sin(time * 1.4 + x) > 0.4 ? 'sway' : 'base' });
    }
    drawSprite(ctx, FLAG_FRAMES[Math.floor(time * 5) % 4], { x: w - 50, y: ground + 2, scale: S });
    const dx = 96 + ((time * 8) % 40);
    drawSprite(ctx, DOVES[Math.floor(time * 4) % 2 ? 'walk' : 'stand'], { x: dx, y: ground + 1, scale: S });
  }
  const g = gaza ? GAZA_GRASS.summer : { top: '#6cc35f', body: '#4fa846' };
  ctx.fillStyle = g.body;
  ctx.fillRect(0, ground + 2, w, canvas.height);
  ctx.fillStyle = g.top;
  ctx.fillRect(0, ground, w, 2);
  if (gaza) {
    drawTatreezBand(ctx, 0, canvas.height - 5, w, 1);
  }
  const px = w * 0.55 + Math.sin(time * 0.5) * w * 0.12;
  const flip = Math.cos(time * 0.5) < 0;
  const frame = animFrame(sprite, sprite.anims?.walk ? 'walk' : sprite.anims?.swim ? 'swim' : 'fly', time) || (Math.floor(time / 0.16) % 2 && sprite.step ? 'step' : 'base');
  const scale = sprite.anims ? 1 : 2;
  const y = ground + 2;
  drawSprite(ctx, sprite, { x: px, y, scale, frame, flip });
  const acc = state.save.accessories?.[kind];
  if (acc && accessoryAllowed(acc, bondLevel(state.save.pets[kind].bond), state.save.work.bought.map((b) => b.item))) drawAccessory(ctx, kind, acc, { sprite, frame, legless: false, flip, x: px, y, scale });
}

const accCards = {};
for (const acc of ACCESSORIES) {
  const card = document.createElement('div');
  card.className = 'acc';
  card.innerHTML = '<canvas width="152" height="112"></canvas><span></span>';
  card.querySelector('span').textContent = t.accessories[acc];
  card.addEventListener('click', () => !card.classList.contains('locked') && cmd('accessory', acc));
  $('accs').appendChild(card);
  accCards[acc] = card;
}
function paintAccessories(kind, level) {
  for (const acc of ACCESSORIES) {
    const card = accCards[acc];
    const canvas = card.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const sprite = SPRITES[kind];
    const { h } = spriteSize(sprite);
    const scale = fitScale(canvas, sprite, sprite.anims ? 4 : 8);
    const x = canvas.width / 2;
    const y = canvas.height - Math.round((canvas.height - h * scale) / 2);
    drawSprite(ctx, sprite, { x, y, scale });
    drawAccessory(ctx, kind, acc, { sprite, frame: 'base', legless: false, flip: false, x, y, scale });
    const locked = !accessoryAllowed(acc, level);
    card.classList.toggle('locked', locked);
    card.title = locked ? t.crownLocked : t.accessories[acc];
    card.classList.toggle('active', (state.save.accessories?.[kind] || 'none') === acc);
  }
}
void CROWN_LEVEL;

function animatePreviews() {
  const time = performance.now() / 1000;
  drawPreview($('thOriginal').querySelector('canvas'), 'original', still.matches ? 0 : time);
  drawPreview($('thGaza').querySelector('canvas'), 'gaza', still.matches ? 0 : time);
}
setInterval(animatePreviews, 100);

const tatreezTop = $('tatreezTop');
function paintTatreezTop() {
  tatreezTop.width = Math.round(tatreezTop.clientWidth) || 760;
  const ctx = tatreezTop.getContext('2d');
  ctx.fillStyle = '#faf6ec';
  ctx.fillRect(0, 0, tatreezTop.width, tatreezTop.height);
  drawTatreezBand(ctx, 0, 0, tatreezTop.width, 2);
}

// ---- live state -------------------------------------------------------------------
const pages = createWorkPages({ t, cmd, fitScale, state });
let shownHero = null;
function render(s) {
  state = s;
  const { save } = s;
  const kind = save.active;
  const a = ANIMALS[kind];
  if (shownHero !== kind) {
    paint($('hero'), kind);
    $('heroName').textContent = t.names[kind];
    shownHero = kind;
  }
  setBar($('hHunger'), save.pets[kind].hunger);
  setBar($('hHappy'), save.pets[kind].happiness);
  $('hBond').textContent = hearts(save.pets[kind].bond);
  $('hBondNext').querySelector('i').style.width = `${Math.round(bondProgress(save.pets[kind].bond) * 100)}%`;
  for (const k of ANIMAL_ORDER) {
    const card = cards[k];
    card.classList.toggle('active', k === kind);
    const [hunger, happy] = card.querySelectorAll('.bar');
    setBar(hunger, save.pets[k].hunger);
    setBar(happy, save.pets[k].happiness);
    card.querySelector('.hearts').textContent = hearts(save.pets[k].bond);
  }
  $('bFly').disabled = !a.canFly;
  $('bSwim').disabled = !a.canSwim;
  $('bFollow').classList.toggle('on', s.following);
  $('bControl').classList.toggle('on', s.controlling);
  $('bLogin').classList.toggle('on', s.login);
  $('bSound').classList.toggle('on', !!save.sound);
  $('bUpdate').hidden = !s.update;
  if (s.update) $('bUpdate').textContent = `🎁 ${t.update.replace('{v}', s.update.version)}`;
  groundSeg(save.mode, canChangeMode(kind));
  const gaza = save.theme === 'gaza';
  $('thOriginal').classList.toggle('active', !gaza);
  $('thGaza').classList.toggle('active', gaza);
  for (const [id, key] of [['bFlag', 'flag'], ['bAmbient', 'ambient'], ['bDecor', 'decor']]) {
    $(id).classList.toggle('on', !!save.garden?.[key]);
    $(id).disabled = !gaza;
  }
  const was = tatreezTop.hidden;
  tatreezTop.hidden = !gaza;
  if (gaza && was) paintTatreezTop();
  paintAccessories(kind, bondLevel(save.pets[kind].bond));
  animatePreviews();
  langSeg(save.lang);
  pages.render(s);
}

render(state);
api.on('menu:state', render);

// Tell the window how tall the page is, so long languages are not cut off.
const reportSize = () => cmd('size', Math.ceil(document.body.getBoundingClientRect().height));
document.fonts?.ready.then(reportSize);
new ResizeObserver(() => requestAnimationFrame(reportSize)).observe(document.body);
