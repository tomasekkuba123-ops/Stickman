/* @@MOTION */
function surfaceY(p) { return surf9(p); }
const M_ = (a, b) => Mp(a, b);
const POLEV = M_(-3.0, 0.0), SEAD = Mp(30, 0), CAMS = M_(-1.0, 0.0), SKY = Mp(26, 0);
/* spots around the pole (inland side, facing the pole => facing a camera on the stall side) */
const AUD = M_(-1.2, 0.2);
const SP = { lili: M_(-3.65, 0.0), klik: M_(-3.6, 0.95), pip: M_(-3.7, 0.45), blu: M_(-3.95, -1.05), nana: M_(-3.75, 1.45), bob: M_(-3.75, -0.55) };
const TW = M_(-3.05, -0.58), HAYC = HAYP, TOW = M_(-2.75, 0.0), CAKEP = M_(-4.6, -1.8), LAUP = M_(-2.45, -0.15);
const inHay = (db, da = 0) => M_(-3.3 + da, -1.35 + db);
const BEACH = { bob: M_(3.35, 0.95), nana: M_(3.25, 0.35), pip: M_(3.5, -0.25), lili: M_(3.05, -1.15), klik: M_(3.7, 0.5), blu: M_(3.7, -0.7) };
const BCH = 111.8, HOOR = 82.4;
/* timeline anchors */
const TRIPS = [11.4, 13.4, 15.4, 17.4], CLIMB = 19.4, TOP1 = 20.6, FALL1 = 23.2, LAND1 = 24.0, PLONK1 = 24.2;
const FIRE = 42.0, SPLAT = 44.6, STACK = [62.6, 64.4, 65.6, 68.4], STARON = 79.8, FALL3 = 83.2, PLONK3 = 84.4, DANCE0 = 95.6, DANCE1 = 105.8, ROCK = 119.8;
const T2 = (t, p, f) => [t, p, f];
const bobKeys = keyTrack([T2(0, SP.bob, AUD), T2(10.6, SP.bob, AUD), T2(10.9, SP.bob, M_(-1.8, -2.2)),
  ...TRIPS.flatMap((t0, i) => [T2(t0, M_(-1.95, -2.05), null), T2(t0 + 0.25, M_(-1.95, -2.05), M_(-1.8, -2.4)), T2(t0 + 1.0, M_(-2.85, -0.95), null), T2(t0 + 1.35, M_(-2.85, -0.95), TW), T2(t0 + 1.6, M_(-2.85, -0.95), TW)]),
  T2(CLIMB, M_(-2.9, -0.9), TW), T2(TOP1, TW, POLEV), T2(FALL1, TW, POLEV), T2(LAND1, inHay(0.1), POLEV), T2(27.4, inHay(0.1), CAMS), T2(28.6, SP.bob, AUD), T2(61.8, SP.bob, AUD),
  T2(62.6, TOW, CAMS), T2(FALL3, TOW, CAMS), T2(FALL3 + 0.8, inHay(0.15, 0.1), CAMS), T2(87.0, inHay(0.15, 0.1), CAMS), T2(88.6, M_(-3.75, -0.5), CAMS), T2(DANCE0, M_(-3.75, -0.5), CAMS),
  T2(DANCE1 + 0.4, M_(-4.35, -0.95), CAKEP), T2(BCH - 0.1, M_(-4.35, -0.95), CAKEP), T2(BCH, BEACH.bob, SEAD), T2(144.6, BEACH.bob, SEAD), T2(145.2, BEACH.bob, M_(1, 0)), T2(163, BEACH.bob, M_(1, 0))]);
const liliKeys = keyTrack([T2(0, M_(-3.32, -0.05), POLEV), T2(2.8, M_(-3.32, -0.05), POLEV), T2(3.6, SP.lili, AUD), T2(29.4, SP.lili, AUD), T2(30.6, M_(-2.3, 0.35), M_(-1.2, 0.6)), T2(50.6, M_(-2.3, 0.35), M_(-1.2, 0.6)), T2(51.8, SP.lili, M_(-1, 0)), T2(61.8, SP.lili, M_(-1, 0)),
  T2(63.0, M_(-3.6, -0.3), TOW), T2(STACK[2], M_(-3.6, -0.3), TOW), T2(STACK[2] + 0.45, TOW, CAMS), T2(FALL3, TOW, CAMS), T2(FALL3 + 0.8, inHay(-0.3, -0.25), CAMS), T2(87.0, inHay(-0.3, -0.25), CAMS), T2(88.6, SP.lili, CAMS), T2(DANCE0, SP.lili, CAMS),
  T2(DANCE1 + 0.4, M_(-4.25, -2.3), CAKEP), T2(BCH - 0.1, M_(-4.25, -2.3), CAKEP), T2(BCH, BEACH.lili, RACK.position), T2(118.6, BEACH.lili, RACK.position), T2(119.2, BEACH.lili, SEAD), T2(144.6, BEACH.lili, SEAD), T2(145.2, BEACH.lili, M_(1, 0)), T2(163, BEACH.lili, M_(1, 0))]);
const klikKeys = keyTrack([T2(0, SP.klik, M_(-3.32, -0.05)), T2(5.6, SP.klik, M_(-3.32, -0.05)), T2(6.0, SP.klik, AUD), T2(45.9, SP.klik, AUD), T2(46.9, M_(-4.15, -1.62), M_(-3.0, -1.7)), T2(51.0, M_(-4.15, -1.62), M_(-3.0, -1.7)), T2(52.2, SP.klik, AUD), T2(64.6, SP.klik, AUD), T2(65.4, M_(-2.8, 0.45), TOW),
  T2(FALL3 + 0.6, M_(-2.8, 0.45), TOW), T2(FALL3 + 1.2, inHay(0.45, 0.25), CAMS), T2(87.0, inHay(0.45, 0.25), CAMS), T2(88.6, SP.klik, CAMS), T2(DANCE0, SP.klik, CAMS),
  T2(DANCE1 + 0.5, M_(-4.15, -1.62), M_(-3.0, -1.7)), T2(BCH - 0.1, M_(-4.15, -1.62), M_(-3.0, -1.7)), T2(BCH, BEACH.klik, SEAD), T2(144.6, BEACH.klik, SEAD), T2(145.2, BEACH.klik, M_(1, 0)), T2(163, BEACH.klik, M_(1, 0))]);
const pipKeys = keyTrack([T2(0, SP.pip, M_(-3.32, -0.05)), T2(5.6, SP.pip, M_(-3.32, -0.05)), T2(6.0, SP.pip, AUD), T2(59.6, SP.pip, CAMS), T2(60.6, M_(-3.35, 0.45), CAMS), T2(61.8, M_(-3.35, 0.45), CAMS), T2(62.6, M_(-3.75, 0.25), TOW), T2(STACK[3], M_(-3.75, 0.25), TOW), T2(STACK[3] + 0.8, TOW, CAMS),
  T2(FALL3, TOW, CAMS), T2(FALL3 + 0.8, inHay(-0.05, -0.1), CAMS), T2(87.0, inHay(-0.05, -0.1), CAMS), T2(88.6, SP.pip, CAMS), T2(DANCE0, SP.pip, CAMS),
  T2(DANCE1 + 0.4, M_(-4.3, -2.3), CAKEP), T2(BCH - 0.1, M_(-4.3, -2.3), CAKEP), T2(BCH, BEACH.pip, CAMS), T2(115.0, BEACH.pip, CAMS), T2(115.6, BEACH.pip, SEAD), T2(144.6, BEACH.pip, SEAD), T2(145.2, BEACH.pip, M_(1, 0)), T2(163, BEACH.pip, M_(1, 0))]);
const nanaKeys = keyTrack([T2(0, M_(-5.2, 2.6), null), T2(5.6, M_(-5.2, 2.6), null), T2(8.4, SP.nana, AUD), T2(44.8, SP.nana, CAKEP), T2(45.8, M_(-4.85, -1.3), M_(-4.15, -1.62)), T2(52.0, M_(-4.85, -1.3), M_(-4.15, -1.62)), T2(53.4, SP.nana, AUD),
  T2(61.2, SP.nana, AUD), T2(62.0, M_(-3.62, 0.62), TOW), T2(STACK[1], M_(-3.62, 0.62), TOW), T2(STACK[1] + 0.45, TOW, CAMS), T2(FALL3, TOW, CAMS), T2(FALL3 + 0.8, inHay(-0.55, 0.2), CAMS), T2(87.0, inHay(-0.55, 0.2), CAMS), T2(88.6, SP.nana, CAMS), T2(DANCE0, SP.nana, CAMS),
  T2(DANCE1 + 0.4, M_(-4.85, -1.3), CAKEP), T2(BCH - 0.1, M_(-4.85, -1.3), CAKEP), T2(BCH, BEACH.nana, SEAD), T2(144.6, BEACH.nana, SEAD), T2(145.2, BEACH.nana, M_(1, 0)), T2(151.2, BEACH.nana, M_(1, 0)), T2(163, BEACH.nana, M_(1, 0))]);
