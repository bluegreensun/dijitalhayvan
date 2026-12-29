// Pixel art for the sky, the focus stars, the Mil and the shop's houses.
// Same text format as garden.js: '.' is transparent, shaded by hand with the
// light from the top left. All art is original and MIT licensed.

const CLOUD_DAY = { w: '#ffffff', l: '#eaf2fa', s: '#c6d6e8', d: '#a9bdd4' };
const CLOUD_DUSK = { w: '#fff0dc', l: '#ffd7b0', s: '#eba98d', d: '#c98289' };

const CLOUD_ROWS = {
  big: [
    '..........wwww..............',
    '........wwwwwwww...www......',
    '.......wwwwwwwwwwwwwwwww....',
    '...ww.wwwwwwwwwwwwwwwwwlw...',
    '..wwwwwwwwwwwwwwwwwwwwlllw..',
    '.wwwwwwwlwwwwwwwllwwwllllll.',
    'wwwwlllllllwwwllllllllllllss',
    'lwlllllsslllllllsslllllsssss',
    '.sslsssssssslssssssssssssdd.',
    '...dddddsddddddddsdddddd....',
  ],
  small: [
    '......www........',
    '....wwwwwww......',
    '..wwwwwwwwwwww...',
    '.wwwwwwlwwwwwwlw.',
    'wwwllllllwlllllls',
    'lllllsslllllsssss',
    '.ssssdsssssdddd..',
  ],
  wisp: [
    '.....wwwww...........',
    '..wwwwwwwwwww..www...',
    'wwllwwwwlllwwwwwwllw.',
    '.sslllssssllllllsssss',
    '....ddd...sssddd.....',
  ],
};
const both = (rows) => ({ day: { palette: CLOUD_DAY, base: rows }, dusk: { palette: CLOUD_DUSK, base: rows } });
export const CLOUDS = { big: both(CLOUD_ROWS.big), small: both(CLOUD_ROWS.small), wisp: both(CLOUD_ROWS.wisp) };

/** A star earned by focusing: gold with a dark edge, so it shows on any desktop. */
const GOLD = { k: '#7a5320', y: '#ffd75e', w: '#fff6c9', o: '#f0a93a' };
export const STAR = {
  palette: GOLD,
  base: ['....k....', '...kyk...', 'kkkkykkkk', 'kyywwyyok', '.kywwyok.', '..kyyok..', '.kyyoyok.', '.kyokoyk.', '.kkk.kkk.'],
};
/** The same star on the strip, where a whole constellation has to fit. */
export const STAR_SMALL = { palette: GOLD, base: ['.kkk.', 'kkykk', 'kywyk', 'kkykk', '.kkk.'] };

export const MOON = {
  palette: { w: '#fffbe6', l: '#f3e8bd', s: '#d6c78f' },
  base: ['...wwww..', '.wwwl....', '.wwl.....', 'wwl......', 'wwl......', 'wwl......', 'wwwl.....', '.wwwl....', '..wwwlll.', '...llss..'],
};

/** Small birds far away. */
const BIRD = { k: '#4a5568', g: '#7d8799' };
export const BIRDS = [
  { palette: BIRD, base: ['k.....k', '.kk.kk.', '..gkg..', '.......'] },
  { palette: BIRD, base: ['.......', '..kkk..', '.kgkgk.', 'k.....k'] },
];

/** The kite of the Garden of Hope: paper in four colours, the tail is drawn by the renderer. */
export const KITE = {
  palette: { k: '#3b2a2f', r: '#d93636', R: '#ef6a5e', w: '#faf6ec', W: '#dfd6c2', g: '#4f8a3e', G: '#3b6b30', b: '#33302f', B: '#4d4846', x: '#8a6a4a' },
  base: [
    '......k......',
    '.....kxk.....',
    '....kRxWk....',
    '...kRRxwWk...',
    '..kRRRxwwWk..',
    '.kRRrrxwwwWk.',
    'kxxxxxxxxxxxk',
    '.kGgggxBBbbk.',
    '..kGggxBbbk..',
    '...kGgxBbk...',
    '...kGgxBbk...',
    '....kGxbk....',
    '....kGxbk....',
    '.....kxk.....',
    '......k......',
  ],
};
export const KITE_BOWS = [
  { palette: { r: '#d93636', d: '#9e2328' }, base: ['r...r', 'rrdrr', 'r...r'] },
  { palette: { r: '#4f8a3e', d: '#33592a' }, base: ['r...r', 'rrdrr', 'r...r'] },
];

