/* @@MOTION */
function surfaceY(p) { const g = groundH(p.x, p.z); const q = toH(p); if (Math.abs(q.x) < 1.45 && Math.abs(q.z) < 1.25) return Math.max(g, HY);
  if (Math.abs(q.x) < 0.55 && q.z >= 1.3 && q.z < 1.3 + 2 * RUN) { const i = Math.floor((q.z - 1.3) / RUN); return Math.max(g, HY - 0.06 - RISE * (i + 1)); } return g; }
const H_ = (x, z) => Hp(x, z);
const CAMF = H_(-1.6, 9), CAMB = H_(-1.6, -9), WMC = H_(-1.75, -2.85), BASKP = H_(-2.35, -2.85), TOWERP = H_(-1.48, -3.12);
const KSH = toH(KSTUCK);
/* route from the front yard round the west corner of the house to the back meadow */
const RT = [H_(-2.75, 3.3), H_(-2.75, 2.45), H_(-3.0, 1.4), H_(-2.6, -1.6)];
const run = (t0, dt, dst, face) => [[t0, RT[0], null], [t0 + dt, RT[1], null], [t0 + 2 * dt, RT[2], null], [t0 + 3.2 * dt, RT[3], null], [t0 + 4.2 * dt, dst, null], [t0 + 4.2 * dt + 0.4, dst, face]];
/* cold open: Klik flies the kite in the front yard (west of the garden) */
const bobKeys = keyTrack([[0, H_(-0.3, 5.0), H_(-1.5, 5.3)], [3.0, H_(-0.3, 5.0), H_(-1.5, 5.3)], [5.0, H_(-0.3, 5.0), CAMF], [14.6, H_(-0.3, 5.0), CAMF], [15.2, H_(-0.3, 5.0), H_(-1.9, 6.3)], [17.8, H_(-1.55, 6.05), H_(-1.9, 6.3)], [19.0, H_(-1.55, 6.05), H_(-1.9, 6.3)], [19.6, H_(-1.55, 6.05), CAMF], [22.6, H_(-1.55, 6.05), H_(-3.5, 4.5)],
  [26.0, H_(-1.55, 6.05), H_(-2.75, 3.3)], ...run(26.4, 0.75, H_(-2.55, -3.55), KSTUCK), [30.4, H_(-2.55, -3.55), CAMB], [31.6, H_(-2.55, -3.55), CAMB], [31.9, H_(-2.55, -3.55), KSTUCK], [39.2, H_(-2.55, -3.55), KSTUCK], [39.6, H_(-2.55, -3.55), H_(-1.0, -3.95)],
  [53.6, H_(-2.55, -3.55), H_(-1.0, -3.95)], [54.8, H_(-1.25, -3.6), CAMB], [55.9, H_(-1.25, -3.6), CAMB], [56.1, H_(-1.25, -3.6), WMC], [84.0, H_(-1.25, -3.6), WMC], [84.4, H_(-1.25, -3.6), H_(-1.85, -3.95)], [91.6, H_(-1.25, -3.6), H_(-1.85, -3.95)],
  [93.0, H_(-1.4, -3.7), BASKP], [114.0, H_(-1.4, -3.7), BASKP], [117.0, H_(-1.4, -3.7), H_(-2.75, -3.75)], [121.4, H_(-1.4, -3.7), H_(-2.75, -3.75)], [121.8, H_(-1.4, -3.7), CAMB], [125.6, H_(-1.4, -3.7), CAMB],
  [130.8, H_(-0.9, -4.0), CAMB], [142.0, H_(-0.9, -4.0), CAMB], [143.0, H_(-0.9, -4.0), H_(-1.45, -4.45)], [146.0, H_(-0.9, -4.0), CAMB], [163, H_(-0.9, -4.0), CAMB]]);
const liliKeys = keyTrack([[0, H_(-2.5, 5.2), H_(-1.5, 5.3)], [9.6, H_(-2.5, 5.2), CAMF], [12.0, H_(-2.5, 5.2), H_(-0.75, 5.95)], [14.6, H_(-2.5, 5.2), H_(-0.3, 5.0)], [22.6, H_(-2.5, 5.2), H_(-1.5, 5.3)],
  [26.6, H_(-2.5, 5.2), H_(-2.75, 3.3)], ...run(27.0, 0.75, H_(-1.0, -3.95), KSTUCK), [41.4, H_(-1.0, -3.95), KSTUCK], [41.8, H_(-1.0, -3.95), CAMB], [53.0, H_(-1.0, -3.95), CAMB],
  [54.4, H_(-0.45, -3.75), WMC], [84.0, H_(-0.45, -3.75), WMC], [84.3, H_(-0.45, -3.75), H_(-1.85, -3.95)], [91.6, H_(-0.45, -3.75), H_(-1.85, -3.95)], [93.0, H_(-0.75, -3.95), BASKP], [114.0, H_(-0.75, -3.95), BASKP], [118.0, H_(-0.75, -3.95), H_(-2.75, -3.75)],
  [128.2, H_(-0.75, -3.95), CAMB], [131.0, H_(-2.55, -4.1), CAMB], [152.4, H_(-2.55, -4.1), CAMB], [163, H_(-2.55, -4.1), CAMB]]);
const klikKeys = keyTrack([[0, H_(-1.5, 5.3), H_(-4.0, 4.8)], [22.4, H_(-1.5, 5.3), H_(-4.0, 4.8)], [23.2, H_(-1.3, 5.5), H_(-4.0, 4.8)], [25.2, H_(-1.3, 5.5), H_(-4.0, 4.8)], [25.8, H_(-1.3, 5.5), CAMF],
  ...run(26.2, 0.7, H_(-3.15, -3.7), KSTUCK), [30.6, H_(-3.15, -3.7), H_(-2.55, -3.55)], [34.8, H_(-3.15, -3.7), H_(-2.55, -3.55)], [35.4, H_(-2.95, -3.55), KSTUCK], [39.6, H_(-2.95, -3.55), KSTUCK], [40.4, H_(-2.95, -3.55), H_(-1.0, -3.95)],
  [54.0, H_(-2.95, -3.55), H_(-1.0, -3.95)], [64.4, H_(-2.35, -3.45), BASKP], [68.0, H_(-2.35, -3.45), BASKP], [69.2, H_(-2.45, -3.65), WMC], [84.0, H_(-2.45, -3.65), WMC], [84.3, H_(-2.45, -3.65), H_(-1.85, -3.95)], [91.6, H_(-2.45, -3.65), H_(-1.85, -3.95)],
  [93.0, H_(-2.75, -3.75), BASKP], [114.0, H_(-2.75, -3.75), BASKP], [118.0, H_(-2.75, -3.75), null], [122.0, H_(-2.75, -3.75), null], [125.6, H_(-1.3, -3.45), TOWERP], [128.0, H_(-1.3, -3.45), TOWERP],
  [131.0, H_(-2.05, -4.35), CAMB], [163, H_(-2.05, -4.35), CAMB]]);
const pipKeys = keyTrack([[0, H_(-0.75, 5.95), H_(-1.5, 5.3)], [10.8, H_(-0.75, 5.95), H_(-1.5, 5.3)], [11.6, H_(-0.75, 5.95), CAMF], [14.6, H_(-0.75, 5.95), CAMF], [15.4, H_(-0.75, 5.95), H_(-1.9, 6.3)], [22.6, H_(-0.75, 5.95), H_(-1.5, 5.3)],
  [26.8, H_(-0.75, 5.95), H_(-2.75, 3.3)], ...run(27.2, 0.8, H_(-1.75, -4.2), KSTUCK), [41.6, H_(-1.75, -4.2), KSTUCK], [42.0, H_(-1.75, -4.2), H_(-1.0, -3.95)], [54.0, H_(-1.75, -4.2), H_(-1.0, -3.95)], [55.8, H_(-1.85, -4.0), WMC],
  [67.6, H_(-1.85, -4.0), BASKP], [68.4, H_(-2.15, -3.35), BASKP], [69.4, H_(-2.15, -3.35), BASKP], [70.4, H_(-1.85, -3.95), WMC], [84.0, H_(-1.85, -3.95), WMC], [85.6, H_(-1.85, -3.95), CAMB], [90.8, H_(-1.85, -3.95), CAMB], [91.4, H_(-1.85, -3.95), BASKP],
  [92.2, H_(-2.2, -3.25), BASKP], [163, H_(-2.2, -3.25), BASKP]]);
