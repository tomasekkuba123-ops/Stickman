/* HappyHop Friends — EP10 upgrade: fireworks + confetti (deterministic: everything is a function of t, so frames render in any order).
   const FW = makeFireworks(THREE, scene, { max: 9000 });
   FW.shell(t0, fromV3, toV3, { color: "#ff5aa0", color2: "#ffd84a", shape: "sphere|ring|heart|star|helmet|willow|crackle", size: 3.0, n: 160, face: V3 (direction the 2D shapes face) })
   FW.update(t, camera)  -> also drives FW.lights (3 point lights that flash with the bursts; add them to the scene yourself or use FW.addLights())
   FW.confetti(t0, centerV3, { n, spread, height })  — paper confetti (lit, spinning quads) */
export function makeFireworks(THREE, scene, opt = {}) {
  const MAX = opt.max || 9000, hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const geo = new THREE.BufferGeometry(); const P = new Float32Array(MAX * 3), C = new Float32Array(MAX * 3), S = new Float32Array(MAX), A = new Float32Array(MAX);
  geo.setAttribute("position", new THREE.BufferAttribute(P, 3)); geo.setAttribute("color", new THREE.BufferAttribute(C, 3)); geo.setAttribute("size", new THREE.BufferAttribute(S, 1)); geo.setAttribute("alpha", new THREE.BufferAttribute(A, 1));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { scale: { value: 800 } },
    vertexShader: `attribute float size; attribute float alpha; attribute vec3 color; varying vec3 vC; varying float vA; uniform float scale;
      void main(){ vC = color; vA = alpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * scale / max(0.5, -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; float glow = pow(1.0 - d * 2.0, 2.2); float core = smoothstep(0.16, 0.0, d);
      gl_FragColor = vec4((vC * glow + vec3(1.0) * core * 0.9) * vA, 1.0); }` });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 10; scene.add(pts);
  const shells = [], confs = [], lights = [0, 1, 2].map(() => { const L = new THREE.PointLight("#ffffff", 0, 60, 1.4); return L; });
  const col = (c) => new THREE.Color(c);
  /* unit directions for each shape; 2D shapes live in the plane facing `face` */
  function dirs(shape, n, seed, face) {
    const out = []; const f = (face || new THREE.Vector3(0, 0, 1)).clone().normalize(); const ux = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), f).normalize(), uy = new THREE.Vector3().crossVectors(f, ux).normalize();
    const p2 = (x, y, z = 0) => ux.clone().multiplyScalar(x).addScaledVector(uy, y).addScaledVector(f, z);
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, j = hash(seed * 7 + i);
      if (shape === "ring") { const a = u * Math.PI * 2; out.push(p2(Math.cos(a), Math.sin(a) * 0.9, (j - 0.5) * 0.1)); }
      else if (shape === "heart") { const a = u * Math.PI * 2; const x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); out.push(p2(x / 17, y / 17 + 0.15, (j - 0.5) * 0.08)); }
      else if (shape === "star") { const k = Math.floor(u * 10), w = u * 10 - k; const R = (m) => (m % 2 ? 0.42 : 1.0), an = (m) => Math.PI / 2 + (m * Math.PI) / 5; const a0 = an(k), a1 = an(k + 1);
        out.push(p2(Math.cos(a0) * R(k) * (1 - w) + Math.cos(a1) * R(k + 1) * w, Math.sin(a0) * R(k) * (1 - w) + Math.sin(a1) * R(k + 1) * w, (j - 0.5) * 0.08)); }
      else if (shape === "helmet") { if (u < 0.62) { const a = (u / 0.62) * Math.PI; out.push(p2(Math.cos(a) * 0.85, Math.sin(a) * 0.8 - 0.1, (j - 0.5) * 0.08)); }
        else if (u < 0.9) { const w = (u - 0.62) / 0.28; out.push(p2(-1.1 + 2.2 * w, -0.16, (j - 0.5) * 0.08)); } else { const w = (u - 0.9) / 0.1; out.push(p2(0.12 * Math.cos(w * 6.28), 0.35 + 0.12 * Math.sin(w * 6.28), 0)); } }
      else { const y = 1 - 2 * u, r = Math.sqrt(1 - y * y), a = i * 2.39996 + seed; out.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(0.85 + 0.15 * j)); } }
    return out; }
  const api = { pts, lights, shells, confs,
    addLights() { lights.forEach((L) => scene.add(L)); return api; },
    shell(t0, from, to, o = {}) { const rise = o.rise || 1.3; const n = o.n || 150; const s = { t0, from: from.clone(), to: to.clone(), rise, tb: t0 + rise, c1: col(o.color || "#ffd84a"), c2: col(o.color2 || o.color || "#ffffff"), shape: o.shape || "sphere", size: o.size || 3, n,
      life: o.life || (o.shape === "willow" ? 3.2 : 2.2), d: dirs(o.shape || "sphere", n, shells.length + 1, o.face), seed: shells.length * 13.7, crackle: o.shape === "crackle" || o.crackle };
      shells.push(s); return s; },
    confetti(t0, c, o = {}) { const n = o.n || 160; const g = new THREE.PlaneGeometry(0.05, 0.03); const cols = ["#ff5a7a", "#ffd84a", "#5ad0ff", "#7ae05a", "#c07aff", "#ffffff"];
      const ms = cols.map((cc) => new THREE.MeshStandardMaterial({ color: cc, roughness: 0.5, side: THREE.DoubleSide, emissive: cc, emissiveIntensity: 0.15 }));
      const im = cols.map((cc, k) => { const m = new THREE.InstancedMesh(g, ms[k], Math.ceil(n / cols.length)); m.frustumCulled = false; m.visible = false; scene.add(m); return m; });
      confs.push({ t0, c: c.clone(), n, spread: o.spread || 2.5, height: o.height || 2.4, im }); },
    update(t, camera, H = 1080) {
      mat.uniforms.scale.value = H / (2 * Math.tan((camera.fov * Math.PI) / 360)) * 0.5; let k = 0; const flashes = [];
      const put = (x, y, z, c, size, a) => { if (k >= MAX || a <= 0.003) return; P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; C[k * 3] = c.r; C[k * 3 + 1] = c.g; C[k * 3 + 2] = c.b; S[k] = size; A[k] = Math.min(1, a); k++; };
      const tmp = new THREE.Color();
      for (const s of shells) { const dt = t - s.t0; if (dt < 0 || dt > s.rise + s.life + 0.3) continue;
        if (t < s.tb) { /* rocket: eased climb with a wobble and a sparkling tail */ const u = dt / s.rise, e = 1 - (1 - u) ** 2;
          for (let i = 0; i < 14; i++) { const ub = Math.max(0, u - i * 0.018), eb = 1 - (1 - ub) ** 2; const x = s.from.x + (s.to.x - s.from.x) * eb + Math.sin(ub * 20 + s.seed) * 0.05, y = s.from.y + (s.to.y - s.from.y) * eb, z = s.from.z + (s.to.z - s.from.z) * eb;
            put(x + (hash(i + s.seed + dt * 30) - 0.5) * 0.06 * i / 14, y - i * 0.01, z, i ? tmp.copy(s.c1).lerp(new THREE.Color("#ffb060"), 0.6) : new THREE.Color("#fff6d0"), i ? 0.5 * (1 - i / 14) : 1.0, i ? 0.8 * (1 - i / 14) : 1); } continue; }
        const b = t - s.tb, L = s.life; flashes.push([s.to, s.c1, Math.max(0, 1 - b / 0.5) * (s.size / 3)]);
        if (b < 0.12) put(s.to.x, s.to.y, s.to.z, new THREE.Color("#ffffff"), s.size * 2.2 * (1 - b / 0.12), 1);
        const drag = s.shape === "willow" ? 1.6 : 2.6, g = s.shape === "willow" ? 1.4 : 0.9;
        for (let i = 0; i < s.n; i++) { const d = s.d[i], sp = s.size * (0.9 + 0.2 * hash(i + s.seed)); const rr = (1 - Math.exp(-drag * b));
          const fade = Math.max(0, 1 - b / (L * (0.75 + 0.25 * hash(i * 3 + s.seed)))); const tw = b > L * 0.45 ? 0.55 + 0.45 * Math.sin(b * 38 + i * 7.1) : 1;
          const cc = tmp.copy(s.c1).lerp(s.c2, Math.min(1, b / L * 1.4 + (i % 3 === 0 ? 0.3 : 0)));
          for (let tr = 0; tr < 4; tr++) { const bb = Math.max(0, b - tr * 0.045), r2 = (1 - Math.exp(-drag * bb));
            const x = s.to.x + d.x * sp * r2, y = s.to.y + d.y * sp * r2 - 0.5 * g * bb * bb, z = s.to.z + d.z * sp * r2;
            put(x, y, z, cc, (tr ? 0.32 : 0.5) * (0.6 + 0.4 * fade) * (1 - tr * 0.18), fade * tw * (tr ? 0.45 / tr : 1)); }
          if (s.crackle && b > L * 0.5 && hash(i * 5 + Math.floor(b * 14)) > 0.6) { const x = s.to.x + d.x * sp * rr, y = s.to.y + d.y * sp * rr - 0.5 * g * b * b, z = s.to.z + d.z * sp * rr; put(x, y, z, new THREE.Color("#fff8e0"), 0.55, fade); } } }
      for (; k < MAX; k++) A[k] = 0;
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = geo.attributes.size.needsUpdate = geo.attributes.alpha.needsUpdate = true;
      flashes.sort((a, b) => b[2] - a[2]); lights.forEach((Lt, i) => { const f = flashes[i]; if (!f || f[2] <= 0) { Lt.intensity = 0; return; } Lt.position.copy(f[0]); Lt.color.copy(f[1]); Lt.intensity = 260 * f[2]; });
      /* confetti: burst up, then flutter down with drag and spin */
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
      for (const c of confs) { const dt = t - c.t0; const on = dt > 0 && dt < 6; c.im.forEach((m) => (m.visible = on)); if (!on) continue;
        c.im.forEach((m, ci) => { for (let i = 0; i < m.count; i++) { const id = ci * 97 + i; const a = hash(id) * 6.283, r = c.spread * (0.3 + 0.7 * hash(id * 3)); const up = c.height * (0.7 + 0.5 * hash(id * 5));
            const rise = Math.min(dt, 0.5) / 0.5; const fall = Math.max(0, dt - 0.5);
            p.set(c.c.x + Math.cos(a) * r * (1 - Math.exp(-dt * 3)) + Math.sin(dt * 2 + id) * 0.15, c.c.y + up * (1 - (1 - rise) ** 2) - fall * (0.45 + 0.25 * hash(id * 7)), c.c.z + Math.sin(a) * r * (1 - Math.exp(-dt * 3)) + Math.cos(dt * 1.7 + id) * 0.15);
            p.y = Math.max(p.y, c.floor !== undefined ? c.floor : -99); e.set(dt * (4 + 6 * hash(id * 11)), dt * 3 + id, dt * (2 + 5 * hash(id * 13))); q.setFromEuler(e); m4.compose(p, q, sc); m.setMatrixAt(i, m4); }
          m.instanceMatrix.needsUpdate = true; }); }
    } };
  return api;
}
