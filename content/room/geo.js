// Small modelling kit: every room part is pushed into one vertex-coloured mesh per movable thing, so draw calls stay low.
// Positions: x and z are the middle of a part, y is its underside (box, lathe) unless noted. Angles in degrees.
const D = Math.PI / 180;
export const C = {
  plaster: '#EAD9C0', dado: '#5F8A83', rail: '#3F625E', floorA: '#BC977A', floorB: '#B08A6C', cut: '#F1E2C6', frame: '#F4E9DA', radiator: '#D9DCCB',
  linen: '#8FA9C4', roof: '#B08A66', beam: '#6F4A34', wood: '#A07C60', table: '#CFA27A', door: '#A65F4C', gramps: '#7A4B5A', sink: '#7E9FA0', kettle: '#B4472F',
  you: '#E0A526', shade: '#E8762D', shoe: '#7B4526', red: '#C8322B', blue: '#4C7FA6', brass: '#C9A24A', ink: '#3A2A24', stitch: '#F1E2C6', cream: '#F4E9DA',
  dark: '#2A1714', iron: '#4A4648', tape: '#E9D9BE', green: '#5E7F56', posy: '#C4627A', purple: '#7650A0', sage: '#8FA9A0', slate: '#4A5670', dad: '#4F7A4C',
};
export const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

