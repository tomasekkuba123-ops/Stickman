/* @@MOTION */
function surfaceY(p) { return surf9(p); }
const M_ = (a, b) => Mp(a, b);
const GR = (a, b) => { const p = Mp(a, b); p.y = -99; return p; };
const WTR = (a, b, dy = 0.05) => { const p = Mp(a, b); p.y = -200; return p; };
const T2 = (t, p, f) => [t, p, f];
const SPA = { pip: 13.2, nana: 13.72, klik: 14.24, bob: 14.76, lili: 15.28, blu: 15.8 }; const SP = {}, SPF = {}; for (const w in SPA) { SP[w] = GR(SPA[w], 0.38); SPF[w] = GR(SPA[w] + 0.3, -2.6); }
const DIAG = () => Mp(0.08, -1).sub(Mp(0, 0)).setY(0).normalize();
/* timeline */
const GRABT = 16.8, PULLED = 23.6, SLIP = 26.6, PLONK1 = 27.0, BOBBACK = 29.8, CAST = 38.6, BITE = 41.0, STEAL = 43.6, FISHOFF = 44.4, CHAIN = 61.0, FOUND = 67.4, DIVE = 70.8, GRABR = 77.4, HANDR = 80.0, HOME = 90.4, KNOT = 95.0, DRY = 100.0, SUNT = 103.6, RBOW = 110.6, BEACH = 125.4, PLONK2 = 139.4;
/* the boat drifts away, is pulled home */
const BPATH = [[0, 16.6, -1.75], [6, 17.4, -2.4], [GRABT, 19.0, -3.6], [PULLED, 20.4, -4.9], [SLIP, 22.0, -6.4], [50, 25.0, -9.0], [HANDR, 25.6, -9.4], [HOME, 16.6, -1.75]];
const boatAB = (t) => { let k = 0; while (k < BPATH.length - 2 && BPATH[k + 1][0] <= t) k++; const A = BPATH[k], B = BPATH[k + 1]; const u = ss(seg(t, A[0], B[0])); return [lerp(A[1], B[1], u), lerp(A[2], B[2], u)]; };
const boatP = (t) => { const [a, b] = boatAB(t); return Mp(a, b); };
const CHA = { bob: 16.0, lili: 15.5, nana: 15.0, klik: 14.5, pip: 14.0 };
const CH = (w) => GR(CHA[w], -0.05);
const BOWF = () => Mp(24, -8);
const chainK = (who) => [T2(CHAIN + 0.2 * ORD14.indexOf(who), SP[who], SPF[who]), T2(CHAIN + 1.6 + 0.2 * ORD14.indexOf(who), CH(who), BOWF()), T2(HOME + 0.4, CH(who), BOWF()), T2(HOME + 1.4, SP[who], SPF[who])];
const ORD14 = ["bob", "lili", "nana", "klik", "pip"];
const BCH = { klik: [2.3, 0.85], nana: [2.7, -0.15], pip: [2.0, -1.4], bob: [4.1, -0.6], lili: [3.9, 0.9], blu: [4.2, 1.7] };
const BPF = (w) => GR(BCH[w][0] + 0.3, -2.6);
const beachK = (who, i) => [T2(BEACH + 0.25 * i, SP[who], SPF[who]), T2(BEACH + 4.6 + 0.25 * i, GR(...BCH[who]), BPF(who))];
const bobKeys = keyTrack([T2(0, SP.bob, SPF.bob), T2(14.6, SP.bob, SPF.bob), T2(16.2, GR(16.1, -0.4), BOWF()), T2(PULLED - 0.4, GR(16.1, -0.4), BOWF()), T2(PULLED + 0.4, WTR(17.2, -1.3, 0.12), BOWF()), T2(SLIP, WTR(19.6, -4.4, 0.12), BOWF()), T2(BOBBACK - 0.05, WTR(19.8, -4.6, 0.0), BOWF()),
  T2(BOBBACK, SP.bob, SPF.bob), T2(CHAIN, SP.bob, SPF.bob), ...chainK("bob").slice(1), T2(BEACH - 0.1, SP.bob, SPF.bob), ...beachK("bob", 3), T2(137.6, GR(...BCH.bob), BPF("bob")), T2(138.4, GR(3.6, -0.9), BPF("bob")), T2(PLONK2 - 0.2, GR(3.15, -1.1), BPF("bob")), T2(163, GR(3.15, -1.1), BPF("bob"))]);
const liliKeys = keyTrack([T2(0, SP.lili, SPF.lili), T2(CHAIN, SP.lili, SPF.lili), ...chainK("lili").slice(1), T2(BEACH - 0.1, SP.lili, SPF.lili), ...beachK("lili", 4)]);
const nanaKeys = keyTrack([T2(0, SP.nana, SPF.nana), T2(CHAIN, SP.nana, SPF.nana), ...chainK("nana").slice(1), T2(BEACH - 0.1, SP.nana, SPF.nana), ...beachK("nana", 1), T2(133.6, GR(...BCH.nana), BPF("nana")), T2(134.3, GR(2.3, 0.3), BPF("nana")), T2(136.0, GR(2.3, 0.3), BPF("nana")), T2(137.0, GR(...BCH.nana), BPF("nana"))]);
const klikKeys = keyTrack([T2(0, SP.klik, SPF.klik), T2(34.6, SP.klik, SPF.klik), T2(36.6, GR(16.0, -0.45), BOWF()), T2(46.8, GR(16.0, -0.45), BOWF()), T2(48.6, SP.klik, SPF.klik), T2(CHAIN, SP.klik, SPF.klik), ...chainK("klik").slice(1), T2(BEACH - 0.1, SP.klik, SPF.klik), ...beachK("klik", 0),
  T2(130.4, GR(...BCH.klik), BPF("klik")), T2(131.1, GR(2.25, 0.4), BPF("klik")), T2(132.8, GR(2.25, 0.4), BPF("klik")), T2(133.6, GR(...BCH.klik), BPF("klik"))]);
