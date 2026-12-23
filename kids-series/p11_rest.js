/* @@MOTION */
function surfaceY(p) { return surf9(p); }
const M_ = (a, b) => Mp(a, b);
const POLEV = M_(-3.0, 0.0), SEAD = Mp(30, 0), AUD = M_(-1.0, 1.6), OVM = M_(-3.72, 1.55), OVCc = M_(-4.2, 1.55), WOODP = M_(-4.1, 0.55), BHPc = M_(-3.7, -0.45), LHP = Mp(18.8, 2.4);
const SP = { nana: M_(-3.25, 2.9), pip: M_(-3.05, 2.4), lili: M_(-2.95, 1.95), klik: M_(-2.95, 1.2), bob: M_(-3.05, 0.75), blu: M_(-2.8, -0.15) };
const ENT = (who, i) => [T2(0, M_(-1.6 - 0.25 * i, -2.4 - 0.3 * i), null), T2(3.0 + 0.25 * i, M_(-1.6 - 0.25 * i, -2.4 - 0.3 * i), null), T2(6.0 + 0.2 * i, SP[who], AUD)];
const TABS = { nana: M_(-3.8, 3.5), klik: M_(-3.75, 3.05), bob: M_(-3.8, 3.95), lili: M_(-3.8, 2.6), pip: M_(-3.75, 4.4), blu: M_(-3.75, 2.15) };
/* timeline anchors */
const BLAST = 18.8, POOF = 39.4, SHAKE = 69.7, LIGHT = 87.2, SMOKEUP = 88.6, HOOR = 92.9, GOLDT = 96.6, TABLE = 104.0, HEART = 119.4, TRAYT = 129.8, FLIP = 122.6, DARK = 153.8;
const RT = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => 74.4 + i * 0.7);
const T2 = (t, p, f) => [t, p, f];
const endK = (who) => [T2(TABLE + 0.2 + 0.2 * "klbpun".indexOf(who[0]), TABS[who], AUD), T2(151.0, TABS[who], AUD), T2(151.6, TABS[who], SEAD), T2(163, TABS[who], SEAD)];
const nanaKeys = keyTrack([T2(0, M_(-3.45, 1.8), AUD), T2(9.4, M_(-3.45, 1.8), AUD), T2(10.4, SP.nana, AUD), T2(70.4, SP.nana, AUD), T2(71.2, M_(-3.62, 2.62), M_(-4.05, 2.15)), T2(80.2, M_(-3.62, 2.62), M_(-4.05, 2.15)), T2(81.0, SP.nana, AUD),
  T2(86.0, SP.nana, AUD), T2(86.6, M_(-3.45, 1.85), OVM), T2(LIGHT + 0.6, M_(-3.45, 1.85), OVM), T2(89.2, M_(-3.45, 1.85), AUD), T2(89.9, SP.nana, AUD), T2(94.8, SP.nana, AUD), T2(95.6, M_(-3.45, 1.8), OVM), T2(GOLDT + 0.5, M_(-3.45, 1.8), OVM), T2(97.2, M_(-3.45, 1.8), AUD),
  T2(103.0, M_(-3.45, 1.8), AUD), T2(TABLE, TABS.nana, AUD), T2(151.0, TABS.nana, AUD), T2(151.6, TABS.nana, SEAD), T2(163, TABS.nana, SEAD)]);
const klikKeys = keyTrack([T2(0, M_(-1.8, -1.6), null), T2(2.8, M_(-1.8, -1.6), null), T2(6.3, M_(-3.25, 1.35), M_(-3.45, 1.8)), T2(8.8, M_(-3.25, 1.35), M_(-3.45, 1.8)), T2(9.5, SP.klik, AUD), T2(70.6, SP.klik, AUD),
  T2(71.2, M_(-3.4, 0.95), null), T2(72.2, M_(-4.5, 1.0), null), T2(72.6, M_(-4.72, 1.45), OVCc), T2(73.8, M_(-4.72, 1.45), OVCc), T2(74.5, M_(-4.5, 1.0), null), T2(75.6, M_(-3.55, 0.9), null), T2(77.2, M_(-3.45, -0.12), BHPc), T2(78.8, M_(-3.45, -0.12), BHPc), T2(80.4, SP.klik, AUD),
  T2(102.8, SP.klik, AUD), ...endK("klik")]);
const bobKeys = keyTrack([...ENT("bob", 0), T2(12.9, SP.bob, AUD), T2(13.9, M_(-3.75, 0.8), WOODP), T2(14.1, M_(-3.75, 0.8), WOODP), T2(14.9, M_(-3.6, 1.12), OVM), T2(BLAST, M_(-3.6, 1.12), OVM), T2(BLAST + 0.5, M_(-3.2, 0.85), AUD), T2(26.2, M_(-3.2, 0.85), AUD), T2(27.0, SP.bob, AUD),
  T2(70.0, SP.bob, AUD), T2(70.8, M_(-3.38, -0.2), BHPc), T2(74.2, M_(-3.38, -0.2), BHPc), T2(75.2, M_(-3.1, 0.55), OVCc), T2(80.2, M_(-3.1, 0.55), OVCc), T2(80.8, SP.bob, AUD), T2(102.8, SP.bob, AUD), ...endK("bob")]);
const liliKeys = keyTrack([...ENT("lili", 1), T2(27.4, SP.lili, AUD), T2(28.7, M_(-3.4, 4.7), null), T2(29.0, M_(-3.4, 4.7), null), T2(30.3, M_(-2.75, 2.62), AUD), T2(37.4, M_(-2.75, 2.62), AUD), T2(37.6, M_(-2.75, 2.62), M_(-2.75, 3.3)), T2(POOF, M_(-2.75, 2.62), M_(-2.75, 3.3)), T2(POOF + 0.4, M_(-2.75, 2.62), AUD),
  T2(47.0, M_(-2.75, 2.62), AUD), T2(48.0, SP.lili, AUD), T2(70.6, SP.lili, AUD), T2(71.6, M_(-4.05, 2.12), OVCc), T2(80.2, M_(-4.05, 2.12), OVCc), T2(81.2, SP.lili, AUD), T2(102.8, SP.lili, AUD), ...endK("lili")]);
const pipKeys = keyTrack([...ENT("pip", 3), T2(53.2, SP.pip, AUD), T2(53.8, M_(-2.75, 2.55), AUD), T2(69.6, M_(-2.75, 2.55), AUD), T2(70.4, SP.pip, M_(-3.62, 2.62)), T2(80.4, SP.pip, M_(-3.62, 2.62)), T2(80.8, SP.pip, AUD), T2(102.8, SP.pip, AUD), ...endK("pip")]);
const bluKeys = keyTrack([...ENT("blu", 2), T2(33.8, SP.blu, AUD), T2(35.0, M_(-3.3, 1.72), OVM), T2(POOF, M_(-3.3, 1.72), OVM), T2(POOF + 0.4, M_(-3.15, 1.95), AUD), T2(46.0, M_(-3.15, 1.95), AUD), T2(47.4, SP.blu, AUD),
  T2(74.0, SP.blu, AUD), T2(75.6, M_(-3.3, 1.85), M_(-4.05, 2.1)), T2(78.4, M_(-3.3, 1.85), AUD), T2(80.0, SP.blu, AUD), T2(102.8, SP.blu, AUD), ...endK("blu")]);
