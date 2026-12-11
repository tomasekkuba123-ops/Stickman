/* ================= env kit (EP10 upgrade): reusable underground tunnel ================= */
// makeTunnel({len, r, beams}) -> {group, lanterns:[{pos, light}], update(ts, focus)}; tunnel runs from z=0 to z=-len (local), floor at y=0
function makeTunnel(o = {}) {
  const len = o.len || 30, R = o.r || 1.9, G = new THREE.Group();
  const dirt = canvasTex(512, 512, (g, w) => { g.fillStyle = "#5a3e2a"; g.fillRect(0, 0, w, w); for (let i = 0; i < 5000; i++) { const c = 40 + Math.random() * 60; g.fillStyle = `rgba(${c + 40},${c + 15},${c - 10},${0.25 + Math.random() * 0.4})`; const s = 1 + Math.random() * 5; g.fillRect(Math.random() * w, Math.random() * w, s, s); } for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(150,140,130,${0.3 + Math.random() * 0.4})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * w, 4 + Math.random() * 10, 3 + Math.random() * 7, Math.random() * 3, 0, PI * 2); g.fill(); } });
  dirt.wrapS = dirt.wrapT = THREE.RepeatWrapping; dirt.repeat.set(len / 3, 3);
  const segs = Math.round(len * 4), rad = 32, geo = new THREE.CylinderGeometry(R, R, len, rad, segs, true); geo.rotateX(PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(y, x); const n = 1 + 0.08 * noise1(a * 3 + z * 0.7) + 0.05 * noise1(a * 9 - z * 2.3) + 0.03 * noise1(z * 5 + a * 17); let nx = x * n, ny = y * n; if (ny < -R * 0.55) ny = -R * 0.55 + (ny + R * 0.55) * 0.15; p.setXYZ(i, nx, ny + R * 0.55, z - len / 2); }
  geo.computeVertexNormals();
  const tube = mesh(geo, mat("#ffffff", { map: dirt, roughness: 1, side: THREE.BackSide }), false); tube.receiveShadow = true; G.add(tube);
  const floor = mesh(new THREE.PlaneGeometry(R * 1.7, len), mat("#ffffff", { map: dirt, roughness: 1 }), false); floor.rotation.x = -PI / 2; floor.position.set(0, 0.02, -len / 2); G.add(floor);
  // end cap (the dig face)
  const cap = mesh(new THREE.CircleGeometry(R * 1.1, 24), mat("#ffffff", { map: dirt, roughness: 1 }), false); cap.position.set(0, R * 0.55, -len); G.add(cap);
  // wooden support frames + lanterns
  const wood = mat("#7a5232", { roughness: 0.85 }), lanterns = [];
  const every = o.beams || 3.2;
  for (let z = -1.5; z > -len + 1; z -= every) {
    for (const s of [-1, 1]) { const post = mesh(new THREE.BoxGeometry(0.16, R * 1.25, 0.16), wood); post.position.set(s * R * 0.78, R * 0.62, z); post.rotation.z = -s * 0.06; G.add(post); }
    const beam = mesh(new THREE.BoxGeometry(R * 1.8, 0.18, 0.18), wood); beam.position.set(0, R * 1.25, z); G.add(beam);
    const lan = new THREE.Group(); lan.position.set(R * 0.45, R * 1.12, z + 0.15); G.add(lan);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 10), new THREE.MeshBasicMaterial({ color: "#ffc070", toneMapped: false })); lan.add(glass);
    const capT = mesh(new THREE.ConeGeometry(0.1, 0.08, 10), mat("#2a2620")); capT.position.y = 0.12; lan.add(capT);
    lanterns.push({ obj: lan, glass, z });
  }
  // a few rocks + planks on the floor
  for (let i = 0; i < Math.floor(len / 2); i++) { const r = mesh(new THREE.DodecahedronGeometry(0.08 + hash(i * 3.3) * 0.12, 0), mat("#6a5a4a", { roughness: 1 })); r.position.set((hash(i) - 0.5) * R * 1.4, 0.06, -hash(i * 7.1) * len); G.add(r); }
  // 3 moving lights: put them at the lanterns nearest to the focus point
  const lights = [0, 1, 2].map(() => { const l = new THREE.PointLight("#ffb060", 0, 7, 1.4); scene.add(l); return l; });
  function update(ts, focus, on = true) {
    const lz = focus ? focus.z - G.position.z : 0;
    const near = lanterns.slice().sort((a, b) => Math.abs(a.z - lz) - Math.abs(b.z - lz)).slice(0, 3);
    lights.forEach((l, i) => { const L = near[i]; if (!on || !L) { l.intensity = 0; return; } L.obj.updateMatrixWorld(true); L.obj.getWorldPosition(l.position); l.position.y -= 0.15; l.intensity = 7 * (0.85 + 0.15 * noise1(ts * 7 + i * 13)); });
    lanterns.forEach((L, i) => L.obj.rotation.z = 0.08 * S(ts * 1.3 + i));
  }
  return { group: G, lanterns, update, R, len };
}

