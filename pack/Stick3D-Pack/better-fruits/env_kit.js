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

/* EP40 environment upgrade: TRAIN kit — a night freight train at speed. The train stays put near z=0 and the world scrolls past (+z),
   driven by the distance travelled d (metres). Objects along the line have a track coordinate s: at distance d they sit at z = d - s.
   makeTrain({x, cars}) -> {group, T(x,y,z), cars:[{g, z0}], loco, setDist(d, dFront), addStop(s, name), tunnel(s, len), wheels} */
function makeTrain(o = {}) {
  const TX = o.x ?? -9600, T = (x, y, z) => V(TX + x, y, z), G = new THREE.Group(); scene.add(G);
  const world = new THREE.Group(); G.add(world);
  // ground (scrolling texture), ballast, rails
  const grassT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#1c2a1c"; g.fillRect(0, 0, w, w); for (let i = 0; i < 1400; i++) { g.fillStyle = ["#243624", "#152015", "#2e402a", "#1a2418"][i % 4]; g.fillRect(hash(i) * w, hash(i * 3) * w, 2 + hash(i * 7) * 4, 4 + hash(i * 9) * 8); } });
  grassT.wrapS = grassT.wrapT = THREE.RepeatWrapping; grassT.repeat.set(12, 24);
  const ground = mesh(new THREE.PlaneGeometry(160, 320), mat("#ffffff", { map: grassT, roughness: 1 })); ground.rotation.x = -PI / 2; ground.position.copy(T(0, -0.02, -60)); ground.receiveShadow = true; G.add(ground);
  const tieT = canvasTex(64, 64, (g, w) => { g.fillStyle = "#5a5450"; g.fillRect(0, 0, w, w); for (let i = 0; i < 200; i++) { g.fillStyle = ["#6a645e", "#4a4440", "#7a746c"][i % 3]; g.fillRect(hash(i) * w, hash(i * 3) * w, 3, 3); } g.fillStyle = "#3a2a1e"; g.fillRect(0, 22, w, 20); });
  tieT.wrapS = tieT.wrapT = THREE.RepeatWrapping; tieT.repeat.set(1, 320 / 1.6);
  const bed = mesh(new THREE.PlaneGeometry(3.4, 320), mat("#ffffff", { map: tieT, roughness: 0.95 })); bed.rotation.x = -PI / 2; bed.position.copy(T(0, 0.01, -60)); bed.receiveShadow = true; G.add(bed);
  for (const x of [-0.72, 0.72]) { const r = mesh(new THREE.BoxGeometry(0.1, 0.14, 320), mat("#9aa0a8", { metalness: 0.9, roughness: 0.3 })); r.position.copy(T(x, 0.08, -60)); G.add(r); }
  // train: loco + cars along -z (front = -z). Car length 8, gap 1. Rear car first in the list is cars[0] at z0 = +4.5
  const carM = [mat("#7a2a22", { roughness: 0.7 }), mat("#2a4a6a", { roughness: 0.7 }), mat("#5a5a2a", { roughness: 0.7 })];
  const cars = [], wheels = [];
  const mkCar = (z0, m, gold) => { const g = new THREE.Group(); g.position.copy(T(0, 0, z0)); G.add(g);
    const b = mesh(new THREE.BoxGeometry(2.9, 2.9, 8), m, true); b.position.y = 2.25; g.add(b); const roof = mesh(new THREE.BoxGeometry(3.0, 0.15, 8.1), mat("#3a3a40", { roughness: 0.6 }), true); roof.position.y = 3.75; g.add(roof);
    for (let i = 0; i < 7; i++) { const rib = mesh(new THREE.BoxGeometry(2.95, 2.7, 0.08), mat("#00000000".slice(0, 7), { roughness: 0.8 })); rib.material = m; rib.position.set(0, 2.25, -3.5 + i * 1.17); rib.scale.x = 1.02; g.add(rib); }
    const fr = mesh(new THREE.BoxGeometry(2.6, 0.3, 8.4), mat("#1a1a1e", { metalness: 0.5, roughness: 0.5 })); fr.position.y = 0.7; g.add(fr);
    for (const z of [-2.8, 2.8]) for (const x of [-0.72, 0.72]) { const w = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 18), mat("#2a2a2e", { metalness: 0.8, roughness: 0.4 })); w.rotation.z = PI / 2; w.position.set(x, 0.45, z); g.add(w); wheels.push(w); const sp = mesh(new THREE.BoxGeometry(0.2, 0.6, 0.08), mat("#c8c8cc", { metalness: 0.8 })); w.add(sp); sp.rotation.z = PI / 2; }
    if (gold) { const lb = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.9), new THREE.MeshBasicMaterial({ map: canvasTex(260, 90, (gg, w, h) => { gg.fillStyle = "#ffd23a"; gg.fillRect(0, 0, w, h); gg.fillStyle = "#1a1a1e"; gg.font = "900 50px Inter"; gg.textAlign = "center"; gg.fillText("GOLD", w / 2, 64); }) })); lb.position.set(1.47, 2.4, 0); lb.rotation.y = PI / 2; g.add(lb); const lb2 = lb.clone(); lb2.position.x = -1.47; lb2.rotation.y = -PI / 2; g.add(lb2); }
    const coup = mesh(new THREE.BoxGeometry(0.3, 0.3, 0.9), mat("#444", { metalness: 0.8, roughness: 0.4 })); coup.position.set(0, 0.8, -4.3); g.add(coup);
    cars.push({ g, z0 }); return g; };
  mkCar(4.5, carM[2], true); mkCar(-4.5, carM[0]); mkCar(-13.5, carM[1]);
  const loco = new THREE.Group(); loco.position.copy(T(0, 0, -23.5)); G.add(loco);
  { const b = mesh(new THREE.BoxGeometry(2.9, 3.4, 9), mat("#1e1e24", { metalness: 0.4, roughness: 0.5 }), true); b.position.y = 2.5; loco.add(b); const cab = mesh(new THREE.BoxGeometry(2.9, 1.2, 3), mat("#d0302a", { roughness: 0.5 })); cab.position.set(0, 4.7, 2.5); loco.add(cab);
    const stack = mesh(new THREE.CylinderGeometry(0.3, 0.4, 1.2, 14), mat("#222")); stack.position.set(0, 4.8, -3); loco.add(stack); const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.35, 20), new THREE.MeshBasicMaterial({ color: "#fff6c0", toneMapped: false })); lamp.position.set(0, 2.8, -4.52); lamp.rotation.y = PI; loco.add(lamp);
    for (const z of [-3, 0, 3]) for (const x of [-0.72, 0.72]) { const w = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.2, 18), mat("#2a2a2e", { metalness: 0.8 })); w.rotation.z = PI / 2; w.position.set(x, 0.55, z); loco.add(w); wheels.push(w); } }
  // scenery that recycles: poles, trees, hills; plus fixed objects at track coordinates (tunnels, stations)
  const LOOP = 240, rec = [];
  const poleM = mat("#4a3a2a", { roughness: 0.9 });
  for (let i = 0; i < 10; i++) { const p = new THREE.Group(); const post = mesh(new THREE.CylinderGeometry(0.1, 0.13, 7, 8), poleM, true); post.position.y = 3.5; p.add(post); const bar = mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), poleM); bar.position.y = 6.6; p.add(bar); world.add(p); rec.push({ m: p, s: i * 24, x: -4.2 }); }
  const treeM = mat("#1a3a22", { roughness: 0.9 }), trunkM = mat("#3a2a1e");
  for (let i = 0; i < 26; i++) { const t = new THREE.Group(), h = 4 + hash(i * 3) * 5; const c = mesh(new THREE.ConeGeometry(1.2 + hash(i) * 1.0, h, 9), treeM, true); c.position.y = h / 2 + 1; t.add(c); const tr = mesh(new THREE.CylinderGeometry(0.2, 0.25, 1.2, 6), trunkM); tr.position.y = 0.6; t.add(tr); world.add(t); const side = i % 2 ? 1 : -1; rec.push({ m: t, s: hash(i * 11) * LOOP, x: side * (7 + hash(i * 5) * 22) }); }
  const hillM = mat("#0f1a18", { roughness: 1 });
  for (let i = 0; i < 8; i++) { const hl = mesh(new THREE.SphereGeometry(12 + hash(i) * 10, 16, 10), hillM); hl.scale.y = 0.45; G.add(hl); rec.push({ m: hl, s: i * 30, x: (i % 2 ? 1 : -1) * (55 + hash(i * 7) * 20), far: 0.25 }); }
  const fixed = [];
  const tunnel = (s, len = 40) => { const g = new THREE.Group(); const stoneM = mat("#3a3a40", { roughness: 0.95 });
    for (const x of [-3.0, 3.0]) { const w = mesh(new THREE.BoxGeometry(1.0, 6.5, len), stoneM); w.position.set(x, 3.25, -len / 2); g.add(w); } const top = mesh(new THREE.BoxGeometry(7, 1.0, len), stoneM); top.position.set(0, 6.7, -len / 2); g.add(top);
    const face = mesh(new THREE.BoxGeometry(22, 14, 1.0), mat("#2e3a2e", { roughness: 1 })); face.position.set(0, 7, 0.4); g.add(face); const hole = mesh(new THREE.BoxGeometry(5.0, 6.2, 1.1), mat("#000000")); hole.position.set(0, 3.1, 0.45); g.add(hole); g.children[g.children.length - 1].visible = false;
    face.geometry = (() => { const sh = new THREE.Shape(); sh.moveTo(-11, 0); sh.lineTo(-2.5, 0); sh.lineTo(-2.5, 4.4); sh.absarc(0, 4.4, 2.5, PI, 0, true); sh.lineTo(2.5, 0); sh.lineTo(11, 0); sh.lineTo(11, 14); sh.lineTo(-11, 14); sh.lineTo(-11, 0); return new THREE.ExtrudeGeometry(sh, { depth: 1.0, bevelEnabled: false, curveSegments: 24 }); })(); face.position.set(0, 0, -0.5);
    const hill = mesh(new THREE.SphereGeometry(18, 20, 12), mat("#1a2a1e", { roughness: 1 })); hill.scale.set(1.2, 0.6, (len + 10) / 36); hill.position.set(0, 2, -len / 2); g.add(hill); hill.material.side = THREE.FrontSide;
    world.add(g); fixed.push({ m: g, s, x: 0 }); return g; };
  const stops = [];
  const addStop = (s, name, col = "#5ab8ff") => { const g = new THREE.Group(); const pl = mesh(new THREE.BoxGeometry(4, 1.1, 30), mat("#8a8a90", { roughness: 0.8 }), true); pl.position.set(4.3, 0.55, 0); g.add(pl);
    const edge = mesh(new THREE.BoxGeometry(0.3, 0.02, 30), mat("#ffd23a")); edge.position.set(2.45, 1.11, 0); g.add(edge);
    for (const z of [-9, 0, 9]) { const p = mesh(new THREE.CylinderGeometry(0.1, 0.1, 4, 8), mat("#333")); p.position.set(5.6, 3.1, z); g.add(p); const l = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.15, 0.5), new THREE.MeshBasicMaterial({ color: "#fff0c0", toneMapped: false })); l.position.set(5.2, 5.1, z); g.add(l); }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.3), new THREE.MeshBasicMaterial({ map: canvasTex(600, 130, (gg, w, h) => { gg.fillStyle = col; gg.fillRect(0, 0, w, h); gg.fillStyle = "#ffffff"; gg.font = "900 74px Inter"; gg.textAlign = "center"; gg.fillText(name, w / 2, 92); }), toneMapped: false })); sg.position.set(5.55, 4.3, 0); sg.rotation.y = -PI / 2; g.add(sg);
    const roof = mesh(new THREE.BoxGeometry(3.6, 0.2, 22), mat("#2a2a30")); roof.position.set(5.2, 5.4, 0); g.add(roof);
    const light = new THREE.PointLight("#fff0c0", 0, 26, 1.2); light.position.set(4.5, 4.6, 0); g.add(light);
    world.add(g); const st = { m: g, s, x: 0, light }; fixed.push(st); stops.push(st); return st; };
  let lastD = 0;
  const setDist = (d, dFront = d) => {
    lastD = d; grassT.offset.y = d / (320 / 24) * 1; tieT.offset.y = d / 1.6;
    for (const r of rec) { let z = ((r.s - d * (r.far ?? 1)) % LOOP + LOOP) % LOOP; z = 40 - z; r.m.position.set(TX + r.x, r.far ? -3 : 0, z); }
    for (const f of fixed) { const z = d - f.s; f.m.visible = z > -260 && z < 120; f.m.position.set(TX + f.x, 0, z); }
    // front section (loco + front car) pulls away once uncoupled
    const off = d - dFront; cars[2].g.position.z = cars[2].z0 + off; cars[1].g.position.z = cars[1].z0 + off; loco.position.z = -23.5 + off;
    wheels.forEach((w, i) => (w.rotation.x = -(i > 3 ? dFront : d) / 0.45));
  };
  return { group: G, T, cars, loco, setDist, addStop, tunnel, stops, wheels };
}

/* EP43 environment upgrade: CONSTRUCTION SITE kit — night site with a half-built steel frame, a tower crane with a working hook,
   floodlights, fences, cones, a cement mixer and a porta-potty.
   makeConstruction({x}) -> {group, K(x,y,z), crane:{slew (group, rotate y), trolley (group, move x), hook (group), cable, setHook(slew, reach, drop)}, potty, door, frame, flood[]} */
function makeConstruction(o = {}) {
  const KX = o.x ?? -11200, K = (x, y, z) => V(KX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (par, w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(x, y, z); par.add(b); return b; };
  const dirtT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#4a3e30"; g.fillRect(0, 0, w, w); for (let i = 0; i < 1600; i++) { g.fillStyle = ["#5a4a38", "#3a3026", "#6a5a44", "#2e261e"][i % 4]; g.fillRect(hash(i) * w, hash(i * 3) * w, 2 + hash(i * 7) * 5, 2 + hash(i * 9) * 4); } for (let i = 0; i < 12; i++) { g.strokeStyle = "rgba(20,15,10,0.35)"; g.lineWidth = 6; g.beginPath(); g.moveTo(0, hash(i) * w); g.lineTo(w, hash(i * 5) * w); g.stroke(); } });
  dirtT.wrapS = dirtT.wrapT = THREE.RepeatWrapping; dirtT.repeat.set(10, 10);
  const ground = mesh(new THREE.PlaneGeometry(90, 90), mat("#ffffff", { map: dirtT, roughness: 1 })); ground.rotation.x = -PI / 2; ground.position.copy(K(0, 0, 0)); ground.receiveShadow = true; G.add(ground);
  // steel frame building (x -12..0, z -14..-4), 4 floors of 3.6 m
  const frame = new THREE.Group(); frame.position.copy(K(0, 0, 0)); G.add(frame);
  const steelM = mat("#c0502a", { roughness: 0.6, metalness: 0.4 }), slabM = mat("#8a8a88", { roughness: 0.9 });
  for (let f = 0; f <= 4; f++) { const y = f * 3.6; for (const x of [-12, -8, -4, 0]) for (const z of [-14, -9, -4]) { if (f < 4) bx(frame, 0.3, 3.6, 0.3, x, y + 1.8, z, steelM, true); }
    if (f > 0) { for (const z of [-14, -9, -4]) bx(frame, 12.3, 0.3, 0.3, -6, y, z, steelM, true); for (const x of [-12, -8, -4, 0]) bx(frame, 0.3, 0.3, 10.3, x, y, -9, steelM, true); }
    if (f === 1 || f === 2) bx(frame, 12, 0.2, 10, -6, y - 0.05, -9, slabM, true); }
  // the safe on the 2nd floor slab
  const safe = new THREE.Group(); frame.add(safe); safe.position.set(-6, 7.2, -6.0);
  { bx(safe, 1.4, 1.6, 1.2, 0, 0.8, 0, mat("#2a2e36", { metalness: 0.7, roughness: 0.35 }), true); const dial = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 20), mat("#c8ccd6", { metalness: 1, roughness: 0.2 })); dial.rotation.x = PI / 2; dial.position.set(0, 0.9, 0.62); safe.add(dial); }
  // tower crane at (6, -6): mast, jib along +x/-x, counter-jib, cab, trolley + hook
  const craneM = mat("#ffc21a", { roughness: 0.5, metalness: 0.3 });
  const crane = new THREE.Group(); crane.position.copy(K(6, 0, -6)); G.add(crane);
  const lattice = (par, len, axis, x, y, z, w = 1.2) => { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); const n = Math.round(len / 1.5);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const m = axis === "y" ? bx(g, 0.12, len, 0.12, a * w / 2, len / 2, b * w / 2, craneM) : bx(g, len, 0.12, 0.12, len / 2, a * w / 2, b * w / 2, craneM); }
    for (let i = 0; i < n; i++) { const t = (i + 0.5) * 1.5; for (const b of [-1, 1]) { const d = axis === "y" ? bx(g, 0.06, 1.9, 0.06, 0, t, b * w / 2, craneM) : bx(g, 1.9, 0.06, 0.06, t, 0, b * w / 2, craneM); d.rotation[axis === "y" ? "z" : "z"] = (i % 2 ? 1 : -1) * 0.68; } } return g; };
  lattice(crane, 24, "y", 0, 0, 0);
  const slew = new THREE.Group(); slew.position.y = 24; crane.add(slew);
  const jib = lattice(slew, 26, "x", 0, 0.6, 0); const cjib = lattice(slew, 8, "x", -8, 0.6, 0); bx(slew, 2.4, 2.0, 2.0, -6.5, -0.6, 0, mat("#9a9a9a", { roughness: 0.8 }), true);
  bx(slew, 0.2, 5, 0.2, 0, 2.5, 0, craneM); const cab = bx(slew, 1.6, 1.6, 1.6, 0.6, -0.6, 1.4, mat("#ffc21a", { roughness: 0.4 }), true);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.9), new THREE.MeshBasicMaterial({ color: "#a8e0ff", transparent: true, opacity: 0.5 })); win.position.set(1.41, -0.5, 1.4); win.rotation.y = PI / 2; slew.add(win);
  const trolley = new THREE.Group(); slew.add(trolley); bx(trolley, 1.0, 0.3, 1.0, 0, 0.0, 0, mat("#333"));
  const cable = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6), mat("#222")); G.add(cable);
  const hook = new THREE.Group(); G.add(hook); bx(hook, 0.8, 0.5, 0.5, 0, 0.2, 0, mat("#ffc21a")); const hk = mesh(new THREE.TorusGeometry(0.25, 0.07, 8, 16, PI * 1.4), mat("#555", { metalness: 0.9, roughness: 0.3 })); hk.position.y = -0.3; hook.add(hk);
  const setHook = (sl, reach, drop, swing = 0) => { slew.rotation.y = sl; trolley.position.set(reach, 0.0, 0); slew.updateMatrixWorld(true); const top = trolley.getWorldPosition(V()); const end = top.clone().add(V(S(swing) * drop * 0.25, -drop, C(swing * 1.3) * 0 + S(swing * 0.7) * drop * 0.12)); hook.position.copy(end); hook.rotation.set(0, sl, 0); cable.position.copy(top).lerp(end, 0.5); cable.scale.set(1, top.distanceTo(end), 1); cable.quaternion.setFromUnitVectors(V(0, 1, 0), end.clone().sub(top).normalize()); return end; };
  // porta-potty
  const potty = new THREE.Group(); potty.position.copy(K(-2, 0, 4)); G.add(potty);
  { const pm = mat("#2a7ad8", { roughness: 0.6 }); bx(potty, 1.3, 2.4, 1.3, 0, 1.2, 0, pm, true); const roof = mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.2, 4), mat("#e8e8e8")); roof.rotation.y = PI / 4; roof.position.y = 2.5; potty.add(roof);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.25), new THREE.MeshBasicMaterial({ map: canvasTex(160, 50, (g, w, h) => { g.fillStyle = "#c0303a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 30px Inter"; g.textAlign = "center"; g.fillText("OCCUPIED", w / 2, 36); }) })); sg.position.set(0, 2.05, 0.66); potty.add(sg); sg.name = "occ";
    const seat = bx(potty, 0.8, 0.6, 0.7, 0, 0.3, -0.2, mat("#eeeeee")); }
  const door = new THREE.Group(); door.position.set(0.62, 0, 0.66); potty.add(door); bx(door, 1.22, 2.3, 0.06, -0.61, 1.2, 0, mat("#2f86e8", { roughness: 0.6 }), true);
  // fence + signs + cones + mixer + floodlights
  const fenceM = mat("#c8c8c8", { metalness: 0.7, roughness: 0.4 });
  for (let i = -8; i <= 8; i++) { const p = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), fenceM); p.position.copy(K(i * 2.2, 1.1, 14)); G.add(p); }
  const mesh2 = new THREE.Mesh(new THREE.PlaneGeometry(35, 2.0), new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = "#cfcfcf"; g.lineWidth = 2; for (let i = -w; i < w * 2; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + w, w); g.stroke(); g.beginPath(); g.moveTo(i + w, 0); g.lineTo(i, w); g.stroke(); } }), transparent: true, side: THREE.DoubleSide, roughness: 0.6 })); mesh2.material.map.wrapS = mesh2.material.map.wrapT = THREE.RepeatWrapping; mesh2.material.map.repeat.set(20, 1.2); mesh2.position.copy(K(0, 1.1, 14)); G.add(mesh2);
  const danger = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.0), new THREE.MeshBasicMaterial({ map: canvasTex(240, 100, (g, w, h) => { g.fillStyle = "#ffd21a"; g.fillRect(0, 0, w, h); g.fillStyle = "#111"; g.font = "900 40px Inter"; g.textAlign = "center"; g.fillText("HARD HAT", w / 2, 44); g.fillText("AREA", w / 2, 88); }) })); danger.position.copy(K(-3, 1.3, 13.9)); danger.rotation.y = PI; G.add(danger);
  for (let i = 0; i < 7; i++) { const c = mesh(new THREE.ConeGeometry(0.22, 0.7, 14), mat("#ff6a1a"), true); c.position.copy(K(-6 + i * 2.4 + hash(i) * 0.6, 0.35, 9 + hash(i * 3) * 2)); G.add(c); }
  const mixer = new THREE.Group(); mixer.position.copy(K(-9, 0, 6)); mixer.rotation.y = 0.5; G.add(mixer);
  { bx(mixer, 2.4, 1.2, 6.5, 0, 1.0, 0, mat("#e8e8e8", { roughness: 0.5 }), true); bx(mixer, 2.4, 1.6, 1.8, 0, 2.2, 2.4, mat("#2a6ad8", { roughness: 0.4 }), true); const dr = mesh(new THREE.CylinderGeometry(1.1, 0.7, 3.6, 18), mat("#ff8a1a", { roughness: 0.5 }), true); dr.rotation.x = PI / 2 - 0.3; dr.position.set(0, 2.8, -1.0); mixer.add(dr); for (const z of [-2.2, 0.2, 2.4]) for (const x of [-1.15, 1.15]) { const w = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 16), mat("#1a1a1e")); w.rotation.z = PI / 2; w.position.set(x, 0.5, z); mixer.add(w); } }
  const flood = [];
  for (const [x, z, ry] of [[10, 10, -2.4], [-14, 10, 2.4]]) { const t = new THREE.Group(); t.position.copy(K(x, 0, z)); G.add(t); bx(t, 0.2, 8, 0.2, 0, 4, 0, mat("#888")); const head = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 0.2), new THREE.MeshBasicMaterial({ color: "#fff6d8", toneMapped: false })); head.position.set(0, 8, 0); head.rotation.y = ry; t.add(head);
    const L = new THREE.SpotLight("#fff0d0", 120, 60, 0.75, 0.5, 1.3); L.position.copy(K(x, 8, z)); L.target.position.copy(K(-3, 0, -3)); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); scene.add(L, L.target); flood.push(L); }
  return { group: G, K, crane: { group: crane, slew, trolley, hook, cable, setHook }, safe, potty, door, frame, flood };
}

/* EP46 environment: supermarket. makeSupermarket({x}) -> {group, K, produce, crates, checkout, doors, lamps, setNight(k)}
   Hall 26 x 32 m (x -13..13, z -16..16), 5.2 m ceiling with fluorescent strips; four aisles of shelves (x -7.5, -2.5, 2.5, 7.5; z -14..-3)
   with instanced product boxes and hanging aisle signs; produce section (z 0..7) of tilted crates full of fruit; two checkouts at z 10.5;
   sliding glass entrance at z 16. Our heroes are fruit, so the produce section is where they hide. */
function makeSupermarket(o = {}) {
  const KX = o.x ?? -12000, K = (x, y, z) => V(KX + x, y, z), G = new THREE.Group(); G.position.copy(K(0, 0, 0)); scene.add(G);
  const bx = (par, w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(x, y, z); par.add(b); return b; };
  const tileT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#e8e6e0"; g.fillRect(0, 0, w, w); g.fillStyle = "#d6d2ca"; g.fillRect(0, 0, w / 2, w / 2); g.fillRect(w / 2, w / 2, w / 2, w / 2); g.strokeStyle = "#bdb8ae"; g.lineWidth = 3; g.strokeRect(0, 0, w, w); g.strokeRect(0, 0, w / 2, w / 2); g.strokeRect(w / 2, w / 2, w / 2, w / 2); });
  tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(13, 16);
  const floor = mesh(new THREE.PlaneGeometry(26, 32), mat("#ffffff", { map: tileT, roughness: 0.35, clearcoat: 0.4 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; G.add(floor);
  const wallM = mat("#f2efe8", { roughness: 0.9 }), trimM = mat("#2a8a4a", { roughness: 0.6 });
  bx(G, 26, 5.4, 0.3, 0, 2.7, -16, wallM); bx(G, 0.3, 5.4, 32, -13, 2.7, 0, wallM); bx(G, 0.3, 5.4, 32, 13, 2.7, 0, wallM);
  bx(G, 26, 0.6, 0.32, 0, 0.3, -15.98, trimM); bx(G, 0.32, 0.6, 32, -12.98, 0.3, 0, trimM); bx(G, 0.32, 0.6, 32, 12.98, 0.3, 0, trimM);
  const ceil = mesh(new THREE.PlaneGeometry(26, 32), mat("#d8d8d4", { roughness: 1 })); ceil.rotation.x = PI / 2; ceil.position.y = 5.3; G.add(ceil);
  // front wall with the glass entrance
  bx(G, 9, 5.4, 0.3, -8.5, 2.7, 16, wallM); bx(G, 9, 5.4, 0.3, 8.5, 2.7, 16, wallM); bx(G, 8, 2.2, 0.3, 0, 4.3, 16, wallM);
  const glassM = mat("#9ad8ff", { roughness: 0.05, transparent: true, opacity: 0.28, metalness: 0.2 });
  const doors = [bx(G, 4, 3.2, 0.08, -2, 1.6, 16, glassM), bx(G, 4, 3.2, 0.08, 2, 1.6, 16, glassM)];
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.2), new THREE.MeshBasicMaterial({ map: canvasTex(700, 120, (g, w, h) => { g.fillStyle = "#2a8a4a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; g.font = "italic 900 84px Inter"; g.textAlign = "center"; g.fillText("SUPER FRESH", w / 2, 92); }), toneMapped: false }));
  sign.position.set(0, 4.4, 15.82); sign.rotation.y = PI; G.add(sign);
  // fluorescent strips
  const lamps = [], lampM = new THREE.MeshBasicMaterial({ color: "#f4fbff", toneMapped: false });
  for (let x = -9; x <= 9; x += 6) for (let z = -13; z <= 13; z += 5.2) { const l = bx(G, 0.35, 0.06, 3.2, x, 5.22, z, lampM); lamps.push(l); }
  const fill = []; for (const [x, z] of [[-6, -8], [6, -8], [-6, 4], [6, 4], [0, 11]]) { const p = new THREE.PointLight("#eaf4ff", 18, 16, 1.3); p.position.copy(K(x, 4.8, z)); scene.add(p); fill.push(p); }
  // aisles: shelves with instanced products
  const shelfM = mat("#d8dce4", { roughness: 0.5, metalness: 0.3 }), sideM = mat("#c0303a", { roughness: 0.6 });
  const prodGeo = new THREE.BoxGeometry(1, 1, 1), PALS = [["#ff5a3a", "#ffd23a", "#3a8aff", "#ffffff"], ["#7a3ac8", "#ff8a1a", "#2ac85a", "#ff4f8a"], ["#e8d24a", "#c8a06a", "#ff3a3a", "#5ab8ff"], ["#2ad8ff", "#ff2a8a", "#b8ff2a", "#1a1a2a"]];
  const SIGNS = ["1  SNACKS", "2  CEREAL", "3  ENERGY DRINKS", "4  CLEANING"];
  const aisles = [];
  [-7.5, -2.5, 2.5, 7.5].forEach((ax, ai) => {
    const S_ = new THREE.Group(); S_.position.set(ax, 0, -8.5); G.add(S_); aisles.push(S_);
    bx(S_, 1.3, 2.4, 11, 0, 1.2, 0, shelfM, true); for (const y of [0.15, 0.75, 1.35, 1.95]) for (const s of [-1, 1]) bx(S_, 0.5, 0.05, 11, s * 0.62, y, 0, shelfM);
    for (const z of [-5.55, 5.55]) bx(S_, 1.4, 2.5, 0.08, 0, 1.25, z, sideM);
    const n = 2 * 4 * 26, inst = new THREE.InstancedMesh(prodGeo, mat("#ffffff", { roughness: 0.5 }), n); let k = 0; const mtx = new THREE.Matrix4(), col = new THREE.Color();
    for (const s of [-1, 1]) for (let row = 0; row < 4; row++) for (let i = 0; i < 26; i++) { const hh = 0.3 + 0.18 * hash(ai * 999 + k), ww = 0.3 + 0.08 * hash(k * 3 + ai);
      mtx.compose(V(s * 0.66, 0.18 + row * 0.6 + hh / 2, -5.2 + i * 0.41), new THREE.Quaternion(), V(0.32, hh, ww)); inst.setMatrixAt(k, mtx); inst.setColorAt(k, col.set(PALS[ai][Math.floor(hash(k * 7 + ai * 13) * 4)])); k++; }
    inst.instanceMatrix.needsUpdate = true; inst.instanceColor.needsUpdate = true; inst.castShadow = false; S_.add(inst);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.6), new THREE.MeshBasicMaterial({ map: canvasTex(440, 120, (g, w, h) => { g.fillStyle = "#1a5a3a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; g.font = "900 52px Inter"; g.textAlign = "center"; g.fillText(SIGNS[ai], w / 2, 80); }), side: THREE.DoubleSide }));
    sg.position.set(0, 3.6, 5.6); S_.add(sg); bx(S_, 0.02, 1.4, 0.02, -0.8, 4.4, 5.6, shelfM); bx(S_, 0.02, 1.4, 0.02, 0.8, 4.4, 5.6, shelfM);
  });
  // produce section: tilted crate tables full of fruit
  const crateM = mat("#b8844a", { roughness: 0.9 }), crates = [];
  const FR = { orange: ["#ff8a1a", 0.13], apple: ["#d8282a", 0.12], lime: ["#6ad82a", 0.1], lemon: ["#ffe13a", 0.11], grape: ["#7a3ac8", 0.07], plum: ["#5a2a6a", 0.11] };
  const kinds = Object.keys(FR);
  [[-7, 2.4], [-2.4, 2.4], [2.4, 2.4], [7, 2.4], [-4.7, 5.8], [0, 5.8], [4.7, 5.8]].forEach(([x, z], ci) => {
    const C_ = new THREE.Group(); C_.position.set(x, 0, z); G.add(C_); crates.push(C_);
    bx(C_, 3.2, 0.9, 2.0, 0, 0.45, 0, crateM, true); const top = new THREE.Group(); top.position.y = 0.95; top.rotation.x = -0.18; C_.add(top);
    bx(top, 3.2, 0.1, 2.0, 0, 0, 0, crateM); for (const zz of [-1, 1]) bx(top, 3.2, 0.25, 0.06, 0, 0.12, zz, crateM);
    const kd = kinds[ci % kinds.length], [c, r] = FR[kd], fm = mat(c, { roughness: 0.45, clearcoat: 0.5 });
    const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), fm, 120); const mtx = new THREE.Matrix4(); let k = 0;
    for (let i = 0; i < 12 && k < 120; i++) for (let j = 0; j < 10 && k < 120; j++) { mtx.compose(V(-1.45 + i * 0.26 + 0.05 * hash(k), r + 0.06 + 0.04 * hash(k * 5), -0.85 + j * 0.19), new THREE.Quaternion(), V(r, r, r)); inst.setMatrixAt(k++, mtx); }
    top.add(inst);
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.35), new THREE.MeshBasicMaterial({ map: canvasTex(140, 70, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#c0303a"; g.font = "900 36px Inter"; g.textAlign = "center"; g.fillText("$0.99", w / 2, 48); }) }));
    tag.position.set(1.1, 0.6, 1.02); C_.add(tag);
  });
  const fsg = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.9), new THREE.MeshBasicMaterial({ map: canvasTex(600, 120, (g, w, h) => { g.fillStyle = "#ffd23a"; g.fillRect(0, 0, w, h); g.fillStyle = "#1a5a3a"; g.font = "italic 900 80px Inter"; g.textAlign = "center"; g.fillText("FRESH FRUIT", w / 2, 88); }), side: THREE.DoubleSide }));
  fsg.position.set(0, 3.9, 4); G.add(fsg);
  // checkouts
  const checkout = [];
  for (const x of [-5, 3]) { const Q = new THREE.Group(); Q.position.set(x, 0, 10.5); G.add(Q); checkout.push(Q);
    bx(Q, 3.6, 0.95, 0.9, 0, 0.47, 0, mat("#3a3e48", { roughness: 0.5 }), true); bx(Q, 2.6, 0.04, 0.6, -0.4, 0.97, 0, mat("#111114", { roughness: 0.6 }));
    const reg = bx(Q, 0.5, 0.35, 0.4, 1.3, 1.15, 0, mat("#22252c", { roughness: 0.4 })); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.25), new THREE.MeshBasicMaterial({ color: "#5affb0", toneMapped: false })); scr.position.set(1.3, 1.45, 0.05); scr.rotation.x = -0.3; Q.add(scr);
    const pole = bx(Q, 0.08, 2.4, 0.08, 1.7, 1.2, -0.4, shelfM); const lt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.1), new THREE.MeshBasicMaterial({ map: canvasTex(100, 100, (g, w, h) => { g.fillStyle = "#2a8a4a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 60px Inter"; g.textAlign = "center"; g.fillText(x < 0 ? "1" : "2", w / 2, 72); }), toneMapped: false })); lt.position.set(1.7, 2.5, -0.4); Q.add(lt); }
  const setNight = (k) => { fill.forEach((p) => (p.intensity = lerp(11, 2.5, k))); lampM.color.set(k > 0.5 ? "#5a6470" : "#f4fbff"); };
  return { group: G, K, crates, checkout, doors, lamps, fill, aisles, setNight };
}

/* ---------- EP49 environment upgrade: makeBeach — sunset beach with animated ocean waves, foam line, dunes, palms,
   lifeguard tower, umbrellas + towels, a sky dome with gradient + sun disc. update(t) moves the waves. ---------- */
function makeBeach(o = {}) {
  const KX = o.x ?? -14000, K = (x, y, z) => V(KX + x, y, z), G = new THREE.Group(); G.position.copy(K(0, 0, 0)); scene.add(G);
  const bx = (par, w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(x, y, z); par.add(b); return b; };
  // sand with gentle dunes + grain texture
  const sT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#e6c48c"; g.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${150 + 80 * hash(i)},${110 + 60 * hash(i + 3)},${60 + 40 * hash(i + 7)},0.35)`; g.fillRect(hash(i + 11) * w, hash(i + 13) * w, 1.5, 1.5); } });
  sT.wrapS = sT.wrapT = THREE.RepeatWrapping; sT.repeat.set(12, 12);
  const sg = new THREE.PlaneGeometry(70, 70, 90, 90); sg.rotateX(-PI / 2);
  const sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i); const dune = z < -6 ? (0.5 + 0.5 * S(x * 0.35 + 1.3) * C(z * 0.4)) * Math.min(1, (-6 - z) / 6) * 1.6 : 0; const shore = z > 10 ? -(z - 10) * 0.12 : 0; sp.setY(i, dune + shore + 0.04 * S(x * 2.1) * S(z * 1.7)); }
  sg.computeVertexNormals();
  const sand = mesh(sg, mat(o.sandCol ?? "#d8c4a0", { map: sT, roughness: 0.95 })); sand.receiveShadow = true; G.add(sand);
  // ocean: displaced plane, waves animate in update()
  const og = new THREE.PlaneGeometry(140, 60, 120, 50); og.rotateX(-PI / 2); og.translate(0, -0.25, 42);
  const oBase = Float32Array.from(og.attributes.position.array);
  const ocean = mesh(og, new THREE.MeshPhysicalMaterial({ color: o.seaCol ?? "#2f9ac0", emissive: "#0e4a6a", emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.05, clearcoat: 1, transparent: true, opacity: 0.95 })); G.add(ocean);
  const foamM = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.75 });
  const foams = []; for (let i = 0; i < 3; i++) { const f = mesh(new THREE.PlaneGeometry(140, 0.35 - i * 0.08), foamM.clone()); f.rotation.x = -PI / 2; G.add(f); foams.push(f); }
  // sky dome: vertical gradient + sun
  const skyT = canvasTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); (o.sky ?? [[0, "#2a2a6a"], [0.45, "#b24a7a"], [0.7, "#ff8a4a"], [0.85, "#ffc86a"], [1, "#ffd8a0"]]).forEach(([s, c]) => gr.addColorStop(s, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16, 0, PI * 2, 0, PI / 2 + 0.05), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, toneMapped: false })); G.add(sky);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(5, 40), new THREE.MeshBasicMaterial({ color: "#ffd890", fog: false })); sun.position.set(-10, 6, 110); sun.rotation.y = PI; G.add(sun);
  const sunL = new THREE.DirectionalLight("#ffb070", 2.2); sunL.position.copy(K(-10, 12, 60)); sunL.target.position.copy(K(0, 0, 0)); sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024); Object.assign(sunL.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 120 }); scene.add(sunL, sunL.target);
  // palms (curved trunk segments + drooping fronds)
  const trunkM = mat("#8a6a44", { roughness: 0.9 }), frondM = mat("#3f8a3a", { roughness: 0.7, side: THREE.DoubleSide }), cocoM = mat("#5a3a22", { roughness: 0.6 });
  const palms = [];
  const palm = (x, z, h = 6, lean = 0.25, ry = 0) => { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; G.add(p); let y = 0, dx = 0;
    for (let i = 0; i < 9; i++) { const k = i / 9, sh_ = mesh(new THREE.CylinderGeometry(0.18 - 0.06 * k, 0.22 - 0.06 * k, h / 9 + 0.05, 9), trunkM, true); dx = lean * h * k * k; sh_.position.set(dx, y + h / 18, 0); sh_.rotation.z = -lean * 2 * k; p.add(sh_); y += h / 9; }
    const top = new THREE.Group(); top.position.set(dx, y, 0); p.add(top);
    for (let i = 0; i < 9; i++) { const f = new THREE.Group(); f.rotation.y = i * (PI * 2 / 9) + hash(i + x) * 0.3; top.add(f); const fg = new THREE.PlaneGeometry(2.6, 0.55, 8, 1); const fp = fg.attributes.position; for (let j = 0; j < fp.count; j++) { const xx = fp.getX(j) + 1.3; fp.setX(j, xx); fp.setY(j, fp.getY(j) * (1 - xx / 2.8)); fp.setZ(j, -0.22 * xx * xx); } fg.computeVertexNormals(); const fr = mesh(fg, frondM, true); fr.rotation.x = -PI / 2; f.add(fr); f.userData.ph = hash(i * 3 + x) * 6; palms.push(f); }
    for (let i = 0; i < 3; i++) { const c = mesh(new THREE.SphereGeometry(0.17, 10, 8), cocoM); c.position.set(0.18 * C(i * 2.1), -0.2, 0.18 * S(i * 2.1)); top.add(c); }
    return p; };
  const palmList = (o.palms ?? [[-6, -3, 6.2, 0.22, 0.4], [-8.5, -1, 5.2, 0.3, 1.2], [7, -4, 6.8, 0.2, 2.6], [9.5, 1, 5.4, 0.28, 3.4], [-14, 4, 6, 0.3, 0.2], [15, 5, 6.4, 0.25, 2.0]]).map((a) => palm(...a));
  // lifeguard tower
  const wood = mat("#f0f0ea", { roughness: 0.7 }), red = mat("#d83a3a", { roughness: 0.6 });
  const tower = new THREE.Group(); tower.position.set(11, 0, 6); tower.rotation.y = -0.4; G.add(tower);
  for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) bx(tower, 0.14, 2.6, 0.14, x, 1.3, z, wood, true);
  bx(tower, 2.2, 0.12, 2.2, 0, 2.6, 0, wood, true); bx(tower, 2.0, 1.3, 2.0, 0, 3.3, -0.1, red, true); bx(tower, 2.5, 0.12, 2.5, 0, 4.0, 0, wood, true);
  const ltT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#d83a3a"; g.font = "900 40px Inter"; g.textAlign = "center"; g.fillText("LIFEGUARD", w / 2, 46); });
  const lt = mesh(new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshStandardMaterial({ map: ltT, roughness: 0.6 })); lt.position.set(0, 3.3, 0.91); tower.add(lt);
  // umbrellas + towels
  const umbs = (o.umbrellas ?? [[-4.5, 4.5, "#ff5a7a"], [5.2, 3.5, "#3a9aff"], [-11, 7, "#ffd23a"]]).map(([x, z, col], i) => { const u = new THREE.Group(); u.position.set(x, 0, z); u.rotation.z = 0.12; G.add(u); bx(u, 0.06, 2.4, 0.06, 0, 1.2, 0, wood); const cn = mesh(new THREE.ConeGeometry(1.5, 0.55, 12, 1, true), mat(col, { roughness: 0.6, side: THREE.DoubleSide }), true); cn.position.y = 2.45; u.add(cn);
    const tw = canvasTex(64, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; for (let k = 0; k < 6; k++) g.fillRect(0, k * 22, w, 9); }); const t_ = mesh(new THREE.PlaneGeometry(0.9, 1.8), new THREE.MeshStandardMaterial({ map: tw, roughness: 0.9 })); t_.rotation.x = -PI / 2; t_.rotation.z = 0.3 + i; t_.position.set(0.9, 0.06, 0.6); G.add(t_); t_.position.add(u.position).sub(V(0, 0, 0)); return u; });
  // a few shells / rocks
  for (let i = 0; i < 26; i++) { const r = mesh(new THREE.DodecahedronGeometry(0.08 + 0.12 * hash(i + 40)), mat(i % 3 ? "#cfc0a8" : "#f4e0d8", { roughness: 0.8 })); r.position.set((hash(i + 41) - 0.5) * 30, 0.05, 2 + hash(i + 42) * 7); G.add(r); }
  function update(t) {
    const p = og.attributes.position; for (let i = 0; i < p.count; i++) { const x = oBase[i * 3], z = oBase[i * 3 + 2]; p.setY(i, -0.25 + 0.12 * S(z * 0.8 - t * 1.6 + x * 0.05) + 0.06 * S(x * 0.3 + z * 0.4 + t * 1.1)); } p.needsUpdate = true; og.computeVertexNormals();
    foams.forEach((f, i) => { const ph = (t * 0.25 + i / 3) % 1; f.position.set(0, -0.12 + 0.2 * (1 - ph) - 0.0, 12.4 + ph * 3.0 - i * 0.2); f.position.y = Math.max(f.position.y, 0.03 - (f.position.z - 10) * 0.12 + 0.02); f.material.opacity = 0.75 * S(PI * ph); });
    palms.forEach((f) => { f.rotation.z = 0.05 * S(t * 1.4 + f.userData.ph); });
  }
  return { group: G, K, ocean, sun, sunL, sky, palms: palmList, tower, umbrellas: umbs, update };
}

/* ---------- EP51 environment upgrade: night funfair kit — Ferris wheel (rotating rims + spokes, upright swinging gondolas,
   one gold "cash" gondola with roof + sliding door), bulb lights, striped game booths, string lights, starry night sky. ---------- */
function makeFunfair(o = {}) {
  const KX = o.x ?? -15000, K = (x, y, z) => V(KX + x, y, z), G = new THREE.Group(); G.position.copy(K(0, 0, 0)); scene.add(G);
  const bx = (par, w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(x, y, z); par.add(b); return b; };
  const cyl = (par, a, b, r, m) => { const d = b.clone().sub(a), L = d.length(); const c = mesh(new THREE.CylinderGeometry(r, r, L, 8), m); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); par.add(c); return c; };
  // ground: dark asphalt with confetti specks
  const gT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#2a2632"; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { g.fillStyle = ["#ff5a7a", "#ffd23a", "#3ad0ff", "#8aff7a", "#ffffff"][i % 5]; g.globalAlpha = 0.25; g.fillRect(hash(i + 3) * w, hash(i + 5) * w, 2, 2); } g.globalAlpha = 1; });
  gT.wrapS = gT.wrapT = THREE.RepeatWrapping; gT.repeat.set(14, 14);
  const ground = mesh(new THREE.PlaneGeometry(120, 120), mat("#3a3542", { map: gT, roughness: 0.85 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; G.add(ground);
  // night sky + stars
  const skyT = canvasTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#05061a"); gr.addColorStop(0.55, "#1a1446"); gr.addColorStop(0.85, "#4a2a6a"); gr.addColorStop(1, "#8a4a7a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16, 0, PI * 2, 0, PI / 2 + 0.05), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, toneMapped: false })); G.add(sky);
  { const n = 500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = hash(i) * PI * 2, e = 0.15 + hash(i + 1) * 1.3; p[i * 3] = 140 * C(a) * C(e); p[i * 3 + 1] = 140 * S(e); p[i * 3 + 2] = 140 * S(a) * C(e); } const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.BufferAttribute(p, 3)); G.add(new THREE.Points(gg, new THREE.PointsMaterial({ color: "#ffffff", size: 0.5, fog: false }))); }
  // distant city skyline silhouette with lit windows
  const cityT = canvasTex(1024, 128, (g, w, h) => { g.clearRect(0, 0, w, h); for (let x = 0; x < w; ) { const bw = 20 + hash(x) * 50, bh = 30 + hash(x + 1) * 90; g.fillStyle = "#14102a"; g.fillRect(x, h - bh, bw, bh); g.fillStyle = "#ffd890"; for (let yy = h - bh + 6; yy < h - 4; yy += 9) for (let xx = x + 4; xx < x + bw - 4; xx += 8) if (hash(xx * 7 + yy) > 0.6) g.fillRect(xx, yy, 3, 4); x += bw + 2; } });
  const city = new THREE.Mesh(new THREE.CylinderGeometry(110, 110, 22, 48, 1, true), new THREE.MeshBasicMaterial({ map: cityT, transparent: true, side: THREE.BackSide, fog: false })); cityT.wrapS = THREE.RepeatWrapping; cityT.repeat.set(3, 1); city.position.y = 10; G.add(city);
  // bulbs: two instanced sets that blink in turn (chase lights)
  const bulbG = new THREE.SphereGeometry(0.09, 8, 6);
  const bulbA = new THREE.MeshBasicMaterial({ color: new THREE.Color(o.bulb ?? "#ffd27a").multiplyScalar(1.6) }), bulbB = bulbA.clone();
  const bulbSets = [[], []];
  const addBulb = (par, x, y, z, i) => bulbSets[i % 2].push([par, x, y, z]);
  // Ferris wheel
  const W = o.wheel ?? { x: 0, y: 12.4, z: -3, r: 9, n: 12 };
  const wheel = new THREE.Group(); wheel.position.set(W.x, W.y, W.z); G.add(wheel);
  const rotor = new THREE.Group(); wheel.add(rotor);
  const steel = mat("#e8e8f0", { metalness: 0.6, roughness: 0.35 }), red = mat("#d83a4a", { roughness: 0.5 });
  for (const zz of [-1.3, 1.3]) {
    const rim = mesh(new THREE.TorusGeometry(W.r, 0.12, 8, 72), steel); rim.position.z = zz; rotor.add(rim);
    const rim2 = mesh(new THREE.TorusGeometry(W.r * 0.55, 0.07, 6, 48), steel); rim2.position.z = zz; rotor.add(rim2);
    for (let i = 0; i < W.n; i++) { const a = (i + 0.5) / W.n * PI * 2; cyl(rotor, V(0, 0, zz), V(W.r * S(a), W.r * C(a), zz), 0.06, steel); }
    for (let i = 0; i < 72; i++) { const a = i / 72 * PI * 2; addBulb(rotor, (W.r + 0.16) * S(a), (W.r + 0.16) * C(a), zz + Math.sign(zz) * 0.1, i); }
    for (let i = 0; i < W.n; i++) { const a = (i + 0.5) / W.n * PI * 2; for (let k = 1; k < 7; k++) addBulb(rotor, W.r * k / 7.5 * S(a), W.r * k / 7.5 * C(a), zz + Math.sign(zz) * 0.08, k + i); }
  }
  const hub = mesh(new THREE.CylinderGeometry(0.7, 0.7, 3.2, 20), red); hub.rotation.x = PI / 2; wheel.add(hub);
  // A-frame legs (static)
  for (const zz of [-1.9, 1.9]) for (const sx of [-1, 1]) cyl(G, V(W.x + sx * 6.5, 0, W.z + zz), V(W.x, W.y, W.z + zz * 0.95), 0.22, steel);
  bx(G, 16, 0.4, 5, W.x, 0.2, W.z, mat("#4a4458", { roughness: 0.8 }), true); // platform
  // gondolas
  const PIV = 2.9, GZ = o.gz ?? 2.3, gondCols = o.gondCols ?? ["#ff5a7a", "#3ab0ff", "#ffd23a", "#7ae07a", "#b07aff", "#ff9a3a"];
  const gondolas = [];
  for (let i = 0; i < W.n; i++) {
    const gold = i === (o.goldIndex ?? 1);
    const gm = gold ? new THREE.MeshPhysicalMaterial({ color: "#e8b232", metalness: 0.7, roughness: 0.35, clearcoat: 0.6 }) : mat(gondCols[i % gondCols.length], { roughness: 0.45 });
    const gr = new THREE.Group(); G.add(gr); const tub = new THREE.Group(); gr.add(tub); tub.position.y = -PIV;
    bx(tub, 3.4, 0.12, 1.6, 0, 0.06, 0, gm, true);
    bx(tub, 3.4, 0.8, 0.1, 0, 0.45, 0.8, gm, true); bx(tub, 3.4, 0.8, 0.1, 0, 0.45, -0.8, gm, true);
    bx(tub, 0.1, 0.8, 1.6, -1.7, 0.45, 0, gm, true); bx(tub, 0.1, 0.8, 1.6, 1.7, 0.45, 0, gm, true);
    bx(tub, 3.6, 0.1, 0.18, 0, 0.88, 0.82, mat("#ffffff", { roughness: 0.4 })); // trim
    for (const sx of [-1, 1]) cyl(tub, V(sx * 1.72, 0.85, 0), V(sx * 0.5, PIV, 0), 0.05, steel);
    cyl(tub, V(-0.5, PIV, -0.4), V(0.5, PIV, -0.4), 0.06, steel);
    const bar = mesh(new THREE.CylinderGeometry(0.08, 0.08, GZ - 0.9, 8), steel); bar.rotation.x = PI / 2; bar.position.set(0, PIV, -(GZ - 0.9) / 2 - 0.4); tub.add(bar);
    let door = null;
    if (gold) {
      bx(tub, 3.5, 0.12, 1.7, 0, 2.55, 0, gm, true);
      for (const sx of [-1.7, 1.7]) for (const sz of [-0.8, 0.8]) bx(tub, 0.08, 1.7, 0.08, sx, 1.7, sz, gm);
      bx(tub, 3.4, 1.65, 0.06, 0, 1.72, -0.78, gm);
      door = new THREE.Group(); door.position.set(0, 1.62, 0.84); tub.add(door);
      const dT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = "#c8921a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffe08a"; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#fff4c8"; g.font = "900 72px Inter"; g.textAlign = "center"; g.fillText("$ CASH $", w / 2, 88); });
      const dm = new THREE.MeshPhysicalMaterial({ map: dT, metalness: 0.5, roughness: 0.4 });
      for (const sx of [-0.85, 0.85]) { const p = mesh(new THREE.BoxGeometry(1.7, 1.85, 0.06), dm); p.position.x = sx; p.userData.x0 = sx; door.add(p); }
    }
    gondolas.push({ group: gr, tub, gold, door, swing: 0 });
  }
  // bulbs into instanced meshes (wheel bulbs live in rotor space)
  const inst = bulbSets.map((set, k) => { const im = new THREE.InstancedMesh(bulbG, k ? bulbB : bulbA, set.length); const m4 = new THREE.Matrix4(); set.forEach(([, x, y, z], i) => { m4.makeTranslation(x, y, z); im.setMatrixAt(i, m4); }); rotor.add(im); return im; });
  // booths
  const booths = [];
  const booth = (x, z, ry, col, label) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; G.add(b); booths.push(b);
    const sT = canvasTex(128, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffffff" : col; g.fillRect(i * w / 8, 0, w / 8, h); } });
    const roof = mesh(new THREE.ConeGeometry(2.4, 1.1, 4, 1, true), new THREE.MeshStandardMaterial({ map: sT, roughness: 0.6, side: THREE.DoubleSide }), true); roof.rotation.y = PI / 4; roof.position.y = 3.3; b.add(roof);
    for (const [px, pz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) bx(b, 0.1, 2.8, 0.1, px, 1.4, pz, mat("#ffffff"));
    bx(b, 3.3, 1.0, 0.6, 0, 0.5, 1.4, mat(col, { roughness: 0.5 }), true); bx(b, 3.3, 2.6, 0.1, 0, 1.3, -1.6, mat("#2a2238"));
    const lT = canvasTex(512, 96, (g, w, h) => { g.fillStyle = "#1a1228"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffe14a"; g.font = "italic 900 64px Inter"; g.textAlign = "center"; g.fillText(label, w / 2, 70); });
    const sg = mesh(new THREE.PlaneGeometry(3.0, 0.56), new THREE.MeshBasicMaterial({ map: lT, toneMapped: false })); sg.position.set(0, 2.7, 1.62); b.add(sg);
    for (let i = 0; i < 9; i++) addBoothBulb(b, -1.5 + i * 0.375, 2.35, 1.65, i);
    // prizes: plush balls on the back wall
    for (let i = 0; i < 6; i++) { const p = mesh(new THREE.SphereGeometry(0.22, 12, 10), mat(["#ff8ab0", "#8ad0ff", "#ffe08a", "#a0ff9a"][i % 4], { roughness: 0.9 })); p.position.set(-1.2 + (i % 3) * 1.2, 1.3 + Math.floor(i / 3) * 0.6, -1.4); b.add(p); }
    return b; };
  const boothBulbs = []; const addBoothBulb = (par, x, y, z, i) => { const m = mesh(bulbG, i % 2 ? bulbB : bulbA); m.position.set(x, y, z); par.add(m); boothBulbs.push(m); };
  (o.booths ?? [[-9, 4, 0.5, "#ff3a6a", "RING TOSS"], [9.5, 4.5, -0.55, "#3a9aff", "COTTON CANDY"], [-14, -2, 0.9, "#ffb02a", "DUCK POND"], [15, -1, -0.9, "#8a4aff", "HIGH STRIKER"]]).forEach((a) => booth(...a));
  // string lights on poles across the midway
  const poles = o.poles ?? [[-6, 9], [6, 9], [-11, 12], [11, 12]];
  poles.forEach(([x, z]) => bx(G, 0.14, 4.6, 0.14, x, 2.3, z, mat("#2a2a34")));
  const strand = (a, b, n = 16) => { for (let i = 0; i <= n; i++) { const k = i / n, p = a.clone().lerp(b, k); p.y -= 0.9 * S(PI * k); const m = mesh(bulbG, i % 2 ? bulbB : bulbA); m.position.copy(p); G.add(m); } };
  strand(V(-6, 4.5, 9), V(6, 4.5, 9)); strand(V(-11, 4.5, 12), V(-6, 4.5, 9), 10); strand(V(6, 4.5, 9), V(11, 4.5, 12), 10); strand(V(-6, 4.5, 9), V(W.x - 5, 6, W.z + 1.9), 14); strand(V(6, 4.5, 9), V(W.x + 5, 6, W.z + 1.9), 14);
  // warm lights
  const glowL = new THREE.PointLight("#ffb060", 30, 22, 2); glowL.position.copy(K(0, 5, 6)); scene.add(glowL);
  const wheelL = new THREE.PointLight("#ff7ab0", 40, 30, 2); wheelL.position.copy(K(W.x, W.y, W.z + 5)); scene.add(wheelL);
  let rotNow = 0;
  const pivotLocal = (i, rot) => { const a = rot + i / W.n * PI * 2; return V(W.x + W.r * S(a), W.y + W.r * C(a), W.z); };
  function update(t, rot = 0, swingK = 0) {
    rotNow = rot; rotor.rotation.z = -rot;
    gondolas.forEach((g, i) => { const p = pivotLocal(i, rot); g.group.position.copy(p).add(V(0, 0, GZ)); g.group.rotation.z = swingK * 0.12 * S(t * 3.1 + i) * Math.exp(-0) + 0.015 * S(t * 1.3 + i); });
    const on = Math.floor(t * 3) % 2; bulbA.color.set(o.bulb ?? "#ffd27a").multiplyScalar(on ? 1.25 : 0.7); bulbB.color.set(o.bulb ?? "#ffd27a").multiplyScalar(on ? 0.7 : 1.25);
  }
  const floorOf = (i) => { const g = gondolas[i]; g.group.updateMatrixWorld(true); return g.tub.localToWorld(V(0, 0.12, 0)); };
  update(0, 0);
  return { group: G, K, wheel, rotor, gondolas, booths, sky, glowL, wheelL, W, PIV, GZ, update, floorOf, pivotLocal };
}

/* EP54 environment upgrade: bank + vault kit. makeBank({x}) -> {group, K, door, wheel, lasers, gold, pile, vaultL, lobbyL, setLasers(on, t), setDoor(k, spin)}.
   Lobby x -6..6, z 6..-8 (marble floor, teller counter on the left x -4.4, pillars at x +-4.6, queue ropes, sign over the vault).
   Round vault doorway in the back wall z -8, centre y 1.75, r 1.7; the door is hinged on its right edge (x +1.7) and swings into the lobby (setDoor 0..1).
   Vault room x -3.5..3.5, z -8..-14.5: deposit-box walls, shelves of gold bars, a big gold pile at the back (top ~1.25 at z -13.2). Laser grid at z -5.6. */
function makeBank(o = {}) {
  const BX = o.x ?? -18000, K = (x, y, z) => V(BX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(BX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const marT = canvasTex(512, 512, (g, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#1d3a34" : "#e8e2d6"; g.fillRect(i * 128, j * 128, 128, 128); }
    g.strokeStyle = "rgba(140,130,110,0.3)"; g.lineWidth = 1.5; for (let k = 0; k < 40; k++) { g.beginPath(); let x = hash(k + 3) * w, y = hash(k * 7) * w; g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (hash(k * 11 + s) - 0.5) * 60; y += hash(k * 19 + s) * 30; g.lineTo(x, y); } g.stroke(); } });
  marT.wrapS = marT.wrapT = THREE.RepeatWrapping; marT.repeat.set(3, 3.5);
  bx(12, 0.1, 14, 0, -0.05, -1, mat("#ffffff", { map: marT, roughness: 0.45 }));
  const wallM = mat("#2c4a42", { roughness: 0.85 }), woodM = mat("#5a3420", { roughness: 0.6 }), goldM = mat("#e8b23a", { metalness: 0.9, roughness: 0.3 }), creamM = mat("#e6dcc8", { roughness: 0.7 });
  bx(12, 0.2, 14, 0, 6.1, -1, mat("#d8ceb8", { roughness: 0.9 }));
  bx(0.2, 6, 14, -6, 3, -1, wallM); bx(0.2, 6, 14, 6, 3, -1, wallM); bx(12, 6, 0.2, 0, 3, 6, wallM);
  for (const s of [-1, 1]) { bx(0.06, 1.2, 14, s * 5.88, 0.6, -1, woodM); bx(0.08, 0.08, 14, s * 5.86, 1.22, -1, goldM); }
  // back wall with a round hole (shape with a hole, extruded)
  const sh = new THREE.Shape(); sh.moveTo(-6, 0); sh.lineTo(6, 0); sh.lineTo(6, 6); sh.lineTo(-6, 6); sh.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 1.75, 1.7, 0, PI * 2, true); sh.holes.push(hole);
  const bw = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false, curveSegments: 48 }), mat("#3a4a48", { roughness: 0.7 })); bw.position.set(BX, 0, -8.5); bw.receiveShadow = true; G.add(bw);
  const ring = mesh(new THREE.TorusGeometry(1.78, 0.12, 12, 64), mat("#9aa4aa", { metalness: 0.9, roughness: 0.3 })); ring.position.set(BX, 1.75, -7.98); G.add(ring);
  // sign
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.9), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(640, 128, (g, w, h) => { g.fillStyle = "#1a2a26"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e8b23a"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#ffd76a"; g.font = "900 64px Inter"; g.textAlign = "center"; g.fillText("FRUIT CITY BANK", w / 2, 86); }) }));
  sign.position.set(BX, 4.55, -7.94); G.add(sign);
  // pillars
  const colM = mat("#efe8da", { roughness: 0.5 });
  for (const sx of [-4.6, 4.6]) for (const z of [-5.5, 1.5]) { const c = mesh(new THREE.CylinderGeometry(0.36, 0.4, 5.6, 24), colM, true); c.position.set(BX + sx, 2.9, z); G.add(c); bx(0.95, 0.3, 0.95, sx, 0.15, z, colM); bx(0.95, 0.3, 0.95, sx, 5.85, z, colM); }
  // teller counter (left) with glass + little "CLOSED" signs
  bx(1.1, 1.15, 7, -4.4, 0.575, -0.5, woodM, true); bx(1.2, 0.08, 7.1, -4.4, 1.19, -0.5, creamM);
  const glassM = new THREE.MeshPhysicalMaterial({ color: "#cfe8ff", roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false });
  { const gl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.1, 7), glassM); gl.position.set(BX - 4.0, 1.8, -0.5); G.add(gl); }
  const clT = canvasTex(160, 64, (g, w, h) => { g.fillStyle = "#b8202a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 36px Inter"; g.textAlign = "center"; g.fillText("CLOSED", w / 2, 45); });
  for (const z of [-3, -0.5, 2]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.2), new THREE.MeshBasicMaterial({ map: clT })); p.position.set(BX - 3.9, 1.35, z); p.rotation.y = PI / 2; G.add(p); }
  // queue ropes (right)
  const ropeM = mat("#a0142a", { roughness: 0.6 }); const qp = [[2.2, 3.5], [2.2, 0.5], [3.6, 0.5], [3.6, 3.5]];
  qp.forEach(([x, z], i) => { const p = mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.95, 10), goldM); p.position.set(BX + x, 0.47, z); G.add(p);
    if (i === 3) return; const [x2, z2] = qp[i + 1]; const cv = new THREE.CatmullRomCurve3([K(x, 0.9, z), K((x + x2) / 2, 0.62, (z + z2) / 2), K(x2, 0.9, z2)]); G.add(mesh(new THREE.TubeGeometry(cv, 16, 0.025, 6), ropeM)); });
  // vault door (hinged at the right edge)
  const door = new THREE.Group(); door.position.set(BX + 1.7, 1.75, -8.05); G.add(door);
  const steel = mat("#b8c0c6", { metalness: 0.85, roughness: 0.28 }), dark = mat("#5a646a", { metalness: 0.8, roughness: 0.4 });
  const disk = mesh(new THREE.CylinderGeometry(1.66, 1.66, 0.55, 48), steel, true); disk.rotation.x = PI / 2; disk.position.set(-1.7, 0, 0.0); door.add(disk);
  for (let i = 0; i < 3; i++) { const r = mesh(new THREE.TorusGeometry(1.5 - i * 0.42, 0.035, 8, 48), dark); r.position.set(-1.7, 0, 0.29); door.add(r); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2, b = mesh(new THREE.SphereGeometry(0.06, 10, 8), dark); b.position.set(-1.7 + C(a) * 1.4, S(a) * 1.4, 0.3); door.add(b); }
  const hinge = mesh(new THREE.BoxGeometry(0.3, 1.6, 0.5), dark); hinge.position.set(0.05, 0, 0.1); door.add(hinge);
  const wheel = new THREE.Group(); wheel.position.set(-1.7, 0, 0.45); door.add(wheel);
  wheel.add(mesh(new THREE.TorusGeometry(0.55, 0.05, 10, 40), goldM)); { const hub = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 16), goldM); hub.rotation.x = PI / 2; wheel.add(hub); }
  for (let i = 0; i < 4; i++) { const sp = mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8), goldM); sp.rotation.z = (i / 4) * PI; wheel.add(sp); const k = mesh(new THREE.SphereGeometry(0.07, 10, 8), goldM); const a = (i / 4) * PI * 2; k.position.set(C(a) * 0.62, S(a) * 0.62, 0); wheel.add(k); }
  // vault room
  const vM = mat("#5c6468", { metalness: 0.6, roughness: 0.45 });
  bx(7, 0.1, 6.5, 0, -0.04, -11.25, mat("#6a7074", { metalness: 0.5, roughness: 0.5 })); bx(7, 0.2, 6.5, 0, 4.0, -11.25, vM);
  const boxT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#4a5258"; g.fillRect(0, 0, w, w); for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) { g.fillStyle = (r + c) % 3 ? "#8a949a" : "#a0aab0"; g.fillRect(c * 42 + 3, r * 32 + 3, 37, 26); g.fillStyle = "#e8b23a"; g.beginPath(); g.arc(c * 42 + 21, r * 32 + 16, 3, 0, PI * 2); g.fill(); } });
  boxT.wrapS = boxT.wrapT = THREE.RepeatWrapping; boxT.repeat.set(3, 1.5);
  const boxM = mat("#ffffff", { map: boxT, metalness: 0.5, roughness: 0.45 });
  bx(0.2, 4, 6.5, -3.5, 2, -11.25, boxM); bx(0.2, 4, 6.5, 3.5, 2, -11.25, boxM); bx(7, 4, 0.2, 0, 2, -14.5, boxM);
  // tally marks on the back wall (Pop counts the days)
  const tally = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "#ffffff"; g.lineWidth = 7; g.lineCap = "round"; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(30 + i * 26, 20); g.lineTo(30 + i * 26, 105); g.stroke(); } g.beginPath(); g.moveTo(18, 90); g.lineTo(130, 35); g.stroke(); g.beginPath(); g.moveTo(170, 20); g.lineTo(170, 105); g.stroke(); }) }));
  tally.position.set(BX + 2.0, 2.7, -14.38); G.add(tally);
  // gold: shelves of bars + the big pile
  const barG = new THREE.BoxGeometry(0.42, 0.13, 0.2); const barM = mat("#ffcf3a", { metalness: 1, roughness: 0.25, emissive: "#5a3a00", emissiveIntensity: 0.35 });
  const bars = []; const shelfM = mat("#3a4248", { metalness: 0.6, roughness: 0.5 });
  for (const s of [-1, 1]) for (let lv = 0; lv < 3; lv++) { bx(0.6, 0.05, 5.6, s * 3.1, 0.6 + lv * 1.0, -11.25, shelfM); for (let i = 0; i < 12; i++) for (let st = 0; st < 2; st++) bars.push([s * 3.12, 0.69 + lv * 1.0 + st * 0.13, -13.6 + i * 0.42 + st * 0.05, 0]); }
  const pile = []; for (let L = 0; L < 8; L++) { const n = 10 - L; for (let i = 0; i < n; i++) for (let j = 0; j < 3 - (L > 4 ? 1 : 0); j++) { const x = (i - (n - 1) / 2) * 0.44, z = -13.6 + j * 0.22 + L * 0.06; pile.push([x, 0.07 + L * 0.155, z + (L % 2) * 0.05, (hash(L * 31 + i * 7 + j) - 0.5) * 0.3]); } }
  const allB = bars.concat(pile); const gold = new THREE.InstancedMesh(barG, barM, allB.length); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  allB.forEach(([x, y, z, r], i) => { q.setFromEuler(new THREE.Euler(0, r, 0)); m4.compose(K(x, y, z), q, V(1, 1, 1)); gold.setMatrixAt(i, m4); }); gold.castShadow = true; G.add(gold);
  // laser grid
  const lasers = new THREE.Group(); G.add(lasers); const lzM = new THREE.MeshBasicMaterial({ color: "#ff2030", toneMapped: false, transparent: true, opacity: 0.9 });
  for (const s of [-1, 1]) { const p = mesh(new THREE.BoxGeometry(0.18, 2.2, 0.18), dark); p.position.set(BX + s * 2.7, 1.1, -5.6); lasers.add(p); }
  const beams = [[0.35, 0.1], [0.75, -0.12], [1.15, 0.06], [1.6, -0.05], [1.95, 0.12]].map(([y, tilt]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 5.4, 6), lzM); b.rotation.z = PI / 2 + tilt; b.position.set(BX, y + 0.05, -5.6); lasers.add(b); return b; });
  // lights
  const vaultL = new THREE.PointLight("#ffc860", 0, 12, 1.2); vaultL.position.set(BX, 3.2, -11.5); G.add(vaultL);
  const lobbyL = new THREE.PointLight("#ffe8c8", 30, 18, 1.2); lobbyL.position.set(BX, 5.2, -1); G.add(lobbyL);
  const lzL = new THREE.PointLight("#ff2030", 0, 6, 1.5); lzL.position.set(BX, 1.2, -5.4); G.add(lzL);
  const setLasers = (on, t = 0) => { lasers.visible = on > 0; lzM.opacity = 0.9 * on * (0.85 + 0.15 * S(t * 23)); lzL.intensity = 4 * on; };
  const setDoor = (k, spin = 0) => { door.rotation.y = 1.9 * k; wheel.rotation.z = spin; vaultL.intensity = 16 * Math.min(1, k * 2.5); };
  setLasers(0); setDoor(0);
  return { group: G, K, door, wheel, lasers, beams, gold, tally, vaultL, lobbyL, setLasers, setDoor };
}

/* EP57 environment upgrade: airport terminal kit. makeAirport({x}) -> {group, K, bags, gold, carousel, xray, screen, drawScreen(fn), board, plane, update(t, rot)}.
   Hall x -9..9, z 8..-10, ceiling 7; glass back wall at z -10 with the runway, a parked plane outside (z -26) and a departures board above.
   Baggage carousel: oval (centre (-3, -2), radii 3.2 x 1.6, top y 0.62); update(t, rot) moves 9 suitcases along it, rot = distance (m) travelled;
   bags[i] = {g, col}; gold = the gold suitcase group (index 0, can be taken off: set gold.userData.free = true and place it yourself).
   X-ray: belt along x from 1.8 to 6.4 at y 0.85, z 1.2; tunnel x 3.4..4.8; monitor on a stand at (4.1, 2.0, 2.55) facing +z: drawScreen((g, w, h) => ...) redraws it. */
function makeAirport(o = {}) {
  const AX = o.x ?? -21000, K = (x, y, z) => V(AX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(AX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const flT = canvasTex(512, 512, (g, w) => { g.fillStyle = "#cfd3d8"; g.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#c4c8ce" : "#d6dadf"; g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); } });
  flT.wrapS = flT.wrapT = THREE.RepeatWrapping; flT.repeat.set(4.5, 4.5);
  bx(18, 0.1, 18, 0, -0.05, -1, mat("#ffffff", { map: flT, roughness: 0.3, clearcoat: 0.4 }));
  const wallM = mat("#e9ecef", { roughness: 0.8 }), blueM = mat("#1f5fbf", { roughness: 0.6 }), steel = mat("#a8b0b8", { metalness: 0.8, roughness: 0.3 }), dark = mat("#2a2e36", { roughness: 0.5 });
  bx(18, 0.2, 18, 0, 7.1, -1, mat("#f4f6f8", { roughness: 0.9 }));
  bx(0.2, 7, 18, -9, 3.5, -1, wallM); bx(0.2, 7, 18, 9, 3.5, -1, wallM); bx(18, 7, 0.2, 0, 3.5, 8, wallM);
  for (let i = -4; i <= 4; i++) bx(18, 0.06, 0.5, 0, 7.0, i * 2, mat("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.6 }));
  // glass back wall with mullions + runway outside
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(18, 5.4), new THREE.MeshPhysicalMaterial({ color: "#bfe0ff", roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false })); glass.position.set(AX, 2.7, -10); G.add(glass);
  for (let i = -4; i <= 4; i++) bx(0.12, 5.4, 0.12, i * 2.2, 2.7, -10, dark); bx(18, 0.15, 0.2, 0, 5.45, -10, dark); bx(18, 1.6, 0.25, 0, 6.2, -10, wallM);
  const skyT = canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#5aa8ff"); gr.addColorStop(0.7, "#bfe2ff"); gr.addColorStop(1, "#ffe6c8"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), new THREE.MeshBasicMaterial({ map: skyT, fog: false, toneMapped: false })); sky.position.set(AX, 25, -70); G.add(sky);
  const tarm = mesh(new THREE.PlaneGeometry(200, 60), mat("#6a6e76", { roughness: 0.9 })); tarm.rotation.x = -PI / 2; tarm.position.set(AX, -0.02, -40); G.add(tarm);
  for (let i = -8; i <= 8; i++) { const st = mesh(new THREE.PlaneGeometry(3, 0.3), new THREE.MeshBasicMaterial({ color: "#f4f4f4" })); st.rotation.x = -PI / 2; st.position.set(AX + i * 6, 0.0, -36); G.add(st); }
  // plane (procedural): fuselage, nose, tail, wings, windows, engines
  const plane = new THREE.Group(); plane.position.set(AX + 2, 0, -24); plane.rotation.y = -0.25; G.add(plane);
  { const wm = mat("#f6f7fa", { roughness: 0.35, clearcoat: 0.5 }), sm = mat("#ff3a6a", { roughness: 0.4 });
    const fus = mesh(new THREE.CylinderGeometry(1.9, 1.9, 26, 28), wm); fus.rotation.z = PI / 2; fus.position.y = 3.6; plane.add(fus);
    const nose = mesh(new THREE.SphereGeometry(1.9, 24, 16), wm); nose.scale.set(1.8, 1, 1); nose.position.set(13, 3.6, 0); plane.add(nose);
    const tail = mesh(new THREE.ConeGeometry(1.9, 6, 24), wm); tail.rotation.z = PI / 2; tail.position.set(-16, 3.9, 0); plane.add(tail);
    const fin = mesh(new THREE.BoxGeometry(3.2, 4.5, 0.3), sm); fin.position.set(-16, 7.0, 0); fin.rotation.z = 0.35; plane.add(fin);
    const wing = mesh(new THREE.BoxGeometry(5, 0.3, 22), wm); wing.position.set(0, 2.6, 0); plane.add(wing);
    for (const s of [-1, 1]) { const en = mesh(new THREE.CylinderGeometry(0.8, 0.8, 2.6, 18), mat("#c8ccd4", { metalness: 0.5, roughness: 0.4 })); en.rotation.z = PI / 2; en.position.set(1, 1.6, s * 5); plane.add(en); }
    const stripe = mesh(new THREE.CylinderGeometry(1.92, 1.92, 22, 28, 1, true, 0, PI * 0.15), sm); stripe.rotation.z = PI / 2; stripe.rotation.y = PI / 2 + 0.2; stripe.position.y = 3.6; plane.add(stripe);
    for (let i = 0; i < 16; i++) { const w = mesh(new THREE.BoxGeometry(0.4, 0.5, 0.05), mat("#2a3a5a")); w.position.set(-10 + i * 1.4, 4.2, 1.88); plane.add(w); }
    for (let i = -1; i <= 1; i += 2) { const gear = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 14), dark); gear.rotation.x = PI / 2; gear.position.set(i * 3, 0.5, 0); plane.add(gear); } }
  // departures board
  const board = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.5), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(896, 192, (g, w, h) => { g.fillStyle = "#101418"; g.fillRect(0, 0, w, h); g.font = "700 30px Inter";
    g.fillStyle = "#ffd23a"; g.fillText("DEPARTURES", 20, 38); [["FC 101", "BANANA BAY", "ON TIME", "#7aff7a"], ["FC 202", "PINEAPPLE ISLAND", "DELAYED", "#ff5a5a"], ["FC 303", "STRAWBERRY HILLS", "BOARDING", "#ffd23a"]].forEach(([a, b, c, col], i) => { g.fillStyle = "#e8e8e8"; g.fillText(a, 20, 82 + i * 38); g.fillText(b, 190, 82 + i * 38); g.fillStyle = col; g.fillText(c, 680, 82 + i * 38); }); }) }));
  board.position.set(AX - 2.5, 6.2, -9.84); G.add(board);
  // carousel
  const CC = { x: -3, z: -2, rx: 3.2, rz: 1.6 }; const carousel = new THREE.Group(); G.add(carousel);
  const ovalP = (u) => V(AX + CC.x + CC.rx * C(u), 0, CC.z + CC.rz * S(u));
  { const sh = new THREE.Shape(); sh.absellipse(0, 0, CC.rx + 0.75, CC.rz + 0.75, 0, PI * 2); const hole = new THREE.Path(); hole.absellipse(0, 0, CC.rx - 0.75, CC.rz - 0.75, 0, PI * 2, true); sh.holes.push(hole);
    const base = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false, curveSegments: 48 }), steel, true); base.rotation.x = -PI / 2; base.position.set(AX + CC.x, 0.0, CC.z); carousel.add(base);
    const belt = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false, curveSegments: 48 }), dark); belt.rotation.x = -PI / 2; belt.position.set(AX + CC.x, 0.5, CC.z); carousel.add(belt);
    const isl = new THREE.Shape(); isl.absellipse(0, 0, CC.rx - 0.75, CC.rz - 0.75, 0, PI * 2); const im = mesh(new THREE.ExtrudeGeometry(isl, { depth: 0.9, bevelEnabled: false, curveSegments: 48 }), mat("#3a5a8a", { roughness: 0.6 })); im.rotation.x = -PI / 2; im.position.set(AX + CC.x, 0, CC.z); carousel.add(im); }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.6), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(256, 96, (g, w, h) => { g.fillStyle = "#1f5fbf"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 52px Inter"; g.textAlign = "center"; g.fillText("BAGGAGE 3", w / 2, 66); }) }));
  sign.position.set(AX + CC.x, 4.2, CC.z - 0.4); G.add(sign); bx(0.08, 3.0, 0.08, CC.x, 5.6, CC.z - 0.4, dark);
  const bagCols = ["#e8b23a", "#2a6aff", "#ff4a6a", "#3ac07a", "#8a4aff", "#ff9a2a", "#20242a", "#ff7ab8", "#5ad0ff"];
  const bags = bagCols.map((col, i) => { const g = new THREE.Group(); const gold = i === 0; const m = mat(col, gold ? { metalness: 0.85, roughness: 0.25 } : { roughness: 0.45 });
    const b = mesh(rbox(0.9, 0.6, 0.32, 0.08), m, true); b.position.y = 0.3; g.add(b); const h = mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 16, PI), dark); h.position.y = 0.6; g.add(h);
    for (const s of [-1, 1]) { const st = mesh(new THREE.BoxGeometry(0.04, 0.61, 0.33), gold ? mat("#8a5a10") : mat("#d8d8d8")); st.position.set(s * 0.25, 0.3, 0); g.add(st); }
    G.add(g); return { g, col }; });
  const gold = bags[0].g; gold.userData.free = false;
  // X-ray
  const xray = new THREE.Group(); G.add(xray); const XB = { x0: 1.8, x1: 6.4, y: 0.85, z: 1.2 };
  bx(XB.x1 - XB.x0, 0.12, 0.8, (XB.x0 + XB.x1) / 2, XB.y - 0.06, XB.z, dark); bx(XB.x1 - XB.x0, XB.y - 0.12, 0.7, (XB.x0 + XB.x1) / 2, (XB.y - 0.12) / 2, XB.z, steel);
  bx(1.4, 1.5, 1.0, 4.1, XB.y + 0.75, XB.z, mat("#dfe4ea", { roughness: 0.5 }), true); bx(1.42, 0.12, 1.02, 4.1, XB.y + 1.45, XB.z, blueM);
  const curtainM = mat("#1a1a1a", { roughness: 0.9 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const c = mesh(new THREE.BoxGeometry(0.02, 0.55, 0.14), curtainM); c.position.set(AX + 4.1 + s * 0.71, XB.y + 0.3, XB.z - 0.3 + i * 0.15); G.add(c); }
  const scrT = document.createElement("canvas"); scrT.width = 320; scrT.height = 240; const screenTex = new THREE.CanvasTexture(scrT); screenTex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.75), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false })); screen.position.set(AX + 4.1, 2.25, 2.55); screen.rotation.x = -0.15; G.add(screen);
  bx(1.1, 0.85, 0.08, 4.1, 2.25, 2.5, dark); bx(0.08, 1.4, 0.08, 4.1, 1.15, 2.45, dark);
  const drawScreen = (fn) => { const g = scrT.getContext("2d"); fn(g, scrT.width, scrT.height); screenTex.needsUpdate = true; };
  drawScreen((g, w, h) => { g.fillStyle = "#061a2a"; g.fillRect(0, 0, w, h); });
  // check-in counters (right back) + rope queue
  for (let i = 0; i < 3; i++) { bx(1.6, 1.1, 0.7, 3.2 + i * 1.9, 0.55, -6.5, mat("#f2f2f2", { roughness: 0.4 }), true); bx(1.6, 0.25, 0.72, 3.2 + i * 1.9, 1.2, -6.5, blueM); }
  const cL = new THREE.PointLight("#fff4e8", 25, 20, 1.3); cL.position.set(AX, 6, -1); G.add(cL);
  const update = (t, rot) => { const per = 2 * PI / bags.length;
    bags.forEach((b, i) => { if (b.g.userData.free) return; const L = 2 * PI * Math.sqrt((CC.rx * CC.rx + CC.rz * CC.rz) / 2); const u = i * per + rot / L * 2 * PI; const p = ovalP(u); b.g.position.set(p.x, 0.58, p.z);
      const d = ovalP(u + 0.01).sub(p); b.g.rotation.set(0, Math.atan2(d.x, d.z) + PI / 2, 0); }); };
  update(0, 0);
  return { group: G, K, bags, gold, carousel, CC, ovalP, xray, XB, screen, drawScreen, board, plane, update, light: cL };
}

/* ---------- EP60 environment upgrade: makeFactory — a chocolate factory hall (x ±9, z 8..-10, ceiling 7.5).
   VAT {x, z, r}: a round tank of melted chocolate (surface y 1.25) with a turning paddle; CV conveyor {x0, x1, z, y} carries bars left to
   right through a wrapping machine (tunnel at CV.wx) — bars come out wrapped. update(t, speed) moves belt + paddle + ripples; the belt
   position is the integral of speed you pass (keep it smooth). wrapAt(x) says whether a point on the belt is past the machine. ---------- */
function makeFactory(o = {}) {
  const FX_ = o.x ?? -24000, K = (x, y, z) => V(FX_ + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(FX_ + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const flT = canvasTex(512, 512, (g, w) => { g.fillStyle = "#8a7e70"; g.fillRect(0, 0, w, w); g.strokeStyle = "#6e6458"; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, w); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(60,40,20,${0.05 + 0.1 * hash(i)})`; g.beginPath(); g.arc(hash(i * 3) * w, hash(i * 7) * w, 2 + 6 * hash(i * 5), 0, PI * 2); g.fill(); } });
  flT.wrapS = flT.wrapT = THREE.RepeatWrapping; flT.repeat.set(4.5, 4.5);
  bx(18, 0.1, 18, 0, -0.05, -1, mat("#ffffff", { map: flT, roughness: 0.6 }));
  const brick = canvasTex(512, 512, (g, w) => { g.fillStyle = "#7a3a2a"; g.fillRect(0, 0, w, w); g.fillStyle = "#9a4a34"; for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) g.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); });
  brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(4, 2);
  const wallM = mat("#ffffff", { map: brick, roughness: 0.9 }), steel = mat("#9aa2aa", { metalness: 0.8, roughness: 0.35 }), dark = mat("#2a2a30", { roughness: 0.5 }), yel = mat("#ffc21a", { roughness: 0.5 });
  bx(0.2, 7.5, 18, -9, 3.75, -1, wallM); bx(0.2, 7.5, 18, 9, 3.75, -1, wallM); bx(18, 7.5, 0.2, 0, 3.75, -10, wallM); bx(18, 7.5, 0.2, 0, 3.75, 8, wallM); bx(18, 0.2, 18, 0, 7.6, -1, mat("#3a3430", { roughness: 0.9 }));
  for (let i = -3; i <= 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 0.4, 16, 1, true), mat("#30343a", { side: THREE.DoubleSide })); l.position.set(FX_ + i * 2.6, 6.6, -1); G.add(l);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: "#fff2c8", toneMapped: false })); b.position.set(FX_ + i * 2.6, 6.45, -1); G.add(b); }
  // overhead pipes
  for (const [z, y, c] of [[-8.5, 6.2, "#c8a040"], [-7.8, 5.6, "#b0b8c0"], [6.5, 6.0, "#c04030"]]) { const p = mesh(new THREE.CylinderGeometry(0.18, 0.18, 18, 14), mat(c, { metalness: 0.7, roughness: 0.35 })); p.rotation.z = PI / 2; p.position.set(FX_, y, z); G.add(p); }
  // sign
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.3), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(800, 150, (g, w, h) => { g.fillStyle = "#3a1a0a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffc21a"; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#ffc21a"; g.font = "italic 900 92px Inter"; g.textAlign = "center"; g.fillText("CHOCO WORKS", w / 2, 108); }) }));
  sign.position.set(FX_, 5.4, -9.85); G.add(sign);
  // the vat
  const VAT = { x: -3.6, z: -4.2, r: 2.0, y: 1.25 };
  { const t = mesh(new THREE.CylinderGeometry(VAT.r + 0.15, VAT.r + 0.25, 1.3, 40, 1, true), mat("#c8ccd2", { metalness: 0.85, roughness: 0.25, side: THREE.DoubleSide }), true); t.position.set(FX_ + VAT.x, 0.65, VAT.z); G.add(t);
    const rim = mesh(new THREE.TorusGeometry(VAT.r + 0.15, 0.08, 10, 48), steel); rim.rotation.x = PI / 2; rim.position.set(FX_ + VAT.x, 1.3, VAT.z); G.add(rim);
    const st = mesh(new THREE.BoxGeometry(1.2, 0.5, 0.8), yel); st.position.set(FX_ + VAT.x + VAT.r + 0.7, 0.25, VAT.z); G.add(st);   // step to climb on
    const st2 = mesh(new THREE.BoxGeometry(0.8, 0.9, 0.8), yel); st2.position.set(FX_ + VAT.x + VAT.r + 0.5, 0.45, VAT.z - 0.9); G.add(st2); }
  const chocM = new THREE.MeshPhysicalMaterial({ color: "#5a2e14", roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.1 });
  const liqG = new THREE.CircleGeometry(VAT.r + 0.1, 48, 0, PI * 2); liqG.rotateX(-PI / 2); const liq = new THREE.Mesh(liqG, chocM); liq.position.set(FX_ + VAT.x, VAT.y, VAT.z); G.add(liq);
  const liqBase = liqG.attributes.position.array.slice();
  const paddle = new THREE.Group(); paddle.position.set(FX_ + VAT.x, 0, VAT.z); G.add(paddle);
  { const sh = mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.2, 10), steel); sh.position.y = 3.2; paddle.add(sh); const bl = mesh(new THREE.BoxGeometry(2.6, 0.5, 0.08), steel); bl.position.y = 1.1; paddle.add(bl);
    const mot = mesh(new THREE.BoxGeometry(0.8, 0.6, 0.8), mat("#c04030", { roughness: 0.5 })); mot.position.y = 5.3; paddle.add(mot); }
  const beam = bx(0.3, 0.3, 4.6, VAT.x, 5.6, VAT.z + 0.6, steel); bx(0.3, 5.6, 0.3, VAT.x, 2.8, VAT.z + 2.9, steel);
  // chocolate fall from a pipe into the vat
  const fall = mesh(new THREE.CylinderGeometry(0.16, 0.22, 3.6, 14, 1, true), chocM); fall.position.set(FX_ + VAT.x - 1.0, 3.0, VAT.z - 0.7); G.add(fall);
  const fp = mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.2, 14), mat("#c8a040", { metalness: 0.7, roughness: 0.3 })); fp.position.set(FX_ + VAT.x - 1.0, 5.2, VAT.z - 0.7); G.add(fp);
  const fpp = mesh(new THREE.CylinderGeometry(0.2, 0.2, 3.2, 12), mat("#c8a040", { metalness: 0.7, roughness: 0.3 })); fpp.rotation.x = PI / 2; fpp.position.set(FX_ + VAT.x - 1.0, 5.8, VAT.z - 2.2); G.add(fpp);
  // conveyor
  const CV = { x0: -0.6, x1: 7.6, z: 1.6, y: 0.95, w: 0.9, wx: 4.2 };
  const L = CV.x1 - CV.x0;
  bx(L, 0.12, CV.w, (CV.x0 + CV.x1) / 2, CV.y - 0.08, CV.z, dark);
  for (let x = CV.x0 + 0.3; x < CV.x1; x += 1.6) for (const s of [-1, 1]) bx(0.12, CV.y - 0.1, 0.12, x, (CV.y - 0.1) / 2, CV.z + s * (CV.w / 2 - 0.08), yel);
  for (const s of [-1, 1]) bx(L, 0.14, 0.06, (CV.x0 + CV.x1) / 2, CV.y + 0.03, CV.z + s * (CV.w / 2 + 0.02), yel);
  const rollers = []; for (let i = 0; i < 24; i++) { const r = mesh(new THREE.CylinderGeometry(0.05, 0.05, CV.w - 0.04, 8), steel); r.rotation.x = PI / 2; r.position.set(FX_ + CV.x0 + (i + 0.5) * L / 24, CV.y - 0.02, CV.z); G.add(r); rollers.push(r); }
  // wrapping machine
  const wm = bx(1.6, 1.6, 1.4, CV.wx, CV.y + 0.6, CV.z, mat("#7a2a8a", { roughness: 0.4 }), true);
  const hole = bx(1.62, 0.45, 1.0, CV.wx, CV.y + 0.2, CV.z, mat("#0a0610"));
  const wsg = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.4), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(280, 80, (g, w, h) => { g.fillStyle = "#ffc21a"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a1a0a"; g.font = "italic 900 56px Inter"; g.textAlign = "center"; g.fillText("WRAP-O", w / 2, 60); }) }));
  wsg.position.set(FX_ + CV.wx, CV.y + 1.15, CV.z + 0.71); G.add(wsg);
  const wlamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: "#3aff6a", toneMapped: false })); wlamp.position.set(FX_ + CV.wx + 0.5, CV.y + 1.45, CV.z + 0.5); G.add(wlamp);
  // bars
  const barM = mat("#5a2e14", { roughness: 0.35, clearcoat: 0.6 }), wrapM = [mat("#ffc21a", { metalness: 0.6, roughness: 0.3 }), mat("#7a2a8a", { roughness: 0.4 })];
  const N = 12, bars = [];
  for (let i = 0; i < N; i++) { const g = new THREE.Group(); G.add(g); const raw = mesh(new THREE.BoxGeometry(0.5, 0.1, 0.28), barM, true); for (let k = 0; k < 4; k++) { const sq = mesh(new THREE.BoxGeometry(0.1, 0.03, 0.22), barM); sq.position.set(-0.18 + k * 0.12, 0.06, 0); raw.add(sq); } g.add(raw);
    const wr = mesh(new THREE.BoxGeometry(0.52, 0.12, 0.3), wrapM[0], true); const band = mesh(new THREE.BoxGeometry(0.2, 0.125, 0.305), wrapM[1]); wr.add(band); g.add(wr); bars.push({ g, raw, wr }); }
  const wrapAt = (x) => x > CV.wx;
  // crates of finished bars at the belt end
  const crate = bx(1.3, 0.8, 1.2, CV.x1 + 0.9, 0.4, CV.z, mat("#a8743a", { roughness: 0.8 }), true);
  const crateSg = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.4), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(220, 80, (g, w, h) => { g.fillStyle = "#e8d4a8"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a1a0a"; g.font = "900 40px Inter"; g.textAlign = "center"; g.fillText("SHIPPING", w / 2, 54); }) }));
  crateSg.position.set(FX_ + CV.x1 + 0.9, 0.45, CV.z + 0.61); G.add(crateSg);
  // shelves of boxes on the side walls
  const boxMs = [wrapM[0], wrapM[1], mat("#a8743a")];
  for (const s of [-1, 1]) for (let z = -8; z <= 5; z += 3.2) { if (s > 0 && z > -1 && z < 6) continue;   // keep the belt end + crate free
    const sh = bx(0.8, 3.2, 2.6, s * 8.4, 1.6, z, mat("#4a4038", { roughness: 0.8 })); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) bx(0.6, 0.6, 0.7, s * 8.3, 0.45 + r * 1.0, z - 0.8 + k * 0.8, boxMs[(r + k + Math.abs(z | 0)) % 3]); }
  const light = new THREE.PointLight("#ffd8a0", 0, 22, 1.0); light.position.set(FX_, 6, -1); scene.add(light);
  const vatL = new THREE.SpotLight("#ffe0b0", 0, 10, 0.55, 0.5, 1.2); vatL.position.set(FX_ + VAT.x + 1, 6.4, VAT.z + 1.5); vatL.target.position.set(FX_ + VAT.x, VAT.y, VAT.z); scene.add(vatL, vatL.target);
  function update(t, pos) {
    paddle.rotation.y = t * 0.8; fall.scale.set(1 + 0.05 * S(t * 9), 1, 1 + 0.05 * C(t * 7));
    const a = liqG.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const x = liqBase[i], z = liqBase[i + 2], r = Math.hypot(x, z); a[i + 1] = 0.03 * S(r * 5 - t * 3) * Math.min(1, r) + 0.02 * S(x * 3 + t * 2); } liqG.attributes.position.needsUpdate = true; liqG.computeVertexNormals();
    rollers.forEach((r) => (r.rotation.y = -pos * 8));
    bars.forEach((b, i) => { const u = ((pos / L + i / N) % 1 + 1) % 1, x = CV.x0 + u * L; b.g.position.set(FX_ + x, CV.y + 0.06, CV.z); const w = wrapAt(x); b.raw.visible = !w; b.wr.visible = w; b.g.visible = Math.abs(x - CV.wx) > 0.75; });
    wlamp.material.color.set(S(t * 6) > 0 ? "#3aff6a" : "#1a6a2a");
  }
  return { group: G, K, VAT, CV, bars, liq, paddle, fall, wrapAt, crate, update, light, vatL, sign };
}

/* ---------- EP62 environment upgrade: makeCinema — a movie theatre hall (x ±8, z -11..10, ceiling 7).
   Screen 11 x 4.6 on the front wall (z -10.9) that can show a LIVE FEED: setFeed(cam) renders the scene from another camera into a
   render target each frame (renderFeed() before present()), or drawScreen(fn) for a canvas. Stepped seating: rows rise from z -4 (y 0)
   to z 8 (y 2.4), seats at x ±(0.8..7) with a central aisle; an instanced AUDIENCE of seated fruit-coloured spectators fills chosen seats
   (setAudience(k, t, hideNear) — k 0..1 shows that share of them, they bob, hideNear hides any within 2.4 m of a point). House lights
   setLights(k). A projector booth window + beam cone at the back, a stage strip in front of the screen, a golden film reel in a glass
   case (reel group), a popcorn stand. ---------- */
function makeCinema(o = {}) {
  const CX = o.x ?? -30000, K = (x, y, z) => V(CX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(CX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const carpT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#4a1020"; g.fillRect(0, 0, w, w); for (let i = 0; i < 40; i++) { g.strokeStyle = i % 2 ? "#6a1a30" : "#c89a3a"; g.lineWidth = 3; g.beginPath(); g.arc(hash(i) * w, hash(i * 3) * w, 10 + 16 * hash(i * 5), 0, PI * 2); g.stroke(); } });
  carpT.wrapS = carpT.wrapT = THREE.RepeatWrapping; carpT.repeat.set(6, 8);
  const carpet = mat("#ffffff", { map: carpT, roughness: 0.95 }), wallM = fabric("#3a0e1a", { sheen: 0.6, sheenColor: new THREE.Color("#a03050"), roughness: 0.8 }), dark = mat("#1a1416", { roughness: 0.8 }), gold = mat("#d8a83a", { metalness: 0.8, roughness: 0.3 });
  bx(16, 0.1, 22, 0, -0.05, -0.5, carpet);
  bx(0.2, 7, 22, -8, 3.5, -0.5, wallM); bx(0.2, 7, 22, 8, 3.5, -0.5, wallM); bx(16, 7, 0.2, 0, 3.5, -11.1, dark); bx(16, 7, 0.2, 0, 3.5, 10.1, wallM); bx(16, 0.2, 22, 0, 7.05, -0.5, mat("#140c10", { roughness: 0.9 }));
  for (const s of [-1, 1]) for (let z = -8; z <= 8; z += 4) { bx(0.3, 6.8, 0.3, s * 7.85, 3.4, z, gold); const sc = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffd890", toneMapped: false })); sc.position.set(CX + s * 7.7, 3.2, z + 2); G.add(sc); }
  // stage + screen + curtains
  bx(14, 0.6, 2.2, 0, 0.3, -9.8, mat("#2a1a1e", { roughness: 0.7 }));
  bx(12, 5.2, 0.15, 0, 3.6, -10.95, mat("#0a0808"));
  const scrC = document.createElement("canvas"); scrC.width = 512; scrC.height = 214; const scrT = new THREE.CanvasTexture(scrC); scrT.colorSpace = THREE.SRGBColorSpace;
  const rt = new THREE.WebGLRenderTarget(768, 320, { type: THREE.HalfFloatType });   // linear HDR: the composer's OutputPass tone-maps it with the rest of the frame
  const scrM = new THREE.MeshBasicMaterial({ map: scrT, toneMapped: false }); const screen = new THREE.Mesh(new THREE.PlaneGeometry(11, 4.6), scrM); screen.position.set(CX, 3.6, -10.85); G.add(screen);
  const curtM = fabric("#a01028", { sheen: 1, sheenColor: new THREE.Color("#ff6080"), roughness: 0.7 });
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const c = mesh(new THREE.CylinderGeometry(0.22, 0.22, 6.4, 10), curtM); c.position.set(CX + s * (5.8 + i * 0.32), 3.2, -10.7 + 0.05 * (i % 2)); G.add(c); }
  bx(14, 0.9, 0.4, 0, 6.5, -10.7, curtM);
  // stepped seating (rows) with seats
  const ROWS = []; const seatM = fabric("#8a1020", { sheen: 0.8, sheenColor: new THREE.Color("#ff5070") });
  for (let r = 0; r < 10; r++) { const z = -4 + r * 1.3, y = r * 0.26; if (r) bx(16, 0.26, 1.3, 0, y - 0.13, z, carpet); ROWS.push({ z, y }); }
  bx(16, 2.6, 0.2, 0, 1.3, 9.0, wallM);
  const seatPos = []; ROWS.forEach(({ z, y }, r) => { for (let i = 0; i < 12; i++) { const x = (i < 6 ? -1 : 1) * (1.0 + (i % 6) * 1.05); seatPos.push(V(CX + x, y, z)); } });
  const seatG = new THREE.Group(); G.add(seatG);
  { const sm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.8, 0.45, 0.7), seatM, seatPos.length), bm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.8, 0.8, 0.15), seatM, seatPos.length); const M4 = new THREE.Matrix4();
    seatPos.forEach((p, i) => { M4.makeTranslation(p.x, p.y + 0.42, p.z); sm.setMatrixAt(i, M4); M4.makeTranslation(p.x, p.y + 0.85, p.z + 0.38); bm.setMatrixAt(i, M4); }); sm.castShadow = bm.castShadow = true; seatG.add(sm, bm); }
  // audience: seated spectators (body capsule + head sphere + random fruit colour), skipping the front row's aisle seats
  const COLS = ["#ff6a6a", "#ffd23a", "#7dd65a", "#ff9a3a", "#c87aff", "#6ac8ff", "#ff8ab8", "#f4f0e0"];
  const audSeats = seatPos.map((p, i) => ({ p, i, h: hash(i * 7.3) })).filter((s) => s.h > 0.12);
  const NA = audSeats.length;
  const bodyI = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.26, 0.45, 4, 10), mat("#ffffff", { roughness: 0.6 }), NA), headI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 16, 12), mat("#ffffff", { roughness: 0.45, clearcoat: 0.4 }), NA);
  const eyeI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), mat("#ffffff", { roughness: 0.3 }), NA * 2);
  audSeats.forEach((s, i) => { const c = new THREE.Color(COLS[Math.floor(hash(s.i * 3.1) * COLS.length)]); headI.setColorAt(i, c); bodyI.setColorAt(i, c.clone().multiplyScalar(0.55)); });
  bodyI.frustumCulled = headI.frustumCulled = eyeI.frustumCulled = false; G.add(bodyI, headI, eyeI);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S1 = V(1, 1, 1), S0 = V(0, 0, 0);
  function setAudience(k, t, hideNear) {
    audSeats.forEach((s, i) => { const on = s.h < 0.12 + 0.88 * k && !(hideNear && s.p.distanceTo(hideNear) < 2.4); const b = 0.03 * S(t * 3 + s.i);
      const sc = on ? S1 : S0; M.compose(V(s.p.x, s.p.y + 0.85 + b, s.p.z - 0.02), Q, sc); bodyI.setMatrixAt(i, M); M.compose(V(s.p.x, s.p.y + 1.45 + b, s.p.z - 0.05), Q, sc); headI.setMatrixAt(i, M);
      for (const e of [0, 1]) { M.compose(V(s.p.x + (e ? 0.11 : -0.11), s.p.y + 1.5 + b, s.p.z - 0.32), Q, sc); eyeI.setMatrixAt(i * 2 + e, M); } });
    bodyI.instanceMatrix.needsUpdate = headI.instanceMatrix.needsUpdate = eyeI.instanceMatrix.needsUpdate = true;
  }
  setAudience(1, 0);
  // projector booth + beam
  const booth = bx(2.4, 1.0, 0.1, 0, 5.6, 9.95, new THREE.MeshBasicMaterial({ color: "#fff4d0", toneMapped: false }));
  const beamM = new THREE.MeshBasicMaterial({ color: "#fff0c8", transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 4.2, 20.6, 24, 1, true), beamM); beam.rotation.x = PI / 2 + Math.atan2(5.6 - 3.6, 20.6); beam.position.set(CX, 4.6, -0.45); G.add(beam);
  // golden reel in a glass case on the stage
  const reel = new THREE.Group(); reel.position.set(CX + 2.6, 0.6, -9.6); G.add(reel);
  { const pd = mesh(new THREE.CylinderGeometry(0.35, 0.4, 1.0, 20), mat("#2a1a1e", { roughness: 0.4 }), true); pd.position.y = 0.5; reel.add(pd);
    const r = new THREE.Group(); r.position.y = 1.4; reel.add(r); reel.userData.reel = r;
    for (const s of [-1, 1]) { const d = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 28), gold); d.rotation.x = PI / 2; d.position.z = s * 0.06; r.add(d); for (let i = 0; i < 5; i++) { const h = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 10), dark); h.rotation.x = PI / 2; const a = (i / 5) * PI * 2; h.position.set(C(a) * 0.2, S(a) * 0.2, s * 0.065); r.add(h); } }
    const hub = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 24), mat("#3a2a1a", { roughness: 0.6 })); hub.rotation.x = PI / 2; r.add(hub);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshPhysicalMaterial({ color: "#dff4ff", transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false })); glass.position.y = 1.45; reel.add(glass); reel.userData.glass = glass; }
  // popcorn stand (front left)
  { const st = bx(1.4, 1.1, 0.8, -5.6, 0.55, -7.2, mat("#e8283a", { roughness: 0.5 }), true); const top = bx(1.2, 1.0, 0.7, -5.6, 1.6, -7.2, new THREE.MeshPhysicalMaterial({ color: "#fff8e0", transparent: true, opacity: 0.35, roughness: 0.1 }));
    for (let i = 0; i < 40; i++) { const p = mesh(new THREE.SphereGeometry(0.06, 6, 5), mat("#fff4c0", { roughness: 0.9 })); p.position.set(CX - 5.6 + (hash(i) - 0.5) * 1.0, 1.2 + hash(i * 3) * 0.3, -7.2 + (hash(i * 5) - 0.5) * 0.5); G.add(p); }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.35), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(260, 70, (g, w, h) => { g.fillStyle = "#ffd23a"; g.fillRect(0, 0, w, h); g.fillStyle = "#a01028"; g.font = "italic 900 50px Inter"; g.textAlign = "center"; g.fillText("POPCORN", w / 2, 52); }) })); sg.position.set(CX - 5.6, 2.3, -6.84); G.add(sg); }
  const house = new THREE.PointLight("#ffe8c8", 0, 26, 1.0); house.position.set(CX, 6.4, 0); scene.add(house);
  const house2 = new THREE.PointLight("#ffe8c8", 0, 16, 1.0); house2.position.set(CX, 5.5, -7); scene.add(house2);
  const scrGlow = new THREE.PointLight("#bcd8ff", 0, 14, 1.2); scrGlow.position.set(CX, 3.6, -9.5); scene.add(scrGlow);
  const setLights = (k) => { house.intensity = 22 * k; house2.intensity = 10 * k; };
  let feedCam = null;
  const setFeed = (cam) => { feedCam = cam; scrM.map = cam ? rt.texture : scrT; scrM.needsUpdate = true; };
  const drawScreen = (fn) => { fn(scrC.getContext("2d"), scrC.width, scrC.height); scrT.needsUpdate = true; if (!feedCam) { scrM.map = scrT; } };
  function renderFeed(post) { if (!feedCam) return; const vis = screen.visible; screen.visible = false; const prev = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(scene, feedCam); renderer.setRenderTarget(prev); screen.visible = vis; }
  return { group: G, K, screen, rt, setFeed, renderFeed, drawScreen, scrGlow, seatPos, ROWS, setAudience, setLights, beam, booth, reel, house };
}

/* ---------- EP64 environment upgrade: makeStudio — a TV game-show studio (x ±9, z -9..9, ceiling 8).
   Glossy black stage with an LED ring (centre (0,-1), r 3.2) that pulses; an LED WALL above the prize door at the back (drawWall(fn), canvas
   640x260, 12 x 4.9 m at y 5.6); a PRIZE DOOR (two panels, opening 3 x 4.2 m at x 0, z -8.9; setDoor(k) slides them apart) with a lit closet
   behind it (z -9..-11.4); three contestant PODIUMS at PODS[i] = {x: -2.6/0/2.6, z: -1.6} (top y 1.05, the contestant stands at z -2.25
   facing +z) with a name screen (drawPodium(i, fn), canvas 256x128) and a big buzzer (buzz(i, k) lights it); a host desk at (5.0, 0.3)
   facing -x; a gold trophy on a pedestal in front of the door (trophy, top at y ~2.2); bleachers (z 4..9 rising) with an instanced studio
   audience (setAudience(k, t, cheer): cheer 0..1 makes them bounce and raise arms); an APPLAUSE sign over the bleachers facing the stage
   (setApplause(on, t)); two truss rigs with coloured moving spots (setLights(t, mode): mode 0 = calm, 1 = suspense (dim, one white spot
   at spotAt), 2 = party sweep); two TV pedestal cameras with red tally lights. ---------- */
function makeStudio(o = {}) {
  const TX = o.x ?? -33000, K = (x, y, z) => V(TX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(TX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const floorM = mat("#0c0c14", { roughness: 0.4, metalness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.35 }), wallM = mat("#14121e", { roughness: 0.8 }), steel = mat("#8a8e98", { metalness: 0.85, roughness: 0.35 }), gold = mat("#f2c23a", { metalness: 1, roughness: 0.22, emissive: "#4a3000", emissiveIntensity: 0.3 });
  bx(18, 0.1, 18, 0, -0.05, 0, floorM);
  bx(0.2, 8, 18, -9, 4, 0, wallM); bx(0.2, 8, 18, 9, 4, 0, wallM); bx(18, 0.2, 18, 0, 8.05, 0, mat("#08080c")); bx(18, 8, 0.2, 0, 4, 9.1, wallM);
  // back wall with the prize-door opening (x -1.5..1.5, y 0..4.2)
  const bm = mat("#1a1830", { roughness: 0.6 }); bx(7.5, 8, 0.3, -5.25, 4, -9, bm); bx(7.5, 8, 0.3, 5.25, 4, -9, bm); bx(3, 3.8, 0.3, 0, 6.1, -9, bm);
  // LED ring on the floor + radial strips
  const ringM = glow("#38c8ff"); const ring = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.06, 6, 96), ringM); ring.rotation.x = -PI / 2; ring.position.set(TX, 0.02, -1); G.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.04, 6, 80), glow("#ff3aa8")); ring2.rotation.x = -PI / 2; ring2.position.set(TX, 0.02, -1); G.add(ring2);
  const strips = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2, s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 1.6), glow(i % 2 ? "#ff3aa8" : "#38c8ff")); s.position.set(TX + S(a) * 4.4, 0.012, -1 + C(a) * 4.4); s.rotation.y = a; G.add(s); strips.push(s); }
  // LED wall
  const wallC = document.createElement("canvas"); wallC.width = 640; wallC.height = 260; const wallT = new THREE.CanvasTexture(wallC); wallT.colorSpace = THREE.SRGBColorSpace;
  const ledWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.9), new THREE.MeshBasicMaterial({ map: wallT, toneMapped: false })); ledWall.position.set(TX, 5.55, -8.83); G.add(ledWall);
  const drawWall = (fn) => { fn(wallC.getContext("2d"), wallC.width, wallC.height); wallT.needsUpdate = true; };
  drawWall((g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#3a0a6a"); gr.addColorStop(1, "#0a2a6a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.font = "italic 900 96px Inter"; g.textAlign = "center"; g.lineWidth = 10; g.strokeStyle = "#1a0830"; g.strokeText("GRAND PRIZE!", w / 2, 160); g.fillStyle = "#ffd23a"; g.fillText("GRAND PRIZE!", w / 2, 160); });
  // door frame + bulbs + sliding panels + closet
  const bulbs = []; const bulbM = glow("#fff0b0");
  for (let i = 0; i < 22; i++) { const u = i / 21; let x, y; if (u < 0.35) { x = -1.65; y = (u / 0.35) * 4.3; } else if (u < 0.65) { x = -1.65 + ((u - 0.35) / 0.3) * 3.3; y = 4.35; } else { x = 1.65; y = 4.3 - ((u - 0.65) / 0.35) * 4.3; } const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), bulbM); b.position.set(TX + x, y, -8.8); G.add(b); bulbs.push(b); }
  const panM = mat("#c8283a", { roughness: 0.35, metalness: 0.2, clearcoat: 1 }), starT = canvasTex(128, 256, (g, w, h) => { g.fillStyle = "#c8283a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd23a"; g.font = "900 110px Inter"; g.textAlign = "center"; g.fillText("?", w / 2, 170); });
  const pans = [-1, 1].map((s) => { const p = mesh(new THREE.BoxGeometry(1.5, 4.2, 0.12), [panM, panM, panM, panM, mat("#ffffff", { map: starT, roughness: 0.35, clearcoat: 1 }), panM], true); p.position.set(TX + s * 0.75, 2.1, -8.95); G.add(p); return p; });
  const setDoor = (k) => { pans.forEach((p, i) => { p.position.x = TX + (i ? 1 : -1) * (0.75 + 1.55 * k); }); closetL.intensity = 14 * Math.min(1, k * 3); };
  bx(3.4, 0.1, 2.6, 0, -0.04, -10.2, mat("#2a2440")); bx(0.15, 4.4, 2.6, -1.65, 2.2, -10.2, mat("#3a2a5a")); bx(0.15, 4.4, 2.6, 1.65, 2.2, -10.2, mat("#3a2a5a")); bx(3.4, 4.4, 0.15, 0, 2.2, -11.45, mat("#4a3a7a")); bx(3.4, 0.15, 2.6, 0, 4.35, -10.2, mat("#2a2440"));
  const closetL = new THREE.PointLight("#ffe0a0", 0, 6, 1.2); closetL.position.set(TX, 3.6, -10.2); G.add(closetL);
  // trophy on a pedestal
  const trophy = new THREE.Group(); trophy.position.set(TX, 0, -6.6); G.add(trophy);
  { const pd = mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.1, 24), mat("#e8e4f0", { roughness: 0.3, clearcoat: 1 }), true); pd.position.y = 0.55; trophy.add(pd);
    const pts = [[0, 0], [0.28, 0], [0.28, 0.08], [0.1, 0.14], [0.07, 0.4], [0.12, 0.48], [0.34, 0.62], [0.42, 0.95], [0.4, 1.0], [0, 1.0]].map(([x, y]) => new THREE.Vector2(x, y));
    const cup = mesh(new THREE.LatheGeometry(pts, 32), gold, true); cup.position.y = 1.1; trophy.add(cup); trophy.userData.cup = cup;
    for (const s of [-1, 1]) { const h = mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 20, PI), gold); h.position.set(s * 0.42, 1.95, 0); h.rotation.z = s * -PI / 2; trophy.add(h); } }
  // podiums
  const PODS = [-2.6, 0, 2.6].map((x) => ({ x, z: -1.6 }));
  const podM = mat("#e8e8f4", { roughness: 0.3, clearcoat: 1 }), podTrim = glow("#38c8ff");
  const podC = [], podT = [], buzzers = [];
  PODS.forEach((p, i) => { bx(1.5, 1.0, 0.8, p.x, 0.5, p.z, podM, true); const tr = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.06, 0.86), podTrim); tr.position.set(TX + p.x, 1.02, p.z); G.add(tr);
    const c = document.createElement("canvas"); c.width = 256; c.height = 128; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; podC.push(c); podT.push(t);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.set(TX + p.x, 0.55, p.z + 0.41); G.add(scr);
    const base = mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.08, 20), mat("#222230", { roughness: 0.4 })); base.position.set(TX + p.x, 1.08, p.z - 0.05); G.add(base);
    const bm2 = new THREE.MeshStandardMaterial({ color: "#e8283a", roughness: 0.3, emissive: "#ff2030", emissiveIntensity: 0 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 12, 0, PI * 2, 0, PI / 2), bm2); b.position.set(TX + p.x, 1.12, p.z - 0.05); G.add(b); buzzers.push(b); });
  const drawPodium = (i, fn) => { fn(podC[i].getContext("2d"), 256, 128); podT[i].needsUpdate = true; };
  ["?", "?", "?"].forEach((n, i) => drawPodium(i, (g, w, h) => { g.fillStyle = "#101830"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd23a"; g.font = "900 70px Inter"; g.textAlign = "center"; g.fillText(n, w / 2, 90); }));
  const buzz = (i, k) => { buzzers[i].material.emissiveIntensity = 3 * k; buzzers[i].scale.y = 1 - 0.35 * k; };
  // host desk
  { bx(0.9, 1.1, 1.8, 5.0, 0.55, 0.3, mat("#3a1a6a", { roughness: 0.4, clearcoat: 1 }), true); const tr = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.05, 1.86), glow("#ff3aa8")); tr.position.set(TX + 5.0, 1.12, 0.3); G.add(tr); }
  // bleachers + audience
  const ROWS = []; const stepM = mat("#24203a", { roughness: 0.8 });
  for (let r = 0; r < 6; r++) { const z = 4.2 + r * 0.9, y = 0.3 + r * 0.4; bx(17.6, y, 0.9, 0, y / 2, z, stepM); ROWS.push({ z, y }); }
  const seats = []; ROWS.forEach(({ z, y }, r) => { for (let i = 0; i < 14; i++) { const x = -7.8 + i * 1.2 + (r % 2) * 0.3; if (Math.abs(x) < 0.6 && r < 2) continue; seats.push({ p: V(TX + x, y, z), i: seats.length, h: hash(seats.length * 5.7 + 1) }); } });
  const COLS = ["#ff6a6a", "#ffd23a", "#7dd65a", "#ff9a3a", "#c87aff", "#6ac8ff", "#ff8ab8", "#f4f0e0"]; const NA = seats.length;
  const bodyI = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.26, 0.45, 4, 10), mat("#ffffff", { roughness: 0.6 }), NA), headI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 16, 12), mat("#ffffff", { roughness: 0.45, clearcoat: 0.4 }), NA);
  const eyeI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), mat("#ffffff", { roughness: 0.3 }), NA * 2), armI = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.06, 0.4, 3, 6), mat("#ffffff", { roughness: 0.6 }), NA * 2);
  seats.forEach((s, i) => { const c = new THREE.Color(COLS[Math.floor(hash(s.i * 3.1) * COLS.length)]); headI.setColorAt(i, c); bodyI.setColorAt(i, c.clone().multiplyScalar(0.55)); armI.setColorAt(i * 2, c.clone().multiplyScalar(0.55)); armI.setColorAt(i * 2 + 1, c.clone().multiplyScalar(0.55)); });
  bodyI.frustumCulled = headI.frustumCulled = eyeI.frustumCulled = armI.frustumCulled = false; G.add(bodyI, headI, eyeI, armI);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S1 = V(1, 1, 1), S0 = V(0, 0, 0), E = new THREE.Euler();
  function setAudience(k, t, cheer = 0) {
    seats.forEach((s, i) => { const on = s.h < k; const b = 0.03 * S(t * 3 + s.i) + cheer * 0.16 * Math.abs(S(t * 7 + s.i * 1.7)); const sc = on ? S1 : S0, p = s.p;
      M.compose(V(p.x, p.y + 0.55 + b, p.z), Q, sc); bodyI.setMatrixAt(i, M); M.compose(V(p.x, p.y + 1.15 + b, p.z), Q, sc); headI.setMatrixAt(i, M);
      for (const e of [0, 1]) { M.compose(V(p.x + (e ? 0.11 : -0.11), p.y + 1.2 + b, p.z - 0.27), Q, sc); eyeI.setMatrixAt(i * 2 + e, M);
        const up = cheer * (0.6 + 0.4 * S(t * 9 + s.i + e)); E.set(0, 0, (e ? -1 : 1) * (0.35 + 2.4 * up)); Q.setFromEuler(E); M.compose(V(p.x + (e ? 0.3 : -0.3), p.y + 0.75 + b + 0.35 * up, p.z), Q, sc); armI.setMatrixAt(i * 2 + e, M); Q.identity(); } });
    bodyI.instanceMatrix.needsUpdate = headI.instanceMatrix.needsUpdate = eyeI.instanceMatrix.needsUpdate = armI.instanceMatrix.needsUpdate = true;
  }
  setAudience(1, 0);
  // APPLAUSE sign (faces the stage, -z)
  const apC = document.createElement("canvas"); apC.width = 512; apC.height = 128; const apT = new THREE.CanvasTexture(apC); apT.colorSpace = THREE.SRGBColorSpace;
  const apS = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ map: apT, toneMapped: false })); apS.position.set(TX, 6.4, 8.9); apS.rotation.y = PI; G.add(apS);
  const setApplause = (on, t = 0) => { const g = apC.getContext("2d"); const lit = on && Math.floor(t * 4) % 2 === 0; g.fillStyle = "#1a0a0a"; g.fillRect(0, 0, 512, 128); g.strokeStyle = lit ? "#ff3a3a" : "#4a1a1a"; g.lineWidth = 8; g.strokeRect(6, 6, 500, 116); g.fillStyle = lit ? "#ff4a3a" : "#4a1a1a"; g.font = "900 80px Inter"; g.textAlign = "center"; g.fillText("APPLAUSE", 256, 94); apT.needsUpdate = true; };
  setApplause(false);
  // trusses + moving spots
  const trM = mat("#3a3a44", { metalness: 0.8, roughness: 0.4 });
  for (const z of [-4.5, 2.5]) { bx(16, 0.12, 0.12, 0, 7.2, z - 0.25, trM); bx(16, 0.12, 0.12, 0, 7.2, z + 0.25, trM); bx(16, 0.12, 0.12, 0, 7.6, z, trM); for (let i = -7; i <= 7; i++) { const d = mesh(new THREE.BoxGeometry(0.04, 0.6, 0.04), trM); d.position.set(TX + i, 7.38, z); d.rotation.z = (i % 2) * 0.6 - 0.3; G.add(d); } }
  const SPOTC = ["#ff3aa8", "#38c8ff", "#ffd23a", "#ffffff"]; const spots = [];
  [[-5, -4.5], [-1.7, -4.5], [1.7, -4.5], [5, -4.5], [-3.5, 2.5], [3.5, 2.5]].forEach(([x, z], i) => { const can = mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.45, 12), mat("#18181e", { roughness: 0.5 })); can.position.set(TX + x, 6.85, z); G.add(can);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), glow(SPOTC[i % 4])); lens.rotation.x = PI / 2; lens.position.set(TX + x, 6.6, z); G.add(lens);
    const L = new THREE.SpotLight(SPOTC[i % 4], 0, 22, 0.32, 0.5, 1.2); L.position.set(TX + x, 6.6, z); G.add(L); G.add(L.target); spots.push({ L, x, z, lens }); });
  const keyS = new THREE.SpotLight("#ffffff", 0, 20, 0.2, 0.4, 1.0); keyS.position.set(TX, 7.0, 1.5); G.add(keyS); G.add(keyS.target);
  const fill = new THREE.PointLight("#c8c8ff", 18, 20, 1.2); fill.position.set(TX, 5.5, 3); G.add(fill);
  let spotAt = V(TX, 0, -2.2);
  function setLights(t, mode = 0, at) { if (at) spotAt = at;
    spots.forEach((s, i) => { const sw = mode === 2 ? 2.4 : 0.6; s.L.target.position.set(TX + s.x * 0.4 + S(t * (0.7 + 0.13 * i) + i) * sw * 1.6, 0, -1 + C(t * (0.6 + 0.1 * i) + i * 2) * sw); s.L.target.updateMatrixWorld();
      s.L.intensity = mode === 1 ? 0 : mode === 2 ? 40 : 22; s.lens.visible = mode !== 1; });
    keyS.intensity = mode === 1 ? 22 : 0; keyS.target.position.copy(spotAt); keyS.target.updateMatrixWorld(); keyS.position.set(spotAt.x, 7.0, spotAt.z + 1.5);
    fill.intensity = mode === 1 ? 3 : 18; const pulse = 0.5 + 0.5 * S(t * (mode === 2 ? 9 : 3));
    ringM.color.setHSL(mode === 2 ? (t * 0.3) % 1 : 0.55, 1, mode === 1 ? 0.15 : 0.35 + 0.25 * pulse);
    strips.forEach((s, i) => (s.visible = mode === 2 ? Math.floor(t * 8 + i) % 2 === 0 : mode !== 1));
    bulbs.forEach((b, i) => (b.visible = mode === 1 ? false : Math.floor(t * 6 + i) % 3 !== 0)); }
  setLights(0, 0); setDoor(0);
  // TV pedestal cameras
  const tvcams = [[-5.4, 3.2, 0.5], [3.4, 3.6, -0.4]].map(([x, z, ry]) => { const g = new THREE.Group(); g.position.set(TX + x, 0, z); g.rotation.y = PI + ry; G.add(g);
    const post = mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.4, 10), steel); post.position.y = 0.7; g.add(post); const ft = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 3), mat("#222228")); ft.position.y = 0.06; g.add(ft);
    const body = mesh(new THREE.BoxGeometry(0.4, 0.42, 0.8), mat("#2a2a32", { roughness: 0.5 }), true); body.position.set(0, 1.6, 0); g.add(body); const lensC = mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.4, 16), mat("#111")); lensC.rotation.x = PI / 2; lensC.position.set(0, 1.6, 0.58); g.add(lensC);
    const tally = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), glow("#ff2020")); tally.position.set(0, 1.86, 0.3); g.add(tally); return g; });
  return { group: G, K, drawWall, drawPodium, buzz, setDoor, setLights, setAudience, setApplause, PODS, trophy, tvcams, ledWall, pans, closetL, keyS, ROWS };
}

/* ---------- EP67 environment upgrade: makeKitchen — a restaurant kitchen with a walk-in freezer (kitchen x -7..7, z -6..6, ceiling 4.2).
   Back wall z -6: range (x -3..1) with 4 burner flames (setBurners(on, t)), pots that steam (steam puffs instanced, update(t)), extractor hood;
   hanging pans on a rail; steel prep island at (0, 1.0) top y 0.95 with a cutting board, a chef's knife (knife, can be taken) and a fruit
   bowl; a high shelf on the left wall (x -6.6) with the GOLDEN WHISK (whisk) at y 2.6; the pass window with heat lamps and order tickets on
   the front-left; swinging double doors at (-3.5, 6) (setDoors(k)). Walk-in FREEZER on the right: room x 7.2..11.4, z -4.4..1.2, its door
   (hinged at z -0.3, opening x 7, z -2.4..-0.3) swings with setFreezer(k); inside: blue light (freezerL), frosty shelves with boxes and
   ice-cream tubs, frost particles, fog. ---------- */
function makeKitchen(o = {}) {
  const KX = o.x ?? -36000, K = (x, y, z) => V(KX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(KX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const tileT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#c8ccd0"; g.fillRect(0, 0, w, w); g.fillStyle = "#f4f6f8"; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) g.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); });
  tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(5, 2);
  const floorT = canvasTex(256, 256, (g, w) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#3a3a3e" : "#a8262c"; g.fillRect(i * 32, j * 32, 32, 32); } });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(4, 4);
  const wallM = mat("#ffffff", { map: tileT, roughness: 0.35 }), steel = mat("#c4c8cc", { metalness: 0.9, roughness: 0.28 }), dark = mat("#2a2a2e", { roughness: 0.5 });
  bx(18.6, 0.1, 12, 2.2, -0.05, 0, mat("#ffffff", { map: floorT, roughness: 0.5, clearcoat: 0.4 }));
  bx(14, 4.4, 0.2, 0, 2.2, -6.1, wallM); bx(0.2, 4.4, 12, -7.1, 2.2, 0, wallM); bx(14, 0.2, 12, 0, 4.3, 0, mat("#e8e8ea", { roughness: 0.8 }));
  bx(3.4, 4.4, 0.2, -5.4, 2.2, 6.1, wallM); bx(9.2, 4.4, 0.2, 2.5, 2.2, 6.1, wallM); bx(2.0, 1.4, 0.2, -3.5, 3.6, 6.1, wallM);
  // right wall = freezer front wall (x 7) with the door gap z -2.4..-0.3
  const fzM = mat("#d8e0e8", { metalness: 0.6, roughness: 0.35 });
  bx(0.25, 4.4, 3.6, 7.1, 2.2, -4.2, wallM); bx(0.25, 4.4, 6.3, 7.1, 2.2, 2.85, wallM); bx(0.25, 1.6, 2.1, 7.1, 3.5, -1.35, fzM);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: canvasTex(320, 80, (g, w, h) => { g.fillStyle = "#1a4a8a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; g.font = "900 46px Inter"; g.textAlign = "center"; g.fillText("FREEZER", w / 2, 58); }) }));
  sg.position.set(KX + 6.96, 3.2, -1.35); sg.rotation.y = -PI / 2; G.add(sg);
  // range + hood + burners + pots
  bx(4.0, 0.95, 1.0, -1.0, 0.475, -5.5, steel, true); bx(4.0, 0.05, 1.0, -1.0, 0.97, -5.5, dark);
  bx(4.4, 0.8, 1.3, -1.0, 3.7, -5.4, steel);
  const flames = []; const flM = new THREE.MeshBasicMaterial({ color: "#4aa0ff", toneMapped: false, transparent: true, opacity: 0.85 });
  [-2.4, -1.4, -0.6, 0.4].forEach((x, i) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 20), flM); r.rotation.x = PI / 2; r.position.set(KX + x, 1.01, -5.5); G.add(r); flames.push(r); });
  const potM = mat("#8a8e94", { metalness: 0.9, roughness: 0.3 }); const pots = [];
  [[-2.4, 0.32], [-0.6, 0.26], [0.4, 0.2]].forEach(([x, r]) => { const p = mesh(new THREE.CylinderGeometry(r, r * 0.95, r * 1.3, 20), potM, true); p.position.set(KX + x, 1.0 + r * 0.65, -5.5); G.add(p); pots.push(V(KX + x, 1.0 + r * 1.3, -5.5)); });
  const NST = 30, stI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.18, depthWrite: false }), NST); stI.frustumCulled = false; G.add(stI);
  const burnL = new THREE.PointLight("#ff9a4a", 4, 4, 1.5); burnL.position.set(KX - 1, 1.4, -5.2); G.add(burnL);
  const setBurners = (on, t = 0) => { flames.forEach((f, i) => { f.visible = on; f.scale.setScalar(1 + 0.08 * S(t * 23 + i)); }); burnL.intensity = on ? 4 + 0.6 * S(t * 17) : 0; };
  // pan rail
  bx(4.2, 0.05, 0.05, -1.0, 3.0, -4.2, steel);
  for (let i = 0; i < 5; i++) { const pan = new THREE.Group(); pan.position.set(KX - 2.8 + i * 0.9, 3.0, -4.2); G.add(pan); const d = mesh(new THREE.CylinderGeometry(0.22 + 0.04 * (i % 2), 0.2, 0.06, 20), mat(i % 2 ? "#2a2a2e" : "#c87a4a", { metalness: 0.8, roughness: 0.35 })); d.rotation.x = PI / 2; d.position.y = -0.62; pan.add(d); const h = mesh(new THREE.BoxGeometry(0.04, 0.4, 0.03), dark); h.position.y = -0.25; pan.add(h); }
  // prep island + board + knife + fruit bowl
  bx(3.2, 0.9, 1.4, 0, 0.45, 1.0, steel, true); bx(3.3, 0.06, 1.5, 0, 0.93, 1.0, steel);
  bx(0.9, 0.05, 0.5, -0.6, 0.985, 1.0, mat("#b8864a", { roughness: 0.7 }));
  const knife = new THREE.Group(); knife.position.set(KX - 0.6, 1.02, 1.0); G.add(knife);
  { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.012, 0.11), mat("#e8ecf0", { metalness: 1, roughness: 0.12 })); bl.position.x = 0.32; knife.add(bl); const hd = mesh(new THREE.BoxGeometry(0.22, 0.04, 0.05), mat("#1a1a1a")); knife.add(hd); }
  { const bowl = mesh(new THREE.SphereGeometry(0.32, 20, 10, 0, PI * 2, PI / 2, PI / 2), mat("#ffffff", { roughness: 0.3, clearcoat: 1, side: THREE.DoubleSide })); bowl.position.set(KX + 0.9, 1.28, 1.0); G.add(bowl);
    [["#e8283a", 0.09], ["#7dd65a", 0.08], ["#ff9a3a", 0.1], ["#7a3ac8", 0.07]].forEach(([c, r], i) => { const f = mesh(new THREE.SphereGeometry(r, 12, 8), mat(c, { roughness: 0.4, clearcoat: 0.6 })); f.position.set(KX + 0.9 + (i - 1.5) * 0.12, 1.06 + (i % 2) * 0.05, 1.0 + (i % 2 ? 0.08 : -0.06)); G.add(f); }); }
  // high shelf + golden whisk
  bx(0.5, 0.06, 2.6, -6.75, 2.45, -1.2, steel); for (const z of [-2.3, -0.1]) bx(0.05, 0.4, 0.05, -6.95, 2.25, z, steel);
  const whisk = new THREE.Group(); whisk.position.set(KX - 6.7, 2.62, -1.2); whisk.rotation.z = PI / 2 - 0.2; G.add(whisk);
  { const gm = mat("#ffd23a", { metalness: 1, roughness: 0.2, emissive: "#5a3a00", emissiveIntensity: 0.5 }); const hd = mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.32, 10), gm); hd.position.y = -0.2; whisk.add(hd);
    for (let i = 0; i < 6; i++) { const w = mesh(new THREE.TorusGeometry(0.1, 0.008, 6, 20, PI), gm); w.rotation.y = (i / 6) * PI; w.scale.y = 2.0; w.position.y = -0.04; w.rotation.z = PI; whisk.add(w); } }
  const whiskL = new THREE.PointLight("#ffd890", 3, 2.5, 1.5); whiskL.position.set(KX - 6.3, 2.9, -1.2); G.add(whiskL);
  // pass window + heat lamps + tickets
  bx(2.6, 0.08, 0.6, -5.4, 1.15, 5.6, steel);
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.2, 12, 1, true), new THREE.MeshBasicMaterial({ color: "#ff6a2a", toneMapped: false, side: THREE.DoubleSide })); l.position.set(KX - 6.2 + i * 0.8, 2.3, 5.6); G.add(l); }
  for (let i = 0; i < 4; i++) { const tk = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.32), new THREE.MeshBasicMaterial({ color: "#fffbe8" })); tk.position.set(KX - 6.4 + i * 0.45, 2.75, 5.98); tk.rotation.y = PI; tk.rotation.z = (hash(i) - 0.5) * 0.2; G.add(tk); }
  // swinging doors to the dining room
  const doors = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(KX - 3.5 + s * 1.0, 0, 6.05); G.add(g); const d = mesh(new THREE.BoxGeometry(0.98, 2.4, 0.06), steel, true); d.position.set(-s * 0.49, 1.3, 0); g.add(d); const win = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), new THREE.MeshBasicMaterial({ color: "#ffe0a0" })); win.position.set(-s * 0.49, 1.85, -0.035); win.rotation.y = PI; g.add(win); return { g, s }; });
  const setDoors = (k) => doors.forEach(({ g, s }) => (g.rotation.y = s * 1.3 * k));
  // ---- walk-in freezer
  const frT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#d8e8f4"; g.fillRect(0, 0, w, w); g.strokeStyle = "#aac0d4"; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, w); g.stroke(); } for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(255,255,255,0.7)"; g.fillRect(hash(i) * w, hash(i * 3) * w, 6 + 10 * hash(i * 5), 2); } });
  frT.wrapS = frT.wrapT = THREE.RepeatWrapping; frT.repeat.set(2, 1);
  const frW = mat("#ffffff", { map: frT, roughness: 0.4, metalness: 0.3 });
  bx(4.4, 0.1, 5.8, 9.3, -0.04, -1.6, mat("#b8c8d8", { roughness: 0.3, metalness: 0.4 })); bx(4.4, 0.2, 5.8, 9.3, 3.6, -1.6, frW);
  bx(0.2, 3.6, 5.8, 11.5, 1.8, -1.6, frW); bx(4.4, 3.6, 0.2, 9.3, 1.8, -4.5, frW); bx(4.4, 3.6, 0.2, 9.3, 1.8, 1.3, frW);
  const shelfM = mat("#9aa8b4", { metalness: 0.7, roughness: 0.4 }); const boxCols = ["#e8e0d0", "#c8d8e8", "#f0c8d0", "#d8f0d8"];
  for (const [x, z0, z1] of [[11.0, -4.1, 0.9]]) for (let lv = 0; lv < 4; lv++) { bx(0.7, 0.04, z1 - z0, x, 0.4 + lv * 0.75, (z0 + z1) / 2, shelfM); for (let i = 0; i < 6; i++) { if (hash(lv * 9 + i) < 0.25) continue; bx(0.5, 0.35 + 0.15 * hash(i + lv), 0.6, x, 0.42 + lv * 0.75 + 0.2, z0 + 0.45 + i * 0.82, mat(boxCols[(i + lv) % 4], { roughness: 0.7 })); } }
  for (let lv = 0; lv < 3; lv++) { bx(3.4, 0.04, 0.6, 9.2, 0.5 + lv * 0.85, -4.1, shelfM); for (let i = 0; i < 5; i++) { const tub = mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.3, 14), mat(["#ff8ab8", "#fff4d0", "#8ad0ff", "#c88a5a"][(i + lv) % 4], { roughness: 0.5 })); tub.position.set(KX + 7.8 + i * 0.7, 0.67 + lv * 0.85, -4.1); G.add(tub); } }
  const freezerL = new THREE.PointLight("#9ad0ff", 0, 9, 1.2); freezerL.position.set(KX + 9.3, 3.2, -1.6); G.add(freezerL);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: "#dff0ff", toneMapped: false })); bulb.position.set(KX + 9.3, 3.45, -1.6); G.add(bulb);
  const NFR = 60, frost = new THREE.InstancedMesh(new THREE.SphereGeometry(0.015, 5, 4), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), NFR); frost.frustumCulled = false; G.add(frost);
  // freezer door (hinged at z -0.3, swings out into the kitchen)
  const fdoor = new THREE.Group(); fdoor.position.set(KX + 7.1, 0, -0.3); G.add(fdoor);
  { const d = mesh(new THREE.BoxGeometry(0.22, 2.8, 2.1), fzM, true); d.position.set(0, 1.4, -1.05); fdoor.add(d); const hdl = mesh(new THREE.BoxGeometry(0.1, 0.5, 0.08), dark); hdl.position.set(-0.16, 1.3, -1.8); fdoor.add(hdl); const hdl2 = mesh(new THREE.BoxGeometry(0.1, 0.5, 0.08), dark); hdl2.position.set(0.16, 1.3, -1.8); fdoor.add(hdl2);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), new THREE.MeshPhysicalMaterial({ color: "#bfe0ff", roughness: 0.1, transparent: true, opacity: 0.5 })); win.position.set(-0.12, 2.0, -1.05); win.rotation.y = -PI / 2; fdoor.add(win); }
  const setFreezer = (k) => { fdoor.rotation.y = -1.6 * k; };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion();
  function update(t) {
    for (let i = 0; i < NST; i++) { const p = pots[i % 3], u = (t * 0.5 + hash(i * 3.7)) % 1; M.compose(V(p.x + 0.15 * S(t + i) * u, p.y + u * 2.0, p.z + 0.1 * C(t * 0.7 + i) * u), Q, V(1, 1, 1).multiplyScalar(0.5 + 2.0 * u)); stI.setMatrixAt(i, M); } stI.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NFR; i++) { const y = 3.4 - ((t * (0.15 + 0.1 * hash(i)) + hash(i * 5) * 3.4) % 3.4); M.compose(K(7.6 + hash(i * 7) * 3.6, y, -4.2 + hash(i * 11) * 5.2), Q, V(1, 1, 1)); frost.setMatrixAt(i, M); } frost.instanceMatrix.needsUpdate = true;
  }
  setBurners(true); setFreezer(0); update(0);
  return { group: G, K, knife, whisk, setBurners, setDoors, setFreezer, freezerL, update, doors, fdoor, pots };
}
/* ---------- EP70 environment upgrade: makeBowling({x}) — a cosmic bowling alley at fruit scale (props ~2x human size).
   Room x -6.4..6.4, z -24.5..6.5, ceiling 4.6. THREE LANES centred at x = LANES[i] (-3.4, 0, 3.4), 2.2 wide, foul line at z 0, pin
   decks at z -19.6..-21.2, the pit behind them (z -21.6..-23.4) under a hanging masking unit with a "FRUIT BOWL" neon face. Gutters with
   neon strips, approach carpet z 0..3, benches and a ball return at x ±1.7 (z 3..5), scoring screens over the approach (drawScreen(i, painter)),
   a golden-pin trophy on a pedestal at (5.4, 0, 5.2). Pins: pins[lane][j] (10 per lane, j = 0 head pin) with .home; setPins(lane, t,
   hitT, power) knocks them down from hitT with seeded scatter (fly back, spin, fall into the pit) and resets them before hitT.
   setNeon(k) dims the neon/blacklight; spots (one per lane) light the decks. ---------- */
function makeBowling(o = {}) {
  const BX = o.x ?? -39000, K = (x, y, z) => V(BX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(BX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const neon = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }); const NEON = [];
  const LANES = [-3.4, 0, 3.4], LW = 2.2, L0 = 0, PZ = -19.6;
  // floor, walls, ceiling
  const carpT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#1a1030"; g.fillRect(0, 0, w, w); const cs = ["#ff3ab8", "#3ae8ff", "#ffe23a", "#7a3aff"]; for (let i = 0; i < 60; i++) { g.strokeStyle = cs[i % 4]; g.lineWidth = 4; g.beginPath(); const x = hash(i) * w, y = hash(i * 3) * w; if (i % 3 === 0) g.arc(x, y, 8 + 10 * hash(i * 7), 0, 6.3); else { g.moveTo(x, y); g.lineTo(x + 20, y + 14); g.lineTo(x + 6, y + 28); } g.stroke(); } });
  carpT.wrapS = carpT.wrapT = THREE.RepeatWrapping; carpT.repeat.set(4, 1.4);
  bx(12.8, 0.1, 3.6, 0, -0.05, 4.7, mat("#ffffff", { map: carpT, roughness: 0.95 }));
  const wallT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#140c28"; g.fillRect(0, 0, w, w); const cs = ["#ff3ab8", "#3ae8ff", "#ffe23a"]; for (let i = 0; i < 26; i++) { g.fillStyle = cs[i % 3]; g.globalAlpha = 0.55; const x = hash(i * 5) * w, y = hash(i * 9) * w; g.beginPath(); g.arc(x, y, 3 + 5 * hash(i), 0, 6.3); g.fill(); } g.globalAlpha = 1; });
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(6, 2);
  const wallM = mat("#ffffff", { map: wallT, roughness: 0.8 }), dark = mat("#120a1e", { roughness: 0.7 }), steel = mat("#a8acb4", { metalness: 0.85, roughness: 0.3 });
  bx(0.2, 4.6, 31, -6.5, 2.3, -9, wallM); bx(0.2, 4.6, 31, 6.5, 2.3, -9, wallM); bx(13, 4.6, 0.2, 0, 2.3, 6.6, wallM); bx(13, 4.6, 0.2, 0, 2.3, -24.6, dark);
  bx(13, 0.2, 31, 0, 4.7, -9, mat("#0c0816", { roughness: 0.9 }));
  bx(12.8, 0.1, 2.4, 0, -0.05, 1.7, mat("#2a1e3a", { roughness: 0.6 }));   // approach floor between carpet and foul line... (z 0.5..2.9)
  // lanes
  const laneT = canvasTex(128, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = ["#e8c48a", "#dcb478", "#f0cc94", "#d8ae70"][i % 4]; g.fillRect((i * w) / 16, 0, w / 16 + 1, h); } g.fillStyle = "rgba(120,70,20,0.18)"; for (let i = 0; i < 40; i++) g.fillRect(hash(i) * w, hash(i * 3) * h, 2, 30 + 40 * hash(i * 7));
    g.fillStyle = "#3a1a6a"; for (let i = 0; i < 7; i++) { const x = (w * (i + 1)) / 8, y = h * 0.78 - Math.abs(i - 3) * 14; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x - 5, y + 6); g.lineTo(x + 5, y + 6); g.fill(); } });
  const laneM = mat("#ffffff", { map: laneT, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.4 });
  const gutM = mat("#3a3a44", { metalness: 0.6, roughness: 0.4 });
  for (const lx of LANES) { const ln = bx(LW, 0.08, 22.4, lx, 0.0, -10.4, laneM); ln.position.y = 0.0;
    for (const s of [-1, 1]) { const gx = lx + s * (LW / 2 + 0.22); const gu = mesh(new THREE.CylinderGeometry(0.22, 0.22, 22.4, 12, 1, true, PI / 2, PI), gutM); gu.rotation.x = PI / 2; gu.rotation.y = 0; gu.position.set(BX + gx, 0.04, -10.4); G.add(gu);
      const ns = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 22.4), neon(s < 0 ? "#3ae8ff" : "#ff3ab8")); ns.position.set(BX + gx + s * 0.25, 0.08, -10.4); G.add(ns); NEON.push(ns); }
    const fl = new THREE.Mesh(new THREE.BoxGeometry(LW, 0.012, 0.06), neon("#ff2a2a")); fl.position.set(BX + lx, 0.05, L0); G.add(fl); NEON.push(fl); }
  for (const dx of [-1.7, 1.7]) bx(0.4, 0.3, 22.4, dx, 0.12, -10.4, mat("#2a1e3a", { roughness: 0.5 }));   // dividers (ball-return channels)
  bx(0.4, 0.3, 22.4, -5.3, 0.12, -10.4, dark); bx(0.4, 0.3, 22.4, 5.3, 0.12, -10.4, dark);
  // pit + masking unit with the neon face
  bx(12.8, 0.4, 2.0, 0, -0.35, -22.5, mat("#050308", { roughness: 1 }));
  const maskT = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = "#0e0820"; g.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { const cx = (w * (i + 0.5)) / 3; let fs = 70; g.font = "italic 900 70px Inter"; const tw = g.measureText("FRUIT BOWL").width; if (tw > w / 3 * 0.88) fs = Math.floor(70 * (w / 3 * 0.88) / tw); g.font = "italic 900 " + fs + "px Inter"; g.textAlign = "center"; g.lineWidth = 6; g.strokeStyle = ["#ff3ab8", "#3ae8ff", "#ffe23a"][i]; g.strokeText("FRUIT BOWL", cx, 80 + fs * 0.34); } });
  const maskU = new THREE.Mesh(new THREE.BoxGeometry(12.8, 1.4, 0.4), [dark, dark, dark, dark, new THREE.MeshBasicMaterial({ map: maskT, toneMapped: false }), dark]); maskU.position.set(BX, 3.2, -19.0); G.add(maskU); NEON.push(maskU);
  bx(12.8, 0.15, 3.6, 0, 3.9, -20.8, dark);
  // pins
  const pinG = new THREE.LatheGeometry([[0.001, 0], [0.11, 0.02], [0.16, 0.2], [0.17, 0.32], [0.12, 0.52], [0.07, 0.62], [0.08, 0.7], [0.095, 0.76], [0.06, 0.84], [0.001, 0.86]].map(([r, y]) => new THREE.Vector2(r, y)), 18);
  const pinT = canvasTex(64, 128, (g, w, h) => { g.fillStyle = "#fbfbf6"; g.fillRect(0, 0, w, h); g.fillStyle = "#e82a3a"; g.fillRect(0, h * 0.2, w, 7); g.fillRect(0, h * 0.27, w, 7); });
  const pinM = mat("#ffffff", { map: pinT, roughness: 0.25, clearcoat: 1 });
  const ROWS_ = [[0, 0], [-0.5, -0.55], [0.5, -0.55], [-1, -1.1], [0, -1.1], [1, -1.1], [-1.5, -1.65], [-0.5, -1.65], [0.5, -1.65], [1.5, -1.65]];
  const pins = LANES.map((lx) => ROWS_.map(([px, pz]) => { const p = mesh(pinG, pinM, true); p.home = V(BX + lx + px * 0.6, 0.04, PZ + pz); p.position.copy(p.home); G.add(p); return p; }));
  function setPins(lane, t, hitT, power = 1) { pins[lane].forEach((p, j) => { p.position.copy(p.home); p.rotation.set(0, 0, 0); p.visible = true; if (t < hitT) return;
    const [px, pz] = ROWS_[j], delay = (-pz) * 0.06, u = Math.max(0, t - hitT - delay); if (u <= 0) return;
    const side = px === 0 ? (hash(j * 13 + lane) - 0.5) : px; const vx = side * (1.6 + 1.4 * hash(j + lane * 7)) * power, vz = -(2.5 + 2.5 * hash(j * 3 + lane)) * power, vy = (1.4 + 1.6 * hash(j * 5 + lane * 3)) * power;
    const T = Math.min(u, 1.6); let y = vy * T - 4.9 * T * T; p.position.x = p.home.x + vx * Math.min(T, 1.0) * (1 - 0.3 * T); p.position.z = p.home.z + vz * T; p.position.x = THREE.MathUtils.clamp(p.position.x, BX - 6.2, BX + 6.2);
    const floor = p.position.z < -21.6 ? -0.9 : 0.04; p.position.y = Math.max(floor + 0.1, p.home.y + y);
    const sp = 7 + 6 * hash(j * 11 + lane); p.rotation.set(-sp * T * 0.6, 0, side * sp * T * 0.5); if (p.position.y <= floor + 0.11) p.rotation.x = -PI / 2 + 0.2 * side; }); }
  // ball return hoods + balls
  const balls = []; const ballCols = ["#ff3ab8", "#3ae8ff", "#7a3aff", "#ffe23a", "#3aff7a"];
  for (const dx of [-1.7, 1.7]) { const hood = mesh(new THREE.CapsuleGeometry(0.5, 0.8, 6, 16), mat("#2a1e5a", { roughness: 0.3, clearcoat: 1 }), true); hood.rotation.x = PI / 2; hood.position.set(BX + dx, 0.6, 3.4); G.add(hood);
    const rack = mesh(new THREE.BoxGeometry(0.7, 0.12, 1.6), steel); rack.position.set(BX + dx, 0.75, 4.4); G.add(rack);
    for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(0.24, 24, 16), mat(ballCols[(i + (dx > 0 ? 2 : 0)) % 5], { roughness: 0.12, clearcoat: 1, metalness: 0.1 }), true); b.position.set(BX + dx, 1.05, 3.85 + i * 0.5); G.add(b); balls.push(b); } }
  // scoring screens over the approach
  const screens = [], scrT = [];
  LANES.forEach((lx, i) => { const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); sc.position.set(BX + lx, 3.5, 1.2); sc.rotation.x = 0.25; sc.rotation.y = PI; G.add(sc);
    const back = mesh(new THREE.BoxGeometry(2.6, 1.35, 0.12), dark); back.position.set(BX + lx, 3.5, 1.28); back.rotation.x = 0.25; G.add(back); screens.push({ cv, tx, sc }); });
  function drawScreen(i, painter) { const s = screens[i], g = s.cv.getContext("2d"); g.clearRect(0, 0, 512, 256); g.fillStyle = "#0a0620"; g.fillRect(0, 0, 512, 256); painter(g, 512, 256); s.tx.needsUpdate = true; }
  LANES.forEach((_, i) => drawScreen(i, (g, w, h) => { g.strokeStyle = "#3ae8ff"; g.lineWidth = 3; for (let f = 0; f < 5; f++) g.strokeRect(14 + f * 97, 60, 90, 110); g.fillStyle = "#ffe23a"; g.font = "900 40px Inter"; g.textAlign = "left"; g.fillText(`LANE ${i + 1}`, 18, 44); }));
  // benches behind the approach
  for (const lx of LANES) { const bn = mesh(new THREE.TorusGeometry(1.3, 0.28, 10, 24, PI), mat("#ff3ab8", { roughness: 0.35, clearcoat: 0.8 }), true); bn.rotation.x = -PI / 2; bn.position.set(BX + lx, 0.45, 5.75); bn.scale.z = 0.6; G.add(bn); }
  // golden pin trophy
  const trophy = new THREE.Group(); trophy.position.copy(K(5.4, 0, 5.2)); G.add(trophy);
  { const ped = mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.2, 20), mat("#2a1e3a", { roughness: 0.4 }), true); ped.position.y = 0.6; trophy.add(ped);
    const gp = mesh(pinG, mat("#ffcc2a", { metalness: 1, roughness: 0.18 }), true); gp.scale.setScalar(1.2); gp.position.y = 1.2; trophy.add(gp); }
  // lights: a spot over each pin deck, soft fills over the approach, neon glow
  const spots = LANES.map((lx) => { const s = new THREE.SpotLight("#fff4e8", 30, 14, 0.5, 0.6, 1.2); s.position.set(BX + lx, 4.4, -17.0); s.target.position.set(BX + lx, 0, -20.4); G.add(s, s.target); return s; });
  const fills = [-3, 3].map((x) => { const p = new THREE.PointLight("#c8a8ff", 6, 16, 1.6); p.position.set(BX + x, 4.0, 2.0); G.add(p); return p; });
  const glows = [["#ff3ab8", -5.6], ["#3ae8ff", 5.6]].map(([c, x]) => { const p = new THREE.PointLight(c, 5, 14, 1.5); p.position.set(BX + x, 1.5, -6); G.add(p); return p; });
  function setNeon(k) { glows.forEach((p) => (p.intensity = 5 * k)); NEON.forEach((m) => { const mm = Array.isArray(m.material) ? m.material[4] : m.material; if (!mm.userData.c) mm.userData.c = mm.color.clone(); mm.color.copy(mm.userData.c).multiplyScalar(0.25 + 0.75 * k); }); }
  return { group: G, K, LANES, PZ, pins, setPins, balls, drawScreen, screens, trophy, spots, fills, glows, setNeon, maskU };
}
/* ---------- EP73 environment upgrade: makeCarWash({x}) — a night tunnel car wash ("SUPER SUDS") at fruit scale.
   Tunnel x -3.2..3.2, z -8 (entrance) .. 8 (exit), roof 4.4; the car drives +z along a conveyor (guide rails at x ±1.0).
   Stations: SOAK spray arch z -6, TRIPLE FOAM curtain z -3, wrap brushes (x ±2.3) at z 0 + a top brush at z 1.6 (topY(h) sets its
   height), RINSE arch z 4, BLOWER hood z 6.5. update(t, on) animates them: on = {soak, foam, brush, rinse, blow} in 0..1 (missing = 0).
   Entrance neon sign, exit traffic light (setLight("red"|"green")), wet floor, outside asphalt lot with lamp posts. ---------- */
function makeCarWash(o = {}) {
  const WX = o.x ?? -45000, K = (x, y, z) => V(WX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(WX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  // outside lot
  const asT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#26262c"; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { g.fillStyle = hash(i) > 0.5 ? "#2e2e36" : "#1e1e24"; g.fillRect(hash(i * 3) * w, hash(i * 7) * w, 2, 2); } });
  asT.wrapS = asT.wrapT = THREE.RepeatWrapping; asT.repeat.set(10, 10);
  bx(60, 0.1, 70, 0, -0.06, 0, mat("#ffffff", { map: asT, roughness: 0.55, clearcoat: 0.3 }));
  for (const z of [-16, 16]) for (const s of [-1, 1]) { const st = mesh(new THREE.BoxGeometry(0.15, 0.012, 3.2), glow("#f4f4f4")); st.position.set(WX + s * 1.9, 0.01, z + (z < 0 ? -3 : 3)); G.add(st); }
  // tunnel shell: tiles inside, painted outside
  const tileT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#9ab8d0"; g.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 3 ? "#e8f2fa" : "#d4e6f4"; g.fillRect(i * 32 + 2, j * 32 + 2, 28, 28); } });
  tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(6, 2);
  const tileM = mat("#ffffff", { map: tileT, roughness: 0.3, clearcoat: 0.6 }), outM = mat("#2a6ad8", { roughness: 0.5 }), trimM = mat("#ffd23a", { roughness: 0.4 });
  for (const s of [-1, 1]) { bx(0.12, 4.4, 16, s * 3.2, 2.2, 0, tileM); bx(0.1, 4.6, 16.2, s * 3.32, 2.3, 0, outM); bx(0.14, 0.3, 16.2, s * 3.38, 4.3, 0, trimM);
    // window strip
    const win = bx(0.05, 0.7, 13, s * 3.13, 3.3, 0, glow("#7af0ff")); win.material.color.multiplyScalar(0.6); }
  bx(6.6, 0.16, 16.2, 0, 4.48, 0, outM); bx(6.4, 0.06, 16, 0, 4.4, 0, mat("#dfe8f0", { roughness: 0.6 }));
  for (const z of [-8, 8]) { bx(6.9, 0.9, 0.4, 0, 4.7, z, outM); bx(0.4, 4.9, 0.4, -3.35, 2.45, z, trimM); bx(0.4, 4.9, 0.4, 3.35, 2.45, z, trimM); }
  // wet floor + conveyor
  const flT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#5a6068"; g.fillRect(0, 0, w, w); g.fillStyle = "#4a5058"; for (let i = 0; i < 4; i++) g.fillRect(0, i * 64, w, 3); for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(150,200,255,0.12)"; g.beginPath(); g.ellipse(hash(i) * w, hash(i * 5) * w, 10 + 20 * hash(i * 3), 5 + 8 * hash(i * 9), 0, 0, 6.3); g.fill(); } });
  flT.wrapS = flT.wrapT = THREE.RepeatWrapping; flT.repeat.set(2, 5);
  bx(6.3, 0.06, 16, 0, -0.02, 0, mat("#ffffff", { map: flT, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }));
  const railM = mat("#ffcc2a", { metalness: 0.6, roughness: 0.3 });
  for (const s of [-1, 1]) bx(0.12, 0.16, 22, s * 1.0, 0.06, 0, railM);
  const grate = bx(0.5, 0.02, 15, 0, 0.02, 0, mat("#202428", { metalness: 0.8, roughness: 0.5 }));
  // entrance neon sign
  const signT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = "#0a1030"; g.fillRect(0, 0, w, h); g.font = "italic 900 120px Inter"; g.textAlign = "center"; g.lineWidth = 10; g.strokeStyle = "#ff3ab8"; g.strokeText("SUPER SUDS", w / 2, 150); g.fillStyle = "#ffffff"; g.fillText("SUPER SUDS", w / 2, 150);
    g.font = "900 44px Inter"; g.fillStyle = "#7af0ff"; g.fillText("CAR WASH · OPEN 24/7", w / 2, 222); for (let i = 0; i < 14; i++) { g.fillStyle = ["#7af0ff", "#ff3ab8", "#ffe23a"][i % 3]; g.beginPath(); g.arc(30 + i * 74, 28, 12, 0, 6.3); g.fill(); } });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.4), new THREE.MeshBasicMaterial({ map: signT, toneMapped: false })); sign.position.copy(K(0, 5.7, -8.25)); sign.rotation.y = PI; G.add(sign);
  const sback = bx(5.8, 1.6, 0.15, 0, 5.7, -8.1, outM);
  const exT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = "#0a1030"; g.fillRect(0, 0, w, h); g.font = "italic 900 84px Inter"; g.textAlign = "center"; g.fillStyle = "#7aff9a"; g.fillText("DRIVE OUT ▶", w / 2, 96); });
  const exs = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshBasicMaterial({ map: exT, toneMapped: false })); exs.position.copy(K(0, 4.7, 8.22)); G.add(exs);
  // exit traffic light
  const tl = new THREE.Group(); tl.position.copy(K(2.7, 3.2, 8.3)); G.add(tl);
  const tlb = mesh(new THREE.BoxGeometry(0.5, 1.1, 0.3), mat("#111")); tl.add(tlb);
  const lamps = { red: new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), glow("#ff2030")), green: new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), glow("#30ff60")) };
  lamps.red.position.set(0, 0.25, 0.14); lamps.green.position.set(0, -0.25, 0.14); tl.add(lamps.red, lamps.green);
  function setLight(c) { lamps.red.material.color.set(c === "red" ? "#ff2030" : "#3a0808"); lamps.green.material.color.set(c === "green" ? "#30ff60" : "#083a10"); }
  setLight("red");
  // arch helper
  const pipeM = mat("#c8d0d8", { metalness: 0.85, roughness: 0.25 });
  function arch(z, col, label) { const a = new THREE.Group(); a.position.copy(K(0, 0, z)); G.add(a);
    for (const s of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.6, 10), pipeM); p.position.set(s * 2.75, 1.8, 0); a.add(p); }
    const top = mesh(new THREE.CylinderGeometry(0.09, 0.09, 5.6, 10), pipeM); top.rotation.z = PI / 2; top.position.y = 3.6; a.add(top);
    const lb = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.42), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(400, 84, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = "#0a1030"; g.font = "italic 900 60px Inter"; g.textAlign = "center"; g.fillText(label, w / 2, 62); }) }));
    lb.position.set(0, 3.95, -0.12); lb.rotation.y = PI; a.add(lb);
    // spray cones from nozzles toward the middle
    const sprM = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.0, depthWrite: false, toneMapped: false });
    const sprays = []; const NZ = [[-2.7, 0.6], [-2.7, 1.5], [-2.7, 2.4], [2.7, 0.6], [2.7, 1.5], [2.7, 2.4], [-1.6, 3.55], [-0.5, 3.55], [0.5, 3.55], [1.6, 3.55]];
    for (const [x, y] of NZ) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.6, 16, 1, true), sprM); const side = y > 3 ? 0 : Math.sign(x);
      c.position.set(x - side * 0.8, y - (side ? 0 : 0.8), 0); c.rotation.z = side ? side * -PI / 2 : PI; c.rotation.z = side ? (side > 0 ? -PI / 2 : PI / 2) : 0; a.add(c); sprays.push(c); }
    return { a, sprays, sprM }; }
  const SOAK = arch(-6, "#ff7ad0", "PRE-SOAK"), RINSE = arch(4, "#7ad8ff", "RINSE");
  // triple foam curtain: blobs falling from a bar
  const FOAM = arch(-3, "#ffe23a", "TRIPLE FOAM"); FOAM.sprM.opacity = 0;
  const foamCols = ["#ff8ad8", "#8ad8ff", "#fff08a", "#ffffff"];
  const blobs = []; for (let i = 0; i < 70; i++) { const b = mesh(new THREE.SphereGeometry(0.16 + 0.12 * hash(i * 3), 10, 8), mat(foamCols[i % 4], { roughness: 0.9, sheen: 1 })); G.add(b); blobs.push(b); }
  // wrap brushes + top brush (fringe strips around a core)
  const fringeCols = ["#2a6aff", "#ff3a6a", "#ffd23a", "#2a6aff"];
  function brush(len, r, n) { const g = new THREE.Group(); const core = mesh(new THREE.CylinderGeometry(0.12, 0.12, len + 0.4, 10), pipeM); g.add(core);
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, st = mesh(new THREE.BoxGeometry(0.05, len, r), mat(fringeCols[i % 4], { roughness: 0.8 })); st.position.set(Math.cos(a) * r * 0.5, 0, Math.sin(a) * r * 0.5); st.rotation.y = PI / 2 - a; g.add(st); }
    G.add(g); return g; }
  const wrapL = brush(3.0, 0.95, 28), wrapR = brush(3.0, 0.95, 28); wrapL.position.copy(K(-2.35, 1.7, 0)); wrapR.position.copy(K(2.35, 1.7, 0));
  for (const s of [-1, 1]) { const hang = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 8), pipeM); hang.position.copy(K(s * 2.35, 3.8, 0)); G.add(hang); }
  const top = brush(4.6, 0.9, 30); top.rotation.order = "ZYX"; top.rotation.z = PI / 2; const topG = new THREE.Group(); topG.add(top); topG.position.copy(K(0, 3.3, 1.6)); G.add(topG); G.remove(top); topG.add(top);
  for (const s of [-1, 1]) { const hang = mesh(new THREE.BoxGeometry(0.12, 1.0, 0.12), pipeM); hang.position.copy(K(s * 2.6, 3.9, 1.6)); G.add(hang); }
  function topY(h) { topG.position.y = h; }
  // blower hood
  const blowG = new THREE.Group(); blowG.position.copy(K(0, 3.55, 6.5)); G.add(blowG);
  { const hood = mesh(rbox(5.2, 0.6, 1.0, 0.2), mat("#ff3a6a", { roughness: 0.4, clearcoat: 0.8 }), true); blowG.add(hood);
    for (const x of [-1.6, 0, 1.6]) { const nz = mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.5, 16), mat("#20242a", { metalness: 0.5, roughness: 0.4 })); nz.position.set(x, -0.5, 0); blowG.add(nz); }
    const bt = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.42), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(400, 84, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff3a6a"; g.font = "italic 900 60px Inter"; g.textAlign = "center"; g.fillText("TURBO DRY", w / 2, 62); }) }));
    bt.position.set(0, 0, -0.51); bt.rotation.y = PI; blowG.add(bt); }
  const airM = new THREE.MeshBasicMaterial({ color: "#e8f8ff", transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const air = []; for (let i = 0; i < 24; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.9), airM); G.add(l); air.push(l); }
  // lights: coloured tubes along the roof + point lights
  const tubes = [["#ff3ab8", -2.4], ["#3ae8ff", 2.4]].map(([c, x]) => { const t_ = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 15, 8), glow(c)); t_.rotation.x = PI / 2; t_.position.copy(K(x, 4.3, 0)); G.add(t_); return t_; });
  const lights = [[-5, "#ffffff", 7], [0, "#c8e8ff", 8], [5, "#ffffff", 7]].map(([z, c, i]) => { const p = new THREE.PointLight(c, i, 12, 1.4); p.position.copy(K(0, 4.0, z)); G.add(p); return p; });
  const tint = [["#ff3ab8", -2.6], ["#3ae8ff", 2.6]].map(([c, x]) => { const p = new THREE.PointLight(c, 4, 9, 1.6); p.position.copy(K(x, 3.6, -1)); G.add(p); return p; });
  const lamp = (x, z) => { const p = mesh(new THREE.CylinderGeometry(0.08, 0.1, 6, 8), mat("#30343a")); p.position.copy(K(x, 3, z)); G.add(p); const h = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.4), glow("#ffe8b8")); h.position.copy(K(x - 0.35, 6, z)); G.add(h); const l = new THREE.PointLight("#ffd8a0", 10, 16, 1.4); l.position.copy(K(x - 0.4, 5.6, z)); G.add(l); return l; };
  const lotLights = [lamp(7, -15), lamp(-6.5, 14), lamp(7, 16)];
  function update(t, on = {}) {
    const so = on.soak || 0, fo = on.foam || 0, br = on.brush || 0, ri = on.rinse || 0, bl = on.blow || 0;
    SOAK.sprM.opacity = 0.32 * so; SOAK.sprays.forEach((c, i) => { c.visible = so > 0.01; c.scale.set(1 + 0.1 * Math.sin(t * 40 + i), 1 + 0.08 * Math.sin(t * 33 + i * 2), 1); });
    RINSE.sprM.opacity = 0.3 * ri; RINSE.sprays.forEach((c, i) => { c.visible = ri > 0.01; c.scale.set(1 + 0.1 * Math.sin(t * 38 + i), 1 + 0.08 * Math.sin(t * 29 + i * 2), 1); });
    FOAM.sprays.forEach((c) => (c.visible = false));
    blobs.forEach((b, i) => { const ph = hash(i * 7), x = -2.4 + 4.8 * hash(i * 13), u = (t * 0.9 + ph) % 1; b.visible = fo > 0.01; b.position.copy(K(x, 3.5 - u * 3.4, -3 + 0.3 * (hash(i * 5) - 0.5))); b.scale.setScalar(fo * (0.8 + 0.4 * Math.sin(t * 3 + i))); });
    const sp = br * t * 9; wrapL.rotation.y = sp; wrapR.rotation.y = -sp; top.rotation.y = sp * 0.8;
    airM.opacity = 0.35 * bl; air.forEach((l, i) => { const x = -2.2 + 4.4 * hash(i * 3), u = (t * 2.6 + hash(i * 11)) % 1; l.visible = bl > 0.01; l.position.copy(K(x, 3.0 - u * 2.6, 6.5 + 0.4 * (hash(i) - 0.5))); });
  }
  update(0);
  return { group: G, K, update, topY, setLight, wrapL, wrapR, top: topG, blobs, lights, tint, lotLights, sign, lamps };
}
/* ---------- EP76 environment upgrade: makeCasino({x}) — the LUCKY FRUIT casino floor (room x -9..9, z -7..7, ceiling 4.6).
   A row of 5 slot machines against the back wall (slots[i], fronts at z -5.0, x = SLOTX[i]; the hero is i = 2 at x 0): each has a reel
   screen (setReels(i, syms, spin) with syms from SYMS: "cherry","seven","bell","bar","sb","bn","pa","pop","star" and spin 0..1 per reel =
   still .. blurred), a lever (pull(i, k)), a top lamp and a coin tray (coinsAt(i) = world point to spawn coins). A roulette table at
   (-4.6, 0, 1.6) (spinWheel(t, rate)), a card table at (4.6, 0, 1.6) with chip stacks, a cashier cage on the right wall, gold-trimmed red
   walls, patterned carpet, two chandeliers, a neon "LUCKY FRUIT" sign over the slots and setJackpot(k, t) that flashes the room. ---------- */
function makeCasino(o = {}) {
  const CX = o.x ?? -51000, K = (x, y, z) => V(CX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(CX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const gold = mat("#e8b830", { metalness: 0.9, roughness: 0.25 });
  // carpet, walls, ceiling
  const cpT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#5a0a1e"; g.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64 + 32, y = j * 64 + 32; g.strokeStyle = "#d8a030"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x + 22, y); g.lineTo(x, y + 22); g.lineTo(x - 22, y); g.closePath(); g.stroke(); g.fillStyle = "#1a3a8a"; g.beginPath(); g.arc(x, y, 7, 0, 6.3); g.fill(); g.fillStyle = "#2a8a4a"; g.fillRect(i * 64, j * 64, 6, 6); } });
  cpT.wrapS = cpT.wrapT = THREE.RepeatWrapping; cpT.repeat.set(6, 5);
  bx(18, 0.1, 14, 0, -0.05, 0, mat("#ffffff", { map: cpT, roughness: 0.95 }));
  const wallM = mat("#6a0e22", { roughness: 0.6 }), trim = gold, dark = mat("#140a10", { roughness: 0.6 });
  bx(18, 4.6, 0.2, 0, 2.3, -7.1, wallM); bx(0.2, 4.6, 14, -9.1, 2.3, 0, wallM); bx(0.2, 4.6, 14, 9.1, 2.3, 0, wallM); bx(18, 4.6, 0.2, 0, 2.3, 7.1, wallM);
  for (const [w, d, x, z] of [[18, 0.25, 0, -6.95], [0.25, 14, -8.95, 0], [0.25, 14, 8.95, 0]]) { bx(w, 0.12, d, x, 1.1, z, trim); bx(w, 0.18, d, x, 4.4, z, trim); }
  bx(18, 0.2, 14, 0, 4.7, 0, mat("#20080e", { roughness: 0.8 }));
  // neon sign over the slots
  const sT = canvasTex(1024, 220, (g, w, h) => { g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, w, h); g.font = "italic 900 130px Inter"; g.textAlign = "center"; g.lineWidth = 12; g.strokeStyle = "#ff2a6a"; g.strokeText("LUCKY FRUIT", w / 2, 150); g.fillStyle = "#fff0f8"; g.fillText("LUCKY FRUIT", w / 2, 150); for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? "#ffd84a" : "#ff2a6a"; g.beginPath(); g.arc(40 + i * 55, 196, 9, 0, 6.3); g.fill(); } });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 1.5), new THREE.MeshBasicMaterial({ map: sT, transparent: true, toneMapped: false })); sign.position.copy(K(0, 3.75, -6.95)); G.add(sign);
  // slot machines
  const SLOTX = [-3.6, -1.8, 0, 1.8, 3.6], SYMS = ["cherry", "seven", "bell", "bar", "sb", "bn", "pa", "pop", "star"];
  function drawSym(g, s, x, y, r) {
    g.save(); g.translate(x, y); g.lineWidth = 4; g.strokeStyle = "#1a1020";
    if (s === "cherry") { g.strokeStyle = "#2a8a2a"; g.beginPath(); g.moveTo(-r * 0.35, -r * 0.05); g.quadraticCurveTo(0, -r * 0.9, r * 0.35, -r * 0.8); g.moveTo(r * 0.35, -r * 0.05); g.lineTo(r * 0.3, -r * 0.8); g.stroke(); g.fillStyle = "#e8102a"; for (const dx of [-0.38, 0.38]) { g.beginPath(); g.arc(dx * r, r * 0.25, r * 0.36, 0, 6.3); g.fill(); } }
    else if (s === "seven") { g.font = `italic 900 ${r * 2}px Inter`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#e8102a"; g.fillText("7", 0, r * 0.08); g.lineWidth = 3; g.strokeText("7", 0, r * 0.08); }
    else if (s === "bell") { g.fillStyle = "#ffc820"; g.beginPath(); g.moveTo(-r * 0.7, r * 0.5); g.quadraticCurveTo(-r * 0.6, -r * 0.9, 0, -r * 0.85); g.quadraticCurveTo(r * 0.6, -r * 0.9, r * 0.7, r * 0.5); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, r * 0.62, r * 0.16, 0, 6.3); g.fill(); }
    else if (s === "bar") { g.fillStyle = "#1a1020"; g.fillRect(-r * 0.9, -r * 0.4, r * 1.8, r * 0.8); g.fillStyle = "#fff"; g.font = `900 ${r * 0.62}px Inter`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BAR", 0, 2); }
    else if (s === "sb") { g.fillStyle = "#e81a3a"; g.beginPath(); g.moveTo(0, r * 0.85); g.bezierCurveTo(-r * 1.0, r * 0.2, -r * 0.8, -r * 0.7, 0, -r * 0.55); g.bezierCurveTo(r * 0.8, -r * 0.7, r * 1.0, r * 0.2, 0, r * 0.85); g.fill(); g.fillStyle = "#2a9a3a"; g.beginPath(); g.ellipse(0, -r * 0.62, r * 0.5, r * 0.16, 0, 0, 6.3); g.fill(); g.fillStyle = "#ffe080"; for (let i = 0; i < 7; i++) g.fillRect(-r * 0.4 + (i % 3) * r * 0.35, -r * 0.2 + ((i / 3) | 0) * r * 0.3, 3, 4); }
    else if (s === "bn") { g.fillStyle = "#ffd82a"; g.beginPath(); g.arc(-r * 0.2, -r * 0.1, r * 0.85, -0.6, 1.9); g.arc(-r * 0.55, -r * 0.45, r * 0.75, 1.75, -0.45, true); g.fill(); g.stroke(); }
    else if (s === "pa") { g.fillStyle = "#e8a22a"; g.beginPath(); g.ellipse(0, r * 0.2, r * 0.5, r * 0.65, 0, 0, 6.3); g.fill(); g.strokeStyle = "#8a5a10"; g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(-r * 0.5, r * 0.2 + i * r * 0.22); g.lineTo(r * 0.5, r * 0.2 + i * r * 0.22 + r * 0.2); g.stroke(); } g.fillStyle = "#2a9a3a"; for (const a of [-0.5, 0, 0.5]) { g.save(); g.translate(0, -r * 0.4); g.rotate(a); g.fillRect(-r * 0.08, -r * 0.55, r * 0.16, r * 0.55); g.restore(); } }
    else if (s === "pop") { g.fillStyle = "#ff8ab0"; g.fillRect(-r * 0.45, -r * 0.75, r * 0.9, r * 0.75); g.fillStyle = "#ffffff"; g.fillRect(-r * 0.45, 0, r * 0.9, r * 0.4); g.fillStyle = "#7ac8ff"; g.fillRect(-r * 0.45, r * 0.4, r * 0.9, r * 0.35); g.fillStyle = "#16163a"; g.fillRect(-r * 0.5, -r * 0.95, r, r * 0.25); g.fillStyle = "#111"; for (const dx of [-0.18, 0.18]) { g.beginPath(); g.arc(dx * r, -r * 0.38, r * 0.08, 0, 6.3); g.fill(); } }
    else if (s === "star") { g.fillStyle = "#ffe23a"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, rr = i % 2 ? r * 0.4 : r * 0.9; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke(); }
    g.restore(); }
  const slots = SLOTX.map((sx, i) => { const s = new THREE.Group(); s.position.copy(K(sx, 0, -5.6)); G.add(s);
    const cabCol = ["#2a2a8a", "#8a1a2a", "#c8a020", "#8a1a2a", "#2a2a8a"][i];
    const cab = mesh(rbox(1.4, 2.5, 1.1, 0.12), mat(cabCol, { roughness: 0.35, clearcoat: 0.8 }), true); cab.position.y = 1.25; s.add(cab);
    const bez = mesh(rbox(1.2, 0.9, 0.1, 0.06), gold); bez.position.set(0, 1.55, 0.56); s.add(bez);
    const cv = document.createElement("canvas"); cv.width = 384; cv.height = 192; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.53), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); scr.position.set(0, 1.55, 0.615); s.add(scr);
    const top = mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.35, 20), gold); top.position.y = 2.65; s.add(top);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 10, 0, PI * 2, 0, PI / 2), glow("#ffd84a")); lamp.position.y = 2.82; s.add(lamp);
    const panel = mesh(rbox(1.2, 0.25, 0.45, 0.05), mat("#1a1020", { roughness: 0.4 })); panel.position.set(0, 0.95, 0.7); panel.rotation.x = 0.35; s.add(panel);
    for (let b = 0; b < 3; b++) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 12), glow(["#ff3a5a", "#3aff7a", "#3a8aff"][b])); bt.position.set(-0.3 + b * 0.3, 1.04, 0.74); bt.rotation.x = 0.35 + PI / 2; s.add(bt); }
    const tray = mesh(rbox(0.9, 0.18, 0.35, 0.04), gold); tray.position.set(0, 0.35, 0.62); s.add(tray);
    const lev = new THREE.Group(); lev.position.set(0.76, 1.35, 0.1); s.add(lev);
    const lb = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 10), gold); lb.rotation.z = PI / 2; lb.position.x = 0.1; lev.add(lb);
    const arm = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 10), mat("#d0d0d8", { metalness: 0.9, roughness: 0.2 })); arm.position.set(0.22, 0.42, 0); lev.add(arm);
    const knob = mesh(new THREE.SphereGeometry(0.11, 16, 12), mat("#e8102a", { roughness: 0.2, clearcoat: 1 })); knob.position.set(0.22, 0.88, 0); lev.add(knob);
    return { g: s, cv, tx, lev, lamp, syms: ["cherry", "seven", "bell"] }; });
  function setReels(i, syms, spin = [0, 0, 0], t = 0, banner = "") { const sl = slots[i], g = sl.cv.getContext("2d"), w = 384, h = 192; sl.syms = syms;
    g.fillStyle = "#1a0a14"; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 3; r++) { const x0 = 12 + r * 122, sp = spin[r] || 0; g.save(); g.beginPath(); g.rect(x0, 10, 112, h - 20); g.clip();
      const gr = g.createLinearGradient(0, 10, 0, h - 10); gr.addColorStop(0, "#c8c0b8"); gr.addColorStop(0.5, "#ffffff"); gr.addColorStop(1, "#c8c0b8"); g.fillStyle = gr; g.fillRect(x0, 10, 112, h - 20);
      if (sp > 0.02) { const off = (t * 900 * sp + r * 61) % 120; for (let k = -1; k < 3; k++) { const s2 = SYMS[(Math.floor(t * 7.5 * sp + r * 3 + k) % SYMS.length + SYMS.length) % SYMS.length]; g.globalAlpha = 1 - 0.55 * sp; drawSym(g, s2, x0 + 56, k * 120 + off - 10, 36); } g.globalAlpha = 1;
        g.fillStyle = `rgba(255,255,255,${0.35 * sp})`; for (let k = 0; k < 6; k++) g.fillRect(x0, 10 + ((k * 31 + t * 600) % (h - 20)), 112, 6); }
      else drawSym(g, syms[r], x0 + 56, h / 2, 46);
      g.restore(); g.strokeStyle = "#e8b830"; g.lineWidth = 4; g.strokeRect(x0, 10, 112, h - 20); }
    if (banner) { g.fillStyle = "rgba(10,0,20,0.6)"; g.fillRect(0, h / 2 - 34, w, 68); g.font = "italic 900 58px Inter"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 8; g.strokeStyle = "#1a0a14"; g.strokeText(banner, w / 2, h / 2 + 2); g.fillStyle = ((t * 6) | 0) % 2 ? "#ffe23a" : "#ff3a6a"; g.fillText(banner, w / 2, h / 2 + 2); }
    sl.tx.needsUpdate = true; }
  slots.forEach((_, i) => setReels(i, [SYMS[(i * 2) % 9], SYMS[(i * 2 + 3) % 9], SYMS[(i * 5 + 1) % 9]]));
  function pull(i, k) { slots[i].lev.rotation.x = 1.1 * k; }
  const coinsAt = (i) => K(SLOTX[i], 0.45, -4.9);
  // roulette table
  const RT = new THREE.Group(); RT.position.copy(K(-4.6, 0, 1.6)); G.add(RT);
  const felt = mat("#0e6a3a", { roughness: 0.9 }), wood = mat("#5a2a14", { roughness: 0.5, clearcoat: 0.6 });
  { const tb = mesh(rbox(3.4, 0.2, 1.8, 0.08), felt, true); tb.position.y = 1.0; RT.add(tb); const rim = mesh(rbox(3.6, 0.16, 2.0, 0.08), wood, true); rim.position.y = 0.9; RT.add(rim);
    for (const [x, z] of [[-1.5, -0.7], [1.5, -0.7], [-1.5, 0.7], [1.5, 0.7]]) { const l = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 8), wood); l.position.set(x, 0.45, z); RT.add(l); }
    const grid = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.2), new THREE.MeshBasicMaterial({ map: canvasTex(340, 240, (g, w, h) => { g.fillStyle = "#0e6a3a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f4f0e0"; g.lineWidth = 2; for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? "#c81a2a" : "#141014"; g.fillRect(10 + i * 26, 20 + j * 60, 24, 56); g.strokeRect(10 + i * 26, 20 + j * 60, 24, 56); g.fillStyle = "#fff"; g.font = "900 14px Inter"; g.fillText(String(1 + i * 3 + j), 14 + i * 26, 52 + j * 60); } }) }));
    grid.rotation.x = -PI / 2; grid.position.set(0.6, 1.105, 0); RT.add(grid); }
  const wheel = new THREE.Group(); wheel.position.set(-1.0, 1.12, 0); RT.add(wheel);
  { const bowl = mesh(new THREE.CylinderGeometry(0.62, 0.55, 0.14, 32), wood); wheel.add(bowl);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.03, 37), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w) => { for (let i = 0; i < 37; i++) { g.fillStyle = i === 0 ? "#1a8a3a" : i % 2 ? "#c81a2a" : "#141014"; g.beginPath(); g.moveTo(w / 2, w / 2); g.arc(w / 2, w / 2, w / 2, (i / 37) * 6.283, ((i + 1) / 37) * 6.283); g.fill(); } g.fillStyle = "#c8a030"; g.beginPath(); g.arc(w / 2, w / 2, w * 0.18, 0, 6.3); g.fill(); }), roughness: 0.4 }));
    disc.position.y = 0.08; wheel.add(disc); wheel.userData.disc = disc;
    const sp = mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.2, 8), gold); sp.position.y = 0.18; wheel.add(sp); }
  const ball = mesh(new THREE.SphereGeometry(0.04, 12, 8), mat("#ffffff", { roughness: 0.2 })); RT.add(ball);
  function spinWheel(t, rate = 1) { wheel.userData.disc.rotation.y = t * 2.2 * rate; const a = -t * 4.5 * rate; ball.position.set(-1.0 + Math.cos(a) * 0.52, 1.22, Math.sin(a) * 0.52); }
  // card table with chips
  const CT = new THREE.Group(); CT.position.copy(K(4.6, 0, 1.6)); G.add(CT);
  { const tb = mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.16, 32, 1, false, 0, PI), felt, true); tb.position.y = 1.0; tb.rotation.y = PI / 2; CT.add(tb); const rim = mesh(new THREE.TorusGeometry(1.3, 0.08, 8, 32, PI), wood); rim.rotation.x = -PI / 2; rim.rotation.z = PI / 2; rim.position.y = 1.06; CT.add(rim);
    const ped = mesh(new THREE.CylinderGeometry(0.3, 0.5, 1.0, 16), wood); ped.position.y = 0.5; CT.add(ped);
    const chipCols = ["#e81a2a", "#2a6aff", "#2aa84a", "#141014", "#ffd23a"];
    for (let s = 0; s < 6; s++) { const n = 3 + (s * 7) % 6; for (let k = 0; k < n; k++) { const c = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.025, 16), mat(chipCols[(s + k) % 5], { roughness: 0.4 })); c.position.set(-0.4 + (s % 3) * 0.4, 1.09 + k * 0.026, -0.5 + ((s / 3) | 0) * 0.35); CT.add(c); } }
    for (let k = 0; k < 5; k++) { const cd = mesh(new THREE.BoxGeometry(0.18, 0.005, 0.26), mat("#f8f8f8", { roughness: 0.5 })); cd.position.set(0.25 + k * 0.05, 1.085, 0.2); cd.rotation.y = 0.2 * k; CT.add(cd); } }
  // cashier cage on the right wall
  { const cage = new THREE.Group(); cage.position.copy(K(8.0, 0, -2.0)); G.add(cage); const ctr = mesh(rbox(1.6, 1.1, 3.4, 0.05), wood, true); ctr.position.y = 0.55; cage.add(ctr);
    for (let i = 0; i < 14; i++) { const b = mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 6), gold); b.position.set(-0.75, 2.2, -1.6 + i * 0.245); cage.add(b); }
    const st = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(320, 80, (g, w, h) => { g.fillStyle = "#1a0a14"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd84a"; g.font = "900 48px Inter"; g.textAlign = "center"; g.fillText("CASHIER", w / 2, 58); }) })); st.position.set(-0.8, 3.5, 0); st.rotation.y = -PI / 2; cage.add(st); }
  // chandeliers
  const chand = [-3.5, 3.5].map((x) => { const c = new THREE.Group(); c.position.copy(K(x, 3.9, 0.5)); G.add(c); const ring = mesh(new THREE.TorusGeometry(0.8, 0.05, 8, 32), gold); ring.rotation.x = PI / 2; c.add(ring);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glow("#fff0c8")); b.position.set(Math.cos(a) * 0.8, -0.08, Math.sin(a) * 0.8); c.add(b); const d = mesh(new THREE.ConeGeometry(0.05, 0.25, 6), mat("#e8f0ff", { roughness: 0.05, transmission: 0.6 })); d.position.set(Math.cos(a) * 0.65, -0.35, Math.sin(a) * 0.65); d.rotation.x = PI; c.add(d); }
    const p = new THREE.PointLight("#ffe0b0", 14, 12, 1.4); p.position.y = -0.3; c.add(p); return p; });
  const tints = [["#ff2a6a", -6, -4], ["#ffd84a", 6, -4], ["#3a6aff", 0, 5]].map(([c, x, z]) => { const p = new THREE.PointLight(c, 4, 12, 1.6); p.position.copy(K(x, 3.2, z)); G.add(p); return p; });
  const slotL = new THREE.PointLight("#ffe8c0", 6, 8, 1.4); slotL.position.copy(K(0, 3.2, -3.4)); G.add(slotL);
  function setJackpot(k, t) { slots.forEach((s, i) => s.lamp.material.color.set(k > 0 && ((t * 8 + i) | 0) % 2 ? "#ff3a6a" : "#ffd84a")); tints.forEach((p, i) => (p.intensity = 4 + k * 10 * (((t * 6 + i) | 0) % 2))); slotL.intensity = 6 + 10 * k; }
  return { group: G, K, slots, SLOTX, SYMS, setReels, pull, coinsAt, spinWheel, roulette: RT, card: CT, chand, tints, slotL, setJackpot, sign };
}
/* ---------- EP79 environment upgrade: makeLaundromat({x}) — "SPIN CITY LAUNDRY", a night laundromat. Teal/white checker floor, a row of
   4 front-load washers on the back wall (z -5.6) with chrome portholes, glass and a drum you can spin (contents: clothes or cash), a soap
   vending machine, a MEGA DRY industrial dryer on the right wall (x 4.6, door faces -x) whose drum can tumble whatever is put inside,
   a folding table, plastic chairs at the front window (night street glow), fluorescent tubes, a neon sign and floor foam.
   update(t, { spin: [4 speeds], dry: speed, foam: 0..1, foamAt: washer index }) / openWasher(i, k) / openDryer(k). ---------- */
function makeLaundromat(o = {}) {
  const LX = o.x ?? -57000, K = (x, y, z) => V(LX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(LX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const flT = canvasTex(256, 256, (g, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#e9f4f0" : "#2a9a8a"; g.fillRect(i * 64, j * 64, 64, 64); } g.fillStyle = "rgba(0,0,0,0.08)"; for (let i = 0; i <= 4; i++) { g.fillRect(i * 64 - 1, 0, 2, w); g.fillRect(0, i * 64 - 1, w, 2); } });
  flT.wrapS = flT.wrapT = THREE.RepeatWrapping; flT.repeat.set(5, 5);
  bx(10.4, 0.1, 10.4, 0, -0.05, -0.8, mat("#ffffff", { map: flT, roughness: 0.3, clearcoat: 0.5 }));
  const wallT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#f2efe6"; g.fillRect(0, 0, w, w); g.fillStyle = "#ffd23a"; g.fillRect(0, 150, w, 18); g.fillStyle = "#2a9a8a"; g.fillRect(0, 168, w, 88); });
  wallT.wrapS = THREE.RepeatWrapping; wallT.repeat.set(4, 1);
  const wallM = mat("#ffffff", { map: wallT, roughness: 0.85 });
  bx(10.4, 3.8, 0.2, 0, 1.9, -6.0, wallM); bx(0.2, 3.8, 10.4, -5.1, 1.9, -0.8, wallM); bx(0.2, 3.8, 10.4, 5.1, 1.9, -0.8, wallM);
  bx(10.4, 0.15, 10.4, 0, 3.85, -0.8, mat("#e8e8ea", { roughness: 0.9 }));
  // front: window wall at z 4.4 with a night street glow
  bx(10.4, 0.9, 0.2, 0, 0.45, 4.4, wallM); bx(10.4, 0.6, 0.2, 0, 3.5, 4.4, wallM);
  const nightT = canvasTex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0a0a28"); gr.addColorStop(1, "#3a1a4a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) { const x = i * 40 + 10 * hash(i), bh = 60 + 120 * hash(i * 3); g.fillStyle = "#14142a"; g.fillRect(x, h - bh, 36, bh); for (let k = 0; k < 10; k++) { g.fillStyle = hash(i * 31 + k) > 0.5 ? "#ffd87a" : "#2a2a44"; g.fillRect(x + 4 + (k % 3) * 11, h - bh + 8 + Math.floor(k / 3) * 16, 6, 8); } }
    g.fillStyle = "#ff3a8a"; g.fillRect(60, 150, 90, 8); g.fillStyle = "#3ae8ff"; g.fillRect(320, 130, 110, 8); });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 2.3), glow("#ffffff")); win.material.map = nightT; win.material.color.setScalar(0.85); win.position.set(LX, 2.05, 4.55); win.rotation.y = PI; G.add(win);
  for (const x of [-3.4, -1.7, 0, 1.7, 3.4]) bx(0.08, 2.3, 0.1, x, 2.05, 4.4, mat("#c8ccd4", { metalness: 0.8, roughness: 0.3 }));
  // fluorescent tubes
  const tubes = []; for (const x of [-2.6, 0, 2.6]) for (const z of [-4.0, -1.0, 2.0]) { const tb = bx(0.12, 0.05, 1.4, x, 3.74, z, glow("#f4fbff")); tubes.push(tb); }
  const fl = []; for (const [x, z] of [[-2, -3], [2, -3], [0, 1.5]]) { const L = new THREE.PointLight("#e8f6ff", 8, 9, 1.4); L.position.set(LX + x, 3.4, z); G.add(L); fl.push(L); }
  // washers
  const whiteM = mat("#f4f6f8", { roughness: 0.3, clearcoat: 1 }), chromeM = mat("#d8dce4", { metalness: 0.95, roughness: 0.18 }), darkM = mat("#20242c", { roughness: 0.5 });
  const glassM = new THREE.MeshPhysicalMaterial({ color: "#cfe8ff", roughness: 0.05, transparent: true, opacity: 0.25, depthWrite: false });
  const drumT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = "#b8bec8"; g.fillRect(0, 0, w, h); g.fillStyle = "#6a707a"; for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(8 + i * 16, 8 + j * 16, 3, 0, PI * 2); g.fill(); } });
  drumT.wrapS = THREE.RepeatWrapping; drumT.repeat.set(3, 1);
  const drumM = mat("#ffffff", { map: drumT, metalness: 0.7, roughness: 0.35, side: THREE.DoubleSide });
  const clothC = ["#ff5a7a", "#5ab8ff", "#ffd23a", "#7aff9a", "#c07aff"];
  // a cabinet with a round hole in the front (so the drum behind the glass is visible): front plate with a hole + thin sides/top/bottom/back
  function holeBox(parent, w, h, d, r, hy, m) { const g = new THREE.Group(); parent.add(g); const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); sh.lineTo(-w / 2, h); sh.lineTo(-w / 2, 0);
    const ho = new THREE.Path(); ho.absarc(0, hy, r, 0, PI * 2, true); sh.holes.push(ho); const fr = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false, curveSegments: 32 }), m, true); fr.position.z = d / 2 - 0.04; g.add(fr);
    const t = 0.04; for (const [bw, bh, bd, x, y, z] of [[t, h, d, -w / 2 + t / 2, h / 2, 0], [t, h, d, w / 2 - t / 2, h / 2, 0], [w, t, d, 0, h - t / 2, 0], [w, t, d, 0, t / 2, 0], [w, h, t, 0, h / 2, -d / 2 + t / 2]]) { const b = mesh(new THREE.BoxGeometry(bw, bh, bd), m, true); b.position.set(x, y, z); g.add(b); }
    return g; }
  function porthole(parent, r) { const door = new THREE.Group(); parent.add(door);
    const ring = mesh(new THREE.TorusGeometry(r, 0.045, 10, 36), chromeM); door.add(ring);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(r, 32), glassM); gl.position.z = 0.01; door.add(gl);
    const hd = mesh(rbox(0.05, 0.16, 0.05, 0.02), chromeM); hd.position.set(r + 0.02, 0, 0.04); door.add(hd); return door; }
  function drumIn(parent, r, d) { const dr = new THREE.Group(); parent.add(dr);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 28, 1, true), drumM); cyl.rotation.x = PI / 2; dr.add(cyl);
    const back = new THREE.Mesh(new THREE.CircleGeometry(r, 28), mat("#8a9098", { metalness: 0.6, roughness: 0.4 })); back.position.z = -d / 2; dr.add(back);
    for (let k = 0; k < 3; k++) { const fin = mesh(new THREE.BoxGeometry(0.06, 0.08, d * 0.9), chromeM); const a = (k / 3) * PI * 2; fin.position.set(C(a) * (r - 0.04), S(a) * (r - 0.04), 0); fin.rotation.z = a; dr.add(fin); }
    const load = new THREE.Group(); dr.add(load); return { dr, load }; }
  const washers = [];
  [-3.4, -2.2, -1.0, 0.2].forEach((x, i) => {
    const W = new THREE.Group(); W.position.copy(K(x, 0, -5.55)); G.add(W);
    holeBox(W, 1.0, 1.05, 0.8, 0.31, 0.5, whiteM);
    const panel = mesh(rbox(0.98, 0.16, 0.1, 0.03), mat("#2a9a8a", { roughness: 0.5 })); panel.position.set(0, 0.97, 0.36); W.add(panel);
    const led = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.07), glow("#ff3a3a")); led.position.set(0.24, 0.97, 0.415); W.add(led);
    const knob = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16), chromeM); knob.rotation.x = PI / 2; knob.position.set(-0.3, 0.97, 0.42); W.add(knob);
    const slot = mesh(rbox(0.07, 0.11, 0.03, 0.01), chromeM); slot.position.set(0.0, 0.97, 0.42); W.add(slot);
    const recess = new THREE.Mesh(new THREE.RingGeometry(0.29, 0.36, 32), darkM); recess.position.set(0, 0.5, 0.401); W.add(recess);
    const dm = drumIn(W, 0.3, 0.6); dm.dr.position.set(0, 0.5, 0.08);
    const hinge = new THREE.Group(); hinge.position.set(-0.33, 0.5, 0.43); W.add(hinge); const door = porthole(hinge, 0.3); door.position.set(0.33, 0, 0);
    // laundry inside
    for (let k = 0; k < 6; k++) { const c = mesh(new THREE.SphereGeometry(0.09 + 0.05 * hash(i * 9 + k), 8, 6), mat(clothC[(i + k) % 5], { roughness: 0.9 })); const a = hash(i * 7 + k) * PI * 2; c.position.set(C(a) * 0.18, S(a) * 0.18 - 0.06, (hash(k * 3) - 0.5) * 0.3); c.scale.set(1.3, 0.7, 1); dm.load.add(c); }
    washers.push({ g: W, drum: dm.dr, load: dm.load, hinge, led, pos: K(x, 0.5, -5.1) });
  });
  // soap vending machine
  { const sv = new THREE.Group(); sv.position.copy(K(1.7, 0, -5.55)); G.add(sv);
    const b = mesh(rbox(0.9, 1.9, 0.7, 0.04), mat("#ff5a8a", { roughness: 0.4 }), true); b.position.y = 0.95; sv.add(b);
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.9), new THREE.MeshBasicMaterial({ map: canvasTex(200, 270, (g, w, h) => { g.fillStyle = "#fff4fa"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.fillStyle = ["#5ab8ff", "#ffd23a", "#7aff9a"][(i + j) % 3]; g.fillRect(16 + i * 62, 18 + j * 84, 44, 62); g.fillStyle = "#fff"; g.fillRect(24 + i * 62, 34 + j * 84, 28, 14); g.fillStyle = "#333"; g.font = "700 13px Inter"; g.fillText("$2", 28 + i * 62, 96 + j * 84); } }) }));
    fr.position.set(0, 1.25, 0.36); sv.add(fr);
    const t = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.2), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (g, w, h) => { g.fillStyle = "#ff5a8a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 40px Inter"; g.textAlign = "center"; g.fillText("SOAP", w / 2, 46); }) }));
    t.position.set(0, 1.8, 0.36); sv.add(t); }
  // a laundry basket + a big soap bottle on the folding table
  bx(2.4, 0.06, 1.0, -3.6, 0.92, 0.6, mat("#e8e2d4", { roughness: 0.6 })); for (const [x, z] of [[-4.7, 0.2], [-2.5, 0.2], [-4.7, 1.0], [-2.5, 1.0]]) bx(0.06, 0.9, 0.06, x, 0.45, z, chromeM);
  for (let k = 0; k < 4; k++) bx(0.36, 0.05, 0.3, -4.2 + k * 0.4, 0.97 + 0.05 * (k % 2), 0.55, mat(clothC[k], { roughness: 0.9 }));
  // plastic chairs at the window
  for (const x of [-3, -1.8, 1.8, 3]) { const ch = new THREE.Group(); ch.position.copy(K(x, 0, 3.6)); ch.rotation.y = PI; G.add(ch); const cm = mat(x < 0 ? "#ffb02a" : "#3ab8ff", { roughness: 0.4 });
    const s = mesh(rbox(0.46, 0.05, 0.44, 0.03), cm, true); s.position.y = 0.45; ch.add(s); const bk = mesh(rbox(0.46, 0.45, 0.05, 0.03), cm); bk.position.set(0, 0.7, -0.22); ch.add(bk);
    for (const [a, b] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) { const l = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 6), chromeM); l.position.set(a, 0.22, b); ch.add(l); } }
  // MEGA DRY on the right wall, door facing -x
  const DRY = new THREE.Group(); DRY.position.copy(K(4.25, 0, -1.6)); DRY.rotation.y = -PI / 2; G.add(DRY);
  { holeBox(DRY, 2.3, 3.0, 1.5, 1.0, 1.42, mat("#c8ccd4", { metalness: 0.75, roughness: 0.3 }));
    const rec = new THREE.Mesh(new THREE.RingGeometry(0.97, 1.06, 40), darkM); rec.position.set(0, 1.42, 0.751); DRY.add(rec);
    const t = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.3), new THREE.MeshBasicMaterial({ map: canvasTex(320, 60, (g, w, h) => { g.fillStyle = "#1a1e26"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff8a2a"; g.font = "italic 900 40px Inter"; g.textAlign = "center"; g.fillText("MEGA DRY", w / 2, 44); }) }));
    t.position.set(0, 2.75, 0.76); DRY.add(t); }
  const dryDrum = drumIn(DRY, 0.98, 1.3); dryDrum.dr.position.set(0, 1.42, 0.05);
  const dryHinge = new THREE.Group(); dryHinge.position.set(-1.0, 1.42, 0.8); DRY.add(dryHinge); const dryDoor = porthole(dryHinge, 0.98); dryDoor.position.set(1.0, 0, 0);
  const dryLed = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.1), glow("#ff8a2a")); dryLed.position.set(0.7, 2.52, 0.76); DRY.add(dryLed);
  // neon sign over the washers
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.75), new THREE.MeshBasicMaterial({ map: canvasTex(840, 150, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = "italic 900 92px Inter"; g.textAlign = "center"; g.shadowColor = "#3ae8ff"; g.shadowBlur = 26; g.fillStyle = "#bff8ff"; g.fillText("SPIN CITY LAUNDRY", w / 2, 108); }), transparent: true, toneMapped: false }));
  sign.position.copy(K(-1.4, 2.55, -5.88)); G.add(sign);
  const neon = new THREE.PointLight("#3ae8ff", 4, 6, 1.5); neon.position.copy(K(-1.4, 2.5, -5.2)); G.add(neon);
  // floor foam
  const foamM = mat("#ffffff", { roughness: 0.95, sheen: 1, sheenColor: new THREE.Color("#cfe8ff") });
  const foam = []; for (let i = 0; i < 90; i++) { const f = mesh(new THREE.SphereGeometry(0.22 + 0.16 * hash(i * 3), 10, 8), foamM); f.scale.y = 0.6; G.add(f); foam.push(f); }
  function update(t, s = {}) {
    const sp = s.spin || [];
    washers.forEach((w, i) => { const v = sp[i] || 0; w.drum.rotation.z = -t * v; w.led.material.color.set(v > 0.1 ? "#3aff6a" : "#ff3a3a"); });
    dryDrum.dr.rotation.z = -t * (s.dry || 0); dryLed.material.color.set((s.dry || 0) > 0.1 ? "#ff8a2a" : "#3a3a3a");
    const fk = s.foam || 0, src = washers[s.foamAt ?? 0].pos;
    foam.forEach((f, i) => { const r = Math.sqrt(hash(i * 11)) * (0.3 + 3.6 * fk), a = PI * (0.08 + 0.84 * hash(i * 13)); f.visible = fk > 0.02;
      f.position.set(src.x + C(a) * r * 1.2, 0.05 + 0.25 * fk * hash(i * 5) + (r < 0.5 ? 0.3 * fk : 0), src.z + 0.35 + S(a) * r); f.scale.set(1, 0.6, 1).multiplyScalar(Math.min(1, fk * 3) * (0.85 + 0.15 * Math.sin(t * 2 + i))); });
  }
  const openWasher = (i, k) => { washers[i].hinge.rotation.y = -1.9 * k; };
  const openDryer = (k) => { dryHinge.rotation.y = -1.7 * k; };
  return { group: G, K, washers, dryer: { g: DRY, drum: dryDrum.dr, load: dryDrum.load }, update, openWasher, openDryer, sign, tubes, fl, foam };
}
/* ---------- EP82 environment upgrade: makeIceRink({x}) — "FRUIT CITY ICE", a hockey rink at night. Glossy ice with skate scratches, red
   centre line, blue lines, face-off circles and dots, boards with sponsor panels and glass on top, two goals with nets, bleachers on both
   long sides, a hanging 4-sided scoreboard (setScore(txt)), spotlights, a trophy case behind the far boards, a gate in the near-right corner
   and an ice resurfacer (resurfacer.g, resurfacer.seat, update(t, {drive: 0..1 path k, wet})) that leaves a wet glossy strip behind it. ---------- */
function makeIceRink(o = {}) {
  const RX = o.x ?? -75000, K = (x, y, z) => V(RX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(RX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const HW = 7, HL = 13;   // rink half width (x) / half length (z)
  const iceT = canvasTex(1024, 1024, (g, w) => { g.fillStyle = "#eef6ff"; g.fillRect(0, 0, w, w);
    g.strokeStyle = "rgba(150,180,210,0.35)"; g.lineWidth = 1.2; for (let i = 0; i < 260; i++) { const x = hash(i) * w, y = hash(i * 3) * w, a = hash(i * 7) * PI, l = 30 + 120 * hash(i * 11); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + C(a) * l * 0.5 + 10, y + S(a) * l * 0.5, x + C(a) * l, y + S(a) * l); g.stroke(); }
    const sx = w / (HW * 2), sz = w / (HL * 2), X = (x) => (x + HW) * sx, Z = (z) => (z + HL) * sz;
    g.fillStyle = "#d8283a"; g.fillRect(0, Z(0) - 0.15 * sz, w, 0.3 * sz); g.fillStyle = "#2a5ad8"; for (const z of [-4.2, 4.2]) g.fillRect(0, Z(z) - 0.15 * sz, w, 0.3 * sz);
    g.fillStyle = "#d8283a"; for (const z of [-11.2, 11.2]) g.fillRect(0, Z(z) - 0.03 * sz, w, 0.06 * sz);
    g.lineWidth = 0.08 * sx; for (const [x, z, c] of [[0, 0, "#2a5ad8"], [-3.6, -8, "#d8283a"], [3.6, -8, "#d8283a"], [-3.6, 8, "#d8283a"], [3.6, 8, "#d8283a"]]) { g.strokeStyle = c; g.beginPath(); g.arc(X(x), Z(z), 2.1 * sx, 0, PI * 2); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(X(x), Z(z), 0.18 * sx, 0, PI * 2); g.fill(); }
    g.fillStyle = "rgba(255,90,140,0.85)"; g.font = `italic 900 ${1.3 * sx}px Inter`; g.textAlign = "center"; g.save(); g.translate(X(0), Z(0)); g.rotate(-PI / 2); g.fillText("FRUIT CITY ICE", 0, 0.45 * sx); g.restore(); });
  const iceM = new THREE.MeshPhysicalMaterial({ color: "#dde6ee", map: iceT, roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.12, metalness: 0.0 });
  const ice = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HL * 2), iceM); ice.rotation.x = -PI / 2; ice.position.set(RX, 0.0, 0); ice.receiveShadow = true; G.add(ice);
  bx(60, 0.1, 70, 0, -0.08, 0, mat("#2a2a34", { roughness: 0.8 }));
  // boards + glass
  const adT = (txt, bg, fg) => canvasTex(512, 96, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = "italic 900 56px Inter"; g.textAlign = "center"; g.fillText(txt, w / 2, 68); });
  const ads = [["JUICY JUICE", "#ff5a3a", "#fff"], ["BANANA BANK", "#ffd23a", "#222"], ["PEEL & CO", "#2a5ad8", "#fff"], ["FRUIT PD", "#16163a", "#fff"], ["SMOOTHIE KING", "#7aff9a", "#222"], ["MEGA DRY", "#c8ccd4", "#ff6a2a"]];
  const boardM = mat("#f4f6f8", { roughness: 0.4 }), capM = mat("#ffd23a", { roughness: 0.5 }), glassM = new THREE.MeshPhysicalMaterial({ color: "#dff0ff", roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false });
  const board = (len, x, z, ry, gap = null) => { const g = new THREE.Group(); g.position.set(RX + x, 0, z); g.rotation.y = ry; G.add(g); const n = Math.round(len / 2.2);
    for (let i = 0; i < n; i++) { const u = -len / 2 + (i + 0.5) * (len / n); if (gap && Math.abs(u - gap) < 1.2) continue;
      const b = mesh(new THREE.BoxGeometry(len / n, 1.05, 0.12), boardM, true); b.position.set(u, 0.52, 0); g.add(b);
      const a = ads[(((i + Math.round(x + z)) % ads.length) + ads.length) % ads.length]; const p = new THREE.Mesh(new THREE.PlaneGeometry(len / n - 0.1, 0.5), new THREE.MeshBasicMaterial({ map: adT(...a) })); p.position.set(u, 0.55, 0.065); g.add(p);
      const c = mesh(new THREE.BoxGeometry(len / n, 0.06, 0.2), capM); c.position.set(u, 1.08, 0); g.add(c);
      const gl = new THREE.Mesh(new THREE.BoxGeometry(len / n - 0.04, 1.6, 0.03), glassM); gl.position.set(u, 1.9, 0); g.add(gl); } return g; };
  board(HW * 2, 0, -HL, 0); board(HW * 2, 0, HL, PI, -4.5); board(HL * 2, -HW, 0, PI / 2); board(HL * 2, HW, 0, -PI / 2);
  // goals
  for (const s of [-1, 1]) { const gl = new THREE.Group(); gl.position.copy(K(0, 0, s * 11.2)); gl.rotation.y = s > 0 ? PI : 0; G.add(gl); const rm = mat("#e8283a", { roughness: 0.4 });
    for (const x of [-0.9, 0.9]) { const p = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8), rm); p.position.set(x, 0.6, 0); gl.add(p); } const cb = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 8), rm); cb.rotation.z = PI / 2; cb.position.y = 1.2; gl.add(cb);
    const net = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 0.9), new THREE.MeshBasicMaterial({ color: "#ffffff", wireframe: true, transparent: true, opacity: 0.35 })); net.position.set(0, 0.6, -0.45); gl.add(net); }
  // bleachers on the long sides
  const seatC = ["#2a5ad8", "#e8283a", "#ffd23a"];
  for (const s of [-1, 1]) for (let r = 0; r < 6; r++) { const b = bx(0.9, 0.45, HL * 2, s * (HW + 1.3 + r * 0.9), 0.22 + r * 0.45, 0, mat("#3a3a46", { roughness: 0.8 }), true);
    for (let k = 0; k < 14; k++) { const st = mesh(rbox(0.5, 0.12, 0.45, 0.04), mat(seatC[(r + k) % 3], { roughness: 0.5 })); st.position.set(RX + s * (HW + 1.3 + r * 0.9), 0.5 + r * 0.45, -HL + 1 + k * 1.85); G.add(st); } }
  // end walls
  bx(40, 9, 0.3, 0, 4.5, -HL - 3, mat("#1a1e2a", { roughness: 0.9 })); bx(40, 9, 0.3, 0, 4.5, HL + 6, mat("#1a1e2a", { roughness: 0.9 }));
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.6), new THREE.MeshBasicMaterial({ map: canvasTex(1000, 160, (g, w, h) => { g.fillStyle = "#16163a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd23a"; g.font = "italic 900 110px Inter"; g.textAlign = "center"; g.fillText("FRUIT CITY ICE", w / 2, 120); }) }));
  ban.position.copy(K(0, 5.5, -HL - 2.8)); G.add(ban);
  // trophy case behind the far boards (centre)
  const caseG = new THREE.Group(); caseG.position.copy(K(0, 0, -HL - 1.4)); G.add(caseG);
  { const b = mesh(rbox(1.6, 1.0, 0.8, 0.04), mat("#5a3a2a", { roughness: 0.5 }), true); b.position.y = 0.5; caseG.add(b);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.7), glassM); gl.position.y = 1.55; caseG.add(gl);
    const sk = new THREE.Group(); sk.position.set(0, 1.15, 0); caseG.add(sk); const gm = mat("#ffcf3a", { metalness: 1, roughness: 0.2, emissive: "#5a3a00", emissiveIntensity: 0.5 });
    const boot = mesh(rbox(0.22, 0.32, 0.5, 0.08), gm); boot.position.set(0, 0.28, 0); sk.add(boot); const blade = mesh(new THREE.BoxGeometry(0.03, 0.06, 0.6), mat("#e8eef8", { metalness: 1, roughness: 0.1 })); blade.position.set(0, 0.06, 0); sk.add(blade);
    const lt = new THREE.SpotLight("#fff2d0", 20, 5, 0.4, 0.5, 1.2); lt.position.set(0, 3.0, 0.6); lt.target = sk; caseG.add(lt); caseG.userData.skate = sk; }
  // hanging scoreboard
  const sb = new THREE.Group(); sb.position.copy(K(0, 7.2, 0)); G.add(sb); let sbTxt = ""; const sbTex = [];
  { const body = mesh(new THREE.BoxGeometry(2.6, 1.6, 2.6), mat("#1a1a22", { roughness: 0.5 })); sb.add(body);
    for (let i = 0; i < 4; i++) { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 160; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; sbTex.push({ cv, tx });
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.35), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); const a = i * PI / 2; sc.position.set(S(a) * 1.31, 0, C(a) * 1.31); sc.rotation.y = a; sb.add(sc); } }
  const setScore = (txt, col = "#ff3a3a") => { if (txt === sbTxt) return; sbTxt = txt; sbTex.forEach(({ cv, tx }) => { const g = cv.getContext("2d"); g.fillStyle = "#08080c"; g.fillRect(0, 0, 256, 160); g.fillStyle = col; g.font = "900 44px monospace"; g.textAlign = "center"; txt.split("\n").forEach((l, j) => g.fillText(l, 128, 62 + j * 52)); tx.needsUpdate = true; }); };
  setScore("HOME 0\nAWAY 0");
  // spotlights from the roof
  const spots = []; for (const [x, z] of [[-4, -7], [4, -7], [-4, 7], [4, 7], [0, 0]]) { const L = new THREE.SpotLight("#eef4ff", 40, 16, 0.6, 0.5, 1.2); L.position.copy(K(x, 9, z)); L.target.position.copy(K(x * 0.7, 0, z * 0.7)); G.add(L, L.target); spots.push(L); }
  // the ice resurfacer
  const RS = new THREE.Group(); G.add(RS); const rsM = mat("#2a8ad8", { roughness: 0.4, clearcoat: 0.6 }), rsW = mat("#f4f6f8", { roughness: 0.4 });
  { const body = mesh(rbox(1.8, 1.0, 3.4, 0.12), rsM, true); body.position.set(0, 0.75, 0); RS.add(body); const tank = mesh(rbox(1.7, 0.7, 1.6, 0.1), rsW, true); tank.position.set(0, 1.55, -0.6); RS.add(tank);
    const hood = mesh(rbox(1.6, 0.5, 0.9, 0.1), rsM); hood.position.set(0, 1.45, 1.1); RS.add(hood); const scoop = mesh(new THREE.BoxGeometry(2.0, 0.35, 0.5), mat("#c8ccd4", { metalness: 0.8, roughness: 0.3 })); scoop.position.set(0, 0.25, -1.85); RS.add(scoop);
    const seat = new THREE.Group(); seat.position.set(0, 1.25, 0.55); RS.add(seat); RS.userData.seat = seat; const sm = mesh(rbox(0.6, 0.12, 0.5, 0.04), mat("#222")); seat.add(sm); const sbk = mesh(rbox(0.6, 0.5, 0.1, 0.04), mat("#222")); sbk.position.set(0, 0.3, 0.25); seat.add(sbk);
    const wheel = mesh(new THREE.TorusGeometry(0.18, 0.025, 6, 16), mat("#111")); wheel.position.set(0, 1.85, 0.2); wheel.rotation.x = -1.0; RS.add(wheel);
    for (const [x, z] of [[-0.85, 1.1], [0.85, 1.1], [-0.85, -1.0], [0.85, -1.0]]) { const w = mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.25, 16), mat("#18181c")); w.rotation.z = PI / 2; w.position.set(x, 0.32, z); RS.add(w); }
    for (const x of [-0.55, 0.55]) { const hl = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14), glow("#fff8d8")); hl.position.set(x, 0.9, 1.71); RS.add(hl); }
    const bcn = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), glow("#ffaa2a")); bcn.position.set(0, 2.0, -0.6); RS.add(bcn); RS.userData.beacon = bcn;
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35), new THREE.MeshBasicMaterial({ map: adT("ICE MACHINE", "#2a8ad8", "#fff") })); lab.position.set(0.91, 0.85, 0); lab.rotation.y = PI / 2; RS.add(lab);
    const lab2 = lab.clone(); lab2.position.x = -0.91; lab2.rotation.y = -PI / 2; RS.add(lab2);
    const hlL = new THREE.SpotLight("#fff2d0", 0, 14, 0.5, 0.5, 1.2); hlL.position.set(0, 1.0, 1.8); const tg = new THREE.Object3D(); tg.position.set(0, 0, 8); RS.add(hlL, tg); hlL.target = tg; RS.userData.head = hlL; }
  // wet strip behind it
  const wetM = new THREE.MeshPhysicalMaterial({ color: "#cfe8ff", roughness: 0.0, clearcoat: 1, transparent: true, opacity: 0.5, depthWrite: false });
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1), wetM); wet.rotation.x = -PI / 2; G.add(wet);
  const resurfacer = { g: RS, seat: RS.userData.seat,
    place(p0, p1, k, t) { const p = lerpV(p0, p1, k); RS.position.copy(p); RS.rotation.y = Math.atan2(p1.x - p0.x, p1.z - p0.z); const L = p0.distanceTo(p); wet.visible = L > 0.1; wet.scale.set(1, L, 1); wet.position.copy(lerpV(p0, p, 0.5)).setY(0.006); wet.rotation.z = RS.rotation.y;
      RS.userData.beacon.material.color.set(Math.floor(t * 4) % 2 ? "#ffaa2a" : "#5a3a10"); RS.userData.head.intensity = 30; } };
  return { group: G, K, HW, HL, ice, caseG, setScore, spots, resurfacer, gate: K(4.5, 0, HL) };
}

/* ---------- EP85 environment upgrade: makeRooftop({x}) — a city ROOFTOP at night, 14 x 14 m, ~40 m above the street. Gravel roof with
   tar seams, parapet with a cap, a lit HELIPAD (H, ring lights that chase), a wooden water tower on legs, AC units with spinning fans,
   vent pipes, an antenna with a blinking red light, a big back-lit "FRUIT CITY" sign on scaffolding, a stairwell hut with a door, and a
   skyline of lit towers all around (instanced, window textures) + a moon. Returns { group, K, pad, door, update(t) }.
   makeHeli() — a small procedural helicopter (FRUIT PD livery): body, glass canopy, tail boom, spinning main + tail rotor, skids,
   search light (SpotLight + cone). Returns { g, rotor, tail, seat, light, beam, update(t, spin) }. ---------------------------------- */
function makeRooftop(o = {}) {
  const RX = o.x ?? -81000, K = (x, y, z) => V(RX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(RX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const roofT = canvasTex(1024, 1024, (g, w) => { g.fillStyle = "#5a5862"; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 26000; i++) { const v = 70 + 70 * hash(i * 1.7); g.fillStyle = `rgb(${v},${v - 4},${v + 6})`; g.fillRect(hash(i) * w, hash(i * 3.1) * w, 2 + 2 * hash(i * 5), 2 + 2 * hash(i * 7)); }
    g.strokeStyle = "rgba(20,18,26,0.7)"; g.lineWidth = 5; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(0, k * w / 6); g.lineTo(w, k * w / 6); g.stroke(); } });
  bx(14, 0.2, 14, 0, -0.1, 0, mat("#ffffff", { map: roofT, roughness: 0.95 }));
  // parapet
  const parM = mat("#6a5a66", { roughness: 0.85 }), capM = mat("#9a92a0", { roughness: 0.6 });
  for (const [w, d, x, z] of [[14.4, 0.3, 0, -7.05], [14.4, 0.3, 0, 7.05], [0.3, 14.4, -7.05, 0], [0.3, 14.4, 7.05, 0]]) { bx(w, 1.0, d, x, 0.5, z, parM); bx(w + 0.1, 0.08, d + 0.1, x, 1.04, z, capM); }
  // building body below (so the edge reads as a drop)
  bx(14.4, 40, 14.4, 0, -20.2, 0, new THREE.MeshStandardMaterial({ color: "#2a2236", roughness: 0.8 }));
  // helipad
  const padT = canvasTex(512, 512, (g, w) => { g.clearRect(0, 0, w, w); g.fillStyle = "#2c3a2c"; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 4, 0, PI * 2); g.fill();
    g.strokeStyle = "#ffd23a"; g.lineWidth = 16; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 30, 0, PI * 2); g.stroke(); g.fillStyle = "#ffffff"; g.font = "900 300px Inter"; g.textAlign = "center"; g.fillText("H", w / 2, w / 2 + 105); });
  const pad = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), new THREE.MeshStandardMaterial({ map: padT, transparent: true, roughness: 0.7 })); pad.rotation.x = -PI / 2; pad.position.copy(K(-1.5, 0.012, -2.0)); pad.receiveShadow = true; G.add(pad);
  const padL = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; const l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), glow("#3aff6a")); l.position.copy(K(-1.5 + C(a) * 3.35, 0.06, -2.0 + S(a) * 3.35)); G.add(l); padL.push(l); }
  // water tower
  { const wood = mat("#8a5a3a", { roughness: 0.85 }), iron = mat("#3a3a42", { metalness: 0.6, roughness: 0.5 }); const wt = new THREE.Group(); wt.position.copy(K(4.6, 0, -4.6)); G.add(wt);
    for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) { const l = mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 8), iron); l.position.set(x, 1.6, z); wt.add(l); }
    const tank = mesh(new THREE.CylinderGeometry(1.35, 1.35, 2.4, 24), wood, true); tank.position.y = 4.4; wt.add(tank);
    for (const y of [3.5, 4.4, 5.3]) { const r = mesh(new THREE.TorusGeometry(1.37, 0.04, 6, 32), iron); r.rotation.x = PI / 2; r.position.y = y; wt.add(r); }
    const rf = mesh(new THREE.ConeGeometry(1.5, 1.0, 24), iron); rf.position.y = 6.1; wt.add(rf); }
  // AC units with fans
  const fans = [];
  for (const [x, z] of [[4.8, 2.2], [4.8, 4.4], [2.6, 5.2]]) { bx(1.6, 1.0, 1.4, x, 0.5, z, mat("#b8bcc4", { metalness: 0.4, roughness: 0.4 }), true);
    const f = new THREE.Group(); f.position.copy(K(x, 1.02, z)); G.add(f); for (let i = 0; i < 4; i++) { const b = mesh(new THREE.BoxGeometry(0.55, 0.02, 0.12), mat("#2a2a30")); b.rotation.y = (i / 4) * PI; f.add(b); } fans.push(f);
    const gr = mesh(new THREE.TorusGeometry(0.5, 0.03, 6, 24), mat("#2a2a30")); gr.rotation.x = PI / 2; gr.position.copy(K(x, 1.04, z)); G.add(gr); }
  // vents
  for (const [x, z, h] of [[-5.4, 4.8, 1.2], [-4.8, 5.6, 0.9], [0.6, -5.6, 1.4]]) { const p = mesh(new THREE.CylinderGeometry(0.18, 0.18, h, 12), mat("#9aa0a8", { metalness: 0.7, roughness: 0.3 })); p.position.copy(K(x, h / 2, z)); G.add(p);
    const c = mesh(new THREE.ConeGeometry(0.3, 0.25, 12), mat("#9aa0a8", { metalness: 0.7, roughness: 0.3 })); c.position.copy(K(x, h + 0.15, z)); G.add(c); }
  // antenna
  const ant = mesh(new THREE.CylinderGeometry(0.03, 0.05, 6, 6), mat("#4a4a52", { metalness: 0.7 })); ant.position.copy(K(-5.8, 3, -5.8)); G.add(ant);
  const antL = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), glow("#ff2030")); antL.position.copy(K(-5.8, 6.05, -5.8)); G.add(antL);
  // stairwell hut + door
  bx(2.6, 2.8, 2.4, -4.8, 1.4, 4.6, mat("#7a6a74", { roughness: 0.8 }), true); bx(2.8, 0.15, 2.6, -4.8, 2.85, 4.6, capM);
  const door = new THREE.Group(); door.position.copy(K(-4.2, 0, 3.39)); G.add(door);
  { const d = mesh(new THREE.BoxGeometry(1.1, 2.1, 0.06), mat("#c83a3a", { roughness: 0.5 })); d.position.set(-0.55, 1.05, 0); door.add(d); const kn = mesh(new THREE.SphereGeometry(0.05, 8, 6), mat("#ffd23a", { metalness: 1 })); kn.position.set(-0.95, 1.0, 0.05); door.add(kn); }
  const doorL = new THREE.PointLight("#ffe0b0", 3, 4, 1.5); doorL.position.copy(K(-4.75, 2.5, 3.1)); G.add(doorL);
  { const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), glow("#ffe0b0")); lamp.position.copy(K(-4.75, 2.45, 3.32)); G.add(lamp); }
  // FRUIT CITY sign on scaffolding (back edge)
  const sign = neonSign("FRUIT CITY", "#ff4fd8", 9, 1.8, 150); sign.position.copy(K(-0.5, 4.2, -6.7)); G.add(sign);
  { const sc = mat("#3a3346", { metalness: 0.6, roughness: 0.4 }); for (let i = 0; i < 5; i++) { const p = mesh(new THREE.BoxGeometry(0.08, 5, 0.08), sc); p.position.copy(K(-4.6 + i * 2.05, 2.5, -6.85)); G.add(p); }
    for (const y of [1.4, 3.2]) { const b = mesh(new THREE.BoxGeometry(9.2, 0.06, 0.06), sc); b.position.copy(K(-0.5, y, -6.85)); G.add(b); } }
  // skyline
  const winT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 22) for (let x = 8; x < w; x += 20) { if (hash(x * 7 + y * 13) > 0.55) { g.fillStyle = hash(x + y) > 0.5 ? "#ffd890" : "#9ac8ff"; g.fillRect(x, y, 11, 13); } } });
  winT.wrapS = winT.wrapT = THREE.RepeatWrapping;
  const bm = new THREE.MeshStandardMaterial({ color: "#1c1a2a", roughness: 0.8, emissive: "#ffffff", emissiveMap: winT, emissiveIntensity: 0.9 });
  const NB = 70, sky = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), bm, NB); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < NB; i++) { const a = (i / NB) * PI * 2 + hash(i) * 0.08, r = 26 + 40 * hash(i * 3.3), hgt = 30 + 40 * hash(i * 5.7), wd = 5 + 6 * hash(i * 7.1);
    m4.compose(K(C(a) * r, -40 + hgt / 2, S(a) * r), q.setFromEuler(new THREE.Euler(0, -a, 0)), V(wd, hgt, wd)); sky.setMatrixAt(i, m4); } G.add(sky);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(3, 24, 16), glow("#fff4d8")); moon.position.copy(K(-30, 40, -70)); G.add(moon);
  const update = (t) => { fans.forEach((f, i) => (f.rotation.y = t * (9 + i))); antL.visible = Math.floor(t * 1.2) % 2 === 0; padL.forEach((l, i) => l.material.color.set(Math.floor(t * 8) % 12 === i ? "#ffffff" : "#3aff6a")); };
  return { group: G, K, pad: K(-1.5, 0, -2.0), door, sign, update };
}
function makeHeli() {
  const g = new THREE.Group(); scene.add(g);
  const bodyM = mat("#f4f4f8", { roughness: 0.35, clearcoat: 1 }), blueM = mat("#1a3a8a", { roughness: 0.4, clearcoat: 1 }), dark = mat("#22222a", { metalness: 0.6, roughness: 0.4 });
  const body = mesh(new THREE.SphereGeometry(1.3, 32, 20), bodyM, true); body.scale.set(1.0, 0.95, 1.5); body.position.y = 1.55; g.add(body);
  const stripe = mesh(new THREE.SphereGeometry(1.31, 32, 20, 0, PI * 2, PI * 0.55, PI * 0.18), blueM); stripe.scale.copy(body.scale); stripe.position.copy(body.position); g.add(stripe);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.2, 28, 18, -PI * 0.42, PI * 0.84, PI * 0.2, PI * 0.45), new THREE.MeshPhysicalMaterial({ color: "#7ab8ff", roughness: 0.05, transparent: true, opacity: 0.45, depthWrite: false }));
  glass.scale.set(1.04, 0.98, 1.56); glass.position.set(0, 1.6, 0.05); glass.rotation.y = 0; g.add(glass);
  const boom = mesh(new THREE.CylinderGeometry(0.12, 0.28, 3.6, 12), bodyM, true); boom.rotation.x = PI / 2; boom.position.set(0, 1.8, -3.3); g.add(boom);
  const fin = mesh(new THREE.BoxGeometry(0.08, 1.0, 0.6), blueM); fin.position.set(0, 2.2, -5.0); g.add(fin);
  const tail = new THREE.Group(); tail.position.set(0.14, 2.2, -5.0); g.add(tail); for (let i = 0; i < 2; i++) { const b = mesh(new THREE.BoxGeometry(0.03, 0.9, 0.1), dark); b.rotation.x = (i * PI) / 2; tail.add(b); }
  const mast = mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.45, 10), dark); mast.position.y = 2.95; g.add(mast);
  const rotor = new THREE.Group(); rotor.position.y = 3.2; g.add(rotor); for (let i = 0; i < 4; i++) { const b = mesh(new THREE.BoxGeometry(4.6, 0.03, 0.22), dark); b.rotation.y = (i / 4) * PI; b.position.y = 0; rotor.add(b); }
  const blur = new THREE.Mesh(new THREE.CircleGeometry(4.6, 48), new THREE.MeshBasicMaterial({ color: "#20202a", transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })); blur.rotation.x = -PI / 2; blur.position.y = 3.2; g.add(blur);
  for (const s of [-1, 1]) { const sk = mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.0, 8), dark); sk.rotation.x = PI / 2; sk.position.set(s * 0.95, 0.06, 0.1); g.add(sk);
    for (const z of [-0.6, 0.8]) { const st = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 6), dark); st.position.set(s * 0.8, 0.4, z); st.rotation.z = s * 0.35; g.add(st); } }
  const pdT = canvasTex(256, 96, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = "#1a3a8a"; c.font = "italic 900 60px Inter"; c.textAlign = "center"; c.fillText("FRUIT PD", w / 2, 66); });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.52), new THREE.MeshBasicMaterial({ map: pdT, transparent: true })); p.position.set(s * 1.33, 1.25, -0.7); p.rotation.y = s * PI / 2; g.add(p); }
  const light = new THREE.SpotLight("#f4f8ff", 0, 40, 0.28, 0.4, 1.0); light.position.set(0, 0.75, 1.3); const tg = new THREE.Object3D(); tg.position.set(0, -6, 6); g.add(light, tg); light.target = tg;
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.2, 9, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#dfe8ff", transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  beam.position.set(0, 0.75, 1.3); g.add(beam); const bq = new THREE.Vector3(0, -6, 6).normalize(); beam.quaternion.setFromUnitVectors(V(0, -1, 0), bq); beam.position.add(bq.clone().multiplyScalar(4.5));
  const seat = V(0.35, 1.0, 0.4);   // pilot seat (local)
  const update = (t, spin = 1) => { rotor.rotation.y = t * 22 * spin; tail.rotation.x = t * 40 * spin; blur.material.opacity = 0.18 * spin; };
  return { g, rotor, tail, seat, light, beam, update };
}

/* EP88 environment upgrade: makeGreenhouse({x}) = FRUIT CITY BOTANICAL GARDEN glasshouse. 12 x 16 m, white steel gable frame with glass panes,
   a brick centre path, two long raised soil beds full of instanced leafy plants and hanging fruit, a SHOW BED of giant fruit decoys
   (strawberries, banana bunches, pineapples, so a fruit can hide among them), pink grow-light bars, a ridge sprinkler pipe whose nozzles spray
   mist cones (update(t, spray 0..1)), drifting mist sprites, a potting bench, hanging baskets, and the GOLDEN SEED under a glass dome on a
   pedestal at the far end. Returns {group, K, seed, dome, showBed (K-space centre), update(t, spray)}. -------------------------------------- */
function makeGreenhouse(o = {}) {
  const LX = o.x ?? -96000, K = (x, y, z) => V(LX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(LX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  // floor: gravel + a brick path down the middle
  const grT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#8a7a64"; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { g.fillStyle = `hsl(30,${10 + 20 * hash(i)}%,${30 + 35 * hash(i * 7)}%)`; g.fillRect(256 * hash(i * 3), 256 * hash(i * 5), 3, 3); } });
  grT.wrapS = grT.wrapT = THREE.RepeatWrapping; grT.repeat.set(6, 8);
  bx(14, 0.1, 18, 0, -0.05, -2, mat("#ffffff", { map: grT, roughness: 1 }));
  const brT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#6a3a2a"; g.fillRect(0, 0, w, w); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { g.fillStyle = `hsl(12,${45 + 15 * hash(i + j * 9)}%,${36 + 10 * hash(i * 3 + j)}%)`; g.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } });
  brT.wrapS = brT.wrapT = THREE.RepeatWrapping; brT.repeat.set(1, 8);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 17), mat("#ffffff", { map: brT, roughness: 0.85 })); path.rotation.x = -PI / 2; path.position.set(LX, 0.012, -2); path.receiveShadow = true; G.add(path);
  // glass + white steel frame (walls to 3.2 m, gable ridge at 5.4 m)
  const steel = mat("#f2f4f2", { roughness: 0.35, metalness: 0.5 });
  const glass = new THREE.MeshPhysicalMaterial({ color: "#d8f0e8", roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const W = 6, Z0 = -10.5, Z1 = 6.5, WH = 3.2, RH = 5.4, rl = Math.hypot(W, RH - WH), ra = Math.atan2(RH - WH, W);
  for (let z = Z0; z <= Z1 + 0.01; z += 2.125) { for (const s of [-1, 1]) { bx(0.1, WH, 0.1, s * W, WH / 2, z, steel); const r = bx(rl, 0.1, 0.1, s * W / 2, (WH + RH) / 2, z, steel); r.rotation.z = -s * ra; } bx(2 * W, 0.08, 0.08, 0, WH, z, steel); }
  for (const s of [-1, 1]) { for (const y of [0.9, WH]) bx(0.1, 0.1, Z1 - Z0, s * W, y, (Z0 + Z1) / 2, steel);
    const wg = new THREE.Mesh(new THREE.PlaneGeometry(Z1 - Z0, WH), glass); wg.rotation.y = PI / 2; wg.position.set(LX + s * W, WH / 2, (Z0 + Z1) / 2); G.add(wg);
    const rg = new THREE.Mesh(new THREE.PlaneGeometry(rl, Z1 - Z0), glass); rg.rotation.set(-PI / 2, 0, 0); rg.rotation.order = "ZXY"; rg.rotation.z = -s * ra; rg.position.set(LX + s * W / 2, (WH + RH) / 2, (Z0 + Z1) / 2); G.add(rg); }
  bx(0.12, 0.12, Z1 - Z0, 0, RH, (Z0 + Z1) / 2, steel);
  // end walls (gable glass) with the back wall darker green behind the seed
  for (const z of [Z0, Z1]) { const sh = new THREE.Shape(); sh.moveTo(-W, 0); sh.lineTo(W, 0); sh.lineTo(W, WH); sh.lineTo(0, RH); sh.lineTo(-W, WH); sh.lineTo(-W, 0);
    const e = new THREE.Mesh(new THREE.ShapeGeometry(sh), glass); e.position.set(LX, 0, z); G.add(e); }
  bx(12, 0.9, 0.12, 0, 0.45, Z0, mat("#5a6a5a", { roughness: 0.8 }));
  // outside: a soft green-and-sky backdrop so the glass reads (big curved card)
  const skyT = canvasTex(1024, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#8ac8ff"); gr.addColorStop(0.6, "#d8f0ff"); gr.addColorStop(0.62, "#5a9a4a"); gr.addColorStop(1, "#3a6a2a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.fillStyle = `hsl(${100 + 30 * hash(i)},40%,${25 + 15 * hash(i * 3)}%)`; g.beginPath(); g.arc(w * hash(i * 7), h * 0.6, 20 + 40 * hash(i * 5), PI, 0); g.fill(); } });
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, 30, 40, 1, true), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide })); sky.position.set(LX, 9, -2); G.add(sky);
  // raised beds with soil + instanced plants and hanging fruit
  const wood = mat("#8a5a34", { roughness: 0.75 }), soil = mat("#3a2618", { roughness: 1 });
  for (const s of [-1, 1]) { bx(2.6, 0.6, 13, s * 3.9, 0.3, -2.5, wood, true); bx(2.4, 0.05, 12.8, s * 3.9, 0.61, -2.5, soil); }
  const leafM = mat("#3a9a3a", { roughness: 0.7 }), leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.42, 0), leafM, 64); leaf.castShadow = true;
  const fr = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 10, 8), mat("#ffffff", { roughness: 0.4 }), 160);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let li = 0, fi = 0;
  for (const s of [-1, 1]) for (let i = 0; i < 32; i++) { const x = LX + s * (3.3 + 1.1 * hash(i * 3 + s)), z = -8.6 + i * 0.4, y = 0.95 + 0.4 * hash(i * 5 + s);
    q.setFromEuler(new THREE.Euler(hash(i) * 3, hash(i * 2) * 3, 0)); m4.compose(V(x, y, z), q, V(1, 0.8 + 0.6 * hash(i * 9 + s), 1)); leaf.setMatrixAt(li++, m4);
    for (let k = 0; k < 5 && fi < 160; k++) { m4.compose(V(x + (hash(i * 11 + k) - 0.5) * 0.7, y - 0.1 + 0.4 * hash(i * 13 + k), z + (hash(i * 17 + k) - 0.5) * 0.6), q.identity(), V(1, 1, 1)); fr.setMatrixAt(fi, m4);
      fr.setColorAt(fi++, col.set(["#e83a3a", "#ff8a1a", "#ffd23a", "#c83a8a"][Math.floor(hash(i * 7 + k * 3) * 4)])); } }
  leaf.count = li; fr.count = fi; G.add(leaf, fr);
  // the SHOW BED: low planter in the middle of the path with giant fruit decoys (gaps left for the trio)
  const showBed = K(0, 0, -3.2);
  bx(4.6, 0.25, 2.0, 0, 0.125, -3.2, wood); bx(4.4, 0.04, 1.8, 0, 0.26, -3.2, soil);
  const seedT = canvasTex(128, 128, (g, w) => { g.fillStyle = "#e8283a"; g.fillRect(0, 0, w, w); g.fillStyle = "#ffe28a"; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(128 * hash(i * 3), 128 * hash(i * 7), 3, 5, 0, 0, PI * 2); g.fill(); } });
  const pinT = canvasTex(128, 128, (g, w) => { g.fillStyle = "#c88a2a"; g.fillRect(0, 0, w, w); g.strokeStyle = "#7a4a14"; g.lineWidth = 5; for (let i = -4; i < 8; i++) { g.beginPath(); g.moveTo(i * 24, 0); g.lineTo(i * 24 + 128, 128); g.stroke(); g.beginPath(); g.moveTo(i * 24 + 128, 0); g.lineTo(i * 24, 128); g.stroke(); } });
  const leafG = mat("#2a8a2a", { roughness: 0.6 });
  const decoy = (kind, x, z, sc = 1) => { const d = new THREE.Group(); d.position.copy(K(x, 0.26, z)); d.scale.setScalar(sc); G.add(d);
    if (kind === "s") { const b = mesh(new THREE.SphereGeometry(0.45, 20, 14), mat("#ffffff", { map: seedT, roughness: 0.35 }), true); b.scale.set(1, 1.15, 1); b.position.y = 0.55; d.add(b);
      for (let i = 0; i < 6; i++) { const l = mesh(new THREE.ConeGeometry(0.1, 0.35, 5), leafG); l.position.set(0.15 * Math.cos(i), 1.08, 0.15 * Math.sin(i)); l.rotation.set(0.9 * Math.sin(i), 0, 0.9 * Math.cos(i)); d.add(l); } }
    else if (kind === "p") { const b = mesh(new THREE.SphereGeometry(0.38, 20, 14), mat("#ffffff", { map: pinT, roughness: 0.6 }), true); b.scale.set(1, 1.5, 1); b.position.y = 0.6; d.add(b);
      for (let i = 0; i < 9; i++) { const l = mesh(new THREE.ConeGeometry(0.07, 0.7, 4), leafG); l.position.set(0.08 * Math.cos(i * 0.7), 1.35, 0.08 * Math.sin(i * 0.7)); l.rotation.set(0.5 * Math.sin(i * 0.7), 0, 0.5 * Math.cos(i * 0.7)); d.add(l); } }
    else { for (let i = 0; i < 4; i++) { const b = mesh(new THREE.CapsuleGeometry(0.13, 0.8, 4, 10), mat("#ffd84a", { roughness: 0.5 }), true); b.position.set(-0.24 + i * 0.16, 0.7, 0); b.rotation.z = 0.25 - i * 0.12; d.add(b); }
      const st = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 6), mat("#5a4a2a")); st.position.y = 1.2; d.add(st); }
    return d; };
  const decoys = [decoy("s", -1.9, -3.5, 1.1), decoy("p", -1.0, -2.6, 1.0), decoy("b", 0.6, -3.8, 1.1), decoy("s", 1.9, -2.7, 0.95), decoy("p", 2.0, -3.9, 1.1), decoy("s", -0.4, -3.9, 0.8)];
  // pink grow-light bars over the beds
  const growM = glow("#ff5ac8"); for (const s of [-1, 1]) for (const z of [-7.5, -4, -0.5, 3]) { bx(0.12, 0.06, 2.6, s * 3.9, 2.8, z, growM); bx(0.02, 0.4, 0.02, s * 3.9, 3.0, z, steel); }
  for (const s of [-1, 1]) { const L = new THREE.PointLight("#ff7ad8", 4, 7, 1.6); L.position.copy(K(s * 3.9, 2.6, -2.5)); G.add(L); }
  // ridge sprinkler pipe + mist cones
  bx(0.08, 0.08, 15, 0, 4.5, -2, mat("#5a6a7a", { metalness: 0.7, roughness: 0.35 }));
  const mistM = new THREE.MeshBasicMaterial({ color: "#e8f6ff", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const cones = []; for (let z = -8; z <= 4; z += 2.4) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.6, 18, 1, true), mistM); c.position.copy(K(0, 2.7, z)); G.add(c); cones.push(c); }
  const dropG = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.2, 0.03), new THREE.MeshBasicMaterial({ color: "#7ab4e8", transparent: true, opacity: 0.85 }), 500); G.add(dropG); dropG.frustumCulled = false;
  // drifting mist sprites
  const puffT = canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,0.55)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const mists = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, opacity: 0.22, depthWrite: false })); s.scale.setScalar(2.5 + 2 * hash(i)); G.add(s); mists.push(s); }
  // potting bench + pots, hanging baskets, sign
  bx(3.0, 0.08, 0.8, -4.4, 0.95, 5.4, wood); for (const x of [-5.7, -3.1]) bx(0.08, 0.95, 0.7, x, 0.47, 5.4, wood);
  const potM = mat("#c86a3a", { roughness: 0.8 }); for (let i = 0; i < 5; i++) { const p = mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.26, 12), potM, true); p.position.copy(K(-5.5 + i * 0.55, 1.12, 5.4)); G.add(p); const pl = mesh(new THREE.IcosahedronGeometry(0.18, 0), leafM); pl.position.copy(K(-5.5 + i * 0.55, 1.36, 5.4)); G.add(pl); }
  for (const [x, z] of [[-2.2, -6], [2.2, -6], [-2.2, 1], [2.2, 1]]) { const b = mesh(new THREE.SphereGeometry(0.35, 12, 8, 0, PI * 2, PI / 2, PI / 2), potM); b.position.copy(K(x, 3.6, z)); G.add(b);
    const pl = mesh(new THREE.IcosahedronGeometry(0.4, 0), leafM); pl.position.copy(K(x, 3.55, z)); pl.scale.y = 0.6; G.add(pl); bx(0.02, 1.0, 0.02, x, 4.1, z, steel); }
  const signT = canvasTex(768, 160, (g, w, h) => { g.fillStyle = "#1f4a2a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f2e6b0"; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#f2e6b0"; g.textAlign = "center"; g.font = "900 64px Inter"; g.fillText("FRUIT CITY BOTANICAL", w / 2, 100); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.88), new THREE.MeshBasicMaterial({ map: signT })); sign.position.copy(K(0, 3.6, Z0 + 0.1)); G.add(sign);
  // the GOLDEN SEED: pedestal + glass dome + glowing seed + a DO NOT TOUCH card
  const ped = mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.1, 20), mat("#e8e4da", { roughness: 0.5 }), true); ped.position.copy(K(0, 0.55, -8.7)); G.add(ped);
  const seed = mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshStandardMaterial({ color: "#ffd23a", emissive: "#ffb000", emissiveIntensity: 1.5, metalness: 0.8, roughness: 0.2 })); seed.scale.set(0.8, 1.2, 0.8); seed.position.copy(K(0, 1.32, -8.7)); G.add(seed);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 14, 0, PI * 2, 0, PI / 2), new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.02, transparent: true, opacity: 0.22, depthWrite: false })); dome.position.copy(K(0, 1.1, -8.7)); G.add(dome);
  const sL = new THREE.PointLight("#ffc84a", 3, 4, 1.5); sL.position.copy(K(0, 1.6, -8.3)); G.add(sL);
  const cardT = canvasTex(256, 96, (g, w, h) => { g.fillStyle = "#fff8e0"; g.fillRect(0, 0, w, h); g.fillStyle = "#c82a2a"; g.textAlign = "center"; g.font = "900 34px Inter"; g.fillText("GOLDEN SEED", w / 2, 40); g.fillStyle = "#2a2a2a"; g.font = "700 24px Inter"; g.fillText("DO NOT TOUCH", w / 2, 78); });
  const card = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.26), new THREE.MeshBasicMaterial({ map: cardT })); card.position.copy(K(0, 0.85, -8.23)); G.add(card);
  const sun = new THREE.PointLight("#fff4d8", 10, 22, 1.2); sun.position.copy(K(-2, 7.5, 0)); G.add(sun);
  function update(t, spray = 0) {
    cones.forEach((c, i) => { c.material.opacity = 0.1 * spray * (0.8 + 0.2 * Math.sin(t * 7 + i)); });
    let n = 0; if (spray > 0) for (let i = 0; i < 500; i++) { const z = -8 + 2.4 * (i % 6), a = hash(i * 3) * PI * 2, r = 1.5 * Math.sqrt(hash(i * 7)), u = (t * 1.3 + hash(i * 11)) % 1;
      m4.compose(K(r * u * Math.cos(a), 4.4 - 4.2 * u, z + r * u * Math.sin(a)), q.identity(), V(1, 1, 1)); dropG.setMatrixAt(n++, m4); }
    dropG.count = n; dropG.instanceMatrix.needsUpdate = true;
    mists.forEach((s, i) => { s.position.copy(K(-4 + 8 * hash(i * 3) + 0.4 * Math.sin(t * 0.2 + i), 0.6 + 1.2 * hash(i * 5), -9 + 15 * hash(i * 7) + 0.3 * Math.cos(t * 0.15 + i))); s.material.opacity = 0.12 + 0.18 * spray; });
    seed.rotation.y = t * 0.8;
  }
  update(0, 0);
  return { group: G, K, seed, dome, decoys, showBed, update, sun };
}

/* EP91 environment upgrade: makeGym({x}) = a training gym, 12 x 12 m. Speckled rubber floor with a wooden lifting platform, two-tone walls,
   a mirror wall, two treadmills with scrolling belts and glowing consoles (update(t) scrolls each at TM[i].speed), a dumbbell rack, a bench
   press with a loaded barbell, a squat rack, a punching bag on a chain (bag.swing = angle in rad, set per frame), a row of lockers,
   motivational posters, ceiling light panels and a big wall banner (o.banner, default "FRUIT PD ACADEMY") behind a pull-down cover
   (setCover(0..1): 1 = covered by a plain "GYM" sheet, 0 = rolled up). Returns {group, K, TM, bag, barbell, dumbbells, setCover, update}. */
function makeGym(o = {}) {
  const LX = o.x ?? -108000, K = (x, y, z) => V(LX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(LX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const flT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#26282e"; g.fillRect(0, 0, w, w); for (let i = 0; i < 1400; i++) { g.fillStyle = ["#3a3e48", "#5a5e6a", "#c83a3a", "#3a8ad8"][Math.floor(hash(i * 3) * 4) % 4]; g.globalAlpha = 0.5; g.fillRect(256 * hash(i), 256 * hash(i * 7), 2, 2); } g.globalAlpha = 1; g.fillStyle = "#1a1c20"; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, w); });
  flT.wrapS = flT.wrapT = THREE.RepeatWrapping; flT.repeat.set(12, 12);
  bx(12.4, 0.1, 12.4, 0, -0.05, 0, mat("#ffffff", { map: flT, roughness: 0.95 }));
  const wdT = canvasTex(256, 256, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(32,${45 + 10 * hash(i)}%,${48 + 10 * hash(i * 3)}%)`; g.fillRect(0, i * 32, w, 31); } });
  bx(3.2, 0.06, 2.6, 2.4, 0.03, -3.4, mat("#ffffff", { map: wdT, roughness: 0.6 }));   // lifting platform
  const wallT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#e8e8ec"; g.fillRect(0, 0, w, w); g.fillStyle = "#2a3a6a"; g.fillRect(0, 160, w, 96); g.fillStyle = "#ffd23a"; g.fillRect(0, 150, w, 10); });
  wallT.wrapS = THREE.RepeatWrapping; wallT.repeat.set(4, 1); const wallM = mat("#ffffff", { map: wallT, roughness: 0.85 });
  bx(12.4, 4.2, 0.2, 0, 2.1, -6.2, wallM); bx(0.2, 4.2, 12.4, 6.2, 2.1, 0, wallM); bx(12.4, 4.2, 0.2, 0, 2.1, 6.2, wallM);
  bx(0.2, 4.2, 12.4, -6.2, 2.1, 0, wallM);
  bx(12.4, 0.12, 12.4, 0, 4.2, 0, mat("#3a3c44", { roughness: 0.9 }));
  // mirror wall (left)
  const mir = bx(0.04, 2.4, 7.0, -6.08, 1.5, -0.5, mat("#dfe6ee", { metalness: 1, roughness: 0.04 }));
  for (const z of [-4.0, -0.5, 3.0]) bx(0.08, 2.5, 0.06, -6.05, 1.5, z, mat("#9aa0aa", { metalness: 0.8, roughness: 0.3 }));
  // ceiling light panels
  for (const x of [-3, 0, 3]) for (const z of [-3, 1, 4.5]) bx(1.6, 0.05, 0.5, x, 4.12, z, glow("#f4f8ff"));
  for (const [x, z] of [[-2.5, -2], [2.5, -2], [0, 3]]) { const L = new THREE.PointLight("#f4f6ff", 12, 12, 1.3); L.position.copy(K(x, 3.8, z)); G.add(L); }
  // treadmills (right wall, facing -x... they face the mirror): belts scroll
  const dark = mat("#202228", { roughness: 0.5 }), steel = mat("#c8ccd4", { metalness: 0.85, roughness: 0.25 });
  const beltT = canvasTex(64, 256, (g, w, h) => { g.fillStyle = "#18181c"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a2a30"; for (let i = 0; i < 16; i++) g.fillRect(0, i * 16, w, 6); });
  beltT.wrapS = beltT.wrapT = THREE.RepeatWrapping;
  const TM = [];
  for (const [i, z] of [[0, -1.2], [1, 0.6]]) { const g = new THREE.Group(); g.position.copy(K(4.6, 0, z)); g.rotation.y = -PI / 2; G.add(g);   // runner faces -x
    const base = mesh(new THREE.BoxGeometry(0.8, 0.18, 2.0), dark, true); base.position.y = 0.09; g.add(base);
    const bt = beltT.clone(); bt.needsUpdate = true; bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(1, 2);
    const belt = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.9), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.9 })); belt.rotation.x = -PI / 2; belt.position.y = 0.185; g.add(belt);
    for (const s of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 8), steel); p.position.set(s * 0.36, 0.75, 0.8); p.rotation.x = -0.25; g.add(p); const r = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 8), steel); r.rotation.x = PI / 2; r.position.set(s * 0.36, 1.05, 0.5); g.add(r); }
    const con = mesh(new THREE.BoxGeometry(0.75, 0.32, 0.12), dark); con.position.set(0, 1.35, 0.95); con.rotation.x = -0.5; g.add(con);
    const scrT = canvasTex(256, 96, (q, w, h) => { q.fillStyle = "#001a10"; q.fillRect(0, 0, w, h); q.fillStyle = "#3aff8a"; q.font = "700 40px monospace"; q.fillText(i ? "12.0 km/h" : "16.5 km/h", 14, 60); });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.19), glow("#ffffff")); scr.material.map = scrT; scr.position.set(0, 1.36, 0.88); scr.rotation.x = -0.5 + PI; scr.rotation.z = PI; g.add(scr);
    TM.push({ g, belt: bt, speed: 0, pos: g.position.clone() }); }
  // dumbbell rack along the back wall
  bx(3.6, 0.08, 0.5, -2.2, 0.55, -5.6, steel); bx(3.6, 0.08, 0.5, -2.2, 0.95, -5.6, steel); for (const x of [-3.9, -0.5]) bx(0.08, 1.0, 0.5, x, 0.5, -5.6, steel);
  const dbM = mat("#2a2c32", { roughness: 0.4, metalness: 0.4 }); const dumbbells = [];
  for (let i = 0; i < 12; i++) { const d = new THREE.Group(); const r = 0.07 + 0.012 * (i % 6); for (const s of [-1, 1]) { const h = mesh(new THREE.CylinderGeometry(r, r, 0.09, 12), dbM); h.rotation.z = PI / 2; h.position.x = s * 0.13; d.add(h); }
    const bar = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 8), steel); bar.rotation.z = PI / 2; d.add(bar); d.position.copy(K(-3.7 + (i % 6) * 0.6, i < 6 ? 0.66 : 1.06, -5.6)); G.add(d); dumbbells.push(d); }
  // bench press with a loaded barbell on the platform
  bx(0.35, 0.08, 1.3, 2.4, 0.5, -3.3, mat("#c83a3a", { roughness: 0.5 })); bx(0.1, 0.45, 0.1, 2.4, 0.25, -3.8, steel); bx(0.1, 0.45, 0.1, 2.4, 0.25, -2.8, steel);
  for (const s of [-1, 1]) bx(0.06, 1.15, 0.06, 2.4 + s * 0.55, 0.6, -3.95, steel);
  const barbell = new THREE.Group(); barbell.position.copy(K(2.4, 1.12, -3.92)); G.add(barbell);
  { const bar = mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.9, 10), steel); bar.rotation.z = PI / 2; barbell.add(bar);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const pl = mesh(new THREE.CylinderGeometry(0.23 - k * 0.04, 0.23 - k * 0.04, 0.05, 20), mat(["#c83a3a", "#3a6ad8", "#ffd23a"][k], { roughness: 0.5 })); pl.rotation.z = PI / 2; pl.position.x = s * (0.7 + k * 0.06); barbell.add(pl); } }
  // squat rack
  for (const [x, z] of [[-0.6, -5.4], [0.6, -5.4], [-0.6, -4.4], [0.6, -4.4]]) bx(0.08, 2.3, 0.08, x + 3.9, 1.15, z, steel);
  bx(1.3, 0.08, 0.08, 3.9, 2.3, -5.4, steel); bx(1.3, 0.08, 0.08, 3.9, 2.3, -4.4, steel);
  // punching bag on a chain
  const bag = new THREE.Group(); bag.position.copy(K(-3.0, 3.9, 1.8)); G.add(bag); bag.swing = 0;
  { const ch = mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.0, 6), steel); ch.position.y = -0.5; bag.add(ch);
    const b = mesh(new THREE.CapsuleGeometry(0.32, 1.0, 6, 16), mat("#c82a2a", { roughness: 0.45, clearcoat: 0.4 }), true); b.position.y = -1.75; bag.add(b);
    const bd = mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.08, 16), mat("#1a1a1a")); bd.position.y = -1.35; bag.add(bd); }
  // lockers (front wall)
  const lkM = mat("#3a6ad8", { roughness: 0.4, metalness: 0.4 });
  for (let i = 0; i < 8; i++) { const l = bx(0.55, 2.0, 0.5, -4.2 + i * 0.58, 1.0, 5.85, lkM); for (let k = 0; k < 3; k++) bx(0.3, 0.02, 0.02, -4.2 + i * 0.58, 1.7 - k * 0.05, 5.59, mat("#1a2a4a")); }
  // posters
  const poster = (txt, sub, col, x, z, ry) => { const t = canvasTex(256, 360, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; g.textAlign = "center"; g.font = "900 44px Inter"; txt.split(" ").forEach((wd, i) => g.fillText(wd, w / 2, 90 + i * 52)); g.font = "700 24px Inter"; g.fillText(sub, w / 2, 330); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.26), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); p.position.copy(K(x, 2.2, z)); p.rotation.y = ry; G.add(p); };
  poster("NO PAIN NO GAIN", "DAY 1", "#c83a3a", 6.08, -4.2, -PI / 2); poster("NEVER SKIP LEG DAY", "SERIOUSLY", "#2a8a4a", 6.08, 3.0, -PI / 2); poster("TRAIN HARD", "STAY HONEST", "#6a3ad8", 1.5, -6.08, 0);
  // banner + pull-down cover on the back wall
  const banT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = "#1a2a5a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffd23a"; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = "#ffd23a"; g.textAlign = "center"; g.font = "900 110px Inter"; g.fillText(o.banner || "FRUIT PD ACADEMY", w / 2, 160); g.font = "700 36px Inter"; g.fillStyle = "#ffffff"; g.fillText("TRAINING CENTRE", w / 2, 220); });
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 1.25), new THREE.MeshStandardMaterial({ map: banT, roughness: 0.6 })); ban.position.copy(K(-1.8, 3.15, -6.08)); G.add(ban);
  const covT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = "#f2f2ee"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a2a2a"; g.textAlign = "center"; g.font = "900 90px Inter"; g.fillText("GYM", w / 2, 100); });
  const cov = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 1.35), new THREE.MeshStandardMaterial({ map: covT, roughness: 0.8 })); cov.position.copy(K(-1.8, 3.15, -6.05)); G.add(cov);
  const roll = mesh(new THREE.CylinderGeometry(0.07, 0.07, 5.2, 12), mat("#d8d8d0")); roll.rotation.z = PI / 2; roll.position.copy(K(-1.8, 3.85, -6.0)); G.add(roll);
  const setCover = (k) => { k = Math.max(0.001, Math.min(1, k)); cov.scale.y = k; cov.position.y = 3.825 - 0.675 * k; cov.visible = k > 0.01; };
  setCover(o.covered === false ? 0 : 1);
  // water fountain
  bx(0.5, 0.9, 0.4, 5.9, 0.45, 4.6, steel);
  function update(t) { TM.forEach((m) => { m.belt.offset.y = -t * m.speed * 0.5; }); bag.rotation.x = bag.swing || 0; }
  update(0);
  return { group: G, K, TM, bag, barbell, dumbbells, setCover, update };
}

/* ---------- EP94 environment upgrade: makeLibrary — an old grand library at night (room x -7..7, z -8..6, ceiling 6.4).
   Herringbone wood floor with a long red rug; floor-to-ceiling BOOKSHELVES on both side walls and the back wall (instanced books in
   six cloth colours, ~2600 spines with random heights/tilts); a ROLLING LADDER on a brass rail along the back shelf (setLadder(x):
   x -5..5); two reading tables at (+-2.6, -1) with green banker's lamps (setLamps(k) 0..1, lamps[] lights) and chairs; the
   librarian's DESK at (4.4, 3.2) facing -x with a brass bell (bell), a date stamp (stamp) and a "SILENCE PLEASE" sign over it; the
   RARE BOOK (book, open on a lectern under a glass dome at (0, -6.2), dome) with its own soft glow; a book cart; a tall arched window
   on the left wall with blue moonlight; dust motes in the light (update(t)); and a BOOK AVALANCHE: fallBooks(k) tips 40 books out
   of the back shelf at the right end of the ladder rail (x 3.5..5.7, z -7.5) and tumbles them onto the floor (k 0..1, deterministic). ---------- */
function makeLibrary(o = {}) {
  const LX = o.x ?? -120000, K = (x, y, z) => V(LX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(LX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const flT = canvasTex(512, 512, (g, w) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `hsl(28,${40 + 12 * hash(i * 13 + j)}%,${26 + 10 * hash(i * 7 + j * 3)}%)`;
    g.save(); g.translate(j * 64 + ((i % 2) ? 32 : 0), i * 32); g.fillRect(0, 0, 62, 30); g.restore(); } });
  flT.wrapS = flT.wrapT = THREE.RepeatWrapping; flT.repeat.set(4, 4);
  bx(14, 0.1, 14, 0, -0.05, -1, mat("#ffffff", { map: flT, roughness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.4 }));
  const rugT = canvasTex(128, 512, (g, w, h) => { g.fillStyle = "#7a1420"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d8a84a"; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.lineWidth = 2; g.strokeRect(18, 18, w - 36, h - 36); });
  bx(2.6, 0.02, 11, 0, 0.01, -1.2, mat("#ffffff", { map: rugT, roughness: 0.95 }));
  const wallM = mat("#3a2418", { roughness: 0.85 }), woodM = mat("#5a3420", { roughness: 0.6 }), darkW = mat("#2a170e", { roughness: 0.7 }), brass = mat("#d8a84a", { metalness: 0.9, roughness: 0.3 });
  bx(14, 6.4, 0.2, 0, 3.2, -8.1, wallM); bx(0.2, 6.4, 14, -7.1, 3.2, -1, wallM); bx(0.2, 6.4, 14, 7.1, 3.2, -1, wallM); bx(14, 6.4, 0.2, 0, 3.2, 6.1, wallM);
  bx(14.2, 0.2, 14.2, 0, 6.45, -1, mat("#24160e", { roughness: 0.9 }));
  for (const z of [-6, -2, 2]) bx(14, 0.25, 0.3, 0, 6.25, z, darkW);   // ceiling beams
  // shelves: frames + instanced books
  const shelves = [];   // {x, z, ry, w} : shelf units of 2 m width, 6 rows
  for (let i = 0; i < 6; i++) { const z = -7.2 + i * 2.1; if (z > 3.2) break; shelves.push({ x: -6.75, z, ry: PI / 2 }); shelves.push({ x: 6.75, z, ry: -PI / 2 }); }
  for (let i = 0; i < 6; i++) shelves.push({ x: -5.25 + i * 2.1, z: -7.75, ry: 0 });
  const NB = shelves.length * 6 * 22, BK = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat("#ffffff", { roughness: 0.75 }), NB); BK.frustumCulled = false; G.add(BK);
  const cols = ["#7a1a1a", "#1a3a6a", "#1a5a32", "#6a4a12", "#3a1a5a", "#2a2a2a", "#8a6a3a"]; const M4 = new THREE.Matrix4(), QQ = new THREE.Quaternion(), EE = new THREE.Euler(); let bi = 0;
  shelves.forEach((s, si) => { const g = new THREE.Group(); g.position.copy(K(s.x, 0, s.z)); g.rotation.y = s.ry; G.add(g);
    const side = (x) => { const m = mesh(new THREE.BoxGeometry(0.08, 6.0, 0.5), woodM); m.position.set(x, 3.0, 0); g.add(m); }; side(-1.02); side(1.02);
    const back = mesh(new THREE.BoxGeometry(2.0, 6.0, 0.04), darkW); back.position.set(0, 3.0, -0.23); g.add(back);
    for (let r = 0; r < 7; r++) { const b = mesh(new THREE.BoxGeometry(2.04, 0.06, 0.5), woodM); b.position.set(0, 0.12 + r * 0.92, 0); g.add(b); }
    g.updateMatrixWorld(true);
    for (let r = 0; r < 6; r++) { let x = -0.96; for (let k = 0; k < 22 && x < 0.92; k++) { const h_ = 0.5 + 0.3 * hash(si * 977 + r * 31 + k), w_ = 0.05 + 0.05 * hash(si * 13 + r * 7 + k * 3), tl = hash(k * 5 + r + si) > 0.9 ? 0.25 : 0;
        const p = V(x + w_ / 2 + (tl ? 0.06 : 0), 0.15 + r * 0.92 + h_ / 2, 0.02 + 0.04 * hash(k + si)); x += w_ + 0.004 + (tl ? 0.1 : 0);
        if (hash(si * 3 + r * 11 + k * 17) < 0.05) continue;   // gaps
        EE.set(0, 0, tl); QQ.setFromEuler(EE); M4.compose(p.applyMatrix4(g.matrixWorld), QQ.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s.ry, 0))), V(w_, h_, 0.36));
        BK.setMatrixAt(bi, M4); BK.setColorAt(bi, new THREE.Color(cols[Math.floor(hash(bi * 1.37) * cols.length)]).multiplyScalar(0.7 + 0.5 * hash(bi * 2.1))); bi++; } } });
  BK.count = bi; BK.instanceMatrix.needsUpdate = true; if (BK.instanceColor) BK.instanceColor.needsUpdate = true;
  // rolling ladder on a brass rail along the back shelves
  bx(12.6, 0.05, 0.05, 0, 5.4, -7.3, brass);
  const ladder = new THREE.Group(); G.add(ladder);
  { for (const s of [-1, 1]) { const r = mesh(new THREE.BoxGeometry(0.07, 5.8, 0.07), woodM); r.position.set(s * 0.28, 2.9, 0); ladder.add(r); }
    for (let i = 0; i < 14; i++) { const r = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.56, 8), brass); r.rotation.z = PI / 2; r.position.set(0, 0.3 + i * 0.4, 0); ladder.add(r); }
    for (const s of [-1, 1]) { const w = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12), brass); w.rotation.x = PI / 2; w.position.set(s * 0.28, 0.06, 0.02); ladder.add(w); }
    ladder.rotation.x = -0.18; }
  const setLadder = (x) => { ladder.position.copy(K(x, 0, -6.4)); };
  setLadder(-3.2);
  // reading tables + green lamps + chairs
  const lamps = [], lampShades = [];
  for (const s of [-1, 1]) { const tx = s * 2.6; bx(1.6, 0.08, 3.2, tx, 0.86, -1, woodM, true); for (const [dx, dz] of [[-0.7, -1.5], [0.7, -1.5], [-0.7, 1.5], [0.7, 1.5]]) bx(0.08, 0.86, 0.08, tx + dx, 0.43, -1 + dz, darkW);
    for (const z of [-2, 0]) { const sh = mesh(new THREE.CylinderGeometry(0.06, 0.2, 0.16, 16, 1, true), mat("#1a6a3a", { emissive: "#0a3a1a", emissiveIntensity: 0.4, side: THREE.DoubleSide }), true); sh.position.copy(K(tx, 1.32, z)); sh.rotation.z = s * 0.15; G.add(sh); lampShades.push(sh);
      const st = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 8), brass); st.position.copy(K(tx, 1.1, z)); G.add(st); const bs = mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.03, 14), brass); bs.position.copy(K(tx, 0.91, z)); G.add(bs);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), glow("#fff0c0")); bulb.position.copy(K(tx, 1.27, z)); G.add(bulb);
      const L = new THREE.PointLight("#ffd890", 6, 5, 1.6); L.position.copy(K(tx, 1.22, z)); G.add(L); lamps.push({ L, bulb }); }
    for (const z of [-2.2, -1, 0.2]) for (const sx of [-1, 1]) { const cx = tx + sx * 1.15; bx(0.5, 0.06, 0.5, cx, 0.5, z, darkW); bx(0.06, 0.6, 0.5, cx + sx * 0.25, 0.8, z, darkW); for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) bx(0.05, 0.5, 0.05, cx + dx, 0.25, z + dz, darkW); } }
  const setLamps = (k) => lamps.forEach((l, i) => { const p = ss(seg(k, i * 0.1, i * 0.1 + 0.25)); l.L.intensity = 6 * p; l.bulb.material.color.setScalar(lerp(0.15, 1, p)).multiply(new THREE.Color("#fff0c0")); });
  // librarian desk, bell, stamp, sign
  bx(1.0, 1.05, 2.6, 4.4, 0.52, 3.2, woodM, true); bx(1.15, 0.06, 2.75, 4.4, 1.07, 3.2, darkW);
  const bell = new THREE.Group(); bell.position.copy(K(4.25, 1.1, 2.4)); G.add(bell); { const d = mesh(new THREE.SphereGeometry(0.09, 16, 10, 0, PI * 2, 0, PI / 2), brass); bell.add(d); const b = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16), darkW); bell.add(b); const k = mesh(new THREE.SphereGeometry(0.02, 8, 6), brass); k.position.y = 0.1; bell.add(k); }
  const stamp = new THREE.Group(); stamp.position.copy(K(4.3, 1.1, 3.9)); G.add(stamp); { const h = mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.14, 12), mat("#3a1a0a")); h.position.y = 0.16; stamp.add(h); const k = mesh(new THREE.SphereGeometry(0.05, 10, 8), mat("#3a1a0a")); k.position.y = 0.25; stamp.add(k); const b = mesh(new THREE.BoxGeometry(0.12, 0.07, 0.08), mat("#1a1a1a")); b.position.y = 0.05; stamp.add(b); }
  const lampD = mesh(new THREE.CylinderGeometry(0.06, 0.2, 0.16, 16, 1, true), mat("#1a6a3a", { emissive: "#0a3a1a", emissiveIntensity: 0.4, side: THREE.DoubleSide })); lampD.position.copy(K(4.5, 1.5, 3.4)); G.add(lampD);
  const deskL = new THREE.PointLight("#ffd890", 5, 4, 1.6); deskL.position.copy(K(4.5, 1.4, 3.4)); G.add(deskL);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.5), new THREE.MeshBasicMaterial({ map: canvasTex(400, 100, (g, w, h) => { g.fillStyle = "#1a0e08"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d8a84a"; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = "#f2d8a0"; g.textAlign = "center"; g.font = "italic 900 50px Georgia"; g.fillText("SILENCE PLEASE", w / 2, 66); }) }));
  sign.position.copy(K(6.98, 3.4, 3.2)); sign.rotation.y = -PI / 2; G.add(sign);
  // the rare book on a lectern under a glass dome
  bx(0.7, 1.0, 0.5, 0, 0.5, -6.2, darkW, true); bx(0.86, 0.06, 0.66, 0, 1.03, -6.2, brass);
  const book = new THREE.Group(); book.position.copy(K(0, 1.1, -6.2)); G.add(book);
  { const cv = mat("#5a1010", { roughness: 0.6 }), pg = mat("#f2e8cc", { roughness: 0.9 }); for (const s of [-1, 1]) { const c = mesh(new THREE.BoxGeometry(0.3, 0.02, 0.4), cv); c.position.set(s * 0.15, 0.01, 0); c.rotation.z = -s * 0.12; book.add(c); const p = mesh(new THREE.BoxGeometry(0.28, 0.04, 0.37), pg); p.position.set(s * 0.145, 0.04, 0); p.rotation.z = -s * 0.12; book.add(p); }
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), glow("#ffe8a0")); gl.position.y = 0.12; gl.scale.set(3, 0.4, 3); book.add(gl); }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16, 0, PI * 2, 0, PI / 2), new THREE.MeshPhysicalMaterial({ color: "#dff0ff", roughness: 0.03, transparent: true, opacity: 0.18, depthWrite: false })); dome.position.copy(K(0, 1.06, -6.2)); dome.scale.set(1, 1.3, 1); G.add(dome);
  const bookL = new THREE.SpotLight("#ffe8c0", 18, 7, 0.32, 0.5, 1.2); bookL.position.copy(K(0, 5.8, -5.6)); bookL.target.position.copy(K(0, 1.1, -6.2)); G.add(bookL, bookL.target);
  // book cart
  bx(1.2, 0.05, 0.5, -3.8, 0.45, 2.6, woodM); bx(1.2, 0.05, 0.5, -3.8, 0.95, 2.6, woodM); for (const [dx, dz] of [[-0.55, -0.2], [0.55, -0.2], [-0.55, 0.2], [0.55, 0.2]]) bx(0.04, 0.95, 0.04, -3.8 + dx, 0.5, 2.6 + dz, brass);
  for (let i = 0; i < 9; i++) bx(0.08, 0.32, 0.3, -4.3 + i * 0.11, 1.13, 2.6, mat(cols[i % cols.length]));
  // arched window with moonlight
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.6), glow("#3a5a9a")); win.position.copy(K(-7.0, 3.4, 4.6)); win.rotation.y = PI / 2; G.add(win);
  for (const d of [-0.45, 0.45]) bx(0.06, 3.6, 0.06, -6.98, 3.4, 4.6 + d, darkW); for (const y of [2.4, 3.4, 4.4]) bx(0.06, 0.06, 1.8, -6.98, y, 4.6, darkW);
  const moon = new THREE.SpotLight("#7a9aff", 30, 16, 0.5, 0.6, 1.0); moon.position.copy(K(-6.6, 5.0, 4.6)); moon.target.position.copy(K(0, 0, 0)); G.add(moon, moon.target);
  const amb = new THREE.PointLight("#c89a60", 8, 20, 1.0); amb.position.copy(K(0, 5.6, -1)); G.add(amb);
  // dust motes
  const ND = 220, DU = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 5, 4), glow("#fff0c8"), ND); DU.frustumCulled = false; G.add(DU);
  // book avalanche
  const NF = 40, FB = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat("#ffffff", { roughness: 0.75 }), NF); FB.frustumCulled = false; G.add(FB);
  for (let i = 0; i < NF; i++) FB.setColorAt(i, new THREE.Color(cols[i % cols.length]).multiplyScalar(0.8 + 0.4 * hash(i * 9.1)));
  const fallBooks = (k) => { for (let i = 0; i < NF; i++) { const r = i % 4, d0 = hash(i * 3.7) * 0.25, u = Math.max(0, (k - d0) / (1 - d0));
      const y0 = 1.1 + r * 0.92, x0 = 3.5 + 2.2 * hash(i * 1.3), z0 = -7.5, fall = Math.min(1, u * 1.8), tumble = u * (4 + 6 * hash(i * 5.5));
      const z = z0 + (0.3 + 1.7 * hash(i * 2.2)) * Math.min(1, u * 2.2), x = x0, y = Math.max(0.05 + 0.03 * (i % 3), y0 * (1 - fall * fall));
      EE.set(tumble * (hash(i) - 0.5) * 2, tumble * 0.6, fall > 0.999 ? PI / 2 * (i % 2) : tumble); QQ.setFromEuler(EE);
      M4.compose(K(x, y, z), QQ, k > d0 ? V(0.06 + 0.04 * hash(i), 0.5 + 0.2 * hash(i * 4), 0.36) : V(0, 0, 0)); FB.setMatrixAt(i, M4); } FB.instanceMatrix.needsUpdate = true; if (FB.instanceColor) FB.instanceColor.needsUpdate = true; };
  fallBooks(0);
  const update = (t) => { for (let i = 0; i < ND; i++) { const ph = hash(i * 4.4) * 50; const x = (hash(i) - 0.5) * 8, z = -6 + hash(i * 7.1) * 9, y = 0.6 + ((hash(i * 2.3) * 5 + t * 0.05 * (0.5 + hash(i))) % 5);
      M4.compose(K(x + 0.15 * S(t * 0.3 + ph), y, z + 0.15 * C(t * 0.27 + ph)), QQ.identity(), V(1, 1, 1)); DU.setMatrixAt(i, M4); } DU.instanceMatrix.needsUpdate = true; };
  update(0); setLamps(1);
  return { group: G, K, ladder, setLadder, lamps, setLamps, bell, stamp, sign, book, dome, bookL, moon, amb, deskL, fallBooks, update, BK };
}

/* ---------- EP97 environment upgrade: makeGarage — one level of an underground parking garage (floor x -14..14, z -14..14, ceiling 3.6).
   Concrete floor with painted bays, a driving loop (lane centre x / z = +-9) around a central block of bays, round pillars with
   yellow/black foot stripes and bay-number plates at x +-6, z -9.6..9.6; parked cars in the bays (cars[], makeCar clones);
   fluorescent tube rows on the ceiling (setLights(t, flicker 0..1): some tubes stutter); green EXIT signs with arrows that point in
   circles (the gag), a big "P3" on the walls, an up-ramp at the back-left; and the way out: a lane gap in the front wall at x 9 with an
   EXIT BARRIER (arm hinged at x 7.6, z 13.0; setBarrier(k) 0 down .. 1 up), a pay BOOTH on the left of the lane (x 6.4, z 11.4, its
   sliding window faces +x: setWindow(k)), booth light (boothL) and a ticket machine. lane(u) gives the loop path for a driving car. ---------- */
function makeGarage(o = {}) {
  const GX = o.x ?? -160000, K = (x, y, z) => V(GX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.set(GX + x, y, z); b.receiveShadow = true; G.add(b); return b; };
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const flT = canvasTex(1024, 1024, (g, w) => { g.fillStyle = "#7a7c80"; g.fillRect(0, 0, w, w); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${hash(i) > 0.5 ? 255 : 0},${hash(i) > 0.5 ? 255 : 0},${hash(i) > 0.5 ? 255 : 0},0.05)`; g.fillRect(w * hash(i * 3), w * hash(i * 7), 3, 3); }
    const s = w / 28; g.strokeStyle = "#e8e8e0"; g.lineWidth = 4;
    for (const zs of [-1, 1]) for (let i = -3; i <= 3; i++) { const x = (14 + i * 2.6) * s; g.beginPath(); g.moveTo(x, (14 + zs * 4.6) * s); g.lineTo(x, (14 + zs * 1.2) * s); g.stroke(); }   // central bays
    for (let i = -5; i <= 5; i++) { const x = (14 + i * 2.6) * s; g.beginPath(); g.moveTo(x, 0.4 * s); g.lineTo(x, 3.6 * s); g.stroke(); g.beginPath(); g.moveTo(x, 24.4 * s); g.lineTo(x, 27.6 * s); g.stroke(); }   // wall bays
    g.strokeStyle = "#e8c83a"; g.setLineDash([30, 24]); g.lineWidth = 5; g.strokeRect(5 * s, 5 * s, 18 * s, 18 * s); g.setLineDash([]);
    g.fillStyle = "#e8e8e0"; g.font = "900 60px Inter"; g.textAlign = "center"; for (const [x, z, r] of [[5, 14, 0], [23, 14, PI], [14, 5, -PI / 2], [14, 23, PI / 2]]) { g.save(); g.translate(x * s, z * s); g.rotate(r); g.fillText("➜", 0, 20); g.restore(); } });
  bx(28, 0.1, 28, 0, -0.05, 0, mat("#ffffff", { map: flT, roughness: 0.8 }));
  const conc = mat("#8a8c90", { roughness: 0.9 }), stripe = canvasTex(64, 64, (g) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#141414" : "#f2c81a"; g.beginPath(); g.moveTo(i * 32 - 32, 64); g.lineTo(i * 32, 0); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32, 64); g.fill(); } });
  stripe.wrapS = THREE.RepeatWrapping; stripe.repeat.set(4, 1);
  bx(28, 3.7, 0.3, 0, 1.85, -14, conc); bx(0.3, 3.7, 28, -14, 1.85, 0, conc); bx(0.3, 3.7, 28, 14, 1.85, 0, conc);
  bx(21.0, 3.7, 0.3, -3.5, 1.85, 14, conc); bx(2.2, 3.7, 0.3, 12.9, 1.85, 14, conc); bx(28.4, 0.2, 28.4, 0, 3.7, 0, mat("#6a6c70", { roughness: 0.95 }));
  for (const z of [-7, 0, 7]) bx(28, 0.4, 0.5, 0, 3.4, z, conc);   // ceiling beams
  const pillars = [];
  for (const x of [-6.0, 6.0]) for (let i = 0; i < 5; i++) { const z = -9.6 + i * 4.8; const p = mesh(new THREE.CylinderGeometry(0.35, 0.35, 3.6, 18), conc, true); p.position.copy(K(x, 1.8, z)); G.add(p); pillars.push(p);
    const st = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.7, 18), mat("#ffffff", { map: stripe, roughness: 0.6 })); st.position.copy(K(x, 0.35, z)); G.add(st);
    const lab = "ABCD"[(x > 0 ? 2 : 0) + (i % 2)] + (i + 1); const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.4), new THREE.MeshBasicMaterial({ map: canvasTex(100, 80, (g, w, h) => { g.fillStyle = "#1a4a9a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 46px Inter"; g.textAlign = "center"; g.fillText(lab, w / 2, 58); }) }));
    for (const s of [-1, 1]) { const q = pl.clone(); q.position.copy(K(x + s * 0.36, 2.2, z)); q.rotation.y = s * PI / 2; G.add(q); } }
  // parked cars
  const cars = []; const cc = [["#3a7aff", "#ffd23a"], ["#2a2a30", "#ff3a3a"], ["#e8e8ec", "#3a8aff"], ["#7aff6a", "#2a2a30"], ["#ff9a2a", "#ffffff"], ["#9a5aff", "#7affea"]];
  [[-3.9, -3.0, 0], [1.3, -3.0, 0], [3.9, 3.0, PI], [-1.3, 3.0, PI], [-11.7, -12.2, 0], [6.5, -12.2, 0], [-6.5, 12.2, PI], [1.3, 12.2, PI]].forEach(([x, z, r], i) => { const c = makeCar(...cc[i % cc.length]); c.position.copy(K(x, 0, z)); c.rotation.y = r; c.scale.setScalar(0.78); G.add(c); cars.push(c); });
  // ceiling tubes
  const tubes = [];
  for (const x of [-9, 0, 9]) for (let i = 0; i < 6; i++) { const z = -11 + i * 4.4; const t = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 1.6), glow("#eef6ff")); t.position.copy(K(x, 3.45, z)); G.add(t); tubes.push(t); }
  const lights = [[-9, -6], [-9, 6], [9, -6], [9, 6], [0, 0], [0, -9], [0, 9]].map(([x, z]) => { const L = new THREE.PointLight("#e8f2ff", 14, 14, 1.4); L.position.copy(K(x, 3.1, z)); G.add(L); return L; });
  const setLights = (t, fl = 0) => tubes.forEach((tb, i) => { const bad = hash(i * 7.7) < 0.2 * (1 + fl); const on = !bad || hash(Math.floor(t * 9) + i * 13) > 0.35; tb.material.color.set(on ? "#eef6ff" : "#30343a"); });
  // EXIT signs (arrows chasing each other round the loop)
  const exitTex = (dir) => canvasTex(220, 80, (g, w, h) => { g.fillStyle = "#0e6a2a"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8ffe8"; g.font = "900 44px Inter"; g.textAlign = "center"; g.fillText("EXIT " + dir, w / 2, 56); });
  [[-14 + 0.18, 2.6, -4, PI / 2, "➜"], [14 - 0.18, 2.6, 4, -PI / 2, "➜"], [-4, 2.6, -14 + 0.18, 0, "➜"], [4, 2.6, 14 - 0.18, PI, "➜"], [-6.0, 2.9, 4.8, -PI / 2, "⬅"], [6.0, 2.9, -4.8, PI / 2, "⬅"]].forEach(([x, y, z, r, d]) => {
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.4), new THREE.MeshBasicMaterial({ map: exitTex(d), toneMapped: false })); sg.position.copy(K(x + (Math.abs(x) === 6.0 ? Math.sign(x) * 0.37 : 0), y, z)); sg.rotation.y = r; G.add(sg); });
  // big P3 on the walls
  const p3 = canvasTex(256, 256, (g, w) => { g.fillStyle = "#f2c81a"; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 6, 0, PI * 2); g.fill(); g.fillStyle = "#141414"; g.font = "900 130px Inter"; g.textAlign = "center"; g.fillText("P3", w / 2, w / 2 + 46); });
  for (const [x, z, r] of [[0, -13.83, 0], [-13.83, 0, PI / 2], [13.83, 0, -PI / 2]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), new THREE.MeshBasicMaterial({ map: p3 })); m.position.copy(K(x, 2.1, z)); m.rotation.y = r; G.add(m); }
  // up-ramp (back left corner)
  const ramp = mesh(new THREE.BoxGeometry(3.6, 0.2, 8), conc); ramp.position.copy(K(-11.6, 1.2, -9.5)); ramp.rotation.x = 0.3; G.add(ramp);
  // exit lane: barrier + booth
  bx(0.3, 0.9, 0.3, 7.6, 0.45, 13.0, mat("#f2c81a")); const arm = new THREE.Group(); arm.position.copy(K(7.6, 0.95, 13.0)); G.add(arm);
  { const a = mesh(new THREE.BoxGeometry(3.4, 0.12, 0.08), mat("#ffffff", { map: canvasTex(256, 16, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#e01a1a"; g.fillRect(i * 32, 0, 32, h); } }), roughness: 0.4 })); a.position.x = 1.7; arm.add(a); }
  const setBarrier = (k) => { arm.rotation.z = (PI / 2 - 0.05) * k; };
  const booth = new THREE.Group(); booth.position.copy(K(6.4, 0, 11.4)); G.add(booth);
  { const wm = mat("#e8e0d0", { roughness: 0.6 }); const add = (w, h, d, x, y, z, m) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, true); b.position.set(x, y, z); booth.add(b); return b; };
    add(1.8, 1.1, 1.8, 0, 0.55, 0, wm); add(1.8, 0.6, 1.8, 0, 2.7, 0, wm); add(0.1, 1.1, 1.8, -0.85, 1.65, 0, wm); add(1.8, 1.1, 0.1, 0, 1.65, -0.85, wm); add(1.8, 1.1, 0.1, 0, 1.65, 0.85, wm);
    add(2.0, 0.08, 2.0, 0, 3.04, 0, mat("#e01a1a")); add(0.5, 0.06, 1.2, 0.95, 1.12, 0, mat("#5a5a60"));
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: canvasTex(320, 80, (g, w, h) => { g.fillStyle = "#e01a1a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 46px Inter"; g.textAlign = "center"; g.fillText("PAY HERE", w / 2, 58); }), toneMapped: false })); sg.position.set(0.91, 2.7, 0); sg.rotation.y = PI / 2; booth.add(sg); }
  const boothWin = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshPhysicalMaterial({ color: "#cfe8ff", roughness: 0.05, transparent: true, opacity: 0.28, side: THREE.DoubleSide })); boothWin.rotation.y = PI / 2; booth.add(boothWin);
  const setWindow = (k) => boothWin.position.set(0.9, 1.65, -0.55 * k + 0.05);
  const boothL = new THREE.PointLight("#fff0c8", 6, 4, 1.4); boothL.position.set(0, 2.2, 0); booth.add(boothL);
  const tm = mesh(new THREE.BoxGeometry(0.5, 1.3, 0.4), mat("#2a4a9a", { roughness: 0.4 }), true); tm.position.copy(K(5.1, 0.65, 11.4)); G.add(tm);
  setBarrier(0); setWindow(0); setLights(0);
  // the driving loop (counter-clockwise): round the central block, past the exit, round again, then up to the barrier. u 0..1
  const WP = [[-9, -3], [-9, -9], [9, -9], [9, 9], [-9, 9], [-9, -9], [9, -9], [9, 10.4]].map(([x, z]) => V(x, 0, z));
  const segs = []; let tot = 0; for (let i = 1; i < WP.length; i++) { const l = WP[i].distanceTo(WP[i - 1]); segs.push(l); tot += l; }
  const lane = (u) => { let d = Math.max(0, Math.min(1, u)) * tot; for (let i = 0; i < segs.length; i++) { if (d <= segs[i] || i === segs.length - 1) { const k = Math.min(1, d / segs[i]); return K(0, 0, 0).add(WP[i].clone().lerp(WP[i + 1], k)); } d -= segs[i]; } };
  return { group: G, K, cars, pillars, tubes, lights, setLights, arm, setBarrier, booth, boothWin, setWindow, boothL, lane, laneLen: tot };
}

/* ---------- EP100 environment upgrade: makeCityHall — the Fruit City Hall rotunda for the finale (round hall radius 9, floor y 0, walls 7 m,
   dome above). Polished marble floor with a radial star inlay; a ring of 12 columns (radius 6.6) with gold capitals; a coffered dome with an
   oculus that drops a light shaft (oculusL); a crystal chandelier; a red carpet from the doors (z +9) to the centre; the GOLDEN 100 trophy on a
   marble pedestal at the centre (trophy group, liftable; trophyL spot); a podium with a mic at (-3.4, -2.6) facing the centre; a balcony
   ring at y 3.4 packed with an instanced cheering AUDIENCE (update(t, cheer 0..1): bobbing, jumping, colour fruit heads); a banner on the
   back wall that unrolls (setBanner(k)) "CONGRATULATIONS HEIST CLUB · 100"; two confetti cannons at (+-4.2, -5.2) (fireConfetti(t0) then
   update(t) flies 360 pieces with drag and flutter); house lights (setHouse(k) 0 dark / 1 full). ---------- */
function makeCityHall(o = {}) {
  const HX = o.x ?? -200000, K = (x, y, z) => V(HX + x, y, z), G = new THREE.Group(); scene.add(G);
  const marble = canvasTex(1024, 1024, (g, w) => { g.fillStyle = "#e8e2d8"; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(120,110,100,0.25)"; g.lineWidth = 2;
    for (let i = 0; i < 40; i++) { g.beginPath(); let x = w * hash(i * 3.1), y = w * hash(i * 5.7); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (hash(i * 9 + k) - 0.5) * 140; y += (hash(i * 11 + k) - 0.3) * 120; g.lineTo(x, y); } g.stroke(); }
    const c = w / 2; for (let r = 1; r <= 3; r++) { g.strokeStyle = "#b8963a"; g.lineWidth = 8; g.beginPath(); g.arc(c, c, r * 150, 0, PI * 2); g.stroke(); }
    g.fillStyle = "rgba(60,40,90,0.55)"; for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2, b = a + PI / 16; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * 440, c + Math.sin(a) * 440); g.lineTo(c + Math.cos(b) * 160, c + Math.sin(b) * 160); g.fill(); } });
  const floor = mesh(new THREE.CircleGeometry(9.2, 64), mat("#ffffff", { map: marble, roughness: 0.12, metalness: 0.05 })); floor.rotation.x = -PI / 2; floor.position.copy(K(0, 0, 0)); floor.receiveShadow = true; G.add(floor);
  const wallM = mat("#d8cfbf", { roughness: 0.7, side: THREE.BackSide }); const wall = mesh(new THREE.CylinderGeometry(9.2, 9.2, 7, 48, 1, true), wallM); wall.position.copy(K(0, 3.5, 0)); G.add(wall);
  const coffer = canvasTex(512, 256, (g, w, h) => { g.fillStyle = "#cfc4ae"; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { g.fillStyle = "#b8ab90"; g.fillRect(i * 64 + 8, j * 64 + 8, 48, 48); g.fillStyle = "#e6dcc6"; g.fillRect(i * 64 + 14, j * 64 + 14, 36, 36); } });
  coffer.wrapS = THREE.RepeatWrapping; coffer.repeat.set(4, 1);
  const dome = mesh(new THREE.SphereGeometry(9.2, 48, 16, 0, PI * 2, 0.12, PI / 2 - 0.12), mat("#ffffff", { map: coffer, roughness: 0.8, side: THREE.BackSide })); dome.position.copy(K(0, 7, 0)); G.add(dome);
  const ocu = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), new THREE.MeshBasicMaterial({ color: "#cfe6ff", toneMapped: false })); ocu.rotation.x = PI / 2; ocu.position.copy(K(0, 7 + 9.1, 0)); G.add(ocu);
  const oculusL = new THREE.SpotLight("#fff4dc", 60, 30, 0.22, 0.6, 1.2); oculusL.position.copy(K(0, 15, 0)); oculusL.target.position.copy(K(0, 0, 0)); G.add(oculusL, oculusL.target);
  // columns
  const colM = mat("#efe8dc", { roughness: 0.35 }), gold = mat("#e8b83a", { metalness: 0.95, roughness: 0.22 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2 + PI / 12; const x = Math.sin(a) * 6.6, z = Math.cos(a) * 6.6;
    const c = mesh(new THREE.CylinderGeometry(0.34, 0.38, 6.4, 20), colM, true); c.position.copy(K(x, 3.2, z)); G.add(c);
    const cap = mesh(new THREE.BoxGeometry(0.95, 0.3, 0.95), gold); cap.position.copy(K(x, 6.45, z)); G.add(cap); const bs = mesh(new THREE.BoxGeometry(0.95, 0.25, 0.95), colM); bs.position.copy(K(x, 0.12, z)); G.add(bs); }
  const ring = mesh(new THREE.TorusGeometry(6.6, 0.25, 8, 64), gold); ring.rotation.x = PI / 2; ring.position.copy(K(0, 6.7, 0)); G.add(ring);
  // balcony + audience
  const bal = mesh(new THREE.RingGeometry(7.6, 9.2, 48), mat("#b8ab90", { roughness: 0.7, side: THREE.DoubleSide })); bal.rotation.x = -PI / 2; bal.position.copy(K(0, 3.4, 0)); G.add(bal);
  const rail = mesh(new THREE.TorusGeometry(7.65, 0.06, 6, 64), gold); rail.rotation.x = PI / 2; rail.position.copy(K(0, 4.35, 0)); G.add(rail);
  const front = mesh(new THREE.CylinderGeometry(7.62, 7.62, 0.9, 48, 1, true), mat("#8a2030", { roughness: 0.6, side: THREE.DoubleSide })); front.position.copy(K(0, 3.85, 0)); G.add(front);
  const NA = 64, aud = []; const bodyI = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.22, 0.4, 4, 8), mat("#ffffff", { roughness: 0.6 }), NA), headI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 12, 10), mat("#ffffff", { roughness: 0.5 }), NA);
  const fc = ["#ff4a5a", "#ffd23a", "#ff9a2a", "#7aff6a", "#9a5aff", "#ff7ab0", "#5ab8ff", "#f2f2f2"];
  for (let i = 0; i < NA; i++) { const a = (i / NA) * PI * 2 + 0.05 * hash(i); if (Math.abs(Math.sin(a)) < 0.2 && Math.cos(a) > 0) { aud.push(null); continue; }   // a gap above the doors
    const r = 8.1 + 0.6 * hash(i * 3); aud.push({ a, r, ph: hash(i * 7) * 6, sp: 6 + 4 * hash(i * 5) }); headI.setColorAt(i, new THREE.Color(fc[i % fc.length])); bodyI.setColorAt(i, new THREE.Color(fc[(i * 3 + 2) % fc.length]).multiplyScalar(0.5)); }
  G.add(bodyI, headI);
  // carpet, pedestal, trophy
  const carpet = mesh(new THREE.BoxGeometry(2.0, 0.02, 9.2), mat("#a01a2a", { roughness: 0.85 })); carpet.position.copy(K(0, 0.01, 4.6)); carpet.receiveShadow = true; G.add(carpet);
  const ped = mesh(new THREE.CylinderGeometry(0.7, 0.85, 1.1, 32), mat("#f4eee4", { roughness: 0.2 }), true); ped.position.copy(K(0, 0.55, 0)); G.add(ped);
  const pedT = mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.08, 32), gold); pedT.position.copy(K(0, 1.14, 0)); G.add(pedT);
  const trophy = new THREE.Group(); trophy.position.copy(K(0, 1.18, 0)); G.add(trophy);
  { const base = mesh(new THREE.BoxGeometry(1.3, 0.16, 0.5), gold, true); base.position.y = 0.08; trophy.add(base);
    const one = mesh(new THREE.BoxGeometry(0.16, 0.9, 0.18), gold, true); one.position.set(-0.45, 0.62, 0); trophy.add(one); const flag = mesh(new THREE.BoxGeometry(0.18, 0.12, 0.18), gold); flag.position.set(-0.53, 0.98, 0); flag.rotation.z = 0.6; trophy.add(flag);
    for (const x of [0.0, 0.4]) { const z0 = mesh(new THREE.TorusGeometry(0.17, 0.07, 12, 28), gold, true); z0.scale.y = 1.55; z0.position.set(x, 0.62, 0); trophy.add(z0); }
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), new THREE.MeshBasicMaterial({ color: "#fff2b0", toneMapped: false })); st.position.set(0.0, 1.25, 0); trophy.add(st); trophy.userData.star = st; }
  const trophyL = new THREE.SpotLight("#fff0c8", 40, 12, 0.3, 0.5, 1.2); trophyL.position.copy(K(0, 6.5, 2.5)); trophyL.target = trophy; G.add(trophyL);
  // podium
  const podium = new THREE.Group(); podium.position.copy(K(-3.4, 0, -2.6)); podium.rotation.y = Math.atan2(3.4, 2.6); G.add(podium);
  { const w = mat("#5a2a1a", { roughness: 0.5 }); const b = mesh(new THREE.BoxGeometry(0.9, 1.15, 0.55), w, true); b.position.set(0, 0.575, 0); podium.add(b); const t = mesh(new THREE.BoxGeometry(1.0, 0.06, 0.65), w); t.position.set(0, 1.18, 0.02); t.rotation.x = 0.2; podium.add(t);
    const seal = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = "#e8b83a"; g.beginPath(); g.arc(64, 64, 62, 0, PI * 2); g.fill(); g.fillStyle = "#5a2a1a"; g.font = "900 36px Inter"; g.textAlign = "center"; g.fillText("FC", 64, 78); }) })); seal.position.set(0, 0.7, 0.28); podium.add(seal);
    const ms = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 6), mat("#222")); ms.position.set(0, 1.4, 0.15); ms.rotation.x = 0.4; podium.add(ms); const mh = mesh(new THREE.SphereGeometry(0.045, 10, 8), mat("#333")); mh.position.set(0, 1.6, 0.25); podium.add(mh); }
  // banner on the back wall (unrolls downwards)
  const banT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = "#8a1a2a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e8b83a"; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = "#ffe08a"; g.textAlign = "center";
    g.font = "900 70px Inter"; g.fillText("CONGRATULATIONS", w / 2, 130); g.font = "900 96px Inter"; g.fillText("HEIST CLUB", w / 2, 250); g.font = "900 170px Inter"; g.fillStyle = "#ffffff"; g.fillText("100", w / 2, 440); });
  const banner = new THREE.Group(); banner.position.copy(K(0, 6.4, -8.6)); G.add(banner);
  const banM = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.2), new THREE.MeshStandardMaterial({ map: banT, roughness: 0.8, side: THREE.DoubleSide })); banM.geometry.translate(0, -1.1, 0); banner.add(banM);
  const rod = mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.7, 10), gold); rod.rotation.z = PI / 2; banner.add(rod);
  const setBanner = (k) => { banM.scale.y = Math.max(0.001, k); banT.offset.y = 0; };
  // confetti cannons
  const cannons = [-4.2, 4.2].map((x) => { const c = new THREE.Group(); c.position.copy(K(x, 0, -5.2)); G.add(c); const b = mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.9, 16), mat("#2a2a34", { metalness: 0.6, roughness: 0.3 })); b.position.y = 0.5; b.rotation.x = -0.3; c.add(b); const r = mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 20), gold); r.position.set(0, 0.92, 0.13); r.rotation.x = PI / 2 - 0.3; c.add(r); return c; });
  const NC = 360, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.11), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5, metalness: 0.3 }), NC); G.add(conf);
  const cc = ["#ff4a5a", "#ffd23a", "#5ab8ff", "#7aff6a", "#ff7ab0", "#ffffff", "#e8b83a"]; for (let i = 0; i < NC; i++) conf.setColorAt(i, new THREE.Color(cc[i % cc.length]));
  let fireT = 1e9; const fireConfetti = (t0) => { fireT = t0; };
  // lights
  const houseL = [0, 1, 2, 3].map((i) => { const L = new THREE.PointLight("#ffe8c8", 18, 18, 1.4); const a = (i / 4) * PI * 2 + PI / 4; L.position.copy(K(Math.sin(a) * 5, 5.2, Math.cos(a) * 5)); G.add(L); return L; });
  const chand = new THREE.Group(); chand.position.copy(K(0, 5.6, 0)); G.add(chand);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), new THREE.MeshBasicMaterial({ color: "#fff6dc", toneMapped: false })); cr.position.set(Math.sin(a) * 0.9, -0.2 - 0.12 * (i % 3), Math.cos(a) * 0.9); chand.add(cr); }
  { const r = mesh(new THREE.TorusGeometry(0.9, 0.03, 6, 40), gold); r.rotation.x = PI / 2; chand.add(r); const ch = mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.4, 4), gold); ch.position.y = 0.7; chand.add(ch); }
  const setHouse = (k) => { houseL.forEach((L) => (L.intensity = 2 + 16 * k)); oculusL.intensity = 30 + 30 * (1 - k); };
  const dm = new THREE.Object3D();
  const update = (t, cheer = 0) => {
    aud.forEach((p, i) => { if (!p) { dm.position.set(0, -50, 0); dm.scale.setScalar(0.001); dm.updateMatrix(); bodyI.setMatrixAt(i, dm.matrix); headI.setMatrixAt(i, dm.matrix); return; }
      const jump = cheer * Math.max(0, Math.sin(t * p.sp + p.ph)) * 0.35 + 0.03 * Math.sin(t * 1.5 + p.ph); const x = Math.sin(p.a) * p.r, z = Math.cos(p.a) * p.r;
      dm.position.copy(K(x, 3.4 + 0.42 + jump, z)); dm.rotation.set(0, 0, 0); dm.scale.setScalar(1); dm.updateMatrix(); bodyI.setMatrixAt(i, dm.matrix);
      dm.position.y += 0.52; dm.updateMatrix(); headI.setMatrixAt(i, dm.matrix); });
    bodyI.instanceMatrix.needsUpdate = headI.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NC; i++) { const dt = t - fireT - (i % 12) * 0.012; if (dt < 0) { dm.position.set(0, -50, 0); dm.updateMatrix(); conf.setMatrixAt(i, dm.matrix); continue; }
      const side = i % 2 ? 1 : -1, sx = side * 4.2, h1 = hash(i * 1.7), h2 = hash(i * 3.3), h3 = hash(i * 5.9);
      const v0 = V(-side * (1.0 + 2.2 * h1), 7 + 4 * h2, 2.2 + 3.5 * h3), drag = 1.6, e = (1 - Math.exp(-drag * dt)) / drag, term = 0.9;
      let y = 0.9 + v0.y * e - term * (dt - e) - 3.2 * e * e; y = Math.max(0.02, y);
      const x = sx + v0.x * e + 0.25 * Math.sin(dt * (3 + 4 * h1) + i), z = -5.2 + v0.z * e + 0.25 * Math.cos(dt * (2 + 3 * h2) + i);
      dm.position.copy(K(x, y, z)); dm.rotation.set(dt * (5 + 6 * h1), dt * (4 + 5 * h2), y > 0.03 ? dt * 3 : PI / 2); dm.rotation.x = y > 0.03 ? dm.rotation.x : -PI / 2; dm.scale.setScalar(1); dm.updateMatrix(); conf.setMatrixAt(i, dm.matrix); }
    conf.instanceMatrix.needsUpdate = true; trophy.userData.star.rotation.y = t * 2; chand.rotation.y = t * 0.1; };
  setBanner(0); setHouse(1); update(0, 0);
  return { group: G, K, trophy, trophyL, podium, banner, setBanner, cannons, fireConfetti, setHouse, oculusL, update };
}

/* ---------- EP103 environment upgrade: COURTROOM. makeCourtroom({x}) -> {group, K, gavel, setGavel(k), judgeP, witnessP, juryP[12], defP[3], proP,
   gate, setGate(k), benchL, shafts, setHouse(k), update(t)}. Room x -8..8, z -8..9, 6 m high; the judge looks down +z.
   Dark walnut wall panels with brass trim; coffered ceiling; three tall windows on the right wall (x +8) with blinds and light shafts
   (additive cones + drifting dust motes); the raised JUDGE'S BENCH (platform 0.6 m, desk top y 1.9 at z -4.7) with the court seal
   (scales + "FRUIT CITY COURT"), a high-back chair, flags and a wall clock that runs (update(t)); the GAVEL on its block (setGavel(k):
   0 raised .. 1 strike); a WITNESS STAND at (2.9, -4.4) on a 0.3 m step with a mic; a two-tier JURY BOX on the left (12 seats, juryP[i] =
   {p, ry} facing +x, back row 0.45 m up); defence + prosecution tables with nameplates (defP = three standing spots behind the defence
   table facing the judge); the bar rail with a swinging gate (setGate(k)); gallery benches; brass pendant lamps; benchL spot on the judge. ---------- */
function makeCourtroom(o = {}) {
  const CX = o.x ?? -240000, K = (x, y, z) => V(CX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.copy(K(x, y, z)); b.receiveShadow = true; G.add(b); return b; };
  const walnut = mat("#4a2a18", { roughness: 0.55 }), walnutD = mat("#2e190e", { roughness: 0.6 }), brass = mat("#d8a840", { metalness: 0.9, roughness: 0.3 }), leather = mat("#5a1a1a", { roughness: 0.45 }), cream = mat("#e8dcc4", { roughness: 0.8 });
  const parquet = canvasTex(512, 512, (g, w) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { const c = 70 + 30 * hash(i * 13 + j * 7); g.fillStyle = `rgb(${c + 60},${c + 20},${c - 20})`; g.fillRect(j * 128 + (i % 2) * 64, i * 32, 128, 31); } });
  parquet.wrapS = parquet.wrapT = THREE.RepeatWrapping; parquet.repeat.set(5, 6);
  const fl = mesh(new THREE.PlaneGeometry(16, 17), mat("#ffffff", { map: parquet, roughness: 0.35 })); fl.rotation.x = -PI / 2; fl.position.copy(K(0, 0, 0.5)); fl.receiveShadow = true; G.add(fl);
  const panel = canvasTex(512, 256, (g, w, h) => { g.fillStyle = "#4a2a18"; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = "#3a2012"; g.fillRect(i * 128 + 10, 20, 108, h - 40); g.fillStyle = "#56321c"; g.fillRect(i * 128 + 18, 28, 92, h - 56); } });
  panel.wrapS = THREE.RepeatWrapping; panel.repeat.set(4, 1);
  const wallUp = mat("#d9ccb2", { roughness: 0.85 });
  for (const [w, x, z, ry] of [[16, 0, -8, 0], [16, 0, 9, PI], [17, -8, 0.5, PI / 2], [17, 8, 0.5, -PI / 2]]) {
    const lo = mesh(new THREE.PlaneGeometry(w, 2.6), mat("#ffffff", { map: panel, roughness: 0.5 })); lo.position.copy(K(x, 1.3, z)); lo.rotation.y = ry; G.add(lo);
    const up = mesh(new THREE.PlaneGeometry(w, 3.4), wallUp); up.position.copy(K(x, 4.3, z)); up.rotation.y = ry; G.add(up);
    const tr = mesh(new THREE.BoxGeometry(w, 0.1, 0.08), brass); tr.position.copy(K(x, 2.62, z)); tr.rotation.y = ry; G.add(tr); }
  const coff = canvasTex(512, 512, (g, w) => { g.fillStyle = "#cbbd9e"; g.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = "#a8987a"; g.fillRect(i * 128 + 10, j * 128 + 10, 108, 108); g.fillStyle = "#e2d6bc"; g.fillRect(i * 128 + 22, j * 128 + 22, 84, 84); } });
  coff.wrapS = coff.wrapT = THREE.RepeatWrapping; coff.repeat.set(4, 4);
  const ceil = mesh(new THREE.PlaneGeometry(16, 17), mat("#ffffff", { map: coff, roughness: 0.9 })); ceil.rotation.x = PI / 2; ceil.position.copy(K(0, 6, 0.5)); G.add(ceil);
  // windows (right wall) + blinds + light shafts + dust
  const winM = new THREE.MeshBasicMaterial({ color: "#fff2d0", toneMapped: false }), shafts = [];
  const shaftM = new THREE.MeshBasicMaterial({ color: "#ffe2a0", transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (const z of [-4, 0.5, 5]) { const w_ = mesh(new THREE.PlaneGeometry(1.6, 3.0), winM); w_.position.copy(K(7.97, 3.6, z)); w_.rotation.y = -PI / 2; G.add(w_);
    for (let i = 0; i < 9; i++) bx(0.03, 0.06, 1.62, 7.93, 2.2 + i * 0.33, z, cream);
    bx(0.12, 3.2, 0.12, 7.95, 3.6, z - 0.85, walnutD); bx(0.12, 3.2, 0.12, 7.95, 3.6, z + 0.85, walnutD);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 2.4, 9, 4, 1, true), shaftM); sh.position.copy(K(4.2, 2.4, z)); sh.rotation.set(0, PI / 4, 1.05); G.add(sh); shafts.push(sh); }
  const ND = 220, dpos = new Float32Array(ND * 3), dust = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: "#fff0c8", size: 0.03, transparent: true, opacity: 0.7, depthWrite: false }));
  dust.geometry.setAttribute("position", new THREE.BufferAttribute(dpos, 3)); dust.position.copy(K(0, 0, 0)); G.add(dust);
  const dustD = Array.from({ length: ND }, (_, i) => [1.5 + 6 * hash(i * 3.3), 0.5 + 5 * hash(i * 5.1), -6 + 13 * hash(i * 7.7), hash(i * 9.9) * 6]);
  // judge's bench
  bx(7.0, 0.6, 3.2, 0, 0.3, -6.2, walnutD, true);
  const desk = bx(5.0, 1.9, 0.9, 0, 0.95, -4.95, walnut, true); bx(5.3, 0.1, 1.1, 0, 1.95, -4.95, walnutD);
  for (const x of [-2.2, -1.1, 1.1, 2.2]) bx(0.12, 1.6, 0.06, x, 0.95, -4.48, brass);
  const sealT = canvasTex(512, 512, (g, w) => { const c = w / 2; g.fillStyle = "#d8a840"; g.beginPath(); g.arc(c, c, 250, 0, PI * 2); g.fill(); g.fillStyle = "#3a1c0e"; g.beginPath(); g.arc(c, c, 228, 0, PI * 2); g.fill();
    g.strokeStyle = "#e8bc50"; g.fillStyle = "#e8bc50"; g.lineWidth = 12; g.beginPath(); g.moveTo(c, 120); g.lineTo(c, 360); g.moveTo(c - 130, 170); g.lineTo(c + 130, 170); g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(c + s * 130, 170); g.lineTo(c + s * 175, 270); g.lineTo(c + s * 85, 270); g.closePath(); g.lineWidth = 6; g.stroke(); g.beginPath(); g.arc(c + s * 130, 270, 46, 0, PI); g.fill(); }
    g.fillRect(c - 70, 355, 140, 20); g.font = "900 40px Inter"; g.textAlign = "center"; g.fillText("FRUIT CITY", c, 430); g.font = "900 30px Inter"; g.fillText("COURT", c, 466); });
  const seal = new THREE.Mesh(new THREE.CircleGeometry(0.62, 48), mat("#ffffff", { map: sealT, roughness: 0.4, metalness: 0.3 })); seal.position.copy(K(0, 1.05, -4.49)); G.add(seal);
  const seal2 = seal.clone(); seal2.scale.setScalar(1.9); seal2.position.copy(K(0, 4.4, -7.97)); G.add(seal2);
  // judge chair
  bx(1.1, 0.12, 1.0, 0, 1.15, -6.6, leather); bx(1.1, 2.4, 0.18, 0, 2.2, -7.1, leather, true); bx(1.2, 0.12, 0.25, 0, 3.4, -7.1, walnutD);
  for (const s of [-1, 1]) bx(0.12, 0.5, 0.9, s * 0.55, 1.4, -6.6, walnutD);
  const judgeP = K(0, 0.6, -6.3);
  // flags
  for (const [s, col] of [[-1, "#c8202a"], [1, "#2a4ab8"]]) { const p = mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.4, 8), brass); p.position.copy(K(s * 3.2, 2.3, -7.4)); G.add(p);
    const f = mesh(new THREE.PlaneGeometry(0.9, 1.3, 6, 4), mat(col, { roughness: 0.8, side: THREE.DoubleSide })); f.position.copy(K(s * 3.2 + s * 0.46, 3.3, -7.4)); G.add(f);
    const tp = mesh(new THREE.SphereGeometry(0.07, 10, 8), brass); tp.position.copy(K(s * 3.2, 4.05, -7.4)); G.add(tp); }
  // clock
  const clk = new THREE.Group(); clk.position.copy(K(-3.6, 4.6, -7.95)); G.add(clk);
  { const f = mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 32), cream); f.rotation.x = PI / 2; clk.add(f); const r = mesh(new THREE.TorusGeometry(0.46, 0.04, 8, 32), brass); clk.add(r);
    for (let i = 0; i < 12; i++) { const m = mesh(new THREE.BoxGeometry(0.03, 0.08, 0.02), walnutD); const a = (i / 12) * PI * 2; m.position.set(Math.sin(a) * 0.36, Math.cos(a) * 0.36, 0.04); m.rotation.z = -a; clk.add(m); } }
  const hHand = new THREE.Group(), mHand = new THREE.Group(); clk.add(hHand, mHand); hHand.position.z = mHand.position.z = 0.05;
  { const a = mesh(new THREE.BoxGeometry(0.04, 0.22, 0.02), walnutD); a.position.y = 0.1; hHand.add(a); const b = mesh(new THREE.BoxGeometry(0.025, 0.32, 0.02), walnutD); b.position.y = 0.15; mHand.add(b); }
  // gavel on its block (on the desk, judge's right)
  const block = bx(0.36, 0.06, 0.36, 0.9, 2.03, -5.05, walnutD);
  const gavel = new THREE.Group(); gavel.position.copy(K(1.25, 2.06, -5.05)); G.add(gavel);
  { const hd = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.3, 16), walnut, true); hd.rotation.x = PI / 2; hd.position.set(-0.4, 0.06, 0); gavel.add(hd);
    for (const s of [-1, 1]) { const b = mesh(new THREE.TorusGeometry(0.08, 0.012, 6, 16), brass); b.position.set(-0.4, 0.06, s * 0.1); gavel.add(b); }
    const hl = mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.45, 10), walnut); hl.rotation.z = PI / 2; hl.position.set(-0.18, 0.06, 0); gavel.add(hl); }
  const setGavel = (k) => { gavel.rotation.z = -1.1 * (1 - k); };
  setGavel(1);
  // witness stand
  bx(1.6, 0.3, 1.6, 2.9, 0.15, -4.4, walnutD, true); bx(1.6, 1.15, 0.1, 2.9, 0.88, -3.65, walnut, true); bx(0.1, 1.15, 1.5, 3.65, 0.88, -4.4, walnut); bx(1.7, 0.08, 0.2, 2.9, 1.48, -3.65, walnutD);
  { const st = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 6), mat("#222")); st.position.copy(K(2.7, 1.7, -3.7)); G.add(st); const m = mesh(new THREE.SphereGeometry(0.05, 10, 8), mat("#333", { roughness: 0.3 })); m.position.copy(K(2.7, 1.92, -3.75)); G.add(m); }
  const witnessP = K(2.9, 0.3, -4.5);
  // jury box (left), two tiers, 12 seats facing +x
  bx(2.6, 0.45, 5.6, -5.9, 0.225, -1.0, walnutD, true); bx(0.1, 1.1, 5.6, -3.55, 0.55, -1.0, walnut, true); bx(0.2, 0.08, 5.7, -3.55, 1.12, -1.0, walnutD);
  bx(2.6, 1.0, 0.1, -4.85, 0.5, -3.85, walnut); bx(2.6, 1.0, 0.1, -4.85, 0.5, 1.85, walnut);
  const juryP = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = r ? -5.9 : -4.4, y = r ? 0.45 : 0, z = -3.25 + i * 0.9 + r * 0.45 * 0;
    bx(0.6, 0.1, 0.6, x, y + 0.5, z, leather); bx(0.1, 0.7, 0.6, x - 0.32, y + 0.85, z, leather); juryP.push({ p: K(x, y, z), ry: PI / 2 }); }
  // tables + chairs + nameplates
  const defP = [];
  const plate = (txt) => canvasTex(256, 64, (g, w, h) => { g.fillStyle = "#d8a840"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a160a"; g.font = "900 30px Inter"; g.textAlign = "center"; g.fillText(txt, w / 2, 43); });
  for (const [s, txt] of [[-1, "DEFENSE"], [1, "PROSECUTION"]]) { const x = s * 2.1;
    bx(2.6, 0.08, 1.1, x, 0.92, 0.5, walnut, true); for (const dx of [-1.2, 1.2]) for (const dz of [-0.45, 0.45]) bx(0.08, 0.9, 0.08, x + dx, 0.45, 0.5 + dz, walnutD);
    bx(2.5, 0.6, 0.05, x, 0.6, 0.02, walnutD);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.18), new THREE.MeshBasicMaterial({ map: plate(txt) })); pl.position.copy(K(x, 1.06, 0.12)); pl.rotation.x = -0.5; pl.rotation.y = PI; G.add(pl);
    const pf = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.18), new THREE.MeshBasicMaterial({ map: plate(txt) })); pf.position.copy(K(x, 0.75, -0.005)); pf.rotation.y = PI; G.add(pf);
    if (s < 0) for (const dx of [-0.85, 0, 0.85]) defP.push(K(x + dx, 0, 1.45)); }
  const proP = K(2.1, 0, 1.45);
  // bar rail + gate
  for (const s of [-1, 1]) { bx(6.2, 0.08, 0.1, s * 3.9, 1.0, 2.9, brass); for (let i = 0; i < 13; i++) bx(0.05, 1.0, 0.05, s * (0.8 + i * 0.5), 0.5, 2.9, walnut); }
  const gate = new THREE.Group(); gate.position.copy(K(-0.8, 0, 2.9)); G.add(gate);
  { const gb = mesh(new THREE.BoxGeometry(1.6, 0.08, 0.08), brass); gb.position.set(0.8, 0.9, 0); gate.add(gb); for (let i = 0; i < 4; i++) { const p = mesh(new THREE.BoxGeometry(0.05, 0.85, 0.05), walnut); p.position.set(0.2 + i * 0.4, 0.45, 0); gate.add(p); } }
  const setGate = (k) => { gate.rotation.y = -1.4 * k; };
  // gallery benches
  for (const z of [4.3, 5.6, 6.9, 8.2]) for (const s of [-1, 1]) { bx(5.6, 0.1, 0.5, s * 3.9, 0.48, z, walnut, true); bx(5.6, 0.7, 0.08, s * 3.9, 0.85, z + 0.27, walnut); for (const dx of [-2.6, 0, 2.6]) bx(0.08, 0.48, 0.45, s * 3.9 + dx, 0.24, z, walnutD); }
  // lamps + lights
  const lampM = new THREE.MeshBasicMaterial({ color: "#fff0c8", toneMapped: false });
  for (const x of [-4, 0, 4]) for (const z of [-3, 3]) { const c = mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.4, 4), brass); c.position.copy(K(x, 5.3, z)); G.add(c);
    const sh = mesh(new THREE.ConeGeometry(0.35, 0.3, 20, 1, true), mat("#2a5a3a", { roughness: 0.4, side: THREE.DoubleSide })); sh.position.copy(K(x, 4.5, z)); G.add(sh); const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), lampM); b.position.copy(K(x, 4.4, z)); G.add(b); }
  const houseL = [K(-3, 4.2, -2), K(3, 4.2, -2), K(0, 4.2, 4)].map((p) => { const l = new THREE.PointLight("#ffe0b0", 14, 14, 1.4); l.position.copy(p); G.add(l); return l; });
  const winL = new THREE.SpotLight("#ffe2a8", 40, 22, 0.6, 0.5, 1.2); winL.position.copy(K(10, 6, 0.5)); winL.target.position.copy(K(-2, 0, 0.5)); G.add(winL, winL.target);
  const benchL = new THREE.SpotLight("#fff4e0", 30, 14, 0.42, 0.5, 1.2); benchL.position.copy(K(0, 5.6, -1.5)); benchL.target.position.copy(K(0, 2.0, -6.2)); G.add(benchL, benchL.target);
  const setHouse = (k) => { houseL.forEach((l) => (l.intensity = 14 * k)); winL.intensity = 40 * (0.3 + 0.7 * k); shafts.forEach((s) => (s.material.opacity = 0.07 * (0.3 + 0.7 * k))); };
  function update(t) {
    const m = 14.5 * 60 + 2 + t / 60; mHand.rotation.z = -((m % 60) / 60) * PI * 2; hHand.rotation.z = -(((m / 60) % 12) / 12) * PI * 2;
    for (let i = 0; i < ND; i++) { const d = dustD[i]; dpos[i * 3] = d[0] + 0.15 * Math.sin(t * 0.3 + d[3]); dpos[i * 3 + 1] = ((d[1] + t * 0.05 + d[3]) % 5) + 0.5; dpos[i * 3 + 2] = d[2] + 0.15 * Math.cos(t * 0.25 + d[3]); }
    dust.geometry.attributes.position.needsUpdate = true;
  }
  update(0);
  return { group: G, K, gavel, setGavel, judgeP, witnessP, juryP, defP, proP, gate, setGate, benchL, shafts, setHouse, update };
}

/* ---------- EP106 environment upgrade: PRISON CELL BLOCK. makePrison({x}) -> {group, K, cells[], setDoor(i,k), poster, setPoster(k), setHole(k),
   holeP, setSearch(k), lamps, update(t)}. Corridor x -2..2, z -12..12 (concrete, yellow line); 5 cells a side (cells[i] = {c: centre,
   side: -1 left / +1 right, z}; z -8.8..8.8 step 4.4), each 4.4 m wide, 4.4 deep (room for three big fruits), barred front at x +-2 with a sliding door (setDoor(i, 0..1)); an upper tier
   (catwalk at y 3.4 with a railing, more barred fronts); every lower cell has a bunk bed, a steel toilet + sink and a small high window.
   OUR cell is cells[2] (left, z 0): a "HANG IN THERE" poster on the divider wall at (x -4.0, z +2.1) that flips up on its top hinge (setPoster) over a dug
   tunnel mouth, and a floor hole by the bars (setHole 0..1, holeP) with rubble. Caged lamps flicker (update(t)); a SEARCHLIGHT beam sweeps
   through the high windows of the end wall (setSearch(k)); a guard desk with monitors at the far end (z -12.5) and "BLOCK C" on the wall. ---------- */
function makePrison(o = {}) {
  const PX = o.x ?? -280000, K = (x, y, z) => V(PX + x, y, z), G = new THREE.Group(); scene.add(G);
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.copy(K(x, y, z)); b.receiveShadow = true; G.add(b); return b; };
  const conc = canvasTex(512, 512, (g, w) => { g.fillStyle = "#7a7a76"; g.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { const v = 90 + 60 * hash(i * 1.7); g.fillStyle = `rgba(${v},${v},${v - 4},0.35)`; g.fillRect(w * hash(i * 3.1), w * hash(i * 5.3), 2 + 3 * hash(i), 2 + 3 * hash(i * 2)); }
    g.strokeStyle = "rgba(40,40,40,0.35)"; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } });
  conc.wrapS = conc.wrapT = THREE.RepeatWrapping; conc.repeat.set(3, 8);
  const floorM = mat("#ffffff", { map: conc, roughness: 0.75 }), wallM = mat("#b8b4a4", { roughness: 0.85 }), wallLo = mat("#6a7a6a", { roughness: 0.8 }), steel = mat("#6a7078", { metalness: 0.8, roughness: 0.35 }), dark = mat("#22252a", { roughness: 0.6 });
  const fl = mesh(new THREE.PlaneGeometry(12, 26), floorM); fl.rotation.x = -PI / 2; fl.position.copy(K(0, 0, 0)); fl.receiveShadow = true; G.add(fl);
  bx(0.12, 0.01, 24, 0, 0.006, 0, mat("#e8c020", { roughness: 0.6 }));
  // end walls + ceiling + high windows
  const endW = bx(12, 7.2, 0.3, 0, 3.6, -13, wallM); bx(12, 7.2, 0.3, 0, 3.6, 13, wallM);
  const ceil = mesh(new THREE.PlaneGeometry(12, 26), mat("#3a3c40", { roughness: 0.9 })); ceil.rotation.x = PI / 2; ceil.position.copy(K(0, 7.2, 0)); G.add(ceil);
  const nightM = new THREE.MeshBasicMaterial({ color: "#1c2a50", toneMapped: false });
  for (const x of [-3, 0, 3]) { const w_ = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), nightM); w_.position.copy(K(x, 6.1, -12.84)); G.add(w_); for (let i = 0; i < 5; i++) bx(0.05, 1.0, 0.05, x - 0.6 + i * 0.3, 6.1, -12.8, dark); }
  const signT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = "#b8b4a4"; g.fillRect(0, 0, w, h); g.fillStyle = "#1a1a1a"; g.font = "900 96px Inter"; g.textAlign = "center"; g.fillText("BLOCK C", w / 2, 100); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.75), new THREE.MeshBasicMaterial({ map: signT })); sign.position.copy(K(0, 4.6, -12.84)); G.add(sign);
  // guard desk with monitors
  bx(2.6, 1.0, 0.9, 0, 0.5, -11.6, dark, true); const monM = new THREE.MeshBasicMaterial({ color: "#5ab8ff", toneMapped: false });
  for (const x of [-0.7, 0, 0.7]) { bx(0.6, 0.42, 0.06, x, 1.3, -11.9, dark); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.34), monM); s.position.copy(K(x, 1.3, -11.86)); G.add(s); }
  // cells
  const cells = [], doors = [], barG = new THREE.CylinderGeometry(0.022, 0.022, 3.1, 6), bars = [];
  const cellW = 4.4, depth = 4.4, Z = [-8.8, -4.4, 0, 4.4, 8.8];
  for (const side of [-1, 1]) for (const z of Z) {
    const i = cells.length; cells.push({ c: K(side * (2 + depth / 2), 0, z), side, z });
    bx(depth, 3.2, 0.14, side * (2 + depth / 2), 1.6, z - cellW / 2, wallLo); // divider
    const back = bx(0.2, 3.2, cellW, side * (2 + depth + 0.1), 1.6, z, wallLo);
    const cf = mesh(new THREE.PlaneGeometry(depth, cellW), mat("#4a4a48", { roughness: 0.9 })); cf.rotation.x = PI / 2; cf.position.copy(K(side * (2 + depth / 2), 3.25, z)); G.add(cf);
    bx(0.12, 0.12, cellW, side * 2, 3.15, z, steel); bx(0.12, 0.1, cellW, side * 2, 0.05, z, steel);
    for (let b = 0; b < 27; b++) { const zz = z - cellW / 2 + 0.1 + b * 0.16; if (zz > z + 0.05 && zz < z + 1.25) continue; bars.push([side * 2, 1.6, zz]); }
    const door = new THREE.Group(); door.position.copy(K(side * 2 + side * 0.07, 0, z)); G.add(door);
    for (let b = 0; b < 7; b++) { const r = mesh(barG, steel); r.position.set(0, 1.6, 0.13 + b * 0.16); door.add(r); }
    for (const y of [0.4, 1.6, 2.9]) { const h_ = mesh(new THREE.BoxGeometry(0.05, 0.06, 1.15), steel); h_.position.set(0, y, 0.62); door.add(h_); }
    doors.push(door);
    // upper tier front
    for (let b = 0; b < 27; b++) bars.push([side * 2, 4.95, z - cellW / 2 + 0.1 + b * 0.16]);
    bx(0.12, 0.12, cellW, side * 2, 6.5, z, steel);
    // bunk + toilet + window
    const bunkX = side * (2 + depth - 0.5), bz = z - cellW / 2 + 0.55;
    for (const y of [0.55, 1.75]) { bx(0.9, 0.12, 2.0, bunkX, y, z - 0.6, steel, true); bx(0.82, 0.12, 1.9, bunkX, y + 0.11, z - 0.6, mat("#c8c0a8", { roughness: 0.95 })); }
    for (const dz of [-1.55, 0.35]) bx(0.06, 2.0, 0.06, bunkX + side * 0.4, 1.0, z + dz, steel);
    { const t_ = mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.42, 14), steel); t_.position.copy(K(side * (2 + depth - 0.4), 0.21, z + 1.6)); G.add(t_); bx(0.45, 0.35, 0.3, side * (2 + depth - 0.2), 0.95, z + 1.6, steel); }
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), nightM); wn.position.copy(K(side * (2 + depth - 0.01), 2.6, z)); wn.rotation.y = -side * PI / 2; G.add(wn);
  }
  const barI = new THREE.InstancedMesh(barG, steel, bars.length); const m4 = new THREE.Matrix4();
  bars.forEach(([x, y, z], i) => { m4.makeTranslation(PX + x, y, z); barI.setMatrixAt(i, m4); }); barI.castShadow = true; G.add(barI);
  // catwalks + railing
  for (const s of [-1, 1]) { bx(0.9, 0.12, 24, s * 1.55, 3.3, 0, steel, true); bx(0.05, 0.05, 24, s * 1.12, 4.3, 0, mat("#c8a020", { metalness: 0.6, roughness: 0.4 }));
    for (let i = 0; i < 25; i++) bx(0.04, 1.0, 0.04, s * 1.12, 3.8, -12 + i, steel); }
  const setDoor = (i, k) => { const d = doors[i]; d.position.z = cells[i].z + 0 + 1.2 * k; };
  // OUR cell: poster + tunnel + floor hole
  const our = cells[2];
  const tun = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24), new THREE.MeshBasicMaterial({ color: "#050403" })); tun.position.copy(K(-4.0, 1.0, 2.12)); tun.rotation.y = PI; G.add(tun);
  const posterT = canvasTex(256, 360, (g, w, h) => { g.fillStyle = "#f0e6c8"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a7ac8"; g.fillRect(10, 10, w - 20, h - 90); g.strokeStyle = "#5a3a1a"; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 40); g.lineTo(w - 40, 40); g.stroke();
    g.fillStyle = "#ffd84a"; g.beginPath(); g.ellipse(w / 2, 150, 30, 90, 0.3, 0, PI * 2); g.fill(); g.strokeStyle = "#5a3a1a"; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2 + 20, 70); g.lineTo(w / 2 + 25, 40); g.stroke();
    g.fillStyle = "#1a1a1a"; g.font = "900 34px Inter"; g.textAlign = "center"; g.fillText("HANG IN", w / 2, h - 48); g.fillText("THERE", w / 2, h - 12); });
  const poster = new THREE.Group(); poster.rotation.order = "YXZ"; poster.position.copy(K(-4.0, 1.95, 2.11)); poster.rotation.y = PI; G.add(poster);
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.33), mat("#ffffff", { map: posterT, roughness: 0.8, side: THREE.DoubleSide })); p.position.y = -0.66; poster.add(p); }
  const setPoster = (k) => { poster.rotation.x = -2.85 * k; };
  const holeP = K(-3.0, 0, 0.1);
  const hole = new THREE.Group(); hole.position.copy(holeP).add(V(0, 0.012, 0)); G.add(hole);
  { const h_ = new THREE.Mesh(new THREE.CircleGeometry(0.55, 28), new THREE.MeshBasicMaterial({ color: "#060504" })); h_.rotation.x = -PI / 2; hole.add(h_);
    const rM = mat("#6a6258", { roughness: 0.95 }); for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2 + hash(i) * 0.3; const r = mesh(new THREE.DodecahedronGeometry(0.06 + 0.06 * hash(i * 3)), rM, true); r.position.set(Math.cos(a) * (0.6 + 0.15 * hash(i * 7)), 0.04, Math.sin(a) * (0.6 + 0.15 * hash(i * 7))); hole.add(r); } }
  const setHole = (k) => { hole.visible = k > 0.01; hole.scale.setScalar(Math.max(0.01, k)); };
  setHole(0);
  // lamps
  const lampM = new THREE.MeshBasicMaterial({ color: "#fff2c8", toneMapped: false }), lamps = [];
  for (const z of [-9, -3, 3, 9]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), lampM); b.position.copy(K(0, 6.3, z)); G.add(b); const cg = mesh(new THREE.SphereGeometry(0.2, 8, 6), mat("#222", { wireframe: true })); cg.position.copy(b.position); G.add(cg);
    const l = new THREE.PointLight("#ffe8b8", 22, 16, 1.4); l.position.copy(K(0, 6.0, z)); G.add(l); lamps.push(l); }
  // searchlight
  const sbM = new THREE.MeshBasicMaterial({ color: "#dfe8ff", transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beamG = new THREE.Group(); beamG.position.copy(K(0, 6.2, -13.4)); G.add(beamG);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 1.6, 16, 20, 1, true), sbM); beam.position.y = -8; beamG.add(beam);
  const searchL = new THREE.SpotLight("#e8f0ff", 0, 30, 0.12, 0.4, 1.0); searchL.position.copy(K(0, 6.2, -13.4)); G.add(searchL, searchL.target);
  let sK = 1; const setSearch = (k) => { sK = k; };
  function update(t) {
    lamps.forEach((l, i) => { const f = i === 2 ? (noise1(t * 7 + 3) > 0.55 ? 0.25 : 1) : 1; l.intensity = 22 * f; });
    const a = 0.7 * Math.sin(t * 0.6); beamG.rotation.set(-1.25, 0, a); beamG.updateMatrixWorld(true);
    const tip = beamG.localToWorld(V(0, -16, 0)); searchL.target.position.copy(tip); searchL.target.updateMatrixWorld(); searchL.intensity = 80 * sK; sbM.opacity = 0.06 * sK;
  }
  update(0);
  return { group: G, K, cells, setDoor, poster, setPoster, setHole, holeP, setSearch, lamps, update };
}
/* EP109 environment: makeLighthouse({x}) — night coast with a striped lighthouse on a rock headland, rotating lamp + volumetric
   beam cones (setBeam(angle, on)), a spot that lights what the beam hits, animated low-poly sea, wooden pier with mooring posts,
   rowing boat (boat group: put riders in world space with boatSeat(i)), oars, mooring rope, keeper's hut, moon, stars, and a
   night→dawn sky ramp in update(t, {dawn}). Pier deck y=0 along z from 3 to -12 at x 0; sea surface y -0.9. */
function makeLighthouse(o = {}) {
  const LX = o.x ?? -320000, K = (x, y, z) => V(LX + x, y, z), G = new THREE.Group(); scene.add(G);
  const glow = (c, op = 1) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: op < 1, opacity: op });
  const bx = (w, h, d, x, y, z, m, sh = false) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, sh); b.position.copy(K(x, y, z)); b.receiveShadow = true; G.add(b); return b; };
  // sea: low-poly displaced plane
  const SEA_Y = -0.9, sg = new THREE.PlaneGeometry(220, 160, 70, 50); sg.rotateX(-PI / 2);
  const sea = mesh(sg, mat("#163a5a", { roughness: 0.22, metalness: 0.35, flatShading: true })); sea.position.copy(K(0, SEA_Y, -60)); G.add(sea);
  const base = sg.attributes.position.array.slice();
  // sand beach + rocks
  const sandT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#c8b48a"; g.fillRect(0, 0, w, w); for (let i = 0; i < 1400; i++) { g.fillStyle = `hsla(38,${25 + 20 * hash(i)}%,${45 + 30 * hash(i * 7)}%,0.6)`; g.fillRect(w * hash(i * 3), w * hash(i * 5), 2, 2); } });
  sandT.wrapS = sandT.wrapT = THREE.RepeatWrapping; sandT.repeat.set(10, 6);
  const sand = bx(80, 1.2, 30, 0, -0.62, 18, mat("#ffffff", { map: sandT, roughness: 0.95 }));
  const rockM = mat("#4a4e56", { roughness: 0.9, flatShading: true });
  for (let i = 0; i < 26; i++) { const r = mesh(new THREE.DodecahedronGeometry(0.6 + 1.4 * hash(i * 2.3), 0), rockM, true); const side = i % 2 ? 1 : -1;
    r.position.copy(K(side * (4 + 9 * hash(i * 4.1)), -0.6 + 0.3 * hash(i), 2.4 - 3 * hash(i * 5.7))); r.rotation.set(hash(i) * 3, hash(i * 9) * 3, 0); G.add(r); }
  // headland + lighthouse
  const HL = K(9, 0, -18); const head = mesh(new THREE.CylinderGeometry(6, 8.5, 3.2, 9), rockM, true); head.position.copy(HL).add(V(0, -0.5, 0)); G.add(head);
  const stripeT = canvasTex(64, 512, (g, w, h) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#f4f0e8" : "#c8202a"; g.fillRect(0, (i * h) / 6, w, h / 6 + 1); } });
  const tower = mesh(new THREE.CylinderGeometry(1.1, 1.7, 12, 24), mat("#ffffff", { map: stripeT, roughness: 0.6 }), true); tower.position.copy(HL).add(V(0, 7.1, 0)); G.add(tower);
  const LAMP = HL.clone().add(V(0, 14.2, 0));
  const gal = mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.18, 24), mat("#1e2228", { metalness: 0.6, roughness: 0.4 })); gal.position.copy(HL).add(V(0, 13.15, 0)); G.add(gal);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * PI * 2, p = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 4), mat("#1e2228")); p.position.copy(HL).add(V(Math.cos(a) * 1.7, 13.55, Math.sin(a) * 1.7)); G.add(p); }
  const glassM = glow("#fff2b0"); const glass = mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.5, 16), glassM); glass.position.copy(LAMP); G.add(glass);
  const roof = mesh(new THREE.ConeGeometry(1.25, 1.1, 16), mat("#1e2228", { metalness: 0.5, roughness: 0.4 })); roof.position.copy(LAMP).add(V(0, 1.3, 0)); G.add(roof);
  // beams: two opposite additive cones that rotate around Y
  const beamG = new THREE.Group(); beamG.position.copy(LAMP); G.add(beamG);
  const coneGeo = new THREE.ConeGeometry(5.5, 60, 24, 1, true); coneGeo.translate(0, -30, 0); coneGeo.rotateX(PI / 2); coneGeo.rotateY(PI); // apex at origin, opens toward +z... flipped below
  const beamM = new THREE.MeshBasicMaterial({ color: "#fff0b8", transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const beams = [0, PI].map((a) => { const m_ = new THREE.Mesh(coneGeo, beamM); m_.rotation.order = "YXZ"; m_.rotation.y = a; m_.rotation.x = 0.18; beamG.add(m_); return m_; });
  const beamSpot = new THREE.SpotLight("#fff2c0", 0, 70, 0.14, 0.6, 1.2); beamSpot.position.copy(LAMP); G.add(beamSpot); G.add(beamSpot.target);
  // keeper hut
  bx(3.2, 2.4, 2.6, 4.6, 2.3, -16.5, mat("#e8e2d4", { roughness: 0.8 }), true); const hr = mesh(new THREE.ConeGeometry(2.4, 1.3, 4), mat("#8a2a24", { roughness: 0.7 })); hr.rotation.y = PI / 4; hr.position.copy(K(4.6, 4.15, -16.5)); G.add(hr);
  const hutWin = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.7), glow("#ffc860")); hutWin.position.copy(K(4.6, 2.5, -15.19)); G.add(hutWin);
  // pier
  const wood = mat("#7a5a3a", { roughness: 0.85 }), woodD = mat("#4a3420", { roughness: 0.9 });
  for (let i = 0; i < 30; i++) bx(3.0, 0.1, 0.46, 0, -0.05, 2.75 - i * 0.5, i % 3 ? wood : woodD, true);
  for (let z = 2.5; z >= -12; z -= 2.4) for (const x of [-1.45, 1.45]) bx(0.24, 1.8, 0.24, x, -0.95, z, woodD, true);
  const posts = [K(-1.45, 0, -5.0), K(1.45, 0, -9.8)]; posts.forEach((p) => { const m_ = mesh(new THREE.CylinderGeometry(0.15, 0.17, 1.0, 10), woodD, true); m_.position.copy(p).add(V(0, 0.45, 0)); G.add(m_); });
  const lampPost = bx(0.1, 2.6, 0.1, 1.35, 1.3, -11.6, woodD); const lpGlow = mesh(new THREE.SphereGeometry(0.16, 10, 8), glow("#ffd890")); lpGlow.position.copy(K(1.35, 2.7, -11.6)); G.add(lpGlow);
  // boat: hull along x (5.6 long, 2.1 wide); seats at local y 0.45
  const boat = new THREE.Group(); G.add(boat);
  const hullM = mat("#2a6a8a", { roughness: 0.6 }), rimM = mat("#e8e0cc", { roughness: 0.7 });
  { const hg = new THREE.CylinderGeometry(1.05, 1.05, 5.6, 20, 1, true, PI / 2, PI); hg.rotateZ(PI / 2); const hull = mesh(hg, hullM, true); hull.scale.set(1, 0.75, 1); hull.position.y = 0.6; hull.material.side = THREE.DoubleSide; boat.add(hull);
    const inner = mesh(new THREE.BoxGeometry(5.3, 0.08, 1.7), mat("#8a6a44", { roughness: 0.9 })); inner.position.y = 0.05; boat.add(inner);
    for (const z of [-1.02, 1.02]) { const r = mesh(new THREE.BoxGeometry(5.6, 0.12, 0.12), rimM); r.position.set(0, 0.6, z); boat.add(r); }
    for (const x of [-2.75, 2.75]) { const e = mesh(new THREE.CylinderGeometry(1.03, 1.03, 0.1, 20, 1, false, 0, PI), hullM); e.rotation.set(PI / 2, 0, PI / 2 * 0); e.rotation.set(0, 0, PI / 2); e.rotation.order = "ZYX"; e.scale.set(0.75, 1, 1); e.position.set(x, 0.6, 0); boat.add(e); }
    for (const x of [-1.6, 0, 1.6]) { const s = mesh(new THREE.BoxGeometry(1.1, 0.1, 1.9), wood); s.position.set(x, 0.42, 0); boat.add(s); }
    const nameT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = "#2a6a8a"; g.fillRect(0, 0, w, h); g.fillStyle = "#f4f0e8"; g.font = "900 40px Inter"; g.textAlign = "center"; g.fillText("KEEPER", w / 2, 46); });
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: nameT })); nm.position.set(1.6, 0.3, 1.06); boat.add(nm); }
  const oars = [-1, 1].map((s) => { const g_ = new THREE.Group(); const sh = mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 6), wood); sh.rotation.x = PI / 2; sh.position.z = s * 1.2; g_.add(sh);
    const bl = mesh(new THREE.BoxGeometry(0.06, 0.32, 0.8), wood); bl.position.z = s * 2.55; g_.add(bl); g_.position.set(0, 0.62, 0); boat.add(g_); return g_; });
  const rope = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, -1, 0)]), 12, 0.035, 5), mat("#d8c89a", { roughness: 0.9 })); G.add(rope);
  const setRope = (a, b, sag = 0.5) => { const m_ = a.clone().lerp(b, 0.5).add(V(0, -sag, 0)); rope.geometry.dispose(); rope.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, a.clone().lerp(m_, 0.6), m_, b.clone().lerp(m_, 0.6), b]), 16, 0.035, 5); };
  // sky: moon, stars, dawn glow
  const moon = mesh(new THREE.SphereGeometry(3.2, 20, 14), glow("#f4f0d8")); G.add(moon);
  const NS = 500, sp = new Float32Array(NS * 3); for (let i = 0; i < NS; i++) { const a = hash(i * 1.7) * PI * 1.2 - PI * 0.6 + PI, e = 0.05 + 0.9 * hash(i * 3.3); sp.set([Math.sin(a) * Math.cos(e) * 140, Math.sin(e) * 140, Math.cos(a) * Math.cos(e) * 140], i * 3); }
  const stG = new THREE.BufferGeometry(); stG.setAttribute("position", new THREE.BufferAttribute(sp, 3)); const starsP = new THREE.Points(stG, new THREE.PointsMaterial({ color: "#ffffff", size: 0.6, transparent: true, opacity: 1, toneMapped: false, depthWrite: false })); starsP.position.copy(K(0, 0, 0)); G.add(starsP);
  const sunGlow = mesh(new THREE.PlaneGeometry(260, 40), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,150,90,0)"); gr.addColorStop(0.7, "rgba(255,170,110,0.7)"); gr.addColorStop(1, "rgba(255,220,150,1)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
  sunGlow.position.copy(K(0, 18, -120)); G.add(sunGlow);
  const night = new THREE.Color("#0a1430"), dawnC = new THREE.Color("#f0a888"), tmp = new THREE.Color();
  let beamOn = 1;
  const api = { group: G, K, boat, oars, rope, setRope, posts, LAMP, beamG, beamSpot, sea, SEA_Y, moon, glass, hutWin, HL,
    boatSeat: (i) => { boat.updateMatrixWorld(true); return boat.localToWorld(V(-1.6 + 1.6 * i, 0.47, 0)); },
    setBoat(x, z, ry = 0, t = 0) { boat.position.copy(K(x, SEA_Y - 0.35 + 0.06 * S(t * 1.7) , z)); boat.rotation.set(0.03 * S(t * 1.3), ry, 0.04 * S(t * 1.1)); },
    setBeam(a, on = 1, tilt = 0.18) { beamG.rotation.y = a; beams.forEach((b) => (b.rotation.x = tilt)); beamOn = on; beamM.opacity = 0.16 * on; glassM.color.set(on > 0.5 ? "#fff2b0" : "#9a9070");
      const d = V(Math.sin(a) * Math.cos(tilt), -Math.sin(tilt), Math.cos(a) * Math.cos(tilt)); beamSpot.intensity = 900 * on; beamSpot.target.position.copy(LAMP).add(d.multiplyScalar(30)); beamSpot.target.updateMatrixWorld(); },
    update(t, o = {}) { const dawn = o.dawn ?? 0, wv = o.waves ?? 1;
      const p = sg.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const x = base[i], z = base[i + 2]; p[i + 1] = wv * (0.22 * S(x * 0.35 + t * 1.3) + 0.16 * S(z * 0.5 - t * 1.7 + x * 0.1) + 0.08 * S((x + z) * 1.1 + t * 2.3)); }
      sg.attributes.position.needsUpdate = true; sg.computeVertexNormals();
      sea.material.color.set(night).lerp(tmp.set("#3a6a8a"), dawn);
      moon.position.copy(K(-34, 30 - 22 * dawn, -100)); moon.material.color.set("#f4f0d8").lerp(tmp.set("#ffe8d8"), dawn);
      starsP.material.opacity = 1 - dawn; sunGlow.material.opacity = dawn; hutWin.material.color.set("#ffc860").lerp(tmp.set("#806040"), dawn);
      if (scene.background) scene.background.copy(night).lerp(dawnC, dawn); if (scene.fog) { scene.fog.color.copy(scene.background); scene.fog.near = 40; scene.fog.far = 160; } }
  };
  return api;
}
/* EP112 environment: makeCampsite({x}) — a forest clearing at night: instanced pines in rings (darker further out), a fire ring with
   stacked logs and animated flame cones + embers + a flickering warm point light (setFire(k): 0 out .. 1 roaring, with smoke when it
   dies), three log benches around it, an A-frame tent with an opening flap (setFlap(k)), a lantern, a still lake with the moon's glint,
   fireflies, stars and a moon. The fire is at K(0,0,0); benches at benchP[] {p, ry} facing the fire. update(t) animates it. */
function makeCampsite(o = {}) {
  const CX = o.x ?? -360000, K = (x, y, z) => V(CX + x, y, z), G = new THREE.Group(); scene.add(G);
  const glow = (c, op = 1) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: op < 1, opacity: op, depthWrite: op >= 1 });
  // ground
  const grT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#2a3a22"; g.fillRect(0, 0, w, w); for (let i = 0; i < 2200; i++) { g.fillStyle = `hsla(${80 + 40 * hash(i)},${30 + 20 * hash(i * 3)}%,${12 + 18 * hash(i * 7)}%,0.7)`; g.fillRect(w * hash(i * 3.3), w * hash(i * 5.1), 2, 3); } });
  grT.wrapS = grT.wrapT = THREE.RepeatWrapping; grT.repeat.set(14, 14);
  const gr = mesh(new THREE.CircleGeometry(60, 48), mat("#ffffff", { map: grT, roughness: 1 })); gr.rotation.x = -PI / 2; gr.position.copy(K(0, 0, 0)); gr.receiveShadow = true; G.add(gr);
  const dirt = mesh(new THREE.CircleGeometry(3.2, 32), mat("#4a3a2a", { roughness: 1 })); dirt.rotation.x = -PI / 2; dirt.position.copy(K(0, 0.01, 0)); dirt.receiveShadow = true; G.add(dirt);
  // pines (instanced: trunk + 3 cones)
  const NT = 140, trunkI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.18, 1.6, 6), mat("#3a2818", { roughness: 1 }), NT);
  const coneI = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), mat("#1e3a26", { roughness: 0.9, flatShading: true }), NT * 3);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = V(), ps = V(); let ci = 0;
  for (let i = 0; i < NT; i++) { const a = hash(i * 1.7) * PI * 2, r = 9 + 26 * Math.pow(hash(i * 3.9), 0.8); if (Math.abs(Math.atan2(Math.sin(a + 1.2), Math.cos(a + 1.2))) < 0.35 && r < 20) continue;
    const h = 4 + 5 * hash(i * 5.3), x = Math.cos(a) * r, z = Math.sin(a) * r;
    m4.compose(K(x, 0.8, z), q, sc.set(1, 1, 1)); trunkI.setMatrixAt(i, m4);
    for (let k = 0; k < 3; k++) { const s_ = (1.9 - 0.5 * k) * h / 6; m4.compose(ps.copy(K(x, 1.2 + h * (0.22 + 0.24 * k), z)), q.setFromEuler(new THREE.Euler(0, hash(i + k), 0)), sc.set(s_, h * 0.42, s_)); coneI.setMatrixAt(ci, m4);
      coneI.setColorAt(ci, new THREE.Color().setHSL(0.37, 0.4, 0.08 + 0.1 * (1 - Math.min(1, r / 35)) + 0.03 * k)); ci++; } }
  coneI.count = ci; G.add(trunkI, coneI); trunkI.castShadow = coneI.castShadow = true;
  // fire ring + logs
  const stoneM = mat("#6a6660", { roughness: 0.9, flatShading: true });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2, s_ = mesh(new THREE.DodecahedronGeometry(0.16, 0), stoneM, true); s_.position.copy(K(Math.cos(a) * 0.62, 0.1, Math.sin(a) * 0.62)); s_.rotation.set(i, i * 2, 0); G.add(s_); }
  const logM = mat("#4a3020", { roughness: 0.95 });
  for (let i = 0; i < 4; i++) { const l = mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.9, 7), logM, true); l.position.copy(K(0, 0.25, 0)); l.rotation.set(0.9, (i / 4) * PI * 2, 0, "YXZ"); l.translateY(0.05); G.add(l); }
  const flames = []; const flameCols = ["#ff5a10", "#ff9a20", "#ffd060"];
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.18 - 0.012 * i, 0.9, 8, 1, true), glow(flameCols[i % 3], 0.85)); f.material.blending = THREE.AdditiveBlending; f.material.side = THREE.DoubleSide;
    const a = hash(i * 2.1) * PI * 2, r = 0.05 + 0.15 * hash(i * 4.3); f.userData = { x: Math.cos(a) * r, z: Math.sin(a) * r, ph: hash(i) * 9, h: 0.6 + 0.6 * hash(i * 7) }; G.add(f); flames.push(f); }
  const fireL = new THREE.PointLight("#ff8a3a", 0, 22, 1.4); fireL.position.copy(K(0, 0.9, 0)); fireL.castShadow = false; G.add(fireL);
  const NE = 60, ep = new Float32Array(NE * 3), emb = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: "#ffb040", size: 0.022, transparent: true, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  emb.geometry.setAttribute("position", new THREE.BufferAttribute(ep, 3)); emb.frustumCulled = false; G.add(emb);
  const smokes = []; for (let i = 0; i < 10; i++) { const s_ = mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshStandardMaterial({ color: "#8a8a90", transparent: true, opacity: 0, depthWrite: false, roughness: 1 })); G.add(s_); smokes.push(s_); }
  // benches (logs) around the fire, open side toward +z (camera)
  const benchP = []; for (const a of [-2.25, -PI / 2, -0.89]) { const p = K(Math.cos(a) * 2.35, 0, Math.sin(a) * 2.35); const b = mesh(new THREE.CylinderGeometry(0.26, 0.28, 1.6, 10), logM, true); b.rotation.set(0, -a - PI / 2, PI / 2, "YXZ"); b.position.copy(p).add(V(0, 0.26, 0)); G.add(b); benchP.push({ p, ry: Math.atan2(-Math.cos(a), -Math.sin(a)) }); }
  // tent
  const tentG = new THREE.Group(); tentG.position.copy(K(-4.6, 0, -3.4)); tentG.rotation.y = 0.5; G.add(tentG);
  const tentM = mat("#d86a2a", { roughness: 0.8, side: THREE.DoubleSide });
  { const sh = new THREE.Shape(); sh.moveTo(-1.5, 0); sh.lineTo(0, 2.1); sh.lineTo(1.5, 0); sh.lineTo(-1.5, 0); const back = mesh(new THREE.ShapeGeometry(sh), tentM); back.position.z = -1.6; tentG.add(back);
    for (const s of [-1, 1]) { const pg = new THREE.PlaneGeometry(2.58, 3.2); pg.rotateX(-PI / 2); const pl = mesh(pg, tentM, true); pl.position.set(s * 0.75, 1.05, 0); pl.rotation.z = -s * 0.95; tentG.add(pl); }
    const inner = mesh(new THREE.ShapeGeometry(sh), mat("#2a1408", { roughness: 1 })); inner.position.z = 1.55; inner.scale.setScalar(0.96); tentG.add(inner); }
  const flapP = new THREE.Group(); flapP.position.set(0, 0, 1.6); tentG.add(flapP);
  const flapSh = new THREE.Shape(); flapSh.moveTo(0, 0); flapSh.lineTo(0, 2.1); flapSh.lineTo(1.5, 0); flapSh.lineTo(0, 0);
  const flap = mesh(new THREE.ShapeGeometry(flapSh), mat("#e07a3a", { roughness: 0.8, side: THREE.DoubleSide })); flapP.add(flap);
  const flapL = mesh(new THREE.ShapeGeometry(flapSh), mat("#e07a3a", { roughness: 0.8, side: THREE.DoubleSide })); flapL.scale.x = -1; flapL.position.z = 0.01; flapP.add(flapL);
  // lantern
  const lan = new THREE.Group(); lan.position.copy(K(2.8, 0, -1.6)); G.add(lan);
  { const b = mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.06, 10), mat("#2a2a2a")); b.position.y = 0.03; lan.add(b); const gl = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.24, 10), glow("#ffd890")); gl.position.y = 0.18; lan.add(gl); const tp = mesh(new THREE.ConeGeometry(0.13, 0.1, 10), mat("#2a2a2a")); tp.position.y = 0.35; lan.add(tp); }
  const lanL = new THREE.PointLight("#ffd890", 3, 6, 1.6); lanL.position.copy(K(2.8, 0.4, -1.6)); G.add(lanL);
  // lake
  const lake = mesh(new THREE.CircleGeometry(9, 40), mat("#0a1424", { roughness: 0.05, metalness: 0.6 })); lake.rotation.x = -PI / 2; lake.scale.set(1.6, 1, 1); lake.position.copy(K(4, 0.02, -16)); G.add(lake);
  const glint = mesh(new THREE.PlaneGeometry(0.6, 6), glow("#d8e4ff", 0.5)); glint.rotation.x = -PI / 2; glint.position.copy(K(6, 0.04, -17)); G.add(glint);
  // sky
  const moon = mesh(new THREE.SphereGeometry(2.4, 18, 12), glow("#f2f0e0")); moon.position.copy(K(18, 34, -70)); G.add(moon);
  const NS = 600, sp = new Float32Array(NS * 3); for (let i = 0; i < NS; i++) { const a = hash(i * 1.9) * PI * 2, e = 0.12 + 0.85 * hash(i * 2.7); sp.set([Math.sin(a) * Math.cos(e) * 120, Math.sin(e) * 120, Math.cos(a) * Math.cos(e) * 120], i * 3); }
  const stG = new THREE.BufferGeometry(); stG.setAttribute("position", new THREE.BufferAttribute(sp, 3)); const starP = new THREE.Points(stG, new THREE.PointsMaterial({ color: "#ffffff", size: 0.5, toneMapped: false, depthWrite: false })); starP.position.copy(K(0, 0, 0)); G.add(starP);
  // fireflies
  const NF = 40, fp = new Float32Array(NF * 3), ff = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: "#d8ff6a", size: 0.07, transparent: true, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  ff.geometry.setAttribute("position", new THREE.BufferAttribute(fp, 3)); ff.frustumCulled = false; G.add(ff);
  let fireK = 1, outT = -9;
  return { group: G, K, benchP, tent: tentG, flapP, lantern: lan, lanL, fireL, moon, lake,
    setFlap(k) { flapP.rotation.y = -1.3 * k; },
    setFire(k, t = 0) { if (k < 0.05 && fireK >= 0.05) outT = t; if (k >= 0.05) outT = -9; fireK = k; },
    update(t) { const k = fireK;
      flames.forEach((f, i) => { const u = f.userData, fl = 0.75 + 0.25 * S(t * 11 + u.ph) + 0.15 * S(t * 23 + u.ph * 2); f.visible = k > 0.03; f.scale.set(0.8 + 0.4 * k, u.h * fl * (0.15 + 0.85 * k), 0.8 + 0.4 * k);
        f.position.copy(K(u.x + 0.03 * S(t * 7 + u.ph), 0.3 + 0.45 * u.h * fl * (0.15 + 0.85 * k), u.z)); f.rotation.y = t * 0.6 + u.ph; });
      fireL.intensity = k * (14 + 4 * S(t * 13) + 3 * S(t * 29 + 1)); fireL.position.copy(K(0.05 * S(t * 9), 0.9, 0.05 * C(t * 7)));
      for (let i = 0; i < NE; i++) { const h = hash(i * 3.1), e = (t * (0.5 + 0.5 * h) + hash(i * 7.7)) % 1; const p = K(0.25 * (hash(i * 5.5) - 0.5) + 0.3 * e * S(t + i), 0.4 + 2.6 * e, 0.25 * (hash(i * 9.1) - 0.5) + 0.2 * e * C(t * 1.3 + i));
        ep.set(k > 0.2 ? [p.x, p.y, p.z] : [0, -99, 0], i * 3); } emb.geometry.attributes.position.needsUpdate = true;
      smokes.forEach((s_, i) => { const e = ((t - outT) * 0.4 + i / 10) % 1, age = t - outT; s_.visible = outT > 0 && age < 6; if (!s_.visible) return; s_.position.copy(K(0.2 * S(i * 3 + t), 0.4 + 2.5 * e, 0.2 * C(i * 2 + t))); s_.scale.setScalar(0.6 + 2 * e); s_.material.opacity = 0.35 * (1 - e) * Math.min(1, age * 2) * (1 - seg(age, 3, 6)); });
      for (let i = 0; i < NF; i++) { const a = hash(i * 1.1) * PI * 2 + t * 0.2 * (hash(i) - 0.5), r = 4 + 7 * hash(i * 2.3); const bl = Math.max(0, S(t * (1 + hash(i * 4)) * 2 + i));
        fp.set(bl > 0.3 ? [CX + Math.cos(a) * r, 0.6 + 1.8 * hash(i * 3.7) + 0.3 * S(t * 0.7 + i), Math.sin(a) * r] : [0, -99, 0], i * 3); } ff.geometry.attributes.position.needsUpdate = true;
      glint.material.opacity = 0.35 + 0.15 * S(t * 2); }
  };
}

/* ================= EP115 environment upgrade: makePool({x}) — indoor aquatic centre at night.
   Deck y 0, tiled floor; POOL basin x -4..4, z -16..-2, water surface y WY (-0.15), depth 1.8 (floor y -1.8).
   Animated water (displaced plane, two-layer scrolling caustics on the pool floor, underwater lights), lane ropes at x -2/0/2
   that bob with the waves, a diving board at the deep end (board tip K(1.5,1.2,-14.4)) with a ladder, a curvy water slide
   (top platform K(-6.6,4,-13), exit K(-3.6,0.25,-8.6)), a tall lifeguard chair at CHAIR (seat top K(5.4,2.0,-6.2)), benches,
   wall banner "FRUIT CITY AQUA CENTER", windows, ceiling lamps (setLights(k) switches the big lights 0..1),
   splash system: splash(list) with [{t, x, z, s}] -> droplet bursts + expanding rings at the water. update(t) animates all.
   waveAt(x, z, t) gives the water height at a point (use it to bob swimmers). ================= */
function makePool(o = {}) {
  const CX = o.x ?? -400000, K = (x, y, z) => V(CX + x, y, z), G = new THREE.Group(); scene.add(G);
  const WY = -0.15, glow = (c, op = 1) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: op < 1, opacity: op, depthWrite: op >= 1 });
  const tileT = (base, line, n) => { const t_ = canvasTex(256, 256, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); g.strokeStyle = line; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(0, (i * w) / n); g.lineTo(w, (i * w) / n); g.stroke(); g.beginPath(); g.moveTo((i * w) / n, 0); g.lineTo((i * w) / n, w); g.stroke(); } }); t_.wrapS = t_.wrapT = THREE.RepeatWrapping; return t_; };
  // deck (floor with a hole for the pool, built from 4 slabs)
  const deckT = tileT("#d8dee4", "#aab4bc", 8); deckT.repeat.set(6, 6);
  const deckM = mat("#ffffff", { map: deckT, roughness: 0.35, metalness: 0.05 });
  const slab = (x0, x1, z0, z1) => { const g_ = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g_.rotateX(-PI / 2); const m_ = mesh(g_, deckM); m_.position.copy(K((x0 + x1) / 2, 0, (z0 + z1) / 2)); m_.receiveShadow = true; G.add(m_); };
  slab(-14, 14, -2, 12); slab(-14, 14, -26, -16); slab(-14, -4, -16, -2); slab(4, 14, -16, -2);
  // basin
  const poolT = tileT("#4ab8e0", "#2a88b8", 6); poolT.repeat.set(4, 1);
  const poolM = mat("#ffffff", { map: poolT, roughness: 0.3 });
  const wall = (w, h, x, y, z, ry) => { const m_ = mesh(new THREE.PlaneGeometry(w, h), poolM); m_.position.copy(K(x, y, z)); m_.rotation.y = ry; m_.receiveShadow = true; G.add(m_); };
  wall(8, 1.8, 0, -0.9, -16, 0); wall(8, 1.8, 0, -0.9, -2, PI); wall(14, 1.8, -4, -0.9, -9, PI / 2); wall(14, 1.8, 4, -0.9, -9, -PI / 2);
  // floor with caustics (two scrolling layers mixed in a canvas-free way: a caustic texture used as emissiveMap + map)
  const cauT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#3aa8d8"; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(220,250,255,0.55)"; g.lineWidth = 3;
    const P_ = []; for (let i = 0; i < 26; i++) P_.push([w * hash(i * 2.3), w * hash(i * 4.1)]);
    for (let y = 0; y < w; y += 2) for (let x = 0; x < w; x += 2) { let d1 = 1e9, d2 = 1e9; for (const p of P_) for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) { const d = Math.hypot(x - p[0] - ox, y - p[1] - oy); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
      const e = d2 - d1; if (e < 4) { g.fillStyle = `rgba(230,255,255,${0.75 * (1 - e / 4)})`; g.fillRect(x, y, 2, 2); } } });
  cauT.wrapS = cauT.wrapT = THREE.RepeatWrapping; cauT.repeat.set(3, 5);
  const cau2 = cauT.clone(); cau2.needsUpdate = true; cau2.repeat.set(2.3, 3.8);
  const floorM = mat("#ffffff", { map: cauT, emissive: "#ffffff", emissiveMap: cau2, emissiveIntensity: 0.35, roughness: 0.4 });
  { const g_ = new THREE.PlaneGeometry(8, 14); g_.rotateX(-PI / 2); const f = mesh(g_, floorM); f.position.copy(K(0, -1.8, -9)); f.receiveShadow = true; G.add(f); }
  // lane stripes on the floor
  for (const x of [-3, -1, 1, 3]) { const g_ = new THREE.PlaneGeometry(0.25, 12); g_.rotateX(-PI / 2); const s_ = mesh(g_, mat("#1a4a8a", { roughness: 0.5 })); s_.position.copy(K(x, -1.79, -9)); G.add(s_); }
  // coping (edge)
  const copM = mat("#f4f6f8", { roughness: 0.4 });
  for (const [w, d, x, z] of [[8.6, 0.3, 0, -1.85], [8.6, 0.3, 0, -16.15], [0.3, 14.6, -4.15, -9], [0.3, 14.6, 4.15, -9]]) { const c_ = mesh(new THREE.BoxGeometry(w, 0.1, d), copM, true); c_.position.copy(K(x, 0.03, z)); G.add(c_); }
  // water
  const wG = new THREE.PlaneGeometry(8, 14, 48, 84); wG.rotateX(-PI / 2); const wBase = wG.attributes.position.array.slice();
  const water = new THREE.Mesh(wG, new THREE.MeshPhysicalMaterial({ color: "#3ac0e8", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.62, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }));
  water.position.copy(K(0, WY, -9)); water.renderOrder = 2; G.add(water);
  const uwL = []; for (const z of [-5, -9, -13]) for (const x of [-4.05, 4.05]) { const l_ = mesh(new THREE.CircleGeometry(0.18, 14), glow("#cff4ff")); l_.position.copy(K(x, -0.9, z)); l_.rotation.y = x < 0 ? PI / 2 : -PI / 2; G.add(l_); }
  const poolL = new THREE.PointLight("#5ad8ff", 10, 14, 1.4); poolL.position.copy(K(0, -0.6, -9)); G.add(poolL);
  // lane ropes
  const ropeX = [-2, 0, 2], NB = 46, ropeI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), mat("#ffffff", { roughness: 0.4 }), ropeX.length * NB);
  for (let r = 0; r < ropeX.length; r++) for (let i = 0; i < NB; i++) ropeI.setColorAt(r * NB + i, new THREE.Color(i < 5 || i > NB - 6 ? "#e8402a" : i % 4 < 2 ? "#2a6ae8" : "#f4f4f4"));
  G.add(ropeI);
  // diving board (deep end, far side)
  const boardG = new THREE.Group(); G.add(boardG);
  { const base = mesh(new THREE.BoxGeometry(0.8, 1.2, 1.2), mat("#3a6aa8", { roughness: 0.5 }), true); base.position.copy(K(1.5, 0.6, -17.0)); boardG.add(base);
    const b = mesh(new THREE.BoxGeometry(0.6, 0.08, 3.2), mat("#f4f0e0", { roughness: 0.6 }), true); b.position.copy(K(1.5, 1.24, -15.8)); boardG.add(b);
    const lad = mat("#c8ccd4", { metalness: 0.8, roughness: 0.3 }); for (const s of [-1, 1]) { const r_ = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), lad); r_.position.copy(K(1.5 + s * 0.3, 0.7, -17.8)); r_.rotation.x = 0.2; boardG.add(r_); }
    for (let i = 0; i < 4; i++) { const st = mesh(new THREE.BoxGeometry(0.6, 0.03, 0.1), lad); st.position.copy(K(1.5, 0.25 + i * 0.3, -17.8 + 0.06 * i)); boardG.add(st); } }
  // water slide: tube along a curve from the tower into the pool
  const slideC = new THREE.CatmullRomCurve3([K(-6.6, 4.0, -13.0), K(-8.0, 3.4, -10.5), K(-6.8, 2.6, -8.0), K(-8.4, 1.7, -6.0), K(-6.2, 1.0, -6.6), K(-4.6, 0.55, -8.0), K(-3.6, 0.25, -8.6)]);
  const slideG = new THREE.TubeGeometry(slideC, 120, 0.55, 14, false);
  const slide = mesh(slideG, mat("#ffb020", { roughness: 0.3, clearcoat: 1 }), true); G.add(slide);
  { const tw = mat("#2a8a6a", { roughness: 0.6 }); const pl = mesh(new THREE.BoxGeometry(1.6, 0.15, 1.6), tw, true); pl.position.copy(K(-6.6, 3.92, -13.6)); G.add(pl);
    for (const [x, z] of [[-7.3, -14.3], [-5.9, -14.3], [-7.3, -12.9], [-5.9, -12.9]]) { const p_ = mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.9, 8), tw, true); p_.position.copy(K(x, 1.95, z)); G.add(p_); }
    for (const [x, y, z] of [[-8.0, 3.0, -10.5], [-8.4, 1.4, -6.0], [-6.8, 2.2, -8.0]]) { const p_ = mesh(new THREE.CylinderGeometry(0.07, 0.07, y, 8), tw, true); p_.position.copy(K(x, y / 2 - 0.5, z)); G.add(p_); } }
  // lifeguard chair
  const CHAIR = K(5.4, 0, -6.2), chairG = new THREE.Group(); chairG.position.copy(CHAIR); G.add(chairG);
  { const wM = mat("#f4f4f0", { roughness: 0.5 }), rM = mat("#e8402a", { roughness: 0.5 });
    for (const [x, z] of [[-0.45, -0.4], [0.45, -0.4], [-0.45, 0.45], [0.45, 0.45]]) { const l_ = mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.0, 8), wM, true); l_.position.set(x, 1.0, z); l_.rotation.set(z * -0.1, 0, x * 0.1); chairG.add(l_); }
    const seat = mesh(new THREE.BoxGeometry(0.9, 0.1, 0.7), rM, true); seat.position.set(0, 1.95, 0); chairG.add(seat);
    const back = mesh(new THREE.BoxGeometry(0.9, 0.9, 0.08), rM, true); back.position.set(0, 2.45, 0.38); chairG.add(back);
    for (let i = 0; i < 5; i++) { const r_ = mesh(new THREE.BoxGeometry(0.9, 0.04, 0.06), wM); r_.position.set(0, 0.3 + i * 0.35, -0.45); chairG.add(r_); }
    const umb = mesh(new THREE.ConeGeometry(1.1, 0.4, 12, 1, true), mat("#ffd040", { roughness: 0.6, side: THREE.DoubleSide })); umb.position.set(0, 4.25, 0.2); chairG.add(umb);
    const pole = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6), wM); pole.scale.y = 1.5; pole.position.set(0, 3.25, 0.4); chairG.add(pole);
    const ring_ = mesh(new THREE.TorusGeometry(0.32, 0.09, 8, 20), rM, true); ring_.position.set(0.55, 1.3, -0.5); ring_.rotation.y = 0.3; chairG.add(ring_); }
  // hall: walls, windows, banner, ceiling lamps
  const hallM = mat("#e8eef2", { roughness: 0.7 });
  const hw = (w, h, x, y, z, ry) => { const m_ = mesh(new THREE.PlaneGeometry(w, h), hallM); m_.position.copy(K(x, y, z)); m_.rotation.y = ry; m_.receiveShadow = true; G.add(m_); };
  hw(28, 9, 0, 4.5, -26, 0); hw(38, 9, -14, 4.5, -7, PI / 2); hw(38, 9, 14, 4.5, -7, -PI / 2);
  { const c_ = mesh(new THREE.PlaneGeometry(28, 38), mat("#c8d0d8", { roughness: 0.8, side: THREE.DoubleSide })); c_.rotation.x = PI / 2; c_.position.copy(K(0, 9, -7)); G.add(c_); }
  const winM = glow("#0e1a3a"); for (let i = 0; i < 5; i++) { const w_ = mesh(new THREE.PlaneGeometry(4, 4.5), winM); w_.position.copy(K(-11 + i * 5.5, 5.2, -25.95)); G.add(w_);
    const fr = mesh(new THREE.BoxGeometry(4.2, 0.12, 0.1), mat("#9aa4b0")); fr.position.copy(K(-11 + i * 5.5, 5.2, -25.9)); G.add(fr); }
  const banT = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = "#1a5aa8"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd040"; g.fillRect(0, h - 14, w, 14); g.font = "italic 900 84px Inter, sans-serif"; g.textAlign = "center"; g.fillStyle = "#ffffff"; g.fillText("FRUIT CITY AQUA CENTER", w / 2, 108); });
  { const b = mesh(new THREE.PlaneGeometry(10, 1.56), new THREE.MeshStandardMaterial({ map: banT, roughness: 0.8 })); b.position.copy(K(0, 7.8, -25.9)); G.add(b); }
  const lampM = glow("#ffffff"), lamps = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const l_ = mesh(new THREE.BoxGeometry(2.2, 0.08, 0.6), lampM); l_.position.copy(K(-7 + i * 7, 8.95, -20 + j * 6)); G.add(l_); lamps.push(l_); }
  const bigL = new THREE.PointLight("#f4f8ff", 0, 40, 1.1); bigL.position.copy(K(0, 8, -8)); G.add(bigL);
  const bigL2 = new THREE.PointLight("#f4f8ff", 0, 40, 1.1); bigL2.position.copy(K(0, 8, 2)); G.add(bigL2);
  // benches + towels + a few props
  for (const z of [-4, -9, -14]) { const b = mesh(new THREE.BoxGeometry(0.5, 0.45, 2.2), mat("#3a6aa8", { roughness: 0.6 }), true); b.position.copy(K(-12.5, 0.225, z)); G.add(b);
    const tw = mesh(new THREE.BoxGeometry(0.45, 0.05, 0.6), mat(["#ff6a8a", "#ffd040", "#5ad89a"][(-z) % 3], { roughness: 0.9 })); tw.position.copy(K(-12.5, 0.48, z + 0.4)); G.add(tw); }
  { const sign = canvasTex(256, 256, (g, w) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, w); g.strokeStyle = "#e8402a"; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, w - 16); g.fillStyle = "#e8402a"; g.font = "900 46px Inter, sans-serif"; g.textAlign = "center"; g.fillText("NO", w / 2, 90); g.fillText("RUNNING", w / 2, 150); g.fillStyle = "#1a1a1a"; g.font = "700 30px Inter, sans-serif"; g.fillText("DEEP END 1.8m", w / 2, 210); });
    const s_ = mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshStandardMaterial({ map: sign, roughness: 0.7 })); s_.position.copy(K(8.5, 2.2, -25.9)); G.add(s_); }
  // splashes: droplets + rings
  const NSPL = 4, NDR = 140, dp = new Float32Array(NSPL * NDR * 3), drops = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: "#e8fbff", size: 0.13, transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false }));
  drops.geometry.setAttribute("position", new THREE.BufferAttribute(dp, 3)); drops.frustumCulled = false; G.add(drops);
  const rings = []; for (let i = 0; i < NSPL * 2; i++) { const r_ = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 40), new THREE.MeshBasicMaterial({ color: "#e8fbff", transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); r_.rotation.x = -PI / 2; r_.renderOrder = 3; G.add(r_); rings.push(r_); }
  const sheets = []; for (let i = 0; i < NSPL; i++) { const s_ = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.25, 1, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#e0f8ff", transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); s_.renderOrder = 3; G.add(s_); sheets.push(s_); }
  let SPL = [], lightK = 0;
  const waveAt = (x, z, t) => { let h = 0.03 * S(x * 1.3 + t * 1.6) + 0.025 * S(z * 1.1 - t * 1.3) + 0.015 * S((x + z) * 2.3 + t * 2.4);
    for (const s of SPL) { const age = t - s.t; if (age < 0 || age > 4) continue; const d = Math.hypot(x - s.x, z - s.z), fr = age * 2.6; h += s.s * 0.22 * Math.exp(-Math.pow((d - fr) / 0.7, 2)) * S((d - fr) * 4) * Math.exp(-age * 0.8) / (1 + d * 0.4); } return h; };
  return { group: G, K, WY, CHAIR, chair: chairG, slideC, waveAt, boardTip: K(1.5, 1.28, -14.4), POOL: { x0: -4, x1: 4, z0: -16, z1: -2 },
    splash(list) { SPL = list.slice(0, NSPL); },
    setLights(k) { lightK = k; },
    update(t) {
      const a = wG.attributes.position.array; for (let i = 0; i < a.length; i += 3) a[i + 1] = wBase[i + 1] + waveAt(wBase[i], wBase[i + 2] - 9, t);
      wG.attributes.position.needsUpdate = true; wG.computeVertexNormals();
      cauT.offset.set(t * 0.03, t * 0.05); cau2.offset.set(-t * 0.04, t * 0.025); floorM.emissiveIntensity = 0.25 + 0.15 * S(t * 1.3);
      const m4 = new THREE.Matrix4(); for (let r = 0; r < ropeX.length; r++) for (let i = 0; i < NB; i++) { const z = -2.2 - (i / (NB - 1)) * 13.6, x = ropeX[r]; m4.makeTranslation(CX + x, WY + 0.03 + waveAt(x, z, t), z); ropeI.setMatrixAt(r * NB + i, m4); } ropeI.instanceMatrix.needsUpdate = true;
      for (let k = 0; k < NSPL; k++) { const s = SPL[k], age = s ? t - s.t : -1, on = s && age >= 0 && age < 1.6;
        for (let i = 0; i < NDR; i++) { if (!on) { dp.set([0, -99, 0], (k * NDR + i) * 3); continue; } const h = hash(i * 3.7 + k), a_ = hash(i * 1.3 + k * 7) * PI * 2, v = (2 + 4 * h) * s.s, up = (3 + 5 * hash(i * 5.1 + k)) * Math.sqrt(s.s);
          const y = WY + up * age - 4.9 * age * age; dp.set(y < WY - 0.1 ? [0, -99, 0] : [CX + s.x + Math.cos(a_) * v * age * 0.5, y, s.z + Math.sin(a_) * v * age * 0.5], (k * NDR + i) * 3); }
        for (let j = 0; j < 2; j++) { const r_ = rings[k * 2 + j], ag = age - j * 0.25; r_.visible = on && ag > 0; if (!r_.visible) continue; r_.position.set(CX + s.x, WY + 0.04 + waveAt(s.x, s.z, t), s.z); r_.scale.setScalar(0.3 + ag * 2.2 * s.s); r_.material.opacity = 0.7 * (1 - ag / 1.6); }
        const sh = sheets[k]; sh.visible = false && on && age < 0.8; if (sh.visible) { const e = age / 0.8; sh.position.set(CX + s.x, WY + 0.5 * s.s * (0.2 + 1.6 * Math.sin(PI * e)) / 2, s.z); sh.scale.set(s.s * (0.6 + 1.6 * e), s.s * (0.2 + 1.6 * Math.sin(PI * e)), s.s * (0.6 + 1.6 * e)); sh.material.opacity = 0.65 * (1 - e); } }
      drops.geometry.attributes.position.needsUpdate = true;
      lamps.forEach((l_) => l_.material.color.setScalar(0.15 + 0.85 * lightK)); bigL.intensity = bigL2.intensity = 25 * lightK; poolL.intensity = 10 + 4 * S(t * 2); }
  };
}

/* ================= EP118 environment upgrade: makeFarm({x}) — a farm at golden hour. Ground y 0 (grass with a dirt yard round the
   barn door). RED BARN centred at K(0,0,-9) (10 wide, 8 deep, walls 4.5, gable roof to 7.6) with two sliding doors on the front (z -5)
   setDoors(k 0 closed..1 open), a hayloft door with a pulley beam, white trim; inside dim with hay. HAY BALES (round, instanced) by
   the barn; a wooden FENCE (posts + 2 rails) round the yard (x -9..9, z -4..8, gap at z 8 x -1.5..1.5); a CORN FIELD of ~1400 instanced
   stalks (x 11..28, z -20..14 and x -28..-11) that sway with the wind (update); a WINDMILL (lattice tower at K(-7,0,-14), blades
   turn with update); a little red TRACTOR at K(6.5,0,-3.4) facing -x; a SCARECROW post at SCARE = K(4.2,0,4.0) (cross, straw hat, coat,
   hat group exported: put Officer Pop on it), a PUMPKIN PATCH (x -6..-3, z 2..6) with PRIZE = the giant golden pumpkin on a hay
   bale at K(-4.6,0.62,3.6) (prize group + ribbon); 9 CHICKENS that peck and hop (update); a big low sun + warm sky dome. ========== */
function makeFarm(o = {}) {
  const CX = o.x ?? -440000, K = (x, y, z) => V(CX + x, y, z), G = new THREE.Group(); scene.add(G);
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const grT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#6a9a3a"; g.fillRect(0, 0, w, w); for (let i = 0; i < 3000; i++) { g.fillStyle = `hsla(${75 + 30 * hash(i)},${40 + 20 * hash(i * 3)}%,${25 + 22 * hash(i * 7)}%,0.7)`; g.fillRect(w * hash(i * 3.3), w * hash(i * 5.1), 2, 4); } });
  grT.wrapS = grT.wrapT = THREE.RepeatWrapping; grT.repeat.set(30, 30);
  const gr = mesh(new THREE.PlaneGeometry(140, 140), mat("#ffffff", { map: grT, roughness: 1 })); gr.rotation.x = -PI / 2; gr.position.copy(K(0, 0, 0)); gr.receiveShadow = true; G.add(gr);
  const dirtT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#9a7a52"; g.fillRect(0, 0, w, w); for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(${70 + 60 * hash(i)},${50 + 40 * hash(i * 2)},30,0.35)`; g.fillRect(w * hash(i * 1.3), w * hash(i * 2.9), 3, 3); } });
  dirtT.wrapS = dirtT.wrapT = THREE.RepeatWrapping; dirtT.repeat.set(4, 4);
  { const d = mesh(new THREE.CircleGeometry(6.5, 40), mat("#ffffff", { map: dirtT, roughness: 1 })); d.rotation.x = -PI / 2; d.scale.set(1.3, 1, 1); d.position.copy(K(0, 0.01, -1.5)); d.receiveShadow = true; G.add(d);
    const p = mesh(new THREE.PlaneGeometry(2.6, 20), mat("#ffffff", { map: dirtT, roughness: 1 })); p.rotation.x = -PI / 2; p.position.copy(K(0, 0.012, 12)); p.receiveShadow = true; G.add(p); }
  // barn
  const redT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#a8302a"; g.fillRect(0, 0, w, w); for (let x = 0; x < w; x += 16) { g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x, 0, 2, w); g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(x + 3, 0, 5, w); } });
  redT.wrapS = redT.wrapT = THREE.RepeatWrapping; redT.repeat.set(3, 1);
  const redM = mat("#ffffff", { map: redT, roughness: 0.85 }), trimM = mat("#f4f0e6", { roughness: 0.7 }), roofM = mat("#4a4a52", { roughness: 0.7, metalness: 0.3 });
  const barn = new THREE.Group(); barn.position.copy(K(0, 0, -9)); G.add(barn);
  const sh = new THREE.Shape(); sh.moveTo(-5, 0); sh.lineTo(5, 0); sh.lineTo(5, 4.5); sh.lineTo(0, 7.6); sh.lineTo(-5, 4.5); sh.lineTo(-5, 0);
  const door = new THREE.Path(); door.moveTo(-2, 0); door.lineTo(2, 0); door.lineTo(2, 3.6); door.lineTo(-2, 3.6); door.lineTo(-2, 0); sh.holes.push(door);
  const fr = mesh(new THREE.ShapeGeometry(sh), redM, true); fr.position.z = 4; barn.add(fr);
  const shB = new THREE.Shape(); shB.moveTo(-5, 0); shB.lineTo(5, 0); shB.lineTo(5, 4.5); shB.lineTo(0, 7.6); shB.lineTo(-5, 4.5); shB.lineTo(-5, 0);
  const bk = mesh(new THREE.ShapeGeometry(shB), redM, true); bk.position.z = -4; bk.rotation.y = PI; barn.add(bk);
  for (const s of [-1, 1]) { const w_ = mesh(new THREE.PlaneGeometry(8, 4.5), redM, true); w_.position.set(s * 5, 2.25, 0); w_.rotation.y = s * PI / 2; barn.add(w_);
    const rf = mesh(new THREE.BoxGeometry(6.2, 0.12, 8.8), roofM, true); rf.position.set(s * 2.55, 6.05, 0); rf.rotation.z = -s * Math.atan2(3.1, 5); barn.add(rf); }
  const inner = mesh(new THREE.PlaneGeometry(9.9, 4.4), mat("#2a1a10", { roughness: 1 })); inner.position.set(0, 2.2, -3.9); barn.add(inner);
  for (const [w, h, x, y] of [[4.3, 0.2, 0, 3.7], [0.2, 3.7, -2.1, 1.85], [0.2, 3.7, 2.1, 1.85]]) { const t_ = mesh(new THREE.BoxGeometry(w, h, 0.15), trimM); t_.position.set(x, y, 4.05); barn.add(t_); }
  const loft = mesh(new THREE.BoxGeometry(1.6, 1.4, 0.1), mat("#7a2420", { roughness: 0.8 })); loft.position.set(0, 5.2, 4.05); barn.add(loft);
  { const lx = mesh(new THREE.BoxGeometry(0.1, 1.4, 0.12), trimM); lx.position.set(0, 5.2, 4.12); lx.rotation.z = 0.85; barn.add(lx); const ly = lx.clone(); ly.rotation.z = -0.85; barn.add(ly);
    const beam = mesh(new THREE.BoxGeometry(0.2, 0.2, 1.2), mat("#5a4030")); beam.position.set(0, 6.4, 4.5); barn.add(beam); }
  const doors = [-1, 1].map((s) => { const d = new THREE.Group(); const p = mesh(new THREE.BoxGeometry(2.0, 3.6, 0.1), redM, true); p.position.y = 1.8; d.add(p);
    const x1 = mesh(new THREE.BoxGeometry(0.12, 4.0, 0.12), trimM); x1.position.set(0, 1.8, 0.06); x1.rotation.z = 0.5 * s; d.add(x1); const x2 = mesh(new THREE.BoxGeometry(2.0, 0.14, 0.12), trimM); x2.position.set(0, 1.8, 0.06); d.add(x2);
    d.position.set(s * 1.0, 0, 4.15); barn.add(d); return d; });
  // hay inside + bales outside
  { const hay = mesh(new THREE.BoxGeometry(8, 1.2, 3), mat("#d8b04a", { roughness: 1 })); hay.position.set(0, 0.6, -2.4); barn.add(hay); }
  const baleT = canvasTex(128, 128, (g, w) => { g.fillStyle = "#d8b04a"; g.fillRect(0, 0, w, w); for (let i = 0; i < 400; i++) { g.strokeStyle = `rgba(${150 + 80 * hash(i)},${110 + 60 * hash(i * 3)},40,0.6)`; g.beginPath(); const x = w * hash(i * 1.7), y = w * hash(i * 2.3); g.moveTo(x, y); g.lineTo(x + 14 * (hash(i * 5) - 0.5), y + 14 * (hash(i * 7) - 0.5)); g.stroke(); } });
  const baleI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.62, 0.62, 1.2, 20), mat("#ffffff", { map: baleT, roughness: 1 }), 7); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  [[-6.6, -4.6], [-7.6, -3.2], [-6.9, -3.6, 1], [6.6, -4.4], [7.8, -4.8], [-4.6, 3.6], [8.6, 6.5]].forEach(([x, z, up], i) => { m4.compose(K(x, up ? 1.86 : 0.62, z), q.setFromEuler(new THREE.Euler(0, hash(i) * 3, PI / 2)), V(1, 1, 1)); baleI.setMatrixAt(i, m4); });
  baleI.castShadow = baleI.receiveShadow = true; G.add(baleI);
  // fence
  const woodM = mat("#8a6a48", { roughness: 0.9 });
  const fence = (a, b) => { const d = b.clone().sub(a), L = d.length(), n = Math.max(1, Math.round(L / 2.2)); for (let i = 0; i <= n; i++) { const p = a.clone().lerp(b, i / n); const po = mesh(new THREE.BoxGeometry(0.14, 1.2, 0.14), woodM, true); po.position.copy(p).add(V(0, 0.6, 0)); G.add(po); }
    for (const y of [0.45, 0.95]) { const r = mesh(new THREE.BoxGeometry(L, 0.1, 0.06), woodM, true); r.position.copy(a).lerp(b, 0.5).add(V(0, y, 0)); r.rotation.y = -Math.atan2(d.z, d.x); G.add(r); } };
  fence(K(-9, 0, -4), K(-9, 0, 8)); fence(K(9, 0, -4), K(9, 0, 8)); fence(K(-9, 0, 8), K(-1.5, 0, 8)); fence(K(1.5, 0, 8), K(9, 0, 8));
  // corn field
  const NC = 1400, cornI = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 2.4, 5), mat("#7a9a2a", { roughness: 0.9, flatShading: true }), NC); const corn = [];
  for (let i = 0; i < NC; i++) { const side = i % 2 ? 1 : -1, x = side * (11 + 17 * hash(i * 1.3)), z = -20 + 34 * hash(i * 2.7); corn.push([x, z, 0.8 + 0.5 * hash(i * 4.1)]); cornI.setColorAt(i, new THREE.Color().setHSL(0.17 + 0.05 * hash(i * 3), 0.55, 0.28 + 0.1 * hash(i * 9))); }
  cornI.castShadow = true; G.add(cornI);
  // windmill
  const wm = new THREE.Group(); wm.position.copy(K(-7, 0, -15)); G.add(wm); const steel = mat("#b8b8c0", { metalness: 0.7, roughness: 0.4 });
  for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) { const l_ = mesh(new THREE.CylinderGeometry(0.05, 0.06, 9.2, 6), steel, true); l_.position.set(x * 0.6, 4.5, z * 0.6); l_.rotation.set(-z * 0.1, 0, x * 0.1); wm.add(l_); }
  const hub = new THREE.Group(); hub.position.set(0, 9.2, 0.5); wm.add(hub); for (let i = 0; i < 12; i++) { const b = mesh(new THREE.BoxGeometry(0.3, 1.8, 0.03), steel); b.position.y = 1.0; const arm = new THREE.Group(); arm.rotation.z = (i / 12) * PI * 2; arm.add(b); hub.add(arm); }
  const tail = mesh(new THREE.BoxGeometry(0.05, 1.0, 1.8), steel); tail.position.set(0, 9.2, -1.0); wm.add(tail);
  // tractor
  const tr = new THREE.Group(); tr.position.copy(K(6.5, 0, -3.4)); tr.rotation.y = -PI / 2; G.add(tr); const trM = mat("#c8302a", { roughness: 0.4, clearcoat: 0.6 }), tyM = mat("#1a1a1a", { roughness: 0.9 });
  { const body = mesh(new THREE.BoxGeometry(0.9, 0.7, 2.0), trM, true); body.position.set(0, 0.95, 0.2); tr.add(body); const cab = mesh(new THREE.BoxGeometry(0.9, 0.9, 0.8), trM, true); cab.position.set(0, 1.6, -0.5); tr.add(cab);
    const ex = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8), mat("#444")); ex.position.set(0.25, 1.6, 0.8); tr.add(ex);
    for (const [x, z, r] of [[-0.6, -0.5, 0.65], [0.6, -0.5, 0.65], [-0.5, 0.95, 0.38], [0.5, 0.95, 0.38]]) { const w_ = mesh(new THREE.CylinderGeometry(r, r, 0.35, 18), tyM, true); w_.rotation.z = PI / 2; w_.position.set(x, r, z); tr.add(w_); } }
  // scarecrow post
  const SCARE = K(4.2, 0, 4.0), scG = new THREE.Group(); scG.position.copy(SCARE); G.add(scG);
  { const pole = mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.0, 8), woodM, true); pole.position.set(0, 1.5, -0.3); scG.add(pole); const bar = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 8), woodM, true); bar.rotation.z = PI / 2; bar.position.set(0, 2.25, -0.3); scG.add(bar); }
  const hat = new THREE.Group(); { const hm = mat("#d8b860", { roughness: 1 }); const br = mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.04, 20), hm, true); hat.add(br); const cr = mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.32, 16), hm, true); cr.position.y = 0.17; hat.add(cr);
    const band = mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.07, 16), mat("#8a2a2a")); band.position.y = 0.06; hat.add(band); for (let i = 0; i < 14; i++) { const s_ = mesh(new THREE.BoxGeometry(0.02, 0.16, 0.02), hm); const a = (i / 14) * PI * 2; s_.position.set(Math.cos(a) * 0.58, -0.05, Math.sin(a) * 0.58); s_.rotation.z = 0.3 * Math.cos(a); hat.add(s_); } }
  // pumpkins + the golden prize
  const pumpM = mat("#e8741a", { roughness: 0.6 }), stemM = mat("#4a6a2a");
  const pumpkin = (p, r, m = pumpM) => { const g = new THREE.Group(); for (let i = 0; i < 8; i++) { const s_ = mesh(new THREE.SphereGeometry(r * 0.55, 14, 10), m, true); const a = (i / 8) * PI * 2; s_.scale.set(0.8, 1, 1.25); s_.position.set(Math.cos(a) * r * 0.45, 0, Math.sin(a) * r * 0.45); s_.rotation.y = -a; g.add(s_); }
    const st = mesh(new THREE.CylinderGeometry(r * 0.08, r * 0.12, r * 0.4, 6), stemM); st.position.y = r * 0.6; g.add(st); g.position.copy(p).add(V(0, r * 0.5, 0)); G.add(g); return g; };
  for (let i = 0; i < 12; i++) pumpkin(K(-6 + 3 * hash(i * 1.9), 0, 2 + 4 * hash(i * 3.3)), 0.22 + 0.15 * hash(i * 5.5));
  const prize = pumpkin(K(-4.6, 0.62 + 0.62, 3.6), 0.75, mat("#ffb81a", { roughness: 0.25, metalness: 0.8, emissive: "#6a3a00", emissiveIntensity: 0.5 }));
  { const rib = mesh(new THREE.CircleGeometry(0.25, 20), mat("#2a6ae8", { side: THREE.DoubleSide })); rib.position.set(0, 0.1, 0.72); prize.add(rib); const r2 = mesh(new THREE.CircleGeometry(0.12, 16), mat("#ffd23a", { side: THREE.DoubleSide })); r2.position.set(0, 0.1, 0.73); prize.add(r2);
    for (const s of [-1, 1]) { const t_ = mesh(new THREE.PlaneGeometry(0.1, 0.35), mat("#2a6ae8", { side: THREE.DoubleSide })); t_.position.set(s * 0.07, -0.2, 0.72); t_.rotation.z = s * 0.2; prize.add(t_); } }
  // chickens
  const chickens = []; const chM = mat("#f8f4ec", { roughness: 0.8 }), comb = mat("#e02a2a"), beakM = mat("#f0a020");
  for (let i = 0; i < 9; i++) { const c = new THREE.Group(); const b = mesh(new THREE.SphereGeometry(0.16, 12, 10), chM, true); b.scale.set(0.9, 0.85, 1.2); b.position.y = 0.2; c.add(b);
    const h = mesh(new THREE.SphereGeometry(0.08, 10, 8), chM); h.position.set(0, 0.36, 0.15); c.add(h); const cb = mesh(new THREE.BoxGeometry(0.02, 0.06, 0.08), comb); cb.position.set(0, 0.44, 0.15); c.add(cb);
    const bk_ = mesh(new THREE.ConeGeometry(0.025, 0.07, 6), beakM); bk_.rotation.x = PI / 2; bk_.position.set(0, 0.35, 0.24); c.add(bk_); const tl = mesh(new THREE.ConeGeometry(0.07, 0.16, 6), chM); tl.position.set(0, 0.32, -0.2); tl.rotation.x = -0.6; c.add(tl);
    c.userData = { x: -4 + 9 * hash(i * 7.1), z: -3 + 8 * hash(i * 4.4), ph: hash(i) * 9, head: h }; G.add(c); chickens.push(c); }
  // sky + sun
  const skyT = canvasTex(16, 256, (g, w, h) => { const gd = g.createLinearGradient(0, 0, 0, h); gd.addColorStop(0, "#3a6ac8"); gd.addColorStop(0.55, "#f0a8a0"); gd.addColorStop(0.75, "#ffd08a"); gd.addColorStop(1, "#ffe8b0"); g.fillStyle = gd; g.fillRect(0, 0, w, h); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(110, 24, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, toneMapped: false, fog: false })); sky.position.copy(K(0, 0, 0)); G.add(sky);
  const sun = mesh(new THREE.SphereGeometry(5, 20, 14), glow("#fff0c0")); sun.material.fog = false; sun.position.copy(K(-40, 14, -95)); G.add(sun);
  return { group: G, K, barn, doors, SCARE, scarecrow: scG, hat, prize, chickens, tractor: tr, windmill: wm, sun, sky,
    setDoors(k) { doors.forEach((d, i) => (d.position.x = (i ? 1 : -1) * (1.0 + 2.05 * k))); },
    update(t, wind = 1) { for (let i = 0; i < NC; i++) { const [x, z, s] = corn[i]; const sw = wind * (0.06 * S(t * 1.7 + x * 0.3 + z * 0.2) + 0.03 * S(t * 3.1 + i));
        m4.compose(K(x, 1.2 * s, z), q.setFromEuler(new THREE.Euler(sw, 0, sw * 0.6)), V(1, s, 1)); cornI.setMatrixAt(i, m4); } cornI.instanceMatrix.needsUpdate = true;
      hub.rotation.z = -t * 1.6 * wind;
      chickens.forEach((c) => { const u = c.userData, w = t * 0.35 + u.ph; c.position.copy(K(u.x + 0.8 * S(w), 0, u.z + 0.8 * S(w * 1.3 + 1))); c.rotation.y = Math.atan2(0.8 * C(w), 1.04 * C(w * 1.3 + 1));
        const pk = Math.max(0, S(t * 2.2 + u.ph * 3)); u.head.position.set(0, 0.36 - 0.18 * pk * pk, 0.15 + 0.08 * pk * pk); c.position.y = 0.06 * Math.max(0, S(t * 7 + u.ph)) * (pk < 0.2 ? 1 : 0); }); }
  };
}

/* ================= EP121 environment upgrade: makeHarbor — night docks. Wavy harbour water (displaced grid, glossy, foam crests),
   wooden pier on posts, concrete quay with stacked corrugated shipping containers (instanced, 5 colours), a yellow gantry crane
   with a hanging container, bollards, sodium lamps on poles, a city skyline across the bay, moon, fog, and a SPEEDBOAT (hull,
   windscreen, seats, outboard motor with propeller) moored at the pier. Exports waveAt(x,z,t) so floating things bob on the same
   swell, wake(list) for foam trails behind a boat, update(t), setLamps(k), bollard (world anchor for a mooring rope).
   Pier: deck top y 1.0, x -2.5..2.5, z -14..10. Quay: x < -6, top y 1.0. Water y 0. Boat moored at x +4.6, z 0, bow toward -z. ===== */
function makeHarbor(o = {}) {
  const HX = o.x ?? -480000, K = (x, y, z) => V(HX + x, y, z), G = new THREE.Group(); scene.add(G);
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  /* water */
  const waveAt = (x, z, t) => 0.12 * S(x * 0.45 + t * 1.1) + 0.08 * S(z * 0.38 - t * 0.9 + 1.3) + 0.04 * S((x - z) * 0.9 + t * 1.9);
  const wG = new THREE.PlaneGeometry(220, 220, 110, 110); wG.rotateX(-PI / 2); const wBase = wG.attributes.position.array.slice();
  const wM = new THREE.MeshPhysicalMaterial({ color: "#0c2a38", roughness: 0.12, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08, vertexColors: true });
  const wCol = new Float32Array(wBase.length); wG.setAttribute("color", new THREE.BufferAttribute(wCol, 3));
  const water = new THREE.Mesh(wG, wM); water.position.copy(K(0, 0, 0)); water.receiveShadow = true; G.add(water);
  /* pier */
  const plankT = canvasTex(256, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { const l = 30 + 14 * hash(i * 3.1); g.fillStyle = `hsl(28,${30 + 10 * hash(i)}%,${l}%)`; g.fillRect(0, i * 32, w, 30); g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(0, i * 32 + 30, w, 2);
    for (let k = 0; k < 6; k++) { g.strokeStyle = "rgba(40,20,10,0.25)"; g.beginPath(); g.moveTo(0, i * 32 + 4 + k * 4.5); g.bezierCurveTo(w * 0.3, i * 32 + 2 + k * 5, w * 0.6, i * 32 + 8 + k * 4, w, i * 32 + 4 + k * 4.5); g.stroke(); } } });
  plankT.wrapS = plankT.wrapT = THREE.RepeatWrapping; plankT.repeat.set(1, 6);
  const deck = mesh(new THREE.BoxGeometry(5, 0.25, 24), mat("#ffffff", { map: plankT, roughness: 0.85 }), true); deck.position.copy(K(0, 0.875, -2)); G.add(deck);
  { const pm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.18, 4.2, 10), mat("#4a3020", { roughness: 0.9 }), 26); const M = new THREE.Matrix4(); let i = 0;
    for (let z = -14; z <= 10; z += 2) for (const x of [-2.35, 2.35]) { M.makeTranslation(HX + x, -1.2, z); pm.setMatrixAt(i++, M); } pm.castShadow = true; G.add(pm);
    for (const x of [-2.45, 2.45]) { const r = mesh(new THREE.BoxGeometry(0.12, 0.3, 24), mat("#3a2418", { roughness: 0.9 })); r.position.copy(K(x, 0.7, -2)); G.add(r); } }
  /* quay + containers */
  const conc = mat("#5a5c62", { roughness: 0.95 }); const quay = mesh(new THREE.BoxGeometry(60, 4, 80), conc, false); quay.position.copy(K(-36, -1, -20)); quay.receiveShadow = true; G.add(quay);
  const edge = mesh(new THREE.BoxGeometry(0.3, 0.12, 80), mat("#e8c020", { roughness: 0.6 })); edge.position.copy(K(-6.15, 1.06, -20)); G.add(edge);
  const corrT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? "rgba(0,0,0,0.22)" : "rgba(255,255,255,0.15)"; g.fillRect(i * 8, 0, 4, h); } g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6);
    g.fillStyle = "rgba(60,30,10,0.25)"; for (let i = 0; i < 40; i++) g.fillRect(hash(i) * w, hash(i * 2.3) * h, 3 + 8 * hash(i * 5), 2 + 5 * hash(i * 7)); });
  const COLS = ["#b8322a", "#1e5aa8", "#e07a1e", "#2a8a4a", "#7a7f88", "#c8a020"];
  const slots = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const hgt = 1 + Math.floor(hash(r * 7 + c * 3) * 3); for (let k = 0; k < hgt; k++) slots.push([-9.5 - r * 3.0, 1.0 + 1.3 + k * 2.6, -22 + c * 6.4, hash(r * 11 + c * 5 + k)]); }
  const cI = new THREE.InstancedMesh(new THREE.BoxGeometry(2.44, 2.6, 6.06), mat("#ffffff", { map: corrT, roughness: 0.6, metalness: 0.3 }), slots.length); const M4 = new THREE.Matrix4();
  slots.forEach(([x, y, z, h], i) => { M4.makeTranslation(HX + x, y, z); cI.setMatrixAt(i, M4); cI.setColorAt(i, new THREE.Color(COLS[Math.floor(h * COLS.length)])); }); cI.castShadow = cI.receiveShadow = true; G.add(cI);
  /* gantry crane */
  const yel = mat("#e8b818", { roughness: 0.5, metalness: 0.4 }); const crane = new THREE.Group(); crane.position.copy(K(-8, 1, -30)); G.add(crane);
  for (const [x, z] of [[-6, -2], [-6, 2], [6, -2], [6, 2]]) { const l = mesh(new THREE.BoxGeometry(0.5, 14, 0.5), yel); l.position.set(x, 7, z); crane.add(l); }
  for (const z of [-2, 2]) { const b = mesh(new THREE.BoxGeometry(22, 0.8, 0.6), yel); b.position.set(3, 14.2, z); crane.add(b); }
  const cab = mesh(new THREE.BoxGeometry(2, 1.6, 4.4), mat("#d8d8d0", { roughness: 0.5 })); cab.position.set(1, 13, 0); crane.add(cab);
  const hang = new THREE.Group(); hang.position.set(4, 13, 0); crane.add(hang);
  for (const x of [-0.6, 0.6]) { const c = mesh(new THREE.CylinderGeometry(0.03, 0.03, 5, 6), mat("#222")); c.position.set(x, -2.5, 0); hang.add(c); }
  const hc = mesh(new THREE.BoxGeometry(2.44, 2.6, 6.06), mat("#1e5aa8", { map: corrT, roughness: 0.6, metalness: 0.3 })); hc.position.y = -6.3; hc.rotation.y = PI / 2; hang.add(hc);
  /* bollards + lamps */
  const bolM = mat("#2a2a30", { roughness: 0.4, metalness: 0.6 }); const bollards = [];
  for (const [x, z] of [[1.9, 1.2], [1.9, -4.0], [-1.9, 6], [-1.9, -10]]) { const b = mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.42, 14), bolM, true); b.position.copy(K(x, 1.21, z)); G.add(b); const c = mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 14), bolM); c.position.copy(K(x, 1.44, z)); G.add(c); bollards.push(K(x, 1.32, z)); }
  const lamps = []; for (const [x, z] of [[-2.2, -12], [-2.2, -2], [-2.2, 8], [-8, -16], [-8, 4]]) { const pl = mesh(new THREE.CylinderGeometry(0.07, 0.09, 5.4, 8), mat("#333")); pl.position.copy(K(x, 1 + 2.7, z)); G.add(pl);
    const arm = mesh(new THREE.BoxGeometry(0.9, 0.08, 0.12), mat("#333")); arm.position.copy(K(x + 0.4, 6.3, z)); G.add(arm); const bulb = mesh(new THREE.SphereGeometry(0.18, 12, 8), glow("#ffb050")); bulb.position.copy(K(x + 0.8, 6.15, z)); G.add(bulb);
    const L = new THREE.PointLight("#ffa040", 0, 16, 1.4); L.position.copy(K(x + 0.8, 5.9, z)); scene.add(L); lamps.push({ L, bulb }); }
  const setLamps = (k) => lamps.forEach((l, i) => { l.L.intensity = 18 * k; l.bulb.material.color.set(k > 0.5 ? "#ffb050" : "#5a3a20"); });
  setLamps(1);
  /* skyline across the bay + moon */
  const winT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = "#06080e"; g.fillRect(0, 0, w, h); for (let y = 0; y < 40; y++) for (let x = 0; x < 12; x++) if (hash(x * 13 + y * 7) > 0.55) { g.fillStyle = hash(x + y * 3) > 0.5 ? "#ffd890" : "#a8c8ff"; g.globalAlpha = 0.5 + 0.5 * hash(x * y); g.fillRect(8 + x * 20, 8 + y * 12.5, 10, 6); } });
  for (let i = 0; i < 22; i++) { const w = 6 + 8 * hash(i * 2.2), hh = 12 + 40 * hash(i * 3.7); const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, 6), new THREE.MeshBasicMaterial({ map: winT, color: "#c8c8d8" })); b.position.copy(K(-90 + i * 9 + 3 * hash(i), hh / 2 - 1, -105 - 12 * hash(i * 5))); G.add(b); }
  const moon = new THREE.Mesh(new THREE.CircleGeometry(4, 32), glow("#fff4d8")); moon.position.copy(K(30, 38, -118)); G.add(moon);
  /* speedboat (local: -z = bow) */
  const boat = new THREE.Group(); G.add(boat);
  { const sh = new THREE.Shape(); sh.moveTo(-1.1, 2.0); sh.lineTo(1.1, 2.0); sh.lineTo(1.2, -0.6); sh.quadraticCurveTo(0.9, -2.2, 0, -2.9); sh.quadraticCurveTo(-0.9, -2.2, -1.2, -0.6); sh.closePath();
    const hg = new THREE.ExtrudeGeometry(sh, { depth: 0.75, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3 }); hg.rotateX(PI / 2); hg.translate(0, 0.55, 0);
    const hull = mesh(hg, mat("#c8ccd6", { roughness: 0.3, clearcoat: 1 }), true); boat.add(hull);
    const stripe = mesh(new THREE.BoxGeometry(2.46, 0.14, 3.6), mat("#d8283a", { roughness: 0.3 })); stripe.position.set(0, 0.25, 0.25); boat.add(stripe);
    const inner = mesh(new THREE.BoxGeometry(1.9, 0.1, 3.0), mat("#c8b090", { roughness: 0.8 })); inner.position.set(0, 0.5, 0.6); boat.add(inner);
    const ws = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.5, 0.05), new THREE.MeshPhysicalMaterial({ color: "#a8d8ff", transparent: true, opacity: 0.35, roughness: 0.05 })); ws.position.set(0, 0.85, -0.85); ws.rotation.x = -0.4; boat.add(ws);
    const seatM = mat("#1a1a22", { roughness: 0.6 }); for (const [x, z] of [[-0.5, -0.2], [0.5, -0.2], [0, 1.3]]) { const s = mesh(new THREE.BoxGeometry(0.75, 0.3, 0.7), seatM); s.position.set(x, 0.7, z); boat.add(s); }
    const wheel = mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 20), mat("#222")); wheel.position.set(-0.5, 1.05, -0.65); wheel.rotation.x = -0.9; boat.add(wheel); boat.userData.wheel = wheel;
    const motor = new THREE.Group(); motor.position.set(0, 0.5, 2.1); boat.add(motor); const mb = mesh(new THREE.BoxGeometry(0.45, 0.6, 0.5), mat("#1a1a22", { roughness: 0.3, clearcoat: 1 }), true); mb.position.y = 0.2; motor.add(mb);
    const shaft = mesh(new THREE.BoxGeometry(0.12, 0.9, 0.15), mat("#222")); shaft.position.y = -0.45; motor.add(shaft); const prop = new THREE.Group(); prop.position.set(0, -0.85, 0.12); motor.add(prop);
    for (let i = 0; i < 3; i++) { const b = mesh(new THREE.BoxGeometry(0.06, 0.3, 0.02), mat("#c8ccd8", { metalness: 0.8, roughness: 0.3 })); b.rotation.z = (i * 2 * PI) / 3; b.position.set(Math.sin((i * 2 * PI) / 3) * 0.12, Math.cos((i * 2 * PI) / 3) * 0.12, 0); prop.add(b); }
    boat.userData.motor = motor; boat.userData.prop = prop;
    const nameT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = "#0b0912"; g.font = "italic 900 40px Inter"; g.textAlign = "center"; g.fillText("GETAWAY", w / 2, 46); });
    for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.28), new THREE.MeshBasicMaterial({ map: nameT, transparent: true })); n.position.set(s * 1.24, 0.42, -0.4); n.rotation.y = s * PI / 2; boat.add(n); } }
  boat.position.copy(K(4.6, 0, 0)); boat.userData.cleat = V(0, 0.75, -2.3);
  /* wake foam (instanced flat discs) */
  const NW = 160, wkI = new THREE.InstancedMesh(new THREE.CircleGeometry(0.5, 12), new THREE.MeshBasicMaterial({ color: "#e8f4ff", transparent: true, opacity: 0.3, depthWrite: false }), NW); wkI.frustumCulled = false; G.add(wkI);
  function wake(list, t) {   // list [{p: V (world), k: 0..1 size, age}] -> foam discs lying on the water
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, 0));
    for (let i = 0; i < NW; i++) { const w = list[i]; if (!w || w.k <= 0) { M.makeScale(0, 0, 0); wkI.setMatrixAt(i, M); continue; } const s = w.k; M.compose(V(w.p.x, waveAt(w.p.x - HX, w.p.z, t) + 0.03, w.p.z), Q, V(s, s, s)); wkI.setMatrixAt(i, M); }
    wkI.instanceMatrix.needsUpdate = true; }
  wake([], 0);
  function update(t) {
    const p = wG.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const x = wBase[i], z = wBase[i + 2]; const y = waveAt(x, z, t); p[i + 1] = y; const c = Math.max(0, (y - 0.14) * 4); wCol[i] = 0.55 + c; wCol[i + 1] = 0.75 + c; wCol[i + 2] = 0.85 + c; }
    wG.attributes.position.needsUpdate = true; wG.attributes.color.needsUpdate = true; wG.computeVertexNormals();
    hang.rotation.z = 0.03 * S(t * 0.7); hang.position.x = 4 + 0.2 * S(t * 0.2);
  }
  update(0);
  return { group: G, K, waveAt, update, boat, wake, setLamps, lamps, bollards, crane, water, moon };
}

/* ================= EP124 environment upgrade: makeAquarium — a dark public aquarium hall built around a GIANT TANK (12 x 6 x 5 m):
   front glass with a steel frame, blue water volume + gradient back wall, sand floor with animated caustics (two scrolling Voronoi
   layers), rocks, swaying instanced kelp, coral, three instanced fish SCHOOLS (each fish wags), a procedural SHARK patrolling a
   figure-eight (tail + body wave), rising bubble columns, a GIANT CLAM that opens (setClam) around a glowing golden PEARL, a round
   JELLYFISH tank with pulsing glowing bells, a wavy water surface + a steel CATWALK with railing along the top front edge (deck y 6.15),
   benches, a glowing "FRUIT CITY AQUARIUM" sign. TANK: x -6..6, y 0..6, z -8..-3, water surface WY 5.7; front glass at z -3. ===== */
function makeAquarium(o = {}) {
  const AX = o.x ?? -520000, K = (x, y, z) => V(AX + x, y, z), G = new THREE.Group(); scene.add(G);
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const T = { x0: -6, x1: 6, y0: 0, y1: 6, z0: -8, z1: -3, WY: 5.7 };
  /* hall */
  const floorM = mat("#141a24", { roughness: 0.35, clearcoat: 0.6 }); const fl = mesh(new THREE.PlaneGeometry(40, 30), floorM, false); fl.rotation.x = -PI / 2; fl.position.copy(K(0, 0, 4)); fl.receiveShadow = true; G.add(fl);
  const wallM = mat("#0c1018", { roughness: 0.9 }); for (const [w, h, x, y, z, ry] of [[40, 12, 0, 6, -10.5, 0], [30, 12, -14, 6, 4, PI / 2], [30, 12, 14, 6, 4, -PI / 2]]) { const m_ = mesh(new THREE.PlaneGeometry(w, h), wallM, false); m_.position.copy(K(x, y, z)); m_.rotation.y = ry; G.add(m_); }
  /* caustics texture */
  const causT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, w); const pts = []; for (let i = 0; i < 26; i++) pts.push([hash(i * 3.1) * w, hash(i * 7.7) * w]);
    const id = g.getImageData(0, 0, w, w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { let d1 = 1e9, d2 = 1e9; for (const [px, py] of pts) for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) { const d = Math.hypot(x - px - ox, y - py - oy); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
      const v = Math.max(0, 1 - (d2 - d1) / 7); const i = (y * w + x) * 4; id.data[i] = id.data[i + 1] = id.data[i + 2] = 255 * v * v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); }, false);
  causT.wrapS = causT.wrapT = THREE.RepeatWrapping; causT.repeat.set(3, 1.4); const caus2 = causT.clone(); caus2.needsUpdate = true; caus2.repeat.set(2.3, 1.1);
  /* tank interior */
  const sandM = new THREE.MeshStandardMaterial({ color: "#c8b48a", roughness: 0.95, emissive: "#6ad8ff", emissiveMap: causT, emissiveIntensity: 0.55 });
  const sandG = new THREE.PlaneGeometry(12, 5, 40, 16); sandG.rotateX(-PI / 2); { const p = sandG.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.12 * noise1(p.getX(i) * 0.8) + 0.08 * noise1(p.getZ(i) * 1.3 + 3)); sandG.computeVertexNormals(); }
  const sand = mesh(sandG, sandM, false); sand.position.copy(K(0, 0.15, -5.5)); sand.receiveShadow = true; G.add(sand);
  const sand2 = new THREE.Mesh(sandG, new THREE.MeshBasicMaterial({ map: caus2, color: "#3aa8d8", transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })); sand2.position.copy(K(0, 0.17, -5.5)); G.add(sand2);
  const backT = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2aa8e0"); gr.addColorStop(0.5, "#0c4a80"); gr.addColorStop(1, "#06203a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshBasicMaterial({ map: backT })); back.position.copy(K(0, 3, -7.98)); G.add(back);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(5, 6), new THREE.MeshBasicMaterial({ map: backT, side: THREE.DoubleSide })); sw.position.copy(K(s * 5.98, 3, -5.5)); sw.rotation.y = PI / 2; G.add(sw); }
  const waterM = new THREE.MeshPhysicalMaterial({ color: "#2a8ac8", transparent: true, opacity: 0.18, roughness: 0.1, depthWrite: false, side: THREE.BackSide }); const wv = new THREE.Mesh(new THREE.BoxGeometry(11.9, 5.7, 4.9), waterM); wv.position.copy(K(0, 2.85, -5.5)); G.add(wv);
  const surfG = new THREE.PlaneGeometry(12, 5, 36, 16); surfG.rotateX(-PI / 2); const surfB = surfG.attributes.position.array.slice();
  const surf = new THREE.Mesh(surfG, new THREE.MeshPhysicalMaterial({ color: "#5ac8f0", transparent: true, opacity: 0.55, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })); surf.position.copy(K(0, T.WY, -5.5)); G.add(surf);
  const glassM = new THREE.MeshPhysicalMaterial({ color: "#d8f4ff", transparent: true, opacity: 0.1, roughness: 0.02, clearcoat: 1, depthWrite: false }); const glass = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), glassM); glass.position.copy(K(0, 3, -2.98)); G.add(glass);
  const steel = mat("#3a4250", { metalness: 0.7, roughness: 0.35 });
  for (const [w, h, x, y] of [[12.6, 0.3, 0, 0.15], [12.6, 0.3, 0, 6.05], [0.3, 6.2, -6.15, 3], [0.3, 6.2, 6.15, 3], [0.12, 6, -2, 3], [0.12, 6, 2, 3]]) { const b = mesh(new THREE.BoxGeometry(w, h, 0.3), steel); b.position.copy(K(x, y, -2.9)); G.add(b); }
  /* catwalk on top front edge */
  const grateT = canvasTex(128, 128, (g, w) => { g.fillStyle = "#2a3038"; g.fillRect(0, 0, w, w); g.strokeStyle = "#6a7480"; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, w); g.stroke(); g.beginPath(); g.moveTo(0, i * 16); g.lineTo(w, i * 16); g.stroke(); } }); grateT.wrapS = grateT.wrapT = THREE.RepeatWrapping; grateT.repeat.set(12, 1.4);
  const deck = mesh(new THREE.BoxGeometry(12.6, 0.12, 1.4), mat("#ffffff", { map: grateT, metalness: 0.6, roughness: 0.4 }), true); deck.position.copy(K(0, 6.09, -2.35)); G.add(deck);
  for (let x = -6; x <= 6; x += 1.5) { const p = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6), steel); p.position.copy(K(x, 6.65, -1.7)); G.add(p); }
  const rail = mesh(new THREE.CylinderGeometry(0.035, 0.035, 12.6, 8), mat("#e8b818", { roughness: 0.4 })); rail.rotation.z = PI / 2; rail.position.copy(K(0, 7.15, -1.7)); G.add(rail);
  const ladder = new THREE.Group(); ladder.position.copy(K(6.6, 0, -2.2)); G.add(ladder); for (const s of [-0.25, 0.25]) { const r = mesh(new THREE.CylinderGeometry(0.03, 0.03, 6.2, 6), steel); r.position.set(s, 3.1, 0); ladder.add(r); } for (let y = 0.4; y < 6.2; y += 0.4) { const r = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), steel); r.rotation.z = PI / 2; r.position.set(0, y, 0); ladder.add(r); }
  /* rocks, coral, kelp */
  const rockM = mat("#4a4a58", { roughness: 0.9 }); for (let i = 0; i < 9; i++) { const r = mesh(new THREE.DodecahedronGeometry(0.4 + 0.6 * hash(i * 3.3), 0), rockM, true); r.position.copy(K(-5.3 + 10.6 * hash(i * 1.7), 0.25, -7.4 + 2.6 * hash(i * 2.9))); r.scale.set(1.3, 0.8, 1); r.rotation.y = i; G.add(r); }
  const coralCols = ["#ff6a8a", "#ff9a3a", "#c87aff", "#ffd23a"]; for (let i = 0; i < 14; i++) { const c = mesh(new THREE.ConeGeometry(0.12 + 0.1 * hash(i), 0.5 + 0.7 * hash(i * 5), 7), mat(coralCols[i % 4], { roughness: 0.6, emissive: coralCols[i % 4], emissiveIntensity: 0.15 })); c.position.copy(K(-5.5 + 11 * hash(i * 4.1), 0.45, -7.6 + 3.8 * hash(i * 6.2))); c.rotation.z = 0.3 * (hash(i * 9) - 0.5); G.add(c); }
  const NK = 34, kelpI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 1, 0.04), mat("#3a8a3a", { roughness: 0.7, emissive: "#0a3a1a", side: THREE.DoubleSide }), NK * 6); kelpI.frustumCulled = false; G.add(kelpI);
  const kelpP = []; for (let i = 0; i < NK; i++) kelpP.push([-5.6 + 11.2 * hash(i * 2.3 + 0.5), -7.7 + 2.2 * hash(i * 5.3), 2.5 + 2.6 * hash(i * 7.1), hash(i) * 6]);
  /* fish schools */
  const fishG = new THREE.SphereGeometry(0.12, 10, 6); fishG.scale(0.6, 0.8, 1.6); { const tail = new THREE.ConeGeometry(0.1, 0.16, 4); tail.rotateX(-PI / 2); tail.translate(0, 0, -0.26); }
  const NF = 90, fishI = new THREE.InstancedMesh(fishG, mat("#ffffff", { roughness: 0.4, clearcoat: 0.6 }), NF); fishI.frustumCulled = false; G.add(fishI);
  const finI = new THREE.InstancedMesh(new THREE.ConeGeometry(0.09, 0.16, 4).rotateX(PI / 2), mat("#ffffff", { roughness: 0.5 }), NF); finI.frustumCulled = false; G.add(finI);
  const FC = ["#ffa020", "#ffd23a", "#3ac8ff", "#ff5a8a", "#f4f4f8"]; for (let i = 0; i < NF; i++) { const c = new THREE.Color(FC[Math.floor(i / 30) * 2 % 5]).lerp(new THREE.Color(FC[(i * 7) % 5]), 0.2); fishI.setColorAt(i, c); finI.setColorAt(i, c); }
  /* shark */
  const shark = new THREE.Group(); G.add(shark); const shM = mat("#7a8a9a", { roughness: 0.45, clearcoat: 0.5 }), belly = mat("#e8eef4", { roughness: 0.5 });
  const sb_ = new THREE.Group(); shark.add(sb_); const bdy = mesh(new THREE.SphereGeometry(0.5, 20, 14), shM, true); bdy.scale.set(0.7, 0.75, 2.6); sb_.add(bdy);
  const bel = mesh(new THREE.SphereGeometry(0.48, 16, 10), belly); bel.scale.set(0.66, 0.5, 2.3); bel.position.y = -0.14; sb_.add(bel);
  const dor = mesh(new THREE.ConeGeometry(0.28, 0.7, 4), shM); dor.position.set(0, 0.55, 0.1); dor.rotation.x = -0.4; dor.scale.z = 0.25; sb_.add(dor);
  for (const s of [-1, 1]) { const pf = mesh(new THREE.ConeGeometry(0.22, 0.7, 4), shM); pf.position.set(s * 0.4, -0.15, 0.4); pf.rotation.set(0.3, 0, s * 1.2); pf.scale.z = 0.25; sb_.add(pf); const e = mesh(new THREE.SphereGeometry(0.05, 8, 6), mat("#0a0a0a", { roughness: 0.2 })); e.position.set(s * 0.25, 0.1, 1.05); sb_.add(e); }
  const tailG = new THREE.Group(); tailG.position.z = -1.2; sb_.add(tailG); const tf = mesh(new THREE.ConeGeometry(0.35, 0.9, 4), shM); tf.rotation.x = PI / 2; tf.scale.x = 0.2; tf.position.z = -0.3; tailG.add(tf);
  const tf2 = mesh(new THREE.ConeGeometry(0.22, 0.6, 3), shM); tf2.position.set(0, 0.25, -0.45); tf2.rotation.x = -0.7; tf2.scale.z = 0.25; tailG.add(tf2);
  const grin = mesh(new THREE.TorusGeometry(0.16, 0.02, 6, 16, PI), mat("#2a1a20")); grin.position.set(0, -0.12, 1.1); grin.rotation.x = PI / 2 + 0.3; grin.rotation.z = PI; sb_.add(grin);
  shark.scale.setScalar(1.15);
  /* clam + pearl */
  const clam = new THREE.Group(); clam.position.copy(K(1.6, 0.25, -6.2)); G.add(clam); const shellM = mat("#a8b8c8", { roughness: 0.5, clearcoat: 0.5 });
  const half = (up) => { const g_ = new THREE.SphereGeometry(0.75, 24, 10, 0, PI * 2, 0, PI / 2); const m_ = mesh(g_, shellM, true); m_.scale.set(1, 0.35, 0.85); if (!up) m_.rotation.x = PI; return m_; };
  const lower = half(false); clam.add(lower); const upperP = new THREE.Group(); upperP.position.set(0, 0, -0.6); clam.add(upperP); const upper = half(true); upper.position.z = 0.6; upperP.add(upper);
  const pearl = mesh(new THREE.SphereGeometry(0.2, 20, 14), new THREE.MeshPhysicalMaterial({ color: "#ffd860", roughness: 0.15, metalness: 0.6, clearcoat: 1, emissive: "#ffb020", emissiveIntensity: 0.6 }), true); pearl.position.copy(K(1.6, 0.42, -6.1)); G.add(pearl);
  const pearlL = new THREE.PointLight("#ffd060", 4, 4, 1.5); pearlL.position.copy(K(1.6, 1.0, -5.9)); scene.add(pearlL);
  const setClam = (k) => { upperP.rotation.x = -0.9 * k; };
  setClam(1);
  /* jellyfish tank */
  const jt = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 4.2, 28, 1, true), new THREE.MeshPhysicalMaterial({ color: "#2a1a5a", transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })); jt.position.copy(K(9.2, 2.6, -5)); G.add(jt);
  const jb = mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.5, 28), steel); jb.position.copy(K(9.2, 0.25, -5)); G.add(jb); const jc = mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.3, 28), steel); jc.position.copy(K(9.2, 4.85, -5)); G.add(jc);
  const jellies = []; for (let i = 0; i < 6; i++) { const j = new THREE.Group(); const bell = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 8, 0, PI * 2, 0, PI / 2), new THREE.MeshBasicMaterial({ color: ["#ff7ad8", "#b07aff", "#7ad8ff"][i % 3], transparent: true, opacity: 0.75, toneMapped: false })); j.add(bell);
    for (let k = 0; k < 5; k++) { const tn = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.004, 0.7, 4), new THREE.MeshBasicMaterial({ color: "#ffc8f0", transparent: true, opacity: 0.6, toneMapped: false })); tn.position.set(0.15 * Math.cos(k * 1.26), -0.35, 0.15 * Math.sin(k * 1.26)); j.add(tn); }
    G.add(j); jellies.push(j); }
  const jl = new THREE.PointLight("#c87aff", 6, 6, 1.5); jl.position.copy(K(9.2, 3, -3.4)); scene.add(jl);
  /* bubbles */
  const NB = 60, bubI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshPhysicalMaterial({ color: "#e8f8ff", transparent: true, opacity: 0.6, roughness: 0.05 }), NB); bubI.frustumCulled = false; G.add(bubI);
  /* tank lights + sign + benches */
  const tl1 = new THREE.PointLight("#4ab8ff", 30, 14, 1.3); tl1.position.copy(K(-3, 5, -5.5)); scene.add(tl1); const tl2 = new THREE.PointLight("#4ab8ff", 30, 14, 1.3); tl2.position.copy(K(3, 5, -5.5)); scene.add(tl2);
  const hallL = new THREE.PointLight("#2a6aa8", 14, 22, 1.2); hallL.position.copy(K(0, 4, 2)); scene.add(hallL);
  const sgT = canvasTex(1024, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = "italic 900 92px Inter"; g.textAlign = "center"; g.shadowColor = "#3ad8ff"; g.shadowBlur = 24; g.fillStyle = "#bff4ff"; g.fillText("FRUIT CITY AQUARIUM", w / 2, 100); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.25), new THREE.MeshBasicMaterial({ map: sgT, transparent: true, toneMapped: false })); sg.position.copy(K(0, 9.0, -10.4)); G.add(sg);
  for (const x of [-3.5, 3.5]) { const b = mesh(new THREE.BoxGeometry(2.6, 0.45, 0.6), mat("#2a3040", { roughness: 0.6 }), true); b.position.copy(K(x, 0.3, 3.2)); G.add(b); }
  /* update */
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S3 = V(1, 1, 1);
  const sharkAt = (t) => { const a = t * 0.42; return K(3.8 * Math.sin(a), 2.6 + 0.5 * Math.sin(a * 2 + 1), -5.6 + 1.1 * Math.sin(a * 2)); };
  function update(t) {
    causT.offset.set(t * 0.05, t * 0.03); caus2.offset.set(-t * 0.04, t * 0.05);
    const sp = surfG.attributes.position.array; for (let i = 0; i < sp.length; i += 3) sp[i + 1] = 0.05 * S(surfB[i] * 1.4 + t * 1.6) + 0.04 * S(surfB[i + 2] * 1.9 - t * 1.2); surfG.attributes.position.needsUpdate = true; surfG.computeVertexNormals();
    let n = 0; kelpP.forEach(([x, z, h, ph]) => { const segs = 6; let px = x, py = 0.2, pz = z, ang = 0; for (let s = 0; s < segs; s++) { const sl = h / segs; ang += 0.12 * S(t * 0.9 + ph + s * 0.6); E.set(0.08 * S(t * 0.7 + ph), ph, ang); Q.setFromEuler(E); M.compose(K(px, py + sl / 2, pz), Q, V(1, sl, 1)); kelpI.setMatrixAt(n++, M); px += Math.sin(-ang) * sl * 0.9; py += Math.cos(ang) * sl; } });
    kelpI.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NF; i++) { const sch = Math.floor(i / 30), j = i % 30; const a = t * (0.35 + 0.12 * sch) + sch * 2.1 + 0.08 * j; const cx = 4.0 * Math.sin(a + sch), cy = 1.4 + sch * 1.3 + 0.4 * Math.sin(a * 1.7 + j), cz = -5.5 + 1.3 * Math.cos(a * 1.3 + sch);
      const ox = 0.5 * (hash(j * 3.1) - 0.5) * 2, oy = 0.35 * (hash(j * 5.7) - 0.5) * 2, oz = 0.5 * (hash(j * 7.3) - 0.5) * 2;
      const nx = 4.0 * Math.cos(a + sch), nz = -1.3 * 1.3 * Math.sin(a * 1.3 + sch); const yaw = Math.atan2(nx, nz);
      E.set(0, yaw + 0.25 * S(t * 12 + j), 0); Q.setFromEuler(E); const p = K(cx + ox, cy + oy, cz + oz); M.compose(p, Q, S3); fishI.setMatrixAt(i, M);
      const tp = p.clone().add(V(-Math.sin(yaw) * 0.26, 0, -Math.cos(yaw) * 0.26)); E.set(0, yaw - 0.5 * S(t * 12 + j), 0); Q.setFromEuler(E); M.compose(tp, Q, S3); finI.setMatrixAt(i, M); }
    fishI.instanceMatrix.needsUpdate = true; finI.instanceMatrix.needsUpdate = true;
    const p0 = sharkAt(t), p1 = sharkAt(t + 0.05); shark.position.copy(p0); shark.lookAt(p1); tailG.rotation.y = 0.45 * S(t * 3.2); sb_.rotation.y = 0.06 * S(t * 3.2 + 1);
    jellies.forEach((j, i) => { const ph = i * 1.7, pulse = 0.5 + 0.5 * S(t * 2.2 + ph); j.position.copy(K(9.2 + 0.6 * S(i * 2.1 + t * 0.2), 1.2 + ((t * 0.25 + i * 0.55) % 3.2), -5 + 0.6 * C(i * 3.3 + t * 0.2))); j.children[0].scale.set(1 + 0.18 * pulse, 1 - 0.25 * pulse, 1 + 0.18 * pulse); });
    for (let i = 0; i < NB; i++) { const col = i % 3, x = [-4.2, 0.2, 4.6][col], h = ((t * (0.7 + 0.3 * hash(i)) + hash(i * 3.3) * 6) % 5.5); M.compose(K(x + 0.1 * S(t * 3 + i), 0.3 + h, -6.6 + 0.2 * hash(i * 7)), Q.identity(), V(1, 1, 1).multiplyScalar(0.6 + 0.8 * hash(i * 5))); bubI.setMatrixAt(i, M); }
    bubI.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { group: G, K, T, setClam, clam, pearl, pearlL, shark, sharkAt, update, glass, surf, lights: [tl1, tl2, hallL] };
}

/* EP127 environment upgrade: SKY OVER FRUIT CITY + HOT AIR BALLOON. makeSkyCity({x}) -> {group, K, balloon, tower, setDeflate(k), update(t), sun}.
   A gradient sky dome (sunset: deep blue -> violet -> orange at the horizon) with a low sun disc and a glow, ~40 instanced cloud
   clusters drifting at 18-70 m, a city of ~1300 instanced towers on a 14 m grid (radius ~300 m, heights 6-46 m, lit window texture),
   and in the middle the FRUIT PD tower (12 x 34 x 12, roof at y 34, parapet, rooftop sign facing -z, red/blue light bar) with a
   fenced courtyard (plaza at z -10..-28, x -14..14). The balloon: striped lathe envelope (r 4.2, ~9 m), 8 ropes, a wicker basket
   (2.4 x 1.1 x 2.4, floor at local y 0.12, open top) and a burner with a flame + point light; balloon.userData = {env, basket, flame,
   flameL, ropes}. setDeflate(k 0..1) crumples and shrinks the envelope (k=1: flat rag). Put the whole balloon group anywhere. */
function makeSkyCity(o = {}) {
  const BX = o.x ?? -560000, K = (x, y, z) => V(BX + x, y, z), G = new THREE.Group(); scene.add(G);
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  /* sky dome + sun */
  const skyT = canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0e1840"); gr.addColorStop(0.35, "#3a2c78"); gr.addColorStop(0.55, "#a8507a"); gr.addColorStop(0.68, "#ff9a5a"); gr.addColorStop(0.76, "#ffd08a"); gr.addColorStop(1, "#5a3a5a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, toneMapped: false })); dome.position.copy(K(0, -60, 0)); G.add(dome);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(38, 40), new THREE.MeshBasicMaterial({ color: "#ffe2a0", fog: false, toneMapped: false })); sun.position.copy(K(-120, 70, 820)); sun.lookAt(K(0, 30, 0)); G.add(sun);
  const sg = new THREE.Mesh(new THREE.CircleGeometry(150, 40), new THREE.MeshBasicMaterial({ fog: false, transparent: true, depthWrite: false, toneMapped: false, map: canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, "rgba(255,210,140,0.75)"); r.addColorStop(1, "rgba(255,150,90,0)"); g.fillStyle = r; g.fillRect(0, 0, w, w); }) }));
  sg.position.copy(sun.position).add(V(0, 0, 2)); sg.lookAt(K(0, 30, 0)); G.add(sg);
  /* clouds */
  const cl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: "#ffe6f0", emissive: "#ff9a8a", emissiveIntensity: 0.25, roughness: 1, flatShading: false }), 40 * 9);
  const CL = []; let ci = 0;
  for (let i = 0; i < 40; i++) { const a = hash(i * 3.3) * PI * 2, r = 60 + 380 * hash(i * 7.7), cx = Math.cos(a) * r, cz = Math.sin(a) * r, cy = 18 + 55 * hash(i * 1.9), sc = 4 + 7 * hash(i * 5.1);
    for (let j = 0; j < 9; j++) CL.push({ i: ci++, c: [cx, cy, cz], o: [(hash(i * 9 + j) - 0.5) * sc * 3.2, (hash(i * 13 + j) - 0.3) * sc * 0.8, (hash(i * 17 + j) - 0.5) * sc * 1.6], s: sc * (0.6 + 0.6 * hash(i * 21 + j)) }); }
  G.add(cl);
  /* city */
  const winT = canvasTex(64, 128, (g, w, h) => { g.fillStyle = "#2a2440"; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 4; x++) { const on = hash(x * 7 + y * 13) > 0.45; g.fillStyle = on ? (hash(x + y * 5) > 0.5 ? "#ffd890" : "#ffb070") : "#1a1830"; g.fillRect(4 + x * 15, 3 + y * 8, 10, 5); } });
  winT.wrapS = winT.wrapT = THREE.RepeatWrapping;
  const bM = new THREE.MeshStandardMaterial({ map: winT, emissive: "#ffffff", emissiveMap: winT, emissiveIntensity: 0.55, roughness: 0.8 });
  const cells = []; for (let gx = -22; gx <= 22; gx++) for (let gz = -22; gz <= 22; gz++) { const x = gx * 14, z = gz * 14; const d = Math.hypot(x, z); if (d > 310 || (Math.abs(x) < 22 && z > -40 && z < 16)) continue; cells.push([x + (hash(gx * 3 + gz * 7) - 0.5) * 3, z + (hash(gx * 5 - gz * 3) - 0.5) * 3, 6 + 40 * Math.pow(hash(gx * 11 + gz * 17), 1.6) * (1 - 0.5 * d / 310), 7 + 4 * hash(gx + gz * 31)]); }
  const city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), bM, cells.length); const M4 = new THREE.Matrix4();
  cells.forEach(([x, z, h, w], i) => { M4.compose(K(x, h / 2, z), new THREE.Quaternion(), V(w, h, w)); city.setMatrixAt(i, M4); }); city.receiveShadow = true; G.add(city);
  const ground = mesh(new THREE.PlaneGeometry(900, 900), mat("#3a3448", { roughness: 0.95 })); ground.rotation.x = -PI / 2; ground.position.copy(K(0, 0, 0)); ground.receiveShadow = true; G.add(ground);
  /* FRUIT PD tower + courtyard */
  const tower = new THREE.Group(); tower.position.copy(K(0, 0, 0)); G.add(tower);
  const twT = canvasTex(128, 512, (g, w, h) => { g.fillStyle = "#1c2a48"; g.fillRect(0, 0, w, h); for (let y = 0; y < 34; y++) for (let x = 0; x < 6; x++) { g.fillStyle = hash(x * 3 + y * 11) > 0.35 ? "#bfe0ff" : "#20304a"; g.fillRect(6 + x * 20, 4 + y * 15, 14, 9); } });
  const tw = mesh(new THREE.BoxGeometry(12, 34, 12), new THREE.MeshStandardMaterial({ map: twT, emissive: "#ffffff", emissiveMap: twT, emissiveIntensity: 0.35, roughness: 0.6 }), true); tw.position.y = 17; tower.add(tw);
  const roofM = mat("#4a4e5a", { roughness: 0.8 });
  const roof = mesh(new THREE.BoxGeometry(12.4, 0.3, 12.4), roofM, true); roof.position.y = 34.15; tower.add(roof);
  for (const [w, d, x, z] of [[12.4, 0.3, 0, -6.05], [12.4, 0.3, 0, 6.05], [0.3, 12.4, -6.05, 0], [0.3, 12.4, 6.05, 0]]) { const p = mesh(new THREE.BoxGeometry(w, 0.9, d), roofM, true); p.position.set(x, 34.75, z); tower.add(p); }
  const sgT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = "#0b0b18"; g.fillRect(0, 0, w, h); g.strokeStyle = "#5ab8ff"; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#5ab8ff"; g.font = "italic 900 84px Inter"; g.textAlign = "center"; g.fillText("FRUIT PD", w / 2, 94); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial({ map: sgT, toneMapped: false, side: THREE.DoubleSide })); sign.position.set(0, 37.0, 5.6); sign.rotation.y = PI; tower.add(sign);
  for (const s of [-1, 1]) { const lg = mesh(new THREE.BoxGeometry(0.15, 2.0, 0.15), mat("#333")); lg.position.set(s * 3.6, 35.6, 5.6); tower.add(lg); }
  const sign2 = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.2), new THREE.MeshBasicMaterial({ map: sgT, toneMapped: false })); sign2.position.set(0, 8, -6.05); sign2.rotation.y = PI; tower.add(sign2);
  const lbR = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.4), glow("#ff2a3a")), lbB = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.4), glow("#2a6aff")); lbR.position.set(-0.35, 34.5, 2); lbB.position.set(0.35, 34.5, 2); tower.add(lbR, lbB);
  const plaza = mesh(new THREE.PlaneGeometry(28, 20), mat("#7a7486", { roughness: 0.85, map: canvasTex(256, 256, (g, w) => { g.fillStyle = "#8a8496"; g.fillRect(0, 0, w, w); g.strokeStyle = "#6a6476"; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, w); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } }) })); plaza.rotation.x = -PI / 2; plaza.position.set(0, 0.02, -16); plaza.receiveShadow = true; tower.add(plaza);
  const fM = mat("#2a2e3a", { metalness: 0.6, roughness: 0.4 });
  for (let i = 0; i <= 28; i++) for (const [x, z] of [[-14 + i, -26], [-14, -6 - i * 20 / 28], [14, -6 - i * 20 / 28]]) { const b = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 5), fM); b.position.set(x, 0.8, z); tower.add(b); }
  for (const [a, b] of [[V(-14, 1.55, -26), V(14, 1.55, -26)], [V(-14, 1.55, -26), V(-14, 1.55, -6)], [V(14, 1.55, -26), V(14, 1.55, -6)]]) { const d = b.clone().sub(a); const r = mesh(new THREE.BoxGeometry(Math.abs(d.x) + 0.08, 0.08, Math.abs(d.z) + 0.08), fM); r.position.copy(a).add(b).multiplyScalar(0.5); tower.add(r); }
  const lampL = []; for (const [x, z] of [[-10, -12], [10, -12], [-10, -22], [10, -22]]) { const p = mesh(new THREE.CylinderGeometry(0.08, 0.1, 4, 8), fM); p.position.set(x, 2, z); tower.add(p); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), glow("#ffe0a0")); hd.position.set(x, 4.1, z); tower.add(hd); const l = new THREE.PointLight("#ffd8a0", 12, 14, 1.6); l.position.set(x, 3.9, z); tower.add(l); lampL.push(l); }
  /* the balloon */
  const balloon = new THREE.Group(); scene.add(balloon);
  const stT = canvasTex(512, 256, (g, w, h) => { const c = ["#ff3a4a", "#ffd23a", "#ff3a4a", "#3ab8ff", "#ffd23a", "#ff3a4a", "#ffffff", "#3ab8ff"]; for (let i = 0; i < 16; i++) { g.fillStyle = c[i % 8]; g.fillRect((i * w) / 16, 0, w / 16 + 1, h); } g.fillStyle = "rgba(0,0,0,0.12)"; for (let i = 0; i < 16; i++) g.fillRect((i * w) / 16, 0, 2, h); });
  const prof = []; for (let i = 0; i <= 24; i++) { const u = i / 24; const y = -4.6 + 9.4 * u; const r = u < 0.15 ? 0.7 + (u / 0.15) * 1.6 : 4.2 * Math.sin(PI * Math.min(1, (u - 0.15) / 0.85 * 0.62 + 0.38)) * (u > 0.9 ? Math.sqrt(Math.max(0, (1 - u) / 0.1)) : 1); prof.push(new THREE.Vector2(Math.max(0.01, r), y)); }
  const envG = new THREE.LatheGeometry(prof, 40); const env0 = envG.attributes.position.array.slice();
  const env = mesh(envG, new THREE.MeshStandardMaterial({ map: stT, roughness: 0.55, side: THREE.DoubleSide }), true); env.position.y = 9.6; balloon.add(env);
  const wkT = canvasTex(128, 64, (g, w, h) => { g.fillStyle = "#a8743a"; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) { g.fillStyle = (x + y) % 2 ? "#8a5a2a" : "#c08a4a"; g.fillRect(x * 8, y * 8, 8, 7); } });
  const basket = new THREE.Group(); balloon.add(basket); const wk = mat("#ffffff", { map: wkT, roughness: 0.9 });
  const bf = mesh(new THREE.BoxGeometry(2.4, 0.12, 2.4), wk, true); bf.position.y = 0.06; basket.add(bf);
  for (const [w, d, x, z] of [[2.4, 0.1, 0, -1.15], [2.4, 0.1, 0, 1.15], [0.1, 2.4, -1.15, 0], [0.1, 2.4, 1.15, 0]]) { const s_ = mesh(new THREE.BoxGeometry(w, 1.1, d), wk, true); s_.position.set(x, 0.55, z); basket.add(s_); const rim = mesh(new THREE.BoxGeometry(w + 0.08, 0.1, d + 0.08), mat("#6a4422", { roughness: 0.8 })); rim.position.set(x, 1.12, z); basket.add(rim); }
  const ropes = []; const rM = new THREE.LineBasicMaterial({ color: "#3a2a1a" });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; const g_ = new THREE.BufferGeometry().setFromPoints([V(Math.cos(a) * 1.1, 1.1, Math.sin(a) * 1.1), V(Math.cos(a) * 2.0, 5.6, Math.sin(a) * 2.0)]); const l = new THREE.Line(g_, rM); balloon.add(l); ropes.push(l); }
  const burner = mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.4, 14), mat("#8a8e98", { metalness: 0.9, roughness: 0.3 })); burner.position.y = 3.6; balloon.add(burner);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2 + PI / 4; const st = mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 5), mat("#555")); st.position.set(Math.cos(a) * 0.6, 2.4, Math.sin(a) * 0.6); st.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); balloon.add(st); }
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.4, 14, 1, true), new THREE.MeshBasicMaterial({ color: "#ffb03a", transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false, side: THREE.DoubleSide })); flame.position.y = 4.5; balloon.add(flame);
  const flameL = new THREE.PointLight("#ffa040", 30, 14, 1.4); flameL.position.y = 4.4; balloon.add(flameL);
  balloon.userData = { env, basket, flame, flameL, ropes, burner };
  const setDeflate = (k) => { const p = envG.attributes.position; for (let i = 0; i < p.count; i++) { const x = env0[i * 3], y = env0[i * 3 + 1], z = env0[i * 3 + 2]; const a = Math.atan2(z, x);
      const wr = 1 + k * (0.35 * Math.sin(a * 7 + y * 0.9) + 0.2 * Math.sin(a * 13 - y * 1.7)); const sq = 1 - 0.78 * k; const sy = 1 - 0.55 * k;
      p.setXYZ(i, x * sq * wr, y * sy - 2.5 * k * Math.max(0, 1 - Math.hypot(x, z) / 4.2), z * sq * wr); } p.needsUpdate = true; envG.computeVertexNormals(); };
  const update = (t) => { CL.forEach((c) => { M4.compose(K(c.c[0] + c.o[0] + t * 1.2, c.c[1] + c.o[1], c.c[2] + c.o[2]), new THREE.Quaternion(), V(c.s, c.s * 0.6, c.s)); cl.setMatrixAt(c.i, M4); }); cl.instanceMatrix.needsUpdate = true;
    const fl = 0.85 + 0.15 * Math.sin(t * 31) * Math.sin(t * 17.3); flame.scale.set(fl, 0.8 + 0.4 * fl, fl); flameL.intensity = 30 * fl;
    const bl = ((t * 2) % 1) < 0.5; lbR.material.color.set(bl ? "#ff2a3a" : "#3a0a10"); lbB.material.color.set(bl ? "#0a1a40" : "#2a6aff"); };
  update(0);
  return { group: G, K, balloon, tower, sign, setDeflate, update, sun, lampL };
}

/* ---------- EP130: makeSewer — round brick sewer tunnel along -z with a murky flowing water channel, two walkways, rusty pipes,
   caged wall lamps, three manhole shafts (real holes cut in the vault, ladders, daylight shafts) and a small room above the
   last shaft (o.room: tiled lobby with a desk). Returns {group, K, R (radius), CY (vault centre y), WY (water y), MH (manhole
   [x,z] list), lid, setLid(k), roomY, mkRat(), lamps, update(t)}. Characters stand on the walkways (y 0, x ±1.5..2.5). ---------- */
function makeSewer(o = {}) {
  const AX = o.x ?? -600000, K = (x, y, z) => V(AX + x, y, z), G = new THREE.Group(); scene.add(G);
  const R = 3.0, CY = 1.6, Z0 = 14, Z1 = -36, LEN = Z0 - Z1, WY = -0.45, MH = o.mh || [[1.95, -6], [1.95, -16], [1.95, -26]], HR = 0.5, roomY = 7.0;
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  /* brick texture */
  const brickT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#2a2420"; g.fillRect(0, 0, w, w);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) { const x = c * 52 + (r % 2) * 26 - 26, y = r * 32, h_ = hash(r * 13.1 + c * 3.7); g.fillStyle = `hsl(${14 + 10 * h_},${32 + 20 * h_}%,${26 + 14 * hash(r + c * 9.1)}%)`; g.fillRect(x + 2, y + 2, 48, 28); }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(40,70,30,${0.15 + 0.25 * hash(i * 4.1)})`; g.beginPath(); g.arc(hash(i) * w, hash(i * 2.3) * w, 6 + 18 * hash(i * 5.5), 0, PI * 2); g.fill(); } });
  brickT.wrapS = brickT.wrapT = THREE.RepeatWrapping; brickT.repeat.set(10, LEN / 2);
  const brickM = mat("#ffffff", { map: brickT, roughness: 0.85, side: THREE.BackSide });
  /* vault: open cylinder along z with the manhole holes cut out */
  { let cg = new THREE.CylinderGeometry(R, R, LEN, 48, Math.round(LEN * 2), true); cg.rotateX(PI / 2); cg.translate(0, CY, (Z0 + Z1) / 2); cg = cg.toNonIndexed();
    const p = cg.attributes.position, uv = cg.attributes.uv, nrm = cg.attributes.normal, keep = []; for (let i = 0; i < p.count; i += 3) { let cx = 0, cy = 0, cz = 0; for (let j = 0; j < 3; j++) { cx += p.getX(i + j) / 3; cy += p.getY(i + j) / 3; cz += p.getZ(i + j) / 3; }
      if (cy > CY + 1.5 && MH.some(([mx, mz]) => Math.hypot(cx - mx, cz - mz) < HR)) continue; keep.push(i); }
    const ng = new THREE.BufferGeometry(), P = new Float32Array(keep.length * 9), U = new Float32Array(keep.length * 6), N = new Float32Array(keep.length * 9);
    keep.forEach((i, k) => { for (let j = 0; j < 3; j++) { P.set([p.getX(i + j), p.getY(i + j), p.getZ(i + j)], k * 9 + j * 3); N.set([nrm.getX(i + j), nrm.getY(i + j), nrm.getZ(i + j)], k * 9 + j * 3); U.set([uv.getX(i + j), uv.getY(i + j)], k * 6 + j * 2); } });
    ng.setAttribute("position", new THREE.BufferAttribute(P, 3)); ng.setAttribute("normal", new THREE.BufferAttribute(N, 3)); ng.setAttribute("uv", new THREE.BufferAttribute(U, 2));
    const vault = mesh(ng, brickM, false); vault.position.copy(K(0, 0, 0)); vault.receiveShadow = true; G.add(vault); }
  /* end walls */
  for (const z of [Z0, Z1]) { const d = mesh(new THREE.CircleGeometry(R, 40), mat("#1a1612", { roughness: 0.9, side: THREE.DoubleSide }), false); d.position.copy(K(0, CY, z)); G.add(d); }
  { const gr = new THREE.Group(); gr.position.copy(K(0, -0.2, Z1 + 0.05)); G.add(gr); const gm = mat("#3a3632", { metalness: 0.7, roughness: 0.5 });   // drain grate at the far end
    for (let x = -1.4; x <= 1.4; x += 0.2) { const b = mesh(new THREE.BoxGeometry(0.05, 2.0, 0.05), gm); b.position.set(x, 0.4, 0); gr.add(b); } const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2), glow("#3a5a30")); gl.position.set(0, 0.4, -0.02); gr.add(gl); }
  /* walkways + channel */
  const conc = canvasTex(128, 128, (g, w) => { g.fillStyle = "#4a4640"; g.fillRect(0, 0, w, w); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${hash(i) > 0.5 ? 255 : 0},${hash(i) > 0.5 ? 255 : 0},${hash(i) > 0.5 ? 255 : 0},0.06)`; g.fillRect(hash(i * 3.3) * w, hash(i * 7.1) * w, 3, 3); } g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 2); g.lineTo(w, 2); g.stroke(); });
  conc.wrapS = conc.wrapT = THREE.RepeatWrapping; conc.repeat.set(1, LEN);
  const concM = mat("#ffffff", { map: conc, roughness: 0.75, clearcoat: 0.3 });
  for (const s of [-1, 1]) { const wk = mesh(new THREE.BoxGeometry(1.4, 1.2, LEN), concM, false); wk.position.copy(K(s * 2.25, -0.6, (Z0 + Z1) / 2)); wk.receiveShadow = true; G.add(wk);
    const ed = mesh(new THREE.BoxGeometry(0.1, 0.06, LEN), mat("#c8a020", { roughness: 0.5 }), false); ed.position.copy(K(s * 1.58, 0.01, (Z0 + Z1) / 2)); G.add(ed); }
  const bed = mesh(new THREE.BoxGeometry(3.2, 0.2, LEN), mat("#1a2016", { roughness: 0.9 }), false); bed.position.copy(K(0, -1.2, (Z0 + Z1) / 2)); G.add(bed);
  const flowT = canvasTex(128, 512, (g, w, h) => { g.fillStyle = "#808080"; g.fillRect(0, 0, w, h); for (let i = 0; i < 140; i++) { const x = hash(i * 1.7) * w, y = hash(i * 2.9) * h, l = 20 + 70 * hash(i * 4.3); g.strokeStyle = `rgba(255,255,255,${0.1 + 0.25 * hash(i * 6.1)})`; g.lineWidth = 1 + 2 * hash(i); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4 * (hash(i * 8) - 0.5), y + l); g.stroke(); } });
  flowT.wrapS = flowT.wrapT = THREE.RepeatWrapping; flowT.repeat.set(2, LEN / 6);
  const water = mesh(new THREE.PlaneGeometry(3.0, LEN, 12, Math.round(LEN)), new THREE.MeshPhysicalMaterial({ color: "#4a6a34", map: flowT, roughness: 0.08, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.92, emissive: "#0e1a08" }), false);
  water.rotation.x = -PI / 2; water.position.copy(K(0, WY, (Z0 + Z1) / 2)); G.add(water); const wB = water.geometry.attributes.position.array.slice();
  /* pipes */
  const pipeM = [mat("#7a4a2a", { metalness: 0.6, roughness: 0.55 }), mat("#4a5a4a", { metalness: 0.5, roughness: 0.6 })];
  for (const [x, y, r, m_] of [[-2.62, 1.0, 0.14, 0], [-2.5, 1.45, 0.09, 1], [2.62, 1.15, 0.12, 1], [2.25, 2.9, 0.1, 0]]) { const p_ = mesh(new THREE.CylinderGeometry(r, r, LEN, 12), pipeM[m_]); p_.rotation.x = PI / 2; p_.position.copy(K(x, y, (Z0 + Z1) / 2)); G.add(p_);
    for (let z = Z1 + 2; z < Z0; z += 5) { const cl = mesh(new THREE.TorusGeometry(r + 0.02, 0.025, 6, 14), mat("#2a2a2a", { metalness: 0.8, roughness: 0.4 })); cl.position.copy(K(x, y, z)); G.add(cl); } }
  /* outflow pipes pouring into the channel */
  const pours = []; for (const [s, z] of [[-1, 2], [1, -11], [-1, -21]]) { const op = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.6, 16, 1, true), mat("#3a3a36", { metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide })); op.rotation.z = PI / 2; op.position.copy(K(s * 1.75, -0.15, z)); G.add(op);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.4, 10, 1, true), new THREE.MeshBasicMaterial({ color: "#8aa86a", map: flowT, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })); st.position.copy(K(s * 1.48, -0.33, z)); G.add(st); pours.push(st); }
  /* caged lamps */
  const lamps = [];
  for (const [s, z] of [[1, 9], [-1, 2], [1, -5], [-1, -12], [1, -19], [-1, -24], [1, -31]]) { const lg = new THREE.Group(); lg.position.copy(K(s * 2.55, 2.5, z)); G.add(lg);
    const b = mesh(new THREE.SphereGeometry(0.11, 12, 8), glow("#ffc070")); b.position.x = -s * 0.15; lg.add(b); const cage = mesh(new THREE.SphereGeometry(0.17, 8, 6), new THREE.MeshStandardMaterial({ color: "#2a2a2a", wireframe: true })); cage.position.x = -s * 0.15; lg.add(cage);
    const br = mesh(new THREE.BoxGeometry(0.2, 0.05, 0.05), mat("#2a2a2a")); br.position.x = -s * 0.05; lg.add(br);
    const L_ = new THREE.PointLight("#ffb060", 9, 11, 1.6); L_.position.copy(K(s * 2.25, 2.4, z)); scene.add(L_); lamps.push(L_); }
  /* manhole shafts with ladders and daylight */
  const steel = mat("#5a5048", { metalness: 0.6, roughness: 0.5 }), shafts = [];
  MH.forEach(([mx, mz], i) => { const top = i === MH.length - 1 && o.room ? roomY : roomY - 0.3;
    const yb = CY + Math.sqrt(Math.max(0, R * R - mx * mx)) - 0.6;
    const sh = mesh(new THREE.CylinderGeometry(HR + 0.02, HR + 0.02, top - yb, 20, 1, true), mat("#ffffff", { map: brickT, roughness: 0.9, side: THREE.BackSide }), false); sh.position.copy(K(mx, (yb + top) / 2, mz)); G.add(sh);
    const ld = new THREE.Group(); ld.position.copy(K(mx + 0.38, 0, mz)); G.add(ld); for (const s of [-0.18, 0.18]) { const r = mesh(new THREE.CylinderGeometry(0.025, 0.025, top, 6), steel); r.position.set(0, top / 2, s); ld.add(r); } for (let y = 0.35; y < top; y += 0.32) { const r = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 6), steel); r.rotation.x = PI / 2; r.position.set(0, y, 0); ld.add(r); }
    if (!(i === MH.length - 1 && o.room)) { const cap = mesh(new THREE.CircleGeometry(HR, 24), glow("#c8d8e8")); cap.rotation.x = PI / 2; cap.position.copy(K(mx, top, mz)); G.add(cap);
      for (let k = 0; k < 6; k++) { const hole = mesh(new THREE.CircleGeometry(0.05, 8), glow("#ffffff")); hole.rotation.x = PI / 2; hole.position.copy(K(mx + 0.25 * C(k), top - 0.01, mz + 0.25 * S(k))); G.add(hole); }
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(HR * 0.9, 1.1, top + 0.4, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#c8e0ff", transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.position.copy(K(mx, (top - 0.4) / 2, mz)); G.add(beam); }
    const pool = mesh(new THREE.CircleGeometry(0.9, 24), new THREE.MeshBasicMaterial({ color: "#a8c0d8", transparent: true, opacity: 0.12, depthWrite: false })); pool.rotation.x = -PI / 2; pool.position.copy(K(mx - 0.2, 0.015, mz)); G.add(pool);
    const num = canvasTex(128, 128, (g, w) => { g.fillStyle = "#e8e0c8"; g.fillRect(0, 0, w, w); g.fillStyle = "#2a2420"; g.font = "900 80px Inter"; g.textAlign = "center"; g.fillText("M" + (i + 1), w / 2, 92); });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshStandardMaterial({ map: num, roughness: 0.7 })); pl.position.copy(K(R * 0.86, 1.9, mz + 0.8)); pl.rotation.y = -PI / 2; G.add(pl);
    shafts.push(sh); });
  /* room above the last manhole */
  let lid = null, roomL = null; const room = new THREE.Group(); G.add(room);
  if (o.room) { const [mx, mz] = MH[MH.length - 1], RX = mx - 1.0, RZ = mz;
    const tileT = canvasTex(128, 128, (g, w) => { g.fillStyle = "#c8ccd4"; g.fillRect(0, 0, w, w); g.fillStyle = "#9aa0ac"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32); g.strokeStyle = "#6a707c"; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, w); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } });
    tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(4, 4);
    const fm = mat("#ffffff", { map: tileT, roughness: 0.35, clearcoat: 0.5 }), W_ = 9, hw = W_ / 2;
    for (const [w, d, x, z] of [[W_, hw - HR, 0, -(hw + HR) / 2], [W_, hw - HR, 0, (hw + HR) / 2], [hw - HR, 2 * HR, -(hw + HR) / 2, 0], [hw - HR, 2 * HR, (hw + HR) / 2, 0]]) { const f = mesh(new THREE.BoxGeometry(w, 0.3, d), fm, false); f.position.copy(K(mx + x, roomY - 0.15, mz + z)); f.receiveShadow = true; room.add(f); }
    const wm = mat("#3a5a8a", { roughness: 0.8 }), wm2 = mat("#e8e4dc", { roughness: 0.85 });
    for (const [w, h, x, z, ry, m_] of [[W_, 4, 0, -hw, 0, wm], [W_, 4, -hw, 0, PI / 2, wm2], [W_, 4, hw, 0, -PI / 2, wm2], [W_, 4, 0, hw, PI, wm2]]) { const wl = mesh(new THREE.PlaneGeometry(w, h), m_, false); wl.position.copy(K(mx + x, roomY + 2, mz + z)); wl.rotation.y = ry; room.add(wl); }
    const ceil = mesh(new THREE.PlaneGeometry(W_, W_), mat("#d8d8d8"), false); ceil.rotation.x = PI / 2; ceil.position.copy(K(mx, roomY + 4, mz)); room.add(ceil);
    const sign = canvasTex(512, 128, (g, w, h) => { g.fillStyle = "#0e1a3a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd23a"; g.font = "900 64px Inter"; g.textAlign = "center"; g.fillText("FRUIT PD", w / 2, 70); g.fillStyle = "#ffffff"; g.font = "700 30px Inter"; g.fillText("FRONT DESK • PLEASE WAIT", w / 2, 112); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshBasicMaterial({ map: sign, toneMapped: false })); sg.position.copy(K(mx, roomY + 2.9, mz - hw + 0.03)); room.add(sg);
    const desk = mesh(new THREE.BoxGeometry(2.6, 1.0, 0.9), mat("#6a4a2a", { roughness: 0.55, clearcoat: 0.4 })); desk.position.copy(K(mx - 0.2, roomY + 0.5, mz - 2.4)); room.add(desk);
    const top_ = mesh(new THREE.BoxGeometry(2.7, 0.06, 1.0), mat("#2a2a30", { roughness: 0.3 })); top_.position.copy(K(mx - 0.2, roomY + 1.03, mz - 2.4)); room.add(top_);
    const mon = mesh(new THREE.BoxGeometry(0.6, 0.4, 0.05), mat("#16161c")); mon.position.copy(K(mx - 0.9, roomY + 1.3, mz - 2.6)); room.add(mon);
    const bell = mesh(new THREE.SphereGeometry(0.08, 12, 8, 0, PI * 2, 0, PI / 2), mat("#d8c070", { metalness: 0.9, roughness: 0.2 })); bell.position.copy(K(mx + 0.6, roomY + 1.06, mz - 2.1)); room.add(bell);
    const wanted = canvasTex(256, 320, (g, w, h) => { g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a1a10"; g.font = "900 54px Inter"; g.textAlign = "center"; g.fillText("WANTED", w / 2, 60); [["#e8303a", 60], ["#f4d43a", 128], ["#d8a83a", 196]].forEach(([c, x]) => { g.fillStyle = c; g.beginPath(); g.arc(x, 160, 30, 0, PI * 2); g.fill(); }); g.font = "800 26px Inter"; g.fillText("HEIST CLUB", w / 2, 250); g.fillText("REWARD: 1 SMOOTHIE", w / 2, 290); });
    const wp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.12), new THREE.MeshStandardMaterial({ map: wanted, roughness: 0.8 })); wp.position.copy(K(mx + 2.6, roomY + 2.0, mz - hw + 0.03)); room.add(wp);
    const bench = mesh(new THREE.BoxGeometry(0.6, 0.45, 2.4), mat("#8a6a3a")); bench.position.copy(K(mx - hw + 0.5, roomY + 0.23, mz + 1)); room.add(bench);
    for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) { const fl_ = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.3), glow("#f4f8ff")); fl_.position.copy(K(mx + x, roomY + 3.96, mz + z)); room.add(fl_); }
    roomL = new THREE.PointLight("#f0f4ff", 30, 14, 1.2); roomL.position.copy(K(mx, roomY + 3.5, mz - 0.5)); scene.add(roomL);
    lid = mesh(new THREE.CylinderGeometry(HR + 0.03, HR + 0.03, 0.06, 28), mat("#3a3632", { metalness: 0.8, roughness: 0.45 })); G.add(lid); }
  const setLid = (k, slide = 0) => { if (!lid) return; const [mx, mz] = MH[MH.length - 1]; lid.position.copy(K(mx + slide * 1.1, roomY - 0.03 + 0.35 * k, mz + 0.0)); lid.rotation.set(0, 0, 0.25 * k * (1 - slide)); };
  setLid(0);
  /* rats */
  const ratG = new THREE.SphereGeometry(0.12, 12, 8); ratG.scale(0.8, 0.7, 1.6);
  const mkRat = () => { const r = new THREE.Group(), fur = mat("#5a524c", { roughness: 0.9 }); const b = mesh(ratG, fur); b.position.y = 0.09; r.add(b);
    const hd = mesh(new THREE.ConeGeometry(0.08, 0.18, 10), fur); hd.rotation.x = PI / 2; hd.position.set(0, 0.11, 0.24); r.add(hd); const ns = mesh(new THREE.SphereGeometry(0.022, 8, 6), mat("#ff8a9a")); ns.position.set(0, 0.11, 0.33); r.add(ns);
    for (const s of [-1, 1]) { const e = mesh(new THREE.CircleGeometry(0.045, 10), mat("#ffa0b0", { side: THREE.DoubleSide })); e.position.set(s * 0.06, 0.2, 0.17); r.add(e); const ey = mesh(new THREE.SphereGeometry(0.018, 8, 6), glow("#ff3a2a")); ey.position.set(s * 0.04, 0.14, 0.26); r.add(ey); }
    const tl = mesh(new THREE.CylinderGeometry(0.012, 0.004, 0.4, 5), mat("#d89aa0")); tl.rotation.x = PI / 2 - 0.3; tl.position.set(0, 0.06, -0.33); r.add(tl); r.userData.tail = tl; scene.add(r); return r; };
  const rats = []; for (let i = 0; i < 5; i++) rats.push(mkRat());
  const update = (t) => { flowT.offset.y = -t * 0.35; const p = water.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = wB[i * 3], y = wB[i * 3 + 1]; p.setZ(i, 0.03 * S(y * 1.3 + t * 3.1 + x) + 0.02 * S(x * 4 - t * 2.3)); } p.needsUpdate = true;
    pours.forEach((st) => (st.rotation.y = t * 2));
    rats.forEach((r, i) => { const s = i % 2 ? 1 : -1, L_ = 18, z = Z0 - 4 - ((t * (1.6 + 0.4 * i) + i * 7.3) % L_) - i * 4; r.position.copy(K(s * 2.48, 0, z)); r.rotation.y = PI; r.userData.tail.rotation.z = 0.4 * S(t * 9 + i); });
    lamps.forEach((L_, i) => (L_.intensity = 9 * (1 - 0.35 * (hash(Math.floor(t * 12) + i * 31) > 0.93 ? 1 : 0)))); };
  update(0);
  return { group: G, K, R, CY, WY, MH, lid, setLid, roomY, mkRat, lamps, rats, room, roomL, update };
}

/* ---------- EP133: makeOpera — an opera house. Raised stage (top y = SY 1.2, z -6..0) with a painted moonlit backdrop, a two-part red
   velvet curtain that gathers to the sides (setCurtain(k), 0 closed .. 1 open), gold proscenium arch, footlights, orchestra pit with music
   stands, 12 rows of instanced audience in red seats (z 3..16), side balcony boxes, a crystal chandelier (chand, with swing(t, amt)), a
   follow spot (setSpot(target, on)) and a crown on a velvet pillow stand (crown, stand). update(t, cheer 0..1) bobs the audience. ---------- */
function makeOpera(o = {}) {
  const OX = o.x ?? -900000, K = (x, y, z) => V(OX + x, y, z), G = new THREE.Group(); scene.add(G); const SY = 1.2;
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const gold = mat("#e0b040", { metalness: 0.9, roughness: 0.3 }), velvet = mat("#8a0e1e", { roughness: 0.85, sheen: 1, sheenColor: new THREE.Color("#ff6a7a") }), wood = mat("#4a2a18", { roughness: 0.55, clearcoat: 0.4 });
  const add = (m_, x, y, z) => { m_.position.copy(K(x, y, z)); G.add(m_); return m_; };
  /* house */
  const carpetT = canvasTex(128, 128, (g, w) => { g.fillStyle = "#6a0a18"; g.fillRect(0, 0, w, w); g.strokeStyle = "#a8782a"; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(i % 2 * 64 + 32, Math.floor(i / 2) * 64 + 32, 20, 0, PI * 2); g.stroke(); } });
  carpetT.wrapS = carpetT.wrapT = THREE.RepeatWrapping; carpetT.repeat.set(12, 10);
  const fl = mesh(new THREE.PlaneGeometry(26, 24), mat("#ffffff", { map: carpetT, roughness: 0.95 }), false); fl.rotation.x = -PI / 2; add(fl, 0, 0, 9);
  const wallT = canvasTex(128, 256, (g, w, h) => { g.fillStyle = "#5a1420"; g.fillRect(0, 0, w, h); g.fillStyle = "#6a1a28"; for (let i = 0; i < 8; i++) g.fillRect(i * 16 + 2, 0, 6, h); g.fillStyle = "#c8a050"; g.fillRect(0, h * 0.42, w, 4); });
  wallT.wrapS = THREE.RepeatWrapping; wallT.repeat.set(8, 1); const wallM = mat("#ffffff", { map: wallT, roughness: 0.85 });
  for (const s of [-1, 1]) { const wl = mesh(new THREE.PlaneGeometry(24, 15), wallM, false); wl.rotation.y = -s * PI / 2; add(wl, s * 12.5, 7.5, 9); }
  const backW = mesh(new THREE.PlaneGeometry(26, 15), wallM, false); backW.rotation.y = PI; add(backW, 0, 7.5, 20.5);
  const ceilT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#2a1a30"; g.fillRect(0, 0, w, w); g.strokeStyle = "#c8a050"; g.lineWidth = 4; g.beginPath(); g.arc(w / 2, w / 2, 90, 0, PI * 2); g.arc(w / 2, w / 2, 60, 0, PI * 2); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; g.beginPath(); g.moveTo(w / 2 + C(a) * 60, w / 2 + S(a) * 60); g.lineTo(w / 2 + C(a) * 125, w / 2 + S(a) * 125); g.stroke(); } });
  const ceil = mesh(new THREE.PlaneGeometry(26, 24), mat("#ffffff", { map: ceilT, roughness: 0.9 }), false); ceil.rotation.x = PI / 2; add(ceil, 0, 15, 9);
  /* stage */
  const boardT = canvasTex(256, 256, (g, w) => { for (let i = 0; i < 16; i++) { g.fillStyle = ["#6a4428", "#5e3c22", "#72482a"][i % 3]; g.fillRect(0, i * 16, w, 15); } });
  boardT.wrapS = boardT.wrapT = THREE.RepeatWrapping; boardT.repeat.set(4, 3);
  const stage = mesh(new THREE.BoxGeometry(18, SY, 7.5), mat("#ffffff", { map: boardT, roughness: 0.5, clearcoat: 0.3 }), false); stage.receiveShadow = true; add(stage, 0, SY / 2, -3.0);
  const lip = mesh(new THREE.BoxGeometry(18, 0.12, 0.15), gold); add(lip, 0, SY - 0.05, 0.77);
  const backT = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0a1440"); gr.addColorStop(1, "#3a2a6a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff4c0"; g.beginPath(); g.arc(760, 120, 60, 0, PI * 2); g.fill(); for (let i = 0; i < 80; i++) { g.fillStyle = "rgba(255,255,255,0.7)"; g.fillRect(hash(i) * w, hash(i * 3) * h * 0.5, 2, 2); }
    g.fillStyle = "#1a1030"; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 380); g.lineTo(200, 330); g.lineTo(420, 400); g.lineTo(640, 340); g.lineTo(1024, 390); g.lineTo(1024, h); g.fill();
    g.fillStyle = "#24183a"; g.fillRect(300, 180, 220, 200); for (const [x, y_] of [[290, 120], [380, 90], [500, 130]]) { g.fillRect(x, y_, 50, 120); g.beginPath(); g.moveTo(x - 10, y_); g.lineTo(x + 25, y_ - 50); g.lineTo(x + 60, y_); g.fill(); }
    g.fillStyle = "#ffd860"; for (const [x, y_] of [[340, 230], [420, 240], [470, 220], [310, 160], [520, 170]]) g.fillRect(x, y_, 14, 22); });
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(18, 9), new THREE.MeshStandardMaterial({ map: backT, roughness: 0.9, emissive: "#ffffff", emissiveMap: backT, emissiveIntensity: 0.25 })); add(bd, 0, SY + 4.5, -6.6);
  /* proscenium */
  for (const s of [-1, 1]) { const p = mesh(new THREE.BoxGeometry(1.6, 11, 0.8), wood); add(p, s * 8.8, 5.5, 0.3); const tr = mesh(new THREE.BoxGeometry(0.2, 11, 0.85), gold); add(tr, s * 8.0, 5.5, 0.3); }
  const top = mesh(new THREE.BoxGeometry(19.2, 2.2, 0.8), wood); add(top, 0, 11.1, 0.3); const ttr = mesh(new THREE.BoxGeometry(16.2, 0.2, 0.85), gold); add(ttr, 0, 10.0, 0.3);
  const crest = mesh(new THREE.TorusGeometry(0.8, 0.12, 10, 30), gold); add(crest, 0, 11.2, 0.75);
  const valT = canvasTex(64, 64, (g, w) => { g.fillStyle = "#8a0e1e"; g.fillRect(0, 0, w, w); g.fillStyle = "#e0b040"; g.fillRect(0, w - 8, w, 8); });
  const val = new THREE.Mesh(new THREE.PlaneGeometry(16, 1.2, 64, 1), mat("#ffffff", { map: valT, roughness: 0.85, side: THREE.DoubleSide })); { const p = val.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.08 * S(p.getX(i) * 6)); val.geometry.computeVertexNormals(); } add(val, 0, 9.4, 0.05);
  /* curtain: two pleated halves that gather to the sides */
  const cg = new THREE.PlaneGeometry(8.3, 8.4, 80, 4), cB = cg.attributes.position.array.slice(); const halves = [];
  for (const s of [-1, 1]) { const h = new THREE.Mesh(cg.clone(), velvet); h.castShadow = true; G.add(h); h.userData.s = s; halves.push(h); }
  const setCurtain = (k) => { halves.forEach((h) => { const s = h.userData.s, p = h.geometry.attributes.position, sq = 1 - 0.78 * k;
    for (let i = 0; i < p.count; i++) { const x0 = cB[i * 3], y0 = cB[i * 3 + 1]; const u = (x0 + 4.15) / 8.3; const xs = s < 0 ? (x0 + 4.15) * sq - 4.15 : (x0 - 4.15) * sq + 4.15;
      const sw = k > 0 && k < 1 ? 0.25 * S(PI * k) * S(y0 * 0.6 + u * 3) : 0; p.setXYZ(i, xs, y0, (0.18 + 0.25 * k) * S(x0 * 5.5 * (1 + 2 * k)) + sw); }
    p.needsUpdate = true; h.geometry.computeVertexNormals(); h.position.copy(K(s * (4.15 - 0 * k), SY + 4.2, -0.15)); h.position.x += s * 0 ; }); };
  setCurtain(0);
  /* footlights */
  for (let i = 0; i < 24; i++) { const b = mesh(new THREE.SphereGeometry(0.06, 8, 6), glow("#ffd890")); add(b, -7.5 + i * 0.65, SY + 0.05, 0.55); }
  const foot = new THREE.PointLight("#ffc880", 0, 9, 1.4); foot.position.copy(K(0, SY + 0.4, 1.2)); scene.add(foot);
  const stageL = new THREE.PointLight("#ffe8c8", 0, 14, 1.2); stageL.position.copy(K(0, 8, -2)); scene.add(stageL);
  /* pit */
  const pit = mesh(new THREE.BoxGeometry(16, 0.1, 2.2), mat("#1a1012", { roughness: 0.9 }), false); add(pit, 0, 0.02, 1.9);
  const pitW = mesh(new THREE.BoxGeometry(16, 1.0, 0.12), wood); add(pitW, 0, 0.5, 3.0);
  for (let i = 0; i < 9; i++) { const st = new THREE.Group(); add(st, -6.4 + i * 1.6, 0, 1.9); const pole = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), mat("#2a2a2a")); pole.position.y = 0.45; st.add(pole); const sh_ = mesh(new THREE.BoxGeometry(0.45, 0.3, 0.02), mat("#2a2a2a")); sh_.position.set(0, 0.95, 0); sh_.rotation.x = -0.4; st.add(sh_); const lmp = mesh(new THREE.SphereGeometry(0.04, 6, 4), glow("#ffe0a0")); lmp.position.set(0, 1.15, -0.05); st.add(lmp); }
  /* seats + audience */
  const ROWS = 12, COLS = 18, N = ROWS * COLS, seatI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.9, 0.12), velvet, N), cushI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.12, 0.5), velvet, N);
  const bodyI = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.2, 0.35, 4, 10), mat("#ffffff", { roughness: 0.7 }), N), headI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 14, 10), mat("#ffffff", { roughness: 0.5 }), N);
  [seatI, cushI, bodyI, headI].forEach((m_) => { m_.frustumCulled = false; G.add(m_); });
  const seats = [], dm = new THREE.Object3D(); const BC = ["#2a2a3a", "#3a1a2a", "#1a2a4a", "#4a3a2a", "#2a4a3a", "#5a1a1a"], HC = ["#ffb020", "#ff5a5a", "#7ad84a", "#ffd23a", "#c87aff", "#ff8a3a", "#5ab8ff"];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const i = r * COLS + c, gap = c >= 9 ? 1.0 : 0; const x = -5.6 + c * 0.62 + gap - 0.5 + 0.0 * r, z = 4.0 + r * 1.0, y = r * 0.12; seats.push([x, y, z, hash(i * 3.3)]);
    dm.position.copy(K(x, y + 0.45, z + 0.25)); dm.rotation.set(0, 0, 0); dm.scale.set(1, 1, 1); dm.updateMatrix(); seatI.setMatrixAt(i, dm.matrix); dm.position.copy(K(x, y + 0.42, z)); dm.updateMatrix(); cushI.setMatrixAt(i, dm.matrix);
    bodyI.setColorAt(i, new THREE.Color(BC[i % 6])); headI.setColorAt(i, new THREE.Color(HC[Math.floor(hash(i * 7.1) * 7)])); }
  const crowdOn = o.crowd ?? 1;
  /* balcony boxes */
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const z = 5 + i * 4.5; const bxm = mesh(new THREE.BoxGeometry(2.2, 0.9, 3.2), wood); add(bxm, s * 11.3, 4.4, z); const rl = mesh(new THREE.BoxGeometry(0.12, 0.14, 3.2), gold); add(rl, s * 10.2, 4.9, z);
    const dr = mesh(new THREE.PlaneGeometry(3.2, 2.6), mat("#7a0a1a", { roughness: 0.9, side: THREE.DoubleSide })); dr.rotation.y = -s * PI / 2; add(dr, s * 12.3, 6.2, z); const lp = mesh(new THREE.SphereGeometry(0.12, 10, 8), glow("#ffd890")); add(lp, s * 12.2, 6.0, z); }
  /* chandelier */
  const chand = new THREE.Group(); chand.position.copy(K(0, 11.0, 9)); G.add(chand); const cr = new THREE.Group(); chand.add(cr);
  const chain = mesh(new THREE.CylinderGeometry(0.04, 0.04, 4, 6), gold); chain.position.y = 2; chand.add(chain);
  const NC = 120, crysI = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.09, 0), new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.02, metalness: 0.1, clearcoat: 1, emissive: "#fff0d0", emissiveIntensity: 0.5 }), NC); crysI.frustumCulled = false; cr.add(crysI);
  for (const [r, y] of [[1.6, 0], [1.1, -0.6], [0.6, -1.1]]) { const ring = mesh(new THREE.TorusGeometry(r, 0.04, 6, 40), gold); ring.rotation.x = PI / 2; ring.position.y = y; cr.add(ring); }
  for (let i = 0; i < NC; i++) { const tier = i % 3, r = [1.6, 1.1, 0.6][tier], y = [0, -0.6, -1.1][tier], a = i / NC * PI * 2 * 3; dm.position.set(C(a) * r, y - 0.2 - 0.15 * hash(i), S(a) * r); dm.rotation.set(0, a, 0); dm.scale.set(1, 1.8, 1); dm.updateMatrix(); crysI.setMatrixAt(i, dm.matrix); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; const b = mesh(new THREE.SphereGeometry(0.08, 8, 6), glow("#ffe8b0")); b.position.set(C(a) * 1.6, 0.15, S(a) * 1.6); cr.add(b); }
  const chandL = new THREE.PointLight("#ffe0b0", 0, 18, 1.2); chandL.position.copy(K(0, 10.2, 9)); scene.add(chandL);
  const swing = (t, amt) => { cr.rotation.z = amt * 0.25 * S(t * 7); cr.rotation.x = amt * 0.2 * S(t * 5.3 + 1); cr.position.y = 0; };
  /* follow spot */
  const spot = new THREE.SpotLight("#fff4e0", 0, 40, 0.13, 0.4, 1.0); spot.position.copy(K(0, 9, 20)); scene.add(spot, spot.target);
  const setSpot = (p, on) => { spot.target.position.copy(p); spot.target.updateMatrixWorld(); spot.intensity = on * 55; };
  /* crown on a pillow stand */
  const stand = new THREE.Group(); stand.position.copy(K(0, SY, -2.5)); G.add(stand);
  const col = mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.0, 16), gold); col.position.y = 0.5; stand.add(col);
  const pil = mesh(new THREE.BoxGeometry(0.6, 0.16, 0.6), velvet); pil.position.y = 1.08; stand.add(pil);
  const crown = new THREE.Group(); { const cm = mat("#ffd040", { metalness: 1, roughness: 0.2, emissive: "#5a3a00", emissiveIntensity: 0.3 }); const band = mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.14, 20, 1, true), new THREE.MeshPhysicalMaterial({ color: "#ffd040", metalness: 1, roughness: 0.2, side: THREE.DoubleSide })); crown.add(band);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; const sp_ = mesh(new THREE.ConeGeometry(0.05, 0.16, 6), cm); sp_.position.set(C(a) * 0.19, 0.14, S(a) * 0.19); crown.add(sp_); const gm = mesh(new THREE.SphereGeometry(0.03, 8, 6), glow(i % 2 ? "#ff3a5a" : "#3ad8ff")); gm.position.set(C(a) * 0.2, 0.0, S(a) * 0.2); crown.add(gm); } }
  crown.position.copy(K(0, SY + 1.26, -2.5)); G.add(crown);
  const update = (t, cheer = 0) => { seats.forEach(([x, y, z, h], i) => { const up = cheer * Math.max(0, S(t * (7 + 3 * h) + h * 20)) * 0.12; const ok = crowdOn && hash(i * 1.37) < 0.88;
      dm.rotation.set(0, 0, 0); dm.scale.setScalar(ok ? 1 : 0); dm.position.copy(K(x, y + 0.78 + up, z)); dm.updateMatrix(); bodyI.setMatrixAt(i, dm.matrix); dm.position.copy(K(x + 0.03 * S(t * 0.7 + h * 9), y + 1.22 + up, z - 0.02)); dm.updateMatrix(); headI.setMatrixAt(i, dm.matrix); });
    bodyI.instanceMatrix.needsUpdate = true; headI.instanceMatrix.needsUpdate = true; };
  update(0);
  const lights = (house, stageK) => { chandL.intensity = 30 * house; foot.intensity = 6 * stageK; stageL.intensity = 18 * stageK; };
  lights(1, 1);
  return { group: G, K, SY, setCurtain, setSpot, spot, chand, swing, crown, stand, update, lights };
}

/* ---------- EP136: makeDiner — a 1950s all-night diner. Black and white checker floor (x -8..8, z -6..8), mint walls with chrome trim,
   night windows on the left wall, a long red counter along z -3.2 (x -6..1) with 7 chrome stools, three red vinyl booths on the left,
   a rotating pie carousel on the counter, the hero pie on a cake stand under a glass dome (pie, dome, setDome(k) lifts the dome), a
   kitchen hatch in the back wall (x 2..5, sill y 1.3) with an order bell and a lit kitchen behind it (KIT = kitchen floor point), a
   jukebox (glowing arch cycles colour), pink "FRUIT DINER" neon. update(t) animates jukebox/carousel/neon; lights(k) dims the room. ---------- */
function makeDiner(o = {}) {
  const OX = o.x ?? -960000, K = (x, y, z) => V(OX + x, y, z), G = new THREE.Group(); scene.add(G);
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const add = (m_, x, y, z) => { m_.position.copy(K(x, y, z)); G.add(m_); return m_; };
  const box = (w, h, d, m_, x, y, z) => add(mesh(new THREE.BoxGeometry(w, h, d), m_), x, y, z);
  const chrome = mat("#e8eef4", { metalness: 1, roughness: 0.15 }), red = mat("#d81e2e", { roughness: 0.35, clearcoat: 0.8 }), white = mat("#f4f0e8", { roughness: 0.3 });
  const chk = canvasTex(128, 128, (g, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#f2f0ea" : "#18181c"; g.fillRect(i * 32, j * 32, 32, 32); } });
  chk.wrapS = chk.wrapT = THREE.RepeatWrapping; chk.repeat.set(8, 7);
  const fl = mesh(new THREE.PlaneGeometry(16, 14), mat("#ffffff", { map: chk, roughness: 0.25, metalness: 0.05 }), false); fl.rotation.x = -PI / 2; fl.receiveShadow = true; add(fl, 0, 0, 1);
  const wallM = mat("#9ad8c0", { roughness: 0.7 }), H = 4.2;
  for (const [w, h, x, y] of [[10, H, -3, H / 2], [3, H, 6.5, H / 2], [3, 1.3, 3.5, 0.65], [3, H - 2.3, 3.5, (H + 2.3) / 2]]) add(mesh(new THREE.PlaneGeometry(w, h), wallM, false), x, y, -6);
  for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(14, H), wallM, false); w.rotation.y = -s * PI / 2; add(w, s * 8, H / 2, 1); }
  const ceil = mesh(new THREE.PlaneGeometry(16, 14), mat("#f4f0e0", { roughness: 0.9 }), false); ceil.rotation.x = PI / 2; add(ceil, 0, H, 1);
  box(16, 0.08, 0.06, chrome, 0, 1.0, -5.95); for (const s of [-1, 1]) { const tr = box(0.06, 0.08, 14, chrome, s * 7.95, 1.0, 1); }
  box(16, 1.0, 0.04, mat("#d81e2e", { roughness: 0.5 }), 0, 0.5, -5.97);
  /* kitchen hatch: the back wall gets a window into a lit kitchen */
    box(3.2, 0.08, 0.5, chrome, 3.5, 1.3, -5.85); box(3.2, 0.08, 0.2, chrome, 3.5, 2.32, -5.95);
  const kit = new THREE.Group(); G.add(kit);
  const kb = mesh(new THREE.BoxGeometry(6, H, 4), mat("#e8e4d8", { roughness: 0.8, side: THREE.BackSide }), false); kb.position.copy(K(3.5, H / 2, -8.02)); kit.add(kb);
  const tiles = canvasTex(128, 128, (g, w) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, w); g.strokeStyle = "#b8c8d0"; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, w); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(5, 3); const kw = mesh(new THREE.PlaneGeometry(6, H), mat("#ffffff", { map: tiles, roughness: 0.4 }), false); kw.position.copy(K(3.5, H / 2, -9.98)); kit.add(kw);
  const stove = mesh(new THREE.BoxGeometry(2.4, 0.95, 0.8), mat("#3a3a40", { metalness: 0.6, roughness: 0.4 })); stove.position.copy(K(3.5, 0.475, -9.4)); kit.add(stove);
  const hood = mesh(new THREE.BoxGeometry(2.6, 0.6, 0.9), chrome); hood.position.copy(K(3.5, 3.0, -9.4)); kit.add(hood);
  const kitL = new THREE.PointLight("#fff4d8", 7, 7, 1.3); kitL.position.copy(K(3.5, 3.4, -7.6)); scene.add(kitL);
  const bell = new THREE.Group(); bell.position.copy(K(4.6, 1.34, -5.75)); G.add(bell); { const b = mesh(new THREE.SphereGeometry(0.1, 16, 8, 0, PI * 2, 0, PI / 2), mat("#d8b040", { metalness: 1, roughness: 0.2 })); bell.add(b); const bb = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16), mat("#222")); bell.add(bb); const nb = mesh(new THREE.SphereGeometry(0.025, 8, 6), mat("#d8b040", { metalness: 1 })); nb.position.y = 0.11; bell.add(nb); }
  /* counter + stools */
  box(7.0, 1.0, 0.8, red, -2.5, 0.5, -3.2); box(7.1, 0.06, 0.95, white, -2.5, 1.03, -3.2); box(7.02, 0.06, 0.82, chrome, -2.5, 0.12, -3.2); box(7.02, 0.04, 0.82, chrome, -2.5, 0.75, -3.2);
  box(7.0, 1.0, 0.5, mat("#e8e0d0", { roughness: 0.5 }), -2.5, 0.5, -5.6); box(7.0, 1.6, 0.06, mat("#c8eee0", { roughness: 0.3, metalness: 0.4 }), -2.5, 2.3, -5.9);
  const stools = []; for (let i = 0; i < 7; i++) { const x = -5.6 + i * 0.95; const p = box(0.08, 0.7, 0.08, chrome, x, 0.35, -2.4); box(0.4, 0.04, 0.4, chrome, x, 0.02, -2.4);
    const c = mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.12, 20), red); add(c, x, 0.76, -2.4); stools.push(K(x, 0.82, -2.4)); }
  /* booths */
  const booths = []; for (const z of [0.2, 2.9, 5.6]) { for (const s of [-1, 1]) { box(1.4, 0.45, 0.7, red, -6.9, 0.25, z + s * 1.0); box(1.4, 0.9, 0.2, red, -6.9, 0.9, z + s * 1.3); box(1.42, 0.06, 0.72, chrome, -6.9, 0.48, z + s * 1.0); }
    box(1.2, 0.05, 1.1, white, -6.9, 0.78, z); box(0.1, 0.75, 0.1, chrome, -6.9, 0.39, z); booths.push(K(-6.9, 0.8, z));
    const win = mesh(new THREE.PlaneGeometry(2.0, 1.4), glow("#1a2a5a"), false); win.rotation.y = PI / 2; add(win, -7.97, 2.0, z); box(0.06, 1.5, 0.08, chrome, -7.95, 2.0, z); }
  /* pie carousel + hero pie */
  const pieMat = (c) => mat(c, { roughness: 0.7 }); const crust = pieMat("#d8a050");
  function mkPie(fill, r = 0.22) { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(r, r * 0.85, 0.09, 24), crust); g.add(b); const f = mesh(new THREE.CylinderGeometry(r * 0.88, r * 0.88, 0.02, 24), pieMat(fill)); f.position.y = 0.045; g.add(f);
    for (let i = 0; i < 4; i++) { const l = mesh(new THREE.BoxGeometry(r * 1.8, 0.015, 0.03), crust); l.position.y = 0.06; l.rotation.y = i * PI / 4; g.add(l); } return g; }
  const car = new THREE.Group(); car.position.copy(K(-4.8, 1.06, -3.2)); G.add(car);
  const cg = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.9, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide }), false); cg.position.y = 0.45; car.add(cg);
  const spin = new THREE.Group(); car.add(spin); ["#c8243a", "#f0c040", "#7a3a8a"].forEach((c, k) => { const sh = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.02, 24), mat("#e8eef4", { metalness: 0.8 })); sh.position.y = 0.08 + k * 0.28; spin.add(sh); const p = mkPie(c, 0.2); p.position.set(0.1, 0.13 + k * 0.28, 0); spin.add(p); });
  const stand = new THREE.Group(); stand.position.copy(K(-0.6, 1.06, -3.2)); G.add(stand);
  { const st = mesh(new THREE.CylinderGeometry(0.05, 0.14, 0.22, 16), chrome); st.position.y = 0.11; stand.add(st); const pl = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.025, 28), chrome); pl.position.y = 0.23; stand.add(pl); }
  const pie = mkPie("#ff3a6a", 0.25); pie.position.copy(K(-0.6, 1.33, -3.2)); G.add(pie);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(0.33, 24, 14, 0, PI * 2, 0, PI / 2), new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.22, roughness: 0.02, metalness: 0.1, clearcoat: 1 }));
  const dome = new THREE.Group(); dome.add(gl); gl.scale.y = 1.3; const kn = mesh(new THREE.SphereGeometry(0.04, 10, 8), chrome); kn.position.y = 0.44; dome.add(kn); dome.position.copy(K(-0.6, 1.29, -3.2)); G.add(dome);
  const setDome = (k) => { dome.position.copy(K(-0.6, 1.29 + 0.6 * k, -3.2)); };
  /* jukebox */
  const jb = new THREE.Group(); jb.position.copy(K(6.9, 0, -4.6)); jb.rotation.y = -0.6; G.add(jb);
  { const b = mesh(new THREE.BoxGeometry(1.0, 1.2, 0.6), mat("#7a3a1e", { roughness: 0.4, clearcoat: 0.8 })); b.position.y = 0.6; jb.add(b); const top = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.6, 24, 1, false, 0, PI), mat("#7a3a1e", { roughness: 0.4, clearcoat: 0.8 })); top.rotation.set(PI / 2, PI / 2, 0); top.rotation.set(0, 0, 0); top.rotation.z = PI / 2; top.rotation.y = PI / 2; top.position.y = 1.2; jb.add(top);
    const gr = mesh(new THREE.PlaneGeometry(0.6, 0.4), mat("#e8d8a0", { metalness: 0.6, roughness: 0.3 })); gr.position.set(0, 0.45, 0.31); jb.add(gr); }
  const arcM = glow("#ff4a8a"); const arc = mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 30, PI), arcM, false); arc.position.set(0, 1.2, 0.31); jb.add(arc);
  const sideM = glow("#4ad8ff"); for (const s of [-1, 1]) { const sp = mesh(new THREE.BoxGeometry(0.06, 1.1, 0.06), sideM, false); sp.position.set(s * 0.47, 0.62, 0.31); jb.add(sp); }
  const jbL = new THREE.PointLight("#ff6aa8", 3, 5, 1.4); jbL.position.copy(K(6.4, 1.3, -3.9)); scene.add(jbL);
  /* neon sign */
  const neonT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); g.shadowColor = "#ff4ab8"; g.shadowBlur = 30; g.strokeStyle = "#ff8ad8"; g.lineWidth = 10; g.font = "italic 900 150px Inter"; g.textAlign = "center"; g.strokeText("FRUIT DINER", w / 2, 160);
    g.shadowColor = "#4ad8ff"; g.font = "900 46px Inter"; g.fillStyle = "#9af0ff"; g.fillText("• OPEN 24 HOURS •", w / 2, 230); });
  const neonM = new THREE.MeshBasicMaterial({ map: neonT, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const neon = mesh(new THREE.PlaneGeometry(4.4, 1.1), neonM, false); add(neon, -2.5, 3.4, -5.9);
  const neonL = new THREE.PointLight("#ff6ac8", 4, 6, 1.5); neonL.position.copy(K(-2.5, 3.3, -5.2)); scene.add(neonL);
  /* pendant lights */
  const pend = []; for (const x of [-5.5, -2.5, 0.5, 3.5]) { const sh = mesh(new THREE.ConeGeometry(0.3, 0.3, 20, 1, true), mat("#d81e2e", { roughness: 0.4, side: THREE.DoubleSide }), false); add(sh, x, 3.3, -2.2); box(0.02, 0.9, 0.02, chrome, x, 3.75, -2.2);
    const bl = mesh(new THREE.SphereGeometry(0.1, 12, 8), glow("#fff0c8"), false); add(bl, x, 3.18, -2.2); const l = new THREE.PointLight("#ffe0b0", 9, 8, 1.3); l.position.copy(K(x, 3.0, -2.0)); scene.add(l); pend.push(l); }
  const fillL = new THREE.PointLight("#c8e8ff", 8, 16, 1.0); fillL.position.copy(K(0, 3.6, 4)); scene.add(fillL);
  const KIT = K(3.5, 0, -8.0);
  const update = (t) => { spin.rotation.y = t * 0.6; const h = (t * 0.15) % 1; arcM.color.setHSL(h, 1, 0.55); sideM.color.setHSL((h + 0.5) % 1, 1, 0.55); jbL.color.setHSL(h, 1, 0.6);
    const fk = noise1(t * 7) > 0.85 ? 0.35 : 1; neonM.opacity = fk; neonL.intensity = 4 * fk; };
  const lights = (k) => { pend.forEach((l) => (l.intensity = 9 * k)); fillL.intensity = 8 * k; kitL.intensity = 7 * Math.max(k, 0.3); };
  update(0);
  return { group: G, K, pie, dome, setDome, bell, stools, booths, KIT, kitL, update, lights, jukebox: jb, carousel: car, neon };
}

/* ---------- EP139: makeToyStore — a big bright toy shop. Candy-tile floor (x -9..9, z -8..8), striped walls, "TOY TOWN" sign, four
   tall shelf units of boxed toys (instanced, random colours), a giant teddy bear, a rubber-duck pyramid, a ball pit (x 5..8.5, z 1..5,
   instanced balls; ballPit.dive(t0) not needed: use ballY(x,z,t) for a splash), the prize — a golden robot on a lit podium (prize,
   podium at K(0, 0, -4)), and a life-size action-figure box with a clear window (figBox at figPos, setFlap(k) opens the front panel).
   update(t) bobs the balls/duck and spins the podium light; lights(k) dims. ---------- */
function makeToyStore(o = {}) {
  const OX = o.x ?? -1100000, K = (x, y, z) => V(OX + x, y, z), G = new THREE.Group(); scene.add(G);
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const add = (m_, x, y, z) => { m_.position.copy(K(x, y, z)); G.add(m_); return m_; };
  const box = (w, h, d, m_, x, y, z) => add(mesh(new THREE.BoxGeometry(w, h, d), m_), x, y, z);
  const ft = canvasTex(128, 128, (g, w) => { const cs = ["#ffe0ec", "#e0f4ff", "#fff4cc", "#e4ffe0"]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = cs[(i + 2 * j) % 4]; g.fillRect(i * 32, j * 32, 32, 32); } });
  ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(9, 8);
  const fl = mesh(new THREE.PlaneGeometry(18, 16), mat("#ffffff", { map: ft, roughness: 0.3 }), false); fl.rotation.x = -PI / 2; fl.receiveShadow = true; add(fl, 0, 0, 0);
  const wt = canvasTex(256, 64, (g, w, h) => { const cs = ["#ff7aa8", "#ffd23a", "#5ac8ff", "#7ae87a", "#b88aff"]; for (let i = 0; i < 10; i++) { g.fillStyle = cs[i % 5]; g.fillRect(i * 26, 0, 26, h); } });
  wt.wrapS = THREE.RepeatWrapping; wt.repeat.set(4, 1); const wm = mat("#ffffff", { map: wt, roughness: 0.8 }), H = 5;
  add(mesh(new THREE.PlaneGeometry(18, H), wm, false), 0, H / 2, -8);
  for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(16, H), wm, false); w.rotation.y = -s * PI / 2; add(w, s * 9, H / 2, 0); }
  const ceil = mesh(new THREE.PlaneGeometry(18, 16), mat("#fff8f0", { roughness: 0.9 }), false); ceil.rotation.x = PI / 2; add(ceil, 0, H, 0);
  const signT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); const cs = ["#ff3a6a", "#ffb000", "#2aa8ff", "#3ac85a", "#9a5aff", "#ff3a6a", "#ffb000", "#2aa8ff"]; g.font = "italic 900 170px Inter"; g.textAlign = "left"; let x = 70;
    "TOY TOWN".split("").forEach((ch, i) => { g.fillStyle = cs[i]; g.fillText(ch, x, 190); x += g.measureText(ch).width + 6; }); });
  add(new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshStandardMaterial({ map: signT, emissive: "#ffffff", emissiveMap: signT, emissiveIntensity: 0.3 })), 0, 4.0, -7.95);
  /* shelves of boxed toys (instanced) */
  const shelfM = mat("#f4f0ea", { roughness: 0.5 }), cols = ["#ff5a7a", "#ffc83a", "#4ab8ff", "#5ad86a", "#a87aff", "#ff8a3a", "#ffffff"];
  const toyG = new THREE.BoxGeometry(1, 1, 1), toyM = new THREE.MeshStandardMaterial({ roughness: 0.5 }); const toys = []; const SH = [[-6.5, -6.8, 0], [-2.2, -6.8, 0], [-8.3, -2, PI / 2], [-8.3, 2.5, PI / 2]];
  for (const [x, z, ry] of SH) { const g = new THREE.Group(); g.position.copy(K(x, 0, z)); g.rotation.y = ry; G.add(g);
    for (const [w, h, d, yy] of [[3.6, 0.06, 0.8, 0.02], [3.6, 0.05, 0.8, 0.9], [3.6, 0.05, 0.8, 1.8], [3.6, 0.05, 0.8, 2.7], [3.6, 0.05, 0.8, 3.6]]) { const b = mesh(new THREE.BoxGeometry(w, h, d), shelfM); b.position.y = yy; g.add(b); }
    for (const sx of [-1.8, 1.8]) { const b = mesh(new THREE.BoxGeometry(0.06, 3.65, 0.8), shelfM); b.position.set(sx, 1.82, 0); g.add(b); }
    const bk = mesh(new THREE.BoxGeometry(3.6, 3.65, 0.04), mat("#ffd8e8", { roughness: 0.8 })); bk.position.set(0, 1.82, -0.38); g.add(bk);
    for (let row = 0; row < 4; row++) { let xx = -1.7; let i = 0; while (xx < 1.6) { const w = 0.3 + 0.35 * hash(x * 3 + z + row * 7 + i), h = 0.35 + 0.4 * hash(i * 5.3 + row + x), d = 0.3 + 0.3 * hash(i + row * 2.1); if (xx + w > 1.75) break; toys.push({ g, p: [xx + w / 2, 0.93 + row * 0.9 - 0.9 + h / 2 + (row === 0 ? 0 : 0), 0.05], s: [w, h, d], c: cols[Math.floor(hash(i * 1.9 + row * 3.7 + x) * cols.length)] }); xx += w + 0.04; i++; } } }
  const inst = new THREE.InstancedMesh(toyG, toyM, toys.length); inst.castShadow = true; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), vv = V(), sv = V(), col = new THREE.Color();
  toys.forEach((t, i) => { t.g.updateMatrixWorld(true); vv.set(...t.p); t.g.localToWorld(vv); q.setFromAxisAngle(V(0, 1, 0), t.g.rotation.y); sv.set(...t.s); m4.compose(vv, q, sv); inst.setMatrixAt(i, m4); inst.setColorAt(i, col.set(t.c)); }); G.add(inst);
  /* giant teddy */
  const ted = new THREE.Group(); ted.position.copy(K(6.6, 0, -6.2)); ted.rotation.y = -0.5; G.add(ted); { const fur = mat("#c88a4a", { roughness: 1 }), lt = mat("#f0d0a0", { roughness: 1 }), blk = mat("#1a1210", { roughness: 0.3 });
    const sp = (r, x, y, z, m_ = fur) => { const s = mesh(new THREE.SphereGeometry(r, 20, 16), m_); s.position.set(x, y, z); ted.add(s); return s; };
    sp(1.0, 0, 1.0, 0); sp(0.62, 0, 1.0, 0.5, lt); sp(0.75, 0, 2.35, 0); sp(0.28, 0, 2.2, 0.62, lt); sp(0.08, 0, 2.3, 0.88, blk); sp(0.07, -0.25, 2.55, 0.66, blk); sp(0.07, 0.25, 2.55, 0.66, blk);
    for (const s of [-1, 1]) { sp(0.25, s * 0.55, 2.95, 0); sp(0.38, s * 0.95, 1.4, 0.2); sp(0.4, s * 0.5, 0.25, 0.55); } }
  /* duck pyramid */
  const duckM = mat("#ffd21a", { roughness: 0.35, clearcoat: 0.6 }), beakM = mat("#ff8a1a", { roughness: 0.4 }); const ducks = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i <= 3 - r; i++) { const d = new THREE.Group(); const b = mesh(new THREE.SphereGeometry(0.2, 14, 10), duckM); b.scale.set(1.2, 0.85, 1); d.add(b); const h = mesh(new THREE.SphereGeometry(0.13, 12, 10), duckM); h.position.set(0.12, 0.2, 0); d.add(h); const bk = mesh(new THREE.ConeGeometry(0.05, 0.12, 8), beakM); bk.rotation.z = -PI / 2; bk.position.set(0.27, 0.19, 0); d.add(bk);
    d.position.copy(K(3.2 + (i - (3 - r) / 2) * 0.48, 0.82 + r * 0.38, -6.6)); d.rotation.y = -PI / 2; G.add(d); ducks.push(d); }
  box(2.2, 0.8, 0.8, mat("#5ac8ff", { roughness: 0.4 }), 3.2, 0.4, -6.6);
  /* ball pit */
  box(3.6, 0.7, 0.15, mat("#ff5a7a", { roughness: 0.4 }), 6.75, 0.35, 1); box(3.6, 0.7, 0.15, mat("#ff5a7a", { roughness: 0.4 }), 6.75, 0.35, 5);
  box(0.15, 0.7, 4.0, mat("#ffc83a", { roughness: 0.4 }), 5.0, 0.35, 3); box(0.15, 0.7, 4.0, mat("#ffc83a", { roughness: 0.4 }), 8.5, 0.35, 3);
  const NB = 520, balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshStandardMaterial({ roughness: 0.3, clearcoat: 0.5 }), NB); const bp = [];
  for (let i = 0; i < NB; i++) { const x = 5.2 + hash(i * 1.3) * 3.1, z = 1.2 + hash(i * 2.7 + 1) * 3.6, y = 0.12 + hash(i * 4.1 + 2) * 0.42; bp.push([x, y, z]); balls.setColorAt(i, col.set(["#ff3a5a", "#ffd21a", "#2a9aff", "#3ac85a", "#ff8a1a", "#b85aff"][i % 6])); } G.add(balls);
  let splash = null; const setSplash = (x, z, t0) => { splash = { x, z, t0 }; };
  /* prize podium */
  const podium = new THREE.Group(); podium.position.copy(K(0, 0, -3.6)); G.add(podium);
  { const p = mesh(new THREE.CylinderGeometry(0.75, 0.85, 1.0, 32), mat("#ffffff", { roughness: 0.3, clearcoat: 1 })); p.position.y = 0.5; podium.add(p); const r = mesh(new THREE.TorusGeometry(0.76, 0.04, 8, 40), glow("#ff4a9a")); r.rotation.x = PI / 2; r.position.y = 1.0; podium.add(r); }
  const prize = new THREE.Group(); prize.position.copy(K(0, 1.02, -3.6)); G.add(prize);
  { const gm = mat("#ffcf3a", { metalness: 1, roughness: 0.2, emissive: "#5a3a00", emissiveIntensity: 0.3 }); const b = mesh(new THREE.BoxGeometry(0.34, 0.4, 0.24), gm); b.position.y = 0.42; prize.add(b); const hd = mesh(new THREE.BoxGeometry(0.26, 0.22, 0.22), gm); hd.position.y = 0.76; prize.add(hd);
    for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.035, 10, 8), glow("#3af0ff")); e.position.set(s * 0.06, 0.78, 0.115); prize.add(e); const l = mesh(new THREE.BoxGeometry(0.1, 0.24, 0.1), gm); l.position.set(s * 0.09, 0.12, 0); prize.add(l); const a = mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), gm); a.position.set(s * 0.23, 0.45, 0); prize.add(a); }
    const an = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.15, 6), gm); an.position.y = 0.94; prize.add(an); const ab = mesh(new THREE.SphereGeometry(0.03, 8, 6), glow("#ff3a3a")); ab.position.y = 1.02; prize.add(ab); }
  const spotL = new THREE.SpotLight("#fff4e0", 30, 10, 0.35, 0.5, 1.2); spotL.position.copy(K(0, 4.8, -2.0)); spotL.target.position.copy(K(0, 1, -3.6)); scene.add(spotL, spotL.target);
  /* the life-size action figure box */
  const figPos = K(-4.0, 0, -1.4); const figBox = new THREE.Group(); figBox.position.copy(figPos); figBox.rotation.y = 0.35; G.add(figBox);
  const bxT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = "#1a3a9a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd23a"; g.fillRect(0, 0, w, 70); g.fillStyle = "#1a2a5a"; g.font = "italic 900 46px Inter"; g.textAlign = "center"; g.fillText("OFFICER POP", w / 2, 50);
    g.fillStyle = "#ffffff"; g.font = "900 24px Inter"; g.fillText("ACTION FIGURE • AGES 3+", w / 2, h - 50); g.fillStyle = "#ff3a5a"; g.fillText("NOW WITH REAL HANDCUFFS!", w / 2, h - 18); });
  const bxM = new THREE.MeshStandardMaterial({ map: bxT, roughness: 0.6 }), card = mat("#1a3a9a", { roughness: 0.6 });
  const bw = 1.4, bh = 3.5, bd = 0.9;
  const backP = mesh(new THREE.BoxGeometry(bw, bh, 0.05), bxM); backP.position.set(0, bh / 2, -bd / 2); figBox.add(backP);
  for (const s of [-1, 1]) { const sp = mesh(new THREE.BoxGeometry(0.05, bh, bd), card); sp.position.set(s * bw / 2, bh / 2, 0); figBox.add(sp); }
  const topP = mesh(new THREE.BoxGeometry(bw, 0.05, bd), card); topP.position.set(0, bh, 0); figBox.add(topP); const botP = mesh(new THREE.BoxGeometry(bw, 0.1, bd), card); botP.position.set(0, 0.05, 0); figBox.add(botP);
  const flap = new THREE.Group(); flap.position.set(-bw / 2, 0, bd / 2); figBox.add(flap);
  const fr = (w, h, x, y) => { const p = mesh(new THREE.BoxGeometry(w, h, 0.04), bxM); p.position.set(x, y, 0); flap.add(p); };
  fr(bw, 0.55, bw / 2, 0.275); fr(bw, 0.35, bw / 2, bh - 0.175); fr(0.15, bh, 0.075, bh / 2); fr(0.15, bh, bw - 0.075, bh / 2);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.3, bh - 0.9), new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.12, roughness: 0.02, clearcoat: 1 })); win.position.set(bw / 2, 0.55 + (bh - 0.9) / 2, 0.01); flap.add(win);
  const setFlap = (k) => { flap.rotation.y = -1.9 * k; };
  /* lights */
  const pl = []; for (const [x, z] of [[-5, -4], [0, -4], [5, -4], [-5, 3], [0, 3], [5, 3]]) { const l = new THREE.PointLight("#fff8f0", 10, 12, 1.2); l.position.copy(K(x, 4.6, z)); scene.add(l); pl.push(l); add(mesh(new THREE.BoxGeometry(1.4, 0.06, 0.4), glow("#ffffff"), false), x, 4.97, z); }
  const ballY = (i, t) => { let y = bp[i][1] + 0.015 * Math.sin(t * 2 + i); if (splash && t > splash.t0) { const d = Math.hypot(bp[i][0] - splash.x, bp[i][2] - splash.z), a = t - splash.t0; const w = Math.exp(-a * 2.2) * Math.max(0, 1 - d / 1.6) * 1.4; y += w * Math.abs(Math.sin(a * 6 + d * 3)); } return y; };
  const update = (t) => { for (let i = 0; i < NB; i++) { vv.copy(K(bp[i][0], ballY(i, t), bp[i][2])); m4.makeTranslation(vv.x, vv.y, vv.z); balls.setMatrixAt(i, m4); } balls.instanceMatrix.needsUpdate = true;
    prize.rotation.y = t * 0.8; ducks.forEach((d, i) => (d.rotation.z = 0.04 * Math.sin(t * 3 + i))); };
  const lights = (k) => { pl.forEach((l) => (l.intensity = 10 * k)); };
  update(0);
  return { group: G, K, prize, podium, spotL, figBox, figPos, setFlap, teddy: ted, ducks, setSplash, update, lights };
}

/* ---------- EP142: makeHotel — a grand hotel lobby with a working elevator. Marble floor (x -9..9, z -8..8), cream walls with
   gold trim, "FRUIT GRAND HOTEL" sign, reception desk with a bell (bell), columns, palms, a red runner, a brass luggage cart, a
   STAIRS door (setStairs(k) swings it open). Back wall z = -8 holds three elevators; the middle one is real: opening x -1.4..1.4,
   y 0..3, car interior x -1.8..1.8, z -8..-12 (wood panels, brushed steel back, handrail, ceiling light carL, button panel on the
   right wall). setDoors(k) slides the brass doors (1 = open). setFloor(n) moves the gold dial needle above the door and the car's
   digital display; when n > 0 and the doors are open a hotel corridor (carpet, wallpaper, "FLOOR n" sign) appears in front of the
   doors in place of the lobby. setButtons(n) lights the first n of 30 buttons. update(t) twinkles; lights(k) dims. ---------- */
function makeHotel(o = {}) {
  const OX = o.x ?? -1140000, K = (x, y, z) => V(OX + x, y, z), G = new THREE.Group(); scene.add(G);
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const add = (m_, x, y, z, p = G) => { m_.position.copy(K(x, y, z)); p.add(m_); return m_; };
  const box = (w, h, d, m_, x, y, z, p = G) => add(mesh(new THREE.BoxGeometry(w, h, d), m_), x, y, z, p);
  const gold = mat("#d8a838", { metalness: 1, roughness: 0.22 }), cream = mat("#efe2c8", { roughness: 0.75 }), wood = mat("#6a3a1c", { roughness: 0.45, clearcoat: 0.6 });
  const mt = canvasTex(256, 256, (g, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#f4efe6" : "#d8cbb4"; g.fillRect(i * 64, j * 64, 64, 64); }
    g.strokeStyle = "rgba(120,100,80,0.25)"; g.lineWidth = 1.5; for (let k = 0; k < 18; k++) { g.beginPath(); let x = hash(k * 3.1) * w, y = hash(k * 7.7) * w; g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (hash(k * 9 + s) - 0.5) * 60; y += (hash(k * 5 + s * 2) - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } });
  mt.wrapS = mt.wrapT = THREE.RepeatWrapping; mt.repeat.set(4.5, 4);
  const fl = mesh(new THREE.PlaneGeometry(18, 16), mat("#ffffff", { map: mt, roughness: 0.12, metalness: 0.05 }), false); fl.rotation.x = -PI / 2; fl.receiveShadow = true; add(fl, 0, 0, 0);
  const H = 5.2;
  for (const [w, x] of [[7.6, -5.2], [7.6, 5.2]]) add(mesh(new THREE.PlaneGeometry(w, H), cream, false), x, H / 2, -8);
  add(mesh(new THREE.PlaneGeometry(2.8, H - 3), cream, false), 0, (H + 3) / 2, -8);
  for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(16, H), cream, false); w.rotation.y = -s * PI / 2; add(w, s * 9, H / 2, 0); }
  const ceil = mesh(new THREE.PlaneGeometry(18, 16), mat("#f6efe0", { roughness: 0.9 }), false); ceil.rotation.x = PI / 2; add(ceil, 0, H, 0);
  box(18, 0.9, 0.05, wood, 0, 0.45, -7.97); box(18, 0.06, 0.08, gold, 0, 0.92, -7.95); box(18, 0.12, 0.1, gold, 0, H - 0.3, -7.95);
  for (const s of [-1, 1]) { box(0.05, 0.9, 16, wood, s * 8.97, 0.45, 0); box(0.08, 0.06, 16, gold, s * 8.95, 0.92, 0); }
  /* sign */
  const signT = canvasTex(1024, 220, (g, w, h) => { g.fillStyle = "#2a1408"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e8b848"; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = "#f4c85a"; g.font = "900 96px Georgia"; g.textAlign = "center"; g.fillText("FRUIT GRAND", w / 2, 112); g.font = "700 52px Georgia"; g.fillText("★ H O T E L ★", w / 2, 180); });
  add(new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.9), new THREE.MeshStandardMaterial({ map: signT, emissive: "#ffffff", emissiveMap: signT, emissiveIntensity: 0.35 })), -5.2, 3.7, -7.94);
  /* elevator bank: two dummy doors + the real one */
  const brass = mat("#c89a3a", { metalness: 1, roughness: 0.28 }), brassD = mat("#b88a30", { metalness: 1, roughness: 0.35 });
  for (const x of [-3.6, 3.6]) { box(2.2, 2.9, 0.06, brassD, x, 1.45, -7.96); box(0.02, 2.9, 0.07, mat("#3a2a10"), x, 1.45, -7.95); box(2.5, 0.14, 0.12, gold, x, 2.97, -7.94); for (const s of [-1, 1]) box(0.14, 3.0, 0.12, gold, x + s * 1.18, 1.5, -7.94);
    const ar = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 24, 1, false, -PI / 2, PI), gold); ar.rotation.x = PI / 2; add(ar, x, 3.15, -7.94); }
  for (const s of [-1, 1]) box(0.2, 3.1, 0.16, gold, s * 1.5, 1.55, -7.93); box(3.2, 0.18, 0.16, gold, 0, 3.08, -7.93);
  const doorL = box(1.42, 3.0, 0.06, brass, -0.7, 1.5, -8.06), doorR = box(1.42, 3.0, 0.06, brass, 0.7, 1.5, -8.06);
  for (const d of [doorL, doorR]) { const ln = mesh(new THREE.BoxGeometry(1.1, 2.6, 0.01), mat("#e8c060", { metalness: 1, roughness: 0.15 })); ln.position.z = 0.035; d.add(ln); }
  const setDoors = (k) => { doorL.position.copy(K(-0.7 - 1.38 * k, 1.5, -8.06)); doorR.position.copy(K(0.7 + 1.38 * k, 1.5, -8.06)); doorsK = k; };
  let doorsK = 0;
  /* dial above the real door */
  const dial = mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 32, 1, false, -PI / 2, PI), gold); dial.rotation.x = PI / 2; add(dial, 0, 3.2, -7.92);
  const dialF = mesh(new THREE.CircleGeometry(0.54, 32, 0, PI), mat("#f6ecd0", { roughness: 0.5 })); add(dialF, 0, 3.2, -7.895);
  for (let i = 0; i <= 10; i++) { const a = PI - (i / 10) * PI; const tk = mesh(new THREE.BoxGeometry(0.02, 0.08, 0.01), mat("#3a2a10")); tk.position.copy(K(Math.cos(a) * 0.46, 3.2 + Math.sin(a) * 0.46, -7.89)); tk.rotation.z = a - PI / 2; G.add(tk); }
  const needle = new THREE.Group(); add(needle, 0, 3.2, -7.88); { const n = mesh(new THREE.BoxGeometry(0.03, 0.46, 0.012), mat("#c81e1e")); n.position.y = 0.21; needle.add(n); const c = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), gold); c.rotation.x = PI / 2; needle.add(c); }
  /* car interior */
  const car = new THREE.Group(); G.add(car);
  const panel = mat("#8a4a22", { roughness: 0.4, clearcoat: 0.7 }), steel = mat("#b8bcc4", { metalness: 0.9, roughness: 0.35 });
  const cfl = mesh(new THREE.PlaneGeometry(3.6, 4), mat("#7a1a22", { roughness: 0.9 }), false); cfl.rotation.x = -PI / 2; add(cfl, 0, 0.005, -10, car);
  for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(4, 3.3), panel, false); w.rotation.y = -s * PI / 2; add(w, s * 1.8, 1.65, -10, car); box(0.04, 0.05, 3.8, gold, s * 1.74, 1.0, -10.05, car); }
  add(mesh(new THREE.PlaneGeometry(3.6, 3.3), steel, false), 0, 1.65, -12, car); box(3.4, 0.05, 0.04, gold, 0, 1.0, -11.95, car);
  for (const [w, x] of [[0.4, -1.6], [0.4, 1.6]]) { const f = mesh(new THREE.PlaneGeometry(w, 3.3), panel, false); f.rotation.y = PI; add(f, x, 1.65, -8.03, car); }
  const cc = mesh(new THREE.PlaneGeometry(3.6, 4), mat("#e8dcc0", { roughness: 0.8 }), false); cc.rotation.x = PI / 2; add(cc, 0, 3.3, -10, car);
  const cpan = mesh(new THREE.PlaneGeometry(2.4, 2.6), glow("#fff2d8"), false); cpan.rotation.x = PI / 2; add(cpan, 0, 3.29, -10, car);
  const carL = new THREE.PointLight("#fff0d8", 6, 6, 1.4); carL.position.copy(K(0, 3.0, -10)); scene.add(carL);
  /* digital floor display inside, above the door */
  const dc = document.createElement("canvas"); dc.width = 256; dc.height = 128; const dct = new THREE.CanvasTexture(dc); dct.colorSpace = THREE.SRGBColorSpace;
  const disp = mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshBasicMaterial({ map: dct, toneMapped: false }), false); disp.rotation.y = PI; add(disp, 0, 3.15, -8.16, car); { const hd = mesh(new THREE.PlaneGeometry(3.6, 0.3), panel, false); hd.rotation.y = PI; add(hd, 0, 3.15, -8.13, car); }
  /* button panel on the right wall (x +1.78) */
  const bp = new THREE.Group(); bp.position.copy(K(1.77, 1.45, -8.9)); bp.rotation.y = -PI / 2; car.add(bp);
  { const pl = mesh(new THREE.BoxGeometry(0.42, 0.95, 0.02), steel); bp.add(pl); }
  const btnOff = mat("#e8e0d0", { metalness: 0.5, roughness: 0.3 }), btnOn = new THREE.MeshBasicMaterial({ color: "#ffb030", toneMapped: false }); const btns = [];
  for (let i = 0; i < 30; i++) { const b = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 12), btnOff, false); b.rotation.x = PI / 2; b.position.set(-0.13 + (i % 3) * 0.13, -0.4 + Math.floor(i / 3) * 0.085, 0.015); bp.add(b); btns.push(b); }
  const setButtons = (n) => btns.forEach((b, i) => (b.material = i < n ? btnOn : btnOff));
  /* corridor shown outside the doors on upper floors */
  const cor = new THREE.Group(); G.add(cor);
  const wp = canvasTex(128, 128, (g, w) => { g.fillStyle = "#2a5a4a"; g.fillRect(0, 0, w, w); g.fillStyle = "#3a7a62"; for (let i = 0; i < 4; i++) g.fillRect(i * 32 + 12, 0, 8, w); g.fillStyle = "#d8b048"; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(i * 32 + 16, j * 32 + 16, 3, 0, PI * 2); g.fill(); } });
  wp.wrapS = wp.wrapT = THREE.RepeatWrapping; wp.repeat.set(6, 3); const wpm = mat("#ffffff", { map: wp, roughness: 0.85 });
  const cp = canvasTex(128, 128, (g, w) => { g.fillStyle = "#8a1a24"; g.fillRect(0, 0, w, w); g.strokeStyle = "#d8a048"; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, w - 20); g.beginPath(); g.moveTo(w / 2, 20); g.lineTo(w - 20, w / 2); g.lineTo(w / 2, w - 20); g.lineTo(20, w / 2); g.closePath(); g.stroke(); });
  cp.wrapS = cp.wrapT = THREE.RepeatWrapping; cp.repeat.set(2, 3);
  { const f = mesh(new THREE.PlaneGeometry(4.4, 6), mat("#ffffff", { map: cp, roughness: 0.95 }), false); f.rotation.x = -PI / 2; add(f, 0, 0.01, -4.95, cor);
    for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(6, 3.4), wpm, false); w.rotation.y = -s * PI / 2; add(w, s * 2.2, 1.7, -4.95, cor); box(0.05, 0.12, 6, gold, s * 2.17, 1.0, -4.95, cor);
      const dr = box(0.06, 2.3, 1.0, wood, s * 2.16, 1.15, -4.6, cor); const kn = mesh(new THREE.SphereGeometry(0.05, 10, 8), gold); kn.position.set(-s * 0.05, -0.1, 0.35); dr.add(kn);
      const sc = mesh(new THREE.SphereGeometry(0.12, 12, 8), glow("#ffe0a0"), false); add(sc, s * 2.12, 2.4, -6.2, cor); }
    const ce = mesh(new THREE.PlaneGeometry(4.4, 6), mat("#e8dcc0", { roughness: 0.9 }), false); ce.rotation.x = PI / 2; add(ce, 0, 3.4, -4.95, cor);
    for (const x of [-2.2, 2.2]) { const fw = mesh(new THREE.PlaneGeometry(0.9, 3.4), wpm, false); add(fw, x * 0.8, 1.7, -7.9, cor); } }
  const sc2 = document.createElement("canvas"); sc2.width = 512; sc2.height = 256; const st2 = new THREE.CanvasTexture(sc2); st2.colorSpace = THREE.SRGBColorSpace;
  const fsign = mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshStandardMaterial({ map: st2, emissive: "#ffffff", emissiveMap: st2, emissiveIntensity: 0.4 }), false); fsign.rotation.y = PI; add(fsign, 0, 1.9, -1.96, cor);
  { const bw = mesh(new THREE.PlaneGeometry(4.4, 3.4), wpm, false); bw.rotation.y = PI; add(bw, 0, 1.7, -1.95, cor); bw.position.z += 0.0; }
  const corL = new THREE.PointLight("#ffd8a0", 5, 7, 1.4); corL.position.copy(K(0, 3.0, -5)); scene.add(corL);
  let curF = -1;
  const setFloor = (n) => { const fi = Math.round(n); needle.rotation.z = PI / 2 - (Math.max(0, Math.min(30, n)) / 30) * PI;
    if (fi !== curF) { curF = fi; const g = dc.getContext("2d"); g.fillStyle = "#120806"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#ff8a2a"; g.font = "900 96px monospace"; g.textAlign = "center"; g.fillText(fi <= 0 ? "L" : String(fi), 128, 102); dct.needsUpdate = true;
      const h = sc2.getContext("2d"); h.fillStyle = "#2a1408"; h.fillRect(0, 0, 512, 256); h.strokeStyle = "#e8b848"; h.lineWidth = 10; h.strokeRect(12, 12, 488, 232); h.fillStyle = "#f4c85a"; h.font = "900 120px Georgia"; h.textAlign = "center"; h.fillText(fi <= 0 ? "LOBBY" : "FLOOR " + fi, 256, 170); st2.needsUpdate = true; } };
  /* reception desk + bell */
  const desk = new THREE.Group(); desk.position.copy(K(-5.4, 0, -3.2)); G.add(desk);
  { const b = mesh(new THREE.BoxGeometry(4.2, 1.15, 1.0), wood); b.position.y = 0.575; desk.add(b); const top = mesh(new THREE.BoxGeometry(4.4, 0.08, 1.15), mat("#2a2420", { roughness: 0.15, metalness: 0.3 })); top.position.y = 1.19; desk.add(top);
    const tr = mesh(new THREE.BoxGeometry(4.22, 0.06, 0.02), gold); tr.position.set(0, 0.9, 0.51); desk.add(tr); }
  const bell = new THREE.Group(); bell.position.copy(K(-4.4, 1.23, -3.0)); G.add(bell); { const b = mesh(new THREE.SphereGeometry(0.11, 16, 8, 0, PI * 2, 0, PI / 2), gold); bell.add(b); const bb = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 16), mat("#222")); bell.add(bb); const nb = mesh(new THREE.SphereGeometry(0.025, 8, 6), gold); nb.position.y = 0.12; bell.add(nb); }
  const keys = mesh(new THREE.BoxGeometry(2.4, 1.4, 0.12), wood); add(keys, -5.4, 2.1, -7.9); for (let i = 0; i < 18; i++) { const k_ = mesh(new THREE.BoxGeometry(0.05, 0.14, 0.02), gold); add(k_, -6.4 + (i % 9) * 0.25, 2.5 - Math.floor(i / 9) * 0.55, -7.82); }
  /* columns, palms, runner, cart */
  for (const [x, z] of [[-7, -5.5], [7, -5.5], [-7, 3], [7, 3]]) { const c = mesh(new THREE.CylinderGeometry(0.38, 0.42, H, 24), mat("#f4ecdc", { roughness: 0.3 })); add(c, x, H / 2, z); box(1.0, 0.3, 1.0, gold, x, 0.15, z); box(1.0, 0.3, 1.0, gold, x, H - 0.15, z); }
  for (const [x, z] of [[-2.6, -6.9], [2.6, -6.9], [7.8, 5]]) { const pot = mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.8, 16), gold); add(pot, x, 0.4, z);
    for (let i = 0; i < 7; i++) { const lf = mesh(new THREE.ConeGeometry(0.14, 1.6, 6), mat("#2a8a3a", { roughness: 0.6 })); const a = i / 7 * PI * 2; lf.position.copy(K(x + Math.cos(a) * 0.35, 1.5, z + Math.sin(a) * 0.35)); lf.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); G.add(lf); } }
  const run = mesh(new THREE.PlaneGeometry(2.6, 12), mat("#9a1a26", { roughness: 0.95 }), false); run.rotation.x = -PI / 2; add(run, 0, 0.012, -1.9);
  for (const s of [-1, 1]) box(0.08, 0.01, 12, gold, s * 1.3, 0.016, -1.9);
  const cart = new THREE.Group(); cart.position.copy(K(4.6, 0, -3.6)); cart.rotation.y = -0.4; G.add(cart);
  { const bs = mesh(new THREE.BoxGeometry(1.4, 0.08, 0.8), mat("#9a1a26")); bs.position.y = 0.3; cart.add(bs); for (const s of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.9, 8), gold); p.position.set(s * 0.68, 1.25, 0); cart.add(p); }
    const ar = mesh(new THREE.TorusGeometry(0.68, 0.025, 8, 24, PI), gold); ar.position.y = 2.2; cart.add(ar);
    [["#3a6ab8", 0.9, 0.55, 0.5, -0.2, 0.62], ["#c84a2a", 0.7, 0.4, 0.45, 0.25, 1.08], ["#2a8a5a", 0.5, 0.6, 0.35, -0.25, 1.15]].forEach(([c, w, h, d, x, y]) => { const s = mesh(new THREE.BoxGeometry(w, h, d), mat(c, { roughness: 0.5 })); s.position.set(x, y, 0); cart.add(s); }); }
  /* stairs door */
  box(1.4, 2.6, 0.05, mat("#3a2a20"), 6.6, 1.3, -7.98); const st = new THREE.Group(); st.position.copy(K(5.95, 0, -7.93)); G.add(st);
  { const d = mesh(new THREE.BoxGeometry(1.3, 2.5, 0.07), mat("#8a8e98", { metalness: 0.6, roughness: 0.4 })); d.position.set(0.65, 1.25, 0); st.add(d); const bar = mesh(new THREE.BoxGeometry(0.9, 0.06, 0.08), steel); bar.position.set(0.7, 1.1, 0.06); st.add(bar); }
  const exT = canvasTex(256, 96, (g, w, h) => { g.fillStyle = "#0a6a2a"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8ffe8"; g.font = "900 64px Inter"; g.textAlign = "center"; g.fillText("STAIRS", w / 2, 70); });
  add(mesh(new THREE.PlaneGeometry(0.9, 0.34), new THREE.MeshBasicMaterial({ map: exT, toneMapped: false }), false), 6.6, 2.95, -7.94);
  const stairsBack = mesh(new THREE.PlaneGeometry(1.4, 2.6), mat("#5a5e68", { roughness: 0.8 }), false); add(stairsBack, 6.6, 1.3, -8.6);
  const setStairs = (k) => { st.rotation.y = -1.7 * k; };
  /* chandelier + lights */
  const ch = new THREE.Group(); ch.position.copy(K(0, 4.2, -1)); G.add(ch); const tw = [];
  { const r = mesh(new THREE.TorusGeometry(0.9, 0.04, 8, 32), gold); r.rotation.x = PI / 2; ch.add(r); const r2 = mesh(new THREE.TorusGeometry(0.5, 0.03, 8, 24), gold); r2.rotation.x = PI / 2; r2.position.y = -0.3; ch.add(r2);
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; const b = mesh(new THREE.SphereGeometry(0.06, 8, 6), glow("#fff2c8"), false); b.position.set(Math.cos(a) * 0.9, 0.08, Math.sin(a) * 0.9); ch.add(b); tw.push(b); }
    const rod = mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 6), gold); rod.position.y = 0.5; ch.add(rod); }
  const chL = new THREE.PointLight("#ffe0a8", 14, 14, 1.2); chL.position.copy(K(0, 3.8, -1)); scene.add(chL);
  const pl = []; for (const [x, z] of [[-5, -4], [5, -4], [-5, 3.5], [5, 3.5]]) { const l = new THREE.PointLight("#ffe8c8", 7, 11, 1.3); l.position.copy(K(x, 4.6, z)); scene.add(l); pl.push(l); }
  const update = (t) => { tw.forEach((b, i) => b.scale.setScalar(0.85 + 0.3 * hash(Math.floor(t * 8) + i * 13))); cor.visible = curF > 0 && doorsK > 0.3; corL.visible = cor.visible; };
  const lights = (k) => { pl.forEach((l) => (l.intensity = 7 * k)); chL.intensity = 14 * k; carL.intensity = 6 * Math.max(k, 0.5); corL.intensity = 5 * Math.max(k, 0.5); };
  setDoors(0); setFloor(0); update(0);
  return { group: G, K, setDoors, setFloor, setButtons, setStairs, bell, desk, cart, needle, carL, update, lights };
}

/* ---------- EP145: makeZoo — a sunny zoo. Grass (40 x 40) with a sand path along z = 2.5, a big monkey cage (x -3..3, z -6..0, 4 m tall,
   instanced bars, a hinged barred door in the front at x -0.8..0.8: setDoor(k), 1 = wide open), inside: a climbing tree, a tyre swing,
   rocks and the prize — a GOLDEN BANANA on a stump (prize at K(1.6, 0.95, -4.4)). A sign board above the door: setSign(text, sub, col).
   Three cartoon monkeys (monkeys[i] = {g, arm, tail}; place/animate them yourself, helper monkeyWave(m, t)). Penguin pool on the right
   (x 7.5, z -3, r 3) with four waddling penguins, a giraffe behind a fence on the left (x -8, z -6), a striped ticket kiosk (x -7.5, z 3.5),
   round trees and lamps. update(t) swings the tyre, waddles penguins, bobs the giraffe; lights(k) dims the sun fill. ---------- */
function makeZoo(o = {}) {
  const OX = o.x ?? -1260000, K = (x, y, z) => V(OX + x, y, z), G = new THREE.Group(); scene.add(G);
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const add = (m_, x, y, z) => { m_.position.copy(K(x, y, z)); G.add(m_); return m_; };
  const box = (w, h, d, m_, x, y, z) => add(mesh(new THREE.BoxGeometry(w, h, d), m_), x, y, z);
  const gt = canvasTex(256, 256, (g, w) => { g.fillStyle = "#5aa83a"; g.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { g.fillStyle = hash(i) > 0.5 ? "rgba(120,200,80,0.5)" : "rgba(40,110,30,0.5)"; g.fillRect(hash(i * 3.1) * w, hash(i * 7.7) * w, 2, 5); } });
  gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(12, 12);
  const gr = mesh(new THREE.PlaneGeometry(60, 60), mat("#ffffff", { map: gt, roughness: 0.95 }), false); gr.rotation.x = -PI / 2; gr.receiveShadow = true; add(gr, 0, 0, 0);
  const pth = mesh(new THREE.PlaneGeometry(60, 3.4), mat("#e8cc98", { roughness: 0.95 }), false); pth.rotation.x = -PI / 2; pth.receiveShadow = true; add(pth, 0, 0.01, 2.6);
  const inner = mesh(new THREE.PlaneGeometry(6, 6), mat("#c8a870", { roughness: 1 }), false); inner.rotation.x = -PI / 2; inner.receiveShadow = true; add(inner, 0, 0.012, -3);
  /* cage */
  const barM = mat("#3a4a3a", { metalness: 0.7, roughness: 0.4 }), bars = []; const CW = 3, CZ0 = -6, CZ1 = 0, CH = 4;
  for (let x = -CW; x <= CW + 1e-6; x += 0.25) { if (Math.abs(x) > 0.85) bars.push([x, CZ1]); bars.push([x, CZ0]); }
  for (let z = CZ0 + 0.25; z < CZ1 - 1e-6; z += 0.25) { bars.push([-CW, z]); bars.push([CW, z]); }
  const bi = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, CH, 6), barM, bars.length); const m4 = new THREE.Matrix4();
  bars.forEach(([x, z], i) => { const p = K(x, CH / 2, z); m4.makeTranslation(p.x, p.y, p.z); bi.setMatrixAt(i, m4); }); bi.castShadow = true; G.add(bi);
  for (const z of [CZ0, CZ1]) { box(2 * CW + 0.1, 0.12, 0.12, barM, 0, CH, z); box(2 * CW + 0.1, 0.1, 0.1, barM, 0, 0.08, z); }
  for (const x of [-CW, CW]) { box(0.12, 0.12, 6.1, barM, x, CH, -3); box(0.1, 0.1, 6.1, barM, x, 0.08, -3); }
  for (let x = -CW; x <= CW; x += 1) box(0.06, 0.06, 6, barM, x, CH, -3);
  for (const x of [-CW, CW]) for (const z of [CZ0, CZ1]) box(0.22, CH + 0.2, 0.22, barM, x, (CH + 0.2) / 2, z);
  box(0.16, CH, 0.16, barM, -0.85, CH / 2, 0); box(0.16, CH, 0.16, barM, 0.85, CH / 2, 0);
  const door = new THREE.Group(); door.position.copy(K(-0.82, 0, 0)); G.add(door);
  for (let x = 0.12; x < 1.62; x += 0.25) { const b = mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 6), barM); b.position.set(x, 1.45, 0); door.add(b); }
  for (const y of [0.12, 1.45, 2.8]) { const b = mesh(new THREE.BoxGeometry(1.64, 0.08, 0.08), barM); b.position.set(0.82, y, 0); door.add(b); }
  box(1.8, 1.2, 0.12, barM, 0, 3.4, 0);
  const lock = mesh(new THREE.BoxGeometry(0.16, 0.2, 0.1), mat("#d8a838", { metalness: 1, roughness: 0.3 })); lock.position.set(1.5, 1.45, 0.08); door.add(lock);
  const setDoor = (k) => { door.rotation.y = -1.9 * k; };
  const sc = document.createElement("canvas"); sc.width = 1024; sc.height = 300; const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
  const sign = mesh(new THREE.PlaneGeometry(3.6, 1.05), mat("#ffffff", { map: st, roughness: 0.6 }), false); add(sign, 0, 4.75, 0.1); box(3.8, 1.2, 0.08, mat("#6a3a1a", { roughness: 0.8 }), 0, 4.75, 0.04);
  for (const x of [-1.5, 1.5]) box(0.1, 0.8, 0.1, mat("#6a3a1a"), x, 4.1, 0.05);
  const setSign = (t1, t2, col = "#ffd23a") => { const g = sc.getContext("2d"); g.fillStyle = "#2a5a2a"; g.fillRect(0, 0, 1024, 300); g.strokeStyle = "#e8d8a0"; g.lineWidth = 14; g.strokeRect(14, 14, 996, 272);
    g.fillStyle = col; g.font = "italic 900 130px Inter"; g.textAlign = "center"; g.fillText(t1, 512, 165); g.fillStyle = "#ffffff"; g.font = "800 52px Inter"; g.fillText(t2 || "", 512, 250); st.needsUpdate = true; };
  setSign("MONKEY HOUSE", "PLEASE DO NOT FEED");
  /* inside: tree, tyre swing, rocks, prize */
  const bark = mat("#7a5230", { roughness: 0.9 }), leaf = mat("#3a9a3a", { roughness: 0.8 });
  const tr = mesh(new THREE.CylinderGeometry(0.18, 0.26, 3.4, 10), bark); add(tr, -1.8, 1.7, -4.6);
  for (const [a, l, y] of [[0.9, 1.4, 2.4], [-1.0, 1.2, 2.0], [2.4, 1.1, 2.9]]) { const b = mesh(new THREE.CylinderGeometry(0.07, 0.1, l, 8), bark); b.position.copy(K(-1.8 + Math.cos(a) * l * 0.4, y, -4.6 + Math.sin(a) * l * 0.4)); b.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); G.add(b); }
  for (const [x, y, z, r] of [[-1.8, 3.4, -4.6, 0.9], [-1.2, 3.2, -4.2, 0.6], [-2.3, 3.1, -5.0, 0.6]]) add(mesh(new THREE.SphereGeometry(r, 14, 10), leaf), x, y, z);
  const swing = new THREE.Group(); swing.position.copy(K(0.6, CH, -2.6)); G.add(swing);
  { for (const s of [-1, 1]) { const r = mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.6, 4), mat("#c8b080")); r.position.set(s * 0.25, -1.3, 0); swing.add(r); } const ty = mesh(new THREE.TorusGeometry(0.32, 0.13, 10, 20), mat("#1a1a1a", { roughness: 0.8 })); ty.position.y = -2.7; swing.add(ty); }
  for (const [x, z, r] of [[2.1, -5.2, 0.6], [-2.4, -1.2, 0.45], [2.5, -1.0, 0.35]]) { const rk = mesh(new THREE.DodecahedronGeometry(r, 0), mat("#8a8478", { roughness: 0.9 })); rk.scale.y = 0.7; add(rk, x, r * 0.5, z); }
  const stump = mesh(new THREE.CylinderGeometry(0.35, 0.42, 0.9, 14), bark); add(stump, 1.6, 0.45, -4.4);
  const prize = new THREE.Group(); prize.position.copy(K(1.6, 0.95, -4.4)); G.add(prize);
  { const gm = mat("#ffcf3a", { metalness: 1, roughness: 0.2, emissive: "#5a3a00", emissiveIntensity: 0.45 }); const cv = new THREE.CatmullRomCurve3([V(-0.28, 0.25, 0), V(-0.12, 0.08, 0), V(0.12, 0.08, 0), V(0.3, 0.28, 0)]);
    const b = mesh(new THREE.TubeGeometry(cv, 20, 0.075, 10), gm); prize.add(b); const tip = mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.08, 6), mat("#5a3a10")); tip.position.set(-0.3, 0.29, 0); prize.add(tip); }
  const prizeL = new THREE.PointLight("#ffd860", 4, 3, 1.5); prizeL.position.copy(K(1.6, 1.8, -4.0)); scene.add(prizeL);
  /* monkeys */
  const fur = mat("#7a4a26", { roughness: 0.95 }), skin = mat("#e8c098", { roughness: 0.7 }), blk = mat("#111", { roughness: 0.3 });
  const monkeys = [0, 1, 2].map((i) => { const g = new THREE.Group(); G.add(g); const sc_ = 0.8 + 0.12 * i;
    const b = mesh(new THREE.SphereGeometry(0.32, 16, 12), fur); b.scale.set(1, 1.15, 0.9); b.position.y = 0.55; g.add(b); const be = mesh(new THREE.SphereGeometry(0.22, 14, 10), skin); be.position.set(0, 0.52, 0.18); be.scale.set(1, 1.2, 0.6); g.add(be);
    const hd = new THREE.Group(); hd.position.y = 1.05; g.add(hd); const h = mesh(new THREE.SphereGeometry(0.26, 16, 12), fur); hd.add(h); const fc = mesh(new THREE.SphereGeometry(0.19, 14, 10), skin); fc.position.set(0, -0.04, 0.13); fc.scale.set(1.1, 0.9, 0.8); hd.add(fc);
    for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.045, 10, 8), blk); e.position.set(s * 0.08, 0.04, 0.27); hd.add(e); const ear = mesh(new THREE.SphereGeometry(0.1, 10, 8), skin); ear.position.set(s * 0.27, 0.02, 0); ear.scale.z = 0.5; hd.add(ear);
      const lg = mesh(new THREE.CapsuleGeometry(0.07, 0.25, 4, 8), fur); lg.position.set(s * 0.15, 0.17, 0.05); g.add(lg); }
    const mo = mesh(new THREE.SphereGeometry(0.06, 10, 8), mat("#5a1a1a")); mo.position.set(0, -0.1, 0.27); mo.scale.set(1.3, 0.6, 0.5); hd.add(mo);
    const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.3, 0.75, 0); g.add(a); const u = mesh(new THREE.CapsuleGeometry(0.06, 0.45, 4, 8), fur); u.position.y = -0.28; a.add(u); const hn = mesh(new THREE.SphereGeometry(0.07, 8, 6), skin); hn.position.y = -0.56; a.add(hn); a.rotation.z = s * 0.3; return a; });
    const tcv = new THREE.CatmullRomCurve3([V(0, 0.4, -0.25), V(0, 0.3, -0.55), V(0, 0.65, -0.75), V(0, 0.9, -0.6)]); const tail = mesh(new THREE.TubeGeometry(tcv, 16, 0.035, 6), fur); g.add(tail);
    g.scale.setScalar(sc_); return { g, head: hd, arms, tail, mouth: mo }; });
  const monkeyWave = (m, t, s = 1) => { m.arms[s > 0 ? 1 : 0].rotation.z = s * (2.6 + 0.35 * Math.sin(t * 12)); };
  /* penguin pool */
  const pool = mesh(new THREE.CylinderGeometry(3, 3, 0.5, 40, 1, true), mat("#e8eef4", { roughness: 0.6, side: THREE.DoubleSide })); add(pool, 7.5, 0.25, -3);
  const water = mesh(new THREE.CircleGeometry(2.95, 40), mat("#3ab8e8", { roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.88 }), false); water.rotation.x = -PI / 2; add(water, 7.5, 0.32, -3);
  const ice = mesh(new THREE.DodecahedronGeometry(1.0, 0), mat("#f4fbff", { roughness: 0.3 })); ice.scale.set(1.3, 0.6, 1); add(ice, 7.9, 0.5, -3.6);
  const pengs = [0, 1, 2, 3].map((i) => { const g = new THREE.Group(); G.add(g); const b = mesh(new THREE.SphereGeometry(0.22, 14, 10), mat("#1a1a22", { roughness: 0.5 })); b.scale.set(1, 1.5, 0.95); b.position.y = 0.33; g.add(b);
    const bl = mesh(new THREE.SphereGeometry(0.2, 14, 10), mat("#f4f4f4")); bl.scale.set(0.85, 1.35, 0.6); bl.position.set(0, 0.3, 0.1); g.add(bl); const bk = mesh(new THREE.ConeGeometry(0.05, 0.12, 6), mat("#ff9a1a")); bk.rotation.x = PI / 2; bk.position.set(0, 0.52, 0.22); g.add(bk);
    for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.025, 8, 6), mat("#fff")); e.position.set(s * 0.07, 0.58, 0.17); g.add(e); } return g; });
  /* giraffe behind a fence */
  const gir = new THREE.Group(); gir.position.copy(K(-8.5, 0, -7)); gir.rotation.y = 0.5; G.add(gir);
  { const gt2 = canvasTex(128, 128, (g, w) => { g.fillStyle = "#f0c050"; g.fillRect(0, 0, w, w); g.fillStyle = "#a8602a"; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(hash(i) * w, hash(i * 3) * w, 10 + 8 * hash(i * 5), 8 + 6 * hash(i * 7), hash(i) * 3, 0, PI * 2); g.fill(); } });
    const gm = mat("#ffffff", { map: gt2, roughness: 0.8 }); const b = mesh(new THREE.SphereGeometry(0.8, 16, 12), gm); b.scale.set(0.8, 0.7, 1.4); b.position.y = 2.1; gir.add(b);
    for (const [x, z] of [[-0.35, 0.7], [0.35, 0.7], [-0.35, -0.7], [0.35, -0.7]]) { const l = mesh(new THREE.CylinderGeometry(0.08, 0.06, 1.8, 8), gm); l.position.set(x, 0.9, z); gir.add(l); }
    const nk = new THREE.Group(); nk.position.set(0, 2.4, 0.9); gir.add(nk); gir.userData.neck = nk; const n = mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.4, 10), gm); n.position.y = 1.1; n.rotation.x = 0.25; nk.add(n);
    const hh = mesh(new THREE.SphereGeometry(0.28, 14, 10), gm); hh.scale.set(0.8, 0.8, 1.4); hh.position.set(0, 2.35, 0.5); nk.add(hh); for (const s of [-1, 1]) { const o_ = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 6), mat("#a8602a")); o_.position.set(s * 0.1, 2.6, 0.35); nk.add(o_); const e = mesh(new THREE.SphereGeometry(0.04, 8, 6), blk); e.position.set(s * 0.16, 2.42, 0.62); nk.add(e); } }
  for (let x = -12; x <= -5; x += 0.5) box(0.08, 1.2, 0.08, mat("#8a6a40"), x, 0.6, -4.5); box(7.2, 0.08, 0.06, mat("#8a6a40"), -8.5, 1.1, -4.5); box(7.2, 0.08, 0.06, mat("#8a6a40"), -8.5, 0.6, -4.5);
  /* kiosk */
  const ki = new THREE.Group(); ki.position.copy(K(-7.5, 0, 5.4)); G.add(ki);
  { const b = mesh(new THREE.BoxGeometry(2.4, 2.2, 1.6), mat("#f4ecdc", { roughness: 0.7 })); b.position.y = 1.1; ki.add(b);
    const aw = canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#e83a3a"; g.fillRect(i * 32, 0, 32, h); } }); const a = mesh(new THREE.BoxGeometry(2.8, 0.1, 1.0), mat("#ffffff", { map: aw })); a.position.set(0, 2.35, 1.0); a.rotation.x = 0.35; ki.add(a);
    const kt = canvasTex(512, 128, (g, w, h) => { g.fillStyle = "#e83a3a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "italic 900 80px Inter"; g.textAlign = "center"; g.fillText("ZOO TICKETS", w / 2, 95); }); const ks = mesh(new THREE.PlaneGeometry(2.2, 0.55), mat("#ffffff", { map: kt })); ks.position.set(0, 2.75, 0.81); ki.add(ks); }
  /* trees + lamps */
  for (const [x, z, s] of [[-12, -2, 1.2], [12, -8, 1.4], [-5, -10, 1.1], [5, -11, 1.3], [13, 1, 1.0], [-13, 6, 1.2], [10, 8, 1.1], [-3, 10, 1.0]]) { const t_ = mesh(new THREE.CylinderGeometry(0.2 * s, 0.28 * s, 2.4 * s, 8), bark); add(t_, x, 1.2 * s, z); add(mesh(new THREE.SphereGeometry(1.4 * s, 14, 10), leaf), x, 2.9 * s, z); }
  const sunFill = new THREE.HemisphereLight("#cfe8ff", "#6a8a3a", 0.8); sunFill.position.copy(K(0, 10, 0)); scene.add(sunFill);
  const update = (t) => { swing.rotation.z = 0.18 * Math.sin(t * 1.6);
    pengs.forEach((p, i) => { const a = t * 0.4 + i * PI / 2; const r = i % 2 ? 1.6 : 2.2; p.position.copy(K(7.5 + Math.cos(a) * r, i === 1 ? 0.3 : 0.32 + (i === 3 ? 0.2 : 0), -3 + Math.sin(a) * r)); if (i === 3) p.position.copy(K(7.7, 0.8, -3.5)); p.rotation.y = -a; p.rotation.z = 0.12 * Math.sin(t * 9 + i); });
    gir.userData.neck.rotation.x = 0.08 * Math.sin(t * 0.8); };
  const lights = (k) => { sunFill.intensity = 0.8 * k; };
  setDoor(0); update(0);
  return { group: G, K, setDoor, setSign, door, prize, prizeL, monkeys, monkeyWave, pengs, giraffe: gir, swing, update, lights };
}

/* ---------- EP148: makeCastle — a royal throne room. Flagstone floor (x -8..8, z -10..8), stone walls 7 m high with red & gold banners,
   tall arched windows with light shafts, a red carpet to a stepped dais (z -7..-9.5) with a golden throne, the CROWN on a velvet cushion on
   a pedestal (crown at crownPos, K(0, 1.32, -5.4)), two striped sentry boxes either side of the pedestal (sentry[0|1] = their floor
   positions, guards stand inside at z -5.6), wall torches with flickering flames, an iron candle chandelier, four suits of armour along the
   walls and a big clock above the throne: setClock(h, m) moves the hands. update(t) flickers the torches; lights(k) dims. ---------- */
function makeCastle(o = {}) {
  const OX = o.x ?? -1380000, K = (x, y, z) => V(OX + x, y, z), G = new THREE.Group(); scene.add(G);
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const add = (m_, x, y, z, p = G) => { m_.position.copy(K(x, y, z)); p.add(m_); return m_; };
  const box = (w, h, d, m_, x, y, z) => add(mesh(new THREE.BoxGeometry(w, h, d), m_), x, y, z);
  const stoneT = (light) => canvasTex(256, 256, (g, w) => { g.fillStyle = light ? "#9a9488" : "#7a746a"; g.fillRect(0, 0, w, w); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { const x = c * 64 + (r % 2) * 32, y = r * 32; const v = 0.85 + 0.3 * hash(r * 7 + c * 3);
    g.fillStyle = `rgba(${Math.floor(150 * v)},${Math.floor(144 * v)},${Math.floor(134 * v)},1)`; g.fillRect(x + 2, y + 2, 60, 28); g.fillRect(x - 64 + 2, y + 2, 60, 28); } g.strokeStyle = "rgba(40,36,30,0.6)"; g.lineWidth = 3; for (let r = 0; r <= 8; r++) { g.beginPath(); g.moveTo(0, r * 32); g.lineTo(w, r * 32); g.stroke(); } });
  const wT = stoneT(false); wT.wrapS = wT.wrapT = THREE.RepeatWrapping; wT.repeat.set(4, 3); const wallM = mat("#ffffff", { map: wT, roughness: 0.95 });
  const fT = canvasTex(256, 256, (g, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 0.8 + 0.3 * hash(i * 5 + j * 11); g.fillStyle = `rgb(${Math.floor(120 * v)},${Math.floor(112 * v)},${Math.floor(100 * v)})`; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } });
  fT.wrapS = fT.wrapT = THREE.RepeatWrapping; fT.repeat.set(5, 6);
  const fl = mesh(new THREE.PlaneGeometry(16, 18), mat("#ffffff", { map: fT, roughness: 0.8 }), false); fl.rotation.x = -PI / 2; fl.receiveShadow = true; add(fl, 0, 0, -1);
  const H = 7; add(mesh(new THREE.PlaneGeometry(16, H), wallM, false), 0, H / 2, -10);
  for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(18, H), wallM, false); w.rotation.y = -s * PI / 2; add(w, s * 8, H / 2, -1); }
  const ceil = mesh(new THREE.PlaneGeometry(16, 18), mat("#3a3028", { roughness: 1 }), false); ceil.rotation.x = PI / 2; add(ceil, 0, H, -1);
  for (let z = -8; z <= 6; z += 3.5) box(16, 0.4, 0.4, mat("#4a3420", { roughness: 0.9 }), 0, H - 0.25, z);
  /* windows + light shafts */
  const winM = glow("#bcd8ff"); const shafts = [];
  for (const s of [-1, 1]) for (const z of [-5, 0.5, 5]) { const wn = mesh(new THREE.PlaneGeometry(1.4, 3.2), winM, false); wn.rotation.y = -s * PI / 2; add(wn, s * 7.98, 4.0, z); const ar = mesh(new THREE.CircleGeometry(0.7, 16, 0, PI), winM, false); ar.rotation.y = -s * PI / 2; add(ar, s * 7.98, 5.6, z);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.6, 7, 12, 1, true), new THREE.MeshBasicMaterial({ color: "#fff4d8", transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    sh.position.copy(K(s * 5.4, 2.4, z)); sh.rotation.z = s * 0.85; G.add(sh); shafts.push(sh); }
  /* banners */
  const banT = canvasTex(128, 384, (g, w, h) => { g.fillStyle = "#a81424"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8b838"; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 40, w, 6); g.beginPath(); g.moveTo(w / 2, 120); g.lineTo(w / 2 + 34, 170); g.lineTo(w / 2, 220); g.lineTo(w / 2 - 34, 170); g.closePath(); g.fill();
    g.beginPath(); g.arc(w / 2, 280, 22, 0, PI * 2); g.fill(); g.fillStyle = "#a81424"; g.beginPath(); g.moveTo(0, h); g.lineTo(w / 2, h - 34); g.lineTo(w, h); g.fill(); });
  const banM = mat("#ffffff", { map: banT, roughness: 0.9, side: THREE.DoubleSide, transparent: true });
  for (const x of [-5.5, -2.8, 2.8, 5.5]) { const b = mesh(new THREE.PlaneGeometry(1.2, 3.6), banM, false); add(b, x, 4.6, -9.95); box(1.5, 0.08, 0.08, mat("#3a2a1a"), x, 6.45, -9.9); }
  /* carpet + dais + throne */
  const cp = mesh(new THREE.PlaneGeometry(2.4, 14), mat("#9a1020", { roughness: 0.95 }), false); cp.rotation.x = -PI / 2; add(cp, 0, 0.01, 0); for (const s of [-1, 1]) box(0.1, 0.012, 14, mat("#e8b838", { metalness: 0.8, roughness: 0.3 }), s * 1.2, 0.015, 0);
  const stoneM = mat("#8a8478", { roughness: 0.85 }); box(6, 0.25, 3.2, stoneM, 0, 0.125, -8.4); box(4.6, 0.25, 2.4, stoneM, 0, 0.375, -8.7); const dc = mesh(new THREE.PlaneGeometry(2.0, 2.6), mat("#9a1020", { roughness: 0.95 }), false); dc.rotation.x = -PI / 2; add(dc, 0, 0.505, -8.4);
  const gold = mat("#e8b838", { metalness: 1, roughness: 0.25 }), velvet = mat("#6a0a1a", { roughness: 0.8 });
  const throne = new THREE.Group(); throne.position.copy(K(0, 0.5, -9.0)); G.add(throne);
  { const st = mesh(new THREE.BoxGeometry(1.4, 0.5, 1.1), gold); st.position.y = 0.45; throne.add(st); const cu = mesh(new THREE.BoxGeometry(1.2, 0.15, 0.95), velvet); cu.position.y = 0.76; throne.add(cu);
    const bk = mesh(new THREE.BoxGeometry(1.4, 2.6, 0.2), gold); bk.position.set(0, 1.7, -0.48); throne.add(bk); const bv = mesh(new THREE.BoxGeometry(1.0, 2.0, 0.05), velvet); bv.position.set(0, 1.6, -0.36); throne.add(bv);
    const top = mesh(new THREE.SphereGeometry(0.22, 14, 10), gold); top.position.set(0, 3.1, -0.48); throne.add(top); for (const s of [-1, 1]) { const ar = mesh(new THREE.BoxGeometry(0.16, 0.5, 1.0), gold); ar.position.set(s * 0.72, 1.0, 0); throne.add(ar); } }
  /* pedestal + crown */
  const ped = mesh(new THREE.CylinderGeometry(0.4, 0.5, 1.05, 20), mat("#e8e0d0", { roughness: 0.4 })); add(ped, 0, 0.525, -5.4);
  const cush = mesh(new THREE.BoxGeometry(0.7, 0.16, 0.7), velvet); add(cush, 0, 1.13, -5.4); for (const [x, z] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) add(mesh(new THREE.SphereGeometry(0.05, 8, 6), gold), x, 1.13, -5.4 + z);
  const crown = new THREE.Group(); crown.position.copy(K(0, 1.22, -5.4)); G.add(crown);
  { const cg = mat("#ffcf3a", { metalness: 1, roughness: 0.18, emissive: "#5a3a00", emissiveIntensity: 0.35 }); const band = mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.16, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#ffcf3a", metalness: 1, roughness: 0.18, emissive: "#5a3a00", emissiveIntensity: 0.35, side: THREE.DoubleSide })); band.position.y = 0.08; crown.add(band);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; const sp = mesh(new THREE.ConeGeometry(0.06, 0.2, 6), cg); sp.position.set(Math.cos(a) * 0.25, 0.25, Math.sin(a) * 0.25); crown.add(sp); const bl = mesh(new THREE.SphereGeometry(0.028, 8, 6), cg); bl.position.set(Math.cos(a) * 0.25, 0.36, Math.sin(a) * 0.25); crown.add(bl);
      const gem = mesh(new THREE.OctahedronGeometry(0.035, 0), glow(["#ff2a4a", "#2a8aff", "#2aff8a"][i % 3])); gem.position.set(Math.cos(a) * 0.26, 0.08, Math.sin(a) * 0.26); crown.add(gem); }
    const vel = mesh(new THREE.SphereGeometry(0.22, 16, 10, 0, PI * 2, 0, PI / 2), velvet); vel.position.y = 0.06; crown.add(vel); }
  const crownL = new THREE.SpotLight("#fff0c8", 20, 8, 0.3, 0.5, 1.2); crownL.position.copy(K(0, 6.5, -4.0)); crownL.target.position.copy(K(0, 1.2, -5.4)); scene.add(crownL, crownL.target);
  /* sentry boxes */
  const sT = canvasTex(64, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#e8e0d0" : "#a81424"; g.fillRect(0, i * 32, w, 32); } });
  const sM = mat("#ffffff", { map: sT, roughness: 0.6 }); const sentry = [];
  for (const s of [-1, 1]) { const x = s * 2.2, z = -5.9; const g = new THREE.Group(); g.position.copy(K(x, 0, z)); G.add(g);
    for (const sx of [-1, 1]) { const p = mesh(new THREE.BoxGeometry(0.1, 3.2, 1.2), sM); p.position.set(sx * 0.75, 1.6, 0); g.add(p); } const bk = mesh(new THREE.BoxGeometry(1.6, 3.2, 0.1), sM); bk.position.set(0, 1.6, -0.6); g.add(bk);
    const rf = mesh(new THREE.ConeGeometry(1.15, 0.8, 4), mat("#2a2a30", { roughness: 0.6 })); rf.position.y = 3.6; rf.rotation.y = PI / 4; g.add(rf); sentry.push(K(x, 0, z + 0.15)); }
  /* clock above the throne */
  const clk = new THREE.Group(); clk.position.copy(K(0, 5.3, -9.9)); G.add(clk);
  const ct = canvasTex(256, 256, (g, w) => { g.fillStyle = "#f4ecd8"; g.beginPath(); g.arc(w / 2, w / 2, 124, 0, PI * 2); g.fill(); g.strokeStyle = "#3a2a10"; g.lineWidth = 8; g.stroke(); g.fillStyle = "#2a1a08"; g.font = "700 30px Georgia"; g.textAlign = "center";
    ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((n, i) => { const a = i / 12 * PI * 2 - PI / 2; g.fillText(n, w / 2 + Math.cos(a) * 96, w / 2 + Math.sin(a) * 96 + 10); }); });
  { const f = mesh(new THREE.CircleGeometry(0.9, 32), mat("#ffffff", { map: ct, roughness: 0.6 }), false); f.position.z = 0.04; clk.add(f); const r = mesh(new THREE.TorusGeometry(0.92, 0.07, 8, 32), gold); r.position.z = 0.05; clk.add(r); }
  const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.z = 0.08; mh.position.z = 0.1; clk.add(hh, mh);
  { const a = mesh(new THREE.BoxGeometry(0.07, 0.48, 0.02), mat("#1a1208")); a.position.y = 0.22; hh.add(a); const b = mesh(new THREE.BoxGeometry(0.04, 0.72, 0.02), mat("#1a1208")); b.position.y = 0.34; mh.add(b); const c = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12), gold); c.rotation.x = PI / 2; c.position.z = 0.12; clk.add(c); }
  const setClock = (h, m) => { mh.rotation.z = -(m / 60) * PI * 2; hh.rotation.z = -((h % 12) / 12 + m / 720) * PI * 2; };
  /* torches */
  const torches = []; for (const s of [-1, 1]) for (const z of [-7.5, -2.5, 2.5]) { const br = mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.5, 8), mat("#3a2a1a")); br.position.copy(K(s * 7.8, 3.0, z)); br.rotation.z = s * 0.5; G.add(br);
    const fm = mesh(new THREE.ConeGeometry(0.12, 0.4, 10), glow("#ffaa3a"), false); fm.position.copy(K(s * 7.62, 3.45, z)); G.add(fm); const l = new THREE.PointLight("#ff9a40", 4, 7, 1.5); l.position.copy(K(s * 7.3, 3.5, z)); scene.add(l); torches.push({ fm, l }); }
  /* chandelier */
  const chd = new THREE.Group(); chd.position.copy(K(0, 5.4, -1)); G.add(chd); const flames = [];
  { const r = mesh(new THREE.TorusGeometry(1.2, 0.05, 6, 32), mat("#2a2420", { metalness: 0.6, roughness: 0.5 })); r.rotation.x = PI / 2; chd.add(r); for (let i = 0; i < 4; i++) { const ch = mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.6, 4), mat("#2a2420")); ch.position.set(Math.cos(i * PI / 2) * 0.6, 0.8, Math.sin(i * PI / 2) * 0.6); ch.rotation.set(Math.sin(i * PI / 2) * 0.35, 0, -Math.cos(i * PI / 2) * 0.35); chd.add(ch); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; const cd = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 8), mat("#f4ecd8")); cd.position.set(Math.cos(a) * 1.2, 0.13, Math.sin(a) * 1.2); chd.add(cd); const fm = mesh(new THREE.SphereGeometry(0.04, 6, 5), glow("#ffc860"), false); fm.scale.y = 1.8; fm.position.set(Math.cos(a) * 1.2, 0.3, Math.sin(a) * 1.2); chd.add(fm); flames.push(fm); } }
  const chL = new THREE.PointLight("#ffc878", 10, 12, 1.2); chL.position.copy(K(0, 5.0, -1)); scene.add(chL);
  /* armour */
  const steel = mat("#b8bcc4", { metalness: 0.9, roughness: 0.3 });
  for (const s of [-1, 1]) for (const z of [-3.6, 2.0]) { const a = new THREE.Group(); a.position.copy(K(s * 7.0, 0, z)); a.rotation.y = -s * PI / 2; G.add(a);
    const ped2 = mesh(new THREE.BoxGeometry(0.8, 0.3, 0.8), stoneM); ped2.position.y = 0.15; a.add(ped2); const bd = mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.8, 12), steel); bd.position.y = 1.5; a.add(bd); const hd = mesh(new THREE.SphereGeometry(0.2, 14, 10), steel); hd.position.y = 2.1; hd.scale.y = 1.15; a.add(hd);
    const vs = mesh(new THREE.BoxGeometry(0.22, 0.03, 0.05), mat("#111")); vs.position.set(0, 2.12, 0.19); a.add(vs); for (const x of [-0.12, 0.12]) { const l = mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.8, 8), steel); l.position.set(x, 0.7, 0); a.add(l); }
    for (const x of [-0.36, 0.36]) { const ar = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8), steel); ar.position.set(x, 1.45, 0); a.add(ar); } const sp = mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.6, 6), mat("#5a4a3a")); sp.position.set(0.45, 1.5, 0.1); a.add(sp); const tip = mesh(new THREE.ConeGeometry(0.06, 0.25, 6), steel); tip.position.set(0.45, 2.9, 0.1); a.add(tip); }
  const fillL = new THREE.PointLight("#ffe8c8", 8, 16, 1.0); fillL.position.copy(K(0, 4, 4)); scene.add(fillL);
  const update = (t) => { torches.forEach(({ fm, l }, i) => { const f = 0.8 + 0.4 * noise1(t * 6 + i * 3); fm.scale.set(1, f, 1); l.intensity = 4 * f; }); flames.forEach((f, i) => (f.scale.y = 1.6 + 0.5 * noise1(t * 7 + i))); };
  const lights = (k) => { chL.intensity = 10 * k; fillL.intensity = 8 * k; torches.forEach(({ l }) => (l.intensity *= k)); };
  setClock(11, 58); update(0);
  return { group: G, K, crown, crownPos: K(0, 1.22, -5.4), throne, sentry, setClock, clock: clk, crownL, update, lights, shafts };
}
/* EP151 environment upgrade: makeCircus({x}) — THE BIG TOP. A round circus tent (r 11): red/white striped canvas walls + cone roof on a
   centre king pole, sawdust floor, the ring (r 5.2) with a striped curb, tiered stands around the back 240 degrees full of balloon
   spectators (instanced), two trapeze rigs (platforms, ladders, a swinging bar: setSwing), a cannon on a wheeled carriage aimed at a
   net, the ringmaster's podium with the prize (a golden ring on a velvet cushion at prizePos), string lights to the pole, "FRUIT
   CIRCUS" banner, and 3 moving follow-spots (setSpots(t, target?) sweeps them or points all three at a target). Front (+z) is the
   open entrance with curtains. Returns {K, prize, prizePos, podium, cannon, setSwing, setSpots, update, lights, spots}. */
function makeCircus(o = {}) {
  const OX = o.x ?? -1510000, K = (x, y, z) => V(OX + x, y, z), G = new THREE.Group(); scene.add(G);
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const add = (m_, x, y, z, p = G) => { m_.position.copy(K(x, y, z)); p.add(m_); return m_; };
  const R = 11, HW = 6.5;
  const stT = canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#f4efe6" : "#c8202a"; g.fillRect(i * 32, 0, 32, h); } }); stT.wrapS = THREE.RepeatWrapping; stT.repeat.set(4, 1);
  const wall = mesh(new THREE.CylinderGeometry(R, R, HW, 64, 1, true), mat("#ffffff", { map: stT, roughness: 0.85, side: THREE.BackSide })); add(wall, 0, HW / 2, 0);
  const rT = canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#f4efe6" : "#c8202a"; g.fillRect(i * 32, 0, 32, h); } }); rT.wrapS = THREE.RepeatWrapping; rT.repeat.set(4, 1);
  const roof = mesh(new THREE.ConeGeometry(R, 6, 64, 1, true), mat("#ffffff", { map: rT, roughness: 0.85, side: THREE.BackSide })); add(roof, 0, HW + 3, 0);
  const sdT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#c89a5a"; g.fillRect(0, 0, w, w); for (let i = 0; i < 2500; i++) { g.fillStyle = hash(i) > 0.5 ? "rgba(240,200,130,0.5)" : "rgba(120,80,40,0.4)"; g.fillRect(hash(i * 3.1) * w, hash(i * 7.7) * w, 2, 1); } }); sdT.wrapS = sdT.wrapT = THREE.RepeatWrapping; sdT.repeat.set(6, 6);
  const fl = mesh(new THREE.CircleGeometry(R, 64), mat("#ffffff", { map: sdT, roughness: 1 }), false); fl.rotation.x = -PI / 2; fl.receiveShadow = true; add(fl, 0, 0, 0);
  const ringF = mesh(new THREE.CircleGeometry(5.2, 64), mat("#d8a868", { roughness: 1 }), false); ringF.rotation.x = -PI / 2; ringF.receiveShadow = true; add(ringF, 0, 0.005, 0);
  const cT = canvasTex(512, 32, (g, w, h) => { for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? "#ffd23a" : "#2a58c8"; g.fillRect(i * 22, 0, 22, h); } }); cT.wrapS = THREE.RepeatWrapping; cT.repeat.set(3, 1);
  add(mesh(new THREE.CylinderGeometry(5.5, 5.5, 0.45, 64, 1, true), mat("#ffffff", { map: cT, roughness: 0.6, side: THREE.DoubleSide })), 0, 0.225, 0);
  const rimT = mesh(new THREE.TorusGeometry(5.5, 0.09, 8, 64), mat("#c8202a", { roughness: 0.4 })); rimT.rotation.x = PI / 2; add(rimT, 0, 0.46, 0);
  const pole = mesh(new THREE.CylinderGeometry(0.16, 0.2, HW + 6, 12), mat("#e8e0d0", { roughness: 0.5 }), true); add(pole, 0, (HW + 6) / 2, -8.2);
  /* stands: stepped tiers over the back 240 degrees, balloon spectators */
  const tierM = mat("#3a2a4a", { roughness: 0.8 }), seatM = mat("#6a3a7a", { roughness: 0.7 });
  const a0 = PI * 0.2, a1 = PI * 1.8;   // leave the +z front open
  for (let t = 0; t < 5; t++) { const r0 = 6.6 + t * 0.9, hT = 0.5 + t * 0.55;   // each tier = a riser wall + a ring-shaped seat top (NOT a solid sector, which fills the ring)
    const rs = mesh(new THREE.CylinderGeometry(r0, r0, hT, 48, 1, true, a0 + PI / 2, a1 - a0), tierM, true); rs.material.side = THREE.DoubleSide; add(rs, 0, hT / 2, 0);
    const top = mesh(new THREE.RingGeometry(r0, r0 + 0.9, 48, 1, a0, a1 - a0), seatM, false); top.rotation.x = -PI / 2; add(top, 0, hT, 0); }
  const nSp = 120, spG = new THREE.SphereGeometry(0.26, 12, 10), spM = new THREE.MeshStandardMaterial({ roughness: 0.5 }), spec = new THREE.InstancedMesh(spG, spM, nSp); G.add(spec);
  const pal = ["#ff5a5a", "#ffd23a", "#5ac8ff", "#8aff7a", "#ff8ad8", "#ffa64a", "#b48aff"], dm = new THREE.Object3D(), spB = [];
  for (let i = 0; i < nSp; i++) { const t = i % 5, a = a0 + PI / 2 + (a1 - a0) * hash(i * 3.7), r = 7.0 + t * 0.9 + 0.3 * hash(i); const p = K(Math.cos(a) * r, 0.75 + t * 0.55 + 0.28, -Math.sin(a) * r); spB.push(p);
    dm.position.copy(p); dm.updateMatrix(); spec.setMatrixAt(i, dm.matrix); spec.setColorAt(i, new THREE.Color(pal[i % pal.length])); }
  /* trapeze rigs */
  const rigM = mat("#c8ccd8", { metalness: 0.8, roughness: 0.3 }), swing = [];
  for (const s of [-1, 1]) { const x = s * 4.6, z = -3.6;
    add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.2, 8), rigM), x, 3.1, z); add(mesh(new THREE.BoxGeometry(0.9, 0.08, 0.9), mat("#c8202a")), x - s * 0.3, 5.4, z);
    for (let i = 0; i < 12; i++) add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), rigM), x + s * 0.25, 0.4 + i * 0.42, z).rotation.z = PI / 2;
    const sw = new THREE.Group(); sw.position.copy(K(x - s * 1.6, 6.2, z)); G.add(sw); for (const dz of [-0.35, 0.35]) { const r_ = mesh(new THREE.CylinderGeometry(0.01, 0.01, 2.2, 4), mat("#ddd")); r_.position.set(0, -1.1, dz); sw.add(r_); }
    const bar = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 8), rigM); bar.rotation.x = PI / 2; bar.position.y = -2.2; sw.add(bar); swing.push({ sw, s }); }
  const setSwing = (t) => swing.forEach(({ sw, s }, i) => (sw.rotation.z = s * 0.5 * Math.sin(t * 1.6 + i * PI)));
  /* cannon */
  const cannon = new THREE.Group(); cannon.position.copy(K(-3.6, 0, 2.4)); cannon.rotation.y = 0.9; G.add(cannon);
  { const bm = mat("#2a2a38", { metalness: 0.6, roughness: 0.35 }), gm = mat("#ffd23a", { metalness: 0.9, roughness: 0.3 });
    const brl = mesh(new THREE.CylinderGeometry(0.32, 0.42, 2.0, 20), bm, true); brl.rotation.x = -0.9; brl.position.set(0, 1.2, 0); cannon.add(brl); const mz = mesh(new THREE.TorusGeometry(0.33, 0.06, 8, 20), gm); mz.position.set(0, 1.2 + 0.78, 0.63); mz.rotation.x = -0.9 + PI / 2; cannon.add(mz);
    for (let k = 0; k < 3; k++) { const st = mesh(new THREE.TorusGeometry(0.4, 0.025, 6, 20), gm); st.position.set(0, 1.2 - 0.4 + k * 0.35, -0.3 + k * 0.26); st.rotation.x = -0.9 + PI / 2; cannon.add(st); }
    for (const s of [-1, 1]) { const wh = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 16), mat("#c8202a")); wh.rotation.z = PI / 2; wh.position.set(s * 0.55, 0.5, 0); cannon.add(wh); const hb = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 10), gm); hb.rotation.z = PI / 2; hb.position.set(s * 0.6, 0.5, 0); cannon.add(hb); }
    const car = mesh(new THREE.BoxGeometry(0.9, 0.5, 1.2), mat("#8a4a2a")); car.position.y = 0.6; cannon.add(car); }
  const net = mesh(new THREE.PlaneGeometry(3, 2, 12, 8), new THREE.MeshStandardMaterial({ color: "#eeeeee", wireframe: true })); net.rotation.x = -PI / 2.4; add(net, 4.2, 2.4, -6.2);
  /* podium + prize */
  const podium = new THREE.Group(); podium.position.copy(K(0, 0, -1.2)); G.add(podium);
  { const pT = canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffd23a" : "#c8202a"; g.fillRect(i * 32, 0, 32, h); } });
    const drum = mesh(new THREE.CylinderGeometry(0.75, 0.85, 1.0, 28), mat("#ffffff", { map: pT, roughness: 0.5 }), true); drum.position.y = 0.5; podium.add(drum);
    const top = mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.06, 28), mat("#ffd23a", { metalness: 0.8, roughness: 0.3 })); top.position.y = 1.03; podium.add(top);
    const cush = mesh(new THREE.BoxGeometry(0.6, 0.12, 0.6), mat("#7a1a3a", { roughness: 0.9 })); cush.position.y = 1.12; podium.add(cush); }
  const prize = new THREE.Group(); scene.add(prize); { const r_ = mesh(new THREE.TorusGeometry(0.22, 0.05, 14, 32), mat("#ffcf3a", { metalness: 1, roughness: 0.18, emissive: "#6a4a00", emissiveIntensity: 0.5 })); prize.add(r_); const gem = mesh(new THREE.OctahedronGeometry(0.08), mat("#ff3a6a", { metalness: 0.3, roughness: 0.05, emissive: "#ff3a6a", emissiveIntensity: 0.6 })); gem.position.y = 0.26; prize.add(gem); }
  const prizePos = K(0, 1.48, -1.2); prize.position.copy(prizePos);
  /* banner, string lights, entrance curtains */
  const ban = mesh(new THREE.PlaneGeometry(6, 1.1), new THREE.MeshBasicMaterial({ map: canvasTex(768, 140, (g, w, h) => { g.fillStyle = "#2a58c8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffd23a"; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#ffd23a"; g.font = "italic 900 92px Inter"; g.textAlign = "center"; g.fillText("FRUIT CIRCUS", w / 2, 102); }), toneMapped: false })); add(ban, 0, 5.6, -10.6);
  const bulbG = new THREE.SphereGeometry(0.07, 8, 6), bulbs = [];
  for (let k = 0; k < 10; k++) { const a = (k / 10) * PI * 2; const from = K(0, HW + 5.5, -8.2), to = K(Math.cos(a) * (R - 0.3), HW - 0.2, Math.sin(a) * (R - 0.3)); for (let j = 1; j < 14; j++) { const u = j / 14; const p = lerpV(from, to, u); p.y -= Math.sin(u * PI) * 0.8; const b = mesh(bulbG, glow(["#ffe14a", "#ff6a6a", "#7ae0ff"][(j + k) % 3])); b.position.copy(p); G.add(b); bulbs.push(b); } }
  for (const s of [-1, 1]) { const cu = mesh(new THREE.CylinderGeometry(0.8, 1.1, HW, 16, 1, true, 0, PI), mat("#8a1a2a", { roughness: 0.9, side: THREE.DoubleSide })); cu.rotation.y = s > 0 ? PI : 0; add(cu, s * 2.4, HW / 2, R - 0.6); }
  /* lights: follow-spots */
  const spots = [], spotCones = [];
  for (let i = 0; i < 3; i++) { const l = new THREE.SpotLight(["#fff4dc", "#ffd8f0", "#dcf0ff"][i], 60, 30, 0.2, 0.5, 1.2); l.position.copy(K((i - 1) * 6, HW + 3.5, 6)); scene.add(l); scene.add(l.target); spots.push(l);
    const cone = mesh(new THREE.ConeGeometry(1.0, 10, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff6d8", transparent: true, opacity: 0.022, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); scene.add(cone); spotCones.push(cone); }
  const setSpots = (t, target) => spots.forEach((l, i) => { const p = target ? target.clone().add(V((i - 1) * 0.25, 0, 0)) : K(3.6 * Math.sin(t * 0.7 + i * 2.1), 0, -1 + 3 * Math.cos(t * 0.5 + i * 1.3)); l.target.position.copy(p); l.target.updateMatrixWorld();
    const c = spotCones[i], d = p.clone().sub(l.position), L = d.length(); c.scale.set(L / 10 * 0.9, L / 10, L / 10 * 0.9); c.position.copy(l.position).add(d.clone().multiplyScalar(0.5)); c.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize()); });
  const amb = new THREE.PointLight("#ffd8a8", 14, 26, 1.0); amb.position.copy(K(0, 6, 0)); scene.add(amb);
  const update = (t) => { setSwing(t); prize.rotation.y = t * 0.8; bulbs.forEach((b, i) => (b.visible = (Math.floor(t * 3) + i) % 7 !== 0)); };
  const lights = (k) => { spots.forEach((l) => (l.intensity = 32 * k)); amb.intensity = 14 * k; };
  setSpots(0); update(0);
  return { group: G, K, prize, prizePos, podium, cannon, setSwing, setSpots, update, lights, spots, spec, R };
}
/* ---------- EP154: makeBakery — a warm bakery at night. Checker-tile floor (x -8..8, z -7..6), cream walls with a wainscot, three brick
   OVENS in the back wall (glowing doors, flicker), a FRUIT CITY BAKERY sign, a glass display counter on the left (x -5.5..-3, z -1.5..2.5)
   full of instanced pastries, bread racks on the right wall (instanced loaves), flour sacks, pendant lamps. Centre: a GIANT FIVE-TIER
   WEDDING CAKE on a round table (cake at K(0, 0, -2.2); tiers[i] = {g, r, y}; frosting swags + pearl dots + roses), the prize — a GOLDEN
   CAKE TOPPER (two little figures under an arch) at topperPos. setBurst(k) blows the top three tiers apart (0 = whole, 1 = scattered on
   the floor) and sprays 160 instanced cake/frosting chunks — the cake is hollow inside (tier 2 has an open top: something can rise out
   of it at K(0, 1.85, -2.2)). puffFlour(t0) is a reusable flour cloud: flour(t) draws it. update(t) flickers the ovens; lights(k). ---------- */
function makeBakery(o = {}) {
  const OX = o.x ?? -1540000, K = (x, y, z) => V(OX + x, y, z), G = new THREE.Group(); scene.add(G);
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const add = (m_, x, y, z, p = G) => { m_.position.copy(K(x, y, z)); p.add(m_); return m_; };
  const bx = (w, h, d, x, y, z, m, sh = false) => add(mesh(new THREE.BoxGeometry(w, h, d), m, sh), x, y, z);
  const flT = canvasTex(256, 256, (g, w) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#2a2024" : "#f2e8d8"; g.fillRect(i * 32, j * 32, 32, 32); } }); flT.wrapS = flT.wrapT = THREE.RepeatWrapping; flT.repeat.set(4, 3.25);
  const fl = mesh(new THREE.PlaneGeometry(16, 13), mat("#ffffff", { map: flT, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.3 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; add(fl, 0, 0, -0.5);
  const wallM = mat("#f4dcc0", { roughness: 0.9 }), wainM = mat("#8a4a2a", { roughness: 0.6 }), woodM = mat("#6a3a1e", { roughness: 0.6 }), brick = mat("#a8482a", { roughness: 0.95 });
  bx(16, 6, 0.2, 0, 3, -7.1, wallM); bx(0.2, 6, 13, -8.1, 3, -0.5, wallM); bx(0.2, 6, 13, 8.1, 3, -0.5, wallM); bx(16, 6, 0.2, 0, 3, 6.1, wallM); bx(16.2, 0.2, 13.2, 0, 6.05, -0.5, mat("#e8d0b4", { roughness: 0.9 }));
  bx(15.9, 1.1, 0.06, 0, 0.55, -6.97, wainM); bx(0.06, 1.1, 12.9, -7.97, 0.55, -0.5, wainM); bx(0.06, 1.1, 12.9, 7.97, 0.55, -0.5, wainM);
  // ovens
  const ovens = [], bT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#7a3018"; g.fillRect(0, 0, w, w); for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) { g.fillStyle = `hsl(${12 + 8 * hash(r * 9 + c)},55%,${32 + 10 * hash(r + c * 7)}%)`; g.fillRect(c * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14); } });
  const brickT = mat("#ffffff", { map: bT, roughness: 0.95 });
  for (const x of [-4.2, 0, 4.2]) { bx(3.0, 3.4, 1.2, x, 1.7, -6.5, brickT, true); const ar = mesh(new THREE.CylinderGeometry(1.5, 1.5, 1.2, 24, 1, false, -PI / 2, PI), brickT); ar.rotation.x = PI / 2; ar.rotation.z = 0; add(ar, x, 3.4, -6.5);
    const door = mesh(new THREE.CircleGeometry(0.75, 24, 0, PI), glow("#ff7a20")); add(door, x, 1.4, -5.88); const db = mesh(new THREE.PlaneGeometry(1.5, 0.6), glow("#ff7a20")); add(db, x, 1.1, -5.88);
    const fr = mesh(new THREE.TorusGeometry(0.78, 0.06, 8, 24, PI), mat("#2a2228", { metalness: 0.8, roughness: 0.4 })); add(fr, x, 1.4, -5.86);
    const L = new THREE.PointLight("#ff8a30", 6, 7, 1.6); add(L, x, 1.3, -5.2); ovens.push({ door, db, L, ph: x }); }
  // sign
  const sT = canvasTex(1024, 200, (g, w, h) => { g.fillStyle = "#4a1e10"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffd890"; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = "#ffe8b0"; g.font = "italic 900 96px Georgia"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FRUIT CITY BAKERY", w / 2, h / 2 + 4); });
  const sign = mesh(new THREE.PlaneGeometry(6, 1.17), new THREE.MeshBasicMaterial({ map: sT, toneMapped: false, color: "#d8c0a0" })); add(sign, 0, 5.3, -6.98);
  // display counter with pastries
  bx(2.4, 1.0, 4.0, -4.3, 0.5, 0.5, woodM, true); const gl = mesh(new THREE.BoxGeometry(2.3, 0.7, 3.9), new THREE.MeshPhysicalMaterial({ color: "#e8f4ff", roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false })); add(gl, -4.3, 1.36, 0.5);
  const NP = 54, PS = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 12, 8), mat("#ffffff", { roughness: 0.55 }), NP); PS.frustumCulled = false; G.add(PS);
  const pc = ["#d89a4a", "#ff8ab0", "#f4e8d0", "#6a3a1e", "#ffd23a", "#c83a4a"], M4 = new THREE.Matrix4(), QQ = new THREE.Quaternion(), EE = new THREE.Euler();
  for (let i = 0; i < NP; i++) { const r = i % 3, c = Math.floor(i / 3); M4.compose(K(-5.1 + r * 0.6 + 0.1 * hash(i), 1.1, -1.2 + c * 0.2 + 0.05 * hash(i * 3)), QQ, V(1, 0.6 + 0.3 * hash(i * 5), 1)); PS.setMatrixAt(i, M4); PS.setColorAt(i, new THREE.Color(pc[i % pc.length])); }
  PS.instanceMatrix.needsUpdate = true; PS.instanceColor.needsUpdate = true;
  // bread racks
  const NL = 60, LV = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.11, 0.3, 4, 10), mat("#c8803a", { roughness: 0.7 }), NL); LV.frustumCulled = false; G.add(LV);
  for (const z of [-4, -1, 2]) { bx(0.6, 3.0, 2.4, 7.6, 1.5, z, woodM); for (let r = 0; r < 4; r++) bx(0.62, 0.05, 2.42, 7.4, 0.5 + r * 0.7, z, woodM); }
  for (let i = 0; i < NL; i++) { const z = [-4, -1, 2][i % 3] - 0.9 + 1.8 * hash(i * 2.3), r = Math.floor(i / 15); EE.set(PI / 2, 0, 0.3 * (hash(i) - 0.5)); QQ.setFromEuler(EE); M4.compose(K(7.4, 0.65 + r * 0.7, z), QQ, V(1, 1, 1)); LV.setMatrixAt(i, M4);
    LV.setColorAt(i, new THREE.Color().setHSL(0.07 + 0.02 * hash(i), 0.6, 0.35 + 0.15 * hash(i * 7))); } LV.instanceMatrix.needsUpdate = true; LV.instanceColor.needsUpdate = true;
  // flour sacks
  for (const [x, z] of [[-6.6, -4.8], [-6.0, -5.2], [-6.9, -4.0], [6.4, 4.5]]) { const s_ = mesh(new THREE.SphereGeometry(0.42, 14, 10), mat("#efe6d4", { roughness: 1 }), true); s_.scale.set(1, 1.3, 0.8); add(s_, x, 0.52, z); }
  // pendant lamps
  const lamps = []; for (const [x, z] of [[-3, 0], [3, 0], [-5.2, 3.6], [-3, -3.5], [3, -3.5]]) { const sh = mesh(new THREE.ConeGeometry(0.35, 0.35, 18, 1, true), mat("#2a4a3a", { side: THREE.DoubleSide, metalness: 0.5, roughness: 0.4 })); add(sh, x, 4.4, z);
    const cb = mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.5, 4), mat("#222")); add(cb, x, 5.3, z); const bl = mesh(new THREE.SphereGeometry(0.09, 10, 8), glow("#fff0c8")); add(bl, x, 4.25, z);
    const L = new THREE.PointLight("#ffd8a0", 10, 9, 1.4); add(L, x, 4.1, z); lamps.push(L); }
  const amb = new THREE.PointLight("#ffd0a0", 8, 24, 1.0); add(amb, 0, 5.5, 0);
  // the cake
  const CK = K(0, 0, -2.2), cake = new THREE.Group(); cake.position.copy(CK); G.add(cake);
  const tab = mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.08, 40), mat("#ffffff", { roughness: 0.6 }), true); tab.position.y = 0.8; cake.add(tab); const leg = mesh(new THREE.CylinderGeometry(0.2, 0.5, 0.8, 20), woodM); leg.position.y = 0.4; cake.add(leg);
  const cloth = mesh(new THREE.CylinderGeometry(1.52, 1.62, 0.7, 40, 1, true), mat("#f4f0f8", { roughness: 0.9, side: THREE.DoubleSide })); cloth.position.y = 0.48; cake.add(cloth);
  const icing = mat("#fffaf2", { roughness: 0.45, clearcoat: 0.3 }), pink = mat("#ffb8cc", { roughness: 0.5 }), pearl = mat("#fff4e0", { roughness: 0.2, metalness: 0.3 }), rose = mat("#ff6a8a", { roughness: 0.6 });
  const RS = [1.15, 0.95, 0.76, 0.58, 0.42], TH = 0.48, tiers = []; let y = 0.84;
  RS.forEach((r, i) => { const g = new THREE.Group(); g.position.y = y; cake.add(g);
    const open = i <= 1; const body = mesh(new THREE.CylinderGeometry(r, r, TH, 40, 1, open), icing, true); body.position.y = TH / 2; g.add(body);
    if (open) { const inn = mesh(new THREE.CylinderGeometry(r - 0.04, r - 0.04, TH, 40, 1, true), mat("#6a3a24", { roughness: 0.9, side: THREE.BackSide })); inn.position.y = TH / 2; g.add(inn);
      const lip = mesh(new THREE.RingGeometry(r - 0.06, r + 0.01, 40), icing); lip.rotation.x = -PI / 2; lip.position.y = TH + 0.002; g.add(lip); }
    const sw = mesh(new THREE.TorusGeometry(r + 0.01, 0.035, 8, 48), pink); sw.rotation.x = PI / 2; sw.position.y = TH - 0.04; g.add(sw);
    const nd = Math.round(r * 26); for (let j = 0; j < nd; j++) { const a = (j / nd) * PI * 2; const d = mesh(new THREE.SphereGeometry(0.028, 6, 5), pearl); d.position.set(Math.cos(a) * (r + 0.02), 0.06, Math.sin(a) * (r + 0.02)); g.add(d);
      if (j % 4 === 0) { const sg = mesh(new THREE.TorusGeometry(0.12, 0.018, 6, 12, PI), pink); sg.position.set(Math.cos(a + PI / nd * 2) * (r + 0.03), TH * 0.62, Math.sin(a + PI / nd * 2) * (r + 0.03)); sg.rotation.set(PI, -a - PI / 2 + PI / nd * 0 , 0); sg.lookAt(sg.position.clone().multiplyScalar(2).setY(sg.position.y)); sg.rotateX(PI); g.add(sg); } }
    for (let j = 0; j < 3; j++) { const a = j * 2.1 + i; const rs = mesh(new THREE.SphereGeometry(0.07, 10, 8), rose); rs.position.set(Math.cos(a) * (r * 0.75), TH + 0.03, Math.sin(a) * (r * 0.75)); if (!open) g.add(rs); }
    tiers.push({ g, r, y, home: g.position.clone() }); y += TH; });
  const topperPos = K(0, y + 0.02, -2.2), topper = new THREE.Group(); topper.position.copy(topperPos); G.add(topper);
  { const gold = mat("#ffcc3a", { metalness: 1, roughness: 0.22, emissive: "#5a3a00", emissiveIntensity: 0.3 }); const arch = mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 24, PI), gold); arch.position.y = 0.08; topper.add(arch);
    for (const s of [-1, 1]) { const b = mesh(new THREE.CapsuleGeometry(0.045, 0.12, 4, 8), gold); b.position.set(s * 0.07, 0.1, 0); topper.add(b); const h = mesh(new THREE.SphereGeometry(0.045, 10, 8), gold); h.position.set(s * 0.07, 0.22, 0); topper.add(h); }
    const base = mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.04, 20), gold); base.position.y = 0.0; topper.add(base); }
  const topL = new THREE.SpotLight("#fff0c8", 20, 8, 0.35, 0.5, 1.2); add(topL, 0, 5.6, -1.2); topL.target.position.copy(K(0, 2.4, -2.2)); G.add(topL.target);
  // burst: top three tiers fly off + chunks
  const NC = 160, CH = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.07, 0), mat("#ffffff", { roughness: 0.6 }), NC); CH.frustumCulled = false; G.add(CH);
  for (let i = 0; i < NC; i++) CH.setColorAt(i, new THREE.Color(i % 5 === 0 ? "#ffb8cc" : i % 3 === 0 ? "#6a3a24" : "#fffaf2"));
  const setBurst = (k) => { for (let i = 2; i < 5; i++) { const T = tiers[i], d = 0.6 + i * 2.2, sp = 1.5 + 0.7 * (i - 2), u = Math.max(0, Math.min(1, k * (1 + 0.25 * (i - 2))));
      T.g.position.set(Math.cos(d) * sp * u, T.home.y * (1 - u) + 0.3 * u + 2.0 * Math.sin(PI * u), Math.sin(d) * sp * u); T.g.rotation.set(u * (0.9 + 0.3 * i), 0, u * (1.2 - 0.25 * i)); }
    for (let i = 0; i < NC; i++) { const a = hash(i * 1.7) * PI * 2, v0 = 1.5 + 3 * hash(i * 2.9), up = 3 + 4 * hash(i * 4.1), tt = k * 1.4, x = Math.cos(a) * v0 * tt, z = Math.sin(a) * v0 * tt, yy = Math.max(0.05, 2.2 + up * tt - 4.9 * tt * tt);
      EE.set(tt * 9 * hash(i), tt * 7, 0); QQ.setFromEuler(EE); M4.compose(k > 0.001 ? CK.clone().add(V(x, yy, z)) : K(0, -50, 0), QQ, V(1, 1, 1).multiplyScalar(0.6 + 0.9 * hash(i * 5.3))); CH.setMatrixAt(i, M4); } CH.instanceMatrix.needsUpdate = true; CH.instanceColor.needsUpdate = true; };
  setBurst(0);
  const resetCake = () => tiers.forEach((T) => { T.g.position.copy(T.home); T.g.rotation.set(0, 0, 0); });
  // flour cloud
  const NF = 90, FL = new THREE.InstancedMesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshStandardMaterial({ color: "#fffaf0", transparent: true, opacity: 0.35, roughness: 1, depthWrite: false }), NF); FL.frustumCulled = false; G.add(FL);
  let flourAt = null, flourT0 = -99; const puffFlour = (p, t0) => { flourAt = p.clone(); flourT0 = t0; };
  const flour = (t) => { const a = t - flourT0; for (let i = 0; i < NF; i++) { const on = flourAt && a > 0 && a < 3; const d = V(hash(i) - 0.5, hash(i * 3.3) * 0.8, hash(i * 5.1) - 0.5).normalize();
      M4.compose(on ? flourAt.clone().add(d.multiplyScalar((1 - Math.exp(-a * 3)) * (0.6 + hash(i * 2) * 1.2))).add(V(0, a * 0.15, 0)) : K(0, -50, 0), QQ.identity(), V(1, 1, 1).multiplyScalar(on ? (0.6 + a) * (1 - a / 3) : 0)); FL.setMatrixAt(i, M4); } FL.instanceMatrix.needsUpdate = true; };
  const update = (t) => { ovens.forEach((ov, i) => { const f = 0.85 + 0.15 * Math.sin(t * 7 + i * 2) * Math.sin(t * 3.3 + i); ov.L.intensity = 6 * f; ov.door.material.color.setRGB(1 * f, 0.48 * f, 0.13 * f); }); flour(t); };
  const lights = (k) => { lamps.forEach((l) => (l.intensity = 10 * k)); amb.intensity = 8 * k; topL.intensity = 20 * k; };
  update(0);
  return { group: G, K, cake, CK, tiers, topper, topperPos, topL, setBurst, resetCake, puffFlour, flour, update, lights, ovens, lamps, sign };
}
/* ---------- EP157: makeHedgeMaze — a moonlit hedge maze. A seeded 7 x 7 maze (cell CELL = 2.6 m, hedges 2.5 m tall, instanced hedge
   blocks with a leafy texture + instanced leaf clumps on top for a ragged silhouette) on lawn; the 3 x 3 centre cells are an open plaza
   with a round stone fountain (animated water sheet + drips) and the prize — a GOLDEN GNOME on the fountain's top (prize at prizePos);
   four topiaries round the plaza (balls on pots + a duck); a guaranteed straight corridor from the entrance arch (south, z = +9.1) to
   the plaza along x = 0, and an east-west corridor through row 5 (z = +5.2); stone path; lanterns on posts (lanterns[i] = {L, bulb});
   K(0,0,0) = plaza centre. isWall(i, j, dir) tells you the layout; cellPos(i, j) gives a cell centre. update(t) ripples the fountain and
   flickers lanterns; lights(k). ---------- */
function makeHedgeMaze(o = {}) {
  const OX = o.x ?? -1570000, K = (x, y, z) => V(OX + x, y, z), G = new THREE.Group(); scene.add(G);
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const add = (m_, x, y, z, p = G) => { m_.position.copy(K(x, y, z)); p.add(m_); return m_; };
  const N = 7, CELL = 2.6, HH = 2.5, TH = 0.7, half = (N * CELL) / 2;
  const cellPos = (i, j) => K((i - 3) * CELL, 0, (j - 3) * CELL);
  // seeded DFS maze; walls: E[i][j] = wall east of cell (i,j), S[i][j] = wall south of (i,j)
  let sd = o.seed ?? 157; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const E = [...Array(N)].map(() => Array(N).fill(1)), S = [...Array(N)].map(() => Array(N).fill(1)), vis = [...Array(N)].map(() => Array(N).fill(0));
  const st = [[0, 0]]; vis[0][0] = 1;
  while (st.length) { const [i, j] = st[st.length - 1]; const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b, a, b]).filter(([x, y]) => x >= 0 && y >= 0 && x < N && y < N && !vis[x][y]);
    if (!nb.length) { st.pop(); continue; } const [x, y, a, b] = nb[Math.floor(rnd() * nb.length)];
    if (a === 1) E[i][j] = 0; if (a === -1) E[x][y] = 0; if (b === 1) S[i][j] = 0; if (b === -1) S[x][y] = 0; vis[x][y] = 1; st.push([x, y]); }
  for (let i = 2; i <= 4; i++) for (let j = 2; j <= 4; j++) { if (i < 4) E[i][j] = 0; if (j < 4) S[i][j] = 0; }   // plaza
  S[3][4] = 0; S[3][5] = 0;                       // corridor entrance -> plaza along x = 0
  for (let i = 1; i < 5; i++) E[i][5] = 0;        // east-west corridor in row 5
  const isWall = (i, j, d) => d === "E" ? (i >= N - 1 ? 1 : E[i][j]) : d === "S" ? (j >= N - 1 ? (i === 3 ? 0 : 1) : S[i][j]) : d === "W" ? (i === 0 ? 1 : E[i - 1][j]) : (j === 0 ? 1 : S[i][j - 1]);
  // hedge texture + instanced blocks
  const hT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#1e4a1e"; g.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { const l = 18 + 30 * hash(i * 1.3); g.fillStyle = `hsl(${105 + 25 * hash(i)},${45 + 20 * hash(i * 2)}%,${l}%)`;
    g.beginPath(); g.ellipse(hash(i * 3.7) * w, hash(i * 5.1) * w, 3 + 4 * hash(i * 7), 2 + 2 * hash(i * 9), hash(i) * 3, 0, PI * 2); g.fill(); } }); hT.wrapS = hT.wrapT = THREE.RepeatWrapping;
  const hM = mat("#ffffff", { map: hT, roughness: 0.95 });
  const segs = []; const wallSeg = (x, z, along) => segs.push({ x, z, along });
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const c = cellPos(i, j).sub(K(0, 0, 0)).add(V(OX, 0, 0)); const cx = (i - 3) * CELL, cz = (j - 3) * CELL;
    if (isWall(i, j, "E")) wallSeg(cx + CELL / 2, cz, "z"); if (isWall(i, j, "S")) wallSeg(cx, cz + CELL / 2, "x");
    if (i === 0) wallSeg(cx - CELL / 2, cz, "z"); if (j === 0) wallSeg(cx, cz - CELL / 2, "x"); }
  const HB = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), hM, segs.length); HB.castShadow = true; HB.receiveShadow = true; HB.frustumCulled = false; G.add(HB);
  const M4 = new THREE.Matrix4(), QQ = new THREE.Quaternion(), EE = new THREE.Euler();
  segs.forEach((sg, n) => { M4.compose(K(sg.x, HH / 2, sg.z), QQ.identity(), sg.along === "x" ? V(CELL + TH, HH, TH) : V(TH, HH, CELL + TH)); HB.setMatrixAt(n, M4); }); HB.instanceMatrix.needsUpdate = true;
  const NLC = segs.length * 7, LC = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.32, 1), hM, NLC); LC.frustumCulled = false; G.add(LC); let li = 0;
  segs.forEach((sg, n) => { for (let q = 0; q < 7; q++) { const u = (q / 6 - 0.5) * (CELL + TH * 0.6), r = 0.7 + 0.6 * hash(n * 7 + q); const x = sg.x + (sg.along === "x" ? u : (hash(n * 3 + q) - 0.5) * 0.3), z = sg.z + (sg.along === "z" ? u : (hash(n * 5 + q) - 0.5) * 0.3);
    M4.compose(K(x, HH - 0.05 + 0.12 * hash(n + q * 11), z), QQ.setFromEuler(EE.set(hash(q), hash(n), 0)), V(r, r * 0.7, r)); LC.setMatrixAt(li++, M4); } }); LC.instanceMatrix.needsUpdate = true;
  // lawn + paths
  const gT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#24461e"; g.fillRect(0, 0, w, w); for (let i = 0; i < 3000; i++) { g.fillStyle = `hsl(${95 + 20 * hash(i)},40%,${16 + 14 * hash(i * 3)}%)`; g.fillRect(hash(i * 1.7) * w, hash(i * 2.9) * w, 1.5, 3); } }); gT.wrapS = gT.wrapT = THREE.RepeatWrapping; gT.repeat.set(16, 16);
  const lawn = mesh(new THREE.PlaneGeometry(80, 80), mat("#ffffff", { map: gT, roughness: 1 })); lawn.rotation.x = -PI / 2; lawn.receiveShadow = true; add(lawn, 0, 0, 0);
  const stone = mat("#8a8478", { roughness: 0.9 });
  const pv = mesh(new THREE.CircleGeometry(3.6, 40), mat("#9a9284", { roughness: 0.95 })); pv.rotation.x = -PI / 2; pv.receiveShadow = true; add(pv, 0, 0.01, 0);
  const path = mesh(new THREE.PlaneGeometry(1.3, 13), mat("#a09888", { roughness: 0.95 })); path.rotation.x = -PI / 2; path.receiveShadow = true; add(path, 0, 0.012, 9.5);
  // fountain + gnome
  const f1 = mesh(new THREE.CylinderGeometry(1.6, 1.7, 0.55, 32), stone, true); add(f1, 0, 0.27, 0); const wat = mesh(new THREE.CircleGeometry(1.45, 32), new THREE.MeshPhysicalMaterial({ color: "#4a8ab8", roughness: 0.05, transmission: 0, metalness: 0.2, clearcoat: 1 }));
  wat.rotation.x = -PI / 2; add(wat, 0, 0.5, 0); const col = mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.1, 16), stone, true); add(col, 0, 1.0, 0); const bowl = mesh(new THREE.CylinderGeometry(0.62, 0.3, 0.22, 24), stone, true); add(bowl, 0, 1.6, 0);
  const prizePos = K(0, 1.72, 0), prize = new THREE.Group(); prize.position.copy(prizePos); G.add(prize);
  { const gold = mat("#ffcc3a", { metalness: 1, roughness: 0.22, emissive: "#4a3000", emissiveIntensity: 0.3 }); const b = mesh(new THREE.ConeGeometry(0.16, 0.3, 16), gold); b.position.y = 0.15; prize.add(b);
    const h = mesh(new THREE.SphereGeometry(0.09, 12, 10), gold); h.position.y = 0.33; prize.add(h); const hat = mesh(new THREE.ConeGeometry(0.1, 0.26, 14), gold); hat.position.y = 0.5; hat.rotation.z = 0.2; prize.add(hat);
    const bd = mesh(new THREE.SphereGeometry(0.07, 10, 8), gold); bd.scale.set(1, 1.2, 0.6); bd.position.set(0, 0.26, 0.07); prize.add(bd); }
  const prizeL = new THREE.PointLight("#ffd890", 4, 4, 1.6); add(prizeL, 0, 2.6, 0.6);
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 6, 5), new THREE.MeshBasicMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.7 }), 60); drops.frustumCulled = false; G.add(drops);
  // topiaries
  const tops = []; for (const [x, z, kind] of [[-2.8, -2.8, 0], [2.8, -2.8, 1], [-2.8, 2.6, 0], [2.8, 2.6, 0]]) { const g = new THREE.Group(); g.position.copy(K(x, 0, z)); G.add(g);
    const pot = mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.5, 16), mat("#a8583a", { roughness: 0.8 }), true); pot.position.y = 0.25; g.add(pot);
    if (kind === 0) for (const [y, r] of [[0.9, 0.42], [1.55, 0.32], [2.05, 0.22]]) { const b = mesh(new THREE.IcosahedronGeometry(r, 2), hM, true); b.position.y = y; g.add(b); }
    else { const body = mesh(new THREE.SphereGeometry(0.5, 16, 12), hM, true); body.scale.set(1.3, 0.8, 0.9); body.position.y = 1.0; g.add(body); const hd = mesh(new THREE.SphereGeometry(0.28, 14, 10), hM, true); hd.position.set(0.5, 1.6, 0); g.add(hd);
      const bk = mesh(new THREE.ConeGeometry(0.1, 0.3, 10), mat("#e8a83a")); bk.rotation.z = -PI / 2; bk.position.set(0.85, 1.58, 0); g.add(bk); }
    tops.push(g); }
  // entrance arch
  for (const s of [-1, 1]) { const p = mesh(new THREE.BoxGeometry(0.4, 3.2, 0.4), stone, true); add(p, s * 0.95, 1.6, half + 0.2); } const ar = mesh(new THREE.TorusGeometry(0.95, 0.18, 8, 24, PI), stone); add(ar, 0, 3.2, half + 0.2);
  // lanterns
  const lanterns = []; for (const [x, z] of [[1.0, 8.2], [-1.0, 5.8], [1.0, 3.4], [-2.6, 0.6], [2.6, -0.6], [-1.0, -8.2], [4.2, 5.8], [-4.2, 5.8]]) { const pst = mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.6, 8), mat("#2a2a2e", { metalness: 0.7 })); add(pst, x, 0.8, z);
    const bulb = mesh(new THREE.SphereGeometry(0.11, 10, 8), glow("#ffd890")); add(bulb, x, 1.68, z); const cage = mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.3, 6, 1, true), mat("#2a2a2e", { metalness: 0.7, wireframe: true })); add(cage, x, 1.68, z);
    const L = new THREE.PointLight("#ffc880", 5, 6, 1.6); add(L, x, 1.7, z); lanterns.push({ L, bulb }); }
  const moon = new THREE.DirectionalLight("#9ab4ff", 0.6); moon.position.copy(K(-12, 20, -8)); moon.target.position.copy(K(0, 0, 0)); G.add(moon, moon.target);
  const update = (t) => { wat.position.y = 0.5 + 0.005 * Math.sin(t * 3); for (let i = 0; i < 60; i++) { const a = (i / 60) * PI * 2, ph = (t * 0.9 + hash(i)) % 1; M4.compose(K(Math.cos(a) * (0.6 + 0.5 * ph), 1.6 - 1.1 * ph * ph, Math.sin(a) * (0.6 + 0.5 * ph)), QQ.identity(), V(1, 1, 1)); drops.setMatrixAt(i, M4); } drops.instanceMatrix.needsUpdate = true;
    lanterns.forEach((l, i) => { const f = 0.85 + 0.15 * Math.sin(t * 9 + i * 3) * Math.sin(t * 4.3 + i); l.L.intensity = 5 * f * lk; }); };
  let lk = 1; const lights = (k) => { lk = k; prizeL.intensity = 4 * k; moon.intensity = 0.6 * k; };
  update(0);
  return { group: G, K, CELL, N, HH, half, cellPos, isWall, prize, prizePos, prizeL, tops, lanterns, update, lights, moon };
}
