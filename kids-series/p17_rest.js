/* @@MOTION */
function surfaceY(p) { return surf9(p); }
const M_ = (a, b) => Mp(a, b);
const T2 = (t, p, f) => [t, p, f];
const AUD = Lp(0, 3.4, 0.6);
/* timeline */
const GO = 27.6, FLY = 28.2, SPL1 = 28.6, PLONK1 = 30.2, LIFTL0 = 31.6, LIFTL1 = 33.4, CAPOFF = 33.0, CKA = 34.4, EAT0 = 39.4, EAT1 = 41.6, GOP = 56.6, LIFTP = 61.6, CARRY1 = 64.8, LAY = 65.6,
  KNOT0 = 68.2, KNOT1 = 70.6, COUPLE = 73.6, TEST0 = 75.6, TEST1 = 82.2, HOORAY = 82.6, BOARD0 = 88.0, BOARD1 = 91.0, RIDE0 = 91.0, RIDE1 = 147.6, STAND = 133.0, PLONK2 = 134.2, SIT = 135.6, FIN = 148.6, TEASE = 153.6;
/* places on the track */
const S0 = SGAP - 0.64, SSTA = S0 + 3.3, GAPC = TR.at(SGAP).p.clone(), TGG = TR.at(SGAP).tan.clone(), TCEN = Lp(TC[0], TC[1]), NIN = TCEN.clone().sub(GAPC).setY(0).normalize();
const TP = (s) => TR.at(s).p.clone();
const off = (base, a, b) => base.clone().addScaledVector(TGG, a).addScaledVector(NIN, b);
const PL0 = Lp(0.6, -1.45);
const SPOT = { lili: Lp(2.3, -1.4), bob: Lp(1.75, -0.25), klik: Lp(0.25, 0.15), nana: Lp(0.75, 0.6), pip: Lp(1.15, 0.15), blu: Lp(1.5, 0.75) };
const FINP = { klik: Lp(0.3, 2.95), lili: Lp(0.8, 3.15), pip: Lp(1.25, 3.0), bob: Lp(1.7, 3.2), nana: Lp(2.15, 3.0), blu: Lp(2.6, 3.15) };
const WATP = { lili: Lp(2.3, -1.25), bob: Lp(2.25, -0.95), klik: Lp(1.6, -0.6), nana: Lp(1.75, 0.05), pip: Lp(2.1, -0.35), blu: Lp(2.55, 0.45) };
const SEATOF = { lili: [0, 0], bob: [1, 1], pip: [1, 0], nana: [2, 1], blu: [3, 1], klik: [3, 0] };
/* seats and boarding spots when the train waits at the station */
const BSEAT = {}, BSPOT = {}; { TR.place(SSTA, 0); for (const w of Object.keys(SEATOF)) { const [i, k] = SEATOF[w]; const S = TR.cars[i].seat(k); BSEAT[w] = S.p.clone(); const n = TCEN.clone().sub(S.p).setY(0).normalize(); BSPOT[w] = S.p.clone().addScaledVector(n, 0.5); BSPOT[w].y = 0; } }
const fill = (keys) => { for (let i = 0; i < keys.length; i++) { if (!keys[i][1]) keys[i][1] = keys[i - 1][1]; if (keys[i][2] === null && i) keys[i][2] = keys[i - 1][2]; } return keys; };
const tailK = (w) => [T2(BOARD0, null, null), T2(BOARD0 + 2.2, BSPOT[w], BSEAT[w]), T2(RIDE1 + 0.5, BSPOT[w], BSEAT[w]), T2(FIN + 1.4, FINP[w], AUD), T2(TEASE, FINP[w], AUD), T2(TEASE + 0.3, FINP[w], Lp(1.5, 5.5, 3))];
const BP0 = TP(S0 - 0.72), BP1 = TP(SGAP - 0.52);
const bobKeys = keyTrack(fill([T2(0, SPOT.bob, AUD), T2(21.0, SPOT.bob, AUD), T2(24.2, BP0, TP(S0)), T2(GO, BP0, TP(S0)), T2(28.4, BP1, GAPC), T2(30.5, BP1, GAPC), T2(30.6, BP1, AUD), T2(33.8, BP1, AUD), T2(35.2, Lp(1.9, -0.55), AUD), T2(GOP, Lp(1.9, -0.55), AUD),
  T2(GOP + 2.2, off(PL0, -0.55, 0), PL0), T2(LIFTP + 0.4, off(PL0, -0.55, 0), PL0), T2(CARRY1, off(GAPC, -0.55, 0), GAPC), T2(LAY + 0.5, off(GAPC, -0.55, 0), GAPC), T2(67.2, WATP.bob, AUD), T2(TEST0, WATP.bob, GAPC), T2(85, WATP.bob, AUD), ...tailK("bob")]));
const nanaKeys = keyTrack(fill([T2(0, SPOT.nana, AUD), T2(GOP, SPOT.nana, AUD), T2(GOP + 2.4, off(PL0, 0.55, 0), PL0), T2(LIFTP + 0.4, off(PL0, 0.55, 0), PL0), T2(CARRY1, off(GAPC, 0.55, 0), GAPC), T2(LAY + 0.5, off(GAPC, 0.55, 0), GAPC), T2(67.4, WATP.nana, AUD), T2(TEST0, WATP.nana, GAPC), T2(85, WATP.nana, AUD), ...tailK("nana")]));
const klikKeys = keyTrack(fill([T2(0, SPOT.klik, AUD), T2(32.6, SPOT.klik, AUD), T2(CKA, off(GAPC, -0.1, 0.42), GAPC), T2(47.0, off(GAPC, -0.1, 0.42), GAPC), T2(48.6, Lp(1.4, -0.1), AUD), T2(GOP, Lp(1.4, -0.1), AUD),
  T2(GOP + 2.4, off(PL0, -0.2, 0.34), PL0), T2(LIFTP + 0.4, off(PL0, -0.2, 0.34), PL0), T2(CARRY1, off(GAPC, -0.2, 0.34), GAPC), T2(LAY + 0.5, off(GAPC, -0.2, 0.34), GAPC), T2(67.6, WATP.klik, AUD), T2(TEST0, WATP.klik, GAPC), T2(85, WATP.klik, AUD), ...tailK("klik")]));