/* ================= snow kit (EP13 upgrade): falling snow, snowy ground, snowy pines, snowmen ================= */
// makeSnow({count, w, h}) -> {points, update(ts, center)}: deterministic flakes in a w x h x w box that follows `center`
function makeSnow(o = {}) {
  const N = o.count || 5000, Wd = o.w || 18, H = o.h || 9;
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 3); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const tex = canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.45, "rgba(255,255,255,0.8)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const m = new THREE.PointsMaterial({ size: o.size || 0.07, map: tex, transparent: true, depthWrite: false, opacity: o.opacity ?? 0.95, color: o.color || "#ffffff" });
  const points = new THREE.Points(geo, m); points.frustumCulled = false; scene.add(points);
  const fall = o.fall || 0.9;
  function update(ts, c) {
    for (let i = 0; i < N; i++) {
      const sp = fall * (0.6 + 0.8 * hash(i * 1.7)), ph = hash(i * 2.9) * 6.28;
      const x = (hash(i) - 0.5) * Wd + 0.35 * S(ts * (0.6 + hash(i * 4.1)) + ph), z = (hash(i * 3.3) - 0.5) * Wd + 0.3 * C(ts * 0.7 + ph);
      const y = H - ((hash(i * 5.7) * H + ts * sp) % H);
      pos[i * 3] = c.x + x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = c.z + z;
    }
    geo.attributes.position.needsUpdate = true;
  }
  return { points, update };
}
// snow ground: gently rolling white plane with sparkle-free soft material
function makeSnowGround(size = 80, seg_ = 120) {
  const geo = new THREE.PlaneGeometry(size, size, seg_, seg_); geo.rotateX(-PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const r = Math.hypot(x, z); p.setY(i, (0.12 * noise1(x * 0.35 + 3.1) * noise1(z * 0.31 + 7.7) + 0.05 * noise1(x * 1.7 + z * 1.3)) * Math.min(1, r / 6)); }
  geo.computeVertexNormals();
  const tex = canvasTex(256, 256, (g, w) => { g.fillStyle = "#eef4ff"; g.fillRect(0, 0, w, w); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${170 + hash(i) * 60},${190 + hash(i) * 50},255,${0.08 + 0.12 * hash(i * 3)})`; g.beginPath(); g.arc(hash(i * 5) * w, hash(i * 7) * w, 1 + 3 * hash(i * 9), 0, PI * 2); g.fill(); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(size / 4, size / 4);
  const g = mesh(geo, mat("#ffffff", { map: tex, roughness: 0.92 }), false); g.receiveShadow = true; return g;
}
// snowy pine: stacked cones with white caps
function makeSnowPine(h = 4) {
  const G = new THREE.Group(), green = mat("#1e4a3a", { roughness: 0.85 }), snowM = mat("#f4f8ff", { roughness: 0.9 });
  const trunk = mesh(new THREE.CylinderGeometry(0.12, 0.16, h * 0.25, 8), mat("#4a3020", { roughness: 0.9 })); trunk.position.y = h * 0.12; G.add(trunk);
  for (let i = 0; i < 4; i++) { const r = h * (0.36 - i * 0.07), y = h * (0.28 + i * 0.18); const c = mesh(new THREE.ConeGeometry(r, h * 0.34, 10), green); c.position.y = y + h * 0.17; G.add(c); const s = mesh(new THREE.ConeGeometry(r * 0.72, h * 0.16, 10), snowM); s.position.y = y + h * 0.27; G.add(s); }
  return G;
}
// snowman: 3 balls, coal eyes + buttons, stick arms, nose ("carrot" | "banana"), optional hat; returns {group, parts}
function makeSnowman(o = {}) {
  const G = new THREE.Group(), snowM = o.snowM || mat("#f6f9ff", { roughness: 0.9 }), coal = mat("#141418", { roughness: 0.6 });
  const s = o.scale || 1, rs = [0.5 * s, 0.36 * s, 0.26 * s]; let y = 0; const balls = [];
  rs.forEach((r, i) => { const b = mesh(new THREE.SphereGeometry(r, 24, 18), snowM); y += i ? r * 1.65 : r * 0.9; b.position.y = y; G.add(b); balls.push(b); y += i ? 0 : 0; if (i < 2) y += r * 0.3; });
  const head = balls[2], hy = head.position.y, hr = rs[2];
  for (const sx of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.03 * s, 8, 6), coal); e.position.set(sx * hr * 0.35, hy + hr * 0.25, hr * 0.9); G.add(e); }
  for (let i = 0; i < 5; i++) { const a = -0.5 + (i / 4); const m_ = mesh(new THREE.SphereGeometry(0.02 * s, 6, 4), coal); m_.position.set(Math.sin(a) * hr * 0.55, hy - hr * 0.35 - 0.05 * s * Math.cos(a * 2), hr * 0.85); G.add(m_); }
  const by = balls[1].position.y; for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(0.035 * s, 8, 6), coal); b.position.set(0, by + rs[1] * (0.5 - i * 0.45), rs[1] * 0.97); G.add(b); }
  let nose;
  if (o.nose === "banana") { nose = new THREE.Group(); const segs = 6; for (let i = 0; i < segs; i++) { const u = i / (segs - 1); const sp = mesh(new THREE.SphereGeometry(0.045 * s * (1 - 0.5 * Math.abs(u - 0.4)), 10, 8), mat("#ffd21a", { roughness: 0.5 })); sp.position.set(0.05 * s * Math.sin(u * 2.2), 0.06 * s * u * u, 0.05 * s * i); nose.add(sp); } const tip = mesh(new THREE.SphereGeometry(0.02 * s, 6, 4), mat("#5a3a10")); tip.position.set(0.05 * s * Math.sin(2.2), 0.06 * s, 0.05 * s * segs); nose.add(tip); }
  else { nose = mesh(new THREE.ConeGeometry(0.04 * s, 0.22 * s, 10), mat("#ff7a1a", { roughness: 0.6 })); nose.rotation.x = PI / 2; nose.position.z = 0.1 * s; }
  const ng = new THREE.Group(); ng.add(nose); if (o.nose === "banana") nose.scale.setScalar(o.noseScale || 2.0); ng.position.set(0, hy, hr * 0.92); G.add(ng);
  const stick = mat("#5a3a20", { roughness: 0.9 });
  for (const sx of [-1, 1]) { const a = mesh(new THREE.CylinderGeometry(0.015 * s, 0.02 * s, 0.6 * s, 6), stick); a.position.set(sx * (rs[1] + 0.22 * s), by + 0.12 * s, 0); a.rotation.z = sx * (1.0 + 0.25 * hash(sx + 3)); G.add(a); }
  if (o.hat) { const hm = mat("#1a1420", { roughness: 0.5 }); const brim = mesh(new THREE.CylinderGeometry(hr * 0.9, hr * 0.9, 0.03 * s, 20), hm); brim.position.y = hy + hr * 0.85; G.add(brim); const top = mesh(new THREE.CylinderGeometry(hr * 0.6, hr * 0.6, hr * 0.8, 20), hm); top.position.y = hy + hr * 1.25; G.add(top); }
  if (o.scarf) { const sc = mesh(new THREE.TorusGeometry(hr * 0.85, 0.05 * s, 8, 20), mat(o.scarf, { roughness: 0.8 })); sc.rotation.x = PI / 2; sc.position.y = hy - hr * 0.75; G.add(sc); }
  return { group: G, balls, nose: ng, height: hy + hr };
}

/* ================= underwater kit (EP16 upgrade): caustics, god rays, bubbles, drifting specks, seaweed, sand ================= */
// makeUnderwater({size, center}) -> {group, update(ts, camPos), causticLight, bubbleAt(list)}
function makeUnderwater(o = {}) {
  const G = new THREE.Group(), size = o.size || 60;
  // sand floor with ripples
  const sg = new THREE.PlaneGeometry(size, size, 160, 160); sg.rotateX(-PI / 2);
  const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.05 * S(x * 2.2 + 0.6 * S(z * 0.7)) + 0.25 * noise1(x * 0.15 + 2.3) * noise1(z * 0.13 + 5.1)); }
  sg.computeVertexNormals();
  const sandT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#d8c08a"; g.fillRect(0, 0, w, w); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${140 + hash(i) * 80},${120 + hash(i) * 70},${80 + hash(i) * 40},0.35)`; g.fillRect(hash(i * 3) * w, hash(i * 5) * w, 2, 2); } }); sandT.wrapS = sandT.wrapT = THREE.RepeatWrapping; sandT.repeat.set(size / 3, size / 3);
  const sand = mesh(sg, mat("#ffffff", { map: sandT, roughness: 0.95 }), false); sand.receiveShadow = true; G.add(sand);
  // caustics: a spotlight from above whose map is an animated caustic pattern (several pre-drawn frames)
  const CF = [];
  for (let f = 0; f < 8; f++) { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineCap = "round";
    for (let i = 0; i < 60; i++) { const cx = hash(i * 3.1) * 256, cy = hash(i * 7.3) * 256, r = 18 + 26 * hash(i * 1.7), ph = (f / 8) * PI * 2 + hash(i) * 6; g.lineWidth = 2 + 3 * hash(i * 9); g.beginPath(); for (let a = 0; a <= 24; a++) { const t = (a / 24) * PI * 2, rr = r * (1 + 0.25 * S(t * 3 + ph) + 0.15 * S(t * 5 - ph)); const x = cx + C(t) * rr, y = cy + S(t) * rr; a ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; CF.push(tx); }
  const causticLight = new THREE.SpotLight("#bff4ff", 0, 40, 0.9, 0.6, 1.0); causticLight.map = CF[0]; causticLight.castShadow = false; scene.add(causticLight, causticLight.target);
  // god rays: additive cones from above
  const rayM = new THREE.MeshBasicMaterial({ color: "#a8e8ff", transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const rays = []; for (let i = 0; i < 7; i++) { const r = mesh(new THREE.CylinderGeometry(0.2, 1.4 + hash(i) * 1.2, 16, 16, 1, true), rayM, false); r.castShadow = false; r.position.set((hash(i * 3) - 0.5) * 18, 8, (hash(i * 5) - 0.5) * 14 - 3); r.rotation.z = (hash(i * 7) - 0.5) * 0.35; G.add(r); rays.push(r); }
  // seaweed: segmented swaying strips
  const weeds = [], wm = mat("#2a8a4a", { roughness: 0.6, side: THREE.DoubleSide });
  for (let i = 0; i < (o.weeds || 36); i++) { const h = 1.2 + 2.2 * hash(i * 4.4), geo = new THREE.PlaneGeometry(0.22, h, 1, 10); geo.translate(0, h / 2, 0); const w_ = mesh(geo, wm, false); const a = hash(i * 2.2) * PI * 2, rr = 3 + 12 * hash(i * 6.1); w_.position.set(C(a) * rr, 0, S(a) * rr - 2); w_.rotation.y = hash(i) * PI; w_.userData.base = geo.attributes.position.array.slice(); w_.userData.ph = hash(i * 8) * 6; G.add(w_); weeds.push(w_); }
  // rocks
  for (let i = 0; i < 18; i++) { const r = mesh(new THREE.DodecahedronGeometry(0.3 + 0.9 * hash(i * 3.3), 1), mat("#6a6a7a", { roughness: 0.9 })); const a = hash(i * 9.1) * PI * 2, rr = 5 + 14 * hash(i * 2.9); r.position.set(C(a) * rr, 0.1, S(a) * rr - 3); r.scale.y = 0.6; G.add(r); }
  // specks (marine snow) + bubbles (instanced)
  const NSP = 1500, spG = new THREE.BufferGeometry(), spP = new Float32Array(NSP * 3); spG.setAttribute("position", new THREE.BufferAttribute(spP, 3));
  const specks = new THREE.Points(spG, new THREE.PointsMaterial({ size: 0.02, color: "#e8fbff", transparent: true, opacity: 0.4, depthWrite: false })); specks.frustumCulled = false; scene.add(specks);
  const NB = 160, bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: "#e8ffff", roughness: 0.05, transparent: true, opacity: 0.45, clearcoat: 1 }), NB); bubbles.frustumCulled = false; scene.add(bubbles);
  const dmy = new THREE.Object3D();
  function update(ts, cam, sources = []) {
    causticLight.map = CF[Math.floor(ts * 8) % 8];
    rays.forEach((r, i) => (r.material.opacity = 0.05 + 0.025 * S(ts * 0.7 + i)));
    weeds.forEach((w_) => { const a = w_.geometry.attributes.position, b = w_.userData.base; for (let i = 0; i < a.count; i++) { const y = b[i * 3 + 1]; a.array[i * 3] = b[i * 3] + 0.18 * y * y * 0.12 * S(ts * 1.4 + w_.userData.ph + y * 0.8); a.array[i * 3 + 2] = b[i * 3 + 2] + 0.1 * y * S(ts * 1.1 + w_.userData.ph); } a.needsUpdate = true; });
    for (let i = 0; i < NSP; i++) { spP[i * 3] = cam.x + ((hash(i) * 14 + 0.3 * S(ts * 0.3 + i)) % 14) - 7; spP[i * 3 + 1] = ((hash(i * 3.7) * 8 + ts * 0.08 * (0.5 + hash(i * 2))) % 8); spP[i * 3 + 2] = cam.z + ((hash(i * 5.3) * 14 + 0.3 * C(ts * 0.25 + i)) % 14) - 7; }
    spG.attributes.position.needsUpdate = true;
    // bubbles rise from the given sources ({p: Vector3, rate}) + a few ambient columns
    let k = 0; const src = sources.length ? sources : [{ p: V(G.position.x, 0.2, -2), rate: 1 }];
    for (let i = 0; i < NB; i++) { const s = src[i % src.length], ph = hash(i * 1.3) * 3, life = 2.6, u = ((ts + ph) % life) / life; const r = 0.03 + 0.05 * hash(i * 4.1); dmy.position.set(s.p.x + 0.15 * S(ts * 3 + i) + (hash(i * 2) - 0.5) * 0.2, s.p.y + u * 6, s.p.z + 0.15 * C(ts * 2.6 + i)); dmy.scale.setScalar(r * (0.6 + 0.6 * u)); dmy.updateMatrix(); bubbles.setMatrixAt(k++, dmy.matrix); }
    bubbles.instanceMatrix.needsUpdate = true;
  }
  return { group: G, update, causticLight, rays, weeds, specks, bubbles };
}

