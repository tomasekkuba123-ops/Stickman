/* HAPPYHOP FRIENDS — Episode 7 "The Big Wind" (landscape 1920x1080, 30 fps, ~3 min)
   A big gust blows Klik's kite into a tree; the friends build a windmill with a basket lift and Pip rides up to rescue it. Upgrade: wind.js (wind in grass, trees, leaves, cloth). */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeLili, makeKlik, makeBob, makePip, blinkAt, saccade } from "./chars.js";
import { makeValley, makeProps, groundH, groundRaw, WATER_Y } from "./valley.js";
import { makeHouseKit, cottage } from "./house.js";
import { makeNight } from "./night.js";
import { makeWind } from "./wind.js";
import { VO } from "./p7_vo.mjs";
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
/* ---------- EP7: a big wind steals Klik's kite into a tree; the friends build a windmill with a basket lift ---------- */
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
const LOGO0 = 5.6, GUST1 = 14.5, SNAP = 22.4, STUCK = 24.6, TOPPLE = 38.4, SEGT = [56.4, 57.6, 58.8], SAILT = [61.5, 62.25, 62.95, 63.75], SNIPT = 66.3, LEAFT = 69.0, LULL = 69.8,
  BLOW0 = 75.6, BLOW1 = 78.4, GUST2 = 80.4, GIVE = 115.6, TIE = 126.2, HAT2 = 134.6, ENDC = 156.0;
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


/* ---------- EP7 NEW: the big wind, Klik's kite, the kite tree and the windmill with a basket lift ---------- */
const WDIRH = [-1.0, -0.2]; const WDIR = HXv.clone().multiplyScalar(WDIRH[0]).addScaledVector(HZv, WDIRH[1]).normalize();
let LOOKC = Hp(-2.0, 2.0);
const WD = makeWind(THREE, scene, WV, { dir: WDIR, center: Hp(-1.5, 0.5), groundH, leafR: 7, streakCenter: () => LOOKC });
K.clearArea(scene, Hp(-3.95, -3.1), 1.3, KEEP); K.clearArea(scene, Hp(-1.75, -2.85), 1.0, KEEP); for (let x = 0.4; x > -3.6; x -= 0.7) K.clearArea(scene, Hp(x, -4.0), 0.9, KEEP);
/* the kite tree: a clone of the island's big round tree, so it matches the others */
const KT = Hp(-3.95, -3.1);
const KTREE = (() => { const src = WV.trees.find((t) => t.userData.kind === "round" && t.children.length < 20 && t.userData.s > 1.1) || WV.trees[WV.trees.length - 1]; const t = src.clone(); t.userData = { s: 1.05, kind: "round" }; t.scale.setScalar(1.05 / (src.userData.s || 1)); t.position.copy(KT).setY(groundH(KT.x, KT.z) - 0.05); t.rotation.set(0, 0.4, 0); t.userData.ry0 = 0.4; scene.add(t); WV.trees.push(t); return t; })();
/* windmill: 3 tower segments (Bob), a head with 4 cloth sails (Lili), an arm with a pulley, a rope and a basket lift (Klik + Pip) */
const W7 = Hp(-1.75, -2.85), TH = 2.6, SEGH = TH / 3;
const WM = new THREE.Group(); WM.position.copy(W7).setY(groundH(W7.x, W7.z) - 0.02); WM.rotation.y = HROT; scene.add(WM);
const wmWood = mat("#c8904a", 0.75), wmDark = mat("#8a5a30", 0.8), wmRed = mat("#e8452e", 0.5, 0, { clearcoat: 0.4 });
const rAt = (y) => 0.3 - 0.16 * (y / TH);
const TSEG = [0, 1, 2].map((s) => { const g = new THREE.Group(); const y0 = s * SEGH, y1 = (s + 1) * SEGH;
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = V(sx * rAt(y0), y0, sz * rAt(y0)), b = V(sx * rAt(y1), y1, sz * rAt(y1)); const d = b.clone().sub(a); const c = mesh(new THREE.CylinderGeometry(0.028, 0.032, d.length() + 0.02, 8), wmWood); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(c); }
  const r = rAt(y1); for (let k = 0; k < 4; k++) { const bar = mesh(new THREE.BoxGeometry(2 * r + 0.06, 0.04, 0.04), wmDark); bar.position.set(0, y1 - 0.03, 0); bar.rotation.y = k * PI / 2; bar.translateZ(r); g.add(bar); }
  const rm = rAt((y0 + y1) / 2); for (const sz of [1, -1]) for (const sx of [1, -1]) { const x = mesh(new THREE.BoxGeometry(0.03, SEGH * 1.12, 0.03), wmDark); x.position.set(0, (y0 + y1) / 2, sz * rm); x.rotation.z = sx * 0.62 * (rm / 0.25); g.add(x); }
  WM.add(g); return g; });
