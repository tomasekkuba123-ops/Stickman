/* HAPPYHOP FRIENDS — Episode 4 "Drip, Drop!" (landscape 1920x1080, 30 fps, ~3 min)
   It rains on HappyHop Island: the roof pours a waterfall onto Lili's workbench, so the friends build a gutter and a rain barrel. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeLili, makeKlik, makeBob, blinkAt } from "./chars.js";
import { makeValley, makeProps, groundH, groundRaw, WATER_Y } from "./valley.js";
import { makeHouseKit, cottage } from "./house.js";
import { makeWeather } from "./weather.js";
import { VO } from "./p4_vo.mjs";
import { makeLogo3D } from "./logo3d.js";
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = (k) => k * k * (3 - 2 * k), eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const back = (k) => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerpV = (a, b, k) => a.clone().lerp(b, k), bell = (t, a, b) => Math.sin(seg(t, a, b) * PI), inW = (t, a, b) => t >= a && t < b;
const params = new URLSearchParams(location.search), SCALE = parseFloat(params.get("scale") || "1");
const W = Math.round(1920 * SCALE), H = Math.round(1080 * SCALE), DUR = 166;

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
const speaking = (t) => { for (const who of ["bob", "lili", "klik"]) if (voAt(who, t)) return who; return null; };
/* ---------- EP4: rain at Lili's workshop; the friends build a gutter + rain barrel ---------- */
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
const DROP = 2.9, LOGO0 = 5.0, RAIN0 = 8.6, FALLS0 = 16.3, FALLS1 = 19.2, BKT0 = 33.0, BKT_TIP = 35.3, IDEA = 39.9, GHOST0 = 43.4, GHOST1 = 47.2,
  CARRY0 = 52.4, SWING = 55.2, HOOK = (i) => 58.8 + 1.0 * i, LIFT0 = 63.6, LIFT1 = 67.0, PIPE = (i) => 72.6 + 0.8 * i, ROLL0 = 78.4, AWAY0 = 83.2, BONK = 88.8, BACK0 = 90.6, BACK1 = 95.2, UPRIGHT = 95.6,
  GUT_ON = 99.4, PEEK = 107.6, KFALL = 110.6, KOUT = 111.8, KLAND = 112.4, RAIN_END0 = 116.0, RAIN_END1 = 121.0, RBOW0 = 123.0, BJUMP = 129.6, KJUMP = 134.4,
  FILL0 = 137.4, FILL1 = 139.2, WATER0 = 142.8, WATER1 = 145.8, ENDC = 159.0;
/* places (house frame) */
const WB = Hp(1.82, 0.0), PSTACK = Hp(-2.6, 2.3), BARREL_P = Hp(1.86, 1.5), BEDC = Hp(-1.6, 2.15);
const PUD = [[0.95, 2.95, 0.6, 1], [2.35, 0.95, 0.42, 2], [-1.95, -0.35, 0.45, 3], [-0.6, 3.9, 0.36, 4], [2.75, 2.55, 0.32, 5], [-2.7, 1.2, 0.3, 6]];

/* ---------- set: EP2's bridge, the finished workshop from EP3 ---------- */
{ const woodD = mat("#a87a42", 0.8), ropeM = mat("#d8b878", 0.85); const plT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d"); g.fillStyle = "#d4a464"; g.fillRect(0, 0, 256, 64); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(120,70,30,${0.15 + 0.2 * hash(i)})`; g.lineWidth = 1 + 2 * hash(i * 3); g.beginPath(); const y = hash(i * 7) * 64; g.moveTo(0, y); g.bezierCurveTo(80, y + 6 * Math.sin(i), 170, y - 6, 256, y + 3); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const DECK = (a) => 0.80 + 0.078 * a; const BR = new THREE.Group(); const set = (o, a, s, y, extra) => { const p = Lc(a, s); o.position.set(p.x, y, p.z); o.rotation.set(0, ROTA, 0); if (extra) extra(o); BR.add(o); };
  for (const s of [-0.5, 0.5]) set(mesh(new THREE.BoxGeometry(4.8, 0.12, 0.13), woodD), 0, -s, DECK(0) - 0.09, (o) => o.rotateZ(Math.atan(0.078)));
  for (let i = 0; i < 9; i++) { const a = -1.8 + i * 0.45; set(mesh(new RoundedBoxGeometry(0.4, 0.06, 1.3, 2, 0.015), mat("#ffffff", 0.7, 0, { map: plT })), a, 0, DECK(a) - 0.03, (o) => o.rotateZ(Math.atan(0.078))); }
  const posts = []; for (const a of [-2.15, 2.15]) for (const s of [-0.62, 0.62]) { set(mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.78, 10), woodD), a, -s, DECK(a) + 0.3); const p = Lc(a, -s); posts.push(V(p.x, DECK(a) + 0.67, p.z)); }
  for (const [i, j] of [[0, 2], [1, 3]]) { const pts = []; for (let k = 0; k <= 14; k++) { const u = k / 14; const q = posts[i].clone().lerp(posts[j], u); q.y -= Math.sin(u * PI) * 0.028; pts.push(q); } BR.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.018, 6, false), ropeM)); }
  scene.add(BR); }
const K = makeHouseKit(THREE, RoundedBoxGeometry);
const KEEP = [bob, lili, klik, flyHat];
K.clearArea(scene, Hp(0, 0.3), 3.3, KEEP); K.clearArea(scene, Hp(0, 3.0), 2.4, KEEP); K.clearArea(scene, WB, 1.0, KEEP); K.clearArea(scene, Hp(1.3, 3.3), 1.6, KEEP); K.clearArea(scene, Hp(1.6, 5.6), 1.8, KEEP);
PUD.forEach(([x, z, r]) => K.clearArea(scene, Hp(x, z), r + 0.2, KEEP)); K.clearArea(scene, BEDC, 0.9, KEEP);
const HY = Math.max(...[[-1.5, -1.3], [1.5, -1.3], [-1.5, 1.3], [1.5, 1.3], [0, 0]].map(([x, z]) => hg(x, z))) + 0.08, HMIN = Math.min(...[[-1.5, -1.3], [1.5, -1.3], [-1.5, 1.3], [1.5, 1.3]].map(([x, z]) => hg(x, z)));
const HOUSE = cottage(THREE, K, { crab: true, doorColor: "#ffffff" }); const HG = HOUSE.group, HPt = HOUSE.parts, HF = HOUSE.final, DIM = HOUSE.dims; HG.position.set(HC.x, HY, HC.z); HG.rotation.y = HROT; scene.add(HG);
const PLI = K.plinth(3.0, 2.6, HY - HMIN + 0.4); PLI.position.y = -0.06; HG.add(PLI);
const RISE = (HY - hg(0, 1.6)) / 3, RUN = 0.3; const STEPS = K.steps(1.1, 2, RISE, RUN); STEPS.position.set(0, -0.06 - RISE, 1.3); HG.add(STEPS);
/* the half-yellow, half-red crab door from EP3 */
{ const c = document.createElement("canvas"); c.width = 128; c.height = 192; const g = c.getContext("2d"); g.fillStyle = "#ffcf2a"; g.fillRect(0, 0, 64, 192); g.fillStyle = "#ee3b2c"; g.fillRect(64, 0, 64, 192);
  for (let i = 0; i < 9; i++) { g.fillStyle = "rgba(120,70,30,0.12)"; g.fillRect(i * 14 + 4, 0, 2, 192); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / 0.72, 1 / 1.1); t.offset.set(0.5, 0);
  HPt.door.userData.mesh.material = mat("#ffffff", 0.55, 0, { map: t, clearcoat: 0.5 }); HPt.door.traverse((o) => { if (o.isMesh && o !== HPt.door.userData.mesh && o.geometry.type === "RoundedBoxGeometry") o.material = K.M.trim(); }); }
const SIGN = K.sign((g, w, h) => { g.fillStyle = "#3a6ad0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#ffe86a"; g.beginPath(); g.arc(w / 2, h * 0.42, h * 0.24, 0, 7); g.fill(); g.fillStyle = "#c8ccd8"; g.fillRect(w / 2 - h * 0.12, h * 0.62, h * 0.24, h * 0.16);
  g.strokeStyle = "#ffe86a"; g.lineWidth = 7; for (let i = 0; i < 7; i++) { const a = -PI + (i / 6) * PI; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * h * 0.32, h * 0.42 + Math.sin(a) * h * 0.32); g.lineTo(w / 2 + Math.cos(a) * h * 0.42, h * 0.42 + Math.sin(a) * h * 0.42); g.stroke(); } }, 0.56, 0.3);
SIGN.position.set(0, 1.3, DIM.d / 2 + 0.05); HG.add(SIGN);
/* roof eave lines (house-local): roof panels pivot at the ridge and slope down to x = ±EX at y = EY */
const RANG = Math.atan2(DIM.pk, DIM.w / 2), RW = Math.hypot(DIM.w / 2, DIM.pk) + 0.28; const EX = RW * Math.cos(RANG) + 0.02, EY = DIM.h + DIM.pk + 0.05 - RW * Math.sin(RANG) - 0.03, EZ = (DIM.d + 0.42) / 2;
const HL = (x, y, z) => HG.localToWorld(V(x, y, z));
/* stump workbench + Lili's gadget + papers (under the right eave: the roof's waterfall lands right on it) */
const STUMP = new THREE.Group(); { const bark = mat("#7a5232", 0.9), top = mat("#e0b880", 0.8); STUMP.add(mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.45, 18), bark, 0, 0.225, 0)); STUMP.add(mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.02, 24), top, 0, 0.455, 0)); for (let k = 0; k < 4; k++) { const r = mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.3, 8), bark); r.position.set(Math.cos(k * 1.6) * 0.33, 0.06, Math.sin(k * 1.6) * 0.33); r.rotation.set(Math.sin(k * 1.6) * 1.1, 0, -Math.cos(k * 1.6) * 1.1); STUMP.add(r); } }
STUMP.position.copy(WB).setY(groundH(WB.x, WB.z) - 0.02); scene.add(STUMP); const STOP = STUMP.position.y + 0.465;
const GADGET = new THREE.Group(); { const box = mat("#4aa0e0", 0.4, 0, { clearcoat: 0.6 }), metal = mat("#b8c0c8", 0.25, 0.85), red = mat("#ee3b2c", 0.4, 0, { clearcoat: 0.6 });
  GADGET.add(mesh(new RoundedBoxGeometry(0.24, 0.17, 0.2, 3, 0.03), box, 0, 0.085, 0)); for (const x of [-0.06, 0.06]) GADGET.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 14), red, x, 0.1, 0.105).rotateX(PI / 2)); GADGET.add(mesh(new THREE.TorusGeometry(0.04, 0.008, 8, 20), metal, 0.13, 0.09, 0).rotateY(PI / 2)); GADGET.add(mesh(new RoundedBoxGeometry(0.25, 0.03, 0.21, 2, 0.01), red, 0, 0.185, 0)); }
scene.add(GADGET);
const PAPERS = []; { const pT = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 160; const g = c.getContext("2d"); g.fillStyle = "#f4f0e4"; g.fillRect(0, 0, 128, 160); g.strokeStyle = "#3a6ad0"; g.lineWidth = 3; g.beginPath(); g.arc(50, 60, 22, 0, 7); g.moveTo(80, 40); g.lineTo(110, 70); g.lineTo(80, 100); g.stroke(); g.strokeRect(20, 110, 80, 30); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.25), mat("#ffffff", 0.8, 0, { map: pT, side: THREE.DoubleSide })); p.castShadow = true; scene.add(p); PAPERS.push(p); } }
/* beach towel (Klik's sunbath) */
const TOWEL = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 128; const g = c.getContext("2d"); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#ff5a4a"; g.fillRect(0, i * 16, 64, 16); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.1, 6, 8), mat("#ffffff", 0.85, 0, { map: t })); m.rotation.x = -PI / 2; m.receiveShadow = true; scene.add(m); return m; })();
{ const p = Hy(0.95, 3.0, 0.02); TOWEL.position.copy(p); TOWEL.rotation.set(-PI / 2, 0, -HROT + 0.3); const P = TOWEL.geometry.attributes.position; TOWEL.updateMatrixWorld(true); }
/* bucket (Bob's "catcher") */
const bucket = (c) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 18, 1, true), mat("#c8ccd2", 0.3, 0.8, { side: THREE.DoubleSide }), 0, 0.12, 0)); g.add(mesh(new THREE.CircleGeometry(0.1, 18), mat("#c8ccd2", 0.3, 0.8), 0, 0.005, 0).rotateX(-PI / 2)); g.add(mesh(new THREE.TorusGeometry(0.13, 0.006, 6, 20, PI), mat("#888888", 0.4, 0.8), 0, 0.24, 0)); const w = mesh(new THREE.CircleGeometry(0.115, 18), mat(c, 0.05, 0, { clearcoat: 1, transparent: true, opacity: 0.85 }), 0, 0.02, 0); w.rotateX(-PI / 2); g.add(w); g.userData.water = w; scene.add(g); return g; };
const BKT = bucket("#8ec8ff");
/* the gutter: a wooden half-pipe on 3 hooks under the right eave, a downspout, the rain barrel */
const woodM = mat("#b98a52", 0.75), woodDk = mat("#8a5a30", 0.8), metalM = mat("#9aa4ae", 0.3, 0.85), hoopM = mat("#6a7480", 0.35, 0.8), waterM = mat("#7fb8e8", 0.04, 0, { clearcoat: 1, transparent: true, opacity: 0.85, envMapIntensity: 1.6 });
const GUT_L = 2.75, GUT_R = 0.085;
const GUTTER = new THREE.Group(); { const g = new THREE.CylinderGeometry(GUT_R, GUT_R, GUT_L, 20, 1, true, PI / 2, PI); const o = mesh(g, mat("#c49460", 0.7, 0, { side: THREE.DoubleSide })); o.rotation.x = PI / 2; GUTTER.add(o);
  for (const s of [-1, 1]) { const cap = mesh(new THREE.CircleGeometry(GUT_R, 16, PI, PI), woodDk); cap.position.z = s * GUT_L / 2; cap.rotation.y = s > 0 ? 0 : PI; GUTTER.add(cap); }
  const fl = mesh(new THREE.PlaneGeometry(0.11, GUT_L * 0.98), waterM); fl.rotation.x = -PI / 2; fl.position.y = -GUT_R * 0.62; GUTTER.add(fl); GUTTER.userData.flow = fl; } scene.add(GUTTER);
