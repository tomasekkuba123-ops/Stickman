/* @@MOTION */
function surfaceY(p) { return surf9(p); }
const M_ = (a, b) => Mp(a, b);
const T2 = (t, p, f) => [t, p, f];
const AUD = Lp(0, 3.4, 0.6);
/* timeline */
const GRAB = 20.4, D1A = 22.0, D1B = 27.4, BOOTUP = 27.5, TOSS = 29.2, PLONK1 = 29.85, BOFF = 32.0, KWALK = 33.0, KD0 = 35.2, KD1 = 40.8, COCOUP = 40.9, COCOC = 41.6, COCODROP = 50.0,
  PIPGO = 50.2, PICK = 51.6, TURNMAP = 54.2, ROW0 = 60.6, RC0 = 63.6, RC1 = 69.6, XPOP = 69.9, RING0 = 73.2, D3A = 77.2, CLUNK = 80.4, D3B = 83.6, LIFT0 = 84.4, LIFT1 = 87.2, CHL = 87.8,
  OPEN = 92.8, CKT = 102.4, CKC = 103.0, BRACE = 123.0, FILL = 130.6, FALL2 = 133.6, PLONK2 = 133.95, PULL0 = 144.6, PULL1 = 145.8, F1A = 146.4, F1B = 148.4, FIN = 148.6, TEASE = 153.6;
const SPOT = { klik: Lp(-2.1, 0.9), lili: Lp(-1.15, 0.75), pip: Lp(-0.35, 0.95), bob: Lp(0.45, 0.75), nana: Lp(1.35, 0.9), blu: Lp(2.25, 1.15) };
const FINP = { klik: Lp(-2.1, 0.75), lili: Lp(-1.25, 0.6), pip: Lp(-0.4, 0.78), bob: Lp(0.45, 0.6), nana: Lp(1.3, 0.75), blu: Lp(2.15, 0.95) };
/* the ten-step row: from the big rock towards the X */
const RD = [0.967, 0.254], RS = [-0.254, 0.967], RA = [-1.775, -1.41], RZ = [-0.18, -0.99];
const ROWO = { klik: -1.0, lili: -0.5, pip: 0, bob: 0.5, nana: 1.0, blu: 1.5 };
const rowPos = (w, u) => Lp(lerp(RA[0], RZ[0], u) + RS[0] * ROWO[w], lerp(RA[1], RZ[1], u) + RS[1] * ROWO[w]);
const rowFace = (w) => Lp(RZ[0] + RD[0] * 6 + RS[0] * ROWO[w], RZ[1] + RD[1] * 6 + RS[1] * ROWO[w]);
const RANGD = { klik: 180, lili: 216, bob: 252, nana: 288, blu: 324, pip: 360 };
const RING = (w) => Lp(0.35 + 0.72 * Math.cos((RANGD[w] * PI) / 180), -0.85 + 0.72 * Math.sin((RANGD[w] * PI) / 180));
const PIPC = Lp(0.95, -0.3), BOBD1 = Lp(-1.55, 2.0), KDP = Lp(1.5, 1.55);
const rowKeys = (w) => [T2(ROW0, null, AUD), T2(ROW0 + 2.2, rowPos(w, 0), rowFace(w)), T2(RC0, rowPos(w, 0), rowFace(w)), T2(RC1, rowPos(w, 1), rowFace(w)), T2(RING0, rowPos(w, 1), XP16), T2(RING0 + 2.0, RING(w), XP16), T2(LIFT1, RING(w), XP16), T2(CHL, RING(w), CHESTP)];
const finKeys = (w, t0) => [T2(t0, null, null), T2(FIN + 1.6, FINP[w], AUD), T2(TEASE, FINP[w], AUD), T2(TEASE + 0.4, FINP[w], TRAINP)];
const fill = (keys) => { for (let i = 0; i < keys.length; i++) { if (!keys[i][1]) keys[i][1] = keys[i - 1][1]; if (keys[i][2] === null && i) keys[i][2] = keys[i - 1][2]; } return keys; };
const bobKeys = keyTrack(fill([T2(0, SPOT.bob, AUD), T2(19.8, SPOT.bob, AUD), T2(GRAB, Lp(0.85, 0.62), SH0), T2(21.8, BOBD1, H1P), T2(29.6, BOBD1, H1P), T2(29.7, BOBD1, AUD), T2(33.0, BOBD1, AUD), T2(34.6, Lp(0.45, 1.15), AUD), ...rowKeys("bob"),
  T2(FILL + 0.4, RING("bob"), CHESTP), T2(132.8, Lp(-1.0, 1.35), XP16), T2(FALL2, H1P, XP16), T2(135.0, H1P, XP16), T2(135.1, H1P, AUD), T2(PULL0, H1P, AUD), T2(PULL1, Lp(-1.0, 2.55), AUD), T2(F1A - 0.2, BOBD1, H1P), T2(F1B, BOBD1, H1P), ...finKeys("bob", F1B)]));
