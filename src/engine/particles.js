// Every small moving thing (dust, rain, snow, tap puffs) in one draw call. 150 at most, none in lite.
import * as THREE from '../../vendor/three.module.js';

const MOTES = 24, IN_WINDOW = 46, OUTSIDE = 44, PUFFS = 36, N = MOTES + IN_WINDOW + OUTSIDE + PUFFS;
const WIN = { x: 0.6, y: 1.6, w: 0.84, h: 0.92, z: 0.045 };

export function createParticles(scene) {
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const at = new Float32Array(N * 3), size = new Float32Array(N * 3), col = new Float32Array(N * 4);
  const attr = (name, arr, n) => { const x = new THREE.InstancedBufferAttribute(arr, n).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, x); return x; };
  const buffers = [attr('iAt', at, 3), attr('iSize', size, 3), attr('iCol', col, 4)];
  geo.instanceCount = N;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, // the scene may be mirrored
    vertexShader: `attribute vec3 iAt; attribute vec3 iSize; attribute vec4 iCol; varying vec2 vP; varying vec4 vC;
      void main() { vP = position.xy; vC = iCol; vec2 q = position.xy * iSize.xy; float c = cos( iSize.z ), s = sin( iSize.z );
      vec4 mv = modelViewMatrix * vec4( iAt, 1.0 ); mv.xy += vec2( c * q.x - s * q.y, s * q.x + c * q.y ); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vP; varying vec4 vC;
      void main() { gl_FragColor = vec4( vC.rgb, vC.a * smoothstep( 1.0, 0.45, length( vP ) ) );
      #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false; mesh.renderOrder = 5;
  scene.add(mesh);
  const rnd = Array.from({ length: N * 4 }, () => Math.random()), life = new Float32Array(N), vel = new Float32Array(N * 3);
  const c = new THREE.Color();
  const put = (i, x, y, z, w, h, turn, alpha) => {
    at[i * 3] = x; at[i * 3 + 1] = y; at[i * 3 + 2] = z; size[i * 3] = w; size[i * 3 + 1] = h; size[i * 3 + 2] = turn;
    col[i * 4] = c.r; col[i * 4 + 1] = c.g; col[i * 4 + 2] = c.b; col[i * 4 + 3] = alpha;
  };
  let next = 0, t = 0;
  const P = { mesh, weather: 'none', motes: 0, moteColour: new THREE.Color('#FFE3B0') };
  const wrap = v => v - Math.floor(v);
  P.puff = (p, empty) => {
    if (!mesh.visible || !p) return;
    const count = empty ? 5 : 3;
    for (let k = 0; k < count; k++) {
      const i = N - PUFFS + (next++ % PUFFS), a = empty ? Math.random() * 6.28 : Math.PI / 2 + (k - 1) * 0.75;
      life[i] = 1; vel[i * 3] = Math.cos(a); vel[i * 3 + 1] = Math.sin(a); vel[i * 3 + 2] = empty ? 1 : 0;
      at[i * 3] = p.x + Math.cos(a) * 0.05; at[i * 3 + 1] = p.y + Math.sin(a) * 0.05; at[i * 3 + 2] = p.z + 0.08;
    }
  };
  P.update = (dt, still) => {
    if (!mesh.visible) return;
    t += still ? 0 : dt;
    c.copy(P.moteColour);
    for (let i = 0; i < MOTES; i++) {
      const r = i * 4, y = 0.3 + wrap(rnd[r] + t * 0.012 * (0.5 + rnd[r + 1])) * 2;
      put(i, -1.5 + rnd[r + 1] * 2.8 + Math.sin(t * 0.25 + i) * 0.12, y, 0.6 + rnd[r + 2] * 2, 0.008 + rnd[r + 3] * 0.007, 0.008 + rnd[r + 3] * 0.007, 0,
        P.motes * (0.35 + 0.35 * Math.sin(t * 0.7 + i * 2.1)) * Math.min(1, (y - 0.3) * 4, (2.3 - y) * 4));
    }
    const rain = P.weather === 'rain', snow = P.weather === 'snow';
    c.set(rain ? '#DCE8F2' : '#F4F6FA');
    for (let i = MOTES; i < N - PUFFS; i++) {
      const r = i * 4, inside = i < MOTES + IN_WINDOW;
      if (!rain && !snow) { col[r + 3] = 0; continue; }
      const top = inside ? WIN.y + WIN.h / 2 : -0.1, tall = inside ? WIN.h : 3.4, wide = inside ? WIN.w : 5;
      const f = wrap(rnd[r] + t * (rain ? 2.6 + rnd[r + 1] : 0.22 + 0.14 * rnd[r + 1]) / tall * (inside ? 0.6 : 1));
      const sway = snow ? Math.sin(t * 0.8 + i) * 0.03 : 0, s = snow ? 0.008 + rnd[r + 2] * 0.009 : 0.0035;
      const x = Math.max(-0.5, Math.min(0.5, rnd[r + 3] - 0.5 + (rain ? -0.04 * f : sway / wide)));
      put(i, (inside ? WIN.x : 0) + x * wide, top - f * tall, inside ? WIN.z : 3.2 + rnd[r + 2] * 0.5, s * (inside ? 1 : 1.5), rain ? 0.05 + rnd[r + 2] * 0.05 : s * (inside ? 1 : 1.5), rain ? -0.06 : 0,
        (rain ? 0.5 : 0.9) * Math.min(1, f * 8, (1 - f) * 8));
    }
    for (let i = N - PUFFS; i < N; i++) {
      const dust = vel[i * 3 + 2] > 0, d = dt / (dust ? 0.4 : 0.26);
      life[i] = Math.max(0, life[i] - d);
      if (life[i] <= 0) { col[i * 4 + 3] = 0; continue; }
      const go = (still ? 0 : 1) * life[i] * dt * (dust ? 0.4 : 1.1);
      c.set(dust ? '#EAD9C0' : '#FFE3B0');
      put(i, at[i * 3] + vel[i * 3] * go, at[i * 3 + 1] + vel[i * 3 + 1] * go, at[i * 3 + 2], dust ? 0.014 : 0.04, dust ? 0.014 : 0.011, dust ? 0 : Math.atan2(vel[i * 3 + 1], vel[i * 3]), life[i]);
    }
    for (const b of buffers) b.needsUpdate = true;
  };
  return P;
}