const GUT_P = V(EX + 0.02, EY - 0.1, 0.04), GUT_TILT = -0.035;   // final, house-local (slopes down to the front)
const HOOKS = []; for (let i = 0; i < 3; i++) { const h = new THREE.Group(); const pts = [V(-0.1, 0.06, 0), V(-0.02, 0.0, 0), V(0.0, -0.09, 0), V(0.1, -0.1, 0), V(0.13, -0.02, 0)]; h.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.012, 6, false), metalM)); scene.add(h); HOOKS.push(h); }
const HOOK_Z = [-0.95, 0.05, 1.0];
const PIPES = []; const PIPE_TOP = EY - 0.12, BTOP_L = () => (groundH(BARREL_P.x, BARREL_P.z) + 0.72) - HY; for (let i = 0; i < 3; i++) { const p = mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 14), metalM); scene.add(p); PIPES.push(p); }
const ELBOW = mesh(new THREE.TorusGeometry(0.07, 0.045, 8, 12, PI / 2), metalM); scene.add(ELBOW);
const BARREL = new THREE.Group(); { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#b07a42"; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(90,50,20,${0.35 + 0.2 * hash(i)})`; g.fillRect(i * 16, 0, 2, 128); g.fillStyle = `rgba(255,220,170,${0.08 + 0.1 * hash(i * 3)})`; g.fillRect(i * 16 + 4, 0, 6, 128); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector2(0.27 + 0.05 * Math.sin(u * PI), u * 0.72)); }
  const body = mesh(new THREE.LatheGeometry(pts, 32), mat("#ffffff", 0.7, 0, { map: t, side: THREE.DoubleSide })); BARREL.add(body);
  for (const y of [0.1, 0.62]) BARREL.add(mesh(new THREE.TorusGeometry(0.27 + 0.05 * Math.sin((y / 0.72) * PI) + 0.008, 0.014, 6, 36), hoopM, 0, y, 0).rotateX(PI / 2));
  BARREL.add(mesh(new THREE.CircleGeometry(0.28, 24), woodDk, 0, 0.03, 0).rotateX(-PI / 2));
  const w = mesh(new THREE.CircleGeometry(1, 28), waterM); w.rotation.x = -PI / 2; BARREL.add(w); BARREL.userData.water = w;
  const tap = new THREE.Group(); tap.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 10), metalM).rotateX(PI / 2)); tap.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 10), metalM, 0, -0.03, 0.045)); tap.add(mesh(new THREE.BoxGeometry(0.06, 0.015, 0.02), mat("#ee3b2c", 0.4), 0, 0.03, 0.02)); tap.position.set(0, 0.12, 0.3); BARREL.add(tap); BARREL.userData.tap = tap; }
scene.add(BARREL);
/* imagined (blueprint-blue) gutter + barrel while Lili explains */
const ghostM = new THREE.MeshBasicMaterial({ color: "#bfe6ff", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
const GHOST = new THREE.Group(); { const gg = GUTTER.clone(); gg.traverse((o) => { if (o.isMesh) { o.material = ghostM; o.castShadow = false; } }); GHOST.add(gg); GHOST.userData.g = gg; const gb = BARREL.clone(); gb.traverse((o) => { if (o.isMesh) { o.material = ghostM; o.castShadow = false; } }); GHOST.add(gb); GHOST.userData.b = gb;
  const gp = mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 12), ghostM); gp.castShadow = false; GHOST.add(gp); GHOST.userData.p = gp; } scene.add(GHOST);
/* Lili's leaf umbrella */
const UMB = new THREE.Group(); { const lf = mesh(new THREE.SphereGeometry(0.42, 24, 12, 0, PI * 2, 0, PI * 0.34), mat("#4fbf4a", 0.5, 0, { side: THREE.DoubleSide, clearcoat: 0.6 })); lf.scale.set(1.1, 0.75, 1.3); lf.position.y = 0.92; UMB.add(lf); UMB.add(mesh(new THREE.CylinderGeometry(0.012, 0.014, 1.29, 8), mat("#7a5a30", 0.7), 0, 0.39, 0));
  UMB.add(mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.9, 6), mat("#3a9a3a", 0.6), 0, 1.07, 0).rotateX(PI / 2)); } scene.add(UMB);
/* watering can */
const CAN = new THREE.Group(); { const cm = mat("#3ab0a0", 0.35, 0.2, { clearcoat: 0.8 }); CAN.add(mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.18, 18), cm, 0, 0.09, 0)); const sp = mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.22, 10), cm); sp.position.set(0, 0.11, 0.15); sp.rotation.x = 1.0; CAN.add(sp); CAN.add(mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 16, PI), cm, 0, 0.19, -0.02).rotateY(PI / 2)); CAN.userData.tip = V(0, 0.2, 0.25); } scene.add(CAN);
/* flower bed: sprouts that grow and bloom (smiling centres) */
const BED = mesh(new RoundedBoxGeometry(1.05, 0.08, 0.5, 2, 0.03), mat("#6a4428", 0.95)); BED.position.copy(BEDC).setY(groundH(BEDC.x, BEDC.z) + 0.02); BED.rotation.y = HROT; scene.add(BED);
const smileT = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 64; const g = c.getContext("2d"); g.fillStyle = "#ffcf3a"; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill(); g.fillStyle = "#3a2410"; g.beginPath(); g.arc(23, 27, 4, 0, 7); g.arc(41, 27, 4, 0, 7); g.fill(); g.strokeStyle = "#3a2410"; g.lineWidth = 4; g.beginPath(); g.arc(32, 34, 13, 0.2, PI - 0.2); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const FLOWERS = []; { const petC = ["#ff6a8a", "#ffffff", "#ff9a3a", "#b07aff", "#ff5a5a", "#6ac8ff"]; for (let i = 0; i < 6; i++) { const f = new THREE.Group(); const stem = mesh(new THREE.CylinderGeometry(0.012, 0.016, 1, 8), mat("#3fae3a", 0.6), 0, 0.5, 0); f.add(stem); const head = new THREE.Group(); head.position.y = 1;
    for (let k = 0; k < 6; k++) { const p = mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(petC[i], 0.5, 0, { clearcoat: 0.4 })); p.scale.set(1, 0.35, 0.6); const a = (k / 6) * PI * 2; p.position.set(Math.cos(a) * 0.065, 0, Math.sin(a) * 0.065); p.rotation.y = -a; head.add(p); }
    const ctr = mesh(new THREE.CircleGeometry(0.045, 20), mat("#ffffff", 0.6, 0, { map: smileT }), 0, 0.012, 0); ctr.rotation.x = -PI / 2; head.add(ctr); head.rotation.x = -1.1; f.add(head);
    const lv = mesh(new THREE.SphereGeometry(0.05, 8, 6), mat("#4fbf4a", 0.6)); lv.scale.set(1, 0.25, 0.5); lv.position.set(0.04, 0.35, 0); f.add(lv);
    const p = BEDC.clone().addScaledVector(HXv, -0.38 + 0.152 * i).addScaledVector(HZv, (i % 2 ? 0.08 : -0.08)); f.position.copy(p).setY(groundH(BEDC.x, BEDC.z) + 0.06); f.rotation.y = HROT + 0.3 * Math.sin(i * 3); f.userData = { stem, head, lv }; scene.add(f); FLOWERS.push(f); } }

/* ---------- weather (the EP4 upgrade) ---------- */
const WX = makeWeather(THREE, scene, WV, groundH, { skip: [bob, lili, klik, flyHat] });
WX.cloudCenter = HC.clone();
const pud = PUD.map(([x, z, r, s]) => { const p = Hp(x, z); return WX.puddle(p.x, p.z, r, s); });
const rainK = (t) => ss(seg(t, RAIN0, RAIN0 + 2.6)) * (1 - ss(seg(t, RAIN_END0, RAIN_END1)));
const skyK = (t) => ss(seg(t, 2.4, 8.6)) * (1 - ss(seg(t, RAIN_END0 + 1, RAIN_END1 + 4)));
const wetK = (t) => ss(seg(t, RAIN0 + 0.5, RAIN0 + 7)) * (1 - 0.5 * ss(seg(t, RAIN_END1, ENDC)));
pud.forEach((p, i) => (p.kFn = (t) => ss(seg(t, RAIN0 + 2 + i * 0.8, RAIN0 + 12 + i * 1.5)) * (1 - 0.25 * ss(seg(t, RAIN_END1, ENDC + 4)))));
const WX_STREAMS = {};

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
const bobKeys = keyTrack([[0, H_(-0.9, 2.9), H_(0, 6)], [9.4, H_(-0.9, 2.9), null], [10.2, H_(-0.2, 2.6), H_(0, 0)], [11.6, H_(-0.2, 2.6), H_(1.5, 0)], [14.9, H_(0.3, 2.5), null], [16.0, H_(1.52, 0.55), H_(1.82, 0)],
  [19.4, H_(1.52, 0.55), H_(1.82, 0)], [20.2, H_(2.35, 1.75), H_(0, 6)], [31.4, H_(2.35, 1.75), H_(1, 6)], [32.6, H_(1.55, 0.95), H_(3, 1)], [36.4, H_(1.55, 0.95), H_(3, 1)], [37.4, H_(0.3, 3.15), H_(0.9, 2.3)],
  [49.6, H_(0.3, 3.15), H_(0, 6)], [51.2, H_(-1.95, 1.75), H_(-2.25, 0.2)], [CARRY0, H_(-1.95, 1.75), H_(-2.25, 0.2)], [54.8, H_(0.6, 3.05), H_(3, 3.1)], [SWING, H_(0.6, 3.05), H_(3, 3.1)], [56.2, H_(0.65, 3.05), H_(2, 0)],
  [58.4, H_(0.65, 3.05), H_(2, 0)], [59.6, H_(2.55, 2.05), H_(2, 0)], [62.8, H_(2.55, 2.05), H_(2, 0)], [LIFT0 - 0.2, H_(2.05, 1.0), H_(1.5, 1.0)], [70.6, H_(2.05, 1.0), H_(1.5, 1.0)], [71.4, H_(3.4, 0.6), H_(1.8, 1.5)],
  [76.8, H_(3.4, 0.6), H_(0, 6)], [ROLL0, H_(-3.5, 3.85), H_(0, 3.85)], [AWAY0 - 0.2, H_(0.25, 3.85), H_(2, 3.85)], [AWAY0 + 0.6, H_(0.55, 4.1), H_(1.6, 7)], [88.4, H_(1.0, 5.4), H_(1.6, 7)], [89.4, H_(1.1, 5.8), H_(1.6, 7)],
  [BACK0, H_(1.3, 6.1), H_(1.6, 7)], [BACK1, H_(1.4, 2.0), H_(1.8, 1.5)], [96.4, H_(1.45, 2.35), H_(0, 6)], [100.6, H_(1.45, 2.35), H_(0, 6)], [101.8, H_(1.55, 0.55), H_(3, 0.5)], [104.4, H_(1.55, 0.55), H_(3, 0.5)],
  [105.6, H_(1.2, 2.6), H_(1.86, 1.5)], [118.0, H_(1.2, 2.6), H_(1.86, 1.5)], [120.4, H_(0.4, 3.5), H_(0, 9)], [128.6, H_(0.4, 3.5), H_(0, 9)], [129.4, H_(0.45, 3.4), H_(1, 2)], [BJUMP, H_(0.7, 3.15), null],
  [130.4, H_(0.95, 2.95), null], [136.8, H_(0.95, 2.95), H_(0, 6)], [139.6, H_(-0.9, 2.95), H_(-1.6, 2.15)], [150.8, H_(-0.9, 2.95), H_(-1.6, 2.15)], [152.4, H_(1.3, 1.1), H_(1.82, 0)], [154.8, H_(1.3, 1.1), H_(0, 6)]]);