const posFn = { bob: bobKeys, lili: liliKeys, klik: klikKeys, pip: pipKeys, nana: nanaKeys, blu: bluKeys };
const HZ = 20, NS = DUR * HZ + 2;
@@BUILDTABLES
const TB = buildTables(bobKeys, 0.42), TL = buildTables(liliKeys, 0.55), TK = buildTables(klikKeys, 0.32), TP = buildTables(pipKeys, 0.26), TN = buildTables(nanaKeys, 0.42), TU = buildTables(bluKeys, 0.32);
const tabs = { bob: TB, lili: TL, klik: TK, pip: TP, nana: TN, blu: TU };
const JUMPS = { bob: [[HOOR, 0.45, 0.2], [126.2, 0.4, 0.15], [148.6, 0.45, 0.2]], lili: [[HOOR + 0.05, 0.45, 0.22], [148.7, 0.45, 0.22]], klik: [[HOOR, 0.45, 0.25], [77.9, 0.3, 0.12], [126.0, 0.45, 0.3], [148.6, 0.45, 0.25]],
  pip: [[92.4, 0.45, 0.25], [148.65, 0.45, 0.28]], nana: [[HOOR + 0.1, 0.45, 0.2], [148.7, 0.45, 0.2]], blu: [[HOOR, 0.45, 0.25], [98.8, 0.4, 0.2], [148.6, 0.45, 0.25]] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
/* Klik stretches up on his toes to reach the nest; Blu trips; Bob is blown back */
const extraY = (who, t) => { if (who === "klik" && t > 72.7 && t < 73.8) return 0.12 * Math.sin(seg(t, 72.7, 73.8) * PI); return 0; };
const poseOf = (who) => (t) => { const r = posFn[who](t); let y = surfaceY(r.p); const ry = tabs[who].ry(t); return { x: r.p.x, y: y + jumpY(who, t) + extraY(who, t), z: r.p.z, ry }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik"), pipPose = poseOf("pip"), nanaPose = poseOf("nana"), bluPose = poseOf("blu");

/* @@PROPS */
who2c.pip = pip; who2c.nana = nana; who2c.blu = blu;
const hand = (rig, side) => { const a = (side > 0 ? rig.P.armL || rig.P.clawL : rig.P.armR || rig.P.clawR); const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const hands = (rig) => hand(rig, 1).add(hand(rig, -1)).multiplyScalar(0.5);
const arc = (a, b, k, h) => { const p = lerpV(a, b, k); p.y += Math.sin(k * PI) * h; return p; };
const windK = (t) => 0.2 + 0.06 * Math.sin(t * 0.3);
const duskK = (t) => 0.55 * ss(seg(t, 126.0, 150.0));
const nightK = (t) => 0;
const MOUTHP = () => OVEN.localToWorld(V(0, 0.5, 0.45));
const NESTTOP = () => CHTOP(0).add(V(0, 0.02, 0));
const PERCH = () => BHOUSE.userData.box.localToWorld(V(0, -0.12, 0.2));
/* soot + flour on everyone (all rig materials except the eyes) */
const sootK = (t) => ss(seg(t, BLAST + 0.1, BLAST + 0.8)) * (1 - ss(seg(t, POOF, POOF + 0.4)));
const flourK = (t) => ss(seg(t, POOF, POOF + 0.5)) * (1 - ss(seg(t, SHAKE, SHAKE + 0.5)));
const TINT = []; { const seen = new Set(); for (const c of [bob, lili, klik, pip, nana, blu]) c.traverse((o) => { if (!o.isMesh) return; let q = o, eye = false; while (q) { if (/Eye/i.test(q.name || "")) { eye = true; break; } q = q.parent; } if (eye) return;
  for (const m of Array.isArray(o.material) ? o.material : [o.material]) { if (!m || !m.color || seen.has(m)) continue; seen.add(m); TINT.push({ m, c: m.color.clone(), e: m.emissive ? m.emissive.clone() : null }); } }); }
const SOOTC = new THREE.Color("#2a2628"), FLOURC = new THREE.Color("#ffffff"), FLOURE = new THREE.Color("#9a9690");
function tint(t) { const ks = sootK(t) * 0.72, kf = flourK(t) * 0.82; for (const T of TINT) { if (T.m.userData.dust) T.m.userData.dust.value = kf * 0.62; T.m.color.copy(T.c).lerp(SOOTC, ks).lerp(FLOURC, kf); if (T.e) T.m.emissive.copy(T.e).lerp(FLOURE, kf * (T.m.userData.dust ? 0.08 : 0.35)); } }
const goldAt = (t) => t < TABLE ? null : TABTOP(0.0, 0.02);
function setProps(t) {
  bob.updateMatrixWorld(true); lili.updateMatrixWorld(true); klik.updateMatrixWorld(true); pip.updateMatrixWorld(true); nana.updateMatrixWorld(true); blu.updateMatrixWorld(true);
  ROWS.forEach((g) => { g.userData.m.scale.set(1, 1, 1); g.position.y = groundH(g.position.x, g.position.z) - 0.005; });
  SPROUTS.forEach((s) => { s.visible = true; s.userData.small.visible = false; s.userData.big.visible = true; s.scale.setScalar(1); });
  { SUN.visible = true; SUN.userData.st.scale.y = 1.25; SUN.userData.st.position.y = 0.625; SUN.userData.head.position.y = 1.25; SUN.userData.head.scale.setScalar(1); SUN.userData.head.rotation.set(-0.25, 0, 0); SUN.userData.petals.forEach((pv) => pv.scale.setScalar(1)); SUN.userData.bud.visible = false; SUN.userData.face.visible = true; SUN.userData.face.scale.setScalar(1); }
  POSTS.forEach((g) => { g.visible = true; g.scale.set(1, 1, 1); g.rotation.z = 0; });
  LANT.forEach((L, i) => { L.G.visible = true; L.G.scale.setScalar(1); L.G.position.copy(i < 5 ? hookPos(i) : logHook()); NK.setLantern(L, duskK(t) * 0.5, t); });
  TSEG.forEach((g) => { g.visible = true; g.scale.set(1, 1, 1); }); WTOP.visible = LARM.visible = true; WTOP.scale.setScalar(1); LARM.scale.setScalar(1); HEAD.rotation.y = 2.75; ROTOR.rotation.z = -t * 1.6;
  SAILS.forEach((s) => { s.g.visible = true; s.arm.position.set(0, 0, 0); s.arm.rotation.set(0, 0, 0); s.arm.scale.setScalar(1); });
  { ROPE.visible = LIFT.visible = true; const p = PULW(); LIFT.position.set(p.x, groundH(p.x, p.z) + 0.01, p.z); stretch(ROPE, p, LIFT.position.clone().add(V(0, 0.85, 0))); BLEAF.visible = false; KITE.visible = KTAIL.visible = KSTR.visible = false; KBOWS.forEach((b) => (b.b.visible = false)); }
  { MPLUG.visible = false; HOLE.visible = false; DIRTPILE.visible = true; [FRAME, DOORPIV, WIN8, LAMP8, SIGN8, MAT8, CHIM8, BED8, ...POTS8, ...LETT].forEach((o) => { o.visible = true; o.scale.setScalar(1); }); DOORPIV.rotation.y = 0; BOX8.visible = TANGLE.visible = PEBBLE.visible = false; }
  { const d = Mp(16.6, -1.75); SB.position.set(d.x, SEA_Y + 0.05 + 0.05 * Math.sin(t * 1.3), d.z); SB.rotation.set(0, Math.atan2(MD.z, -MD.x), 0); SB.rotateX(0.03 * Math.sin(t * 1.1)); SB.updateMatrixWorld(true); }
  { const c = M_(-5.0, -1.4); CART.position.copy(c.setY(surf9(c))); CART.rotation.set(0, MROT + 2.2, 0); CARTB.rotation.z = 0; CWHEEL.forEach((w, i) => { if (w.parent !== CART) CART.add(w); w.position.set(i ? 0.33 : -0.33, 0.15, 0.02); w.rotation.set(0, 0, 0); }); }
  BASK.forEach((b, i) => { b.position.copy(onStall("pip", -0.35 + i * 0.3, -0.05 + 0.12 * (i % 2))); b.rotation.y = MROT; });
  LOAF.position.set(0, -50, 0); ROLL.position.set(0, -50, 0); RSHELL.position.copy(onStall("klik", 0.45, 0.1, 0.55)); BSHELL.position.copy(onStall("klik", -0.3, 0.05, 0.55)); BSHELL.visible = true;
  TOYS.forEach((w, i) => { w.userData.hub.rotation.z = -t * (3 + i); });
  /* EP10 leftovers: the star shines on the pole; crates, hay and the cake table stay; launcher back on Lili's stall; rockets gone */
  { const p = POLE.localToWorld(V(0, POLE_H + 0.2, 0)); STAR.position.copy(p); STAR.lookAt(camera.position.x, p.y, camera.position.z); STAR.scale.setScalar(1.2); STAR.userData.m.emissiveIntensity = 0.9; STAR.userData.glow.material.opacity = 0.5; STAR.userData.glow.scale.setScalar(1.6); }
  POLE.userData.rib.forEach((p, i) => { p.rotation.z = 0.3 * (0.6 + 0.4 * Math.sin(t * 3.1 + i)); p.rotation.x = 0.1 * Math.sin(t * 2.3 + i * 1.7); });
  STRINGS.visible = true; BULBS.forEach((b, i) => { b.material.emissiveIntensity = duskK(t) * (1.6 + 0.5 * Math.sin(t * 3 + i)); });
  CRATES.forEach((c, i) => { c.position.copy(CRPILE[i].clone().setY(surf9(CRPILE[i]))); c.rotation.set(0, MROT + i * 0.3, 0); });
  LAUNCH.position.copy(onStall("lili", -0.3, 0.0, 0.53)); LAUNCH.scale.setScalar(0.6); CAKE.visible = false; RACK.visible = false;
  /* oven fire */
  { const fire = t < 3 ? 0.6 : t > 14.9 && t < BLAST + 0.5 ? 0.5 + 2.5 * seg(t, 15.0, BLAST) : t > LIGHT ? 1.3 + 0.3 * Math.sin(t * 7) * Math.sin(t * 3.1) : 0.12; OVEN.userData.glowM.emissiveIntensity = fire;
    OVEN.position.copy(OVC.clone().setY(OVY)); if (t > 16.2 && t < BLAST + 0.3) { const k = seg(t, 16.2, BLAST); OVEN.position.x += 0.012 * k * Math.sin(t * 47); OVEN.position.z += 0.012 * k * Math.cos(t * 53); } OVEN.updateMatrixWorld(true); }
  /* chimney: short pipe, then the new tall brick chimney grows ring by ring */
  { const b = CHTOP(0); CHPIPE.position.copy(b).add(V(0, -0.125, 0)); RINGS.forEach((r, i) => { const t0 = RT[i]; const top = CHTOP(i + 1).add(V(0, -0.075, 0)); r.rotation.y = BRY;
      if (t < t0 - 0.6) { r.visible = false; return; } r.visible = true;
      if (t < t0 - 0.3) { r.position.copy(arc(hands(RN), hands(RL), ss(seg(t, t0 - 0.6, t0 - 0.3)), 0.15)); r.scale.setScalar(0.7); }
      else if (t < t0) { r.position.copy(arc(hands(RL), top, ss(seg(t, t0 - 0.3, t0)), 0.25)); r.scale.setScalar(0.85); }
      else { r.position.copy(top); const k = seg(t, t0, t0 + 0.3); r.scale.set(1 + 0.15 * Math.sin(k * PI), 1 - 0.15 * Math.sin(k * PI), 1 + 0.15 * Math.sin(k * PI)); } });
    VANE.visible = t > RT[7] + 0.4; VANE.position.copy(CHTOP(8)).add(V(0, 0.02, 0)); VANE.scale.setScalar(0.6 * back(seg(t, RT[7] + 0.4, RT[7] + 0.8))); if (VANE.userData.spin) VANE.userData.spin.rotation.y = t * 0.8; }
  /* nest: blocks the chimney -> Klik's claws -> perch of the birdhouse */
  { let p = NESTTOP(); if (t > 72.9 && t < 73.6) p = lerpV(NESTTOP(), hands(RK).add(V(0, 0.06, 0)), ss(seg(t, 72.9, 73.6))); else if (t >= 73.6 && t < 78.0) p = hands(RK).add(V(0, 0.06, 0)); else if (t >= 78.0) p = t < 78.5 ? arc(hands(RK).add(V(0, 0.06, 0)), PERCH(), ss(seg(t, 78.0, 78.5)), 0.12) : PERCH();
    NEST.position.copy(p); NEST.rotation.y = BRY; NEST.userData.chicks.forEach((c, k) => { const peep = (t > 60.4 && t < 62.6) || (t > 78.4 && t < 80.2) || (t > 115.4 && t < 118.4); c.position.y = 0.04 + (peep ? 0.02 * Math.max(0, Math.sin(t * 14 + k * 2)) : 0.004 * Math.sin(t * 2 + k)); c.rotation.y = 0.4 * Math.sin(t * 1.3 + k * 3); }); }
  /* birdhouse: Bob builds it */
  { const k = ss(seg(t, 70.8, 73.8)); BHOUSE.userData.box.scale.setScalar(Math.max(0.001, t < 70.8 ? 0.001 : k < 1 ? 0.3 + 0.7 * k + 0.05 * Math.sin(t * 20) * (1 - k) : 1)); BHOUSE.visible = t > 70.0; }
  /* logs: woodpile -> Bob's hands -> into the oven */
  LOGS.forEach((l, i) => { const w = WOOD.localToWorld(V((i - 1) * 0.13, 0.4, 0)); let p = w, ok = true; if (t > 14.0 && t < 15.1 + i * 0.3) p = hands(RB).add(V(0, 0.05 * i - 0.05, 0)); else if (t >= 15.1 + i * 0.3 && t < 15.4 + i * 0.3) p = arc(hands(RB), MOUTHP(), ss(seg(t, 15.1 + i * 0.3, 15.4 + i * 0.3)), 0.2); else if (t >= 15.4 + i * 0.3) ok = false;
    l.visible = ok && t < 20; l.position.copy(p); l.rotation.set(PI / 2, BRY + PI / 2, 0); });
  /* bellows on the oven lip, pumped by Bob */
  { const p = OVEN.localToWorld(V(0.0, 0.47, 0.66)); BELL.position.copy(p); BELL.rotation.set(0, BRY + PI / 2, 0); BELL.visible = t > 15.8 && t < 70; const pump = t > 16.2 && t < BLAST ? Math.max(0, Math.sin((t - 16.2) * 7)) : 0;
    BELL.userData.top.position.y = 0.08 - 0.05 * pump; BELL.userData.top.rotation.z = -0.25 * pump; BELL.userData.body.scale.set(1, 1 - 0.4 * pump, 0.6); if (t > BLAST) { BELL.position.copy(OVEN.localToWorld(V(0.3, 0.47, 0.6))); BELL.rotation.z = 0.4; } }
  /* Lili's smoke sucker + hose (Blu holds the nozzle) */
  { const box = M_(-2.75, 3.3); let p = box.clone().setY(surf9(box)); if (t < 29.0) p.set(0, -50, 0); else if (t < 30.4) p = hands(RL).add(V(0, -0.2, 0)); SUCK.position.copy(p); SUCK.rotation.y = BRY + 2.6; SUCK.visible = t > 29.0 && t < 70.0;
    const on = t > 37.7 && t < POOF; const sw = on ? ss(seg(t, 38.6, POOF)) : 0; SUCK.scale.set(1 + 0.6 * sw + 0.05 * Math.sin(t * 40) * sw, 1 + 0.8 * sw, 1 + 0.6 * sw); if (t > POOF) SUCK.scale.setScalar(1); SUCK.userData.fan.rotation.z = on ? (t - 37.7) * 30 : 0;
    let nz = t < 35.0 ? null : hand(RU, 1); if (nz && t > 38.4 && t < POOF) { const k = ss(seg(t, 38.4, 38.8)); nz = lerpV(nz, SACKS[0].position.clone().add(V(0, 0.25, 0)), 0.6 * k); }
    NOZ.visible = HOSE.visible = SUCK.visible && t > 30.4; if (NOZ.visible) { const a = SUCK.localToWorld(V(-0.2, 0.15, 0)), n = nz || SUCK.localToWorld(V(-0.35, 0.05, 0.1)); const mid = lerpV(a, n, 0.5); mid.y = Math.min(a.y, n.y) - 0.1;
      HOSE.geometry.dispose(); HOSE.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, mid, n]), 16, 0.03, 8); NOZ.position.copy(n); NOZ.lookAt(t < 38.4 ? MOUTHP() : SACKS[0].position); NOZ.rotateX(PI / 2); } }
  /* flour sacks: the first one gets sucked into the hose */
  SACKS.forEach((s, i) => { if (!s.userData.p0) s.userData.p0 = s.position.clone(); s.position.copy(s.userData.p0); s.scale.setScalar(1); s.visible = true;
    if (i === 0 && t > 38.6) { const k = ss(seg(t, 38.6, 39.1)); s.position.lerp(NOZ.position, k); s.scale.setScalar(1 - 0.85 * k); s.visible = t < 39.1; } });
  /* loaves */
  { let b = null; if (t < 9.4) b = hand(RN, 1).add(V(0, 0.04, 0)); else if (t < 9.8) b = lerpV(hand(RN, 1), OVEN.localToWorld(V(0.35, 0.47, 0.5)), ss(seg(t, 9.4, 9.8))); else b = OVEN.localToWorld(V(0.35, 0.47, 0.5)); BURNT.position.copy(b); BURNT.rotation.set(0, BRY + (t > 7.4 && t < 8.4 ? 0.3 : 0), 0); BURNT.visible = t < 70;
    let g = MOUTHP().add(V(0, -0.05, -0.2)); if (t > GOLDT && t < TABLE) g = hands(RN).add(V(0, 0.04, 0)); else if (t >= TABLE) g = TABTOP(0.0, 0.02); GOLD.position.copy(g); GOLD.rotation.set(0, BRY, 0); GOLD.visible = t > GOLDT - 0.3; GOLD.scale.setScalar(t > 106 ? 1 - 0.5 * seg(t, 106, 112) : 1); }
  /* the tray of special loaves; Bob's bread helmet rides on his hard hat */
  { TRAY.visible = t > TRAYT; let p = TABTOP(0.0, 0.12); if (t < TRAYT + 1.0) p = hands(RN).add(V(0, 0.02, 0)); TRAY.position.copy(p); TRAY.rotation.set(0, BRY + PI / 2 + PI, 0);
    const gl = TRAY.userData.gl, cr = TRAY.userData.cr, hm = TRAY.userData.helmet; gl.visible = t < 133.2; cr.visible = t < 136.2; hm.visible = t < 139.6;
    BHELM.visible = t > 139.6; if (BHELM.visible) { const h = RB.P.hat; h.updateMatrixWorld(true); const k = ss(seg(t, 139.6, 140.2)); const on = h.getWorldPosition(V()).add(V(0, 0.1, 0).applyQuaternion(h.getWorldQuaternion(new THREE.Quaternion()))); BHELM.position.copy(lerpV(hands(RB), on, k)); BHELM.quaternion.copy(h.getWorldQuaternion(new THREE.Quaternion())); }
    LGL.visible = t > 133.2; if (LGL.visible) { LGL.position.copy(hands(RL).add(V(0, 0.16, 0)).addScaledVector(V(MD.x, 0, MD.z), 0.1)); LGL.lookAt(camera.position); }
    LCR.visible = t > 136.2; if (LCR.visible) { LCR.position.copy(hands(RK).add(V(0, 0.14, 0)).addScaledVector(V(MD.x, 0, MD.z), 0.1)); LCR.lookAt(camera.position); } }
  /* bakery sign: SOON -> OPEN */
  OPENS.rotation.y = t < FLIP ? PI : PI * (1 - ss(seg(t, FLIP, FLIP + 0.5))) + 0.05 * Math.sin(t * 2);
  /* the lighthouse goes dark (teaser) */
  LH.userData.lampM.emissiveIntensity = t < DARK ? 2.5 : t < DARK + 0.4 ? 2.5 * (Math.sin(t * 60) > 0 ? 1 : 0.1) : 0.03;
  tint(t);
}
/* hand-held copies of two special loaves */
const LGL = TRAY.userData.gl.clone(); scene.add(LGL); const LCR = TRAY.userData.cr.clone(); scene.add(LCR); LGL.scale.setScalar(1.8); LCR.scale.setScalar(1.8); BHELM.scale.setScalar(1.3);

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
const cough = (rig, t, t0) => { if (t > t0 && t < t0 + 1.2) rig.P.body.rotation.x += 0.15 * Math.max(0, Math.sin((t - t0) * 14)); };
const munch = (f, t, k = 1) => { f.mouthOpen = Math.max(f.mouthOpen || 0, k * 0.35 * Math.max(0, Math.sin(t * 13))); };
const CHIM = () => CHTOP(t_ > RT[7] ? 8 : 0); let t_ = 0;
/* recurring series gag: Bob's helmet slides over his eyes ("plonk") */
const PLONKS = [22.8, 141.8];
let HAT0 = null;
function plonk(t) { if (!HAT0) HAT0 = { y: RB.P.hat.position.y, rx: RB.P.hat.rotation.x, z: RB.P.hat.position.z };
  let k = 0; for (const t0 of PLONKS) if (t > t0 && t < t0 + 2.4) k = Math.max(k, ss(seg(t, t0, t0 + 0.12)) * (1 - ss(seg(t, t0 + 1.8, t0 + 2.2))) + (t < t0 + 0.3 ? 0.15 * Math.sin(seg(t, t0 + 0.12, t0 + 0.3) * PI) : 0));
  RB.P.hat.position.y = HAT0.y - 0.075 * k; RB.P.hat.position.z = HAT0.z + 0.03 * k; RB.P.hat.rotation.x = HAT0.rx + 0.55 * k; { let sp = 0; for (const t0 of PLONKS) if (t > t0 && t < t0 + 1.3) sp = 4 * PI * (1 - Math.pow(1 - (t - t0) / 1.3, 3)); RB.P.hat.userData.spin = sp; } return k; }
