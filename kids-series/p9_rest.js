/* @@MOTION */
function surfaceY(p) { return surf9(p); }
const M_ = (a, b) => Mp(a, b);
const IN = (b) => Mp(-9, b);                      // facing inland (towards the market's front / camera)
const SEA = Mp(16.5, -1.2);                       // facing the boat at the pier end
const S_L = M_(-0.7, -3.3), S_P = M_(-0.7, -1.1), S_K = M_(-0.7, 1.1), S_B = M_(-0.7, 3.3);
const N_T = M_(-1.75, -1.05), U_T = M_(-1.65, 1.15), CP = M_(-2.37, -1.05);
const PC = { a: -3.6, b: 0.75 }, SR = 1.15;
const seat = (deg) => { const r = (deg * PI) / 180; return M_(PC.a + SR * Math.cos(r), PC.b + SR * Math.sin(r)); };
const PCV = M_(PC.a, PC.b);
const SEAT = { lili: seat(-75), pip: seat(-45), nana: seat(-15), bob: seat(15), klik: seat(45), blu: seat(75) };
const BOATT = 44.0, DOCK = 55.0, HOP = 56.4, RIDE = 149.95, SIT0 = 126.4;
const bobKeys = keyTrack([[0, S_B, IN(3.3)], [38.6, S_B, IN(3.3)], [39.2, S_B, SEA], [41.0, S_B, SEA], [41.8, M_(-0.4, 2.2), null], [42.4, M_(1.0, 2.2), null], [45.2, M_(6.6, 0.35), SEA], [64.0, M_(6.6, 0.35), SEA], [64.6, M_(6.6, 0.35), M_(7.6, 0)],
  [72.4, M_(6.6, 0.35), M_(7.6, 0)], [74.8, M_(1.0, 2.2), null], [75.4, M_(-0.4, 2.2), null], [76.2, M_(-1.6, 2.3), null], [77.2, M_(-2.5, 0.6), N_T], [106.4, M_(-2.5, 0.6), N_T], [106.8, M_(-2.5, 0.6), CP],
  [107.4, M_(-3.35, -0.15), M_(-3.4, -0.6)], [107.9, M_(-3.35, -0.15), M_(-3.4, -0.6)], [108.4, M_(-2.4, -0.35), CP], [111.2, M_(-2.4, -0.35), CP], [111.6, M_(-2.4, -0.35), N_T], [121.6, M_(-2.4, -0.35), N_T],
  [125.2, SEAT.bob, PCV], [RIDE, SEAT.bob, PCV], [163, SEAT.bob, PCV]]);
const liliKeys = keyTrack([[0, S_L, IN(-3.3)], [38.6, S_L, IN(-3.3)], [39.2, S_L, SEA], [41.0, S_L, SEA], [41.6, M_(-0.4, -2.2), null], [42.2, M_(1.0, -2.2), null], [45.0, M_(6.4, -0.35), SEA], [64.0, M_(6.4, -0.35), SEA], [64.6, M_(6.4, -0.35), M_(7.6, 0)],
  [72.4, M_(6.4, -0.35), M_(7.6, 0)], [74.6, M_(1.0, -2.2), null], [75.2, M_(-0.4, -2.2), null], [76.0, M_(-1.45, -2.15), N_T], [114.8, M_(-1.45, -2.15), N_T], [116.0, S_L, IN(-3.3)], [117.4, S_L, M_(-1.7, -3.25)], [121.6, S_L, M_(-1.7, -3.25)],
  [122.4, M_(-1.6, -2.6), null], [125.0, SEAT.lili, PCV], [RIDE, SEAT.lili, PCV], [163, SEAT.lili, PCV]]);
const klikKeys = keyTrack([[0, S_K, IN(1.1)], [25.4, S_K, IN(1.1)], [38.4, S_K, IN(1.1)], [38.8, S_K, SEA], [40.8, S_K, SEA], [41.6, M_(-0.3, 0.0), null], [42.2, M_(1.0, 0.0), null], [44.6, M_(5.8, 0.4), SEA], [64.0, M_(5.8, 0.4), SEA],
  [64.4, M_(5.8, 0.4), M_(7.7, 0.35)], [65.0, M_(5.8, 0.4), M_(7.7, 0.35)], [65.8, M_(7.0, 0.45), M_(7.7, 0.35)], [72.2, M_(7.0, 0.45), M_(7.7, 0.35)], [74.2, M_(1.0, 0.0), null], [74.8, M_(-0.2, 0.6), null], [75.4, S_K, U_T], [121.6, S_K, U_T],
  [122.2, M_(-1.2, 1.3), null], [124.8, SEAT.klik, PCV], [RIDE, SEAT.klik, PCV], [163, SEAT.klik, PCV]]);
const pipKeys = keyTrack([[0, S_P, IN(-1.1)], [38.4, S_P, IN(-1.1)], [38.9, S_P, SEA], [41.2, S_P, SEA], [42.0, M_(-0.5, 0.0), null], [42.8, M_(1.0, 0.0), null], [45.6, M_(5.4, -0.35), SEA], [64.0, M_(5.4, -0.35), SEA], [64.6, M_(5.4, -0.35), M_(7.6, 0)],
  [72.2, M_(5.4, -0.35), M_(7.6, 0)], [74.6, M_(1.0, 0.0), null], [75.2, M_(-0.3, -0.2), null], [76.0, S_P, N_T], [121.8, S_P, N_T], [122.4, M_(-1.0, -0.4), null], [125.4, SEAT.pip, PCV], [RIDE, SEAT.pip, PCV], [163, SEAT.pip, PCV]]);
const nanaKeys = keyTrack([[0, M_(15.6, -0.35), null], [HOP + 0.6, M_(15.6, -0.35), M_(6, 0)], [64.6, M_(7.6, -0.3), M_(6, 0)], [72.4, M_(7.6, -0.3), M_(6, 0)], [75.6, M_(1.0, 0.0), null], [76.4, M_(-0.9, 0.0), null], [77.2, N_T, S_P],
  [103.9, N_T, S_P], [104.3, N_T, CP], [111.3, N_T, CP], [111.7, N_T, M_(-2.4, -0.35)], [115.0, N_T, M_(-2.4, -0.35)], [115.4, N_T, S_P], [121.8, N_T, S_P], [125.6, SEAT.nana, PCV], [RIDE, SEAT.nana, PCV], [163, SEAT.nana, PCV]]);
const bluKeys = keyTrack([[0, M_(15.6, 0.35), null], [HOP + 0.6, M_(15.6, 0.35), M_(6, 0)], [64.6, M_(7.7, 0.35), M_(6, 0)], [65.6, M_(7.7, 0.35), M_(7.0, 0.45)], [72.4, M_(7.7, 0.35), M_(7.0, 0.45)], [75.0, M_(1.0, 0.0), null], [75.8, M_(-0.8, 0.5), null],
  [76.6, U_T, S_K], [115.0, U_T, S_K], [115.8, M_(-3.0, 0.9), null], [117.0, M_(-3.2, -2.3), null], [117.8, M_(-1.7, -3.25), S_L], [121.8, M_(-1.7, -3.25), S_L], [122.6, M_(-2.8, -2.4), null], [125.8, SEAT.blu, PCV], [RIDE, SEAT.blu, PCV], [163, SEAT.blu, PCV]]);