const bluKeys = keyTrack([T2(0, SP.blu, M_(-3.32, -0.05)), T2(5.6, SP.blu, M_(-3.32, -0.05)), T2(6.0, SP.blu, AUD), T2(35.4, SP.blu, LAUP), T2(36.8, M_(-2.65, -0.45), AUD), T2(41.0, M_(-2.65, -0.45), AUD), T2(41.6, M_(-2.7, -0.75), POLEV), T2(50.0, M_(-2.7, -0.75), CAKEP), T2(52.4, SP.blu, AUD),
  T2(64.6, SP.blu, AUD), T2(65.4, M_(-2.8, -0.45), TOW), T2(FALL3 + 0.6, M_(-2.8, -0.45), TOW), T2(FALL3 + 1.2, inHay(-0.4, 0.3), CAMS), T2(87.0, inHay(-0.4, 0.3), CAMS), T2(88.6, SP.blu, CAMS), T2(DANCE0, SP.blu, CAMS),
  T2(DANCE1 + 0.5, M_(-4.6, -2.45), CAKEP), T2(BCH - 0.1, M_(-4.6, -2.45), CAKEP), T2(BCH, BEACH.blu, SEAD), T2(144.6, BEACH.blu, SEAD), T2(145.2, BEACH.blu, M_(1, 0)), T2(163, BEACH.blu, M_(1, 0))]);
