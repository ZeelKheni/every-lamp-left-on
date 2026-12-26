// Room light. A state becomes one flat recipe; recipes are blended, then momentary cues are laid on top.
import * as THREE from '../../vendor/three.module.js';

const TIMES = {
  dawn: { bg: '#AEBBD0', glass: '#BFD0F0', key: '#BFD0F0', keyI: 1.8, pos: [-4, 2.6, 6.5], sky: '#D5DDF0', ground: '#A09088', hemiI: 1.7, fill: '#F3E2D8', fillI: 0.7, lamp: 1.6, bulb: 0, glow: 0.14, patch: 0.12, patchX: 0.75 },
  day: { bg: '#C9D8D6', glass: '#CFE6EE', key: '#FFF1D6', keyI: 2.2, pos: [2.2, 6.5, 6], sky: '#F6F3EA', ground: '#C9AE92', hemiI: 1.9, fill: '#DDE8F0', fillI: 0.8, lamp: 0, bulb: 0, glow: 0.10, patch: 0.22, patchX: 0.3 },
  dusk: { bg: '#7E6A86', glass: '#F2A97C', key: '#FFB070', keyI: 1.8, pos: [4, 2.6, 6.5], sky: '#D8C4D0', ground: '#A88070', hemiI: 1.6, fill: '#C4C8E8', fillI: 0.9, lamp: 1.4, bulb: 0.6, glow: 0.14, patch: 0.14, patchX: -0.2 },
  night: { bg: '#1C2340', glass: '#27335C', key: '#3A4A78', keyI: 1.6, pos: [1.5, 5, 6], sky: '#7484BE', ground: '#5A4658', hemiI: 1.4, fill: '#C8B4C0', fillI: 1.0, lamp: 2.6, bulb: 1.2, glow: 0.16, patch: 0, patchX: 0.2 },
};
const SEASONS = {
  spring: { pull: ['#E4F0DC', 0.10] }, summer: { key: 1.1, pull: ['#FFE2A0', 0.10], patch: 1.45 },
  autumn: { key: 0.9, pull: ['#E8B070', 0.15], patch: 0.6 }, winter: { key: 0.9, hemi: 1.1, pull: ['#DCE6F2', 0.20], patch: 0.6 },
};
const MOODS = { warm: { lamp: 1.15, bulb: 1.15 }, flat: { key: 0.9, hemi: 0.95, lamp: 0.85 }, tense: { key: 0.75, hemi: 0.85, lamp: 0.6, pull: ['#9FB4C8', 0.30], patch: 0.4 } };
const MONEY = { low: { bulb: 0.65 }, mid: {}, high: { bulb: 1.1 } };
const COLOURS = ['bg', 'glass', 'key', 'sky', 'ground', 'fill'], NUMBERS = ['keyI', 'hemiI', 'fillI', 'lamp', 'bulb', 'glow', 'patch', 'patchX', 'extra'];
const LAMP = '#FFB45A', DARK = new THREE.Color('#17131A');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

const empty = () => { const r = { pos: new THREE.Vector3() }; for (const k of COLOURS) r[k] = new THREE.Color(); for (const k of NUMBERS) r[k] = 0; return r; };
function copy(a, b) { for (const k of COLOURS) a[k].copy(b[k]); for (const k of NUMBERS) a[k] = b[k]; a.pos.copy(b.pos); return a; }

export function recipe(state) {
  const p = TIMES[state.time] || TIMES.day, r = empty(), c = new THREE.Color();
  for (const k of COLOURS) r[k].set(p[k]);
  for (const k of NUMBERS) r[k] = p[k] || 0;
  r.pos.set(...p.pos);
  const m = { key: 1, hemi: 1, lamp: 1, bulb: 1, patch: 1 };
  for (const layer of [SEASONS[state.season], MOODS[state.mood], MONEY[state.money]]) {
    if (!layer) continue;
    for (const k in m) m[k] *= layer[k] ?? 1;
    if (layer.pull) { c.set(layer.pull[0]); r.key.lerp(c, layer.pull[1]); r.sky.lerp(c, layer.pull[1]); }
  }
  if (state.mood === 'tense') { c.set('#5E6C7E'); r.bg.lerp(c, 0.35); r.fill.lerp(c.set('#9FB4C8'), 0.3); }
  if (state.mood === 'flat') { const l = r.bg.r * 0.3 + r.bg.g * 0.6 + r.bg.b * 0.1; r.bg.lerp(c.setRGB(l, l, l), 0.4); }
  if (state.ageStage === 'S4') m.key *= 1.05;
  if (state.branch === 'go' && state.age >= 2) { if (r.lamp) m.lamp *= 0.8; else r.lamp = 0.9; }
  r.keyI *= clamp(m.key, 0.5, 1.3); r.hemiI *= clamp(m.hemi, 0.5, 1.3); r.lamp *= clamp(m.lamp, 0.5, 1.3); r.bulb *= clamp(m.bulb, 0.5, 1.3);
  if (state.ageStage === 'S0') r.fillI *= 0.9;
  r.patch *= m.patch;
  if (state.money === 'high' && (state.time === 'dusk' || state.time === 'night')) r.extra = 0.6;
  if ((state.marks || []).includes('empty_chair')) r.extra = Math.max(r.extra, 0.5);
  return r;
}