const bluKeys = keyTrack(fill([T2(0, SPOT.blu, AUD), T2(30.6, SPOT.blu, AUD), T2(LIFTL0, off(GAPC, 0.1, 0.42), GAPC), T2(LIFTL1, off(GAPC, 0.1, 0.42), GAPC), T2(34.8, SPOT.blu, AUD), T2(GOP, SPOT.blu, AUD),
  T2(GOP + 2.6, off(PL0, 0.2, 0.34), PL0), T2(LIFTP + 0.4, off(PL0, 0.2, 0.34), PL0), T2(CARRY1, off(GAPC, 0.2, 0.34), GAPC), T2(LAY + 0.5, off(GAPC, 0.2, 0.34), GAPC), T2(KNOT1 + 0.3, off(GAPC, 0.2, 0.34), GAPC), T2(72.2, WATP.blu, AUD), T2(TEST0, WATP.blu, GAPC), T2(85, WATP.blu, AUD), ...tailK("blu")]));
const liliKeys = keyTrack(fill([T2(0, SPOT.lili, GAPC), T2(5.0, SPOT.lili, AUD), T2(GOP, SPOT.lili, AUD), T2(GOP + 2.4, off(PL0, -0.2, 1.0), PL0), T2(LIFTP + 0.4, off(PL0, -0.2, 1.0), PL0), T2(CARRY1, off(GAPC, -0.75, 0.85), GAPC), T2(66.6, off(GAPC, -0.75, 0.85), GAPC), T2(67.8, WATP.lili, AUD), T2(TEST0, WATP.lili, GAPC), T2(85, WATP.lili, AUD), ...tailK("lili")]));
const pipKeys = keyTrack(fill([T2(0, SPOT.pip, AUD), T2(GOP, SPOT.pip, AUD), T2(GOP + 2.6, off(PL0, 0.25, 1.0), PL0), T2(LIFTP + 0.4, off(PL0, 0.25, 1.0), PL0), T2(CARRY1, off(GAPC, 0.75, 0.85), GAPC), T2(66.6, off(GAPC, 0.75, 0.85), GAPC), T2(68.0, WATP.pip, AUD), T2(TEST0, WATP.pip, GAPC), T2(85, WATP.pip, AUD), ...tailK("pip")]));
const posFn = { bob: bobKeys, lili: liliKeys, klik: klikKeys, pip: pipKeys, nana: nanaKeys, blu: bluKeys };
const HZ = 20, NS = DUR * HZ + 2;
@@BUILDTABLES
const TB = buildTables(bobKeys, 0.42), TL = buildTables(liliKeys, 0.55), TK = buildTables(klikKeys, 0.32), TPp = buildTables(pipKeys, 0.26), TN = buildTables(nanaKeys, 0.42), TU = buildTables(bluKeys, 0.32);
const tabs = { bob: TB, lili: TL, klik: TK, pip: TPp, nana: TN, blu: TU };
const cheerJ = (o) => [[HOORAY + 0.1 + o, 0.45, 0.2], [HOORAY + 0.7 + o, 0.45, 0.2], [FIN + 1.6 + o, 0.42, 0.2], [FIN + 2.2 + o, 0.42, 0.2], [FIN + 2.8 + o, 0.42, 0.18]];
const JUMPS = { bob: [[5.9, 0.4, 0.14], [19.8, 0.42, 0.18], ...cheerJ(0)], lili: [[56.0, 0.45, 0.18], [73.0, 0.4, 0.12], ...cheerJ(0.1)], klik: [[CKA - 1.6, 0.4, 0.15], [71.6, 0.45, 0.18], ...cheerJ(0.2)],
  pip: [[51.4, 0.4, 0.1], ...cheerJ(0.05)], nana: [[60.0, 0.4, 0.12], ...cheerJ(0.15)], blu: [[0.6, 0.4, 0.2], [KNOT1 + 0.4, 0.5, 0.22], ...cheerJ(0.25)] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const tiptoe = (t) => false;
const poseOf = (who) => (t) => { const r = posFn[who](t); return { x: r.p.x, y: surfaceY(r.p) + jumpY(who, t), z: r.p.z, ry: tabs[who].ry(t) }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik"), pipPose = poseOf("pip"), nanaPose = poseOf("nana"), bluPose = poseOf("blu");
/* the ride: speed profile integrated once, scaled so the train stops at the station after exactly two loops */
const RIDE_F = (() => { const a = [0]; let acc = 0; for (let i = 1; i <= (RIDE1 - RIDE0) * 50; i++) { const t = RIDE0 + i / 50; acc += (ss(seg(t, RIDE0, RIDE0 + 2.5)) * (1 - ss(seg(t, RIDE1 - 3.2, RIDE1)))) / 50; a.push(acc); } return a; })();
const RIDE_V = (2 * TR.L) / RIDE_F[RIDE_F.length - 1];
const rideS = (t) => { if (t <= RIDE0) return 0; if (t >= RIDE1) return 2 * TR.L; const x = (t - RIDE0) * 50, i = Math.floor(x); return RIDE_V * lerp(RIDE_F[i], RIDE_F[Math.min(i + 1, RIDE_F.length - 1)], x - i); };
const trainS = (t) => t < COUPLE ? S0 : t < TEST0 ? S0 : t < TEST1 ? S0 + (SSTA - S0) * ss(seg(t, TEST0, TEST1)) : SSTA + rideS(t);
const ARCHS = SSTA + rideS(PLONK2) - TR.offset(1) - 0.12;

/* @@PROPS */
who2c.pip = pip; who2c.nana = nana; who2c.blu = blu;
const RIG = { bob: RB, lili: RL, klik: RK, pip: RP, nana: RN, blu: RU };
const hand = (rig, side) => { const a = (side > 0 ? rig.P.armL || rig.P.clawL : rig.P.armR || rig.P.clawR); const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const gnd = (p, dy = 0) => { const q = p.clone(); q.y = surf9(q) + dy; return q; };
const hatTop = () => RB.P.hat.localToWorld(V(0, 0.14, 0));
const UP = V(0, 1, 0);
const windK = (t) => 0.12 + 0.05 * Math.sin(t * 0.3);
{ const a = TR.at(ARCHS); ARCH17.position.copy(a.p); ARCH17.rotation.y = a.ry + PI / 2; }
{ const a = TR.at(SSTA + 1.6); STAT17.position.copy(a.p.clone().addScaledVector(TCEN.clone().sub(a.p).setY(0).normalize(), 0.5)); STAT17.position.y = surf9(STAT17.position); STAT17.rotation.y = a.ry + PI / 2; }
[0.6, 6, 12, 20, 27.7, 75.8, 77.6, 79.4, 81.2, 91.2, 92.4, 93.6, 95, 97, 99, 101, 104, 106.6, 107.4, 109, 112, 115, 118, 121, 124, 127, 130, 133, 136, 139, 142, 144.0, 144.8, 146].forEach((t0) => TR.puffAt(t0));
const plankC = (t) => { if (t < LIFTP) return gnd(PL0, 0.0); const b = posFn.bob(t).p, n = posFn.nana(t).p; const c = b.clone().add(n).multiplyScalar(0.5); const lift = t < CARRY1 ? 0.42 * ss(seg(t, LIFTP, LIFTP + 0.4)) : 0.42 * (1 - ss(seg(t, CARRY1, LAY))); return gnd(t < LAY ? c : GAPC, lift + (t > LIFTP + 0.4 && t < CARRY1 ? 0.02 * Math.sin(t * 9) : 0)); };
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

  [CHEST16, BOOT16, COCO16, XMARK, SHOVEL, CK16, MAP15, ...Object.values(BRACE16)].forEach((o) => (o.visible = false));
  /* the train */
  { const s = trainS(t); const cap = TR.cars[0].g.userData.cap; cap.visible = !(t > SPL1 && t < LIFTL1);
    const wagS = t < COUPLE ? S0 - 0.75 : t < TEST0 ? S0 - 0.75 * (1 - ss(seg(t, COUPLE, COUPLE + 1.4))) : s;
    TR.place(wagS, t, { skip: [0], bump: (i) => { const si = wagS - TR.offset(i); return Math.abs(TR.wrap(si) - SGAP) < 0.5 ? -0.012 * Math.sin(t * 20) * (t < TEST1 ? 1 : 0.3) : 0; } });
    if (t < GO) TR.place(S0, t, { skip: [1, 2, 3] });
    else if (t < FLY) TR.place(S0 + (SGAP - 0.2 - S0) * seg(t, GO, FLY) ** 2, t, { skip: [1, 2, 3] });
    else if (t < SPL1) { const u = seg(t, FLY, SPL1); const a = TR.at(SGAP - 0.2); const p = a.p.clone().addScaledVector(TGG, 0.3 * u); p.y += Math.sin(u * PI * 0.8) * 0.18 - 0.14 * u * u; TR.placeCar(0, p, 0.55 * u, a.ry, 0.1 * u, 10 + u * 3); }
    else if (t < LIFTL0) { const a = TR.at(SGAP - 0.2); const p = a.p.clone().addScaledVector(TGG, 0.3); p.y += -0.14 + 0.015 * Math.sin(t * 3); TR.placeCar(0, p, 0.5 + 0.03 * Math.sin(t * 2), a.ry, 0.1, 13); }
    else if (t < LIFTL1) { const u = ss(seg(t, LIFTL0, LIFTL1)); const a = TR.at(SGAP - 0.2), b = TR.at(S0); const p = a.p.clone().addScaledVector(TGG, 0.3).lerp(b.p, u); p.y += -0.14 * (1 - u) + Math.sin(u * PI) * 0.4; TR.placeCar(0, p, 0.5 * (1 - u), lerp(a.ry, b.ry, u), 0.1 * (1 - u), 13); }
    else TR.place(s, t, { skip: [1, 2, 3], bump: () => (Math.abs(TR.wrap(s) - SGAP) < 0.5 ? -0.012 * Math.sin(t * 20) : 0) });
    const bell = TR.cars[0].g.userData.bell; bell.rotation.z = inW(t, 103.4, 105.2) ? 0.5 * Math.sin((t - 103.4) * 16) * (1 - seg(t, 103.4, 105.2)) : 0; }
  /* the chimney cap flies onto Bob's helmet */
  { CAP17.visible = t > SPL1 && t < LIFTL1; if (CAP17.visible) { const c0 = TR.at(SGAP - 0.2).p.clone().addScaledVector(TGG, 0.3).add(V(0, 0.45, 0));
      if (t < PLONK1) { const u = seg(t, SPL1, PLONK1); const p = lerpV(c0, hatTop(), u); p.y += Math.sin(u * PI) * 1.1; CAP17.position.copy(p); CAP17.rotation.set(u * 14, 0, u * 5); }
      else if (t < CAPOFF) { const w = Math.exp(-(t - PLONK1) * 3); CAP17.position.copy(hatTop().add(V(0, 0.015, 0))); CAP17.rotation.set(0.3 * w * Math.sin(t * 15), 0, 0.15 + 0.3 * w * Math.sin(t * 12)); }
      else { const u = seg(t, CAPOFF, LIFTL1); CAP17.position.copy(lerpV(hatTop(), TR.cars[0].g.userData.cap.getWorldPosition(V()), u)); CAP17.rotation.set(0, 0, 0); } } }
  /* cookie bridge */
  { CBR.forEach((c, i) => { const tl = CKA + 0.6 + i * 0.8; c.visible = t > 32.6 && t < LIFTP && !(i === 1 && t > EAT1); const dst = off(GAPC, (i - 1) * 0.36, 0); dst.y = surf9(GAPC) + 0.06;
      const held = hand(RK, i % 2 ? -1 : 1).add(V(0, 0.08 + i * 0.03, 0)); if (t < tl) c.position.copy(held); else if (t < tl + 0.5) { const u = seg(t, tl, tl + 0.5); const p = lerpV(held, dst, u); p.y += Math.sin(u * PI) * 0.15; c.position.copy(p); } else c.position.copy(dst);
      c.rotation.set(t < tl ? 0.3 : 0, 0, 0); const sc = i === 1 && t > EAT0 ? Math.max(0.05, 1 - seg(t, EAT0, EAT1)) : 1; c.scale.set(4.2 * sc, 2.0, 4.2 * sc); if (i === 1 && t > EAT0 + 0.2) c.position.copy(lerpV(dst, hand(RK, 1).add(V(0, 0.05, 0)), ss(seg(t, EAT0, EAT0 + 0.4)))); }); }
  /* the plank bridge */
  { const P = PLANKS[0]; P.position.copy(plankC(t)); P.rotation.set(0, Math.atan2(TGG.x, TGG.z), 0); PLANKS[1].position.copy(gnd(PL0.clone().addScaledVector(NIN, 0.5), 0)); PLANKS[1].rotation.set(0, Math.atan2(TGG.x, TGG.z) + 0.3, 0);
    KNOT17.forEach((k, i) => { const t0 = KNOT0 + 0.2 + i * 1.2; const s = ss(seg(t, t0, t0 + 0.8)); k.visible = s > 0.01; k.scale.setScalar(Math.max(0.01, s)); k.position.copy(off(GAPC, (i ? 1 : -1) * 0.36, 0)); k.position.y = surf9(GAPC) + 0.03; k.rotation.set(0, Math.atan2(TGG.x, TGG.z), 0); }); }
  /* butterflies around the ride */
  { BFLY.forEach((b, i) => { const c = TR.cars[1 + (i % 3)].g.position; const a = t * (0.9 + 0.2 * i) + i * 1.6; b.visible = t > 104 && t < 122; b.position.set(c.x + Math.cos(a) * (0.5 + 0.1 * i), c.y + 1.15 + 0.15 * Math.sin(t * 2 + i), c.z + Math.sin(a) * (0.5 + 0.1 * i)); b.rotation.y = -a;
      b.children.forEach((w) => (w.rotation.y = w.userData.s * (0.3 + 0.9 * Math.abs(Math.sin(t * 14 + i))))); }); }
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
const LOCOP = () => TR.cars[0].g.position.clone().add(V(0, 0.3, 0));
const watchT = (who, t) => { if (t >= 20.4 && t < 30.2) return LOCOP(); if (t >= 30.2 && t < 31.6) return who === "bob" ? camPos() : headPos(bob); if (t >= 31.6 && t < 34) return LOCOP(); if (t >= CKA - 0.6 && t < 45) return who === "klik" ? GAPC.clone() : headPos(klik);
  if (t >= GOP && t < LIFTP) return PLANKS[0].position.clone(); if (t >= LIFTP && t < LAY + 1) return PLANKS[0].position.clone(); if (t >= KNOT0 && t < KNOT1) return GAPC.clone(); if (t >= TEST0 && t < HOORAY) return LOCOP();
  if (t >= STAND && t < SIT) return who === "bob" ? camPos() : headPos(bob); if (t >= TEASE) return Lp(1.5, 5.5, 2.6); return camPos(); };
const exprAt = (L, t) => { for (const [te, e] of L) if (t < te) return e; return L[L.length - 1][1]; };
const cheerArms = (R, t, o = 0) => { armSet(R, 1, 2.6 + 0.3 * Math.sin(t * 7 + o), -0.2, 0.4); armSet(R, -1, 2.6 - 0.3 * Math.sin(t * 7 + o), -0.2, 0.4); };
const waveA = (R, t, o = 0) => armSet(R, 1, 2.5, -0.3, 0.8 + 0.5 * Math.sin(t * 9 + o));
const carry = (R) => { armSet(R, 1, 1.5, -1.0, 0.5); armSet(R, -1, 1.5, -1.0, 0.5); };
const heave = (R, t) => { armSet(R, 1, 1.0, -0.9, 0.5); armSet(R, -1, 1.0, -0.9, 0.5); if (R.P.body) R.P.body.rotation.x -= 0.15 + 0.08 * Math.sin(t * 7); };
const cheering = (t) => inW(t, HOORAY, HOORAY + 2.2) || inW(t, FIN + 1.5, FIN + 4.0);
const rideWave = (t) => inW(t, RIDE0 + 0.6, RIDE0 + 2.6) || inW(t, 104.8, 106.4) || inW(t, 146.0, 147.6);
const carrying = (who, t) => ["bob", "nana", "klik", "blu"].includes(who) && inW(t, LIFTP - 0.1, LAY + 0.2);
/* riding: blend from the boarding spot into the seat, bob with the wagon */
const ride = (who, c, t) => { const k = ss(seg(t, BOARD1 - 0.5, BOARD1)) * (1 - ss(seg(t, RIDE1 + 0.4, RIDE1 + 0.9))); if (k <= 0) return 0; const [i, s] = SEATOF[who]; const S = TR.cars[i].seat(s);
  const stand = who === "bob" ? 0.34 * ss(seg(t, STAND, STAND + 0.35)) * (1 - ss(seg(t, SIT, SIT + 0.4))) : 0; const p = S.p.clone().add(V(0, (who === "klik" ? 0.04 : -0.13) + stand + 0.012 * Math.sin(t * 11 + i), 0));
  const q = lerpV(c.position, p, k); if (k < 1) q.y += Math.sin(k * PI) * 0.3; c.position.copy(q); let d = S.ry + (who === "blu" ? PI : 0) - c.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); c.rotation.y += d * k; return k; };
const EXB = [[5.9, "curious"], [9, "surprise"], [19.6, "think"], [23.4, "excited"], [26.2, "determined"], [28.4, "excited"], [29.0, "fear"], [30.2, "surprise"], [33.8, "embarrassed"], [38, "laugh"], [45, "curious"], [51.4, "think"], [56, "curious"], [62, "determined"], [66, "proud"], [75, "joy"], [79, "nervous"], [82.6, "hopeful"], [88, "excited"], [93, "joy"], [114, "excited"], [118, "joy"], [130, "laugh"], [133, "excited"], [134.2, "joy"], [134.4, "surprise"], [137.6, "embarrassed"], [140.6, "laugh"], [144, "joy"], [999, "joy"]];
const EXL = [[5.9, "sad"], [12, "disappointed"], [19.6, "think"], [23.4, "nervous"], [28.6, "fear"], [30.2, "surprise"], [33.8, "laugh"], [41.8, "curious"], [45.4, "surprise"], [48.4, "disappointed"], [51.6, "think"], [56, "curious"], [59.4, "excited"], [75, "joy"], [79, "determined"], [82.6, "nervous"], [88, "excited"], [93, "joy"], [118, "proud"], [122, "touched"], [134.4, "joy"], [137, "laugh"], [148, "joy"], [999, "excited"]];
const EXK = [[9, "curious"], [12, "hopeful"], [19.6, "joy"], [28.6, "curious"], [30.2, "surprise"], [33.8, "laugh"], [36.6, "excited"], [38, "proud"], [39.4, "hopeful"], [41.6, "joy"], [45.4, "embarrassed"], [51, "sad"], [56, "curious"], [62, "determined"], [71.6, "excited"], [75, "proud"], [82.6, "nervous"], [88, "excited"], [94, "joy"], [98, "excited"], [126, "joy"], [130, "excited"], [134.4, "joy"], [137, "laugh"], [999, "joy"]];
const EXP = [[19.6, "shy"], [23.4, "curious"], [26, "nervous"], [28.6, "nervous"], [30.2, "surprise"], [33.8, "shy"], [41.8, "curious"], [45.4, "surprise"], [51.4, "think"], [55.8, "hopeful"], [60, "joy"], [75, "shy"], [79, "nervous"], [82.6, "nervous"], [88, "joy"], [97.6, "shy"], [100.6, "hopeful"], [103.4, "excited"], [106, "joy"], [118, "joy"], [122, "touched"], [134.4, "joy"], [137, "laugh"], [151, "joy"], [999, "touched"]];
const EXN = [[5.9, "sad"], [12, "curious"], [15.4, "determined"], [19.6, "think"], [28.6, "nervous"], [30.2, "fear"], [33.8, "laugh"], [38, "curious"], [41.8, "think"], [45.4, "laugh"], [51, "think"], [56, "hopeful"], [60, "excited"], [64, "determined"], [75, "joy"], [79, "nervous"], [82.6, "nervous"], [88, "excited"], [110, "joy"], [114, "awe"], [134.2, "joy"], [134.6, "fear"], [137.6, "nervous"], [140.6, "relief"], [144, "laugh"], [153.6, "joy"], [999, "awe"]];
const EXU = [[15.4, "joy"], [19.4, "think"], [28.6, "curious"], [30.2, "surprise"], [33.8, "laugh"], [41.8, "curious"], [45.4, "laugh"], [48.4, "think"], [51.4, "proud"], [56, "curious"], [64, "determined"], [67.8, "proud"], [71, "determined"], [75, "proud"], [79, "nervous"], [82.6, "nervous"], [88, "excited"], [106.6, "joy"], [109, "excited"], [134.4, "joy"], [137, "laugh"], [144, "proud"], [999, "joy"]];
function animBob(t) { let { tk, tg } = common("bob", bob, RB, TB, bobPose, t); let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t); const rk = ride("bob", bob, t);
  tg = lookSpk("bob", t, watchT("bob", t)); f = XP(RB, f, exprAt(EXB, t), 1);
  if (inW(t, 24.2, 28.4)) { armSet(RB, 1, 1.5, -0.9, 0.4); armSet(RB, -1, 1.5, -0.9, 0.4); if (t > GO) RB.P.body.rotation.x += 0.25; } if (inW(t, 28.4, 29.6)) armSet(RB, 1, 2.4, -0.4, 0.6); if (inW(t, LIFTL0, LIFTL1)) heave(RB, t);
  if (carrying("bob", t)) carry(RB); if (cheering(t)) cheerArms(RB, t); if (rk > 0.9 && rideWave(t)) waveA(RB, t); if (inW(t, STAND + 0.3, PLONK2)) { waveA(RB, t); armSet(RB, -1, 2.5, -0.3, 0.8); } if (inW(t, PLONK2, PLONK2 + 1.2)) armSet(RB, -1, 2.4, -0.2, 1.6);
  finishFace(bob, RB, f, tg, t, 1); const pk = plonk(t); RB.secondary(t, bobPose); }
function animLili(t) { let { tk, tg } = common("lili", lili, RL, TL, liliPose, t); let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t); const rk = ride("lili", lili, t);
  tg = lookSpk("lili", t, t < 5 ? GAPC.clone() : watchT("lili", t)); f = XP(RL, f, exprAt(EXL, t), 1); f.sparkle = inW(t, 56, 59.4) || inW(t, HOORAY, 86) ? 1 : 0;
  if (inW(t, 0.4, 3.0)) armSet(RL, 1, 1.9, -0.8, 0.3); if (inW(t, 56.0, 58.4)) armSet(RL, 1, 2.4, -0.4, 0.3); if (inW(t, 75.0, 77.0)) armSet(RL, 1, 2.0, -0.7, 0.3);
  if (rk > 0.9) { armSet(RL, 1, 1.2, -1.0, 0.4); armSet(RL, -1, 1.2, -1.0, 0.4); if (rideWave(t)) waveA(RL, t, 1); } if (cheering(t)) cheerArms(RL, t, 1);
  finishFace(lili, RL, f, tg, t, 2); RL.secondary(t, liliPose); }
