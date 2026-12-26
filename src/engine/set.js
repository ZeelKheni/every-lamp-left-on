// Things the light needs that are not furniture: the harbour wall below the shop, the sun patch, the echo shadow,
// the open door and the player's own drawing.
import * as THREE from '../../vendor/three.module.js';

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const texture = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const plane = (w, h, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); return m; };

function quay() {
  const [c, g] = canvas(1024, 512); // 9 x 4.5 m: pavement edge, then the harbour wall
  g.fillStyle = '#7C7770'; g.fillRect(0, 0, 1024, 512);
  for (let row = 0, y = 34; y < 512; row++, y += 46) for (let x = -(row % 2) * 48, i = 0; x < 1024; i++) {
    const w = 78 + ((row * 7 + i * 13) % 5) * 11, v = ((row * 5 + i * 3) % 7) * 3, d = 1 - row * 0.05;
    g.fillStyle = `rgb(${(98 + v) * d | 0},${(98 + v) * d | 0},${(97 + v) * d | 0})`;
    g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, 42, 9); g.fill(); x += w;
  }
  g.fillStyle = '#A79E90'; g.fillRect(0, 0, 1024, 30); g.fillStyle = '#5B5752'; g.fillRect(0, 30, 1024, 5);
  for (let x = 40; x < 1024; x += 118) g.fillRect(x, 0, 3, 30);
  return new THREE.MeshLambertMaterial({ map: texture(c) });
}
// A toddler leaning forward, one arm back, hauling a shoe by its lace. Walks to the left. Drawn 512 x 320 = 1.9 x 1.19 m.
// In a woven life the lace and shoe give way to the object of that life's shape.
function toddler(shape) {
  const [c, g] = canvas(512, 320);
  g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
  const line = (w, ...p) => { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  g.filter = 'blur(2.5px)';
  g.beginPath(); g.ellipse(122, 86, 47, 51, -0.2, 0, 7); g.fill();
  for (const [x, y, r] of [[92, 42, 15], [116, 32, 17], [142, 35, 16], [163, 54, 16], [170, 80, 14], [76, 62, 11]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.beginPath(); g.arc(75, 92, 7, 0, 7); g.fill();
  g.beginPath(); g.moveTo(112, 128); g.quadraticCurveTo(84, 180, 100, 236); g.quadraticCurveTo(150, 262, 194, 232); g.quadraticCurveTo(196, 170, 158, 126); g.fill();
  line(27, 122, 232, 96, 286); line(27, 172, 232, 196, 282); line(20, 96, 296, 78, 297); line(20, 196, 293, 178, 298);
  line(20, 116, 148, 82, 176, 66, 160); line(21, 158, 148, 206, 180, 238, 186);
  const held = THINGS[shape];
  if (held) { held(g, line); return new THREE.CanvasTexture(c); }
  line(5, 240, 186, 290, 210, 318, 236);
  g.beginPath(); g.moveTo(470, 302); g.lineTo(472, 214); g.quadraticCurveTo(440, 226, 408, 212); g.quadraticCurveTo(388, 246, 340, 250); g.quadraticCurveTo(288, 256, 288, 302); g.closePath(); g.fill();
  return new THREE.CanvasTexture(c);
}

// Shadows of the six shape objects, on the floor line y 302, held or pulled by the hand at 238,186.
const poly = (g, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const THINGS = {
  ring(g) { g.save(); g.translate(282, 168); g.rotate(-0.5); g.beginPath(); g.roundRect(-34, -62, 68, 124, 13); g.fill(); g.restore(); for (const r of [84, 112, 140]) { g.lineWidth = 7; g.beginPath(); g.arc(300, 140, r, -0.95, 0.15); g.stroke(); } },
  finger(g, line) { line(17, 236, 186, 268, 170); line(8, 268, 170, 292, 160); poly(g, 350, 302, 338, 248, 362, 226, 380, 240, 392, 218, 410, 236, 436, 214, 446, 302); poly(g, 306, 302, 322, 276, 334, 302); poly(g, 458, 302, 470, 270, 492, 302); },
  tin(g, line) { g.beginPath(); g.roundRect(236, 150, 122, 88, 10); g.fill(); g.beginPath(); g.roundRect(230, 138, 134, 24, 8); g.fill(); line(14, 238, 186, 262, 200); },
  note(g, line) { line(6, 240, 186, 300, 196); g.beginPath(); g.ellipse(372, 250, 62, 52, 0, 0, 7); g.fill(); line(24, 392, 214, 440, 78); g.beginPath(); g.roundRect(422, 40, 40, 48, 8); g.fill(); line(9, 414, 62, 474, 72); line(9, 410, 80, 470, 90); },
  tree(g, line) { line(16, 238, 186, 262, 190); poly(g, 236, 196, 318, 196, 304, 262, 250, 262); line(10, 278, 200, 280, 96); for (const [x, y, a] of [[250, 128, 0.5], [312, 118, -0.5], [256, 84, 0.7], [306, 72, -0.7], [281, 52, 1.57]]) { g.beginPath(); g.ellipse(x, y, 34, 15, a, 0, 7); g.fill(); } },
  clock(g, line) { line(5, 240, 186, 330, 200); g.beginPath(); g.arc(390, 92, 62, 0, 7); g.fill(); poly(g, 336, 100, 444, 100, 436, 262, 344, 262); g.fillRect(322, 256, 136, 46); poly(g, 352, 40, 390, 8, 428, 40); },
};

export const DRAW = { x: 1.788, z0: 1.2, z1: 2.4, y0: 0.55, y1: 1.15 }; // from left to right as seen from the room

export function createSet(scene, room) {
  const S = {};
  const stones = plane(9, 4.5, quay(), 0, -4.13, 3.35); // the room builds the shop front; this fills the screen below it
  let paved = true; scene.add(stones);
  S.house = group => { paved = new THREE.Box3().setFromObject(group).min.y > -3; };
  S.house(room.group);

  const [pc, pg] = canvas(128, 192);
  pg.filter = 'blur(5px)'; pg.fillStyle = '#fff'; pg.fillRect(12, 12, 104, 168);
  pg.globalCompositeOperation = 'destination-out'; pg.fillRect(60, 0, 8, 192); pg.fillRect(0, 88, 128, 8);
  const patch = plane(0.9, 1.3, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0.3, 0.007, 1.2);
  patch.rotation.x = -Math.PI / 2; patch.renderOrder = 1; scene.add(patch);

  // Echo: one strip that runs along the back wall and round the corner past the door, so the shadow bends as real ones do.
  const geo = new THREE.BufferGeometry(), y0 = 1.02, y1 = 2.6, z = 0.03, x = -1.735;
  geo.setAttribute('position', new THREE.Float32BufferAttribute([1.7, y0, z, 1.7, y1, z, x, y0, z, x, y1, z, x, y0, 3, x, y1, 3], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([-1.7, 0, -1.7, 1, -x, 0, -x, 1, 3 - x, 0, 3 - x, 1], 2)); // u = metres walked
  geo.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5]);
  const echo = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { map: { value: null }, at: { value: 0 }, dark: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `uniform sampler2D map; uniform float at; uniform float dark; varying vec2 vUv;
      void main() { vec2 q = vec2( ( at - vUv.x ) / 2.52, vUv.y ); if ( q.x < 0.0 || q.x > 1.0 ) discard;
      gl_FragColor = vec4( 0.024, 0.011, 0.016, texture2D( map, q ).a * dark ); }`,
  }));
  let shadowOf = null; // one shadow drawing at a time
  S.echoOf = shape => { const id = THINGS[shape] ? shape : 'shoe', map = echo.material.uniforms.map; if (id === shadowOf) return; shadowOf = id; map.value?.dispose(); map.value = toddler(id); };
  S.echoOf();
  echo.visible = false; echo.renderOrder = 3; scene.add(echo);
  S.echo = f => { // 0..1 over the crossing
    echo.visible = f > 0 && f < 1;
    echo.material.uniforms.at.value = 0.9 + f * 2.3;
    echo.material.uniforms.dark.value = 0.62 * Math.min(1, f * 6, (1 - f) * 5);
  };

  // Morning behind the door
  const glare = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.95).translate(0.5, 0, 0), new THREE.MeshBasicMaterial({ color: '#FFF6E6', toneMapped: false }));
  glare.rotation.y = Math.PI / 2; glare.position.set(-1.725, 0.98, 2.3);
  const wg = new THREE.BufferGeometry();
  wg.setAttribute('position', new THREE.Float32BufferAttribute([-1.7, 0.009, 2.3, -1.7, 0.009, 1.5, 0.9, 0.009, 1.2, 0.9, 0.009, 2.9], 3));
  wg.setAttribute('color', new THREE.Float32BufferAttribute([1, 0.95, 0.85, 1, 0.95, 0.85, 0, 0, 0, 0, 0, 0], 3)); wg.setIndex([0, 2, 1, 0, 3, 2]);
  const wedge = new THREE.Mesh(wg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  wedge.renderOrder = 1; scene.add(glare, wedge);
  S.door = f => { glare.visible = wedge.visible = f > 0.01; glare.scale.x = 0.8 * Math.max(0.01, f); wedge.material.opacity = f * 0.42; };
  S.door(0);

  // The player's drawing: wax crayon on bare plaster
  const [dc, dg] = canvas(1024, 512), wax = texture(dc), long = DRAW.z1 - DRAW.z0;
  const art = plane(long, DRAW.y1 - DRAW.y0, new THREE.MeshLambertMaterial({ map: wax, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), DRAW.x, 0, (DRAW.z0 + DRAW.z1) / 2);
  art.rotation.y = -Math.PI / 2; art.visible = false; art.renderOrder = 2; scene.add(art);
  let shown = null;
  S.strokes = strokes => {
    dg.clearRect(0, 0, 1024, 512); dg.lineCap = dg.lineJoin = 'round';
    for (const s of strokes) for (const [w, col, off] of [[14, '#B4392A', 0], [6, '#DE6A4C', -2]]) {
      dg.lineWidth = w; dg.strokeStyle = col; dg.beginPath();
      s.forEach(([u, v], i) => dg[i ? 'lineTo' : 'moveTo'](u * 1024 + off, v * 512 + off));
      if (s.length === 1) dg.lineTo(s[0][0] * 1024 + 1, s[0][1] * 512); dg.stroke();
    }
    dg.globalCompositeOperation = 'destination-out'; // the wax skips the grain of the wall
    dg.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 2600; i++) dg.fillRect((i * 389) % 1024, (i * 211 + (i >> 5) * 17) % 512, 2, 2);
    dg.globalCompositeOperation = 'source-over';
    wax.needsUpdate = true; art.visible = strokes.length > 0;
  };
  S.drawing = state => {
    const d = state.drawing, marks = state.marks || [], bed = marks.includes('drawing_bed');
    if (d !== shown) { shown = d; if (d) S.strokes(d); }
    art.visible = !!d && ['drawing', 'drawing_bed', 'drawing_frame', 'drawing_painted'].some(m => marks.includes(m)); // eaten crayon: nothing stays
    art.position.y = (DRAW.y0 + DRAW.y1) / 2 - (bed ? 0.42 : 0); // behind the bed only its top edge shows
    art.material.opacity = marks.includes('drawing_painted') ? 0.15 : 1;
  };
  S.update = (now, light) => {
    patch.position.x = now.patchX; patch.material.color.copy(now.key);
    patch.material.opacity = now.patch * (1 - light.dark) * (1 - light.cut) * (light.echo >= 0 ? 0.45 : 1); patch.visible = patch.material.opacity > 0.01;
    stones.visible = paved && light.dark < 0.9;
  };
  return S;
}
