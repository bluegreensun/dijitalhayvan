// Pixel art for the "Gaza — Garden of Hope" theme. All art is original and
// MIT licensed, drawn in the same text format as animals.js ('.' is
// transparent, every other letter is a palette colour, spaces are ignored).
//
// Unlike the animals, these are shaded by hand (light from the top-left), so
// the renderer draws them flat. Palette: olive greens, warm sand, poppy red,
// Mediterranean blue, warm white and deep charcoal.

// ---- shared colours -------------------------------------------------------------
export const GAZA_COLORS = {
  olive: '#6b7d45',
  deepOlive: '#43552d',
  sage: '#a8b58a',
  grass: '#83a65a',
  watermelon: '#e94f5d',
  poppy: '#d93636',
  sand: '#e8d5af',
  stone: '#c9b99a',
  sea: '#579db5',
  white: '#faf6ec',
  charcoal: '#252525',
  gold: '#e8b85c',
  night: '#263750',
};

/** Pad every row with `n` transparent pixels left and right (room to sway). */
const pad = (rows, n = 1) => rows.map((r) => '.'.repeat(n) + r.replace(/ /g, '') + '.'.repeat(n));

/** The same rows with rows [from, to) moved `dx` pixels sideways (wind). */
export function shiftRows(rows, from, to, dx) {
  return rows.map((r, y) => {
    if (y < from || y >= to || !dx) return r;
    return dx > 0 ? '.'.repeat(dx) + r.slice(0, r.length - dx) : r.slice(-dx) + '.'.repeat(-dx);
  });
}

// ---- olive trees ------------------------------------------------------------------
// Silver-green clumps of leaves over twisted, split trunks. Dark olives (f)
// hang under the clumps. `sway` = the top of the crown bent by the wind.
const OLIVE = {
  k: '#2f3a22', d: '#43552d', o: '#6b7d45', s: '#a8b58a', w: '#d3dbbd', f: '#3b2b3c',
  x: '#2e2118', t: '#5a4330', b: '#7d6247', l: '#a3845f',
};

function tree(rows, crown) {
  const base = pad(rows);
  // the top rows lean with the wind, the middle of the crown a little less
  const sway = shiftRows(base, 0, Math.ceil(crown * 0.35), 1);
  return { palette: OLIVE, base, sway, crown };
}

