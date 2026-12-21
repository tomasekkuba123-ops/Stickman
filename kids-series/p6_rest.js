/* @@MOTION */
function surfaceY(p) { const g = groundH(p.x, p.z); const q = toH(p); if (Math.abs(q.x) < 1.45 && Math.abs(q.z) < 1.25) return Math.max(g, HY);
  if (Math.abs(q.x) < 0.55 && q.z >= 1.3 && q.z < 1.3 + 2 * RUN) { const i = Math.floor((q.z - 1.3) / RUN); return Math.max(g, HY - 0.06 - RISE * (i + 1)); } return g; }
const H_ = (x, z) => Hp(x, z);
const CAMF = H_(-1.2, 8), DOWNP = H_(-4.5, 2.8), UPP = H_(1.5, 2.4);
const PT = (i) => POST0 + i * POSTD, HT = (i) => HANG0 + i * HANGD;
/* the walk: Pip's x along the path; the others keep formation around him */
const WK = [[WALK0, 0.9], [91.8, -0.45], [96.6, -0.65], [98.0, -0.95], [103.0, -1.1], [105.8, -1.9], [LOOKUP + 0.2, -2.05], [117.0, -2.25], [ARRIVE, -3.5]];
const walkX = (t) => { let i = 0; while (i < WK.length - 1 && WK[i + 1][0] <= t) i++; const a = WK[i], b = WK[i + 1]; if (!b) return a[1]; return lerp(a[1], b[1], ss(seg(t, a[0], b[0]))); };
const PZ = (x, dz = 0) => H_(x, PATHZ(x) + dz);
const HOOKH = toH(logHook()), DOORH = toH(LOGDOOR()); const PEND = H_(-3.9, 2.75), PHK = H_(lerp(HOOKH.x, -3.9, 0.45), lerp(HOOKH.z, 2.75, 0.45)), PDOOR = H_(DOORH.x, DOORH.z);
const bobKeys0 = keyTrack([[0, H_(-0.85, 5.35), H_(0.43, 5.67)], [3.4, H_(-0.85, 5.35), CAMF], [15.4, H_(-0.85, 5.35), CAMF], [16.0, H_(-0.85, 5.35), H_(-2.35, 3.0)], [23.0, H_(-0.85, 5.35), H_(-2.35, 3.0)], [24.6, H_(-1.55, 3.05), H_(-2.35, 3.0)], [31.4, H_(-1.55, 3.05), H_(-2.35, 3.0)], [32.0, H_(-1.55, 3.05), H_(-0.9, 5.4)], [WORK0, H_(-1.55, 3.05), null],
  [POST0 - 0.4, PZ(POSTX[0]), H_(POSTX[0], 1.0)], ...POSTX.map((x, i) => [PT(i) - 0.35, PZ(x), H_(x, 1.0)]), [PT(4) + 0.5, PZ(POSTX[4]), H_(POSTX[4], 1.0)], [PT(4) + 2.4, H_(-2.8, 3.25), H_(1.5, 0.5)], [HT(3) - 1.2, H_(-2.8, 3.25), H_(1.5, 0.5)],
  [HT(3) + 0.4, PZ(POSTX[4], -0.15), H_(POSTX[4], 0.6)], [BHANG + 0.5, PZ(POSTX[4], -0.15), H_(POSTX[4], 0.6)], [73.6, H_(0.35, 2.45), DOWNP], [WALK0, H_(0.35, 2.45), DOWNP]]);
const liliKeys0 = keyTrack([[0, H_(-1.6, 5.0), H_(0.43, 5.67)], [9.6, H_(-1.6, 5.0), H_(-3.0, 7.5)], [12.4, H_(-1.6, 5.0), CAMF], [16.0, H_(-1.6, 5.0), H_(-2.35, 3.0)], [31.2, H_(-1.6, 5.0), H_(-2.35, 3.0)], [32.0, H_(-0.9, 5.4), CAMF], [38.6, H_(-0.9, 5.4), CAMF], [39.0, H_(-0.9, 5.4), CAMF],
  [WORK0 + 0.4, H_(-0.9, 5.4), null], [50.8, H_(1.85, 3.0), WB2], [LIGHTIN - 0.7, H_(1.85, 3.0), WB2], [LIGHTIN - 0.1, H_(2.3, 3.62), H_(1.5, 4.5)], [69.4, H_(2.3, 3.62), H_(1.5, 4.5)], [70.6, H_(1.45, 2.85), WB2], [WALK0, H_(1.45, 2.85), WB2]]);
const klikKeys0 = keyTrack([[0, H_(-0.15, 6.15), CAMF], [1.4, H_(-0.15, 6.15), H_(0.43, 5.67)], [9.6, H_(-0.15, 6.15), H_(-1.6, 5.0)], [12.6, H_(-0.15, 6.15), H_(-0.85, 5.35)], [15.6, H_(-1.9, 3.95), H_(-2.35, 3.0)], [38.4, H_(-1.9, 3.95), H_(-2.35, 3.0)], [38.8, H_(-1.9, 3.95), CAMF], [WORK0 + 0.3, H_(-1.9, 3.95), null], [51.0, H_(0.55, 3.6), WB2], [KPICK - 0.6, H_(0.55, 3.6), WB2], [KPICK + 0.2, H_(1.35, 4.35), H_(1.35, 3.95)],
  ...POSTX.map((x, i) => [HT(i) - 0.25, PZ(x, 0.12), H_(x, 1.0)]), [SNIP + 1.6, PZ(POSTX[4] + 0.25, 0.25), H_(POSTX[4], 1.0)], [68.4, PZ(POSTX[4] + 0.25, 0.25), H_(POSTX[4], 1.0)], [72.2, H_(1.95, 2.6), DOWNP], [WALK0, H_(1.95, 2.6), DOWNP]]);
const pipKeys0 = keyTrack([[0, P_PEEK, H_(-0.15, 6.15)], [1.4, P_PEEK, H_(-0.15, 6.15)], [2.4, H_(0.25, 5.95), H_(-0.15, 6.15)], [3.2, H_(0.25, 5.95), H_(-1.0, 8.0)], [9.6, H_(0.25, 5.95), H_(-1.6, 5.0)], [12.4, H_(0.25, 5.95), H_(-0.85, 5.35)], [13.8, H_(0.25, 5.95), null], [16.2, H_(-2.35, 3.0), LOGC], [24.6, H_(-2.35, 3.0), LOGC],
  [25.4, H_(-2.35, 3.0), H_(-1.55, 3.05)], [31.0, H_(-2.35, 3.0), H_(-1.55, 3.05)], [32.0, H_(-2.35, 3.0), H_(-0.9, 5.4)], [WORK0 + 0.6, H_(-2.35, 3.0), null], [50.4, H_(1.2, 3.0), WB2], [69.6, H_(1.2, 3.0), WB2], [70.6, H_(2.1, 3.6), H_(2.0, 3.95)], [71.6, H_(2.1, 3.6), H_(2.0, 3.95)], [73.4, H_(0.9, 3.15), DOWNP], [WALK0, H_(0.9, 3.15), DOWNP]]);
