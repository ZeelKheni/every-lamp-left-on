// The living lower strip: `out` at work below the home, somebody passing, and in the United Kingdom a shop that answers.
// These people are only seen in the wide and street views. Cards never move them; a tap reaches them like anybody else.
import * as THREE from '../../vendor/three.module.js';

const IDLE = { small: 'idle_mum', tall: 'idle_dad', round: 'idle_gramps', kid: 'idle_posy' }, WALK = { tall: 'walk_dad', round: 'walk_gramps', kid: 'walk_posy' };
const WORK = [null, 'kneel', 'talk', 'lift', 'lean', 'sing', 'wave']; // what out does down there, a new thing each year
export const UK_LOW = { anchors: { low_a: [-0.9, -1.9, 3.3], low_b: [0.75, -1.9, 3.3] }, objects: { low_door: [-0.05, -1.25, 2.95], low_light: [0.52, -0.72, 3.06], low_sign: [1.15, -1.1, 2.95] } };

// Shutter, bell and keys for the Tarrant shop front, which the room itself draws as one piece.
export function createShop(scene) {
  const g = new THREE.Group(), mat = c => new THREE.MeshLambertMaterial({ color: c }), add = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); g.add(m); return m; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const zone = (id, w, h, x, y) => { const m = new THREE.Mesh(box(w, h, 0.02), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, 3.07); m.userData.id = id; g.add(m); };
  zone('low_door', 0.9, 1.35, -0.05, -1.25); zone('low_light', 0.24, 0.3, 0.52, -0.74); zone('low_sign', 1.1, 1.0, 1.15, -1.08);
  const bell = new THREE.Group(); bell.position.set(0.52, -0.62, 3.04);
  const cup = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8, 0, 7, 0, 1.7), mat('#C79A4B')); cup.position.y = -0.1; const arm = new THREE.Mesh(box(0.012, 0.08, 0.012), mat('#3E4A4A')); arm.position.y = -0.03; bell.add(cup, arm); g.add(bell);
  const shut = add(box(1.12, 0.96, 0.02), '#56625f', 1.15, -1.08, 2.985); for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(box(1.12, 0.014, 0.012), mat('#414d4b')); s.position.set(0, -0.4 + i * 0.13, 0.014); shut.add(s); }
  scene.add(g);
  let moves = {};
  return {
    group: g,
    show(on, closed) { g.visible = on; shut.visible = on && closed; },
    react(id) { moves[id] = 0; return id === 'low_door' ? 'door' : id === 'low_light' ? 'cups' : shut.visible ? 'rattle' : 'keys'; },
    update(dt) {
      for (const id in moves) {
        const t = moves[id] += dt, e = Math.exp(-t * 3.5);
        if (id === 'low_light') bell.rotation.z = Math.sin(t * 22) * 0.6 * e;
        if (id === 'low_door') bell.rotation.z = Math.sin(t * 16) * 0.25 * e;
        if (id === 'low_sign') { shut.position.y = -1.08 + Math.abs(Math.sin(t * 24)) * 0.03 * e; }
        if (t > 1.6) delete moves[id];
      }
    },
  };
}

// k = { figures, scene, art(def, outfit), make(who, art), pick(who, age, state), anchors(), objects(), group(), drop(who), calm, full }
export function createStreet(k) {
  const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0);
  let ground = null, turn = 0, walker = null;
  // Where the path lies in front of this home, measured on the room itself.
  function path() {
    if (ground !== null) return ground;
    const ys = [];
    for (let x = -1.6; x <= 1.7; x += 0.4) { ray.set(new THREE.Vector3(x * k.side(), 0.4, 3.6), down); const h = ray.intersectObject(k.group(), true).find(i => i.object.material.visible !== false && i.object.material.depthWrite); if (h && h.point.y < -1) ys.push(h.point.y); }
    ys.sort((a, b) => a - b); return ground = ys.length ? ys[ys.length >> 1] : -1.9;
  }
  const alive = (who, f) => k.figures.get(who) === f;
  return {
    moved() { ground = null; },
    tick(dt) {
      if (!walker) return; const { f, left } = walker;
      if (!alive('passer', f)) { walker = null; return; }
      walker.t += dt; const s = walker.t / 9; f.root.x = (left ? 1 : -1) * (2.9 - 5.8 * Math.max(0, s));
      if (s >= 1) { walker = null; k.drop('passer'); }
    },
    // Comes after the scene is set, so nobody waits for it.
    async fill(spec, state, live) {
      const below = String(spec.view).startsWith('street');
      if (spec.view !== 'wide' && !below) return;
      const cast = spec.cast.map(c => c.who), busy = spec.cast.map(c => c.at), woven = !!state.looks, age = state.age;
      const who = woven ? 'out' : ['gramps', 'mum', 'posy'].find(p => !cast.includes(p)), A = k.anchors();
      const at = busy.includes('low_a') ? 'low_b' : 'low_a';
      if (who && !cast.includes(who) && !(busy.includes('low_a') && busy.includes('low_b'))) {
        const def = k.pick(who, age, state), art = def && await k.art(def); if (!live()) return;
        if (art) {
          const f = k.make(who, art), base = woven ? state.looks[who].base : { gramps: 'round', mum: 'small', posy: 'kid' }[who];
          f.pose = (woven ? WORK[age] : age % 2 ? 'lean' : null) || IDLE[base] || 'idle'; f.play(f.pose); f.faceLeft = age % 2 === 0; f.root.set(...A[at]); f.ambient = true;
        }
      }
      if (below || !k.full() || k.calm() || k.figures.size > 5) return;
      // One passer-by in each scene (never in front of a scene that plays down there): four faces for a life, drawn once and kept.
      const n = turn++ % 4, seed = (state.looks ? state.looks.you.top + state.looks.main.skin : 3) + n * 3;
      const look = { base: ['tall', 'small', 'round', 'small'][n], skin: seed % 8, hair: n === 2 ? 5 : seed % 5, style: ['crop', 'bob', 'side', 'bun'][(seed + n) % 4], top: seed % 6, sex: n % 2 ? 'she' : 'he' };
      const art = await k.art(k.pick('passer', age, { ...state, country: state.country || 'us', looks: { passer: look, you: {} } }), 'coat'); if (!live()) return;
      const f = k.make('passer', art), left = n % 2 === 1, y = path(); f.ambient = true; f.pose = WALK[look.base] || 'walk'; f.play(f.pose); f.faceLeft = left; f.root.set(left ? 2.9 : -2.9, y, 3.62);
      walker = { f, left, t: -1 - n };
    },
  };
}
