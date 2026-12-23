/* HAPPYHOP FRIENDS — Episode 6 "Lanterns at Night" (landscape 1920x1080, 30 fps, ~3 min)
   Pip is scared of the dark walk home; the friends build a path of paper lanterns to his log house. Upgrade: night.js (night lighting). */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeLili, makeKlik, makeBob, makePip, blinkAt, saccade } from "./chars.js";
import { makeValley, makeProps, groundH, groundRaw, WATER_Y } from "./valley.js";
import { makeHouseKit, cottage } from "./house.js";
import { makeNight } from "./night.js";
import { VO } from "./p6_vo.mjs";
import { makeLogo3D } from "./logo3d.js";
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = (k) => k * k * (3 - 2 * k), eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const back = (k) => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerpV = (a, b, k) => a.clone().lerp(b, k), bell = (t, a, b) => Math.sin(seg(t, a, b) * PI), inW = (t, a, b) => t >= a && t < b;
const params = new URLSearchParams(location.search), SCALE = parseFloat(params.get("scale") || "1");
const W = Math.round(1920 * SCALE), H = Math.round(1080 * SCALE), DUR = 163;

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

/* ---------- voices ---------- */
const voAt = (who, t) => { for (const L of VO[who] || []) { const d = t - L.t0; if (d >= 0 && d < L.env.length / 30) { const i = Math.floor(d * 30), g = (a) => (a || [])[i] || 0; return { env: g(L.env), wid: g(L.wid), oo: g(L.oo), mbp: g(L.mbp), vw: g(L.vw) }; } } return null; };
const talkF = (who, t) => { const v = voAt(who, t); return v ? { mouthOpen: v.env * 0.95 * (1 - 0.8 * v.mbp), mouthWid: 0.5 * v.wid + 0.5 * v.vw, oo: 0.8 * v.oo * clamp(v.env * 4) } : { mouthOpen: 0, mouthWid: 0 }; };
const speaking = (t) => { for (const who of Object.keys(VO)) if (voAt(who, t)) return who; return null; };
/* ---------- EP6: Pip is scared of the dark; the friends build a lantern path to his log home ---------- */
WV.bridge.visible = false;
const X0 = V(-13, 0, -5), AC = V(-0.938, 0, 0.347).normalize(), TG = V(0.347, 0, 0.938).normalize();
const Lc = (a, s) => X0.clone().addScaledVector(AC, a).addScaledVector(TG, s);
const _rc = new THREE.Raycaster(), _wc = new Map();
const wY = (x, z) => { const k = Math.round(x * 20) + "," + Math.round(z * 20); let v = _wc.get(k); if (v === undefined) { WV.stream.updateMatrixWorld(true); _rc.set(V(x, 20, z), V(0, -1, 0)); const h = _rc.intersectObject(WV.stream, false); v = h.length ? h[0].point.y : groundRaw(x, z) - 0.36; _wc.set(k, v); } return v; };
const ROTA = Math.atan2(-AC.z, AC.x);
const HC = Lc(9.0, 1.2), HXv = TG.clone().negate(), HZv = AC.clone().negate(), HROT = Math.atan2(HZv.x, HZv.z);
const Hp = (x, z) => HC.clone().addScaledVector(HXv, x).addScaledVector(HZv, z);
const hg = (x, z) => { const p = Hp(x, z); return groundH(p.x, p.z); };
const Hy = (x, z, dy = 0) => Hp(x, z).setY(hg(x, z) + dy);
const toH = (p) => { const d = p.clone().sub(HC); return { x: d.x * HXv.x + d.z * HXv.z, z: d.x * HZv.x + d.z * HZv.z }; };
/* timeline anchors */
const LOGO0 = 5.6, OWL1 = 20.4, CURL0 = 20.7, UNCURL = 28.0, KQ = 32.2, WORK0 = 44.4, POST0 = 47.4, POSTD = 0.85, FOLD0 = 52.2, FOLDD = 0.62, LIGHTIN = 57.0, KPICK = 60.6, HANG0 = 61.9, HANGD = 0.95,
  SNIP = 65.75, BONK = 66.15, BHANG = 69.8, NIGHT0 = 69.0, NIGHT1 = 76.5, PRESS = 78.0, LIT = [0, 1, 2, 3, 4].map((i) => 78.6 + i * 0.75), PLIT = 141.0, WALK0 = 88.0, OWL2 = 97.6, LOOKUP = 107.0, ARRIVE = 118.6, PHANG = 140.6, PIN = 143.6, BACK0 = 146.2, WIND0 = 147.6, ENDC = 156.0;
/* places (house frame) */
const WB = Hp(1.82, 0.0), BARREL_P = Hp(1.86, 1.5), BEDC = Hp(-1.6, 2.15), PLOT = Hp(-1.2, 4.0), BUSHC = Hp(1.0, 5.6), P_HIDE = Hp(1.1, 5.55), P_PEEK = Hp(0.43, 5.67);
const ROWZ = [3.6, 4.0, 4.4], ROWX0 = -2.0, ROWX1 = -0.4, MIDS = Hp(-1.2, 4.0);

