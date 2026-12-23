/* HAPPYHOP FRIENDS — Episode 13 "Lili's Moon Rocket" (landscape 1920x1080, 30 fps, ~3 min)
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
import { VO } from "./p13_vo.mjs";
import { makeSpray } from "./spray.js";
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
const AUD = Lp(0, 3.4, 0.6);                                     // the audience point every friend faces between actions
const ROCKP = () => ROCKET.position.clone().add(V(0, 0.4, 0));
const MOONP = () => camera.position.clone().addScaledVector(NK.moonDir, 60);
/* timeline */
const PFFT = 2.0, PUMP1 = 17.6, POP = 26.2, KLIK0 = 34.2, SIP = 38.4, POUR = 39.8, FOAM = 40.6, BLUW = 61.0, POURW = 63.6, PIPF = 67.0, PUMP2 = 72.6, LIFTT = 80.0, APEX = 95.8, CHT = 96.0, SPLASH = 105.6, GRAB = 107.6, ONPAD = 111.0, PICNIC = 122.4, LIFT2 = 135.0, PLONK2 = 139.2, STORMT = 154.4;
const SPOT = { klik: Lp(-2.0, 0.95), lili: Lp(-0.95, 0.6), bob: Lp(0.95, 0.55), nana: Lp(2.0, 0.95), pip: Lp(-2.9, 1.6), blu: Lp(2.9, 1.6) };
const PIC = { pip: Lp(-1.55, 1.75), klik: Lp(-0.95, 1.5), lili: Lp(-0.32, 1.4), bob: Lp(0.32, 1.4), nana: Lp(0.95, 1.5), blu: Lp(1.55, 1.75) };
const PADSIDE = { w: Lp(-0.5, 0.42), e: Lp(0.48, -0.32) };
const picK = (who, i) => [T2(PICNIC + 0.15 * i, SPOT[who], AUD), T2(PICNIC + 1.6 + 0.15 * i, PIC[who], AUD)];
const bobKeys = keyTrack([T2(0, SPOT.bob, AUD), T2(PICNIC + 0.3, SPOT.bob, AUD), T2(PICNIC + 1.9, PIC.bob, AUD)]);
const liliKeys = keyTrack([T2(0, SPOT.lili, AUD), T2(31.0, SPOT.lili, AUD), T2(31.6, PADSIDE.w, LP), T2(32.6, PADSIDE.w, LP), T2(33.4, SPOT.lili, AUD), T2(KLIK0, SPOT.lili, AUD), T2(KLIK0 + 0.6, Lp(-1.25, 0.8), AUD), T2(46.4, Lp(-1.25, 0.8), AUD), T2(47.2, SPOT.lili, AUD), ...picK("lili", 2)]);
const klikKeys = keyTrack([T2(0, SPOT.klik, AUD), T2(KLIK0, SPOT.klik, AUD), T2(KLIK0 + 1.8, PADSIDE.w, AUD), T2(POUR - 0.3, PADSIDE.w, AUD), T2(POUR, PADSIDE.w, LP), T2(FOAM + 0.4, PADSIDE.w, LP), T2(FOAM + 0.7, PADSIDE.w, AUD), T2(46.0, PADSIDE.w, AUD), T2(47.6, SPOT.klik, AUD), ...picK("klik", 1)]);
const pipKeys = keyTrack([T2(0, SPOT.pip, AUD), T2(PIPF, SPOT.pip, AUD), T2(PIPF + 1.6, PADSIDE.w, LP), T2(71.4, PADSIDE.w, LP), T2(71.6, PADSIDE.w, AUD), T2(73.2, SPOT.pip, AUD), ...picK("pip", 0)]);
const nanaKeys = keyTrack([T2(0, SPOT.nana, AUD), ...picK("nana", 4)]);
const bluKeys = keyTrack([T2(0, SPOT.blu, AUD), T2(BLUW, SPOT.blu, AUD), T2(BLUW + 1.8, PADSIDE.e, LP), T2(65.4, PADSIDE.e, LP), T2(65.6, PADSIDE.e, AUD), T2(67.4, SPOT.blu, AUD), T2(103.6, SPOT.blu, AUD), T2(105.2, Lp(2.55, -0.75), PONDC), T2(GRAB + 0.9, Lp(2.55, -0.75), PONDC), T2(GRAB + 1.2, Lp(2.55, -0.75), AUD),
  T2(109.0, Lp(2.55, -0.75), AUD), T2(ONPAD - 0.2, PADSIDE.e, LP), T2(ONPAD + 0.6, PADSIDE.e, LP), T2(ONPAD + 2.2, SPOT.blu, AUD), T2(PICNIC + 0.9, SPOT.blu, AUD), T2(PICNIC + 2.4, PIC.blu, AUD), T2(134.0, PIC.blu, AUD), T2(134.85, Lp(0.5, 0.45), LP), T2(LIFT2 + 0.5, Lp(0.5, 0.45), LP), T2(LIFT2 + 1.0, Lp(0.5, 0.45), AUD), T2(137.0, Lp(0.5, 0.45), AUD), T2(138.2, PIC.blu, AUD)]);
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
const TB = buildTables(bobKeys, 0.42), TL = buildTables(liliKeys, 0.55), TK = buildTables(klikKeys, 0.32), TP = buildTables(pipKeys, 0.26), TN = buildTables(nanaKeys, 0.42), TU = buildTables(bluKeys, 0.32);
const tabs = { bob: TB, lili: TL, klik: TK, pip: TP, nana: TN, blu: TU };
const JUMPS = { bob: [[6.4, 0.35, 0.1], [82.2, 0.45, 0.22], [113.0, 0.4, 0.15]], lili: [[56.6, 0.4, 0.18], [82.0, 0.45, 0.25], [97.6, 0.4, 0.15], [113.4, 0.4, 0.15]], klik: [[33.0, 0.4, 0.2], [118.0, 0.45, 0.22], [142.6, 0.4, 0.15]],
  pip: [[97.0, 0.45, 0.2], [126.2, 0.4, 0.12]], nana: [[14.4, 0.4, 0.15], [113.2, 0.4, 0.15], [121.8, 0.4, 0.15]], blu: [[30.2, 0.4, 0.2], [60.6, 0.4, 0.2], [79.6, 0.45, 0.22], [108.0, 0.45, 0.22], [133.6, 0.4, 0.15]] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const tiptoe = (t) => false;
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
const hand = (rig, side) => { const a = (side > 0 ? rig.P.armL || rig.P.clawL : rig.P.armR || rig.P.clawR); const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const hands = (rig) => hand(rig, 1).add(hand(rig, -1)).multiplyScalar(0.5);
const windK = (t) => 0.1 + 0.04 * Math.sin(t * 0.3);
const PADTOP = LP.clone().add(V(0, 0.21, 0));
const swell = (t) => t < PUMP1 ? 0 : t < POP ? ss(seg(t, PUMP1 + 0.3, POP)) * 0.6 : t < PUMP2 ? 0 : t < LIFTT ? 0.12 * ss(seg(t, PUMP2, LIFTT - 1)) : 0;
const pumpRate = (t) => inW(t, PUMP1, POP - 0.4) ? 4.2 : inW(t, PUMP2, LIFTT - 0.6) ? 1.1 : inW(t, 134.4, LIFT2) ? 3 : 0;
let PUMPPH = null; { PUMPPH = new Float32Array(NS); let ph = 0; for (let i = 0; i < NS; i++) { ph += pumpRate(i / HZ) / HZ; PUMPPH[i] = ph; } }
const pumpPh = (t) => PUMPPH[Math.min(NS - 1, Math.max(0, Math.round(t * HZ)))];
const pumpY = (t) => pumpRate(t) > 0 ? -0.17 * (0.5 - 0.5 * Math.cos(pumpPh(t) * PI * 2)) : 0;
/* rocket flight 1: up to the apex, then the parachute drifts it into the pond */
const APEXP = LP.clone().add(V(0, 19, 0));
function flight1(t) { if (t < LIFTT) return null; if (t < APEX) { const u = seg(t, LIFTT, APEX); const h = 19 * (1 - Math.pow(1 - u, 2.6)); return { p: PADTOP.clone().add(V(0.6 * u * u, h, -0.4 * u * u)), tilt: 0.15 * u }; }
  if (t < SPLASH) { const u = seg(t, CHT, SPLASH); const a = APEXP.clone().add(V(0.6, 0, -0.4)); const p = lerpV(a, PONDC.clone().add(V(0, 0.05, 0)), u); p.y = lerp(a.y, pondY + 0.05, 1 - Math.pow(1 - u, 1.15)); p.x += 0.6 * Math.sin(u * 7) * (1 - u); p.z += 0.4 * Math.cos(u * 5) * (1 - u); return { p, tilt: 0.25 * Math.sin(t * 2.1) * (1 - u), chute: true }; }
  return { p: PONDC.clone().setY(pondY - 0.18 + 0.03 * Math.sin(t * 3)), tilt: 0.5, chute: true, wet: true }; }
const flight2 = (t) => { const u = seg(t, LIFT2, PLONK2); const a = PADTOP.clone(), b = headPos(bob).add(V(0, 0.13, 0)); const p = lerpV(a, b, u); p.y += Math.sin(u * PI) * 6 + (b.y - a.y) * 0; return p; };
function setProps(t) {
  bob.updateMatrixWorld(true); lili.updateMatrixWorld(true); klik.updateMatrixWorld(true); pip.updateMatrixWorld(true); nana.updateMatrixWorld(true); blu.updateMatrixWorld(true);
  ROWS.forEach((g) => { g.userData.m.scale.set(1, 1, 1); g.position.y = groundH(g.position.x, g.position.z) - 0.005; });
  SPROUTS.forEach((s) => { s.visible = true; s.userData.small.visible = false; s.userData.big.visible = true; s.scale.setScalar(1); });
  { SUN.visible = true; SUN.userData.st.scale.y = 1.25; SUN.userData.st.position.y = 0.625; SUN.userData.head.position.y = 1.25; SUN.userData.head.scale.setScalar(1); SUN.userData.head.rotation.set(-0.25, 0, 0); SUN.userData.petals.forEach((pv) => pv.scale.setScalar(1)); SUN.userData.bud.visible = false; SUN.userData.face.visible = true; SUN.userData.face.scale.setScalar(1); }
  POSTS.forEach((g) => { g.visible = true; g.scale.set(1, 1, 1); g.rotation.z = 0; });
  LANT.forEach((L, i) => { L.G.visible = true; L.G.scale.setScalar(1); L.G.position.copy(i < 5 ? hookPos(i) : logHook()); NK.setLantern(L, 0.9, t); });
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
  /* the lighthouse shines again (seen far away) */
  { LENS.rotation.y = t * 0.55; lensM.emissiveIntensity = 2.4; const kc = clamp((camera.position.distanceTo(LHC.clone().setY(GAL_Y + 0.5)) - 2.5) / 6); BEAMS.forEach((b) => b.set(0.7 * kc)); LHGLOW.material.opacity = 0.8; CRANK.userData.w.rotation.x = 0; }
  /* pump + hose */
  { const pp = Lp(0.52, 0.22); PUMP.position.copy(pp); PUMP.rotation.y = LROT + 0.6; PUMP.userData.h.position.y = pumpY(t); PUMP.visible = t < LIFTT + 3 || t > 133.4;
    const a = pp.clone().add(V(0, 0.05, 0)), b = PADTOP.clone().add(V(0, 0.02, 0)); const c = new THREE.QuadraticBezierCurve3(a, lerpV(a, b, 0.5).add(V(0, -0.05, 0)), b); HOSE13.geometry.dispose(); HOSE13.geometry = new THREE.TubeGeometry(c, 10, 0.012, 6); HOSE13.visible = PUMP.visible && (t < LIFTT || inW(t, 133.4, LIFT2)); }
  /* the rocket */
  { let p = PADTOP.clone(), rx = 0, rz = 0, ry = LROT, held = false; const sw = swell(t);
    if (t < 30.0 && t > POP) { const u = ss(seg(t, POP, POP + 0.5)); rz = u * 1.45; p = PADTOP.clone().addScaledVector(RT13, 0.22 * u).add(V(0, -0.02 * u, 0)); }
    if (inW(t, 30.0, 32.6)) { const u = ss(seg(t, 31.8, 32.5)); rz = 1.45 * (1 - u); p = PADTOP.clone().addScaledVector(RT13, 0.22 * (1 - u)); }
    if (t > PFFT && t < PFFT + 0.8) rz = 0.06 * Math.sin((t - PFFT) * 30) * (1 - seg(t, PFFT, PFFT + 0.8));
    if (inW(t, FOAM - 0.1, FOAM + 2.6)) { rz = 0.05 * Math.sin(t * 40); rx = 0.05 * Math.cos(t * 37); }
    if (inW(t, PUMP1 + 2, POP)) { rz = 0.04 * sw * Math.sin(t * 23); }
    const f1 = flight1(t); if (f1 && t < GRAB) { p = f1.p; rz = f1.tilt; }
    if (t >= GRAB && t < ONPAD) { held = true; p = hands(RU).add(V(0, 0.05, 0)); rz = t < GRAB + 1.2 ? 0 : 0.2; }
    if (t >= LIFT2 && t < PLONK2) { p = flight2(t); rz = (seg(t, LIFT2, PLONK2) - 0.5) * 1.2; }
    if (t >= PLONK2 && t < 145.6) { p = headPos(bob).add(V(0, 0.13, 0)); rz = 0.15 + 0.1 * Math.sin((t - PLONK2) * 8) * Math.exp(-(t - PLONK2) * 2); }
    if (t >= 145.6) { p = Lp(0.75, 1.95); p.y += 0.01; rz = 1.5; }
    ROCKET.position.copy(p); ROCKET.rotation.set(rx, ry, rz); RBODY.scale.set(1 + sw, 1 + sw * 0.25, 1 + sw);
    /* parachute */
    const chOpen = f1 && f1.chute && t < GRAB ? ss(seg(t, CHT, CHT + 0.6)) : 0; CHUTEG.visible = chOpen > 0.01 && t < GRAB + 0.4; BUNDLE.visible = (t > 71.0 && t < CHT) && !CHUTEG.visible;
    BUNDLE.position.copy(ROCKET.localToWorld(V(0, 0.88, 0))); ROCKET.updateMatrixWorld(true);
    if (CHUTEG.visible) { const top = ROCKET.localToWorld(V(0, 0.86, 0)); const sink = t > SPLASH ? seg(t, SPLASH, GRAB) : 0; CHUTEG.position.copy(top); CHUTEG.rotation.set(0.18 * Math.sin(t * 1.7), 0, 0.2 * Math.sin(t * 2.1)); CANOPY.scale.set(0.2 + 0.8 * chOpen, (0.2 + 0.8 * chOpen) * (1 - 0.85 * sink), 0.2 + 0.8 * chOpen); CANOPY.position.y = 1.0 * (1 - 0.95 * sink);
      STRINGS13.forEach((s, i) => { const a = (i / 8) * PI * 2; const e = V(Math.cos(a) * 0.6 * CANOPY.scale.x, CANOPY.position.y + 0.12, Math.sin(a) * 0.6 * CANOPY.scale.z); const m = e.clone().multiplyScalar(0.5); s.position.copy(m); s.scale.y = e.length(); s.quaternion.setFromUnitVectors(V(0, 1, 0), e.clone().normalize()); }); }
    NOTE.visible = CHUTEG.visible || (t > CHT && t < ONPAD + 30 && false); NOTE.position.copy(ROCKET.localToWorld(V(0, -0.06, 0))); NOTE.rotation.set(0, LROT + 0.3 * Math.sin(t * 1.3), 0.1 * Math.sin(t * 2)); }
  /* Klik's lemonade: in his claw from 33, the sip, the pour, then on the grass */
  { LEMON.visible = t > 33.0 && t < PICNIC; let p = hand(RK, 1).add(V(0, -0.1, 0)), rz = 0; if (inW(t, SIP, POUR)) rz = 1.9 * ss(seg(t, SIP, SIP + 0.3)) * (1 - ss(seg(t, POUR - 0.3, POUR))); if (inW(t, POUR, FOAM)) { p = ROCKET.localToWorld(V(0.05, 0.95, 0)); rz = 2.6; } if (t >= FOAM && t < 46) p = hand(RK, 1).add(V(0, -0.1, 0)); if (t >= 46) { p = Lp(-1.7, 1.25); rz = 1.57; }
    LEMON.position.copy(p); LEMON.rotation.set(0, LROT, rz); }
  /* Blu's bucket */
  { let p = Lp(3.2, 1.4); BUCKET.rotation.set(0, LROT, 0); if (inW(t, BLUW - 0.4, 66.0)) { p = hands(RU).add(V(0, -0.12, 0)); if (inW(t, POURW - 0.3, POURW + 1.6)) { BUCKET.rotation.z = -1.3 * ss(seg(t, POURW - 0.3, POURW)) * (1 - ss(seg(t, POURW + 1.3, POURW + 1.6))); p = ROCKET.localToWorld(V(-0.18, 1.0, 0)); } } else if (t > 66.0) p = Lp(3.2, 1.4); BUCKET.position.copy(p); }
  /* the picnic blanket */
  { BLANKET.position.copy(Lp(0, 2.25)); BLANKET.position.y += 0.005; BLANKET.rotation.y = LROT; BLANKET.visible = t > 117.6; BLANKET.scale.setScalar(t < 118.4 ? ss(seg(t, 117.6, 118.4)) : 1); }
  /* pond ripples after the splash */
  RIPPLES.forEach((r, i) => { const t0 = SPLASH + i * 0.35; const u = seg(t, t0, t0 + 1.8); r.position.copy(PONDC).setY(pondY + 0.01); r.scale.setScalar(0.1 + 1.05 * u); r.material.opacity = t > t0 && u < 1 ? 0.6 * (1 - u) : 0; });
  /* storm teaser */
  { STORM.visible = t > 152.4; const sc = L3(-0.5, 3.0, 1.6), sd = V(LP.x - 46, LP.y + 7, LP.z + 10).sub(sc).normalize(); STORM.position.copy(sc).addScaledVector(sd, 30).add(V(0, 3.5, 0)); STORM.lookAt(sc); STORM.position.x += (t - 152.4) * 1.2; FLASH13.position.set(LP.x - 30, LP.y + 18, LP.z + 6); FLASH13.intensity = t > STORMT + 0.4 ? 9000 * Math.max(0, Math.sin(seg(t, STORMT + 0.4, STORMT + 0.75) * PI)) + 6000 * Math.max(0, Math.sin(seg(t, STORMT + 0.9, STORMT + 1.1) * PI)) : 0; }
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
const PLONKS = [POP + 0.1, PLONK2];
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
function animBob(t) { let { tk, tg } = common("bob", bob, RB, TB, bobPose, t); let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t);
  const pumping = pumpRate(t) > 0 && t < 133; if (pumping) { const y = pumpY(t); armSet(RB, 1, 1.0 - y * 3, -0.9, 0.5); armSet(RB, -1, 1.0 - y * 3, -0.9, 0.5); RB.P.body.rotation.x += -y * 1.2; }
  if (t < PUMP1) { tg = lookSpk("bob", t, t < 6 ? ROCKC() : camPos()); f = XP(RB, f, t < 2 ? "excited" : t < 6 ? "confused" : t < 16.4 ? "curious" : "determined", 1); if (inW(t, 16.4, 17.6)) armSet(RB, 1, 2.6, 0.1, 0.6); }
  if (inW(t, PUMP1, 33)) { tg = lookSpk("bob", t, t < POP ? ROCKC() : camPos()); f = XP(RB, f, t < 22 ? "determined" : t < POP ? "nervous" : t < 27.4 ? "surprise" : t < 30 ? "embarrassed" : "laugh", 1); if (inW(t, POP, POP + 0.6)) { armSet(RB, 1, 2.4, -0.3, 1.4); armSet(RB, -1, 2.4, -0.3, 1.4); } }
  if (inW(t, 33, PUMP2)) { tg = lookSpk("bob", t, t > FOAM && t < 46 ? headPos(klik) : t > POURW - 0.6 && t < 66 ? ROCKC() : camPos()); f = XP(RB, f, t < FOAM ? "curious" : t < 46 ? "laugh" : t < 53 ? "sad" : t < 56.6 ? "hopeful" : "excited", 1); }
  if (inW(t, PUMP2, LIFTT)) { tg = lookSpk("bob", t, ROCKC()); f = XP(RB, f, t < 75 ? "determined" : "excited", 1); }
  if (inW(t, LIFTT, PICNIC)) { tg = lookRocket("bob", t, camPos()); f = XP(RB, f, t < 86 ? "awe" : t < SPLASH ? "excited" : t < 113 ? "joy" : t < 118 ? "proud" : "joy", 1); if (inW(t, 86.4, 88.6)) armSet(RB, 1, 2.7, 0.1, 0.4); if (inW(t, 115.0, 117.4)) armSet(RB, -1, 1.6, -0.6, 1.6); }
  if (t > PICNIC) { const mp = pickUp("bob", t); tg = mp || lookRocket("bob", t, camPos()); f = XP(RB, f, t < 125.8 ? "joy" : t < 133 ? "awe" : t < PLONK2 ? "curious" : t < 141.4 ? "surprise" : t < 145 ? "laugh" : "joy", 1);
    if (inW(t, PLONK2, 142.0)) { armSet(RB, 1, 2.6, -0.2, 1.4); armSet(RB, -1, 2.6, -0.2, 1.4); } if (inW(t, 148.0, 150.6)) waveArm(RB, 1, t); }
  finishFace(bob, RB, f, tg, t, 1); const pk = plonk(t); RB.secondary(t, bobPose); if (pk > 0.6 && t < 30) armSet(RB, -1, 2.2, -0.4, 1.6); }
function animLili(t) { let { tk, tg } = common("lili", lili, RL, TL, liliPose, t); let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  if (t < PUMP1) { tg = lookSpk("lili", t, t < 2.6 ? ROCKC() : camPos()); f = XP(RL, f, t < PFFT ? "excited" : t < 6 ? "surprise" : t < 11.6 ? "determined" : "think", 1); f.sparkle = t < PFFT || inW(t, 8.4, 11) ? 1 : 0; if (t < PFFT) armSet(RL, 1, 2.5, -0.2, 0.4); if (inW(t, 8.4, 10.6)) armSet(RL, 1, 2.8, 0.2, 0.3); }
  if (inW(t, PUMP1, 33)) { tg = lookSpk("lili", t, t < POP ? ROCKC() : camPos()); f = XP(RL, f, t < 19 ? "curious" : t < POP ? "nervous" : t < 28 ? "surprise" : t < 31 ? "laugh" : "think", 1); if (inW(t, 19.0, 21.0)) armSet(RL, 1, 1.9, -0.5, 1.4); if (inW(t, 31.6, 32.6)) hold2(RL); }
  if (inW(t, 33, LIFTT)) { tg = lookSpk("lili", t, t > FOAM && t < 46 ? headPos(klik) : t > POURW - 0.6 && t < 66 ? ROCKC() : t > 66 && t < 72 ? headPos(pip) : camPos()); f = XP(RL, f, t < 40 ? "curious" : t < 44.6 ? "surprise" : t < 47.2 ? "laugh" : t < 53.4 ? "disappointed" : t < 56.6 ? "think" : t < 60 ? "excited" : t < 75 ? "joy" : "excited", 1);
    f.sparkle = inW(t, 56.6, 60) ? 1 : 0; if (inW(t, 49.8, 53.4)) sadSlump(RL, 0.7); if (inW(t, 56.6, 59.4)) armSet(RL, 1, 2.6, -0.2, 0.3); if (inW(t, 63.0, 65.0)) armSet(RL, 1, 1.4, -0.7, 1.2); }
  if (inW(t, LIFTT, PICNIC)) { tg = lookRocket("lili", t, t > 111.4 && t < 115 ? camPos() : camPos()); f = XP(RL, f, t < 86 ? "excited" : t < 100 ? "awe" : t < 104 ? "touched" : t < 111.4 ? "joy" : t < 115 ? "touched" : "joy", 1); f.sparkle = inW(t, 82, 86) || inW(t, 100.4, 103.4) ? 1 : 0; if (inW(t, 82.0, 84.4)) reachUp(RL, t, 0.15); if (inW(t, 111.6, 114.4)) { armSet(RL, 1, 1.8, -0.4, 0.3); armSet(RL, -1, 1.8, -0.4, 0.3); } }
  if (t > PICNIC) { const mp = pickUp("lili", t); tg = mp || lookRocket("lili", t, t > 147.6 && t < 151 ? MOONP() : camPos()); f = XP(RL, f, t < 125.8 ? "joy" : t < 133 ? "touched" : t > PLONK2 && t < 143 ? "laugh" : "joy", 1); f.sparkle = inW(t, 130, 133) ? 1 : 0; if (inW(t, 148.0, 150.8)) waveArm(RL, 1, t); }
  finishFace(lili, RL, f, tg, t, 2); RL.secondary(t, liliPose); }
function animKlik(t) { let { tk, tg } = common("klik", klik, RK, TK, klikPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) }; const snack = !tk.mouthOpen && !speaking(t);
  if (snack && (inW(t, 5, 16) || inW(t, 123.4, 133))) { munch(f, t, 0.5); clawUp(1, 0.6, 0.2); }
  if (t < 33) { tg = lookSpk("klik", t, t < 3 ? ROCKC() : t > POP && t < 30 ? headPos(bob) : camPos()); f = XP(RK, f, t < PFFT ? "excited" : t < 6 ? "confused" : t < 14 ? "excited" : t < POP ? "curious" : "laugh", 1); }
  if (inW(t, 33, LIFTT)) { tg = lookSpk("klik", t, inW(t, SIP, FOAM + 0.6) ? ROCKC() : camPos()); f = XP(RK, f, t < 36 ? "excited" : t < SIP ? "proud" : t < POUR ? "joy" : t < FOAM ? "determined" : t < 42.6 ? "surprise" : t < 47 ? "joy" : t < 53 ? "sad" : t < 72 ? "curious" : "excited", 1);
    if (inW(t, 33.0, 35.0)) clawUp(-1, 1, 0.2); if (inW(t, SIP, POUR)) { clawUp(1, 1, 0.1); f.mouthOpen = 0.5; } if (inW(t, POUR, FOAM)) clawUp(1, 0.8, 0.3); if (inW(t, FOAM, 42.6)) { clawUp(1, 1, 0.4 * Math.sin(t * 12)); clawUp(-1, 1, -0.4 * Math.sin(t * 12)); f.open = 0.25; }
    if (inW(t, 44.6, 46.8)) { munch(f, t, 0.8); clawUp(-1, 0.9, 0.3); } if (inW(t, 76.6, 78)) clawUp(1, 1, 0.1); }
  if (inW(t, LIFTT, PICNIC)) { tg = lookRocket("klik", t, camPos()); f = XP(RK, f, t < 90 ? "awe" : t < 93 ? "curious" : t < SPLASH ? "excited" : t < 118 ? "joy" : "excited", 1); if (inW(t, 118.0, 121)) { clawUp(1, 1, 0.4 * Math.sin(t * 10)); clawUp(-1, 1, -0.4 * Math.sin(t * 10)); } }
  if (t > PICNIC) { const mp = pickUp("klik", t); tg = mp || lookRocket("klik", t, t > PLONK2 ? headPos(bob) : camPos()); f = XP(RK, f, t < 125.8 ? "joy" : t < 133 ? "awe" : t < PLONK2 ? "excited" : t < 145 ? "laugh" : "joy", 1); if (inW(t, 142.4, 144.6)) { clawUp(1, 1, 0.4 * Math.sin(t * 10)); clawUp(-1, 1, -0.4 * Math.sin(t * 10)); } }
  finishFace(klik, RK, f, tg, t, 3); RK.secondary(t, klikPose); }
function animPip(t) { let { tk, tg } = common("pip", pip, RP, TP, pipPose, t); let f = { smile: 0.7, happy: 0.2, ...tk, open: blinkAt(t, 4) }; talkArms(RP, "pip", t, 0.6); let bristle = 0;
  if (t < 33) { tg = lookSpk("pip", t, t < 3 || inW(t, 20, POP) ? ROCKC() : camPos()); f = XP(RP, f, t < 3 ? "curious" : t < 20 ? "shy" : t < POP ? "fear" : t < 28 ? "surprise" : "laugh", 1); if (inW(t, 24.4, POP + 0.8)) bristle = 0.6 + 0.3 * seg(t, POP, POP + 0.2); }
  if (inW(t, 33, LIFTT)) { tg = lookSpk("pip", t, t > FOAM && t < 46 ? headPos(klik) : inW(t, PIPF + 1.6, 71.4) ? ROCKC() : camPos()); f = XP(RP, f, t < FOAM ? "curious" : t < 46 ? "surprise" : t < 50 ? "sad" : t < 66 ? "hopeful" : t < 68.4 ? "shy" : t < 71.6 ? "proud" : t < 78 ? "nervous" : "excited", 1); if (inW(t, FOAM, 42)) bristle = 0.4;
    if (inW(t, 66.0, 67.0)) armSet(RP, 1, 1.4, -0.9, 0.6); if (inW(t, 68.6, 71.4)) { armSet(RP, 1, 1.7 + 0.2 * Math.sin(t * 6), -0.9, 0.6); armSet(RP, -1, 1.7 - 0.2 * Math.sin(t * 6), -0.9, 0.6); } }
  if (inW(t, LIFTT, PICNIC)) { tg = lookRocket("pip", t, camPos()); f = XP(RP, f, t < 96 ? "awe" : t < 100 ? "proud" : "joy", 1); f.sparkle = inW(t, 96, 100) ? 1 : 0; if (inW(t, 97.0, 99.4)) reachUp(RP, t, 0.12); }
  if (t > PICNIC) { const mp = pickUp("pip", t); tg = mp || lookRocket("pip", t, camPos()); f = XP(RP, f, t < 125.8 ? "joy" : t < 133 ? "awe" : t > PLONK2 && t < 143 ? "laugh" : "joy", 1); f.sparkle = inW(t, 126, 130) ? 1 : 0; if (inW(t, 126.0, 128.4)) armSet(RP, 1, 2.6, -0.1, 0.4); if (inW(t, 148.6, 151)) waveArm(RP, 1, t, 0.8); }
  finishFace(pip, RP, f, tg, t, 4); RP.curl(0, bristle); RP.secondary(t, pipPose); }
function animNana(t) { let { tk, tg } = common("nana", nana, RN, TN, nanaPose, t); let f = { smile: 0.9, happy: 0.3, ...tk, open: blinkAt(t, 5) }; talkArms(RN, "nana", t);
  if (t < 33) { tg = lookSpk("nana", t, t < 3 || inW(t, 21, POP) ? ROCKC() : camPos()); f = XP(RN, f, t < 3 ? "curious" : t < 14.4 ? "sad" : t < 21 ? "joy" : t < POP ? "nervous" : t < 29 ? "surprise" : "laugh", 1); if (inW(t, POP, POP + 1.6)) { armSet(RN, 1, 1.6, -0.6, 1.6); armSet(RN, -1, 1.6, -0.6, 1.6); } }
  if (inW(t, 33, LIFTT)) { tg = lookSpk("nana", t, t > FOAM && t < 46 ? headPos(klik) : camPos()); f = XP(RN, f, t < 36.4 ? "curious" : t < FOAM ? "nervous" : t < 46 ? "laugh" : t < 53.4 ? "sad" : t < 57 ? "touched" : t < 75 ? "joy" : "excited", 1); if (inW(t, 53.4, 56.0)) armSet(RN, 1, 1.6, -0.4, 0.6); if (inW(t, 75.0, 76.4)) armSet(RN, 1, 2.6, 0.1, 0.4); }
  if (inW(t, LIFTT, PICNIC)) { tg = lookRocket("nana", t, camPos()); f = XP(RN, f, t < 93 ? "awe" : t < SPLASH ? "joy" : t < 121 ? "touched" : "joy", 1); if (inW(t, 121.6, 123.4)) armSet(RN, 1, 2.2, -0.3, 0.4); }
  if (t > PICNIC) { const mp = pickUp("nana", t); tg = mp || lookRocket("nana", t, camPos()); f = XP(RN, f, t < 125.8 ? "joy" : t < 133 ? "awe" : t > PLONK2 && t < 143 ? "laugh" : t > 145 ? "touched" : "joy", 1); if (inW(t, 145.0, 147.4)) { armSet(RN, 1, 1.5, -0.6, 1.6); armSet(RN, -1, 1.5, -0.6, 1.6); } }
  (RN.P.ears || []).forEach((e) => { const sp = TN.spd(t); const bounce = jumpK("nana", t) >= 0 ? 0.3 * Math.sin(jumpK("nana", t) * PI * 2) : 0; e.rotation.z = -e.userData.s * 0.18 + 0.07 * Math.sin(t * 3 + e.userData.s) + 0.12 * Math.sin(t * 9) * clamp(sp / 1.5); e.rotation.x = -0.15 - 0.12 * clamp(sp / 1.5) + bounce; });
  finishFace(nana, RN, f, tg, t, 5); RN.secondary(t, nanaPose); }
function animBlu(t) { let { tk, tg } = common("blu", blu, RU, TU, bluPose, t); let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 6) };
  if (t < 33) { tg = lookSpk("blu", t, t < 3 ? ROCKC() : t > POP && t < 29.6 ? headPos(bob) : camPos()); f = XP(RU, f, t < 3 ? "excited" : t < POP ? "curious" : t < 30 ? "surprise" : "joy", 1); if (inW(t, 30.0, 32.4)) { clawUpR(RU, 1, 1, 0.4 * Math.sin(t * 10)); } }
  if (inW(t, 33, LIFTT)) { tg = lookSpk("blu", t, inW(t, POURW - 0.6, 65.6) ? ROCKC() : camPos()); f = XP(RU, f, t < FOAM ? "curious" : t < 46 ? "laugh" : t < 53 ? "sad" : t < 60.4 ? "curious" : t < 63 ? "proud" : t < 66 ? "determined" : t < 79.6 ? "joy" : "excited", 1);
    if (inW(t, BLUW - 0.4, 66.0)) { clawUpR(RU, 1, 0.55, 0.2); clawUpR(RU, -1, 0.55, -0.2); } if (inW(t, 79.6, 81.4)) { clawUpR(RU, 1, 1, 0.3); clawUpR(RU, -1, 1, -0.3); } }
  if (inW(t, LIFTT, PICNIC)) { tg = lookRocket("blu", t, t > GRAB && t < ONPAD ? camPos() : camPos()); f = XP(RU, f, t < 104 ? "awe" : t < SPLASH ? "determined" : t < GRAB ? "surprise" : t < 111 ? "proud" : "joy", 1); if (inW(t, GRAB - 0.4, ONPAD)) { clawUpR(RU, 1, t < GRAB + 1.2 ? 1 : 0.55, 0.2); clawUpR(RU, -1, t < GRAB + 1.2 ? 1 : 0.55, -0.2); } }
  if (t > PICNIC) { const mp = pickUp("blu", t); tg = mp || lookRocket("blu", t, t > 152.4 ? STORM.position.clone() : camPos()); f = XP(RU, f, t < 125.8 ? "joy" : t < 133 ? "awe" : t < 135 ? "excited" : t > PLONK2 && t < 143 ? "laugh" : t > 152.4 ? "nervous" : "joy", 1); if (inW(t, 134.6, LIFT2 + 0.4)) { clawUpR(RU, 1, 0.5, 0.2); clawUpR(RU, -1, 0.5, -0.2); } }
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
let confettiAt = []; let confettiCenter = [];
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P_ = poseOf(who)(t0 + d); burst(t0 + d, V(P_.x, P_.y + 0.03, P_.z), "#c8d8a4", 6, 0.6, 0.02, 0.4, 0.3, 2); });
burst(POP, PADTOP.clone().add(V(0, 0.4, 0)), "#ffffff", 16, 1.4, 0.03, 0.6, 0.4, 1);
burst(LIFTT, PADTOP.clone().add(V(0, 0.1, 0)), "#e3d6b4", 14, 1.0, 0.03, 0.6, 0.4, 2);
/* spray program (EP13 upgrade) */
{ const W = "#9ad8ff", FO = "#fff6d0";
  SPR.splash(PFFT, PADTOP.clone().add(V(0, 0.05, 0)), { n: 10, speed: 0.6, up: 0.3, size: [0.03, 0.02], life: 0.6 });
  SPR.splash(POP, PADTOP.clone().add(V(0, 0.35, 0)), { n: 260, speed: 4.2, up: 0.55, spread: 1.0, size: [0.05, 0.035], life: 1.4, color: W });
  SPR.jet({ t0: POP, t1: POP + 0.35, at: () => PADTOP.clone().add(V(0, 0.35, 0)), dir: () => headPos(bob).sub(PADTOP).normalize().add(V(0, 0.4, 0)), speed: 4.5, spread: 0.18, rate: 300, life: 1.0, size: [0.05, 0.03], color: W });
  SPR.jet({ t0: POP + 0.6, t1: 36, at: () => headPos(bob).add(V((Math.sin(T_NOW * 3) * 0.1), 0.12, 0.05)), dir: () => V(0, -1, 0), speed: 0.3, spread: 0.5, rate: 9, life: 0.8, size: [0.035, 0.03], color: W });
  SPR.jet({ t0: FOAM, t1: FOAM + 2.4, at: () => ROCKET.localToWorld(V(0, 0.9, 0)), dir: () => V(Math.sin(T_NOW * 5) * 0.3, 1, Math.cos(T_NOW * 4) * 0.3), speed: 3.2, spread: 0.45, rate: 160, life: 4.0, size: [0.09, 0.12], color: FO, g: 9.8, drag: 0.8, kind: "foam" });
  SPR.jet({ t0: FOAM + 0.3, t1: FOAM + 1.6, at: () => ROCKET.localToWorld(V(0, 0.9, 0)), dir: () => headPos(klik).sub(ROCKET.localToWorld(V(0, 0.9, 0))).normalize().add(V(0, 0.5, 0)), speed: 2.4, spread: 0.25, rate: 120, life: 6.0, size: [0.1, 0.12], color: FO, drag: 1.5, kind: "foam" });
  SPR.jet({ t0: FOAM + 0.8, t1: 47.0, at: () => headPos(klik).add(V(0, -0.12, 0)), dir: () => V(0, 1, 0), speed: 0.25, spread: 1.2, rate: 26, life: 2.2, size: [0.09, 0.08], color: FO, g: 0.3, drag: 2, kind: "foam" });
  SPR.splash(FOAM + 0.2, PADTOP.clone().add(V(0, 0.6, 0)), { n: 140, speed: 1.6, up: 0.4, spread: 1, size: [0.1, 0.13], life: 9, color: FO, kind: "foam", drag: 1.2 });
  SPR.jet({ t0: POURW, t1: POURW + 1.3, at: () => BUCKET.localToWorld(V(0.11, 0.12, 0)), dir: () => V(0, -1, 0), speed: 0.8, spread: 0.08, rate: 160, life: 0.5, size: [0.035, 0.03], color: W });
  SPR.jet({ t0: LIFTT, t1: LIFTT + 1.1, at: () => ROCKET.localToWorld(V(0, -0.03, 0)), dir: () => V(0, -1, 0), speed: 7, spread: 0.16, rate: 420, life: 1.1, size: [0.06, 0.04], color: W });
  SPR.splash(LIFTT + 0.05, PADTOP.clone(), { n: 180, speed: 3.0, up: 0.25, spread: 1, size: [0.05, 0.035], life: 1.0, color: W });
  SPR.jet({ t0: LIFTT + 1.1, t1: LIFTT + 3.0, at: () => ROCKET.localToWorld(V(0, -0.03, 0)), dir: () => V(0, -1, 0), speed: 1.5, spread: 0.3, rate: 50, life: 0.9, size: [0.04, 0.03], color: W });
  SPR.splash(SPLASH, PONDC.clone().setY(pondY), { n: 320, speed: 3.6, up: 0.85, spread: 0.6, size: [0.06, 0.04], life: 1.5, color: W });
  SPR.jet({ t0: GRAB + 0.2, t1: GRAB + 2.4, at: () => ROCKET.localToWorld(V(0, 0.1, 0)), dir: () => V(0, -1, 0), speed: 0.4, spread: 0.6, rate: 30, life: 0.8, size: [0.04, 0.03], color: W });
  SPR.jet({ t0: LIFT2, t1: LIFT2 + 0.6, at: () => ROCKET.localToWorld(V(0, -0.03, 0)), dir: () => ROCKET.localToWorld(V(0, -1, 0)).sub(ROCKET.position).normalize(), speed: 5, spread: 0.18, rate: 300, life: 0.9, size: [0.05, 0.035], color: W });
  SPR.splash(PLONK2, headPos(bob).add(V(0, 0.35, 0)), { n: 60, speed: 2.2, up: 0.6, size: [0.045, 0.03], life: 0.9, color: W }); }

