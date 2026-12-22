/* @@MOTION */
function surfaceY(p) { const g = groundH(p.x, p.z); if (Math.hypot(p.x - MC.x, p.z - MC.z) < MR - 0.15) return MOUND.position.y + 0.18; const q = toH(p); if (Math.abs(q.x) < 1.45 && Math.abs(q.z) < 1.25) return Math.max(g, HY);
  if (Math.abs(q.x) < 0.55 && q.z >= 1.3 && q.z < 1.3 + 2 * RUN) { const i = Math.floor((q.z - 1.3) / RUN); return Math.max(g, HY - 0.06 - RISE * (i + 1)); } return g; }
const H_ = (x, z) => Hp(x, z);
const CAMB = H_(0.6, -10), DOORP = H_(1.0, -5.9), BOXD = H_(-1.3, -3.75), BEDP = H_(0.75, -4.05), INSIDE = H_(1.0, -4.75), MTOP = H_(1.0, -4.6);
const bobKeys = keyTrack([[0, H_(1.0, -6.4), CAMB], [9.6, H_(1.0, -6.4), CAMB], [10.8, H_(1.0, -6.3), DOORP], [15.8, H_(1.0, -6.3), DOORP], [16.3, H_(1.0, -6.3), H_(-0.45, -6.35)], [18.6, H_(1.0, -6.3), H_(-0.45, -6.35)],
  [19.8, H_(0.2, -6.35), H_(-0.15, -6.2)], [20.4, H_(0.2, -6.35), H_(-0.15, -6.2)], [24.4, H_(-0.95, -4.05), null], [25.4, H_(-0.95, -4.05), BOXD], [26.2, H_(-0.95, -4.05), H_(-1.75, -4.15)], [28.4, H_(-0.95, -4.05), H_(-1.75, -4.15)],
  [30.6, H_(1.0, -6.3), DOORP], [32.6, H_(1.0, -6.3), DOORP], [33.0, H_(1.0, -6.3), H_(2.2, -6.7)], [35.2, H_(1.7, -6.5), H_(2.2, -6.7)], [41.4, H_(1.7, -6.5), H_(2.2, -6.7)], [43.2, H_(1.7, -6.5), CAMB], [44.8, H_(1.0, -6.3), DOORP],
  [46.4, H_(1.0, -6.3), DOORP], [46.8, H_(1.0, -6.3), H_(0.0, -6.9)], [48.8, H_(0.45, -6.7), H_(0.0, -6.9)], [53.6, H_(0.45, -6.7), H_(0.0, -6.9)], [54.4, H_(0.45, -6.7), CAMB], [56.4, H_(1.65, -6.3), CAMB], [74.8, H_(1.65, -6.3), CAMB], [75.4, H_(1.65, -6.3), H_(1.0, -6.75)],
  [76.4, H_(1.65, -6.3), H_(3.0, -5.0)], [78.4, H_(3.0, -5.0), null], [80.4, H_(3.3, -2.6), null], [106.0, H_(3.3, -2.6), null], [108.4, H_(3.0, -5.2), null], [110.6, H_(1.0, -6.75), MTOP], [113.0, H_(1.0, -6.75), MTOP], [115.6, H_(1.0, -6.75), MTOP],
  [116.0, H_(1.0, -6.75), CAMB], [119.4, H_(1.0, -6.75), CAMB], [120.4, H_(1.0, -6.75), H_(0.3, -6.5)], [125.6, H_(1.0, -6.75), DOORP], [127.0, H_(1.0, -5.95), INSIDE], [128.0, INSIDE, BEDP], [131.0, INSIDE, BEDP], [132.4, INSIDE, H_(1.62, -4.3)], [133.6, INSIDE, H_(1.1, -3.3)],
  [135.8, INSIDE, H_(1.1, -3.3)], [136.4, INSIDE, DOORP], [138.4, INSIDE, DOORP], [138.6, H_(1.0, -5.85), CAMB], [146.4, H_(1.0, -5.85), CAMB], [146.8, H_(1.0, -5.85), INSIDE], [147.8, H_(1.0, -4.9), INSIDE], [163, H_(1.0, -4.9), INSIDE]]);
const liliKeys = keyTrack([[0, H_(-0.45, -6.35), H_(-0.15, -6.2)], [15.4, H_(-0.45, -6.35), H_(-0.15, -6.2)], [15.8, H_(-0.45, -6.35), H_(1.0, -6.3)], [19.8, H_(-0.45, -6.35), H_(1.0, -6.3)], [20.4, H_(-0.75, -6.1), null], [24.2, H_(-1.75, -4.25), null],
  [24.8, H_(-1.75, -4.25), H_(-0.95, -4.05)], [55.0, H_(-1.75, -4.25), H_(-0.95, -4.05)], [63.0, H_(-0.35, -7.25), H_(-0.35, -7.65)], [70.4, H_(-0.35, -7.25), H_(-0.35, -7.65)], [70.8, H_(-0.35, -7.25), H_(1.65, -6.3)], [72.4, H_(0.95, -6.85), H_(1.65, -6.3)],
  [76.6, H_(0.95, -6.85), H_(3.0, -5.0)], [79.6, H_(0.95, -6.85), CAMB], [80.6, H_(0.95, -6.85), H_(-0.55, -7.5)], [81.8, H_(-0.1, -6.9), DOORP], [92.6, H_(-0.1, -6.9), DOORP], [93.4, H_(0.4, -6.35), DOORP], [97.4, H_(0.4, -6.35), DOORP],
  [103.4, H_(0.4, -6.35), H_(3.0, -5.0)], [105.6, H_(0.4, -6.35), H_(3.0, -5.0)], [107.4, H_(1.55, -2.95), H_(1.0, -4.6)], [113.3, H_(1.55, -2.95), H_(1.0, -4.6)], [113.9, H_(2.35, -5.75), H_(1.0, -6.75)], [126.0, H_(2.35, -5.75), H_(1.0, -6.75)],
  [127.0, H_(1.75, -6.5), DOORP], [133.2, H_(1.75, -6.5), DOORP], [134.0, H_(1.05, -6.5), DOORP], [138.4, H_(1.05, -6.5), DOORP], [138.6, H_(0.15, -7.0), H_(1.0, -5.85)], [143.4, H_(0.15, -7.0), H_(1.0, -5.85)], [147.6, H_(-1.6, -6.9), null],
  [148.8, H_(-1.6, -6.9), H_(1.0, -5.85)], [163, H_(-1.6, -6.9), H_(1.0, -5.85)]]);
