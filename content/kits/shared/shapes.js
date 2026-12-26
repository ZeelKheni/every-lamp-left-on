// Shape objects: the loose things for the early scenes (shapeProps) and the large signs that stay from age 2 (shapeParts), for the six Must shapes.
// A kit says where they go with kit.slots: high [x,y] free wall 1.1 x .45 (centre) | corner [x,z] | door [x,z] | drawer [x,y,z] its front faces right |
// kin [x,z] small chair | heater [x,z] | under [x,z] below the bed | strings [[x,y,z,length],..] | tree, bench, fence [x,ground y,z] | leaves [x,y] in the window | wallShade [x,y]
import { C, rr } from '../../room/geo.js';
const TIN = '#3f6f9c';
const tin = (g, open) => { g.box(.2, .12, .14, 0, 0, 0, TIN, { r: .02 }); g.box(.21, .03, .15, open ? .02 : 0, .118, 0, '#5486b0', { r: .012 }); g.on('z', 0, .06, .071).disc(0, 0, .036, C.cream).line([[-.02, -.006], [0, .016], [.02, -.006]], .007, C.red, .004).off(); g.box(.03, .02, .012, .05, .1, .073, C.brass, { r: .003 }); };
const phone = (g, up = true) => { g.push(0, .006, 0, 14, -90); g.plate(rr(.09, .17, [.014, .014, .014, .014]).map(([a, b]) => [a - .045, b - .085]), .012, 0, 0, 0, '#2f3440', { r: .003 }); if (up) g.rect(-.037, -.07, .074, .14, '#cfe0e4', .008).disc(0, .025, .017, C.sage, .01).rect(-.026, -.03, .052, .012, '#5f6d76', .01).disc(-.018, -.052, .009, C.green, .01).disc(.018, -.052, .009, C.red, .01); else g.disc(-.024, .06, .009, '#6b7280', .008); g.pop(); };
const envelope = (g, k = '#e4d6bb') => { g.box(.17, .11, .008, 0, 0, 0, k, { r: .002 }); g.on('z', 0, .055, .005).line([[-.08, .05], [0, -.008], [.08, .05]], .004, C.wood).rect(.045, .015, .026, .03, C.red, .002).off(); };
const sprig = (g, h, n, r, k = C.green) => { g.tube([[0, 0, 0], [.008, h * .5, 0], [0, h, 0]], .006, '#7b5a3c', { n: 5, rad: 5 }); for (let i = 0; i < n; i++) { const f = (i + 1.4) / (n + .4), d = i % 2 ? 1 : -1; g.push(0, h * f, 0, i * 50, 0, d * 25).ball(r, .006, r * .55, d * r, 0, 0, i % 3 ? k : '#7b9a62', { seg: 7 }).pop(); } };
// The clock nobody wanted: base at 0,0,0, back to the wall.
export function clock(g) {
  const w = '#5b3a2c', l = '#7a5140'; g.box(.36, .3, .24, 0, 0, 0, w, { grain: 'y' }); g.box(.27, 1.05, .19, 0, .3, 0, w, { grain: 'y' }); g.box(.38, .42, .24, 0, 1.33, 0, w, { grain: 'y' });
  g.plate([[-.21, 0], [.21, 0], [.15, .07], [.06, .1], [0, .19], [-.06, .1], [-.15, .07]], .2, 0, 1.75, 0, l, { r: .012 }); g.ball(.028, .028, .028, 0, 1.955, 0, C.brass, { seg: 8 }); for (const y of [.3, 1.32]) g.box(.4, .03, .26, 0, y - .015, 0, l);
  g.on('z', 0, 1.54, .121).disc(0, 0, .155, C.brass, .002, { n: 24 }).disc(0, 0, .14, '#ede0c2', .004, { n: 24 }); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.2832; g.line([[Math.sin(a) * .105, Math.cos(a) * .105], [Math.sin(a) * .13, Math.cos(a) * .13]], .012, C.ink, .006); } g.line([[0, 0], [.03, .09]], .012, C.ink, .008).line([[0, 0], [-.06, .03]], .016, C.ink, .008).off();
  g.on('z', 0, .82, .097).fill(rr(.17, .8, [.02, .02, .08, .08]).map(([a, b]) => [a - .085, b - .4]), '#2f211c', .002).line([[0, .3], [.02, -.2]], .009, C.brass, .004).disc(.022, -.23, .045, C.brass, .006).off();
}
// The phone rings: a lit screen, tipped up so that it can be read from across the room.
const slab = (g, w, h, d, k, z) => g.push(0, .1, 0, 0, -28).plate(rr(w, h, [.02, .02, .02, .02]).map(([a, b]) => [a - w / 2, b - h / 2]), d, 0, 0, z, k, { r: .003 }).pop();
const ringing = g => slab(g, .14, .25, .018, '#2f3440', 0);
ringing.glow = g => { g.push(0, .1, 0, 0, -28).rect(-.06, -.108, .12, .216, '#dcebea', .013).disc(0, .045, .03, C.sage, .015).disc(0, .056, .012, C.cream, .016).rect(-.02, .02, .04, .02, C.cream, .016).rect(-.042, -.012, .084, .016, '#5f6d76', .015).disc(-.03, -.07, .017, '#4f9a55', .015).disc(.03, -.07, .017, '#c2453a', .015).pop(); };
// Black, and still warm: it glows in its cracks, and the air above it wobbles.
const hotStone = g => { g.push(0, 0, .05); g.ball(.12, .085, .095, 0, .08, 0, '#2b2a30', { seg: 9, ry: 20, flat: 1 }).ball(.06, .05, .05, .06, .11, .02, '#3b3a42', { seg: 7, flat: 1 }).ball(.05, .045, .05, -.07, .06, .04, '#35343b', { seg: 7, flat: 1 }); g.pop(); };
hotStone.glow = g => { g.push(0, .08, .152); for (const l of [[[-.09, .01], [-.04, .03], [-.01, -.01], [.04, .015], [.08, -.02]], [[-.01, -.01], [-.02, -.05]], [[.04, .015], [.05, .05]]]) g.line(l, .011, '#FF9A3A', .004, { v: 0 }); for (const [x, h] of [[-.06, .13], [0, .16], [.06, .13]]) g.line([[x, .1], [x + .018, .1 + h * .3], [x - .014, .1 + h * .65], [x + .008, .1 + h]], .009, '#FFE3B8', 0, { v: 0 }); g.pop(); };
export function shapeProps() {
  return {
    // The step a tree has split: two halves of one slab, tipped apart, with the crack running to the front.
    split_step: g => { for (const s of [-1, 1]) { g.push(s * .2, .03, 0, s * 3, 0, -s * 7); g.box(.37, .07, .34, 0, 0, 0, s < 0 ? '#c9bda6' : '#bfb299', { r: .012 }); g.pop(); } g.box(.09, .05, .3, 0, 0, 0, '#5a4436', { r: .02 }); g.on('z', .02, .02, .176).line([[-.02, .06], [.01, .035], [-.015, .01], [.005, -.02]], .012, '#6b574a').off(); },
    // What the soil hid: the same bark as the grown tree.
    root: g => { for (const [a, r, h] of [[78, .3, .05], [20, .24, .045], [160, .25, .045], [-70, .2, .04]]) { const c = Math.cos(a / 57.3), s = Math.sin(a / 57.3); g.tube([[0, .16, 0], [c * r * .4, .13, s * r * .4], [c * r * .8, .1, s * r * .8 + .02], [c * r * 1.15, .015, s * r * 1.15 + .03]], h * .55, '#6f5140', { n: 8, rad: 6 }); } g.lathe([[.06, .05], [.035, .13], [.02, .2]], 0, 0, 0, '#6f5140', { seg: 8 }); },
    phone: ringing, tin: g => tin(g), envelope: g => g.push(0, 0, 0, 0, -12) && envelope(g),
    chip: g => g.push(0, .004, 0, 20, -90).plate([[-.05, -.03], [.045, -.045], [.055, .02], [0, .05], [-.04, .025]], .012, 0, 0, 0, C.cream, { r: .003 }).line([[-.038, .0], [.045, -.01]], .009, C.blue, .008),
    cards_old: g => { for (let i = 0; i < 5; i++) g.push((i - 2) * .012, i * .006, 0, (i - 2) * 9, -84).push(0, 0, 0) && envelope(g, ['#e4d6bb', '#d9b6b0', '#c5d3cf', '#e0d0a8', '#d0c4d8'][i]), g.pop().pop(); g.tube([[-.1, .035, -.05], [0, .045, -.05], [.1, .035, -.05]], .005, C.red, { rad: 4 }); },
    trowel: g => { g.push(0, .02, 0, 0, 0, 90).lathe([[0, 0], [.014, .005], [.015, .09], [0, .1]], 0, 0, 0, '#A8483C', { seg: 8 }).pop(); g.tube([[0, .02, 0], [.05, .02, 0]], .006, C.iron); g.push(.05, .014, 0, 0, -90).plate([[0, -.032], [.07, -.03], [.125, 0], [.07, .03], [0, .032]], .006, 0, 0, 0, '#8b9196', { r: .002 }).pop(); },
    seedling: g => { g.push(0, 0, 0, 0, 0, 0, 1.9); g.ball(.09, .035, .08, 0, .01, 0, '#5a4436', { seg: 9 }); g.push(0, .02, 0); sprig(g, .27, 6, .05); g.pop().pop(); },
    clock: g => clock(g),
    letters: g => { for (let i = 0; i < 6; i++) g.push((i % 2) * .008, i * .012, 0, (i % 3 - 1) * 4, -90).push(0, -.055, 0) && envelope(g, i % 2 ? '#e4d6bb' : '#d8c6a2'), g.pop().pop(); g.box(.19, .004, .014, 0, .068, 0, C.blue, { r: .001 }); g.box(.014, .004, .13, 0, .069, 0, C.blue, { r: .001 }); },
    photos: g => { for (let i = 0; i < 4; i++) { g.push((i - 1.5) * .07, .004 + i * .004, (i % 2) * .03, [14, -8, 5, -16][i], -90).rect(-.055, -.07, .11, .14, C.cream, .001).rect(-.045, -.045, .09, .105, ['#a9bcc4', '#c5b59a', '#b8c0a4', '#c9b0a0'][i], .002); g.fill([[-.03, -.045], [.03, -.045], [.018, 0], [-.018, 0]], ['#A8483C', C.blue, C.green, C.purple][i], .003).disc(0, .018, .019, ['#8a5a3c', '#d9b08c', '#a87552', '#c98f6a'][i], .004).pop(); } },
    stone: hotStone,
    coat_kin: g => { g.sheet((u, v) => { const w = .1 + Math.min(1, v * 3) * .06 + v * .05; return [(u - .5) * 2 * w, .62 - v * .6, .05 + .025 * Math.sin(u * 3.14) + .012 * Math.sin(u * 21) * v]; }, 12, 6, (u, v) => Math.abs(u - .5) < .05 ? '#2f4457' : '#48647d'); for (const s of [-1, 1]) g.tube([[s * .12, .56, .05], [s * .19, .38, .06], [s * .18, .2, .07]], .035, '#48647d', { n: 6 }); for (let i = 0; i < 3; i++) g.ball(.013, .013, .008, .03, .48 - i * .13, .085, C.brass, { seg: 6 }); },
    bag: g => { g.box(.34, .2, .15, 0, 0, 0, '#6d7a4e', { r: .05 }); g.box(.3, .012, .012, 0, .195, 0, C.brass, { r: .003 }); for (const z of [-.05, .05]) g.tube([[-.09, .17, z], [-.07, .29, z * .6], [.07, .29, z * .6], [.09, .17, z]], .01, '#4b5436', { n: 10 }); g.on('z', .06, .09, .076).patch(0, 0, .09, .07, '#A8483C', .001, 6).off(); g.ball(.035, .03, .03, -.12, .2, .03, C.cream, { seg: 7 }); },
    glasses: g => { for (const s of [-1, 1]) { g.raw(new g.THREE.TorusGeometry(.034, .006, 5, 16), s * .042, .04, .04, C.ink); g.tube([[s * .076, .046, .04], [s * .078, .046, -.05], [s * .078, .02, -.075]], .004, C.ink, { rad: 4 }); } g.tube([[-.01, .046, .04], [0, .052, .04], [.01, .046, .04]], .004, C.ink, { rad: 4 }); },
    cloth_warm: g => { for (let i = 0; i < 3; i++) g.box(.22 - i * .008, .025, .15 - i * .006, 0, i * .024, 0, i === 1 ? C.cream : '#c98a78', { r: .012, ry: i * 2 }); g.tube([[-.04, .1, 0], [-.05, .13, 0], [-.035, .16, 0]], .004, C.cream, { rad: 4 }); g.tube([[.03, .1, 0], [.02, .13, 0], [.035, .16, 0]], .004, C.cream, { rad: 4 }); },
    twig: g => { g.lathe([[0, 0], [.05, 0], [.07, .1], [.078, .1], [.078, .12], [0, .11]], 0, 0, 0, '#b0694c', { seg: 12 }); g.push(0, .1, 0); sprig(g, .2, 5, .035); g.pop(); },
    scarf: g => { g.box(.24, .035, .1, 0, 0, 0, C.red, { r: .015 }); g.box(.22, .03, .1, .006, .034, 0, '#b63a34', { r: .014, ry: 3 }); for (let i = 0; i < 6; i++) g.box(.03, .008, .008, .13, .012, -.04 + i * .016, C.cream, { r: .001 }); },
  };
}
const SIGN = {
  ring_a(g, c, S) { const [x, y] = S.high; // drawings that came by post, from a hand nobody here knows
    g.tube([[x - .56, y + .19, .03], [x, y + .15, .03], [x + .56, y + .19, .03]], .004, C.stitch, { n: 10, rad: 4 });
    ['#c98a5a', '#7fa3b5', '#b56a72', '#8fa56f'].forEach((k, i) => { const u = i * .29 - .435; g.on('z', x + u, y - .0, .034, [3, -4, 2, -3][i]).rect(-.115, -.15, .23, .3, C.cream, .001).rect(-.1, -.1, .2, .235, k, .003);
      if (i === 0) g.disc(0, .03, .05, C.cream, .005).fill([[-.1, -.1], [.1, -.1], [.1, -.05], [0, -.01], [-.1, -.05]], '#6b4a38', .005); if (i === 1) g.fill([[-.07, -.05], [.07, -.05], [.045, -.08], [-.045, -.08]], C.ink, .005).fill([[-.01, -.04], [-.01, .1], [.06, -.03]], C.cream, .005);
      if (i === 2) g.disc(-.02, .03, .045, '#8a5a3c', .005).fill([[-.07, -.1], [.03, -.1], [.01, -.02], [-.05, -.02]], C.ink, .005).line([[-.04, .02], [-.015, .01], [.005, .025]], .006, C.cream, .007); if (i === 3) g.rect(-.05, -.06, .1, .09, C.cream, .005).fill([[-.065, .03], [.065, .03], [0, .09]], '#A8483C', .005).rect(-.012, -.06, .026, .05, C.ink, .007);
      g.off(); g.box(.014, .04, .014, x + u, y + .135, .04, C.wood, { r: .003 }); }); },
  ring_b(g, c, S) { const [x, y, z] = S.drawer; // the drawer that will not shut
    g.box(.2, .1, .26, x + .1, y, z, '#7c5b45', { r: .006 }); g.box(.02, .13, .29, x + .2, y - .01, z, kitWood(S), { r: .006 }); g.ball(.014, .014, .014, x + .218, y + .055, z, C.brass, { seg: 6 });
    for (let i = 0; i < 7; i++) g.box(.11, .13, .008, x + .1 + (i % 3 - 1) * .02, y + .035 + (i % 2) * .018, z - .1 + i * .033, ['#e4d6bb', '#d9b6b0', '#c5d3cf', '#e0d0a8', '#d0c4d8'][i % 5], { ry: 6 - i * 2, rz: (i % 3 - 1) * 7, r: .002 });
    g.push(...S.phone).push(0, 0, 0); phone(g, false); g.pop().pop(); },
  finger_a(g, c, S) { const [x, z] = S.kin; // kin's chair, empty, with the things mended next door
    g.push(x, 0, z, S.kin[2] || 0); g.box(.3, .03, .28, 0, .34, 0, C.blue, { grain: 'x' }); for (const a of [-.12, .12]) { g.box(.028, .34, .028, a, 0, .11, C.blue); g.box(.028, .68, .028, a, 0, -.12, C.blue); } g.box(.27, .1, .018, 0, .55, -.12, C.blue); g.box(.27, .04, .018, 0, .43, -.12, C.blue);
    g.box(.13, .1, .08, -.06, .37, 0, '#b98f5f', { r: .01 }); g.on('z', -.06, .42, .041).disc(-.025, 0, .026, C.ink).stitch([[.02, -.035], [.03, .035]], .004).off(); g.lathe([[0, 0], [.04, .01], [.05, .05], [.03, .09], [0, .1]], .08, .37, .02, C.cream, { seg: 12 }); g.on('z', .08, .42, .072).line([[-.03, -.03], [-.005, .0], [-.012, .035]], .006, C.brass).off(); g.pop(); },
  finger_b(g, c, S) { for (const [x, y, z, l] of S.strings) { g.tube([[x - l / 2, y, z], [x - l / 6, y - .025, z + .012], [x + l / 6, y + .02, z + .012], [x + l / 2, y, z]], .009, C.red, { n: 8, rad: 5 }); for (const s of [-1, 1]) g.raw(new g.THREE.TorusGeometry(.024, .007, 4, 10), x + s * .024, y + .008, z + .02, C.red, { rz: s * 20, R: [1.2, .8, 1] }); g.tube([[x, y, z + .02], [x - .02, y - .09, z + .02]], .006, C.red, { rad: 4 }); g.tube([[x, y, z + .02], [x + .03, y - .08, z + .02]], .006, C.red, { rad: 4 }); } },
  tin_a(g, c, S) { if (handed(c)) return; const [x, z] = S.under; g.push(x, .0, z, -14); tin(g); g.pop(); g.on('y', x + .17, .008, z + .12, 0); for (let i = 0; i < 3; i++) g.line([[i * .035, -.03 - i * .012], [i * .035 + .012, 0], [i * .035, .03 + i * .012]], .007, C.ink, .003); g.off(); },
  tin_b(g, c, S) { const [x, z] = S.heater; // something new and needed
    g.push(x, S.heater[2] || 0, z); g.box(.62, .44, .13, 0, .06, 0, '#dfe6e2', { r: .03 }); g.box(.64, .035, .15, 0, .49, 0, '#5b8fae', { r: .012 }); for (let i = 0; i < 8; i++) g.box(.045, .3, .012, -.245 + i * .07, .13, .066, '#aebcbc', { r: .005 }); for (const s of [-1, 1]) g.box(.06, .06, .18, s * .24, 0, 0, '#5b8fae'); g.ball(.022, .022, .012, .265, .465, .07, C.red, { seg: 8 });
    g.box(.64, .035, .006, 0, .3, .076, C.red, { r: .002 }); g.box(.035, .44, .006, -.12, .06, .076, C.red, { r: .002 }); for (const s of [-1, 1]) g.ball(.055, .03, .016, -.12 + s * .055, .33, .085, C.red, { seg: 8, rz: s * 24 }); g.pop(); },
  note_b(g, c, S) { const [x, y] = S.high, w = S.instrument[0] / 2, h = S.instrument[1] / 2; g.on('z', x, y, .002).rect(-w - .03, -h - .03, w * 2 + .06, h * 2 + .06, S.dust, .001).rect(-w, -h, w * 2, h * 2, S.clean, .003).off(); for (const s of [-1, 1]) g.box(.05, .03, .06, x + s * w * .6, y - h - .02, .03, C.iron, { r: .006 }); },
  tree_a(g, c, S) { const [lx, ly] = S.leaves, k = leafCol(c); // twigs across the window, and the crack it made
    g.tube([[lx + .3, ly - .75, -.12], [lx + .12, ly - .3, -.1], [lx - .22, ly - .02, -.12]], .022, '#6f5140', { n: 8, rad: 5 }); g.tube([[lx + .14, ly - .34, -.1], [lx + .28, ly, -.1]], .014, '#6f5140', { rad: 4 });
    if (k) for (let i = 0; i < 16; i++) { const a = i * 2.4; g.ball(.075, .05, .02, lx + Math.cos(a) * (.1 + (i % 5) * .055), ly - .08 + Math.sin(a) * (.05 + (i % 4) * .045), -.09 + (i % 3) * .015, k[i % 3], { seg: 6, rz: i * 40 }); }
    const [x, y] = S.crack; g.on('z', x, y, .003).line([[.02, -.5], [-.02, -.36], [.035, -.24], [0, -.1], [.04, .04], [.01, .2]], .012, '#6b574a').line([[.035, -.24], [.09, -.17], [.1, -.1]], .008, '#6b574a').line([[0, -.1], [-.06, -.03]], .007, '#6b574a').off(); },
  clock_a(g, c, S) { const [x, z] = S.corner; g.push(x, 0, z, 0, 0, 1); clock(g); // and it earns its keep: washing hangs on it
    g.sheet((u, v) => [-.24 + u * .2 + .01 * Math.sin(v * 5), 1.8 - v * .5, .15 + .015 * Math.sin(u * 9 + v * 2)], 5, 5, C.cream); g.sheet((u, v) => [.03 + u * .17, 1.3 - v * .34, .15 + .012 * Math.sin(u * 8 + 1)], 4, 4, (u, v) => Math.floor(v * 6) % 2 ? C.blue : C.cream); g.box(.08, .16, .03, -.12, 1.14, .125, '#A8483C', { r: .012 }); g.box(.1, .05, .032, -.105, 1.1, .128, '#A8483C', { r: .012 }); g.pop(); },
  clock_b(g, c, S) { const [x] = S.corner, p = [[-.18, 0], [.18, 0], [.18, .3], [.135, .32], [.135, 1.32], [.19, 1.35], [.19, 1.75], [.06, 1.85], [0, 1.95], [-.06, 1.85], [-.19, 1.75], [-.19, 1.35], [-.135, 1.32], [-.135, .32], [-.18, .3]]; g.on('z', x, .15, .024).fill(p.map(([a, b]) => [a * 1.14, b * 1.02 - .01]), S.dust, .001).fill(p, S.clean, .003).off(); },
};
const kitWood = S => S.wood || C.wood;
// While you hand the tin over it is a loose thing, and afterwards it is gone.
const handed = c => c.scene === 'tin_return_a' || /firstday$/.test(c.scene || '');
const leafCol = c => ({ winter: null, autumn: ['#c9763a', '#b5563a', '#d09a4a'], spring: ['#9db77a', '#86a566', '#b9c78c'] }[c.season] ?? (c.season === 'winter' ? null : ['#5E7F56', '#6f9160', '#4f7050']));

