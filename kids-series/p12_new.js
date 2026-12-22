/* @@SETNEW12 */
/* EP12 lighthouse set at the end of the pier: stone platform on a rock, plank bridge, striped tower with an outside spiral stair,
   gallery with railing, lamp room (glass, rotating lens with two light beams), crank wheel; Bob's lantern, Lili's moon mirror,
   the firefly jar, the snack boat; beams + firefly swarm (EP12 upgrade). EP11's distant lighthouse is hidden. */
LH.visible = false;
const DECK = SEA_Y + 0.48, LHC = Mp(18.8, 2.4).setY(DECK), TW_H = 4.6;
const towerR = (h) => 0.78 - 0.2 * (h / TW_H);
const PIEREND = Mp(16.25, 0.45).setY(DECK);
const TH0 = Math.atan2(PIEREND.z - LHC.z, PIEREND.x - LHC.x);
const LHG = new THREE.Group(); LHG.position.copy(LHC); scene.add(LHG);
const stoneM = K.stoneM || mat("#b8b0a4", 0.9);
{ const pl = mesh(new THREE.CylinderGeometry(1.75, 1.95, 0.7, 40), stoneM, 0, -0.35, 0); LHG.add(pl);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2 + 0.3, r = 1.9 + 0.3 * hash(i); const rk = mesh(new THREE.DodecahedronGeometry(0.45 + 0.35 * hash(i * 3), 0), mat("#8a8a90", 0.95), Math.cos(a) * r, -0.6 + 0.2 * hash(i * 5), Math.sin(a) * r); rk.rotation.set(hash(i), hash(i * 2), 0); LHG.add(rk); } }
/* tower with horizontal red/white bands and a door towards the pier */
const bandT = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 256; const g = c.getContext("2d"); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#e8402e"; g.fillRect(0, i * (256 / 6), 64, 256 / 6 + 1); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const TOWER = mesh(new THREE.CylinderGeometry(towerR(TW_H), towerR(0), TW_H, 40), mat("#ffffff", 0.6, 0, { map: bandT }), 0, TW_H / 2, 0); LHG.add(TOWER);
{ const d = mesh(new RoundedBoxGeometry(0.5, 0.9, 0.1, 3, 0.04), mat("#3a7ad8", 0.5)); const a = TH0; d.position.set(Math.cos(a) * 0.74, 0.45, Math.sin(a) * 0.74); d.rotation.y = -a + PI / 2; LHG.add(d); }
/* spiral stair: 1.5 turns from the pier side up to the gallery (seaward side) */
const ST_TURN = 3 * PI, ST_N = 40;
const stairPt = (f, off = 0.33) => { const th = TH0 + ST_TURN * f, h = TW_H * f, r = towerR(h) + off; return V(LHC.x + Math.cos(th) * r, DECK + h, LHC.z + Math.sin(th) * r); };
const STAIRS = new THREE.Group(); scene.add(STAIRS);
{ const sm = mat("#c89a5a", 0.75), rm = mat("#ffffff", 0.5); for (let i = 0; i < ST_N; i++) { const f = (i + 0.5) / ST_N; const p = stairPt(f, 0.3); const th = TH0 + ST_TURN * f; const s = mesh(new RoundedBoxGeometry(0.5, 0.05, 0.24, 2, 0.015), sm); s.position.copy(p).add(V(0, -0.03, 0)); s.rotation.y = -th; STAIRS.add(s);
    if (i % 2 === 0) { const q = stairPt(f, 0.58); const post = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 6), rm); post.position.copy(q).add(V(0, 0.2, 0)); STAIRS.add(post); } }
  const pts = []; for (let i = 0; i <= 60; i++) pts.push(stairPt(i / 60, 0.58).add(V(0, 0.42, 0))); STAIRS.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.018, 6), rm)); }