function common(who, c, R, tabsW, poseFn, t) { const p = poseFn(t); place(c, p); const sp = tabsW.spd(t);
  R.pose({ t, walk: clamp(sp / 0.9), run: clamp((sp - 1.6) / 1.5), phase: tabsW.ph(t), jump: jumpK(who, t) }); const { tk, target } = baseFace(who, t); return { tk, tg: target }; }
const atTable = (t) => t > TABLE + 1.2 && t < 151.4;
function animBob(t) { let { tk, tg } = common("bob", bob, RB, TB, bobPose, t); let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t);
  if (t < 12.6) { tg = lookSpk("bob", t, BURNT.position.clone()); f = XP(RB, f, t < 3 ? "surprise" : "curious", 1); }
  if (inW(t, 12.6, BLAST)) { tg = t < 13.2 ? camPos() : t < 14.9 ? WOODP.clone().setY(0.3) : MOUTHP(); f = XP(RB, f, t < 16 ? "determined" : "excited", 1); if (t < 13.2) armSet(RB, 1, 2.6, 0.2, 0.8); if (inW(t, 14.0, 15.1)) hold2(RB); if (inW(t, 15.1, 16.0)) armSet(RB, 1, 1.6 + 0.8 * Math.sin((t - 15.1) * 10), -0.8, 0.3);
    if (t > 16.2) { const pmp = Math.max(0, Math.sin((t - 16.2) * 7)); armSet(RB, 1, 1.2 - 0.4 * pmp, -1.0, 0.4); armSet(RB, -1, 1.2 - 0.4 * pmp, -1.0, 0.4); bob.position.y -= 0.03 * pmp; } }
  if (inW(t, BLAST, 30)) { tg = lookSpk("bob", t, camPos()); f = XP(RB, f, t < BLAST + 1 ? "fear" : t < 22.6 ? "confused" : t < 25.4 ? "embarrassed" : "laugh", 1); if (t < BLAST + 0.6) { armSet(RB, 1, 2.6, 0.4, 1.2); armSet(RB, -1, 2.6, 0.4, 1.2); bob.rotation.x = -0.25 * Math.sin(seg(t, BLAST, BLAST + 0.6) * PI); } cough(RB, t, 20.2);
    if (inW(t, 23.0, 25.0)) { armSet(RB, 1, 1.0 + 0.3 * Math.sin(t * 7), -0.4, 0.5); armSet(RB, -1, 1.0 - 0.3 * Math.sin(t * 7), -0.4, 0.5); } }
  if (inW(t, 30, 70)) { tg = lookSpk("bob", t, t > 38 && t < POOF ? SUCK.position.clone() : t > 53.6 && t < 62 ? CHIM() : camPos()); f = XP(RB, f, t < 38 ? "curious" : t < POOF ? "nervous" : t < 47 ? "laugh" : t < 53 ? "sad" : t < 62.6 ? "surprise" : t < 66 ? "touched" : "determined", 1);
    if (inW(t, 43.2, 46.0)) { armSet(RB, 1, 1.6, -0.5, 1.4); armSet(RB, -1, 1.6, -0.5, 1.4); } if (inW(t, 50, 53)) sadSlump(RB, 0.6); if (inW(t, 66.0, 69.4)) armSet(RB, 1, 2.6, 0.1, 0.6); if (inW(t, 69.6, 70)) reachUp(RB, t); }
  if (inW(t, 70, 86)) { tg = t < 74.2 ? BHOUSE.userData.box.getWorldPosition(V()) : t < 80.2 ? CHIM() : camPos(); f = XP(RB, f, t < 74.2 ? "determined" : t < 80.2 ? "joy" : "proud", 1); if (inW(t, 70.8, 74.2)) { const ch = (t - 70.8) * 3.2 % 1; armSet(RB, 1, 1.4 + 1.2 * (ch < 0.5 ? ch * 2 : 2 - ch * 2), -0.6, 0.2); armSet(RB, -1, 1.0, -0.9, 0.4); } }
  if (inW(t, 86, TABLE)) { tg = lookSpk("bob", t, t < SMOKEUP ? OVM.clone().setY(0.5) : t < 92 ? CHIM().add(V(0, 0.6, 0)) : t > GOLDT ? GOLD.position.clone() : camPos()); f = XP(RB, f, t < SMOKEUP ? "hopeful" : "joy", 1); if (inW(t, 86.0, 87.0)) armSet(RB, 1, 2.0, -0.4, 0.4); if (inW(t, HOOR - 0.2, HOOR + 1.2)) reachUp(RB, t, 0.2); }
  if (atTable(t)) { tg = lookSpk("bob", t, t < 129 ? GOLD.position.clone() : camPos()); f = XP(RB, f, t < 139 ? "joy" : t < 141.6 ? "proud" : t < 144.4 ? "confused" : "laugh", 1); if (inW(t, 106, 113)) munch(f, t, 0.6); if (inW(t, 139.4, 140.2)) reachUp(RB, t); if (inW(t, 142.4, 144.4)) armSet(RB, 1, 2.3, -0.4, 1.6); }
  if (t > 151.4) { tg = t > 151.6 ? LHP.clone().setY(5) : camPos(); f = XP(RB, f, t < DARK ? "curious" : "surprise", 1); }
  if (inW(t, 148.0, 151.0)) waveArm(RB, 1, t);
  finishFace(bob, RB, f, tg, t, 1); const pk = plonk(t); RB.secondary(t, bobPose); if (pk > 0.6) { armSet(RB, -1, 2.2, -0.4, 1.6); } }
