// Furniture, belongings and state layers. Each entry becomes one mesh: [name, pivot, key(c), build(g, c), options].
// `c` is the room state plus shortcuts (see derive in index.js). A part is rebuilt only when its key changes.
// options: id = tappable object (default: name), id:null = scenery; cast:false = throws no shadow.
import { C, rr, hash } from './geo.js';
import { shell, harbour, shoe, key } from './shell.js';

const book = (g, x, y, z, h, w, col, rz = 0) => g.box(w, h, .13, x, y, z, col, { r: .005, rz });
const cup = (g, x, y, z, col, ry = 0) => { g.lathe([[0, 0], [.026, 0], [.034, .02], [.037, .07], [.032, .07], [.029, .02], [0, .015]], x, y, z, col, { seg: 10 }); g.push(x, y, z, ry).tube([[.033, .058, 0], [.06, .05, 0], [.055, .025, 0], [.032, .02, 0]], .005, col, { n: 6, rad: 4 }).pop(); };
const pot = (g, x, y, z, r, h, col) => g.lathe([[0, 0], [r * .72, 0], [r, h * .82], [r * 1.1, h * .82], [r * 1.1, h], [r * .92, h], [r * .85, h * .84], [0, h * .84]], x, y, z, col, { seg: 14 });
const leg = (g, x, z, h, col, r = .02) => g.lathe([[0, 0], [r * .8, 0], [r * .7, h * .12], [r * 1.15, h * .5], [r * .8, h * .8], [r * 1.2, h]], x, 0, z, col, { seg: 8, grain: 'y' });

function kitchenChair(g, x, z, ry, i, c) { // back at -z of its own space
  const col = ['#A07C60', '#8a6f5c', '#6f8f8a', '#ab7e55'][i], worn = c.stay4;
  g.at(x, 0, z, ry + (i % 2 ? 1.5 : -2), q => {
    q.push(0, .43, 0, 0, 90).plate(rr(.36, .33, [.03, .03, .1, .1]).map(([a, b]) => [a - .18, b - .165]), .03, 0, 0, 0, col, { grain: 'x' }).pop();
    for (const a of [-.145, .145]) { leg(q, a, .13, .42, col, .017); q.tube([[a, 0, -.13], [a, .43, -.145], [a * 1.05, .82, -.19]], .016, col, { n: 6 }); }
    q.plate(rr(.36, .15, [.02, .02, .07, .07]).map(([a, b]) => [a - .18, b]), .022, 0, .68, -.18, col, { rx: -6, grain: 'x' });
    q.box(.3, .045, .016, 0, .55, -.16, col, { rx: -6, grain: 'x' }); q.box(.28, .02, .02, 0, .2, .13, col); q.box(.28, .02, .02, 0, .16, -.135, col);
    if (worn) q.push(0, .447, 0, 0, -90).patch(.02, 0, .2, .16, ['#7E9FA0', '#A8566A', '#5E7F56', '#C9A46A'][i], .003, 7).pop();
    else if (i === 1) q.tube([[.13, .2, .13], [.16, .21, .13]], .024, C.stitch); // string round one leg
  });
}
// A child's drawing on paper.
function childDrawing(g, kind) {
  g.rect(-.075, -.06, .15, .12, C.cream, .002);
  const l = (p, col, w = .006) => g.line(p, w, col, .004), k = ['#4C7FA6', '#A8483C', '#5E7F56', '#7650A0'];
  if (kind === 0) { l([[-.06, -.035], [.06, -.035]], k[0]); l([[-.04, -.03], [-.025, -.045], [.03, -.045], [.045, -.02], [-.04, -.03]], k[1]); l([[0, -.02], [0, .04], [.03, 0], [0, 0]], k[3]); }
  if (kind === 1) for (let i = 0; i < 4; i++) { const x = -.05 + i * .034, h = [.05, .07, .035, .02][i]; g.disc(x, h - .02, .011, k[i], .004, { n: 8 }); l([[x, h - .03], [x, -.03], [x - .008, -.05]], k[i]); l([[x - .013, h - .045], [x + .013, h - .045]], k[i], .004); }
  if (kind === 2) { l([[-.05, -.045], [-.05, 0], [0, .04], [.05, 0], [.05, -.045], [-.05, -.045]], k[1]); l([[-.01, -.045], [-.01, -.01], [.015, -.01], [.015, -.045]], k[0]); g.disc(.052, .042, .011, '#d88a3a', .004, { n: 8 }); }
  if (kind === 3) { g.disc(0, .005, .03, k[2], .004, { sq: .7 }); l([[.028, .01], [.055, .03]], k[2]); l([[-.01, -.015], [-.013, -.045]], k[1]); l([[.01, -.015], [.013, -.045]], k[1]); g.disc(.05, .03, .012, k[2], .005, { n: 8 }); }
  g.disc(0, .053, .006, C.brass, .006, { n: 8 });
}
function postcard(g, i) {
  const s = [['#b9d3d8', '#5f8fa0', '#a8483c'], ['#f0c9a0', '#c98a5a', '#4a5670'], ['#c9d8c0', '#6f9a72', '#f1e6d6'], ['#8a90b8', '#3f4a78', '#ffd98a']][i % 4];
  g.rect(-.07, -.05, .14, .1, C.cream, .001).rect(-.062, -.042, .124, .084, s[0], .002).rect(-.062, -.042, .124, .034, s[1], .003);
  if (i % 2) g.fill([[-.02, -.01], [.02, -.01], [.012, .03], [-.012, .03]], s[2], .004); else g.fill([[-.035, -.02], [.03, -.02], [.04, 0], [-.045, 0]], s[2], .004).line([[0, 0], [0, .03]], .005, s[2], .004);
}
function boat(g, s, col, sail) { // toy or paper boat, length ~.16
  g.push(0, 0, 0, 0, 0, 0, s);
  g.plate([[-.075, .045], [-.055, 0], [.05, 0], [.085, .05]], .055, 0, 0, 0, col, { r: .008 });
  g.plate([[-.01, .055], [.05, .055], [-.01, .15]], .005, 0, 0, 0, sail, { r: .001 }); g.box(.007, .12, .007, -.015, .045, 0, C.wood); return g.pop();
}
function coat(g, x, y, z, h, w, col, trim) { // hangs on the left wall, facing the room
  g.push(x, y, z, 78);
  g.sheet((u, v) => { const a = u * Math.PI, ww = w * (.3 + .22 * Math.sqrt(v) + .06 * v); return [-Math.cos(a) * ww, -v * h, Math.sin(a) * .07 * (.6 + v) + .013 * Math.sin(u * 19) * v]; }, 14, 6, (u, v) => v > .93 ? trim : col);
  for (const s of [-1, 1]) g.tube([[s * w * .3, -.03, .02], [s * w * .46, -h * .35, .035], [s * w * .44, -h * .62, .05]], w * .1, col, { n: 6 });
  for (let i = 0; i < 3; i++) g.ball(.011, .011, .006, .012, -h * (.25 + i * .2), .083 + i * .012, C.brass, { seg: 6 });
  g.box(w * .36, h * .13, .012, w * .25, -h * .72, .085, trim, { r: .005, ry: 20 }); return g.pop();
}
export function suitcase(g) {
  g.push(0, .01, 0, 0, 0, -1).plate(rr(.62, .4, [.03, .03, .09, .05]).map(([a, b]) => [a - .31, b]), .2, 0, 0, 0, '#8A5A3C', { r: .02 });
  for (const x of [-.19, .19]) g.box(.035, .405, .208, x, 0, 0, '#5a3826', { r: .008 });
  g.box(.625, .012, .204, 0, .27, 0, '#5a3826'); for (const x of [-.12, .12]) g.box(.05, .04, .014, x, .255, .105, C.brass, { r: .004 });
  g.tube([[-.07, .4, 0], [-.05, .45, 0], [.05, .45, 0], [.07, .4, 0]], .011, '#5a3826', { n: 8 });
  g.on('z', 0, 0, .101).patch(.09, .12, .1, .08, '#6f8f8a', .002, 9).disc(-.09, .13, .035, '#d9c08a', .002).line([[-.11, .125], [-.07, .135]], .006, C.ink, .004).off(); return g.pop();
}
function toyChest(g, c) {
  if (c.stay2) { // Dad's suitcase, opened flat and full of toys
    g.box(.6, .2, .34, 0, 0, 0, '#8A5A3C', { r: .025 }); g.box(.54, .01, .28, 0, .195, 0, '#5b3a2a', { flat: 1 });
    g.push(0, .2, -.16, 0, -12).box(.6, .24, .05, 0, 0, 0, '#8A5A3C', { r: .02 }).box(.54, .18, .01, 0, .03, .026, '#c9b08f').on('z', 0, 0, .032).patch(.14, .12, .11, .08, '#6f8f8a', .001, 8).off().pop();
    for (const x of [-.19, .19]) g.box(.035, .19, .35, x, 0, 0, '#5a3826', { r: .008 }); for (const x of [-.1, .1]) g.box(.05, .04, .014, x, .14, .172, C.brass, { r: .004 });
  } else {
    for (const z of [-.14, .14]) g.box(.5, .22, .024, 0, .02, z, C.sage, { grain: 'x', v: .07 }); for (const x of [-.24, .24]) g.box(.024, .22, .28, x, .02, 0, C.sage); g.box(.46, .15, .26, 0, .02, 0, '#59625a');
    for (const x of [-.2, .2]) for (const z of [-.1, .1]) g.box(.05, .03, .05, x, 0, z, C.wood); g.on('z', 0, .12, .153).patch(.1, .01, .1, .08, C.table, .001, 5).off();
  }
  const y = .19; g.ball(.07, .07, .07, -.14, y + .05, .03, '#A8483C'); g.box(.09, .09, .09, .02, y, .02, C.table, { ry: 25, rz: 12 }); g.at(.17, y + .02, 0, 30, q => boat(q, 1, C.blue, C.cream));
  g.lathe([[0, 0], [.05, 0], [.05, .09], [0, .09]], -.02, y + .02, -.08, C.posy, { rz: 20 });
}
function ragdoll(g, x, y, z) { g.push(x, y, z, 15, -10); g.ball(.035, .045, .025, 0, .05, 0, C.sage); g.ball(.03, .03, .027, 0, .115, 0, '#d9b08c'); for (const s of [-1, 1]) { g.tube([[s * .02, .02, 0], [s * .035, .01, .05]], .01, C.slate); g.tube([[s * .03, .08, 0], [s * .06, .04, .02]], .009, C.sage); } g.ball(.033, .016, .03, 0, .137, 0, C.shade); g.pop(); }

