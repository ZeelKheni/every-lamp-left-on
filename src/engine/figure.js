// 2D illustrated figure that lives in the 3D room.
//  - all parts of one figure share one atlas and one mesh (1 draw call); the pose is worked out on the CPU
//  - normals are inflated from the drawing's outline, so the edge nearest a light catches it
//  - the shadow pass turns the card to face each light, so a side light still casts the whole silhouette
import * as THREE from '../../vendor/three.module.js';

const LAYER = 0.002; // metres between drawing layers

async function rasterise(def, outfit, pxPerCm) {
  const swaps = (outfit && def.outfits && def.outfits[outfit]) || {};
  const cells = [];
  for (const p of def.parts) {
    if (p.moods) for (const [m, svg] of Object.entries(p.moods)) cells.push({ key: `${p.id}:${m}`, box: p.box, svg });
    else cells.push({ key: p.id, box: p.box, svg: swaps[p.id] || p.svg });
  }
  const pad = 16, W = 1024;
  let scale = pxPerCm, x, y, row, size;
  // Shelf packing; shrink until it fits a 1024 square.
  const order = [...cells].sort((a, b) => b.box[3] - a.box[3]);
  for (;; scale *= 0.92) {
    x = y = pad; row = 0;
    for (const c of order) {
      const w = Math.ceil(c.box[2] * scale), h = Math.ceil(c.box[3] * scale);
      if (x + w + pad > W) { x = pad; y += row + pad; row = 0; }
      Object.assign(c, { x, y, w, h });
      x += w + pad; row = Math.max(row, h);
    }
    size = y + row + pad;
    if (size <= W && Math.max(...order.map(c => c.w)) + pad * 2 <= W) break;
  }
  const Hh = size <= 256 ? 256 : size <= 512 ? 512 : 1024;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}">` + cells.map(c =>
    `<svg x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" viewBox="${c.box.join(' ')}" preserveAspectRatio="none">${c.svg}</svg>`).join('') + '</svg>';
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  try { await img.decode(); } catch { throw new Error(`character "${def.id}": a part's SVG is not valid XML`); }
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = Hh;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const alpha = g.getImageData(0, 0, W, Hh).data;
  canvas.width = canvas.height = 0; img.src = ''; // give 8 MB back now, not when the browser gets round to it
  return { W, H: Hh, cells: new Map(cells.map(c => [c.key, c])), alpha };
}