/* the sailboat: sails in from the sea, docks on the left of the pier end; after RIDE Blu takes Lili for a sunset ride */
const SBPATH = new THREE.CatmullRomCurve3([Mp(42, -13), Mp(30, -4), Mp(21, -1.8), Mp(16.6, -1.75)]);
const RIDEPATH = new THREE.CatmullRomCurve3([Mp(19, -3.2), Mp(24, -6.5), Mp(30, -11.5)]);
function boatAt(t) { let p, d;
  if (t < RIDE) { const u = ss(seg(t, BOATT, DOCK)); const uu = Math.min(0.999, u); p = SBPATH.getPoint(uu); d = SBPATH.getTangent(Math.max(0.001, uu)); if (u >= 0.999) d = MD.clone().negate(); }
  else { const u = seg(t, RIDE, 163) * 0.6; p = RIDEPATH.getPoint(u); d = RIDEPATH.getTangent(u); }
  return { p: p.setY(SEA_Y + 0.05 + 0.05 * Math.sin(t * 1.3)), ry: Math.atan2(-d.z, d.x), roll: 0.03 * Math.sin(t * 1.1) + (t > RIDE ? 0.06 : 0) }; }
function setBoat(t) { const b = boatAt(t); SB.position.copy(b.p); SB.rotation.set(0, b.ry, 0); SB.rotateX(b.roll); SB.updateMatrixWorld(true); }
const onBoat = (who, t) => (who === "nana" || who === "blu") ? t < HOP + 0.6 : (who === "lili" && t > RIDE);
const DECKP = { nana: [1.45, -0.25], blu: [1.3, 0.38], liliR: [1.2, 0.05], bluR: [-0.35, 0.3] };
function deckPos(who, t) { setBoat(t); const k = t > RIDE ? (who === "lili" ? DECKP.liliR : DECKP.bluR) : DECKP[who]; return SBDECK(k[0], k[1]); }
const withBoat = (who, keys) => (t) => { const r = keys(t);
  if (who === "blu" && t > RIDE) { const d = deckPos("blu", t); return { p: d, y: d.y, face: null }; }
  if (onBoat(who, t)) { if (t > HOP && t < HOP + 0.6 && who !== "lili") { const d = deckPos(who, HOP); const u = seg(t, HOP, HOP + 0.6); const q = lerpV(d, r.p.clone().setY(surf9(r.p)), ss(u)); return { p: q, y: q.y + Math.sin(u * PI) * 0.35, face: null }; }
    const d = deckPos(who, t); return { p: d, y: d.y, face: null }; }
  return r; };
