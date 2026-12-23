/* @@MOTION */
function surfaceY(p) { return surf9(p); }
const M_ = (a, b) => Mp(a, b);
const T2 = (t, p, f) => [t, p, f];
const AUD = Lp(0, 3.4, 0.6);
/* timeline */
const HFALL0 = 0.5, HFALL1 = 1.4, ROLL0 = 22.2, ROLL1 = 27.2, GLIFT0 = 27.6, GLIFT1 = 29.0, CRASH = 29.4, PLONK1 = 29.95, SHAKE1 = 33.4,
  CKP0 = 35.8, HEADUP0 = 37.8, HEADUP1 = 38.8, EAT0 = 39.6, EAT1 = 41.6, HFALL2 = 42.8, HFALL3 = 43.7, PAT0 = 57.4, PAT1 = 63.6, SROLL0 = 64.2, SROLL1 = 67.4,
  SLIFT0 = 68.4, SLIFT1 = 71.8, SET = 72.4, SCARF0 = 80.8, SCARF1 = 82.0, HOORAY = 82.6, NOSE18 = 97.0, EYES18 = 99.6, BTN = 102.6, SMILE18 = 105.2,
  ANG0 = 111.0, ANG1 = 118.4, MUG0 = 123.6, SB0 = 131.0, BACK0 = 132.0, BUMP = 133.8, PLONK2 = 134.2, FIN = 148.6, TEASE = 153.6;
const SMF = AUD.clone().sub(SMP).setY(0).normalize(), SMS = V(-SMF.z, 0, SMF.x);       // snowman front / side
const sm = (f, s) => SMP.clone().addScaledVector(SMF, f).addScaledVector(SMS, s);
const SPOT = { nana: sm(1.0, -1.1), lili: sm(0.8, 1.5), klik: sm(1.6, -0.35), pip: sm(1.35, 0.25), bob: sm(1.25, 0.75), blu: sm(1.7, 1.2) };
const HEADG = sm(0.55, 0.75);                          // where the heavy head lands
const GROLL0 = Lp(-1.9, 0.9), GROLL1 = sm(0.55, -0.55);
const SROLLA = sm(1.6, 0.7), SROLLB = sm(0.62, 0.42);
const AROUND = (who) => ({ bob: sm(0.42, 0.46), nana: sm(0.42, -0.46), klik: sm(0.55, -0.05), blu: sm(0.12, 0.6), lili: sm(1.05, 0.9), pip: sm(1.1, -0.2) })[who];
const PATP = { bob: sm(0.55, 0.15), nana: sm(0.2, -0.55), klik: sm(0.55, -0.32), pip: sm(0.62, 0.38), lili: sm(0.15, 0.58), blu: sm(-0.45, 0.35) };
const FINP = { klik: sm(1.0, -1.05), lili: sm(1.15, -0.62), pip: sm(1.05, -0.2), bob: sm(1.2, 0.25), nana: sm(1.05, 0.68), blu: sm(1.0, 1.1) };
const ANGP = { lili: ANGELS[0], klik: ANGELS[1], pip: ANGELS[2], nana: ANGELS[3] };
const fill = (keys) => { for (let i = 0; i < keys.length; i++) { if (!keys[i][1]) keys[i][1] = keys[i - 1][1]; if (keys[i][2] === null && i) keys[i][2] = keys[i - 1][2]; } return keys; };
const SMH = () => SMP.clone().add(V(0, 1.0, 0));
const endK = (w) => [T2(144.4, null, null), T2(146.8, FINP[w], AUD), T2(TEASE, FINP[w], AUD), T2(TEASE + 0.3, FINP[w], Lp(1.0, -3.5, 4))];
const angK = (w, i) => [T2(109.4 + i * 0.3, null, null), T2(ANG0 - 0.2 + i * 0.1, ANGP[w].m.position.clone().addScaledVector(SMF, 0.3), AUD), T2(ANG1 + 0.6, ANGP[w].m.position.clone().addScaledVector(SMF, 0.3), AUD)];
const bobKeys = keyTrack(fill([T2(0, SPOT.bob, SMH()), T2(5.0, SPOT.bob, AUD), T2(20.6, SPOT.bob, AUD), T2(ROLL0 - 0.3, GROLL0.clone().addScaledVector(V(GROLL1.x - GROLL0.x, 0, GROLL1.z - GROLL0.z).normalize(), -0.45), GROLL1),
  T2(ROLL1, GROLL1.clone().addScaledVector(V(GROLL1.x - GROLL0.x, 0, GROLL1.z - GROLL0.z).normalize(), -0.75), GROLL1), T2(29.9, null, GROLL1), T2(30.25, null, AUD), T2(SHAKE1 + 1.2, null, AUD), T2(35.4, SPOT.bob, AUD),
  T2(PAT0 - 0.4, null, AUD), T2(PAT0 + 0.6, PATP.bob, SMH()), T2(PAT1, PATP.bob, SMH()), T2(SROLL0 - 0.2, SROLLA.clone().addScaledVector(SMF, 0.42), SMP), T2(SROLL1, SROLLB.clone().addScaledVector(SMF, 0.42), SMP), T2(SLIFT0 - 0.2, AROUND("bob"), SMP), T2(SET + 0.8, AROUND("bob"), SMH()),
  T2(74.6, SPOT.bob, AUD), T2(BTN + 1, SPOT.bob, AUD), T2(SB0, sm(1.25, 0.95), AUD), T2(BACK0, null, SMH()), T2(BUMP, TREEP.clone().add(SMF.clone().multiplyScalar(-0.0)).addScaledVector(V(TREEP.x - SMP.x, 0, TREEP.z - SMP.z).normalize(), -0.35), SMH()), T2(140.6, null, AUD), ...endK("bob")]));
const nanaKeys = keyTrack(fill([T2(0, SPOT.nana, SMH()), T2(1.7, SPOT.nana, AUD), T2(PAT0 - 0.6, SPOT.nana, AUD), T2(PAT0 + 0.4, PATP.nana, SMH()), T2(PAT1, PATP.nana, SMH()), T2(SLIFT0 - 0.2, AROUND("nana"), SMP), T2(SET + 0.8, AROUND("nana"), SMH()), T2(74.4, SPOT.nana, AUD),
  T2(SMILE18 - 1.6, null, AUD), T2(SMILE18 - 0.6, sm(0.42, -0.08), SMH()), T2(SMILE18 + 0.6, sm(0.42, -0.08), SMH()), T2(107.4, SPOT.nana, AUD), ...angK("nana", 3), T2(MUG0 - 1.6, sm(1.0, -0.5), AUD), T2(MUG0 + 1.8, sm(1.0, -0.5), AUD), ...endK("nana")]));