// Blur the outline mask at two sizes, treat it as height, and take the slope: flat middle, rounded edge.
// Its work space is kept and used again: fresh arrays for every person were 9 MB of rubbish each.
const work = [];
const space = (i, n) => (work[i] ||= new Float32Array(512 * 512)).subarray(0, n);
function inflate(atlas) {
  const W = atlas.W >> 1, H = atlas.H >> 1, n = W * H;
  const mask = space(0, n);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) mask[y * W + x] = atlas.alpha[(y * 2 * atlas.W + x * 2) * 4 + 3] / 255;
  const blur = (src, r, first) => {
    let a = src, turn = 0;
    for (let pass = 0; pass < 2; pass++) for (const [step, count, lines, jump] of [[1, W, H, W], [W, H, W, 1]]) {
      const b = space(first + (turn++ % 2), n);
      for (let l = 0; l < lines; l++) {
        const o = l * jump; let sum = 0;
        for (let i = -r; i < count; i++) {
          if (i + r < count) sum += a[o + (i + r) * step];
          if (i - r - 1 >= 0) sum -= a[o + (i - r - 1) * step];
          if (i >= 0) b[o + i * step] = sum / (2 * r + 1);
        }
      }
      a = b;
    }
    return a;
  };
  const small = blur(mask, 3, 1), big = blur(mask, 9, 3);
  const h = i => small[i] * 5 + big[i] * 16;
  const out = new Uint8Array(n * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const nx = h(y * W + Math.max(0, x - 1)) - h(y * W + Math.min(W - 1, x + 1));
    const ny = h(Math.max(0, y - 1) * W + x) - h(Math.min(H - 1, y + 1) * W + x);
    const k = 127.5 / Math.hypot(nx, ny, 1);
    out[i * 4] = 127.5 + nx * k; out[i * 4 + 1] = 127.5 + ny * k; out[i * 4 + 2] = 127.5 + k; out[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(out, W, H);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}

function materials(map, normals, shared) {
  const u = { uNormals: { value: normals }, uRoot: { value: new THREE.Vector3() }, uYaw: shared.uYawWorld, uKeyDir: shared.uKeyWorld, uLampPos: shared.uLampWorld, uGlow: shared.uGlow };
  const lit = new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: 0.5, alphaToCoverage: true });
  lit.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    // Ask "am I in shadow?" from 45 cm nearer the light, so a figure is shaded by furniture but never by its own card.
    const recv = THREE.ShaderChunk.shadowmap_vertex
      .replace('shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias', 'uKeyDir * 0.45')
      .replace('shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias', 'normalize( uLampPos - worldPosition.xyz ) * 0.45');
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aTurn; varying vec4 vTurn; uniform vec3 uKeyDir; uniform vec3 uLampPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTurn = aTurn;')
      .replace('#include <shadowmap_vertex>', recv);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vTurn; uniform sampler2D uNormals; uniform mat3 normalMatrix; uniform float uGlow;')
      .replace('#include <map_fragment>', 'vec4 ink = texture2D( map, vMapUv ); ink.rgb /= max( ink.a, 0.01 ); diffuseColor *= ink;')
      .replace('#include <normal_fragment_maps>', `
        vec3 na = texture2D( uNormals, vMapUv ).xyz * 2.0 - 1.0;
        normal = normalize( normalMatrix * vec3( vTurn.x * na.x + vTurn.z * na.y, -( vTurn.y * na.x + vTurn.w * na.y ), na.z ) );
        totalEmissiveRadiance += diffuseColor.rgb * uGlow; // the drawing's own faint glow keeps dark skin readable at night`)
      // Wrapped light: a flat drawing lit from behind keeps a bright rim and a soft front instead of going black.
      .replace('#include <lights_lambert_pars_fragment>', THREE.ShaderChunk.lights_lambert_pars_fragment.replace(
        'saturate( dot( geometryNormal, directLight.direction ) )',
        'pow( saturate( ( dot( geometryNormal, directLight.direction ) + 0.45 ) / 1.45 ), 1.25 )'));
  };
  const depth = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  depth.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uRoot; uniform float uYaw;')
      .replace('#include <project_vertex>', `
        vec3 rel = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz - uRoot;
        mat3 vr = mat3( viewMatrix );
        vec3 toLight = projectionMatrix[ 3 ][ 3 ] == 0.0 ? -( transpose( vr ) * viewMatrix[ 3 ].xyz ) - uRoot : vec3( vr[ 0 ].z, vr[ 1 ].z, vr[ 2 ].z );
        float turn = atan( toLight.x, toLight.z ) - uYaw;
        turn = mod( turn + 1.5707963, 3.1415927 ) - 1.5707963; // nearest side of the card that faces the light
        float ct = cos( turn ), st = sin( turn );
        vec4 mvPosition = viewMatrix * vec4( uRoot + vec3( ct * rel.x + st * rel.z, rel.y, ct * rel.z - st * rel.x ), 1.0 );
        gl_Position = projectionMatrix * mvPosition;`);
  };
  return { lit, depth, u };
}