function animKlik(t) { let { tk, tg } = common("klik", klik, RK, TK, klikPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) }; const free = !tk.mouthOpen && !speaking(t); const rk = ride("klik", klik, t);
  tg = lookSpk("klik", t, watchT("klik", t)); f = XP(RK, f, exprAt(EXK, t), 1);
  if (free && (inW(t, 9.4, 11.8) || inW(t, EAT0, EAT1 + 0.2) || inW(t, 95.6, 97.4) || inW(t, 127.8, 129.8))) { munch(f, t, 0.75); clawUp(1, 0.8, 0.2); }
  if (inW(t, 32.6, CKA + 2.6)) { clawUp(1, 0.55, 0.2); clawUp(-1, 0.55, -0.2); } if (inW(t, EAT0, EAT1)) klik.rotation.x = 0.3;
  if (carrying("klik", t)) { clawUp(1, 0.6, 0.3); clawUp(-1, 0.6, -0.3); } if (inW(t, 71.6, 73.4)) clawUp(1, 1, 0.4 * Math.sin(t * 8));
  if (rk > 0.9 && rideWave(t)) { clawUp(1, 1, 0.4 * Math.sin(t * 8)); } if (cheering(t)) { clawUp(1, 0.7 + 0.3 * Math.sin(t * 7), 0.3); clawUp(-1, 0.7 - 0.3 * Math.sin(t * 7), -0.3); }
  finishFace(klik, RK, f, tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { let { tk, tg } = common("pip", pip, RP, TPp, pipPose, t); pip.visible = true; let f = { smile: 0.7, happy: 0.2, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6); let bristle = 0; const rk = ride("pip", pip, t);
  tg = lookSpk("pip", t, watchT("pip", t)); f = XP(RP, f, exprAt(EXP, t), 1); f.sparkle = inW(t, 103.4, 106) || t > 151 ? 1 : 0;
  if (inW(t, 28.6, 30.0)) bristle = 1 - seg(t, 28.6, 30.0); if (inW(t, 79.0, 82.4)) bristle = 0.4; if (inW(t, 51.6, 53.6)) armSet(RP, 1, 1.8, -0.8, 0.4);
  if (inW(t, 102.9, 104.6)) armSet(RP, 1, 2.0, -1.0, 0.8 + 0.4 * Math.sin(t * 16)); if (rk > 0.9 && rideWave(t)) waveA(RP, t, 2); if (cheering(t)) cheerArms(RP, t, 2);
  finishFace(pip, RP, f, tg, t, 4); RP.curl(0, bristle); RP.secondary(t, pipPose); }
function animNana(t) { let { tk, tg } = common("nana", nana, RN, TN, nanaPose, t); let f = { smile: 0.9, happy: 0.3, ...tk, open: blinkAt(t, 5) }; talkArms(RN, "nana", t); const rk = ride("nana", nana, t);
  tg = lookSpk("nana", t, watchT("nana", t)); f = XP(RN, f, exprAt(EXN, t), 1);
  if (carrying("nana", t)) carry(RN); if (inW(t, 110.2, 112.6)) armSet(RN, 1, 2.3, -0.5, 0.3); if (inW(t, 153.8, 156)) armSet(RN, 1, 2.0, -0.6, 1.2);
  if (rk > 0.9 && rideWave(t)) waveA(RN, t, 3); if (cheering(t)) cheerArms(RN, t, 3);
  (RN.P.ears || []).forEach((e) => { const sp = TN.spd(t); e.rotation.z = -e.userData.s * 0.18 + 0.07 * Math.sin(t * 3 + e.userData.s) + 0.12 * Math.sin(t * 9) * clamp(sp / 1.5 + rk * 0.5); e.rotation.x = -0.15 - 0.12 * clamp(sp / 1.5 + rk * 0.6); });
  finishFace(nana, RN, f, tg, t, 5); RN.secondary(t, nanaPose); }
function animBlu(t) { let { tk, tg } = common("blu", blu, RU, TU, bluPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 6) }; const rk = ride("blu", blu, t);
  tg = lookSpk("blu", t, watchT("blu", t)); f = XP(RU, f, exprAt(EXU, t), 1);
  if (inW(t, 15.4, 18.0)) clawUpR(RU, 1, 1, 0.3 * Math.sin(t * 6)); if (inW(t, LIFTL0, LIFTL1)) { clawUpR(RU, 1, 0.5, 0.5 * Math.sin(t * 7)); clawUpR(RU, -1, 0.5, -0.5 * Math.sin(t * 7)); }
  if (carrying("blu", t)) { clawUpR(RU, 1, 0.6, 0.3); clawUpR(RU, -1, 0.6, -0.3); } if (inW(t, KNOT0, KNOT1)) { const s = 0.5 + 0.5 * Math.sin(t * 12); clawUpR(RU, 1, 0.2 + 0.4 * s, 0.5 * s); clawUpR(RU, -1, 0.2 + 0.4 * (1 - s), -0.5 * (1 - s)); }
  if (inW(t, 106.6, 108.6) || (rk > 0.9 && rideWave(t))) clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 8)); if (cheering(t)) { clawUpR(RU, 1, 0.7 + 0.3 * Math.sin(t * 7 + 3), 0.3); clawUpR(RU, -1, 0.7 - 0.3 * Math.sin(t * 7 + 3), -0.3); }
  if (speaking(t) === "blu") tg = camPos(); finishFace(blu, RU, f, tg, t, 6); RU.secondary(t, bluPose); }

