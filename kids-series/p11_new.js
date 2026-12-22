/* @@SETNEW11 */
/* EP11 bakery set on the meadow (+b side of the festival pole): Nana's cottage bakery, a brick dome oven with a short chimney (blocked by a nest),
   flour sacks, woodpile, bellows, Lili's smoke sucker, bread table, birdhouse post, shaped loaves, distant lighthouse; smoke system (upgrade). */
const BRY = Math.atan2(MD.x, MD.z);                                   // local +z -> towards the sea (+a)
const BAKC = Mp(-6.0, 3.3); K.clearArea(scene, BAKC, 2.6, KEEP); K.clearArea(scene, Mp(-3.8, 2.0), 1.6, KEEP); K.clearArea(scene, Mp(-4.0, 3.5), 1.0, KEEP); K.clearArea(scene, Mp(-3.9, 0.3), 0.9, KEEP);
const BAKY = Math.max(...[[-1.4, -1.2], [1.4, -1.2], [-1.4, 1.2], [1.4, 1.2]].map(([x, z]) => surf9(BAKC.clone().addScaledVector(MD, z).addScaledVector(MS, x)))) + 0.06;
const BAK = cottage(THREE, K, { wallColor: "#ffd2b0", trimColor: "#ffffff", doorColor: "#ff9ab8" }); const BG = BAK.group; BG.position.set(BAKC.x, BAKY, BAKC.z); BG.rotation.y = BRY; scene.add(BG);
{ const pl = K.plinth(2.9, 2.5, 0.5); pl.position.y = -0.06; BG.add(pl);
  const sg = K.sign((g, w, h) => { g.fillStyle = "#ff9ab8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#ffffff"; g.font = `700 ${h * 0.42}px Fredoka, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BAKERY", w / 2, h * 0.52); });
  sg.position.set(0, 1.62, 1.17); BG.add(sg); }
const OPENS = new THREE.Group(); { const mk = (txt, c) => { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128; const g = cv.getContext("2d"); g.fillStyle = c; g.fillRect(0, 0, 256, 128); g.fillStyle = "#fff"; g.font = "700 64px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 128, 68); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }); };
  const f = mesh(new THREE.PlaneGeometry(0.4, 0.2), mk("OPEN", "#3aa85a")); f.position.z = 0.006; const b = mesh(new THREE.PlaneGeometry(0.4, 0.2), mk("SOON", "#e0503a")); b.rotation.y = PI; b.position.z = -0.006; OPENS.add(f, b); OPENS.position.set(0.62, 1.05, 1.2); BG.add(OPENS); }
/* brick dome oven */
const OVC = Mp(-4.2, 1.55), OVY = surf9(OVC); const OVEN = new THREE.Group(); OVEN.position.set(OVC.x, OVY, OVC.z); OVEN.rotation.y = BRY; scene.add(OVEN);
const brickT = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#e8dccc"; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let k = -1; k < 5; k++) { const l = 0.85 + 0.3 * hash(r * 13 + k); const col = new THREE.Color("#c8643a").multiplyScalar(l); g.fillStyle = `#${col.getHexString()}`; g.fillRect(k * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const brickM = mat("#ffffff", 0.85, 0, { map: brickT });
{ const base = mesh(new RoundedBoxGeometry(1.0, 0.45, 0.95, 2, 0.04), mat("#d8c8b0", 0.9), 0, 0.225, 0); OVEN.add(base);
  const dome = mesh(new THREE.SphereGeometry(0.46, 28, 16, 0, PI * 2, 0, PI / 2), brickM, 0, 0.45, -0.02); dome.material.map = brickT.clone(); dome.material.map.repeat.set(3, 1.5); OVEN.add(dome);
  const arch = mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 20, PI), brickM, 0, 0.47, 0.42); OVEN.add(arch); const hole = mesh(new THREE.CircleGeometry(0.17, 20, 0, PI), mat("#1a1010", 0.9), 0, 0.47, 0.425); OVEN.add(hole);
  OVEN.userData.glowM = mat("#ff8a3a", 0.5, 0, { emissive: "#ff7a2a", emissiveIntensity: 0 }); const fire = mesh(new THREE.CircleGeometry(0.13, 16, 0, PI), OVEN.userData.glowM, 0, 0.47, 0.428); OVEN.add(fire);
  const lip = mesh(new RoundedBoxGeometry(0.5, 0.04, 0.2, 2, 0.01), mat("#d8c8b0", 0.9), 0, 0.45, 0.52); OVEN.add(lip); }
/* chimney: a short pipe now; brick rings get added during the build */
const CHB = OVEN.localToWorld(V(0, 0.86, -0.12)); OVEN.updateMatrixWorld(true);
const CHPIPE = mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.25, 14), brickM); scene.add(CHPIPE);
const RINGS = []; for (let i = 0; i < 8; i++) { const r = mesh(new RoundedBoxGeometry(0.26, 0.15, 0.26, 2, 0.02), brickM); scene.add(r); RINGS.push(r); }
const CHTOP = (n) => { OVEN.updateMatrixWorld(true); return OVEN.localToWorld(V(0, 0.86 + 0.25 + n * 0.15, -0.12)); };
const VANE = K.vane(); VANE.scale.setScalar(0.6); scene.add(VANE);
/* nest + two chicks */
const NEST = new THREE.Group(); scene.add(NEST); { const nm = mat("#8a6a3a", 0.95); const bowl = mesh(new THREE.TorusGeometry(0.1, 0.045, 8, 16), nm); bowl.rotation.x = PI / 2; NEST.add(bowl);
  for (let i = 0; i < 18; i++) { const tw = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 4), nm, Math.cos(i) * 0.1, 0.02, Math.sin(i) * 0.1); tw.rotation.set(hash(i) * 2 - 1, i, hash(i * 3) * 2 - 1); NEST.add(tw); }
  NEST.userData.chicks = [0, 1].map((k) => { const c = new THREE.Group(); c.add(mesh(new THREE.SphereGeometry(0.045, 12, 10), mat("#ffd84a", 0.6))); c.add(mesh(new THREE.ConeGeometry(0.014, 0.03, 8), mat("#ff8a2a", 0.5), 0, 0, 0.05).rotateX(PI / 2)); for (const x of [-0.018, 0.018]) c.add(mesh(new THREE.SphereGeometry(0.008, 6, 6), mat("#222", 0.3), x, 0.018, 0.038)); c.position.set(k ? 0.04 : -0.04, 0.04, 0); NEST.add(c); return c; }); }