/* ---------- set: the workshop from EP3 + EP4's gutter, rain barrel and flower bed ---------- */
const pip = makePip(); scene.add(pip); pip.traverse((o) => { if (o.isMesh) o.castShadow = true; }); const RP = pip.userData.rig;
const K = makeHouseKit(THREE, RoundedBoxGeometry);
const KEEP = [bob, lili, klik, flyHat, pip];
K.clearArea(scene, Hp(0, 0.3), 3.3, KEEP); K.clearArea(scene, Hp(0, 3.0), 2.4, KEEP); K.clearArea(scene, WB, 1.0, KEEP); K.clearArea(scene, Hp(1.3, 3.3), 1.6, KEEP); K.clearArea(scene, BEDC, 0.9, KEEP);
K.clearArea(scene, PLOT, 1.6, KEEP); K.clearArea(scene, Hp(-1.5, 5.6), 1.8, KEEP); K.clearArea(scene, BUSHC, 1.1, KEEP); K.clearArea(scene, Hp(-0.6, 7.4), 1.6, KEEP); for (let x = 0.5; x > -6.6; x -= 0.6) K.clearArea(scene, Hp(x, 2.75), 0.75, KEEP); K.clearArea(scene, Hp(-5.05, 1.05), 1.4, KEEP); K.clearArea(scene, Hp(-2.45, 1.45), 0.6, KEEP); K.clearArea(scene, Hp(-3.6, 0.6), 1.3, KEEP); K.clearArea(scene, Hp(-4.9, 4.3), 0.8, KEEP); K.clearArea(scene, Hp(-2.2, 4.3), 0.5, KEEP); K.clearArea(scene, Hp(-2.3, 0.4), 0.8, KEEP); K.clearArea(scene, Hp(1.0, 5.6), 1.2, KEEP); K.clearArea(scene, Hp(-0.4, 7.6), 1.0, KEEP); K.clearArea(scene, Hp(-3.5, 4.8), 1.2, KEEP); K.clearArea(scene, Hp(1.5, 1.3), 1.0, KEEP);
const HY = Math.max(...[[-1.5, -1.3], [1.5, -1.3], [-1.5, 1.3], [1.5, 1.3], [0, 0]].map(([x, z]) => hg(x, z))) + 0.08, HMIN = Math.min(...[[-1.5, -1.3], [1.5, -1.3], [-1.5, 1.3], [1.5, 1.3]].map(([x, z]) => hg(x, z)));
const HOUSE = cottage(THREE, K, { crab: true, doorColor: "#ffffff" }); const HG = HOUSE.group, HPt = HOUSE.parts, DIM = HOUSE.dims; HG.position.set(HC.x, HY, HC.z); HG.rotation.y = HROT; scene.add(HG);
const PLI = K.plinth(3.0, 2.6, HY - HMIN + 0.4); PLI.position.y = -0.06; HG.add(PLI);
const RISE = (HY - hg(0, 1.6)) / 3, RUN = 0.3; const STEPS = K.steps(1.1, 2, RISE, RUN); STEPS.position.set(0, -0.06 - RISE, 1.3); HG.add(STEPS);
{ const c = document.createElement("canvas"); c.width = 128; c.height = 192; const g = c.getContext("2d"); g.fillStyle = "#ffcf2a"; g.fillRect(0, 0, 64, 192); g.fillStyle = "#ee3b2c"; g.fillRect(64, 0, 64, 192);
  for (let i = 0; i < 9; i++) { g.fillStyle = "rgba(120,70,30,0.12)"; g.fillRect(i * 14 + 4, 0, 2, 192); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / 0.72, 1 / 1.1); t.offset.set(0.5, 0);
  HPt.door.userData.mesh.material = mat("#ffffff", 0.55, 0, { map: t, clearcoat: 0.5 }); HPt.door.traverse((o) => { if (o.isMesh && o !== HPt.door.userData.mesh && o.geometry.type === "RoundedBoxGeometry") o.material = K.M.trim(); }); }
const SIGN = K.sign((g, w, h) => { g.fillStyle = "#3a6ad0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#ffe86a"; g.beginPath(); g.arc(w / 2, h * 0.42, h * 0.24, 0, 7); g.fill(); g.fillStyle = "#c8ccd8"; g.fillRect(w / 2 - h * 0.12, h * 0.62, h * 0.24, h * 0.16);
  g.strokeStyle = "#ffe86a"; g.lineWidth = 7; for (let i = 0; i < 7; i++) { const a = -PI + (i / 6) * PI; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * h * 0.32, h * 0.42 + Math.sin(a) * h * 0.32); g.lineTo(w / 2 + Math.cos(a) * h * 0.42, h * 0.42 + Math.sin(a) * h * 0.42); g.stroke(); } }, 0.56, 0.3);
SIGN.position.set(0, 1.3, DIM.d / 2 + 0.05); HG.add(SIGN);
const RANG = Math.atan2(DIM.pk, DIM.w / 2), RW = Math.hypot(DIM.w / 2, DIM.pk) + 0.28; const EX = RW * Math.cos(RANG) + 0.02, EY = DIM.h + DIM.pk + 0.05 - RW * Math.sin(RANG) - 0.03, EZ = (DIM.d + 0.42) / 2;
const HL = (x, y, z) => HG.localToWorld(V(x, y, z)); HG.updateMatrixWorld(true);
const HQ = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), HROT);
/* EP4 leftovers: stump workbench + gadget, gutter on hooks, downspout, the rain barrel (full), the flower bed in bloom */
const woodM = mat("#b98a52", 0.75), woodDk = mat("#8a5a30", 0.8), metalM = mat("#9aa4ae", 0.3, 0.85), hoopM = mat("#6a7480", 0.35, 0.8), waterM = mat("#7fb8e8", 0.04, 0, { clearcoat: 1, transparent: true, opacity: 0.85, envMapIntensity: 1.6 });
const STUMP = new THREE.Group(); { const bark = mat("#7a5232", 0.9), top = mat("#e0b880", 0.8); STUMP.add(mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.45, 18), bark, 0, 0.225, 0)); STUMP.add(mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.02, 24), top, 0, 0.455, 0)); for (let k = 0; k < 4; k++) { const r = mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.3, 8), bark); r.position.set(Math.cos(k * 1.6) * 0.33, 0.06, Math.sin(k * 1.6) * 0.33); r.rotation.set(Math.sin(k * 1.6) * 1.1, 0, -Math.cos(k * 1.6) * 1.1); STUMP.add(r); } }
STUMP.position.copy(WB).setY(groundH(WB.x, WB.z) - 0.02); scene.add(STUMP);
const GADGET = new THREE.Group(); { const box = mat("#4aa0e0", 0.4, 0, { clearcoat: 0.6 }), metal = mat("#b8c0c8", 0.25, 0.85), red = mat("#ee3b2c", 0.4, 0, { clearcoat: 0.6 });
  GADGET.add(mesh(new RoundedBoxGeometry(0.24, 0.17, 0.2, 3, 0.03), box, 0, 0.085, 0)); for (const x of [-0.06, 0.06]) GADGET.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 14), red, x, 0.1, 0.105).rotateX(PI / 2)); GADGET.add(mesh(new THREE.TorusGeometry(0.04, 0.008, 8, 20), metal, 0.13, 0.09, 0).rotateY(PI / 2)); GADGET.add(mesh(new RoundedBoxGeometry(0.25, 0.03, 0.21, 2, 0.01), red, 0, 0.185, 0)); }
