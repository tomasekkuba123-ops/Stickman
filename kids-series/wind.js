/* HappyHop Friends — reusable wind kit (EP7 upgrade).
   Grass tufts and flowers bend in travelling gust waves (vertex shader), trees lean and shake, palm crowns and bushes flutter,
   leaves tumble through the air, cartoon wind streaks swirl past, cloth strips flap. Pure function of time:
   call WD.update(t, strength, camera) once per frame AFTER WV.update(t) (it overrides the valley's calm tree sway).
   strength 0 = calm (the valley looks exactly as before), 1 = a big wind. */
export function makeWind(THREE, scene, W, opt = {}) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const dir = (opt.dir || V(1, 0, 0.3)).clone().setY(0).normalize();
  const WD = { dir, k: 0 };
  /* ---------- 1. grass + flowers: bend in the vertex shader ---------- */
  const U = { uT: { value: 0 }, uW: { value: 0 }, uDir: { value: new THREE.Vector2(dir.x, dir.z) } };
  const patch = (m, amp, lift, key) => {
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U); sh.uniforms.uAmp = { value: amp }; sh.uniforms.uLift = { value: lift };
      sh.vertexShader = "uniform float uT, uW, uAmp, uLift; uniform vec2 uDir;\n" + sh.vertexShader.replace("#include <project_vertex>", `
        vec4 mvPosition = vec4( transformed, 1.0 );
        vec3 o0 = vec3(0.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition; o0 = instanceMatrix[3].xyz;
        #endif
        { float hgt = max(mvPosition.y - o0.y + uLift, 0.0);
          float ph = dot(o0.xz, uDir) * 0.55 - uT * 2.6;
          float gust = 0.5 + 0.5 * sin(ph) * sin(ph * 0.37 + 1.3);
          float fl = sin(uT * 9.0 + o0.x * 3.1 + o0.z * 2.3) * 0.22 + sin(uT * 13.0 + o0.z * 5.0) * 0.1;
          float b = uAmp * hgt * hgt * (uW * (0.45 + 0.9 * gust + fl) + 0.12 * sin(uT * 1.7 + o0.x));
          vec2 side = vec2(-uDir.y, uDir.x) * fl * 0.35;
          mvPosition.xz += (uDir + side) * b; mvPosition.y -= 0.35 * abs(b) * hgt; }
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`);
    };
    m.customProgramCacheKey = () => "hhwind-" + key; m.needsUpdate = true;
  };
  if (W.tufts) patch(W.tufts.material, 2.6, 0.0, "tuft");
  if (W.flowers) { patch(W.flowers[0].material, 1.5, 0.21, "head"); patch(W.flowers[1].material, 1.5, 0.0, "stem"); }
  /* ---------- 2. leaves tumbling through the air (one InstancedMesh) ---------- */
  const leafG = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.05); s.quadraticCurveTo(0.04, 0, 0, 0.05); s.quadraticCurveTo(-0.04, 0, 0, -0.05); return new THREE.ShapeGeometry(s, 6); })();
  const NL = opt.leaves ?? 90;
  const leaves = new THREE.InstancedMesh(leafG, new THREE.MeshStandardMaterial({ roughness: 0.7, side: THREE.DoubleSide }), NL); leaves.frustumCulled = false;
  const LC = ["#7ac83a", "#5aa830", "#e8b030", "#d8702a", "#a8d84a", "#ff9a3a"]; for (let i = 0; i < NL; i++) leaves.setColorAt(i, new THREE.Color(LC[i % LC.length]));
  scene.add(leaves); WD.leaves = leaves;
  /* ---------- 3. cartoon wind streaks: thin swirly ribbons that draw on and fade ---------- */
  const NS_ = opt.streaks ?? 14, streaks = [];
  const strokeT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 8; const g = c.getContext("2d"); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.35, "rgba(255,255,255,1)"); gr.addColorStop(0.75, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 8); const t = new THREE.CanvasTexture(c); return t; })();
  for (let i = 0; i < NS_; i++) { const pts = []; const L = 1.6 + 1.2 * hash(i * 3), curl = hash(i * 7) > 0.55; for (let k = 0; k <= 40; k++) { const u = k / 40; let x = u * L, y = 0.08 * Math.sin(u * 6.3 + i), z = 0.06 * Math.sin(u * 4 + i * 2); if (curl && u > 0.72) { const a = (u - 0.72) / 0.28 * Math.PI * 1.7; x = 0.72 * L + 0.16 * Math.sin(a); y = 0.16 - 0.16 * Math.cos(a); } pts.push(V(x, y, z)); }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.012, 4, false);
    const m = new THREE.MeshBasicMaterial({ map: strokeT, transparent: true, opacity: 0, depthWrite: false, fog: false }); m.map = strokeT.clone(); m.map.wrapS = THREE.ClampToEdgeWrapping; m.map.repeat.set(1, 1);
    const s = new THREE.Mesh(g, m); s.frustumCulled = false; s.renderOrder = 5; scene.add(s); streaks.push(s); }
  /* ---------- 4. cloth strips (kite tails, flags, ribbons): a PlaneGeometry that waves from its fixed edge ---------- */
  WD.cloth = (meshObj, fixed = "x0", amp = 0.08, freq = 7, waveLen = 5) => { const g = meshObj.geometry; const base = g.attributes.position.array.slice(); g.computeBoundingBox(); const bb = g.boundingBox; meshObj.userData.cloth = { base, bb, fixed, amp, freq, waveLen }; return meshObj; };
  const clothUpd = (o, t, k) => { const c = o.userData.cloth, P = o.geometry.attributes.position, b = c.base; const w0 = c.bb.min.x, w1 = c.bb.max.x;
    for (let i = 0; i < P.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; const u = (x - w0) / Math.max(1e-6, w1 - w0); P.setZ(i, b[i * 3 + 2] + Math.sin(t * c.freq * (0.6 + 0.6 * k) - u * c.waveLen + y * 2) * c.amp * u * (0.25 + k)); } P.needsUpdate = true; o.geometry.computeVertexNormals(); };
  WD.cloths = [];
  /* ---------- per-frame ---------- */
  const qy = new THREE.Quaternion(), ql = new THREE.Quaternion(), D = new THREE.Object3D(), axis = V(dir.z, 0, -dir.x);
  W.trees.forEach((tr) => (tr.userData.ry0 = tr.userData.ry0 ?? tr.rotation.y));
  WD.center = opt.center ? opt.center.clone() : V();
  WD.update = (t, k, cam) => {
    WD.k = k; U.uT.value = t; U.uW.value = k;
    /* trees lean away from the wind and shake in gusts */
    W.trees.forEach((tr, i) => { const s = tr.userData.s || 1; const g = 0.5 + 0.5 * Math.sin(t * 1.9 + tr.position.x * 0.3 + tr.position.z * 0.2);
      const lean = k * (0.03 + 0.05 * g) / Math.sqrt(s) + 0.018 * Math.sin(t * 1.3 + i * 0.7) + k * 0.02 * Math.sin(t * 7 + i);
      qy.setFromAxisAngle(V(0, 1, 0), tr.userData.ry0); ql.setFromAxisAngle(axis, lean); tr.quaternion.copy(ql).multiply(qy); });
    (W.palms || []).forEach((p, i) => { p.userData.crown.rotation.z = (0.05 + 0.25 * k) * Math.sin(t * (1.1 + 2 * k) + i); p.userData.crown.rotation.x = (0.03 + 0.15 * k) * Math.sin(t * (0.8 + 1.6 * k) + i * 2); });
    (W.extraBushes || []).forEach((b, i) => { b.rotation.x = 0.05 * k * Math.sin(t * 5 + i); b.rotation.z = 0.06 * k * Math.sin(t * 4.3 + i * 2); });
    /* leaves: each one loops through a box around the centre, carried along the wind */
    const c = WD.center, R = opt.leafR ?? 7; const side = V(-dir.z, 0, dir.x);
    for (let i = 0; i < NL; i++) { const h = (q) => hash(i * q + 3.3); const sp = 2.2 + 2.2 * h(1.7); const life = (2 * R) / sp; const u = ((t + h(2.9) * life) / life) % 1; const on = k > h(5.1) * 0.9 + 0.08;
      const p = c.clone().addScaledVector(dir, -R + 2 * R * u).addScaledVector(side, (h(4.3) - 0.5) * 2 * R * 0.8); const gy = opt.groundH ? opt.groundH(p.x, p.z) : 0; p.y = gy + 0.15 + 1.8 * h(6.1) + 0.35 * Math.sin(t * (2 + h(7)) + i) + 0.6 * Math.sin(u * Math.PI) * h(8.2);
      D.position.copy(p); D.rotation.set(t * (3 + 4 * h(9)), t * (2 + 3 * h(10)), t * 2.2 * h(11)); const sc = on ? (0.9 + 0.6 * h(12)) * Math.min(1, Math.sin(u * Math.PI) * 4) : 0; D.scale.setScalar(Math.max(0.001, sc)); D.updateMatrix(); leaves.setMatrixAt(i, D.matrix); }
    leaves.instanceMatrix.needsUpdate = true; leaves.visible = k > 0.02;
    /* streaks: spawn around the camera's look area, drift with the wind, draw on then fade */
    const cc = opt.streakCenter ? opt.streakCenter() : c;
    streaks.forEach((s, i) => { const h = (q) => hash(i * q + 9.1); const per = 1.6 + 1.0 * h(1.3); const u = ((t + h(2.2) * per) / per) % 1; const cyc = Math.floor((t + h(2.2) * per) / per);
      const hh = (q) => hash(i * q + cyc * 17.7); const p = cc.clone().addScaledVector(side, (hh(3.1) - 0.5) * 6).addScaledVector(dir, (hh(4.7) - 0.5) * 5 - 1.2 + u * 2.4); const gy = opt.groundH ? opt.groundH(p.x, p.z) : 0; p.y = gy + 0.4 + 1.8 * hh(5.5);
      s.position.copy(p); s.quaternion.setFromUnitVectors(V(1, 0, 0), dir); s.rotateX(hh(6.6) * 6.28);
      const vis = k * (hh(8.8) < 0.25 + 0.75 * k ? 1 : 0); s.material.opacity = 0.55 * vis * Math.sin(u * Math.PI); s.material.map.offset.x = 0.9 - u * 1.6; s.visible = s.material.opacity > 0.01; });
    WD.cloths.forEach((o) => clothUpd(o, t, k));
  };
  return WD;
}