const klikKeys = keyTrack(fill([T2(0, SPOT.klik, SMH()), T2(9.0, SPOT.klik, AUD), T2(34.6, SPOT.klik, AUD), T2(CKP0 - 0.4, sm(0.45, -0.25), SMH()), T2(HEADUP0 - 0.3, sm(0.45, -0.25), SMH()), T2(HEADUP0 - 0.2, HEADG.clone().addScaledVector(SMF, 0.25), HEADG), T2(HEADUP1 - 0.8, sm(0.45, 0.25), SMH()), T2(HFALL2 + 0.4, sm(0.45, 0.25), SMH()),
  T2(45.2, SPOT.klik, AUD), T2(PAT0 - 0.6, SPOT.klik, AUD), T2(PAT0 + 0.4, PATP.klik, SMH()), T2(PAT1, PATP.klik, SMH()), T2(SLIFT0 - 0.2, AROUND("klik"), SMP), T2(SET + 0.8, AROUND("klik"), SMH()), T2(74.4, SPOT.klik, AUD),
  T2(NOSE18 - 1.6, null, AUD), T2(NOSE18 - 0.6, sm(0.42, 0.0), SMH()), T2(NOSE18 + 0.6, sm(0.42, 0.0), SMH()), T2(98.6, SPOT.klik, AUD), ...angK("klik", 1), T2(MUG0 + 1.8, sm(1.3, -0.15), AUD), ...endK("klik")]));
const bluKeys = keyTrack(fill([T2(0, SPOT.blu, SMH()), T2(1.5, SPOT.blu, AUD), T2(48.0, SPOT.blu, AUD), T2(PAT0 - 0.6, SPOT.blu, AUD), T2(PAT0 + 0.6, PATP.blu, SMH()), T2(PAT1, PATP.blu, SMH()), T2(SLIFT0 - 0.2, AROUND("blu"), SMP), T2(SET + 0.8, AROUND("blu"), SMH()), T2(74.6, SPOT.blu, AUD),
  T2(BTN - 1.6, null, AUD), T2(BTN - 0.6, sm(0.42, 0.1), SMP.clone().add(V(0, 0.7, 0))), T2(BTN + 0.6, sm(0.42, 0.1), SMP.clone().add(V(0, 0.7, 0))), T2(104.4, SPOT.blu, AUD), ...endK("blu")]));
const liliKeys = keyTrack(fill([T2(0, SPOT.lili, SMH()), T2(5.0, SPOT.lili, AUD), T2(PAT0 - 0.6, SPOT.lili, AUD), T2(PAT0 + 0.6, PATP.lili, SMH()), T2(PAT1, PATP.lili, SMH()), T2(SLIFT0, AROUND("lili"), SMH()), T2(74.4, SPOT.lili, AUD), ...angK("lili", 0), ...endK("lili")]));
const pipKeys = keyTrack(fill([T2(0, SPOT.pip, SMH()), T2(3.0, SPOT.pip, AUD), T2(PAT0 - 0.6, SPOT.pip, AUD), T2(PAT0 + 0.6, PATP.pip, SMH()), T2(PAT1, PATP.pip, SMH()), T2(SLIFT0, AROUND("pip"), SMH()), T2(79.4, AROUND("pip"), SMH()), T2(SCARF0 - 0.2, sm(0.45, 0.08), SMH()), T2(SCARF1 + 0.4, sm(0.45, 0.08), SMH()), T2(83.4, SPOT.pip, AUD),
  T2(EYES18 - 1.6, null, AUD), T2(EYES18 - 0.6, sm(0.42, 0.12), SMH()), T2(EYES18 + 0.6, sm(0.42, 0.12), SMH()), T2(101.2, SPOT.pip, AUD), ...angK("pip", 2), ...endK("pip")]));