function animLili(t) { let { tk, tg } = common("lili", lili, RL, TL, liliPose, t); let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  if (t < 27.4) { tg = lookSpk("lili", t, t < 12.6 ? BURNT.position.clone() : t < BLAST + 1 ? headPos(bob) : camPos()); f = XP(RL, f, t < 12.6 ? "think" : t < 15.4 ? "curious" : t < BLAST ? "fear" : t < 25.4 ? "embarrassed" : "think", 1); if (inW(t, 15.6, 17.6)) { armSet(RL, 1, 1.9, -0.9, 0.2); } cough(RL, t, 19.6); }
  if (inW(t, 27.4, 70)) { tg = lookSpk("lili", t, t < 37.6 ? camPos() : t < POOF ? SUCK.position.clone() : t > 53.6 && t < 62 ? CHIM() : camPos()); f = XP(RL, f, t < 30.4 ? "determined" : t < 37.6 ? "proud" : t < 38.6 ? "excited" : t < POOF ? "nervous" : t < 47 ? "laugh" : t < 53 ? "disappointed" : t < 62.6 ? "surprise" : t < 66 ? "touched" : "excited", 1); f.sparkle = t > 30.4 && t < 38.4 ? 1 : 0;
    if (inW(t, 29.0, 30.4)) hold2(RL); if (inW(t, 30.6, 33.0)) armSet(RL, 1, 2.0, -0.4, 0.4); if (inW(t, 37.6, 38.2)) armSet(RL, 1, 1.4, -1.0, 0.2); if (inW(t, 50, 53)) sadSlump(RL, 0.5); if (inW(t, 69.4, 70)) reachUp(RL, t); }
  if (inW(t, 70, 86)) { tg = t < 80.2 ? CHIM() : camPos(); f = XP(RL, f, t < 80.2 ? "determined" : "joy", 1); if (inW(t, 74.0, 80.0)) { const ph = ((t - 73.8) % 0.7) / 0.7; if (ph < 0.45) hold2(RL); else reachUp(RL, t); } }
  if (inW(t, 86, TABLE)) { tg = lookSpk("lili", t, t < SMOKEUP ? OVM.clone().setY(0.5) : t < 92 ? CHIM().add(V(0, 0.6, 0)) : camPos()); f = XP(RL, f, t < SMOKEUP ? "nervous" : "joy", 1); f.sparkle = t > SMOKEUP && t < 94 ? 1 : 0; if (inW(t, HOOR - 0.2, HOOR + 1.2)) reachUp(RL, t, 0.2); }
  if (atTable(t)) { tg = lookSpk("lili", t, t < 119 ? GOLD.position.clone() : t < 121.8 ? CHIM().add(V(0, 0.9, 0)) : camPos()); f = XP(RL, f, t < 133 ? "joy" : t < 136 ? "proud" : t > 142 && t < 147 ? "laugh" : "joy", 1); f.sparkle = t > 133 && t < 136 ? 1 : 0; if (inW(t, 106, 112)) munch(f, t, 0.5); if (inW(t, 133.2, 136.0)) { armSet(RL, 1, 2.2, -0.3, 0.6); armSet(RL, -1, 2.2, -0.3, 0.6); } }
  if (t > 151.4) { tg = LHP.clone().setY(5); f = XP(RL, f, t < DARK ? "curious" : "surprise", 1); }
  if (inW(t, 148.0, 151.0)) reachUp(RL, t, 0.15);
  finishFace(lili, RL, f, tg, t, 2); RL.secondary(t, liliPose); }