const liliKeys = keyTrack([[0, H_(2.4, 0.45), WB], [9.8, H_(2.4, 0.45), WB], [10.6, H_(2.45, 0.9), H_(0, 3)], [12.6, H_(2.15, 0.35), WB], [13.4, H_(2.15, 0.35), WB], [14.4, H_(0.5, 2.05), null], [15.1, H_(0, 1.55), null],
  [15.9, H_(0, 0.3), null], [21.0, H_(0, 0.3), null], [21.8, H_(0.05, 1.05), H_(1.4, 3.0)], [25.8, H_(0.05, 1.05), H_(1.4, 3.0)], [26.6, H_(0.05, 1.15), H_(0, 6)], [37.0, H_(0.05, 1.15), H_(1, 3)],
  [38.4, H_(0.9, 2.3), H_(2.5, 1.5)], [48.4, H_(0.9, 2.3), H_(2.5, 1.5)], [57.0, H_(0.9, 2.3), H_(2.5, 1.5)], [58.4, H_(2.75, 1.3), H_(1.5, 0)], [LIFT0 - 0.4, H_(2.75, 1.3), H_(1.5, 0)], [LIFT0 + 0.1, H_(2.05, -0.95), H_(1.5, -0.95)], [68.3, H_(2.05, -0.95), H_(1.5, -0.95)], [68.8, H_(2.1, -0.95), H_(3.4, -0.4)],
  [70.4, H_(2.1, -0.95), H_(3.4, -0.4)], [71.6, H_(1.95, 1.75), H_(1.6, 1.3)], [76.0, H_(1.95, 1.75), H_(1.6, 1.3)], [77.0, H_(3.3, 3.4), H_(0, 4)], [90.0, H_(3.3, 3.4), H_(1.5, 6)], [95.6, H_(3.3, 3.4), H_(1.8, 1.5)],
  [96.6, H_(2.85, 2.85), H_(1.86, 1.5)], [118.4, H_(2.85, 2.85), H_(1.86, 1.5)], [120.2, H_(2.0, 3.9), H_(0, 9)], [128.6, H_(2.0, 3.9), H_(0, 9)], [129.0, H_(2.0, 3.9), H_(0.95, 2.95)], [136.6, H_(2.0, 3.9), H_(0.95, 2.95)],
  [FILL0 - 0.4, H_(1.86, 2.05), H_(1.86, 1.5)], [FILL1 + 0.2, H_(1.86, 2.05), H_(1.86, 1.5)], [WATER0 - 0.3, H_(-1.6, 2.7), H_(-1.6, 2.15)], [WATER1 + 0.4, H_(-1.6, 2.7), H_(-1.6, 2.15)], [147.0, H_(-1.3, 3.05), H_(0, 6)],
  [151.6, H_(-1.3, 3.05), H_(0, 6)], [152.6, H_(1.9, 0.7), H_(1.82, 0)], [154.6, H_(2.05, 0.75), H_(0, 6)]]);
const klikKeys = keyTrack([[0, H_(0.95, 3.0), H_(0.95, 5)], [9.6, H_(0.95, 3.0), H_(0.95, 5)], [11.0, H_(0.95, 2.9), H_(0, 6)], [19.8, H_(0.95, 2.9), H_(0, 6)], [37.4, H_(0.95, 2.9), H_(1.5, 1)],
  [49.2, H_(0.95, 2.9), H_(0, 6)], [53.6, H_(1.3, 2.45), H_(0.6, 3.05)], [57.8, H_(1.3, 2.45), H_(0.6, 3.05)], [58.5, H_(2.35, 0.05), H_(1.3, 0.05)], [61.4, H_(2.35, 0.05), H_(1.3, 0.05)], [LIFT0, H_(2.4, 0.05), H_(1.3, 0.05)],
  [70.6, H_(2.4, 0.05), H_(1.3, 0.05)], [71.6, H_(3.0, 1.6), H_(1.6, 1.3)], [76.0, H_(3.0, 1.6), H_(1.6, 1.3)], [77.4, H_(1.35, 2.75), H_(0, 3.5)], [AWAY0 + 0.3, H_(1.35, 2.75), H_(1.6, 6)], [BONK - 0.3, H_(1.6, 7.55), H_(1.6, 5)],
  [BONK + 1.2, H_(1.6, 7.55), H_(1.6, 5)], [BACK0 + 0.2, H_(1.95, 7.3), H_(1.6, 6.8)], [BACK1, H_(2.15, 2.05), H_(1.8, 1.5)], [96.4, H_(2.3, 2.15), H_(0, 6)], [PEEK - 1.2, H_(2.3, 2.15), H_(0, 6)],
  [PEEK - 0.2, H_(2.08, 1.86), H_(1.86, 1.5)], [KFALL, H_(2.08, 1.86), H_(1.86, 1.5)]]);
const klikKeys2 = keyTrack([[KLAND, H_(2.45, 2.25), H_(0, 6)], [118.0, H_(2.45, 2.25), H_(0, 6)], [120.6, H_(2.3, 3.75), H_(0, 9)], [133.6, H_(2.3, 3.75), H_(0.95, 2.95)], [KJUMP, H_(1.8, 3.4), null],
  [135.2, H_(1.3, 3.05), null], [136.6, H_(1.3, 3.05), H_(0, 6)], [139.0, H_(1.3, 3.05), H_(-1.6, 2.15)], [140.6, H_(-0.25, 2.65), H_(-1.6, 2.15)], [150.4, H_(-0.25, 2.65), H_(0, 6)], [152.4, H_(1.95, 1.55), H_(1.82, 0)], [154.6, H_(2.5, 1.2), H_(0, 6)]]);
const arc = (a, b, k, h) => { const p = lerpV(a, b, k); p.y += Math.sin(k * PI) * h; return p; };
const BTOP = () => groundH(BARREL_P.x, BARREL_P.z) + 0.72;
function bobPos(t) { return bobKeys(t); }
function liliPos(t) { return liliKeys(t); }
function klikPos(t) {
  if (t < KFALL) return klikKeys(t);
  if (t < KOUT) { const a = Hy(2.08, 1.86), b = BARREL_P.clone().setY(BTOP() - 0.25); const k = seg(t, KFALL, KFALL + 0.45); const p = arc(a.setY(surfaceY(a)), b, ss(k), 0.45); return { p, face: Hp(1.86, 1.5), y: p.y }; }
  if (t < KLAND) { const a = BARREL_P.clone().setY(BTOP() - 0.25), b = Hy(2.45, 2.25); const k = seg(t, KOUT, KLAND); const p = arc(a, b, k, 0.75); p.y = lerp(a.y, b.y, k) + Math.sin(k * PI) * 0.75; return { p, face: Hp(0, 6), y: p.y }; }
  return klikKeys2(t); }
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
const TB = buildTables(bobPos, 0.42), TL = buildTables(liliPos, 0.55), TK = buildTables(klikPos, 0.32, (t) => true);
const JUMPS = { bob: [[22.0, 0.4, 0.12], [BJUMP, 0.6, 0.35], [131.2, 0.4, 0.14], [UPRIGHT + 0.5, 0.45, 0.15]], lili: [[IDEA, 0.5, 0.18], [146.8, 0.45, 0.14]], klik: [[20.4, 0.35, 0.18], [21.0, 0.35, 0.18], [21.6, 0.35, 0.18], [89.6, 0.4, 0.2], [KJUMP, 0.6, 0.3], [149.4, 0.4, 0.2]] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const poseOf = (who) => (t) => { const fn = who === "bob" ? bobPos : who === "lili" ? liliPos : klikPos, T = who === "bob" ? TB : who === "lili" ? TL : TK; const r = fn(t); const y = r.y !== undefined ? r.y : surfaceY(r.p);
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
const hand = (rig, side) => { const a = (side > 0 ? rig.P.armL || rig.P.clawL : rig.P.armR || rig.P.clawR); const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const hands = (rig) => hand(rig, 1).add(hand(rig, -1)).multiplyScalar(0.5);
const clawTip = (side) => { const a = side > 0 ? RK.P.clawL : RK.P.clawR; return (a.userData.fo || a).localToWorld(V(0, -0.12, 0)); };
const fwdOf = (c) => V(Math.sin(c.rotation.y), 0, Math.cos(c.rotation.y));
const toLocal = (w) => HG.worldToLocal(w.clone());
const HQ = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), HROT);
const gutFinal = () => ({ p: HL(GUT_P.x, GUT_P.y, GUT_P.z), q: HQ.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), GUT_TILT)) });
const barrelLevel = (t) => 0.08 + 0.55 * ss(seg(t, GUT_ON + 1.2, RAIN_END1 + 1)) - 0.08 * ss(seg(t, FILL0, FILL1));
const charTop = (c) => c.position.y + c.userData.height * (c === klik ? 0.8 : 0.98);
/* where falling water lands */
function bottomAt(x, z, t) { let y = groundH(x, z); const q = toH(V(x, 0, z)); if (Math.abs(q.x) < 1.5 && Math.abs(q.z) < 1.3) y = Math.max(y, HY - 0.06);
  if (Math.hypot(x - WB.x, z - WB.z) < 0.3) y = Math.max(y, STOP + (GADGET.visible && Math.hypot(x - GADGET.position.x, z - GADGET.position.z) < 0.13 ? 0.19 : 0));
  for (const c of [bob, lili, klik]) if (Math.hypot(x - c.position.x, z - c.position.z) < (c === klik ? 0.3 : 0.24)) y = Math.max(y, charTop(c));
  if (UMB.visible) { const u = UMB.localToWorld(V(0, 0.4, 0)); if (Math.hypot(x - u.x, z - u.z) < 0.45) y = Math.max(y, u.y); }
  if (BKT.visible && Math.hypot(x - BKT.position.x, z - BKT.position.z) < 0.13) y = Math.max(y, BKT.position.y + 0.24);
  if (BARREL.visible && Math.hypot(x - BARREL.position.x, z - BARREL.position.z) < 0.3) y = Math.max(y, BARREL.position.y + barrelLevel(curT));
  return y; }
let curT = 0;
WX.setSurface((x, z) => bottomAt(x, z, curT));
/* streams: the two eave curtains (the right one stops once the gutter is up), gutter flow, the pour into the barrel, Bob's helmet drips, Klik's drips, tap, watering can */
const eaveLine = (side, z0, z1) => [HL(side * EX, EY, z0), HL(side * EX, EY, z1)];
{ const [a, b] = eaveLine(1, -EZ, EZ); WX_STREAMS.right = WX.stream({ kind: "line", a, b, bottom: (x, z) => bottomAt(x, z, curT), k: (t) => rainK(t) * (t < GUT_ON ? 1 : 0), count: 300, per: 0.42, size: 0.009, stretch: 9 }); }
{ const [a, b] = eaveLine(-1, -EZ, EZ); WX_STREAMS.left = WX.stream({ kind: "line", a, b, bottom: (x, z) => bottomAt(x, z, curT), k: rainK, count: 240, per: 0.42, size: 0.009, stretch: 9 }); }
WX_STREAMS.fall = WX.stream({ kind: "point", a: V(), bottom: (x, z) => bottomAt(x, z, curT), k: (t) => (inW(t, FALLS0 - 0.1, FALLS1) ? 1 : 0), count: 240, per: 0.28, size: 0.012, spread: 0.2, stretch: 8 });
WX_STREAMS.gut = WX.stream({ kind: "path", path: [], k: (t) => (t > GUT_ON ? 1 : 0) * (1 - ss(seg(t, RAIN_END0 + 1, RAIN_END1 + 3))), count: 60, per: 0.9, size: 0.01 });
WX_STREAMS.pour = WX.stream({ kind: "point", a: V(), bottom: (x, z) => bottomAt(x, z, curT), k: (t) => (t > GUT_ON + 0.9 ? 1 : 0) * (1 - ss(seg(t, RAIN_END0 + 2, RAIN_END1 + 4))), count: 90, per: 0.3, size: 0.011, spread: 0.03, stretch: 8 });
WX_STREAMS.bobDrip = WX.stream({ kind: "point", a: V(), bottom: (x, z) => groundH(x, z), k: (t) => (inW(t, FALLS1, 24) || inW(t, BKT_TIP + 0.4, 41) ? 1 - seg(t, t < 30 ? 21 : 38, t < 30 ? 24 : 41) * 0.8 : 0), count: 16, per: 0.6, size: 0.01, spread: 0.3 });
WX_STREAMS.klikDrip = WX.stream({ kind: "point", a: V(), bottom: (x, z) => surfaceY(V(x, 0, z)), k: (t) => (inW(t, KOUT, 118) ? 1 - 0.7 * seg(t, 114, 118) : 0), count: 20, per: 0.6, size: 0.01, spread: 0.32 });
WX_STREAMS.tap = WX.stream({ kind: "point", a: V(), bottom: (x, z) => bottomAt(x, z, curT), k: (t) => (inW(t, FILL0 + 0.3, FILL1) ? 1 : 0), count: 40, per: 0.3, size: 0.009, spread: 0.01, stretch: 7 });
WX_STREAMS.can = WX.stream({ kind: "point", a: V(), bottom: (x, z) => groundH(x, z) + 0.06, k: (t) => (inW(t, WATER0 + 0.3, WATER1) ? 1 : 0), count: 60, per: 0.35, size: 0.008, spread: 0.06, stretch: 6 });

