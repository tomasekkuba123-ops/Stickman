/* @@MOTION */
function surfaceY(p) { return surf9(p); }
const M_ = (a, b) => Mp(a, b);
const GR = (a, b) => { const p = Mp(a, b); p.y = -99; return p; };                       // ground / pier: y from the terrain at run time
const PD = (p) => p.clone().setY(p.y < -50 ? DECK : p.y);
const THS = TH0 + ST_TURN, OUTP = (ang) => V(LHC.x + Math.cos(ang) * 30, GAL_Y, LHC.z + Math.sin(ang) * 30);
const LHLOOK = LHC.clone().setY(GAL_Y + 0.4), SEAD = Mp(40, 2), LANDD = Mp(-10, 0);
const FM = toM(Hp(-2.0, 3.0)), MM = (da, db) => GR(FM.a + da, FM.b + db), FFC = Hp(-2.0, 3.0);
/* pier spots facing the lighthouse */
const SPA = { pip: 13.2, nana: 13.72, klik: 14.24, bob: 14.76, lili: 15.28, blu: 15.8 }; const SP = {}, SPF = {}; for (const w in SPA) { SP[w] = GR(SPA[w], 0.38); SPF[w] = GR(SPA[w] + 0.3, -2.6); }
const DIAG = () => Mp(0.08, -1).sub(Mp(0, 0)).setY(0).normalize();
/* meadow spots (Pip in front, the others behind him, all facing the fireflies) */
const MS_ = { pip: MM(-0.2, 0.0), lili: MM(-1.4, -0.6), bob: MM(-1.5, 0.15), klik: MM(-1.2, 0.8), nana: MM(-1.9, -0.25), blu: MM(-1.85, 0.6) };
const MFACE = MM(1.5, 0.1);
/* gallery spots (seaward side, facing out) */
const GOFF = { blu: -1.5, pip: -0.9, lili: -0.3, nana: 0.3, bob: 0.9, klik: 1.5 };
const ORDER = ["klik", "bob", "lili", "nana", "pip", "blu"];
/* timeline anchors */
const LANT_UP = 15.9, LANT_TOP = 21.4, LOUT = 24.2, BACK = 28.6, MIRON = 36.8, KBLIND = 39.6, BBUM = 42.4, CLOUD = 48.2, MEAD = 67.6, CALL = 74.6, JARIN = 78.4, TOWERC = 82.2, CLIMB0 = 83.0, CRANKT = 90.4, FLY = 97.4, LIT = 98.6, BOAT0 = 101.0, DOCK = 121.0, DANCE = 128.0, PLONK2 = 139.2;
const T2 = (t, p, f) => [t, p, f];
const stairKeys = (t0, t1, f0 = 0, f1 = 1, n = 24) => { const k = []; for (let i = 0; i <= n; i++) { const f = f0 + (f1 - f0) * (i / n); k.push(T2(t0 + (t1 - t0) * (i / n), stairPt(f), null)); } return k; };
const galKeys = (t0, a0, a1, n = 6) => { const k = []; for (let i = 0; i <= n; i++) k.push(T2(t0 + 0.12 * i, galAt(a0 + (a1 - a0) * (i / n)), null)); return k; };
/* group climb: each friend i walks the bridge, then the stair, then around the gallery to its spot */
const climbK = (who) => { const i = ORDER.indexOf(who), t0 = CLIMB0 + 0.7 * i, a = THS + GOFF[who]; return [T2(TOWERC, PD(bridgeAt(0.95 - 0.16 * i)), LHLOOK), T2(t0 - 0.4, PD(bridgeAt(0.95 - 0.16 * i)), LHLOOK), T2(t0, stairPt(0), null), ...stairKeys(t0 + 0.05, t0 + 5.0), ...galKeys(t0 + 5.1, THS, a), T2(t0 + 6.0, galAt(a), OUTP(a))]; };
const endG = (who) => { const a = THS + GOFF[who]; return [T2(163, galAt(a), OUTP(a))]; };
const meadK = (who, i) => [T2(MEAD - 0.05, MM(-3.6 - 0.3 * i, -0.4 + 0.3 * (i % 3)), MFACE), T2(MEAD + 2.6 + 0.2 * i, MS_[who], MFACE)];
const bobKeys = keyTrack([T2(0, SP.bob, SPF.bob), T2(12.4, SP.bob, SPF.bob), T2(13.4, GR(15.45, -0.25), LHLOOK), T2(13.8, GR(15.45, -0.25), LHLOOK), T2(14.4, PD(bridgeAt(0)), null), T2(15.3, PD(bridgeAt(1)), null), T2(LANT_UP, stairPt(0), null), ...stairKeys(LANT_UP + 0.05, LANT_TOP), T2(LANT_TOP + 0.4, galAt(THS - 0.25), OUTP(THS - 0.25)), T2(BACK - 0.05, galAt(THS - 0.25), OUTP(THS - 0.25)),
  T2(BACK, SP.bob, SPF.bob), T2(41.6, SP.bob, SPF.bob), T2(42.0, SP.bob, LANDD), T2(45.2, SP.bob, LANDD), T2(45.8, SP.bob, SPF.bob), T2(MEAD - 0.1, SP.bob, SPF.bob), ...meadK("bob", 0), T2(TOWERC - 0.05, MS_.bob, MFACE), ...climbK("bob"), ...endG("bob")]);
const liliKeys = keyTrack([T2(0, SP.lili, SPF.lili), T2(28.6, SP.lili, SPF.lili), T2(28.65, GR(12.2, -0.2), null), T2(29.0, GR(12.2, -0.2), null), T2(30.6, SP.lili, SPF.lili), T2(MEAD - 0.1, SP.lili, SPF.lili), ...meadK("lili", 1), T2(TOWERC - 0.05, MS_.lili, MFACE), ...climbK("lili"), ...endG("lili")]);
const nanaKeys = keyTrack([T2(0, SP.nana, SPF.nana), T2(MEAD - 0.1, SP.nana, SPF.nana), ...meadK("nana", 2), T2(TOWERC - 0.05, MS_.nana, MFACE), ...climbK("nana"), ...endG("nana")]);
const pipKeys = keyTrack([T2(0, SP.pip, SPF.pip), T2(MEAD - 0.1, SP.pip, SPF.pip), T2(MEAD - 0.05, MM(-3.2, 0.1), MFACE), T2(MEAD + 2.4, MM(-1.0, 0.05), MFACE), T2(72.2, MM(-1.0, 0.05), MFACE), T2(73.8, MS_.pip, MFACE), T2(TOWERC - 0.05, MS_.pip, MFACE), ...climbK("pip"), ...endG("pip")]);
const bluKeys = keyTrack([T2(0, SP.blu, SPF.blu), T2(32.6, SP.blu, SPF.blu), T2(33.4, SP.blu, GR(16.3, 0.0)), T2(39.0, SP.blu, GR(16.3, 0.0)), T2(39.6, SP.blu, SPF.blu), T2(MEAD - 0.1, SP.blu, SPF.blu), ...meadK("blu", 4), T2(TOWERC - 0.05, MS_.blu, MFACE), ...climbK("blu"), ...endG("blu")]);
const klikCrankA = THS + GOFF.klik;
const klikKeys = keyTrack([T2(0, SP.klik, SPF.klik), T2(MEAD - 0.1, SP.klik, SPF.klik), ...meadK("klik", 5), T2(TOWERC - 0.05, MS_.klik, MFACE), ...climbK("klik").slice(0, -1), T2(CLIMB0 + 6.0, galAt(klikCrankA, 0.8), OUTP(klikCrankA)), T2(94.4, galAt(klikCrankA, 0.8), OUTP(klikCrankA)),
  T2(95.4, galAt(klikCrankA, 0.92), OUTP(klikCrankA)), ...endG("klik")]);
