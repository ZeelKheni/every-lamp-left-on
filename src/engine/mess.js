// What a prank leaves on the floor until one scene after the next birthday. One small mesh at a time, and one draw call.
import * as THREE from '../../vendor/three.module.js';

const M = {
  band: [[-0.66, 2.55, 1.5], b => { // pot lids, a pan and a spoon
    b.disc(0.13, 0, 0, '#AEB6B8', 0.018).disc(0.1, 0, 0, '#C9CFCF', 0.026).ball(0.02, 0, 0.04, 0, '#3B3035').disc(0.1, 0.25, 0.1, '#A8483C', 0.016).ball(0.017, 0.25, 0.034, 0.1, '#F1E6D0');
    b.bar(0.24, 0.02, 0.022, 0.08, 0.26, 25, '#B98F5F').ball(0.034, -0.05, 0.022, 0.31, '#B98F5F', 0.5); }],
  stir: [[-0.62, 2.55, 1.5], b => { // soup that got away, and the spoon in it
    b.disc(0.15, 0, 0, '#B5562F', 0.006, 1.35).disc(0.07, 0.24, 0.06, '#B5562F', 0.006).disc(0.035, -0.23, 0.1, '#C46A3C', 0.006).disc(0.03, 0.12, 0.17, '#C46A3C', 0.006).disc(0.025, -0.1, -0.13, '#B5562F', 0.006);
    b.bar(0.26, 0.02, 0.022, 0.05, 0.03, -32, '#B98F5F').ball(0.036, -0.08, 0.022, 0.1, '#A67B4C', 0.5); for (const [x, z] of [[-0.05, -0.04], [0.09, -0.05], [0.24, 0.07]]) b.ball(0.02, x, 0.016, z, '#E0A040', 0.6); }],
  wall: [[-0.6, 2.5, 2.1], b => { // crayons, one of them stepped on
    [['#B4392A', 0, 0, 20], ['#4C7FA6', 0.1, 0.1, -50], ['#5E7F56', -0.1, 0.12, 80], ['#E0B040', 0.03, 0.2, 5]].forEach(([k, x, z, r]) => b.bar(0.12, 0.026, 0.026, x, z, r, k)); b.disc(0.05, 0.17, 0.02, '#B4392A', 0.006, 1.6).bar(0.05, 0.024, 0.02, 0.15, 0.0, 70, '#B4392A'); }],
  bath: [[0.12, 1.75, 1.5], b => { // a puddle, wet feet leaving it, a cloth nobody hung up
    b.disc(0.2, 0, 0, '#A9C6CE', 0.006, 1.3).disc(0.12, 0.2, 0.08, '#A9C6CE', 0.0065); for (let i = 0; i < 4; i++) { const x = -0.3 - i * 0.13, z = 0.1 + (i % 2) * 0.09; b.disc(0.032, x, z, '#A9C6CE', 0.006, 1.5); b.disc(0.014, x - 0.055, z, '#A9C6CE', 0.006); }
    b.ball(0.085, 0.3, 0.02, -0.08, '#F1E6D0', 0.35).ball(0.06, 0.38, 0.02, -0.02, '#D98C7A', 0.4); }],
};
function build(draw) { // simple shapes joined into one, painted by corner
  const list = [], c = new THREE.Color();
  const add = (g, k, x, y, z, ry = 0) => { g.rotateY(ry * Math.PI / 180); g.translate(x, y, z); c.set(k); const n = g.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(col, i * 3); list.push([g, col]); return b; };
  const b = {
    disc: (r, x, z, k, h, sx = 1) => add(new THREE.CylinderGeometry(r * 0.94, r, h, 18).scale(sx, 1, 1), k, x, h / 2, z),
    ball: (r, x, y, z, k, sy = 1) => add(new THREE.SphereGeometry(r, 9, 6).scale(1, sy, 1), k, x, y, z),
    bar: (l, h, d, x, z, ry, k) => add(new THREE.BoxGeometry(l, h, d), k, x, h / 2, z, ry),
  };
  draw(b);
  const pos = [], nor = [], col = [], ix = []; let base = 0;
  for (const [g, k] of list) { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); col.push(...k); for (const i of g.index.array) ix.push(i + base); base += g.attributes.position.count; g.dispose(); }
  const g = new THREE.BufferGeometry();
  for (const [name, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, 3));
  return g.setIndex(ix);
}
export function createMess(scene) {
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.visible = false; mesh.receiveShadow = true; mesh.raycast = () => {}; scene.add(mesh);
  let now = null;
  return {
    show(id) {
      if (id === now) return; now = id; mesh.visible = !!M[id]; if (!mesh.visible) return;
      const [[x, z, s], draw] = M[id]; mesh.geometry.dispose(); mesh.geometry = build(draw); mesh.position.set(x, 0.014, z); mesh.scale.setScalar(s);
    },
  };
}
