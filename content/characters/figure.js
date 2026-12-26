// Turns one person's measurements into a figure on the standard skeleton.
// How joints are hidden: each limb has an ink part (outline of the whole limb, drawn far back) and a paint part (no outline at
// the joints, drawn in front). Two segments therefore share one outline however they bend.
import { measure, limb, hand, inkUnder, fill, both, line, S, O, INK, shade, mix, pen, brush } from './draw.js';

const join = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];

function build(o) {
  const parts = [], W = o.ink || 1.1, w = o.inner || 0.65;
  const add = (id, parent, pivot, z, fn) => { const m = measure(fn); parts.push({ id, parent, pivot, z, svg: m.svg || '<g/>', ext: m.ext }); };
  // A segment: `make` gives { sil, art }; the ink part follows its owner without needing a clip.
  const seg = (id, parent, pivot, zInk, z, make) => {
    let r; const m = measure(() => (r = make()).art), h = r.halo;
    // The engine rounds a drawing towards its alpha edge, which would light every joint as a ball. A rim of the same colour
    // just below the 0.5 cut is never seen but halves that slope. Keep the paint itself opaque: low alpha comes out darker.
    const rm = measure(() => h ? `<path fill-rule="evenodd" fill="${h[4]}" fill-opacity="0.48" d="${limb(h[0], h[1], h[2] + 4, h[3] + 4).d}${limb(h[0], h[1], h[2], h[3]).d}"/>` : ''), rim = rm.svg;
    parts.push({ id, parent, pivot, z, svg: m.svg ? `${rim}${m.svg}` : '<g/>', ext: h ? join(m.ext, rm.ext.map((v, k) => v + (k < 2 ? 2.2 : -2.2))) : m.ext });
    parts.push({ id: id + '_ink', parent: id, pivot, z: zInk, svg: r.sil.length ? inkUnder(r.sil, W) : '<g/>', ext: m.ext });
  };
  const solid = r => inkUnder(r.sil, W) + r.art;
  const { hip, knee, ankle, lr } = o;
  add('body', null, [0, hip[2]], 4, () => solid(o.body()));
  for (const [s, i] of [['R', 1], ['L', 0]]) {
    const hx = hip[i], kx = knee[i], ax = ankle[i], z = i ? 0 : 2, col = i ? shade(o.leg, 0.35) : o.leg, low = o.shin ? (i ? shade(o.shin, 0.35) : o.shin) : col;
    // `thigh` draws shorts or half a skirt; `skirt` puts both outlines at the back, so the two halves read as one piece.
    seg('leg' + s, 'body', [hx, hip[2]], o.skirt ? 0 : z, z + 1.1, () => {
      if (o.thigh) return o.thigh(i, [hx, hip[2]], [kx, knee[2]], w);
      const l = limb([hx, hip[2]], [kx, knee[2]], lr[0], lr[1], o.legBulge || 0);
      return { halo: [[hx, hip[2]], [kx, knee[2]], lr[0], lr[1], col], sil: [l.d], art: fill(l.d, col) + brush([[hip[2] + (knee[2] - hip[2]) * 0.74, Math.min(hx, kx) - lr[1] * 0.6, hx + lr[1] * 0.55]], col) + (o.plainShin && !o.legFolds ? '' : line(S([[hx + lr[0] * 0.75, hip[2] + (knee[2] - hip[2]) * 0.5], [hx + lr[0] * 0.1, hip[2] + (knee[2] - hip[2]) * 0.56]], false), w * 0.85) + line(S([[kx - lr[1] * 0.85, knee[2] - 1.6], [kx - lr[1] * 0.1, knee[2] - 0.2], [kx + lr[1] * 0.35, knee[2] - 1]], false), w * 0.85)) + (o.kneeArt ? o.kneeArt(i, kx, knee[2]) : '') };
    });
    seg('shin' + s, 'leg' + s, [kx, knee[2]], z, z + (o.skirt ? 1.05 : 1.2), () => {
      const l = limb([kx, knee[2]], [ax, ankle[2]], lr[1], lr[2], o.shinBulge || 0), foot = o.shoe(ax, i);
      const y = ankle[2] + lr[2] * 0.6, r = lr[2];
      return { halo: [[kx, knee[2]], [ax, ankle[2]], lr[1], lr[2], low], sil: [l.d, ...foot.sil], art: (foot.over ? '' : foot.art) + fill(l.d, low)
        + (o.plainShin ? '' : pen([[ax - r, y - 1], [ax, y + 0.9], [ax + r, y - 0.6]], w) + line(S([[ax - r * 0.5, y - 5], [ax + r * 0.2, y - 3.6], [ax + r * 0.8, y - 4.4]], false), w * 0.8))
        + (foot.over ? foot.art : '') };
    });
  }
  for (const [s, i] of [['R', 1], ['L', 0]]) {
    const sh = o.sh[i], el = o.el[i], wr = o.wr[i], [r0, r1, r2] = o.ar, col = o.sleeve, end = o.sleeveEnd ?? 0.93;
    seg('arm' + s, 'body', sh, 3, i ? 5 : 6, () => {
      if (o.noArms) return { sil: [], art: '' };
      const l = limb(sh, el, r0, r1);
      if (o.short) { // sleeve that stops on the upper arm
        const k = limb(sh, l.pt(o.short, 0), r0, r1 * 1.16), a = k.pt(1, 1.04), b = k.pt(1, -1.04), m = l.pt(o.short + 0.07, 0), d = S([[...k.pt(0, 1), 1], k.pt(0.5, 1.02), [...a, 1], m, [...b, 1], k.pt(0.5, -1.02), [...k.pt(0, -1), 1], [sh[0], sh[1] - r0]]);
        return { halo: [sh, el, r0 + 0.5, r1, col], sil: [l.d, d], art: fill(l.d, o.skin) + fill(limb(sh, l.pt(o.short * 0.6, 0), r0 + 0.5, r1 + 0.5).d, col) + fill(d, col) + line(S([a, m, b], false), w * 1.1) + line(k.side(i ? 1 : -1, 0.5, 1), w) + line(k.side(i ? -1 : 1, 0.55, 1), w) + (o.armArt ? o.armArt(i, l) : '') };
      }
      return { halo: [sh, el, r0, r1, col], sil: [l.d], art: fill(l.d, col) + line(l.side(i ? 1 : -1, 0.55, 0.96), w) + line(l.side(i ? -1 : 1, 0.62, 0.96), w)
        + brush([[(sh[1] + el[1]) / 2 + 3, el[0] - r1 * 0.5, el[0] + r1 * 0.45]], col) + pen([l.pt(0.86, i ? 0.95 : -0.95), l.pt(0.92, i ? 0.4 : -0.4), l.pt(0.88, 0)], w) };
    });
    seg('fore' + s, 'arm' + s, el, 3, i ? 5.1 : 6.1, () => {
      if (o.noArms) return { sil: [], art: '' };
      const l = limb(el, wr, r1, r2), h = hand(wr[0], wr[1] + r2 * 0.4, o.hand, o.skin, i ? -1 : 1, w);
      if (o.short) return { halo: [el, wr, r1, r2, o.skin], sil: [l.d, ...h.sil], art: h.art + fill(l.d, o.skin) };
      const c = l.pt(end, 0), k = limb(el, c, r1, (r1 + (r2 - r1) * end) * (o.cuff || 1.12));
      const e1 = k.pt(1, 1.02), e2 = k.pt(1, -1.02), rr = Math.hypot(e1[0] - c[0], e1[1] - c[1]);
      const mid = [c[0] + (wr[0] - el[0]) * 0.04, c[1] + rr * 0.55];
      const slv = S([[...k.pt(0, 1), 1], [...k.pt(0.5, 1.04), 0], [...e1, 1], mid, [...e2, 1], [...k.pt(0.5, -1.04), 0], [...k.pt(0, -1), 1]]);
      return { halo: [el, c, r1, r1, col], sil: [l.d, slv, O(el[0], el[1], r1), ...h.sil], art: (end < 0.8 ? fill(l.d, o.skin) + line(l.side(1, end, 1), w) + line(l.side(-1, end, 1), w) : '') + h.art
        + (end < 0.8 ? fill(limb(l.pt(0.8, 0), wr, r2 * 0.86, r2 * 0.8).d, o.skin) : '')
        + fill(O(el[0], el[1], r1), col) + fill(slv, col)
        + line(k.side(1, 0.2, 1), w) + line(k.side(-1, 0.2, 1), w)
        + line(S([e1, mid, e2], false), w * 1.15) + line(S([[e1[0], e1[1] - rr * 0.8], [mid[0], mid[1] - rr * 0.8], [e2[0], e2[1] - rr * 0.8]], false), w * 0.8)
        + (o.foreArt ? o.foreArt(i, k) : '') };
    });
  }
  add('head', 'body', o.neck, 8, () => solid(o.head()));
  for (const x of o.extras || []) add(x.id, x.parent, x.pivot, x.z, () => { const r = x.make(); return r.sil ? solid(r) : r.art; });
  let fe; const moods = {};
  for (const [m, fn] of Object.entries(o.face)) { const r = measure(fn); moods[m] = r.svg; fe = fe ? join(fe, r.ext) : r.ext; }
  parts.push({ id: 'face', parent: 'head', pivot: o.neck, z: 9, svg: '', moods, ext: fe });
  return parts;
}