/* birdhouse on a post (built by Bob during the montage) */
const BHP = Mp(-3.7, -0.45); const BHOUSE = new THREE.Group(); BHOUSE.position.copy(BHP.clone().setY(surf9(BHP))); BHOUSE.rotation.y = BRY; scene.add(BHOUSE);
{ BHOUSE.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.85, 8), wood9D, 0, 0.425, 0)); const box = new THREE.Group(); box.position.y = 0.95; box.add(mesh(new RoundedBoxGeometry(0.3, 0.025, 0.16, 2, 0.01), wood9, 0, -0.14, 0.2)); BHOUSE.add(box); BHOUSE.userData.box = box;
  box.add(mesh(new RoundedBoxGeometry(0.28, 0.26, 0.26, 2, 0.02), mat("#7ac8ff", 0.6), 0, 0, 0)); const rf = mesh(new THREE.ConeGeometry(0.24, 0.16, 4), mat("#e0503a", 0.6), 0, 0.2, 0); rf.rotation.y = PI / 4; box.add(rf); box.add(mesh(new THREE.CircleGeometry(0.06, 16), mat("#2a1a10", 0.9), 0, 0.02, 0.132)); }
/* flour sacks, woodpile, bread table */
const SACKS = []; [[-4.35, 2.45], [-4.55, 2.22], [-4.2, 2.66]].forEach(([a, b], i) => { const s = new THREE.Group(); const p = Mp(a, b); s.position.copy(p.setY(surf9(p))); const m = mesh(new THREE.SphereGeometry(0.2, 16, 12), mat("#f4ead8", 0.95)); m.scale.set(1, 1.25, 0.8); m.position.y = 0.24; s.add(m);
  s.add(mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.08, 10), mat("#e8dcc4", 0.95), 0, 0.5, 0)); const lab = mesh(new THREE.CircleGeometry(0.07, 16), mat("#5aa8ff", 0.6), 0, 0.26, 0.16); s.add(lab); s.rotation.y = BRY + (i - 1) * 0.4; scene.add(s); SACKS.push(s); });
