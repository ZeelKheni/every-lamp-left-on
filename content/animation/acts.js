// Acting clips. The engine keeps a clip as the new pose, so every act loops: short ones repeat,
// single moments (startle, hug, lift...) act once and then breathe for the rest of a long loop.
import { clip, k, go, wave, breath, TALL, KID, ROUND, TOT } from './bake.js';
import { SIT, KNEEL } from './poses.js';

const loop = (dur, f) => clip(dur, true, f);
// One step = half a cycle. Standing leg straight and going back, free leg bends and comes forward.
const stride = (t, dur, swing, lift) => {
  const leg = shift => { const u = ((t / dur + shift) % 1 + 1) % 1;
    if (u < 0.5) return [-swing + 4 * swing * u, 0];
    const f = (u - 0.5) * 2; return [swing - 2 * swing * (f * f * (3 - 2 * f)) - 8 * Math.sin(f * Math.PI), lift * Math.sin(f * Math.PI)]; };
  return { lL: leg(0), lR: leg(0.5) };
};
const walk = (dur, { swing = 19, lift = 42, b = 3, arm = 20, h = 0, bend = -14, sk = KID } = {}) => loop(dur, t => ({
  sk, ...stride(t, dur, swing, lift), b: b + wave(t, dur / 2), h: h - b * 0.6 + 1.5 * wave(t, dur / 2, 0.2), pl: 6 + 9 * wave(t, dur / 2, -0.15), keys: 8 * wave(t, dur, -0.1),
  aL: [arm * Math.cos(t / dur * 2 * Math.PI), bend], aR: [-arm * Math.cos(t / dur * 2 * Math.PI), bend] }));

const tie = sk => loop(2.4, t => {
  const pull = k(t, [[1.3, 0], [1.6, 1], [2.1, 1], [2.4, 0]]), o = (1 - pull) * 7;
  return { sk, ...KNEEL, side: 0.7, b: 36, h: 6 + 2 * wave(t, 2.4), aL: [-52 + o * wave(t, 0.6) + 10 * pull, -8], aR: [-60 + o * wave(t, 0.6, 0.35) - 10 * pull, 8] };
});

