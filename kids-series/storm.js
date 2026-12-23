/* HappyHop Friends — EP14 upgrade (storm.js): rain, puddle splashes, lightning bolts and a rainbow (deterministic in t).
   const ST = makeStorm(THREE, scene, { n: 2600, splash: 500, size: 16, ground: (x, z) => y });
   WX.update(t, center V3, rainK 0..1, wind V3 (m/s), camera, H)   — the rain box follows `center`
   WX.bolt(t0, from V3, to V3, seed)                                  — a jagged lightning bolt that flickers ~0.35 s
   WX.rainbow(center V3, radius, facing V3) -> { mesh, set(k) }       — soft additive arc */
export function makeStorm(THREE, scene, opt = {}) {
  const N = opt.n || 2600, M = opt.splash || 500, S = opt.size || 16, TOP = opt.top || 9, ground = opt.ground || (() => 0);
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; const V = (x, y, z) => new THREE.Vector3(x, y, z);
  /* rain streaks */
  const rp = new Float32Array(N * 6), ra = new Float32Array(N * 2); const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(rp, 3)); rg.setAttribute("alpha", new THREE.BufferAttribute(ra, 1));
  const rmat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { col: { value: new THREE.Color("#cfe4ff") } },
    vertexShader: `attribute float alpha; varying float vA; void main(){ vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 col; varying float vA; void main(){ gl_FragColor = vec4(col, vA); }` });
  const RAIN = new THREE.LineSegments(rg, rmat); RAIN.frustumCulled = false; RAIN.renderOrder = 7; scene.add(RAIN);
  /* splashes: little rings popping on the ground */
  const sp = new Float32Array(M * 3), ss_ = new Float32Array(M), sa = new Float32Array(M); const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setAttribute("size", new THREE.BufferAttribute(ss_, 1)); sg.setAttribute("alpha", new THREE.BufferAttribute(sa, 1));
  const smat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { scale: { value: 500 } },
    vertexShader: `attribute float size; attribute float alpha; varying float vA; uniform float scale; void main(){ vA = alpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * scale / max(0.3, -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ vec2 p = gl_PointCoord - 0.5; p.y *= 2.2; float r = length(p); float ring = smoothstep(0.5, 0.42, r) * smoothstep(0.28, 0.4, r); if (ring * vA < 0.01) discard; gl_FragColor = vec4(0.85, 0.92, 1.0, ring * vA); }` });
  const SPL = new THREE.Points(sg, smat); SPL.frustumCulled = false; SPL.renderOrder = 7; scene.add(SPL);
  /* lightning */
  const bolts = []; const bm = new THREE.MeshBasicMaterial({ color: "#f4f8ff", transparent: true, opacity: 1, fog: false, depthWrite: false, blending: THREE.AdditiveBlending });
  const api = { RAIN, SPL,
    bolt(t0, from, to, seed = 1) { const g = new THREE.Group(); scene.add(g); g.visible = false; const pts = [from.clone()]; const n = 12; for (let i = 1; i < n; i++) { const u = i / n; const p = from.clone().lerp(to, u); p.x += (hash(seed * 3 + i) - 0.5) * 3.2 * Math.sin(u * Math.PI); p.z += (hash(seed * 7 + i) - 0.5) * 3.2 * Math.sin(u * Math.PI); pts.push(p); } pts.push(to.clone());
      const seg = (a, b, r) => { const d = b.clone().sub(a); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 5, 1, true), bm); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); };
      for (let i = 0; i < pts.length - 1; i++) seg(pts[i], pts[i + 1], 0.12); for (let k = 0; k < 3; k++) { const i = 3 + k * 3; const a = pts[i]; const b = a.clone().add(V((hash(seed + k) - 0.5) * 5, -3 - 3 * hash(seed * 2 + k), (hash(seed * 5 + k) - 0.5) * 5)); seg(a, b, 0.06); }
      const glow = new THREE.PointLight("#dfe8ff", 0, 400, 0); glow.position.copy(from.clone().lerp(to, 0.5)); g.add(glow); bolts.push({ t0, g, glow }); return g; },
    rainbow(c, radius, facing) { const geo = new THREE.RingGeometry(radius * 0.86, radius, 96, 1, 0, Math.PI); const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, uniforms: { k: { value: 0 }, r0: { value: radius * 0.86 }, r1: { value: radius } },
        vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform float k; uniform float r0; uniform float r1; varying vec2 vP; vec3 hue(float h){ return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
          void main(){ float u = (length(vP) - r0) / (r1 - r0); vec3 c = hue(0.82 * (1.0 - u)); float edge = smoothstep(0.0, 0.15, u) * smoothstep(1.0, 0.85, u); float foot = smoothstep(0.0, 0.25 * r1, vP.y); gl_FragColor = vec4(c * k * edge * foot * 0.75, 1.0); }` });
      const m = new THREE.Mesh(geo, mat); m.position.copy(c); m.lookAt(c.clone().add(facing)); m.renderOrder = -1; scene.add(m); return { mesh: m, set(k) { mat.uniforms.k.value = k; m.visible = k > 0.005; } }; },
    update(t, center, k, wind, camera, H = 1080) { smat.uniforms.scale.value = H / (2 * Math.tan((camera.fov * Math.PI) / 360)); const w = wind || V(0, 0, 0); const sp_ = 11, len = 0.45;
      RAIN.visible = k > 0.01; SPL.visible = k > 0.01;
      for (let i = 0; i < N; i++) { const h1 = hash(i * 1.37), h2 = hash(i * 2.71), h3 = hash(i * 5.13); const on = h3 < k ? 1 : 0;
        const fall = (t * sp_ * (0.85 + 0.3 * h3) + h1 * TOP * 3) % TOP; let x = center.x + (h1 - 0.5) * S, z = center.z + (h2 - 0.5) * S; const y = center.y + TOP - fall - 1.5; const drift = (TOP - fall) / sp_; x += w.x * drift; z += w.z * drift;
        x = center.x + ((((x - center.x) / S + 0.5) % 1 + 1) % 1 - 0.5) * S; z = center.z + ((((z - center.z) / S + 0.5) % 1 + 1) % 1 - 0.5) * S;
        const dx = w.x / sp_ * len, dz = w.z / sp_ * len; rp.set([x, y, z, x - dx, y + len, z - dz], i * 6); const a = on * 0.42 * (y > ground(x, z) ? 1 : 0); ra[i * 2] = a; ra[i * 2 + 1] = 0; }
      for (let j = 0; j < M; j++) { const per = 0.45 + 0.3 * hash(j * 3.3), ph = ((t + hash(j * 9.1) * 7) / per), cyc = Math.floor(ph), u = ph - cyc; const x = center.x + (hash(j * 1.1 + cyc * 17.3) - 0.5) * S * 0.8, z = center.z + (hash(j * 2.3 + cyc * 13.7) - 0.5) * S * 0.8;
        sp.set([x, ground(x, z) + 0.02, z], j * 3); ss_[j] = 0.05 + 0.18 * u; sa[j] = (hash(j * 4.7) < k ? 1 : 0) * 0.7 * (1 - u); }
      for (const n of ["position", "alpha"]) rg.attributes[n].needsUpdate = true; for (const n of ["position", "size", "alpha"]) sg.attributes[n].needsUpdate = true;
      for (const b of bolts) { const a = t - b.t0; const on = a > 0 && a < 0.4 && (a < 0.08 || (a > 0.16 && a < 0.24) || (a > 0.3 && a < 0.36)); b.g.visible = on; b.glow.intensity = on ? 20000 : 0; } } };
  return api;
}
