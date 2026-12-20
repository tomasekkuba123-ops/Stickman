/* HAPPYHOP FRIENDS — Pilot "The Picnic Wagon" (landscape 1920x1080, ~3 min)
   HappyHop Island. Bob (plans), Lili (invents), Klik (strong + clumsy) want the biggest picnic ever on top of Sunny Hill.
   Klik knocks Bob's helmet off, drops the heavy basket, pops a wheel off Lili's new Picnic Wagon, and finally "parks" the
   wagon so it rolls down the far side of the hill onto a lily pad in the pond. Teamwork: Lili hops the lily pads with a rope,
   Klik pulls gently, Bob counts — picnic by the pond. Bob learns: "Next time... we make the plan together!"
   Build scene: Lili draws the plan, Klik carries the tub (his strength helps), Bob puts a wheel on crooked, Klik tightens it
   too hard and it flies off, all three fix it together. Subtitles are off by default (?subs=1 burns them in); an SRT goes with the video. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { makeLili, makeKlik, makeBob, blinkAt } from "./chars.js";
import { makeValley, makeProps, groundH, POND, WATER_Y, PATH_UP, PATH_DOWN } from "./valley.js";
import { VO } from "./p1_vo.mjs";
import { makeLogo3D } from "./logo3d.js";
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = (k) => k * k * (3 - 2 * k), eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const back = (k) => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerpV = (a, b, k) => a.clone().lerp(b, k), bell = (t, a, b) => Math.sin(seg(t, a, b) * PI), inW = (t, a, b) => t >= a && t < b;
const params = new URLSearchParams(location.search), SCALE = parseFloat(params.get("scale") || "1");
const W = Math.round(1920 * SCALE), H = Math.round(1080 * SCALE), DUR = 181;

/* ---------- renderer ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02; renderer.outputColorSpace = THREE.SRGBColorSpace;
const out = document.createElement("canvas"); out.width = W; out.height = H; document.body.appendChild(out); out.style.width = "100%"; const g2 = out.getContext("2d");
const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42;
const camera = new THREE.PerspectiveCamera(35, W / H, 0.05, 1500);
const WV = makeValley(scene), PR = makeProps(scene);
const mat = (hex, r = 0.5, m = 0, o = {}) => new THREE.MeshPhysicalMaterial({ color: hex, roughness: r, metalness: m, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };

/* ---------- characters ---------- */
const bob = makeBob(), lili = makeLili(), klik = makeKlik(); [bob, lili, klik].forEach((c) => { scene.add(c); c.traverse((o) => { if (o.isMesh) o.castShadow = true; }); });
const RB = bob.userData.rig, RL = lili.userData.rig, RK = klik.userData.rig;
const flyHat = RB.P.hat.clone(); scene.add(flyHat); flyHat.visible = false;
/* Lili's clipboard: the wagon plan is drawn stroke by stroke */
const clipCv = document.createElement("canvas"); clipCv.width = 256; clipCv.height = 320; const clipG = clipCv.getContext("2d"); const clipTex = new THREE.CanvasTexture(clipCv); clipTex.colorSpace = THREE.SRGBColorSpace; clipTex.anisotropy = 4;
const clip = new THREE.Group(); scene.add(clip); clip.visible = false;
{ clip.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.31, 0.012), new THREE.MeshStandardMaterial({ color: "#b07a44", roughness: 0.7 })));
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.26), new THREE.MeshStandardMaterial({ map: clipTex, roughness: 0.9 })); paper.position.set(0, -0.012, 0.0068); clip.add(paper);
  const cl = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.02), new THREE.MeshStandardMaterial({ color: "#c0c6cc", metalness: 0.8, roughness: 0.3 })); cl.position.set(0, 0.145, 0.008); clip.add(cl); clip.traverse((m) => { if (m.isMesh) m.castShadow = true; }); }
const pencil = new THREE.Group(); scene.add(pencil); pencil.visible = false; { pencil.add(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 6), new THREE.MeshStandardMaterial({ color: "#ffcf2a", roughness: 0.5 }))); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.02, 6), new THREE.MeshStandardMaterial({ color: "#e8c89a" })); tip.position.y = -0.07; tip.rotation.x = Math.PI; pencil.add(tip); }
const PLAN = (() => { const S = []; const rect = (x, y, w, h) => S.push([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]); const circ = (cx, cy, r) => S.push(Array.from({ length: 17 }, (_, i) => [cx + r * Math.cos((i / 16) * Math.PI * 2), cy + r * Math.sin((i / 16) * Math.PI * 2)]));
  rect(45, 175, 150, 52); circ(75, 245, 21); circ(165, 245, 21); S.push([[195, 195], [228, 165], [236, 160], [244, 168]]); S.push([[92, 175], [92, 92]]); S.push([[30, 105], [60, 78], [92, 68], [124, 78], [154, 105], [30, 105]]); S.push([[110, 198], [128, 190], [146, 198]]); return S.map((st) => { let L = 0; for (let i = 1; i < st.length; i++) L += Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]); return { st, L }; }); })();
const PLAN_L = PLAN.reduce((a, b) => a + b.L, 0); let clipK = -1;
function drawPlan(k) { const q = Math.round(clamp(k) * 80) / 80; if (q === clipK) return; clipK = q; const g = clipG; g.fillStyle = "#fbf8ef"; g.fillRect(0, 0, 256, 320); g.strokeStyle = "rgba(90,140,200,0.35)"; g.lineWidth = 1.5; for (let y = 48; y < 320; y += 20) { g.beginPath(); g.moveTo(12, y); g.lineTo(244, y); g.stroke(); }
  g.strokeStyle = "rgba(220,80,80,0.5)"; g.beginPath(); g.moveTo(26, 0); g.lineTo(26, 320); g.stroke(); g.strokeStyle = "#1f3f8f"; g.lineWidth = 5; g.lineCap = g.lineJoin = "round"; let left = q * PLAN_L;
  for (const { st, L } of PLAN) { if (left <= 0) break; g.beginPath(); g.moveTo(st[0][0], st[0][1]); for (let i = 1; i < st.length && left > 0; i++) { const d = Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]); const f = Math.min(1, left / d); g.lineTo(st[i - 1][0] + (st[i][0] - st[i - 1][0]) * f, st[i - 1][1] + (st[i][1] - st[i - 1][1]) * f); left -= d; } g.stroke(); }
  if (q >= 1) { g.fillStyle = "#e8452e"; g.font = "900 30px Arial"; g.textAlign = "center"; g.fillText("PICNIC WAGON!", 128, 36); } clipTex.needsUpdate = true; }
const cream = new THREE.Group(); for (let i = 0; i < 6; i++) cream.add(mesh(new THREE.SphereGeometry(0.022 + 0.012 * hash(i), 10, 8), mat(i % 2 ? "#ffffff" : "#ffb8d0", 0.4), (i - 2.5) * 0.028, 0.02 * Math.sin(i * 2), 0)); RK.P.mouth.parent.add(cream); cream.position.set(0.02, -0.035, 0.2); cream.scale.setScalar(0.7); cream.visible = false;

/* ---------- voices ---------- */
const voAt = (who, t) => { for (const L of VO[who] || []) { const d = t - L.t0; if (d >= 0 && d < L.env.length / 30) { const i = Math.floor(d * 30), g = (a) => (a || [])[i] || 0; return { env: g(L.env), wid: g(L.wid), oo: g(L.oo), mbp: g(L.mbp), vw: g(L.vw) }; } } return null; };
const talkF = (who, t) => { const v = voAt(who, t); return v ? { mouthOpen: v.env * 0.95 * (1 - 0.8 * v.mbp), mouthWid: 0.5 * v.wid + 0.5 * v.vw, oo: 0.8 * v.oo * clamp(v.env * 4) } : { mouthOpen: 0, mouthWid: 0 }; };
const speaking = (t) => { for (const who of ["bob", "lili", "klik"]) if (voAt(who, t)) return who; return null; };

/* ---------- timeline anchors ---------- */
const BONK = 12.0, HAT_BACK = 15.6, DROPB = 37.8, IDEA = 41.0, WOOPS = 51.7, FIXW = 57.6, TADA = 58.2, GO = 61.8, TOP = 83.6, PUSH = 92.7, LETGO = 94.2,
  SPLASH = 104.6, ONPAD = 106.4, HOP = [131.0, 132.6, 134.2], PULL0 = 144.0, PULL1 = 152.5, HOORAY = 157.8, PICNIC = 160.0, EAT = 171.2, BYE = 175.0, ENDC = 178.2;

/* ---------- places ---------- */
const B0 = V(0, 0, 5.4), L0 = V(-1.5, 0, 5.2), K0 = V(0.85, 0, 5.3), BA0 = V(-2.55, 0, 5.95), WG0 = V(2.5, 0, 6.7);
const WDIR0 = V(1.2, 0, 4.6).sub(WG0).normalize(), WRY0 = Math.atan2(-WDIR0.z, WDIR0.x);
const wLocal = (x, z) => V(WG0.x + (x * Math.cos(WRY0) + z * Math.sin(WRY0)) * 0.8, 0, WG0.z + (-x * Math.sin(WRY0) + z * Math.cos(WRY0)) * 0.8);
const WI = 2, WHEEL1 = wLocal(0.42, -0.44),   /* the wheel Bob puts on crooked (front wheel on his side) */ WOUT = WHEEL1.clone().sub(WG0).setY(0).normalize(), WEND = WHEEL1.clone().addScaledVector(V(-1, 0, -0.3).normalize(), 2.8);
const LW = WG0.clone().add(V(-0.7, 0, -1.1)), KW = V(1.67, 0, 6.23);
// build site: Klik's parts pile (tub + 2 wheels), Bob's 2 wheels, Lili's drawing spot
const PILE = V(4.15, 0, 6.05), KP = V(3.6, 0, 6.2), KT = V(3.2, 0, 6.35), BWs = V(1.73, 0, 7.17), BSTK = V(1.15, 0, 7.7), L1 = V(-1.45, 0, 5.4), LH = V(2.07, 0, 7.63), CAMFIX = V(0.08, 0, 5.2), BB = V(0.55, 0, 7.3);
const TUB_UP = 46.3, TUB_DOWN = 47.7, WHEEL_T = [48.4, 47.9, 48.7, 48.0], HANDLE_T = 47.9, UMB_T = 48.5, TIGHT0 = 50.6, LIFT0 = 55.8, LIFT1 = 57.9;
const routeClimb = new THREE.CatmullRomCurve3([WG0.clone(), V(1.2, 0, 4.6), ...PATH_UP.map((p) => p.clone())]);
const LCL = routeClimb.getLength();
const PARK = V(0.55, 0, -40.9);
// shore point on the downhill path end: walk toward the pond until the ground meets the water
const SH = (() => { const a = PATH_DOWN[PATH_DOWN.length - 1].clone(); const d = POND.clone().sub(a).setY(0).normalize(); const p = a.clone(); for (let i = 0; i < 200; i++) { if (groundH(p.x, p.z) < WATER_Y + 0.12) break; p.addScaledVector(d, 0.05); } return p; })();
const OUT = SH.clone().sub(POND).setY(0).normalize(), SIDE = V(OUT.z, 0, -OUT.x);   // OUT: away from the pond, SIDE: along the shore
const routeDown = new THREE.CatmullRomCurve3([PARK.clone(), ...PATH_DOWN.map((p) => p.clone()), SH.clone()]); const LDN = routeDown.getLength();
const PADW = POND.clone().addScaledVector(OUT, 2.6), PAD_R = 1.25 * 1.6; const SHP = SH.clone().addScaledVector(OUT, -(PAD_R + 0.15));
const PA = lerpV(SH, PADW, 0.36).addScaledVector(SIDE, 0.45).addScaledVector(OUT, -0.4), PB = lerpV(SH, PADW, 0.66).addScaledVector(SIDE, -0.5).addScaledVector(OUT, -0.25);
const padW = WV.pads[2], padA = WV.pads[1], padB = WV.pads[3]; padW.scale.setScalar(1.6); padA.position.set(PA.x, padA.position.y, PA.z); padB.position.set(PB.x, padB.position.y, PB.z);
WV.pads.forEach((p, i) => { if (i === 2 || i === 1 || i === 3) return; const d = p.position.clone().sub(PADW).setY(0); if (d.length() < PAD_R + 1.2) p.position.addScaledVector(d.normalize(), PAD_R + 1.4 - d.length()); });
const atShore = (o, s) => SH.clone().addScaledVector(OUT, o).addScaledVector(SIDE, s);
const BS = atShore(0.75, 0), LS = atShore(1.05, 1.05), KS = atShore(1.05, -1.0);
const BL = atShore(2.2, 0.2);   // picnic blanket

/* ---------- motion: keyed tracks -> pure functions of t (with smoothed heading + walk phase tables) ---------- */
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
function keyTrack(keys) { // keys: [t, V pos, ry|V target|null]
  return (t) => { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1];
    if (!b || t < a[0]) return { p: a[1].clone(), face: a[2] ?? null }; const same = a[1].distanceTo(b[1]) < 1e-4; if (same) return { p: a[1].clone(), face: a[2] ?? null };
    const d = b[0] - a[0], u = (t - a[0]) / d, r = Math.min(0.3, 0.45 / d); let k; if (u < r) k = (u * u) / (2 * r * (1 - r)); else if (u > 1 - r) k = 1 - ((1 - u) * (1 - u)) / (2 * r * (1 - r)); else k = (u - r / 2) / (1 - r);
    return { p: lerpV(a[1], b[1], k), face: null }; }; }
