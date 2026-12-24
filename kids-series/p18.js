/* HAPPYHOP FRIENDS — Episode 15 "Pip's Birthday Surprise" (landscape 1920x1080, 30 fps, ~3 min)
   The lighthouse is dark: Bob's lantern blows out, Lili's moon mirror shines on Bob's bottom, and shy Pip kindly asks the fireflies to light the lamp. Upgrade: beam.js (soft lighthouse light beams, steerable firefly swarm). */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeLili, makeKlik, makeBob, makePip, blinkAt, saccade } from "./chars.js";
import { makeValley, makeProps, groundH, groundRaw, WATER_Y, SEA_Y } from "./valley.js";
import { makeHouseKit, cottage } from "./house.js";
import { makeNight } from "./night.js";
import { makeWind } from "./wind.js";
import { makeCine } from "./cine.js";
import { makeNana, makeBlu } from "./friends.js";
import { VO } from "./p18_vo.mjs";
import { makeSpray } from "./spray.js";
import { makeWeather } from "./weather.js";
import { makeStorm } from "./storm.js";
import { makeBalloons } from "./balloon.js";
import { makeDig } from "./dig.js";
import { makeTrain } from "./train.js";
import { makeSnow } from "./snow.js";
import { makeBeam, makeSwarm } from "./beam.js";
import { makeSmoke } from "./smoke.js";
import { makeFireworks } from "./fireworks.js";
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
/* ---------- EP12: The Dark Lighthouse; lantern fails, moon mirror fails, the fireflies light the lamp ---------- */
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
const LOGO0 = 2.8, ENDC = 156.0;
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


/* ---------- EP9 NEW: the harbour market by the pier (4 stalls, sign, goods), Nana's bread cart, a sailboat; new friends Nana + Blu ---------- */
const MD = V(Math.cos(1.05), 0, Math.sin(1.05)), MS = V(-MD.z, 0, MD.x);
const PEND = WV.boat.position.clone().addScaledVector(MS, -1.6).setY(0), PSTART = PEND.clone().addScaledVector(MD, -11), MO = PSTART.clone().addScaledVector(MD, -5);
const Mp = (a, b) => V(MO.x + MD.x * a + MS.x * b, 0, MO.z + MD.z * a + MS.z * b);
const toM = (p) => { const q = V(p.x - MO.x, 0, p.z - MO.z); return { a: q.dot(MD), b: q.dot(MS) }; };
const onPier = (p) => { const m = toM(p); return m.a > 4.95 && m.a < 16.3 && Math.abs(m.b) < 0.8; };
const pierY = (p) => Math.max(groundH(p.x, p.z), SEA_Y) + 0.48;
const surf9 = (p) => (onPier(p) ? pierY(p) : groundH(p.x, p.z));
const My = (a, b, dy = 0) => { const p = Mp(a, b); p.y = Math.max(surf9(p), a > 3 ? SEA_Y + 0.48 : -9) + dy; return p; };
const MROT = Math.atan2(MD.x, MD.z);
K.clearArea(scene, Mp(-1.5, 0), 7.5, KEEP); K.clearArea(scene, Mp(4.0, 0), 2.6, KEEP); K.clearArea(scene, Mp(-6.5, 3.0), 3.0, KEEP);
const nana = makeNana(), blu = makeBlu(); for (const c of [nana, blu]) { scene.add(c); c.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
const RN = nana.userData.rig, RU = blu.userData.rig;
/* striped canvas */
const stripeT = (a, b, n = 6) => { const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d"); for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect((i * 128) / n, 0, 128 / n + 1, 64); }
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.beginPath(); g.arc(((i + 0.5) * 128) / n, 50, 128 / n / 2, 0, PI); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const labelT = (txt, bg, fg, w = 256, h = 64, size = 40) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = bg; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, 14); g.fill(); g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 4; g.stroke();
  g.fillStyle = fg; g.font = `900 ${size}px Fredoka, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const wood9 = mat("#c08a52", 0.7), wood9D = mat("#8a5a30", 0.75);
const STALLS = {};
function stall(key, b, c1, c2, label) { const g = new THREE.Group(); g.position.copy(My(0, b)); g.rotation.y = MROT + PI; scene.add(g);
  g.add(mesh(new RoundedBoxGeometry(1.3, 0.06, 0.62, 2, 0.02), wood9, 0, 0.5, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), wood9D, sx * 0.58, 0.25, sz * 0.25));
  const skirt = mesh(new THREE.PlaneGeometry(1.3, 0.4), mat("#ffffff", 0.8, 0, { map: stripeT(c1, c2, 8), side: THREE.DoubleSide }), 0, 0.28, 0.315); g.add(skirt);
  for (const sx of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.55, 8), wood9D, sx * 0.62, 0.78, -0.28));
  const aw = mesh(new THREE.PlaneGeometry(1.45, 0.85, 1, 1), mat("#ffffff", 0.75, 0, { map: stripeT(c1, "#ffffff", 8), side: THREE.DoubleSide }), 0, 1.47, 0.06); aw.rotation.x = -PI / 2 + 0.42; g.add(aw);
  const sg = mesh(new THREE.PlaneGeometry(0.95, 0.24), new THREE.MeshStandardMaterial({ map: labelT(label, "#fff6e0", c1), roughness: 0.6 }), 0, 1.72, -0.24); g.add(sg); const sgb = sg.clone(); sgb.rotation.y = PI; sgb.position.z = -0.25; g.add(sgb);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); STALLS[key] = g; return g; }
stall("lili", -3.3, "#3aa85a", "#ffffff", "GADGETS"); stall("pip", -1.1, "#e0503a", "#ffffff", "BERRIES"); stall("klik", 1.1, "#2a7ae8", "#ffffff", "SHELLS"); stall("bob", 3.3, "#f0a820", "#ffffff", "FIX-IT");
const onStall = (key, x, z, dy = 0.53) => STALLS[key].localToWorld(V(x, dy, z));
/* goods: berries + carrots, shells, wind-up windmills, tools */
const berryM = mat("#d8283a", 0.35, 0, { clearcoat: 0.8 }), basketM = mat("#c89a5a", 0.8);
function berryBasket() { const g = new THREE.Group(); const bk = mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.1, 16, 1, true), mat("#c89a5a", 0.8, 0, { side: THREE.DoubleSide })); bk.position.y = 0.05; g.add(bk); g.add(mesh(new THREE.CircleGeometry(0.1, 16).rotateX(-PI / 2), basketM, 0, 0.005, 0));
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.03 + 0.07 * hash(i * 3.1); g.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), berryM, Math.cos(a) * r, 0.09 + 0.02 * hash(i), Math.sin(a) * r)); }
  const hd = mesh(new THREE.TorusGeometry(0.12, 0.008, 6, 20, PI), basketM, 0, 0.1, 0); g.add(hd); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g; }
const BASK = [berryBasket(), berryBasket(), berryBasket()]; BASK.forEach((b, i) => { scene.add(b); });
const CARROTS = new THREE.Group(); for (let i = 0; i < 5; i++) { const c = mesh(new THREE.ConeGeometry(0.025, 0.16, 8), mat("#ff8a2a", 0.5)); c.rotation.z = PI / 2; c.position.set(0, 0.025, -0.08 + i * 0.04); CARROTS.add(c); const l = mesh(new THREE.ConeGeometry(0.02, 0.06, 5), mat("#4aa83a", 0.6)); l.rotation.z = PI / 2; l.position.set(0.1, 0.025, -0.08 + i * 0.04); CARROTS.add(l); }
scene.add(CARROTS); CARROTS.position.copy(onStall("pip", 0.4, 0.05)); CARROTS.rotation.y = MROT + PI;
const shellG = (() => { const g = new THREE.ConeGeometry(0.07, 0.04, 9, 1); g.scale(1, 1, 0.75); return g; })();
const shellM = ["#ff9a8a", "#ffd0a0", "#f6f0e0", "#ffb8d0", "#d8c0ff"].map((c) => mat(c, 0.3, 0, { clearcoat: 1, flatShading: true }));
const SHELLS9 = []; for (let i = 0; i < 9; i++) { const s = mesh(shellG, shellM[i % 5]); s.position.copy(onStall("klik", -0.45 + (i % 5) * 0.2 + 0.1 * Math.floor(i / 5), -0.12 + 0.2 * Math.floor(i / 5), 0.55)); s.rotation.set(0, i * 1.3, 0); s.castShadow = true; scene.add(s); SHELLS9.push(s); }
const RSHELL = mesh(shellG, mat("#ff4a3a", 0.3, 0, { clearcoat: 1, flatShading: true })); RSHELL.scale.setScalar(1.4); RSHELL.castShadow = true; scene.add(RSHELL);
const BSHELL = mesh(shellG, mat("#2a8aff", 0.3, 0, { clearcoat: 1, flatShading: true })); BSHELL.scale.setScalar(1.4); BSHELL.castShadow = true; scene.add(BSHELL);
function windToy() { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 6), wood9D, 0, 0.18, 0)); const hub = new THREE.Group(); hub.position.set(0, 0.36, 0.015); g.add(hub);
  ["#ff4a3a", "#ffd23a", "#3aa8ff", "#4ad86a"].forEach((c, i) => { const bl = mesh(new THREE.PlaneGeometry(0.06, 0.11).translate(0, 0.06, 0), mat(c, 0.5, 0, { side: THREE.DoubleSide })); bl.rotation.z = (i * PI) / 2; bl.rotation.y = 0.4; hub.add(bl); }); g.userData.hub = hub; g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g; }
const TOYS = [windToy(), windToy(), windToy()]; TOYS.forEach((w, i) => { scene.add(w); w.position.copy(onStall("lili", -0.4 + i * 0.4, -0.05 + 0.1 * (i % 2))); w.rotation.y = MROT + PI; });
const TOOLBOX = new THREE.Group(); TOOLBOX.add(mesh(new RoundedBoxGeometry(0.34, 0.14, 0.18, 2, 0.02), mat("#e03a2a", 0.4, 0.2), 0, 0.07, 0)); TOOLBOX.add(mesh(new THREE.TorusGeometry(0.06, 0.01, 6, 14, PI), mat("#333", 0.4, 0.6), 0, 0.14, 0));
scene.add(TOOLBOX); TOOLBOX.position.copy(onStall("bob", -0.3, 0)); TOOLBOX.rotation.y = MROT + PI + 0.2;
const GEARS = []; for (let i = 0; i < 3; i++) { const gr = mesh(new THREE.TorusGeometry(0.05 + 0.02 * i, 0.018, 6, 10), mat("#9aa0a6", 0.3, 0.9), 0, 0, 0); gr.rotation.x = -PI / 2; gr.position.copy(onStall("bob", 0.2 + i * 0.15, 0.1 - 0.1 * i, 0.55)); scene.add(gr); GEARS.push(gr); }
/* market sign on two posts, by the path */
const MSIGN = new THREE.Group(); MSIGN.position.copy(My(-2.0, -5.6)); MSIGN.rotation.y = MROT + PI + 0.5; scene.add(MSIGN);
for (const sx of [-1, 1]) MSIGN.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.7, 8), wood9D, sx * 0.7, 0.85, 0));
MSIGN.add(mesh(new THREE.PlaneGeometry(1.6, 0.42), new THREE.MeshStandardMaterial({ map: labelT("HAPPYHOP MARKET", "#ffe08a", "#c0502a", 512, 128, 64), side: THREE.DoubleSide, roughness: 0.6 }), 0, 1.45, 0.05)); MSIGN.traverse((o) => { if (o.isMesh) o.castShadow = true; });
/* bunting between the outer stalls */
const BUNT = new THREE.Group(); scene.add(BUNT); { const a0 = STALLS.lili.localToWorld(V(0.62, 1.55, -0.28)), a1 = STALLS.bob.localToWorld(V(-0.62, 1.55, -0.28)); const cols = ["#ff4a3a", "#ffd23a", "#3aa8ff", "#4ad86a", "#ff8ad0"];
  for (let i = 0; i <= 28; i++) { const u = i / 28; const p = lerpV(a0, a1, u); p.y -= 0.35 * Math.sin(u * PI); const f = mesh(new THREE.ConeGeometry(0.07, 0.14, 3), mat(cols[i % 5], 0.6, 0, { side: THREE.DoubleSide })); f.rotation.x = PI; f.scale.z = 0.15; f.position.copy(p).add(V(0, -0.07, 0)); f.rotation.y = MROT; BUNT.add(f); } }
/* bread: loaves, a cinnamon roll, Nana's cart with a wheel that pops off */
const breadM = mat("#c8803a", 0.55, 0, { clearcoat: 0.4 }), crustM = mat("#a8602a", 0.6);
const loafG = (() => { const g = new THREE.CapsuleGeometry(0.06, 0.12, 6, 12); g.rotateZ(PI / 2); g.scale(1, 0.8, 1); return g; })();
const LOAF = mesh(loafG, breadM); LOAF.castShadow = true; scene.add(LOAF);
const ROLL = new THREE.Group(); { const r = mesh(new THREE.TorusGeometry(0.035, 0.022, 8, 18), breadM); r.rotation.x = PI / 2; ROLL.add(r); const ic = mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 18), mat("#fff6e8", 0.4)); ic.rotation.x = PI / 2; ic.position.y = 0.016; ROLL.add(ic); } scene.add(ROLL);
const CART = new THREE.Group(); scene.add(CART); const CARTB = new THREE.Group(); CART.add(CARTB);
CARTB.add(mesh(new RoundedBoxGeometry(0.6, 0.2, 0.42, 2, 0.03), mat("#f0d0a0", 0.6), 0, 0.33, 0)); CARTB.add(mesh(new THREE.BoxGeometry(0.62, 0.04, 0.44), mat("#ff8ab0", 0.6), 0, 0.42, 0));
for (let i = 0; i < 5; i++) { const l = mesh(loafG, breadM); l.position.set(-0.18 + (i % 3) * 0.18, 0.47 + 0.05 * Math.floor(i / 3), -0.08 + 0.16 * (i % 2)); l.rotation.y = 0.3 * i; CARTB.add(l); }
const handle = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), wood9D, 0, 0.42, -0.42); handle.rotation.x = PI / 2 - 0.4; CARTB.add(handle);
const CWHEEL = []; for (const s of [-1, 1]) { const w = new THREE.Group(); const t = mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 20), wood9D); t.rotation.y = PI / 2; w.add(t); for (let k = 0; k < 4; k++) { const sp = mesh(new THREE.BoxGeometry(0.01, 0.24, 0.015), wood9D); sp.rotation.x = (k * PI) / 4; w.add(sp); } w.position.set(s * 0.33, 0.15, 0.02); CART.add(w); CWHEEL.push(w); }
CART.traverse((o) => { if (o.isMesh) o.castShadow = true; });
/* sailboat: white hull with a blue stripe, mast, cloth sail and a little flag */
const SB = new THREE.Group(); scene.add(SB); const SBH = new THREE.Group(); SB.add(SBH);
{ const hs = new THREE.Shape(); hs.moveTo(-1.7, 0.45); hs.quadraticCurveTo(-1.5, -0.3, 0, -0.38); hs.quadraticCurveTo(1.4, -0.32, 2.0, 0.55); hs.lineTo(-1.7, 0.45);
  const hg = new THREE.ExtrudeGeometry(hs, { depth: 1.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); hg.translate(0, 0, -0.6); SBH.add(mesh(hg, mat("#ffffff", 0.35, 0, { clearcoat: 0.9 })));
  const st = mesh(new THREE.BoxGeometry(3.7, 0.09, 1.38), mat("#2a6ae8", 0.4, 0, { clearcoat: 0.8 }), 0.12, 0.25, 0); SBH.add(st); SBH.add(mesh(new THREE.BoxGeometry(3.3, 0.05, 1.12), wood9, 0.1, 0.42, 0));
  const nmT = labelT("SUNNY", "#ffffff", "#2a6ae8", 256, 64, 44); const nm = mesh(new THREE.PlaneGeometry(0.8, 0.2), new THREE.MeshStandardMaterial({ map: nmT }), 0.9, 0.33, 0.69); SBH.add(nm); const nm2 = nm.clone(); nm2.rotation.y = PI; nm2.position.z = -0.69; SBH.add(nm2);
  SBH.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.8, 10), wood9D, 0.3, 1.8, 0)); SBH.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.7, 8).rotateZ(PI / 2), wood9D, -0.5, 0.75, 0)); }
const SAIL = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0, 16, 12).translate(0.8, 0, 0), mat("#fff4e0", 0.7, 0, { side: THREE.DoubleSide })); SAIL.position.set(-1.35, 1.8, 0.02); SAIL.castShadow = true; SBH.add(SAIL); WD.cloth(SAIL, "x0", 0.05, 3, 3); WD.cloths.push(SAIL);
const SFLAG = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.22, 12, 1).translate(-0.2, 0, 0), mat("#ffd23a", 0.6, 0, { side: THREE.DoubleSide })); SFLAG.position.set(0.3, 3.1, 0); SBH.add(SFLAG); WD.cloth(SFLAG, "x1", 0.06, 9, 4); WD.cloths.push(SFLAG);
SB.traverse((o) => { if (o.isMesh) o.castShadow = true; });
/* deck spots on the sailboat (local), used to stand characters on board */
const SBDECK = (x, z) => SB.localToWorld(V(x, 0.45, z));


/* EP10 festival set on the market meadow: tall festival pole with an empty star holder, the golden star, crates, hay pile, Lili's spring launcher,
   Nana's festival cake on a table, string lights along the bunting, the rocket rack on the beach, and the fireworks system (upgrade). */
const PO = Mp(-3.0, 0.0), POLE_H = 3.05;
const POLE = new THREE.Group(); POLE.position.copy(My(-3.0, 0.0)); scene.add(POLE);
{ const pm = mat("#ffffff", 0.5, 0, { map: stripeT("#e8403a", "#ffffff", 10) }); pm.map.wrapS = pm.map.wrapT = THREE.RepeatWrapping; pm.map.repeat.set(1, 6); pm.map.rotation = 0.35;
  POLE.add(mesh(new THREE.CylinderGeometry(0.045, 0.06, POLE_H, 16), pm, 0, POLE_H / 2, 0)); POLE.add(mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.08, 20), wood9D, 0, 0.04, 0));
  const cup = mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.06, 16), mat("#e0b040", 0.3, 0.7), 0, POLE_H + 0.03, 0); POLE.add(cup);
  const cols = ["#ff4a3a", "#ffd23a", "#3aa8ff", "#4ad86a", "#ff8ad0", "#b07aff"]; POLE.userData.rib = [];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; const rb = mesh(new THREE.BoxGeometry(0.035, 1.6, 0.006), mat(cols[i], 0.6, 0, { side: THREE.DoubleSide }), 0, 0, 0); const piv = new THREE.Group(); piv.position.set(0, POLE_H - 0.05, 0); piv.rotation.y = a; rb.position.set(0.05, -0.8, 0); piv.add(rb); POLE.add(piv); POLE.userData.rib.push(piv); } }
const STAR = new THREE.Group(); scene.add(STAR);
{ const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.075 : 0.18, a = PI / 2 + (i * PI) / 5; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2 }); sg.translate(0, 0, -0.025);
  const sm = mat("#ffd23a", 0.25, 0.4, { emissive: "#ffb020", emissiveIntensity: 0.15, clearcoat: 1 }); const s = mesh(sg, sm); STAR.add(s); STAR.userData.m = sm;
  const face = new THREE.Group(); for (const x of [-0.04, 0.04]) face.add(mesh(new THREE.SphereGeometry(0.014, 10, 8), mat("#3a2a1a", 0.3), x, 0.02, 0.05)); const sm2 = mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 12, PI), mat("#3a2a1a", 0.3), 0, -0.015, 0.05); sm2.rotation.z = PI; face.add(sm2); STAR.add(face);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,230,140,1)"); gr.addColorStop(1, "rgba(255,200,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.setScalar(0.9); STAR.add(glow); STAR.userData.glow = glow; }
/* crates for Bob's tower: start in a pile by the FIX-IT stall */
const CRATES = []; { const cm = mat("#c89458", 0.75), cd = mat("#8a5a30", 0.75); for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.add(mesh(new RoundedBoxGeometry(0.4, 0.3, 0.4, 2, 0.02), cm, 0, 0.15, 0));
  for (const z of [-0.205, 0.205]) { const sl = mesh(new THREE.BoxGeometry(0.42, 0.05, 0.01), cd, 0, 0.15, z); sl.rotation.z = 0.6; g.add(sl); } scene.add(g); CRATES.push(g); } }
const CRPILE = [Mp(-1.8, -1.95), Mp(-1.45, -2.35), Mp(-2.15, -2.45), Mp(-1.8, -2.75)];
/* hay pile: the soft landing spot */
const HAYP = Mp(-3.3, -1.35); const HAY = new THREE.Group(); HAY.position.copy(My(-3.3, -1.35)); scene.add(HAY);
{ const hm = mat("#e8c45a", 0.9, 0, { sheen: 1, sheenColor: new THREE.Color("#fff0a0") }); const hb = mesh(new THREE.SphereGeometry(0.62, 24, 14, 0, PI * 2, 0, PI / 2), hm); hb.scale.set(1, 0.55, 0.85); HAY.add(hb);
  for (let i = 0; i < 40; i++) { const a = hash(i * 3) * PI * 2, r = 0.2 + 0.45 * hash(i * 5); const st = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.22, 4), hm, Math.cos(a) * r, 0.2 + 0.12 * hash(i), Math.sin(a) * r * 0.85); st.rotation.set(hash(i * 7) * 2 - 1, 0, hash(i * 9) * 2 - 1); HAY.add(st); } }
/* Lili's spring launcher */
const LAUNCH = new THREE.Group(); scene.add(LAUNCH); { LAUNCH.add(mesh(new RoundedBoxGeometry(0.4, 0.14, 0.3, 2, 0.03), mat("#3aa85a", 0.5), 0, 0.07, 0));
  const coil = new THREE.Group(); for (let i = 0; i < 7; i++) coil.add(mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 18), mat("#c8ccd8", 0.25, 0.9), 0, i * 0.035, 0).rotateX(PI / 2)); coil.position.y = 0.15; LAUNCH.add(coil); LAUNCH.userData.coil = coil;
  const cup = mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.05, 16), mat("#ffd23a", 0.4), 0, 0, 0); coil.add(cup); LAUNCH.userData.cup = cup; cup.position.y = 0.26;
  const crank = new THREE.Group(); crank.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), mat("#555", 0.4, 0.8), 0.08, 0, 0).rotateZ(PI / 2)); crank.add(mesh(new THREE.SphereGeometry(0.025, 8, 6), mat("#e03a2a", 0.4), 0.16, 0.05, 0)); crank.position.set(0.2, 0.08, 0); LAUNCH.add(crank); LAUNCH.userData.crank = crank; }
/* Nana's festival cake on a little table */
const CTAB = new THREE.Group(); CTAB.position.copy(My(-4.6, -1.8)); CTAB.rotation.y = MROT + PI / 2; scene.add(CTAB);
{ CTAB.add(mesh(new RoundedBoxGeometry(0.8, 0.05, 0.55, 2, 0.02), mat("#ffffff", 0.6, 0, { map: stripeT("#ff9ab8", "#ffffff", 10) }), 0, 0.5, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) CTAB.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), wood9D, sx * 0.34, 0.25, sz * 0.22)); }
const CAKE = new THREE.Group(); CTAB.add(CAKE); CAKE.position.set(0, 0.525, 0);
{ const tiers = [[0.24, 0.12, "#fff4e8"], [0.17, 0.11, "#ffd0e0"], [0.11, 0.1, "#fff4e8"]]; let y = 0; for (const [r, h, c] of tiers) { CAKE.add(mesh(new THREE.CylinderGeometry(r, r, h, 28), mat(c, 0.45, 0, { clearcoat: 0.3 }), 0, y + h / 2, 0));
    CAKE.add(mesh(new THREE.TorusGeometry(r, 0.018, 8, 28), mat("#ff7aa8", 0.4), 0, y + h, 0).rotateX(PI / 2)); y += h; }
  CAKE.userData.top = y; const cols = ["#c08a52", "#7ad05a", "#e0503a", "#8a5a30", "#ffffff", "#3a8ae8"]; for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; const f = mesh(new THREE.SphereGeometry(0.022, 10, 8), mat(cols[i], 0.4), Math.cos(a) * 0.075, y + 0.022, Math.sin(a) * 0.075); CAKE.add(f); }
  for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2; CAKE.add(mesh(new THREE.SphereGeometry(0.02, 8, 6), mat("#d8283a", 0.3, 0, { clearcoat: 0.8 }), Math.cos(a) * 0.21, 0.13, Math.sin(a) * 0.21)); } }
const CAKETOP = () => CAKE.localToWorld(V(0, CAKE.userData.top + 0.06, 0));
/* string lights along the bunting (glow at dusk) */
const BULBS = []; { const a0 = STALLS.lili.localToWorld(V(0.62, 1.62, -0.28)), a1 = STALLS.bob.localToWorld(V(-0.62, 1.62, -0.28)); const cols = ["#ffd26a", "#ff8a6a", "#8ad8ff", "#a8ff8a", "#ff9ad8"];
  for (let i = 0; i <= 22; i++) { const u = i / 22; const p = lerpV(a0, a1, u); p.y -= 0.35 * Math.sin(u * PI) + 0.12; const m = mat(cols[i % 5], 0.3, 0, { emissive: cols[i % 5], emissiveIntensity: 0 }); const b = mesh(new THREE.SphereGeometry(0.035, 10, 8), m); b.position.copy(p); b.castShadow = false; scene.add(b); BULBS.push(b); }
  /* and a ring of lights from the pole top to the ground (maypole style) */
  for (let r = 0; r < 6; r++) for (let i = 1; i <= 6; i++) { const a = (r / 6) * PI * 2 + 0.26, u = i / 7; const p = POLE.localToWorld(V(Math.cos(a) * 1.9 * u, POLE_H - 0.1 - (POLE_H - 0.6) * u + 0.25 * Math.sin(u * PI), Math.sin(a) * 1.9 * u)); const c = cols[(r + i) % 5];
    const m = mat(c, 0.3, 0, { emissive: c, emissiveIntensity: 0 }); const b = mesh(new THREE.SphereGeometry(0.03, 10, 8), m); b.position.copy(p); b.castShadow = false; b.visible = false; scene.add(b); BULBS.push(b); b.userData.ring = true; } }
const STRINGS = new THREE.Group(); scene.add(STRINGS); for (let r = 0; r < 6; r++) { const a = (r / 6) * PI * 2 + 0.26; const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(POLE.localToWorld(V(Math.cos(a) * 1.9 * u, POLE_H - 0.1 - (POLE_H - 0.6) * u + 0.25 * Math.sin(u * PI) + 0.03, Math.sin(a) * 1.9 * u))); }
  const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.004, 4); STRINGS.add(new THREE.Mesh(tg, mat("#333", 0.6))); } STRINGS.visible = false;
/* rocket rack on the beach by the pier start */
const RACK = new THREE.Group(); RACK.position.copy(My(2.4, -1.8)); RACK.rotation.y = MROT; scene.add(RACK);
{ RACK.add(mesh(new RoundedBoxGeometry(0.5, 0.18, 0.3, 2, 0.02), mat("#3aa85a", 0.5), 0, 0.09, 0)); RACK.userData.rk = []; const cs = ["#ff4a6a", "#ffd23a", "#3aa8ff", "#b07aff", "#4ad86a"];
  for (let i = 0; i < 5; i++) { const r = new THREE.Group(); r.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 10), mat(cs[i], 0.4), 0, 0.11, 0)); r.add(mesh(new THREE.ConeGeometry(0.03, 0.06, 10), mat("#ffffff", 0.4), 0, 0.25, 0)); r.position.set(-0.18 + i * 0.09, 0.18, 0); RACK.add(r); RACK.userData.rk.push(r); } }
/* fireworks (EP10 upgrade) */
const FW = makeFireworks(THREE, scene, { max: 12000 }).addLights();
/* butterflies follow the action: re-home the valley's butterflies over the meadow; clouds drift */
WV.butterflies.forEach((b, i) => { b.userData.c = Mp(-5.5 + (i % 5) * 1.3, -4 + (i * 1.7) % 8.5); });
WV.clouds.forEach((c) => { c.userData.x0 = c.position.x; c.userData.z0 = c.position.z; });


/* EP11 bakery set on the meadow (+b side of the festival pole): Nana's cottage bakery, a brick dome oven with a short chimney (blocked by a nest),
   flour sacks, woodpile, bellows, Lili's smoke sucker, bread table, birdhouse post, shaped loaves, distant lighthouse; smoke system (upgrade). */
const BRY = Math.atan2(MD.x, MD.z);                                   // local +z -> towards the sea (+a)
const BAKC = Mp(-6.0, 3.3); K.clearArea(scene, BAKC, 2.6, KEEP); K.clearArea(scene, Mp(-3.8, 2.0), 1.6, KEEP); K.clearArea(scene, Mp(-4.0, 3.5), 1.0, KEEP); K.clearArea(scene, Mp(-3.9, 0.3), 0.9, KEEP);
const BAKY = Math.max(...[[-1.4, -1.2], [1.4, -1.2], [-1.4, 1.2], [1.4, 1.2]].map(([x, z]) => surf9(BAKC.clone().addScaledVector(MD, z).addScaledVector(MS, x)))) + 0.06;
const BAK = cottage(THREE, K, { wallColor: "#ffd2b0", trimColor: "#ffffff", doorColor: "#ff9ab8" }); const BG = BAK.group; BG.position.set(BAKC.x, BAKY, BAKC.z); BG.rotation.y = BRY; scene.add(BG);
{ const pl = K.plinth(2.9, 2.5, 0.5); pl.position.y = -0.06; BG.add(pl);
  const sg = K.sign((g, w, h) => { g.fillStyle = "#ff9ab8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#ffffff"; g.font = `700 ${h * 0.42}px Fredoka, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BAKERY", w / 2, h * 0.52); });
  sg.position.set(0, 1.62, 1.17); BG.add(sg); }
