// Drawing helpers: smooth ink-and-gouache shapes as SVG path strings. Pure strings and numbers.
// Every shape reports its extent, so a part's box is always big enough (see `measure`).
export const INK = '#3A2A24';
const n = v => Math.round(v * 100) / 100;
let ext = null;
const see = (x, y, m = 2.4) => { if (ext) { ext[0] = Math.min(ext[0], x - m); ext[1] = Math.min(ext[1], y - m); ext[2] = Math.max(ext[2], x + m); ext[3] = Math.max(ext[3], y + m); } };
export function measure(fn) {
  const keep = ext; ext = [1e9, 1e9, -1e9, -1e9];
  const svg = fn(), e = ext; ext = keep;
  return { svg, ext: e };
}
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * t)); };
export const shade = (c, k = 1) => { const s = rgb('#DCD2D6'); return hex(rgb(c).map((v, i) => v * (1 - (1 - s[i] / 255) * k * 1.25))); };

// Smooth curve through points. A third value of 1 makes that point a corner.
export function S(p, closed = true) {
  p.forEach(q => see(q[0], q[1]));
  const N = p.length, at = i => closed ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))];
  let d = `M${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), l = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const tan = (u, v, w) => { if (v[2]) return [0, 0]; const L = Math.hypot(w[0] - u[0], w[1] - u[1]) || 1; return [(w[0] - u[0]) / L * l * 0.36, (w[1] - u[1]) / L * l * 0.36]; };
    const t1 = tan(a, b, c), t2 = tan(b, c, e);
    d += `C${n(b[0] + t1[0])} ${n(b[1] + t1[1])} ${n(c[0] - t2[0])} ${n(c[1] - t2[1])} ${n(c[0])} ${n(c[1])}`;
  }
  return d + (closed ? 'Z' : '');
}
export const O = (x, y, rx, ry = rx) => { see(x - rx, y - ry); see(x + rx, y + ry); return `M${n(x - rx)} ${n(y)}a${n(rx)} ${n(ry)} 0 1 0 ${n(rx * 2)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-rx * 2)} 0Z`; };
export const fill = (d, c) => `<path d="${d}" fill="${c}"/>`;
export const line = (d, w = 0.65, c = INK, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const both = (d, c, w = 0.65) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const stitch = (p, c = '#F1E2C6', w = 0.5) => line(S(p, false), w, c, 'stroke-dasharray="1.5 1.2"');
// One outline round several shapes together: this is what hides seams.
export const inkUnder = (sil, w) => `<g fill="${INK}" stroke="${INK}" stroke-width="${w * 2}" stroke-linejoin="round" transform="translate(${n(w * 0.12)} ${n(w * 0.24)})">${sil.map(d => `<path d="${d}"/>`).join('')}</g>`;

// Rounded limb from a to b. Ends are half circles centred on the joints, so segments turn without gaps.
export function limb(a, b, ra, rb, bulge = 0) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [-u[1], u[0]];
  const pt = (t, s) => { const r = ra + (rb - ra) * t + bulge * 4 * t * (1 - t); return [a[0] + u[0] * L * t + v[0] * r * s, a[1] + u[1] * L * t + v[1] * r * s]; };
  const q = (t, s) => pt(t, s).map(n).join(' ');
  see(a[0] - ra, a[1] - ra); see(a[0] + ra, a[1] + ra); see(b[0] - rb, b[1] - rb); see(b[0] + rb, b[1] + rb); see(...pt(0.5, 1)); see(...pt(0.5, -1));
  const d = `M${q(0, 1)}L${q(0.25, 1)}L${q(0.5, 1)}L${q(0.75, 1)}L${q(1, 1)}A${n(rb)} ${n(rb)} 0 0 0 ${q(1, -1)}L${q(0.75, -1)}L${q(0.5, -1)}L${q(0.25, -1)}L${q(0, -1)}A${n(ra)} ${n(ra)} 0 0 0 ${q(0, 1)}Z`;
  return { d, pt, side: (s, t0, t1) => S([pt(t0, s), pt((t0 + t1) / 2, s), pt(t1, s)], false) };
}
// Hand hanging down from the wrist. dir 1 = thumb to the right.
export function hand(x, y, h, skin, dir = 1, w = 0.65) {
  const P = a => a.map(([u, v]) => [x + u * h * dir, y + v * h]);
  const palm = S(P([[-0.34, -0.25], [-0.5, 0.35], [-0.5, 0.95], [-0.26, 1.34], [0.14, 1.4], [0.4, 1.1], [0.46, 0.5], [0.34, -0.25]]));
  const thumb = S(P([[0.22, 0.0], [0.6, 0.22], [0.86, 0.66], [0.74, 0.96], [0.52, 0.84], [0.3, 0.6]]));
  return { sil: [palm, thumb], art: both(palm, skin, w) + both(thumb, skin, w) + fill(O(x + 0.2 * h * dir, y + 0.38 * h, 0.2 * h, 0.24 * h), skin)
    + line(S(P([[-0.2, 0.86], [-0.17, 1.26]]), false), w * 0.8) + line(S(P([[0.1, 0.84], [0.12, 1.28]]), false), w * 0.8) };
}
// Pen line that swells in the middle and thins at both ends. Used for folds and other short inner lines.
export function pen(p, w = 0.65, c) {
  if (c || p.length > 3 || w > 0.72) return line(S(p, false), w, c);
  const a = p[0], b = p[p.length - 1], m = p[1] === b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : p[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const o = Math.min(w * 1.1, L * 0.12), up = [m[0] + (b[1] - a[1]) / L * o, m[1] - (b[0] - a[0]) / L * o];
  return `<path d="${S([[a[0], a[1], 1], m, [b[0], b[1], 1], up])}" fill="${INK}" stroke="${INK}" stroke-width="${n(w * 0.62)}" stroke-linejoin="round"/>`;
}
// Dry brush: a few uneven strokes of a slightly deeper tone, always the same for the same place. rows = [y, xLeft, xRight].
export function brush(rows, c, k = 0.34) {
  const col = shade(c, k), r = i => { const v = Math.sin(i * 127.1 + rows[0][0] * 3.7) * 43758.5; return v - Math.floor(v); };
  let out = '', i = 1;
  for (const [y, x0, x1] of rows) for (let x = x0; x < x1; i++) { const l = 3.5 + r(i) * 5, y2 = y + (r(i + 50) - 0.5) * 3; if (r(i + 99) > 0.25) out += line(S([[x, y2 + l * 0.5], [x + 0.8, y2], [x + 1.4, y2 - l * 0.5]], false), 1.1 + r(i + 20) * 1.1, col); x += 1.9 + r(i + 70) * 1.4; }
  return out;
}