const along = (curve, L, s) => { if (s < 0) return curve.getPointAt(0).addScaledVector(curve.getTangentAt(0).setY(0).normalize(), s); return curve.getPointAt(clamp(s / L, 0, 1)); };
const blendIn = (t, a, b, from, to) => (t < a ? from : lerpV(from, to, ss(seg(t, a, b))));
const alongDir = (curve, L, s) => curve.getTangentAt(clamp(s / L, 0.0005, 0.9995)).setY(0).normalize();
/* convoy during the climb: s = arc length of the wagon on routeClimb */
const climbS = (t) => { const T0 = GO, T1 = TOP - 0.4, u = seg(t, T0, T1), r = 0.08; let k; if (u < r) k = (u * u) / (2 * r * (1 - r)); else if (u > 1 - r) k = 1 - ((1 - u) * (1 - u)) / (2 * r * (1 - r)); else k = (u - r / 2) / (1 - r); return k * (LCL - 1.5); };
/* runaway: accelerate down routeDown, splash at SH, glide to PADW */
const downS = (t) => { const u = seg(t, LETGO, SPLASH); return LDN * (0.55 * u * u + 0.45 * Math.pow(u, 3)); };
function wagonAt(t) { // returns pos (ground snapped unless floating), heading dir
  if (t < GO) return { p: WG0.clone(), dir: alongDir(routeClimb, LCL, 0.3) };
  if (t < PUSH) { const s = climbS(t); return { p: along(routeClimb, LCL, s), dir: alongDir(routeClimb, LCL, s) }; }
  const WTOP = along(routeClimb, LCL, LCL - 1.5);
  if (t < LETGO) { const k = ss(seg(t, PUSH + 0.3, LETGO)); const dEnd = PARK.clone().sub(WTOP).setY(0).normalize(); const d0 = alongDir(routeClimb, LCL, LCL - 1.5); return { p: lerpV(WTOP, PARK, k), dir: d0.lerp(dEnd, ss(seg(t, PUSH, PUSH + 0.9))).normalize() }; }
  if (t < SPLASH) { const s = downS(t); return { p: along(routeDown, LDN, s), dir: alongDir(routeDown, LDN, s) }; }
  const dirIn = alongDir(routeDown, LDN, LDN - 0.01); if (t < ONPAD) { const k = 1 - Math.pow(1 - seg(t, SPLASH, ONPAD), 2); return { p: lerpV(SH, PADW, k), dir: dirIn, water: true }; }
  return { p: padAt(t), dir: dirIn.clone().applyAxisAngle(V(0, 1, 0), 0.5 * ss(seg(t, ONPAD, ONPAD + 6)) + 0.35 * ss(seg(t, PULL0, PULL1))), water: true }; }
function padAt(t) { if (t < PULL0) return PADW.clone(); const u = seg(t, PULL0, PULL1); const k = u < 0.42 ? 0.35 * ss(u / 0.42) : 0.35 + 0.65 * ss((u - 0.42) / 0.58); return lerpV(PADW, SHP, k); }

/* character tracks */
const WTOPp = along(routeClimb, LCL, LCL - 1.5);
const bobKeys = keyTrack([[0, B0, 0], [11.9, B0, 0], [12.4, B0.clone().add(V(-0.25, 0, 0.1)), 0.4], [14.0, B0.clone().add(V(-0.25, 0, 0.1)), K0], [15.1, V(0.25, 0, 5.55), 0.75], [17.2, V(0.25, 0, 5.55), 0.75], [18.0, V(0.15, 0, 5.6), 0],
  [19.4, V(0.15, 0, 5.6), 0], [20.3, V(0.1, 0, 6.3), 0], [21.6, V(0.1, 0, 6.3), 0], [22.2, V(0.1, 0, 6.3), PI], [26.8, V(0.1, 0, 6.3), PI], [27.4, V(0.1, 0, 6.3), L0], [36.5, V(0.1, 0, 6.3), BA0],
  [41.2, V(0.1, 0, 6.3), L1], [46.3, V(0.1, 0, 6.3), L1], [47.3, BWs, WG0], [49.0, BWs, WG0], [49.7, BB, 0.6], [55.4, BB, 0.6], [56.3, BWs, WG0], [58.0, BWs, WG0], [58.6, BWs, 0.25], [60.2, BWs, 0.25], [60.7, BWs, PI], [61.0, BWs, PI]]);
const liliKeys = keyTrack([[0, L0, 0], [19.0, L0, 0], [22.2, L0, PI], [26.8, L0, PI], [27.6, L0, V(0.1, 0, 6.3)], [30.6, L0, BA0], [31.4, V(-1.95, 0, 5.75), BA0], [34.0, V(-1.95, 0, 5.75), BA0], [34.8, V(-1.45, 0, 5.4), V(-2.3, 0, 6.2)],
  [40.2, V(-1.45, 0, 5.4), V(-2.3, 0, 6.2)], [41.0, L1, 0], [41.6, L1, 0.3], [46.3, L1, 0.3], [47.4, LW, WG0], [54.6, LW, WG0], [55.9, WEND.clone().add(V(-0.1, 0, 0.5)), WEND], [56.2, WEND.clone().add(V(-0.1, 0, 0.5)), WEND],
  [56.7, V(0.9, 0, 8.0), null], [57.2, LH, WHEEL1], [57.9, LH, WHEEL1], [58.3, LH, 0.2], [61.0, LH, 0.2]]);
const KL1 = V(-2.4, 0, 6.35);
const klikKeys = keyTrack([[0, K0, 0], [11.4, K0, 0], [11.7, K0, -0.7], [13.0, K0, 0], [14.4, K0, 0], [15.0, K0.clone().add(V(-0.2, 0, 0.05)), -0.8], [16.8, K0.clone().add(V(-0.2, 0, 0.05)), -0.8], [17.6, K0, 0], [34.9, K0, 0], [35.7, KL1, 0], [40.8, KL1, 0],
  [41.6, KL1, 0], [42.5, V(-1.0, 0, 7.2), null], [43.5, V(1.2, 0, 7.75), null], [44.7, KP, PILE], [TUB_UP, KP, PILE], [46.9, KT, WG0], [48.9, KT, WG0], [49.5, V(2.95, 0, 5.55), null], [50.15, KW, WHEEL1], [51.75, KW, WHEEL1], [52.0, KW, WEND], [53.2, KW, WEND], [53.6, KW, WHEEL1], [55.2, KW, WHEEL1], [55.7, KW, CAMFIX],
  [LIFT1, KW, CAMFIX], [58.6, KW.clone().add(V(0.5, 0, -0.5)), 0], [61.0, KW.clone().add(V(0.5, 0, -0.5)), 0]]);
// the top of the hill and the shore
const topB = V(-0.8, 0, -38.0), topL = V(1.25, 0, -38.2), topK = V(1.9, 0, -36.9);
const bobTop = keyTrack([[TOP, along(routeClimb, LCL, LCL - 0.3), null], [TOP + 1.0, topB, V(1, 0, 0)], [86.2, topB, V(1, 0, 0)], [86.8, topB, 0], [91.0, topB, 0], [91.6, topB, V(0.6, 0, -38)], [97.0, topB, PARK]]);
const liliTop = keyTrack([[TOP, along(routeClimb, LCL, LCL - 1.8).addScaledVector(V(1, 0, 0), 0.9), null], [TOP + 1.2, topL, V(-1, 0, 0)], [86.2, topL, V(-1, 0, 0)], [86.8, topL, 0.15], [91.0, topL, 0.15], [91.6, topL, V(0.6, 0, -38)], [97.0, topL, PARK]]);
const klikPushFrom = () => { const d = alongDir(routeClimb, LCL, LCL - 1.5); return WTOPp.clone().addScaledVector(d, -1.0); };
const klikTop = keyTrack([[TOP, along(routeClimb, LCL, LCL - 2.6), null], [TOP + 0.9, topK, 0], [92.0, topK, 0], [92.7, klikPushFrom(), WTOPp]]);
const shoreB = keyTrack([[110.4, BS, POND], [120.2, BS, POND], [121.0, atShore(0.12, 0), POND], [122.7, atShore(0.12, 0), POND], [123.2, BS, POND], [126.0, BS, POND], [126.4, BS, LS], [140.0, BS, POND],
  [147.2, BS, POND]]);
const shoreL = keyTrack([[110.8, LS, POND], [126.0, LS, POND], [126.4, LS, POND], [129.8, LS, POND], [130.5, atShore(0.15, 0.25), POND]]);
const shoreK = keyTrack([[110.6, KS, POND], [140.0, KS, POND]]);
const picB = BL.clone().addScaledVector(OUT, -0.85).addScaledVector(SIDE, -0.15), picL = BL.clone().addScaledVector(OUT, -0.6).addScaledVector(SIDE, 1.1), picK = BL.clone().addScaledVector(OUT, -0.55).addScaledVector(SIDE, -1.15);
const CAMPIC = BL.clone().addScaledVector(OUT, 4.2);

function runnerDown(t, lag, latOff, startP) { // chase: from a start point to PARK, then down the route at a run, then to the shore spot
  const T0 = 97.9 + lag; if (t < T0 + 0.6) return lerpV(startP, PARK, ss(seg(t, T0, T0 + 0.6)));
  const s = Math.min(LDN, (t - T0 - 0.6) * 2.75); const p = along(routeDown, LDN, s).addScaledVector(V(-alongDir(routeDown, LDN, s).z, 0, alongDir(routeDown, LDN, s).x), latOff * (1 - seg(s, LDN - 3, LDN))); return p; }
const bobChaseEnd = 97.9 + 0.0 + 0.6 + LDN / 2.75, liliChaseEnd = 97.9 + 0.3 + 0.6 + LDN / 2.75, klikChaseEnd = 97.9 + 0.55 + 0.6 + LDN / 2.75;

function bobPos(t) {
  if (t < GO - 0.8) return bobKeys(t);
  if (t < TOP) { const s = Math.min(climbS(t) + 1.25, LCL - 0.3); return { p: blendIn(t, GO - 0.8, GO + 0.5, bobKeys(GO - 0.8).p, along(routeClimb, LCL, s)), face: null }; }
  if (t < 97.9) return bobTop(t);
  if (t < bobChaseEnd) return { p: runnerDown(t, 0, 0.0, topB), face: null };
  if (t < 110.4) return { p: lerpV(SH.clone().addScaledVector(OUT, 0.3), BS, ss(seg(t, bobChaseEnd, 110.4))), face: POND };
  if (t < 147.2) return shoreB(t);
  if (t < PULL1 + 0.3) { const kp = klikPos(t).p; return { p: kp.addScaledVector(OUT, lerp(0.0, 0.55, ss(seg(t, 147.2, 148.0)))).addScaledVector(SIDE, lerp(0.9, 0, ss(seg(t, 147.2, 148.0)))), face: POND }; }
  if (t < PICNIC - 0.6) return { p: lerpV(klikPos(PULL1 + 0.3).p.addScaledVector(OUT, 0.55), atShore(1.0, -0.2), ss(seg(t, PULL1 + 0.4, 154.4))), face: LS };
  return { p: picB, face: CAMPIC }; }
function liliPos(t) {
  if (t < GO - 0.8) return liliKeys(t);
  if (t < TOP) { const s = climbS(t) - 0.1; const d = alongDir(routeClimb, LCL, s); const p = along(routeClimb, LCL, s).addScaledVector(V(-d.z, 0, d.x), -0.95); return { p: blendIn(t, GO - 0.8, GO + 0.6, liliKeys(GO - 0.8).p, p), face: null }; }
  if (t < 98.2) return liliTop(t);
  if (t < liliChaseEnd) return { p: runnerDown(t, 0.3, 0.9, topL), face: null };
  if (t < 110.8) return { p: lerpV(SH.clone().addScaledVector(OUT, 0.5).addScaledVector(SIDE, 0.8), LS, ss(seg(t, liliChaseEnd, 110.8))), face: POND };
  if (t < HOP[0]) return shoreL(t);
  const hopPts = [atShore(0.15, 0.25), PA, PB, PADW.clone().addScaledVector(OUT, 1.2)];
  for (let i = 0; i < 3; i++) { if (t < HOP[i]) return { p: hopPts[i], face: hopPts[i + 1] }; if (t < HOP[i] + 0.7) return { p: lerpV(hopPts[i], hopPts[i + 1], seg(t, HOP[i], HOP[i] + 0.7)), face: hopPts[i + 1], hop: i }; }
  if (t < PULL1 + 0.5) { const off = hopPts[3].clone().sub(PADW); return { p: padAt(t).add(off), face: t < 139.8 ? PADW : SH, onPad: true }; }
  const onPadEnd = padAt(PULL1).add(hopPts[3].clone().sub(PADW)); if (t < 153.7) return { p: lerpV(onPadEnd, atShore(0.9, 0.7), seg(t, 153.0, 153.7)), face: SH.clone().addScaledVector(OUT, 3), hop: 3 };
  if (t < PICNIC - 0.6) return { p: atShore(0.9, 0.7), face: t < 154.6 ? atShore(1.0, -0.2) : CAMPIC };
  return { p: picL, face: CAMPIC }; }
function klikPos(t) {
  if (t < GO - 0.8) return klikKeys(t);
  if (t < TOP) { const s = climbS(t) - 1.05; const p = along(routeClimb, LCL, s); return { p: blendIn(t, GO - 0.8, GO + 0.3, klikKeys(GO - 0.8).p, p), face: null }; }
  if (t < PUSH) return klikTop(t);
  if (t < LETGO) { const w = wagonAt(t); return { p: w.p.clone().addScaledVector(w.dir, -1.0), face: null }; }
  if (t < 96.0) { const w = wagonAt(LETGO); return { p: w.p.clone().addScaledVector(w.dir, -1.0), face: PARK.clone().add(V(0, 0, -6)) }; }
  const kStart = wagonAt(LETGO).p.addScaledVector(wagonAt(LETGO).dir, -1.0);
  if (t < klikChaseEnd) return { p: runnerDown(t, 0.55, -0.9, kStart), face: null };
  if (t < 110.6) return { p: lerpV(SH.clone().addScaledVector(OUT, 0.5).addScaledVector(SIDE, -0.8), KS, ss(seg(t, klikChaseEnd, 110.6))), face: POND };
  if (t < PULL0) return shoreK(t);
  if (t < PULL1 + 0.3) { const u = seg(t, PULL0, PULL1); const k = u < 0.42 ? 0.35 * ss(u / 0.42) : 0.35 + 0.65 * ss((u - 0.42) / 0.58); return { p: KS.clone().addScaledVector(OUT, 1.7 * k), face: POND }; }
  if (t < PICNIC - 0.6) return { p: KS.clone().addScaledVector(OUT, 1.7), face: t < 156 ? LS : CAMPIC };
  return { p: picK, face: CAMPIC }; }