const klikKeys = keyTrack([[0, H_(2.9, -4.3), CAMB], [29.6, H_(2.9, -4.3), CAMB], [31.6, H_(2.2, -6.75), CAMB], [33.0, H_(2.2, -6.75), H_(1.0, -6.3)], [35.0, H_(2.2, -6.75), H_(1.7, -6.5)], [41.6, H_(2.2, -6.75), H_(1.7, -6.5)],
  [43.0, H_(2.2, -6.75), H_(1.0, -6.3)], [54.6, H_(2.2, -6.75), H_(1.65, -6.3)], [56.4, H_(-0.75, -7.65), null], [63.2, H_(-0.75, -7.65), H_(-0.35, -7.6)], [70.4, H_(-0.75, -7.65), H_(-0.35, -7.6)], [70.8, H_(-0.75, -7.65), H_(1.65, -6.3)], [80.0, H_(-0.75, -7.65), H_(1.65, -6.3)],
  [80.4, H_(-0.75, -7.65), CAMB], [81.4, H_(1.0, -6.2), DOORP], [87.6, H_(1.0, -6.2), DOORP], [88.4, H_(2.45, -6.45), DOORP], [97.6, H_(2.45, -6.45), H_(1.8, -6.3)], [101.4, H_(2.45, -6.45), H_(1.8, -6.3)], [103.4, H_(2.45, -6.45), H_(3.0, -5.0)],
  [105.6, H_(2.45, -6.45), H_(3.0, -5.0)], [107.6, H_(0.45, -3.0), H_(1.0, -4.6)], [113.3, H_(0.45, -3.0), H_(1.0, -4.6)], [113.9, H_(-0.3, -5.85), H_(1.0, -6.75)], [126.0, H_(-0.3, -5.85), H_(1.0, -6.75)], [127.0, H_(0.3, -6.45), DOORP],
  [133.2, H_(0.3, -6.45), DOORP], [134.0, H_(0.75, -6.2), DOORP], [138.4, H_(0.75, -6.2), DOORP], [138.6, H_(1.85, -7.0), H_(1.0, -5.85)], [143.6, H_(1.85, -7.0), H_(1.0, -5.85)], [148.0, H_(-2.3, -7.0), null], [163, H_(-2.3, -7.0), null]]);
const pipKeys = keyTrack([[0, H_(-1.0, -5.2), H_(1.0, -6.4)], [44.2, H_(-1.0, -5.2), H_(1.0, -6.4)], [45.8, H_(0.0, -6.9), H_(1.0, -6.3)], [47.0, H_(0.0, -6.9), H_(1.0, -6.3)], [47.4, H_(0.0, -6.9), H_(0.45, -6.7)], [55.0, H_(0.0, -6.9), H_(0.45, -6.7)],
  [63.4, H_(0.05, -7.7), H_(-0.35, -7.6)], [70.4, H_(0.05, -7.7), H_(-0.35, -7.6)], [70.8, H_(0.05, -7.7), H_(1.65, -6.3)], [80.0, H_(0.05, -7.7), H_(1.65, -6.3)], [80.4, H_(0.05, -7.7), CAMB], [87.6, H_(0.05, -7.7), DOORP],
  [88.6, H_(0.55, -6.35), DOORP], [89.4, H_(1.0, -5.95), INSIDE], [90.4, H_(0.85, -4.9), BEDP], [90.9, H_(0.85, -4.9), BEDP], [91.6, H_(1.0, -5.95), H_(1.0, -7.0)], [92.4, H_(-0.2, -6.85), CAMB], [103.0, H_(-0.2, -6.85), H_(3.0, -5.0)], [105.4, H_(-0.2, -6.85), H_(3.0, -5.0)],
  [107.4, H_(1.0, -2.85), H_(1.0, -4.6)], [113.3, H_(1.0, -2.85), H_(1.0, -4.6)], [113.9, MTOP, H_(1.0, -6.75)], [124.6, MTOP, H_(1.0, -6.75)], [125.2, H_(1.45, -6.15), DOORP], [133.2, H_(1.45, -6.15), DOORP], [134.0, H_(1.15, -6.05), DOORP], [138.4, H_(1.15, -6.05), DOORP],
  [138.6, H_(1.0, -7.3), H_(1.0, -5.85)], [143.2, H_(1.0, -7.3), H_(1.0, -5.85)], [148.4, H_(-0.9, -7.2), null], [163, H_(-0.9, -7.2), null]]);