export const TREES = {
  // an old, wide olive with two leaning trunks
  oliveA: tree([
    '...................ksskskkk.................',
    '................kkkssssssook.kkkk..k........',
    '........k.kkkkkksssswsooooooksssskksk.......',
    '.......kskswsssdsosoooooodoodsssoooook......',
    '......ksssssssodoooooooooddddoooooooook.....',
    '.....kwsssoooooddooooddddddddoooooooook.....',
    '......kooooooooddfdddddddddddooodooddk......',
    '......kooooooooosdssssssssdodoofddffdk.k....',
    '....kkooooooodsssssswsooooooddddddddddkskk..',
    '..kksdddoddfddswssooooooooookdffddddddsoosk.',
    '.kwsssddddfddsoooooooooooooookkddddddosooook',
    'kssssooddddddooosooooooooddddkkssoooooodoook',
    'ksooooooooosssooodooofdddddddkxlwssoododdddk',
    '.ksoooowswwsooosodddddddddkdssswsoossofdddk.',
    '.kooodddooooooodokdddddddfkkwoooooooodddddk.',
    '..kdddddooododdddkkkkkkkkk..xoooooodddkdkk..',
    '...kdddooodfddfddx.........xloodddddddkk....',
    '....kkkkkkddddlbbtx.......xlbtxdddkkkk......',
    '..........kkkxlbbbtx.....xlbtx.kkk..........',
    '..............xlbbbtx...xlbtx...............',
    '...............xlbbbtx.xlbbtx...............',
    '...............xlbbbtxxlbbtx................',
    '................xltbbbbbttx.................',
    '................xtlbbbbbttx.................',
    '................xllbbbbttx..................',
    '................xlltbbbttx..................',
    '...............xllbtbbbttx..................',
    '...............xllbbtbbttx..................',
    '...............xllbbbxbtttx.................',
    '..............xllbbbtxbtttx.................',
    '..............xllbbbbbttttx.................',
    '.............xllbbbbbbtbtttx................',
    '............xllbbbbbbbbbttttx...............',
    '...........xllbbbbtbbbbtbttttxx.............',
    '..........xllbbbtbbbbbbbbbtttttx............',
    '.........xlbbtxllbbbbbtttxllbbttx...........',
    '..........xxxx.xxxxxxxxxx.xxxxxx............',
  ], 17),
  // a middle-aged olive, one trunk twisting as it climbs
  oliveB: tree([
    '............kkkk..kkkkkkkk........',
    '.........kkkwsswkksssssswok.......',
    '........kssssswwodsssosooook......',
    '.......kkswsoososoooooooooodk.....',
    '......ksosoossodoooooooooddddk....',
    '......kooooooooddooooddddddddokk..',
    '...kkkddooooossdsswsddfdddddooook.',
    '..kssssddoddsssssssosdodddoooook..',
    '.kssssooddswwssoooooooodoodooddk..',
    '..koooooodsoooooooooodoossddddddk.',
    '..koooooossosooooooooswsssoodddk..',
    '.kooodssswsosoooodddssoooooookk...',
    '..kodswooosooodffdddoooooooddk....',
    '...kkkoooooodddkfdfdxodddddddk....',
    '.....kodddddddkxlbtx.xltddkkk.....',
    '......kkkddkkkxlbbtxxltxkk........',
    '.........kk..xlbbbtxltx...........',
    '.............xlbbttxxx............',
    '.............xlbbbtx..............',
    '.............xllbbttx.............',
    '..............xltbbttx............',
    '..............xlltbttx............',
    '...............xltbbttx...........',
    '...............xllxbttx...........',
    '...............xllxbttx...........',
    '..............xltbbbttx...........',
    '..............xllbbtbttx..........',
    '.............xllbbbbbttx..........',
    '............xlltbbbbbtttx.........',
    '...........xllbbbbbbtbtttx........',
    '..........xlbbbtxlbbbtxlbtx.......',
    '...........xxxxx.xxxxx.xxx........',
  ], 14),
  // a young olive, planted for the years to come
  oliveC: tree([
    '.......kkkkkkkk.......',
    '......ksssssssok......',
    '......ksssooooook.k...',
    '...kkksoooosoooodkwk..',
    '..kssdoooooooddddoook.',
    '.ksssdoooodddddddooodk',
    'ksooodddddssssdddodddk',
    'kooooosssssooooddddkk.',
    '.kooodsooooooooodddk..',
    '..kdddooooooodddkkk...',
    '...kkkkoodddddddk.....',
    '.......kddddldkk......',
    '........kxltxk........',
    '.........xltx.........',
    '.........xlbtx........',
    '.........xlttx........',
    '........xlbbtx........',
    '........xltbtx........',
    '........xlbbtx........',
    '........xlbttx........',
    '.......xlbbbtx........',
    '......xllbbbttx.......',
    '.....xlbtxltxltx......',
    '......xxx.xx.xx.......',
  ], 11),
};

// The young olive again, in fruit: ripe green and purple olives among the leaves.
const FRUIT = [[5, 5], [9, 3], [14, 4], [18, 6], [7, 8], [12, 7], [16, 9], [20, 8], [10, 10], [4, 8]];
const hang = (rows) => rows.map((r, y) => [...r].map((ch, x) => (!'dos'.includes(ch) ? ch : FRUIT.some(([a, b]) => a === x && b === y) ? 'F' : FRUIT.some(([a, b]) => a === x && b + 1 === y) ? 'f' : ch)).join(''));
TREES.oliveFruit = { ...TREES.oliveC, palette: { ...OLIVE, F: '#b9c94a', f: '#5b3a63' }, base: hang(TREES.oliveC.base), sway: hang(TREES.oliveC.sway) };

// ---- flowers ------------------------------------------------------------------------
// Red poppies of the Palestinian countryside, in three stages of growth, and
// white jasmine. `sway` frames lean the flower head with the wind.
const POPPY = { r: '#d93636', R: '#ef6a5e', c: '#252525', g: '#4f7a34', l: '#7ea64e', d: '#9e2328' };

function flower(palette, rows, head) {
  const base = pad(rows);
  return { palette, base, sway: shiftRows(base, 0, head, 1), swayBack: shiftRows(base, 0, head, -1) };
}