function setProps(t) { curT = t;
  bob.updateMatrixWorld(true); lili.updateMatrixWorld(true); klik.updateMatrixWorld(true); HG.updateMatrixWorld(true);
  /* workbench: gadget + papers; Lili rescues the gadget, Bob the (soaked) papers; back on the dry bench at the end */
  const wbTop = WB.clone().setY(STOP);
  GADGET.position.copy(wbTop).addScaledVector(HZv, 0.06); GADGET.rotation.set(0, HROT - 0.4, 0); GADGET.visible = t < 12.9 || t > 152.0;
  if (inW(t, 12.9, 15.9)) { GADGET.visible = true; GADGET.position.copy(hands(RL).add(V(0, -0.1, 0)).addScaledVector(fwdOf(lili), 0.1)); GADGET.rotation.set(0, lili.rotation.y, 0); }
  PAPERS.forEach((pp, i) => { const base = wbTop.clone().addScaledVector(HXv, -0.12 + 0.07 * i).addScaledVector(HZv, -0.1).add(V(0, 0.004 * i, 0)); pp.visible = t < 24.0 || t > 152.0; pp.rotation.set(-PI / 2, 0, i * 0.5 + HROT);
    if (inW(t, 16.2, 24)) { const hp = hand(RB, i % 2 ? 1 : -1); pp.position.copy(hp).add(V(0, 0.02 * i, 0)); pp.rotation.set(-0.3 - 0.4 * Math.sin(t * 3 + i), RB.P.body ? bob.rotation.y : 0, 0.6 * (i - 1)); pp.scale.set(1, 1, 1); } else { pp.position.copy(base); pp.scale.set(1, 1, 1); } });
  /* bucket: by the steps -> on Bob's head under the waterfall, fills, tips over */
  { const rest = Hy(2.85, 1.25, 0.0); BKT.visible = true; let p = rest, rx = 0, rz = 0; const lv = ss(seg(t, BKT0 + 0.6, BKT_TIP - 0.3));
    if (inW(t, BKT0 - 0.8, BKT0)) p = lerpV(rest, hands(RB).add(V(0, -0.1, 0)), ss(seg(t, BKT0 - 0.8, BKT0)));
    else if (inW(t, BKT0, BKT_TIP)) { const head = bob.position.clone().add(V(0, bob.userData.height * 1.05, 0)); p = lerpV(hands(RB).add(V(0, 0.0, 0)), head, ss(seg(t, BKT0, BKT0 + 0.5))); rz = 0.04 * Math.sin(t * 14) * seg(t, BKT0 + 1.2, BKT_TIP); }
    else if (inW(t, BKT_TIP, 41)) { const head = bob.position.clone().add(V(0, bob.userData.height * 0.86, 0)); const k = ss(seg(t, BKT_TIP, BKT_TIP + 0.25)); p = head.clone().add(V(0, 0.18 * (1 - k), 0)); rx = PI * k; }
    else if (t >= 41 && t < 43) { p = lerpV(bob.position.clone().add(V(0, bob.userData.height * 0.86, 0)), rest, ss(seg(t, 41, 42))); rx = PI * (1 - ss(seg(t, 41, 42))); }
    BKT.position.copy(p); BKT.rotation.set(rx, 0, rz); const wl = t < BKT_TIP ? lv : 0; BKT.userData.water.visible = wl > 0.02 && rx < 0.5; BKT.userData.water.position.y = 0.02 + 0.2 * wl; BKT.userData.water.scale.setScalar(0.85 + 0.15 * wl); }
  /* hooks: tossed up by Klik, snap onto the eave */
  HOOKS.forEach((h, i) => { const fin = HL(EX - 0.05, EY - 0.03, HOOK_Z[i]); const t0 = HOOK(i); let p; const pile = Hy(2.6, -0.35 + 0.12 * i, 0.03);
    if (t < t0 - 0.4) p = pile; else if (t < t0 - 0.1) p = lerpV(pile, clawTip(1), ss(seg(t, t0 - 0.4, t0 - 0.1))); else if (t < t0 + 0.35) p = arc(clawTip(1), fin, seg(t, t0 - 0.1, t0 + 0.35), 0.5); else p = fin;
    h.position.copy(p); h.quaternion.copy(HQ); if (t < t0 + 0.35) h.rotateZ((t0 + 0.35 - t) * 9); });
  /* the gutter: stack -> Bob's shoulder (swings at Klik) -> lifted into the hooks */
  { const stack = Hy(-2.25, 0.2, 0.12); const fin = gutFinal(); let p = stack, q = HQ.clone();
    if (inW(t, CARRY0 - 0.4, LIFT0)) { const sh = bob.position.clone().add(V(0, bob.userData.height * 1.16, 0)); const k = ss(seg(t, CARRY0 - 0.4, CARRY0)); p = lerpV(stack, sh, k);
      q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), bob.rotation.y + PI / 2 + (inW(t, SWING, SWING + 1.0) ? 0.35 * Math.sin((t - SWING) * 6) * (1 - seg(t, SWING, SWING + 1.0)) : 0)); if (t > LIFT0 - 1.2) { const k2 = ss(seg(t, LIFT0 - 1.2, LIFT0)); p = lerpV(p, hands(RB).lerp(hands(RL), 0.5), k2); q.slerp(fin.q, k2); } }
    else if (t >= LIFT0) { const k = eio(seg(t, LIFT0, LIFT1)); const lo = hands(RB).lerp(hands(RL), 0.5); p = lerpV(lo, fin.p, k); if (t < LIFT1) p.y += 0.12 * Math.sin(k * PI); q = fin.q.clone(); if (t > LIFT1 && t < LIFT1 + 0.25) p.y -= 0.02 * bell(t, LIFT1, LIFT1 + 0.25); }
    GUTTER.position.copy(p); GUTTER.quaternion.copy(q); GUTTER.userData.flow.visible = t > GUT_ON && t < RAIN_END1 + 3; GUTTER.userData.flow.material.opacity = 0.85 * (1 - ss(seg(t, RAIN_END0 + 1, RAIN_END1 + 3))); }
  /* downspout: elbow + 3 pipe pieces stacked by Lili, from the gutter's front end down to the barrel */
  { const top = HL(GUT_P.x, PIPE_TOP - 0.05, EZ - 0.12), btm = BARREL_P.clone().setY(BTOP() + 0.08); const L = top.y - btm.y; const dir = btm.clone().sub(top);
    PIPES.forEach((pp, i) => { const t0 = PIPE(i); const c = top.clone().addScaledVector(dir, (i + 0.5) / 3); const st = Hy(2.85, 1.7 + 0.12 * i, 0.05); let p; if (t < t0 - 0.5) p = st; else if (t < t0) p = arc(st, c, seg(t, t0 - 0.5, t0), 0.4); else p = c;
      pp.position.copy(p); pp.scale.set(1, L / 3 + 0.02, 1); pp.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize().negate()); if (t < t0) pp.rotateX((t0 - t) * 5); });
    ELBOW.visible = t > PIPE(0) - 0.6; ELBOW.position.copy(HL(GUT_P.x, PIPE_TOP + 0.02, EZ - 0.06)); ELBOW.quaternion.copy(HQ); ELBOW.rotateY(PI / 2);
    WX_STREAMS.pour.a.copy(btm).add(V(0, -0.06, 0)); }
  /* barrel: rolled in on its side, gets away down the slope, Klik stops it, rolled back, stood up under the spout; then fills */
  { const start = Hy(-2.9, 3.85), A1 = Hy(0.85, 3.85), AW = Hy(1.6, 6.85), fin = BARREL_P.clone().setY(groundH(BARREL_P.x, BARREL_P.z)); let p, q = new THREE.Quaternion(), roll = 0, upright = 0;
    const side = (pos, dirv, r) => { const yaw = Math.atan2(dirv.x, dirv.z); const qq = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), PI / 2)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r)); return qq; };
    if (t < ROLL0) { p = start.clone(); q = side(p, HXv, 0); p.y += 0.3; }
    else if (t < AWAY0) { const k = seg(t, ROLL0, AWAY0); p = lerpV(start, A1, k); p.y = groundH(p.x, p.z) + 0.3; roll = -(k * start.distanceTo(A1)) / 0.3; q = side(p, HXv, roll); }
    else if (t < BONK) { const k = seg(t, AWAY0, BONK); const kk = k * k * (1.6 - 0.6 * k); p = lerpV(A1, AW, kk); p.y = groundH(p.x, p.z) + 0.3; roll = -(A1.distanceTo(V(start.x, A1.y, start.z)) + kk * A1.distanceTo(AW)) / 0.3; const dv = AW.clone().sub(A1).setY(0).normalize(); q = side(p, HXv.clone().lerp(dv, ss(seg(t, AWAY0, AWAY0 + 0.8))).normalize(), roll); }
    else if (t < BACK0) { p = AW.clone(); p.y = groundH(p.x, p.z) + 0.3 + 0.04 * Math.abs(Math.sin((t - BONK) * 14)) * Math.exp(-(t - BONK) * 5); q = side(p, AW.clone().sub(A1).setY(0).normalize(), -40 + 0.1 * Math.sin((t - BONK) * 10) * Math.exp(-(t - BONK) * 3)); }
    else if (t < BACK1) { const k = ss(seg(t, BACK0, BACK1)); const lay = fin.clone().addScaledVector(HXv, 0.35); p = lerpV(AW, lay, k); p.y = groundH(p.x, p.z) + 0.3; q = side(p, AW.clone().sub(A1).setY(0).normalize(), -40 + (k * AW.distanceTo(lay)) / 0.3); }
    else { const k = back(seg(t, UPRIGHT - 0.2, UPRIGHT + 0.3)); const lay = fin.clone().addScaledVector(HXv, 0.35); p = lerpV(lay.setY(groundH(lay.x, lay.z) + 0.3), fin, clamp(k)); upright = k; q = side(p, HXv, -40).slerp(HQ, clamp(k)); }
    BARREL.position.copy(p); if (upright <= 0 && t < BACK1) { const o = V(0, -0.36, 0).applyQuaternion(q); BARREL.position.add(o); } else if (t < UPRIGHT + 0.3) { const o = V(0, -0.36, 0).applyQuaternion(q); BARREL.position.add(o.multiplyScalar(1 - clamp(upright))); }
    BARREL.quaternion.copy(q); const lv = barrelLevel(t); const w = BARREL.userData.water; w.visible = t > UPRIGHT; w.position.y = lv; w.scale.setScalar(0.27 + 0.05 * Math.sin((lv / 0.72) * PI) - 0.01);
    w.position.y += t > KFALL && t < KOUT + 0.6 ? 0.03 * Math.sin((t - KFALL) * 20) : 0; }
  /* imagined gutter + barrel (blueprint blue) while Lili explains */
  { const k = ss(seg(t, GHOST0, GHOST0 + 0.6)) * (1 - ss(seg(t, GHOST1 - 0.5, GHOST1))); GHOST.visible = k > 0.01; ghostM.opacity = 0.85 * k * (0.85 + 0.15 * Math.sin(t * 8));
    if (GHOST.visible) { const f = gutFinal(); GHOST.userData.g.position.copy(f.p); GHOST.userData.g.quaternion.copy(f.q); GHOST.userData.b.position.copy(BARREL_P).setY(groundH(BARREL_P.x, BARREL_P.z)); GHOST.userData.b.quaternion.copy(HQ);
      const top = HL(GUT_P.x, PIPE_TOP, EZ - 0.12), btm = BARREL_P.clone().setY(BTOP() + 0.08); GHOST.userData.p.position.copy(top).lerp(btm, 0.5); GHOST.userData.p.scale.set(1, top.y - btm.y, 1); } }
  /* umbrella: Lili holds it while explaining + while Bob carries; leans against the plinth after */
  { const on = inW(t, 37.6, 58.2); UMB.visible = t > 37.6; if (on) { const hp = hand(RL, 1); UMB.position.copy(hp).add(V(0, -0.12, 0)); UMB.quaternion.setFromAxisAngle(V(0, 1, 0), lili.rotation.y); UMB.rotateX(-0.25); }
    else { UMB.position.copy(Hy(3.3, -1.1, 0.0)); UMB.quaternion.copy(HQ); UMB.rotateZ(1.25); UMB.visible = t > 58.2 && t < RAIN_END1; } }
  /* watering can */
  { const rest = Hy(2.5, 2.05, 0); CAN.visible = t > FILL0 - 3; let p = rest, ry = HROT, tilt = 0;
    if (inW(t, FILL0 - 1.2, 147.2)) { p = hand(RL, 1).add(V(0, -0.2, 0)).addScaledVector(fwdOf(lili), 0.06); ry = lili.rotation.y; if (inW(t, FILL0, FILL1 + 0.2)) { p = BARREL.localToWorld(V(0, 0.0, 0.4)); p.y = groundH(p.x, p.z) + 0.0; ry = HROT; } if (inW(t, WATER0, WATER1)) tilt = 0.7 * ss(seg(t, WATER0, WATER0 + 0.4)) * (1 - ss(seg(t, WATER1 - 0.3, WATER1))); }
    else if (t >= 147.2) p = Hy(-1.0, 2.35, 0);
    CAN.position.copy(p); CAN.rotation.set(0, ry, 0); CAN.rotateX(tilt); CAN.updateMatrixWorld(true); WX_STREAMS.can.a.copy(CAN.localToWorld(CAN.userData.tip.clone())); }
  WX_STREAMS.tap.a.copy(BARREL.localToWorld(V(0, 0.09, 0.345)));
  /* flowers: sprouts, then grow + bloom after the watering */
  FLOWERS.forEach((f, i) => { const g = ss(seg(t, WATER0 + 0.6 + i * 0.25, WATER0 + 1.8 + i * 0.25)); const h = 0.09 + 0.33 * g * (0.85 + 0.3 * hash(i)); f.userData.stem.scale.y = h; f.userData.stem.position.y = h / 2; f.userData.head.position.y = h; f.userData.head.scale.setScalar(Math.max(0.05, back(g) * 1.0));
    f.userData.head.rotation.x = -1.1 * (1 - g) - 0.1 * g + 0.06 * Math.sin(t * 2 + i); f.userData.lv.scale.set(1 + g, 0.25, 0.5 + 0.5 * g); });
  /* streams that follow characters */
  WX_STREAMS.fall.a.copy(HL(EX, EY, toLocal(bob.position).z)); WX_STREAMS.bobDrip.a.copy(bob.position).add(V(0, bob.userData.height * 0.95, 0)); WX_STREAMS.klikDrip.a.copy(klik.position).add(V(0, 0.45, 0));
  { const f = gutFinal(); const back_ = HL(GUT_P.x, GUT_P.y - GUT_R * 0.55, -GUT_L / 2 + 0.1), front = HL(GUT_P.x, GUT_P.y - GUT_R * 0.55 + GUT_TILT * -1.3, GUT_L / 2 - 0.15); WX_STREAMS.gut.path = [back_, front]; }
  /* towel: there in the sun, stays (soaked) */
  TOWEL.visible = t < 49.0;
  /* helmet stays on */
  RB.P.hat.visible = true; flyHat.visible = false;
}

