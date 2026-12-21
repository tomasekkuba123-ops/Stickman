/* @@SETNEW7 */
/* ---------- EP7 NEW: the big wind, Klik's kite, the kite tree and the windmill with a basket lift ---------- */
const WDIRH = [-1.0, -0.2]; const WDIR = HXv.clone().multiplyScalar(WDIRH[0]).addScaledVector(HZv, WDIRH[1]).normalize();
let LOOKC = Hp(-2.0, 2.0);
const WD = makeWind(THREE, scene, WV, { dir: WDIR, center: Hp(-1.5, 0.5), groundH, leafR: 7, streakCenter: () => LOOKC });
K.clearArea(scene, Hp(-3.95, -3.1), 1.3, KEEP); K.clearArea(scene, Hp(-1.75, -2.85), 1.0, KEEP); for (let x = 0.4; x > -3.6; x -= 0.7) K.clearArea(scene, Hp(x, -4.0), 0.9, KEEP);
/* the kite tree: a clone of the island's big round tree, so it matches the others */
const KT = Hp(-3.95, -3.1);
const KTREE = (() => { const src = WV.trees.find((t) => t.userData.kind === "round" && t.children.length < 20 && t.userData.s > 1.1) || WV.trees[WV.trees.length - 1]; const t = src.clone(); t.userData = { s: 1.05, kind: "round" }; t.scale.setScalar(1.05 / (src.userData.s || 1)); t.position.copy(KT).setY(groundH(KT.x, KT.z) - 0.05); t.rotation.set(0, 0.4, 0); t.userData.ry0 = 0.4; scene.add(t); WV.trees.push(t); return t; })();
/* windmill: 3 tower segments (Bob), a head with 4 cloth sails (Lili), an arm with a pulley, a rope and a basket lift (Klik + Pip) */
const W7 = Hp(-1.75, -2.85), TH = 2.6, SEGH = TH / 3;
const WM = new THREE.Group(); WM.position.copy(W7).setY(groundH(W7.x, W7.z) - 0.02); WM.rotation.y = HROT; scene.add(WM);
const wmWood = mat("#c8904a", 0.75), wmDark = mat("#8a5a30", 0.8), wmRed = mat("#e8452e", 0.5, 0, { clearcoat: 0.4 });
const rAt = (y) => 0.3 - 0.16 * (y / TH);
const TSEG = [0, 1, 2].map((s) => { const g = new THREE.Group(); const y0 = s * SEGH, y1 = (s + 1) * SEGH;
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = V(sx * rAt(y0), y0, sz * rAt(y0)), b = V(sx * rAt(y1), y1, sz * rAt(y1)); const d = b.clone().sub(a); const c = mesh(new THREE.CylinderGeometry(0.028, 0.032, d.length() + 0.02, 8), wmWood); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(c); }
  const r = rAt(y1); for (let k = 0; k < 4; k++) { const bar = mesh(new THREE.BoxGeometry(2 * r + 0.06, 0.04, 0.04), wmDark); bar.position.set(0, y1 - 0.03, 0); bar.rotation.y = k * PI / 2; bar.translateZ(r); g.add(bar); }
  const rm = rAt((y0 + y1) / 2); for (const sz of [1, -1]) for (const sx of [1, -1]) { const x = mesh(new THREE.BoxGeometry(0.03, SEGH * 1.12, 0.03), wmDark); x.position.set(0, (y0 + y1) / 2, sz * rm); x.rotation.z = sx * 0.62 * (rm / 0.25); g.add(x); }
  WM.add(g); return g; });
const WTOP = new THREE.Group(); WTOP.position.y = TH; WM.add(WTOP);
WTOP.add(mesh(new RoundedBoxGeometry(0.42, 0.05, 0.42, 2, 0.015), wmDark, 0, 0.0, 0));
const HEAD = new THREE.Group(); HEAD.position.y = 0.16; WTOP.add(HEAD);
HEAD.add(mesh(new RoundedBoxGeometry(0.24, 0.22, 0.36, 3, 0.04), wmRed, 0, 0, 0)); { const rf = mesh(new THREE.ConeGeometry(0.22, 0.16, 4), mat("#ffd23a", 0.5), 0, 0.18, 0); rf.rotation.y = PI / 4; HEAD.add(rf); }
const tail = mesh(new THREE.BoxGeometry(0.02, 0.22, 0.4), wmWood, 0, 0.04, -0.36); HEAD.add(tail); HEAD.add(mesh(new THREE.BoxGeometry(0.03, 0.03, 0.3), wmDark, 0, 0.0, -0.2));
const HUB = new THREE.Group(); HUB.position.set(0, 0, 0.24); HEAD.add(HUB); { const ax = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 12), wmDark); ax.rotation.x = PI / 2; HUB.add(ax); HUB.add(mesh(new THREE.SphereGeometry(0.06, 14, 10), mat("#ffd23a", 0.4, 0.2), 0, 0, 0.06)); }
const ROTOR = new THREE.Group(); ROTOR.position.z = 0.05; HUB.add(ROTOR);
const SAILC = ["#ff5a4a", "#ffc83a", "#4aa8ff", "#6ad05a"];
const SAILS = SAILC.map((c, i) => { const g = new THREE.Group(); g.rotation.z = i * PI / 2; const arm = new THREE.Group(); g.add(arm);
  arm.add(mesh(new THREE.BoxGeometry(0.035, 0.95, 0.03), wmWood, 0, 0.5, 0)); const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.68, 6, 10), mat(c, 0.7, 0, { side: THREE.DoubleSide, sheen: 0.5 })); cl.castShadow = true; cl.position.set(0.15, 0.58, 0.01); cl.rotation.y = 0.18; arm.add(cl);
  for (const y of [0.26, 0.58, 0.9]) arm.add(mesh(new THREE.BoxGeometry(0.3, 0.02, 0.02), wmWood, 0.14, y, 0.0)); ROTOR.add(g); return { g, arm, cl, c }; });