/* gallery + railing, lamp room, roof */
const GAL_Y = DECK + TW_H;
{ const g = mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.08, 48), mat("#5a5a6a", 0.6), 0, TW_H - 0.04, 0); LHG.add(g); const rm = mat("#ffffff", 0.5);
  for (let i = 0; i < 28; i++) { const a = (i / 28) * PI * 2; LHG.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), rm, Math.cos(a) * 1.25, TW_H + 0.25, Math.sin(a) * 1.25)); }
  const rail = mesh(new THREE.TorusGeometry(1.25, 0.022, 8, 64), rm, 0, TW_H + 0.5, 0); rail.rotation.x = PI / 2; LHG.add(rail);
  LHG.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 32), mat("#2a2a3a", 0.5), 0, TW_H + 0.06, 0));
  LHG.add(mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.8, 32, 1, true), mat("#cfe8ff", 0.05, 0, { transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }), 0, TW_H + 0.52, 0));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; LHG.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.8, 6), mat("#2a2a3a", 0.5), Math.cos(a) * 0.47, TW_H + 0.52, Math.sin(a) * 0.47)); }
  LHG.add(mesh(new THREE.ConeGeometry(0.62, 0.55, 32), mat("#e8402e", 0.5), 0, TW_H + 1.2, 0)); LHG.add(mesh(new THREE.SphereGeometry(0.07, 12, 8), mat("#ffd23a", 0.4, 0.5), 0, TW_H + 1.5, 0)); }
const LENS = new THREE.Group(); LENS.position.set(0, TW_H + 0.5, 0); LHG.add(LENS);
const lensM = mat("#fff4c0", 0.15, 0, { emissive: "#ffe08a", emissiveIntensity: 0.05, transparent: true, opacity: 0.85 });
{ const core = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 8), lensM); LENS.add(core); for (let i = 0; i < 6; i++) { const r = mesh(new THREE.TorusGeometry(0.24, 0.02, 6, 8), lensM, 0, -0.2 + i * 0.08, 0); r.rotation.x = PI / 2; LENS.add(r); } }
const BEAMS = [0, 1].map((k) => { const b = makeBeam(THREE, { length: 40, r0: 0.18, r1: 2.6, color: "#fff2c0" }); b.mesh.rotation.y = k * PI; LENS.add(b.mesh); b.set(0); return b; });
const LHGLOW = new THREE.Sprite(new THREE.SpriteMaterial({ map: NK.glowT, color: "#ffe9a0", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); LHGLOW.scale.setScalar(2.0); LHGLOW.position.set(0, TW_H + 0.5, 0); LHG.add(LHGLOW);
/* crank wheel on the gallery (seaward-left) */
const CRANK = new THREE.Group(); { const a = TH0 + PI + 1.5; CRANK.position.set(Math.cos(a) * 1.2, TW_H + 0.62, Math.sin(a) * 1.2); CRANK.rotation.y = -a; LHG.add(CRANK); const w = new THREE.Group(); w.add(mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 20), mat("#c8a040", 0.4, 0.6))); for (let i = 0; i < 4; i++) w.add(mesh(new THREE.BoxGeometry(0.015, 0.3, 0.015), mat("#c8a040", 0.4, 0.6)).rotateZ((i * PI) / 4)); w.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8), mat("#e8402e", 0.5), 0.15, 0, 0.05).rotateX(PI / 2)); w.rotation.y = PI / 2; CRANK.add(w); CRANK.userData.w = w; }
/* plank bridge from the pier end to the platform */
const BRIDGE = new THREE.Group(); scene.add(BRIDGE);
{ const a = PIEREND.clone(), dir = V(LHC.x - a.x, 0, LHC.z - a.z); const len = dir.length() - 1.6; dir.normalize(); const n = Math.ceil(len / 0.22); const ry = Math.atan2(dir.x, dir.z);
  for (let i = 0; i < n; i++) { const p = a.clone().addScaledVector(dir, i * 0.22 + 0.1); const pl = mesh(new RoundedBoxGeometry(0.9, 0.05, 0.2, 2, 0.015), mat(i % 3 ? "#b8885a" : "#a87a4a", 0.85)); pl.position.copy(p).add(V(0, -0.03, 0)); pl.rotation.y = ry; BRIDGE.add(pl); }
  for (const s of [-1, 1]) { const q0 = a.clone().add(V(dir.z * 0.45 * s, 0.4, -dir.x * 0.45 * s)), q1 = q0.clone().addScaledVector(dir, len); BRIDGE.add(mesh(new THREE.TubeGeometry(new THREE.LineCurve3(q0, q1), 4, 0.02, 6), mat("#f4e4c4", 0.8))); } }
