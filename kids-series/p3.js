/* HAPPYHOP FRIENDS — Episode 3 "The Little Workshop" (landscape 1920x1080, 30 fps, ~3 min)
   Lili's gadgets keep breaking out in the wind, so the friends build her a workshop on the meadow by the new bridge: Klik tosses the
   foundation stones, Bob and Lili lay the floor, the walls go up (one falls right around Bob: through the window!), Klik cuts a crab-shaped
   door, Bob and Klik paint it half yellow, half red. Lili moves in... and her first invention fills it with bubbles. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeLili, makeKlik, makeBob, blinkAt } from "./chars.js";
import { makeValley, makeProps, groundH, groundRaw, WATER_Y } from "./valley.js";
import { makeHouseKit, cottage } from "./house.js";
import { VO } from "./p3_vo.mjs";
import { makeLogo3D } from "./logo3d.js";
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = (k) => k * k * (3 - 2 * k), eio = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const back = (k) => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerpV = (a, b, k) => a.clone().lerp(b, k), bell = (t, a, b) => Math.sin(seg(t, a, b) * PI), inW = (t, a, b) => t >= a && t < b;
const params = new URLSearchParams(location.search), SCALE = parseFloat(params.get("scale") || "1");
const W = Math.round(1920 * SCALE), H = Math.round(1080 * SCALE), DUR = 192;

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
/* ---------- EP3: the friends build Lili's workshop on the meadow west of the new bridge ---------- */
WV.bridge.visible = false;   // EP2's new bridge stands here instead (rebuilt below)
const X0 = V(-13, 0, -5), AC = V(-0.938, 0, 0.347).normalize(), TG = V(0.347, 0, 0.938).normalize();
const Lc = (a, s) => X0.clone().addScaledVector(AC, a).addScaledVector(TG, s);
const aOf = (p) => (p.x - X0.x) * AC.x + (p.z - X0.z) * AC.z, sOf = (p) => (p.x - X0.x) * TG.x + (p.z - X0.z) * TG.z;
const _rc = new THREE.Raycaster(), _wc = new Map();
const wY = (x, z) => { const k = Math.round(x * 20) + "," + Math.round(z * 20); let v = _wc.get(k); if (v === undefined) { WV.stream.updateMatrixWorld(true); _rc.set(V(x, 20, z), V(0, -1, 0)); const h = _rc.intersectObject(WV.stream, false); v = h.length ? h[0].point.y : groundRaw(x, z) - 0.36; _wc.set(k, v); } return v; };
const gH = (a, s) => { const p = Lc(a, s); return Math.max(groundH(p.x, p.z), wY(p.x, p.z) - 0.25); };
const ROTA = Math.atan2(-AC.z, AC.x);
/* house frame: x = across the front (local -TG), z = out of the front door (towards the creek, -AC) */
const HC = Lc(9.0, 1.2), HXv = TG.clone().negate(), HZv = AC.clone().negate(), HROT = Math.atan2(HZv.x, HZv.z);
const Hp = (x, z) => HC.clone().addScaledVector(HXv, x).addScaledVector(HZv, z);
const hg = (x, z) => { const p = Hp(x, z); return groundH(p.x, p.z); };
const Hy = (x, z, dy = 0) => Hp(x, z).setY(hg(x, z) + dy);
const toH = (p) => { const d = p.clone().sub(HC); return { x: d.x * HXv.x + d.z * HXv.z, z: d.x * HZv.x + d.z * HZv.z }; };
/* timeline anchors */
const BOING = 2.55, LOGO0 = 5.0, IDEA = 24.8, UNROLL = 25.4, PLAN1 = 36.2, ST = (i) => 38.8 + 0.8 * i, PLINTH_T = ST(5) + 0.6, PT = (i) => 47.2 + 1.1 * i, FLOOR_DONE = PT(8) + 0.2,
  WALLS = 58.9, RB0 = 61.6, RB1 = 63.0, RL0 = 65.8, RL1 = 67.2, RR0 = 69.0, RR1 = 70.4, WOB0 = 74.6, FALL0 = 75.9, FALL1 = 76.45, OUT = 84.2, RR2a = 85.2, RR2b = 86.6, RF0 = 88.8, RF1 = 90.2,
  ROOF_R0 = 94.0, ROOF_R1 = 95.8, ROOF_L0 = 98.6, ROOF_L1 = 100.4, RIDGE = 100.6, CHIM0 = 102.0, CHIM1 = 102.75, CUT0 = 124.6, CUT1 = 129.0, PFALL0 = 129.7, PFALL1 = 130.15,
  PAINT_B0 = 138.4, PAINT_B1 = 141.4, PAINT_K0 = 140.8, PAINT_K1 = 143.6, FLICK_B = 143.0, FLICK_K = 145.6, HANG0 = 147.0, HANG1 = 149.0, SWING = 149.3,
  SIGN_T = 154.0, BUB0 = 173.2, BIG0 = 176.6, BIG1 = 177.4, FLOAT1 = 180.35, POPT = 180.4, LAND = 180.85, ENDC = 186.0;
/* places (house frame) */
const WB = Hp(2.45, 2.25), STONES = Hp(-3.0, 1.6), PSTACK = Hp(-2.55, 2.45);
const PX = (i) => -1.45 + (2.9 / 9) * (i + 0.5);

/* ---------- set: EP2's bridge (static), clear the site, the house kit ---------- */
{ const woodD = mat("#a87a42", 0.8), ropeM = mat("#d8b878", 0.85); const plT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d"); g.fillStyle = "#d4a464"; g.fillRect(0, 0, 256, 64); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(120,70,30,${0.15 + 0.2 * hash(i)})`; g.lineWidth = 1 + 2 * hash(i * 3); g.beginPath(); const y = hash(i * 7) * 64; g.moveTo(0, y); g.bezierCurveTo(80, y + 6 * Math.sin(i), 170, y - 6, 256, y + 3); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const DECK = (a) => 0.80 + 0.078 * a; const BR = new THREE.Group(); const set = (o, a, s, y, extra) => { const p = Lc(a, s); o.position.set(p.x, y, p.z); o.rotation.set(0, ROTA, 0); if (extra) extra(o); BR.add(o); };
  for (const s of [-0.5, 0.5]) set(mesh(new THREE.BoxGeometry(4.8, 0.12, 0.13), woodD), 0, -s, DECK(0) - 0.09, (o) => o.rotateZ(Math.atan(0.078)));
  for (let i = 0; i < 9; i++) { const a = -1.8 + i * 0.45; set(mesh(new RoundedBoxGeometry(0.4, 0.06, 1.3, 2, 0.015), mat("#ffffff", 0.7, 0, { map: plT })), a, 0, DECK(a) - 0.03, (o) => o.rotateZ(Math.atan(0.078))); }
  const posts = []; for (const a of [-2.15, 2.15]) for (const s of [-0.62, 0.62]) { set(mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.78, 10), woodD), a, -s, DECK(a) + 0.3); const p = Lc(a, -s); posts.push(V(p.x, DECK(a) + 0.67, p.z)); }
  for (const [i, j] of [[0, 2], [1, 3]]) { const pts = []; for (let k = 0; k <= 14; k++) { const u = k / 14; const q = posts[i].clone().lerp(posts[j], u); q.y -= Math.sin(u * PI) * 0.028; pts.push(q); } BR.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.018, 6, false), ropeM)); }
  scene.add(BR); }
