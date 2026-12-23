/* @@MOTION */
function surfaceY(p) { return surf9(p); }
const M_ = (a, b) => Mp(a, b);
const T2 = (t, p, f) => [t, p, f];
const AUD = Lp(0, 3.4, 0.6);                                     // the audience point every friend faces between actions
const ROCKP = () => ROCKET.position.clone().add(V(0, 0.4, 0));
const MOONP = () => camera.position.clone().addScaledVector(NK.moonDir, 60);
/* timeline */
const PFFT = 2.0, PUMP1 = 17.6, POP = 26.2, KLIK0 = 34.2, SIP = 38.4, POUR = 39.8, FOAM = 40.6, BLUW = 61.0, POURW = 63.6, PIPF = 67.0, PUMP2 = 72.6, LIFTT = 80.0, APEX = 95.8, CHT = 96.0, SPLASH = 105.6, GRAB = 107.6, ONPAD = 111.0, PICNIC = 122.4, LIFT2 = 135.0, PLONK2 = 139.2, STORMT = 154.4;
const SPOT = { klik: Lp(-2.0, 0.95), lili: Lp(-0.95, 0.6), bob: Lp(0.95, 0.55), nana: Lp(2.0, 0.95), pip: Lp(-2.9, 1.6), blu: Lp(2.9, 1.6) };
const PIC = { pip: Lp(-1.55, 1.75), klik: Lp(-0.95, 1.5), lili: Lp(-0.32, 1.4), bob: Lp(0.32, 1.4), nana: Lp(0.95, 1.5), blu: Lp(1.55, 1.75) };
const PADSIDE = { w: Lp(-0.5, 0.42), e: Lp(0.48, -0.32) };
const picK = (who, i) => [T2(PICNIC + 0.15 * i, SPOT[who], AUD), T2(PICNIC + 1.6 + 0.15 * i, PIC[who], AUD)];
const bobKeys = keyTrack([T2(0, SPOT.bob, AUD), T2(PICNIC + 0.3, SPOT.bob, AUD), T2(PICNIC + 1.9, PIC.bob, AUD)]);
const liliKeys = keyTrack([T2(0, SPOT.lili, AUD), T2(31.0, SPOT.lili, AUD), T2(31.6, PADSIDE.w, LP), T2(32.6, PADSIDE.w, LP), T2(33.4, SPOT.lili, AUD), T2(KLIK0, SPOT.lili, AUD), T2(KLIK0 + 0.6, Lp(-1.25, 0.8), AUD), T2(46.4, Lp(-1.25, 0.8), AUD), T2(47.2, SPOT.lili, AUD), ...picK("lili", 2)]);
const klikKeys = keyTrack([T2(0, SPOT.klik, AUD), T2(KLIK0, SPOT.klik, AUD), T2(KLIK0 + 1.8, PADSIDE.w, AUD), T2(POUR - 0.3, PADSIDE.w, AUD), T2(POUR, PADSIDE.w, LP), T2(FOAM + 0.4, PADSIDE.w, LP), T2(FOAM + 0.7, PADSIDE.w, AUD), T2(46.0, PADSIDE.w, AUD), T2(47.6, SPOT.klik, AUD), ...picK("klik", 1)]);
const pipKeys = keyTrack([T2(0, SPOT.pip, AUD), T2(PIPF, SPOT.pip, AUD), T2(PIPF + 1.6, PADSIDE.w, LP), T2(71.4, PADSIDE.w, LP), T2(71.6, PADSIDE.w, AUD), T2(73.2, SPOT.pip, AUD), ...picK("pip", 0)]);
const nanaKeys = keyTrack([T2(0, SPOT.nana, AUD), ...picK("nana", 4)]);
const bluKeys = keyTrack([T2(0, SPOT.blu, AUD), T2(BLUW, SPOT.blu, AUD), T2(BLUW + 1.8, PADSIDE.e, LP), T2(65.4, PADSIDE.e, LP), T2(65.6, PADSIDE.e, AUD), T2(67.4, SPOT.blu, AUD), T2(103.6, SPOT.blu, AUD), T2(105.2, Lp(2.55, -0.75), PONDC), T2(GRAB + 0.9, Lp(2.55, -0.75), PONDC), T2(GRAB + 1.2, Lp(2.55, -0.75), AUD),
  T2(109.0, Lp(2.55, -0.75), AUD), T2(ONPAD - 0.2, PADSIDE.e, LP), T2(ONPAD + 0.6, PADSIDE.e, LP), T2(ONPAD + 2.2, SPOT.blu, AUD), T2(PICNIC + 0.9, SPOT.blu, AUD), T2(PICNIC + 2.4, PIC.blu, AUD), T2(134.0, PIC.blu, AUD), T2(134.85, Lp(0.5, 0.45), LP), T2(LIFT2 + 0.5, Lp(0.5, 0.45), LP), T2(LIFT2 + 1.0, Lp(0.5, 0.45), AUD), T2(137.0, Lp(0.5, 0.45), AUD), T2(138.2, PIC.blu, AUD)]);