const posFn = { bob: bobKeys, lili: liliKeys, klik: klikKeys, pip: pipKeys, nana: nanaKeys, blu: bluKeys };
const HZ = 20, NS = DUR * HZ + 2;
@@BUILDTABLES
const TB = buildTables(bobKeys, 0.42), TL = buildTables(liliKeys, 0.55), TK = buildTables(klikKeys, 0.32), TPp = buildTables(pipKeys, 0.26), TN = buildTables(nanaKeys, 0.42), TU = buildTables(bluKeys, 0.32);
const tabs = { bob: TB, lili: TL, klik: TK, pip: TPp, nana: TN, blu: TU };
const cheerJ = (o) => [[HOORAY + 0.1 + o, 0.45, 0.2], [HOORAY + 0.7 + o, 0.45, 0.2], [FIN + 1.6 + o, 0.42, 0.2], [FIN + 2.2 + o, 0.42, 0.2], [FIN + 2.8 + o, 0.42, 0.18]];
const JUMPS = { bob: [[5.9, 0.4, 0.14], [19.8, 0.42, 0.18], [140.8, 0.45, 0.16], ...cheerJ(0)], lili: [[56.0, 0.45, 0.18], [75.2, 0.4, 0.14], ...cheerJ(0.1)], klik: [[34.2, 0.4, 0.15], [NOSE18 - 0.25, 0.5, 0.42], [114.2, 0.4, 0.15], ...cheerJ(0.2)],
  pip: [[51.4, 0.4, 0.1], [SCARF0 + 0.1, 0.5, 0.36], [EYES18 - 0.25, 0.5, 0.44], ...cheerJ(0.05)], nana: [[60.0, 0.4, 0.12], [SMILE18 - 0.25, 0.5, 0.4], ...cheerJ(0.15)], blu: [[0.6, 0.4, 0.2], [67.8, 0.45, 0.16], ...cheerJ(0.25)] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const tiptoe = (t) => false;
const lieK = (who, t) => ANGP[who] ? ss(seg(t, ANG0 - 0.2 + 0.1 * Object.keys(ANGP).indexOf(who), ANG0 + 0.5 + 0.1 * Object.keys(ANGP).indexOf(who))) * (1 - ss(seg(t, ANG1, ANG1 + 0.7))) : 0;
const poseOf = (who) => (t) => { const r = posFn[who](t); return { x: r.p.x, y: surfaceY(r.p) + jumpY(who, t), z: r.p.z, ry: tabs[who].ry(t) }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik"), pipPose = poseOf("pip"), nanaPose = poseOf("nana"), bluPose = poseOf("blu");

/* @@PROPS */
who2c.pip = pip; who2c.nana = nana; who2c.blu = blu;
const RIG = { bob: RB, lili: RL, klik: RK, pip: RP, nana: RN, blu: RU };
const hand = (rig, side) => { const a = (side > 0 ? rig.P.armL || rig.P.clawL : rig.P.armR || rig.P.clawR); const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const gnd = (p, dy = 0) => { const q = p.clone(); q.y = surf9(q) + dy; return q; };
const hatTop = () => RB.P.hat.localToWorld(V(0, 0.13, 0));
const windK = (t) => 0.1 + 0.04 * Math.sin(t * 0.3);
const SMTOP = () => SMN.g.localToWorld(V(0, SMN.parts.midTop, 0));
const HEADON = (r) => SMTOP().add(V(0, r * 0.85, 0));
SMN.g.rotation.y = Math.atan2(SMF.x, SMF.z);
const GDIR = V(GROLL1.x - GROLL0.x, 0, GROLL1.z - GROLL0.z).normalize(), GLEN = Math.hypot(GROLL1.x - GROLL0.x, GROLL1.z - GROLL0.z);
const gR = (t) => 0.1 + 0.42 * ss(seg(t, ROLL0, ROLL1));
const gDist = (t) => GLEN * ss(seg(t, ROLL0, ROLL1));
const SRD = V(SROLLB.x - SROLLA.x, 0, SROLLB.z - SROLLA.z), SRL = SRD.length(); SRD.normalize();
const sR = (t) => t < SROLL0 ? 0.05 : 0.05 + 0.14 * ss(seg(t, SROLL0, SROLL1));
const placeK = (t0) => (t) => ss(seg(t, t0, t0 + 0.25));
const fallTo = (o, a, b, u, hop) => { const p = lerpV(a, b, u); p.y += Math.sin(u * PI) * hop; o.position.copy(p); };
{ const p = TREEP; MUGS.forEach((m, i) => { m.userData.home = gnd(sm(0.95, -0.85 + i * 0.12), 0.0); }); }
const MUGW = ["lili", "bob", "klik", "pip", "nana", "blu"];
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
  SN.fall(t > TEASE ? 1 - 0.85 * ss(seg(t, TEASE, TEASE + 2)) : 1);
  /* the heavy head: slides off at the start, Klik puts it back with cookies, it slides off again */
  { const r = 0.29; HEADA.scale.setScalar(r / 0.2); const top = HEADON(r); const g = gnd(HEADG, r * 0.92); HEADA.visible = t < SROLL0;
    if (t < HFALL0) { HEADA.position.copy(top); HEADA.rotation.set(0, 0, 0); }
    else if (t < HFALL1) { const u = seg(t, HFALL0, HFALL1); const tilt = ss(seg(u, 0, 0.35)); const p = top.clone().addScaledVector(SMS, 0.18 * tilt); if (u < 0.35) HEADA.position.copy(p); else fallTo(HEADA, p, g, ss(seg(u, 0.35, 1)), 0.12); HEADA.rotation.set(0, 0, -2.4 * u); }
    else if (t < HEADUP0) { HEADA.position.copy(g); HEADA.rotation.set(0, 0, -2.4); }
    else if (t < HEADUP1) { const u = ss(seg(t, HEADUP0, HEADUP1)); fallTo(HEADA, g, top, u, 0.25); HEADA.rotation.set(0, 0, -2.4 * (1 - u)); }
    else if (t < HFALL2) { HEADA.position.copy(top).add(V(0, 0.03, 0)); HEADA.rotation.set(0, 0, Math.sin(t * 3) * 0.04 * seg(t, EAT0, EAT1)); }
    else if (t < HFALL3) { const u = seg(t, HFALL2, HFALL3); const p = top.clone().addScaledVector(SMS, 0.18 * ss(seg(u, 0, 0.35))); if (u < 0.35) HEADA.position.copy(p); else fallTo(HEADA, p, g, ss(seg(u, 0.35, 1)), 0.1); HEADA.rotation.set(0, 0, -2.4 * u); }
    else { HEADA.position.copy(g); HEADA.rotation.set(0, 0, -2.4); } }
  /* Klik's cookie glue */
  CK18.forEach((c, i) => { const tl = CKP0 + i * 0.6; const dst = SMTOP().addScaledVector(SMS, (i - 1) * 0.09).add(V(0, 0.01, 0)); c.visible = t > 34.6 && t < EAT0 + 0.6 + i * 0.6;
    if (t < tl) c.position.copy(hand(RK, i % 2 ? -1 : 1).add(V(0, 0.06, 0))); else if (t < tl + 0.4) fallTo(c, hand(RK, i % 2 ? -1 : 1), dst, seg(t, tl, tl + 0.4), 0.12); else c.position.copy(dst);
    if (t > EAT0 + i * 0.6) { c.position.copy(lerpV(dst, hand(RK, 1).add(V(0, 0.04, 0)), ss(seg(t, EAT0 + i * 0.6, EAT0 + i * 0.6 + 0.3)))); c.scale.set(2.2 * Math.max(0.1, 1 - seg(t, EAT0 + 0.3 + i * 0.6, EAT0 + 0.6 + i * 0.6)), 1.6, 2.2); } else c.scale.set(2.2, 1.6, 2.2); c.rotation.set(0.1, 0, 0); });
  /* Bob's giant ball: rolls and grows, he heaves it up, it bursts */
  { const r = gR(t), d = gDist(t); GIANT.visible = t > ROLL0 - 0.6 && t < CRASH; GIANT.scale.setScalar(r); const p = GROLL0.clone().addScaledVector(GDIR, d);
    let y = surf9(p) + r * 0.95; if (t > GLIFT0) { const u = seg(t, GLIFT0, GLIFT1); y += Math.min(0.22, u * 0.3) + 0.04 * Math.sin(t * 18) * u; p.addScaledVector(SMS, 0.03 * Math.sin(t * 11) * u); }
    GIANT.position.set(p.x, y, p.z); GIANT.rotation.set(0, 0, 0); GIANT.rotateOnWorldAxis(V(GDIR.z, 0, -GDIR.x), d / Math.max(0.1, r)); }
  CHUNKS.forEach((c, i) => { const a0 = GROLL1.clone().add(V(0, 0.75, 0)); const ang = i * 1.05 + 0.4; const dst = gnd(GROLL1.clone().add(V(Math.cos(ang) * (0.5 + 0.12 * i), 0, Math.sin(ang) * (0.5 + 0.12 * i))), 0.05);
    c.visible = t > CRASH && t < SROLL0; if (!c.visible) return; const u = seg(t, CRASH, CRASH + 0.6 + 0.05 * i); fallTo(c, a0, dst, ss(u), 0.4 + 0.1 * (i % 3)); c.scale.setScalar(1 - 0.25 * seg(t, CRASH + 1, CRASH + 2)); });
  /* snow on Bob's helmet */
  { const on1 = t > PLONK1 && t < SHAKE1 + 0.4, on2 = t > PLONK2; HATSNOW.visible = t > CRASH + 0.15 && t < SHAKE1 + 0.4; HATSNOW2.visible = t > BUMP + 0.05;
    if (HATSNOW.visible) { if (t < PLONK1) fallTo(HATSNOW, GROLL1.clone().add(V(0, 0.9, 0)), hatTop(), seg(t, CRASH + 0.15, PLONK1), 0.7); else HATSNOW.position.copy(hatTop()); HATSNOW.scale.set(1.3, 0.8 * (t > SHAKE1 ? 1 - seg(t, SHAKE1, SHAKE1 + 0.4) : 1), 1.3); }
    if (HATSNOW2.visible) { const tp = TREE18.localToWorld(V(0, 1.35, 0)); if (t < PLONK2) fallTo(HATSNOW2, tp, hatTop(), seg(t, BUMP + 0.05, PLONK2), 0.05); else HATSNOW2.position.copy(hatTop().add(V(0, 0.03, 0))); HATSNOW2.scale.set(1.5, 1.15, 1.5); } }
  /* the tree shakes when Bob bumps into it */
  { const k = t > BUMP ? Math.exp(-(t - BUMP) * 2.5) : 0; TREE18.rotation.z = 0.06 * k * Math.sin((t - BUMP) * 22); TREE18.rotation.x = 0.04 * k * Math.sin((t - BUMP) * 17); }
  /* the small packed head: Bob rolls it, four friends lift it, it sits */
  { const r = sR(t); const k = r / 0.19; const H = SMN.parts.head; H.visible = t > SROLL0 - 0.6; if (H.visible) { const hb = H.children[0]; hb.scale.setScalar(k);
      if (t < SLIFT0) { const d = SRL * ss(seg(t, SROLL0, SROLL1)); const p = SROLLA.clone().addScaledVector(SRD, d); H.position.copy(SMN.g.worldToLocal(gnd(p, r * 0.95))); H.rotation.set(0, 0, 0); hb.rotation.set(d / r, 0, 0); }
      else if (t < SET) { const u = ss(seg(t, SLIFT0, SLIFT1)); const a = SMN.g.worldToLocal(gnd(SROLLB, r * 0.95)); const b = V(0, SMN.parts.midTop + 0.19 * 0.85, 0); const p = a.clone().lerp(b, u); p.y += Math.sin(u * PI) * 0.12 + 0.01 * Math.sin(t * 14) * (1 - u); H.position.copy(p); hb.rotation.x *= 0.95; }
      else { H.position.set(0, SMN.parts.midTop + 0.19 * 0.85, 0); H.rotation.z = t < 76 ? 0.04 * Math.sin((t - SET) * 9) * Math.exp(-(t - SET) * 1.2) : 0; hb.rotation.set(0, 0, 0); } } }
  /* the face: carried parts jump onto the snowman */
  { const carry = (o, who, side, t0, own) => { const k = placeK(t0)(t); o.visible = t > t0 - 3.2 && k < 1; own.forEach((x) => (x.visible = k >= 1)); if (o.visible) { const h = hand(RIG[who], side); o.position.copy(lerpV(h.add(V(0, 0.04, 0)), own[0].getWorldPosition(V()), k)); o.quaternion.copy(own[0].getWorldQuaternion(new THREE.Quaternion())); } };
    carry(HCARROT, "klik", 1, NOSE18, [CARROT]); if (t > 95.6 && t < 96.6) HCARROT.position.copy(headPos(klik).addScaledVector(V(Math.sin(klik.rotation.y), 0, Math.cos(klik.rotation.y)), 0.12));
    HSTONES.forEach((s, i) => carry(s, "pip", i ? -1 : 1, EYES18, [EYES[i]])); BUTTONS.forEach((b, i) => (b.visible = t > BTN + i * 0.35)); SMILE.forEach((s, i) => (s.visible = t > SMILE18 + i * 0.12)); }
  /* Pip's scarf: around Pip's neck until Pip gives it to the snowman */
  { const k = ss(seg(t, SCARF0, SCARF1)); SCARF.visible = k >= 1; PIPSCARF.visible = k < 1; if (PIPSCARF.visible) { const neck = headPos(pip).add(V(0, -0.16, 0)); const dst = SCARF.getWorldPosition(V());
      PIPSCARF.position.copy(lerpV(neck, dst, k)); if (k > 0) PIPSCARF.position.y += Math.sin(k * PI) * 0.25; PIPSCARF.rotation.set(0, lerp(pip.rotation.y, SMN.g.rotation.y, k), 0); PIPSCARF.scale.setScalar(lerp(0.75, 1.2, k)); } }
  /* snow angels press in while the friends sweep their arms */
  ANGELS.forEach((a, i) => a.set(ss(seg(t, ANG0 + 0.6 + 0.1 * i, ANG0 + 4.5))));
  /* cocoa */
  MUGS.forEach((m, i) => { const w = MUGW[i]; const tg = MUG0 + i * 0.25; m.visible = t > MUG0 - 1.5 && t < 144.4; if (!m.visible) return; if (t < tg) { m.position.copy(hand(RN, 1).add(V(0, 0.02 + i * 0.012, 0))); }
    else { const h = hand(RIG[w], 1).add(V(0, -0.02, 0)); const u = ss(seg(t, tg, tg + 0.35)); m.position.copy(lerpV(hand(RN, 1), h, u)); if (u < 1) m.position.y += Math.sin(u * PI) * 0.15; } m.rotation.set(0, 0, 0); });
  /* the kite: spring is coming */
  { KITE.visible = t > TEASE - 0.2; if (KITE.visible) { const u = seg(t, TEASE - 0.2, DUR); KITE.position.copy(sm(-1.5, -2.2)).add(V(0, 2.4 + u * 0.8, 0)).addScaledVector(SMS, u * 1.4); KITE.rotation.set(0.15 * Math.sin(t * 2), Math.atan2(SMF.x, SMF.z), 0.2 * Math.sin(t * 1.3)); } KTAIL.visible = false; }
  /* lighthouse far away, day */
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
const watchT = (who, t) => { if (t < 2.0) return HEADA.position.clone(); if (t >= 22 && t < CRASH) return GIANT.position.clone(); if (t >= CRASH && t < 31.4) return headPos(bob).add(V(0, 0.2, 0));
  if (t >= CKP0 - 0.6 && t < 44.4) return who === "klik" ? SMTOP() : headPos(klik); if (t >= PAT0 && t < PAT1) return SMTOP(); if (t >= SROLL0 && t < SET + 1) return SMN.parts.head.getWorldPosition(V());
  if (t >= SCARF0 - 0.6 && t < SCARF1 + 0.4) return SMH(); if ((t >= NOSE18 - 1 && t < NOSE18 + 0.6) || (t >= EYES18 - 1 && t < EYES18 + 0.6) || (t >= BTN - 1 && t < BTN + 0.8) || (t >= SMILE18 - 1 && t < SMILE18 + 0.8)) return SMH();
  if (t >= ANG0 && t < ANG1) return camPos().add(V(0, 1.5, 0)); if (t >= BUMP && t < 136) return who === "bob" ? camPos() : headPos(bob); if (t >= TEASE) return KITE.position.clone(); return camPos(); };
const exprAt = (L, t) => { for (const [te, e] of L) if (t < te) return e; return L[L.length - 1][1]; };
const cheerArms = (R, t, o = 0) => { armSet(R, 1, 2.6 + 0.3 * Math.sin(t * 7 + o), -0.2, 0.4); armSet(R, -1, 2.6 - 0.3 * Math.sin(t * 7 + o), -0.2, 0.4); };
const patArms = (R, t, o = 0) => { const s = Math.max(0, Math.sin(t * 9 + o)); armSet(R, 1, 1.5 + 0.5 * s, -0.8, 0.4); armSet(R, -1, 1.5 + 0.5 * Math.max(0, Math.sin(t * 9 + o + PI)), -0.8, 0.4); };
const liftArms = (R) => { armSet(R, 1, 2.3, -0.7, 0.4); armSet(R, -1, 2.3, -0.7, 0.4); };
const sweep = (R, t, o = 0) => { const s = 0.5 + 0.5 * Math.sin(t * 4 + o); armSet(R, 1, 0.6 + 2.0 * s, 0, 0.2); armSet(R, -1, 0.6 + 2.0 * s, 0, 0.2); };
const cheering = (t) => inW(t, HOORAY, HOORAY + 2.2) || inW(t, FIN + 1.5, FIN + 4.0);
const patting = (t) => inW(t, PAT0 + 0.8, PAT1);
const lifting = (who, t) => ["bob", "nana", "klik", "blu"].includes(who) && inW(t, SLIFT0, SET);
const point = (R, t) => armSet(R, 1, 2.7, -0.4, 0.4);
/* lying on the back for snow angels */
const lie = (who, c, t) => { const k = lieK(who, t); if (k <= 0) return 0; c.rotation.x = -PI / 2 * k; c.position.y += 0.08 * k; return k; };
const EXB = [[5.9, "sad"], [9, "curious"], [19.6, "think"], [22, "excited"], [26.4, "determined"], [28.6, "determined"], [29.4, "fear"], [29.95, "surprise"], [33.4, "embarrassed"], [36, "laugh"], [45, "curious"], [51.4, "think"], [56, "curious"], [62, "determined"], [66, "proud"], [75, "joy"], [82.6, "hopeful"], [88, "joy"], [106.6, "excited"], [110, "joy"], [130, "excited"], [133.8, "joy"], [134.4, "surprise"], [137.6, "embarrassed"], [140.6, "laugh"], [999, "joy"]];
const EXL = [[5.9, "sad"], [12, "think"], [19.6, "think"], [23.4, "nervous"], [29.4, "fear"], [30.2, "surprise"], [33.8, "laugh"], [41.8, "curious"], [45.4, "surprise"], [48.4, "disappointed"], [51.6, "think"], [56, "curious"], [59.4, "excited"], [75, "joy"], [79, "joy"], [90, "excited"], [110, "excited"], [118, "joy"], [134.4, "surprise"], [137, "laugh"], [148, "joy"], [153.6, "joy"], [999, "awe"]];
const EXK = [[9, "curious"], [12, "hopeful"], [29.4, "curious"], [30.2, "surprise"], [33.8, "laugh"], [36.6, "excited"], [38, "proud"], [39.6, "hopeful"], [41.6, "joy"], [45.4, "embarrassed"], [51, "sad"], [56, "curious"], [62, "determined"], [71.6, "nervous"], [75, "proud"], [82.6, "joy"], [94, "excited"], [95.6, "hopeful"], [96.6, "proud"], [114, "joy"], [126, "excited"], [134.4, "surprise"], [137, "laugh"], [999, "joy"]];
const EXP = [[12, "shy"], [19.6, "curious"], [26, "nervous"], [29.4, "nervous"], [30.2, "surprise"], [33.8, "shy"], [41.8, "curious"], [45.4, "surprise"], [51.4, "think"], [55.8, "hopeful"], [60, "joy"], [75, "shy"], [79, "hopeful"], [82.6, "touched"], [97.6, "shy"], [100.6, "proud"], [118, "joy"], [122, "touched"], [134.4, "surprise"], [137, "laugh"], [151, "joy"], [999, "touched"]];
const EXN = [[5.9, "sad"], [12, "curious"], [15.4, "think"], [19.6, "think"], [29.4, "nervous"], [30.2, "fear"], [33.8, "laugh"], [38, "think"], [41.8, "think"], [45.4, "laugh"], [51, "think"], [56, "hopeful"], [60, "excited"], [64, "determined"], [75, "joy"], [82.6, "excited"], [103.4, "joy"], [110, "joy"], [122, "touched"], [134.2, "joy"], [134.6, "fear"], [137.6, "nervous"], [140.6, "relief"], [144, "laugh"], [153.6, "joy"], [999, "awe"]];
const EXU = [[15.4, "think"], [19.4, "think"], [29.4, "curious"], [30.2, "surprise"], [33.8, "laugh"], [41.8, "curious"], [45.4, "laugh"], [48.4, "think"], [51.4, "proud"], [56, "curious"], [64, "determined"], [67.8, "proud"], [72, "nervous"], [75, "proud"], [82.6, "joy"], [100.6, "proud"], [106.6, "joy"], [134.4, "surprise"], [137, "laugh"], [144, "joy"], [999, "joy"]];
function animBob(t) { let { tk, tg } = common("bob", bob, RB, TB, bobPose, t); let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t);
  tg = lookSpk("bob", t, watchT("bob", t)); f = XP(RB, f, exprAt(EXB, t), 1);
  if (inW(t, ROLL0 - 0.3, ROLL1)) { armSet(RB, 1, 1.5, -0.9, 0.4); armSet(RB, -1, 1.5, -0.9, 0.4); RB.P.body.rotation.x += 0.25; } if (inW(t, GLIFT0, CRASH)) { liftArms(RB); RB.P.body.rotation.x -= 0.1 + 0.05 * Math.sin(t * 9); }
  if (inW(t, SHAKE1 - 0.2, SHAKE1 + 0.6)) bob.rotation.y += 0.25 * Math.sin((t - SHAKE1) * 30); if (patting(t)) patArms(RB, t); if (inW(t, SROLL0, SROLL1)) { armSet(RB, 1, 1.4, -0.9, 0.4); armSet(RB, -1, 1.4, -0.9, 0.4); RB.P.body.rotation.x += 0.3; }
  if (lifting("bob", t)) liftArms(RB); if (inW(t, SB0, BACK0)) { armSet(RB, 1, 0.9, -1.0, 0.6); armSet(RB, -1, 0.9, -1.0, 0.6); RB.P.body.rotation.x += 0.4 * Math.sin(seg(t, SB0, BACK0) * PI); } if (inW(t, BACK0, BUMP)) armSet(RB, 1, 1.6, -0.6, 0.5);
  if (inW(t, PLONK2, PLONK2 + 1.2)) armSet(RB, -1, 2.4, -0.2, 1.6); if (cheering(t)) cheerArms(RB, t); if (t > TEASE + 0.3) point(RB, t);
  finishFace(bob, RB, f, tg, t, 1); const pk = plonk(t); RB.secondary(t, bobPose); }
function animLili(t) { let { tk, tg } = common("lili", lili, RL, TL, liliPose, t); let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  tg = lookSpk("lili", t, watchT("lili", t)); f = XP(RL, f, exprAt(EXL, t), 1); f.sparkle = inW(t, 56, 59.4) || inW(t, HOORAY, 86) ? 1 : 0;
  if (inW(t, 5.9, 8.4)) armSet(RL, 1, 1.9, -0.8, 0.3); if (inW(t, 56.0, 58.4)) armSet(RL, 1, 2.4, -0.4, 0.3); if (patting(t)) patArms(RL, t, 1); if (inW(t, 90, 92.4)) armSet(RL, 1, 2.0, -0.7, 0.3);
  const lk = lie("lili", lili, t); if (lk > 0.9) sweep(RL, t, 0); if (cheering(t)) cheerArms(RL, t, 1); if (t > TEASE + 0.2) point(RL, t);
  finishFace(lili, RL, f, lk > 0.5 ? camPos().add(V(0, 2, 0)) : tg, t, 2); RL.secondary(t, liliPose); }
function animKlik(t) { let { tk, tg } = common("klik", klik, RK, TK, klikPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) }; const free = !tk.mouthOpen && !speaking(t);
  tg = lookSpk("klik", t, watchT("klik", t)); f = XP(RK, f, exprAt(EXK, t), 1);
  if (free && (inW(t, 9.6, 11.6) || inW(t, EAT0, EAT1 + 0.2) || inW(t, 95.6, 96.6) || inW(t, 127.4, 129.8))) { munch(f, t, 0.75); clawUp(1, 0.8, 0.2); }
  if (inW(t, 34.6, CKP0 + 1.6)) { clawUp(1, 0.55, 0.2); clawUp(-1, 0.55, -0.2); } if (inW(t, HEADUP0, HEADUP1)) { clawUp(1, 1, 0.3); clawUp(-1, 1, -0.3); } if (patting(t)) { clawUp(1, 0.5 + 0.4 * Math.max(0, Math.sin(t * 9)), 0.3); clawUp(-1, 0.5 + 0.4 * Math.max(0, Math.sin(t * 9 + PI)), -0.3); }
  if (lifting("klik", t)) { clawUp(1, 1, 0.3); clawUp(-1, 1, -0.3); } if (inW(t, 93.0, NOSE18 + 0.3)) clawUp(1, 0.9, 0.2);
  const lk = lie("klik", klik, t); if (lk > 0.9) { clawUp(1, 0.5 + 0.5 * Math.sin(t * 4), 0.6); clawUp(-1, 0.5 + 0.5 * Math.sin(t * 4), -0.6); }
  if (inW(t, MUG0, 144.4)) clawUp(1, 0.55, 0.2); if (cheering(t)) { clawUp(1, 0.7 + 0.3 * Math.sin(t * 7), 0.3); clawUp(-1, 0.7 - 0.3 * Math.sin(t * 7), -0.3); } if (t > TEASE + 0.2) clawUp(1, 1, 0.2);
  finishFace(klik, RK, f, lk > 0.5 ? camPos().add(V(0, 2, 0)) : tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { let { tk, tg } = common("pip", pip, RP, TPp, pipPose, t); pip.visible = true; let f = { smile: 0.7, happy: 0.2, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6); let bristle = 0;
  tg = lookSpk("pip", t, watchT("pip", t)); f = XP(RP, f, exprAt(EXP, t), 1); f.sparkle = inW(t, SCARF1, 84) || t > 151 ? 1 : 0;
  if (inW(t, 29.4, 30.8)) bristle = 1 - seg(t, 29.4, 30.8); if (inW(t, 51.6, 53.6)) armSet(RP, 1, 1.8, -0.8, 0.4); if (patting(t)) patArms(RP, t, 2); if (inW(t, SCARF0 - 0.4, SCARF0 + 0.4)) liftArms(RP);
  if (inW(t, EYES18 - 2.8, EYES18 + 0.2)) { armSet(RP, 1, 1.4, -0.9, 0.4); armSet(RP, -1, 1.4, -0.9, 0.4); } if (inW(t, EYES18 - 0.2, EYES18 + 0.3)) liftArms(RP);
  const lk = lie("pip", pip, t); if (lk > 0.9) sweep(RP, t, 2); if (inW(t, MUG0, 144.4)) armSet(RP, 1, 1.4, -0.9, 0.4); if (cheering(t)) cheerArms(RP, t, 2); if (t > TEASE + 0.2) point(RP, t);
  finishFace(pip, RP, f, lk > 0.5 ? camPos().add(V(0, 2, 0)) : tg, t, 4); RP.curl(0, bristle); RP.secondary(t, pipPose); }
function animNana(t) { let { tk, tg } = common("nana", nana, RN, TN, nanaPose, t); let f = { smile: 0.9, happy: 0.3, ...tk, open: blinkAt(t, 5) }; talkArms(RN, "nana", t);
  tg = lookSpk("nana", t, watchT("nana", t)); f = XP(RN, f, exprAt(EXN, t), 1);
  if (patting(t)) patArms(RN, t, 3); if (lifting("nana", t)) liftArms(RN); if (inW(t, SMILE18 - 0.3, SMILE18 + 0.6)) liftArms(RN); if (inW(t, MUG0 - 1.6, MUG0 + 1.6)) armSet(RN, 1, 1.4, -0.9, 0.4); if (inW(t, MUG0 + 1.6, 144.4)) armSet(RN, 1, 1.4, -0.9, 0.4);
  const lk = lie("nana", nana, t); if (lk > 0.9) sweep(RN, t, 3); if (cheering(t)) cheerArms(RN, t, 3);
  (RN.P.ears || []).forEach((e) => { const sp = TN.spd(t); e.rotation.z = -e.userData.s * 0.18 + 0.07 * Math.sin(t * 3 + e.userData.s) + 0.12 * Math.sin(t * 9) * clamp(sp / 1.5); e.rotation.x = -0.15 - 0.12 * clamp(sp / 1.5); });
  finishFace(nana, RN, f, lk > 0.5 ? camPos().add(V(0, 2, 0)) : tg, t, 5); RN.secondary(t, nanaPose); }
function animBlu(t) { let { tk, tg } = common("blu", blu, RU, TU, bluPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 6) };
  tg = lookSpk("blu", t, watchT("blu", t)); f = XP(RU, f, exprAt(EXU, t), 1);
  if (inW(t, 48.4, 51.0)) clawUpR(RU, 1, 0.8, 0.3 * Math.sin(t * 6)); if (patting(t)) { clawUpR(RU, 1, 0.5 + 0.4 * Math.max(0, Math.sin(t * 9 + 1)), 0.3); clawUpR(RU, -1, 0.5 + 0.4 * Math.max(0, Math.sin(t * 9 + 1 + PI)), -0.3); }
  if (lifting("blu", t)) { clawUpR(RU, 1, 1, 0.3); clawUpR(RU, -1, 1, -0.3); } if (inW(t, 67.8, 69.0)) clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 8)); if (inW(t, BTN - 0.4, BTN + 1.2)) clawUpR(RU, 1, 0.7, 0.2);
  if (inW(t, MUG0, 144.4)) clawUpR(RU, 1, 0.55, 0.2); if (cheering(t)) { clawUpR(RU, 1, 0.7 + 0.3 * Math.sin(t * 7 + 3), 0.3); clawUpR(RU, -1, 0.7 - 0.3 * Math.sin(t * 7 + 3), -0.3); }
  if (speaking(t) === "blu") tg = camPos(); finishFace(blu, RU, f, tg, t, 6); RU.secondary(t, bluPose); }