GADGET.position.copy(WB).setY(STUMP.position.y + 0.465).addScaledVector(HZv, 0.06); GADGET.rotation.y = HROT - 0.4; scene.add(GADGET);
const GUT_L = 2.75, GUT_R = 0.085, GUT_P = V(EX + 0.02, EY - 0.1, 0.04), GUT_TILT = -0.035;
{ const GUTTER = new THREE.Group(); const o = mesh(new THREE.CylinderGeometry(GUT_R, GUT_R, GUT_L, 20, 1, true, PI / 2, PI), mat("#c49460", 0.7, 0, { side: THREE.DoubleSide })); o.rotation.x = PI / 2; GUTTER.add(o);
  for (const s of [-1, 1]) { const cp = mesh(new THREE.CircleGeometry(GUT_R, 16, PI, PI), woodDk); cp.position.z = s * GUT_L / 2; cp.rotation.y = s > 0 ? 0 : PI; GUTTER.add(cp); }
  GUTTER.position.copy(HL(GUT_P.x, GUT_P.y, GUT_P.z)); GUTTER.quaternion.copy(HQ).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), GUT_TILT)); scene.add(GUTTER);
  for (const z of [-0.95, 0.05, 1.0]) { const h = new THREE.Group(); const pts = [V(-0.1, 0.06, 0), V(-0.02, 0.0, 0), V(0.0, -0.09, 0), V(0.1, -0.1, 0), V(0.13, -0.02, 0)]; h.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.012, 6, false), metalM)); h.position.copy(HL(EX - 0.05, EY - 0.03, z)); h.quaternion.copy(HQ); scene.add(h); }
  const top = HL(GUT_P.x, EY - 0.17, EZ - 0.12), btm = BARREL_P.clone().setY(groundH(BARREL_P.x, BARREL_P.z) + 0.8); const dir = btm.clone().sub(top); const p = mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 14), metalM); p.position.copy(top).lerp(btm, 0.5); p.scale.set(1, dir.length(), 1); p.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize().negate()); scene.add(p);
  const el = mesh(new THREE.TorusGeometry(0.07, 0.045, 8, 12, PI / 2), metalM); el.position.copy(HL(GUT_P.x, EY - 0.1, EZ - 0.06)); el.quaternion.copy(HQ); el.rotateY(PI / 2); scene.add(el); }
const BARREL = new THREE.Group(); { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#b07a42"; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(90,50,20,${0.35 + 0.2 * hash(i)})`; g.fillRect(i * 16, 0, 2, 128); g.fillStyle = `rgba(255,220,170,${0.08 + 0.1 * hash(i * 3)})`; g.fillRect(i * 16 + 4, 0, 6, 128); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector2(0.27 + 0.05 * Math.sin(u * PI), u * 0.72)); }
  BARREL.add(mesh(new THREE.LatheGeometry(pts, 32), mat("#ffffff", 0.7, 0, { map: t, side: THREE.DoubleSide }))); for (const y of [0.1, 0.62]) BARREL.add(mesh(new THREE.TorusGeometry(0.27 + 0.05 * Math.sin((y / 0.72) * PI) + 0.008, 0.014, 6, 36), hoopM, 0, y, 0).rotateX(PI / 2));
  const w = mesh(new THREE.CircleGeometry(0.3, 28), waterM, 0, 0.55, 0); w.rotation.x = -PI / 2; BARREL.add(w);
  const tap = new THREE.Group(); tap.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 10), metalM).rotateX(PI / 2)); tap.add(mesh(new THREE.BoxGeometry(0.06, 0.015, 0.02), mat("#ee3b2c", 0.4), 0, 0.03, 0.02)); tap.position.set(0, 0.12, 0.3); BARREL.add(tap); }
BARREL.position.copy(BARREL_P).setY(groundH(BARREL_P.x, BARREL_P.z)); BARREL.quaternion.copy(HQ); scene.add(BARREL);
const smileT = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#ffcf3a"; g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill(); g.fillStyle = "#3a2410"; g.beginPath(); g.arc(46, 54, 8, 0, 7); g.arc(82, 54, 8, 0, 7); g.fill(); g.strokeStyle = "#3a2410"; g.lineWidth = 8; g.beginPath(); g.arc(64, 68, 26, 0.2, PI - 0.2); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
{ const BED = mesh(new RoundedBoxGeometry(1.05, 0.08, 0.5, 2, 0.03), mat("#6a4428", 0.95)); BED.position.copy(BEDC).setY(groundH(BEDC.x, BEDC.z) + 0.02); BED.rotation.y = HROT; scene.add(BED);
  const petC = ["#ff6a8a", "#ffffff", "#ff9a3a", "#b07aff", "#ff5a5a", "#6ac8ff"]; for (let i = 0; i < 6; i++) { const f = new THREE.Group(); const h = 0.38 + 0.08 * hash(i); f.add(mesh(new THREE.CylinderGeometry(0.012, 0.016, h, 8), mat("#3fae3a", 0.6), 0, h / 2, 0)); const head = new THREE.Group(); head.position.y = h;
    for (let k = 0; k < 6; k++) { const p = mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(petC[i], 0.5, 0, { clearcoat: 0.4 })); p.scale.set(1, 0.35, 0.6); const a = (k / 6) * PI * 2; p.position.set(Math.cos(a) * 0.065, 0, Math.sin(a) * 0.065); p.rotation.y = -a; head.add(p); }
    const ctr = mesh(new THREE.CircleGeometry(0.045, 20), mat("#ffffff", 0.6, 0, { map: smileT }), 0, 0.012, 0); ctr.rotation.x = -PI / 2; head.add(ctr); head.rotation.x = -0.15; f.add(head);
    const p = BEDC.clone().addScaledVector(HXv, -0.38 + 0.152 * i).addScaledVector(HZv, (i % 2 ? 0.08 : -0.08)); f.position.copy(p).setY(groundH(BEDC.x, BEDC.z) + 0.06); f.rotation.y = HROT + 0.3 * Math.sin(i * 3); scene.add(f); } }
