/* HAPPYHOP FRIENDS — Episode 8 "Bob's Cozy Burrow" (landscape 1920x1080, 30 fps, ~3 min)
   Bob helps everyone all day and is too tired to dig his own burrow, so the friends secretly build it for him. Upgrade: cine.js (camera moves + depth of field). */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeLili, makeKlik, makeBob, makePip, blinkAt, saccade } from "./chars.js";
import { makeValley, makeProps, groundH, groundRaw, WATER_Y } from "./valley.js";
import { makeHouseKit, cottage } from "./house.js";
import { makeNight } from "./night.js";
import { makeWind } from "./wind.js";
import { makeCine } from "./cine.js";
import { VO } from "./p8_vo.mjs";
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
/* ---------- EP8: Bob helps everyone all day; the friends secretly build him a cozy burrow ---------- */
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
const LOGO0 = 5.6, TANG0 = 36.4, TANG1 = 40.6, PEB = 51.4, DIG0 = 81.6, DIG1 = 87.4, MOSS1 = 92.0, FR = 93.6, DR = 94.2, WN = 94.8, LP = 95.6, SG = [98.7, 99.5, 100.3], POTS = 101.2, MATT = 101.6, CHIM = 102.0,
  SURP = 113.6, OPEN = 125.4, CLOSE = 147.0, ENDC = 156.0;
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


/* ---------- EP8 NEW: Bob's burrow in a grassy mound behind the house (opening, door, window, lamp, sign, cozy room inside) ---------- */
const CINE = makeCine(THREE, renderer, W, H);
const MC = Hp(1.0, -4.6), MR = 1.4, MSY = 0.8;
K.clearArea(scene, MC, 2.2, KEEP); for (let x = -0.8; x < 2.8; x += 0.6) K.clearArea(scene, Hp(x, -6.4), 0.8, KEEP);
const MOUND = new THREE.Group(); MOUND.position.copy(MC).setY(groundH(MC.x, MC.z) - 0.04); MOUND.rotation.y = HROT; scene.add(MOUND);
const DOORW = 0.4, DOORY = 0.42; const inDoor = (x, y, z) => z < 0 && Math.abs(x) < DOORW && y < DOORY + Math.sqrt(Math.max(0, DOORW * DOORW - x * x));
const grassMoundT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#5aa83a"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { g.strokeStyle = hash(i) > 0.5 ? "rgba(140,210,90,0.5)" : "rgba(40,110,30,0.45)"; const x = hash(i * 3.1) * 256, y = hash(i * 7.3) * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hash(i * 9) - 0.5) * 4, y - 7); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 2); return t; })();
const dirtT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#8a6440"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${hash(i) > 0.5 ? "60,40,22" : "170,130,90"},${0.25 + 0.3 * hash(i * 3)})`; g.beginPath(); g.arc(hash(i * 5) * 256, hash(i * 7) * 256, 1 + 4 * hash(i * 11), 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); return t; })();
/* split a half-sphere into the body (with a door-shaped gap) and the plug that fills the gap until Klik digs it out */
const [MBODY_G, MPLUG_G] = (() => { const g = new THREE.SphereGeometry(MR, 72, 28, 0, PI * 2, 0, PI / 2).toNonIndexed(); g.scale(1, MSY, 1); const P = g.attributes.position, UV = g.attributes.uv; const body = [], plug = [], bu = [], pu = [];
  for (let i = 0; i < P.count; i += 3) { let cx = 0, cy = 0, cz = 0; for (let k = 0; k < 3; k++) { cx += P.getX(i + k) / 3; cy += P.getY(i + k) / 3; cz += P.getZ(i + k) / 3; } const dst = inDoor(cx, cy, cz) ? plug : body, du = dst === plug ? pu : bu;
    for (let k = 0; k < 3; k++) { dst.push(P.getX(i + k), P.getY(i + k), P.getZ(i + k)); du.push(UV.getX(i + k), UV.getY(i + k)); } }
  const mk = (a, u) => { const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(a, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); q.computeVertexNormals(); return q; }; return [mk(body, bu), mk(plug, pu)]; })();