const posFn = { bob: bobKeys, lili: liliKeys, klik: klikKeys, pip: pipKeys, nana: nanaKeys, blu: bluKeys };
const HZ = 20, NS = DUR * HZ + 2;
@@BUILDTABLES
const TB = buildTables(bobKeys, 0.42), TL = buildTables(liliKeys, 0.55), TK = buildTables(klikKeys, 0.32), TP = buildTables(pipKeys, 0.26), TN = buildTables(nanaKeys, 0.42), TU = buildTables(bluKeys, 0.32);
const tabs = { bob: TB, lili: TL, klik: TK, pip: TP, nana: TN, blu: TU };
const JUMPS = { bob: [[45.4, 0.4, 0.22], [LIT + 0.6, 0.45, 0.15], [149.0, 0.4, 0.12]], lili: [[80.0, 0.45, 0.22], [LIT + 0.7, 0.45, 0.15], [133.4, 0.4, 0.12]], klik: [[103.6, 0.4, 0.2], [121.6, 0.45, 0.25], [143.6, 0.4, 0.15]],
  pip: [[97.2, 0.45, 0.2], [114.6, 0.4, 0.1]], nana: [[LIT + 0.8, 0.45, 0.15]], blu: [[0.3, 0.4, 0.2], [LIT + 0.6, 0.45, 0.2], [125.0, 0.45, 0.22], [146.6, 0.45, 0.22]] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const tiptoe = (t) => t > MEAD && t < CALL + 0.5;
const poseOf = (who) => (t) => { const r = posFn[who](t); const y = r.p.y < -50 ? surfaceY(r.p) : r.p.y; return { x: r.p.x, y: y + jumpY(who, t), z: r.p.z, ry: tabs[who].ry(t) }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik"), pipPose = poseOf("pip"), nanaPose = poseOf("nana"), bluPose = poseOf("blu");

/* @@PROPS */
who2c.pip = pip; who2c.nana = nana; who2c.blu = blu;
const hand = (rig, side) => { const a = (side > 0 ? rig.P.armL || rig.P.clawL : rig.P.armR || rig.P.clawR); const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const hands = (rig) => hand(rig, 1).add(hand(rig, -1)).multiplyScalar(0.5);
const arc = (a, b, k, h) => { const p = lerpV(a, b, k); p.y += Math.sin(k * PI) * h; return p; };
const windK = (t) => 0.25 + 0.08 * Math.sin(t * 0.3) + (t > 21.6 && t < 27 ? 0.5 : 0);
const duskK = (t) => 0, nightK = (t) => 1;
const MPOS = GR(16.25, 0.6);
const lensK = (t) => ss(seg(t, LIT, LIT + 0.5));
const lensA = (t) => t < CRANKT ? 0 : t < LIT ? (t - CRANKT) * 0.25 : (LIT - CRANKT) * 0.25 + (t - LIT) * 0.55;
const MOONDIR = V(0.5, 0.42, -0.75).normalize();
/* where the mirror's moon-beam points */
function mirrorTarget(t) { const top = LHLOOK.clone(); const kh = headPos(klik), bb = RB.P.hips.getWorldPosition(V()).add(V(0, -0.02, 0));
  if (t < 37.8) return lerpV(MPOS.clone().setY(surf9(MPOS) + 2.0).add(V(MD.x * 3, 0, MD.z * 3)), top.clone().add(V(0, -1.4, 0)), ss(seg(t, MIRON, 37.8)));
  if (t < 38.6) return top.clone().add(V(0, -1.4 + 0.6 * Math.sin((t - 37.8) * 4), 0));
  if (t < KBLIND) return lerpV(top.clone().add(V(0, -1.2, 0)), kh, ss(seg(t, 38.6, KBLIND)));
  if (t < 41.8) return kh.add(V(0.03 * Math.sin(t * 9), 0, 0));
  if (t < BBUM) return lerpV(kh, bb, ss(seg(t, 41.8, BBUM)));
  return bb; }
function setProps(t) {
  bob.updateMatrixWorld(true); lili.updateMatrixWorld(true); klik.updateMatrixWorld(true); pip.updateMatrixWorld(true); nana.updateMatrixWorld(true); blu.updateMatrixWorld(true);
  ROWS.forEach((g) => { g.userData.m.scale.set(1, 1, 1); g.position.y = groundH(g.position.x, g.position.z) - 0.005; });
  SPROUTS.forEach((s) => { s.visible = true; s.userData.small.visible = false; s.userData.big.visible = true; s.scale.setScalar(1); });
  { SUN.visible = true; SUN.userData.st.scale.y = 1.25; SUN.userData.st.position.y = 0.625; SUN.userData.head.position.y = 1.25; SUN.userData.head.scale.setScalar(1); SUN.userData.head.rotation.set(-0.25, 0, 0); SUN.userData.petals.forEach((pv) => pv.scale.setScalar(1)); SUN.userData.bud.visible = false; SUN.userData.face.visible = true; SUN.userData.face.scale.setScalar(1); }
  POSTS.forEach((g) => { g.visible = true; g.scale.set(1, 1, 1); g.rotation.z = 0; });
  LANT.forEach((L, i) => { L.G.visible = true; L.G.scale.setScalar(1); L.G.position.copy(i < 5 ? hookPos(i) : logHook()); NK.setLantern(L, 0.9, t); });
  TSEG.forEach((g) => { g.visible = true; g.scale.set(1, 1, 1); }); WTOP.visible = LARM.visible = true; WTOP.scale.setScalar(1); LARM.scale.setScalar(1); HEAD.rotation.y = 2.75; ROTOR.rotation.z = -t * 1.6;
  SAILS.forEach((s) => { s.g.visible = true; s.arm.position.set(0, 0, 0); s.arm.rotation.set(0, 0, 0); s.arm.scale.setScalar(1); });
  { ROPE.visible = LIFT.visible = true; const p = PULW(); LIFT.position.set(p.x, groundH(p.x, p.z) + 0.01, p.z); stretch(ROPE, p, LIFT.position.clone().add(V(0, 0.85, 0))); BLEAF.visible = false; KITE.visible = KTAIL.visible = KSTR.visible = false; KBOWS.forEach((b) => (b.b.visible = false)); }
  { MPLUG.visible = false; HOLE.visible = false; DIRTPILE.visible = true; [FRAME, DOORPIV, WIN8, LAMP8, SIGN8, MAT8, CHIM8, BED8, ...POTS8, ...LETT].forEach((o) => { o.visible = true; o.scale.setScalar(1); }); DOORPIV.rotation.y = 0; BOX8.visible = TANGLE.visible = PEBBLE.visible = false; }
  { const d = Mp(16.6, -1.75); SB.position.set(d.x, SEA_Y + 0.05 + 0.05 * Math.sin(t * 1.3), d.z); SB.rotation.set(0, Math.atan2(MD.z, -MD.x), 0); SB.rotateX(0.03 * Math.sin(t * 1.1)); SB.updateMatrixWorld(true); }
  { const c = M_(-5.0, -1.4); CART.position.copy(c.setY(surf9(c))); CART.rotation.set(0, MROT + 2.2, 0); CARTB.rotation.z = 0; CWHEEL.forEach((w, i) => { if (w.parent !== CART) CART.add(w); w.position.set(i ? 0.33 : -0.33, 0.15, 0.02); w.rotation.set(0, 0, 0); }); }
  BASK.forEach((b, i) => { b.position.copy(onStall("pip", -0.35 + i * 0.3, -0.05 + 0.12 * (i % 2))); b.rotation.y = MROT; });
  LOAF.position.set(0, -50, 0); ROLL.position.set(0, -50, 0); RSHELL.position.copy(onStall("klik", 0.45, 0.1, 0.55)); BSHELL.position.copy(onStall("klik", -0.3, 0.05, 0.55)); BSHELL.visible = true;
  TOYS.forEach((w, i) => { w.userData.hub.rotation.z = -t * (3 + i); });
  { const p = POLE.localToWorld(V(0, POLE_H + 0.2, 0)); STAR.position.copy(p); STAR.lookAt(camera.position.x, p.y, camera.position.z); STAR.scale.setScalar(1.2); STAR.userData.m.emissiveIntensity = 0.9; STAR.userData.glow.material.opacity = 0.5; STAR.userData.glow.scale.setScalar(1.6); }
  POLE.userData.rib.forEach((p, i) => { p.rotation.z = 0.3 * (0.6 + 0.4 * Math.sin(t * 3.1 + i)); p.rotation.x = 0.1 * Math.sin(t * 2.3 + i * 1.7); });
  STRINGS.visible = true; BULBS.forEach((b, i) => { b.material.emissiveIntensity = 1.6 + 0.5 * Math.sin(t * 3 + i); });
  CRATES.forEach((c, i) => { c.position.copy(CRPILE[i].clone().setY(surf9(CRPILE[i]))); c.rotation.set(0, MROT + i * 0.3, 0); });
  LAUNCH.position.copy(onStall("lili", -0.3, 0.0, 0.53)); LAUNCH.scale.setScalar(0.6); CAKE.visible = false; RACK.visible = false;
  /* EP11 bakery stays (oven warm, chimney smoke off at night, sign OPEN) */
  { RINGS.forEach((r, i) => { r.visible = true; r.position.copy(CHTOP(i + 1).add(V(0, -0.075, 0))); r.rotation.y = BRY; r.scale.setScalar(1); }); CHPIPE.position.copy(CHTOP(0)).add(V(0, -0.125, 0)); VANE.visible = true; VANE.position.copy(CHTOP(8)).add(V(0, 0.02, 0)); VANE.scale.setScalar(0.6);
    NEST.position.copy(BHOUSE.userData.box.localToWorld(V(0, -0.12, 0.2))); BHOUSE.visible = true; BHOUSE.userData.box.scale.setScalar(1); OPENS.rotation.y = 0; [BURNT, TRAY, BHELM, SUCK, HOSE, NOZ, BELL, ...LOGS].forEach((o) => (o.visible = false)); OVEN.userData.glowM.emissiveIntensity = 0.4; }
  /* the lighthouse lamp: dark until the fireflies fly in */
  { const k = lensK(t); LENS.rotation.y = lensA(t); lensM.emissiveIntensity = 0.05 + 2.4 * k; const kc = clamp((camera.position.distanceTo(LHC.clone().setY(GAL_Y + 0.5)) - 2.5) / 6); BEAMS.forEach((b) => b.set(k * (0.12 + 0.6 * kc))); LHGLOW.material.opacity = 0.85 * k * (0.25 + 0.75 * kc) * (0.9 + 0.1 * Math.sin(t * 5)); CRANK.userData.w.rotation.x = t > CRANKT && t < 94.4 ? -(t - CRANKT) * 4 : -(94.4 - CRANKT) * 4 * (t > 94.4 ? 1 : 0); }
  /* Bob's lantern: on the pier -> Bob's hand up the stairs -> blown out on the gallery -> back on the pier */
  { let p = GR(15.5, -0.45); p.y = surf9(p) + 0.13; let on = 1; if (t > 13.8 && t < BACK) p = hand(RB, 1).add(V(0, -0.1, 0)); if (t > 21.8 && t < BACK) { p.x += 0.06 * Math.sin(t * 13); p.z += 0.06 * Math.cos(t * 11); } if (t > LOUT) on = t < LOUT + 0.4 ? (Math.sin(t * 70) > 0 ? 0.6 : 0.05) : 0; if (t > BACK) { p = GR(14.65, 0.72); p.y = surf9(p) + 0.13; on = 0; }
    LANTERN.position.copy(p); LANTERN.rotation.z = t > 21.8 && t < BACK ? 0.25 * Math.sin(t * 7) : 0; LANTERN.userData.m.emissiveIntensity = 0.1 + 1.5 * on; LANTERN.userData.gl.material.opacity = 0.8 * on; LANTL.position.copy(p); LANTL.intensity = 1.6 * on; }
  /* the moon mirror + its beam */
  { const p = MPOS.clone(); p.y = surf9(p); let vis = true; if (t < 29.0) vis = false; else if (t < 31.0) p.copy(hands(RL).add(V(0, -0.75, 0))); MIRROR.visible = vis; MIRROR.position.copy(p); MIRROR.rotation.y = 0; MIRROR.updateMatrixWorld(true);
    const face = MIRROR.userData.piv.getWorldPosition(V()); const tg = mirrorTarget(t); const toT = tg.clone().sub(face).normalize(); const nrm = toT.clone().add(MOONDIR).normalize(); MIRROR.userData.piv.lookAt(face.clone().add(t < 33.6 ? V(-MD.x, 0.3, -MD.z) : nrm));
    const k = t > MIRON && t < CLOUD + 0.8 ? ss(seg(t, MIRON, MIRON + 0.4)) * (1 - ss(seg(t, CLOUD, CLOUD + 0.8))) : 0; MBEAM.set(k * 0.9); const d = tg.distanceTo(face); MBEAM.mesh.position.copy(face); MBEAM.mesh.quaternion.setFromUnitVectors(V(1, 0, 0), toT); MBEAM.mesh.scale.set(d / 12, 1, 1);
    MSPOT.position.copy(tg).addScaledVector(toT, -0.05); MSPOT.material.opacity = k * 0.9 * (t > 38.6 ? 1 : 0.4); MIRROR.userData.face.material.emissiveIntensity = 0.6 * k; }
  /* firefly jar: Pip carries it from the meadow up the tower; the lid pops at FLY */
  { JAR.visible = t > CALL - 1 && t < 160; let p = MM(-0.6, -0.35); p.y = surf9(p) + 0.1; if (t > JARIN - 0.6) p = hands(RP).add(V(0, 0.06, 0)); JAR.position.copy(p); JAR.rotation.set(0, 0, 0); const open = t > FLY - 0.2; JAR.userData.lid.position.set(open ? 0.12 : 0, open ? 0.14 : 0.12, 0); JAR.userData.lid.rotation.z = open ? 1.2 : 0;
    JAR.userData.gl.material.opacity = t > JARIN && t < FLY + 0.6 ? 0.85 * (1 - seg(t, FLY, FLY + 0.6)) * (0.8 + 0.2 * Math.sin(t * 6)) : 0; }
  /* Klik's bread roll: in his claw (shrinking as he munches), glowing when fireflies land on it */
  { KROLL.position.copy(hand(RK, 1).add(V(0, 0.05, 0))); KROLL.scale.setScalar(1 - 0.35 * seg(t, 0, 150)); const g = t > 143.4 && t < 147.4 ? ss(seg(t, 143.4, 144.0)) * (1 - ss(seg(t, 146.8, 147.4))) : 0; KROLL.userData.m.emissive = KROLL.userData.m.emissive || new THREE.Color(); KROLL.userData.m.emissive.set("#ffe070"); KROLL.userData.m.emissiveIntensity = g * 1.2; }
  /* the snack boat comes home through the beam */
  { const A = Mp(46, -14), B = Mp(24, -3), Cd = Mp(15.6, 1.75); const u = ss(seg(t, BOAT0, DOCK)); const q = new THREE.QuadraticBezierCurve3(A, B, Cd); const p = q.getPoint(u), p2 = q.getPoint(Math.min(1, u + 0.01));
    FB.visible = t > BOAT0 - 1; FB.position.set(p.x, SEA_Y + 0.05 + 0.05 * Math.sin(t * 1.4 + 1), p.z); FB.rotation.set(0, Math.atan2(p2.x - p.x, p2.z - p.z) - PI / 2, 0); if (u >= 0.999) FB.rotation.y = Math.atan2(MD.z, -MD.x) + PI; FB.rotateX(0.04 * Math.sin(t * 1.2)); FB.updateMatrixWorld(true);
    const lp = FB.localToWorld(V(0.6, 1.0, 0)); FBLAMP.position.copy(lp); FBLAMP.visible = FB.visible; FBL.position.copy(lp); FBL.intensity = FB.visible ? 1.2 : 0; }
}
/* the swarm: wander in the meadow -> circle Pip -> jar -> lamp; 60 of them later dance around the tower */
const LAMPC = LHC.clone().setY(GAL_Y + 0.5);
const wanderP = (i, t) => { const h = (q) => hash(i * q + 3.7); const a = h(1.7) * PI * 2 + t * (0.08 + 0.1 * h(2.3)) * (h(9.1) > 0.5 ? 1 : -1), rr = 2.6 * Math.sqrt(h(3.9)); const x = FFC.x + Math.cos(a) * rr + 0.25 * Math.sin(t * 0.7 + i), z = FFC.z + Math.sin(a) * rr + 0.25 * Math.cos(t * 0.6 + i * 1.3);
  return V(x, groundH(x, z) + 0.3 + 1.2 * h(5.3) + 0.15 * Math.sin(t * (0.9 + h(6.1)) + i), z); };
const orbitP = (c, i, t, r = 0.35, h = 0.2) => { const a = hash(i * 2.1) * PI * 2 + t * (1.2 + hash(i * 4.4)); return c.clone().add(V(Math.cos(a) * r, h * Math.sin(t * 2 + i) + (hash(i * 5.5) - 0.5) * 0.25, Math.sin(a) * r)); };
const inJar = (i, t) => JAR.position.clone().add(V((hash(i * 3.3) - 0.5) * 0.1, (hash(i * 7.1) - 0.5) * 0.14, (hash(i * 9.7) - 0.5) * 0.1));
const inLamp = (i, t) => orbitP(LAMPC, i, t * 0.6, 0.12 + 0.2 * hash(i * 1.9), 0.18);
const seaOut = V(Math.cos(THS), 0, Math.sin(THS));
const shapeP = (kind, i, t, j) => { const s = hash(j * 1.7 + 0.3) * PI * 2; const c = LHC.clone().addScaledVector(seaOut, 2.6).setY(GAL_Y + 1.1); const side = V(-seaOut.z, 0, seaOut.x);
  if (kind === "heart") { const x = 16 * Math.pow(Math.sin(s), 3), y = 13 * Math.cos(s) - 5 * Math.cos(2 * s) - 2 * Math.cos(3 * s) - Math.cos(4 * s); return c.clone().addScaledVector(side, x * 0.045).add(V(0, y * 0.045, 0)); }
  if (kind === "helmet") { const u = hash(j * 2.9); if (u < 0.65) { const a = u / 0.65 * PI; return c.clone().addScaledVector(side, Math.cos(a) * 0.7).add(V(0, Math.sin(a) * 0.55, 0)); } const v = (u - 0.65) / 0.35; return c.clone().addScaledVector(side, (v - 0.5) * 1.8).add(V(0, -0.05, 0)); }
  if (kind === "swirl") { const a = s + t * 0.9, r = 2.0 + 0.3 * Math.sin(t + j); return LHC.clone().add(V(Math.cos(a) * r, TW_H + 0.4 + 0.5 * Math.sin(a * 2 + j) + DECK - LHC.y, Math.sin(a) * r)).setY(GAL_Y + 0.3 + 0.5 * Math.sin(a * 2 + j)); }
  if (kind === "bob") return orbitP(headPos(bob).add(V(0, 0.15, 0)), j, t * 1.6, 0.28, 0.12);
  if (kind === "roll") return KROLL.position.clone().add(V((hash(j * 3.1) - 0.5) * 0.14, 0.03 + 0.05 * hash(j * 5.1), (hash(j * 7.3) - 0.5) * 0.14));
  if (kind === "away") { const u = seg(t, 149.6 + 0.02 * j, 154.6 + 0.02 * j); const a = shapeP("swirl", i, 149.6, j); return lerpV(a, LHC.clone().add(V(-MD.x * 20, 3, -MD.z * 20)), ss(u)).add(V(0, Math.sin(u * PI) * 1.5, 0)); }
  return c; };
const DPH = [[DANCE, "swirl"], [133.2, "heart"], [136.4, "helmet"], [137.6, "bob"], [139.8, "swirl"], [143.4, "roll"], [146.6, "swirl"], [149.6, "away"]];
function swarmAt(i, t) { const fl = Math.pow(0.5 + 0.5 * Math.sin(t * (1.5 + 2 * hash(i * 7.7)) + hash(i * 8.3) * 20), 2.5);
  const tc = CALL + 0.03 * i, tj = JARIN + 0.008 * i, tf = FLY + 0.006 * i;
  if (t < tc) return { p: wanderP(i, t), on: t > 60 ? fl : 0 };
  if (t < tc + 1.4) return { p: lerpV(wanderP(i, t), orbitP(headPos(pip), i, t), ss(seg(t, tc, tc + 1.4))), on: 0.5 + 0.5 * fl };
  if (t < tj) return { p: orbitP(headPos(pip), i, t), on: 0.6 + 0.4 * fl };
  if (t < tj + 0.6) return { p: lerpV(orbitP(headPos(pip), i, t), inJar(i, t), ss(seg(t, tj, tj + 0.6))), on: 0.8 };
  if (t < tf) return { p: inJar(i, t), on: 0.35 * fl };
  if (t < tf + 0.9) return { p: arc(inJar(i, t), inLamp(i, t), ss(seg(t, tf, tf + 0.9)), 0.4), on: 1 };
  const j = i - 80; if (j < 0 || t < DANCE + 0.02 * j) return { p: inLamp(i, t), on: 0.4 * fl };
  let k = 0; while (k < DPH.length - 1 && DPH[k + 1][0] <= t) k++; const cur = shapeP(DPH[k][1], i, t, j); if (k === 0) return { p: lerpV(inLamp(i, t), cur, ss(seg(t, DANCE + 0.02 * j, DANCE + 1.2 + 0.02 * j))), on: 0.7 + 0.3 * fl };
  const prev = shapeP(DPH[k - 1][1], i, t, j); return { p: lerpV(prev, cur, ss(seg(t, DPH[k][0] + 0.01 * j, DPH[k][0] + 0.8 + 0.01 * j))), on: (DPH[k][1] === "away" ? 1 - seg(t, 152, 155) : 1) * (0.7 + 0.3 * fl) }; }

/* @@ANIM */
const XP = (rig, f, name, k = 1) => { const m = f.mouthOpen || 0, o = rig.expr(name, k, f); if (m > 0.02) o.mouthOpen = clamp(m + (o.mouthOpen - m) * 0.25); return o; };
function place(c, p) { c.position.set(p.x, p.y, p.z); c.rotation.set(0, p.ry || 0, 0); }
const camPos = () => camera.position.clone();
function baseFace(who, t) { const tk = talkF(who, t); const sp = speaking(t); const target = sp && sp !== who ? headPos(who2c[sp]) : camPos(); return { tk, target }; }
const finishFace = (c, R, f, tg, t, seed) => { const lk = gaze(c, R, tg, 1); f.look = f.look || lk; const sc = saccade(t, seed, 0.1); f.look = [f.look[0] + sc[0], f.look[1] + sc[1]]; R.face(f); };
const lookSpk = (who, t, dflt) => { const s = speaking(t); return s && s !== who ? headPos(who2c[s]) : dflt; };
const clawSetR = (rig, side, upZ, foZ, x = 0) => { const a = side > 0 ? rig.P.clawL : rig.P.clawR; const u = a.userData; a.rotation.set(x, 0, 0); u.up.rotation.z = u.s * upZ; u.fo.rotation.z = u.s * foZ; };
const clawUpR = (rig, side, k, x = 0) => clawSetR(rig, side, lerp(-0.85, 0.15, k), lerp(0.95, 0.25, k), x);
const hold2 = (rig) => { armSet(rig, 1, 1.3, -1.1, 0.4); armSet(rig, -1, 1.3, -1.1, 0.4); };
const reachUp = (rig, t, wob = 0) => { armSet(rig, 1, 2.9 + wob * Math.sin(t * 9), 0.1, 1.2); armSet(rig, -1, 2.9 - wob * Math.sin(t * 9), 0.1, 1.2); };
const sadSlump = (rig, k) => { rig.P.body.rotation.x += 0.18 * k; };
const munch = (f, t, k = 1) => { f.mouthOpen = Math.max(f.mouthOpen || 0, k * 0.35 * Math.max(0, Math.sin(t * 13))); };
const shush = (rig) => armSet(rig, 1, 1.7, -1.2, 1.6);
const PLONKS = [26.0, PLONK2];
let HAT0 = null;
function plonk(t) { if (!HAT0) HAT0 = { y: RB.P.hat.position.y, rx: RB.P.hat.rotation.x, z: RB.P.hat.position.z };
  let k = 0; for (const t0 of PLONKS) if (t > t0 && t < t0 + 2.4) k = Math.max(k, ss(seg(t, t0, t0 + 0.12)) * (1 - ss(seg(t, t0 + 1.8, t0 + 2.2))) + (t < t0 + 0.3 ? 0.15 * Math.sin(seg(t, t0 + 0.12, t0 + 0.3) * PI) : 0));
  RB.P.hat.position.y = HAT0.y - 0.075 * k; RB.P.hat.position.z = HAT0.z + 0.03 * k; RB.P.hat.rotation.x = HAT0.rx + 0.55 * k; { let sp = 0; for (const t0 of PLONKS) if (t > t0 && t < t0 + 1.3) sp = 4 * PI * (1 - Math.pow(1 - (t - t0) / 1.3, 3)); RB.P.hat.userData.spin = sp; } return k; }
function common(who, c, R, tabsW, poseFn, t) { const p = poseFn(t); place(c, p); const sp = tabsW.spd(t); const tt = tiptoe(t) && sp > 0.1;
  R.pose({ t, walk: clamp(sp / (tt ? 1.6 : 0.9)), run: tt ? 0 : clamp((sp - 1.6) / 1.5), phase: tabsW.ph(t), jump: jumpK(who, t) }); if (tt) R.P.body.rotation.x += 0.15; const { tk, target } = baseFace(who, t); return { tk, tg: target }; }
const onGal = (t) => t > CLIMB0 + 6.5;
const lampOn = (t) => t > LIT;
const LAMPCP = () => LAMPC.clone();
const FIRE = (t) => DPH.reduce((a, d) => (t >= d[0] ? d : a), DPH[0]);
const dancePt = (t) => LHC.clone().addScaledVector(seaOut, 2.6).setY(GAL_Y + 1.1);
const BOATP = () => FB.position.clone().add(V(0, 0.6, 0));
function animBob(t) { let { tk, tg } = common("bob", bob, RB, TB, bobPose, t); let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t);
  if (t < 12.4) { tg = lookSpk("bob", t, LHLOOK); f = XP(RB, f, t < 3 ? "surprise" : "curious", 1); }
  if (inW(t, 12.4, BACK)) { tg = t < 13.4 ? camPos() : t < LANT_TOP ? LHLOOK : t < LOUT ? LANTERN.position.clone() : camPos(); f = XP(RB, f, t < 13.4 ? "determined" : t < LANT_TOP ? "determined" : t < LOUT ? "nervous" : t < 26 ? "surprise" : "embarrassed", 1); if (t < 13.4) armSet(RB, 1, 2.6, 0.2, 0.8);
    if (t > 13.8) armSet(RB, 1, 1.2 + (t > 21.8 && t < LOUT ? 0.6 + 0.3 * Math.sin(t * 9) : 0), -0.5, 0.3); if (t > 21.8 && t < 24.6) bob.rotation.z = 0.08 * Math.sin(t * 6); if (inW(t, LANT_UP, LANT_TOP)) bob.rotation.x = 0.1; }
  if (inW(t, BACK, MEAD)) { tg = lookSpk("bob", t, t > MIRON && t < 41.6 ? MSPOT.position.clone() : t > 45.4 && t < 48 ? camPos() : t > 53.4 ? headPos(pip) : headPos(lili)); f = XP(RB, f, t < MIRON ? "curious" : t < BBUM ? "surprise" : t < 45.4 ? "confused" : t < 48 ? "embarrassed" : t < 53.4 ? "sad" : "hopeful", 1);
    if (inW(t, 42.0, 45.2)) { RB.P.body.rotation.x += 0.75; armSet(RB, 1, 0.5, -1.4, 0.3); armSet(RB, -1, 0.5, -1.4, 0.3); } if (inW(t, 45.4, 47.6)) { armSet(RB, 1, 1.0, -0.4, 1.6); armSet(RB, -1, 1.0, -0.4, 1.6); } if (inW(t, 49.4, 53)) sadSlump(RB, 0.6); }
  if (inW(t, MEAD, TOWERC)) { tg = t < CALL ? MFACE.clone().setY(surf9(MFACE) + 0.8) : t < JARIN + 0.4 ? headPos(pip) : camPos(); f = XP(RB, f, t < CALL ? "curious" : t < JARIN ? "awe" : "joy", 1); if (inW(t, 68.0, 72)) shush(RB); }
  if (inW(t, TOWERC, LIT)) { tg = lookSpk("bob", t, onGal(t) ? (t > FLY ? LAMPCP() : t > CRANKT ? CRANK.getWorldPosition(V()) : camPos()) : LHLOOK); f = XP(RB, f, t < TOWERC + 1 ? "determined" : t < FLY ? "hopeful" : "awe", 1); if (t < TOWERC + 1.4) armSet(RB, 1, 2.6, 0.1, 0.6); }
  if (inW(t, LIT, DANCE)) { tg = lookSpk("bob", t, t < BOAT0 ? LAMPCP() : t < DOCK ? BOATP() : camPos()); f = XP(RB, f, t < 118 ? "joy" : "proud", 1); if (inW(t, 118.4, 121)) armSet(RB, 1, 2.6, 0.1, 0.6); }
  if (t > DANCE) { tg = lookSpk("bob", t, t < 137.4 ? dancePt(t) : t < 139.8 ? camPos() : t < 149.6 ? dancePt(t) : camPos()); f = XP(RB, f, t < 136.4 ? "awe" : t < PLONK2 ? "laugh" : t < 141.6 ? "confused" : "joy", 1); if (inW(t, 137.6, PLONK2)) { armSet(RB, 1, 2.0 + 0.4 * Math.sin(t * 15), -0.3, 1.2); bob.rotation.z = 0.08 * Math.sin(t * 12); } if (inW(t, 149.6, 151.4)) waveArm(RB, 1, t); }
  finishFace(bob, RB, f, tg, t, 1); const pk = plonk(t); RB.secondary(t, bobPose); if (pk > 0.6) armSet(RB, -1, 2.2, -0.4, 1.6); }
function animLili(t) { let { tk, tg } = common("lili", lili, RL, TL, liliPose, t); let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  if (t < BACK) { tg = lookSpk("lili", t, t < 12.4 ? LHLOOK : t < LANT_TOP ? headPos(bob) : LHLOOK); f = XP(RL, f, t < 3 ? "surprise" : t < 15 ? "think" : t < 24 ? "nervous" : "think", 1); if (inW(t, 15.2, 17.4)) armSet(RL, 1, 1.9, -0.9, 0.2); }
  if (inW(t, BACK, MEAD)) { tg = lookSpk("lili", t, t < 33.6 ? camPos() : t < KBLIND ? MSPOT.position.clone() : t < CLOUD ? MSPOT.position.clone() : t > 53.4 ? headPos(pip) : camPos()); f = XP(RL, f, t < 33.6 ? "proud" : t < 38.6 ? "excited" : t < BBUM ? "surprise" : t < CLOUD ? "laugh" : t < 53.4 ? "disappointed" : "hopeful", 1); f.sparkle = t > 30 && t < 33.6 ? 1 : 0;
    if (inW(t, 29.0, 30.6)) hold2(RL); if (inW(t, 30.8, 33.0)) armSet(RL, 1, 2.0, -0.4, 0.4); if (inW(t, 36.4, 38.2)) armSet(RL, 1, 1.6 + 0.3 * Math.sin(t * 5), -0.6, 0.2); if (inW(t, 49.4, 53)) sadSlump(RL, 0.5); }
  if (inW(t, MEAD, TOWERC)) { tg = lookSpk("lili", t, t < CALL ? MFACE.clone().setY(surf9(MFACE) + 0.8) : headPos(pip)); f = XP(RL, f, t < CALL ? "curious" : t < 80 ? "awe" : "excited", 1); f.sparkle = t > CALL ? 1 : 0; if (inW(t, 68.0, 72)) shush(RL); if (inW(t, 80.0, 81.6)) reachUp(RL, t, 0.15); }
  if (inW(t, TOWERC, LIT)) { tg = lookSpk("lili", t, onGal(t) ? (t > FLY ? LAMPCP() : headPos(pip)) : LHLOOK); f = XP(RL, f, t < FLY ? "determined" : "awe", 1); }
  if (inW(t, LIT, DANCE)) { tg = lookSpk("lili", t, t < BOAT0 ? LAMPCP() : t < 108 ? BOATP() : t < 115 ? headPos(pip) : t < DOCK ? BOATP() : camPos()); f = XP(RL, f, t < 111 ? "joy" : t < 114.8 ? "touched" : "joy", 1); f.sparkle = t < 103 ? 1 : 0; if (inW(t, LIT, LIT + 1.4)) reachUp(RL, t, 0.15); if (inW(t, 111.6, 114)) armSet(RL, 1, 1.6, -0.7, 0.4); }
  if (t > DANCE) { tg = lookSpk("lili", t, t < 151.6 ? dancePt(t) : NK_MOON()); f = XP(RL, f, t < 133.2 ? "awe" : t < 136.4 ? "excited" : t > 139.2 && t < 142.6 ? "laugh" : t > 151.6 ? "excited" : "joy", 1); f.sparkle = t > 133 && t < 136.4 || t > 151.6 ? 1 : 0; if (inW(t, 133.4, 135.6)) armSet(RL, 1, 2.4, -0.3, 0.4); if (t > 152.0) armSet(RL, 1, 2.7, 0.2, 0.3); }
  finishFace(lili, RL, f, tg, t, 2); RL.secondary(t, liliPose); }
function animKlik(t) { let { tk, tg } = common("klik", klik, RK, TK, klikPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) }; const snack = !tk.mouthOpen && !speaking(t);
  if (snack && (t < 37 || inW(t, 49, 66) || inW(t, 104, 128) || inW(t, 143.4, 150))) { munch(f, t, 0.5); clawUp(1, 0.6, 0.2); }
  if (t < BACK) { tg = lookSpk("klik", t, t < 9.6 ? LHLOOK : t < LANT_TOP ? headPos(bob) : LHLOOK); f = XP(RK, f, t < 3 ? "surprise" : t < 12.4 ? "excited" : t < 24 ? "curious" : "laugh", 1); if (inW(t, 9.6, 11.6)) { clawUp(1, 0.9, 0.2); clawUp(-1, 0.7, -0.2); } }
  if (inW(t, BACK, MEAD)) { tg = lookSpk("klik", t, t < KBLIND ? MSPOT.position.clone() : t < 42 ? camPos() : t < CLOUD ? RB.P.hips.getWorldPosition(V()) : camPos()); f = XP(RK, f, t < KBLIND ? "curious" : t < 42 ? "surprise" : t < CLOUD ? "laugh" : t < 53 ? "sad" : t < 63 ? "curious" : "hopeful", 1);
    if (inW(t, KBLIND, 42.0)) { f.open = 0.15; klik.rotation.y += (t - KBLIND) * 5; clawUp(1, 1, 0.4 * Math.sin(t * 9)); clawUp(-1, 1, -0.4 * Math.sin(t * 9)); f.sparkle = 1; } if (inW(t, 61.4, 63.4)) { clawUp(1, 0.8, 0.2); } }
  if (inW(t, MEAD, TOWERC)) { tg = lookSpk("klik", t, t < CALL ? MFACE.clone().setY(surf9(MFACE) + 0.8) : headPos(pip)); f = XP(RK, f, t < CALL ? "curious" : "awe", 1); if (inW(t, 68.0, 72)) clawUp(1, 0.9, 0.1); }
  if (inW(t, TOWERC, LIT)) { tg = lookSpk("klik", t, onGal(t) ? (t > CRANKT && t < 94.4 ? CRANK.getWorldPosition(V()) : t > FLY ? LAMPCP() : camPos()) : LHLOOK); f = XP(RK, f, t < CRANKT ? "determined" : t < 94.4 ? "excited" : t < FLY ? "curious" : "awe", 1); if (inW(t, CRANKT - 0.4, 94.4)) { clawUp(1, 0.6 + 0.3 * Math.sin(t * 4), 0.3); clawUp(-1, 0.6 - 0.3 * Math.sin(t * 4), -0.3); } }
  if (inW(t, LIT, DANCE)) { tg = lookSpk("klik", t, t < BOAT0 ? LAMPCP() : t < 125 ? BOATP() : camPos()); f = XP(RK, f, t < 121.6 ? "excited" : "joy", 1); if (inW(t, 103.6, 105.4)) clawUp(-1, 1, 0.2); if (inW(t, 121.6, 124.4)) { clawUp(1, 1, 0.4 * Math.sin(t * 10)); clawUp(-1, 1, -0.4 * Math.sin(t * 10)); f.sparkle = 1; } }
  if (t > DANCE) { tg = lookSpk("klik", t, t > 143.4 && t < 147 ? KROLL.position.clone() : dancePt(t)); f = XP(RK, f, t < 143.4 ? "awe" : t < 147 ? "excited" : "joy", 1); if (inW(t, 143.4, 147)) f.sparkle = 1; }
  finishFace(klik, RK, f, tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { let { tk, tg } = common("pip", pip, RP, TP, pipPose, t); let f = { smile: 0.7, happy: 0.2, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6); let bristle = 0;
  if (t < MEAD) { tg = lookSpk("pip", t, t < 24 && t > 12.4 ? headPos(bob) : t < 53.4 ? LHLOOK : camPos()); f = XP(RP, f, t < 3 ? "fear" : t < 24 ? "shy" : t < 26 ? "sad" : t < 49 ? "shy" : t < 53.4 ? "sad" : t < 58 ? "shy" : t < 61 ? "hopeful" : "determined", 1); if (t < 3 || inW(t, KBLIND, 41)) bristle = 0.6; if (inW(t, 53.4, 56)) { armSet(RP, 1, 0.6, -0.9, 1.4); bristle = 0.3; } if (inW(t, 58.2, 61)) armSet(RP, 1, 2.0, -0.3, 0.6); }
  if (inW(t, MEAD, TOWERC)) { tg = t < CALL ? MFACE.clone().setY(surf9(MFACE) + 0.6) : t < JARIN ? orbitP(headPos(pip), 3, t).add(V(0, 0.1, 0)) : camPos(); f = XP(RP, f, t < 72 ? "nervous" : t < CALL ? "shy" : t < JARIN ? "touched" : "proud", 1); f.sparkle = t > CALL ? 1 : 0; if (inW(t, 72.2, 74.2)) bristle = 0.3; if (inW(t, 74.4, 77.6)) { armSet(RP, 1, 1.4, -0.9, 0.6); armSet(RP, -1, 1.4, -0.9, 0.6); } if (t > JARIN - 0.6) hold2(RP); }
  if (inW(t, TOWERC, LIT)) { tg = lookSpk("pip", t, onGal(t) ? (t > FLY ? LAMPCP() : JAR.position.clone()) : LHLOOK); f = XP(RP, f, t < FLY - 0.4 ? "determined" : "joy", 1); if (t < FLY - 0.2) hold2(RP); else reachUp(RP, t); }
  if (inW(t, LIT, DANCE)) { tg = lookSpk("pip", t, t < BOAT0 ? LAMPCP() : t < 113 ? BOATP() : camPos()); f = XP(RP, f, t < 114.8 ? "joy" : t < 118.4 ? "touched" : "joy", 1); if (inW(t, 114.8, 117.6)) armSet(RP, 1, 0.8, -0.9, 1.3); }
  if (t > DANCE) { tg = lookSpk("pip", t, dancePt(t)); f = XP(RP, f, t < 139.6 ? "awe" : t < 143 ? "laugh" : "joy", 1); if (inW(t, 140.0, 142.4)) armSet(RP, 1, 2.4, -0.3, 0.4); if (inW(t, 149.6, 151.4)) waveArm(RP, 1, t, 0.8); }
  finishFace(pip, RP, f, tg, t, 4); RP.curl(0, bristle); RP.secondary(t, pipPose); }
function animNana(t) { let { tk, tg } = common("nana", nana, RN, TN, nanaPose, t); let f = { smile: 0.9, happy: 0.3, ...tk, open: blinkAt(t, 5) }; talkArms(RN, "nana", t);
  if (t < BACK) { tg = lookSpk("nana", t, t < 6.2 ? LHLOOK : t < 12.4 ? camPos() : LHLOOK); f = XP(RN, f, t < 3 ? "surprise" : t < 9.6 ? "sad" : t < 21.4 ? "nervous" : t < 26 ? "fear" : "touched", 1); if (inW(t, 6.4, 9.4)) armSet(RN, -1, 2.2, -0.3, 0.6); }
  if (inW(t, BACK, MEAD)) { tg = lookSpk("nana", t, t > BBUM && t < CLOUD ? RB.P.hips.getWorldPosition(V()) : t > 53.4 ? headPos(pip) : camPos()); f = XP(RN, f, t < BBUM ? "curious" : t < 48 ? "laugh" : t < 53.4 ? "sad" : "touched", 1); if (inW(t, 42.6, 45.2)) { armSet(RN, 1, 1.6, -0.6, 1.6); armSet(RN, -1, 1.6, -0.6, 1.6); } }
  if (inW(t, MEAD, TOWERC)) { tg = lookSpk("nana", t, t < CALL ? MFACE.clone().setY(surf9(MFACE) + 0.8) : headPos(pip)); f = XP(RN, f, t < CALL ? "curious" : "touched", 1); if (inW(t, 68.0, 72)) shush(RN); }
  if (inW(t, TOWERC, LIT)) { tg = lookSpk("nana", t, onGal(t) ? (t > FLY ? LAMPCP() : headPos(pip)) : LHLOOK); f = XP(RN, f, t < 94 ? "hopeful" : t < FLY ? "excited" : "awe", 1); if (inW(t, 94.0, 96.0)) armSet(RN, 1, 2.0, -0.4, 0.4); }
  if (inW(t, LIT, DANCE)) { tg = lookSpk("nana", t, t < BOAT0 ? LAMPCP() : t < DOCK ? BOATP() : camPos()); f = XP(RN, f, t < 108 ? "joy" : t < 111.6 ? "touched" : "joy", 1); if (inW(t, 108.4, 110.8)) { armSet(RN, 1, 1.6, -0.6, 1.6); armSet(RN, -1, 1.6, -0.6, 1.6); } }
  if (t > DANCE) { tg = lookSpk("nana", t, t > 149.6 ? camPos() : dancePt(t)); f = XP(RN, f, t < 133 ? "awe" : t > 139.2 && t < 142.6 ? "laugh" : t > 149.6 ? "touched" : "joy", 1); if (inW(t, 130.0, 132.4)) armSet(RN, 1, 2.2, -0.3, 0.4); if (inW(t, 149.6, 152.2)) waveArm(RN, 1, t + 0.2); }
  (RN.P.ears || []).forEach((e) => { const sp = TN.spd(t); const bounce = jumpK("nana", t) >= 0 ? 0.3 * Math.sin(jumpK("nana", t) * PI * 2) : 0; const wind = t > 128 ? 0.05 * Math.sin(t * 5 + e.userData.s) : 0; e.rotation.z = -e.userData.s * 0.18 + 0.07 * Math.sin(t * 3 + e.userData.s) + 0.12 * Math.sin(t * 9) * clamp(sp / 1.5) + wind; e.rotation.x = -0.15 - 0.12 * clamp(sp / 1.5) + bounce; });
  finishFace(nana, RN, f, tg, t, 5); RN.secondary(t, nanaPose); }
function animBlu(t) { let { tk, tg } = common("blu", blu, RU, TU, bluPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 6) };
  if (t < BACK) { tg = lookSpk("blu", t, t < 3 ? LHLOOK : t > 12.4 && t < LANT_TOP ? headPos(bob) : LHLOOK); f = XP(RU, f, t < 3 ? "surprise" : t < 21 ? "curious" : t < 25 ? "fear" : "laugh", 1); if (t < 2.4) { clawUpR(RU, 1, 1, 0.3 * Math.sin(t * 10)); clawUpR(RU, -1, 1, -0.3 * Math.sin(t * 10)); } }
  if (inW(t, BACK, MEAD)) { tg = lookSpk("blu", t, t < 33.4 ? camPos() : t < CLOUD ? MSPOT.position.clone() : camPos()); f = XP(RU, f, t < 33.4 ? "joy" : t < 36.4 ? "determined" : t < KBLIND ? "excited" : t < CLOUD ? "laugh" : t < 53 ? "sad" : "joy", 1); if (inW(t, 33.4, 39.0)) { clawUpR(RU, 1, 0.6 + 0.2 * Math.sin(t * 3), 0.2); clawUpR(RU, -1, 0.6 - 0.2 * Math.sin(t * 3), -0.2); } if (inW(t, 37.2, 38.2)) blu.rotation.z = 0.3 * Math.sin(seg(t, 37.2, 38.2) * PI); }
  if (inW(t, MEAD, TOWERC)) { tg = lookSpk("blu", t, t < CALL ? MFACE.clone().setY(surf9(MFACE) + 0.8) : headPos(pip)); f = XP(RU, f, t < 70 ? "determined" : t < CALL ? "curious" : "awe", 1); if (inW(t, 68.0, 71.0)) clawUpR(RU, 1, 0.9, 0.1); if (inW(t, 70.6, 71.6)) blu.rotation.z = 0.5 * Math.sin(seg(t, 70.6, 71.6) * PI); }
  if (inW(t, TOWERC, LIT)) { tg = lookSpk("blu", t, onGal(t) ? (t > FLY ? LAMPCP() : camPos()) : LHLOOK); f = XP(RU, f, t < FLY ? "determined" : "awe", 1); }
  if (inW(t, LIT, DANCE)) { tg = lookSpk("blu", t, t < BOAT0 ? SEAD.clone().setY(2) : t < DOCK + 4 ? BOATP() : camPos()); f = XP(RU, f, "joy", 1); if (inW(t, 100.4, 102.6)) { clawUpR(RU, 1, 1, 0.3); clawUpR(RU, -1, 1, -0.3); } if (inW(t, 125.0, 127.6)) { clawUpR(RU, 1, 1, 0.5 * Math.sin(t * 11)); } }
  if (t > DANCE) { tg = lookSpk("blu", t, dancePt(t)); f = XP(RU, f, t < 146.6 ? "awe" : "joy", 1); if (inW(t, 146.6, 149.0)) { clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 10)); clawUpR(RU, -1, 1, -0.4 * Math.sin(t * 10)); } }
  finishFace(blu, RU, f, tg, t, 6); RU.secondary(t, bluPose); }
