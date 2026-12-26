// Shell helper for every flat-ceilinged kit home: floor slab, walls with a window and a door hole, ceiling, cream cut edges.
// Footprint is fixed (3.6 x 3.0, door z 1.5-2.3 on the left). The kit gives finishes and draws its own roof on top.
import { C } from '../../room/geo.js';
export const soft = (d, k = .2) => 1 - k * Math.exp(-Math.max(0, d) / .16); // painted darkening near an edge
export const steps = (a, b, d) => { const n = Math.max(1, Math.round((b - a) / d)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };
const join = (...l) => [...new Set(l.flat().map(x => +x.toFixed(4)))];

// A painted surface in cells, leaving holes. place(u,v) -> [x,y,z]
export function surface(g, us, vs, place, n, col, hole, shade) {
  const P = [], T = [], K = [];
  for (const v of vs) for (const u of us) { P.push(place(u, v)); K.push(shade(u, v)); }
  for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < us.length - 1; i++) {
    if (hole && hole((us[i] + us[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2)) continue;
    const a = j * us.length + i, b = a + us.length; T.push([a, a + 1, b + 1], [a, b + 1, b]);
  }
  g.add(P, P.map(() => n), T, col, { flat: 1, shade: (p, i) => K[i] });
}
// o: H ceiling height, wall, side (side walls), ceil, trim colours, win [x0,x1,y0,y1], base = skirting height, floor(g), landing colour
export function shell(g, o) {
  const { H, win: [x0, x1, y0, y1], trim } = o;
  g.box(3.8, .11, 3.02, 0, -.125, 1.5, C.cut, { r: .006, flat: 1 }); g.box(3.6, .006, 2.96, 0, -.019, 1.48, '#5a4030', { r: .001, flat: 1 });
  o.floor(g);
  const xs = join(steps(-1.8, x0, .2), steps(x0, x1, .3), steps(x1, 1.8, .16)), ys = join(steps(0, y0, .2), steps(y0, y1, .3), steps(y1, H, .14));
  surface(g, xs, ys, (x, y) => [x, y, 0], [0, 0, 1], o.wall, (x, y) => x > x0 && x < x1 && y > y0 && y < y1, (x, y) => soft(1.8 - Math.abs(x)) * soft(y, .15) * soft(H - y, .25));
  const zs = join(steps(0, 1.5, .19), steps(1.5, 2.3, .4), steps(2.3, 3, .18)), hs = join(steps(0, 1.95, .2), steps(1.95, H, .16));
  surface(g, zs, hs, (z, y) => [-1.8, y, z], [1, 0, 0], o.side || o.wall, (z, y) => z > 1.5 && z < 2.3 && y < 1.95, (z, y) => soft(z) * soft(y, .15) * soft(H - y, .25));
  surface(g, zs, hs, (z, y) => [1.8, y, z], [-1, 0, 0], o.side || o.wall, null, (z, y) => soft(z) * soft(y, .15) * soft(H - y, .25));
  surface(g, steps(-1.8, 1.8, .3), steps(0, 3, .3), (x, z) => [x, H, z], [0, -1, 0], o.ceil, null, (x, z) => soft(1.8 - Math.abs(x)) * soft(z, .25));
  g.box(.02, 2, .9, -1.95, 0, 1.9, o.landing || '#6d5a55', { flat: 1 }); g.box(.2, .02, .9, -1.9, -.01, 1.9, C.floorB, { flat: 1 });
  // skirting and the strip under the ceiling
  const b = o.base || .14;
  g.box(3.6, b, .022, 0, 0, .011, trim, { r: .005 }); for (const [z, l] of [[.72, 1.42], [2.68, .62]]) g.box(.022, b, l, -1.789, 0, z, trim, { r: .005 }); g.box(.022, b, 3, 1.789, 0, 1.5, trim, { r: .005 });
  g.box(3.6, .06, .03, 0, H - .06, .015, trim, { r: .006 }); for (const s of [-1, 1]) g.box(.03, .06, 3, s * 1.785, H - .06, 1.5, trim, { r: .006 });
  for (const s of [-1, 1]) { g.box(.1, H + .2, .03, s * 1.85, -.1, 2.99, C.cut, { r: .006, flat: 1 }); g.box(.1, H + .18, 3, s * 1.853, -.1, 1.47, '#d9c6aa', { r: .006, flat: 1 }); }
  g.box(3.8, .11, .04, 0, H, 2.99, C.cut, { r: .006, flat: 1 }); // the ceiling's cut face
}
// Boards for a floor: colours a and b, along z.
export function boards(g, a, b, n = 24) {
  for (let i = 0; i < n; i++) {
    const w = 3.6 / n, x = -1.8 + w * (i + .5), cut = .5 + g.rnd() * 2;
    for (const [p, q] of [[0, cut], [cut, 2.995]]) g.box(w - .005, .02, q - p - .005, x, -.02 + g.rnd() * .002, (p + q) / 2, g.rnd() > .5 ? a : b, { r: .004, grain: 'z', v: .06, flat: 1 });
  }
}
