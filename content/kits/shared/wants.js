// The six want objects, each in state 1, 2, 3 (came true) and 'away'. They live on one small wall shelf, kit.slots.want = [x, y] (wall at z 0);
// the stall of w_stall opens in the lower strip, kit.slots.stall = [x, ground y, z].
import { C, rr } from '../../room/geo.js';
const book = (g, x, y, w, h, d, k, ry = 0) => { g.box(w, h, d, x, y, .09, k, { r: .004, ry }); g.box(w - .008, h - .01, d, x + .006, y + .005, .093, C.cream, { r: .002, ry, flat: 1 }); };
const frame = (g, x, y, w, h, k = C.wood) => g.on('z', x, y, .004).rect(-w / 2, -h / 2, w, h, k, .008).rect(-w / 2 + .014, -h / 2 + .014, w - .028, h - .028, '#e8dfca', .011);
const pot = (g, x, y) => g.lathe([[0, 0], [.04, 0], [.055, .075], [.062, .075], [.062, .095], [0, .09]], x, y, .09, '#b0694c', { seg: 12 });
const person = (g, x, y, k, skin, lift) => g.fill([[x - .026, y - .05], [x + .026, y - .05], [x + .016, y + .012], [x - .016, y + .012]], k, lift).disc(x, y + .028, .016, skin, lift + .001);
const ribbon = (g, x, y, z) => { g.lathe([[0, 0], [.014, 0], [.014, .012], [0, .012]], x, y, z, C.red, { rx: 90, seg: 8 }); for (const s of [-1, 1]) { g.ball(.022, .012, .006, x + s * .022, y + .004, z + .004, C.red, { seg: 6, rz: s * 25 }); g.box(.012, .05, .004, x + s * .012, y - .055, z + .004, C.red, { r: .001, rz: s * 12 }); } };