const WTOP = new THREE.Group(); WTOP.position.y = TH; WM.add(WTOP);
WTOP.add(mesh(new RoundedBoxGeometry(0.42, 0.05, 0.42, 2, 0.015), wmDark, 0, 0.0, 0));
const HEAD = new THREE.Group(); HEAD.position.y = 0.16; WTOP.add(HEAD);
HEAD.add(mesh(new RoundedBoxGeometry(0.24, 0.22, 0.36, 3, 0.04), wmRed, 0, 0, 0)); { const rf = mesh(new THREE.ConeGeometry(0.22, 0.16, 4), mat("#ffd23a", 0.5), 0, 0.18, 0); rf.rotation.y = PI / 4; HEAD.add(rf); }
const tail = mesh(new THREE.BoxGeometry(0.02, 0.22, 0.4), wmWood, 0, 0.04, -0.36); HEAD.add(tail); HEAD.add(mesh(new THREE.BoxGeometry(0.03, 0.03, 0.3), wmDark, 0, 0.0, -0.2));
const HUB = new THREE.Group(); HUB.position.set(0, 0, 0.24); HEAD.add(HUB); { const ax = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 12), wmDark); ax.rotation.x = PI / 2; HUB.add(ax); HUB.add(mesh(new THREE.SphereGeometry(0.06, 14, 10), mat("#ffd23a", 0.4, 0.2), 0, 0, 0.06)); }
const ROTOR = new THREE.Group(); ROTOR.position.z = 0.05; HUB.add(ROTOR);
const SAILC = ["#ff5a4a", "#ffc83a", "#4aa8ff", "#6ad05a"];
const SAILS = SAILC.map((c, i) => { const g = new THREE.Group(); g.rotation.z = i * PI / 2; const arm = new THREE.Group(); g.add(arm);
  arm.add(mesh(new THREE.BoxGeometry(0.035, 0.95, 0.03), wmWood, 0, 0.5, 0)); const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.68, 6, 10), mat(c, 0.7, 0, { side: THREE.DoubleSide, sheen: 0.5 })); cl.castShadow = true; cl.position.set(0.15, 0.58, 0.01); cl.rotation.y = 0.18; arm.add(cl);
  for (const y of [0.26, 0.58, 0.9]) arm.add(mesh(new THREE.BoxGeometry(0.3, 0.02, 0.02), wmWood, 0.14, y, 0.0)); ROTOR.add(g); return { g, arm, cl, c }; });
/* lift arm toward the kite tree + pulley + drum */
const ARMDIR = toH(KT).x < -2.85 ? -1 : 1;
const LARM = new THREE.Group(); LARM.position.y = TH - 0.06; WM.add(LARM); LARM.add(mesh(new THREE.BoxGeometry(0.62, 0.05, 0.05), wmDark, -0.31, 0, 0)); { const br = mesh(new THREE.BoxGeometry(0.42, 0.035, 0.035), wmDark, -0.22, -0.16, 0); br.rotation.z = -0.62; LARM.add(br); }
const PUL = mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 20), mat("#7a7a80", 0.4, 0.8), -0.6, -0.04, 0); LARM.add(PUL); LARM.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16), mat("#9a9aa0", 0.4, 0.8), -0.6, -0.04, 0).rotateX(PI / 2));
const PULW = () => { WM.updateMatrixWorld(true); return LARM.localToWorld(V(-0.6, -0.1, 0)); };
/* rope (a thin cylinder re-stretched every frame) */
const ropeM = mat("#e8d8b0", 0.8); const ROPE = mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), ropeM); scene.add(ROPE);
const stretch = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, Math.max(0.001, d.length()), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
/* basket lift */
const LIFT = new THREE.Group(); { const wk = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d"); for (let r = 0; r < 8; r++) for (let q = 0; q < 16; q++) { g.fillStyle = (r + q) % 2 ? "#b07a38" : "#dca060"; g.fillRect(q * 8, r * 8, 8, 8); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; })();
  const bm = mat("#ffffff", 0.85, 0, { map: wk, side: THREE.DoubleSide }); LIFT.add(mesh(new THREE.CylinderGeometry(0.25, 0.21, 0.2, 24, 1, true), bm, 0, 0.1, 0)); LIFT.add(mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 24), bm, 0, 0.01, 0)); LIFT.add(mesh(new THREE.TorusGeometry(0.25, 0.018, 8, 28), mat("#a8703a", 0.6), 0, 0.2, 0).rotateX(PI / 2));
  for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; const top = V(0, 0.62, 0), b = V(Math.cos(a) * 0.24, 0.2, Math.sin(a) * 0.24); const r = mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 5), ropeM); stretch(r, b, top); LIFT.add(r); } LIFT.add(mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), mat("#7a7a80", 0.4, 0.8), 0, 0.63, 0)); }
