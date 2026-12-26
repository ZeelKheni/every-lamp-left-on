// The model house: floor, walls, roof, loft deck, shop front below, harbour outside. Built once.
import { C, rr } from './geo.js';
const gable = x => 2.6 + (1.8 - Math.abs(x)) * 1.6 / 1.8;
const soft = (d, k = .2) => 1 - k * Math.exp(-Math.max(0, d) / .16); // darkening near an edge, painted in

// Plaster in cells, leaving holes. place(u,v) -> [x,y,z]
function plaster(g, us, vs, place, n, hole, shade) {
  const P = [], T = [], K = [];
  for (const v of vs) for (const u of us) { P.push(place(u, v)); K.push(shade(u, v)); }
  for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < us.length - 1; i++) {
    if (hole((us[i] + us[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2)) continue;
    const a = j * us.length + i, b = a + us.length; T.push([a, a + 1, b + 1], [a, b + 1, b]);
  }
  g.add(P, P.map(() => n), T, C.plaster, { flat: 1, shade: (p, i) => K[i] });
}
const steps = (a, b, d) => { const n = Math.max(1, Math.round((b - a) / d)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };
const join = (...l) => [...new Set(l.flat().map(x => +x.toFixed(4)))];

export function shell(g) {
  // floor: boards of two colours, uneven lengths and heights
  g.box(3.8, .11, 3.02, 0, -.125, 1.5, C.cut, { r: .006, flat: 1 });
  g.box(3.6, .006, 2.96, 0, -.019, 1.48, '#5a4030', { r: .001, flat: 1 });
  for (let i = 0; i < 28; i++) {
    const w = 3.6 / 28, x = -1.8 + w * (i + .5), cut = .5 + g.rnd() * 2;
    for (const [a, b] of [[0, cut], [cut, 2.995]]) g.box(w - .005, .02, b - a - .005, x, -.02 + g.rnd() * .002, (a + b) / 2, g.rnd() > .5 ? C.floorA : C.floorB, { r: .004, grain: 'z', v: .08, flat: 1, shade: p => soft(p[2] + (a + b) / 2, .3) * soft(1.8 - Math.abs(x), .25) });
  }
  // the floor's mend: a board patched with brass tacks
  g.box(.24, .006, .3, -.62, .001, 1.98, '#8F6A4C', { r: .003, grain: 'x', ry: 2, flat: 1 });
  for (const [x, z] of [[-.72, 1.85], [-.52, 1.86], [-.72, 2.11], [-.53, 2.11]]) g.ball(.009, .004, .009, x, .008, z, C.brass, { seg: 6 });
  // back wall with the window hole
  const xs = join(steps(-1.8, .15, .16), steps(.15, 1.05, .3), steps(1.05, 1.8, .16)), ys = join(steps(0, 1.08, .2), steps(1.08, 2.06, .25), steps(2.06, 2.6, .18));
  plaster(g, xs, ys, (x, y) => [x, y, 0], [0, 0, 1], (x, y) => x > .15 && x < 1.05 && y > 1.08 && y < 2.06, (x, y) => soft(1.8 - Math.abs(x)) * soft(y, .15) * soft(x > .3 ? 2.52 - y : 9, .3) * (1 - .05 * Math.sin(x * 3 + y * 2)));
  plaster(g, xs, [0, .3, .6, .85, 1], (x, f) => [x, 2.6 + f * (gable(x) - 2.6), 0], [0, 0, 1], () => false, (x, f) => soft((1 - f) * (gable(x) - 2.6), .28) * soft(1.8 - Math.abs(x)));
  // left wall with the door hole, and the dark landing behind it
  plaster(g, join(steps(0, 1.5, .19), steps(1.5, 2.3, .4), steps(2.3, 3, .18)), join(steps(0, 1.95, .2), steps(1.95, 2.6, .16)), (z, y) => [-1.8, y, z], [1, 0, 0], (z, y) => z > 1.5 && z < 2.3 && y < 1.95, (z, y) => soft(z) * soft(y, .15) * soft(2.6 - y, .25));
  g.box(.02, 2, .9, -1.95, 0, 1.9, '#6d5a55', { flat: 1 }); g.box(.2, .02, .9, -1.9, -.01, 1.9, C.floorB, { flat: 1 });
  // sea-green boards to 0.95 m, with a rail
  const dado = (n, put) => { for (let i = 0; i < n; i++) put(i, g.rnd()); };
  dado(36, (i, r) => g.box(.097, .95, .02, -1.75 + i * .1, 0, .008, C.dado, { r: .006, grain: 'y', v: .06, shade: p => soft(1.8 - Math.abs(-1.75 + i * .1), .2) }));
  dado(30, i => { const z = .05 + i * .1; if (z < 1.44 || z > 2.36) g.box(.02, .95, .097, -1.792, 0, z, C.dado, { r: .006, grain: 'y', v: .06 }); });
  dado(11, i => g.box(.02, i === 10 ? .9 : .95, .097, 1.792, 0, .05 + i * .1, C.dado, { r: .006, grain: 'y', v: .06 }));
  g.box(3.6, .045, .035, 0, .94, .016, C.rail, { grain: 'x' }); g.box(.035, .045, 1.43, -1.785, .94, .715, C.rail, { grain: 'z' }); g.box(.035, .045, .64, -1.785, .94, 2.68, C.rail, { grain: 'z' });
  g.box(.035, .045, 1.06, 1.785, .94, .53, C.rail, { grain: 'z' });
  // cut edges: the cream picture frame
  for (const s of [-1, 1]) {
    g.box(.1, 2.72, .03, s * 1.85, -.1, 2.99, C.cut, { r: .006, flat: 1 }); g.box(.1, 2.7, 3, s * 1.853, -.1, 1.47, '#d9c6aa', { r: .006, flat: 1 });
    // roof: boards seen from below, rafters, cream edge
    g.push(s * 1.8, 2.6, 0, 0, 0, s * -41.63); // local -s*x runs up the slope
    for (let i = 0; i < 13; i++) { const x = -s * (.093 + i * .1855); g.box(.181, .03, 3, x, .02 + g.rnd() * .006, 1.5, '#D6B48E', { r: .005, grain: 'z', v: .1, flat: 1, shade: p => i < 2 ? .86 : 1 }); }
    g.box(2.5, .02, 3, -s * 1.2, .052, 1.49, '#5a4232', { flat: 1 });
    for (const z of [.06, .8, 1.55, 2.3, 2.9]) g.box(2.42, .09, .06, -s * 1.2, -.07, z, '#8a6146', { grain: 'x', v: .08 });
    g.box(2.56, .13, .035, -s * 1.16, -.03, 3.0, C.cut, { r: .006, flat: 1 });
    for (let i = 0; i < 9; i++) g.box(.27, .025, .12, -s * (.02 + i * .28), .1 + (i % 2) * .006, 2.98, i % 4 === 1 ? '#7d6a78' : '#5b6470', { r: .008, v: .12, flat: 1, rz: s * 3 });
    g.pop();
  }
  g.box(.1, .16, 2.96, 0, 4.02, 1.49, C.beam, { grain: 'z' }); // ridge
  g.plate([[-.13, -.12], [.13, -.12], [0, .06]], .04, 0, 4.17, 3.0, C.cut);
  // skirting shadow line under the ceiling on the left, and a patch where rain got in once
  g.on('z', -1.28, 2.62, .001).patch(0, 0, .2, .15, '#d8bfa0', .002, 6).off();
  shop(g);
}
function shop(g) {
  const z = 2.98, dark = '#3E4A4A';
  g.box(3.7, 1.8, .06, 0, -1.92, z - .16, dark, { flat: 1 });
  for (const x of [-1.78, -.62, .52, 1.78]) g.box(.13, 1.8, .1, x, -1.92, z - .06, '#4c5b5a', { flat: 1, grain: 'y' });
  g.box(3.4, .3, .06, 0, -.47, z + .01, '#C9A46A', { flat: 1, grain: 'x', r: .02 }); g.box(3.74, .05, .16, 0, -.17, z - .02, '#4c5b5a', { flat: 1 });
  const L = { T: [[[0, 1], [.7, 1]], [[.35, 1], [.35, 0]]], A: [[[0, 0], [.35, 1], [.7, 0]], [[.13, .36], [.57, .36]]], R: [[[0, 0], [0, 1], [.45, 1], [.6, .85], [.6, .65], [.45, .5], [0, .5]], [[.3, .5], [.65, 0]]], N: [[[0, 0], [0, 1], [.62, 0], [.62, 1]]] };
  g.on('z', -.95, -.41, z + .042);
  [...'TARRANT'].forEach((c, i) => L[c].forEach(l => g.line(l.map(([x, y]) => [i * .285 + x * .24, y * .18]), .028, C.ink)));
  g.stitch([[-.62, -.03], [2.5, -.03]], .003, C.ink).off();
  for (const [x, w] of [[-1.2, 1.0], [1.15, 1.1]]) { // two lit windows: shoes on one side, keys on the other
    g.box(w, .95, .02, x, -1.55, z - .11, '#F0B468', { flat: 1, shade: p => .72 + p[1] * .35 });
    g.box(w + .04, .06, .16, x, -1.6, z - .06, C.wood, { flat: 1, grain: 'x' }); g.box(.03, .95, .03, x + .06, -1.55, z - .08, dark, { flat: 1 }); g.box(w, .03, .03, x, -.9, z - .08, dark, { flat: 1 });
    if (x < 0) for (let i = 0; i < 4; i++) g.at(x - .36 + i * .24, -1.54, z - .04, 0, q => shoe(q, .2, [C.shoe, '#3c4a55', '#8d4a3a', '#5e6a4c'][i]));
    else for (let i = 0; i < 9; i++) key(g.on('z', x - .43 + i * .11, -.95 - (i % 3) * .05, z - .085), 1.3, C.ink).off();
  }
  g.box(.9, 1.35, .05, -.05, -1.92, z - .1, C.door, { flat: 1, grain: 'y' }); g.box(.6, .6, .02, -.05, -1.3, z - .07, '#F0B468', { flat: 1 }); g.ball(.03, .03, .03, .3, -1.42, z - .05, C.brass);
  g.box(4.3, .14, 1.2, 0, -2.06, 3.1, '#7d7f86', { flat: 1, r: .03 });
  for (let i = 0; i < 40; i++) g.box(.2, .03, .14, -2 + (i % 20) * .21 + (i > 19 ? .1 : 0), -1.93, 3.2 + (i > 19 ? .17 : 0), '#8b8d94', { flat: 1, v: .14, r: .012 });
}
// A key drawn flat, hanging from (0,0).
export function key(g, s = 1, col = C.brass) {
  const c = Array.from({ length: 11 }, (_, i) => [Math.cos(i * .6283) * .022 * s, -.022 * s + Math.sin(i * .6283) * .022 * s]);
  return g.line(c, .009 * s, col).line([[0, -.044 * s], [0, -.12 * s]], .01 * s, col).line([[0, -.11 * s], [.025 * s, -.11 * s]], .012 * s, col).line([[0, -.088 * s], [.018 * s, -.088 * s]], .01 * s, col);
}

// The one shoe drawing, used at every size. Length L along x, toe at +x, sole on y 0, heel end near x 0.
export function shoe(g, L, col, o = {}) {
  g.push(0, 0, 0, 0, 0, 0, L);
  const w = t => .155 * (.78 + .34 * Math.sin(Math.min(1, t * 1.05) * Math.PI * .85)) * Math.sqrt(Math.max(0, Math.min(1, (1.001 - t) * 7))) * Math.min(1, .72 + t * 3);
  const top = t => t < .34 ? .4 - t * .12 : t < .66 ? .36 - (t - .34) * .62 : .162 + .03 * Math.sin((t - .66) * 9) - Math.max(0, t - .88) * .7;
  const sole = Array.from({ length: 22 }, (_, i) => { const t = i < 11 ? i / 10 : (21 - i) / 10; return [t * .985 + .005, (i < 11 ? 1 : -1) * (w(t) + .014)]; });
  g.push(0, .035, 0, 0, -90).plate(sole, .07, 0, 0, 0, o.sole || '#4a2f22', { r: .012 }).pop();
  g.box(.27, .05, .24, .14, -.035, 0, '#3a251c', { r: .02 });
  g.sheet((u, v) => { const t = v, a = u * Math.PI, q = Math.pow(Math.abs(Math.cos(a)), .75) * Math.sign(Math.cos(a)); return [t, .06 + (top(t) - .06) * Math.pow(Math.max(0, Math.sin(a)), .55), -q * w(t)]; }, 10, 14, (u, v) => v > .74 ? (o.cap || col) : col, { one: 1, shade: p => p[0] > .73 && p[0] < .765 ? .62 : p[1] < .1 ? .85 : 1 });
  g.box(.02, .3, .22, .01, .05, 0, col, { r: .01 });
  g.push(.17, .392, 0, 0, -90, 0).disc(0, 0, .13, C.dark, .003, { sq: .78 }).pop(); // the opening
  if (o.strap) { g.tube([[.42, .1, .175], [.44, .33, .08], [.44, .34, -.08], [.42, .1, -.175]], .028, col, { n: 8 }); g.box(.07, .07, .02, .43, .2, .165, C.brass); }
  else for (let i = 0; i < 5; i++) g.tube([[.37 + i * .062, .355 - i * .036, .085], [.4 + i * .062, .375 - i * .037, 0], [.38 + i * .062, .355 - i * .036, -.085]], .014, o.lace || C.stitch, { n: 3, rad: 4 });
  if (o.patch) g.at(.6, .15, .165, 0, q => q.on('z', 0, 0, 0).patch(0, 0, .2, .15, '#a0643c', .012, 8).off());
  return g.pop();
}

// Outside the window: sky, sea, roofs, one lighthouse, the ferry. Unlit; tinted by the time of day.
export function harbour(g, c) {
  const o = { flat: 1, v: 0 }, snow = c.season === 'winter';
  g.on('z', .6, 1.5, -1.4);
  g.fill([[-1.7, -.12], [1.15, -.12], [1.15, 1], [-1.7, 1]], '#ffffff', 0, o);
  for (const [x, y, s] of [[-.5, .62, 1], [.42, .42, .7], [.75, .8, 1.1]]) for (const [a, b, r] of [[-.12, 0, .07], [0, .03, .1], [.13, 0, .08]]) g.disc(x + a * s, y + b * s, r * s, '#eef0ee', .002, { ...o, sq: .55 });
  g.fill([[-1.7, .1], [-.9, .16], [-.3, .05], [.3, .13], [1, .03], [1.15, .05], [1.15, -.3], [-1.7, -.3]], '#a9bfc4', .004, o);
  g.rect(-1.7, -1.4, 2.85, 1.35, '#6f9aa6', .006, o);
  for (let i = 0; i < 16; i++) { const x = -1 + (i * .37) % 2, y = -.1 - (i * .061) % .5; g.line([[x, y], [x + .14, y + .004]], .008, '#a5c4c8', .008, o); }
  // the Marigold Anne
  g.fill([[-.36, -.12], [.18, -.12], [.26, 0], [-.4, 0]], '#8d3f34', .01, o).rect(-.28, 0, .4, .075, '#f4efe2', .011, o).rect(-.18, .075, .22, .055, '#f4efe2', .011, o).rect(-.1, .13, .07, .09, '#d88a3a', .012, o).line([[-.38, -.03], [.24, -.03]], .012, '#f4efe2', .013, o);
  for (let i = 0; i < 6; i++) g.disc(-.24 + i * .064, .038, .013, '#4a5670', .013, o);
  // light tower and harbour wall
  g.rect(.42, -.14, .8, .07, '#8b8580', .014, o).fill([[.56, -.08], [.66, -.08], [.64, .26], [.58, .26]], '#f1e6d6', .015, o).rect(.567, .02, .088, .07, '#a8483c', .016, o).rect(.57, .26, .08, .05, '#ffd98a', .016, o).fill([[.555, .31], [.665, .31], [.61, .37]], '#a8483c', .016, o);
  // near roofs
  const roofs = [[-1, .5, .3, '#8f5548'], [-.56, .42, .2, '#6b6f7d'], [-.18, .46, .13, '#9a6350'], [.24, .4, .24, '#5f6d76'], [.6, .6, .18, '#8f5548']];
  for (const [x, w, h, col] of roofs) {
    g.rect(x + .03, -1.4, w - .06, .92, '#d9c8b2', .02, o).fill([[x, -.5], [x + w, -.5], [x + w * .5, -.5 + h]], col, .022, o);
    if (snow) g.fill([[x - .01, -.5], [x + w * .5, -.5 + h - .05], [x + w + .01, -.5], [x + w * .5, -.47 + h]], '#EEF3F8', .024, o);
    g.rect(x + w * .4, -.68, .07, .1, '#ffd98a', .023, o).rect(x + w * .68, -.6 + h * .5, .06, .16 + h * .3, '#a07060', .021, o);
  }
  g.off();
}