const posFn = { bob: bobKeys, lili: liliKeys, klik: klikKeys, pip: pipKeys, nana: nanaKeys, blu: bluKeys };
const HZ = 20, NS = DUR * HZ + 2;
@@BUILDTABLES
const TB = buildTables(bobKeys, 0.42), TL = buildTables(liliKeys, 0.55), TK = buildTables(klikKeys, 0.32), TP = buildTables(pipKeys, 0.26), TN = buildTables(nanaKeys, 0.42), TU = buildTables(bluKeys, 0.32);
const tabs = { bob: TB, lili: TL, klik: TK, pip: TP, nana: TN, blu: TU };
const JUMPS = { bob: [[6.4, 0.35, 0.1], [82.2, 0.45, 0.22], [113.0, 0.4, 0.15]], lili: [[56.6, 0.4, 0.18], [82.0, 0.45, 0.25], [97.6, 0.4, 0.15], [113.4, 0.4, 0.15]], klik: [[33.0, 0.4, 0.2], [118.0, 0.45, 0.22], [142.6, 0.4, 0.15]],
  pip: [[97.0, 0.45, 0.2], [126.2, 0.4, 0.12]], nana: [[14.4, 0.4, 0.15], [113.2, 0.4, 0.15], [121.8, 0.4, 0.15]], blu: [[30.2, 0.4, 0.2], [60.6, 0.4, 0.2], [79.6, 0.45, 0.22], [108.0, 0.45, 0.22], [133.6, 0.4, 0.15]] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const tiptoe = (t) => false;
const poseOf = (who) => (t) => { const r = posFn[who](t); return { x: r.p.x, y: surfaceY(r.p) + jumpY(who, t), z: r.p.z, ry: tabs[who].ry(t) }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik"), pipPose = poseOf("pip"), nanaPose = poseOf("nana"), bluPose = poseOf("blu");

/* @@PROPS */
who2c.pip = pip; who2c.nana = nana; who2c.blu = blu;
const hand = (rig, side) => { const a = (side > 0 ? rig.P.armL || rig.P.clawL : rig.P.armR || rig.P.clawR); const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const hands = (rig) => hand(rig, 1).add(hand(rig, -1)).multiplyScalar(0.5);
const windK = (t) => 0.1 + 0.04 * Math.sin(t * 0.3);
const PADTOP = LP.clone().add(V(0, 0.21, 0));
const swell = (t) => t < PUMP1 ? 0 : t < POP ? ss(seg(t, PUMP1 + 0.3, POP)) * 0.6 : t < PUMP2 ? 0 : t < LIFTT ? 0.12 * ss(seg(t, PUMP2, LIFTT - 1)) : 0;
const pumpRate = (t) => inW(t, PUMP1, POP - 0.4) ? 4.2 : inW(t, PUMP2, LIFTT - 0.6) ? 1.1 : inW(t, 134.4, LIFT2) ? 3 : 0;
let PUMPPH = null; { PUMPPH = new Float32Array(NS); let ph = 0; for (let i = 0; i < NS; i++) { ph += pumpRate(i / HZ) / HZ; PUMPPH[i] = ph; } }
const pumpPh = (t) => PUMPPH[Math.min(NS - 1, Math.max(0, Math.round(t * HZ)))];
const pumpY = (t) => pumpRate(t) > 0 ? -0.17 * (0.5 - 0.5 * Math.cos(pumpPh(t) * PI * 2)) : 0;
/* rocket flight 1: up to the apex, then the parachute drifts it into the pond */
const APEXP = LP.clone().add(V(0, 19, 0));
function flight1(t) { if (t < LIFTT) return null; if (t < APEX) { const u = seg(t, LIFTT, APEX); const h = 19 * (1 - Math.pow(1 - u, 2.6)); return { p: PADTOP.clone().add(V(0.6 * u * u, h, -0.4 * u * u)), tilt: 0.15 * u }; }
  if (t < SPLASH) { const u = seg(t, CHT, SPLASH); const a = APEXP.clone().add(V(0.6, 0, -0.4)); const p = lerpV(a, PONDC.clone().add(V(0, 0.05, 0)), u); p.y = lerp(a.y, pondY + 0.05, 1 - Math.pow(1 - u, 1.15)); p.x += 0.6 * Math.sin(u * 7) * (1 - u); p.z += 0.4 * Math.cos(u * 5) * (1 - u); return { p, tilt: 0.25 * Math.sin(t * 2.1) * (1 - u), chute: true }; }
  return { p: PONDC.clone().setY(pondY - 0.18 + 0.03 * Math.sin(t * 3)), tilt: 0.5, chute: true, wet: true }; }
const flight2 = (t) => { const u = seg(t, LIFT2, PLONK2); const a = PADTOP.clone(), b = headPos(bob).add(V(0, 0.13, 0)); const p = lerpV(a, b, u); p.y += Math.sin(u * PI) * 6 + (b.y - a.y) * 0; return p; };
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
  /* the lighthouse shines again (seen far away) */
  { LENS.rotation.y = t * 0.55; lensM.emissiveIntensity = 2.4; const kc = clamp((camera.position.distanceTo(LHC.clone().setY(GAL_Y + 0.5)) - 2.5) / 6); BEAMS.forEach((b) => b.set(0.7 * kc)); LHGLOW.material.opacity = 0.8; CRANK.userData.w.rotation.x = 0; }
  /* pump + hose */
  { const pp = Lp(0.52, 0.22); PUMP.position.copy(pp); PUMP.rotation.y = LROT + 0.6; PUMP.userData.h.position.y = pumpY(t); PUMP.visible = t < LIFTT + 3 || t > 133.4;
    const a = pp.clone().add(V(0, 0.05, 0)), b = PADTOP.clone().add(V(0, 0.02, 0)); const c = new THREE.QuadraticBezierCurve3(a, lerpV(a, b, 0.5).add(V(0, -0.05, 0)), b); HOSE13.geometry.dispose(); HOSE13.geometry = new THREE.TubeGeometry(c, 10, 0.012, 6); HOSE13.visible = PUMP.visible && (t < LIFTT || inW(t, 133.4, LIFT2)); }
  /* the rocket */
  { let p = PADTOP.clone(), rx = 0, rz = 0, ry = LROT, held = false; const sw = swell(t);
    if (t < 30.0 && t > POP) { const u = ss(seg(t, POP, POP + 0.5)); rz = u * 1.45; p = PADTOP.clone().addScaledVector(RT13, 0.22 * u).add(V(0, -0.02 * u, 0)); }
    if (inW(t, 30.0, 32.6)) { const u = ss(seg(t, 31.8, 32.5)); rz = 1.45 * (1 - u); p = PADTOP.clone().addScaledVector(RT13, 0.22 * (1 - u)); }
    if (t > PFFT && t < PFFT + 0.8) rz = 0.06 * Math.sin((t - PFFT) * 30) * (1 - seg(t, PFFT, PFFT + 0.8));
    if (inW(t, FOAM - 0.1, FOAM + 2.6)) { rz = 0.05 * Math.sin(t * 40); rx = 0.05 * Math.cos(t * 37); }
    if (inW(t, PUMP1 + 2, POP)) { rz = 0.04 * sw * Math.sin(t * 23); }
    const f1 = flight1(t); if (f1 && t < GRAB) { p = f1.p; rz = f1.tilt; }
    if (t >= GRAB && t < ONPAD) { held = true; p = hands(RU).add(V(0, 0.05, 0)); rz = t < GRAB + 1.2 ? 0 : 0.2; }
    if (t >= LIFT2 && t < PLONK2) { p = flight2(t); rz = (seg(t, LIFT2, PLONK2) - 0.5) * 1.2; }
    if (t >= PLONK2 && t < 145.6) { p = headPos(bob).add(V(0, 0.13, 0)); rz = 0.15 + 0.1 * Math.sin((t - PLONK2) * 8) * Math.exp(-(t - PLONK2) * 2); }
    if (t >= 145.6) { p = Lp(0.75, 1.95); p.y += 0.01; rz = 1.5; }
    ROCKET.position.copy(p); ROCKET.rotation.set(rx, ry, rz); RBODY.scale.set(1 + sw, 1 + sw * 0.25, 1 + sw);
    /* parachute */
    const chOpen = f1 && f1.chute && t < GRAB ? ss(seg(t, CHT, CHT + 0.6)) : 0; CHUTEG.visible = chOpen > 0.01 && t < GRAB + 0.4; BUNDLE.visible = (t > 71.0 && t < CHT) && !CHUTEG.visible;
    BUNDLE.position.copy(ROCKET.localToWorld(V(0, 0.88, 0))); ROCKET.updateMatrixWorld(true);
    if (CHUTEG.visible) { const top = ROCKET.localToWorld(V(0, 0.86, 0)); const sink = t > SPLASH ? seg(t, SPLASH, GRAB) : 0; CHUTEG.position.copy(top); CHUTEG.rotation.set(0.18 * Math.sin(t * 1.7), 0, 0.2 * Math.sin(t * 2.1)); CANOPY.scale.set(0.2 + 0.8 * chOpen, (0.2 + 0.8 * chOpen) * (1 - 0.85 * sink), 0.2 + 0.8 * chOpen); CANOPY.position.y = 1.0 * (1 - 0.95 * sink);
      STRINGS13.forEach((s, i) => { const a = (i / 8) * PI * 2; const e = V(Math.cos(a) * 0.6 * CANOPY.scale.x, CANOPY.position.y + 0.12, Math.sin(a) * 0.6 * CANOPY.scale.z); const m = e.clone().multiplyScalar(0.5); s.position.copy(m); s.scale.y = e.length(); s.quaternion.setFromUnitVectors(V(0, 1, 0), e.clone().normalize()); }); }
    NOTE.visible = CHUTEG.visible || (t > CHT && t < ONPAD + 30 && false); NOTE.position.copy(ROCKET.localToWorld(V(0, -0.06, 0))); NOTE.rotation.set(0, LROT + 0.3 * Math.sin(t * 1.3), 0.1 * Math.sin(t * 2)); }
  /* Klik's lemonade: in his claw from 33, the sip, the pour, then on the grass */
  { LEMON.visible = t > 33.0 && t < PICNIC; let p = hand(RK, 1).add(V(0, -0.1, 0)), rz = 0; if (inW(t, SIP, POUR)) rz = 1.9 * ss(seg(t, SIP, SIP + 0.3)) * (1 - ss(seg(t, POUR - 0.3, POUR))); if (inW(t, POUR, FOAM)) { p = ROCKET.localToWorld(V(0.05, 0.95, 0)); rz = 2.6; } if (t >= FOAM && t < 46) p = hand(RK, 1).add(V(0, -0.1, 0)); if (t >= 46) { p = Lp(-1.7, 1.25); rz = 1.57; }
    LEMON.position.copy(p); LEMON.rotation.set(0, LROT, rz); }
  /* Blu's bucket */
  { let p = Lp(3.2, 1.4); BUCKET.rotation.set(0, LROT, 0); if (inW(t, BLUW - 0.4, 66.0)) { p = hands(RU).add(V(0, -0.12, 0)); if (inW(t, POURW - 0.3, POURW + 1.6)) { BUCKET.rotation.z = -1.3 * ss(seg(t, POURW - 0.3, POURW)) * (1 - ss(seg(t, POURW + 1.3, POURW + 1.6))); p = ROCKET.localToWorld(V(-0.18, 1.0, 0)); } } else if (t > 66.0) p = Lp(3.2, 1.4); BUCKET.position.copy(p); }
  /* the picnic blanket */
  { BLANKET.position.copy(Lp(0, 2.25)); BLANKET.position.y += 0.005; BLANKET.rotation.y = LROT; BLANKET.visible = t > 117.6; BLANKET.scale.setScalar(t < 118.4 ? ss(seg(t, 117.6, 118.4)) : 1); }
  /* pond ripples after the splash */
  RIPPLES.forEach((r, i) => { const t0 = SPLASH + i * 0.35; const u = seg(t, t0, t0 + 1.8); r.position.copy(PONDC).setY(pondY + 0.01); r.scale.setScalar(0.1 + 1.05 * u); r.material.opacity = t > t0 && u < 1 ? 0.6 * (1 - u) : 0; });
  /* storm teaser */
  { STORM.visible = t > 152.4; const sc = L3(-0.5, 3.0, 1.6), sd = V(LP.x - 46, LP.y + 7, LP.z + 10).sub(sc).normalize(); STORM.position.copy(sc).addScaledVector(sd, 30).add(V(0, 3.5, 0)); STORM.lookAt(sc); STORM.position.x += (t - 152.4) * 1.2; FLASH13.position.set(LP.x - 30, LP.y + 18, LP.z + 6); FLASH13.intensity = t > STORMT + 0.4 ? 9000 * Math.max(0, Math.sin(seg(t, STORMT + 0.4, STORMT + 0.75) * PI)) + 6000 * Math.max(0, Math.sin(seg(t, STORMT + 0.9, STORMT + 1.1) * PI)) : 0; }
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
const PLONKS = [POP + 0.1, PLONK2];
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
function animBob(t) { let { tk, tg } = common("bob", bob, RB, TB, bobPose, t); let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t);
  const pumping = pumpRate(t) > 0 && t < 133; if (pumping) { const y = pumpY(t); armSet(RB, 1, 1.0 - y * 3, -0.9, 0.5); armSet(RB, -1, 1.0 - y * 3, -0.9, 0.5); RB.P.body.rotation.x += -y * 1.2; }
  if (t < PUMP1) { tg = lookSpk("bob", t, t < 6 ? ROCKC() : camPos()); f = XP(RB, f, t < 2 ? "excited" : t < 6 ? "confused" : t < 16.4 ? "curious" : "determined", 1); if (inW(t, 16.4, 17.6)) armSet(RB, 1, 2.6, 0.1, 0.6); }
  if (inW(t, PUMP1, 33)) { tg = lookSpk("bob", t, t < POP ? ROCKC() : camPos()); f = XP(RB, f, t < 22 ? "determined" : t < POP ? "nervous" : t < 27.4 ? "surprise" : t < 30 ? "embarrassed" : "laugh", 1); if (inW(t, POP, POP + 0.6)) { armSet(RB, 1, 2.4, -0.3, 1.4); armSet(RB, -1, 2.4, -0.3, 1.4); } }
  if (inW(t, 33, PUMP2)) { tg = lookSpk("bob", t, t > FOAM && t < 46 ? headPos(klik) : t > POURW - 0.6 && t < 66 ? ROCKC() : camPos()); f = XP(RB, f, t < FOAM ? "curious" : t < 46 ? "laugh" : t < 53 ? "sad" : t < 56.6 ? "hopeful" : "excited", 1); }
  if (inW(t, PUMP2, LIFTT)) { tg = lookSpk("bob", t, ROCKC()); f = XP(RB, f, t < 75 ? "determined" : "excited", 1); }
  if (inW(t, LIFTT, PICNIC)) { tg = lookRocket("bob", t, camPos()); f = XP(RB, f, t < 86 ? "awe" : t < SPLASH ? "excited" : t < 113 ? "joy" : t < 118 ? "proud" : "joy", 1); if (inW(t, 86.4, 88.6)) armSet(RB, 1, 2.7, 0.1, 0.4); if (inW(t, 115.0, 117.4)) armSet(RB, -1, 1.6, -0.6, 1.6); }
  if (t > PICNIC) { const mp = pickUp("bob", t); tg = mp || lookRocket("bob", t, camPos()); f = XP(RB, f, t < 125.8 ? "joy" : t < 133 ? "awe" : t < PLONK2 ? "curious" : t < 141.4 ? "surprise" : t < 145 ? "laugh" : "joy", 1);
    if (inW(t, PLONK2, 142.0)) { armSet(RB, 1, 2.6, -0.2, 1.4); armSet(RB, -1, 2.6, -0.2, 1.4); } if (inW(t, 148.0, 150.6)) waveArm(RB, 1, t); }
  finishFace(bob, RB, f, tg, t, 1); const pk = plonk(t); RB.secondary(t, bobPose); if (pk > 0.6 && t < 30) armSet(RB, -1, 2.2, -0.4, 1.6); }
function animLili(t) { let { tk, tg } = common("lili", lili, RL, TL, liliPose, t); let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  if (t < PUMP1) { tg = lookSpk("lili", t, t < 2.6 ? ROCKC() : camPos()); f = XP(RL, f, t < PFFT ? "excited" : t < 6 ? "surprise" : t < 11.6 ? "determined" : "think", 1); f.sparkle = t < PFFT || inW(t, 8.4, 11) ? 1 : 0; if (t < PFFT) armSet(RL, 1, 2.5, -0.2, 0.4); if (inW(t, 8.4, 10.6)) armSet(RL, 1, 2.8, 0.2, 0.3); }
  if (inW(t, PUMP1, 33)) { tg = lookSpk("lili", t, t < POP ? ROCKC() : camPos()); f = XP(RL, f, t < 19 ? "curious" : t < POP ? "nervous" : t < 28 ? "surprise" : t < 31 ? "laugh" : "think", 1); if (inW(t, 19.0, 21.0)) armSet(RL, 1, 1.9, -0.5, 1.4); if (inW(t, 31.6, 32.6)) hold2(RL); }
  if (inW(t, 33, LIFTT)) { tg = lookSpk("lili", t, t > FOAM && t < 46 ? headPos(klik) : t > POURW - 0.6 && t < 66 ? ROCKC() : t > 66 && t < 72 ? headPos(pip) : camPos()); f = XP(RL, f, t < 40 ? "curious" : t < 44.6 ? "surprise" : t < 47.2 ? "laugh" : t < 53.4 ? "disappointed" : t < 56.6 ? "think" : t < 60 ? "excited" : t < 75 ? "joy" : "excited", 1);
    f.sparkle = inW(t, 56.6, 60) ? 1 : 0; if (inW(t, 49.8, 53.4)) sadSlump(RL, 0.7); if (inW(t, 56.6, 59.4)) armSet(RL, 1, 2.6, -0.2, 0.3); if (inW(t, 63.0, 65.0)) armSet(RL, 1, 1.4, -0.7, 1.2); }
  if (inW(t, LIFTT, PICNIC)) { tg = lookRocket("lili", t, t > 111.4 && t < 115 ? camPos() : camPos()); f = XP(RL, f, t < 86 ? "excited" : t < 100 ? "awe" : t < 104 ? "touched" : t < 111.4 ? "joy" : t < 115 ? "touched" : "joy", 1); f.sparkle = inW(t, 82, 86) || inW(t, 100.4, 103.4) ? 1 : 0; if (inW(t, 82.0, 84.4)) reachUp(RL, t, 0.15); if (inW(t, 111.6, 114.4)) { armSet(RL, 1, 1.8, -0.4, 0.3); armSet(RL, -1, 1.8, -0.4, 0.3); } }
  if (t > PICNIC) { const mp = pickUp("lili", t); tg = mp || lookRocket("lili", t, t > 147.6 && t < 151 ? MOONP() : camPos()); f = XP(RL, f, t < 125.8 ? "joy" : t < 133 ? "touched" : t > PLONK2 && t < 143 ? "laugh" : "joy", 1); f.sparkle = inW(t, 130, 133) ? 1 : 0; if (inW(t, 148.0, 150.8)) waveArm(RL, 1, t); }
  finishFace(lili, RL, f, tg, t, 2); RL.secondary(t, liliPose); }
function animKlik(t) { let { tk, tg } = common("klik", klik, RK, TK, klikPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) }; const snack = !tk.mouthOpen && !speaking(t);
  if (snack && (inW(t, 5, 16) || inW(t, 123.4, 133))) { munch(f, t, 0.5); clawUp(1, 0.6, 0.2); }
  if (t < 33) { tg = lookSpk("klik", t, t < 3 ? ROCKC() : t > POP && t < 30 ? headPos(bob) : camPos()); f = XP(RK, f, t < PFFT ? "excited" : t < 6 ? "confused" : t < 14 ? "excited" : t < POP ? "curious" : "laugh", 1); }
  if (inW(t, 33, LIFTT)) { tg = lookSpk("klik", t, inW(t, SIP, FOAM + 0.6) ? ROCKC() : camPos()); f = XP(RK, f, t < 36 ? "excited" : t < SIP ? "proud" : t < POUR ? "joy" : t < FOAM ? "determined" : t < 42.6 ? "surprise" : t < 47 ? "joy" : t < 53 ? "sad" : t < 72 ? "curious" : "excited", 1);
    if (inW(t, 33.0, 35.0)) clawUp(-1, 1, 0.2); if (inW(t, SIP, POUR)) { clawUp(1, 1, 0.1); f.mouthOpen = 0.5; } if (inW(t, POUR, FOAM)) clawUp(1, 0.8, 0.3); if (inW(t, FOAM, 42.6)) { clawUp(1, 1, 0.4 * Math.sin(t * 12)); clawUp(-1, 1, -0.4 * Math.sin(t * 12)); f.open = 0.25; }
    if (inW(t, 44.6, 46.8)) { munch(f, t, 0.8); clawUp(-1, 0.9, 0.3); } if (inW(t, 76.6, 78)) clawUp(1, 1, 0.1); }
  if (inW(t, LIFTT, PICNIC)) { tg = lookRocket("klik", t, camPos()); f = XP(RK, f, t < 90 ? "awe" : t < 93 ? "curious" : t < SPLASH ? "excited" : t < 118 ? "joy" : "excited", 1); if (inW(t, 118.0, 121)) { clawUp(1, 1, 0.4 * Math.sin(t * 10)); clawUp(-1, 1, -0.4 * Math.sin(t * 10)); } }
  if (t > PICNIC) { const mp = pickUp("klik", t); tg = mp || lookRocket("klik", t, t > PLONK2 ? headPos(bob) : camPos()); f = XP(RK, f, t < 125.8 ? "joy" : t < 133 ? "awe" : t < PLONK2 ? "excited" : t < 145 ? "laugh" : "joy", 1); if (inW(t, 142.4, 144.6)) { clawUp(1, 1, 0.4 * Math.sin(t * 10)); clawUp(-1, 1, -0.4 * Math.sin(t * 10)); } }
  finishFace(klik, RK, f, tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { let { tk, tg } = common("pip", pip, RP, TP, pipPose, t); let f = { smile: 0.7, happy: 0.2, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6); let bristle = 0;
  if (t < 33) { tg = lookSpk("pip", t, t < 3 || inW(t, 20, POP) ? ROCKC() : camPos()); f = XP(RP, f, t < 3 ? "curious" : t < 20 ? "shy" : t < POP ? "fear" : t < 28 ? "surprise" : "laugh", 1); if (inW(t, 24.4, POP + 0.8)) bristle = 0.6 + 0.3 * seg(t, POP, POP + 0.2); }
  if (inW(t, 33, LIFTT)) { tg = lookSpk("pip", t, t > FOAM && t < 46 ? headPos(klik) : inW(t, PIPF + 1.6, 71.4) ? ROCKC() : camPos()); f = XP(RP, f, t < FOAM ? "curious" : t < 46 ? "surprise" : t < 50 ? "sad" : t < 66 ? "hopeful" : t < 68.4 ? "shy" : t < 71.6 ? "proud" : t < 78 ? "nervous" : "excited", 1); if (inW(t, FOAM, 42)) bristle = 0.4;
    if (inW(t, 66.0, 67.0)) armSet(RP, 1, 1.4, -0.9, 0.6); if (inW(t, 68.6, 71.4)) { armSet(RP, 1, 1.7 + 0.2 * Math.sin(t * 6), -0.9, 0.6); armSet(RP, -1, 1.7 - 0.2 * Math.sin(t * 6), -0.9, 0.6); } }
  if (inW(t, LIFTT, PICNIC)) { tg = lookRocket("pip", t, camPos()); f = XP(RP, f, t < 96 ? "awe" : t < 100 ? "proud" : "joy", 1); f.sparkle = inW(t, 96, 100) ? 1 : 0; if (inW(t, 97.0, 99.4)) reachUp(RP, t, 0.12); }
  if (t > PICNIC) { const mp = pickUp("pip", t); tg = mp || lookRocket("pip", t, camPos()); f = XP(RP, f, t < 125.8 ? "joy" : t < 133 ? "awe" : t > PLONK2 && t < 143 ? "laugh" : "joy", 1); f.sparkle = inW(t, 126, 130) ? 1 : 0; if (inW(t, 126.0, 128.4)) armSet(RP, 1, 2.6, -0.1, 0.4); if (inW(t, 148.6, 151)) waveArm(RP, 1, t, 0.8); }
  finishFace(pip, RP, f, tg, t, 4); RP.curl(0, bristle); RP.secondary(t, pipPose); }
function animNana(t) { let { tk, tg } = common("nana", nana, RN, TN, nanaPose, t); let f = { smile: 0.9, happy: 0.3, ...tk, open: blinkAt(t, 5) }; talkArms(RN, "nana", t);
  if (t < 33) { tg = lookSpk("nana", t, t < 3 || inW(t, 21, POP) ? ROCKC() : camPos()); f = XP(RN, f, t < 3 ? "curious" : t < 14.4 ? "sad" : t < 21 ? "joy" : t < POP ? "nervous" : t < 29 ? "surprise" : "laugh", 1); if (inW(t, POP, POP + 1.6)) { armSet(RN, 1, 1.6, -0.6, 1.6); armSet(RN, -1, 1.6, -0.6, 1.6); } }
  if (inW(t, 33, LIFTT)) { tg = lookSpk("nana", t, t > FOAM && t < 46 ? headPos(klik) : camPos()); f = XP(RN, f, t < 36.4 ? "curious" : t < FOAM ? "nervous" : t < 46 ? "laugh" : t < 53.4 ? "sad" : t < 57 ? "touched" : t < 75 ? "joy" : "excited", 1); if (inW(t, 53.4, 56.0)) armSet(RN, 1, 1.6, -0.4, 0.6); if (inW(t, 75.0, 76.4)) armSet(RN, 1, 2.6, 0.1, 0.4); }
  if (inW(t, LIFTT, PICNIC)) { tg = lookRocket("nana", t, camPos()); f = XP(RN, f, t < 93 ? "awe" : t < SPLASH ? "joy" : t < 121 ? "touched" : "joy", 1); if (inW(t, 121.6, 123.4)) armSet(RN, 1, 2.2, -0.3, 0.4); }
  if (t > PICNIC) { const mp = pickUp("nana", t); tg = mp || lookRocket("nana", t, camPos()); f = XP(RN, f, t < 125.8 ? "joy" : t < 133 ? "awe" : t > PLONK2 && t < 143 ? "laugh" : t > 145 ? "touched" : "joy", 1); if (inW(t, 145.0, 147.4)) { armSet(RN, 1, 1.5, -0.6, 1.6); armSet(RN, -1, 1.5, -0.6, 1.6); } }
  (RN.P.ears || []).forEach((e) => { const sp = TN.spd(t); const bounce = jumpK("nana", t) >= 0 ? 0.3 * Math.sin(jumpK("nana", t) * PI * 2) : 0; e.rotation.z = -e.userData.s * 0.18 + 0.07 * Math.sin(t * 3 + e.userData.s) + 0.12 * Math.sin(t * 9) * clamp(sp / 1.5); e.rotation.x = -0.15 - 0.12 * clamp(sp / 1.5) + bounce; });
  finishFace(nana, RN, f, tg, t, 5); RN.secondary(t, nanaPose); }
function animBlu(t) { let { tk, tg } = common("blu", blu, RU, TU, bluPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 6) };
  if (t < 33) { tg = lookSpk("blu", t, t < 3 ? ROCKC() : t > POP && t < 29.6 ? headPos(bob) : camPos()); f = XP(RU, f, t < 3 ? "excited" : t < POP ? "curious" : t < 30 ? "surprise" : "joy", 1); if (inW(t, 30.0, 32.4)) { clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 10)); } }
  if (inW(t, 33, LIFTT)) { tg = lookSpk("blu", t, inW(t, POURW - 0.6, 65.6) ? ROCKC() : camPos()); f = XP(RU, f, t < FOAM ? "curious" : t < 46 ? "laugh" : t < 53 ? "sad" : t < 60.4 ? "curious" : t < 63 ? "proud" : t < 66 ? "determined" : t < 79.6 ? "joy" : "excited", 1);
    if (inW(t, BLUW - 0.4, 66.0)) { clawUpR(RU, 1, 0.55, 0.2); clawUpR(RU, -1, 0.55, -0.2); } if (inW(t, 79.6, 81.4)) { clawUpR(RU, 1, 1, 0.3); clawUpR(RU, -1, 1, -0.3); } }
  if (inW(t, LIFTT, PICNIC)) { tg = lookRocket("blu", t, t > GRAB && t < ONPAD ? camPos() : camPos()); f = XP(RU, f, t < 104 ? "awe" : t < SPLASH ? "determined" : t < GRAB ? "surprise" : t < 111 ? "proud" : "joy", 1); if (inW(t, GRAB - 0.4, ONPAD)) { clawUpR(RU, 1, t < GRAB + 1.2 ? 1 : 0.55, 0.2); clawUpR(RU, -1, t < GRAB + 1.2 ? 1 : 0.55, -0.2); } }
  if (t > PICNIC) { const mp = pickUp("blu", t); tg = mp || lookRocket("blu", t, t > 152.4 ? STORM.position.clone() : camPos()); f = XP(RU, f, t < 125.8 ? "joy" : t < 133 ? "awe" : t < 135 ? "excited" : t > PLONK2 && t < 143 ? "laugh" : t > 152.4 ? "nervous" : "joy", 1); if (inW(t, 134.6, LIFT2 + 0.4)) { clawUpR(RU, 1, 0.5, 0.2); clawUpR(RU, -1, 0.5, -0.2); } }
  if (speaking(t) === "blu") tg = camPos(); finishFace(blu, RU, f, tg, t, 6); RU.secondary(t, bluPose); }

