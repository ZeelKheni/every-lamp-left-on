// Newborn sight. The room is drawn small, blurred and shown; faces that have been tapped (layer 1) are drawn sharp on top.
import * as THREE from '../../vendor/three.module.js';

export function createBlur(renderer) {
  const opt = { type: THREE.HalfFloatType, depthBuffer: true };
  const a = new THREE.WebGLRenderTarget(8, 8, opt), b = new THREE.WebGLRenderTarget(8, 8, { ...opt, depthBuffer: false });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new THREE.Scene();
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, by: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
    fragmentShader: `uniform sampler2D map; uniform vec2 by; varying vec2 vUv;
      void main() { vec4 c = vec4( 0.0 ); float w = 0.0;
      for ( int i = -5; i <= 5; i ++ ) { float k = exp( - float( i * i ) * 0.12 ); c += texture2D( map, vUv + by * float( i ) ) * k; w += k; }
      gl_FragColor = vec4( c.rgb / w, 1.0 );
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false; scene.add(quad);
  const pass = (from, to, x, y) => { mat.uniforms.map.value = from.texture; mat.uniforms.by.value.set(x, y); renderer.setRenderTarget(to); renderer.render(scene, cam); };
  return {
    render(world, camera, w, h, px) {
      const W = Math.ceil(w / 2), H = Math.ceil(h / 2);
      if (a.width !== W || a.height !== H) { a.setSize(W, H); b.setSize(W, H); }
      renderer.setRenderTarget(a); renderer.render(world, camera);
      const s = px / 3.2;
      pass(a, b, s / w, 0); pass(b, a, 0, s / h); pass(a, b, s * 0.45 / w, 0); pass(b, null, 0, s * 0.45 / h);
      const bg = world.background;
      camera.layers.set(1); world.background = null; renderer.autoClear = false;
      renderer.clearDepth(); renderer.render(world, camera);
      renderer.autoClear = true; world.background = bg; camera.layers.set(0);
    },
    free() { a.dispose(); b.dispose(); },
  };
}