/* dance: everybody circles the pole */
const DORDER = ["lili", "klik", "nana", "bob", "pip", "blu"];
const danceK = (t) => ss(seg(t, DANCE0, DANCE0 + 0.8)) * (1 - ss(seg(t, DANCE1 - 0.5, DANCE1)));
const dancePos = (who, t) => { const i = DORDER.indexOf(who); const a = (i / 6) * PI * 2 + 0.6 * Math.max(0, Math.min(t, DANCE1) - DANCE0) ; const R = 1.25; return M_(-3.0 - R * Math.cos(a), R * Math.sin(a)); };
const withDance = (who, keys) => (t) => { const r = keys(t); const k = danceK(t); if (k <= 0) return r; const d = dancePos(who, t); return { p: lerpV(r.p, d, k), face: null }; };
const bobPos = withDance("bob", bobKeys), liliPos = withDance("lili", liliKeys), klikPos = withDance("klik", klikKeys), pipPos = withDance("pip", pipKeys), nanaPos = withDance("nana", nanaKeys), bluPos = withDance("blu", bluKeys);
const HZ = 20, NS = DUR * HZ + 2;
@@BUILDTABLES
const TB = buildTables(bobPos, 0.42), TL = buildTables(liliPos, 0.55), TK = buildTables(klikPos, 0.32), TP = buildTables(pipPos, 0.26), TN = buildTables(nanaPos, 0.42), TU = buildTables(bluPos, 0.32);
const JUMPS = { bob: [[HOOR, 0.45, 0.2], [125.8, 0.4, 0.15], [148.0, 0.45, 0.2]], lili: [[0.3, 0.5, 0.36], [1.0, 0.5, 0.4], [1.7, 0.5, 0.42], [HOOR + 0.05, 0.45, 0.22], [122.6, 0.4, 0.15], [145.6, 0.45, 0.22]],
  klik: [[HOOR, 0.45, 0.25], [47.6, 0.3, 0.1], [122.4, 0.45, 0.25], [148.0, 0.45, 0.25]], pip: [[80.6, 0.45, 0.22], [133.4, 0.4, 0.15], [148.05, 0.45, 0.28]],
  nana: [[HOOR + 0.1, 0.45, 0.2], [126.2, 0.4, 0.14], [148.1, 0.45, 0.2]], blu: [[HOOR, 0.45, 0.25], [95.2, 0.4, 0.2], [129.6, 0.4, 0.2], [148.0, 0.45, 0.25]] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
/* the friend tower: height above ground of each member's feet while stacked, plus a sway; Bob's crate climb */
const HOFF = { bob: 0, nana: 0.8, lili: 1.55, pip: 2.37 };
const swayA = (t) => { if (t < STACK[3] || t > FALL3) return 0; const base = 0.03 * Math.sin(t * 2.3) + 0.02 * Math.sin(t * 3.7); const bump = t > 74 && t < 77 ? 0.09 * Math.sin((t - 74) * 5) * (1 - seg(t, 74, 77)) : 0; return base * (t < STARON ? 1 : 0.3) + bump; };
function stackY(who, t) { if (!(who in HOFF) || who === "bob") return null; const i = { nana: 1, lili: 2, pip: 3 }[who]; const t0 = STACK[i]; if (t < t0 || t > FALL3) return null; const k = ss(seg(t, t0, t0 + (who === "pip" ? 0.8 : 0.45)));
  return HOFF[who] * k + Math.sin(k * PI) * 0.35; }
const crateTop = (t) => { const n = TRIPS.filter((t0) => t > t0 + 1.35).length; return n * 0.3; };
function bobY(t) { if (t > CLIMB - 0.1 && t < FALL1) return ss(seg(t, CLIMB, TOP1)) * 1.2 + Math.sin(seg(t, CLIMB, TOP1) * PI * 4) * 0.08 * (t < TOP1 ? 1 : 0); if (t >= FALL1 && t < LAND1) { const u = seg(t, FALL1, LAND1); return 1.2 * (1 - u) + Math.sin(u * PI) * 0.5 - 0.15 * u; } return null; }
const hayDip = (who, t) => { for (const [t0, t1] of [[LAND1, 27.4], [FALL3 + 0.8, 88.0]]) if (t > t0 && t < t1 && (who === "bob" || t0 > 30)) return -0.28 * ss(seg(t, t0, t0 + 0.2)) * (1 - ss(seg(t, t1 - 0.6, t1))) + 0.08 * Math.sin(seg(t, t0, t0 + 0.5) * PI); return 0; };
const fall3 = (who, t) => { if (!(who in HOFF) || t < FALL3 || t > FALL3 + 0.8) return null; const u = seg(t, FALL3, FALL3 + 0.8); return HOFF[who] * (1 - u) * (1 - u) + Math.sin(u * PI) * 0.3; };
const posFn = { bob: bobPos, lili: liliPos, klik: klikPos, pip: pipPos, nana: nanaPos, blu: bluPos }, tabs = { bob: TB, lili: TL, klik: TK, pip: TP, nana: TN, blu: TU };
const poseOf = (who) => (t) => { const r = posFn[who](t); let y = surfaceY(r.p), ry = tabs[who].ry(t), x = r.p.x, z = r.p.z;
  const sy = stackY(who, t), by = who === "bob" ? bobY(t) : null, fy = fall3(who, t); if (sy !== null) y = surfaceY(TOW) + sy; if (by !== null) y = surfaceY(TW) + by; if (fy !== null) y += fy;
  y += hayDip(who, t);
  const sw = swayA(t); if (sw && (who in HOFF) && t < FALL3) { const h = HOFF[who] + 0.5; x += MS.x * sw * h; z += MS.z * sw * h; }
  if (danceK(t) > 0.5) ry += 0.35 * Math.sin(t * 6 + DORDER.indexOf(who));
  return { x, y: y + jumpY(who, t), z, ry, sway: sw }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik"), pipPose = poseOf("pip"), nanaPose = poseOf("nana"), bluPose = poseOf("blu");

/* @@PROPS */
who2c.pip = pip; who2c.nana = nana; who2c.blu = blu;
const hand = (rig, side) => { const a = (side > 0 ? rig.P.armL || rig.P.clawL : rig.P.armR || rig.P.clawR); const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const hands = (rig) => hand(rig, 1).add(hand(rig, -1)).multiplyScalar(0.5);
const arc = (a, b, k, h) => { const p = lerpV(a, b, k); p.y += Math.sin(k * PI) * h; return p; };
const windK = (t) => 0.22 + 0.06 * Math.sin(t * 0.3) + (t > STARON ? 0.05 : 0);
const duskK = (t) => ss(seg(t, 86.0, 104.0));
const nightK = (t) => ss(seg(t, BCH - 2, BCH + 4));
const POLETOP = () => POLE.localToWorld(V(0, POLE_H + 0.2, 0));
function starAt(t) { /* returns world position of the star */
  if (t < 3.6) return hands(RL).add(V(0, 0.12, 0));
  if (t < 30.6) return onStall("lili", 0.25, 0.05, 0.62);
  if (t < 33.6) return t < 30.9 ? lerpV(onStall("lili", 0.25, 0.05, 0.62), hands(RL), ss(seg(t, 30.6, 30.9))) : hands(RL).add(V(0, 0.1, 0));
  const cup = () => LAUNCH.userData.cup.getWorldPosition(V()).add(V(0, 0.16, 0));
  if (t < FIRE) return t < 34.2 ? lerpV(hands(RL), cup(), ss(seg(t, 33.6, 34.2))) : cup();
  if (t < SPLAT) { const u = seg(t, FIRE, SPLAT); const a = cup(), b = CAKETOP(); const top = POLETOP().add(V(0, 0.9, 0)); const q = new THREE.QuadraticBezierCurve3(a, top.clone().add(top.clone().sub(lerpV(a, b, 0.5)).multiplyScalar(0.6)).setY(top.y + 0.8), b); return q.getPoint(u); }
  if (t < 50.4) return CAKETOP().add(V(0, -0.05, 0));
  if (t < 62.2) return t < 50.8 ? lerpV(CAKETOP(), hand(RN, 1), ss(seg(t, 50.4, 50.8))) : hand(RN, 1).add(V(0, 0.08, 0));
  if (t < 62.6) return arc(hand(RN, 1), hands(RP).add(V(0, 0.1, 0)), ss(seg(t, 62.2, 62.6)), 0.4);
  if (t < STARON - 0.5) return hands(RP).add(V(0, 0.12, 0));
  if (t < STARON) return lerpV(hands(RP).add(V(0, 0.12, 0)), POLETOP(), ss(seg(t, STARON - 0.5, STARON)));
  return POLETOP(); }
function setProps(t) {
  bob.updateMatrixWorld(true); lili.updateMatrixWorld(true); klik.updateMatrixWorld(true); pip.updateMatrixWorld(true); nana.updateMatrixWorld(true); blu.updateMatrixWorld(true);
  ROWS.forEach((g) => { g.userData.m.scale.set(1, 1, 1); g.position.y = groundH(g.position.x, g.position.z) - 0.005; });
  SPROUTS.forEach((s) => { s.visible = true; s.userData.small.visible = false; s.userData.big.visible = true; s.scale.setScalar(1); });
  { SUN.visible = true; SUN.userData.st.scale.y = 1.25; SUN.userData.st.position.y = 0.625; SUN.userData.head.position.y = 1.25; SUN.userData.head.scale.setScalar(1); SUN.userData.head.rotation.set(-0.25, 0, 0); SUN.userData.petals.forEach((pv) => pv.scale.setScalar(1)); SUN.userData.bud.visible = false; SUN.userData.face.visible = true; SUN.userData.face.scale.setScalar(1); }
  POSTS.forEach((g) => { g.visible = true; g.scale.set(1, 1, 1); g.rotation.z = 0; });
  LANT.forEach((L, i) => { L.G.visible = true; L.G.scale.setScalar(1); L.G.position.copy(i < 5 ? hookPos(i) : logHook()); NK.setLantern(L, nightK(t) * 0.9 + duskK(t) * 0.3, t); });
  TSEG.forEach((g) => { g.visible = true; g.scale.set(1, 1, 1); }); WTOP.visible = LARM.visible = true; WTOP.scale.setScalar(1); LARM.scale.setScalar(1); HEAD.rotation.y = 2.75; ROTOR.rotation.z = -t * 1.6;
  SAILS.forEach((s) => { s.g.visible = true; s.arm.position.set(0, 0, 0); s.arm.rotation.set(0, 0, 0); s.arm.scale.setScalar(1); });
  { ROPE.visible = LIFT.visible = true; const p = PULW(); LIFT.position.set(p.x, groundH(p.x, p.z) + 0.01, p.z); stretch(ROPE, p, LIFT.position.clone().add(V(0, 0.85, 0))); BLEAF.visible = false; KITE.visible = KTAIL.visible = KSTR.visible = false; KBOWS.forEach((b) => (b.b.visible = false)); }
  { MPLUG.visible = false; HOLE.visible = false; DIRTPILE.visible = true; [FRAME, DOORPIV, WIN8, LAMP8, SIGN8, MAT8, CHIM8, BED8, ...POTS8, ...LETT].forEach((o) => { o.visible = true; o.scale.setScalar(1); }); DOORPIV.rotation.y = 0; BOX8.visible = TANGLE.visible = PEBBLE.visible = false; }
  /* EP9 leftovers: boat docked at the pier, cart parked by Nana's table; market goods stay on the counters */
  { const d = Mp(16.6, -1.75); SB.position.set(d.x, SEA_Y + 0.05 + 0.05 * Math.sin(t * 1.3), d.z); SB.rotation.set(0, Math.atan2(MD.z, -MD.x), 0); SB.rotateX(0.03 * Math.sin(t * 1.1)); SB.updateMatrixWorld(true); }
  { const c = M_(-5.2, -1.2); CART.position.copy(c.setY(surf9(c))); CART.rotation.set(0, MROT + 2.2, 0); CARTB.rotation.z = 0; CWHEEL.forEach((w, i) => { if (w.parent !== CART) CART.add(w); w.position.set(i ? 0.33 : -0.33, 0.15, 0.02); w.rotation.set(0, 0, 0); }); }
  BASK.forEach((b, i) => { b.position.copy(onStall("pip", -0.35 + i * 0.3, -0.05 + 0.12 * (i % 2))); b.rotation.y = MROT; });
  LOAF.position.set(0, -50, 0); ROLL.position.set(0, -50, 0); RSHELL.position.copy(onStall("klik", 0.45, 0.1, 0.55)); BSHELL.position.copy(onStall("klik", -0.3, 0.05, 0.55)); BSHELL.visible = true;
  TOYS.forEach((w, i) => { w.userData.hub.rotation.z = -t * (3 + i); });
  /* the star */
  { const p = starAt(t); STAR.position.copy(p); const lit = ss(seg(t, STARON, STARON + 0.4)); const spin = t < FIRE ? 0 : t < SPLAT ? (t - FIRE) * 14 : 0;
    STAR.rotation.set(0, t > STARON ? Math.atan2(camera.position.x - p.x, camera.position.z - p.z) * 0 + t * 0.4 : spin + (t > SPLAT && t < 50.4 ? 0.4 : 0), t > SPLAT && t < 50.4 ? 0.5 : 0);
    if (t > STARON) STAR.lookAt(camera.position.x, p.y, camera.position.z);
    STAR.scale.setScalar(t > STARON ? 1.25 + 0.06 * Math.sin(t * 3) : 1); STAR.userData.m.emissiveIntensity = 0.15 + lit * 1.6 + 0.4 * lit * Math.sin(t * 4); STAR.userData.glow.material.opacity = lit * (0.85 + 0.15 * Math.sin(t * 5)); STAR.userData.glow.scale.setScalar(0.9 + lit * 1.4); }
  /* pole ribbons flutter once the star is lit; string lights appear */
  POLE.userData.rib.forEach((p, i) => { const k = t > STARON ? 1 : 0.35; p.rotation.z = (0.15 + 0.25 * k) * (0.6 + 0.4 * Math.sin(t * 3.1 + i)); p.rotation.x = 0.1 * Math.sin(t * 2.3 + i * 1.7) * k; });
  STRINGS.visible = t > 90.6; BULBS.forEach((b, i) => { const on = ss(seg(t, 91.0 + (i % 23) * 0.04, 91.3 + (i % 23) * 0.04)); if (b.userData.ring) b.visible = t > 90.6; b.material.emissiveIntensity = on * (1.6 + 0.5 * Math.sin(t * 3 + i)) * (0.5 + 0.5 * Math.max(duskK(t), nightK(t))); });
  /* crates: pile -> Bob's hands -> stack -> topple */
  CRATES.forEach((c, i) => { const t0 = TRIPS[i]; const pile = CRPILE[i].clone().setY(surf9(CRPILE[i])); const st = TW.clone().setY(surf9(TW) + i * 0.3); let p = pile, rot = MROT + i * 0.3, rx = 0, rz = 0;
    if (t > t0 + 0.25 && t < t0 + 1.35) p = hands(RB).add(V(0, -0.12, 0)); else if (t >= t0 + 1.35) { p = st.clone(); rot = MROT + (i % 2) * 0.2; }
    if (t >= t0 + 1.35 && t < FALL1) { const w = t > TOP1 ? 0.06 * seg(t, TOP1, FALL1) * Math.sin(t * 9) * (i + 1) / 4 : 0; p.addScaledVector(MS, w * i * 0.9); rz = w * 0.6; }
    if (t >= FALL1) { const u = seg(t, FALL1, FALL1 + 0.7); const land = M_(-3.0 - 0.3 * i, -1.0 - 0.35 * i + 0.2).setY(0); land.y = surf9(land); p = arc(st, land, ss(u), 0.4 + 0.2 * i); rx = u * (2 + i); rz = u * (1.5 - i * 0.6); if (t > 27.0) { const v = seg(t, 27.0, 28.4); p = lerpV(land, pile, ss(v)); rx *= 1 - v; rz *= 1 - v; } }
    if (t > 28.4) { p = pile; rx = rz = 0; rot = MROT + i * 0.3; }
    c.position.copy(p); c.rotation.set(rx, rot, rz); });
  /* Lili's spring launcher: appears from the GADGETS stall, Blu winds it, it fires, then stays */
  { let p = LAUP.clone().setY(surf9(LAUP)); if (t < 29.6) p = onStall("lili", -0.3, 0.0, 0.53); else if (t < 30.6) p = hands(RL).add(V(0, -0.15, 0)); else if (t < 31.0) p = lerpV(hands(RL).add(V(0, -0.15, 0)), p, ss(seg(t, 30.6, 31.0)));
    LAUNCH.position.copy(p); LAUNCH.rotation.y = MROT + PI / 2; const wind = ss(seg(t, 37.4, 40.0)); const pop = t > FIRE ? Math.exp(-(t - FIRE) * 5) * Math.cos((t - FIRE) * 30) : 0;
    LAUNCH.userData.coil.scale.y = t < FIRE ? 1 - 0.55 * wind : 1 + 0.6 * pop; LAUNCH.userData.crank.rotation.x = -wind * 18; LAUNCH.scale.setScalar(t < 29.6 ? 0.6 : 1); if (t > 52.0) { LAUNCH.position.copy(onStall("lili", -0.3, 0.0, 0.53)); LAUNCH.scale.setScalar(0.6); } }
  /* the cake: dented by the star, then sliced at the party */
  CAKE.scale.set(1, t > SPLAT && t < 52 ? 1 - 0.12 * Math.exp(-(t - SPLAT) * 3) : 1, 1);
  /* rocket rack: rockets leave one by one */
  RACK.userData.rk.forEach((r, i) => { r.visible = t < ROCK + i * 0.8 || t > 160; });
}

/* @@ANIM */
const XP = (rig, f, name, k = 1) => { const m = f.mouthOpen || 0, o = rig.expr(name, k, f); if (m > 0.02) o.mouthOpen = clamp(m + (o.mouthOpen - m) * 0.25); return o; };
function place(c, p) { c.position.set(p.x, p.y, p.z); c.rotation.set(p.sway ? 0 : 0, p.ry || 0, 0); if (p.sway) c.rotateOnWorldAxis(MD, p.sway * 0.9); }
const camPos = () => camera.position.clone();
function baseFace(who, t) { const tk = talkF(who, t); const sp = speaking(t); const target = sp && sp !== who ? headPos(who2c[sp]) : camPos(); return { tk, target }; }
function crouchR(rig, k, lean = 0.3) { rig.P.hips.position.y -= 0.07 * k; rig.P.body.rotation.x += lean * k; for (const l of [rig.P.legL, rig.P.legR]) { if (!l) continue; const u = l.userData; if (u.th) u.th.rotation.x -= 0.6 * k; if (u.sh) u.sh.rotation.x += 1.0 * k; } }
const finishFace = (c, R, f, tg, t, seed) => { const lk = gaze(c, R, tg, 1); f.look = f.look || lk; const sc = saccade(t, seed, 0.1); f.look = [f.look[0] + sc[0], f.look[1] + sc[1]]; R.face(f); };
const lookSpk = (who, t, dflt) => { const s = speaking(t); return s && s !== who ? headPos(who2c[s]) : dflt; };
const clawSetR = (rig, side, upZ, foZ, x = 0) => { const a = side > 0 ? rig.P.clawL : rig.P.clawR; const u = a.userData; a.rotation.set(x, 0, 0); u.up.rotation.z = u.s * upZ; u.fo.rotation.z = u.s * foZ; };
const clawUpR = (rig, side, k, x = 0) => clawSetR(rig, side, lerp(-0.85, 0.15, k), lerp(0.95, 0.25, k), x);
const hold2 = (rig) => { armSet(rig, 1, 1.3, -1.1, 0.4); armSet(rig, -1, 1.3, -1.1, 0.4); };
const reachUp = (rig, t, wob = 0) => { armSet(rig, 1, 2.9 + wob * Math.sin(t * 9), 0.1, 1.2); armSet(rig, -1, 2.9 - wob * Math.sin(t * 9), 0.1, 1.2); };
const sadSlump = (rig, k) => { rig.P.body.rotation.x += 0.18 * k; };
const danceArms = (rig, t, ph) => { const s = Math.sin(t * 6 + ph); armSet(rig, 1, 1.6 + 1.1 * Math.max(0, s), 0.1, 0.8); armSet(rig, -1, 1.6 + 1.1 * Math.max(0, -s), 0.1, 0.8); rig.P.body.rotation.z += 0.12 * s; };
const ST = () => STAR.position.clone();
const FWLOOK = () => My(18, 0, 8.5);
/* recurring series gag: Bob's helmet slides over his eyes ("plonk"), he pushes it back up */
const PLONKS = [PLONK1, PLONK3, 125.9];
let HAT0 = null;
function plonk(t) { if (!HAT0) HAT0 = { y: RB.P.hat.position.y, rx: RB.P.hat.rotation.x, z: RB.P.hat.position.z };
  let k = 0; for (const t0 of PLONKS) if (t > t0 && t < t0 + 2.2) k = Math.max(k, ss(seg(t, t0, t0 + 0.12)) * (1 - ss(seg(t, t0 + 1.6, t0 + 2.0))) + (t < t0 + 0.3 ? 0.15 * Math.sin(seg(t, t0 + 0.12, t0 + 0.3) * PI) : 0));
  RB.P.hat.position.y = HAT0.y - 0.075 * k; RB.P.hat.position.z = HAT0.z + 0.03 * k; RB.P.hat.rotation.x = HAT0.rx + 0.55 * k; { let sp = 0; for (const t0 of PLONKS) if (t > t0 && t < t0 + 1.3) sp = 4 * PI * (1 - Math.pow(1 - (t - t0) / 1.3, 3)); RB.P.hat.userData.spin = sp; } return k; }
function common(who, c, R, tabsW, poseFn, t) { const p = poseFn(t); place(c, p); const sp = tabsW.spd(t); const stacked = stackY(who, t) !== null || (who === "bob" && bobY(t) !== null) || fall3(who, t) !== null;
  R.pose({ t, walk: stacked ? 0 : clamp(sp / 0.9), run: stacked ? 0 : clamp((sp - 1.6) / 1.5), phase: tabsW.ph(t), jump: jumpK(who, t) });
  const { tk, target } = baseFace(who, t); return { tk, tg: target }; }
const inHayW = (t) => (t > LAND1 && t < 27.4) || (t > FALL3 + 0.6 && t < 87.6);
const fwOn = (t) => t > ROCK + 0.5 && t < 151;
function animBob(t) { let { tk, tg } = common("bob", bob, RB, TB, bobPose, t); let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t);
  if (t < 10.4) { tg = lookSpk("bob", t, t < 3 ? hands(RL) : POLETOP()); f = XP(RB, f, "curious", 0.9); }
  if (inW(t, 10.4, CLIMB)) { tg = t < 11.2 ? camPos() : t < 13.4 ? CRPILE[0] : TW.clone().setY(surf9(TW) + 0.6); f = XP(RB, f, "determined", 1); if (t > 11.3) { const inTrip = TRIPS.some((t0) => t > t0 + 0.25 && t < t0 + 1.35); if (inTrip) hold2(RB); } if (t < 11.2) armSet(RB, 1, 2.6, 0.2, 0.8); }
  if (inW(t, CLIMB, FALL1)) { tg = POLETOP(); f = XP(RB, f, t < TOP1 ? "determined" : "nervous", 1); if (t > TOP1) reachUp(RB, t, 0.35); }
  if (inW(t, FALL1, 31)) { tg = lookSpk("bob", t, camPos()); f = XP(RB, f, t < LAND1 ? "fear" : t < 27.4 ? "confused" : "embarrassed", 1); if (t < LAND1) reachUp(RB, t, 0.8); if (inW(t, LAND1, 27.0)) { armSet(RB, 1, 1.0 + 0.3 * Math.sin(t * 7), -0.3, 0.5); armSet(RB, -1, 1.0 - 0.3 * Math.sin(t * 7), -0.3, 0.5); } if (inW(t, 26.0, 26.4)) armSet(RB, 1, 2.8, 0.2, 1.4); }
  if (inW(t, 31, 62.0)) { tg = lookSpk("bob", t, t > FIRE && t < SPLAT ? ST() : t > SPLAT && t < 51 ? CAKETOP() : t > 51 && t < 56 ? camPos() : t > 56 ? headPos(pip) : headPos(lili)); f = XP(RB, f, t < FIRE ? "excited" : t < SPLAT ? "surprise" : t < 51 ? "laugh" : t < 56 ? "sad" : "hopeful", t < 51 && t > SPLAT ? 0.7 : 1); if (inW(t, 51, 56)) sadSlump(RB, 0.6); }
  if (inW(t, 62.0, FALL3)) { tg = t < 68.4 ? camPos() : headPos(pip); f = XP(RB, f, t < 74 ? "determined" : t < 76.4 ? "fear" : t < STARON ? "determined" : "joy", 1); armSet(RB, 1, 2.75, 0.15, 1.3); armSet(RB, -1, 2.75, 0.15, 1.3); crouchR(RB, 0.25 + (t > 74 && t < 76 ? 0.2 : 0), 0.05); }
  if (inW(t, FALL3, 88.6)) { tg = camPos(); f = XP(RB, f, t < PLONK3 ? "surprise" : t < 86.0 ? "confused" : "laugh", 1); if (t > 86.2) { f.mouthOpen = Math.max(f.mouthOpen || 0, 0.35 * Math.max(0, Math.sin(t * 15))); } }
  if (inW(t, 88.6, BCH)) { tg = lookSpk("bob", t, t < DANCE0 ? STAR.position.clone() : t < DANCE1 ? camPos() : CAKETOP()); f = XP(RB, f, "joy", 1); if (danceK(t) > 0.2) danceArms(RB, t, 0.5); }
  if (inW(t, BCH, 145.2)) { tg = lookSpk("bob", t, fwOn(t) ? FWLOOK() : headPos(lili)); f = XP(RB, f, fwOn(t) ? (t > 135.8 && t < 138 ? "laugh" : "awe") : "excited", 1); if (inW(t, 118.8, 120.4)) armSet(RB, 1, 2.0 + 0.4 * Math.floor((t - 118.8) / 0.55) , -0.2, 0.3); if (t > 137 && t < 139) { armSet(RB, 1, 1.5, -0.6, 1.5); } }
  if (t > 145.2) { tg = camPos(); f = XP(RB, f, "joy", 1); if (t < 151.2) { waveArm(RB, 1, t); if (t > 147.8 && t < 149) reachUp(RB, t, 0.1); } }
  finishFace(bob, RB, f, tg, t, 1); const pk = plonk(t); if (pk > 0.5) { f.open = 1; } RB.secondary(t, bobPose); if (pk > 0.6 && t % 2.2 > 1.2) armSet(RB, 1, 2.3, -0.4, 1.6); }
function animLili(t) { let { tk, tg } = common("lili", lili, RL, TL, liliPose, t); let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  if (t < 10.4) { tg = t < 3 ? POLETOP() : lookSpk("lili", t, camPos()); f = XP(RL, f, t < 2.6 ? "determined" : "disappointed", 1); if (t < 3.6) reachUp(RL, t, t < 2.6 ? 0.2 : 0); }
  if (inW(t, 10.4, 29.4)) { tg = lookSpk("lili", t, t < CLIMB ? headPos(bob) : t < LAND1 ? headPos(bob) : headPos(bob)); f = XP(RL, f, t < TOP1 ? "curious" : t < LAND1 ? "fear" : t < 27.4 ? "laugh" : "think", t > LAND1 && t < 27.4 ? 0.6 : 1); if (inW(t, FALL1, LAND1 + 0.3)) { armSet(RL, 1, 2.4, -0.6, 0.6); armSet(RL, -1, 2.4, -0.6, 0.6); } if (t > 28.2) armSet(RL, 1, 1.5, -0.9, 1.7); }
  if (inW(t, 29.4, 62.0)) { tg = lookSpk("lili", t, t < 37 ? LAUNCH.position.clone() : t < FIRE ? camPos() : t < SPLAT ? ST() : t < 51 ? CAKETOP() : t < 56 ? camPos() : headPos(pip)); f = XP(RL, f, t < 37 ? "proud" : t < FIRE ? "excited" : t < SPLAT ? "surprise" : t < 51 ? "embarrassed" : t < 56 ? "sad" : "hopeful", 1); f.sparkle = t > 31.6 && t < 37 ? 1 : 0;
    if (inW(t, 29.6, 31.0)) hold2(RL); if (inW(t, 31.6, 33.6)) { armSet(RL, 1, 2.0, -0.4, 0.4); } if (inW(t, 33.6, 34.2)) hold2(RL); if (inW(t, 40.0, 41.8)) armSet(RL, 1, 2.6, 0.1, 0.2 + 0.6 * Math.floor((t - 40) / 0.6) % 2); if (inW(t, 51, 56)) sadSlump(RL, 0.5); if (inW(t, 58.4, 60.2)) armSet(RL, 1, 2.0, -0.3, 0.4); }
  if (inW(t, 62.0, FALL3)) { tg = t < STACK[2] ? headPos(nana) : t < STACK[3] + 0.6 ? camPos() : headPos(pip); f = XP(RL, f, t < 70 ? "excited" : t < STARON ? "nervous" : "joy", 1); if (t > STACK[2] + 0.4) { armSet(RL, 1, 2.75, 0.1, 1.2); armSet(RL, -1, 2.75, 0.1, 1.2); } }
  if (inW(t, FALL3, 88.6)) { tg = camPos(); f = XP(RL, f, t < 84.4 ? "surprise" : "laugh", 1); }
  if (inW(t, 88.6, BCH)) { tg = lookSpk("lili", t, camPos()); f = XP(RL, f, "joy", 1); if (danceK(t) > 0.2) danceArms(RL, t, 1.2); }
  if (inW(t, BCH, 145.2)) { tg = lookSpk("lili", t, fwOn(t) ? FWLOOK() : RACK.position.clone()); f = XP(RL, f, fwOn(t) ? "awe" : "excited", 1); f.sparkle = fwOn(t) ? 1 : 0; if (inW(t, 115.6, 118.6)) armSet(RL, 1, 1.8, -0.5, 0.3); if (t > 141 && t < 144) armSet(RL, 1, 1.4, -0.8, 1.6); }
  if (t > 145.2) { tg = camPos(); f = XP(RL, f, "excited", 1); f.sparkle = 1; if (t < 151.2) { reachUp(RL, t, 0.15); } }
  finishFace(lili, RL, f, tg, t, 2); RL.secondary(t, liliPose); }
const munch = (f, t, k = 1) => { f.mouthOpen = Math.max(f.mouthOpen || 0, k * 0.35 * Math.max(0, Math.sin(t * 13))); };
function animKlik(t) { let { tk, tg } = common("klik", klik, RK, TK, klikPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) };
  const snack = !tk.mouthOpen && !speaking(t);   /* Klik the greedy one: munches whenever he is quiet */
  if (t < 31) { tg = lookSpk("klik", t, t < 3 ? hands(RL) : t < CLIMB ? headPos(bob) : headPos(bob)); f = XP(RK, f, t < 19.4 ? "joy" : t < LAND1 ? "fear" : "laugh", 1); if (snack && t < 19 && t > 4) { munch(f, t); clawUp(1, 0.6, 0.2); } if (inW(t, 19.8, 22)) { clawUp(1, 1, 0.3 * Math.sin(t * 9)); clawUp(-1, 1, -0.3 * Math.sin(t * 9)); } }
  if (inW(t, 31, 62.0)) { tg = lookSpk("klik", t, t > FIRE && t < SPLAT ? ST() : t > SPLAT && t < 52 ? CAKETOP() : headPos(lili)); f = XP(RK, f, t < FIRE ? "curious" : t < SPLAT ? "surprise" : t < 49.6 ? "excited" : t < 52 ? "embarrassed" : t < 56 ? "sad" : "hopeful", 1); if (t > 46.4 && t < 49.6) { f.sparkle = 1; munch(f, t, 0.7); clawUp(1, 0.9, 0.2); clawUp(-1, 0.9, -0.2); } if (snack && t > 52 && t < 56) munch(f, t, 0.4); }
  if (inW(t, 62.0, FALL3)) { tg = t < 67 ? headPos(nana) : headPos(pip); f = XP(RK, f, t < 74 ? "joy" : t < 76.4 ? "fear" : t < STARON ? "nervous" : "excited", 1); clawUp(1, 0.4, 0.1); clawUp(-1, 0.4, -0.1); if (t > 80.4) { clawUp(1, 1, 0.4 * Math.sin(t * 10)); clawUp(-1, 1, -0.4 * Math.sin(t * 10)); } }
  if (inW(t, FALL3, 88.6)) { tg = camPos(); f = XP(RK, f, t < 84.4 ? "surprise" : "laugh", 1); }
  if (inW(t, 88.6, BCH)) { tg = lookSpk("klik", t, t < DANCE1 ? camPos() : CAKETOP()); f = XP(RK, f, t < DANCE1 ? "joy" : t < 109 ? "excited" : "joy", 1); if (danceK(t) > 0.2) { klik.rotation.y += 0.5 * Math.sin(t * 6); clawUp(1, 1, 0.4 * Math.sin(t * 9)); clawUp(-1, 1, -0.4 * Math.sin(t * 9)); } if (t > 109.6) { munch(f, t); clawUp(1, 0.8, 0.2); f.sparkle = 1; } }
  if (inW(t, BCH, 145.2)) { tg = lookSpk("klik", t, fwOn(t) ? FWLOOK() : headPos(lili)); f = XP(RK, f, fwOn(t) ? "awe" : "excited", 1); if (t > 122.2 && t < 124.4) { clawUp(1, 1, 0.3); clawUp(-1, 1, -0.3); f.mouthOpen = Math.max(f.mouthOpen || 0, 0.6); } if (snack && t > 126 && t < 144) munch(f, t, 0.3); }
  if (t > 145.2) { tg = camPos(); clawUp(1, 1, 0.4 * Math.sin(t * 10)); clawUp(-1, 1, -0.4 * Math.sin(t * 10)); f = XP(RK, f, "joy", 1); }
  finishFace(klik, RK, f, tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { let { tk, tg } = common("pip", pip, RP, TP, pipPose, t); let f = { smile: 0.7, happy: 0.2, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6); let bristle = 0;
  if (t < 56.0) { tg = lookSpk("pip", t, t < 3 ? hands(RL) : t < LAND1 && t > CLIMB ? headPos(bob) : t > FIRE && t < SPLAT ? ST() : camPos()); f = XP(RP, f, t < CLIMB ? "shy" : t < LAND1 ? "fear" : t < 31 ? "embarrassed" : t < FIRE ? "shy" : t < SPLAT ? "surprise" : t < 51 ? "embarrassed" : "sad", 1); if (inW(t, FALL1, 25) || inW(t, 41.8, 43.2)) bristle = 0.8; if (t > 51) sadSlump(RP, 0.5); }
  if (inW(t, 56.0, 62.6)) { tg = t < 58.4 ? headPos(lili) : camPos(); f = XP(RP, f, t < 58.4 ? "shy" : t < 60.4 ? "nervous" : "hopeful", 1); if (t < 58.4) { armSet(RP, 1, 0.6, -0.9, 1.4); bristle = 0.3; } if (t > 60.4) { armSet(RP, 1, 2.0, -0.3, 0.6); f.sparkle = 1; } }
  if (inW(t, 62.6, FALL3)) { tg = t < STACK[3] + 0.8 ? camPos() : t < 72 ? POLETOP() : t < 76.4 ? camPos() : POLETOP(); f = XP(RP, f, t < 70 ? "determined" : t < 76.4 ? "fear" : t < STARON ? "determined" : "proud", 1); if (t > 72.8 && t < 76.4) bristle = 0.7;
    if (t > STACK[3] + 0.8) { const wob = t > 72.8 && t < 76.4 ? 0.25 : 0.05; reachUp(RP, t, wob); } else if (t > 62.6) hold2(RP); if (t > STARON + 0.6) { armSet(RP, 1, 2.9, 0.1, 1.2); armSet(RP, -1, 2.9, 0.1, 1.2); f.sparkle = 1; } }
  if (inW(t, FALL3, 88.6)) { tg = camPos(); f = XP(RP, f, t < 84.4 ? "surprise" : "laugh", 1); bristle = t < 84.4 ? 0.8 : 0; }
  if (inW(t, 88.6, BCH)) { tg = lookSpk("pip", t, camPos()); f = XP(RP, f, t < DANCE0 ? "shy" : "joy", 1); if (danceK(t) > 0.2) danceArms(RP, t, 2.0); }
  if (inW(t, BCH, 145.2)) { tg = lookSpk("pip", t, t < 115.4 ? camPos() : fwOn(t) ? FWLOOK() : headPos(lili)); f = XP(RP, f, t < 115.4 ? "touched" : fwOn(t) ? (t > 133 && t < 136 ? "laugh" : "awe") : "joy", 1); if (t < 115.4) f.sparkle = 1; if (t > 133 && t < 135.4) armSet(RP, 1, 2.4, -0.3, 0.4); if (inW(t, 122.2, 123.2)) bristle = 0.6; }
  if (t > 145.2) { tg = camPos(); f = XP(RP, f, "joy", 1); if (t < 151.2) waveArm(RP, 1, t, 0.8); }
  finishFace(pip, RP, f, tg, t, 4); RP.curl(0, bristle); RP.secondary(t, pipPose); }
function animNana(t) { let { tk, tg } = common("nana", nana, RN, TN, nanaPose, t); let f = { smile: 0.9, happy: 0.3, ...tk, open: blinkAt(t, 5) }; talkArms(RN, "nana", t);
  if (t < 31) { tg = lookSpk("nana", t, t < 8.4 ? POLETOP() : t > CLIMB && t < 27.4 ? headPos(bob) : camPos()); f = XP(RN, f, t < 10.4 ? "hopeful" : t < TOP1 ? "nervous" : t < LAND1 ? "fear" : "touched", 1); if (inW(t, 6.4, 9.6)) armSet(RN, -1, 2.2, -0.3, 0.6); if (inW(t, FALL1, 25.6)) { armSet(RN, 1, 2.6, 0.2, 1.4); armSet(RN, -1, 2.6, 0.2, 1.4); } }
  if (inW(t, 31, 62.0)) { tg = lookSpk("nana", t, t > FIRE && t < SPLAT ? ST() : t > SPLAT && t < 50 ? CAKETOP() : t > 51 && t < 56 ? camPos() : headPos(pip)); f = XP(RN, f, t < FIRE ? "curious" : t < SPLAT ? "surprise" : t < 47.4 ? "fear" : t < 49.6 ? "surprise" : t < 52 ? "think" : t < 56 ? "sad" : "hopeful", 1);
    if (inW(t, 45.2, 47.2)) { armSet(RN, 1, 2.7, 0.2, 1.5); armSet(RN, -1, 2.7, 0.2, 1.5); } if (inW(t, 49.6, 50.4)) armSet(RN, 1, 2.0 + 0.3 * Math.sin(t * 16), -0.3, 0.2); if (inW(t, 50.4, 62.2)) armSet(RN, 1, 1.5, -0.8, 0.4); }
  if (inW(t, 62.0, FALL3)) { tg = t < STACK[1] ? headPos(bob) : headPos(pip); f = XP(RN, f, t < 74 ? "joy" : t < 76.4 ? "fear" : t < STARON ? "hopeful" : "joy", 1); if (inW(t, 63.6, 64.4)) armSet(RN, 1, 2.4, -0.2, 0.4); if (t > STACK[1] + 0.4) { armSet(RN, 1, 2.75, 0.1, 1.2); armSet(RN, -1, 2.75, 0.1, 1.2); } }
  if (inW(t, FALL3, 88.6)) { tg = camPos(); f = XP(RN, f, t < 84.4 ? "surprise" : "laugh", 1); }
  if (inW(t, 88.6, BCH)) { tg = lookSpk("nana", t, t < DANCE1 ? camPos() : headPos(klik)); f = XP(RN, f, "joy", 1); if (inW(t, 90.4, 92.4)) { armSet(RN, 1, 2.8, 0.1, 1.2); armSet(RN, -1, 2.8, 0.1, 1.2); } if (danceK(t) > 0.2) danceArms(RN, t, 2.8); if (inW(t, 109, 111)) armSet(RN, 1, 1.6, -0.7, 0.3); }
  if (inW(t, BCH, 145.2)) { tg = lookSpk("nana", t, fwOn(t) ? FWLOOK() : headPos(lili)); f = XP(RN, f, fwOn(t) ? (t > 126 && t < 128.4 ? "touched" : "awe") : "joy", 1); if (inW(t, 126.0, 128.0)) { armSet(RN, 1, 1.6, -0.6, 1.6); armSet(RN, -1, 1.6, -0.6, 1.6); } }
  if (t > 145.2) { tg = camPos(); f = XP(RN, f, t > 151.4 ? "hopeful" : "joy", 1); if (t < 151.2) waveArm(RN, 1, t + 0.2); else armSet(RN, 1, 1.5, -0.7, 1.5); }
  (RN.P.ears || []).forEach((e) => { const sp = TN.spd(t); const bounce = jumpK("nana", t) >= 0 ? 0.3 * Math.sin(jumpK("nana", t) * PI * 2) : 0; e.rotation.z = -e.userData.s * 0.18 + 0.07 * Math.sin(t * 3 + e.userData.s) + 0.12 * Math.sin(t * 9) * clamp(sp / 1.5); e.rotation.x = -0.15 - 0.12 * clamp(sp / 1.5) + bounce; });
  finishFace(nana, RN, f, tg, t, 5); RN.secondary(t, nanaPose); }
function animBlu(t) { let { tk, tg } = common("blu", blu, RU, TU, bluPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 6) };
  if (t < 35.4) { tg = lookSpk("blu", t, t < 3 ? hands(RL) : t > CLIMB && t < 27.4 ? headPos(bob) : camPos()); f = XP(RU, f, t < TOP1 ? "joy" : t < LAND1 ? "fear" : "laugh", 1); }
  if (inW(t, 35.4, 62.0)) { tg = lookSpk("blu", t, t < 41 ? LAUNCH.position.clone() : t < SPLAT ? ST() : t < 51 ? CAKETOP() : camPos()); f = XP(RU, f, t < 39.2 ? "determined" : t < 39.8 ? "surprise" : t < FIRE ? "excited" : t < SPLAT ? "surprise" : t < 51 ? "embarrassed" : t < 56 ? "sad" : "hopeful", 1);
    if (inW(t, 37.4, 40.0)) { clawUpR(RU, 1, 0.5 + 0.3 * Math.sin(t * 12), 0.2); clawUpR(RU, -1, 0.5 - 0.3 * Math.sin(t * 12), 0.2); } if (inW(t, 39.2, 39.8)) blu.rotation.z = 0.35 * Math.sin(seg(t, 39.2, 39.8) * PI); }
  if (inW(t, 62.0, FALL3)) { tg = t < 74 ? headPos(pip) : t < 76 ? camPos() : headPos(pip); f = XP(RU, f, t < 74 ? "joy" : t < 76.4 ? "embarrassed" : t < STARON ? "nervous" : "excited", 1); clawUpR(RU, 1, 0.4, 0.1); clawUpR(RU, -1, 0.4, -0.1); if (inW(t, 73.8, 74.6)) blu.rotation.z = 0.4 * Math.sin(seg(t, 73.8, 74.6) * PI); if (t > 80.4) { clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 10)); clawUpR(RU, -1, 1, -0.4 * Math.sin(t * 10)); } }
  if (inW(t, FALL3, 88.6)) { tg = camPos(); f = XP(RU, f, t < 84.4 ? "surprise" : "laugh", 1); }
  if (inW(t, 88.6, BCH)) { tg = lookSpk("blu", t, camPos()); f = XP(RU, f, "joy", 1); if (inW(t, 95.0, 96.4)) { clawUpR(RU, 1, 1, 0.3); clawUpR(RU, -1, 1, -0.3); } if (danceK(t) > 0.2) { blu.rotation.y -= 0.5 * Math.sin(t * 6); clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 9)); clawUpR(RU, -1, 1, -0.4 * Math.sin(t * 9)); if (inW(t, 100.2, 100.9)) blu.rotation.z = 0.4 * Math.sin(seg(t, 100.2, 100.9) * PI); } }
  if (inW(t, BCH, 145.2)) { tg = lookSpk("blu", t, fwOn(t) ? FWLOOK() : headPos(lili)); f = XP(RU, f, fwOn(t) ? "awe" : "excited", 1); if (inW(t, 129.4, 131.6)) { clawUpR(RU, 1, 1, 0.3 * Math.sin(t * 9)); clawUpR(RU, -1, 1, -0.3 * Math.sin(t * 9)); } }
  if (t > 145.2) { tg = camPos(); clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 10)); clawUpR(RU, -1, 1, -0.4 * Math.sin(t * 10)); f = XP(RU, f, "joy", 1); }
  finishFace(blu, RU, f, tg, t, 6); RU.secondary(t, bluPose); }