/* Pip hops onto the top of the mound for the surprise */
const pipPos = (t) => { const r = pipKeys(t); if (t > 113.3 && t < 125.2) { const k = ss(seg(t, 113.3, 113.9)) * (1 - ss(seg(t, 124.6, 125.2))); return { p: r.p, face: r.face, y: lerp(surfaceY(r.p), MOUND.position.y + MR * MSY - 0.02, k) }; } return r; };
const bobPos = bobKeys, liliPos = liliKeys, klikPos = klikKeys;
const HZ = 20, NS = DUR * HZ + 2;
@@BUILDTABLES
const TB = buildTables(bobPos, 0.42), TL = buildTables(liliPos, 0.55), TK = buildTables(klikPos, 0.32), TP = buildTables(pipPos, 0.26);
const JUMPS = { bob: [[SURP + 0.05, 0.5, 0.25], [136.6, 0.4, 0.12]], lili: [[SURP, 0.5, 0.25], [80.8, 0.4, 0.12]], klik: [[SURP, 0.5, 0.3], [80.6, 0.45, 0.2], [41.8, 0.4, 0.15]], pip: [[SURP - 0.1, 0.55, 0.35], [69.4, 0.35, 0.1], [53.8, 0.4, 0.12]] };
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
const windK = (t) => 0.22 + 0.06 * Math.sin(t * 0.3);
const duskK = (t) => ss(seg(t, 136.0, 152.0));
const TIEP = () => { WM.updateMatrixWorld(true); return WM.localToWorld(V(0.27, 0.45, -0.27)); };
const kiteFrom = (anchor, len, up, t, seed = 0) => anchor.clone().addScaledVector(WDIR, len + 0.25 * Math.sin(t * 0.9 + seed)).add(V(0, up + 0.25 * Math.sin(t * 1.3 + seed) + 0.1 * Math.sin(t * 3.1), 0)).addScaledVector(V(-WDIR.z, 0, WDIR.x), 0.35 * Math.sin(t * 0.7 + seed));
/* hole size while Bob digs (seconds of digging) and Klik's big dig */
const DIGW = [[13.2, 15.6], [31.0, 32.4], [45.0, 46.0]];
const holeR = (t) => { let s = 0; for (const [a, b] of DIGW) s += Math.max(0, Math.min(t, b) - a); return 0.05 + 0.04 * s + (t > DIG0 ? 0.3 * ss(seg(t, DIG0, DIG1)) : 0); };
const DOORA = (t) => 1.7 * (ss(seg(t, OPEN, OPEN + 0.6)) * (1 - ss(seg(t, CLOSE, CLOSE + 0.6))));
function setProps(t) {
  bob.updateMatrixWorld(true); lili.updateMatrixWorld(true); klik.updateMatrixWorld(true); pip.updateMatrixWorld(true);
  const w = windK(t);
  ROWS.forEach((g) => { g.userData.m.scale.set(1, 1, 1); g.position.y = groundH(g.position.x, g.position.z) - 0.005; });
  SPROUTS.forEach((s) => { s.visible = true; s.userData.small.visible = false; s.userData.big.visible = true; s.scale.setScalar(1); });
  { SUN.visible = true; SUN.userData.st.scale.y = 1.25; SUN.userData.st.position.y = 0.625; SUN.userData.head.position.y = 1.25; SUN.userData.head.scale.setScalar(1); SUN.userData.head.rotation.set(-0.25 + 0.04 * Math.sin(t * 1.3), 0.03 * Math.sin(t * 0.9), 0); SUN.userData.petals.forEach((pv) => pv.scale.setScalar(1)); SUN.userData.bud.visible = false; SUN.userData.face.visible = true; SUN.userData.face.scale.setScalar(1); }
  SPADE.position.copy(Hy(0.05, 3.0, 0.25)); SPADE.quaternion.setFromAxisAngle(V(0, 1, 0), HROT).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 0.35));
  RAKE.position.copy(Hy(0.6, 4.55, 0.02)); RAKE.rotation.set(0, HROT + 1.2, 0); RAKE.rotateX(PI / 2); BASKET.position.copy(Hy(-0.2, 5.35, 0)); BASKET.rotation.set(0, HROT, 0); CAN.position.copy(Hy(-0.3, 3.55, 0)); CAN.rotation.set(0, HROT + 0.6, 0);
  POSTS.forEach((g, i) => { g.visible = true; g.scale.set(1, 1, 1); g.rotation.z = 0; }); const dk = duskK(t);
  LANT.forEach((L, i) => { L.G.visible = true; L.G.scale.setScalar(1); L.G.position.copy(i < 5 ? hookPos(i) : logHook()); L.G.rotation.set(0.05 * Math.sin(t * 1.7 + i), 0, 0.04 * Math.sin(t * 1.3 + i)); NK.setLantern(L, 0.0, t); });
  { LOG.userData.door.rotation.y = 0; LOG.userData.winM.emissiveIntensity = 0; OWLH.userData.eL.scale.y = OWLH.userData.eR.scale.y = 0.08; OWLEYEG.forEach((g) => (g.material.opacity = 0)); }
  /* EP7 windmill keeps turning, the kite flies from the tower */
  TSEG.forEach((g) => { g.visible = true; g.scale.set(1, 1, 1); }); WTOP.visible = LARM.visible = true; WTOP.scale.setScalar(1); LARM.scale.setScalar(1); HEAD.rotation.y = 2.75; ROTOR.rotation.z = -t * 1.6;
  SAILS.forEach((s, i) => { s.g.visible = true; s.arm.position.set(0, 0, 0); s.arm.rotation.set(0, 0, 0); s.arm.scale.setScalar(1); s.cl.rotation.y = 0.18 + 0.05 * Math.sin(t * 5 + i); });
  { ROPE.visible = LIFT.visible = true; const p = PULW(); LIFT.position.set(p.x, groundH(p.x, p.z) + 0.01, p.z); LIFT.rotation.set(0, HROT, 0); stretch(ROPE, p, LIFT.position.clone().add(V(0, 0.85, 0))); BLEAF.visible = true; BLEAF.position.copy(LIFT.position).add(V(0, 0.06, 0)); BLEAF.rotation.set(-PI / 2, 0, HROT); }
  { const a = TIEP(); const p = kiteFrom(a, 2.0, 2.6, t, 2); KITE.position.copy(p); KITE.lookAt(p.clone().addScaledVector(WDIR, -1).add(V(0, -0.7, 0))); KITE.rotateZ(0.15 * Math.sin(t * 2.1)); KITE.updateMatrixWorld(true); const bot = KITE.localToWorld(V(0, -0.31, 0)); const td = WDIR.clone().add(V(0, -0.9, 0)).normalize();
    KTAIL.position.copy(bot); KTAIL.quaternion.setFromUnitVectors(V(1, 0, 0), td); KTAIL.rotateX(0.5); KBOWS.forEach((b) => { b.b.position.copy(bot).addScaledVector(td, 0.9 * b.u); b.b.quaternion.copy(KTAIL.quaternion); });
    const P = KSTR.geometry.attributes.position; const br = KITE.localToWorld(V(0, 0.02, -0.18)); const sag = 0.12 * a.distanceTo(br) * 0.9; for (let i = 0; i < 32; i++) { const u = i / 31; const q = lerpV(a, br, u); q.y -= sag * Math.sin(u * PI) * (1 - 0.35 * u); P.setXYZ(i, q.x, q.y, q.z); } P.needsUpdate = true; }
  /* the burrow: hole grows (plug + dark disc), then the opening, door, window, lamp, sign, pots, mat, chimney, the room */
  { const r = holeR(t); const open = t > DIG1; MPLUG.visible = !open; HOLE.visible = !open; HOLE.scale.set(r, r * 1.05, 1); const hy = Math.max(r * 0.95, 0.06); const zz = -Math.sqrt(Math.max(0.01, MR * MR - (hy / MSY) ** 2)) - 0.03 - r * 0.12; HOLE.position.set(0, hy, zz);
    DIRTPILE.visible = t > 13.4; DIRTPILE.scale.set(0.4 + 1.6 * Math.min(1, r / 0.45), (0.4 + 1.6 * Math.min(1, r / 0.45)) * 0.5, 0.4 + 1.6 * Math.min(1, r / 0.45)); DIRTPILE.position.set(0.85, 0, -1.6);
    const pp = (t0, o, k = 1) => { const s = back(seg(t, t0, t0 + 0.35)); o.visible = t > t0; o.scale.setScalar(Math.max(0.01, s * k)); };
    pp(FR, FRAME); pp(DR, DOORPIV); pp(WN, WIN8); WIN8I.visible = t > WN; pp(LP, LAMP8); pp(SG[0] - 0.4, SIGN8); LETT.forEach((m, i) => pp(SG[i], m)); pp(POTS, POTS8[0]); pp(POTS + 0.2, POTS8[1]); pp(MATT, MAT8); pp(CHIM, CHIM8);
    pp(MOSS1 - 1.4, BED8); TABLE8.visible = PIC8.visible = RUG8.visible = t > DIG1; DOORPIV.rotation.y = DOORA(t);
    const night = dk; const lampOn = t > LP + 0.3 ? 1 : 0; BULB8.material.emissiveIntensity = lampOn * (0.6 + 2.4 * night); LAMPL.intensity = lampOn * (0.3 + 2.2 * night); LGLOW.material.opacity = lampOn * (0.15 + 0.7 * night);
    winM8.emissiveIntensity = t > 147.6 ? 2.0 * ss(seg(t, 147.6, 148.4)) : (t > WN ? 0.15 : 0); winM8.color.set(t > 147.6 ? "#ffe0a0" : "#9ad8ff"); ROOML.intensity = t > DIG1 + 2 ? 1.6 : 0; }
  /* favours: Lili's box, Klik's tangle, Pip's pebble */
  { let p; if (t < 20.2) p = Hy(-0.15, -6.2, 0); else if (t < 25.2) p = hands(RB).add(V(0, -0.18, 0)).addScaledVector(V(Math.sin(bob.rotation.y), 0, Math.cos(bob.rotation.y)), 0.18); else p = BOXD.clone().setY(groundH(BOXD.x, BOXD.z)); if (t > 20.0 && t < 20.6) p = lerpV(Hy(-0.15, -6.2, 0), p, ss(seg(t, 20.0, 20.6))); if (t > 24.9 && t < 25.4) p = lerpV(hands(RB).add(V(0, -0.18, 0)), BOXD.clone().setY(groundH(BOXD.x, BOXD.z)), ss(seg(t, 24.9, 25.4))); BOX8.position.copy(p); BOX8.rotation.set(0, HROT + (t > 20 && t < 25.4 ? bob.rotation.y - HROT : 0.3), 0); }
  { const vis = t > 30.0 && t < TANG1; TANGLE.visible = vis; TANGLE.position.copy(klik.position); TANGLE.rotation.y = klik.rotation.y; const k = t > TANG0 ? 1 - seg(t, TANG0, TANG1) : 1; TANGLE.children.forEach((r, i) => { r.visible = i < Math.ceil(7 * k); }); TANGLE.scale.setScalar(0.9 + 0.1 * k); }
  { let p; if (t < PEB) { pip.updateMatrixWorld(true); p = pip.localToWorld(V(0.12, 0.5, -0.14)); } else if (t < PEB + 0.8) p = hand(RB, 1).add(V(0, 0.02, 0)); else { const a = hand(RB, 1); p = arc(Hy(0.3, -6.7, 0.7), Hy(-0.8, -7.8, 0.04), Math.min(1, seg(t, PEB + 0.8, PEB + 1.6)), 0.6); } PEBBLE.position.copy(p); PEBBLE.visible = t < 60; PEBBLE.rotation.set(t * (t > PEB + 0.8 && t < PEB + 1.6 ? 9 : 0), 0, 0); }
}
let SNIPP = V();