const WOOD = new THREE.Group(); { const p = Mp(-4.1, 0.55); WOOD.position.copy(p.setY(surf9(p))); WOOD.rotation.y = BRY + 0.4; scene.add(WOOD); for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const l = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 10), mat("#b07840", 0.9), (i - (3 - r) / 2) * 0.13, 0.06 + r * 0.11, 0); l.rotation.x = PI / 2; WOOD.add(l); } }
const LOGS = [0, 1, 2].map(() => { const l = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.42, 10), mat("#b07840", 0.9)); scene.add(l); return l; });
const BTAB = new THREE.Group(); { const p = Mp(-3.95, 3.5); BTAB.position.copy(p.setY(surf9(p))); BTAB.rotation.y = BRY; scene.add(BTAB); BTAB.add(mesh(new RoundedBoxGeometry(1.4, 0.05, 0.45, 2, 0.02), mat("#ffffff", 0.8, 0, { map: stripeT("#ff9ab8", "#ffffff", 8) }), 0, 0.5, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) BTAB.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), wood9D, sx * 0.64, 0.25, sz * 0.18)); }
const TABTOP = (x, z = 0) => { BTAB.updateMatrixWorld(true); return BTAB.localToWorld(V(x, 0.53, z)); };
/* bellows */
const BELL = new THREE.Group(); scene.add(BELL); { const lm = mat("#8a5a30", 0.7); const top = mesh(new THREE.BoxGeometry(0.32, 0.025, 0.18), wood9); top.position.y = 0.08; const bot = mesh(new THREE.BoxGeometry(0.32, 0.025, 0.18), wood9); BELL.add(top, bot); const body = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.26, 12, 1, true), mat("#a06a3a", 0.8, 0, { side: THREE.DoubleSide })); body.rotation.z = PI / 2; body.position.y = 0.04; body.scale.set(1, 1, 0.6); BELL.add(body);
  BELL.add(mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.16, 8), mat("#888", 0.3, 0.8), 0.22, 0.04, 0).rotateZ(PI / 2)); BELL.userData.top = top; BELL.userData.body = body; }
/* Lili's smoke sucker: a box with a fan and a hose */
const SUCK = new THREE.Group(); scene.add(SUCK); { SUCK.add(mesh(new RoundedBoxGeometry(0.4, 0.32, 0.3, 2, 0.04), mat("#3aa85a", 0.5), 0, 0.16, 0)); const fan = new THREE.Group(); for (let i = 0; i < 4; i++) fan.add(mesh(new THREE.BoxGeometry(0.03, 0.12, 0.01), mat("#ffd23a", 0.4), 0, 0.06, 0).rotateZ((i * PI) / 2)); fan.position.set(0, 0.18, 0.16); SUCK.add(fan); SUCK.userData.fan = fan;
  SUCK.add(mesh(new THREE.SphereGeometry(0.03, 8, 6), mat("#e0503a", 0.4), 0.14, 0.34, 0)); }