/* @@PARTICLES */
let confettiAt = []; let confettiCenter = [];
burst(LAND1, inHay(0.1).setY(surf9(inHay(0)) + 0.35), "#f0d060", 18, 1.0, 0.03, 0.8, 1.0, 3);
burst(FALL1 + 0.7, M_(-3.3, -1.3).setY(surf9(TW) + 0.05), "#e3d6b4", 10, 0.8, 0.025, 0.45, 0.35, 2);
burst(SPLAT, M_(-4.6, -1.8).setY(surf9(CAKEP) + 0.85), "#fff4f0", 20, 0.9, 0.03, 0.6, 1.0, 4);
burst(STARON + 0.1, POLETOP(), "#ffe86a", 30, 1.4, 0.03, 1.0, 1.0, 1);
burst(FALL3 + 0.8, inHay(0).setY(surf9(inHay(0)) + 0.4), "#f0d060", 26, 1.2, 0.03, 0.9, 1.0, 3);
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { if (t0 > STACK[0] && t0 < FALL3) return; const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#e3d6b4", 8, 0.8, 0.025, 0.45, 0.35, 2); });
/* fireworks program (EP10 upgrade) */
{ const R0 = () => RACK.localToWorld(V(0, 0.3, 0)); const face = Mp(-10, 0).sub(Mp(0, 0)).normalize(); const S = (t0, a, b, h, o) => FW.shell(t0, RACK.position.clone().add(V(0, 0.35, 0)), My(15 + (a - 22) * 0.8, b, h * 0.72), { face, ...o, size: (o.size || 3) * 1.6 });
  S(ROCK, 24, -4, 10, { color: "#ffd84a", color2: "#ff8a3a", shape: "sphere", size: 3.2, rise: 1.1 });
  S(ROCK + 0.8, 26, 5, 12, { color: "#5ad0ff", color2: "#ffffff", shape: "ring", size: 3.6, rise: 1.2 });
  S(ROCK + 1.6, 22, 0, 14, { color: "#ff5aa0", color2: "#ffd0f0", shape: "crackle", size: 3.4, rise: 1.3 });
  S(ROCK + 2.4, 27, -7, 11, { color: "#ffcf6a", shape: "willow", size: 3.0, rise: 1.2 });
  S(ROCK + 3.2, 25, 7, 13, { color: "#7ae05a", color2: "#ffff9a", shape: "sphere", size: 3.4, rise: 1.3 });
  S(124.0, 24, 0, 12, { color: "#ff4a7a", color2: "#ff9ac0", shape: "heart", size: 3.8, rise: 1.2, n: 180 });
  S(127.6, 26, -3, 13, { color: "#ffd84a", color2: "#fff4c0", shape: "star", size: 4.2, rise: 1.2, n: 200 });
  S(131.4, 24, 2, 12, { color: "#ffc83a", color2: "#ff8a2a", shape: "helmet", size: 4.0, rise: 1.2, n: 200 });
  [[137.0, 24, -6, 11, "#ff5a5a", "sphere"], [137.4, 26, 6, 13, "#5ad0ff", "ring"], [137.9, 23, 0, 15, "#ffd84a", "crackle"], [138.5, 27, -2, 12, "#c07aff", "sphere"], [139.0, 25, 4, 10, "#7ae05a", "willow"],
   [139.4, 24, -8, 14, "#ff9a3a", "sphere"], [139.9, 26, 8, 12, "#ff5aa0", "ring"], [140.4, 22, -3, 13, "#ffffff", "crackle"], [141.0, 25, 1, 16, "#ffd84a", "willow"], [141.5, 27, -6, 11, "#5ad0ff", "sphere"],
   [142.0, 24, 5, 14, "#ff4a7a", "sphere"], [142.4, 26, -1, 12, "#7ae05a", "ring"], [142.9, 23, 7, 13, "#c07aff", "crackle"], [143.4, 25, -4, 15, "#ffd84a", "sphere"], [143.8, 24, 3, 17, "#ffffff", "willow"]]
    .forEach(([t0, a, b, h, c, sh]) => S(t0, a, b, h, { color: c, color2: "#ffffff", shape: sh, size: 3.2 + hash(t0) * 0.8, rise: 1.0 + hash(t0 * 3) * 0.4 }));
  /* finale behind the group (over the meadow) for the closing group shot */
  [[145.0, -7, -2, 9, "#ffd84a", "star"], [145.8, -8, 3, 10, "#ff4a7a", "heart"], [146.8, -9, -5, 11, "#5ad0ff", "sphere"], [147.6, -8, 5, 9, "#7ae05a", "crackle"], [148.4, -9, 0, 12, "#ff9a3a", "willow"], [149.4, -7, -4, 10, "#c07aff", "ring"], [150.2, -8, 2, 11, "#ffffff", "sphere"]]
    .forEach(([t0, a, b, h, c, sh]) => S(t0, 22 + (-a - 7) * 1.5, b, h + 3, { color: c, color2: "#ffffff", shape: sh, size: 3.4, rise: 1.0 }));
  FW.confetti(STARON + 0.2, POLETOP().add(V(0, -0.6, 0)), { n: 180, spread: 1.6, height: 0.8 }); FW.confs[0].floor = surf9(POLEV) + 0.01;
  FW.confetti(148.1, My(3.4, 0, 0.6), { n: 180, spread: 2.2, height: 2.2 }); FW.confs[1].floor = surf9(M_(3.4, 0)) + 0.01; }

/* @@SHOTS */
const CM = (a, b, h, la, lb, lh, fov = 34) => C(My(a, b, h), My(la, lb, lh), fov);
const CW = (p, l, fov) => C(p, l, fov);
const MVm = (A, B, fov, e) => (u, t, d) => { const k = (CINE.ease[e || "io"])(Math.min(1, u / d)); return C(lerpV(My(A[0], A[1], A[2]), My(B[0], B[1], B[2]), k), lerpV(My(A[3], A[4], A[5]), My(B[3], B[4], B[5]), k), fov); };
const faceC = (c, d, h, lh, fov = 30, side = 0) => () => { /* close-up in front of a character (along its facing), slight side offset */ const ry = c.rotation.y; const f = V(Math.sin(ry), 0, Math.cos(ry)); const s = V(f.z, 0, -f.x);
  const hp = headPos(c); const p = hp.clone().addScaledVector(f, d * 1.9).addScaledVector(s, side * 1.6); p.y = c.position.y + h; return CW(p, V(hp.x, c.position.y + lh, hp.z), fov); };
const SHOTS = [
  [0, () => CM(-2.3, -0.9, 0.8, -3.3, -0.05, 0.85, 40)],
  [1.6, MVm([-1.9, 0.35, 0.4, -3.2, 0, 1.0], [-1.9, 0.35, 0.4, -3.0, 0, 3.0], 52)],
  [LOGO0, MVm([-0.9, 3.2, 2.4, -3.4, 0, 0.9], [-1.2, 2.8, 2.2, -3.4, 0, 0.9], 50, "out")],
  [LOGO0 + 3.0, faceC(lili, 0.75, 0.62, 0.6, 32, 0.15)],
  [6.2, faceC(nana, 0.85, 0.65, 0.66, 32, -0.45)],
  [10.2, faceC(bob, 0.8, 0.6, 0.6, 30, 0.12)],
  [11.4, MVm([-1.0, -0.4, 0.9, -2.4, -1.4, 0.4], [-1.1, -0.2, 0.95, -2.6, -1.1, 0.5], 46)],
  [19.2, () => CM(-1.2, -0.3, 1.5, -3.0, -0.5, 1.4, 44)],
  [21.4, () => { const hp = headPos(bob); return CW(My(-1.9, -0.75, 1.9), hp, 30); }],
  [23.0, () => CM(-1.3, -0.4, 1.1, -3.2, -1.0, 0.6, 46)],
  [24.6, () => { const hp = headPos(bob); return CW(My(-2.25, -0.85, 0.75), hp, 32); }],
  [27.4, () => CM(-1.4, 0.5, 0.75, -3.6, 0.3, 0.55, 40)],
  [31.4, faceC(lili, 0.9, 0.6, 0.62, 32, 0.25)],
  [36.6, () => CM(-1.5, -0.6, 0.55, -2.6, -0.35, 0.3, 36)],
  [39.9, faceC(lili, 0.85, 0.62, 0.62, 30, -0.2)],
  [41.6, () => CM(-0.8, 0.6, 1.0, -3.0, -0.4, 1.9, 54)],
  [43.4, () => CW(My(-3.3, -0.2, 0.9), ST(), 44)],
  [44.8, () => CM(-3.4, -0.6, 0.95, -4.6, -1.8, 0.65, 40)],
  [47.0, () => CM(-3.1, -1.55, 0.6, -4.2, -1.75, 0.4, 34)],
  [49.4, () => CM(-3.6, -0.9, 0.75, -4.85, -1.3, 0.7, 32)],
  [51.0, () => CM(-1.3, 0.2, 0.9, -3.8, 0.3, 0.5, 42)],
  [55.8, faceC(pip, 0.7, 0.45, 0.42, 30, 0.1)],
  [58.2, faceC(lili, 0.8, 0.62, 0.62, 32, 0.25)],
  [60.2, faceC(pip, 0.75, 0.45, 0.42, 30, -0.15)],
  [62.4, MVm([-0.9, 0.5, 1.0, -2.9, 0, 0.9], [-1.0, 0.45, 1.4, -2.9, 0, 1.6], 48)],
  [68.2, MVm([-0.8, 0.35, 1.6, -2.75, 0, 2.2], [-0.9, 0.3, 1.9, -2.75, 0, 2.6], 48)],
  [70.0, () => { const hp = headPos(lili); return CW(My(-1.3, 0.45, 2.0), hp, 30); }],
  [72.8, () => { const hp = headPos(pip); return CW(My(-1.4, -0.35, 2.7), hp, 28); }],
  [74.0, () => CM(-0.9, -0.8, 0.5, -2.75, 0, 0.6, 42)],
  [76.2, () => { const hp = headPos(bob); return CW(My(-1.6, 0.35, 0.85), hp, 30); }],
  [78.0, () => CW(My(-1.3, -0.45, 3.3), POLETOP().add(V(0, -0.2, 0)), 34)],
  [80.4, () => { const hp = headPos(pip); return CW(My(-1.5, 0.3, 2.9), hp, 30); }],
  [82.2, () => CM(-0.9, 0.2, 1.5, -3.2, -0.3, 1.2, 50)],
  [84.0, () => CM(-2.0, -1.4, 0.75, -3.3, -1.35, 0.35, 40)],
  [85.6, () => { const hp = headPos(bob); return CW(My(-2.1, -1.0, 0.65), hp, 32); }],
  [88.0, MVm([-6.5, 0.6, 1.4, -2.0, 0, 1.6], [-6.0, 0.4, 1.3, -2.0, 0, 1.8], 46)],
  [90.2, faceC(nana, 0.85, 0.65, 0.66, 32, -0.45)],
  [92.6, () => CW(My(-1.6, 0.4, 2.2), POLETOP().add(V(0, -0.8, 0)), 46)],
  [94.8, () => CM(-2.6, -0.7, 0.55, -3.95, -1.05, 0.4, 32)],
  [96.4, (u, t, d) => { const a = 0.3 * (t - 96.4); return CW(My(-3.0 - 3.2 * Math.cos(a), 3.2 * Math.sin(a), 1.2), My(-3.0, 0, 0.6), 46); }],
  [101.0, () => CM(-0.6, 0.3, 1.0, -3.0, 0, 0.5, 40)],
  [103.4, (u, t, d) => { const a = -0.25 * (t - 103.4) + 1.2; return CW(My(-3.0 - 2.4 * Math.cos(a), 2.4 * Math.sin(a), 0.7), My(-3.0, 0, 0.5), 44); }],
  [106.2, () => CM(-3.1, -1.55, 0.6, -4.2, -1.75, 0.4, 34)],
  [108.8, () => CM(-3.2, -1.7, 1.0, -4.6, -1.7, 0.6, 40)],
  [BCH, faceC(pip, 0.7, 0.45, 0.42, 30, 0.15)],
  [115.4, () => CW(My(2.0, -2.2, 0.7), headPos(lili), 34)],
  [118.6, () => CM(4.7, 1.4, 0.7, 3.35, 0.95, 0.6, 30)],
  [120.0, MVm([0.7, 0.2, 0.55, 18, 0, 7.5], [0.9, 0.2, 0.55, 18, 0, 8.5], 52)],
  [122.2, faceC(klik, 0.8, 0.5, 0.5, 32, 0.2)],
  [124.0, MVm([1.5, -1.3, 0.7, 18, 1, 8], [1.7, -1.2, 0.7, 18, 1, 9], 50)],
  [126.0, faceC(nana, 0.8, 0.7, 0.75, 32, -0.2)],
  [128.4, MVm([1.0, 0.2, 0.5, 19, -3, 8.5], [1.2, 0.2, 0.5, 19, -3, 9.5], 52)],
  [129.6, faceC(blu, 0.8, 0.55, 0.45, 32, 0.2)],
  [132.0, MVm([1.3, 0.8, 0.6, 18, 2, 8.5], [1.5, 0.8, 0.6, 18, 2, 9.5], 50)],
  [133.4, faceC(pip, 0.7, 0.5, 0.48, 30, 0.15)],
  [135.8, faceC(bob, 0.8, 0.62, 0.62, 30, -0.15)],
  [138.0, MVm([0.9, 0.1, 0.5, 18, 0, 8.5], [1.4, 0.1, 0.6, 18, 0, 9.5], 56)],
  [140.8, faceC(lili, 0.85, 0.65, 0.66, 32, 0.25)],
  [143.4, () => CM(1.7, 0.1, 0.7, 3.4, 0, 0.6, 56)],
  [145.4, MVm([1.5, 0.2, 0.7, 3.4, 0, 1.0], [1.8, 0.15, 0.7, 3.4, 0, 1.15], 58)],
  [151.2, faceC(nana, 0.8, 0.68, 0.7, 30, 0.1)],
  [ENDC, (u) => CM(1.6, 0.2, 0.9 + u * 0.05, 8, 0, 2.6, 56)],
];
SHOTS.forEach((s, i) => { const f = s[1], d = (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : DUR) - s[0]; s[1] = (u, t) => f(u, t, d); });
/* @@OVERLAY */
SPEAK_COL.pip = "#e0a870"; SPEAK_COL.nana = "#ff9ab8"; SPEAK_COL.blu = "#5aa8ff";
function overlay(t) { const g = g2, s = W / 1920;
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(FALL1 + 0.6, "CRASH!", M_(-3.1, -0.9).setY(1.0), "#ff8a5a", 0.1, 100);
  pop(PLONK1, "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", -0.08, 80);
  pop(FIRE, "BOING!", LAUP.clone().setY(1.0), "#7ae05a", -0.06, 90);
  pop(SPLAT, "SPLAT!", M_(-4.6, -1.8).setY(1.2), "#ff9ab8", 0.08, 100);
  pop(PLONK3, "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", 0.08, 80);
  if (t > LOGO0 && t < LOGO0 + 3.0) { g.save(); g.globalAlpha = seg(t, LOGO0 + 1.0, LOGO0 + 1.3) * (1 - seg(t, LOGO0 + 2.5, LOGO0 + 2.9)); text(g, "Episode 10:  Island Festival", W / 2, H * 0.68, 60 * s, "#ffd890", { sc: back(seg(t, LOGO0 + 1.0, LOGO0 + 1.3)) }); g.restore(); }
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "Next time: Nana's Bakery!", W / 2, H * 0.64, 70 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "Together we reach the stars!", W / 2, H * 0.75, 48 * s, "#ffd890"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp10.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

/* @@RENDER */
let T_NOW = 0;
function renderAt(t) { T_NOW = t;
  const sh = shot(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  animBob(t); animLili(t); animKlik(t); animPip(t); animNana(t); animBlu(t); setProps(t); WV.update(t); setParticles(t);
  WV.clouds.forEach((c, i) => { c.position.x = c.userData.x0 + Math.sin(t * 0.02 + i) * 6 + t * 0.08; });
  const s2 = shot(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); LOOKC = s2.look.clone();
  NK.update(t, { dusk: duskK(t), night: nightK(t) }, camera, sh.look); NK.setWindows(Math.max(duskK(t) * 0.8, nightK(t))); FF.update(t, nightK(t), groundH); FF2.update(t, nightK(t), groundH); WD.update(t, windK(t), camera); TUFT8.visible = true;
  FW.update(t, camera, H);
  const far = sh.pos.distanceTo(sh.look) > 25; WV.focus(far ? sh.look.clone() : sh.look); WV.sun.shadow.camera.left = WV.sun.shadow.camera.bottom = far ? -40 : -9; WV.sun.shadow.camera.right = WV.sun.shadow.camera.top = far ? 40 : 9; WV.sun.shadow.camera.updateProjectionMatrix();
  const ap = s2.fov <= 30 ? 0.03 : s2.fov <= 36 ? 0.022 : s2.fov <= 44 ? 0.012 : 0.005;
  const LT = t > LOGO0 && t < LOGO0 + 3.0;
  CINE.render(scene, camera, { focus: CINE.focusOn(camera, s2.look), aperture: LT || fwOn(t) && s2.fov > 44 ? 0 : ap, maxBlur: 0.012 });
  if (LOGO && (LT || t > ENDC)) { const lt = LT ? t - LOGO0 : t - ENDC; const a = LT ? 1 - ss(seg(t, LOGO0 + 2.4, LOGO0 + 3.0)) : 1; LOGO.update(lt, a, t > ENDC ? seg(t, ENDC, ENDC + 0.5) : 0.25 * Math.min(seg(t, LOGO0, LOGO0 + 0.4), 1 - seg(t, LOGO0 + 2.4, LOGO0 + 3.0))); LOGO.camera.aspect = W / H; LOGO.camera.updateProjectionMatrix();
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(LOGO.scene, LOGO.camera); renderer.autoClear = true; }
  g2.filter = "saturate(1.15) contrast(1.05)"; g2.drawImage(renderer.domElement, 0, 0); g2.filter = "none";
  const vg = g2.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, H * 1.05); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, `rgba(20,10,40,${0.25 + 0.1 * duskK(t) + 0.1 * nightK(t)})`); g2.fillStyle = vg; g2.fillRect(0, 0, W, H);
  overlay(t);
}
window.renderAt = renderAt; window.DUR = DUR; window.__D = { groundH, WV, Hp, scene, bob, lili, klik, pip, nana, blu, camera, SB, Mp, toM, FW, STAR };
const projX = (p) => { p.project(camera); return p.z < 1 && Math.abs(p.x) < 1.15 ? p.x : null; };
window.panAt = (w, t) => { renderAt(t); return projX(headPos(who2c[w])); };
window.panPt = (a, b, h, t) => { renderAt(t); return projX(My(a, b, h)); };
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
