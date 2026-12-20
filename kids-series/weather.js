/* HappyHop weather kit (EP4 upgrade, reusable): rain streaks around the camera, ground splashes, darker sky + rain clouds,
   wet (darker, glossier) surfaces, puddles with ripples, water streams (eave curtains, pours), rainbow.
   Everything is a pure function of time: call update(t, { rain, wet, sky, rainbow }, camera) once per frame. */
export function makeWeather(THREE, scene, WV, groundH, opt = {}) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI;
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
  const skip = opt.skip || [];
  const W = {};

  /* ---------- rain streaks (two layers: near + far), in a box that follows the camera ---------- */
  const mkLayer = (n, box, len, op) => { const pos = new Float32Array(n * 6); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const m = new THREE.LineBasicMaterial({ color: "#dce8f4", transparent: true, opacity: op, depthWrite: false, fog: true }); const L = new THREE.LineSegments(g, m); L.frustumCulled = false; L.renderOrder = 5; scene.add(L);
    return { L, pos, n, box, len, op }; };
  const layers = [mkLayer(5000, 9, 0.34, 0.55), mkLayer(7000, 26, 0.6, 0.38)];
  const wind = V(0.18, -1, 0.08).normalize();
  function rainUpdate(t, k, cam) {
    for (const ly of layers) { ly.L.visible = k > 0.005; if (!ly.L.visible) continue; const B = ly.box, Hh = B * 0.9, P = ly.pos; const c = cam.position; const nOn = Math.floor(ly.n * k);
      for (let i = 0; i < ly.n; i++) { const o = i * 6; if (i >= nOn) { P[o] = P[o + 3] = 1e5; P[o + 1] = P[o + 4] = -1e5; P[o + 2] = P[o + 5] = 0; continue; }
        const sp = 9 + 3 * hash(i * 1.7); const fall = (t * sp + hash(i * 3.1) * Hh) % Hh; const q = B * 2, md = (v) => ((v % q) + q) % q;
        const x = c.x - B + md(hash(i * 5.3) * q - (c.x - B)), z = c.z - B + md(hash(i * 7.9) * q - (c.z - B));
        const y = c.y + Hh * 0.6 - fall; const L = ly.len * (0.75 + 0.5 * hash(i));
        P[o] = x - wind.x * fall * 0.0; P[o + 1] = y; P[o + 2] = z; P[o + 3] = x + wind.x * L; P[o + 4] = y + wind.y * L; P[o + 5] = z + wind.z * L; }
      ly.L.geometry.attributes.position.needsUpdate = true; ly.L.material.opacity = ly.op * clamp(k * 1.5); } }

  /* ---------- splashes on the ground around the camera's look point ---------- */
  const NS = 420; const splM = new THREE.MeshBasicMaterial({ color: "#e6f0fa", transparent: true, opacity: 0.6, depthWrite: false });
  const SPL = new THREE.InstancedMesh(new THREE.TorusGeometry(1, 0.12, 4, 14), splM, NS); SPL.frustumCulled = false; scene.add(SPL);
  const DROPS = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), splM, NS * 2); DROPS.frustumCulled = false; scene.add(DROPS);
  const M4 = new THREE.Matrix4(), QQ = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), PI / 2), S3 = V(), P3 = V(), Q0 = new THREE.Quaternion();
  let extraY = null; // optional fn (x,z) -> surface height (roofs, steps...)
  W.setSurface = (fn) => (extraY = fn);
  function splashUpdate(t, k, center) { let nd = 0; SPL.visible = DROPS.visible = k > 0.01;
    if (!SPL.visible) return;
    for (let i = 0; i < NS; i++) { const per = 0.55 + 0.4 * hash(i * 2.3); const ph = (t / per + hash(i * 9.1)); const cyc = Math.floor(ph), u = ph - cyc; const on = hash(i * 3.7 + cyc * 1.3) < k;
      const r = 7 * Math.sqrt(hash(i * 1.9 + cyc * 7.7)), a = hash(i * 4.1 + cyc * 3.3) * PI * 2; const x = center.x + Math.cos(a) * r, z = center.z + Math.sin(a) * r;
      const gy = extraY ? extraY(x, z) : groundH(x, z); if (!on || u > 0.45) { M4.makeScale(0, 0, 0); SPL.setMatrixAt(i, M4); continue; }
      const s = 0.03 + 0.09 * (u / 0.45); P3.set(x, gy + 0.012, z); S3.set(s, s, s * 0.4); M4.compose(P3, QQ, S3); SPL.setMatrixAt(i, M4);
      for (let j = 0; j < 2 && nd < NS * 2; j++) { const aa = a + j * 2.4 + hash(i + j); const v = 0.45 + 0.3 * hash(i * 5 + j); const uu = u; const px = x + Math.cos(aa) * v * uu * 0.4, pz = z + Math.sin(aa) * v * uu * 0.4, py = gy + 0.02 + (1.6 * uu - 4.5 * uu * uu) * 0.5;
        const ds = 0.012 * (1 - uu / 0.45); P3.set(px, Math.max(gy, py), pz); S3.setScalar(Math.max(0.001, ds)); M4.compose(P3, Q0, S3); DROPS.setMatrixAt(nd++, M4); } }
    for (let i = nd; i < NS * 2; i++) { M4.makeScale(0, 0, 0); DROPS.setMatrixAt(i, M4); }
    SPL.instanceMatrix.needsUpdate = true; DROPS.instanceMatrix.needsUpdate = true; splM.opacity = 0.55 * clamp(k * 1.5); }

  /* ---------- sky, light, fog, rain clouds ---------- */
  const base = { hemiI: WV.hemi.intensity, hemiC: WV.hemi.color.clone(), sunI: WV.sun.intensity, sunC: WV.sun.color.clone(), fogC: scene.fog.color.clone(), fogN: scene.fog.near, fogF: scene.fog.far, envI: scene.environmentIntensity };
  const cloudMat = WV.clouds[0] && WV.clouds[0].children[0] && WV.clouds[0].children[0].material; const cBase = cloudMat ? { c: cloudMat.color.clone(), e: cloudMat.emissive.clone(), ei: cloudMat.emissiveIntensity } : null;
  const grey = new THREE.Color("#7f8a9a"), fogGrey = new THREE.Color("#9aa5b2"), hemiGrey = new THREE.Color("#b8c4d4"), sunGrey = new THREE.Color("#dfe6f0");
  // low rain clouds that drift in over the island
  const rcM = new THREE.MeshLambertMaterial({ color: "#8a94a4", emissive: "#4a5464", emissiveIntensity: 0.3, transparent: true, opacity: 1, depthWrite: true, fog: false });
  const RC = new THREE.Group(); scene.add(RC); { const g = new THREE.IcosahedronGeometry(1, 3); for (let c = 0; c < 7; c++) { const grp = new THREE.Group(); const n = 7 + Math.floor(hash(c) * 4);
    for (let k = 0; k < n; k++) { const u = k / (n - 1) - 0.5; const r = 3.5 + 3 * (1 - Math.abs(u) * 1.5) + 1.2 * hash(c * 9 + k); const o = new THREE.Mesh(g, rcM); o.position.set(u * 16, r * 0.3 + hash(k + c) * 1.2, (hash(k * 3 + c) - 0.5) * 5); o.scale.set(r, r * 0.62, r); grp.add(o); }
    grp.userData.off = V((hash(c * 3) - 0.5) * 60, 15 + 5 * hash(c * 7), (hash(c * 5) - 0.5) * 60); RC.add(grp); } }
  const gsT = (() => { const c = document.createElement("canvas"); c.width = 8; c.height = 512; const g = c.getContext("2d"); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#5c6676"); gr.addColorStop(0.5, "#8d97a6"); gr.addColorStop(0.68, "#b3bcc8"); gr.addColorStop(1, "#9aa39a"); g.fillStyle = gr; g.fillRect(0, 0, 8, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const GSKY = new THREE.Mesh(new THREE.SphereGeometry(590, 32, 16), new THREE.MeshBasicMaterial({ map: gsT, side: THREE.BackSide, fog: false, depthWrite: false, transparent: true, opacity: 0 })); GSKY.renderOrder = -1; scene.add(GSKY);
  W.cloudCenter = V(0, 0, 0);
  function skyUpdate(k, drift) { if (WV.sky) { WV.sky.material.color.setRGB(1, 1, 1).lerp(grey, k); GSKY.position.copy(WV.sky.position); } GSKY.visible = k > 0.005; GSKY.material.opacity = k;
    WV.hemi.intensity = lerp(base.hemiI, base.hemiI * 0.85, k); WV.hemi.color.copy(base.hemiC).lerp(hemiGrey, k);
    WV.sun.intensity = lerp(base.sunI, base.sunI * 0.28, k); WV.sun.color.copy(base.sunC).lerp(sunGrey, k);
    scene.fog.color.copy(base.fogC).lerp(fogGrey, k); scene.fog.near = lerp(base.fogN, 12, k); scene.fog.far = lerp(base.fogF, 120, k); scene.environmentIntensity = lerp(base.envI, base.envI * 0.8, k);
    if (cloudMat) { cloudMat.color.copy(cBase.c).lerp(new THREE.Color("#9aa4b4"), k); cloudMat.emissive.copy(cBase.e).lerp(new THREE.Color("#5a6474"), k); }
    RC.visible = drift > 0.001; RC.children.forEach((grp, i) => { const o = grp.userData.off; const far = (1 - drift) * (70 + 10 * i); grp.position.set(W.cloudCenter.x + o.x - far, o.y, W.cloudCenter.z + o.z - far * 0.4); }); }

  /* ---------- wet surfaces: darker + glossier (MeshStandard / MeshPhysical outside the skip list) ---------- */
  const wetList = []; const seen = new Set();
  W.collectWet = () => { scene.traverse((o) => { if (!o.isMesh || o === SPL || o === DROPS) return; for (let q = o; q; q = q.parent) if (skip.includes(q)) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
    ms.forEach((m) => { if (!m || seen.has(m) || !m.isMeshStandardMaterial || m.transparent || m === rcM) return; seen.add(m); wetList.push({ m, r: m.roughness, c: m.color.clone(), cc: m.clearcoat ?? null, ccr: m.clearcoatRoughness ?? null }); }); }); };
  function wetUpdate(k) { for (const w of wetList) { const m = w.m; m.roughness = w.r * (1 - 0.55 * k * (w.r > 0.3 ? 1 : 0.3)); m.color.copy(w.c).multiplyScalar(1 - 0.2 * k); if (w.cc !== null && m.isMeshPhysicalMaterial) { m.clearcoat = Math.max(w.cc, 0.55 * k); m.clearcoatRoughness = lerp(w.ccr, 0.12, k); } } }

  /* ---------- puddles (conform to the ground, grow with k) + ripples ---------- */
  const pudM = new THREE.MeshPhysicalMaterial({ color: "#7d93a8", roughness: 0.03, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.88, envMapIntensity: 1.8, polygonOffset: true, polygonOffsetFactor: -2 });
  const puddles = []; const NR = 160; const ripM = new THREE.MeshBasicMaterial({ color: "#eef6ff", transparent: true, opacity: 0.5, depthWrite: false });
  const RIP = new THREE.InstancedMesh(new THREE.TorusGeometry(1, 0.06, 3, 20), ripM, NR); RIP.frustumCulled = false; scene.add(RIP);
  W.puddle = (x, z, r, seed = 1, surf = null) => { const s = new THREE.Shape(); const N = 28; for (let i = 0; i <= N; i++) { const a = (i / N) * PI * 2; const rr = r * (0.78 + 0.22 * Math.sin(a * 3 + seed) + 0.12 * Math.sin(a * 5 + seed * 2.3)); const px = Math.cos(a) * rr, pz = Math.sin(a) * rr * 0.8; if (i === 0) s.moveTo(px, pz); else s.lineTo(px, pz); }
    const g = new THREE.ShapeGeometry(s, 4); g.rotateX(PI / 2); const P = g.attributes.position; const gy = (xx, zz) => (surf ? surf(xx, zz) : groundH(xx, zz));
    const y0 = gy(x, z); for (let i = 0; i < P.count; i++) P.setY(i, gy(x + P.getX(i), z + P.getZ(i)) - y0 + 0.014); g.computeVertexNormals(); for (let i = 0; i < P.count; i++) g.attributes.normal.setXYZ(i, 0, 1, 0);
    const m = new THREE.Mesh(g, pudM); m.position.set(x, y0, z); m.receiveShadow = true; m.renderOrder = 1; scene.add(m); const p = { m, x, z, r, y0, k: 0 }; puddles.push(p); return p; };
  function puddleUpdate(t, k, rk) { let n = 0; for (const p of puddles) { const kk = p.kOwn !== undefined ? p.kOwn : k; p.m.visible = kk > 0.01; p.m.scale.set(Math.max(0.01, kk), 1, Math.max(0.01, kk));
      if (p.m.visible && rk > 0.02) for (let j = 0; j < 4 && n < NR; j++) { const per = 0.7 + 0.3 * hash(j + p.x); const ph = t / per + hash(j * 3.3 + p.z); const cyc = Math.floor(ph), u = ph - cyc; const a = hash(cyc * 1.7 + j) * PI * 2, rr = p.r * kk * 0.6 * Math.sqrt(hash(cyc * 2.9 + j * 5));
        const s = 0.02 + 0.16 * u; P3.set(p.x + Math.cos(a) * rr, p.y0 + 0.02, p.z + Math.sin(a) * rr * 0.8); S3.set(s, s, s * 0.3); M4.compose(P3, QQ, S3); RIP.setMatrixAt(n++, M4); } }
    for (let i = n; i < NR; i++) { M4.makeScale(0, 0, 0); RIP.setMatrixAt(i, M4); } RIP.instanceMatrix.needsUpdate = true; ripM.opacity = 0.5 * clamp(rk * 1.5); RIP.visible = rk > 0.02; }

  /* ---------- water streams: drops falling from a line (eave) or a point (spout), drops sliding along a path (gutter) ---------- */
  const NW = 900; const wM = new THREE.MeshPhysicalMaterial({ color: "#cfe6ff", roughness: 0.05, transmission: 0, transparent: true, opacity: 0.75, clearcoat: 1, envMapIntensity: 2 });
  const WD = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), wM, NW); WD.frustumCulled = false; scene.add(WD);
  const streams = []; W.stream = (o) => { streams.push(o); return o; }; // o: { kind:"line"|"point"|"path", a, b, bottom(x,z), k(t), rate, path:[V...] }
  function streamUpdate(t) { let n = 0; for (const s of streams) { const k = s.k(t); if (k <= 0.01) continue; const cnt = Math.floor((s.count || 60) * k);
      for (let i = 0; i < cnt && n < NW; i++) { const per = s.per || 0.5; const ph = t / per + hash(i * 1.37 + (s.seed || 0)); const u = ph - Math.floor(ph); let p, sc = s.size || 0.018, st = 1.8;
        if (s.kind === "path") { const L = s.path.length - 1; const f = u * L; const j = Math.min(L - 1, Math.floor(f)); p = s.path[j].clone().lerp(s.path[j + 1], f - j); p.x += (hash(i * 3) - 0.5) * 0.03; p.z += (hash(i * 5) - 0.5) * 0.03; st = 2.6; }
        else { const top = s.kind === "line" ? s.a.clone().lerp(s.b, hash(i * 2.71 + Math.floor(ph) * 0.37)) : s.a.clone().add(V((hash(i * 3) - 0.5) * (s.spread || 0.03), 0, (hash(i * 7) - 0.5) * (s.spread || 0.03)));
          const bot = s.bottom(top.x, top.z); const H = top.y - bot; const y = top.y - (u * u * 1.0 + u * 0.4) / 1.4 * H; p = V(top.x, Math.max(bot, y), top.z); st = (s.stretch || 4) * (0.6 + 0.8 * u); if (y < bot) { sc *= 1.3; st = 0.6; } }
        P3.copy(p); S3.set(sc, sc * st, sc); M4.compose(P3, Q0, S3); WD.setMatrixAt(n++, M4); } }
    for (let i = n; i < NW; i++) { M4.makeScale(0, 0, 0); WD.setMatrixAt(i, M4); } WD.instanceMatrix.needsUpdate = true; WD.visible = n > 0; }

  /* ---------- rainbow ---------- */
  const RBW = new THREE.Group(); { const cols = ["#ff4a4a", "#ff9a3a", "#ffe24a", "#5ad05a", "#4aa8ff", "#6a5aff", "#b05aff"]; cols.forEach((c, i) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide });
    const o = new THREE.Mesh(new THREE.TorusGeometry(30 - i * 0.9, 0.48, 6, 96, PI), m); RBW.add(o); }); } RBW.visible = false; scene.add(RBW);
  W.rainbow = RBW;

  W.update = (t, s, cam, center) => { const rain = s.rain || 0, wet = s.wet ?? rain, sky = s.sky ?? rain, rb = s.rainbow || 0;
    rainUpdate(t, rain, cam); splashUpdate(t, rain, center || cam.position); skyUpdate(sky, s.clouds ?? sky); wetUpdate(wet); puddleUpdate(t, s.puddles ?? wet, rain); streamUpdate(t);
    RBW.visible = rb > 0.01; RBW.children.forEach((o) => (o.material.opacity = 0.42 * rb)); };
  return W;
}