/* @@ANIM */
const XP = (rig, f, name, k = 1) => { const m = f.mouthOpen || 0, o = rig.expr(name, k, f); if (m > 0.02) o.mouthOpen = clamp(m + (o.mouthOpen - m) * 0.25); return o; };
function place(c, p) { c.position.set(p.x, p.y, p.z); c.rotation.set(0, p.ry || 0, 0); }
const camPos = () => camera.position.clone();
function baseFace(who, t) { const tk = talkF(who, t); const sp = speaking(t); const target = sp && sp !== who ? headPos(who2c[sp]) : camPos(); return { tk, target }; }
function crouchR(rig, k, lean = 0.3) { rig.P.hips.position.y -= 0.07 * k; rig.P.body.rotation.x += lean * k; for (const l of [rig.P.legL, rig.P.legR]) { const u = l.userData; u.th.rotation.x -= 0.6 * k; if (u.sh) u.sh.rotation.x += 1.0 * k; } }
const shiver = (c, t, k) => { c.rotation.z = 0.035 * Math.sin(t * 38) * k; };
const PIPH = () => headPos(pip), BOBH = () => headPos(bob);
const finishFace = (c, R, f, tg, t, seed) => { const lk = gaze(c, R, tg, 1); f.look = f.look || lk; const sc = saccade(t, seed, 0.1); f.look = [f.look[0] + sc[0], f.look[1] + sc[1]]; R.face(f); };
const lookSpk = (who, t, dflt) => { const s = speaking(t); return s && s !== who ? headPos(who2c[s]) : dflt; };
const HOLEP = () => MOUND.localToWorld(V(0, 0.25, -1.35));
const dig = (rig, t, k = 1) => { const s = Math.sin(t * 9); armSet(rig, 1, 1.2 + 0.9 * s * k, -1.0, 0.4); armSet(rig, -1, 1.2 - 0.9 * s * k, -1.0, 0.4); };
const whisper = (rig, f) => { armSet(rig, 1, 1.5, -0.9, 1.6); f.mouthOpen = Math.min(f.mouthOpen || 0, 0.25); return f; };
function animBob(t) { const p = bobPose(t); place(bob, p); const sp = TB.spd(t); RB.pose({ t, walk: clamp(sp / 0.9), run: clamp((sp - 1.6) / 1.5), phase: TB.ph(t), jump: jumpK("bob", t) });
  const { tk, target } = baseFace("bob", t); let tg = target; let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t); bob.visible = !(t > 80.2 && t < 106.0);
  if (t < 9.6) { tg = t < 4.6 ? camPos() : HOLEP(); f = XP(RB, f, "excited", 1); if (t < 4.2) { armSet(RB, 1, 2.8, 0.1, 1.0); } }
  if (inW(t, 9.6, 15.8)) { tg = HOLEP(); f = XP(RB, f, t < 13 ? "hopeful" : "determined", 1); if (inW(t, 10.2, 12.6)) armSet(RB, 1, 2.2, -0.5, 0.3); if (inW(t, DIGW[0][0], DIGW[0][1])) { dig(RB, t); crouchR(RB, 0.35, 0.3); } }
  if (inW(t, 15.8, 30.6)) { tg = t < 20 ? headPos(lili) : t < 25.4 ? BOX8.position.clone().add(V(0, 0.3, 0)) : headPos(lili); f = XP(RB, f, t < 18.6 ? "surprise" : t < 25.4 ? "determined" : t < 28.4 ? "proud" : "hopeful", 0.9); if (inW(t, 20.2, 25.2)) { armSet(RB, 1, 1.4, -1.25, 0.4); armSet(RB, -1, 1.4, -1.25, 0.4); RB.P.body.rotation.x -= 0.08; } if (t > 28.4) tg = HOLEP(); }
  if (inW(t, 30.6, 33.0)) { tg = HOLEP(); f = XP(RB, f, "determined", 0.8); if (inW(t, DIGW[1][0], DIGW[1][1])) { dig(RB, t); crouchR(RB, 0.35, 0.3); } }
  if (inW(t, 33.0, 43.2)) { tg = headPos(klik); f = XP(RB, f, t < 35.8 ? "surprise" : t < TANG1 ? "think" : "joy", 0.9); if (inW(t, TANG0, TANG1)) { armSet(RB, 1, 1.4 + 0.5 * Math.sin(t * 12), -1.1, 0.4); armSet(RB, -1, 1.2, -1.1, 0.4); crouchR(RB, 0.3, 0.25); } }
  if (inW(t, 43.2, 46.4)) { tg = HOLEP(); f = XP(RB, f, "hopeful", 0.8); if (inW(t, DIGW[2][0], DIGW[2][1])) { dig(RB, t); crouchR(RB, 0.35, 0.3); } }
  if (inW(t, 46.4, 54.4)) { tg = PIPH(); f = XP(RB, f, t < 49.8 ? "curious" : t < PEB + 0.4 ? "determined" : "joy", 0.9); if (inW(t, 50.2, PEB + 0.8)) { armSet(RB, 1, 1.8, -0.9, 0.2); crouchR(RB, 0.35, 0.3); } if (inW(t, PEB + 0.8, PEB + 1.4)) armSet(RB, 1, 2.6, 0.3, 0.6); }
  if (inW(t, 54.4, 75.4)) { tg = t < 56.4 ? camPos() : lookSpk("bob", t, HOLEP()); f = XP(RB, f, t < 58.6 ? "tired" : t < 71 ? "sad" : "touched", 1); if (t > 56.4 && t < 75.0) { crouchR(RB, 0.9, 0.1); bob.position.y -= 0.12 * ss(seg(t, 56.4, 57.2)) * (1 - ss(seg(t, 74.6, 75.2))); } if (inW(t, 58.6, 63.2)) { tg = HOLEP(); f.look = [0, -0.35]; } }
  if (inW(t, 75.4, 106.0)) { tg = lookSpk("bob", t, headPos(lili)); f = XP(RB, f, "touched", 0.8); if (inW(t, 76.2, 77.2)) waveArm(RB, 1, t, 0.5); }
  if (inW(t, 106.0, SURP)) { tg = t < 110.6 ? camPos() : MOUND.localToWorld(V(0, 0.6, -1.3)); f = XP(RB, f, t < 110.6 ? "relief" : "curious", 0.9); if (t > 111) f = XP(RB, f, "surprise", 0.6); }
  if (inW(t, SURP, 125.6)) { tg = lookSpk("bob", t, t < 115.6 ? headPos(lili) : MOUND.localToWorld(V(0, 0.5, -1.3))); f = XP(RB, f, t < 115.4 ? "surprise" : t < 120.4 ? "awe" : "touched", 1); if (t < 115.4) { armSet(RB, 1, 2.9, 0.1, 1.2); armSet(RB, -1, 2.9, 0.1, 1.2); } if (t > 115.8 && t < 120.4) { f.sparkle = 1; f.tearL = 1; } if (t > 120.4) { f.sparkle = 1; armSet(RB, 1, 1.3, -0.9, 1.4); armSet(RB, -1, 1.3, -0.9, 1.4); } }
  if (inW(t, 125.6, 138.6)) { tg = t < 128 ? DOORP.clone().setY(0.6 + groundH(DOORP.x, DOORP.z)) : t < 131 ? BED8.getWorldPosition(V()) : t < 132.4 ? BED8.getWorldPosition(V()) : t < 133.6 ? TABLE8.getWorldPosition(V()).add(V(0, 0.5, 0)) : t < 136.2 ? PIC8.getWorldPosition(V()) : camPos(); f = XP(RB, f, t < 131 ? "awe" : t < 136.2 ? "touched" : "joy", 1); f.sparkle = 1; if (inW(t, 126.6, 127.6)) crouchR(RB, 0.4, 0.4); if (t > 136.2) { armSet(RB, 1, 1.3, -0.9, 1.4); armSet(RB, -1, 1.3, -0.9, 1.4); } }
  if (inW(t, 138.6, 147.8)) { tg = lookSpk("bob", t, headPos(lili)); f = XP(RB, f, "joy", 0.9); if (inW(t, 145.4, 146.8)) waveArm(RB, 1, t, 0.8); }
  if (t > 147.8 && t < ENDC) { tg = camPos(); f = XP(RB, f, "tired", 0.6); }
  if (t > ENDC) { tg = camPos(); waveArm(RB, 1, t); f = XP(RB, f, "joy", 1); bob.visible = true; }
  finishFace(bob, RB, f, tg, t, 1); RB.secondary(t, bobPose); }
