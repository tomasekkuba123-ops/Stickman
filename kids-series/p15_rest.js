/* @@MOTION */
function surfaceY(p) { return surf9(p); }
const M_ = (a, b) => Mp(a, b);
const T2 = (t, p, f) => [t, p, f];
const AUD = Lp(0, 3.4, 0.6);
/* timeline */
const CLIMB = 21.2, WOB = 24.4, FALL = 26.4, PLONK1 = 27.4, KBUNCH = 34.6, KTIE = 37.6, LIFTK = 39.0, DROP = 42.6, GRABK = 45.6, LETGO = 46.0, LANDK = 47.4, ATT3 = 62.8, RISE1 = 63.6, RISE2 = 66.4, TOPT = 69.6, TIE1 = 70.0, TIE2 = 72.0, HIDE0 = 76.6, PIPIN = 75.6, PIPAT = 84.0, SURP = 88.5, PARTY = 90.8, BLOW = 111.4, BIGB = 124.6, POP2 = 130.8, PLONK2 = 130.9, DANCE = 138.6, MAPT = 153.2;
const SPOT = { klik: Lp(-2.0, 0.95), lili: Lp(-0.95, 0.75), bob: Lp(0.95, 0.7), nana: Lp(2.0, 0.95), pip: Lp(7.5, -2.6), blu: Lp(2.9, 1.6) };
const HIDE = { lili: Lp(-0.95, 0.62), bob: Lp(0.95, 0.6), klik: Lp(-0.3, 0.55), nana: Lp(0.35, 0.62), blu: Lp(2.55, 0.68) };
const PTY = { pip: Lp(0, -0.78), nana: Lp(-0.75, -0.9), blu: Lp(1.15, -0.62), lili: Lp(-1.32, -0.3), bob: Lp(1.32, -0.28), klik: Lp(-1.3, 0.5) };
const TOPIP = (w) => Lp(HIDE[w] ? (HIDE[w].clone().sub(LP).dot(RT13)) : 0, -4);
const hideK = (w, i) => [T2(HIDE0 + 0.2 * i, null, AUD), T2(HIDE0 + 1.6 + 0.2 * i, HIDE[w], TOPIP(w)), T2(SURP + 1.2, HIDE[w], TOPIP(w)), T2(PARTY + 0.25 * i, HIDE[w], PTY.pip), T2(PARTY + 2.0 + 0.25 * i, PTY[w], AUD)];
const fill = (keys) => { for (let i = 0; i < keys.length; i++) if (!keys[i][1]) keys[i][1] = keys[i - 1][1]; return keys; };
const bobKeys = keyTrack(fill([T2(0, SPOT.bob, AUD), T2(19.6, SPOT.bob, AUD), T2(CLIMB, CRATEP, AUD), T2(FALL, CRATEP, AUD), T2(PLONK1, Lp(-1.75, -0.05), AUD), T2(31.4, Lp(-1.75, -0.05), AUD), T2(32.8, SPOT.bob, AUD), T2(ATT3, SPOT.bob, AUD), T2(RISE1, Lp(-1.5, 1.35), AUD), T2(RISE2, Lp(-1.55, -0.12), AUD), T2(TIE1 + 0.6, Lp(-1.55, -0.12), AUD), T2(72.6, SPOT.bob, AUD), ...hideK("bob", 0),
  T2(151.0, PTY.bob, AUD), T2(152.8, Lp(-2.0, -0.5), Lp(-2.3, -0.9)), T2(MAPT, Lp(-2.0, -0.5), Lp(-2.3, -0.9)), T2(MAPT + 0.6, Lp(-2.0, -0.5), AUD)]));
const liliKeys = keyTrack(fill([T2(0, SPOT.lili, AUD), ...hideK("lili", 1)]));
const klikKeys = keyTrack(fill([T2(0, SPOT.klik, AUD), T2(32.6, SPOT.klik, AUD), T2(34.2, Lp(-2.0, -0.5), Lp(-2.3, -0.9)), T2(KBUNCH + 0.4, Lp(-2.0, -0.5), Lp(-2.3, -0.9)), T2(KTIE - 0.2, Lp(-0.6, 0.95), AUD), T2(LANDK + 0.2, Lp(-0.6, 0.95), AUD), T2(49.0, SPOT.klik, AUD), ...hideK("klik", 2)]));
const nanaKeys = keyTrack(fill([T2(0, SPOT.nana, AUD), T2(ATT3, SPOT.nana, AUD), T2(RISE1, Lp(1.5, 1.35), AUD), T2(RISE2, Lp(1.55, -0.12), AUD), T2(TIE2 + 0.6, Lp(1.55, -0.12), AUD), T2(74.0, SPOT.nana, AUD), ...hideK("nana", 3)]));
const bluKeys = keyTrack(fill([T2(0, SPOT.blu, AUD), T2(44.0, SPOT.blu, AUD), T2(45.3, Lp(-0.5, 1.15), AUD), T2(47.8, Lp(-0.5, 1.15), AUD), T2(49.4, SPOT.blu, AUD), T2(51.4, SPOT.blu, Lp(8, -3)), T2(54.6, SPOT.blu, Lp(8, -3)), T2(55.2, SPOT.blu, AUD),
  T2(66.0, SPOT.blu, AUD), T2(67.4, Lp(0, 1.05), AUD), T2(69.2, Lp(-1.9, -0.32), poleBase(-1)), T2(70.3, Lp(-1.9, -0.32), poleBase(-1)), T2(71.0, Lp(0, -1.0), poleBase(1)), T2(71.8, Lp(1.9, -0.32), poleBase(1)), T2(72.5, Lp(1.9, -0.32), poleBase(1)), T2(74.6, SPOT.blu, AUD), ...hideK("blu", 4)]));
