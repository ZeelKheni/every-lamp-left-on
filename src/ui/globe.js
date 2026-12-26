// The opening: a lamp that is a globe. Flick it and chance decides; tap a little window and that is where you are born.
// globe() -> country id | 'spin' | 'continue'.  globeLand(country) -> 'born' | 'spin'. The screen stays up between the two.
// Simple mode and less motion get one flat picture and a plain button for each country.
import * as art from './art.js';
import { patches, seams, point, PLACES } from './earth.js';

const RAD = Math.PI / 180, TILT = 20, ROLL = -.2, IDLE = -30; // degrees a second; minus = the near side moves right, as the Earth does
const GHOST_AFTER = 4, SPIN = 2, FLICK = .4; // seconds, seconds, px per ms
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const out3 = k => 1 - (1 - k) ** 3, smooth = k => k * k * (3 - 2 * k), turn = d => ((d + 180) % 360 + 360) % 360 - 180;

let glow = null; // one soft light, drawn once and reused
function softLight() {
  if (glow) return glow;
  glow = document.createElement('canvas'); glow.width = glow.height = 128;
  const g = glow.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,236,180,1)'); r.addColorStop(.3, 'rgba(255,196,96,.55)'); r.addColorStop(1, 'rgba(255,160,60,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return glow;
}
function house(g, x, y, s) { // s = width
  const w = s / 2, h = s * .62;
  g.beginPath(); g.moveTo(x - w, y + h); g.lineTo(x - w, y - h * .28); g.lineTo(x, y - h * 1.15); g.lineTo(x + w, y - h * .28); g.lineTo(x + w, y + h); g.closePath();
}

