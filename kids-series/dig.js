/* HappyHop Friends — EP16 upgrade (reusable): holes you can dig. A pure function of time.
   const DG = makeDig(THREE, scene, { ground: (x, z) => y });
   const h = DG.hole(pos V3, { r: 0.32, pileDir: V3 });   h.set(k)  k = 0 (flat grass) .. 1 (open hole + soil pile)
     The hole is a dark soil decal with a raised rim; anything below the ground (a chest, a boot, Bob) rises out of it.
   DG.clearAround()  once, after all holes: hides grass/flower instances standing in the holes
   DG.clumps(t0, t1, () => fromV3, () => toV3, { rate, size })  soil clumps fly while someone digs or fills
   DG.update(t) once per frame */
export function makeDig(THREE, scene, opt = {}) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI; const ground = opt.ground || (() => 0);
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const holeT = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(20,12,6,1)"); gr.addColorStop(0.45, "rgba(34,21,12,1)"); gr.addColorStop(0.72, "rgba(70,44,26,1)"); gr.addColorStop(0.86, "rgba(110,74,46,1)"); gr.addColorStop(0.95, "rgba(122,82,54,0.6)"); gr.addColorStop(1, "rgba(122,82,54,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { const a = hash(i) * PI * 2, d = 40 + 70 * hash(i + 9); g.fillStyle = `rgba(${60 + 50 * hash(i + 3)},${38 + 30 * hash(i + 4)},20,${0.5 * hash(i + 5)})`; g.fillRect(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 3, 3); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const soilM = new THREE.MeshStandardMaterial({ color: "#7a5236", roughness: 1 }), rimM = new THREE.MeshStandardMaterial({ color: "#86603e", roughness: 1 });
  const holes = [], jobs = [];
  const NC = 300; const CL = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), soilM, NC); CL.frustumCulled = false; CL.castShadow = true; CL.userData.digOwn = true; scene.add(CL);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S3 = V(), P3 = V();
  const api = {
    hole(pos, o = {}) { const r = o.r || 0.32; const y0 = ground(pos.x, pos.z); const g = new THREE.Group(); g.position.set(pos.x, y0, pos.z); scene.add(g);
      { const e = r * 0.9, n = V(ground(pos.x - e, pos.z) - ground(pos.x + e, pos.z), 2 * e, ground(pos.x, pos.z - e) - ground(pos.x, pos.z + e)).normalize(); g.quaternion.setFromUnitVectors(V(0, 1, 0), n); } /* follow the slope so no grass pokes through */
      const disk = new THREE.Mesh(new THREE.CircleGeometry(r * 1.12, 40), new THREE.MeshStandardMaterial({ map: holeT, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); disk.rotation.x = -PI / 2; disk.position.y = 0.03; disk.renderOrder = 1; disk.receiveShadow = true; g.add(disk);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.13, 6, 36), rimM); rim.rotation.x = PI / 2; rim.position.y = 0.01; rim.castShadow = true; rim.receiveShadow = true; g.add(rim);
      for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2 + hash(i) * 0.4; const m = new THREE.Mesh(new THREE.SphereGeometry(r * (0.12 + 0.06 * hash(i + 2)), 8, 6), soilM); m.position.set(Math.cos(a) * r * 1.12, 0.012, Math.sin(a) * r * 1.12); m.scale.y = 0.5; m.castShadow = true; g.add(m); }
      const pd = (o.pileDir || V(1, 0, 0)).clone().setY(0).normalize(); const pile = new THREE.Group(); scene.add(pile); const pp = pos.clone().addScaledVector(pd, r * 2.4); pile.position.set(pp.x, ground(pp.x, pp.z), pp.z);
      for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), soilM); m.castShadow = true; m.receiveShadow = true; const a = hash(i * 3.1) * PI * 2, d = i ? 0.5 + 0.35 * hash(i) : 0; m.position.set(Math.cos(a) * d * r, 0, Math.sin(a) * d * r); m.userData.s = i ? 0.5 + 0.3 * hash(i * 7) : 1; pile.add(m); }
      const h = { g, disk, rim, pile, r, pos: g.position.clone(), k: 0, pileTop: () => pile.position.clone().add(V(0, r * 0.6 * Math.cbrt(Math.max(h.k, 0.01)), 0)),
        set(k) { h.k = k; const on = k > 0.005; g.visible = pile.visible = on; if (!on) return; const rr = Math.min(1, 0.25 + k * 1.5); g.scale.set(rr, 1, rr); disk.material.opacity = Math.min(1, k * 2.5);
          pile.children.forEach((m) => { const s = r * m.userData.s * Math.cbrt(k); m.scale.set(s * 1.25, s * 0.75, s * 1.25); m.position.y = s * 0.2; }); } };
      h.set(0); holes.push(h); return h; },
    clearAround(extra = 1.25) { scene.updateMatrixWorld(true); const P = V(); scene.traverse((o) => { if (!o.isInstancedMesh || o.userData.digOwn) return; let ch = false;
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M4); P.setFromMatrixPosition(M4).applyMatrix4(o.matrixWorld);
          for (const h of holes) { const dx = P.x - h.pos.x, dz = P.z - h.pos.z; if (dx * dx + dz * dz < (h.r * extra) ** 2 && Math.abs(P.y - h.pos.y) < 0.4) { M4.decompose(P3, Q, S3); M4.compose(P3, Q, S3.setScalar(0)); o.setMatrixAt(i, M4); ch = true; break; } } }
        if (ch) o.instanceMatrix.needsUpdate = true; }); },
    clumps(t0, t1, from, to, o = {}) { jobs.push({ t0, t1, from, to, rate: o.rate || 6, size: o.size || 0.035, life: o.life || 0.55, hgt: o.hgt || 0.35 }); },
    update(t) { let n = 0;
      for (const j of jobs) { if (t < j.t0 - 0.05 || t > j.t1 + j.life) continue; const first = Math.ceil((t - j.life - j.t0) * j.rate), last = Math.floor((Math.min(t, j.t1) - j.t0) * j.rate);
        for (let i = Math.max(0, first); i <= last && n < NC; i++) { const ts = j.t0 + i / j.rate, u = (t - ts) / j.life; if (u < 0 || u > 1) continue; const a = j.from(ts), b = j.to(ts);
          for (let c = 0; c < 3 && n < NC; c++) { P3.copy(a).lerp(b, u); P3.x += (hash(i * 7 + c) - 0.5) * 0.25 * u; P3.z += (hash(i * 11 + c) - 0.5) * 0.25 * u; P3.y += Math.sin(u * PI) * j.hgt * (0.7 + 0.6 * hash(i + c));
            const s = j.size * (0.6 + 0.8 * hash(i * 3 + c)) * (u > 0.85 ? (1 - u) / 0.15 : 1); E.set(t * 5 + i, t * 3 + c, i); Q.setFromEuler(E); S3.setScalar(Math.max(0.0001, s)); M4.compose(P3, Q, S3); CL.setMatrixAt(n++, M4); } } }
      CL.count = n; CL.instanceMatrix.needsUpdate = true; CL.visible = n > 0; },
    holes };
  return api;
}