const moundOut = new THREE.Mesh(MBODY_G, mat("#ffffff", 0.9, 0, { map: grassMoundT })); moundOut.castShadow = true; moundOut.receiveShadow = true; MOUND.add(moundOut);
const moundIn = new THREE.Mesh(MBODY_G, mat("#ffffff", 0.95, 0, { map: dirtT, side: THREE.BackSide })); moundIn.receiveShadow = true; MOUND.add(moundIn);
const MPLUG = new THREE.Mesh(MPLUG_G, mat("#ffffff", 0.9, 0, { map: grassMoundT })); MPLUG.castShadow = true; MOUND.add(MPLUG);
const floorIn = mesh(new THREE.CircleGeometry(MR - 0.02, 40), mat("#ffffff", 0.95, 0, { map: dirtT })); floorIn.rotation.x = -PI / 2; floorIn.position.y = 0.18; floorIn.receiveShadow = true; MOUND.add(floorIn);
/* tufts on the mound so it sits in the meadow */
const TUFT8 = new THREE.Group(); MOUND.add(TUFT8);
for (let i = 0; i < 46; i++) { const a = hash(i * 3.3) * PI * 2, e = 0.15 + 0.75 * hash(i * 5.1); const x = Math.sin(a) * Math.cos(e) * MR, z = Math.cos(a) * Math.cos(e) * MR, y = Math.sin(e) * MR * MSY; if (inDoor(x, y, z) || (z < -0.6 && Math.abs(x) < 0.7 && y < 1.0)) continue; const tf = mesh(new THREE.ConeGeometry(0.04, 0.18, 4), mat(hash(i) > 0.5 ? "#4a9a30" : "#7ac84a", 0.8), x, y + 0.06, z); tf.rotation.set((hash(i * 7) - 0.5) * 0.6, 0, (hash(i * 9) - 0.5) * 0.6); TUFT8.add(tf); }
/* the little hole Bob digs (a dark disc on the plug) + the dirt pile beside it */
const HOLE = mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshStandardMaterial({ color: "#2a1a0e", roughness: 1 })); HOLE.position.set(0, 0.2, -MR * Math.cos(Math.asin(0.2 / (MR * MSY))) - 0.012); HOLE.rotation.y = PI; MOUND.add(HOLE);
const DIRTPILE = mesh(new THREE.SphereGeometry(0.3, 18, 10, 0, PI * 2, 0, PI / 2), mat("#ffffff", 0.95, 0, { map: dirtT }), 0.75, 0, -1.55); DIRTPILE.scale.set(1, 0.5, 1); MOUND.add(DIRTPILE);
/* tunnel ring + round door on a hinge + frame */
const woodD = mat("#8a5a30", 0.75), doorM = mat("#3aa85a", 0.5, 0, { clearcoat: 0.4 });
const FRAME = new THREE.Group(); FRAME.position.set(0, 0, -1.3); MOUND.add(FRAME); { const ring = mesh(new THREE.TorusGeometry(DOORW + 0.03, 0.055, 10, 32, PI), woodD, 0, DOORY, 0); FRAME.add(ring); for (const s of [-1, 1]) FRAME.add(mesh(new THREE.BoxGeometry(0.1, DOORY + 0.02, 0.1), woodD, s * (DOORW + 0.03), DOORY / 2, 0)); FRAME.add(mesh(new THREE.BoxGeometry(2 * DOORW + 0.2, 0.05, 0.3), woodD, 0, 0.03, -0.05)); }
const DOORPIV = new THREE.Group(); DOORPIV.position.set(-DOORW + 0.02, 0, -1.27); MOUND.add(DOORPIV);
const DOOR8 = new THREE.Group(); DOOR8.position.x = DOORW - 0.02; DOORPIV.add(DOOR8); { const sh = new THREE.Shape(); sh.moveTo(-DOORW + 0.03, 0.04); sh.lineTo(DOORW - 0.03, 0.04); sh.lineTo(DOORW - 0.03, DOORY); sh.absarc(0, DOORY, DOORW - 0.03, 0, PI, false); sh.closePath(); const dg = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }); dg.translate(0, 0, -0.02); const d = mesh(dg, doorM); d.rotation.y = PI; DOOR8.add(d);
  for (const x of [-0.18, 0, 0.18]) DOOR8.add(mesh(new THREE.BoxGeometry(0.012, 0.7, 0.012), mat("#2a7a40", 0.6), x, 0.42, -0.035)); DOOR8.add(mesh(new THREE.SphereGeometry(0.035, 12, 10), mat("#ffd24a", 0.25, 0.8), 0.26, 0.4, -0.05)); const pw = mesh(new THREE.CircleGeometry(0.09, 20), new THREE.MeshStandardMaterial({ color: "#ffe9a8", emissive: "#ffcf6a", emissiveIntensity: 0.4 }), 0, 0.62, -0.048); pw.rotation.y = PI; DOOR8.add(pw); }
