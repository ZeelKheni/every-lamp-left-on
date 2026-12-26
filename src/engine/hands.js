// The three newer touches: hold, rub, flick. By finger, mouse and keys.
// With targets a touch answers { option }; without, it resolves { done: true } and the cards come after.
import * as THREE from '../../vendor/three.module.js';

const KINDS = ['hold', 'rub', 'flick'];
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const STAY = 40, REACH = 70, SWIPE = 60, RUB_PX = 900, RUB_TURNS = 4;

// k = { scene, camera, size(), screenOf, place, thing(id) -> { kind, obj?, figure? }, addProp(id, pos), react(id, p), puff(pos), tween, emit, calm }
export function createHands(k) {
  // A ring of light round the finger; it closes as you hold.
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: { f: { value: 0 } },
    vertexShader: 'varying vec2 q; void main() { q = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `varying vec2 q; uniform float f; void main() { float r = length( q ), w = smoothstep( 0.16, 0.0, abs( r - 0.78 ) );
      float on = step( atan( -q.x, -q.y ) / 6.2832 + 0.5, f ); gl_FragColor = vec4( 1.0, 0.72, 0.36, w * ( 0.28 + 0.72 * on ) + smoothstep( 0.8, 0.0, r ) * 0.16 * f ); }`,
  }));
  ring.visible = false; ring.renderOrder = 20; ring.frustumCulled = false; ring.raycast = () => {}; k.scene.add(ring);
  const v = new THREE.Vector3();
  let mark = null; // { x, y, f } in CSS px
  // Turn towards the camera inside a scene that may be mirrored, and stay the right way round.
  const facing = m => { const q = k.camera.quaternion, s = k.side(); m.quaternion.set(q.x, q.y * s, q.z * s, q.w); };
  const seen = p => { p.x *= k.side(); return p.project(k.camera); };
  function showRing() {
    ring.visible = !!mark; if (!mark) return;
    const { w, h } = k.size(), c = k.camera;
    v.set((mark.x / w) * 2 - 1, 1 - (mark.y / h) * 2, 0.5).unproject(c).sub(c.position).normalize();
    ring.position.copy(c.position).addScaledVector(v, 3); ring.position.x *= k.side(); facing(ring);
    ring.scale.setScalar(2 * 3 * Math.tan(c.fov * Math.PI / 360) / h * 124); ring.scale.x *= k.side(); ring.material.uniforms.f.value = mark.f;
  }

  // Frost on glass: a patch in front of the window that the finger wipes away.
  function veil(id) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 20, 64, 64, 64);
    r.addColorStop(0, 'rgba(232,241,246,.95)'); r.addColorStop(0.7, 'rgba(232,241,246,.85)'); r.addColorStop(1, 'rgba(200,200,200,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.14)' : 'rgba(60,50,50,.07)'; g.fillRect((i * 47) % 128, (i * 83 + (i >> 4) * 13) % 128, 3, 3); }
    g.globalCompositeOperation = 'destination-out';
    const map = new THREE.CanvasTexture(c), m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshLambertMaterial({ map, transparent: true, depthWrite: false }));
    map.colorSpace = THREE.SRGBColorSpace; m.raycast = () => {}; m.renderOrder = 4;
    m.position.copy(k.place(id)); m.position.z += 0.03; m.scale.x = k.side(); // flat on the glass, behind whoever sits on the sill
     k.scene.add(m);
    return {
      wipe(p) {
        const s = k.screenOf(id), edge = seen(v.copy(m.position).add(new THREE.Vector3(0.55, 0, 0))), half = Math.max(20, Math.abs((edge.x + 1) / 2 * k.size().w - s.x));
        g.beginPath(); g.arc(64 + (p.x - s.x) / half * 64, 64 + (p.y - s.y) / half * 64, 15, 0, 7); g.fill(); map.needsUpdate = true;
      },
      fade(f) { m.material.opacity = 1 - f * 0.55; },
      free() { k.tween(0.35, f => { m.material.opacity *= 1 - f; }).then(() => { k.scene.remove(m); m.geometry.dispose(); m.material.dispose(); map.dispose(); }); },
    };
  }

  // The card with the focus, so keys and cards always mean the same answer.
  const cards = () => [...document.querySelectorAll('#ui .cards .card')];
  const free = () => document.activeElement === document.body || cards().includes(document.activeElement);

  function start(t, done) {
    const targets = t.targets || null, near = (id, p) => { const s = k.screenOf(id); return Math.hypot(s.x - p.x, s.y - p.y); };
    const things = targets ? targets.map(x => x.id) : [t.item];
    const nearest = (p, r) => things.map(id => ({ id, d: near(id, p) })).sort((a, b) => a.d - b.d).find(o => o.d < r)?.id;
    const reply = id => targets ? { option: targets.find(x => x.id === id).option } : { done: true };
    const focused = () => { if (!targets) return t.item; const i = cards().indexOf(document.activeElement); return (i < 0 ? targets[0] : targets.find(x => x.option === i))?.id; };
    const tell = (step, of) => k.emit('gesture', { kind: t.kind, step, of });
    let closed = false;
    const end = r => { if (closed) return; closed = true; mark = null; showRing(); g.off(); done(r); };
    const g = {
      spec: t, end, down: () => false, move() {}, up() {}, tick() {}, key: () => false, off() {},
      byId(id) { if (!things.includes(id) && id !== t.item) return false; if (targets && !things.includes(id)) return false; g.finish(id); return true; },
      finish: id => end(reply(id)),
    };

    if (t.kind === 'hold') {
      let on = null, lean = 0;
      const bend = f => { // the held thing leans in
        if (!on) return;
        const { obj, figure } = k.thing(on.id), d = f - lean; lean = f;
        if (figure) figure.root.z += d * 0.08; else if (obj) { obj.scale.setScalar(1 + f * 0.14); obj.position.y += d * 0.03; }
      };
      const begin = (id, p, keyed) => { on = { id, x: p.x, y: p.y, t: 0, at: performance.now(), keyed }; mark = { x: p.x, y: p.y, f: 0 }; tell(0, 1); };
      const letGo = away => {
        if (!on) return; const was = on, f = on.t / t.seconds; bend(0); on = null; mark = null; tell(-1, 1);
        if (performance.now() - was.at < 250 && !away && !was.keyed) k.react(was.id, was);
        else if (!away && typeof t.early === 'number' && f > 0.25) end({ option: t.early });
      };
      g.down = p => { const id = nearest(p, REACH); if (!id) return false; begin(id, p); return true; };
      g.move = p => { if (on && !on.keyed && Math.hypot(p.x - on.x, p.y - on.y) > STAY) letGo(true); };
      g.up = () => letGo(false);
      g.tick = dt => { if (!on) return; on.t += dt; const f = Math.min(1, on.t / t.seconds); mark.f = f; bend(f); if (f >= 1) { const id = on.id; tell(1, 1); end(reply(id)); } };
      g.off = () => { bend(0); on = null; };
      g.key = (e, down) => {
        if (e.key !== 'Enter' && e.key !== ' ') return false;
        if (down) { if (on) return true; if (e.repeat) return false; const id = free() && focused(); if (!id) return false; begin(id, k.screenOf(id), true); return true; }
        if (!on?.keyed) return false;
        const quick = performance.now() - on.at < 300, b = document.activeElement;
        if (quick) { letGo(true); if (cards().includes(b)) b.click(); } else letGo(false); // a short press is the card itself
        return true;
      };
    }

    if (t.kind === 'rub') {
      const work = new Map(); // progress for each thing; it is never lost
      let on = null, hid = null, lastKey = null;
      const open = id => {
        if (!work.has(id)) { const th = k.thing(id); work.set(id, { id, th, turns: 0, px: 0, f: 0, step: 0, keys: 0, veil: th.kind === 'object' && /window|sill/.test(id) ? veil(id) : null }); }
        return work.get(id);
      };
      if (!targets && k.thing(t.item).kind === 'object') open(t.item);
      const shuffle = (o, d) => { // what the rubbing does to the thing, d = new progress
        const { figure, obj } = o.th;
        if (figure) { figure.root.x = Math.max(-1.6, Math.min(1.6, figure.root.x + (figure.faceLeft ? -1 : 1) * d * 0.22)); figure.root.z = Math.min(2.85, figure.root.z + d * 0.1); }
        else if (obj) obj.rotation.y += d * 5;
        o.veil?.fade(o.f);
        if (t.reveal && !hid && !k.known(t.reveal)) hid = k.addProp(t.reveal, k.place(o.id).clone());
        if (hid) hid.scale.setScalar(Math.max(0.05, o.f));
      };
      const add = o => {
        const f = Math.min(1, Math.max(o.px < 140 && !o.keys ? 0 : o.turns / RUB_TURNS, o.px / RUB_PX, o.keys / 8, o.f)), d = f - o.f; o.f = f;
        if (d > 0) shuffle(o, d);
        const s = Math.floor(f * 4); if (s > o.step) { o.step = s; tell(s, 4); if (o.th.figure) k.puff(k.place(o.id)); }
        if (mark) mark.f = f;
        if (f >= 1) end(reply(o.id));
      };
      g.down = p => { const id = nearest(p, REACH + 20); if (!id) return false; on = { o: open(id), x: p.x, y: p.y, hx: 0, hy: 0, back: 0, far: 0 }; mark = { ...p, f: on.o.f }; on.o.veil?.wipe(p); return true; };
      g.move = p => {
        if (!on) return;
        const dx = p.x - on.x, dy = p.y - on.y, d = Math.hypot(dx, dy); if (d < 2) return;
        on.x = p.x; on.y = p.y; on.far += d; on.o.px += d; mark.x = p.x; mark.y = p.y; on.o.veil?.wipe(p);
        if (dx * on.hx + dy * on.hy < 0) { on.back += d; if (on.back > 14) { on.o.turns++; on.back = 0; on.hx = dx / d; on.hy = dy / d; } }
        else { on.back = 0; on.hx = on.hx * 0.6 + dx / d * 0.4; on.hy = on.hy * 0.6 + dy / d * 0.4; }
        add(on.o);
      };
      g.up = p => { if (on && on.far < 10) k.react(on.o.id, p); on = null; mark = null; };
      g.off = () => { on = null; for (const o of work.values()) o.veil?.free(); if (t.reveal && !hid && !k.known(t.reveal) && !targets) hid = k.addProp(t.reveal, k.place(t.item).clone()); hid?.scale.setScalar(1); };
      g.key = (e, down) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return false;
        if (!down) return false;
        const id = free() && focused(); if (!id) return false;
        if (e.key === lastKey || e.repeat) return true;
        lastKey = e.key; const o = open(id), s = k.screenOf(id), side = e.key === 'ArrowLeft' ? -1 : 1;
        for (let i = -4; i <= 4; i++) o.veil?.wipe({ x: s.x + side * i * 8, y: s.y + (o.keys - 4) * 7 });
        o.keys++; mark = { ...s, f: o.f }; add(o); return true;
      };
    }

    if (t.kind === 'flick') {
      let from = null, aim = null, busy = false;
      const { kind, obj, figure } = k.thing(t.item), start0 = obj?.position.clone();
      const choose = (dx, dy, most, keyed) => { // a finger must aim at the thing or close beside it
        if (!targets) return { dx, dy };
        const s = k.screenOf(t.item), a = Math.atan2(dy, dx);
        const best = targets.map(x => { const q = k.screenOf(x.id); let d = Math.abs(Math.atan2(q.y - s.y, q.x - s.x) - a); if (d > Math.PI) d = 2 * Math.PI - d; return { x, d, far: Math.hypot(q.y - s.y, q.x - s.x) }; }).sort((p, q) => p.d - q.d)[0];
        return best.d <= Math.min(most, keyed ? most : Math.max(0.35, Math.atan2(75, best.far))) ? { dx, dy, id: best.x.id } : null;
      };
      const landing = go => { // never outside the picture, never in mid-air
        const a = obj.position, d = Math.hypot(go.dx, go.dy) || 1, far = a.y > 0.3 ? 0.3 : 0.8, b = a.clone();
        const { w, h } = k.size();
        for (let f = 1; f > 0.05; f -= 0.1) {
          b.set(Math.max(-1.6, Math.min(1.6, a.x + go.dx * k.side() / d * far * f)), a.y, Math.max(0.3, Math.min(2.8, a.z + go.dy / d * far * f)));
          seen(v.copy(b)); const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h;
          if (x > w * 0.08 && x < w * 0.92 && y > h * 0.1 && y < h * 0.62) return b;
        }
        return a.clone();
      };
      const fly = async go => {
        busy = true; from = null; mark = null; tell(1, 1);
        if (obj) {
          const a = obj.position.clone(), b = go.id ? k.place(go.id).clone() : landing(go), high = Math.min(0.45, 0.2 + a.distanceTo(b) * 0.2);
          if (go.id && k.thing(go.id).figure) b.z += 0.12;
          await k.tween(0.5, f => { obj.position.lerpVectors(a, b, f); obj.position.y += Math.sin(f * Math.PI) * high; obj.rotation.z = Math.sin(f * Math.PI * 2) * 0.5; });
          if (closed) return;
          k.puff(obj.position); k.emit('sound', { id: 'knock' });
          await k.tween(0.18, f => { obj.scale.y = 1 - Math.sin(f * Math.PI) * 0.25; }); // lands with weight
        } else { if (figure) figure.playOnce('reach'); else k.react(t.item, k.screenOf(t.item)); await k.tween(0.35, () => {}); if (closed) return; k.puff(k.place(go.id || t.item)); }
        end(go.id ? reply(go.id) : { done: true });
      };
      g.finish = id => { if (!busy) fly(targets ? { dx: 0, dy: 0, id: things.includes(id) ? id : things[0] } : { dx: 1, dy: 0 }); };
      g.down = p => { if (busy) return true; if (near(t.item, p) > REACH) return false; from = p; mark = { ...p, f: 0 }; return true; };
      g.move = p => { if (!from) return; const d = Math.hypot(p.x - from.x, p.y - from.y); mark.x = p.x; mark.y = p.y; mark.f = Math.min(1, d / SWIPE); if (obj) obj.position.set(start0.x, start0.y + Math.min(0.08, d / 1000), start0.z); };
      g.up = p => {
        if (!from || busy) return;
        const dx = p.x - from.x, dy = p.y - from.y, d = Math.hypot(dx, dy), go = d >= SWIPE && choose(dx, dy, Math.PI / 4); // slow swipes count too
        from = null; mark = null; if (obj) obj.position.copy(start0);
        if (go) fly(go); else if (d < 10) k.react(t.item, p);
      };
      g.off = () => { from = null; if (obj) { obj.rotation.z = 0; obj.scale.y = 1; } };
      g.key = (e, down) => {
        if (!down || busy) return false;
        if (e.key === 'Tab') { aim = null; mark = null; return false; }
        if (ARROWS[e.key] && free()) {
          aim = choose(...ARROWS[e.key], Math.PI / 2, true) || aim;
          if (aim) { const s = aim.id ? k.screenOf(aim.id) : k.screenOf(t.item); mark = { x: s.x + (aim.id ? 0 : aim.dx * 60), y: s.y + (aim.id ? 0 : aim.dy * 60), f: 1 }; if (aim.id) cards()[targets.find(x => x.id === aim.id).option]?.focus(); }
          return true;
        }
        if ((e.key === 'Enter' || e.key === ' ') && aim && !e.repeat) { fly(aim); return true; }
        return false;
      };
    }
    return g;
  }
  return { kinds: KINDS, start, frame: showRing, at(p) { mark = p ? { f: 0, ...p } : null; } };
}