/* @@PARTICLES */
let confettiAt = []; let confettiCenter = [];
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#c8d8a4", 6, 0.6, 0.02, 0.4, 0.3, 2); });
burst(POP, PADTOP.clone().add(V(0, 0.4, 0)), "#ffffff", 16, 1.4, 0.03, 0.6, 0.4, 1);
burst(LIFTT, PADTOP.clone().add(V(0, 0.1, 0)), "#e3d6b4", 14, 1.0, 0.03, 0.6, 0.4, 2);
/* spray program (EP13 upgrade) */
{ const W = "#9ad8ff", FO = "#fff6d0";
  SPR.splash(PFFT, PADTOP.clone().add(V(0, 0.05, 0)), { n: 10, speed: 0.6, up: 0.3, size: [0.03, 0.02], life: 0.6 });
  SPR.splash(POP, PADTOP.clone().add(V(0, 0.35, 0)), { n: 260, speed: 4.2, up: 0.55, spread: 1.0, size: [0.05, 0.035], life: 1.4, color: W });
  SPR.jet({ t0: POP, t1: POP + 0.35, at: () => PADTOP.clone().add(V(0, 0.35, 0)), dir: () => headPos(bob).sub(PADTOP).normalize().add(V(0, 0.4, 0)), speed: 4.5, spread: 0.18, rate: 300, life: 1.0, size: [0.05, 0.03], color: W });
  SPR.jet({ t0: POP + 0.6, t1: 36, at: () => headPos(bob).add(V((Math.sin(T_NOW * 3) * 0.1), 0.12, 0.05)), dir: () => V(0, -1, 0), speed: 0.3, spread: 0.5, rate: 9, life: 0.8, size: [0.035, 0.03], color: W });
  SPR.jet({ t0: FOAM, t1: FOAM + 2.4, at: () => ROCKET.localToWorld(V(0, 0.9, 0)), dir: () => V(Math.sin(T_NOW * 5) * 0.3, 1, Math.cos(T_NOW * 4) * 0.3), speed: 3.2, spread: 0.45, rate: 160, life: 4.0, size: [0.09, 0.12], color: FO, g: 9.8, drag: 0.8, kind: "foam" });
  SPR.jet({ t0: FOAM + 0.3, t1: FOAM + 1.6, at: () => ROCKET.localToWorld(V(0, 0.9, 0)), dir: () => headPos(klik).sub(ROCKET.localToWorld(V(0, 0.9, 0))).normalize().add(V(0, 0.5, 0)), speed: 2.4, spread: 0.25, rate: 120, life: 6.0, size: [0.1, 0.12], color: FO, drag: 1.5, kind: "foam" });
  SPR.jet({ t0: FOAM + 0.8, t1: 47.0, at: () => headPos(klik).add(V(0, -0.12, 0)), dir: () => V(0, 1, 0), speed: 0.25, spread: 1.2, rate: 26, life: 2.2, size: [0.09, 0.08], color: FO, g: 0.3, drag: 2, kind: "foam" });
  SPR.splash(FOAM + 0.2, PADTOP.clone().add(V(0, 0.6, 0)), { n: 140, speed: 1.6, up: 0.4, spread: 1, size: [0.1, 0.13], life: 9, color: FO, kind: "foam", drag: 1.2 });
  SPR.jet({ t0: POURW, t1: POURW + 1.3, at: () => BUCKET.localToWorld(V(0.11, 0.12, 0)), dir: () => V(0, -1, 0), speed: 0.8, spread: 0.08, rate: 160, life: 0.5, size: [0.035, 0.03], color: W });
  SPR.jet({ t0: LIFTT, t1: LIFTT + 1.1, at: () => ROCKET.localToWorld(V(0, -0.03, 0)), dir: () => V(0, -1, 0), speed: 7, spread: 0.16, rate: 420, life: 1.1, size: [0.06, 0.04], color: W });
  SPR.splash(LIFTT + 0.05, PADTOP.clone(), { n: 180, speed: 3.0, up: 0.25, spread: 1, size: [0.05, 0.035], life: 1.0, color: W });
  SPR.jet({ t0: LIFTT + 1.1, t1: LIFTT + 3.0, at: () => ROCKET.localToWorld(V(0, -0.03, 0)), dir: () => V(0, -1, 0), speed: 1.5, spread: 0.3, rate: 50, life: 0.9, size: [0.04, 0.03], color: W });
  SPR.splash(SPLASH, PONDC.clone().setY(pondY), { n: 320, speed: 3.6, up: 0.85, spread: 0.6, size: [0.06, 0.04], life: 1.5, color: W });
  SPR.jet({ t0: GRAB + 0.2, t1: GRAB + 2.4, at: () => ROCKET.localToWorld(V(0, 0.1, 0)), dir: () => V(0, -1, 0), speed: 0.4, spread: 0.6, rate: 30, life: 0.8, size: [0.04, 0.03], color: W });
  SPR.jet({ t0: LIFT2, t1: LIFT2 + 0.6, at: () => ROCKET.localToWorld(V(0, -0.03, 0)), dir: () => ROCKET.localToWorld(V(0, -1, 0)).sub(ROCKET.position).normalize(), speed: 5, spread: 0.18, rate: 300, life: 0.9, size: [0.05, 0.035], color: W });
  SPR.splash(PLONK2, headPos(bob).add(V(0, 0.35, 0)), { n: 60, speed: 2.2, up: 0.6, size: [0.045, 0.03], life: 0.9, color: W }); }