const bobPos = bobKeys, liliPos = withBoat("lili", liliKeys), klikPos = klikKeys, pipPos = pipKeys, nanaPos = withBoat("nana", nanaKeys), bluPos = withBoat("blu", bluKeys);
const HZ = 20, NS = DUR * HZ + 2;
@@BUILDTABLES
/* tables from the land tracks only (no jumps when they board / leave the boat); boat headings are set in anim */
const clampT = (f, a, b) => (t) => f(Math.min(b, Math.max(a, t)));
const TB = buildTables(bobPos, 0.42), TL = buildTables(clampT(liliKeys, 0, RIDE - 0.1), 0.55), TK = buildTables(klikPos, 0.32), TP = buildTables(pipPos, 0.26), TN = buildTables(clampT(nanaKeys, HOP + 0.6, 163), 0.42), TU = buildTables(clampT(bluKeys, HOP + 0.6, RIDE - 0.1), 0.32);
const HOOR = 149.1;
const JUMPS = { bob: [[HOOR, 0.45, 0.2]], lili: [[HOOR + 0.05, 0.45, 0.22], [84.6, 0.4, 0.12]], klik: [[HOOR, 0.45, 0.25], [41.0, 0.35, 0.15], [66.2, 0.4, 0.18], [67.4, 0.4, 0.18], [101.0, 0.35, 0.1]], pip: [[HOOR - 0.05, 0.45, 0.28], [38.5, 0.4, 0.2], [96.0, 0.4, 0.15]],
  nana: [[HOOR + 0.1, 0.45, 0.2]], blu: [[HOOR, 0.45, 0.25], [66.2, 0.4, 0.18], [67.4, 0.4, 0.18], [120.4, 0.35, 0.12]] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const posFn = { bob: bobPos, lili: liliPos, klik: klikPos, pip: pipPos, nana: nanaPos, blu: bluPos }, tabs = { bob: TB, lili: TL, klik: TK, pip: TP, nana: TN, blu: TU };
const sitK = (t) => ss(seg(t, SIT0, SIT0 + 0.7)) * (1 - ss(seg(t, HOOR - 0.3, HOOR)));
const poseOf = (who) => (t) => { const r = posFn[who](t); const y = r.y !== undefined ? r.y : surfaceY(r.p); let ry = tabs[who].ry(t);
  if (onBoat(who, t) || (who === "blu" && t > RIDE)) { setBoat(t); ry = SB.rotation.y + PI / 2 + (t > RIDE && who === "lili" ? -0.5 : t > RIDE ? 0.6 : 0); }
  if (who === "lili" && t > RIDE) ry = SB.rotation.y + PI / 2 - 0.4;
  return { x: r.p.x, y: y + jumpY(who, t), z: r.p.z, ry }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik"), pipPose = poseOf("pip"), nanaPose = poseOf("nana"), bluPose = poseOf("blu");

/* @@PROPS */
who2c.pip = pip; who2c.nana = nana; who2c.blu = blu;
const hand = (rig, side) => { const a = (side > 0 ? rig.P.armL || rig.P.clawL : rig.P.armR || rig.P.clawR); const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const hands = (rig) => hand(rig, 1).add(hand(rig, -1)).multiplyScalar(0.5);
const arc = (a, b, k, h) => { const p = lerpV(a, b, k); p.y += Math.sin(k * PI) * h; return p; };
const windK = (t) => 0.25 + 0.05 * Math.sin(t * 0.3);
const duskK = (t) => ss(seg(t, 136.0, 152.0));
const TIEP = () => { WM.updateMatrixWorld(true); return WM.localToWorld(V(0.27, 0.45, -0.27)); };
/* the cart trails behind Nana until the wheel pops; then it stays parked at CP */
const WPOP = 103.6, WFIX = 110.8, WPICK = 107.6;
function cartAt(t) { const tt = Math.min(t, WPOP); const P_ = nanaPose(tt); const ry = P_.ry; const back = V(-Math.sin(ry), 0, -Math.cos(ry)); const p = V(P_.x, 0, P_.z).addScaledVector(back, 0.62);
  const y = onBoat("nana", tt) ? deckPos("nana", tt).y : surf9(p); return { p: p.setY(y), ry: ry + PI }; }
function setProps(t) {
  bob.updateMatrixWorld(true); lili.updateMatrixWorld(true); klik.updateMatrixWorld(true); pip.updateMatrixWorld(true); nana.updateMatrixWorld(true); blu.updateMatrixWorld(true);
  ROWS.forEach((g) => { g.userData.m.scale.set(1, 1, 1); g.position.y = groundH(g.position.x, g.position.z) - 0.005; });
  SPROUTS.forEach((s) => { s.visible = true; s.userData.small.visible = false; s.userData.big.visible = true; s.scale.setScalar(1); });
  { SUN.visible = true; SUN.userData.st.scale.y = 1.25; SUN.userData.st.position.y = 0.625; SUN.userData.head.position.y = 1.25; SUN.userData.head.scale.setScalar(1); SUN.userData.head.rotation.set(-0.25, 0, 0); SUN.userData.petals.forEach((pv) => pv.scale.setScalar(1)); SUN.userData.bud.visible = false; SUN.userData.face.visible = true; SUN.userData.face.scale.setScalar(1); }
  POSTS.forEach((g) => { g.visible = true; g.scale.set(1, 1, 1); g.rotation.z = 0; });
  LANT.forEach((L, i) => { L.G.visible = true; L.G.scale.setScalar(1); L.G.position.copy(i < 5 ? hookPos(i) : logHook()); NK.setLantern(L, 0.0, t); });
  TSEG.forEach((g) => { g.visible = true; g.scale.set(1, 1, 1); }); WTOP.visible = LARM.visible = true; WTOP.scale.setScalar(1); LARM.scale.setScalar(1); HEAD.rotation.y = 2.75; ROTOR.rotation.z = -t * 1.6;
  SAILS.forEach((s, i) => { s.g.visible = true; s.arm.position.set(0, 0, 0); s.arm.rotation.set(0, 0, 0); s.arm.scale.setScalar(1); });
  { ROPE.visible = LIFT.visible = true; const p = PULW(); LIFT.position.set(p.x, groundH(p.x, p.z) + 0.01, p.z); stretch(ROPE, p, LIFT.position.clone().add(V(0, 0.85, 0))); BLEAF.visible = false; KITE.visible = KTAIL.visible = KSTR.visible = false; KBOWS.forEach((b) => (b.b.visible = false)); }
  { MPLUG.visible = false; HOLE.visible = false; DIRTPILE.visible = true; [FRAME, DOORPIV, WIN8, LAMP8, SIGN8, MAT8, CHIM8, BED8, ...POTS8, ...LETT].forEach((o) => { o.visible = true; o.scale.setScalar(1); }); DOORPIV.rotation.y = 0; BOX8.visible = TANGLE.visible = PEBBLE.visible = false; }
  setBoat(t);
  /* wind-up toys spin in the breeze */
  TOYS.forEach((w, i) => { w.userData.hub.rotation.z = -t * (3 + i); });
  /* Pip's basket 0 goes to Nana; loaf from Nana to Pip; shells swap; roll to Bob; toy 1 to Blu */
  BASK.forEach((b, i) => { b.position.copy(onStall("pip", -0.35 + i * 0.3 - (i === 2 ? 0.1 : 0), -0.05 + 0.12 * (i % 2))); b.rotation.y = MROT; });
  if (t > 95.0) { const p0 = onStall("pip", -0.35, -0.05); const ph = hands(RN).add(V(0, -0.1, 0)); BASK[0].position.copy(t < 95.6 ? lerpV(hands(RP).add(V(0, -0.08, 0)), ph, ss(seg(t, 95.0, 95.6))) : ph); if (t < 95.0 + 0.01) BASK[0].position.copy(p0); }
  if (t > 94.8 && t < 95.0) BASK[0].position.copy(hands(RP).add(V(0, -0.08, 0)));
  if (t > SIT0 + 1.0) { BASK[0].position.copy(PCV.clone().setY(surf9(PCV) + 0.02).add(V(0.15, 0, 0.1))); BASK[1].position.copy(PCV.clone().setY(surf9(PCV) + 0.02).add(V(-0.2, 0, -0.1))); }
  { let p; if (t < 92.6) p = V(0, -50, 0); else if (t < 94.2) p = hands(RN).add(V(0, 0.02, 0.0)); else if (t < 94.6) p = lerpV(hands(RN), hands(RP), ss(seg(t, 94.2, 94.6))); else if (t < SIT0 + 1.0) p = hands(RP).add(V(0, 0.02, 0)); else p = PCV.clone().setY(surf9(PCV) + 0.07);
    LOAF.position.copy(p); LOAF.rotation.set(0, MROT + 0.4, 0); }
  { const kp = onStall("klik", 0.45, 0.1, 0.55); let rp, bp; const kh = hand(RK, 1).add(V(0, 0.02, 0)), uh = hand(RU, 1).add(V(0, 0.02, 0));
    if (t < 98.4) rp = kp; else if (t < 98.8) rp = lerpV(kp, kh, ss(seg(t, 98.4, 98.8))); else if (t < 100.6) rp = kh; else if (t < 101.0) rp = lerpV(kh, uh, ss(seg(t, 100.6, 101.0))); else rp = uh;
    if (t < 76.6) bp = uh; else if (t < 100.6) bp = uh; else if (t < 101.0) bp = lerpV(uh, kh, ss(seg(t, 100.6, 101.0))); else bp = kh;
    if (t > 121.6) { rp = V(0, -50, 0); bp = V(0, -50, 0); }
    RSHELL.position.copy(rp); BSHELL.position.copy(bp); RSHELL.rotation.set(0.3, t * 0.2, 0); BSHELL.rotation.set(0.3, -t * 0.2, 0); BSHELL.visible = t > HOP + 0.5; }
  { let p; if (t < 112.4) p = V(0, -50, 0); else if (t < 112.9) p = lerpV(hand(RN, 1), hand(RB, 1), ss(seg(t, 112.4, 112.9))); else if (t < 115.6) p = hand(RB, 1).add(V(0, 0.03, 0)); else p = V(0, -50, 0); ROLL.position.copy(p); ROLL.scale.setScalar(t > 114.4 ? Math.max(0.01, 1 - seg(t, 114.6, 115.6) * 0.7) : 1); }
  { const w = TOYS[1]; const p0 = onStall("lili", 0, 0.05); if (t > 120.6) { const uh = hand(RU, 1); w.position.copy(t < 121.0 ? lerpV(p0, uh, ss(seg(t, 120.6, 121.0))) : uh.add(V(0, -0.15, 0))); w.rotation.set(0, blu.rotation.y, 0); if (t > RIDE) { w.position.copy(SBDECK(-0.2, 0.55)); } } else { w.position.copy(p0); w.rotation.y = MROT + PI; } }
  /* cart + wheel */
  { const c = cartAt(t); CART.position.copy(c.p); CART.rotation.set(0, c.ry, 0); CART.visible = true; const tilt = t > WPOP && t < WFIX ? ss(seg(t, WPOP, WPOP + 0.3)) * 0.22 : 0; CARTB.rotation.z = tilt; CART.updateMatrixWorld(true);
    const P_ = nanaPose(Math.min(t, WPOP)); const spin = -(TN.ph(Math.min(t, WPOP)) * 0.42) / 0.13;
    CWHEEL[0].position.set(-0.33, 0.15, 0.02); CWHEEL[0].rotation.set(spin, 0, 0); CWHEEL[0].parent !== CART && CART.add(CWHEEL[0]);
    const w = CWHEEL[1]; const att = CART.localToWorld(V(0.33, 0.15, 0.02)); const end = M_(-3.4, -0.6).setY(0); end.y = surf9(end) + 0.13;
    if (t < WPOP || t > WFIX) { if (w.parent !== CART) CART.add(w); w.position.set(0.33, 0.15, 0.02); w.rotation.set(spin, 0, 0); }
    else { if (w.parent !== scene) scene.add(w); let p, rx = 0, rz = 0; const u = seg(t, WPOP, WPOP + 1.2);
      if (t < WPICK) { p = lerpV(att, end, ss(u)); p.y = Math.max(p.y, surf9(p) + 0.13); rx = -u * 9; rz = u > 0.92 ? (u - 0.92) * 15 : 0; if (t > WPOP + 1.2) { rz = 1.4; p.y = surf9(p) + 0.03; } }
      else if (t < WPICK + 0.4) { p = lerpV(end, hands(RB), ss(seg(t, WPICK, WPICK + 0.4))); }
      else if (t < 108.6) p = hands(RB).add(V(0, -0.02, 0)); else p = lerpV(hands(RB), att, ss(seg(t, 108.6, 109.2)));
      w.position.copy(p); w.rotation.set(rx, CART.rotation.y, rz); } }
}

/* @@ANIM */
const XP = (rig, f, name, k = 1) => { const m = f.mouthOpen || 0, o = rig.expr(name, k, f); if (m > 0.02) o.mouthOpen = clamp(m + (o.mouthOpen - m) * 0.25); return o; };
function place(c, p) { c.position.set(p.x, p.y, p.z); c.rotation.set(0, p.ry || 0, 0); }
const camPos = () => camera.position.clone();
function baseFace(who, t) { const tk = talkF(who, t); const sp = speaking(t); const target = sp && sp !== who ? headPos(who2c[sp]) : camPos(); return { tk, target }; }
function crouchR(rig, k, lean = 0.3) { rig.P.hips.position.y -= 0.07 * k; rig.P.body.rotation.x += lean * k; for (const l of [rig.P.legL, rig.P.legR]) { if (!l) continue; const u = l.userData; if (u.th) u.th.rotation.x -= 0.6 * k; if (u.sh) u.sh.rotation.x += 1.0 * k; } }
function sitR(rig, c, k) { if (k <= 0) return; rig.P.hips.position.y -= 0.12 * k * (c.userData.height / 0.9); for (const l of [rig.P.legL, rig.P.legR]) { if (!l) continue; const u = l.userData; if (u.th) u.th.rotation.x -= 1.35 * k; if (u.sh) u.sh.rotation.x += 0.2 * k; } }
const finishFace = (c, R, f, tg, t, seed) => { const lk = gaze(c, R, tg, 1); f.look = f.look || lk; const sc = saccade(t, seed, 0.1); f.look = [f.look[0] + sc[0], f.look[1] + sc[1]]; R.face(f); };
const lookSpk = (who, t, dflt) => { const s = speaking(t); return s && s !== who ? headPos(who2c[s]) : dflt; };
const BOATH = () => SBDECK(1.3, 0).add(V(0, 0.6, 0));
const clawSetR = (rig, side, upZ, foZ, x = 0) => { const a = side > 0 ? rig.P.clawL : rig.P.clawR; const u = a.userData; a.rotation.set(x, 0, 0); u.up.rotation.z = u.s * upZ; u.fo.rotation.z = u.s * foZ; };
const clawUpR = (rig, side, k, x = 0) => clawSetR(rig, side, lerp(-0.85, 0.15, k), lerp(0.95, 0.25, k), x);
const hammer = (rig, t) => { armSet(rig, 1, 1.6 + 0.6 * Math.max(0, Math.sin(t * 12)), -0.9, 0.4); armSet(rig, -1, 1.2, -1.0, 0.4); };
const hold2 = (rig) => { armSet(rig, 1, 1.3, -1.1, 0.4); armSet(rig, -1, 1.3, -1.1, 0.4); };
const present = (rig, side, t) => armSet(rig, side, 1.5 + 0.15 * Math.sin(t * 3), -0.6, 0.3);
const sadSlump = (rig, k) => { rig.P.body.rotation.x += 0.18 * k; };
function boatLook(t) { return BOATH(); }
const NOW = (who) => who2c[who].position;
function common(who, c, R, tabsW, poseFn, t, seed) { const p = poseFn(t); place(c, p); const sp = tabsW.spd(t); const onB = onBoat(who, t) || (who === "blu" && t > RIDE);
  R.pose({ t, walk: onB ? 0 : clamp(sp / 0.9), run: onB ? 0 : clamp((sp - 1.6) / 1.5), phase: tabsW.ph(t), jump: jumpK(who, t) });
  const { tk, target } = baseFace(who, t); return { tk, tg: target }; }
function animBob(t) { let { tk, tg } = common("bob", bob, RB, TB, bobPose, t, 1); let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t);
  if (t < 9.6) { tg = t < 2.2 ? SIGN_B() : camPos(); f = XP(RB, f, "proud", 1); if (t < 2.2) hammer(RB, t); else if (t < 4) armSet(RB, 1, 2.8, 0.1, 1.0); }
  if (inW(t, 9.6, 38.4)) { tg = lookSpk("bob", t, camPos()); f = XP(RB, f, t < 22.6 ? "joy" : t < 34.6 ? "hopeful" : "confused", t < 22.6 ? 0.8 : 1); if (inW(t, 19.8, 22.4)) { hammer(RB, t); tg = camPos(); } if (t > 26) sadSlump(RB, 0.4); }
  if (inW(t, 38.4, 45.2)) { tg = boatLook(t); f = XP(RB, f, t < 41 ? "surprise" : "excited", 1); }
  if (inW(t, 45.2, 64.0)) { tg = lookSpk("bob", t, boatLook(t)); f = XP(RB, f, "excited", 1); if (inW(t, 52.0, 56.4)) waveArm(RB, 1, t); if (inW(t, 54.4, 56.0)) { armSet(RB, -1, 2.6, 0.1, 0.9); } }
  if (inW(t, 64.0, 77.2)) { tg = lookSpk("bob", t, headPos(nana)); f = XP(RB, f, "joy", 0.9); }
  if (inW(t, 77.2, 106.4)) { tg = lookSpk("bob", t, headPos(nana)); f = XP(RB, f, t < 87.6 ? "joy" : t < 89.6 ? "confused" : "curious", 0.9); if (inW(t, 87.9, 89.4)) armSet(RB, 1, 1.4, -0.4, 1.4); }
  if (inW(t, 106.4, 111.6)) { tg = t < 107.0 ? camPos() : t < 108.4 ? CWHEEL[1].getWorldPosition(V()) : CART.position.clone().add(V(0, 0.25, 0)); f = XP(RB, f, t < 107.0 ? "proud" : "determined", 1); if (inW(t, 106.6, 107.2)) armSet(RB, 1, 2.6, 0.2, 0.8);
    if (inW(t, WPICK - 0.2, 108.6)) { crouchR(RB, t < WPICK + 0.4 ? 0.6 : 0, 0.4); hold2(RB); } if (inW(t, 109.2, 111.0)) { crouchR(RB, 0.55, 0.35); hammer(RB, t); } }
  if (inW(t, 111.6, 121.6)) { tg = lookSpk("bob", t, headPos(nana)); f = XP(RB, f, t < 114.4 ? "touched" : t < 116.4 ? "joy" : "joy", 1); if (inW(t, 112.4, 115.6)) armSet(RB, 1, 1.6 + (t > 114.4 ? 0.5 * Math.max(0, Math.sin(t * 8)) : 0), -1.0, 1.3); if (inW(t, 114.4, 116.2)) { f.mouthOpen = 0.3 * Math.max(0, Math.sin(t * 14)); f.happy = 1; } }
  if (inW(t, 121.6, RIDE)) { tg = lookSpk("bob", t, t < SIT0 ? camPos() : PCV.clone().setY(surf9(PCV) + 0.1)); f = XP(RB, f, t > 137 && t < 140 ? "touched" : "joy", 1); sitR(RB, bob, sitK(t)); if (inW(t, 122.0, 126.0) && t > 124) hold2(RB); if (t > HOOR - 0.2 && t < HOOR + 1.0) { armSet(RB, 1, 2.9, 0.1, 1.2); armSet(RB, -1, 2.9, 0.1, 1.2); } }
  if (t > RIDE) { tg = SBDECK(0, 0).add(V(0, 0.8, 0)); waveArm(RB, 1, t, 0.8); f = XP(RB, f, "joy", 1); }
  if (t > ENDC) { tg = camPos(); waveArm(RB, 1, t); f = XP(RB, f, "joy", 1); }
  finishFace(bob, RB, f, tg, t, 1); RB.secondary(t, bobPose); }
const SIGN_B = () => STALLS.bob.localToWorld(V(0, 1.72, -0.24));
function animLili(t) { let { tk, tg } = common("lili", lili, RL, TL, liliPose, t, 2); let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  if (t < 38.4) { tg = lookSpk("lili", t, camPos()); f = XP(RL, f, t < 9.6 ? "excited" : t < 22.6 ? "joy" : t < 31 ? "think" : "think", 0.9); if (inW(t, 2.9, 4.6)) { armSet(RL, 1, 2.8, 0.1, 1.2); armSet(RL, -1, 2.8, 0.1, 1.2); } if (inW(t, 16.4, 19.4)) present(RL, 1, t); if (inW(t, 31.4, 34.6)) armSet(RL, 1, 1.5, -0.9, 1.7); }
  if (inW(t, 38.4, 64.0)) { tg = lookSpk("lili", t, boatLook(t)); f = XP(RL, f, t < 47 ? "surprise" : "excited", 1); if (inW(t, 47.6, 50.0)) armSet(RL, 1, 2.3, -0.5, 0.3); if (inW(t, 52, 56.4)) waveArm(RL, -1, t + 0.3); }
  if (inW(t, 64.0, 84.2)) { tg = lookSpk("lili", t, headPos(nana)); f = XP(RL, f, t < 81 ? "joy" : "think", 0.9); if (t > 81.4) armSet(RL, 1, 1.5, -0.9, 1.7); }
  if (inW(t, 84.2, 92.6)) { tg = t < 87.8 ? camPos() : lookSpk("lili", t, headPos(nana)); f = XP(RL, f, "excited", 1); f.sparkle = 1; if (t < 86.2) armSet(RL, 1, 2.9, 0.1, 0.3); if (inW(t, 89.6, 92.4)) { present(RL, 1, t); present(RL, -1, t + 1); } }
  if (inW(t, 92.6, 121.6)) { tg = lookSpk("lili", t, t < 104 ? headPos(nana) : t < 112 ? headPos(bob) : headPos(blu)); f = XP(RL, f, t > 120.2 ? "excited" : "joy", 0.9); if (inW(t, 120.2, 121.4)) { armSet(RL, 1, 2.8, 0.1, 1.2); armSet(RL, -1, 2.8, 0.1, 1.2); } if (inW(t, 120.4, 121.0)) armSet(RL, 1, 1.5, -1.1, 0.3); }
  if (inW(t, 121.6, RIDE)) { tg = lookSpk("lili", t, PCV.clone().setY(surf9(PCV) + 0.1)); f = XP(RL, f, t > 142 && t < 146 ? "excited" : "joy", 1); sitR(RL, lili, sitK(t)); if (inW(t, 142.6, 145.6)) armSet(RL, 1, 2.4, -0.3, 0.4); if (t > HOOR - 0.2 && t < HOOR + 1.0) { armSet(RL, 1, 2.9, 0.1, 1.2); armSet(RL, -1, 2.9, 0.1, 1.2); } }
  if (t > RIDE) { tg = camPos(); f = XP(RL, f, "excited", 1); f.sparkle = 1; armSet(RL, 1, 2.8, 0.1, 1.2); armSet(RL, -1, 2.6, 0.1, 1.0); }
  if (t > ENDC) { tg = camPos(); waveArm(RL, -1, t + 0.4); f = XP(RL, f, "joy", 1); }
  finishFace(lili, RL, f, tg, t, 2); RL.secondary(t, liliPose); }
function animKlik(t) { let { tk, tg } = common("klik", klik, RK, TK, klikPose, t, 3); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) };
  if (t < 38.4) { tg = lookSpk("klik", t, camPos()); f = XP(RK, f, t < 22.6 ? "proud" : "confused", 1); if (inW(t, 13.0, 16.0)) { clawUp(1, 0.9, 0.2 * Math.sin(t * 6)); } if (inW(t, 26.0, 28.2)) { clawUp(1, 0.6, 0.3); clawUp(-1, 0.6, -0.3); } }
  if (inW(t, 38.4, 65.8)) { tg = lookSpk("klik", t, boatLook(t)); f = XP(RK, f, t < 40.8 ? "surprise" : "excited", 1); if (inW(t, 40.8, 43.0)) { clawUp(1, 1, 0.3 * Math.sin(t * 8)); clawUp(-1, 1, -0.3 * Math.sin(t * 8)); } if (inW(t, 52, 56.4)) clawUp(1, 1, 0.4 * Math.sin(t * 10)); }
  if (inW(t, 65.8, 72.2)) { tg = headPos(blu); f = XP(RK, f, "excited", 1); f.sparkle = 1; if (t < 69.2) { klik.rotation.y += 0.6 * Math.sin((t - 65.8) * 6); clawUp(1, 1, 0.4 * Math.sin(t * 9)); clawUp(-1, 1, -0.4 * Math.sin(t * 9)); } }
  if (inW(t, 72.2, 121.6)) { tg = lookSpk("klik", t, headPos(blu)); f = XP(RK, f, t > 100.4 && t < 103 ? "confused" : t > 103 ? "laugh" : "joy", 1); if (inW(t, 98.4, 101.0)) clawUp(1, 0.7, 0.1); if (inW(t, 101.0, 103.0)) clawUp(1, 0.6, 0.1); if (inW(t, 102.0, 103.4)) f = XP(RK, f, "laugh", 1); }
  if (inW(t, 121.6, RIDE)) { tg = lookSpk("klik", t, PCV.clone().setY(surf9(PCV) + 0.1)); f = XP(RK, f, "joy", 1); if (t > 148.6 && t < HOOR + 1.0) { clawUp(1, 1, 0.4 * Math.sin(t * 10)); clawUp(-1, 1, -0.4 * Math.sin(t * 10)); } }
  if (t > RIDE) { tg = SBDECK(0, 0).add(V(0, 0.8, 0)); clawUp(1, 1, 0.4 * Math.sin(t * 9)); f = XP(RK, f, "joy", 1); }
  if (t > ENDC) { clawUp(1, 1); RK.P.clawL.rotation.z = 0.5 * Math.sin(t * 11); f = XP(RK, f, "joy", 1); tg = camPos(); }
  finishFace(klik, RK, f, tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { let { tk, tg } = common("pip", pip, RP, TP, pipPose, t, 4); let f = { smile: 0.7, happy: 0.2, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6); let bristle = 0;
  if (t < 38.4) { tg = lookSpk("pip", t, camPos()); f = XP(RP, f, t < 22.6 ? "proud" : t < 28 ? "think" : "sad", 0.9); if (inW(t, 9.8, 12.8)) present(RP, 1, t); if (t > 28) sadSlump(RP, 0.5); }
  if (inW(t, 38.4, 64.0)) { tg = lookSpk("pip", t, boatLook(t)); f = XP(RP, f, t < 40.4 ? "surprise" : "awe", 1); if (t < 40.4) bristle = 0.6; }
  if (inW(t, 64.0, 72.2)) { tg = lookSpk("pip", t, headPos(nana)); f = XP(RP, f, t < 69.2 ? "shy" : "hopeful", 1); if (inW(t, 69.4, 72.0)) armSet(RP, 1, 1.6, -0.8, 0.3); }
  if (inW(t, 72.2, 121.8)) { tg = lookSpk("pip", t, headPos(nana)); f = XP(RP, f, t < 78.4 ? "joy" : t < 81 ? "embarrassed" : t < 84.2 ? "sad" : t < 96 ? "hopeful" : "joy", 1); if (inW(t, 75.2, 78.0)) present(RP, 1, t); if (inW(t, 94.4, SIT0)) armSet(RP, 1, 1.4, -1.0, 0.4); if (inW(t, 95.0, 95.6)) hold2(RP); if (t > 96) f.sparkle = 1; }
  if (inW(t, 121.8, RIDE)) { tg = lookSpk("pip", t, PCV.clone().setY(surf9(PCV) + 0.1)); f = XP(RP, f, t > 132 && t < 135 ? "touched" : "joy", 1); sitR(RP, pip, sitK(t)); if (t > HOOR - 0.2 && t < HOOR + 1.0) { armSet(RP, 1, 2.9, 0.1, 1.2); armSet(RP, -1, 2.9, 0.1, 1.2); bristle = 0.6; } }
  if (t > RIDE) { tg = SBDECK(0, 0).add(V(0, 0.8, 0)); waveArm(RP, 1, t, 0.8); f = XP(RP, f, "joy", 1); }
  if (t > ENDC) { waveArm(RP, 1, t, 0.8); f = XP(RP, f, "joy", 1); tg = camPos(); }
  finishFace(pip, RP, f, tg, t, 4); RP.curl(0, bristle); RP.secondary(t, pipPose); }
function animNana(t) { let { tk, tg } = common("nana", nana, RN, TN, nanaPose, t, 5); let f = { smile: 0.9, happy: 0.3, ...tk, open: blinkAt(t, 5) }; talkArms(RN, "nana", t);
  if (t < HOP) { tg = lookSpk("nana", t, M_(6, 0).setY(1.2)); f = XP(RN, f, "excited", 0.9); if (inW(t, 50.0, HOP)) waveArm(RN, 1, t, 0.8); }
  if (inW(t, HOP, 77.2)) { tg = lookSpk("nana", t, t < 64 ? camPos() : headPos(pip)); f = XP(RN, f, t < 72 ? "joy" : "excited", 1); if (inW(t, 58.0, 60.0)) armSet(RN, -1, 1.5, -0.9, 1.6); if (inW(t, 60.0, 61.6)) armSet(RN, 1, 2.6, 0.2, 0.6); }
  if (inW(t, 77.2, 104.0)) { tg = lookSpk("nana", t, headPos(pip)); f = XP(RN, f, t < 81.2 ? "excited" : t < 84.2 ? "sad" : t < 93 ? "curious" : "joy", 1); if (inW(t, 75.0, 78.0)) armSet(RN, 1, 1.6, -0.8, 0.3); if (inW(t, 92.4, 94.4)) hold2(RN); if (inW(t, 95.4, 104)) hold2(RN); }
  if (inW(t, 104.0, 111.6)) { tg = t < 106 ? CART.position.clone().add(V(0, 0.3, 0)) : headPos(bob); f = XP(RN, f, t < 106.6 ? "surprise" : "hopeful", 1); if (t < 106) { armSet(RN, 1, 2.6, 0.2, 1.2); armSet(RN, -1, 2.6, 0.2, 1.2); } }
  if (inW(t, 111.6, 121.8)) { tg = lookSpk("nana", t, headPos(bob)); f = XP(RN, f, "touched", 1); if (inW(t, 111.8, 112.9)) armSet(RN, 1, 1.5, -1.0, 0.3); }
  if (inW(t, 121.8, RIDE)) { tg = lookSpk("nana", t, PCV.clone().setY(surf9(PCV) + 0.1)); f = XP(RN, f, "joy", 1); sitR(RN, nana, sitK(t)); if (t > HOOR - 0.2 && t < HOOR + 1.0) { armSet(RN, 1, 2.9, 0.1, 1.2); armSet(RN, -1, 2.9, 0.1, 1.2); } }
  if (t > RIDE) { tg = SBDECK(0, 0).add(V(0, 0.8, 0)); waveArm(RN, 1, t + 0.7, 0.8); f = XP(RN, f, "joy", 1); }
  if (t > ENDC) { tg = camPos(); waveArm(RN, 1, t + 0.2); f = XP(RN, f, "joy", 1); }
  /* ears flop with motion (EP14 polish comes later; a simple sway now) */
  (RN.P.ears || []).forEach((e) => { e.rotation.z = -e.userData.s * 0.18 + 0.06 * Math.sin(t * 3 + e.userData.s); e.rotation.x = -0.15 - 0.1 * clamp(TN.spd(t) / 1.5); });
  finishFace(nana, RN, f, tg, t, 5); RN.secondary(t, nanaPose); }
function animBlu(t) { let { tk, tg } = common("blu", blu, RU, TU, bluPose, t, 6); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 6) };
  if (t < HOP) { tg = lookSpk("blu", t, M_(6, 0).setY(1.2)); f = XP(RU, f, "excited", 1); if (inW(t, 50.6, HOP)) { clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 9)); } }
  if (inW(t, HOP, 72.4)) { tg = lookSpk("blu", t, t < 64 ? camPos() : headPos(klik)); f = XP(RU, f, "joy", 1); if (inW(t, 65.8, 69.2)) { blu.rotation.y -= 0.6 * Math.sin((t - 65.8) * 6); clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 9)); clawUpR(RU, -1, 1, -0.4 * Math.sin(t * 9)); f.sparkle = 1; } }
  if (inW(t, 72.4, 121.8)) { tg = lookSpk("blu", t, t < 115 ? headPos(klik) : headPos(lili)); f = XP(RU, f, t > 100.4 && t < 103.4 ? "laugh" : "joy", 1); clawUpR(RU, 1, 0.55, 0.1); if (inW(t, 97.6, 100.4)) clawUpR(RU, 1, 0.75, 0.15); }
  if (inW(t, 121.8, RIDE)) { tg = lookSpk("blu", t, PCV.clone().setY(surf9(PCV) + 0.1)); f = XP(RU, f, t > 146 ? "excited" : "joy", 1); if (t > 145.8 && t < HOOR + 1.0) { clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 10)); clawUpR(RU, -1, 1, -0.4 * Math.sin(t * 10)); } }
  if (t > RIDE) { tg = camPos(); f = XP(RU, f, "joy", 1); clawUpR(RU, 1, 0.8, 0.2); }
  if (t > ENDC) { tg = camPos(); clawUpR(RU, 1, 1); f = XP(RU, f, "joy", 1); }
  finishFace(blu, RU, f, tg, t, 6); RU.secondary(t, bluPose); }