export const FLOWERS = {
  poppy: flower(POPPY, [
    '.RrRr..',
    'RrrrRr.',
    'rrccrrd',
    'drrrrd.',
    '.dd.d..',
    '...g...',
    '..lg...',
    '.ll.g..',
    '....gl.',
    '....g..',
  ], 5),
  poppyHalf: flower(POPPY, [
    '..Rr...',
    '.Rrrd..',
    '.drrd..',
    '..dg...',
    '..lg...',
    '.ll.g..',
    '....gl.',
    '....g..',
  ], 3),
  poppyBud: flower(POPPY, [
    '..g....',
    '.glg...',
    '.grg...',
    '..g.g..',
    '...lgl.',
    '....g..',
  ], 3),
  jasmine: flower({ w: '#faf6ec', y: '#e8b85c', g: '#4f7a34', l: '#7ea64e', d: '#2f4f25' }, [
    '..w.......w...',
    '.wyw.l...wyw..',
    '..w.lll.l.w.l.',
    '.l.lldlllw.lll',
    'llldlwlldwyw.l',
    'lldllywldlwlld',
    '.ldwlwddldllld',
    'dlddwddlddldd.',
    '.ddddgddddgdd.',
  ], 3),
};

// ---- small things on the ground -------------------------------------------------------
export const PROPS = {
  melon: {
    palette: { k: '#26401f', g: '#5f9a3e', d: '#2f6a2a', h: '#9cc76a' },
    base: [
      '...kkkkkk...',
      '.kkhgdggdgk.',
      'khhgdggdggdk',
      'kgggdggdggdk',
      'kdggdggdggdk',
      '.kdgdggdgdk.',
      '..kkkkkkkk..',
    ],
  },
  slice: {
    palette: { k: '#5a2a2a', r: '#e94f5d', R: '#f07a83', s: '#252525', w: '#faf6ec', g: '#5f9a3e', d: '#2f6a2a' },
    base: [
      '.....k.....',
      '....kRk....',
      '...kRrrk...',
      '..kRrsrrk..',
      '.kRrrrrsrk.',
      'kRsrrrsrrrk',
      'kwwwwwwwwwk',
      'kgggggggggk',
      '.kdddddddk.',
    ],
  },
  shell: { palette: { k: '#8a6a5a', w: '#faf0e4', p: '#f0b8a8' }, base: ['.kkk.', 'kwpwk', 'kpwpk', '.kpk.'] },
  shellSpiral: { palette: { k: '#7a5a4a', w: '#f6e6d0', p: '#e8b8a0' }, base: ['..kk.', '.kwpk', 'kwkpk', 'kppk.', '.kk..'] },
  stone: { palette: { k: '#6f6555', s: '#c9b99a', h: '#e8dcc4', d: '#a39478' }, base: ['..kkkk..', '.khhssk.', 'khsssddk', 'kssdddd.'] },
  pebble: { palette: { k: '#6f6555', s: '#c9b99a', h: '#e8dcc4', d: '#a39478' }, base: ['.kkk.', 'khssk', 'ksddk'] },
  // terracotta jar with a cross-stitch band, and Gaza's famous black clay pottery
  pot: {
    palette: { k: '#4a2a1a', c: '#c0703e', h: '#e0955c', d: '#8f4a28', t: '#252525', w: '#faf6ec', r: '#d93636' },
    base: [
      '..kkkkk..',
      '..khccd..',
      '...kck...',
      '.kkhccdkk',
      'khhccccdk',
      'krtrwrtrk',
      'khccccddk',
      '.khcccdk.',
      '..kkkkk..',
    ],
  },
  blackPot: {
    palette: { k: '#151515', c: '#3a3a3a', h: '#5c5c5c', d: '#262626', w: '#c9b99a' },
    base: [
      '.kkkkk.',
      '.khcdk.',
      '..kck..',
      '.khccdk',
      'khccccd',
      'kwcwcwk',
      'khcccdk',
      '.kkkkk.',
    ],
  },
  fence: {
    palette: { k: '#3e2c1e', b: '#9c7a55', l: '#c4a273', d: '#6f5236' },
    base: [
      '.k....k....k..',
      'klk..klk..klk.',
      'kbk..kbk..kbk.',
      'kkkkkkkkkkkkkk',
      'llllllllllllll',
      'kbkkkbkkkbkkkk',
      'kbk..kbk..kbk.',
      'kdk..kdk..kdk.',
    ],
  },
  // a cut olive branch resting on the grass
  branch: {
    palette: { x: '#4a3626', s: '#a8b58a', o: '#6b7d45', f: '#3b2b3c' },
    base: ['..s...o...', '.sxo.s.of.', 'xx.xxxox..', '...o..x.s.'],
  },
  tuft: { palette: { g: '#6b7d45', l: '#a8b58a' }, base: ['l.g.l', '.lgl.', '.ggg.'] },
};

