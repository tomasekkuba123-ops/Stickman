/* HappyHop Friends — EP11 upgrade: soft smoke, steam and dust clouds (deterministic in t).
   const SM = makeSmoke(THREE, scene, { max: 3000 });
   SM.emitter({ t0, t1, at: (t) => V3, rate: 12, color: "#f4f0ea" | (t) => "#...", size: [0.15, 0.9], life: 3, rise: 0.5, spread: 0.08, wind: V3, alpha: 0.7, shape: (age, i, birth) => V3 offset | null })
   SM.puff(t0, V3, { n: 40, color, size: [0.3, 1.6], life: 2.5, speed: 1.4, rise: 0.2, alpha: 0.9 })   — a burst (soot / flour explosion)
   SM.update(t, camera, H) */
export function makeSmoke(THREE, scene, opt = {}) {
  const MAX = opt.max || 3000, hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const tex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    for (let k = 0; k < 14; k++) { const x = 64 + (hash(k) - 0.5) * 50, y = 64 + (hash(k * 3) - 0.5) * 50, r = 22 + 22 * hash(k * 7); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
    const t = new THREE.CanvasTexture(c); return t; })();
  const geo = new THREE.BufferGeometry(); const P = new Float32Array(MAX * 3), C = new Float32Array(MAX * 3), S = new Float32Array(MAX), A = new Float32Array(MAX), R = new Float32Array(MAX);
  geo.setAttribute("position", new THREE.BufferAttribute(P, 3)); geo.setAttribute("color", new THREE.BufferAttribute(C, 3)); geo.setAttribute("size", new THREE.BufferAttribute(S, 1)); geo.setAttribute("alpha", new THREE.BufferAttribute(A, 1)); geo.setAttribute("rot", new THREE.BufferAttribute(R, 1));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: tex }, scale: { value: 500 }, light: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: `attribute float size; attribute float alpha; attribute float rot; attribute vec3 color; varying vec3 vC; varying float vA; varying float vR; uniform float scale;
      void main(){ vC = color; vA = alpha; vR = rot; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * scale / max(0.3, -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 light; varying vec3 vC; varying float vA; varying float vR;
      void main(){ vec2 p = gl_PointCoord - 0.5; float c = cos(vR), s = sin(vR); p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) + 0.5; vec4 tx = texture2D(map, p); float shade = 0.82 + 0.25 * (1.0 - gl_PointCoord.y);
        gl_FragColor = vec4(vC * light * shade, tx.a * vA * 1.6); if (gl_FragColor.a < 0.004) discard; }` });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
  const ems = [], col = (c) => new THREE.Color(c), tmp = new THREE.Color();
  const api = { pts, ems, mat,
    emitter(o) { ems.push({ rate: 10, size: [0.15, 0.9], life: 3, rise: 0.5, spread: 0.08, alpha: 0.7, wind: new THREE.Vector3(0.15, 0, 0.05), ...o, seed: ems.length * 17.3 }); return ems[ems.length - 1]; },
    puff(t0, at, o = {}) { const n = o.n || 40; ems.push({ t0, t1: t0 + 0.12, at: () => at, rate: n / 0.12, size: o.size || [0.3, 1.6], life: o.life || 2.5, rise: o.rise ?? 0.2, spread: 0.05, burst: o.speed || 1.4, alpha: o.alpha || 0.9, color: o.color || "#3a3a40",
      wind: o.wind || new THREE.Vector3(0.1, 0, 0.03), seed: ems.length * 17.3 }); },
    update(t, camera, H = 1080, light) { mat.uniforms.scale.value = H / (2 * Math.tan((camera.fov * Math.PI) / 360)); if (light) mat.uniforms.light.value.copy(light);
      let k = 0; const list = [];
      for (const e of ems) { if (t < e.t0) continue; const first = Math.max(0, Math.ceil((t - e.life - e.t0) * e.rate)), last = Math.floor((Math.min(t, e.t1) - e.t0) * e.rate);
        for (let i = first; i <= last && k < MAX; i++) { const tb = e.t0 + i / e.rate, age = t - tb; if (age < 0 || age > e.life) continue; const u = age / e.life, h1 = hash(i + e.seed), h2 = hash(i * 3.1 + e.seed), h3 = hash(i * 7.7 + e.seed);
          const o = e.at(tb); let x = o.x, y = o.y, z = o.z;
          if (e.burst) { const a = h1 * 6.283, el = (h2 - 0.3) * 1.6, sp = e.burst * (0.5 + 0.5 * h3), rr = sp * (1 - Math.exp(-age * 2.2)) / 2.2; x += Math.cos(a) * Math.cos(el) * rr; z += Math.sin(a) * Math.cos(el) * rr; y += Math.max(-0.2, Math.sin(el) * rr); }
          else { const sp = e.spread * (1 + age * 1.2); x += (h1 - 0.5) * 2 * sp + Math.sin(age * 1.7 + i) * 0.04 * age; z += (h2 - 0.5) * 2 * sp + Math.cos(age * 1.3 + i) * 0.04 * age; }
          y += e.rise * age * (1 - 0.25 * u); x += e.wind.x * age * age * 0.5; y += e.wind.y * age; z += e.wind.z * age * age * 0.5;
          if (e.shape) { const so = e.shape(age, i, tb); if (so) { x += so.x; y += so.y; z += so.z; } }
          const c = typeof e.color === "function" ? e.color(tb) : e.color; const fadeIn = Math.min(1, age / 0.25), fadeOut = 1 - u * u;
          P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; tmp.set(c).multiplyScalar(0.92 + 0.16 * h3); C[k * 3] = tmp.r; C[k * 3 + 1] = tmp.g; C[k * 3 + 2] = tmp.b;
          S[k] = e.size[0] + (e.size[1] - e.size[0]) * Math.sqrt(u); A[k] = e.alpha * fadeIn * fadeOut * (0.7 + 0.3 * h2); R[k] = h1 * 6.283 + age * (h2 - 0.5) * 0.8; k++; } }
      for (let j = k; j < MAX; j++) A[j] = 0; geo.setDrawRange(0, Math.max(1, k));
      for (const n of ["position", "color", "size", "alpha", "rot"]) geo.attributes[n].needsUpdate = true; } };
  return api;
}
