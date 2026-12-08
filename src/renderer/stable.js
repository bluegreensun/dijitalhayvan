// The stable: pick which animal is on screen and see how everyone is doing.
import { SPRITES } from '../game/sprites/animals.js';
import { ANIMAL_ORDER } from '../game/animals.js';
import { drawSprite } from './pixels.js';

const api = window.pets;
const { save: first, strings: t } = await api.invoke('stable:get');
document.title = t.stableTitle;
document.getElementById('title').textContent = t.stableTitle;
document.getElementById('hint').textContent = t.stableHint;

const grid = document.getElementById('grid');
const cards = {};

for (const kind of ANIMAL_ORDER) {
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `
    <span class="badge">${t.active}</span>
    <canvas width="80" height="64"></canvas>
    <span class="name">${t.names[kind]}</span>
    <span class="label">${t.hunger}</span><div class="bar hunger"><i></i></div>
    <span class="label">${t.happiness}</span><div class="bar happy"><i></i></div>`;
  const ctx = card.querySelector('canvas').getContext('2d');
  ctx.imageSmoothingEnabled = false;
  drawSprite(ctx, SPRITES[kind], { x: 40, y: 60, scale: 4 });
  card.addEventListener('click', () => api.send('stable:select', kind));
  grid.appendChild(card);
  cards[kind] = card;
}

function render(save) {
  for (const kind of ANIMAL_ORDER) {
    const card = cards[kind];
    const n = save.pets[kind];
    card.classList.toggle('active', kind === save.active);
    card.querySelector('.hunger').classList.toggle('low', n.hunger < 25);
    card.querySelector('.hunger i').style.width = `${Math.round(n.hunger)}%`;
    card.querySelector('.happy i').style.width = `${Math.round(n.happiness)}%`;
  }
}

render(first);
api.on('stable:update', render);