export function makeKit(THREE) {
  const { Vector3: V, Matrix4: M } = THREE;
  const cache = new Map();
  const rgb = c => { let v = cache.get(c); if (!v) { const k = new THREE.Color(c); cache.set(c, v = [k.r, k.g, k.b]); } return v; };

  // Paint and plaster grain: one tileable 128 px noise, 0.6 m wide.
  function grain() {
    const n = 128, data = new Uint8Array(n * n * 4);
    const val = (x, y, f, s) => { const X = x / n * f, Y = y / n * f, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, h = (a, b) => hash((a % f) * 7.3 + (b % f) * 91.7 + s), e = t => t * t * (3 - 2 * t);
      return (h(i, j) * (1 - e(u)) + h(i + 1, j) * e(u)) * (1 - e(v)) + (h(i, j + 1) * (1 - e(u)) + h(i + 1, j + 1) * e(u)) * e(v); };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const v = 0.45 * val(x, y, 6, 1) + 0.3 * val(x, y, 16, 2) + 0.25 * val(x, y, 48, 3), k = (y * n + x) * 4;
      data[k] = data[k + 1] = data[k + 2] = 255 * (0.88 + 0.12 * v); data[k + 3] = 255;
    }
    const t = new THREE.DataTexture(data, n, n);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  }

  class Geo {
    constructor() { this.p = []; this.n = []; this.t = []; this.c = []; this.i = []; this.m = [new M()]; this.k = 1; }
    rnd() { return hash(this.k++); }
    push(x, y, z, ry = 0, rx = 0, rz = 0, s = 1) {
      const m = new M().makeRotationFromEuler(new THREE.Euler(rx * D, ry * D, rz * D, 'YXZ')).scale(new V(s, s, s)).setPosition(x, y, z);
      this.m.push(this.m.at(-1).clone().multiply(m)); return this;
    }
    pop() { this.m.pop(); return this; }
    at(x, y, z, ry, fn) { this.push(x, y, z, ry); fn(this); return this.pop(); }
    // P, N: arrays of [x,y,z]; T: triangles; col: hex, or one hex per vertex. Triangles turn themselves to match the normals.
    add(P, N, T, col, o = {}) {
      const base = this.p.length / 3, m = this.m.at(-1), nm = new THREE.Matrix3().getNormalMatrix(m), v = new V();
      const j = 1 + (this.rnd() - 0.5) * 2 * (o.v ?? 0.03), g = o.grain;
      P.forEach((p, a) => {
        const nn = N[a], ax = Math.abs(nn[0]), ay = Math.abs(nn[1]), az = Math.abs(nn[2]);
        const s = g ? [g === 'x' ? .3 : 3, g === 'y' ? .3 : 3, g === 'z' ? .3 : 3] : [1.7, 1.7, 1.7], q = p.map((e, b) => e * s[b] + (g ? base * .013 : 0));
        this.t.push(...(ax > ay && ax > az ? [q[2], q[1]] : ay > az ? [q[0], q[2]] : [q[0], q[1]]));
        v.set(...p).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
        const low = o.flat ? 1 : v.y < 0.1 && v.y > -0.05 ? 0.86 + v.y * 1.4 : 1, sh = o.shade ? o.shade(p, a) : 1;
        const k = rgb(Array.isArray(col) ? col[a] : col); this.c.push(k[0] * j * low * sh, k[1] * j * low * sh, k[2] * j * low * sh);
        v.set(...nn).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      });
      for (const [a, b, c] of T) {
        const A = P[a], B = P[b], E = P[c], u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [E[0] - A[0], E[1] - A[1], E[2] - A[2]];
        const x = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
        const d = x[0] * (N[a][0] + N[b][0] + N[c][0]) + x[1] * (N[a][1] + N[b][1] + N[c][1]) + x[2] * (N[a][2] + N[b][2] + N[c][2]);
        d < 0 ? this.i.push(base + a, base + c, base + b) : this.i.push(base + a, base + b, base + c);
      }
      return this;
    }
    // Bevelled block. 44 triangles, soft edges.
    box(w, h, d, x, y, z, col, o = {}) {
      const H = [w / 2, h / 2, d / 2], r = Math.min(o.r ?? 0.012, H[0] * .9, H[1] * .9, H[2] * .9), P = [], N = [], T = [];
      const id = (a, s) => a * 8 + (s[0] > 0) + (s[1] > 0) * 2 + (s[2] > 0) * 4, S = [-1, 1];
      for (let a = 0; a < 3; a++) for (let k = 0; k < 8; k++) {
        const s = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1];
        P.push(s.map((e, b) => e * (b === a ? H[b] : H[b] - r))); N.push([0, 1, 2].map(b => b === a ? s[a] : 0));
      }
      for (let a = 0; a < 3; a++) {
        const b = (a + 1) % 3, c = (a + 2) % 3, q = (i, j, k) => { const s = []; s[a] = i; s[b] = j; s[c] = k; return s; };
        for (const i of S) { const e = [q(i, -1, -1), q(i, 1, -1), q(i, 1, 1), q(i, -1, 1)].map(s => id(a, s)); T.push([e[0], e[1], e[2]], [e[0], e[2], e[3]]); }
        for (const i of S) for (const j of S) { const l = q(i, j, -1), m = q(i, j, 1), e = [id(a, l), id(a, m), id(b, m), id(b, l)]; T.push([e[0], e[1], e[2]], [e[0], e[2], e[3]]); }
      }
      for (let k = 0; k < 8; k++) T.push([k, 8 + k, 16 + k]);
      this.push(x, y + H[1], z, o.ry, o.rx, o.rz).add(P, N, T, col, o); return this.pop();
    }
    // Outline [[x,y],..] (convex, or nearly) pushed out by `d` along z with soft edges. Origin stays where the outline has it.
    plate(pts, d, x, y, z, col, o = {}) {
      const n = pts.length, r = o.r ?? 0.01, P = [], N = [], T = [], cx = pts.reduce((s, p) => s + p[0], 0) / n, cy = pts.reduce((s, p) => s + p[1], 0) / n;
      const on = pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let e = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; if (e[0] * (p[0] - cx) + e[1] * (p[1] - cy) < 0) e = [-e[0], -e[1]]; return e; });
      const ring = (inset, zz, f) => pts.forEach((p, i) => { P.push([p[0] - on[i][0] * inset, p[1] - on[i][1] * inset, zz]); N.push(f ? [0, 0, f] : [...on[i], 0]); });
      ring(r, d / 2, 1); ring(0, d / 2 - r, 0); ring(0, r - d / 2, 0); ring(r, -d / 2, -1);
      for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; T.push([k * n + i, k * n + j, k * n + n + j], [k * n + i, k * n + n + j, k * n + n + i]); }
      for (const t of THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(...p)), [])) T.push(t, t.map(e => e + 3 * n));
      this.push(x, y, z, o.ry, o.rx, o.rz).add(P, N, T, col, o); return this.pop();
    }
    // Turned shape: profile [[radius, y],..] from bottom to top.
    lathe(prof, x, y, z, col, o = {}) {
      const s = o.seg || 12, P = [], N = [], T = [], sn = [];
      for (let k = 0; k < prof.length - 1; k++) { const a = prof[k], b = prof[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; sn.push([(b[1] - a[1]) / l, -(b[0] - a[0]) / l]); }
      const mix = (a, b) => b && a[0] * b[0] + a[1] * b[1] > 0.55 ? [a[0] + b[0], a[1] + b[1]] : a;
      for (let k = 0; k < sn.length; k++) for (const [pt, nn] of [[prof[k], mix(sn[k], sn[k - 1])], [prof[k + 1], mix(sn[k], sn[k + 1])]])
        for (let i = 0; i <= s; i++) { const a = i / s * Math.PI * 2, l = Math.hypot(...nn); P.push([Math.cos(a) * pt[0], pt[1], Math.sin(a) * pt[0]]); N.push([Math.cos(a) * nn[0] / l, nn[1] / l, Math.sin(a) * nn[0] / l]); }
      for (let k = 0; k < sn.length; k++) for (let i = 0; i < s; i++) { const a = k * 2 * (s + 1) + i, b = a + s + 1; if (prof[k][0] > 0) T.push([a, a + 1, b + 1]); if (prof[k + 1][0] > 0) T.push([a, b + 1, b]); }
      this.push(x, y, z, o.ry, o.rx, o.rz).add(P, N, T, col, o); return this.pop();
    }
    ball(rx, ry, rz, x, y, z, col, o = {}) { // y = middle
      const s = new THREE.SphereGeometry(1, o.seg || 10, Math.ceil((o.seg || 10) * .7)), R = [rx, ry, rz]; return this.raw(s, x, y, z, col, { ...o, R });
    }
    raw(geo, x, y, z, col, o = {}) {
      const a = geo.attributes, R = o.R || [1, 1, 1], P = [], N = [], T = [], ix = geo.index.array;
      for (let k = 0; k < a.position.count; k++) { P.push([a.position.getX(k) * R[0], a.position.getY(k) * R[1], a.position.getZ(k) * R[2]]); const q = [a.normal.getX(k) / R[0], a.normal.getY(k) / R[1], a.normal.getZ(k) / R[2]], l = Math.hypot(...q) || 1; N.push(q.map(e => e / l)); }
      for (let k = 0; k < ix.length; k += 3) T.push([ix[k], ix[k + 1], ix[k + 2]]);
      geo.dispose(); this.push(x, y, z, o.ry, o.rx, o.rz).add(P, N, T, col, o); return this.pop();
    }
    tube(pts, r, col, o = {}) { // through points in room space
      const v = pts.map(p => new V(...p)), c = v.length === 2 ? new THREE.LineCurve3(...v) : new THREE.CatmullRomCurve3(v, o.closed);
      return this.raw(new THREE.TubeGeometry(c, v.length === 2 ? 1 : o.n || v.length * 4, r, o.rad || 6, o.closed), 0, 0, 0, col, o);
    }
    // Cloth or any curved sheet: f(u,v) -> [x,y,z], both faces drawn. col may be (u,v) -> hex.
    sheet(f, nu, nv, col, o = {}) {
      const P = [], N = [], T = [], K = [], e = 1e-3;
      for (const side of o.one ? [1] : [1, -1]) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const u = i / nu, v = j / nv, p = f(u, v), a = f(u + e, v), b = f(u, v + e), n = new V(a[0] - p[0], a[1] - p[1], a[2] - p[2]).cross(new V(b[0] - p[0], b[1] - p[1], b[2] - p[2])).normalize().multiplyScalar(side);
        P.push([p[0] + n.x * .002, p[1] + n.y * .002, p[2] + n.z * .002]); N.push([n.x, n.y, n.z]); K.push(typeof col === 'function' ? col(u, v) : col);
      }
      for (let s = 0; s < (o.one ? 1 : 2); s++) for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = s * (nu + 1) * (nv + 1) + j * (nu + 1) + i, b = a + nu + 1; T.push([a, a + 1, b + 1], [a, b + 1, b]); }
      return this.add(P, N, T, K, o);
    }
    // Flat drawing on a surface. face: 'z' (faces the viewer), 'x' (left wall, faces right), '-x' (right wall), 'y' (floor). lift = height off the surface.
    on(face, x, y, z, rot = 0, s = 1) {
      const r = { z: [0, 0], x: [90, 0], '-x': [-90, 0], y: [0, -90] }[face];
      this.push(x, y, z, r[0], r[1]); return this.push(0, 0, 0, 0, 0, rot, s);
    }
    off() { this.pop(); return this.pop(); }
    fill(pts, col, lift = .002, o = {}) {
      const n = [0, 0, 1]; return this.add(pts.map(p => [p[0], p[1], lift]), pts.map(() => n), THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(...p)), []), col, { flat: 1, ...o });
    }
    rect(x, y, w, h, col, lift, o) { return this.fill([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], col, lift, o); }
    disc(x, y, r, col, lift, o = {}) { const n = o.n || 14; return this.fill(Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * r, y + Math.sin(i / n * 6.2832) * r * (o.sq || 1)]), col, lift, o); }
    line(pts, w, col, lift = .003, o = {}) {
      const P = [], T = [], n = pts.length;
      pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2];
        P.push([p[0] + q[0], p[1] + q[1], lift], [p[0] - q[0], p[1] - q[1], lift]); if (i) T.push([i * 2 - 2, i * 2 - 1, i * 2 + 1], [i * 2 - 2, i * 2 + 1, i * 2]); });
      return this.add(P, P.map(() => [0, 0, 1]), T, col, { flat: 1, ...o });
    }
    // Running stitch along a drawn path: the family's mend.
    stitch(pts, lift = .004, col = C.stitch, w = .005) {
      for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / .026));
        for (let k = 0; k < n; k++) { const p = f => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; this.line([p((k + .18) / n), p((k + .8) / n)], w, col, lift); } }
      return this;
    }
    patch(x, y, w, h, col, lift = .003, rot = 4) {
      this.push(x, y, 0, 0, 0, rot).rect(-w / 2, -h / 2, w, h, col, lift); const a = w / 2 - .009, b = h / 2 - .009;
      return this.stitch([[-a, -b], [a, -b], [a, b], [-a, b], [-a, -b]], lift + .002).pop();
    }
    tack(x, y, z, r = .008) { return this.ball(r, r, r, x, y, z, C.brass, { seg: 6 }); }
    build(px = 0, py = 0, pz = 0) {
      const g = new THREE.BufferGeometry(), p = this.p;
      if (px || py || pz) for (let k = 0; k < p.length; k += 3) { p[k] -= px; p[k + 1] -= py; p[k + 2] -= pz; }
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i);
      return g;
    }
  }
  return { Geo, grain };
}
// Outline helpers. rr: rounded rectangle from (0,0) with one radius per corner [bottom left, bottom right, top right, top left].
export function rr(w, h, r) {
  const o = [], c = [[r[0], r[0], 180, r[0]], [w - r[1], r[1], 270, r[1]], [w - r[2], h - r[2], 0, r[2]], [r[3], h - r[3], 90, r[3]]];
  for (const [x, y, a, q] of c) { const n = q > .05 ? 5 : q > 0.004 ? 2 : 0; for (let i = 0; i <= n; i++) { const t = (a + (n ? i / n * 90 : 0)) * D; o.push([x + Math.cos(t) * q, y + Math.sin(t) * q]); } }
  return o;
}