const EX_ = (rig, f, name, k = 1) => { const m = f.mouthOpen || 0, o = rig.expr(name, k, f); if (m > 0.02) o.mouthOpen = clamp(m + (o.mouthOpen - m) * 0.25); return o; };
const XP = EX_;
function place(c, p) { c.position.set(p.x, p.y, p.z); c.rotation.set(0, p.ry || 0, 0); }
const camPos = () => camera.position.clone();
function baseFace(who, t) { const tk = talkF(who, t); const sp = speaking(t); const target = sp && sp !== who ? headPos(who2c[sp]) : camPos(); return { tk, target }; }
function crouchR(rig, k, lean = 0.3) { rig.P.hips.position.y -= 0.07 * k; rig.P.body.rotation.x += lean * k; for (const l of [rig.P.legL, rig.P.legR]) { const u = l.userData; u.th.rotation.x -= 0.6 * k; if (u.sh) u.sh.rotation.x += 1.0 * k; } }
const shiver = (c, t, k) => { c.rotation.z = 0.035 * Math.sin(t * 38) * k; };
const HEAD = (x, z, dy = 1.0) => Hy(x, z, dy);
const UP = () => Hy(0.5, 2.5, 9);
function animBob(t) { const p = bobPose(t); place(bob, p); const sp = TB.spd(t); RB.pose({ t, walk: clamp(sp / 0.9), run: clamp((sp - 1.6) / 1.5), phase: TB.ph(t), jump: jumpK("bob", t) });
  const { tk, target } = baseFace("bob", t); let tg = target; let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t);
  if (t < DROP) { armSet(RB, 1, 2.7 + 0.1 * Math.sin(t * 2), -0.2, 0.3); armSet(RB, -1, 2.7 - 0.1 * Math.sin(t * 2), -0.2, 0.3); f = XP(RB, f, "joy", 0.8); f.open = t < 1.8 ? 0.2 : f.open; tg = UP(); }
  if (inW(t, DROP, 4.8)) { tg = headPos(klik); f = XP(RB, f, "curious", 0.7); }
  if (inW(t, 4.8, 9.2)) { tg = UP(); f = XP(RB, f, "awe", 0.8); }
  if (inW(t, 9.2, 11.2)) { armSet(RB, 1, 2.4, -0.6, 0.5); f = XP(RB, f, "excited", 0.9); tg = t < 10 ? camPos() : headPos(lili); }
  if (inW(t, 14.6, FALLS0)) { f = XP(RB, f, "determined", 0.9); tg = PAPERS[1].position.clone(); }
  if (inW(t, FALLS0, FALLS1 + 0.4)) { f = XP(RB, f, t < 17.4 ? "surprise" : "fear", 1); f.open = t < 17.2 ? 0.1 : f.open; armSet(RB, 1, 0.9, -1.0, 1.4); armSet(RB, -1, 0.9, -1.0, 1.4); shiver(bob, t, t > 17.4 ? 1 : 0); tg = camPos(); const k = bell(t, FALLS0, FALLS0 + 0.25); bob.scale.set(1 + 0.08 * k, 1 - 0.12 * k, 1 + 0.08 * k); } else bob.scale.setScalar(1);
  if (inW(t, 19.6, 25.8)) { f = XP(RB, f, t < 22.4 ? "laugh" : "sad", 0.6); tg = t < 22.4 ? headPos(klik) : headPos(lili); shiver(bob, t, t < 21 ? 0.5 : 0); }
  if (inW(t, 26.4, 31.6)) { tg = HEAD(1.6, 0, 1.4); f = XP(RB, f, "think", 0.8); if (t > 28.4) { armSet(RB, -1, 2.2, -0.6, 1.6); } }
  if (inW(t, 31.6, BKT0)) { armSet(RB, 1, 2.8); armSet(RB, -1, 2.8); f = XP(RB, f, "excited", 1); tg = camPos(); }
  if (inW(t, BKT0 - 0.8, BKT_TIP)) { const k = ss(seg(t, BKT0, BKT0 + 0.5)); armSet(RB, 1, lerp(0.6, 2.9, k), -0.2, 1.2); armSet(RB, -1, lerp(0.6, 2.9, k), -0.2, 1.2); f = XP(RB, f, t < 34.4 ? "joy" : "fear", 0.9); tg = camPos(); if (t > 34.3) { shiver(bob, t, 0.7); bob.position.y -= 0.03 * seg(t, 34.3, BKT_TIP); } }
  if (inW(t, BKT_TIP, 38.6)) { f = XP(RB, f, t < 36.2 ? "surprise" : "embarrassed", 1); f.open = t < 36.0 ? 0.1 : f.open; armSet(RB, 1, 0.4, 0, 0.2); armSet(RB, -1, 0.4, 0, 0.2); tg = camPos(); const k = bell(t, BKT_TIP, BKT_TIP + 0.25); bob.scale.set(1 + 0.1 * k, 1 - 0.14 * k, 1 + 0.1 * k); }
  if (inW(t, 38.6, 49.4)) { tg = t < 43.2 || t > 47.4 ? headPos(lili) : GHOST.visible ? HL(GUT_P.x, GUT_P.y, 0) : headPos(lili); f = XP(RB, f, t > 43.2 && t < 47.4 ? "awe" : "joy", 0.8); if (inW(t, 47.4, 49.4)) { armSet(RB, 1, 2.4, -0.5, 0.4); f = XP(RB, f, "excited", 1); tg = camPos(); } }
  if (inW(t, CARRY0 - 0.6, LIFT0)) { armSet(RB, 1, 2.85, -0.1, 0.9); armSet(RB, -1, 2.85, -0.1, 0.9); f = XP(RB, f, "determined", 0.7); tg = t < SWING ? HEAD(3, 3.1, 0.6) : headPos(klik); if (inW(t, 57.6, 59.0)) { f = XP(RB, f, "embarrassed", 1); tg = headPos(klik); } if (t > LIFT0 - 1.2) { armSet(RB, 1, 2.6, -0.6, 0.6); armSet(RB, -1, 2.6, -0.6, 0.6); } }
  if (inW(t, LIFT0, 70.8)) { const k = eio(seg(t, LIFT0, LIFT1)); armSet(RB, 1, lerp(1.8, 2.95, k), -0.6 + 0.4 * k, 0.6); armSet(RB, -1, lerp(1.8, 2.95, k), -0.6 + 0.4 * k, 0.6); f = XP(RB, f, t < LIFT1 ? "determined" : "joy", 0.9); tg = GUTTER.position.clone(); }
  if (inW(t, 71.4, 76.8)) { tg = PIPES[Math.min(2, Math.max(0, Math.floor((t - 72.2) / 0.8)))].position.clone(); f = XP(RB, f, "awe", 0.6); }
  if (inW(t, 76.8, ROLL0)) { armSet(RB, 1, 2.5, -0.5, 0.5); f = XP(RB, f, "excited", 1); tg = camPos(); }
  if (inW(t, ROLL0, AWAY0)) { crouchR(RB, 0.6, 0.45); armSet(RB, 1, 0.8, -1.3, 0.4); armSet(RB, -1, 0.8, -1.3, 0.4); tg = BARREL.position.clone(); f = XP(RB, f, "determined", 0.8); }
  if (inW(t, AWAY0, BONK + 0.6)) { f = XP(RB, f, "fear", 1); armSet(RB, 1, 1.8, -1.2, 0.3); armSet(RB, -1, 1.8, -1.2, 0.3); tg = BARREL.position.clone(); }
  if (inW(t, BONK + 0.6, BACK0)) { f = XP(RB, f, "relief", 1); tg = headPos(klik); }
  if (inW(t, BACK0, UPRIGHT + 0.3)) { crouchR(RB, 0.5, 0.45); armSet(RB, 1, 0.8, -1.3, 0.4); armSet(RB, -1, 0.8, -1.3, 0.4); tg = BARREL.position.clone(); f = XP(RB, f, "determined", 0.8); }
  if (inW(t, UPRIGHT + 0.3, 98.0)) { armSet(RB, 1, 2.7); armSet(RB, -1, 2.7); f = XP(RB, f, "excited", 1); tg = camPos(); }
  if (inW(t, 98.0, 101.6)) { tg = HL(GUT_P.x, GUT_P.y, 0); f = XP(RB, f, "curious", 0.8); }
  if (inW(t, 101.8, 104.6)) { armSet(RB, 1, 2.8, -0.2, 0.6); armSet(RB, -1, 2.8, -0.2, 0.6); f = XP(RB, f, "excited", 1); tg = t < 102.4 ? HL(EX, EY, 0.6) : camPos(); }
  if (inW(t, 105.6, KFALL)) { tg = t < 107.6 ? headPos(lili) : headPos(klik); f = XP(RB, f, "joy", 0.7); }
  if (inW(t, KFALL, 116.6)) { f = XP(RB, f, t < KLAND ? "surprise" : "laugh", 1); tg = headPos(klik); if (t > 113.6) { RB.P.body.rotation.z = 0.06 * Math.sin(t * 6); armSet(RB, 1, 0.6, -1.2, 1.6); } }
  if (inW(t, 117.6, 128.8)) { tg = t < 124 ? UP() : Hy(-6, -14, 8); f = XP(RB, f, t < 123 ? "curious" : "awe", 0.9); if (inW(t, 125.2, 127.4)) { armSet(RB, -1, 2.4, -0.7, 0.2); f = XP(RB, f, "excited", 1); } }
  if (inW(t, 128.8, BJUMP)) { f = XP(RB, f, "determined", 0.8); f.happy = 0.7; tg = HEAD(0.95, 2.95, 0); crouchR(RB, ss(seg(t, 128.9, BJUMP)) * 0.7, 0.2); }
  if (inW(t, BJUMP, 137)) { f = XP(RB, f, t < 131.4 ? "excited" : "laugh", 1); armSet(RB, 1, 2.6, -0.2, 0.4); armSet(RB, -1, 2.6, -0.2, 0.4); tg = t < 131.6 ? camPos() : t < 134.2 ? headPos(lili) : headPos(klik); if (t > 134.6) { RB.P.body.rotation.z = 0.05 * Math.sin(t * 6); } }
  if (inW(t, 139.6, 146.6)) { tg = t < WATER0 ? headPos(lili) : FLOWERS[3].position.clone().add(V(0, 0.2, 0)); f = XP(RB, f, t < WATER0 + 1.6 ? "curious" : "awe", 0.8); }
  if (inW(t, 146.6, 149.6)) { armSet(RB, -1, 1.8, -0.8, 0.3); f = XP(RB, f, "excited", 1); tg = t < 147.0 ? FLOWERS[3].position.clone() : camPos(); }
  if (inW(t, 149.6, 152.4)) { tg = headPos(klik); f = XP(RB, f, "joy", 0.9); }
  if (inW(t, 152.4, 155.2)) { tg = t < 153.8 ? GADGET.position.clone() : headPos(lili); f = XP(RB, f, "joy", 0.7); }
  if (inW(t, 155.2, ENDC + 0.6)) { armSet(RB, 1, 2.5, -0.5, 0.8); armSet(RB, -1, 2.5, -0.5, 0.8); f = XP(RB, f, t < 157.8 ? "excited" : "laugh", 1); tg = camPos(); }
  if (t > ENDC + 0.6) { waveArm(RB, 1, t); f = XP(RB, f, "joy", 1); tg = camPos(); }
  if (!inW(t, FALLS0, 21) && !inW(t, 34.3, 35.4)) bob.rotation.z = bob.rotation.z || 0;
  const lk = gaze(bob, RB, tg, 1); f.look = f.look || lk; RB.face(f); RB.secondary(t, bobPose); }
