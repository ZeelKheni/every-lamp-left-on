// Shared runtime for the woven countries (us, it, jp). A kit gives a list of parts and facts; this makes the room.
// Extra room state read here (without it the room is plain):
//   want: { id: 'w_stall', state: 0 | 1 | 2 | 'true' | 'away' }, shape: 'ring', branch: 'a' | 'b' | 'none'   a sign shows from age 2
// Extra methods: pulseWant(1 | -1) = the want object glows or droops for 1 s; setState as usual.
import { makeKit, C } from '../../room/geo.js';
import { parts as ukParts, suitcase, useThree } from '../../room/parts.js';
import { wantParts } from './wants.js';
import { shapeParts, shapeProps } from './shapes.js';
import { sceneProps, scenePropIds, portraits } from './scene-props.js';
import { pickFigure } from '../../characters/index.js';

// Names as in tuning.weave.props, then a few spare ones. Each kit makes instrument, treasure, treat, meal and toy itself.
export const props = ['phone', 'cards_old', 'chip', 'tin', 'photos', 'instrument', 'seedling', 'twig', 'clock', 'letters', 'envelope', 'stone', 'coat_kin', 'bag', 'glasses', 'cloth_warm', 'treat', 'meal', 'toy', 'treasure', 'suitcase', 'trowel', 'scarf', 'split_step', 'root', ...scenePropIds];
export const marks = ['handprints', 'drawing', 'drawing_bed', 'drawing_frame', 'drawing_painted', 'droopy_plant'];

// Build something with other colours in place of the shared ones. The first room is never touched: colours go back at once.
export function tint(map, fn) { const old = { ...C }; Object.assign(C, map); try { return fn(); } finally { Object.assign(C, old); } }
// Take a finished part of the first room, recoloured and moved by d.
export function reuse(name, map = {}, d = [0, 0, 0]) {
  const [n, pivot, key, build, o] = ukParts.find(p => p[0] === name);
  return [n, [0, 1, 2].map(i => (pivot || [0, 0, 0])[i] + d[i]), key, (g, c) => tint(map, () => { g.push(...d); build(g, c); g.pop(); }), o];
}

const swing = (t, f, k = 4) => Math.sin(t * f) * Math.exp(-t * k);
const quiet = () => {};