/* the basket lift */
const LIFTA = 93.2, LIFTB = 99.2, GRAB = 102.6, FREE = 104.0, DOWNA = 108.4, DOWNB = 114.0, INB = 92.3, OUTB = 114.3;
const liftY = (t) => (t < LIFTA ? 0 : t < LIFTB ? ss(seg(t, LIFTA, LIFTB)) : t < DOWNA ? 1 : 1 - ss(seg(t, DOWNA, DOWNB)));
const BASKG = () => { const p = PULW(); return V(p.x, groundH(p.x, p.z) + 0.01, p.z); };
const LTOP = () => PULW().y - 0.97 - BASKG().y;
const pipPos = (t) => { const r = pipKeys(t); if (t > INB && t < OUTB) { const b = BASKG(); const k = ss(seg(t, INB, INB + 0.4)) * (1 - ss(seg(t, OUTB - 0.4, OUTB))); const p = lerpV(r.p, b, k); const face = t > GRAB - 2 && t < FREE + 1 ? KSTUCK.clone() : t > INB + 0.6 ? CAMB : r.face; return { p, face, y: b.y + liftY(t) * LTOP() + 0.045 * k + (1 - k) * groundH(p.x, p.z) }; }
  if (t >= OUTB && t < OUTB + 1.2) { const b = BASKG(); const q = H_(-2.2, -3.6); return { p: lerpV(b, q, ss(seg(t, OUTB, OUTB + 1.0))), face: H_(-2.75, -3.75) }; } if (t >= OUTB + 1.2) { const q = H_(-2.2, -3.6); const r2 = t > 128.4 ? { p: lerpV(q, H_(-1.45, -4.45), ss(seg(t, 128.4, 130.8))), face: CAMB } : { p: q, face: t > 120 ? CAMB : H_(-2.75, -3.75) }; if (t > 142.4 && t < 145) r2.face = H_(-0.9, -4.0); return r2; } return r; };
