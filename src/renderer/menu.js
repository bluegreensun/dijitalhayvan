// The menu window: the pet on screen, care buttons, the animal picker and settings.
import { SPRITES } from '../game/sprites/animals.js';
import { ANIMALS, ANIMAL_ORDER, canChangeMode } from '../game/animals.js';
import { spriteSize } from '../game/sprite.js';
import { LANGS } from '../game/i18n.js';
import { bondLevel, bondProgress, BOND_LEVELS } from '../game/bond.js';
import { drawSprite } from './pixels.js';

const api = window.pets;
const $ = (id) => document.getElementById(id);
const cmd = (type, value) => api.send('menu:cmd', { type, value });

let state = await api.invoke('menu:get');
const t = state.strings;

/** Draw a sprite as big as fits in the canvas, bottom-centred. */
function paint(canvas, kind) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const { w, h } = spriteSize(SPRITES[kind]);
  const scale = Math.max(1, Math.floor(Math.min((canvas.width - 6) / w, (canvas.height - 6) / h)));
  drawSprite(ctx, SPRITES[kind], { x: canvas.width / 2, y: canvas.height - Math.round((canvas.height - h * scale) / 2), scale });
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
  card.innerHTML = `<canvas width="72" height="60"></canvas><span class="n">${t.names[kind]}</span>
    <span class="hearts"></span><div class="bar"><i></i></div><div class="bar happy"><i></i></div>`;
  paint(card.querySelector('canvas'), kind);
  card.addEventListener('click', () => api.send('menu:select', kind));
  $('grid').appendChild(card);
  cards[kind] = card;
}

// ---- live state -------------------------------------------------------------------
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
  langSeg(save.lang);
}

render(state);
api.on('menu:state', render);

// Tell the window how tall the page is, so long languages are not cut off.
const reportSize = () => cmd('size', Math.ceil(document.body.getBoundingClientRect().height));
document.fonts?.ready.then(reportSize);
new ResizeObserver(reportSize).observe(document.body);
