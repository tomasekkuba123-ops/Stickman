/* HappyHop Friends — EP13 upgrade: water drops, splashes, foam and rocket trails with real gravity (deterministic in t).
   const SP = makeSpray(THREE, scene, { max: 4000, ground: (x, z) => y });
   SP.jet({ t0, t1, at: (t) => V3, dir: (t) => V3 (unit), speed: 4, spread: 0.15, rate: 120, size: [0.05, 0.03], life: 1.4, color: "#9ad8ff", g: 9.8, drag: 0.4, kind: "drop" | "foam" })
   SP.splash(t0, at, { n: 60, speed: 3, up: 0.8, spread: 1, size, color, life, g, kind })     — a burst (pop, splash, fountain hit)
   SP.update(t, camera, H, lightColor)
   kind "drop": shiny round droplets, bounce once on the ground and fade; "foam": white bubbly blobs that grow, slow down and stay a while */
export function makeSpray(THREE, scene, opt = {}) {
  const MAX = opt.max || 4000, ground = opt.ground || (() => -1e9), hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const geo = new THREE.BufferGeometry(); const P = new Float32Array(MAX * 3), C = new Float32Array(MAX * 3), S = new Float32Array(MAX), A = new Float32Array(MAX), K = new Float32Array(MAX);
  geo.setAttribute("position", new THREE.BufferAttribute(P, 3)); geo.setAttribute("color", new THREE.BufferAttribute(C, 3)); geo.setAttribute("size", new THREE.BufferAttribute(S, 1)); geo.setAttribute("alpha", new THREE.BufferAttribute(A, 1)); geo.setAttribute("kind", new THREE.BufferAttribute(K, 1));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { scale: { value: 500 }, light: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: `attribute float size; attribute float alpha; attribute float kind; attribute vec3 color; varying vec3 vC; varying float vA; varying float vK; uniform float scale;
      void main(){ vC = color; vA = alpha; vK = kind; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = max(1.5, size * scale / max(0.3, -mv.z)); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 light; varying vec3 vC; varying float vA; varying float vK;
      void main(){ vec2 p = gl_PointCoord - 0.5; float r = length(p); if (r > 0.5) discard;
        if (vK < 0.5) { float rim = smoothstep(0.32, 0.5, r); float hl = smoothstep(0.16, 0.0, length(p - vec2(-0.14, -0.14))); vec3 c = vC * (0.75 + 0.35 * (0.5 - p.y)) + rim * 0.25 + hl * 0.9;
          gl_FragColor = vec4(c * light, vA * (0.85 - 0.3 * (1.0 - rim) * 0.5)); }
        else { float b = 0.0; for (int i = 0; i < 4; i++) { float fi = float(i); vec2 q = p - 0.18 * vec2(cos(fi * 2.1 + vC.r), sin(fi * 2.7)); b = max(b, smoothstep(0.26, 0.16, length(q))); } b = max(b, smoothstep(0.42, 0.3, r));
          float sh = 0.82 + 0.3 * (0.5 - p.y); gl_FragColor = vec4(vec3(1.0, 1.0, 0.97) * mix(vC, vec3(1.0), 0.6) * sh * light, b * vA); if (gl_FragColor.a < 0.01) discard; } }` });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts);
  const ems = [], tmp = new THREE.Color(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const basis = (d) => { const up = Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0); const a = new THREE.Vector3().crossVectors(d, up).normalize(); const b = new THREE.Vector3().crossVectors(d, a).normalize(); return [a, b]; };
  const api = { pts, ems, mat,
    jet(o) { ems.push({ rate: 100, speed: 4, spread: 0.15, size: [0.05, 0.03], life: 1.4, color: "#9ad8ff", g: 9.8, drag: 0.4, kind: "drop", dir: () => V(0, 1, 0), ...o, seed: ems.length * 31.7 }); return ems[ems.length - 1]; },
    splash(t0, at, o = {}) { const n = o.n || 60; const up = o.up ?? 0.8; ems.push({ t0, t1: t0 + 0.08, at: () => at, rate: n / 0.08, speed: o.speed || 3, spread: o.spread ?? 1.0, size: o.size || [0.05, 0.03], life: o.life || 1.2,
      color: o.color || "#9ad8ff", g: o.g ?? 9.8, drag: o.drag ?? 0.5, kind: o.kind || "drop", dir: () => V(0, 1, 0), upBias: up, seed: ems.length * 31.7 }); },
    update(t, camera, H = 1080, light) { mat.uniforms.scale.value = H / (2 * Math.tan((camera.fov * Math.PI) / 360)); if (light) mat.uniforms.light.value.copy(light);
      let k = 0;
      for (const e of ems) { if (t < e.t0) continue; const first = Math.max(0, Math.ceil((t - e.life - e.t0) * e.rate)), last = Math.floor((Math.min(t, e.t1) - e.t0) * e.rate);
        for (let i = first; i <= last && k < MAX; i++) { const tb = e.t0 + i / e.rate, age = t - tb; if (age < 0 || age > e.life) continue; const u = age / e.life, h1 = hash(i + e.seed), h2 = hash(i * 3.1 + e.seed), h3 = hash(i * 7.7 + e.seed), h4 = hash(i * 1.9 + e.seed);
          const o = e.at(tb); let d;
          if (e.upBias !== undefined) { const a = h1 * 6.283, el = Math.asin(Math.min(1, e.upBias * (0.4 + 0.6 * h2) + (1 - e.upBias) * (h2 - 0.2))); d = V(Math.cos(a) * Math.cos(el) * e.spread, Math.sin(el), Math.sin(a) * Math.cos(el) * e.spread).normalize(); }
          else { const d0 = e.dir(tb).clone().normalize(); const [a, b] = basis(d0); const r = e.spread * Math.sqrt(h1), th = h2 * 6.283; d = d0.addScaledVector(a, Math.cos(th) * r).addScaledVector(b, Math.sin(th) * r).normalize(); }
          const sp = e.speed * (0.6 + 0.4 * h3), dr = e.drag, fT = dr > 0 ? (1 - Math.exp(-dr * age)) / dr : age;           // linear drag: x = v0 (1 - e^-kt) / k, gravity ~ 0.5 g t^2 (damped)
          let x = o.x + d.x * sp * fT, y = o.y + d.y * sp * fT - 0.5 * e.g * age * age * (e.kind === "foam" ? 0.15 : 1), z = o.z + d.z * sp * fT;
          const gy = ground(x, z); let a = 1;
          if (y < gy) { if (e.kind === "foam") y = gy + 0.02 + 0.03 * h4; else { const pen = gy - y; y = gy + Math.max(0, 0.12 * Math.sin(Math.min(Math.PI, pen * 3))) ; a = Math.max(0, 1 - pen * 1.5); } }
          const c = typeof e.color === "function" ? e.color(tb) : e.color; tmp.set(c).multiplyScalar(0.9 + 0.2 * h4);
          P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; C[k * 3] = tmp.r; C[k * 3 + 1] = tmp.g; C[k * 3 + 2] = tmp.b;
          const grow = e.kind === "foam" ? 1 + 1.5 * Math.sqrt(u) : 1; S[k] = (e.size[0] + (e.size[1] - e.size[0]) * u) * grow * (0.7 + 0.6 * h2);
          A[k] = a * Math.min(1, age / 0.05) * (e.kind === "foam" ? 1 - Math.pow(u, 3) : 1 - u * u); K[k] = e.kind === "foam" ? 1 : 0; k++; } }
      for (let j = k; j < MAX; j++) A[j] = 0; geo.setDrawRange(0, Math.max(1, k));
      for (const n of ["position", "color", "size", "alpha", "kind"]) geo.attributes[n].needsUpdate = true; } };
  return api;
}