const DRAW = {
  w_stall(g, s) {
    if (s === 1) { g.on('z', 0, .19, .006, -4).rect(-.1, -.12, .2, .24, C.tape, .002).line([[-.07, -.07], [-.07, .05], [.07, .05], [.07, -.07]], .008, C.blue, .004).line([[-.09, .05], [-.06, .09], [.06, .09], [.09, .05], [-.09, .05]], .008, C.red, .004).line([[-.07, -.02], [.07, -.02]], .008, C.blue, .004).off(); g.tack(0, .3, .014, .01); g.lathe([[0, 0], [.006, .01], [.006, .13]], .09, .012, .1, C.table, { rz: 78, seg: 6 }); }
    if (s === 2 || s === 'away') { const lie = s === 'away'; if (lie) g.push(0, .0, .09, 0, -90); else g.push(0, .015, .05, 0, -10);
      g.box(.46, .2, .018, 0, 0, 0, C.dado, { r: .01, grain: 'x' }); g.on('z', 0, .1, .011).line([[-.19, -.07], [.19, -.07], [.19, .07], [-.19, .07], [-.19, -.07]], .008, C.cream).line([[-.12, .0], [-.07, .035], [-.02, -.02], [.04, .035], [.11, -.01]], .014, C.cream, .004).disc(.14, .02, .018, C.red, .004).off(); g.pop();
      if (lie) { g.lathe([[0, 0], [.03, 0], [.034, .07], [0, .07]], -.1, .02, .12, C.sage, { seg: 10 }); g.box(.1, .05, .08, .08, .02, .12, C.posy); } else g.lathe([[0, 0], [.03, 0], [.032, .06], [0, .055]], .2, .012, .13, C.red, { seg: 10 }); }
    if (s === 3) { frame(g, 0, .2, .2, .16).disc(0, 0, .04, '#d9c9a0', .013).line([[-.05, -.03], [.05, -.03]], .01, C.red, .014).off(); }
  },
  w_exam(g, s) {
    if (s === 1) book(g, 0, .012, .17, .035, .12, C.blue, 8);
    if (s === 2 || s === 'away') { [C.blue, '#A8483C', C.sage, C.purple, '#C9A46A', C.dado].slice(0, s === 2 ? 6 : 4).forEach((k, i) => book(g, -.05 + (i % 3 - 1) * .008, .012 + i * .037, .18 - i * .008, .034, .12, k, (i % 2 ? 5 : -4)));
      if (s === 2) { g.lathe([[0, 0], [.035, 0], [.035, .012], [.006, .018], [.006, .15], [0, .15]], .12, .012, .09, C.iron, { seg: 10 }); g.lathe([[.05, 0], [.018, .06], [0, .065]], .1, .15, .1, C.shade, { rz: 18, seg: 10 }); }
      else { g.box(.012, .152, .126, -.05, .01, .093, C.stitch, { r: .002 }); g.tube([[-.05, .163, .09], [-.09, .19, .1], [-.05, .165, .11], [-.01, .195, .1], [-.05, .163, .09]], .004, C.stitch, { n: 16, rad: 4 }); } }
    if (s === 3) { frame(g, 0, .17, .28, .22, C.brass).line([[-.08, .05], [.08, .05]], .012, C.ink, .013).line([[-.09, .015], [.09, .015]], .006, C.ink, .013).line([[-.09, -.01], [.05, -.01]], .006, C.ink, .013).disc(.07, -.05, .02, C.red, .014).off(); book(g, -.02, .012, .17, .035, .12, C.blue, 8); }
  },
  w_song(g, s) {
    if (s === 1) { g.box(.2, .1, .08, 0, .012, .09, '#8a5a3c', { r: .014 }); g.on('z', 0, .062, .131).disc(-.05, 0, .034, '#5a4030', .002).disc(-.05, 0, .014, C.brass, .004).off(); for (const x of [.03, .065]) g.lathe([[.012, 0], [.012, .01], [0, .01]], x, .06, .13, C.brass, { rx: 90, seg: 8 }); g.tube([[.08, .11, .08], [.13, .26, .07]], .003, C.iron, { rad: 4 });
      for (const [x, y] of [[-.02, .21], [.05, .27]]) g.on('z', x, y, .008).disc(0, 0, .014, C.ink, .002, { sq: .8 }).line([[.012, 0], [.012, .055], [.03, .045]], .005, C.ink).off(); }
    if (s === 2) { g.box(.03, .03, .05, 0, .5, .025, C.wood); g.tube([[-.1, .4, .06], [0, .47, .06], [.1, .4, .06]], .005, C.iron, { n: 8, rad: 4 });
      g.sheet((u, v) => { const w = .08 + v * .1 + (v > .55 ? (v - .55) * .12 : 0); return [(u - .5) * 2 * w, .42 - v * .4, .06 + .02 * Math.sin(u * 19) * (.3 + v)]; }, 12, 6, (u, v) => v < .06 ? C.brass : Math.floor(u * 12) % 3 === 0 ? '#8a3558' : C.posy); for (const x of [-.07, 0, .07]) g.ball(.012, .012, .008, x, .33 - Math.abs(x) * .4, .09, C.brass, { seg: 6 }); }
    if (s === 3) { frame(g, 0, .18, .28, .24, C.brass).rect(-.126, -.106, .252, .212, '#3b2c40', .013).fill([[-.03, .1], [.03, .1], [.075, -.09], [-.075, -.09]], '#8f6f55', .014); person(g, 0, -.02, C.posy, '#a87552', .016); for (let i = 0; i < 6; i++) g.disc(-.1 + i * .04, .085, .01, '#ffd98a', .017, { n: 8 }); g.off(); }
    if (s === 'away') { g.ball(.15, .075, .07, 0, .085, .1, C.posy, { seg: 12, rz: 5 }); g.on('z', -.02, .09, .165).patch(0, 0, .1, .07, '#8a3558', .006, 9).off(); for (const x of [-.06, .06]) g.ball(.01, .01, .006, x, .13, .155, C.brass, { seg: 6 }); }
  },
  w_sister(g, s) {
    frame(g, -.06, .15, .16, .2).rect(-.066, -.086, .132, .172, '#a9c4c6', .013).rect(-.066, -.086, .132, .05, '#7f9a72', .014); if (s === 3) { person(g, -.022, -.01, C.red, '#a87552', .016); person(g, .026, -.014, C.blue, '#a87552', .017); } else person(g, 0, -.01, C.red, '#a87552', .016); g.off();
    if (s === 2 || s === 'away') { g.push(.11, .012, .1, -8, -8); const flat = s === 'away'; g.box(.14, .1, flat ? .006 : .035, 0, 0, 0, '#c9b08a', { r: .006 }); g.on('z', 0, .05, flat ? .004 : .019).line([[-.065, .045], [0, -.005], [.065, .045]], .005, C.wood).off(); if (!flat) for (let i = 0; i < 4; i++) g.lathe([[0, 0], [.018, 0], [.018, .005], [0, .005]], -.04 + i * .025, .09 + (i % 2) * .012, 0, C.brass, { rx: 80, seg: 10 }); else g.on('z', .02, .02, .005).line([[-.03, 0], [.03, .012]], .004, C.red).off(); g.pop(); }
    if (s === 3) { for (let i = 0; i < 3; i++) { const a = -.03 + i * .03; g.tube([[.12, .03, .09], [.12 + a, .15 + (i % 2) * .03, .09]], .003, C.green, { rad: 4 }); g.ball(.02, .02, .02, .12 + a, .165 + (i % 2) * .03, .09, ['#A8483C', C.cream, C.posy][i], { seg: 7 }); } g.lathe([[0, 0], [.025, 0], [.032, .05], [.02, .08], [0, .08]], .12, .012, .09, C.blue, { seg: 10 }); }
  },
  w_garden(g, s) {
    pot(g, 0, .012); if (s === 'away') { g.tube([[.0, .1, .09], [.015, .15, .09], [.035, .145, .09]], .003, '#9a8458', { n: 5, rad: 4 }); return; }
    const n = s === 1 ? 2 : s === 2 ? 9 : 11, h = s === 1 ? .06 : .36; g.tube([[0, .1, .09], [.008, .1 + h * .5, .09], [0, .1 + h, .09]], s === 1 ? .004 : .007, C.green, { n: 6, rad: 5 });
    for (let i = 0; i < n; i++) { const f = s === 1 ? 1 : (i + 1) / n, d = i % 2 ? 1 : -1, r = s === 1 ? .03 : .075 * (1.25 - f * .7); g.push(0, .1 + h * f, .09, i * 40 - 60, 0, d * 22).ball(r, .007, r * .5, d * r, 0, 0, i % 3 ? C.green : '#7b9a62', { seg: 7 }).pop(); }
    if (s === 3) { for (const [x, y] of [[0, .49], [-.06, .38], [.07, .33]]) { for (let k = 0; k < 5; k++) g.ball(.021, .021, .012, x + Math.cos(k * 1.257) * .023, y + Math.sin(k * 1.257) * .023, .12, C.posy, { seg: 6 }); g.ball(.013, .013, .012, x, y, .13, '#f0d9a0', { seg: 6 }); } ribbon(g, 0, .135, .155); }
  },
  w_drive(g, s) {
    if (s === 1) { book(g, 0, .012, .13, .024, .1, C.red, 10); g.push(0, .036, .09, 10, -90).line([[-.03, -.02], [.03, -.02], [.02, .02], [-.02, .02], [-.03, -.02]], .006, C.cream, .003).pop(); }
    if (s === 2) { g.box(.34, .006, .14, 0, .012, .09, '#7d7f86', { r: .002, flat: 1 }); for (let i = 0; i < 5; i++) g.box(.035, .002, .008, -.13 + i * .065, .018, .09, C.cream, { flat: 1 }); g.box(.15, .035, .07, 0, .034, .09, C.red, { r: .014, ry: 6 }); g.box(.08, .035, .06, -.008, .066, .09, '#cfdfe2', { r: .014, ry: 6 }); for (const x of [-.045, .045]) for (const z of [.055, .125]) g.lathe([[0, 0], [.017, 0], [.017, .012], [0, .012]], x, .034, z, C.dark, { rx: 90, seg: 9 }); }
    if (s === 3) { g.box(.16, .07, .02, 0, .22, .01, C.wood); g.tube([[0, .23, .02], [0, .23, .05], [0, .25, .052]], .006, C.brass, { rad: 5 }); g.raw(new g.THREE.TorusGeometry(.026, .005, 5, 14), 0, .2, .05, C.brass); g.box(.026, .05, .008, -.014, .125, .05, C.dark, { r: .006, rz: -8 }); g.box(.014, .075, .005, -.016, .07, .05, C.brass, { r: .002, rz: -8 }); g.box(.034, .05, .006, .024, .13, .052, C.red, { r: .006, rz: 14 }); }
    // away: the book is under the table leg, see want_far
  },
};
export const wantIds = Object.keys(DRAW);
export function wantParts(kit) {
  const [wx, wy] = kit.slots.want, clock = c => c.sign.startsWith('clock'), k = c => `${c.want.id}${c.want.state}${clock(c)}`;
  const go = (g, c) => clock(c) ? g.push(kit.slots.high[0], kit.slots.high[1] - .22, 0, 0, 0, 0, 1.2) : g.push(wx, wy, 0, 0, 0, 0, 1.2); // the clock takes the corner, so the shelf moves
  return [
    ['want', [wx, wy, 0], k, (g, c) => { const { id, state } = c.want; if (!DRAW[id]) return; go(g, c); DRAW[id](g, state || 1); g.pop(); }, { id: null, mat: 'want' }],
    ['want_shelf', 0, c => k(c) + c.season, (g, c) => { if (!DRAW[c.want.id] || (c.want.id === 'w_song' && c.want.state === 2)) return; go(g, c); g.box(.36, .02, .17, 0, -.01, .086, kit.wood || C.wood, { grain: 'x' }); for (const s of [-1, 1]) g.box(.018, .06, .11, s * .12, -.07, .06, C.iron, { r: .004 }); g.pop(); }, { id: null }],
    ['want_far', 0, k, (g, c) => {
      const { id, state } = c.want;
      if (id === 'w_drive' && state === 'away') { const [x, y, z] = kit.slots.leg; g.box(.12, .022, .09, x, y, z, C.red, { r: .004, ry: 12 }); }
      if (id !== 'w_stall' || state !== 3) return;
      const [x, y, z] = kit.slots.stall; g.push(x, y, z); // the stall, open for business
      for (let i = 0; i < 7; i++) g.box(.112, .62, .03, -.336 + i * .112, 0, .14, i % 2 ? C.dado : '#719a92', { r: .005, grain: 'y', flat: 1 }); g.box(.86, .03, .34, 0, .62, .02, C.table, { grain: 'x', flat: 1 }); for (const s of [-1, 1]) g.box(.035, 1.42, .035, s * .4, 0, .0, C.wood, { flat: 1 });
      for (let i = 0; i < 8; i++) g.push(-.385 + i * .11, 1.42, .06, 0, 24).box(.108, .02, .42, 0, 0, .06, i % 2 ? C.cream : '#A8483C', { r: .004, flat: 1 }).pop(); for (let i = 0; i < 8; i++) g.push(-.385 + i * .11, 1.27, .325).fill(rr(.108, .08, [.05, .05, 0, 0]).map(([a, b]) => [a - .054, b]), i % 2 ? C.cream : '#A8483C', .002, { v: 0 }).pop();
      for (let i = 0; i < 5; i++) g.ball(.045, .045, .045, -.28 + i * .085, .69, .07 + (i % 2) * .05, ['#A8483C', C.green, '#d9b36a'][i % 3], { seg: 8 }); g.box(.16, .12, .12, .27, .65, .04, '#c9a46a', { flat: 1 }); g.on('z', 0, .32, .156).disc(0, 0, .13, C.cream).line([[-.07, 0], [-.03, .04], [.02, -.03], [.07, .03]], .016, '#A8483C', .004).off(); g.pop();
    }, { id: null, cast: false }],
  ];
}