export function createLighting(scene, room) {
  const key = new THREE.DirectionalLight('#fff', 1);
  key.target.position.set(0, 1, 1.2);
  const c = key.shadow.camera;
  c.left = -3.2; c.right = 3.2; c.bottom = -2.6; c.top = 3.6; c.near = 0.5; c.far = 14;
  key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
  const lamp = new THREE.SpotLight(LAMP, 1, 7, 1.12, 0.7, 1);
  lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.003; lamp.shadow.normalBias = 0.04; lamp.shadow.radius = 5;
  lamp.shadow.camera.near = 0.15;
  key.shadow.autoUpdate = lamp.shadow.autoUpdate = false;
  const halo = new THREE.PointLight(LAMP, 1, 2.6, 1.2); // the part of the lamp's light that the spot cannot reach: its wall, the shade, the ceiling
  const bulb = new THREE.PointLight('#FFD08A', 0, 6, 1);
  bulb.position.set(-0.2, 1.95, 1.4);
  const extra = new THREE.SpotLight('#FFB45A', 0, 7, 0.5, 0.6, 1); // table lamp, chair pool, torch or open door: one at a time
  const fill = new THREE.DirectionalLight('#fff', 1), hemi = new THREE.HemisphereLight('#fff', '#888', 1);
  const all = [key, lamp, halo, bulb, extra, fill, hemi];
  for (const l of all) l.layers.enable(1);
  scene.add(...all, key.target, lamp.target, extra.target, fill.target);
  const bg = scene.background;

  const now = empty(), a = empty(), queue = [];
  const L = {
    keyDir: new THREE.Vector3(0, 1, 0), lampPos: lamp.position, glow: { value: 0.1 }, now, state: null,
    flare: 0, bolt: 0, sinceBolt: 9, echo: -1, user: null, cut: 0, cutTo: 0, dark: 0, darkTo: 0, openIn: 2, door: 0, busy: true,
    torch: new THREE.Vector3(1.2, 1.1, 2.4), torchAt: new THREE.Vector3(0, 0.8, 1.2),
  };
  let step = null, t = 0, clock = 0, wasOn = null;
  const go = (to, seconds) => queue.push({ to, seconds });
  // `how`: 0 = at once, seconds = blend, 'sweep' = one whole day in 4 s, then the new state
  L.set = (state, how = 2) => {
    L.state = state;
    const to = recipe(state);
    if (how === 'sweep') { step = null; queue.length = 0; for (const time of ['dawn', 'day', 'dusk', 'night']) go(recipe({ ...state, time, mood: 'warm' }), 0.7); go(to, 0.7); }
    else if (L.sweeping()) queue.length ? queue[queue.length - 1].to = to : step.to = to;
    else if (how === 0) { queue.length = 0; step = null; copy(now, to); }
    else { step = null; go(to, how); }
    lamp.position.copy(room.lampPosition);
    halo.position.copy(room.lampPosition); halo.position.z += 0.24; halo.position.x += room.lampPosition.x < 0 ? 0.08 : -0.08;
    if (room.lampPosition.x < -0.5) lamp.target.position.set(0.5, 0.45, 1.5); else lamp.target.position.set(-0.1, 0.4, 2.2);
    wasOn = null; L.busy = true;
  };
  let sweepLeft = 0;
  L.sweeping = () => sweepLeft > 0;
  L.sweep = state => { L.set(state, 'sweep'); sweepLeft = 3.5; };
  L.endSweep = () => { if (!sweepLeft) return; sweepLeft = 0; const last = queue.at(-1) || step; queue.length = 0; step = null; if (last) go(last.to, 0.5); };
  L.moved = () => { L.hex = null; wasOn = null; }; // another room: tell it about window and lamp again
  L.toggle = () => { L.user = !L.lit(); };
  L.lit = () => (L.user === null ? now.lamp > 0.05 : L.user) && L.cutTo < 0.5;
  L.lightning = () => { if (L.sinceBolt > 3) { L.sinceBolt = 0; L.bolt = 0.08; } };
  L.reset = () => { L.user = null; L.cutTo = 0; L.door = 0; L.echo = -1; L.flare = 0; };
  const toward = (v, to, d) => v < to ? Math.min(to, v + d) : Math.max(to, v - d);
  const windowHex = new THREE.Color();

  L.update = dt => {
    clock += dt;
    let left = dt; L.busy = false;
    sweepLeft = Math.max(0, sweepLeft - dt);
    while (left > 0 && (step || queue.length)) {
      if (!step) { step = queue.shift(); copy(a, now); t = 0; }
      const use = Math.min(left, step.seconds - t); t += use; left -= Math.max(use, 1e-4);
      const f = clamp(t / step.seconds, 0, 1), e = f * f * (3 - 2 * f), to = step.to;
      for (const k of COLOURS) now[k].lerpColors(a[k], to[k], e);
      for (const k of NUMBERS) now[k] = a[k] + (to[k] - a[k]) * e;
      now.pos.lerpVectors(a.pos, to.pos, e);
      if (f >= 1) step = null;
      L.busy = true;
    }
    L.dark = toward(L.dark, L.darkTo, dt / L.openIn); L.cut = toward(L.cut, L.cutTo, dt / 0.12);
    L.flare = Math.max(0, L.flare - dt); L.bolt = Math.max(0, L.bolt - dt); L.sinceBolt += dt;
    let dim = 1, lampUp = 1;
    if (L.echo >= 0) { // 0.2 s down, hold, 0.2 s back
      L.echo += dt;
      const e = clamp(Math.min(L.echo / 0.2, (1.4 - L.echo) / 0.2), 0, 1);
      dim = 1 - 0.55 * e; lampUp = 1 + 0.4 * e;
      if (L.echo > 1.4) L.echo = -1;
    }
    const open = 1 - L.dark, on = L.lit(), power = 1 - L.cut;
    const lampBase = on ? (L.user || L.echo >= 0 ? Math.max(now.lamp, 1.3) : now.lamp) : (L.echo >= 0 ? 1.3 * power : 0);
    const pulse = 0.7 - 0.2 * Math.cos(clock * Math.PI * 2 / 3);
    const lampI = (lampBase * power * lampUp * (1 + 1.3 * L.flare) + L.door * 0.6) * open + pulse * L.dark;
    lamp.intensity = lampI * 1.9; halo.intensity = lampI * 0.55; bulb.intensity = now.bulb * power * open * dim;
    // Power cut: night base whatever the hour
    const night = TIMES.night, x = L.cut, mix = (v, n) => (v + (n - v) * x) * open * dim;
    key.color.copy(now.key); key.intensity = mix(now.keyI, night.keyI) * (L.bolt > 0 ? 3 : 1) * (1 - 0.15 * L.door);
    hemi.color.copy(now.sky); hemi.groundColor.copy(now.ground); hemi.intensity = mix(now.hemiI, night.hemiI * 0.8) * (L.bolt > 0 ? 1.5 : 1);
    fill.color.copy(now.fill); fill.intensity = mix(now.fillI, 0.8);
    L.glow.value = now.glow * open * (0.4 + 0.6 * dim);
    key.position.copy(now.pos).sub(key.target.position).setLength(8);
    L.keyDir.copy(key.position).normalize();
    key.position.add(key.target.position);
    bg.copy(now.bg).multiplyScalar(dim).lerp(DARK, L.dark);
    if (L.door > 0) { extra.color.set('#FFF6E6'); extra.intensity = 5 * L.door; extra.angle = 0.85; extra.position.set(-1.72, 1.3, 1.9); extra.target.position.set(0.5, 0.5, 2.0); }
    else if (x > 0) { extra.color.set('#FFF0C8'); extra.intensity = 8 * x; extra.angle = 0.42; extra.position.copy(L.torch); extra.target.position.copy(L.torchAt); }
    else { extra.color.set('#FFC27A'); extra.intensity = now.extra * 2 * open * dim; extra.angle = 0.6; extra.position.set(1.3, 2.1, 1.0); extra.target.position.set(1.22, 0.5, 0.55); }
    key.shadow.intensity = 0.85; lamp.shadow.intensity = clamp(lampI * 0.9, 0, 0.85);
    windowHex.copy(now.glass).multiplyScalar(open * (0.5 + 0.5 * dim));
    if (L.bolt > 0) windowHex.set('#EAF0FF');
    const hex = windowHex.getHex();
    if (hex !== L.hex) { L.hex = hex; room.setWindowColour('#' + windowHex.getHexString()); }
    const show = lampI > 0.05;
    if (show !== wasOn) { wasOn = show; room.setLamp(show); L.busy = true; }
    if (L.dark > 0 && L.darkTo === 0) L.busy = true;
  };
  // Shadow maps are redrawn in turn, and only for a light that shines.
  L.redraw = which => {
    if (which !== 'lamp' && key.intensity > 0.1) key.shadow.needsUpdate = true;
    if (which !== 'key' && lamp.intensity > 0.1) lamp.shadow.needsUpdate = true;
  };
  L.aimFill = (camera, side = 1) => { fill.position.copy(camera.position); fill.position.x *= side; };
  fill.target.position.set(0, 1.2, 1.2);
  L.shadows = on => { key.castShadow = lamp.castShadow = on; L.redraw(); };
  return L;
}