/* ---------- NEW: the vegetable garden (3 rows), the berry bush, tools, seeds, the sunflower ---------- */
const soilT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#6a4428"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { g.fillStyle = hash(i) > 0.5 ? "rgba(40,22,10,0.35)" : "rgba(160,110,70,0.3)"; g.beginPath(); g.arc(hash(i * 1.7) * 256, hash(i * 3.1) * 256, 1 + 3 * hash(i * 5.3), 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const soilM = mat("#ffffff", 0.95, 0, { map: soilT }), soilDk = mat("#8a6a50", 0.95, 0, { map: soilT });
const PATCH = mesh(new THREE.CircleGeometry(1, 40), soilM); PATCH.rotation.x = -PI / 2; PATCH.scale.set(1.15, 0.82, 1); PATCH.position.copy(PLOT).setY(groundH(PLOT.x, PLOT.z) + 0.012); PATCH.rotation.z = HROT; scene.add(PATCH); PATCH.receiveShadow = true; PATCH.castShadow = false;
const ROWS = ROWZ.map((z) => { const L = ROWX1 - ROWX0; const m = mesh(new RoundedBoxGeometry(0.08, L + 0.2, 0.26, 3, 0.035), mat("#a07858", 0.95, 0, { map: soilT })); m.rotation.z = PI / 2; m.scale.set(1, 1, 1); const g = new THREE.Group(); g.add(m); const c = Hp((ROWX0 + ROWX1) / 2, z); g.position.copy(c).setY(groundH(c.x, c.z) - 0.06); g.rotation.y = HROT; g.userData.m = m; scene.add(g); return g; });
/* sprouts (one per spot, grow after the time skip): row 0 carrots, row 1 lettuce (+ Pip's sunflower in the middle), row 2 peas */
const SPOTX = [-1.85, -1.55, -1.25, -0.95, -0.65];
const leafM = mat("#4fbf4a", 0.55, 0, { clearcoat: 0.3, side: THREE.DoubleSide }), leafM2 = mat("#3ea83a", 0.6, 0, { side: THREE.DoubleSide }), carrotM = mat("#ff8a2a", 0.5, 0, { clearcoat: 0.3 }), lettM = mat("#9ee060", 0.5, 0, { clearcoat: 0.4, side: THREE.DoubleSide });
const SPROUTS = []; ROWZ.forEach((z, r) => SPOTX.forEach((x, i) => { if (r === 1 && i === 2) return; const g = new THREE.Group(); const p = Hp(x, z); g.position.copy(p).setY(groundH(p.x, p.z) + 0.03); g.rotation.y = hash(r * 7 + i) * 6;
  const small = new THREE.Group(); for (const s of [-1, 1]) { const l = mesh(new THREE.SphereGeometry(0.025, 8, 6), leafM); l.scale.set(1.4, 0.3, 0.7); l.position.set(s * 0.022, 0.035, 0); l.rotation.z = s * 0.5; small.add(l); } small.add(mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.035, 5), leafM2, 0, 0.017, 0)); g.add(small);
  const big = new THREE.Group(); if (r === 0) { big.add(mesh(new THREE.ConeGeometry(0.035, 0.08, 10), carrotM, 0, 0.0, 0).rotateX(PI)); for (let k = 0; k < 5; k++) { const f = mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.2, 5), leafM); const a = (k / 5) * PI * 2; f.position.set(Math.cos(a) * 0.02, 0.1, Math.sin(a) * 0.02); f.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); big.add(f); const tip = mesh(new THREE.SphereGeometry(0.03, 8, 6), leafM); tip.scale.set(1, 0.5, 1); tip.position.set(Math.cos(a) * 0.06, 0.2, Math.sin(a) * 0.06); big.add(tip); } }
  else if (r === 1) { for (let k = 0; k < 7; k++) { const l = mesh(new THREE.SphereGeometry(0.06, 12, 8, 0, PI * 2, 0, PI * 0.55), lettM); const a = (k / 7) * PI * 2; l.position.set(Math.cos(a) * 0.03, 0.04, Math.sin(a) * 0.03); l.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); big.add(l); } big.add(mesh(new THREE.SphereGeometry(0.045, 12, 10), lettM, 0, 0.06, 0)); }
  else { for (let k = 0; k < 3; k++) { const v = mesh(new THREE.CylinderGeometry(0.005, 0.006, 0.26, 5), leafM2); v.position.set((k - 1) * 0.03, 0.13, 0); v.rotation.z = (k - 1) * 0.2; big.add(v); for (let j = 0; j < 3; j++) { const l = mesh(new THREE.SphereGeometry(0.025, 8, 6), leafM); l.scale.set(1.3, 0.4, 0.8); l.position.set((k - 1) * 0.04 + 0.02 * Math.sin(j * 2), 0.07 + 0.07 * j, 0.01); big.add(l); } const pod = mesh(new THREE.CapsuleGeometry(0.012, 0.05, 4, 8), mat("#7ad040", 0.5, 0, { clearcoat: 0.5 })); pod.position.set((k - 1) * 0.035, 0.1, 0.02); pod.rotation.z = 0.3; big.add(pod); } }
  g.add(big); g.userData = { small, big, r, i, x, z }; scene.add(g); SPROUTS.push(g); }));
/* the sunflower (Pip's seed): tall stem, two leaves, a big head with a smiley centre that opens */
const SUN = new THREE.Group(); { const st = mesh(new THREE.CylinderGeometry(0.02, 0.028, 1, 10), mat("#4a9a34", 0.6), 0, 0.5, 0); SUN.add(st); for (const s of [-1, 1]) { const l = mesh(new THREE.SphereGeometry(0.11, 12, 8), leafM); l.scale.set(1.2, 0.18, 0.6); l.position.set(s * 0.1, 0.45 + 0.1 * (s > 0 ? 1 : 0), 0); l.rotation.z = -s * 0.35; SUN.add(l); }
  const head = new THREE.Group(); head.position.y = 1.0; const petals = []; for (let k = 0; k < 16; k++) { const p = mesh(new THREE.SphereGeometry(0.075, 10, 8), mat("#ffcf2a", 0.5, 0, { clearcoat: 0.4 })); p.scale.set(0.45, 1.3, 0.16); const a = (k / 16) * PI * 2; const pv = new THREE.Group(); pv.rotation.z = a; p.position.y = 0.17; pv.add(p); head.add(pv); petals.push(pv); }
  head.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 28), mat("#6a3a18", 0.8), 0, 0, -0.01).rotateX(PI / 2)); const face = mesh(new THREE.CircleGeometry(0.13, 28), mat("#ffffff", 0.6, 0, { map: smileT }), 0, 0, 0.018); head.add(face);
  const bud = mesh(new THREE.SphereGeometry(0.11, 14, 10), mat("#5aa83a", 0.6)); bud.scale.set(1, 1, 0.8); head.add(bud); SUN.add(head); SUN.userData = { st, head, petals, bud, face }; }
SUN.position.copy(MIDS).setY(groundH(MIDS.x, MIDS.z) + 0.02); SUN.rotation.y = HROT; scene.add(SUN);
/* berry bush: one big leafy mound + small front lumps (Pip hides behind) + red berries */
const BUSH = new THREE.Group(); { const bT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#3c9a3a"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1400; i++) { const x = hash(i * 1.3) * 256, y = hash(i * 2.9) * 256; g.fillStyle = hash(i) > 0.5 ? "rgba(120,220,90,0.45)" : "rgba(20,70,25,0.45)"; g.beginPath(); g.ellipse(x, y, 6, 3, hash(i * 7) * 3, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; })();
  const bm = mat("#ffffff", 0.75, 0, { map: bT, sheen: 0.5, sheenColor: new THREE.Color("#b8ff90") }), berry = mat("#e8283a", 0.25, 0, { clearcoat: 1 });
  const lump = (x, y, z, r) => { const m = mesh(new THREE.IcosahedronGeometry(r, 3), bm); m.position.set(x, y, z); m.scale.set(1, 0.85, 1); BUSH.add(m); return m; };
  lump(0, 0.48, -0.05, 0.58); lump(-0.35, 0.34, 0.25, 0.4); lump(0.3, 0.3, -0.35, 0.38); BUSH.userData.front = [lump(0.42, 0.2, 0.36, 0.27), lump(0.12, 0.18, 0.52, 0.25)];
  for (let i = 0; i < 26; i++) { const a = hash(i * 3.3) * PI * 2, e = 0.2 + 0.9 * hash(i * 1.9); const d = V(Math.cos(a) * Math.cos(e * 0.9), Math.sin(e * 0.9), Math.sin(a) * Math.cos(e * 0.9)); const b = mesh(new THREE.SphereGeometry(0.03, 10, 8), berry); b.position.set(d.x * 0.6, 0.48 + d.y * 0.5, -0.05 + d.z * 0.6); BUSH.add(b); } }