// `wear` = { outfitName: { changed measurements } }. Only parts that really differ are swapped; boxes hold every version.
export function makeFigure(o, wear = {}) {
  const base = build(o), outfits = {};
  for (const [name, change] of Object.entries(wear)) {
    const swap = outfits[name] = {}, alt = build({ ...o, ...change });
    for (const p of alt) {
      let b = base.find(q => q.id === p.id);
      if (!b) base.push(b = { ...p, svg: '<g/>' });
      if (b.svg !== p.svg) { swap[p.id] = p.svg; b.ext = join(b.ext, p.ext); }
    }
    for (const b of base) if (!b.moods && !alt.some(p => p.id === b.id)) swap[b.id] = '<g/>';
  }
  const g = i => ({ part: i ? 'foreR' : 'foreL', at: [o.wr[i][0], o.wr[i][1] + o.hand * 0.9] });
  return { id: o.id, height: o.H, grips: { handL: g(0), handR: g(1) }, outfits,
    parts: base.map(({ ext: e, ...p }) => ({ ...p, box: e[0] > e[2] ? [p.pivot[0] - 1, p.pivot[1] - 1, 2, 2] : [e[0], e[1], e[2] - e[0], e[3] - e[1]].map(v => Math.round(v * 10) / 10) })) };
}