/* ================= desert kit (EP19 upgrade): dunes, sky dome with sun, cacti, tumbleweeds, blowing sand, heat-haze strip ================= */
// makeDesert({size, flatR}) -> {group, update(ts, cam), sky, sun, cacti, weeds, heightAt(x,z)}  (flatR: flat circle around the set's centre)
function makeDesert(o = {}) {
  const G = new THREE.Group(), size = o.size || 220, flatR = o.flatR || 10;
  const hAt = (x, z) => { const r = Math.hypot(x, z), k = ss(Math.min(1, Math.max(0, (r - flatR) / 18))); return k * (2.2 * S(x * 0.045 + 0.7 * S(z * 0.03)) * C(z * 0.05) + 1.4 * noise1(x * 0.07 + 3.1) * noise1(z * 0.06 + 1.7) + 0.02 * r) + 0.06 * S(x * 1.3 + z * 0.4); };
  const dg = new THREE.PlaneGeometry(size, size, 200, 200); dg.rotateX(-PI / 2);
  const p = dg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hAt(p.getX(i), p.getZ(i)));
  dg.computeVertexNormals();
  const st = canvasTex(256, 256, (g, w) => { g.fillStyle = "#e8b878"; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(170,110,60,0.35)"; g.lineWidth = 2; for (let y = 0; y < w; y += 9) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + 3 * S(x * 0.08 + y)); g.stroke(); } for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,230,180,${0.3 * hash(i)})`; g.fillRect(hash(i * 3) * w, hash(i * 5) * w, 2, 2); } });
  st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(size / 6, size / 6);
  const dunes = mesh(dg, mat("#ffffff", { map: st, roughness: 0.95 }), false); dunes.receiveShadow = true; G.add(dunes);
  // sky dome: vertical gradient + sun glow (follows the camera)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, map: canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2a6ad8"); gr.addColorStop(0.42, "#7ab8f0"); gr.addColorStop(0.5, "#ffd8a0"); gr.addColorStop(0.53, "#f0b070"); gr.addColorStop(1, "#c88850"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
  sky.renderOrder = -1; scene.add(sky);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(22, 40), new THREE.MeshBasicMaterial({ color: "#fff6d0", fog: false, toneMapped: false })); scene.add(sun);
  // cacti (saguaro: trunk + arms, rounded)
  const cm = mat("#3a8a3a", { roughness: 0.6 }), cacti = [];
  const cactus = (h) => { const c = new THREE.Group(); const t = mesh(new THREE.CapsuleGeometry(0.28, h, 6, 14), cm); t.position.y = h / 2 + 0.28; c.add(t); for (const s of [-1, 1]) { if (hash(h * 7 + s) < 0.25) continue; const ay = h * (0.35 + 0.3 * hash(h + s)); const a1 = mesh(new THREE.CapsuleGeometry(0.17, 0.5, 4, 10), cm); a1.rotation.z = s * PI / 2; a1.position.set(s * 0.5, ay, 0); c.add(a1); const a2 = mesh(new THREE.CapsuleGeometry(0.17, 0.7 + 0.4 * hash(h * s), 4, 10), cm); a2.position.set(s * 0.78, ay + 0.45, 0); c.add(a2); } return c; };
  for (let i = 0; i < (o.cacti || 22); i++) { const a = hash(i * 4.7) * PI * 2, r = flatR + 3 + 40 * hash(i * 2.3); const c = cactus(1.6 + 2.4 * hash(i * 1.9)); c.position.set(C(a) * r, hAt(C(a) * r, S(a) * r) - 0.1, S(a) * r); c.rotation.y = hash(i) * 6; G.add(c); cacti.push(c); }
  // tumbleweeds: wire balls rolling with the wind (+x)
  const wm = new THREE.MeshStandardMaterial({ color: "#a07840", roughness: 1, wireframe: true });
  const weeds = []; for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45 + 0.2 * hash(i), 1), wm); t.userData.ph = hash(i * 3) * 40; t.userData.z = (hash(i * 7) - 0.5) * 30; scene.add(t); weeds.push(t); }
  // blowing sand (points that stream along +x near the ground, around the camera)
  const NS = 900, sg = new THREE.BufferGeometry(), sp = new Float32Array(NS * 3); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const sand = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.03, color: "#f8e0b0", transparent: true, opacity: 0.55, depthWrite: false })); sand.frustumCulled = false; scene.add(sand);
  // heat haze: a shimmering additive strip along the horizon in front of the camera
  const haze = new THREE.Mesh(new THREE.PlaneGeometry(120, 3), new THREE.MeshBasicMaterial({ color: "#fff0d0", transparent: true, opacity: 0.12, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, toneMapped: false })); scene.add(haze);
  function update(ts, cam) {
    const ox = G.position.x, oz = G.position.z;
    sky.position.copy(cam); sun.position.set(cam.x - 120, cam.y + 150, cam.z - 300); sun.lookAt(cam);
    weeds.forEach((t, i) => { const L = 60, x = ((ts * 2.2 + t.userData.ph) % L) - L / 2; t.position.set(ox + x, hAt(x, t.userData.z) + 0.45 + 0.25 * Math.abs(S(ts * 3 + i)), oz + t.userData.z); t.rotation.set(0, 0, -ts * 4.5 - i); });
    for (let i = 0; i < NS; i++) { const x = ((hash(i) * 24 + ts * (3 + 2 * hash(i * 3))) % 24) - 12, z = hash(i * 5.3) * 20 - 10; sp[i * 3] = cam.x + x; sp[i * 3 + 2] = cam.z + z; sp[i * 3 + 1] = hAt(cam.x + x - ox, cam.z + z - oz) + 0.05 + 0.6 * hash(i * 7.7) + 0.1 * S(ts * 5 + i); }
    sg.attributes.position.needsUpdate = true;
    haze.position.set(cam.x, 0.9, cam.z - 45); haze.lookAt(cam.x, 0.9, cam.z); haze.material.opacity = 0.08 + 0.05 * S(ts * 7);
  }
  return { group: G, update, sky, sun, cacti, weeds, heightAt: hAt };
}

/* ---------- EP22 environment upgrade: haunted night kit ----------
   makeHaunted({size, clearR, trees, graves}) -> { group, update(ts, cam), moon, flash(ts, times) , heightAt }
   Dark rolling ground, drifting ground mist, a big moon with a halo (follows the camera far away), twisted dead trees,
   tilted gravestones, iron fence, circling bats, and a lightning helper: flash(ts, [t...]) -> 0..1 (double strike). */
function makeHaunted(o = {}) {
  const size = o.size || 160, clearR = o.clearR || 10, G = new THREE.Group();
  const hAt = (x, z) => { const r = Math.hypot(x, z); return r < clearR ? 0 : 0.6 * ss(clamp((r - clearR) / 12)) * (0.5 + 0.5 * S(x * 0.09) * C(z * 0.07)); };
  const gT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#2a2234"; g.fillRect(0, 0, w, w); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${60 + 50 * hash(i)},${50 + 40 * hash(i * 3)},${70 + 40 * hash(i * 5)},0.35)`; g.fillRect(hash(i * 7) * w, hash(i * 11) * w, 2 + 3 * hash(i), 2); } });
  gT.wrapS = gT.wrapT = THREE.RepeatWrapping; gT.repeat.set(size / 6, size / 6);
  const geo = new THREE.PlaneGeometry(size, size, 80, 80); geo.rotateX(-PI / 2); const P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, hAt(P.getX(i), P.getZ(i))); geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, mat("#ffffff", { map: gT, roughness: 1 })); ground.receiveShadow = true; G.add(ground);
  // moon + halo (placed relative to the camera in update)
  const moonT = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, w * 0.18, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(255,250,220,0.55)"); gr.addColorStop(1, "rgba(255,250,220,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); g.fillStyle = "#fff8dc"; g.beginPath(); g.arc(w / 2, w / 2, w * 0.2, 0, PI * 2); g.fill(); g.fillStyle = "rgba(200,190,160,0.5)"; for (const [x, y, r] of [[0.45, 0.45, 0.04], [0.56, 0.55, 0.03], [0.5, 0.6, 0.02]]) { g.beginPath(); g.arc(x * w, y * w, r * w, 0, PI * 2); g.fill(); } });
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonT, transparent: true, depthWrite: false, fog: false, toneMapped: false })); moon.scale.setScalar(60); G.add(moon);
  // dead trees
  const barkM = mat("#1c1620", { roughness: 0.95 }), trees = [];
  const branch = (parent, len, rad, depth, seed) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.6, rad, len, 6), barkM); b.position.y = len / 2; b.castShadow = true; const g = new THREE.Group(); g.add(b); parent.add(g);
    if (depth > 0) for (let k = 0; k < 2 + (hash(seed) > 0.5 ? 1 : 0); k++) { const c = new THREE.Group(); c.position.y = len * (0.6 + 0.35 * hash(seed + k)); c.rotation.set((hash(seed * 3 + k) - 0.5) * 1.6, hash(seed * 5 + k) * PI * 2, (hash(seed * 7 + k) - 0.5) * 1.6); g.add(c); branch(c, len * 0.62, rad * 0.6, depth - 1, seed * 1.7 + k * 3.1); } return g; };
  for (let i = 0; i < (o.trees || 14); i++) { const a = hash(i * 13.1) * PI * 2, r = clearR + 4 + hash(i * 7.7) * size * 0.3, x = C(a) * r, z = S(a) * r; const t = new THREE.Group(); t.position.set(x, hAt(x, z), z); t.rotation.y = hash(i) * 6; t.scale.setScalar(0.8 + 0.7 * hash(i * 3)); branch(t, 3.2, 0.28, 3, i + 1); G.add(t); trees.push(t); }
  // graves
  const stoneM = mat("#6a6878", { roughness: 0.9 }), graves = [];
  for (let i = 0; i < (o.graves || 26); i++) { const a = hash(i * 3.7 + 1) * PI * 2, r = clearR + 1.5 + hash(i * 9.1) * 16, x = C(a) * r, z = S(a) * r; const g = new THREE.Group(); g.position.set(x, hAt(x, z), z); g.rotation.set((hash(i) - 0.5) * 0.25, hash(i * 2) * 0.6 - 0.3, (hash(i * 4) - 0.5) * 0.25);
    if (i % 4 === 0) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.2, 0.14), stoneM); v.position.y = 0.6; const hb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 0.14), stoneM); hb.position.y = 0.85; g.add(v, hb); }
    else { const s_ = new THREE.Mesh(rbox(0.8, 1.0, 0.18, 0.08), stoneM); s_.position.y = 0.45; const top = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.18, 16, 1, false, 0, PI), stoneM); top.rotation.set(PI / 2, 0, PI / 2); top.position.y = 0.95; g.add(s_, top); }
    g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); G.add(g); graves.push(g); }
  // iron fence ring
  { const fM = mat("#14101a", { metalness: 0.6, roughness: 0.5 }); const n = 140, R = clearR + 20, bars = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 5), fM, n), tips = new THREE.InstancedMesh(new THREE.ConeGeometry(0.06, 0.18, 5), fM, n), m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, x = C(a) * R, z = S(a) * R, y = hAt(x, z); m4.makeTranslation(x, y + 0.8, z); bars.setMatrixAt(i, m4); m4.makeTranslation(x, y + 1.68, z); tips.setMatrixAt(i, m4); } G.add(bars, tips); }
  // mist: big soft sprites drifting low
  const mistT = canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(200,200,230,0.5)"); gr.addColorStop(1, "rgba(200,200,230,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const mist = []; for (let i = 0; i < 40; i++) { const s_ = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistT, transparent: true, opacity: 0.35, depthWrite: false })); s_.scale.set(9, 2.6, 1); G.add(s_); mist.push({ s: s_, a: hash(i * 2.3) * PI * 2, r: 3 + hash(i * 5.9) * 30, sp: 0.02 + 0.03 * hash(i) }); }
  // bats
  const batM = new THREE.MeshBasicMaterial({ color: "#08060c", side: THREE.DoubleSide }), bats = [];
  for (let i = 0; i < 12; i++) { const b = new THREE.Group(); for (const s_ of [-1, 1]) { const w = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(s_ * 0.45, 0.05, 0.12), V(s_ * 0.3, -0.02, -0.2), V(0, 0, 0), V(s_ * 0.45, 0.05, 0.12), V(s_ * 0.2, 0, 0.15)]), batM); w.userData.s = s_; b.add(w); } const body = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), batM); b.add(body); G.add(b); bats.push({ b, r: 5 + 9 * hash(i * 3), h: 5 + 6 * hash(i * 7), sp: 0.4 + 0.5 * hash(i * 11), ph: hash(i * 13) * 6 }); }
  const flash = (ts, times) => { let f = 0; for (const t0 of times) { const u = ts - t0; if (u >= 0 && u < 0.6) f = Math.max(f, u < 0.08 ? 1 : u < 0.16 ? 0.2 : u < 0.24 ? 0.85 : Math.exp(-(u - 0.24) * 9) * 0.85); } return f; };
  const update = (ts, cam) => {
    const cl = G.worldToLocal(cam.clone ? cam.clone() : V(cam.x, cam.y, cam.z)); moon.position.set(cl.x - 120, 70, cl.z - 160);
    for (const m of mist) { const a = m.a + ts * m.sp; m.s.position.set(C(a) * m.r, 0.7 + hAt(C(a) * m.r, S(a) * m.r), S(a) * m.r); }
    for (const b of bats) { const a = ts * b.sp + b.ph; b.b.position.set(C(a) * b.r, b.h + 0.6 * S(ts * 2 + b.ph), S(a) * b.r); b.b.rotation.y = -a; b.b.children.forEach((w) => { if (w.userData.s) w.rotation.z = w.userData.s * 0.9 * S(ts * 18 + b.ph); }); }
  };
  return { group: G, update, moon, trees, graves, bats, flash, heightAt: hAt };
}