const OPENS = new THREE.Group(); { const mk = (txt, c) => { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128; const g = cv.getContext("2d"); g.fillStyle = c; g.fillRect(0, 0, 256, 128); g.fillStyle = "#fff"; g.font = "700 64px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 128, 68); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }); };
  const f = mesh(new THREE.PlaneGeometry(0.4, 0.2), mk("OPEN", "#3aa85a")); f.position.z = 0.006; const b = mesh(new THREE.PlaneGeometry(0.4, 0.2), mk("SOON", "#e0503a")); b.rotation.y = PI; b.position.z = -0.006; OPENS.add(f, b); OPENS.position.set(0.62, 1.05, 1.2); BG.add(OPENS); }
/* brick dome oven */
const OVC = Mp(-4.2, 1.55), OVY = surf9(OVC); const OVEN = new THREE.Group(); OVEN.position.set(OVC.x, OVY, OVC.z); OVEN.rotation.y = BRY; scene.add(OVEN);
const brickT = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#e8dccc"; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let k = -1; k < 5; k++) { const l = 0.85 + 0.3 * hash(r * 13 + k); const col = new THREE.Color("#c8643a").multiplyScalar(l); g.fillStyle = `#${col.getHexString()}`; g.fillRect(k * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const brickM = mat("#ffffff", 0.85, 0, { map: brickT });
{ const base = mesh(new RoundedBoxGeometry(1.0, 0.45, 0.95, 2, 0.04), mat("#d8c8b0", 0.9), 0, 0.225, 0); OVEN.add(base);
  const dome = mesh(new THREE.SphereGeometry(0.46, 28, 16, 0, PI * 2, 0, PI / 2), brickM, 0, 0.45, -0.02); dome.material.map = brickT.clone(); dome.material.map.repeat.set(3, 1.5); OVEN.add(dome);
  const arch = mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 20, PI), brickM, 0, 0.47, 0.42); OVEN.add(arch); const hole = mesh(new THREE.CircleGeometry(0.17, 20, 0, PI), mat("#1a1010", 0.9), 0, 0.47, 0.425); OVEN.add(hole);
  OVEN.userData.glowM = mat("#ff8a3a", 0.5, 0, { emissive: "#ff7a2a", emissiveIntensity: 0 }); const fire = mesh(new THREE.CircleGeometry(0.13, 16, 0, PI), OVEN.userData.glowM, 0, 0.47, 0.428); OVEN.add(fire);
  const lip = mesh(new RoundedBoxGeometry(0.5, 0.04, 0.2, 2, 0.01), mat("#d8c8b0", 0.9), 0, 0.45, 0.52); OVEN.add(lip); }
/* chimney: a short pipe now; brick rings get added during the build */
const CHB = OVEN.localToWorld(V(0, 0.86, -0.12)); OVEN.updateMatrixWorld(true);
const CHPIPE = mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.25, 14), brickM); scene.add(CHPIPE);
const RINGS = []; for (let i = 0; i < 8; i++) { const r = mesh(new RoundedBoxGeometry(0.26, 0.15, 0.26, 2, 0.02), brickM); scene.add(r); RINGS.push(r); }
const CHTOP = (n) => { OVEN.updateMatrixWorld(true); return OVEN.localToWorld(V(0, 0.86 + 0.25 + n * 0.15, -0.12)); };
const VANE = K.vane(); VANE.scale.setScalar(0.6); scene.add(VANE);
/* nest + two chicks */
const NEST = new THREE.Group(); scene.add(NEST); { const nm = mat("#8a6a3a", 0.95); const bowl = mesh(new THREE.TorusGeometry(0.1, 0.045, 8, 16), nm); bowl.rotation.x = PI / 2; NEST.add(bowl);
  for (let i = 0; i < 18; i++) { const tw = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 4), nm, Math.cos(i) * 0.1, 0.02, Math.sin(i) * 0.1); tw.rotation.set(hash(i) * 2 - 1, i, hash(i * 3) * 2 - 1); NEST.add(tw); }
  NEST.userData.chicks = [0, 1].map((k) => { const c = new THREE.Group(); c.add(mesh(new THREE.SphereGeometry(0.045, 12, 10), mat("#ffd84a", 0.6))); c.add(mesh(new THREE.ConeGeometry(0.014, 0.03, 8), mat("#ff8a2a", 0.5), 0, 0, 0.05).rotateX(PI / 2)); for (const x of [-0.018, 0.018]) c.add(mesh(new THREE.SphereGeometry(0.008, 6, 6), mat("#222", 0.3), x, 0.018, 0.038)); c.position.set(k ? 0.04 : -0.04, 0.04, 0); NEST.add(c); return c; }); }
/* birdhouse on a post (built by Bob during the montage) */
const BHP = Mp(-3.7, -0.45); const BHOUSE = new THREE.Group(); BHOUSE.position.copy(BHP.clone().setY(surf9(BHP))); BHOUSE.rotation.y = BRY; scene.add(BHOUSE);
{ BHOUSE.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.85, 8), wood9D, 0, 0.425, 0)); const box = new THREE.Group(); box.position.y = 0.95; box.add(mesh(new RoundedBoxGeometry(0.3, 0.025, 0.16, 2, 0.01), wood9, 0, -0.14, 0.2)); BHOUSE.add(box); BHOUSE.userData.box = box;
  box.add(mesh(new RoundedBoxGeometry(0.28, 0.26, 0.26, 2, 0.02), mat("#7ac8ff", 0.6), 0, 0, 0)); const rf = mesh(new THREE.ConeGeometry(0.24, 0.16, 4), mat("#e0503a", 0.6), 0, 0.2, 0); rf.rotation.y = PI / 4; box.add(rf); box.add(mesh(new THREE.CircleGeometry(0.06, 16), mat("#2a1a10", 0.9), 0, 0.02, 0.132)); }
/* flour sacks, woodpile, bread table */
const SACKS = []; [[-4.35, 2.45], [-4.55, 2.22], [-4.2, 2.66]].forEach(([a, b], i) => { const s = new THREE.Group(); const p = Mp(a, b); s.position.copy(p.setY(surf9(p))); const m = mesh(new THREE.SphereGeometry(0.2, 16, 12), mat("#f4ead8", 0.95)); m.scale.set(1, 1.25, 0.8); m.position.y = 0.24; s.add(m);
  s.add(mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.08, 10), mat("#e8dcc4", 0.95), 0, 0.5, 0)); const lab = mesh(new THREE.CircleGeometry(0.07, 16), mat("#5aa8ff", 0.6), 0, 0.26, 0.16); s.add(lab); s.rotation.y = BRY + (i - 1) * 0.4; scene.add(s); SACKS.push(s); });
const WOOD = new THREE.Group(); { const p = Mp(-4.1, 0.55); WOOD.position.copy(p.setY(surf9(p))); WOOD.rotation.y = BRY + 0.4; scene.add(WOOD); for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const l = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 10), mat("#b07840", 0.9), (i - (3 - r) / 2) * 0.13, 0.06 + r * 0.11, 0); l.rotation.x = PI / 2; WOOD.add(l); } }
const LOGS = [0, 1, 2].map(() => { const l = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.42, 10), mat("#b07840", 0.9)); scene.add(l); return l; });
const BTAB = new THREE.Group(); { const p = Mp(-3.95, 3.5); BTAB.position.copy(p.setY(surf9(p))); BTAB.rotation.y = BRY; scene.add(BTAB); BTAB.add(mesh(new RoundedBoxGeometry(1.4, 0.05, 0.45, 2, 0.02), mat("#ffffff", 0.8, 0, { map: stripeT("#ff9ab8", "#ffffff", 8) }), 0, 0.5, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) BTAB.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), wood9D, sx * 0.64, 0.25, sz * 0.18)); }
const TABTOP = (x, z = 0) => { BTAB.updateMatrixWorld(true); return BTAB.localToWorld(V(x, 0.53, z)); };
/* bellows */
const BELL = new THREE.Group(); scene.add(BELL); { const lm = mat("#8a5a30", 0.7); const top = mesh(new THREE.BoxGeometry(0.32, 0.025, 0.18), wood9); top.position.y = 0.08; const bot = mesh(new THREE.BoxGeometry(0.32, 0.025, 0.18), wood9); BELL.add(top, bot); const body = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.26, 12, 1, true), mat("#a06a3a", 0.8, 0, { side: THREE.DoubleSide })); body.rotation.z = PI / 2; body.position.y = 0.04; body.scale.set(1, 1, 0.6); BELL.add(body);
  BELL.add(mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.16, 8), mat("#888", 0.3, 0.8), 0.22, 0.04, 0).rotateZ(PI / 2)); BELL.userData.top = top; BELL.userData.body = body; }
/* Lili's smoke sucker: a box with a fan and a hose */
const SUCK = new THREE.Group(); scene.add(SUCK); { SUCK.add(mesh(new RoundedBoxGeometry(0.4, 0.32, 0.3, 2, 0.04), mat("#3aa85a", 0.5), 0, 0.16, 0)); const fan = new THREE.Group(); for (let i = 0; i < 4; i++) fan.add(mesh(new THREE.BoxGeometry(0.03, 0.12, 0.01), mat("#ffd23a", 0.4), 0, 0.06, 0).rotateZ((i * PI) / 2)); fan.position.set(0, 0.18, 0.16); SUCK.add(fan); SUCK.userData.fan = fan;
  SUCK.add(mesh(new THREE.SphereGeometry(0.03, 8, 6), mat("#e0503a", 0.4), 0.14, 0.34, 0)); }
const HOSE = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 0.1, 0), V(0, 0.2, 0)]), 16, 0.035, 8), mat("#5a5a6a", 0.6)); scene.add(HOSE);
const NOZ = mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.14, 12), mat("#ffd23a", 0.4)); scene.add(NOZ);
/* loaves: the burnt one, the golden one, and the shaped special loaves on a tray */
const loafM = mat("#d8964a", 0.6, 0, { clearcoat: 0.4 }), burntM = mat("#2a2020", 0.9);
const mkLoaf = (m) => { const g = new THREE.Group(); const b = mesh(new THREE.SphereGeometry(0.13, 18, 12), m); b.scale.set(1.3, 0.62, 0.85); b.position.y = 0.07; g.add(b); for (let i = -1; i <= 1; i++) { const c = mesh(new THREE.BoxGeometry(0.012, 0.012, 0.14), mat("#f0c890", 0.7)); c.position.set(i * 0.07, 0.15, 0); c.rotation.y = 0.5; g.add(c); } scene.add(g); return g; };
const BURNT = mkLoaf(burntM), GOLD = mkLoaf(loafM);
const TRAY = new THREE.Group(); scene.add(TRAY); { TRAY.add(mesh(new RoundedBoxGeometry(0.7, 0.025, 0.4, 2, 0.01), mat("#c8ccd8", 0.3, 0.8))); const gl = new THREE.Group(); for (const x of [-0.06, 0.06]) gl.add(mesh(new THREE.TorusGeometry(0.045, 0.018, 8, 16), loafM, x, 0.04, 0).rotateX(PI / 2)); gl.position.x = -0.22; TRAY.add(gl); TRAY.userData.gl = gl;
  const cr = new THREE.Group(); { const b = mesh(new THREE.SphereGeometry(0.06, 12, 8), loafM, 0, 0.04, 0); b.scale.set(1.3, 0.6, 1); cr.add(b); } for (const s of [-1, 1]) cr.add(mesh(new THREE.SphereGeometry(0.03, 8, 6), loafM, s * 0.1, 0.05, 0.04)); TRAY.add(cr); TRAY.userData.cr = cr;
  const hm = new THREE.Group(); hm.add(mesh(new THREE.SphereGeometry(0.075, 16, 10, 0, PI * 2, 0, PI / 2), loafM, 0, 0.02, 0)); hm.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 16), loafM, 0, 0.02, 0)); hm.position.x = 0.22; TRAY.add(hm); TRAY.userData.helmet = hm; }
const BHELM = new THREE.Group(); scene.add(BHELM); BHELM.add(mesh(new THREE.SphereGeometry(0.16, 18, 10, 0, PI * 2, 0, PI / 2), loafM)); BHELM.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 18), loafM));
/* distant lighthouse on a rock in the sea (teaser for EP12) */
const LH = new THREE.Group(); { const p = Mp(18.8, 2.4); LH.position.set(p.x, SEA_Y - 0.2, p.z); scene.add(LH); { const rk = mesh(new THREE.SphereGeometry(2.2, 16, 10), mat("#8a8a90", 0.9), 0, -0.6, 0); rk.scale.set(1, 0.5, 1); LH.add(rk); }
  const tm = mat("#ffffff", 0.6, 0, { map: stripeT("#e03a2a", "#ffffff", 6) }); tm.map.rotation = PI / 2; const tw = mesh(new THREE.CylinderGeometry(0.55, 0.8, 5.0, 20), tm, 0, 2.6, 0); LH.add(tw);
  LH.userData.lampM = mat("#fff4c0", 0.3, 0, { emissive: "#ffe08a", emissiveIntensity: 2.5 }); LH.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.6, 16), LH.userData.lampM, 0, 5.4, 0)); LH.add(mesh(new THREE.ConeGeometry(0.62, 0.5, 16), mat("#2a2a3a", 0.5), 0, 5.95, 0)); }
/* smoke + steam (EP11 upgrade) */
const SM = makeSmoke(THREE, scene, { max: 3500 });


/* EP12 lighthouse set at the end of the pier: stone platform on a rock, plank bridge, striped tower with an outside spiral stair,
   gallery with railing, lamp room (glass, rotating lens with two light beams), crank wheel; Bob's lantern, Lili's moon mirror,
   the firefly jar, the snack boat; beams + firefly swarm (EP12 upgrade). EP11's distant lighthouse is hidden. */