const bobPos = bobKeys, liliPos = liliKeys, klikPos = klikKeys;
const HZ = 20, NS = DUR * HZ + 2;
@@BUILDTABLES
const TB = buildTables(bobPos, 0.42), TL = buildTables(liliPos, 0.55), TK = buildTables(klikPos, 0.32), TP = buildTables(pipPos, 0.26);
const DANCE = [131.6, 132.8, 134.0, 137.2, 138.4, 139.6];
const JUMPS = { bob: [[32.2, 0.55, 0.38], [33.2, 0.55, 0.38], [34.2, 0.55, 0.38], ...SEGT.map((t) => [t - 0.35, 0.32, 0.16]), [81.8, 0.45, 0.2], ...DANCE.map((t) => [t, 0.45, 0.16])], lili: [[81.9, 0.45, 0.15], ...DANCE.map((t) => [t + 0.2, 0.45, 0.13])],
  klik: [[81.6, 0.45, 0.22], [105.0, 0.4, 0.15], ...DANCE.map((t) => [t + 0.1, 0.45, 0.18])], pip: [[INB - 0.1, 0.45, 0.25], [OUTB - 0.1, 0.45, 0.2], [79.4, 0.4, 0.1], ...DANCE.map((t) => [t + 0.3, 0.4, 0.12]).filter(() => false)] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const posFn = { bob: bobPos, lili: liliPos, klik: klikPos, pip: pipPos }, tabs = { bob: TB, lili: TL, klik: TK, pip: TP };
const poseOf = (who) => (t) => { const r = posFn[who](t); const y = r.y !== undefined ? r.y : surfaceY(r.p); return { x: r.p.x, y: y + jumpY(who, t), z: r.p.z, ry: tabs[who].ry(t) }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik"), pipPose = poseOf("pip");

/* @@PROPS */
who2c.pip = pip;
const hand = (rig, side) => { const a = (side > 0 ? rig.P.armL || rig.P.clawL : rig.P.armR || rig.P.clawR); const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const hands = (rig) => hand(rig, 1).add(hand(rig, -1)).multiplyScalar(0.5);
const clawTip = (side) => { const a = side > 0 ? RK.P.clawL : RK.P.clawR; return (a.userData.fo || a).localToWorld(V(0, -0.12, 0)); };
const arc = (a, b, k, h) => { const p = lerpV(a, b, k); p.y += Math.sin(k * PI) * h; return p; };
/* wind strength over the episode */
const WKEYS = [[0, 0.45], [14.2, 0.45], [14.6, 0.95], [16.5, 0.6], [21.2, 0.6], [21.8, 1.0], [24.6, 0.95], [26.0, 0.6], [69.0, 0.6], [70.6, 0.0], [75.6, 0.0], [76.0, 0.14], [78.4, 0.1], [79.8, 0.0], [80.4, 1.0], [83.0, 0.85], [134.3, 0.85], [134.7, 1.0], [136.2, 0.85], [142.0, 0.85], [154.0, 0.15], [170, 0.15]];
const windK = (t) => { let i = 0; while (i < WKEYS.length - 2 && WKEYS[i + 1][0] <= t) i++; const a = WKEYS[i], b = WKEYS[i + 1]; return lerp(a[1], b[1], ss(seg(t, a[0], b[0]))); };
/* rotor speed (rad/s), integrated into an angle table */
const RKEYS = [[0, 0], [75.6, 0], [76.2, 0.6], [78.4, 0.35], [79.6, 0], [80.4, 0], [82.0, 8], [107.6, 8], [108.4, 3.5], [114.0, 3.5], [115.0, 7], [142.0, 7], [154.0, 1.2], [170, 1.2]];
const rspd = (t) => { let i = 0; while (i < RKEYS.length - 2 && RKEYS[i + 1][0] <= t) i++; const a = RKEYS[i], b = RKEYS[i + 1]; return lerp(a[1], b[1], ss(seg(t, a[0], b[0]))); };
const RANGT = (() => { const a = [0]; for (let i = 1; i <= DUR * 100 + 10; i++) a.push(a[i - 1] + rspd(i / 100) / 100); return a; })(); const rotorA = (t) => RANGT[Math.max(0, Math.min(RANGT.length - 1, Math.round(t * 100)))];
/* the kite: flying from a holder, snapped, stuck, freed, handed over, tied to the windmill */
const kiteFrom = (anchor, len, up, t, seed = 0) => anchor.clone().addScaledVector(WDIR, len + 0.25 * Math.sin(t * 0.9 + seed)).add(V(0, up + 0.25 * Math.sin(t * 1.3 + seed) + 0.1 * Math.sin(t * 3.1), 0)).addScaledVector(V(-WDIR.z, 0, WDIR.x), 0.35 * Math.sin(t * 0.7 + seed));
const TIEP = () => { WM.updateMatrixWorld(true); return WM.localToWorld(V(0.27, 0.45, -0.27)); };
let KANCH = null;
function kiteState(t) { const k = windK(t);
  if (t < SNAP) return { p: kiteFrom(clawTip(1), 2.6, 2.6 + 0.6 * k, t), a: clawTip(1), tilt: 0 };
  if (t < STUCK) { const a = kiteFrom(clawTip(1), 2.6, 3.2, SNAP), u = seg(t, SNAP, STUCK); return { p: arc(a, KSTUCK, ss(u), 0.6), a: null, tilt: u * 5, spin: u }; }
  if (t < GRAB + 0.3) return { p: KSTUCK.clone().add(V(0, 0.03 * Math.sin(t * 6) * k, 0)), a: null, tilt: 0.9 + 0.1 * Math.sin(t * 5) * k, stuck: 1 };
  if (t < FREE) { const h = hand(RP, 1); return { p: lerpV(KSTUCK, h.clone().add(V(0, 0.18, 0)), ss(seg(t, GRAB + 0.3, GRAB + 0.8))), a: null, tilt: 0.4, stuck: 1 - seg(t, GRAB + 0.3, FREE) }; }
  if (t < GIVE) { const h = hand(RP, 1); const f = kiteFrom(h, 0.9, 1.1, t, 1); return { p: lerpV(h.clone().add(V(0, 0.18, 0)), f, ss(seg(t, FREE, FREE + 0.8))), a: h, tilt: 0 }; }
  if (t < TIE) { const c = clawTip(1); const f = kiteFrom(c, lerp(0.9, 2.4, ss(seg(t, GIVE, GIVE + 2))), lerp(1.1, 2.8, ss(seg(t, GIVE, GIVE + 2))), t, 1); return { p: f, a: c, tilt: 0 }; }
  { const c = t < TIE + 1.6 ? lerpV(clawTip(1), TIEP(), ss(seg(t, TIE, TIE + 1.6))) : TIEP(); const kk = 0.3 + 0.7 * Math.min(1, k / 0.85); return { p: kiteFrom(c, 2.6 * kk, 3.2 * kk, t, 2), a: c, tilt: 0 }; } }
function setProps(t) {
  bob.updateMatrixWorld(true); lili.updateMatrixWorld(true); klik.updateMatrixWorld(true); pip.updateMatrixWorld(true);
  const w = windK(t);
  ROWS.forEach((g) => { g.userData.m.scale.set(1, 1, 1); g.position.y = groundH(g.position.x, g.position.z) - 0.005; });
  SPROUTS.forEach((s) => { s.visible = true; s.userData.small.visible = false; s.userData.big.visible = true; const wob = 1 + 0.04 * Math.sin(t * 2 + s.userData.i); s.userData.big.scale.set(wob, 1, wob); s.scale.setScalar(1); s.rotation.z = 0.12 * w * Math.sin(t * 4 + s.userData.i); });
  { SUN.visible = true; SUN.userData.st.scale.y = 1.25; SUN.userData.st.position.y = 0.625; SUN.userData.head.position.y = 1.25; SUN.userData.head.scale.setScalar(1); SUN.userData.head.rotation.set(-0.25 + 0.04 * Math.sin(t * 1.3) + 0.15 * w * Math.sin(t * 3.1), 0.03 * Math.sin(t * 0.9), 0.12 * w * Math.sin(t * 2.3)); SUN.rotation.z = 0.06 * w * Math.sin(t * 2.1);
    SUN.userData.petals.forEach((pv) => pv.scale.setScalar(1)); SUN.userData.bud.visible = false; SUN.userData.face.visible = true; SUN.userData.face.scale.setScalar(1); }
  SPADE.position.copy(Hy(0.05, 3.0, 0.25)); SPADE.quaternion.setFromAxisAngle(V(0, 1, 0), HROT).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 0.35));
  RAKE.position.copy(Hy(0.6, 4.55, 0.02)); RAKE.rotation.set(0, HROT + 1.2, 0); RAKE.rotateX(PI / 2);
  BASKET.position.copy(Hy(-0.2, 5.35, 0)); BASKET.rotation.set(0, HROT, 0);
  CAN.position.copy(Hy(-0.3, 3.55, 0)); CAN.rotation.set(0, HROT + 0.6, 0);
  /* EP6 lantern path stays: unlit lanterns swing in the wind */
  POSTS.forEach((g, i) => { g.visible = true; g.scale.set(1, 1, 1); g.rotation.z = 0.04 * w * Math.sin(t * 2.7 + i); });
  LANT.forEach((L, i) => { L.G.visible = true; L.G.scale.setScalar(1); L.G.position.copy(i < 5 ? hookPos(i) : logHook()); L.G.rotation.set(0.35 * w * Math.sin(t * 2.6 + i * 0.9), 0, 0.3 * w * Math.sin(t * 2.2 + i) + 0.25 * w); NK.setLantern(L, 0, t); });
  { const d = LOG.userData.door; d.rotation.y = 0; LOG.userData.winM.emissiveIntensity = 0; }
  /* the owl sleeps through the wind (one eye opens at the bump) */
  { const peek = bell(t, TOPPLE + 0.3, TOPPLE + 2.4); OWLH.position.y = 0.3; OWL.scale.set(1, 1, 1); OWLH.rotation.set(0.15 - 0.15 * peek, 0.6 * peek, 0.1 * Math.sin(t * 0.5));
    OWLH.userData.eL.scale.y = 0.08 + 0.9 * peek; OWLH.userData.eR.scale.y = 0.08; OWLH.userData.eL.userData.ir.material.emissiveIntensity = 0.2; OWLEYEG.forEach((g) => (g.material.opacity = 0)); }
  BUSH.rotation.set(0.04 * w * Math.sin(t * 5), HROT, 0.05 * w * Math.sin(t * 4.3));
  /* windmill build: tower segments pop up (Bob), sails fly up from the pile (Lili), the rope + basket (Klik) */
  TSEG.forEach((g, i) => { const k = back(seg(t, SEGT[i], SEGT[i] + 0.35)); g.visible = t > SEGT[i]; g.scale.set(1, Math.max(0.01, k), 1); });
  { const k = back(seg(t, SEGT[2] + 0.4, SEGT[2] + 0.8)); WTOP.visible = t > SEGT[2] + 0.4; WTOP.scale.setScalar(Math.max(0.01, k)); LARM.visible = t > SEGT[2] + 0.6; LARM.scale.setScalar(Math.max(0.01, back(seg(t, SEGT[2] + 0.6, SEGT[2] + 1.0)))); }
  WM.rotation.z = 0.012 * w * Math.sin(t * 3.3);
  HEAD.rotation.y = 2.75 + 0.06 * w * Math.sin(t * 1.1); ROTOR.rotation.z = -rotorA(t);
  SAILS.forEach((s, i) => { const t0 = SAILT[i]; s.g.visible = t > t0 - 0.9; if (t < t0) { const u = ss(seg(t, t0 - 0.9, t0)); const from = WTOP.worldToLocal(Hy(toH(SAILPILE).x, toH(SAILPILE).z, 0.1 + 0.05 * i)); s.arm.position.copy(HUB.worldToLocal(WTOP.localToWorld(from.clone())).multiplyScalar(1 - u)); s.arm.position.y += Math.sin(u * PI) * 0.6 - 0.0; s.arm.rotation.set((1 - u) * 1.4, 0, (1 - u) * 2.0); }
    else { s.arm.position.set(0, 0, 0); s.arm.rotation.set(0, 0, 0); } s.arm.scale.setScalar(t < t0 ? 0.85 + 0.15 * ss(seg(t, t0 - 0.9, t0)) : 1 + 0.15 * bell(t, t0, t0 + 0.3)); s.cl.rotation.y = 0.18 + 0.12 * w * Math.sin(t * 9 + i); });
  { const vis = t > SNIPT + 0.15; ROPE.visible = LIFT.visible = vis; const b = BASKG(); const y = b.y + liftY(t) * LTOP(); const sw = (1 - Math.min(1, Math.abs(liftY(t) - 0.5) * 2)) * 0.0;
    const drop = ss(seg(t, SNIPT + 0.15, SNIPT + 0.7)); LIFT.position.set(b.x, lerp(PULW().y - 0.9, y, drop), b.z); LIFT.rotation.set(0.04 * w * Math.sin(t * 2.3) * liftY(t), HROT + 0.2 * liftY(t) * Math.sin(t * 0.6), 0.05 * w * Math.sin(t * 1.9) * liftY(t)); LIFT.scale.setScalar(Math.max(0.01, back(seg(t, SNIPT + 0.15, SNIPT + 0.5))));
    stretch(ROPE, PULW(), LIFT.position.clone().add(V(0, 0.85, 0))); }
  { const vis = t > LEAFT; BLEAF.visible = t > 67.4 && t < 120; if (t < LEAFT) { BLEAF.position.copy(hand(RP, 1)).add(V(0, 0.02, 0)); BLEAF.rotation.set(-0.4, HROT, 0.3 + 0.2 * Math.sin(t * 3)); } else { const p = lerpV(hand(RP, 1), LIFT.position.clone().add(V(0, 0.06, 0)), ss(seg(t, LEAFT, LEAFT + 0.5))); BLEAF.position.copy(t < LEAFT + 0.5 ? p : LIFT.position.clone().add(V(0, 0.06, 0))); BLEAF.rotation.set(-PI / 2, 0, HROT); } BLEAF.visible = BLEAF.visible && (t < INB || t > OUTB + 0.5 ? true : true); }
  /* Bob's helmet: blown off at GUST1 and caught; at HAT2 it blows off and lands back on his head */
  { let fly = null; const head0 = () => { RB.P.hat.visible = true; bob.updateMatrixWorld(true); const p = RB.P.hat.getWorldPosition(V()); return p; };
    if (t > GUST1 && t < 19.4) { const h0 = head0(); const L1 = Hy(-1.6, 6.1, 0.08), L2 = Hy(-1.9, 6.3, 0.08);
      if (t < 16.4) fly = { p: arc(h0, L1, seg(t, GUST1, 16.4), 0.7), r: V(t * 9, t * 4, t * 6) }; else if (t < 17.4) fly = { p: arc(L1, L2, seg(t, 16.4, 17.4), 0.12 * (1 - seg(t, 16.4, 17.4))), r: V(16.4 * 9 + (t - 16.4) * 6, 0, 0) }; else if (t < 18.6) fly = { p: L2.clone().add(V(0, 0.01 * Math.sin(t * 18) * (1 - seg(t, 17.4, 18.4)), 0)), r: V(0, 0, 0.35 * Math.sin(t * 10) * (1 - seg(t, 17.4, 18.2))) };
      else fly = { p: lerpV(L2, t < 19.0 ? hands(RB).add(V(0, 0.06, 0)) : h0, ss(seg(t, 18.6, 19.4))), r: V(0, 0, 0) }; }
    if (t > HAT2 && t < HAT2 + 1.6) { const h0 = head0(); const u = seg(t, HAT2, HAT2 + 1.6); const p = h0.clone().addScaledVector(WDIR, 0.9 * Math.sin(u * PI)); p.y += 1.3 * Math.sin(u * PI); fly = { p, r: V(u * 12.566, 0, u * 6.283) }; }
    if (fly) { RB.P.hat.visible = false; flyHat.visible = true; flyHat.position.copy(fly.p); flyHat.rotation.set(fly.r.x, fly.r.y + HROT, fly.r.z); flyHat.scale.copy(RB.P.hat.getWorldScale(V())); } else { RB.P.hat.visible = true; flyHat.visible = false; } }
  /* kite */
  { const s = kiteState(t); KITE.position.copy(s.p); const tgt = s.p.clone().addScaledVector(WDIR, -1).add(V(0, -0.7, 0)); KITE.lookAt(tgt); KITE.rotateZ(0.25 * Math.sin(t * 2.1) * w + (s.spin ? s.spin * 9 : 0)); if (s.stuck) { KITE.rotateX(0.5 * s.stuck); KITE.rotateZ(0.7 * s.stuck); }
    KITE.updateMatrixWorld(true); const bot = KITE.localToWorld(V(0, -0.31, 0)); const td = s.stuck ? V(0, -1, 0).addScaledVector(WDIR, 0.35 + 0.2 * Math.sin(t * 3)).normalize() : WDIR.clone().add(V(0, -0.55 - 0.3 * (1 - w), 0)).normalize();
    KTAIL.position.copy(bot); KTAIL.quaternion.setFromUnitVectors(V(1, 0, 0), td); KTAIL.rotateX(t * 0.0 + 0.5); KBOWS.forEach((b) => { b.b.position.copy(bot).addScaledVector(td, 0.9 * b.u); b.b.quaternion.copy(KTAIL.quaternion); b.b.rotateX(Math.sin(t * 8 + b.u * 6) * 0.6); });
    const P = KSTR.geometry.attributes.position; const bridle = KITE.localToWorld(V(0, 0.02, -0.18)); const a = s.a || bridle.clone().add(V(0, -1.3, 0)).addScaledVector(WDIR, -0.25 * Math.sin(t * 2.3)); const sag = s.a ? 0.12 * a.distanceTo(bridle) * (1.1 - 0.6 * w) : 0.0;
    for (let i = 0; i < 32; i++) { const u = i / 31; const p = lerpV(a, bridle, u); p.y -= sag * Math.sin(u * PI) * (1 - 0.35 * u); if (!s.a) p.addScaledVector(WDIR, 0.12 * Math.sin(u * PI * 2 + t * 4) * u); P.setXYZ(i, p.x, p.y, p.z); } P.needsUpdate = true; KSTR.visible = true; }
}
let SNIPP = V();

/* @@ANIM */
const XP = (rig, f, name, k = 1) => { const m = f.mouthOpen || 0, o = rig.expr(name, k, f); if (m > 0.02) o.mouthOpen = clamp(m + (o.mouthOpen - m) * 0.25); return o; };
function place(c, p) { c.position.set(p.x, p.y, p.z); c.rotation.set(0, p.ry || 0, 0); }
const camPos = () => camera.position.clone();
function baseFace(who, t) { const tk = talkF(who, t); const sp = speaking(t); const target = sp && sp !== who ? headPos(who2c[sp]) : camPos(); return { tk, target }; }
function crouchR(rig, k, lean = 0.3) { rig.P.hips.position.y -= 0.07 * k; rig.P.body.rotation.x += lean * k; for (const l of [rig.P.legL, rig.P.legR]) { const u = l.userData; u.th.rotation.x -= 0.6 * k; if (u.sh) u.sh.rotation.x += 1.0 * k; } }
const shiver = (c, t, k) => { c.rotation.z = 0.035 * Math.sin(t * 38) * k; };
const PIPH = () => headPos(pip);
const KITEP = () => KITE.position.clone();
const ROTP = () => { WM.updateMatrixWorld(true); return HUB.getWorldPosition(V()); };
const finishFace = (c, R, f, tg, t, seed) => { const lk = gaze(c, R, tg, 1); f.look = f.look || lk; const sc = saccade(t, seed, 0.1); f.look = [f.look[0] + sc[0], f.look[1] + sc[1]]; R.face(f); };
const lookSpk = (who, t, dflt) => { const s = speaking(t); return s && s !== who ? headPos(who2c[s]) : dflt; };
/* blowing at the windmill: cheeks + round mouth, body leans in */
const blowF = (rig, f, t) => { f = XP(rig, f, "surprise", 0.4); f.mouthOpen = 0.35 + 0.1 * Math.sin(t * 20); f.smile = 0; f.open = 0.5; return f; };
const windLean = (c, t, k) => { c.rotation.z += 0.03 * k * Math.sin(t * 2.7); };
const dance = (rig, t, side = 1) => { armSet(rig, 1, 2.6 + 0.3 * Math.sin(t * 6), -0.2, 0.4 + 0.3 * Math.sin(t * 6)); armSet(rig, -1, 2.6 + 0.3 * Math.sin(t * 6 + PI), -0.2, 0.4 + 0.3 * Math.sin(t * 6 + PI)); };
function animBob(t) { const p = bobPose(t); place(bob, p); const sp = TB.spd(t); RB.pose({ t, walk: clamp(sp / 0.9), run: clamp((sp - 1.6) / 1.5), phase: TB.ph(t), jump: jumpK("bob", t) });
  const { tk, target } = baseFace("bob", t); let tg = target; let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t); const w = windK(t);
  if (t < GUST1) { tg = t < 5 ? KITEP() : lookSpk("bob", t, KITEP()); f = XP(RB, f, t < 5 ? "excited" : "joy", 0.8); if (t < 4.6) waveArm(RB, 1, t, 0.5); }
  if (inW(t, GUST1, 19.6)) { tg = flyHat.visible ? flyHat.position.clone() : camPos(); f = XP(RB, f, t < 15 ? "surprise" : t < 18.6 ? "determined" : "proud", 1); if (t < 15.4) { armSet(RB, 1, 2.9, 0.1, 1.2); armSet(RB, -1, 2.9, 0.1, 1.2); } if (inW(t, 18.0, 19.0)) crouchR(RB, 0.7, 0.5); if (inW(t, 18.6, 19.5)) { armSet(RB, 1, 1.4 + 1.3 * seg(t, 18.9, 19.4), -1.0, 0.5); armSet(RB, -1, 1.4 + 1.3 * seg(t, 18.9, 19.4), -1.0, 0.5); } }
  if (inW(t, 19.6, SNAP)) { tg = lookSpk("bob", t, KITEP()); f = XP(RB, f, "laugh", 0.6); }
  if (inW(t, SNAP, 30.4)) { tg = KITEP(); f = XP(RB, f, t < STUCK ? "surprise" : "sad", 0.8); if (t < STUCK + 0.4) { armSet(RB, 1, 2.5, -0.3, 0.6); } }
  if (inW(t, 30.4, 35.0)) { tg = t < 31.9 ? camPos() : KITEP(); f = XP(RB, f, t < 31.9 ? "proud" : "determined", 1); if (t > 31.9) { armSet(RB, 1, 3.0, 0.0, 0.3); armSet(RB, -1, 3.0, 0.0, 0.3); } if (t < 31.6) armSet(RB, 1, 1.0, -0.8, 1.6); }
  if (inW(t, 35.0, TOPPLE)) { tg = headPos(klik); f = XP(RB, f, "curious", 0.7); }
  if (inW(t, TOPPLE, 41.6)) { f = XP(RB, f, t < TOPPLE + 0.8 ? "surprise" : "confused", 1); tg = camPos(); if (t < TOPPLE + 1.0) shiver(bob, t, 1 - seg(t, TOPPLE, TOPPLE + 1)); if (t > 39.6) f = XP(RB, f, "sad", 0.6); }
  if (inW(t, 41.6, 54.4)) { tg = lookSpk("bob", t, headPos(lili)); f = XP(RB, f, t > 48 ? "excited" : "curious", 0.8); }
  if (inW(t, 54.4, SEGT[2] + 1.4)) { tg = t < 55.6 ? camPos() : WM.localToWorld(V(0, SEGH * (0.5 + clamp(Math.floor((t - 55.6) / 1.2), 0, 2)), 0)); f = XP(RB, f, t < 55.6 ? "proud" : "determined", 1); f.smile = 1; armSet(RB, 1, 2.3, -0.3, 0.6); armSet(RB, -1, 2.3, -0.3, 0.6); }
  if (inW(t, SEGT[2] + 1.4, LULL)) { tg = t < SNIPT + 0.6 ? ROTP() : LIFT.position.clone(); f = XP(RB, f, "joy", 0.8); }
  if (inW(t, LULL, GUST2)) { tg = ROTP(); f = XP(RB, f, t < 72.4 ? "confused" : "nervous", 0.8); if (inW(t, BLOW0, BLOW1)) { f = blowF(RB, f, t); bob.rotation.x = 0; RB.P.body.rotation.x += 0.15; } }
  if (inW(t, GUST2, 91.6)) { tg = t < 84 ? ROTP() : lookSpk("bob", t, PIPH()); f = XP(RB, f, t < 84 ? "excited" : "touched", 1); if (t < 83.6) { armSet(RB, 1, 2.9, 0.1, 1.2); armSet(RB, -1, 2.9, 0.1, 1.2); } if (inW(t, 90.8, 91.6)) armSet(RB, 1, 1.2, -1.0, 1.0); }
  if (inW(t, 91.6, OUTB)) { tg = PIPH(); f = XP(RB, f, t < LIFTB ? "hopeful" : t < GRAB ? "nervous" : "excited", 0.9); if (inW(t, GRAB, FREE + 1.5)) { armSet(RB, 1, 2.9, 0.1, 1.2); armSet(RB, -1, 2.9, 0.1, 1.2); f.sparkle = 1; } }
  if (inW(t, OUTB, 130.8)) { tg = lookSpk("bob", t, KITEP()); f = XP(RB, f, t > 121.6 && t < 125.6 ? "proud" : "joy", 0.85); if (inW(t, 121.8, 125.4)) armSet(RB, 1, 1.6, -0.6, 0.4 + 0.3 * Math.sin(t * 3)); }
  if (inW(t, 130.8, 142.0)) { tg = t > HAT2 - 0.2 && t < HAT2 + 1.8 ? flyHat.position.clone() : lookSpk("bob", t, camPos()); f = XP(RB, f, t > HAT2 && t < HAT2 + 1.6 ? "surprise" : "laugh", 1); if (!(t > HAT2 && t < HAT2 + 1.6)) dance(RB, t); else { armSet(RB, 1, 2.9, 0.1, 1.2); armSet(RB, -1, 2.9, 0.1, 1.2); } }
  if (inW(t, 142.0, ENDC)) { tg = lookSpk("bob", t, camPos()); f = XP(RB, f, t < 146 ? "touched" : t < 149 ? "joy" : "hopeful", 0.9); if (inW(t, 147.0, 148.8)) { f = XP(RB, f, "tired", 1); f.mouthOpen = 0.9 * bell(t, 147.0, 148.8); armSet(RB, 1, 2.9, 0.2, 1.4); armSet(RB, -1, 2.9, 0.2, 1.4); } if (t > 149.2) { armSet(RB, 1, 1.0, -0.9, 1.5); armSet(RB, -1, 1.0, -0.9, 1.5); tg = SKYP(); } }
  if (t > ENDC) { tg = camPos(); waveArm(RB, 1, t); f = XP(RB, f, "joy", 1); }
  windLean(bob, t, w); finishFace(bob, RB, f, tg, t, 1); RB.secondary(t, bobPose); }