// ---- living things --------------------------------------------------------------------
const DOVE = { k: '#5d6577', w: '#faf6ec', g: '#d9dde6', e: '#252525', o: '#e7a3a0', r: '#d97a7a' };

export const DOVES = {
  stand: { palette: DOVE, base: [
    '.....kkk....',
    '....kwwwk...',
    '....kwwewo..',
    '....kwwwk...',
    '..kkkwwwk...',
    '.kwwwgwwwk..',
    'kwgggwwwwk..',
    '.kkggwwwk...',
    '...kkkkk....',
    '....r.r.....',
  ] },
  walk: { palette: DOVE, base: [
    '............',
    '.....kkk....',
    '....kwwwk...',
    '....kwwewo..',
    '..kkkwwwk...',
    '.kwwwgwwwk..',
    'kwgggwwwwk..',
    '.kkggwwwk...',
    '...kkkkk....',
    '...r...r....',
  ] },
  look: { palette: DOVE, base: [
    '....kkk.....',
    '...kwwwk....',
    '..owewwk....',
    '...kwwwk....',
    '..kkwwwkk...',
    '.kwwwgwwwk..',
    'kwgggwwwwk..',
    '.kkggwwwk...',
    '...kkkkk....',
    '....r.r.....',
  ] },
  peck: { palette: DOVE, base: [
    '............',
    '............',
    '............',
    '..kkkkk.....',
    '.kwwwwwkkk..',
    'kwgggwwwwwk.',
    '.kwggwwwwwek',
    '..kkwwwkkwwo',
    '...kkkkk.k..',
    '....r.r.....',
  ] },
  // head tucked in, asleep (on a branch at night, or next to a sleeping pet)
  sleep: { palette: DOVE, base: [
    '............',
    '............',
    '............',
    '....kkkk....',
    '..kkwwwwk...',
    '.kwwwkkwwk..',
    'kwgggwwwwk..',
    '.kkggwwwk...',
    '...kkkkk....',
    '....r.r.....',
  ] },
  up: { palette: DOVE, base: [
    '..kk..........',
    '..kwk.........',
    '...kwk........',
    '...kwgk...kk..',
    '....kwgk.kwwk.',
    'kkkkkwwwkkwewo',
    '.kwwwwwwwwwk..',
    '..kkkwwwwkk...',
    '.....kkkk.....',
    '..............',
    '..............',
  ] },
  down: { palette: DOVE, base: [
    '..............',
    '..............',
    '..............',
    '..........kk..',
    '.........kwwk.',
    'kkkkkkkkkkwewo',
    '.kwwwwwwwwwk..',
    '..kkwgggwkk...',
    '....kwggk.....',
    '.....kwk......',
    '......k.......',
  ] },
};

/** Butterflies: wings open and wings closed, in a few soft colours. */
export const BUTTERFLY_COLORS = [
  { k: '#3a2a2a', y: '#faf6ec', o: '#e8dcc4' }, // white
  { k: '#3a2a2a', y: '#f2d06b', o: '#e8a04c' }, // yellow
  { k: '#3a2a2a', y: '#f2a7b5', o: '#e07a8a' }, // pink
];
const BUTTERFLIES = BUTTERFLY_COLORS.map((palette) => ({
  open: { palette, base: ['y.y', 'oko', 'y.y'] },
  shut: { palette, base: ['.y.', '.k.', '.o.'] },
}));
export const butterfly = (i = 0) => BUTTERFLIES[i % BUTTERFLIES.length];

/** A falling olive leaf, both sides (it flips as it falls). */
export const LEAVES = {
  a: { palette: { s: '#a8b58a', o: '#6b7d45' }, base: ['ss.', '.oo'] },
  b: { palette: { s: '#a8b58a', o: '#6b7d45' }, base: ['.oo', 'ss.'] },
};

// ---- the coast (aquatic pets) -----------------------------------------------------------
// A small wooden fishing boat far out at sea. `flagged` carries a tiny flag.
const BOAT = { k: '#2a3340', w: '#faf6ec', b: '#3f7fb0', B: '#579db5', m: '#7d6247', R: '#d93636', K: '#252525', G: '#138a4a', W: '#faf6ec' };
export const BOATS = {
  boat: { palette: BOAT, base: [
    '..............',
    '..............',
    '..............',
    '......m.......',
    '......m.......',
    '....kkmkk.....',
    '....kwwwk.....',
    'kkkkkwwwkkkkkk',
    'kwwwwwwwwwwwwk',
    '.kbbbbbbbbbbk.',
    '..kBBBBBBBBk..',
  ] },
  flagged: { palette: BOAT, base: [
    '......RKKKK...',
    '......RRWWW...',
    '......RGGGG...',
    '......m.......',
    '......m.......',
    '....kkmkk.....',
    '....kwwwk.....',
    'kkkkkwwwkkkkkk',
    'kwwwwwwwwwwwwk',
    '.kbbbbbbbbbbk.',
    '..kBBBBBBBBk..',
  ] },
};