LH.visible = false;
const DECK = SEA_Y + 0.48, LHC = Mp(18.8, 2.4).setY(DECK), TW_H = 4.6;
const towerR = (h) => 0.78 - 0.2 * (h / TW_H);
const PIEREND = Mp(16.25, 0.45).setY(DECK);
const TH0 = Math.atan2(PIEREND.z - LHC.z, PIEREND.x - LHC.x);
const LHG = new THREE.Group(); LHG.position.copy(LHC); scene.add(LHG);
const stoneM = K.stoneM || mat("#b8b0a4", 0.9);
{ const pl = mesh(new THREE.CylinderGeometry(1.75, 1.95, 0.7, 40), stoneM, 0, -0.35, 0); LHG.add(pl);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2 + 0.3, r = 1.9 + 0.3 * hash(i); const rk = mesh(new THREE.DodecahedronGeometry(0.45 + 0.35 * hash(i * 3), 0), mat("#8a8a90", 0.95), Math.cos(a) * r, -0.6 + 0.2 * hash(i * 5), Math.sin(a) * r); rk.rotation.set(hash(i), hash(i * 2), 0); LHG.add(rk); } }
/* tower with horizontal red/white bands and a door towards the pier */
const bandT = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 256; const g = c.getContext("2d"); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#e8402e"; g.fillRect(0, i * (256 / 6), 64, 256 / 6 + 1); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const TOWER = mesh(new THREE.CylinderGeometry(towerR(TW_H), towerR(0), TW_H, 40), mat("#ffffff", 0.6, 0, { map: bandT }), 0, TW_H / 2, 0); LHG.add(TOWER);
{ const d = mesh(new RoundedBoxGeometry(0.5, 0.9, 0.1, 3, 0.04), mat("#3a7ad8", 0.5)); const a = TH0; d.position.set(Math.cos(a) * 0.74, 0.45, Math.sin(a) * 0.74); d.rotation.y = -a + PI / 2; LHG.add(d); }
/* spiral stair: 1.5 turns from the pier side up to the gallery (seaward side) */
const ST_TURN = 3 * PI, ST_N = 40;
const stairPt = (f, off = 0.33) => { const th = TH0 + ST_TURN * f, h = TW_H * f, r = towerR(h) + off; return V(LHC.x + Math.cos(th) * r, DECK + h, LHC.z + Math.sin(th) * r); };
const STAIRS = new THREE.Group(); scene.add(STAIRS);
{ const sm = mat("#c89a5a", 0.75), rm = mat("#ffffff", 0.5); for (let i = 0; i < ST_N; i++) { const f = (i + 0.5) / ST_N; const p = stairPt(f, 0.3); const th = TH0 + ST_TURN * f; const s = mesh(new RoundedBoxGeometry(0.5, 0.05, 0.24, 2, 0.015), sm); s.position.copy(p).add(V(0, -0.03, 0)); s.rotation.y = -th; STAIRS.add(s);
    if (i % 2 === 0) { const q = stairPt(f, 0.58); const post = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 6), rm); post.position.copy(q).add(V(0, 0.2, 0)); STAIRS.add(post); } }
  const pts = []; for (let i = 0; i <= 60; i++) pts.push(stairPt(i / 60, 0.58).add(V(0, 0.42, 0))); STAIRS.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.018, 6), rm)); }
/* gallery + railing, lamp room, roof */
const GAL_Y = DECK + TW_H;
{ const g = mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.08, 48), mat("#5a5a6a", 0.6), 0, TW_H - 0.04, 0); LHG.add(g); const rm = mat("#ffffff", 0.5);
  for (let i = 0; i < 28; i++) { const a = (i / 28) * PI * 2; LHG.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), rm, Math.cos(a) * 1.25, TW_H + 0.25, Math.sin(a) * 1.25)); }
  const rail = mesh(new THREE.TorusGeometry(1.25, 0.022, 8, 64), rm, 0, TW_H + 0.5, 0); rail.rotation.x = PI / 2; LHG.add(rail);
  LHG.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 32), mat("#2a2a3a", 0.5), 0, TW_H + 0.06, 0));
  LHG.add(mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.8, 32, 1, true), mat("#cfe8ff", 0.05, 0, { transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }), 0, TW_H + 0.52, 0));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; LHG.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.8, 6), mat("#2a2a3a", 0.5), Math.cos(a) * 0.47, TW_H + 0.52, Math.sin(a) * 0.47)); }
  LHG.add(mesh(new THREE.ConeGeometry(0.62, 0.55, 32), mat("#e8402e", 0.5), 0, TW_H + 1.2, 0)); LHG.add(mesh(new THREE.SphereGeometry(0.07, 12, 8), mat("#ffd23a", 0.4, 0.5), 0, TW_H + 1.5, 0)); }
const LENS = new THREE.Group(); LENS.position.set(0, TW_H + 0.5, 0); LHG.add(LENS);
const lensM = mat("#fff4c0", 0.15, 0, { emissive: "#ffe08a", emissiveIntensity: 0.05, transparent: true, opacity: 0.85 });
{ const core = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 8), lensM); LENS.add(core); for (let i = 0; i < 6; i++) { const r = mesh(new THREE.TorusGeometry(0.24, 0.02, 6, 8), lensM, 0, -0.2 + i * 0.08, 0); r.rotation.x = PI / 2; LENS.add(r); } }
const BEAMS = [0, 1].map((k) => { const b = makeBeam(THREE, { length: 40, r0: 0.18, r1: 2.6, color: "#fff2c0" }); b.mesh.rotation.y = k * PI; LENS.add(b.mesh); b.set(0); return b; });
const LHGLOW = new THREE.Sprite(new THREE.SpriteMaterial({ map: NK.glowT, color: "#ffe9a0", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); LHGLOW.scale.setScalar(2.0); LHGLOW.position.set(0, TW_H + 0.5, 0); LHG.add(LHGLOW);
/* crank wheel on the gallery (seaward-left) */
const CRANK = new THREE.Group(); { const a = TH0 + PI + 1.5; CRANK.position.set(Math.cos(a) * 1.2, TW_H + 0.62, Math.sin(a) * 1.2); CRANK.rotation.y = -a; LHG.add(CRANK); const w = new THREE.Group(); w.add(mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 20), mat("#c8a040", 0.4, 0.6))); for (let i = 0; i < 4; i++) w.add(mesh(new THREE.BoxGeometry(0.015, 0.3, 0.015), mat("#c8a040", 0.4, 0.6)).rotateZ((i * PI) / 4)); w.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8), mat("#e8402e", 0.5), 0.15, 0, 0.05).rotateX(PI / 2)); w.rotation.y = PI / 2; CRANK.add(w); CRANK.userData.w = w; }
/* plank bridge from the pier end to the platform */
const BRIDGE = new THREE.Group(); scene.add(BRIDGE);
{ const a = PIEREND.clone(), dir = V(LHC.x - a.x, 0, LHC.z - a.z); const len = dir.length() - 1.6; dir.normalize(); const n = Math.ceil(len / 0.22); const ry = Math.atan2(dir.x, dir.z);
  for (let i = 0; i < n; i++) { const p = a.clone().addScaledVector(dir, i * 0.22 + 0.1); const pl = mesh(new RoundedBoxGeometry(0.9, 0.05, 0.2, 2, 0.015), mat(i % 3 ? "#b8885a" : "#a87a4a", 0.85)); pl.position.copy(p).add(V(0, -0.03, 0)); pl.rotation.y = ry; BRIDGE.add(pl); }
  for (const s of [-1, 1]) { const q0 = a.clone().add(V(dir.z * 0.45 * s, 0.4, -dir.x * 0.45 * s)), q1 = q0.clone().addScaledVector(dir, len); BRIDGE.add(mesh(new THREE.TubeGeometry(new THREE.LineCurve3(q0, q1), 4, 0.02, 6), mat("#f4e4c4", 0.8))); } }
const bridgeAt = (k) => { const a = PIEREND.clone(), dir = V(LHC.x - a.x, 0, LHC.z - a.z); const len = dir.length() - 1.6; dir.normalize(); return a.addScaledVector(dir, k * (len + 0.2)).setY(DECK); };
const platAt = (ang, r) => V(LHC.x + Math.cos(ang) * r, DECK, LHC.z + Math.sin(ang) * r);
const galAt = (ang, r = 0.92) => V(LHC.x + Math.cos(ang) * r, GAL_Y, LHC.z + Math.sin(ang) * r);
/* Bob's big lantern */
const LANTERN = new THREE.Group(); scene.add(LANTERN); { LANTERN.add(mesh(new RoundedBoxGeometry(0.2, 0.26, 0.2, 2, 0.03), mat("#ffd84a", 0.3, 0, { emissive: "#ffc040", emissiveIntensity: 1.6, transparent: true, opacity: 0.9 }), 0, 0, 0)); LANTERN.add(mesh(new THREE.ConeGeometry(0.17, 0.1, 4), mat("#2a2a3a", 0.5), 0, 0.18, 0).rotateY(PI / 4)); LANTERN.add(mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12), mat("#2a2a3a", 0.5), 0, 0.26, 0));
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: NK.glowT, color: "#ffc860", transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.setScalar(1.2); LANTERN.add(gl); LANTERN.userData.gl = gl; LANTERN.userData.m = LANTERN.children[0].material; }
const LANTL = new THREE.PointLight("#ffc860", 0, 4, 1.6); scene.add(LANTL);
/* Lili's moon mirror on a stand */
const MIRROR = new THREE.Group(); scene.add(MIRROR); { MIRROR.add(mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.7, 8), wood9D, 0, 0.35, 0)); const piv = new THREE.Group(); piv.position.y = 0.75; MIRROR.add(piv); MIRROR.userData.piv = piv;
  piv.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 40), mat("#e0e8ff", 0.04, 1.0), 0, 0, 0).rotateX(PI / 2)); const fr = mesh(new THREE.TorusGeometry(0.43, 0.035, 8, 40), mat("#3aa85a", 0.4)); piv.add(fr); piv.add(mesh(new THREE.CircleGeometry(0.4, 40), mat("#ffffff", 0.05, 0, { emissive: "#dfe8ff", emissiveIntensity: 0.0 }), 0, 0, 0.022)); MIRROR.userData.face = piv.children[2]; }
const MBEAM = makeBeam(THREE, { length: 12, r0: 0.3, r1: 0.7, color: "#dfe8ff" }); scene.add(MBEAM.mesh); MBEAM.set(0);
const MSPOT = new THREE.Sprite(new THREE.SpriteMaterial({ map: NK.glowT, color: "#e8f0ff", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); MSPOT.scale.setScalar(0.6); scene.add(MSPOT);
/* firefly jar */
const JAR = new THREE.Group(); scene.add(JAR); { JAR.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 20, 1, true), mat("#dff4ff", 0.05, 0, { transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }))); const lid = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.035, 20), mat("#e8402e", 0.5), 0, 0.12, 0); JAR.add(lid); JAR.userData.lid = lid;
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: NK.glowT, color: "#fff07a", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.setScalar(0.7); JAR.add(gl); JAR.userData.gl = gl; }
/* Klik's bread roll from Nana's bakery (he munches all episode) */
const KROLL = new THREE.Group(); scene.add(KROLL); { const b = mesh(new THREE.SphereGeometry(0.07, 14, 10), mat("#d8964a", 0.6, 0, { clearcoat: 0.4 })); b.scale.set(1.3, 0.75, 1); KROLL.add(b); KROLL.userData.m = b.material; }
/* the snack boat (a clone of Blu's boat with fish crates) */
const FB = SB.clone(); scene.add(FB); { for (let i = 0; i < 3; i++) { const c = mesh(new RoundedBoxGeometry(0.34, 0.2, 0.26, 2, 0.02), wood9, -0.5 + i * 0.4, 0.55, 0); FB.add(c); const f = mesh(new THREE.SphereGeometry(0.06, 10, 8), mat("#7ac8ff", 0.4, 0.3), -0.5 + i * 0.4, 0.68, 0); f.scale.set(1.8, 0.7, 0.7); FB.add(f); } }
const FBL = new THREE.PointLight("#ffd890", 0, 5, 1.6); scene.add(FBL);
const FBLAMP = new THREE.Sprite(new THREE.SpriteMaterial({ map: NK.glowT, color: "#ffd890", transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })); FBLAMP.scale.setScalar(0.9); scene.add(FBLAMP);
/* the firefly swarm (EP12 upgrade) */
const SW = makeSwarm(THREE, scene, { n: 140, glowT: NK.glowT, size: 0.24 });
const WIND12 = new THREE.Group(); scene.add(WIND12);


/* EP13 "Lili's Moon Rocket": a launch meadow west of the cottage (open grass, the cottage and treehouse behind), a pond, Lili's water rocket
   with fins, a swelling body and a parachute with a "HELLO MOON!" note, a floor pump, Klik's fizzy lemonade, Blu's bucket, a picnic blanket;
   the lighthouse is lit again (EP12). Upgrade: spray.js (water drops, splashes, foam, rocket trail with gravity). */
[FB, LANTERN, MIRROR, JAR, KROLL, FBLAMP].forEach((o) => (o.visible = false)); SW.P.visible = false; LANTL.intensity = 0; FBL.intensity = 0;
const LP = V(-26.5, 0, -10.5); LP.y = groundH(LP.x, LP.z);
const FW13 = V(0.38, 0, 0.93).normalize(), RT13 = V(0.93, 0, -0.38).normalize();             // FW13: from the pad toward the audience; RT13: audience's right
const Lp = (x, y, dy) => { const p = LP.clone().addScaledVector(RT13, x).addScaledVector(FW13, y); p.y = dy === undefined ? groundH(p.x, p.z) : groundH(p.x, p.z) + dy; return p; };
const LROT = Math.atan2(FW13.x, FW13.z);
NK.MOON.scale.setScalar(44);
/* launch pad: round wooden deck on three short legs, a launch rod, a little ladder sign */
const PAD = new THREE.Group(); PAD.position.copy(LP); PAD.rotation.y = LROT; scene.add(PAD);
{ PAD.add(mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.08, 28), wood9, 0, 0.16, 0)); for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2; PAD.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.14, 8), wood9D, Math.cos(a) * 0.34, 0.06, Math.sin(a) * 0.34)); }
  PAD.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), mat("#c8c8d0", 0.3, 0.8), 0, 0.45, 0));
  const ring = mesh(new THREE.TorusGeometry(0.43, 0.025, 8, 32), mat("#ffd23a", 0.4), 0, 0.2, 0); ring.rotation.x = PI / 2; PAD.add(ring);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; PAD.add(mesh(new THREE.BoxGeometry(0.06, 0.012, 0.16), mat(i % 2 ? "#ffffff" : "#e8402e", 0.5), Math.cos(a) * 0.3, 0.205, Math.sin(a) * 0.3).rotateY(-a)); } }
/* Lili's water rocket */
const ROCKET = new THREE.Group(); scene.add(ROCKET); const RBODY = new THREE.Group(); ROCKET.add(RBODY);
const rocketM = mat("#ff6a5a", 0.35, 0, { clearcoat: 0.6 }), rocketW = mat("#ffffff", 0.35, 0, { clearcoat: 0.6 });
{ const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new THREE.Vector2(0.03 + 0.13 * Math.sin(Math.min(1, u * 1.5) * PI * 0.5) * (u > 0.85 ? 1 - (u - 0.85) * 2.5 : 1), u * 0.62)); }
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), rocketW); body.castShadow = true; RBODY.add(body);
  for (const y of [0.18, 0.42]) { const b = mesh(new THREE.CylinderGeometry(0.162, 0.162, 0.06, 28), rocketM, 0, y, 0); RBODY.add(b); }
  const win = mesh(new THREE.CircleGeometry(0.055, 20), mat("#7ad0ff", 0.1, 0, { emissive: "#3a8ad8", emissiveIntensity: 0.4 }), 0, 0.3, 0.163); RBODY.add(win); RBODY.add(mesh(new THREE.TorusGeometry(0.058, 0.01, 6, 20), mat("#ffd23a", 0.4), 0, 0.3, 0.164)); }
const NOSE = mesh(new THREE.ConeGeometry(0.12, 0.24, 28), rocketM, 0, 0.74, 0); ROCKET.add(NOSE);
for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2 + 0.5; const f = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.14, -0.06), new THREE.Vector2(0.14, -0.02), new THREE.Vector2(0, 0.2)]), { depth: 0.015, bevelEnabled: false }), mat("#3a7ad8", 0.4));
  const g = new THREE.Group(); g.rotation.y = -a; f.position.set(0.1, 0.08, -0.0075); g.add(f); ROCKET.add(g); }
ROCKET.add(mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.05, 12), mat("#2a2a3a", 0.5), 0, -0.01, 0));
/* parachute: folded bundle on the nose, opens into a striped canopy with strings and the note */
const CHUTEG = new THREE.Group(); scene.add(CHUTEG);
const canT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d"); for (let i = 0; i < 8; i++) { g.fillStyle = ["#ff6a5a", "#ffd23a", "#5ac8ff", "#8ae05a"][i % 4]; g.fillRect(i * 32, 0, 32, 64); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const CANOPY = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 10, 0, PI * 2, 0, PI * 0.42), mat("#ffffff", 0.7, 0, { map: canT, side: THREE.DoubleSide })); CHUTEG.add(CANOPY); CANOPY.position.y = 1.0;
const STRINGS13 = []; for (let i = 0; i < 8; i++) { const s = mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 4), mat("#ffffff", 0.6)); CHUTEG.add(s); STRINGS13.push(s); }
const NOTE = new THREE.Group(); scene.add(NOTE); { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#fff8e0"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#e8402e"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 120);
  g.fillStyle = "#3a3a8a"; g.font = "bold 44px Fredoka, sans-serif"; g.textAlign = "center"; g.fillText("HELLO", 128, 56); g.fillText("MOON!", 128, 104); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const pm = mesh(new THREE.PlaneGeometry(0.34, 0.17), mat("#ffffff", 0.7, 0, { map: t, side: THREE.DoubleSide })); pm.position.y = -0.09; NOTE.add(pm); NOTE.userData.p = pm; }
const BUNDLE = mesh(new THREE.SphereGeometry(0.07, 12, 8), mat("#ffd23a", 0.7, 0, { map: canT })); BUNDLE.scale.set(1, 0.6, 1); scene.add(BUNDLE);
/* floor pump with hose to the rocket */
const PUMP = new THREE.Group(); scene.add(PUMP); { PUMP.add(mesh(new RoundedBoxGeometry(0.26, 0.03, 0.12, 2, 0.01), mat("#2a2a3a", 0.5), 0, 0.015, 0)); PUMP.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.55, 14), mat("#3aa85a", 0.35, 0.2), 0, 0.3, 0));
  const h = new THREE.Group(); PUMP.add(h); PUMP.userData.h = h; h.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 8), mat("#c8c8d0", 0.3, 0.8), 0, 0.2, 0)); h.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 10), mat("#2a2a3a", 0.6), 0, 0.42, 0).rotateZ(PI / 2)); }
const HOSE13 = mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(0, 0, 0), V(1, 0, 0)), 8, 0.012, 6), mat("#2a2a3a", 0.6)); scene.add(HOSE13);
/* Klik's fizzy lemonade, Blu's bucket, Pip's cookie basket, the picnic blanket, the pond */
const LEMON = new THREE.Group(); scene.add(LEMON); { LEMON.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 16), mat("#ffe85a", 0.1, 0, { transparent: true, opacity: 0.85, clearcoat: 1 }), 0, 0.1, 0)); LEMON.add(mesh(new THREE.CylinderGeometry(0.02, 0.045, 0.07, 14), mat("#ffe85a", 0.1, 0, { transparent: true, opacity: 0.85 }), 0, 0.235, 0)); LEMON.add(mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.02, 12), mat("#3aa85a", 0.5), 0, 0.275, 0));
  LEMON.add(mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.06, 16), mat("#ffffff", 0.6), 0, 0.1, 0)); }
const BUCKET = new THREE.Group(); scene.add(BUCKET); { BUCKET.add(mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.16, 18, 1, true), mat("#3a7ad8", 0.4, 0, { side: THREE.DoubleSide }), 0, 0.08, 0)); BUCKET.add(mesh(new THREE.CircleGeometry(0.1, 18), mat("#7ad0ff", 0.05, 0, { transparent: true, opacity: 0.8 }), 0, 0.12, 0).rotateX(-PI / 2));
  const hd = mesh(new THREE.TorusGeometry(0.11, 0.008, 6, 16, PI), mat("#c8c8d0", 0.3, 0.8), 0, 0.16, 0); BUCKET.add(hd); }
const BLANKET = new THREE.Group(); scene.add(BLANKET); { const ct = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#ffffff" : "#ff7a8a"; g.fillRect(i * 16, j * 16, 16, 16); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  BLANKET.add(mesh(new THREE.PlaneGeometry(1.5, 1.1), mat("#ffffff", 0.9, 0, { map: ct }), 0, 0.012, 0).rotateX(-PI / 2));
  const cm = mat("#d8964a", 0.6), chm = mat("#ffd23a", 0.5); for (let i = 0; i < 5; i++) { const c = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16), cm, -0.4 + i * 0.2, 0.03, 0.25 * Math.sin(i * 2)); BLANKET.add(c); }
  const ch = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 3, 1, false, 0, PI * 0.6), chm, 0.35, 0.06, -0.2); BLANKET.add(ch); BLANKET.add(mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 14), mat("#ffe85a", 0.1, 0, { transparent: true, opacity: 0.85 }), -0.1, 0.07, -0.3)); }
const PONDC = Lp(3.3, -1.7); const POND = new THREE.Group(); POND.position.copy(PONDC); scene.add(POND);
const pondY = PONDC.y + 0.03;
{ const w = mesh(new THREE.CircleGeometry(1.15, 40), mat("#3a9ad8", 0.05, 0, { clearcoat: 1, transparent: true, opacity: 0.92, emissive: "#1a4a80", emissiveIntensity: 0.25 }), 0, 0.03, 0); w.rotation.x = -PI / 2; POND.add(w); POND.userData.w = w;
  for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; const s = mesh(new THREE.DodecahedronGeometry(0.11 + 0.06 * hash(i), 0), mat("#9a9aa4", 0.9), Math.cos(a) * 1.2, 0.03, Math.sin(a) * 1.2); s.rotation.set(hash(i), hash(i * 2), 0); s.scale.y = 0.6; POND.add(s); }
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4, r = 0.5 + 0.35 * hash(i * 9); const lp = mesh(new THREE.CircleGeometry(0.13, 16, 0.3, PI * 1.8), mat("#5ac85a", 0.6), Math.cos(a) * r, 0.04, Math.sin(a) * r); lp.rotation.x = -PI / 2; POND.add(lp); } }
const RIPPLES = []; for (let i = 0; i < 4; i++) { const r = mesh(new THREE.RingGeometry(0.9, 1.0, 40), mat("#ffffff", 0.3, 0, { transparent: true, opacity: 0, depthWrite: false })); r.rotation.x = -PI / 2; scene.add(r); RIPPLES.push(r); }
/* dark storm clouds for the teaser (far over the sea) */
const STORM = new THREE.Group(); scene.add(STORM); { const cm = mat("#7a7a98", 0.9, 0, { emissive: "#2a2a44", emissiveIntensity: 0.6 }); for (let i = 0; i < 12; i++) { const c = mesh(new THREE.SphereGeometry(2.2 + 1.5 * hash(i), 16, 12), cm, (hash(i * 3) - 0.5) * 18, (hash(i * 5) - 0.5) * 2.5, (hash(i * 7) - 0.5) * 6); c.scale.y = 0.55; STORM.add(c); } STORM.visible = false; }
const FLASH13 = new THREE.PointLight("#dfe8ff", 0, 200, 0); scene.add(FLASH13);
const SPR = makeSpray(THREE, scene, { max: 5000, ground: (x, z) => { const d = Math.hypot(x - PONDC.x, z - PONDC.z); return d < 1.15 ? pondY - 0.05 : groundH(x, z) + 0.01; } });