BUSH.position.copy(BUSHC).setY(groundH(BUSHC.x, BUSHC.z) - 0.02); BUSH.rotation.y = HROT; scene.add(BUSH);
/* tools: Bob's spade, Klik's rake, Lili's seed basket, the sunflower-seed sack, the watering can */
const toolW = mat("#c49460", 0.7), toolM = mat("#9aa4ae", 0.3, 0.85);
const SPADE = new THREE.Group(); SPADE.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8), toolW, 0, 0.25, 0)); SPADE.add(mesh(new RoundedBoxGeometry(0.1, 0.14, 0.012, 2, 0.01), toolM, 0, -0.06, 0)); SPADE.add(mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), toolW, 0, 0.52, 0)); scene.add(SPADE);
const RAKE = new THREE.Group(); RAKE.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.6, 8), toolW, 0, 0.3, 0)); RAKE.add(mesh(new THREE.BoxGeometry(0.2, 0.02, 0.02), toolM, 0, 0, 0)); for (let i = 0; i < 6; i++) RAKE.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 5), toolM, -0.09 + 0.036 * i, -0.025, 0)); scene.add(RAKE);
const BASKET = new THREE.Group(); { const bw = mat("#d8a860", 0.8); BASKET.add(mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.09, 16, 1, true), mat("#d8a860", 0.8, 0, { side: THREE.DoubleSide }), 0, 0.045, 0)); BASKET.add(mesh(new THREE.CircleGeometry(0.08, 16), bw, 0, 0.003, 0).rotateX(-PI / 2)); BASKET.add(mesh(new THREE.TorusGeometry(0.1, 0.008, 6, 16, PI), bw, 0, 0.09, 0)); for (let i = 0; i < 3; i++) { const pk = mesh(new RoundedBoxGeometry(0.06, 0.08, 0.01, 2, 0.004), mat(["#ff8a2a", "#9ee060", "#7ad040"][i], 0.6)); pk.position.set(-0.04 + 0.04 * i, 0.09, 0.01 * i); pk.rotation.z = 0.2 * (i - 1); BASKET.add(pk); } } scene.add(BASKET);
const SACK = new THREE.Group(); { const sm = mat("#b8925a", 0.95); const b = mesh(new THREE.SphereGeometry(0.09, 14, 10), sm); b.scale.set(1, 1.2, 0.8); b.position.y = 0.1; SACK.add(b); SACK.add(mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.06, 10), sm, 0, 0.21, 0)); const lab = mesh(new THREE.CircleGeometry(0.04, 16), mat("#ffcf2a", 0.6), 0, 0.11, 0.074); SACK.add(lab); } scene.add(SACK);
const CAN = new THREE.Group(); { const cm = mat("#3ab0a0", 0.35, 0.2, { clearcoat: 0.8 }); CAN.add(mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.18, 18), cm, 0, 0.09, 0)); const sp = mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.22, 10), cm); sp.position.set(0, 0.11, 0.15); sp.rotation.x = 1.0; CAN.add(sp); CAN.add(mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 16, PI), cm, 0, 0.19, -0.02).rotateY(PI / 2)); CAN.userData.tip = V(0, 0.2, 0.25); } scene.add(CAN);

/* ---------- EP6 NEW: the lantern path to Pip's log home, the owl, the night kit ---------- */
const NK = makeNight(THREE, scene, WV, renderer, { moonDir: V(-0.35, 0.36, -0.86), nightHemi: 0.6, nightSun: 0.26, nightEnv: 0.4, nightExp: 1.15, fill: 1.0 });
NK.windows(K.M.glass);
const WB2 = Hp(1.45, 3.35); STUMP.position.copy(WB2).setY(groundH(WB2.x, WB2.z) - 0.02); GADGET.position.copy(WB2).setY(STUMP.position.y + 0.465).addScaledVector(HZv, -0.1); GADGET.rotation.y = HROT + 0.3;
const PATHZ = (x) => (x > -2.9 ? 2.82 + 0.08 * Math.sin(x * 1.7) : 2.82 + 0.08 * Math.sin(-2.9 * 1.7) - 0.62 * (-2.9 - x));
const STONES = new THREE.Group(); { const sm = mat("#c8bca8", 0.85, 0, { flatShading: true }); for (let i = 0; i < 20; i++) { const x = 0.55 - i * 0.245; const z = PATHZ(x) + 0.09 * Math.sin(i * 2.3); const p = Hp(x, z); const s = mesh(new THREE.CylinderGeometry(0.11 + 0.03 * hash(i), 0.12 + 0.03 * hash(i), 0.04, 7), sm); s.position.copy(p).setY(groundH(p.x, p.z) + 0.005); s.rotation.y = hash(i * 3) * 3; s.scale.set(1, 1, 0.75 + 0.3 * hash(i * 5)); s.receiveShadow = true; STONES.add(s); } } scene.add(STONES);
/* five posts with a hook arm (Bob stomps them in), each holding a paper lantern; a sixth lantern goes on Pip's door */
const POSTX = [0.05, -1.0, -2.2, -3.25, -4.15], POSTZ = 2.4, HOOKY = 1.2; const postZ = (i) => PATHZ(POSTX[i]) - 0.42;
const postM = mat("#8a5a30", 0.8);
const POSTS = POSTX.map((x, i) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.035, 0.045, HOOKY + 0.08, 10), postM, 0, (HOOKY + 0.08) / 2, 0)); g.add(mesh(new THREE.SphereGeometry(0.05, 10, 8), postM, 0, HOOKY + 0.1, 0));
  const arm = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8), postM, 0, HOOKY, 0.14); arm.rotation.x = PI / 2; g.add(arm); g.add(mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 12), mat("#5a5a60", 0.4, 0.8), 0, HOOKY - 0.03, 0.27));
  const p = Hp(x, postZ(i)); g.position.copy(p).setY(groundH(p.x, p.z)); g.rotation.y = HROT; scene.add(g); return g; });