const walkPose = (dx, dz) => (t) => ({ p: PZ(walkX(t) + dx, dz), face: null });
const endKeys = (who) => ({ bob: [[ARRIVE + 0.6, H_(-3.1, 3.25), PEND], [BACK0, H_(-3.1, 3.25), PEND], [BACK0 + 0.6, H_(-3.1, 3.25), UPP], [ENDC, H_(-0.9, 3.25), UPP], [ENDC + 8, H_(-0.9, 3.25), CAMF]],
  lili: [[ARRIVE + 0.8, H_(-2.8, 2.25), PEND], [BACK0 + 0.3, H_(-2.8, 2.25), PEND], [BACK0 + 0.9, H_(-2.8, 2.25), UPP], [ENDC, H_(-0.35, 2.85), UPP], [ENDC + 8, H_(-0.35, 2.85), CAMF]],
  klik: [[ARRIVE + 0.7, H_(-3.45, 3.55), PEND], [BACK0 + 0.6, H_(-3.45, 3.55), PEND], [BACK0 + 1.2, H_(-3.45, 3.55), UPP], [ENDC, H_(-1.45, 3.15), UPP], [ENDC + 8, H_(-1.45, 3.15), CAMF]],
  pip: [[ARRIVE, PEND, H_(-3.0, 2.8)], [139.6, PEND, H_(-3.0, 2.8)], [140.3, PHK, H_(HOOKH.x, HOOKH.z)], [141.0, PHK, H_(HOOKH.x, HOOKH.z)], [141.6, PHK, H_(-3.0, 2.8)], [143.0, PHK, H_(-3.0, 2.8)], [144.0, PDOOR, LOGC], [ENDC + 8, PDOOR, LOGC]] })[who];
const phased = (k0, dx, z, who) => { const kE = keyTrack(endKeys(who)); const kw = walkPose(dx, z); return (t) => { if (t < WALK0) return k0(t); if (t < ARRIVE) { const r = kw(t); if (t > LOOKUP - 0.4 && t < 117.0) r.face = PZ(walkX(t) - 1.0, -0.4); else if (t > 96.6 && t < 98.0 && who !== "pip") r.face = OWLP.clone(); return r; } if (t < ARRIVE + 0.8) { const a = kw(ARRIVE), b = kE(t); return { p: lerpV(a.p, b.p, ss(seg(t, ARRIVE - 0.2, ARRIVE + 0.8))), face: b.face }; } return kE(t); }; };
const bobPos = phased(bobKeys0, 0.05, -0.36, "bob"), liliPos = phased(liliKeys0, 0.9, 0.3, "lili"), klikPos = phased(klikKeys0, 0.75, -0.3, "klik"), pipPos = phased(pipKeys0, 0, 0.12, "pip");
const HZ = 20, NS = DUR * HZ + 2;
@@BUILDTABLES
const TB = buildTables(bobPos, 0.42), TL = buildTables(liliPos, 0.55), TK = buildTables(klikPos, 0.32), TP = buildTables(pipPos, 0.26);
const JUMPS = { bob: [...POSTX.map((x, i) => [PT(i) - 0.3, 0.32, 0.18]), [BONK + 0.05, 0.3, 0.06]], lili: [[38.8, 0.4, 0.12]], klik: [[38.8, 0.45, 0.2], ...[0, 1, 2, 3].map((i) => [HT(i) - 0.2, 0.42, 0.26]), [SNIP - 0.2, 0.42, 0.26], [ENDC + 0.8, 0.4, 0.15]], pip: [[2.0, 0.35, 0.1], [87.0, 0.4, 0.1], [119.0, 0.4, 0.12]] };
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
const fwdOf = (c) => V(Math.sin(c.rotation.y), 0, Math.cos(c.rotation.y));
const arc = (a, b, k, h) => { const p = lerpV(a, b, k); p.y += Math.sin(k * PI) * h; return p; };
/* sky: golden dusk -> blue hour (story) -> full night (lanterns) */
const nightK = (t) => 0.3 * ss(seg(t, 13.0, 24.0)) + 0.7 * ss(seg(t, NIGHT0, NIGHT1));
const groundSpot = (x, z, dy) => Hy(x, z, dy);
const rowSpot = (i) => Hy(0.95 + 0.21 * i, 3.95, 0.12);
function setProps(t) {
  bob.updateMatrixWorld(true); lili.updateMatrixWorld(true); klik.updateMatrixWorld(true); pip.updateMatrixWorld(true);
  ROWS.forEach((g) => { g.userData.m.scale.set(1, 1, 1); g.position.y = groundH(g.position.x, g.position.z) - 0.005; });
  SPROUTS.forEach((s) => { s.visible = true; s.userData.small.visible = false; s.userData.big.visible = true; const wob = 1 + 0.04 * Math.sin(t * 2 + s.userData.i); s.userData.big.scale.set(wob, 1, wob); s.scale.setScalar(1); });
  { const w = windK(t); SUN.visible = true; SUN.userData.st.scale.y = 1.25; SUN.userData.st.position.y = 0.625; SUN.userData.head.position.y = 1.25; SUN.userData.head.scale.setScalar(1); SUN.userData.head.rotation.set(-0.25 + 0.04 * Math.sin(t * 1.3) + 0.12 * w * Math.sin(t * 3.1), 0.03 * Math.sin(t * 0.9), 0.1 * w * Math.sin(t * 2.3)); SUN.rotation.z = 0.04 * w * Math.sin(t * 2.1);
    SUN.userData.petals.forEach((pv) => pv.scale.setScalar(1)); SUN.userData.bud.visible = false; SUN.userData.face.visible = true; SUN.userData.face.scale.setScalar(1); }
  SPADE.position.copy(Hy(0.05, 3.0, 0.25)); SPADE.quaternion.setFromAxisAngle(V(0, 1, 0), HROT).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 0.35));
  RAKE.position.copy(Hy(0.6, 4.55, 0.02)); RAKE.rotation.set(0, HROT + 1.2, 0); RAKE.rotateX(PI / 2);
  BASKET.position.copy(Hy(-0.2, 5.35, 0)); BASKET.rotation.set(0, HROT, 0);
  CAN.position.copy(Hy(-0.3, 3.55, 0)); CAN.rotation.set(0, HROT + 0.6, 0);
  /* posts: pop out of the ground when Bob stomps */
  POSTS.forEach((g, i) => { const k = back(seg(t, PT(i), PT(i) + 0.3)); g.visible = t > PT(i); g.scale.set(1, Math.max(0.01, k), 1); g.rotation.z = 0.08 * windK(t) * Math.sin(t * 2.7 + i); });
  /* lanterns: folded by Pip (pop onto the row by the stump) -> Klik carries a stack -> hung on hooks; #4 is snipped onto Bob's helmet; #5 is Pip's own */
  const ws = windK(t);
  LANT.forEach((L, i) => { const tf = FOLD0 + i * FOLDD; let p, vis = t > tf, sc = back(seg(t, tf, tf + 0.3)), sway = 0;
    const stackP = (j) => clawTip(1).add(V(0, -0.06 + 0.2 * j, 0)).addScaledVector(fwdOf(klik), 0.05);
    if (i < 5) { const hangT = i < 4 ? HT(i) : BHANG; const nLeft = [0, 1, 2, 3, 4].filter((j) => (j < 4 ? HT(j) : SNIP) > t).indexOf(i);
      if (t < KPICK) p = rowSpot(i);
      else if (i < 4 && t < hangT) { const k0 = ss(seg(t, KPICK, KPICK + 0.4)); p = lerpV(rowSpot(i), stackP(Math.max(0, nLeft)), k0); if (t > hangT - 0.35) p = lerpV(stackP(0), hookPos(i), ss(seg(t, hangT - 0.35, hangT))); }
      else if (i === 4 && t < SNIP) { const k0 = ss(seg(t, KPICK, KPICK + 0.4)); p = lerpV(rowSpot(i), stackP(0), k0); }
      else if (i === 4 && t < BHANG - 0.6) { const a = stackP(0); if (t < BONK) p = lerpV(SNIPP.clone(), headPos(bob).add(V(0, 0.2, 0)), Math.pow(seg(t, SNIP, BONK), 2)); else if (t < BONK + 0.6) p = arc(headPos(bob).add(V(0, 0.2, 0)), hands(RB).add(V(0, 0.08, 0)), seg(t, BONK, BONK + 0.6), 0.25); else p = hands(RB).add(V(0, 0.08, 0)); }
      else if (i === 4 && t < BHANG) p = lerpV(hands(RB).add(V(0, 0.08, 0)), hookPos(4), ss(seg(t, BHANG - 0.6, BHANG)));
      else { p = hookPos(i); sway = 1; } }
    else { if (t < 71.0) p = rowSpot(5); else if (t < PHANG) p = hand(RP, 1).add(V(0, -0.05, 0)); else p = logHook(); sway = t > PHANG ? 1 : 0; if (t > PIN + 0.2) sway = 1; }
    L.G.position.copy(p); L.G.visible = vis; L.G.scale.setScalar(Math.max(0.01, sc)); L.G.rotation.set(sway * (0.05 * Math.sin(t * 1.7 + i) + 0.35 * ws * Math.sin(t * 2.6 + i * 0.9)), 0, sway * (0.04 * Math.sin(t * 1.3 + i * 2) + 0.3 * ws * Math.sin(t * 2.2 + i)));
    if (sway) L.G.position.y -= 0.0; // hangs from its own hook ring
    /* light: Lili tests each with "a little light" (pulse) -> all off -> lit one by one at night */
    let k = 0; const test = LIGHTIN + i * 0.55; if (i < 6) k = Math.max(k, 0.8 * bell(t, test, test + 0.5)); const on = i < 5 ? LIT[i] : PLIT; if (t > on) k = Math.max(k, ss(seg(t, on, on + 0.25)) * (1 + 0.4 * bell(t, on, on + 0.6)));
    NK.setLantern(L, Math.min(1.3, k), t); });
  /* the log home: door opens as Pip goes in, window glows after */
  { const d = LOG.userData.door; d.rotation.y = -1.6 * bell(t, PIN - 0.4, PIN + 1.6); LOG.userData.winM.emissiveIntensity = 2.2 * ss(seg(t, PIN + 1.4, PIN + 2.0)); LOG.userData.winM.color.set(t > PIN + 1.4 ? "#ffd8a0" : "#3a4a6a"); }
  /* owl: hoots (head bob + eyes wide), blinks, turns its head to the friends */
  { const hoot = Math.max(bell(t, OWL1 - 0.1, OWL1 + 0.9), bell(t, OWL2 - 0.1, OWL2 + 0.9), bell(t, 104.0, 104.9) * 0.6); OWLH.position.y = 0.3 + 0.03 * hoot * Math.sin(t * 20); OWL.scale.set(1, 1 + 0.06 * hoot, 1);
    const tgt = t < 90 ? headPos(pip) : headPos(pip); const lp = OWL.worldToLocal(tgt.clone()); OWLH.rotation.y = clamp(Math.atan2(lp.x, lp.z), -1.2, 1.2) * 0.8 + 0.1 * Math.sin(t * 0.7); OWLH.rotation.z = 0.25 * bell(t, 103.4, 105.4);
    const bl = blinkAt(t, 9); for (const k of ["eL", "eR"]) { const e = OWLH.userData[k]; e.scale.y = Math.max(0.08, bl * (1 + 0.15 * hoot)); e.userData.ir.material.emissiveIntensity = 0.2 + 1.6 * nightK(t); }
    OWLH.updateMatrixWorld(true); [OWLH.userData.eL, OWLH.userData.eR].forEach((e, j) => { OWLEYEG[j].position.copy(e.localToWorld(V(0, 0, 0.03))); OWLEYEG[j].material.opacity = 0.7 * nightK(t) * bl; }); }
  /* bush rustles a little in the wind at the end */
  BUSH.rotation.set(0.02 * windK(t) * Math.sin(t * 5), HROT, 0.03 * windK(t) * Math.sin(t * 4.3));
  RB.P.hat.visible = true; flyHat.visible = false;
}
const windK = (t) => ss(seg(t, WIND0, WIND0 + 2.5));
let SNIPP = V();