/* lift arm toward the kite tree + pulley + drum */
const ARMDIR = toH(KT).x < -2.85 ? -1 : 1;
const LARM = new THREE.Group(); LARM.position.y = TH - 0.06; WM.add(LARM); LARM.add(mesh(new THREE.BoxGeometry(0.62, 0.05, 0.05), wmDark, -0.31, 0, 0)); { const br = mesh(new THREE.BoxGeometry(0.42, 0.035, 0.035), wmDark, -0.22, -0.16, 0); br.rotation.z = -0.62; LARM.add(br); }
const PUL = mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 20), mat("#7a7a80", 0.4, 0.8), -0.6, -0.04, 0); LARM.add(PUL); LARM.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16), mat("#9a9aa0", 0.4, 0.8), -0.6, -0.04, 0).rotateX(PI / 2));
const PULW = () => { WM.updateMatrixWorld(true); return LARM.localToWorld(V(-0.6, -0.1, 0)); };
/* rope (a thin cylinder re-stretched every frame) */
const ropeM = mat("#e8d8b0", 0.8); const ROPE = mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), ropeM); scene.add(ROPE);
const stretch = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, Math.max(0.001, d.length()), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
/* basket lift */
const LIFT = new THREE.Group(); { const wk = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d"); for (let r = 0; r < 8; r++) for (let q = 0; q < 16; q++) { g.fillStyle = (r + q) % 2 ? "#b07a38" : "#dca060"; g.fillRect(q * 8, r * 8, 8, 8); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; })();
  const bm = mat("#ffffff", 0.85, 0, { map: wk, side: THREE.DoubleSide }); LIFT.add(mesh(new THREE.CylinderGeometry(0.25, 0.21, 0.2, 24, 1, true), bm, 0, 0.1, 0)); LIFT.add(mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 24), bm, 0, 0.01, 0)); LIFT.add(mesh(new THREE.TorusGeometry(0.25, 0.018, 8, 28), mat("#a8703a", 0.6), 0, 0.2, 0).rotateX(PI / 2));
  for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; const top = V(0, 0.62, 0), b = V(Math.cos(a) * 0.24, 0.2, Math.sin(a) * 0.24); const r = mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 5), ropeM); stretch(r, b, top); LIFT.add(r); } LIFT.add(mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), mat("#7a7a80", 0.4, 0.8), 0, 0.63, 0)); }
LIFT.scale.setScalar(1.35); scene.add(LIFT);
/* the soft leaf Pip puts in the basket */
const BLEAF = mesh((() => { const s = new THREE.Shape(); s.moveTo(0, -0.14); s.quadraticCurveTo(0.11, 0, 0, 0.14); s.quadraticCurveTo(-0.11, 0, 0, -0.14); return new THREE.ShapeGeometry(s, 8); })(), mat("#6ad04a", 0.6, 0, { side: THREE.DoubleSide, sheen: 0.5 })); scene.add(BLEAF);
/* sail pile on the grass (they fly up to the rotor) */
const SAILPILE = Hp(-0.75, -3.3);
/* Klik's kite: a diamond with a claw emblem, two spars, a bow tail and a string */
const KITE = new THREE.Group(); { const kt = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 320; const g = c.getContext("2d"); const P = [[128, 4], [252, 120], [128, 316], [4, 120]];
    const quad = (i, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(128, 120); g.lineTo(...P[i]); g.lineTo(...P[(i + 1) % 4]); g.closePath(); g.fill(); }; quad(0, "#ff4a3a"); quad(1, "#ffd23a"); quad(2, "#ff4a3a"); quad(3, "#ffd23a");
    g.strokeStyle = "#ffffff"; g.lineWidth = 7; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.stroke();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(128, 132, 44, 0, 7); g.fill(); g.fillStyle = "#e8332a"; g.font = "900 64px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("K", 128, 136);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const sail = mesh(new THREE.PlaneGeometry(0.5, 0.62), mat("#ffffff", 0.6, 0, { map: kt, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); KITE.add(sail);
  KITE.add(mesh(new THREE.BoxGeometry(0.012, 0.62, 0.012), wmDark, 0, 0, -0.01)); KITE.add(mesh(new THREE.BoxGeometry(0.5, 0.012, 0.012), wmDark, 0, 0.075, -0.01)); }
KITE.scale.setScalar(1.0); scene.add(KITE);
const KTAIL = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.035, 24, 1).translate(0.45, 0, 0), mat("#ffffff", 0.7, 0, { side: THREE.DoubleSide })); KTAIL.castShadow = true; scene.add(KTAIL); WD.cloth(KTAIL, "x0", 0.07, 8, 7); WD.cloths.push(KTAIL);
const KBOWS = [0.25, 0.5, 0.75].map((u, i) => { const b = mesh(new THREE.ConeGeometry(0.035, 0.07, 4), mat(["#4aa8ff", "#6ad05a", "#ff5a9a"][i], 0.5)); b.rotation.z = PI / 2; b.scale.set(1, 1, 0.3); scene.add(b); return { b, u }; });
const KSTR = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 32 }, () => V())), new THREE.LineBasicMaterial({ color: "#ffffff" })); KSTR.frustumCulled = false; scene.add(KSTR);
const KSTUCK = (() => { const p = Hp(-2.58, -2.95); return p.setY(groundH(p.x, p.z) + 2.2); })();