/* @@PARTICLES */
let confettiAt = [HOOR]; let confettiCenter = [M_(PC.a, PC.b).setY(0.9)];
burst(84.6, M_(-1.45, -2.15).setY(1.4), "#ffe86a", 14, 0.8, 0.025, 0.5, 1.0, 1);
burst(96.1, M_(-0.7, -1.1).setY(0.9), "#ffe86a", 10, 0.7, 0.02, 0.4, 1.0, 1);
burst(WPOP, M_(-2.4, -0.75).setY(0.3), "#e3d6b4", 10, 0.8, 0.025, 0.45, 0.35, 2);
for (let tt = 109.3; tt < 111.0; tt += 0.25) burst(tt, M_(-2.4, -0.75).setY(0.25), "#ffe86a", 4, 0.6, 0.015, 0.3, 0.8, 1);
burst(WFIX + 0.1, M_(-2.4, -0.75).setY(0.4), "#7ae0a0", 12, 0.8, 0.02, 0.5, 1.0, 1);
burst(120.5, M_(-1.7, -3.25).setY(0.6), "#9ad8ff", 10, 0.7, 0.02, 0.4, 1.0, 1);
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#e3d6b4", 8, 0.8, 0.025, 0.45, 0.35, 2); });

/* @@SHOTS */
/* EP9: harbour market. Cameras in the market frame (a towards the sea, b sideways; +b = screen right when looking out to sea) */
const CM = (a, b, h, la, lb, lh, fov = 34) => C(My(a, b, h), My(la, lb, lh), fov);
const CW = (p, l, fov) => C(p, l, fov);
const MVm = (A, B, fov, e) => (u, t, d) => { const k = (CINE.ease[e || "io"])(Math.min(1, u / d)); return C(lerpV(My(A[0], A[1], A[2]), My(B[0], B[1], B[2]), k), lerpV(My(A[3], A[4], A[5]), My(B[3], B[4], B[5]), k), fov); };
const trackC = (c, off, lh, fov) => () => { const m = toM(c.position); return CM(m.a + off[0], m.b + off[1], off[2], m.a, m.b, lh, fov); };
const atSeat = (who, fov = 40) => () => { const s = toM(SEAT[who]); const da = PC.a - s.a, db = PC.b - s.b, L = Math.hypot(da, db); return CM(PC.a + da / L * 0.45, PC.b + db / L * 0.45, 0.55, s.a, s.b, 0.42, fov); };
const SHOTS = [
  [0, MVm([-3.0, 4.5, 0.9, -0.7, 3.3, 0.8], [-2.7, 4.2, 0.85, -0.7, 3.3, 0.8], 34)],
  [2.6, MVm([-2.6, -4.3, 1.05, -0.7, -3.3, 1.0], [-2.4, -4.1, 1.0, -0.7, -3.3, 1.0], 34)],
  [LOGO0 - 0.2, MVm([-8.0, 0, 1.9, 2.0, 0, 0.9], [-7.4, 0, 1.8, 2.0, 0, 0.9], 46, "out")],
  [9.6, MVm([-2.4, -0.5, 0.6, -0.7, -1.1, 0.5], [-2.2, -0.6, 0.6, -0.7, -1.1, 0.48], 32)],
  [12.8, MVm([-2.4, 1.7, 0.55, -0.7, 1.1, 0.42], [-2.2, 1.6, 0.55, -0.7, 1.1, 0.42], 32)],
  [16.2, () => CM(-2.4, -2.6, 1.0, -0.7, -3.3, 0.95, 32)],
  [19.6, () => CM(-2.4, 2.6, 0.8, -0.7, 3.3, 0.72, 32)],
  [22.6, MVm([-6.2, 0, 1.2, 0, 0, 0.6], [-5.4, 0, 1.1, 0, 0, 0.6], 44, "sine")],
  [25.8, () => CM(-2.2, 1.6, 0.55, -0.7, 1.1, 0.42, 30)],
  [28.4, () => CM(-2.1, -0.8, 0.55, -0.7, -1.1, 0.46, 30)],
  [31.2, () => CM(-2.4, -3.0, 1.0, -0.7, -3.3, 0.95, 30)],
  [34.8, () => CM(-2.3, 2.9, 0.8, -0.7, 3.3, 0.72, 30)],
  [38.2, MVm([4.2, -1.2, 1.3, 30, -6, 1.2], [4.2, -1.2, 1.3, 30, -6, 1.6], 40)],
  [40.6, () => CM(-2.8, 0.2, 0.8, -0.6, 0, 0.5, 44)],
  [41.6, () => CM(2.5, -6.5, 1.4, 3.5, 0, 0.6, 50)],
  [44.6, MVm([4.0, -2.2, 1.1, 12, 0.3, 0.8], [4.3, -2.0, 1.05, 12, 0.3, 0.8], 44)],
  [47.4, () => CM(9.4, 0.3, 1.0, 6.2, 0, 0.7, 40)],
  [50.6, () => { const d = SBDECK(1.3, 0.1); return CW(My(13.5, -0.6, 1.1), V(d.x, d.y + 0.45, d.z), 30); }],
  [54.2, () => CM(8.8, 0.15, 1.05, 6.4, 0, 0.7, 40)],
  [56.2, () => { const n = nana.position; return CW(My(11.2, 1.3, 1.2), V(n.x, n.y + 0.6, n.z), 40); }],
  [57.8, trackC(nana, [-2.3, 0.55, 0.85], 0.72, 36)],
  [61.8, trackC(blu, [-2.2, -0.45, 0.6], 0.42, 36)],
  [65.2, () => CM(7.35, 2.5, 1.5, 7.35, 0.3, 0.3, 42)],
  [69.2, () => CM(6.5, -1.6, 0.65, 5.4, -0.35, 0.42, 34)],
  [71.8, () => CM(5.9, -1.75, 1.0, 7.6, -0.3, 0.75, 36)],
  [73.2, () => CM(-5.6, -0.4, 1.3, 2.0, 0, 0.7, 44)],
  [76.6, () => CM(-1.25, 0.35, 0.8, -1.25, -1.05, 0.62, 40)],
  [78.4, () => CM(-2.3, -0.05, 0.7, -0.7, -1.1, 0.45, 32)],
  [81.2, () => CM(-0.45, -0.5, 0.8, -1.75, -1.05, 0.75, 34)],
  [84.2, () => CM(-2.6, -0.9, 1.0, -1.45, -2.15, 0.95, 32)],
  [87.6, () => CM(-1.4, -0.3, 0.8, -2.5, 0.6, 0.7, 34)],
  [89.4, () => CM(-2.6, -0.9, 1.0, -1.45, -2.15, 0.95, 34)],
  [93.0, () => CM(-1.3, 0.9, 0.8, -1.25, -1.05, 0.5, 40)],
  [97.4, () => CM(-0.4, 2.0, 0.6, -1.65, 1.15, 0.32, 32)],
  [100.2, () => CM(-2.4, 0.4, 0.65, -0.7, 1.1, 0.3, 32)],
  [103.4, () => CM(-4.0, -2.4, 0.8, -2.7, -1.0, 0.3, 40)],
  [106.4, () => CM(-4.4, -1.6, 0.8, -2.9, -0.4, 0.5, 40)],
  [108.4, () => CM(-2.5, -2.9, 0.75, -2.4, -0.75, 0.35, 40)],
  [111.4, () => CM(-2.8, -2.4, 0.85, -2.1, -0.75, 0.7, 38)],
  [114.2, () => CM(-1.0, 0.2, 0.8, -2.4, -0.35, 0.65, 36)],
  [116.6, () => CM(-5.2, -1.4, 1.2, -1.9, -2.4, 0.6, 40)],
  [119.8, () => CM(-2.4, -2.0, 0.8, -1.2, -3.3, 0.5, 36)],
  [122.0, MVm([-7.0, 0.4, 1.7, -1.0, 0, 0.8], [-6.5, 0.6, 1.6, -1.5, 0.3, 0.7], 46)],
  [125.6, () => CM(-6.0, 1.9, 1.1, PC.a, PC.b, 0.4, 40)],
  [128.8, MVm([-5.0, 0.0, 0.75, PC.a, PC.b, 0.3], [-4.8, 0.2, 0.7, PC.a, PC.b, 0.3], 40)],
  [132.2, atSeat("pip")], [134.8, atSeat("klik")], [137.2, atSeat("bob")], [140.2, atSeat("nana")], [142.4, atSeat("lili")], [145.8, atSeat("blu")],
  [148.6, () => CM(PC.a - 2.6, PC.b, 1.1, PC.a + 0.3, PC.b, 0.45, 46)],
  [RIDE, () => { setBoat(Math.max(RIDE + 0.01, T_NOW)); const c = SB.localToWorld(V(2.4, 1.0, 1.8)); const d = SBDECK(0, 0); return CW(c, V(d.x, d.y + 0.45, d.z), 40); }],
  [ENDC, (u) => CM(4.0, 2.5, 1.8 + u * 0.05, 18, -4, 1.0, 44)],
];
SHOTS.forEach((s, i) => { const f = s[1], d = (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : DUR) - s[0]; s[1] = (u, t) => f(u, t, d); });
/* @@OVERLAY */
SPEAK_COL.pip = "#e0a870"; SPEAK_COL.nana = "#ff9ab8"; SPEAK_COL.blu = "#5aa8ff";
function overlay(t) { const g = g2, s = W / 1920;
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(38.4, "TOOOOT!", Mp(30, -6).setY(2.5), "#ffc83a", -0.08, 110);
  pop(WPOP, "CLONK!", M_(-2.4, -1.05).setY(0.8), "#ff8a5a", 0.1, 90);
  pop(96.0, "DEAL!", M_(-1.2, -1.1).setY(1.3), "#7ae05a", -0.06, 90);
  pop(HOOR, "HOORAY!", M_(PC.a, PC.b).setY(1.6), "#ffc83a", -0.05, 120);
  if (t > LOGO0 && t < 9.4) { g.save(); g.globalAlpha = seg(t, 6.8, 7.2) * (1 - seg(t, 8.7, 9.2)); text(g, "Episode 9:  Market Day", W / 2, H * 0.68, 60 * s, "#ffd890", { sc: back(seg(t, 6.8, 7.2)) }); g.restore(); }
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "See you next time!", W / 2, H * 0.64, 76 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "The best things... we share!", W / 2, H * 0.75, 48 * s, "#ffd890"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp9.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

/* @@RENDER */
let T_NOW = 0;
function renderAt(t) { T_NOW = t;
  const sh = shot(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  setBoat(t); animBob(t); animLili(t); animKlik(t); animPip(t); animNana(t); animBlu(t); setProps(t); WV.update(t); setParticles(t);
  const s2 = shot(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); LOOKC = s2.look.clone();
  NK.update(t, { dusk: duskK(t), night: 0 }, camera, sh.look); NK.setWindows(duskK(t) * 0.8); FF.update(t, 0, groundH); FF2.update(t, 0, groundH); WD.update(t, windK(t), camera); TUFT8.visible = true;
  const far = sh.pos.distanceTo(sh.look) > 25; WV.focus(far ? sh.look.clone() : sh.look); WV.sun.shadow.camera.left = WV.sun.shadow.camera.bottom = far ? -40 : -9; WV.sun.shadow.camera.right = WV.sun.shadow.camera.top = far ? 40 : 9; WV.sun.shadow.camera.updateProjectionMatrix();
  const ap = s2.fov <= 30 ? 0.03 : s2.fov <= 36 ? 0.022 : s2.fov <= 44 ? 0.012 : 0.005;
  CINE.render(scene, camera, { focus: CINE.focusOn(camera, s2.look), aperture: t > LOGO0 && t < 9.4 ? 0 : ap, maxBlur: 0.012 });
  const LT = t > LOGO0 && t < 9.4;
  if (LOGO && (LT || t > ENDC)) { const lt = LT ? t - LOGO0 : t - ENDC; const a = LT ? 1 - ss(seg(t, 8.6, 9.2)) : 1; LOGO.update(lt, a, t > ENDC ? seg(t, ENDC, ENDC + 0.5) : 0.25 * Math.min(seg(t, LOGO0, LOGO0 + 0.4), 1 - seg(t, 8.6, 9.2))); LOGO.camera.aspect = W / H; LOGO.camera.updateProjectionMatrix();
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(LOGO.scene, LOGO.camera); renderer.autoClear = true; }
  g2.filter = "saturate(1.12) contrast(1.05)"; g2.drawImage(renderer.domElement, 0, 0); g2.filter = "none";
  const vg = g2.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, H * 1.05); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, `rgba(20,10,40,${0.25 + 0.1 * duskK(t)})`); g2.fillStyle = vg; g2.fillRect(0, 0, W, H);
  overlay(t);
}
window.renderAt = renderAt; window.DUR = DUR; window.__D = { groundH, WV, Hp, scene, bob, lili, klik, pip, nana, blu, camera, SB, Mp, toM };
/* EP9 audio upgrade: screen-space pan of a speaker / point (null when off screen) */
const projX = (p) => { p.project(camera); return p.z < 1 && Math.abs(p.x) < 1.15 ? p.x : null; };
window.panAt = (w, t) => { renderAt(t); return projX(headPos(who2c[w])); };
window.panPt = (a, b, h, t) => { renderAt(t); return projX(My(a, b, h)); };
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
