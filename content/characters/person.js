// Person maker: many people from the five painted bodies. Pure strings and numbers, no DOM.
//   person({ base, skin, hair, style, top, bottom, extra, age })  ->  a figure like every other
// base   small (Mum) tall (Dad) round (Gramps) kid (Posy, 5 to 14) you (0 to 6)
// skin   0-7, light to deep        hair  0-6, see `hairs`        style  one of `styles` (you: one of `yourStyles`)
// top    garment name, { kind, c, c2, pat }, or a number: that number is looked up in outfits.js for `country`
// bottom garment name or { kind, c }     extra  name or list from `extras`     age  years (kid and you: draws the size)
// Also: country 'us' | 'it' | 'jp' (which wardrobe a number means), feet, face 0-7, wide 0.92-1.12,
//   twin (you: the second colour; give it another style), pale (low Health), cut (after the scissors), baby { skin, hair } (whom `baby` holds).
// Every figure also has the outfits `coat`, for adults `baby`, and for you at 5 and 6 `school` (first day).
// Nothing here ties skin to country, clothes, home or family: each is its own number.
import { S, O, fill, line, both, shade, mix, stitch, limb, pen, brush, measure, inkUnder, INK } from './draw.js';
import { makeFigure, makeFace } from './figure.js';
import { shoe } from './adults.js';
import { bundle, crawler } from './children.js';
import { outfits as wardrobe, YOURS, TWIN } from './outfits.js';

export const skins = ['#EDC8A8', '#E2B48E', '#D3A67C', '#BC8A60', '#A3714C', '#8C5C44', '#75493A', '#623D30'];
export const hairs = ['#2A2428', '#3F2B23', '#6B4430', '#A2552F', '#C6A06A', '#A9A29C', '#EDE6DA']; // black, dark brown, chestnut, red, fair, grey, white
export const styles = ['crop', 'side', 'fringe', 'bob', 'long', 'wavy', 'ponytail', 'bun', 'knot', 'plaits', 'curls', 'afro', 'locs', 'bald'];
export const yourStyles = ['curly', 'straight', 'wavy'];
export const tops = ['tee', 'shirt', 'jumper', 'cardigan', 'hoodie', 'tunic', 'vest'];
export const bottoms = ['trousers', 'skirt', 'shorts', 'dungarees'];
export const extras = ['glasses', 'moustache', 'beard', 'apron'];
export const bases = ['small', 'tall', 'round', 'kid', 'you'];

const CREAM = '#E6DCC8', BRASS = '#C9A24A', open = pen;
const lum = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11; };

// ---------------------------------------------------------------- Bodies: the measurements of the painted family
// prof = half widths [w, y] from the shoulder down; neck base at cy; mx = middle of the chest.
const ADULT = {
  small: { H: 158, u: 32, top: -158, x: 4, q: 1, mx: 1, cy: -124, nw: 6.6, prof: [[14.5, -119], [17, -108], [14, -94], [16.5, -79], [18.5, -66]], hem: -66, hand: 7.4, ar: [5.6, 4.6, 3.3], sh: 12.5, shy: -113, el: [15.5, -92], wr: [15.5, -72], hip: [7.5, -73], knee: [8.4, -40], ankle: [8.8, -10], lr: [9.2, 6.4, 5], foot: [20, 8], neck: [1.5, -124] },
  tall: { H: 190, u: 34, top: -190, x: 6, q: 1, mx: 1, cy: -153, nw: 8, prof: [[19, -147], [22.3, -135], [18, -112], [18.3, -95], [19, -82]], hem: -82, hand: 8.6, ar: [6.6, 5.4, 4.4], sh: 17, shy: -139, el: [20, -112], wr: [20, -85], hip: [8.5, -90], knee: [9.5, -49], ankle: [10.2, -11], lr: [9.8, 6.8, 5.4], foot: [27, 9.5], neck: [2, -153] },
  round: { H: 162, u: 36, top: -162, x: 4, q: 1.06, mx: 0.5, cy: -126, nw: 9, prof: [[18, -119], [23, -106], [28.5, -86], [30, -70], [28, -55]], hem: -55, hand: 8.4, ar: [7.6, 6.6, 5], sh: 17.2, shy: -110, el: [25.8, -90], wr: [28.2, -69], hip: [11, -62], knee: [11, -36], ankle: [11, -9.5], lr: [10.8, 8, 6.6], foot: [23, 9], neck: [1, -126] },
};
const KID = {
  5: { H: 108, u: 29.5, sw: 9.5, hem: -34, hw: 15.5, hipY: -38, hx: 6, knee: -24, ank: -8.5, lr: [6.6, 5.2, 4.6], ar: [4.9, 4, 3.4], el: [13.6, -56], wr: [15.6, -42], hand: 6, foot: [16, 7] },
  8: { H: 128, u: 31, sw: 10.5, hem: -48, hw: 13.4, hipY: -53, hx: 6, knee: -32, ank: -9, lr: [7, 5.3, 4.7], ar: [4.8, 3.9, 3.2], el: [15, -73], wr: [15.4, -56], hand: 6.4, foot: [18, 7.4] },
  11: { H: 145, u: 31.5, sw: 11, hem: -58, hw: 13.6, hipY: -62, hx: 6.2, knee: -37, ank: -9.5, lr: [7.2, 5.3, 4.7], ar: [4.8, 4, 3.3], el: [14.4, -87], wr: [15, -68], hand: 6.9, foot: [20, 7.8] },
  14: { H: 157, u: 32, sw: 13, hem: -64, hw: 14.4, hipY: -67.5, hx: 6.8, knee: -40.5, ank: -10, lr: [7.8, 5.7, 4.8], ar: [5.2, 4.3, 3.5], el: [16, -95], wr: [16.4, -73], hand: 7.3, foot: [22, 8.2] },
};
const YOU = {
  1: { H: 78, u: 27, sw: 9.5, hem: -24, hw: 15, hipY: -24, hx: 6.5, knee: -14.5, ank: -6.5, lr: [7.2, 5.6, 4.5], ar: [4.8, 4, 3.2], el: [15, -41], wr: [19, -32.5], hand: 5.2, foot: [11.5, 6.4] },
  3: { H: 94, u: 29, sw: 10, hem: -34, hw: 14.2, hipY: -36, hx: 6, knee: -21, ank: -7.5, lr: [7.2, 5.6, 4.9], ar: [5, 4.1, 3.4], el: [13.6, -50], wr: [15, -38], hand: 5.7, foot: [13.5, 6.4] },
  5: { H: 107, u: 30, sw: 10.5, hem: -39, hw: 13, hipY: -42, hx: 6, knee: -24.5, ank: -8, lr: [7.2, 5.6, 4.9], ar: [5, 4.1, 3.5], el: [13.4, -57.5], wr: [14.4, -43.5], hand: 6, foot: [15.5, 7] },
  6: { H: 117, u: 30.5, sw: 11, hem: -45, hw: 13, hipY: -48, hx: 6.2, knee: -27.5, ank: -8.5, lr: [7.4, 5.4, 4.6], ar: [5.1, 4.2, 3.6], el: [13.8, -64.5], wr: [14.6, -49], hand: 6.2, foot: [17, 7.6] },
};
const small = K => { // a child's row in the same shape as an adult's
  const top = -K.H + 2, chin = top + K.u, sy = chin + 4;
  return { H: K.H, u: K.u, top, x: 1.8, q: 1.07, mx: 1, cy: chin + 1, nw: 6, prof: [[K.sw, sy], [K.sw + 2, sy + 6], [K.hw * 0.92, (sy + K.hem) / 2 + 2], [K.hw, K.hem]], hem: K.hem, hand: K.hand, ar: K.ar, sh: K.sw - 0.5, shy: sy + 4.7, el: K.el, wr: K.wr, hip: [K.hx, K.hipY], knee: [K.hx + 0.3, K.knee], ankle: [K.hx + 0.6, K.ank], lr: K.lr, foot: K.foot, neck: [0.8, chin - 1], child: true };
};
function body(base, age, wide) {
  const near = T => T[Object.keys(T).map(Number).reduce((a, b) => Math.abs(b - age) <= Math.abs(a - age) ? b : a)];
  const b = { ...(ADULT[base] || small(near(base === 'kid' ? KID : YOU))) };
  b.prof = b.prof.map(([w, y], i) => [w * (i ? wide : 1 + (wide - 1) * 0.5), y]);
  b.sh *= 1 + (wide - 1) * 0.5; b.el = [b.el[0] * wide, b.el[1]]; b.wr = [b.wr[0] * wide, b.wr[1]];
  b.k = b.child ? 0.8 : base === 'small' ? 1 : 1.15;
  b.at = y => { const p = b.prof; if (y <= p[0][1]) return p[0][0]; for (let i = 1; i < p.length; i++) if (y <= p[i][1]) return p[i - 1][0] + (p[i][0] - p[i - 1][0]) * (y - p[i - 1][1]) / (p[i][1] - p[i - 1][1]); return p[p.length - 1][0]; };
  return b;
}

