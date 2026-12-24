/* LF1 set: the contest vault. x -8..8, z -6..7, height 6.4. The round exit stays OPEN all the time (back wall, z -6, centre y 2.1, r 2.0) with a
   red neon line on the floor (z LINEZ): cross it and you are out. Left: the million in a glass case. Right: the big pile of gold.
   makeArena() -> {K, setBars(n 0..500), screen(day, bars), caseLid, cash, line, lights(k 0..1), G} */
const LINEZ = -3.5;
function makeArena() {
  const BX = -5000, K = (x, y, z) => V(BX + x, y, z), G = new THREE.Group(); G.position.x = BX; scene.add(G);
  const put = (geo, m, x, y, z, sh = false) => { const b = mesh(geo, m, sh); b.position.set(x, y, z); G.add(b); return b; };
  const box = (w, h, d, x, y, z, m, sh) => put(new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
  const steel = mat("#aeb8c2", { metalness: 0.85, roughness: 0.3 }), dark = mat("#39424e", { metalness: 0.7, roughness: 0.42 }), brass = mat("#e0a93a", { metalness: 0.95, roughness: 0.28 });
  // floor: dark polished tiles with brass inlay
  const fT = canvasTex(512, 512, (g, w) => { g.fillStyle = "#2b3442"; g.fillRect(0, 0, w, w); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? "#323d4d" : "#28313e"; g.fillRect(i * 256 + 4, j * 256 + 4, 248, 248); } g.strokeStyle = "#a07a30"; g.lineWidth = 4; g.strokeRect(0, 0, 256, 256); g.strokeRect(256, 256, 256, 256); });
  fT.wrapS = fT.wrapT = THREE.RepeatWrapping; fT.repeat.set(5, 4);
  const floorM = box(16.4, 0.1, 13.4, 0, -0.05, 0.5, mat("#ffffff", { map: fT, roughness: 0.38, metalness: 0.15 })).material;
  // deposit-box walls (instanced doors with brass knobs)
  const wallM = mat("#1c232d", { roughness: 0.7 }); box(0.2, 6.6, 13.4, -8.15, 3.2, 0.5, wallM); box(0.2, 6.6, 13.4, 8.15, 3.2, 0.5, wallM); { const f = put(new THREE.PlaneGeometry(16.4, 6.6), wallM, 0, 3.2, 7.1); f.rotation.y = PI; }
  const dW = 0.92, dH = 0.56, cells = [], front = []; for (let r = 0; r < 8; r++) { for (let c = 0; c < 13; c++) for (const s of [-1, 1]) cells.push([s * 8.03, 1.05 + r * 0.62, -5.3 + c * 0.98, s < 0 ? PI / 2 : -PI / 2, r * 31 + c * 7 + s]);
    for (let c = 0; c < 16; c++) { const x = -7.4 + c * 0.985, y = 1.05 + r * 0.62; if (Math.hypot(x, y - 2.1) < 2.95) continue; if (y > 4.35 && Math.abs(x) < 3.0) continue; cells.push([x, y, -5.93, 0, r * 13 + c * 5]); }
    for (let c = 0; c < 16; c++) front.push([-7.4 + c * 0.985, 1.05 + r * 0.62, 7.02, PI, r * 17 + c * 3]); }
  const NB = cells.length; cells.push(...front);   // the front wall is only drawn in reverse shots (setRev)
  const dg = new THREE.InstancedMesh(rbox(dW, dH, 0.09, 0.03, 2), mat("#ffffff", { metalness: 0.65, roughness: 0.38 }), cells.length), kg = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.055, 0.08, 14).rotateX(PI / 2), brass, cells.length), pl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.1, 0.02), brass, cells.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); cells.forEach(([x, y, z, ry, h], i) => { q.setFromEuler(new THREE.Euler(0, ry, 0)); const o = (dx, dy, dz) => V(dx, dy, dz).applyQuaternion(q).add(V(x, y, z)); m4.compose(o(0, 0, 0), q, V(1, 1, 1)); dg.setMatrixAt(i, m4); dg.setColorAt(i, col.set(["#76869a", "#6a798d", "#8494a8"][Math.floor(hash(h) * 3)])); m4.compose(o(0.3, -0.05, 0.07), q, V(1, 1, 1)); kg.setMatrixAt(i, m4); m4.compose(o(-0.1, 0.12, 0.05), q, V(1, 1, 1)); pl.setMatrixAt(i, m4); });
  [dg, kg, pl].forEach((o) => { o.receiveShadow = true; o.frustumCulled = false; G.add(o); });
  const setRev = (on) => { [dg, kg, pl].forEach((o) => (o.count = on ? cells.length : NB)); floorM.roughness = on ? 0.8 : 0.38; floorM.metalness = on ? 0 : 0.15; }; setRev(false);
  for (const s of [-1, 1]) { box(0.3, 0.7, 13, s * 7.98, 0.35, 0.5, dark); box(0.1, 0.06, 13, s * 7.8, 0.72, 0.5, brass); box(0.16, 0.16, 13, s * 7.9, 5.9, 0.5, brass); }
  // back wall with the round exit
  const sh = new THREE.Shape(); sh.moveTo(-8.2, 0); sh.lineTo(8.2, 0); sh.lineTo(8.2, 6.5); sh.lineTo(-8.2, 6.5); sh.closePath(); const hl = new THREE.Path(); hl.absarc(0, 2.1, 2.0, 0, PI * 2, true); sh.holes.push(hl);
  put(new THREE.ExtrudeGeometry(sh, { depth: 0.7, bevelEnabled: false, curveSegments: 56 }), wallM, 0, 0, -6.7);
  put(new THREE.TorusGeometry(2.2, 0.26, 14, 72), steel, 0, 2.1, -5.95, true); put(new THREE.TorusGeometry(2.52, 0.06, 10, 72), brass, 0, 2.1, -5.9);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; const b = put(new THREE.CylinderGeometry(0.085, 0.085, 0.12, 12), brass, Math.cos(a) * 2.2, 2.1 + Math.sin(a) * 2.2, -5.68); b.rotation.x = PI / 2; }
  // corridor behind it (warm, inviting) + the open round door leaning at its left side
  const corr = mat("#c98f4e", { roughness: 0.8 }); box(6, 0.1, 6, 0, -0.03, -9.6, mat("#a8242e", { roughness: 0.95 })); box(0.2, 5, 6, -3, 2.4, -9.6, corr); box(0.2, 5, 6, 3, 2.4, -9.6, corr); box(6.2, 5, 0.2, 0, 2.4, -12.6, corr); box(6, 0.1, 6, 0, 4.8, -9.6, corr);
  const door = new THREE.Group(); door.position.set(2.25, 2.1, -6.5); door.rotation.y = -1.75; G.add(door); { const d = mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.55, 48), steel); d.rotation.x = PI / 2; d.position.set(-2, 0, 0); door.add(d); for (let i = 0; i < 3; i++) { const r = mesh(new THREE.TorusGeometry(1.7 - i * 0.45, 0.04, 8, 48), dark); r.position.set(-2, 0, 0.29); door.add(r); } }
  // red neon line
  const lineM = new THREE.MeshBasicMaterial({ color: "#ff2038", toneMapped: false }); const line = put(new THREE.BoxGeometry(6.4, 0.05, 0.12), lineM, 0, 0.03, LINEZ);
  { const t = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.62), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: canvasTex(1120, 124, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#ff5a68"; g.font = "900 88px Inter"; g.textAlign = "center"; g.fillText("CROSS IT = YOU'RE OUT", w / 2, 92); }) })); t.rotation.x = -PI / 2; t.position.set(0, 0.02, LINEZ + 0.55); t.name = "lineText"; G.add(t); }
  const lineL = new THREE.PointLight("#ff2038", 5, 5, 1.5); lineL.position.set(0, 0.5, LINEZ); G.add(lineL);
  // big screen above the door
  box(5.5, 1.35, 0.16, 0, 5.4, -5.86, dark); const sc = document.createElement("canvas"); sc.width = 1024; sc.height = 232; const sg = sc.getContext("2d"), sT = new THREE.CanvasTexture(sc); sT.colorSpace = THREE.SRGBColorSpace;
  put(new THREE.PlaneGeometry(5.2, 1.18), new THREE.MeshBasicMaterial({ map: sT, toneMapped: false }), 0, 5.4, -5.77);
  const screen = (day, bars) => { sg.fillStyle = "#080c16"; sg.fillRect(0, 0, 1024, 232); sg.textAlign = "center"; sg.fillStyle = "#ffffff"; sg.font = "900 120px Inter"; sg.fillText(day, 240, 158); sg.fillStyle = "#2c3a56"; sg.fillRect(484, 30, 5, 172); sg.fillStyle = "#ffcf3a"; sg.font = "900 54px Inter"; sg.fillText("GOLD BARS", 758, 76); sg.font = "900 124px Inter"; sg.fillText(String(bars), 758, 194); sT.needsUpdate = true; };
  // the million (left)
  const CX = -5.3, CZ = -2.6; put(new THREE.CylinderGeometry(1.0, 1.15, 0.9, 40), dark, CX, 0.45, CZ, true); put(new THREE.TorusGeometry(1.0, 0.05, 10, 48), brass, CX, 0.9, CZ).rotation.x = PI / 2;
  const billT = canvasTex(256, 112, (g, w, h) => { g.fillStyle = "#6fbf73"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2f7a3a"; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#e9f7dc"; g.fillRect(98, 0, 60, h); g.fillStyle = "#1f5a2a"; g.font = "900 60px Inter"; g.textAlign = "center"; g.fillText("$", w / 2, 78); });
  const bm = mat("#ffffff", { map: billT, roughness: 0.8 }), cash = new THREE.Group(); cash.position.set(CX, 0.92, CZ); G.add(cash); for (let L = 0; L < 5; L++) for (let i = 0; i < 3 - (L > 2 ? 1 : 0); i++) for (let j = 0; j < 3 - (L > 2 ? 1 : 0); j++) { const n = L > 2 ? 0.5 : 1; const b = mesh(rbox(0.44, 0.17, 0.22, 0.02, 2), bm); b.position.set((i - n) * 0.47, 0.09 + L * 0.18, (j - n) * 0.25); b.rotation.y = (hash(L * 9 + i * 3 + j) - 0.5) * 0.12; cash.add(b); }
  const glassM = new THREE.MeshPhysicalMaterial({ color: "#d8f2ff", roughness: 0.03, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }); const caseLid = put(new THREE.CylinderGeometry(0.96, 0.96, 1.35, 40, 1, true), glassM, CX, 1.6, CZ); { const c = new THREE.Mesh(new THREE.CircleGeometry(0.96, 40), glassM); c.rotation.x = -PI / 2; c.position.y = 0.675; caseLid.add(c); const r = mesh(new THREE.TorusGeometry(0.96, 0.03, 8, 48), brass); r.rotation.x = PI / 2; r.position.y = 0.675; caseLid.add(r); }
  { const s = put(new THREE.PlaneGeometry(2.3, 0.44), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: canvasTex(720, 138, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#7dff9a"; g.font = "900 112px Inter"; g.textAlign = "center"; g.fillText("$1,000,000", w / 2, 106); }) }), CX, 2.72, CZ); s.name = "million"; }
  const cashL = new THREE.PointLight("#8affb0", 5, 5, 1.4); cashL.position.set(CX, 2.6, CZ + 1.2); G.add(cashL);
  // the gold (right): a stepped pile, 500 bars, eaten from the top
  const GX = 5.2, GZ = -2.7, bars = []; for (let L = 0; L < 13; L++) { const nx = 10 - Math.floor(L * 0.68), nz = 7 - Math.floor(L * 0.45); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) bars.push([GX + (i - (nx - 1) / 2) * 0.46 + (hash(L * 41 + i * 7 + j) - 0.5) * 0.05, 0.075 + L * 0.152, GZ + (j - (nz - 1) / 2) * 0.27, (hash(L * 31 + i * 5 + j * 3) - 0.5) * 0.22, L + hash(L * 3 + i * 17 + j * 29) * 0.9]); }
  bars.sort((a, b) => a[4] - b[4]); const barG = rbox(0.43, 0.145, 0.24, 0.035, 2), goldM = mat("#ffc42e", { metalness: 0.95, roughness: 0.24, emissive: "#6a3c00", emissiveIntensity: 0.4 }); const gold = new THREE.InstancedMesh(barG, goldM, bars.length); bars.forEach(([x, y, z, r], i) => { q.setFromEuler(new THREE.Euler(0, r, 0)); m4.compose(V(x, y, z), q, V(1, 1, 1)); gold.setMatrixAt(i, m4); }); gold.castShadow = gold.receiveShadow = true; gold.frustumCulled = false; G.add(gold);
  const setBars = (n) => { gold.count = Math.max(0, Math.min(bars.length, Math.round((n / 500) * bars.length))); };
  const goldL = new THREE.PointLight("#ffc04a", 9, 7, 1.4); goldL.position.set(GX - 0.6, 3.1, GZ + 2.2); G.add(goldL);
  // wrappers: crumpled gold foil hidden behind the pile, shown in the reveal
  const foil = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.11, 0), mat("#ffd24a", { metalness: 0.9, roughness: 0.35, flatShading: true, side: THREE.DoubleSide }), 220); for (let i = 0; i < 220; i++) { q.setFromEuler(new THREE.Euler(hash(i) * 6, hash(i + 9) * 6, 0)); const a = hash(i * 3) * PI * 2, d = 1.5 * Math.sqrt(hash(i * 7)); m4.compose(V(d * Math.cos(a), 0.06 + 0.45 * hash(i * 13) * (1 - d / 1.7), d * Math.sin(a) * 0.7), q, V(1.3, 0.5 + hash(i * 5) * 0.7, 1)); foil.setMatrixAt(i, m4); } foil.castShadow = true; foil.frustumCulled = false; foil.visible = false; G.add(foil);
  // ceiling: coffers with light panels
  box(16.4, 0.2, 13.4, 0, 6.5, 0.5, mat("#161c26", { roughness: 0.9 })); const panM = new THREE.MeshBasicMaterial({ color: "#dff0ff", toneMapped: false }); for (const x of [-4.8, 0, 4.8]) for (const z of [-2.6, 2.6]) { box(2.6, 0.08, 1.2, x, 6.36, z, panM); }
  const top = new THREE.PointLight("#e4f0ff", 34, 18, 1.2); top.position.set(0, 5.7, 1.4); G.add(top); const corrL = new THREE.PointLight("#ffc27a", 5, 11, 1.2); corrL.position.set(0, 3.8, -8.6); G.add(corrL);
  const lights = (k) => { top.intensity = 34 * k; goldL.intensity = 9 * (0.12 + 0.88 * k); cashL.intensity = 5 * (0.2 + 0.8 * k); corrL.intensity = 5 * (0.15 + 0.85 * k); lineL.intensity = 5 * (0.3 + 0.7 * k); panM.color.set("#dff0ff").multiplyScalar(0.04 + 0.96 * k); };
  setBars(500); screen("DAY 1", 500); lights(1); return { G, K, setRev, setBars, screen, caseLid, cash, line, lights, foil, gold, goldM, barG, GX, GZ, CX, CZ };
}
