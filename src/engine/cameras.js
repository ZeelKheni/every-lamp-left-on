// Which camera a scene of a woven life gets. Every place has its own list; the life decides, two scenes in a row never share one,
// and a camera that would hide a face today is left out. The choice is kept with the device save, so a reload and the album see the same picture.
import { views, project, STAGINGS } from './views.js';
import { outline } from './figure.js';

const KEY = 'lamp.v1.cameras';
export const SAFE = { left: 0.04, right: 0.96, top: 0.09, face: 0.61, touch: 0.66 }; // parts of a phone screen; the text panel starts below
const hash = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };
const within = (q, [x, y]) => { let s = 0; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (c * s < 0) return false; s ||= c; } return true; };

// Does a side wall, the ceiling or the floor slab stand between the camera and a point in the room? The room is open at z 3.
export function walled(v, p) {
  if (p[2] >= 2.95 || p[1] < -0.2) return false;
  const f = (3 - p[2]) / (v.pos[2] - p[2]), x = p[0] + (v.pos[0] - p[0]) * f, y = p[1] + (v.pos[1] - p[1]) * f;
  return Math.abs(x) > 1.74 || y > 2.55 || y < 0;
}

// The place a stage plays in: its own camera and where you are.
export function placeOf(spec) { const at = spec.cast.find(c => c.who === 'you')?.at; return Object.keys(STAGINGS).find(k => STAGINGS[k].view === spec.view && STAGINGS[k].you.includes(at)) || null; }

// Size and corners of a loose thing. `o` = what makeProp gives.
export function measure(THREE, o) {
  const b = new THREE.Box3().setFromObject(o), p = new THREE.Vector3(); b.tris = [];
  o.traverse(m => { if (!m.isMesh) return; const a = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : a.count; for (let i = 0; i < n; i++) { p.fromBufferAttribute(a, ix ? ix.getX(i) : i).applyMatrix4(m.matrixWorld); b.tris.push([p.x, p.y, p.z]); } });
  return b;
}
function covers(o, v, [x, y]) { // is this point of the screen really painted by the thing, not only by its box?
  o.flat ||= o.tris.map(q => { const s = project(v, [o.at[0] + q[0], o.at[1] + q[1], o.at[2] + q[2]]); return [s.x, s.y]; });
  for (let i = 0; i < o.flat.length; i += 3) { const [a, b, c] = [o.flat[i], o.flat[i + 1], o.flat[i + 2]], d = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]), s = d(a, b), t = d(b, c), u = d(c, a); if ((s >= 0 && t >= 0 && u >= 0) || (s <= 0 && t <= 0 && u <= 0)) return true; }
  return false;
}

// What a finger cannot reach from a camera: off screen, under the text, behind a wall, or two choices under one finger.
export function lost(view, spec, { def, spots }) {
  const t = spec.touch, v = views[view] || view; if (!t) return [];
  const where = id => { const c = spec.cast.find(x => x.who === id), p = spots[c?.at || spec.props?.find(x => x.id === id)?.at || id]; return p && c ? [p[0], p[1] + def(id).height / 200, p[2]] : p; }; // people are touched at half their height, as in place()
  const seen = [...new Set([...(t.targets || []).map(x => x.id), t.item, t.surface].filter(Boolean))].filter(where).map(id => ({ id, at: where(id), ...project(v, where(id)) }));
  const out = seen.filter(q => q.x < 0.06 || q.x > 0.94 || q.y < 0.07 || q.y > SAFE.touch || (q.at[1] > 0.3 && walled(v, q.at))).map(q => `${q.id} out of reach (${q.x.toFixed(2)},${q.y.toFixed(2)})`);
  const choice = seen.filter(q => t.targets?.some(x => x.id === q.id));
  if (t.kind === 'explore' || t.kind === 'tap') choice.forEach((a, i) => { for (const b of choice.slice(i + 1)) if (Math.hypot((a.x - b.x) * 390, (a.y - b.y) * 844) < 44) out.push(`${a.id} too near ${b.id}`); });
  return out;
}