// ---------------------------------------------------------------- Clothes
// Outline of a garment on the body, down to `hem`; flare widens the hem, pad lets a coat stand off, dip is the neckline.
const trunk = (B, hem, { flare = 0, pad = 0, dip = 3 } = {}) => {
  const p = B.prof.filter(q => q[1] < hem - 5), w = B.at(hem) + pad + flare, m = B.mx;
  const L = p.map(([hw, y], i) => [m - hw - (i ? pad : pad * 0.6), y]), R = p.map(([hw, y], i) => [m + hw - 0.6 + (i ? pad : pad * 0.6), y]).reverse();
  return S([[m - B.nw, B.cy - 1, 1], ...L, [m - w, hem - 1.6], [m - w * 0.7, hem + 1], [m, hem + 2], [m + w * 0.7, hem + 1], [m + w, hem - 1.6], ...R, [m + B.nw + 0.6, B.cy - 1, 1], [m + B.nw * 0.55, B.cy + dip * 0.8], [m, B.cy + dip], [m - B.nw * 0.55, B.cy + dip * 0.8]]);
};
const neckArt = (B, skin) => { const d = S([[B.mx - B.nw + 0.6, B.cy - 6], [B.mx - B.nw + 0.2, B.cy + 1], [B.mx, B.cy + 9 * B.k], [B.mx + B.nw, B.cy + 1], [B.mx + B.nw - 0.4, B.cy - 6]]); return { d, art: fill(d, shade(skin, 0.95)) }; };
const button = (x, y, c = CREAM, r = 1.2) => both(O(x, y, r), c, 0.45);
const ribs = (B, y, h, w) => { let s = ''; const n = Math.round(w / 2.2); for (let i = -n; i <= n; i++) s += open([[B.mx + i / n * w * 0.9, y - h], [B.mx + i / n * w * 0.92, y + 0.4 + 1.2 * (1 - (i / n) ** 2)]], 0.5); return s; };
const arc = (B, y, w, sag = 2) => [[B.mx - w, y], [B.mx, y + sag], [B.mx + w, y]];
const necks = (B, dy, w, c) => open([[B.mx - B.nw - 0.2, B.cy - 0.6], [B.mx - B.nw * 0.55, B.cy + dy * 0.8], [B.mx, B.cy + dy], [B.mx + B.nw * 0.55, B.cy + dy * 0.8], [B.mx + B.nw + 0.8, B.cy - 0.6]], w, c);
function pattern(B, t, hem, k) {
  if (!t.pat) return '';
  const c2 = t.c2 || mix(t.c, '#F1E2C6', 0.45), y0 = B.prof[0][1] + 9 * k; let s = '';
  if (t.pat === 'stripes') for (let y = y0; y < hem - 5 * k; y += 7.5 * k) s += line(S(arc(B, y, B.at(y) - 1.4, 1.6), false), 2.5 * k, c2);
  if (t.pat === 'band') for (const [d, w] of [[0, 4.6], [5.6, 1.3]]) s += line(S(arc(B, y0 + 3 * k + d * k, B.at(y0) - 1.2, 1.8), false), w * k, c2);
  if (t.pat === 'dots') { let r = 0; for (let y = y0; y < hem - 5; y += 7 * k, r++) for (let x = -B.at(y) + 5 + (r % 2) * 3.6 * k; x < B.at(y) - 4; x += 7.4 * k) s += fill(O(B.mx + x, y, 0.95 * k + 0.25), c2); }
  if (t.pat === 'check') { for (let y = y0; y < hem - 4; y += 9 * k) s += line(S(arc(B, y, B.at(y) - 1.2, 1.4), false), 1.5, c2); for (const f of [-0.75, -0.38, 0.38, 0.75]) s += line(S([[B.mx + f * B.at(y0), y0 - 4 * k], [B.mx + f * B.at((y0 + hem) / 2), (y0 + hem) / 2], [B.mx + f * B.at(hem), hem - 1]], false), 1.3, c2); }
  if (t.pat === 'sun') { const y = y0 + 9 * k, x = B.mx + 0.6, e = 4 * k; s += fill(O(x, y, e), c2); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, c = Math.cos(a), d = Math.sin(a); s += line(S([[x + c * e * 1.4, y + d * e * 1.4], [x + c * e * 1.95, y + d * e * 1.95]], false), 1.1, c2); } }
  return s;
}
const collar = (B, c, k, more = 1) => [-1, 1].map(s => { const x = B.mx + s * (B.nw + 0.3), y = B.cy; return both(S([[x, y - 4 * k, 1], [x + s * 3.6 * k, y + 1.4 * k], [x - s * 1.4 * k, y + 8.4 * k * more, 1], [B.mx, y + 4.6 * k, 1]]), c, 0.6); }).join('');
const folds = (B, hem) => { const y = (B.prof[1][1] + hem) / 2, a = B.at(y), b = B.at(hem - 6); return open([[B.mx - a * 0.98, y - 4], [B.mx - a * 0.62, y - 0.5]], 0.55) + open([[B.mx + a * 0.94, y + 1], [B.mx + a * 0.6, y + 4]], 0.55) + open([[B.mx + b * 0.5, hem - 1], [B.mx + b * 0.42, hem - 8 * B.k]], 0.5); };
const wash = (B, c, hem) => { const y = B.prof[1][1], h = hem - 6; return brush([[y + 4, B.mx - B.at(y) + 3, B.mx - B.at(y) * 0.35], [h, B.mx - B.at(h) + 2, B.mx + B.at(h) - 3]], c); };