/* heading + phase tables (deterministic smoothing of facing; walk phase from distance) */
const HZ = 20, NS = DUR * HZ + 2;
function buildTables(posFn, stride, sideways) {
  const P = [], ry = new Float32Array(NS), ph = new Float32Array(NS), spd = new Float32Array(NS);
  for (let i = 0; i < NS; i++) P.push(posFn(i / HZ));
  let prev = 0, dist = 0;
  for (let i = 0; i < NS; i++) { const a = P[Math.max(0, i - 1)].p, b = P[Math.min(NS - 1, i + 1)].p; const v = Math.hypot(b.x - a.x, b.z - a.z) * HZ / 2; spd[i] = v;
    let r; const f = P[i].face; if (v > 0.25) { r = Math.atan2(b.x - a.x, b.z - a.z); if (sideways && sideways(i / HZ)) { const r1 = r + PI / 2, r2 = r - PI / 2; const d = (x) => Math.abs(Math.atan2(Math.sin(x - prev), Math.cos(x - prev))); r = d(r1) < d(r2) ? r1 : r2; } } else if (f == null) r = prev; else if (typeof f === "number") r = f; else r = yawTo(P[i].p, f);
    while (r - prev > PI) r -= 2 * PI; while (r - prev < -PI) r += 2 * PI; ry[i] = r; prev = r; if (i) dist += Math.hypot(P[i].p.x - P[i - 1].p.x, P[i].p.z - P[i - 1].p.z); ph[i] = dist / stride; }
  const a = 1 - Math.exp(-1 / (HZ * 0.11)); const sm = Float32Array.from(ry); for (let i = 1; i < NS; i++) sm[i] = sm[i - 1] + (sm[i] - sm[i - 1]) * a; for (let i = NS - 2; i >= 0; i--) sm[i] = sm[i + 1] + (sm[i] - sm[i + 1]) * a;
  const at = (arr, t) => { const x = clamp(t * HZ, 0, NS - 1.001), i = Math.floor(x), f = x - i; return arr[i] * (1 - f) + arr[i + 1] * f; };
  return { ry: (t) => at(sm, t), ph: (t) => at(ph, t), spd: (t) => at(spd, t) }; }
const TB = buildTables(bobPos, 0.42), TL = buildTables(liliPos, 0.55), TK = buildTables(klikPos, 0.32, (t) => !(t > GO - 1.2 && t < LETGO + 0.3));