const pipKeys = keyTrack([T2(0, SPOT.pip, Lp(0, -1.45)), T2(PIPIN + 0.4, SPOT.pip, Lp(0, -1.45)), T2(PIPAT, Lp(0, -1.45), Lp(0, 1)), T2(PARTY + 0.6, Lp(0, -1.45), Lp(0, 1)), T2(PARTY + 2.2, Lp(0, -1.0), AUD), T2(PARTY + 2.35, Lp(0, -1.0), AUD), T2(PARTY + 2.7, PTY.pip, AUD)]);
const posFn = { bob: bobKeys, lili: liliKeys, klik: klikKeys, pip: pipKeys, nana: nanaKeys, blu: bluKeys };
const HZ = 20, NS = DUR * HZ + 2;
@@BUILDTABLES
const TB = buildTables(bobKeys, 0.42), TL = buildTables(liliKeys, 0.55), TK = buildTables(klikKeys, 0.32), TP = buildTables(pipKeys, 0.26), TN = buildTables(nanaKeys, 0.42), TU = buildTables(bluKeys, 0.32);
const tabs = { bob: TB, lili: TL, klik: TK, pip: TP, nana: TN, blu: TU };
const danceJ = (o) => { const a = []; for (let k = 0; k < 9; k++) a.push([DANCE + o + k * 0.82, 0.42, 0.16]); return a; };
const JUMPS = { bob: [[CLIMB - 0.05, 0.4, 0.25], [22.55, 0.4, 0.25], [23.95, 0.4, 0.25], [SURP, 0.55, 0.45], [MAPT + 0.6, 0.4, 0.15], ...danceJ(0)], lili: [[73.4, 0.45, 0.22], [SURP + 0.05, 0.6, 0.5], [116.4, 0.4, 0.15], ...danceJ(0.2)],
  klik: [[32.6, 0.4, 0.2], [SURP + 0.1, 0.55, 0.45], [113.6, 0.4, 0.15], ...danceJ(0.4)], pip: [[98.6, 0.45, 0.18], [BLOW + 1.0, 0.45, 0.2], [150.2, 0.45, 0.2], ...danceJ(0.1)], nana: [[SURP + 0.05, 0.55, 0.45], [102.6, 0.4, 0.12], ...danceJ(0.3)],
  blu: [[0.6, 0.4, 0.2], [GRABK - 0.1, 0.6, 0.75], [51.8, 0.4, 0.2], [SURP + 0.15, 0.55, 0.45], [95.6, 0.45, 0.2], ...danceJ(0.5)] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const tiptoe = (t) => inW(t, HIDE0, HIDE0 + 1.8);
const climbY = (t) => t < CLIMB ? 0 : t < FALL ? 0.4 * (ss(seg(t, CLIMB, CLIMB + 0.35)) + ss(seg(t, 22.6, 22.95)) + ss(seg(t, 24.0, 24.35))) : t < PLONK1 ? 1.2 * (1 - seg(t, FALL, PLONK1)) + Math.sin(seg(t, FALL, PLONK1) * PI) * 0.45 - 0.0 : t < PLONK1 + 0.3 ? Math.sin(seg(t, PLONK1, PLONK1 + 0.3) * PI) * 0.12 : 0;
const flyK = (t) => 1.7 * ss(seg(t, LIFTK, 43.6)) * (1 - ss(seg(t, GRABK + 0.2, LANDK))) + (inW(t, LIFTK, LANDK) ? 0.06 * Math.sin(t * 3.1) : 0);
const yOff = { bob: climbY, klik: flyK, lili: () => 0, nana: () => 0, blu: (t) => (inW(t, GRABK + 0.2, LANDK) ? 0.45 * (1 - ss(seg(t, GRABK + 0.2, LANDK))) : 0), pip: (t) => 0.355 * ss(seg(t, PARTY + 2.3, PARTY + 2.7)) + (inW(t, PARTY + 2.3, PARTY + 2.7) ? Math.sin(seg(t, PARTY + 2.3, PARTY + 2.7) * PI) * 0.2 : 0) };
const poseOf = (who) => (t) => { const r = posFn[who](t); return { x: r.p.x, y: surfaceY(r.p) + jumpY(who, t) + yOff[who](t), z: r.p.z, ry: tabs[who].ry(t) }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik"), pipPose = poseOf("pip"), nanaPose = poseOf("nana"), bluPose = poseOf("blu");

/* @@PROPS */
who2c.pip = pip; who2c.nana = nana; who2c.blu = blu;
const hand = (rig, side) => { const a = (side > 0 ? rig.P.armL || rig.P.clawL : rig.P.armR || rig.P.clawR); const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const hands = (rig) => hand(rig, 1).add(hand(rig, -1)).multiplyScalar(0.5);
const windK = (t) => 0.12 + 0.05 * Math.sin(t * 0.3);
const WIND15 = V(0.25, 0, 0.1);
/* banner corners in attempt 3 */
const LIE = (s) => Lp(s * 1.5, 1.62, 0.02);
const cornerAt = (s, t) => { const a = LIE(s).add(V(0, 0.3, 0)); const mid = Lp(s * 1.5, s < 0 ? 1.35 : 1.35, 1.25); const top = poleTop(s); if (t < RISE1) return lerpV(LIE(s), a, ss(seg(t, ATT3 + 0.4, RISE1))); if (t < RISE2) return lerpV(a, Lp(s * 1.55, -0.12, 1.3), ss(seg(t, RISE1, RISE2))); return lerpV(Lp(s * 1.55, -0.12, 1.3), top, ss(seg(t, RISE2, TOPT))); };
/* balloons: three on each pole top, Klik's bunch, two on each banner corner, Bob's big one */
const POLEB = []; [-1, 1].forEach((s) => [0, 1, 2].forEach((k) => POLEB.push(BL.add({ color: BCOL[(k + (s > 0 ? 3 : 0)) % 6], r: 0.15, len: 0.35 + 0.12 * k, seed: 10 + k + (s > 0 ? 5 : 0), lag: 0, anchor: () => poleTop(s).add(V(0, 0.08, 0)) }))));
const KB = [0, 1, 2, 3].map((k) => BL.add({ color: BCOL[(k + 1) % 6], r: 0.2, len: 0.75 + 0.12 * k, seed: 20 + k, lag: 0.3, show: (t) => t > KBUNCH && t < 60, anchor: (t) => hand(RK, 1).add(V(0, 0.05, 0)),
  free: (t) => (t > LETGO ? hand(RK, 1).clone().setY(0).add(V(0, 0, 0)).add(V(0.4 * (t - LETGO) + (k - 1.5) * 0.25, 2.6 + 1.6 * (t - LETGO) + 0.15 * k, 0.2 * (t - LETGO))).add(V(0, 0, 0)).setY(groundH(LP.x, LP.z) + 2.6 + 1.4 * (t - LETGO) + 0.15 * k) : null), anchorWhenFree: false }));
const CB = []; [-1, 1].forEach((s) => [0, 1].forEach((k) => CB.push(BL.add({ color: BCOL[(k * 2 + (s > 0 ? 1 : 4)) % 6], r: 0.17, len: 0.5 + 0.15 * k, seed: 30 + k + (s > 0 ? 3 : 0), lag: 0.2, show: (t) => t > ATT3 + 0.3, anchor: (t) => cornerAt(s, t) }))));
const BIG = BL.add({ color: "#ff5a7a", r: 0.12, len: 0.05, seed: 40, lag: 0, popAt: POP2, show: (t) => t > BIGB - 0.4 && t < POP2 + 1, anchor: (t) => headPos(bob).add(TOA(bob)().setY(0).normalize().multiplyScalar(0.17)).add(V(0, -0.07, 0)), anchorWhenFree: true, free: (t) => headPos(bob).add(TOA(bob)().setY(0).normalize().multiplyScalar(0.2 + BIG.r * 1.05)).add(V(0, -0.02 + BIG.r * 0.4, 0)) });
const HOLDS = [-1, 1].map(() => { const m = mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(), V(0, 1, 0)), 6, 0.004, 4), mat("#f4f0e8", 0.7)); scene.add(m); return m; });
const TIES = [-1, 1].map(() => { const m = mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(), V(0, 1, 0)), 6, 0.008, 5), mat("#e8d4a0", 0.8)); scene.add(m); return m; });
const tube = (m, a, b, r, sag = 0.05) => { const mid = lerpV(a, b, 0.5); mid.y -= sag; m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 8, r, 5); };
function setProps(t) {
  bob.updateMatrixWorld(true); lili.updateMatrixWorld(true); klik.updateMatrixWorld(true); pip.updateMatrixWorld(true); nana.updateMatrixWorld(true); blu.updateMatrixWorld(true);
  ROWS.forEach((g) => { g.userData.m.scale.set(1, 1, 1); g.position.y = groundH(g.position.x, g.position.z) - 0.005; });
  SPROUTS.forEach((s) => { s.visible = true; s.userData.small.visible = false; s.userData.big.visible = true; s.scale.setScalar(1); });
  { SUN.visible = true; SUN.userData.st.scale.y = 1.25; SUN.userData.st.position.y = 0.625; SUN.userData.head.position.y = 1.25; SUN.userData.head.scale.setScalar(1); SUN.userData.head.rotation.set(-0.25, 0, 0); SUN.userData.petals.forEach((pv) => pv.scale.setScalar(1)); SUN.userData.bud.visible = false; SUN.userData.face.visible = true; SUN.userData.face.scale.setScalar(1); }
  POSTS.forEach((g) => { g.visible = true; g.scale.set(1, 1, 1); g.rotation.z = 0; });
  LANT.forEach((L, i) => { L.G.visible = true; L.G.scale.setScalar(1); L.G.position.copy(i < 5 ? hookPos(i) : logHook()); NK.setLantern(L, 0, t); });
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

  /* banner */
  { let L, R, hang = V(0, -1, 0), sag = 0.06, fl = 0.4; BROLL.visible = false; BANNER.visible = true;
    if (t < KTIE) { BANNER.visible = false; BROLL.visible = true; if (inW(t, 19.6, FALL + 0.15)) { const b = bob.localToWorld(V(0, 0.42, -0.2)); BROLL.position.copy(b); BROLL.rotation.set(0, bob.rotation.y, 0); }
      else if (t >= FALL + 0.15 && t < KTIE - 0.6) { const u = seg(t, FALL + 0.15, FALL + 0.75); const a = bob.localToWorld(V(0, 0.42, -0.2)); const g = Lp(-0.85, 0.45, 0.07); const p = lerpV(t < FALL + 0.75 ? CRATEP.clone().setY(CRATEP.y + 1.5) : g, g, u); p.y += Math.sin(u * PI) * 0.3; BROLL.position.copy(t < FALL + 0.75 ? p : g); BROLL.rotation.set(0, LROT + u * 4, 0); }
      else if (t < KTIE - 0.6) { BROLL.position.copy(Lp(0.4, 1.4, 0.07)); BROLL.rotation.set(0, LROT, 0); }
      else { BROLL.position.copy(hand(RK, -1)); BROLL.rotation.set(0, klik.rotation.y, 0); } }
    else if (t < LANDK + 0.6) { const c = hand(RK, 1).add(V(0, -0.1, 0)); L = c.clone().addScaledVector(RT13, -0.6).add(V(0, -0.2, 0)); R = c.clone().addScaledVector(RT13, 0.6).add(V(0, -0.2, 0)); if (t > LETGO) { const u = ss(seg(t, LETGO, LANDK + 0.6)); L = lerpV(L, LIE(-1), u); R = lerpV(R, LIE(1), u); hang = V(0, -1, 0).lerp(FW13, u); } fl = 1.2; }
    else if (t < ATT3 + 0.4) { L = LIE(-1); R = LIE(1); hang = FW13.clone(); sag = 0; fl = 0.1; }
    else { L = cornerAt(-1, t); R = cornerAt(1, t); const u = ss(seg(t, ATT3 + 0.4, RISE1 + 0.8)); hang = FW13.clone().lerp(V(0, -1, 0), u); sag = 0.08; fl = t > TIE2 ? 0.5 : 0.8; }
    if (L) setBanner(L, R, hang, sag, fl, t); }
  /* strings from holders' hands to the corners, then the knots */
  { const h = [[RB, -1, TIE1 + 0.3], [RN, 1, TIE2 + 0.3]]; h.forEach(([rig, s, tt], i) => { HOLDS[i].visible = t > RISE1 - 0.6 && t < tt; if (HOLDS[i].visible) tube(HOLDS[i], hand(rig, 1), cornerAt(s, t), 0.004, 0.1); TIES[i].visible = t > (s < 0 ? TIE1 : TIE2); if (TIES[i].visible) tube(TIES[i], cornerAt(s, t), poleBase(s), 0.008, 0.02); }); }
  /* crates */
  { CRATE15.forEach((c, i) => { const base = CRATEP.clone(); base.y = surf9(base); let p = base.clone().add(V(0, 0.2 + 0.4 * i, 0)), rz = 0, rx = 0; const w = inW(t, WOB, FALL) ? seg(t, WOB, FALL) : 0;
      if (t >= WOB && t < FALL) { rz = Math.sin(t * 9) * 0.06 * w * i; p.addScaledVector(RT13, Math.sin(t * 9) * 0.03 * w * i); }
      if (t >= FALL && i > 0) { const u = ss(seg(t, FALL, FALL + 0.7)); const dst = Lp(i === 1 ? -0.55 : -2.25, i === 1 ? -0.4 : 1.6, 0.2); dst.y = surf9(dst) + 0.2; p = lerpV(p, dst, u); p.y += Math.sin(u * PI) * 0.25; rz = u * (i === 1 ? 1.57 : -1.57); rx = u * 0.4; }
      c.position.copy(p); c.rotation.set(rx, LROT + i * 0.2, rz); }); }
  /* cake candles */
  { const on = t < BLOW; FLAMES.forEach((f, i) => { f.visible = on; const fl = 1 + 0.15 * Math.sin(t * 17 + i * 2) + 0.1 * Math.sin(t * 29 + i); f.scale.set(1, fl, 1); f.rotation.z = 0.08 * Math.sin(t * 7 + i); }); CANDLEL.intensity = on ? 1.2 + 0.2 * Math.sin(t * 13) : 0; }
  /* Klik's snack falls */
  { SNACK15.visible = t > KBUNCH - 2.4 && t < 60; if (t < DROP) { SNACK15.position.copy(hand(RK, -1)); } else { const u = seg(t, DROP, DROP + 0.75); const a = hand(RK, -1); const g = Lp(-0.3, 1.4, 0.015); SNACK15.position.copy(t < DROP + 0.75 ? lerpV(a, g, u * u) : g); } SNACK15.rotation.set(t > DROP ? Math.min(1, t - DROP) * 6 : 0.3, 0, 0.2); }
  STOOL.position.copy(PTY.pip).setY(surf9(PTY.pip)); STOOL.visible = true;
  /* map */
  { MAP15.visible = t > MAPT; if (MAP15.visible) { MAP15.position.copy(headPos(bob).add(V(0, 0.28, 0)).addScaledVector(TOA(bob)().setY(0).normalize(), 0.18)); MAP15.lookAt(MAP15.position.clone().add(TOA(bob)())); } }
  /* scrap on Bob's helmet */
  { SCRAP.visible = t > POP2; if (SCRAP.visible) { SCRAP.position.copy(RB.P.hat.localToWorld(V(0, 0.14, 0))); SCRAP.rotation.set(0.2, 0, 0.3); } }
  /* the big balloon grows */
  { BIG.r = 0.12 + 0.42 * ss(seg(t, BIGB, POP2 - 0.4)) + 0.05 * Math.max(0, Math.sin((t - BIGB) * 4)) * (t < POP2 ? 1 : 0); BIG.len = 0.05 + BIG.r * 0.2; }
  /* lighthouse, far away, day */
  { LENS.rotation.y = t * 0.55; lensM.emissiveIntensity = 0.3; BEAMS.forEach((b) => b.set(0)); LHGLOW.material.opacity = 0; }
}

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
const PLONKS = [PLONK1, PLONK2];
let HAT0 = null;
function plonk(t) { if (!HAT0) HAT0 = { y: RB.P.hat.position.y, rx: RB.P.hat.rotation.x, z: RB.P.hat.position.z };
  let k = 0; for (const t0 of PLONKS) if (t > t0 && t < t0 + 2.4) k = Math.max(k, ss(seg(t, t0, t0 + 0.12)) * (1 - ss(seg(t, t0 + 1.8, t0 + 2.2))) + (t < t0 + 0.3 ? 0.15 * Math.sin(seg(t, t0 + 0.12, t0 + 0.3) * PI) : 0));
  RB.P.hat.position.y = HAT0.y - 0.075 * k; RB.P.hat.position.z = HAT0.z + 0.03 * k; RB.P.hat.rotation.x = HAT0.rx + 0.55 * k; { let sp = 0; for (const t0 of PLONKS) if (t > t0 && t < t0 + 1.3) sp = 4 * PI * (1 - Math.pow(1 - (t - t0) / 1.3, 3)); RB.P.hat.userData.spin = sp; } return k; }