const bridgeAt = (k) => { const a = PIEREND.clone(), dir = V(LHC.x - a.x, 0, LHC.z - a.z); const len = dir.length() - 1.6; dir.normalize(); return a.addScaledVector(dir, k * (len + 0.2)).setY(DECK); };
const platAt = (ang, r) => V(LHC.x + Math.cos(ang) * r, DECK, LHC.z + Math.sin(ang) * r);
const galAt = (ang, r = 0.92) => V(LHC.x + Math.cos(ang) * r, GAL_Y, LHC.z + Math.sin(ang) * r);
/* Bob's big lantern */
const LANTERN = new THREE.Group(); scene.add(LANTERN); { LANTERN.add(mesh(new RoundedBoxGeometry(0.2, 0.26, 0.2, 2, 0.03), mat("#ffd84a", 0.3, 0, { emissive: "#ffc040", emissiveIntensity: 1.6, transparent: true, opacity: 0.9 }), 0, 0, 0)); LANTERN.add(mesh(new THREE.ConeGeometry(0.17, 0.1, 4), mat("#2a2a3a", 0.5), 0, 0.18, 0).rotateY(PI / 4)); LANTERN.add(mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12), mat("#2a2a3a", 0.5), 0, 0.26, 0));
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: NK.glowT, color: "#ffc860", transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.setScalar(1.2); LANTERN.add(gl); LANTERN.userData.gl = gl; LANTERN.userData.m = LANTERN.children[0].material; }
const LANTL = new THREE.PointLight("#ffc860", 0, 4, 1.6); scene.add(LANTL);
/* Lili's moon mirror on a stand */
const MIRROR = new THREE.Group(); scene.add(MIRROR); { MIRROR.add(mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.7, 8), wood9D, 0, 0.35, 0)); const piv = new THREE.Group(); piv.position.y = 0.75; MIRROR.add(piv); MIRROR.userData.piv = piv;
  piv.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 40), mat("#e0e8ff", 0.04, 1.0), 0, 0, 0).rotateX(PI / 2)); const fr = mesh(new THREE.TorusGeometry(0.43, 0.035, 8, 40), mat("#3aa85a", 0.4)); piv.add(fr); piv.add(mesh(new THREE.CircleGeometry(0.4, 40), mat("#ffffff", 0.05, 0, { emissive: "#dfe8ff", emissiveIntensity: 0.0 }), 0, 0, 0.022)); MIRROR.userData.face = piv.children[2]; }
const MBEAM = makeBeam(THREE, { length: 12, r0: 0.3, r1: 0.7, color: "#dfe8ff" }); scene.add(MBEAM.mesh); MBEAM.set(0);
const MSPOT = new THREE.Sprite(new THREE.SpriteMaterial({ map: NK.glowT, color: "#e8f0ff", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); MSPOT.scale.setScalar(0.6); scene.add(MSPOT);
/* firefly jar */
const JAR = new THREE.Group(); scene.add(JAR); { JAR.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 20, 1, true), mat("#dff4ff", 0.05, 0, { transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }))); const lid = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.035, 20), mat("#e8402e", 0.5), 0, 0.12, 0); JAR.add(lid); JAR.userData.lid = lid;
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: NK.glowT, color: "#fff07a", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.setScalar(0.7); JAR.add(gl); JAR.userData.gl = gl; }
/* Klik's bread roll from Nana's bakery (he munches all episode) */
const KROLL = new THREE.Group(); scene.add(KROLL); { const b = mesh(new THREE.SphereGeometry(0.07, 14, 10), mat("#d8964a", 0.6, 0, { clearcoat: 0.4 })); b.scale.set(1.3, 0.75, 1); KROLL.add(b); KROLL.userData.m = b.material; }
/* the snack boat (a clone of Blu's boat with fish crates) */
const FB = SB.clone(); scene.add(FB); { for (let i = 0; i < 3; i++) { const c = mesh(new RoundedBoxGeometry(0.34, 0.2, 0.26, 2, 0.02), wood9, -0.5 + i * 0.4, 0.55, 0); FB.add(c); const f = mesh(new THREE.SphereGeometry(0.06, 10, 8), mat("#7ac8ff", 0.4, 0.3), -0.5 + i * 0.4, 0.68, 0); f.scale.set(1.8, 0.7, 0.7); FB.add(f); } }
const FBL = new THREE.PointLight("#ffd890", 0, 5, 1.6); scene.add(FBL);
const FBLAMP = new THREE.Sprite(new THREE.SpriteMaterial({ map: NK.glowT, color: "#ffd890", transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })); FBLAMP.scale.setScalar(0.9); scene.add(FBLAMP);
/* the firefly swarm (EP12 upgrade) */
const SW = makeSwarm(THREE, scene, { n: 140, glowT: NK.glowT, size: 0.24 });
const WIND12 = new THREE.Group(); scene.add(WIND12);