/* extra vertical motion: jumps, hops, bumps */
const JUMPS = { bob: [[12.05, 0.35, 0.1], [61.0, 0.55, 0.3], [84.0, 0.55, 0.3], [HOORAY - 0.1, 0.6, 0.35]], lili: [[58.3, 0.5, 0.25], [HOORAY, 0.6, 0.35]], klik: [[HOORAY + 0.05, 0.55, 0.3], [9.7, 0.35, 0.12], [10.5, 0.35, 0.12]] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
function surfaceY(p, onPad) { if (onPad) return WATER_Y + 0.04; return Math.max(groundH(p.x, p.z), WATER_Y + 0.02); }
const poseOf = (who) => (t) => { const fn = who === "bob" ? bobPos : who === "lili" ? liliPos : klikPos, T = who === "bob" ? TB : who === "lili" ? TL : TK; const r = fn(t); let y = surfaceY(r.p, r.onPad || (r.hop !== undefined && r.hop < 3 && seg(t, 0, 1) >= 0 && false));
  if (r.hop !== undefined) { const i = r.hop; const t0 = i < 3 ? HOP[i] : 153.0, d = 0.7; const k = seg(t, t0, t0 + d); const ya = i === 0 ? surfaceY(atShore(0.15, 0.25)) : WATER_Y + 0.04, yb = i === 3 ? surfaceY(atShore(0.9, 0.7)) : WATER_Y + 0.04; y = lerp(ya, yb, k) + Math.sin(k * PI) * 0.65; }
  else if (who === "lili" && t > HOP[0] && t < 153.0) y = WATER_Y + 0.04 + (t > PULL0 ? 0 : 0.012 * Math.sin(t * 1.5));
  return { x: r.p.x, y: y + jumpY(who, t), z: r.p.z, ry: T.ry(t) }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik");

/* ---------- gaze: speakers look at the camera, listeners look at the speaker ---------- */
const headPos = (c) => c.position.clone().add(V(0, c.userData.height * 0.82, 0));
function gaze(c, rig, target, k = 1) { const d = target.clone().sub(headPos(c)); const ry = c.rotation.y, cs = Math.cos(ry), sn = Math.sin(ry);
  const lx = d.x * cs - d.z * sn, lz = d.x * sn + d.z * cs; let yaw = Math.atan2(lx, lz); const pitch = Math.atan2(d.y, Math.hypot(lx, lz)); yaw = clamp(yaw, -1.6, 1.6);
  const hy = clamp(yaw * 0.55, -0.75, 0.75) * k, hp = clamp(pitch * 0.35, -0.3, 0.3) * k; if (rig.P.head) rig.P.head.rotation.set(-hp, hy, 0);
  return [clamp((yaw - (rig.P.head ? hy : 0)) / 0.75, -1, 1) * k, clamp((pitch - hp) / 0.6, -1, 1) * k]; }
const who2c = { bob, lili, klik };

/* ---------- arms ---------- */
function armSet(rig, side, zAng, xAng = 0, fo = 0) { const a = side > 0 ? rig.P.armL : rig.P.armR; if (!a) return; a.rotation.set(xAng, 0, side * zAng); const u = a.userData; if (u.fo && u.fo !== u.up) u.fo.rotation.set(-0.15, 0, side * fo); }
const waveArm = (rig, side, t, amp = 1) => armSet(rig, side, 2.5, 0, 0.5 + 0.45 * Math.sin(t * 11) * amp);
function clawSet(side, upZ, foZ, x = 0) { const a = side > 0 ? RK.P.clawL : RK.P.clawR; const u = a.userData; a.rotation.set(x, 0, 0); u.up.rotation.z = u.s * upZ; u.fo.rotation.z = u.s * foZ; }
const clawUp = (side, k, x = 0) => clawSet(side, lerp(-0.85, 0.15, k), lerp(0.95, 0.25, k), x);
function talkArms(rig, who, t, k = 1) { const v = voAt(who, t); if (!v || rig === RK) return; const e = v.env; armSet(rig, -1, 0.4 + 0.5 * e * k, -0.5 * e * k, 0.6 * e * k); }

/* ---------- props placement ---------- */
const WG = PR.wagon; WG.scale.setScalar(0.8); const wheelLoose = PR.wheels[2].wh.clone(); scene.add(wheelLoose); wheelLoose.scale.setScalar(0.8);
const WP = PR.wparts; PR.wheels.forEach((w) => (w.home = w.wh.position.clone())); WP.handle.userData.home = WP.handle.position.clone(); WP.umb.userData.home = WP.umb.position.clone(); const handleGrip = new THREE.Object3D(); WP.handle.add(handleGrip); handleGrip.position.set(0.82, 0.36, 0);
let wagonDist = 0; const wagonDistAt = (() => { const tbl = new Float32Array(NS); let d = 0, prev = wagonAt(0).p; for (let i = 0; i < NS; i++) { const p = wagonAt(i / HZ).p; d += Math.hypot(p.x - prev.x, p.z - prev.z); prev = p; tbl[i] = d; } return (t) => { const x = clamp(t * HZ, 0, NS - 1.001), i = Math.floor(x); return tbl[i] * (1 - (x - i)) + tbl[i + 1] * (x - i); }; })();
function setWagon(t) {
  const w = wagonAt(t); const vis = true; WG.visible = vis;
  const ry = Math.atan2(-w.dir.z, w.dir.x); let y; let pitch = 0, roll = 0;
  if (w.water) { y = WATER_Y + 0.05 + 0.02 * Math.sin(t * 1.4); if (t < ONPAD) y = lerp(groundH(SH.x, SH.z), WATER_Y + 0.05, ss(seg(t, SPLASH, SPLASH + 0.5))) + bell(t, SPLASH, SPLASH + 0.9) * 0.25; roll = 0.05 * Math.sin(t * 1.1); pitch = 0.04 * Math.sin(t * 0.9 + 1); }
  else { y = groundH(w.p.x, w.p.z); const f = w.p.clone().addScaledVector(w.dir, 0.5), b = w.p.clone().addScaledVector(w.dir, -0.5); pitch = Math.atan2(groundH(f.x, f.z) - groundH(b.x, b.z), 1.0); }
  // runaway bumps over the two rocks + rattling
  if (t > LETGO && t < SPLASH) { for (const r of WV.bumpRocks) { const d = Math.hypot(w.p.x - r.position.x, w.p.z - r.position.z); if (d < 0.9) y += 0.35 * Math.cos((d / 0.9) * PI * 0.5); } y += 0.02 * Math.abs(Math.sin(t * 31)) * seg(t, LETGO, LETGO + 3); roll += 0.06 * Math.sin(t * 23) * seg(t, LETGO, LETGO + 3); }
  WG.position.set(w.p.x, y, w.p.z); WG.rotation.set(0, 0, 0); WG.rotateY(ry); WG.rotateZ(pitch); WG.rotateX(roll);
  if (inW(t, LIFT0, LIFT1 + 0.3)) { const lk = ss(seg(t, LIFT0, LIFT0 + 0.5)) * (1 - ss(seg(t, LIFT1 - 0.2, LIFT1 + 0.3))); WG.rotateX(0.16 * lk); WG.position.y += 0.05 * lk; } // Klik lifts the corner
  WG.updateMatrixWorld(true);
  // build: Klik carries the tub from the pile over his head and sets it down
  const T = WP.tub; T.scale.set(1, 1, 1);
  if (t < TUB_DOWN) { const g0 = V(PILE.x, groundH(PILE.x, PILE.z) - 0.288, PILE.z); const kp = klikPose(t); const over = V(kp.x, kp.y + 0.6 - 0.288, kp.z); const home = WG.localToWorld(V(0, 0, 0)); let wp, wry = ry;
    if (t < TUB_UP) { wp = g0; wry = 0.3; } else if (t < TUB_UP + 0.35) { const k = ss(seg(t, TUB_UP, TUB_UP + 0.35)); wp = lerpV(g0, over, k); wry = lerp(0.3, ry, k); }
    else if (t < TUB_DOWN - 0.35) { wp = over; wp.y += 0.015 * Math.sin(t * 14); } else { const k = ss(seg(t, TUB_DOWN - 0.35, TUB_DOWN)); wp = lerpV(over, home, k); }
    T.position.copy(WG.worldToLocal(wp.clone())); T.rotation.set(0, wry - ry, 0); }
  else { T.position.set(0, 0, 0); T.rotation.set(0, 0, 0); if (t < TUB_DOWN + 0.3) { const b = bell(t, TUB_DOWN, TUB_DOWN + 0.3); T.scale.set(1 + 0.08 * b, 1 - 0.14 * b, 1 + 0.08 * b); } }
  // wheels: Klik takes two from his pile, Bob two from his stack; Bob puts the last one on crooked
  PR.wheels.forEach((wh, i) => { const t0 = WHEEL_T[i], byKlik = i < 2; const st = byKlik ? PILE.clone().add(V(0.15, 0, 0.62)) : BSTK.clone(); const layer = byKlik ? i : (i === 3 ? 1 : 0);
    const sw = V(st.x, groundH(st.x, st.z) + 0.05 + layer * 0.1, st.z); wh.wh.visible = !(i === WI && t > WOOPS + 0.1 && t < FIXW); wh.wh.scale.setScalar(1);
    if (t < t0) { const k = ss(seg(t, t0 - 0.45, t0)); const p = lerpV(sw, WG.localToWorld(wh.home.clone()), k); p.y += Math.sin(k * PI) * 0.35; wh.wh.position.copy(WG.worldToLocal(p)); wh.wh.rotation.set(lerp(PI / 2, 0, k), 0, 0); }
    else { wh.wh.position.copy(wh.home); wh.wh.rotation.set(0, 0, 0); wh.wh.scale.setScalar(1 + 0.15 * bell(t, t0, t0 + 0.2)); if (i === WI && t < FIXW) { const sh = 0.1 * Math.sin(t * 11) * (0.4 + 0.6 * bell(t, TIGHT0, WOOPS)); wh.wh.rotation.set(0.45 + sh, 0.6, 0); wh.wh.position.z -= 0.08; wh.wh.position.y += 0.06; } }
    wh.spin.rotation.z = -wagonDistAt(t) / (0.25 * 0.8) - (i === WI && t < WOOPS ? 14 * ss(seg(t, TIGHT0, WOOPS)) : 0); });
  // handle + umbrella: Lili pulls them out of her backpack and clicks them on
  lili.updateMatrixWorld(true); const lh = (RL.P.armR.userData.fo || RL.P.armR).getWorldPosition(V());
  const part = (o, t0) => { const home = o.userData.home; o.visible = t > t0 - 0.5; if (!o.visible) return; if (t < t0) { const k = ss(seg(t, t0 - 0.5, t0)); const p = lerpV(lh, WG.localToWorld(home.clone()), k); p.y += Math.sin(k * PI) * 0.15; o.position.copy(WG.worldToLocal(p)); o.scale.setScalar(lerp(0.45, 1, k)); } else { o.position.copy(home); o.scale.setScalar(1 + 0.12 * bell(t, t0, t0 + 0.25)); } };
  part(WP.handle, HANDLE_T); part(WP.umb, UMB_T);
  WP.umb.rotation.z = t > LETGO ? 0.25 * Math.sin(t * 9) * seg(t, LETGO, LETGO + 2) * (1 - seg(t, SPLASH, ONPAD + 1)) : 0; WP.umb.children[1].rotation.y = t * 0.3;
  WP.flag.visible = t > TADA; WP.flag.scale.setScalar(back(seg(t, TADA, TADA + 0.4))); WP.flag.children[1].rotation.y = 0.3 * Math.sin(t * 5);
  // the loose wheel: pops off, rolls away, falls flat, Lili carries it back
  wheelLoose.visible = t > WOOPS + 0.1 && t < FIXW; if (wheelLoose.visible) { WG.updateMatrixWorld(true); const home = PR.wheels[WI].wh.getWorldPosition(V());
    const end = WEND.clone(); end.y = groundH(end.x, end.z) + 0.05;
    if (t < 53.2) { const k = seg(t, WOOPS + 0.1, 53.2), e = 1 - Math.pow(1 - k, 2); wheelLoose.position.copy(lerpV(home, end, e)); wheelLoose.position.y = lerp(home.y, groundH(wheelLoose.position.x, wheelLoose.position.z) + 0.2, e) + bell(t, WOOPS + 0.1, WOOPS + 0.55) * 0.3; wheelLoose.rotation.set(0, -0.08, 0); wheelLoose.children[0].rotation.z = -e * 10; const wob = seg(t, 52.8, 53.2); wheelLoose.rotation.x = wob * PI / 2; if (wob > 0) wheelLoose.position.y -= wob * 0.15; }
    else if (t < 55.9) { wheelLoose.position.copy(end); wheelLoose.rotation.set(PI / 2, -0.08, 0); }
    else { lili.updateMatrixWorld(true); const hp = RL.P.armR.userData.hand || RL.P.armR; const hw = (RL.P.armR.userData.fo || RL.P.armR).getWorldPosition(V()); const k = seg(t, 55.9, 56.2); wheelLoose.position.copy(lerpV(end, hw.add(V(0, 0.05, 0)), k)); wheelLoose.rotation.set(lerp(PI / 2, 0, k), lili.rotation.y + PI / 2, 0);
      if (t > 57.2) { const k2 = ss(seg(t, 57.2, FIXW)); wheelLoose.position.lerp(home, k2); wheelLoose.rotation.set(0, WG.rotation.y, 0); } } }
  WG.visible = vis;
}
/* basket, apples, cake */
const BK = PR.basket, CK = PR.cake, APP = PR.apples, BLK = PR.blanket; [BK, CK].forEach((o) => o.traverse((m) => { if (m.isMesh) m.castShadow = true; }));
const appleLand = [V(-2.6, 0, 7.2), V(-3.0, 0, 7.5), V(-3.6, 0, 7.1), V(-2.2, 0, 6.9)];
function setProps(t) {
  WG.updateMatrixWorld(true);
  // clipboard: drawing (paper towards Lili), flip, presenting (paper to the camera), into the backpack
  clip.visible = inW(t, 41.6, 46.35); pencil.visible = inW(t, 41.7, 43.75);
  if (clip.visible) { lili.updateMatrixWorld(true); const hL = (RL.P.armL.userData.fo || RL.P.armL).getWorldPosition(V()), hR = (RL.P.armR.userData.fo || RL.P.armR).getWorldPosition(V()); const ry = lili.rotation.y, fw = V(Math.sin(ry), 0, Math.cos(ry));
    drawPlan(seg(t, 41.9, 43.7)); const fl = ss(seg(t, 43.75, 44.1)); const mid = lerpV(hL, hR, lerp(0.2, 0.5, fl));
    clip.position.copy(mid).addScaledVector(fw, lerp(0.05, 0.09, fl)); clip.position.y += lerp(0.04, 0.08, fl);
    clip.rotation.set(0, 0, 0); clip.rotateY(ry + lerp(PI, 0, fl)); clip.rotateX(lerp(-0.3, -0.12, fl)); clip.scale.setScalar(t < 41.9 ? Math.max(0.01, back(seg(t, 41.6, 41.9))) : 1 - 0.95 * ss(seg(t, 46.0, 46.35)));
    if (pencil.visible) { pencil.position.copy(hR).add(V(0, 0.05, 0)).addScaledVector(fw, 0.03); pencil.rotation.set(0, ry, 0); pencil.rotateX(0.5 + 0.15 * Math.sin(t * 13)); pencil.rotateZ(0.2 * Math.sin(t * 9)); } }
  // basket
  const BKdrop = V(-3.05, 0, 6.55); let inWagon = t > TADA + 0.4 && t < PICNIC - 0.5;
  if (inWagon) { if (BK.parent !== WG) WG.add(BK); const k = seg(t, TADA + 0.4, TADA + 1.2); BK.position.set(0.3, 0.71 + (1 - k) * 0 , 0); BK.rotation.set(0, PI / 2, 0); BK.scale.setScalar(1 / 0.8 * 0.85);
    if (k < 1) { // fly from the grass into the tub (computed in world, then converted)
      if (BK.parent !== scene) scene.add(BK); const tgt = WG.localToWorld(V(0.3, 0.71, 0)); const from = V(BKdrop.x, groundH(BKdrop.x, BKdrop.z), BKdrop.z); BK.position.copy(lerpV(from, tgt, ss(k))); BK.position.y += Math.sin(k * PI) * 1.2; BK.rotation.set(0, WG.rotation.y + PI / 2 + (1 - k) * 2, 0); BK.scale.setScalar(0.85); } }
  else { if (BK.parent !== scene) scene.add(BK); BK.scale.setScalar(0.85); BK.rotation.set(0, 0.4, 0);
    if (t < 35.9) { BK.position.set(BA0.x, groundH(BA0.x, BA0.z), BA0.z); if (inW(t, 32.0, 33.9)) { BK.position.y += 0.03 * Math.abs(Math.sin(t * 9)); BK.rotation.z = 0.04 * Math.sin(t * 13); } }
    else if (t < DROPB + 0.2) { klik.updateMatrixWorld(true); const top = klik.position.clone().add(V(0, 0.72, 0)); const k = ss(seg(t, 35.9, 36.6)); BK.position.copy(lerpV(V(BA0.x, groundH(BA0.x, BA0.z), BA0.z), top, k)); BK.position.x += 0.06 * Math.sin(t * 7) * seg(t, 36.6, 37.0); BK.rotation.z = 0.12 * Math.sin(t * 6) * seg(t, 36.6, 37.2); }
    else if (t < PICNIC - 0.5) { const k = seg(t, DROPB + 0.2, DROPB + 0.75); const top = klik.position.clone().add(V(0, 0.72, 0)); const g = V(BKdrop.x, groundH(BKdrop.x, BKdrop.z), BKdrop.z); BK.position.copy(lerpV(top, g, k)); BK.position.y = lerp(top.y, g.y, k * k) + bell(t, DROPB + 0.75, DROPB + 1.0) * 0.08; BK.rotation.set(0, 0.4, lerp(0, 1.2, ss(seg(t, DROPB + 0.4, DROPB + 0.9))));
      if (t > TADA) BK.rotation.z = lerp(1.2, 0, ss(seg(t, TADA, TADA + 0.4))); }
    else { BK.position.copy(BL).addScaledVector(SIDE, 0.5).addScaledVector(OUT, -0.55); BK.position.y = groundH(BK.position.x, BK.position.z) + 0.01; BK.rotation.set(0, 0.6, 0); } }
  PR.basketLid.rotation.x = t > PICNIC - 0.5 ? -1.6 : t > DROPB + 0.5 && t < TADA ? -1.0 : 0;
  // apples: hidden in the basket, spill at the drop, fly back at TADA, out again on the blanket
  APP.forEach((a, i) => { a.visible = (t > DROPB + 0.5 && t < TADA + 0.8) || t > PICNIC - 0.5; if (!a.visible) return;
    if (t < TADA + 0.8) { const from = V(BKdrop.x, groundH(BKdrop.x, BKdrop.z) + 0.15, BKdrop.z), L = appleLand[i]; const gy = groundH(L.x, L.z) + 0.08; const k = 1 - Math.pow(1 - seg(t, DROPB + 0.5 + i * 0.08, DROPB + 1.6 + i * 0.1), 2);
      a.position.copy(lerpV(from, V(L.x, gy, L.z), k)); a.position.y += bell(t, DROPB + 0.5 + i * 0.08, DROPB + 1.0) * 0.2; a.rotation.set(k * 8, 0, k * 5);
      if (t > TADA) { const k2 = ss(seg(t, TADA + 0.1 + i * 0.06, TADA + 0.7 + i * 0.06)); const tgt = WG.localToWorld(V(0.3, 1.0, 0)); a.position.lerp(tgt, k2); a.position.y += Math.sin(k2 * PI) * 0.8; a.scale.setScalar(1 - 0.8 * seg(k2, 0.8, 1)); } }
    else { a.scale.setScalar(1); const p = BL.clone().addScaledVector(SIDE, 0.25 + 0.22 * Math.cos(i * 1.6)).addScaledVector(OUT, 0.2 + 0.2 * Math.sin(i * 1.6)); a.position.set(p.x, groundH(p.x, p.z) + 0.085, p.z); } });
  // cake: on top of the basket in the wagon; Lili carries it from the pad; on the blanket for the picnic
  CK.visible = t > TADA + 0.4; if (CK.visible) { CK.scale.setScalar(1.15);
    if (t < 152.7) { const tgt = WG.localToWorld(V(0.3, 1.13, 0)); CK.position.copy(tgt); CK.rotation.set(0, WG.rotation.y, 0); if (t < TADA + 1.2) { const k = seg(t, TADA + 0.4, TADA + 1.2); const from = V(BKdrop.x, groundH(BKdrop.x, BKdrop.z) + 0.6, BKdrop.z); CK.position.copy(lerpV(from, tgt, ss(k))); CK.position.y += Math.sin(k * PI) * 1.5; }
      if (t > LETGO && t < ONPAD + 0.5) { CK.position.y += Math.abs(Math.sin(t * 9)) * 0.06 * seg(t, LETGO + 2, LETGO + 3) + WV.bumpRocks.reduce((s, r) => { const d = Math.hypot(WG.position.x - r.position.x, WG.position.z - r.position.z); return s + (d < 1.2 ? 0.35 * (1 - d / 1.2) : 0); }, 0); CK.rotation.z = 0.1 * Math.sin(t * 17) * seg(t, LETGO + 1, LETGO + 3); } }
    else if (t < PICNIC + 0.2) { lili.updateMatrixWorld(true); const a = RL.P.armL.userData.fo || RL.P.armL, b = RL.P.armR.userData.fo || RL.P.armR; const hp = a.getWorldPosition(V()).add(b.getWorldPosition(V())).multiplyScalar(0.5); hp.y -= 0.14; hp.addScaledVector(V(Math.sin(lili.rotation.y), 0, Math.cos(lili.rotation.y)), 0.08);
      const from = WG.localToWorld(V(0.3, 1.13, 0)); CK.position.copy(lerpV(from, hp, ss(seg(t, 152.7, 153.0)))); CK.rotation.set(0, lili.rotation.y, 0); if (t > PICNIC - 0.6) { const c = V(BL.x, groundH(BL.x, BL.z) + 0.02, BL.z); CK.position.copy(c); } }
    else { CK.position.set(BL.x, groundH(BL.x, BL.z) + 0.02, BL.z); CK.rotation.set(0, 0, 0); } }
  // blanket spread
  BLK.visible = t > PICNIC - 0.6; if (BLK.visible) { const k = back(seg(t, PICNIC - 0.6, PICNIC - 0.1)); BLK.position.set(BL.x, groundH(BL.x, BL.z) + 0.015, BL.z); BLK.rotation.set(-PI / 2, 0, Math.atan2(OUT.x, OUT.z)); BLK.scale.set(Math.max(0.01, k), Math.max(0.01, k), 1); }
  // pad under the wagon
  const pp = padAt(t); padW.position.set(pp.x, WATER_Y + 0.02 + (t > ONPAD ? 0.01 * Math.sin(t * 1.4) : 0) - (t > SPLASH && t < ONPAD + 0.6 ? 0.04 * bell(t, ONPAD - 0.2, ONPAD + 0.6) : 0), pp.z);
  // helmet flight
  const hatOn = t < BONK || t > 16.75; RB.P.hat.visible = hatOn; flyHat.visible = !hatOn;
  if (!hatOn) { bob.updateMatrixWorld(true); klik.updateMatrixWorld(true); const hb = RB.P.head.localToWorld(V(0, 0.12, 0)); const kt = klik.localToWorld(V(0, 0.6, 0.02));
    if (t < 13.0) { const k = seg(t, BONK, 13.0); flyHat.position.copy(lerpV(hb, kt, k)); flyHat.position.y += Math.sin(k * PI) * 0.9; flyHat.rotation.set(k * PI * 2, 0, k * 1.2); flyHat.scale.setScalar(1); }
    else if (t < HAT_BACK) { flyHat.position.copy(kt); flyHat.position.y += -0.03 * bell(t, 13.0, 13.25); flyHat.rotation.set(0.15 * Math.sin(t * 7) * seg(t, 14.4, 15.4), klik.rotation.y, 0.2 + 0.1 * Math.sin(t * 5)); flyHat.scale.setScalar(1.05); }
    else { const k = ss(seg(t, HAT_BACK, 16.75)); flyHat.position.copy(lerpV(kt, hb, k)); flyHat.position.y += Math.sin(k * PI) * 0.35; flyHat.rotation.set(0, lerp(klik.rotation.y, bob.rotation.y, k), lerp(0.2, 0, k)); } }
  // rope: Klik's claw -> Lili's hand (while hopping) -> the wagon handle (after the knot)
  if (t > 129.6 && t < PULL1 + 0.6) { klik.updateMatrixWorld(true); lili.updateMatrixWorld(true); WG.updateMatrixWorld(true); const a = RK.P.claw.getWorldPosition(V()); let b;
    if (t < 135.6) b = (RL.P.armR.userData.fo || RL.P.armR).getWorldPosition(V()); else b = handleGrip.getWorldPosition(V());
    const tight = t > 141.2 ? 1 : 0, sag = lerp(0.6, 0.05, tight) * Math.min(1, a.distanceTo(b) / 3); const pts = []; for (let i = 0; i <= 10; i++) { const k = i / 10; const p = lerpV(a, b, k); p.y -= Math.sin(k * PI) * sag; p.y = Math.max(p.y, Math.min(a.y, b.y, WATER_Y + 0.02) ); pts.push(p); } PR.setRope(pts); }
  else PR.setRope(null);
}

/* ---------- per-frame character animation ---------- */
const EX = (rig, f, name, k = 1) => { const m = f.mouthOpen || 0, o = rig.expr(name, k, f); if (m > 0.02) o.mouthOpen = clamp(m + (o.mouthOpen - m) * 0.25); return o; };
function place(c, p) { c.position.set(p.x, p.y, p.z); c.rotation.set(0, p.ry || 0, 0); }
const camPos = () => camera.position.clone();
function baseFace(who, t, rig, c) { const tk = talkF(who, t); const sp = speaking(t); let target = sp && sp !== who ? headPos(who2c[sp]) : camPos(); if (!sp) target = camPos();
  return { tk, target }; }
function animBob(t) { const p = bobPose(t); place(bob, p); const sp = TB.spd(t); RB.pose({ t, walk: clamp(sp / 0.9), run: clamp((sp - 1.6) / 1.5), phase: TB.ph(t), jump: jumpK("bob", t) });
  const { tk, target } = baseFace("bob", t, RB, bob); let tg = target; let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) };
  talkArms(RB, "bob", t);
  if (t < 6.8) waveArm(RB, 1, t);
  if (inW(t, BONK, 15.4)) { f = { ...f, wide: 1, brow: 1, smile: inW(t, 14.2, 15.4) ? -0.4 : 0.1, oo: 1 - tk.mouthOpen }; tg = flyHat.position.clone(); armSet(RB, 1, 2.6); armSet(RB, -1, 2.6); }
  if (inW(t, HAT_BACK, 16.8)) { armSet(RB, 1, 2.9, -0.3); armSet(RB, -1, 2.9, -0.3); tg = flyHat.position.clone(); }
  if (inW(t, 16.8, 18.6)) { f.happy = 0.7; f.smile = 1; armSet(RB, 1, 1.0, -0.5); }
  if (inW(t, 20.3, 22.2)) { armSet(RB, 1, 2.8); f = { ...f, brow: 0.6, happy: 0.4 }; } // "Follow me!" fist up
  if (inW(t, 22.2, 26.8)) { armSet(RB, -1, 1.6, -1.2); f.wide = 0.4; tg = V(0, 9, -40); } // pointing at the hill top
  if (inW(t, DROPB, 40)) { f = { ...f, wide: 1, brow: 1, oo: 0.8 }; tg = BK.position.clone(); }
  if (inW(t, 41.2, 46.3)) { tg = headPos(lili); f = EX(RB, f, t < 43.8 ? "curious" : "excited", 0.8); }
  if (inW(t, 46.3, 47.5)) tg = WG.position.clone().add(V(0, 0.5, 0));
  if (inW(t, 47.5, 49.0)) { const k = Math.sin(seg(t, 47.5, 49.0) * PI * 2) * 0.5 + 0.5; armSet(RB, 1, 0.5, -1.0 - 0.5 * k, 0.3); armSet(RB, -1, 0.5, -1.0 - 0.5 * k, 0.3); RB.P.body.rotation.x += 0.2 * k; tg = PR.wheels[t < 48.3 ? 3 : 2].wh.getWorldPosition(V()); f = EX(RB, f, "determined", 0.7); }
  if (inW(t, 49.0, WOOPS)) { armSet(RB, 1, 1.25, 0.15, 1.7); armSet(RB, -1, 1.25, 0.15, 1.7); f = EX(RB, f, "joy", 0.9); tg = t < 49.6 ? camPos() : headPos(klik); } // proud, hands on hips
  if (inW(t, WOOPS, 53.2)) { f = EX(RB, f, "surprise", 1); tg = wheelLoose.position.clone(); armSet(RB, 1, 2.3, -0.2); armSet(RB, -1, 2.3, -0.2); }
  if (inW(t, 53.2, 55.2)) { f = EX(RB, f, "embarrassed", ss(seg(t, 53.2, 53.5))); armSet(RB, -1, 2.6, -0.2, 1.9 + 0.25 * Math.sin(t * 12)); if (RB.P.head) RB.P.head.rotation.z = 0.12; tg = camPos(); } // scratching his head
  if (inW(t, 55.2, 56.9)) { tg = headPos(lili); f = EX(RB, f, "relief", 0.7); }
  if (inW(t, 56.9, 57.7)) { armSet(RB, 1, 0.5, -1.45, 0.2); armSet(RB, -1, 0.5, -1.45, 0.2); RB.P.body.rotation.x += 0.18; tg = WHEEL1.clone().setY(0.4); f = EX(RB, f, "determined", 1); }
  if (inW(t, TADA, 61.8)) { armSet(RB, 1, 2.7); armSet(RB, -1, 2.7); f = { ...f, happy: 0.8, wide: 0.4, mouthOpen: Math.max(f.mouthOpen, 0.35) }; }
  if (inW(t, GO, TOP)) { armSet(RB, -1, 0.5, -1.8 + 0.1 * Math.sin(t * 8), 0.2); armSet(RB, 1, 0.5, -1.8 + 0.1 * Math.sin(t * 8 + 1), 0.2); RB.P.body.rotation.x += 0.15; tg = camPos(); f.happy = 0.5; if (inW(t, 67, 69)) armSet(RB, 1, 2.6); } // pulling the handle
  if (inW(t, 84, 86.4)) { armSet(RB, 1, 2.8); armSet(RB, -1, 2.8); f.happy = 0.9; }
  if (inW(t, 86.5, 91)) { tg = V(-6, 2, 8); f.wide = 0.5; f.happy = 0.6; }
  if (inW(t, LETGO, 98)) { f = { ...f, wide: 1, brow: 1, smile: -0.2, oo: 1 - tk.mouthOpen }; tg = WG.position.clone(); armSet(RB, 1, 2.4); armSet(RB, -1, 2.4); }
  if (inW(t, 98, bobChaseEnd)) { f = { ...f, wide: 0.8, brow: 0.8, smile: 0.2 }; tg = WG.position.clone(); }
  if (inW(t, 110, 120)) { f = { ...f, brow: -0.6, smile: inW(t, 112, 113.5) ? -0.5 : -0.2, happy: 0 }; tg = WG.position.clone().add(V(0, 0.5, 0)); if (inW(t, 112, 113.5)) { armSet(RB, 1, 1.6, -0.6, 1.2); armSet(RB, -1, 1.6, -0.6, 1.2); } }
  if (inW(t, 120, 121.2)) { armSet(RB, 1, 2.8); f.brow = 0.6; }
  if (inW(t, 121.2, 122.8)) { const w = Math.sin(t * 14); armSet(RB, 1, 1.6 + 0.9 * w, -0.4); armSet(RB, -1, 1.6 - 0.9 * w, -0.4); bob.rotation.x = 0.15 * Math.sin(t * 9); f = { ...f, wide: 1, brow: 1, oo: 0.8 }; tg = WG.position.clone(); }
  if (inW(t, 123.2, 125.6)) { armSet(RB, 1, 1.0, -0.4, 1.4); armSet(RB, -1, 1.0, -0.4, 1.4); f = { ...f, brow: -0.4, smile: 0.4, happy: 0.2, lidTilt: 0 }; if (RB.P.head) RB.P.head.rotation.z = 0.15; }
  if (inW(t, 140.5, 147)) { tg = lili.position.clone().add(V(0, 0.6, 0)); f.brow = 0.3; }
  if (inW(t, 147.0, PULL1 + 0.3)) { armSet(RB, 1, 0.6, -1.5); armSet(RB, -1, 0.6, -1.5); RB.P.body.rotation.x -= 0.25; f = { ...f, angry: 0.3, brow: -0.2, smile: 0.6 }; }
  if (inW(t, 155, HOORAY + 1.5)) { f.happy = 0.9; if (t > HOORAY - 0.2) { armSet(RB, 1, 2.8); armSet(RB, -1, 2.8); } }
  if (inW(t, 167, 170)) { const k = ss(seg(t, 167, 167.5)); armSet(RB, 1, lerp(0.3, 1.3, k), -0.5 * k, 0.3); armSet(RB, -1, lerp(0.3, 1.3, k), -0.5 * k, 0.3); f = EX(RB, f, "joy", 1); } // "we make the plan together"
  if (inW(t, 113.6, 117.4)) { f = EX(RB, f, "curious", 1); if (t < 115.3) { armSet(RB, -1, 1.9, -0.9, 1.9); } else { armSet(RB, 1, 1.3, -0.4, 0.4); armSet(RB, -1, 1.3, -0.4, 0.4); } tg = camPos(); } // asking the kids
  if (inW(t, 170, 174)) { tg = headPos(klik); f.happy = 0.8; f.mouthOpen = Math.max(f.mouthOpen, 0.25 * Math.abs(Math.sin(t * 9))); }
  if (t > BYE) { waveArm(RB, 1, t); f.happy = 0.8; tg = camPos(); }
  const lk = gaze(bob, RB, tg, 1); f.look = f.look || lk; if (inW(t, 123.2, 125.6) && RB.P.head) RB.P.head.rotation.z = 0.15;
  RB.face(f); RB.secondary(t, bobPose); }