/* ---------- space kit (EP25): starfield, planet + moon, a space station exterior and a module interior ----------
   makeSpace({ planetR, interiorAt }) -> { group (exterior, place it anywhere), interior (group, a 4 m wide module 14 m long along z),
     update(ts, cam) keeps stars/planet around the camera, station, planet, window (interior porthole mesh), hatch (interior door pivot), panels } */
function makeSpace(o = {}) {
  const G = new THREE.Group(), IN = new THREE.Group();
  // stars: points on a big sphere that follows the camera
  const N = 2600, sp = new Float32Array(N * 3), sc = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const u = hash(i * 1.7) * 2 - 1, a = hash(i * 3.3) * PI * 2, r = Math.sqrt(1 - u * u); sp.set([r * C(a) * 380, u * 380, r * S(a) * 380], i * 3); const w = 0.6 + 0.4 * hash(i * 5.1), tint = hash(i * 9.9); sc.set([w * (tint > 0.8 ? 1 : 0.85), w * 0.9, w * (tint < 0.2 ? 0.75 : 1)], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setAttribute("color", new THREE.BufferAttribute(sc, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, fog: false, toneMapped: false, depthWrite: false })); G.add(stars);
  // planet with clouds + atmosphere halo
  const pT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = "#1a4aa8"; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = hash(i * 2.1) * w, y = h * (0.15 + 0.7 * hash(i * 4.3)), r = 20 + 70 * hash(i * 7.7); g.fillStyle = hash(i) > 0.4 ? "#2a6a3a" : "#a08850"; g.beginPath(); g.ellipse(x, y, r * 1.6, r, hash(i * 3) * PI, 0, PI * 2); g.fill(); }
    g.fillStyle = "rgba(255,255,255,0.55)"; for (let i = 0; i < 160; i++) { const x = hash(i * 8.1) * w, y = h * hash(i * 6.2); g.beginPath(); g.ellipse(x, y, 30 + 60 * hash(i * 2.9), 6 + 8 * hash(i * 1.3), 0, 0, PI * 2); g.fill(); }
    g.fillStyle = "#eef4ff"; g.fillRect(0, 0, w, h * 0.06); g.fillRect(0, h * 0.94, w, h * 0.06); });
  const PR = o.planetR || 70;
  const planet = new THREE.Mesh(new THREE.SphereGeometry(PR, 64, 40), new THREE.MeshStandardMaterial({ map: pT, roughness: 0.9, fog: false })); G.add(planet);
  const haloT = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, w * 0.36, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(120,180,255,0.0)"); gr.addColorStop(0.08, "rgba(120,180,255,0.75)"); gr.addColorStop(1, "rgba(60,120,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(PR * 2.75); G.add(halo);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 20), new THREE.MeshStandardMaterial({ color: "#c8c4d0", roughness: 1, fog: false, map: canvasTex(256, 128, (g, w, h) => { g.fillStyle = "#b8b4c0"; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(80,76,90,${0.2 + 0.3 * hash(i)})`; g.beginPath(); g.arc(hash(i * 3) * w, hash(i * 7) * h, 3 + 10 * hash(i * 5), 0, PI * 2); g.fill(); } }) })); G.add(moon);
  // station: core modules, truss, solar wings, ring
  const station = new THREE.Group(); G.add(station);
  const hull = mat("#e8e8f0", { roughness: 0.45, metalness: 0.3 }), dark = mat("#2a2a34", { roughness: 0.6, metalness: 0.5 }), gold = mat("#d8a840", { roughness: 0.35, metalness: 0.9 });
  const panelT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = "#14286a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#5a8ae0"; g.lineWidth = 3; for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
  const mod = (r, len, x, y, z, rx = PI / 2, rz = 0, m = hull) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 28), m); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); c.castShadow = true; station.add(c); for (const s of [-1, 1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.04, 0.08, 8, 28), dark); ring.position.set(x, y, z); ring.rotation.set(rx === 0 ? PI / 2 : 0, rz ? PI / 2 : 0, 0); ring.position.add(rx ? V(0, 0, s * len / 2) : rz ? V(s * len / 2, 0, 0) : V(0, s * len / 2, 0)); station.add(ring); } return c; };
  mod(2.4, 14, 0, 0, 0); mod(2.0, 8, 0, 0, -11.5); mod(1.8, 9, 0, 0, 0, 0, PI / 2); mod(1.6, 6, 0, 4.2, 4, 0);
  const node = new THREE.Mesh(new THREE.SphereGeometry(2.7, 28, 20), hull); station.add(node);
  const truss = new THREE.Mesh(new THREE.BoxGeometry(46, 0.6, 0.6), dark); truss.position.set(0, 0, -5); station.add(truss);
  const panels = [];
  for (const s of [-1, 1]) for (const k of [0, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(9, 0.08, 4.2), new THREE.MeshStandardMaterial({ map: panelT, roughness: 0.25, metalness: 0.6, emissive: "#0a1440", emissiveIntensity: 0.5 })); p.position.set(s * (12 + k * 10), 0, -5); station.add(p); panels.push(p); }
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 12, 0, PI * 2, 0, PI / 3), gold); dish.position.set(0, 6.6, 4); dish.rotation.x = PI; station.add(dish);
  const portLights = []; for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), new THREE.MeshBasicMaterial({ color: "#ffe9a8", toneMapped: false })); l.position.set(2.42, 0.5, -5 + i * 2); l.rotation.y = PI / 2; station.add(l); portLights.push(l); }
  const beacons = []; for (const [x, y, z, c] of [[23, 0.5, -5, "#ff2030"], [-23, 0.5, -5, "#30ff60"], [0, 2.7, -15.5, "#ffffff"]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); b.position.set(x, y, z); station.add(b); beacons.push(b); }
  // airlock hatch on the side of the main module (x = +2.4, z = 4)
  const lockFrame = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 10, 28), dark); lockFrame.position.set(2.45, 0, 4); lockFrame.rotation.y = PI / 2; station.add(lockFrame);
  // ---- interior module: inverted cylinder along z, radius 2.2, length 14 ----
  const wallT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#d8dce6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#a8aebc"; g.lineWidth = 6; for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let i = 0; i < 30; i++) { g.fillStyle = ["#ff6a3a", "#36e2ff", "#ffd23a", "#7dff6a", "#2a2a34"][i % 5]; g.fillRect(hash(i * 3) * w, hash(i * 7) * h, 10 + 20 * hash(i), 6 + 8 * hash(i * 2)); } });
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(4, 4);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 14, 32, 1, true), mat("#ffffff", { map: wallT, roughness: 0.6, side: THREE.BackSide })); tube.rotation.x = PI / 2; tube.position.y = 2.2; tube.receiveShadow = true; IN.add(tube);
  for (const z of [-7, 7]) { const cap = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), mat("#b8bcc8", { roughness: 0.6 })); cap.position.set(0, 2.2, z); cap.rotation.y = z > 0 ? PI : 0; IN.add(cap); }
  for (let z = -6; z <= 6; z += 2) { const rib = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.07, 8, 32), mat("#8a90a0", { metalness: 0.5, roughness: 0.4 })); rib.position.set(0, 2.2, z); IN.add(rib); }
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 13.5), new THREE.MeshBasicMaterial({ color: "#eaf4ff", toneMapped: false })); strip.position.set(0, 4.36, 0); IN.add(strip);
  const handM = mat("#ffd23a", { roughness: 0.4 }); for (let z = -5; z <= 5; z += 2.5) for (const s of [-1, 1]) { const h_ = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 6, 14, PI), handM); h_.position.set(s * 2.05, 2.2, z); h_.rotation.set(0, s * PI / 2, PI / 2); IN.add(h_); }
  // porthole showing the planet (a simple painted disc)
  const winT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#02030a"; g.fillRect(0, 0, w, w); for (let i = 0; i < 80; i++) { g.fillStyle = "#fff"; g.fillRect(hash(i * 3) * w, hash(i * 5) * w, 2, 2); } const gr = g.createRadialGradient(w * 0.7, w * 1.1, w * 0.1, w * 0.7, w * 1.1, w * 0.75); gr.addColorStop(0, "#3a8ae0"); gr.addColorStop(0.85, "#1a4aa8"); gr.addColorStop(0.92, "#8ac8ff"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const win = new THREE.Mesh(new THREE.CircleGeometry(0.75, 32), new THREE.MeshBasicMaterial({ map: winT, toneMapped: false })); win.position.set(-2.0, 2.5, 0); win.rotation.y = PI / 2; IN.add(win);
  const winRim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.08, 10, 32), mat("#5a6070", { metalness: 0.7, roughness: 0.3 })); winRim.position.copy(win.position); winRim.rotation.y = PI / 2; IN.add(winRim);
  // hatch at the +z end (round door on a pivot)
  const hatch = new THREE.Group(); hatch.position.set(-1.0, 2.2, 6.95); IN.add(hatch);
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.12, 28), mat("#9aa0b0", { metalness: 0.6, roughness: 0.35 })); hd.rotation.x = PI / 2; hd.position.x = 1.0; hatch.add(hd);
  const hw = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 8, 20), mat("#ff4a3a", { roughness: 0.4 })); hw.position.set(1.0, 0, -0.08); hatch.add(hw);
  const update = (ts, cam) => {
    stars.position.copy(cam); planet.rotation.y = ts * 0.01;
    beacons.forEach((b, i) => (b.visible = Math.floor(ts * 2 + i * 0.5) % 2 === 0));
  };
  return { group: G, interior: IN, update, station, planet, halo, moon, stars, panels, window: win, hatch };
}

/* ---------- EP28 environment upgrade: alpine mountain kit (ski slope; pairs with makeSnow flakes from EP13) ----------
   makeMountain({ size, plateau, slope, trees }) -> { group, update(ts, cam), heightAt(x, z), sky, peaks, trees, flakes, sign }
   Local frame: a flat summit plateau around the origin (z < plateau), then the ski slope going DOWN towards +z
   (drop `slope` m per m), a run-out at the bottom. Pines line both sides of the piste, snow-capped peaks ring the horizon,
   snowflakes fall around the camera, and a "QUIET ZONE · AVALANCHE RISK" sign stands at the plateau edge. */
function makeMountain(o = {}) {
  const G = new THREE.Group(), size = o.size || 260, plat = o.plateau ?? 3, sl = o.slope ?? 0.42, bottom = o.bottom ?? 70;
  const back = o.back ?? -10; const hAt = (x, z) => { const d = z < back ? (back - z) * 0.5 : z < plat ? 0 : z > bottom ? -(bottom - plat) * sl : -(z - plat) * sl; const side = Math.max(0, Math.abs(x) - 7); return d + 0.04 * side * side * 0.15 + 0.35 * noise1(x * 0.11 + 1.3) * noise1(z * 0.09 + 4.1) * Math.min(1, side * 0.3) + 0.08 * S(x * 0.7) * C(z * 0.5); };
  const geo = new THREE.PlaneGeometry(size, size, 160, 160); geo.rotateX(-PI / 2); const P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, hAt(P.getX(i), P.getZ(i))); geo.computeVertexNormals();
  const snowT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#f2f6ff"; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { const b = 225 + 30 * hash(i); g.fillStyle = `rgba(${b - 25},${b - 12},255,0.35)`; g.fillRect(hash(i * 3) * w, hash(i * 7) * w, 2 + 3 * hash(i * 11), 1 + 2 * hash(i * 13)); } });
  snowT.wrapS = snowT.wrapT = THREE.RepeatWrapping; snowT.repeat.set(size / 5, size / 5);
  const ground = mesh(geo, mat("#ffffff", { map: snowT, roughness: 0.85, sheen: 0.4, sheenColor: new THREE.Color("#cfe4ff") }), false); ground.receiveShadow = true; G.add(ground);
  // sky dome (follows the camera)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, map: canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3a6ad0"); gr.addColorStop(0.45, "#8ab8f0"); gr.addColorStop(0.53, "#ffd8e8"); gr.addColorStop(1, "#ffffff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
  sky.renderOrder = -1; scene.add(sky);
  // peaks ring: rock cones with snow caps
  const rockM = mat("#5a6680", { roughness: 0.9, flatShading: true }), capM = mat("#f4f8ff", { roughness: 0.7, flatShading: true }), peaks = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2 + hash(i) * 0.3, r = 150 + 40 * hash(i * 3), h = 55 + 50 * hash(i * 5), w = 35 + 25 * hash(i * 7);
    const pk = new THREE.Group(); pk.position.set(C(a) * r, -30, S(a) * r); const body = new THREE.Mesh(new THREE.ConeGeometry(w, h, 7, 1), rockM); body.position.y = h / 2; pk.add(body);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(w * 0.42, h * 0.42, 7, 1), capM); cap.position.y = h - h * 0.21 + 0.3; pk.add(cap); pk.rotation.y = hash(i * 9) * PI; G.add(pk); peaks.push(pk); }
  // pines along the piste
  const pineM = mat("#1f5a3c", { roughness: 0.8, flatShading: true }), pineS = mat("#eef4ff", { roughness: 0.8, flatShading: true }), trunkM = mat("#4a3020", { roughness: 0.9 }), trees = [];
  const pine = (h) => { const t = new THREE.Group(); const tr = mesh(new THREE.CylinderGeometry(0.12, 0.18, h * 0.3, 6), trunkM); tr.position.y = h * 0.15; t.add(tr);
    for (let k = 0; k < 3; k++) { const r = h * (0.32 - k * 0.08), y = h * (0.3 + k * 0.22); const c = mesh(new THREE.ConeGeometry(r, h * 0.36, 8), pineM); c.position.y = y + h * 0.18; t.add(c); const s_ = mesh(new THREE.ConeGeometry(r * 0.75, h * 0.14, 8), pineS); s_.position.y = y + h * 0.33; t.add(s_); } return t; };
  for (let i = 0; i < (o.trees || 70); i++) { const s = hash(i * 1.7) > 0.5 ? 1 : -1, x = s * (9 + 28 * hash(i * 3.1)), z = -30 + 120 * hash(i * 5.3); const t = pine(3 + 4 * hash(i * 2.9)); t.position.set(x, hAt(x, z) - 0.1, z); t.rotation.y = hash(i) * 6; G.add(t); trees.push(t); }
  // sign at the plateau edge
  const sign = new THREE.Group(); { const pm = mat("#6a4a2a", { roughness: 0.8 }); for (const s_ of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), pm); p.position.set(s_ * 0.8, 1.1, 0); sign.add(p); }
    const bd = new THREE.Mesh(rbox(2.0, 1.0, 0.08, 0.04), new THREE.MeshStandardMaterial({ map: canvasTex(512, 256, (g, w, h) => { g.fillStyle = "#ffd23a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1a1a1a"; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#1a1a1a"; g.textAlign = "center"; g.font = "900 78px Inter"; g.fillText("QUIET ZONE", w / 2, 110); g.font = "800 46px Inter"; g.fillText("AVALANCHE RISK", w / 2, 185); }), roughness: 0.5 })); bd.position.y = 1.85; sign.add(bd);
    const cap = mesh(rbox(2.1, 0.12, 0.2, 0.05), pineS); cap.position.y = 2.42; sign.add(cap); }
  G.add(sign);
  // snowfall around the camera
  const NF = 1400, fg = new THREE.BufferGeometry(), fp = new Float32Array(NF * 3); fg.setAttribute("position", new THREE.BufferAttribute(fp, 3));
  const flakeT = canvasTex(32, 32, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const flakes = new THREE.Points(fg, new THREE.PointsMaterial({ size: 0.09, map: flakeT, transparent: true, opacity: 0.9, depthWrite: false, color: "#ffffff" })); flakes.frustumCulled = false; scene.add(flakes);
  function update(ts, cam) {
    sky.position.copy(cam);
    for (let i = 0; i < NF; i++) { const B = 16, H = 10, x = ((hash(i) * B + 0.4 * S(ts * 0.7 + i)) % B) - B / 2, z = hash(i * 5.3) * B - B / 2, y = ((hash(i * 2.7) * H - ts * (0.9 + 0.5 * hash(i * 3))) % H + H) % H - H * 0.4;
      fp[i * 3] = cam.x + x; fp[i * 3 + 1] = cam.y + y; fp[i * 3 + 2] = cam.z + z; }
    fg.attributes.position.needsUpdate = true;
  }
  return { group: G, update, heightAt: hAt, sky, peaks, trees, flakes, sign, pine };
}

/* ---------- EP31: abandoned arcade kit (interior + facade + street + letter-by-letter roof sign) ----------
   makeArcade({x}) -> {group, inside, outside, cabinets, setPower(k, ts), setSign(k, ts), breaker, lever, door}
   interior: floor x -5..5, z -12..6, door gap in the front wall at z 6 (x -1..1); exterior: sidewalk z 6..10, road z 10..22 */
function makeArcade(o = {}) {
  const AX = o.x ?? -4800, A = (x, y, z) => V(AX + x, y, z), G = new THREE.Group(); scene.add(G);
  const inside = new THREE.Group(), outside = new THREE.Group(); G.add(inside, outside);
  const nb = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const bx = (par, w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(AX + x, y, z); b.receiveShadow = true; par.add(b); return b; };
  // --- interior ---
  const chk = canvasTex(256, 256, (g, w) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#141018" : "#2a1f3a"; g.fillRect(i * 32, j * 32, 32, 32); } g.fillStyle = "rgba(255,255,255,0.05)"; for (let k = 0; k < 600; k++) g.fillRect(hash(k) * w, hash(k * 3) * w, 2, 2); });
  chk.wrapS = chk.wrapT = THREE.RepeatWrapping; chk.repeat.set(5, 9);
  bx(inside, 10, 0.1, 18, 0, -0.05, -3, mat("#ffffff", { map: chk, roughness: 0.7 }));
  const wallT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#1c1626"; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(160,120,255,0.12)"; g.lineWidth = 3; for (let i = -w; i < w * 2; i += 40) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + w, w); g.stroke(); } });
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(4, 2); const wallM = mat("#ffffff", { map: wallT, roughness: 0.9 });
  bx(inside, 10, 0.2, 18, 0, 4.2, -3, mat("#120e18", { roughness: 0.9 })); bx(inside, 0.2, 4.2, 18, -5, 2.1, -3, wallM); bx(inside, 0.2, 4.2, 18, 5, 2.1, -3, wallM); bx(inside, 10, 4.2, 0.2, 0, 2.1, -12, wallM);
  bx(inside, 4, 4.2, 0.2, -3, 2.1, 6, wallM); bx(inside, 4, 4.2, 0.2, 3, 2.1, 6, wallM); bx(inside, 2, 1.6, 0.2, 0, 3.4, 6, wallM);
  // cabinets
  const screenT = [0, 1, 2, 3].map((v) => canvasTex(128, 112, (g, w, h) => { g.fillStyle = "#05040c"; g.fillRect(0, 0, w, h);
    const cols = [["#ff4f9a", "#36e2ff", "#ffe14a"], ["#7dff6a", "#ff7a3a", "#ffffff"], ["#36e2ff", "#d08bff", "#ffe14a"], ["#ffe14a", "#ff4f4f", "#36e2ff"]][v];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { g.fillStyle = cols[r]; const x = 12 + c * 18, y = 14 + r * 16; g.fillRect(x, y, 10, 6); g.fillRect(x + 2, y - 3, 6, 3); g.fillRect(x - 2, y + 6, 3, 3); g.fillRect(x + 9, y + 6, 3, 3); }
    g.fillStyle = cols[1]; g.fillRect(56, 92, 16, 6); g.fillRect(62, 88, 4, 4); g.fillStyle = "#fff"; g.font = "bold 10px monospace"; g.fillText("1UP " + (1200 + v * 3170), 6, 108); }));
  const bodyCols = ["#2a1a5a", "#5a1a3a", "#1a3a5a", "#3a1a1a", "#1a4a3a"], cabinets = [];
  const cab = (x, z, ry, i) => { const c = new THREE.Group(); c.position.set(AX + x, 0, z); c.rotation.y = ry; inside.add(c);
    const bm = mat(bodyCols[i % 5], { roughness: 0.6, clearcoat: 0.3 });
    const b = mesh(rbox(0.9, 1.95, 0.8, 0.04), bm); b.position.y = 0.975; c.add(b);
    const panel = mesh(rbox(0.92, 0.1, 0.42, 0.03), mat("#111", { roughness: 0.5 })); panel.position.set(0, 1.05, 0.5); panel.rotation.x = 0.25; c.add(panel);
    const stick = mesh(new THREE.SphereGeometry(0.045, 10, 8), mat("#ff3048")); stick.position.set(-0.2, 1.15, 0.55); c.add(stick);
    [0.05, 0.17, 0.29].forEach((bx_, k) => { const bt = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 12), mat(["#36e2ff", "#ffe14a", "#7dff6a"][k])); bt.position.set(bx_, 1.11, 0.52); bt.rotation.x = 0.25; c.add(bt); });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.62), nb("#ffffff")); scr.material.map = screenT[i % 4]; scr.position.set(0, 1.5, 0.405); scr.rotation.x = -0.12; c.add(scr);
    const mq = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.22), nb(["#ff4f9a", "#36e2ff", "#ffe14a", "#7dff6a", "#d08bff"][i % 5])); mq.position.set(0, 1.84, 0.41); c.add(mq);
    const glow = new THREE.PointLight(["#ff4f9a", "#36e2ff", "#ffe14a", "#7dff6a", "#d08bff"][i % 5], 0, 3.2, 1.6); glow.position.set(0, 1.5, 0.9); c.add(glow);
    cabinets.push({ g: c, scr, mq, glow, base: mq.material.color.clone() }); return c; };
  let n = 0; for (let z = -10.2; z <= 2.6; z += 1.6) { cab(-3.4, z, PI / 2, n++); cab(3.4, z, -PI / 2, n++); }
  // claw machine at the back
  { const cm = new THREE.Group(); cm.position.set(AX - 1.6, 0, -11.1); inside.add(cm);
    const base = mesh(rbox(1.3, 0.9, 1.1, 0.05), mat("#ff4f9a", { roughness: 0.5 })); base.position.y = 0.45; cm.add(base);
    const glass = mesh(new THREE.BoxGeometry(1.24, 1.3, 1.04), mat("#bfe8ff", { transparent: true, opacity: 0.18, roughness: 0.05 }), false); glass.position.y = 1.55; cm.add(glass);
    const top = mesh(rbox(1.3, 0.25, 1.1, 0.04), mat("#ff4f9a")); top.position.y = 2.32; cm.add(top);
    for (let k = 0; k < 9; k++) { const p = mesh(new THREE.SphereGeometry(0.13, 12, 10), mat(["#ffe14a", "#36e2ff", "#7dff6a", "#ff7a3a"][k % 4], { roughness: 0.8 })); p.position.set((hash(k) - 0.5) * 0.9, 1.0 + hash(k * 3) * 0.2, (hash(k * 5) - 0.5) * 0.7); cm.add(p); }
    const claw = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), mat("#ccc", { metalness: 0.9 })); claw.position.set(0, 1.95, 0); cm.add(claw); }
  // prize counter at the back right
  bx(inside, 2.6, 1.0, 0.7, 2.2, 0.5, -11.2, mat("#3a2a5a", { roughness: 0.5 }));
  // neon tubes along the walls
  const tubes = []; [["#ff4f9a", -4.85, 3.4], ["#36e2ff", 4.85, 3.4], ["#ffe14a", -4.85, 0.25], ["#d08bff", 4.85, 0.25]].forEach(([c, x, y]) => { const t = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 17), nb(c)); t.position.set(AX + x, y, -3); inside.add(t); tubes.push({ m: t, base: new THREE.Color(c) }); });
  const backSign = neonSign("PIXEL PALACE", "#ff4f9a", 5, 1, 130); backSign.position.set(AX, 3.3, -11.85); inside.add(backSign);
  // breaker box with a lever on the back wall
  const breaker = new THREE.Group(); breaker.position.set(AX + 3.7, 1.45, -11.85); inside.add(breaker);
  { const bxm = mesh(rbox(0.7, 0.9, 0.18, 0.03), mat("#6a7280", { metalness: 0.6, roughness: 0.5 })); breaker.add(bxm);
    const hz = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.16), new THREE.MeshBasicMaterial({ map: canvasTex(128, 52, (g, w, h) => { g.fillStyle = "#ffd23a"; g.fillRect(0, 0, w, h); g.fillStyle = "#111"; g.font = "900 22px Inter"; g.textAlign = "center"; g.fillText("MAIN", w / 2, 34); }) })); hz.position.set(0, 0.3, 0.1); breaker.add(hz); }
  const lever = new THREE.Group(); lever.position.set(0, -0.05, 0.12); breaker.add(lever);
  { const arm = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 8), mat("#222")); arm.position.y = 0.17; lever.add(arm); const knob = mesh(new THREE.SphereGeometry(0.06, 12, 8), mat("#ff3048")); knob.position.y = 0.35; lever.add(knob); }
  const roomLights = [[-2.5, -8], [2.5, -8], [-2.5, -1], [2.5, -1]].map(([x, z]) => { const l = new THREE.PointLight("#c8a8ff", 0, 9, 1.4); l.position.set(AX + x, 3.6, z); inside.add(l); return l; });
  // --- exterior ---
  const asph = mat("#1e1a26", { roughness: 0.75 }); bx(outside, 80, 0.1, 14, 0, -0.06, 16, asph);
  bx(outside, 80, 0.16, 4, 0, 0.0, 8, mat("#4a4458", { roughness: 0.8 }));
  for (let x = -38; x < 40; x += 4) bx(outside, 1.8, 0.02, 0.15, x, 0.0, 16, nb("#d8d0a0"));
  // facade
  const brick = canvasTex(256, 256, (g, w) => { g.fillStyle = "#3a2430"; g.fillRect(0, 0, w, w); g.fillStyle = "#2a1820"; for (let r = 0; r < 16; r++) { g.fillRect(0, r * 16, w, 2); for (let c = 0; c < 8; c++) g.fillRect(((r % 2) * 16 + c * 32) % w, r * 16, 2, 16); } });
  brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(5, 3); const brickM = mat("#ffffff", { map: brick, roughness: 0.9 });
  bx(outside, 6, 7, 0.3, -4, 3.5, 6.1, brickM); bx(outside, 6, 7, 0.3, 4, 3.5, 6.1, brickM); bx(outside, 2, 4.4, 0.3, 0, 4.8, 6.1, brickM);
  const door = bx(outside, 2, 2.6, 0.08, 0, 1.3, 6.05, mat("#0c0a12", { roughness: 0.3 }));
  const oldSign = neonSign("PIXEL PALACE", "#ff4f9a", 5.2, 1.1, 130); oldSign.position.set(AX, 3.3, 6.3); oldSign.material.color.setScalar(0.12); outside.add(oldSign);
  // boarded windows
  for (const s of [-1, 1]) { bx(outside, 2.2, 1.6, 0.06, s * 3.6, 1.6, 6.28, mat("#0a0810")); for (let k = 0; k < 3; k++) { const b = bx(outside, 2.5, 0.22, 0.05, s * 3.6, 1.1 + k * 0.5, 6.33, mat("#6a4a30", { roughness: 0.9 })); b.rotation.z = (hash(k + s * 7) - 0.5) * 0.3; } }
  // neighbours + far skyline
  for (let k = 0; k < 10; k++) { const x = -34 + k * 7.4; if (Math.abs(x) < 8) continue; const h = 6 + 8 * hash(k); const b = bx(outside, 6.8, h, 6, x, h / 2, 3 + hash(k * 3), mat(["#2a2440", "#3a2038", "#202a40"][k % 3], { roughness: 0.9 })); }
  for (let k = 0; k < 14; k++) { const x = -45 + k * 7, h = 8 + 14 * hash(k * 7); const b = bx(outside, 6, h, 5, x, h / 2, 28 + 3 * hash(k), mat(["#241e36", "#30203a", "#1c2438"][k % 3], { roughness: 0.9, emissive: "#ffffff", emissiveMap: winTex[k % 3], emissiveIntensity: 0.7 })); }
  // the roof sign: letters light one by one, then a blinking arrow down to the door
  const word = "SECRET HIDEOUT", letters = [], lw = 0.62;
  for (let i = 0; i < word.length; i++) { if (word[i] === " ") { letters.push(null); continue; }
    const t = canvasTex(128, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = "900 140px Inter"; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "#ffe14a"; g.shadowBlur = 24; g.fillStyle = "#ffe14a"; g.fillText(word[i], w / 2, h / 2 + 6); g.shadowBlur = 0; g.fillStyle = "#fff8d0"; g.fillText(word[i], w / 2, h / 2 + 6); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(lw, lw * 1.25), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false })); m.position.set(AX + (i - (word.length - 1) / 2) * lw * 0.92, 8.0, 6.4); outside.add(m); letters.push(m); }
  bx(outside, 9, 0.15, 0.15, 0, 7.4, 6.35, mat("#555", { metalness: 0.8 })); for (const s of [-1, 1]) bx(outside, 0.12, 1.4, 0.12, s * 4.0, 7.2, 6.3, mat("#555", { metalness: 0.8 }));
  const arrow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), new THREE.MeshBasicMaterial({ map: canvasTex(128, 208, (g, w, h) => { g.clearRect(0, 0, w, h); g.shadowColor = "#ff4f4f"; g.shadowBlur = 20; g.fillStyle = "#ff5a5a"; g.fillRect(44, 10, 40, 120); g.beginPath(); g.moveTo(10, 120); g.lineTo(118, 120); g.lineTo(64, 198); g.closePath(); g.fill(); }), transparent: true, toneMapped: false, depthWrite: false }));
  arrow.position.set(AX + 2.2, 5.6, 6.4); outside.add(arrow);
  const signLight = new THREE.PointLight("#ffd070", 0, 16, 1.3); signLight.position.set(AX, 7.5, 9); outside.add(signLight);
  const setPower = (k, ts) => { cabinets.forEach((c, i) => { const p = ss(seg(k, i / cabinets.length * 0.7, i / cabinets.length * 0.7 + 0.15)), fl = p > 0 && p < 1 ? 0.5 + 0.5 * S(ts * 60 + i) : 1;
      c.scr.material.color.setScalar(lerp(0.04, 1, p * fl)); c.mq.material.color.copy(c.base).multiplyScalar(lerp(0.08, 1, p * fl)); c.glow.intensity = 5 * p; });
    tubes.forEach((t, i) => t.m.material.color.copy(t.base).multiplyScalar(lerp(0.06, 1, ss(seg(k, 0.6 + i * 0.05, 0.75 + i * 0.05)))));
    backSign.material.color.setScalar(lerp(0.1, 1, ss(seg(k, 0.85, 1)))); roomLights.forEach((l) => (l.intensity = 6 * ss(seg(k, 0.7, 1)))); };
  const setSign = (k, ts) => { let j = 0; const N = letters.filter(Boolean).length; letters.forEach((m) => { if (!m) return; const p = seg(k, j / N * 0.75, j / N * 0.75 + 0.06); m.material.opacity = p > 0 ? 0.15 + 0.85 * p : 0.12; j++; });
    const ap = k >= 0.85 ? (Math.floor(ts * 3) % 2 ? 1 : 0.25) : 0.08; arrow.material.opacity = ap; signLight.intensity = 30 * ss(seg(k, 0.2, 1)); };
  setPower(0, 0); setSign(0, 0);
  return { group: G, inside, outside, cabinets, setPower, setSign, breaker, lever, door, A, letters, arrow };
}

/* EP34 environment upgrade: museum hall kit. makeMuseum({x}) -> {group, A, caseGlass, trophy, plinths, plaque, skylight, setDay(k)}.
   Hall x -6..6, z -10..4.5 (front door gap at z 4.5, |x|<1.2), ceiling 6. Golden Pineapple in a glass case at (0, -5.5). Empty plinths at (+-3.2, -2). Columns at (+-4.4, -7.5 / 0.5). */
function makeMuseum(o = {}) {
  const UX = o.x ?? -6400, A = (x, y, z) => V(UX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(UX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const marT = canvasTex(512, 512, (g, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#e9e4da" : "#d8d0c2"; g.fillRect(i * 128, j * 128, 128, 128); }
    g.strokeStyle = "rgba(120,110,100,0.25)"; g.lineWidth = 1.5; for (let k = 0; k < 40; k++) { g.beginPath(); let x = hash(k) * w, y = hash(k * 5) * w; g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (hash(k * 13 + s) - 0.5) * 60; y += hash(k * 17 + s) * 30; g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = "rgba(0,0,0,0.12)"; for (let i = 0; i <= 4; i++) { g.fillRect(i * 128 - 1, 0, 2, w); g.fillRect(0, i * 128 - 1, w, 2); } });
  marT.wrapS = marT.wrapT = THREE.RepeatWrapping; marT.repeat.set(3, 4);
  bx(12, 0.1, 15, 0, -0.05, -2.75, mat("#ffffff", { map: marT, roughness: 0.35 }));
  const wallM = mat("#d9cdb8", { roughness: 0.9 }), trimM = mat("#7a1f2a", { roughness: 0.8 }), goldM = mat("#e8b23a", { metalness: 0.9, roughness: 0.3 });
  bx(12, 0.2, 15, 0, 6.1, -2.75, mat("#bfb3a0", { roughness: 0.9 }));
  bx(0.2, 6, 15, -6, 3, -2.75, wallM); bx(0.2, 6, 15, 6, 3, -2.75, wallM); bx(12, 6, 0.2, 0, 3, -10.2, wallM);
  bx(4.8, 6, 0.2, -3.6, 3, 4.5, wallM); bx(4.8, 6, 0.2, 3.6, 3, 4.5, wallM); bx(2.4, 2.6, 0.2, 0, 4.7, 4.5, wallM);
  for (const s of [-1, 1]) { bx(0.06, 1.1, 15, s * 5.88, 0.55, -2.75, trimM); bx(0.08, 0.1, 15, s * 5.86, 1.12, -2.75, goldM); }
  bx(12, 1.1, 0.06, 0, 0.55, -10.08, trimM);
  // skylight
  const skyM = new THREE.MeshBasicMaterial({ color: "#3a4a7a", toneMapped: false }); const skylight = new THREE.Mesh(new THREE.PlaneGeometry(4, 6), skyM); skylight.rotation.x = PI / 2; skylight.position.set(UX, 6.0, -3.5); G.add(skylight);
  for (let i = -1; i <= 1; i++) bx(0.08, 0.08, 6, i * 1.33, 5.98, -3.5, mat("#333"));
  // columns
  const colM = mat("#ece6dc", { roughness: 0.5 });
  for (const sx of [-4.4, 4.4]) for (const z of [-7.5, 0.5]) { const c = mesh(new THREE.CylinderGeometry(0.38, 0.42, 5.6, 24), colM, true); c.position.set(UX + sx, 2.9, z); G.add(c); bx(1.0, 0.3, 1.0, sx, 0.15, z, colM); bx(1.0, 0.3, 1.0, sx, 5.85, z, colM); }
  // paintings
  const arts = [["#ffd23a", "MONA LEMON", 0], ["#ff5a7a", "STARRY FRUIT", 1], ["#5ab8ff", "THE BIG PEEL", 2], ["#7aff9a", "MELON-LISA", 3], ["#ff9a3a", "GIRL WITH A GRAPE", 4], ["#c07aff", "THE SCREAM", 5]];
  arts.forEach(([c, name, i]) => { const s = i < 3 ? -1 : 1, z = -8 + (i % 3) * 3.6;
    const t = canvasTex(256, 320, (g, w, h) => { g.fillStyle = "#1a1420"; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h * 0.45, 10, w / 2, h * 0.45, w * 0.7); gr.addColorStop(0, c); gr.addColorStop(1, "#201830"); g.fillStyle = gr; g.fillRect(12, 12, w - 24, h - 24);
      g.fillStyle = "rgba(0,0,0,0.55)"; g.beginPath(); g.ellipse(w / 2, h * 0.5, 60, 80, 0, 0, PI * 2); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2 - 22, h * 0.45, 12, 0, PI * 2); g.arc(w / 2 + 22, h * 0.45, 12, 0, PI * 2); g.fill();
      g.fillStyle = "#000"; g.beginPath(); g.arc(w / 2 - 22, h * 0.45, 5, 0, PI * 2); g.arc(w / 2 + 22, h * 0.45, 5, 0, PI * 2); g.fill(); if (i === 5) { g.beginPath(); g.ellipse(w / 2, h * 0.6, 14, 24, 0, 0, PI * 2); g.fill(); } });
    const fr = bx(0.1, 2.0, 1.6, s * 5.85, 2.9, z, goldM); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), mat("#ffffff", { map: t, roughness: 0.8 })); p.position.set(UX + s * 5.78, 2.9, z); p.rotation.y = -s * PI / 2; G.add(p);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.18), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (g, w, h) => { g.fillStyle = "#f4efe6"; g.fillRect(0, 0, w, h); g.fillStyle = "#222"; g.font = "700 26px Inter"; g.textAlign = "center"; g.fillText(name, w / 2, 42); }) }));
    lab.position.set(UX + s * 5.78, 1.65, z + 1.15); lab.rotation.y = -s * PI / 2; G.add(lab); });
  // case + golden pineapple
  bx(1.1, 1.1, 1.1, 0, 0.55, -5.5, mat("#f2ede4", { roughness: 0.5 }), true); bx(1.2, 0.08, 1.2, 0, 1.12, -5.5, goldM);
  const caseGlass = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.95, 0.9), new THREE.MeshPhysicalMaterial({ color: "#cfe8ff", roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false })); caseGlass.position.set(UX, 1.64, -5.5); G.add(caseGlass);
  const trophy = new THREE.Group(); trophy.position.set(UX, 1.18, -5.5); G.add(trophy);
  { const gm = mat("#ffcf3a", { metalness: 1, roughness: 0.22, emissive: "#5a3a00", emissiveIntensity: 0.4 }); const b = mesh(new THREE.SphereGeometry(0.2, 20, 16), gm); b.scale.set(1, 1.3, 1); b.position.y = 0.3; trophy.add(b);
    for (let i = 0; i < 7; i++) { const l = mesh(new THREE.ConeGeometry(0.05, 0.3, 6), gm); const a = (i / 7) * PI * 2; l.position.set(C(a) * 0.06, 0.66, S(a) * 0.06); l.rotation.set(S(a) * 0.5, 0, -C(a) * 0.5); trophy.add(l); } }
  const spot = new THREE.SpotLight("#fff4d8", 30, 9, 0.35, 0.5, 1.2); spot.position.set(UX, 5.8, -5.5); spot.target.position.set(UX, 1.2, -5.5); G.add(spot, spot.target);
  // velvet ropes around the case
  const postM = goldM, ropeM = mat("#a0142a", { roughness: 0.6 });
  const posts = [[-1.1, -4.4], [1.1, -4.4], [1.1, -6.6], [-1.1, -6.6]];
  posts.forEach(([x, z], i) => { const p = mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.95, 10), postM); p.position.set(UX + x, 0.47, z); G.add(p); const k = mesh(new THREE.SphereGeometry(0.06, 10, 8), postM); k.position.set(UX + x, 0.97, z); G.add(k);
    if (i === 3) return; const [x2, z2] = posts[i + 1]; const cv = new THREE.CatmullRomCurve3([A(x, 0.9, z), A((x + x2) / 2, 0.62, (z + z2) / 2), A(x2, 0.9, z2)]); G.add(mesh(new THREE.TubeGeometry(cv, 16, 0.025, 6), ropeM)); });
  // empty plinths for statues
  const plinths = [-3.2, 3.2].map((x) => { bx(1.0, 0.5, 1.0, x, 0.25, -2, colM, true); return A(x, 0.5, -2); });
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.32), new THREE.MeshBasicMaterial({ map: canvasTex(320, 120, (g, w, h) => { g.fillStyle = "#e8b23a"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a2400"; g.fillRect(6, 6, w - 12, h - 12); g.fillStyle = "#ffe08a"; g.textAlign = "center"; g.font = "900 34px Inter"; g.fillText("THE SCREAMER", w / 2, 52); g.font = "700 26px Inter"; g.fillText("PRICELESS", w / 2, 92); }) }));
  plaque.rotation.y = -PI / 2; plaque.position.set(UX + 3.2 - 0.51, 0.27, -2); plaque.visible = false; G.add(plaque);
  const hall = new THREE.PointLight("#ffe8c8", 0, 16, 1.2); hall.position.set(UX, 5, -2); G.add(hall);
  const night = new THREE.PointLight("#5a70c0", 6, 18, 1.0); night.position.set(UX, 5.2, -3.5); G.add(night);
  const setDay = (k) => { hall.intensity = 40 * k; night.intensity = 6 * (1 - k) + 2; skyM.color.set(k > 0.5 ? "#d8ecff" : "#3a4a7a"); };
  return { group: G, A, caseGlass, trophy, plinths, plaque, skylight, spot, setDay };
}

/* EP37 environment upgrade: jungle + temple kit. makeJungle({x}) -> {group, J, jungle, temple, idol, plates, torches:[{light, flame}], shaft, shop, setTorches(ts, k), setShop(k)}.
   Jungle clearing z 4..30 (giant trees, ferns, vines, mist); temple facade at z 3 with a door gap |x|<1.3; inside: stone hall x -4..4, z -12..3,
   pressure plates on the floor, idol altar at (0, -10), light shaft from the roof. The hidden "gift shop" (fluorescent lights, counter, shelves of identical idols) sits behind the altar wall at z -12.5..-17 and opens with setShop. */
function makeJungle(o = {}) {
  const JX = o.x ?? -8000, J = (x, y, z) => V(JX + x, y, z), G = new THREE.Group(); scene.add(G);
  const jungle = new THREE.Group(), temple = new THREE.Group(), shop = new THREE.Group(); G.add(jungle, temple, shop);
  const bx = (par, w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(JX + x, y, z); b.receiveShadow = true; par.add(b); return b; };
  // --- jungle floor + trees + ferns + vines
  const groundT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#2a3a1a"; g.fillRect(0, 0, w, w); for (let i = 0; i < 1500; i++) { g.fillStyle = ["#344a20", "#1f2c12", "#4a5a2a", "#3a2a18"][i % 4]; g.fillRect(hash(i) * w, hash(i * 3) * w, 3 + hash(i * 7) * 5, 2 + hash(i * 9) * 4); } });
  groundT.wrapS = groundT.wrapT = THREE.RepeatWrapping; groundT.repeat.set(8, 8);
  const gr = mesh(new THREE.PlaneGeometry(70, 60), mat("#ffffff", { map: groundT, roughness: 0.95 })); gr.rotation.x = -PI / 2; gr.position.set(JX, 0, 14); gr.receiveShadow = true; jungle.add(gr);
  const barkT = canvasTex(64, 256, (g, w, h) => { g.fillStyle = "#4a3a26"; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(hash(i) * w, 0, 2, h); } g.fillStyle = "rgba(90,120,50,0.35)"; for (let i = 0; i < 40; i++) g.fillRect(hash(i * 3) * w, hash(i * 5) * h, 8, 14); });
  const barkM = mat("#ffffff", { map: barkT, roughness: 0.9 });
  const leafT = canvasTex(128, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#3f7a2a"; g.beginPath(); g.moveTo(w / 2, 0); g.quadraticCurveTo(w, h * 0.4, w / 2, h); g.quadraticCurveTo(0, h * 0.4, w / 2, 0); g.fill(); g.strokeStyle = "#2a5a1a"; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 4); g.lineTo(w / 2, h - 4); g.stroke(); for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(w / 2, i * h / 8); g.lineTo(w * 0.15, i * h / 8 - 18); g.moveTo(w / 2, i * h / 8); g.lineTo(w * 0.85, i * h / 8 - 18); g.stroke(); } });
  const leafM = new THREE.MeshStandardMaterial({ map: leafT, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 });
  const leafG = new THREE.PlaneGeometry(1, 2);
  const fern = (x, z, s) => { const f = new THREE.Group(); f.position.set(JX + x, 0, z); f.scale.setScalar(s); for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(leafG, leafM); const a = (i / 9) * PI * 2 + hash(i + x) ; l.position.set(C(a) * 0.5, 0.75, S(a) * 0.5); l.rotation.set(0, -a + PI / 2, 0); l.rotateX(-0.9); f.add(l); } jungle.add(f); };
  const tree = (x, z, h, r) => { const t = mesh(new THREE.CylinderGeometry(r * 0.7, r, h, 12), barkM, true); t.position.set(JX + x, h / 2, z); jungle.add(t);
    for (let i = 0; i < 5; i++) { const rt = mesh(new THREE.CylinderGeometry(0.04, r * 0.5, 1.4, 6), barkM); const a = i * 1.3; rt.position.set(JX + x + C(a) * r, 0.4, z + S(a) * r); rt.rotation.set(S(a) * 0.9, 0, -C(a) * 0.9); jungle.add(rt); }
    const crown = new THREE.Group(); crown.position.set(JX + x, h, z); jungle.add(crown); for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(leafG, leafM); const a = (i / 14) * PI * 2; l.scale.setScalar(2.6); l.position.set(C(a) * 1.8, -0.3, S(a) * 1.8); l.rotation.set(0, -a + PI / 2, 0); l.rotateX(-1.2); crown.add(l); } };
  [[-6, 9, 11, 0.55], [6.5, 8, 12, 0.6], [-9, 15, 13, 0.7], [8.5, 16, 10, 0.5], [-4.5, 20, 12, 0.6], [4, 23, 14, 0.7], [-12, 6, 12, 0.6], [12, 6, 12, 0.6], [-7, 27, 12, 0.6], [9, 28, 12, 0.6]].forEach(([x, z, h, r]) => tree(x, z, h, r));
  for (let i = 0; i < 46; i++) { const x = (hash(i * 3.1) - 0.5) * 26, z = 4.5 + hash(i * 5.7) * 24; if (Math.abs(x) < 1.8 && z < 22) continue; fern(x, z, 0.7 + hash(i) * 0.8); }
  const vineM = mat("#3a5a22", { roughness: 0.8 });
  for (let i = 0; i < 16; i++) { const x = (hash(i * 9) - 0.5) * 12, z = 3.4 + hash(i * 4) * 6, len = 2 + hash(i * 2) * 3; const cv = new THREE.CatmullRomCurve3([V(JX + x, 8, z), V(JX + x + 0.3, 8 - len * 0.5, z + 0.2), V(JX + x - 0.2, 8 - len, z)]); jungle.add(mesh(new THREE.TubeGeometry(cv, 10, 0.035, 5), vineM)); }
  // --- temple (stone, moss)
  const stoneT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#6a6a5a"; g.fillRect(0, 0, w, w); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { const o2 = r % 2 ? 32 : 0; g.fillStyle = ["#727260", "#5e5e50", "#6a6656", "#77735f"][(r + c) % 4]; g.fillRect(c * 64 + o2 + 2, r * 32 + 2, 60, 28); } g.fillStyle = "rgba(60,110,40,0.45)"; for (let i = 0; i < 260; i++) g.fillRect(hash(i) * w, hash(i * 3) * w * (0.4 + 0.6 * hash(i * 7)), 6, 4); });
  stoneT.wrapS = stoneT.wrapT = THREE.RepeatWrapping; stoneT.repeat.set(3, 2);
  const stoneM = mat("#ffffff", { map: stoneT, roughness: 0.92 });
  bx(temple, 5.0, 7, 1.2, -3.8, 3.5, 3.0, stoneM, true); bx(temple, 5.0, 7, 1.2, 3.8, 3.5, 3.0, stoneM, true); bx(temple, 2.6, 3.0, 1.2, 0, 5.5, 3.0, stoneM, true);
  for (let i = 0; i < 3; i++) bx(temple, 12.6 - i * 2.4, 1.0, 1.6 - i * 0.2, 0, 7.5 + i, 3.0, stoneM, true);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.0, 24), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w) => { g.fillStyle = "#5e5e50"; g.fillRect(0, 0, w, w); g.fillStyle = "#3a3a30"; g.fillRect(50, 70, 50, 30); g.fillRect(156, 70, 50, 30); g.fillRect(90, 160, 76, 40); for (let i = 0; i < 5; i++) g.fillRect(96 + i * 14, 150, 8, 12); }), roughness: 0.9 })); face.position.set(JX, 8.6, 3.62); temple.add(face);
  const floorT = canvasTex(256, 256, (g, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = ["#5a5648", "#4e4a3e", "#605a4a"][(i * 3 + j) % 3]; g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); } });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(4, 7);
  bx(temple, 8.4, 0.1, 15.4, 0, -0.04, -4.6, mat("#ffffff", { map: floorT, roughness: 0.9 }));
  bx(temple, 0.6, 6, 15.4, -4.2, 3, -4.6, stoneM); bx(temple, 0.6, 6, 15.4, 4.2, 3, -4.6, stoneM); bx(temple, 9, 0.6, 15.4, 0, 6.2, -4.6, stoneM);
  const back = bx(temple, 9, 6, 0.6, 0, 3, -12.4, stoneM);
  // carved columns + glyph strips
  for (const x of [-3.3, 3.3]) for (const z of [-1, -5, -9]) { const c = mesh(new THREE.BoxGeometry(0.7, 5.6, 0.7), stoneM, true); c.position.set(JX + x, 2.8, z); temple.add(c); }
  // pressure plates
  const plateM = mat("#8a7a5a", { roughness: 0.7 }), plates = [];
  for (let r = 0; r < 4; r++) for (let c = -1; c <= 1; c++) { const p = bx(temple, 1.0, 0.06, 1.0, c * 1.2, 0.02, -2.4 - r * 1.6, plateM); plates.push(p); }
  // altar + idol
  bx(temple, 1.6, 1.1, 1.2, 0, 0.55, -10.4, stoneM, true); bx(temple, 1.0, 0.2, 0.8, 0, 1.2, -10.4, stoneM, true);
  const idol = new THREE.Group(); idol.position.set(JX, 1.3, -10.4); temple.add(idol);
  { const gm = mat("#ffcf3a", { metalness: 1, roughness: 0.2, emissive: "#5a3a00", emissiveIntensity: 0.35 });
    const cv = new THREE.CatmullRomCurve3([V(0, 0.05, 0), V(0.08, 0.35, 0), V(0.05, 0.7, 0), V(-0.06, 0.95, 0)]); const b = mesh(new THREE.TubeGeometry(cv, 16, 0.12, 12, false), gm); idol.add(b);
    const tip = mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.12, 8), gm); tip.position.set(-0.08, 1.0, 0); idol.add(tip);
    const base = mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.1, 16), gm); idol.add(base); }
  const shaftM = new THREE.MeshBasicMaterial({ color: "#fff2c0", transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.1, 5.4, 20, 1, true), shaftM); shaft.position.set(JX, 3.4, -10.4); temple.add(shaft);
  const shaftL = new THREE.SpotLight("#fff0c8", 30, 10, 0.35, 0.5, 1.0); shaftL.position.set(JX, 6.0, -10.4); shaftL.target.position.set(JX, 1.0, -10.4); temple.add(shaftL, shaftL.target);
  // torches
  const torches = [];
  for (const [x, z] of [[-3.75, -1], [3.75, -1], [-3.75, -5], [3.75, -5], [-3.75, -9], [3.75, -9], [-1.6, 3.7], [1.6, 3.7]]) {
    const h = mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.5, 8), mat("#3a2414")); h.position.set(JX + x, 2.3, z); h.rotation.z = x < 0 ? -0.35 : 0.35; temple.add(h);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 10), new THREE.MeshBasicMaterial({ color: "#ffb030", toneMapped: false })); flame.position.set(JX + x * 0.97, 2.7, z); temple.add(flame);
    const light = new THREE.PointLight("#ff9a3a", 4, 6, 1.6); light.position.set(JX + x * 0.9, 2.8, z); temple.add(light); torches.push({ light, flame, ph: hash(x * 7 + z) * 9 }); }
  const setTorches = (ts, k = 1) => torches.forEach((t) => { const f = 0.75 + 0.25 * noise1(ts * 9 + t.ph); t.light.intensity = 4 * f * k; t.flame.scale.set(1, 0.8 + 0.5 * f, 1); t.flame.visible = k > 0.05; });
  // --- the gift shop behind the altar wall
  const tileT = canvasTex(128, 128, (g, w) => { g.fillStyle = "#e8e8ee"; g.fillRect(0, 0, w, w); g.strokeStyle = "#c8c8d0"; g.lineWidth = 2; for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, w); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });
  tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(5, 3);
  bx(shop, 8.4, 0.1, 5, 0, -0.04, -15.0, mat("#ffffff", { map: tileT, roughness: 0.5 }));
  bx(shop, 8.4, 6, 0.3, 0, 3, -17.6, mat("#f4ead0", { roughness: 0.9 }));
  const counter = bx(shop, 3.2, 1.0, 0.8, -1.6, 0.5, -14.6, mat("#d04a2a", { roughness: 0.6 }), true);
  for (const x of [1.4, 3.0]) { bx(shop, 1.4, 2.6, 0.5, x, 1.3, -17.1, mat("#c8a070", { roughness: 0.8 })); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const mi = mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.32, 8), mat("#ffcf3a", { metalness: 0.9, roughness: 0.3 })); mi.position.set(JX + x - 0.5 + c * 0.33, 0.5 + r * 0.6, -16.9); mi.rotation.z = 0.2; shop.add(mi); } }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.0), new THREE.MeshBasicMaterial({ map: canvasTex(460, 100, (g, w, h) => { g.fillStyle = "#ffe14a"; g.fillRect(0, 0, w, h); g.fillStyle = "#d01f2a"; g.font = "900 44px Inter"; g.textAlign = "center"; g.fillText("GIFT SHOP · IDOLS $5", w / 2, 66); }), toneMapped: false })); sign.position.set(JX, 4.3, -17.42); shop.add(sign);
  const ride = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.8), new THREE.MeshBasicMaterial({ map: canvasTex(340, 80, (g, w, h) => { g.fillStyle = "#1a5a2a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 30px Inter"; g.textAlign = "center"; g.fillText("JUNGLE TEMPLE RIDE", w / 2, 38); g.font = "700 22px Inter"; g.fillText("thank you for riding!", w / 2, 66); }), toneMapped: false })); ride.position.set(JX - 2.4, 3.2, -17.42); shop.add(ride);
  const fluo = []; for (const x of [-2.4, 0, 2.4]) { const tb = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.2), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false })); tb.position.set(JX + x, 5.85, -14.6); shop.add(tb); const l = new THREE.PointLight("#f0f6ff", 0, 9, 1.2); l.position.set(JX + x, 5.4, -14.6); shop.add(l); fluo.push({ tb, l }); }
  const setShop = (k) => { back.position.y = 3 + 6.2 * ss(k); fluo.forEach((f, i) => { const on = k > 0.6 + i * 0.1 ? 1 : 0; f.l.intensity = 14 * on; f.tb.material.color.setScalar(on ? 1 : 0.2); }); };
  setShop(0);
  return { group: G, J, jungle, temple, shop, idol, plates, torches, setTorches, setShop, shaft, shaftL };
}