function animLili(t) { const p = liliPose(t); place(lili, p); const sp = TL.spd(t); RL.pose({ t, walk: clamp(sp / 0.9), run: clamp((sp - 1.6) / 1.5), phase: TL.ph(t), jump: jumpK("lili", t) });
  const { tk, target } = baseFace("lili", t); let tg = target; let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  if (t < DROP) { crouchR(RL, 0.4, 0.3); const s = Math.sin(t * 9); armSet(RL, 1, 0.6 + 0.1 * s, -1.1, 0.6); armSet(RL, -1, 0.6 - 0.1 * s, -1.2, 0.8 + 0.3 * s); tg = GADGET.position.clone(); f = XP(RL, f, "determined", 0.6); }
  if (inW(t, DROP, 4.8)) { tg = headPos(klik); f = XP(RL, f, "curious", 0.8); }
  if (inW(t, 4.8, 9.6)) { tg = UP(); f = XP(RL, f, "awe", 0.8); }
  if (inW(t, 11.6, 12.9)) { f = XP(RL, f, "fear", 0.9); tg = GADGET.position.clone(); armSet(RL, 1, 0.6, -1.2, 1.4); }
  if (inW(t, 12.9, 15.9)) { armSet(RL, 1, 0.5, -1.2, 0.9); armSet(RL, -1, 0.5, -1.2, 0.9); f = XP(RL, f, "determined", 0.8); }
  if (inW(t, 21.8, 26.4)) { tg = t < 23.4 ? camPos() : HL(EX, EY - 0.6, 0); f = XP(RL, f, "sad", 0.7); armSet(RL, -1, 1.4, -0.6, 0.3); }
  if (inW(t, 26.4, 31.6)) { armSet(RL, -1, 2.5, -0.5, 1.7); f = XP(RL, f, "curious", 1); tg = camPos(); RL.P.head.rotation.z = 0.12 * Math.sin(t * 1.5); }
  if (inW(t, 31.6, BKT_TIP)) { tg = headPos(bob); f = XP(RL, f, t < 34.3 ? "think" : "fear", 0.7); }
  if (inW(t, BKT_TIP, 38.6)) { tg = headPos(bob); f = XP(RL, f, "laugh", 0.8); armSet(RL, -1, 0.6, -1.2, 1.8); }
  if (inW(t, 38.6, IDEA)) { tg = headPos(bob); f = XP(RL, f, "excited", 0.8); }
  if (inW(t, IDEA - 0.2, 42.4)) { armSet(RL, -1, 2.9, 0, 0.2); f = XP(RL, f, "excited", 1); tg = camPos(); }
  if (inW(t, 42.4, 47.4)) { armSet(RL, -1, 1.9 + 0.3 * Math.sin(t * 2), -0.6, 0.2); f = XP(RL, f, "excited", 0.7); tg = t < 43.6 ? camPos() : t < 45.6 ? HL(GUT_P.x, GUT_P.y, 0) : BARREL_P.clone().setY(BTOP()); }
  if (inW(t, 47.4, 52.4)) { tg = t < 50 ? headPos(bob) : headPos(klik); f = XP(RL, f, "joy", 0.8); }
  if (inW(t, 52.4, 58.4)) { tg = t < SWING + 0.6 ? GUTTER.position.clone() : headPos(klik); f = XP(RL, f, t > SWING && t < 57.6 ? "fear" : "joy", 0.7); }
  if (inW(t, 58.4, LIFT0 - 0.5)) { tg = HOOKS[Math.min(2, Math.max(0, Math.floor((t - 58.4) / 1.0)))].position.clone(); f = XP(RL, f, "awe", 0.6); if (inW(t, 62.2, 63.4)) { armSet(RL, -1, 2.4, -0.3, 0.3); f = XP(RL, f, "excited", 1); tg = camPos(); } }
  if (inW(t, LIFT0 - 0.2, 70.8)) { const k = eio(seg(t, LIFT0, LIFT1)); armSet(RL, 1, lerp(1.8, 3.0, k), -0.6 + 0.4 * k, 0.6); armSet(RL, -1, lerp(1.8, 3.0, k), -0.6 + 0.4 * k, 0.6); f = XP(RL, f, t < LIFT1 ? "determined" : "joy", 0.9); tg = t < 68.8 ? GUTTER.position.clone() : camPos(); }
  { for (let i = 0; i < 3; i++) { const t0 = PIPE(i); if (inW(t, t0 - 0.6, t0 + 0.3)) { armSet(RL, 1, 1.6, -0.8, 0.4); armSet(RL, -1, 1.6, -0.8, 0.4); f = XP(RL, f, "determined", 0.8); tg = PIPES[i].position.clone(); } } }
  if (inW(t, 77, 96.4)) { tg = t < AWAY0 ? headPos(bob) : BARREL.position.clone(); f = XP(RL, f, t > AWAY0 && t < BONK + 0.4 ? "fear" : "joy", 0.8); if (inW(t, AWAY0, BONK)) { armSet(RL, 1, 0.5, -1.2, 1.6); armSet(RL, -1, 0.5, -1.2, 1.6); } }
  if (inW(t, 96.4, 99.4)) { f = XP(RL, f, "excited", 0.8); tg = t < 98 ? camPos() : HL(GUT_P.x, GUT_P.y, 0); }
  if (inW(t, 99.4, 107.4)) { tg = t < 104.8 ? HL(GUT_P.x, GUT_P.y, 0.3) : BARREL.position.clone().add(V(0, 0.7, 0)); f = XP(RL, f, "joy", 0.9); if (inW(t, 105.0, 106.8)) tg = camPos(); }
  if (inW(t, 107.4, 117.4)) { tg = headPos(klik); f = XP(RL, f, t < KFALL ? "joy" : t < KLAND ? "surprise" : "laugh", 1); if (t > 113.6) { armSet(RL, 1, 0.6, -1.2, 1.8); armSet(RL, -1, 0.6, -1.2, 1.8); } }
  if (inW(t, 117.6, 128.8)) { tg = t < 124 ? UP() : Hy(-6, -14, 8); f = XP(RL, f, t < 120.4 ? "curious" : "awe", 0.9); if (inW(t, 118.4, 120.2)) { armSet(RL, -1, 2.0, -0.2, 1.5); tg = camPos(); } }
  if (inW(t, 129.6, 137)) { tg = headPos(bob); f = XP(RL, f, t < 130.4 ? "curious" : t < 131.6 ? "surprise" : t < 133.6 ? "angry" : "laugh", t < 133.6 && t > 131.6 ? 0.5 : 1); if (inW(t, 130.4, 131.6)) { armSet(RL, 1, 1.6, -1.3, 1.6); armSet(RL, -1, 1.6, -1.3, 1.6); f.open = 0.1; } }
  if (inW(t, FILL0 - 0.4, FILL1 + 0.2)) { crouchR(RL, 0.5, 0.35); armSet(RL, 1, 0.6, -1.1, 0.4); tg = CAN.position.clone(); f = XP(RL, f, "determined", 0.6); }
  if (inW(t, FILL1 + 0.2, WATER0)) { tg = camPos(); f = XP(RL, f, "joy", 0.9); armSet(RL, 1, 0.8, -1.2, 0.4); }
  if (inW(t, WATER0, WATER1 + 0.4)) { armSet(RL, 1, 1.1, -1.2, 0.3); tg = FLOWERS[2].position.clone().add(V(0, 0.15, 0)); f = XP(RL, f, t < WATER0 + 1.6 ? "joy" : "awe", 0.9); }
  if (inW(t, WATER1 + 0.4, 152.2)) { tg = t < 149.6 ? FLOWERS[3].position.clone().add(V(0, 0.3, 0)) : headPos(klik); f = XP(RL, f, "joy", 1); }
  if (inW(t, 152.2, 155.2)) { tg = t < 153.4 ? camPos() : GADGET.position.clone(); f = XP(RL, f, "joy", 0.9); }
  if (inW(t, 155.2, ENDC + 0.6)) { tg = headPos(bob); f = XP(RL, f, "laugh", 1); armSet(RL, 1, 0.6, -1.2, 1.8); }
  if (t > ENDC + 0.6) { waveArm(RL, -1, t + 0.4); f = XP(RL, f, "joy", 1); tg = camPos(); }
  const lk = gaze(lili, RL, tg, 1); f.look = f.look || lk; RL.face(f); RL.secondary(t, liliPose); }
