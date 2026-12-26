// Loose things for the country cards. Made like shapeProps in shapes.js: origin at the place where the thing lies, or at the hand that holds it.
// A builder may have .glow: a second mesh that shines by itself (the sparkler). Sizes are a little larger than life, so that they read at 100 px per metre.
import { C, rr } from '../../room/geo.js';
const WICKER = '#b98a4e', WICKER2 = '#8f6536', LEMON = '#E3BC3C', PAPER = '#F6EFDC';
const ring = (g, x, y, z, r, k, w = .006) => g.raw(new g.THREE.TorusGeometry(r, w, 4, 12), x, y, z, k);

// Hangs from the hand: old striped blanket, one mended patch, and a tag that says 50.
function blanket(g) {
  const k = [C.linen, C.you, C.linen, C.cream, C.linen, C.dado];
  g.sheet((u, v) => [(u - .5) * (.36 + v * .06), .1 - v * .36 - .025 * Math.sin(u * 3.14) * (1 - v), .05 + .022 * Math.sin(u * 15) * (.4 + v)], 14, 12, (u, v) => v > .94 ? C.cream : k[Math.min(5, Math.floor(v * 6))]);
  g.tube([[.03, .06, .08], [.06, .03, .1], [.07, 0, .1]], .004, C.red, { rad: 4 });
  g.push(.07, -.07, .105, 0, 0, -8).plate([[-.09, -.055], [.09, -.055], [.09, .035], [.06, .065], [-.06, .065], [-.09, .035]], .01, 0, 0, 0, PAPER, { r: .003, flat: 1 });
  g.line([[-.015, .03], [-.055, .03], [-.055, .002], [-.02, .002], [-.02, -.035], [-.058, -.035]], .013, C.red, .007).line([[.018, .03], [.056, .03], [.056, -.035], [.018, -.035], [.018, .036]], .013, C.red, .007).pop();
}
// In front of the sill, between the two who pull: three pulls lift it by .3. The rope runs back over the sill.
function basket(g) {
  const T = g.THREE; g.push(-.24, -.12, .56);
  g.raw(new T.CylinderGeometry(.15, .11, .15, 14, 1), 0, .075, 0, WICKER, { R: [1, 1, .55] });
  for (let j = 0; j < 3; j++) g.raw(new T.TorusGeometry(.124 + j * .013, .007, 4, 16), 0, .035 + j * .045, 0, WICKER2, { rx: 90, R: [1, .55, 1] });
  g.raw(new T.TorusGeometry(.152, .014, 5, 16), 0, .15, 0, WICKER2, { rx: 90, R: [1, .55, 1] });
  for (const [a, b, c] of [[-.075, .17, .01], [.005, .18, .03], [.08, .168, .01], [-.03, .2, -.02], [.045, .205, -.01]]) g.ball(.045, .036, .036, a, b, c, LEMON, { seg: 8, rz: a * 300 });
  g.ball(.035, .008, .018, .03, .235, 0, C.green, { seg: 6, rz: 20 });
  g.tube([[-.145, .15, 0], [-.11, .29, 0], [0, .35, 0], [.11, .29, 0], [.145, .15, 0]], .01, WICKER2, { n: 12, rad: 5 });
  g.tube([[0, .35, 0], [.01, .5, -.03], [.03, .56, -.25], [.04, .4, -.6]], .01, C.stitch, { n: 12, rad: 5 }); g.ball(.02, .02, .02, 0, .36, 0, C.stitch, { seg: 7 }); g.pop();
}
// Hangs from its loop, on the edge of the shelf by the stove.
function stocking(g) {
  g.push(.16, 0, .12); ring(g, 0, -.01, 0, .018, C.cream, .005);
  g.box(.14, .27, .07, 0, -.33, 0, C.red, { r: .03 }); g.box(.21, .115, .075, .05, -.4, 0, C.red, { r: .036 });
  g.ball(.05, .055, .04, .13, -.343, 0, C.cream, { seg: 9 }); g.ball(.045, .045, .04, -.035, -.355, 0, C.cream, { seg: 9 }); g.ball(.055, .05, .045, .0, -.235, .012, '#b63a34', { seg: 9 }); // toe, heel, the lump
  g.box(.165, .075, .085, 0, -.09, 0, C.cream, { r: .022 }); g.on('z', 0, -.17, .036).patch(-.02, .0, .055, .05, C.green, .001, 6).off(); g.pop();
}
// A fan of four cards that lean back, and the rest of the pack.
function cards(g) {
  const face = (i) => { const o = rr(.1, .16, [.012, .012, .012, .012]).map(([a, b]) => [a - .05, b + .03]); g.plate(o, .004, 0, 0, 0, PAPER, { r: .001, flat: 1 });
    g.line([[-.041, .04], [.041, .04], [.041, .18], [-.041, .18], [-.041, .04]], .004, [C.blue, C.red, C.green, C.brass][i], .003);
    if (i === 0) g.fill([[-.022, .115], [.022, .115], [.012, .075], [-.012, .075]], C.blue, .004).line([[0, .078], [0, .058]], .008, C.blue, .004).line([[-.018, .055], [.018, .055]], .008, C.blue, .004); // cup
    if (i === 1) g.disc(-.012, .125, .015, C.red, .004).disc(.012, .125, .015, C.red, .0045).fill([[-.026, .12], [.026, .12], [0, .08]], C.red, .005); // heart
    if (i === 2) g.fill([[0, .155], [.024, .115], [0, .07], [-.024, .115]], C.green, .004).line([[0, .15], [0, .055]], .006, PAPER, .006); // leaf
    if (i === 3) g.disc(0, .11, .03, C.brass, .004).disc(0, .11, .017, PAPER, .005).disc(0, .11, .009, C.brass, .006); }; // coin
  g.push(0, .0, 0, 0, -14); for (let i = 0; i < 4; i++) { g.push(0, 0, i * .007, 0, 0, 33 - i * 22); face(i); g.pop(); } g.pop();
  for (let i = 0; i < 4; i++) g.box(.1, .011, .15, .2, i * .011, .05, i === 3 ? C.red : i % 2 ? '#d9cdb2' : PAPER, { r: .002, ry: -14 + i * 3 }); g.push(.2, .046, .05, -5, -90).stitch([[-.035, -.06], [.035, -.06], [.035, .06], [-.035, .06], [-.035, -.06]], .001).pop();
}
// One small tooth, large enough to throw.
function tooth(g) {
  const k = '#FBF6E8'; g.push(0, 0, .16); g.ball(.056, .042, .04, 0, .085, 0, k, { seg: 10, flat: 1 });
  for (const s of [-1, 1]) { g.ball(.031, .03, .034, s * .027, .112, 0, k, { seg: 9, flat: 1 }); g.lathe([[0, 0], [.012, .004], [.026, .07]], s * .029, .004, 0, '#efe3c8', { seg: 8, rz: s * 7, flat: 1 }); }
  g.on('z', 0, .1, .041).line([[-.026, .008], [-.03, -.016]], .008, '#ffffff', .001).off(); g.pop();
}
// A demon of folded paper: two horns, thick brows, a mouth that is all teeth and no harm.
function mask(g) {
  g.push(0, 0, .05); const face = [[0, -.13], [.06, -.118], [.105, -.07], [.125, 0], [.115, .07], [.07, .118], [0, .13], [-.07, .118], [-.115, .07], [-.125, 0], [-.105, -.07], [-.06, -.118]];
  for (const s of [-1, 1]) { g.plate([[-.032, 0], [.032, 0], [.016 * s, .1]], .014, s * .066, .092, -.004, LEMON, { r: .003, flat: 1 }); g.on('z', s * .066, .092, .004).line([[-.02, .035], [.022, .035]], .008, C.wood, .001).off(); g.tube([[s * .122, .01, 0], [s * .16, .02, -.02], [s * .15, .06, -.05]], .004, C.cream, { rad: 4 }); }
  g.plate(face, .02, 0, 0, 0, '#D2473A', { r: .006, flat: 1 }); g.on('z', 0, 0, .0105);
  for (const s of [-1, 1]) g.disc(s * .05, .028, .029, PAPER, .001).disc(s * .044, .024, .012, C.ink, .002).fill([[s * .012, .052], [s * .1, .092], [s * .104, .066], [s * .014, .03]], C.ink, .003);
  g.fill([[-.024, -.03], [.024, -.03], [0, .014]], '#A8332B', .002).fill([[-.075, -.05], [.075, -.05], [.055, -.092], [-.055, -.092]], C.ink, .002).rect(-.05, -.064, .1, .014, PAPER, .003);
  for (const s of [-1, 1]) g.fill([[s * .058, -.09], [s * .028, -.09], [s * .043, -.045]], PAPER, .004); g.line([[0, .13], [0, .06]], .004, '#A8332B', .001).off(); g.pop();
}
// Roasted beans on a square of paper, some already escaping.
function beans(g) {
  g.push(0, 0, 0, 0, 0, 0, 1.3);
  g.sheet((u, v) => { const a = (u - .5) * 2, b = (v - .5) * 2; return [a * .13, .008 + .05 * Math.max(a * a, b * b) ** 2, b * .11]; }, 6, 6, (u, v) => u < .1 || u > .9 || v < .1 || v > .9 ? C.red : PAPER, { flat: 1 });
  const l = [[-.055, 0], [0, .03], [.055, .01], [-.025, -.045], [.035, -.04], [-.06, .045], [.05, .05], [-.028, .012, 1], [.028, .015, 1], [0, -.02, 1], [.002, .008, 2]];
  l.forEach(([x, z, up = 0], i) => { g.ball(.033, .026, .027, x, .04 + up * .036, z, ['#D9A95C', '#C8924A', '#E0B871'][i % 3], { seg: 7, ry: i * 47, flat: 1 }); g.ball(.009, .005, .005, x, .043 + up * .036, z + .027, '#8a5a2c', { seg: 5 }); });
  for (const [x, z] of [[-.17, .06], [.175, .03]]) g.ball(.033, .026, .027, x, .027, z, '#D9A95C', { seg: 7, ry: x * 200, flat: 1 });
  g.pop();
}
// A cloth head, still without a face; held at the ribbon.
function doll(g) {
  const k = '#F8F4EA'; g.push(0, -.2, .05); g.tube([[0, .56, 0], [0, .33, 0]], .005, C.red, { rad: 4 });
  g.ball(.066, .064, .06, 0, .285, 0, k, { seg: 12 });
  g.sheet((u, v) => { const a = u * 6.2832, r = .026 + v * .07 + v * v * .014 * Math.sin(a * 6); return [Math.cos(a) * r, .235 - v * .15 + .008 * v * Math.sin(a * 6), Math.sin(a) * r]; }, 30, 4, (u, v) => v < .2 ? '#e6dfd0' : k);
  g.raw(new g.THREE.TorusGeometry(.031, .009, 5, 12), 0, .228, 0, C.red, { rx: 90 }); for (const s of [-1, 1]) { g.ball(.022, .013, .008, s * .024, .228, .036, C.red, { seg: 7, rz: s * 22 }); g.tube([[0, .226, .036], [s * .02, .185, .062]], .004, C.red, { rad: 4 }); } g.pop();
}
// Held at the top; the drop of light hangs at the bottom.
function sparkler(g) { g.tube([[0, .02, .03], [.01, -.1, .05], [.012, -.2, .06]], .007, '#C4627A', { n: 6, rad: 5, flat: 1 }); g.tube([[0, .03, .03], [0, .0, .034]], .01, C.blue, { rad: 5, flat: 1 }); }
sparkler.glow = g => {
  g.push(.012, -.215, .06); g.ball(.024, .027, .024, 0, 0, 0, '#FFB03A', { seg: 9, flat: 1, v: 0 }); g.ball(.013, .014, .01, 0, .002, .018, '#FFF3C4', { seg: 7, flat: 1, v: 0 });
  for (let i = 0; i < 13; i++) { const a = i / 13 * 6.2832 + .2, r = .075 + (i * 5 % 4) * .016, c = Math.cos(a), s = Math.sin(a), q = i % 2 ? '#FFD772' : '#FFB648'; g.line([[c * .036, s * .036], [c * r, s * r]], .007, q, .001, { v: 0 });
    for (const d of [-.5, .5]) g.line([[c * r, s * r], [c * r + Math.cos(a + d) * .026, s * r + Math.sin(a + d) * .026]], .006, '#FFE7A0', .002, { v: 0 }); } g.pop();
};
// A child's pair, side by side, toes out.
function shoes(g) {
  for (const s of [-1, 1]) { g.push(s * .06, 0, 0, s * 9); g.box(.085, .022, .18, 0, 0, 0, C.cream, { r: .01 }); g.box(.078, .06, .09, 0, .02, -.042, C.red, { r: .02 }); g.ball(.039, .036, .055, 0, .034, .035, C.red, { seg: 10 });
    g.push(0, .081, -.045, 0, -90).disc(0, 0, .028, '#5a2722', .001, { sq: 1.2 }).pop(); g.box(.083, .018, .026, 0, .058, .004, C.cream, { r: .006 }); g.ball(.009, .009, .006, s * .036, .068, .018, C.brass, { seg: 6 }); g.pop(); }
}
// Hangs round a neck in summer: a grid, and a red stamp for every morning so far.
function stampCard(g) {
  g.push(0, 0, .04, 0, -6); g.plate(rr(.2, .23, [.012, .012, .012, .012]).map(([a, b]) => [a - .1, b - .13]), .008, 0, 0, 0, PAPER, { r: .002, flat: 1 });
  g.on('z', 0, 0, .0045).rect(-.1, .062, .2, .038, C.blue, .001).disc(0, .08, .01, PAPER, .002);
  for (let i = 0; i < 5; i++) g.line([[-.084 + i * .042, -.118], [-.084 + i * .042, .05]], .004, C.slate, .001); for (let j = 0; j < 5; j++) g.line([[-.084, -.118 + j * .042], [.084, -.118 + j * .042]], .004, C.slate, .001);
  for (let i = 0; i < 10; i++) g.disc(-.063 + (i % 4) * .042, .029 - Math.floor(i / 4) * .042, .0165, C.red, .002, { n: 10 }).disc(-.063 + (i % 4) * .042, .029 - Math.floor(i / 4) * .042, .007, PAPER, .003, { n: 7 });
  g.off(); g.tube([[0, .08, .006], [-.05, .14, 0], [0, .19, -.01], [.05, .14, 0], [0, .08, .006]], .005, C.red, { n: 14, rad: 4 }); g.pop();
}
// ---------------- Everything the text names. Worn things sit at `.head` (0,0,0 = middle of the face) and hang down over the body.
const CARD = '#C99C64', CARD2 = '#A97B46', STEEL = '#A9B4B8', TOMATO = '#D2402F', LEAF = '#5F8F4A';
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 5: 'afgcd' }, BAR = { a: [[0, 1], [.5, 1]], b: [[.5, 1], [.5, .5]], c: [[.5, .5], [.5, 0]], d: [[0, 0], [.5, 0]], e: [[0, 0], [0, .5]], f: [[0, .5], [0, 1]], g: [[0, .5], [.5, .5]] };
// A price on a card, standing by itself: origin at its underside.
function price(g, x, y, z, text, s = .13, tilt = 0) {
  const w = s * (.55 + .5 * text.length); g.push(x, y, z, 0, -8, tilt).box(w, s * 1.35, .012, 0, 0, 0, PAPER, { r: .004, flat: 1 });
  [...text].forEach((n, i) => { for (const k of SEG[n]) g.line(BAR[k].map(([a, b]) => [(-text.length / 2 + i + .25) * s * .62 + a * s * .75 - s * .03, s * .22 + b * s * .9]), s * .16, C.red, .008); }); g.pop();
}
// You, as a washing machine: a box from chin to knee, a round door, water, one sock.
function washer(g) {
  g.box(.54, .48, .3, 0, -.67, .03, CARD, { r: .012, flat: 1 }); g.push(0, 0, .182);
  g.rect(-.25, -.29, .5, .085, '#EFE6D2', .001).disc(-.18, -.248, .028, C.red, .003).disc(-.1, -.248, .028, C.blue, .003).line([[-.18, -.248], [-.165, -.228]], .008, PAPER, .005).line([[-.1, -.248], [-.1, -.223]], .008, PAPER, .005).rect(.02, -.268, .19, .04, C.ink, .003);
  g.raw(new g.THREE.TorusGeometry(.148, .024, 6, 24), 0, -.465, .006, '#F3EEDF', { flat: 1 }); g.disc(0, -.465, .145, '#35566F', .003, { n: 24 });
  g.fill([[-.135, -.49], [-.07, -.455], [0, -.49], [.07, -.455], [.135, -.49], [.09, -.58], [0, -.605], [-.09, -.58]], '#7DB7D4', .005); for (const [x, y, r] of [[-.06, -.42, .018], [.07, -.41, .024], [.01, -.38, .015]]) g.disc(x, y, r, '#DCEFF5', .006);
  g.fill([[-.045, -.44], [.0, -.44], [.0, -.52], [.055, -.53], [.055, -.565], [-.03, -.565], [-.045, -.54]], C.red, .008).rect(-.045, -.455, .045, .02, PAPER, .009); g.box(.03, .07, .02, .17, -.5, 0, STEEL, { r: .006 });
  g.rect(-.27, -.66, .06, .03, CARD2, .001).rect(.2, -.3, .07, .035, C.tape, .001); g.pop();
  for (const s of [-1, 1]) g.push(s * .27, -.2, .03, 0, 0, s * -62).box(.012, .09, .28, 0, 0, 0, CARD2, { flat: 1 }).pop(); // the flaps, folded out at the shoulders
}
function monster(g) { // over the whole head
  const k = '#6F9A48', k2 = '#4F7534'; g.ball(.27, .275, .17, 0, .05, .05, k, { seg: 16 });
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832; g.push(Math.cos(a) * .25, .05 + Math.sin(a) * .255, .05, 0, 0, a * 57.3 - 90).plate([[-.04, 0], [.04, 0], [0, .075]], .03, 0, 0, 0, i % 2 ? k : k2, { r: .004 }).pop(); }
  for (const s of [-1, 1]) { g.tube([[s * .12, .28, .05], [s * .19, .37, .05], [s * .17, .46, .05]], .032, C.cream, { n: 6, rad: 7 }); g.ball(.08, .085, .05, s * .1, .12, .2, PAPER, { seg: 12, flat: 1 }); g.ball(.034, .038, .02, s * .085, .11, .246, C.ink, { seg: 9, flat: 1 }); g.push(s * .1, .2, .235, 0, 0, s * 18).box(.15, .035, .03, 0, 0, 0, k2, { r: .01 }).pop(); }
  g.ball(.17, .075, .04, 0, -.08, .195, '#4A1F22', { seg: 14, flat: 1 }); for (let i = -2; i < 3; i++) g.plate([[-.027, 0], [.027, 0], [0, -.055]], .012, i * .056, -.03 - Math.abs(i) * .008, .24, PAPER, { r: .002, flat: 1 });
  g.ball(.03, .025, .02, 0, .03, .225, '#C4627A', { seg: 8 });
}
// The same dish, four times, each with its cook's own spoon.
function dishes(g) {
  for (let i = 0; i < 4; i++) { g.push(-.5 + i * .3, .0, .1, 0, 26, 0, 1); g.box(.27, .075, .19, 0, 0, 0, '#3F79A8', { r: .02 }); g.box(.05, .022, .06, -.145, .045, 0, '#3F79A8').box(.05, .022, .06, .145, .045, 0, '#3F79A8'); g.box(.24, .012, .16, 0, .072, 0, '#E9A63A', { r: .005, flat: 1 });
    g.on('y', 0, .085, 0); for (let j = 0; j < 7; j++) g.disc(-.095 + (j % 4) * .063 + (j > 3) * .03, j > 3 ? -.035 : .035, .019, ['#8A4A22', LEAF][j % 2], .001, { n: 7 }); g.off();
    g.tube([[.04, .08, .02], [.1, .17, -.03], [.13, .25, -.05]], .009, STEEL, { rad: 5 }); g.pop(); }
}
// The bag, bigger than you: it stands behind you and looks over your head. One shape, three countries.
const pack = (k, k2, square) => g => {
  const w = square ? .56 : .62, h = square ? .62 : .84, y = square ? -.6 : -.62; g.box(w, h, .2, 0, y, -.17, k, { r: square ? .025 : .11 });
  if (square) { g.box(w + .03, h * .5, .22, 0, y + h * .52, -.17, k2, { r: .03 }); for (const s of [-1, 1]) g.box(.03, .06, .02, s * .2, y + h * .5 - .03, -.05, C.brass, { r: .004 }); }
  else { g.box(w * .72, .3, .06, 0, y + .06, -.06, k2, { r: .05 }); g.tube([[-.24, y + h * .72, -.066], [0, y + h * .8, -.05], [.24, y + h * .72, -.066]], .008, C.cream, { rad: 4 }); }
  g.tube([[-.07, y + h - .01, -.17], [-.05, y + h + .07, -.17], [.05, y + h + .07, -.17], [.07, y + h - .01, -.17]], .014, k2, { n: 10 });
  for (const s of [-1, 1]) g.tube([[s * .13, -.17, -.06], [s * .125, -.2, .05], [s * .12, -.3, .07], [s * .15, -.42, .04]], .02, k2, { n: 10, rad: 5 });
  g.ball(.035, .035, .02, w / 2 - .05, y + .1, -.03, C.cream, { seg: 8 });
};
// The front of the bus, door open. Origin: the kerb under its nose; it drives to the left.
function bus(g) {
  const Y = '#F2B01E', K = '#2B2627', F = { flat: 1 }; g.box(.42, .52, .6, .2, .22, 0, Y, { r: .07 }); g.box(2.2, 1.5, .62, 1.45, .22, 0, Y, { r: .08 });
  for (const x of [.3, 1.9]) { g.push(x, .2, .3, 0, 90).lathe([[0, 0], [.19, 0], [.2, .03], [.2, .1], [0, .1]], 0, -.04, 0, K, { seg: 18, flat: 1 }).pop(); g.disc(0, 0, 0, K); g.push(x, .2, .37).disc(0, 0, .09, STEEL, .001).pop(); }
  g.push(0, 0, .312); g.rect(.02, .5, 2.6, .035, K, .002).rect(.42, 1.0, 2.1, .03, K, .002).rect(.92, .36, 1.6, .025, K, .002);
  g.rect(.46, .26, .42, 1.3, K, .003).rect(.5, .28, .34, 1.25, '#6B4A33', .004).rect(.5, .28, .34, .1, STEEL, .006).rect(.54, .38, .3, .12, '#8E9AA0', .006).rect(.6, .5, .24, .12, '#7A868C', .006); // steps going in
  for (let i = 0; i < 4; i++) { g.rect(.96 + i * .4, 1.1, .33, .4, K, .003).rect(.98 + i * .4, 1.12, .29, .36, '#BFDDE4', .004); }
  for (const [x, s, h] of [[1.12, '#B97A4E', '#3A2A24'], [1.56, '#7B4A2E', '#231815'], [1.9, '#E8B894', '#B4632C']]) g.disc(x, 1.24, .085, h, .005).disc(x, 1.215, .068, s, .006).disc(x - .025, 1.225, .009, K, .007).disc(x + .025, 1.225, .009, K, .007).rect(x - .08, 1.12, .16, .04, C.red, .006);
  g.pop(); g.push(.47, .28, .32, 62).box(.2, 1.24, .02, -.1, 0, 0, Y, F).push(0, 0, .012).rect(-.17, .5, .14, .62, '#BFDDE4', .001).pop().pop(); // door leaf, folded out
  g.push(.6, 1.1, .34).disc(.06, .1, .075, '#8B5A3C', .001).fill([[-.03, .13], [.15, .13], [.13, .2], [-.01, .2]], '#3F5E8A', .003).disc(.035, .1, .009, K, .004).disc(.085, .1, .009, K, .004).line([[.03, .07], [.06, .055], [.09, .07]], .008, K, .004).rect(-.03, -.17, .18, .19, '#3F5E8A', .001).line([[-.01, -.03], [-.09, .05], [-.08, .16]], .035, '#3F5E8A', .005).disc(-.08, .18, .03, '#8B5A3C', .006).pop(); // the driver, waving
  g.ball(.04, .05, .05, .02, .52, .2, '#FFF1C2', { seg: 8, flat: 1 }); g.box(.08, .06, .62, 0, .26, 0, K, { r: .02 }); for (const x of [.55, .72]) g.ball(.035, .03, .02, x, 1.66, .31, C.red, { seg: 7, flat: 1 });
}
const squashZ = (g, from, k, z) => { for (let i = from * 3 + 2; i < g.p.length; i += 3) g.p[i] = z + (g.p[i] - z) * k; };
const kerbBus = g => { g.push(.62, -.2, .3); bus(g); g.pop(); };
const farBus = g => { const n = g.p.length / 3; g.push(-.5, .25, 0, 0, 0, 0, .26); bus(g); g.pop(); squashZ(g, n, .06, -.03); };
// Your old things on the grass in front of the porch, each with a price; SALE on a board.
function yard(g) {
  g.push(0, .02, .22); const F = { flat: 1 }; g.box(2.9, .03, .5, .05, -.03, 0, '#7f9a5f', F);
  g.push(-1.06, 0, 0, 0, -6).box(.56, .34, .025, 0, .42, 0, PAPER, { r: .006, ...F }); for (const s of [-1, 1]) g.box(.03, .45, .03, s * .2, 0, -.01, C.wood); g.push(-.225, .48, .014);
  for (const [i, l] of [[[.09, .19], [0, .22], [0, .12], [.09, .1], [.09, .0], [0, .02]], [[0, 0], [.045, .22], [.09, 0]], [[0, .22], [0, 0], [.09, 0]], [[.09, .22], [0, .22], [0, 0], [.09, 0]]].entries()) g.push(i * .12, 0, 0).line(l, .026, C.red, .002).pop(); g.line([[.14, .08], [.19, .08]], .02, C.red, .002).line([[.36, .11], [.43, .11]], .022, C.red, .002); g.pop().pop();
  g.lathe([[.1, 0], [.1, .02], [.015, .04], [.015, .4], [0, .4]], -.62, 0, .02, C.brass, { seg: 12 }); g.lathe([[.16, 0], [.09, .17], [0, .17]], -.62, .36, .02, C.shade, { seg: 14, flat: 1 }); price(g, -.6, .1, .13, '5');
  g.push(-.1, 0, .1); g.box(.4, .17, .22, -.12, 0, 0, CARD, { r: .008 }); g.ball(.075, .075, .07, -.22, .2, .0, C.red, { seg: 11 }); g.ball(.06, .07, .05, -.08, .22, .02, '#B98A5E', { seg: 10 }); for (const s of [-1, 1]) g.ball(.022, .022, .015, -.08 + s * .045, .28, .02, '#B98A5E', { seg: 7 }); g.box(.05, .15, .1, .03, .13, 0, C.blue, { rz: -12 }); price(g, -.12, .02, .125, '1'); g.pop();
  g.push(.56, 0, .05, 0, 0, 0, 1.25); for (const [x, r] of [[-.17, .125], [.16, .08]]) { g.raw(new g.THREE.TorusGeometry(r, .022, 6, 18), x, r, .04, C.ink, F); g.ball(.03, .03, .02, x, r, .04, C.brass, { seg: 7 }); }
  g.tube([[-.17, .125, .04], [-.12, .3, .04]], .02, C.red); g.tube([[-.13, .24, .04], [0, .13, .04], [.16, .1, .04]], .022, C.red, { n: 8 }); g.tube([[-.17, .32, .1], [-.1, .33, .04], [-.17, .32, -.06]], .014, STEEL, { n: 6 }); g.box(.15, .04, .12, .09, .2, .04, C.ink, { r: .015 }); g.tube([[.09, .1, .04], [.09, .2, .04]], .014, C.red); price(g, .02, .0, .12, '2'); g.pop();
  g.push(1.08, 0, 0); for (const s of [-1, 1]) for (const z of [-.08, .08]) g.box(.03, .24, .03, s * .12, 0, z, C.blue); g.box(.3, .03, .22, 0, .23, 0, C.blue); for (const s of [-1, 1]) g.box(.03, .3, .03, s * .12, .25, -.09, C.blue); for (const y of [.35, .46]) g.box(.27, .05, .02, 0, y, -.09, C.blue); price(g, 0, .26, .06, '10', .12); g.pop(); g.pop();
}
// Hats sit on the crown. Yellow: round, with a brim and a ribbon. Professor: a flat black board and a tassel.
function hatYellow(g) { const k = '#F4C522'; g.push(0, .17, .02, 0, 8); g.lathe([[.29, 0], [.3, .012], [.21, .045], [.2, .1], [.165, .17], [.09, .21], [0, .22]], 0, 0, 0, k, { seg: 22 }); g.lathe([[.215, .035], [.208, .075], [.2, .075]], 0, 0, 0, '#2F4A78', { seg: 22 }); g.pop(); }
function hatProf(g) { const k = '#3a3444'; g.push(0, .17, .02, 0, 0, -5); g.lathe([[.2, 0], [.21, .1], [0, .11]], 0, 0, 0, k, { seg: 18 }); g.push(0, .12, 0, 0, 16).box(.5, .022, .5, 0, 0, 0, '#2C2735', { ry: 45, r: .006 }).pop(); g.ball(.022, .014, .022, 0, .15, 0, LEMON, { seg: 7 }); g.tube([[0, .15, .02], [.17, .115, .17], [.23, .03, .19]], .009, LEMON, { rad: 5 }); g.lathe([[.03, 0], [.012, .1], [0, .11]], .232, -.07, .19, LEMON, { seg: 8 }); g.pop(); }
const specs = (g, y, r, k, lens, tilt) => { g.push(0, y, .06, 0, tilt); for (const s of [-1, 1]) { g.raw(new g.THREE.TorusGeometry(r, r * .17, 6, 20), s * r * 1.28, 0, 0, k, { flat: 1 }); g.push(s * r * 1.28, 0, 0).disc(0, 0, r, lens, .001, { n: 18 }).pop(); g.tube([[s * r * 2.25, .01, 0], [s * r * 2.6, .012, -.05]], r * .14, k, { rad: 4 }); } g.tube([[-r * .3, .008, 0], [0, .02, 0], [r * .3, .008, 0]], r * .16, k, { rad: 5 }); g.pop(); };
const glassesUp = g => specs(g, .205, .068, C.red, '#D9F0F4', -14);
const shades = g => { specs(g, .035, .062, '#17131a', '#17131a', 0); g.push(0, .035, .065).line([[-.11, .02], [-.08, .035]], .01, '#8fa3b5', .003).line([[.05, .02], [.08, .035]], .01, '#8fa3b5', .003).pop(); };
function broom(g) { g.push(0, 0, .03, 0, 0, 5); g.tube([[0, -.2, 0], [0, .62, 0]], .016, '#B07A45', { rad: 7 }); g.box(.13, .06, .06, 0, -.24, 0, C.red, { r: .015 }); g.plate([[-.06, 0], [.06, 0], [.15, -.2], [-.15, -.2]], .06, 0, -.235, 0, '#E0B65A', { r: .008 }); g.push(0, 0, .032); for (let i = -4; i < 5; i++) g.line([[i * .012, -.25], [i * .032, -.43]], .005, '#A97B35', .001); g.pop().pop(); }
function scissors(g) { g.push(0, .03, .05, 0, 0, -18, 1.45); for (const s of [-1, 1]) { g.push(0, 0, s * .006, 0, 0, s * 15); g.plate([[-.017, -.02], [.017, -.02], [.004 * s, .24]], .008, 0, 0, 0, '#CBD5DA', { r: .002, flat: 1 }); g.tube([[0, 0, 0], [0, -.07, 0]], .011, C.red, { rad: 5 }); g.raw(new g.THREE.TorusGeometry(.042, .013, 6, 16), 0, -.11, 0, C.red); g.pop(); } g.ball(.012, .012, .012, 0, 0, .015, C.brass, { seg: 6 }); g.pop(); }
const cape = g => { g.sheet((u, v) => { const a = (u - .5) * 3.3, r = .1 + v * .17 + .012 * v * Math.sin(u * 30); return [Math.sin(a) * r, -.17 - v * .36 - .02 * Math.cos(a), Math.cos(a) * r * .55 + .02]; }, 26, 9, (u, v) => v > .72 && v < .82 || v > .88 && v < .93 ? C.blue : '#FBF6EA'); g.box(.03, .06, .02, 0, -.23, .09, C.red, { r: .005 }); };
// Four thirsty pots in a row. Three rows make twelve.
function pots(g) {
  for (let i = 0; i < 4; i++) { g.push(-.36 + i * .24, 0, 0, i * 40); g.lathe([[.05, 0], [.07, .09], [.08, .09], [.08, .115], [0, .115]], 0, 0, 0, ['#C4683F', '#B4563A', '#D08455', '#4F7F92'][i], { seg: 12 });
    for (let j = 0; j < 6; j++) { const a = j * 1.05 + i, t = i % 2 ? .13 : .1, h = i % 2 ? .2 : .13; g.tube([[0, .11, 0], [Math.cos(a) * t * .5, .11 + h, Math.sin(a) * t * .4], [Math.cos(a) * t, .11 + h * .72, Math.sin(a) * t * .7]], .006, '#7d8a45', { n: 5, rad: 4 }); g.ball(.036, .017, .024, Math.cos(a) * t, .1 + h * .72, Math.sin(a) * t * .7, j % 3 ? LEAF : '#B5A24A', { seg: 7, rz: -Math.cos(a) * 45 }); }
    if (i === 1 || i === 2) g.ball(.03, .03, .03, .0, .11 + (i === 1 ? .22 : .16), .02, [C.red, C.posy][i - 1], { seg: 8 }); g.pop(); }
}
// Tomatoes in a crate and a row of filled bottles; the pot that goes with them.
function sauceTable(g) {
  g.push(-.43, 0, .08); g.box(.4, .1, .22, 0, 0, 0, '#B98A52', { r: .006 }); for (const y of [.03, .07]) g.box(.41, .012, .01, 0, y, .112, '#8E6334'); for (let i = 0; i < 11; i++) { const up = i > 7; g.ball(.05, .044, .05, up ? -.08 + (i - 8) * .085 : -.145 + (i % 4) * .096, up ? .185 : .125, up ? .01 : i > 3 ? .05 : -.05, TOMATO, { seg: 9 }); g.ball(.018, .008, .018, up ? -.08 + (i - 8) * .085 : -.145 + (i % 4) * .096, up ? .229 : .169, up ? .01 : i > 3 ? .05 : -.05, LEAF, { seg: 5 }); } g.pop();
  for (let i = 0; i < 5; i++) { const x = .22 + i * .075, z = .1 - (i % 2) * .09; g.lathe([[.036, 0], [.04, .01], [.04, .16], [.016, .22], [.016, .25], [0, .25]], x, 0, z, '#B93226', { seg: 10 }); g.lathe([[.02, 0], [.02, .025], [0, .025]], x, .25, z, C.brass, { seg: 8 }); g.push(x, .09, z + .041).rect(-.024, -.025, .048, .05, PAPER, .001).pop(); }
}
const potAt = (r, h, fill, top) => g => { g.lathe([[r * .94, 0], [r, .02], [r, h], [r * 1.06, h], [r * 1.06, h + .02], [r * .93, h + .02], [r * .93, top]], 0, 0, 0, STEEL, { seg: 24 }); g.push(0, top, 0, 0, -90).disc(0, 0, r * .94, fill, 0, { n: 20 }).pop(); for (const s of [-1, 1]) g.tube([[s * r, h * .8, -.05], [s * (r + .07), h * .84, -.03], [s * (r + .07), h * .84, .03], [s * r, h * .8, .05]], .014, C.iron, { n: 10 }); };
const saucePot = g => { g.push(-.02, 0, .12, 0, 0, 0, .82); potAt(.2, .27, TOMATO, .25)(g); g.tube([[.02, .2, .02], [.1, .42, .04], [.13, .52, .04]], .018, '#A8713E', { rad: 6 }); for (const [x, l] of [[-.08, .1], [.03, .15], [.11, .07]]) g.tube([[x, .29, .2], [x, .29 - l, .206]], .013, TOMATO, { rad: 5, flat: 1 }); for (let i = 0; i < 4; i++) g.ball(.03, .016, .03, -.1 + i * .07, .258, .05 - (i % 2) * .09, '#E8604A', { seg: 7 }); g.pop(); };
const bathPot = g => { potAt(.33, .3, '#A9D3DE', .24)(g); for (let i = 0; i < 12; i++) { const a = i * .524; g.ball(.05, .045, .045, Math.cos(a) * .25, .29 + (i % 3) * .02, Math.sin(a) * .25, '#F4F8F6', { seg: 8, flat: 1 }); } };
const woodSpoon = g => { g.push(0, 0, .04, 0, 0, 24); g.tube([[0, -.1, 0], [0, .26, 0]], .014, '#B07A45', { rad: 6 }); g.ball(.05, .068, .02, 0, .32, 0, '#C08A52', { seg: 11 }); g.ball(.034, .048, .01, 0, .32, .014, '#96683A', { seg: 10 }); g.pop(); };
const pan = g => { g.push(0, .02, .05, 0, 0, -30); g.push(.0, .16, 0, 0, 90).lathe([[0, 0], [.12, 0], [.135, .045], [.125, .045], [.11, .012], [0, .012]], 0, 0, 0, '#5B6166', { seg: 20 }).pop(); g.tube([[0, .03, 0], [0, -.13, 0]], .016, C.iron, { rad: 6 }); g.pop(); };
// A paving stone on its way up, and the two leaves that do it.
function slab(g) {
  g.push(-.52, .08, .1, 0, 0, 0, 1.3); g.ball(.33, .05, .14, 0, .01, 0, '#5a4436', { seg: 12 }); g.push(.12, .12, 0, 0, 10, 24).box(.46, .065, .24, 0, 0, 0, '#A9A59B', { r: .014 }).pop();
  g.tube([[-.1, .02, .1], [-.13, .16, .12], [-.12, .3, .12]], .014, LEAF, { n: 8 }); for (const s of [-1, 1]) { g.push(-.12, .29, .13, 0, 0, s * -50).plate([[0, 0], [.055, .07], [.045, .15], [0, .21], [-.045, .15], [-.055, .07]], .012, 0, 0, 0, s > 0 ? '#79B052' : '#5E9A45', { r: .003 }).push(0, 0, .008).line([[0, .02], [0, .18]], .006, '#CFE3A8', 0).pop().pop(); } g.pop();
}
const tag = g => { g.push(.0, -.02, .06, 0, 0, -8, 1.3); g.tube([[0, .02, 0], [.02, .07, 0], [-.02, .1, 0], [0, .02, 0]], .004, C.red, { n: 10, rad: 4 }); g.plate([[-.075, -.18], [.075, -.18], [.075, -.02], [.03, .035], [-.03, .035], [-.075, -.02]], .01, 0, 0, 0, '#F3DFA6', { r: .003, flat: 1 }); g.push(0, 0, .007).disc(0, .005, .012, C.red, .001).line([[-.05, -.06], [-.02, -.04], [.0, -.07], [.03, -.045], [.05, -.06]], .01, C.ink, .001).line([[-.05, -.11], [.04, -.11]], .009, C.ink, .001).line([[-.05, -.145], [.01, -.145]], .009, C.ink, .001).pop().pop(); };
const list = g => { g.push(0, -.02, .06, 0, 0, 4).sheet((u, v) => [(u - .5) * .17, .1 - v * .36, .025 * Math.sin(v * 7)], 2, 14, PAPER, { flat: 1 }); for (let i = 0; i < 9; i++) { const v = .1 + i * .095, y = .1 - v * .36, z = .025 * Math.sin(v * 7) + .004; g.push(0, 0, z).line([[-.045, y], [-.045 + .06 + (i * 7 % 4) * .015, y]], .01, C.ink, 0).disc(-.064, y, .007, C.red, 0, { n: 7 }).pop(); } g.pop(); };
const boot = g => { g.push(0, -.24, .06); g.box(.13, .24, .12, -.02, .03, 0, '#3E6A8C', { r: .035 }); g.box(.23, .1, .125, .035, .02, 0, '#3E6A8C', { r: .04 }); g.box(.24, .03, .13, .035, 0, 0, C.ink, { r: .01 }); g.box(.15, .05, .14, -.02, .24, 0, C.cream, { r: .02 }); g.pop(); };
const nameCards = g => { for (let i = 0; i < 5; i++) g.push(-.4 + i * .21, 0, .14 - (i % 2) * .07, i * 9 - 18).box(.17, .115, .01, 0, 0, .03, PAPER, { rx: -20, r: .002, flat: 1 }).box(.17, .115, .01, 0, 0, -.03, '#d9cdb2', { rx: 20, r: .002 }).push(0, .055, .037, 0, -20).line([[-.055, -.015], [-.035, .02], [-.015, -.012], [.005, .015], [.025, -.01], [.055, .005]], .011, [C.red, C.blue, C.green, C.posy, C.brass][i], .002).pop().pop(); };
const notes = g => { for (let i = 0; i < 5; i++) g.push(0, -.04, .05 + i * .004, 0, 0, 44 - i * 22).plate([[-.045, 0], [.045, 0], [.045, .2], [-.045, .2]], .003, 0, 0, 0, i % 2 ? '#7FA66E' : '#93B87F', { r: .001, flat: 1 }).push(0, .1, .003).disc(0, 0, .024, '#DCE8C8', 0).line([[-.034, -.085], [.034, -.085], [.034, .085], [-.034, .085], [-.034, -.085]], .005, '#4F7346', 0).pop().pop(); };
const hanky = g => { g.sheet((u, v) => [(u - .5) * .32 * (.55 + v * .45), .05 - v * .3 - .03 * Math.abs(u - .5) * v, .07 + .016 * Math.sin(u * 13) * v], 14, 8, (u, v) => v > .86 || u < .08 || u > .92 ? C.blue : '#FBF7EC', { flat: 1 }); g.push(.0, -.12, .092).raw(new g.THREE.TorusGeometry(.036, .007, 4, 16), -.035, 0, 0, C.red, { flat: 1 }).line([[-.02, -.022], [.008, -.05]], .012, C.red, .004).line([[.03, -.04], [.03, .04], [.08, -.04], [.08, .04]], .012, C.red, .004).pop(); };
const crayon = g => { g.push(0, 0, .05, 0, 0, -30); g.tube([[0, -.1, 0], [0, .1, 0]], .024, C.red, { rad: 8 }); g.lathe([[.024, 0], [.008, .05], [0, .052]], 0, .1, 0, C.red, { seg: 8 }); g.tube([[0, -.05, 0], [0, .05, 0]], .026, '#F2D9A0', { rad: 8 }); g.pop(); };
// You, being a blanket.
const lump = g => { const k = [C.you, C.cream, C.linen, C.red]; g.sheet((u, v) => { const a = u * 6.2832, r = Math.sin(Math.min(1, v * 1.15) * 1.57) * (.27 + .1 * v) * (1 + .05 * v * Math.sin(a * 7)); return [Math.cos(a) * r, .3 - v * v * .62, .02 + Math.sin(a) * r * .55]; }, 32, 12, (u, v) => k[(Math.floor(u * 12) + Math.floor(v * 6)) % 4]); };
// A jumper for a longer child: one sleeve to the floor, the other nearly there.
function jumper(g) {
  const k = '#C8703A', k2 = '#E6B04A'; g.sheet((u, v) => { const a = u * 6.2832, r = .115 + .06 * Math.sin(Math.min(1, v * 1.6) * 1.57) + .02 * v; return [Math.cos(a) * r, -.15 - v * .33, Math.sin(a) * r * .6 + .02]; }, 26, 12, (u, v) => Math.floor(v * 8) % 2 ? k2 : k); g.raw(new g.THREE.TorusGeometry(.105, .03, 6, 18), 0, -.16, .02, k2, { rx: 90, R: [1, .7, 1] });
  for (const [s, l] of [[-1, .46], [1, .3]]) { g.tube([[s * .13, -.21, .05], [s * .23, -.28, .07], [s * .25, -.21 - l, .07]], .052, k, { n: 10, rad: 8 }); g.ball(.06, .03, .06, s * .25, -.21 - l, .07, k2, { seg: 9 }); }
  for (let i = 0; i < 16; i++) { const x = -.14 + (i * 5 % 8) * .04, y = -.23 - (i % 5) * .055; g.push(x, y, .135 - Math.abs(x) * .35).line([[0, 0], [.018 * (i % 2 ? 1 : -1), .03]], .005, '#7A3A1C', .001).pop(); }
}
const shards = g => { const l = [[-.17, .03, 20], [-.05, .09, 80], [.09, .05, 150], [.19, .0, 220], [.02, -.06, 300]]; for (const [x, z, r] of l) g.push(x, .03, z, r, -58).plate([[-.075, -.03], [.0, -.055], [.075, -.02], [.05, .06], [-.03, .045]], .016, 0, 0, 0, C.cream, { r: .004, flat: 1 }).push(0, 0, .009).line([[-.06, .01], [.055, .025]], .016, C.blue, .001).pop().pop(); g.lathe([[.05, 0], [.06, .02], [.11, .06], [.1, .06], [.05, .025], [0, .025]], -.02, 0, .0, C.cream, { seg: 14 }); };
const trowelUp = g => { g.push(0, 0, .05, 0, 0, 160); g.tube([[0, -.08, 0], [0, .06, 0]], .02, C.red, { rad: 7 }); g.tube([[0, .06, 0], [0, .1, 0]], .01, STEEL); g.plate([[-.05, .1], [.05, .1], [.045, .2], [0, .27], [-.045, .2]], .012, 0, 0, 0, STEEL, { r: .003 }); g.pop(); };
const shoeRow = g => { [['#3E3A44', 1.5], ['#8A5630', 1.35], ['#4C7FA6', 1.2]].forEach(([k, s], i) => { g.push(-.78 + i * .25, 0, -.02, 0, 0, 0, s); for (const e of [-1, 1]) { g.push(e * .042, 0, 0, e * 6); g.box(.07, .018, .17, 0, 0, 0, C.ink, { r: .008 }); g.box(.064, .055, .085, 0, .016, -.04, k, { r: .018 }); g.ball(.033, .032, .055, 0, .03, .03, k, { seg: 9 }); g.push(0, .072, -.045, 0, -90).disc(0, 0, .022, C.dark, .001, { sq: 1.2 }).pop().pop(); } g.pop(); }); };