const pipKeys = keyTrack([T2(0, SP.pip, SPF.pip), T2(CHAIN, SP.pip, SPF.pip), ...chainK("pip").slice(1), T2(BEACH - 0.1, SP.pip, SPF.pip), ...beachK("pip", 2), T2(134.8, GR(...BCH.pip), BPF("pip")), T2(135.5, GR(1.55, -0.7), BPF("pip")), T2(137.2, GR(1.55, -0.7), BPF("pip")), T2(138.0, GR(...BCH.pip), BPF("pip"))]);
const bluSwim = (t) => { const r = boatP(t); return r; };
const bluKeys = keyTrack([T2(0, SP.blu, SPF.blu), T2(CHAIN, SP.blu, SPF.blu), T2(CHAIN + 1.4, GR(16.2, 0.32), BOWF()), T2(DIVE, GR(16.2, 0.32), BOWF()), T2(DIVE + 0.6, WTR(16.8, -1.2, -0.12), BOWF()), T2(GRABR, WTR(23.6, -7.6, -0.12), BOWF()), T2(GRABR + 0.4, WTR(23.6, -7.6, -0.12), Mp(16, 0)), T2(HANDR - 0.3, WTR(16.9, -1.1, -0.12), Mp(16, 0)),
  T2(HANDR + 0.4, GR(16.25, -0.55), BOWF()), T2(HOME, GR(16.25, -0.55), BOWF()), T2(HOME + 1.4, GR(16.0, -0.75), Mp(16.0, -1.5)), T2(KNOT + 3.0, GR(16.0, -0.75), Mp(16.0, -1.5)), T2(KNOT + 3.8, SP.blu, SPF.blu), T2(BEACH - 0.1, SP.blu, SPF.blu), ...beachK("blu", 5)]);