const SKYP = () => camPos().add(V(0, 6, 0)).addScaledVector(WDIR, 4);
function animLili(t) { const p = liliPose(t); place(lili, p); const sp = TL.spd(t); RL.pose({ t, walk: clamp(sp / 0.9), run: clamp((sp - 1.6) / 1.5), phase: TL.ph(t), jump: jumpK("lili", t) });
  const { tk, target } = baseFace("lili", t); let tg = target; let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t); const w = windK(t);
  if (t < 9.6) { tg = KITEP(); f = XP(RL, f, "awe", 0.8); f.sparkle = 1; }
  if (inW(t, 9.6, GUST1)) { tg = lookSpk("lili", t, camPos()); f = XP(RL, f, "joy", 0.8); armSet(RL, 1, 1.0, -0.9, 1.4); }
  if (inW(t, GUST1, SNAP)) { tg = flyHat.visible ? flyHat.position.clone() : lookSpk("lili", t, headPos(bob)); f = XP(RL, f, t < 19.4 ? "surprise" : "laugh", 0.8); }
  if (inW(t, SNAP, 41.6)) { tg = t < 30 ? KITEP() : t > 35 ? headPos(klik) : headPos(bob); f = XP(RL, f, t < STUCK ? "surprise" : t > TOPPLE && t < 41 ? "nervous" : "think", 0.8); if (t > 30 && t < TOPPLE) { armSet(RL, 1, 1.2, -0.9, 1.1); } }
  if (inW(t, 41.6, 54.4)) { tg = t > 47 && t < 48 ? headPos(klik) : t < 47 ? (t < 44 ? KITEP() : camPos()) : camPos(); f = XP(RL, f, t < 44 ? "think" : "excited", 1); if (t > 43.8 && t < 47) armSet(RL, 1, 2.5, -0.3, 0.3); if (t > 48) { armSet(RL, 1, 2.4, -0.3, 0.4 + 0.4 * Math.sin(t * 3)); armSet(RL, -1, 1.2, -0.9, 1.1); } }
  if (inW(t, 54.4, SAILT[3] + 1.0)) { tg = t < SAILT[0] - 1 ? WM.localToWorld(V(0, SEGH * 1.5, 0)) : ROTP(); f = XP(RL, f, t < 60 ? "joy" : "proud", 0.9); if (t > 60.4) { armSet(RL, 1, 2.6, -0.4, 0.3); armSet(RL, -1, 2.6, -0.4, 0.3 + 0.4 * Math.sin(t * 8)); } }
  if (inW(t, SAILT[3] + 1.0, LULL)) { tg = t < LEAFT ? headPos(klik) : PIPH(); f = XP(RL, f, "joy", 0.8); }
  if (inW(t, LULL, GUST2)) { tg = t > 74.2 && t < 75.6 ? camPos() : ROTP(); f = XP(RL, f, t < 74.2 ? "confused" : "determined", 0.9); if (inW(t, 74.2, 75.6)) { armSet(RL, 1, 2.7, -0.3, 0.3); } if (inW(t, BLOW0, BLOW1)) f = blowF(RL, f, t); }
  if (inW(t, GUST2, 91.6)) { tg = t < 84 ? ROTP() : lookSpk("lili", t, PIPH()); f = XP(RL, f, t < 84 ? "excited" : t < 86.2 ? "curious" : "touched", 1); if (t < 83.6) { armSet(RL, 1, 2.9, 0.1, 1.2); armSet(RL, -1, 2.9, 0.1, 1.2); } }
  if (inW(t, 91.6, OUTB)) { tg = PIPH(); f = XP(RL, f, t < GRAB ? "hopeful" : "excited", 0.9); if (inW(t, 107.4, 110)) { armSet(RL, -1, 1.4, -1.0, 0.4); } if (inW(t, GRAB, FREE + 1.5)) { f.sparkle = 1; armSet(RL, 1, 2.9, 0.1, 1.2); } }
  if (inW(t, OUTB, 131.0)) { tg = lookSpk("lili", t, t > 126 ? KITEP() : headPos(klik)); f = XP(RL, f, t > 128.2 ? "touched" : "joy", 0.9); if (t > 128.2) { f.sparkle = 1; armSet(RL, 1, 2.4, -0.3, 0.4); } }
  if (inW(t, 131.0, 142.0)) { tg = lookSpk("lili", t, camPos()); f = XP(RL, f, "laugh", 1); dance(RL, t + 0.5); }
  if (inW(t, 142.0, ENDC)) { tg = lookSpk("lili", t, headPos(bob)); f = XP(RL, f, t < 152.4 ? "touched" : "sly", 0.9); if (t > 152.4) { tg = camPos(); armSet(RL, 1, 2.3, -0.3, 0.3); f.smirk = 0.6; } }
  if (t > ENDC) { tg = camPos(); waveArm(RL, -1, t + 0.4); f = XP(RL, f, "joy", 1); }
  windLean(lili, t, w); finishFace(lili, RL, f, tg, t, 2); RL.secondary(t, liliPose); }