const K = makeHouseKit(THREE, RoundedBoxGeometry);
K.clearArea(scene, Hp(0, 0.3), 3.3, [bob, lili, klik, flyHat]); K.clearArea(scene, Hp(0, 3.0), 2.2, [bob, lili, klik, flyHat]); K.clearArea(scene, WB, 1.0, [bob, lili, klik, flyHat]);
const HY = Math.max(...[[-1.5, -1.3], [1.5, -1.3], [-1.5, 1.3], [1.5, 1.3], [0, 0]].map(([x, z]) => hg(x, z))) + 0.08, HMIN = Math.min(...[[-1.5, -1.3], [1.5, -1.3], [-1.5, 1.3], [1.5, 1.3]].map(([x, z]) => hg(x, z)));
const HOUSE = cottage(THREE, K, { crab: true, doorColor: "#ffffff" }); const HG = HOUSE.group, HPt = HOUSE.parts, HF = HOUSE.final, DIM = HOUSE.dims; HG.position.set(HC.x, HY, HC.z); HG.rotation.y = HROT; scene.add(HG);
const PLI = K.plinth(3.0, 2.6, HY - HMIN + 0.4); PLI.position.y = -0.06; HG.add(PLI);
const RISE = (HY - hg(0, 1.6)) / 3, RUN = 0.3; const STEPS = K.steps(1.1, 2, RISE, RUN); STEPS.position.set(0, -0.06 - RISE, 1.3); HG.add(STEPS);
const frontSolid = K.gable(DIM.w, DIM.h, DIM.pk, [], { m: HPt.front.userData.body.material, trimM: HPt.front.children[0].material }); HG.add(frontSolid); frontSolid.position.copy(HF.front.p);
/* the crab-shaped piece Klik cuts out (it becomes the door) */
const crabShape = (() => { const s = new THREE.Shape(); const w = 0.76, h = 1.1, r = w / 2, x = 0, y = 0; s.moveTo(x - r, y); s.lineTo(x - r, y + h * 0.55); s.absarc(x - r * 0.62, y + h * 0.78, r * 0.42, PI * 1.05, PI * 0.05, true); s.absarc(x, y + h * 0.62, r * 0.38, PI, 0, true); s.absarc(x + r * 0.62, y + h * 0.78, r * 0.42, PI * 0.95, -PI * 0.05, true); s.lineTo(x + r, y + h * 0.55); s.lineTo(x + r, y); s.lineTo(x - r, y); return s; })();
const PIECE = new THREE.Group(); { const g = new THREE.ExtrudeGeometry(crabShape, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 24 }); g.translate(0, 0, -0.035); const m = new THREE.Mesh(g, HPt.front.userData.body.material); m.castShadow = m.receiveShadow = true; PIECE.add(m); PIECE.userData.m = m; } HG.add(PIECE);
/* the cut line Klik snips along (grows during the cut) */
const CUTL = (() => { const pts = crabShape.getSpacedPoints(90).map((q) => V(q.x * 0.78 / 0.76, q.y * 1.12 / 1.1 + 0.02, DIM.d / 2 + 0.045)); const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 180, 0.012, 5, true); const m = new THREE.Mesh(g, mat("#5a3214", 0.9)); HG.add(m); m.userData.n = g.index.count; return m; })();
/* paint: one canvas, left half yellow (Bob), right half red (Klik); used by the cut piece and by the door */
const paintC = document.createElement("canvas"); paintC.width = 128; paintC.height = 192; const paintG = paintC.getContext("2d"); let paintKey = "";
const paintTex = (sx, ox) => { const t = new THREE.CanvasTexture(paintC); t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / sx, 1 / 1.1); t.offset.set(ox, 0); return t; };
const paintM1 = mat("#ffffff", 0.55, 0, { map: paintTex(0.76, 0.5), clearcoat: 0.5 }), paintM2 = mat("#ffffff", 0.55, 0, { map: paintTex(0.72, 0.5), clearcoat: 0.5 });
function drawPaint(kb, kk) { const key = kb.toFixed(2) + kk.toFixed(2); if (key === paintKey) return; paintKey = key; const g = paintG; g.fillStyle = "#e8c48a"; g.fillRect(0, 0, 128, 192);
  for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(120,70,30,${0.12 + 0.1 * hash(i)})`; g.fillRect(i * 14 + 4, 0, 2, 192); }
  const stroke = (x0, x1, k, col) => { const rows = 12; for (let r = 0; r < rows; r++) { const kr = clamp(k * rows - r); if (kr <= 0) continue; g.fillStyle = col; const y = 192 - (r + 1) * 16; g.beginPath(); g.roundRect(x0, y - 2, (x1 - x0) * kr, 20, 8); g.fill(); } };
  stroke(0, 64, kb, "#ffcf2a"); stroke(64, 128, kk, "#ee3b2c"); [paintM1, paintM2].forEach((m) => (m.map.needsUpdate = true)); }
drawPaint(0, 0);
HPt.door.userData.mesh.material = paintM2; HPt.door.traverse((o) => { if (o.isMesh && o !== HPt.door.userData.mesh && o.material !== undefined && o.geometry.type === "RoundedBoxGeometry") o.material = K.M.trim(); });
/* sign over the door: a light bulb (no words) */
const SIGN = K.sign((g, w, h) => { g.fillStyle = "#3a6ad0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#ffe86a"; g.beginPath(); g.arc(w / 2, h * 0.42, h * 0.24, 0, 7); g.fill(); g.fillStyle = "#c8ccd8"; g.fillRect(w / 2 - h * 0.12, h * 0.62, h * 0.24, h * 0.16);
  g.strokeStyle = "#ffe86a"; g.lineWidth = 7; for (let i = 0; i < 7; i++) { const a = -PI + (i / 6) * PI; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * h * 0.32, h * 0.42 + Math.sin(a) * h * 0.32); g.lineTo(w / 2 + Math.cos(a) * h * 0.42, h * 0.42 + Math.sin(a) * h * 0.42); g.stroke(); } }, 0.56, 0.3);
SIGN.position.set(0, 1.3, DIM.d / 2 + 0.05); HG.add(SIGN);
/* stump workbench + Lili's gadget + papers */
const STUMP = new THREE.Group(); { const bark = mat("#7a5232", 0.9), top = mat("#e0b880", 0.8); STUMP.add(mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.45, 18), bark, 0, 0.225, 0)); STUMP.add(mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.02, 24), top, 0, 0.455, 0)); for (let k = 0; k < 4; k++) { const r = mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.3, 8), bark); r.position.set(Math.cos(k * 1.6) * 0.33, 0.06, Math.sin(k * 1.6) * 0.33); r.rotation.set(Math.sin(k * 1.6) * 1.1, 0, -Math.cos(k * 1.6) * 1.1); STUMP.add(r); } }
STUMP.position.copy(WB).setY(groundH(WB.x, WB.z) - 0.02); scene.add(STUMP);
const GADGET = new THREE.Group(); const GLID = new THREE.Group(), SPRING = new THREE.Group(), PROP = new THREE.Group(); { const box = mat("#4aa0e0", 0.4, 0, { clearcoat: 0.6 }), metal = mat("#b8c0c8", 0.25, 0.85), red = mat("#ee3b2c", 0.4, 0, { clearcoat: 0.6 });
  GADGET.add(mesh(new RoundedBoxGeometry(0.24, 0.17, 0.2, 3, 0.03), box, 0, 0.085, 0)); for (const x of [-0.06, 0.06]) GADGET.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 14), red, x, 0.1, 0.105).rotateX(PI / 2)); GADGET.add(mesh(new THREE.TorusGeometry(0.04, 0.008, 8, 20), metal, 0.13, 0.09, 0).rotateY(PI / 2));
  GLID.add(mesh(new RoundedBoxGeometry(0.25, 0.03, 0.21, 2, 0.01), red)); GLID.position.y = 0.185; GADGET.add(GLID);
  const pts = []; for (let i = 0; i <= 80; i++) { const a = i * 0.5; pts.push(V(Math.cos(a) * 0.035, i * 0.0028, Math.sin(a) * 0.035)); } SPRING.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.006, 6, false), metal)); SPRING.add(mesh(new THREE.SphereGeometry(0.03, 12, 10), red, 0, 0.235, 0)); scene.add(SPRING);
  for (let k = 0; k < 3; k++) { const b = mesh(new RoundedBoxGeometry(0.16, 0.01, 0.04, 1, 0.005), mat("#ffc83a", 0.4)); b.position.x = 0.08; const g = new THREE.Group(); g.rotation.y = k * 2.1; g.add(b); PROP.add(g); } PROP.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8), metal, 0, -0.04, 0)); scene.add(PROP); }
scene.add(GADGET);
const PAPERS = []; { const pT = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 160; const g = c.getContext("2d"); g.fillStyle = "#f4f0e4"; g.fillRect(0, 0, 128, 160); g.strokeStyle = "#3a6ad0"; g.lineWidth = 3; g.beginPath(); g.arc(50, 60, 22, 0, 7); g.moveTo(80, 40); g.lineTo(110, 70); g.lineTo(80, 100); g.stroke(); g.strokeRect(20, 110, 80, 30); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.25), mat("#ffffff", 0.8, 0, { map: pT, side: THREE.DoubleSide })); p.castShadow = true; scene.add(p); PAPERS.push(p); } }
/* the blueprint (rolled up in Lili's backpack, unrolled for the plan) */
const PLAN = new THREE.Group(); { const t = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 360; const g = c.getContext("2d"); g.fillStyle = "#2f6fc8"; g.fillRect(0, 0, 512, 360); g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 1; for (let x = 0; x < 512; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 360); g.stroke(); } for (let y = 0; y < 360; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    g.strokeStyle = "#ffffff"; g.lineWidth = 7; g.lineJoin = "round"; g.beginPath(); g.moveTo(140, 300); g.lineTo(140, 170); g.lineTo(256, 70); g.lineTo(372, 170); g.lineTo(372, 300); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(120, 188); g.lineTo(256, 70); g.lineTo(392, 188); g.stroke();
    g.beginPath(); g.moveTo(226, 300); g.lineTo(226, 236); g.arc(256, 236, 30, PI, 0); g.lineTo(286, 300); g.stroke(); g.beginPath(); g.arc(256, 150, 20, 0, 7); g.stroke(); g.strokeRect(160, 205, 44, 40); g.strokeRect(308, 205, 44, 40); g.beginPath(); g.moveTo(320, 100); g.lineTo(320, 60); g.lineTo(350, 60); g.lineTo(350, 125); g.stroke();
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.44), mat("#ffffff", 0.7, 0, { map: t, side: THREE.DoubleSide })); PLAN.add(sheet); PLAN.userData.sheet = sheet; for (const s of [-1, 1]) { const r = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.46, 10), mat("#e8e0cc", 0.7)); r.position.x = s * 0.31; PLAN.add(r); PLAN.userData["roll" + s] = r; } } scene.add(PLAN);
/* materials piles: stones, plank stack */
const STONE_B = []; for (let i = 0; i < 6; i++) { const s = mesh(new RoundedBoxGeometry(0.9, 0.36, 1.2, 3, 0.08), K.stoneM); scene.add(s); STONE_B.push(s); }
/* paint buckets + brushes */
const bucket = (c) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.2, 18, 1, true), mat("#c8ccd2", 0.3, 0.8, { side: THREE.DoubleSide }), 0, 0.1, 0)); g.add(mesh(new THREE.CircleGeometry(0.1, 18), mat(c, 0.3, 0, { clearcoat: 1 }), 0, 0.17, 0).rotateX(-PI / 2)); g.add(mesh(new THREE.TorusGeometry(0.11, 0.006, 6, 20, PI), mat("#888888", 0.4, 0.8), 0, 0.2, 0)); scene.add(g); return g; };
const BKT_Y = bucket("#ffcf2a"), BKT_R = bucket("#ee3b2c");
const brush = (c) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.2, 8), mat("#c07a3a", 0.5), 0, 0.1, 0)); g.add(mesh(new RoundedBoxGeometry(0.06, 0.06, 0.02, 2, 0.008), mat(c, 0.4, 0, { clearcoat: 0.8 }), 0, -0.02, 0)); scene.add(g); return g; };
const BR_Y = brush("#ffcf2a"), BR_R = brush("#ee3b2c");
const HAMMER = new THREE.Group(); { HAMMER.scale.setScalar(1.3); HAMMER.add(mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.24, 8), mat("#c07a3a", 0.5), 0, -0.08, 0)); HAMMER.add(mesh(new RoundedBoxGeometry(0.11, 0.045, 0.045, 2, 0.01), mat("#9aa0a6", 0.3, 0.85), 0, 0.04, 0)); } scene.add(HAMMER);
/* paint dots: yellow on Klik's shell, red on Bob's belly */
const dots = (parent, col, n, place) => { const g = new THREE.Group(); const m = mat(col, 0.3, 0, { clearcoat: 1 }); for (let i = 0; i < n; i++) { const d = mesh(new THREE.SphereGeometry(0.022 + 0.012 * hash(i * 3 + n), 10, 8), m); place(d, i); d.scale.y = 0.45; g.add(d); } parent.add(g); return g; };
const kDots = dots(RK.P.body, "#ffcf2a", 7, (d, i) => { const a = -1.2 + i * 0.4, e = 0.5 + 0.3 * hash(i); d.position.set(Math.sin(a) * 0.26 * Math.cos(e), 0.12 + 0.22 * Math.sin(e), Math.cos(a) * 0.26 * Math.cos(e)); d.lookAt(d.position.clone().multiplyScalar(3)); d.rotateX(PI / 2); });
const bDots = dots(RB.P.body, "#ee3b2c", 6, (d, i) => { const a = -0.8 + i * 0.32, y = -0.05 + 0.12 * hash(i * 5); d.position.set(Math.sin(a) * 0.25, y, Math.cos(a) * 0.245); d.lookAt(Math.sin(a) * 2, y, Math.cos(a) * 2); d.rotateX(PI / 2); });
/* bubbles (instanced) + Bob's big bubble + foam on his helmet */
const NBUB = 150; const BUBM = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.02, transparent: true, opacity: 0.42, iridescence: 1, iridescenceIOR: 1.6, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false });
const BUBS = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), BUBM, NBUB); BUBS.frustumCulled = false; scene.add(BUBS);
const BIGB = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 28), BUBM.clone()); BIGB.material.opacity = 0.24; scene.add(BIGB);
const foam = (() => { const g = new THREE.Group(); const fm = mat("#ffffff", 0.2, 0, { transparent: true, opacity: 0.85, clearcoat: 1, iridescence: 0.6 }); for (let k = 0; k < 7; k++) g.add(mesh(new THREE.SphereGeometry(0.035 + 0.02 * hash(k), 12, 10), fm, -0.08 + 0.03 * k, 0.17 + 0.03 * hash(k * 3), 0.03 * Math.sin(k * 2))); return g; })();
RB.P.hatShell.add(foam); const flyFoam = foam.clone(); flyHat.add(flyFoam);

/* ---------- motion: keyed tracks -> pure functions of t (with smoothed heading + walk phase tables) ---------- */
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
function keyTrack(keys) { // keys: [t, V pos, ry|V target|null]
  return (t) => { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1];
    if (!b || t < a[0]) return { p: a[1].clone(), face: a[2] ?? null }; const same = a[1].distanceTo(b[1]) < 1e-4; if (same) return { p: a[1].clone(), face: a[2] ?? null };
    const d = b[0] - a[0], u = (t - a[0]) / d, r = Math.min(0.3, 0.45 / d); let k; if (u < r) k = (u * u) / (2 * r * (1 - r)); else if (u > 1 - r) k = 1 - ((1 - u) * (1 - u)) / (2 * r * (1 - r)); else k = (u - r / 2) / (1 - r);
    return { p: lerpV(a[1], b[1], k), face: null }; }; }
/* ---------- surfaces: ground, steps, floor ---------- */
function surfaceY(p, t) { const g = groundH(p.x, p.z); if (t < PLINTH_T) return g; const q = toH(p); if (Math.abs(q.x) < 1.45 && Math.abs(q.z) < 1.25 && t > FLOOR_DONE) return Math.max(g, HY);
  if (Math.abs(q.x) < 0.55 && q.z >= 1.3 && q.z < 1.3 + 2 * RUN) { const i = Math.floor((q.z - 1.3) / RUN); return Math.max(g, HY - 0.06 - RISE * (i + 1)); } return g; }
/* ---------- character tracks (house frame positions) ---------- */
const H_ = (x, z) => Hp(x, z);
const bobKeys = keyTrack([[0, H_(1.55, 2.95), WB], [9.6, H_(1.55, 2.95), WB], [10.4, H_(1.55, 3.4), H_(2.4, 1.9)], [14.8, H_(1.55, 3.4), H_(2.4, 1.9)], [15.2, H_(1.55, 3.4), H_(2, 8)], [22.6, H_(1.55, 3.4), H_(2, 8)], [24.6, H_(1.5, 3.45), H_(2.6, 3.1)],
  [36.8, H_(1.5, 3.45), H_(2.6, 3.1)], [38.6, H_(-1.0, 3.3), H_(-3, 1.6)], [44.8, H_(-1.0, 3.3), H_(0, 0)], [46.0, H_(-2.0, 2.75), H_(-2.55, 2.45)],
  [FLOOR_DONE, H_(-2.0, 2.75), H_(0, 1.5)], [57.2, H_(-1.6, 2.8), null], [WALLS, H_(2.25, 3.25), H_(0, 0)], [70.6, H_(2.25, 3.25), H_(0, 0)], [71.8, H_(1.62, 0.5), H_(1.3, 0.3)], [74.8, H_(1.62, 0.5), H_(1.3, 0.3)],
  [75.5, H_(2.18, 0.0), null], [OUT, H_(2.18, 0.0), null]]);
const bobKeys2 = keyTrack([[OUT + 0.6, H_(2.6, 1.15), H_(1.3, 0)], [RR2b + 0.2, H_(2.6, 1.15), H_(1.3, 0)], [86.9, H_(1.62, 1.42), H_(1.3, 1.1)], [88.4, H_(1.62, 1.42), H_(1.3, 1.1)], [89.0, H_(2.4, 2.6), H_(0, 1)],
  [92.0, H_(2.4, 2.6), H_(0, 0)], [93.0, H_(1.6, 3.3), H_(3.2, 0)], [101.0, H_(1.6, 3.3), H_(0, 0)], [105.4, H_(-0.75, 2.95), null], [CUT0 - 0.6, H_(-0.75, 2.95), null], [CUT0, H_(-0.9, 2.55), H_(0, 1.2)],
  [137.2, H_(-0.9, 2.55), H_(0, 1.2)], [138.0, H_(-0.78, 1.72), H_(0, 1.72)], [PAINT_B1 + 2.0, H_(-0.78, 1.72), H_(0, 1.72)], [146.6, H_(-0.78, 1.72), H_(0, 1.72)], [147.4, H_(-1.2, 2.7), H_(0, 1.2)],
  [151.0, H_(-1.2, 2.7), H_(0, 1.2)], [152.8, H_(-1.0, 3.0), H_(0.8, 0.2)], [160.4, H_(-1.0, 3.0), H_(0.8, 0.2)], [161.2, H_(-0.85, 2.85), null], [170.0, H_(-0.85, 2.85), null], [172.4, H_(-0.45, 2.35), H_(0, 1.0)]]);
const liliKeys = keyTrack([[0, H_(2.45, 1.7), WB], [8.6, H_(2.45, 1.7), WB], [9.2, H_(3.05, 2.1), null], [10.0, H_(2.65, 3.05), H_(2.6, 8)], [36.8, H_(2.65, 3.05), H_(2.6, 8)], [38.4, H_(0.4, 3.5), H_(-3, 1.6)],
  [44.4, H_(0.4, 3.5), H_(-3, 1.6)], [46.0, H_(-1.45, 2.05), H_(0, 1.2)]]);
const liliBuild = (() => { const K_ = [[PT(0) - 0.6, H_(PX(0), 2.05), H_(PX(0), 0)]]; for (let i = 0; i < 9; i++) { K_.push([PT(i) + 0.75, H_(PX(i), 2.05), H_(PX(i), 0)]); if (i < 8) K_.push([PT(i + 1) - 0.3, H_(PX(i + 1), 2.05), H_(PX(i + 1), 0)]); } return keyTrack(K_); })();
const liliKeys2 = keyTrack([[FLOOR_DONE + 0.4, H_(1.2, 2.05), H_(0, 0)], [WALLS, H_(-2.35, 3.3), H_(0, 0)], [92.6, H_(-2.35, 3.3), H_(0, 0)], [93.6, H_(-0.3, 3.6), H_(0, 0)], [104.6, H_(-0.3, 3.6), H_(0, 0)], [105.6, H_(0.25, 2.75), null],
  [123.0, H_(0.25, 2.75), null], [CUT0, H_(-1.75, 3.05), H_(0, 1.2)], [137.4, H_(-1.75, 3.05), H_(0, 1.2)], [150.0, H_(-1.75, 3.05), H_(0, 1.7)], [150.6, H_(-0.6, 3.55), null],
  [151.4, H_(2.15, 2.35), WB], [151.8, H_(2.15, 2.35), WB], [153.2, H_(0, 2.15), H_(0, 0)], [154.4, H_(0, 1.2), null], [155.2, H_(0, 0.5), null], [156.4, H_(0.85, 0.0), H_(2, 0)], [159.8, H_(0.85, 0.0), H_(2, 0)],
  [160.4, H_(0, 0.5), null], [161.0, H_(0, 1.45), null], [161.6, H_(0.15, 2.35), null], [170.6, H_(0.15, 2.35), null], [171.2, H_(0, 1.5), H_(0, 0)], [172.2, H_(0, 0.4), null], [172.8, H_(0.3, -0.5), null],
  [182.4, H_(0.3, -0.5), null], [183.2, H_(0, 0.9), null], [183.6, H_(0, 1.45), null]]);
const klikKeys = keyTrack([[0, H_(3.3, 2.75), WB], [12.0, H_(3.3, 2.75), WB], [12.6, H_(3.6, 3.4), H_(4, 6)], [13.6, H_(3.1, 4.2), H_(3, 6)], [14.6, H_(3.75, 3.0), H_(3, 8)], [36.6, H_(3.75, 3.0), H_(3, 8)],
  [38.4, H_(-2.25, 2.15), H_(-1, 0)], [PLINTH_T + 0.6, H_(-2.25, 2.15), H_(-1, 0)], [46.4, H_(-2.8, 3.3), H_(0, 1)], [57.4, H_(-2.8, 3.3), H_(0, 1)],
  [WALLS, H_(1.95, -1.95), H_(0, -1.9)], [RB1 + 0.3, H_(1.95, -1.95), H_(0, -1.9)], [RL0 - 0.6, H_(-2.25, 1.55), H_(-2.2, 0)], [RL1 + 0.3, H_(-2.25, 1.55), H_(-2.2, 0)], [RR0 - 0.6, H_(2.3, 1.6), H_(2.2, 0)],
  [RR1 + 0.6, H_(2.3, 1.6), H_(1.3, 0)], [72.4, H_(0.9, 3.4), H_(2.2, 0)], [80.4, H_(0.9, 3.4), H_(2.2, 0)], [84.8, H_(2.35, 1.65), H_(2.2, 0)], [RR2b + 0.3, H_(2.35, 1.65), H_(2.2, 0)],
  [88.4, H_(-1.75, 2.5), H_(0, 2.2)], [RF1 + 0.3, H_(-1.75, 2.5), H_(0, 2.2)], [93.4, H_(2.75, 1.65), H_(3.3, 0)], [ROOF_R1 + 0.2, H_(2.75, 1.65), H_(1.3, 0)], [98.2, H_(-2.75, 1.65), H_(-3.3, 0)], [ROOF_L1 + 0.2, H_(-2.75, 1.65), H_(-1.3, 0)],
  [101.2, H_(-2.25, 1.95), H_(0.5, -0.4)], [104.8, H_(-2.25, 1.95), H_(0, 3)], [106.2, H_(1.25, 2.85), null], [123.2, H_(1.25, 2.85), null], [CUT0 - 0.2, H_(0, 1.5), H_(0, 0)], [CUT1, H_(0, 1.5), H_(0, 0)],
  [CUT1 + 0.6, H_(0.95, 2.45), H_(0, 1.5)], [137.4, H_(0.95, 2.45), H_(0, 1.5)], [138.4, H_(0.78, 1.72), H_(0, 1.72)], [146.4, H_(0.78, 1.72), H_(0, 1.72)], [HANG0, H_(0.45, 1.95), H_(0, 1.1)],
  [150.2, H_(0.45, 1.95), H_(0, 1.1)], [151.0, H_(0.65, 1.62), H_(0, 1.1)], [155.0, H_(0.65, 1.62), H_(0, 1.1)], [156.0, H_(1.1, 2.75), H_(0.8, 0.2)], [160.4, H_(1.1, 2.75), H_(0.8, 0.2)], [161.4, H_(1.0, 2.9), null], [170.4, H_(1.0, 2.9), null], [171.4, H_(1.6, 2.35), H_(0, 2)], [178.0, H_(1.6, 2.35), H_(0, 2)]]);
/* special paths */
const arc = (a, b, k, h) => { const p = lerpV(a, b, k); p.y += Math.sin(k * PI) * h; return p; };
const FALLX = 2.18;   // where Bob stands when the right wall falls (the window lands around him)
function bobPos(t) {
  if (t < OUT) return bobKeys(t);
  if (t < OUT + 0.6) { const a = Hy(FALLX, 0), b = Hy(2.6, 1.15); const p = arc(a, b, seg(t, OUT, OUT + 0.6), 0.45); return { p, face: Hp(2.6, 3), y: p.y }; }
  if (t < BIG1) return bobKeys2(t);
  if (t < POPT) { const k = seg(t, BIG1, FLOAT1); const a = Hy(-0.45, 2.35); const p = a.clone().addScaledVector(HXv, 0.75 * ss(k)).addScaledVector(HZv, 0.25 * ss(k)); p.y += 1.95 * ss(seg(t, BIG1, FLOAT1 - 0.4)) + 0.06 * Math.sin(t * 4); return { p, face: Hp(0.4, 6), y: p.y }; }
  if (t < LAND) { const a = Hy(-0.45, 2.35).addScaledVector(HXv, 0.75).addScaledVector(HZv, 0.25); a.y += 1.95; const b = Hy(0.3, 2.6); const k = seg(t, POPT, LAND); const p = lerpV(a, b, k); p.y = lerp(a.y, b.y, k * k); return { p, face: Hp(0.4, 6), y: p.y }; }
  return { p: Hp(0.3, 2.6), face: Hp(0.4, 6) }; }
function liliPos(t) { if (t < PT(0) - 0.6) return liliKeys(t); if (t < FLOOR_DONE + 0.4) return liliBuild(t); return liliKeys2(t); }
function klikPos(t) { return klikKeys(t); }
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
const JUMPS = { bob: [[22.6, 0.5, 0.2], [167.6, 0.5, 0.2]], lili: [[24.8, 0.5, 0.2], [158.6, 0.45, 0.14]], klik: [[36.0, 0.4, 0.18], [36.5, 0.4, 0.18], [103.8, 0.45, 0.2], [CUT1 + 0.05, 0.5, 0.2], [182.0, 0.4, 0.2], [182.5, 0.4, 0.2], [183.0, 0.4, 0.2]] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const poseOf = (who) => (t) => { const fn = who === "bob" ? bobPos : who === "lili" ? liliPos : klikPos, T = who === "bob" ? TB : who === "lili" ? TL : TK; const r = fn(t); const y = r.y !== undefined ? r.y : surfaceY(r.p, t);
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
const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), EU = new THREE.Euler();
const qOf = (r) => new THREE.Quaternion().setFromEuler(r);
/* a part lying flat outward: rotate about its own x axis (top falls towards its +z face) */
const lieQ = (name, ang) => qOf(HF[name].r).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), ang));
const LIE = { back: 1.72, left: 1.74, right: 1.72, front: 1.68 };
const wallRaise = (name, t, t0, t1) => { const o = name === "front" ? frontSolid : HPt[name]; o.position.copy(HF[name].p); const k = t < t0 ? 0 : t > t1 ? 1 : eio(seg(t, t0, t1)); o.quaternion.copy(lieQ(name, LIE[name] * (1 - k))); };
const toLocal = (w) => HG.worldToLocal(w.clone());
function setProps(t) {
  bob.updateMatrixWorld(true); lili.updateMatrixWorld(true); klik.updateMatrixWorld(true); HG.updateMatrixWorld(true);
  /* cold open: gadget on the stump, spring shoots up and bonks Bob's helmet, propeller flies, papers blow away */
  const wbTop = WB.clone().setY(groundH(WB.x, WB.z) + 0.44);
  GADGET.position.copy(wbTop); GADGET.rotation.set(0, HROT, 0); GADGET.visible = t < 151.0 || t > 200; GLID.rotation.x = t > BOING ? -1.9 * ss(seg(t, BOING, BOING + 0.15)) : 0; GLID.position.z = t > BOING ? -0.1 * seg(t, BOING, BOING + 0.15) : 0;
  if (inW(t, 150.6, 156.0)) { GADGET.visible = true; if (t < 151.6) GADGET.position.copy(lerpV(wbTop, hands(RL).add(V(0, -0.08, 0)), ss(seg(t, 150.8, 151.6)))); else GADGET.position.copy(hands(RL).add(V(0, -0.08, 0)).addScaledVector(fwdOf(lili), 0.12)); GADGET.rotation.set(0, lili.rotation.y, 0); GLID.rotation.x = 0; GLID.position.z = 0; }
  if (t > 156.0) GADGET.visible = false;
  { const base = wbTop.clone().add(V(0, 0.17, 0)); const bh = RB.P.head.localToWorld(V(0, 0.2, 0)); let p, rz = 0; SPRING.visible = t > BOING && t < 40;
    if (t < BOING) p = base.clone();
    else if (t < BOING + 0.35) { const k = seg(t, BOING, BOING + 0.35); p = arc(base, bh, k, 0.6); rz = k * 6; }
    else { const land = Hy(1.0, 3.35, 0.02); const k = seg(t, BOING + 0.35, BOING + 1.1); p = k >= 1 ? land : arc(bh, land, k, 0.5); rz = 6 + k * 5; }
    SPRING.position.copy(p); SPRING.rotation.set(0, 0, rz); SPRING.scale.set(1, t > BOING && t < BOING + 0.2 ? 1.3 : 1, 1); }
  { const base = wbTop.clone().add(V(0, 0.2, 0)); let p = base.clone(); let spin = t * 30; if (t < BOING) { PROP.visible = false; } else { PROP.visible = t < 40; const d = t - BOING; const away = HXv.clone().multiplyScalar(-0.5).addScaledVector(HZv, 0.35); p = base.clone().addScaledVector(away, Math.min(d, 2.0)); p.y += Math.max(-0.2, 2.2 * Math.min(d, 2) - 1.25 * Math.min(d, 2) * Math.min(d, 2)); const gy = groundH(p.x, p.z) + 0.05; if (p.y < gy || d > 2) { p.y = gy; spin = 0; } } PROP.position.copy(p); PROP.rotation.set(0, spin, 0); }
  PAPERS.forEach((pp, i) => { const base = wbTop.clone().add(V(-0.08 + 0.08 * i, 0.012 + 0.004 * i, 0.02 * i)); const d = t - (BOING + 0.25 + i * 0.35); if (d < 0) { pp.position.copy(base); pp.rotation.set(-PI / 2, 0, i * 0.4); pp.visible = true; return; }
    const wind = HXv.clone().multiplyScalar(0.55).addScaledVector(HZv, 0.85).normalize(); const p = base.clone().addScaledVector(wind, d * 1.1).addScaledVector(HXv, 0.4 * Math.sin(d * 1.7 + i)); p.y += 0.6 * Math.min(1, d) + 0.25 * Math.sin(d * 2.3 + i) + 0.15 * d; pp.position.copy(p); pp.rotation.set(-PI / 2 + Math.sin(d * 5 + i) * 0.9, d * 2 + i, Math.cos(d * 4) * 0.7); pp.visible = d < 12; });
  /* blueprint: out of the backpack, unrolled between both hands, rolled up again */
  PLAN.visible = inW(t, UNROLL - 0.3, PLAN1); if (PLAN.visible) { const k = ss(seg(t, UNROLL, UNROLL + 0.6)) * (1 - ss(seg(t, PLAN1 - 0.6, PLAN1))); const c = hands(RL).add(V(0, -0.02, 0)).addScaledVector(fwdOf(lili), 0.16); PLAN.position.copy(c); PLAN.rotation.set(0, lili.rotation.y, 0); PLAN.scale.setScalar(0.85); PLAN.userData.sheet.scale.set(Math.max(0.03, k), 1, 1); PLAN.userData["roll-1"].position.x = -0.31 * Math.max(0.03, k); PLAN.userData["roll1"].position.x = 0.31 * Math.max(0.03, k); }
  /* stones: pile -> Klik tosses them onto the site -> the plinth appears */
  const SL = [[-0.95, -0.62], [0.95, -0.62], [0, -0.62], [-0.95, 0.62], [0.95, 0.62], [0, 0.62]];
  STONE_B.forEach((s, i) => { const pile = STONES.clone().addScaledVector(HXv, (i % 2) * 0.5 - 0.25).addScaledVector(HZv, Math.floor(i / 2) * 0.45 - 0.45); pile.y = groundH(pile.x, pile.z) + 0.18 + (i % 3 === 2 ? 0.3 : 0);
    const slot = HG.localToWorld(V(SL[i][0], -0.06 - 0.18, SL[i][1])); const t0 = ST(i); let p, ry = HROT, rx = 0;
    if (t < t0 - 0.35) p = pile; else if (t < t0) p = lerpV(pile, clawTip(1).lerp(clawTip(-1), 0.5).add(V(0, 0.1, 0)), ss(seg(t, t0 - 0.35, t0))); else if (t < t0 + 0.5) { const k = seg(t, t0, t0 + 0.5); p = arc(clawTip(1).lerp(clawTip(-1), 0.5).add(V(0, 0.1, 0)), slot, k, 0.9); rx = (1 - k) * 2; } else p = slot;
    s.position.copy(p); s.rotation.set(rx, ry, 0); s.visible = t < PLINTH_T; if (t > t0 + 0.5 && t < t0 + 0.7) s.scale.set(1.06, 0.88, 1.06); else s.scale.setScalar(1); });
  PLI.visible = t >= PLINTH_T; STEPS.visible = t >= PLINTH_T; if (t >= PLINTH_T && t < PLINTH_T + 0.3) PLI.scale.set(1, 1 + 0.06 * bell(t, PLINTH_T, PLINTH_T + 0.3), 1); else PLI.scale.setScalar(1);
  /* floor planks: stack -> Bob tosses -> Lili's hands -> slot, 3 taps */
  HPt.floor.visible = true; HPt.planks.forEach((pl, i) => { const t0 = PT(i); const stack = toLocal(PSTACK.clone().setY(groundH(PSTACK.x, PSTACK.z) + 0.04 + (8 - i) * 0.065)); const slot = V(PX(i), 0.03, 0); let p = slot, ry = 0, rx = 0;
    if (t < t0 - 1.05) { p = stack; ry = 0.4; } else if (t < t0 - 0.8) { p = lerpV(stack, toLocal(hands(RB)), ss(seg(t, t0 - 1.05, t0 - 0.8))); ry = 0.4; } else if (t < t0 - 0.45) { const k = seg(t, t0 - 0.8, t0 - 0.45); p = arc(toLocal(hands(RB)), toLocal(hands(RL)), k, 0.5); ry = 0.4 * (1 - k); rx = k * PI * 2; }
    else if (t < t0 - 0.12) p = toLocal(hands(RL)); else if (t < t0) p = lerpV(toLocal(hands(RL)), slot, ss(seg(t, t0 - 0.12, t0)));
    pl.position.copy(p); pl.rotation.set(rx, ry, 0); pl.visible = t > 46.0 || t > 200; if (t > t0 && t < t0 + 0.2) pl.scale.set(1, 1 - 0.3 * bell(t, t0, t0 + 0.2), 1); else pl.scale.setScalar(1); });
  /* walls: lying outside (after the cut to "later"), raised by Klik; the right wall falls around Bob and is raised again */
  for (const n of ["back", "left", "right", "front"]) (n === "front" ? frontSolid : HPt[n]).visible = t >= WALLS;
  wallRaise("back", t, RB0, RB1); wallRaise("left", t, RL0, RL1);
  if (t < FALL0 - 1.3) wallRaise("right", t, RR0, RR1);
  else if (t < FALL0) { const w = 0.05 * Math.sin((t - WOB0) * 9) * seg(t, WOB0, WOB0 + 0.3) + 0.04 * ss(seg(t, FALL0 - 0.5, FALL0)); HPt.right.position.copy(HF.right.p); HPt.right.quaternion.copy(lieQ("right", t > WOB0 ? w : 0)); }
  else if (t < RR2a) { const k = seg(t, FALL0, FALL1); let a = 0.04 + (LIE.right - 0.04) * k * k; if (t > FALL1) a = LIE.right - 0.04 * Math.abs(Math.sin((t - FALL1) * 18)) * Math.exp(-(t - FALL1) * 9); HPt.right.position.copy(HF.right.p); HPt.right.quaternion.copy(lieQ("right", a)); }
  else wallRaise("right", t, RR2a, RR2b);
  wallRaise("front", t, RF0, RF1);
  HPt.right.userData.winBits.forEach((b) => (b.visible = t > RR2b)); HPt.left.userData.winBits.forEach((b) => (b.visible = t > RR2b)); HPt.back.userData.winBits.forEach((b) => (b.visible = t > RR2b));
  CUTL.visible = inW(t, CUT0 + 0.2, PFALL0); if (CUTL.visible) CUTL.geometry.setDrawRange(0, Math.floor(CUTL.userData.n * ss(seg(t, CUT0 + 0.3, CUT1 - 0.2)) / 6) * 6);
  /* front: solid gable until the cut, then the crab-door gable + the cut-out piece */
  frontSolid.visible = t >= WALLS && t < PFALL0; HPt.front.visible = t >= PFALL0; HPt.front.quaternion.copy(qOf(HF.front.r));
  /* roof panels: lying on both sides, lifted on by Klik; ridge cap; chimney tossed up */
  const roofP = (name, side, t0, t1) => { const o = HPt[name]; const lyP = HG.worldToLocal(Hy(side * 4.6, -0.35, 0.05)); const lyQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, side > 0 ? 0 : PI, 0)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), 0));
    if (t < t0) { o.position.copy(lyP).add(V(side > 0 ? -0.8 : 0.8, 0, 0)); o.quaternion.copy(lyQ); } else if (t < t1) { const k = eio(seg(t, t0, t1)); const a = lyP.clone().add(V(side > 0 ? -0.8 : 0.8, 0, 0)); o.position.copy(arc(a, HF[name].p, k, 0.8)); o.quaternion.copy(lyQ).slerp(qOf(HF[name].r), k); }
    else { o.position.copy(HF[name].p); o.quaternion.copy(qOf(HF[name].r)); } o.visible = t >= WALLS; };
  roofP("roofR", 1, ROOF_R0, ROOF_R1); roofP("roofL", -1, ROOF_L0, ROOF_L1);
  HPt.ridge.visible = t > RIDGE; HPt.ridge.scale.setScalar(t > RIDGE && t < RIDGE + 0.25 ? 1 + 0.3 * bell(t, RIDGE, RIDGE + 0.25) : 1);
  { const o = HPt.chimney; const g0 = HG.worldToLocal(Hy(-2.75, 1.25, 0.0)); if (t < CHIM0 - 0.4) { o.position.copy(g0); o.rotation.set(0, 0, 0); } else if (t < CHIM0) { o.position.copy(lerpV(g0, toLocal(clawTip(1).lerp(clawTip(-1), 0.5)), ss(seg(t, CHIM0 - 0.4, CHIM0)))); }
    else if (t < CHIM1) { const k = seg(t, CHIM0, CHIM1); o.position.copy(arc(toLocal(klik.position.clone().add(V(0, 0.75, 0))), HF.chimney.p, k, 1.4)); o.rotation.set(k * PI * 2, 0, 0); } else { o.position.copy(HF.chimney.p); o.rotation.set(0, 0, 0); o.scale.set(1, t < CHIM1 + 0.25 ? 1 - 0.2 * bell(t, CHIM1, CHIM1 + 0.25) : 1, 1); } o.visible = t >= WALLS; }
  /* the cut-out piece: in the wall -> falls flat forward -> painted -> lifted into the hole -> becomes the door */
  { const doorP = V(0, 0.03, DIM.d / 2 - 0.04); PIECE.visible = t >= PFALL0 && t < HANG1; let q = new THREE.Quaternion(), p = doorP.clone();
    if (t < PFALL1) { const k = seg(t, PFALL0, PFALL1); q.setFromAxisAngle(V(1, 0, 0), 1.45 * k * k); }
    else if (t < HANG0) { q.setFromAxisAngle(V(1, 0, 0), 1.45 - 0.03 * Math.abs(Math.sin((t - PFALL1) * 16)) * Math.exp(-(t - PFALL1) * 8)); p.z += 0.02; }
    else { const k = eio(seg(t, HANG0, HANG1 - 0.3)); q.setFromAxisAngle(V(1, 0, 0), 1.45 * (1 - k)); p.z += 0.02 * (1 - k); p.y += 0.12 * Math.sin(k * PI); }
    PIECE.position.copy(p); PIECE.quaternion.copy(q); PIECE.userData.m.material = t > PAINT_B0 - 0.2 ? paintM1 : HPt.front.userData.body.material; }
  drawPaint(ss(seg(t, PAINT_B0, PAINT_B1)), ss(seg(t, PAINT_K0, PAINT_K1)));
  HPt.door.visible = t >= HANG1; { let open = 0; if (inW(t, SWING, SWING + 1.1)) open = 1.3 * bell(t, SWING, SWING + 1.1); if (inW(t, 152.4, 156.0)) open = 1.4 * Math.min(ss(seg(t, 152.4, 153.0)), 1 - ss(seg(t, 155.4, 156.0))); if (inW(t, 160.0, 161.6)) open = 1.4 * bell(t, 160.0, 161.6); if (inW(t, 170.6, 172.8)) open = 1.4 * bell(t, 170.6, 172.8);
    if (t > BUB0 - 0.4 && t < 186.5) open = Math.max(open, 1.45 * ss(seg(t, BUB0 - 0.4, BUB0))); if (inW(t, 182.0, 184.0)) open = Math.max(open, 1.45); HPt.door.userData.pivot.rotation.y = -open; }
  SIGN.visible = t > SIGN_T; SIGN.scale.setScalar(t > SIGN_T ? back(seg(t, SIGN_T, SIGN_T + 0.35)) : 0.001);
  HPt.vane.visible = t > SIGN_T + 0.6; HPt.vane.scale.setScalar(t > SIGN_T + 0.6 ? back(seg(t, SIGN_T + 0.6, SIGN_T + 0.95)) : 0.001); HPt.vane.userData.spin.rotation.y = t > SIGN_T + 1 ? (t - SIGN_T - 1) * 2.2 + 0.3 * Math.sin(t * 0.9) : 0;
  /* buckets & brushes */
  { const by = (x, z) => Hy(x, z, 0); BKT_Y.position.copy(by(-1.25, 1.95)); BKT_R.position.copy(by(1.25, 1.95)); BKT_Y.visible = BKT_R.visible = inW(t, 137.0, 147.4);
    const brushIn = (b, rig, side, on) => { b.visible = on; if (!on) return; const hp = hand(rig, side); b.position.copy(hp).add(V(0, -0.02, 0)); b.rotation.set(0, 0, 0); b.lookAt(hp.clone().add(V(0, 1, 0)).addScaledVector(fwdOf(rig === RB ? bob : klik), -0.6)); b.rotateX(PI / 2); };
    brushIn(BR_Y, RB, 1, inW(t, 137.8, 146.8)); brushIn(BR_R, RK, 1, inW(t, 139.6, 146.8)); }
  kDots.visible = t > FLICK_B + 0.3; bDots.visible = t > FLICK_K + 0.3;
  /* hammer: Lili during the floor, Bob at the corner */
  { const who = inW(t, PT(0) - 0.6, FLOOR_DONE + 0.2) ? "lili" : inW(t, 86.8, 88.5) ? "bob" : null; HAMMER.visible = !!who; if (who) { const R = who === "lili" ? RL : RB; const hp = hand(R, -1); const el = (R.P.armR.userData.fo || R.P.armR).getWorldPosition(V()); const dir = hp.clone().sub(el).normalize(); HAMMER.quaternion.setFromUnitVectors(V(0, 1, 0), dir); HAMMER.position.copy(hp).addScaledVector(dir, 0.1); } }
  /* bubbles: from the door and the chimney, more and more; the big one carries Bob */
  { const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = V(); const door = HG.localToWorld(V(0, 0.55, DIM.d / 2 + 0.1)), chim = HG.localToWorld(HF.chimney.p.clone().add(V(0, 0.85, 0)));
    for (let i = 0; i < NBUB; i++) { const e = BUB0 + i * 0.085 * (1 - 0.35 * seg(i, 0, NBUB)); const d = t - e; const life = 4.5 + 2 * hash(i); if (d < 0 || d > life || t > ENDC + 6) { m4.makeScale(0, 0, 0); BUBS.setMatrixAt(i, m4); continue; }
      const fromC = i % 4 === 3; const src = fromC ? chim : door; const dir = fromC ? V((hash(i) - 0.5) * 0.6, 1, (hash(i * 3) - 0.5) * 0.6) : HZv.clone().multiplyScalar(1).addScaledVector(HXv, (hash(i) - 0.5) * 1.6).add(V(0, 0.35 + 0.5 * hash(i * 7), 0));
      const p = src.clone().addScaledVector(dir.normalize(), 0.7 * Math.pow(d, 0.8)); p.y += 0.12 * d + 0.06 * Math.sin(d * 3 + i); p.x += 0.08 * Math.sin(d * 2.3 + i * 1.7); const r = (0.07 + 0.11 * hash(i * 11)) * Math.min(1, d * 5) * (d > life - 0.08 ? 1.25 : 1);
      s4.setScalar(r); m4.compose(p, q4, s4); BUBS.setMatrixAt(i, m4); } BUBS.instanceMatrix.needsUpdate = true; BUBS.visible = t > BUB0 - 0.1;
    BIGB.visible = inW(t, BIG0, POPT); if (BIGB.visible) { const k = ss(seg(t, BIG0, BIG1)); const bc = bob.position.clone().add(V(0, 0.42, 0)); BIGB.position.copy(lerpV(door, bc, k)); BIGB.scale.setScalar(0.2 + 0.8 * k); BIGB.scale.y *= 1 + 0.04 * Math.sin(t * 7); } }
  foam.visible = t > LAND; flyFoam.visible = t > LAND;
  /* helmet: bonked by the spring (tips over, back on), stays on */
  RB.P.hat.visible = true; flyHat.visible = false; RB.P.hat.rotation.z = t > BOING + 0.3 && t < BOING + 1.6 ? 0.5 * Math.sin((t - BOING - 0.3) * 14) * Math.exp(-(t - BOING - 0.3) * 3) : 0;
  RB.P.hat.position.y = (RB.P.hat.userData.y0 = RB.P.hat.userData.y0 ?? RB.P.hat.position.y) - (t > LAND && t < LAND + 3 ? 0.06 * ss(seg(t, LAND, LAND + 0.15)) : 0);
}

const EX = (rig, f, name, k = 1) => { const m = f.mouthOpen || 0, o = rig.expr(name, k, f); if (m > 0.02) o.mouthOpen = clamp(m + (o.mouthOpen - m) * 0.25); return o; };
function place(c, p) { c.position.set(p.x, p.y, p.z); c.rotation.set(0, p.ry || 0, 0); }
const camPos = () => camera.position.clone();
function baseFace(who, t) { const tk = talkF(who, t); const sp = speaking(t); const target = sp && sp !== who ? headPos(who2c[sp]) : camPos(); return { tk, target }; }
function sit(rig, k, legs = 1.45) { rig.P.hips.position.y -= 0.09 * k; for (const l of [rig.P.legL, rig.P.legR]) { const u = l.userData; u.th.rotation.x = -legs * k; if (u.sh) u.sh.rotation.x = 0.4 * k; } }
function crouchR(rig, k, lean = 0.3) { rig.P.hips.position.y -= 0.07 * k; rig.P.body.rotation.x += lean * k; for (const l of [rig.P.legL, rig.P.legR]) { const u = l.userData; u.th.rotation.x -= 0.6 * k; if (u.sh) u.sh.rotation.x += 1.0 * k; } }
const plankI = (t) => { for (let i = 0; i < 9; i++) { const t0 = PT(i); if (t > t0 - 1.1 && t < t0 + 0.85) return { i, u: t - t0 }; } return null; };
const HEAD = (x, z, dy = 1.0) => Hy(x, z, dy);
function animBob(t) { const p = bobPose(t); place(bob, p); const sp = TB.spd(t); RB.pose({ t, walk: clamp(sp / 0.9), run: clamp((sp - 1.6) / 1.5), phase: TB.ph(t), jump: jumpK("bob", t) });
  const { tk, target } = baseFace("bob", t); let tg = target; let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t);
  if (t < BOING) { tg = GADGET.position.clone(); f = EX(RB, f, "curious", 0.7); if (t > 1.9) { armSet(RB, 1, 0.5, -0.7, 1.3); armSet(RB, -1, 0.5, -0.7, 1.3); } }
  if (inW(t, BOING, 4.6)) { const k = bell(t, BOING + 0.33, BOING + 0.6); bob.scale.set(1 + 0.12 * k, 1 - 0.15 * k, 1 + 0.12 * k); armSet(RB, 1, 2.8, -0.2, 1.5); armSet(RB, -1, 2.8, -0.2, 1.5); f = EX(RB, f, "surprise", 1); tg = SPRING.position.clone(); } else bob.scale.setScalar(1);
  if (inW(t, 4.6, 8.8)) { f = EX(RB, f, "embarrassed", 0.7); armSet(RB, 1, 2.9, -0.2, 1.4); tg = camPos(); }
  if (inW(t, 9.0, 12.2)) { tg = headPos(lili); f = EX(RB, f, "sad", 0.4); }
  if (inW(t, 15.2, 16.6)) { armSet(RB, 1, 2.2, -0.5, 0.5); f = EX(RB, f, "excited", 0.9); tg = headPos(lili); }
  if (inW(t, 22.6, 24.0)) { armSet(RB, 1, 2.8); armSet(RB, -1, 2.8); f = EX(RB, f, "excited", 1); tg = camPos(); }
  if (inW(t, UNROLL, PLAN1)) { tg = PLAN.position.clone(); f = EX(RB, f, "awe", 0.6); }
  if (inW(t, 37.4, 38.6)) { armSet(RB, 1, 2.0, -0.6, 0.4); f = EX(RB, f, "determined", 0.9); tg = camPos(); }
  if (inW(t, 38.6, PLINTH_T + 0.6)) { tg = STONE_B[Math.min(5, Math.max(0, Math.floor((t - 38.4) / 0.8)))].position.clone(); f = EX(RB, f, "awe", 0.7); if (t > PLINTH_T) { armSet(RB, 1, 2.8); armSet(RB, -1, 2.8); f = EX(RB, f, "excited", 1); } }
  { const pl = plankI(t); if (pl && t > 46 && t < FLOOR_DONE) { const u = pl.u; if (u < -0.8) { crouchR(RB, bell(u, -1.1, -0.75), 0.5); armSet(RB, 1, 0.5, -1.2, 0.3); armSet(RB, -1, 0.5, -1.2, 0.3); tg = PSTACK.clone(); }
      else if (u < -0.45) { const k = seg(u, -0.8, -0.45); armSet(RB, 1, 0.6 + 2.2 * k, -1.3 + 1.0 * k, 0.3); armSet(RB, -1, 0.6 + 2.2 * k, -1.3 + 1.0 * k, 0.3); tg = headPos(lili); f = EX(RB, f, "joy", 0.7); } else { tg = headPos(lili); f = EX(RB, f, "joy", 0.5); } } }
  if (inW(t, 57.4, 58.6)) { armSet(RB, 1, 2.8); armSet(RB, -1, 2.8); f = EX(RB, f, "excited", 1); tg = camPos(); }
  if (inW(t, WALLS, 71.0)) { f = EX(RB, f, "awe", 0.6); tg = HPt[t < RB1 ? "back" : t < RL1 ? "left" : "right"].localToWorld(V(0, 1.0, 0)); if (inW(t, RB1, RB1 + 0.8) || inW(t, RL1, RL1 + 0.8) || inW(t, RR1, RR1 + 0.8)) { armSet(RB, 1, 2.7); armSet(RB, -1, 2.7); f = EX(RB, f, "excited", 1); } }
  if (inW(t, 71.8, 75.0)) { armSet(RB, 1, 1.9, -1.4, 0.3); armSet(RB, -1, 1.9, -1.4, 0.3); tg = t > 72.5 && t < 74.0 ? camPos() : HEAD(1.3, 0.3, 1.2); f = EX(RB, f, t < 74 ? "determined" : "joy", 0.8); }
  if (inW(t, 75.0, FALL0)) { armSet(RB, 1, 2.6, -0.3, 0.6); armSet(RB, -1, 2.6, -0.3, 0.6); f = EX(RB, f, "joy", 1); tg = camPos(); }
  if (inW(t, FALL0, 78.5)) { f = EX(RB, f, t < FALL1 ? "surprise" : "fear", 1); f.open = t > FALL1 + 0.5 && t < 77.4 ? 1 : f.open; armSet(RB, 1, lerp(2.6, 0.2, seg(t, FALL0, FALL1)), 0, 0.1); armSet(RB, -1, lerp(2.6, 0.2, seg(t, FALL0, FALL1)), 0, 0.1); tg = camPos(); if (t > FALL1) { const k = bell(t, FALL1, FALL1 + 0.2); bob.scale.set(1 + 0.08 * k, 1 - 0.1 * k, 1 + 0.08 * k); } }
  if (inW(t, 77.0, 78.4)) { tg = t < 77.7 ? HEAD(FALLX, 1.4, 0.0) : HEAD(FALLX, -1.4, 0.0); }
  if (inW(t, 78.5, OUT)) { f = EX(RB, f, t < 80.2 ? "relief" : "embarrassed", 1); if (t < 80.2) { armSet(RB, 1, 2.2, -0.4, 0.4); } tg = t < 80.2 ? camPos() : t < 82.8 ? headPos(klik) : headPos(lili); }
  if (inW(t, 86.9, 88.4)) { crouchR(RB, 0.3, 0.2); const tap = Math.abs(Math.sin((t - 86.9) * PI * 2.6)); armSet(RB, -1, 0.7, -1.1 - 1.2 * tap, 0.5 * tap); armSet(RB, 1, 0.9, -1.2, 0.4); tg = HEAD(1.3, 1.1, 0.4); f = EX(RB, f, "determined", 0.8); }
  if (inW(t, 92, 101)) { tg = t < ROOF_R1 ? HPt.roofR.localToWorld(V(0.8, 0, 0)) : t < ROOF_L0 ? headPos(klik) : HPt.roofL.localToWorld(V(0.8, 0, 0)); f = EX(RB, f, "awe", 0.6); if (inW(t, ROOF_R1, ROOF_R1 + 0.8) || inW(t, ROOF_L1, ROOF_L1 + 0.8)) { armSet(RB, 1, 2.7); armSet(RB, -1, 2.7); f = EX(RB, f, "excited", 1); } }
  if (inW(t, CHIM0, 105)) { tg = HPt.chimney.localToWorld(V(0, 0.4, 0)); f = EX(RB, f, t < CHIM1 ? "fear" : "excited", 0.9); if (t > CHIM1) { armSet(RB, 1, 2.7); armSet(RB, -1, 2.7); } }
  if (inW(t, 106.6, 116.2)) { tg = headPos(lili); f = EX(RB, f, "think", 0.6); }
  if (inW(t, 116.4, 117.8)) { armSet(RB, -1, 2.9, -0.2, 1.4); f = EX(RB, f, "excited", 1); tg = camPos(); }
  if (inW(t, 118.8, 121.2)) { tg = headPos(klik); f = EX(RB, f, "confused", 0.7); }
  if (inW(t, 121.4, 123.6)) { tg = headPos(lili); f = EX(RB, f, "joy", 0.8); }
  if (inW(t, CUT0, PFALL1)) { tg = HEAD(0, 1.1, 0.9); f = EX(RB, f, "curious", 0.8); }
  if (inW(t, PFALL1, 133.0)) { tg = PIECE.getWorldPosition(V()).add(V(0, 0.1, 0)); f = EX(RB, f, t < 130.8 ? "surprise" : "laugh", 0.9); if (t > 130.8 && t < 132.2) { armSet(RB, 1, 1.4, -0.9, 0.3); } }
  if (inW(t, 133.0, 137.2)) { tg = headPos(klik); f = EX(RB, f, "laugh", 0.6); }
  if (inW(t, PAINT_B0 - 0.2, PAINT_B1 + 0.6)) { crouchR(RB, 0.5, 0.3); const s = Math.sin((t - PAINT_B0) * 7); armSet(RB, 1, 0.9 + 0.25 * s, -1.2, 0.4); tg = PIECE.getWorldPosition(V()).addScaledVector(HXv, -0.2).add(V(0, 0.15, 0)); f = EX(RB, f, "determined", 0.6); }
  if (inW(t, 138.6, 139.4)) { tg = camPos(); }
  if (inW(t, PAINT_B1 + 0.6, FLICK_B)) { tg = headPos(klik); f = EX(RB, f, "think", 0.8); }
  if (inW(t, FLICK_B - 0.25, FLICK_B + 0.4)) { armSet(RB, 1, 0.8 + 1.6 * seg(t, FLICK_B - 0.25, FLICK_B), -0.6, 0.5); f = EX(RB, f, "laugh", 0.6); tg = headPos(klik); }
  if (inW(t, FLICK_B + 0.4, 147)) { f = EX(RB, f, t < FLICK_K + 0.3 ? "laugh" : "surprise", 0.9); tg = t < FLICK_K + 0.3 ? headPos(klik) : bob.position.clone().addScaledVector(fwdOf(bob), 0.3).add(V(0, 0.2, 0)); if (t > FLICK_K + 0.9) f = EX(RB, f, "laugh", 1); }
  if (inW(t, HANG0, 152)) { tg = HEAD(0, 1.1, 0.8); f = EX(RB, f, "joy", 0.7); if (inW(t, HANG1, HANG1 + 1.2)) { armSet(RB, 1, 2.6); armSet(RB, -1, 2.6); f = EX(RB, f, "excited", 1); } }
  if (inW(t, 152, 160)) { tg = t < 156 ? headPos(lili) : HEAD(1.3, 0, 0.9); f = EX(RB, f, "joy", 0.7); if (inW(t, SIGN_T, SIGN_T + 1.2)) { armSet(RB, 1, 2.6); armSet(RB, -1, 2.6); f = EX(RB, f, "excited", 1); } }
  if (inW(t, 161.0, 164.6)) { tg = headPos(lili); f = EX(RB, f, "joy", 0.9); f.blush = 0.4; }
  if (inW(t, 164.8, 166.6)) { armSet(RB, 1, 1.4, -0.6, 0.3); armSet(RB, -1, 1.4, -0.6, 0.3); f = EX(RB, f, "joy", 1); tg = headPos(lili); }
  if (inW(t, 168.6, 170.6)) { f = EX(RB, f, "laugh", 1); RB.P.body.rotation.z = 0.06 * Math.sin(t * 6); tg = headPos(klik); }
  if (inW(t, 170.6, BIG0)) { tg = t < 173.2 ? headPos(lili) : HEAD(0, 1.2, 0.8); f = EX(RB, f, t < 173.4 ? "curious" : "awe", 0.8); if (t > 174.6) { tg = BUBS.visible ? HEAD(0.2, 2.4, 1.2) : tg; } }
  if (inW(t, BIG0, POPT)) { const k = seg(t, BIG1, FLOAT1); f = EX(RB, f, t < BIG1 ? "surprise" : k < 0.6 ? "fear" : "excited", 1); armSet(RB, 1, 2.4 + 0.3 * Math.sin(t * 6), 0.3 * Math.sin(t * 5), 0.5); armSet(RB, -1, 2.4 + 0.3 * Math.sin(t * 6 + 1), -0.3 * Math.sin(t * 5), 0.5); tg = camPos();
    if (t > BIG1) { RB.P.legL.userData.th.rotation.x = 0.4 * Math.sin(t * 7); RB.P.legR.userData.th.rotation.x = -0.4 * Math.sin(t * 7); bob.rotateZ(0.15 * Math.sin(t * 2.2)); } }
  if (inW(t, POPT, LAND)) { f = EX(RB, f, "surprise", 1); armSet(RB, 1, 2.8); armSet(RB, -1, 2.8); }
  if (t >= LAND) { sit(RB, 1); const k = bell(t, LAND, LAND + 0.22); bob.scale.set(1 + 0.12 * k, 1 - 0.18 * k, 1 + 0.12 * k); armSet(RB, 1, 0.5, 0, 0.3); armSet(RB, -1, 0.5, 0, 0.3); f = EX(RB, f, t < 182.2 ? "surprise" : "laugh", t < 182.2 ? 0.8 : 1); tg = t < 181.8 ? HEAD(0.3, 2.6, 2.2) : t < 183.4 ? headPos(klik) : headPos(lili); if (t > ENDC + 0.6) { waveArm(RB, 1, t); f = EX(RB, f, "joy", 1); tg = camPos(); } }
  const lk = gaze(bob, RB, tg, 1); f.look = f.look || lk; RB.face(f); RB.secondary(t, bobPose); }
function animLili(t) { const p = liliPose(t); place(lili, p); const sp = TL.spd(t); RL.pose({ t, walk: clamp(sp / 0.9), run: clamp((sp - 1.6) / 1.5), phase: TL.ph(t), jump: jumpK("lili", t) });
  const { tk, target } = baseFace("lili", t); let tg = target; let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  if (t < BOING) { crouchR(RL, 0.5, 0.35); const s = Math.sin(t * 9); armSet(RL, 1, 0.6 + 0.1 * s, -1.1, 0.6); armSet(RL, -1, 0.6 - 0.1 * s, -1.2, 0.8 + 0.3 * s); tg = GADGET.position.clone(); f = EX(RL, f, "determined", 0.7); }
  if (inW(t, BOING, 5.0)) { f = EX(RL, f, "surprise", 1); armSet(RL, 1, 0.5, -1.2, 1.6); armSet(RL, -1, 0.5, -1.2, 1.6); tg = t < 3.6 ? SPRING.position.clone() : headPos(bob); }
  if (inW(t, 5.0, 8.8)) { f = EX(RL, f, "embarrassed", 0.8); tg = headPos(bob); }
  if (inW(t, 8.8, 12.2)) { f = EX(RL, f, "sad", 0.8); tg = t < 10 ? PROP.position.clone() : camPos(); crouchR(RL, 0.25 * bell(t, 8.8, 10.0), 0.3); }
  if (inW(t, 12.4, 14.8)) { tg = PAPERS[1].position.clone(); f = EX(RL, f, "sad", 0.5); }
  if (inW(t, 15.2, 17.4)) { tg = headPos(bob); f = EX(RL, f, "curious", 0.8); }
  if (inW(t, 17.6, 19.4)) { f = EX(RL, f, "awe", 0.9); armSet(RL, 1, 0.6, -1.2, 1.5); armSet(RL, -1, 0.6, -1.2, 1.5); tg = camPos(); }
  if (inW(t, 19.6, 24.0)) { tg = t < 22.6 ? headPos(klik) : headPos(bob); f = EX(RL, f, "joy", 0.8); }
  if (inW(t, IDEA - 0.3, UNROLL)) { armSet(RL, -1, 2.9, 0, 0.2); f = EX(RL, f, "excited", 1); tg = camPos(); }
  if (inW(t, UNROLL - 0.3, PLAN1)) { const k = ss(seg(t, UNROLL, UNROLL + 0.6)) * (1 - ss(seg(t, PLAN1 - 0.6, PLAN1))); armSet(RL, 1, 1.0 + 0.4 * k, -1.2, 0.5); armSet(RL, -1, 1.0 + 0.4 * k, -1.2, 0.5); tg = t < 28 || t > 31 ? camPos() : PLAN.position.clone(); f = EX(RL, f, "excited", 0.6); }
  if (inW(t, 31.2, 33.6)) { tg = headPos(klik); f = EX(RL, f, "think", 0.6); }
  if (inW(t, 33.8, 36.2)) { tg = headPos(klik); f = EX(RL, f, "joy", 0.9); }
  if (inW(t, 38.4, 44.4)) { tg = STONE_B[Math.min(5, Math.max(0, Math.floor((t - 38.4) / 0.8)))].position.clone(); f = EX(RL, f, "awe", 0.6); }
  { const pl = plankI(t); if (pl && t > PT(0) - 1.2 && t < FLOOR_DONE) { const u = pl.u; if (u < -0.12) { armSet(RL, 1, 0.6, -1.3, 0.4); armSet(RL, -1, 0.6, -1.3, 0.4); tg = u < -0.45 ? HPt.planks[pl.i].getWorldPosition(V()) : HEAD(PX(pl.i), 0, 0); f = EX(RL, f, "determined", 0.6); }
      else { crouchR(RL, Math.min(1, (u + 0.12) * 6) * (1 - seg(u, 0.6, 0.85)), 0.45); const tap = Math.abs(Math.sin(u * PI * 4)); armSet(RL, -1, 0.55, -1.0 - 1.1 * tap, 0.5 * tap); armSet(RL, 1, 0.4, -0.9, 0.3); tg = HEAD(PX(pl.i), 0.4, 0); f = EX(RL, f, "determined", 0.8); } } }
  if (inW(t, 44.6, 46.6)) { tg = camPos(); }
  if (inW(t, 57.0, 58.8)) { armSet(RL, 1, 2.6); armSet(RL, -1, 2.6); f = EX(RL, f, "excited", 1); }
  if (inW(t, 60.0, 62.0)) { armSet(RL, -1, 1.6, -0.5, 0.2); tg = headPos(klik); }
  if (inW(t, 62.0, 71)) { tg = HPt[t < RB1 + 0.5 ? "back" : t < RL1 ? "left" : "right"].localToWorld(V(0, 1.0, 0)); f = EX(RL, f, "joy", 0.6); }
  if (inW(t, 71, FALL0)) { tg = headPos(bob); f = EX(RL, f, t > WOB0 ? "fear" : "curious", 0.7); }
  if (inW(t, FALL0, 78.6)) { f = EX(RL, f, "fear", 1); armSet(RL, 1, 0.5, -1.2, 1.6); armSet(RL, -1, 0.5, -1.2, 1.6); tg = headPos(bob); }
  if (inW(t, 78.6, 85)) { f = EX(RL, f, t < 82.8 ? "relief" : "laugh", 1); tg = headPos(bob); if (t > 82.8) { armSet(RL, 1, 0.6, -1.2, 1.8); armSet(RL, -1, 0.6, -1.2, 1.8); } }
  if (inW(t, 92.0, 94.0)) { armSet(RL, -1, 2.2, -0.4, 0.4); tg = camPos(); f = EX(RL, f, "excited", 0.8); }
  if (inW(t, 94.0, 101.6)) { tg = t < ROOF_R1 ? HPt.roofR.localToWorld(V(0.8, 0, 0)) : t < ROOF_L0 ? headPos(klik) : HPt.roofL.localToWorld(V(0.8, 0, 0)); f = EX(RL, f, "awe", 0.6); }
  if (inW(t, CHIM0, 105.4)) { tg = HPt.chimney.localToWorld(V(0, 0.4, 0)); f = EX(RL, f, t < CHIM1 ? "fear" : "laugh", 0.8); }
  if (inW(t, 106.6, 110.0)) { tg = camPos(); f = EX(RL, f, "curious", 0.8); armSet(RL, -1, 1.5, -0.6, 0.3); }
  if (inW(t, 110.0, 116.2)) { armSet(RL, -1, 2.5, -0.5, 1.7); f = EX(RL, f, "curious", 1); tg = camPos(); RL.P.head.rotation.z = 0.12 * Math.sin(t * 1.5); }
  if (inW(t, 116.4, 121.2)) { tg = t < 118.7 ? headPos(bob) : headPos(klik); f = EX(RL, f, "think", 0.6); }
  if (inW(t, 121.4, 123.4)) { f = EX(RL, f, "excited", 0.9); armSet(RL, 1, 1.5, -0.4, 0.3); armSet(RL, -1, 1.5, -0.4, 0.3); tg = camPos(); }
  if (inW(t, CUT0, 130.6)) { tg = HEAD(0, 1.1, 0.9); f = EX(RL, f, t < PFALL0 ? "curious" : "surprise", 0.8); }
  if (inW(t, 130.6, 137.4)) { tg = t < 133 ? PIECE.getWorldPosition(V()) : headPos(klik); f = EX(RL, f, t < 135.8 ? "laugh" : "joy", 0.9); if (inW(t, 136.0, 137.2)) { armSet(RL, 1, 2.4); armSet(RL, -1, 2.4); } }
  if (inW(t, 137.4, 150.4)) { tg = t < FLICK_B ? PIECE.getWorldPosition(V()) : t < FLICK_K ? headPos(klik) : headPos(bob); f = EX(RL, f, t > FLICK_B ? "laugh" : "joy", 0.8); if (t > FLICK_B + 0.3) { armSet(RL, 1, 0.6, -1.2, 1.8); armSet(RL, -1, 0.6, -1.2, 1.8); } if (t > HANG0) tg = HEAD(0, 1.1, 0.8); }
  if (inW(t, 150.6, 156.4)) { armSet(RL, 1, 0.5, -1.15, 0.9); armSet(RL, -1, 0.5, -1.15, 0.9); f = EX(RL, f, "joy", 0.8); tg = t < 152.4 ? camPos() : HEAD(0, 0, 0.9); }
  if (inW(t, 156.4, 160.0)) { waveArm(RL, -1, t); f = EX(RL, f, "excited", 1); tg = camPos(); }
  if (inW(t, 161.0, 164.6)) { f = EX(RL, f, "joy", 1); f.blush = 0.5; tg = t < 163 ? headPos(bob) : headPos(klik); armSet(RL, 1, 1.2, -0.7, 0.8); armSet(RL, -1, 1.2, -0.7, 0.8); }
  if (inW(t, 164.6, 168.6)) { tg = t < 167 ? headPos(bob) : headPos(klik); f = EX(RL, f, "joy", 0.9); }
  if (inW(t, 168.6, 170.6)) { f = EX(RL, f, "laugh", 1); armSet(RL, 1, 0.6, -1.2, 1.8); armSet(RL, -1, 0.6, -1.2, 1.8); }
  if (inW(t, 170.8, 172.4)) { f = EX(RL, f, "excited", 0.9); }
  if (inW(t, 182.4, ENDC + 0.6)) { f = EX(RL, f, t < 185 ? "embarrassed" : "laugh", 1); armSet(RL, -1, 2.6, -0.2, 1.9 + 0.25 * Math.sin(t * 12)); tg = t < 183.5 ? headPos(bob) : camPos(); }
  if (t > ENDC + 0.6) { waveArm(RL, -1, t + 0.4); f = EX(RL, f, "joy", 1); tg = camPos(); }
  const lk = gaze(lili, RL, tg, 1); f.look = f.look || lk; RL.face(f); RL.secondary(t, liliPose); }
function animKlik(t) { const p = klikPose(t); place(klik, p); const sp = TK.spd(t); RK.pose({ t, walk: clamp(sp / 0.7), run: clamp((sp - 1.5) / 1.5), phase: TK.ph(t), jump: jumpK("klik", t) });
  const { tk, target } = baseFace("klik", t); let tg = target; let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) };
  if (t < BOING) { tg = GADGET.position.clone(); f = EX(RK, f, "curious", 0.8); }
  if (inW(t, BOING, 5.2)) { f = EX(RK, f, t < 3.4 ? "surprise" : "laugh", 1); tg = t < 3.4 ? PROP.position.clone() : headPos(bob); clawSet(1, -0.3, 1.6, -0.6); clawSet(-1, -0.3, 1.6, -0.6); }
  if (inW(t, 12.0, 14.6)) { clawUp(1, 0.9 + 0.1 * Math.sin(t * 14)); clawUp(-1, 0.9 - 0.1 * Math.sin(t * 14)); tg = PAPERS[2].position.clone(); f = EX(RK, f, "excited", 0.8); }
  if (inW(t, 19.8, 22.4)) { const c = Math.sin(t * 10); clawUp(1, 0.75 + 0.2 * c); clawUp(-1, 0.75 - 0.2 * c); f = EX(RK, f, "excited", 1); tg = headPos(lili); }
  if (inW(t, UNROLL, 31.0)) { tg = PLAN.position.clone(); f = EX(RK, f, "awe", 0.8); }
  if (inW(t, 31.2, 33.8)) { clawUp(1, 0.9); clawUp(-1, 0.9); RK.P.clawL.rotation.x = 0.3 * Math.sin(t * 9); f = EX(RK, f, "excited", 1); f.wide = 1; tg = headPos(lili); }
  if (inW(t, 36.0, 37.4)) { clawUp(1, 1); clawUp(-1, 1); f = EX(RK, f, "excited", 1); tg = camPos(); }
  { for (let i = 0; i < 6; i++) { const t0 = ST(i); if (inW(t, t0 - 0.4, t0 + 0.35)) { const k = t < t0 ? ss(seg(t, t0 - 0.4, t0)) : 1 - seg(t, t0, t0 + 0.35); clawUp(1, lerp(0.3, 1, t < t0 ? k * 0.4 : 1 - k * 0.2), -0.9 * (t < t0 ? k : 0)); clawUp(-1, lerp(0.3, 1, t < t0 ? k * 0.4 : 1 - k * 0.2), -0.9 * (t < t0 ? k : 0)); RK.P.hips.position.y -= 0.05 * (t < t0 ? k : 0); f = EX(RK, f, "determined", 1); tg = STONE_B[i].position.clone(); } } }
  if (inW(t, 39.6, 42.0)) { clawUp(1, 0.95); RK.P.clawL.rotation.x = -0.4; f.happy = 0.6; }
  if (inW(t, PLINTH_T, PLINTH_T + 1.2)) { clawUp(1, 1); clawUp(-1, 1); f = EX(RK, f, "excited", 1); }
  if (inW(t, 46.4, 57.4)) { tg = t % 3 < 1.5 ? headPos(lili) : headPos(bob); f = EX(RK, f, "joy", 0.6); }
  const lift = (t0, t1, name) => { if (inW(t, t0 - 0.4, t1 + 0.3)) { const k = t < t0 ? ss(seg(t, t0 - 0.4, t0)) : 1 - ss(seg(t, t1, t1 + 0.3)); clawUp(1, lerp(0.4, 1, seg(t, t0, t1)), -0.8 * k); clawUp(-1, lerp(0.4, 1, seg(t, t0, t1)), -0.8 * k); RK.P.hips.position.y -= 0.05 * k; f = EX(RK, f, "determined", 1); f.angry = 0.3 + 0.1 * Math.sin(t * 20); klik.rotation.z = 0.03 * Math.sin(t * 17) * k; tg = (name === "front" ? frontSolid : HPt[name]).localToWorld(V(0, 1.2, 0)); } };
  lift(RB0, RB1, "back"); lift(RL0, RL1, "left"); lift(RR0, RR1, "right"); lift(RR2a, RR2b, "right"); lift(RF0, RF1, "front"); lift(ROOF_R0, ROOF_R1, "roofR"); lift(ROOF_L0, ROOF_L1, "roofL");
  if (inW(t, 64.6, 65.6)) { tg = camPos(); }
  if (inW(t, 72.4, FALL0)) { tg = t < 74.4 ? headPos(bob) : HPt.right.localToWorld(V(0, 1.2, 0)); f = EX(RK, f, t > WOB0 ? "fear" : "joy", 0.7); }
  if (inW(t, FALL0, 80.2)) { f = EX(RK, f, t < 78.6 ? "fear" : "awe", 1); tg = headPos(bob); clawSet(1, -0.3, 1.6, -0.6); clawSet(-1, -0.3, 1.6, -0.6); }
  if (inW(t, 80.4, 82.6)) { clawUp(1, 1); clawUp(-1, 1); f = EX(RK, f, "excited", 1); tg = headPos(bob); }
  if (inW(t, CHIM0 - 0.4, CHIM1)) { const k = seg(t, CHIM0 - 0.4, CHIM0); clawUp(1, lerp(0.3, 1, k), -0.9 * (1 - k)); clawUp(-1, lerp(0.3, 1, k), -0.9 * (1 - k)); f = EX(RK, f, "determined", 1); tg = HPt.chimney.getWorldPosition(V()); }
  if (inW(t, 101.6, 102.0)) { tg = camPos(); }
  if (inW(t, 103.8, 105.0)) { clawUp(1, 1); clawUp(-1, 1); f = EX(RK, f, "excited", 1); tg = camPos(); }
  if (inW(t, 106.6, 116.2)) { tg = headPos(lili); f = EX(RK, f, "think", 0.5); }
  if (inW(t, 116.4, 118.6)) { tg = headPos(bob); f = EX(RK, f, "confused", 0.8); }
  if (inW(t, 118.8, 120.6)) { clawUp(1, 0.9); clawUp(-1, 0.6); f = EX(RK, f, "determined", 0.8); f.happy = 0.5; tg = camPos(); }
  if (inW(t, 121.4, 123.4)) { tg = headPos(lili); f = EX(RK, f, "excited", 0.8); }
  if (inW(t, CUT0, CUT1)) { const s = Math.sin((t - CUT0) * 16); clawUp(1, 0.55 + 0.25 * Math.sin((t - CUT0) * 1.3), 0.25 * s); clawUp(-1, 0.45, -0.2); RK.P.clawL.rotation.y = 0.3 * s; f = EX(RK, f, "determined", 1); f.angry = 0.2; tg = HEAD(0, 1.1, 0.9 + 0.3 * Math.sin((t - CUT0) * 1.3)); }
  if (inW(t, CUT1, 133.0)) { tg = PIECE.getWorldPosition(V()); f = EX(RK, f, t < 131 ? "surprise" : "joy", 1); }
  if (inW(t, 133.0, 135.2)) { clawUp(1, 1); clawUp(-1, 1); f = EX(RK, f, "excited", 1); f.happy = 0.7; tg = camPos(); }
  if (inW(t, 135.2, 137.4)) { f = EX(RK, f, "embarrassed", 0.7); f.happy = 0.7; tg = headPos(lili); }
  if (inW(t, PAINT_K0 - 0.2, PAINT_K1 + 0.4)) { const s = Math.sin((t - PAINT_K0) * 8); clawUp(1, 0.4 + 0.15 * s, -0.6); f = EX(RK, f, "determined", 0.6); f.happy = 0.5; tg = PIECE.getWorldPosition(V()).addScaledVector(HXv, 0.2); }
  if (inW(t, 141.0, 142.0)) { tg = camPos(); }
  if (inW(t, FLICK_B, FLICK_K - 0.3)) { f = EX(RK, f, t < 144.0 ? "surprise" : "laugh", 1); tg = t < 143.8 ? klik.position.clone().add(V(0, 0.3, 0)).addScaledVector(fwdOf(klik), 0.3) : headPos(bob); }
  if (inW(t, FLICK_K - 0.3, FLICK_K + 0.4)) { clawUp(1, 0.4 + 0.6 * seg(t, FLICK_K - 0.3, FLICK_K), -0.5); f = EX(RK, f, "laugh", 1); tg = headPos(bob); }
  if (inW(t, FLICK_K + 0.4, 146.8)) { f = EX(RK, f, "laugh", 1); }
  if (inW(t, HANG0 - 0.3, HANG1 + 0.2)) { clawUp(1, lerp(0.3, 0.9, seg(t, HANG0, HANG1)), -0.8 * bell(t, HANG0 - 0.3, HANG1 + 0.2)); clawUp(-1, lerp(0.3, 0.9, seg(t, HANG0, HANG1)), -0.8 * bell(t, HANG0 - 0.3, HANG1 + 0.2)); f = EX(RK, f, "determined", 0.9); tg = PIECE.getWorldPosition(V()).add(V(0, 0.4, 0)); }
  if (inW(t, SWING, SWING + 1.1)) { clawUp(1, 0.6, -0.8); f = EX(RK, f, "joy", 1); tg = camPos(); }
  if (inW(t, 152.4, 156.0)) { clawUp(-1, 0.6, -0.8); tg = headPos(lili); f = EX(RK, f, "joy", 0.8); if (inW(t, SIGN_T - 0.5, SIGN_T + 0.2)) { clawUp(1, 1); tg = SIGN.getWorldPosition(V()); } }
  if (inW(t, 167.2, 168.8)) { clawUp(1, 1); clawUp(-1, 1); f = EX(RK, f, "excited", 1); tg = camPos(); }
  if (inW(t, 168.6, 170.6)) { f = EX(RK, f, "laugh", 1); }
  if (inW(t, BUB0, 182)) { tg = t < BIG1 ? HEAD(0, 1.6, 1.0) : bob.position.clone().add(V(0, 0.4, 0)); f = EX(RK, f, t < BIG1 ? "awe" : "excited", 0.9); if (t > POPT - 0.1) f = EX(RK, f, "surprise", 1); }
  if (inW(t, 182.0, 183.6)) { clawUp(1, 1); clawUp(-1, 1); f = EX(RK, f, "excited", 1); tg = headPos(bob); }
  if (inW(t, 183.6, ENDC + 0.6)) { f = EX(RK, f, "laugh", 1); tg = headPos(lili); }
  if (t > ENDC + 0.6) { clawUp(1, 1); RK.P.clawL.rotation.z = 0.5 * Math.sin(t * 11); f = EX(RK, f, "joy", 1); tg = camPos(); }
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
let confettiAt = [SIGN_T + 0.1, ENDC - 0.4]; let confettiCenter = [Hp(0, 2.2), Hp(0, 2.6)];
const gp = (x, z, dy = 0) => Hy(x, z, dy);
burst(BOING, WB.clone().setY(groundH(WB.x, WB.z) + 0.65), "#ffe86a", 20, 1.6, 0.03, 0.5, 1.2, 2);
burst(BOING + 0.35, gp(1.55, 2.95, 0.95), "#ffffff", 16, 1.6, 0.03, 0.5, 1.0, 2);
burst(IDEA, gp(2.5, 2.1, 1.4), "#ffe86a", 20, 1.2, 0.03, 0.6, 1.0, 1);
for (let i = 0; i < 6; i++) burst(ST(i) + 0.5, HG.localToWorld(V([-0.95, 0.95, 0, -0.95, 0.95, 0][i], -0.06, [-0.62, -0.62, -0.62, 0.62, 0.62, 0.62][i])), "#d8c8a0", 18, 1.4, 0.05, 0.6, 0.5, 2);
burst(PLINTH_T, Hy(0, 0, HY - hg(0, 0)), "#ffffff", 40, 2.2, 0.04, 0.7, 1.0, 1);
for (let i = 0; i < 9; i++) { burst(PT(i), HG.localToWorld(V(PX(i), 0.06, 0.9)), "#ffe86a", 8, 1.0, 0.022, 0.4, 1.2, 1); for (let k = 0; k < 3; k++) burst(PT(i) + 0.1 + k * 0.25, HG.localToWorld(V(PX(i), 0.06, 1.1)), "#ffffff", 5, 0.8, 0.018, 0.3, 1.2, 2); }
for (const [t0, x, z] of [[RB1, 0, -1.1], [RL1, -1.3, 0], [RR1, 1.3, 0], [RR2b, 1.3, 0], [RF1, 0, 1.1]]) burst(t0, HG.localToWorld(V(x, 0.05, z)), "#d8c8a0", 22, 1.4, 0.045, 0.6, 0.5, 2);
burst(FALL1, Hy(FALLX + 0.4, 0, 0.05), "#d8c8a0", 50, 2.4, 0.05, 0.8, 0.6, 2);
for (const t0 of [ROOF_R1, ROOF_L1]) burst(t0, HG.localToWorld(V(0, DIM.h + DIM.pk, 0)), "#ffe86a", 16, 1.4, 0.03, 0.5, 1.0, 2);
burst(CHIM1, HG.localToWorld(HF.chimney.p.clone().add(V(0, 0.4, 0))), "#ffffff", 26, 1.8, 0.035, 0.6, 1.2, 2);
for (let i = 0; i < 18; i++) { const u = i / 18; const a = u * PI * 2; burst(CUT0 + 0.3 + u * 4.0, HG.localToWorld(V(Math.cos(a) * 0.36, 0.55 + Math.sin(a) * 0.5, DIM.d / 2 + 0.05)), "#e8c48a", 8, 1.0, 0.025, 0.5, 0.6, 3); }
burst(PFALL1, Hy(0, 1.8, 0.1), "#d8c8a0", 30, 1.8, 0.045, 0.6, 0.5, 2);
burst(HANG1, HG.localToWorld(V(0, 0.6, DIM.d / 2 + 0.1)), "#ffe86a", 30, 1.6, 0.03, 0.7, 1.0, 1);
burst(POPT, Hy(0.3, 2.6, 2.4), "#ffffff", 60, 2.4, 0.035, 0.7, 0.4, 1); burst(POPT + 0.02, Hy(0.3, 2.6, 2.4), "#bfefff", 40, 2.0, 0.03, 0.6, 0.6, 2);
burst(LAND, Hy(0.3, 2.6, 0.05), "#e3d6b4", 24, 1.4, 0.04, 0.6, 0.4, 1.5);
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P = poseOf(who)(t0 + d); burst(t0 + d, V(P.x, P.y + 0.03, P.z), "#e3d6b4", 10, 0.9, 0.035, 0.5, 0.35, 1.5); });

/* ---------- camera ---------- */
const C = (pos, look, fov = 34) => ({ pos, look, fov });
const pose3 = (c, dy = 0.55) => c.position.clone().add(V(0, dy, 0));
const mid = (...cs) => cs.reduce((a, c) => a.add(c.position), V()).multiplyScalar(1 / cs.length);
function trackBehind(target, dir, back, up, side, lookUp = 0.5, fov = 36) { const s = V(-dir.z, 0, dir.x); return C(target.clone().addScaledVector(dir, -back).addScaledVector(s, side).add(V(0, up, 0)), target.clone().add(V(0, lookUp, 0)), fov); }
const CH = (x, z, dy, lx, lz, ldy, fov = 34) => C(Hy(x, z, dy), Hy(lx, lz, ldy), fov);
const FC = (who, t0, d, ang, h, lh, fov) => { const P = poseOf(who)(t0); const ry = P.ry + ang; const c = V(P.x, P.y, P.z); return C(c.clone().add(V(Math.sin(ry) * d, h, Math.cos(ry) * d)), c.clone().add(V(0, lh, 0)), fov); };
const F = (who, d, ang, h, lh, fov = 32) => (u, t) => FC(who, t - u, d, ang, h, lh, fov);
const _ray = new THREE.Raycaster();
const FZ = (who, d, ang, h, lh, fov = 32) => (u, t0__) => { const o = who2c[who], c = o.position, f = fwdOf(o), tgt = c.clone().add(V(0, lh, 0));
  const occ = [HG, STUMP, PIECE, ...Object.values(who2c).filter((x) => x !== o)]; let best = null;
  for (const a of [0.35, -0.35, 0.9, -0.9, 1.4, -1.4, 0.0]) { const ca = Math.cos(a), sa = Math.sin(a); const dir = V(f.x * ca + f.z * sa, 0, f.z * ca - f.x * sa);
    const p = c.clone().addScaledVector(dir, d).add(V(0, h + 0.1, 0)); p.y = Math.max(p.y, groundH(p.x, p.z) + 0.25); { const hc = Hy(0, 0, 0); if (Math.hypot(p.x - hc.x, p.z - hc.z) < 3.6 && t0__ >= PLINTH_T) p.y = Math.max(p.y, HY + 0.5); }
        const hit = (from) => { const w = p.clone().sub(from); const l = w.length(); _ray.set(from, w.normalize()); _ray.far = l; return _ray.intersectObjects(occ, true).some((x) => { for (let q = x.object; q; q = q.parent) if (!q.visible) return false; return !x.object.isSprite && !(x.object.material && x.object.material.transparent && x.object.material.opacity < 0.5); }); };
    const fg = () => { const ax = tgt.clone().sub(p); const dT = ax.length(); ax.normalize(); return Object.values(who2c).some((x) => { if (x === o) return false; for (const yy of [0.25, 0.6]) { const w = x.position.clone().add(V(0, yy, 0)).sub(p); const dw = w.length(); if (dw < dT + 0.3 && w.normalize().dot(ax) > Math.cos((fov * 0.75) * PI / 180)) return true; } return false; }); };
    if (!hit(tgt) && !hit(c.clone().add(V(0, lh * 0.45, 0))) && !fg()) { best = p; break; } }
  if (!best) best = c.clone().addScaledVector(HZv, d + 1.2).add(V(0, h + 0.5, 0));
  return C(best, tgt, fov); };
const SHOTS = [
  [0, (u) => CH(2.35, 6.4 - u * 0.08, 1.0, 2.4, 2.3, 0.5, 32)],
  [2.3, () => CH(2.3, 6.0, 1.0, 2.35, 2.4, 0.6, 36)],
  [5.0, (u) => CH(-1.0, 11.5 + u * 0.15, 2.4, 0.5, 1.0, 0.7, 40)],
  [8.8, FZ("lili", 2.8, 0.0, 0.7, 0.6, 36)],
  [12.2, () => CH(2.0, 6.6, 0.9, 3.2, 3.4, 0.6, 38)],
  [15.0, FZ("bob", 1.9, -0.25, 0.6, 0.5, 32)],
  [17.4, FZ("lili", 1.8, 0.25, 0.7, 0.62, 30)],
  [19.6, FZ("klik", 1.7, -0.2, 0.5, 0.38, 32)],
  [22.6, () => CH(2.4, 6.6, 1.0, 2.5, 3.1, 0.55, 36)],
  [24.6, FZ("lili", 2.0, 0.15, 0.75, 0.7, 32)],
  [27.8, (u) => C(PLAN.position.clone().addScaledVector(fwdOf(lili), 1.0).add(V(0, 0.05, 0)), PLAN.position.clone(), 30)],
  [31.0, FZ("klik", 1.6, 0.3, 0.45, 0.38, 32)],
  [33.6, () => CH(2.5, 6.8, 1.0, 2.5, 3.1, 0.55, 36)],
  [37.2, FZ("bob", 1.9, 0.0, 0.6, 0.5, 32)],
  [38.6, () => CH(0.6, 5.6, 1.6, -1.2, 0.6, 0.2, 40)],
  [39.4, () => CH(-0.4, 5.6, 1.3, -1.6, 1.2, 0.4, 40)],
  [42.2, () => CH(0.4, 5.4, 1.7, -0.6, 0.2, 0.3, 42)],
  [44.4, FZ("lili", 1.9, -0.1, 0.75, 0.65, 32)],
  [46.8, () => CH(0.2, 5.0, 1.4, -0.6, 1.2, 0.5, 40)],
  [50.4, () => CH(-0.2, 5.6, 1.3, -0.5, 1.3, 0.5, 38)],
  [53.6, () => CH(1.8, 4.4, 1.3, 0.6, 0.8, 0.5, 38)],
  [56.0, () => CH(0.0, 5.4, 2.4, 0.0, 0.0, 0.3, 40)],
  [57.4, FZ("bob", 1.8, 0.2, 0.6, 0.5, 32)],
  [WALLS, (u) => CH(0.8 + u * 0.05, 7.6, 3.4, 0.0, -0.2, 0.3, 44)],
  [60.0, FZ("lili", 1.8, 0.2, 0.75, 0.65, 32)],
  [61.4, () => CH(-3.6, 3.6, 1.5, 0.0, -0.8, 0.8, 42)],
  [64.4, FZ("klik", 1.6, 0.5, 0.5, 0.4, 32)],
  [65.7, () => CH(1.0, 6.4, 1.7, -1.2, 0.0, 0.7, 42)],
  [68.8, () => CH(-0.6, 6.4, 1.7, 1.4, 0.0, 0.7, 42)],
  [71.4, () => CH(4.6, 2.6, 1.0, 1.7, 0.3, 0.6, 38)],
  [72.5, () => CH(4.3, 1.5, 0.75, 1.62, 0.5, 0.55, 34)],
  [73.9, () => CH(5.2, 2.6, 1.3, 1.9, 0.0, 0.7, 40)],
  [76.7, () => CH(4.3, 1.1, 1.05, FALLX, 0.0, 0.45, 34)],
  [80.3, FZ("klik", 1.6, 0.2, 0.5, 0.4, 32)],
  [82.8, FZ("lili", 1.9, -0.2, 0.75, 0.65, 32)],
  [84.0, () => CH(5.2, 3.4, 1.4, 1.6, 0.4, 0.6, 40)],
  [86.8, () => CH(3.6, 2.2, 0.85, 1.5, 1.2, 0.55, 34)],
  [88.5, () => CH(-1.8, 6.6, 1.8, 0.0, 0.8, 1.0, 42)],
  [91.8, FZ("lili", 1.9, 0.0, 0.75, 0.65, 32)],
  [93.8, () => CH(5.0, 4.2, 1.6, 1.4, -0.1, 1.4, 42)],
  [96.2, () => CH(0.0, 6.4, 1.6, 0.0, 0.0, 1.3, 44)],
  [98.4, () => CH(-5.0, 4.2, 1.6, -1.4, -0.1, 1.4, 42)],
  [101.0, () => CH(-1.4, 6.0, 1.3, -0.8, 0.2, 1.4, 42)],
  [103.6, FZ("klik", 1.6, -0.2, 0.5, 0.42, 32)],
  [105.2, () => CH(0.6, 6.6, 1.5, 0.0, 0.3, 1.2, 40)],
  [106.6, FZ("lili", 1.8, 0.0, 0.75, 0.66, 30)],
  [111.4, () => CH(0.2, 6.0, 1.0, 0.0, 1.5, 1.2, 38)],
  [113.6, FZ("lili", 1.5, 0.0, 0.72, 0.7, 28)],
  [116.2, FZ("bob", 1.8, 0.2, 0.6, 0.5, 32)],
  [118.6, FZ("klik", 1.6, -0.2, 0.5, 0.4, 32)],
  [121.2, FZ("lili", 1.8, 0.0, 0.75, 0.65, 30)],
  [123.4, () => CH(1.4, 4.2, 0.9, 0.0, 1.2, 0.8, 38)],
  [125.2, () => CH(0.6, 3.2, 0.75, -0.05, 1.2, 0.9, 34)],
  [127.6, () => CH(-1.3, 3.8, 1.1, 0.0, 1.3, 0.8, 36)],
  [129.5, () => CH(0.0, 4.6, 1.0, 0.0, 1.3, 0.7, 38)],
  [130.8, FZ("bob", 1.8, 0.3, 0.6, 0.5, 32)],
  [132.8, FZ("klik", 1.5, 0.0, 0.45, 0.4, 30)],
  [135.6, FZ("lili", 1.8, 0.2, 0.75, 0.65, 32)],
  [137.6, () => CH(0.0, 4.2, 1.4, 0.0, 1.7, 0.3, 38)],
  [139.6, () => CH(-1.6, 3.0, 0.75, -0.5, 1.7, 0.35, 34)],
  [141.4, () => CH(1.6, 3.0, 0.75, 0.5, 1.7, 0.35, 34)],
  [142.6, () => CH(0.0, 3.6, 0.85, 0.0, 1.7, 0.4, 36)],
  [146.8, () => CH(0.9, 4.6, 1.2, 0.0, 1.2, 0.8, 38)],
  [150.4, () => CH(0.9, 6.0, 1.2, 1.0, 2.6, 0.6, 40)],
  [152.6, () => CH(-1.6, 4.8, 1.2, 0.0, 1.3, 1.0, 38)],
  [156.2, () => CH(4.4, 1.6, 1.4, 1.3, 0.0, 1.1, 34)],
  [160.2, () => CH(0.2, 5.6, 1.2, 0.0, 2.2, 0.7, 38)],
  [161.6, FZ("lili", 1.8, 0.0, 0.75, 0.65, 32)],
  [164.6, FZ("bob", 1.8, 0.2, 0.6, 0.5, 32)],
  [167.0, () => CH(-0.9, 4.1, 1.0, 0.6, 2.6, 0.5, 36)],
  [168.6, () => CH(0.3, 6.2, 1.1, 0.0, 2.4, 0.6, 38)],
  [170.6, () => CH(1.5, 5.6, 1.3, 0.0, 1.5, 0.8, 40)],
  [173.2, (u) => CH(0.8, 7.0 + u * 0.2, 1.6, 0.0, 0.8, 1.4, 44)],
  [175.4, FZ("bob", 1.9, 0.3, 0.6, 0.5, 34)],
  [176.6, () => CH(1.6, 5.4, 1.2, -0.2, 2.2, 0.9, 40)],
  [178.4, (u) => C(Hy(1.8, 6.0, 1.6 + u * 0.3), bob.position.clone().add(V(0, 0.4, 0)), 40)],
  [180.3, () => CH(1.4, 5.8, 1.6, 0.3, 2.6, 1.0, 42)],
  [181.8, FZ("klik", 1.6, 0.2, 0.5, 0.4, 32)],
  [183.4, () => CH(0.6, 5.2, 1.1, 0.1, 2.0, 0.8, 38)],
  [185.0, (u) => { const k = eio(clamp(u / 4.5)); const c = Hy(0, 1.5, 1.0); return C(lerpV(Hy(1.0, 6.0, 1.3), Hy(-4, 16, 9), k), lerpV(c, Hy(0, 0, 1.0), k * 0.5), lerp(38, 44, k)); }],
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
const IDEAS = [IDEA], SNIPS = [125.0, 126.2, 127.4];
function overlay(t) { const g = g2, s = W / 1920;
  if (t > LOGO0 && t < 8.8) { g.save(); g.globalAlpha = seg(t, 6.2, 6.6) * (1 - seg(t, 8.1, 8.6)); text(g, "Episode 3:  The Little Workshop", W / 2, H * 0.68, 60 * s, "#ffc83a", { sc: back(seg(t, 6.2, 6.6)) }); g.restore(); }
  if (t > WALLS && t < WALLS + 1.5) { g.save(); g.globalAlpha = seg(t, WALLS, WALLS + 0.3) * (1 - seg(t, WALLS + 1.1, WALLS + 1.5)); text(g, "A little later...", W / 2, H * 0.16, 64 * s, "#ffffff", { sc: back(seg(t, WALLS, WALLS + 0.35)) }); g.restore(); }
  if (t > BOING && t < BOING + 1.0) { const sp = toScreen(WB.clone().setY(groundH(WB.x, WB.z) + 0.9)); g.save(); g.globalAlpha = 1 - seg(t, BOING + 0.7, BOING + 1.0); text(g, "BOING!", clamp(sp.x, 220 * s, W - 220 * s), clamp(sp.y, 130 * s, H - 300 * s), 100 * s, "#ffc83a", { sc: back(seg(t, BOING, BOING + 0.25)), rot: -0.1 }); g.restore(); }
  if (t > FALL1 && t < FALL1 + 1.0) { g.save(); g.globalAlpha = 1 - seg(t, FALL1 + 0.7, FALL1 + 1.0); text(g, "THUD!", W * 0.3, H * 0.25, 110 * s, "#ffc83a", { sc: back(seg(t, FALL1, FALL1 + 0.25)), rot: -0.1 }); g.restore(); }
  if (t > POPT && t < POPT + 0.9) { const sp = toScreen(Hy(0.3, 2.6, 2.4)); g.save(); g.globalAlpha = 1 - seg(t, POPT + 0.6, POPT + 0.9); text(g, "POP!", clamp(sp.x, 220 * s, W - 220 * s), clamp(sp.y, 130 * s, H - 300 * s), 110 * s, "#ffc83a", { sc: back(seg(t, POPT, POPT + 0.25)), rot: 0.1 }); g.restore(); }
  SNIPS.forEach((t0, i) => { if (t > t0 - 0.05 && t < t0 + 0.9) { const sp = toScreen(klik.position.clone().add(V(0, 1.0, 0))); const a = 1 - seg(t, t0 + 0.6, t0 + 0.9); g.save(); g.globalAlpha = a; text(g, "SNIP!", clamp(sp.x + (i - 1) * 160 * s, 200 * s, W - 200 * s), clamp(sp.y - i * 30 * s, 130 * s, H - 300 * s), 90 * s, "#ff6a5a", { sc: back(seg(t, t0 - 0.05, t0 + 0.25)), rot: -0.15 + 0.15 * i }); g.restore(); } });
  IDEAS.forEach((t0) => { if (t > t0 - 0.1 && t < t0 + 2.0) { const sp = toScreen(lili.position.clone().add(V(0, 1.35, 0))); const a = 1 - seg(t, t0 + 1.6, t0 + 2.0), sc = back(seg(t, t0 - 0.1, t0 + 0.35)) * s; g.save(); g.globalAlpha = a; g.translate(clamp(sp.x, 200 * s, W - 200 * s), Math.max(140 * s, sp.y)); g.scale(sc, sc);
    for (let i = 0; i < 10; i++) { const an = (i / 10) * PI * 2 + t; g.strokeStyle = "#ffe86a"; g.lineWidth = 8; g.beginPath(); g.moveTo(Math.cos(an) * 80, Math.sin(an) * 80); g.lineTo(Math.cos(an) * 110, Math.sin(an) * 110); g.stroke(); }
    g.fillStyle = "#ffe86a"; g.strokeStyle = "#2a1a3a"; g.lineWidth = 8; g.beginPath(); g.arc(0, -10, 58, 0, PI * 2); g.fill(); g.stroke(); g.fillStyle = "#b8b8c8"; rr(g, -28, 46, 56, 34, 8); g.fill(); g.stroke(); g.restore(); } });
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "See you next time!", W / 2, H * 0.64, 76 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "Lili's workshop stays on HappyHop Island!", W / 2, H * 0.75, 48 * s, "#ffc83a"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp3.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

function renderAt(t) {
  const sh = shot(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  animBob(t); animLili(t); animKlik(t); setProps(t); WV.update(t); setParticles(t);
  { const s2 = shot(t); camera.position.copy(s2.pos); camera.lookAt(s2.look); camera.updateMatrixWorld(); }
  const far = sh.pos.distanceTo(sh.look) > 25; WV.focus(far ? sh.look.clone() : sh.look); WV.sun.shadow.camera.left = WV.sun.shadow.camera.bottom = far ? -40 : -9; WV.sun.shadow.camera.right = WV.sun.shadow.camera.top = far ? 40 : 9; WV.sun.shadow.camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  const LT = t > LOGO0 && t < 8.8;
  if (LOGO && (LT || t > ENDC)) { const lt = LT ? t - LOGO0 : t - ENDC; const a = LT ? 1 - ss(seg(t, 8.0, 8.6)) : 1; LOGO.update(lt, a, t > ENDC ? seg(t, ENDC, ENDC + 0.5) : 0.25 * Math.min(seg(t, LOGO0, LOGO0 + 0.4), 1 - seg(t, 8.0, 8.6))); LOGO.camera.aspect = W / H; LOGO.camera.updateProjectionMatrix();
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(LOGO.scene, LOGO.camera); renderer.autoClear = true; }
  g2.filter = "saturate(1.12) contrast(1.05)"; g2.drawImage(renderer.domElement, 0, 0); g2.filter = "none";
  const vg = g2.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, H * 1.05); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(20,10,40,0.25)"); g2.fillStyle = vg; g2.fillRect(0, 0, W, H);
  overlay(t);
}
window.renderAt = renderAt; window.DUR = DUR;
window.frameData = () => out.toDataURL("image/jpeg", 0.93);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
