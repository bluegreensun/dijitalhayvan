// The sky you earn: constellations made of focus stars, and how the Garden of
// Hope grows with the hours. Pure data and functions.

/**
 * Each star earned lights the next point, in every shape at once: 5 stars finish
 * the heart, 10 the paw and so on (nothing is spent). `points` are [x, y] in
 * pixels of the picture; `lines` join two points.
 */
const loop = (from, to) => [...Array(to - from)].map((_, i) => [from + i, from + i + 1]).concat([[to, from]]);
const chain = (from, to) => [...Array(to - from)].map((_, i) => [from + i, from + i + 1]);

export const CONSTELLATIONS = {
  heart: {
    points: [[30, 40], [10, 18], [20, 4], [40, 4], [50, 18]],
    lines: [[0, 1], [1, 2], [3, 4], [4, 0], [2, 5], [5, 3]],
    bends: [[30, 13]], // corners of the lines without a star of their own
  },
  paw: {
    // the pad, then four toes on their own
    points: [[14, 36], [22, 25], [36, 25], [44, 36], [37, 45], [21, 45], [4, 21], [18, 7], [40, 7], [54, 21]],
    lines: loop(0, 5),
  },
  dove: {
    // flying to the left: head, raised wing, tail, belly, then where the wing joins
    points: [
      [0, 30], [7, 23], [15, 25], [22, 31], [20, 16], [26, 0], [38, 6], [44, 16], [48, 28], [54, 33],
      [62, 33], [76, 26], [78, 34], [74, 41], [60, 41], [46, 46], [32, 47], [18, 42], [8, 35], [35, 34],
    ],
    lines: [...loop(0, 18), [3, 19], [19, 8]],
  },
  olive: {
    // a branch: the stem first, then leaves up and down along it, then the olives
    points: [
      [2, 40], [12, 36], [22, 32], [32, 29], [42, 26], [52, 23], [62, 20], [72, 16], [82, 11], [92, 5],
      [8, 26], [16, 22], [18, 28], [30, 17], [38, 13], [38, 21], [50, 11], [58, 6], [59, 14], [70, 4],
      [78, 0], [78, 7], [20, 43], [30, 44], [28, 37], [40, 38], [50, 39], [48, 31], [60, 32], [70, 32],
      [67, 25], [80, 24], [90, 22], [86, 16], [12, 46], [36, 48], [57, 45], [77, 38], [95, 14], [100, 1],
    ],
    lines: [
      ...chain(0, 9), [9, 39],
      [1, 10], [10, 11], [11, 12], [12, 1], [3, 13], [13, 14], [14, 15], [15, 3], [5, 16], [16, 17], [17, 18], [18, 5],
      [7, 19], [19, 20], [20, 21], [21, 7], [2, 24], [24, 23], [23, 22], [22, 2], [4, 27], [27, 26], [26, 25], [25, 4],
      [6, 30], [30, 29], [29, 28], [28, 6], [8, 33], [33, 32], [32, 31], [31, 8], [1, 34], [25, 35], [28, 36], [31, 37], [9, 38],
    ],
  },
};
export const SHAPES = Object.keys(CONSTELLATIONS);
export const starsNeeded = (name) => CONSTELLATIONS[name].points.length;
export const unlocked = (name, stars) => stars >= starsNeeded(name);

/** The one constellation on the strip: the picked one, or the one being filled now. */
export function shownShape(stars, picked = null) {
  if (picked && unlocked(picked, stars)) return picked;
  return SHAPES.find((name) => !unlocked(name, stars)) ?? SHAPES[SHAPES.length - 1];
}

/** What to draw: never more points than the shape has, however many stars there are. */
export function starPicture(name, stars) {
  const { points, lines, bends = [] } = CONSTELLATIONS[name];
  const lit = Math.min(stars, points.length);
  const at = [...points, ...bends];
  const shown = (i) => (i < points.length ? i < lit : lit === points.length);
  return {
    points: points.slice(0, lit),
    rest: points.slice(lit), // places still waiting for a star
    lines: lines.filter(([a, b]) => shown(a) && shown(b)).map(([a, b]) => [...at[a], ...at[b]]),
    w: Math.max(...at.map((p) => p[0])) + 1,
    h: Math.max(...at.map((p) => p[1])) + 1,
  };
}

// ---- the garden grows ---------------------------------------------------------------
/** Focus minutes that add something to the Gaza theme for good. */
export const GROWTH = { poppies: 60, tree: 180, kite: 300, jasmine: 600, fruit: 1200 };
export const grown = (minutes) => Object.keys(GROWTH).filter((k) => minutes >= GROWTH[k]);
export const nextGrowth = (minutes) => Object.keys(GROWTH).find((k) => minutes < GROWTH[k]) ?? null;