const TOPS = {
  tee(B, t, skin) { const h = B.hem, k = B.k, d = trunk(B, h, { dip: 4.4 * k }), n = neckArt(B, skin);
    return { short: 0.72, make: () => ({ sil: [d, n.d], art: n.art + fill(d, t.c) + wash(B, t.c, h) + pattern(B, t, h, k) + necks(B, 5.4 * k, 1.7 * k, shade(t.c, 1.3)) + necks(B, 4.4 * k, 0.6) + open(arc(B, h - 2.6, B.at(h) * 0.96), 0.5) + folds(B, h) }) }; },
  shirt(B, t, skin) { const h = B.hem + 2, k = B.k, d = trunk(B, h, { dip: 6 * k }), n = neckArt(B, skin), c = t.c, y0 = B.cy + 9 * k;
    return { end: t.roll ? 0.4 : 0.94, make: () => ({ sil: [d, n.d], art: n.art + fill(d, c) + wash(B, c, h) + pattern(B, t, h, k) + open([[B.mx - 1.6, y0 - 2], [B.mx - 1.2, h + 1.6]], 0.55) + open([[B.mx + 2, y0 - 2], [B.mx + 2.4, h + 1.4]], 0.55)
      + [0.06, 0.32, 0.58, 0.84].map(f => button(B.mx + 0.4, y0 + (h - y0) * f, lum(c) > 170 ? '#A08C74' : CREAM, 1.05 * k + 0.1)).join('') + both(S([[B.mx + 5 * k, y0 + 3 * k, 1], [B.mx + 11.4 * k, y0 + 2.4 * k, 1], [B.mx + 11.2 * k, y0 + 9 * k], [B.mx + 5.2 * k, y0 + 9.6 * k]]), shade(c, 0.4), 0.55) + collar(B, c, k) + folds(B, h) }) }; },
  jumper(B, t, skin) { const h = B.hem, k = B.k, d = trunk(B, h, { flare: 0.6, dip: 3 * k }), n = neckArt(B, skin), roll = t.roll ? S([[B.mx - B.nw - 0.8, B.cy - 4.4 * k], [B.mx - B.nw - 1.6, B.cy + 1.4 * k], [B.mx, B.cy + 5 * k], [B.mx + B.nw + 2, B.cy + 1.4 * k], [B.mx + B.nw + 1.2, B.cy - 4.4 * k], [B.mx, B.cy - 1.6]]) : null;
    return { end: 0.94, make: () => ({ sil: [d, n.d, ...(roll ? [roll] : [])], art: n.art + fill(d, t.c) + wash(B, t.c, h) + pattern(B, t, h, k) + (roll ? both(roll, t.c, 0.6) + open(arc(B, B.cy + 0.4, B.nw, 2.6), 0.5) : necks(B, 4.4 * k, 2.6 * k, shade(t.c, 1.2)) + necks(B, 5.9 * k, 0.55) + necks(B, 3 * k, 0.55))
      + open(arc(B, h - 5 * k, B.at(h) * 0.98), 0.6) + ribs(B, h, 3.6 * k, B.at(h)) + folds(B, h - 4) }) }; },
  cardigan(B, t, skin) { const h = B.hem, k = B.k, c = t.c, u = t.c2 || CREAM, D = shade(c, 1.2), m = B.mx, vy = B.cy + 25 * k, d = trunk(B, h, { dip: 4 * k }), n = neckArt(B, skin);
    const v = S([[m - B.nw - 0.4, B.cy - 0.5, 1], [m - B.nw * 0.72, B.cy + 11 * k], [m + 1, vy, 1], [m + B.nw * 0.84, B.cy + 11 * k], [m + B.nw + 1, B.cy - 0.5, 1], [m, B.cy + 5 * k]]);
    return { end: 0.94, make: () => ({ sil: [d, n.d], art: n.art + fill(d, c) + wash(B, c, h) + pattern(B, t, h, k) + both(v, u, 0.55) + necks(B, 5 * k, 0.6) + open([[m - B.nw - 0.8, B.cy - 0.6], [m - B.nw * 0.8, B.cy + 11 * k], [m + 1, vy], [m + 1.6, (vy + h) / 2], [m + 1.2, h + 1.4]], 3.1 * k, D) + open([[m + B.nw + 1.4, B.cy - 0.6], [m + B.nw * 0.95, B.cy + 11 * k], [m + 1.2, vy]], 3.1 * k, D) + open([[m + 2.8 * k, vy], [m + 3.4 * k, (vy + h) / 2], [m + 3 * k, h + 1.2]], 0.55)
      + [0.16, 0.48, 0.8].map(f => button(m + 1.4, vy + (h - vy) * f, BRASS, 1.15 * k + 0.1)).join('') + open(arc(B, h - 4.4 * k, B.at(h) * 0.98), 0.55) + [-1, 1].map(s => both(S([[m + s * 5.5 * k, h - 17 * k, 1], [m + s * 13.4 * k, h - 17.6 * k, 1], [m + s * 13.4 * k, h - 8.6 * k], [m + s * 5.7 * k, h - 8 * k]]), mix(c, D, 0.4), 0.55)).join('') + folds(B, h - 12) }) }; },
  hoodie(B, t, skin) { const h = B.hem, k = B.k, c = t.c, m = B.mx, d = trunk(B, h, { flare: 0.8, pad: 0.8, dip: 5 * k }), n = neckArt(B, skin);
    const hood = S([[m - B.nw + 1, B.cy - 4.5 * k], [m - B.nw - 5 * k, B.cy - 2 * k], [m - B.nw - 5 * k, B.cy + 4.4 * k], [m, B.cy + 11 * k], [m + B.nw + 5.4 * k, B.cy + 4 * k], [m + B.nw + 5 * k, B.cy - 2.4 * k], [m + B.nw - 0.6, B.cy - 4.5 * k], [m + B.nw * 0.6, B.cy + 2.4 * k], [m, B.cy + 5 * k, 1], [m - B.nw * 0.6, B.cy + 2.4 * k]]);
    const y = h - 5.6 * k, a = B.at(h), pouch = S([[m - a * 0.42, y - 13 * k, 1], [m + a * 0.44, y - 13 * k, 1], [m + a * 0.68, y - 4 * k], [m + a * 0.66, y, 1], [m - a * 0.64, y, 1], [m - a * 0.66, y - 4 * k]]);
    return { end: 0.93, pad: 0.5, make: () => ({ sil: [d, n.d, hood], art: n.art + fill(d, c) + wash(B, c, h) + pattern(B, t, h, k) + both(pouch, shade(c, 0.35), 0.6) + open(arc(B, h - 4.4 * k, a), 0.6) + ribs(B, h, 3 * k, a) + both(hood, mix(c, shade(c), 0.5), 0.65) + open([[m - 2.6 * k, B.cy + 9 * k], [m - 3.2 * k, B.cy + 19 * k]], 0.95, '#F1E2C6') + open([[m + 3 * k, B.cy + 9 * k], [m + 3.4 * k, B.cy + 17 * k]], 0.95, '#F1E2C6') + folds(B, h - 16 * k) }) }; },
  tunic(B, t, skin) { const h = B.hem + 11 * B.k, k = B.k, c = t.c, m = B.mx, d = trunk(B, h, { flare: 3 * k, dip: 5 * k }), n = neckArt(B, skin), slit = S([[m - 2.6 * k, B.cy + 4.6 * k, 1], [m + 0.6, B.cy + 15 * k, 1], [m + 3.4 * k, B.cy + 4.6 * k, 1]]);
    return { end: 0.62, cuff: 1.3, make: () => ({ sil: [d, n.d], art: n.art + fill(d, c) + wash(B, c, h) + pattern(B, { ...t, c2: t.c2 }, h, k) + both(slit, shade(skin, 0.7), 0.6) + necks(B, 5.4 * k, 2 * k, t.c2 || shade(c, 1.4)) + necks(B, 6.4 * k, 0.5) + open(arc(B, h - 3, B.at(h) + 1.4 * k), 1.4, t.c2 || shade(c, 1.4)) + [-0.62, -0.2, 0.3, 0.7].map((f, i) => open([[m + f * B.at(h), h], [m + f * B.at(h) * 0.86, h - (10 + i % 2 * 4) * k]], 0.55)).join('') + folds(B, h - 14) }) }; },
  vest(B, t, skin) { const h = B.hem, k = B.k, c = t.c, u = t.c2 || CREAM, m = B.mx, d = trunk(B, h, { dip: 5 * k }), n = neckArt(B, skin), vy = B.cy + 19 * k, v = S([[m - B.nw - 0.2, B.cy - 1, 1], [m + 0.8, vy, 1], [m + B.nw + 0.8, B.cy - 1, 1], [m, B.cy + 5 * k]]);
    return { end: 0.94, sleeve: u, make: () => ({ sil: [d, n.d], art: n.art + fill(d, c) + wash(B, c, h) + pattern(B, t, h, k) + both(v, u, 0.5) + open([[m - B.nw - 1.6, B.cy - 0.5], [m + 0.8, vy + 1.4], [m + B.nw + 2, B.cy - 0.5]], 2.2 * k, shade(c, 1.3)) + collar(B, u, k * 0.95) + open(arc(B, h - 5 * k, B.at(h) * 0.98), 0.6) + ribs(B, h, 3.6 * k, B.at(h)) + folds(B, h - 4) }) }; },
};
const COATS = {
  puffer(B, t, skin) { const h = B.hem + 7 * B.k, k = B.k, c = t.c, m = B.mx, d = trunk(B, h, { pad: 2.4 * k, dip: 1 }), n = neckArt(B, skin), ys = [0.3, 0.53, 0.76].map(f => B.cy + (h - B.cy) * f);
    const col = S([[m - B.nw - 1.4, B.cy - 4.6 * k], [m - B.nw - 3 * k, B.cy + 2 * k], [m, B.cy + 7 * k], [m + B.nw + 3.4 * k, B.cy + 2 * k], [m + B.nw + 1.6, B.cy - 4.6 * k], [m, B.cy - 1]]);
    return { pad: 1.5, end: 0.95, foreArt: (i, a) => a ? open([a.pt(0.42, 0.98), a.pt(0.5, 0), a.pt(0.42, -0.98)], 0.6) : '', make: () => ({ sil: [d, n.d, col], art: n.art + fill(d, c) + wash(B, c, h) + ys.map(y => open(arc(B, y, B.at(y) + 1.6 * k, 2.6), 0.7) + open(arc(B, y - 1.6, (B.at(y) + 1) * 0.5, 1), 0.45)).join('') + open([[m + 1, B.cy + 6 * k], [m + 1.6, (B.cy + h) / 2], [m + 1.2, h + 1.6]], 2, shade(c, 1.8)) + open([[m + 1, B.cy + 6 * k], [m + 1.6, (B.cy + h) / 2], [m + 1.2, h + 1.6]], 0.7) + both(col, shade(c, 0.7), 0.7) + open(arc(B, B.cy + 0.6, B.nw + 1, 3.4), 0.5) }) }; },
  wool(B, t, skin) { const h = B.hip[1] + (B.knee[1] - B.hip[1]) * 0.6, k = B.k, c = t.c, D = shade(c, 0.9), m = B.mx, d = trunk(B, h, { pad: 1.5 * k, flare: 1.6 * k, dip: 6 * k }), n = neckArt(B, skin), vy = B.cy + 23 * k;
    const lap = s => S([[m + s * (B.nw + 0.4), B.cy - 3.4 * k, 1], [m + s * (B.nw + 5 * k), B.cy + 5 * k], [m + s * 6.4 * k, B.cy + 14 * k, 1], [m + 1.4, vy, 1], [m + s * 2, B.cy + 9 * k]]);
    return { pad: 1, end: 0.95, make: () => ({ sil: [d, n.d], art: n.art + fill(d, c) + wash(B, c, h) + both(S([[m - B.nw, B.cy, 1], [m + 1.4, vy, 1], [m + B.nw + 0.6, B.cy, 1], [m, B.cy + 4 * k]]), t.c2 || '#8D9AA0', 0.55) + open([[m - 3, B.cy + 6 * k], [m + 1, vy - 4]], 0.5) + both(lap(-1), D, 0.6) + both(lap(1), D, 0.6) + open([[m + 1.4, vy], [m + 2.4, (vy + h) / 2], [m + 1.8, h + 1.6]], 0.8) + [0.12, 0.36, 0.6].map(f => button(m - 2.6 * k, vy + (h - vy) * f, '#3E3230', 1.5 * k)).join('')
      + [-1, 1].map(s => both(S([[m + s * 6.6 * k, B.hem - 3 * k, 1], [m + s * 14 * k, B.hem - 4.4 * k, 1], [m + s * 14.2 * k, B.hem - 0.4 * k, 1], [m + s * 6.6 * k, B.hem + 1 * k, 1]]), D, 0.55)).join('') + open([[m - B.at(h) * 0.6, h], [m - B.at(h) * 0.52, h - 9 * k]], 0.55) + open([[m + B.at(h) * 0.62, h], [m + B.at(h) * 0.55, h - 8 * k]], 0.55) + folds(B, B.hem - 8) }) }; },
  rain(B, t, skin) { const h = B.hip[1] + (B.knee[1] - B.hip[1]) * 0.38, k = B.k, c = t.c, m = B.mx, T = TOPS.hoodie({ ...B, hem: h }, { c }, skin), d = trunk(B, h, { pad: 1.6 * k, flare: 2.4 * k, dip: 5 * k });
    const hood = S([[m - B.nw + 1, B.cy - 4.5 * k], [m - B.nw - 5 * k, B.cy - 2 * k], [m - B.nw - 4.6 * k, B.cy + 4.4 * k], [m, B.cy + 9.4 * k], [m + B.nw + 5 * k, B.cy + 4 * k], [m + B.nw + 5 * k, B.cy - 2.4 * k], [m + B.nw - 0.6, B.cy - 4.5 * k], [m, B.cy + 3 * k, 1]]), n = neckArt(B, skin);
    return { pad: 1, end: T.end, make: () => ({ sil: [d, n.d, hood], art: n.art + fill(d, c) + wash(B, c, h) + open([[m + 3.4 * k, B.cy + 9 * k], [m + 4.4 * k, (B.cy + h) / 2], [m + 3.8 * k, h + 1.4]], 0.8) + [0.24, 0.45, 0.66, 0.87].map(f => button(m + 0.6 * k, B.cy + (h - B.cy) * f, CREAM, 1.35 * k)).join('') + [-1, 1].map(s => both(S([[m + s * 6 * k, h - 17 * k, 1], [m + s * 13.6 * k, h - 17.6 * k, 1], [m + s * 13.8 * k, h - 13.4 * k, 1], [m + s * 6 * k, h - 12.6 * k, 1]]), shade(c, 0.8), 0.55)).join('') + open(arc(B, h - 2.6, B.at(h) + 2.4 * k), 0.5) + both(hood, shade(c, 0.6), 0.65) + folds(B, h - 18 * k) }) }; },
};
// First-day clothes for you: garment over the shoulders plus a bag bigger than your back.
const FIRST = {
  backpack: (B, t, skin) => TOPS[t.top.kind](B, t.top, skin),
  smock(B, t, skin) { const h = B.hem + 9, k = B.k, c = t.c, m = B.mx, d = trunk(B, h, { flare: 2.6, pad: 0.6, dip: 5 * k }), n = neckArt(B, skin), white = '#F1EADC', pan = s => S([[m + s * (B.nw + 0.2), B.cy - 2.4, 1], [m + s * (B.nw + 4.2), B.cy + 3], [m + s * 6, B.cy + 8.6], [m + s * 0.5, B.cy + 5.6, 1]]);
    return { end: 0.92, make: () => ({ sil: [d, n.d], art: n.art + fill(d, c) + wash(B, c, h) + open([[m + 1, B.cy + 8], [m + 1.4, h + 1]], 0.65) + [0.32, 0.55, 0.78].map(f => button(m - 1.6, B.cy + (h - B.cy) * f, white, 1.2)).join('') + stitch([[m + 5, B.cy + 14.6], [m + 9.6, B.cy + 14.2]], '#F1E2C6', 1) + both(S([[m - 11, h - 14, 1], [m - 4, h - 13.6, 1], [m - 4.2, h - 6.6], [m - 10.8, h - 7]]), shade(c, 0.6), 0.55) + both(S([[m + 5, h - 13.6, 1], [m + 12, h - 14, 1], [m + 11.8, h - 7], [m + 5.2, h - 6.6]]), shade(c, 0.6), 0.55) + both(pan(-1), white, 0.6) + both(pan(1), white, 0.6) + folds(B, h - 8) }) }; },
  smart(B, t, skin) { const h = B.hem + 1, k = B.k, c = t.c, D = shade(c, 0.8), m = B.mx, d = trunk(B, h, { flare: 0.8, dip: 5 * k }), n = neckArt(B, skin), w = '#F1EADC', vy = B.cy + 15;
    return { end: 0.9, make: () => ({ sil: [d, n.d], art: n.art + fill(d, c) + wash(B, c, h) + both(S([[m - B.nw, B.cy, 1], [m + 0.6, vy, 1], [m + B.nw + 0.6, B.cy, 1], [m, B.cy + 3]]), w, 0.5) + collar(B, w, k * 0.9) + [-1, 1].map(s => both(S([[m + s * (B.nw + 1), B.cy + 0.6, 1], [m + s * (B.nw + 1.6), B.cy + 6], [m + 0.6, vy, 1], [m + s * 3.4, B.cy + 7]]), D, 0.5)).join('') + open([[m + 0.6, vy], [m + 1, h + 1.6]], 0.7) + button(m - 1.4, vy + 4, BRASS, 1.1) + button(m - 1.4, vy + 11, BRASS, 1.1) + folds(B, h) }) }; },
};
const straps = (B, c) => [-1, 1].map(s => { const a = [[B.mx + s * (B.nw + 1.8), B.cy + 1.8], [B.mx + s * (B.nw + 2.8), B.shy + 6], [B.mx + s * (B.at(B.shy + 15) - 1), B.shy + 15]]; return open(a, 3.7) + open(a, 2.5, c); }).join('');
const satchel = (B, c, cover) => ({ id: 'bag', parent: 'body', pivot: [B.mx, B.shy], z: 2.6, make: () => {
  const m = B.mx - 1.5, w = B.at(B.shy) + 7.4, y0 = B.shy - 5, y1 = B.hem - 1, d = S([[m - w + 3, y0], [m - w, y0 + 6], [m - w - 0.6, y1 - 5], [m - w + 4, y1], [m + w - 4, y1], [m + w + 0.6, y1 - 5], [m + w, y0 + 6], [m + w - 3, y0], [m, y0 - 3]]);
  const flap = S([[m - w + 3, y0], [m - w - 0.2, y0 + 6], [m - w - 0.4, (y0 + y1) / 2 + 3, 1], [m + w + 0.4, (y0 + y1) / 2 + 3, 1], [m + w + 0.2, y0 + 6], [m + w - 3, y0], [m, y0 - 3]]);
  return { sil: [d], art: fill(d, c) + both(flap, cover || mix(c, '#F1E2C6', 0.15), 0.6) + stitch([[m - w + 1.4, y1 - 6], [m, y1 - 3.4], [m + w - 1.4, y1 - 6]]) };
} });

