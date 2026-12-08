// Pixel maps for every animal. All art is original and MIT licensed.
//
// How to read / edit:
//  - Each sprite has a `palette` (one character -> CSS colour) and `base` rows.
//  - '.' is transparent. Spaces are ignored, they only group columns by 4 so
//    rows are easy to count. Every row of a sprite must have the same width.
//  - Extra frames are written as overrides: { rowIndex: 'replacement row' }.
//    `step` = second walking/swimming frame, `flap` = wings-up frame.
//  - `legRows` = how many rows at the bottom are legs (hidden while flying).
//  - Draw flat colours: light and shadow are added by sprite.js. Letters listed
//    in `flat` (small accents, stripes) are never shaded.
//  - Sprites face RIGHT; the renderer mirrors them when walking left.

const K = '#2a2320'; // outline used by every animal

export const SPRITES = {
  cat: {
    palette: { k: K, o: '#f08a24', s: '#c8641a', w: '#fff4e6', p: '#f49a9a' },
    flat: 'sp',
    base: [
      '.... .... ..k. ..k.',
      '.k.. .... .kok .kok',
      '.k.. .... .koo oook',
      '.k.. .... .koo okok',
      '.k.. .... .koo oopk',
      '..kk kkkk kkoo oook',
      '..ko osoo sooo owwk',
      '..ko osoo sooo owwk',
      '..ko oooo oooo owwk',
      '..kk okkk kkkk okkk',
      '...k ok.. ...k ok..',
      '...k kk.. ...k kk..',
    ],
    step: {
      10: '..ko k... .... kok.',
      11: '..kk k... .... kkk.',
    },
    legRows: 2,
  },

  dog: {
    palette: { k: K, o: '#c49a6c', d: '#6b4a32', w: '#f3e3cf' },
    base: [
      '.... .... .kkk k...',
      '.... .... kdoo ok..',
      '.k.. .... kdoo kokk',
      '.k.. .... kddo ooo k',
      '..k. .... .kko oook',
      '..kk kkkk kooo kkk.',
      '..ko oooo oooo wk..',
      '..ko oooo oooo wk..',
      '..ko oooo oooo ok..',
      '..kk okkk kkko kk..',
      '...k ok.. ..ko k...',
      '...k kk.. ..kk k...',
    ],
    step: {
      10: '..ko k... ...k ok..',
      11: '..kk k... ...k kk..',
    },
    legRows: 2,
  },

  fox: {
    palette: { k: K, o: '#e8651e', w: '#fff4e6', d: '#4a2a1a' },
    base: [
      '.... .... ..k. .k..',
      '.... .... .kok kok.',
      '.... .... .koo ook.',
      '.... .... .koo kook',
      '.... .... .koo wwwk',
      '.kkk kkkk kkow kkk.',
      'kwoo oooo ooow k...',
      'kwoo oooo ooow k...',
      '.kkk ooww wwoo k...',
      '...k kdkk kkdk k...',
      '.... kdk. .kdk ....',
      '.... kkk. .kkk ....',
    ],
    step: {
      10: '...k dk.. ..kd k...',
      11: '...k kk.. ..kk k...',
    },
    legRows: 2,
  },

  horse: {
    palette: { k: K, o: '#9a6234', m: '#3b2412', h: '#6b5a4e' },
    base: [
      '.... .... .... .k..',
      '.... .... ...k mok.',
      '.... .... ..km okok',
      '.... .... .kmm oook',
      '.... .... .kmo ookk',
      '.... .... kmoo kkk.',
      'kmkk kkkk kmoo k...',
      'kmko oooo oooo k...',
      'kmko oooo oooo k...',
      'kmkk okkk kkok k...',
      '.k.k ok.. .kok ....',
      '...k ok.. .kok ....',
      '...k hk.. .khk ....',
      '...k kk.. .kkk ....',
    ],
    step: {
      11: '..ko k... ..ko k...',
      12: '..kh k... ..kh k...',
      13: '..kk k... ..kk k...',
    },
    legRows: 4,
  },

  chicken: {
    palette: { k: K, w: '#ffffff', g: '#d9d9d9', r: '#e03c31', y: '#f5b82e' },
    flat: 'ry',
    base: [
      '.... .... .r.r ....',
      '.... .... krrr k...',
      'k... .... kwww k...',
      'kk.. .... kwwk yy..',
      'kwk. .... kwww r...',
      'kwwk kkkk kwww k...',
      'kwww wwww wwww k...',
      'kwww wggg gwww k...',
      '.kww wggg gwww k...',
      '..kw wwgg gwwk ....',
      '...k kkkk kk.. ....',
      '.... ..y. .y.. ....',
      '.... .yy. .yy. ....',
    ],
    step: {
      11: '.... .y.. ..y. ....',
      12: '.... yy.. ..yy ....',
    },
    legRows: 2,
  },

  duck: {
    palette: { k: K, y: '#f7d33a', l: '#fff3a6', o: '#f08a24' },
    base: [
      '.... .... ..kk k...',
      '.... .... .kyy yk..',
      '.... .... .kyk yk..',
      '.... .... .kyy yoo.',
      '.... .... .kyy kk..',
      'k.kk kkkk kkyy yk..',
      'kyyy yyyy yyyy yyk.',
      'kyyy ylll lyyy yyk.',
      '.kyy yyll lyyy yk..',
      '..kk kkkk kkkk k...',
      '.... .o.. .o.. ....',
      '.... .oo. .oo. ....',
    ],
    step: {
      10: '.... ..o. o... ....',
      11: '.... ..oo oo.. ....',
    },
    flap: {
      3: '.... .kk. .kyy yoo.',
      4: '.... kllk .kyy kk..',
      5: 'k.kk klll kkyy yk..',
      7: 'kyyy yyyy yyyy yyk.',
      8: '.kyy yyyy yyyy yk..',
    },
    legRows: 2,
  },

  parrot: {
    palette: { k: K, g: '#3cb043', d: '#23802c', y: '#f5c83a', b: '#3a7bd5', r: '#e03c31' },
    base: [
      '.... .... .kkk ....',
      '.... .... kggg k...',
      '.... .... kgkg yy..',
      '.... .... kggg yk..',
      '.... .... krgg k...',
      '.... ...k gggg k...',
      '.... ..kg dggg k...',
      '.... .kgd dggg k...',
      '.... .kdd gggg k...',
      '.... kddd gggk ....',
      '...k bdgg gk.. ....',
      '..kb bkkk kk.. ....',
      '.kbk .... yy.. ....',
      'kbk. .... .... ....',
    ],
    step: {
      12: '.kbk .... .yy. ....',
    },
    flap: {
      4: '.... .kk. krgg k...',
      5: '.... kddk gggg k...',
      6: '.... kddk dggg k...',
      7: '.... .kgg gggg k...',
      8: '.... .kgg gggg k...',
    },
    legRows: 0,
  },

  bee: {
    palette: { k: K, y: '#f7d33a', w: '#d6f0ff' },
    flat: 'yw', // stripes read better without shading
    base: [
      '.... .kk. .kk. ....',
      '.... kwwk kwwk ....',
      '.... kwwk kwwk ....',
      '.... .kk. .kk. ....',
      '...k kkkk kkkk k...',
      '..ky kkyy kkyy yk..',
      '.kyy kkyy kkyk yyk.',
      'kkyy kkyy kkyy yyk.',
      '.kyy kkyy kkyy yyk.',
      '..ky kkyy kkyy yk..',
      '...k kkkk kkkk k...',
    ],
    flap: {
      0: '.... .... .... ....',
      1: '.... .... .... ....',
      2: '.kkk k... .kkk k...',
      3: 'kwww wk.. kwww wk..',
    },
    legRows: 0,
  },

  fish: {
    palette: { k: K, b: '#3a8fd5', l: '#8cc8f0' },
    base: [
      '.... .kkk k... ....',
      '.... kbbb bkk. ....',
      'k..k bbbb bbbk ....',
      'kbkb bbbb bbkb k...',
      'kbbb bbbb bbbb bk..',
      'kbkl llll llll k...',
      'k..k llll lllk ....',
      '.... kkll kkk. ....',
      '.... ..kk .... ....',
    ],
    step: {
      2: '.k.k bbbb bbbk ....',
      6: '.k.k llll lllk ....',
    },
    legRows: 0,
  },

  dolphin: {
    palette: { k: K, g: '#7a9cc6', l: '#dce8f5' },
    base: [
      '.... .... k... ....',
      '.... ...k gk.. ....',
      '.... kkkk ggkk k...',
      '...k gggg gggg gk..',
      'k.kg gggg ggkg ggkk',
      'kkgg gggg gggg gggk',
      'kggg llll llll lkk.',
      '.kkk kkll llkk k...',
      '.... ...k lk.. ....',
      '.... .... k... ....',
    ],
    step: {
      3: 'k..k gggg gggg gk..',
      4: 'kkkg gggg ggkg ggkk',
      5: '.kgg gggg gggg gggk',
      6: '..kg llll llll lkk.',
    },
    legRows: 0,
  },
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
  yarn: {
    palette: { k: K, r: '#e0567a', p: '#f48fb1' },
    base: ['.kkk k.', 'krpr pk', 'kprp rk', 'krpr pk', '.kkk kp', '.... .p'],
  },
  puff: {
    palette: { w: '#ffffff', g: '#d0d0d0' },
    base: ['..ww w...', '.wwg ww..', 'wwww wgw.', 'wgww wwww', '.www gww.', '..ww w...'],
  },
};