function animLili(t) { const p = liliPose(t); place(lili, p); const sp = TL.spd(t); RL.pose({ t, walk: clamp(sp / 0.9), run: clamp((sp - 1.6) / 1.5), phase: TL.ph(t), jump: jumpK("lili", t) });
  const { tk, target } = baseFace("lili", t, RL, lili); let tg = target; let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) };
  talkArms(RL, "lili", t);
  if (inW(t, 7.0, 8.4)) waveArm(RL, -1, t);
  if (inW(t, BONK, 13.6)) { f = { ...f, wide: 1, brow: 1, oo: 0.8 }; tg = flyHat.position.clone(); armSet(RL, 1, 0.5, -1.2, 1.6); armSet(RL, -1, 0.5, -1.2, 1.6); }
  if (inW(t, 22.2, 26.8)) tg = V(0, 9, -40);
  if (inW(t, 29.0, 31.0)) { armSet(RL, -1, 1.5, -0.4, 1.2); f.brow = 0.5; }
  if (inW(t, 31.4, 34.0)) { armSet(RL, 1, 0.3, -0.9, 0.2); armSet(RL, -1, 0.3, -0.9, 0.2); RL.P.body.rotation.x = -0.25 + 0.05 * Math.sin(t * 12); f = { ...f, angry: 0.5, smile: -0.3, open: 0.6 }; tg = BK.position.clone(); }
  if (inW(t, DROPB, 40.5)) { f = { ...f, wide: 1, brow: 1, oo: 0.8 }; tg = BK.position.clone(); armSet(RL, 1, 0.6, -1.0, 1.6); armSet(RL, -1, 0.6, -1.0, 1.6); }
  if (inW(t, IDEA, 41.6)) { armSet(RL, -1, 2.9, 0, 0.2); f = EX(RL, f, "excited", 1); }
  if (inW(t, 41.6, 43.85)) { armSet(RL, 1, 0.45, -1.15, 1.0); armSet(RL, -1, 0.5, -1.05 + 0.08 * Math.sin(t * 9), 0.9 + 0.15 * Math.sin(t * 13)); f = EX(RL, f, "think", 0.8); f.look = null; tg = clip.position.clone(); }
  if (inW(t, 43.85, 46.1)) { armSet(RL, 1, 0.5, -1.35, 0.6); armSet(RL, -1, 0.5, -1.35, 0.6); f = EX(RL, f, "excited", 0.7); }
  if (inW(t, 47.3, 48.7)) { const k = inW(t, 47.4, 47.8) || inW(t, 48.0, 48.4) ? 1 : 0; armSet(RL, -1, 0.6, k ? 0.4 : -1.25, k ? 1.2 : 0.4); tg = WG.position.clone().add(V(0, 0.6, 0)); f = EX(RL, f, "determined", 0.6); } // reach into the backpack, click the part on
  if (inW(t, WOOPS, 52.6)) { f = { ...f, wide: 1, brow: 1, oo: 0.6 }; tg = wheelLoose.position.clone(); }
  if (inW(t, 55.9, FIXW + 0.2)) { armSet(RL, 1, 0.5, -1.1, 0.6); armSet(RL, -1, 0.5, -1.1, 0.6); tg = WG.position.clone(); }
  if (inW(t, 113.6, 117.4)) { tg = headPos(bob); }
  if (inW(t, 124.9, 126.3)) { const k = bell(t, 124.9, 126.3); armSet(RL, -1, lerp(0.3, -0.3, k), -2.0 * k, -0.2 * k); f = EX(RL, f, "think", k); RL.P.gogFrame.position.y += 0.012 * k; } // pushes her glasses up while thinking
  if (inW(t, FIXW, TADA)) { armSet(RL, -1, 1.2, -1.2, 0.3 + 0.4 * Math.sin(t * 20)); tg = WG.position.clone(); }
  if (inW(t, TADA, 60.5)) { armSet(RL, 1, 2.7); armSet(RL, -1, 2.7); f = { ...f, happy: 0.8, mouthOpen: Math.max(f.mouthOpen, 0.3) }; }
  if (inW(t, 78.5, 80)) { armSet(RL, -1, 2.4); }
  if (inW(t, 86.5, 91)) { armSet(RL, -1, 2.0, -0.6); tg = V(-6, 2, 8); f.wide = 0.5; f.happy = 0.7; }
  if (inW(t, LETGO, liliChaseEnd)) { f = { ...f, wide: 1, brow: 1, smile: 0.1 }; tg = WG.position.clone(); if (inW(t, 97.4, 98.4)) armSet(RL, -1, 2.2, -0.6); }
  if (inW(t, 110, 126)) { f = { ...f, brow: -0.4, smile: 0.0, happy: 0 }; tg = WG.position.clone().add(V(0, 0.4, 0)); if (inW(t, 123.2, 126)) tg = headPos(bob); }
  if (inW(t, 126.4, 128.6)) { armSet(RL, -1, 2.9, 0, 0.2); f = { ...f, wide: 0.6, happy: 0.6, brow: 1 }; }
  if (inW(t, 129.6, 135.6)) { armSet(RL, -1, 1.2, -0.9, 0.4); }
  if (inW(t, 135.6, 138.6)) { armSet(RL, 1, 0.6, -1.2, 0.4 + 0.5 * Math.sin(t * 14)); armSet(RL, -1, 0.6, -1.2, 0.4 + 0.5 * Math.sin(t * 14 + 2)); tg = WG.position.clone(); }
  if (inW(t, 140.5, 142.5)) { armSet(RL, 1, 1.4, -0.6, 1.5); armSet(RL, -1, 1.4, -0.6, 1.5); }
  if (inW(t, 152.7, PICNIC - 0.6)) { armSet(RL, 1, 0.5, -1.15, 0.9); armSet(RL, -1, 0.5, -1.15, 0.9); f.happy = 0.7; }
  if (inW(t, HOORAY - 0.1, HOORAY + 1.4)) { f.happy = 0.9; }
  if (inW(t, 167, 170.3)) { tg = headPos(bob); f = EX(RL, f, "joy", 1); }
  if (inW(t, 170.3, 174)) { tg = headPos(klik); f.happy = 0.8; f.mouthOpen = Math.max(f.mouthOpen, 0.25 * Math.abs(Math.sin(t * 8))); }
  if (t > BYE) { waveArm(RL, -1, t + 0.4); f.happy = 0.8; tg = camPos(); }
  const lk = gaze(lili, RL, tg, 1); f.look = f.look || lk; if (inW(t, 124.9, 126.3)) RL.P.head.rotation.x += 0.22 * bell(t, 124.9, 126.3); RL.face(f); RL.secondary(t, liliPose); }
