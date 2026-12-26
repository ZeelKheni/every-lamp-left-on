// The Tarrant kitchen. geo.js = modelling kit, shell.js = house, parts.js = furniture and state layers.
import { anchors, objects, props, marks } from './data.js';
import { makeKit, C } from './geo.js';
import { shoe } from './shell.js';
import { parts, suitcase, useThree } from './parts.js';
export { anchors, objects, props, marks };

// Dust, rain, snow and the sun patch belong to the engine (particles.js, set.js); the room only moves what is built here.

export function createRoom(THREE) {
  useThree(THREE);
  const { Geo, grain } = makeKit(THREE);
  const group = new THREE.Group(), nodes = {}, map = grain(), quiet = () => {};
  const solid = new THREE.MeshLambertMaterial({ vertexColors: true, map });
  const M = {
    solid,
    shade: new THREE.MeshLambertMaterial({ vertexColors: true, map, emissive: '#FF8A2A', emissiveIntensity: 1 }),
    shade2: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#FFB45A', emissiveIntensity: 0 }),
    bulb: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#FFD08A', emissiveIntensity: 0 }),
    sky: new THREE.MeshBasicMaterial({ vertexColors: true }),
    glass: new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide }),
  };
  // One mesh per part. A part with nothing to show leaves the scene, so a finger never meets something unseen.
  for (const [name, pivot, key, build, o = {}] of parts) {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), M[o.mat || 'solid']);
    mesh.name = name; mesh.castShadow = o.cast !== false; mesh.receiveShadow = !o.mat;
    if (o.id !== null) mesh.userData.id = o.id || name;
    if (pivot) mesh.position.set(...pivot);
    nodes[name] = { mesh, key, build, pivot: pivot || [0, 0, 0], last: null, home: mesh.position.clone() };
  }
  function show(name, c) {
    const n = nodes[name], k = n.key(c);
    if (k === n.last) return;
    n.last = k;
    const g = new Geo(); n.build(g, c);
    n.mesh.geometry.dispose();
    if (!g.p.length) { group.remove(n.mesh); n.mesh.geometry = new THREE.BufferGeometry(); return; }
    n.mesh.geometry = g.build(...n.pivot); group.add(n.mesh);
  }

  show('shell', {}); // the engine measures the house before the first state arrives

  // Loose effects: small meshes that move by themselves and never catch a finger.
  const extra = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.raycast = quiet; group.add(m); return m; };
  const make = f => { const g = new Geo(); f(g); return g.build(); };
  const flat = (o = {}) => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, ...o });
  const fog = extra(make(g => { for (const k of [0, .06, .12]) { const top = Array.from({ length: 19 }, (_, i) => [.43 - i * .0478, .2 - k + .035 * Math.sin(i * .9 + k * 30)]); g.fill([[-.43, -.16], [.43, -.16], ...top], '#e6eef2', k * .01, { v: 0 }); } }), flat({ opacity: 0 }), .6, 1.25, .012);
  const breath = extra(make(g => { for (let i = 0; i < 4; i++) g.disc(0, 0, .19 - i * .04, '#eef4f6', i * .0004, { v: 0, n: 20 }); g.line([[-.05, .03], [-.05, .05]], .014, '#8fa3ad', .003).line([[.05, .03], [.05, .05]], .014, '#8fa3ad', .003).line([[-.07, -.03], [-.03, -.06], [.03, -.06], [.07, -.03]], .014, '#8fa3ad', .003); }), flat({ opacity: 0 }), .4, 1.45, .016);
  const gullGeo = make(g => g.line([[-.09, .035], [-.04, .05], [0, 0], [.04, .05], [.09, .035]], .016, '#ffffff', 0, { v: 0 }).line([[-.09, .035], [-.075, .04]], .018, '#5f6d76', .001, { v: 0 }).line([[.075, .04], [.09, .035]], .018, '#5f6d76', .001, { v: 0 }));
  const gulls = [0, 1].map(() => extra(gullGeo, M.sky, 0, 1.8, -.7));
  const flame = extra(make(g => { for (let i = 0; i < 10; i++) { const a = i * .628; g.push(Math.cos(a) * .055, 0, Math.sin(a) * .055).fill([[-.012, 0], [.012, 0], [0, .05]], '#6fb0ff', 0, { v: 0 }).fill([[-.006, 0], [.006, 0], [0, .025]], '#ffd98a', .001, { v: 0 }).pop(); } }), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), -.84, .945, .4);
  const steam = extra(make(g => { for (let i = 0; i < 4; i++) g.disc(.015 * Math.sin(i * 2), i * .055, .02 + i * .011, '#f4f4f0', i * .001, { v: 0, n: 12 }); }), flat({ opacity: 0 }), -.72, 1.08, .26);
  const dropGeo = make(g => g.lathe([[0, 0], [.009, .006], [.01, .014], [0, .035]], 0, 0, 0, '#a9d0dc', { seg: 8 }));
  const drip = extra(dropGeo, solid, -1.53, 1.12, .225), roofDrip = extra(dropGeo, solid, -.56, 3.6, 2.78);
  const pebble = extra(make(g => g.ball(.028, .02, .024, 0, 0, 0, '#8b8f94', { seg: 8 })), solid);
  const coin = extra(make(g => g.lathe([[0, 0], [.022, 0], [.022, .006], [0, .006]], 0, 0, 0, C.brass, { rx: 70 })), solid);
  const scratch = extra(make(g => g.box(.03, .012, .075, 0, 0, 0, '#FFB45A', { flat: 1 })), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true }), -1.735, .8, 1.46);
  for (const m of [breath, flame, steam, drip, pebble, coin, scratch]) m.visible = false;
  // Bigger finger targets for small things: never drawn, still found by the ray.
  const unseen = new THREE.MeshBasicMaterial({ visible: false });
  for (const [id, x, y, z, r] of [['hook', -1.72, 1.52, 2.46, .12], ['frame_marks', -1.74, .95, 1.47, .13], ['jar', -.4, 1.7, .1, .11], ['kettle', -.84, 1.05, .2, .12], ['sill', .6, 1.1, .1, .09], ['bulb', -.2, 2.05, 1.4, .15]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), unseen); m.position.set(x, y, z); m.userData.id = id; if (id === 'sill') m.scale.x = 5; group.add(m);
  }

  // ---- state
  let c = null, lampOn = true, curtain = 1.1, shut = 1.1, sash = 0, open = 0;
  const lampPosition = new THREE.Vector3(-1.4, .92, 1.3);
  function derive(s) {
    const stay = s.branch === 'stay', go = s.branch === 'go', none = !stay && !go, has = new Set(s.marks || []), f = s.flags || {}, stage = Number(String(s.ageStage).slice(1)) || 0;
    const leaving = none && s.age === 1 && s.time === 'dawn'; // the shoe scene: his shoes and suitcase are props in that beat
    return { ...s, marks: has, stage, stay, go, none, low: s.money === 'low', high: s.money === 'high', stay2: stay && s.age >= 2, go2: go && s.age >= 2, stay4: stay && s.age >= 4, go4: go && s.age >= 4, stay23: stay && s.age >= 2 && s.age < 4,
      dadShoes: go || leaving ? 0 : stay ? 1 : 2, prints: has.has('handprints'), bird: has.has('bird'), button: has.has('button'), drawn: !!s.drawing, gone: has.has('empty_chair'), key: !!f.key, scorch: !!f.secret && s.age >= 5 };
  }
  function setState(s) {
    const first = !c; c = derive(s);
    for (const name in nodes) show(name, c);
    lampPosition.set(...(c.go ? [.95, 1.27, .16] : [-1.4, .92, 1.3]));
    shut = { warm: 1, flat: 1.3, tense: 2.05 }[c.mood] || 1; open = { spring: .22, summer: 1.25 }[c.season] || 0;
    if (first) { curtain = shut; sash = open; }
    roofDrip.visible = c.low || c.stay23;
    fog.material.opacity = c.season === 'winter' ? .3 : 0; fog.visible = c.season === 'winter';
    for (const g of gulls) g.visible = c.season === 'spring';
    const dark = c.time === 'dusk' || c.time === 'night';
    M.bulb.emissiveIntensity = dark ? (c.low ? .6 : 1.1) : .08; M.shade2.emissiveIntensity = dark ? .9 : .05;
  }
  // ---- touch: every object moves in its own way
  const live = new Map();
  const run = (name, d, fn, end) => { const old = live.get(name); if (old && old.end) old.end(); live.set(name, { t: 0, d, fn, end }); };
  const swing = (t, f, k = 4) => Math.sin(t * f) * Math.exp(-t * k);
  const node = n => nodes[n].mesh;
  const move = (name, d, fn) => { const m = node(name), h = nodes[name].home; run(name, d, t => fn(m, t, h), () => { m.position.copy(h); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); }); };
  const squash = (m, t) => { m.scale.y = t < .06 ? 1 - t : 1 - .06 * Math.exp(-(t - .06) * 14) * Math.cos((t - .06) * 30); };
  const pop = (mesh, name, d, fn) => run(name, d, t => { mesh.visible = true; fn(mesh, t); }, () => { mesh.visible = false; });
  const REACT = {
    door: () => { move('door', .8, (m, t) => { m.rotation.y = -Math.abs(swing(t, 34, 5)) * .09; }); return 'door'; },
    hook: () => { for (const n of ['hook', 'lowhook']) move(n, 1.6, (m, t) => { m.rotation.x = swing(t, 9, 2) * .22; }); return 'soft'; },
    rack: () => { move('rack', .5, (m, t, h) => { m.rotation.x = swing(t, 40, 8) * .05; m.position.x = h.x + Math.abs(swing(t, 26, 8)) * .03; }); return 'knock'; },
    frame_marks: () => { const y = [.7, .76, .85, .95, 1.01, 1.07, 1.16][c ? c.pencilMarks : 0] || .7; pop(scratch, 'frame_marks', 1.3, (m, t) => { m.position.y = y - .006; m.scale.z = Math.min(1, t * 5); m.position.x = -1.735 + Math.sin(t * 40) * .004 * Math.max(0, 1 - t * 3); m.material.opacity = Math.min(1, (1.3 - t) * 2); }); return 'pencil'; },
    lamp: () => { for (const n of ['lamp', 'shade']) move(n, .7, (m, t) => { m.rotation.z = c && c.go ? 0 : swing(t, 16, 5) * .05; squash(m, t); }); return 'lamp'; },
    sink: () => { pop(drip, 'sink', .9, (m, t) => { m.position.y = 1.12 - Math.min(.13, Math.max(0, t - .12) ** 2 * 4.9); m.scale.setScalar(t < .12 ? .4 + t * 5 : t > .3 ? 1.6 : 1); if (t > .3) { m.scale.y = .2; m.scale.x = m.scale.z = 1 + (t - .3) * 6; } }); return 'soft'; },
    cooker: () => { pop(flame, 'cooker', 1.4, (m, t) => { m.scale.set(1, (t < .1 ? t * 14 : 1) * (1 + .15 * Math.sin(t * 31)) * Math.min(1, (1.4 - t) * 4), 1); }); return 'lamp'; },
    kettle: () => { move('kettle', 1.2, (m, t, h) => { const k = Math.max(0, 1 - t / 1.1); m.rotation.z = Math.sin(t * 46) * .06 * k; m.position.y = h.y + Math.abs(Math.sin(t * 23)) * .012 * k; }); pop(steam, 'steam', 1.5, (m, t) => { m.position.y = 1.08 + t * .16; m.position.x = -.72 + t * .05; m.scale.setScalar(.6 + t); m.material.opacity = Math.min(1, t * 6) * Math.max(0, 1 - t / 1.5) * .75; }); return 'kettle'; },
    jar: () => { for (const n of ['jar', 'jarglass']) move(n, .6, (m, t) => { m.rotation.z = swing(t, 32, 6) * .16; }); pop(coin, 'coin', .55, (m, t) => { m.position.set(-.4 + Math.sin(t * 6) * .02, 1.8 + t * 1.5 - t * t * 2.9, .14); m.rotation.y = t * 22; }); return 'coins'; },
    window: n => { pop(breath, 'window', 2.4, (m, t) => { m.scale.setScalar(Math.min(1, .5 + t * 1.6)); m.material.opacity = Math.min(.8, t * 4) * Math.min(1, (2.4 - t) / 1.4); }); return n % 2 ? 'gull' : 'soft'; },
    sill: () => { const g = gulls[0]; run('gull', 1.8, t => { g.visible = true; g.position.set(-.3 + t * 1.05, 1.45 + t * .28 + Math.sin(t * 9) * .02, -.3); g.scale.set(1.9, 1.9 * (.6 + .5 * Math.sin(t * 16)), 1); }, () => { g.visible = !!c && c.season === 'spring'; }); move('sill', .4, squash); return 'gull'; },
    radiator: () => { move('radiator', .5, (m, t, h) => { m.position.x = h.x + swing(t, 70, 9) * .012; m.rotation.z = swing(t, 48, 9) * .012; }); return 'clank'; },
    chair: () => { move('chair', 1.5, (m, t) => { m.rotation.x = swing(t, 6, 2) * .07; }); return c && c.gone ? 'soft' : 'keys'; },
    table: () => { move('cups', .5, (m, t, h) => { m.position.y = h.y + Math.abs(Math.sin(t * 15)) * .045 * Math.max(0, 1 - t / .45); m.rotation.y = swing(t, 20, 6) * .02; }); move('table', .3, (m, t) => { m.scale.y = 1 - .012 * Math.exp(-t * 12) * Math.cos(t * 40); }); return 'knock'; },
    bulb: () => { for (const n of ['bulb', 'bulbglass']) move(n, 4, (m, t) => { m.rotation.z = Math.sin(t * 3.6) * Math.exp(-t * .8) * .085; m.rotation.x = Math.sin(t * 3.1) * Math.exp(-t * .8) * .03; }); return 'soft'; },
    ladder: () => { move('ladder', .45, (m, t) => { m.rotation.z = swing(t, 36, 8) * .015; }); return 'knock'; },
    loft: () => { pop(pebble, 'loft', 1.5, (m, t) => { const b = t < .72 ? 2.62 - 4.9 * t * t * 1.02 : Math.abs(Math.sin((t - .72) * 11)) * .16 * Math.exp(-(t - .72) * 4); m.position.set(.62 - t * .1, Math.max(.02, b), 1.3 + t * .08); m.rotation.z = t * 9; }); return 'knock'; },
    wall_right: () => { move('paper', .9, (m, t) => { m.rotation.z = -Math.abs(swing(t, 26, 4)) * .5; }); return 'paper'; },
    bed: () => { move('bed', .7, (m, t) => { m.scale.y = 1 - .1 * Math.exp(-t * 5) * Math.abs(Math.cos(t * 15)) * Math.min(1, t * 30); }); move('mobile', 2.5, (m, t) => { m.rotation.y = swing(t, 5, 1.2) * .9; }); move('bedkey', 1.2, (m, t) => { m.rotation.x = swing(t, 10, 3) * .4; }); return 'soft'; },
    plant: () => { move('plant', 1.1, (m, t) => { m.rotation.z = swing(t, 12, 3.4) * .14; m.scale.y = 1 + swing(t, 18, 4) * .1; }); return 'soft'; },
    toys: n => {
      const i = n % 4, k = ['ball', 'gull', 'drum', 'boat'][i];
      move('toy_' + k, .8, [(m, t, h) => { m.position.y = h.y + Math.abs(Math.sin(t * 9)) * .2 * Math.max(0, 1 - t / .8); }, (m, t, h) => { m.position.y = h.y + Math.sin(Math.min(1, t / .5) * Math.PI) * .13; m.rotation.x = Math.sin(t * 22) * .05; }, (m, t) => { m.scale.y = 1 - Math.abs(swing(t, 24, 4)) * .22; }, (m, t, h) => { m.position.y = h.y + Math.abs(Math.sin(t * 8)) * .025; m.position.x = h.x + swing(t, 8, 2) * .05; }][i]);
      return ['soft', 'gull', 'knock', 'soft'][i];
    },
  };

  // ---- loose things for beats
  const propGeo = {};
  const PROPS = {
    shoe_dad: g => g.push(-.145, 0, 0).at(0, 0, 0, 0, q => shoe(q, .31, C.shoe, { patch: 1, lace: '#d8b98a' })),
    shoes_red: g => { g.at(-.085, 0, .045, 5, q => shoe(q, .17, C.red, { strap: 1, cap: '#d4473d' })); g.at(-.095, 0, -.045, -7, q => shoe(q, .17, C.red, { strap: 1, cap: '#d4473d' })); },
    suitcase: g => suitcase(g),
    // The flat's key, on its edge with the bow at the middle point, so a hand holds it by the bow. 0.26 m: read at phone size.
    key: g => {
      const b = C.brass, y = .046, ring = Array.from({ length: 12 }, (_, i) => [Math.cos(i * .5236) * .036, y + Math.sin(i * .5236) * .036, 0]);
      g.push(0, 0, 0, 0, -14); g.tube(ring, .01, b, { closed: 1, n: 24, rad: 7 }); g.tube([[.036, y, 0], [.2, y, 0]], .0095, b, { rad: 8 }); g.ball(.014, .016, .014, .05, y, 0, b, { seg: 8 }); g.ball(.011, .012, .011, .2, y, 0, b, { seg: 8 });
      g.box(.02, .044, .012, .183, .002, 0, b, { r: .003 }); g.box(.016, .034, .012, .152, .012, 0, b, { r: .003 }); g.pop();
      g.tube([[-.03, .062, -.004], [-.07, .05, .012], [-.115, .008, .02], [-.15, .006, -.01], [-.12, .006, -.035], [-.075, .035, -.02], [-.03, .05, -.006]], .0045, C.red, { n: 26, rad: 5 }); g.ball(.009, .009, .009, -.036, .056, -.002, C.red, { seg: 7 });
    },
    // Dad's first card: his ferry, you at the wheel, gravy.
    postcard: g => {
      g.push(0, 0, 0, 0, -10).box(.21, .145, .004, 0, 0, 0, C.cream, { r: .0015 }); g.push(0, .0725, .002);
      g.rect(-.095, -.062, .19, .124, '#b9d3d8', .001).rect(-.095, -.062, .19, .045, '#5f8fa0', .002).disc(.068, .036, .013, '#ffd98a', .002);
      g.fill([[-.055, -.035], [.045, -.035], [.065, -.002], [-.072, -.002]], C.red, .003).rect(-.045, -.002, .05, .022, C.cream, .003).rect(-.03, .02, .016, .026, C.ink, .003);
      g.rect(.022, -.002, .02, .026, C.you, .004).disc(.032, .034, .012, '#8a5a3c', .004); g.line([[-.09, -.045], [-.06, -.05], [-.03, -.045], [0, -.05], [.03, -.045], [.06, -.05], [.09, -.045]], .004, C.cream, .004);
      g.disc(-.066, .038, .017, '#7a4a28', .005, { sq: .8 }).disc(-.043, .05, .006, '#7a4a28', .005); g.pop().pop();
    },
    // Folded from a page of the flat's paper: two sides leaning out, the peak between them.
    paper_boat: g => {
      const side = [[-.115, .08], [-.062, 0], [.062, 0], [.115, .08], [0, .052]], ink = '#8d9aa0';
      g.push(0, 0, -.004, 0, -16).plate(side, .003, 0, 0, 0, '#dfe6e2', { r: .001 }).pop(); g.plate([[-.058, .03], [.058, .03], [0, .145]], .003, 0, 0, 0, C.cream, { r: .001 }).line([[0, .05], [0, .14]], .002, ink, .003);
      g.push(0, 0, .004, 0, 16).plate(side, .003, 0, 0, 0, C.cream, { r: .001 }); g.line([[-.112, .078], [0, .05], [.112, .078]], .002, ink, .003); for (const y of [.016, .028]) g.line([[-.05, y], [.035 + y, y]], .0025, ink, .003); g.pop();
    },
  };
  function makeProp(id) {
    const g = new THREE.Group(), geo = propGeo[id] || (propGeo[id] = make(PROPS[id] || (k => k.box(.1, .1, .1, 0, 0, 0, C.table))));
    const m = new THREE.Mesh(geo.clone(), solid.clone()); m.castShadow = m.receiveShadow = true; g.add(m); return g; // own copies: the engine throws them away after the beat
  }

  return {
    group, lampPosition, setState, makeProp,
    setLamp(on) { lampOn = on; },
    setWindowColour(hex) { M.sky.color.set(hex); },
    react(id, count = 0) { return REACT[id] ? REACT[id](count) : 'knock'; },
    update(dt, t) {
      for (const [k, a] of live) { a.t += dt; if (a.t >= a.d) { live.delete(k); if (a.end) a.end(); } else a.fn(a.t); }
      M.shade.emissiveIntensity += ((lampOn ? .85 : .03) - M.shade.emissiveIntensity) * Math.min(1, dt * 14);
      const e = Math.min(1, dt * 1.8); curtain += (shut - curtain) * e; sash += (open - sash) * e;
      const breeze = c && c.season === 'summer' ? Math.sin(t * 1.57) * .05 + .05 : c && c.season === 'spring' ? Math.sin(t * 1.3) * .012 : 0;
      node('curtainL').scale.x = node('curtainR').scale.x = curtain; node('curtainL').rotation.x = -breeze; node('curtainR').rotation.x = -breeze * .8;
      node('sashL').rotation.y = sash; node('sashR').rotation.y = -sash;
      if (c && c.season === 'spring') gulls.forEach((g, i) => { if (i || !live.has('gull')) { const p = t * .06 + i * .45; g.position.set(.1 + (p % 1) * 1.1, 1.72 + i * .14 + Math.sin(t * .7 + i) * .03, -.7); g.scale.set(1, .75 + .35 * Math.sin(t * 5 + i), 1); } });
      if (roofDrip.visible) { const f = t % 2.2; roofDrip.position.y = f < 1.3 ? 3.1 : Math.max(.2, 3.1 - 4.9 * (f - 1.3) ** 2); }
    },
  };
}