function animKlik(t) { const p = klikPose(t); place(klik, p); const sp = TK.spd(t); RK.pose({ t, walk: clamp(sp / 0.7), run: clamp((sp - 1.5) / 1.5), phase: TK.ph(t), jump: jumpK("klik", t) });
  const { tk, target } = baseFace("klik", t); let tg = target; let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) };
  /* sunbath: lying on his back on the towel, legs wiggling; flips over when the rain starts */
  const lie = t < 9.6 ? 1 : 1 - ss(seg(t, 9.6, 10.4)); if (lie > 0) { klik.rotateZ(PI * 0.92 * lie); klik.position.y += 0.36 * lie; clawUp(1, 0.5 + 0.2 * Math.sin(t * 2)); clawUp(-1, 0.5 + 0.2 * Math.sin(t * 2 + 1)); f = XP(RK, f, t < DROP ? "joy" : "surprise", 1); f.open = t < DROP ? 0.15 : f.open; tg = t < DROP ? UP() : camPos(); if (t > DROP && t < 3.4) { const k = bell(t, DROP, DROP + 0.25); klik.scale.set(1 + 0.08 * k, 1 - 0.1 * k, 1 + 0.08 * k); } else klik.scale.setScalar(1); }
  if (inW(t, 3.6, 5.0)) { f = XP(RK, f, "angry", 0.6); tg = UP(); }
  if (inW(t, 5.0, 9.6)) { tg = UP(); f = XP(RK, f, "surprise", 0.8); }
  if (inW(t, 10.4, 19.8)) { tg = t < 16 ? headPos(lili) : headPos(bob); f = XP(RK, f, "curious", 0.7); if (t > 17.5) f = XP(RK, f, "laugh", 0.8); }
  if (inW(t, 19.8, 22.4)) { const c = Math.sin(t * 10); clawUp(1, 0.8 + 0.2 * c); clawUp(-1, 0.8 - 0.2 * c); f = XP(RK, f, "excited", 1); tg = camPos(); }
  if (inW(t, 22.6, 31.6)) { tg = t < 26.4 ? headPos(lili) : camPos(); f = XP(RK, f, "think", 0.6); }
  if (inW(t, 31.6, BKT_TIP)) { tg = headPos(bob); f = XP(RK, f, "curious", 0.8); }
  if (inW(t, BKT_TIP, 38.6)) { f = XP(RK, f, "laugh", 1); tg = headPos(bob); clawUp(1, 0.9 + 0.1 * Math.sin(t * 12)); clawUp(-1, 0.9 - 0.1 * Math.sin(t * 12)); }
  if (inW(t, 38.6, 49.6)) { tg = t < 43.4 || t > 47.4 ? headPos(lili) : GHOST.visible ? BARREL_P.clone().setY(BTOP()) : headPos(lili); f = XP(RK, f, "awe", 0.7); }
  if (inW(t, 49.8, 52.4)) { const c = Math.sin(t * 12); clawUp(1, 0.9 + 0.1 * c, 0.3 * c); clawUp(-1, 0.9 - 0.1 * c, -0.3 * c); f = XP(RK, f, "excited", 1); tg = camPos(); }
  if (inW(t, 53.6, 58.4)) { tg = GUTTER.position.clone(); f = XP(RK, f, t > SWING && t < 57.6 ? "fear" : "curious", 1); if (inW(t, SWING, SWING + 0.9)) { const k = bell(t, SWING, SWING + 0.9); klik.position.y -= 0.12 * k; klik.scale.set(1 + 0.1 * k, 1 - 0.25 * k, 1 + 0.1 * k); clawSet(1, -0.3, 1.6, -0.6); clawSet(-1, -0.3, 1.6, -0.6); } else if (t < 58.4) klik.scale.setScalar(1); if (inW(t, 55.6, 57.6)) { tg = headPos(bob); f = XP(RK, f, "angry", 0.5); } }
  { for (let i = 0; i < 3; i++) { const t0 = HOOK(i); if (inW(t, t0 - 0.45, t0 + 0.35)) { const k = t < t0 - 0.1 ? ss(seg(t, t0 - 0.45, t0 - 0.1)) : 1; clawUp(1, lerp(0.3, 1.0, t < t0 - 0.1 ? k * 0.4 : 1), -0.9 * (t < t0 - 0.1 ? k : 0)); f = XP(RK, f, "determined", 1); tg = HOOKS[i].position.clone(); } } }
  if (inW(t, LIFT0 - 0.3, 70.8)) { const k = eio(seg(t, LIFT0, LIFT1)); clawUp(1, lerp(0.6, 1, k)); clawUp(-1, lerp(0.6, 1, k)); f = XP(RK, f, "determined", 0.9); tg = GUTTER.position.clone(); }
  if (inW(t, 71.6, 76.0)) { const i = Math.min(2, Math.max(0, Math.floor((t - 71.9) / 0.8))); clawUp(1, 0.7, -0.4); f = XP(RK, f, "joy", 0.7); tg = PIPES[i].position.clone(); }
  if (inW(t, 77.4, AWAY0)) { tg = BARREL.position.clone(); f = XP(RK, f, "curious", 0.7); }
  if (inW(t, AWAY0, BONK)) { f = XP(RK, f, "determined", 1); f.angry = 0.3; tg = BARREL.position.clone(); clawUp(1, 0.6, -0.5); }
  if (inW(t, BONK - 0.25, BONK + 0.3)) { clawUp(1, 0.5, -1.2 * bell(t, BONK - 0.25, BONK + 0.3)); }
  if (inW(t, BONK + 0.3, BACK0)) { clawUp(1, 1); clawUp(-1, 1); f = XP(RK, f, "excited", 1); tg = camPos(); }
  if (inW(t, BACK0, UPRIGHT + 0.3)) { clawUp(1, 0.45, -0.7); clawUp(-1, 0.45, -0.7); f = XP(RK, f, "determined", 0.9); tg = BARREL.position.clone(); }
  if (inW(t, UPRIGHT + 0.3, 98.2)) { clawUp(1, 1); clawUp(-1, 1); f = XP(RK, f, "excited", 1); tg = camPos(); }
  if (inW(t, 98.2, PEEK - 1.2)) { tg = HL(GUT_P.x, GUT_P.y, 0.4); f = XP(RK, f, "awe", 0.8); }
  if (inW(t, PEEK - 0.2, KFALL)) { tg = BARREL.position.clone().add(V(0, barrelLevel(t), 0)); f = XP(RK, f, "joy", 1); f.wide = 1; klik.rotateX(0.35 * ss(seg(t, PEEK, PEEK + 0.6))); klik.position.y += 0.2 * ss(seg(t, PEEK - 0.2, PEEK + 0.3)); clawUp(1, 0.8); clawUp(-1, 0.8); if (t > 109.8) klik.rotateX(0.5 * ss(seg(t, 109.8, KFALL))); }
  if (inW(t, KFALL, KOUT)) { klik.rotateX(PI * 0.8 * ss(seg(t, KFALL, KFALL + 0.4))); f = XP(RK, f, "surprise", 1); klik.visible = t < KFALL + 0.42; } else klik.visible = true;
  if (inW(t, KOUT, KLAND)) { f = XP(RK, f, "surprise", 1); clawUp(1, 1); clawUp(-1, 1); }
  if (inW(t, KLAND, 117.6)) { f = XP(RK, f, t < 114.6 ? "embarrassed" : "laugh", 1); f.open = t < 113.6 ? 0.5 : f.open; tg = t < 114.6 ? camPos() : headPos(bob); shiver(klik, t, t < 113.6 ? 0.6 : 0); }
  if (inW(t, 117.6, 128.8)) { tg = t < 124 ? UP() : Hy(-6, -14, 8); f = XP(RK, f, t < 123 ? "curious" : "awe", 0.9); }
  if (inW(t, 129.6, 133.6)) { tg = headPos(bob); f = XP(RK, f, t < 130.4 ? "curious" : "laugh", 1); }
  if (inW(t, 133.6, 137)) { clawUp(1, 1); clawUp(-1, 1); f = XP(RK, f, "excited", 1); tg = t < KJUMP + 0.8 ? camPos() : headPos(bob); }
  if (inW(t, 139.0, 148.8)) { tg = FLOWERS[2].position.clone().add(V(0, 0.2, 0)); f = XP(RK, f, t < WATER0 + 1.6 ? "curious" : "awe", 0.9); }
  if (inW(t, 148.8, 152.2)) { clawUp(1, 1); clawUp(-1, 1); RK.P.clawL.rotation.z = 0.4 * Math.sin(t * 10); f = XP(RK, f, "excited", 1); tg = camPos(); }
  if (inW(t, 152.4, 155.2)) { tg = headPos(lili); f = XP(RK, f, "joy", 0.8); }
  if (inW(t, 155.2, ENDC + 0.6)) { f = XP(RK, f, "laugh", 1); tg = headPos(bob); }
  if (t > ENDC + 0.6) { clawUp(1, 1); RK.P.clawL.rotation.z = 0.5 * Math.sin(t * 11); f = XP(RK, f, "joy", 1); tg = camPos(); }
  const lk = gaze(klik, RK, tg, 1); f.look = f.look || lk; RK.face(f); RK.secondary(t, klikPose); }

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
let confettiAt = [ENDC - 0.4]; let confettiCenter = [Hp(0.6, 2.8)];
const gp = (x, z, dy = 0) => Hy(x, z, dy);
burst(DROP, gp(0.95, 3.0, 0.42), "#cfe6ff", 10, 1.0, 0.02, 0.4, 1.4, 4);
burst(FALLS0, gp(1.52, 0.55, 1.0), "#cfe6ff", 40, 2.0, 0.03, 0.6, 1.2, 4);
burst(BKT_TIP + 0.1, gp(1.55, 0.95, 1.0), "#cfe6ff", 60, 2.2, 0.035, 0.7, 1.0, 4); burst(BKT_TIP + 0.15, gp(1.55, 0.95, 0.05), "#ffffff", 30, 1.6, 0.03, 0.5, 0.6, 4);
for (const t0 of [20.4, 21.0, 21.6].map((x) => x + 0.35)) burst(t0, gp(0.95, 2.9, 0.04), "#cfe6ff", 30, 1.8, 0.03, 0.55, 1.4, 4);
burst(IDEA, gp(0.9, 2.3, 1.4), "#ffe86a", 20, 1.2, 0.03, 0.6, 1.0, 1);
for (let i = 0; i < 3; i++) burst(HOOK(i) + 0.35, HG.localToWorld(V(EX - 0.05, EY - 0.03, HOOK_Z[i])), "#ffe86a", 10, 1.0, 0.025, 0.4, 1.0, 2);
burst(LIFT1, HG.localToWorld(V(EX, EY - 0.1, 0)), "#ffe86a", 24, 1.4, 0.03, 0.6, 1.0, 2);
for (let i = 0; i < 3; i++) burst(PIPE(i), HG.localToWorld(V(EX, EY - 0.3 - 0.3 * i, EZ - 0.12)), "#ffffff", 10, 1.0, 0.02, 0.4, 1.0, 2);
burst(BONK, gp(1.6, 6.6, 0.4), "#ffe86a", 26, 1.8, 0.035, 0.6, 1.0, 2);
burst(UPRIGHT + 0.2, BARREL_P.clone().setY(groundH(BARREL_P.x, BARREL_P.z) + 0.05), "#d8c8a0", 18, 1.4, 0.04, 0.5, 0.4, 2);
burst(GUT_ON + 1.0, BARREL_P.clone().setY(groundH(BARREL_P.x, BARREL_P.z) + 0.75), "#cfe6ff", 16, 1.0, 0.02, 0.5, 1.0, 4);
burst(KFALL + 0.45, BARREL_P.clone().setY(groundH(BARREL_P.x, BARREL_P.z) + 0.75), "#cfe6ff", 70, 2.4, 0.035, 0.8, 1.4, 4); burst(KOUT, BARREL_P.clone().setY(groundH(BARREL_P.x, BARREL_P.z) + 0.75), "#cfe6ff", 50, 2.0, 0.03, 0.7, 1.4, 4);
burst(BJUMP + 0.62, gp(0.95, 2.95, 0.04), "#cfe6ff", 90, 2.8, 0.035, 0.8, 1.5, 4); burst(BJUMP + 0.64, gp(0.95, 2.95, 0.04), "#ffffff", 40, 2.2, 0.03, 0.6, 1.2, 4);
burst(KJUMP + 0.62, gp(1.3, 3.05, 0.04), "#cfe6ff", 60, 2.2, 0.03, 0.7, 1.4, 4);
for (let i = 0; i < 6; i++) burst(WATER0 + 1.8 + i * 0.25, FLOWERS[i].position.clone().add(V(0, 0.4, 0)), i % 2 ? "#ffe86a" : "#ff9ac8", 10, 1.0, 0.025, 0.6, 1.0, 1);
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { if (who === "bob" && t0 === BJUMP) return; if (who === "klik" && (t0 === KJUMP || t0 < 22)) return; const P = poseOf(who)(t0 + d); burst(t0 + d, V(P.x, P.y + 0.03, P.z), t0 > RAIN0 && t0 < 125 ? "#cfe6ff" : "#e3d6b4", 10, 0.9, 0.03, 0.5, 0.35, 2); });

/* ---------- camera ---------- */
const C = (pos, look, fov = 34) => ({ pos, look, fov });
const pose3 = (c, dy = 0.55) => c.position.clone().add(V(0, dy, 0));
const mid = (...cs) => cs.reduce((a, c) => a.add(c.position), V()).multiplyScalar(1 / cs.length);
function trackBehind(target, dir, back, up, side, lookUp = 0.5, fov = 36) { const s = V(-dir.z, 0, dir.x); return C(target.clone().addScaledVector(dir, -back).addScaledVector(s, side).add(V(0, up, 0)), target.clone().add(V(0, lookUp, 0)), fov); }
const CH = (x, z, dy, lx, lz, ldy, fov = 34) => C(Hy(x, z, dy), Hy(lx, lz, ldy), fov);
const _ray = new THREE.Raycaster();
const FZ = (who, d, ang, h, lh, fov = 32) => (u, t0__) => { const o = who2c[who], c = o.position, f = fwdOf(o), tgt = c.clone().add(V(0, lh, 0));
  const occ = [HG, STUMP, BARREL, GUTTER, UMB, ...PIPES, ELBOW, ...Object.values(who2c).filter((x) => x !== o)]; let best = null;
  for (const a of [0.35, -0.35, 0.9, -0.9, 1.4, -1.4, 0.0]) { const ca = Math.cos(a), sa = Math.sin(a); const dir = V(f.x * ca + f.z * sa, 0, f.z * ca - f.x * sa);
    const p = c.clone().addScaledVector(dir, d).add(V(0, h + 0.1, 0)); p.y = Math.max(p.y, groundH(p.x, p.z) + 0.25); { const hc = Hy(0, 0, 0); if (Math.hypot(p.x - hc.x, p.z - hc.z) < 3.6) p.y = Math.max(p.y, HY + 0.5); }
    const hit = (from) => { const w = p.clone().sub(from); const l = w.length(); _ray.set(from, w.normalize()); _ray.far = l; return _ray.intersectObjects(occ, true).some((x) => { for (let q = x.object; q; q = q.parent) if (!q.visible) return false; return !(x.object.material && x.object.material.transparent && x.object.material.opacity < 0.5); }); };
    const fg = () => { const ax = tgt.clone().sub(p); const dT = ax.length(); ax.normalize(); return Object.values(who2c).some((x) => { if (x === o) return false; for (const yy of [0.25, 0.6]) { const w = x.position.clone().add(V(0, yy, 0)).sub(p); const dw = w.length(); if (dw < dT + 0.3 && w.normalize().dot(ax) > Math.cos((fov * 0.75) * PI / 180)) return true; } return false; }); };
    if (!hit(tgt) && !hit(c.clone().add(V(0, lh * 0.45, 0))) && !fg()) { best = p; break; } }
  if (!best) best = c.clone().addScaledVector(HZv, d + 1.2).add(V(0, h + 0.5, 0));
  return C(best, tgt, fov); };