const BX = 1.16, BZ = 2.27, MY = 2.12; // bed centre
export const parts = [
  ['shell', 0, () => '', shell, { id: null, cast: false }],
  ['wall_right', 0, c => `${c.high}`, g => { // bare plaster to draw on; the paint ran out
    const ys = [0, .1, .25, .45, .7, .95, 1.2, 1.5, 1.8, 2.1, 2.35, 2.6], zs = [0, .15, .35, .6, .85, 1.1, 1.35, 1.6, 1.85, 2.1, 2.35, 2.6, 2.85, 3], P = [], T = [];
    for (const y of ys) for (const z of zs) P.push([1.8, y, z]);
    for (let j = 0; j < 11; j++) for (let i = 0; i < 13; i++) { const a = j * 14 + i; T.push([a, a + 1, a + 15], [a, a + 15, a + 14]); }
    g.add(P, P.map(() => [-1, 0, 0]), T, C.plaster, { flat: 1, shade: p => (1 - .2 * Math.exp(-p[2] / .16)) * (1 - .2 * Math.exp(-(2.6 - p[1]) / .16)) * (1 - .18 * Math.exp(-p[1] / .12)) });
    g.on('-x', 1.799, 0, 1.1); for (let i = 0; i < 7; i++) g.fill([[-.02, .1 + i * .13], [.05 + hash(i) * .1, .12 + i * .13], [.02 + hash(i + 9) * .05, .19 + i * .13], [-.02, .21 + i * .13]], C.dado, .002); // last strokes of a dry brush
    g.line([[.9, 1.95], [1.0, 1.8], [.97, 1.7], [1.08, 1.58]], .006, '#b99f84'); g.stitch([[.93, 1.9], [1.06, 1.62]], .005).off();
    g.box(.03, .05, 1.86, 1.785, 0, 2.05, C.wood, { grain: 'z' });
  }, { cast: false }],
  ['paper', [1.79, 1.42, 2.02], () => '', g => { // the loose corner that crackles
    g.sheet((u, v) => [1.79 - .05 * v * v * (1 - u * .4), 1.42 - v * .15, 2.02 + u * .13], 4, 5, (u, v) => v > .7 ? '#c9b494' : '#dccab0'); g.tack(1.785, 1.415, 2.03).tack(1.785, 1.415, 2.14);
  }, { id: 'wall_right', cast: false }],
  ['beam', 0, () => '', g => { // Dad's beam: worn pale where his head meets it
    g.box(.16, .18, 2.94, -1.15, 1.86, 1.5, C.beam, { r: .015, grain: 'z', shade: p => p[1] < 0 ? .9 : 1 }); g.box(.162, .182, .02, -1.15, 1.859, 2.965, '#B98A62', { flat: 1 }); g.on('z', -1.16, 1.95, 2.977); for (const r of [.02, .042, .066]) g.line(Array.from({ length: 13 }, (_, i) => [Math.cos(i * .5236) * r, Math.sin(i * .5236) * r * .9]), .006, '#8f6142', 0); g.off();
    g.push(-1.15, 1.858, 2.0, 0, 90).rect(-.05, -.13, .1, .26, '#a8774f', .002).stitch([[-.05, -.13], [.05, -.13], [.05, .13], [-.05, .13], [-.05, -.13]], .004).pop();
    for (const z of [.8, 2.3]) g.tube([[-1.15, 2.03, z], [-1.15, 3.12, z]], .01, C.iron); g.tube([[-1.07, 1.95, 2.55], [-1.03, 1.93, 2.55], [-1.03, 1.97, 2.55]], .006, C.brass, { n: 5 });
    g.on('x', -1.068, 1.95, 2.4).line([[-.12, .02], [-.09, -.02], [-.05, .02]], .008, C.cut).line([[0, -.02], [0, .03]], .008, C.cut).off();
  }, { id: null }],
  ['door', [-1.78, 0, 2.29], () => '', g => { // hung from its front edge, never quite shuts
    g.push(-1.78, 0, 2.29, 97); // local x runs from the hinge to the handle; the room side is +z
    g.push(0, 0, 0, 180);
    for (let i = 0; i < 5; i++) g.box(.155, 1.93, .035, -.08 - i * .157, .01, 0, C.door, { grain: 'y', v: .08 });
    for (const y of [.2, .95, 1.62]) g.box(.77, .13, .025, -.395, y, -.028, C.door, { grain: 'x' });
    for (const y of [.26, 1.68]) g.box(.3, .035, .01, -.16, y, -.043, C.iron); for (const y of [.265, 1.0, 1.685]) for (const x of [-.07, -.7]) g.ball(.009, .009, .006, x, y, -.045, C.brass, { seg: 6 });
    g.ball(.032, .032, .025, -.7, 1.02, -.085, C.brass); g.box(.05, .14, .008, -.7, .94, -.043, C.brass);
    g.push(-.38, .57, -.018, 180).patch(0, 0, .26, .2, C.table, .002, -3).pop().pop().pop();
  }],
  ['frame', 0, c => c.season, (g, c) => { // door frame, doormat, umbrella
    for (const z of [1.45, 2.35]) g.box(.06, 2.02, .1, -1.775, 0, z, C.frame, { r: .012, grain: 'y' }); g.box(.07, .11, 1.04, -1.77, 1.96, 1.9, C.frame, { r: .02, grain: 'z' });
    g.push(-1.46, .002, 1.9, 0, -90); g.fill(rr(.42, .6, [.05, .05, .1, .1]).map(([x, y]) => [x - .21, y - .3]), '#8a6a45', .004); for (let i = 0; i < 9; i++) g.line([[-.17, -.24 + i * .06], [.17, -.24 + i * .06]], .012, i % 4 === 2 ? C.dado : '#a5835a', .006); g.pop();
    if (c.season === 'autumn') { g.push(-1.6, .02, 1.36, 0, 0, 8).lathe([[0, 0], [.012, .02], [.045, .3], [.052, .5], [.02, .62], [0, .63]], 0, 0, 0, '#4A5670', { seg: 8 }).tube([[0, .6, 0], [0, .76, 0], [.02, .8, 0], [.05, .78, 0], [.05, .74, 0]], .009, C.wood, { n: 10 }).pop(); g.push(-1.58, .003, 1.4, 0, -90).disc(0, 0, .1, '#8f7460', .002, { sq: .6 }).pop(); }
  }, { id: 'door' }],
  ['frame_marks', 0, c => `${c.pencilMarks}`, (g, c) => { // pencil heights on the frame
    g.on('x', -1.743, 0, 1.45); g.rect(-.035, .6, .07, .66, '#fbf3e4', .001);
    const H = [0, .76, .85, .95, 1.01, 1.07, 1.16]; for (let i = 1; i <= c.pencilMarks; i++) g.line([[-.035, H[i]], [.028, H[i] + .003]], .008, C.ink, .003).line([[.02, H[i] + .012], [.034, H[i] + .028]], .005, C.ink, .003);
    for (const h of [.66, .71, .9, 1.13, 1.22]) g.line([[-.03, h], [-.004, h + .002]], .006, C.purple, .003); g.off(); // Posy's, in purple
    g.push(-1.735, .01, 1.51).box(.03, .66, .012, 0, .6, -.0, '#fbf3e4', { r: .004 }); for (let i = 1; i <= c.pencilMarks; i++) g.rect(-.02, H[i] - .012, .035, .009, C.ink, .008); g.pop();
  }, { cast: false }],
  ['hook', [-1.78, 1.55, 2.44], c => `${c.stay2}${c.go2}${c.go4}${c.none}`, (g, c) => {
    g.box(.02, .1, .2, -1.785, 1.47, 2.44, C.wood, { grain: 'z' }); g.tube([[-1.78, 1.55, 2.44], [-1.72, 1.55, 2.44], [-1.71, 1.6, 2.44]], .009, C.brass, { n: 6 }); g.tube([[-1.78, 1.5, 2.44], [-1.74, 1.48, 2.44], [-1.73, 1.52, 2.44]], .008, C.brass, { n: 5 });
    if (c.none || (c.stay && !c.stay2)) coat(g, -1.735, 1.53, 2.46, .72, .36, '#5C5148', '#4a413a');
    if (c.stay2) { g.push(-1.7, 1.56, 2.45, 80, 14).lathe([[.1, 0], [.115, .02], [.13, .09], [.12, .11], [0, .125]], 0, 0, 0, '#2F4558', { seg: 14 }).lathe([[.117, 0], [.12, .03]], 0, 0, 0, '#1f2f3c', { seg: 14 }).push(0, .012, .06).plate([[-.09, 0], [.09, 0], [.06, .07], [0, .085], [-.06, .07]], .008, 0, 0, .04, C.dark, { rx: 75 }).pop().ball(.02, .02, .006, 0, .065, .128, C.brass).pop(); coat(g, -1.74, 1.47, 2.5, .6, .32, '#3F5F7A', '#2F4558'); }
    if (c.go4) coat(g, -1.735, 1.53, 2.46, .62, .32, '#D9594C', '#a83f38');
  }],
  ['lowhook', [-1.78, 1, 2.62], c => `${c.stage === 4}`, (g, c) => {
    if (c.stage !== 4) return; g.box(.02, .07, .12, -1.785, .97, 2.68, C.table); g.tube([[-1.78, 1, 2.68], [-1.73, 1, 2.68], [-1.72, 1.04, 2.68]], .008, C.brass, { n: 5 }); coat(g, -1.73, .99, 2.68, .4, .26, C.you, '#c48c1c');
    // satchel, leaning on the shoe rack
    g.push(-1.38, .01, 2.76, 12, -8).plate(rr(.26, .2, [.05, .05, .02, .02]).map(([a, b]) => [a - .13, b]), .08, 0, 0, 0, '#8d5733', { r: .014 }).plate(rr(.27, .12, [.05, .05, .01, .01]).map(([a, b]) => [a - .135, b]), .012, 0, .085, .046, '#7a4728', { r: .004 }).box(.03, .05, .01, 0, .07, .056, C.brass).tube([[-.13, .17, 0], [-.18, .04, .06], [-.05, .008, .12], [.12, .008, .1], [.13, .17, 0]], .009, '#7a4728', { n: 16 }).pop();
  }, { id: 'hook' }],
  ['rack', [-1.67, 0, 2.5], c => `${c.dadShoes}${c.stay2}${c.go2}${c.stage}`, (g, c) => {
    for (const z of [2.26, 2.74]) g.plate(rr(.23, .34, [.01, .01, .09, .02]).map(([a, b]) => [a - .115, b]), .022, -1.675, 0, z, C.wood, { grain: 'y' });
    for (const y of [.05, .2]) for (const x of [-1.74, -1.67, -1.6]) g.box(.045, .016, .47, x, y, 2.5, C.wood, { grain: 'z', v: .08 });
    const put = (y, z, L, col, o, ry = 6) => g.at(-1.76, y, z, ry, q => shoe(q, L, col, o));
    if (c.dadShoes > 0) put(.217, 2.36, .29, C.shoe, { patch: 1, lace: '#d8b98a' }); if (c.dadShoes > 1) put(.217, 2.5, .29, C.shoe, { lace: '#d8b98a' }, -3);
    if (c.go2) { g.push(-1.67, .222, 2.42, 0, -90); g.fill(rr(.2, .22, [.09, .09, .09, .09]).map(([a, b]) => [a - .1, b - .11]), '#8b6a50', 0).pop(); } // pale gap where they stood
    put(.067, 2.36, .22, '#5b4a52', {}, 4); put(.067, 2.46, .22, '#5b4a52', {}, -4); put(.217, 2.66, .17, C.purple, { cap: '#8f6ab8' }, 10);
    if (c.stage > 0) { put(.067, 2.6, .12, C.sage, { strap: 1 }); put(.067, 2.67, .12, C.sage, { strap: 1 }, -8); } else g.lathe([[0, 0], [.04, 0], [.045, .06], [0, .065]], -1.65, .066, 2.63, '#3c3230', { seg: 10 });
  }],
  ['lamp', [-1.4, 0, 1.3], c => `${c.go}`, (g, c) => {
    if (c.go) { // small lamp, moved to the sill
      g.lathe([[0, 0], [.055, 0], [.06, .015], [.02, .03], [.014, .08], [.03, .1], [.01, .13], [0, .13]], .95, 1.1, .13, C.brass); return;
    }
    g.lathe([[0, 0], [.14, 0], [.15, .02], [.12, .035], [.03, .05], [.016, .09], [.014, .4], [.024, .42], [.024, .46], [.014, .48], [.012, .86], [.03, .87], [0, .89]], -1.4, 0, 1.3, C.beam, { seg: 12, grain: 'y' });
    g.lathe([[.02, 0], [.024, .03], [.02, .07]], -1.4, .6, 1.3, C.stitch, { seg: 8 }); g.tube([[-1.4, .02, 1.2], [-1.55, .012, 1.1], [-1.7, .012, 1.0], [-1.77, .03, .9]], .006, C.ink, { n: 10, rad: 4 }); g.tube([[-1.33, .87, 1.36], [-1.33, .72, 1.36]], .003, C.brass, { rad: 4 }).ball(.01, .01, .01, -1.33, .71, 1.36, C.brass, { seg: 6 });
  }, { cast: false }],
  ['shade', [-1.4, 0, 1.3], c => `${c.go}`, (g, c) => {
    const s = c.go ? .62 : .86, x = c.go ? .95 : -1.4, y = c.go ? 1.2 : .8, z = c.go ? .13 : 1.3, n = 12;
    g.push(x, y, z, 0, 0, 2, s);
    g.sheet((u, v) => { const a = u * Math.PI * 2, r = (.2 - .085 * Math.pow(v, 1.3)) * (1 + .018 * Math.cos(a * n)); return [Math.cos(a) * r, v * .24, -Math.sin(a) * r]; }, n * 2, 4, (u, v) => v < .1 || v > .9 ? '#b9531c' : C.shade);
    g.push(0, .1, .172, 0, -19).patch(.03, 0, .07, .06, '#d9a05a', .006, 8).pop(); g.pop();
  }, { id: 'lamp', cast: false, mat: 'shade' }],
  ['sink', 0, c => `${c.low}${c.high}`, (g, c) => {
    g.box(.55, .86, .52, -1.505, .04, .29, C.sink, { r: .014 }); g.box(.5, .05, .46, -1.505, 0, .27, C.ink);
    for (const x of [-1.635, -1.375]) { g.plate(rr(.235, .62, [.01, .01, .06, .01]).map(([a, b]) => [a - .1175, b]), .02, x, .14, .558, '#88a8a8', { r: .006 }); g.ball(.014, .014, .012, x + (x < -1.5 ? .08 : -.08), .5, .578, C.brass, { seg: 8 }); }
    g.on('z', -1.4, .28, .57).patch(0, 0, .1, .12, C.table, .001, 6).off();
    g.box(.58, .045, .56, -1.505, .9, .29, C.table, { r: .012, grain: 'x' });
    g.lathe([[.0, .0], [.16, 0], [.19, .055], [.2, .055], [.2, .045], [.0, .044]].map(([r, y]) => [r, y]), -1.53, .935, .31, C.cream, { seg: 18 }); g.push(-1.53, .982, .31, 0, -90).disc(0, 0, .165, '#b9c4bd', .001, { n: 18 }).disc(0, 0, .02, C.iron, .002).pop();
    g.tube([[-1.53, .94, .07], [-1.53, 1.17, .07], [-1.53, 1.23, .13], [-1.53, 1.19, .22], [-1.53, 1.16, .225]], .013, C.brass, { n: 14 }); for (const s of [-.07, .07]) { g.lathe([[.012, 0], [.012, .06], [.028, .065], [.028, .08], [0, .085]], -1.53 + s, .94, .07, C.brass, { seg: 8 }); }
    cup(g, -1.29, .945, .16, C.radiator); cup(g, -1.27, .945, .28, '#6f8f8a', 40); g.lathe([[0, 0], [.03, 0], [.032, .09], [.012, .12], [.012, .14], [0, .14]], -1.74, .945, .1, C.green, { seg: 10 }); // Mum's soap
    g.box(.02, .09, .05, -1.69, .945, .12, C.table, { rz: 8 });
    g.box(.5, .022, .1, -1.5, 1.42, .05, C.wood, { grain: 'x' }); for (const [i, h] of [[0, 1], [1, 1], [2, !c.low], [3, c.high]]) if (h) cup(g, -1.68 + i * .115, 1.442, .05, ['#A8483C', C.cream, C.blue, C.sage][i], 30 * i);
    for (const [x, col] of [[-1.62, C.radiator], [-1.42, '#6f8f8a']]) g.lathe([[0, 0], [.05, .004], [.085, .02], [0, .012]], x, 1.33, .055, col, { rx: 80, seg: 14 });
    g.sheet((u, v) => [-1.31 + u * .13 + .004 * Math.sin(v * 9), .87 - v * .26, .582 + .008 * Math.sin(u * 12) * v], 6, 5, (u, v) => (v > .68 && v < .76) || (v > .82 && v < .9) ? '#A8483C' : C.cream); // tea towel
  }],
  ['cooker', 0, c => `${c.go2}${c.scorch}${c.bird}`, (g, c) => {
    const col = c.go2 ? C.blue : '#8f9a8e', lit = c.go2 ? '#6f9cc0' : '#a3ad9f';
    g.box(.47, .84, .52, -.955, .07, .29, col, { r: .03 }); for (const x of [-1.13, -.78]) for (const z of [.1, .48]) g.lathe([[0, 0], [.018, 0], [.024, .08]], x, 0, z, C.iron, { seg: 8 });
    g.plate(rr(.38, .42, [.02, .02, .07, .07]).map(([a, b]) => [a - .19, b]), .024, -.955, .2, .556, lit, { r: .01 }); g.box(.22, .1, .01, -.955, .4, .57, C.dark, { r: .02 }); g.tube([[-1.1, .575, .59], [-.81, .575, .59]], .01, C.brass);
    for (let i = 0; i < 4; i++) g.lathe([[0, 0], [.022, 0], [.018, .022], [0, .024]], -1.1 + i * .097, .76, .552, c.go2 ? C.cream : C.ink, { rx: 90, seg: 10 }).box(.004, .02, .004, -1.1 + i * .097, .752 + (i === 1 ? .004 : 0), .578, C.shade, { rz: i * 40 });
    g.box(.49, .025, .54, -.955, .91, .29, C.iron, { r: .01 }); for (const x of [-1.07, -.84]) for (const z of [.18, .4]) g.lathe([[.045, 0], [.07, 0], [.07, .014], [.045, .014]], x, .935, z, C.dark, { seg: 12 });
    g.box(.48, .3, .02, -.955, .92, .035, col, { r: .012 });
    g.lathe([[0, 0], [.085, 0], [.095, .02], [.095, .1], [.1, .105], [.1, .112], [.02, .125], [.018, .145], [0, .15]], -1.07, .95, .19, c.go2 ? '#A8483C' : C.dado, { seg: 16 }); g.tube([[-1.165, 1.03, .19], [-1.2, 1.035, .2], [-1.22, 1.035, .2]], .009, C.ink); // soup pot
    if (!c.go2) g.on('z', -.84, .33, .572).patch(0, 0, .09, .07, C.brass, .001, 5).off(); else g.on('z', -1.08, .27, .572).patch(0, 0, .07, .05, '#d9594c', .001, -7).off();
    if (c.scorch) { g.on('z', -.84, 1.38, .003); g.disc(0, -.04, .125, '#d3b89c', .0005, { sq: 1.4, n: 18 }).disc(.01, -.06, .1, '#b08d72', .0012, { sq: 1.4 }).disc(0, -.09, .065, '#8a6650', .002, { sq: 1.6 }).off(); }
  }],
  ['bird', [-.63, 1.42, .02], c => `${c.bird}`, (g, c) => { // the boiler bird: a kettle with wings
    if (!c.bird) return; g.on('z', -.6, 1.35, .012, 3).rect(-.07, -.085, .14, .17, C.cream, 0); const o = [C.kettle, C.ink];
    g.disc(0, -.015, .034, o[0], .002).line([[.03, 0], [.055, .02]], .012, o[0]).line([[-.02, .015], [-.02, .045], [.02, .045], [.02, .015]], .006, o[1]).fill([[-.03, -.01], [-.062, .03], [-.05, -.02]], C.blue, .003).fill([[.01, -.02], [-.02, -.045], [.03, -.04]], C.blue, .004).disc(.012, .0, .005, o[1], .004, { n: 6 });
    for (const x of [-.01, .012]) g.line([[x, -.045], [x, -.07], [x + .012, -.07]], .005, o[1]); g.line([[.05, .04], [.045, .055], [.055, .065]], .004, '#8a8f96'); g.off(); g.tack(-.6, 1.425, .018);
  }, { id: 'cooker', cast: false }],
  ['kettle', [-.84, .95, .2], () => '', g => {
    g.push(-.84, .949, .2, -25); g.lathe([[0, 0], [.085, 0], [.095, .02], [.09, .07], [.06, .125], [.045, .13], [.043, .138], [.015, .145], [.012, .16], [.018, .17], [0, .178]], 0, 0, 0, C.kettle, { seg: 18 });
    g.tube([[.075, .05, 0], [.12, .08, 0], [.135, .125, 0]], .014, C.kettle, { n: 7 }); g.tube([[-.07, .1, 0], [-.075, .2, 0], [0, .235, 0], [.06, .2, 0], [.055, .11, 0]], .009, C.ink, { n: 14 }); g.push(0, .05, .092, 0, -12).patch(-.02, 0, .05, .04, C.brass, .002, 9).pop().pop();
  }],
  ['shelf', 0, c => `${c.money}${c.go4}${c.stage}`, (g, c) => {
    g.plate(rr(.72, .032, [.004, .012, .012, .004]).map(([a, b]) => [a - .36, b]), .2, -.4, 1.572, .105, C.wood, { grain: 'x' }); for (const x of [-.66, -.14]) g.plate([[0, 0], [0, .13], [.02, .13], [.13, .13], [.13, .115], [.03, .02]], .022, x, 1.44, .0, C.wood, { ry: -90 });
    const y = 1.605, full = c.high || c.go4;
    if (!c.low) { book(g, -.72, y, .1, .19, .035, '#A8483C'); book(g, -.683, y, .1, .17, .03, C.dado); book(g, -.645, y, .1, .18, .028, '#d9b98a', -7); g.lathe([[0, 0], [.045, 0], [.048, .1], [.035, .115], [.035, .125], [0, .125]], -.54, y, .1, C.sage); }
    if (!c.low) { g.box(.085, .11, .06, -.22, y, .1, '#6f8f8a', { r: .02 }); g.push(-.22, y + .06, .131).disc(0, 0, .032, C.cream, .001).line([[0, 0], [0, .022]], .005, C.ink).line([[0, 0], [.014, -.008]], .005, C.ink).pop(); }
    if (full) { pot(g, -.12, y, .1, .04, .07, '#A8483C'); for (let i = 0; i < 7; i++) g.tube([[-.12, y + .06, .1], [-.12 + Math.cos(i) * .04, y + .13, .1 + Math.sin(i) * .03], [-.12 + Math.cos(i) * .08, y + .1, .1 + Math.sin(i) * .05]], .006, C.green, { n: 5, rad: 4 }); g.lathe([[0, 0], [.03, 0], [.032, .07], [0, .072]], -.3, y, .13, C.blue); g.lathe([[0, 0], [.035, 0], [.035, .05], [0, .052]], -.47, y, .12, C.brass); g.box(.1, .055, .08, -.54, y + .127, .1, '#A8566A'); g.lathe([[0, 0], [.028, 0], [.03, .06], [0, .062]], -.3, y + .072, .13, C.posy); }
  }, { id: null }],
  ['jar', [-.4, 1.604, .11], c => `${c.jar}${c.button}`, (g, c) => {
    const n = Math.round(c.jar * 2.6); for (let i = 0; i < n; i++) { const a = i * 2.4, r = .015 + .028 * hash(i); g.lathe([[0, 0], [.018, 0], [.018, .005], [0, .005]], -.4 + Math.cos(a) * r, 1.61 + i * .0048, .11 + Math.sin(a) * r, i % 3 ? C.brass : '#a86f45', { seg: 8, rx: (hash(i + 3) - .5) * 40 }); }
    if (c.button) { const y = 1.63 + c.jar * .0125; g.lathe([[0, 0], [.022, 0], [.022, .008], [0, .008]], -.4, y, .164, C.red, { rx: 80, seg: 12 }); g.push(-.4, y, .174).disc(-.006, .003, .0035, C.dark, .001, { n: 6 }).disc(.006, .003, .0035, C.dark, .001, { n: 6 }).pop(); }
    g.lathe([[.05, 0], [.055, .02], [0, .022]], -.4, 1.782, .11, C.dado, { seg: 16 }); g.push(-.4, 1.68, .172).rect(-.03, -.018, .06, .034, C.tape, .001).line([[-.02, 0], [.02, .002]], .005, C.ink).pop();
  }],
  ['jarglass', [-.4, 1.604, .11], () => '', g => g.lathe([[0, 0], [.055, 0], [.062, .02], [.062, .14], [.048, .17], [.05, .185]], -.4, 1.604, .11, '#dfeee8', { seg: 16 }), { id: 'jar', cast: false, mat: 'glass' }],
  ['view', 0, c => `${c.season === 'winter'}`, harbour, { id: 'window', cast: false, mat: 'sky' }],
  ['window', 0, c => `${c.season}`, (g, c) => {
    for (const x of [.13, 1.07]) g.box(.07, 1.1, .07, x, 1.04, .01, C.frame, { grain: 'y' }); g.box(1.06, .08, .08, .6, 2.05, .01, C.frame, { grain: 'x' }); g.box(.94, .05, .06, .6, 1.05, -.0, C.frame);
    for (const x of [.16, 1.04]) g.box(.02, 1, .12, x, 1.07, -.06, '#d9c6aa', { flat: 1 }); g.tube([[.0, 2.17, .1], [1.2, 2.17, .1]], .011, C.brass); for (const x of [0, 1.2]) g.ball(.022, .022, .022, x, 2.17, .1, C.brass, { seg: 8 });
    if (c.season === 'winter') { for (const [x, w] of [[.38, .4], [.82, .42]]) g.ball(w / 2, .035, .05, x, 1.09, -.07, '#EEF3F8'); }
  }],
  ...[-1, 1].map(s => ['sash' + (s < 0 ? 'L' : 'R'), [.6 + s * .44, 0, -.02], () => '', g => {
    const x = .6 + s * .22; for (const e of [-.2, .2]) g.box(.035, .95, .035, x + e, 1.09, -.02, C.frame, { r: .006 }); for (const y of [1.09, 1.555, 2.0]) g.box(.43, .035, .03, x, y, -.02, C.frame, { r: .006 });
    if (s < 0) g.on('z', x + .2, 1.62, 0).stitch([[0, -.1], [0, .08]], .001, C.dado).off(); else g.ball(.012, .025, .012, x - .2, 1.5, .01, C.brass, { seg: 6 });
  }, { id: 'window', cast: false }]),
  ...[-1, 1].map(s => ['curtain' + (s < 0 ? 'L' : 'R'), [.6 + s * .58, 2.17, .1], c => c.money + c.stay4, (g, c) => {
    const col = c.high ? '#3F7F86' : '#B9685A', x0 = .6 + s * .58, w = .2;
    g.sheet((u, v) => [x0 - s * (s < 0 ? u : 1 - u) * w * (1 - .16 * Math.sin(v * Math.PI)), 2.185 - v * (c.low ? .98 : 1.03 + .01 * Math.sin(u * 9)), .1 + .02 * Math.sin(u * 22 + s) * (.6 + v * .5)], 18, 7, (u, v) => v > .94 ? (c.high ? '#e2d2a8' : '#8f4b42') : c.high && Math.floor(v * 12) % 4 === 2 && Math.sin(u * 22 + s) > .2 ? '#5f9aa0' : col);
    for (let i = 0; i < 5; i++) g.lathe([[.015, 0], [.018, 0], [.018, .008], [.015, .008]], x0 - s * (.02 + i * .04), 2.166, .1, C.brass, { rz: 90, seg: 8 });
    if (c.low || (c.stay4 && s > 0)) { g.on('z', x0 - s * .1, 1.62, .127).patch(0, 0, .12, .13, s > 0 ? C.sage : '#d9b98a', .002, 7).off(); if (s < 0) g.on('z', x0 + .09, 1.32, .127).patch(0, 0, .1, .09, C.slate, .002, -6).off(); }
  }, { id: 'window' }]),
  ['sill', [.6, 1.08, .1], c => `${c.season}${c.stay4}${c.go4}${c.stage}`, (g, c) => {
    g.plate(rr(1.04, .035, [.005, .005, .015, .015]).map(([a, b]) => [a - .52, b]), .22, .6, 1.045, .11, C.frame, { grain: 'x' });
    const y = 1.08; if (c.season === 'spring') { g.lathe([[0, 0], [.03, 0], [.033, .07], [.026, .085], [0, .06]], .36, y, .13, '#c4d8d2', { seg: 10 }); for (let i = 0; i < 5; i++) { const a = i * 1.3, X = .36 + Math.cos(a) * .045, Z = .13 + Math.sin(a) * .03, h = .15 + hash(i) * .05; g.tube([[.36, y + .03, .13], [X, y + h, Z]], .003, C.green, { rad: 4 }); for (let k = 0; k < 5; k++) g.ball(.012, .012, .008, X + Math.cos(k * 1.257) * .014, y + h + Math.sin(k * 1.257) * .014, Z + .004, '#F0C6CF', { seg: 5 }); g.ball(.007, .007, .007, X, y + h, Z + .012, '#d88a3a', { seg: 5 }); } }
    if (c.stay4) for (let i = 0; i < 5; i++) g.at(.24 + i * .155, y, .12 + (i % 2) * .02, [12, -8, 5, -15, 9][i], q => boat(q, .8, [C.cream, '#dfe6e2', C.tape, C.cream, '#e6d6c4'][i], C.cream));
    else { g.ball(.03, .02, .025, .62, y + .018, .15, '#8b8f94', { seg: 7 }); g.ball(.02, .014, .018, .68, y + .012, .13, '#b98a70', { seg: 7 }); g.lathe([[0, 0], [.022, 0], [.045, .012], [.02, .05], [0, .07]], .54, y, .13, C.tape, { seg: 7 }); } // Posy's overflow
  }],
  ['radiator', [.6, .4, .1], c => `${c.season}${c.low || c.stay4}`, (g, c) => {
    for (let i = 0; i < 10; i++) g.plate(rr(.062, .56, [.028, .028, .028, .028]).map(([a, b]) => [a - .031, b]), .09, .24 + i * .08, .11, .125, C.radiator, { r: .014, v: .04 });
    for (const y of [.17, .58]) g.tube([[.2, y, .12], [1.0, y, .12]], .02, C.radiator); for (const x of [.28, .92]) g.box(.03, .12, .06, x, 0, .125, C.radiator);
    g.tube([[.2, .17, .12], [.12, .17, .12], [.1, .13, .12], [.1, 0, .12]], .014, C.brass, { n: 8 }); g.lathe([[0, 0], [.024, 0], [.02, .03], [0, .032]], .15, .185, .12, C.dado, { seg: 8 });
    g.tube([[.8, .3, .175], [.84, .3, .175]], .05 / 2, C.stitch); g.push(.72, .35, .172).patch(0, 0, .11, .1, C.brass, .002, 5).pop();
    if (c.low || c.stay4) g.box(.05, .46, .012, .52, .16, .172, '#E8762D', { r: .005, flat: 1 });
    if (c.season === 'winter') [['#A8483C', .3], [C.blue, .5], [C.purple, .9]].forEach(([col, x], i) => g.at(x, .69, .17, 0, q => { const s = 1 - i * .12; q.push(0, 0, 0, 0, 0, i * 4 - 4, s); q.box(.075, .17, .022, 0, -.17, 0, col, { r: .009 }).box(.12, .07, .024, .022, -.225, 0, col, { r: .01 }).box(.078, .025, .026, 0, -.02, 0, C.cream).box(.03, .05, .026, .07, -.215, 0, C.cream, { r: .008 }); q.pop(); }));
  }],
  ['chair', [1.2, 0, .7], c => `${c.gone}${c.go4}${c.stay4}${c.marks.has('duck')}`, (g, c) => { // Gramps's: wine cloth, round back, one good patch
    const k = C.gramps, k2 = '#8a5869'; g.push(1.2, 0, .7, -7);
    for (const x of [-.24, .24]) for (const z of [-.2, .24]) leg(g, x, z, .14, C.wood, .026);
    g.box(.6, .2, .56, 0, .13, .02, k, { r: .04 }); g.plate(rr(.58, .72, [.03, .03, .25, .2]).map(([a, b]) => [a - .29, b]), .13, 0, .28, -.21, k, { r: .045, rx: -7 });
    g.sheet((u, v) => { const a = u * 2 - 1, b = v * 2 - 1, dent = c.gone ? .045 * Math.exp(-(a * a + b * b) * 3.2) : 0; return [a * .21, .33 + .075 * Math.pow(Math.max(0, 1 - Math.pow(a, 6)), .5) * Math.pow(Math.max(0, 1 - Math.pow(b, 6)), .5) - dent * 1.3, .05 - b * .235]; }, 14, 14, k2, { one: 1, shade: p => p[1] < .375 && c.gone && Math.abs(p[0]) < .14 ? .84 : 1 });
    for (const s of [-1, 1]) { g.box(.1, .2, .5, s * .25, .3, .04, k, { r: .03 }); g.push(s * .255, .5, .05, 0, 90).lathe([[0, -.27], [.05, -.27], [.062, -.24], [.062, .24], [0, .25]], 0, 0, 0, k2, { seg: 12 }).pop(); g.tack(s * .255, .5, .318, .014); }
    g.push(0, .66, -.135, 0, -7); for (const [x, y] of [[-.12, .1], [.12, .1], [0, .2], [-.15, .24], [.15, .24]]) g.ball(.013, .013, .006, x, y, .008, C.brass, { seg: 6 });
    g.patch(-.13, -.06, .16, .14, C.dado, .004, 6).pop();
    g.push(0, .42, .285).patch(.1, -.17, .13, .1, '#8D9AA0', .02, -5).pop();
    g.sheet((u, v) => { const t = v * 1.5; return [.2 + u * .15 + .01 * Math.sin(v * 8), t < .5 ? .57 : .57 - (t - .5) * .3, t < .5 ? -.1 + t * .8 : .33 + .012 * Math.sin(u * 14)]; }, 6, 12, (u, v) => Math.floor(v * 10) % 3 === 1 ? '#6f7d84' : '#8D9AA0'); // his scarf over the arm
    if (c.marks.has('duck')) { // your bath duck, peeping out of a pocket on the other arm, high enough to clear the cot
      const y = '#F2B632'; g.push(-.262, .55, -.07, 0, 0, 7); g.ball(.05, .05, .035, 0, .12, 0, y, { seg: 10 }); g.ball(.042, .04, .038, -.004, .19, .01, y, { seg: 12 }); g.ball(.026, .01, .022, -.026, .182, .045, C.shade, { seg: 8 });
      for (const e of [-.024, .012]) g.ball(.007, .008, .005, e, .203, .043, C.dark, { seg: 6 });
      g.box(.13, .12, .075, 0, 0, 0, '#8D9AA0', { r: .02 }); g.push(0, .06, .039).stitch([[-.05, .042], [.05, .042]], .002).pop().pop();
    }
    g.pop();
  }],
  ['laundry', 0, c => `${c.go4}`, (g, c) => { if (!c.go4) return; g.push(-.82, .465, 1.45, 90); [['#7f98ae', .3], [C.cream, .28], ['#A8566A', .27], [C.sage, .24]].forEach(([k, w], i) => g.box(w, .045, .24, (i % 2) * .012, i * .046, 0, k, { r: .02, ry: i * 4 - 5, v: .06 })); g.pop(); }, { id: 'table' }],
  ['table', [-.2, 0, 1.4], c => `${c.stage}${c.money}${c.stay4}${c.go2}${c.dadShoes}`, (g, c) => {
    g.push(-.2, .69, 1.4, 1, 90).plate(rr(.95, .65, [.05, .05, .12, .12]).map(([a, b]) => [a - .475, b - .325]), .035, 0, 0, 0, C.table, { grain: 'x', r: .012 }).pop();
    g.box(.84, .08, .54, -.2, .6, 1.4, C.wood, { grain: 'x' }); for (const x of [-.6, .2]) for (const z of [1.13, 1.67]) leg(g, x, z, .62, C.wood, .028); g.box(.13, .018, .016, -.2, .625, 1.675, C.brass, { r: .006 });
    g.push(-.2, .709, 1.4, 1, -90); for (const y of [-.11, .1]) g.line([[-.46, y], [.46, y + .004]], .004, '#9a7450', .001); g.patch(.29, -.2, .17, .13, C.dado, .001, 7).pop();
    g.tube([[-.6, .06, 1.66], [-.6, .12, 1.67]], .03, C.stitch);
    kitchenChair(g, -.42, 1.03, 0, 0, c); kitchenChair(g, .02, 1.02, 4, 1, c); kitchenChair(g, -.8, 1.45, 92, 2, c); kitchenChair(g, .41, 1.44, -90, 3, c);
    if (c.none && c.dadShoes === 2) g.at(-.2, 0, 1.42, 4, q => suitcase(q));
  }],
  ['cups', [-.2, .71, 1.4], c => `${c.stage}${c.money}${c.go4}${c.stay4}`, (g, c) => {
    const y = .71; cup(g, -.45, y, 1.52, C.radiator); cup(g, .06, y, 1.3, '#A8483C', 60); cup(g, -.36, y, 1.24, C.blue, 200); if (!c.low) g.lathe([[0, 0], [.045, 0], [.1, .05], [.105, .05], [.05, -.0], [0, .012]], -.12, y + .002, 1.34, C.sage, { seg: 16 });
    if (!c.low) for (const [x, z, k] of [[-.15, 1.32, '#A8483C'], [-.09, 1.35, C.green], [-.13, 1.38, '#c98a5a']]) g.ball(.034, .032, .034, x, y + .055, z, k, { seg: 8 });
    // Mum's blue notebook: open in GO, shut in STAY
    if (c.go2) { for (const s of [-1, 1]) g.box(.105, .012, .14, -.27 + s * .053, y, 1.58, C.cream, { rz: s * 4, ry: 6, r: .004 }); g.push(-.21, y + .019, 1.58, 6, -90).line([[-.03, -.02], [.01, -.025], [.035, -.01], [.02, .01], [-.02, .03], [-.03, -.02]], .004, C.blue, .003).pop(); }
    else g.box(.12, .018, .15, -.27, y, 1.58, '#3f5f9a', { ry: 12, r: .005 });
    g.tube([[-.13, y + .006, 1.62], [-.03, y + .006, 1.58]], .005, '#5B83A8', { rad: 5 });
  }, { id: 'table' }],
  ['bulb', [-.2, 3.9, 1.4], () => '', g => { g.tube([[-.2, 4.03, 1.4], [-.2, 2.12, 1.4]], .006, C.ink, { rad: 5 }); g.lathe([[.018, 0], [.02, .05], [.028, .055], [.17, -.05], [.175, -.055], [.165, -.055], [.026, .035]], -.2, 2.09, 1.4, C.dado, { seg: 18 }); g.lathe([[.021, 0], [.021, .03]], -.2, 2.14, 1.4, C.stitch, { seg: 8 }); }, { cast: false }],
  ['bulbglass', [-.2, 3.9, 1.4], () => '', g => g.lathe([[0, 0], [.025, .006], [.04, .04], [.035, .065], [.018, .1], [.018, .12]], -.2, 1.96, 1.4, '#fff0c8', { seg: 12 }), { id: 'bulb', cast: false, mat: 'bulb' }],
  ['ladder', [1.64, 0, 1.3], c => `${c.stage === 1}`, (g, c) => {
    g.push(1.64, 0, 1.4, 0, -4); for (const x of [-.13, .13]) g.box(.036, 2.61, .05, x, 0, 0, C.wood, { grain: 'y' }); for (let i = 0; i < 9; i++) { g.tube([[-.14, .24 + i * .25, 0], [.14, .24 + i * .25, 0]], .015, i === 4 ? C.sage : C.table, { rad: 7 }); }
    g.lathe([[.02, 0], [.024, .02], [.02, .05]], -.1, 1.215, 0, C.stitch, { seg: 8, rz: 90 }); g.pop();
    if (c.stage === 1) { for (let i = 0; i < 6; i++) g.box(.03, .5, .016, 1.4 + i * .075, .06, 1.47, C.sage, { r: .01, v: .06 }); for (const y of [.12, .46]) g.box(.44, .035, .018, 1.585, y, 1.485, C.table, { grain: 'x' }); }
  }],
  ['loft', 0, c => `${c.age}${c.stage}${c.marks.has('pebble')}`, (g, c) => { // Posy's museum
    for (let i = 0; i < 8; i++) g.box(.184, .035, 1.2, .395 + i * .1875, 2.545, .6, C.floorB, { grain: 'z', v: .1, r: .006 }); g.box(1.5, .1, .05, 1.05, 2.45, 1.18, C.beam, { grain: 'x' }); g.box(1.5, .1, .05, 1.05, 2.45, .3, C.beam, { grain: 'x' }); g.box(.05, .1, 1.2, .33, 2.45, .6, C.beam, { grain: 'z' });
    g.tube([[.34, 2.58, .1], [.34, 3.3, .1]], .014, C.beam); g.tube([[.34, 2.58, 1.17], [.34, 2.9, 1.17]], .016, C.wood); g.tube([[1.4, 2.58, 1.17], [1.4, 2.9, 1.17]], .016, C.wood); g.tube([[.34, 2.86, 1.17], [.85, 2.83, 1.175], [1.4, 2.87, 1.17]], .01, C.stitch, { n: 8 });
    g.push(.84, 2.835, 1.188, 0, 0, -2).rect(-.19, -.13, .38, .12, C.tape, 0);
    const L = [[[0, 0], [0, 1], [.5, .4], [1, 1], [1, 0]], [[0, 1], [0, .1], [.4, 0], [.9, .1], [.9, 1]], [[.9, .9], [.2, 1], [.1, .6], [.8, .4], [.8, .05], [0, 0]], [[.9, 1], [0, 1], [0, 0], [.9, 0]], [[0, 1], [0, .1], [.4, 0], [.9, .1], [.9, 1]], [[0, 0], [0, 1], [.5, .4], [1, 1], [1, 0]]];
    L.forEach((l, i) => g.line(l.map(([a, b]) => [-.165 + i * .057 + a * .038, -.1 + b * .06 + (i % 2) * .006]), .009, C.purple, .002)); g.line([[.006, -.066], [.036, -.066]], .008, C.purple, .002); g.pop();
    // mattress and quilt
    g.box(.62, .09, .5, 1.24, 2.58, .32, C.cream, { r: .03 }); g.sheet((u, v) => [.92 + u * .5, 2.675 + .012 * Math.sin(u * 11) * Math.sin(v * 7) - (u < .04 ? .05 : 0), .56 - v * .46], 13, 8, (u, v) => [C.posy, C.sage, C.purple, '#d9b98a'][(Math.floor(u * 6.5) + Math.floor(v * 4) * 3) % 4]); g.ball(.085, .035, .15, 1.47, 2.69, .3, C.cream);
    // glass-fronted cases: one more each year
    for (let i = 0; i <= c.age; i++) { const x = .43 + (i % 3) * .245, y = 2.58 + Math.floor(i / 3) * .145, z = .22 + (i % 2) * .02;
      g.at(x, y, z, 0, q => { q.box(.22, .012, .15, 0, 0, 0, C.wood).box(.22, .012, .15, 0, .128, 0, C.wood).box(.012, .13, .15, -.104, .005, 0, C.wood).box(.012, .13, .15, .104, .005, 0, C.wood).box(.2, .12, .01, 0, .01, -.068, [C.cream, C.sage, '#d9b98a', C.dado, C.tape, '#c98a8a', C.cream][i]);
        if (i === 0 && c.marks.has('pebble')) { q.ball(.045, .032, .03, 0, .046, .03, '#5f6d76', { seg: 12, rz: 8 }); q.tube([[-.03, .024, .05], [-.022, .05, .06], [-.012, .074, .04]], .004, C.cream, { n: 6, rad: 5 }); q.box(.07, .022, .006, 0, .012, .078, C.cream, { rx: -12, r: .002 }); } // yours, with a label
        else if (i === 0) for (const [a, k] of [[-.05, '#8b8f94'], [0, '#b98a70'], [.05, '#5f6d76']]) q.ball(.02, .015, .018, a, .027, 0, k, { seg: 7 }); if (i === 1) key(q.on('z', 0, .115, 0), .75).off(); if (i === 2) q.lathe([[0, 0], [.05, .01], [.02, .05], [0, .07]], 0, .012, 0, '#e8c8b0', { seg: 7 }); if (i === 3) q.plate([[-.06, 0], [.05, .01], [.07, .05], [-.02, .03]], .01, 0, .03, 0, C.blue); if (i === 4) q.lathe([[0, 0], [.03, 0], [.034, .03], [.01, .06], [.01, .08], [0, .08]], 0, .012, 0, C.green, { seg: 8 }); if (i === 5) q.tube([[-.06, .02, 0], [0, .07, 0], [.06, .03, 0]], .008, C.cream, { n: 6 }); if (i === 6) q.ball(.03, .03, .03, 0, .042, 0, C.brass); }); }
    g.lathe([[0, 0], [.045, 0], [.05, .015], [.05, .09], [0, .1]], c.marks.has('pebble') ? .375 : .5, 2.58, .92, C.slate, { seg: 10 }); g.box(.13, .02, .1, .72, 2.58, .95, '#A8483C', { ry: 20 }); g.box(.12, .018, .09, .725, 2.6, .95, C.dado, { ry: -8 }); ragdoll(g, 1.08, 2.68, .5);
    for (let i = 0; i < 4; i++) { const x = .5 + i * .18; g.tube([[x, 2.45, 1.19], [x, 2.36 - (i % 2) * .05, 1.19]], .003, C.stitch, { rad: 4 }); if (i === 1) key(g.on('z', x, 2.33, 1.19), .8).off(); else if (i === 2) g.lathe([[0, 0], [.02, .005], [0, .05]], x, 2.3, 1.19, '#e8c8b0', { seg: 6 }); else g.ball(.02, .024, .014, x, 2.33, 1.19, ['#8b8f94', 0, 0, C.sage][i], { seg: 7 }); }
  }, { cast: false }],
  ['bed', [BX, 0, BZ], c => `${c.stage}${c.marks.has('empty_chair')}`, (g, c) => {
    const soft = (w, d, y, h, pal, x0 = -w / 2) => { // mattress, turned-down quilt with folds, pillow
      g.box(w, .11, d, 0, y - .11, 0, C.cream, { r: .03 });
      g.sheet((u, v) => { const t = v * 2 - 1, over = Math.max(0, Math.abs(t) - .8) * 5, q = Math.max(0, .06 - u) * 8; return [x0 + .27 + u * (w - .25), y + .024 + .01 * Math.sin(u * 9 + v * 3) + q * .04 - over * (.13 + .012 * Math.sin(u * 23)), over > 0 ? -Math.sign(t) * (d / 2 + .02 + .008 * over * Math.sin(u * 23)) : -t * 1.25 * (d / 2 + .02)]; }, 20, 20, (u, v) => u < .1 ? C.cream : pal[(Math.floor(u * 6) + Math.floor(v * 5) * 2) % pal.length]);
      g.ball(.11, .05, d * .36, x0 + .13, y + .035, 0, C.cream, { seg: 12, rz: 8 });
    };
    g.push(BX, 0, BZ);
    if (c.stage <= 1) {
      const w = .95, d = .6, k = C.sage, down = c.stage === 1; for (const x of [-w / 2, w / 2]) { for (const z of [-d / 2, d / 2]) { g.box(.045, .86, .045, x, 0, z, k, { r: .012, grain: 'y' }); g.ball(.028, .028, .028, x, .88, z, C.table, { seg: 8 }); }
        g.plate(rr(d, .34, [.01, .01, .12, .12]).map(([a, b]) => [a - d / 2, b]), .02, x, .5, 0, k, { ry: 90 }); g.box(.022, .3, d, x, .22, 0, k); }
      for (const z of [-d / 2, d / 2]) { const drop = down && z > 0, top = drop ? .44 : .8; g.box(w, .035, .03, 0, top, z, C.table, { grain: 'x' }); g.box(w, .035, .03, 0, .2, z, k); if (drop) for (let i = 0; i < 9; i++) g.box(.018, .22, .016, -.4 + i * .1, .22, z, k, { r: .006 }); else for (let i = 0; i < 9; i++) if (z < 0 || i !== 4) g.box(.018, .58, .016, -.4 + i * .1, .22, z, k, { r: .006, v: .06 }); else g.tube([[0, .22, z], [.006, .5, z], [0, .8, z]], .009, C.stitch); }
      soft(.9, .54, .35, .1, [C.linen, '#A9BCCB', C.linen]); if (!down) ragdoll(g, .32, .36, -.1);
    } else {
      const big = c.stage > 2, w = big ? 1.2 : 1, d = big ? .65 : .6, k = big ? C.table : C.sage; if (big) g.pop().push(1.17, 0, BZ + .02);
      for (const s of [-1, 1]) { const h = s < 0 ? (big ? .66 : .56) : (big ? .5 : .42); g.plate(rr(d, h - .08, [.01, .01, .16, .1]).map(([a, b]) => [a - d / 2, b]), .035, s * w / 2, .08, 0, k, { ry: 90, r: .012, grain: 'x' }); for (const z of [-d / 2 + .03, d / 2 - .03]) leg(g, s * w / 2, z, .1, k, .024); }
      for (const z of [-d / 2 + .01, d / 2 - .01]) g.box(w, .1, .025, 0, .16, z, k, { grain: 'x' }); soft(w - .05, d - .05, .36, .1, big ? [C.linen, '#c9d3da', C.dado, '#A9BCCB', '#d9b98a', C.linen] : [C.linen, '#A9BCCB', '#7f98ae']);
      g.on('z', .2, .275, d / 2 + .004).patch(0, 0, .12, .09, big ? C.posy : C.table, .02, 5).off(); ragdoll(g, big ? -.38 : -.3, .39, .12);
    }
    g.pop();
  }],
  ['bedkey', [1.785, .98, 2.52], c => `${c.key}`, (g, c) => { if (!c.key) return; g.tack(1.78, .99, 2.52, .012); g.push(1.765, .985, 2.52, -25, 0, 0, 1.5); g.tube([[0, 0, 0], [.008, -.03, 0], [0, -.045, 0], [-.008, -.03, 0]], .003, C.red, { closed: 1, rad: 4 }); key(g.push(0, -.04, 0), 1).pop().pop(); }, { id: 'bed', cast: false }],
  ['mobile', [BX, MY, BZ], c => `${c.stage === 0}`, (g, c) => { // five old keys, hung above grown-up heads
    if (c.stage) return; g.tube([[BX, MY, BZ], [BX, 3.08, BZ]], .003, C.stitch, { rad: 4 }); for (const a of [0, 1.2]) g.tube([[BX - Math.cos(a) * .19, MY, BZ - Math.sin(a) * .19], [BX + Math.cos(a) * .19, MY, BZ + Math.sin(a) * .19]], .007, C.table);
    [[-.18, 0], [.18, 0], [-.07, -.17], [.07, .17], [0, 0]].forEach(([x, z], i) => { const h = .1 + (i % 3) * .05; g.tube([[BX + x, MY, BZ + z], [BX + x, MY - h, BZ + z]], .002, C.stitch, { rad: 3 }); key(g.push(BX + x, MY - h, BZ + z, i * 24 - 40), 1, [C.brass, '#8f8f92', '#a86f45'][i % 3]).pop(); });
  }, { id: 'bed', cast: false }],
  ['plant', [1.58, .24, 1.66], c => `${c.marks.has('droopy_plant')}${c.stage > 2}`, (g, c) => {
    const droop = c.marks.has('droopy_plant'), n = c.stage > 2 ? 12 : 9; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) g.box(.24, .065, .016, 1.58, .01 + i * .076, 1.66 + s * .105, C.table, { grain: 'x', v: .1, r: .005 }); g.box(.23, .016, .22, 1.58, .224, 1.66, C.wood, { grain: 'x' }); g.push(0, .24, 0); // on an upturned key crate
    g.lathe([[0, 0], [.1, 0], [.105, .012], [0, .014]], 1.58, 0, 1.66, C.sage); pot(g, 1.58, .01, 1.66, .085, .16, '#b0694c'); g.push(1.58, .09, 1.745, 0, 8).patch(0, 0, .06, .05, C.cream, .004, 6).pop();
    if (droop) g.push(1.58, .16, 1.66, 0, 0, 35).push(-1.58, -.16, -1.66);
    for (let i = 0; i < n; i++) { const a = i * 2.4, r = .07 + .06 * hash(i), h = droop ? .1 + .05 * hash(i + 4) : .16 + .16 * hash(i + 4), e = [1.58 + Math.cos(a) * r, .16 + h, 1.66 + Math.sin(a) * r]; g.tube([[1.58, .14, 1.66], [1.58 + Math.cos(a) * r * .4, .16 + h * .8, 1.66 + Math.sin(a) * r * .4], e], .005, C.green, { n: 5, rad: 4 });
      g.push(...e, -a * 57.3, 0, droop ? -70 : -18).sheet((u, v) => [u * .1, .012 * Math.sin(u * 3.1) - .02 * u * u, (v - .5) * .075 * Math.pow(Math.sin(Math.PI * Math.min(1, u * .9 + .08)), .8)], 5, 2, (u, v) => droop ? '#9a9458' : i % 3 ? C.green : '#7b9a62').pop(); }
    if (droop) g.pop().pop(); g.pop();
  }],
  ...['ball', 'gull', 'drum', 'boat'].map((n, i) => ['toy_' + n, [[.46, 0, 2.24], [.26, 0, 2.0], [.44, 0, 2.0], [.24, 0, 2.2]][i], c => `${c.stage === 4}`, (g, c) => {
    const row = c.stage === 4, [x, z] = row ? [[.16, 2.02], [.3, 2.02], [.44, 2.02], [.02, 2.02]][i] : [[.46, 2.24], [.26, 2.0], [.44, 2.0], [.24, 2.2]][i];
    g.push(x, 0, z, row ? 0 : [0, 24, 0, -18][i]);
    if (i === 0) g.raw(ballGeo(), 0, .065, 0, '#A8483C', { R: [.065, .065, .065], rz: 25 }).lathe([[.0655, -.012], [.0665, 0], [.0655, .012]], 0, .065, 0, C.cream, { rz: 25, seg: 16 });
    if (i === 1) { g.ball(.065, .036, .036, 0, .095, 0, C.cream); g.ball(.026, .025, .024, .06, .13, 0, C.cream); g.lathe([[.009, 0], [0, .035]], .083, .13, 0, '#d88a3a', { rz: -90, seg: 6 }); for (const s of [-1, 1]) { g.ball(.05, .01, .022, -.012, .103, s * .036, '#8f9aa2', { rx: s * 20 }); g.ball(.004, .004, .003, .068, .137, s * .022, C.dark, { seg: 5 }); g.tube([[0, .07, s * .014], [0, .012, s * .014]], .004, '#d88a3a'); } g.box(.09, .014, .06, 0, 0, 0, C.wood); }
    if (i === 2) { g.lathe([[0, 0], [.062, 0], [.066, .012], [.06, .014], [.06, .076], [.066, .078], [.066, .09], [0, .094]], 0, 0, 0, [C.posy][0], { seg: 16 }); for (let k = 0; k < 8; k++) { const a = k * .785, b = a + .39; g.tube([[Math.cos(a) * .063, .014, Math.sin(a) * .063], [Math.cos(b) * .063, .077, Math.sin(b) * .063]], .003, C.cream, { rad: 3 }); } g.tube([[-.05, .102, .02], [.06, .102, -.02]], .005, C.table); }
    if (i === 3) boat(g, 1.05, C.blue, C.cream); g.pop();
  }, { id: 'toys' }]),
  // ---- belongings that come and go with age, money and branch. Not tappable.
  ['things', 0, c => [c.stage, c.money, c.branch, c.age > 1, c.age > 3, c.marks.has('taped_card'), c.marks.has('empty_chair')].join(), (g, c) => {
    const big = c.high || c.go4;
    // rug
    g.push(-.12, .004, 2.33, big ? -2 : 5, -90); if (big) { g.fill(rr(1.36, .84, [.04, .04, .12, .12]).map(([a, b]) => [a - .68, b - .42]), C.cream, .004).fill(rr(1.26, .74, [.03, .03, .1, .1]).map(([a, b]) => [a - .63, b - .37]), '#A8566A', .006); for (let i = 0; i < 5; i++) g.fill([[-.46 + i * .23, -.13], [-.36 + i * .23, 0], [-.46 + i * .23, .13], [-.56 + i * .23, 0]], i % 2 ? C.dado : '#d9b98a', .008); for (let i = 0; i < 17; i++) for (const s of [-1, 1]) g.line([[s * .68, -.36 + i * .045], [s * .72, -.362 + i * .046]], .01, C.cream, .003); }
    else [[.43, '#8c7468'], [.37, C.sage], [.3, '#b98a78'], [.23, C.tape], [.16, '#7d8f9a'], [.08, '#b98a78']].forEach(([r, k], i) => g.disc(0, 0, r, k, .003 + i * .0016, { sq: .66, n: 26 })); g.pop();
    if (c.stage === 0) { // nappies on a line
      const f = t => [-1.74 + t * 2.06, 2.42 - .2 * Math.sin(t * Math.PI), .95]; g.tube(Array.from({ length: 9 }, (_, i) => f(i / 8)), .004, C.stitch, { n: 16, rad: 4 });
      [.07, .4, .53, .66, .79, .91].forEach((t, i) => { const p = f(t); g.sheet((u, v) => [p[0] - .09 + u * .18 + .008 * Math.sin(v * 5 + i), p[1] - v * (.2 + .015 * Math.sin(u * 3.1)), p[2] + .014 * Math.sin(u * 8 + i) * (v + .2)], 7, 4, i === 2 ? '#dfe3e0' : C.cream); for (const s of [-.07, .07]) g.box(.012, .04, .014, p[0] + s, p[1] - .015, p[2], C.table, { r: .003 }); }); }
    if (c.stage >= 2) { const y = .4, x = -1.36, z = .8; // stool at the sink
      g.lathe([[0, 0], [.14, 0], [.15, .012], [.14, .03], [0, .032]], x, .27, z, C.table, { seg: 16 }); for (let i = 0; i < 3; i++) { const a = i * 2.09 + .5; g.tube([[x + Math.cos(a) * .14, 0, z + Math.sin(a) * .14], [x + Math.cos(a) * .08, .28, z + Math.sin(a) * .08]], .016, C.wood); }
      g.at(-1.05, 0, 2.74, 4, q => toyChest(q, c)); }
    if (c.stage === 2 || c.stage === 3) { g.at(.2, 0, 2.62, 20, q => { q.box(.13, .028, .09, 0, 0, 0, C.dado, { r: .01 }); ['#A8483C', C.blue, C.green, C.purple, '#d88a3a'].forEach((k, i) => q.lathe([[0, 0], [.007, .004], [.007, .07], [0, .085]], -.045 + i * .022, .034, .035, k, { rx: -88, seg: 6 })); }); g.tube([[.33, .008, 2.6], [.4, .008, 2.57]], .007, C.red); }
    if (c.stage === 3) { // small table by the bed foot, bicycle wheel on its nail
      g.push(1.45, 0, 2.8); g.box(.4, .025, .25, 0, .36, 0, C.table, { grain: 'x' }); for (const x of [-.17, .17]) for (const z of [-.1, .1]) leg(g, x, z, .36, C.sage, .016); cup(g, .1, .385, 0, C.blue); g.push(-.05, .387, .02, 8, -90); childDrawing(g, 3); g.pop().pop(); }
    if (c.stage >= 3) { g.push(-1.4, 2.2, .04); g.raw(new THREE_.TorusGeometry(.24, .014, 6, 26), 0, 0, 0, C.iron); g.raw(new THREE_.TorusGeometry(.222, .006, 4, 26), 0, 0, .004, '#b8bcbc'); for (let i = 0; i < 10; i++) { const a = i * .628; g.tube([[0, 0, .012], [Math.cos(a) * .222, Math.sin(a) * .222, .004]], .0025, '#b8bcbc', { rad: 3 }); } g.ball(.022, .022, .025, 0, 0, .012, C.brass, { seg: 8 }).pop();
      [[1.3, 1.13, 0], [1.41, 1.33, 1], [1.3, 1.53, 2], [-.09, 1.12, 3]].forEach(([x, y, k], i) => { childDrawing(g.on('z', x, y, .004, [4, -5, 3, -2][i], 1.1), k); g.off(); }); }
    if (c.stage >= 1) { g.box(.1, .13, .08, -1.745, .985, .7, '#A8483C', { r: .01 }); g.box(.05, .06, .26, -1.77, 1.23, .72, C.wood); } // things moved up out of reach
    if (c.go2) { // sea map with pins and string, postcards on a line
      g.push(-.4, 2.24, .008, 0, 0, -1.5).rect(-.36, -.26, .72, .52, C.wood, 0).rect(-.34, -.24, .68, .48, '#a9c4c6', .003).fill([[-.34, .24], [-.34, .0], [-.24, .04], [-.17, .13], [-.06, .1], [.0, .24]], '#d9c9a0', .005).fill([[.34, -.24], [.34, .08], [.24, .03], [.2, -.08], [.07, -.12], [.02, -.24]], '#c9d0a0', .005).fill([[-.2, -.1], [-.12, -.06], [-.09, -.13], [-.17, -.17]], '#d9c9a0', .005).fill([[.09, .13], [.17, .17], [.2, .1], [.12, .07]], '#c9d0a0', .005);
      const pins = [[-.21, .06], [-.13, -.09], [.06, -.03], [.12, .1], [.23, .0]].slice(0, c.age > 3 ? 5 : 3); g.line(pins, .006, C.red, .009); pins.forEach(([x, y]) => g.ball(.012, .012, .012, x, y, .016, C.red, { seg: 6 })); for (const [x, y] of [[-.34, .24], [.34, .24], [-.34, -.24], [.34, -.24]]) g.ball(.009, .009, .006, x, y, .008, C.brass, { seg: 6 }); g.stitch([[.02, .24], [.06, .1], [.0, -.02], [.04, -.24]], .008).pop();
      const n = c.age > 3 ? 5 : 3; g.tube([[-1.76, 1.86, .05], [-1.3, 1.8, .05], [-.8, 1.86, .05]], .004, C.stitch, { n: 10, rad: 4 }); for (let i = 0; i < n; i++) { const x = -1.66 + i * .17, y = 1.825 - .03 * Math.sin((x + 1.76) * 3.2), t = i === 1 && c.marks.has('taped_card'); g.on('z', x, y - .06, .056, t ? 8 : [2, -3, 1, 4, -2][i]); postcard(g, i); if (t) { g.line([[-.03, .05], [.005, .01], [-.012, -.01], [.02, -.05]], .005, C.ink, .005).line([[-.06, .025], [.05, -.02]], .022, C.tape, .007).line([[-.03, -.03], [.045, .035]], .018, C.tape, .008); } g.off(); g.box(.012, .035, .014, x, y - .02, .058, C.table, { r: .003 }); } }
    if (c.marks.has('taped_card') && !c.go2) { postcard(g.on('z', -1.0, 1.6, .004, 8), 1); g.line([[-.06, .025], [.05, -.02]], .022, C.tape, .007).off(); }
    if (c.go4) { g.on('z', -.3, 1.24, .004, -3).rect(-.09, -.11, .18, .22, '#e9e2d0', .001).line([[-.06, -.05], [.04, -.05], [.065, -.03], [.04, .0], [-.0, .02], [-.02, .07], [-.055, .07], [-.06, -.05]], .007, C.blue, .003).line([[-.03, .02], [.0, .035]], .005, C.blue, .003).off(); g.tack(-.295, 1.34, .012); } // Mum's first design
    if (c.low || c.stay23) { g.lathe([[0, 0], [.085, 0], [.115, .22], [.12, .22], [.12, .235], [.108, .235], [.1, .19], [0, .19]], -.56, 0, 2.78, '#8d9aa0', { seg: 16 }); g.tube([[-.67, .22, 2.78], [-.62, .3, 2.82], [-.5, .3, 2.82], [-.45, .22, 2.78]], .005, C.iron, { n: 10, rad: 4 }); g.push(-.56, .192, 2.78, 0, -90).disc(0, 0, .098, '#a9c0c8', .001).pop(); }
    if (c.stay4) for (const [x, y, k] of [[-1.05, 2.35, C.sage], [.0, 1.3, '#d8bfa0']]) g.on('z', x, y, .002).patch(0, 0, .22, .17, k, .001, -5).off();
    if (c.high) { g.box(.2, .025, .2, 1.68, 1.12, .32, C.wood); g.plate([[0, 0], [0, .1], [.12, .1], [.12, .085]], .02, 1.79, 1.02, .32, C.wood, { ry: 180 }); g.lathe([[0, 0], [.05, 0], [.055, .012], [.018, .03], [.026, .08], [.01, .12], [0, .12]], 1.67, 1.145, .32, C.dado); }
    // always there: Gramps's shoe bench tools on the wall, a broom, a basket, Dad's songbook
    g.tube([[-1.74, 0, .82], [-1.77, 1.15, .74]], .011, C.table); g.box(.05, .1, .2, -1.73, .02, .83, '#c9a46a', { r: .015 }); g.box(.055, .02, .19, -1.735, .11, .83, '#A8483C');
    g.lathe([[0, 0], [.1, 0], [.13, .12], [.135, .17], [.12, .17], [.09, .02], [0, .02]], -.36, 0, .24, '#b98f5f', { seg: 14 }); for (const [x, z, k] of [[-.4, .22, '#d9c08a'], [-.32, .27, '#A8566A'], [-.35, .19, C.sage]]) g.ball(.055, .05, .055, x, .15, z, k, { seg: 9 }); g.tube([[-.33, .2, .27], [-.28, .27, .3]], .005, C.brass);
    g.on('z', -.15, 1.94, .003, 2).rect(-.09, -.11, .18, .22, C.wood, .001).rect(-.075, -.095, .15, .19, '#dcd2bc', .003).disc(-.02, .02, .028, '#9a6a4c', .005).fill([[-.055, -.095], [.02, -.095], [.01, -.02], [-.045, -.02]], '#A8482E', .005).disc(.035, -.02, .024, '#8c5c44', .006).fill([[.005, -.095], [.07, -.095], [.06, -.05], [.012, -.05]], '#4F7A4C', .006).off(); // the wedding picture
  }, { id: null }],
  ['tablelamp', [1.67, 1.26, .32], c => `${c.high}`, (g, c) => { if (c.high) g.lathe([[.1, 0], [.1, .008], [.06, .12], [.055, .12]], 1.67, 1.25, .32, '#d9a05a', { seg: 14 }); }, { id: null, cast: false, mat: 'shade2' }],
  ['stain', 0, c => `${c.low || c.stay23}`, (g, c) => { if (c.low || c.stay23) g.push(-.5, 3.72, 1.6, 0, 0, 41.6).push(0, 0, 0, 0, 90).disc(0, 0, .16, '#8a6547', .004, { sq: 1.5 }).pop().pop(); }, { id: null, cast: false }],
  // ---- lasting marks drawn on the room
  ['marks', 0, c => `${c.prints}${JSON.stringify(c.drawing || 0).length}${[...c.marks]}${c.drawn}${c.stage}`, (g, c) => {
    if (c.prints) [[-.58, 2.5, 20], [-.42, 2.62, -8], [-.24, 2.54, 14], [-.06, 2.68, -20], [.12, 2.56, 6]].forEach(([x, z, r], i) => { g.push(x, .006, z, r, -90, 0, 1.5).disc(0, 0, .022, C.ink, .006, { sq: 1.1 }); for (let f = 0; f < 4; f++) g.line([[-.015 + f * .01, .018], [-.021 + f * .014, .045 - Math.abs(f - 1.5) * .004]], .009, C.ink, .006); g.line([[(i % 2 ? 1 : -1) * .018, 0], [(i % 2 ? 1 : -1) * .035, .016]], .009, C.ink, .006).pop(); });
    const has = m => c.marks.has(m); if (!(has('drawing') || has('drawing_bed') || has('drawing_frame') || has('drawing_painted'))) return;
    const bed = has('drawing_bed'), painted = has('drawing_painted'), framed = has('drawing_frame'), crayons = painted ? ['#dcc8ae', '#dccbb4'] : ['#A8483C', '#4C7FA6', '#5E7F56', '#7650A0'];
    const own = c.drawing && c.drawing.length ? [] : family; // the engine paints the player's own lines at z 1.2-2.4, y 0.55-1.15
    g.on('-x', 1.796, 0, 0); // local x = z of the room
    const X = u => 1.24 + u * 1.1, Y = v => (bed ? .73 : 1.15) - v * .58; if (painted) g.fill([[1.16, .5], [2.44, .52], [2.42, 1.2], [1.8, 1.24], [1.17, 1.2]], '#efe0c9', .002);
    own.forEach((s, i) => { let p = s.map(([u, v]) => [X(u), Y(v)]); if (p.length === 1) p = [p[0], [p[0][0] + .012, p[0][1]]]; g.line(p, painted ? .011 : .013, crayons[i % crayons.length], .004 + i * .0004); });
    if (framed) { const q = [[1.18, .5], [2.4, .5], [2.4, 1.22], [1.18, 1.22]]; for (let i = 0; i < 4; i++) g.line([q[i], q[(i + 1) % 4]], .05, '#f7eedd', .003); g.stitch([...q, q[0]], .006, C.dado); }
    g.off();
  }, { id: 'wall_right', cast: false }],
];
// What gets drawn when a mark asks for a drawing but no finger path was stored: the family, one line each.
const family = [];
[[.12, .62], [.32, .85], [.52, .45], [.7, .55], [.87, .28]].forEach(([x, h]) => { const y = 1 - h; family.push(Array.from({ length: 11 }, (_, i) => [x + Math.cos(i * .63) * .045, y + Math.sin(i * .63) * .085]), [[x - .03, 1], [x, .78 - h * .1], [x, y + .085]], [[x, .78 - h * .1], [x + .035, 1]], [[x - .07, y + .2], [x + .07, y + .18]]); });
let THREE_; // set by index.js: this file stays free of imports from three
export const useThree = T => { THREE_ = T; };
const ballGeo = () => new THREE_.SphereGeometry(1, 14, 10);