function common(who, c, R, tabsW, poseFn, t) { const p = poseFn(t); place(c, p); const sp = tabsW.spd(t); const tt = tiptoe(t) && sp > 0.1;
  R.pose({ t, walk: clamp(sp / (tt ? 1.6 : 0.9)), run: tt ? 0 : clamp((sp - 1.6) / 1.5), phase: tabsW.ph(t), jump: jumpK(who, t) }); if (tt) R.P.body.rotation.x += 0.15; const { tk, target } = baseFace(who, t); return { tk, tg: target }; }
const ROCKC = () => ROCKET.localToWorld(V(0, 0.4, 0));
const nearPad = (t) => t < LIFTT || (t > ONPAD && t < LIFT2);
const watchR = (t) => (t > LIFTT && t < SPLASH + 0.5) || (t > LIFT2 && t < PLONK2);
const lookRocket = (who, t, dflt) => { if (watchR(t)) return ROCKC(); return lookSpk(who, t, dflt); };
const pickUp = (who, t) => t > 125.8 && t < 132.6 ? MOONP() : null;
const CAKEP = () => CAKE15.localToWorld(V(0, 0.35, 0));
const PIPH = () => headPos(pip);
const hideLean = (R, t) => { if (R.P.body && inW(t, HIDE0 + 1.4, SURP)) { R.P.body.rotation.x += 0.35; } };
const lookAt2 = (who, t, d) => lookSpk(who, t, d);
function animBob(t) { let { tk, tg } = common("bob", bob, RB, TB, bobPose, t); let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t); hideLean(RB, t);
  if (t < 32) { tg = lookSpk("bob", t, t > 19.6 && t < 26 ? poleTop(-1) : camPos()); f = XP(RB, f, t < 5 ? "excited" : t < 19.6 ? "joy" : t < WOB ? "determined" : t < FALL ? "nervous" : t < PLONK1 ? "fear" : t < 29.2 ? "surprise" : "embarrassed", 1); if (inW(t, 19.6, FALL)) { armSet(RB, 1, 2.0, -0.6, 0.3); } if (inW(t, WOB, FALL)) { bob.rotation.z = Math.sin(t * 9) * 0.12; armSet(RB, -1, 2.6, 0.4, 1.2); } if (inW(t, FALL, PLONK1)) reachUp(RB, t, 0.5); }
  else if (t < HIDE0) { tg = lookSpk("bob", t, t > LIFTK && t < 48 ? headPos(klik) : t > RISE1 && t < 74 ? cornerAt(-1, t) : camPos()); f = XP(RB, f, t < 39 ? "curious" : t < 45 ? "surprise" : t < 48 ? "relief" : t < 55 ? "sad" : t < 62.8 ? "hopeful" : t < 66.4 ? "determined" : "joy", 1); if (inW(t, RISE1 - 0.4, TIE1 + 0.3)) armSet(RB, 1, 2.5, -0.2, 0.4); }
  else if (t < PARTY + 2) { tg = t < SURP ? PIPH() : PIPH(); f = XP(RB, f, t < SURP ? "sly" : t < 92 ? "excited" : "joy", 1); if (inW(t, SURP, SURP + 1.4)) { armSet(RB, 1, 2.8, -0.2, 0.4); armSet(RB, -1, 2.8, -0.2, 0.4); } }
  else if (t < DANCE) { tg = lookSpk("bob", t, t > 108 && t < BLOW + 1 ? CAKEP() : t > BIGB && t < POP2 ? BIG.top() : camPos()); f = XP(RB, f, t < BIGB ? "joy" : t < POP2 ? "determined" : t < 131.6 ? "surprise" : t < 134 ? "embarrassed" : "laugh", 1);
    if (inW(t, BIGB - 0.3, POP2)) { armSet(RB, 1, 1.5, -1.0, 0.5); armSet(RB, -1, 1.5, -1.0, 0.5); f.mouthOpen = Math.max(f.mouthOpen || 0, 0.25 + 0.15 * Math.sin(t * 4)); f.puff = 1; } }
  else { tg = lookSpk("bob", t, t > MAPT ? MAP15.position.clone() : camPos()); f = XP(RB, f, t < 151 ? "laugh" : t < MAPT ? "curious" : "surprise", 1); if (inW(t, DANCE, 146.4)) { armSet(RB, 1, 2.6 + 0.3 * Math.sin(t * 7.6), -0.3, 0.4); armSet(RB, -1, 2.6 - 0.3 * Math.sin(t * 7.6), -0.3, 0.4); bob.rotation.y += 0.3 * Math.sin(t * 3.8); } if (t > MAPT) reachUp(RB, t, 0.05); }
  finishFace(bob, RB, f, tg, t, 1); const pk = plonk(t); RB.secondary(t, bobPose); if (pk > 0.6) armSet(RB, -1, 2.2, -0.4, 1.6); }