/* @@PARTICLES */
let confettiAt = [HOORAY + 0.1, FIN + 1.6]; let confettiCenter = [GAPC.clone(), Lp(1.45, 3.05)];
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { if (t0 > BOARD1 - 0.5 && t0 < RIDE1 + 0.9) return; const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#c8d8a4", 5, 0.5, 0.02, 0.4, 0.3, 2); });
burst(SPL1, GAPC.clone().addScaledVector(TGG, 0.1).add(V(0, 0.05, 0)), "#9ad8ff", 34, 1.8, 0.035, 0.8, 1.6, 5); burst(SPL1 + 0.05, GAPC.clone().add(V(0, 0.05, 0)), "#ffffff", 20, 1.4, 0.03, 0.7, 1.4, 5);
{ const P_ = poseOf("bob")(PLONK1); burst(PLONK1, V(P_.x, P_.y + 1.0, P_.z), "#ffe066", 14, 1.4, 0.03, 0.5, 0.6, 1); }
burst(LIFTL1 - 0.6, GAPC.clone().add(V(0, 0.2, 0)), "#9ad8ff", 16, 0.6, 0.025, 0.8, 0.1, 5);
burst(EAT0 + 0.6, GAPC.clone().add(V(0, 0.1, 0)), "#d8964a", 10, 0.6, 0.02, 0.6, 0.6, 3); burst(EAT1 - 0.4, GAPC.clone().add(V(0, 0.1, 0)), "#d8964a", 10, 0.6, 0.02, 0.6, 0.6, 3);
burst(LAY, GAPC.clone().add(V(0, 0.05, 0)), "#c8d8a4", 14, 0.9, 0.025, 0.5, 0.4, 2);
[0, 0.4, 0.8, 1.2, 1.6, 2.0].forEach((d, i) => burst(TEASE + 0.2 + d, Lp(0.6 + 0.4 * i, 3.2 - 0.25 * (i % 3), 2.6), "#ffffff", 6, 0.25, 0.03, 2.6, -0.1, 0.25));

/* @@SHOTS */
const CW = (p, l, fov) => C(p, l, fov);
const atC = (c, dir, d = 1.5, side = 0, dy = 0.04, fov = 30) => () => { const hp = headPos(c); const D = (typeof dir === "function" ? dir() : dir).clone().setY(0).normalize(); const S = V(-D.z, 0, D.x); const p = hp.clone().addScaledVector(D, d).addScaledVector(S, side); p.y += dy; return CW(p, hp, fov); };
const TOA = (c) => () => AUD.clone().sub(c.position);
const L3 = (x, y, h) => Lp(x, y, h);
const TOW = (c, x, y) => () => Lp(x, y).sub(c.position);
/* a camera riding along: ahead of the rider and outside the loop, looking back at the face */
const rideC = (c, a = 0.45, o = 1.05, dy = 0.02, fov = 32) => () => { const hp = headPos(c); const f = V(Math.sin(c.rotation.y), 0, Math.cos(c.rotation.y)); const out = V(f.z, 0, -f.x); if (out.dot(hp.clone().sub(TCEN)) < 0) out.negate(); const p = hp.clone().addScaledVector(f, a).addScaledVector(out, o); p.y += dy; return CW(p, hp, fov); };
const trainC = (t) => TR.cars[1].g.position.clone();
const SHOTS = [
  [0, () => CW(L3(4.0, 1.3, 1.0), L3(2.8, -0.75, 0.3), 46)],
  [1.8, atC(lili, TOW(lili, 2.0, 1.2), 1.4, 0.1, 0.05, 30)],
  [LOGO0, () => CW(L3(0, 7.5, 2.6), L3(0, 0, 1.2), 50)],
  [LOGO0 + 3.0, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [8.8, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [11.8, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 30)],
  [15.2, atC(blu, TOA(blu), 1.4, 0.1, 0.05, 30)],
  [19.4, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [21.0, () => CW(L3(1.5, 1.9, 1.2), L3(2.6, -0.9, 0.4), 44)],
  [23.2, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [25.0, () => CW(L3(4.1, -1.9, 0.85), L3(2.95, -1.3, 0.4), 42)],
  [26.0, atC(bob, TOA(bob), 1.5, 0.3, 0.1, 32)],
  [27.4, () => CW(L3(1.9, 1.2, 0.95), L3(3.0, -0.55, 0.3), 46)],
  [29.3, atC(bob, TOA(bob), 1.8, -0.5, 0.35, 36)],
  [30.6, atC(bob, TOA(bob), 1.5, 0.15, -0.15, 32)],
  [32.0, () => CW(L3(2.2, 0.6, 0.9), L3(3.05, -0.6, 0.3), 44)],
  [33.8, atC(klik, TOA(klik), 1.7, 0.2, 0.1, 34)],
  [35.2, () => CW(GAPC.clone().addScaledVector(NIN, 1.9).addScaledVector(TGG, 0.8).add(V(0, 1.0, 0)), GAPC.clone().addScaledVector(NIN, 0.2).add(V(0, 0.15, 0)), 40)],
  [38.0, atC(nana, TOA(nana), 1.4, -0.1, 0.05, 30)],
  [39.4, () => CW(L3(4.0, -0.2, 0.75), L3(3.0, -0.45, 0.25), 40)],
  [41.6, atC(klik, TOW(klik, 4.2, 0.3), 1.4, 0.15, 0.12, 30)],
  [45.2, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [48.2, atC(blu, TOA(blu), 1.4, 0.1, 0.05, 30)],
  [51.4, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [55.8, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [57.0, () => CW(L3(1.7, 1.6, 1.6), L3(0.9, -1.2, 0.4), 46)],
  [59.8, () => CW(PL0.clone().addScaledVector(TGG, 2.0).addScaledVector(NIN, 0.5).add(V(0, 1.1, 0)), PL0.clone().addScaledVector(NIN, 0.3).add(V(0, 0.3, 0)), 40)],
  [61.6, (u, t) => { const c = plankC(t); return CW(c.clone().add(V(0, 0.9, 0)).addScaledVector(NIN, -0.4).add(Lp(0, 2.3).sub(Lp(0, 0))), c, 46); }],
  [63.8, atC(bob, TOA(bob), 1.4, 0.2, 0.08, 32)],
  [65.2, () => CW(GAPC.clone().addScaledVector(NIN, -1.9).add(V(0, 1.1, 0)), GAPC.clone().add(V(0, 0.25, 0)), 42)],
  [67.6, atC(blu, TOA(blu), 1.3, 0.1, 0.05, 30)],
  [69.2, () => CW(GAPC.clone().addScaledVector(NIN, -0.75).add(V(0, 0.95, 0)), GAPC.clone().addScaledVector(NIN, 0.1).add(V(0, 0.05, 0)), 42)],
  [71.4, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [74.8, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [76.0, () => CW(L3(4.3, 0.7, 1.1), L3(3.0, -0.5, 0.3), 44)],
  [78.8, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [80.2, () => CW(GAPC.clone().addScaledVector(NIN, -1.8).addScaledVector(TGG, 0.6).add(V(0, 0.7, 0)), GAPC.clone().add(V(0, 0.25, 0)), 42)],
  [82.4, atC(nana, () => GAPC.clone().sub(nana.position), 1.4, -0.1, 0.05, 30)],
  [84.4, () => CW(L3(1.0, 2.2, 1.2), L3(2.2, -0.4, 0.5), 46)],
  [86.2, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [89.8, atC(lili, () => TCEN.clone().sub(lili.position), 1.4, 0.1, 0.08, 32)],
  [91.4, () => CW(L3(0.4, 2.4, 1.2), trainC(91.4).add(V(0, 0.4, 0)), 44)],
  [93.8, rideC(klik, 1.0, 0.5, 0.55, 30)],
  [97.4, rideC(pip, 0.45, 1.05, 0.06)],
  [100.4, rideC(lili, 0.9, 0.95, 0.1)],
  [103.2, rideC(pip, 0.45, 1.05, 0.06)],
  [104.8, () => CW(L3(0, 6.0, 3.4), L3(0, -0.4, 0), 50)],
  [106.4, rideC(blu, 0.9, 0.55, 0.25, 30)],
  [110.0, rideC(nana)],
  [112.4, (u, t) => CW(trainC(t).add(V(0, 1.6, 0)).addScaledVector(trainC(t).sub(TCEN).setY(0).normalize(), 1.5), trainC(t).add(V(0, 0.9, 0)), 46)],
  [113.8, rideC(bob)],
  [117.8, rideC(lili, 0.9, 0.95, 0.1)],
  [121.8, rideC(pip, 0.45, 1.05, 0.06)],
  [125.8, rideC(klik, 1.0, 0.5, 0.55, 30)],
  [129.8, rideC(bob)],
  [132.4, () => { const a = TR.at(ARCHS); const out = a.p.clone().sub(TCEN).setY(0).normalize(); return CW(a.p.clone().addScaledVector(out, 1.6).addScaledVector(a.tan, -0.9).add(V(0, 1.0, 0)), a.p.clone().add(V(0, 0.95, 0)).addScaledVector(a.tan, -0.4), 46); }],
  [134.8, rideC(bob, 1.4, 0.6, 0.0)],
  [137.4, rideC(nana)],
  [140.4, rideC(bob)],
  [143.8, rideC(blu, 0.9, 0.55, 0.25, 30)],
  [145.6, () => CW(L3(0.6, 4.4, 1.3), L3(1.9, 1.2, 0.4), 46)],
  [147.8, () => CW(L3(1.3, 5.0, 1.1), L3(1.5, 2.4, 0.6), 46)],
  [149.4, () => CW(L3(1.4, 5.6, 1.0), L3(1.45, 2.8, 0.6), 46)],
  [151.0, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [152.6, atC(nana, TOA(nana), 1.4, -0.1, -0.05, 32)],
  [154.4, () => CW(L3(1.3, 5.7, 0.9), L3(1.45, 2.8, 1.1), 48)],
  [ENDC, (u) => CW(L3(0, 6.6, 1.6 + u * 0.03), L3(0, -0.4, 1.6), 52)],
];
SHOTS.forEach((s, i) => { const f = s[1], d = (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : DUR) - s[0]; s[1] = (u, t) => f(u, t, d); });

/* @@OVERLAY */
SPEAK_COL.pip = "#e0a870"; SPEAK_COL.nana = "#ff9ab8"; SPEAK_COL.blu = "#5aa8ff";
function overlay(t) { const g = g2, s = W / 1920;
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(SPL1, "SPLASH!", GAPC.clone().add(V(0, 0.6, 0)), "#7ad0ff", -0.08, 110);
  pop(PLONK1, "PLONK!", headPos(bob).add(V(0, 0.45, 0)), "#ffd23a", 0.08, 80);
  pop(EAT0 + 0.5, "CRUNCH!", GAPC.clone().add(V(0, 0.5, 0)), "#d8964a", -0.08, 90);
  pop(LIFTP + 0.2, "HEAVE!", plankC(LIFTP + 0.4).add(V(0, 0.6, 0)), "#7ad06a", 0.06, 90);
  pop(KNOT1 - 0.4, "TIGHT!", GAPC.clone().add(V(0, 0.4, 0)), "#5ab8ff", -0.06, 90);
  pop(HOORAY, "HOORAY!", GAPC.clone().add(V(0, 0.9, 0)), "#ff5a7a", 0.06, 120);
  pop(103.5, "DING DING!", TR.cars[0].g.userData.bell.getWorldPosition(V()).add(V(0, 0.25, 0)), "#ffd23a", -0.06, 90);
  pop(PLONK2, "PLONK!", headPos(bob).add(V(0, 0.4, 0)), "#ffd23a", 0.08, 90);
  if (t > LOGO0 && t < LOGO0 + 3.0) { g.save(); g.globalAlpha = seg(t, LOGO0 + 1.0, LOGO0 + 1.3) * (1 - seg(t, LOGO0 + 2.5, LOGO0 + 2.9)); text(g, "Episode 17:  The Little Train", W / 2, H * 0.68, 60 * s, "#ffd890", { sc: back(seg(t, LOGO0 + 1.0, LOGO0 + 1.3)) }); g.restore(); }
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "Next time: The Snow Day!", W / 2, H * 0.64, 70 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "Friends build bridges together!", W / 2, H * 0.75, 48 * s, "#ffd890"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp17.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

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
  TR.update(t); { const close = s2.pos.distanceTo(s2.look) < 3.2 && s2.pos.y - SEA_Y < 1.8; SHORE14.forEach((o) => (o.visible = !close)); if (s2.pos.distanceTo(s2.look) < 3.2) WIRES14.forEach((w) => { if (!w.o.visible) return; w.o.updateMatrixWorld(true); const c = w.o.geometry.boundingSphere.center.clone().applyMatrix4(w.o.matrixWorld); const r = w.o.geometry.boundingSphere.radius * w.o.matrixWorld.getMaxScaleOnAxis(); if (s2.pos.distanceTo(c) < r + 1.5) w.o.visible = false; }); }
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
window.renderAt = renderAt; window.DUR = DUR; window.__D = { groundH, WV, Hp, scene, bob, lili, klik, pip, nana, blu, camera, SB, Mp, toM, LHC, LHG, LP, Lp, TR, PLANKS, CBR, CAP17, ARCH17, ARCHS, SGAP, surf9, klikPose, V, LP, RT13, FW13 };
const projX = (p) => { p.project(camera); return p.z < 1 && Math.abs(p.x) < 1.15 ? p.x : null; };
window.panAt = (w, t) => { renderAt(t); return projX(headPos(who2c[w])); };
window.panPt = (a, b, h, t) => { renderAt(t); return projX(My(a, b, h)); };
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