// What is wrong with a camera for these people: [] when every face is on screen, above the text and not behind somebody nearer.
// box(id) = measure() of a loose thing, if known: a bus can hide a child.
export function faults(view, spec, { def, clips, spots, box, blocked }) {
  const v = views[view] || view, out = [], a = Math.atan2(v.pos[0] - v.look[0], v.pos[2] - v.look[2]), people = [];
  for (const c of spec.cast) {
    const at = spots[c.at]; if (!at || c.hide) continue;
    const parts = outline(def(c.who), clips, c.pose || 'idle', c.face === 'left'), seen = {};
    for (const id in parts) seen[id] = parts[id].map(([x, y]) => { const s = project(v, [at[0] + Math.cos(a) * x, at[1] + y, at[2] - Math.sin(a) * x]); return [s.x, s.y]; });
    const [m, n] = [0, 1].map(i => (parts.face[0][i] + parts.face[2][i]) / 2);
    people.push({ who: c.who, at, face: [at[0] + Math.cos(a) * m, at[1] + n, at[2] - Math.sin(a) * m], seen, walled: walled(v, [at[0] + Math.cos(a) * m, at[1] + n, at[2] - Math.sin(a) * m]), near: (at[0] - v.pos[0]) ** 2 + (at[1] - v.pos[1]) ** 2 + (at[2] - v.pos[2]) ** 2 });
  }
  const things = [];
  for (const p of box ? spec.props || [] : []) {
    const at = spots[p.at], b = at && box(p.id); if (!b || b.max.y - b.min.y < 0.25) continue;
    const xs = [], ys = [], z = at[2] + (b.min.z + b.max.z) / 2, x = at[0] + (b.min.x + b.max.x) / 2;
    for (const i of ['min', 'max']) for (const j of ['min', 'max']) for (const l of ['min', 'max']) { const s = project(v, [at[0] + b[i].x, at[1] + b[j].y, at[2] + b[l].z]); xs.push(s.x); ys.push(s.y); }
    things.push({ id: p.id, at, tris: b.tris, near: (x - v.pos[0]) ** 2 + (z - v.pos[2]) ** 2, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
  }
  for (const p of people) {
    if (blocked?.(p, v)) out.push(`${p.who} behind furniture`);
    const f = p.seen.face, mid = [0, 1].map(k => (f[0][k] + f[2][k]) / 2), points = [mid, ...f.map(q => q.map((n, k) => mid[k] + (n - mid[k]) * 0.6))];
    if (points.some(([x, y]) => x < SAFE.left || x > SAFE.right || y < SAFE.top || y > SAFE.face)) out.push(`${p.who} off screen (${mid.map(n => n.toFixed(2))})`);
    if (p.walled) out.push(`${p.who} behind a wall`);
    const by = people.find(o => o.near < p.near - 1e-4 && points.filter(q => Object.values(o.seen).some(b => within(b, q))).length > 1);
    const t = things.find(o => o.near < (p.at[0] - v.pos[0]) ** 2 + (p.at[2] - v.pos[2]) ** 2 - 0.3 && points.filter(([x, y]) => x > o.x0 && x < o.x1 && y > o.y0 && y < o.y1 && covers(o, v, [x, y])).length > 1);
    if (t) out.push(`${p.who} behind ${t.id}`);
    if (by) out.push(`${p.who} behind ${by.who}`);
  }
  return out;
}

// k = { def(who, state), clips, spots(), box(id), blocked(person, view) }; the last two are optional
export function createCameras(k) {
  const fresh = new URLSearchParams(globalThis.location?.search || '').has('fresh');
  let kept = null;
  try { if (!fresh) kept = JSON.parse(localStorage.getItem(KEY)); } catch { /* start again */ }
  if (!kept?.life || !Array.isArray(kept.scenes)) kept = { life: 0, scenes: [] };
  const keep = () => { try { if (!fresh) localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* then it lasts until the page closes */ } };
  function open(state) { // scenes = [{ id, age, place, view, done }], in the order they were lived
    const life = hash(JSON.stringify([state.country, state.home, state.family, state.looks, state.shape]));
    if (kept.life !== life) kept = { life, scenes: [] };
    return kept.scenes.find(s => s.id === state.scene);
  }
  const MESSES = ['band', 'stir', 'wall', 'bath'];
  return {
    pick(spec, state) {
      if (!state?.country) return spec.view;
      const old = open(state), named = !placeOf(spec) && Object.keys(STAGINGS).find(k => STAGINGS[k].views.includes(spec.view)); // a card that asks for one camera gets it, unless the last scene had it
      const place = placeOf(spec) || named || null, list = place ? STAGINGS[place].views : [spec.view];
      if (old && list.includes(old.view)) return old.view;
      const last = kept.scenes.filter(s => s !== old).at(-1)?.view, been = kept.scenes.filter(s => s.place === place && s !== old).length;
      const tools = { def: who => k.def(who, state), clips: k.clips, spots: k.spots(), box: k.box };
      const good = list.filter(v => v !== last && !faults(v, spec, tools).length && !lost(v, spec, tools).length), from = good.length ? good : list.filter(v => v !== last), start = (kept.life + been) % (from.length || 1);
      const turn = [...from.slice(start), ...from.slice(0, start)]; if (named && from.includes(spec.view)) turn.unshift(spec.view);
      const hidden = v => faults(v, spec, { ...tools, box: null, blocked: k.blocked }).some(x => x.endsWith('furniture')); // costs a few rays, so only the camera whose turn it is gets tried
      const view = (k.blocked && turn.find(v => !hidden(v))) || turn[0] || spec.view;
      if (old) Object.assign(old, { view, place }); else kept.scenes.push({ id: state.scene, age: state.age, place, view });
      keep(); return view;
    },
    lived(id) { const s = kept.scenes.find(x => x.id === id); if (s) { s.done = true; keep(); } },
    // What the last prank left lying about: from its answer to the next birthday, and then for one more scene inside.
    mess(state) {
      if (!state?.country) return null;
      const here = open(state), upTo = here ? kept.scenes.indexOf(here) + 1 : kept.scenes.length;
      const lived = kept.scenes.slice(0, upTo), m = lived.findLastIndex(s => s.done && MESSES.includes(s.id)); if (m < 0) return null;
      const since = lived.slice(m + 1).filter(s => s !== here && s.age > lived[m].age && !['street', 'step'].includes(s.place)).length;
      return lived[m].age === state.age || since < 1 ? lived[m].id : null;
    },
  };
}
