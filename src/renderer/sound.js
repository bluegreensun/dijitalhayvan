// Plays the 8-bit sounds from game/sounds.js with Web Audio.
import { soundLength } from '../game/sounds.js';

let ctx = null;
let noise = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    // one second of white noise, reused for splashes and whooshes
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** Browsers only allow sound after a click: call this from input handlers. */
export const unlockAudio = () => audio();

/** Play a sound; `pitch` multiplies every frequency. */
export function play(sound, pitch = 1) {
  const ac = audio();
  if (!ac || !sound) return;
  const t0 = ac.currentTime + 0.01;
  const out = ac.createGain();
  out.gain.value = sound.vol;
  out.connect(ac.destination);
  for (const [from, to, start, d] of sound.notes) {
    const env = ac.createGain();
    // quick attack and release, so notes do not click
    env.gain.setValueAtTime(0, t0 + start);
    env.gain.linearRampToValueAtTime(1, t0 + start + 0.01);
    env.gain.setValueAtTime(1, t0 + start + Math.max(0.01, d - 0.03));
    env.gain.linearRampToValueAtTime(0, t0 + start + d);
    env.connect(out);
    let src;
    if (sound.wave === 'noise') {
      src = ac.createBufferSource();
      src.buffer = noise;
    } else {
      src = ac.createOscillator();
      src.type = sound.wave;
      src.frequency.setValueAtTime(from * pitch, t0 + start);
      src.frequency.linearRampToValueAtTime(to * pitch, t0 + start + d);
    }
    src.connect(env);
    src.start(t0 + start);
    src.stop(t0 + start + d + 0.02);
  }
  setTimeout(() => out.disconnect(), (soundLength(sound) + 0.2) * 1000);
}