function animKlik(t) { const p = klikPose(t); place(klik, p); const sp = TK.spd(t); RK.pose({ t, walk: clamp(sp / 0.7), run: clamp((sp - 1.5) / 1.5), phase: TK.ph(t), jump: jumpK("klik", t) });
  if (inW(t, 11.7, 12.3)) klik.rotation.y += ss(seg(t, 11.7, 12.3)) * PI * 2; // the twirl
  const { tk, target } = baseFace("klik", t, RK, klik); let tg = target; let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) };
  if (inW(t, 9.4, 12.3)) { clawUp(1, 1); RK.P.clawL.rotation.z = 0.5 * Math.sin(t * 12); clawUp(-1, 0.8); f.happy = 0.7; }
  if (inW(t, BONK, 13.0)) { f = { ...f, wide: 1, brow: 1 }; }
  if (inW(t, 13.0, HAT_BACK)) { f = { ...f, open: 0.2 }; clawUp(1, 0.6 + 0.2 * Math.sin(t * 8), -0.3); clawUp(-1, 0.6 + 0.2 * Math.sin(t * 8 + 2), -0.3); klik.rotation.z = 0.08 * Math.sin(t * 7) * seg(t, 14.4, 15.2); }
  if (inW(t, 12.2, 13.0) || inW(t, 51.9, 53.0) || inW(t, LETGO, 95.2)) { clawSet(1, -0.3, 1.6, -0.6); clawSet(-1, -0.3, 1.6, -0.6); f = { ...f, wide: 1, brow: 1, smile: 0.5, oo: 0.3 }; } // "Oopsie!" claws to the mouth
  if (inW(t, 34.6, 35.8)) { clawUp(1, 0.9); clawUp(-1, 0.9); RK.P.clawL.rotation.x = -0.4; f = { ...f, happy: 0.7, brow: 0.6 }; } // flexing
  if (inW(t, 35.8, DROPB + 0.2)) { const k = ss(seg(t, 35.8, 36.6)); clawUp(1, k); clawUp(-1, k); f = { ...f, angry: 0.5 * (1 - seg(t, 36.6, 37)), happy: 0.4, smile: 0.9 }; klik.rotation.z = 0.12 * Math.sin(t * 5) * seg(t, 36.6, 37.2); }
  if (inW(t, DROPB + 0.2, 40.8)) { const k = ss(seg(t, DROPB + 0.2, DROPB + 0.6)) * (1 - ss(seg(t, 40.2, 40.8))); RK.P.hips.rotation.x = -1.1 * k; RK.P.hips.position.y -= 0.12 * k; f = { ...f, open: inW(t, 38.4, 40.0) ? 0.35 : 1, wide: 0.5, smile: 0.4 }; clawUp(1, 0.4 * k); clawUp(-1, 0.4 * k); }
  if (inW(t, 45.8, TUB_UP)) { const k = ss(seg(t, 45.8, TUB_UP)); RK.P.hips.position.y -= 0.07 * k; clawUp(1, 0.2, -0.9 * k); clawUp(-1, 0.2, -0.9 * k); f = EX(RK, f, "determined", k); tg = PILE.clone(); } // anticipation: crouch and grab
  if (inW(t, TUB_UP, TUB_DOWN)) { const k = 1 - ss(seg(t, TUB_DOWN - 0.35, TUB_DOWN)); clawUp(1, lerp(0.55, 1, k), lerp(-0.9, 0, k)); clawUp(-1, lerp(0.55, 1, k), lerp(-0.9, 0, k)); RK.P.hips.position.y -= 0.03 * bell(t, TUB_UP, TUB_UP + 0.4); f = EX(RK, f, t < TUB_UP + 0.5 ? "determined" : "joy", 1); tg = camPos(); }
  if (inW(t, TUB_DOWN, 48.9)) { const k = inW(t, 47.5, 47.9) || inW(t, 48.0, 48.4) ? 1 : 0; clawUp(1, 0.3, -0.8 * k); clawUp(-1, 0.3, -0.8 * k); tg = WG.position.clone().add(V(0, 0.4, 0)); f = EX(RK, f, "joy", 0.7); }
  if (inW(t, 49.6, 50.3)) { clawUp(1, 0.9); f = EX(RK, f, "excited", 0.8); }
  if (inW(t, TIGHT0 - 0.2, WOOPS + 0.1)) { const k = ss(seg(t, TIGHT0 - 0.2, TIGHT0 + 0.1)); clawSet(1, lerp(-0.85, -0.4, k), lerp(0.95, 0.4, k), -0.9 * k + 0.3 * Math.sin(t * 16) * k); clawSet(-1, lerp(-0.85, -0.5, k), lerp(0.95, 0.5, k), -0.7 * k); f = EX(RK, f, "determined", k); tg = WHEEL1.clone().setY(0.35); }
  if (inW(t, 53.2, LIFT0)) { f = EX(RK, f, "embarrassed", 0.8); }
  if (inW(t, LIFT0, LIFT1)) { const k = ss(seg(t, LIFT0, LIFT0 + 0.4)); clawUp(1, 0.55, -1.1 * k); clawUp(-1, 0.55, -1.1 * k); RK.P.hips.position.y -= 0.04 * k; f = EX(RK, f, "determined", k); tg = WHEEL1.clone().setY(0.4); } // lifts the wagon corner
  if (inW(t, 117.6, 119.6)) { clawUp(1, 0.75, -1.2); f = EX(RK, f, "excited", 0.8); }
  if (inW(t, GO, TOP)) { clawUp(1, 0.55, -1.1); clawUp(-1, 0.55, -1.1); f = { ...f, angry: 0.35, smile: 0.8 }; } // pushing
  if (inW(t, 84, 86.4)) { clawUp(1, 1); clawUp(-1, 1); f.happy = 0.9; }
  if (inW(t, 91, 92.0)) { clawUp(1, 0.9); f.happy = 0.8; f.brow = 0.6; }
  if (inW(t, PUSH, LETGO)) { clawUp(1, 0.55, -1.1); clawUp(-1, 0.55, -1.1); f = { ...f, angry: 0.3, smile: 0.7 }; }
  if (inW(t, LETGO, 98)) tg = WG.position.clone();
  if (inW(t, 98, klikChaseEnd)) { f = { ...f, wide: 1, brow: 0.8, smile: 0.3 }; tg = WG.position.clone(); }
  if (inW(t, 110, 129)) { f = { ...f, brow: -0.6, smile: -0.3, happy: 0 }; tg = WG.position.clone(); }
  if (inW(t, 129.6, 141.2)) { clawUp(-1, 0.5, -0.8); f.smile = 0.6; }
  if (inW(t, 141.2, PULL1 + 0.3)) { const pull = 0.5 + 0.12 * Math.sin(t * 6); clawUp(1, pull, -1.2); clawUp(-1, pull, -1.2); RK.P.hips.rotation.x = 0.15; f = { ...f, angry: 0.45, smile: 0.7, open: 0.8 }; if (inW(t, 143.4, 145.5)) f = { ...f, angry: 0.1, brow: 0.6, smile: 0.9 }; }
  if (inW(t, HOORAY, HOORAY + 1.5)) { clawUp(1, 1); clawUp(-1, 1); f.happy = 0.9; }
  if (inW(t, 167, 170.3)) { tg = headPos(bob); f = { ...f, smile: 0.5 }; }
  cream.visible = t > EAT; if (inW(t, 170.4, EAT)) { clawUp(-1, 0.7, -0.6); tg = CK.position.clone(); }
  if (t > EAT && t < BYE) { f = { ...f, happy: 0.9, smile: 1 }; }
  if (t > BYE) { clawUp(1, 1); RK.P.clawL.rotation.z = 0.5 * Math.sin(t * 11); f.happy = 0.8; tg = camPos(); }
  const lk = gaze(klik, RK, tg, 1); f.look = f.look || lk; RK.face(f); RK.secondary(t, klikPose); }

/* ---------- particles ---------- */
const NP = 500; const PG = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 0.6 }), NP); PG.frustumCulled = false; PG.castShadow = false; scene.add(PG);
const CG = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.15), new THREE.MeshStandardMaterial({ roughness: 0.5, side: THREE.DoubleSide }), 240); CG.frustumCulled = false; scene.add(CG);
const bursts = []; const burst = (t0, pos, col, n, spd, size, life = 0.9, up = 1, grav = 6) => bursts.push({ t0, pos, col: new THREE.Color(col), n, spd, size, life, up, grav });
const DUMMY = new THREE.Object3D(), COL = new THREE.Color();
let confettiAt = [HOORAY, ENDC - 0.4]; let confettiCenter = [atShore(1.0, 0.0), BL];
function setParticles(t) { let n = 0, nc = 0;
  for (const b of bursts) { const d = t - b.t0; if (d < 0 || d > b.life) continue; for (let i = 0; i < b.n && n < NP; i++) { const a = hash(i + b.t0 * 7) * PI * 2, e = hash(i * 3 + b.t0) * 0.9 + 0.1, v = b.spd * (0.5 + hash(i * 5 + b.t0));
      DUMMY.position.set(b.pos.x + Math.cos(a) * v * d * e, b.pos.y + (b.up * v * (1 - e) * 1.2) * d - 0.5 * b.grav * d * d, b.pos.z + Math.sin(a) * v * d * e); DUMMY.scale.setScalar(b.size * (1 - d / b.life) * (0.6 + 0.6 * hash(i))); DUMMY.rotation.set(0, 0, 0); DUMMY.updateMatrix();
      PG.setMatrixAt(n, DUMMY.matrix); COL.copy(b.col); if (b.col.getHex() === 0xff00ff) COL.setHSL(hash(i), 0.9, 0.6); PG.setColorAt(n, COL); n++; } }
  PG.count = n; PG.instanceMatrix.needsUpdate = true; if (PG.instanceColor) PG.instanceColor.needsUpdate = true;
  confettiAt.forEach((c0, j) => { const cd = t - c0; if (cd > 0 && cd < 4) { const C0 = confettiCenter[j]; for (let i = 0; i < 120 && nc < 240; i++) { const x0 = (hash(i + j) - 0.5) * 5, z0 = (hash(i * 3 + j) - 0.5) * 4, y0 = 2.6 + hash(i * 7) * 1.5; const fallv = 0.7 + 0.5 * hash(i * 11);
      DUMMY.position.set(C0.x + x0 + Math.sin(cd * 2 + i) * 0.3, groundH(C0.x, C0.z) + Math.max(0.03, y0 - fallv * cd), C0.z + z0); DUMMY.rotation.set(cd * 5 + i, cd * 3 + i * 2, i); DUMMY.scale.set(0.07, 0.05, 0.07); DUMMY.updateMatrix();
      CG.setMatrixAt(nc, DUMMY.matrix); COL.setHSL(hash(i * 13), 0.85, 0.58); CG.setColorAt(nc, COL); nc++; } } });
  CG.count = nc; CG.instanceMatrix.needsUpdate = true; if (CG.instanceColor) CG.instanceColor.needsUpdate = true; }
const gp = (x, z, dy = 0) => V(x, groundH(x, z) + dy, z);
burst(BONK + 0.02, B0.clone().setY(groundH(B0.x, B0.z) + 0.85), "#ffd23a", 18, 2.0, 0.035, 0.6, 1, 2);
burst(DROPB + 0.75, gp(-3.05, 6.55, 0.1), "#c8b08a", 22, 1.5, 0.06, 0.7, 0.6, 3);
for (let i = 0; i < 4; i++) burst(38.6 + i * 0.4, gp(KL1.x, KL1.z, 0.62), "#ffe86a", 6, 0.9, 0.03, 0.5, 1.6, 0);
burst(TUB_DOWN, gp(WG0.x, WG0.z, 0.08), "#d8c8a0", 26, 1.6, 0.05, 0.7, 0.5, 3); burst(TUB_UP, gp(PILE.x, PILE.z, 0.05), "#d8c8a0", 14, 1.0, 0.04, 0.6, 0.4, 2);
WHEEL_T.forEach((t0, i) => { const h = PR.wheels[i].home; const c = Math.cos(WRY0), sn = Math.sin(WRY0); const wx = WG0.x + (h.x * c + h.z * sn) * 0.8, wz = WG0.z + (-h.x * sn + h.z * c) * 0.8; burst(t0, gp(wx, wz, 0.22), "#ffffff", 12, 1.2, 0.028, 0.5, 1.2, 1); });
[HANDLE_T, UMB_T].forEach((t0) => burst(t0, gp(WG0.x, WG0.z, 0.7), "#ffe86a", 12, 1.2, 0.028, 0.5, 1.2, 1));
// dust puffs where the friends land after a jump (and splashes on the pads)
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P = poseOf(who)(t0 + d); const wet = P.y < WATER_Y + 0.1; burst(t0 + d, V(P.x, P.y + 0.03, P.z), wet ? "#bfefff" : "#e3d6b4", 12, 0.9, 0.035, 0.55, 0.35, 1.5); });
[[0, topB], [0.3, topL], [0.55, null]].forEach(([lag, p0]) => { const p = p0 || wagonAt(LETGO).p; burst(97.9 + lag, gp(p.x, p.z, 0.03), "#e3d6b4", 10, 1.0, 0.04, 0.5, 0.3, 1.5); });
burst(WOOPS + 0.1, gp(WHEEL1.x, WHEEL1.z, 0.25), "#ffd23a", 16, 2.0, 0.035, 0.6, 1, 2); burst(FIXW, gp(WHEEL1.x, WHEEL1.z, 0.3), "#ffffff", 30, 1.8, 0.03, 0.8, 1.4, 1); burst(FIXW + 0.1, gp(WG0.x, WG0.z, 0.6), "#ffe86a", 20, 1.6, 0.03, 0.7, 1.4, 1);
burst(TADA, gp(WG0.x, WG0.z, 0.9), "#ff00ff", 60, 2.6, 0.045, 1.2, 1.5, 3);
burst(SPLASH + 0.15, V(SH.x, WATER_Y + 0.1, SH.z).addScaledVector(OUT, -0.8), "#bfefff", 60, 2.6, 0.05, 0.9, 2.2, 7);
HOP.forEach((h, i) => burst(h + 0.7, (i === 2 ? PADW.clone().addScaledVector(OUT, 1.2) : i === 0 ? PA : PB).clone().setY(WATER_Y + 0.05), "#bfefff", 18, 1.4, 0.035, 0.6, 1.6, 7));
burst(PULL1, V(SHP.x, WATER_Y + 0.05, SHP.z).addScaledVector(OUT, PAD_R), "#bfefff", 24, 1.4, 0.035, 0.6, 1.6, 7);
burst(EAT, gp(picK.x, picK.z, 0.3), "#ffb8d0", 8, 0.9, 0.025, 0.5, 0.6, 3);
[0, 1, 2].forEach((i) => { const r = WV.bumpRocks[i % 2]; });