export function shapeParts(kit) {
  const S = kit.slots, is = (...l) => c => l.includes(c.sign) ? c.sign + c.season : '';
  return [
    ['sign', 0, c => c.sign + (c.sign === 'tree_a' ? c.season : c.sign === 'tin_a' ? handed(c) : ''), (g, c) => { if (SIGN[c.sign]) SIGN[c.sign](g, c, S); }, { id: null }],
    ['sign_case', [S.door[0], 0, S.door[1]], is('note_a'), (g, c) => { if (c.sign === 'note_a') { g.push(S.door[0], 0, S.door[1], S.door[2] || 0); kit.instrument(g, false); g.pop(); } }, { id: null }],
    ['sign_veil', 0, is('tree_a'), (g, c) => { if (c.sign !== 'tree_a') return; const k = '#2f4436', bare = c.season === 'winter'; // leaf shadow over wall and floor
      for (const [face, x, y, z, w, h] of [['z', .1, 1.75, .03, 1.5, .75], ['y', .1, .012, 1.5, 1.5, 1.2]]) { g.on(face, x, y, z); g.line([[w, -h * .6], [w * .3, -.05], [-w * .5, h * .4]], .05, k, .001, { v: 0 }).line([[w * .4, -.1], [w * .2, h * .7]], .035, k, .0015, { v: 0 }); if (!bare) for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46); g.push(Math.cos(a) * r * w, Math.sin(a) * r * h, .012 - i * .0002, 0, 0, i * 47).fill([[-.17, 0], [-.07, .065], [.06, .06], [.17, 0], [.06, -.06], [-.07, -.065]], k, 0, { v: 0 }).pop(); } g.off(); } }, { id: null, cast: false, mat: 'veil' }],
    ['sign_low', 0, is('tree_a', 'tree_b'), (g, c) => {
      if (c.sign === 'tree_a') { const [x, y, z] = S.tree, k = leafCol(c), b = '#6f5140', f = { flat: 1 };
        g.lathe([[.16, 0], [.105, .14], [.085, .7], [.1, 1.45]], x, y, z, b, { seg: 9, grain: 'y', ...f }); for (const [a, h, d] of [[-.55, 1.75, .02], [-.28, 2.1, -.1], [.12, 2.2, 0], [-.75, 1.45, .1]]) g.tube([[x, y + 1.15, z], [x + a * .45, y + h - .25, z + d], [x + a, y + h, z + d]], .035, b, { n: 6, rad: 5, ...f });
        for (const [a, r] of [[60, .25], [170, .22], [290, .24]]) g.box(r, .05, .06, x + Math.cos(a / 57.3) * .16, y, z + Math.sin(a / 57.3) * .16, b, { ry: -a, r: .02, ...f }); // roots lift the paving
        if (k) for (let i = 0; i < 20; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 20); g.ball(.2, .14, .12, x - .32 + Math.cos(a) * r * .62, y + 1.95 + Math.sin(a) * r * .32, z + .02 + (i % 3) * .05, k[i % 3], { seg: 7, ...f }); }
        for (const [a, h] of [[-.5, 1.62], [-.1, 1.7]]) { g.ball(.05, .034, .03, x + a, y + h, z + .2, '#8a5a4a', { seg: 7, ...f }); g.ball(.024, .024, .022, x + a + .045, y + h + .03, z + .2, '#8a5a4a', { seg: 6, ...f }); } }
      if (c.sign === 'tree_b') { let [x, y, z] = S.bench; g.push(x, y, z); for (let i = 0; i < 3; i++) g.box(.72, .025, .085, 0, .4, -.1 + i * .1, '#c98f5e', { grain: 'x', flat: 1 }); for (const h of [.58, .72]) g.box(.72, .085, .025, 0, h, -.17, '#c98f5e', { grain: 'x', flat: 1, rx: -8 }); for (const s of [-.28, .28]) { g.box(.05, .4, .26, s, 0, 0, C.iron, { flat: 1 }); g.box(.035, .42, .03, s, .4, -.17, C.iron, { flat: 1 }); } g.pop();
        [x, y, z] = S.fence; for (let i = 0; i < 6; i++) g.plate([[-.04, 0], [.04, 0], [.04, .8], [0, .88], [-.04, .8]], .02, x + i * .1, y, z, '#ddd2bd', { r: .003, flat: 1 }); for (const h of [.2, .6]) g.box(.62, .05, .02, x + .25, y + h, z - .02, '#ddd2bd', { flat: 1 });
        g.lathe([[.05, 0], [.022, .06], [.02, 1.6], [0, 1.6]], S.post[0], y, S.post[2], C.iron, { seg: 8, flat: 1 }); g.tube([[S.post[0], y + 1.6, S.post[2]], [S.post[0] + .06, y + 1.72, S.post[2]], [S.post[0] + .16, y + 1.7, S.post[2]]], .014, C.iron, { rad: 5, flat: 1 }); }
    }, { id: null, cast: false }],
    ['sign_light', 0, is('tree_b'), (g, c) => { if (c.sign === 'tree_b') g.ball(.055, .065, .055, S.post[0] + .16, S.post[1] + 1.63, S.post[2], '#fff0c8', { seg: 9, flat: 1 }); }, { id: null, cast: false, mat: 'bulb' }],
  ];
}
