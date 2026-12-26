// Scene engine.
import * as THREE from '../../vendor/three.module.js';
import { createLighting } from './lighting.js';
import { createFigure, loadArt, trimArt, dropArt, artCount } from './figure.js';
import { createParticles } from './particles.js';
import { createBlur } from './blur.js';
import { createSet, DRAW } from './set.js';
import { createHands } from './hands.js';
import { createStreet, createShop, UK_LOW } from './street.js';
import { homes } from './homes.js';
import { createCameras, measure } from './cameras.js';
import { createMess } from './mess.js';
import { views, TITLE, BIRTH, LOOK_AT_SCREEN_Y } from './views.js';

import { sounds } from '../audio/sounds.js';

const FIRST_ROOM = { age: 0, ageStage: 'S0', money: 'low', jar: 2, branch: 'none', mood: 'warm', season: 'autumn', time: 'dusk', marks: [], pencilMarks: 0, drawing: null, pale: false, flags: {}, hand: 'mum' };

export async function createEngine({ canvas, bus, content, time, settings, reducedMotion }) {
  const { clips, reactions } = content.animation;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1d1518');
  const camera = new THREE.PerspectiveCamera(30, 0.46, 0.5, 30);
  // One home stands at a time: 'uk', or a country and its home such as 'it:b'. The rest of the engine asks `house`, which always means the one standing.
  let room, anchors, objects, homeId = null, shop = null;
  // Home b of a country is its home a's plan seen in a mirror. The scene itself is turned over, so everything in it (anchors, views, facing, light,
  // the lower strip) keeps its usual numbers; only the camera stands in the real world. `side` = -1 in a mirrored home. What people read is turned back:
  // by room.js (`legible`), by `upright` below, and loose things always.
  let side = 1;
  const real = v => { v.x *= side; return v; }; // a point of the scene as the camera sees it, and back again
  const turned = new WeakSet();
  function upright(mesh) { // turn a part over in its own place
    const g = mesh.geometry, p = g.attributes.position; if (!p || turned.has(g)) return; turned.add(g);
    g.computeBoundingBox(); const mid = g.boundingBox.min.x + g.boundingBox.max.x, n = g.attributes.normal, ix = g.index;
    for (let i = 0; i < p.count; i++) { p.setX(i, mid - p.getX(i)); n?.setX(i, -n.getX(i)); }
    if (ix) for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); }
  }
  function readable(state) { if (side < 0) for (const id of ['want', ...(state.shape === 'clock' ? ['sign'] : [])]) { const m = room.group.getObjectByName(id); if (m) upright(m); } }
  // Cups and toys under 13 cm cast no shadow of their own: that pays for the draw calls of the extra cameras.
  function thin() { for (const m of room.group.children) if (m.isMesh && m.castShadow && m.geometry.attributes.position) { m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); if (m.geometry.boundingSphere.radius < 0.13) m.castShadow = false; } }
  const boxes = new Map(); // sizes of loose things, for the choice of a camera
  function box(id) { const k = `${homeId}|${id}`; if (!boxes.has(k)) { const o = room.makeProp(id); boxes.set(k, measure(THREE, o)); o.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); } return boxes.get(k); }
  const eye = new THREE.Vector3(), sight0 = new THREE.Raycaster();
  function blocked(p, v) { // does furniture of this home stand before a face?
    room.group.updateWorldMatrix(true, true); real(eye.set(...v.pos)); let n = 0;
    const solid = room.group.children.filter(m => m.isMesh && m.geometry.attributes.position && m.material.visible !== false && !m.material.transparent);
    for (const [dx, dy] of [[0, 0], [0.07, 0], [-0.07, 0]]) { const to = real(new THREE.Vector3(p.face[0] + dx, p.face[1] + dy, p.face[2])).sub(eye); sight0.far = to.length() - 0.05; sight0.set(eye, to.normalize()); if (sight0.intersectObjects(solid, false).length) n++; }
    return n > 1;
  }
  function makeProp(id) { const obj = room.makeProp(id); if (side < 0) obj.traverse(o => { if (o.isMesh) upright(o); }); return obj; }
  function openHome(state) {
    const id = state?.country ? `${state.country}:${state.home}` : 'uk';
    if (id === homeId) return false;
    const kit = id === 'uk' ? content.room : homes[state.country] || homes.us; // a home nobody has built yet borrows the American one
    if (room) { scene.remove(room.group); free(room.group); }
    side = state?.country && state.home === 'b' ? -1 : 1; scene.scale.x = side;
    homeId = id; room = kit.createRoom(THREE, state?.home);
    anchors = { ...UK_LOW.anchors, ...kit.anchors }; objects = id === 'uk' ? { ...kit.objects, ...UK_LOW.objects } : kit.objects;
    scene.add(room.group);
    if (id === 'uk') shop ||= createShop(scene);
    if (shop && id !== 'uk') { scene.remove(shop.group); free(shop.group); shop = null; }
    return true;
  }
  function free(group) { group.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); for (const m of [o.material].flat()) { m.map?.dispose(); m.dispose(); } }); }
  openHome(null);
  const house = {
    get group() { return room.group; }, get lampPosition() { return room.lampPosition; },
    setLamp: on => room.setLamp(on), setWindowColour: hex => room.setWindowColour(hex),
  };
  const light = createLighting(scene, house);
  const shared = { side: 1, keyDir: light.keyDir, uYaw: { value: 0 }, uYawWorld: { value: 0 }, uKeyWorld: { value: new THREE.Vector3() }, uLampWorld: { value: new THREE.Vector3() }, uGlow: light.glow };
  const parts = createParticles(scene), blur = createBlur(renderer), set = createSet(scene, house), mess = createMess(scene);
  const cameras = createCameras({ def: (who, state) => content.characters.pickFigure(who, state.age, state), clips, spots: () => ({ ...anchors, ...objects }), box, blocked });

  const figures = new Map(), props = new Map(), moves = new Set(), taps = new Map();
  let roomState = null, size = { w: 390, h: 844 }, tier = 'full', gesture = null, stageRun = 0;
  const cam = { pos: new THREE.Vector3(...views.wide.pos), look: new THREE.Vector3(...views.wide.look), width: views.wide.width };
  const wobble = { x: 0, y: 0, tx: 0, ty: 0, t: 0 };
  const calm = () => reducedMotion();

  // ---- quality
  function setTier(t) {
    tier = t;
    light.shadows(t === 'full'); parts.mesh.visible = t === 'full';
    scene.traverse(o => { if (o.material && !Array.isArray(o.material)) o.material.needsUpdate = true; });
    resize();
    bus.emit('quality', { tier: t });
  }
  function resize() {
    size = { w: canvas.clientWidth || 390, h: canvas.clientHeight || 844 };
    renderer.setPixelRatio(tier === 'lite' ? 1 : Math.min(sharpness, devicePixelRatio || 1));
    renderer.setSize(size.w, size.h, false);
  }
  const slow = { t: 0, n: 0 };
  let sharpness = 2;
  function watchSpeed(real) {
    if (tier === 'lite' || settings.quality !== 'auto' || document.hidden || real > 0.5) return;
    slow.t += real; slow.n++;
    if (slow.t < 3) return;
    const fps = slow.n / slow.t; slow.t = slow.n = 0;
    if (fps < 28) setTier('lite');
    else if (fps < 45 && renderer.getPixelRatio() > 1.4) { sharpness = 1.4; resize(); } // a softer picture first, then simple mode
  }

  // ---- tweens
  const ease = f => f * f * (3 - 2 * f);
  function tween(seconds, step) {
    return new Promise(done => {
      const m = { t: 0, d: Math.max(0.001, seconds), step, done };
      moves.add(m);
    });
  }
  function finishMoves() { for (const m of [...moves]) { moves.delete(m); m.step(1); m.done(); } }

  // ---- places
  const tmp = new THREE.Vector3();
  function place(at, out = new THREE.Vector3()) {
    const [who, hand] = String(at).split('.');
    if (hand && figures.has(who)) return figures.get(who).grip(hand, out);
    if (figures.has(who)) return out.copy(figures.get(who).root).add(tmp.set(0, figures.get(who).def.height / 200, 0));
    if (props.has(at)) return out.copy(props.get(at).obj.position);
    const spot = anchors[at] || objects[at];
    return spot ? out.set(...spot) : about(at, out) || out.set(0, 0, 1.5);
  }
  // What a birthday line is about: the want, the sign of the life's shape, or the worry.
  const ABOUT = { want: ['want', 'want_far', 'want_shelf'], shape: ['sign', 'sign_case', 'sign_low'] }, aboutBox = new THREE.Box3();
  function about(at, out) {
    for (const name of ABOUT[at] || []) {
      const m = room.group.getObjectByName(name); if (!m || !m.geometry.attributes.position) continue;
      m.geometry.boundingBox || m.geometry.computeBoundingBox(); aboutBox.copy(m.geometry.boundingBox);
      return aboutBox.getCenter(out).add(m.position);
    }
    return at === 'worry' ? out.set(...objects.jar) : null;
  }

  function setView(name, seconds = 1.2) {
    const v = typeof name === 'object' ? name : views[name] || views.wide;
    if (calm() && seconds && canvas.animate) canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 / time.scale }); // a cut, softened
    const p0 = cam.pos.clone(), l0 = cam.look.clone(), w0 = cam.width;
    const p1 = new THREE.Vector3(...v.pos), l1 = new THREE.Vector3(...v.look);
    return tween(calm() ? 0 : seconds, f => {
      const e = ease(f);
      cam.pos.lerpVectors(p0, p1, e); cam.look.lerpVectors(l0, l1, e); cam.width = w0 + (v.width - w0) * e;
    });
  }

  // ---- stage: who and what is in the room for this beat
  async function stage(spec, { instant = false } = {}) {
    const run = ++stageRun;
    finishMoves();
    const age = roomState ? roomState.age : 0;
    const arts = await Promise.all(spec.cast.map(c =>
      loadArt(content.characters.pickFigure(c.who, age, roomState), c.outfit, tier === 'lite' ? 3 : 5)));
    if (run !== stageRun) return;
    const view = here = cameras.pick(spec, roomState);
    const wide = sweepStage; // an age change is seen in the whole room
    if (!wide) light.endSweep();
    sweepStage = false;
    light.reset(); set.door(0); set.echo(0); doorOpen = false;
    const leaving = born; // coming back from the faces at birth: everyone walks home while the camera drifts out
    born = null;
    const before = new Map(figures);
    figures.clear();
    clearProps(); taps.clear();
    spec.cast.forEach((c, i) => {
      let f = before.get(c.who);
      const was = f ? f.root.clone() : new THREE.Vector3();
      if (f && f.art === arts[i]) before.delete(c.who);
      else { f = createFigure(c.who, arts[i], clips, shared); scene.add(f.group); }
      f.outfit = c.outfit;
      f.once = null; f.group.visible = !c.hide; f.sharp(false);
      f.faceLeft = c.face === 'left'; f.mood = c.mood || 'neutral'; f.pose = c.pose || 'idle'; f.play(f.pose);
      f.held = null; f.lower = null;
      if (String(c.at).includes('.')) f.held = c.at;
      else {
        place(c.at, f.root);
        if (leaving && leaving.has(c.who) && !instant) { const home = f.root.clone(); f.root.copy(was); tween(2.4, k => f.root.lerpVectors(was, home, ease(k))); }
      }
      figures.set(c.who, f);
    });
    for (const f of before.values()) { scene.remove(f.group); f.dispose(); }
    trimArt(new Set(arts));
    for (const p of spec.props || []) {
      const obj = makeProp(p.id);
      const held = String(p.at).includes('.') ? p.at : null;
      if (!held) place(p.at, obj.position);
      let key = p.id; for (let n = 2; props.has(key); n++) key = `${p.id}_${n}`; // a second one of the same kind
      props.set(key, { obj, held });
      scene.add(obj);
    }
    setView(wide ? 'wide' : view, instant ? 0 : leaving ? 2.4 : 1.2);
    figureFrame(0);
    if (!instant) street.fill({ ...spec, view: wide ? 'wide' : views[view]?.width >= 3.3 && !view.startsWith('street') ? 'wide' : view }, roomState, () => run === stageRun).catch(e => console.warn(e));
  }
  function clearProps() { for (const p of props.values()) { scene.remove(p.obj); p.obj.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose?.(); } }); } props.clear(); }
  function drop(who) { const f = figures.get(who); if (f) { scene.remove(f.group); f.dispose(); figures.delete(who); } }
  const street = createStreet({
    side: () => side, figures, drop, calm, full: () => tier === 'full', anchors: () => anchors, group: () => room.group,
    pick: (who, age, state) => content.characters.pickFigure(who, age, state), art: (def, outfit) => loadArt(def, outfit, tier === 'lite' ? 3 : 5),
    make(who, art) { drop(who); const f = createFigure(who, art, clips, shared); scene.add(f.group); figures.set(who, f); return f; },
  });

  let here = 'wide', sweepStage = false, born = null, doorOpen = false, beat = null, fresh = true;
  function setRoom(state, instant = fresh) {
    if (openHome(state)) { // another home: nothing of the old one may glide over
      instant = true; sweepStage = false; light.moved(); set.house(room.group); street.moved();
      clearProps(); for (const who of [...figures.keys()]) drop(who);
      if (tier === 'lite') light.shadows(false);
    }
    roomState = state; fresh = false;
    room.setState(state); readable(state); if (state.country) thin(); mess.show(cameras.mess(state)); set.echoOf(state.shape); shop?.show(true, !!state.flags?.key && state.age >= 5);
    if (sweepStage) light.sweep(state); else light.set(state, instant ? 0 : 2);
    set.drawing(state);
    parts.weather = state.season === 'autumn' ? 'rain' : state.season === 'winter' && !['it', 'jp'].includes(state.country) ? 'snow' : 'none'; // Italy has its own fog, Japan only wind
    parts.motes = state.mood === 'warm' ? 1 : 0;
  }
  bus.on('age', () => { sweepStage = true; });
  bus.on('beat', b => { beat = b.id; });
  bus.on('choice', b => { cameras.lived(b.beat); if (/firstday$/.test(b.beat) && !doorOpen) fx('dooropen'); });
  bus.on('yawned', () => { const you = figures.get('you'); if (you) you.playOnce('reach', 'sad'); if (carried) { const { pos, home } = carried, a = pos.clone(); tween(0.4, f => pos.lerpVectors(a, home, ease(f))); carried = null; } });
  bus.on('phase', ({ phase }) => {
    if (phase === 'title') { // only the lamp, breathing in the dark
      sweepStage = false; born = null; stageRun++;
      if (!roomState) setRoom(FIRST_ROOM, true);
      fresh = true;
      light.reset(); set.door(0); set.echo(0);
      for (const f of figures.values()) { scene.remove(f.group); f.dispose(); }
      figures.clear(); clearProps();
      dropArt(); content.characters.forget?.(); // the last life's people go with it
      setView(TITLE, 0); light.dark = light.darkTo = 1;
    } else if (light.darkTo && phase !== 'globe') { light.darkTo = 0; light.openIn = phase === 'intro' ? 2 : 0.4; }
  });

  // ---- actions. All steps start together; "wait" delays one.
  async function act(steps = []) {
    const run = stageRun;
    await Promise.all(steps.map(async s => {
      if (s.wait) await tween(s.wait, () => {});
      if (run !== stageRun) return;
      if (s.sound) bus.emit('sound', { id: s.sound });
      if (s.view) await setView(s.view);
      if (s.fx) await fx(s.fx);
      if (s.prop && props.has(s.prop)) {
        const p = props.get(s.prop), a = p.obj.position.clone();
        p.held = null;
        await tween(0.9, f => { p.obj.position.lerpVectors(a, place(s.to), ease(f)); p.obj.position.y += Math.sin(f * Math.PI) * 0.15; });
        if (String(s.to).includes('.')) p.held = s.to;
      }
      const f = figures.get(s.who);
      if (!f || f.ambient) return;
      if (s.hide !== undefined) f.group.visible = !s.hide;
      if (s.mood) f.mood = s.mood;
      if (s.face) f.faceLeft = s.face === 'left';
      if (s.to) {
        const a = f.root.clone(), b = place(s.to), was = f.pose;
        b.y = anchors[s.to] || ['chair', 'bed', 'low_door'].includes(s.to) ? b.y : 0;
        f.held = null; f.lower = null; f.faceLeft = b.x < a.x;
        f.play(s.clip || 'walk');
        await tween(Math.max(0.5, Math.min(1.8, a.distanceTo(b) / 0.9)), t => f.root.lerpVectors(a, b, t));
        f.play(s.clip === 'walk' ? was : f.pose);
        if (!s.face && roomState.looks) { // whoever walks up to somebody looks at them
          let who = null, d = 1;
          for (const o of figures.values()) { const far = Math.hypot(o.root.x - b.x, o.root.z - b.z); if (o !== f && !o.ambient && o.group.visible && Math.abs(o.root.y - b.y) < 1 && far < d) { d = far; who = o; } }
          if (who) f.faceLeft = who.root.x < b.x;
        }
      } else if (s.clip) {
        f.take(s.clip);
        await tween(1.4, () => {});
      }
    }));
  }

  async function fx(name) {
    if (name === 'lampflare') { light.flare = 1; return tween(1, () => {}); }
    if (name === 'lightsout') { light.cutTo = 1; return; }
    if (name === 'lightson') { light.cutTo = 0; light.flare = 0.5; return; }
    if (name === 'thunder') { parts.weather = 'rain'; if (!calm()) light.lightning(); await tween(0.35, () => {}); bus.emit('sound', { id: 'thunder' }); return; }
    if (name === 'dooropen') {
      if (doorOpen) return;
      doorOpen = true;
      if (roomState && roomState.time === 'dawn') light.set({ ...roomState, time: 'day' }, 5);
      return tween(calm() ? 0.4 : 2.2, f => { light.door = ease(f); set.door(ease(f)); });
    }
    if (name === 'echo') {
      const mine = 'echo_' + roomState?.shape; // three notes of this life's own object, once the sound designer has made them
      bus.emit('sound', { id: sounds.includes(mine) ? mine : 'boat_notes' }); light.echo = 0;
      for (const id of ['shoe_dad', 'shoes_red', ...(SHAPE_PROPS[roomState?.shape] || [])]) if (props.has(id)) rim(props.get(id).obj);
      await tween(1.4, f => set.echo(Math.max(0, Math.min(1, (f * 1.4 - 0.15) / 1.1))));
      set.echo(0);
    }
  }
  const SHAPE_PROPS = { ring: ['phone', 'cards_old'], finger: ['chip', 'treasure'], tin: ['tin', 'photos'], note: ['instrument'], tree: ['seedling', 'twig'], clock: ['clock', 'letters', 'envelope'] };
  // A warm shell round the shoe, or the life's own object, while the echo lasts
  const shell = new THREE.MeshBasicMaterial({ color: '#FFB45A', side: THREE.BackSide, toneMapped: false });
  shell.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize( normal + normalize( position + 1e-4 ) ) * 0.007;'); };
  function rim(obj) {
    const made = [];
    obj.traverse(o => { if (o.isMesh) made.push(o); });
    const shells = made.map(o => { const m = new THREE.Mesh(o.geometry, shell); m.raycast = () => {}; o.add(m); return m; });
    tween(1.6, () => {}).then(() => shells.forEach(m => m.removeFromParent()));
  }

  // ---- touch
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(x, y) {
    ndc.set((x / size.w) * 2 - 1, 1 - (y / size.h) * 2);
    ray.setFromCamera(ndc, camera);
    const people = [...figures.values()].filter(f => f.group.visible).map(f => f.mesh);
    const hits = ray.intersectObjects([...people, ...[...props.values()].map(p => p.obj), room.group, ...(shop ? [shop.group] : [])], true);
    for (const h of hits) {
      const f = [...figures.values()].find(v => v.mesh === h.object);
      if (f) { if (f.solidAt(h.uv)) return { kind: 'person', id: f.who, point: real(h.point) }; continue; }
      const p = [...props.entries()].find(([, v]) => { let hit = false; v.obj.traverse(o => { hit ||= o === h.object; }); return hit; });
      if (p) return { kind: 'prop', id: p[0], point: real(h.point) };
      let o = h.object; while (o && !o.userData.id) o = o.parent;
      if (o && objects[o.userData.id]) return { kind: 'object', id: o.userData.id, point: real(h.point) };
      return { kind: 'empty', id: null, point: real(h.point) };
    }
    return { kind: 'empty', id: null, point: null };
  }
  function screenOf(id) { // null: a birthday line speaks of something that is not in this room
    if (ABOUT[id] && !about(id, tmp)) return null;
    const v = real(place(id)).project(camera);
    return { x: (v.x + 1) / 2 * size.w, y: (1 - v.y) / 2 * size.h };
  }
  const LIKE = { small: 'mum', tall: 'dad', round: 'gramps', kid: 'posy', you: 'you' }; // woven people react like the body they have
  // Shows the reaction and reports it. Used by fingers, tests and window.__game.tap().
  function react(hit, x = 0, y = 0) {
    if (!calm()) parts.puff(hit.point || (hit.id && place(hit.id)), hit.kind === 'empty');
    const n = (taps.get(hit.id) || 0); taps.set(hit.id, n + 1);
    let sound = 'soft';
    if (hit.kind === 'person') {
      const list = reactions[hit.id] || reactions[LIKE[figures.get(hit.id).def.base || roomState.looks?.[hit.id]?.base]] || reactions.mum, r = list[n % list.length];
      figures.get(hit.id).playOnce(r.clip, r.mood); sound = r.sound;
    } else if (hit.kind === 'object') {
      sound = (shop && UK_LOW.objects[hit.id] ? shop : room).react(hit.id, n) || 'knock';
      if (hit.id === 'lamp') light.toggle();
    } else if (hit.kind === 'prop') {
      const o = props.get(hit.id).obj, y0 = o.position.y;
      tween(0.35, f => { o.position.y = y0 + Math.sin(f * Math.PI) * 0.06; }); sound = 'knock';
    }
    bus.emit('tap', { kind: hit.kind, id: hit.id, x, y, count: n + 1, sound });
  }
  function tapId(id) {
    const kind = figures.has(id) ? 'person' : props.has(id) ? 'prop' : objects[id] ? 'object' : 'empty';
    const at = screenOf(id);
    if (gesture && gesture.byId(id)) return kind;
    react({ kind, id: kind === 'empty' ? null : id }, at.x, at.y);
    return kind;
  }

  let finger = null;
  const local = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  canvas.addEventListener('pointerdown', e => {
    const p = local(e);
    finger = { ...p, x0: p.x, y0: p.y, drag: false };
    try { canvas.setPointerCapture(e.pointerId); } catch { /* scripted pointer */ }
    if (gesture) { finger.used = gesture.down(p); if (finger.used) return; }
    react(pick(p.x, p.y), p.x, p.y);
  });
  canvas.addEventListener('pointermove', e => {
    const p = local(e);
    wobble.tx = (p.x / size.w - 0.5); wobble.ty = (p.y / size.h - 0.5);
    if (finger && finger.used && gesture) gesture.move(p, finger);
  });
  // Keys for hold, rub and flick. Everything else stays with the interface.
  for (const type of ['keydown', 'keyup']) addEventListener(type, e => {
    if (!gesture?.key || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('#ui [role=dialog]')) return;
    if (gesture.key(e, type === 'keydown')) { e.preventDefault(); e.stopImmediatePropagation(); document.getElementById('ui')?.classList.add('keys'); }
  }, true);
  const up = e => { if (finger && finger.used && gesture) gesture.up(local(e), finger); finger = null; };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  let carried = null; // what the last touch moved, so a card you are too tired for puts it back
  const mover = id => props.has(id) ? props.get(id).obj.position : figures.has(id) ? figures.get(id).root : null;
  const hands = createHands({
    scene, camera, side: () => side, size: () => size, screenOf, place, tween, calm, known: id => props.has(id) || !!objects[id] || figures.has(id),
    thing: id => figures.has(id) ? { kind: 'person', figure: figures.get(id) } : props.has(id) ? { kind: 'prop', obj: props.get(id).obj } : { kind: 'object' },
    addProp(id, pos) { const obj = makeProp(id); obj.position.copy(pos); props.set(id, { obj, held: null }); scene.add(obj); return obj; },
    react: (id, p) => react({ kind: figures.has(id) ? 'person' : props.has(id) ? 'prop' : 'object', id }, p.x, p.y),
    puff: pos => { if (!calm()) parts.puff(pos, false); }, emit: (name, p) => bus.emit(name, p),
  });
  // Runs a beat's touch part. Resolves { option } when the touch answers, { done: true } when the cards come after it, null if stopped.
  function startGesture(t) {
    stopGesture();
    return new Promise(resolve => {
      const pos = mover(t.item); carried = pos && { pos, home: pos.clone() };
      if (hands.kinds.includes(t.kind)) { gesture = hands.start(t, r => { gesture = null; resolve(r); }); return; }
      const end = r => { gesture = null; hands.at(null); resolve(r); };
      const near = (id, p, r = 56) => { const s = screenOf(id); return Math.hypot(s.x - p.x, s.y - p.y) < r; };
      const nearest = p => [...(t.targets || [])].map(x => ({ x, s: screenOf(x.id) }))
        .map(o => ({ ...o, d: Math.hypot(o.s.x - p.x, o.s.y - p.y) })).sort((a, b) => a.d - b.d)[0];
      const dragged = () => figures.get(t.item) ? { get pos() { return figures.get(t.item).root; }, floor: true } : { pos: props.get(t.item)?.obj.position || (ghost ||= place(t.item)) }; // a thing built into the room stays put; a light goes along instead
      let ghost = null;
      const home = t.item && (figures.has(t.item) || props.has(t.item)) ? dragged().pos.clone() : null;
      let pulls = 0;
      const strokes = []; // finger path on the wall patch, 0..1 from its top left
      let lifted = 0, over = false;
      const wallAt = p => {
        const v = new THREE.Vector3((p.x / size.w) * 2 - 1, 1 - (p.y / size.h) * 2, 0.5).unproject(camera).sub(camera.position);
        real(v); const eye = real(camera.position.clone()), k = (DRAW.x - eye.x) / v.x, in01 = n => +Math.max(0.01, Math.min(0.99, n)).toFixed(3);
        v.multiplyScalar(k).add(eye);
        return [in01((v.z - DRAW.z0) / (DRAW.z1 - DRAW.z0)), in01((DRAW.y1 - v.y) / (DRAW.y1 - DRAW.y0))];
      };
      const finishDrawing = () => { if (!over) { over = true; end(strokes.length ? { done: true, strokes } : { done: true }); } };
      const pull = () => {
        pulls++; bus.emit('gesture', { kind: 'pull', step: pulls, of: t.times });
        if (objects[t.item] && !props.has(t.item) && !figures.has(t.item)) room.react(t.item, pulls);
        const o = dragged().pos, a = o.clone();
        const d = { out: [0, 0, 0.12], up: [0, 0.1, 0], down: [0, -0.03, 0], left: [-0.1 * side, 0, 0], right: [0.1 * side, 0, 0] }[t.dir];
        tween(0.25, f => o.set(a.x + d[0] * f, a.y + d[1] * f, a.z + d[2] * f));
        if (pulls >= t.times) end({ done: true });
      };
      gesture = {
        spec: t, end,
        down(p) {
          if (t.kind === 'tap') { const n = nearest(p), h = pick(p.x, p.y); const x = t.targets.find(q => q.id === h.id) || (n.d < 44 ? n.x : null); if (!x) return false; react({ kind: figures.has(x.id) ? 'person' : props.has(x.id) ? 'prop' : 'object', id: x.id }, p.x, p.y); end({ option: x.option }); return true; }
          if (t.kind === 'draw') {
            if (!strokes.length) tween(t.seconds || 12, () => {}).then(() => { if (gesture && gesture.spec === t) finishDrawing(); });
            lifted++; strokes.push([wallAt(p)]); set.strokes(strokes); return true;
          }
          return near(t.item, p, 70);
        },
        move(p, fg) {
          if (t.kind === 'draw') {
            const s = strokes.at(-1), q = wallAt(p), l = s.at(-1);
            if (s.length < 300 && Math.hypot(q[0] - l[0], q[1] - l[1]) > 0.008) { s.push(q); set.strokes(strokes); }
            return;
          }
          if (t.kind !== 'drag') return;
          if (!fg.drag && Math.hypot(p.x - fg.x0, p.y - fg.y0) < 6) return;
          fg.drag = true; if (!mover(t.item)) hands.at(p);
          const o = dragged(), v = new THREE.Vector3((p.x / size.w) * 2 - 1, 1 - (p.y / size.h) * 2, 0.5).unproject(camera).sub(camera.position).normalize(); real(v);
          const plane = o.floor ? 0 : 0.05, k = (plane - camera.position.y) / v.y;
          if (k > 0) { v.multiplyScalar(k).add(real(camera.position.clone())); o.pos.set(Math.max(-1.7, Math.min(1.7, v.x)), plane, Math.max(0.2, Math.min(2.9, v.z))); }
          bus.emit('gesture', { kind: 'drag', step: 0, of: 0 });
        },
        up(p, fg) {
          const far = Math.hypot(p.x - fg.x0, p.y - fg.y0);
          if (t.kind === 'pull') { if (far > 24) pull(); return; }
          if (t.kind === 'draw') { const mine = lifted; tween(2.2, () => {}).then(() => { if (mine === lifted && !(finger && finger.used) && gesture && gesture.spec === t) finishDrawing(); }); return; } // time to lift the crayon and go on
          hands.at(null);
          if (!fg.drag && far < 10 && figures.has(t.item)) { react({ kind: 'person', id: t.item }, p.x, p.y); return; } // a plain tap on somebody you could drag
          const n = nearest(p);
          if (fg.drag && n && n.d < 80) return end({ option: n.x.option });
          if (home) { const o = dragged().pos, a = o.clone(); tween(0.3, f => o.lerpVectors(a, home, f)); }
        },
        byId(id) {
          const x = (t.targets || []).find(q => q.id === id);
          if (x) { end({ option: x.option }); return true; }
          if (t.kind === 'pull' && id === t.item) { pull(); return true; }
          if (t.kind === 'draw' && id === t.surface) { end({ done: true }); return true; }
          return false;
        },
      };
    });
  }
  function stopGesture() { if (gesture) gesture.end(null); }

  // Birth: three blurred faces lean in. A tapped face sharpens; two taps, or `seconds`, clear everything.
  // The faces stay close until the next stage(), which lets them walk home while the camera drifts back.
  const sight = { px: 0, to: 0, speed: 14 };
  const FACES = ['mum', 'dad', 'posy', 'gramps', 'main', 'grown', 'kin', 'out', 'guest'], TORCH = ['posy', 'kin', 'grown', 'main'];
  const SPOTS = [[-0.04, 1.12, 2.55], [-0.2, 1.52, 2.1], [0.23, 1.27, 2.35]];
  async function intro(seconds) {
    const run = stageRun, age = roomState.age;
    for (const f of [...figures.values()]) if (f.outfit === 'baby') { // you are looking out of that bundle, so it is not in the picture
      const plain = createFigure(f.who, await loadArt(content.characters.pickFigure(f.who, age, roomState), undefined, tier === 'lite' ? 3 : 5), clips, shared);
      if (run !== stageRun) return plain.dispose();
      scene.remove(f.group); f.dispose(); scene.add(plain.group); figures.set(f.who, plain);
    }
    const near = [...figures.values()].filter(f => !f.held && f.who !== 'you' && !f.ambient).sort((a, b) => FACES.indexOf(a.who) - FACES.indexOf(b.who)).slice(0, 3);
    for (const f of figures.values()) f.group.visible = near.includes(f);
    for (const p of props.values()) p.obj.visible = false;
    born = new Set(near.map(f => f.who));
    setView(BIRTH, 0);
    near.forEach((f, i) => {
      const s = SPOTS[i], flip = i === 2 ? -1 : 1;
      f.faceLeft = i === 2; f.pose = 'idle'; f.play('idle'); f.mood = 'happy';
      const x = s[0] - f.face.x * flip, y = s[1] - f.face.y;
      tween(calm() ? 0 : 1.6 + i * 0.4, k => f.root.set(x + (i - 1) * 0.1 * (1 - ease(k)), y - 0.3 * (1 - ease(k)), s[2] - 0.5 * (1 - ease(k))));
    });
    sight.px = 16; sight.to = 9; sight.speed = 3;
    return new Promise(done => {
      let n = 0, ended = false;
      const stop = () => { if (ended) return; ended = true; off(); sight.to = 0; sight.speed = 14; done(); };
      const off = bus.on('tap', t => {
        const f = figures.get(t.id);
        if (f) f.sharp(true);
        if (++n > 1) stop(); else sight.to = 6;
      });
      tween(seconds, () => {}).then(stop);
    });
  }

  // ---- frame
  function figureFrame(dt) {
    shared.uYaw.value = Math.atan2(cam.pos.x - cam.look.x, cam.pos.z - cam.look.z);
    shared.side = side; shared.uYawWorld.value = shared.uYaw.value * side; real(shared.uKeyWorld.value.copy(light.keyDir)); real(shared.uLampWorld.value.copy(light.lampPos));
    for (const f of figures.values()) if (!f.held) f.update(dt, tier === 'lite');
    for (const f of figures.values()) if (f.held) {
      place(f.held, f.root); f.root.y -= f.def.height / 100 * 0.35; f.root.z += 0.03;
      f.update(dt, tier === 'lite');
    }
    for (const p of props.values()) if (p.held) place(p.held, p.obj.position);
  }
  function aim(w, h) {
    camera.position.copy(cam.pos);
    if (!calm() && !(gesture && gesture.spec.kind === 'draw')) { // the wall holds still while you draw
      const c = Math.cos(shared.uYaw.value), sway = Math.sin(wobble.t * 0.4) * 0.03 + wobble.x * side * 0.22;
      camera.position.x += sway * c; camera.position.z -= sway * Math.sin(shared.uYaw.value);
      camera.position.y += Math.sin(wobble.t * 0.31) * 0.02 - wobble.y * 0.1;
    }
    real(camera.position); camera.lookAt(real(tmp.copy(cam.look)));
    const dist = cam.pos.distanceTo(cam.look);
    camera.aspect = w / h;
    camera.fov = 2 * Math.atan(cam.width / 2 / dist / camera.aspect) * 180 / Math.PI;
    camera.setViewOffset(w, h, 0, (0.5 - LOOK_AT_SCREEN_Y) * h, w, h);
    camera.updateMatrixWorld();
  }
  let raf = 0, last = performance.now(), frames = 0, sinceShadow = 9, turn = 0;
  const peak = { calls: 0, triangles: 0, nextCalls: 0, nextTriangles: 0 };
  // Shadow maps cost a second drawing of the room. While something moves they take turns, one per frame; at rest 6 times a second.
  function shadows() {
    if (tier !== 'full') return;
    const busy = moves.size > 0 || light.busy || (gesture && finger) || [...figures.values()].some(f => f.once);
    if (++sinceShadow < (busy ? 1 : 5)) return;
    sinceShadow = 0; light.redraw((turn ^= 1) ? 'key' : 'lamp');
  }
  function draw() {
    renderer.info.autoReset = false; renderer.info.reset();
    if (sight.px > 0.4) blur.render(scene, camera, size.w, size.h, sight.px);
    else { camera.layers.enable(1); renderer.render(scene, camera); camera.layers.disable(1); }
    const r = renderer.info.render;
    peak.nextCalls = Math.max(peak.nextCalls, r.calls); peak.nextTriangles = Math.max(peak.nextTriangles, r.triangles);
    if (frames % 30 === 0) { peak.calls = peak.nextCalls; peak.triangles = peak.nextTriangles; peak.nextCalls = peak.nextTriangles = 0; }
  }
  function frame(now) {
    if (document.hidden) return; // visibilitychange starts it again
    raf = requestAnimationFrame(frame);
    const real = (now - last) / 1000; last = now;
    watchSpeed(real);
    const dt = Math.max(0, Math.min(0.05, real)) * time.scale;
    wobble.t += dt; wobble.x += (wobble.tx - wobble.x) * 0.05; wobble.y += (wobble.ty - wobble.y) * 0.05;
    for (const m of [...moves]) { m.t += dt; const f = Math.min(1, m.t / m.d); m.step(f); if (f >= 1) { moves.delete(m); m.done(); } }
    sight.px += Math.max(-sight.speed * dt, Math.min(sight.speed * dt, sight.to - sight.px));
    const torch = light.cutTo && TORCH.find(p => figures.has(p));
    if (torch) { // Posy holds the torch; in other families the third person does
      place(torch + '.handR', light.torch); light.torch.z += 0.9; light.torch.y += 0.15; // from in front, so it lights faces and not only edges
      let n = 0; light.torchAt.set(0, 0, 0);
      for (const f of figures.values()) if (f.who !== torch && !f.ambient) { light.torchAt.add(tmp.copy(f.root).setY(f.root.y + f.def.height / 130)); n++; }
      if (n) light.torchAt.divideScalar(n); else light.torchAt.set(0, 0.9, 1);
    }
    gesture?.tick?.(dt); street.tick(dt); shop?.update(dt);
    room.update(dt, wobble.t); light.update(dt); figureFrame(dt); aim(size.w, size.h); light.aimFill(camera, side); hands.frame();
    parts.moteColour.copy(light.now.key).lerp(MOTE, 0.6); parts.update(dt, calm()); set.update(light.now, light);
    if (light.dark > 0.5) parts.mesh.visible = false; else parts.mesh.visible = tier === 'full';
    shadows(); draw();
    frames++;
  }
  const MOTE = new THREE.Color('#FFD9A0');
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf); // the browser keeps a pending frame while hidden, so drop it or a second loop starts
    if (document.hidden) return;
    last = performance.now(); slow.t = slow.n = 0;
    raf = requestAnimationFrame(frame);
  });

  // Restages a remembered moment and returns it as a small picture for the album: framed on the people, drawn at twice its size.
  async function picture({ room: state, stage: spec }, { w = 326, h = 300 } = {}) {
    sweepStage = false; light.endSweep(); setRoom(state, true);
    await stage(spec, { instant: true });
    finishMoves();
    light.darkTo = light.dark = 0; sight.px = sight.to = 0;
    if ((spec.enter || []).some(s => s.fx === 'lightsout')) light.cut = light.cutTo = 1;
    light.update(0); figureFrame(0.4); set.update(light.now, light); parts.mesh.visible = false;
    // The scene's own camera stays where it stood, so nobody slides behind anybody; only the frame closes in on the people.
    const v = views[here] || views.wide, look = new THREE.Vector3(...v.look), away = new THREE.Vector3(...v.pos).sub(look).normalize();
    const across = new THREE.Vector3(away.z, 0, -away.x).normalize(), above = new THREE.Vector3().crossVectors(away, across), far = Math.hypot(...v.pos.map((n, i) => n - v.look[i])), people = [...figures.values()].filter(f => f.group.visible && !f.ambient);
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    const seen = (p, s) => { tmp.copy(p).sub(look); const k = far / (far - tmp.dot(away)); return [tmp.dot(across) * k + s * k, tmp.dot(above) * k]; }; // metres in the plane of the look point
    const top = new THREE.Vector3();
    for (const f of people) for (const [up, b] of [[0, 0.28], [1, 0.22]]) for (const s of [-1, 1]) {
      const t = f.def.height / 100, [x, y] = seen(top.copy(f.root).setY(f.root.y + up * t), s * t * (f.held ? 0.5 : b)); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    let wide = v.width * 0.9, cx = 0, cy = 0;
    if (people.length) {
      wide = Math.max(1.5, Math.min(3.8, Math.max(x1 - x0 + 0.25, (y1 - y0 + 0.35) * w / h, v.width > 4 ? 3.5 : 0)));
      cx = (x0 + x1) / 2; cy = Math.max((y0 + y1) / 2, y1 + 0.18 - wide * h / w / 2);
    }
    real(camera.position.set(...v.pos)); camera.lookAt(real(look));
    camera.aspect = w / h; camera.fov = 2 * Math.atan(wide / 2 / far / camera.aspect) * 180 / Math.PI;
    camera.setViewOffset(w, h, cx * side * w / wide, -cy * w / wide, w, h);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld(); light.aimFill(camera, side); light.redraw();
    const ratio = renderer.getPixelRatio();
    renderer.setPixelRatio(2); renderer.setSize(w, h, false);
    renderer.render(scene, camera);
    const url = canvas.toDataURL('image/jpeg', 0.88);
    renderer.setPixelRatio(ratio); renderer.setSize(size.w, size.h, false);
    aim(size.w, size.h); light.redraw(); renderer.render(scene, camera);
    return url;
  }

  addEventListener('resize', resize);
  new ResizeObserver(resize).observe(canvas);
  setTier(settings.quality === 'lite' ? 'lite' : 'full');
  raf = requestAnimationFrame(frame);
  return {
    setRoom, stage, setView, act, fx, picture, intro, startGesture, stopGesture, tapId, screenOf, setTier, finishMoves,
    pulseWant: dir => room.pulseWant?.(dir), // the want object glows or droops for a second
    stats: () => ({ tier, frames, calls: peak.calls, triangles: peak.triangles, home: homeId, view: here, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs.length, art: artCount() }),
  };
}