function animLili(t) { let { tk, tg } = common("lili", lili, RL, TL, liliPose, t); let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t); hideLean(RL, t);
  if (t < HIDE0) { tg = lookSpk("lili", t, t > 19.6 && t < 30 ? headPos(bob) : t > LIFTK && t < 48 ? headPos(klik) : t > RISE1 && t < 74 ? lerpV(cornerAt(-1, t), cornerAt(1, t), 0.5) : camPos()); f = XP(RL, f, t < 5 ? "excited" : t < 19 ? "think" : t < 26 ? "nervous" : t < 30 ? "surprise" : t < 39 ? "curious" : t < 45 ? "fear" : t < 50 ? "relief" : t < 55 ? "think" : t < 62 ? "excited" : t < 73.4 ? "hopeful" : "joy", 1);
    f.sparkle = inW(t, 55, 59) || inW(t, 73.4, 76) ? 1 : 0; if (inW(t, 55.0, 57.2)) armSet(RL, 1, 2.6, -0.2, 0.3); if (inW(t, 23.0, 25.0)) armSet(RL, 1, 1.8, -0.6, 0.3); if (inW(t, 73.4, 75.4)) { armSet(RL, 1, 2.6, -0.3, 0.4); armSet(RL, -1, 2.6, -0.3, 0.4); } }
  else if (t < PARTY + 2) { tg = PIPH(); f = XP(RL, f, t < SURP ? "sly" : "excited", 1); if (inW(t, SURP, SURP + 1.6)) { armSet(RL, 1, 2.8, -0.2, 0.4); armSet(RL, -1, 2.8, -0.2, 0.4); } }
  else { tg = lookSpk("lili", t, t > 102 && t < BLOW + 1.5 ? CAKEP() : t > BIGB && t < POP2 ? BIG.top() : camPos()); f = XP(RL, f, t > POP2 && t < 135 ? "laugh" : t > 146 ? "touched" : "joy", 1); if (inW(t, DANCE, 146.4)) { armSet(RL, 1, 2.4 + 0.4 * Math.sin(t * 7.6 + 1), -0.3, 0.4); armSet(RL, -1, 2.4 - 0.4 * Math.sin(t * 7.6 + 1), -0.3, 0.4); lili.rotation.y += 0.3 * Math.sin(t * 3.8 + 1); } }
  finishFace(lili, RL, f, tg, t, 2); RL.secondary(t, liliPose); }
