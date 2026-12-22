/* HappyHop Friends — EP12 upgrade: lighthouse light beams + a steerable firefly swarm (deterministic in t).
   const BM = makeBeam(THREE, { length: 40, r0: 0.18, r1: 5, color: "#fff2c0" });  group.add(BM.mesh); BM.set(intensity)
     a soft additive cone (open cylinder), brightest at the apex, fading along its length and towards its silhouette edges.
   const SW = makeSwarm(THREE, scene, { n: 120, glowT, size: 0.12 });
   SW.update(t, (i, t) => ({ p: V3, on: 0..1, s: sizeScale }))  — every firefly is placed by the episode's own function */
export function makeBeam(THREE, opt = {}) {
  const L = opt.length || 40, r0 = opt.r0 || 0.18, r1 = opt.r1 || 5;
  const geo = new THREE.CylinderGeometry(r1, r0, L, 40, 24, true); geo.translate(0, -L / 2, 0); geo.rotateZ(Math.PI / 2);   // apex at origin, beam along +x
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { col: { value: new THREE.Color(opt.color || "#fff2c0") }, k: { value: 1 }, len: { value: L } },
    vertexShader: `varying float vD; varying vec3 vN; varying vec3 vV; void main(){ vD = position.x; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 col; uniform float k; uniform float len; varying float vD; varying vec3 vN; varying vec3 vV;
      void main(){ float u = clamp(vD / len, 0.0, 1.0); float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); float a = k * pow(1.0 - u, 1.8) * edge * 0.55; gl_FragColor = vec4(col * a, a); }` });
  const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 8; mesh.frustumCulled = false;
  return { mesh, mat, set(k) { mat.uniforms.k.value = k; mesh.visible = k > 0.005; } };
}
export function makeSwarm(THREE, scene, opt = {}) {
  const n = opt.n || 120; const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({ size: opt.size || 0.12, map: opt.glowT, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const P = new THREE.Points(g, m); P.frustumCulled = false; P.renderOrder = 9; scene.add(P); const c = new THREE.Color(opt.color || "#fff07a");
  return { P, n, update(t, fn) { let any = false; for (let i = 0; i < n; i++) { const r = fn(i, t); if (!r) { col.set([0, 0, 0], i * 3); continue; } pos.set([r.p.x, r.p.y, r.p.z], i * 3); const o = Math.max(0, r.on); any = any || o > 0.01; col.set([c.r * o, c.g * o, c.b * o], i * 3); }
    P.visible = any; g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; } };
}