/* ---------- camera ---------- */
const C = (pos, look, fov = 34) => ({ pos, look, fov });
const pose3 = (c, dy = 0.55) => c.position.clone().add(V(0, dy, 0));
const mid = (...cs) => cs.reduce((a, c) => a.add(c.position), V()).multiplyScalar(1 / cs.length);
function trackBehind(target, dir, back, up, side, lookUp = 0.5, fov = 36) { const s = V(-dir.z, 0, dir.x); return C(target.clone().addScaledVector(dir, -back).addScaledVector(s, side).add(V(0, up, 0)), target.clone().add(V(0, lookUp, 0)), fov); }
const CW = (p, l, fov) => C(p, l, fov);
const MVw = (A, B, LA, LB, fov, e) => (u, t, d) => { const k = (CINE.ease[e || "io"])(Math.min(1, u / d)); return C(lerpV(typeof A === "function" ? A() : A, typeof B === "function" ? B() : B, k), lerpV(typeof LA === "function" ? LA() : LA, typeof LB === "function" ? LB() : LB, k), fov); };
const atC = (c, dir, d = 1.5, side = 0, dy = 0.04, fov = 30) => () => { const hp = headPos(c); const D = (typeof dir === "function" ? dir() : dir).clone().setY(0).normalize(); const S = V(-D.z, 0, D.x); const p = hp.clone().addScaledVector(D, d).addScaledVector(S, side); p.y += dy; return CW(p, hp, fov); };
const TOA = (c) => () => AUD.clone().sub(c.position);                   // close-up from the audience side
const L3 = (x, y, h) => Lp(x, y, h);
const WIDE = (fov = 46) => () => CW(L3(0, 5.2, 1.0), L3(0, 0.6, 0.75), fov);
const UPSHOT = (h0, h1, fov = 50) => (u, t) => { const r = ROCKET.position.clone(); return CW(L3(0.6, 4.2, 0.35), r.clone().add(V(0, 0.2, 0)), fov); };
const SHOTS = [
  [0, () => CW(L3(0.2, 2.6, 0.7), L3(-0.2, 0.2, 0.55), 40)],
  [1.5, atC(lili, TOA(lili), 1.5, 0.0, 0.05, 32)],
  [LOGO0, () => CW(L3(0, 6.5, 1.6), L3(0, 0, 1.8), 50)],
  [LOGO0 + 3.0, atC(bob, TOA(bob), 1.5, 0.1, 0.05, 30)],
  [8.2, atC(lili, TOA(lili), 1.4, -0.15, 0.05, 30)],
  [11.4, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [14.2, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 32)],
  [16.2, atC(bob, TOA(bob), 1.5, -0.2, 0.05, 32)],
  [18.8, () => CW(L3(-0.6, 2.4, 0.6), L3(0.4, 0.2, 0.5), 40)],
  [20.6, () => CW(L3(0.0, 1.3, 0.4), PADTOP.clone().add(V(0, 0.35, 0)), 36)],
  [22.4, atC(bob, TOA(bob), 1.4, 0.1, 0.05, 30)],
  [24.4, atC(pip, TOA(pip), 1.3, 0.1, 0.05, 30)],
  [25.6, () => CW(L3(-0.3, 2.6, 0.7), L3(0.4, 0.2, 0.5), 40)],
  [27.4, atC(bob, TOA(bob), 1.4, 0.1, 0.06, 30)],
  [29.8, atC(blu, TOA(blu), 1.4, 0.15, 0.02, 32)],
  [32.8, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [35.0, () => CW(L3(-1.4, 2.2, 0.6), L3(-0.4, 0.2, 0.45), 40)],
  [36.2, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 32)],
  [37.8, atC(klik, TOA(klik), 1.3, -0.15, 0.1, 30)],
  [39.6, () => CW(L3(-0.4, 2.3, 0.9), L3(-0.25, 0.2, 0.7), 44)],
  [42.2, atC(lili, TOA(lili), 1.4, 0.15, 0.05, 30)],
  [44.6, atC(klik, TOA(klik), 1.2, 0.1, 0.1, 30)],
  [47.2, atC(pip, TOA(pip), 1.3, 0.15, 0.05, 30)],
  [49.8, atC(lili, TOA(lili), 1.3, 0.1, 0.05, 28)],
  [53.2, atC(nana, TOA(nana), 1.5, -0.15, 0.05, 32)],
  [56.4, atC(lili, TOA(lili), 1.4, -0.1, 0.05, 30)],
  [60.2, atC(blu, TOA(blu), 1.4, 0.15, 0.02, 32)],
  [62.0, () => CW(L3(0.8, 2.0, 0.9), L3(0.2, -0.1, 0.6), 40)],
  [65.8, atC(pip, TOA(pip), 1.3, 0.1, 0.05, 30)],
  [68.2, () => CW(L3(-0.9, 1.6, 0.7), L3(-0.25, 0.15, 0.6), 38)],
  [71.8, atC(bob, TOA(bob), 1.5, -0.1, 0.05, 30)],
  [74.8, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 32)],
  [76.4, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [77.8, atC(pip, TOA(pip), 1.3, 0.1, 0.05, 30)],
  [79.4, () => CW(L3(0.4, 3.6, 0.3), L3(0, 0, 1.4), 50)],
  [81.0, (u, t) => CW(L3(0.4, 3.6, 0.3), ROCKET.position.clone(), 50)],
  [81.8, atC(lili, TOA(lili), 1.4, 0.15, 0.0, 32)],
  [84.2, (u, t) => CW(ROCKET.position.clone().add(V(0, -1.8, 0)).addScaledVector(FW13, 2.4).addScaledVector(RT13, 1.0), ROCKET.position.clone(), 46)],
  [86.2, atC(bob, TOA(bob), 1.5, 0.1, 0.0, 32)],
  [88.6, () => CW(L3(0, 6.5, 0.9), L3(0, 0, 2.2), 54)],
  [89.8, atC(klik, TOA(klik), 1.3, 0.1, 0.06, 30)],
  [92.8, atC(nana, TOA(nana), 1.5, -0.1, 0.02, 32)],
  [94.6, (u, t) => CW(ROCKET.position.clone().add(V(0, -2.0, 0)).addScaledVector(FW13, 2.4), ROCKET.position.clone(), 48)],
  [96.8, atC(pip, TOA(pip), 1.3, 0.1, 0.0, 30)],
  [99.6, (u, t) => CW(ROCKET.position.clone().add(V(0, -0.3, 0)).addScaledVector(FW13, 2.0).addScaledVector(RT13, 0.4), ROCKET.position.clone().add(V(0, 0.2, 0)), 42)],
  [103.8, atC(blu, TOA(blu), 1.4, 0.15, 0.02, 32)],
  [105.2, () => CW(L3(4.7, 0.5, 1.0), PONDC.clone().add(V(0, 0.3, 0)), 44)],
  [107.4, () => { const hp = headPos(blu); return CW(L3(1.6, 0.6, 0.6).add(V(0, 0, 0)), hp.add(V(0, 0.1, 0)), 36); }],
  [110.0, () => CW(L3(0.0, 4.8, 1.0), L3(0, 0.5, 0.6), 46)],
  [111.4, atC(lili, TOA(lili), 1.4, 0.15, 0.05, 30)],
  [114.8, atC(bob, TOA(bob), 1.5, -0.1, 0.05, 30)],
  [117.8, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [121.4, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 32)],
  [123.6, () => CW(L3(0, 4.6, 0.8), L3(0, 1.6, 0.55), 44)],
  [125.8, atC(pip, TOA(pip), 1.3, 0.12, 0.05, 30)],
  [128.0, () => CW(L3(0.2, 4.8, 0.6), L3(0, 0, 2.0), 54)],
  [129.8, atC(lili, TOA(lili), 1.4, 0.15, 0.05, 30)],
  [133.2, atC(blu, TOA(blu), 1.4, -0.20, 0.02, 32)],
  [134.8, (u, t) => CW(L3(1.2, 4.8, 0.6), ROCKET.position.clone().lerp(L3(0, 1.0, 1.0), 0.5), 50)],
  [138.4, () => CW(L3(0.5, 3.4, 0.9), headPos(bob).add(V(0, 0.2, 0)), 34)],
  [142.2, atC(klik, TOA(klik), 1.3, 0.1, 0.1, 30)],
  [144.8, atC(nana, TOA(nana), 1.5, -0.1, 0.05, 32)],
  [147.8, () => CW(L3(0.6, 4.0, 0.3), L3(0.2, 1.4, 1.2), 50)],
  [152.4, atC(blu, TOA(blu), 1.4, 0.35, 0.02, 30)],
  [STORMT, () => CW(L3(-0.5, 3.0, 1.6), V(LP.x - 46, LP.y + 7, LP.z + 10), 46)],
  [ENDC, (u) => CW(L3(0, 5.0, 0.4 + u * 0.03), L3(0, 0.8, 2.4), 52)],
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
  pop(PFFT, "pfft...", ROCKC().add(V(0, 0.3, 0)), "#c8d8ff", 0.08, 70);
  pop(POP, "POP!", ROCKC().add(V(0, 0.5, 0)), "#7ad0ff", -0.1, 110);
  pop(PLONKS[0] + 0.3, "PLONK!", headPos(bob).add(V(0, 0.35, 0)), "#ffd23a", 0.08, 80);
  pop(FOAM, "FIZZ!", ROCKC().add(V(0, 0.6, 0)), "#fff07a", 0.1, 100);
  pop(LIFTT, "WHOOSH!", ROCKC().add(V(0, 0.2, 0)), "#9ad0ff", -0.08, 110);
  pop(SPLASH, "SPLASH!", PONDC.clone().add(V(0, 0.6, 0)), "#7ad0ff", 0.08, 100);
  pop(PLONK2, "PLONK!", headPos(bob).add(V(0, 0.6, 0)), "#ffd23a", -0.08, 90);
  if (t > STORMT + 0.4 && t < STORMT + 1.2) { g.save(); g.globalAlpha = 0.35 * Math.max(0, Math.sin(seg(t, STORMT + 0.4, STORMT + 0.75) * PI)) + 0.25 * Math.max(0, Math.sin(seg(t, STORMT + 0.9, STORMT + 1.1) * PI)); g.fillStyle = "#e8f0ff"; g.fillRect(0, 0, W, H); g.restore(); }
  if (t > LOGO0 && t < LOGO0 + 3.0) { g.save(); g.globalAlpha = seg(t, LOGO0 + 1.0, LOGO0 + 1.3) * (1 - seg(t, LOGO0 + 2.5, LOGO0 + 2.9)); text(g, "Episode 13:  Lili's Moon Rocket", W / 2, H * 0.68, 60 * s, "#ffd890", { sc: back(seg(t, LOGO0 + 1.0, LOGO0 + 1.3)) }); g.restore(); }
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "Next time: The Big Storm!", W / 2, H * 0.64, 70 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "Together we fly higher!", W / 2, H * 0.75, 48 * s, "#ffd890"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp13.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

let T_NOW = 0;
const CAMO = params.get("cam") ? params.get("cam").split(",").map(Number) : null;
const shotX = (t) => CAMO ? { pos: V(CAMO[0], CAMO[1], CAMO[2]), look: V(CAMO[3], CAMO[4], CAMO[5]), fov: CAMO[6] || 50 } : shot(t);
function renderAt(t) { T_NOW = t;
  const sh = shotX(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  setProps(t); animBob(t); animLili(t); animKlik(t); animPip(t); animNana(t); animBlu(t); setProps(t); WV.update(t); setParticles(t);
  WV.clouds.forEach((c, i) => { c.position.x = c.userData.x0 + Math.sin(t * 0.02 + i) * 6 + t * 0.08; });
  const s2 = shotX(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); LOOKC = s2.look.clone();
  NK.update(t, { dusk: 0, night: 1 }, camera, sh.look); NK.setWindows(1); FF.update(t, 0, groundH); FF2.update(t, 0, groundH); WD.update(t, windK(t), camera); TUFT8.visible = true;
  FW.update(t, camera, H); SPR.update(t, camera, H);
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