// kit: { parts, slots, lamp:[x,y,z], anchors, objects, targets:[[id,x,y,z,r]], instrument(g), treasure(g), shut(node, amount), react:{id:(tools,n)=>sound} }
export function buildRoom(THREE, kit) {
  useThree(THREE);
  const { Geo, grain } = makeKit(THREE); Geo.prototype.THREE = THREE; const group = new THREE.Group(), nodes = {}, map = grain();
  const lambert = o => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
  const M = {
    solid: lambert({ map }), shade: lambert({ map, emissive: '#FF8A2A', emissiveIntensity: 1 }), glow: lambert({ emissive: '#FFB45A', emissiveIntensity: 0 }),
    bulb: lambert({ emissive: '#FFD08A', emissiveIntensity: 0 }), sky: new THREE.MeshBasicMaterial({ vertexColors: true }), want: lambert({ map, emissive: '#FFB45A', emissiveIntensity: 0 }),
    glass: lambert({ transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide }),
    veil: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .24 }), // depth is written, so overlapping leaves do not add up
  };
  M.shade2 = M.glow;
  for (const [name, pivot, key, build, o = {}] of [...kit.parts, ...wantParts(kit), ...shapeParts(kit)]) {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), M[o.mat || 'solid']);
    mesh.name = name; mesh.castShadow = o.cast !== false; mesh.receiveShadow = !o.mat || o.mat === 'want';
    if (o.id !== null) mesh.userData.id = o.id || name; else if (o.mat === 'veil') mesh.raycast = quiet;
    if (pivot) mesh.position.set(...pivot);
    nodes[name] = { mesh, key, build, pivot: pivot || [0, 0, 0], last: null, home: mesh.position.clone() };
  }
  function show(name, c) {
    const n = nodes[name], k = String(n.key(c));
    if (k === n.last) return;
    n.last = k;
    const g = new Geo(); n.build(g, c); n.mesh.geometry.dispose();
    if (!g.p.length) { group.remove(n.mesh); n.mesh.geometry = new THREE.BufferGeometry(); return; }
    n.mesh.geometry = g.build(...n.pivot); group.add(n.mesh);
  }
  show('shell', {}); show('strip', derive({})); // the engine measures the house before the first state arrives
  const unseen = new THREE.MeshBasicMaterial({ visible: false });
  for (const [id, x, y, z, r, sx = 1] of kit.targets || []) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), unseen); m.position.set(x, y, z); m.scale.x = sx; m.userData.id = id; group.add(m); }

  function derive(s) {
    const has = new Set(s.marks || []), stage = Number(String(s.ageStage || 'S0').slice(1)) || 0, age = s.age || 0, w = s.want || {}, want = w.state === 'true' || w.state === true ? { ...w, state: 3 } : w.id && w.state ? w : {};
    const sign = age >= 2 && s.shape && (s.branch === 'a' || s.branch === 'b') ? `${s.shape}_${s.branch}` : '';
    return { ...s, age, marks: has, stage, jar: s.jar || 0, pencilMarks: s.pencilMarks || 0, low: s.money === 'low', high: s.money === 'high', dark: s.time === 'dusk' || s.time === 'night', sign, want,
      stay: false, go: false, none: true, stay2: false, go2: false, stay4: false, go4: false, stay23: false, prints: has.has('handprints'), button: has.has('button'), drawn: !!s.drawing };
  }
  let c = null, lampOn = true, shut = 1, shutTo = 1, open = 0, openTo = 0, pulse = null;
  const lampPosition = new THREE.Vector3(...kit.lamp);
  function setState(s) {
    const first = !c; c = derive(s);
    for (const name in nodes) show(name, c);
    shutTo = { warm: 1, flat: 1.3, tense: 2.05 }[c.mood] || 1; openTo = { spring: .3, summer: 1 }[c.season] || 0;
    if (first) { shut = shutTo; open = openTo; }
    M.bulb.emissiveIntensity = c.dark ? (c.low ? .6 : 1.1) : .08; M.glow.emissiveIntensity = c.dark ? .9 : .05;
  }
  const live = new Map();
  const run = (name, d, fn, end) => { const old = live.get(name); if (old && old.end) old.end(); live.set(name, { t: 0, d, fn, end }); };
  const node = n => nodes[n] && nodes[n].mesh;
  const move = (name, d, fn) => { const m = node(name); if (!m) return; const h = nodes[name].home; run(name, d, t => fn(m, t, h), () => { m.position.copy(h); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); }); };
  const sway = (name, f, a, axis = 'z', d = .8) => move(name, d, (m, t) => { m.rotation[axis] = swing(t, f, 5) * a; });
  const hop = (name, a = .05, d = .5) => move(name, d, (m, t, h) => { m.position.y = h.y + Math.abs(Math.sin(t * 15)) * a * Math.max(0, 1 - t / d); });
  const squash = (name, a = .06) => move(name, .7, (m, t) => { m.scale.y = 1 - a * Math.exp(-t * 7) * Math.abs(Math.cos(t * 16)) * Math.min(1, t * 30); });
  const tools = { move, sway, hop, squash, swing, node, run };
  const REACT = {
    door: () => (move('door', .8, (m, t) => { m.rotation.y = -Math.abs(swing(t, 34, 5)) * .09; }), 'door'),
    lamp: () => (sway('lamp', 16, .05), sway('shade', 16, .05), 'lamp'),
    sink: () => (squash('sink', .02), 'soft'), cooker: () => (sway('cooker', 40, .008), 'lamp'),
    kettle: () => (move('kettle', 1.2, (m, t, h) => { const k = Math.max(0, 1 - t / 1.1); m.rotation.z = Math.sin(t * 46) * .06 * k; m.position.y = h.y + Math.abs(Math.sin(t * 23)) * .012 * k; }), 'kettle'),
    jar: () => (sway('jar', 32, .16), sway('jarglass', 32, .16), 'coins'), treasure: () => (move('treasure', 1, (m, t) => { m.rotation.y = swing(t, 14, 3) * .3; m.rotation.z = swing(t, 26, 4) * .05; }), 'clank'),
    window: () => (sway('window', 60, .004), 'soft'), sill: () => (hop('sill', .02), 'soft'), radiator: () => (hop('radiator', .012), 'clank'),
    chair: () => (sway('chair', 6, .05, 'x', 1.5), 'soft'), table: () => (hop('cups', .04), squash('table', .012), 'knock'),
    bulb: () => { for (const n of ['bulb', 'bulbglass']) move(n, 4, (m, t) => { m.rotation.z = Math.sin(t * 3.6) * Math.exp(-t * .8) * .07; }); return 'soft'; },
    wall_right: () => (sway('flap', 26, .5, 'x'), 'paper'), hook: () => (sway('hook', 9, .22, 'x', 1.6), 'soft'), rack: () => (hop('rack', .03), 'knock'), frame_marks: () => 'pencil',
    bed: () => (squash('bed', .1), sway('mobile', 5, .9, 'y', 2.5), 'soft'),
    plant: () => (move('plant', 1.1, (m, t) => { m.rotation.z = swing(t, 12, 3.4) * .14; }), 'soft'),
    toys: n => { const l = Object.keys(nodes).filter(k => k.startsWith('toy_')); if (l.length) hop(l[n % l.length], .16, .8); return n % 2 ? 'knock' : 'soft'; },
    low_door: () => (move('low_door', .8, (m, t) => { m.rotation.y = -Math.abs(swing(t, 30, 5)) * .12; }), 'door'), low_light: () => (sway('low_light', 9, .12, 'z', 1.2), 'lamp'), low_sign: () => (sway('low_sign', 20, .05), 'knock'),
    ...kit.react,
  };
  // A drawing of you as you look today, on one flat card. The picture arrives a moment later, as an SVG image.
  function portrait({ x = 0, y = 0, z = 0 }) {
    const def = pickFigure('you', c.age, c), parts = [...def.parts].sort((a, b) => a.z - b.z), e = [1e9, 1e9, -1e9, -1e9];
    for (const { box: b } of parts) { e[0] = Math.min(e[0], b[0]); e[1] = Math.min(e[1], b[1]); e[2] = Math.max(e[2], b[0] + b[2]); e[3] = Math.max(e[3], b[1] + b[3]); }
    const w = e[2] - e[0], h = e[3] - e[1], px = 5, canvas = document.createElement('canvas'), map = new THREE.CanvasTexture(canvas), img = new Image();
    canvas.width = Math.ceil(w * px); canvas.height = Math.ceil(h * px); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    const mat = new THREE.MeshLambertMaterial({ map, alphaTest: .5, side: THREE.DoubleSide }), m = new THREE.Mesh(new THREE.PlaneGeometry(w / 100, h / 100), mat), g = new THREE.Group();
    img.onload = () => { canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height); map.needsUpdate = true; };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="${e[0]} ${e[1]} ${w} ${h}">${parts.map(p => p.moods ? p.moods.neutral : p.svg).join('')}</svg>`);
    mat.addEventListener('dispose', () => map.dispose());
    m.position.set((e[0] + e[2]) / 200 + x, -(e[1] + e[3]) / 200 + y, .06 + z); m.castShadow = m.receiveShadow = true; g.add(m); return g;
  }
  const make = f => { const g = new Geo(); f(g); return g.build(); };
  const PROPS = { ...shapeProps(kit), ...sceneProps(), suitcase: g => suitcase(g), treasure: kit.treasure, instrument: g => kit.instrument(g, true), ...kit.props }, propGeo = {};
  return {
    group, lampPosition, setState,
    makeProp(id) {
      if (portraits[id]) return portrait(portraits[id]);
      const geo = propGeo[id] || (propGeo[id] = make(PROPS[id] || (g => g.box(.1, .1, .1, 0, 0, 0, C.table)))), g = new THREE.Group(), m = new THREE.Mesh(geo.clone(), M.solid.clone());
      m.castShadow = m.receiveShadow = true; g.add(m);
      if (PROPS[id]?.glow) g.add(new THREE.Mesh(make(PROPS[id].glow), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }))); // shines by itself
      return g; // own copies: the engine throws them away after the scene
    },
    setLamp(on) { lampOn = on; },
    setWindowColour(hex) { M.sky.color.set(hex); },
    pulseWant(dir = 1) { pulse = { t: 0, dir }; },
    react(id, count = 0) { return REACT[id] ? REACT[id](count, tools) || 'knock' : 'knock'; },
    update(dt, t) {
      for (const [k, a] of live) { a.t += dt; if (a.t >= a.d) { live.delete(k); if (a.end) a.end(); } else a.fn(a.t); }
      M.shade.emissiveIntensity += ((lampOn ? .85 : .03) - M.shade.emissiveIntensity) * Math.min(1, dt * 14);
      const e = Math.min(1, dt * 1.8); shut += (shutTo - shut) * e; open += (openTo - open) * e;
      if (kit.tick) kit.tick(node, { shut, open, t, dt, c });
      if (pulse) { pulse.t += dt; const f = Math.sin(Math.min(1, pulse.t) * Math.PI), m = node('want'); M.want.emissiveIntensity = pulse.dir > 0 ? f * .8 : 0; m.scale.y = pulse.dir > 0 ? 1 + f * .06 : 1 - f * .14; if (pulse.t >= 1) { pulse = null; m.scale.y = 1; M.want.emissiveIntensity = 0; } }
    },
  };
}