/* @@PARTICLES */
let confettiAt = [HOORAY + 0.1, FIN + 1.6]; let confettiCenter = [SMP.clone().addScaledVector(SMF, 0.6), SMP.clone().addScaledVector(SMF, 1.1)];
const SNOWC = "#f4f8ff";
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), SNOWC, 6, 0.5, 0.022, 0.5, 0.35, 2); });
burst(HFALL1, gnd(HEADG, 0.05), SNOWC, 18, 0.9, 0.03, 0.6, 0.5, 3); burst(HFALL3, gnd(HEADG, 0.05), SNOWC, 18, 0.9, 0.03, 0.6, 0.5, 3);
for (let k = 0; k < 10; k++) { const tk = ROLL0 + k * 0.5; const p = GROLL0.clone().addScaledVector(V(GROLL1.x - GROLL0.x, 0, GROLL1.z - GROLL0.z).normalize(), Math.hypot(GROLL1.x - GROLL0.x, GROLL1.z - GROLL0.z) * ss(seg(tk, ROLL0, ROLL1))); burst(tk, gnd(p, 0.03), SNOWC, 4, 0.4, 0.02, 0.4, 0.3, 2); }
burst(CRASH, GROLL1.clone().add(V(0, 0.7, 0)), SNOWC, 50, 2.0, 0.04, 0.9, 1.2, 4); burst(CRASH + 0.05, GROLL1.clone().add(V(0, 0.4, 0)), "#ffffff", 30, 1.4, 0.03, 0.8, 0.8, 4);
{ const P_ = poseOf("bob")(PLONK1); burst(PLONK1, V(P_.x, P_.y + 0.95, P_.z), SNOWC, 16, 1.0, 0.03, 0.6, 0.6, 2); burst(SHAKE1 + 0.1, V(P_.x, P_.y + 0.95, P_.z), SNOWC, 20, 1.2, 0.03, 0.6, 0.5, 3); }
for (let k = 0; k < 12; k++) burst(PAT0 + 1 + k * 0.5, SMP.clone().add(V(0, 0.65, 0)).addScaledVector(SMF, 0.2), SNOWC, 4, 0.5, 0.018, 0.35, 0.4, 2);
burst(SET, SMP.clone().add(V(0, 0.95, 0)), SNOWC, 14, 0.7, 0.025, 0.5, 0.5, 2);
burst(BUMP + 0.05, TREEP.clone().add(V(0, 1.3, 0)), SNOWC, 60, 1.0, 0.035, 1.2, -0.2, 2.5);
{ const P_ = poseOf("bob")(PLONK2); burst(PLONK2, V(P_.x, P_.y + 0.95, P_.z), SNOWC, 24, 1.2, 0.035, 0.7, 0.6, 2); }
for (const w of Object.keys(ANGP)) for (let k = 0; k < 6; k++) burst(ANG0 + 0.8 + k * 0.6, ANGP[w].m.position.clone().add(V(0, 0.05, 0)), SNOWC, 5, 0.6, 0.02, 0.4, 0.5, 2);