LIFT.scale.setScalar(1.35); scene.add(LIFT);
/* the soft leaf Pip puts in the basket */
const BLEAF = mesh((() => { const s = new THREE.Shape(); s.moveTo(0, -0.14); s.quadraticCurveTo(0.11, 0, 0, 0.14); s.quadraticCurveTo(-0.11, 0, 0, -0.14); return new THREE.ShapeGeometry(s, 8); })(), mat("#6ad04a", 0.6, 0, { side: THREE.DoubleSide, sheen: 0.5 })); scene.add(BLEAF);
/* sail pile on the grass (they fly up to the rotor) */
const SAILPILE = Hp(-0.75, -3.3);
/* Klik's kite: a diamond with a claw emblem, two spars, a bow tail and a string */
const KITE = new THREE.Group(); { const kt = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 320; const g = c.getContext("2d"); const P = [[128, 4], [252, 120], [128, 316], [4, 120]];
    const quad = (i, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(128, 120); g.lineTo(...P[i]); g.lineTo(...P[(i + 1) % 4]); g.closePath(); g.fill(); }; quad(0, "#ff4a3a"); quad(1, "#ffd23a"); quad(2, "#ff4a3a"); quad(3, "#ffd23a");
    g.strokeStyle = "#ffffff"; g.lineWidth = 7; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.stroke();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(128, 132, 44, 0, 7); g.fill(); g.fillStyle = "#e8332a"; g.font = "900 64px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("K", 128, 136);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const sail = mesh(new THREE.PlaneGeometry(0.5, 0.62), mat("#ffffff", 0.6, 0, { map: kt, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); KITE.add(sail);
  KITE.add(mesh(new THREE.BoxGeometry(0.012, 0.62, 0.012), wmDark, 0, 0, -0.01)); KITE.add(mesh(new THREE.BoxGeometry(0.5, 0.012, 0.012), wmDark, 0, 0.075, -0.01)); }
KITE.scale.setScalar(1.0); scene.add(KITE);
const KTAIL = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.035, 24, 1).translate(0.45, 0, 0), mat("#ffffff", 0.7, 0, { side: THREE.DoubleSide })); KTAIL.castShadow = true; scene.add(KTAIL); WD.cloth(KTAIL, "x0", 0.07, 8, 7); WD.cloths.push(KTAIL);
const KBOWS = [0.25, 0.5, 0.75].map((u, i) => { const b = mesh(new THREE.ConeGeometry(0.035, 0.07, 4), mat(["#4aa8ff", "#6ad05a", "#ff5a9a"][i], 0.5)); b.rotation.z = PI / 2; b.scale.set(1, 1, 0.3); scene.add(b); return { b, u }; });
const KSTR = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 32 }, () => V())), new THREE.LineBasicMaterial({ color: "#ffffff" })); KSTR.frustumCulled = false; scene.add(KSTR);
const KSTUCK = (() => { const p = Hp(-2.58, -2.95); return p.setY(groundH(p.x, p.z) + 2.2); })();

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
const DANCE = [131.6, 132.8, 134.0, 137.2, 138.4, 139.6];
const JUMPS = { bob: [[32.2, 0.55, 0.38], [33.2, 0.55, 0.38], [34.2, 0.55, 0.38], ...SEGT.map((t) => [t - 0.35, 0.32, 0.16]), [81.8, 0.45, 0.2], ...DANCE.map((t) => [t, 0.45, 0.16])], lili: [[81.9, 0.45, 0.15], ...DANCE.map((t) => [t + 0.2, 0.45, 0.13])],
  klik: [[81.6, 0.45, 0.22], [105.0, 0.4, 0.15], ...DANCE.map((t) => [t + 0.1, 0.45, 0.18])], pip: [[INB - 0.1, 0.45, 0.25], [OUTB - 0.1, 0.45, 0.2], [79.4, 0.4, 0.1], ...DANCE.map((t) => [t + 0.3, 0.4, 0.12]).filter(() => false)] };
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

/* ---------- camera ---------- */
const C = (pos, look, fov = 34) => ({ pos, look, fov });
const pose3 = (c, dy = 0.55) => c.position.clone().add(V(0, dy, 0));
const mid = (...cs) => cs.reduce((a, c) => a.add(c.position), V()).multiplyScalar(1 / cs.length);
function trackBehind(target, dir, back, up, side, lookUp = 0.5, fov = 36) { const s = V(-dir.z, 0, dir.x); return C(target.clone().addScaledVector(dir, -back).addScaledVector(s, side).add(V(0, up, 0)), target.clone().add(V(0, lookUp, 0)), fov); }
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
window.renderAt = renderAt; window.DUR = DUR;
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
