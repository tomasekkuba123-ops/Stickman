/* HappyHop Friends — EP17 upgrade (reusable): a little ride-on train on a track. A pure function of time.
   const TR = makeTrain(THREE, scene, { curve, ground: (x, z) => y, gaps: [[s0, s1], ...], cars: 3 });
     curve: closed THREE.Curve (arc-length via getPointAt); s = metres along the track (wraps)
   TR.L                     track length in metres
   TR.cars[i]               { g, seat(k) -> {p, ry} }   i = 0 is the locomotive
   TR.place(s, t)           puts the whole train with the locomotive front at s; wheels turn with distance
   TR.placeCar(i, pos, quat) free placement (a car flying off the track)
   TR.at(s)                 { p, tan, ry } on the track
   TR.puffAt(t0)            schedules a steam puff from the chimney (call while building the timeline)
   TR.update(t)             puffs */
export function makeTrain(THREE, scene, opt) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI; const ground = opt.ground || (() => 0); const curve = opt.curve;
  const L = curve.getLength(); const gaps = opt.gaps || [];
  const m = (g, c, r = 0.5, x = 0, y = 0, z = 0, mt = 0) => { const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: mt })); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
  const wrap = (s) => ((s % L) + L) % L;
  const at = (s) => { const u = wrap(s) / L; const p = curve.getPointAt(u); p.y = ground(p.x, p.z); const tan = curve.getTangentAt(u).setY(0).normalize(); return { p, tan, ry: Math.atan2(tan.x, tan.z) }; };
  const inGap = (s) => gaps.some(([a, b]) => wrap(s) > a && wrap(s) < b);
  /* track: sleepers + two rails, broken at the gaps */
  const track = new THREE.Group(); scene.add(track); const sleeperG = new THREE.BoxGeometry(0.42, 0.03, 0.08), sleeperM = new THREE.MeshStandardMaterial({ color: "#8a5a34", roughness: 0.9 });
  const NSL = Math.floor(L / 0.22); const SL = new THREE.InstancedMesh(sleeperG, sleeperM, NSL); SL.receiveShadow = true; SL.castShadow = true; let n = 0; const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion();
  for (let i = 0; i < NSL; i++) { const s = i * 0.22; if (inGap(s)) continue; const a = at(s); Q.setFromAxisAngle(V(0, 1, 0), a.ry); M4.compose(a.p.clone().add(V(0, 0.015, 0)), Q, V(1, 1, 1)); SL.setMatrixAt(n++, M4); }
  SL.count = n; track.add(SL);
  const railM = new THREE.MeshStandardMaterial({ color: "#c8ccd4", roughness: 0.3, metalness: 0.8 });
  const segs = []; { let s = 0; const cuts = gaps.map((g) => g.slice()).sort((a, b) => a[0] - b[0]); let start = cuts.length ? cuts[cuts.length - 1][1] - L : 0; for (const [a, b] of cuts) { segs.push([start, a]); start = b; } if (!cuts.length) segs.push([0, L]); else if (segs.length === 0) segs.push([start, start + L]); }
  for (const [a, b] of segs) for (const side of [-1, 1]) { const pts = []; for (let s = a; s <= b + 1e-6; s += 0.1) { const q = at(Math.min(s, b)); const nrm = V(q.tan.z, 0, -q.tan.x); pts.push(q.p.clone().addScaledVector(nrm, side * 0.15).add(V(0, 0.045, 0))); }
    if (pts.length > 1) { const r = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(2, pts.length * 2), 0.014, 5), railM); r.castShadow = true; track.add(r); } }
  /* cars */
  const COLS = opt.colors || ["#ff5a4a", "#ffd23a", "#5ab8ff", "#7ad06a", "#c07aff"];
  const cars = []; const NC = (opt.cars || 3) + 1; const LEN = [0.72, 0.62];
  const wheelG = new THREE.CylinderGeometry(0.075, 0.075, 0.04, 18); wheelG.rotateZ(PI / 2);
  for (let i = 0; i < NC; i++) { const g = new THREE.Group(); scene.add(g); const len = i ? LEN[1] : LEN[0]; const wheels = [];
    for (const z of [-len * 0.3, len * 0.3]) for (const x of [-0.19, 0.19]) { const w = m(wheelG, "#3a3a44", 0.4, x, 0.075, z, 0.5); w.add(m(new THREE.CylinderGeometry(0.03, 0.03, 0.045, 10).rotateZ(PI / 2), "#ffd23a", 0.4)); g.add(w); wheels.push(w); }
    g.add(m(new THREE.BoxGeometry(0.4, 0.05, len), "#4a4a54", 0.6, 0, 0.13, 0));
    if (i === 0) { const c = COLS[0]; g.add(m(new THREE.CylinderGeometry(0.15, 0.15, 0.38, 20).rotateX(PI / 2), c, 0.35, 0, 0.29, 0.12)); g.add(m(new THREE.CylinderGeometry(0.155, 0.155, 0.03, 20).rotateX(PI / 2), "#ffd23a", 0.3, 0, 0.29, 0.31));
      const ch = m(new THREE.CylinderGeometry(0.05, 0.035, 0.18, 14), "#3a3a44", 0.4, 0, 0.5, 0.2); g.add(ch); const cap = m(new THREE.CylinderGeometry(0.075, 0.055, 0.05, 14), "#ffd23a", 0.3, 0, 0.6, 0.2); g.add(cap); g.userData.cap = cap;
      g.add(m(new THREE.BoxGeometry(0.4, 0.2, 0.3), c, 0.4, 0, 0.25, -0.21)); g.add(m(new THREE.BoxGeometry(0.46, 0.04, 0.34), "#ffd23a", 0.4, 0, 1.22, -0.21)); for (const x of [-0.2, 0.2]) for (const z of [-0.36, -0.07]) g.add(m(new THREE.BoxGeometry(0.03, 0.74, 0.03), "#ffd23a", 0.4, x, 0.86, z));
      g.add(m(new THREE.SphereGeometry(0.045, 12, 10), "#fff4c0", 0.2, 0, 0.3, 0.33)); const bell = m(new THREE.ConeGeometry(0.04, 0.06, 12, 1, true), "#ffc83a", 0.25, 0, 0.62, 0.05, 0.9); g.add(bell); g.userData.bell = bell;
      g.add(m(new THREE.ConeGeometry(0.12, 0.12, 4).rotateX(-PI / 2).rotateZ(PI / 4), "#3a3a44", 0.5, 0, 0.12, 0.42)); g.userData.seats = [V(0, 0.18, -0.2)]; }
    else { const c = COLS[i % COLS.length]; const wallH = 0.22; g.add(m(new THREE.BoxGeometry(0.42, 0.04, len), c, 0.45, 0, 0.17, 0)); for (const x of [-0.2, 0.2]) g.add(m(new THREE.BoxGeometry(0.025, wallH, len), c, 0.45, x, 0.17 + wallH / 2, 0));
      for (const z of [-len / 2 + 0.012, len / 2 - 0.012]) g.add(m(new THREE.BoxGeometry(0.42, wallH, 0.025), c, 0.45, 0, 0.17 + wallH / 2, z)); g.add(m(new THREE.BoxGeometry(0.44, 0.03, 0.03), "#ffffff", 0.4, 0, 0.17 + wallH, len / 2 - 0.012)); g.add(m(new THREE.BoxGeometry(0.44, 0.03, 0.03), "#ffffff", 0.4, 0, 0.17 + wallH, -len / 2 + 0.012));
      g.userData.seats = [V(0, 0.19, len * 0.2), V(0, 0.19, -len * 0.2)]; }
    g.add(m(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 8).rotateX(PI / 2), "#3a3a44", 0.5, 0, 0.14, -len / 2 - 0.03));
    const car = { g, len, wheels, seat: (k) => { const p = g.userData.seats[k].clone().applyMatrix4(g.matrixWorld); return { p, ry: g.rotation.y }; }, roll: 0 }; cars.push(car); }
  const GAPC = 0.08; const offs = []; { let o = 0; for (let i = 0; i < NC; i++) { offs.push(o + cars[i].len / 2); o += cars[i].len + GAPC; } }
  const put = (car, s, bump = 0) => { const f = at(s + car.len * 0.35), b = at(s - car.len * 0.35); const p = f.p.clone().add(b.p).multiplyScalar(0.5); p.y += bump; car.g.position.copy(p); const d = f.p.clone().sub(b.p); car.g.rotation.set(-Math.atan2(d.y, Math.hypot(d.x, d.z)), Math.atan2(d.x, d.z), 0, "YXZ"); car.g.updateMatrixWorld(true); };
  const spin = (car, dist) => car.wheels.forEach((w) => (w.rotation.x = dist / 0.075));
  const puffs = []; const PN = 90; const PM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, transparent: true, opacity: 0.85 }), PN); PM.frustumCulled = false; scene.add(PM);
  const S3 = V(), P3 = V(); const hash = (k) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const api = { L, cars, at, wrap, inGap, track,
    place(s, t, opt2 = {}) { const skip = opt2.skip || []; for (let i = 0; i < NC; i++) { if (skip.includes(i)) continue; const si = s - offs[i] + cars[0].len / 2; put(cars[i], si, opt2.bump ? opt2.bump(i) : 0); spin(cars[i], si); } },
    placeCar(i, pos, rx, ry, rz, dist = 0) { const g = cars[i].g; g.position.copy(pos); g.rotation.set(rx, ry, rz, "YXZ"); g.updateMatrixWorld(true); spin(cars[i], dist); },
    offset: (i) => offs[i] - cars[0].len / 2,
    puffAt(t0) { puffs.push(t0); },
    update(t) { let k = 0; const ch = cars[0].g.userData.cap.getWorldPosition(V()); for (let j = 0; j < puffs.length && k < PN; j++) { const u = (t - puffs[j]) / 1.6; if (u < 0 || u > 1) continue; const h = hash(j);
        P3.copy(api._puffSrc ? api._puffSrc(puffs[j]) : ch).add(V((h - 0.5) * 0.2 * u, 0.15 + 0.6 * u, (hash(j + 3) - 0.5) * 0.2 * u)); S3.setScalar(0.05 + 0.12 * u); M4.compose(P3, Q.identity(), S3); PM.setMatrixAt(k++, M4); }
      PM.count = k; PM.instanceMatrix.needsUpdate = true; PM.visible = k > 0; } };
  return api;
}