const posFn = { bob: bobKeys, lili: liliKeys, klik: klikKeys, pip: pipKeys, nana: nanaKeys, blu: bluKeys };
const HZ = 20, NS = DUR * HZ + 2;
@@BUILDTABLES
const TB = buildTables(bobKeys, 0.42), TL = buildTables(liliKeys, 0.55), TK = buildTables(klikKeys, 0.32), TP = buildTables(pipKeys, 0.26), TN = buildTables(nanaKeys, 0.42), TU = buildTables(bluKeys, 0.32);
const tabs = { bob: TB, lili: TL, klik: TK, pip: TP, nana: TN, blu: TU };
const JUMPS = { bob: [[138.4, 0.8, 0.7], [121.2, 0.4, 0.15]], lili: [[103.8, 0.45, 0.2], [113.6, 0.4, 0.15]], klik: [[107.2, 0.4, 0.18], [130.4, 0.7, 0.45]], pip: [[113.4, 0.45, 0.2], [134.8, 0.7, 0.35]], nana: [[133.6, 0.7, 0.4], [90.6, 0.4, 0.15]], blu: [[0.3, 0.4, 0.2], [90.4, 0.45, 0.22], [144.0, 0.45, 0.2]] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const tiptoe = (t) => false;
const poseOf = (who) => (t) => { const r = posFn[who](t); const kw = clamp((-99 - r.p.y) / 101); const y = lerp(surfaceY(r.p), SEA_Y - 0.06, kw) + (kw > 0.001 && kw < 0.999 ? Math.sin(kw * PI) * 0.35 : 0); const bob_ = kw > 0.99 ? 0.05 * Math.sin(t * 2.4) : 0; return { x: r.p.x, y: y + jumpY(who, t) + bob_, z: r.p.z, ry: tabs[who].ry(t) }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik"), pipPose = poseOf("pip"), nanaPose = poseOf("nana"), bluPose = poseOf("blu");

/* @@PROPS */
who2c.pip = pip; who2c.nana = nana; who2c.blu = blu;
WX.collectWet();
const hand = (rig, side) => { const a = (side > 0 ? rig.P.armL || rig.P.clawL : rig.P.armR || rig.P.clawR); const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const hands = (rig) => hand(rig, 1).add(hand(rig, -1)).multiplyScalar(0.5);
const SEAGREY = new THREE.Color("#6a8088");
const rainK = (t) => 1 - ss(seg(t, DRY - 1, DRY + 3));
const skyK = (t) => 1 - ss(seg(t, DRY + 1, SUNT + 3));
const windK = (t) => 0.15 + 0.85 * rainK(t) * (0.7 + 0.3 * Math.sin(t * 0.9));
const WIND3 = (t) => { const k = rainK(t); return V(MS.x, 0, MS.z).multiplyScalar(-3.5 * k * (0.7 + 0.3 * Math.sin(t * 0.8))); };
const BOWW = () => SB.localToWorld(V(1.85, 0.45, 0));
const BOATC = () => SB.position.clone().add(V(0, 0.8, 0));
const holder = (t) => { if (t >= GRABT && t < SLIP) return hands(RB); if (t >= GRABR && t < HANDR) return hand(RU, 1); if (t >= HANDR && t < HOME + 1.0) return hands(RB); if (t >= HOME + 1.0 && t < KNOT + 2.6) return t < KNOT ? hand(RU, 1) : POST14.position.clone().add(V(0, 0.38, 0)); if (t >= KNOT + 2.6) return POST14.position.clone().add(V(0, 0.38, 0)); return null; };
let ROPEEND = null;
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

  /* the boat: rocks hard in the storm, drifts away, comes home */
  { const p = boatP(t), p2 = boatP(t + 0.3); const head = Math.atan2(MD.z, -MD.x); const k = rainK(t); SB.position.set(p.x, SEA_Y + 0.05 + (0.05 + 0.12 * k) * Math.sin(t * 1.7), p.z); SB.rotation.set(0, head, 0); SB.rotateX((0.03 + 0.12 * k) * Math.sin(t * 1.3)); SB.rotateZ(0.06 * k * Math.sin(t * 0.9 + 1)); SB.updateMatrixWorld(true); }
  /* post at the pier end + the mooring rope */
  { const pp = Mp(16.05, -0.72); POST14.position.set(pp.x, surf9(pp) + 0.2, pp.z);
    const a = BOWW(); let b = holder(t); if (!b) { const back = t < GRABT ? Mp(17.6, -2.4) : boatP(t).add(Mp(-2.4, 2.0).sub(Mp(0, 0))); b = back.setY(SEA_Y + 0.02); }
    const mid = lerpV(a, b, 0.5); const d = a.distanceTo(b); mid.y = Math.max(SEA_Y + 0.01, Math.min(a.y, b.y) - (b.y > SEA_Y + 0.1 && holder(t) && t > HANDR && t < HOME ? 0.05 : 0.25) * Math.min(1, d / 3));
    const c = new THREE.QuadraticBezierCurve3(a, mid, b); ROPE14.geometry.dispose(); ROPE14.geometry = new THREE.TubeGeometry(c, 24, 0.018, 6); }
  /* Klik's fishing rod, bobber, the fish */
  { ROD.visible = t > 34.6 && t < 48.6; const hp = hand(RK, 1); ROD.position.copy(hp.clone().add(V(0, -0.12, 0))); const tilt = inW(t, CAST - 0.6, CAST) ? -0.9 * seg(t, CAST - 0.6, CAST) : inW(t, CAST, CAST + 0.4) ? -0.9 + 1.7 * seg(t, CAST, CAST + 0.4) : inW(t, BITE, BITE + 0.8) ? 0.8 - 1.2 * seg(t, BITE, BITE + 0.8) : t > 36.6 ? 0.8 : 0.2;
    ROD.rotation.set(0, Math.atan2(MD.z, -MD.x) + PI / 2 - 0.6, 0); ROD.rotateZ(-tilt); ROD.updateMatrixWorld(true); const tip = ROD.localToWorld(V(0, 1.3, 0));
    const land = Mp(19.2, -3.2).setY(SEA_Y + 0.02); let bob_ = land.clone(); if (t < CAST) bob_ = tip.clone().add(V(0, -0.3, 0)); else if (t < CAST + 0.9) { const u = seg(t, CAST, CAST + 0.9); bob_ = lerpV(tip, land, u); bob_.y += Math.sin(u * PI) * 1.4; } else if (t < BITE) bob_.y += 0.03 * Math.sin(t * 6);
    let fishOn = false; if (t >= BITE && t < FISHOFF) { const u = ss(seg(t, BITE, BITE + 0.8)); bob_ = lerpV(land, tip.clone().add(V(0, -0.45, 0)), u); bob_.y += Math.sin(u * PI) * 0.8 + 0.05 * Math.sin(t * 17); fishOn = true; }
    if (t >= FISHOFF) bob_ = tip.clone().add(V(0, -0.45, 0));
    COOKIE.visible = ROD.visible && t < STEAL + 0.1; COOKIE.position.copy(bob_); COOKIE.rotation.set(0.3, 0, 0.2);
    FLINE.visible = ROD.visible; const fl = new THREE.QuadraticBezierCurve3(tip, lerpV(tip, bob_, 0.5).add(V(0, t > CAST + 0.9 && t < BITE ? -0.3 : 0, 0)), bob_); FLINE.geometry.dispose(); FLINE.geometry = new THREE.TubeGeometry(fl, 16, 0.004, 4);
    let fp = null, fr = 0; if (fishOn) { fp = bob_.clone().add(V(0, -0.14, 0)); fr = PI / 2 + 0.4 * Math.sin(t * 15); }
    if (t >= FISHOFF && t < FISHOFF + 0.7) { const u = seg(t, FISHOFF, FISHOFF + 0.7); fp = lerpV(tip.clone().add(V(0, -0.6, 0)), Mp(17.2, -1.4).setY(SEA_Y), u); fp.y += Math.sin(u * PI) * 0.5; fr = u * 6; }
    if (t >= 46.8 && t < 47.8) { const u = seg(t, 46.8, 47.8); fp = Mp(17.6 + u * 0.8, -1.8 - u * 0.4).setY(SEA_Y + Math.sin(u * PI) * 0.7); fr = -1 + u * 2; }
    FISH.visible = !!fp; if (fp) { FISH.position.copy(fp); FISH.rotation.set(0, Math.atan2(MD.z, -MD.x), fr); FISH.userData.tail.rotation.y = 0.5 * Math.sin(t * 20); } if (t >= STEAL && FISH.visible && t < FISHOFF + 0.7) { COOKIE.visible = true; COOKIE.position.copy(FISH.localToWorld(V(0.17, 0, 0))); } }
  /* the lighthouse lamp searches in the storm and finds Sunny */
  { const on = t < SUNT + 1.5 ? 1 - ss(seg(t, SUNT, SUNT + 1.5)) : 0; const bp = boatP(t); const psiB = Math.atan2(-(bp.z - LHC.z), bp.x - LHC.x); const psi = t < FOUND ? psiB + (t - FOUND) * 0.55 : t < HOME ? psiB : psiB + (t - HOME) * 0.4;
    LENS.rotation.y = psi; lensM.emissiveIntensity = 0.05 + 2.4 * on; const L0 = LHGLOW.position, cp = camera.position, dv = V(Math.cos(psi), 0, -Math.sin(psi)); const rel = cp.clone().sub(L0); const al = rel.dot(dv); const perp = rel.clone().addScaledVector(dv, -al).length(); const inK = clamp((perp - 2.6 * Math.abs(al) / 40 - 0.4) / 1.5) * clamp((cp.distanceTo(L0) - 2.5) / 6); BEAMS.forEach((b, i) => b.set(on * inK * (i === 0 ? 0.85 : 0.5))); LHGLOW.material.opacity = 0.8 * on; CRANK.userData.w.rotation.x = 0; }
  /* weather: a rough, dull sea and soft shadows in the storm */
  { const k = rainK(t); if (SEA14) { const m = SEA14.material; m.roughness = lerp(SEA14M.r, 0.6, k); m.clearcoatRoughness = lerp(SEA14M.cr, 0.7, k); m.clearcoat = lerp(SEA14M.cc, 0.2, k); m.color.setRGB(1, 1, 1).lerp(SEAGREY, 0.55 * k); } WV.sun.shadow.intensity = 1 - 0.75 * k; }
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
const BOATPL = () => SB.position.clone().add(V(0, 0.9, 0));
const RBOWP = () => RBWC.clone().add(V(0, 18, 0));
const RBWC = RBWC14;
const lookB = (who, t, d) => lookSpk(who, t, d);
function animBob(t) { let { tk, tg } = common("bob", bob, RB, TB, bobPose, t); let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t);
  const pulling = (t >= GRABT && t < SLIP) || (t >= HANDR && t < HOME + 0.4); if (pulling) { hold2(RB); RB.P.body.rotation.x -= t < SLIP ? 0.35 : 0.25 + 0.1 * Math.sin(t * 4); }
  if (t < BOBBACK) { tg = lookSpk("bob", t, t < 14 ? BOATPL() : t < PULLED ? BOATPL() : camPos()); f = XP(RB, f, t < 3 ? "surprise" : t < 16.4 ? "determined" : t < PULLED ? "determined" : t < SLIP ? "fear" : t < 27.4 ? "surprise" : "embarrassed", 1); if (inW(t, 16.4, GRABT)) armSet(RB, 1, 2.6, 0.1, 0.6); if (inW(t, PULLED, SLIP)) bob.rotation.z = 0.15 * Math.sin(t * 5); }
  if (inW(t, BOBBACK, HANDR)) { tg = lookSpk("bob", t, t > CAST && t < 48 ? COOKIE.position.clone() : t > FOUND && t < 70 ? BOATPL() : camPos()); f = XP(RB, f, t < 33 ? "embarrassed" : t < 41 ? "curious" : t < 47 ? "laugh" : t < 53.6 ? "sad" : t < 64 ? "hopeful" : "determined", 1); if (inW(t, 64.0, 66.0)) armSet(RB, 1, 1.6, -0.5, 0.4); }
  if (inW(t, HANDR, DRY)) { tg = lookSpk("bob", t, t < HOME ? BOATPL() : camPos()); f = XP(RB, f, t < 86.4 ? "determined" : t < HOME ? "excited" : "joy", 1); }
  if (inW(t, DRY, BEACH)) { tg = lookSpk("bob", t, t > RBOW && t < 117 ? RBOWP() : camPos()); f = XP(RB, f, t < RBOW ? "joy" : t < 117 ? "awe" : "proud", 1); if (inW(t, 121.0, 123.4)) { armSet(RB, 1, 1.6, -0.5, 0.4); armSet(RB, -1, 1.6, -0.5, 0.4); } }
  if (t > BEACH) { tg = lookSpk("bob", t, camPos()); f = XP(RB, f, t < 137.4 ? "joy" : t < PLONK2 ? "determined" : t < 142 ? "surprise" : t < 145 ? "embarrassed" : "laugh", 1); if (inW(t, 137.4, 138.4)) RB.P.body.rotation.x += 0.3; if (inW(t, 138.4, 139.2)) reachUp(RB, t); if (inW(t, 147.0, 151)) waveArm(RB, 1, t); }
  finishFace(bob, RB, f, tg, t, 1); const pk = plonk(t); RB.secondary(t, bobPose); if (pk > 0.6) armSet(RB, -1, 2.2, -0.4, 1.6); }
function animLili(t) { let { tk, tg } = common("lili", lili, RL, TL, liliPose, t); let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  const pulling = t >= HANDR && t < HOME + 0.4; if (pulling) { hold2(RL); RL.P.body.rotation.x -= 0.25 + 0.1 * Math.sin(t * 4 + 0.5); }
  if (t < HANDR) { tg = lookSpk("lili", t, t < 14 ? BOATPL() : t > CAST && t < 48 ? COOKIE.position.clone() : t > FOUND && t < 70 ? BOATPL() : camPos()); f = XP(RL, f, t < 3 ? "surprise" : t < 16.4 ? "determined" : t < SLIP ? "nervous" : t < 30 ? "surprise" : t < 41 ? "curious" : t < 47 ? "laugh" : t < 53.6 ? "sad" : t < 57 ? "excited" : t < 67 ? "determined" : "joy", 1);
    f.sparkle = inW(t, 53.6, 57) ? 1 : 0; if (inW(t, 53.6, 55.6)) armSet(RL, 1, 2.6, -0.2, 0.3); if (inW(t, 67.4, 69.6)) armSet(RL, 1, 2.2, -0.6, 0.3); }
  if (inW(t, HANDR, DRY)) { tg = lookSpk("lili", t, t < HOME ? BOATPL() : camPos()); f = XP(RL, f, t < HOME ? "determined" : "joy", 1); }
  if (inW(t, DRY, BEACH)) { tg = lookSpk("lili", t, t > RBOW && t < 117 ? RBOWP() : camPos()); f = XP(RL, f, t < SUNT ? "curious" : t < RBOW ? "joy" : t < 117 ? "awe" : "touched", 1); f.sparkle = inW(t, SUNT, 107) || inW(t, RBOW, 117) ? 1 : 0; if (inW(t, SUNT, SUNT + 2.2)) armSet(RL, 1, 2.6, -0.2, 0.3); }
  if (t > BEACH) { tg = lookSpk("lili", t, camPos()); f = XP(RL, f, t > PLONK2 && t < 144 ? "laugh" : "joy", 1); if (inW(t, 147.2, 149.6)) { armSet(RL, 1, 1.8, -0.4, 0.3); armSet(RL, -1, 1.8, -0.4, 0.3); } }
  finishFace(lili, RL, f, tg, t, 2); RL.secondary(t, liliPose); }
function animKlik(t) { let { tk, tg } = common("klik", klik, RK, TK, klikPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) }; const snack = !tk.mouthOpen && !speaking(t);
  const pulling = t >= HANDR && t < HOME + 0.4; if (pulling) { clawUp(1, 0.5, 0.2); clawUp(-1, 0.5, -0.2); klik.rotation.x = -0.15 - 0.05 * Math.sin(t * 4 + 1); }
  if (snack && inW(t, 107.4, 112)) { munch(f, t, 0.6); clawUp(1, 0.6, 0.2); }
  if (t < HANDR) { tg = lookSpk("klik", t, inW(t, CAST, 48) ? (FISH.visible ? FISH.position.clone() : COOKIE.position.clone()) : t < 14 ? BOATPL() : camPos()); f = XP(RK, f, t < 3 ? "surprise" : t < 11 ? "sad" : t < 34 ? "curious" : t < CAST ? "excited" : t < BITE ? "determined" : t < STEAL ? "confused" : t < 46.6 ? "surprise" : t < 49 ? "sad" : t < 67 ? "curious" : "excited", 1);
    if (inW(t, 34.0, 35.6)) clawUp(-1, 1, 0.2); if (inW(t, 36.6, 48.6)) clawUp(1, 0.75, 0.25); if (inW(t, 46.6, 48.4)) clawUp(-1, 1, 0.4 * Math.sin(t * 9)); if (inW(t, 8.8, 10.8)) { clawUp(1, 1, 0.4 * Math.sin(t * 9)); clawUp(-1, 1, -0.4 * Math.sin(t * 9)); } }
  if (inW(t, HANDR, DRY)) { tg = lookSpk("klik", t, t < HOME ? BOATPL() : camPos()); f = XP(RK, f, t < HOME ? "determined" : "joy", 1); }
  if (inW(t, DRY, BEACH)) { tg = lookSpk("klik", t, t > RBOW && t < 117 ? RBOWP() : camPos()); f = XP(RK, f, t < 107 ? "curious" : t < RBOW ? "joy" : t < 117 ? "awe" : "joy", 1); }
  if (t > BEACH) { tg = lookSpk("klik", t, camPos()); f = XP(RK, f, t > PLONK2 && t < 144 ? "laugh" : "excited", 1); if (inW(t, 129.6, 131.4)) { clawUp(1, 1, 0.3); clawUp(-1, 1, -0.3); } }
  finishFace(klik, RK, f, tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { let { tk, tg } = common("pip", pip, RP, TP, pipPose, t); let f = { smile: 0.7, happy: 0.2, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6); let bristle = 0;
  const pulling = t >= HANDR && t < HOME + 0.4; if (pulling) { hold2(RP); RP.P.body.rotation.x -= 0.25 + 0.1 * Math.sin(t * 4 + 1.5); }
  if (t < HANDR) { tg = lookSpk("pip", t, t < 14 ? BOATPL() : camPos()); f = XP(RP, f, t < 11 ? "fear" : t < 14 ? "shy" : t < SLIP ? "nervous" : t < 30 ? "surprise" : t < 44 ? "curious" : t < 47 ? "laugh" : t < 57 ? "shy" : t < 60 ? "hopeful" : "determined", 1); if (t < 14 || inW(t, PULLED, SLIP)) bristle = 0.5; if (inW(t, 57.0, 59.4)) armSet(RP, 1, 1.6, -0.6, 1.2); }
  if (inW(t, HANDR, DRY)) { tg = lookSpk("pip", t, t < HOME ? BOATPL() : camPos()); f = XP(RP, f, t < HOME ? "determined" : "joy", 1); }
  if (inW(t, DRY, BEACH)) { tg = lookSpk("pip", t, t > RBOW && t < 117 ? RBOWP() : camPos()); f = XP(RP, f, t < 103 ? "curious" : t < RBOW ? "joy" : t < 117 ? "awe" : "joy", 1); f.sparkle = inW(t, 113, 117) ? 1 : 0; if (inW(t, 113.4, 115.8)) armSet(RP, 1, 2.6, -0.1, 0.4); }
  if (t > BEACH) { tg = lookSpk("pip", t, t > 152.8 ? camPos() : camPos()); f = XP(RP, f, t > PLONK2 && t < 144 ? "laugh" : t > 152.8 ? "excited" : "joy", 1); f.sparkle = t > 152.8 ? 1 : 0; if (t > 153.0) armSet(RP, 1, 2.6, -0.1, 0.4); }
  finishFace(pip, RP, f, tg, t, 4); RP.curl(0, bristle); RP.secondary(t, pipPose); }
function animNana(t) { let { tk, tg } = common("nana", nana, RN, TN, nanaPose, t); let f = { smile: 0.9, happy: 0.3, ...tk, open: blinkAt(t, 5) }; talkArms(RN, "nana", t);
  const pulling = t >= HANDR && t < HOME + 0.4; if (pulling) { hold2(RN); RN.P.body.rotation.x -= 0.25 + 0.1 * Math.sin(t * 4 + 1); }
  if (t < HANDR) { tg = lookSpk("nana", t, t < 14 ? BOATPL() : t > FOUND && t < 70 ? BOATPL() : camPos()); f = XP(RN, f, t < 9 ? "nervous" : t < 19 ? "curious" : t < SLIP ? "fear" : t < 30 ? "relief" : t < 41 ? "curious" : t < 47 ? "laugh" : t < 57 ? "sad" : t < 64 ? "determined" : t < 70 ? "joy" : "nervous", 1); if (inW(t, 60.4, 62.6)) { armSet(RN, 1, 2.2, -0.3, 0.4); armSet(RN, -1, 2.2, -0.3, 0.4); } }
  if (inW(t, HANDR, DRY)) { tg = lookSpk("nana", t, t < HOME ? BOATPL() : camPos()); f = XP(RN, f, t < HOME ? "determined" : t < 97 ? "joy" : "proud", 1); }
  if (inW(t, DRY, BEACH)) { tg = lookSpk("nana", t, t > RBOW && t < 117 ? RBOWP() : camPos()); f = XP(RN, f, t < RBOW ? "joy" : t < 117 ? "awe" : "touched", 1); if (inW(t, RBOW, RBOW + 2.4)) armSet(RN, 1, 2.6, -0.1, 0.4); }
  if (t > BEACH) { tg = lookSpk("nana", t, camPos()); f = XP(RN, f, t > PLONK2 && t < 144 ? "laugh" : t > 150 ? "touched" : "joy", 1); }
  (RN.P.ears || []).forEach((e) => { const sp = TN.spd(t); const wind = 0.25 * rainK(t) * Math.sin(t * 7 + e.userData.s); e.rotation.z = -e.userData.s * 0.18 + 0.07 * Math.sin(t * 3 + e.userData.s) + 0.12 * Math.sin(t * 9) * clamp(sp / 1.5) + wind; e.rotation.x = -0.15 - 0.12 * clamp(sp / 1.5) - 0.3 * rainK(t); });
  finishFace(nana, RN, f, tg, t, 5); RN.secondary(t, nanaPose); }
function animBlu(t) { let { tk, tg } = common("blu", blu, RU, TU, bluPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 6) };
  const swim = t > DIVE + 0.4 && t < HANDR; if (swim) { clawUpR(RU, 1, 0.5 + 0.4 * Math.sin(t * 7), 0.3); clawUpR(RU, -1, 0.5 - 0.4 * Math.sin(t * 7), -0.3); }
  if (t < HANDR) { tg = lookSpk("blu", t, t < 14 || (t > FOUND && t < GRABR) ? BOATPL() : camPos()); f = XP(RU, f, t < 6 ? "fear" : t < 16.4 ? "sad" : t < SLIP ? "nervous" : t < 30 ? "laugh" : t < 50 ? "curious" : t < 53.6 ? "sad" : t < 70.6 ? "hopeful" : "determined", 1); if (t < 2.6) { clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 10)); clawUpR(RU, -1, 1, -0.4 * Math.sin(t * 10)); } if (inW(t, GRABR, GRABR + 0.8)) clawUpR(RU, 1, 1, 0.2); }
  if (inW(t, HANDR, DRY)) { tg = lookSpk("blu", t, t < HOME ? BOATPL() : t < KNOT + 3 ? POST14.position.clone() : camPos()); f = XP(RU, f, t < HOME ? "excited" : t < 94 ? "joy" : "proud", 1); if (inW(t, KNOT - 0.4, KNOT + 2.6)) { clawUpR(RU, 1, 0.3 + 0.2 * Math.sin(t * 9), 0.3); clawUpR(RU, -1, 0.3 - 0.2 * Math.sin(t * 9), -0.3); } }
  if (inW(t, DRY, BEACH)) { tg = lookSpk("blu", t, t > RBOW && t < 117 ? RBOWP() : camPos()); f = XP(RU, f, t < RBOW ? "joy" : t < 117 ? "awe" : "touched", 1); }
  if (t > BEACH) { tg = lookSpk("blu", t, camPos()); f = XP(RU, f, t > PLONK2 && t < 146 ? "laugh" : "joy", 1); if (inW(t, 144.0, 146.0)) { clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 10)); } }
  if (speaking(t) === "blu" && !swim) tg = camPos(); finishFace(blu, RU, f, tg, t, 6); RU.secondary(t, bluPose); }