const skirtThigh = (B, c) => (i, a, b, w) => { const col = i ? shade(c, 0.14) : c, l = limb(a, b, B.lr[0] + 0.6, B.lr[0] + (B.child ? 3 : 3.6)), e = 0.88, s = i ? 1 : -1;
  const d = S([[a[0] - B.lr[0], a[1] - 2], [a[0], a[1] - B.lr[0] * 0.9], [a[0] + B.lr[0], a[1] - 2], l.pt(0.45, -1), [...l.pt(e, -1.04), 1], l.pt(e + 0.05, 0), [...l.pt(e, 1.04), 1], l.pt(0.45, 1)]);
  return { halo: null, sil: [d], art: fill(d, col) + brush([[a[1] + (b[1] - a[1]) * (B.child ? 0.5 : 0.7), b[0] - 6, b[0] + 5]], c) + open([l.pt(0.96 * e, 0.15 * s), l.pt(0.5, 0.1 * s)], w * 0.85) + open([l.pt(0.9 * e, -0.55 * s), l.pt(0.62, -0.4 * s)], w * 0.7) + open([l.pt(e - 0.07, 0.98), l.pt(e - 0.03, 0), l.pt(e - 0.07, -0.98)], w * 0.7) }; };
const shortsThigh = (B, c, skin) => (i, a, b, w) => { const col = i ? shade(c, 0.35) : c, sk = i ? shade(skin, 0.35) : skin, l = limb(a, b, B.lr[0], B.lr[1]), e = 0.8;
  const d = S([[a[0] - B.lr[0], a[1]], [a[0], a[1] - B.lr[0]], [a[0] + B.lr[0], a[1]], [...l.pt(e, -1.3), 1], l.pt(e + 0.06, 0), [...l.pt(e, 1.3), 1]]);
  return { halo: [a, b, B.lr[0], B.lr[1], sk], sil: [l.d, d], art: fill(l.d, sk) + fill(d, col) + line(S([l.pt(e, 1.3), l.pt(e + 0.06, 0), l.pt(e, -1.3)], false), w * 1.1) + open([l.pt(e - 0.1, 1.25), l.pt(e - 0.05, 0), l.pt(e - 0.1, -1.25)], w * 0.7) }; };
const bibArt = (B, c) => { const k = B.k, m = B.mx, y = B.cy + 13 * k, a = Math.min(B.at(B.hem), B.hip[0] + B.lr[0] + 0.4), D = shade(c, 0.7), d = S([[m - 8.6 * k, y, 1], [m + 0.6, y + 1], [m + 9.6 * k, y, 1], [m + 10.4 * k, y + 10 * k], [m + a + 0.4, y + 17 * k], [m + a + 0.6, B.hem - 1], [m, B.hem + 2.4], [m - a - 0.6, B.hem - 1], [m - a - 0.4, y + 17 * k], [m - 9.6 * k, y + 10 * k]]);
  const st = [-1, 1].map(s => [[m + s * 7.4 * k, y + 1], [m + s * (B.nw + 1.8), B.cy + 1]]).map(q => open(q, 3.3 * k + 0.4) + open(q, 2.2 * k + 0.2, c)).join('');
  return { d, art: st + both(d, c) + line(S([[m - a + 1.8, B.hem + 0.4], [m, B.hem + 2.6], [m + a - 2.2, B.hem + 0.4]], false), 3.4, c) + brush([[B.hem - 5, m - a + 3, m + a - 3]], c) + button(m - 6.8 * k, y + 2.6 * k, BRASS, 1.2) + button(m + 7.8 * k, y + 2.6 * k, BRASS, 1.2) + both(S([[m - 5 * k, y + 6 * k, 1], [m + 6.4 * k, y + 6 * k, 1], [m + 6 * k, y + 14 * k], [m - 4.6 * k, y + 14 * k]]), D, 0.55) + stitch([[m - 4 * k, y + 8 * k], [m + 5.6 * k, y + 8 * k]]) + open([[m + 0.6, B.hem - 9 * k], [m + 0.8, B.hem + 2]], 0.55) }; };
const apronArt = (B, c) => { const k = B.k, m = B.mx + 0.4, y = B.cy + 14 * k, wy = B.cy + 31 * k, h = B.hem + 13 * k, D = shade(c, 1.1), a = B.at(wy) * 0.94, b = B.at(B.hem) * 0.98; const d = S([[m - 9.4 * k, y, 1], [m, y + 1.6], [m + 9.8 * k, y, 1], [m + 10.8 * k, y + 9 * k], [m + a, wy], [m + b, h - 3], [m + b * 0.75, h], [m, h + 1.2], [m - b * 0.75, h], [m - b, h - 3], [m - a, wy], [m - 10.4 * k, y + 9 * k]]);
  return { d, art: open([[m - 8.8 * k, y], [m - B.nw - 0.6, B.cy + 0.6]], 2, c) + open([[m + 9.2 * k, y], [m + B.nw + 1.4, B.cy + 0.6]], 2, c) + both(d, c) + brush([[y + 7 * k, m - 7 * k, m + 8 * k], [h - 6, m - b + 4, m + b - 4]], c) + open([[m - a, wy], [m, wy + 2.4], [m + a, wy]], 1.7, D) + open([[m - a, wy - 1], [m, wy + 1.4], [m + a, wy - 1]], 0.55) + both(S([[m - 10 * k, wy + 9 * k, 1], [m + 10.6 * k, wy + 9 * k, 1], [m + 10 * k, wy + 21 * k], [m - 9.4 * k, wy + 21 * k]]), mix(c, D, 0.4), 0.55) + open([[m + 0.4, wy + 9 * k], [m + 0.6, wy + 21 * k]], 0.55) + stitch([[m - 9 * k, wy + 11 * k], [m + 9.6 * k, wy + 11 * k]]) + open([[m - b * 0.7, h - 2], [m - b * 0.64, h - 11 * k]], 0.55) + open([[m + b * 0.7, h - 2], [m + b * 0.64, h - 10 * k]], 0.55) }; };

// Feet. Indoors people wear what that home wears: see outfits.js.
const FEET = {
  shoes: (L, h, c) => shoe(L, h, c),
  trainers: (L, h, c) => shoe(L, h, c, (x, l, H) => open([[x - 0.36 * l, -H * 0.1], [x + 0.1 * l, -H * 0.08], [x + 0.6 * l, -H * 0.1]], H * 0.2, '#F1E2C6') + open([[x - 0.38 * l, -H * 0.25], [x + 0.1 * l, -H * 0.22], [x + 0.64 * l, -H * 0.25]], 0.55) + [0.12, 0.24].map(t => open([[x + t * l - 1, -H * (1 - t * 0.9)], [x + t * l + 1.2, -H * (0.76 - t * 0.9)]], 0.75, '#F1E2C6')).join('')),
  boots: (L, h, c) => (x, i) => { const col = i ? shade(c, 0.4) : c, H = h * 1.75, d = S([[x - 0.33 * L, -H, 1], [x - 0.36 * L, -h * 0.5], [x - 0.36 * L, 0, 1], [x + 0.6 * L, 0, 1], [x + 0.66 * L, -h * 0.4], [x + 0.44 * L, -h * 0.8], [x + 0.28 * L, -h * 1.05], [x + 0.29 * L, -H, 1]]); return { over: true, sil: [d], art: both(d, col, 0.6) + open([[x - 0.36 * L, -h * 0.2], [x + 0.1 * L, -h * 0.17], [x + 0.64 * L, -h * 0.2]], 0.7) + open([[x - 0.32 * L, -H + 2], [x, -H + 2.8], [x + 0.28 * L, -H + 2]], 0.55) }; },
  socks: (L, h, c) => (x, i) => { const col = i ? shade(c, 0.35) : c, d = S([[x - 0.34 * L, -h * 0.95], [x - 0.36 * L, -h * 0.1], [x + 0.1 * L, 0], [x + 0.52 * L, -h * 0.05], [x + 0.6 * L, -h * 0.45], [x + 0.3 * L, -h * 0.8], [x + 0.16 * L, -h * 1.02]]); return { sil: [d], art: fill(d, col) + fill(S([[x + 0.4 * L, -h * 0.72], [x + 0.6 * L, -h * 0.45], [x + 0.5 * L, -h * 0.04], [x + 0.4 * L, -h * 0.02]]), shade(col, 1.2)) + open([[x + 0.4 * L, -h * 0.7], [x + 0.43 * L, -h * 0.35], [x + 0.39 * L, -h * 0.05]], 0.5) + open([[x + 0.02 * L, -h * 0.98], [x + 0.14 * L, -h * 0.72]], 0.5) }; },
  slippers: (L, h, c) => (x, i) => { const s = FEET.socks(L, h, '#D9CDB8')(x, i), col = i ? shade(c, 0.4) : c, d = S([[x - 0.4 * L, -h * 0.16, 1], [x - 0.02 * L, -h * 0.24], [x + 0.06 * L, -h * 0.96, 1], [x + 0.42 * L, -h * 0.78], [x + 0.66 * L, -h * 0.4], [x + 0.62 * L, 0, 1], [x - 0.4 * L, 0, 1]]); return { sil: [...s.sil, d], art: s.art + both(d, col, 0.6) + open([[x + 0.12 * L, -h * 0.8], [x + 0.2 * L, -h * 0.5]], 0.5) }; },
  bare: (L, h, c) => (x, i) => { const s = FEET.socks(L, h, c)(x, i); return { sil: s.sil, art: fill(s.sil[0], i ? shade(c, 0.35) : c) + [0.42, 0.52].map(t => open([[x + t * L, -h * 0.55], [x + (t + 0.04) * L, -h * 0.34]], 0.5)).join('') }; },
};