function animKlik(t) { let { tk, tg } = common("klik", klik, RK, TK, klikPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) }; const snack = !tk.mouthOpen && !speaking(t);
  if (t < 12.6) { tg = lookSpk("klik", t, BURNT.position.clone()); f = XP(RK, f, t < 6 ? "curious" : t < 7.4 ? "excited" : t < 8.6 ? "surprise" : "laugh", 1); if (inW(t, 6.4, 7.4)) { clawUp(1, 0.9, 0.3 * Math.sin(t * 20)); } if (inW(t, 7.4, 8.4)) { clawUp(1, 0.8, 0.2); clawUp(-1, 0.8, -0.2); f.mouthOpen = Math.max(f.mouthOpen || 0, 0.5 * Math.max(0, Math.sin((t - 7.4) * 9))); } }
  if (inW(t, 12.6, 30)) { tg = lookSpk("klik", t, t < BLAST + 0.6 ? MOUTHP() : camPos()); f = XP(RK, f, t < 16 ? "curious" : t < BLAST ? "nervous" : t < 24 ? "fear" : "laugh", 1); if (inW(t, BLAST, BLAST + 1.6)) { clawUp(1, 1, 0.3 * Math.sin(t * 9)); clawUp(-1, 1, -0.3 * Math.sin(t * 9)); } cough(RK, t, 21.0); }
  if (inW(t, 30, 70)) { tg = lookSpk("klik", t, t > 38 && t < POOF ? SUCK.position.clone() : t > 53.6 && t < 62.6 ? CHIM() : camPos()); f = XP(RK, f, t < 38 ? "curious" : t < POOF ? "surprise" : t < 46.6 ? "laugh" : t < 50 ? "joy" : t < 53 ? "sad" : t < 63 ? "surprise" : "joy", 1);
    if (inW(t, 40.6, 43.2)) { clawUp(1, 1, 0.5 * Math.sin(t * 8)); clawUp(-1, 1, -0.5 * Math.sin(t * 8)); klik.rotation.y += 0.3 * Math.sin(t * 5); } if (snack && t > 31 && t < 37) { munch(f, t, 0.5); clawUp(1, 0.6, 0.2); } if (inW(t, 60.4, 62.6)) { clawUp(1, 0.9, 0.2); } }
  if (inW(t, 70, 86)) { tg = t < 73.8 ? NEST.position.clone() : t < 78.8 ? NEST.position.clone() : camPos(); f = XP(RK, f, t < 72.6 ? "determined" : t < 78.6 ? "touched" : "joy", 1); if (t > 72.6 && t < 78.6) { clawUp(1, t < 73.8 ? 1 : 0.75, 0.15); clawUp(-1, t < 73.8 ? 1 : 0.75, -0.15); } }
  if (inW(t, 86, TABLE)) { tg = lookSpk("klik", t, t < SMOKEUP ? OVM.clone().setY(0.5) : t < 92 ? CHIM().add(V(0, 0.6, 0)) : t > GOLDT ? GOLD.position.clone() : camPos()); f = XP(RK, f, t < SMOKEUP ? "nervous" : t < GOLDT ? "joy" : "excited", 1); if (t > GOLDT) { f.sparkle = 1; if (snack) munch(f, t, 0.3); } if (inW(t, 101.0, 103.6)) { clawUp(1, 0.9, 0.2); clawUp(-1, 0.9, -0.2); } }
  if (atTable(t)) { tg = lookSpk("klik", t, t < 113 ? GOLD.position.clone() : camPos()); f = XP(RK, f, t < 136 ? "joy" : t < 139 ? "excited" : t > 142 && t < 147 ? "laugh" : "joy", 1); if (inW(t, 105.4, 112.0) && snack) { munch(f, t); clawUp(1, 0.8, 0.2); f.sparkle = 1; } if (snack && t > 113 && t < 130) munch(f, t, 0.4);
    if (inW(t, 126.0, 128.4)) { clawUp(1, 1, 0.4 * Math.sin(t * 10)); clawUp(-1, 1, -0.4 * Math.sin(t * 10)); } if (inW(t, 136.2, 139.4)) { clawUp(1, 0.9, 0.3 * Math.sin(t * 12)); clawUp(-1, 0.9, -0.3 * Math.sin(t * 12)); } }
  if (t > 151.4) { tg = LHP.clone().setY(5); f = XP(RK, f, t < DARK ? "curious" : "surprise", 1); }
  if (inW(t, 148.0, 151.0)) { clawUp(1, 1, 0.4 * Math.sin(t * 10)); clawUp(-1, 1, -0.4 * Math.sin(t * 10)); }
  finishFace(klik, RK, f, tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { let { tk, tg } = common("pip", pip, RP, TP, pipPose, t); let f = { smile: 0.7, happy: 0.2, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6); let bristle = 0;
  if (t < 53.4) { tg = lookSpk("pip", t, t < BLAST + 0.6 && t > 15 ? MOUTHP() : camPos()); f = XP(RP, f, t < 15 ? "shy" : t < BLAST ? "nervous" : t < 25.4 ? "fear" : t < 38 ? "shy" : t < POOF ? "nervous" : t < 47 ? "laugh" : "sad", 1); if (inW(t, BLAST, 23) || inW(t, POOF, POOF + 1.6)) bristle = 0.8; if (inW(t, 20.6, 22.4)) { armSet(RP, 1, 1.6 + 0.6 * Math.sin(t * 6), -0.7, 0.6); armSet(RP, -1, 1.6 - 0.6 * Math.sin(t * 6), -0.7, 0.6); } if (t > 50) sadSlump(RP, 0.5); }
  if (inW(t, 53.4, 70)) { tg = t < 55.6 || inW(t, 58.0, 60.4) ? CHIM() : camPos(); f = XP(RP, f, t < 56 ? "shy" : t < 58 ? "nervous" : t < 60.4 ? "surprise" : t < 66 ? "touched" : "hopeful", 1); if (inW(t, 53.6, 60.4)) { armSet(RP, 1, 2.4, -0.4, 0.4); bristle = t < 56 ? 0.3 : 0; } if (inW(t, 69.4, 70)) reachUp(RP, t); }
  if (inW(t, 70, 86)) { tg = t < 80.4 ? (t % 0.7 < 0.35 ? headPos(nana) : CHIM()) : camPos(); f = XP(RP, f, t < 80.4 ? "determined" : "joy", 1); if (inW(t, 74.0, 80.0)) hold2(RP); }
  if (inW(t, 86, TABLE)) { tg = lookSpk("pip", t, t < SMOKEUP ? OVM.clone().setY(0.5) : t < 94 ? CHIM().add(V(0, 0.6, 0)) : camPos()); f = XP(RP, f, t < SMOKEUP ? "nervous" : t < 92.4 ? "surprise" : "joy", 1); if (inW(t, SMOKEUP, 92.2)) bristle = 0.3; if (inW(t, 92.4, 94.0)) { armSet(RP, 1, 2.7, 0.1, 1.2); armSet(RP, -1, 2.7, 0.1, 1.2); f.sparkle = 1; } }
  if (atTable(t)) { tg = lookSpk("pip", t, t < 115 ? GOLD.position.clone() : t < 118.4 ? NEST.position.clone() : camPos()); f = XP(RP, f, t < 115 ? "joy" : t < 118.4 ? "touched" : t > 142.4 && t < 147 ? "laugh" : "joy", 1); if (inW(t, 106, 112)) munch(f, t, 0.4); if (inW(t, 142.6, 144.6)) armSet(RP, 1, 2.4, -0.3, 0.4); }
  if (t > 151.4) { tg = LHP.clone().setY(5); f = XP(RP, f, t < DARK ? "curious" : "fear", 1); if (t > DARK) bristle = 0.5; }
  if (inW(t, 148.0, 151.0)) waveArm(RP, 1, t, 0.8);
  finishFace(pip, RP, f, tg, t, 4); RP.curl(0, bristle); RP.secondary(t, pipPose); }
function animNana(t) { let { tk, tg } = common("nana", nana, RN, TN, nanaPose, t); let f = { smile: 0.9, happy: 0.3, ...tk, open: blinkAt(t, 5) }; talkArms(RN, "nana", t);
  if (t < 12.6) { tg = lookSpk("nana", t, t < 2.6 ? BURNT.position.clone() : camPos()); f = XP(RN, f, t < 0.6 ? "surprise" : t < 6 ? "sad" : t < 9 ? "embarrassed" : "sad", 1); if (t < 9.4) armSet(RN, 1, 1.4, -1.0, 0.3); cough(RN, t, 1.6); }
  if (inW(t, 12.6, 30)) { tg = lookSpk("nana", t, t < BLAST + 0.6 && t > 14 ? MOUTHP() : camPos()); f = XP(RN, f, t < 15 ? "hopeful" : t < BLAST ? "nervous" : t < 23 ? "fear" : t < 26.4 ? "surprise" : "laugh", 1); if (inW(t, BLAST, BLAST + 1.5)) { armSet(RN, 1, 2.6, 0.2, 1.4); armSet(RN, -1, 2.6, 0.2, 1.4); } cough(RN, t, 20.0); }
  if (inW(t, 30, 70)) { tg = lookSpk("nana", t, t > 38 && t < POOF ? SUCK.position.clone() : t > 53.6 && t < 62.6 ? CHIM() : camPos()); f = XP(RN, f, t < 38 ? "curious" : t < POOF ? "surprise" : t < 50 ? "laugh" : t < 53 ? "sad" : t < 63 ? "touched" : "hopeful", 1); if (inW(t, 46.6, 49.4)) { armSet(RN, 1, 1.6, -0.6, 1.6); armSet(RN, -1, 1.6, -0.6, 1.6); } if (inW(t, 69.4, 70)) reachUp(RN, t); }
  if (inW(t, 70, 86)) { tg = t < 80.2 ? headPos(lili) : t < 82 ? CHIM().add(V(0, 0.3, 0)) : camPos(); f = XP(RN, f, t < 80.2 ? "joy" : "awe", 1); if (inW(t, 74.0, 80.0)) { const ph = ((t - 73.8) % 0.7) / 0.7; if (ph < 0.45) hold2(RN); else armSet(RN, 1, 1.6, -0.9, 0.4); } if (inW(t, 82.0, 84.0)) armSet(RN, 1, 2.6, 0.1, 0.6); }
  if (inW(t, 86, TABLE)) { tg = lookSpk("nana", t, t < SMOKEUP ? MOUTHP() : t < 92 ? CHIM().add(V(0, 0.6, 0)) : t < 95.6 ? camPos() : t < 97.2 ? MOUTHP() : GOLD.position.clone()); f = XP(RN, f, t < SMOKEUP ? "hopeful" : t < 95 ? "joy" : t < 97.2 ? "curious" : "touched", 1);
    if (inW(t, 86.8, LIGHT + 0.5)) armSet(RN, 1, 1.4, -1.1, 0.2); if (inW(t, HOOR - 0.2, HOOR + 1.2)) reachUp(RN, t, 0.2); if (inW(t, 96.2, TABLE + 0.3)) hold2(RN); }
  if (atTable(t)) { tg = lookSpk("nana", t, t < 122 ? camPos() : t < 124 ? OPENS.getWorldPosition(V()) : camPos()); f = XP(RN, f, t < 122 ? "joy" : t < 126 ? "touched" : t > 142 && t < 147 ? "laugh" : "joy", 1); if (inW(t, 104.2, 106.0)) armSet(RN, 1, 2.0, -0.5, 0.4); if (inW(t, TRAYT - 0.4, TRAYT + 1.0)) hold2(RN); if (inW(t, 122.0, 124.0)) { armSet(RN, 1, 1.6, -0.6, 1.6); armSet(RN, -1, 1.6, -0.6, 1.6); } }
  if (t > 151.4) { tg = LHP.clone().setY(5); f = XP(RN, f, t < DARK ? "hopeful" : "surprise", 1); }
  if (inW(t, 148.0, 151.0)) waveArm(RN, 1, t + 0.2);
  (RN.P.ears || []).forEach((e) => { const sp = TN.spd(t); const bounce = jumpK("nana", t) >= 0 ? 0.3 * Math.sin(jumpK("nana", t) * PI * 2) : 0; e.rotation.z = -e.userData.s * 0.18 + 0.07 * Math.sin(t * 3 + e.userData.s) + 0.12 * Math.sin(t * 9) * clamp(sp / 1.5); e.rotation.x = -0.15 - 0.12 * clamp(sp / 1.5) + bounce; });
  finishFace(nana, RN, f, tg, t, 5); RN.secondary(t, nanaPose); }
function animBlu(t) { let { tk, tg } = common("blu", blu, RU, TU, bluPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 6) };
  if (t < 33.8) { tg = lookSpk("blu", t, t < BLAST + 0.6 && t > 15 ? MOUTHP() : camPos()); f = XP(RU, f, t < 15 ? "joy" : t < BLAST ? "curious" : t < 24 ? "fear" : "laugh", 1); if (inW(t, BLAST, BLAST + 0.8)) blu.rotation.z = 0.5 * Math.sin(seg(t, BLAST, BLAST + 0.8) * PI); cough(RU, t, 20.8); }
  if (inW(t, 33.8, 70)) { tg = lookSpk("blu", t, t < 38.4 ? MOUTHP() : t < POOF ? SACKS[0].position.clone() : t > 53.6 && t < 62.6 ? CHIM() : camPos()); f = XP(RU, f, t < 36 ? "determined" : t < 38.4 ? "joy" : t < POOF ? "fear" : t < 47 ? "laugh" : t < 53 ? "sad" : t < 63 ? "touched" : "joy", 1);
    if (inW(t, 35.0, POOF)) { clawUpR(RU, 1, 0.55, 0.2); } if (inW(t, 38.4, POOF)) blu.rotation.z = 0.25 * Math.sin(t * 18) * seg(t, 38.4, 39.0); if (inW(t, POOF, POOF + 0.8)) blu.rotation.z = -0.6 * Math.sin(seg(t, POOF, POOF + 0.8) * PI);
    if (inW(t, 63.0, 65.6)) { clawUpR(RU, 1, 0.8, 0.1); } }
  if (inW(t, 70, 86)) { tg = t < 75.6 ? CHIM() : t < 78 ? camPos() : CHIM(); f = XP(RU, f, t < 75.6 ? "determined" : t < 76.6 ? "surprise" : t < 78.4 ? "embarrassed" : "joy", 1); if (inW(t, 75.6, 76.6)) { const u = seg(t, 75.6, 76.6); blu.rotation.z = Math.sin(u * PI) * 1.1; blu.position.y += Math.sin(u * PI) * 0.15; } if (inW(t, 76.6, 78.2)) blu.rotation.y += 0.6 * Math.sin((t - 76.6) * 9) * (1 - seg(t, 76.6, 78.2)); }
  if (inW(t, 86, TABLE)) { tg = lookSpk("blu", t, t < SMOKEUP ? OVM.clone().setY(0.5) : t < 92 ? CHIM().add(V(0, 0.6, 0)) : t > GOLDT ? GOLD.position.clone() : camPos()); f = XP(RU, f, t < SMOKEUP ? "nervous" : "joy", 1); if (inW(t, 98.8, 100.6)) { clawUpR(RU, 1, 1, 0.3); clawUpR(RU, -1, 1, -0.3); } }
  if (atTable(t)) { tg = lookSpk("blu", t, t < 118.6 ? GOLD.position.clone() : t < 122 ? CHIM().add(V(0, 0.9, 0)) : camPos()); f = XP(RU, f, t > 142 && t < 148 ? "laugh" : "joy", 1); if (inW(t, 106, 112)) munch(f, t, 0.5); if (inW(t, 118.8, 121.0)) clawUpR(RU, 1, 0.9, 0.2); if (inW(t, 146.0, 148.0)) { clawUpR(RU, 1, 1, 0.3 * Math.sin(t * 9)); clawUpR(RU, -1, 1, -0.3 * Math.sin(t * 9)); } }
  if (t > 151.4) { tg = LHP.clone().setY(5); f = XP(RU, f, t < DARK ? "curious" : "surprise", 1); if (inW(t, 151.6, 153.4)) clawUpR(RU, 1, 0.9, 0.2); }
  if (inW(t, 148.0, 151.0)) { clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 10)); clawUpR(RU, -1, 1, -0.4 * Math.sin(t * 10)); }
  finishFace(blu, RU, f, tg, t, 6); RU.secondary(t, bluPose); }