const LCOL = ["#ff6a5a", "#ffc83a", "#5ab0ff", "#ff6a5a", "#ffc83a", "#7ad06a"];
const LANT = LCOL.map((c, i) => { const L = NK.lantern(c, { r: 0.1, dist: 3.4, power: i === 5 ? 0.8 : 1 }); scene.add(L.G); return L; });
const hookPos = (i) => { const g = POSTS[i]; g.updateMatrixWorld(true); return g.localToWorld(V(0, HOOKY - 0.18, 0.27)); };
/* Pip's home: a hollow log with a round door, a glowing round window, moss and mushrooms */
const LOGC = Hp(-5.05, 1.05);
const LOG = new THREE.Group(); { const barkT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#7a5232"; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${hash(i) > 0.5 ? "50,30,15" : "150,110,70"},${0.3 + 0.3 * hash(i * 3)})`; g.fillRect(hash(i * 7) * 256, 0, 2 + 5 * hash(i * 5), 128); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; })();
  const ringT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#e0b880"; g.fillRect(0, 0, 256, 256); for (let r = 10; r < 128; r += 9 + 4 * hash(r)) { g.strokeStyle = "rgba(140,90,40,0.55)"; g.lineWidth = 2; g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } g.strokeStyle = "#7a5232"; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 121, 0, 7); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const R = 0.58, Lg = 1.7; const body = mesh(new THREE.CylinderGeometry(R, R * 1.04, Lg, 28, 1, true), mat("#ffffff", 0.9, 0, { map: barkT, side: THREE.DoubleSide })); body.rotation.z = PI / 2; LOG.add(body);
  for (const s of [-1, 1]) { const e = mesh(new THREE.CircleGeometry(R * (s > 0 ? 1 : 1.04), 28), mat("#ffffff", 0.8, 0, { map: ringT })); e.position.x = s * Lg / 2; e.rotation.y = s * PI / 2; LOG.add(e); }
  const doorM = mat("#c8503a", 0.55, 0, { clearcoat: 0.4 }); const door = new THREE.Group(); const dm = mesh(new THREE.CircleGeometry(0.27, 28), doorM); door.add(dm); for (const y of [-0.12, 0, 0.12]) door.add(mesh(new THREE.BoxGeometry(0.5 - Math.abs(y) * 1.2, 0.008, 0.01), mat("#8a3020", 0.6), 0, y, 0.006)); door.add(mesh(new THREE.SphereGeometry(0.025, 10, 8), mat("#ffd24a", 0.3, 0.8), 0.17, 0, 0.02));
  const dPiv = new THREE.Group(); dPiv.position.set(Lg / 2 + 0.012, -0.22, -0.27); dPiv.rotation.y = PI / 2; door.position.set(0, 0, 0.27); door.position.set(0.27, 0, 0); const dHold = new THREE.Group(); dHold.add(door); door.position.set(0.27, 0.0, 0.0); dPiv.add(dHold); LOG.add(dPiv); LOG.userData.door = dHold;
  /* the door sits on the +x end, low: hinge on its left edge */
  dPiv.position.set(Lg / 2 + 0.012, -0.2, 0.27); dPiv.rotation.y = PI / 2; door.position.set(0.27, 0, 0);
  const frame = mesh(new THREE.TorusGeometry(0.28, 0.025, 8, 28), mat("#5a3a20", 0.7)); frame.position.set(Lg / 2 + 0.01, -0.2, 0); frame.rotation.y = PI / 2; LOG.add(frame);
  const winM = new THREE.MeshStandardMaterial({ color: "#3a4a6a", roughness: 0.2, emissive: new THREE.Color("#ffb860"), emissiveIntensity: 0 }); const win = mesh(new THREE.CircleGeometry(0.12, 24), winM); win.position.set(0.25, 0.12, R + 0.005); LOG.add(win); LOG.userData.winM = winM;
  const wf = mesh(new THREE.TorusGeometry(0.125, 0.018, 8, 24), mat("#5a3a20", 0.7)); wf.position.copy(win.position); LOG.add(wf); for (const a of [0, PI / 2]) { const b = mesh(new THREE.BoxGeometry(0.24, 0.012, 0.012), mat("#5a3a20", 0.7)); b.position.copy(win.position); b.rotation.z = a; LOG.add(b); }
  const moss = mat("#5ab04a", 0.8, 0, { sheen: 0.6, sheenColor: new THREE.Color("#c8ff90") }); for (let i = 0; i < 7; i++) { const m = mesh(new THREE.SphereGeometry(0.16 + 0.06 * hash(i), 12, 8), moss); m.scale.set(1.4, 0.45, 1); m.position.set(-0.7 + 0.23 * i, R - 0.04 + 0.02 * hash(i * 3), (hash(i * 5) - 0.5) * 0.4); LOG.add(m); }
  for (let i = 0; i < 2; i++) { const mu = new THREE.Group(); mu.add(mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.12, 8), mat("#f4ecd8", 0.7), 0, 0.06, 0)); const cap = mesh(new THREE.SphereGeometry(0.075, 14, 8, 0, PI * 2, 0, PI / 2), mat("#e8402a", 0.5, 0, { clearcoat: 0.6 })); cap.position.y = 0.11; cap.scale.y = 0.7; mu.add(cap); for (let k = 0; k < 4; k++) mu.add(mesh(new THREE.SphereGeometry(0.012, 6, 5), mat("#ffffff", 0.6), Math.cos(k * 1.7) * 0.045, 0.14 + 0.005 * k, Math.sin(k * 1.7) * 0.045)); mu.position.set(-0.3 + 0.32 * i, R + 0.02, 0.12 - 0.2 * i); mu.scale.setScalar(1 - 0.3 * i); LOG.add(mu); }
  /* a little hook beside the door for Pip's own lantern */
  const hp = new THREE.Group(); hp.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 8), postM, 0, 0, 0.12).rotateX(PI / 2)); hp.position.set(Lg / 2 - 0.05, 0.42, 0.3); LOG.add(hp); LOG.userData.hook = V(Lg / 2 - 0.05, 0.27, 0.52); }