export const acts = {
  walk: walk(0.68, { sk: TALL }),
  walk_dad: walk(1.04, { sk: TALL, swing: 21, b: 1, h: 6, arm: 16 }),
  walk_gramps: walk(1.5, { sk: ROUND, swing: 12, lift: 24, b: 5, h: 5, arm: 9, bend: -22 }),
  walk_posy: walk(0.56, { swing: 24, lift: 58, b: 5, arm: 34, bend: -40 }),
  toddle: loop(0.8, t => ({ sk: TOT, ...stride(t, 0.8, 14, 34), b: 7 * wave(t, 0.8), h: -6 * wave(t, 0.8, -0.08), aL: [104 + 8 * wave(t, 0.8), 22], aR: [-104 + 8 * wave(t, 0.8), -22] })),
  hop: loop(0.9, t => {
    const up = t > 0.2 && t < 0.62 ? Math.sin((t - 0.2) / 0.42 * Math.PI) : 0;
    const dip = k(t, [[0, 0.3], [0.17, 1], [0.24, 0], [0.62, 0], [0.7, 1], [0.9, 0.3]]);
    return { up: 7 * up, lL: [-18 * dip, 36 * dip], lR: [-42 - 14 * up, 88], b: 3 + 5 * dip, h: -4 * up + 3 * dip, pl: 18 * dip - 14 * up, aL: [58 + 26 * up, 14], aR: [-58 - 26 * up, -14] };
  }),
  reach: loop(2, t => ({ b: 8 + 1.5 * wave(t, 2), bx: 1.5, h: -8, lL: [12, 0], lR: [-8, 10], aL: [16, -12], aR: [-88 - 6 * wave(t, 2), -4 + 4 * wave(t, 1)] })),
  talk: loop(3.2, t => {
    const a = go(t, 1.1, 0.1), c = go(t, 1.1, 1.6);
    return { s: breath(t, 3.2), b: 1 + 1.5 * a, h: -4 * a + 5 * c, aL: [8 + 14 * c, -14 - 50 * c], aR: [-12 - 26 * a, -24 - 58 * a] };
  }),
  laugh: loop(2.4, t => {
    const on = k(t, [[0, 0], [0.25, 1], [1.7, 1], [2.3, 0]]), j = on * wave(t, 0.4);
    return { b: -5 * on, h: -9 * on + 3 * j, hy: 0.6 * j, ay: 0.7 * j, s: 1 + 0.012 * j, aL: [14 + 6 * on, -40 - 44 * on], aR: [-14 - 6 * on, 40 + 42 * on] };
  }),
  // Partner stands at the right. Arrives, squeezes, sways.
  hug: loop(6.4, t => ({ s: breath(t, 3.2), bx: 1.5, b: 6 + 1.2 * wave(t, 3.2), h: 13 + 1.5 * wave(t, 3.2, -0.1), aL: [-52, -42 - 5 * Math.max(0, wave(t, 6.4))], aR: [-74, 14 + 6 * Math.max(0, wave(t, 6.4))] })),
  tie: tie(TALL), tie_kid: tie(KID),
  // The load trails at the left hand side; the body faces where it wants to go. One heave per step.
  drag: loop(1.4, t => {
    const p = k(t, [[0, 0], [0.3, 1], [0.7, 0], [1, 1], [1.4, 0]]);
    return { sk: TOT, ...stride(t, 1.4, 15, 22), b: 15 + 7 * p, h: -8 - 5 * p, aL: [56 - 6 * p, 6], aR: [40 - 6 * p, 8] };
  }),
  shake: loop(4.8, t => {
    const on = k(t, [[0, 0], [0.12, 1], [1.4, 1], [1.8, 0]]), n = on * wave(t, 0.5);
    return { s: breath(t, 2.4), b: -1, h: 2 * on, hx: 1.8 * n, hs: 1 - 0.05 * Math.abs(n), f: { x: 2.4 * n }, aL: [6, -8], aR: [-6, -10] };
  }),
  look_away: loop(6.4, t => ({ s: breath(t, 3.2), b: -4, h: -9 + 1.5 * wave(t, 6.4), hx: -0.8, f: { x: -2.2, sx: 0.88 }, aL: [4, -10], aR: [6, -26] })),
  wave: loop(2.4, t => {
    const on = k(t, [[0, 0], [0.3, 1], [1.9, 1], [2.3, 0]]);
    return { s: breath(t, 2.4), b: -2 * on, h: 5 * on, aL: [7, -10], aR: [-8 - 98 * on, -10 - (28 + 24 * wave(t, 0.4)) * on] };
  }),
  yawn: loop(6, t => {
    const o = k(t, [[0, 0], [0.1, -0.1], [1, 1], [1.9, 1.05], [2.6, 0]]);
    return { s: breath(t, 3) + 0.02 * o, b: -5 * o, h: -14 * o + 4, f: { sy: 1 + 0.02 * o }, aL: [8 + 122 * o, -8 + 48 * o], aR: [-8 - 40 * o, -10 - 118 * o] };
  }),
  startle: loop(8, t => {
    const j = k(t, [[0, 0.3], [0.12, 1], [0.7, 0.75], [2.5, 0.6], [5, 0.3], [8, 0.3]]), n = (t < 1 ? 1 - t : 0) * wave(t, 0.17);
    return { s: breath(t, 1.6), up: t < 0.36 ? 4 * Math.sin(t / 0.36 * Math.PI) : 0, b: -8 * j, h: 5 * j + 1.5 * n, ay: -1.2 * j, aL: [44 * j, -96 * j], aR: [-50 * j, -66 * j] };
  }),
  lean: loop(6.4, t => ({ s: breath(t, 3.2), bx: 2.5, b: 7, h: 14 + 1.5 * wave(t, 6.4), lL: [9, 0], lR: [-8, 20], aL: [4, -14], aR: [-34, -38 + wave(t, 3.2)] })),
  dance: loop(1.6, t => {
    const d = 0.5 - 0.5 * Math.cos(t / 0.4 * 2 * Math.PI), w = wave(t, 1.6);
    return { b: 6 * w, h: -7 * w, pl: -14 * wave(t, 1.6, -0.12), bx: 1.6 * w, lL: [-14 * d - 14 * Math.max(0, w), 28 * d + 34 * Math.max(0, w)], lR: [-14 * d - 14 * Math.max(0, -w), 28 * d + 34 * Math.max(0, -w)], aL: [84 + 44 * w, 34], aR: [-84 + 44 * w, -34] };
  }),
  sing: loop(3.2, t => {
    const o = 0.5 - 0.5 * Math.cos(t / 3.2 * 2 * Math.PI);
    return { s: 1 + 0.02 * o, bx: 1.2 * wave(t, 3.2), b: -3 - 3 * o, h: -4 - 7 * o + 2 * wave(t, 0.8), aL: [16, -92], aR: [-42 - 44 * o, -26 - 10 * o] };
  }),
  growl: loop(2.4, t => {
    const on = k(t, [[0, 0.35], [0.1, 0.25], [0.35, 1], [1.5, 1], [2.4, 0.35]]), n = on * wave(t, 1 / 6 * 1.2);
    return { lL: [2 - 16 * on, 30 * on], lR: [-10 - 20 * on, 14 + 32 * on], b: 6 + 8 * on, h: -6 - 6 * on + 1.2 * n, aL: [38 + 40 * on, 44 + 34 * on + 5 * n], aR: [-38 - 40 * on, -44 - 34 * on - 5 * n] };
  }),
  // Seated: bends down, lifts, settles with the small one on the knee
  lift: loop(12, t => {
    const dn = k(t, [[0, 0], [0.35, 1], [0.6, 1], [1.2, 0]]), c = k(t, [[0, 1], [0.35, 0], [0.6, 0], [1.2, 1.06], [1.4, 1]]);
    return { sk: TALL, ...SIT, side: 0.5 * dn, s: breath(t, 3), b: -3 + 30 * dn, h: 8 + 1.5 * wave(t, 6) - 4 * dn, aL: [-26 - 12 * dn, -62 * c - 6], aR: [-44 - 8 * dn, -34 * c] };
  }),
};