const HOSE = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 0.1, 0), V(0, 0.2, 0)]), 16, 0.035, 8), mat("#5a5a6a", 0.6)); scene.add(HOSE);
const NOZ = mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.14, 12), mat("#ffd23a", 0.4)); scene.add(NOZ);
/* loaves: the burnt one, the golden one, and the shaped special loaves on a tray */
const loafM = mat("#d8964a", 0.6, 0, { clearcoat: 0.4 }), burntM = mat("#2a2020", 0.9);
const mkLoaf = (m) => { const g = new THREE.Group(); const b = mesh(new THREE.SphereGeometry(0.13, 18, 12), m); b.scale.set(1.3, 0.62, 0.85); b.position.y = 0.07; g.add(b); for (let i = -1; i <= 1; i++) { const c = mesh(new THREE.BoxGeometry(0.012, 0.012, 0.14), mat("#f0c890", 0.7)); c.position.set(i * 0.07, 0.15, 0); c.rotation.y = 0.5; g.add(c); } scene.add(g); return g; };
const BURNT = mkLoaf(burntM), GOLD = mkLoaf(loafM);
const TRAY = new THREE.Group(); scene.add(TRAY); { TRAY.add(mesh(new RoundedBoxGeometry(0.7, 0.025, 0.4, 2, 0.01), mat("#c8ccd8", 0.3, 0.8))); const gl = new THREE.Group(); for (const x of [-0.06, 0.06]) gl.add(mesh(new THREE.TorusGeometry(0.045, 0.018, 8, 16), loafM, x, 0.04, 0).rotateX(PI / 2)); gl.position.x = -0.22; TRAY.add(gl); TRAY.userData.gl = gl;
  const cr = new THREE.Group(); { const b = mesh(new THREE.SphereGeometry(0.06, 12, 8), loafM, 0, 0.04, 0); b.scale.set(1.3, 0.6, 1); cr.add(b); } for (const s of [-1, 1]) cr.add(mesh(new THREE.SphereGeometry(0.03, 8, 6), loafM, s * 0.1, 0.05, 0.04)); TRAY.add(cr); TRAY.userData.cr = cr;
  const hm = new THREE.Group(); hm.add(mesh(new THREE.SphereGeometry(0.075, 16, 10, 0, PI * 2, 0, PI / 2), loafM, 0, 0.02, 0)); hm.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 16), loafM, 0, 0.02, 0)); hm.position.x = 0.22; TRAY.add(hm); TRAY.userData.helmet = hm; }
const BHELM = new THREE.Group(); scene.add(BHELM); BHELM.add(mesh(new THREE.SphereGeometry(0.16, 18, 10, 0, PI * 2, 0, PI / 2), loafM)); BHELM.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 18), loafM));
/* distant lighthouse on a rock in the sea (teaser for EP12) */
const LH = new THREE.Group(); { const p = Mp(18.8, 2.4); LH.position.set(p.x, SEA_Y - 0.2, p.z); scene.add(LH); { const rk = mesh(new THREE.SphereGeometry(2.2, 16, 10), mat("#8a8a90", 0.9), 0, -0.6, 0); rk.scale.set(1, 0.5, 1); LH.add(rk); }
  const tm = mat("#ffffff", 0.6, 0, { map: stripeT("#e03a2a", "#ffffff", 6) }); tm.map.rotation = PI / 2; const tw = mesh(new THREE.CylinderGeometry(0.55, 0.8, 5.0, 20), tm, 0, 2.6, 0); LH.add(tw);
  LH.userData.lampM = mat("#fff4c0", 0.3, 0, { emissive: "#ffe08a", emissiveIntensity: 2.5 }); LH.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.6, 16), LH.userData.lampM, 0, 5.4, 0)); LH.add(mesh(new THREE.ConeGeometry(0.62, 0.5, 16), mat("#2a2a3a", 0.5), 0, 5.95, 0)); }
/* smoke + steam (EP11 upgrade) */
const SM = makeSmoke(THREE, scene, { max: 3500 });