// The four moods. u = head height, x = middle of the face, top = crown. Brows, eyes and mouth all change, so it reads at 60 px.
export function makeFace({ x, top, u, skin, brow, bw = 0.055, child, nose, blush = true, under = '', over = '', lip, gap, tired, mouthY, bl = 0.1, ink = INK, eye = [1, 1], lid = 0, lift = 0 }) {
  const ey = top + u * (child ? 0.62 : 0.58), my = top + u * (mouthY || (child ? 0.845 : 0.82)), dark = '#2A1714', L = x - 0.15 * u, R = x + 0.15 * u, lw = Math.max(0.6, u * 0.024);
  const big = child ? 1.18 : 1.08;
  // eye = [width, height] of the open eye, lid = 1 soft upper lid, 2 lid with a lifted outer corner
  const [ew, eh] = eye, lids = k => lid ? [[L, -1], [R, 1]].map(([ex, s]) => line(S([[ex - s * 0.062 * u * ew, ey - 0.03 * u * eh * k], [ex + s * 0.01 * u, ey - 0.075 * u * eh * k], [ex + s * 0.078 * u * ew, ey - (lid > 1 ? 0.05 : 0.02) * u * eh * k]], false), lw * 1.1, dark)).join('') : '';
  const open = (dy = 0, k = 1) => [[L, -1], [R, 1]].map(([ex, s]) => fill(O(ex + s * 0.02 * u, ey, 0.05 * u * big * ew, 0.066 * u * big * k * eh), '#F4E9DA') + fill(O(ex, ey + dy * u, 0.04 * u * big * ew, 0.06 * u * big * k * eh), dark)).join('') + lids(k);
  // outer and inner brow heights, both measured up from the eye
  const brows = (o, i, m) => (o += lift, i += lift, m += lift, 0) || [[L, -1], [R, 1]].map(([ex, s]) => line(S([[ex + s * bl * u, ey - o * u], [ex + s * 0.01 * u, ey - m * u], [ex - s * bl * 0.75 * u, ey - i * u]], false), bw * u, brow)).join('');
  const cheeks = k => blush ? fill(O(L - 0.06 * u, ey + 0.15 * u, 0.075 * u * k, 0.05 * u * k), mix(skin, '#C8564A', 0.3)) + fill(O(R + 0.05 * u, ey + 0.15 * u, 0.06 * u * k, 0.05 * u * k), mix(skin, '#C8564A', 0.3)) : '';
  const bags = tired ? line(S([[L - 0.06 * u, ey + 0.1 * u], [L, ey + 0.115 * u], [L + 0.05 * u, ey + 0.1 * u]], false), lw * 0.6) + line(S([[R - 0.05 * u, ey + 0.1 * u], [R, ey + 0.115 * u], [R + 0.05 * u, ey + 0.1 * u]], false), lw * 0.6) : '';
  const lipPad = lip ? fill(O(x + 0.02 * u, my + 0.015 * u, 0.15 * u, 0.06 * u), lip) : '';
  const nz = line(S(nose, false), lw * 1.15, ink);
  const wrap = (eyes, mouth, k = 1) => under + cheeks(k) + bags + eyes + nz + lipPad + mouth + over;
  const mx = x + 0.02 * u, grin = (hw, dp) => {
    const d = S([[mx - hw * u, my - 0.035 * u, 1], [mx, my - 0.005 * u], [mx + hw * u, my - 0.035 * u, 1], [mx + hw * 0.62 * u, my + dp * 0.75 * u], [mx, my + dp * u], [mx - hw * 0.62 * u, my + dp * 0.75 * u]]);
    return both(d, '#5E2620', lw) + fill(S([[mx - hw * 0.72 * u, my - 0.012 * u, 1], [mx, my + 0.008 * u], [mx + hw * 0.72 * u, my - 0.012 * u, 1], [mx, my + dp * 0.42 * u]]), '#F4E9DA')
      + (gap ? fill(O(mx, my + 0.02 * u, 0.018 * u, 0.026 * u), '#5E2620') : '') + fill(O(mx, my + dp * 0.8 * u, hw * 0.34 * u, dp * 0.14 * u), '#C8685C');
  };
  return {
    asleep: () => wrap([L, R].map(e => line(S([[e - 0.07 * u, ey - 0.005 * u], [e, ey + 0.045 * u], [e + 0.07 * u, ey - 0.005 * u]], false), lw * 1.8, dark)).join('') + brows(0.11, 0.12, 0.145), line(S([[mx - 0.05 * u, my], [mx, my + 0.014 * u], [mx + 0.055 * u, my - 0.004 * u]], false), lw * 1.3, ink)),
    neutral: () => wrap(open() + brows(0.125, 0.135, 0.165), line(S([[mx - 0.095 * u, my - 0.004 * u], [mx, my + 0.018 * u], [mx + 0.1 * u, my - 0.016 * u]], false), lw * 1.25, ink)),
    happy: () => wrap([L, R].map(e => line(S([[e - 0.068 * u, ey + 0.03 * u], [e, ey - 0.045 * u], [e + 0.068 * u, ey + 0.03 * u]], false), lw * 1.7, dark)).join('') + brows(0.165, 0.175, 0.225), grin(0.18, 0.13), 1.2),
    sad: () => wrap(open(0.02, 0.8) + [[L, -1], [R, 1]].map(([e, s]) => line(S([[e - s * 0.06 * u, ey - 0.06 * u], [e, ey - 0.05 * u], [e + s * 0.075 * u, ey - 0.01 * u]], false), lw)).join('') + brows(0.085, 0.215, 0.16),
      line(S([[mx - 0.09 * u, my + 0.045 * u], [mx, my - 0.008 * u], [mx + 0.09 * u, my + 0.045 * u]], false), lw * 1.4, ink) + line(S([[mx - 0.03 * u, my + 0.075 * u], [mx + 0.03 * u, my + 0.075 * u]], false), lw * 0.8), 0.8),
    talk: () => wrap(open(0, 1.08) + brows(0.15, 0.165, 0.2), both(O(mx, my + 0.02 * u, 0.075 * u, 0.082 * u), '#5E2620', lw) + fill(O(mx, my + 0.065 * u, 0.045 * u, 0.026 * u), '#C8685C')),
  };
}
export { INK };