const NK_MOON = () => camera.position.clone().addScaledVector(MOONDIR, 50);

/* @@PARTICLES */
let confettiAt = []; let confettiCenter = [];
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#e3d6b4", 6, 0.6, 0.02, 0.4, 0.3, 2); });
burst(LIT, LAMPC, "#fff07a", 40, 1.6, 0.03, 1.0, 0.4, 1);
burst(LOUT, GR(15.6, 0.1).setY(GAL_Y + 0.3), "#c8c8d0", 6, 0.3, 0.02, 0.6, 0.6, 1);

/* @@SHOTS */
const CM = (a, b, h, la, lb, lh, fov = 34) => C(My(a, b, h), My(la, lb, lh), fov);
const CW = (p, l, fov) => C(p, l, fov);
const MVw = (A, B, LA, LB, fov, e) => (u, t, d) => { const k = (CINE.ease[e || "io"])(Math.min(1, u / d)); return C(lerpV(A, B, k), lerpV(LA, LB, k), fov); };
const atC = (c, dir, d = 1.5, side = 0, dy = 0.04, fov = 30) => () => { const hp = headPos(c); const D = (typeof dir === "function" ? dir() : dir).clone().setY(0).normalize(); const S = V(-D.z, 0, D.x); const p = hp.clone().addScaledVector(D, d).addScaledVector(S, side); p.y += dy; return CW(p, hp, fov); };
const TOLAND = () => V(-MD.x, 0, -MD.z);                          // on the pier: faces look at the lighthouse => camera on the lighthouse side
const TOLH = () => V(MD.x, 0, MD.z);
const OUTG = (who) => () => V(Math.cos(THS + GOFF[who]), 0, Math.sin(THS + GOFF[who]));
const TOMEAD = () => MFACE.clone().sub(MS_.pip).setY(0);
const SHOTS = [
  [0, () => CW(My(13.0, -1.6, 0.9), LHLOOK.clone().add(V(0, -1.8, 0)), 46)],
  [1.4, atC(blu, DIAG, 1.4, 0.2, 0.05, 32)],
  [LOGO0, () => CW(My(11.5, 3.5, 2.6), LHC.clone().setY(DECK + 2.4), 46)],
  [LOGO0 + 3.0, atC(nana, DIAG, 1.5, 0.15, 0.05, 32)],
  [9.4, atC(klik, DIAG, 1.3, -0.15, 0.08, 30)],
  [12.2, atC(bob, DIAG, 1.5, 0.1, 0.0, 30)],
  [13.6, MVw(My(13.4, -1.8, 1.2), My(14.8, -2.0, 1.6), My(15.5, -0.2, 0.6), LHC.clone().setY(DECK + 1.0), 46)],
  [15.2, atC(lili, DIAG, 1.4, 0.2, 0.05, 32)],
  [16.6, (u, t) => { const p = bobPose(t); const a = Math.atan2(p.z - LHC.z, p.x - LHC.x) + 0.5; return CW(V(LHC.x + Math.cos(a) * 3.4, p.y + 0.8, LHC.z + Math.sin(a) * 3.4), V(p.x, p.y + 0.5, p.z), 46); }],
  [20.4, () => CW(My(13.6, -1.6, 0.8), LHLOOK.clone().add(V(0, -0.3, 0)), 34)],
  [21.8, () => { const hp = headPos(bob); const o = V(Math.cos(THS - 0.25), 0, Math.sin(THS - 0.25)); return CW(hp.clone().addScaledVector(o, 1.6).add(V(0, 0.1, 0)), hp.clone().add(V(0, -0.05, 0)), 36); }],
  [24.4, atC(pip, DIAG, 1.3, 0.15, 0.05, 30)],
  [25.6, () => { const hp = headPos(bob); const o = V(Math.cos(THS - 0.25), 0, Math.sin(THS - 0.25)); return CW(hp.clone().addScaledVector(o, 1.3).add(V(0, 0.05, 0)), hp, 30); }],
  [28.4, () => CW(My(16.6, -1.2, 0.85), My(14.6, 0.2, 0.6), 40)],
  [30.4, atC(lili, DIAG, 1.4, 0.2, 0.05, 32)],
  [33.4, () => CW(My(17.0, -1.3, 0.9), My(16.0, 0.45, 0.6), 40)],
  [36.4, () => CW(My(17.2, -1.6, 1.0), My(15.6, 0.4, 0.9), 46)],
  [38.4, atC(klik, DIAG, 1.4, 0.1, 0.08, 32)],
  [41.6, () => CW(My(14.0, -1.6, 0.8), My(14.9, 0.35, 0.45), 40)],
  [42.6, atC(nana, DIAG, 1.5, -0.1, 0.05, 32)],
  [44.8, () => CW(My(13.6, -0.9, 0.65), headPos(bob), 34)],
  [47.6, () => CW(My(12.6, -1.8, 0.9), My(16, 0.4, 1.6), 44)],
  [49.2, atC(lili, DIAG, 1.4, 0.15, 0.05, 32)],
  [53.2, atC(pip, DIAG, 1.3, 0.2, 0.05, 30)],
  [56.2, atC(nana, DIAG, 1.5, -0.15, 0.05, 32)],
  [58.0, atC(pip, DIAG, 1.3, -0.15, 0.05, 30)],
  [61.2, atC(klik, DIAG, 1.3, 0.15, 0.08, 30)],
  [63.6, atC(pip, DIAG, 1.2, 0.1, 0.05, 28)],
  [MEAD, () => { const c = MM(1.8, 0.4); c.y = surf9(c) + 0.6; const l = MM(-1.6, 0.1); l.y = surf9(l) + 0.4; return CW(c, l, 42); }],
  [70.4, () => { const c = MM(0.8, -0.9); c.y = surf9(c) + 0.5; const l = MM(-1.2, 0.0); l.y = surf9(l) + 0.4; return CW(c, l, 40); }],
  [72.4, atC(pip, TOMEAD, 1.3, 0.2, 0.05, 32)],
  [76.0, () => { const c = MM(1.4, 0.5); c.y = surf9(c) + 0.5; return CW(c, headPos(pip), 34); }],
  [79.8, atC(lili, TOMEAD, 1.4, 0.2, 0.05, 32)],
  [TOWERC, () => CW(My(14.6, 2.6, 1.1), PD(bridgeAt(0.6)).add(V(0, 0.5, 0)), 44)],
  [84.4, (u, t) => { const f = ss(seg(t, 84.4, 90.0)); const a = TH0 + ST_TURN * (0.2 + 0.7 * f) + 0.6; return CW(V(LHC.x + Math.cos(a) * 4.0, DECK + 1.0 + 3.6 * f, LHC.z + Math.sin(a) * 4.0), LHC.clone().setY(DECK + 0.6 + 3.6 * f), 50); }],
  [90.2, () => { const p = galAt(klikCrankA, 0.95); return CW(galAt(klikCrankA + 0.3, 2.4).add(V(0, 0.7, 0)), p.clone().add(V(0, 0.35, 0)), 40); }],
  [93.8, atC(nana, OUTG("nana"), 1.5, 0.1, 0.05, 32)],
  [96.8, atC(pip, OUTG("pip"), 1.4, 0.15, 0.08, 32)],
  [98.0, () => CW(LHC.clone().addScaledVector(V(Math.cos(THS + 0.4), 0, Math.sin(THS + 0.4)), 7.0).setY(GAL_Y + 1.2), LAMPC.clone().add(V(0, -0.4, 0)), 44)],
  [100.2, atC(blu, OUTG("blu"), 1.4, 0.1, 0.06, 32)],
  [102.6, () => CW(My(8.0, 5.0, 4.5), LHC.clone().setY(DECK + 2.6), 50)],
  [103.4, atC(klik, OUTG("klik"), 1.4, -0.1, 0.08, 32)],
  [105.6, (u, t) => CW(LHC.clone().add(V(Math.cos(THS - 0.5) * 2.0, 0, Math.sin(THS - 0.5) * 2.0)).setY(GAL_Y + 1.5), BOATP(), 42)],
  [108.2, atC(nana, OUTG("nana"), 1.5, 0.1, 0.05, 32)],
  [111.4, atC(lili, OUTG("lili"), 1.4, 0.15, 0.05, 32)],
  [114.6, atC(pip, OUTG("pip"), 1.3, 0.1, 0.06, 30)],
  [118.2, atC(bob, OUTG("bob"), 1.5, 0.1, 0.05, 30)],
  [121.4, () => CW(My(13.4, -0.2, 1.1), BOATP().add(V(0, -0.3, 0)), 48)],
  [123.2, atC(klik, OUTG("klik"), 1.4, -0.1, 0.08, 32)],
  [125.0, atC(blu, OUTG("blu"), 1.4, 0.1, 0.06, 32)],
  [127.6, () => CW(LHC.clone().addScaledVector(seaOut, 5.0).setY(GAL_Y + 0.8), LHC.clone().setY(GAL_Y + 0.6), 50)],
  [129.8, atC(nana, OUTG("nana"), 1.6, 0.15, 0.05, 32)],
  [131.4, () => CW(LHC.clone().addScaledVector(seaOut, 5.0).setY(GAL_Y + 0.9), LHC.clone().addScaledVector(seaOut, 2.6).setY(GAL_Y + 1.0), 44)],
  [133.2, atC(lili, OUTG("lili"), 1.4, 0.15, 0.05, 32)],
  [135.2, () => CW(LHC.clone().addScaledVector(seaOut, 5.0).setY(GAL_Y + 0.9), LHC.clone().addScaledVector(seaOut, 2.6).setY(GAL_Y + 1.0), 44)],
  [137.4, atC(bob, OUTG("bob"), 1.6, 0.1, 0.08, 32)],
  [139.8, atC(pip, OUTG("pip"), 1.5, -0.1, 0.06, 32)],
  [142.2, atC(bob, OUTG("bob"), 1.6, -0.1, 0.08, 32)],
  [143.4, atC(klik, OUTG("klik"), 1.3, -0.1, 0.1, 30)],
  [146.6, atC(blu, OUTG("blu"), 1.4, 0.1, 0.06, 32)],
  [149.4, () => CW(LHC.clone().addScaledVector(seaOut, 4.2).setY(GAL_Y + 0.5), LHC.clone().setY(GAL_Y + 0.4), 46)],
  [151.8, atC(lili, OUTG("lili"), 1.5, 0.2, 0.05, 32)],
  [ENDC, (u) => CW(LHC.clone().addScaledVector(seaOut, 6.0).setY(GAL_Y + 0.9 + u * 0.05), LHC.clone().setY(GAL_Y + 1.6), 52)],
];
SHOTS.forEach((s, i) => { const f = s[1], d = (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : DUR) - s[0]; s[1] = (u, t) => f(u, t, d); });
/* @@OVERLAY */
SPEAK_COL.pip = "#e0a870"; SPEAK_COL.nana = "#ff9ab8"; SPEAK_COL.blu = "#5aa8ff";
function overlay(t) { const g = g2, s = W / 1920;
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(22.0, "WHOOSH!", headPos(bob).add(V(0, 0.5, 0)), "#9ad0ff", 0.1, 90);
  pop(PLONKS[0], "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", -0.08, 80);
  pop(KBLIND, "FLASH!", headPos(klik).add(V(0, 0.3, 0)), "#e8f0ff", 0.08, 90);
  pop(BBUM + 0.3, "BOOP!", RB.P.hips.getWorldPosition(V()).add(V(0, 0.3, 0)), "#e8f0ff", -0.06, 80);
  pop(PLONKS[1], "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", 0.08, 80);
  if (t > LOGO0 && t < LOGO0 + 3.0) { g.save(); g.globalAlpha = seg(t, LOGO0 + 1.0, LOGO0 + 1.3) * (1 - seg(t, LOGO0 + 2.5, LOGO0 + 2.9)); text(g, "Episode 12:  The Dark Lighthouse", W / 2, H * 0.68, 60 * s, "#ffd890", { sc: back(seg(t, LOGO0 + 1.0, LOGO0 + 1.3)) }); g.restore(); }
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "Next time: Lili's Moon Rocket!", W / 2, H * 0.64, 70 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "Being kind is brave!", W / 2, H * 0.75, 48 * s, "#ffd890"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp12.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

/* @@RENDER */
let T_NOW = 0;
const CAMO = params.get("cam") ? params.get("cam").split(",").map(Number) : null;
const shotX = (t) => CAMO ? { pos: V(CAMO[0], CAMO[1], CAMO[2]), look: V(CAMO[3], CAMO[4], CAMO[5]), fov: CAMO[6] || 50 } : shot(t);
function renderAt(t) { T_NOW = t;
  const sh = shotX(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  setProps(t); animBob(t); animLili(t); animKlik(t); animPip(t); animNana(t); animBlu(t); setProps(t); WV.update(t); setParticles(t); SW.update(t, swarmAt);
  WV.clouds.forEach((c, i) => { c.position.x = c.userData.x0 + Math.sin(t * 0.02 + i) * 6 + t * 0.08; });
  const s2 = shotX(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); LOOKC = s2.look.clone();
  NK.update(t, { dusk: 0, night: 1 }, camera, sh.look); NK.setWindows(1); FF.update(t, 0, groundH); FF2.update(t, 0, groundH); WD.update(t, windK(t), camera); TUFT8.visible = true;
  FW.update(t, camera, H); SM.update(t, camera, H);
  const far = sh.pos.distanceTo(sh.look) > 25; WV.focus(far ? sh.look.clone() : sh.look); WV.sun.shadow.camera.left = WV.sun.shadow.camera.bottom = far ? -40 : -9; WV.sun.shadow.camera.right = WV.sun.shadow.camera.top = far ? 40 : 9; WV.sun.shadow.camera.updateProjectionMatrix();
  const ap = s2.fov <= 30 ? 0.03 : s2.fov <= 36 ? 0.022 : s2.fov <= 44 ? 0.012 : 0.005;
  const LT = t > LOGO0 && t < LOGO0 + 3.0;
  CINE.render(scene, camera, { focus: CINE.focusOn(camera, s2.look), aperture: LT || far ? 0 : ap, maxBlur: 0.012 });
  if (LOGO && (LT || t > ENDC)) { const lt = LT ? t - LOGO0 : t - ENDC; const a = LT ? 1 - ss(seg(t, LOGO0 + 2.4, LOGO0 + 3.0)) : 1; LOGO.update(lt, a, t > ENDC ? seg(t, ENDC, ENDC + 0.5) : 0.25 * Math.min(seg(t, LOGO0, LOGO0 + 0.4), 1 - seg(t, LOGO0 + 2.4, LOGO0 + 3.0))); LOGO.camera.aspect = W / H; LOGO.camera.updateProjectionMatrix();
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(LOGO.scene, LOGO.camera); renderer.autoClear = true; }
  g2.filter = "saturate(1.15) contrast(1.05)"; g2.drawImage(renderer.domElement, 0, 0); g2.filter = "none";
  const vg = g2.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, H * 1.05); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(10,8,40,0.4)"); g2.fillStyle = vg; g2.fillRect(0, 0, W, H);
  overlay(t);
}
window.renderAt = renderAt; window.DUR = DUR; window.__D = { groundH, WV, Hp, scene, bob, lili, klik, pip, nana, blu, camera, SB, Mp, toM, LHC, LHG };
const projX = (p) => { p.project(camera); return p.z < 1 && Math.abs(p.x) < 1.15 ? p.x : null; };
window.panAt = (w, t) => { renderAt(t); return projX(headPos(who2c[w])); };
window.panPt = (a, b, h, t) => { renderAt(t); return projX(My(a, b, h)); };
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
