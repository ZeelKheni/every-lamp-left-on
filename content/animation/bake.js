// Turns a pose function into keys for the engine. No DOM, no randomness.
// Drawn poses change on twos (12 a second); the root moves smoothly.
// Pose fields, all optional. Angles in degrees, clockwise on screen; distances in percent of height, y down.
//   b body turn, bx hip shift, s body stretch, h head turn, hx hy head shift, hs head width, f face values
//   aL aR [upper arm, forearm], ay shoulder drop
//   pl plaits swing (Posy), keys key ring swing (Gramps); figures without them ignore it
//   lL lR [thigh against the floor's upright, shin against the thigh], up jump height
//   side 0-1 closes hips and shoulders together: a body bent over is seen from the side, or one knee sinks into the floor
//   sk leg lengths used to find the floor, KID if absent
//   flip 1 to -1: the whole drawing turns round like a card
//   rr rx ry root turn and shift (rr or `flat` switches the automatic grounding off)
// Legs hang from the body, so its lean, shift and stretch are taken out of them again: feet stay planted.
const D = Math.PI / 180;
// Leg lengths [thigh, shin with foot] in percent of height, measured on the figures. If those change, change these.
export const TALL = [21, 25.5], KID = [17.2, 23.8], ROUND = [16.2, 22.2], TOT = [12.2, 18.6], MID = [19, 24.6]; // Mum and Dad; Posy and you from 2; Gramps; you at 1; a middle for anyone, a few cm off
const round = v => Math.round(v * 1000) / 1000;

// Keys [[time, value], ...], eased out like a hand letting go. Values may be numbers.
export const k = (t, keys) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
    const [t0, a] = keys[i - 1], [t1, b] = keys[i], f = (t - t0) / (t1 - t0);
    return a + (b - a) * (1 - (1 - f) ** 3);
  }
  return keys[keys.length - 1][1];
};
// Anticipate, move, overshoot 6%, settle; hold until `off`, then let go. 0 -> 1 -> 0
export const go = (t, off, at = 0) => k(t - at, [[0, 0], [0.08, -0.12], [0.3, 1.06], [0.48, 1], [off - at, 1], [off - at + 0.4, 0]]);
export const wave = (t, period, shift = 0) => Math.sin((t / period + shift) * 2 * Math.PI);
export const breath = (t, period, size = 0.012) => 1 + size * (0.5 - 0.5 * Math.cos(t / period * 2 * Math.PI));

const depth = ([a, b], [thigh, shin]) => thigh * Math.cos(a * D) + Math.max(0, shin * Math.cos((a + b) * D));

function solve(p, legs) {
  const b = p.b || 0, bx = p.bx || 0, s = p.s || 1, side = p.side || 0, out = {};
  out.body = { r: b, x: bx, sy: s };
  out.head = { r: p.h || 0, x: p.hx || 0, y: p.hy || 0, sx: p.hs || 1 };
  if (p.f) out.face = p.f;
  if (p.pl !== undefined) { out.plaitL = { r: p.pl }; out.plaitR = { r: p.pl * 0.8 }; }
  if (p.keys !== undefined) out.keys = { r: p.keys };
  for (const S of ['L', 'R']) {
    const a = p['a' + S];
    if (a || p.ay) { out['arm' + S] = { r: a ? a[0] : 0, x: (S === 'L' ? 8 : -8) * side, y: p.ay || 0 }; if (a) out['fore' + S] = { r: a[1] }; }
  }
  if (!legs) return out;
  const sk = p.sk || KID, hip = sk[0] + sk[1], lean = Math.atan(bx / hip) / D, l = p.lL || [lean, 0], r = p.lR || [lean, 0];
  out.legL = { r: l[0] - b, x: 5 * side, sy: 1 / s }; out.shinL = { r: l[1] };
  out.legR = { r: r[0] - b, x: -5 * side, sy: 1 / s }; out.shinR = { r: r[1] };
  out.root = { r: p.rr || 0, x: p.rx || 0, y: (p.ry || 0) + (p.rr || p.flat ? 0 : hip - Math.max(depth(l, sk), depth(r, sk))) - (p.up || 0), ...(p.flip !== undefined && { sx: p.flip }) };
  return out;
}

const REST = { r: 0, x: 0, y: 0, sx: 1, sy: 1 };
const clean = v => Object.fromEntries(Object.entries(v || REST).map(([n, x]) => [n, round(x)]));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// legs: false leaves root and legs out, so a clip can sit on top of any pose.
export function clip(dur, loop, pose, legs = true) {
  const steps = Math.round(dur * 12), step = dur / steps, tracks = {};
  // One-off clips are sampled one drawing ahead: the first drawing already moves.
  const at = i => solve(pose(loop ? (i % steps) * step : (i + 1) * step), legs);
  const frames = Array.from({ length: steps }, (_, i) => at(i));
  for (const part of new Set(frames.flatMap(Object.keys))) {
    if (part === 'root') continue;
    const keys = [];
    frames.forEach((fr, i) => {
      const v = clean(fr[part]);
      if (i && same(v, keys[keys.length - 1][1])) return;
      if (i) keys.push([round(i * step), keys[keys.length - 1][1]]);
      keys.push([round(i * step), v]);
    });
    const end = loop ? keys[0][1] : { ...REST };
    if (keys.length > 1 || !loop) keys.push([dur, keys[keys.length - 1][1]], [dur, end]);
    if (keys.some(([, v]) => !same({ ...REST, ...v }, REST))) tracks[part] = keys;
  }
  if (legs) {
    const n = Math.round(dur * 30), keys = [];
    for (let i = 0; i <= n; i++) keys.push([round(i / n * dur), clean(solve(pose((loop && i === n ? 0 : i / n) * dur), true).root)]);
    tracks.root = keys.every(q => same(q[1], keys[0][1])) ? [keys[0]] : keys;
  }
  return { dur, ...(loop && { loop }), tracks };
}