/* @@PARTICLES */
let confettiAt = []; let confettiCenter = [];
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#d8e0e8", 6, 0.6, 0.02, 0.4, 0.3, 2); });
burst(154.4, headPos(pip).add(V(0, 0.4, 0)), "#ff6ab8", 40, 1.6, 0.03, 1.2, 0.5, 1);
{ const W = "#b8dcff";
  SPR14.splash(PULLED + 0.4, Mp(16.9, -1.1).setY(SEA_Y), { n: 200, speed: 3.4, up: 0.8, spread: 0.7, size: [0.06, 0.04], life: 1.3, color: W });
  SPR14.jet({ t0: PULLED + 0.5, t1: SLIP, at: () => bob.position.clone().add(V(0, 0.05, 0)), dir: () => V(-MD.x, 1.2, -MD.z), speed: 2.4, spread: 0.6, rate: 140, life: 0.8, size: [0.05, 0.035], color: W });
  SPR14.splash(CAST + 0.9, Mp(19.2, -3.2).setY(SEA_Y), { n: 40, speed: 1.6, up: 0.9, size: [0.04, 0.03], life: 0.8, color: W });
  SPR14.splash(BITE, Mp(19.2, -3.2).setY(SEA_Y), { n: 70, speed: 2.2, up: 0.9, size: [0.045, 0.03], life: 0.9, color: W });
  SPR14.splash(FISHOFF + 0.7, Mp(17.2, -1.4).setY(SEA_Y), { n: 70, speed: 2.0, up: 0.9, size: [0.045, 0.03], life: 0.9, color: W });
  SPR14.splash(46.8, Mp(17.6, -1.8).setY(SEA_Y), { n: 40, speed: 1.6, up: 0.9, size: [0.04, 0.03], life: 0.8, color: W }); SPR14.splash(47.8, Mp(18.4, -2.2).setY(SEA_Y), { n: 50, speed: 1.8, up: 0.9, size: [0.04, 0.03], life: 0.8, color: W });
  SPR14.splash(DIVE + 0.5, Mp(16.8, -1.2).setY(SEA_Y), { n: 150, speed: 2.8, up: 0.85, size: [0.05, 0.035], life: 1.1, color: W });
  SPR14.jet({ t0: DIVE + 0.7, t1: HANDR - 0.3, at: () => blu.position.clone().add(V(0, 0.05, 0)), dir: () => V(0, 1, 0), speed: 1.0, spread: 0.8, rate: 50, life: 0.6, size: [0.04, 0.03], color: W });
  SPR14.jet({ t0: HANDR, t1: HOME, at: () => SB.localToWorld(V(1.9, 0.0, 0)), dir: () => SB.localToWorld(V(1, 0.8, 0)).sub(SB.position).normalize(), speed: 1.4, spread: 0.6, rate: 60, life: 0.7, size: [0.05, 0.035], color: W });
  for (const [tt, w] of [[131.1, "klik"], [134.3, "nana"], [135.5, "pip"]]) SPR14.splash(tt, poseOf(w)(tt + 0.05) && V(poseOf(w)(tt).x, surf9(V(poseOf(w)(tt).x, 0, poseOf(w)(tt).z)) + 0.02, poseOf(w)(tt).z), { n: 90, speed: 2.4, up: 0.9, size: [0.045, 0.03], life: 0.9, color: W });
  SPR14.splash(PLONK2 - 0.15, Mp(3.15, -1.1).setY(surf9(Mp(3.15, -1.1)) + 0.02), { n: 280, speed: 3.6, up: 0.9, spread: 0.8, size: [0.055, 0.035], life: 1.3, color: W });
  SPR14.jet({ t0: PLONK2 + 0.6, t1: 150, at: () => headPos(bob).add(V(0.06 * Math.sin(T_NOW * 3), 0.1, 0.05)), dir: () => V(0, -1, 0), speed: 0.4, spread: 0.4, rate: 14, life: 0.7, size: [0.035, 0.03], color: W }); }