/* EP14 "The Big Storm": Blu's boat Sunny drifts off from the pier in a storm; a rope, Klik's fishing rod with a cookie, a fish, puddles on the beach.
   Reuses EP4 weather.js (rain, wet surfaces, grey sky, puddles, rainbow) and EP13 spray.js; EP14 upgrade: storm.js (lightning bolts + wind-slanted rain). */
[ROCKET, CHUTEG, NOTE, BUNDLE, PUMP, HOSE13, LEMON, BUCKET, BLANKET, POND, PAD, STORM, ...RIPPLES].forEach((o) => (o.visible = false)); FLASH13.intensity = 0; NK.MOON.scale.setScalar(26);
const WXSKIP = [bob, lili, klik, pip, nana, blu]; const WX = makeWeather(THREE, scene, WV, groundH, { skip: WXSKIP });
let SEA14 = null; scene.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.parameters && o.geometry.parameters.radius === 520) SEA14 = o; }); if (SEA14) WXSKIP.push(SEA14);
const SHORE14 = []; scene.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.type === "TubeGeometry" && o.material && o.material.transparent) { o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius > 30) SHORE14.push(o); } });
const WIRES14 = []; scene.children.forEach((o) => { if (o.isMesh && o.geometry && o.geometry.type === "TubeGeometry" && o.material && o.material.type === "MeshBasicMaterial") { o.geometry.computeBoundingSphere(); const s = o.geometry.boundingSphere; WIRES14.push({ o, c: s.center.clone().applyMatrix4(o.matrixWorld), r: s.radius }); } });
const SEA14M = SEA14 ? { r: SEA14.material.roughness, cr: SEA14.material.clearcoatRoughness, cc: SEA14.material.clearcoat } : null;
const STK = makeStorm(THREE, scene, { n: 1800, splash: 0, size: 14, ground: (x, z) => surf9(V(x, 0, z)) });
const DOCKP = Mp(16.6, -1.75);
/* the mooring rope (a tube rebuilt every frame) */
const ROPE14 = mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(0, 0, 0), V(1, 0, 0)), 24, 0.018, 6), mat("#e8d4a0", 0.8)); scene.add(ROPE14);
const POST14 = mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.5, 10), wood9D); scene.add(POST14);
/* Klik's fishing rod, line, bobber, cookie; the cheeky fish */
const ROD = new THREE.Group(); scene.add(ROD); { const r = mesh(new THREE.CylinderGeometry(0.008, 0.016, 1.3, 8), mat("#8a5a30", 0.6), 0, 0.65, 0); ROD.add(r); ROD.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 12), mat("#c8c8d0", 0.3, 0.8), 0.03, 0.18, 0).rotateZ(PI / 2)); }
const FLINE = mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(0, 0, 0), V(1, 0, 0)), 16, 0.004, 4), mat("#ffffff", 0.5)); scene.add(FLINE);
const COOKIE = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.018, 16), mat("#d8964a", 0.6)); scene.add(COOKIE);
{ for (let i = 0; i < 5; i++) COOKIE.add(mesh(new THREE.SphereGeometry(0.008, 6, 4), mat("#4a2a1a", 0.6), (hash(i) - 0.5) * 0.06, 0.01, (hash(i * 3) - 0.5) * 0.06)); }
const FISH = new THREE.Group(); scene.add(FISH); { const b = mesh(new THREE.SphereGeometry(0.1, 16, 12), mat("#ff8a3a", 0.4, 0, { clearcoat: 0.6 })); b.scale.set(1.5, 0.9, 0.7); FISH.add(b);
  const tl = mesh(new THREE.ConeGeometry(0.07, 0.12, 4), mat("#ffb03a", 0.4)); tl.rotation.z = PI / 2; tl.position.x = -0.19; FISH.add(tl); FISH.userData.tail = tl;
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.024, 10, 8), mat("#ffffff", 0.2), 0.08, 0.03, s * 0.055); FISH.add(e); FISH.add(mesh(new THREE.SphereGeometry(0.012, 8, 6), mat("#1a1a2a", 0.2), 0.095, 0.035, s * 0.07)); } }
/* puddles on the beach between the stalls and the pier */
const PUDS14 = [[3.1, -1.1, 0.55, 1], [2.2, 0.35, 0.6, 2], [3.3, 1.35, 0.5, 3], [1.5, -0.7, 0.45, 4]].map(([a, b, r, s]) => { const p = Mp(a, b); return { p, r, m: WX.puddle(p.x, p.z, r, s, (x, z) => surf9(V(x, 0, z))) }; });
const RBWC14 = Mp(34, -34).setY(SEA_Y - 3); const RBW14 = STK.rainbow(RBWC14, 30, Mp(15, 0).sub(RBWC14).setY(0).normalize());
/* lighthouse search beam reuse: the lamp of EP12 */
const SPR14 = makeSpray(THREE, scene, { max: 3000, ground: (x, z) => Math.max(surf9(V(x, 0, z)), SEA_Y) });
const BOLTS14 = [[3.6, 1], [23.0, 2], [48.0, 3], [69.0, 4], [151.0, 5]].map(([t0, s]) => { const a = Mp(40 + 12 * hash(s), -30 + 25 * hash(s * 3)); return STK.bolt(t0, a.clone().setY(38), a.clone().setY(SEA_Y), s); });


/* EP15 "Pip's Birthday Surprise": the launch meadow of EP13 becomes a party place: two striped poles for a "HAPPY BIRTHDAY PIP!" banner,
   a table with a long cloth and a cake with five candles, gift boxes to hide behind, a wobbly crate stack, a balloon box with a map inside.
   Upgrade: balloon.js (helium balloons on strings that lag, sway, carry things away and pop). */
[ROPE14, POST14, ROD, FLINE, COOKIE, FISH, ...PUDS14.map((p) => p.m.m), RBW14.mesh].forEach((o) => (o.visible = false)); POND.visible = true;
const BL = makeBalloons(THREE, scene);
const BCOL = ["#ff5a7a", "#ffd23a", "#5ab8ff", "#7ad06a", "#c07aff", "#ff9a3a"];
/* striped poles */
const POLEX = 1.7, POLEY = -0.6, POLE_TOP = 2.3;
const POLES15 = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.copy(Lp(s * POLEX, POLEY)); scene.add(g); for (let i = 0; i < 8; i++) g.add(mesh(new THREE.CylinderGeometry(0.045, 0.05, POLE_TOP / 8, 12), mat(i % 2 ? "#ffffff" : "#ff5a7a", 0.45), 0, (i + 0.5) * POLE_TOP / 8, 0));
  g.add(mesh(new THREE.SphereGeometry(0.075, 16, 12), mat("#ffd23a", 0.3, 0.2), 0, POLE_TOP + 0.05, 0)); g.add(mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.06, 16), wood9D, 0, 0.03, 0)); return g; });
const poleTop = (s) => POLES15[s < 0 ? 0 : 1].position.clone().add(V(0, POLE_TOP - 0.06, 0));
const poleBase = (s) => POLES15[s < 0 ? 0 : 1].position.clone().add(V(0, 0.35, 0));
/* the banner: a cloth strip (canvas text) that hangs from two corner points, or lies flat */
const banT = (() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 136; const g = c.getContext("2d"); g.fillStyle = "#fff6e0"; g.fillRect(0, 0, 1024, 136);
  for (let i = 0; i < 26; i++) { g.fillStyle = BCOL[i % 6]; g.beginPath(); g.moveTo(i * 40, 0); g.lineTo(i * 40 + 40, 0); g.lineTo(i * 40 + 20, 22); g.fill(); }
  g.font = "700 74px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; const txt = "HAPPY BIRTHDAY PIP!"; let x = 512 - g.measureText(txt).width / 2;
  for (const [i, ch] of [...txt].entries()) { g.fillStyle = BCOL[i % 6]; g.strokeStyle = "#5a3a2a"; g.lineWidth = 5; const w = g.measureText(ch).width; g.textAlign = "left"; g.strokeText(ch, x, 82); g.fillText(ch, x, 82); x += w; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
const BAN_W = 3.0, BAN_H = 0.4;
const BANNER = new THREE.Mesh(new THREE.PlaneGeometry(BAN_W, BAN_H, 28, 2), new THREE.MeshStandardMaterial({ map: banT, roughness: 0.8, side: THREE.DoubleSide })); BANNER.castShadow = true; BANNER.frustumCulled = false; scene.add(BANNER);
const setBanner = (L, R, hang, sag, flut, t) => { const P = BANNER.geometry.attributes.position; const nx = 29; const hd = hang.clone().normalize();
  for (let j = 0; j < 3; j++) for (let i = 0; i < nx; i++) { const u = i / (nx - 1), v = j / 2; const p = L.clone().lerp(R, u); const s = Math.sin(u * PI); p.y -= sag * s; p.addScaledVector(hd, v * BAN_H);
      p.x += flut * s * Math.sin(t * 6 + u * 9 + v * 2) * 0.05; p.z += flut * s * Math.cos(t * 5 + u * 7) * 0.05; P.setXYZ(j * nx + i, p.x, p.y, p.z); }
  P.needsUpdate = true; BANNER.geometry.computeVertexNormals(); BANNER.geometry.computeBoundingSphere(); };
const BROLL = new THREE.Group(); scene.add(BROLL); { const r = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.55, 16), new THREE.MeshStandardMaterial({ map: banT, roughness: 0.8 })); r.rotation.z = PI / 2; BROLL.add(r); BROLL.add(mesh(new THREE.TorusGeometry(0.072, 0.012, 6, 16), mat("#ff5a7a", 0.5), 0, 0, 0).rotateY(PI / 2)); }
/* table with a long cloth, the cake with five candles */
const TABLEP = Lp(0, -0.1);
const TABLE15 = new THREE.Group(); TABLE15.position.copy(TABLEP); TABLE15.rotation.y = LROT; TABLE15.scale.set(1, 0.82, 1); scene.add(TABLE15);
{ TABLE15.add(mesh(new THREE.BoxGeometry(1.3, 0.04, 0.62), wood9, 0, 0.55, 0)); const cl = mesh(new THREE.BoxGeometry(1.34, 0.5, 0.66), mat("#ff9ab8", 0.85), 0, 0.3, 0); TABLE15.add(cl);
  for (let i = 0; i < 14; i++) TABLE15.add(mesh(new THREE.SphereGeometry(0.035, 10, 8), mat("#ffffff", 0.6), -0.62 + i * 0.095, 0.08, 0.335)); TABLE15.add(mesh(new THREE.BoxGeometry(1.36, 0.06, 0.68), mat("#ffffff", 0.7), 0, 0.53, 0)); }
const CAKE15 = new THREE.Group(); TABLE15.add(CAKE15); CAKE15.position.set(0, 0.57, 0);
const FLAMES = [];
{ CAKE15.add(mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.16, 32), mat("#fff0d8", 0.6), 0, 0.08, 0)); CAKE15.add(mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.03, 32), mat("#ff7aa8", 0.5), 0, 0.15, 0));
  CAKE15.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 32), mat("#fff0d8", 0.6), 0, 0.22, 0)); CAKE15.add(mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.025, 32), mat("#7ac8ff", 0.5), 0, 0.27, 0));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; CAKE15.add(mesh(new THREE.SphereGeometry(0.025, 8, 6), mat(BCOL[i % 6], 0.4), Math.cos(a) * 0.24, 0.17, Math.sin(a) * 0.24)); }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 + 0.3; const x = Math.cos(a) * 0.1, z = Math.sin(a) * 0.1; CAKE15.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 8), mat(BCOL[i], 0.4), x, 0.33, z));
    const f = mesh(new THREE.ConeGeometry(0.014, 0.04, 8), new THREE.MeshBasicMaterial({ color: "#ffcc4a" }), x, 0.4, z); f.userData.glow = mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffe08a", transparent: true, opacity: 0.35, depthWrite: false }), 0, -0.005, 0); f.add(f.userData.glow); CAKE15.add(f); FLAMES.push(f); } }
const CANDLEL = new THREE.PointLight("#ffb050", 0, 3, 2); CAKE15.add(CANDLEL); CANDLEL.position.set(0, 0.5, 0);
/* gift boxes (hiding places) */
const GIFTS = [[-0.95, 0.12, 0.62, 0.5, 0], [0.95, 0.12, 0.55, 0.48, 1], [-2.55, 0.15, 0.7, 0.62, 2], [2.55, 0.15, 0.62, 0.56, 3]].map(([x, y, w, h, i]) => { const g = new THREE.Group(); g.position.copy(Lp(x, y)); g.rotation.y = LROT + (i - 1.5) * 0.15; scene.add(g);
  g.add(mesh(new RoundedBoxGeometry(w, h, w * 0.9, 3, 0.03), mat(BCOL[(i + 2) % 6], 0.5), 0, h / 2, 0)); g.add(mesh(new THREE.BoxGeometry(w + 0.01, h + 0.01, 0.08), mat(BCOL[(i + 4) % 6], 0.45), 0, h / 2, 0)); g.add(mesh(new THREE.BoxGeometry(0.08, h + 0.01, w * 0.9 + 0.01), mat(BCOL[(i + 4) % 6], 0.45), 0, h / 2, 0));
  for (const s of [-1, 1]) { const b = mesh(new THREE.TorusGeometry(0.07, 0.025, 8, 16), mat(BCOL[(i + 4) % 6], 0.45), s * 0.06, h + 0.04, 0); b.rotation.set(0, 0, s * 0.6); g.add(b); } return g; });
/* wobbly crate stack */
const CRATE15 = [0, 1, 2].map((i) => { const c = mesh(new RoundedBoxGeometry(0.46, 0.4, 0.46, 2, 0.02), wood9, 0, 0, 0); scene.add(c); for (const s of [-1, 1]) c.add(mesh(new THREE.BoxGeometry(0.47, 0.05, 0.47), wood9D, 0, s * 0.13, 0)); return c; });
const CRATEP = Lp(-1.2, -0.75);
/* balloon box (the map is inside) and the map */
const BBOX = new THREE.Group(); BBOX.position.copy(Lp(-2.3, -0.9)); BBOX.rotation.y = LROT + 0.4; scene.add(BBOX); { BBOX.add(mesh(new THREE.BoxGeometry(0.5, 0.32, 0.4), mat("#d8a868", 0.8), 0, 0.16, 0)); for (const s of [-1, 1]) { const f = mesh(new THREE.BoxGeometry(0.5, 0.015, 0.2), mat("#c89858", 0.8), 0, 0.32, s * 0.24); f.rotation.x = s * 0.9; BBOX.add(f); } }
const mapT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 200; const g = c.getContext("2d"); g.fillStyle = "#f2dfae"; g.fillRect(0, 0, 256, 200); g.strokeStyle = "#8a6a3a"; g.lineWidth = 6; g.strokeRect(6, 6, 244, 188);
  g.fillStyle = "#7ac0a0"; g.beginPath(); g.ellipse(120, 105, 80, 55, 0.3, 0, PI * 2); g.fill(); g.setLineDash([10, 8]); g.strokeStyle = "#c0402a"; g.lineWidth = 5; g.beginPath(); g.moveTo(60, 150); g.quadraticCurveTo(110, 60, 170, 95); g.stroke(); g.setLineDash([]);
  g.lineWidth = 8; g.beginPath(); g.moveTo(160, 82); g.lineTo(182, 108); g.moveTo(182, 82); g.lineTo(160, 108); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const MAP15 = mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshStandardMaterial({ map: mapT, roughness: 0.9, side: THREE.DoubleSide })); scene.add(MAP15);
/* Pip's stool behind the table */
const STOOL = new THREE.Group(); scene.add(STOOL); { STOOL.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20), mat("#ffd23a", 0.5), 0, 0.33, 0)); for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2 + 0.78; STOOL.add(mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.32, 8), wood9D, Math.cos(a) * 0.14, 0.16, Math.sin(a) * 0.14)); } }
/* Klik's snack */
const SNACK15 = COOKIE.clone(); SNACK15.scale.setScalar(1.6); scene.add(SNACK15);
/* rubber scrap left on Bob's helmet after the big pop */
const SCRAP = mesh(new THREE.SphereGeometry(0.06, 10, 6, 0, PI * 2, 0, PI * 0.45), mat("#ff5a7a", 0.3, 0, { clearcoat: 1 })); scene.add(SCRAP);


/* EP16 "The Treasure Map": the party meadow the day after. A big rock, a palm with two trunks far back, three holes (Bob's wrong one,
   Klik's sniffing one, the right one at the X), an old boot, a coconut, a treasure chest with six friendship bracelets and a cookie.
   Upgrade: dig.js (holes that open and fill, soil piles, flying clumps; anything below ground rises out of them). */
[BANNER, BROLL, TABLE15, STOOL, SNACK15, SCRAP, ...POLES15, ...GIFTS, ...CRATE15].forEach((o) => (o.visible = false)); POND.visible = true;
const DG = makeDig(THREE, scene, { ground: (x, z) => surf9(V(x, 0, z)) });
const ROCKP = Lp(-2.5, -1.6), PALMP = Lp(3.2, -2.9), XP16 = Lp(0.35, -0.85), H1P = Lp(-1.0, 2.0), H2P = Lp(1.5, 2.0), MAPG = Lp(-0.2, 1.3), CHESTP = Lp(0.35, -0.25), SH0 = Lp(0.95, 0.42);
const H1 = DG.hole(H1P, { r: 0.38, pileDir: FW13.clone().negate() }), H2 = DG.hole(H2P, { r: 0.32, pileDir: RT13.clone() }), H3 = DG.hole(XP16, { r: 0.4, pileDir: RT13.clone().negate().add(FW13.clone().multiplyScalar(-0.7)) });
/* the big rock */
const ROCK16 = (() => { const g = new THREE.IcosahedronGeometry(0.55, 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = V(P.getX(i), P.getY(i), P.getZ(i)); const n = 1 + 0.12 * Math.sin(v.x * 7.1 + v.y * 3.3) + 0.08 * Math.sin(v.z * 9.7 - v.x * 4.1); v.multiplyScalar(n); P.setXYZ(i, v.x, v.y * 0.72, v.z); } g.computeVertexNormals();
  const m = mesh(g, mat("#9a9a94", 0.85)); m.position.copy(ROCKP); m.position.y = surf9(ROCKP) + 0.28; m.rotation.y = 0.7; m.castShadow = true; m.receiveShadow = true; scene.add(m);
  for (let i = 0; i < 3; i++) { const s = mesh(new THREE.IcosahedronGeometry(0.12 + 0.05 * i, 1), mat("#8a8a84", 0.9)); const p = Lp(-2.5 + [0.7, -0.6, 0.3][i], -1.6 + [0.3, 0.4, -0.6][i]); s.position.copy(p); s.position.y = surf9(p) + 0.05; s.castShadow = true; scene.add(s); }
  for (let i = 0; i < 5; i++) { const ms = mesh(new THREE.SphereGeometry(0.08, 8, 6), mat("#6a9a4a", 0.95)); ms.position.set(Math.cos(i * 1.3) * 0.42, 0.28 + 0.05 * Math.sin(i), Math.sin(i * 1.3) * 0.42); ms.scale.y = 0.4; m.add(ms); } return m; })();
/* the palm with two trunks */
const PALM16 = new THREE.Group(); PALM16.position.copy(PALMP); PALM16.position.y = surf9(PALMP) - 0.05; scene.add(PALM16);
{ const barkM = mat("#a8784a", 0.9), leafM = mat("#4aa83a", 0.7, 0, { side: THREE.DoubleSide });
  [-1, 1].forEach((s) => { const top = V(s * 0.9, 2.7 + 0.2 * s, 0.1 * s); const curve = new THREE.QuadraticBezierCurve3(V(s * 0.08, 0, 0), V(s * 0.1, 1.4, 0), top); const tr = mesh(new THREE.TubeGeometry(curve, 24, 0.09, 10), barkM); tr.castShadow = true; PALM16.add(tr);
    for (let k = 0; k < 9; k++) { const r = mesh(new THREE.TorusGeometry(0.095, 0.02, 6, 14), mat("#8a5a34", 0.9)); const p = curve.getPoint(0.1 + k * 0.1); r.position.copy(p); r.lookAt(p.clone().add(curve.getTangent(0.1 + k * 0.1))); PALM16.add(r); }
    for (let k = 0; k < 7; k++) { const a = (k / 7) * PI * 2; const lf = mesh(new THREE.ConeGeometry(0.16, 1.1, 6, 1, true), leafM); lf.scale.set(1, 1, 0.2); lf.position.copy(top).add(V(Math.cos(a) * 0.45, -0.12, Math.sin(a) * 0.45)); lf.rotation.set(0, -a, 0); lf.rotateZ(1.25); lf.castShadow = true; PALM16.add(lf); }
    for (let k = 0; k < 3; k++) PALM16.add(mesh(new THREE.SphereGeometry(0.09, 12, 10), mat("#6a4a2a", 0.8), top.x + Math.cos(k * 2.1) * 0.12, top.y - 0.12, top.z + Math.sin(k * 2.1) * 0.12)); }); }
/* the shovel (origin at the blade tip, handle along +Y) */
const SHOVEL = new THREE.Group(); scene.add(SHOVEL);
{ const bl = mesh(new THREE.BoxGeometry(0.2, 0.24, 0.02), mat("#b8c0c8", 0.35, 0.8), 0, 0.12, 0); SHOVEL.add(bl); SHOVEL.add(mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.72, 10), wood9D, 0, 0.6, 0)); const gr = mesh(new THREE.BoxGeometry(0.14, 0.03, 0.03), mat("#ff5a3a", 0.5), 0, 0.97, 0); SHOVEL.add(gr); SHOVEL.traverse((o) => (o.castShadow = true)); }
/* the old boot */
const BOOT16 = new THREE.Group(); scene.add(BOOT16);
{ const lm = mat("#7a4a2a", 0.75); BOOT16.add(mesh(new RoundedBoxGeometry(0.13, 0.035, 0.26, 2, 0.015), mat("#3a2a1a", 0.9), 0, 0.018, 0.02)); const up = mesh(new THREE.CapsuleGeometry(0.055, 0.12, 6, 12), lm, 0, 0.07, 0.06); up.rotation.x = PI / 2; up.scale.set(1, 1, 0.8); BOOT16.add(up);
  BOOT16.add(mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.16, 14), lm, 0, 0.13, -0.05)); for (let i = 0; i < 3; i++) BOOT16.add(mesh(new THREE.SphereGeometry(0.01, 6, 4), mat("#e8d8b0", 0.6), 0, 0.12 - i * 0.025, 0.02 + i * 0.03)); BOOT16.traverse((o) => (o.castShadow = true)); }