LOG.position.copy(LOGC).setY(groundH(LOGC.x, LOGC.z) + 0.5); LOG.rotation.y = HROT - 0.9; scene.add(LOG); LOG.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
const logHook = () => { LOG.updateMatrixWorld(true); return LOG.localToWorld(LOG.userData.hook.clone()); };
const LOGDOOR = () => { LOG.updateMatrixWorld(true); return LOG.localToWorld(V(0.95, -0.5, 0)); };
/* the owl on a dead tree by the path */
const OWLP = Hp(-2.45, 1.45);
const OWLT = new THREE.Group(); { const bk = mat("#6a4a30", 0.9); OWLT.add(mesh(new THREE.CylinderGeometry(0.07, 0.11, 1.5, 10), bk, 0, 0.75, 0)); const br = mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.45, 8), bk, 0.16, 1.2, 0); br.rotation.z = -0.9; OWLT.add(br); const br2 = mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.35, 8), bk, -0.12, 1.0, 0.02); br2.rotation.z = 1.0; OWLT.add(br2); }
OWLT.position.copy(OWLP).setY(groundH(OWLP.x, OWLP.z) - 0.02); OWLT.rotation.y = HROT; scene.add(OWLT);
const OWL = new THREE.Group(); const OWLH = new THREE.Group(); { const fe = mat("#9a7250", 0.8, 0, { sheen: 0.5, sheenColor: new THREE.Color("#ffe0b0") }), cr = mat("#f0dcb8", 0.8), dk = mat("#5a3a24", 0.8);
  const b = mesh(new THREE.SphereGeometry(0.13, 18, 14), fe); b.scale.set(1, 1.15, 0.95); b.position.y = 0.13; OWL.add(b); const bel = mesh(new THREE.SphereGeometry(0.1, 16, 12), cr); bel.scale.set(0.9, 1.05, 0.6); bel.position.set(0, 0.11, 0.07); OWL.add(bel);
  for (const s of [-1, 1]) { const w = mesh(new THREE.SphereGeometry(0.08, 12, 10), dk); w.scale.set(0.45, 1.1, 0.9); w.position.set(s * 0.12, 0.13, -0.01); w.rotation.z = s * 0.15; OWL.add(w); const ft = mesh(new THREE.SphereGeometry(0.025, 8, 6), mat("#ffb03a", 0.5)); ft.scale.set(1, 0.5, 1.4); ft.position.set(s * 0.05, 0.0, 0.05); OWL.add(ft); }
  OWLH.position.y = 0.3; const h = mesh(new THREE.SphereGeometry(0.115, 18, 14), fe); h.scale.set(1.1, 0.95, 1); OWLH.add(h); const fd = mesh(new THREE.SphereGeometry(0.1, 16, 12), cr); fd.scale.set(1.15, 0.85, 0.5); fd.position.set(0, -0.01, 0.065); OWLH.add(fd);
  for (const s of [-1, 1]) { const tuft = mesh(new THREE.ConeGeometry(0.035, 0.09, 8), fe); tuft.position.set(s * 0.075, 0.1, 0); tuft.rotation.z = -s * 0.4; OWLH.add(tuft);
    const eg = new THREE.Group(); eg.position.set(s * 0.045, 0.005, 0.105); const wh = mesh(new THREE.SphereGeometry(0.04, 16, 12), mat("#ffffff", 0.3, 0, { clearcoat: 1 })); wh.scale.z = 0.5; eg.add(wh); const ir = mesh(new THREE.CircleGeometry(0.028, 20), mat("#ffb020", 0.3, 0, { emissive: new THREE.Color("#ff9a20"), emissiveIntensity: 0.2 })); ir.position.z = 0.021; eg.add(ir);
    const pu = mesh(new THREE.CircleGeometry(0.016, 16), mat("#101010", 0.2)); pu.position.z = 0.022; eg.add(pu); const shn = mesh(new THREE.CircleGeometry(0.006, 10), new THREE.MeshBasicMaterial({ color: "#ffffff" })); shn.position.set(0.008, 0.008, 0.023); eg.add(shn);
    eg.userData = { ir }; OWLH.add(eg); OWLH.userData[s > 0 ? "eL" : "eR"] = eg; }
  const bk = mesh(new THREE.ConeGeometry(0.018, 0.045, 8), mat("#ffb03a", 0.5)); bk.position.set(0, -0.035, 0.125); bk.rotation.x = PI / 2 + 0.5; OWLH.add(bk); OWL.add(OWLH); }
OWL.position.copy(OWLP).setY(groundH(OWLP.x, OWLP.z) + 1.5); OWL.rotation.y = HROT + 0.5; scene.add(OWL); OWL.traverse((o) => { if (o.isMesh) o.castShadow = true; });
const OWLEYEG = [0, 1].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: NK.glowT, color: "#ffc040", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(0.09); scene.add(s); return s; });
const FF = NK.fireflies(46, Hp(-2.0, 3.0), 2.6, [0.25, 1.5], 3);
const FF2 = NK.fireflies(24, Hp(-1.2, 4.6), 1.8, [0.3, 1.6], 7);

/* ---------- motion: keyed tracks -> pure functions of t (with smoothed heading + walk phase tables) ---------- */
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
function keyTrack(keys) { // keys: [t, V pos, ry|V target|null]
  return (t) => { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1];
    if (!b || t < a[0]) return { p: a[1].clone(), face: a[2] ?? null }; const same = a[1].distanceTo(b[1]) < 1e-4; if (same) return { p: a[1].clone(), face: a[2] ?? null };
    const d = b[0] - a[0], u = (t - a[0]) / d, r = Math.min(0.3, 0.45 / d); let k; if (u < r) k = (u * u) / (2 * r * (1 - r)); else if (u > 1 - r) k = 1 - ((1 - u) * (1 - u)) / (2 * r * (1 - r)); else k = (u - r / 2) / (1 - r);
    return { p: lerpV(a[1], b[1], k), face: null }; }; }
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
const TB = buildTables(bobPos, 0.42), TL = buildTables(liliPos, 0.55), TK = buildTables(klikPos, 0.32), TP = buildTables(pipPos, 0.26);
const JUMPS = { bob: [...POSTX.map((x, i) => [PT(i) - 0.3, 0.32, 0.18]), [BONK + 0.05, 0.3, 0.06]], lili: [[38.8, 0.4, 0.12]], klik: [[38.8, 0.45, 0.2], ...[0, 1, 2, 3].map((i) => [HT(i) - 0.2, 0.42, 0.26]), [SNIP - 0.2, 0.42, 0.26], [ENDC + 0.8, 0.4, 0.15]], pip: [[2.0, 0.35, 0.1], [87.0, 0.4, 0.1], [119.0, 0.4, 0.12]] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const posFn = { bob: bobPos, lili: liliPos, klik: klikPos, pip: pipPos }, tabs = { bob: TB, lili: TL, klik: TK, pip: TP };
const poseOf = (who) => (t) => { const r = posFn[who](t); const y = r.y !== undefined ? r.y : surfaceY(r.p); return { x: r.p.x, y: y + jumpY(who, t), z: r.p.z, ry: tabs[who].ry(t) }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik"), pipPose = poseOf("pip");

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

/* ---------- particles ---------- */
const NP = 500; const PG = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 0.6 }), NP); PG.frustumCulled = false; PG.castShadow = false; scene.add(PG);
const CG = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.15), new THREE.MeshStandardMaterial({ roughness: 0.5, side: THREE.DoubleSide }), 240); CG.frustumCulled = false; scene.add(CG);
const bursts = []; const burst = (t0, pos, col, n, spd, size, life = 0.9, up = 1, grav = 6) => bursts.push({ t0, pos, col: new THREE.Color(col), n, spd, size, life, up, grav });
const DUMMY = new THREE.Object3D(), COL = new THREE.Color();
function setParticles(t) { let n = 0, nc = 0;
  for (const b of bursts) { const d = t - b.t0; if (d < 0 || d > b.life) continue; for (let i = 0; i < b.n && n < NP; i++) { const a = hash(i + b.t0 * 7) * PI * 2, e = hash(i * 3 + b.t0) * 0.9 + 0.1, v = b.spd * (0.5 + hash(i * 5 + b.t0));
      DUMMY.position.set(b.pos.x + Math.cos(a) * v * d * e, b.pos.y + (b.up * v * (1 - e) * 1.2) * d - 0.5 * b.grav * d * d, b.pos.z + Math.sin(a) * v * d * e); DUMMY.scale.setScalar(b.size * (1 - d / b.life) * (0.6 + 0.6 * hash(i))); DUMMY.rotation.set(0, 0, 0); DUMMY.updateMatrix();
      PG.setMatrixAt(n, DUMMY.matrix); COL.copy(b.col); if (b.col.getHex() === 0xff00ff) COL.setHSL(hash(i), 0.9, 0.6); PG.setColorAt(n, COL); n++; } }
  PG.count = n; PG.instanceMatrix.needsUpdate = true; if (PG.instanceColor) PG.instanceColor.needsUpdate = true;
  confettiAt.forEach((c0, j) => { const cd = t - c0; if (cd > 0 && cd < 4) { const C0 = confettiCenter[j]; for (let i = 0; i < 120 && nc < 240; i++) { const x0 = (hash(i + j) - 0.5) * 5, z0 = (hash(i * 3 + j) - 0.5) * 4, y0 = 2.6 + hash(i * 7) * 1.5; const fallv = 0.7 + 0.5 * hash(i * 11);
      DUMMY.position.set(C0.x + x0 + Math.sin(cd * 2 + i) * 0.3, groundH(C0.x, C0.z) + Math.max(0.03, y0 - fallv * cd), C0.z + z0); DUMMY.rotation.set(cd * 5 + i, cd * 3 + i * 2, i); DUMMY.scale.set(0.07, 0.05, 0.07); DUMMY.updateMatrix();
      CG.setMatrixAt(nc, DUMMY.matrix); COL.setHSL(hash(i * 13), 0.85, 0.58); CG.setColorAt(nc, COL); nc++; } } });
  CG.count = nc; CG.instanceMatrix.needsUpdate = true; if (CG.instanceColor) CG.instanceColor.needsUpdate = true; }