/* @@SHOTS */
const CW = (p, l, fov) => C(p, l, fov);
const MVw = (A, B, LA, LB, fov, e) => (u, t, d) => { const k = (CINE.ease[e || "io"])(Math.min(1, u / d)); return C(lerpV(A, B, k), lerpV(LA, LB, k), fov); };
const atC = (c, dir, d = 1.5, side = 0, dy = 0.04, fov = 30) => () => { const hp = headPos(c); const D = (typeof dir === "function" ? dir() : dir).clone().setY(0).normalize(); const S = V(-D.z, 0, D.x); const p = hp.clone().addScaledVector(D, d).addScaledVector(S, side); p.y += dy; return CW(p, hp, fov); };
const TOB = (c) => () => BOATPL().sub(c.position).setY(0).normalize().add(Mp(0, -1).sub(Mp(0, 0)).normalize()).normalize();
const SHOTS = [
  [0, () => CW(My(12.2, -3.6, 1.6), My(16.6, -1.2, 0.6), 50)],
  [1.6, atC(blu, DIAG, 1.4, 0.2, 0.05, 32)],
  [LOGO0, () => CW(My(10.5, -3.5, 2.4), My(17.5, -2.5, 1.2), 50)],
  [LOGO0 + 3.0, atC(nana, DIAG, 1.5, 0.1, 0.05, 32)],
  [8.6, atC(klik, DIAG, 1.3, 0.1, 0.08, 30)],
  [11.4, atC(pip, DIAG, 1.3, 0.1, 0.05, 30)],
  [13.8, atC(lili, DIAG, 1.4, 0.1, 0.05, 30)],
  [16.2, () => CW(My(13.4, -3.4, 1.2), My(17.2, -1.6, 0.6), 46)],
  [19.4, atC(nana, DIAG, 1.5, -0.1, 0.05, 32)],
  [21.2, () => CW(My(14.6, -3.6, 1.2), My(18.2, -2.6, 0.5), 50)],
  [PULLED, (u, t) => { const p = bob.position.clone(); return CW(p.clone().add(Mp(-2.2, -1.6).sub(Mp(0, 0))).setY(SEA_Y + 1.1), p.clone().add(V(0, 0.4, 0)), 44); }],
  [SLIP + 0.2, (u, t) => { const p = bob.position.clone(); return CW(p.clone().add(Mp(1.3, -1.1).sub(Mp(0, 0))).setY(SEA_Y + 0.75), p.clone().add(V(0, 0.45, 0)), 36); }],
  [29.8, atC(blu, DIAG, 1.4, 0.15, 0.05, 32)],
  [33.8, atC(klik, DIAG, 1.3, 0.15, 0.08, 30)],
  [36.6, atC(klik, TOB(klik), 2.2, 0.9, 0.15, 44)],
  [38.2, atC(lili, DIAG, 1.4, 0.1, 0.05, 30)],
  [39.6, atC(klik, TOB(klik), 2.0, -0.9, 0.2, 46)],
  [42.0, atC(klik, TOB(klik), 1.8, 0.7, 0.15, 42)],
  [43.8, atC(pip, DIAG, 1.3, 0.15, 0.05, 30)],
  [45.6, () => CW(My(15.6, -3.4, 0.8), My(17.6, -1.8, 0.4), 46)],
  [48.6, atC(klik, DIAG, 1.3, 0.1, 0.08, 30)],
  [49.8, atC(blu, DIAG, 1.4, 0.15, 0.05, 32)],
  [53.4, atC(lili, DIAG, 1.4, 0.1, 0.05, 30)],
  [55.4, () => CW(My(12.0, -2.4, 2.4), LHC.clone().setY(GAL_Y + 0.5), 50)],
  [56.8, atC(pip, DIAG, 1.3, 0.15, 0.05, 30)],
  [60.2, atC(nana, DIAG, 1.5, -0.1, 0.05, 32)],
  [62.4, () => CW(My(13.4, -2.4, 1.2), My(15.0, 0.0, 0.6), 46)],
  [63.8, atC(bob, TOB(bob), 1.4, 0.1, 0.08, 32)],
  [65.8, (u, t) => CW(My(14.0, -2.0, 1.8), BOATPL(), 26)],
  [67.2, atC(lili, TOB(lili), 1.4, 0.3, 0.05, 32)],
  [70.4, atC(blu, TOB(blu), 1.4, 0.2, 0.05, 32)],
  [71.25, (u, t) => { const p = blu.position.clone(); return CW(p.clone().add(Mp(-1.8, -1.4).sub(Mp(0, 0))).setY(SEA_Y + 0.9), p.clone().add(V(0, 0.2, 0)), 40); }],
  [73.8, atC(nana, TOB(nana), 1.5, 0.3, 0.05, 32)],
  [75.6, (u, t) => { const p = blu.position.clone(); return CW(p.clone().add(Mp(-2.0, 0.6).sub(Mp(0, 0))).setY(SEA_Y + 0.8), p.clone().add(V(0, 0.25, 0)), 40); }],
  [79.6, () => CW(My(17.4, -2.6, 1.2), My(15.0, -0.1, 0.6), 44)],
  [81.6, atC(pip, TOB(pip), 1.1, -0.4, 0.08, 32)],
  [83.0, atC(lili, TOB(lili), 1.4, 0.3, 0.05, 32)],
  [84.8, (u, t) => CW(My(13.0, -3.6, 1.8), SB.position.clone().lerp(My(15.5, 0, 0.6), 0.4), 48)],
  [86.4, atC(bob, TOB(bob), 1.5, 0.3, 0.05, 32)],
  [88.6, (u, t) => CW(My(18.4, 0.6, 1.4), SB.position.clone().add(V(0, 0.6, 0)), 44)],
  [90.2, atC(blu, () => Mp(1, 0.25).sub(Mp(0, 0)), 1.5, 0, 0.05, 32)],
  [93.8, atC(nana, DIAG, 1.5, -0.1, 0.05, 32)],
  [96.0, atC(blu, () => Mp(-1, -0.35).sub(Mp(0, 0)), 1.7, 0, 0.2, 40)],
  [99.8, () => CW(My(12.0, -2.8, 1.4), My(15.0, 0.2, 1.0), 46)],
  [103.4, atC(lili, DIAG, 1.4, 0.1, 0.05, 30)],
  [106.8, atC(klik, DIAG, 1.3, 0.1, 0.08, 30)],
  [110.4, atC(nana, DIAG, 1.5, -0.1, 0.05, 32)],
  [112.4, () => CW(My(14.5, 1.4, 1.0), RBWC.clone().add(V(0, 12, 0)), 56)],
  [114.6, atC(pip, DIAG, 1.3, 0.15, 0.05, 30)],
  [116.8, atC(blu, DIAG, 1.25, -0.6, 0.05, 32)],
  [120.8, atC(bob, DIAG, 1.5, 0.1, 0.05, 30)],
  [124.8, () => CW(My(16.6, -1.4, 1.0), My(9.0, 0.0, 2.0), 52)],
  [128.6, () => CW(My(3.0, -3.6, 1.0), My(2.8, 0.2, 0.5), 50)],
  [130.8, () => CW(My(2.6, -1.4, 0.6), My(2.25, 0.4, 0.35), 40)],
  [133.8, () => CW(My(2.6, -1.8, 0.7), My(2.1, -0.2, 0.35), 44)],
  [137.2, () => CW(My(3.4, -3.2, 0.8), My(3.3, -1.0, 0.6), 46)],
  [140.2, atC(pip, DIAG, 1.3, 0.1, 0.05, 30)],
  [142.0, () => CW(My(3.3, -2.5, 0.75), headPos(bob).add(V(0, -0.05, 0)), 32)],
  [143.8, atC(blu, DIAG, 1.4, 0.15, 0.05, 32)],
  [146.8, atC(lili, DIAG, 1.4, 0.1, 0.05, 30)],
  [150.2, () => CW(My(3.0, -4.6, 1.4), My(2.8, 0.2, 1.8), 50)],
  [152.8, atC(pip, DIAG, 1.3, 0.1, 0.05, 30)],
  [ENDC, (u) => CW(My(3.0, -5.0, 1.2 + u * 0.03), My(3.0, 0.2, 2.4), 52)],
];
SHOTS.forEach((s, i) => { const f = s[1], d = (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : DUR) - s[0]; s[1] = (u, t) => f(u, t, d); });