/* @@SHOTS */
const CW = (p, l, fov) => C(p, l, fov);
const MVw = (A, B, LA, LB, fov, e) => (u, t, d) => { const k = (CINE.ease[e || "io"])(Math.min(1, u / d)); return C(lerpV(typeof A === "function" ? A() : A, typeof B === "function" ? B() : B, k), lerpV(typeof LA === "function" ? LA() : LA, typeof LB === "function" ? LB() : LB, k), fov); };
const atC = (c, dir, d = 1.5, side = 0, dy = 0.04, fov = 30) => () => { const hp = headPos(c); const D = (typeof dir === "function" ? dir() : dir).clone().setY(0).normalize(); const S = V(-D.z, 0, D.x); const p = hp.clone().addScaledVector(D, d).addScaledVector(S, side); p.y += dy; return CW(p, hp, fov); };
const TOA = (c) => () => AUD.clone().sub(c.position);                   // close-up from the audience side
const L3 = (x, y, h) => Lp(x, y, h);
const WIDE = (fov = 46) => () => CW(L3(0, 5.2, 1.0), L3(0, 0.6, 0.75), fov);
const UPSHOT = (h0, h1, fov = 50) => (u, t) => { const r = ROCKET.position.clone(); return CW(L3(0.6, 4.2, 0.35), r.clone().add(V(0, 0.2, 0)), fov); };
const SHOTS = [
  [0, () => CW(L3(0.2, 2.6, 0.7), L3(-0.2, 0.2, 0.55), 40)],
  [1.5, atC(lili, TOA(lili), 1.5, 0.0, 0.05, 32)],
  [LOGO0, () => CW(L3(0, 6.5, 1.6), L3(0, 0, 1.8), 50)],
  [LOGO0 + 3.0, atC(bob, TOA(bob), 1.5, 0.1, 0.05, 30)],
  [8.2, atC(lili, TOA(lili), 1.4, -0.15, 0.05, 30)],
  [11.4, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [14.2, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 32)],
  [16.2, atC(bob, TOA(bob), 1.5, -0.2, 0.05, 32)],
  [18.8, () => CW(L3(-0.6, 2.4, 0.6), L3(0.4, 0.2, 0.5), 40)],
  [20.6, () => CW(L3(0.0, 1.3, 0.4), PADTOP.clone().add(V(0, 0.35, 0)), 36)],
  [22.4, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [24.4, atC(pip, TOA(pip), 1.3, 0.1, 0.05, 30)],
  [25.6, () => CW(L3(-0.3, 2.6, 0.7), L3(0.4, 0.2, 0.5), 40)],
  [27.4, atC(bob, TOA(bob), 1.4, 0.1, 0.06, 30)],
  [29.8, atC(blu, TOA(blu), 1.4, 0.15, 0.02, 32)],
  [32.8, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [35.0, () => CW(L3(-1.4, 2.2, 0.6), L3(-0.4, 0.2, 0.45), 40)],
  [36.2, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 32)],
  [37.8, atC(klik, TOA(klik), 1.3, -0.15, 0.1, 30)],
  [39.6, () => CW(L3(-0.4, 2.3, 0.9), L3(-0.25, 0.2, 0.7), 44)],
  [42.2, atC(lili, TOA(lili), 1.4, 0.15, 0.05, 30)],
  [44.6, atC(klik, TOA(klik), 1.2, 0.1, 0.1, 30)],
  [47.2, atC(pip, TOA(pip), 1.3, 0.15, 0.05, 30)],
  [49.8, atC(lili, TOA(lili), 1.3, 0.1, 0.05, 28)],
  [53.2, atC(nana, TOA(nana), 1.5, -0.15, 0.05, 32)],
  [56.4, atC(lili, TOA(lili), 1.4, -0.1, 0.05, 30)],
  [60.2, atC(blu, TOA(blu), 1.4, 0.15, 0.02, 32)],
  [62.0, () => CW(L3(0.8, 2.0, 0.9), L3(0.2, -0.1, 0.6), 40)],
  [65.8, atC(pip, TOA(pip), 1.3, 0.1, 0.05, 30)],
  [68.2, () => CW(L3(-0.9, 1.6, 0.7), L3(-0.25, 0.15, 0.6), 38)],
  [71.8, atC(bob, TOA(bob), 1.5, -0.1, 0.05, 30)],
  [74.8, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 32)],
  [76.4, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [77.8, atC(pip, TOA(pip), 1.3, 0.1, 0.05, 30)],
  [79.4, () => CW(L3(0.4, 3.6, 0.3), L3(0, 0, 1.4), 50)],
  [81.0, (u, t) => CW(L3(0.4, 3.6, 0.3), ROCKET.position.clone(), 50)],
  [81.8, atC(lili, TOA(lili), 1.4, 0.15, 0.0, 32)],
  [84.2, (u, t) => CW(ROCKET.position.clone().add(V(0, -1.8, 0)).addScaledVector(FW13, 2.4).addScaledVector(RT13, 1.0), ROCKET.position.clone(), 46)],
  [86.2, atC(bob, TOA(bob), 1.5, 0.1, 0.0, 32)],
  [88.6, () => CW(L3(0, 6.5, 0.9), L3(0, 0, 2.2), 54)],
  [89.8, atC(klik, TOA(klik), 1.3, 0.1, 0.06, 30)],
  [92.8, atC(nana, TOA(nana), 1.5, -0.1, 0.02, 32)],
  [94.6, (u, t) => CW(ROCKET.position.clone().add(V(0, -2.0, 0)).addScaledVector(FW13, 2.4), ROCKET.position.clone(), 48)],
  [96.8, atC(pip, TOA(pip), 1.3, 0.1, 0.0, 30)],
  [99.6, (u, t) => CW(ROCKET.position.clone().add(V(0, -0.3, 0)).addScaledVector(FW13, 2.0).addScaledVector(RT13, 0.4), ROCKET.position.clone().add(V(0, 0.2, 0)), 42)],
  [103.8, atC(blu, TOA(blu), 1.4, 0.15, 0.02, 32)],
  [105.2, () => CW(L3(4.7, 0.5, 1.0), PONDC.clone().add(V(0, 0.3, 0)), 44)],
  [107.4, () => { const hp = headPos(blu); return CW(L3(1.6, 0.6, 0.6).add(V(0, 0, 0)), hp.add(V(0, 0.1, 0)), 36); }],
  [110.0, () => CW(L3(0.0, 4.8, 1.0), L3(0, 0.5, 0.6), 46)],
  [111.4, atC(lili, TOA(lili), 1.4, 0.15, 0.05, 30)],
  [114.8, atC(bob, TOA(bob), 1.5, -0.1, 0.05, 30)],
  [117.8, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [121.4, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 32)],
  [123.6, () => CW(L3(0, 4.6, 0.8), L3(0, 1.6, 0.55), 44)],
  [125.8, atC(pip, TOA(pip), 1.3, 0.12, 0.05, 30)],
  [128.0, () => CW(L3(0.2, 4.8, 0.6), L3(0, 0, 2.0), 54)],
  [129.8, atC(lili, TOA(lili), 1.4, 0.15, 0.05, 30)],
  [133.2, atC(blu, TOA(blu), 1.4, -0.20, 0.02, 32)],
  [134.8, (u, t) => CW(L3(1.2, 4.8, 0.6), ROCKET.position.clone().lerp(L3(0, 1.0, 1.0), 0.5), 50)],
  [138.4, () => CW(L3(0.5, 3.4, 0.9), headPos(bob).add(V(0, 0.2, 0)), 34)],
  [142.2, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [144.8, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 32)],
  [147.8, () => CW(L3(0.6, 4.0, 0.3), L3(0.2, 1.4, 1.2), 50)],
  [152.4, atC(blu, TOA(blu), 1.4, 0.35, 0.02, 30)],
  [STORMT, () => CW(L3(-0.5, 3.0, 1.6), V(LP.x - 46, LP.y + 7, LP.z + 10), 46)],
  [ENDC, (u) => CW(L3(0, 5.0, 0.4 + u * 0.03), L3(0, 0.8, 2.4), 52)],
];
SHOTS.forEach((s, i) => { const f = s[1], d = (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : DUR) - s[0]; s[1] = (u, t) => f(u, t, d); });

/* @@OVERLAY */
SPEAK_COL.pip = "#e0a870"; SPEAK_COL.nana = "#ff9ab8"; SPEAK_COL.blu = "#5aa8ff";
function overlay(t) { const g = g2, s = W / 1920;
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(PFFT, "pfft...", ROCKC().add(V(0, 0.3, 0)), "#c8d8ff", 0.08, 70);
  pop(POP, "POP!", ROCKC().add(V(0, 0.5, 0)), "#7ad0ff", -0.1, 110);
  pop(PLONKS[0] + 0.3, "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", 0.08, 80);
  pop(FOAM, "FIZZ!", ROCKC().add(V(0, 0.6, 0)), "#fff07a", 0.1, 100);
  pop(LIFTT, "WHOOSH!", ROCKC().add(V(0, 0.2, 0)), "#9ad0ff", -0.08, 110);
  pop(SPLASH, "SPLASH!", PONDC.clone().add(V(0, 0.6, 0)), "#7ad0ff", 0.08, 100);
  pop(PLONK2, "PLONK!", headPos(bob).add(V(0, 0.6, 0)), "#ffd23a", -0.08, 90);
  if (t > STORMT + 0.4 && t < STORMT + 1.2) { g.save(); g.globalAlpha = 0.35 * Math.max(0, Math.sin(seg(t, STORMT + 0.4, STORMT + 0.75) * PI)) + 0.25 * Math.max(0, Math.sin(seg(t, STORMT + 0.9, STORMT + 1.1) * PI)); g.fillStyle = "#e8f0ff"; g.fillRect(0, 0, W, H); g.restore(); }
  if (t > LOGO0 && t < LOGO0 + 3.0) { g.save(); g.globalAlpha = seg(t, LOGO0 + 1.0, LOGO0 + 1.3) * (1 - seg(t, LOGO0 + 2.5, LOGO0 + 2.9)); text(g, "Episode 13:  Lili's Moon Rocket", W / 2, H * 0.68, 60 * s, "#ffd890", { sc: back(seg(t, LOGO0 + 1.0, LOGO0 + 1.3)) }); g.restore(); }
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "Next time: The Big Storm!", W / 2, H * 0.64, 70 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "Together we fly higher!", W / 2, H * 0.75, 48 * s, "#ffd890"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp13.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

/* @@RENDER */
let T_NOW = 0;
const CAMO = params.get("cam") ? params.get("cam").split(",").map(Number) : null;
const shotX = (t) => CAMO ? { pos: V(CAMO[0], CAMO[1], CAMO[2]), look: V(CAMO[3], CAMO[4], CAMO[5]), fov: CAMO[6] || 50 } : shot(t);
function renderAt(t) { T_NOW = t;
  const sh = shotX(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  setProps(t); animBob(t); animLili(t); animKlik(t); animPip(t); animNana(t); animBlu(t); setProps(t); WV.update(t); setParticles(t);
  WV.clouds.forEach((c, i) => { c.position.x = c.userData.x0 + Math.sin(t * 0.02 + i) * 6 + t * 0.08; });
  const s2 = shotX(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); LOOKC = s2.look.clone();
  NK.update(t, { dusk: 0, night: 1 }, camera, sh.look); NK.setWindows(1); FF.update(t, 0, groundH); FF2.update(t, 0, groundH); WD.update(t, windK(t), camera); TUFT8.visible = true;
  FW.update(t, camera, H); SPR.update(t, camera, H);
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
window.renderAt = renderAt; window.DUR = DUR; window.__D = { groundH, WV, Hp, scene, bob, lili, klik, pip, nana, blu, camera, SB, Mp, toM, LHC, LHG, LP, Lp };
const projX = (p) => { p.project(camera); return p.z < 1 && Math.abs(p.x) < 1.15 ? p.x : null; };
window.panAt = (w, t) => { renderAt(t); return projX(headPos(who2c[w])); };
window.panPt = (a, b, h, t) => { renderAt(t); return projX(My(a, b, h)); };
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