/* @@PARTICLES */
let confettiAt = []; let confettiCenter = [];
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#e3d6b4", 8, 0.8, 0.025, 0.45, 0.35, 2); });
burst(RT[7] + 0.5, CHTOP(8), "#ffe86a", 20, 1.0, 0.03, 0.8, 0.8, 1);
burst(78.5, PERCH(), "#ffd84a", 14, 0.7, 0.025, 0.6, 0.6, 1);
burst(FLIP + 0.3, OPENS.getWorldPosition(V()), "#7ae05a", 16, 0.8, 0.025, 0.6, 0.6, 1);
/* smoke + steam (EP11 upgrade) */
{ const SMK = OVEN.localToWorld(V(0, 0.55, 0.5)); const out = V(MD.x, 0, MD.z);
  SM.emitter({ t0: -3, t1: 11.5, at: () => SMK, rate: 14, color: "#5e585c", size: [0.1, 0.75], life: 3.2, rise: 0.45, spread: 0.05, wind: out.clone().multiplyScalar(0.1), alpha: 0.5 });
  SM.emitter({ t0: 15.2, t1: BLAST, at: () => SMK, rate: 20, color: "#4a4448", size: [0.1, 0.8], life: 2.6, rise: 0.5, spread: 0.05, wind: out.clone().multiplyScalar(0.15), alpha: 0.6 });
  SM.puff(BLAST, SMK.clone().addScaledVector(out, 0.3), { n: 220, color: "#3a3538", size: [0.3, 1.6], life: 3.0, speed: 2.6, rise: 0.15, alpha: 0.75 });
  SM.puff(BLAST + 0.15, SMK.clone().addScaledVector(out, 0.9), { n: 90, color: "#4a4448", size: [0.4, 1.8], life: 2.6, speed: 2.0, rise: 0.1, alpha: 0.6 });
  SM.emitter({ t0: BLAST + 1.5, t1: 27.5, at: () => M_(-3.2, 1.6).setY(surf9(M_(-3.2, 1.6)) + 0.5), rate: 5, color: "#5a5458", size: [0.6, 1.8], life: 4.0, rise: 0.05, spread: 0.9, wind: V(0.05, 0, 0.02), alpha: 0.25 });
  /* the sucker pulls the soot into the nozzle */
  SM.emitter({ t0: 30.4, t1: 37.6, at: () => SMK, rate: 4, color: "#4a4448", size: [0.12, 0.6], life: 2.5, rise: 0.35, spread: 0.05, wind: out.clone().multiplyScalar(0.1), alpha: 0.5 });
  SM.emitter({ t0: 37.7, t1: 38.5, at: () => SMK, rate: 40, color: "#3a3438", size: [0.15, 0.08], life: 0.5, rise: 0, spread: 0.03, wind: V(0, 0, 0), alpha: 0.85, shape: (age) => { const n = M_(-3.32, 1.62); n.y = SMK.y - 0.05; return n.sub(SMK).multiplyScalar(ss(Math.min(1, age / 0.5))); } });
  const BOXP = M_(-2.75, 3.3).setY(surf9(M_(-2.75, 3.3)) + 0.3);
  SM.puff(POOF, BOXP, { n: 200, color: "#fffaf2", size: [0.3, 1.5], life: 2.4, speed: 2.2, rise: 0.12, alpha: 0.8 });
  SM.puff(POOF + 0.2, BOXP.clone().addScaledVector(out, -0.6), { n: 70, color: "#ffffff", size: [0.3, 1.4], life: 2.2, speed: 1.6, rise: 0.1, alpha: 0.6 });
  /* everybody shakes the flour off */
  Object.keys(SP).forEach((who, i) => { const q = poseOf(who)(SHAKE); SM.puff(SHAKE + 0.1 * i, V(q.x, q.y + 0.4, q.z), { n: 22, color: "#fffaf2", size: [0.15, 0.7], life: 1.6, speed: 0.9, rise: 0.2, alpha: 0.8 }); });
  /* the new chimney works: clean smoke curls up and drifts */
  SM.emitter({ t0: HEART + 2.2, t1: 147.4, at: () => CHTOP(8).add(V(0, 0.05, 0)), rate: 12, color: "#f2eee8", size: [0.15, 1.25], life: 4.5, rise: 0.6, spread: 0.05, wind: V(MS.x * 0.18, 0, MS.z * 0.18), alpha: 0.75 });
  SM.emitter({ t0: 150.5, t1: 163, at: () => CHTOP(8).add(V(0, 0.05, 0)), rate: 12, color: "#f2eee8", size: [0.15, 1.25], life: 4.5, rise: 0.6, spread: 0.05, wind: V(MS.x * 0.18, 0, MS.z * 0.18), alpha: 0.75 });
  SM.emitter({ t0: SMOKEUP, t1: HEART - 0.6, at: () => CHTOP(8).add(V(0, 0.05, 0)), rate: 12, color: "#f2eee8", size: [0.15, 1.25], life: 4.5, rise: 0.6, spread: 0.05, wind: V(MS.x * 0.18, 0, MS.z * 0.18), alpha: 0.75 });
  /* steam from the golden loaf */
  SM.puff(GOLDT, MOUTHP().addScaledVector(out, 0.1), { n: 30, color: "#ffffff", size: [0.1, 0.6], life: 1.6, speed: 0.5, rise: 0.5, alpha: 0.7 });
  SM.emitter({ t0: TABLE, t1: 113, at: () => TABTOP(0.0, 0.02).add(V(0, 0.12, 0)), rate: 5, color: "#ffffff", size: [0.04, 0.3], life: 1.6, rise: 0.35, spread: 0.03, wind: V(0, 0, 0), alpha: 0.45 });
  /* "even the smoke looks happy": a heart rises from the chimney (and again for the group shot) */
  const heart = (sc) => (age, i) => { const s = hash(i * 1.7) * PI * 2; const x = 16 * Math.pow(Math.sin(s), 3), y = 13 * Math.cos(s) - 5 * Math.cos(2 * s) - 2 * Math.cos(3 * s) - Math.cos(4 * s); const k = sc * ss(Math.min(1, age / 0.8)); return V(MS.x * x * k, y * k + 0.6 * Math.min(1, age), MS.z * x * k); };
  SM.emitter({ t0: HEART, t1: HEART + 0.4, at: () => CHTOP(8).add(V(0, 0.1, 0)), rate: 420, color: "#ffe4ee", size: [0.12, 0.3], life: 3.4, rise: 0.25, spread: 0.01, wind: V(0, 0, 0), alpha: 0.85, shape: heart(0.04) });
  SM.emitter({ t0: 147.6, t1: 148.0, at: () => CHTOP(8).add(V(0, 0.1, 0)), rate: 420, color: "#ffe4ee", size: [0.12, 0.3], life: 4.0, rise: 0.25, spread: 0.01, wind: V(0, 0, 0), alpha: 0.85, shape: heart(0.04) }); }