// ---------------------------------------------------------------- Hair. Points are [across, down] in head heights from the crown.
const IN = { // hairline from the back of the head to the front
  short: [[-0.34, 0.6, 1], [-0.3, 0.37], [-0.14, 0.22], [0.1, 0.2], [0.26, 0.23]],
  swept: [[-0.33, 0.58, 1], [-0.3, 0.36], [-0.2, 0.2], [-0.12, 0.13, 1], [0.04, 0.27], [0.24, 0.31]],
  middle: [[-0.33, 0.62, 1], [-0.31, 0.42], [-0.18, 0.26], [0.09, 0.12, 1], [0.27, 0.24]],
  fringe: [[-0.35, 0.68, 1], [-0.32, 0.4, 1], [-0.12, 0.385], [0.12, 0.38], [0.36, 0.41, 1]],
  back: [[-0.35, 0.56, 1], [-0.27, 0.32], [-0.1, 0.17], [0.12, 0.14], [0.29, 0.22]],
};
const loop = (n, cx, cy, rx, ry, r, a0 = 0, a1 = 360) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (a1 - a0 === 360 ? n : n - 1)) * Math.PI / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r * (1 + 0.12 * Math.sin(i * 2.4))]; });
const STYLES = {
  crop: { out: [[0.37, 0.4, 1], [0.39, 0.2], [0.28, 0.02], [0.1, -0.055], [-0.1, -0.05], [-0.28, 0], [-0.41, 0.16], [-0.44, 0.36], [-0.42, 0.58, 1]], in: IN.short, ink: [[-0.32, 0.16, -0.2, 0.1], [-0.16, 0.06, -0.04, 0.04], [0.04, 0.03, 0.15, 0.06], [-0.38, 0.34, -0.34, 0.24]] },
  side: { out: [[0.39, 0.45, 1], [0.45, 0.22], [0.32, -0.02], [0.08, -0.12], [-0.2, -0.05], [-0.4, 0.13], [-0.45, 0.36], [-0.42, 0.6, 1]], in: IN.swept, ink: [[-0.12, 0.12, 0.06, 0.02], [-0.06, 0.18, 0.2, 0.12], [0.1, 0.25, 0.34, 0.24], [-0.34, 0.2, -0.38, 0.4]] },
  fringe: { out: [[0.45, 0.5, 1], [0.46, 0.24], [0.31, 0.01], [0, -0.06], [-0.3, 0.01], [-0.47, 0.25], [-0.5, 0.55], [-0.46, 0.74, 1]], in: IN.fringe, ink: [[-0.1, 0.06, -0.16, 0.34], [0.06, 0.05, 0.06, 0.33], [0.22, 0.1, 0.26, 0.34], [-0.32, 0.18, -0.4, 0.5]] },
  bob: { behind: [[0, -0.02], [0.4, 0.1], [0.5, 0.45], [0.53, 0.86], [0.4, 0.98], [0.1, 0.92], [-0.3, 0.98], [-0.56, 0.93], [-0.56, 0.5], [-0.4, 0.1]], out: [[0.4, 0.62, 1], [0.48, 0.32], [0.33, 0.01], [0.04, -0.06], [-0.28, 0.01], [-0.48, 0.25], [-0.53, 0.58], [-0.57, 0.92], [-0.4, 0.96, 1]], in: [[-0.33, 0.78, 1], [-0.31, 0.5], [-0.2, 0.32], [-0.1, 0.13, 1], [0.06, 0.28], [0.27, 0.32]], ink: [[-0.12, 0.12, 0.08, 0.02], [-0.4, 0.22, -0.46, 0.82], [0.02, 0.2, 0.3, 0.22]], ear: 0 },
  long: { drop: 0.64, lock: [[-0.34, 0.42], [-0.5, 0.5], [-0.53, 1.0], [-0.49, 1.52, 1], [-0.36, 1.3], [-0.33, 0.95]], out: [[0.41, 0.72, 1], [0.48, 0.34], [0.33, 0.01], [0.06, -0.055], [-0.28, 0.01], [-0.48, 0.25], [-0.52, 0.66, 1]], in: IN.middle, ink: [[0.09, 0.1, 0.05, -0.01], [-0.02, 0.12, -0.32, 0.3], [0.2, 0.1, 0.36, 0.3], [-0.42, 0.6, -0.45, 1.3]], ear: 0 },
  wavy: { behind: [[0, -0.04], [0.42, 0.08], [0.52, 0.4], [0.48, 0.64], [0.6, 0.86], [0.5, 1.1], [0.28, 1.0], [-0.3, 1.04], [-0.52, 1.16], [-0.66, 0.96], [-0.54, 0.72], [-0.6, 0.45], [-0.42, 0.08]], out: [[0.41, 0.66, 1], [0.5, 0.42], [0.42, 0.24], [0.36, 0.02], [0.08, -0.1], [-0.24, -0.04], [-0.45, 0.16], [-0.52, 0.42], [-0.48, 0.62], [-0.61, 0.86], [-0.5, 1.12], [-0.34, 1.04, 1]], in: [[-0.36, 0.84], [-0.3, 0.6], [-0.33, 0.44], [-0.2, 0.28], [-0.13, 0.12, 1], [0.03, 0.25], [0.2, 0.25], [0.32, 0.38]], ink: [[-0.13, 0.11, 0.06, 0.01], [-0.4, 0.25, -0.42, 0.55], [-0.5, 0.78, -0.44, 1.02], [0.06, 0.17, 0.3, 0.18]], ear: 0 },
  ponytail: { tail: [[0.02, 0.0], [-0.08, -0.12], [-0.3, -0.06], [-0.44, 0.18], [-0.46, 0.5], [-0.38, 0.82, 1], [-0.24, 0.6], [-0.18, 0.3]], at: [-0.4, 0.2], out: [[0.38, 0.4, 1], [0.41, 0.2], [0.29, 0.02], [0.04, -0.05], [-0.26, 0.01], [-0.44, 0.2], [-0.44, 0.44], [-0.4, 0.58, 1]], in: IN.back, ink: [[0.18, 0.1, -0.1, 0.04], [-0.02, 0.16, -0.32, 0.16], [-0.28, 0.36, -0.4, 0.28]] },
  bun: { ball: [-0.12, -0.15, 0.2], out: [[0.38, 0.4, 1], [0.41, 0.2], [0.29, 0.02], [0.04, -0.05], [-0.26, 0.01], [-0.44, 0.2], [-0.45, 0.44], [-0.4, 0.62, 1]], in: IN.back, ink: [[0.24, 0.14, 0.04, -0.01], [-0.1, 0.17, -0.12, 0.02], [-0.33, 0.36, -0.26, 0.08]] },
  knot: { ball: [-0.52, 0.5, 0.19], under: 1, out: [[0.39, 0.5, 1], [0.46, 0.26], [0.32, 0.01], [0.06, -0.055], [-0.28, 0.01], [-0.46, 0.22], [-0.48, 0.5], [-0.42, 0.68, 1]], in: IN.middle, ink: [[0.09, 0.1, 0.05, -0.02], [-0.03, 0.13, -0.38, 0.38], [0.2, 0.11, 0.36, 0.32]] },
  plaits: { braids: 1, out: [[0.41, 0.52, 1], [0.47, 0.28], [0.32, 0.02], [0.08, -0.05], [-0.28, 0.01], [-0.48, 0.25], [-0.49, 0.56], [-0.42, 0.62, 1]], in: IN.middle, ink: [[0.09, 0.1, 0.05, -0.01], [0, 0.12, -0.38, 0.44], [0.2, 0.11, 0.38, 0.34]] },
  curls: { rings: [...loop(9, -0.02, 0.24, 0.43, 0.27, 0.155, 186, 356), [-0.47, 0.42, 0.14], [-0.49, 0.62, 0.13], [-0.45, 0.8, 0.11], [0.45, 0.44, 0.11], [-0.2, 0.17, 0.13], [0.02, 0.13, 0.13], [0.22, 0.17, 0.12]], out: [[0.42, 0.46, 1], [0.44, 0.2], [0.2, 0], [-0.2, 0], [-0.46, 0.2], [-0.48, 0.5], [-0.42, 0.66, 1]], in: IN.back, ear: 0 },
  afro: { cloud: loop(15, -0.02, 0.27, 0.5, 0.45, 0.17), out: [[0.42, 0.5, 1], [0.5, 0.2], [0.2, -0.1], [-0.2, -0.1], [-0.5, 0.2], [-0.5, 0.5], [-0.42, 0.62, 1]], in: IN.back, coil: 1 },
  locs: { strands: 1, out: [[0.4, 0.44, 1], [0.44, 0.22], [0.3, 0], [0.04, -0.07], [-0.27, -0.01], [-0.46, 0.2], [-0.49, 0.5], [-0.42, 0.62, 1]], in: IN.back, ink: [[0.26, 0.16, 0.12, -0.02], [0.08, 0.13, -0.06, -0.03], [-0.1, 0.17, -0.26, 0.02], [-0.25, 0.3, -0.42, 0.16]], ear: 0 },
  bald: {},
};
const hairInk = c => lum(c) < 95 ? mix(c, '#CDB5A2', 0.3) : shade(c, 2);
const beadBraid = (hx, hy, len, w, lean, hair, tie) => () => { const N = Math.max(3, Math.round(len / 4.4)), b = Array.from({ length: N }, (_, i) => { const t = i / (N - 1); return [hx + lean * t * len, hy + t * (len - 3), w * (1 - 0.28 * t)]; }), e = b[N - 1], tip = S([[e[0] - 1.6, e[1] + 2, 1], [e[0] - 2.9 + lean, e[1] + 8.5], [e[0] + lean * 4, e[1] + 6.6, 1], [e[0] + 2.9 + lean * 3, e[1] + 8.5], [e[0] + 1.6, e[1] + 2, 1]]), d = b.map(q => O(q[0], q[1], q[2], q[2] * 0.86));
  return { sil: [tip, ...d], art: fill(tip, hair) + d.map(q => fill(q, hair)).join('') + b.slice(0, -1).map(q => open([[q[0] - q[2] * 0.75, q[1] + 0.4], [q[0], q[1] + 2.6], [q[0] + q[2] * 0.75, q[1] + 0.4]], 0.6, hairInk(hair))).join('') + open([[e[0] - 1.9, e[1] + 2.6], [e[0] + 1.9, e[1] + 2.6]], 2.5) + open([[e[0] - 1.8, e[1] + 2.6], [e[0] + 1.8, e[1] + 2.6]], 1.5, tie) }; };

// Faces: skull, nose and eyes. Any face goes with any skin.
export const faces = [
  { c: 1, j: 1, nose: 'point', eye: [1, 1], lid: 0, bw: 0.05 }, { c: 0.95, j: 0.92, nose: 'long', eye: [1.1, 0.9], lid: 1, bw: 0.062 },
  { c: 1.03, j: 1.12, nose: 'round', eye: [1, 1], lid: 0, bw: 0.06 }, { c: 1, j: 1.05, nose: 'wide', eye: [1.12, 0.92], lid: 1, bw: 0.066 },
  { c: 1.03, j: 0.98, nose: 'button', eye: [1.12, 0.78], lid: 2, bw: 0.05 }, { c: 0.98, j: 0.86, nose: 'hook', eye: [1.05, 0.95], lid: 2, bw: 0.056 },
  { c: 1.02, j: 1.08, nose: 'flat', eye: [1.02, 0.86], lid: 1, bw: 0.055 }, { c: 1, j: 0.95, nose: 'button', eye: [1, 1.04], lid: 1, bw: 0.05, freckles: 1 } ];
const NOSE = { point: [[0, 0.6], [0.075, 0.69, 1], [-0.005, 0.71]], long: [[0.01, 0.53], [0.05, 0.64], [0.105, 0.7], [0.01, 0.715]], round: [[-0.03, 0.61], [-0.02, 0.7], [0.07, 0.725], [0.13, 0.665], [0.075, 0.6]], wide: [[-0.07, 0.66], [-0.05, 0.705], [0.03, 0.72], [0.1, 0.705], [0.115, 0.655]], button: [[-0.03, 0.675], [0.02, 0.71], [0.08, 0.675]], hook: [[-0.005, 0.56], [0.06, 0.615], [0.08, 0.685], [0, 0.715]], flat: [[-0.045, 0.69], [0.03, 0.715], [0.1, 0.685]] };

