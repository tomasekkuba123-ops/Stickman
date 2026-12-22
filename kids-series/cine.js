/* HappyHop Friends — reusable cinema kit (EP8 upgrade).
   1) Depth of field: the scene is rendered once into a multisampled HDR target with a depth texture, then a
      golden-angle disk blur sized by each pixel's circle of confusion, then tone mapping + sRGB (OutputPass).
      Cheap: no second depth render. Use DOF.render(scene, camera, { focus: metres, aperture, maxBlur }) instead of renderer.render.
   2) Camera moves, all pure functions of time u in [0,1]: dolly(a,b), orbit(c, r, a0, a1, h), crane(a, b), push(a, look, k),
      ease presets and a Catmull-Rom path through several points. Each returns { pos, look } for a shot function.
   3) Focus helpers: focusOn(camera, point) gives the distance along the view axis. */
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

export function makeCine(THREE, renderer, W, H) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  rt.depthTexture = new THREE.DepthTexture(W, H); rt.depthTexture.type = THREE.UnsignedIntType;
  const comp = new EffectComposer(renderer, rt); comp.setPixelRatio(1); comp.setSize(W, H);
  const rp = new RenderPass(null, null); comp.addPass(rp);
  const dofShader = {
    uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, uFocus: { value: 3 }, uAperture: { value: 0.0 }, uMaxBlur: { value: 0.012 }, uNear: { value: 0.1 }, uFar: { value: 1000 }, uAspect: { value: W / H } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `
      uniform sampler2D tDiffuse, tDepth; uniform float uFocus, uAperture, uMaxBlur, uNear, uFar, uAspect; varying vec2 vUv;
      float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }
      float coc(float z){ return clamp(abs(1.0 / uFocus - 1.0 / z) * uAperture * uFocus, 0.0, uMaxBlur); }
      void main(){
        float z0 = lin(texture2D(tDepth, vUv).x); float c0 = coc(z0);
        vec4 col = texture2D(tDiffuse, vUv); if (c0 < 0.0006) { gl_FragColor = col; return; }
        vec3 acc = col.rgb; float wsum = 1.0; const float GA = 2.39996323;
        for (int i = 1; i < 40; i++) { float r = sqrt(float(i) / 40.0) * c0; float a = float(i) * GA; vec2 o = vec2(cos(a) / uAspect, sin(a)) * r;
          float zs = lin(texture2D(tDepth, vUv + o).x); float cs = coc(zs);
          float w = (zs < z0 - 0.05) ? smoothstep(0.0, 1.0, cs / max(r, 1e-5)) : 1.0;   /* sharp foreground does not bleed into the blur */
          acc += texture2D(tDiffuse, vUv + o).rgb * w; wsum += w; }
        gl_FragColor = vec4(acc / wsum, 1.0); }`,
  };
  const dp = new ShaderPass(dofShader); comp.addPass(dp); comp.addPass(new OutputPass());
  const C = { comp, rt };
  C.focusOn = (cam, p) => { const d = p.clone().sub(cam.position); const f = cam.getWorldDirection(V()); return Math.max(0.2, d.dot(f)); };
  /* aperture: 0 = everything sharp; ~0.02 = gentle portrait blur; maxBlur is in uv units */
  C.render = (scene, cam, o = {}) => { rp.scene = scene; rp.camera = cam; const u = dp.uniforms; u.tDepth.value = comp.readBuffer.depthTexture || rt.depthTexture; u.uFocus.value = o.focus ?? 3; u.uAperture.value = o.aperture ?? 0; u.uMaxBlur.value = o.maxBlur ?? 0.012; u.uNear.value = cam.near; u.uFar.value = cam.far; u.uAspect.value = W / H; comp.render(); };
  /* ---------- camera moves ---------- */
  const ease = { lin: (u) => u, io: (u) => u * u * (3 - 2 * u), in: (u) => u * u, out: (u) => 1 - (1 - u) * (1 - u), sine: (u) => 0.5 - 0.5 * Math.cos(Math.PI * u) };
  C.ease = ease;
  C.dolly = (a, b, lookA, lookB, u, e = ease.io) => { const k = e(Math.min(1, Math.max(0, u))); return { pos: a.clone().lerp(b, k), look: lookA.clone().lerp(lookB || lookA, k) }; };
  C.orbit = (c, r, a0, a1, h, u, lookH = 0, e = ease.io) => { const a = a0 + (a1 - a0) * e(Math.min(1, Math.max(0, u))); return { pos: V(c.x + Math.sin(a) * r, c.y + h, c.z + Math.cos(a) * r), look: V(c.x, c.y + lookH, c.z) }; };
  C.crane = (a, b, look, u, e = ease.sine) => { const k = e(Math.min(1, Math.max(0, u))); const p = a.clone().lerp(b, k); return { pos: p, look }; };
  C.path = (pts, u, e = ease.io) => new THREE.CatmullRomCurve3(pts).getPoint(e(Math.min(1, Math.max(0, u))));
  /* handheld feel: a tiny smooth wobble */
  C.breathe = (p, t, amp = 0.012) => p.clone().add(V(Math.sin(t * 0.9) * amp, Math.sin(t * 1.3 + 1) * amp * 0.7, Math.cos(t * 0.7) * amp));
  return C;
}