function animLili(t) { const p = liliPose(t); place(lili, p); const sp = TL.spd(t); RL.pose({ t, walk: clamp(sp / 0.9), run: clamp((sp - 1.6) / 1.5), phase: TL.ph(t), jump: jumpK("lili", t) });
  const { tk, target } = baseFace("lili", t); let tg = target; let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  if (t < 15.4) { tg = BOX8.position.clone().add(V(0, 0.3, 0)); f = XP(RL, f, "think", 0.7); if (inW(t, 9, 15)) { armSet(RL, 1, 1.4, -1.2, 0.4); armSet(RL, -1, 1.4, -1.2, 0.4); crouchR(RL, 0.3, 0.3); } }
  if (inW(t, 15.4, 30.0)) { tg = lookSpk("lili", t, BOBH()); f = XP(RL, f, t < 18.6 ? "hopeful" : t < 26.4 ? "joy" : "touched", 0.9); if (inW(t, 15.6, 17.2)) waveArm(RL, -1, t, 0.6); }
  if (inW(t, 30.0, 63.0)) { tg = lookSpk("lili", t, BOBH()); f = XP(RL, f, t > 56 ? "sad" : "joy", 0.7); }
  if (inW(t, 63.0, 70.8)) { tg = t < 66.8 ? headPos(klik) : t < 69.4 ? camPos() : PIPH(); f = XP(RL, f, t < 66.8 ? "touched" : "sly", 1); f.smirk = 0.5; if (inW(t, 66.8, 69.0)) f = whisper(RL, f); crouchR(RL, 0.25, 0.35); }
  if (inW(t, 70.8, 80.6)) { tg = t < 76.6 ? BOBH() : t < 79.6 ? BOBH() : camPos(); f = XP(RL, f, t < 76.6 ? "touched" : "sly", 0.9); if (t > 79.6) { f.wink = 1; f.smirk = 0.8; } }
  if (inW(t, 80.6, 93.4)) { tg = t < 88 ? HOLEP() : PIPH(); f = XP(RL, f, "excited", 0.9); }
  if (inW(t, 93.4, 103.0)) { tg = t < FR ? camPos() : t < LP + 0.6 ? MOUND.localToWorld(V(0, 0.5, -1.3)) : LAMP8.getWorldPosition(V()).add(V(0, 1.0, 0)); f = XP(RL, f, "proud", 1); if (inW(t, FR - 0.2, LP + 0.4)) { armSet(RL, 1, 2.2 + 0.3 * Math.sin(t * 8), -0.6, 0.3); armSet(RL, -1, 1.6, -0.9, 0.3); } }
  if (inW(t, 103.0, SURP)) { tg = t < 105.6 ? BOBH() : MTOP.clone().setY(groundH(MTOP.x, MTOP.z) + 0.9); f = XP(RL, f, t < 105.6 ? "surprise" : "sly", 0.9); if (t > 107.4) { crouchR(RL, 0.7, 0.3); f = XP(RL, f, "excited", 0.7); f.smirk = 0.6; } }
  if (inW(t, SURP, 138.6)) { tg = lookSpk("lili", t, BOBH()); f = XP(RL, f, t < 115.6 ? "excited" : "touched", 1); if (t < 115.6) { armSet(RL, 1, 2.9, 0.1, 1.2); armSet(RL, -1, 2.9, 0.1, 1.2); } if (t > 133.8) { crouchR(RL, 0.25, 0.45); f.sparkle = 1; } }
  if (inW(t, 138.6, ENDC)) { tg = t < 147.6 ? BOBH() : MOUND.localToWorld(winPos(MR)); f = XP(RL, f, t < 149.4 ? "joy" : "excited", 0.9); if (inW(t, 140.2, 142.0)) waveArm(RL, -1, t, 0.7); if (t > 149.4) { tg = camPos(); armSet(RL, 1, 2.5, -0.3, 0.3); f.wink = t > 152 ? 1 : 0; } }
  if (t > ENDC) { tg = camPos(); waveArm(RL, -1, t + 0.4); f = XP(RL, f, "joy", 1); }
  finishFace(lili, RL, f, tg, t, 2); RL.secondary(t, liliPose); }