function animKlik(t) { let { tk, tg } = common("klik", klik, RK, TK, klikPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) }; const snack = !tk.mouthOpen && !speaking(t); hideLean(RK, t);
  if (snack && (inW(t, 9.0, 12.4) || inW(t, 117.6, 124))) { munch(f, t, 0.6); clawUp(1, 0.6, 0.2); }
  if (t < HIDE0) { tg = lookSpk("klik", t, t > 9 && t < 15 ? CAKEP() : t > DROP && t < 44.4 ? SNACK15.position.clone() : t > 19.6 && t < 30 ? headPos(bob) : camPos()); f = XP(RK, f, t < 9 ? "excited" : t < 12.6 ? "joy" : t < 15 ? "embarrassed" : t < 32 ? "curious" : t < LIFTK ? "excited" : t < DROP ? "fear" : t < 45.6 ? "sad" : t < 48 ? "relief" : t < 76 ? "curious" : "sly", 1);
    if (inW(t, KBUNCH, LETGO)) clawUp(1, 1, 0.2); if (inW(t, 32.4, 34.0)) clawUp(-1, 1, 0.3); if (inW(t, LIFTK, GRABK)) { clawUp(-1, 0.9 + 0.1 * Math.sin(t * 8), 0.3); klik.rotation.z = 0.1 * Math.sin(t * 2.3); } if (inW(t, DROP, DROP + 1.4)) clawUp(-1, 0.5, 0.4 * Math.sin(t * 9)); if (inW(t, 76.6, 78.0)) clawUp(-1, 1, 0); }
  else if (t < PARTY + 2) { tg = PIPH(); f = XP(RK, f, t < SURP ? "sly" : "excited", 1); if (inW(t, SURP, SURP + 1.6)) { clawUp(1, 1, 0.3); clawUp(-1, 1, -0.3); } }
  else { tg = lookSpk("klik", t, t > 102 && t < 117 ? CAKEP() : camPos()); f = XP(RK, f, t < 113 ? "joy" : t < 117.6 ? "hopeful" : t < 124 ? "joy" : t > POP2 && t < 135 ? "laugh" : "excited", 1); if (inW(t, DANCE, 146.4)) { clawUp(1, 0.7 + 0.3 * Math.sin(t * 7.6), 0.3); clawUp(-1, 0.7 - 0.3 * Math.sin(t * 7.6), -0.3); klik.rotation.y += 0.4 * Math.sin(t * 3.8 + 2); } }
  finishFace(klik, RK, f, tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { let { tk, tg } = common("pip", pip, RP, TP, pipPose, t); pip.visible = t > PIPIN; let f = { smile: 0.7, happy: 0.2, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6); let bristle = 0;
  if (t < SURP) { tg = t < PIPAT ? Lp(0, 0, 0.5) : t < 86 ? Lp(-2, 0, 0.6) : Lp(2, 0, 0.6); f = XP(RP, f, t < PIPAT ? "curious" : "shy", 1); }
  else if (t < PARTY + 2.2) { tg = camPos(); f = XP(RP, f, t < 89.6 ? "surprise" : "shy", 1); if (t < 90.2) bristle = 1 - seg(t, 89.0, 90.2); else tg = headPos(nana); }
  else { tg = lookSpk("pip", t, t > 102 && t < BLOW + 0.5 ? CAKEP() : t > BIGB && t < POP2 ? BIG.top() : camPos()); f = XP(RP, f, t < 95.4 ? "shy" : t < 98.4 ? "touched" : t < 102.4 ? "joy" : t < 108.4 ? "hopeful" : t < BLOW ? "think" : t < 113 ? "joy" : t > POP2 && t < 134 ? "laugh" : t > 149.6 ? "touched" : "joy", 1);
    f.sparkle = inW(t, 98.4, 102) || inW(t, BLOW, 114) || t > 149.6 ? 1 : 0; if (inW(t, BLOW - 0.6, BLOW + 0.1)) { f.mouthOpen = 0.25; f.puff = 1; } if (inW(t, DANCE, 146.4)) { armSet(RP, 1, 2.4 + 0.4 * Math.sin(t * 7.6), -0.3, 0.6); pip.rotation.y += 0.4 * Math.sin(t * 3.8); } if (inW(t, 92.4, 94.4)) armSet(RP, 1, 1.6, -0.6, 1.2); }
  finishFace(pip, RP, f, tg, t, 4); RP.curl(0, bristle); RP.secondary(t, pipPose); }
function animNana(t) { let { tk, tg } = common("nana", nana, RN, TN, nanaPose, t); let f = { smile: 0.9, happy: 0.3, ...tk, open: blinkAt(t, 5) }; talkArms(RN, "nana", t); hideLean(RN, t);
  if (t < HIDE0) { tg = lookSpk("nana", t, t > 19.6 && t < 30 ? headPos(bob) : t > LIFTK && t < 48 ? headPos(klik) : t > RISE1 && t < 74 ? cornerAt(1, t) : camPos()); f = XP(RN, f, t < 5 ? "excited" : t < 12.6 ? "joy" : t < 15 ? "determined" : t < 26 ? "curious" : t < 30 ? "nervous" : t < 36 ? "curious" : t < 46 ? "fear" : t < 51 ? "sad" : t < 62.8 ? "hopeful" : t < 70 ? "determined" : "joy", 1);
    if (inW(t, RISE1 - 0.4, TIE2 + 0.3)) armSet(RN, 1, 2.5, -0.2, 0.4); if (inW(t, 0.4, 2.6)) { armSet(RN, 1, 2.2, -0.3, 0.4); armSet(RN, -1, 2.2, -0.3, 0.4); } }
  else if (t < PARTY + 2) { tg = PIPH(); f = XP(RN, f, t < SURP ? "sly" : "excited", 1); if (inW(t, SURP, SURP + 1.6)) { armSet(RN, 1, 2.8, -0.2, 0.4); armSet(RN, -1, 2.8, -0.2, 0.4); } }
  else { tg = lookSpk("nana", t, t > 102 && t < BLOW + 1.5 ? PIPH() : t > BIGB && t < POP2 ? BIG.top() : camPos()); f = XP(RN, f, t < 128.4 ? "touched" : t < POP2 ? "nervous" : t < 135 ? "laugh" : "joy", 1); if (inW(t, 128.6, 130.6)) armSet(RN, 1, 2.0, -0.6, 0.4); if (inW(t, DANCE, 146.4)) { armSet(RN, 1, 2.4 + 0.4 * Math.sin(t * 7.6 + 2), -0.3, 0.4); armSet(RN, -1, 2.4 - 0.4 * Math.sin(t * 7.6 + 2), -0.3, 0.4); nana.rotation.y += 0.3 * Math.sin(t * 3.8 + 3); } }
  (RN.P.ears || []).forEach((e) => { const sp = TN.spd(t); e.rotation.z = -e.userData.s * 0.18 + 0.07 * Math.sin(t * 3 + e.userData.s) + 0.12 * Math.sin(t * 9) * clamp(sp / 1.5); e.rotation.x = -0.15 - 0.12 * clamp(sp / 1.5); });
  finishFace(nana, RN, f, tg, t, 5); RN.secondary(t, nanaPose); }
function animBlu(t) { let { tk, tg } = common("blu", blu, RU, TU, bluPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 6) }; hideLean(RU, t);
  if (t < HIDE0) { tg = lookSpk("blu", t, t > LIFTK && t < 48 ? headPos(klik) : t > 51.4 && t < 55 ? Lp(8, -3, 0.5) : t > 69 && t < 72.6 ? (t < 70.6 ? poleBase(-1) : poleBase(1)) : camPos()); f = XP(RU, f, t < 15.6 ? "joy" : t < 19 ? "sly" : t < 30 ? "laugh" : t < 45 ? "surprise" : t < 48 ? "determined" : t < 51.4 ? "joy" : t < 55 ? "excited" : t < 66 ? "hopeful" : "proud", 1);
    if (inW(t, GRABK - 0.2, LANDK)) { clawUpR(RU, 1, 1, 0.2); clawUpR(RU, -1, 1, -0.2); } if (inW(t, 51.6, 53.6)) clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 10)); if (inW(t, 69.4, 70.3) || inW(t, 71.8, 72.5)) { clawUpR(RU, 1, 0.3 + 0.2 * Math.sin(t * 12), 0.3); clawUpR(RU, -1, 0.3 - 0.2 * Math.sin(t * 12), -0.3); } }
  else if (t < PARTY + 2) { tg = PIPH(); f = XP(RU, f, t < SURP ? "sly" : "excited", 1); if (inW(t, SURP, SURP + 1.6)) { clawUpR(RU, 1, 1, 0.3); clawUpR(RU, -1, 1, -0.3); } }
  else { tg = lookSpk("blu", t, camPos()); f = XP(RU, f, t > POP2 && t < 135 ? "laugh" : "joy", 1); if (inW(t, DANCE, 146.4)) { clawUpR(RU, 1, 0.7 + 0.3 * Math.sin(t * 7.6 + 3), 0.3); clawUpR(RU, -1, 0.7 - 0.3 * Math.sin(t * 7.6 + 3), -0.3); blu.rotation.y += 0.4 * Math.sin(t * 3.8 + 4); } }
  if (speaking(t) === "blu") tg = camPos(); finishFace(blu, RU, f, tg, t, 6); RU.secondary(t, bluPose); }

