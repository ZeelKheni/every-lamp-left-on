// Three tap reactions per person. They move only head, face, arms and a hint of body:
// no legs, no root, so feet never slip and the clips suit any pose. First drawing already moves.
import { clip, k, go, wave } from './bake.js';
const once = (dur, f) => clip(dur, false, f, false);

export const reactionClips = {
  you_giggle: once(1, t => { const o = go(t, 0.6), j = o * wave(t, 0.25); return { h: -9 * o + 3 * j, hy: 0.8 * j, ay: 0.8 * j, aL: [20 * o, -92 * o], aR: [-20 * o, 88 * o] }; }),
  // Turns to the player: face slides to the middle of the head, head comes forward, holds the look
  you_look: once(1.2, t => { const o = go(t, 0.8); return { h: 8 * o, hs: 1 + 0.04 * o, hy: -0.8 * o, f: { x: -3.5 * o, y: -0.5 * o }, aL: [10 * o, 0], aR: [-10 * o, 0] }; }),
  you_wave: once(1.3, t => { const o = go(t, 0.9); return { h: 7 * o, aL: [10 * o, 0], aR: [-106 * o, (-34 + 26 * wave(t, 0.3)) * o] }; }),

  mum_blow: once(1, t => { const o = go(t, 0.6), p = k(t, [[0.25, 0], [0.35, 1], [0.7, 0]]); return { h: -10 * o, hy: -0.4 * p, hs: 1 + 0.03 * p, f: { y: -0.6 * p, sx: 1 - 0.12 * p }, aL: [30 * o, -70 * o], aR: [-8 * o, -10 * o] }; }),
  mum_pencil: once(1.3, t => { const o = go(t, 0.9), p = k(t, [[0.4, 0], [0.5, 1], [0.65, 0]]); return { h: -6 * o + 3 * p, aL: [(86 + 4 * p) * o, (136 + 6 * p) * o], aR: [-8 * o, -10 * o] }; }),
  mum_hum: once(1.4, t => { const o = go(t, 1), w = wave(t, 0.7); return { b: 1.2 * w * o, h: (5 * w + 5) * o, hy: 0.4 * w * o, aL: [24 * o, -80 * o], aR: [-24 * o, (74 + 8 * w) * o] }; }),

  // Straightens up, meets the beam, sinks into his shoulders, rubs the spot
  dad_beam: once(1.3, t => { const hit = k(t, [[0, 0], [0.1, -1], [0.17, 2.2], [0.45, 0.8], [0.9, 0]]), rub = go(t, 0.75, 0.2); return { h: 5 * hit, hy: hit, ay: 0.4 * hit, hs: 1 + 0.02 * Math.max(0, hit), aL: [10 * rub, -8 * rub], aR: [-128 * rub, (-104 + 8 * wave(t, 0.25)) * rub] }; }),
  // Hands take turns; the eyes follow the spoon
  dad_spoon: once(1.5, t => { const o = go(t, 1.1), w = wave(t, 0.5); return { h: (-8 + 5 * w) * o, f: { x: 1.2 * w * o }, aL: [(24 + 6 * w) * o, (-104 - 26 * w) * o], aR: [(-30 + 6 * w) * o, (-84 + 26 * w) * o] }; }),
  dad_moustache: once(0.9, t => { const o = go(t, 0.5), w = wave(t, 0.17); return { h: 6 * o, f: { r: 7 * w * o, x: 0.6 * w * o, sx: 1 + 0.06 * w * o }, aL: [6 * o, 0], aR: [-6 * o, 0] }; }),

  posy_salute: once(1.1, t => { const o = go(t, 0.7); return { b: -1.2 * o, h: -5 * o, pl: 10 * go(t, 0.7, 0.06), ay: -0.5 * o, aL: [-3 * o, 0], aR: [-100 * o, -112 * o] }; }),
  posy_pebble: once(1.4, t => { const o = go(t, 1); return { b: 1.2 * o, h: 9 * o, aL: [18 * o, -30 * o], aR: [-76 * o, (-16 + 5 * wave(t, 0.35)) * o] }; }),
  posy_tongue: once(0.9, t => { const o = go(t, 0.5); return { h: 11 * o, pl: -14 * go(t, 0.5, 0.06), hx: 1.2 * o, hs: 1 + 0.04 * o, f: { y: 0.6 * o }, aL: [66 * o, 100 * o], aR: [-66 * o, -100 * o] }; }),

  gramps_keys: once(1.1, t => { const o = go(t, 0.7), j = o * wave(t, 0.17); return { h: 5 * o + j, keys: 20 * j, aL: [6 * o, -8 * o], aR: [-30 * o, 34 * o + 12 * j] }; }),
  gramps_brow: once(1.2, t => { const o = go(t, 0.8); return { h: -9 * o, f: { y: -0.9 * o, r: -5 * o }, aL: [18 * o, -78 * o], aR: [-18 * o, 78 * o] }; }),
  // Drops off, chin sinks, snores once, wakes with a jerk
  gramps_nap: once(2.4, t => { const o = k(t, [[0, 0], [0.12, 0.45], [0.9, 1], [1.8, 1.08], [1.92, -0.35], [2.4, 0]]), z = 0.4 * o * wave(t, 0.8); return { h: 19 * o + z, hy: 1.2 * o, ay: 0.6 * o, aL: [16 * o, -76 * o], aR: [-16 * o, 76 * o] }; }),
};

const r = (clip, mood, sound) => ({ clip, mood, sound });
export const reactions = {
  you: [r('you_giggle', 'happy', 'giggle'), r('you_look', 'neutral', 'soft'), r('you_wave', 'happy', 'giggle')],
  mum: [r('mum_blow', 'talk', 'soft'), r('mum_pencil', 'neutral', 'pencil'), r('mum_hum', 'happy', 'hum_mum')],
  dad: [r('dad_beam', 'sad', 'knock'), r('dad_spoon', 'happy', 'clank'), r('dad_moustache', 'happy', 'hum_dad')],
  posy: [r('posy_salute', 'neutral', 'hum_posy'), r('posy_pebble', 'happy', 'soft'), r('posy_tongue', 'talk', 'hum_posy')],
  gramps: [r('gramps_keys', 'happy', 'keys'), r('gramps_brow', 'neutral', 'soft'), r('gramps_nap', 'neutral', 'yawn')],
};