/* the coconut */
const COCO16 = mesh(new THREE.SphereGeometry(0.1, 18, 14), mat("#6a4628", 0.95)); COCO16.castShadow = true; scene.add(COCO16); for (let i = 0; i < 3; i++) COCO16.add(mesh(new THREE.SphereGeometry(0.014, 6, 4), mat("#2a1a0a", 0.9), Math.cos(i * 2.1) * 0.03, 0.095, Math.sin(i * 2.1) * 0.03));
/* the X of two twigs */
const XMARK = new THREE.Group(); XMARK.position.copy(XP16); XMARK.position.y = surf9(XP16) + 0.02; scene.add(XMARK); [-1, 1].forEach((s) => { const tw = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 8), wood9D); tw.quaternion.setFromUnitVectors(V(0, 1, 0), RT13.clone().addScaledVector(FW13, s).normalize()); tw.position.y = s * 0.01; tw.castShadow = true; XMARK.add(tw); });
/* the treasure chest: lid on a hinge at the back, gold inside, warm light */
const CHEST16 = new THREE.Group(); scene.add(CHEST16); const LID16 = new THREE.Group();
{ const wd = mat("#8a5a30", 0.7), gd = mat("#ffc83a", 0.25, 0.9); CHEST16.add(mesh(new RoundedBoxGeometry(0.48, 0.26, 0.32, 2, 0.02), wd, 0, 0.13, 0));
  for (const x of [-0.17, 0.17]) CHEST16.add(mesh(new THREE.BoxGeometry(0.035, 0.265, 0.325), gd, x, 0.13, 0)); CHEST16.add(mesh(new THREE.BoxGeometry(0.07, 0.07, 0.02), gd, 0, 0.22, 0.165));
  const inner = mesh(new THREE.BoxGeometry(0.42, 0.01, 0.26), new THREE.MeshStandardMaterial({ color: "#ffd86a", emissive: "#ffb030", emissiveIntensity: 0.6, roughness: 0.4 }), 0, 0.235, 0); CHEST16.add(inner);
  for (let i = 0; i < 14; i++) CHEST16.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), gd, -0.17 + (i % 7) * 0.055, 0.243, i < 7 ? -0.08 : 0.09));
  LID16.position.set(0, 0.26, -0.16); CHEST16.add(LID16); const lid = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.48, 20, 1, false, 0, PI), wd, 0, 0, 0.16); lid.rotation.set(0, 0, PI / 2); LID16.add(lid);
  for (const x of [-0.17, 0.17]) { const b = mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.035, 20, 1, true, 0, PI), gd, x, 0, 0.16); b.rotation.set(0, 0, PI / 2); LID16.add(b); }
  CHEST16.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
const CHESTL = new THREE.PointLight("#ffc060", 0, 2.2, 2); CHEST16.add(CHESTL); CHESTL.position.set(0, 0.45, 0.05);
/* six friendship bracelets with a little shell each */
const BRCOL = { bob: "#ffd23a", lili: "#7ad06a", klik: "#ff5a4a", pip: "#d8964a", nana: "#ff9ac8", blu: "#5ab8ff" };
const BRACE16 = {}; Object.keys(BRCOL).forEach((w, i) => { const g = new THREE.Group(); g.add(mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 24), mat(BRCOL[w], 0.35, 0, { clearcoat: 1 }))); const sh = mesh(new THREE.ConeGeometry(0.018, 0.03, 8), mat("#fff4ea", 0.3), 0, 0.058, 0); g.add(sh); scene.add(g); BRACE16[w] = g; });
/* a cookie in the chest for Klik */
const CK16 = COOKIE.clone(); CK16.scale.setScalar(1.4); scene.add(CK16);
/* steam puffs far away for the teaser */
const TRAINP = Lp(10, -7, 1.6);


/* EP17 "The Little Train": Lili's ride-on train on a loop of track around the meadow. The track is broken where a little brook runs
   out of a spring pool. Bob's jump (the train lands in the brook, its chimney cap lands on his helmet), Klik's cookie bridge (he eats the middle),
   then two planks from behind the rock, carried together and tied with Blu's sailor knot. A flower arch on the far side of the loop.
   Upgrade: train.js (track with gaps, a locomotive and wagons that follow the curve, seats to ride in, turning wheels, steam puffs). */
[CHEST16, BOOT16, COCO16, XMARK, SHOVEL, CK16, MAP15, ...Object.values(BRACE16)].forEach((o) => (o.visible = false)); [H1, H2, H3].forEach((h) => h.set(0));
ROCK16.position.copy(Lp(-0.3, -1.2)); ROCK16.position.y = surf9(Lp(-0.3, -1.2)) + 0.28;
const LP17 = (x, y) => Lp(x, y);
const TC = [0, -0.4], TRX = 3.2, TRY = 1.7, TTH0 = -0.45;
const trackPts = []; for (let i = 0; i < 96; i++) { const a = TTH0 + (i / 96) * PI * 2; trackPts.push(Lp(TC[0] + TRX * Math.cos(a), TC[1] + TRY * Math.sin(a))); }
const TCURVE = new THREE.CatmullRomCurve3(trackPts, true, "centripetal");
const nearS = (target, L) => { let best = 1e9, bu = 0; for (let k = 0; k < 3000; k++) { const p = TCURVE.getPointAt(k / 3000); const d = (p.x - target.x) ** 2 + (p.z - target.z) ** 2; if (d < best) { best = d; bu = k / 3000; } } return bu * L; };
const TLEN = TCURVE.getLength(); const SGAP = nearS(Lp(3.2, -0.4), TLEN); const GAPW = 0.46;
const TR = makeTrain(THREE, scene, { curve: TCURVE, ground: (x, z) => surf9(V(x, 0, z)), gaps: [[SGAP - GAPW / 2, SGAP + GAPW / 2]], cars: 3, colors: ["#ff5a4a", "#ffd23a", "#5ab8ff", "#7ad06a"] });
/* the brook and its spring pool */
const brookM = new THREE.MeshStandardMaterial({ color: "#5ab8e8", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.88 });
const BROOK = new THREE.Group(); scene.add(BROOK);
{ const a = Lp(2.3, -0.4), b = Lp(6.5, -0.4); const d = b.clone().sub(a); const len = Math.hypot(d.x, d.z); const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.5, len, 2, 40), brookM); strip.rotation.x = -PI / 2; strip.rotation.z = -Math.atan2(d.x, d.z) + PI;
  const mid = a.clone().add(b).multiplyScalar(0.5); strip.position.set(mid.x, surf9(mid) + 0.016, mid.z); strip.receiveShadow = true; BROOK.add(strip);
  const P = strip.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const yy = P.getY(i); P.setX(i, P.getX(i) * (1 + 0.25 * Math.sin(yy * 2.3))); } P.needsUpdate = true;
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), brookM); pool.rotation.x = -PI / 2; pool.position.copy(a); pool.position.y = surf9(a) + 0.017; BROOK.add(pool);
  for (let i = 0; i < 26; i++) { const u = i / 25; const p = a.clone().lerp(b, u * 0.7); const side = i % 2 ? 1 : -1; const n = V(-d.z, 0, d.x).normalize(); p.addScaledVector(n, side * (0.3 + 0.05 * Math.sin(i * 3))); if (u < 0.08) continue;
    const st = mesh(new THREE.IcosahedronGeometry(0.05 + 0.03 * ((i * 7) % 3) / 2, 0), mat("#a8a8a0", 0.8)); st.position.copy(p); st.position.y = surf9(p) + 0.02; st.castShadow = true; BROOK.add(st); }
  for (let i = 0; i < 12; i++) { const an = (i / 12) * PI * 2; const p = a.clone().add(V(Math.cos(an) * 0.48, 0, Math.sin(an) * 0.48)); if (Math.cos(an - Math.atan2(d.z, d.x)) > 0.8) continue; const st = mesh(new THREE.IcosahedronGeometry(0.06, 0), mat("#b0aca0", 0.8)); st.position.copy(p); st.position.y = surf9(p) + 0.02; st.castShadow = true; BROOK.add(st); } }
/* two planks with little rails, behind the rock */
const PLANKS = [0, 1].map((i) => { const g = new THREE.Group(); scene.add(g); g.add(mesh(new RoundedBoxGeometry(0.44, 0.04, 1.0, 2, 0.01), wood9, 0, 0.02, 0)); for (const x of [-0.15, 0.15]) g.add(mesh(new THREE.BoxGeometry(0.03, 0.025, 1.0), mat("#c8ccd4", 0.3, 0.8), x, 0.052, 0)); g.traverse((o) => (o.castShadow = true)); return g; });
/* giant cookies for Klik's bridge */
const CBR = [0, 1, 2].map(() => { const c = COOKIE.clone(); c.scale.set(4.2, 2.0, 4.2); scene.add(c); return c; });
/* the chimney cap that flies off */
const CAP17 = mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.05, 14), mat("#ffd23a", 0.3)); CAP17.castShadow = true; scene.add(CAP17);
/* Blu's knot: rope loops around both plank ends */
const KNOT17 = [0, 1].map(() => { const k = mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 20), mat("#e8d4a0", 0.8)); scene.add(k); return k; });
/* snack basket in the second wagon */
const SNACKB = new THREE.Group(); { SNACKB.add(mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.08, 14), mat("#c8964a", 0.8), 0, 0.04, 0)); for (let i = 0; i < 3; i++) { const c = COOKIE.clone(); c.scale.setScalar(1.1); c.position.set(Math.cos(i * 2.1) * 0.04, 0.09, Math.sin(i * 2.1) * 0.04); c.rotation.x = 0.4; SNACKB.add(c); } } TR.cars[3].g.add(SNACKB); SNACKB.position.set(0.13, 0.19, 0.0);
/* station sign */
const STAT17 = new THREE.Group(); scene.add(STAT17);
{ const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d"); g.fillStyle = "#fff6e0"; g.fillRect(0, 0, 256, 96); g.strokeStyle = "#ff5a4a"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 88); g.fillStyle = "#5a3a2a"; g.font = "700 34px Fredoka, sans-serif"; g.textAlign = "center"; g.fillText("HAPPYHOP", 128, 44); g.fillText("STATION", 128, 80);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const b = mesh(new THREE.PlaneGeometry(0.6, 0.225), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8, side: THREE.DoubleSide }), 0, 0.95, 0); STAT17.add(b); STAT17.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 8), wood9D, 0, 0.42, -0.01)); STAT17.traverse((o) => (o.castShadow = true)); }
/* flower arch over the far side of the track (placed in the story where Bob stands up) */
const ARCH17 = new THREE.Group(); scene.add(ARCH17);
{ const gm = mat("#5aa83a", 0.7); for (const x of [-0.36, 0.36]) ARCH17.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8), gm, x, 0.475, 0)); const top = mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 24, PI), gm, 0, 0.95, 0); ARCH17.add(top);
  const FC = ["#ff5a7a", "#ffd23a", "#ffffff", "#c07aff", "#ff9a3a"]; for (let i = 0; i < 13; i++) { const a = (i / 12) * PI; ARCH17.add(mesh(new THREE.SphereGeometry(0.045, 10, 8), mat(FC[i % 5], 0.5), Math.cos(a) * 0.36, 0.95 + Math.sin(a) * 0.36, 0.0)); }
  for (let i = 0; i < 10; i++) for (const x of [-0.36, 0.36]) ARCH17.add(mesh(new THREE.SphereGeometry(0.038, 8, 6), mat(FC[(i + 2) % 5], 0.5), x + (i % 2 ? 0.03 : -0.03), 0.12 + i * 0.085, 0.02)); ARCH17.traverse((o) => (o.castShadow = true)); }
/* butterflies over the ride */
const BFLY = [0, 1, 2, 3].map((i) => { const g = new THREE.Group(); scene.add(g); const c = ["#ffb03a", "#7ac0ff", "#ff7ab8", "#ffe04a"][i]; for (const s of [-1, 1]) { const w = mesh(new THREE.CircleGeometry(0.05, 10), new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.6 })); w.position.x = s * 0.04; w.userData.s = s; g.add(w); } return g; });


/* EP18 "The Snow Day": the meadow is white, the brook is frozen, snow keeps falling. The friends' snowman keeps losing its head:
   Bob rolls a giant head (it smashes, snow lands on his helmet), Klik glues it with cookies (and eats the glue), then Pip's idea:
   a small head, everybody pats the snow firm, lift it together. Face, buttons, Pip's scarf, snow angels, cocoa, and a kite at the end.
   Upgrade: snow.js (snow shader on every upward surface, falling flakes, lumpy snowballs, a snowman builder, snow-angel imprints). */
[CHEST16, BOOT16, COCO16, XMARK, SHOVEL, CK16, MAP15, ...Object.values(BRACE16)].forEach((o) => (o.visible = false)); [H1, H2, H3].forEach((h) => h.set(0));
[STAT17, ARCH17, CAP17, ...PLANKS, ...CBR, ...KNOT17, ...BFLY].forEach((o) => (o.visible = false)); TR.cars.forEach((c) => (c.g.visible = false)); TR.track.visible = false;
brookM.color.set("#cfe8f6"); brookM.roughness = 0.05; brookM.opacity = 0.95;
ROCK16.position.copy(Lp(-2.4, -1.5)); ROCK16.position.y = surf9(Lp(-2.4, -1.5)) + 0.25;
const SN = makeSnow(THREE, scene, { ground: (x, z) => surf9(V(x, 0, z)), skip: [bob, lili, klik, pip, nana, blu] });
const SMP = Lp(1.0, -0.7);                      // the snowman
const SMN = SN.snowman({ r: [0.36, 0.27, 0.19] }); SMN.g.position.copy(SMP); SMN.g.position.y = surf9(SMP) - 0.04; SMN.g.rotation.y = LROT;
const SMH0 = SMN.parts.head; SMH0.visible = false;          // the snowman's final head is built from balls below
const HEADA = SN.ball(0.2, 4); scene.add(HEADA);           // the head that keeps falling off (start)
const GIANT = SN.ball(1, 5); scene.add(GIANT);             // Bob's giant ball (scaled while it rolls)
const SMALLB = SN.ball(1, 6); scene.add(SMALLB);           // the small packed head
const HATSNOW = SN.ball(0.1, 7); scene.add(HATSNOW);       // snow on Bob's helmet (plonk 1)
const HATSNOW2 = SN.ball(0.14, 8); scene.add(HATSNOW2);    // snow from the tree (plonk 2)
const CHUNKS = [0, 1, 2, 3, 4, 5].map((i) => { const b = SN.ball(0.08 + 0.03 * (i % 3), 10 + i); scene.add(b); return b; });
const CK18 = [0, 1, 2].map(() => { const c = COOKIE.clone(); c.scale.set(2.2, 1.6, 2.2); scene.add(c); return c; });
const CARROT = SMN.parts.nose; const EYES = SMN.parts.eyes, SMILE = SMN.parts.smile, BUTTONS = SMN.parts.buttons, SCARF = SMN.parts.scarf;
/* a second set of face parts the friends carry; the snowman's own parts become visible as they are placed */
const carM18 = new THREE.MeshStandardMaterial({ color: "#ff8a2a", roughness: 0.5 }), stoneM18 = new THREE.MeshStandardMaterial({ color: "#2a2a30", roughness: 0.6 });
const HCARROT = mesh(new THREE.ConeGeometry(0.03, 0.16, 12).rotateX(PI / 2).translate(0, 0, 0.08), carM18); scene.add(HCARROT);
const HSTONES = [0, 1].map(() => { const s = mesh(new THREE.SphereGeometry(0.028, 12, 10), stoneM18); scene.add(s); return s; });
const PIPSCARF = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: "#e83a5a", roughness: 0.85 }); PIPSCARF.add(mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 24).rotateX(PI / 2), m)); const tl = mesh(new THREE.BoxGeometry(0.07, 0.22, 0.025), m); tl.position.set(0.09, -0.1, 0.14); tl.rotation.z = 0.2; PIPSCARF.add(tl); } scene.add(PIPSCARF);
/* snowy trees to shake: the tree Bob bumps into */
const TREEP = Lp(2.6, -1.9);
const TREE18 = new THREE.Group(); { const tr = mesh(new THREE.CylinderGeometry(0.07, 0.1, 1.3, 10), mat("#7a4a2a", 0.9), 0, 0.65, 0); TREE18.add(tr); const fm = mat("#3a8a4a", 0.8);
  [[0.55, 1.35], [0.45, 1.7], [0.32, 2.0]].forEach(([r, y]) => TREE18.add(mesh(new THREE.ConeGeometry(r, 0.55, 12), fm, 0, y, 0))); } TREE18.position.copy(TREEP); TREE18.position.y = surf9(TREEP); scene.add(TREE18);
/* cocoa mugs on a little table */
const MUGS = [0, 1, 2, 3, 4, 5].map((i) => { const g = new THREE.Group(); const c = ["#ff6a5a", "#5ab8ff", "#ffd23a", "#7ad06a", "#ff9ad0", "#b08aff"][i];
  g.add(mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 14), mat(c, 0.4), 0, 0.045, 0)); g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.005, 14), mat("#6a3a1a", 0.3), 0, 0.085, 0));
  g.add(mesh(new THREE.TorusGeometry(0.025, 0.008, 6, 12), mat(c, 0.4), 0.05, 0.045, 0)); scene.add(g); return g; });
const ANGELS = [Lp(-0.9, 0.9), Lp(-0.25, 1.15), Lp(0.4, 0.95), Lp(-1.5, 1.2)].map((p, i) => SN.angel(p, LROT + PI, 0.75));
SN.patchAll(); SN.cover(1);
SN.hideGrass(Lp(0.5, 0), 9);
SN.flakes(2600, { c: Lp(0.5, 0.5, 0), w: 14, h: 5, d: 14 });

/* ---------- motion: keyed tracks -> pure functions of t (with smoothed heading + walk phase tables) ---------- */
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
function keyTrack(keys) { // keys: [t, V pos, ry|V target|null]
  return (t) => { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1];
    if (!b || t < a[0]) return { p: a[1].clone(), face: a[2] ?? null }; const same = a[1].distanceTo(b[1]) < 1e-4; if (same) return { p: a[1].clone(), face: a[2] ?? null };
    const d = b[0] - a[0], u = (t - a[0]) / d, r = Math.min(0.3, 0.45 / d); let k; if (u < r) k = (u * u) / (2 * r * (1 - r)); else if (u > 1 - r) k = 1 - ((1 - u) * (1 - u)) / (2 * r * (1 - r)); else k = (u - r / 2) / (1 - r);
    return { p: lerpV(a[1], b[1], k), face: null }; }; }
function surfaceY(p) { return surf9(p); }
const M_ = (a, b) => Mp(a, b);
const T2 = (t, p, f) => [t, p, f];
const AUD = Lp(0, 3.4, 0.6);
/* timeline */
const HFALL0 = 0.5, HFALL1 = 1.4, ROLL0 = 22.2, ROLL1 = 27.2, GLIFT0 = 27.6, GLIFT1 = 29.0, CRASH = 29.4, PLONK1 = 29.95, SHAKE1 = 33.4,
  CKP0 = 35.8, HEADUP0 = 37.8, HEADUP1 = 38.8, EAT0 = 39.6, EAT1 = 41.6, HFALL2 = 42.8, HFALL3 = 43.7, PAT0 = 57.4, PAT1 = 63.6, SROLL0 = 64.2, SROLL1 = 67.4,
  SLIFT0 = 68.4, SLIFT1 = 71.8, SET = 72.4, SCARF0 = 80.8, SCARF1 = 82.0, HOORAY = 82.6, NOSE18 = 97.0, EYES18 = 99.6, BTN = 102.6, SMILE18 = 105.2,
  ANG0 = 111.0, ANG1 = 118.4, MUG0 = 123.6, SB0 = 131.0, BACK0 = 132.0, BUMP = 133.8, PLONK2 = 134.2, FIN = 148.6, TEASE = 153.6;