/* @@PARTICLES */
let confettiAt = [SURP + 0.1, BLOW + 0.4, DANCE + 0.2]; let confettiCenter = [TABLEP.clone(), TABLEP.clone(), TABLEP.clone()];
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#c8d8a4", 6, 0.6, 0.02, 0.4, 0.3, 2); });
burst(PLONK1, Lp(-1.75, -0.05, 0.05), "#c8d8a4", 18, 1.2, 0.03, 0.6, 0.4, 2);
burst(FALL + 0.7, Lp(-0.55, -0.4, 0.1), "#d8b888", 10, 0.9, 0.025, 0.5, 0.4, 2); burst(FALL + 0.7, Lp(-2.25, 1.6, 0.1), "#d8b888", 10, 0.9, 0.025, 0.5, 0.4, 2);
burst(DROP + 0.75, Lp(-0.3, 1.4, 0.05), "#d8964a", 10, 0.7, 0.02, 0.5, 0.5, 3);
burst(BLOW, TABLEP.clone().add(V(0, 1.0, 0)), "#e8e8ee", 14, 0.4, 0.04, 1.2, 1.2, -0.3);
{ const p = (() => { const P_ = poseOf("bob")(POP2); return V(P_.x, P_.y + 0.95, P_.z).addScaledVector(AUD.clone().sub(V(P_.x, AUD.y, P_.z)).normalize(), 0.6); })(); burst(POP2, p, "#ff5a7a", 34, 2.4, 0.035, 0.8, 0.8, 4); burst(POP2, p, "#ff00ff", 30, 1.8, 0.03, 1.0, 1.0, 3); }