let blob;
function blobTexture() {
  if (blob) return blob;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  r.addColorStop(0, 'rgba(30,18,22,.75)'); r.addColorStop(0.5, 'rgba(30,18,22,.38)'); r.addColorStop(1, 'rgba(30,18,22,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return blob = new THREE.CanvasTexture(c);
}

const toLinear = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4, toSRGB = c => c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
const cache = new Map();
export const artCount = () => cache.size;
// At the end of a life: every drawing goes.
export function dropArt() { const old = [...cache.values()]; cache.clear(); for (const p of old) p.then(letGo, () => {}); }
// A drawing can still be on somebody when it is dropped; the graphics card would then load it again, so that person frees it when leaving.
function letGo(a) { a.dropped = true; a.map.dispose(); a.normals.dispose(); }
// Forget drawings that are not on stage once many have piled up, so a whole life does not fill the phone's memory.
export async function trimArt(inUse) {
  if (cache.size < 11) return;
  for (const [k, art] of [...cache]) {
    if (cache.size < 8) return;
    const a = await art.catch(() => null);
    if (a && !inUse.has(a)) { cache.delete(k); letGo(a); }
  }
}
export async function loadArt(def, outfit, pxPerCm) {
  const k = `${def.id}|${outfit || ''}|${pxPerCm}`;
  if (!cache.has(k)) cache.set(k, rasterise(def, outfit, pxPerCm).then(atlas => {
    // Weigh colour by alpha in linear light, as the GPU filters it, so that dividing by alpha in the shader gives clean edges.
    const px = atlas.alpha;
    for (let i = 0; i < px.length; i += 4) {
      const al = px[i + 3] / 255;
      if (al < 1) for (let k = i; k < i + 3; k++) px[k] = al ? 255 * toSRGB(toLinear(px[k] / 255) * al) + 0.5 : 0;
    }
    const map = new THREE.DataTexture(new Uint8Array(px.buffer), atlas.W, atlas.H);
    map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearMipmapLinearFilter;
    map.generateMipmaps = true; map.anisotropy = 4; map.needsUpdate = true;
    return { def, atlas, map, normals: inflate(atlas) };
  }));
  return cache.get(k);
}

// Clips that only stir the legs leave a seated, kneeling or lying person where they are: laughing does not make you stand up.
const LOWER = ['root', 'legL', 'shinL', 'legR', 'shinR'], shapes = new WeakMap();
function legwork(clip) { // how far a clip bends the legs or moves the whole person
  if (!shapes.has(clip)) { let most = 0; for (const p of LOWER) for (const [, k] of clip.tracks[p] || []) most = Math.max(most, Math.abs(k.r || 0), p === 'root' ? Math.abs(k.y || 0) * 1.5 : 0); shapes.set(clip, most); }
  return shapes.get(clip);
}

const REST = { r: 0, x: 0, y: 0, sx: 1, sy: 1 };
const FIELDS = Object.keys(REST);
function sample(clip, part, t, out) {
  const keys = clip.tracks[part];
  Object.assign(out, REST);
  if (!keys) return out;
  const time = clip.loop ? t % clip.dur : Math.min(t, clip.dur);
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1][0] <= time) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const span = b[0] - a[0], f = span > 0 ? (time - a[0]) / span : 0, e = f * f * (3 - 2 * f);
  for (const k of FIELDS) { const p = a[1][k] ?? REST[k]; out[k] = p + ((b[1][k] ?? REST[k]) - p) * e; }
  return out;
}

// 2D affine [a b c d e f], y down, in centimetres
function join(out, m, pivot, v, pct) {
  const r = v.r * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  const a = c * v.sx, b = s * v.sx, cc = -s * v.sy, d = c * v.sy;
  const e = pivot[0] + v.x * pct - a * pivot[0] - cc * pivot[1], g = pivot[1] + v.y * pct - b * pivot[0] - d * pivot[1];
  out[0] = m[0] * a + m[2] * b; out[1] = m[1] * a + m[3] * b; out[2] = m[0] * cc + m[2] * d; out[3] = m[1] * cc + m[3] * d; out[4] = m[0] * e + m[2] * g + m[4]; out[5] = m[1] * e + m[3] * g + m[5];
  }
// Where a person's face and drawn parts are in a pose at rest, in metres right of and above the feet as seen by the camera. No picture is needed, so tools can ask too.
export function outline(def, clips, pose, faceLeft) {
  const clip = clips[pose] || clips.idle, mats = new Map(), pct = def.height / 100, v = {};
  const at = (id, m, pivot) => { const o = [1, 0, 0, 1, 0, 0]; join(o, m, pivot, sample(clip, id, 0, v), pct); mats.set(id, o); };
  at('root', [faceLeft ? -1 : 1, 0, 0, 1, 0, 0], [0, 0]);
  const parts = {};
  for (const p of def.parts) {
    at(p.id, mats.get(p.parent || 'root'), p.pivot); const m = mats.get(p.id), [x, y, w, h] = p.box;
    parts[p.id] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => [(m[0] * a + m[2] * b + m[4]) / 100, -(m[1] * a + m[3] * b + m[5]) / 100]);
  }
  return parts;
}