const SMF = AUD.clone().sub(SMP).setY(0).normalize(), SMS = V(-SMF.z, 0, SMF.x);       // snowman front / side
const sm = (f, s) => SMP.clone().addScaledVector(SMF, f).addScaledVector(SMS, s);
const SPOT = { nana: sm(1.0, -1.1), lili: sm(0.8, 1.5), klik: sm(1.6, -0.35), pip: sm(1.35, 0.25), bob: sm(1.25, 0.75), blu: sm(1.7, 1.2) };
const HEADG = sm(0.55, 0.75);                          // where the heavy head lands
const GROLL0 = Lp(-1.9, 0.9), GROLL1 = sm(0.55, -0.55);
const SROLLA = sm(1.6, 0.7), SROLLB = sm(0.62, 0.42);
const AROUND = (who) => ({ bob: sm(0.42, 0.46), nana: sm(0.42, -0.46), klik: sm(0.55, -0.05), blu: sm(0.12, 0.6), lili: sm(1.05, 0.9), pip: sm(1.1, -0.2) })[who];
const PATP = { bob: sm(0.55, 0.15), nana: sm(0.2, -0.55), klik: sm(0.55, -0.32), pip: sm(0.62, 0.38), lili: sm(0.15, 0.58), blu: sm(-0.45, 0.35) };
const FINP = { klik: sm(1.0, -1.05), lili: sm(1.15, -0.62), pip: sm(1.05, -0.2), bob: sm(1.2, 0.25), nana: sm(1.05, 0.68), blu: sm(1.0, 1.1) };
const ANGP = { lili: ANGELS[0], klik: ANGELS[1], pip: ANGELS[2], nana: ANGELS[3] };
const fill = (keys) => { for (let i = 0; i < keys.length; i++) { if (!keys[i][1]) keys[i][1] = keys[i - 1][1]; if (keys[i][2] === null && i) keys[i][2] = keys[i - 1][2]; } return keys; };
const SMH = () => SMP.clone().add(V(0, 1.0, 0));
const endK = (w) => [T2(144.4, null, null), T2(146.8, FINP[w], AUD), T2(TEASE, FINP[w], AUD), T2(TEASE + 0.3, FINP[w], Lp(1.0, -3.5, 4))];
const angK = (w, i) => [T2(109.4 + i * 0.3, null, null), T2(ANG0 - 0.2 + i * 0.1, ANGP[w].m.position.clone().addScaledVector(SMF, 0.3), AUD), T2(ANG1 + 0.6, ANGP[w].m.position.clone().addScaledVector(SMF, 0.3), AUD)];
const bobKeys = keyTrack(fill([T2(0, SPOT.bob, SMH()), T2(5.0, SPOT.bob, AUD), T2(20.6, SPOT.bob, AUD), T2(ROLL0 - 0.3, GROLL0.clone().addScaledVector(V(GROLL1.x - GROLL0.x, 0, GROLL1.z - GROLL0.z).normalize(), -0.45), GROLL1),
  T2(ROLL1, GROLL1.clone().addScaledVector(V(GROLL1.x - GROLL0.x, 0, GROLL1.z - GROLL0.z).normalize(), -0.75), GROLL1), T2(29.9, null, GROLL1), T2(30.25, null, AUD), T2(SHAKE1 + 1.2, null, AUD), T2(35.4, SPOT.bob, AUD),
  T2(PAT0 - 0.4, null, AUD), T2(PAT0 + 0.6, PATP.bob, SMH()), T2(PAT1, PATP.bob, SMH()), T2(SROLL0 - 0.2, SROLLA.clone().addScaledVector(SMF, 0.42), SMP), T2(SROLL1, SROLLB.clone().addScaledVector(SMF, 0.42), SMP), T2(SLIFT0 - 0.2, AROUND("bob"), SMP), T2(SET + 0.8, AROUND("bob"), SMH()),
  T2(74.6, SPOT.bob, AUD), T2(BTN + 1, SPOT.bob, AUD), T2(SB0, sm(1.25, 0.95), AUD), T2(BACK0, null, SMH()), T2(BUMP, TREEP.clone().add(SMF.clone().multiplyScalar(-0.0)).addScaledVector(V(TREEP.x - SMP.x, 0, TREEP.z - SMP.z).normalize(), -0.35), SMH()), T2(140.6, null, AUD), ...endK("bob")]));
const nanaKeys = keyTrack(fill([T2(0, SPOT.nana, SMH()), T2(1.7, SPOT.nana, AUD), T2(PAT0 - 0.6, SPOT.nana, AUD), T2(PAT0 + 0.4, PATP.nana, SMH()), T2(PAT1, PATP.nana, SMH()), T2(SLIFT0 - 0.2, AROUND("nana"), SMP), T2(SET + 0.8, AROUND("nana"), SMH()), T2(74.4, SPOT.nana, AUD),
  T2(SMILE18 - 1.6, null, AUD), T2(SMILE18 - 0.6, sm(0.42, -0.08), SMH()), T2(SMILE18 + 0.6, sm(0.42, -0.08), SMH()), T2(107.4, SPOT.nana, AUD), ...angK("nana", 3), T2(MUG0 - 1.6, sm(1.0, -0.5), AUD), T2(MUG0 + 1.8, sm(1.0, -0.5), AUD), ...endK("nana")]));
const klikKeys = keyTrack(fill([T2(0, SPOT.klik, SMH()), T2(9.0, SPOT.klik, AUD), T2(34.6, SPOT.klik, AUD), T2(CKP0 - 0.4, sm(0.45, -0.25), SMH()), T2(HEADUP0 - 0.3, sm(0.45, -0.25), SMH()), T2(HEADUP0 - 0.2, HEADG.clone().addScaledVector(SMF, 0.25), HEADG), T2(HEADUP1 - 0.8, sm(0.45, 0.25), SMH()), T2(HFALL2 + 0.4, sm(0.45, 0.25), SMH()),
  T2(45.2, SPOT.klik, AUD), T2(PAT0 - 0.6, SPOT.klik, AUD), T2(PAT0 + 0.4, PATP.klik, SMH()), T2(PAT1, PATP.klik, SMH()), T2(SLIFT0 - 0.2, AROUND("klik"), SMP), T2(SET + 0.8, AROUND("klik"), SMH()), T2(74.4, SPOT.klik, AUD),
  T2(NOSE18 - 1.6, null, AUD), T2(NOSE18 - 0.6, sm(0.42, 0.0), SMH()), T2(NOSE18 + 0.6, sm(0.42, 0.0), SMH()), T2(98.6, SPOT.klik, AUD), ...angK("klik", 1), T2(MUG0 + 1.8, sm(1.3, -0.15), AUD), ...endK("klik")]));
const bluKeys = keyTrack(fill([T2(0, SPOT.blu, SMH()), T2(1.5, SPOT.blu, AUD), T2(48.0, SPOT.blu, AUD), T2(PAT0 - 0.6, SPOT.blu, AUD), T2(PAT0 + 0.6, PATP.blu, SMH()), T2(PAT1, PATP.blu, SMH()), T2(SLIFT0 - 0.2, AROUND("blu"), SMP), T2(SET + 0.8, AROUND("blu"), SMH()), T2(74.6, SPOT.blu, AUD),
  T2(BTN - 1.6, null, AUD), T2(BTN - 0.6, sm(0.42, 0.1), SMP.clone().add(V(0, 0.7, 0))), T2(BTN + 0.6, sm(0.42, 0.1), SMP.clone().add(V(0, 0.7, 0))), T2(104.4, SPOT.blu, AUD), ...endK("blu")]));
const liliKeys = keyTrack(fill([T2(0, SPOT.lili, SMH()), T2(5.0, SPOT.lili, AUD), T2(PAT0 - 0.6, SPOT.lili, AUD), T2(PAT0 + 0.6, PATP.lili, SMH()), T2(PAT1, PATP.lili, SMH()), T2(SLIFT0, AROUND("lili"), SMH()), T2(74.4, SPOT.lili, AUD), ...angK("lili", 0), ...endK("lili")]));
const pipKeys = keyTrack(fill([T2(0, SPOT.pip, SMH()), T2(3.0, SPOT.pip, AUD), T2(PAT0 - 0.6, SPOT.pip, AUD), T2(PAT0 + 0.6, PATP.pip, SMH()), T2(PAT1, PATP.pip, SMH()), T2(SLIFT0, AROUND("pip"), SMH()), T2(79.4, AROUND("pip"), SMH()), T2(SCARF0 - 0.2, sm(0.45, 0.08), SMH()), T2(SCARF1 + 0.4, sm(0.45, 0.08), SMH()), T2(83.4, SPOT.pip, AUD),
  T2(EYES18 - 1.6, null, AUD), T2(EYES18 - 0.6, sm(0.42, 0.12), SMH()), T2(EYES18 + 0.6, sm(0.42, 0.12), SMH()), T2(101.2, SPOT.pip, AUD), ...angK("pip", 2), ...endK("pip")]));
