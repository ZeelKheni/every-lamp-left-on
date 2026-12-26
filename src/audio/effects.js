// Short sounds: things, paper, weather, the boat. Each recipe is (out, start time, options) => void.
// n = how many times this thing has been tapped, from 1.
import { midi } from './kit.js';
import { createLocal } from './local.js';

const TIN = [[1, 1, 1], [2.76, 0.4, 0.6], [4.1, 0.13, 0.35]], GLASS = [[1, 1, 1], [2.32, 0.28, 0.45]];
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16]; // ladder rungs, in the key of the music
const BOAT = [55, 59, 62]; // the three rising notes: G3 B3 D4

export function createEffects(kit, voices, tunes) {
  const { ping, hiss, brush, bell, vary, rnd } = kit;
  const wood = (out, t, hz, v = 1) => { ping(out, t, hz, 0.34 * v, 0.13, { to: hz * 0.8 }); ping(out, t, hz * 2.7, 0.1 * v, 0.06); hiss(out, t, hz * 4, 0.16 * v, 0.045, { q: 0.8 }); };
  const coin = (out, t, v = 1) => bell(out, t, vary(2050, 0.12), 0.1 * v, 0.24, GLASS);
  const key = (out, t, v = 1) => bell(out, t, vary(2300, 0.2), 0.075 * v, 0.17, TIN);
  const scratch = (out, t, d, v = 1) => brush(out, t, vary(1650, 0.1), 0.2 * v, 0.018, d * 0.4, d * 0.5, { q: 1.1, to: vary(2100, 0.1) });
  const drop = (out, t, hz, v = 1) => { ping(out, t, hz, 0.24 * v, 0.1, { to: hz * 1.9, glide: 0.07 }); ping(out, t + 0.07, hz * 1.5, 0.07 * v, 0.12, { to: hz * 2.2, glide: 0.08 }); };
  // Rusty springs and hinges: a soft wobbling tone
  const creak = (out, t, from, to, d, v = 1) => {
    const [g, end] = kit.swell(t, 0.13 * v, 0.05, d * 0.45, d * 0.5, out), f = kit.filter('bandpass', from * 3, 1.6, g), am = kit.gain(0.6, f);
    kit.osc('sine', 31, t, end, kit.gain(0.4, am.gain), 19); kit.osc('triangle', from, t, end, am, to); kit.osc('sawtooth', from * 1.01, t, end, kit.gain(0.35, am), to * 1.01);
  };
  // One ferry horn note: warm and breathy, rich enough in the middle for a phone speaker
  const horn = (out, t, note, d, v) => {
    const [g, end] = kit.swell(t, v, 0.07, d * 0.5, d * 0.5, out), f = kit.filter('lowpass', 1100, 0.5, g), hz = midi(note);
    kit.osc('triangle', hz, t, end, f); kit.osc('sawtooth', hz * 1.003, t, end, kit.gain(0.22, f)); kit.osc('sine', hz * 2.002, t, end, kit.gain(0.4, f));
  };
  const gull = (out, t, v = 1) => {
    const n = 2 + (rnd() * 2 | 0), top = vary(1250, 0.1);
    for (let i = 0; i < n; i++) {
      const at = t + i * 0.27, [g, end] = kit.swell(at, 0.075 * v * (1 - i * 0.2), 0.03, 0.05, 0.13, out), f = kit.filter('bandpass', top * 1.3, 1, g);
      const o = kit.osc('triangle', top * 0.75, at, end, f, top, 0.05); o.frequency.exponentialRampToValueAtTime(top * 0.62, end);
    }
  };
  const recipes = {
    soft: (o, t) => { ping(o, t, vary(330, 0.05), 0.24, 0.13, { a: 0.008, to: 250 }); hiss(o, t, 900, 0.09, 0.05, { a: 0.008 }); },
    knock: (o, t) => { wood(o, t, vary(260, 0.05)); wood(o, t + 0.11, 240, 0.6); },
    clank: (o, t) => bell(o, t, vary(620, 0.05), 0.24, 0.4, TIN),
    keys: (o, t) => { for (let i = 0; i < 7; i++) key(o, t + i * 0.055 + rnd() * 0.03, 1 - i * 0.09); },
    coins: (o, t) => { for (let i = 0; i < 4; i++) coin(o, t + i * 0.075 + rnd() * 0.025, 1 - i * 0.15); },
    card: (o, t) => { brush(o, t, 1500, 0.17, 0.02, 0.02, 0.09, { q: 0.7, to: 2600 }); wood(o, t + 0.1, 380, 0.35); },
    page: (o, t) => { brush(o, t, 1000, 0.17, 0.12, 0.06, 0.2, { q: 0.7, to: 2200 }); hiss(o, t + 0.34, 800, 0.16, 0.08, { a: 0.012 }); },
    paper: (o, t) => { brush(o, t, 2400, 0.15, 0.02, 0.03, 0.08, { q: 0.8 }); brush(o, t + 0.09, 1900, 0.11, 0.02, 0.02, 0.1, { q: 0.8 }); },
    crackle: (o, t) => { for (let i = 0; i < 9; i++) hiss(o, t + i * 0.035 + rnd() * 0.025, vary(1900, 0.35), 0.4 * (1 - i * 0.07), 0.05, { a: 0.004, q: 1.6 }); },
    pencil: (o, t) => { scratch(o, t, 0.12); scratch(o, t + 0.13, 0.1, 0.8); scratch(o, t + 0.25, 0.17); },
    lamp: (o, t) => { wood(o, t, 720, 0.55); wood(o, t + 0.055, 520, 0.4); ping(o, t + 0.05, 392, 0.05, 0.5, { a: 0.06 }); },
    kettle: (o, t) => {
      brush(o, t, 500, 0.13, 0.35, 0.4, 0.5, { q: 0.7, to: 1300 });
      const [g, end] = kit.swell(t + 0.35, 0.07, 0.35, 0.2, 0.35, o), w = kit.osc('sine', 900, t + 0.35, end, g, 1480, 0.5); kit.osc('sine', 7, t + 0.35, end, kit.gain(14, w.frequency));
    },
    door: (o, t) => { wood(o, t, 420, 0.4); creak(o, t + 0.07, 210, 290, 0.3, 0.7); wood(o, t + 0.46, 170, 1); hiss(o, t + 0.46, 420, 0.18, 0.12, { a: 0.008 }); },
    handle: (o, t) => { for (let i = 0; i < 3; i++) { bell(o, t + i * 0.085, vary(780, 0.06), 0.13, 0.1, TIN); wood(o, t + i * 0.085, 300, 0.4); } },
    hook: (o, t) => { bell(o, t, 1180, 0.1, 0.25, TIN); brush(o, t + 0.05, 700, 0.12, 0.07, 0.04, 0.22, { q: 0.7 }); },
    rack: (o, t) => { wood(o, t, 290, 0.9); wood(o, t + 0.075, 340, 0.55); hiss(o, t + 0.02, 600, 0.13, 0.12); },
    drip: (o, t) => { drop(o, t + 0.05, 620); drop(o, t + 0.36, 760, 0.4); },
    flame: (o, t) => { wood(o, t, 900, 0.25); wood(o, t + 0.07, 900, 0.25); brush(o, t + 0.12, 260, 0.36, 0.05, 0.08, 0.6, { q: 0.6, to: 700 }); },
    breath: (o, t) => { brush(o, t, 750, 0.19, 0.16, 0.05, 0.35, { q: 0.9, to: 480 }); ping(o, t + 0.45, 880, 0.03, 0.2, { a: 0.03, to: 1050 }); },
    sill: (o, t) => { wood(o, t, 330, 0.6); gull(o, t + 0.1); },
    radiator: (o, t, { n = 1 }) => { const hz = midi(62 + (n - 1) % 13); bell(o, t, hz, 0.26, 0.5, TIN); hiss(o, t, hz * 2, 0.07, 0.04); }, // up a semitone each tap, an octave, then again
    creak: (o, t) => { creak(o, t, 230, 165, 0.34); creak(o, t + 0.42, 170, 215, 0.24, 0.7); },
    cups: (o, t) => { wood(o, t, 180, 0.7); for (let i = 0; i < 3; i++) bell(o, t + 0.05 + i * 0.07 + rnd() * 0.02, [1320, 1570, 1180][i], 0.09 - i * 0.015, 0.2, GLASS); },
    bulb: (o, t) => { bell(o, t, 1568, 0.085, 0.5, GLASS); creak(o, t + 0.12, 420, 350, 0.3, 0.35); },
    rung: (o, t, { n = 1 }) => { const m = midi(55 + SCALE[(n - 1) % 8]); ping(o, t, m, 0.3, 0.42); ping(o, t, m * 3.93, 0.08, 0.1); hiss(o, t, 1100, 0.08, 0.03); },
    pebble: (o, t) => { [0, 0.72, 0.98, 1.16, 1.27].forEach((at, i) => wood(o, t + at * 0.8, 640 + i * 45, [0.3, 0.75, 0.5, 0.32, 0.2][i])); },
    squeak: (o, t) => { creak(o, t, 460, 640, 0.13); creak(o, t + 0.17, 620, 430, 0.16, 0.8); hiss(o, t, 300, 0.2, 0.12, { a: 0.015 }); },
    leaf: (o, t) => { for (let i = 0; i < 4; i++) brush(o, t + i * 0.085, vary(1700, 0.2), 0.12 - i * 0.02, 0.025, 0.01, 0.06, { q: 0.7 }); ping(o, t, 280, 0.14, 0.18, { a: 0.012, to: 370, glide: 0.12 }); },
    rattle: (o, t) => { for (let i = 0; i < 6; i++) hiss(o, t + i * 0.075, i % 2 ? 1300 : 1700, 0.5 - i * 0.05, 0.08, { q: 1.6 }); },
    block: (o, t) => { wood(o, t, 470, 0.9); wood(o, t + 0.16, 560, 0.5); wood(o, t + 0.26, 590, 0.3); },
    toy_squeak: (o, t) => { ping(o, t, 700, 0.13, 0.16, { a: 0.015, type: 'triangle', to: 1050, glide: 0.09 }); ping(o, t + 0.17, 980, 0.1, 0.16, { a: 0.015, type: 'triangle', to: 640, glide: 0.13 }); },
    shoe: (o, t) => { wood(o, t, 235, 1); hiss(o, t, 520, 0.24, 0.09, { a: 0.008 }); wood(o, t + 0.13, 270, 0.6); },
    suitcase: (o, t) => { wood(o, t, 165, 0.8); bell(o, t + 0.08, 950, 0.09, 0.12, TIN); bell(o, t + 0.17, 1010, 0.08, 0.12, TIN); },
    boat_paper: (o, t) => { brush(o, t, 2000, 0.13, 0.02, 0.02, 0.08, { q: 0.8 }); [62, 67].forEach((m, i) => ping(o, t + 0.08 + i * 0.09, midi(m + 12), 0.07, 0.25, { a: 0.01 })); },
    drag: (o, t) => brush(o, t, 520, 0.2, 0.06, 0.06, 0.18, { q: 0.8, to: 380 }),
    pull: (o, t, { n = 1 }) => { brush(o, t, 420 + n * 90, 0.24, 0.04, 0.07, 0.13, { q: 0.8, to: 600 + n * 120 }); wood(o, t + 0.17, 180 + n * 30, 0.6); },
    sweep: (o, t) => { brush(o, t, 350, 0.1, 1, 0.3, 1.5, { q: 0.6, to: 1500 }); [67, 71, 74, 76, 79].forEach((m, i) => ping(o, t + 0.7 + i * 0.42, midi(m), 0.1, 0.35, { a: 0.012 })); },
    gull: (o, t) => gull(o, t),
    thunder: (o, t) => {
      brush(o, t, 420, 0.42, 0.06, 0.12, 0.9, { type: 'lowpass', q: 0.4, to: 180 });
      for (let i = 0; i < 5; i++) brush(o, t + 0.25 + i * 0.33 + rnd() * 0.15, vary(260, 0.25), 0.34 - i * 0.055, 0.12, 0.08, 0.7, { q: 0.7, to: 150 });
    },
    boat_notes: (o, t, { far = false }) => { // far: the boat has already left
      const out = far ? kit.filter('lowpass', 620, 0.4, kit.gain(0.55, o)) : o;
      BOAT.forEach((m, i) => { horn(out, t + i * 0.42, m, i === 2 ? 1.1 : 0.5, 0.2); horn(out, t + i * 0.42 + 0.36, m, 0.6, 0.035); });
    },
    giggle: (o, t, x) => voices.giggle(o, t, x), yawn: (o, t, x) => voices.yawn(o, t, x), snore: (o, t) => voices.snore(o, t),
    // used by the room itself, not by content
    tick: (o, t, { n = 0, v = 1 }) => { ping(o, t, n % 2 ? 1150 : 1480, 0.1 * v, 0.035, { a: 0.004 }); hiss(o, t, n % 2 ? 1700 : 2200, 0.13 * v, 0.022, { a: 0.004, q: 1.5 }); },
    raindrop: (o, t, { v = 1 }) => drop(o, t, vary(900, 0.3), 0.16 * v),
    bucket: (o, t) => { drop(o, t, 480, 0.4); bell(o, t, 540, 0.03, 0.25, TIN); },
    farGull: (o, t, { v = 1 }) => gull(o, t, v),
  };
  for (const who of ['you', 'mum', 'dad', 'posy', 'gramps']) {
    recipes[`murmur_${who}`] = (o, t, x) => voices.murmur(o, t, who, x);
    recipes[`hum_${who}`] = (o, t, x) => voices.hum(o, t, who, x);
  }
  return Object.assign(recipes, createLocal(kit, { wood, creak, drop, scratch, TIN, GLASS }, tunes));
}