function skull(B, F) {
  const { x, top, u } = B, c = F.c, j = F.j, P = a => S(a.map(([p, q]) => [x + p * u, top + q * u]));
  if (B.child) return P([[0, 0], [0.32, 0.12], [0.43 * c, 0.45], [0.4 * c * (1 + (j - 1) * 0.6), 0.74], [0.17 * j, 0.985], [-0.12 * j, 0.99], [-0.37 * c * (1 + (j - 1) * 0.6), 0.78], [-0.43 * c, 0.45], [-0.32, 0.12]]);
  if (B.q > 1) return P([[0, 0], [0.3, 0.1], [0.41 * c, 0.42], [0.43 * j, 0.72], [0.25 * j, 0.96], [0, 1.02], [-0.27 * j, 0.96], [-0.43 * j, 0.72], [-0.41 * c, 0.42], [-0.3, 0.1]]);
  return P([[-0.02, 0.03], [0.29, 0.14], [0.4 * c, 0.46], [0.345 * j * c, 0.78], [0.1 * j, 1.03], [-0.12 * j, 1.015], [-0.34 * j * c, 0.79], [-0.4 * c, 0.46], [-0.3, 0.14]]);
}
// The box of a part is measured while it is being drawn, so all drawing happens inside make().
function head(B, F, o) { return { parts: headDraw(B, F, o).parts, make: () => headDraw(B, F, o) }; }
function headDraw(B, F, o) {
  const { x, top, u, q } = B, { skin, hair, style, beard, tie } = o, st = STYLES[style], hi = hairInk(hair), hw = q * F.c;
  const P = a => a.map(([p, y, c]) => [x + p * u * hw, top + y * u, c]), D = a => S(P(a));
  const sk = skull(B, F), er = [x - (B.child || q > 1 ? 0.42 : 0.36) * u * F.c, top + (B.child ? 0.64 : 0.61) * u, (B.child ? 0.09 : 0.11) * u], ear = O(er[0], er[1], er[2] * 0.74, er[2]);
  const earArt = both(ear, skin) + open([[er[0] + er[2] * 0.2, er[1] - er[2] * 0.45], [er[0] - er[2] * 0.22, er[1]], [er[0] + er[2] * 0.18, er[1] + er[2] * 0.42]], 0.55), showEar = st.ear !== 0;
  const parts = [], back = [], front = [], sil = [sk], C = (a, r) => O(x + a[0] * u * hw, top + a[1] * u, a[2] * u * (r || 1));
  const swirl = ([a, b, r]) => { const cx = x + a * u * hw, cy = top + b * u, v = r * u; return open([[cx + v * 0.55, cy + v * 0.1], [cx, cy - v * 0.5], [cx - v * 0.5, cy], [cx - v * 0.05, cy + v * 0.35], [cx + v * 0.15, cy]], 0.6, hi); };
  if (showEar) sil.push(ear);
  if (style === 'bald') {
    const bk = D([[-0.37, 0.24], [-0.5, 0.3], [-0.47, 0.4], [-0.56, 0.47], [-0.5, 0.57], [-0.55, 0.68], [-0.44, 0.76], [-0.35, 0.62], [-0.3, 0.42]]), fr = D([[0.35, 0.3], [0.45, 0.35], [0.43, 0.5], [0.37, 0.46]]), wrinkle = shade(skin, 2);
    sil.push(bk, fr); back.push(both(fr, hair)); front.push(both(bk, hair) + open(P([[-0.48, 0.42], [-0.41, 0.47]]), 0.55) + open(P([[-0.5, 0.6], [-0.43, 0.6]]), 0.55) + open(P([[-0.12, 0.24], [0.06, 0.22], [0.24, 0.25]]), 0.5, wrinkle));
  } else {
    if (st.behind) { const d = D(st.behind); sil.push(d); back.push(both(d, shade(hair, 0.5))); }
    if (st.cloud) { const d = [O(x - 0.02 * u * hw, top + 0.27 * u, 0.55 * u * hw, 0.5 * u), ...st.cloud.map(a => C(a))]; sil.push(...d); back.push(d.map(e => fill(e, hair)).join('')); }
    if (st.strands) for (const [a, len, z] of [[0.55, 0.8, 0], [0.42, 0.98, 0], [-0.3, 1.1, 0], [-0.66, 0.84, 1], [-0.53, 1.04, 1], [-0.39, 1.17, 1]]) { const l = limb([x + a * 0.82 * u * hw, top + 0.24 * u], [x + a * u * hw, top + len * u], 0.06 * u, 0.055 * u); sil.push(l.d); (z ? front : back).push(both(l.d, hair, 0.6) + [0.35, 0.52, 0.69, 0.86].map(t => open([l.pt(t, 0.7), l.pt(t + 0.03, -0.7)], 0.5, hi)).join('')); }
    if (st.ball) { const d = C(st.ball), [a, b, r] = st.ball, art = both(d, hair) + open(P([[a - r * 0.6, b + r * 0.2], [a - r * 0.1, b - r * 0.55], [a + r * 0.6, b - r * 0.1]]), 0.6, hi) + open(P([[a - r * 0.3, b + r * 0.5], [a + r * 0.2, b + r * 0.1], [a + r * 0.5, b + r * 0.45]]), 0.6, hi); sil.push(d); back.push(art); }
    const cap = D([...st.out, ...st.in]), low = st.in.slice(1).map(([a, b]) => [a, b]), end = st.out[0];
    if (st.rings) { const r = st.rings.map(a => C(a)); sil.push(...r); front.push(r.map(d => fill(d, hair)).join('') + st.rings.map(swirl).join('')); }
    sil.push(cap);
    // Hair throws a soft shade on the brow, the same in any light.
    front.unshift(fill(D([...low, [end[0] - 0.02, end[1]], [end[0] - 0.05, end[1] + 0.07], ...low.map(([a, b]) => [a, b + 0.065]).reverse()]), shade(skin, 0.95)) + (st.rings || st.cloud ? fill(cap, hair) : both(cap, hair)));
    if (st.coil) front.push([[-0.36, 0.0], [-0.1, -0.1], [0.18, -0.06], [0.38, 0.1], [-0.52, 0.22], [-0.26, 0.1], [0.04, 0.03], [-0.5, 0.5]].map(([a, b]) => swirl([a, b, 0.1])).join(''));
    if (st.ink) front.push(st.ink.map(([a, b, c, d]) => open(P([[a, b], [(a + c) / 2 - (d - b) * 0.12, (b + d) / 2 + (c - a) * 0.12 - 0.015], [c, d]]), 0.62, hi)).join(''));
    if (st.lock) { const d = D(st.lock); sil.push(d); front.push(fill(d, hair) + open(P([[-0.33, 0.62], [-0.33, 0.95], [-0.36, 1.3], [-0.49, 1.52]]), 0.6) + open(P([[-0.43, 0.7], [-0.45, 1.3]]), 0.6, hi)); }
    if (st.drop) parts.push({ id: 'hairBack', parent: 'head', pivot: B.neck, z: 2.5, make: () => { const w = st.drop, d = D([[-0.3, 0.2], [-w + 0.06, 0.6], [-w, 1.1], [-w + 0.03, 1.62], [-0.3, 1.78], [0.2, 1.74], [w - 0.1, 1.56], [w - 0.06, 1.1], [w - 0.12, 0.6], [0.3, 0.2]]); return { sil: [d], art: fill(d, shade(hair, 0.55)) + open(P([[-w + 0.09, 0.9], [-w + 0.07, 1.5]]), 0.6, hi) + open(P([[w - 0.16, 0.9], [w - 0.17, 1.45]]), 0.6, hi) }; } });
    if (st.tail) parts.push({ id: 'plaitL', parent: 'head', pivot: P([st.at])[0], z: 7.5, make: () => { const d = S(st.tail.map(([a, b, c]) => [x + (a + st.at[0]) * u * hw, top + (b + st.at[1]) * u, c])), T = a => a.map(([p, y]) => [x + (p + st.at[0]) * u * hw, top + (y + st.at[1]) * u]); return { sil: [d], art: fill(d, hair) + open(T([[-0.16, 0.0], [-0.32, 0.22], [-0.36, 0.6]]), 0.62, hi) + open(T([[-0.08, 0.06], [-0.22, 0.26], [-0.28, 0.5]]), 0.62, hi) + open(T([[-0.09, -0.08], [-0.02, 0.1]]), 3) + open(T([[-0.09, -0.08], [-0.02, 0.1]]), 1.9, tie) }; } });
    if (st.braids) { const lx = x - 0.49 * u * hw, rx = x + 0.44 * u * hw, py = top + 0.6 * u, len = u * 0.66; parts.push({ id: 'plaitL', parent: 'head', pivot: [lx + 1, py], z: 8.2, make: beadBraid(lx, py + 1, len, 0.115 * u, -0.1, hair, tie) }, { id: 'plaitR', parent: 'head', pivot: [rx, py - 3], z: 7.4, make: beadBraid(rx + 0.6, py - 3, len * 0.86, 0.105 * u, 0.2, hair, tie) }); }
  }
  const br = beard && !B.child ? D([[-0.385, 0.58, 1], [-0.41, 0.8], [-0.25, 1.02], [-0.02, 1.12], [0.22, 1.03], [0.385, 0.8], [0.385, 0.62, 1], [0.29, 0.74], [0.1, 0.71], [-0.12, 0.73], [-0.29, 0.7]]) : null;
  if (br) sil.push(br);
  return { parts, sil, art: back.join('') + both(sk, skin) + (br ? both(br, hair) + [[-0.24, 0.9], [-0.1, 1.0], [0.06, 1.02], [0.2, 0.92]].map(([a, b]) => open(P([[a, b], [a + 0.02, b + 0.05]]), 0.7, hi)).join('') : '') + front.join('') + (showEar ? earArt : '') };
}