/* @@ANIM */
const XP = (rig, f, name, k = 1) => { const m = f.mouthOpen || 0, o = rig.expr(name, k, f); if (m > 0.02) o.mouthOpen = clamp(m + (o.mouthOpen - m) * 0.25); return o; };
function place(c, p) { c.position.set(p.x, p.y, p.z); c.rotation.set(0, p.ry || 0, 0); }
const camPos = () => camera.position.clone();
function baseFace(who, t) { const tk = talkF(who, t); const sp = speaking(t); const target = sp && sp !== who ? headPos(who2c[sp]) : camPos(); return { tk, target }; }
function crouchR(rig, k, lean = 0.3) { rig.P.hips.position.y -= 0.07 * k; rig.P.body.rotation.x += lean * k; for (const l of [rig.P.legL, rig.P.legR]) { const u = l.userData; u.th.rotation.x -= 0.6 * k; if (u.sh) u.sh.rotation.x += 1.0 * k; } }
const shiver = (c, t, k) => { c.rotation.z = 0.035 * Math.sin(t * 38) * k; };
const PIPH = () => headPos(pip);
const SKYP = () => camPos().add(V(0, 6, 0)).addScaledVector(HXv, -4);
const OWLH_ = () => OWL.position.clone().add(V(0, 0.3, 0));
const finishFace = (c, R, f, tg, t, seed) => { const lk = gaze(c, R, tg, 1); f.look = f.look || lk; const sc = saccade(t, seed, 0.1); f.look = [f.look[0] + sc[0], f.look[1] + sc[1]]; R.face(f); };
const lookSpk = (who, t, dflt) => { const s = speaking(t); return s && s !== who ? headPos(who2c[s]) : dflt; };
const nearL = (t) => { let b = null, d = 1e9; for (const L of LANT) if (L.G.visible && L.k > 0.3) { const q = L.G.position.distanceTo(camPos()); if (q < d) { d = q; b = L; } } return b ? b.G.position.clone() : DOWNP.clone().setY(1); };
function animBob(t) { const p = bobPose(t); place(bob, p); const sp = TB.spd(t); RB.pose({ t, walk: clamp(sp / 0.9), run: clamp((sp - 1.6) / 1.5), phase: TB.ph(t), jump: jumpK("bob", t) });
  const { tk, target } = baseFace("bob", t); let tg = target; let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t);
  if (t < 12.2) { tg = t < 3.2 ? PIPH() : lookSpk("bob", t, PIPH()); f = XP(RB, f, "laugh", t < 3 ? 0.8 : 0.4); }
  if (inW(t, 12.2, 15.6)) { tg = camPos(); waveArm(RB, 1, t, 0.7); f = XP(RB, f, "joy", 1); }
  if (inW(t, 15.6, OWL1)) { tg = PIPH(); f = XP(RB, f, "curious", 0.7); }
  if (inW(t, OWL1, 24.4)) { tg = t < 21.6 ? OWLH_() : PIPH(); f = XP(RB, f, t < 21.6 ? "surprise" : "nervous", 0.8); }
  if (inW(t, 24.4, 31.6)) { crouchR(RB, 0.55, 0.35); tg = PIPH(); f = XP(RB, f, "touched", 0.9); armSet(RB, 1, 0.9, -1.0, 0.6); }
  if (inW(t, 31.6, WORK0)) { tg = lookSpk("bob", t, headPos(lili)); f = XP(RB, f, t > 38.8 ? "excited" : "think", 0.8); }
  if (inW(t, POST0 - 0.4, PT(4) + 0.6)) { tg = t < PT(4) ? Hy(POSTX[Math.min(4, Math.floor((t - POST0 + 0.4) / POSTD))], postZ(Math.min(4, Math.floor((t - POST0 + 0.4) / POSTD))), 0.4) : camPos(); f = XP(RB, f, "determined", 0.6); f.smile = 1; armSet(RB, 1, 2.2, -0.3, 0.6); armSet(RB, -1, 2.2, -0.3, 0.6); if (t > PT(4)) { f = XP(RB, f, "proud", 1); } }
  if (inW(t, PT(4) + 0.6, HT(3) + 0.4)) { tg = t < FOLD0 + 3 ? hand(RP, 1) : klik.position.clone().add(V(0, 0.4, 0)); f = XP(RB, f, "joy", 0.7); }
  if (inW(t, HT(3) + 0.4, BONK)) { tg = clawTip(1); f = XP(RB, f, "awe", 0.6); RB.P.head.rotation.x = -0.3; }
  if (inW(t, BONK, BONK + 1.6)) { f = XP(RB, f, t < BONK + 0.7 ? "surprise" : "confused", 1); f.open = t < BONK + 0.25 ? 0.15 : f.open; shiver(bob, t, 1 - seg(t, BONK, BONK + 0.8)); tg = camPos(); armSet(RB, 1, 1.1, -1.0, 0.5); armSet(RB, -1, 1.1, -1.0, 0.5); }
  if (inW(t, BONK + 1.6, BHANG)) { tg = camPos(); f = XP(RB, f, "laugh", 0.9); armSet(RB, 1, 1.1, -1.0, 0.5); armSet(RB, -1, 1.1, -1.0, 0.5); if (t > 67.8 && t < 69.2) { armSet(RB, -1, 2.8, 0.2, 0.9); } if (t > BHANG - 0.6) { armSet(RB, 1, 2.7, -0.5, 0.3); armSet(RB, -1, 2.7, -0.5, 0.3); tg = hookPos(4); } }
  if (inW(t, 73.6, WALK0)) { tg = t > LIT[0] - 0.4 && t < 85.4 ? nearL(t) : lookSpk("bob", t, PIPH()); f = XP(RB, f, t > LIT[0] ? "awe" : "hopeful", 0.9); if (t > LIT[0]) f.sparkle = 1; }
  if (inW(t, WALK0, ARRIVE)) { tg = lookSpk("bob", t, PIPH()); f = XP(RB, f, "joy", 0.8); if (inW(t, 89.8, 96.6)) { tg = FF.center.clone().setY(groundH(FF.center.x, FF.center.z) + 0.9); f = XP(RB, f, "awe", 1); f.sparkle = 1; }
    if (inW(t, OWL2, 99.4)) { tg = OWLH_(); f = XP(RB, f, "surprise", 0.6); } if (inW(t, 99.4, 105.6)) { armSet(RB, -1, 0.5, -0.6, 0.2); tg = t < 102.6 ? PIPH() : OWLH_(); f = XP(RB, f, "touched", 0.9); }
    if (inW(t, LOOKUP, 117.0)) { tg = SKYP(); f = XP(RB, f, "awe", 1); f.sparkle = 1; } }
  if (inW(t, ARRIVE, BACK0)) { tg = lookSpk("bob", t, PIPH()); f = XP(RB, f, t > 131.4 && t < 135.6 ? "laugh" : "touched", 0.85); if (inW(t, 137.8, 139.8)) waveArm(RB, 1, t, 0.6); if (t > PIN - 0.2) { waveArm(RB, 1, t, 0.8); tg = LOGDOOR().add(V(0, 0.4, 0)); } }
  if (inW(t, BACK0, ENDC)) { tg = lookSpk("bob", t, t < 149.4 ? headPos(lili) : camPos()); f = XP(RB, f, "joy", 0.8); if (t > 149.4) { armSet(RB, 1, 2.9, 0.1, 1.2); armSet(RB, -1, 2.9, 0.1, 1.2); f = XP(RB, f, "surprise", 0.5); f.smile = 0.8; shiver(bob, t, 0.4); } }
  if (t > ENDC) { tg = camPos(); armSet(RB, -1, 2.9, 0.1, 1.2); waveArm(RB, 1, t); f = XP(RB, f, "joy", 1); }
  finishFace(bob, RB, f, tg, t, 1); RB.secondary(t, bobPose); }