/* @@OVERLAY */
SPEAK_COL.pip = "#e0a870"; SPEAK_COL.nana = "#ff9ab8"; SPEAK_COL.blu = "#5aa8ff";
function overlay(t) { const g = g2, s = W / 1920;
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(3.6, "BOOM!", BOATPL().add(V(0, 1.6, 0)), "#e8f0ff", -0.08, 110);
  pop(PULLED + 0.4, "SPLASH!", headPos(bob).add(V(0, 0.5, 0)), "#7ad0ff", 0.08, 100);
  pop(PLONK1, "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", -0.08, 80);
  pop(BITE, "TUG!", COOKIE.position.clone().add(V(0, 0.4, 0)), "#ffb03a", 0.1, 90);
  pop(STEAL + 0.2, "GULP!", COOKIE.position.clone().add(V(0, 0.4, 0)), "#ff8a3a", -0.1, 90);
  pop(HANDR + 0.8, "PULL!", headPos(bob).add(V(0, 0.5, 0)), "#ffd23a", 0.06, 100);
  pop(PLONK2 - 0.15, "SPLOOSH!", headPos(bob).add(V(0, 0.5, 0)), "#7ad0ff", 0.08, 100);
  pop(PLONK2 + 0.3, "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", -0.08, 80);
  for (const b of BOLTS14) { const a = t - b.t0; if (a > 0 && a < 0.4) { g.save(); g.globalAlpha = 0.28 * (a < 0.08 || (a > 0.16 && a < 0.24) ? 1 : 0.3) * (1 - a / 0.4); g.fillStyle = "#eef4ff"; g.fillRect(0, 0, W, H); g.restore(); } }
  if (t > LOGO0 && t < LOGO0 + 3.0) { g.save(); g.globalAlpha = seg(t, LOGO0 + 1.0, LOGO0 + 1.3) * (1 - seg(t, LOGO0 + 2.5, LOGO0 + 2.9)); text(g, "Episode 14:  The Big Storm", W / 2, H * 0.68, 60 * s, "#ffd890", { sc: back(seg(t, LOGO0 + 1.0, LOGO0 + 1.3)) }); g.restore(); }
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "Next time: Pip's Birthday Surprise!", W / 2, H * 0.64, 70 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "Friends hold on to each other!", W / 2, H * 0.75, 48 * s, "#ffd890"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp14.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

/* @@RENDER */
let T_NOW = 0;
const CAMO = params.get("cam") ? params.get("cam").split(",").map(Number) : null;
const shotX = (t) => CAMO ? { pos: V(CAMO[0], CAMO[1], CAMO[2]), look: V(CAMO[3], CAMO[4], CAMO[5]), fov: CAMO[6] || 50 } : shot(t);
function renderAt(t) { T_NOW = t;
  const sh = shotX(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  setProps(t); animBob(t); animLili(t); animKlik(t); animPip(t); animNana(t); animBlu(t); setProps(t); WV.update(t); setParticles(t);
  WV.clouds.forEach((c, i) => { c.position.x = c.userData.x0 + Math.sin(t * 0.02 + i) * 6 + t * 0.08; });
  const s2 = shotX(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); LOOKC = s2.look.clone();
  NK.update(t, { dusk: 0, night: 0 }, camera, sh.look); NK.setWindows(0); WX.update(t, { rain: rainK(t), wet: rainK(t), sky: skyK(t), clouds: skyK(t), puddles: 1 - 0.4 * ss(seg(t, 118, 150)), rainbow: 0 }, camera, sh.look); STK.update(t, camera.position.clone().add(V(0, -3, 0)), 0.8 * rainK(t), WIND3(t), camera, H); RBW14.set(ss(seg(t, RBOW - 2.5, RBOW + 1))); FF.update(t, 0, groundH); FF2.update(t, 0, groundH); WD.update(t, windK(t), camera); TUFT8.visible = true;
  SPR14.update(t, camera, H); { const close = s2.pos.distanceTo(s2.look) < 3.2 && s2.pos.y - SEA_Y < 1.8; SHORE14.forEach((o) => (o.visible = !close)); if (s2.pos.distanceTo(s2.look) < 3.2) WIRES14.forEach((w) => { if (!w.o.visible) return; w.o.updateMatrixWorld(true); const c = w.o.geometry.boundingSphere.center.clone().applyMatrix4(w.o.matrixWorld); const r = w.o.geometry.boundingSphere.radius * w.o.matrixWorld.getMaxScaleOnAxis(); if (s2.pos.distanceTo(c) < r + 1.5) w.o.visible = false; }); }
  const far = sh.pos.distanceTo(sh.look) > 25; WV.focus(far ? sh.look.clone() : sh.look); WV.sun.shadow.camera.left = WV.sun.shadow.camera.bottom = far ? -40 : -9; WV.sun.shadow.camera.right = WV.sun.shadow.camera.top = far ? 40 : 9; WV.sun.shadow.camera.updateProjectionMatrix();
  const ap = s2.fov <= 30 ? 0.03 : s2.fov <= 36 ? 0.022 : s2.fov <= 44 ? 0.012 : 0.005;
  const LT = t > LOGO0 && t < LOGO0 + 3.0;
  CINE.render(scene, camera, { focus: CINE.focusOn(camera, s2.look), aperture: LT || far ? 0 : ap, maxBlur: 0.012 });
  if (LOGO && (LT || t > ENDC)) { const lt = LT ? t - LOGO0 : t - ENDC; const a = LT ? 1 - ss(seg(t, LOGO0 + 2.4, LOGO0 + 3.0)) : 1; LOGO.update(lt, a, t > ENDC ? seg(t, ENDC, ENDC + 0.5) : 0.25 * Math.min(seg(t, LOGO0, LOGO0 + 0.4), 1 - seg(t, LOGO0 + 2.4, LOGO0 + 3.0))); LOGO.camera.aspect = W / H; LOGO.camera.updateProjectionMatrix();
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(LOGO.scene, LOGO.camera); renderer.autoClear = true; }
  g2.filter = "saturate(1.15) contrast(1.05)"; g2.drawImage(renderer.domElement, 0, 0); g2.filter = "none";
  const vg = g2.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, H * 1.05); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(10,8,40,0.32)"); g2.fillStyle = vg; g2.fillRect(0, 0, W, H);
  overlay(t);
}
window.renderAt = renderAt; window.DUR = DUR; window.__D = { groundH, WV, Hp, scene, bob, lili, klik, pip, nana, blu, camera, SB, Mp, toM, LHC, LHG, LP, Lp, WX, STK, ROPE14, FISH, ROD, COOKIE, surf9, SHORE14, WIRES14, FLINE, BEAMS, LHGLOW, MSPOT, MBEAM, SPR14, klikPose, V };
const projX = (p) => { p.project(camera); return p.z < 1 && Math.abs(p.x) < 1.15 ? p.x : null; };
window.panAt = (w, t) => { renderAt(t); return projX(headPos(who2c[w])); };
window.panPt = (a, b, h, t) => { renderAt(t); return projX(My(a, b, h)); };
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