const SHOTS = [
  [0, (u) => CH(0.6, 6.6 - u * 0.06, 1.3, 0.6, 1.8, 0.5, 40)],
  [2.6, () => CH(1.6, 4.5, 1.0, 0.95, 3.0, 0.3, 32)],
  [4.4, (u) => CH(0.6, 5.2, 0.8, 0.6 - u * 0.1, 2.0, 2.6 + u * 0.5, 44)],
  [8.8, (u) => CH(0.9, 6.6 - u * 0.1, 1.3, 1.0, 1.6, 0.7, 40)],
  [11.6, FZ("lili", 1.8, 0.0, 0.7, 0.6, 34)],
  [14.4, () => CH(3.4, 2.2, 1.2, 1.6, 0.4, 0.8, 38)],
  [17.4, FZ("bob", 1.6, 0.2, 0.55, 0.55, 32)],
  [20.0, FZ("klik", 1.5, 0.0, 0.45, 0.35, 32)],
  [22.4, () => CH(1.3, 3.4, 1.0, 0.1, 1.1, 0.9, 34)],
  [24.0, () => CH(3.4, 1.0, 0.9, 1.8, 0.0, 0.8, 34)],
  [26.2, FZ("lili", 1.7, 0.0, 0.7, 0.6, 32)],
  [28.4, (u) => CH(3.9, 1.5, 1.1 + u * 0.05, 1.7, 0.0, 1.0, 40)],
  [31.6, () => CH(3.3, 2.5, 0.9, 1.55, 0.95, 0.75, 32)],
  [33.2, () => CH(3.0, 2.0, 1.0, 1.55, 0.95, 0.9, 36)],
  [36.2, FZ("klik", 1.5, 0.0, 0.45, 0.35, 32)],
  [38.6, FZ("lili", 1.9, 0.0, 0.75, 0.6, 32)],
  [43.2, () => CH(4.2, 3.4, 1.2, 1.6, 0.6, 0.9, 40)],
  [47.4, FZ("bob", 1.9, 0.0, 0.55, 0.55, 32)],
  [50.0, FZ("klik", 1.5, 0.0, 0.45, 0.35, 32)],
  [52.4, (u) => CH(-0.6, 5.4, 1.2, -1.4 + u * 0.7, 2.2 + u * 0.3, 0.7, 40)],
  [55.0, () => CH(1.2, 4.6, 0.8, 1.0, 2.8, 0.55, 34)],
  [57.6, FZ("bob", 1.9, 0.0, 0.55, 0.55, 32)],
  [58.6, () => CH(4.4, 3.4, 2.7, 1.7, 0.0, 1.1, 40)],
  [62.2, FZ("lili", 1.8, 0.0, 0.7, 0.6, 32)],
  [63.4, () => CH(4.6, 3.2, 2.6, 1.8, 0.0, 1.0, 42)],
  [68.6, () => CH(3.7, -0.5, 1.0, 2.1, -0.95, 0.8, 34)],
  [71.8, () => CH(2.6, 3.8, 1.2, 1.75, 1.3, 0.9, 40)],
  [76.6, FZ("bob", 1.9, 0.0, 0.55, 0.55, 32)],
  [78.4, (u) => CH(-1.0, 7.6, 1.4, -1.8 + u * 0.6, 3.8, 0.4, 40)],
  [83.2, (u) => CH(3.2, 4.4, 1.0, 1.2 + u * 0.08, 4.5 + u * 0.4, 0.4, 42)],
  [88.4, () => CH(3.3, 6.4, 0.8, 1.6, 7.1, 0.35, 36)],
  [90.6, () => C(BARREL.position.clone().addScaledVector(HXv, 1.1).addScaledVector(HZv, -2.5).add(V(0, 1.1, 0)), BARREL.position.clone().add(V(0, 0.3, 0)).addScaledVector(HZv, 0.5), 40)],
  [95.4, () => CH(1.0, 5.2, 1.3, 2.1, 1.9, 0.5, 40)],
  [96.6, () => CH(4.0, 0.9, 1.2, 1.9, 1.7, 0.7, 38)],
  [99.4, (u) => CH(4.6, 0.2, 1.6, 1.6, 0.5 + u * 0.15, 1.1 - u * 0.06, 42)],
  [102.2, FZ("bob", 1.8, 0.0, 0.6, 0.55, 34)],
  [104.8, FZ("lili", 1.8, 0.0, 0.7, 0.6, 32)],
  [107.2, () => CH(3.6, 0.6, 1.0, 1.95, 1.65, 0.55, 36)],
  [112.4, FZ("klik", 1.5, 0.0, 0.45, 0.35, 32)],
  [114.6, () => CH(2.4, 4.4, 1.0, 2.1, 2.1, 0.6, 36)],
  [118.2, FZ("lili", 1.8, 0.0, 0.7, 0.6, 32)],
  [120.4, (u) => CH(0.6, 8.6 + u * 0.15, 1.4, 0.2, 0, 2.2 + u * 0.05, 46)],
  [128.6, () => CH(-0.8, 4.8, 1.5, 1.2, 3.2, 0.25, 40)],
  [133.2, FZ("bob", 1.8, 0.0, 0.55, 0.55, 32)],
  [134.0, () => CH(-0.6, 5.0, 1.5, 1.4, 3.3, 0.25, 40)],
  [137.0, () => CH(3.2, 1.2, 0.9, 1.9, 1.75, 0.45, 36)],
  [139.6, FZ("lili", 1.8, 0.0, 0.7, 0.6, 32)],
  [142.6, () => CH(-3.6, 2.9, 1.0, -1.3, 2.5, 0.35, 38)],
  [146.8, FZ("bob", 1.8, 0.0, 0.55, 0.55, 32)],
  [148.8, FZ("klik", 1.5, 0.0, 0.45, 0.35, 32)],
  [151.6, () => CH(3.6, 4.2, 1.3, 1.4, 0.9, 0.6, 40)],
  [155.2, () => CH(-0.1, 4.3, 1.4, 1.35, 1.1, 0.8, 28)],
  [ENDC - 0.6, (u) => CH(0.8, 7.4 + u * 0.35, 1.4 + u * 0.08, 0.4, 0, 1.6, 46)],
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
const IDEAS = [IDEA];
function overlay(t) { const g = g2, s = W / 1920;
  if (t > LOGO0 && t < 8.8) { g.save(); g.globalAlpha = seg(t, 6.2, 6.6) * (1 - seg(t, 8.1, 8.6)); text(g, "Episode 4:  Drip, Drop!", W / 2, H * 0.68, 60 * s, "#8fd0ff", { sc: back(seg(t, 6.2, 6.6)) }); g.restore(); }
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(DROP, "PLINK!", Hy(0.95, 3.0, 1.0), "#8fd0ff", 0.1, 90);
  pop(FALLS0, "SPLOOSH!", Hy(1.52, 0.55, 1.7), "#8fd0ff", -0.1, 110);
  pop(BKT_TIP + 0.05, "SPLASH!", Hy(1.55, 0.95, 1.6), "#8fd0ff", 0.1, 110);
  pop(BONK, "BONK!", Hy(1.6, 6.6, 1.0), "#ffc83a", -0.12, 100);
  pop(KFALL + 0.45, "SPLASH!", BARREL_P.clone().setY(BTOP() + 0.9), "#8fd0ff", -0.1, 110);
  pop(BJUMP + 0.62, "SPLOSH!", Hy(0.95, 2.95, 1.2), "#8fd0ff", 0.1, 110);
  if (t > 28.4 && t < 31.6) { g.save(); g.globalAlpha = seg(t, 28.4, 28.8) * (1 - seg(t, 31.2, 31.6)); text(g, "?", W * 0.82, H * 0.3, 160 * s, "#ffc83a", { sc: 1 + 0.06 * Math.sin(t * 5) }); g.restore(); }
  IDEAS.forEach((t0) => { if (t > t0 - 0.1 && t < t0 + 2.0) { const sp = toScreen(lili.position.clone().add(V(0, 1.35, 0))); const a = 1 - seg(t, t0 + 1.6, t0 + 2.0), sc = back(seg(t, t0 - 0.1, t0 + 0.35)) * s; g.save(); g.globalAlpha = a; g.translate(clamp(sp.x, 200 * s, W - 200 * s), Math.max(140 * s, sp.y)); g.scale(sc, sc);
    for (let i = 0; i < 10; i++) { const an = (i / 10) * PI * 2 + t; g.strokeStyle = "#ffe86a"; g.lineWidth = 8; g.beginPath(); g.moveTo(Math.cos(an) * 80, Math.sin(an) * 80); g.lineTo(Math.cos(an) * 110, Math.sin(an) * 110); g.stroke(); }
    g.fillStyle = "#ffe86a"; g.strokeStyle = "#2a1a3a"; g.lineWidth = 8; g.beginPath(); g.arc(0, -10, 58, 0, PI * 2); g.fill(); g.stroke(); g.fillStyle = "#b8b8c8"; rr(g, -28, 46, 56, 34, 8); g.fill(); g.stroke(); g.restore(); } });
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "See you next time!", W / 2, H * 0.64, 76 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "The rain barrel stays at Lili's workshop!", W / 2, H * 0.75, 48 * s, "#8fd0ff"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
WX.collectWet();
Promise.all([fetch("../voicesp4.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

function renderAt(t) {
  const sh = shot(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  animBob(t); animLili(t); animKlik(t); setProps(t); WV.update(t); setParticles(t);
  { const s2 = shot(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); }
  pud.forEach((p) => (p.kOwn = p.kFn(t)));
  WX.rainbow.position.copy(Hp(-4, -26)).setY(HY - 3); WX.rainbow.rotation.set(0, HROT, 0);
  WX.update(t, { rain: rainK(t), wet: wetK(t), sky: skyK(t), rainbow: ss(seg(t, RBOW0, RBOW0 + 3)) }, camera, sh.look);
  const far = sh.pos.distanceTo(sh.look) > 25; WV.focus(far ? sh.look.clone() : sh.look); WV.sun.shadow.camera.left = WV.sun.shadow.camera.bottom = far ? -40 : -9; WV.sun.shadow.camera.right = WV.sun.shadow.camera.top = far ? 40 : 9; WV.sun.shadow.camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  const LT = t > LOGO0 && t < 8.8;
  if (LOGO && (LT || t > ENDC)) { const lt = LT ? t - LOGO0 : t - ENDC; const a = LT ? 1 - ss(seg(t, 8.0, 8.6)) : 1; LOGO.update(lt, a, t > ENDC ? seg(t, ENDC, ENDC + 0.5) : 0.25 * Math.min(seg(t, LOGO0, LOGO0 + 0.4), 1 - seg(t, 8.0, 8.6))); LOGO.camera.aspect = W / H; LOGO.camera.updateProjectionMatrix();
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(LOGO.scene, LOGO.camera); renderer.autoClear = true; }
  const rk = rainK(t), sk = skyK(t);
  g2.filter = `saturate(${(1.12 - 0.22 * sk).toFixed(3)}) contrast(1.05) brightness(${(1 - 0.06 * sk).toFixed(3)})`; g2.drawImage(renderer.domElement, 0, 0); g2.filter = "none";
  if (sk > 0.01) { g2.fillStyle = `rgba(70,90,120,${(0.1 * sk).toFixed(3)})`; g2.fillRect(0, 0, W, H); }
  const vg = g2.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, H * 1.05); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, `rgba(20,10,40,${(0.25 + 0.12 * sk).toFixed(3)})`); g2.fillStyle = vg; g2.fillRect(0, 0, W, H);
  overlay(t);
}
window.renderAt = renderAt; window.DUR = DUR;
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