/* round window on the front-right of the mound (fake: glowing glass on the outside, the same on the inside) */
const WINA = 0.62, WINE = 0.4; const winPos = (r) => V(Math.sin(PI + WINA) * Math.cos(WINE) * r, Math.sin(WINE) * r * MSY, Math.cos(PI + WINA) * Math.cos(WINE) * r);
const winM8 = new THREE.MeshStandardMaterial({ color: "#9ad8ff", roughness: 0.15, emissive: new THREE.Color("#ffc870"), emissiveIntensity: 0 });
const WIN8 = new THREE.Group(); { const p = winPos(MR + 0.01); WIN8.position.copy(p); WIN8.lookAt(p.clone().multiplyScalar(2).setY(p.y * 2)); WIN8.add(mesh(new THREE.CircleGeometry(0.16, 24), winM8)); WIN8.add(mesh(new THREE.TorusGeometry(0.165, 0.03, 8, 24), woodD)); for (const a of [0, PI / 2]) { const b = mesh(new THREE.BoxGeometry(0.32, 0.016, 0.016), woodD, 0, 0, 0.01); b.rotation.z = a; WIN8.add(b); } } MOUND.add(WIN8);
const WIN8I = mesh(new THREE.CircleGeometry(0.16, 24), new THREE.MeshBasicMaterial({ color: "#d8f0ff" })); { const p = winPos(MR - 0.04); WIN8I.position.copy(p); WIN8I.lookAt(V(0, p.y * 0.6, 0)); } MOUND.add(WIN8I);
/* lamp post beside the door */
const LAMP8 = new THREE.Group(); LAMP8.position.set(-0.75, 0, -1.55); MOUND.add(LAMP8); { LAMP8.add(mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.95, 10), mat("#3a3a40", 0.4, 0.7), 0, 0.475, 0)); LAMP8.add(mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.05, 12), mat("#3a3a40", 0.4, 0.7), 0, 0.03, 0)); const cage = mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.16, 6, 1, true), mat("#3a3a40", 0.4, 0.7, { wireframe: true }), 0, 1.03, 0); LAMP8.add(cage); LAMP8.add(mesh(new THREE.ConeGeometry(0.11, 0.08, 6), mat("#3a3a40", 0.4, 0.7), 0, 1.15, 0)); }
const BULB8 = mesh(new THREE.SphereGeometry(0.055, 14, 10), new THREE.MeshStandardMaterial({ color: "#fff2c8", emissive: new THREE.Color("#ffc860"), emissiveIntensity: 0 })); BULB8.position.y = 1.03; LAMP8.add(BULB8);
const LAMPL = new THREE.PointLight("#ffc070", 0, 3.5, 1.6); LAMPL.position.y = 1.03; LAMP8.add(LAMPL);
const LGLOW = new THREE.Sprite(new THREE.SpriteMaterial({ map: NK.glowT, color: "#ffc870", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); LGLOW.scale.setScalar(0.5); LGLOW.position.y = 1.03; LAMP8.add(LGLOW);
/* sign "BOB" on a little post: three letters appear one by one */
const SIGN8 = new THREE.Group(); SIGN8.position.set(0.8, 0, -1.7); SIGN8.rotation.y = PI + 0.25; MOUND.add(SIGN8); SIGN8.add(mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.7, 8), woodD, 0, 0.35, 0)); SIGN8.add(mesh(new RoundedBoxGeometry(0.5, 0.22, 0.04, 2, 0.02), mat("#d8a868", 0.7), 0, 0.66, 0));
const LETT = ["B", "O", "B"].map((ch, i) => { const c = document.createElement("canvas"); c.width = 64; c.height = 64; const g = c.getContext("2d"); g.fillStyle = ["#e8452e", "#2a8ad8", "#e8452e"][i]; g.font = "900 56px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 32, 36); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = mesh(new THREE.PlaneGeometry(0.15, 0.15), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.3 }), -0.15 + 0.15 * i, 0.66, 0.025); SIGN8.add(m); return m; });
/* doormat, chimney pipe, flower pots */
const MAT8 = mesh(new RoundedBoxGeometry(0.55, 0.02, 0.32, 2, 0.01), mat("#c8503a", 0.9), 0, 0.01, -1.6); MOUND.add(MAT8);
const CHIM8 = new THREE.Group(); { const p = V(0.45, Math.sqrt(MR * MR - 0.45 * 0.45 - 0.35 * 0.35) * MSY - 0.05, 0.35); CHIM8.position.copy(p); CHIM8.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.32, 12), mat("#9a9aa0", 0.4, 0.7), 0, 0.16, 0)); CHIM8.add(mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.05, 12), mat("#7a7a80", 0.4, 0.7), 0, 0.33, 0)); } MOUND.add(CHIM8);
const POTS8 = [-1, 1].map((s, i) => { const g = new THREE.Group(); g.position.set(s * 0.62, 0, -1.45 - 0.05 * i); g.add(mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.14, 12), mat("#c8703a", 0.7), 0, 0.07, 0)); for (let k = 0; k < 5; k++) { const f = mesh(new THREE.SphereGeometry(0.035, 10, 8), mat(["#ff6fa8", "#ffd23a", "#ffffff", "#b87aff", "#ff8a3a"][k], 0.5), Math.cos(k * 1.3) * 0.05, 0.2 + 0.03 * hash(k + s), Math.sin(k * 1.3) * 0.05); g.add(f); } g.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), mat("#4a9a30", 0.8), 0, 0.15, 0)); MOUND.add(g); return g; });
/* inside: moss bed, a table with a lamp, a picture of the four friends, a rug */
const ROOM = new THREE.Group(); ROOM.position.y = 0.13; MOUND.add(ROOM);
const BED8 = new THREE.Group(); BED8.position.set(-0.25, 0.05, 0.55); BED8.rotation.y = -0.2; ROOM.add(BED8); { BED8.add(mesh(new RoundedBoxGeometry(0.85, 0.16, 0.55, 3, 0.06), mat("#8a5a30", 0.7), 0, 0.08, 0)); const moss = mat("#6ac04a", 0.85, 0, { sheen: 0.8, sheenColor: new THREE.Color("#d8ff9a") }); for (let k = 0; k < 9; k++) { const m = mesh(new THREE.SphereGeometry(0.13 + 0.04 * hash(k), 14, 10), moss, -0.3 + 0.075 * k, 0.2, (hash(k * 3) - 0.5) * 0.25); m.scale.y = 0.5; BED8.add(m); } BED8.add(mesh(new RoundedBoxGeometry(0.26, 0.09, 0.2, 2, 0.04), mat("#fff0e0", 0.8), 0.28, 0.27, 0)); }
const TABLE8 = new THREE.Group(); TABLE8.position.set(0.62, 0.05, 0.3); ROOM.add(TABLE8); { TABLE8.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 16), mat("#a8703a", 0.6), 0, 0.36, 0)); TABLE8.add(mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.36, 8), mat("#8a5a30", 0.7), 0, 0.18, 0)); TABLE8.add(mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.16, 8), mat("#e8c070", 0.4, 0.3), 0, 0.45, 0)); TABLE8.add(mesh(new THREE.ConeGeometry(0.1, 0.11, 14, 1, true), mat("#ff9a6a", 0.7, 0, { side: THREE.DoubleSide, emissive: new THREE.Color("#ff9a50"), emissiveIntensity: 0.6 }), 0, 0.57, 0)); }
const ROOML = new THREE.PointLight("#ffb860", 0, 2.6, 1.5); ROOML.position.set(0.62, 0.62, 0.3); ROOM.add(ROOML);
const PIC8 = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 192; const g = c.getContext("2d"); g.fillStyle = "#fff6e0"; g.fillRect(0, 0, 256, 192); g.fillStyle = "#9ad8ff"; g.fillRect(10, 10, 236, 110); g.fillStyle = "#7ac84a"; g.fillRect(10, 120, 236, 62);
  [["#e8b080", 60], ["#6ac04a", 105], ["#e8452e", 150], ["#8a5a3a", 195]].forEach(([col, x], i) => { g.fillStyle = col; g.beginPath(); g.arc(x, 120, 22 + (i === 0 ? 4 : 0), 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 7, 114, 5, 0, 7); g.arc(x + 7, 114, 5, 0, 7); g.fill(); g.fillStyle = "#222"; g.beginPath(); g.arc(x - 7, 115, 2.5, 0, 7); g.arc(x + 7, 115, 2.5, 0, 7); g.fill(); g.strokeStyle = "#222"; g.lineWidth = 2; g.beginPath(); g.arc(x, 124, 7, 0.2, PI - 0.2); g.stroke(); });
  g.fillStyle = "#ffd23a"; g.fillRect(44, 88, 32, 10); g.fillStyle = "#ffd23a"; g.beginPath(); g.arc(210, 36, 16, 0, 7); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const grp = new THREE.Group(); grp.add(mesh(new THREE.PlaneGeometry(0.44, 0.33), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }))); grp.add(mesh(new THREE.BoxGeometry(0.5, 0.39, 0.02), woodD, 0, 0, -0.012)); return grp; })();
{ const z = Math.sqrt(MR * MR - (0.6 / MSY) ** 2) - 0.06; PIC8.position.set(0.1, 0.6, z); PIC8.rotation.y = PI; ROOM.add(PIC8); }
const RUG8 = mesh(new THREE.CircleGeometry(0.42, 28), mat("#e88a5a", 0.9)); RUG8.rotation.x = -PI / 2; RUG8.position.set(0.05, 0.056, -0.15); ROOM.add(RUG8);
/* Lili's box (the first favour) and the tangled string around Klik (the second) and the pebble in Pip's spikes (the third) */
const BOX8 = new THREE.Group(); { const bt = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#c89a5a"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#8a5a30"; g.lineWidth = 8; g.strokeRect(4, 4, 120, 120); g.beginPath(); g.moveTo(4, 4); g.lineTo(124, 124); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(); BOX8.add(mesh(new RoundedBoxGeometry(0.5, 0.4, 0.42, 2, 0.02), mat("#ffffff", 0.75, 0, { map: bt }), 0, 0.2, 0)); } scene.add(BOX8);
const TANGLE = new THREE.Group(); { const sm = mat("#ffffff", 0.6); for (let k = 0; k < 7; k++) { const r = mesh(new THREE.TorusGeometry(0.24 + 0.03 * hash(k), 0.008, 6, 40), sm); r.rotation.set(PI / 2 + (hash(k * 3) - 0.5) * 1.6, hash(k * 5) * 3, (hash(k * 7) - 0.5) * 1.2); r.position.y = 0.28 + 0.06 * (hash(k * 9) - 0.5); TANGLE.add(r); } } scene.add(TANGLE);
const PEBBLE = mesh(WV.ROCKG[2], WV.rockM); PEBBLE.scale.setScalar(0.06); scene.add(PEBBLE);

/* ---------- motion: keyed tracks -> pure functions of t (with smoothed heading + walk phase tables) ---------- */
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
function keyTrack(keys) { // keys: [t, V pos, ry|V target|null]
  return (t) => { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1];
    if (!b || t < a[0]) return { p: a[1].clone(), face: a[2] ?? null }; const same = a[1].distanceTo(b[1]) < 1e-4; if (same) return { p: a[1].clone(), face: a[2] ?? null };
    const d = b[0] - a[0], u = (t - a[0]) / d, r = Math.min(0.3, 0.45 / d); let k; if (u < r) k = (u * u) / (2 * r * (1 - r)); else if (u > 1 - r) k = 1 - ((1 - u) * (1 - u)) / (2 * r * (1 - r)); else k = (u - r / 2) / (1 - r);
    return { p: lerpV(a[1], b[1], k), face: null }; }; }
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
const JUMPS = { bob: [[SURP + 0.05, 0.5, 0.25], [136.6, 0.4, 0.12]], lili: [[SURP, 0.5, 0.25], [80.8, 0.4, 0.12]], klik: [[SURP, 0.5, 0.3], [80.6, 0.45, 0.2], [41.8, 0.4, 0.15]], pip: [[SURP - 0.1, 0.55, 0.35], [69.4, 0.35, 0.1], [53.8, 0.4, 0.12]] };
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
let confettiAt = [SURP + 0.05]; let confettiCenter = [Hy(1.0, -5.9, 1.2)];
for (const [a, b] of DIGW) for (let tt = a + 0.1; tt < b; tt += 0.35) burst(tt, Hy(1.0, -6.0, 0.15), "#8a6440", 6, 1.1, 0.025, 0.5, 1.4, 6);
for (let tt = DIG0 + 0.1; tt < DIG1; tt += 0.12) burst(tt, Hy(1.0, -6.0, 0.3), "#8a6440", 7, 2.0, 0.03, 0.6, 2.2, 6);
burst(DIG1, Hy(1.0, -6.0, 0.4), "#ffe86a", 16, 1.2, 0.03, 0.6, 1.0, 1);
[FR, DR, WN, LP, ...SG, POTS, MATT, CHIM].forEach((t0, i) => burst(t0 + 0.05, Hy(1.0 + (i % 3 - 1) * 0.4, -5.95, 0.5), ["#ffe86a", "#7ae0a0", "#9ad8ff"][i % 3], 10, 0.9, 0.022, 0.5, 1.0, 1));
burst(MOSS1 - 1.3, Hy(0.8, -4.0, 0.3), "#b8ff90", 12, 0.6, 0.02, 0.6, 1.0, 0.5);
burst(TANG1, Hy(2.2, -6.75, 0.4), "#ffffff", 12, 1.0, 0.02, 0.5, 1.0, 1);
burst(PEB + 0.02, Hy(0.05, -6.85, 0.6), "#ffe86a", 8, 0.7, 0.02, 0.4, 1.0, 1);
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#e3d6b4", 8, 0.8, 0.025, 0.45, 0.35, 2); });

/* ---------- camera ---------- */
const C = (pos, look, fov = 34) => ({ pos, look, fov });
const pose3 = (c, dy = 0.55) => c.position.clone().add(V(0, dy, 0));
const mid = (...cs) => cs.reduce((a, c) => a.add(c.position), V()).multiplyScalar(1 / cs.length);
function trackBehind(target, dir, back, up, side, lookUp = 0.5, fov = 36) { const s = V(-dir.z, 0, dir.x); return C(target.clone().addScaledVector(dir, -back).addScaledVector(s, side).add(V(0, up, 0)), target.clone().add(V(0, lookUp, 0)), fov); }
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
window.renderAt = renderAt; window.DUR = DUR;
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