/* ---------- camera ---------- */
const C = (pos, look, fov = 34) => ({ pos, look, fov });
const pose3 = (c, dy = 0.55) => c.position.clone().add(V(0, dy, 0));
const mid = (...cs) => cs.reduce((a, c) => a.add(c.position), V()).multiplyScalar(1 / cs.length);
function trackBehind(target, dir, back, up, side, lookUp = 0.5, fov = 36) { const s = V(-dir.z, 0, dir.x); return C(target.clone().addScaledVector(dir, -back).addScaledVector(s, side).add(V(0, up, 0)), target.clone().add(V(0, lookUp, 0)), fov); }
const SHOTS = [
  [0, (u) => { const k = eio(clamp(u / 4)); return C(lerpV(V(52, 30, 58), V(5.5, 6.0, 20), k), lerpV(V(0, 2, -32), V(-1.5, 1.6, 2), k), lerp(44, 36, k)); }],
  [4.0, (u) => C(V(0.15, 1.2, 8.9 - u * 0.1), V(-0.15, 0.68, 5.3), 33)],
  [6.8, () => C(V(-1.15, 1.25, 7.9), V(-1.45, 0.88, 5.2), 30)],
  [9.4, (u) => C(V(1.25, 1.0, 7.7 - u * 0.05), V(0.75, 0.52, 5.3), 31)],
  [11.5, (u) => C(V(0.75, 1.25, 8.2), V(0.4, 0.72, 5.35), 33)],
  [14.1, () => C(V(-0.25, 1.05, 7.4), V(0.25, 0.72, 5.45), 32)],
  [16.3, (u) => C(V(0.45, 0.95, 7.9), V(0.45, 0.72, 5.45), 31)],
  [18.2, (u) => C(V(0.2, 1.55, 10.4), V(-0.1, 0.75, 5.5), 32)],
  [20.2, (u) => C(V(0.45, 0.62, 8.2 - u * 0.15), V(0.1, 0.95, 6.3), 32)],
  [22.3, (u) => { const k = ss(clamp(u / 4.4)); return C(lerpV(V(1.0, 1.1, 8.6), V(0.6, 1.5, 9.4), k), lerpV(V(0.0, 1.0, 5.0), V(-0.4, 3.6, -34), ss(clamp(u / 1.8))), lerp(36, 32, k)); }],
  [26.9, () => C(V(-0.1, 1.45, 10.0), V(-0.55, 0.75, 5.6), 33)],
  [28.8, () => C(V(-1.0, 1.3, 7.9), V(-1.55, 0.92, 5.3), 30)],
  [31.3, (u) => C(V(-3.5, 1.0, 7.7), V(-2.15, 0.55, 5.85), 33)],
  [34.4, (u) => C(V(-0.85, 1.25, 9.4 - u * 0.1), V(-1.9, 0.68, 6.0), 34)],
  [41.0, () => C(V(-0.95, 1.2, 7.7), V(-1.45, 0.95, 5.4), 30)],
  [42.2, (u) => { const nrm = V(0, 0, 1).applyQuaternion(clip.quaternion); return C(clip.position.clone().addScaledVector(nrm, 0.33 - u * 0.01).add(V(0, 0.05, 0)), clip.position.clone().add(V(0, 0.03, 0)), 44); }], // Lili's view: the plan being drawn
  [43.85, (u) => { const ry = 0.3, fw = V(Math.sin(ry), 0, Math.cos(ry)); return C(L1.clone().addScaledVector(fw, 2.0 - u * 0.04).add(V(0.12, 1.2, 0)), L1.clone().addScaledVector(fw, 0.2).setY(0.98), 30); }],
  [46.2, (u) => C(V(2.7, 1.7, 11.2 - u * 0.08), V(2.6, 0.55, 6.6), 38)],
  [48.35, (u) => C(V(0.3, 1.0, 5.6 - u * 0.05), V(1.95, 0.45, 6.9), 34)],
  [49.5, () => C(V(1.0, 1.45, 8.9), V(1.85, 0.4, 6.6), 30)],
  [51.6, () => C(lerpV(WG0, WEND, 0.5).add(V(0.4, 1.4, 4.4)), lerpV(WG0, WEND, 0.5).add(V(0, 0.45, 0)), 36)],
  [53.2, () => C(BB.clone().add(V(0.9, 0.7, 1.9)), BB.clone().add(V(0, 0.55, 0)), 30)],
  [55.1, (u) => C(lerpV(LW, WEND, 0.5).add(V(0.3, 1.4, 4.2)), lerpV(LW, WEND, 0.6).add(V(0, 0.5, 0)), 38)],
  [56.8, (u) => C(CAMFIX.clone().setY(1.15), V(1.75, 0.45, 6.85), 36)],
  [58.0, (u) => C(V(2.7, 1.35, 10.6 - u * 0.2), V(2.6, 0.7, 7.0), 33)],
  [60.6, () => C(BWs.clone().add(V(-0.6, 0.6, -2.1)), BWs.clone().add(V(0, 0.6, 0)), 32)],
  [GO, (u, t) => { const w = wagonAt(t); const k = seg(u, 0, 5.2); return trackBehind(w.p.clone().setY(groundH(w.p.x, w.p.z)), w.dir, lerp(-2.5, -3.4, k), 1.2, lerp(3.4, 2.6, k), 0.55, 36); }],
  [67.0, (u, t) => { const s = Math.min(climbS(t) + 4.2, LCL); const p = along(routeClimb, LCL, s); const d = alongDir(routeClimb, LCL, s); const pw = along(routeClimb, LCL, climbS(t)); return C(p.setY(groundH(p.x, p.z) + 0.75).addScaledVector(V(-d.z, 0, d.x), 0.9), pw.setY(groundH(pw.x, pw.z) + 0.65), 34); }],
  [72.0, (u, t) => { const w = wagonAt(t); return trackBehind(w.p.clone().setY(groundH(w.p.x, w.p.z)), w.dir, 1.6, 1.1, -2.6, 0.4, 36); }],
  [75.5, (u, t) => { const w = wagonAt(t); const c = w.p.clone().setY(groundH(w.p.x, w.p.z)); return C(c.clone().add(V(10, 4.5, 6 - u * 0.3)), c.clone().add(V(0, 0.6, -2)), 34); }],
  [78.4, (u, t) => { const s = Math.min(climbS(t) + 7.5, LCL + 3); const p = along(routeClimb, LCL, s); const pw = along(routeClimb, LCL, Math.max(0, climbS(t) - 0.3)); return C(p.setY(groundH(p.x, p.z) + 2.0), pw.setY(groundH(pw.x, pw.z) + 0.55), 36); }],
  [81.4, (u, t) => { const w = wagonAt(t); return trackBehind(w.p.clone().setY(groundH(w.p.x, w.p.z)), w.dir, -4.2, 2.1, 1.2, 0.55, 36); }],
  [TOP, (u) => { const c = V(0.4, 0, -37.4); return C(V(3.4 + u * 0.05, groundH(3.4, -33.2) + 1.5, -33.2), c.setY(groundH(c.x, c.z) + 0.6), 36); }],
  [86.4, (u) => { const c = V(0.2, 0, -38.2); const k = ss(clamp(u / 4.4)); return C(lerpV(V(0.3, groundH(0.3, -40.8) + 1.25, -40.8), V(0.4, groundH(0.4, -41.5) + 2.2, -41.5), k), lerpV(c.clone().setY(groundH(c.x, c.z) + 0.8), V(-4, 2.0, 6), k), lerp(36, 46, k)); }],
  [90.9, () => { const c = topK.clone(); return C(c.clone().add(V(1.0, 0, 1.6)).setY(groundH(c.x + 1, c.z + 1.6) + 0.7), c.setY(groundH(c.x, c.z) + 0.45), 32); }],
  [92.6, (u) => { const c = V(0.4, 0, -39.0); return C(V(4.8, groundH(4.8, -37) + 1.4, -37), c.setY(groundH(c.x, c.z) + 0.4), 36); }],
  [LETGO + 0.4, (u, t) => { const w = wagonAt(t); const c = PARK.clone(); return C(c.clone().setY(groundH(c.x, c.z) + 1.9).add(V(-1.0, 0, 2.6)), w.p.clone().setY(groundH(w.p.x, w.p.z) + 0.3), 40); }],
  [95.5, () => C(topB.clone().setY(groundH(topB.x, topB.z) + 0.8).add(V(1.7, 0, -0.5)), topB.clone().setY(groundH(topB.x, topB.z) + 0.7), 31)],
  [97.3, () => C(topL.clone().setY(groundH(topL.x, topL.z) + 0.95).add(V(-0.3, 0, -1.7)), topL.clone().setY(groundH(topL.x, topL.z) + 0.85), 31)],
  [98.4, (u, t) => { const w = wagonAt(t); const s = V(-w.dir.z, 0, w.dir.x); return C(w.p.clone().setY(groundH(w.p.x, w.p.z) + 0.9).addScaledVector(s, 3.0).addScaledVector(w.dir, 1.2), w.p.clone().setY(groundH(w.p.x, w.p.z) + 0.4), 38); }],
  [101.0, (u, t) => { const m = along(routeDown, LDN, LDN * 0.62); const d = alongDir(routeDown, LDN, LDN * 0.62); const sd = V(-d.z, 0, d.x); const r = runnerDown(t, 0.3, 0.9, topL); const w = wagonAt(t).p; const tgt = lerpV(r, w, 0.5); return C(m.clone().addScaledVector(sd, 8.5).setY(groundH(m.x, m.z) + 3.2), tgt.setY(groundH(tgt.x, tgt.z) + 0.4), 42); }],
  [103.2, (u, t) => { const c = SH.clone(); return C(c.clone().addScaledVector(OUT, 1.2).addScaledVector(SIDE, 4.6).setY(groundH(c.x, c.z) + 1.4), lerpV(c, PADW, 0.4).setY(WATER_Y + 0.4), 40); }],
  [107.6, (u, t) => { const c = PADW.clone(); return C(c.clone().addScaledVector(OUT, 3.6).addScaledVector(SIDE, 1.6).setY(WATER_Y + 1.3), c.clone().setY(WATER_Y + 0.55), 32); }],
  [111.0, (u) => C(SH.clone().addScaledVector(OUT, -2.6).addScaledVector(SIDE, 0.3).setY(WATER_Y + 0.95), SH.clone().addScaledVector(OUT, 0.9).setY(groundH(SH.x, SH.z) + 0.6), 34)],
  [115.5, (u) => { const c = PADW.clone(); const a = u * 0.08; return C(c.clone().addScaledVector(OUT, 2.4 * Math.cos(a)).addScaledVector(SIDE, 2.4 * Math.sin(a) + 0.6).setY(WATER_Y + 0.9), c.clone().setY(WATER_Y + 0.7), 30); }],
  [117.4, () => C(KS.clone().addScaledVector(OUT, -1.6).addScaledVector(SIDE, -0.5).setY(WATER_Y + 0.9), KS.clone().setY(groundH(KS.x, KS.z) + 0.45), 31)],
  [119.8, () => C(SH.clone().addScaledVector(OUT, -2.4).addScaledVector(SIDE, 1.4).setY(WATER_Y + 1.0), SH.clone().addScaledVector(OUT, 0.4).setY(groundH(SH.x, SH.z) + 0.5), 36)],
  [123.1, () => C(BS.clone().addScaledVector(OUT, -1.6).addScaledVector(SIDE, 0.25).setY(groundH(BS.x, BS.z) + 0.7), BS.clone().setY(groundH(BS.x, BS.z) + 0.72), 30)],
  [125.0, () => C(LS.clone().addScaledVector(OUT, -1.8).addScaledVector(SIDE, -0.3).setY(groundH(LS.x, LS.z) + 0.85), LS.clone().setY(groundH(LS.x, LS.z) + 0.88), 30)],
  [129.3, (u) => C(SH.clone().addScaledVector(OUT, 3.2).addScaledVector(SIDE, 2.4).setY(groundH(SH.x, SH.z) + 2.6), lerpV(SH, PADW, 0.5).setY(WATER_Y + 0.3), 38)],
  [130.9, (u, t) => { const l = lili.position.clone(); return C(lerpV(SH, PADW, 0.45).addScaledVector(SIDE, 4.2).setY(WATER_Y + 1.1), lerpV(l, lerpV(SH, PADW, 0.5).setY(WATER_Y + 0.4), 0.5), 36); }],
  [135.3, (u, t) => { const l = lili.position.clone(), ry = lili.rotation.y + 0.75, fw = V(Math.sin(ry), 0, Math.cos(ry)); return C(l.clone().addScaledVector(fw, 2.3).setY(WATER_Y + 0.95), l.clone().addScaledVector(fw, -0.3).setY(WATER_Y + 0.55), 34); }],
  [140.3, () => C(PADW.clone().addScaledVector(OUT, 3.2).addScaledVector(SIDE, 0.9).setY(WATER_Y + 0.85), PADW.clone().addScaledVector(OUT, 1.2).setY(WATER_Y + 0.75), 30)],
  [143.2, (u, t) => { const k = klik.position.clone(); return C(k.clone().addScaledVector(OUT, -1.5).addScaledVector(SIDE, -0.7).setY(Math.max(WATER_Y + 0.6, k.y + 0.55)), k.clone().add(V(0, 0.4, 0)), 32); }],
  [146.8, (u, t) => { const k = klik.position.clone(); return C(k.clone().addScaledVector(OUT, -0.6).addScaledVector(SIDE, -2.8).setY(k.y + 0.9), k.clone().addScaledVector(OUT, 0.3).add(V(0, 0.45, 0)), 34); }],
  [149.4, (u, t) => C(SH.clone().addScaledVector(OUT, 2.8).addScaledVector(SIDE, -3.6).setY(groundH(SH.x, SH.z) + 2.4), lerpV(SH, padAt(t), 0.55).setY(WATER_Y + 0.4), 38)],
  [153.0, (u) => { const c = atShore(0.9, 0.7); return C(c.clone().addScaledVector(OUT, 2.3).addScaledVector(SIDE, 0.9).setY(groundH(c.x, c.z) + 1.0), c.clone().addScaledVector(OUT, -0.7).setY(WATER_Y + 0.6), 36); }],
  [154.8, (u) => { const c = atShore(0.9, 0.7); return C(c.clone().addScaledVector(OUT, 2.0).addScaledVector(SIDE, 0.3).setY(groundH(c.x, c.z) + 1.2), c.clone().setY(groundH(c.x, c.z) + 0.72), 31); }],
  [157.5, (u) => { const c = atShore(1.2, -0.2); return C(c.clone().addScaledVector(OUT, 3.1).addScaledVector(SIDE, -1.3).setY(groundH(c.x, c.z) + 1.35), c.clone().setY(groundH(c.x, c.z) + 0.55), 40); }],
  [PICNIC, (u) => C(CAMPIC.clone().setY(groundH(CAMPIC.x, CAMPIC.z) + 1.5 - u * 0.02), BL.clone().addScaledVector(OUT, -0.4).setY(groundH(BL.x, BL.z) + 0.55), 36)],
  [161.9, () => C(picL.clone().addScaledVector(OUT, 1.7).addScaledVector(SIDE, -0.3).setY(groundH(picL.x, picL.z) + 0.95), picL.clone().setY(groundH(picL.x, picL.z) + 0.9), 30)],
  [166.9, () => C(picB.clone().addScaledVector(OUT, 1.5).addScaledVector(SIDE, 0.2).setY(groundH(picB.x, picB.z) + 0.55), picB.clone().setY(groundH(picB.x, picB.z) + 0.78), 30)],
  [170.3, () => C(picK.clone().addScaledVector(OUT, 1.3).addScaledVector(SIDE, 0.25).setY(groundH(picK.x, picK.z) + 0.6), picK.clone().setY(groundH(picK.x, picK.z) + 0.45), 30)],
  [174.8, (u) => C(CAMPIC.clone().addScaledVector(OUT, -1.0).setY(groundH(CAMPIC.x, CAMPIC.z) + 1.2), BL.clone().addScaledVector(OUT, -0.6).setY(groundH(BL.x, BL.z) + 0.6), 34)],
  [177.4, (u) => { const k = eio(clamp(u / 3.6)); const c = BL.clone().addScaledVector(OUT, -0.6).setY(groundH(BL.x, BL.z) + 0.6); return C(lerpV(CAMPIC.clone().addScaledVector(OUT, -1.0).setY(groundH(CAMPIC.x, CAMPIC.z) + 1.2), c.clone().addScaledVector(OUT, 22).add(V(0, 26, 0)).addScaledVector(SIDE, 12), k), lerpV(c, V(0, 0, -36), k * 0.8), lerp(34, 44, k)); }],
];
function shot(t) { let i = 0; while (i < SHOTS.length - 1 && SHOTS[i + 1][0] <= t) i++; const s = SHOTS[i]; const c = s[1](t - s[0], t); if (params.get("cam")) { const q = params.get("cam").split(",").map(Number); return C(V(q[0], q[1], q[2]), V(q[3], q[4], q[5]), q[6] || 34); }
  // keep the lens above the ground / water + a little life
  const gy = Math.max(groundH(c.pos.x, c.pos.z), WATER_Y) + 0.25; if (c.pos.y < gy) c.pos.y = gy; c.pos.x += 0.012 * Math.sin(t * 0.7); c.pos.y += 0.01 * Math.sin(t * 0.9 + 1); return c; }