const liliKeys = keyTrack(fill([T2(0, SPOT.lili, AUD), ...rowKeys("lili"), ...finKeys("lili", 147.4)]));
const klikKeys = keyTrack(fill([T2(0, SPOT.klik, AUD), T2(KWALK, SPOT.klik, AUD), T2(34.6, KDP, AUD), T2(COCODROP, KDP, AUD), T2(51.6, SPOT.klik, AUD), ...rowKeys("klik"), T2(FILL + 0.2, RING("klik"), CHESTP), T2(132.0, KDP, H2P), T2(135.0, KDP, H2P), T2(135.1, KDP, H1P), ...finKeys("klik", 147.2)]));
const nanaKeys = keyTrack(fill([T2(0, SPOT.nana, AUD), ...rowKeys("nana"), T2(136.2, RING("nana"), CHESTP), T2(137.2, Lp(-0.4, 2.0), H1P), T2(146.0, Lp(-0.4, 2.0), H1P), ...finKeys("nana", 146.4)]));
const bluKeys = keyTrack(fill([T2(0, SPOT.blu, AUD), ...rowKeys("blu"), T2(FILL + 0.2, RING("blu"), CHESTP), T2(132.0, Lp(2.05, 1.95), H2P), T2(141.0, Lp(2.05, 1.95), H1P), T2(143.0, Lp(-1.62, 2.0), H1P), T2(146.0, Lp(-1.62, 2.0), H1P), ...finKeys("blu", 146.4)]));
const pipKeys = keyTrack(fill([T2(0, SPOT.pip, AUD), T2(PIPGO, SPOT.pip, AUD), T2(51.3, Lp(-0.2, 1.02), MAPG), T2(PICK + 0.5, Lp(-0.2, 1.02), MAPG), T2(PICK + 0.6, Lp(-0.2, 1.02), AUD), ...rowKeys("pip"), T2(88.0, RING("pip"), CHESTP), T2(89.2, PIPC, CHESTP), T2(FILL, PIPC, CHESTP), ...finKeys("pip", 147.0)]));
const posFn = { bob: bobKeys, lili: liliKeys, klik: klikKeys, pip: pipKeys, nana: nanaKeys, blu: bluKeys };
const HZ = 20, NS = DUR * HZ + 2;
@@BUILDTABLES
const TB = buildTables(bobKeys, 0.42), TL = buildTables(liliKeys, 0.55), TK = buildTables(klikKeys, 0.32), TP = buildTables(pipKeys, 0.26), TN = buildTables(nanaKeys, 0.42), TU = buildTables(bluKeys, 0.32);
const tabs = { bob: TB, lili: TL, klik: TK, pip: TP, nana: TN, blu: TU };
const steps = (o) => { const a = []; for (let k = 0; k < 10; k++) a.push([RC0 + 0.15 + o + k * 0.6, 0.32, 0.06]); return a; };
const cheer = (o) => [[LIFT1 + 0.3 + o, 0.45, 0.16], [OPEN + 0.9 + o, 0.45, 0.18], [BRACE + 1.3 + o, 0.45, 0.16], [FIN + 1.8 + o, 0.42, 0.2], [FIN + 2.4 + o, 0.42, 0.2], [FIN + 3.0 + o, 0.42, 0.2]];
const JUMPS = { bob: [[5.0, 0.4, 0.14], ...steps(0), ...cheer(0)], lili: [[56.6, 0.45, 0.18], [CLUNK + 0.4, 0.42, 0.16], ...steps(0.05), ...cheer(0.1)], klik: [[COCOC + 0.6, 0.45, 0.2], [CKC + 0.4, 0.4, 0.15], ...steps(0.1), ...cheer(0.2)],
  pip: [[95.6, 0.45, 0.18], [118.6, 0.4, 0.12], ...steps(0.02), ...cheer(0.05)], nana: [[60.4, 0.4, 0.12], ...steps(0.08), ...cheer(0.15)], blu: [[0.6, 0.4, 0.2], [70.0, 0.5, 0.22], ...steps(0.12), ...cheer(0.25)] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const tiptoe = (t) => false;
const holeY = (t) => t < FALL2 ? 0 : t < PULL0 ? -0.42 * ss(seg(t, FALL2, PLONK2)) + (inW(t, PLONK2, PLONK2 + 0.3) ? 0.05 * Math.sin(seg(t, PLONK2, PLONK2 + 0.3) * PI) : 0) : t < PULL1 ? -0.42 * (1 - ss(seg(t, PULL0, PULL1))) + Math.sin(seg(t, PULL0, PULL1) * PI) * 0.35 : 0;
const yOff = { bob: holeY, klik: () => 0, lili: () => 0, nana: () => 0, blu: () => 0, pip: () => 0 };
const poseOf = (who) => (t) => { const r = posFn[who](t); return { x: r.p.x, y: surfaceY(r.p) + jumpY(who, t) + yOff[who](t), z: r.p.z, ry: tabs[who].ry(t) }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik"), pipPose = poseOf("pip"), nanaPose = poseOf("nana"), bluPose = poseOf("blu");

/* @@PROPS */
who2c.pip = pip; who2c.nana = nana; who2c.blu = blu;
const RIG = { bob: RB, lili: RL, klik: RK, pip: RP, nana: RN, blu: RU };
const hand = (rig, side) => { const a = (side > 0 ? rig.P.armL || rig.P.clawL : rig.P.armR || rig.P.clawR); const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const hands = (rig) => hand(rig, 1).add(hand(rig, -1)).multiplyScalar(0.5);
const fwdOf = (c) => V(0, 0, 1).applyQuaternion(c.quaternion).setY(0).normalize();
const gnd = (p, dy = 0) => { const q = p.clone(); q.y = surf9(q) + dy; return q; };
const hatTop = () => RB.P.hat.localToWorld(V(0, 0.14, 0));
const frac = (x) => x - Math.floor(x);
const UP = V(0, 1, 0);
const windK = (t) => 0.12 + 0.05 * Math.sin(t * 0.3);
/* soil clumps */
DG.clumps(D1A, D1B, () => gnd(H1P, 0.05), () => H1.pileTop(), { rate: 4 });
DG.clumps(KD0, KD1, () => gnd(H2P, 0.05), () => H2.pileTop(), { rate: 9, size: 0.03 });
DG.clumps(D3A, D3B, () => gnd(XP16, 0.05), () => H3.pileTop(), { rate: 8 });
DG.clumps(FILL + 1.2, FILL + 4.0, () => H2.pileTop(), () => gnd(H2P, 0.05), { rate: 6 });
DG.clumps(FILL + 0.6, FILL + 3.4, () => H3.pileTop(), () => gnd(XP16, 0.05), { rate: 6 });
DG.clumps(F1A, F1B, () => H1.pileTop(), () => gnd(H1P, 0.05), { rate: 4 });
DG.clearAround(1.35);
const setShovel = (t) => { let tip, u; const Hc = gnd(H1P);
  if (t < GRAB + 0.3) { tip = gnd(SH0, -0.08); u = V(0.08, 1, 0).normalize(); }
  else if (t < D1A) { const g = hand(RB, 1); tip = g.clone().addScaledVector(fwdOf(bob), 0.3).add(V(0, -0.62, 0)); u = g.sub(tip).normalize(); }
  else if (t < D1B) { const ph = frac((t - D1A) * 0.8); const bot = Hc.clone().add(V(0, -0.12, 0)), rim = Hc.clone().add(V(0, 0.15, 0)), top = H1.pileTop().add(V(0, 0.12, 0));
    tip = ph < 0.45 ? lerpV(rim, bot, ss(ph / 0.45)) : ph < 0.7 ? lerpV(bot, top, ss((ph - 0.45) / 0.25)) : lerpV(top, rim, ss((ph - 0.7) / 0.3)); u = hands(RB).sub(tip).normalize(); }
  else { const base = H1.pileTop().add(V(0, -0.1, 0)); const lean = V(0, 1, 0).addScaledVector(Hc.clone().sub(base).setY(0).normalize(), 0.18).normalize();
    if (t < FALL2 + 0.05) { tip = base; u = lean; }
    else if (t < PLONK2) { tip = base; const d = hatTop().add(V(0, 0.05, 0)).sub(base).normalize(); u = lean.clone().lerp(d, ss(seg(t, FALL2 + 0.05, PLONK2))).normalize(); }
    else if (t < F1A - 0.3) { tip = base; const d = hatTop().add(V(0, 0.05, 0)).sub(base).normalize(); const hz = d.clone().setY(-0.02).normalize(); const k = ss(seg(t, PLONK2 + 0.1, PLONK2 + 0.5)); u = d.clone().lerp(hz, k).normalize(); if (t < PLONK2 + 0.1) u.y += 0.08 * Math.sin(seg(t, PLONK2, PLONK2 + 0.1) * PI); u.normalize(); }
    else if (t < F1B) { const ph = frac((t - F1A) * 0.9); const top = H1.pileTop().add(V(0, 0.05, 0)), rim = Hc.clone().add(V(0, 0.2, 0)); tip = ph < 0.4 ? top : ph < 0.7 ? lerpV(top, rim, ss((ph - 0.4) / 0.3)) : lerpV(rim, top, ss((ph - 0.7) / 0.3)); u = hands(RB).sub(tip).normalize(); }
    else { tip = gnd(Lp(-1.75, 1.55), 0.02); u = RT13.clone().add(V(0, 0.02, 0)).normalize(); } }
  SHOVEL.position.copy(tip); SHOVEL.quaternion.setFromUnitVectors(UP, u); };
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

  [BANNER, BROLL, TABLE15, STOOL, SNACK15, SCRAP, ...POLES15, ...GIFTS, ...CRATE15].forEach((o) => (o.visible = false));
  /* holes */
  H1.set(t < F1A ? ss(seg(t, D1A, D1B)) : 1 - ss(seg(t, F1A, F1B)));
  H2.set(t < FILL ? ss(seg(t, KD0, KD1)) : 1 - ss(seg(t, FILL + 1.2, FILL + 4.0)));
  H3.set(t < FILL ? 0.8 * ss(seg(t, D3A, CLUNK)) + 0.2 * ss(seg(t, CLUNK, D3B)) : 1 - ss(seg(t, FILL + 0.6, FILL + 3.4)));
  { const s = t < XPOP ? 0 : t < D3A ? Math.min(1, seg(t, XPOP, XPOP + 0.25) * 1.15) - 0.15 * Math.max(0, seg(t, XPOP + 0.25, XPOP + 0.4)) * (t < XPOP + 0.4 ? 1 : 0) : 1 - ss(seg(t, D3A, D3A + 0.4)); XMARK.visible = s > 0.01; XMARK.scale.setScalar(Math.max(0.01, s)); }
  setShovel(t);
  /* the map */
  { let p, roll = 0, face = null, flat = false;
    if (t < GRAB) { p = hands(RB).add(V(0, 0.1, 0)).addScaledVector(fwdOf(bob), 0.14); face = fwdOf(bob); }
    else if (t < PICK) { const a = hands(RB).add(V(0, 0.1, 0)), g = gnd(MAPG, 0.01); const u = seg(t, GRAB, GRAB + 0.5); p = t < GRAB + 0.5 ? lerpV(a, g, u * u) : g; flat = true; roll = PI; }
    else if (t < RING0) { const a = gnd(MAPG, 0.01), h = hands(RP).add(V(0, -0.02, 0)).addScaledVector(fwdOf(pip), 0.24); const u = ss(seg(t, PICK, PICK + 0.4)); p = lerpV(a, h, u); face = t < ROW0 ? TOA(pip)().setY(0).normalize() : fwdOf(pip); roll = PI * (1 - ss(seg(t, TURNMAP, TURNMAP + 0.6))); }
    else { const a = hands(RP).add(V(0, -0.02, 0)).addScaledVector(fwdOf(pip), 0.24), g = gnd(Lp(1.35, -0.45), 0.01); const u = seg(t, RING0, RING0 + 0.5); p = t < RING0 + 0.5 ? lerpV(a, g, u) : g; flat = true; }
    MAP15.visible = true; MAP15.position.copy(p); MAP15.up.set(0, 1, 0);
    if (flat) { MAP15.up.copy(FW13).negate(); MAP15.lookAt(p.clone().add(UP)); } else MAP15.lookAt(p.clone().add(face));
    MAP15.rotateZ(roll); }
  /* the old boot */
  { BOOT16.visible = t > BOOTUP; const hp = () => hands(RB).add(V(0, 0.04, 0)).addScaledVector(fwdOf(bob), 0.16); const g = gnd(BOBD1.clone().addScaledVector(RT13, -0.4).addScaledVector(FW13, 0.15), 0.0);
    if (t < BOOTUP + 0.4) { BOOT16.position.copy(lerpV(gnd(H1P, -0.2), hp(), ss(seg(t, BOOTUP, BOOTUP + 0.4)))); BOOT16.rotation.set(0.4, bob.rotation.y, 0.3); }
    else if (t < TOSS) { BOOT16.position.copy(hp()); BOOT16.rotation.set(0.3 + 0.15 * Math.sin(t * 5), bob.rotation.y + PI / 2, 0.2); }
    else if (t < PLONK1) { const u = seg(t, TOSS, PLONK1); const p = lerpV(hp(), hatTop().add(V(0, 0.04, 0)), u); p.y += Math.sin(u * PI) * 0.7; BOOT16.position.copy(p); BOOT16.rotation.set(u * 9, bob.rotation.y, u * 3); }
    else if (t < BOFF) { const w = Math.exp(-(t - PLONK1) * 2.5); BOOT16.position.copy(hatTop().add(V(0, 0.03, 0))); BOOT16.rotation.set(0.25 * w * Math.sin(t * 14), bob.rotation.y + 0.6, 0.35 + 0.2 * w * Math.sin(t * 11)); }
    else { const u = seg(t, BOFF, BOFF + 0.5); const p = lerpV(hatTop(), g, u * u); BOOT16.position.copy(t < BOFF + 0.5 ? p : g); BOOT16.rotation.set(0, LROT + 0.8, u * 1.57); } }
  /* the coconut */
  { COCO16.visible = t > COCOUP; const g = gnd(Lp(2.05, 1.5), 0.09);
    if (t < COCOC) { const u = seg(t, COCOUP, COCOC); const p = lerpV(gnd(H2P, -0.1), hand(RK, 1).add(V(0, 0.08, 0)), u); p.y += Math.sin(u * PI) * 0.9; COCO16.position.copy(p); COCO16.rotation.set(u * 8, u * 3, 0); }
    else if (t < COCODROP) { COCO16.position.copy(hand(RK, 1).add(V(0, 0.08, 0))); COCO16.rotation.set(0.3, t * 0.5, 0); }
    else { const u = seg(t, COCODROP, COCODROP + 0.5); const p = lerpV(hand(RK, 1).add(V(0, 0.08, 0)), g, u * u); COCO16.position.copy(t < COCODROP + 0.5 ? p : g); } }
  /* the chest */
  { CHEST16.visible = t > D3A; CHEST16.rotation.set(0, LROT, 0); const g0 = surf9(XP16); let p;
    if (t < LIFT0) p = V(XP16.x, g0 - 0.4, XP16.z);
    else if (t < LIFT1) { const u = seg(t, LIFT0, LIFT1); const k = (ss(seg(u, 0, 0.3)) + ss(seg(u, 0.35, 0.65)) + ss(seg(u, 0.7, 1))) / 3; p = V(XP16.x, g0 - 0.4 + 0.42 * k, XP16.z); CHEST16.rotation.z = 0.05 * Math.sin(t * 12) * (1 - u); }
    else if (t < CHL) { const u = ss(seg(t, LIFT1, CHL)); p = lerpV(V(XP16.x, g0 + 0.02, XP16.z), gnd(CHESTP, 0.0), u); p.y += Math.sin(u * PI) * 0.15; }
    else p = gnd(CHESTP, 0.0);
    CHEST16.position.copy(p); const o = ss(seg(t, OPEN, OPEN + 0.8)); LID16.rotation.x = -1.95 * o + (inW(t, OPEN + 0.8, OPEN + 1.3) ? 0.12 * Math.sin(seg(t, OPEN + 0.8, OPEN + 1.3) * PI) : 0);
    CHESTL.intensity = 1.6 * o * (t < FILL ? 1 : 1 - seg(t, FILL, FILL + 2)) * (1 + 0.1 * Math.sin(t * 3)); }
  /* bracelets */
  { const ws = Object.keys(BRACE16); ws.forEach((w, i) => { const g = BRACE16[w]; g.visible = t > OPEN + 0.3; if (!g.visible) return; const inC = CHEST16.localToWorld(V(-0.15 + (i % 3) * 0.15, 0.255 + (t > 95.4 ? 0.02 * Math.sin(t * 2 + i) + 0.03 : 0), i < 3 ? -0.06 : 0.07));
      const R = RIG[w]; const arm = R.P.armL || R.P.clawL; const wr = hand(R, 1); const sh = arm.getWorldPosition(V()); const ax = wr.clone().sub(sh).normalize(); const wp = wr.clone().addScaledVector(ax, -0.035); const t0 = BRACE + i * 0.12;
      if (t < t0) { g.position.copy(inC); g.quaternion.setFromUnitVectors(V(0, 0, 1), UP); }
      else if (t < t0 + 0.7) { const u = ss(seg(t, t0, t0 + 0.7)); const p = lerpV(inC, wp, u); p.y += Math.sin(u * PI) * 0.5; g.position.copy(p); g.quaternion.setFromUnitVectors(V(0, 0, 1), UP.clone().lerp(ax, u).normalize()); g.rotateZ(u * 6); }
      else { g.position.copy(wp); g.quaternion.setFromUnitVectors(V(0, 0, 1), ax); } }); }
  /* Klik's cookie */
  { CK16.visible = t > OPEN + 0.3 && t < 107.2; const inC = CHEST16.localToWorld(V(0.16, 0.27, 0.06));
    if (t < CKT) CK16.position.copy(inC); else if (t < CKC) { const u = seg(t, CKT, CKC); const p = lerpV(inC, hand(RK, 1).add(V(0, 0.06, 0)), u); p.y += Math.sin(u * PI) * 0.5; CK16.position.copy(p); } else CK16.position.copy(hand(RK, 1).add(V(0, 0.06, 0)));
    CK16.rotation.set(t > CKT && t < CKC ? (t - CKT) * 12 : 0.4, 0, 0.2); CK16.scale.setScalar(1.4 * (1 - 0.75 * seg(t, 104.6, 107.0))); }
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
const CHT = () => CHEST16.localToWorld(V(0, 0.3, 0));
const watchT = (who, t) => { if (t >= GRAB && t < 33) return who === "bob" ? (t > BOOTUP && t < TOSS ? BOOT16.position.clone() : gnd(H1P)) : headPos(bob); if (t >= 33 && t < 48) return who === "klik" ? (t < COCOUP ? gnd(H2P) : COCO16.position.clone()) : headPos(klik);
  if (t >= PIPGO && t < 56.4) return MAP15.position.clone(); if (t >= 56.6 && t < ROW0) return PALMP.clone().add(V(0, 2.4, 0)); if (t >= ROW0 && t < RC0) return ROCK16.position.clone(); if (t >= RC0 && t < 72) return gnd(XP16);
  if (t >= RING0 && t < LIFT0) return gnd(XP16); if (t >= LIFT0 && t < FILL) return CHT(); if (t >= FALL2 && t < 146.4) return who === "bob" ? camPos() : headPos(bob); if (t >= TEASE) return TRAINP.clone(); return camPos(); };
const exprAt = (L, t) => { for (const [te, e] of L) if (t < te) return e; return L[L.length - 1][1]; };
const digging = (who, t) => (inW(t, D3A, D3B) && who !== "pip") || (who === "pip" && inW(t, D3A + 0.6, D3B - 0.6));
const filling = (who, t) => (who === "lili" || who === "nana" || who === "pip") ? inW(t, FILL + 0.6, FILL + 3.4) && !(who === "nana" && t > 136) : (who === "klik" || who === "blu") ? inW(t, FILL + 1.6, FILL + 4.0) : false;
const digArms = (R, t, rate = 1.6, k = 1) => { const s = 0.5 + 0.5 * Math.sin(t * rate * PI * 2); armSet(R, 1, 0.6 + 0.8 * s * k, -0.6, 0.6); armSet(R, -1, 0.6 + 0.8 * (1 - s) * k, -0.6, 0.6); if (R.P.body) R.P.body.rotation.x += 0.28; };
const digClaws = (R, t, rate = 2.2) => { const s = 0.5 + 0.5 * Math.sin(t * rate * PI * 2); clawUpR(R, 1, 0.1 + 0.45 * s, 0.4 * s); clawUpR(R, -1, 0.1 + 0.45 * (1 - s), -0.4 * (1 - s)); };
const heave = (R, t) => { armSet(R, 1, 1.0, -0.9, 0.5); armSet(R, -1, 1.0, -0.9, 0.5); if (R.P.body) R.P.body.rotation.x -= 0.15 + 0.08 * Math.sin(t * 7); };
const cheerArms = (R, t, o = 0) => { armSet(R, 1, 2.6 + 0.3 * Math.sin(t * 7 + o), -0.2, 0.4); armSet(R, -1, 2.6 - 0.3 * Math.sin(t * 7 + o), -0.2, 0.4); };
const showWrist = (R, t) => armSet(R, 1, 2.3, -0.6, 1.0);
const cheering = (t) => inW(t, LIFT1 + 0.2, LIFT1 + 1.6) || inW(t, OPEN + 0.8, OPEN + 2.4) || inW(t, BRACE + 1.2, BRACE + 3.0) || inW(t, FIN + 1.7, FIN + 4.2);
const EXB = [[5, "excited"], [19.6, "joy"], [22, "determined"], [27.6, "determined"], [29.2, "confused"], [29.85, "surprise"], [32, "embarrassed"], [34.6, "sad"], [45, "curious"], [51.4, "think"], [56.6, "curious"], [60.4, "excited"], [69.6, "determined"], [72.4, "excited"], [80.4, "determined"], [84.4, "surprise"], [87.2, "determined"], [93, "curious"], [100, "awe"], [110.4, "joy"], [114, "laugh"], [123, "joy"], [130.4, "excited"], [133.6, "proud"], [134.4, "surprise"], [137.6, "embarrassed"], [140.4, "confused"], [144.6, "laugh"], [146, "relief"], [148.4, "joy"], [153.6, "laugh"], [999, "curious"]];
const EXL = [[5, "excited"], [9, "think"], [20.4, "curious"], [26, "nervous"], [30, "surprise"], [33, "laugh"], [41, "curious"], [45, "surprise"], [48, "disappointed"], [51.4, "think"], [56.6, "curious"], [60, "excited"], [73, "joy"], [80.4, "determined"], [84, "excited"], [88, "awe"], [93, "hopeful"], [99.8, "awe"], [103, "excited"], [122, "joy"], [126, "excited"], [133.6, "joy"], [134.6, "surprise"], [138, "laugh"], [148, "joy"], [150, "excited"], [153.6, "joy"], [999, "curious"]];
const EXK = [[9, "excited"], [12.4, "joy"], [15, "hopeful"], [20.4, "curious"], [29.85, "curious"], [33.4, "laugh"], [35.2, "sly"], [41.6, "determined"], [42.4, "surprise"], [45, "joy"], [48, "sad"], [56.6, "curious"], [63, "excited"], [69.6, "joy"], [77, "excited"], [84, "determined"], [93, "hopeful"], [102.4, "awe"], [103.2, "excited"], [107, "joy"], [123, "joy"], [127, "proud"], [133.6, "joy"], [134.6, "surprise"], [148, "laugh"], [153.6, "joy"], [999, "curious"]];
const EXP = [[20.4, "shy"], [23.2, "curious"], [26, "nervous"], [29.85, "curious"], [33, "surprise"], [51.2, "shy"], [54, "hopeful"], [56.6, "curious"], [60, "joy"], [72, "shy"], [80.4, "curious"], [87, "awe"], [88.4, "hopeful"], [93, "hopeful"], [95.2, "awe"], [99.6, "joy"], [114.4, "shy"], [118.2, "touched"], [122, "joy"], [133.6, "joy"], [134.6, "surprise"], [146, "laugh"], [151, "joy"], [153.6, "touched"], [999, "curious"]];
const EXN = [[5, "excited"], [12, "joy"], [15, "hopeful"], [20.4, "curious"], [29.85, "curious"], [33, "nervous"], [37.4, "curious"], [41.6, "disappointed"], [45, "think"], [51, "hopeful"], [56.6, "touched"], [60.4, "excited"], [72, "joy"], [76.4, "determined"], [84, "excited"], [91, "touched"], [107, "joy"], [114.4, "touched"], [122, "joy"], [134.2, "joy"], [137.6, "fear"], [140.4, "nervous"], [144.6, "relief"], [146, "determined"], [148, "laugh"], [153.6, "joy"], [999, "curious"]];
const EXU = [[15.4, "joy"], [19.4, "excited"], [20.4, "curious"], [29.85, "curious"], [33, "laugh"], [41.6, "curious"], [47.8, "laugh"], [51, "think"], [56.6, "proud"], [68.4, "curious"], [70.4, "excited"], [77, "proud"], [84, "determined"], [87.2, "excited"], [93, "proud"], [106.8, "awe"], [110, "touched"], [123, "joy"], [127, "excited"], [133.6, "joy"], [134.4, "surprise"], [137, "laugh"], [143.8, "determined"], [146, "determined"], [153.6, "proud"], [999, "curious"]];
function animBob(t) { let { tk, tg } = common("bob", bob, RB, TB, bobPose, t); let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t);
  tg = lookSpk("bob", t, watchT("bob", t)); f = XP(RB, f, exprAt(EXB, t), 1);
  if (t < GRAB) { armSet(RB, 1, 1.3, -0.7, 0.5); armSet(RB, -1, 1.3, -0.7, 0.5); }
  else if (t < D1A) { armSet(RB, 1, 1.0, -0.6, 0.4); armSet(RB, -1, 1.0, -0.6, 0.4); }
  else if (t < D1B) { const ph = frac((t - D1A) * 0.8); const l = ph < 0.45 ? 0 : ph < 0.7 ? ss((ph - 0.45) / 0.25) : 1 - ss((ph - 0.7) / 0.3); armSet(RB, 1, 0.8 + 0.6 * l, -0.8, 0.5); armSet(RB, -1, 0.8 + 0.6 * l, -0.8, 0.5); RB.P.body.rotation.x += 0.3 * (1 - l); }
  else if (t < TOSS) { armSet(RB, 1, 1.6, -0.6, 0.5); armSet(RB, -1, 1.6, -0.6, 0.5); }
  else if (t < TOSS + 0.45) { armSet(RB, 1, 1.6 + 1.3 * ss(seg(t, TOSS, TOSS + 0.3)), 0.2, 0.6); }
  if (digging("bob", t)) digArms(RB, t, 1.5); if (inW(t, LIFT0, LIFT1)) heave(RB, t);
  if (inW(t, FALL2, PLONK2 + 0.4)) reachUp(RB, t, 0.4); if (inW(t, 135.2, PULL0)) { armSet(RB, 1, 1.5, -0.9, 0.6); armSet(RB, -1, 1.5, -0.9, 0.6); } if (inW(t, PULL0, PULL1)) reachUp(RB, t, 0.1);
  if (inW(t, F1A, F1B)) { const ph = frac((t - F1A) * 0.9); const l = ph < 0.4 ? 0 : ph < 0.7 ? ss((ph - 0.4) / 0.3) : 1 - ss((ph - 0.7) / 0.3); armSet(RB, 1, 0.9 + 0.5 * l, -0.8, 0.5); armSet(RB, -1, 0.9 + 0.5 * l, -0.8, 0.5); }
  if (t > BRACE + 0.9 && inW(t, BRACE + 0.9, BRACE + 3.4)) showWrist(RB, t); if (cheering(t) && t > LIFT1 + 0.1 && !inW(t, FALL2, PULL1)) cheerArms(RB, t);
  finishFace(bob, RB, f, tg, t, 1); const pk = plonk(t); RB.secondary(t, bobPose); if (pk > 0.6 && t < 40) armSet(RB, -1, 2.2, -0.4, 1.6); }
function animLili(t) { let { tk, tg } = common("lili", lili, RL, TL, liliPose, t); let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  tg = lookSpk("lili", t, watchT("lili", t)); f = XP(RL, f, exprAt(EXL, t), 1); f.sparkle = inW(t, 56.6, 60) || inW(t, OPEN, 101) ? 1 : 0;
  if (inW(t, 5.9, 8.4)) armSet(RL, 1, 2.0, -0.7, 0.3); if (inW(t, 56.6, 59.4)) armSet(RL, 1, 2.2, -0.5, 0.2); if (inW(t, CLUNK, CLUNK + 2.4)) armSet(RL, 1, 2.6, -0.2, 1.4);
  if (digging("lili", t) || filling("lili", t)) digArms(RL, t, 1.7); if (inW(t, BRACE + 0.9, BRACE + 3.4)) showWrist(RL, t); if (cheering(t)) cheerArms(RL, t, 1);
  finishFace(lili, RL, f, tg, t, 2); RL.secondary(t, liliPose); }
function animKlik(t) { let { tk, tg } = common("klik", klik, RK, TK, klikPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) }; const free = !tk.mouthOpen && !speaking(t);
  tg = lookSpk("klik", t, watchT("klik", t)); f = XP(RK, f, exprAt(EXK, t), 1);
  if (free && (inW(t, 9.0, 13.4) || inW(t, 42.6, 45.0) || inW(t, 104.4, 107.0))) { munch(f, t, 0.7); clawUp(1, 0.75, 0.2); }
  if (inW(t, KWALK, KD0)) { klik.rotation.x = 0.1 * Math.sin(t * 9); clawUp(1, 0.4, 0.3); clawUp(-1, 0.4, -0.3); }
  if (inW(t, KD0, KD1)) { const s = 0.5 + 0.5 * Math.sin(t * 2.8 * PI * 2); clawUp(1, 0.1 + 0.5 * s, 0.5 * s); clawUp(-1, 0.1 + 0.5 * (1 - s), -0.5 * (1 - s)); klik.rotation.x = 0.25; }
  if (inW(t, COCOC, COCODROP) && !inW(t, 42.6, 45)) clawUp(1, 0.6, 0.2); if (inW(t, CKC, 104.4)) clawUp(1, 0.6, 0.2);
  if (digging("klik", t) || filling("klik", t)) { const s = 0.5 + 0.5 * Math.sin(t * 2.4 * PI * 2); clawUp(1, 0.1 + 0.45 * s, 0.4 * s); clawUp(-1, 0.1 + 0.45 * (1 - s), -0.4 * (1 - s)); }
  if (inW(t, 126.8, 129.4)) clawUp(1, 1, 0.4 * Math.sin(t * 6)); if (inW(t, BRACE + 0.9, BRACE + 3.4)) clawUp(1, 1, 0); if (cheering(t)) { clawUp(1, 0.7 + 0.3 * Math.sin(t * 7), 0.3); clawUp(-1, 0.7 - 0.3 * Math.sin(t * 7), -0.3); }
  finishFace(klik, RK, f, tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { let { tk, tg } = common("pip", pip, RP, TP, pipPose, t); pip.visible = true; let f = { smile: 0.7, happy: 0.2, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6); let bristle = 0;
  tg = lookSpk("pip", t, watchT("pip", t)); f = XP(RP, f, exprAt(EXP, t), 1); f.sparkle = inW(t, 95.2, 100) || t > 151 ? 1 : 0;
  if (inW(t, PICK + 0.2, RING0)) { armSet(RP, 1, 1.3, -0.8, 0.6); armSet(RP, -1, 1.3, -0.8, 0.6); } if (inW(t, 29.85, 31)) bristle = 1 - seg(t, 29.85, 31);
  if (inW(t, OPEN - 0.5, OPEN + 0.6)) armSet(RP, -1, 1.8, -0.9, 0.6); if (inW(t, CKT - 0.4, CKT + 0.2)) armSet(RP, -1, 2.2, -0.5, 0.8);
  if (digging("pip", t) || filling("pip", t)) digArms(RP, t, 1.8, 0.7); if (inW(t, BRACE + 0.9, BRACE + 3.4)) showWrist(RP, t); if (cheering(t)) cheerArms(RP, t, 2);
  finishFace(pip, RP, f, tg, t, 4); RP.curl(0, bristle); RP.secondary(t, pipPose); }
function animNana(t) { let { tk, tg } = common("nana", nana, RN, TN, nanaPose, t); let f = { smile: 0.9, happy: 0.3, ...tk, open: blinkAt(t, 5) }; talkArms(RN, "nana", t);
  tg = lookSpk("nana", t, watchT("nana", t)); f = XP(RN, f, exprAt(EXN, t), 1);
  if (inW(t, 37.6, 39.8)) armSet(RN, 1, 1.6, -0.8, 0.6); if (inW(t, 137.4, PULL0)) armSet(RN, 1, 1.2, -1.0, 0.6); if (inW(t, PULL0, PULL1)) heave(RN, t);
  if (digging("nana", t) || filling("nana", t)) digArms(RN, t, 1.6); if (inW(t, BRACE + 0.9, BRACE + 3.4)) showWrist(RN, t); if (cheering(t)) cheerArms(RN, t, 3);
  (RN.P.ears || []).forEach((e) => { const sp = TN.spd(t); e.rotation.z = -e.userData.s * 0.18 + 0.07 * Math.sin(t * 3 + e.userData.s) + 0.12 * Math.sin(t * 9) * clamp(sp / 1.5); e.rotation.x = -0.15 - 0.12 * clamp(sp / 1.5); });
  finishFace(nana, RN, f, tg, t, 5); RN.secondary(t, nanaPose); }
function animBlu(t) { let { tk, tg } = common("blu", blu, RU, TU, bluPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 6) };
  tg = lookSpk("blu", t, watchT("blu", t)); f = XP(RU, f, exprAt(EXU, t), 1);
  if (inW(t, 15.4, 18.0)) clawUpR(RU, 1, 1, 0.3 * Math.sin(t * 6)); if (inW(t, 68.6, 70.8)) { clawUpR(RU, 1, 1, 0.3); clawUpR(RU, -1, 1, -0.3); }
  if (digging("blu", t) || filling("blu", t)) digClaws(RU, t); if (inW(t, LIFT0, LIFT1) || inW(t, PULL0, PULL1)) { clawUpR(RU, 1, 0.5, 0.5 * Math.sin(t * 7)); clawUpR(RU, -1, 0.5, -0.5 * Math.sin(t * 7)); }
  if (inW(t, BRACE + 0.9, BRACE + 3.4)) clawUpR(RU, 1, 1, 0); if (cheering(t)) { clawUpR(RU, 1, 0.7 + 0.3 * Math.sin(t * 7 + 3), 0.3); clawUpR(RU, -1, 0.7 - 0.3 * Math.sin(t * 7 + 3), -0.3); }
  if (speaking(t) === "blu") tg = camPos(); finishFace(blu, RU, f, tg, t, 6); RU.secondary(t, bluPose); }

/* @@PARTICLES */
let confettiAt = [OPEN + 0.3, BRACE + 1.3, FIN + 1.8]; let confettiCenter = [CHESTP.clone(), XP16.clone(), Lp(0, 0.7)];
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#c8d8a4", 5, 0.5, 0.02, 0.4, 0.3, 2); });
{ const P_ = poseOf("bob")(PLONK1); burst(PLONK1, V(P_.x, P_.y + 1.0, P_.z), "#ffe066", 14, 1.4, 0.03, 0.5, 0.6, 1); }
burst(BOFF + 0.5, Lp(-1.95, 2.15, 0.05), "#c8b088", 10, 0.8, 0.025, 0.5, 0.4, 2);
burst(COCOUP, Lp(1.5, 2.0, 0.08), "#7a5236", 16, 1.2, 0.03, 0.6, 0.8, 4);
burst(CLUNK, Lp(0.35, -0.85, 0.05), "#ffe08a", 12, 0.9, 0.025, 0.5, 0.8, 1);
burst(LIFT1, Lp(0.35, -0.85, 0.1), "#7a5236", 18, 1.2, 0.03, 0.6, 0.6, 4);
burst(OPEN + 0.4, Lp(0.35, -0.25, 0.4), "#ffd23a", 30, 1.4, 0.03, 1.0, 1.2, 0.5); burst(OPEN + 0.6, Lp(0.35, -0.25, 0.4), "#fff4b0", 20, 1.0, 0.025, 1.2, 1.4, 0.3);
burst(PLONK2, Lp(-1.0, 2.0, 0.05), "#8a6040", 20, 1.3, 0.03, 0.6, 0.6, 4); { const P_ = poseOf("bob")(PLONK2 + 0.05); burst(PLONK2 + 0.05, V(P_.x, P_.y + 1.0, P_.z), "#ffe066", 12, 1.2, 0.03, 0.5, 0.6, 1); }
burst(PULL1, Lp(-1.0, 2.55, 0.05), "#c8d8a4", 14, 1.0, 0.025, 0.5, 0.5, 2);
[0, 0.7, 1.4].forEach((d) => burst(TEASE + 0.6 + d, TRAINP.clone(), "#f4f4f4", 16, 0.5, 0.12, 2.2, 1.2, -0.2));

/* @@SHOTS */
const CW = (p, l, fov) => C(p, l, fov);
const atC = (c, dir, d = 1.5, side = 0, dy = 0.04, fov = 30) => () => { const hp = headPos(c); const D = (typeof dir === "function" ? dir() : dir).clone().setY(0).normalize(); const S = V(-D.z, 0, D.x); const p = hp.clone().addScaledVector(D, d).addScaledVector(S, side); p.y += dy; return CW(p, hp, fov); };
const TOA = (c) => () => AUD.clone().sub(c.position);
const L3 = (x, y, h) => Lp(x, y, h);
const FWD = (c) => () => fwdOf(c);
const ROWD = () => Lp(RD[0], RD[1]).sub(Lp(0, 0));
const rowC = (t) => { const u = clamp((t - RC0) / (RC1 - RC0)); return Lp(lerp(RA[0], RZ[0], u) + RS[0] * 0.25, lerp(RA[1], RZ[1], u) + RS[1] * 0.25); };
const SHOTS = [
  [0, () => CW(L3(0.2, 4.6, 1.2), L3(0.2, 0.8, 0.8), 44)],
  [1.4, atC(bob, TOA(bob), 1.5, 0.15, 0.08, 32)],
  [LOGO0, () => CW(L3(0, 7.5, 2.6), L3(0, 0, 1.2), 50)],
  [LOGO0 + 3.0, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [8.8, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [11.8, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 30)],
  [15.2, atC(blu, TOA(blu), 1.4, 0.1, 0.05, 30)],
  [19.2, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [20.6, () => CW(L3(0.4, 4.8, 1.3), L3(-0.4, 1.2, 0.6), 46)],
  [22.4, () => CW(L3(-0.2, 3.3, 0.9), L3(-1.25, 2.0, 0.45), 44)],
  [23.2, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [25.2, () => CW(gnd(MAPG, 0.62).addScaledVector(FW13, 0.35), gnd(MAPG, 0.0), 34)],
  [26.6, atC(bob, () => Lp(-0.9, 3.4).sub(bob.position), 2.0, 0.3, 0.35, 34)],
  [28.9, () => CW(L3(-0.7, 3.5, 0.95), L3(-1.5, 2.0, 0.85), 42)],
  [30.4, atC(bob, TOA(bob), 1.5, 0.1, -0.08, 32)],
  [33.4, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [35.0, () => CW(L3(1.0, 3.5, 0.9), L3(1.5, 1.8, 0.4), 44)],
  [37.4, atC(nana, TOA(nana), 1.4, -0.1, 0.05, 30)],
  [39.4, () => CW(L3(1.75, 2.95, 0.75), L3(1.5, 1.75, 0.45), 42)],
  [41.4, atC(klik, TOA(klik), 1.25, 0.15, 0.12, 30)],
  [44.8, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [47.8, atC(blu, TOA(blu), 1.4, 0.1, 0.05, 30)],
  [50.6, () => CW(L3(0.3, 3.2, 0.9), L3(-0.2, 1.1, 0.4), 42)],
  [51.6, atC(pip, TOA(pip), 1.2, 0.3, 0.12, 30)],
  [53.6, () => CW(MAP15.position.clone().addScaledVector(TOA(pip)().setY(0).normalize(), 0.55).add(V(0, 0.08, 0)), MAP15.position.clone(), 36)],
  [56.4, () => CW(L3(0.3, 2.3, 1.9), L3(0.3, -2.2, 0.9), 52)],
  [58.6, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [60.2, atC(nana, TOA(nana), 1.4, -0.1, 0.05, 30)],
  [61.6, () => CW(L3(1.4, -2.9, 2.0), L3(-1.3, -0.5, 0.4), 46)],
  [63.6, (u, t) => { const c = rowC(t); return CW(c.clone().addScaledVector(ROWD(), 3.2).add(V(0, 0.95, 0)), c.clone().add(V(0, 0.45, 0)), 46); }],
  [65.6, atC(bob, ROWD, 1.4, 0.2, 0.05, 32)],
  [66.8, atC(klik, ROWD, 1.2, 0.4, 0.1, 32)],
  [68.4, atC(blu, ROWD, 1.4, 0.2, 0.05, 32)],
  [69.7, () => CW(L3(1.5, 0.2, 1.2), L3(0.35, -0.85, 0.1), 42)],
  [72.2, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [74.0, () => CW(L3(0.35, 2.4, 1.4), L3(0.35, -0.9, 0.5), 46)],
  [76.2, atC(nana, TOA(nana), 1.4, -0.1, 0.05, 30)],
  [77.6, () => CW(L3(0.35, 1.5, 0.95), L3(0.35, -1.0, 0.45), 46)],
  [80.2, atC(lili, TOA(lili), 1.3, 0.1, 0.05, 30)],
  [82.2, () => CW(L3(0.35, -0.2, 1.35), L3(0.35, -0.85, 0.0), 40)],
  [83.8, atC(blu, TOA(blu), 1.3, 0.1, 0.05, 30)],
  [85.0, () => CW(L3(0.6, 1.6, 0.85), L3(0.35, -0.75, 0.4), 44)],
  [88.4, atC(pip, TOA(pip), 1.15, 0.3, 0.15, 30)],
  [91.0, atC(nana, TOA(nana), 1.4, -0.1, 0.05, 30)],
  [92.6, () => CW(L3(0.35, 0.8, 0.75), CHESTP.clone().add(V(0, 0.25, 0)), 38)],
  [95.2, atC(pip, TOA(pip), 1.15, 0.3, 0.15, 30)],
  [97.4, () => CW(CHEST16.localToWorld(V(0, 0.7, 0.45)), CHEST16.localToWorld(V(0, 0.22, 0)), 36)],
  [99.6, atC(lili, TOA(lili), 1.3, 0.1, 0.05, 30)],
  [102.2, () => CW(L3(0.05, 0.9, 0.9), L3(-0.1, -0.6, 0.55), 46)],
  [103.6, atC(klik, TOA(klik), 1.25, 0.1, 0.1, 30)],
  [106.8, atC(blu, TOA(blu), 1.3, 0.1, 0.05, 30)],
  [110.2, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [114.4, atC(nana, TOA(nana), 1.4, -0.1, 0.05, 30)],
  [118.2, atC(pip, TOA(pip), 1.15, -0.3, 0.15, 30)],
  [122.2, atC(lili, TOA(lili), 1.3, 0.1, 0.05, 30)],
  [123.0, () => CW(L3(0.35, 1.9, 1.15), L3(0.35, -0.9, 0.6), 46)],
  [126.8, atC(klik, TOA(klik), 1.3, 0.15, 0.12, 30)],
  [130.2, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [131.2, () => CW(L3(0.0, 4.6, 1.5), L3(-0.2, 0.4, 0.5), 48)],
  [133.0, () => CW(L3(0.4, 2.9, 0.8), L3(-1.0, 1.75, 0.5), 40)],
  [135.0, () => CW(gnd(H1P.clone().addScaledVector(FW13, 1.3), 0.5), headPos(bob).add(V(0, -0.04, 0)), 34)],
  [137.4, atC(nana, TOA(nana), 1.3, -0.3, 0.1, 30)],
  [140.2, () => CW(gnd(H1P.clone().addScaledVector(FW13, 1.25).addScaledVector(RT13, 0.3), 0.5), headPos(bob).add(V(0, -0.04, 0)), 34)],
  [143.8, atC(blu, TOA(blu), 1.3, -0.3, 0.1, 30)],
  [144.6, () => CW(L3(-1.0, 3.9, 1.1), L3(-1.0, 2.1, 0.5), 46)],
  [146.4, () => CW(L3(0.2, 4.9, 1.4), L3(-0.4, 0.8, 0.6), 48)],
  [148.0, atC(lili, TOA(lili), 1.3, 0.1, 0.05, 30)],
  [149.4, () => CW(L3(0, 4.0, 1.1), L3(0, 0.6, 0.7), 46)],
  [151.0, atC(pip, TOA(pip), 1.15, 0.3, 0.15, 30)],
  [152.6, atC(klik, TOA(klik), 1.3, -0.2, 0.1, 30)],
  [154.4, () => CW(L3(-1.4, 4.0, 1.1), L3(2.6, -1.2, 1.0), 46)],
  [ENDC, (u) => CW(L3(0, 6.6, 1.6 + u * 0.03), L3(0, -0.4, 1.6), 52)],
];
SHOTS.forEach((s, i) => { const f = s[1], d = (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : DUR) - s[0]; s[1] = (u, t) => f(u, t, d); });

/* @@OVERLAY */
SPEAK_COL.pip = "#e0a870"; SPEAK_COL.nana = "#ff9ab8"; SPEAK_COL.blu = "#5aa8ff";
function overlay(t) { const g = g2, s = W / 1920;
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(23.0, "DIG DIG!", gnd(H1P, 0.6), "#d8964a", -0.08, 90);
  pop(PLONK1, "PLONK!", headPos(bob).add(V(0, 0.45, 0)), "#ffd23a", 0.08, 80);
  pop(COCOUP + 0.3, "BOING!", gnd(H2P, 0.9), "#9ad0ff", -0.08, 90);
  pop(CLUNK, "CLUNK!", gnd(XP16, 0.5), "#ffb03a", 0.08, 100);
  pop(LIFT0 + 0.8, "HEAVE HO!", gnd(XP16, 0.9), "#7ad06a", -0.06, 100);
  pop(OPEN + 0.5, "WOW!", CHESTP.clone().add(V(0, 0.8, 0)), "#ffd23a", 0.06, 120);
  pop(PLONK2, "PLONK!", headPos(bob).add(V(0, 0.4, 0)), "#ffd23a", -0.08, 90);
  pop(TEASE + 0.6, "CHOO CHOO?", TRAINP.clone(), "#ffffff", 0.06, 90);
  if (t > LOGO0 && t < LOGO0 + 3.0) { g.save(); g.globalAlpha = seg(t, LOGO0 + 1.0, LOGO0 + 1.3) * (1 - seg(t, LOGO0 + 2.5, LOGO0 + 2.9)); text(g, "Episode 16:  The Treasure Map", W / 2, H * 0.68, 60 * s, "#ffd890", { sc: back(seg(t, LOGO0 + 1.0, LOGO0 + 1.3)) }); g.restore(); }
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "Next time: The Little Train!", W / 2, H * 0.64, 70 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "Friends find treasure together!", W / 2, H * 0.75, 48 * s, "#ffd890"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp16.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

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
  DG.update(t); { const close = s2.pos.distanceTo(s2.look) < 3.2 && s2.pos.y - SEA_Y < 1.8; SHORE14.forEach((o) => (o.visible = !close)); if (s2.pos.distanceTo(s2.look) < 3.2) WIRES14.forEach((w) => { if (!w.o.visible) return; w.o.updateMatrixWorld(true); const c = w.o.geometry.boundingSphere.center.clone().applyMatrix4(w.o.matrixWorld); const r = w.o.geometry.boundingSphere.radius * w.o.matrixWorld.getMaxScaleOnAxis(); if (s2.pos.distanceTo(c) < r + 1.5) w.o.visible = false; }); }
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
window.renderAt = renderAt; window.DUR = DUR; window.__D = { groundH, WV, Hp, scene, bob, lili, klik, pip, nana, blu, camera, SB, Mp, toM, LHC, LHG, LP, Lp, DG, H1, H2, H3, CHEST16, LID16, BOOT16, SHOVEL, MAP15, surf9, klikPose, V, LP, RT13, FW13 };
const projX = (p) => { p.project(camera); return p.z < 1 && Math.abs(p.x) < 1.15 ? p.x : null; };
window.panAt = (w, t) => { renderAt(t); return projX(headPos(who2c[w])); };
window.panPt = (a, b, h, t) => { renderAt(t); return projX(My(a, b, h)); };
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