export function createFigure(who, art, clips, shared) {
  const { def, atlas } = art;
  const order = [...def.parts].sort((a, b) => a.z - b.z);
  const n = order.length;
  const pos = new Float32Array(n * 12), uv = new Float32Array(n * 8), turn = new Float32Array(n * 16), nor = new Float32Array(n * 12);
  for (let i = 2; i < nor.length; i += 3) nor[i] = 1;
  const index = [];
  for (let i = 0; i < n; i++) index.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('aTurn', new THREE.BufferAttribute(turn, 4).setUsage(THREE.DynamicDrawUsage));
  geo.setIndex(index);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, def.height / 200, 0), def.height / 50);
  geo.boundingBox = null;
  const mat = materials(art.map, art.normals, shared);
  const mesh = new THREE.Mesh(geo, mat.lit);
  mesh.customDepthMaterial = mat.depth;
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const foot = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  foot.rotation.x = -Math.PI / 2;
  // Lite has no shadow maps: a second, wider oval leans away from the main light instead.
  const lean = new THREE.Mesh(foot.geometry, foot.material.clone());
  lean.rotation.x = -Math.PI / 2; lean.material.opacity = 0.32; lean.visible = false;
  const group = new THREE.Group();
  group.add(mesh, foot, lean);

  const f = { who, def, art, group, mesh, root: new THREE.Vector3(), faceLeft: false, mood: 'neutral', pose: 'idle', clip: 'idle', t: Math.random() * 2, held: null, once: null };
  const mats = new Map([['root', [1, 0, 0, 1, 0, 0]], ...def.parts.map(p => [p.id, [1, 0, 0, 1, 0, 0]])]), base = [1, 0, 0, 1, 0, 0], FEET = [0, 0], cur = { ...REST }, old = { ...REST };
  let from = null, fromT = 0, poseT = 0, blend = 1;
  f.play = name => { if (name !== f.clip) { from = f.clip; fromT = f.t; blend = 0; f.clip = name; f.t = 0; } };
  // A new pose from an act. The old lower half stays if the new clip has no legwork of its own.
  f.lower = null;
  f.take = name => {
    const old = f.lower || f.pose, a = clips[old] || clips.idle, b = clips[name] || clips.idle;
    f.lower = legwork(a) > 24 && legwork(b) <= 18 && !/^(idle|quiet|hold|cot|crawl)/.test(name) ? old : null; f.once = null; f.pose = name; f.play(name);
  };
  // Plays a non-looping clip, then goes back to the pose.
  f.playOnce = (name, mood) => { f.clip = f.pose; f.play(name); f.t = 0; const keep = f.once ? f.once.mood : f.mood; f.once = { mood: keep }; if (mood) f.mood = mood; };
  const faces = order.map(p => p.moods ? Object.fromEntries(Object.keys(p.moods).map(m => [m, atlas.cells.get(`${p.id}:${m}`)])) : atlas.cells.get(p.id));
  // A one-shot reaction only moves the parts it lists; the others keep the pose, so a seated person stays seated.
  const read = (name, part, t, out) => {
    const own = f.lower && LOWER.includes(part), clip = clips[own && name === f.pose ? f.lower : name] || clips.idle, pose = clips[own ? f.lower : f.pose] || clips.idle;
    return clip.tracks[part] || clip.loop ? sample(clip, part, t, out) : sample(pose, part, poseT, out);
  };
  const get = part => {
    read(f.clip, part, f.t, cur);
    if (blend < 1 && from) { read(from, part, fromT, old); for (const k of FIELDS) cur[k] = old[k] + (cur[k] - old[k]) * blend; }
    return cur;
  };
  const chain = (out, m, pivot, v) => join(out, m, pivot, v, def.height / 100);
  f.update = (dt, lite) => {
    f.t += dt; poseT += dt; blend = Math.min(1, blend + dt / 0.15);
    const clip = clips[f.clip] || clips.idle;
    if (f.once && !clip.loop && f.t >= clip.dur) { f.mood = f.once.mood; f.once = null; f.play(f.pose); }
    base[0] = f.faceLeft ? -1 : 1;
    chain(mats.get('root'), base, FEET, get('root'));
    for (const p of def.parts) chain(mats.get(p.id), mats.get(p.parent || 'root'), p.pivot, get(p.id)); // parents are listed first
    order.forEach((p, i) => {
      const m = mats.get(p.id), bx = p.box[0], by = p.box[1], bw = p.box[2], bh = p.box[3];
      const cell = p.moods ? faces[i][f.mood] || faces[i].neutral : faces[i];
      const len = Math.hypot(m[0], m[1]) || 1, len2 = Math.hypot(m[2], m[3]) || 1;
      for (let k = 0; k < 4; k++) {
        const cx = k === 1 || k === 2 ? 1 : 0, cy = k > 1 ? 1 : 0;
        const x = bx + bw * cx, y = by + bh * cy, v = i * 4 + k;
        pos[v * 3] = (m[0] * x + m[2] * y + m[4]) / 100;
        pos[v * 3 + 1] = -(m[1] * x + m[3] * y + m[5]) / 100;
        pos[v * 3 + 2] = i * LAYER;
        uv[v * 2] = (cell.x + cell.w * cx) / atlas.W; uv[v * 2 + 1] = (cell.y + cell.h * cy) / atlas.H;
        turn[v * 4] = m[0] / len; turn[v * 4 + 1] = m[1] / len; turn[v * 4 + 2] = m[2] / len2; turn[v * 4 + 3] = m[3] / len2;
      }
    });
    for (const a of ['position', 'uv', 'aTurn']) geo.attributes[a].needsUpdate = true;
    group.position.copy(f.root);
    mesh.rotation.y = shared.uYaw.value;
    mat.u.uRoot.value.copy(f.root); mat.u.uRoot.value.x *= shared.side;
    const lift = Math.max(0, -mats.get('root')[5] / 100), w = def.height / 100 * 0.42;
    foot.visible = !f.held; lean.visible = lite && !f.held;
    if (lean.visible) {
      const k = shared.keyDir, len = Math.hypot(k.x, k.z) || 1;
      lean.position.set(-k.x / len * 0.15, 0.005 + LAYER, 0.02 - k.z / len * 0.15); lean.scale.set(w * 1.7, w * 0.7, 1);
    }
    foot.position.set(0, 0.006 + LAYER, 0.02);
    foot.scale.set(w * (1 + lift), w * 0.42 * (1 + lift), 1);
    foot.material.opacity = Math.max(0.15, 1 - lift * 3) * (lite ? 1 : 0.85);
  };
  // World point of a grip such as "handR"
  f.grip = (name, out = new THREE.Vector3()) => {
    const g = name === 'head' ? { part: 'face', at: [face[0] + face[2] / 2, face[1] + face[3] / 2] } : def.grips[name], m = mats.get(g.part);
    if (!m) return out.copy(f.root);
    out.set((m[0] * g.at[0] + m[2] * g.at[1] + m[4]) / 100, -(m[1] * g.at[0] + m[3] * g.at[1] + m[5]) / 100, n * LAYER + 0.01);
    return out.applyAxisAngle(new THREE.Vector3(0, 1, 0), shared.uYaw.value).add(f.root);
  };
  // Was the drawing itself touched, not the empty corner of a card?
  f.solidAt = p => {
    const x = Math.floor(p.x * atlas.W), y = Math.floor(p.y * atlas.H);
    return atlas.alpha[(y * atlas.W + x) * 4 + 3] > 100;
  };
  f.dispose = () => { geo.dispose(); mat.lit.dispose(); mat.depth.dispose(); foot.geometry.dispose(); foot.material.dispose(); lean.material.dispose(); if (art.dropped) letGo(art); };
  // Where the face is, in metres from the feet
  const face = def.parts.find(p => p.id === 'face').box;
  f.face = { x: (face[0] + face[2] / 2) / 100, y: -(face[1] + face[3] / 2) / 100, h: face[3] / 100 };
  f.sharp = on => group.traverse(o => o.layers.set(on ? 1 : 0));
  return f;
}
