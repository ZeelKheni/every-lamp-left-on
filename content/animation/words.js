// Clips for the act words (content/actwords.json) and the places (content/blocking.json). Same rules as acts.js.
import { clip, k, wave, breath, TALL, KID, TOT } from './bake.js';

const loop = (dur, f) => clip(dur, true, f);
const LAP = { lL: [-78, 74], lR: [-70, 66] };
const listen = (ry, lL, lR) => loop(6.4, t => ({ flat: true, ry, lL, lR, s: breath(t, 3.2), b: 6, h: 8 + 2 * wave(t, 6.4), aL: [14, -30], aR: [-74, -118] }));
const high = (sk, ry) => loop(4.4, t => ({ flat: true, rx: -16, ry, sk, lL: [-76 + 5 * wave(t, 2.2), 74], lR: [-68, 68 + 9 * wave(t, 1.1)], s: breath(t, 2.2), b: -1, h: -3 + 3 * wave(t, 4.4), aL: [20, 4], aR: [-22, -20] }));

export const words = {
  // Leans down and wraps both arms; the head drops onto a shoulder. Reaches a child from above and an adult round the middle.
  embrace: loop(6.4, t => {
    const c = k(t, [[0, 0], [0.35, 1.06], [0.6, 1]]), sq = Math.max(0, wave(t, 3.2));
    return { s: breath(t, 3.2), rx: 5 * c, bx: 2 * c, b: 23 * c + 1.5 * wave(t, 3.2), h: 6 * c + 2 * wave(t, 6.4), lL: [12 * c, 0], lR: [-10 * c, 18 * c], aL: [-34 * c, (-22 - 6 * sq) * c], aR: [-46 * c, (-6 + 10 * sq) * c] };
  }),
  // Doubles over, slaps a knee, rocks back, again
  guffaw: loop(1.6, t => {
    const f = 0.5 - 0.5 * Math.cos(t / 1.6 * 2 * Math.PI), j = wave(t, 0.4);
    return { b: -11 + 30 * f, h: -12 + 14 * f + 3 * j, hy: 0.6 * j, ay: 0.7 * j, bx: 2 - 3 * f, lL: [4 * f, 12 * f], lR: [-22 * f, 34 * f], aL: [12, -78 - 8 * j], aR: [-24 - 18 * f, -70 + 62 * f] };
  }),
  // The drawing swings round like a paper card, then stands with arms folded and head down.
  turn_back: loop(12, t => {
    const f = k(t, [[0, 1], [0.12, 1], [0.4, -1]]), c = k(t, [[0.3, 0], [0.65, 1]]);
    return { flip: Math.abs(f) < 0.12 ? 0.12 * Math.sign(f || 1) : f, s: breath(t, 4, 0.008), b: 4 * c, h: 13 * c + wave(t, 6), ay: -0.6 * c, aL: [16 * c, -104 * c], aR: [-14 * c, 100 * c] };
  }),
  offer: loop(6.4, t => {
    const c = k(t, [[0, 0], [0.12, -0.15], [0.45, 1.06], [0.65, 1]]);
    return { s: breath(t, 3.2), bx: 1.5 * c, b: 13 * c + 0.6 * wave(t, 3.2), h: -4 * c, lL: [10 * c, 0], lR: [-9 * c, 12 * c], aL: [-52 * c, -26 * c], aR: [-64 * c, (-18 + 2 * wave(t, 3.2)) * c] };
  }),
  receive: loop(6.4, t => {
    const c = k(t, [[0, 0], [0.4, 1.08], [0.6, 1]]), l = k(t, [[0.7, 0], [1.1, 1]]);
    return { s: breath(t, 3.2), b: (4 - 5 * l) * c, h: (4 + 8 * l) * c + wave(t, 6.4), aL: [(-34 + 34 * l) * c, (-50 - 42 * l) * c], aR: [(-52 + 64 * l) * c, (-34 - 62 * l) * c] };
  }),
  // A lunge, then the thing is pulled in and held close
  grab: loop(6.4, t => {
    const o = k(t, [[0, 0], [0.1, -0.2], [0.3, 1.1], [0.85, 1], [1.15, 0]]), i = k(t, [[0.85, 0], [1.2, 1]]);
    return { s: breath(t, 3.2), bx: 2 * o - i, b: 17 * o - 5 * i, h: -6 * o + 9 * i, lL: [16 * o, 0], lR: [-20 * o, 20 * o], aL: [18 * o - 10 * i, -20 * o - 72 * i], aR: [-88 * o + 12 * i, -6 * o - 100 * i] };
  }),
  arms_open: loop(4.4, t => {
    const c = k(t, [[0, 0], [0.3, 1.08], [0.5, 1]]);
    return { s: breath(t, 2.2), b: -3 * c + 9 * c * k(t, [[0.4, 0], [0.8, 1]]), h: -8 * c, aL: [(-70 + 4 * wave(t, 2.2)) * c, -30 * c], aR: [(-112 - 4 * wave(t, 2.2)) * c, -8 * c], lL: [9 * c, 0], lR: [-8 * c, 10 * c] };
  }),
  // Hand over the eyes, looks one way, then turns right round and looks the other way
  search: loop(3.6, t => {
    const f = k(t, [[0, 1], [1.05, 1], [1.3, -1], [2.85, -1], [3.1, 1]]), d = k(t, [[0, 0.4], [0.4, 1], [1, 1], [1.2, 0.3], [1.7, 1], [2.8, 1], [3.1, 0.4], [3.6, 0.4]]);
    return { flip: Math.abs(f) < 0.12 ? 0.12 * Math.sign(f || 1) : f, b: 17 * d, h: -6 * d + 5 * wave(t, 0.9), lL: [6 * d, 14 * d], lR: [-22 * d, 34 * d], aL: [26 * d, -18 * d], aR: [-92 * d, -112 * d] };
  }),
  // Slumped, a jolt, a long stretch with both arms, then rubs an eye
  wake: loop(8, t => {
    const z = k(t, [[0, 1], [0.25, 1], [0.4, 0], [8, 0]]), u = k(t, [[0.4, 0], [0.9, 1.05], [1.6, 1], [2.1, 0]]), r = k(t, [[2, 0], [2.4, 1], [4.6, 1], [5, 0]]);
    return { s: breath(t, 4) + 0.04 * u, b: 9 * z - 7 * u, h: 20 * z - 14 * u + 6 * r, aL: [8 + 146 * u, -8 + 26 * u], aR: [-8 - 146 * u - 34 * r, -10 - 26 * u - (118 + 8 * wave(t, 0.4)) * r] };
  }),
  // One finger at the lips, the other hand presses the noise down
  hush: loop(3.2, t => {
    const c = k(t, [[0, 0], [0.3, 1.05], [0.45, 1], [2.9, 1], [3.2, 1]]), p = wave(t, 0.8);
    return { b: 9 * c, h: 3 * c, lL: [10 * c, 16 * c], lR: [-16 * c, 26 * c], aL: [(-8 - 4 * p) * c, (-48 + 12 * p) * c], aR: [-42 * c, -164 * c] };
  }),
  cheer: loop(1.6, t => {
    const u = (t % 0.8) / 0.8, up = u > 0.3 && u < 0.85 ? Math.sin((u - 0.3) / 0.55 * Math.PI) : 0, dip = u < 0.3 ? Math.sin(u / 0.3 * Math.PI) : 0;
    return { up: 8 * up, b: 3 * dip - 3 * up, h: -9 - 4 * up + 5 * dip, pl: 16 * dip - 16 * up, lL: [-20 * dip + 8 * up, 40 * dip + 26 * up], lR: [-20 * dip - 8 * up, 40 * dip + 30 * up], aL: [146 + 10 * up - 14 * dip, 14 - 12 * dip], aR: [-146 - 10 * up + 14 * dip, -14 + 12 * dip] };
  }),
  point: loop(3.2, t => {
    const c = k(t, [[0, 0], [0.12, -0.2], [0.32, 1.08], [0.5, 1]]), j = Math.max(0, wave(t, 1.6)) * 5;
    return { s: breath(t, 3.2), bx: c, b: 6 * c, h: -5 * c, lL: [11 * c, 0], lR: [-10 * c, 12 * c], aL: [44 * c, -92 * c], aR: [(-92 - j) * c, 0] };
  }),
  // Folds down small, arms over the head; peeks out once
  hide_low: loop(6.4, t => {
    const c = k(t, [[0, 0], [0.35, 1.04], [0.5, 1]]), p = k(t, [[2.4, 0], [2.7, 1], [3.6, 1], [3.9, 0]]), n = wave(t, 0.4) * 0.8;
    return { side: 0.5 * c, s: 1 - 0.03 * c, b: 34 * c - 6 * p, h: 16 * c - 26 * p + n, lL: [-96 * c, 134 * c], lR: [-104 * c, 138 * c], aL: [-116 * c, (-96 + 14 * p) * c], aR: [-128 * c, (-84 + 20 * p) * c] };
  }),
  // Bends over a bed or cot, one hand down to whoever lies there
  lean_over: loop(6.4, t => ({ sk: TALL, s: breath(t, 3.2), bx: 2, b: 17 + wave(t, 6.4), h: 11 + 1.5 * wave(t, 6.4, 0.1), lL: [8, 0], lR: [-10, 14], aL: [-20, -30], aR: [-58 + 4 * wave(t, 3.2), -14] })),
  // Sits up in bed, a hand behind the ear
  listen: listen(30, [-80, 4], [-74, 2]), listen_tot: listen(15, [-66, 6], [-58, 2]),
  // On a window sill, legs hanging over the edge
  sit_high: high(KID, 36), sit_high_tot: high(TOT, 27),
  // Bent forward behind a child who is busy, one hand behind the back
  watch_over: loop(6.4, t => ({ sk: TALL, s: breath(t, 3.2), rx: 3, bx: 1, b: 7 + wave(t, 6.4), h: 8 + 2 * wave(t, 6.4, 0.1), lL: [8, 10], lR: [-12, 24], aL: [30, -70], aR: [-6, -16] })),
  // On somebody's knee: feet on the floor point of the chair, the drawing is lifted onto the lap
  lap_baby: loop(4.4, t => ({ flat: true, rx: 46, ry: -78 + 0.6 * wave(t, 4.4), s: breath(t, 2.2, 0.018), h: 3 * wave(t, 4.4), aR: [-14 + 10 * wave(t, 2.2), 0], lL: [5 * wave(t, 2.2), 0] })),
  lap_tot: loop(4.4, t => ({ flat: true, ...LAP, sk: TOT, rx: 34, ry: -30, s: breath(t, 2.2), b: -2, h: -5 + 2 * wave(t, 4.4), aL: [10, -40], aR: [-40 + 4 * wave(t, 2.2), -30] })),
  lap_kid: loop(4.4, t => ({ flat: true, ...LAP, sk: KID, rx: 20, ry: -8, s: breath(t, 2.2), b: -2, h: -5 + 2 * wave(t, 4.4), aL: [10, -40], aR: [-40 + 3 * wave(t, 2.2), -34] })),
};
