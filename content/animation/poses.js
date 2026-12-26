// Looping poses. Each holds for as long as a beat needs it.
import { clip, k, wave, breath, TALL, KID, ROUND, TOT, MID } from './bake.js';

export const SIT = { lL: [-80, 82], lR: [-74, 78] };
export const KNEEL = { lL: [8, 84], lR: [-80, 82] };
const loop = (dur, f) => clip(dur, true, f);

// One recipe, several builds: legs differ too much for one set of numbers to reach the floor.
const sit = sk => loop(6.4, t => ({ sk, ...SIT, s: breath(t, 3.2), b: -2, h: 3 + 2 * wave(t, 6.4), aL: [-18, -30], aR: [-22 + wave(t, 3.2), -34] }));
const kneel = sk => loop(3.2, t => ({ sk, ...KNEEL, s: breath(t, 3.2), b: 5 + 0.6 * wave(t, 3.2), h: 3 + 1.5 * wave(t, 3.2, -0.1), aL: [-8, -34], aR: [-48 + 2 * wave(t, 3.2), -30] }));
const floor = (ry, lL, lR) => loop(6.4, t => ({ flat: true, ry, lL, lR, s: breath(t, 3.2), b: -5, h: 6 + 2 * wave(t, 6.4), aL: [10, -22], aR: [-32 + wave(t, 3.2), -24] }));
const lie = ry => loop(6.4, t => ({ rr: -90, rx: 46, ry, s: breath(t, 3.2, 0.01), h: 5 + wave(t, 6.4), aL: [-10, -30 + wave(t, 3.2)], aR: [-22, -64 + wave(t, 3.2)], lL: [-6, 14], lR: [-24, 44] }));
const crawl = (sk, lean, ry) => loop(1, t => ({ sk, ry, side: 1, b: lean + 2 * wave(t, 0.5), h: 12 - lean + 3 * wave(t, 0.5, 0.1), lL: [-10 * wave(t, 1), 97 + 10 * wave(t, 1)], lR: [10 * wave(t, 1), 97 - 10 * wave(t, 1)], aL: [-22 + 13 * wave(t, 1), -72], aR: [-22 - 13 * wave(t, 1), -72] }));

export const poses = {
  // Standing. Same breath, different person.
  idle: loop(3.2, t => ({ s: breath(t, 3.2), b: 0.5 * wave(t, 3.2), h: wave(t, 3.2, -0.12), aL: [6 + wave(t, 3.2), -8], aR: [-6 - wave(t, 3.2), -10] })),
  // You: belly out, arms a little away, rocking from foot to foot, looks up at people
  idle_you: loop(4.4, t => ({ s: breath(t, 2.2), bx: 1.1 * wave(t, 4.4), b: -2 + 1.5 * wave(t, 4.4), h: -4 + 3 * wave(t, 4.4, -0.1), aL: [20 + 3 * wave(t, 2.2), 6], aR: [-20 - 3 * wave(t, 2.2, 0.1), -8] })),
  // Mum: leaning into the next job, one hand on her hip, the other busy
  idle_mum: loop(6.4, t => ({ sk: TALL, s: breath(t, 3.2), bx: 0.8, b: 2 + 0.5 * wave(t, 3.2), h: 1 + 1.5 * wave(t, 6.4), aL: [36, -84 + wave(t, 3.2)], aR: [-14, -38 - 5 * wave(t, 6.4, 0.2)], lR: [-6, 10] })),
  // Dad: too tall for the room; hips forward, one hand in his pocket, slow drift
  idle_dad: loop(6.4, t => ({ sk: TALL, s: breath(t, 3.2), bx: 1.2 + 0.6 * wave(t, 6.4), b: -2, h: 5 + 1.5 * wave(t, 6.4, 0.15), aL: [5 + 1.5 * wave(t, 3.2), -12], aR: [-20, 42] })),
  // Posy: never still; elbows out, fists on hips, a quick double bounce
  idle_posy: loop(4.4, t => {
    const j = k(t, [[2.2, 0], [2.4, 1], [2.6, 0], [2.8, 1], [3.1, 0]]);
    return { s: breath(t, 2.2), b: -2 + wave(t, 4.4), bx: 0.8 * wave(t, 4.4), h: 3 * wave(t, 4.4, -0.1) - 4 * j, pl: 4 * wave(t, 4.4, -0.25) + 8 * j, aL: [42 + 3 * j, -88], aR: [-42 - 3 * j, 88], lL: [-10 * j, 20 * j], lR: [-10 * j, 20 * j] };
  }),
  // Gramps: hands folded on his coat, weight back on his heels
  idle_gramps: loop(6.4, t => ({ s: breath(t, 3.2, 0.014), b: -1.5 + 0.8 * wave(t, 6.4), keys: 3 * wave(t, 6.4, -0.2), h: 3 + 2 * wave(t, 6.4, -0.15), aL: [20, -82 + wave(t, 3.2)], aR: [-20, 82 - wave(t, 3.2)] })),
  // For sad scenes: half the movement, head low
  quiet: loop(6.4, t => ({ s: breath(t, 3.2, 0.006), b: 1, h: 7 + 0.6 * wave(t, 6.4), aL: [2, -6], aR: [-2, -8] })),

  hold: loop(3.2, t => ({ s: breath(t, 3.2), bx: 0.9 * wave(t, 3.2), b: -2 + wave(t, 3.2), h: 9 + 2 * wave(t, 3.2, -0.1), aL: [14, -98 + 2 * wave(t, 3.2)], aR: [-16, 96 + 2 * wave(t, 3.2)] })),
  sit: sit(MID), sit_gramps: sit(ROUND), sit_kid: sit(KID),
  kneel: kneel(MID), kneel_kid: kneel(KID),
  // Legs stretched out along the floor or a mattress
  sit_floor: floor(30, [-80, 4], [-74, 2]), sit_floor_tot: floor(15, [-66, 6], [-58, 2]),
  // Flat on the back, head to the left, for a figure drawn upright. Knees up a little.
  lie: lie(-14), lie_tot: lie(-22),
  // For the baby as drawn (loaf or on all fours): no body turn, only small kicks and breath
  cot: loop(4.4, t => ({ flat: true, s: breath(t, 2.2, 0.018), h: 3 * wave(t, 4.4), aL: [6 * wave(t, 2.2), 0], aR: [-8 + 10 * wave(t, 2.2, 0.3), 0], lL: [7 * k(t, [[1, 0], [1.2, 1], [1.5, 0]]), 0], lR: [-7 * k(t, [[1.3, 0], [1.5, 1], [1.9, 0]]), 0] })),
  // Baby drawn on all fours: opposite hand and knee
  crawl: loop(1, t => ({ flat: true, ry: -0.8 - 0.8 * wave(t, 0.5), b: 1.5 * wave(t, 1), h: 4 * wave(t, 0.5, 0.1), aL: [15 * wave(t, 1), -8 - 8 * wave(t, 1, 0.25)], aR: [-15 * wave(t, 1), -8 + 8 * wave(t, 1, 0.25)], lL: [-13 * wave(t, 1), 4 + 4 * wave(t, 1, 0.25)], lR: [13 * wave(t, 1), 4 - 4 * wave(t, 1, 0.25)] })),
  // The same for anyone drawn upright: age 1 and older
  crawl_big: crawl(KID, 60, -4), crawl_tot: crawl(TOT, 52, -8),
};