/* @@SHOTS */
const CW = (p, l, fov) => C(p, l, fov);
const atC = (c, dir, d = 1.5, side = 0, dy = 0.04, fov = 30) => () => { const hp = headPos(c); const D = (typeof dir === "function" ? dir() : dir).clone().setY(0).normalize(); const S = V(-D.z, 0, D.x); const p = hp.clone().addScaledVector(D, d).addScaledVector(S, side); p.y += dy; return CW(p, hp, fov); };
const TOA = (c) => () => AUD.clone().sub(c.position);
const TOPI = (c) => () => headPos(pip).sub(c.position).setY(0).normalize().multiplyScalar(-1).add(TOA(c)().setY(0).normalize().multiplyScalar(0.0)).multiplyScalar(-1);
const L3 = (x, y, h) => Lp(x, y, h);
const SHOTS = [
  [0, () => CW(L3(0.2, 5.2, 1.3), L3(0, 0, 0.9), 46)],
  [1.6, atC(nana, TOA(nana), 1.5, 0.1, 0.05, 30)],
  [LOGO0, () => CW(L3(0, 7.5, 2.6), L3(0, 0, 1.2), 50)],
  [LOGO0 + 3.0, atC(lili, TOA(lili), 1.5, 0.1, 0.05, 30)],
  [9.2, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [12.4, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 30)],
  [15.4, atC(blu, TOA(blu), 1.4, 0.1, 0.05, 30)],
  [19.4, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [21.0, () => CW(L3(-0.4, 3.4, 1.3), L3(-1.2, -0.6, 1.0), 44)],
  [22.8, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [24.6, () => CW(L3(-0.6, 2.8, 1.4), L3(-1.25, -0.6, 1.4), 40)],
  [26.4, () => CW(L3(-0.7, 3.6, 1.0), L3(-1.5, -0.1, 0.7), 44)],
  [29.4, atC(bob, () => Lp(0.15, 1).sub(Lp(0, 0)), 1.2, 0, 0.05, 30)],
  [32.2, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [34.0, () => CW(L3(-0.8, 2.6, 1.0), L3(-1.6, -0.4, 0.6), 44)],
  [36.0, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 30)],
  [37.8, () => CW(L3(0.2, 4.4, 1.0), L3(-0.5, 0.9, 1.0), 46)],
  [41.0, (u, t) => CW(L3(-0.2, 3.2, 1.2), headPos(klik).add(V(0, 0.1, 0)), 40)],
  [42.4, (u, t) => CW(L3(-0.4, 2.2, 0.9), lerpV(headPos(klik), SNACK15.position, 0.5), 50)],
  [44.4, (u, t) => CW(L3(0.2, 4.2, 1.6), headPos(klik).add(V(0, -0.5, 0)), 44)],
  [47.8, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [48.6, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 30)],
  [51.4, () => CW(L3(2.2, 2.4, 1.0), L3(8, -3, 0.6), 40)],
  [52.8, atC(blu, () => Lp(8, -3).sub(blu.position), 1.4, 0.3, 0.05, 30)],
  [54.8, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [59.4, atC(blu, TOA(blu), 1.4, 0.15, 0.05, 30)],
  [62.6, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [64.4, () => CW(L3(0, 5.6, 1.6), L3(0, 0, 1.2), 50)],
  [66.2, atC(nana, TOA(nana), 1.5, -0.2, 0.08, 32)],
  [68.0, () => CW(L3(0, 5.0, 1.1), L3(0, -0.6, 1.8), 50)],
  [69.8, (u, t) => CW(L3(-1.0, -1.7, 0.6), poleBase(-1).add(V(0, 0.05, 0)), 40)],
  [71.4, (u, t) => CW(L3(2.6, -1.4, 0.6), poleBase(1).add(V(0, 0.05, 0)), 40)],
  [73.2, () => CW(L3(0, 4.6, 1.2), L3(0, -0.6, 1.6), 52)],
  [76.4, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [77.8, () => CW(L3(0.6, 4.2, 1.0), L3(0.4, 0, 0.5), 50)],
  [79.6, () => CW(L3(0.2, -3.6, 1.0), L3(0.3, 0.3, 0.5), 50)],
  [81.0, (u, t) => CW(headPos(pip).addScaledVector(V().subVectors(Lp(0, 0), headPos(pip)).setY(0).normalize(), 1.4).add(V(0, 0.05, 0)), headPos(pip), 30)],
  [83.0, () => CW(L3(-0.2, 3.6, 0.8), L3(0, -1, 0.5), 46)],
  [85.2, (u, t) => CW(L3(0.65, -0.75, 0.5), headPos(pip), 34)],
  [87.6, () => CW(L3(0.1, -3.8, 1.2), L3(0, 0.3, 0.8), 52)],
  [89.6, atC(nana, TOPI(nana), 1.3, 0.2, 0.05, 32)],
  [91.0, () => CW(L3(0.1, 4.6, 1.3), L3(0, -0.5, 0.8), 46)],
  [93.4, atC(pip, TOA(pip), 1.15, 0.38, 0.2, 30)],
  [95.2, atC(blu, TOA(blu), 1.3, 0.5, 0.3, 32)],
  [98.2, atC(pip, TOA(pip), 1.15, 0.55, 0.2, 30)],
  [102.2, atC(nana, TOA(nana), 1.3, -0.1, 0.05, 30)],
  [104.6, () => CW(L3(0, 2.0, 0.9), CAKE15.localToWorld(V(0, 0.3, 0)), 36)],
  [108.2, atC(pip, TOA(pip), 1.15, -0.55, 0.2, 30)],
  [110.8, () => CW(L3(0.05, 1.3, 0.85), CAKE15.localToWorld(V(0, 0.35, -0.2)), 40)],
  [113.2, atC(klik, TOA(klik), 1.2, 0.1, 0.1, 30)],
  [115.8, atC(lili, TOA(lili), 1.3, 0.1, 0.05, 30)],
  [118.0, () => CW(L3(0, 4.4, 1.3), L3(0, -0.3, 0.8), 46)],
  [119.8, atC(klik, TOA(klik), 1.2, 0.1, 0.1, 30)],
  [123.8, atC(bob, TOA(bob), 1.6, 0.95, 0.1, 34)],
  [128.4, atC(nana, TOA(nana), 1.3, -0.1, 0.05, 30)],
  [130.0, (u, t) => { const D = TOA(bob)().setY(0).normalize(), S = V(-D.z, 0, D.x); return CW(headPos(bob).addScaledVector(D, 2.6).addScaledVector(S, 1.2).add(V(0, 0.5, 0)), headPos(bob).addScaledVector(D, 0.4), 40); }],
  [131.2, atC(pip, TOA(pip), 1.15, 0.55, 0.2, 30)],
  [133.0, atC(bob, TOA(bob), 1.2, 0.1, 0.08, 30)],
  [136.6, () => CW(L3(0.2, 4.6, 1.3), L3(0, -0.3, 0.9), 46)],
  [138.4, atC(blu, TOA(blu), 1.3, 0.1, 0.05, 30)],
  [140.0, (u) => CW(L3(-3.4 + u * 0.5, 3.6, 1.2), L3(0, -0.2, 0.8), 46)],
  [143.4, (u) => CW(L3(3.0 - u * 0.4, 3.4, 1.0), L3(0, -0.2, 0.8), 44)],
  [146.4, atC(lili, TOA(lili), 1.3, 0.1, 0.05, 30)],
  [149.6, atC(pip, TOA(pip), 1.15, -0.55, 0.2, 30)],
  [152.6, atC(bob, TOA(bob), 1.7, -0.3, 0.25, 36)],
  [ENDC, (u) => CW(L3(0, 6.6, 1.6 + u * 0.03), L3(0, -0.4, 1.6), 52)],
];
SHOTS.forEach((s, i) => { const f = s[1], d = (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : DUR) - s[0]; s[1] = (u, t) => f(u, t, d); });

/* @@OVERLAY */
SPEAK_COL.pip = "#e0a870"; SPEAK_COL.nana = "#ff9ab8"; SPEAK_COL.blu = "#5aa8ff";
function overlay(t) { const g = g2, s = W / 1920;
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(FALL + 0.7, "CRASH!", CRATEP.clone().add(V(0, 0.9, 0)), "#ffb03a", -0.1, 100);
  pop(PLONK1, "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", 0.08, 80);
  pop(LIFTK + 0.6, "WHEEE!", headPos(klik).add(V(0, 0.5, 0)), "#9ad0ff", -0.08, 100);
  pop(DROP + 0.75, "PLOP!", SNACK15.position.clone().add(V(0, 0.3, 0)), "#d8964a", 0.08, 80);
  pop(SURP + 0.2, "SURPRISE!", TABLEP.clone().add(V(0, 1.7, 0)), "#ff5a7a", -0.06, 130);
  pop(BLOW + 0.1, "FWOOO!", CAKE15.localToWorld(V(0, 0.6, 0)), "#e8f0ff", 0.08, 90);
  pop(POP2, "POP!", headPos(bob).add(V(0, 0.4, 0)), "#ff5a7a", -0.1, 130);
  pop(PLONK2 + 0.3, "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", 0.08, 80);
  if (t > LOGO0 && t < LOGO0 + 3.0) { g.save(); g.globalAlpha = seg(t, LOGO0 + 1.0, LOGO0 + 1.3) * (1 - seg(t, LOGO0 + 2.5, LOGO0 + 2.9)); text(g, "Episode 15:  Pip's Birthday Surprise", W / 2, H * 0.68, 60 * s, "#ffd890", { sc: back(seg(t, LOGO0 + 1.0, LOGO0 + 1.3)) }); g.restore(); }
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "Next time: The Treasure Map!", W / 2, H * 0.64, 70 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "Friends make every day special!", W / 2, H * 0.75, 48 * s, "#ffd890"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp15.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

/* @@RENDER */
let T_NOW = 0;
const CAMO = params.get("cam") ? params.get("cam").split(",").map(Number) : null;
const shotX = (t) => CAMO ? { pos: V(CAMO[0], CAMO[1], CAMO[2]), look: V(CAMO[3], CAMO[4], CAMO[5]), fov: CAMO[6] || 50 } : shot(t);
function renderAt(t) { T_NOW = t;
  const sh = shotX(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  setProps(t); animBob(t); animLili(t); animKlik(t); animPip(t); animNana(t); animBlu(t); setProps(t); WV.update(t); setParticles(t);
  WV.clouds.forEach((c, i) => { c.position.x = c.userData.x0 + Math.sin(t * 0.02 + i) * 6 + t * 0.08; });
  const s2 = shotX(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); LOOKC = s2.look.clone();
  NK.update(t, { dusk: 0, night: 0 }, camera, sh.look); NK.setWindows(0); WX.update(t, { rain: 0, wet: 0, sky: 0, clouds: 0, puddles: 0, rainbow: 0 }, camera, sh.look); FF.update(t, 0, groundH); FF2.update(t, 0, groundH); WD.update(t, windK(t), camera); TUFT8.visible = true;
  BL.update(t, WIND15); { const close = s2.pos.distanceTo(s2.look) < 3.2 && s2.pos.y - SEA_Y < 1.8; SHORE14.forEach((o) => (o.visible = !close)); if (s2.pos.distanceTo(s2.look) < 3.2) WIRES14.forEach((w) => { if (!w.o.visible) return; w.o.updateMatrixWorld(true); const c = w.o.geometry.boundingSphere.center.clone().applyMatrix4(w.o.matrixWorld); const r = w.o.geometry.boundingSphere.radius * w.o.matrixWorld.getMaxScaleOnAxis(); if (s2.pos.distanceTo(c) < r + 1.5) w.o.visible = false; }); }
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
window.renderAt = renderAt; window.DUR = DUR; window.__D = { groundH, WV, Hp, scene, bob, lili, klik, pip, nana, blu, camera, SB, Mp, toM, LHC, LHG, LP, Lp, BL, BANNER, KB, BIG, surf9, klikPose, V, CRATE15, LP, RT13, FW13 };
const projX = (p) => { p.project(camera); return p.z < 1 && Math.abs(p.x) < 1.15 ? p.x : null; };
window.panAt = (w, t) => { renderAt(t); return projX(headPos(who2c[w])); };
window.panPt = (a, b, h, t) => { renderAt(t); return projX(My(a, b, h)); };
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