// A torn sheet of last year's door paper, still in your fist.
const doorPaper = g => { g.sheet((u, v) => [(u - .5) * .5 + .05 * Math.sin(v * 5), .1 - v * (.55 + .07 * Math.sin(u * 17)), .08 + .05 * Math.sin(u * 7 + v * 4)], 18, 10, (u, v) => Math.abs(u - .33) < .03 || Math.abs(u - .72) < .03 || Math.abs(v - .4) < .05 ? '#CDBF9D' : '#FBF6E8', { flat: 1 }); };

export const sceneProps = () => ({ blanket, basket, stocking, playing_cards: cards, tooth, paper_mask: mask, beans, rain_doll: doll, sparkler, small_shoes: shoes, stamp_card: stampCard,
  washer, monster_head: monster, dishes, pack_us: pack('#7A55A8', '#563A80'), pack_it: pack('#3E79B5', '#27527F'), pack_jp: pack('#B8433A', '#8E2E2A', true), school_bus: kerbBus, far_bus: farBus, yard_things: yard, hat_yellow: hatYellow, hat_prof: hatProf, glasses_up: glassesUp, shades,
  broom, scissors, cape, pots, sauce_table: sauceTable, sauce_pot: saucePot, bath_pot: bathPot, wood_spoon: woodSpoon, pan, slab, tag, list, boot, name_cards: nameCards, money: notes, hanky, crayon, blanket_lump: lump, jumper, shards, trowel_up: trowelUp, shoe_row: shoeRow, door_paper: doorPaper });
// Drawings of you, made by base.js from your own looks: the other child across the street, and you in somebody's hands.
export const portraits = { double: { x: .98, z: .2 }, you_held: { y: -.16 } };
export const scenePropIds = [...Object.keys(sceneProps()), ...Object.keys(portraits)];