function animLili(t) { const p = liliPose(t); place(lili, p); const sp = TL.spd(t); RL.pose({ t, walk: clamp(sp / 0.9), run: clamp((sp - 1.6) / 1.5), phase: TL.ph(t), jump: jumpK("lili", t) });
  const { tk, target } = baseFace("lili", t); let tg = target; let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  if (t < 9.6) { tg = lookSpk("lili", t, PIPH()); f = XP(RL, f, "laugh", 0.6); }
  if (inW(t, 9.6, 12.4)) { tg = SKYP(); f = XP(RL, f, "awe", 1); f.sparkle = 1; armSet(RL, 1, 1.0, -0.9, 1.4); armSet(RL, -1, 1.0, -0.9, 1.4); }
  if (inW(t, 12.4, OWL1)) { tg = lookSpk("lili", t, PIPH()); f = XP(RL, f, "joy", 0.7); if (t < 15.4) waveArm(RL, -1, t + 0.3, 0.6); if (t > 16) f = XP(RL, f, "touched", 0.6); }
  if (inW(t, OWL1, KQ - 0.2)) { tg = t < 21.6 ? OWLH_() : PIPH(); f = XP(RL, f, t < 21.6 ? "surprise" : "sad", 0.7); }
  if (inW(t, KQ - 0.2, 38.8)) { tg = camPos(); f = XP(RL, f, t < 35.4 ? "curious" : "hopeful", 1); armSet(RL, -1, 1.2, -0.9, 1.1); armSet(RL, 1, 1.2, -0.9, 1.1); RL.P.head.rotation.z = 0.1 * Math.sin(t * 1.4); }
  if (inW(t, 38.8, WORK0 + 0.4)) { tg = lookSpk("lili", t, camPos()); f = XP(RL, f, t < 41.4 ? "surprise" : "excited", 0.9); if (t > 41.4) { armSet(RL, 1, 2.5, -0.3, 0.3); tg = Hy(-3.0, 2.6, 0.6); } }
  if (inW(t, 50.8, NIGHT0)) { tg = t < LIGHTIN ? hand(RP, 1) : rowSpot(clamp(Math.floor((t - LIGHTIN) / 0.55), 0, 5)); f = XP(RL, f, t < LIGHTIN ? "joy" : "proud", 0.8); if (inW(t, LIGHTIN - 0.3, LIGHTIN + 3.4)) { crouchR(RL, 0.6, 0.5); armSet(RL, -1, 0.9 + 0.2 * Math.sin(t * 6), -1.2, 0.4); } if (t > HT(3) + 0.4 && t < BHANG) { tg = headPos(bob); f = XP(RL, f, t < BONK + 1 ? "surprise" : "laugh", 0.9); } }
  if (inW(t, NIGHT0, WALK0)) { tg = t < PRESS - 0.8 ? lookSpk("lili", t, PIPH()) : t < PRESS + 0.3 ? GADGET.position.clone() : nearL(t); f = XP(RL, f, t < 74 ? "hopeful" : t < PRESS ? "sly" : "excited", 0.9); if (inW(t, PRESS - 0.5, PRESS + 0.4)) { armSet(RL, -1, 1.2, -1.3, 0.2); crouchR(RL, 0.25, 0.3); } if (t > LIT[4]) { f = XP(RL, f, "touched", 1); f.sparkle = 1; } }
  if (inW(t, WALK0, ARRIVE)) { tg = lookSpk("lili", t, PIPH()); f = XP(RL, f, "joy", 0.8); if (inW(t, 89.8, 96.6)) { tg = FF.center.clone().setY(groundH(FF.center.x, FF.center.z) + 1.0); f = XP(RL, f, "awe", 1); f.sparkle = 1; if (t < 92.4) armSet(RL, 1, 2.3, -0.4, 0.3); }
    if (inW(t, OWL2, 103.0)) { tg = OWLH_(); f = XP(RL, f, "curious", 0.7); } if (inW(t, LOOKUP, 117.0)) { tg = SKYP(); f = XP(RL, f, "awe", 1); f.sparkle = 1; if (inW(t, 109, 111.6)) armSet(RL, 1, 2.6, -0.3, 0.3); } }
  if (inW(t, ARRIVE, BACK0)) { tg = lookSpk("lili", t, PIPH()); f = XP(RL, f, t > 131.4 && t < 135.6 ? "laugh" : "touched", 0.85); if (inW(t, 136.2, 138.2)) waveArm(RL, -1, t, 0.6); if (t > PIN - 0.2) { waveArm(RL, -1, t + 0.3, 0.8); tg = LOGDOOR().add(V(0, 0.4, 0)); } }
  if (inW(t, BACK0, ENDC)) { tg = lookSpk("lili", t, headPos(bob)); f = XP(RL, f, t > 150 ? "laugh" : "joy", 0.8); }
  if (t > ENDC) { tg = camPos(); waveArm(RL, -1, t + 0.4); f = XP(RL, f, "joy", 1); }
  finishFace(lili, RL, f, tg, t, 2); RL.secondary(t, liliPose); }