/** One Mil: a bronze coin with an olive sprig (our own design, not a real coin). */
export const MIL = {
  palette: { k: '#5a3418', d: '#9a5f2c', b: '#c98744', l: '#e6ae6a', w: '#f8d9a0', o: '#6b4220' },
  base: [
    '....kkkkk....',
    '..kkwllbbkk..',
    '.kwlbbbbbbdk.',
    '.klbobbbobdk.',
    'kwbbbobobbbdk',
    'klboobobooddk',
    'klbbbooobbbdk',
    'klbobbobbobdk',
    'klbbooooobbdk',
    '.kbbbbobbbdk.',
    '.kdbbbobbddk.',
    '..kkdddddkk..',
    '....kkkkk....',
  ],
};

/** The first thing to grow in the garden: a young olive tied to a stick. */
const YOUNG = { d: '#43552d', o: '#6b7d45', s: '#a8b58a', w: '#d3dbbd', x: '#4a3626', b: '#7d6247', c: '#c9a678' };
const SAPLING = [
  '.....s.....',
  '...s.os....',
  '..wso.o.s..',
  '...oswso...',
  '.ws.oos.s..',
  '..osdowoo..',
  '...ooxod...',
  '.....x.c...',
  '.....xcc...',
  '.....x.c...',
  '.....b.c...',
  '....xbxc...',
];
const lean = (rows, n) => rows.map((r, y) => (y < n ? `.${r.slice(0, -1)}` : r));
export const PLANTS = { sapling: { palette: YOUNG, base: SAPLING, sway: lean(SAPLING, 4) } };

