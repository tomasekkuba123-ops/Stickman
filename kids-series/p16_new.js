/* @@SETNEW16 */
/* EP16 "The Treasure Map": the party meadow the day after. A big rock, a palm with two trunks far back, three holes (Bob's wrong one,
   Klik's sniffing one, the right one at the X), an old boot, a coconut, a treasure chest with six friendship bracelets and a cookie.
   Upgrade: dig.js (holes that open and fill, soil piles, flying clumps; anything below ground rises out of them). */
[BANNER, BROLL, TABLE15, STOOL, SNACK15, SCRAP, ...POLES15, ...GIFTS, ...CRATE15].forEach((o) => (o.visible = false)); POND.visible = true;
const DG = makeDig(THREE, scene, { ground: (x, z) => surf9(V(x, 0, z)) });
const ROCKP = Lp(-2.5, -1.6), PALMP = Lp(3.2, -2.9), XP16 = Lp(0.35, -0.85), H1P = Lp(-1.0, 2.0), H2P = Lp(1.5, 2.0), MAPG = Lp(-0.2, 1.3), CHESTP = Lp(0.35, -0.25), SH0 = Lp(0.95, 0.42);
const H1 = DG.hole(H1P, { r: 0.38, pileDir: FW13.clone().negate() }), H2 = DG.hole(H2P, { r: 0.32, pileDir: RT13.clone() }), H3 = DG.hole(XP16, { r: 0.4, pileDir: RT13.clone().negate().add(FW13.clone().multiplyScalar(-0.7)) });
/* the big rock */
const ROCK16 = (() => { const g = new THREE.IcosahedronGeometry(0.55, 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = V(P.getX(i), P.getY(i), P.getZ(i)); const n = 1 + 0.12 * Math.sin(v.x * 7.1 + v.y * 3.3) + 0.08 * Math.sin(v.z * 9.7 - v.x * 4.1); v.multiplyScalar(n); P.setXYZ(i, v.x, v.y * 0.72, v.z); } g.computeVertexNormals();
  const m = mesh(g, mat("#9a9a94", 0.85)); m.position.copy(ROCKP); m.position.y = surf9(ROCKP) + 0.28; m.rotation.y = 0.7; m.castShadow = true; m.receiveShadow = true; scene.add(m);
  for (let i = 0; i < 3; i++) { const s = mesh(new THREE.IcosahedronGeometry(0.12 + 0.05 * i, 1), mat("#8a8a84", 0.9)); const p = Lp(-2.5 + [0.7, -0.6, 0.3][i], -1.6 + [0.3, 0.4, -0.6][i]); s.position.copy(p); s.position.y = surf9(p) + 0.05; s.castShadow = true; scene.add(s); }
  for (let i = 0; i < 5; i++) { const ms = mesh(new THREE.SphereGeometry(0.08, 8, 6), mat("#6a9a4a", 0.95)); ms.position.set(Math.cos(i * 1.3) * 0.42, 0.28 + 0.05 * Math.sin(i), Math.sin(i * 1.3) * 0.42); ms.scale.y = 0.4; m.add(ms); } return m; })();
/* the palm with two trunks */
const PALM16 = new THREE.Group(); PALM16.position.copy(PALMP); PALM16.position.y = surf9(PALMP) - 0.05; scene.add(PALM16);
{ const barkM = mat("#a8784a", 0.9), leafM = mat("#4aa83a", 0.7, 0, { side: THREE.DoubleSide });
  [-1, 1].forEach((s) => { const top = V(s * 0.9, 2.7 + 0.2 * s, 0.1 * s); const curve = new THREE.QuadraticBezierCurve3(V(s * 0.08, 0, 0), V(s * 0.1, 1.4, 0), top); const tr = mesh(new THREE.TubeGeometry(curve, 24, 0.09, 10), barkM); tr.castShadow = true; PALM16.add(tr);
    for (let k = 0; k < 9; k++) { const r = mesh(new THREE.TorusGeometry(0.095, 0.02, 6, 14), mat("#8a5a34", 0.9)); const p = curve.getPoint(0.1 + k * 0.1); r.position.copy(p); r.lookAt(p.clone().add(curve.getTangent(0.1 + k * 0.1))); PALM16.add(r); }
    for (let k = 0; k < 7; k++) { const a = (k / 7) * PI * 2; const lf = mesh(new THREE.ConeGeometry(0.16, 1.1, 6, 1, true), leafM); lf.scale.set(1, 1, 0.2); lf.position.copy(top).add(V(Math.cos(a) * 0.45, -0.12, Math.sin(a) * 0.45)); lf.rotation.set(0, -a, 0); lf.rotateZ(1.25); lf.castShadow = true; PALM16.add(lf); }
    for (let k = 0; k < 3; k++) PALM16.add(mesh(new THREE.SphereGeometry(0.09, 12, 10), mat("#6a4a2a", 0.8), top.x + Math.cos(k * 2.1) * 0.12, top.y - 0.12, top.z + Math.sin(k * 2.1) * 0.12)); }); }