let confettiAt = [-10]; let confettiCenter = [MIDS.clone()];
const gp = (x, z, dy = 0) => Hy(x, z, dy);
POSTX.forEach((x, i) => burst(PT(i), Hy(x, postZ(i), 0.05), "#8a6440", 12, 1.0, 0.03, 0.6, 0.8, 5));
for (let i = 0; i < 6; i++) burst(FOLD0 + i * FOLDD + 0.05, rowSpot(i), "#ffe86a", 6, 0.6, 0.018, 0.5, 1.0, 1);
burst(BONK, Hy(POSTX[4], PATHZ(POSTX[4]) - 0.15, 1.0), "#ffe86a", 14, 1.3, 0.025, 0.5, 1.0, 2);
for (let i = 0; i < 5; i++) burst(LIT[i] + 0.02, hookPos(i), "#ffd890", 10, 0.8, 0.02, 0.6, 1.0, 0.5);
burst(PLIT + 0.02, logHook(), "#b8ff90", 14, 0.8, 0.02, 0.7, 1.0, 0.5);
burst(PIN + 1.4, LOGC.clone().setY(groundH(LOGC.x, LOGC.z) + 0.9), "#ffd890", 10, 0.6, 0.02, 0.8, 1.0, 0.3);
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#e3d6b4", 8, 0.8, 0.025, 0.45, 0.35, 2); });

/* ---------- camera ---------- */
const C = (pos, look, fov = 34) => ({ pos, look, fov });
const pose3 = (c, dy = 0.55) => c.position.clone().add(V(0, dy, 0));
const mid = (...cs) => cs.reduce((a, c) => a.add(c.position), V()).multiplyScalar(1 / cs.length);
function trackBehind(target, dir, back, up, side, lookUp = 0.5, fov = 36) { const s = V(-dir.z, 0, dir.x); return C(target.clone().addScaledVector(dir, -back).addScaledVector(s, side).add(V(0, up, 0)), target.clone().add(V(0, lookUp, 0)), fov); }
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
  [HT(2) - 0.2, (u) => CH(-1.6 - u * 0.3, 5.0, 0.9, -2.3 - u * 0.4, 2.5, 0.7, 40)],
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
  [105.6, (u, t) => { const x = walkX(t); return CH(x - 1.7, PATHZ(x) + 1.7, 0.75, x + 0.25, PATHZ(x + 0.25), 0.45, 42); }],
  [108.8, (u, t) => { const x = walkX(t); return CH(x - 1.7, PATHZ(x - 1.7) + 0.2, 0.22, x + 0.2, PATHZ(x), 1.2 + u * 0.05, 52); }],
  [112.8, WALKCAM(-1.4, 0.7, 30)],
  [117.0, () => CH(-4.9, 3.6, 0.8, -3.3, 2.7, 0.5, 40)],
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
function shot(t) { let i = 0; while (i < SHOTS.length - 1 && SHOTS[i + 1][0] <= t) i++; const s = SHOTS[i]; const c = s[1](t - s[0], t); if (params.get("cam")) { const q = params.get("cam").split(",").map(Number); return C(V(q[0], q[1], q[2]), V(q[3], q[4], q[5]), q[6] || 34); }
  // keep the lens above the ground / water + a little life
  const gy = Math.max(groundH(c.pos.x, c.pos.z), wY(c.pos.x, c.pos.z), WATER_Y) + 0.25; if (c.pos.y < gy) c.pos.y = gy; c.pos.x += 0.012 * Math.sin(t * 0.7); c.pos.y += 0.01 * Math.sin(t * 0.9 + 1); return c; }
/* ---------- 2D overlay ---------- */
const FONT = "'Fredoka','Arial Rounded MT Bold',Arial"; const SUBS_ON = params.get("subs") === "1";
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function text(g, s, x, y, size, col, o = {}) { g.save(); g.font = `${o.w || 900} ${size}px ${FONT}`; g.textAlign = o.align || "center"; g.textBaseline = "middle"; g.lineJoin = "round"; if (o.rot) { g.translate(x, y); g.rotate(o.rot); x = 0; y = 0; } if (o.sc) { g.translate(x, y); g.scale(o.sc, o.sc); x = 0; y = 0; }
  if (o.stroke !== false) { g.lineWidth = size * 0.2; g.strokeStyle = o.stroke || "#2a1a3a"; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); g.restore(); }
const toScreen = (v) => { const p = v.clone().project(camera); return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H, ok: p.z < 1 }; };
const SUBS = []; for (const who of Object.keys(VO)) VO[who].forEach((L) => SUBS.push({ who, t0: L.t0, d: L.env.length / 30 }));
const SPEAK_COL = { bob: "#ffb04a", lili: "#7ee05a", klik: "#ff6a4a" };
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
window.renderAt = renderAt; window.DUR = DUR;
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