/* @@SHOTS */
const CM = (a, b, h, la, lb, lh, fov = 34) => C(My(a, b, h), My(la, lb, lh), fov);
const CW = (p, l, fov) => C(p, l, fov);
const MVm = (A, B, fov, e) => (u, t, d) => { const k = (CINE.ease[e || "io"])(Math.min(1, u / d)); return C(lerpV(My(A[0], A[1], A[2]), My(B[0], B[1], B[2]), k), lerpV(My(A[3], A[4], A[5]), My(B[3], B[4], B[5]), k), fov); };
const atC = (c, d = 1.5, side = 0, dy = 0.04, fov = 30) => () => { const hp = headPos(c); const p = hp.clone().addScaledVector(V(MD.x, 0, MD.z).normalize(), d).addScaledVector(V(MS.x, 0, MS.z).normalize(), side); p.y += dy; return CW(p, hp, fov); };
const faceC = (c, d, h, lh, fov = 30, side = 0) => () => { const ry = c.rotation.y; const f = V(Math.sin(ry), 0, Math.cos(ry)); const s = V(f.z, 0, -f.x);
  const hp = headPos(c); const p = hp.clone().addScaledVector(f, d * 1.9).addScaledVector(s, side * 1.6); p.y = c.position.y + h; return CW(p, V(hp.x, c.position.y + lh, hp.z), fov); };