export function createGlobe({ el, pic, hidden, button, sound, show, panel, live, ms, isLite, isCalm, setKey, root }) {
  let me = null, known = [];
  const alive = m => m === me && m.screen.isConnected && !m.screen.closest('.leaving');

  function make(countries, enter) {
    const flat = isLite() || isCalm(), old = me;
    const m = me = {
      flat, calm: isCalm(), countries: countries.map(c => ({ ...c, place: PLACES[c.id] || [0, 0], v: point(PLACES[c.id] || [0, 0]), x: 0, y: 0, z: 1, swell: 0, hit: 0 })),
      lon: old ? old.lon : -40, tilt: TILT, vel: IDLE, mode: 'idle', plan: null, enter: enter && !flat ? 0 : 1, lift: 0, liftTo: 0, fall: 0, flash: 0, chosen: null, dim: 0, press: 0,
      idle: 0, ghosted: false, dirty: true, answer: null, front: null, tickAt: 0, hover: null, W: 0, H: 0, R: 1, cx: 0, cy: 0, panelH: 0, born: performance.now(),
    };
    const s = m.screen = el('div', 'globe gl' + (flat ? ' flat' : '')), canvas = m.canvas = el('canvas', 'earth');
    canvas.setAttribute('aria-hidden', 'true'); m.g = canvas.getContext('2d');
    m.head = el('h1', 'where', 'Where will you be born?');
    const go = c => e => { if (flat || e.detail === 0) pick(m, c); }; // on the globe, fingers are read in down() and up()
    m.spin = button('ball', hidden('Spin the globe'), e => { if (e.detail === 0) flick(m, -1); }, null);
    m.list = el('div', 'homes');
    m.countries.forEach(c => {
      c.b = button(flat ? 'second home' : 'spot', flat ? [pic(art.home(c.id), 'mini'), el('span', '', c.name)] : hidden(c.name), go(c), flat ? 'lamp' : null);
      if (!flat) c.b.addEventListener('focus', () => { if (root.classList.contains('keys') && m.answer) { m.hand?.remove(); m.idle = 0; travel(m, c, .55, () => { m.mode = 'rest'; }); sound('pebble'); } });
      m.list.append(c.b);
    });
    m.plate = el('div', 'plate'); m.plate.setAttribute('aria-hidden', 'true');
    m.foot = el('div', 'under-globe');
    if (flat) { const box = m.box = el('div', 'picture'); box.append(canvas, m.spin); s.append(m.head, box, m.list, m.foot); }
    else s.append(canvas, m.head, m.spin, m.list, m.plate, m.foot);
    m.touchable = flat ? m.box : s;
    m.touchable.addEventListener('pointerdown', e => down(m, e)); m.touchable.addEventListener('pointermove', e => move(m, e));
    m.touchable.addEventListener('pointerup', e => up(m, e)); m.touchable.addEventListener('pointercancel', e => up(m, e, true));
    m.watch = new ResizeObserver(() => size(m)); m.watch.observe(canvas);
    return m;
  }
  function open(m, first) {
    m.screen.classList.add('globe'); show(m.screen, first); size(m); draw(m);
    if (!m.running) { m.running = true; m.last = performance.now(); requestAnimationFrame(t => frame(m, t)); }
  }
  function size(m) {
    const w = m.canvas.clientWidth, h = m.canvas.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    if (!w || (w === m.W && h === m.H)) return;
    m.W = w; m.H = h; m.canvas.width = Math.round(w * d); m.canvas.height = Math.round(h * d); m.g.setTransform(d, 0, 0, d, 0, 0); m.dirty = true;
    if (m.card) m.panelH = m.card.offsetHeight;
    if (m.running) draw(m);
  }

  // ---- fingers
  const at = (m, e) => { const r = m.canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const nearest = (m, p) => m.countries.filter(c => c.z > .1).map(c => ({ c, d: Math.hypot(c.x - p.x, c.y - 2 - p.y) })).filter(o => o.d < 32).sort((a, b) => a.d - b.d)[0]?.c || null;
  const onBall = (m, p) => m.flat || (m.enter < 1 ? Math.hypot(p.x - m.W / 2, p.y - m.H * .45) < m.W * .4 : Math.hypot(p.x - m.cx, p.y - m.cy) < m.R * 1.12);
  function spark(m, p, kind) { const b = el('i', kind); for (let i = 0; i < (kind === 'dust' ? 5 : 3); i++) b.append(el('b')); b.style.transform = `translate(${p.x}px,${p.y}px)`; (m.flat ? m.box : m.screen).append(b); setTimeout(() => b.remove(), 450); }
  function wake(m) { m.idle = 0; if (m.hand) { m.hand.remove(); m.hand = null; } }
  function down(m, e) {
    if (e.target.closest('button:not(.ball,.spot)') || e.target.closest('.panel') || m.mode === 'fall' || m.finger) return;
    const p = at(m, e), c = nearest(m, p), ball = onBall(m, p);
    wake(m); m.flash = 1; m.dirty = true;
    if (c) c.hit = 1;
    spark(m, p, c ? 'stitches' : 'dust'); sound(c ? 'bulb' : ball ? 'drag' : 'soft');
    if (!ball || m.plan) return;
    m.finger = { id: e.pointerId, from: p, last: p, c, trail: [{ ...p, t: performance.now() }], lon: m.lon };
    try { m.touchable.setPointerCapture(e.pointerId); } catch { /* the finger has already gone */ }
    if (m.answer || m.card) { m.mode = 'held'; m.vel = 0; }
  }
  function move(m, e) {
    const p = at(m, e), f = m.finger;
    if (!f) { if (e.pointerType === 'mouse') { m.hover = m.answer ? nearest(m, p) : null; m.touchable.style.cursor = m.hover ? 'pointer' : onBall(m, p) ? 'grab' : ''; } return; }
    if (f.id !== e.pointerId) return;
    f.trail.push({ ...p, t: performance.now() }); if (f.trail.length > 8) f.trail.shift();
    if (!m.flat && m.mode === 'held') {
      m.lon -= (p.x - f.last.x) / m.R / RAD; m.tilt = clamp(m.tilt + (p.y - f.last.y) / m.R / RAD * .6, TILT - 32, TILT + 36);
      if (Math.abs(turn(m.lon - f.lon)) > 24) { f.lon = m.lon; sound('drag'); }
    }
    f.last = p;
  }
  function up(m, e, lost) {
    const f = m.finger; if (!f || f.id !== e.pointerId) return;
    m.finger = null;
    if (m.mode === 'held') { m.mode = 'idle'; if (m.card && !m.flat) travel(m, m.chosen, .5, () => { m.mode = 'rest'; }); } // with the card up, it swings back
    if (lost) return;
    const p = at(m, e), now = performance.now(), then = f.trail.find(t => now - t.t < 110) || f.trail.at(-1), far = Math.hypot(p.x - f.from.x, p.y - f.from.y);
    const vx = (p.x - then.x) / Math.max(16, now - then.t), speed = Math.hypot(vx, (p.y - then.y) / Math.max(16, now - then.t)), way = Math.abs(p.x - then.x) < 4 ? -1 : -Math.sign(vx);
    if (far > 24 && speed > FLICK) return flick(m, way, speed);
    if (far > 10) { if (!m.flat && !m.card) m.vel = -vx * 1000 / m.R / RAD; return; }
    if (m.card) return;
    if (f.c) pick(m, f.c); else flick(m, -1);
  }
  function flick(m, way, speed = .9) {
    if (m.card) { m.plan = null; return m.again(); }
    if (!m.answer || m.enter < .5) return;
    m.vel = way * clamp(speed * 1000 / m.R / RAD, 480, 1100); m.mode = 'spin'; m.chosen = null; m.flash = 1;
    sound('sweep'); settle(m, 'spin');
  }
  function pick(m, c) {
    if (!m.answer || m.enter < .5) return;
    m.chosen = c; c.hit = 1; m.vel = 0; m.mode = 'rest'; m.plan = null; m.flash = 1; m.dirty = true;
    if (root.classList.contains('keys')) sound('bulb');
    settle(m, c.id);
  }
  function settle(m, what) {
    const done = m.answer; m.answer = null; wake(m); m.hover = null;
    m.screen.classList.add('picked'); m.list.inert = m.foot.inert = m.spin.inert = true;
    done(what);
  }

  // ---- the way to one window
  function travel(m, c, seconds, then, way = 0) {
    let by = turn(c.place[0] - m.lon);
    if (way) { const want = Math.max(300, Math.abs(m.vel) * seconds / 3); if (Math.sign(by) !== way) by += way * 360; while (Math.abs(by) < want) by += way * 360; }
    m.mode = 'plan'; m.plan = { from: m.lon, by, tilt: m.tilt, tiltBy: c.place[1] - 14 - m.tilt, t: 0, seconds, ease: way ? out3 : smooth, then };
  }
  function land(m, c, done) {
    const spun = m.chosen !== c, arrive = () => {
      m.mode = 'rest'; m.chosen = c; m.flash = 1; m.dirty = true; c.hit = 1; sound('lamp'); live.textContent = c.name;
      m.wait = { t: 0, seconds: m.calm ? .05 : .4, then: () => raise(m, c, done) };
    };
    m.screen.classList.add('picked');
    if (m.flat) {
      if (m.calm || !spun) return arrive();
      const others = m.countries, last = others.indexOf(c); let left = others.length + last + 1, i = -1; // the light runs along the windows and stops at one
      const hop = () => { i = (i + 1) % others.length; m.chosen = others[i]; others[i].hit = 1; m.dirty = true; if (--left <= 0) arrive(); else { sound('pebble'); m.wait = { t: 0, seconds: .1 + .16 / left, then: hop }; } };
      return hop();
    }
    if (spun && m.mode !== 'spin') { m.vel = -700; sound('sweep'); }
    m.chosen = null; m.goal = c;
    travel(m, c, spun ? SPIN : .7, arrive, spun ? Math.sign(m.vel) || -1 : 0);
  }
  function raise(m, c, done) {
    const p = m.card = panel('birth'), name = el('h2', '', c.name), from = performance.now();
    name.id = 'ui-born'; p.setAttribute('aria-labelledby', name.id);
    const words = el('div', 'about'); words.append(name); if (c.note) words.append(el('p', 'about-note', c.note));
    const top = el('div', 'place'); top.append(pic(art.home(c.id), 'dusk'), words);
    const early = e => e.detail > 0 && performance.now() - from < ms(.35); // a tap meant for the globe
    const yes = button('main', 'Be born here', e => { if (!early(e)) born(m, c, done); }, 'card'), no = button('second', 'Spin again', e => { if (!early(e)) m.again(); }, 'card');
    m.again = () => {
      const w = p; m.card = null; m.liftTo = 0; m.chosen = null; m.vel = -800; m.mode = 'spin'; m.dirty = true;
      w.inert = true; w.classList.remove('panel'); w.classList.add('drop'); setTimeout(() => w.remove(), ms(.25));
      sound('sweep'); done('spin');
    };
    const row = el('div', 'pair'); row.append(yes, no); p.inner.append(top, row); m.screen.append(p);
    m.panelH = p.offsetHeight; m.liftTo = 1; m.dirty = true; sound('paper');
    yes.focus({ preventScroll: true });
  }
  function born(m, c, done) { // fall into the light of the window
    if (m.mode === 'fall') return;
    m.mode = 'fall'; m.dirty = true; m.card.inert = true; m.card.classList.add('drop'); m.finger = null; sound('door');
    m.screen.classList.add('falling');
    m.wait = { t: 0, seconds: m.flat ? .35 : 1.1, tick: k => { m.fall = k; m.dirty = true; }, then: () => { m.fall = 1; draw(m); m.stop = true; done('born'); } };
  }

  // ---- one frame
  function frame(m, now) {
    if (!alive(m)) { m.running = false; if (m !== me) m.watch.disconnect(); return; }
    requestAnimationFrame(t => frame(m, t));
    const real = Math.min(.1, (now - m.last) / 1000), dt = real * 1000 / ms(1); m.last = now;
    if (m.stop) return;
    if (m.enter < 1) m.enter = Math.min(1, m.enter + dt / 1.1);
    const near = (a, b, rate) => { const v = mix(a, b, 1 - Math.exp(-dt * rate)); if (Math.abs(v - b) < .002) return b; m.dirty = true; return v; };
    m.lift = near(m.lift, m.liftTo, 7); m.flash = near(m.flash, 0, 4); m.press = near(m.press, m.finger ? 1 : 0, 18); m.dim = near(m.dim, m.chosen ? 1 : 0, 6);
    for (const c of m.countries) { c.hit = near(c.hit, 0, 6); c.swell = near(c.swell, c === m.chosen ? 1 : 0, 8); }
    if (m.wait) { const w = m.wait; w.t += dt; w.tick?.(Math.min(1, w.t / w.seconds)); if (w.t >= w.seconds) { m.wait = null; w.then(); } }
    if (!m.flat) {
      if (m.mode === 'idle') { m.vel += ((m.hover ? 0 : IDLE) - m.vel) * (1 - Math.exp(-dt * 1.7)); m.lon += m.vel * dt; m.tilt = near(m.tilt, TILT, 2.5); ghost(m, dt); }
      else if (m.mode === 'spin') m.lon += m.vel * dt;
      else if (m.mode === 'plan') {
        const p = m.plan; p.t += dt; const k = Math.min(1, p.t / p.seconds);
        m.lon = p.from + p.by * p.ease(k); m.tilt = p.tilt + p.tiltBy * smooth(k); m.vel = p.by / p.seconds * 3 * (1 - k) ** 2;
        if (k >= 1) { m.plan = null; m.vel = 0; p.then(); }
      }
    }
    if (!m.flat || m.dirty) { m.dirty = false; draw(m); }
  }
  function ghost(m, dt) { // the hand shows the one thing to do, once
    if (m.enter < 1 || !m.answer) return;
    m.idle += dt;
    if (!m.ghosted && m.idle > GHOST_AFTER) { m.ghosted = true; m.hand = pic(art.hand(), 'ghost'); m.handT = 0; m.screen.append(m.hand); }
    if (!m.hand) return;
    m.handT += dt; const k = m.handT / 1.4;
    if (k >= 1) { m.hand.remove(); m.hand = null; return; }
    const e = k < .3 ? 0 : k > .62 ? 1 : ((k - .3) / .32) ** 2;
    if (e > 0 && e < 1) m.vel = -90 - 330 * e;
    m.hand.style.transform = `translate(${m.cx + m.R * mix(-.62, .6, e)}px,${m.cy + m.R * (.34 - .12 * Math.sin(e * 3))}px)`;
  }

  // ---- drawing
  function view(m) {
    const { W, H } = m, e = smooth(m.enter), R0 = Math.min(W * .365, H * .2, 190), free = H - m.panelH, R1 = Math.min(R0, free * .33);
    let cx = mix(W * .42, W / 2, e), cy = mix(H * .61, H * .45, e), R = mix(R0 * .32, R0, e);
    cy = mix(cy, free * .5, m.lift); R = mix(R, R1, m.lift) * (1 - .018 * m.press);
    m.cx = cx; m.cy = cy; m.R = R;
    if (m.fall > 0 && m.chosen) { // the window comes to the middle and opens
      const t = spin(m, m.chosen.v), k = m.fall ** 2.2, big = R * (1 + 15 * k), px = mix(cx + t[0] * R, W / 2, smooth(m.fall)), py = mix(cy - t[1] * R, H * .42, smooth(m.fall));
      m.cx = px - t[0] * big; m.cy = py + t[1] * big; m.R = big;
    }
  }
  function basis(m) { const a = m.lon * RAD, t = m.tilt * RAD; m.b = [Math.cos(a), Math.sin(a), Math.cos(t), Math.sin(t), Math.cos(ROLL), Math.sin(ROLL)]; }
  function spin(m, [x, y, z]) {
    const [ca, sa, ct, st, cr, sr] = m.b, x1 = x * ca - z * sa, z1 = x * sa + z * ca, y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
    return [x1 * cr - y2 * sr, x1 * sr + y2 * cr, z2];
  }
  function windows(m, s) { // all the light first, so no window is washed out by the one beside it
    const list = m.countries.filter(c => c.z > .02).sort((a, b) => a.swell - b.swell || a.z - b.z);
    for (const c of list) shine(m, m.g, c, s);
    for (const c of list) windowAt(m, m.g, c, s);
  }
  const wide = (c, s) => s * (1 + c.swell * .9) * (1 - .16 * Math.sin(c.hit * Math.PI));
  function shine(m, g, c, s) {
    const k = c.swell, size = wide(c, s), dull = m.dim * (1 - k), beat = m.calm ? .5 : .5 + .5 * Math.sin(performance.now() / 420 + c.place[0]);
    const light = size * (1.75 + beat * .35 + c.hit * 1.3 + k * .3);
    g.globalAlpha = (1 - dull * .8) * clamp(c.z * 5, 0, 1); g.drawImage(softLight(), c.x - light, c.y - light, light * 2, light * 2);
  }
  function windowAt(m, g, c, s) {
    const size = wide(c, s), dull = m.dim * (1 - c.swell);
    g.globalAlpha = clamp(c.z * 8, 0, 1); house(g, c.x, c.y, size); g.lineJoin = 'round'; g.lineWidth = Math.max(4, size * .22); g.strokeStyle = '#3A2A24'; g.stroke();
    g.fillStyle = dull > .5 ? '#E3A45C' : '#FFF1C4'; g.fill(); g.lineWidth = Math.max(1.5, size * .08); g.strokeStyle = '#B4622A';
    g.beginPath(); g.moveTo(c.x, c.y - size * .4); g.lineTo(c.x, c.y + size * .62); g.moveTo(c.x - size / 2, c.y + size * .1); g.lineTo(c.x + size / 2, c.y + size * .1); g.stroke(); g.globalAlpha = 1;
  }
  function draw(m) {
    if (!m.W) return;
    if (m.flat) drawFlat(m); else drawBall(m);
    if (m.fall > 0) { const g = m.g; g.globalAlpha = m.flat ? 0 : clamp((m.fall - .45) / .5, 0, 1); g.fillStyle = '#FFE9BF'; g.fillRect(0, 0, m.W, m.H); g.globalAlpha = 1; }
  }
  function drawBall(m) {
    basis(m); view(m);
    const { g, W, H, cx, cy, R } = m, warm = clamp(.78 + .22 * m.flash + Math.min(.2, Math.abs(m.vel) / 3000), 0, 1.1), light = (x, y, r, a) => { g.globalAlpha = Math.min(1, a); g.drawImage(softLight(), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
    g.fillStyle = '#17131A'; g.fillRect(0, 0, W, H);
    light(cx, cy, Math.min(R * 2.5, W * .64), .55 * warm); light(cx, cy, R * 1.5, .75 * warm);
    for (const c of m.countries) { const t = spin(m, c.v); c.x = cx + t[0] * R; c.y = cy - t[1] * R; c.z = t[2]; c.t = t; }
    if (!m.fall) for (const c of m.countries) if (c.z < 0) { // the far windows throw their light on the wall behind
      g.globalAlpha = Math.min(.2, -c.z * .3) * warm; g.fillStyle = '#FFB45A'; house(g, cx + c.t[0] * R * 2, cy - c.t[1] * R * 1.35, R * .42); g.fill(); g.globalAlpha = 1;
    }
    // stand: foot, post and a brass arm that holds the globe at both ends of its axis
    const ax = Math.sin(ROLL), ay = Math.cos(ROLL), foot = cy + R * 1.36;
    if (!m.fall) {
      g.lineCap = 'round'; g.lineJoin = 'round';
      light(cx, foot, R * .95, .3 * warm);
      const pole = (w, col) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.arc(cx, cy, R * 1.1, -Math.PI / 2 - ROLL, Math.PI / 2 - ROLL, true); g.stroke(); g.beginPath(); g.moveTo(cx, cy + R * 1.09); g.lineTo(cx, foot); g.stroke(); };
      pole(R * .085, '#3A2A24'); pole(R * .05, '#C9A24A');
      g.fillStyle = '#6F4A34'; g.strokeStyle = '#2A1714'; g.lineWidth = Math.max(2, R * .02); g.beginPath(); g.moveTo(cx - R * .42, foot + R * .1); g.quadraticCurveTo(cx - R * .34, foot - R * .08, cx, foot - R * .08); g.quadraticCurveTo(cx + R * .34, foot - R * .08, cx + R * .42, foot + R * .1); g.closePath(); g.fill(); g.stroke();
    }
    // the shade: cloth lit from inside
    const cloth = g.createRadialGradient(cx - R * .12, cy - R * .1, R * .05, cx, cy, R);
    cloth.addColorStop(0, '#FFDC95'); cloth.addColorStop(.45, '#FFB458'); cloth.addColorStop(.8, '#EE8636'); cloth.addColorStop(1, '#B24F22');
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = cloth; g.fill(); g.clip();
    g.strokeStyle = 'rgba(138,59,34,.3)'; g.lineWidth = Math.max(1, R * .009);
    for (const s of seams) { let on = false; g.beginPath(); for (const v of s) { const t = spin(m, v); if (t[2] > 0) { const x = cx + t[0] * R, y = cy - t[1] * R; on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } else on = false; } g.stroke(); }
    // land: a soft edge below, the felt, then the stitches
    const shown = [];
    for (const p of patches) {
      const path = new Path2D(); let front = 0, first = true;
      for (const v of p.edge) { const t = spin(m, v); let k = 1; if (t[2] > 0) front++; else k = 1.03 / (Math.hypot(t[0], t[1]) || 1); const x = cx + t[0] * k * R, y = cy - t[1] * k * R; first ? path.moveTo(x, y) : path.lineTo(x, y); first = false; }
      if (front) { path.closePath(); shown.push([p, path]); }
    }
    g.translate(0, R * .022); g.fillStyle = 'rgba(92,42,26,.55)'; for (const [, path] of shown) g.fill(path); g.translate(0, -R * .022);
    g.fillStyle = '#3D6B63'; g.strokeStyle = '#5F8A83'; g.lineWidth = Math.max(1, R * .012); for (const [, path] of shown) { g.fill(path); g.stroke(path); }
    g.strokeStyle = '#F1E2C6'; g.lineWidth = Math.max(1.1, R * .0125); g.beginPath();
    for (const [p] of shown) for (const [a, b] of p.stitches) { const s = spin(m, a); if (s[2] < .12) continue; const t = spin(m, b); g.moveTo(cx + s[0] * R, cy - s[1] * R); g.lineTo(cx + t[0] * R, cy - t[1] * R); }
    g.stroke();
    const round = g.createRadialGradient(cx - R * .15, cy - R * .15, R * .3, cx, cy, R); round.addColorStop(0, 'rgba(255,226,160,.2)'); round.addColorStop(.6, 'rgba(255,200,120,.02)'); round.addColorStop(1, 'rgba(60,20,24,.5)');
    g.fillStyle = round; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    if (Math.abs(m.vel) > 150 && !m.fall) { // quick windows leave a streak
      g.strokeStyle = '#FFF1C4'; g.lineWidth = R * .07;
      for (const c of m.countries) for (let i = 1; i < 7; i++) { const a = spin(m, point([c.place[0] + m.vel * .008 * (i - 1), c.place[1]])), b = spin(m, point([c.place[0] + m.vel * .008 * i, c.place[1]])); if (a[2] < .05 || b[2] < .05) continue; g.globalAlpha = .4 * (1 - i / 7); g.beginPath(); g.moveTo(cx + a[0] * R, cy - a[1] * R); g.lineTo(cx + b[0] * R, cy - b[1] * R); g.stroke(); }
      g.globalAlpha = 1;
    }
    g.restore();
    g.strokeStyle = '#5C2A1A'; g.lineWidth = Math.max(2, R * .02); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
    if (!m.fall) for (const k of [1, -1]) { g.fillStyle = '#C9A24A'; g.strokeStyle = '#3A2A24'; g.beginPath(); g.arc(cx - ax * R * 1.07 * k, cy - ay * R * 1.07 * k, R * .06, 0, 7); g.fill(); g.stroke(); }
    windows(m, R * .175);
    place(m, foot);
  }
  function place(m, foot) { // the real buttons sit on their windows; the brass plate names the one in front
    let front = null;
    for (const c of m.countries) {
      const seen = c.z > .1; c.b.style.transform = `translate(${seen ? c.x : m.cx}px,${seen ? c.y : m.cy}px)`; c.b.classList.toggle('away', !seen);
      if (c.z > .7 && (!front || Math.abs(c.t[0]) < Math.abs(front.t[0]))) front = c;
    }
    m.spin.style.transform = `translate(${m.cx}px,${m.cy}px)`; m.spin.style.width = m.spin.style.height = `${m.R * 2}px`;
    m.plate.style.transform = `translate(-50%,0) translate(${m.cx}px,${foot + m.R * .17}px)`;
    const name = m.chosen || m.hover || (document.activeElement?.classList.contains('spot') && root.classList.contains('keys') && m.countries.find(c => c.b === document.activeElement)) || front;
    if (name && name !== m.front) {
      m.front = name; m.plate.textContent = name.name; m.plate.classList.add('on');
      const now = performance.now(); if (Math.abs(m.vel) > 120 && now - m.tickAt > 90) { m.tickAt = now; sound('pebble'); }
    }
  }
  function drawFlat(m) {
    const { g, W, H } = m, w = Math.min(W - 12, (H - 12) * 1.95), h = w / 1.95, cx = W / 2, cy = H / 2;
    const to = ([lon, lat]) => { const y = clamp(lat, -90, 90) / 90; return [cx + lon / 180 * w / 2 * (.5 + .5 * Math.sqrt(1 - y * y)) * .98, cy - y * h / 2]; };
    const outline = new Path2D(), line = (pts, path = new Path2D()) => { pts.forEach((p, i) => { const [x, y] = to(p); i ? path.lineTo(x, y) : path.moveTo(x, y); }); return path; };
    const side = Array.from({ length: 37 }, (_, i) => -90 + i * 5); line([...side.map(a => [183.6, a]), ...side.map(a => [-183.6, -a])], outline); outline.closePath();
    m.R = h / 2; m.cx = cx; m.cy = cy;
    g.clearRect(0, 0, W, H); g.globalAlpha = .4 + .3 * m.flash; g.drawImage(softLight(), 0, 0, W, H); g.globalAlpha = 1;
    const cloth = g.createRadialGradient(cx, cy, 5, cx, cy, w / 2); cloth.addColorStop(0, '#FFD58A'); cloth.addColorStop(.6, '#FFB458'); cloth.addColorStop(1, '#E07A30');
    g.save(); g.fillStyle = cloth; g.fill(outline); g.clip(outline);
    g.strokeStyle = 'rgba(138,59,34,.3)'; g.lineWidth = 1; for (let i = -150; i < 180; i += 30) g.stroke(line(side.map(a => [i, a])));
    g.fillStyle = '#3D6B63'; for (const p of patches) g.fill(line(p.flat));
    g.strokeStyle = '#F1E2C6'; g.lineWidth = 1.2; for (const p of patches) for (const s of p.stitchesFlat) g.stroke(line(s));
    g.restore(); g.strokeStyle = '#5C2A1A'; g.lineWidth = 3; g.stroke(outline);
    for (const c of m.countries) { [c.x, c.y] = to(c.place); c.z = 1; }
    windows(m, clamp(h * .11, 14, 20));
  }

  return {
    globe({ countries, canContinue }) {
      known = countries;
      return new Promise(done => {
        const m = make(countries, true); m.answer = done;
        if (canContinue) m.foot.append(button('main', 'Carry on', () => { if (m.answer) settle(m, 'continue'); }, 'lamp'));
        if (!m.flat) m.head.after(el('p', 'keys-help', 'Arrows look round. Enter picks. S spins.'));
        open(m, m.flat && !canContinue ? m.countries[0].b : canContinue ? m.foot.firstChild : m.spin);
        const order = [...m.countries].sort((a, b) => a.place[0] - b.place[0]);
        setKey(k => {
          if (!m.answer) return m.card ? false : true;
          if (k === 's') { flick(m, -1); return true; }
          if (m.flat) return false;
          const step = k === 'ArrowRight' || k === 'ArrowDown' ? 1 : -1, was = order.findIndex(c => c.b === document.activeElement);
          const near = order.reduce((a, b) => Math.abs(turn(b.place[0] - m.lon)) < Math.abs(turn(a.place[0] - m.lon)) ? b : a);
          (was < 0 ? near : order[(was + step + order.length) % order.length]).b.focus({ preventScroll: true });
          return true;
        });
        sound('paper');
      });
    },
    // country: an id from the last globe() call, or { id, name, note }.
    globeLand(country) {
      const id = typeof country === 'string' ? country : country.id;
      return new Promise(done => {
        const here = me && !me.stop && me.countries.some(c => c.id === id);
        const m = here ? me : make(known.some(c => c.id === id) ? known : [...known, typeof country === 'string' ? { id, name: id } : country], false);
        if (!here || !alive(m)) { m.list.inert = m.foot.inert = m.spin.inert = true; m.answer = null; open(m); m.screen.classList.add('still'); }
        const c = m.countries.find(x => x.id === id);
        if (typeof country === 'object') Object.assign(c, { name: country.name ?? c.name, note: country.note ?? c.note });
        land(m, c, done);
      });
    },
  };
}
