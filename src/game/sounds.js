// Tiny 8-bit sounds, made by code (no sound files, nothing to license).
// A sound is { wave, vol, notes: [[fromHz, toHz, start, duration], ...] }:
// each note slides from fromHz to toHz. wave 'noise' ignores the pitch.
// src/renderer/sound.js plays them with Web Audio.

const s = (wave, notes, vol = 0.18) => ({ wave, vol, notes });

/** Each animal's voice, played when you click it. */
export const VOICES = {
  cat: s('triangle', [[600, 900, 0, 0.12], [900, 520, 0.12, 0.2]], 0.25), // meow
  dog: s('square', [[240, 160, 0, 0.08], [240, 150, 0.14, 0.09]], 0.12), // woof woof
  fox: s('square', [[700, 1100, 0, 0.07], [750, 1150, 0.11, 0.07]], 0.1), // yip yip
  horse: s('triangle', [[500, 720, 0, 0.07], [720, 450, 0.07, 0.07], [450, 680, 0.14, 0.07], [680, 380, 0.21, 0.12]], 0.25), // neigh
  chicken: s('square', [[420, 300, 0, 0.05], [520, 340, 0.08, 0.05], [460, 300, 0.16, 0.06]], 0.1), // cluck
  duck: s('sawtooth', [[360, 300, 0, 0.12], [340, 280, 0.16, 0.12]], 0.1), // quack quack
  parrot: s('square', [[1200, 1600, 0, 0.06], [1600, 900, 0.07, 0.09]], 0.08), // squawk
  bee: s('sawtooth', [[190, 210, 0, 0.18], [210, 185, 0.18, 0.18]], 0.07), // bzzz
  fish: s('sine', [[300, 900, 0, 0.1]], 0.3), // bloop
  dolphin: s('sine', [[1200, 2000, 0, 0.12], [2000, 1400, 0.12, 0.1], [1400, 2200, 0.24, 0.08]], 0.18), // eee-eee
  rabbit: s('sine', [[1500, 1800, 0, 0.05], [1500, 1900, 0.08, 0.05]], 0.2), // squeak
  pig: s('square', [[170, 120, 0, 0.12], [180, 120, 0.17, 0.12]], 0.12), // oink oink
  sheep: s('sawtooth', [[420, 400, 0, 0.08], [400, 430, 0.08, 0.08], [430, 390, 0.16, 0.08], [390, 370, 0.24, 0.1]], 0.08), // baa-a-a
  frog: s('square', [[260, 200, 0, 0.06], [260, 180, 0.1, 0.08]], 0.12), // rib-bit
};

/** Sounds of things happening. */
export const EFFECTS = {
  chomp: s('square', [[180, 120, 0, 0.04], [170, 110, 0.14, 0.04], [180, 120, 0.28, 0.04]], 0.1),
  yum: s('triangle', [[660, 880, 0, 0.08], [880, 1320, 0.09, 0.1]], 0.2),
  kick: s('square', [[200, 520, 0, 0.1]], 0.1), // boing
  splash: s('noise', [[0, 0, 0, 0.3]], 0.15),
  whoosh: s('noise', [[0, 0, 0, 0.15]], 0.06),
  land: s('sine', [[150, 60, 0, 0.1]], 0.35), // thud
};

/** A sad pet sounds a little lower. */
export const SAD_PITCH = 0.8;

/** Length of a sound in seconds. */
export const soundLength = (sound) => Math.max(...sound.notes.map(([, , start, d]) => start + d));