const SHOTS = [
  [0, () => CM(-2.45, 1.55, 0.8, -3.6, 1.75, 0.62, 36)],
  [1.6, MVm([-2.2, 1.2, 0.8, -3.9, 1.7, 0.7], [-1.8, 1.0, 1.0, -4.0, 1.8, 0.9], 44)],
  [LOGO0, MVm([-0.4, 0.4, 2.2, -4.6, 2.4, 1.0], [-0.7, 0.6, 2.0, -4.6, 2.4, 1.0], 48, "out")],
  [LOGO0 + 3.0, faceC(nana, 0.8, 0.65, 0.66, 32, 0.1)],
  [6.2, () => CM(-2.3, 0.95, 0.6, -3.35, 1.55, 0.5, 36)],
  [9.0, faceC(nana, 0.85, 0.66, 0.66, 32, -0.2)],
  [12.6, faceC(bob, 0.8, 0.6, 0.6, 30, 0.12)],
  [13.6, () => CM(-3.1, -0.55, 0.85, -3.8, 0.8, 0.45, 42)],
  [15.4, faceC(lili, 0.85, 0.62, 0.62, 32, 0.2)],
  [16.6, () => CM(-3.25, 1.8, 0.75, -3.6, 1.2, 0.5, 52)],
  [18.4, () => CM(-1.3, 1.6, 0.85, -3.5, 1.6, 0.65, 48)],
  [20.4, faceC(pip, 0.7, 0.45, 0.42, 30, 0.12)],
  [22.6, () => CW(My(-2.2, 0.45, 0.55), headPos(bob), 34)],
  [25.4, () => CM(-1.4, 1.6, 0.75, -3.3, 1.6, 0.5, 42)],
  [26.4, faceC(nana, 0.85, 0.66, 0.66, 32, 0.15)],
  [28.2, () => CM(-2.0, 3.0, 0.8, -3.4, 4.4, 0.5, 44)],
  [30.6, faceC(lili, 0.85, 0.62, 0.62, 32, 0.25)],
  [34.2, () => CM(-2.5, 1.3, 1.5, -3.45, 1.65, 0.4, 36)],
  [36.4, () => CM(-2.0, 3.3, 1.2, -3.3, 2.0, 0.4, 44)],
  [37.6, faceC(lili, 0.8, 0.6, 0.6, 30, -0.2)],
  [38.4, () => CM(-1.7, 3.4, 1.2, -3.2, 2.3, 0.4, 48)],
  [40.8, faceC(klik, 0.8, 0.5, 0.5, 32, 0.15)],
  [43.2, faceC(bob, 0.8, 0.6, 0.6, 30, 0.15)],
  [45.6, () => CM(-1.4, 1.7, 0.8, -3.2, 1.8, 0.5, 44)],
  [49.8, faceC(lili, 0.85, 0.62, 0.62, 32, 0.15)],
  [53.2, faceC(pip, 0.7, 0.45, 0.45, 30, 0.3)],
  [55.8, () => CW(My(-3.4, 0.95, 0.5), CHTOP(0).add(V(0, 0.15, 0)), 40)],
  [57.8, faceC(pip, 0.7, 0.45, 0.45, 30, 0.15)],
  [60.4, () => { const n = CHTOP(0); return CW(n.clone().add(V(MD.x * 0.75 + MS.x * 0.2, 0.18, MD.z * 0.75 + MS.z * 0.2)), n.clone().add(V(0, 0.04, 0)), 30); }],
  [62.8, faceC(blu, 0.8, 0.5, 0.45, 32, 0.15)],
  [65.8, faceC(bob, 0.8, 0.6, 0.6, 30, -0.12)],
  [69.4, () => CM(-1.4, 1.6, 0.8, -3.3, 1.6, 0.55, 44)],
  [70.6, () => CM(-4.0, -1.1, 0.8, -3.45, -0.25, 0.6, 38)],
  [72.4, () => CW(My(-4.95, 0.8, 0.75), My(-4.6, 1.5, 0.85), 40)],
  [74.2, MVm([-3.0, 1.0, 0.9, -4.1, 1.75, 1.0], [-3.0, 1.0, 1.1, -4.1, 1.75, 1.4], 42)],
  [75.4, () => CM(-2.1, 1.3, 0.6, -3.3, 1.85, 0.4, 36)],
  [76.8, () => CW(My(-3.3, -0.95, 0.75), headPos(klik), 38)],
  [78.2, () => CW(My(-3.0, -1.0, 0.9), PERCH(), 34)],
  [80.0, MVm([-1.8, 1.4, 0.6, -4.2, 1.5, 1.0], [-1.9, 1.4, 0.7, -4.2, 1.5, 2.2], 42)],
  [82.0, atC(nana, 1.5, 0.4, 0.05, 32)],
  [85.8, faceC(bob, 0.8, 0.6, 0.6, 30, 0.12)],
  [86.8, () => CW(My(-4.0, 1.3, 1.25), headPos(nana).add(V(0, -0.15, 0)), 40)],
  [88.4, () => CW(My(-2.0, 1.4, 0.9), CHTOP(8).add(V(0, 0.5, 0)), 44)],
  [91.6, faceC(pip, 0.7, 0.45, 0.45, 30, 0.12)],
  [92.6, () => CM(-1.2, 1.6, 0.85, -3.3, 1.7, 0.7, 48)],
  [94.8, faceC(nana, 0.85, 0.66, 0.66, 32, 0.2)],
  [95.8, () => CW(My(-4.0, 1.25, 1.25), headPos(nana).add(V(0, -0.2, 0)), 42)],
  [98.6, faceC(blu, 0.8, 0.5, 0.45, 32, -0.15)],
  [100.8, faceC(klik, 0.8, 0.5, 0.5, 32, 0.15)],
  [103.6, () => CM(-2.3, 3.2, 0.8, -4.2, 3.4, 0.6, 40)],
  [106.0, (u, t) => { const a = 0.18 * (t - 106); return CW(My(-2.2 + 0.4 * Math.sin(a), 3.5 + 1.2 * Math.sin(a * 0.7), 0.9), My(-4.2, 3.5, 0.55), 44); }],
  [109.4, atC(klik, 1.4, 0.1, 0.05, 30)],
  [111.8, atC(bob, 1.5, 0.1, 0.03, 30)],
  [115.4, () => CW(My(-2.9, -0.75, 0.95), PERCH().add(V(0, 0.05, 0)), 32)],
  [118.6, atC(blu, 1.4, 0.1, 0.06, 32)],
  [119.8, () => CW(My(-1.6, 1.4, 1.3), CHTOP(8).add(V(0, 0.8, 0)), 40)],
  [121.8, atC(nana, 1.5, -0.1, 0.03, 30)],
  [123.4, () => CW(My(-3.6, 3.6, 1.1), OPENS.getWorldPosition(V()), 34)],
  [125.8, atC(klik, 1.6, 0.1, 0.08, 34)],
  [129.6, atC(nana, 1.7, 0.1, 0.0, 32)],
  [133.2, atC(lili, 1.6, 0.15, 0.03, 32)],
  [136.2, atC(klik, 1.4, -0.1, 0.06, 32)],
  [139.4, atC(bob, 1.5, 0.12, 0.08, 30)],
  [142.4, atC(pip, 1.3, -0.1, 0.05, 30)],
  [144.2, atC(bob, 1.6, -0.12, 0.08, 32)],
  [145.8, atC(blu, 1.4, 0.1, 0.06, 32)],
  [148.0, MVm([-2.0, 3.5, 0.75, -4.3, 3.5, 0.75], [-1.8, 3.5, 0.9, -4.3, 3.5, 1.1], 50)],
  [151.4, atC(blu, 1.4, 0.1, 0.06, 32)],
  [153.0, () => CW(My(-1.6, 2.2, 3.2), LHP.clone().setY(SEA_Y + 3.0), 20)],
  [ENDC, (u) => CM(-1.6, 3.4, 1.0 + u * 0.05, -4.3, 3.5, 1.2, 52)],
];
SHOTS.forEach((s, i) => { const f = s[1], d = (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : DUR) - s[0]; s[1] = (u, t) => f(u, t, d); });
/* @@OVERLAY */
SPEAK_COL.pip = "#e0a870"; SPEAK_COL.nana = "#ff9ab8"; SPEAK_COL.blu = "#5aa8ff";
function overlay(t) { const g = g2, s = W / 1920;
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(7.5, "CRUNCH!", BURNT.position.clone().add(V(0, 0.3, 0)), "#c8a070", 0.08, 80);
  pop(BLAST, "FOOMP!", MOUTHP().add(V(0, 0.6, 0)), "#ff8a5a", 0.1, 110);
  pop(PLONKS[0], "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", -0.08, 80);
  pop(POOF, "POOF!", M_(-2.75, 3.3).setY(1.0), "#ffffff", -0.06, 110);
  pop(60.7, "peep!", CHTOP(0).add(V(0, 0.25, 0)), "#ffd84a", 0.1, 60);
  pop(PLONKS[1], "PLONK!", headPos(bob).add(V(0, 0.45, 0)), "#ffd23a", 0.08, 80);
  if (t > LOGO0 && t < LOGO0 + 3.0) { g.save(); g.globalAlpha = seg(t, LOGO0 + 1.0, LOGO0 + 1.3) * (1 - seg(t, LOGO0 + 2.5, LOGO0 + 2.9)); text(g, "Episode 11:  Nana's Bakery", W / 2, H * 0.68, 60 * s, "#ffd890", { sc: back(seg(t, LOGO0 + 1.0, LOGO0 + 1.3)) }); g.restore(); }
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "Next time: The Dark Lighthouse!", W / 2, H * 0.64, 70 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "Everyone needs a cozy home!", W / 2, H * 0.75, 48 * s, "#ffd890"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp11.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

/* @@RENDER */
let T_NOW = 0;
function renderAt(t) { T_NOW = t; t_ = t;
  const sh = shot(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  setProps(t); animBob(t); animLili(t); animKlik(t); animPip(t); animNana(t); animBlu(t); setProps(t); WV.update(t); setParticles(t);
  WV.clouds.forEach((c, i) => { c.position.x = c.userData.x0 + Math.sin(t * 0.02 + i) * 6 + t * 0.08; });
  const s2 = shot(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); LOOKC = s2.look.clone();
  NK.update(t, { dusk: duskK(t), night: nightK(t) }, camera, sh.look); NK.setWindows(duskK(t) * 0.8); FF.update(t, 0, groundH); FF2.update(t, 0, groundH); WD.update(t, windK(t), camera); TUFT8.visible = true;
  FW.update(t, camera, H); SM.update(t, camera, H, new THREE.Color(1, 1, 1).lerp(new THREE.Color("#ffc890"), duskK(t)));
  const far = sh.pos.distanceTo(sh.look) > 25; WV.focus(far ? sh.look.clone() : sh.look); WV.sun.shadow.camera.left = WV.sun.shadow.camera.bottom = far ? -40 : -9; WV.sun.shadow.camera.right = WV.sun.shadow.camera.top = far ? 40 : 9; WV.sun.shadow.camera.updateProjectionMatrix();
  const ap = s2.fov <= 30 ? 0.03 : s2.fov <= 36 ? 0.022 : s2.fov <= 44 ? 0.012 : 0.005;
  const LT = t > LOGO0 && t < LOGO0 + 3.0;
  CINE.render(scene, camera, { focus: CINE.focusOn(camera, s2.look), aperture: LT || far ? 0 : ap, maxBlur: 0.012 });
  if (LOGO && (LT || t > ENDC)) { const lt = LT ? t - LOGO0 : t - ENDC; const a = LT ? 1 - ss(seg(t, LOGO0 + 2.4, LOGO0 + 3.0)) : 1; LOGO.update(lt, a, t > ENDC ? seg(t, ENDC, ENDC + 0.5) : 0.25 * Math.min(seg(t, LOGO0, LOGO0 + 0.4), 1 - seg(t, LOGO0 + 2.4, LOGO0 + 3.0))); LOGO.camera.aspect = W / H; LOGO.camera.updateProjectionMatrix();
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(LOGO.scene, LOGO.camera); renderer.autoClear = true; }
  g2.filter = "saturate(1.15) contrast(1.05)"; g2.drawImage(renderer.domElement, 0, 0); g2.filter = "none";
  const vg = g2.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, H * 1.05); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, `rgba(20,10,40,${0.25 + 0.1 * duskK(t)})`); g2.fillStyle = vg; g2.fillRect(0, 0, W, H);
  overlay(t);
}
window.renderAt = renderAt; window.DUR = DUR; window.__D = { groundH, WV, Hp, scene, bob, lili, klik, pip, nana, blu, camera, SB, Mp, toM, SM, OVEN, BG };
const projX = (p) => { p.project(camera); return p.z < 1 && Math.abs(p.x) < 1.15 ? p.x : null; };
window.panAt = (w, t) => { renderAt(t); return projX(headPos(who2c[w])); };
window.panPt = (a, b, h, t) => { renderAt(t); return projX(My(a, b, h)); };
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
