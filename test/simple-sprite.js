// A tiny animal in the simple format (see sprites/animals.js): legs, automatic
// light and outlines. The game's own animals are all detailed ones now, but the
// simple way still works for anyone adding an animal.
export const SIMPLE = {
  palette: { k: '#2a2320', y: '#f9d85c', o: '#f28c28', e: '#2a2320' },
  legRows: 2,
  flat: 'o',
  base: [
    '..kkkkk.',
    '.kyyyyyk',
    '.kyyyeyk',
    '.kyyyeyo',
    'kyyyyyk.',
    '.kkkkk..',
    '..k..k..',
    '..k..k..',
  ],
  step: { 6: '...kk...', 7: '...kk...' },
};