const posFn = { bob: bobKeys, lili: liliKeys, klik: klikKeys, pip: pipKeys, nana: nanaKeys, blu: bluKeys };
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
const TB = buildTables(bobKeys, 0.42), TL = buildTables(liliKeys, 0.55), TK = buildTables(klikKeys, 0.32), TPp = buildTables(pipKeys, 0.26), TN = buildTables(nanaKeys, 0.42), TU = buildTables(bluKeys, 0.32);
const tabs = { bob: TB, lili: TL, klik: TK, pip: TPp, nana: TN, blu: TU };
const cheerJ = (o) => [[HOORAY + 0.1 + o, 0.45, 0.2], [HOORAY + 0.7 + o, 0.45, 0.2], [FIN + 1.6 + o, 0.42, 0.2], [FIN + 2.2 + o, 0.42, 0.2], [FIN + 2.8 + o, 0.42, 0.18]];
const JUMPS = { bob: [[5.9, 0.4, 0.14], [19.8, 0.42, 0.18], [140.8, 0.45, 0.16], ...cheerJ(0)], lili: [[56.0, 0.45, 0.18], [75.2, 0.4, 0.14], ...cheerJ(0.1)], klik: [[34.2, 0.4, 0.15], [NOSE18 - 0.25, 0.5, 0.42], [114.2, 0.4, 0.15], ...cheerJ(0.2)],
  pip: [[51.4, 0.4, 0.1], [SCARF0 + 0.1, 0.5, 0.36], [EYES18 - 0.25, 0.5, 0.44], ...cheerJ(0.05)], nana: [[60.0, 0.4, 0.12], [SMILE18 - 0.25, 0.5, 0.4], ...cheerJ(0.15)], blu: [[0.6, 0.4, 0.2], [67.8, 0.45, 0.16], ...cheerJ(0.25)] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const tiptoe = (t) => false;
const lieK = (who, t) => ANGP[who] ? ss(seg(t, ANG0 - 0.2 + 0.1 * Object.keys(ANGP).indexOf(who), ANG0 + 0.5 + 0.1 * Object.keys(ANGP).indexOf(who))) * (1 - ss(seg(t, ANG1, ANG1 + 0.7))) : 0;
const poseOf = (who) => (t) => { const r = posFn[who](t); return { x: r.p.x, y: surfaceY(r.p) + jumpY(who, t), z: r.p.z, ry: tabs[who].ry(t) }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik"), pipPose = poseOf("pip"), nanaPose = poseOf("nana"), bluPose = poseOf("blu");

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
who2c.pip = pip; who2c.nana = nana; who2c.blu = blu;
const RIG = { bob: RB, lili: RL, klik: RK, pip: RP, nana: RN, blu: RU };
const hand = (rig, side) => { const a = (side > 0 ? rig.P.armL || rig.P.clawL : rig.P.armR || rig.P.clawR); const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const gnd = (p, dy = 0) => { const q = p.clone(); q.y = surf9(q) + dy; return q; };
const hatTop = () => RB.P.hat.localToWorld(V(0, 0.13, 0));
const windK = (t) => 0.1 + 0.04 * Math.sin(t * 0.3);
const SMTOP = () => SMN.g.localToWorld(V(0, SMN.parts.midTop, 0));
const HEADON = (r) => SMTOP().add(V(0, r * 0.85, 0));
SMN.g.rotation.y = Math.atan2(SMF.x, SMF.z);
const GDIR = V(GROLL1.x - GROLL0.x, 0, GROLL1.z - GROLL0.z).normalize(), GLEN = Math.hypot(GROLL1.x - GROLL0.x, GROLL1.z - GROLL0.z);
const gR = (t) => 0.1 + 0.42 * ss(seg(t, ROLL0, ROLL1));
const gDist = (t) => GLEN * ss(seg(t, ROLL0, ROLL1));
const SRD = V(SROLLB.x - SROLLA.x, 0, SROLLB.z - SROLLA.z), SRL = SRD.length(); SRD.normalize();
const sR = (t) => t < SROLL0 ? 0.05 : 0.05 + 0.14 * ss(seg(t, SROLL0, SROLL1));
const placeK = (t0) => (t) => ss(seg(t, t0, t0 + 0.25));
const fallTo = (o, a, b, u, hop) => { const p = lerpV(a, b, u); p.y += Math.sin(u * PI) * hop; o.position.copy(p); };
{ const p = TREEP; MUGS.forEach((m, i) => { m.userData.home = gnd(sm(0.95, -0.85 + i * 0.12), 0.0); }); }
const MUGW = ["lili", "bob", "klik", "pip", "nana", "blu"];
function setProps(t) {
  bob.updateMatrixWorld(true); lili.updateMatrixWorld(true); klik.updateMatrixWorld(true); pip.updateMatrixWorld(true); nana.updateMatrixWorld(true); blu.updateMatrixWorld(true);
  ROWS.forEach((g) => { g.userData.m.scale.set(1, 1, 1); g.position.y = groundH(g.position.x, g.position.z) - 0.005; });
  SPROUTS.forEach((s) => { s.visible = true; s.userData.small.visible = false; s.userData.big.visible = true; s.scale.setScalar(1); });
  { SUN.visible = true; SUN.userData.st.scale.y = 1.25; SUN.userData.st.position.y = 0.625; SUN.userData.head.position.y = 1.25; SUN.userData.head.scale.setScalar(1); SUN.userData.head.rotation.set(-0.25, 0, 0); SUN.userData.petals.forEach((pv) => pv.scale.setScalar(1)); SUN.userData.bud.visible = false; SUN.userData.face.visible = true; SUN.userData.face.scale.setScalar(1); }
  POSTS.forEach((g) => { g.visible = true; g.scale.set(1, 1, 1); g.rotation.z = 0; });
  LANT.forEach((L, i) => { L.G.visible = true; L.G.scale.setScalar(1); L.G.position.copy(i < 5 ? hookPos(i) : logHook()); NK.setLantern(L, 0, t); });
  TSEG.forEach((g) => { g.visible = true; g.scale.set(1, 1, 1); }); WTOP.visible = LARM.visible = true; WTOP.scale.setScalar(1); LARM.scale.setScalar(1); HEAD.rotation.y = 2.75; ROTOR.rotation.z = -t * 1.6;
  SAILS.forEach((s) => { s.g.visible = true; s.arm.position.set(0, 0, 0); s.arm.rotation.set(0, 0, 0); s.arm.scale.setScalar(1); });
  { ROPE.visible = LIFT.visible = true; const p = PULW(); LIFT.position.set(p.x, groundH(p.x, p.z) + 0.01, p.z); stretch(ROPE, p, LIFT.position.clone().add(V(0, 0.85, 0))); BLEAF.visible = false; KITE.visible = KTAIL.visible = KSTR.visible = false; KBOWS.forEach((b) => (b.b.visible = false)); }
  { MPLUG.visible = false; HOLE.visible = false; DIRTPILE.visible = true; [FRAME, DOORPIV, WIN8, LAMP8, SIGN8, MAT8, CHIM8, BED8, ...POTS8, ...LETT].forEach((o) => { o.visible = true; o.scale.setScalar(1); }); DOORPIV.rotation.y = 0; BOX8.visible = TANGLE.visible = PEBBLE.visible = false; }
  { const d = Mp(16.6, -1.75); SB.position.set(d.x, SEA_Y + 0.05 + 0.05 * Math.sin(t * 1.3), d.z); SB.rotation.set(0, Math.atan2(MD.z, -MD.x), 0); SB.rotateX(0.03 * Math.sin(t * 1.1)); SB.updateMatrixWorld(true); }
  { const c = M_(-5.0, -1.4); CART.position.copy(c.setY(surf9(c))); CART.rotation.set(0, MROT + 2.2, 0); CARTB.rotation.z = 0; CWHEEL.forEach((w, i) => { if (w.parent !== CART) CART.add(w); w.position.set(i ? 0.33 : -0.33, 0.15, 0.02); w.rotation.set(0, 0, 0); }); }
  BASK.forEach((b, i) => { b.position.copy(onStall("pip", -0.35 + i * 0.3, -0.05 + 0.12 * (i % 2))); b.rotation.y = MROT; });
  LOAF.position.set(0, -50, 0); ROLL.position.set(0, -50, 0); RSHELL.position.copy(onStall("klik", 0.45, 0.1, 0.55)); BSHELL.position.copy(onStall("klik", -0.3, 0.05, 0.55)); BSHELL.visible = true;
  TOYS.forEach((w, i) => { w.userData.hub.rotation.z = -t * (3 + i); });
  { const p = POLE.localToWorld(V(0, POLE_H + 0.2, 0)); STAR.position.copy(p); STAR.lookAt(camera.position.x, p.y, camera.position.z); STAR.scale.setScalar(1.2); STAR.userData.m.emissiveIntensity = 0.9; STAR.userData.glow.material.opacity = 0.5; STAR.userData.glow.scale.setScalar(1.6); }
  POLE.userData.rib.forEach((p, i) => { p.rotation.z = 0.3 * (0.6 + 0.4 * Math.sin(t * 3.1 + i)); p.rotation.x = 0.1 * Math.sin(t * 2.3 + i * 1.7); });
  STRINGS.visible = true; BULBS.forEach((b, i) => { b.material.emissiveIntensity = 1.6 + 0.5 * Math.sin(t * 3 + i); });
  CRATES.forEach((c, i) => { c.position.copy(CRPILE[i].clone().setY(surf9(CRPILE[i]))); c.rotation.set(0, MROT + i * 0.3, 0); });
  LAUNCH.position.copy(onStall("lili", -0.3, 0.0, 0.53)); LAUNCH.scale.setScalar(0.6); CAKE.visible = false; RACK.visible = false;
  /* EP11 bakery stays (oven warm, chimney smoke off at night, sign OPEN) */
  { RINGS.forEach((r, i) => { r.visible = true; r.position.copy(CHTOP(i + 1).add(V(0, -0.075, 0))); r.rotation.y = BRY; r.scale.setScalar(1); }); CHPIPE.position.copy(CHTOP(0)).add(V(0, -0.125, 0)); VANE.visible = true; VANE.position.copy(CHTOP(8)).add(V(0, 0.02, 0)); VANE.scale.setScalar(0.6);
    NEST.position.copy(BHOUSE.userData.box.localToWorld(V(0, -0.12, 0.2))); BHOUSE.visible = true; BHOUSE.userData.box.scale.setScalar(1); OPENS.rotation.y = 0; [BURNT, TRAY, BHELM, SUCK, HOSE, NOZ, BELL, ...LOGS].forEach((o) => (o.visible = false)); OVEN.userData.glowM.emissiveIntensity = 0.4; }

  [CHEST16, BOOT16, COCO16, XMARK, SHOVEL, CK16, MAP15, ...Object.values(BRACE16)].forEach((o) => (o.visible = false));
  SN.fall(t > TEASE ? 1 - 0.85 * ss(seg(t, TEASE, TEASE + 2)) : 1);
  /* the heavy head: slides off at the start, Klik puts it back with cookies, it slides off again */
  { const r = 0.29; HEADA.scale.setScalar(r / 0.2); const top = HEADON(r); const g = gnd(HEADG, r * 0.92); HEADA.visible = t < SROLL0;
    if (t < HFALL0) { HEADA.position.copy(top); HEADA.rotation.set(0, 0, 0); }
    else if (t < HFALL1) { const u = seg(t, HFALL0, HFALL1); const tilt = ss(seg(u, 0, 0.35)); const p = top.clone().addScaledVector(SMS, 0.18 * tilt); if (u < 0.35) HEADA.position.copy(p); else fallTo(HEADA, p, g, ss(seg(u, 0.35, 1)), 0.12); HEADA.rotation.set(0, 0, -2.4 * u); }
    else if (t < HEADUP0) { HEADA.position.copy(g); HEADA.rotation.set(0, 0, -2.4); }
    else if (t < HEADUP1) { const u = ss(seg(t, HEADUP0, HEADUP1)); fallTo(HEADA, g, top, u, 0.25); HEADA.rotation.set(0, 0, -2.4 * (1 - u)); }
    else if (t < HFALL2) { HEADA.position.copy(top).add(V(0, 0.03, 0)); HEADA.rotation.set(0, 0, Math.sin(t * 3) * 0.04 * seg(t, EAT0, EAT1)); }
    else if (t < HFALL3) { const u = seg(t, HFALL2, HFALL3); const p = top.clone().addScaledVector(SMS, 0.18 * ss(seg(u, 0, 0.35))); if (u < 0.35) HEADA.position.copy(p); else fallTo(HEADA, p, g, ss(seg(u, 0.35, 1)), 0.1); HEADA.rotation.set(0, 0, -2.4 * u); }
    else { HEADA.position.copy(g); HEADA.rotation.set(0, 0, -2.4); } }
  /* Klik's cookie glue */
  CK18.forEach((c, i) => { const tl = CKP0 + i * 0.6; const dst = SMTOP().addScaledVector(SMS, (i - 1) * 0.09).add(V(0, 0.01, 0)); c.visible = t > 34.6 && t < EAT0 + 0.6 + i * 0.6;
    if (t < tl) c.position.copy(hand(RK, i % 2 ? -1 : 1).add(V(0, 0.06, 0))); else if (t < tl + 0.4) fallTo(c, hand(RK, i % 2 ? -1 : 1), dst, seg(t, tl, tl + 0.4), 0.12); else c.position.copy(dst);
    if (t > EAT0 + i * 0.6) { c.position.copy(lerpV(dst, hand(RK, 1).add(V(0, 0.04, 0)), ss(seg(t, EAT0 + i * 0.6, EAT0 + i * 0.6 + 0.3)))); c.scale.set(2.2 * Math.max(0.1, 1 - seg(t, EAT0 + 0.3 + i * 0.6, EAT0 + 0.6 + i * 0.6)), 1.6, 2.2); } else c.scale.set(2.2, 1.6, 2.2); c.rotation.set(0.1, 0, 0); });
  /* Bob's giant ball: rolls and grows, he heaves it up, it bursts */
  { const r = gR(t), d = gDist(t); GIANT.visible = t > ROLL0 - 0.6 && t < CRASH; GIANT.scale.setScalar(r); const p = GROLL0.clone().addScaledVector(GDIR, d);
    let y = surf9(p) + r * 0.95; if (t > GLIFT0) { const u = seg(t, GLIFT0, GLIFT1); y += Math.min(0.22, u * 0.3) + 0.04 * Math.sin(t * 18) * u; p.addScaledVector(SMS, 0.03 * Math.sin(t * 11) * u); }
    GIANT.position.set(p.x, y, p.z); GIANT.rotation.set(0, 0, 0); GIANT.rotateOnWorldAxis(V(GDIR.z, 0, -GDIR.x), d / Math.max(0.1, r)); }
  CHUNKS.forEach((c, i) => { const a0 = GROLL1.clone().add(V(0, 0.75, 0)); const ang = i * 1.05 + 0.4; const dst = gnd(GROLL1.clone().add(V(Math.cos(ang) * (0.5 + 0.12 * i), 0, Math.sin(ang) * (0.5 + 0.12 * i))), 0.05);
    c.visible = t > CRASH && t < SROLL0; if (!c.visible) return; const u = seg(t, CRASH, CRASH + 0.6 + 0.05 * i); fallTo(c, a0, dst, ss(u), 0.4 + 0.1 * (i % 3)); c.scale.setScalar(1 - 0.25 * seg(t, CRASH + 1, CRASH + 2)); });
  /* snow on Bob's helmet */
  { const on1 = t > PLONK1 && t < SHAKE1 + 0.4, on2 = t > PLONK2; HATSNOW.visible = t > CRASH + 0.15 && t < SHAKE1 + 0.4; HATSNOW2.visible = t > BUMP + 0.05;
    if (HATSNOW.visible) { if (t < PLONK1) fallTo(HATSNOW, GROLL1.clone().add(V(0, 0.9, 0)), hatTop(), seg(t, CRASH + 0.15, PLONK1), 0.7); else HATSNOW.position.copy(hatTop()); HATSNOW.scale.set(1.3, 0.8 * (t > SHAKE1 ? 1 - seg(t, SHAKE1, SHAKE1 + 0.4) : 1), 1.3); }
    if (HATSNOW2.visible) { const tp = TREE18.localToWorld(V(0, 1.8, 0)); if (t < PLONK2) fallTo(HATSNOW2, tp, hatTop(), seg(t, BUMP + 0.05, PLONK2), 0.05); else HATSNOW2.position.copy(hatTop().add(V(0, 0.03, 0))); HATSNOW2.scale.set(1.5, 1.15, 1.5); } }
  /* the tree shakes when Bob bumps into it */
  { const k = t > BUMP ? Math.exp(-(t - BUMP) * 2.5) : 0; TREE18.rotation.z = 0.06 * k * Math.sin((t - BUMP) * 22); TREE18.rotation.x = 0.04 * k * Math.sin((t - BUMP) * 17); }
  /* the small packed head: Bob rolls it, four friends lift it, it sits */
  { const r = sR(t); const k = r / 0.19; const H = SMN.parts.head; H.visible = t > SROLL0 - 0.6; if (H.visible) { const hb = H.children[0]; hb.scale.setScalar(k);
      if (t < SLIFT0) { const d = SRL * ss(seg(t, SROLL0, SROLL1)); const p = SROLLA.clone().addScaledVector(SRD, d); H.position.copy(SMN.g.worldToLocal(gnd(p, r * 0.95))); H.rotation.set(0, 0, 0); hb.rotation.set(d / r, 0, 0); }
      else if (t < SET) { const u = ss(seg(t, SLIFT0, SLIFT1)); const a = SMN.g.worldToLocal(gnd(SROLLB, r * 0.95)); const b = V(0, SMN.parts.midTop + 0.19 * 0.85, 0); const p = a.clone().lerp(b, u); p.y += Math.sin(u * PI) * 0.12 + 0.01 * Math.sin(t * 14) * (1 - u); H.position.copy(p); hb.rotation.x *= 0.95; }
      else { H.position.set(0, SMN.parts.midTop + 0.19 * 0.85, 0); H.rotation.z = t < 76 ? 0.04 * Math.sin((t - SET) * 9) * Math.exp(-(t - SET) * 1.2) : 0; hb.rotation.set(0, 0, 0); } } }
  /* the face: carried parts jump onto the snowman */
  { const carry = (o, who, side, t0, own) => { const k = placeK(t0)(t); o.visible = t > t0 - 3.2 && k < 1; own.forEach((x) => (x.visible = k >= 1)); if (o.visible) { const h = hand(RIG[who], side); o.position.copy(lerpV(h.add(V(0, 0.04, 0)), own[0].getWorldPosition(V()), k)); o.quaternion.copy(own[0].getWorldQuaternion(new THREE.Quaternion())); } };
    carry(HCARROT, "klik", 1, NOSE18, [CARROT]); if (t > 95.6 && t < 96.6) HCARROT.position.copy(headPos(klik).addScaledVector(V(Math.sin(klik.rotation.y), 0, Math.cos(klik.rotation.y)), 0.12));
    HSTONES.forEach((s, i) => carry(s, "pip", i ? -1 : 1, EYES18, [EYES[i]])); BUTTONS.forEach((b, i) => (b.visible = t > BTN + i * 0.35)); SMILE.forEach((s, i) => (s.visible = t > SMILE18 + i * 0.12)); }
  /* Pip's scarf: around Pip's neck until Pip gives it to the snowman */
  { const k = ss(seg(t, SCARF0, SCARF1)); SCARF.visible = k >= 1; PIPSCARF.visible = k < 1; if (PIPSCARF.visible) { const neck = headPos(pip).add(V(0, -0.16, 0)); const dst = SCARF.getWorldPosition(V());
      PIPSCARF.position.copy(lerpV(neck, dst, k)); if (k > 0) PIPSCARF.position.y += Math.sin(k * PI) * 0.25; PIPSCARF.rotation.set(0, lerp(pip.rotation.y, SMN.g.rotation.y, k), 0); PIPSCARF.scale.setScalar(lerp(0.75, 1.2, k)); } }
  /* snow angels press in while the friends sweep their arms */
  ANGELS.forEach((a, i) => a.set(ss(seg(t, ANG0 + 0.6 + 0.1 * i, ANG0 + 4.5))));
  /* cocoa */
  MUGS.forEach((m, i) => { const w = MUGW[i]; const tg = MUG0 + i * 0.25; m.visible = t > MUG0 - 1.5 && t < 144.4; if (!m.visible) return; if (t < tg) { m.position.copy(hand(RN, 1).add(V(0, 0.02 + i * 0.012, 0))); }
    else { const h = hand(RIG[w], 1).add(V(0, -0.02, 0)); const u = ss(seg(t, tg, tg + 0.35)); m.position.copy(lerpV(hand(RN, 1), h, u)); if (u < 1) m.position.y += Math.sin(u * PI) * 0.15; } m.rotation.set(0, 0, 0); });
  /* the kite: spring is coming */
  { KITE.visible = t > TEASE - 0.2; if (KITE.visible) { const u = seg(t, TEASE - 0.2, DUR); KITE.position.copy(sm(-1.5, -2.2)).add(V(0, 2.4 + u * 0.8, 0)).addScaledVector(SMS, u * 1.4); KITE.rotation.set(0.15 * Math.sin(t * 2), Math.atan2(SMF.x, SMF.z), 0.2 * Math.sin(t * 1.3)); } KTAIL.visible = false; }
  /* lighthouse far away, day */
  { LENS.rotation.y = t * 0.55; lensM.emissiveIntensity = 0.3; BEAMS.forEach((b) => b.set(0)); LHGLOW.material.opacity = 0; }
}

const XP = (rig, f, name, k = 1) => { const m = f.mouthOpen || 0, o = rig.expr(name, k, f); if (m > 0.02) o.mouthOpen = clamp(m + (o.mouthOpen - m) * 0.25); return o; };
function place(c, p) { c.position.set(p.x, p.y, p.z); c.rotation.set(0, p.ry || 0, 0); }
const camPos = () => camera.position.clone();
function baseFace(who, t) { const tk = talkF(who, t); const sp = speaking(t); const target = sp && sp !== who ? headPos(who2c[sp]) : camPos(); return { tk, target }; }
const finishFace = (c, R, f, tg, t, seed) => { const lk = gaze(c, R, tg, 1); f.look = f.look || lk; const sc = saccade(t, seed, 0.1); f.look = [f.look[0] + sc[0], f.look[1] + sc[1]]; R.face(f); };
const lookSpk = (who, t, dflt) => { const s = speaking(t); return s && s !== who ? headPos(who2c[s]) : dflt; };
const clawSetR = (rig, side, upZ, foZ, x = 0) => { const a = side > 0 ? rig.P.clawL : rig.P.clawR; const u = a.userData; a.rotation.set(x, 0, 0); u.up.rotation.z = u.s * upZ; u.fo.rotation.z = u.s * foZ; };
const clawUpR = (rig, side, k, x = 0) => clawSetR(rig, side, lerp(-0.85, 0.15, k), lerp(0.95, 0.25, k), x);
const hold2 = (rig) => { armSet(rig, 1, 1.3, -1.1, 0.4); armSet(rig, -1, 1.3, -1.1, 0.4); };
const reachUp = (rig, t, wob = 0) => { armSet(rig, 1, 2.9 + wob * Math.sin(t * 9), 0.1, 1.2); armSet(rig, -1, 2.9 - wob * Math.sin(t * 9), 0.1, 1.2); };
const sadSlump = (rig, k) => { rig.P.body.rotation.x += 0.18 * k; };
const munch = (f, t, k = 1) => { f.mouthOpen = Math.max(f.mouthOpen || 0, k * 0.35 * Math.max(0, Math.sin(t * 13))); };
const shush = (rig) => armSet(rig, 1, 1.7, -1.2, 1.6);
const PLONKS = [PLONK1, PLONK2];
let HAT0 = null;
function plonk(t) { if (!HAT0) HAT0 = { y: RB.P.hat.position.y, rx: RB.P.hat.rotation.x, z: RB.P.hat.position.z };
  let k = 0; for (const t0 of PLONKS) if (t > t0 && t < t0 + 2.4) k = Math.max(k, ss(seg(t, t0, t0 + 0.12)) * (1 - ss(seg(t, t0 + 1.8, t0 + 2.2))) + (t < t0 + 0.3 ? 0.15 * Math.sin(seg(t, t0 + 0.12, t0 + 0.3) * PI) : 0));
  RB.P.hat.position.y = HAT0.y - 0.075 * k; RB.P.hat.position.z = HAT0.z + 0.03 * k; RB.P.hat.rotation.x = HAT0.rx + 0.55 * k; { let sp = 0; for (const t0 of PLONKS) if (t > t0 && t < t0 + 1.3) sp = 4 * PI * (1 - Math.pow(1 - (t - t0) / 1.3, 3)); RB.P.hat.userData.spin = sp; } return k; }
function common(who, c, R, tabsW, poseFn, t) { const p = poseFn(t); place(c, p); const sp = tabsW.spd(t); const tt = tiptoe(t) && sp > 0.1;
  R.pose({ t, walk: clamp(sp / (tt ? 1.6 : 0.9)), run: tt ? 0 : clamp((sp - 1.6) / 1.5), phase: tabsW.ph(t), jump: jumpK(who, t) }); if (tt) R.P.body.rotation.x += 0.15; const { tk, target } = baseFace(who, t); return { tk, tg: target }; }
const ROCKC = () => ROCKET.localToWorld(V(0, 0.4, 0));
const nearPad = (t) => t < LIFTT || (t > ONPAD && t < LIFT2);
const watchR = (t) => (t > LIFTT && t < SPLASH + 0.5) || (t > LIFT2 && t < PLONK2);
const lookRocket = (who, t, dflt) => { if (watchR(t)) return ROCKC(); return lookSpk(who, t, dflt); };
const pickUp = (who, t) => t > 125.8 && t < 132.6 ? MOONP() : null;
const watchT = (who, t) => { if (t < 2.0) return HEADA.position.clone(); if (t >= 22 && t < CRASH) return GIANT.position.clone(); if (t >= CRASH && t < 31.4) return headPos(bob).add(V(0, 0.2, 0));
  if (t >= CKP0 - 0.6 && t < 44.4) return who === "klik" ? SMTOP() : headPos(klik); if (t >= PAT0 && t < PAT1) return SMTOP(); if (t >= SROLL0 && t < SET + 1) return SMN.parts.head.getWorldPosition(V());
  if (t >= SCARF0 - 0.6 && t < SCARF1 + 0.4) return SMH(); if ((t >= NOSE18 - 1 && t < NOSE18 + 0.6) || (t >= EYES18 - 1 && t < EYES18 + 0.6) || (t >= BTN - 1 && t < BTN + 0.8) || (t >= SMILE18 - 1 && t < SMILE18 + 0.8)) return SMH();
  if (t >= ANG0 && t < ANG1) return camPos().add(V(0, 1.5, 0)); if (t >= BUMP && t < 136) return who === "bob" ? camPos() : headPos(bob); if (t >= TEASE) return KITE.position.clone(); return camPos(); };
const exprAt = (L, t) => { for (const [te, e] of L) if (t < te) return e; return L[L.length - 1][1]; };
const cheerArms = (R, t, o = 0) => { armSet(R, 1, 2.6 + 0.3 * Math.sin(t * 7 + o), -0.2, 0.4); armSet(R, -1, 2.6 - 0.3 * Math.sin(t * 7 + o), -0.2, 0.4); };
const patArms = (R, t, o = 0) => { const s = Math.max(0, Math.sin(t * 9 + o)); armSet(R, 1, 1.5 + 0.5 * s, -0.8, 0.4); armSet(R, -1, 1.5 + 0.5 * Math.max(0, Math.sin(t * 9 + o + PI)), -0.8, 0.4); };
const liftArms = (R) => { armSet(R, 1, 2.3, -0.7, 0.4); armSet(R, -1, 2.3, -0.7, 0.4); };
const sweep = (R, t, o = 0) => { const s = 0.5 + 0.5 * Math.sin(t * 4 + o); armSet(R, 1, 0.6 + 2.0 * s, 0, 0.2); armSet(R, -1, 0.6 + 2.0 * s, 0, 0.2); };
const cheering = (t) => inW(t, HOORAY, HOORAY + 2.2) || inW(t, FIN + 1.5, FIN + 4.0);
const patting = (t) => inW(t, PAT0 + 0.8, PAT1);
const lifting = (who, t) => ["bob", "nana", "klik", "blu"].includes(who) && inW(t, SLIFT0, SET);
const point = (R, t) => armSet(R, 1, 2.7, -0.4, 0.4);
/* lying on the back for snow angels */
const lie = (who, c, t) => { const k = lieK(who, t); if (k <= 0) return 0; c.rotation.x = -PI / 2 * k; c.position.y += 0.08 * k; return k; };
const EXB = [[5.9, "sad"], [9, "curious"], [19.6, "think"], [22, "excited"], [26.4, "determined"], [28.6, "determined"], [29.4, "fear"], [29.95, "surprise"], [33.4, "embarrassed"], [36, "laugh"], [45, "curious"], [51.4, "think"], [56, "curious"], [62, "determined"], [66, "proud"], [75, "joy"], [82.6, "hopeful"], [88, "joy"], [106.6, "excited"], [110, "joy"], [130, "excited"], [133.8, "joy"], [134.4, "surprise"], [137.6, "embarrassed"], [140.6, "laugh"], [999, "joy"]];
const EXL = [[5.9, "sad"], [12, "think"], [19.6, "think"], [23.4, "nervous"], [29.4, "fear"], [30.2, "surprise"], [33.8, "laugh"], [41.8, "curious"], [45.4, "surprise"], [48.4, "disappointed"], [51.6, "think"], [56, "curious"], [59.4, "excited"], [75, "joy"], [79, "joy"], [90, "excited"], [110, "excited"], [118, "joy"], [134.4, "surprise"], [137, "laugh"], [148, "joy"], [153.6, "joy"], [999, "awe"]];
const EXK = [[9, "curious"], [12, "hopeful"], [29.4, "curious"], [30.2, "surprise"], [33.8, "laugh"], [36.6, "excited"], [38, "proud"], [39.6, "hopeful"], [41.6, "joy"], [45.4, "embarrassed"], [51, "sad"], [56, "curious"], [62, "determined"], [71.6, "nervous"], [75, "proud"], [82.6, "joy"], [94, "excited"], [95.6, "hopeful"], [96.6, "proud"], [114, "joy"], [126, "excited"], [134.4, "surprise"], [137, "laugh"], [999, "joy"]];
const EXP = [[12, "shy"], [19.6, "curious"], [26, "nervous"], [29.4, "nervous"], [30.2, "surprise"], [33.8, "shy"], [41.8, "curious"], [45.4, "surprise"], [51.4, "think"], [55.8, "hopeful"], [60, "joy"], [75, "shy"], [79, "hopeful"], [82.6, "touched"], [97.6, "shy"], [100.6, "proud"], [118, "joy"], [122, "touched"], [134.4, "surprise"], [137, "laugh"], [151, "joy"], [999, "touched"]];
const EXN = [[5.9, "sad"], [12, "curious"], [15.4, "think"], [19.6, "think"], [29.4, "nervous"], [30.2, "fear"], [33.8, "laugh"], [38, "think"], [41.8, "think"], [45.4, "laugh"], [51, "think"], [56, "hopeful"], [60, "excited"], [64, "determined"], [75, "joy"], [82.6, "excited"], [103.4, "joy"], [110, "joy"], [122, "touched"], [134.2, "joy"], [134.6, "fear"], [137.6, "nervous"], [140.6, "relief"], [144, "laugh"], [153.6, "joy"], [999, "awe"]];
const EXU = [[15.4, "think"], [19.4, "think"], [29.4, "curious"], [30.2, "surprise"], [33.8, "laugh"], [41.8, "curious"], [45.4, "laugh"], [48.4, "think"], [51.4, "proud"], [56, "curious"], [64, "determined"], [67.8, "proud"], [72, "nervous"], [75, "proud"], [82.6, "joy"], [100.6, "proud"], [106.6, "joy"], [134.4, "surprise"], [137, "laugh"], [144, "joy"], [999, "joy"]];
function animBob(t) { let { tk, tg } = common("bob", bob, RB, TB, bobPose, t); let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t);
  tg = lookSpk("bob", t, watchT("bob", t)); f = XP(RB, f, exprAt(EXB, t), 1);
  if (inW(t, ROLL0 - 0.3, ROLL1)) { armSet(RB, 1, 1.5, -0.9, 0.4); armSet(RB, -1, 1.5, -0.9, 0.4); RB.P.body.rotation.x += 0.25; } if (inW(t, GLIFT0, CRASH)) { liftArms(RB); RB.P.body.rotation.x -= 0.1 + 0.05 * Math.sin(t * 9); }
  if (inW(t, SHAKE1 - 0.2, SHAKE1 + 0.6)) bob.rotation.y += 0.25 * Math.sin((t - SHAKE1) * 30); if (patting(t)) patArms(RB, t); if (inW(t, SROLL0, SROLL1)) { armSet(RB, 1, 1.4, -0.9, 0.4); armSet(RB, -1, 1.4, -0.9, 0.4); RB.P.body.rotation.x += 0.3; }
  if (lifting("bob", t)) liftArms(RB); if (inW(t, SB0, BACK0)) { armSet(RB, 1, 0.9, -1.0, 0.6); armSet(RB, -1, 0.9, -1.0, 0.6); RB.P.body.rotation.x += 0.4 * Math.sin(seg(t, SB0, BACK0) * PI); } if (inW(t, BACK0, BUMP)) armSet(RB, 1, 1.6, -0.6, 0.5);
  if (inW(t, PLONK2, PLONK2 + 1.2)) armSet(RB, -1, 2.4, -0.2, 1.6); if (cheering(t)) cheerArms(RB, t); if (t > TEASE + 0.3) point(RB, t);
  finishFace(bob, RB, f, tg, t, 1); const pk = plonk(t); RB.secondary(t, bobPose); }
function animLili(t) { let { tk, tg } = common("lili", lili, RL, TL, liliPose, t); let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  tg = lookSpk("lili", t, watchT("lili", t)); f = XP(RL, f, exprAt(EXL, t), 1); f.sparkle = inW(t, 56, 59.4) || inW(t, HOORAY, 86) ? 1 : 0;
  if (inW(t, 5.9, 8.4)) armSet(RL, 1, 1.9, -0.8, 0.3); if (inW(t, 56.0, 58.4)) armSet(RL, 1, 2.4, -0.4, 0.3); if (patting(t)) patArms(RL, t, 1); if (inW(t, 90, 92.4)) armSet(RL, 1, 2.0, -0.7, 0.3);
  const lk = lie("lili", lili, t); if (lk > 0.9) sweep(RL, t, 0); if (cheering(t)) cheerArms(RL, t, 1); if (t > TEASE + 0.2) point(RL, t);
  finishFace(lili, RL, f, lk > 0.5 ? camPos().add(V(0, 2, 0)) : tg, t, 2); RL.secondary(t, liliPose); }
function animKlik(t) { klik.visible = !inW(t, 78.8, 80.1); /* keeps Pip's close-up clear */ let { tk, tg } = common("klik", klik, RK, TK, klikPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) }; const free = !tk.mouthOpen && !speaking(t);
  tg = lookSpk("klik", t, watchT("klik", t)); f = XP(RK, f, exprAt(EXK, t), 1);
  if (free && (inW(t, 9.6, 11.6) || inW(t, EAT0, EAT1 + 0.2) || inW(t, 95.6, 96.6) || inW(t, 127.4, 129.8))) { munch(f, t, 0.75); clawUp(1, 0.8, 0.2); }
  if (inW(t, 34.6, CKP0 + 1.6)) { clawUp(1, 0.55, 0.2); clawUp(-1, 0.55, -0.2); } if (inW(t, HEADUP0, HEADUP1)) { clawUp(1, 1, 0.3); clawUp(-1, 1, -0.3); } if (patting(t)) { clawUp(1, 0.5 + 0.4 * Math.max(0, Math.sin(t * 9)), 0.3); clawUp(-1, 0.5 + 0.4 * Math.max(0, Math.sin(t * 9 + PI)), -0.3); }
  if (lifting("klik", t)) { clawUp(1, 1, 0.3); clawUp(-1, 1, -0.3); } if (inW(t, 93.0, NOSE18 + 0.3)) clawUp(1, 0.9, 0.2);
  const lk = lie("klik", klik, t); if (lk > 0.9) { clawUp(1, 0.5 + 0.5 * Math.sin(t * 4), 0.6); clawUp(-1, 0.5 + 0.5 * Math.sin(t * 4), -0.6); }
  if (inW(t, MUG0, 144.4)) clawUp(1, 0.55, 0.2); if (cheering(t)) { clawUp(1, 0.7 + 0.3 * Math.sin(t * 7), 0.3); clawUp(-1, 0.7 - 0.3 * Math.sin(t * 7), -0.3); } if (t > TEASE + 0.2) clawUp(1, 1, 0.2);
  finishFace(klik, RK, f, lk > 0.5 ? camPos().add(V(0, 2, 0)) : tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { let { tk, tg } = common("pip", pip, RP, TPp, pipPose, t); pip.visible = !inW(t, 125.8, 129.8); /* keeps Klik's close-up clear */ let f = { smile: 0.7, happy: 0.2, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6); let bristle = 0;
  tg = lookSpk("pip", t, watchT("pip", t)); f = XP(RP, f, exprAt(EXP, t), 1); f.sparkle = inW(t, SCARF1, 84) || t > 151 ? 1 : 0;
  if (inW(t, 29.4, 30.8)) bristle = 1 - seg(t, 29.4, 30.8); if (inW(t, 51.6, 53.6)) armSet(RP, 1, 1.8, -0.8, 0.4); if (patting(t)) patArms(RP, t, 2); if (inW(t, SCARF0 - 0.4, SCARF0 + 0.4)) liftArms(RP);
  if (inW(t, EYES18 - 2.8, EYES18 + 0.2)) { armSet(RP, 1, 1.4, -0.9, 0.4); armSet(RP, -1, 1.4, -0.9, 0.4); } if (inW(t, EYES18 - 0.2, EYES18 + 0.3)) liftArms(RP);
  const lk = lie("pip", pip, t); if (lk > 0.9) sweep(RP, t, 2); if (inW(t, MUG0, 144.4)) armSet(RP, 1, 1.4, -0.9, 0.4); if (cheering(t)) cheerArms(RP, t, 2); if (t > TEASE + 0.2) point(RP, t);
  finishFace(pip, RP, f, lk > 0.5 ? camPos().add(V(0, 2, 0)) : tg, t, 4); RP.curl(0, bristle); RP.secondary(t, pipPose); }
function animNana(t) { let { tk, tg } = common("nana", nana, RN, TN, nanaPose, t); let f = { smile: 0.9, happy: 0.3, ...tk, open: blinkAt(t, 5) }; talkArms(RN, "nana", t);
  tg = lookSpk("nana", t, watchT("nana", t)); f = XP(RN, f, exprAt(EXN, t), 1);
  if (patting(t)) patArms(RN, t, 3); if (lifting("nana", t)) liftArms(RN); if (inW(t, SMILE18 - 0.3, SMILE18 + 0.6)) liftArms(RN); if (inW(t, MUG0 - 1.6, MUG0 + 1.6)) armSet(RN, 1, 1.4, -0.9, 0.4); if (inW(t, MUG0 + 1.6, 144.4)) armSet(RN, 1, 1.4, -0.9, 0.4);
  const lk = lie("nana", nana, t); if (lk > 0.9) sweep(RN, t, 3); if (cheering(t)) cheerArms(RN, t, 3);
  (RN.P.ears || []).forEach((e) => { const sp = TN.spd(t); e.rotation.z = -e.userData.s * 0.18 + 0.07 * Math.sin(t * 3 + e.userData.s) + 0.12 * Math.sin(t * 9) * clamp(sp / 1.5); e.rotation.x = -0.15 - 0.12 * clamp(sp / 1.5); });
  finishFace(nana, RN, f, lk > 0.5 ? camPos().add(V(0, 2, 0)) : tg, t, 5); RN.secondary(t, nanaPose); }
function animBlu(t) { let { tk, tg } = common("blu", blu, RU, TU, bluPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 6) };
  tg = lookSpk("blu", t, watchT("blu", t)); f = XP(RU, f, exprAt(EXU, t), 1);
  if (inW(t, 48.4, 51.0)) clawUpR(RU, 1, 0.8, 0.3 * Math.sin(t * 6)); if (patting(t)) { clawUpR(RU, 1, 0.5 + 0.4 * Math.max(0, Math.sin(t * 9 + 1)), 0.3); clawUpR(RU, -1, 0.5 + 0.4 * Math.max(0, Math.sin(t * 9 + 1 + PI)), -0.3); }
  if (lifting("blu", t)) { clawUpR(RU, 1, 1, 0.3); clawUpR(RU, -1, 1, -0.3); } if (inW(t, 67.8, 69.0)) clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 8)); if (inW(t, BTN - 0.4, BTN + 1.2)) clawUpR(RU, 1, 0.7, 0.2);
  if (inW(t, MUG0, 144.4)) clawUpR(RU, 1, 0.55, 0.2); if (cheering(t)) { clawUpR(RU, 1, 0.7 + 0.3 * Math.sin(t * 7 + 3), 0.3); clawUpR(RU, -1, 0.7 - 0.3 * Math.sin(t * 7 + 3), -0.3); }
  if (speaking(t) === "blu") tg = camPos(); finishFace(blu, RU, f, tg, t, 6); RU.secondary(t, bluPose); }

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
let confettiAt = [HOORAY + 0.1, FIN + 1.6]; let confettiCenter = [SMP.clone().addScaledVector(SMF, 0.6), SMP.clone().addScaledVector(SMF, 1.1)];
const SNOWC = "#f4f8ff";
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), SNOWC, 6, 0.5, 0.022, 0.5, 0.35, 2); });
burst(HFALL1, gnd(HEADG, 0.05), SNOWC, 18, 0.9, 0.03, 0.6, 0.5, 3); burst(HFALL3, gnd(HEADG, 0.05), SNOWC, 18, 0.9, 0.03, 0.6, 0.5, 3);
for (let k = 0; k < 10; k++) { const tk = ROLL0 + k * 0.5; const p = GROLL0.clone().addScaledVector(V(GROLL1.x - GROLL0.x, 0, GROLL1.z - GROLL0.z).normalize(), Math.hypot(GROLL1.x - GROLL0.x, GROLL1.z - GROLL0.z) * ss(seg(tk, ROLL0, ROLL1))); burst(tk, gnd(p, 0.03), SNOWC, 4, 0.4, 0.02, 0.4, 0.3, 2); }
burst(CRASH, GROLL1.clone().add(V(0, 0.7, 0)), SNOWC, 50, 2.0, 0.04, 0.9, 1.2, 4); burst(CRASH + 0.05, GROLL1.clone().add(V(0, 0.4, 0)), "#ffffff", 30, 1.4, 0.03, 0.8, 0.8, 4);
{ const P_ = poseOf("bob")(PLONK1); burst(PLONK1, V(P_.x, P_.y + 0.95, P_.z), SNOWC, 16, 1.0, 0.03, 0.6, 0.6, 2); burst(SHAKE1 + 0.1, V(P_.x, P_.y + 0.95, P_.z), SNOWC, 20, 1.2, 0.03, 0.6, 0.5, 3); }
for (let k = 0; k < 12; k++) burst(PAT0 + 1 + k * 0.5, SMP.clone().add(V(0, 0.65, 0)).addScaledVector(SMF, 0.2), SNOWC, 4, 0.5, 0.018, 0.35, 0.4, 2);
burst(SET, SMP.clone().add(V(0, 0.95, 0)), SNOWC, 14, 0.7, 0.025, 0.5, 0.5, 2);
burst(BUMP + 0.05, TREEP.clone().add(V(0, 1.3, 0)), SNOWC, 60, 1.0, 0.035, 1.2, -0.2, 2.5);
{ const P_ = poseOf("bob")(PLONK2); burst(PLONK2, V(P_.x, P_.y + 0.95, P_.z), SNOWC, 24, 1.2, 0.035, 0.7, 0.6, 2); }
for (const w of Object.keys(ANGP)) for (let k = 0; k < 6; k++) burst(ANG0 + 0.8 + k * 0.6, ANGP[w].m.position.clone().add(V(0, 0.05, 0)), SNOWC, 5, 0.6, 0.02, 0.4, 0.5, 2);

