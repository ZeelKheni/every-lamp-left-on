// What belongs to one country, one life shape or one small thing. Built by effects.js with its tools; recipes are (out, start, options).
// A name with _us, _it or _jp replaces the plain one while that country is on stage (mix.js picks it).
import { midi } from './kit.js';

const CHINA = [[1, 1, 1], [2.32, 0.3, 0.5], [3.9, 0.1, 0.25]], BOWL = [[1, 1, 1], [2.6, 0.45, 0.5], [4.6, 0.1, 0.2]];
const TOWER = [[0.5, 0.4, 1.3], [1, 1, 1], [1.19, 0.5, 0.8], [2, 0.35, 0.5]];

export function createLocal(kit, { wood, creak, drop, scratch, TIN, GLASS }, tunes) {
  const { ping, hiss, brush, bell, vary, rnd, swell, osc, filter, gain } = kit;
  const slide = (o, t, hz, d, v = 1) => { brush(o, t, hz, 0.22 * v, 0.06, d * 0.5, d * 0.4, { q: 0.9, to: hz * 1.35 }); for (let i = 0; i < 4; i++) wood(o, t + 0.04 + i * d * 0.2, 210 + i * 12, 0.12 * v); };
  const flame = (o, t, hz, d, v) => brush(o, t, hz, v, 0.05, 0.08, d, { q: 0.6, to: hz * 2.6 });
  // Three notes of a life shape: the object it is about, in the key of the tune, as long as the boat's
  const three = (notes, play, gap = 0.42) => (o, t, x) => notes.forEach((n, i) => play(o, t + i * gap, n, i === 2 ? 1.2 : 0.6, x));

  return {
    // ---- places and things that differ; the plain name is for the UK
    bell: (o, t) => bell(o, t, 1046, 0.12, 0.6, TIN),
    bell_us: (o, t) => { bell(o, t, 659, 0.2, 1, GLASS); bell(o, t + 0.42, 523, 0.2, 1.3, GLASS); },
    bell_it: (o, t) => { for (let i = 0; i < 9; i++) bell(o, t + i * 0.055, 1180, 0.1, 0.16, TIN); },
    bell_jp: (o, t) => { for (const at of [0, 0.07, 0.34, 0.41]) bell(o, t + at, vary(1980, 0.01), 0.1, 0.4, GLASS); }, // a bicycle in the shelter

    floor: (o, t) => { wood(o, t, 190, 0.8); },
    floor_us: (o, t) => { wood(o, t, 135, 1); hiss(o, t, 300, 0.2, 0.12, { a: 0.008 }); creak(o, t + 0.09, 190, 150, 0.22, 0.5); }, // hollow boards
    floor_it: (o, t) => { ping(o, t, vary(1050, 0.04), 0.2, 0.045); ping(o, t, 410, 0.2, 0.06); hiss(o, t, 2100, 0.2, 0.03, { q: 0.8 }); }, // cement tile
    floor_jp: (o, t) => { ping(o, t, 170, 0.2, 0.1, { a: 0.012, to: 120 }); brush(o, t, 640, 0.3, 0.03, 0.03, 0.15, { q: 0.8, to: 480 }); }, // woven mat

    door_us: (o, t) => { bell(o, t, 860, 0.1, 0.09, TIN); wood(o, t + 0.03, 430, 0.5); creak(o, t + 0.1, 330, 420, 0.22, 0.6); wood(o, t + 0.42, 240, 1); hiss(o, t + 0.42, 700, 0.2, 0.09); },
    door_it: (o, t) => { bell(o, t, 390, 0.2, 0.22, TIN); bell(o, t + 0.11, 340, 0.14, 0.2, TIN); wood(o, t + 0.36, 112, 1.4); brush(o, t + 0.37, 240, 0.3, 0.02, 0.05, 0.5, { q: 0.6 }); }, // iron latch, stone stairs behind
    door_jp: (o, t) => { slide(o, t, 820, 0.42); wood(o, t + 0.45, 360, 0.7); },
    flame_us: (o, t) => { for (let i = 0; i < 5; i++) wood(o, t + i * 0.085, 1150, 0.22); flame(o, t + 0.42, 230, 0.55, 0.4); },
    flame_it: (o, t) => { scratch(o, t, 0.2, 1.1); flame(o, t + 0.2, 420, 0.4, 0.3); bell(o, t + 0.5, 560, 0.09, 0.2, TIN); }, // a match, and the coffee pot set down
    flame_jp: (o, t) => { wood(o, t, 520, 0.7); wood(o, t + 0.09, 700, 0.5); flame(o, t + 0.13, 620, 0.32, 0.22); },
    lamp_us: (o, t) => { for (let i = 0; i < 3; i++) bell(o, t + i * 0.035, 1700 + i * 130, 0.05, 0.06, TIN); wood(o, t + 0.13, 640, 0.6); bell(o, t + 0.17, 820, 0.05, 0.4, CHINA); }, // bead chain, ceramic foot
    lamp_it: (o, t) => { creak(o, t, 520, 700, 0.13, 0.9); creak(o, t + 0.16, 560, 760, 0.12, 0.7); wood(o, t + 0.32, 330, 0.6); }, // pulley
    lamp_jp: (o, t) => { brush(o, t, 1300, 0.17, 0.03, 0.03, 0.13, { q: 0.7 }); wood(o, t + 0.12, 460, 0.45); ping(o, t + 0.12, 294, 0.07, 0.5, { a: 0.05 }); }, // paper
    treasure: (o, t) => { bell(o, t, 980, 0.16, 0.4, CHINA); bell(o, t + 0.1, 1040, 0.07, 0.25, CHINA); },
    treasure_us: (o, t) => { bell(o, t, 370, 0.24, 0.6, BOWL); hiss(o, t, 800, 0.1, 0.04); }, // a big mixing bowl
    treasure_it: (o, t) => { for (let i = 0; i < 4; i++) bell(o, t + i * 0.075 + rnd() * 0.02, [1760, 2093, 1568, 1975][i], 0.1 - i * 0.015, 0.22, CHINA); }, // cups on saucers
    treasure_jp: (o, t) => { ping(o, t, 740, 0.24, 0.16, { to: 710 }); ping(o, t, 1690, 0.07, 0.07); wood(o, t + 0.02, 300, 0.4); }, // thick clay, mended

    low_door: (o, t) => { wood(o, t, 300, 0.6); wood(o, t + 0.12, 160, 1); },
    low_door_us: (o, t) => { creak(o, t, 420, 620, 0.2, 0.7); wood(o, t + 0.28, 290, 1); hiss(o, t + 0.28, 1500, 0.25, 0.06); wood(o, t + 0.42, 300, 0.45); }, // screen door, slaps twice
    low_door_it: (o, t) => { creak(o, t, 130, 105, 0.4, 1.1); wood(o, t + 0.48, 125, 1.3); wood(o, t + 0.5, 270, 0.7); brush(o, t + 0.49, 200, 0.25, 0.02, 0.06, 0.55, { q: 0.6 }); },
    low_door_jp: (o, t) => { slide(o, t, 1250, 0.34, 0.9); bell(o, t + 0.4, 700, 0.12, 0.14, TIN); },
    low_light: (o, t) => { wood(o, t, 800, 0.5); ping(o, t + 0.05, 240, 0.09, 0.6, { a: 0.05 }); },
    low_light_us: (o, t) => { wood(o, t, 900, 0.5); for (const at of [0.08, 0.2, 0.26]) brush(o, t + at, 480, 0.12, 0.01, 0.02, 0.05, { q: 3 }); ping(o, t + 0.3, 240, 0.12, 0.6, { a: 0.05, type: 'triangle' }); }, // a tube that needs three tries
    low_light_it: (o, t) => { bell(o, t, 620, 0.12, 0.35, TIN); creak(o, t + 0.1, 360, 300, 0.35, 0.5); }, // iron lantern swings
    low_light_jp: (o, t) => { wood(o, t, 610, 0.5); ping(o, t + 0.05, 880, 0.07, 0.45, { a: 0.03 }); ping(o, t + 0.05, 440, 0.07, 0.6, { a: 0.03 }); },
    low_sign: (o, t) => { wood(o, t, 340, 0.8); wood(o, t + 0.1, 320, 0.4); },
    low_sign_us: (o, t) => { bell(o, t, 480, 0.2, 0.16, TIN); hiss(o, t, 1100, 0.2, 0.05); bell(o, t + 0.16, 450, 0.12, 0.14, TIN); }, // letter box flap
    low_sign_it: (o, t) => { for (let i = 0; i < 3; i++) bell(o, t + i * 0.09, 880 - i * 70, 0.13, 0.12, TIN); wood(o, t, 420, 0.4); },
    low_sign_jp: (o, t) => { wood(o, t, 520, 0.7); bell(o, t + 0.09, 1240, 0.07, 0.1, TIN); wood(o, t + 0.2, 480, 0.4); },
    gull_us: (o, t, { v = 1 }) => { ping(o, t, 1900, 0.1 * v, 0.22, { a: 0.02, to: 1840 }); ping(o, t + 0.3, 1500, 0.1 * v, 0.3, { a: 0.02, to: 1470 }); }, // small bird, two notes
    gull_it: (o, t, { v = 1 }) => { for (let i = 0; i < 3; i++) { const at = t + i * 0.17 + rnd() * 0.05, [g, end] = swell(at, 0.075 * v, 0.03, 0.05, 0.09, o); osc('triangle', vary(2700, 0.06), at, end, g, 2250); } }, // swifts
    gull_jp: (o, t, { v = 1 }) => { for (let i = 0; i < 4; i++) ping(o, t + i * 0.12, vary(2250, 0.05), 0.09 * v, 0.07, { a: 0.012, to: 2650 }); }, // sparrows

    // ---- far away in the street; mix.js decides when
    crickets: (o, t, { v = 1 }) => { const hz = vary(3400, 0.03); for (let i = 0; i < 4; i++) ping(o, t + i * 0.055, hz, 0.085 * v, 0.03, { a: 0.012 }); },
    train: (o, t, { v = 1 }) => { for (const [at, d] of [[0, 1.1], [1.5, 2]]) { const [g, end] = swell(t + at, 0.1 * v, 0.25, d * 0.5, d * 0.6, o), f = filter('lowpass', 900, 0.4, g); for (const n of [62, 65.9, 69, 74]) osc('sawtooth', midi(n) * 0.75, t + at, end, gain(0.4, f), midi(n) * 0.735); } },
    slap: (o, t, { v = 1 }) => { creak(o, t, 420, 600, 0.25, 0.35 * v); wood(o, t + 0.34, 280, 0.6 * v); wood(o, t + 0.47, 290, 0.25 * v); },
    scooter: (o, t, { v = 1 }) => {
      const [g, end] = swell(t, 0.17 * v, 1.5, 0.3, 1.9, o), f = filter('lowpass', 900, 0.8, g), am = gain(0.6, f), s = osc('sawtooth', 96, t, end, am, 142, 1.5);
      s.frequency.exponentialRampToValueAtTime(104, end); osc('sine', 23, t, end, gain(0.35, am.gain), 31); osc('square', 193, t, end, gain(0.12, am), 260);
    },
    plates: (o, t, { v = 1 }) => { const n = 3 + (rnd() * 4 | 0); for (let i = 0; i < n; i++) bell(o, t + i * 0.16 + rnd() * 0.08, kit.pick([1240, 1410, 1660, 1870]), 0.05 * v, 0.16, CHINA); },
    tower: (o, t, { v = 1 }) => { bell(o, t, 415, 0.13 * v, 3.2, TOWER); },
    crossing: (o, t, { v = 1 }) => { for (let i = 0; i < 9; i++) bell(o, t + i * 0.36, i % 2 ? 698 : 784, 0.075 * v * Math.min(1, (i + 2) / 4, (10 - i) / 4), 0.26, GLASS); },
    cicada: (o, t, { v = 1 }) => {
      const [g, end] = swell(t, 0.2 * v, 0.9, 1.6, 1.5, o), am = gain(0.55, g), f = filter('bandpass', vary(3100, 0.05), 5, am);
      kit.noise(t, end, f); osc('sine', 7.5, t, end, gain(0.4, am.gain), 10);
    },
    eaves: (o, t, { v = 1 }) => { drop(o, t, vary(560, 0.25), 0.34 * v); wood(o, t + 0.01, vary(720, 0.2), 0.13 * v); }, // rain falling off a roof edge

    // ---- hands
    globe_tick: (o, t) => { ping(o, t, vary(980, 0.03), 0.16, 0.035, { a: 0.004 }); ping(o, t, 420, 0.12, 0.05); },
    hold: (o, t, { n = 0 }) => n ? [67, 74].forEach((m, i) => ping(o, t + i * 0.09, midi(m), 0.16, 0.5, { a: 0.02 })) : (brush(o, t, 420, 0.2, 0.25, 0.1, 0.5, { q: 0.8, to: 700 }), ping(o, t, midi(55), 0.13, 0.8, { a: 0.2 })),
    rub: (o, t, { n = 1 }) => { brush(o, t, 620 + n * 70, 0.22, 0.05, 0.04, 0.11, { q: 0.9, to: 900 + n * 80 }); brush(o, t + 0.15, 820 + n * 70, 0.16, 0.04, 0.03, 0.1, { q: 0.9, to: 600 }); },
    flick: (o, t) => { brush(o, t, 520, 0.26, 0.05, 0.02, 0.2, { q: 1, to: 1900 }); ping(o, t, 330, 0.12, 0.18, { a: 0.01, to: 620, glide: 0.14 }); },

    // ---- small things that came with the life shapes and cards
    buzz: (o, t) => { for (const at of [0, 0.36]) { const [g, end] = swell(t + at, 0.16, 0.02, 0.18, 0.05, o); osc('sawtooth', 148, t + at, end, filter('lowpass', 1000, 0.5, g)); wood(o, t + at, 380, 0.25); } },
    china: (o, t) => { bell(o, t, 1480, 0.14, 0.16, CHINA); bell(o, t + 0.11, 1390, 0.07, 0.12, CHINA); },
    tin: (o, t) => { bell(o, t, 540, 0.2, 0.2, TIN); for (let i = 0; i < 4; i++) wood(o, t + 0.07 + i * 0.06, 700 + i * 60, 0.3 - i * 0.05); },
    clock: (o, t) => { wood(o, t, 620, 0.7); wood(o, t + 0.4, 480, 0.6); bell(o, t + 0.4, 392, 0.09, 0.9, TIN); },
    cloth: (o, t) => { brush(o, t, 520, 0.24, 0.06, 0.03, 0.14, { q: 0.7, to: 760 }); brush(o, t + 0.2, 700, 0.16, 0.05, 0.02, 0.16, { q: 0.7, to: 430 }); },
    beans: (o, t) => { for (let i = 0; i < 9; i++) wood(o, t + i * 0.045 + rnd() * 0.03, vary(1050, 0.25), 0.4 - i * 0.03); },
    sparkle: (o, t) => { for (let i = 0; i < 12; i++) hiss(o, t + i * 0.05 + rnd() * 0.04, vary(2300, 0.3), 0.36, 0.05, { a: 0.004, q: 1.6 }); },
    instrument: (o, t, { country }) => { const b = tunes.band(country); [67, 71].forEach((n, i) => b.lead(o, t + i * 0.24, n, 0.16, 1, 0.22)); },

    // ---- echoes, one per life shape
    echo_ring: three([74, 74, 79], (o, t, n, d) => { for (let i = 0; i < 4; i++) bell(o, t + i * 0.06, midi(n), 0.12, d * 0.5, GLASS); }),
    echo_finger: three([86, 83, 79], (o, t, n, d) => bell(o, t, midi(n), 0.16, d, CHINA)),
    echo_tin: three([67, 62, 67], (o, t, n, d) => { bell(o, t, midi(n), 0.18, d * 0.6, TIN); wood(o, t, 420, 0.4); }),
    echo_note: three([67, 71, 78], (o, t, n, d, x) => tunes.band(x.country).lead(o, t, n, 0.2, d + 0.5, d * 0.7)),
    echo_tree: three([55, 62, 71], (o, t, n, d) => { tunes.wooden(o, t, n, 0.18, d); brush(o, t, 1500, 0.07, 0.08, 0.05, 0.25, { q: 0.7 }); }),
    echo_clock: three([62, 58, 55], (o, t, n, d) => { bell(o, t, midi(n), 0.17, d * 1.3, TOWER); wood(o, t, 520, 0.25); }),
  };
}