/** Houses from the shop. `y` and `w` are window light: they glow at night. */
export const HOUSES = {
  // a small wooden hut with a shingle roof and poppies at the window
  hut: {
    palette: { k: '#3e2c1e', b: '#b08a5e', l: '#c9a678', d: '#8f6c47', n: '#9a7650', r: '#b4553a', R: '#994530', q: '#7d3626', o: '#cf7050', s: '#c9b99a', S: '#a39478', t: '#4f7a5a', T: '#3b5f46', y: '#ffdf8a', w: '#fff2c4', g: '#5f9a3e', P: '#d93636', p: '#ef6a5e' },
    base: [
      '...............kkkk...............',
      '...............koRk...............',
      '..............kqrRRk..kkkkkkk.....',
      '.............kqqqqqqk..ksssk......',
      '............kqoooRqRRk.kssSk......',
      '...........krqrrrRqRRRkkssSk......',
      '..........kqqqqqqqqqqqqkSsSk......',
      '.........koqoookkkkRRqRksssk......',
      '........krrqrrrkyykRRqRRsss.......',
      '.......kqqqqqqqkyykqqqqqqqk.......',
      '......kooqooooqkkkkqRRRRqRRk......',
      '.....krrrqrrrrqrrRRqRRRRqRRRk.....',
      '....kqqqqqqqqqqqqqqqqqqqqqqqqk....',
      '...koooqooooqooooqRRRRqRRRRqRRk...',
      '..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
      '....kbbbbddbbbbbbbbbbbbbnnddnk....',
      '....kddddddddddddddddddddddddk....',
      '....klllbkkkkkkblllkkkkkkkkbbk....',
      '....kbbbkttTtTtkbbbkyykwyyknnk....',
      '....kbbbkttTtTtkbbbkyykwyyknnk....',
      '....kdddkttTtTtkdddkkkkkkkkddk....',
      '....klllkttTtTtklllkyykwyykbbk....',
      '....kbbbkttTtTtkbbbkyykwyyknnk....',
      '....kbbbkttTtytkbbbgPgpgPgpnnk....',
      '....kdddkttTtTtkddttttttttttdk....',
      '....klllkttTtTtkllttttttttttbk....',
      '....kbbbkttTtTtkbbbbbbbbnnnnnk....',
      '....kbbbkttTtTtkbbbbbbbbnnnnnk....',
      '....kkkkkkkkkkkkkkkkkkkkkkkkkk....',
    ],
  },
  // a limestone village house: a dome, a flat roof, arched windows, a painted door and a vine
  olivehouse: {
    palette: { k: '#5a4a3a', s: '#e3d3b0', h: '#f4e9cf', d: '#c4b08a', m: '#d0bc94', c: '#3f7f8c', v: '#5fa3ad', C: '#2f6470', y: '#ffdf8a', w: '#fff2c4', r: '#c8323b', g: '#3f6b35', o: '#6b7d45', O: '#a8b58a', t: '#b0683c', T: '#d18a58' },
    base: [
      '..................................kk................',
      '................................kkkkkk..............',
      '...............................khhssmmk.............',
      '............................khhhhsssssmmmk..........',
      '...........................khhhhhsssssmmmmk.........',
      '..........................khhhhhhssssssmmmmk........',
      '..........................khhhhhhssssssmmmmk........',
      '.........................khhhhhhsssssssmmmmmk.......',
      '......................kkkkkkkkkkkkkkkkkkkkkkkkkk....',
      '......................khhhhhhhhhhhhhhhhhhhhhhhhk....',
      '......................khhhhhhhhhhhhhhhhhhhhhhhhk....',
      '......................kdddddddddddddddddddddddkk....',
      '........................kssssssdssssssdssmmmmk......',
      '........................kssssssdssssssdssmmmmk......',
      '.kkkkkkkkkkkkkkkkkkkkkkkkkddskkkksdddskkkksddk......',
      '.khhhhhhhhhhhhhhhhhhhhhhhhhhkyywykhdhkyywykmmk......',
      '.khhhhhhhhhhhhhhhhhhhhhhhhsskkkkkksdskkkkkkmmk......',
      '.kdddddddddddddddddddddddssskyywyksdskyywykmmk......',
      '...kssssssdssssssdssssssddddkkkkkkdddkkkkkkddk......',
      '...krkrgrkrgrkrgrkrgrkrgdhhhhhhhhhhhhhhhhhhhmk......',
      '...kdddddddddddddddddddddssddddddddsddddddddmk......',
      '...khhhdhhhhhhdhhhhhhdhhhssssssdssssssdssmmmmk......',
      '...ksssskkkkssdssskkkksssddddowododddododddddk......',
      '...kssskyywyksdsskyywyksshhhodododddddowomdmmk......',
      '...kdddkyywykddddkyywykddsssOssskccccksssodmmk......',
      '...khhhkkkkkkhhhhkkkkkkhdssOdsskcccccckssOwmmk......',
      '...kssskyywyksssskyywyksddddOdkcccccccckddOddk......',
      '...kssskkkkkksssskkkkkksdhhhhhkvccCcccCksOmmmk......',
      '...kddhhhhhhhhddhhhhhhhhdssssskvccCcccCksmmmmk......',
      '...khhdddddddddhddddddddhssssskvccCcccCksmmmmk.kkkk.',
      '...ksssdssssssdssssssdsssdddddkvccCcycCkdddddk..tk..',
      '...ksssdssssssdssssssdssshhhdhkvccCcccCksmdmmk.kttk.',
      '...kdddddddddddddddddddddsssdskvccCcccCksmdmmkkTtttk',
      '...khhhhhhdhhhhhhdhhhhhhdsssdskvccCcccCksmdmmkkTtttk',
      '...kssssssdssssssdssssssddddddkvccCcccCkdddddkkttttk',
      '...kssssssdssssssdssssssdhhhhhkvccCcccCksmmmmk.kkkk.',
      '...kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk......',
    ],
  },
  // the jetty a house stands on when the ground is water
  jetty: {
    palette: { k: '#3e2c1e', b: '#b08a5e', l: '#c9a678', d: '#8f6c47' },
    base: [
      'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
      'dllllldllllldllllldllllldllllldllllldllllldllllldllllldl',
      'dllllldllllldllllldllllldllllldllllldllllldllllldllllldl',
      'dddddddddddddddddddddddddddddddddddddddddddddddddddddddd',
      'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
      '..kbbdk...................kbbdk..................kbbdk..',
      '..kbbdk...................kbbdk..................kbbdk..',
      '..kbbdk...................kbbdk..................kbbdk..',
      '..kbbdk...................kbbdk..................kbbdk..',
      '..kbbdk...................kbbdk..................kbbdk..',
      '..kbbdk...................kbbdk..................kbbdk..',
      '..kbbdk...................kbbdk..................kbbdk..',
      '..kbbdk...................kbbdk..................kbbdk..',
      '..kbbdk...................kbbdk..................kbbdk..',
      '..kbbdk...................kbbdk..................kbbdk..',
      '..kbbdk...................kbbdk..................kbbdk..',
      '..kbbdk...................kbbdk..................kbbdk..',
      '..kbbdk...................kbbdk..................kbbdk..',
    ],
  },
};