/* ---------- camera ---------- */
const C = (pos, look, fov = 34) => ({ pos, look, fov });
const pose3 = (c, dy = 0.55) => c.position.clone().add(V(0, dy, 0));
const mid = (...cs) => cs.reduce((a, c) => a.add(c.position), V()).multiplyScalar(1 / cs.length);
function trackBehind(target, dir, back, up, side, lookUp = 0.5, fov = 36) { const s = V(-dir.z, 0, dir.x); return C(target.clone().addScaledVector(dir, -back).addScaledVector(s, side).add(V(0, up, 0)), target.clone().add(V(0, lookUp, 0)), fov); }
const CW = (p, l, fov) => C(p, l, fov);
const atC = (c, dir, d = 1.5, side = 0, dy = 0.04, fov = 30) => () => { const hp = headPos(c); const D = (typeof dir === "function" ? dir() : dir).clone().setY(0).normalize(); const S = V(-D.z, 0, D.x); const p = hp.clone().addScaledVector(D, d).addScaledVector(S, side); p.y += dy; return CW(p, hp, fov); };
const atR = (c, ang, d = 1.4, dy = 0.05, fov = 32, ride = false) => () => { const hp = headPos(c); const a = (ride ? c.rotation.y : Math.atan2(AUD.x - c.position.x, AUD.z - c.position.z)) + (ang * PI) / 180; return CW(hp.clone().add(V(Math.sin(a) * d, dy, Math.cos(a) * d)), hp, fov); };
const TOA = (c) => () => AUD.clone().sub(c.position);
const TOS = (c) => () => SMP.clone().sub(c.position);
const L3 = (x, y, h) => Lp(x, y, h);
const S3 = (f, s, h) => sm(f, s).add(V(0, h, 0));
const SHOTS = [
  [0, () => CW(S3(2.4, -1.3, 1.15), SMP.clone().add(V(0, 0.75, 0)), 40)],
  [2.0, atC(nana, TOA(nana), 1.5, -0.25, 0.08, 30)],
  [LOGO0, () => CW(L3(0, 7.5, 2.6), L3(0, 0, 1.2), 50)],
  [LOGO0 + 3.0, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [8.8, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [11.8, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [15.2, atC(blu, TOA(blu), 1.4, 0.1, 0.05, 30)],
  [19.4, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [21.2, () => CW(L3(-0.6, 3.0, 1.2), L3(-0.6, 0.4, 0.4), 46)],
  [23.2, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [24.6, (u, t) => { const g = GIANT.position; return CW(g.clone().addScaledVector(V(GDIR.z, 0, -GDIR.x), -1.9).addScaledVector(GDIR, 0.9).add(V(0, 0.7, 0)), g.clone().add(V(0, 0.15, 0)), 40); }],
  [26.2, atC(bob, () => { const p = V(GDIR.z, 0, -GDIR.x); return (p.dot(SMF) < 0 ? p : p.negate()).addScaledVector(GDIR, -0.1); }, 1.7, 0.0, 0.12, 32)],
  [27.6, () => CW(S3(2.6, -1.6, 1.9), GROLL1.clone().add(V(0, 0.5, 0)), 44)],
  [29.9, atC(bob, TOA(bob), 1.5, 0.3, 0.12, 32)],
  [32.6, () => CW(S3(2.6, -0.2, 1.0), SMP.clone().add(V(0, 0.5, 0)).addScaledVector(SMF, 0.6), 44)],
  [33.8, atC(klik, TOA(klik), 1.4, 0.1, 0.1, 30)],
  [34.65, () => CW(S3(1.9, -0.7, 1.0), SMTOP().add(V(0, -0.25, 0)), 40)],
  [38.0, atC(nana, TOA(nana), 1.4, -0.1, 0.05, 30)],
  [39.6, () => CW(S3(1.6, -0.9, 1.0), SMP.clone().add(V(0, 0.75, 0)), 40)],
  [41.6, atR(klik, 90, 1.4, 0.1, 32)],
  [43.0, () => CW(S3(2.0, -1.3, 1.4), SMP.clone().add(V(0, 0.6, 0)).addScaledVector(SMS, 0.6), 42)],
  [45.2, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [48.2, atC(blu, TOA(blu), 1.4, 0.1, 0.05, 30)],
  [51.4, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [55.8, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [57.6, () => CW(S3(-1.9, 0.4, 1.4), SMP.clone().add(V(0, 0.5, 0)), 46)],
  [59.8, atC(nana, TOS(nana), 0.7, 1.2, 0.2, 34)],
  [62.0, () => CW(S3(-1.3, -0.6, 1.5), SMTOP(), 42)],
  [63.95, () => CW(V(-27.4, 1.85, -11.2), headPos(bob), 36)],
  [65.0, () => CW(SROLLA.clone().lerp(SROLLB, 0.5).addScaledVector(SMS, 1.9).addScaledVector(SMF, 1.2).add(V(0, 1.3, 0)), SROLLA.clone().lerp(SROLLB, 0.5).add(V(0, 0.3, 0)), 40)],
  [67.6, () => CW(SMP.clone().addScaledVector(SMF, 3.1).add(V(0, 1.2, 0)), SMP.clone().add(V(0, 0.55, 0)), 40)],
  [69.0, () => CW(S3(-1.7, 0.6, 1.4), SMP.clone().add(V(0, 0.75, 0)), 44)],
  [71.4, () => CW(SMP.clone().addScaledVector(SMF, 3.1).add(V(0, 1.5, 0)), SMP.clone().add(V(0, 0.55, 0)), 40)],
  [72.6, () => CW(S3(1.9, -1.3, 1.6), SMH(), 36)],
  [74.8, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [78.8, atR(pip, 40, 1.15, 0.12, 34, true)],
  [80.1, () => CW(S3(1.4, 0.7, 1.0), SMTOP().addScaledVector(SMS, 0.1), 38)],
  [82.4, () => CW(S3(3.0, 0.3, 1.3), SMP.clone().add(V(0, 0.55, 0)).addScaledVector(SMF, 0.8), 46)],
  [86.2, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [89.8, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [93.8, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [96.0, () => CW(S3(1.35, -0.5, 1.15), SMH(), 34)],
  [97.6, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [98.05, () => CW(V(-27.4, 1.7, -11.5), headPos(pip), 38)],
  [99.2, () => CW(S3(1.35, 0.5, 1.2), SMH(), 34)],
  [100.6, atC(blu, TOA(blu), 1.4, -0.9, 0.3, 34)],
  [102.2, () => CW(S3(1.1, -0.95, 0.8), SMP.clone().add(V(0, 0.7, 0)), 38)],
  [103.4, atC(nana, TOA(nana), 1.4, -0.1, 0.05, 30)],
  [103.9, () => CW(S3(1.2, 0.0, 1.2), SMH(), 32)],
  [106.4, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [110.0, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [111.4, () => CW(ANGELS[1].m.position.clone().addScaledVector(SMF, 1.6).add(V(0, 2.4, 0)), ANGELS[1].m.position.clone().addScaledVector(SMS, -0.3), 50)],
  [114.0, () => CW(ANGELS[1].m.position.clone().add(V(0, 1.4, 0)).addScaledVector(SMF, 0.5), ANGELS[1].m.position.clone().add(V(0, 0.05, 0)), 36)],
  [116.0, () => CW(ANGELS[2].m.position.clone().add(V(0, 1.3, 0)).addScaledVector(SMF, 0.55), ANGELS[2].m.position.clone().add(V(0, 0.05, 0)), 36)],
  [119.0, () => CW(S3(3.1, 0.2, 1.6), SMP.clone().add(V(0, 0.4, 0)).addScaledVector(SMF, 1.3), 46)],
  [121.8, atC(nana, TOA(nana), 1.4, -0.1, 0.05, 30)],
  [123.8, () => CW(S3(2.4, -0.5, 0.9), SMP.clone().add(V(0, 0.45, 0)).addScaledVector(SMF, 1.0), 42)],
  [125.8, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [129.8, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [131.6, () => { const m = SMP.clone().lerp(TREEP, 0.5); const d = V(TREEP.x - SMP.x, 0, TREEP.z - SMP.z).normalize(); let p = V(d.z, 0, -d.x); if (p.dot(SMF) < 0) p.negate(); return CW(m.clone().addScaledVector(p, 3.4).add(V(0, 1.2, 0)), m.clone().add(V(0, 0.6, 0)), 44); }],
  [134.6, atC(bob, TOA(bob), 1.5, 0.1, -0.15, 32)],
  [137.4, atC(nana, TOA(nana), 1.4, -0.1, 0.05, 30)],
  [140.4, atC(bob, TOA(bob), 1.4, 0.1, 0.1, 30)],
  [143.8, atC(blu, TOA(blu), 1.4, 0.1, 0.05, 30)],
  [144.75, () => CW(S3(3.4, 0.0, 1.2), SMP.clone().add(V(0, 0.55, 0)).addScaledVector(SMF, 1.0), 46)],
  [147.8, atC(lili, TOA(lili), 1.4, 0.1, 0.05, 30)],
  [149.4, () => CW(S3(3.5, 0.0, 1.1), SMP.clone().add(V(0, 0.6, 0)).addScaledVector(SMF, 1.0), 46)],
  [151.0, atC(pip, TOA(pip), 1.15, 0.3, 0.12, 30)],
  [152.6, atC(lili, TOA(lili), 1.4, 0.1, -0.05, 32)],
  [154.4, () => CW(S3(3.6, 0.0, 0.7), SMP.clone().add(V(0, 1.6, 0)).addScaledVector(SMF, -0.6), 52)],
  [ENDC, (u) => CW(L3(0, 6.6, 1.6 + u * 0.03), L3(0, -0.4, 1.6), 52)],
];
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
SPEAK_COL.pip = "#e0a870"; SPEAK_COL.nana = "#ff9ab8"; SPEAK_COL.blu = "#5aa8ff";
function overlay(t) { const g = g2, s = W / 1920;
  const pop = (t0, word, wp, col, rot = -0.1, size = 100) => { if (t > t0 && t < t0 + 1.0) { const sp = toScreen(wp); g.save(); g.globalAlpha = 1 - seg(t, t0 + 0.7, t0 + 1.0); text(g, word, clamp(sp.x, 240 * s, W - 240 * s), clamp(sp.y, 130 * s, H - 300 * s), size * s, col, { sc: back(seg(t, t0, t0 + 0.25)), rot }); g.restore(); } };
  pop(HFALL1, "PLOP!", gnd(HEADG, 0.5), "#7ad0ff", -0.08, 90);
  pop(CRASH, "SPLAT!", GROLL1.clone().add(V(0, 1.0, 0)), "#7ad0ff", 0.08, 120);
  pop(PLONK1, "PLONK!", headPos(bob).add(V(0, 0.45, 0)), "#ffd23a", -0.08, 80);
  pop(EAT0 + 0.5, "CRUNCH!", SMTOP().add(V(0, 0.4, 0)), "#d8964a", -0.08, 90);
  pop(PAT0 + 1.2, "PAT PAT!", SMTOP().add(V(0, 0.5, 0)), "#7ad06a", 0.06, 90);
  pop(SLIFT0 + 0.3, "HEAVE HO!", SMTOP().add(V(0, 0.6, 0)), "#5ab8ff", -0.06, 90);
  pop(HOORAY, "HOORAY!", SMH().add(V(0, 0.5, 0)), "#ff5a7a", 0.06, 120);
  pop(PLONK2, "PLONK!", headPos(bob).add(V(0, 0.45, 0)), "#ffd23a", 0.08, 90);
  if (t > LOGO0 && t < LOGO0 + 3.0) { g.save(); g.globalAlpha = seg(t, LOGO0 + 1.0, LOGO0 + 1.3) * (1 - seg(t, LOGO0 + 2.5, LOGO0 + 2.9)); text(g, "Episode 18:  The Snow Day", W / 2, H * 0.68, 60 * s, "#ffd890", { sc: back(seg(t, LOGO0 + 1.0, LOGO0 + 1.3)) }); g.restore(); }
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "Next time: Kite Day!", W / 2, H * 0.64, 70 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "Friends build snowmen together!", W / 2, H * 0.75, 48 * s, "#ffd890"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp18.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

let T_NOW = 0;
const CAMO = params.get("cam") ? params.get("cam").split(",").map(Number) : null;
const shotX = (t) => CAMO ? { pos: V(CAMO[0], CAMO[1], CAMO[2]), look: V(CAMO[3], CAMO[4], CAMO[5]), fov: CAMO[6] || 50 } : shot(t);
function renderAt(t) { T_NOW = t;
  const sh = shotX(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  setProps(t); animBob(t); animLili(t); animKlik(t); animPip(t); animNana(t); animBlu(t); setProps(t); WV.update(t); setParticles(t);
  WV.clouds.forEach((c, i) => { c.position.x = c.userData.x0 + Math.sin(t * 0.02 + i) * 6 + t * 0.08; });
  const s2 = shotX(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); LOOKC = s2.look.clone();
  NK.update(t, { dusk: 0, night: 0 }, camera, sh.look); NK.setWindows(0); WX.update(t, { rain: 0, wet: 0, sky: 0, clouds: 0, puddles: 0, rainbow: 0 }, camera, sh.look); FF.update(t, 0, groundH); FF2.update(t, 0, groundH); WD.update(t, windK(t), camera); TUFT8.visible = true;
  SN.update(t); { const close = s2.pos.distanceTo(s2.look) < 3.2 && s2.pos.y - SEA_Y < 1.8; SHORE14.forEach((o) => (o.visible = !close)); if (s2.pos.distanceTo(s2.look) < 3.2) WIRES14.forEach((w) => { if (!w.o.visible) return; w.o.updateMatrixWorld(true); const c = w.o.geometry.boundingSphere.center.clone().applyMatrix4(w.o.matrixWorld); const r = w.o.geometry.boundingSphere.radius * w.o.matrixWorld.getMaxScaleOnAxis(); if (s2.pos.distanceTo(c) < r + 1.5) w.o.visible = false; }); }
  const far = sh.pos.distanceTo(sh.look) > 25; WV.focus(far ? sh.look.clone() : sh.look); WV.sun.shadow.camera.left = WV.sun.shadow.camera.bottom = far ? -40 : -9; WV.sun.shadow.camera.right = WV.sun.shadow.camera.top = far ? 40 : 9; WV.sun.shadow.camera.updateProjectionMatrix();
  const ap = s2.fov <= 30 ? 0.03 : s2.fov <= 36 ? 0.022 : s2.fov <= 44 ? 0.012 : 0.005;
  const LT = t > LOGO0 && t < LOGO0 + 3.0;
  CINE.render(scene, camera, { focus: CINE.focusOn(camera, s2.look), aperture: LT || far ? 0 : ap, maxBlur: 0.012 });
  if (LOGO && (LT || t > ENDC)) { const lt = LT ? t - LOGO0 : t - ENDC; const a = LT ? 1 - ss(seg(t, LOGO0 + 2.4, LOGO0 + 3.0)) : 1; LOGO.update(lt, a, t > ENDC ? seg(t, ENDC, ENDC + 0.5) : 0.25 * Math.min(seg(t, LOGO0, LOGO0 + 0.4), 1 - seg(t, LOGO0 + 2.4, LOGO0 + 3.0))); LOGO.camera.aspect = W / H; LOGO.camera.updateProjectionMatrix();
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(LOGO.scene, LOGO.camera); renderer.autoClear = true; }
  g2.filter = "saturate(1.15) contrast(1.05)"; g2.drawImage(renderer.domElement, 0, 0); g2.filter = "none";
  const vg = g2.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, H * 1.05); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(10,8,40,0.4)"); g2.fillStyle = vg; g2.fillRect(0, 0, W, H);
  overlay(t);
}
window.renderAt = renderAt; window.DUR = DUR;
const projX = (p) => { p.project(camera); return p.z < 1 && Math.abs(p.x) < 1.15 ? p.x : null; };
window.panAt = (w, t) => { renderAt(t); return projX(headPos(who2c[w])); };
window.panPt = (a, b, h, t) => { renderAt(t); return projX(My(a, b, h)); };
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