/* the shovel (origin at the blade tip, handle along +Y) */
const SHOVEL = new THREE.Group(); scene.add(SHOVEL);
{ const bl = mesh(new THREE.BoxGeometry(0.2, 0.24, 0.02), mat("#b8c0c8", 0.35, 0.8), 0, 0.12, 0); SHOVEL.add(bl); SHOVEL.add(mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.72, 10), wood9D, 0, 0.6, 0)); const gr = mesh(new THREE.BoxGeometry(0.14, 0.03, 0.03), mat("#ff5a3a", 0.5), 0, 0.97, 0); SHOVEL.add(gr); SHOVEL.traverse((o) => (o.castShadow = true)); }
/* the old boot */
const BOOT16 = new THREE.Group(); scene.add(BOOT16);
{ const lm = mat("#7a4a2a", 0.75); BOOT16.add(mesh(new RoundedBoxGeometry(0.13, 0.035, 0.26, 2, 0.015), mat("#3a2a1a", 0.9), 0, 0.018, 0.02)); const up = mesh(new THREE.CapsuleGeometry(0.055, 0.12, 6, 12), lm, 0, 0.07, 0.06); up.rotation.x = PI / 2; up.scale.set(1, 1, 0.8); BOOT16.add(up);
  BOOT16.add(mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.16, 14), lm, 0, 0.13, -0.05)); for (let i = 0; i < 3; i++) BOOT16.add(mesh(new THREE.SphereGeometry(0.01, 6, 4), mat("#e8d8b0", 0.6), 0, 0.12 - i * 0.025, 0.02 + i * 0.03)); BOOT16.traverse((o) => (o.castShadow = true)); }
/* the coconut */
const COCO16 = mesh(new THREE.SphereGeometry(0.1, 18, 14), mat("#6a4628", 0.95)); COCO16.castShadow = true; scene.add(COCO16); for (let i = 0; i < 3; i++) COCO16.add(mesh(new THREE.SphereGeometry(0.014, 6, 4), mat("#2a1a0a", 0.9), Math.cos(i * 2.1) * 0.03, 0.095, Math.sin(i * 2.1) * 0.03));
/* the X of two twigs */
const XMARK = new THREE.Group(); XMARK.position.copy(XP16); XMARK.position.y = surf9(XP16) + 0.02; scene.add(XMARK); [-1, 1].forEach((s) => { const tw = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 8), wood9D); tw.quaternion.setFromUnitVectors(V(0, 1, 0), RT13.clone().addScaledVector(FW13, s).normalize()); tw.position.y = s * 0.01; tw.castShadow = true; XMARK.add(tw); });
/* the treasure chest: lid on a hinge at the back, gold inside, warm light */
const CHEST16 = new THREE.Group(); scene.add(CHEST16); const LID16 = new THREE.Group();
{ const wd = mat("#8a5a30", 0.7), gd = mat("#ffc83a", 0.25, 0.9); CHEST16.add(mesh(new RoundedBoxGeometry(0.48, 0.26, 0.32, 2, 0.02), wd, 0, 0.13, 0));
  for (const x of [-0.17, 0.17]) CHEST16.add(mesh(new THREE.BoxGeometry(0.035, 0.265, 0.325), gd, x, 0.13, 0)); CHEST16.add(mesh(new THREE.BoxGeometry(0.07, 0.07, 0.02), gd, 0, 0.22, 0.165));
  const inner = mesh(new THREE.BoxGeometry(0.42, 0.01, 0.26), new THREE.MeshStandardMaterial({ color: "#ffd86a", emissive: "#ffb030", emissiveIntensity: 0.6, roughness: 0.4 }), 0, 0.235, 0); CHEST16.add(inner);
  for (let i = 0; i < 14; i++) CHEST16.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), gd, -0.17 + (i % 7) * 0.055, 0.243, i < 7 ? -0.08 : 0.09));
  LID16.position.set(0, 0.26, -0.16); CHEST16.add(LID16); const lid = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.48, 20, 1, false, 0, PI), wd, 0, 0, 0.16); lid.rotation.set(0, 0, PI / 2); LID16.add(lid);
  for (const x of [-0.17, 0.17]) { const b = mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.035, 20, 1, true, 0, PI), gd, x, 0, 0.16); b.rotation.set(0, 0, PI / 2); LID16.add(b); }
  CHEST16.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
const CHESTL = new THREE.PointLight("#ffc060", 0, 2.2, 2); CHEST16.add(CHESTL); CHESTL.position.set(0, 0.45, 0.05);
/* six friendship bracelets with a little shell each */
const BRCOL = { bob: "#ffd23a", lili: "#7ad06a", klik: "#ff5a4a", pip: "#d8964a", nana: "#ff9ac8", blu: "#5ab8ff" };
const BRACE16 = {}; Object.keys(BRCOL).forEach((w, i) => { const g = new THREE.Group(); g.add(mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 24), mat(BRCOL[w], 0.35, 0, { clearcoat: 1 }))); const sh = mesh(new THREE.ConeGeometry(0.018, 0.03, 8), mat("#fff4ea", 0.3), 0, 0.058, 0); g.add(sh); scene.add(g); BRACE16[w] = g; });
/* a cookie in the chest for Klik */
const CK16 = COOKIE.clone(); CK16.scale.setScalar(1.4); scene.add(CK16);
/* steam puffs far away for the teaser */
const TRAINP = Lp(10, -7, 1.6);