// ---- the flag of Palestine ------------------------------------------------------------------
// Black, white and green horizontal stripes with a red triangle at the hoist,
// on a small wooden pole. The cloth is drawn flat once, then each waving frame
// moves its columns up and down (more the further from the pole) and shades
// the folds; the stripes and the triangle always keep their order and shape.
export const FLAG_W = 15;
export const FLAG_H = 9;
const POLE_H = 30;
const FLAG = {
  // cloth: lit / in a fold
  K: '#252525', k: '#3d3d3d', W: '#faf6ec', w: '#d9d2c2', G: '#138a4a', g: '#0d6638', R: '#d42f36', r: '#a8232a',
  // pole and its wooden knob
  m: '#7d6247', n: '#4a3626', y: '#c4a273',
};

/** The flat cloth: row by row, 'R' triangle, then the stripe colour. */
export function flagCloth() {
  const rows = [];
  const third = FLAG_H / 3;
  for (let y = 0; y < FLAG_H; y++) {
    const stripe = y < third ? 'K' : y < third * 2 ? 'W' : 'G';
    // triangle: base on the whole hoist, apex in the middle, a third of the length
    const reach = Math.round((Math.min(y + 0.5, FLAG_H - y - 0.5) / (FLAG_H / 2)) * (FLAG_W / 3));
    let row = '';
    for (let x = 0; x < FLAG_W; x++) row += x < reach ? 'R' : stripe;
    rows.push(row);
  }
  return rows;
}

/** Waving frame `i` of `n`: the whole flag with its pole, as a sprite. */
export function flagFrame(i, n = 4) {
  const cloth = flagCloth();
  const W = FLAG_W + 2;
  const H = POLE_H + 1;
  const grid = Array.from({ length: H }, () => Array(W).fill('.'));
  // the pole: 2 px of wood with a knob on top
  grid[0][0] = 'y';
  grid[0][1] = 'y';
  for (let y = 1; y < H; y++) (grid[y][0] = 'm'), (grid[y][1] = 'n');
  const wave = (x) => {
    const amp = x < 2 ? 0 : x / FLAG_W;
    return Math.round(Math.sin((x / FLAG_W) * Math.PI * 1.6 - (i / n) * Math.PI * 2) * amp);
  };
  for (let x = 0; x < FLAG_W; x++) {
    const dy = wave(x) + 1; // +1 leaves room for the cloth to rise
    const fold = wave(x + 1) > wave(x) || (x > 0 && wave(x) < wave(x - 1)); // a fold catches less light
    for (let y = 0; y < FLAG_H; y++) {
      const c = cloth[y][x];
      grid[y + dy + 1][x + 2] = fold ? c.toLowerCase() : c;
    }
  }
  return { palette: FLAG, base: grid.map((r) => r.join('')) };
}

export const FLAG_FRAMES = [0, 1, 2, 3].map((i) => flagFrame(i, 4));

// ---- tatreez: Palestinian cross-stitch embroidery ----------------------------------------------
// Original motifs in the spirit of traditional tatreez: an eight-pointed star,
// a diamond with a cross, and a border of little triangles ("teeth").
export const TATREEZ = { r: '#c8323b', k: '#252525', g: '#3f6b35', w: '#faf6ec', y: '#e8b85c' };

export const TATREEZ_MOTIFS = {
  star: [
    '....r....',
    '...rkr...',
    '.r.rkr.r.',
    'rkrrgrrkr',
    '.rrgygrr.',
    'rkrrgrrkr',
    '.r.rkr.r.',
    '...rkr...',
    '....r....',
  ],
  diamond: [
    '...k...',
    '..krk..',
    '.krgrk.',
    'krgygrk',
    '.krgrk.',
    '..krk..',
    '...k...',
  ],
  // repeats sideways: one tile of the border band
  border: [
    'kkkkkk',
    'r..r..',
    'rr.rr.',
    'rrrrrr',
    '.g..g.',
    'kkkkkk',
  ],
};
