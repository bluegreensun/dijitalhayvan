// The shop: what it sells and for how many Mil. Mil are only earned by
// focusing (see focus.js); they cannot be bought, sold or exchanged.
// The free accessories (garden.js) and all animals stay free.

export const PRICES = {
  strawhat: 25,
  glasses: 50,
  jasmine: 75,
  bowtie: 75,
  sunglasses: 100,
  keffiyeh2: 125,
  hut: 225,
  olivehouse: 500,
};
export const HOMES = ['hut', 'olivehouse'];
export const SHOP_ACCESSORIES = Object.keys(PRICES).filter((item) => !HOMES.includes(item));