function animKlik(t) { const p = klikPose(t); place(klik, p); const sp = TK.spd(t); RK.pose({ t, walk: clamp(sp / 0.7), run: clamp((sp - 1.5) / 1.5), phase: TK.ph(t), jump: jumpK("klik", t) }); klik.scale.setScalar(1);
  const { tk, target } = baseFace("klik", t); let tg = target; let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) };
  if (t < 3.4) { tg = PIPH(); f = XP(RK, f, "excited", 1); clawUp(1, 1, 0.3 * Math.sin(t * 9)); }
  if (inW(t, 3.4, OWL1)) { tg = lookSpk("klik", t, PIPH()); f = XP(RK, f, t < 12.4 ? "joy" : "proud", 0.7); }
  if (inW(t, OWL1, 25.0)) { tg = t < 22.0 ? OWLH_() : PIPH(); f = XP(RK, f, t < 22.0 ? "fear" : "surprise", 1); if (t < 22.0) { clawUp(1, 0.9); clawUp(-1, 0.9); shiver(klik, t, 0.7); } else { clawUp(1, 0.6, 0.4 * Math.sin(t * 5)); } }
  if (inW(t, 25.0, 38.8)) { tg = lookSpk("klik", t, PIPH()); f = XP(RK, f, t < 32 ? "touched" : "think", 0.7); }
  if (inW(t, 38.8, WORK0 + 0.3)) { tg = camPos(); f = XP(RK, f, "excited", 1); clawUp(1, 1, 0.3); clawUp(-1, 1, -0.3); if (t > 41.4) { tg = headPos(lili); f = XP(RK, f, "joy", 1); } }
  if (inW(t, 51.0, KPICK)) { tg = t < FOLD0 + 4.6 ? hand(RP, 1) : rowSpot(3); f = XP(RK, f, "curious", 0.7); }
  if (inW(t, KPICK, SNIP + 0.3)) { clawUp(1, 0.95, 0); clawUp(-1, 0.6, 0.3); tg = t < HANG0 - 0.2 ? clawTip(1).add(V(0, 0.2, 0)) : hookPos(Math.min(4, Math.max(0, Math.floor((t - HANG0 + 0.6) / HANGD)))); f = XP(RK, f, t < HT(3) + 0.3 ? "proud" : "determined", 0.9); f.smirk = 0.3;
    if (inW(t, SNIP - 0.3, SNIP + 0.3)) { const s = Math.sin((t - SNIP + 0.3) * 30); RK.P.clawL.userData.fo.rotation.z += 0.4 * s; } }
  if (t > SNIP - 0.35 && t < SNIP) SNIPP = clawTip(1).add(V(0, -0.06, 0));
  if (inW(t, SNIP + 0.3, 70.4)) { tg = t < 67.8 ? headPos(bob) : camPos(); f = XP(RK, f, t < BONK + 0.5 ? "fear" : t < 67.6 ? "embarrassed" : "laugh", 1); clawUp(1, 0.7); clawUp(-1, 0.7); if (t < 67.6) shiver(klik, t, 0.3); }
  if (inW(t, 72.2, WALK0)) { tg = t > LIT[0] - 0.4 && t < 85.4 ? nearL(t) : lookSpk("klik", t, PIPH()); f = XP(RK, f, t < LIT[0] ? "hopeful" : "excited", 1); if (inW(t, LIT[0] - 0.2, LIT[4] + 0.6)) { const n = clamp(Math.floor((t - LIT[0] + 0.2) / (LIT[1] - LIT[0])), 0, 4); clawUp(1, 1, 0); clawUp(-1, 0.2 + 0.15 * n, 0); } }
  if (inW(t, WALK0, ARRIVE)) { tg = lookSpk("klik", t, PIPH()); f = XP(RK, f, "joy", 0.8); if (inW(t, 89.8, 96.6)) { tg = FF.center.clone().setY(groundH(FF.center.x, FF.center.z) + 0.7); f = XP(RK, f, "awe", 1); f.sparkle = 1; }
    if (inW(t, OWL2, 99.0)) { tg = OWLH_(); f = XP(RK, f, "fear", 0.6); } if (inW(t, 106.6, 108.6)) { clawUp(1, 1, 0.2); tg = SKYP(); f = XP(RK, f, "excited", 1); } if (inW(t, 108.6, 117)) { tg = SKYP(); f = XP(RK, f, "awe", 1); f.sparkle = 1; } }
  if (inW(t, ARRIVE, BACK0)) { tg = lookSpk("klik", t, PIPH()); f = XP(RK, f, t > 131.4 && t < 135.6 ? "laugh" : "touched", 0.85); if (inW(t, 131.4, 134.0)) { clawUp(1, 0.9, 0.3 * Math.sin(t * 7)); f = XP(RK, f, "embarrassed", 0.6); } if (inW(t, 139.2, 141.0)) clawUp(1, 1, 0.4 * Math.sin(t * 10)); if (t > PIN - 0.2) { clawUp(1, 1, 0.4 * Math.sin(t * 10)); tg = LOGDOOR().add(V(0, 0.4, 0)); } }
  if (inW(t, BACK0, ENDC)) { tg = lookSpk("klik", t, headPos(bob)); f = XP(RK, f, t > 150 ? "surprise" : "joy", 0.8); if (t > 150) { clawUp(1, 0.9); clawUp(-1, 0.9); } }
  if (t > ENDC) { clawUp(1, 1); RK.P.clawL.rotation.z = 0.5 * Math.sin(t * 11); f = XP(RK, f, "joy", 1); tg = camPos(); }
  finishFace(klik, RK, f, tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { const p = pipPose(t); place(pip, p); const sp = TP.spd(t); RP.pose({ t, walk: clamp(sp / 0.6), run: 0, phase: TP.ph(t), jump: jumpK("pip", t) });
  const { tk, target } = baseFace("pip", t); let tg = target; let f = { smile: 0.6, happy: 0.15, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6);
  pip.visible = t < PIN + 1.0; let curl = 0, bristle = 0; const peekCrouch = (k) => { pip.position.y -= 0.12 * k; RP.P.body.rotation.x += 0.1 * k; };
  if (t < 3.2) { peekCrouch(1 - ss(seg(t, 1.2, 2.0))); tg = headPos(klik); f = XP(RP, f, "laugh", 1); }
  if (inW(t, 3.2, 9.6)) { tg = SKYP(); f = XP(RP, f, "nervous", 0.9); f.pupil = 0.8; }
  if (inW(t, 9.6, 16.0)) { tg = lookSpk("pip", t, SKYP()); f = XP(RP, f, "nervous", 0.7); if (t > 12.4) f = XP(RP, f, "sad", 0.5); }
  if (inW(t, 16.0, OWL1)) { tg = LOGC.clone().setY(groundH(LOGC.x, LOGC.z) + 0.5); f = XP(RP, f, "fear", 0.7); f.pupil = 0.75; armSet(RP, 1, 0.9, -1.1, 0.6); armSet(RP, -1, 0.9, -1.1, 0.6); }
  if (inW(t, OWL1, UNCURL + 0.6)) { bristle = ss(seg(t, OWL1, OWL1 + 0.3)); curl = ss(seg(t, CURL0, CURL0 + 0.25)) * (1 - ss(seg(t, UNCURL, UNCURL + 0.5))); tg = OWLH_(); f = XP(RP, f, "fear", 1); f.pupil = 0.6; }
  if (inW(t, UNCURL + 0.6, 38.8)) { tg = lookSpk("pip", t, headPos(bob)); f = XP(RP, f, t < 32 ? "shy" : "curious", 0.9); bristle = 0.3 * (1 - seg(t, UNCURL + 0.6, 31)); }
  if (inW(t, 38.8, WORK0 + 0.6)) { tg = lookSpk("pip", t, headPos(lili)); f = XP(RP, f, "hopeful", 1); f.sparkle = 0.6; }
  if (inW(t, 50.4, 70.0)) { tg = t < LIGHTIN ? WB2.clone().setY(STUMP.position.y + 0.5) : t < KPICK ? rowSpot(clamp(Math.floor((t - LIGHTIN) / 0.55), 0, 5)) : t < HT(3) + 0.4 ? klik.position.clone().add(V(0, 0.4, 0)) : headPos(bob); f = XP(RP, f, t < LIGHTIN ? "proud" : t < KPICK ? "awe" : t > BONK && t < BHANG ? "laugh" : "joy", 0.9);
    if (inW(t, FOLD0 - 0.4, FOLD0 + 6 * FOLDD)) { const ph = ((t - FOLD0 + 0.4) / FOLDD) % 1; armSet(RP, 1, 1.0 + 0.4 * Math.sin(ph * PI * 2), -1.2, 0.5); armSet(RP, -1, 1.0 - 0.4 * Math.sin(ph * PI * 2), -1.2, 0.5); } }
  if (inW(t, 70.0, WALK0)) { tg = t > LIT[0] - 0.4 && t < 88 ? nearL(t) : lookSpk("pip", t, headPos(lili)); armSet(RP, 1, 0.5, -0.7, 0.4); f = XP(RP, f, t < 74.6 ? "nervous" : t < LIT[0] ? "nervous" : "awe", 1); if (t > LIT[0]) { f.sparkle = 1; f.pupil = 1.4; } if (t > 86.8) f = XP(RP, f, "joy", 1); }
  if (inW(t, WALK0, ARRIVE)) { armSet(RP, 1, 0.5, -0.7, 0.4); tg = lookSpk("pip", t, nearL(t)); f = XP(RP, f, t < 89.6 ? "nervous" : "hopeful", 0.8);
    if (inW(t, 89.8, 96.6)) { tg = FF.center.clone().setY(groundH(FF.center.x, FF.center.z) + 0.8); f = XP(RP, f, t < 93.8 ? "awe" : "excited", 1); f.sparkle = 1; f.pupil = 1.4; }
    if (inW(t, OWL2, 99.4)) { tg = OWLH_(); bristle = bell(t, OWL2, OWL2 + 1.6); f = XP(RP, f, "fear", 0.9); f.pupil = 0.65; RP.P.body.rotation.x -= 0.15 * bell(t, OWL2, OWL2 + 1); }
    if (inW(t, 99.4, 103.4)) { tg = headPos(bob); armSet(RP, -1, 0.5, -0.6, 0.2); f = XP(RP, f, "touched", 0.8); }
    if (inW(t, 103.4, 105.6)) { tg = OWLH_(); waveArm(RP, 1, t, 0.6); armSet(RP, -1, 0.5, -0.6, 0.2); f = XP(RP, f, "joy", 1); }
    if (inW(t, 105.6, LOOKUP)) { armSet(RP, -1, 0.5, -0.6, 0.2); }
    if (inW(t, LOOKUP, 117.0)) { tg = SKYP(); f = XP(RP, f, t < 113 ? "awe" : "touched", 1); f.sparkle = 1; f.pupil = 1.45; } }
  if (inW(t, ARRIVE, PIN)) { tg = lookSpk("pip", t, headPos(bob)); if (t < PHANG) armSet(RP, 1, 0.5, -0.7, 0.4); f = XP(RP, f, t < 121.6 ? "excited" : t < 125 ? "touched" : t < 128.6 ? "joy" : t < 131.4 ? "shy" : t < 136 ? "laugh" : "touched", 1);
    if (inW(t, 119.0, 120.6)) { armSet(RP, -1, 2.4, -0.3, 0.3); tg = LOGDOOR().add(V(0, 0.4, 0)); } if (inW(t, PHANG - 0.6, PHANG + 0.3)) { armSet(RP, 1, 2.4, -0.4, 0.3); tg = logHook(); } if (inW(t, PHANG + 0.3, PLIT + 0.8)) { tg = logHook(); f = XP(RP, f, "awe", 1); f.sparkle = 1; } if (inW(t, 141.6, PIN)) { waveArm(RP, 1, t, 0.8); f = XP(RP, f, "joy", 1); } }
  if (t > PIN) { waveArm(RP, 1, t, 0.8); f = XP(RP, f, "joy", 1); tg = camPos(); }
  finishFace(pip, RP, f, tg, t, 4); RP.curl(curl, bristle); RP.secondary(t, pipPose); }

/* @@PARTICLES */
let confettiAt = [-10]; let confettiCenter = [MIDS.clone()];
const gp = (x, z, dy = 0) => Hy(x, z, dy);
POSTX.forEach((x, i) => burst(PT(i), Hy(x, postZ(i), 0.05), "#8a6440", 12, 1.0, 0.03, 0.6, 0.8, 5));
for (let i = 0; i < 6; i++) burst(FOLD0 + i * FOLDD + 0.05, rowSpot(i), "#ffe86a", 6, 0.6, 0.018, 0.5, 1.0, 1);
burst(BONK, Hy(POSTX[4], PATHZ(POSTX[4]) - 0.15, 1.0), "#ffe86a", 14, 1.3, 0.025, 0.5, 1.0, 2);
for (let i = 0; i < 5; i++) burst(LIT[i] + 0.02, hookPos(i), "#ffd890", 10, 0.8, 0.02, 0.6, 1.0, 0.5);
burst(PLIT + 0.02, logHook(), "#b8ff90", 14, 0.8, 0.02, 0.7, 1.0, 0.5);
burst(PIN + 1.4, LOGC.clone().setY(groundH(LOGC.x, LOGC.z) + 0.9), "#ffd890", 10, 0.6, 0.02, 0.8, 1.0, 0.3);
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#e3d6b4", 8, 0.8, 0.025, 0.45, 0.35, 2); });

/* @@SHOTS */
const CH = (x, z, dy, lx, lz, ldy, fov = 34) => C(Hy(x, z, dy), Hy(lx, lz, ldy), fov);
const WIDE = (u) => CH(-1.3, 8.2 - u * 0.03, 1.5, -1.6, 4.0, 0.45, 40);
const PATHW = (u) => CH(-1.6, 6.6 - u * 0.02, 1.6, -2.2, 2.6, 0.5, 44);
const WALKCAM = (dx = -2.3, dz = 1.05, fov = 38) => (u, t) => { const x = walkX(t); return CH(x + dx, PATHZ(x + dx) + Math.min(dz, 0.35), 0.75, x + 0.4, PATHZ(x + 0.4), 0.45, fov); };
const SHOTS = [
  [0, (u) => CH(-0.5, 8.2 - u * 0.05, 0.85, -0.2, 5.7, 0.4, 34)],
  [2.6, () => CH(1.6, 7.6, 0.5, 0.35, 5.75, 0.38, 28)],
  [LOGO0 - 0.2, (u) => CH(-0.8, 8.6, 1.2, -0.8 - u * 0.1, 3.0, 2.4 + u * 0.5, 44)],
  [9.6, () => CH(-1.5, 7.3, 0.8, -1.6, 5.0, 0.75, 30)],
  [12.2, () => CH(-0.8, 7.6, 0.7, -0.85, 5.35, 0.55, 30)],
  [15.6, () => CH(-2.6, 6.2, 1.2, -2.4, 3.0, 0.4, 40)], [17.0, (u) => CH(-1.2, 3.85, 0.7, -5.0 - u * 0.03, 1.05, 0.4, 40)],
  [OWL1 - 0.3, () => CH(-1.6, 3.2, 0.9, -2.45, 1.45, 1.75, 30)],
  [21.4, () => CH(-1.2, 2.0, 0.6, -1.9, 3.8, 0.35, 38)],
  [24.6, () => CH(-3.0, 2.3, 0.55, -1.55, 3.05, 0.45, 30)], [28.2, () => CH(-0.9, 2.2, 0.5, -2.35, 3.0, 0.35, 30)],
  [KQ - 0.3, () => CH(-0.8, 7.4, 0.95, -0.9, 5.4, 0.8, 30)],
  [38.6, (u) => CH(-1.75, 6.2, 0.7, -1.9, 3.95, 0.4, 34)], [41.2, () => CH(-0.7, 7.2, 0.9, -0.9, 5.4, 0.7, 34)],
  [WORK0 + 0.4, (u) => CH(1.6, 6.4, 1.6, -1.2, 2.6, 0.4, 46)],
  [POST0 - 0.3, (u, t) => { const x = lerp(0.05, -4.15, ss(seg(t, POST0 - 0.4, PT(4)))); return CH(x - 1.1, 1.55, 0.8, x, 2.7, 0.45, 44); }],
  [PT(4) + 0.7, () => CH(1.35, 5.4, 0.85, 1.45, 3.3, 0.4, 34)],
  [LIGHTIN - 0.3, () => CH(1.7, 5.3, 0.6, 1.8, 3.75, 0.25, 32)],
  [KPICK, (u) => CH(0.6, 4.8, 1.0, -0.6 - u * 0.4, 2.6, 0.7, 40)],
  [HT(2) - 0.2, (u) => CH(-2.4, 1.2, 0.8, -2.3 - u * 0.4, 2.6, 0.7, 40)],
  [SNIP - 0.4, () => CH(-3.1, 0.9, 1.0, -4.0, 2.1, 0.95, 42)],
  [BONK + 1.4, () => CH(-3.4, 0.9, 0.6, -4.1, 1.97, 0.55, 30)],
  [70.6, (u) => CH(1.0, 6.4 - u * 0.05, 1.4, -1.0, 2.6, 0.6, 46)],
  [71.8, () => CH(1.4, 5.6, 0.7, 1.7, 3.6, 0.4, 36)],
  [74.6, () => CH(-0.4, 3.55, 0.45, 0.9, 3.15, 0.35, 28)],
  [PRESS - 0.8, () => CH(1.6, 4.9, 0.8, 1.45, 3.1, 0.6, 30)],
  [LIT[0] - 0.4, (u) => CH(1.0, 1.65, 1.2, -3.0, 2.4, 0.6, 46)],
  [85.2, () => CH(-0.4, 3.55, 0.45, 0.9, 3.15, 0.35, 28)],
  [87.8, WALKCAM(-2.6, 1.3, 42)],
  [89.8, (u, t) => { const x = walkX(t); return CH(x - 2.2, PATHZ(x - 2.2) + 0.3, 0.95, x + 0.2, 2.9, 0.75, 46); }],
  [93.8, WALKCAM(-1.6, 0.75, 30)],
  [OWL2 - 0.2, () => CH(-1.3, 2.4, 1.0, -2.45, 1.45, 1.75, 32)],
  [99.2, WALKCAM(-2.0, 0.9, 34)],
  [103.2, () => CH(-3.4, 1.4, 1.2, -1.15, 2.95, 0.45, 30)],
  [105.6, WALKCAM(-2.4, 1.2, 40)],
  [108.8, (u, t) => { const x = walkX(t); return CH(x - 1.7, PATHZ(x - 1.7) + 0.2, 0.22, x + 0.2, PATHZ(x), 1.2 + u * 0.05, 52); }],
  [112.8, WALKCAM(-1.4, 0.7, 30)],
  [117.0, WALKCAM(-2.4, 1.3, 42)],
  [118.8, () => CH(-4.9, 3.6, 0.8, -3.3, 2.7, 0.5, 40)],
  [121.4, () => CH(-4.7, 3.4, 0.6, -3.1, 2.9, 0.5, 34)],
  [124.8, () => CH(-2.5, 2.9, 0.55, -3.9, 2.75, 0.4, 30)],
  [131.8, () => CH(-4.9, 3.0, 0.6, -3.45, 3.55, 0.4, 34)],
  [136.0, (u) => CH(-4.9, 4.2, 0.9, -3.3, 2.8, 0.45, 40)],
  [139.6, () => CH(-2.5, 3.0, 0.6, -4.2, 2.3, 0.5, 34)],
  [PIN - 0.6, () => CH(-3.5, 4.4, 1.1, -4.4, 1.9, 0.5, 38)],
  [BACK0, (u) => CH(0.2 - u * 0.12, 4.9, 1.0, -2.6 + u * 0.15, 2.9, 0.5, 44)],
  [149.4, (u, t) => { const bx = lerp(-3.2, -0.9, ss(seg(t, BACK0, ENDC))); return CH(bx + 1.7, 3.7, 0.6, bx, 3.1, 0.5, 34); }],
  [152.4, (u) => CH(-1.2, 8.2 + u * 0.2, 2.4 + u * 0.2, -2.4, 2.4, 0.8, 46)],
];
/* @@OVERLAY */
SPEAK_COL.pip = "#e0a870";
function overlay(t) { const g = g2, s = W / 1920;
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(OWL1, "HOOO!", OWL.position.clone().add(V(0, 0.7, 0)), "#b8a0ff", 0.08, 100);
  pop(OWL2, "hooo...", OWL.position.clone().add(V(0, 0.7, 0)), "#b8a0ff", -0.06, 80);
  pop(BONK, "BONK!", Hy(POSTX[4], PATHZ(POSTX[4]) - 0.15, 1.3), "#ffc83a", -0.12, 110);
  if (t > LOGO0 && t < 9.4) { g.save(); g.globalAlpha = seg(t, 6.8, 7.2) * (1 - seg(t, 8.7, 9.2)); text(g, "Episode 6:  Lanterns at Night", W / 2, H * 0.68, 60 * s, "#ffd890", { sc: back(seg(t, 6.8, 7.2)) }); g.restore(); }
  if (t > 35.4 && t < 38.6) { g.save(); g.globalAlpha = seg(t, 35.4, 35.8) * (1 - seg(t, 38.2, 38.6)); text(g, "?", W * 0.82, H * 0.3, 160 * s, "#ffc83a", { sc: 1 + 0.06 * Math.sin(t * 5) }); g.restore(); }
  for (let i = 0; i < 5; i++) { const t0 = LIT[i]; if (t > t0 && t < t0 + 0.8) { const sp = toScreen(hookPos(i).add(V(0, 0.35, 0))); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.5, t0 + 0.8); text(g, String(i + 1), clamp(sp.x, 120 * s, W - 120 * s), clamp(sp.y, 120 * s, H - 300 * s), 90 * s, "#ffe06a", { sc: back(seg(t, t0, t0 + 0.2)) }); g.restore(); } }
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "See you next time!", W / 2, H * 0.64, 76 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "Pip's lantern path lights the way home!", W / 2, H * 0.75, 48 * s, "#ffe06a"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp6.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

/* @@RENDER */
function renderAt(t) {
  const sh = shot(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  animBob(t); animLili(t); animKlik(t); animPip(t); setProps(t); WV.update(t); setParticles(t);
  { const s2 = shot(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); }
  const nk = nightK(t); NK.update(t, { dusk: 1, night: nk }, camera, sh.look); NK.setWindows(ss(seg(t, 66, 72))); FF.update(t, ss(seg(t, 88.6, 91.0)), groundH); FF2.update(t, ss(seg(t, 89.4, 92.0)) * (1 - 0.0), groundH);
  const far = sh.pos.distanceTo(sh.look) > 25; WV.focus(far ? sh.look.clone() : sh.look); WV.sun.shadow.camera.left = WV.sun.shadow.camera.bottom = far ? -40 : -9; WV.sun.shadow.camera.right = WV.sun.shadow.camera.top = far ? 40 : 9; WV.sun.shadow.camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  const LT = t > LOGO0 && t < 9.4;
  if (LOGO && (LT || t > ENDC)) { const lt = LT ? t - LOGO0 : t - ENDC; const a = LT ? 1 - ss(seg(t, 8.6, 9.2)) : 1; LOGO.update(lt, a, t > ENDC ? seg(t, ENDC, ENDC + 0.5) : 0.25 * Math.min(seg(t, LOGO0, LOGO0 + 0.4), 1 - seg(t, 8.6, 9.2))); LOGO.camera.aspect = W / H; LOGO.camera.updateProjectionMatrix();
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(LOGO.scene, LOGO.camera); renderer.autoClear = true; }
  g2.filter = "saturate(1.12) contrast(1.05)"; g2.drawImage(renderer.domElement, 0, 0); g2.filter = "none";
  const vg = g2.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, H * 1.05); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, `rgba(20,10,40,${0.25 + 0.15 * nk})`); g2.fillStyle = vg; g2.fillRect(0, 0, W, H);
  overlay(t);
}
window.renderAt = renderAt; window.DUR = DUR; window.__D = { WV, Lc, Hp, Hy, HG, scene, bob, lili, klik, pip, camera, HY, BUSH, SUN, LOG, OWL, LANT };
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