// Your own hair, by stage 0 (crawling) to 5: three kinds, and none of them ever lies flat.
const CURLS = [[-0.02, 0.0, 0.17], [0.2, 0.04, 0.16], [-0.24, 0.07, 0.17], [-0.4, 0.27, 0.15], [0.37, 0.2, 0.12], [-0.46, 0.48, 0.13], [0.08, -0.08, 0.13], [-0.36, 0.1, 0.12]];
function yourHead(B, F, { skin, hair, kind, cut, grow }) {
  const { x, top, u } = B, hi = hairInk(hair), P = a => a.map(([p, y, c]) => [x + p * u, top + y * u, c]), D = a => S(P(a)), sk = skull(B, F), er = [x - 0.42 * u, top + 0.64 * u, 0.09 * u], ear = O(er[0], er[1], er[2] * 0.75, er[2]);
  const chop = cut ? [[-0.41, 0.24, 1], [-0.27, 0.27, 1], [-0.24, 0.36, 1]] : null, sil = [sk, ear], shapes = [];
  const shadow = a => fill(D([...a, ...a.map(([p, y]) => [p, y + 0.06]).reverse()]), shade(skin));
  let art = '';
  if (kind === 'curly') {
    const n = [3, 4, 6, 8, 8, 8][grow], list = CURLS.slice(0, n).filter((_, i) => !(cut && (i === 3 || i === 5))), rings = list.map(([a, b, r]) => O(x + a * u, top + b * u, r * u));
    const cap = n > 3 ? D([[0.42, 0.36, 1], [0.36, 0.1], [0, -0.02], [-0.36, 0.1], ...(chop || [[-0.47, 0.4], [-0.42, 0.58, 1], [-0.3, 0.4]]), [-0.16, 0.27], [0, 0.33, 1], [0.13, 0.24], [0.28, 0.31, 1]]) : null;
    if (cap) { sil.push(cap); art += shadow([[-0.28, 0.38], [-0.16, 0.27], [0, 0.33], [0.13, 0.24], [0.28, 0.31], [0.4, 0.36]]) + fill(cap, hair); }
    sil.push(...rings); art += rings.map(d => fill(d, hair)).join('') + list.map(([a, b, r]) => { const cx = x + a * u, cy = top + b * u, q = r * u; return open([[cx + q * 0.55, cy + q * 0.1], [cx, cy - q * 0.5], [cx - q * 0.5, cy], [cx - q * 0.05, cy + q * 0.35], [cx + q * 0.15, cy]], 0.6, hi); }).join('');
  } else {
    const st = kind === 'straight', side = grow < 1 ? [[-0.4, 0.3, 1], [-0.24, 0.17]] : chop || (st ? [[-0.48, 0.34], [-0.485, 0.54], [-0.44, 0.66, 1], [-0.33, 0.62, 1], [-0.33, 0.42, 1]] : [[-0.49, 0.3], [-0.5, 0.5], [-0.46, 0.66], [-0.55, 0.82, 1], [-0.39, 0.79], [-0.32, 0.58], [-0.34, 0.4]]);
    const brow = grow < 1 ? [[0, 0.15], [0.24, 0.16]] : st ? (cut ? [[-0.12, 0.25, 1], [-0.1, 0.36, 1], [0.06, 0.23, 1], [0.08, 0.35, 1], [0.24, 0.24, 1]] : [[-0.14, 0.34], [0.02, 0.37, 1], [0.05, 0.33], [0.24, 0.35]]) : [[-0.18, 0.26], [-0.1, 0.14, 1], [0.02, 0.27], [0.18, 0.25], [0.3, 0.34]];
    const cap = D([[0.42, grow < 1 ? 0.28 : 0.42, 1], [0.44, 0.22], [0.31, 0.03], [0, -0.055], [-0.31, 0.03], [-0.45, 0.2], ...side, ...brow]);
    const flick = st ? [[[-0.12, 0.03, 1], [-0.16, -0.12], [-0.27, -0.2, 1], [-0.07, -0.17], [0.0, 0.01, 1]], [[0.0, 0.02, 1], [0.04, -0.13], [0.0, -0.24, 1], [0.13, -0.13], [0.12, 0.02, 1]]] : [[[-0.14, 0.04, 1], [-0.1, -0.13], [0.08, -0.17], [0.25, -0.1], [0.3, 0.02, 1], [0.12, -0.03], [0.02, 0.04, 1]], [[-0.3, 0.08, 1], [-0.3, -0.06], [-0.42, -0.1, 1], [-0.16, -0.12], [-0.08, 0.02, 1]]];
    for (const f of grow < 1 ? flick.slice(0, st ? 2 : 1) : flick) shapes.push(D(f));
    sil.push(cap, ...shapes); art += (grow < 1 ? '' : shadow([...(side.length > 3 ? [[-0.33, 0.42]] : []), ...brow.map(([a, b]) => [a, b]), [0.41, 0.42]])) + shapes.map(d => fill(d, hair)).join('') + both(cap, hair, 0.6) + shapes.map(d => fill(d, hair)).join('');
    art += (st ? [[-0.16, 0.06, -0.22, 0.28], [0.02, 0.03, 0.0, 0.28], [0.2, 0.08, 0.24, 0.29], [-0.35, 0.16, -0.42, 0.46]] : [[-0.1, 0.13, 0.08, 0.02], [-0.02, 0.2, 0.2, 0.12], [0.16, 0.21, 0.36, 0.2], [-0.33, 0.16, -0.41, 0.42]]).slice(0, grow < 1 ? 2 : 4).map(([a, b, c, d]) => open(P([[a, b * (grow < 1 ? 0.5 : 1)], [(a + c) / 2 - 0.02, (b + d) / 2 * (grow < 1 ? 0.5 : 1)], [c, d * (grow < 1 ? 0.4 : 1)]]), 0.6, hi)).join('');
  }
  return { sil, art: both(sk, skin) + art + both(ear, skin) + open([[er[0] + er[2] * 0.2, er[1] - er[2] * 0.4], [er[0] - er[2] * 0.2, er[1]], [er[0] + er[2] * 0.2, er[1] + er[2] * 0.4]], 0.5) };
}

const browOf = (skin, hair) => { const a = mix(hair, '#2A1714', lum(hair) > 95 ? 0.45 : 0.25); return Math.abs(lum(a) - lum(skin)) > 45 ? a : lum(skin) > 105 ? '#2A1714' : lum(hair) > 140 ? mix(hair, skin, 0.22) : '#2A1714'; };
function faceOf(B, F, o) {
  const { x, top, u } = B, { skin, hair, age, glasses, tash, child, pale } = o, fx = x + 0.09 * u, deep = lum(skin) < 100, dy = child ? 0.02 : 0, low = tash ? 0.925 : child ? 0.845 : F.nose === 'wide' || F.nose === 'flat' ? 0.835 : 0.83;
  const ey = top + (child ? 0.62 : 0.58) * u, old = !child && age >= 62, my = top + 0.765 * u;
  const lines = old ? open([[fx - 0.27 * u, top + 0.66 * u], [fx - 0.31 * u, top + 0.7 * u]], 0.5) + open([[fx - 0.25 * u, top + 0.77 * u], [fx - 0.22 * u, top + 0.85 * u]], 0.5) + open([[fx + 0.235 * u, top + 0.77 * u], [fx + 0.2 * u, top + 0.85 * u]], 0.5) : '';
  const wire = (w, c) => [-0.15, 0.15].map(s => line(O(fx + s * u, ey + 0.005 * u, 0.118 * u, 0.112 * u), w, c)).join('') + open([[fx - 0.033 * u, ey - 0.01 * u], [fx, ey - 0.03 * u], [fx + 0.033 * u, ey - 0.01 * u]], w * 0.9, c) + open([[fx - 0.268 * u, ey - 0.01 * u], [fx - 0.4 * u, ey - 0.03 * u]], w * 0.9, c);
  const frame = !glasses ? '' : deep ? wire(1.9, '#2A1714') + wire(0.95, '#D8BC7C') : wire(Math.max(0.95, 0.034 * u), '#2A1714');
  const mst = !tash ? '' : both(S([[0, -0.05], [0.12, -0.065], [0.23, 0.03], [0.28, 0.01, 1], [0.21, 0.085], [0.09, 0.055], [0.01, 0.02], [-0.09, 0.055], [-0.21, 0.085], [-0.28, 0.01, 1], [-0.23, 0.03], [-0.12, -0.065]].map(([a, b, c]) => [fx + a * u, my + b * u, c])), hair, 0.5);
  const dots = F.freckles && !tash ? [[-0.2, 0.7], [-0.15, 0.725], [-0.1, 0.7], [0.15, 0.72], [0.2, 0.695], [0.24, 0.725]].map(([a, b]) => fill(O(fx + a * u, top + (b + dy) * u, 0.013 * u), mix(skin, deep ? '#2A1714' : '#8A4A2E', 0.55))).join('') : '';
  return makeFace({ x: fx, top: tash ? top - 0.03 * u : top, u, skin, child, brow: browOf(skin, hair), bw: F.bw, bl: child ? 0.085 : 0.095, blush: !pale, mouthY: low, lift: F.lid ? 0.026 : 0.008, eye: child ? [1 + (F.eye[0] - 1) * 0.7, 1 - (1 - F.eye[1]) * 0.6] : F.eye, lid: child && F.lid === 1 ? 0 : F.lid, tired: !child && age >= 42, ink: deep ? '#2A1714' : INK,
    lip: deep || o.beard ? mix(skin, '#C8564A', deep ? 0.34 : 0.25) : null, nose: NOSE[child && ['long', 'hook', 'point'].includes(F.nose) ? 'button' : F.nose].map(([a, b, c]) => [fx + a * u * (child ? 0.8 : 1), top + (b + dy) * u, c]), over: lines + dots + mst + frame });
}

// ---------------------------------------------------------------- Holding you: baby and both arms are one drawing
const holding = (B, sleeve, skin, b, blanket) => ({ id: 'baby', parent: 'body', pivot: [0, B.shy + 13], z: 7, make: () => {
  const k = B.sh > 15 ? 1.12 : 1, p = a => a.map(([x, y, c]) => [x * k, B.shy + (y + 113) * k, c]), at = (x, y) => p([[x, y]])[0].slice(0, 2), ell = (x, y, rx, ry = rx) => O(...at(x, y), rx * k, ry * k), s = B.sh, ex = B.el[0] + 2, ey = -93, [r0, r1] = B.ar;
  const wrap = S(p([[-17, -97], [-12, -106], [2, -108], [14, -115], [21, -114], [24, -104], [18, -92], [4, -85], [-10, -86]])), hd = ell(15.5, -112, 9.6, 9.2), curl = S(p([[15, -120, 1], [16, -126], [21, -125], [20, -121.5], [18, -122.5], [18, -119, 1]]));
  const E = [-ex, B.shy + (ey + 113) * k], la = limb([-s - 1.5, B.shy + 1], E, r0, r1 + 0.4), lf = limb(E, at(6, -84), r1 + 0.4, 3.4 * k), ra = limb([s + 1, B.shy + 1], [ex + 1, at(0, -96)[1]], r0, r1), h = S(p([[4, -88], [11, -89], [17, -92.5], [18.5, -90], [13, -85], [6, -81]]));
  return { sil: [wrap, hd, curl, la.d, lf.d, ra.d, h], art: fill(ra.d, shade(sleeve, 0.5)) + both(hd, b.skin) + both(S(p([[6, -114], [9, -121], [16, -122.5], [23.5, -119], [25.5, -112], [22, -117], [15, -118.5], [9, -115.5]])), b.hair) + fill(curl, b.hair) + both(wrap, blanket) + open(p([[6, -106.5], [12, -103], [22, -103]]), 0.7) + open(p([[-8, -104], [-2, -96], [-6, -88]]), 0.7) + open(p([[12, -101], [8, -95], [10, -89]]), 0.7) + stitch(p([[7, -108.6], [13, -105.3], [23, -105.4]]))
    + [[13, -111.5], [19, -111.5], [16.4, -107]].map(([x, y]) => open(p([[x, y], [x + 1.5, y + 0.9], [x + 2.9, y]]), 0.75, '#2A1714')).join('') + fill(ell(12.6, -108.6, 1.6, 1.1), mix(b.skin, '#C8564A', 0.3))
    + fill(la.d, sleeve) + fill(lf.d, sleeve) + line(la.side(-1, 0.3, 0.85), 0.65) + line(lf.side(1, 0.22, 0.95), 0.65) + line(lf.side(-1, 0.1, 0.95), 0.65) + both(h, skin) + fill(ell(5.4, -84.4, 2.2, 3), skin) + open(p([[11, -87], [16, -90]]), 0.5) + open(p([[11, -85.2], [15, -87.4]]), 0.5) };
} });