/* @@SHOTS */
const CW = (p, l, fov) => C(p, l, fov);
const atC = (c, dir, d = 1.5, side = 0, dy = 0.04, fov = 30) => () => { const hp = headPos(c); const D = (typeof dir === "function" ? dir() : dir).clone().setY(0).normalize(); const S = V(-D.z, 0, D.x); const p = hp.clone().addScaledVector(D, d).addScaledVector(S, side); p.y += dy; return CW(p, hp, fov); };
const TOA = (c) => () => AUD.clone().sub(c.position);
const TOS = (c) => () => SMP.clone().sub(c.position);
const L3 = (x, y, h) => Lp(x, y, h);
const S3 = (f, s, h) => sm(f, s).add(V(0, h, 0));
const SHOTS = [
  [0, () => CW(S3(2.4, -1.3, 1.15), SMP.clone().add(V(0, 0.75, 0)), 40)],
  [2.0, atC(nana, TOA(nana), 1.5, -0.25, 0.08, 30)],
  [LOGO0, () => CW(L3(0, 7.5, 2.6), L3(0, 0, 1.2), 50)],
  [LOGO0 + 3.0, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [8.8, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [11.8, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [15.2, atC(blu, TOA(blu), 1.4, 0.1, 0.05, 30)],
  [19.4, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [21.2, () => CW(L3(-0.6, 3.0, 1.2), L3(-0.6, 0.4, 0.4), 46)],
  [23.2, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [24.6, (u, t) => { const g = GIANT.position; return CW(g.clone().addScaledVector(V(GDIR.z, 0, -GDIR.x), -1.9).addScaledVector(GDIR, 0.9).add(V(0, 0.7, 0)), g.clone().add(V(0, 0.15, 0)), 40); }],
  [26.2, atC(bob, () => { const p = V(GDIR.z, 0, -GDIR.x); return (p.dot(SMF) < 0 ? p : p.negate()).addScaledVector(GDIR, -0.1); }, 1.7, 0.0, 0.12, 32)],
  [27.6, () => CW(S3(2.6, -1.6, 1.9), GROLL1.clone().add(V(0, 0.5, 0)), 44)],
  [29.9, atC(bob, TOA(bob), 1.5, 0.3, 0.12, 32)],
  [32.6, () => CW(S3(2.6, -0.2, 1.0), SMP.clone().add(V(0, 0.5, 0)).addScaledVector(SMF, 0.6), 44)],
  [33.8, atC(klik, TOA(klik), 1.4, 0.1, 0.1, 30)],
  [35.4, () => CW(S3(1.9, -0.7, 1.0), SMTOP().add(V(0, -0.25, 0)), 40)],
  [38.0, atC(nana, TOA(nana), 1.4, -0.1, 0.05, 30)],
  [39.6, () => CW(S3(1.6, -0.9, 1.0), SMP.clone().add(V(0, 0.75, 0)), 40)],
  [41.6, atC(klik, TOA(klik), 1.3, 0.15, 0.12, 30)],
  [43.0, () => CW(S3(2.0, -1.3, 1.4), SMP.clone().add(V(0, 0.6, 0)).addScaledVector(SMS, 0.6), 42)],
  [45.2, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [48.2, atC(blu, TOA(blu), 1.4, 0.1, 0.05, 30)],
  [51.4, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [55.8, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [57.6, () => CW(S3(-1.9, 0.4, 1.4), SMP.clone().add(V(0, 0.5, 0)), 46)],
  [59.8, atC(nana, TOS(nana), 1.2, 0.6, 0.15, 32)],
  [62.0, () => CW(S3(-1.3, -0.6, 1.5), SMTOP(), 42)],
  [63.8, atC(bob, TOA(bob), 1.4, 0.2, 0.08, 32)],
  [65.0, () => CW(SROLLA.clone().lerp(SROLLB, 0.5).addScaledVector(SMS, 1.9).addScaledVector(SMF, 1.2).add(V(0, 1.3, 0)), SROLLA.clone().lerp(SROLLB, 0.5).add(V(0, 0.3, 0)), 40)],
  [67.6, atC(blu, TOA(blu), 1.4, 0.1, 0.05, 30)],
  [69.0, () => CW(S3(-1.7, 0.6, 1.4), SMP.clone().add(V(0, 0.75, 0)), 44)],
  [71.4, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [72.6, () => CW(S3(1.9, -1.3, 1.6), SMH(), 36)],
  [74.8, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [78.8, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [80.6, () => CW(S3(1.4, 0.7, 1.0), SMTOP().addScaledVector(SMS, 0.1), 38)],
  [82.4, () => CW(S3(3.0, 0.3, 1.3), SMP.clone().add(V(0, 0.55, 0)).addScaledVector(SMF, 0.8), 46)],
  [86.2, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [89.8, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [93.8, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [96.0, () => CW(S3(1.35, -0.5, 1.15), SMH(), 34)],
  [97.6, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [99.2, () => CW(S3(1.35, 0.5, 1.2), SMH(), 34)],
  [100.6, atC(blu, TOA(blu), 1.4, 0.1, 0.05, 30)],
  [102.2, () => CW(S3(1.1, -0.95, 0.8), SMP.clone().add(V(0, 0.7, 0)), 38)],
  [103.4, atC(nana, TOA(nana), 1.4, -0.1, 0.05, 30)],
  [104.8, () => CW(S3(1.2, 0.0, 1.2), SMH(), 32)],
  [106.4, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [110.0, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [111.4, () => CW(ANGELS[1].m.position.clone().addScaledVector(SMF, 1.6).add(V(0, 2.4, 0)), ANGELS[1].m.position.clone().addScaledVector(SMS, -0.3), 50)],
  [114.0, () => CW(ANGELS[1].m.position.clone().add(V(0, 1.4, 0)).addScaledVector(SMF, 0.5), ANGELS[1].m.position.clone().add(V(0, 0.05, 0)), 36)],
  [116.0, () => CW(ANGELS[2].m.position.clone().add(V(0, 1.3, 0)).addScaledVector(SMF, 0.55), ANGELS[2].m.position.clone().add(V(0, 0.05, 0)), 36)],
  [119.0, () => CW(S3(3.1, 0.2, 1.6), SMP.clone().add(V(0, 0.4, 0)).addScaledVector(SMF, 1.3), 46)],
  [121.8, atC(nana, TOA(nana), 1.4, -0.1, 0.05, 30)],
  [123.8, () => CW(S3(2.4, -0.5, 0.9), SMP.clone().add(V(0, 0.45, 0)).addScaledVector(SMF, 1.0), 42)],
  [125.8, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [129.8, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [131.6, () => { const m = SMP.clone().lerp(TREEP, 0.5); const d = V(TREEP.x - SMP.x, 0, TREEP.z - SMP.z).normalize(); let p = V(d.z, 0, -d.x); if (p.dot(SMF) < 0) p.negate(); return CW(m.clone().addScaledVector(p, 3.4).add(V(0, 1.2, 0)), m.clone().add(V(0, 0.6, 0)), 44); }],
  [134.6, atC(bob, TOA(bob), 1.5, 0.1, -0.15, 32)],
  [137.4, atC(nana, TOA(nana), 1.4, -0.1, 0.05, 30)],
  [140.4, atC(bob, TOA(bob), 1.4, 0.1, 0.1, 30)],
  [143.8, atC(blu, TOA(blu), 1.4, 0.1, 0.05, 30)],
  [145.4, () => CW(S3(3.4, 0.0, 1.2), SMP.clone().add(V(0, 0.55, 0)).addScaledVector(SMF, 1.0), 46)],
  [147.8, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [149.4, () => CW(S3(3.5, 0.0, 1.1), SMP.clone().add(V(0, 0.6, 0)).addScaledVector(SMF, 1.0), 46)],
  [151.0, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [152.6, atC(lili, TOA(lili), 1.4, 0.1, -0.05, 32)],
  [154.4, () => CW(S3(3.6, 0.0, 0.7), SMP.clone().add(V(0, 1.6, 0)).addScaledVector(SMF, -0.6), 52)],
  [ENDC, (u) => CW(L3(0, 6.6, 1.6 + u * 0.03), L3(0, -0.4, 1.6), 52)],
];
SHOTS.forEach((s, i) => { const f = s[1], d = (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : DUR) - s[0]; s[1] = (u, t) => f(u, t, d); });

/* @@OVERLAY */
SPEAK_COL.pip = "#e0a870"; SPEAK_COL.nana = "#ff9ab8"; SPEAK_COL.blu = "#5aa8ff";
function overlay(t) { const g = g2, s = W / 1920;
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(HFALL1, "PLOP!", gnd(HEADG, 0.5), "#7ad0ff", -0.08, 90);
  pop(CRASH, "SPLAT!", GROLL1.clone().add(V(0, 1.0, 0)), "#7ad0ff", 0.08, 120);
  pop(PLONK1, "PLONK!", headPos(bob).add(V(0, 0.45, 0)), "#ffd23a", -0.08, 80);
  pop(EAT0 + 0.5, "CRUNCH!", SMTOP().add(V(0, 0.4, 0)), "#d8964a", -0.08, 90);
  pop(PAT0 + 1.2, "PAT PAT!", SMTOP().add(V(0, 0.5, 0)), "#7ad06a", 0.06, 90);
  pop(SLIFT0 + 0.3, "HEAVE HO!", SMTOP().add(V(0, 0.6, 0)), "#5ab8ff", -0.06, 90);
  pop(HOORAY, "HOORAY!", SMH().add(V(0, 0.5, 0)), "#ff5a7a", 0.06, 120);
  pop(PLONK2, "PLONK!", headPos(bob).add(V(0, 0.45, 0)), "#ffd23a", 0.08, 90);
  if (t > LOGO0 && t < LOGO0 + 3.0) { g.save(); g.globalAlpha = seg(t, LOGO0 + 1.0, LOGO0 + 1.3) * (1 - seg(t, LOGO0 + 2.5, LOGO0 + 2.9)); text(g, "Episode 18:  The Snow Day", W / 2, H * 0.68, 60 * s, "#ffd890", { sc: back(seg(t, LOGO0 + 1.0, LOGO0 + 1.3)) }); g.restore(); }
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "Next time: Kite Day!", W / 2, H * 0.64, 70 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "Friends build snowmen together!", W / 2, H * 0.75, 48 * s, "#ffd890"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp18.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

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
  SN.update(t); { const close = s2.pos.distanceTo(s2.look) < 3.2 && s2.pos.y - SEA_Y < 1.8; SHORE14.forEach((o) => (o.visible = !close)); if (s2.pos.distanceTo(s2.look) < 3.2) WIRES14.forEach((w) => { if (!w.o.visible) return; w.o.updateMatrixWorld(true); const c = w.o.geometry.boundingSphere.center.clone().applyMatrix4(w.o.matrixWorld); const r = w.o.geometry.boundingSphere.radius * w.o.matrixWorld.getMaxScaleOnAxis(); if (s2.pos.distanceTo(c) < r + 1.5) w.o.visible = false; }); }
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
window.renderAt = renderAt; window.DUR = DUR; window.__D = { groundH, WV, Hp, scene, bob, lili, klik, pip, nana, blu, camera, SB, Mp, toM, LHC, LHG, LP, Lp, SN, SMN, HEADA, GIANT, TREE18, KITE, surf9, klikPose, V, LP, RT13, FW13 };
const projX = (p) => { p.project(camera); return p.z < 1 && Math.abs(p.x) < 1.15 ? p.x : null; };
window.panAt = (w, t) => { renderAt(t); return projX(headPos(who2c[w])); };
window.panPt = (a, b, h, t) => { renderAt(t); return projX(My(a, b, h)); };
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
