// Pixel maps for every animal (./detailed/*.js) and for the food, toys and icons.
// Items here, and any animal you add in the simple way, are text like this:
//
// How to read / edit:
//  - Each sprite has a `palette` (one character -> CSS colour) and `base` rows.
//  - '.' is transparent. Spaces are ignored, they only group columns by 4 so
//    rows are easy to count. Every row of a sprite must have the same width.
//  - 'k' is the outline: sprite.js gives it a dark version of the colour it
//    wraps. 'e' is an eye; a 2-pixel eye closes (blink, sleep, yawn) and
//    turns into a happy arch (^) by itself.
//  - Extra frames are written as overrides: { rowIndex: 'replacement row' }.
//    `step` = second walking/swimming frame, `flap` = wings-up frame,
//    `eat` = mouth open, `yawn` = mouth wide open (both optional; 'q' is the
//    inside of the mouth). Sleeping (lying down) is made automatically from
//    `legRows`; draw a `sleep` pose only to replace it.
//  - `legRows` = how many rows at the bottom are legs (hidden while flying).
//  - Draw flat colours: light and shadow are added by sprite.js. Letters listed
//    in `flat` (small accents: blush, nose, beak) are never shaded.
//  - Sprites face RIGHT; the renderer mirrors them when walking left.
//  - `scale` = screen pixels per art pixel. It sets how big each animal is next
//    to the others, in order: horse, sheep, dolphin, fox, dog, cat, duck,
//    chicken, parrot, fish, rabbit, frog, bee (differences are softer than in
//    real life, or the bee would vanish). test/anims.test.js checks the order.

//
// Detailed animals (./detailed/*.js) are bigger and drawn with their own light:
//  - No `legRows`: nothing is shaded or outlined
//    automatically, every letter is exactly its palette colour.
//  - `anims` = { walk, run, idle, eat }, each { ms, frames }: `ms` per frame,
//    every frame a full picture of the same size as `base`. Only what an animal
//    can do is needed: also `fly`, `flyEat`, `swim`, `swimEat`, and `leap`
//    (rising to diving; it may have a size of its own).
//  - `base`, `eat`, `yawn` and `sleep` are full pictures too; blinking, happy
//    and closed eyes still work by themselves ('e').
import { bee } from './detailed/bee.js';
import { cat } from './detailed/cat.js';
import { chicken } from './detailed/chicken.js';
import { dog } from './detailed/dog.js';
import { dolphin } from './detailed/dolphin.js';
import { duck } from './detailed/duck.js';
import { fish } from './detailed/fish.js';
import { fox } from './detailed/fox.js';
import { frog } from './detailed/frog.js';
import { horse } from './detailed/horse.js';
import { parrot } from './detailed/parrot.js';
import { rabbit } from './detailed/rabbit.js';
import { sheep } from './detailed/sheep.js';

const K = '#2a2320'; // outline for items and the fallback for animals
const E = '#2a2320'; // eyes
const M = '#7a2e3a'; // inside of an open mouth

export const SPRITES = {
  cat,
  dog,
  rabbit,
  fox,
  sheep,
  horse,
  chicken,
  duck,
  parrot,
  bee,
  frog,
  fish,
  dolphin,
};

// Small extra sprites: food, effects.
export const ITEMS = {
  bone: {
    palette: { k: K, w: '#fff8e8' },
    base: ['kk.. ..kk', 'kwkk kkwk', '.kww wwk.', 'kwkk kkwk', 'kk.. ..kk'],
  },
  apple: {
    palette: { k: '#4a2a1a', r: '#e03c31', w: '#ffb3a8', g: '#3cb043' },
    base: ['...k g.', '.rrk r.', 'rrrr wr', 'rrrr rr', 'rrrr rr', '.rrr r.'],
  },
  seeds: {
    palette: { y: '#e2b04a', d: '#a8772a' },
    base: ['.y.d .', 'd.y. y', '.d.y d'],
  },
  snack: {
    palette: { k: K, b: '#6fb3e6', w: '#fff' },
    base: ['k.kk k.', 'kkbw bk', 'k.kk k.'],
  },
  meat: {
    palette: { k: K, r: '#c0392b', w: '#fff8e8' },
    base: ['..kk k.', '.krr rk', '.krr rk', 'kwkk k.', 'kk.. ..'],
  },
  flower: {
    palette: { p: '#f48fb1', y: '#f7d33a', g: '#3cb043' },
    base: ['.p.p .', 'ppyp p', '.p.p .', '..g. .', '.gg. .', '..g. .'],
  },
  flakes: {
    palette: { o: '#f08a24', r: '#e03c31' },
    base: ['o.r. o', '.o.o .', 'r.o. r'],
  },
  carrot: {
    palette: { k: K, o: '#f39c3d', g: '#5cc46a' },
    base: ['...g g', '..kg .', '.ook .', 'ook. .', 'ok.. .'],
  },
  clover: {
    palette: { g: '#5cc46a', d: '#3e9a54' },
    base: ['.gg. ', 'gdgg ', '.ggd ', '..d. ', '..d. '],
  },
  bug: {
    palette: { k: K, w: '#e6f6ff' },
    base: ['w.w', 'kkk', '.k.'],
  },
  heart: {
    palette: { r: '#ff4d6d', k: K },
    base: ['.kk. kk.', 'krrk rrk', 'krrr rrk', '.krr rk.', '..kr k..', '...k ...'],
  },
  zzz: {
    palette: { k: '#5b6b8c' },
    base: ['kkkk', '..k.', '.k..', 'kkkk'],
  },
  question: {
    palette: { k: K },
    base: ['.kkk.', 'k...k', '...k.', '..k..', '.....', '..k..'],
  },
  tear: {
    palette: { b: '#6fb3e6' },
    base: ['.b.', 'bbb', '.b.'],
  },
  // toys and the foods every animal eats
  ball: {
    palette: { k: K, r: '#e8545a', w: '#fff3e0', b: '#4f8ee0', y: '#f9d85c' },
    base: ['.kkk k.', 'krrw wk', 'krww bk', 'kyww bk', 'kyyb bk', '.kkk k.'],
  },
  cookie: {
    palette: { k: K, o: '#d9a066', d: '#7a4b2a' },
    base: ['.kkk .', 'kodo k', 'kood k', 'kdoo k', '.kkk .'],
  },
  pellets: {
    palette: { b: '#a0623a', l: '#c98a55' },
    base: ['b.l. b', '.l.b .', 'b.b. l'],
  },
  yarn: {
    palette: { k: K, r: '#e0567a', p: '#f48fb1' },
    base: ['.kkk k.', 'krpr pk', 'kprp rk', 'krpr pk', '.kkk kp', '.... .p'],
  },
  puff: {
    palette: { w: '#ffffff', g: '#d0d0d0' },
    base: ['..ww w...', '.wwg ww..', 'wwww wgw.', 'wgww wwww', '.www gww.', '..ww w...'],
  },
};