function animKlik(t) { const p = klikPose(t); place(klik, p); const sp = TK.spd(t); RK.pose({ t, walk: clamp(sp / 0.7), run: clamp((sp - 1.5) / 1.5), phase: TK.ph(t), jump: jumpK("klik", t) }); klik.scale.setScalar(1);
  const { tk, target } = baseFace("klik", t); let tg = target; let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) }; const w = windK(t);
  const holdKite = (k = 1) => { clawUp(1, 0.85 * k, 0.15 * Math.sin(t * 2.3)); };
  if (t < SNAP) { holdKite(); tg = t < 2.6 || (t > 5 && t < 9.6) ? KITEP() : lookSpk("klik", t, KITEP()); f = XP(RK, f, t < 3 ? "excited" : "joy", 0.9); if (t > GUST1 && t < 19.6) { tg = flyHat.visible ? flyHat.position.clone() : headPos(bob); f = XP(RK, f, "laugh", 0.8); } if (t > 21.4) { f = XP(RK, f, "surprise", 1); shiver(klik, t, 0.6); } }
  if (inW(t, SNAP, 26.4)) { tg = KITEP(); f = XP(RK, f, t < STUCK ? "fear" : "sad", 1); clawUp(1, 0.9 - 0.5 * seg(t, SNAP, SNAP + 0.4)); clawUp(-1, 0.7); if (t < SNAP + 0.8) klik.rotation.x = -0.35 * bell(t, SNAP, SNAP + 0.8); if (t > STUCK) { f.tears = 0.5; } }
  if (inW(t, 26.4, 35.2)) { tg = lookSpk("klik", t, KITEP()); f = XP(RK, f, "sad", 0.7); }
  if (inW(t, 35.2, TOPPLE)) { tg = KITEP(); f = XP(RK, f, "determined", 1); clawUp(1, 1, 0.1 * Math.sin(t * 9)); clawUp(-1, 1, -0.1 * Math.sin(t * 9)); const s = 1 + 0.12 * ss(seg(t, 36.0, 36.6)); klik.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); klik.rotation.z = 0.12 * Math.sin(t * 7) * seg(t, 36.4, TOPPLE) * 2; }
  if (inW(t, TOPPLE, 41.6)) { const fall = ss(seg(t, TOPPLE, TOPPLE + 0.3)) * (1 - ss(seg(t, 40.2, 41.0))); klik.rotation.z = 1.25 * fall; klik.position.y += 0.06 * fall; tg = camPos(); f = XP(RK, f, t < 40 ? "confused" : "embarrassed", 1); clawUp(1, 0.5); clawUp(-1, 0.5); }
  if (inW(t, 41.6, 54.4)) { tg = lookSpk("klik", t, headPos(lili)); f = XP(RK, f, t < 47 ? "curious" : t < 48 ? "confused" : "excited", 0.9); if (t > 50) { clawUp(1, 0.9, 0.3 * Math.sin(t * 6)); } }
  if (inW(t, 54.4, LULL)) { tg = t < 64.4 ? ROTP() : t < SNIPT + 0.8 ? PULW() : LIFT.position.clone(); f = XP(RK, f, t < 64.4 ? "joy" : "proud", 0.9); if (inW(t, 64.6, SNIPT + 0.4)) { clawUp(1, 1, 0); clawUp(-1, 0.9, 0); if (t > SNIPT - 0.4) { const s = Math.sin((t - SNIPT + 0.4) * 30); RK.P.clawL.userData.fo.rotation.z += 0.4 * s; } } }
  if (inW(t, LULL, GUST2)) { tg = ROTP(); f = XP(RK, f, t < 72.6 ? "confused" : "sad", 0.8); if (inW(t, 72.6, 74.2)) { clawUp(1, 0.6); clawUp(-1, 0.6); } if (inW(t, BLOW0, BLOW1)) f = blowF(RK, f, t); }
  if (inW(t, GUST2, 91.6)) { tg = t < 84 ? ROTP() : lookSpk("klik", t, PIPH()); f = XP(RK, f, t < 84 ? "excited" : "touched", 1); if (t < 84) { clawUp(1, 1, 0.3 * Math.sin(t * 7)); clawUp(-1, 1, -0.3 * Math.sin(t * 7)); } }
  if (inW(t, 91.6, GIVE)) { tg = t > FREE - 0.4 ? KITEP() : PIPH(); f = XP(RK, f, t < GRAB ? "hopeful" : "excited", 1); if (t > FREE) { f.sparkle = 1; clawUp(1, 1, 0.3 * Math.sin(t * 8)); clawUp(-1, 1, -0.3 * Math.sin(t * 8)); } }
  if (inW(t, GIVE, TIE + 1.6)) { holdKite(); tg = t < 119.6 ? (t < 117 ? KITEP() : PIPH()) : lookSpk("klik", t, KITEP()); f = XP(RK, f, t < 117 ? "excited" : t < 120 ? "touched" : "joy", 1); if (inW(t, 117, 120)) f.sparkle = 1; if (t > TIE) { tg = TIEP(); clawUp(1, 0.4, 0.4 * Math.sin(t * 14)); f = XP(RK, f, "determined", 0.8); } }
  if (inW(t, TIE + 1.6, 131.0)) { tg = KITEP(); f = XP(RK, f, "proud", 1); f.smirk = 0.3; }
  if (inW(t, 131.0, 142.0)) { tg = lookSpk("klik", t, camPos()); f = XP(RK, f, "laugh", 1); clawUp(1, 1, 0.5 * Math.sin(t * 6)); clawUp(-1, 1, 0.5 * Math.sin(t * 6 + PI)); if (inW(t, 139, 141.6)) tg = camPos(); }
  if (inW(t, 142.0, ENDC)) { tg = lookSpk("klik", t, KITEP()); f = XP(RK, f, "touched", 0.8); }
  if (t > ENDC) { clawUp(1, 1); RK.P.clawL.rotation.z = 0.5 * Math.sin(t * 11); f = XP(RK, f, "joy", 1); tg = camPos(); }
  windLean(klik, t, w); finishFace(klik, RK, f, tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { const p = pipPose(t); place(pip, p); const sp = TP.spd(t); const inB = t > INB + 0.3 && t < OUTB - 0.3; RP.pose({ t, walk: inB ? 0 : clamp(sp / 0.6), run: 0, phase: TP.ph(t), jump: jumpK("pip", t) });
  const { tk, target } = baseFace("pip", t); let tg = target; let f = { smile: 0.7, happy: 0.2, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6); const w = windK(t);
  let curl = 0, bristle = 0.25 * w * (0.6 + 0.4 * Math.sin(t * 11));
  if (t < GUST1) { tg = t < 10.8 ? KITEP() : lookSpk("pip", t, camPos()); f = XP(RP, f, t < 10.8 ? "awe" : "laugh", 0.9); if (inW(t, 12.2, 14.4)) { bristle = 0.6 + 0.3 * Math.sin(t * 14); f = XP(RP, f, "laugh", 1); armSet(RP, 1, 1.0, -1.0, 0.8); armSet(RP, -1, 1.0, -1.0, 0.8); } }
  if (inW(t, GUST1, SNAP)) { tg = flyHat.visible ? flyHat.position.clone() : lookSpk("pip", t, headPos(bob)); f = XP(RP, f, t < 17 ? "surprise" : "laugh", 0.9); }
  if (inW(t, SNAP, 41.6)) { tg = t < 30 ? KITEP() : t < 35 ? headPos(bob) : t < TOPPLE ? headPos(klik) : headPos(klik); f = XP(RP, f, t < STUCK ? "fear" : t < 31 ? "sad" : t > TOPPLE ? "nervous" : "curious", 0.9); if (t > SNAP && t < SNAP + 1.2) { bristle = 0.8; } if (t > 28.6 && t < 30.4) { tg = KITEP(); f.pupil = 0.8; } }
  if (inW(t, 41.6, 54.4)) { tg = lookSpk("pip", t, headPos(lili)); f = XP(RP, f, t > 53 ? "awe" : "hopeful", 0.9); if (t > 53) { tg = KITEP(); f.sparkle = 1; } }
  if (inW(t, 54.4, LULL)) { tg = t < 67.4 ? (t < SAILT[0] - 1 ? WM.localToWorld(V(0, SEGH * 1.5, 0)) : ROTP()) : LIFT.position.clone(); f = XP(RP, f, t < 67.4 ? "awe" : "proud", 0.9); if (inW(t, 67.4, LEAFT + 0.3)) { armSet(RP, 1, 1.3, -1.2, 0.4); } if (inW(t, LEAFT - 0.3, LEAFT + 0.4)) crouchR(RP, 0.5, 0.4); }
  if (inW(t, LULL, GUST2)) { tg = ROTP(); f = XP(RP, f, t < 74 ? "sad" : "hopeful", 0.8); if (inW(t, BLOW0, BLOW1)) { f = blowF(RP, f, t); bristle = 0.4; } if (inW(t, 78.6, GUST2)) { f = XP(RP, f, "excited", 1); f.sparkle = 1; } }
  if (inW(t, GUST2, INB)) { tg = t < 84 ? ROTP() : lookSpk("pip", t, camPos()); f = XP(RP, f, t < 84 ? "awe" : t < 86.2 ? "nervous" : t < 89 ? "determined" : "proud", 1); if (inW(t, 86.2, 87.6)) armSet(RP, 1, 2.7, -0.3, 0.3); if (inW(t, 88.4, 90.6)) { armSet(RP, 1, 1.4, -1.1, 0.2); armSet(RP, -1, 1.4, -1.1, 0.2); f.sparkle = 1; } if (t < 84) f.sparkle = 1; }
  if (inW(t, INB, OUTB)) { tg = t < LIFTB ? (t < 95 ? headPos(bob) : SKYP()) : t < GRAB - 1.6 ? camPos() : t < FREE + 0.8 ? KITEP() : t < DOWNA ? KITEP() : camPos(); f = XP(RP, f, t < LIFTA ? "nervous" : t < LIFTB ? "excited" : t < GRAB - 1.6 ? "awe" : t < FREE ? "determined" : "joy", 1); if (t > LIFTA && t < GRAB - 1.6) { f.sparkle = 1; f.pupil = 1.35; }
    if (inW(t, INB + 0.4, GRAB - 2.0)) { armSet(RP, 1, 1.5, -1.0, 0.3); armSet(RP, -1, 1.5, -1.0, 0.3); } if (inW(t, GRAB - 1.4, FREE + 0.2)) { armSet(RP, 1, 2.6, -0.9, 0.2); } if (t > FREE) { armSet(RP, 1, 2.6 - 0.8 * seg(t, FREE, FREE + 1), -0.9, 0.2); if (t > 104.6) f = XP(RP, f, "laugh", 1); } if (inW(t, 95.0, 97.0)) { armSet(RP, -1, 2.8, 0.1, 1.0); } }
  if (inW(t, OUTB, 121.6)) { tg = lookSpk("pip", t, headPos(klik)); f = XP(RP, f, t < 117 ? "joy" : t < 120 ? "touched" : "shy", 1); if (t < GIVE + 0.2) { armSet(RP, 1, 1.8, -1.0, 0.3); } if (t > 120) f.blush = 1; }
  if (inW(t, 121.6, 131.0)) { tg = lookSpk("pip", t, KITEP()); f = XP(RP, f, "joy", 0.9); }
  if (inW(t, 131.0, 142.0)) { tg = lookSpk("pip", t, camPos()); f = XP(RP, f, "laugh", 1); dance(RP, t + 1.0); bristle = 0.5 + 0.3 * Math.sin(t * 9); pip.rotation.y += 0.6 * Math.sin(t * 3); }
  if (inW(t, 142.0, ENDC)) { tg = lookSpk("pip", t, t < 146 ? SKYP() : headPos(bob)); f = XP(RP, f, t < 146 ? "touched" : "joy", 0.9); }
  if (t > ENDC) { waveArm(RP, 1, t, 0.8); f = XP(RP, f, "joy", 1); tg = camPos(); }
  if (!inB) windLean(pip, t, w); finishFace(pip, RP, f, tg, t, 4); RP.curl(curl, bristle); RP.secondary(t, pipPose); }

/* @@PARTICLES */
let confettiAt = [-10]; let confettiCenter = [MIDS.clone()];
SEGT.forEach((t0, i) => burst(t0, WM.localToWorld(V(0, SEGH * (i + 1), 0)), "#ffe86a", 10, 1.0, 0.025, 0.5, 0.8, 2));
SAILT.forEach((t0, i) => burst(t0, ROTP(), SAILC[i], 12, 1.0, 0.025, 0.55, 1.0, 1));
burst(SNAP, Hy(-1.5, 5.3, 0.9), "#ffffff", 10, 1.2, 0.02, 0.45, 1.0, 1);
burst(STUCK, KSTUCK, "#7ac83a", 16, 1.3, 0.035, 0.8, 0.6, 3);
burst(TOPPLE + 0.25, Hy(-2.75, -3.6, 0.7), "#ffe86a", 14, 1.2, 0.025, 0.6, 1.0, 1);
burst(SNIPT + 0.2, Hy(-2.35, -2.85, 2.3), "#ffffff", 8, 0.8, 0.02, 0.4, 0.5, 2);
burst(GUST2 + 1.0, Hy(-1.75, -2.85, 2.8), "#ffffff", 20, 1.6, 0.03, 0.7, 1.0, 0.5);
burst(GRAB + 0.4, KSTUCK, "#7ac83a", 18, 1.2, 0.035, 0.9, 0.6, 3);
burst(FREE + 0.2, KSTUCK.clone().add(V(0, 0.5, 0)), "#ffe86a", 14, 1.0, 0.025, 0.7, 1.0, 0.5);
burst(TIE + 1.5, Hy(-1.48, -3.12, 0.45), "#ffe86a", 10, 0.8, 0.025, 0.5, 1.0, 1);
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { if (who === "pip" && t0 > 90 && t0 < 116) return; const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#e3d6b4", 8, 0.8, 0.025, 0.45, 0.35, 2); });

/* @@SHOTS */
const CH = (x, z, dy, lx, lz, ldy, fov = 34) => C(Hy(x, z, dy), Hy(lx, lz, ldy), fov);
const KCAM = (dx, dz, dy, fov) => (u, t) => { const k = toH(KITE.position); const c = toH(klik.position); return C(Hy(c.x + dx, c.z + dz, dy), lerpV(KITE.position, klik.position.clone().add(V(0, 0.4, 0)), 0.45), fov); };
const SHOTS = [
  [0, (u) => CH(0.7, 8.6, 0.55, -2.4, 4.9, 2.1 + u * 0.05, 52)],
  [3.0, () => CH(0.25, 6.7, 0.8, -0.3, 5.0, 0.75, 30)],
  [LOGO0 - 0.2, (u) => CH(-1.0, 9.6, 1.1, -1.8 - u * 0.05, 4.0, 2.4 + u * 0.4, 48)],
  [9.6, () => CH(-2.3, 7.3, 1.0, -2.5, 5.2, 0.95, 30)],
  [12.0, () => CH(-0.55, 7.7, 0.55, -0.75, 5.95, 0.45, 28)],
  [GUST1 - 0.2, (u, t) => { const x = lerp(-0.3, -1.55, ss(seg(t, GUST1, 17.8))); return CH(x + 0.5, 7.9, 0.9, x - 0.3, 5.6, 0.5, 44); }],
  [19.2, () => CH(-1.35, 7.7, 0.75, -1.55, 6.05, 0.65, 30)],
  [21.0, (u) => CH(-0.2, 8.0, 0.55, -2.6, 5.0, 1.5 + u * 0.1, 48)],
  [SNAP + 0.6, (u, t) => C(Hy(-0.4, 7.6, 1.0), lerpV(Hy(-1.6, 5.0, 1.0), KITE.position, 0.75), 52)],
  [25.4, () => CH(-1.15, 7.2, 0.55, -1.3, 5.5, 0.45, 30)],
  [27.6, (u) => CH(-1.0, -6.8, 1.0, -2.4, -2.95, 1.7 + u * 0.05, 44)],
  [30.4, () => CH(-2.4, -5.6, 0.8, -2.55, -3.55, 0.75, 32)],
  [31.9, () => CH(-2.05, -1.75, 0.45, -2.6, -3.55, 1.25, 54)],
  [35.0, () => CH(-2.15, -1.8, 0.45, -2.95, -3.55, 0.95, 50)],
  [TOPPLE + 0.6, () => CH(-2.2, -1.9, 0.6, -2.8, -3.6, 0.45, 42)],
  [41.6, () => CH(-0.85, -5.7, 1.05, -1.0, -3.95, 1.0, 30)],
  [46.8, () => CH(-2.85, -5.3, 0.6, -2.95, -3.55, 0.5, 28)],
  [47.8, () => CH(-0.85, -5.7, 1.05, -1.0, -3.95, 1.0, 30)],
  [52.8, () => CH(-1.65, -5.8, 0.6, -1.75, -4.2, 0.5, 28)],
  [54.6, () => CH(-0.85, -5.5, 0.85, -1.25, -3.6, 0.75, 30)], [56.1, (u) => CH(0.3, -6.6, 1.2 + u * 0.03, -1.75, -2.85, 1.3 + u * 0.04, 46)], [59.6, () => CH(-1.0, -2.3, 0.9, -0.45, -3.75, 1.0, 36)],
  [61.0, (u) => CH(0.5, -5.4, 1.7, -1.75, -2.85, 2.6, 42)],
  [64.6, () => CH(-2.95, -2.05, 0.5, -2.35, -3.45, 0.75, 44)],
  [67.8, () => CH(-2.9, -2.2, 0.55, -2.15, -3.35, 0.45, 40)],
  [LULL, (u) => CH(0.3, -6.6, 1.0, -1.75, -2.85, 1.7 + u * 0.05, 46)],
  [72.4, () => CH(-0.6, -2.1, 1.0, -1.7, -3.85, 0.55, 46)],
  [BLOW1, () => CH(-0.1, -4.6, 2.0, -1.75, -2.85, 2.75, 32)],
  [GUST2 + 0.4, (u) => CH(0.6, -7.0 + u * 0.05, 1.1, -1.75, -2.85, 1.7, 48)],
  [83.6, () => CH(-0.6, -2.1, 1.0, -1.7, -3.85, 0.55, 46)],
  [86.0, () => CH(-1.75, -5.7, 0.55, -1.9, -3.8, 0.45, 28)],
  [91.4, (u) => CH(-0.6, -5.4, 0.9, -2.35, -2.85, 0.7 + u * 0.05, 40)],
  [LIFTA + 0.2, (u, t) => { const y = liftY(t) * LTOP(); return CH(-0.5, -5.8, 0.8 + y * 0.6, -2.35, -2.85, 0.75 + y, 44); }],
  [97.0, () => C(LIFT.position.clone().add(V(0, 0.6, 0)).addScaledVector(HZv, -1.5).addScaledVector(HXv, 0.55), LIFT.position.clone().add(V(0, 0.55, 0)), 38)],
  [99.2, (u) => { const p = PIPH(); return C(p.clone().addScaledVector(HZv, 0.55).addScaledVector(HXv, 0.45).add(V(0, 0.5, 0)), p.clone().addScaledVector(HZv, -6).addScaledVector(HXv, -1.5 - u * 0.1).add(V(0, -0.8, 0)), 56); }],
  [101.8, () => { const p = PIPH(); return C(p.clone().addScaledVector(HZv, -1.5).addScaledVector(HXv, 0.25).add(V(0, 0.15, 0)), lerpV(p, KSTUCK, 0.5), 40); }],
  [FREE + 0.4, (u) => CH(-0.6, -6.6, 0.8, -2.3, -3.0, 2.6, 52)],
  [107.2, () => CH(-0.65, -5.8, 0.95, -0.75, -3.95, 0.9, 30)],
  [DOWNA + 0.6, (u, t) => { const y = liftY(t) * LTOP(); return CH(-0.5, -5.8, 0.8 + y * 0.6, -2.35, -2.85, 0.75 + y, 44); }],
  [OUTB + 0.2, () => CH(-2.35, -5.7, 0.6, -2.45, -3.65, 0.45, 32)],
  [119.8, () => CH(-2.1, -5.2, 0.45, -2.2, -3.6, 0.38, 26)],
  [121.6, () => CH(-1.25, -5.8, 0.85, -1.4, -3.7, 0.8, 30)],
  [125.4, (u) => CH(0.4, -6.8, 1.0, -1.8, -3.0, 2.3 + u * 0.08, 50)],
  [128.2, () => CH(-0.65, -5.8, 0.95, -0.75, -3.95, 0.9, 30)],
  [131.0, (u) => CH(-1.7, -7.6 + u * 0.04, 0.85, -1.75, -4.2, 0.6, 40)],
  [HAT2 - 0.2, () => CH(-1.2, -6.8, 1.1, -1.0, -4.0, 1.25, 46)],
  [137.4, (u) => CH(-1.7, -7.6 + u * 0.04, 0.85, -1.75, -4.2, 0.6, 40)],
  [139.0, () => CH(-1.95, -6.0, 0.5, -2.05, -4.35, 0.42, 28)],
  [142.4, (u) => CH(-1.7, -7.4 - u * 0.03, 0.75, -1.75, -4.2, 0.7 + u * 0.03, 40)],
  [146.0, () => CH(-0.8, -5.9, 0.85, -0.9, -4.0, 0.8, 30)],
  [152.4, () => CH(-2.45, -6.0, 1.0, -2.55, -4.1, 0.95, 30)],
  [ENDC - 0.6, (u) => CH(-1.5, -8.4 - u * 0.15, 1.3 + u * 0.12, -1.75, -3.2, 1.5, 48)],
];
/* @@OVERLAY */
SPEAK_COL.pip = "#e0a870";
function overlay(t) { const g = g2, s = W / 1920;
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(GUST1, "WHOOSH!", headPos(bob).add(V(0, 0.5, 0)), "#9ad8ff", 0.08, 100);
  pop(SNAP, "SNAP!", clawTip(1).add(V(0, 0.4, 0)), "#ffc83a", -0.1, 110);
  pop(TOPPLE + 0.2, "BUMP!", Hy(-2.75, -3.6, 1.2), "#ffc83a", -0.12, 100);
  pop(BLOW0 + 0.2, "FOOOO!", Hy(-1.4, -3.9, 1.3), "#9ad8ff", 0.06, 110);
  pop(GUST2, "WHOOOSH!", Hy(-1.75, -2.85, 3.3), "#9ad8ff", -0.06, 120);
  pop(HAT2 + 0.6, "WHEE!", headPos(bob).add(V(0, 0.9, 0)), "#ffc83a", 0.1, 90);
  if (t > LOGO0 && t < 9.4) { g.save(); g.globalAlpha = seg(t, 6.8, 7.2) * (1 - seg(t, 8.7, 9.2)); text(g, "Episode 7:  The Big Wind", W / 2, H * 0.68, 60 * s, "#9ad8ff", { sc: back(seg(t, 6.8, 7.2)) }); g.restore(); }
  ["Bottom!", "Middle!", "Top!"].forEach((wd, i) => pop(SEGT[i], wd, WM.localToWorld(V(0.5, SEGH * (i + 1), 0)), ["#ff6a5a", "#ffc83a", "#5ab0ff"][i], -0.08, 80));
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "See you next time!", W / 2, H * 0.64, 76 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "The windmill catches the wind for everyone!", W / 2, H * 0.75, 48 * s, "#9ad8ff"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp7.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

/* @@RENDER */
function renderAt(t) {
  const sh = shot(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  animBob(t); animLili(t); animKlik(t); animPip(t); setProps(t); WV.update(t); setParticles(t);
  { const s2 = shot(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); LOOKC = s2.look.clone(); }
  NK.update(t, { dusk: 0, night: 0 }, camera, sh.look); NK.setWindows(0); FF.update(t, 0, groundH); FF2.update(t, 0, groundH); WD.update(t, windK(t), camera);
  const far = sh.pos.distanceTo(sh.look) > 25; WV.focus(far ? sh.look.clone() : sh.look); WV.sun.shadow.camera.left = WV.sun.shadow.camera.bottom = far ? -40 : -9; WV.sun.shadow.camera.right = WV.sun.shadow.camera.top = far ? 40 : 9; WV.sun.shadow.camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  const LT = t > LOGO0 && t < 9.4;
  if (LOGO && (LT || t > ENDC)) { const lt = LT ? t - LOGO0 : t - ENDC; const a = LT ? 1 - ss(seg(t, 8.6, 9.2)) : 1; LOGO.update(lt, a, t > ENDC ? seg(t, ENDC, ENDC + 0.5) : 0.25 * Math.min(seg(t, LOGO0, LOGO0 + 0.4), 1 - seg(t, 8.6, 9.2))); LOGO.camera.aspect = W / H; LOGO.camera.updateProjectionMatrix();
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(LOGO.scene, LOGO.camera); renderer.autoClear = true; }
  g2.filter = "saturate(1.12) contrast(1.05)"; g2.drawImage(renderer.domElement, 0, 0); g2.filter = "none";
  const vg = g2.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, H * 1.05); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(20,10,40,0.25)"); g2.fillStyle = vg; g2.fillRect(0, 0, W, H);
  overlay(t);
}
window.renderAt = renderAt; window.DUR = DUR; window.__D = { WV, Lc, Hp, Hy, HG, scene, bob, lili, klik, pip, camera, HY, KITE, WM, LIFT, KTREE, WD };
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