function animKlik(t) { const p = klikPose(t); place(klik, p); const sp = TK.spd(t); RK.pose({ t, walk: clamp(sp / 0.7), run: clamp((sp - 1.5) / 1.5), phase: TK.ph(t), jump: jumpK("klik", t) }); klik.scale.setScalar(1);
  const { tk, target } = baseFace("klik", t); let tg = target; let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) };
  if (inW(t, 29.6, 43.0)) { tg = lookSpk("klik", t, BOBH()); f = XP(RK, f, t < TANG0 ? "embarrassed" : t < TANG1 ? "surprise" : "excited", 1); clawUp(1, 0.4, 0.2 * Math.sin(t * 5)); clawUp(-1, 0.4, -0.2 * Math.sin(t * 5)); if (inW(t, TANG0, TANG1)) { klik.rotation.y += 4 * PI * ss(seg(t, TANG0, TANG1)); f.open = 0.5; } if (t > 41.4) { clawUp(1, 1, 0.3 * Math.sin(t * 8)); clawUp(-1, 1, -0.3 * Math.sin(t * 8)); } }
  if (inW(t, 43.0, 63.0)) { tg = lookSpk("klik", t, BOBH()); f = XP(RK, f, t > 56 ? "sad" : "joy", 0.7); }
  if (inW(t, 63.0, 70.8)) { tg = t < 64.4 ? BOBH() : t < 66.8 ? camPos() : headPos(lili); f = XP(RK, f, "sly", 1); f.smirk = 0.6; if (inW(t, 64.4, 66.6)) clawUp(1, 0.7, 0.2); }
  if (inW(t, 70.8, 81.4)) { tg = t < 80.4 ? BOBH() : camPos(); f = XP(RK, f, t < 80.4 ? "sly" : "excited", 1); if (t > 80.4) { clawUp(1, 1, 0.3); clawUp(-1, 1, -0.3); } }
  if (inW(t, 81.4, 88.4)) { tg = HOLEP(); f = XP(RK, f, "determined", 1); if (inW(t, DIG0, DIG1)) { const s = Math.sin(t * 26); clawUp(1, 0.3 + 0.35 * s, 0.3 * s); clawUp(-1, 0.3 - 0.35 * s, -0.3 * s); shiver(klik, t, 0.6); f.mouthOpen = 0.4; } }
  if (inW(t, 88.4, 103.0)) { tg = t < SG[0] - 0.8 ? PIPH() : SIGN8.getWorldPosition(V()).add(V(0, 0.66, 0)); f = XP(RK, f, t < 97.6 ? "joy" : "proud", 0.9); if (inW(t, SG[0] - 0.6, SG[2] + 0.4)) { clawUp(1, 0.8, 0.3 * Math.sin(t * 14)); } }
  if (inW(t, 103.0, SURP)) { tg = t < 105.6 ? BOBH() : MTOP.clone().setY(groundH(MTOP.x, MTOP.z) + 0.9); f = XP(RK, f, t < 105.6 ? "surprise" : "sly", 0.9); if (t > 107.6) f.smirk = 0.7; }
  if (inW(t, SURP, 138.6)) { tg = lookSpk("klik", t, BOBH()); f = XP(RK, f, t < 115.6 ? "excited" : t < 124.4 ? "proud" : "joy", 1); if (t < 115.6) { clawUp(1, 1, 0.3 * Math.sin(t * 8)); clawUp(-1, 1, -0.3 * Math.sin(t * 8)); } if (inW(t, 120.8, 124.2)) clawUp(1, 0.7, 0.2 * Math.sin(t * 3)); }
  if (inW(t, 138.6, ENDC)) { tg = t < 147.6 ? BOBH() : camPos(); f = XP(RK, f, "joy", 0.9); if (inW(t, 142.6, 144.4)) clawUp(1, 1, 0.4 * Math.sin(t * 10)); }
  if (t > ENDC) { clawUp(1, 1); RK.P.clawL.rotation.z = 0.5 * Math.sin(t * 11); f = XP(RK, f, "joy", 1); tg = camPos(); }
  finishFace(klik, RK, f, tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { const p = pipPose(t); place(pip, p); const sp = TP.spd(t); RP.pose({ t, walk: clamp(sp / 0.6), run: 0, phase: TP.ph(t), jump: jumpK("pip", t) });
  const { tk, target } = baseFace("pip", t); let tg = target; let f = { smile: 0.7, happy: 0.2, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6); let curl = 0, bristle = 0;
  if (t < 44.2) { tg = lookSpk("pip", t, BOBH()); f = XP(RP, f, "joy", 0.6); }
  if (inW(t, 44.2, 56.0)) { tg = t < 49.8 ? BOBH() : BOBH(); f = XP(RP, f, t < 49.8 ? "embarrassed" : t < PEB ? "nervous" : t < 53.6 ? "relief" : "joy", 1); if (t < PEB) { bristle = 0.3; armSet(RP, 1, 2.4, 0.6, 1.4); } if (inW(t, 49.8, PEB)) { f.open = 0.3; } }
  if (inW(t, 56.0, 63.4)) { tg = BOBH(); f = XP(RP, f, "sad", 0.7); }
  if (inW(t, 63.4, 70.8)) { tg = t < 69.4 ? headPos(lili) : camPos(); f = XP(RP, f, t < 69.4 ? "touched" : "excited", 1); if (t > 69.4) { f.sparkle = 1; armSet(RP, 1, 1.6, -0.9, 0.3); } }
  if (inW(t, 70.8, 87.6)) { tg = lookSpk("pip", t, BOBH()); f = XP(RP, f, "sly", 0.8); if (t > 80.4) f = XP(RP, f, "excited", 1); }
  if (inW(t, 87.6, 103.0)) { tg = t < 92 ? INSIDE.clone().setY(groundH(INSIDE.x, INSIDE.z) + 0.3) : camPos(); f = XP(RP, f, t < 92 ? "proud" : "joy", 1); if (inW(t, 87.6, 90.6)) { armSet(RP, 1, 1.3, -1.2, 0.3); armSet(RP, -1, 1.3, -1.2, 0.3); } }
  if (inW(t, 103.0, SURP)) { tg = t < 105.6 ? H_(3.0, -5.0).setY(0.8 + groundH(H_(3, -5).x, H_(3, -5).z)) : MTOP.clone().setY(groundH(MTOP.x, MTOP.z) + 0.9); f = XP(RP, f, t < 105.6 ? "surprise" : "excited", 1); if (t > 103 && t < 104.6) armSet(RP, 1, 2.5, -0.3, 0.3); if (t > 107.4) { pip.visible = true; } }
  if (inW(t, SURP, 138.6)) { tg = lookSpk("pip", t, BOBH()); f = XP(RP, f, t < 115.6 ? "excited" : t < 124.6 ? "touched" : "joy", 1); if (t < 115.6) { armSet(RP, 1, 2.9, 0.1, 1.2); armSet(RP, -1, 2.9, 0.1, 1.2); bristle = 0.6; } if (inW(t, 124.6, 126.0)) { armSet(RP, 1, 1.6, -1.0, 0.2); tg = DOORP.clone().setY(0.5 + groundH(DOORP.x, DOORP.z)); } if (t > 133.8) { f.sparkle = 1; } }
  if (inW(t, 138.6, ENDC)) { tg = t < 147.6 ? BOBH() : camPos(); f = XP(RP, f, "joy", 0.9); if (inW(t, 141.4, 143.0)) waveArm(RP, 1, t, 0.7); }
  if (t > ENDC) { waveArm(RP, 1, t, 0.8); f = XP(RP, f, "joy", 1); tg = camPos(); }
  finishFace(pip, RP, f, tg, t, 4); RP.curl(curl, bristle); RP.secondary(t, pipPose); }

/* @@PARTICLES */
let confettiAt = [SURP + 0.05]; let confettiCenter = [Hy(1.0, -5.9, 1.2)];
for (const [a, b] of DIGW) for (let tt = a + 0.1; tt < b; tt += 0.35) burst(tt, Hy(1.0, -6.0, 0.15), "#8a6440", 6, 1.1, 0.025, 0.5, 1.4, 6);
for (let tt = DIG0 + 0.1; tt < DIG1; tt += 0.12) burst(tt, Hy(1.0, -6.0, 0.3), "#8a6440", 7, 2.0, 0.03, 0.6, 2.2, 6);
burst(DIG1, Hy(1.0, -6.0, 0.4), "#ffe86a", 16, 1.2, 0.03, 0.6, 1.0, 1);
[FR, DR, WN, LP, ...SG, POTS, MATT, CHIM].forEach((t0, i) => burst(t0 + 0.05, Hy(1.0 + (i % 3 - 1) * 0.4, -5.95, 0.5), ["#ffe86a", "#7ae0a0", "#9ad8ff"][i % 3], 10, 0.9, 0.022, 0.5, 1.0, 1));
burst(MOSS1 - 1.3, Hy(0.8, -4.0, 0.3), "#b8ff90", 12, 0.6, 0.02, 0.6, 1.0, 0.5);
burst(TANG1, Hy(2.2, -6.75, 0.4), "#ffffff", 12, 1.0, 0.02, 0.5, 1.0, 1);
burst(PEB + 0.02, Hy(0.05, -6.85, 0.6), "#ffe86a", 8, 0.7, 0.02, 0.4, 1.0, 1);
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#e3d6b4", 8, 0.8, 0.025, 0.45, 0.35, 2); });

/* @@SHOTS */
/* EP8 upgrade: every shot can move (cine dolly / orbit / crane) and the lens focuses on the subject (depth of field) */
const CH = (x, z, dy, lx, lz, ldy, fov = 34) => C(Hy(x, z, dy), Hy(lx, lz, ldy), fov);
const MV = (a, b, fov, e) => (u, t, d) => { const k = (CINE.ease[e || "io"])(Math.min(1, u / d)); return C(lerpV(Hy(...a.slice(0, 3)), Hy(...b.slice(0, 3)), k), lerpV(Hy(...a.slice(3)), Hy(...b.slice(3)), k), fov); };
const ORB = (cx, cz, r, a0, a1, h, lh, fov) => (u, t, d) => { const c = Hy(cx, cz, 0); const k = CINE.ease.io(Math.min(1, u / d)); const a = HROT + a0 + (a1 - a0) * k; return C(V(c.x + Math.sin(a) * r, c.y + h, c.z + Math.cos(a) * r), V(c.x, c.y + lh, c.z), fov); };
const SHOTS = [
  [0, MV([1.0, -9.2, 0.6, 1.0, -6.4, 0.7], [1.0, -8.2, 0.75, 1.0, -6.4, 0.75], 30, "out")],
  [3.2, MV([2.6, -8.0, 0.9, 1.0, -5.6, 0.7], [1.8, -8.6, 1.1, 1.0, -5.4, 0.7], 40)],
  [LOGO0 - 0.2, (u) => CH(0.8, -10.6, 1.4, 0.9, -4.8, 1.8 + u * 0.3, 46)],
  [9.6, MV([2.8, -6.2, 0.75, 1.0, -6.15, 0.5], [2.6, -5.95, 0.7, 1.0, -6.2, 0.45], 36)],
  [15.4, MV([0.7, -7.7, 0.95, -0.45, -6.35, 0.95], [0.55, -7.4, 0.95, -0.45, -6.35, 0.95], 32)],
  [18.6, () => CH(1.6, -8.0, 0.8, 1.0, -6.3, 0.75, 30)],
  [19.8, (u, t) => { const b = toH(bob.position); return CH(-1.2, -2.6, 1.2, b.x, b.z, 0.6, 40); }],
  [25.8, () => CH(-0.2, -5.0, 0.95, -1.75, -4.25, 0.95, 32)],
  [28.2, (u, t) => { const b = toH(bob.position); return CH(b.x - 0.4, b.z - 2.6, 0.8, b.x, b.z, 0.6, 40); }],
  [32.2, MV([3.0, -8.6, 0.6, 2.2, -6.75, 0.4], [2.7, -8.2, 0.55, 2.2, -6.75, 0.35], 32)],
  [35.6, () => CH(2.0, -8.6, 0.9, 1.9, -6.6, 0.5, 38)],
  [41.4, () => CH(3.2, -9.0, 0.7, 1.95, -6.6, 0.5, 32)],
  [43.2, () => CH(2.6, -8.6, 0.9, 1.2, -6.3, 0.6, 38)],
  [45.8, MV([1.5, -8.0, 0.55, 0.0, -6.9, 0.38], [1.4, -7.8, 0.55, 0.0, -6.9, 0.38], 30)],
  [49.6, () => CH(0.2, -8.7, 0.7, 0.25, -6.8, 0.5, 34)],
  [53.6, () => CH(1.6, -8.2, 0.6, 0.2, -6.85, 0.45, 32)],
  [56.2, MV([1.65, -9.6, 0.9, 1.4, -6.0, 0.8], [1.65, -8.3, 0.55, 1.65, -6.3, 0.45], 34, "sine")],
  [64.2, MV([-0.35, -9.5, 0.7, -0.35, -7.55, 0.55], [-0.35, -9.1, 0.6, -0.35, -7.55, 0.5], 32)],
  [70.6, () => CH(3.0, -7.4, 0.8, 1.3, -6.6, 0.6, 36)],
  [75.8, MV([2.6, -8.8, 0.9, 1.9, -6.2, 0.6], [2.6, -8.8, 1.0, 3.1, -4.2, 0.7], 40)],
  [79.4, () => CH(0.4, -9.6, 0.8, 0.0, -7.2, 0.7, 34)],
  [81.2, ORB(1.0, -5.9, 2.1, PI - 0.9, PI - 0.2, 0.8, 0.35, 40)],
  [86.0, () => CH(1.0, -8.0, 0.7, 1.0, -6.0, 0.4, 34)],
  [87.8, MV([0.0, -7.8, 0.6, 1.0, -5.9, 0.4], [1.0, -7.4, 0.55, 1.0, -5.6, 0.4], 38)],
  [92.4, ORB(1.0, -5.9, 3.2, PI - 0.6, PI + 0.5, 1.2, 0.6, 40)],
  [97.6, MV([1.9, -8.4, 0.75, 2.15, -6.4, 0.5], [1.95, -8.1, 0.75, 2.15, -6.4, 0.5], 34)],
  [101.0, (u) => CH(1.0, -9.4 + u * 0.1, 1.6 - u * 0.05, 1.0, -5.0, 0.6, 46)],
  [102.8, () => CH(3.6, -4.8, 0.8, 1.0, -6.6, 0.5, 40)],
  [104.8, (u) => CH(2.2, -9.4, 1.0, 1.4, -4.6, 0.6, 44)],
  [106.0, MV([2.0, -9.6, 0.8, 3.1, -4.6, 0.7], [1.6, -9.4, 0.8, 1.0, -6.75, 0.7], 40)],
  [110.8, MV([1.0, -9.2, 0.6, 1.0, -6.0, 0.6], [1.0, -8.6, 0.55, 1.0, -5.6, 0.7], 34)],
  [SURP - 0.1, (u) => CH(1.0, -9.6 - u * 0.1, 1.1, 1.0, -5.0, 0.9, 50)],
  [114.4, () => CH(1.55, -6.0, 0.8, 1.0, -6.8, 0.65, 46)],
  [115.6, MV([1.0, -8.5, 0.75, 1.0, -6.75, 0.65], [1.0, -8.2, 0.75, 1.0, -6.75, 0.65], 38)],
  [120.6, () => CH(-1.2, -7.3, 0.6, -0.3, -5.85, 0.4, 34)],
  [124.4, () => CH(2.9, -7.6, 1.0, 1.1, -5.7, 0.6, 40)],
  [125.6, MV([1.0, -8.4, 0.7, 1.0, -5.6, 0.6], [1.0, -6.5, 0.65, 1.0, -4.2, 0.55], 44, "io")],
  [128.0, MV([1.4, -3.7, 0.8, 1.0, -4.75, 0.6], [1.3, -3.85, 0.75, 1.0, -4.75, 0.6], 50)],
  [131.0, () => CH(0.3, -4.7, 0.65, 0.8, -4.0, 0.3, 50)],
  [132.4, () => CH(1.95, -4.55, 0.8, 1.0, -4.75, 0.65, 44)],
  [133.6, MV([1.3, -3.85, 0.72, 1.0, -4.75, 0.62], [1.25, -3.9, 0.7, 1.0, -4.75, 0.62], 40)],
  [134.4, () => CH(0.45, -4.3, 0.65, 1.0, -6.05, 0.5, 50)],
  [136.2, () => CH(1.15, -5.7, 0.6, 1.0, -4.75, 0.6, 44)],
  [138.6, MV([1.0, -9.4, 1.0, 1.0, -6.0, 0.6], [1.0, -9.0, 1.0, 1.0, -6.0, 0.6], 40)],
  [143.4, MV([1.1, -8.0, 0.9, 1.0, -5.85, 0.6], [1.05, -7.7, 0.85, 1.0, -5.85, 0.6], 34)],
  [146.6, (u) => CH(1.2 - u * 0.1, -9.8 - u * 0.15, 1.2 + u * 0.1, 0.6, -5.4, 0.8, 46)],
  [149.4, () => CH(-1.5, -9.4, 0.95, -1.6, -6.95, 0.8, 38)],
  [151.8, (u) => CH(1.0, -10.6 - u * 0.2, 1.2 + u * 0.15, 1.0, -5.0, 1.1, 44)],
];
/* moves need the shot length: pass it as the third argument */
SHOTS.forEach((s, i) => { const f = s[1], d = (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : DUR) - s[0]; s[1] = (u, t) => f(u, t, d); });
/* @@OVERLAY */
SPEAK_COL.pip = "#e0a870";
function overlay(t) { const g = g2, s = W / 1920;
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(SURP, "SURPRISE!", Hy(1.0, -5.0, 1.9), "#ffc83a", -0.06, 130);
  pop(PEB, "pop!", Hy(0.0, -6.9, 0.9), "#ffe86a", 0.1, 70);
  if (t > LOGO0 && t < 9.4) { g.save(); g.globalAlpha = seg(t, 6.8, 7.2) * (1 - seg(t, 8.7, 9.2)); text(g, "Episode 8:  Bob's Cozy Burrow", W / 2, H * 0.68, 60 * s, "#ffd890", { sc: back(seg(t, 6.8, 7.2)) }); g.restore(); }
  if (t > 149.8 && t < ENDC) { for (let i = 0; i < 3; i++) { const t0 = 150.2 + i * 1.6, u = seg(t, t0, t0 + 3.0); if (u <= 0 || u >= 1) continue; const sp = toScreen(MOUND.localToWorld(winPos(MR)).add(V(0.1 + u * 0.4, 0.2 + u * 0.8, 0))); g.save(); g.globalAlpha = Math.sin(u * PI); text(g, "z", sp.x, sp.y, (50 + 30 * u) * s, "#ffffff", { rot: -0.2 }); g.restore(); } }
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "See you next time!", W / 2, H * 0.64, 76 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "Bob helps everyone, so everyone helped Bob!", W / 2, H * 0.75, 48 * s, "#ffd890"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp8.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

/* @@RENDER */
function renderAt(t) {
  const sh = shot(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  animBob(t); animLili(t); animKlik(t); animPip(t); setProps(t); WV.update(t); setParticles(t);
  const s2 = shot(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); LOOKC = s2.look.clone();
  NK.update(t, { dusk: duskK(t), night: 0 }, camera, sh.look); NK.setWindows(duskK(t) * 0.8); FF.update(t, 0, groundH); FF2.update(t, 0, groundH); WD.update(t, windK(t), camera); TUFT8.visible = camera.position.distanceTo(V(MC.x, MOUND.position.y, MC.z)) > MR + 0.05;
  const far = sh.pos.distanceTo(sh.look) > 25; WV.focus(far ? sh.look.clone() : sh.look); WV.sun.shadow.camera.left = WV.sun.shadow.camera.bottom = far ? -40 : -9; WV.sun.shadow.camera.right = WV.sun.shadow.camera.top = far ? 40 : 9; WV.sun.shadow.camera.updateProjectionMatrix();
  /* depth of field: focus on the look point, more blur for tighter lenses */
  const ap = s2.fov <= 30 ? 0.035 : s2.fov <= 36 ? 0.025 : s2.fov <= 44 ? 0.014 : 0.006;
  CINE.render(scene, camera, { focus: CINE.focusOn(camera, s2.look), aperture: t > LOGO0 && t < 9.4 ? 0 : ap, maxBlur: 0.012 });
  const LT = t > LOGO0 && t < 9.4;
  if (LOGO && (LT || t > ENDC)) { const lt = LT ? t - LOGO0 : t - ENDC; const a = LT ? 1 - ss(seg(t, 8.6, 9.2)) : 1; LOGO.update(lt, a, t > ENDC ? seg(t, ENDC, ENDC + 0.5) : 0.25 * Math.min(seg(t, LOGO0, LOGO0 + 0.4), 1 - seg(t, 8.6, 9.2))); LOGO.camera.aspect = W / H; LOGO.camera.updateProjectionMatrix();
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(LOGO.scene, LOGO.camera); renderer.autoClear = true; }
  g2.filter = "saturate(1.12) contrast(1.05)"; g2.drawImage(renderer.domElement, 0, 0); g2.filter = "none";
  const vg = g2.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, H * 1.05); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, `rgba(20,10,40,${0.25 + 0.1 * duskK(t)})`); g2.fillStyle = vg; g2.fillRect(0, 0, W, H);
  overlay(t);
}
window.renderAt = renderAt; window.DUR = DUR; window.__D = { WV, Lc, Hp, Hy, HG, scene, bob, lili, klik, pip, camera, HY, MOUND, KITE, WM };
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
