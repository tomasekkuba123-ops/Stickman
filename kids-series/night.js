/* HappyHop night kit (EP6 upgrade, reusable): sunset -> night sky (gradient domes, twinkling stars, moon with halo),
   moonlight + soft camera fill so faces stay readable, glowing paper lanterns (emissive + halo sprite + warm point light),
   fireflies, glowing windows. Pure function of time: call N.update(t, { dusk, night }, camera, look) once per frame.
   Lights are all created up front (fixed count), so three.js never recompiles shaders mid-render. */
export function makeNight(THREE, scene, WV, renderer, opt = {}) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI;
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
  const N = {};
  const cvs = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const glowT = cvs(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.18, "rgba(255,255,255,0.75)"); r.addColorStop(0.45, "rgba(255,255,255,0.22)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  N.glowT = glowT;

  /* ---------- sky: two gradient domes over the day sky (dusk, night) ---------- */
  const grad = (stops) => cvs(4, 256, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => r.addColorStop(o, c)); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const duskT = grad([[0, "#2a3a7a"], [0.3, "#5a5aa0"], [0.43, "#c87aa0"], [0.49, "#ffa070"], [0.52, "#ffc888"], [1, "#e0a080"]]);
  const nightT = grad([[0, "#060a26"], [0.28, "#0e1846"], [0.45, "#22306e"], [0.5, "#3a3e80"], [0.53, "#2a2c5a"], [1, "#141830"]]);
  const dome = (t, r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false, transparent: true, opacity: 0 })); m.renderOrder = -2; m.frustumCulled = false; scene.add(m); return m; };
  const DUSK = dome(duskT, 592), NIGHT = dome(nightT, 588);
  /* stars: two twinkle groups on the upper dome */
  const starT = cvs(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(255,255,255,0.6)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
  const STARS = [0, 1].map((s) => { const n = 700, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = hash(i * 3.1 + s * 99) * PI * 2, e = Math.asin(0.06 + 0.94 * Math.pow(hash(i * 7.7 + s * 41), 0.8)); const R = 540; pos[i * 3] = Math.cos(a) * Math.cos(e) * R; pos[i * 3 + 1] = Math.sin(e) * R; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * R;
      const w = hash(i * 1.3 + s); const c = w > 0.85 ? [1, 0.86, 0.7] : w < 0.15 ? [0.75, 0.85, 1] : [1, 1, 1]; const b = 0.5 + 0.5 * hash(i * 5.9 + s); col.set(c.map((x) => x * b), i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({ size: 3.2 + s * 1.4, map: starT, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: false, sizeAttenuation: false, blending: THREE.AdditiveBlending });
    const P = new THREE.Points(g, m); P.renderOrder = -1; P.frustumCulled = false; scene.add(P); return P; });
  /* moon: a cratered disc + a big soft halo, both sprites far away */
  const moonT = cvs(256, 256, (g) => { g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(210,200,170,${0.25 + 0.25 * hash(i)})`; g.beginPath(); g.arc(50 + 160 * hash(i * 2.3), 50 + 160 * hash(i * 4.1), 8 + 20 * hash(i * 6.7), 0, 7); g.fill(); }
    const r = g.createRadialGradient(100, 100, 20, 128, 128, 122); r.addColorStop(0, "rgba(255,255,255,0.0)"); r.addColorStop(1, "rgba(200,190,160,0.35)"); g.fillStyle = r; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); });
  const MOON = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonT, transparent: true, opacity: 0, fog: false, depthWrite: false })); MOON.scale.setScalar(opt.moonSize || 26); MOON.renderOrder = -1; scene.add(MOON);
  const HALO = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: "#9fb0ff", transparent: true, opacity: 0, fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); HALO.scale.setScalar((opt.moonSize || 26) * 4.5); HALO.renderOrder = -1; scene.add(HALO);
  const moonDir = (opt.moonDir || V(0.5, 0.42, -0.75)).clone().normalize();

  /* ---------- light rig ---------- */
  let cloudMat = null; if (WV.clouds) for (const c of WV.clouds) c.traverse((o) => { if (!cloudMat && o.isMesh && o.material && o.material.emissive) cloudMat = o.material; });
  const base = { hemiI: WV.hemi.intensity, hemiC: WV.hemi.color.clone(), hemiG: WV.hemi.groundColor.clone(), sunI: WV.sun.intensity, sunC: WV.sun.color.clone(), fogC: scene.fog.color.clone(), fogN: scene.fog.near, fogF: scene.fog.far, envI: scene.environmentIntensity ?? 1, exp: renderer.toneMappingExposure,
    cloudC: cloudMat ? cloudMat.color.clone() : null, cloudE: cloudMat ? cloudMat.emissive.clone() : null };
  const C = (c) => new THREE.Color(c);
  const DU = { hemi: C("#ffc8a0"), hemiG: C("#806050"), sun: C("#ff9a50"), fog: C("#e8a888"), cloud: C("#ffb090"), cloudE: C("#a05070") };
  const NI = { hemi: C("#6a7ad0"), hemiG: C("#2a3050"), sun: C("#a8bcff"), fog: C("#1a2452"), cloud: C("#2a3260"), cloudE: C("#101838") };
  /* soft fill from behind the camera: keeps faces readable at night (kids' TV look, not horror) */
  const FILL = new THREE.DirectionalLight("#c8d4ff", 0); FILL.castShadow = false; scene.add(FILL); scene.add(FILL.target);
  N.fill = FILL;

  /* ---------- lanterns ---------- */
  const lanterns = [];
  N.lantern = (color = "#ffb050", o = {}) => { const G = new THREE.Group(); const r = o.r || 0.11;
    const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(new THREE.Vector2(r * (0.55 + 0.45 * Math.sin(u * PI)), (u - 0.5) * r * 2.2)); }
    const paper = new THREE.MeshStandardMaterial({ color, roughness: 0.6, emissive: new THREE.Color(color), emissiveIntensity: 0.05, side: THREE.DoubleSide });
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), paper); G.add(body);
    const ribM = new THREE.MeshStandardMaterial({ color: "#4a3020", roughness: 0.7 }); for (let i = 1; i < 4; i++) { const u = i / 4; const rr = r * (0.55 + 0.45 * Math.sin(u * PI)) + 0.003; const rib = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.005, 6, 28), ribM); rib.rotation.x = PI / 2; rib.position.y = (u - 0.5) * r * 2.2; G.add(rib); }
    for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.58, r * 0.58, r * 0.22, 18), ribM); cap.position.y = s * r * 1.12; G.add(cap); }
    const hook = new THREE.Mesh(new THREE.TorusGeometry(r * 0.25, 0.006, 6, 14), ribM); hook.position.y = r * 1.35; G.add(hook);
    const tas = new THREE.Mesh(new THREE.ConeGeometry(r * 0.18, r * 0.6, 8), new THREE.MeshStandardMaterial({ color, roughness: 0.8 })); tas.position.y = -r * 1.5; tas.rotation.x = PI; G.add(tas);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: new THREE.Color(color).lerp(C("#ffffff"), 0.35), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); glow.scale.setScalar(r * 9); glow.renderOrder = 6; G.add(glow);
    let light = null; if (o.light !== false) { light = new THREE.PointLight(new THREE.Color(color).lerp(C("#ffe0b0"), 0.5), 0, o.dist || 3.6, 1.6); light.castShadow = false; G.add(light); }
    const L = { G, body, paper, glow, light, r, k: 0, flick: hash(lanterns.length * 3.7) * 10, pow: o.power || 1 }; G.userData.L = L; lanterns.push(L); return L; };
  N.setLantern = (L, k, t = 0) => { L.k = k; const f = 1 + 0.06 * Math.sin(t * 9 + L.flick) + 0.04 * Math.sin(t * 23 + L.flick * 2); const kk = k * f;
    L.paper.emissiveIntensity = 0.05 + 2.4 * kk; L.glow.material.opacity = 0.85 * clamp(kk); L.glow.scale.setScalar(L.r * (6 + 4 * kk)); if (L.light) L.light.intensity = 2.2 * kk * L.pow; };

  /* ---------- fireflies (glow points that drift + blink) ---------- */
  N.fireflies = (n, center, radius, hgt = [0.2, 1.4], seed = 0) => { const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({ size: 0.16, map: glowT, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); const P = new THREE.Points(g, m); P.frustumCulled = false; P.renderOrder = 7; scene.add(P);
    const F = { P, n, center: center.clone(), radius, hgt, seed, k: 0 };
    F.update = (t, k, gy = () => 0) => { P.visible = k > 0.01; if (!P.visible) return; for (let i = 0; i < n; i++) { const h = (q) => hash(i * q + seed * 13.1); const a = h(1.7) * PI * 2 + t * (0.08 + 0.1 * h(2.3)) * (h(9.1) > 0.5 ? 1 : -1), rr = radius * Math.sqrt(h(3.9));
      const x = F.center.x + Math.cos(a) * rr + 0.25 * Math.sin(t * 0.7 + i), z = F.center.z + Math.sin(a) * rr + 0.25 * Math.cos(t * 0.6 + i * 1.3); const y = gy(x, z) + lerp(hgt[0], hgt[1], h(5.3)) + 0.15 * Math.sin(t * (0.9 + h(6.1)) + i);
      pos.set([x, y, z], i * 3); const on = clamp(i / n < k ? 1 : 0) * Math.pow(0.5 + 0.5 * Math.sin(t * (1.5 + 2 * h(7.7)) + h(8.3) * 20), 2.5); col.set([1.0 * on, 0.95 * on, 0.45 * on], i * 3); }
      g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; };
    return F; };

  /* ---------- glowing windows: pass the glass material(s) of a house ---------- */
  const wins = []; N.windows = (m, color = "#ffc070") => { if (!m) return; const b = { m, c: m.color.clone(), o: m.opacity, e: m.emissive ? m.emissive.clone() : null, ei: m.emissiveIntensity, glow: C(color) }; wins.push(b); };
  N.setWindows = (k) => wins.forEach((b) => { b.m.color.copy(b.c).lerp(b.glow, k); b.m.opacity = lerp(b.o, 0.95, k); if (b.m.emissive) { b.m.emissive.copy(b.glow); b.m.emissiveIntensity = 1.6 * k; } });

  /* ---------- the per-frame update ---------- */
  N.update = (t, s, cam, look) => { const du = clamp(s.dusk ?? 0), ni = clamp(s.night ?? 0); const d = du * (1 - ni);
    const sky = WV.sky; if (sky) { sky.material.color.setRGB(1, 1, 1).lerp(C("#ffb090"), d).lerp(C("#101838"), ni); DUSK.position.copy(sky.position); NIGHT.position.copy(sky.position); }
    DUSK.visible = d > 0.005; DUSK.material.opacity = d; NIGHT.visible = ni > 0.005; NIGHT.material.opacity = ni;
    const sp = sky ? sky.position : cam.position; const st = clamp((ni - 0.45) / 0.55);
    STARS.forEach((P, i) => { P.position.copy(sp); P.visible = st > 0.01; P.material.opacity = st * (0.75 + 0.25 * Math.sin(t * (1.3 + i * 0.9) + i * 2)); });
    const mp = sp.clone().addScaledVector(moonDir, 520); MOON.position.copy(mp); HALO.position.copy(mp); const mk = clamp((ni - 0.3) / 0.6); MOON.visible = HALO.visible = mk > 0.01; MOON.material.opacity = mk; HALO.material.opacity = 0.55 * mk;
    WV.hemi.color.copy(base.hemiC).lerp(DU.hemi, d * 0.7).lerp(NI.hemi, ni); WV.hemi.groundColor.copy(base.hemiG).lerp(DU.hemiG, d * 0.5).lerp(NI.hemiG, ni);
    WV.hemi.intensity = base.hemiI * lerp(lerp(1, 0.8, d), opt.nightHemi ?? 0.55, ni);
    WV.sun.color.copy(base.sunC).lerp(DU.sun, d).lerp(NI.sun, ni); WV.sun.intensity = base.sunI * lerp(lerp(1, 0.75, d), opt.nightSun ?? 0.22, ni);
    scene.fog.color.copy(base.fogC).lerp(DU.fog, d).lerp(NI.fog, ni); scene.fog.near = lerp(base.fogN, 14, ni); scene.fog.far = lerp(base.fogF, 140, ni);
    scene.environmentIntensity = base.envI * lerp(lerp(1, 0.85, d), opt.nightEnv ?? 0.35, ni); renderer.toneMappingExposure = base.exp * lerp(1, opt.nightExp ?? 1.12, ni);
    if (cloudMat) { const m = cloudMat; m.color.copy(base.cloudC).lerp(DU.cloud, d).lerp(NI.cloud, ni); m.emissive.copy(base.cloudE).lerp(DU.cloudE, d).lerp(NI.cloudE, ni); }
    FILL.intensity = (opt.fill ?? 0.9) * ni; if (cam) { const lk = look || cam.position.clone().add(cam.getWorldDirection(V())); FILL.position.copy(cam.position).add(V(0, 1.2, 0)); FILL.target.position.copy(lk); FILL.target.updateMatrixWorld(); }
  };
  N.MOON = MOON; N.HALO = HALO; N.moonDir = moonDir;
  return N;
}