/* ---------- 2D overlay ---------- */
const FONT = "'Fredoka','Arial Rounded MT Bold',Arial"; const SUBS_ON = params.get("subs") === "1";
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function text(g, s, x, y, size, col, o = {}) { g.save(); g.font = `${o.w || 900} ${size}px ${FONT}`; g.textAlign = o.align || "center"; g.textBaseline = "middle"; g.lineJoin = "round"; if (o.rot) { g.translate(x, y); g.rotate(o.rot); x = 0; y = 0; } if (o.sc) { g.translate(x, y); g.scale(o.sc, o.sc); x = 0; y = 0; }
  if (o.stroke !== false) { g.lineWidth = size * 0.2; g.strokeStyle = o.stroke || "#2a1a3a"; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); g.restore(); }
const toScreen = (v) => { const p = v.clone().project(camera); return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H, ok: p.z < 1 }; };
const SUBS = []; for (const who of Object.keys(VO)) VO[who].forEach((L) => SUBS.push({ who, t0: L.t0, d: L.env.length / 30 }));
const SPEAK_COL = { bob: "#ffb04a", lili: "#7ee05a", klik: "#ff6a4a" };
const OOPS = [12.2, 52.0, 94.2], IDEAS = [IDEA, 126.4];
function logo(g, x, y, s, a = 1) { g.save(); g.globalAlpha = a; text(g, "HappyHop", x, y - 62 * s, 150 * s, "#ffc83a", { rot: -0.04, stroke: "#2a1a3a" }); text(g, "FRIENDS", x, y + 62 * s, 118 * s, "#7ee05a", { rot: -0.04, stroke: "#2a1a3a" });
  [[-330, -95, "#ff6a4a"], [320, -110, "#4ab0ff"], [300, 70, "#ffc83a"]].forEach(([dx, dy, c], i) => { g.save(); g.translate(x + dx * s, y + dy * s); g.rotate(i + performance.now() * 0); g.fillStyle = c; g.beginPath(); for (let k = 0; k < 10; k++) { const r = (k % 2 ? 14 : 32) * s, a2 = (k / 10) * PI * 2; g.lineTo(Math.cos(a2) * r, Math.sin(a2) * r); } g.fill(); g.restore(); }); g.restore(); }
function overlay(t) { const g = g2, s = W / 1920;
  // opening title over the island
  if (t < 4.3) { g.save(); g.globalAlpha = seg(t, 1.3, 1.7) * (1 - seg(t, 3.7, 4.2));
    text(g, "Welcome to HappyHop Island!", W / 2, H * 0.62, 64 * s, "#ffffff", { sc: back(seg(t, 1.3, 1.7)) }); g.restore();
    g.save(); g.globalAlpha = seg(t, 2.0, 2.4) * (1 - seg(t, 3.7, 4.2)); text(g, "Episode 1:  The Picnic Wagon", W / 2, H * 0.73, 54 * s, "#ffc83a"); g.restore(); }
  // name tags at the introductions
  [["Bob", "bob", 4.0, 6.6, "#ffb04a"], ["Lili", "lili", 7.0, 9.3, "#7ee05a"], ["Klik", "klik", 9.6, 11.6, "#ff6a4a"]].forEach(([nm, who, a0, a1, col]) => { if (t > a0 && t < a1) { const c = who2c[who]; const sp = toScreen(c.position.clone().add(V(0, c.userData.height + 0.32, 0))); const a = seg(t, a0, a0 + 0.2) * (1 - seg(t, a1 - 0.3, a1));
      g.save(); g.globalAlpha = a; const sc = back(seg(t, a0, a0 + 0.4)); g.translate(clamp(sp.x + 330 * s, 200 * s, W - 200 * s), clamp(sp.y + 60 * s, 170 * s, H * 0.42)); g.scale(sc, sc); rr(g, -130 * s, -42 * s, 260 * s, 84 * s, 42 * s); g.fillStyle = col; g.fill(); text(g, nm, 0, 2 * s, 58 * s, "#ffffff", { stroke: "#2a1a3a" }); g.restore(); } });
  // "OOPSIE!" comic pop next to Klik, light bulb over Lili
  OOPS.forEach((t0) => { if (t > t0 - 0.05 && t < t0 + 1.2) { const sp = toScreen(klik.position.clone().add(V(0.35, 0.95, 0))); const a = 1 - seg(t, t0 + 0.9, t0 + 1.2); g.save(); g.globalAlpha = a; text(g, "OOPSIE!", clamp(sp.x, 260 * s, W - 260 * s), clamp(sp.y, 150 * s, H - 300 * s), 104 * s, "#ffc83a", { sc: back(seg(t, t0 - 0.05, t0 + 0.3)), rot: -0.12 }); g.restore(); } });
  IDEAS.forEach((t0) => { if (t > t0 - 0.1 && t < t0 + 2.2) { const sp = toScreen(lili.position.clone().add(V(0, 1.35, 0))); const a = 1 - seg(t, t0 + 1.8, t0 + 2.2), sc = back(seg(t, t0 - 0.1, t0 + 0.35)) * s; g.save(); g.globalAlpha = a; g.translate(sp.x, Math.max(140 * s, sp.y)); g.scale(sc, sc);
    for (let i = 0; i < 10; i++) { const an = (i / 10) * PI * 2 + t; g.strokeStyle = "#ffe86a"; g.lineWidth = 8; g.beginPath(); g.moveTo(Math.cos(an) * 80, Math.sin(an) * 80); g.lineTo(Math.cos(an) * 110, Math.sin(an) * 110); g.stroke(); }
    g.fillStyle = "#ffe86a"; g.strokeStyle = "#2a1a3a"; g.lineWidth = 8; g.beginPath(); g.arc(0, -10, 58, 0, PI * 2); g.fill(); g.stroke(); g.fillStyle = "#b8b8c8"; rr(g, -28, 46, 56, 34, 8); g.fill(); g.stroke(); g.restore(); } });
  // place labels
  if (t > 24.2 && t < 27.0) { const sp = toScreen(V(-2.0, groundH(-2.0, -39.6) + 3.0, -39.6)); const a = seg(t, 24.2, 24.5) * (1 - seg(t, 26.6, 27.0)); g.save(); g.globalAlpha = a; text(g, "SUNNY HILL", sp.x, sp.y - 40 * s, 76 * s, "#ffc83a", { sc: back(seg(t, 24.2, 24.6)) }); g.beginPath(); g.fillStyle = "#ffc83a"; g.moveTo(sp.x - 18 * s, sp.y); g.lineTo(sp.x + 18 * s, sp.y); g.lineTo(sp.x, sp.y + 26 * s); g.fill(); g.restore(); }
  if (t > TADA && t < TADA + 2.2) { const a = 1 - seg(t, TADA + 1.8, TADA + 2.2); g.save(); g.globalAlpha = a; text(g, "TA-DA!", W / 2, H * 0.2, 170 * s, "#ffc83a", { sc: back(seg(t, TADA, TADA + 0.4)), rot: -0.04 }); g.restore(); }
  if (t > SPLASH + 0.1 && t < SPLASH + 1.4) { const a = 1 - seg(t, SPLASH + 1.0, SPLASH + 1.4); g.save(); g.globalAlpha = a; text(g, "SPLASH!", W * 0.62, H * 0.28, 150 * s, "#4ab0ff", { sc: back(seg(t, SPLASH + 0.1, SPLASH + 0.4)), rot: 0.08, stroke: "#ffffff" }); g.restore(); }
  [[147.0, "1"], [147.45, "2"], [147.95, "3"]].forEach(([t0, n]) => { if (t > t0 && t < t0 + 0.55) { g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.4, t0 + 0.55); text(g, n, W * 0.78, H * 0.32, 220 * s, "#ffc83a", { sc: back(seg(t, t0, t0 + 0.25)), stroke: "#ffffff" }); g.restore(); } });
  if (t > HOORAY && t < HOORAY + 2.0) { g.save(); g.globalAlpha = 1 - seg(t, HOORAY + 1.6, HOORAY + 2.0); text(g, "TEAMWORK!", W / 2, H * 0.2, 150 * s, "#7ee05a", { sc: back(seg(t, HOORAY, HOORAY + 0.4)), rot: -0.04 }); g.restore(); }
  // end card
  if (t > ENDC) {
    g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "See you next time!", W / 2, H * 0.64, 76 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "More friends are coming to HappyHop Island...", W / 2, H * 0.75, 48 * s, "#ffc83a"); g.restore(); }
  // subtitles (optional: ?subs=1): big rounded letters with a dark outline, no box, at most two lines
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp1.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

/* ---------- render ---------- */
function renderAt(t) {
  const sh = shot(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  animBob(t); animLili(t); animKlik(t); setWagon(t); setProps(t); WV.update(t); setParticles(t);
  RL.P.head.visible = !inW(t, 42.2, 43.85);
  { const s2 = shot(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); }
  const far = sh.pos.distanceTo(sh.look) > 25; WV.focus(far ? sh.look.clone().lerp(sh.pos, 0.0) : sh.look); WV.sun.shadow.camera.left = WV.sun.shadow.camera.bottom = far ? -40 : -9; WV.sun.shadow.camera.right = WV.sun.shadow.camera.top = far ? 40 : 9; WV.sun.shadow.camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  if (LOGO && (t < 4.3 || t > ENDC)) { const lt = t < 4.3 ? t : t - ENDC; const a = t < 4.3 ? 1 - ss(seg(t, 3.55, 4.15)) : 1; LOGO.update(lt, a, t > ENDC ? seg(t, ENDC, ENDC + 0.5) : 0); LOGO.camera.aspect = W / H; LOGO.camera.updateProjectionMatrix();
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(LOGO.scene, LOGO.camera); renderer.autoClear = true; }
  g2.filter = "saturate(1.12) contrast(1.05)"; g2.drawImage(renderer.domElement, 0, 0); g2.filter = "none";
  const vg = g2.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, H * 1.05); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(20,10,40,0.25)"); g2.fillStyle = vg; g2.fillRect(0, 0, W, H);
  overlay(t);
}
window.renderAt = renderAt; window.DUR = DUR;
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