// ---------------------------------------------------------------- Bundle and crawler: the painted ones in your own colours
function littleOne(o, F, skin, hair, blanket) {
  const crawl = o.crawl, f = (crawl ? crawler : bundle)({ id: o.id }), S0 = '#B5825C', M = '#E0A526', swap = {};
  for (const g of [c => c, c => shade(c), c => shade(c, 0.35), c => shade(c, 0.9), c => shade(c, 0.34), c => mix(c, '#C8564A', 0.3)]) { swap[g(S0)] = g(skin); swap[g(M)] = g(blanket); }
  const tint = s => s.replace(/#[0-9a-fA-F]{6}/g, c => swap[c] || c), B = crawl ? { ...small(YOU[1]), x: 13, top: -43, u: 23 } : { ...small(YOU[1]), x: 2, top: -56, u: 21 }, { x, top, u } = B;
  const P = a => a.map(([p, y, c]) => [x + p * u, top + y * u, c]), D = a => S(P(a));
  const make = crawl ? () => yourHead(B, F, { skin, hair, kind: o.kind, grow: 0 }) : () => {
    const hood = D([[-0.02, -0.1], [-0.42, 0.06], [-0.57, 0.48], [-0.46, 0.88], [0, 1.1], [0.46, 0.88], [0.54, 0.48], [0.4, 0.06]]), face = D([[0.04, 0.06], [-0.3, 0.2], [-0.38, 0.55], [-0.24, 0.87], [0.06, 0.96], [0.32, 0.85], [0.43, 0.55], [0.34, 0.2]]);
    const curl = D({ curly: [[0, 0.1, 1], [0, -0.16], [0.2, -0.24], [0.28, -0.08], [0.17, -0.02], [0.16, 0.13, 1]], straight: [[-0.04, 0.12, 1], [-0.08, -0.12], [-0.16, -0.24, 1], [0.03, -0.15], [0.08, -0.29, 1], [0.12, -0.12], [0.26, -0.18, 1], [0.18, 0.12, 1]], wavy: [[-0.06, 0.12, 1], [-0.04, -0.12], [0.14, -0.2], [0.3, -0.12], [0.42, -0.19, 1], [0.34, -0.01], [0.2, 0.0], [0.18, 0.13, 1]] }[o.kind]);
    return { sil: [hood, curl], art: fill(hood, blanket) + open(P([[-0.46, 0.3], [-0.5, 0.56], [-0.4, 0.82]]), 0.6) + both(face, skin) + fill(D([[-0.12, 0.13], [0.1, 0.06], [0.3, 0.16], [0.2, 0.24], [0.06, 0.2]]), hair) + fill(curl, hair) + (o.kind === 'curly' ? open(P([[0.08, 0.02], [0.08, -0.1], [0.18, -0.14], [0.2, -0.07]]), 0.55, hairInk(hair)) : open(P([[0.06, 0.08], [0.05, -0.02], [0.1, -0.1]]), 0.55, hairInk(hair))) };
  };
  const box = e => [e[0], e[1], e[2] - e[0], e[3] - e[1]].map(v => Math.round(v * 10) / 10);
  const h = measure(() => { const r = make(); return inkUnder(r.sil, 0.95) + r.art; }), moods = {}, ext = [1e9, 1e9, -1e9, -1e9];
  for (const [m, fn] of Object.entries(faceOf(B, F, { skin, hair, age: 0, child: true, pale: o.pale }))) { const r = measure(fn); moods[m] = r.svg; r.ext.forEach((v, i) => { ext[i] = i < 2 ? Math.min(ext[i], v) : Math.max(ext[i], v); }); }
  return { ...f, id: o.id, outfits: {}, parts: f.parts.map(p => p.id === 'head' ? { ...p, svg: h.svg, box: box(h.ext) } : p.moods ? { ...p, moods, box: box(ext) } : { ...p, svg: tint(p.svg) }) };
}

// ---------------------------------------------------------------- The maker
const asKind = (v, d) => typeof v === 'string' ? { kind: v, ...d } : { ...d, ...v };
const pick = (v, list) => typeof v === 'number' ? list[((v % list.length) + list.length) % list.length] : v;
// A number n means home outfit n % 2 in colour (n / 2) % 3.
export function dress(country, base, n = 0) {
  const w = (wardrobe[country] || wardrobe.us)[base], h = w.home[n % 2], i = Math.floor(n / 2) % 3, { cs, ...top } = h.top;
  return { ...h, top: { ...top, c: cs[i % cs.length] }, coat: { ...w.coat, c: w.coat.cs[i % w.coat.cs.length] }, first: w.first };
}
const cache = new Map(), IDS = new Map();
export const forget = () => cache.clear(); // at the end of a life

export function person(look = {}) {
  const key = JSON.stringify(Object.entries(look).filter(e => e[1] !== undefined).sort((a, b) => a[0] < b[0] ? -1 : 1));
  if (!cache.has(key)) { if (!IDS.has(key)) IDS.set(key, 'p' + IDS.size); cache.set(key, draw(look, IDS.get(key))); }
  return cache.get(key);
}
function draw(look, id) {
  const base = bases.includes(look.base) ? look.base : 'small', you = base === 'you', child = you || base === 'kid', age = look.age ?? (you ? 3 : base === 'kid' ? 8 : base === 'round' ? 66 : 34);
  const list = you ? yourStyles : styles, si = Math.max(0, typeof look.style === 'number' ? look.style % list.length : list.indexOf(look.style)), kind = list[si];
  const plain = pick(look.skin ?? 2, skins), skin = look.pale ? mix(plain, '#D8D4D0', 0.16) : plain, hair = pick(child && look.hair > 4 ? look.hair - 4 : look.hair ?? 1, hairs); // no grey children
  const F = faces[(look.face ?? ((look.skin || 0) * 3 + (look.hair || 0) * 5 + (look.style?.length || si) + base.length) % 8) % 8];
  const mine = c => c === YOURS && look.twin ? TWIN : c, recolour = t => t && { ...t, c: mine(t.c), ...(t.c2 && { c2: mine(t.c2) }) };
  if (you && age < 1) return littleOne({ id, crawl: look.crawl, kind, pale: look.pale }, F, skin, hair, mine(YOURS));
  const n = typeof look.top === 'number' ? look.top : 0, W = dress(look.country, base, n), named = look.top !== undefined && typeof look.top !== 'number';
  const top = recolour(named ? asKind(look.top, { c: you ? YOURS : '#7F93A0' }) : W.top), bottom = recolour(look.bottom !== undefined && typeof look.bottom !== 'number' ? asKind(look.bottom, { c: '#59606A' }) : W.bottom);
  const feet = look.feet || W.feet, has = [].concat(look.extra ?? W.extra ?? []), B = body(base, age, look.wide || 1), [L, h] = B.foot;
  if (you && age < 2) bottom.kind = bottom.kind === 'dungarees' ? 'dungarees' : 'trousers';
  if (bottom.kind === 'dungarees') { const w = B.hip[0] + B.lr[0] - 0.6; B.prof = B.prof.map(([a, y], i) => [i > 1 ? Math.min(a, w) : a, y]); }
  const legs = (b, f) => { const skirt = b.kind === 'skirt', shorts = b.kind === 'shorts', shin = skirt ? b.tights || skin : shorts ? skin : undefined;
    return { leg: b.c, shin, skirt, thigh: skirt ? skirtThigh(B, b.c) : shorts ? shortsThigh(B, b.c, skin) : null, plainShin: skirt || shorts || (you && age < 2), shoe: (FEET[f.kind] || FEET.shoes)(L, f.kind === 'socks' || f.kind === 'bare' ? h * 0.9 : h, f.kind === 'bare' ? skin : mine(f.c)) }; };
  const wear = (g, t, over = []) => ({ sleeve: g.sleeve || t.c, sleeveEnd: g.end, cuff: g.cuff, short: g.short, ar: B.ar.map(v => v + (g.pad || 0)), foreArt: g.foreArt, body: () => { O(B.mx, B.cy - 10 * B.k, 1); return over.reduce((a, fn) => { const d = fn(); return { sil: [...a.sil, d.d], art: a.art + d.art }; }, g.make()); } });
  const hd = you ? { parts: [], make: () => yourHead(B, F, { skin, hair, kind, cut: look.cut, grow: age < 2 ? 1 : age < 4 ? 2 : 4 }) } : head(B, F, { skin, hair, style: kind, beard: has.includes('beard'), tie: ['#A8482E', '#4F7A4C', '#5B83A8'][n % 3] });
  const g = (TOPS[top.kind] || TOPS.jumper)(bottom.kind === 'dungarees' ? { ...B, hem: B.hem - 4 } : B, top, skin), over = [...(bottom.kind === 'dungarees' ? [() => bibArt(B, bottom.c)] : []), ...(has.includes('apron') && !child ? [() => apronArt(B, look.apron || ['#7E8F78', '#A8705C', '#66788E'][(n + (look.hair || 0)) % 3])] : [])];
  const pair = (p, i = 1) => [[B.mx * 0.5 - p[0], p[1]], [B.mx * 0.5 + p[0] - 0.6 * i, p[1]]], two = v => [-v[0], v[0] - 0.4, v[1]];
  const o = { id, H: B.H, ...(child && { ink: 1, inner: 0.6 }), skin, hand: B.hand, sh: pair([B.sh, B.shy]), el: pair(B.el), wr: pair(B.wr), hip: two(B.hip), knee: two(B.knee), ankle: two(B.ankle), lr: B.lr, head: hd.make, neck: B.neck, extras: hd.parts,
    face: faceOf(B, F, { skin, hair, age, child, pale: look.pale, glasses: has.includes('glasses'), tash: has.includes('moustache') && !child, beard: has.includes('beard') && !child }), ...legs(bottom, feet), ...wear(g, top, over) };
  const coat = recolour(look.coat ? asKind(look.coat, { c: '#5E6670' }) : W.coat), C = (COATS[coat.kind] || COATS.wool)(B, coat, skin), out = {
    coat: { ...legs(bottom, coat.feet || { kind: 'boots', c: '#5C4438' }), ...wear(C, coat) } };
  if (!child) out.baby = { noArms: true, short: undefined, foreArt: null, extras: [...hd.parts, holding(B, g.sleeve || top.c, skin, { skin: pick(look.baby?.skin ?? look.skin ?? 2, skins), hair: pick(look.baby?.hair ?? 1, hairs) }, YOURS)] };
  if (you && age >= 4) { const f = W.first, t = recolour(f), G = FIRST[f.kind](B, { ...t, top: recolour(f.top) }, skin), s = () => ({ d: O(B.mx, B.shy + 8, 2), art: straps(B, mine(f.bag)) });
    out.school = { ...legs(recolour(f.bottom), f.feet), ...wear(G, f.top ? recolour(f.top) : t, [s]), extras: [satchel(B, mine(f.bag), f.cover && mine(f.cover))] }; }
  return makeFigure(o, out);
}
