/* HAPPYHOP FRIENDS — Episode 2 "The Wobbly Bridge" (landscape 1920x1080, 30 fps, ~3 min)
   The old log over the creek is too wobbly. Bob's pole-vault plan ends in the mud; Lili plans a real bridge, Klik carries the
   beams, plank by plank it grows. Klik's stomp test pops a plank into the creek and his jump catapults Bob into the blueberry bush.
   Together they get the plank back, Klik learns: "Strong is good... but gentle is better!" Geese test the bridge, Bob loses his helmet again. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { makeLili, makeKlik, makeBob, blinkAt } from "./chars.js";
import { makeValley, makeProps, groundH, groundRaw, WATER_Y } from "./valley.js";
import { VO } from "./p2_vo.mjs";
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
/* ---------- the crossing on the west trail: local frame a = across the creek (east bank < 0 < west bank), s = downstream ---------- */
WV.bridge.visible = false;   // the old arched bridge is gone: the friends build the new one in this episode
const X0 = V(-13, 0, -5), AC = V(-0.938, 0, 0.347).normalize(), TG = V(0.347, 0, 0.938).normalize();
const Lc = (a, s) => X0.clone().addScaledVector(AC, a).addScaledVector(TG, s);
const aOf = (p) => (p.x - X0.x) * AC.x + (p.z - X0.z) * AC.z, sOf = (p) => (p.x - X0.x) * TG.x + (p.z - X0.z) * TG.z;
const _rc = new THREE.Raycaster(), _wc = new Map();   // creek water surface (read from the water ribbon itself)
const wY = (x, z) => { const k = Math.round(x * 20) + "," + Math.round(z * 20); let v = _wc.get(k); if (v === undefined) { WV.stream.updateMatrixWorld(true); _rc.set(V(x, 20, z), V(0, -1, 0)); const h = _rc.intersectObject(WV.stream, false); v = h.length ? h[0].point.y : groundRaw(x, z) - 0.36; _wc.set(k, v); } return v; };
const gH = (a, s) => { const p = Lc(a, s); return Math.max(groundH(p.x, p.z), wY(p.x, p.z) - 0.25); };
const ROTA = Math.atan2(-AC.z, AC.x);            // object rotation.y that lays its local +x along AC (local z = -TG)
const DECK = (a) => 0.80 + 0.078 * a;            // top of the planks
const PA = (i) => -1.8 + i * 0.45;               // plank centres along a
/* timeline anchors */
const FALL = 3.45, SPL1 = 3.75, LOGO0 = 5.0, STAND = 8.6, RUN0 = 31.4, VAULT0 = 33.0, VTOP = 34.4, VBACK = 35.2, MUDT = 36.2, HFIX0 = 41.6, HFIX1 = 42.3, IDEA = 43.6, HAMT = 46.6,
  BEAM_UP = 56.6, CARRY1 = 59.4, SLIDE1 = 62.0, BEAM_DOWN = 62.6, PT = (i) => 65.6 + 1.9 * i, STOMP = 93.0, CATA = 102.1, BUSH_T = 103.7, POP = 106.0,
  GRAB0 = 128.6, GRAB1 = 130.4, THROW = 133.0, CATCH = 133.9, PLACE0 = 137.8, PLACE1 = 140.2, TAP2 = 140.9, ROPE_T = 143.6, ROPE_C = 144.3, RAILS = 146.6,
  LCROSS0 = 150.6, KCROSS0 = 151.4, KCROSS1 = 155.6, GEESE0 = 170.6, GHOP = 177.6, FREEZE1 = 179.0, CHEER = 179.3, HOFF = 179.9, HSPL = 180.7, ENDC = 186.0;
/* places */
const B_E = Lc(-2.7, 1.0), L_E = Lc(-3.1, -0.35), K_E = Lc(-3.4, 2.1), BUSHP = Lc(3.85, 1.15), BASK0 = Lc(-3.7, -0.95), BASK1 = Lc(3.05, -1.45);
const POLE0 = Lc(-4.75, 1.5), RUNA = Lc(-6.2, 1.6), RUNB = Lc(-1.55, 1.6), TIP = Lc(-0.05, 1.6), MUD = Lc(-2.95, 1.65);
const BPILE = Lc(-4.2, -2.45), PSTACK = Lc(-3.35, -1.55), BH = Lc(-2.75, -1.1), ROCKP = Lc(0.3, 5.3), ROCKW = Lc(2.15, 5.2), KCATCH = Lc(-1.75, 5.0);
const PL_IN_WATER = Lc(0.25, 2.3), PL_STUCK = Lc(1.0, 5.05);

/* ---------- set pieces ---------- */
WV.trees.forEach((tr) => { const a = aOf(tr.position), s = sOf(tr.position); if (a < -3.5 && a > -6.5 && s < -2 && s > -4.5) { tr.position.addScaledVector(AC, -3.2); tr.position.y = groundH(tr.position.x, tr.position.z); } });
const woodM = mat("#c89a5a", 0.75, 0, { sheen: 0.3 }), woodD = mat("#a87a42", 0.8), barkM = mat("#7a5232", 0.9), ropeM = mat("#d8b878", 0.85);
const plankT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d"); g.fillStyle = "#d4a464"; g.fillRect(0, 0, 256, 64); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(120,70,30,${0.15 + 0.2 * hash(i)})`; g.lineWidth = 1 + 2 * hash(i * 3); g.beginPath(); const y = hash(i * 7) * 64; g.moveTo(0, y); g.bezierCurveTo(80, y + 6 * Math.sin(i), 170, y - 6, 256, y + 3); g.stroke(); }
  g.fillStyle = "#6a4a2a"; for (const x of [18, 238]) for (const y of [20, 44]) { g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const plankM = mat("#ffffff", 0.7, 0, { map: plankT });
// the old log (cold open)
const LOG = new THREE.Group(); { const l = mesh(new THREE.CylinderGeometry(0.13, 0.15, 4.7, 14), barkM); l.rotation.z = PI / 2; LOG.add(l); for (const s of [-1, 1]) { const e = mesh(new THREE.CircleGeometry(0.13, 16), mat("#e0b880", 0.8)); e.position.x = s * 2.35; e.rotation.y = s * PI / 2; LOG.add(e); } LOG.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.3, 6), barkM, 0.6, 0.16, 0).rotateZ(0.5)); } scene.add(LOG);
// Bob's long stick (bamboo)
const POLE = new THREE.Group(); { const pm2 = mat("#9ccf5a", 0.5, 0, { clearcoat: 0.4 }); const L = 1.75; POLE.add(mesh(new THREE.CylinderGeometry(0.025, 0.03, L, 10), pm2, 0, L / 2, 0)); for (let k = 1; k < 5; k++) POLE.add(mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 14), mat("#7aa83a", 0.5), 0, (k / 5) * L, 0).rotateX(PI / 2)); } scene.add(POLE);
// mud puddle
const MUDM = mesh(new THREE.CircleGeometry(0.62, 28), mat("#6a4a2a", 0.25, 0, { clearcoat: 0.8, clearcoatRoughness: 0.2 })); MUDM.rotation.x = -PI / 2; MUDM.scale.set(1.25, 1, 1); MUDM.position.set(MUD.x, groundH(MUD.x, MUD.z) + 0.012, MUD.z); MUDM.receiveShadow = true; MUDM.castShadow = false; scene.add(MUDM);
const mudSpots = new THREE.Group(); for (let i = 0; i < 6; i++) { const m = mesh(new THREE.SphereGeometry(0.045 + 0.02 * hash(i), 10, 8), mat("#6a4a2a", 0.4, 0, { clearcoat: 0.5 })); m.scale.set(1, 0.6, 0.35); const a = -0.9 + i * 0.36, y = -0.12 + 0.1 * hash(i * 3); m.position.set(Math.sin(a) * 0.245, y, Math.cos(a) * 0.24); m.lookAt(Math.sin(a) * 2, y, Math.cos(a) * 2); mudSpots.add(m); } RB.P.body.add(mudSpots);
// the bridge frame: two beams with cross braces and four posts (carried in one piece by Klik)
const FRAME = new THREE.Group(); { const BL_ = 4.8; for (const s of [-0.5, 0.5]) FRAME.add(mesh(new THREE.BoxGeometry(BL_, 0.12, 0.13), woodD, 0, -0.06, s)); for (const x of [-2.25, 0, 2.25]) FRAME.add(mesh(new THREE.BoxGeometry(0.1, 0.08, 1.0), woodD, x, -0.1, 0));
  FRAME.userData.posts = []; for (const x of [-2.15, 2.15]) for (const s of [-0.62, 0.62]) { const p = mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.78, 10), woodD, x, 0.33, s); FRAME.add(p); const cap_ = mesh(new THREE.SphereGeometry(0.06, 10, 8), woodM, x, 0.73, s); FRAME.add(cap_); FRAME.userData.posts.push(V(x, 0.7, s)); } } scene.add(FRAME);
// planks
const PLANKS = []; for (let i = 0; i < 9; i++) { const p = mesh(new RoundedBoxGeometry(0.4, 0.06, 1.3, 2, 0.015), plankM); scene.add(p); PLANKS.push(p); }
// hammer, rope coil, rails, throw-rope
const HAMMER = new THREE.Group(); { HAMMER.scale.setScalar(1.3); HAMMER.add(mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.24, 8), mat("#c07a3a", 0.5), 0, -0.08, 0)); HAMMER.add(mesh(new RoundedBoxGeometry(0.11, 0.045, 0.045, 2, 0.01), mat("#9aa0a6", 0.3, 0.85), 0, 0.04, 0)); } scene.add(HAMMER);
const COIL = mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 20), ropeM); scene.add(COIL);
let ropeMesh = null; const setRopeLine = (pts) => { if (ropeMesh) { scene.remove(ropeMesh); ropeMesh.geometry.dispose(); ropeMesh = null; } if (!pts) return; ropeMesh = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.016, 6, false), ropeM); scene.add(ropeMesh); };
const RAIL = []; for (let k = 0; k < 2; k++) { const r = new THREE.Mesh(new THREE.BufferGeometry(), ropeM); r.castShadow = true; scene.add(r); RAIL.push(r); }
// blueberry bush (big) + a few small ones around the meadow side
const BUSH = new THREE.Group(); { const bm = [mat("#3f9a3a", 0.8, 0, { sheen: 0.6 }), mat("#4fb040", 0.8, 0, { sheen: 0.6 })], berry = mat("#3a4ad8", 0.25, 0, { clearcoat: 1 });
  for (let k = 0; k < 8; k++) { const r = 0.42 + 0.18 * hash(k + 3); const a = k * 0.8; BUSH.add(mesh(new THREE.IcosahedronGeometry(r, 2), bm[k % 2], Math.cos(a) * 0.45 * (k ? 1 : 0), 0.45 + 0.25 * hash(k), Math.sin(a) * 0.45 * (k ? 1 : 0))); }
  for (let k = 0; k < 140; k++) { const a = hash(k * 3.1) * PI * 2, e = hash(k * 5.7) * 1.2 - 0.2; const r = 0.86; BUSH.add(mesh(new THREE.SphereGeometry(0.065, 10, 8), berry, Math.cos(a) * Math.cos(e) * r, 0.55 + Math.sin(e) * r * 0.75, Math.sin(a) * Math.cos(e) * r)); } }
BUSH.scale.setScalar(0.75); BUSH.position.set(BUSHP.x, groundH(BUSHP.x, BUSHP.z) - 0.05, BUSHP.z); scene.add(BUSH);
for (const [a, s, sc] of [[4.6, -1.9, 0.55], [5.4, 2.4, 0.6], [3.4, 3.6, 0.45], [-5.6, -3.4, 0.5], [-6.6, 3.2, 0.55]]) { const b = BUSH.clone(); b.scale.setScalar(sc * 0.75); const p = Lc(a, s); b.position.set(p.x, groundH(p.x, p.z) - 0.04, p.z); b.rotation.y = a * 2; scene.add(b); }
// rocks downstream where the plank gets stuck, reeds along the banks
const rockM2 = mat("#b8b4a8", 0.85, 0, { flatShading: true }); for (const [a, s, r] of [[0.45, 5.55, 0.3], [1.05, 5.5, 0.25], [-0.5, 5.7, 0.2], [1.6, 5.9, 0.35], [-1.4, 6.3, 0.3]]) { const p = Lc(a, s); const m = mesh(new THREE.DodecahedronGeometry(r, 0), rockM2); m.position.set(p.x, wY(p.x, p.z) - r * 0.35, p.z); m.rotation.set(a, s, 0); scene.add(m); }
{ const reedM = mat("#6aa83a", 0.6), catM = mat("#7a4a2a", 0.7); for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1; const s = -7 + hash(i * 3) * 16; if (Math.abs(s) < 1.6 || (s > 0.6 && s < 2.4) || (s > 4.0 && s < 6.8)) continue; const a = side * (1.15 + 0.35 * hash(i * 7)); const p = Lc(a, s); const h = 0.6 + 0.5 * hash(i); const r = new THREE.Group();
  for (let k = 0; k < 3; k++) { const b = mesh(new THREE.CylinderGeometry(0.008, 0.012, h, 5), reedM, (k - 1) * 0.04, h / 2, 0); b.rotation.z = (k - 1) * 0.12; r.add(b); } r.add(mesh(new THREE.CapsuleGeometry(0.022, 0.1, 4, 8), catM, 0, h + 0.02, 0)); r.position.set(p.x, groundH(p.x, p.z) - 0.02, p.z); r.userData.ph = hash(i) * 6; scene.add(r); (WV.reeds = WV.reeds || []).push(r); } }
// a little signpost: Blueberry Meadow (picture only, no words)
{ const sp = new THREE.Group(); sp.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.1, 8), barkM, 0, 0.55, 0)); const bt = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#e8c890"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#3a4ad8"; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(70 + (k % 4) * 24 + (k > 3 ? 12 : 0), 50 + (k > 3 ? 26 : 0), 13, 0, 7); g.fill(); } g.fillStyle = "#4fb040"; g.beginPath(); g.ellipse(70, 30, 22, 10, -0.4, 0, 7); g.fill();
  g.fillStyle = "#7a4a2a"; g.beginPath(); g.moveTo(190, 40); g.lineTo(240, 64); g.lineTo(190, 88); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const board = mesh(new RoundedBoxGeometry(0.62, 0.32, 0.04, 2, 0.02), mat("#ffffff", 0.7, 0, { map: bt }), 0, 0.98, 0.03); sp.add(board); const p = Lc(-2.45, 3.3); sp.position.set(p.x, groundH(p.x, p.z), p.z); sp.rotation.y = ROTA + PI / 2; scene.add(sp); }
// geese: a mother goose and three goslings
function makeGoose(baby) { const g = new THREE.Group(); const wm = baby ? mat("#ffe266", 0.9, 0, { sheen: 1, sheenColor: new THREE.Color("#fff6b0") }) : mat("#fbfbf4", 0.6, 0, { sheen: 0.6 }); const om = mat("#ff9a2a", 0.4); const s = baby ? 0.45 : 1;
  const body = new THREE.Group(); g.add(body); const bd = mesh(new THREE.SphereGeometry(0.2 * s, 20, 14), wm, 0, 0.3 * s, 0); bd.scale.set(0.85, 0.8, 1.25); body.add(bd); const tail = mesh(new THREE.ConeGeometry(0.07 * s, 0.14 * s, 8), wm, 0, 0.36 * s, -0.25 * s); tail.rotation.x = -1.0; body.add(tail);
  const neck = new THREE.Group(); neck.position.set(0, 0.38 * s, 0.17 * s); body.add(neck); neck.add(mesh(new THREE.CylinderGeometry(0.045 * s, 0.06 * s, (baby ? 0.12 : 0.3) * s / s * s, 10), wm, 0, (baby ? 0.06 : 0.15) * s, 0));
  const head = new THREE.Group(); head.position.y = (baby ? 0.14 : 0.32) * s; neck.add(head); head.add(mesh(new THREE.SphereGeometry(0.075 * s * (baby ? 1.5 : 1), 16, 12), wm));
  const beak = mesh(new THREE.ConeGeometry(0.03 * s * (baby ? 1.4 : 1), 0.1 * s, 8), om, 0, -0.01 * s, 0.1 * s * (baby ? 1.3 : 1)); beak.rotation.x = PI / 2; head.add(beak);
  for (const x of [-1, 1]) { head.add(mesh(new THREE.SphereGeometry(0.016 * s * (baby ? 1.6 : 1), 8, 6), mat("#111111", 0.1, 0, { clearcoat: 1 }), x * 0.05 * s * (baby ? 1.4 : 1), 0.02 * s, 0.05 * s * (baby ? 1.3 : 1))); }
  const legs = []; for (const x of [-1, 1]) { const l = new THREE.Group(); l.position.set(x * 0.07 * s, 0.17 * s, 0); g.add(l); l.add(mesh(new THREE.CylinderGeometry(0.012 * s, 0.012 * s, 0.17 * s, 6), om, 0, -0.085 * s, 0)); const ft = mesh(new THREE.BoxGeometry(0.08 * s, 0.015 * s, 0.09 * s), om, 0, -0.17 * s, 0.03 * s); l.add(ft); legs.push(l); }
  g.userData = { body, neck, head, legs, baby }; g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); scene.add(g); return g; }
const GEESE = [makeGoose(false), makeGoose(true), makeGoose(true), makeGoose(true)];
// berries on Bob's helmet after the bush (and on the flying copy)
const hatBerries = (() => { const g = new THREE.Group(); const bm = mat("#3a4ad8", 0.25, 0, { clearcoat: 1 }), lf = mat("#4fb040", 0.7, 0, { side: THREE.DoubleSide }); for (let k = 0; k < 5; k++) g.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), bm, -0.06 + k * 0.03, 0.16 + 0.02 * hash(k), 0.02 * Math.sin(k * 2))); const leaf = mesh(new THREE.PlaneGeometry(0.1, 0.05), lf, 0.05, 0.18, -0.02); leaf.rotation.set(-0.6, 0.4, 0.3); g.add(leaf); return g; })();
RB.P.hatShell.add(hatBerries); const flyBerries = hatBerries.clone(); flyHat.add(flyBerries);

/* ---------- motion: keyed tracks -> pure functions of t (with smoothed heading + walk phase tables) ---------- */
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
function keyTrack(keys) { // keys: [t, V pos, ry|V target|null]
  return (t) => { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1];
    if (!b || t < a[0]) return { p: a[1].clone(), face: a[2] ?? null }; const same = a[1].distanceTo(b[1]) < 1e-4; if (same) return { p: a[1].clone(), face: a[2] ?? null };
    const d = b[0] - a[0], u = (t - a[0]) / d, r = Math.min(0.3, 0.45 / d); let k; if (u < r) k = (u * u) / (2 * r * (1 - r)); else if (u > 1 - r) k = 1 - ((1 - u) * (1 - u)) / (2 * r * (1 - r)); else k = (u - r / 2) / (1 - r);
    return { p: lerpV(a[1], b[1], k), face: null }; }; }
/* ---------- surfaces: bank, creek bed, deck (with bounces) ---------- */
const BOUNCES = [[STOMP, 0.1], [CATA, 0.17], [GHOP + 0.1, 0.03]];
const bounce = (t, a) => { let y = 0; for (const [t0, A] of BOUNCES) { const d = t - t0; if (d > 0 && d < 2) y -= A * Math.exp(-d * 4) * Math.sin(d * 18) * Math.cos((a / 2.4) * PI / 2); } return y; };
const onDeck = (p, t) => { const a = aOf(p), s = sOf(p); return t > BEAM_DOWN && Math.abs(s) < 0.68 && a > -2.35 && a < 2.35; };
function surfaceY(p, t) { const g = groundH(p.x, p.z); if (onDeck(p, t)) return Math.max(g, DECK(aOf(p)) + 0.032 + bounce(t, aOf(p))); return g; }
/* ---------- character tracks ---------- */
const LOGA = (a) => { const e = Lc(-2.3, 0.8), w = Lc(2.3, 0.8); return lerp(groundH(e.x, e.z), groundH(w.x, w.z), (a + 2.3) / 4.6) + 0.16; };
const bobKeys = keyTrack([[0, Lc(-0.35, 0.8), Lc(3, 0.8)], [STAND, Lc(-0.2, 1.1), Lc(3, 0.8)], [9.4, Lc(-0.2, 1.1), null], [10.8, B_E, null], [11.6, B_E, Lc(0, 1)], [14.6, B_E, Lc(0, 1)], [15.4, B_E, BUSHP], [22.4, B_E, BUSHP], [23.6, B_E, Lc(0, 2.5)],
  [26.9, B_E, Lc(0, 2.5)], [27.5, POLE0.clone().add(AC.clone().multiplyScalar(0.3)), POLE0], [28.1, POLE0.clone().add(AC.clone().multiplyScalar(0.3)), POLE0], [30.4, RUNA, null], [30.8, RUNA, TIP]]);
const bobKeys2 = keyTrack([[40.6, MUD, Lc(0, 2.5)], [42.6, MUD, Lc(0, 2.5)], [43.4, B_E, L_E], [49.6, B_E, L_E], [50.6, Lc(-1.9, 0.6), Lc(-4.2, -2.4)], [54.4, Lc(-1.9, 0.6), Lc(-4.2, -2.4)], [55.6, Lc(-5.9, -1.1), Lc(-4.2, -2.4)], [57.0, Lc(-5.9, -1.1), Lc(-4.2, -2.4)],
  [57.4, Lc(-5.9, -1.1), Lc(-4.2, 0)], [62.8, Lc(-5.9, -1.1), Lc(0, 0)], [64.6, BH, Lc(0, 0)], [84.0, BH, Lc(0, 2)], [86.8, BH, Lc(0, 0)], [87.8, Lc(-2.15, 0.25), Lc(2, 0.25)], [89.2, Lc(-2.15, 0.25), Lc(2, 0.25)], [90.0, Lc(-2.75, 0.6), Lc(0, 0)],
  [97.0, Lc(-2.75, 0.6), Lc(0, 0)], [98.0, Lc(-0.62, 0.05), Lc(0, 0)], [CATA, Lc(-0.62, 0.05), Lc(0, 0)]]);
const BWEST = Lc(3.1, 0.55), BW = Lc(2.55, 0.8);
const bobKeys3 = keyTrack([[POP + 0.4, BWEST, Lc(-1, 0.3)], [112.0, BWEST, Lc(-1, 0.3)], [112.6, BWEST, ROCKP], [119.8, BWEST, ROCKP], [120.4, BWEST, Lc(-1, 0.3)], [126.0, BWEST, Lc(-1, 0.3)], [128.4, ROCKW, ROCKP], [THROW + 0.6, ROCKW, KCATCH],
  [134.4, ROCKW, KCATCH], [137.4, BW, Lc(-1, 0)], [ROPE_C + 0.1, BW, Lc(-1, 0)], [ROPE_C + 0.4, BW, Lc(2.15, 0.62)], [RAILS, BW, Lc(2.15, 0.62)], [147.2, BW, Lc(-1, 0)], [155.8, BW, Lc(-1, 0)], [156.4, Lc(3.1, 0.6), Lc(2.9, -0.3)],
  [158.4, Lc(3.1, 0.6), Lc(2.9, -0.3)], [159.4, Lc(3.0, 0.9), BUSHP], [161.4, Lc(3.0, 0.9), BUSHP], [161.8, Lc(3.0, 0.9), Lc(1.5, 1.4)], [169.9, Lc(3.0, 0.9), Lc(1.5, 1.4)], [170.8, Lc(2.9, 0.95), Lc(-1, 0.3)]]);
const LIL_E2 = Lc(-2.95, -0.55);
function liliPlankSpot(i) { return Lc(PA(i) - 0.62, -0.1); }
const liliBuild = (() => { const K = [[62.8, LIL_E2, Lc(0, 0)], [64.6, liliPlankSpot(0), Lc(2, -0.1)]]; for (let i = 0; i < 9; i++) { K.push([PT(i) + 0.9, liliPlankSpot(i), Lc(2, -0.1)]); if (i < 8) K.push([PT(i + 1) - 0.75, liliPlankSpot(i + 1), Lc(2, -0.1)]); } K.push([82.0, liliPlankSpot(8), Lc(-2, 0)], [83.6, LIL_E2, Lc(1, 2)]); return keyTrack(K); })();
const liliKeys = keyTrack([[0, L_E, Lc(0, 0.8)], [11.6, L_E, Lc(0, 0.8)], [14.6, L_E, BUSHP], [22.4, L_E, BUSHP], [23.6, L_E, B_E], [27, L_E, B_E], [28.5, L_E, Lc(-3, 1.6)], [42.8, L_E, Lc(-3, 1.6)], [43.4, L_E, Lc(0, 0.5)], [49.4, L_E, Lc(0, 0.5)],
  [50.0, L_E, K_E], [52.2, L_E, K_E], [55.0, L_E, K_E], [55.8, LIL_E2, Lc(-4.2, -2)], [62.8, LIL_E2, Lc(0, 0)]]);
const liliKeys2 = keyTrack([[83.6, LIL_E2, Lc(1, 2)], [86.6, LIL_E2, Lc(0, 0)], [90.0, Lc(-3.25, -0.2), Lc(0, 0)], [101.6, Lc(-3.25, -0.2), Lc(0, 0)], [102.4, Lc(-3.25, -0.2), BUSHP], [108.6, Lc(-3.25, -0.2), BUSHP], [112.0, Lc(-3.25, -0.2), ROCKP],
  [115.2, Lc(-3.25, -0.2), null], [121.0, Lc(-3.25, -0.2), K_E], [123.6, Lc(-3.25, -0.2), BWEST], [126.0, Lc(-3.25, -0.2), ROCKP], [135.0, Lc(-3.25, -0.2), ROCKP], [136.6, Lc(-2.5, -0.35), Lc(0, 0)], [140.2, Lc(-2.5, -0.35), Lc(0, 0)],
  [140.8, Lc(-0.62, -0.15), Lc(2, -0.15)], [142.0, Lc(-0.62, -0.15), Lc(2, -0.15)], [142.6, Lc(-2.45, 0.45), BW], [ROPE_C + 0.2, Lc(-2.45, 0.45), BW], [ROPE_C + 0.5, Lc(-2.4, 0.4), Lc(-2.15, 0.62)], [RAILS, Lc(-2.4, 0.4), Lc(-2.15, 0.62)],
  [147.2, Lc(-2.4, 0.4), Lc(0, 0)], [148.2, Lc(-3.0, -0.45), Lc(0, 0)], [150.4, Lc(-3.0, -0.45), BASK0], [150.9, BASK0.clone().add(AC.clone().multiplyScalar(0.4)), BASK0], [151.3, BASK0.clone().add(AC.clone().multiplyScalar(0.4)), BASK0], [151.8, Lc(-2.9, -0.25), Lc(2, -0.25)],
  [156.3, Lc(2.5, -0.25), null], [157.0, Lc(3.35, -1.15), Lc(-1, -0.3)], [157.6, Lc(3.35, -1.15), Lc(-1, -0.3)], [158.4, Lc(3.95, 0.2), BUSHP], [164.8, Lc(3.95, 0.2), BUSHP], [165.4, Lc(3.95, 0.2), Lc(1.5, 0.2)], [170.2, Lc(3.95, 0.2), Lc(1.5, 0.2)], [171.0, Lc(3.35, 0.35), Lc(-1, 0.3)]]);
const klikKeys = keyTrack([[0, K_E, Lc(0, 0.8)], [14.0, K_E, Lc(0, 0.8)], [14.6, K_E, BUSHP], [22.4, K_E, BUSHP], [23.6, K_E, B_E], [27.0, K_E, B_E], [28.5, K_E, Lc(-3, 1.6)], [49.4, K_E, Lc(-3, 1.6)], [50.0, K_E, L_E], [54.6, K_E, L_E],
  [56.2, Lc(-4.2, -1.95), Lc(-4.2, -2.6)], [BEAM_UP, Lc(-4.2, -1.95), Lc(-4.2, -2.6)], [CARRY1, Lc(-4.2, 0.0), null], [SLIDE1, Lc(-2.75, 0.0), null], [BEAM_DOWN + 0.3, Lc(-2.75, 0.0), null], [64.4, Lc(-3.6, 0.95), Lc(0, 0)],
  [89.4, Lc(-3.6, 0.95), Lc(0, 0)], [91.4, Lc(0.15, 0.0), null], [96.2, Lc(0.15, 0.0), null], [97.2, Lc(-2.85, -0.75), Lc(0, 0)], [101.5, Lc(-2.85, -0.75), Lc(0, 0)]]);
const klikKeys2 = keyTrack([[CATA, Lc(-1.75, -0.05), BUSHP], [104.6, Lc(-1.75, -0.05), BUSHP], [105.6, Lc(-2.9, 0.6), BUSHP], [109, Lc(-2.9, 0.6), Lc(0, 0.6)], [112.0, Lc(-2.9, 0.6), ROCKP], [126.8, Lc(-2.9, 0.6), ROCKP], [130.0, KCATCH, ROCKW],
  [135.4, KCATCH, ROCKW], [137.2, Lc(-2.5, 0.0), null], [137.7, Lc(-0.85, 0.0), Lc(0, 0)], [PLACE1, Lc(-0.85, 0.0), Lc(0, 0)], [141.2, Lc(-2.95, 0.85), Lc(0, 0)], [KCROSS0, Lc(-2.6, 0.05), null], [KCROSS1, Lc(2.6, 0.05), null],
  [156.0, Lc(2.9, -0.3), Lc(1, -0.3)], [158.0, Lc(2.9, -0.3), Lc(1, -0.3)], [159.0, Lc(4.75, 1.0), BUSHP], [165.4, Lc(4.75, 1.0), BUSHP], [169.6, Lc(4.75, 1.0), BUSHP], [171.0, Lc(3.9, -0.15), Lc(-1, 0.3)]]);
/* special paths */
const PLEN = 1.75;
const vaultTh = (t) => { if (t < VTOP) return lerp(1.0, 0.06, eio(seg(t, VAULT0, VTOP))); if (t < VBACK) return 0.06 + 0.07 * Math.sin((t - VTOP) * 9) * (1 - seg(t, VTOP, VBACK)); return lerp(0.06, 1.05, Math.pow(seg(t, VBACK, 35.85), 1.6)); };
const tipY = () => groundH(TIP.x, TIP.z);
const vaultTop = (t) => { const th = vaultTh(t); return TIP.clone().addScaledVector(AC, -Math.sin(th) * PLEN).setY(tipY() + Math.cos(th) * PLEN); };
const arc = (a, b, k, h) => { const p = lerpV(a, b, k); p.y += Math.sin(k * PI) * h; return p; };
function bobPos(t) {
  if (t < FALL) { const p = Lc(-0.35 + 0.04 * Math.sin(t * 3), 0.8); return { p, face: Lc(3, 0.8), y: LOGA(-0.35) + 0.13 }; }
  if (t < STAND) { const p0 = Lc(-0.35, 0.8).setY(LOGA(-0.35) + 0.13), p1 = Lc(-0.2, 1.1); p1.y = groundH(p1.x, p1.z) - 0.04; const k = seg(t, FALL, SPL1); const p = arc(p0, p1, k, 0.25); return { p, face: Lc(3, 0.8), y: p.y }; }
  if (t < VAULT0 - 0.0) { if (t > 31.0) { const k = seg(t, RUN0, VAULT0); return { p: lerpV(RUNA, RUNB, k * k * (3 - 2 * k) * 0.3 + k * 0.7), face: TIP }; } return bobKeys(t); }
  if (t < 35.85) { const top = vaultTop(t); const p = top.clone().addScaledVector(AC, -0.12); p.y -= 0.55; return { p, face: Lc(3, 1.6), y: p.y }; }
  if (t < MUDT) { const a = vaultTop(35.85).addScaledVector(AC, -0.12); a.y -= 0.55; const b = MUD.clone().setY(groundH(MUD.x, MUD.z) - 0.02); const p = arc(a, b, seg(t, 35.85, MUDT), 0.15); return { p, face: Lc(3, 1.6), y: p.y }; }
  if (t < 40.6) return { p: MUD.clone(), face: Lc(3, 1.6), y: groundH(MUD.x, MUD.z) - 0.02 };
  if (t < CATA) return bobKeys2(t);
  if (t < BUSH_T) { const a = Lc(-0.62, 0.05).setY(DECK(-0.62) + 0.03), b = BUSHP.clone().setY(groundH(BUSHP.x, BUSHP.z) + 0.4); const k = seg(t, CATA, BUSH_T); const p = arc(a, b, k, 2.3); return { p, face: Lc(5, 0.5), y: p.y }; }
  if (t < POP) { const p = BUSHP.clone(); return { p, face: Lc(-1, 0.3), y: groundH(p.x, p.z) + 0.05 - 0.55 * seg(t, BUSH_T, BUSH_T + 0.3) }; }
  if (t < POP + 0.4) { const a = BUSHP.clone().setY(groundH(BUSHP.x, BUSHP.z) - 0.5), b = BWEST.clone().setY(groundH(BWEST.x, BWEST.z)); const p = arc(a, b, seg(t, POP, POP + 0.4), 0.5); return { p, face: Lc(-1, 0.3), y: p.y }; }
  return bobKeys3(t); }
function liliPos(t) { if (t < 62.8) return liliKeys(t); if (t < 83.6) return liliBuild(t); return liliKeys2(t); }
function klikPos(t) { if (t < CATA - 0.6) return klikKeys(t);
  if (t < CATA) { const a = Lc(-2.85, -0.75).setY(groundH(Lc(-2.85, -0.75).x, Lc(-2.85, -0.75).z)), b = Lc(-1.75, -0.05).setY(DECK(-1.75) + 0.032); const p = arc(a, b, seg(t, CATA - 0.6, CATA), 0.45); return { p, face: Lc(0, 0), y: p.y }; }
  return klikKeys2(t); }
/* heading + phase tables */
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
const JUMPS = { bob: [[CHEER, 0.6, 0.32]], lili: [[84.0, 0.5, 0.22], [CHEER + 0.05, 0.6, 0.3]], klik: [[14.4, 0.35, 0.12], [38.6, 0.4, 0.14], [39.3, 0.4, 0.14], [92.6, 0.4, 0.16], [STOMP + 0.05, 0.5, 0.22], [CHEER + 0.1, 0.55, 0.28]] };
const jumpY = (who, t) => { let y = 0; for (const [t0, d, h] of JUMPS[who]) if (t > t0 && t < t0 + d) y += Math.sin(seg(t, t0, t0 + d) * PI) * h; return y; };
const jumpK = (who, t) => { for (const [t0, d] of JUMPS[who]) if (t > t0 - 0.12 && t < t0 + d + 0.12) return seg(t, t0 - 0.12, t0 + d + 0.12); return -1; };
const poseOf = (who) => (t) => { const fn = who === "bob" ? bobPos : who === "lili" ? liliPos : klikPos, T = who === "bob" ? TB : who === "lili" ? TL : TK; const r = fn(t); const y = r.y !== undefined ? r.y : surfaceY(r.p, t);
  return { x: r.p.x, y: y + jumpY(who, t), z: r.p.z, ry: T.ry(t) }; };
const bobPose = poseOf("bob"), liliPose = poseOf("lili"), klikPose = poseOf("klik");
/* geese: one path across the bridge, the goslings follow; everybody stops for a moment after the little hop */
const GPATH = new THREE.CatmullRomCurve3([Lc(-4.8, 0.0), Lc(-2.4, 0.0), Lc(0, 0.0), Lc(2.4, 0.0), Lc(3.3, -1.3), Lc(4.0, -2.6), Lc(5.5, -4.2)]); const GL = GPATH.getLength();
const gDist = (t, i) => { const t0 = GEESE0 + i * 0.75; let d = Math.max(0, t - t0); const pause = Math.max(0, Math.min(t, FREEZE1 + 0.2) - (GHOP + 0.25)); d -= pause; return Math.max(0, d) * 0.8; };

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
const hand = (rig, side) => { const a = side > 0 ? rig.P.armL : rig.P.armR; const h = a.userData.hand || a.userData.paw || a.userData.fo || a; return h.getWorldPosition(V()); };
const hands = (rig) => hand(rig, 1).add(hand(rig, -1)).multiplyScalar(0.5);
const fwdOf = (c) => V(Math.sin(c.rotation.y), 0, Math.cos(c.rotation.y));
const slot = (i, t) => { const a = PA(i); return Lc(a, 0).setY(DECK(a) - 0.03 + bounce(t, a)); };
const setLocal = (o, p, extraY = 0) => { o.position.copy(p); o.rotation.set(0, ROTA + extraY, 0); };
function setProps(t) {
  bob.updateMatrixWorld(true); lili.updateMatrixWorld(true); klik.updateMatrixWorld(true);
  // old log: Bob balances, it rolls, drops into the creek, floats away
  { let p = Lc(0, 0.8).setY(LOGA(0) - 0.03), roll = 0, tilt = 0; if (t > FALL - 0.4) roll = -3 * ss(seg(t, FALL - 0.4, SPL1)); if (t > FALL) { const k = seg(t, FALL, FALL + 0.6); p.y = lerp(p.y, wY(p.x, p.z) + 0.02, k * k); const d = Math.max(0, t - FALL - 0.6); p.addScaledVector(TG, d * 0.9 + 0.1 * d * d); tilt = 0.25 * ss(seg(t, FALL, FALL + 1.2)); p.y += 0.02 * Math.sin(t * 2); }
    else p.y += 0.012 * Math.sin(t * 9); LOG.visible = t < 13; setLocal(LOG, p, tilt); LOG.rotateX(roll); }
  // the stick
  { POLE.visible = t < 46; let base, th = PI / 2, yaw = ROTA + PI / 2;
    if (t < 27.6) { base = Lc(-5.0, 0.6); base.y = groundH(base.x, base.z) + 0.03; POLE.position.copy(base); POLE.rotation.set(0, ROTA, 0); POLE.rotateX(-PI / 2); }
    else if (t < VAULT0) { const hp = hands(RB); const f = fwdOf(bob); const tilt = t > 31.6 ? lerp(PI / 2, 1.0, seg(t, 32.4, VAULT0)) : PI / 2 - 0.05; base = hp.clone().addScaledVector(f, -0.35 * Math.sin(tilt)); POLE.position.copy(base); POLE.rotation.set(0, bob.rotation.y, 0); POLE.rotateX(tilt); }
    else if (t < 37.4) { const th2 = t < 35.85 ? vaultTh(t) : lerp(1.05, 1.38, ss(seg(t, 35.85, 36.4))); POLE.position.copy(TIP).setY(tipY()); POLE.rotation.set(0, ROTA + PI / 2, 0); POLE.rotateX(-0 ); POLE.rotation.set(0, 0, 0); POLE.lookAt(TIP.clone().addScaledVector(AC, -1)); POLE.rotateX(th2); }
    else { const d = t - 37.4; const p = TIP.clone().addScaledVector(TG, d * 0.6).addScaledVector(AC, -0.6); p.y = wY(p.x, p.z) + 0.02; POLE.position.copy(p); POLE.rotation.set(0, ROTA + 0.3 * Math.sin(d * 0.5), 0); POLE.rotateZ(-PI / 2); } }
  // beams frame: on the pile -> lifted -> carried sideways -> slid over the creek -> lowered onto both banks
  { let c, pitch = 0; const kp = klikPose(t); const over = V(kp.x, kp.y + 0.72, kp.z);
    if (t < BEAM_UP) c = BPILE.clone().setY(groundH(BPILE.x, BPILE.z) + 0.13);
    else if (t < BEAM_UP + 0.45) { const k = ss(seg(t, BEAM_UP, BEAM_UP + 0.45)); c = lerpV(BPILE.clone().setY(groundH(BPILE.x, BPILE.z) + 0.13), over.clone().addScaledVector(TG, -0.45), k); }
    else if (t < CARRY1 + 0.2) { c = over.clone().addScaledVector(TG, -0.45 * (1 - seg(t, CARRY1 - 0.6, CARRY1))); c.y += 0.02 * Math.sin(t * 13); }
    else if (t < SLIDE1) { const k = seg(t, CARRY1 + 0.2, SLIDE1); const aC = lerp(-4.2, 0.0, ss(k)); const lead = Math.min(1, k * 1.25); c = Lc(aC, 0).setY(over.y); pitch = -0.1 * lead; }
    else if (t < BEAM_DOWN) { const k = ss(seg(t, SLIDE1, BEAM_DOWN)); c = Lc(0, 0).setY(lerp(over.y - 0.25, DECK(0) - 0.03, k)); pitch = lerp(-0.1, Math.atan(0.078), k); }
    else { c = Lc(0, 0).setY(DECK(0) - 0.03 + bounce(t, 0) * 0.8); pitch = Math.atan(0.078); }
    setLocal(FRAME, c); FRAME.rotateZ(pitch); }
  // planks: stack -> Bob -> Lili -> slot; plank 4 pops out at the stomp, drifts to the rocks, Bob pulls it out, throws it to Klik, Klik puts it back
  PLANKS.forEach((pl, i) => { const t0 = PT(i); const stackP = PSTACK.clone().setY(groundH(PSTACK.x, PSTACK.z) + 0.035 + (8 - i) * 0.065); let p, ry = 0, rx = 0, rz = 0;
    if (t < t0 - 1.25) p = stackP;
    else if (t < t0 - 0.95) p = arc(stackP, hands(RB).add(V(0, 0.02, 0)), seg(t, t0 - 1.25, t0 - 0.95), 0.15);
    else if (t < t0 - 0.6) { p = hands(RB).add(V(0, 0.02, 0)); ry = bob.rotation.y - ROTA - PI / 2; }
    else if (t < t0 - 0.15) { const a = hands(RB).add(V(0, 0.02, 0)), b = hands(RL).add(V(0, 0.02, 0)); p = arc(a, b, seg(t, t0 - 0.6, t0 - 0.15), 0.12); }
    else if (t < t0) p = lerpV(hands(RL).add(V(0, 0.02, 0)), slot(i, t), ss(seg(t, t0 - 0.15, t0)));
    else p = slot(i, t);
    if (i === 4 && t > STOMP) { const W1 = PL_IN_WATER.clone().setY(wY(PL_IN_WATER.x, PL_IN_WATER.z) + 0.01);
      if (t < 94.5) { const k = seg(t, STOMP, 94.5); p = arc(slot(4, STOMP), W1, k, 1.3); rx = k * 7; rz = k * 2; }
      else if (t < GRAB0) { const k = 1 - Math.pow(1 - seg(t, 94.5, 112.0), 1.6); p = lerpV(W1, PL_STUCK.clone().setY(wY(PL_STUCK.x, PL_STUCK.z) + 0.01), k); p.y += 0.012 * Math.sin(t * 2.3); ry = 0.6 * k + 0.08 * Math.sin(t * 0.7); rz = 0.05 * Math.sin(t * 1.9); }
      else if (t < GRAB1) { const k = ss(seg(t, GRAB0 + 0.6, GRAB1)); p = lerpV(PL_STUCK.clone().setY(wY(PL_STUCK.x, PL_STUCK.z) + 0.01), hands(RB).add(V(0, 0.05, 0)), k); p.x += 0.02 * Math.sin(t * 25) * (1 - k); ry = lerp(0.6, bob.rotation.y - ROTA - PI / 2, k); }
      else if (t < THROW) { p = hands(RB).add(V(0, 0.05, 0)); ry = bob.rotation.y - ROTA - PI / 2; }
      else if (t < CATCH) { const a = hands(RB).add(V(0, 0.05, 0)), b = klik.position.clone().add(V(0, 0.78, 0)); const k = seg(t, THROW, CATCH); p = arc(a, b, k, 1.0); ry = k * 3; rx = k * 4; }
      else if (t < PLACE0) { p = klik.position.clone().add(V(0, 0.78 + 0.02 * Math.sin(t * 12), 0)); ry = klik.rotation.y - ROTA; }
      else if (t < PLACE1) { const k = eio(seg(t, PLACE0, PLACE1)); p = lerpV(klik.position.clone().add(V(0, 0.78, 0)).addScaledVector(AC, 0.5), slot(4, t), k); p.y += 0.01 * Math.sin(t * 20) * (1 - k); ry = lerp(klik.rotation.y - ROTA, 0, k); }
      else p = slot(4, t); }
    pl.position.copy(p); pl.rotation.set(0, ROTA + ry, 0); pl.rotateX(rx); pl.rotateZ(rz + (t > t0 && !(i === 4 && t > STOMP && t < PLACE1) ? Math.atan(0.078) : 0)); pl.scale.setScalar(1); if (Math.abs(t - t0) < 0.25 && t > t0) pl.scale.set(1, 1 - 0.3 * bell(t, t0, t0 + 0.25), 1);
    if (i !== 4 && t > STOMP && t < STOMP + 0.4) { pl.position.y += 0.05 * bell(t, STOMP + i * 0.02, STOMP + 0.35); } });
  // hammer in Lili's right hand (from the backpack)
  HAMMER.visible = inW(t, HAMT - 0.3, 86.0) || inW(t, 140.3, 142.4); if (HAMMER.visible) { const hp = hand(RL, -1); const el = RL.P.armR.userData.fo.getWorldPosition(V()); const dir = hp.clone().sub(el).normalize(); HAMMER.quaternion.setFromUnitVectors(V(0, 1, 0), dir); HAMMER.position.copy(hp).addScaledVector(dir, 0.1); const sc = Math.min(ss(seg(t, HAMT - 0.3, HAMT)), 1 - ss(seg(t, 85.6, 86.0))) || (t > 140 ? Math.min(ss(seg(t, 140.3, 140.6)), 1 - ss(seg(t, 142.1, 142.4))) : 0); HAMMER.scale.setScalar(Math.max(0.001, t > 100 ? Math.min(ss(seg(t, 140.3, 140.6)), 1 - ss(seg(t, 142.1, 142.4))) : Math.min(ss(seg(t, HAMT - 0.3, HAMT)), 1 - ss(seg(t, 85.6, 86.0))))); }
  // rope: coil thrown to Bob, line between their hands, then two rails between the posts
  FRAME.updateMatrixWorld(true); const post = (k) => FRAME.localToWorld(FRAME.userData.posts[k].clone());
  COIL.visible = inW(t, 142.6, ROPE_C + 0.1); if (COIL.visible) { const lh = hand(RL, -1); if (t < ROPE_T) { COIL.position.copy(lh); } else { COIL.position.copy(arc(hand(RL, -1), hand(RB, 1), seg(t, ROPE_T, ROPE_C), 0.9)); } COIL.rotation.set(t * 6, t * 3, 0); }
  if (inW(t, ROPE_T, RAILS)) { const a = hand(RL, -1), b = t < ROPE_C ? COIL.position.clone() : hand(RB, 1); const sag = 0.25 * Math.min(1, a.distanceTo(b) / 3); const pts = []; for (let i = 0; i <= 12; i++) { const k = i / 12; const q = lerpV(a, b, k); q.y -= Math.sin(k * PI) * sag; pts.push(q); } setRopeLine(pts); } else setRopeLine(null);
  RAIL.forEach((r, k) => { r.visible = t > RAILS; if (!r.visible || r.userData.done === Math.round(t * 30)) return; const a = post(k === 0 ? 0 : 1), b = post(k === 0 ? 2 : 3); const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; const q = lerpV(a, b, u); q.y -= Math.sin(u * PI) * 0.07 * (1 - 0.6 * ss(seg(t, RAILS, RAILS + 0.4))); pts.push(q); } r.geometry.dispose(); r.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.018, 6, false); r.userData.done = Math.round(t * 30); });
  // basket: on the east bank, Lili carries it over, put down by the bush
  { const BK = PR.basket; BK.scale.setScalar(0.75); if (t < 151.0) { BK.position.copy(BASK0).setY(groundH(BASK0.x, BASK0.z)); BK.rotation.set(0, 0.4, 0); }
    else if (t < 158.2) { const hp = hands(RL); BK.position.copy(hp).add(V(0, -0.2, 0)).addScaledVector(fwdOf(lili), 0.12); BK.rotation.set(0, lili.rotation.y, 0); if (t > 157.8) BK.position.lerp(BASK1.clone().setY(groundH(BASK1.x, BASK1.z)), ss(seg(t, 157.8, 158.2))); }
    else { BK.position.copy(BASK1).setY(groundH(BASK1.x, BASK1.z)); BK.rotation.set(0, 0.9, 0); } PR.basketLid.rotation.x = t > 158.2 ? -1.5 : 0; }
  // bush shakes (Bob lands in it, picking)
  { const k = bell(t, BUSH_T, POP + 0.4) + 0.25 * bell(t, POP, POP + 0.5); BUSH.rotation.set(0.12 * Math.sin(t * 31) * k, 0, 0.12 * Math.cos(t * 27) * k); BUSH.scale.set(0.75 * (1 + 0.08 * k * Math.sin(t * 40)), 0.75 * (1 - 0.1 * k), 0.75 * (1 + 0.08 * k * Math.cos(t * 37))); if (t > 158.6 && t < 170) BUSH.rotation.z += 0.02 * Math.sin(t * 9); }
  // helmet: off at the splash (floats, Bob fishes it out), flips onto his head backwards at the mud, flies into the creek at the end
  hatBerries.visible = t > BUSH_T; flyBerries.visible = t > BUSH_T;
  let hatOn = !(inW(t, 3.55, 9.45) || inW(t, 35.9, 36.9) || t > HOFF); RB.P.hat.visible = hatOn; flyHat.visible = !hatOn; RB.P.hat.rotation.y = inW(t, 36.9, HFIX1) ? PI * (1 - ss(seg(t, HFIX0, HFIX1))) : 0;
  if (!hatOn) { const hb = RB.P.head.localToWorld(V(0, 0.12, 0)); flyHat.scale.setScalar(1);
    if (t < 9.45) { const HW = Lc(0.35, 1.65); const wy = wY(HW.x, HW.z) + 0.02; const drift = Lc(0.35 - 0.1 * seg(t, 4.1, 8.6), 1.65 + 0.25 * seg(t, 4.1, 8.6)).setY(wy + 0.015 * Math.sin(t * 2.5));
      if (t < 4.1) { const k = seg(t, 3.55, 4.1); flyHat.position.copy(arc(hb, drift, k, 0.6)); flyHat.rotation.set(k * PI, 0, k); }
      else if (t < 8.8) { flyHat.position.copy(drift); flyHat.rotation.set(PI, t * 0.3, 0.1 * Math.sin(t * 2)); }
      else if (t < 9.2) { flyHat.position.copy(lerpV(drift, hand(RB, 1), ss(seg(t, 8.8, 9.0)))); flyHat.rotation.set(PI, 0, 0); }
      else { const k = ss(seg(t, 9.2, 9.45)); flyHat.position.copy(lerpV(hand(RB, 1), hb, k)); flyHat.rotation.set(lerp(PI, 0, k), bob.rotation.y, 0); } }
    else if (t < 36.9) { const k = seg(t, 35.9, 36.9); flyHat.position.copy(arc(hb.clone().add(V(0, 0.3 * (1 - k), 0)), hb, k, 1.0)); flyHat.rotation.set(k * PI * 2, bob.rotation.y + k * PI, 0); }
    else { const W3 = Lc(1.2, 1.2); const wy = wY(W3.x, W3.z) + 0.02; const startP = bobPose(HOFF); const s0 = V(startP.x, startP.y + 0.82, startP.z);
      if (t < HSPL) { const k = seg(t, HOFF, HSPL); flyHat.position.copy(arc(s0, W3.clone().setY(wy), k, 0.7)); flyHat.rotation.set(k * 5, k * 2, 0); }
      else { const d = t - HSPL; const p = W3.clone().addScaledVector(TG, d * 0.45).addScaledVector(AC, -0.1 * Math.min(d, 3)); p.y = wY(p.x, p.z) + 0.015 * Math.sin(t * 2.5); flyHat.position.copy(p); flyHat.rotation.set(PI * 0.0, d * 0.5, 0.15 * Math.sin(t * 1.7)); } } }
  // geese
  GEESE.forEach((g, i) => { const d = gDist(t, i); const u = clamp(d / GL, 0, 0.999); const p = GPATH.getPointAt(u); const tg = GPATH.getTangentAt(u); const walking = d > 0 && d < GL && !(t > GHOP + 0.25 && t < FREEZE1 + 0.2);
    g.visible = t > GEESE0 - 0.5 && t < ENDC + 6; let y = surfaceY(p, t); if (i === 3 && inW(t, GHOP, GHOP + 0.35)) y += Math.sin(seg(t, GHOP, GHOP + 0.35) * PI) * 0.12;
    g.position.set(p.x, y, p.z); g.rotation.set(0, Math.atan2(tg.x, tg.z), 0); const ph = d * (g.userData.baby ? 9 : 5.5); const u_ = g.userData; u_.body.rotation.z = walking ? 0.14 * Math.sin(ph) : 0; u_.legs.forEach((l, j) => (l.rotation.x = walking ? 0.5 * Math.sin(ph + j * PI) : 0));
    u_.neck.rotation.x = walking ? 0.1 * Math.sin(ph * 2) : 0; u_.head.rotation.y = !walking && t > GHOP && t < FREEZE1 + 0.3 && i === 0 ? 2.2 * ss(seg(t, GHOP + 0.3, GHOP + 0.8)) : 0; if (t < GEESE0) g.position.y -= 5; });
}

const EX = (rig, f, name, k = 1) => { const m = f.mouthOpen || 0, o = rig.expr(name, k, f); if (m > 0.02) o.mouthOpen = clamp(m + (o.mouthOpen - m) * 0.25); return o; };
function place(c, p) { c.position.set(p.x, p.y, p.z); c.rotation.set(0, p.ry || 0, 0); }
const camPos = () => camera.position.clone();
function baseFace(who, t) { const tk = talkF(who, t); const sp = speaking(t); const target = sp && sp !== who ? headPos(who2c[sp]) : camPos(); return { tk, target }; }
function sit(rig, k, legs = 1.45) { rig.P.hips.position.y -= 0.09 * k; for (const l of [rig.P.legL, rig.P.legR]) { const u = l.userData; u.th.rotation.x = -legs * k; if (u.sh) u.sh.rotation.x = 0.4 * k; } }
function crouchR(rig, k, lean = 0.3) { rig.P.hips.position.y -= 0.07 * k; rig.P.body.rotation.x += lean * k; for (const l of [rig.P.legL, rig.P.legR]) { const u = l.userData; u.th.rotation.x -= 0.6 * k; if (u.sh) u.sh.rotation.x += 1.0 * k; } }
const handOff = (t) => { for (let i = 0; i < 9; i++) { const t0 = PT(i); if (t > t0 - 1.3 && t < t0 - 0.45) return { i, k: seg(t, t0 - 1.3, t0 - 0.45) }; } return null; };
const placing = (t) => { for (let i = 0; i < 9; i++) { const t0 = PT(i); if (t > t0 - 0.65 && t < t0 + 0.8) return { i, u: t - t0 }; } return null; };
const watchK = (t, a, b) => inW(t, a, b);
function animBob(t) { const p = bobPose(t); place(bob, p); const sp = TB.spd(t); const running = inW(t, RUN0, VAULT0); RB.pose({ t, walk: clamp(sp / 0.9), run: running ? 1 : clamp((sp - 1.6) / 1.5), phase: TB.ph(t), jump: jumpK("bob", t) });
  const { tk, target } = baseFace("bob", t); let tg = target; let f = { smile: 1, happy: 0.25, ...tk, open: blinkAt(t, 1) }; talkArms(RB, "bob", t);
  mudSpots.visible = t > MUDT;
  // cold open: balancing on the log, then splash
  if (t < FALL) { const w = Math.sin(t * 7) * (0.4 + 0.5 * seg(t, 0, FALL)); armSet(RB, 1, 1.6 + w, 0, 0.3); armSet(RB, -1, 1.6 - w, 0, 0.3); bob.rotation.z = 0.12 * Math.sin(t * 5) * (0.5 + seg(t, 1.5, FALL)); f = EX(RB, f, "fear", 0.4 + 0.6 * seg(t, 1.0, FALL)); tg = Lc(1, 0.8).setY(0.5); }
  if (inW(t, FALL, STAND)) { const k = seg(t, FALL, SPL1); bob.rotateX(-0.5 * bell(t, FALL, SPL1 + 0.3)); if (t > SPL1) sit(RB, 1); armSet(RB, 1, lerp(2.6, 0.6, seg(t, SPL1, 4.4)), 0, 0.3); armSet(RB, -1, lerp(2.6, 0.6, seg(t, SPL1, 4.4)), 0, 0.3); f = t < 5.0 ? EX(RB, f, "surprise", 1) : EX(RB, f, "disappointed", 0.8); tg = flyHat.position.clone(); if (t > 7.6) { f = EX(RB, f, "embarrassed", 0.7); } if (k < 1) f = EX(RB, f, "fear", 1); }
  if (inW(t, STAND, 9.45)) { armSet(RB, 1, 1.0 + 0.6 * bell(t, 8.75, 9.45), -0.8 - 1.4 * seg(t, 9.0, 9.4), 0.4); tg = flyHat.position.clone(); f = EX(RB, f, "curious", 0.6); }
  if (inW(t, 10.9, 11.6)) { bob.rotation.y += 0.55 * Math.sin(t * 42) * bell(t, 10.9, 11.6); f = { ...f, open: 0.15, smile: 0.6 }; armSet(RB, 1, 0.7, 0, 0.2); armSet(RB, -1, 0.7, 0, 0.2); } // shakes off the water like a dog
  if (inW(t, 14.6, 23)) { tg = BUSHP.clone().add(V(0, 0.6, 0)); if (t > 17.4) f = EX(RB, f, "excited", 0.9); }
  if (inW(t, 24.0, 24.9)) { armSet(RB, 1, 2.8); f = EX(RB, f, "determined", 1); tg = camPos(); }
  if (inW(t, 26.2, 27.0)) { armSet(RB, 1, 1.5, -0.5, 0.8); armSet(RB, -1, 1.5, -0.5, 0.8); f = EX(RB, f, "excited", 0.8); tg = camPos(); }
  if (inW(t, 27.5, 28.1)) { crouchR(RB, bell(t, 27.5, 28.2), 0.4); }
  if (inW(t, 27.8, VAULT0)) { armSet(RB, 1, 0.6, -1.3, 0.3); armSet(RB, -1, 0.6, -1.3, 0.3); f = EX(RB, f, "determined", 0.9); tg = TIP.clone().setY(0.5); if (t < 31.4 && t > 29.8) tg = camPos(); }
  if (inW(t, VAULT0, 35.85)) { armSet(RB, 1, 2.9, 0, 0.2); armSet(RB, -1, 2.9, 0, 0.2); const top = t > VTOP && t < VBACK; f = top ? EX(RB, f, "fear", 1) : EX(RB, f, "excited", 1); if (top) tg = camPos(); else tg = Lc(2, 1.6).setY(1.0); if (top) RB.P.legL.userData.th.rotation.x = 0.3 * Math.sin(t * 14), RB.P.legR.userData.th.rotation.x = -0.3 * Math.sin(t * 14); }
  if (inW(t, 35.85, MUDT)) { bob.rotateX(-0.6 * seg(t, 35.85, MUDT)); armSet(RB, 1, 2.6); armSet(RB, -1, 2.6); f = EX(RB, f, "surprise", 1); }
  if (inW(t, MUDT, 40.7)) { sit(RB, 1); armSet(RB, 1, 0.5, 0, 0.3); armSet(RB, -1, 0.5, 0, 0.3); f = t < 37.6 ? EX(RB, f, "surprise", 0.8) : EX(RB, f, "embarrassed", 0.8); if (t > 38.4) tg = headPos(klik); bob.scale.set(1 + 0.12 * bell(t, MUDT, MUDT + 0.25), 1 - 0.18 * bell(t, MUDT, MUDT + 0.25), 1 + 0.12 * bell(t, MUDT, MUDT + 0.25)); } else bob.scale.setScalar(1);
  if (inW(t, 40.6, 41.0)) sit(RB, 1 - seg(t, 40.6, 41.0));
  if (inW(t, 40.8, HFIX0)) { f = EX(RB, f, "embarrassed", 1); armSet(RB, -1, 2.6, -0.2, 1.9 + 0.25 * Math.sin(t * 12)); tg = camPos(); }
  if (inW(t, HFIX0, HFIX1)) { armSet(RB, 1, 2.9, -0.2, 1.4); armSet(RB, -1, 2.9, -0.2, 1.4); f = EX(RB, f, "think", 0.7); }
  if (inW(t, 43.6, 49.4)) { tg = headPos(lili); f = EX(RB, f, "curious", 0.8); }
  if (inW(t, 56.6, 62.8)) { tg = FRAME.position.clone(); f = EX(RB, f, "curious", 0.6); }
  if (inW(t, 57.9, 59.6)) { const k = bell(t, 57.9, 59.6); crouchR(RB, k, 0.5); armSet(RB, 1, 2.9 * k + 0.3, -0.3 * k, 1.5 * k); armSet(RB, -1, 2.9 * k + 0.3, -0.3 * k, 1.5 * k); f = EX(RB, f, "fear", k); } // ducks under the beam
  { const h = handOff(t); if (h && t > 64 && t < 82) { const k = h.k; if (k < 0.35) { crouchR(RB, bell(k, 0, 0.35), 0.5); armSet(RB, 1, 0.5, -1.2, 0.3); armSet(RB, -1, 0.5, -1.2, 0.3); tg = PSTACK.clone(); } else { armSet(RB, 1, 0.5, -1.45, 0.2); armSet(RB, -1, 0.5, -1.45, 0.2); tg = headPos(lili); } f = EX(RB, f, "joy", 0.6); } }
  if (inW(t, 64.6, 82) && !handOff(t)) { tg = headPos(lili); }
  if (inW(t, 84, 86.4)) { armSet(RB, 1, 2.7); armSet(RB, -1, 2.7); f = EX(RB, f, "excited", 1); }
  if (inW(t, 86.6, 87.6)) { armSet(RB, 1, 2.8); f = EX(RB, f, "joy", 1); }
  if (inW(t, 89.0, 92.8)) { tg = headPos(klik); f = EX(RB, f, "confused", 0.6); }
  if (inW(t, 92.8, 96.5)) { f = EX(RB, f, "surprise", 1); tg = PLANKS[4].position.clone(); armSet(RB, 1, 2.3, -0.2); armSet(RB, -1, 2.3, -0.2); }
  if (inW(t, 98.0, CATA)) { bob.rotateX(0.22 * ss(seg(t, 98.0, 98.4))); f = EX(RB, f, "curious", 1); tg = Lc(0, 0.1).setY(0.4); armSet(RB, 1, 0.5, -0.7, 1.5); armSet(RB, -1, 0.5, -0.7, 1.5); if (t > 101.3) { tg = headPos(klik); f = EX(RB, f, "fear", seg(t, 101.3, 101.8)); } }
  if (inW(t, CATA, BUSH_T)) { const k = seg(t, CATA, BUSH_T); bob.rotateX(k * PI * 2.4); armSet(RB, 1, 2.8, 0.4 * Math.sin(t * 20)); armSet(RB, -1, 2.8, 0.4 * Math.sin(t * 20 + 1)); f = EX(RB, f, "fear", 1); RB.P.legL.userData.th.rotation.x = 0.6 * Math.sin(t * 22); RB.P.legR.userData.th.rotation.x = -0.6 * Math.sin(t * 22); }
  if (inW(t, POP, 108)) { armSet(RB, 1, 2.7 * seg(t, POP + 0.3, POP + 0.5) + 0.2); armSet(RB, -1, 2.7 * seg(t, POP + 0.3, POP + 0.5) + 0.2); f = EX(RB, f, t < POP + 0.4 ? "surprise" : "joy", 1); f.blush = 0.5; tg = camPos(); }
  if (inW(t, 109, 112)) { tg = headPos(lili); f = EX(RB, f, "laugh", 0.6); }
  if (inW(t, 112, 121)) { tg = PLANKS[4].position.clone(); f = EX(RB, f, "curious", 0.8); }
  if (inW(t, 124.0, 125.8)) { armSet(RB, 1, 1.3, -0.4, 0.4); armSet(RB, -1, 1.3, -0.4, 0.4); f = EX(RB, f, "determined", 0.8); tg = camPos(); }
  if (inW(t, GRAB0, GRAB1)) { crouchR(RB, 1, 0.55 - 0.35 * Math.sin(t * 9) * 0.3); armSet(RB, 1, 0.6, -1.3, 0.3); armSet(RB, -1, 0.6, -1.3, 0.3); bob.rotateX(-0.25 * seg(t, GRAB0 + 0.6, GRAB1)); f = EX(RB, f, "determined", 1); f.angry = 0.4; tg = PLANKS[4].position.clone(); }
  if (inW(t, GRAB1, THROW + 0.3)) { const back_ = seg(t, 132.2, THROW); armSet(RB, 1, 2.6 + 0.4 * back_ - 0.9 * seg(t, THROW, THROW + 0.3), -0.3 * back_, 0.3); armSet(RB, -1, 2.6 + 0.4 * back_ - 0.9 * seg(t, THROW, THROW + 0.3), -0.3 * back_, 0.3); f = EX(RB, f, t < 131.6 ? "relief" : "excited", 1); tg = t > 131.4 ? headPos(klik) : camPos(); }
  if (inW(t, ROPE_T, ROPE_C + 0.2)) { armSet(RB, 1, 2.8); armSet(RB, -1, 2.8); tg = COIL.position.clone(); f = EX(RB, f, "excited", 0.8); }
  if (inW(t, ROPE_C + 0.4, RAILS)) { armSet(RB, 1, 0.6, -1.1, 0.5 + 0.5 * Math.sin(t * 13)); armSet(RB, -1, 0.6, -1.1, 0.5 + 0.5 * Math.sin(t * 13 + 2)); f = EX(RB, f, "determined", 0.8); tg = Lc(2.15, 0.62).setY(1.5); }
  if (inW(t, 147.2, 150.4)) { armSet(RB, 1, 2.8); f = EX(RB, f, "joy", 0.8); }
  if (inW(t, KCROSS0, KCROSS1)) { tg = headPos(klik); f = EX(RB, f, "excited", 0.6); armSet(RB, 1, 1.3, -0.6, 0.8); armSet(RB, -1, 1.3, -0.6, 0.8); }
  if (inW(t, 156, 158.4)) { tg = headPos(klik); f = EX(RB, f, "joy", 0.6); }
  if (inW(t, 159.4, 161.4) || inW(t, 164, 168.4)) { const k = Math.sin(t * 5) * 0.5 + 0.5; armSet(RB, t % 2 < 1 ? 1 : -1, 0.6, -1.3 + 0.3 * k, 0.4); tg = BUSHP.clone().add(V(0, 0.5, 0)); f = EX(RB, f, "joy", 0.6); }
  if (inW(t, 161.6, 162.6)) { armSet(RB, 1, 0.5, -0.9 - 1.0 * seg(t, 161.6, 162.3), 1.6 * seg(t, 161.6, 162.3)); f = EX(RB, f, "excited", 0.8); f.mouthOpen = Math.max(f.mouthOpen, 0.5 * bell(t, 161.8, 162.4)); }
  if (inW(t, 162.6, 164.0)) { f = EX(RB, f, "laugh", 0.5); RB.P.body.rotation.z = 0.06 * Math.sin(t * 6); armSet(RB, 1, 0.4, -0.7, 1.4); }
  if (inW(t, 165.6, 168.4)) { tg = headPos(lili); f = EX(RB, f, "joy", 0.8); }
  if (inW(t, 168.6, 170.2)) { armSet(RB, 1, 1.3, -0.5, 0.3); armSet(RB, -1, 1.3, -0.5, 0.3); f = EX(RB, f, "joy", 1); tg = camPos(); }
  if (inW(t, GEESE0, GHOP)) { tg = GEESE[0].position.clone().add(V(0, 0.4, 0)); f = EX(RB, f, "curious", 0.7); }
  if (inW(t, GHOP, CHEER)) { tg = GEESE[3].position.clone(); f = EX(RB, f, "surprise", 1); f.open = 1; f.mouthOpen = 0.15; f.oo = 0.9; }
  if (inW(t, CHEER, 182.8)) { armSet(RB, 1, 2.8); armSet(RB, -1, 2.8); f = EX(RB, f, t < HOFF + 0.2 ? "excited" : "surprise", 1); if (t > HOFF) tg = flyHat.position.clone(); }
  if (inW(t, 182.8, ENDC + 0.6)) { armSet(RB, 1, 2.9, -0.2, 1.5); armSet(RB, -1, 2.9, -0.2, 1.5); f = EX(RB, f, t < 184.8 ? "disappointed" : "laugh", 1); tg = t < 184.8 ? flyHat.position.clone() : camPos(); }
  if (t > ENDC + 0.6) { waveArm(RB, 1, t); f = EX(RB, f, "joy", 1); tg = camPos(); }
  const lk = gaze(bob, RB, tg, 1); f.look = f.look || lk; RB.face(f); RB.secondary(t, bobPose); }
function animLili(t) { const p = liliPose(t); place(lili, p); const sp = TL.spd(t); RL.pose({ t, walk: clamp(sp / 0.9), run: clamp((sp - 1.6) / 1.5), phase: TL.ph(t), jump: jumpK("lili", t) });
  const { tk, target } = baseFace("lili", t); let tg = target; let f = { smile: 0.9, happy: 0.2, ...tk, open: blinkAt(t, 2) }; talkArms(RL, "lili", t);
  if (t < STAND) { tg = t < FALL ? headPos(bob) : (t < 5 ? Lc(-0.2, 1.1).setY(0.6) : headPos(bob)); f = t < FALL ? EX(RL, f, "fear", 0.6) : t < 5.0 ? EX(RL, f, "surprise", 1) : EX(RL, f, "relief", 0.6); if (inW(t, FALL, 5.0)) { armSet(RL, 1, 0.5, -1.2, 1.6); armSet(RL, -1, 0.5, -1.2, 1.6); } }
  if (inW(t, 11.8, 13.8)) { armSet(RL, -1, 1.4, -0.4, 0.6); tg = t < 12.8 ? LOG.position.clone() : headPos(bob); }
  if (inW(t, 14.6, 20)) { tg = BUSHP.clone().add(V(0, 0.6, 0)); f = EX(RL, f, "excited", 0.6); }
  if (inW(t, 20.4, 21.6)) { f = EX(RL, f, "think", 0.8); tg = Lc(0, 0.8).setY(0.6); }
  if (inW(t, 27, 33)) { tg = headPos(bob); f = EX(RL, f, "curious", 0.7); }
  if (inW(t, 33, 36.6)) { tg = headPos(bob); f = EX(RL, f, "fear", 0.8); armSet(RL, 1, 0.5, -1.2, 1.6); armSet(RL, -1, 0.5, -1.2, 1.6); }
  if (inW(t, 36.6, 42.6)) { tg = headPos(bob); f = EX(RL, f, "embarrassed", 0.5); f.smile = 0.5; }
  if (inW(t, 42.6, IDEA)) { const k = bell(t, 42.6, IDEA + 0.1); armSet(RL, -1, lerp(0.3, -0.3, k), -2.0 * k, -0.2 * k); f = EX(RL, f, "think", k); tg = Lc(0, 0.5).setY(0.8); } // pushes her glasses up
  if (inW(t, IDEA, 45.2)) { armSet(RL, -1, 2.9, 0, 0.2); f = EX(RL, f, "excited", 1); tg = camPos(); }
  if (inW(t, 45.9, HAMT)) { armSet(RL, -1, 0.8, 1.2 * seg(t, 45.9, 46.3), 1.4); } // reaches into the backpack
  if (inW(t, HAMT, 48.4)) { armSet(RL, -1, 2.3, -0.4, 0.6); f = EX(RL, f, "excited", 0.9); tg = camPos(); }
  if (inW(t, 49.6, 52.0)) { armSet(RL, 1, 1.4, -0.6, 0.3); tg = t < 50.6 ? Lc(-4.2, -2.4).setY(0.3) : headPos(klik); }
  if (inW(t, 56.6, 62.8)) { tg = FRAME.position.clone(); f = EX(RL, f, "curious", 0.8); if (inW(t, 57.9, 59.6)) f = EX(RL, f, "fear", 0.8); }
  { const pl = placing(t); if (pl && t > 64 && t < 82.4) { const u = pl.u; if (u < 0) { armSet(RL, 1, 0.5, -1.3, 0.4); armSet(RL, -1, 0.5, -1.3, 0.4); tg = PLANKS[pl.i].position.clone(); f = EX(RL, f, "determined", 0.6); } else { crouchR(RL, Math.min(1, u * 6) * (1 - seg(u, 0.65, 0.8)), 0.45); const tap = Math.abs(Math.sin(u * PI * 4)); armSet(RL, -1, 0.55, -1.0 - 1.1 * tap, 0.5 * tap); armSet(RL, 1, 0.4, -0.9, 0.3); tg = slot(pl.i, t); f = EX(RL, f, "determined", 0.8); } } }
  if (inW(t, 74.9, 76.0)) { f = EX(RL, f, "joy", 0.7); tg = camPos(); }
  if (inW(t, 84.0, 85.6)) { armSet(RL, 1, 2.7); armSet(RL, -1, 2.7); f = EX(RL, f, "excited", 1); tg = camPos(); }
  if (inW(t, 89, 92.8)) { tg = headPos(klik); f = EX(RL, f, "confused", 0.6); }
  if (inW(t, 92.8, 97)) { f = EX(RL, f, "fear", 1); armSet(RL, 1, 0.5, -1.2, 1.6); armSet(RL, -1, 0.5, -1.2, 1.6); tg = PLANKS[4].position.clone(); }
  if (inW(t, CATA, POP)) { f = EX(RL, f, "surprise", 1); tg = bob.position.clone().add(V(0, 0.5, 0)); armSet(RL, 1, 2.4); armSet(RL, -1, 2.4); }
  if (inW(t, POP, 111.0)) { f = EX(RL, f, "laugh", 0.9); armSet(RL, 1, 0.6, -1.2, 1.8); armSet(RL, -1, 0.6, -1.2, 1.8); tg = headPos(bob); }
  if (inW(t, 112.2, 114.6)) { armSet(RL, -1, 1.5, -0.5, 0.2); f = EX(RL, f, "sad", 0.6); tg = PLANKS[4].position.clone(); }
  if (inW(t, 115.4, 120.6)) { armSet(RL, -1, 2.5, -0.5, 1.7); f = EX(RL, f, "curious", 1); tg = camPos(); RL.P.head.rotation.z = 0.1 * Math.sin(t * 1.5); } // asks the kids, hand over the eyes
  if (inW(t, 121, 126)) { tg = t < 123.6 ? headPos(klik) : headPos(bob); f = EX(RL, f, "joy", 0.5); }
  if (inW(t, 126, 136)) { tg = headPos(bob); f = EX(RL, f, "curious", 0.6); }
  if (inW(t, TAP2, TAP2 + 1.0)) { const u = t - TAP2; crouchR(RL, 1, 0.45); const tap = Math.abs(Math.sin(u * PI * 3)); armSet(RL, -1, 0.55, -1.0 - 1.1 * tap, 0.5 * tap); tg = slot(4, t); f = EX(RL, f, "determined", 0.8); }
  if (inW(t, 142.4, ROPE_T + 0.3)) { const k = seg(t, 142.9, ROPE_T); armSet(RL, -1, 1.5 + 1.2 * k - 1.5 * seg(t, ROPE_T, ROPE_T + 0.3), -0.3, 0.3); f = EX(RL, f, "determined", 0.8); tg = headPos(bob); }
  if (inW(t, ROPE_C + 0.5, RAILS)) { armSet(RL, 1, 0.6, -1.1, 0.5 + 0.5 * Math.sin(t * 13)); armSet(RL, -1, 0.6, -1.1, 0.5 + 0.5 * Math.sin(t * 13 + 2)); f = EX(RL, f, "determined", 0.8); }
  if (inW(t, 149.4, 150.4)) { armSet(RL, 1, 1.3, -0.5, 0.3); armSet(RL, -1, 1.3, -0.5, 0.3); f = EX(RL, f, "joy", 0.8); }
  if (inW(t, 151.0, 158.2)) { armSet(RL, 1, 0.5, -1.15, 0.9); armSet(RL, -1, 0.5, -1.15, 0.9); }
  if (inW(t, 154, 158.2)) { tg = headPos(klik); f = EX(RL, f, "joy", 0.7); }
  if (inW(t, 158.6, 165.2)) { const k = Math.sin(t * 4) * 0.5 + 0.5; armSet(RL, -1, 0.6, -1.2 + 0.4 * k, 0.4); tg = BUSHP.clone().add(V(0, 0.5, 0)); f = EX(RL, f, "joy", 0.6); }
  if (inW(t, 165.6, 167.4)) { armSet(RL, 1, 1.6, -0.4); armSet(RL, -1, 1.6, -0.4); f = EX(RL, f, "joy", 1); tg = camPos(); }
  if (inW(t, 168.6, 170.4)) { tg = headPos(bob); f = EX(RL, f, "joy", 0.8); }
  if (inW(t, GEESE0, GHOP)) { tg = GEESE[1].position.clone().add(V(0, 0.3, 0)); f = EX(RL, f, "awe", 0.7); }
  if (inW(t, GHOP, CHEER)) { tg = GEESE[3].position.clone(); f = EX(RL, f, "fear", 0.8); armSet(RL, 1, 0.5, -1.2, 1.6); armSet(RL, -1, 0.5, -1.2, 1.6); }
  if (inW(t, CHEER, 182.8)) { armSet(RL, 1, 2.7); armSet(RL, -1, 2.7); f = EX(RL, f, "excited", 1); if (t > HOFF) tg = flyHat.position.clone(); }
  if (inW(t, 182.8, ENDC + 0.6)) { f = EX(RL, f, "laugh", 1); armSet(RL, 1, 0.6, -1.2, 1.8); armSet(RL, -1, 0.6, -1.2, 1.8); tg = headPos(bob); }
  if (t > ENDC + 0.6) { waveArm(RL, -1, t + 0.4); f = EX(RL, f, "joy", 1); tg = camPos(); }
  const lk = gaze(lili, RL, tg, 1); f.look = f.look || lk; RL.face(f); RL.secondary(t, liliPose); }
function animKlik(t) { const p = klikPose(t); place(klik, p); const sp = TK.spd(t); const tip = inW(t, KCROSS0, KCROSS1); RK.pose({ t, walk: clamp(sp / 0.7) * (tip ? 0.55 : 1), run: clamp((sp - 1.5) / 1.5), phase: TK.ph(t) * (tip ? 1.8 : 1), jump: jumpK("klik", t) });
  if (inW(t, CATCH, CATCH + 0.7)) klik.rotation.y += ss(seg(t, CATCH, CATCH + 0.7)) * PI * 2; // spins with the plank
  const { tk, target } = baseFace("klik", t); let tg = target; let f = { smile: 1, happy: 0.3, ...tk, open: blinkAt(t, 3) };
  if (t < STAND) { tg = headPos(bob); f = t < FALL ? EX(RK, f, "curious", 0.8) : EX(RK, f, "surprise", 1); if (inW(t, FALL, 6)) { clawSet(1, -0.3, 1.6, -0.6); clawSet(-1, -0.3, 1.6, -0.6); } }
  if (inW(t, 14.4, 16.6)) { clawUp(1, 0.75, -1.2); f = EX(RK, f, "excited", 1); tg = t < 15.2 ? camPos() : BUSHP.clone(); }
  if (inW(t, 33, 36.3)) { tg = headPos(bob); f = EX(RK, f, "awe", 1); }
  if (inW(t, 38.4, 40.4)) { const c = Math.sin(t * 14); clawUp(1, 0.8 + 0.15 * c); clawUp(-1, 0.8 - 0.15 * c); f = EX(RK, f, "excited", 1); tg = headPos(bob); }
  if (inW(t, 53.2, 55.2)) { clawUp(1, 0.9); clawUp(-1, 0.9); RK.P.clawL.rotation.x = -0.4; f = EX(RK, f, "determined", 0.6); f.happy = 0.6; tg = camPos(); } // flexing
  if (inW(t, 56.1, BEAM_UP)) { const k = ss(seg(t, 56.1, BEAM_UP)); RK.P.hips.position.y -= 0.08 * k; clawUp(1, 0.2, -0.9 * k); clawUp(-1, 0.2, -0.9 * k); f = EX(RK, f, "determined", k); tg = BPILE.clone(); }
  if (inW(t, BEAM_UP, BEAM_DOWN + 0.2)) { const k = t < BEAM_DOWN - 0.5 ? 1 : 1 - seg(t, BEAM_DOWN - 0.5, BEAM_DOWN + 0.2); clawUp(1, lerp(0.4, 1, k), lerp(-0.9, 0, k)); clawUp(-1, lerp(0.4, 1, k), lerp(-0.9, 0, k)); RK.P.hips.position.y -= 0.04 * bell(t, BEAM_UP, BEAM_UP + 0.4); f = EX(RK, f, "determined", 1); f.angry = 0.35 + 0.1 * Math.sin(t * 20); klik.rotation.z = 0.03 * Math.sin(t * 17); if (inW(t, 61.4, 62.8)) { f = EX(RK, f, "think", 0.7); } tg = inW(t, 57.9, 59.6) ? headPos(bob) : Lc(1.5, 0).setY(0.8); }
  if (inW(t, 64.4, 82) && Math.floor(t * 0.5) % 3 === 0) { clawUp(1, 0.8 + 0.2 * Math.sin(t * 10)); f = EX(RK, f, "joy", 0.7); }
  if (inW(t, 84, 86.4)) { clawUp(1, 1); clawUp(-1, 1); f = EX(RK, f, "excited", 1); }
  if (inW(t, 89.0, 91.2)) { clawUp(1, 0.9); f = EX(RK, f, "excited", 0.8); }
  if (inW(t, 91.6, STOMP)) { const k = ss(seg(t, 91.8, 92.6)); clawUp(1, lerp(0.4, 1, k)); clawUp(-1, lerp(0.4, 1, k)); RK.P.hips.position.y -= 0.07 * k * (1 - seg(t, 92.6, 92.75)); f = EX(RK, f, "determined", 1); tg = camPos(); } // anticipation
  if (inW(t, STOMP, 95.4)) { const k = bell(t, STOMP, STOMP + 0.2); RK.P.hips.position.y -= 0.1 * k; klik.scale.set(1 + 0.2 * k, 1 - 0.25 * k, 1 + 0.2 * k); f = EX(RK, f, "surprise", 1); tg = PLANKS[4].position.clone(); clawUp(1, 0.9); clawUp(-1, 0.9); } else klik.scale.setScalar(1);
  if (inW(t, 95.4, 97.2)) { clawSet(1, -0.3, 1.6, -0.6); clawSet(-1, -0.3, 1.6, -0.6); f = EX(RK, f, "embarrassed", 1); f.wide = 1; tg = camPos(); } // "Oopsie!"
  if (inW(t, 100.0, 101.5)) { clawUp(1, 0.9); clawUp(-1, 0.9); f = EX(RK, f, "determined", 0.8); f.happy = 0.5; tg = headPos(bob); }
  if (inW(t, CATA, 106)) { f = EX(RK, f, "surprise", 1); tg = bob.position.clone().add(V(0, 0.4, 0)); if (t > BUSH_T) { clawSet(1, -0.3, 1.6, -0.6); clawSet(-1, -0.3, 1.6, -0.6); } }
  if (inW(t, 121.0, 123.0)) { clawUp(1, 0.75, -1.2); f = EX(RK, f, "excited", 1); tg = PLANKS[4].position.clone(); }
  if (inW(t, 132.6, CATCH)) { clawUp(1, 0.95); clawUp(-1, 0.95); tg = PLANKS[4].position.clone(); f = EX(RK, f, "determined", 0.8); }
  if (inW(t, CATCH, PLACE0)) { clawUp(1, 1); clawUp(-1, 1); f = EX(RK, f, t < CATCH + 1.2 ? "confused" : "joy", 1); if (t < CATCH + 1.4) klik.rotation.z = 0.12 * Math.sin(t * 9) * (1 - seg(t, CATCH + 0.7, CATCH + 1.4)); }
  if (inW(t, PLACE0, PLACE1)) { const k = eio(seg(t, PLACE0, PLACE1)); clawUp(1, lerp(1, 0.35, k), -1.0 * k); clawUp(-1, lerp(1, 0.35, k), -1.0 * k); RK.P.hips.position.y -= 0.06 * k; f = EX(RK, f, "think", 0.9); f.open = 0.55; tg = slot(4, t); }
  if (inW(t, 147.0, 149.0)) { const c = Math.sin(t * 14); clawUp(1, 0.8 + 0.15 * c); clawUp(-1, 0.8 - 0.15 * c); f = EX(RK, f, "joy", 1); }
  if (tip) { f = EX(RK, f, "think", 0.6); f.open = 0.6; tg = Lc(0, 0).setY(0.5); clawUp(1, 0.5); clawUp(-1, 0.5); }
  if (inW(t, 156.0, 158.6)) { clawUp(1, 0.85); f = EX(RK, f, "joy", 0.8); tg = camPos(); }
  if (inW(t, 159.2, 165.2)) { const k = Math.sin(t * 2.5) * 0.5 + 0.5; clawUp(-1, 0.5 + 0.2 * k, -0.6 * k); tg = BUSHP.clone().add(V(0, 0.5, 0)); f = EX(RK, f, "think", 0.4); f.happy = 0.5; }
  if (inW(t, GEESE0, GHOP)) { tg = GEESE[2].position.clone(); f = EX(RK, f, "awe", 0.8); }
  if (inW(t, GHOP, CHEER)) { tg = GEESE[3].position.clone(); f = EX(RK, f, "fear", 0.9); clawSet(1, -0.3, 1.6, -0.6); clawSet(-1, -0.3, 1.6, -0.6); }
  if (inW(t, CHEER, 182.8)) { clawUp(1, 1); clawUp(-1, 1); f = EX(RK, f, "excited", 1); if (t > HOFF) tg = flyHat.position.clone(); }
  if (inW(t, 182.8, ENDC + 0.6)) { clawSet(1, -0.3, 1.6, -0.6); clawSet(-1, -0.3, 1.6, -0.6); f = EX(RK, f, "embarrassed", 0.6); f.happy = 0.6; tg = headPos(bob); }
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
let confettiAt = [CHEER, ENDC - 0.4]; let confettiCenter = [Lc(3.4, 0.4), Lc(3.4, 0.4)];
const wp = (a, s, dy = 0) => { const p = Lc(a, s); return V(p.x, Math.max(groundH(p.x, p.z), wY(p.x, p.z)) + dy, p.z); };
burst(SPL1, wp(-0.2, 1.1, 0.05), "#bfefff", 60, 2.4, 0.05, 0.9, 2.0, 7);
burst(9.35, wp(-0.2, 1.1, 0.75), "#bfefff", 24, 1.2, 0.03, 0.6, 0.6, 6);
for (let i = 0; i < 4; i++) burst(10.95 + i * 0.16, B_E.clone().setY(groundH(B_E.x, B_E.z) + 0.45), "#bfefff", 18, 1.8, 0.025, 0.5, 0.4, 5);   // dog shake
burst(MUDT, MUD.clone().setY(groundH(MUD.x, MUD.z) + 0.05), "#6a4a2a", 40, 2.0, 0.045, 0.8, 1.5, 7);
burst(BEAM_UP, BPILE.clone().setY(groundH(BPILE.x, BPILE.z) + 0.05), "#d8c8a0", 20, 1.2, 0.05, 0.6, 0.4, 2);
for (const a of [-2.3, 2.3]) burst(BEAM_DOWN, wp(a, 0, 0.05), "#d8c8a0", 18, 1.2, 0.05, 0.6, 0.4, 2);
for (let i = 0; i < 9; i++) { burst(PT(i), Lc(PA(i), 0).setY(DECK(PA(i)) + 0.05), "#ffe86a", 8, 1.0, 0.022, 0.4, 1.2, 1); for (let k = 0; k < 3; k++) burst(PT(i) + 0.12 + k * 0.25, Lc(PA(i), 0.3).setY(DECK(PA(i)) + 0.04), "#ffffff", 5, 0.8, 0.018, 0.3, 1.2, 2); }
burst(STOMP, Lc(0.1, 0).setY(DECK(0) + 0.05), "#d8c8a0", 30, 1.6, 0.05, 0.7, 0.6, 3); burst(94.5, PL_IN_WATER.clone().setY(wY(PL_IN_WATER.x, PL_IN_WATER.z) + 0.03), "#bfefff", 36, 1.8, 0.04, 0.7, 1.8, 7);
burst(CATA, Lc(-1.75, 0).setY(DECK(-1.75) + 0.05), "#d8c8a0", 20, 1.4, 0.05, 0.6, 0.5, 3);
burst(BUSH_T, BUSHP.clone().setY(groundH(BUSHP.x, BUSHP.z) + 0.8), "#4fb040", 40, 2.2, 0.05, 1.0, 1.4, 4); burst(BUSH_T + 0.05, BUSHP.clone().setY(groundH(BUSHP.x, BUSHP.z) + 0.8), "#3a4ad8", 26, 2.0, 0.04, 0.9, 1.6, 6);
burst(POP, BUSHP.clone().setY(groundH(BUSHP.x, BUSHP.z) + 0.7), "#4fb040", 24, 1.6, 0.045, 0.8, 1.2, 4);
burst(GRAB1 - 0.1, PL_STUCK.clone().setY(wY(PL_STUCK.x, PL_STUCK.z) + 0.03), "#bfefff", 24, 1.4, 0.035, 0.6, 1.5, 7);
burst(CATCH, KCATCH.clone().setY(groundH(KCATCH.x, KCATCH.z) + 0.8), "#ffe86a", 14, 1.4, 0.03, 0.5, 1, 2);
burst(PLACE1, Lc(0, 0).setY(DECK(0) + 0.05), "#ffffff", 20, 1.2, 0.025, 0.6, 1.2, 1); for (let k = 0; k < 3; k++) burst(TAP2 + 0.17 + k * 0.33, Lc(0, 0.3).setY(DECK(0) + 0.04), "#ffffff", 5, 0.8, 0.018, 0.3, 1.2, 2);
burst(RAILS, Lc(0, 0).setY(DECK(0) + 0.6), "#ffe86a", 40, 2.2, 0.035, 1.0, 1.2, 1);
for (let k = 0; k < 6; k++) burst(159.6 + k * 1.6, BUSHP.clone().setY(groundH(BUSHP.x, BUSHP.z) + 0.7), "#3a4ad8", 4, 0.6, 0.03, 0.5, 1.0, 5);
burst(GHOP + 0.35, wp(-0.9, 0, 0.0).setY(DECK(-0.9) + 0.04), "#ffffff", 8, 0.6, 0.02, 0.4, 0.8, 2);
burst(HSPL, Lc(1.2, 1.2).setY(wY(Lc(1.2, 1.2).x, Lc(1.2, 1.2).z) + 0.03), "#bfefff", 30, 1.6, 0.04, 0.7, 1.8, 7);
for (const who of Object.keys(JUMPS)) JUMPS[who].forEach(([t0, d]) => { const P = poseOf(who)(t0 + d); burst(t0 + d, V(P.x, P.y + 0.03, P.z), "#e3d6b4", 10, 0.9, 0.035, 0.5, 0.35, 1.5); });

/* ---------- camera ---------- */
const C = (pos, look, fov = 34) => ({ pos, look, fov });
const pose3 = (c, dy = 0.55) => c.position.clone().add(V(0, dy, 0));
const mid = (...cs) => cs.reduce((a, c) => a.add(c.position), V()).multiplyScalar(1 / cs.length);
function trackBehind(target, dir, back, up, side, lookUp = 0.5, fov = 36) { const s = V(-dir.z, 0, dir.x); return C(target.clone().addScaledVector(dir, -back).addScaledVector(s, side).add(V(0, up, 0)), target.clone().add(V(0, lookUp, 0)), fov); }
const CA = (a, s, dy, la, ls, ldy, fov = 34) => C(Lc(a, s).setY(gH(a, s) + dy), Lc(la, ls).setY(gH(la, ls) + ldy), fov);
const onC = (c, dy = 0.5) => c.position.clone().add(V(0, dy, 0));
const FC = (who, t0, d, ang, h, lh, fov) => { const P = poseOf(who)(t0); const ry = P.ry + ang; const c = V(P.x, P.y, P.z); return C(c.clone().add(V(Math.sin(ry) * d, h, Math.cos(ry) * d)), c.clone().add(V(0, lh, 0)), fov); };
const F = (who, d, ang, h, lh, fov = 32) => (u, t) => FC(who, t - u, d, ang, h, lh, fov);
const LT = (dA, dS, h, la, lh, fov) => () => { const l = lili.position.clone(); return C(l.clone().addScaledVector(AC, dA).addScaledVector(TG, dS).add(V(0, h, 0)), l.clone().addScaledVector(AC, la).add(V(0, lh, 0)), fov); };
const SHOTS = [
  [0, (u) => CA(1.6, 4.6 - u * 0.1, 1.0, -0.5, 0.8, 0.75, 36)],
  [5.0, (u) => CA(1.0, 6.8 + u * 0.1, 1.8, -0.8, 1.0, 0.5, 40)],
  [8.6, () => CA(-0.4, 3.0, 0.65, -0.45, 1.1, 0.45, 32)],
  [9.5, () => CA(-1.2, 3.4, 0.75, -2.0, 1.0, 0.45, 34)],
  [11.8, F("lili", 2.0, 0.45, 0.75, 0.6, 32)],
  [14.4, () => CA(-1.6, 3.2, 0.6, -3.4, 2.1, 0.38, 30)],
  [15.9, (u) => CA(-2.4, 0.6, 1.0, 3.85, 1.15 , 0.6, lerp(36, 30, clamp(u / 1.6)))],
  [17.6, () => CA(-1.3, 1.6, 0.7, -2.7, 1.0, 0.5, 30)],
  [20.2, () => CA(-0.6, 0.6, 0.95, -3.1, 0.9, 0.45, 42)],
  [23.8, F("bob", 2.0, 0.35, 0.7, 0.5, 32)],
  [27.0, () => CA(-4.3, 3.4, 0.8, -4.6, 1.5, 0.4, 36)],
  [29.6, () => CA(-3.6, 6.0, 1.15, -3.3, 1.6, 0.6, 44)],
  [32.6, () => CA(-0.9, 4.8, 0.35, -0.8, 1.6, 1.3, 42)],
  [35.9, () => CA(-1.9, 4.0, 0.6, -2.7, 1.65, 0.45, 34)],
  [38.2, () => CA(-2.0, 3.4, 0.55, -3.3, 2.0, 0.38, 32)],
  [40.6, F("bob", 1.9, 0.3, 0.55, 0.4, 32)],
  [42.5, F("lili", 2.3, 0.3, 0.95, 0.75, 34)],
  [45.6, F("lili", 2.3, -0.35, 0.8, 0.6, 34)],
  [49.4, () => CA(-3.6, 1.3, 0.85, -3.1, -0.35, 0.6, 34)],
  [53.0, F("klik", 1.7, -0.6, 0.5, 0.4, 32)],
  [54.8, () => CA(-1.4, -4.9, 1.2, -4.0, -1.8, 0.4, 40)],
  [56.3, () => CA(-2.5, -3.5, 0.4, -4.2, -2.1, 0.6, 38)],
  [57.6, () => CA(-7.4, 1.0, 0.9, -5.6, -1.2, 0.5, 42)],
  [59.6, () => CA(0.6, 5.6, 1.4, -0.9, 0, 0.6, 46)],
  [62.4, () => CA(-0.4, 3.2, 0.7, -0.6, 0, 0.75, 42)],
  [64.6, () => CA(0.9, 3.8, 1.4, -1.5, -0.4, 0.6, 42)],
  [66.8, LT(1.5, 1.5, 0.9, 0.3, 0.35, 36)],
  [69.4, F("bob", 2.2, 0.6, 0.8, 0.5, 36)],
  [71.4, LT(1.6, 1.3, 0.75, 0.2, 0.4, 36)],
  [74.8, LT(1.4, 0.8, 0.6, 0, 0.45, 32)],
  [77.2, () => CA(-0.5, 2.6, 2.4, 0.1, 0, 0.6, 40)],
  [79.8, () => CA(2.5, 2.7, 1.1, -0.6, -0.1, 0.6, 40)],
  [83.8, () => CA(-0.6, 2.4, 0.9, -2.6, 0.0, 0.55, 36)],
  [86.4, () => CA(-0.9, 2.3, 0.8, -2.4, 0.5, 0.5, 36)],
  [88.8, () => CA(0.4, 3.6, 0.85, -0.6, 0, 0.95, 38)],
  [91.6, () => CA(0.35, 2.1, 0.7, 0.15, 0, 1.0, 34)],
  [92.95, () => CA(0.7, 4.0, 1.15, 0.1, 0.8, 1.1, 44)],
  [95.4, F("klik", 1.6, 0.3, 0.5, 0.4, 32)],
  [97.2, () => CA(-0.4, 2.4, 1.25, -1.6, 0.3, 0.9, 38)], [97.95, F("bob", 1.6, 1.0, 0.3, 0.45, 34)],
  [99.8, F("klik", 1.7, 0.35, 0.5, 0.4, 32)],
  [101.3, () => CA(1.2, 6.0, 1.4, 0.9, 0.6, 1.3, 48)],
  [103.9, () => CA(2.0, 3.2, 0.8, 3.85, 1.15, 0.55, 34)], [106.1, () => CA(1.6, 2.3, 0.75, 3.1, 0.6, 0.5, 34)],
  [108.8, () => CA(-1.3, 0.6, 0.85, -3.25, -0.2, 0.7, 30)],
  [112.0, () => CA(-0.9, 2.6, 1.1, 0.6, 4.6, 0.1, 34)],
  [115.2, F("lili", 1.9, -0.5, 0.75, 0.65, 32)],
  [117.4, () => CA(-0.6, 2.6, 1.3, 0.8, 5.1, 0.1, 34)],
  [120.8, () => CA(-1.5, 1.6, 0.6, -2.9, 0.6, 0.42, 30)],
  [123.8, F("bob", 1.9, -0.35, 0.65, 0.5, 32)],
  [125.8, () => CA(0.4, 8.2, 1.2, 1.4, 5.0, 0.5, 36)],
  [128.4, () => CA(0.6, 7.2, 0.7, 1.6, 5.2, 0.4, 34)],
  [131.4, () => CA(-0.2, 1.8, 1.7, 0.0, 5.2, 0.5, 46)],
  [133.7, () => CA(-0.6, 3.6, 1.9, -1.75, 5.0, 0.4, 36)],
  [135.4, () => CA(-0.4, 3.8, 0.9, -2.2, 2.4, 0.5, 38)],
  [137.6, () => CA(-0.1, 1.6, 1.0, -0.4, 0.0, 0.85, 32)],
  [140.7, () => CA(0.6, 1.7, 1.25, -0.6, -0.15, 0.95, 34)],
  [142.4, () => CA(0.3, 4.4, 1.3, 0.0, 0.3, 0.9, 48)],
  [144.4, () => CA(1.2, 1.7, 0.95, 2.5, 0.75, 0.55, 32)],
  [145.6, () => CA(-1.4, 2.0, 0.8, -2.4, 0.5, 0.55, 30)],
  [146.6, () => CA(0.9, 3.6, 0.95, 0, 0, 0.9, 40)],
  [149.2, F("lili", 1.8, 0.3, 0.8, 0.65, 32)],
  [150.6, () => CA(0.5, 4.2, 1.2, 0.3, 0, 0.9, 42)],
  [152.8, (u, t) => { const k = klik.position.clone(); return C(k.clone().addScaledVector(TG, 1.5).addScaledVector(AC, 0.6).add(V(0, 0.35, 0)), k.clone().add(V(0, 0.35, 0)), 32); }],
  [154.6, () => CA(1.6, -1.6, 0.9, 2.6, 0.0, 0.5, 36)], [155.8, () => CA(1.2, -0.4, 0.75, 2.9, -0.3, 0.45, 32)],
  [158.6, () => CA(4.4, 2.9, 1.9, 3.8, 0.6, 0.3, 42)],
  [162.4, F("bob", 1.7, 0.3, 0.6, 0.5, 32)],
  [165.4, () => CA(2.3, -0.9, 0.8, 3.95, 0.2, 0.6, 32)],
  [168.4, F("bob", 1.7, -0.3, 0.6, 0.5, 32)],
  [170.6, () => CA(1.9, 4.8, 1.0, -1.6, 0.0, 0.6, 40)],
  [173.4, () => CA(0.5, 2.6, 0.75, -0.4, 0, 0.9, 36)],
  [176.8, () => { const g = GEESE[3].position.clone(); return C(g.clone().addScaledVector(TG, 1.1).addScaledVector(AC, 0.4).add(V(0, 0.2, 0)), g.clone().add(V(0, 0.1, 0)), 32); }],
  [177.9, () => CA(1.5, -0.3, 0.75, 3.3, 0.4, 0.45, 42)],
  [179.2, () => CA(1.4, 3.8, 1.1, 3.0, 0.5, 0.6, 42)],
  [180.4, () => CA(0.2, 3.6, 0.8, 1.0, 1.8, 0.4, 36)],
  [182.6, () => CA(1.5, 1.6, 0.7, 2.9, 0.95, 0.5, 34)],
  [185.0, (u) => { const k = eio(clamp(u / 4.5)); const c = Lc(1.5, 0.3).setY(gH(1.5, 0.3) + 0.6); return C(lerpV(Lc(-0.5, 4.2).setY(gH(-0.5, 4.2) + 1.2), Lc(-6, 22).setY(gH(-6, 22) + 14), k), lerpV(c, Lc(0, 0).setY(0), k * 0.5), lerp(36, 44, k)); }],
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
const OOPS = [95.6], IDEAS = [IDEA];
function overlay(t) { const g = g2, s = W / 1920;
  if (t > LOGO0 && t < 8.8) { g.save(); g.globalAlpha = seg(t, 6.2, 6.6) * (1 - seg(t, 8.1, 8.6)); text(g, "Episode 2:  The Wobbly Bridge", W / 2, H * 0.68, 60 * s, "#ffc83a", { sc: back(seg(t, 6.2, 6.6)) }); g.restore(); }
  OOPS.forEach((t0) => { if (t > t0 - 0.05 && t < t0 + 1.2) { const sp = toScreen(klik.position.clone().add(V(0.35, 0.95, 0))); const a = 1 - seg(t, t0 + 0.9, t0 + 1.2); g.save(); g.globalAlpha = a; text(g, "OOPSIE!", clamp(sp.x, 260 * s, W - 260 * s), clamp(sp.y, 150 * s, H - 300 * s), 104 * s, "#ffc83a", { sc: back(seg(t, t0 - 0.05, t0 + 0.3)), rot: -0.12 }); g.restore(); } });
  IDEAS.forEach((t0) => { if (t > t0 - 0.1 && t < t0 + 2.0) { const sp = toScreen(lili.position.clone().add(V(0, 1.35, 0))); const a = 1 - seg(t, t0 + 1.6, t0 + 2.0), sc = back(seg(t, t0 - 0.1, t0 + 0.35)) * s; g.save(); g.globalAlpha = a; g.translate(clamp(sp.x, 200 * s, W - 200 * s), Math.max(140 * s, sp.y)); g.scale(sc, sc);
    for (let i = 0; i < 10; i++) { const an = (i / 10) * PI * 2 + t; g.strokeStyle = "#ffe86a"; g.lineWidth = 8; g.beginPath(); g.moveTo(Math.cos(an) * 80, Math.sin(an) * 80); g.lineTo(Math.cos(an) * 110, Math.sin(an) * 110); g.stroke(); }
    g.fillStyle = "#ffe86a"; g.strokeStyle = "#2a1a3a"; g.lineWidth = 8; g.beginPath(); g.arc(0, -10, 58, 0, PI * 2); g.fill(); g.stroke(); g.fillStyle = "#b8b8c8"; rr(g, -28, 46, 56, 34, 8); g.fill(); g.stroke(); g.restore(); } });
  if (t > ENDC) { g.save(); g.globalAlpha = seg(t, ENDC + 0.6, ENDC + 1.0); text(g, "See you next time!", W / 2, H * 0.64, 76 * s, "#ffffff"); g.restore();
    g.save(); g.globalAlpha = seg(t, ENDC + 1.2, ENDC + 1.6); text(g, "The new bridge stays on HappyHop Island!", W / 2, H * 0.75, 48 * s, "#ffc83a"); g.restore(); }
  if (SUBS_ON && t < ENDC) for (const sb of SUBS) if (t > sb.t0 - 0.05 && t < sb.t0 + sb.d + 0.3) { const txt = SUBTXT[sb.who + "@" + sb.t0]; if (!txt) continue; const a = seg(t, sb.t0 - 0.05, sb.t0 + 0.1) * (1 - seg(t, sb.t0 + sb.d + 0.1, sb.t0 + sb.d + 0.3));
    const size = 66 * s; g.save(); g.font = `700 ${size}px ${FONT}`; const words = txt.split(" "), lines = [""]; for (const w of words) { const tryL = (lines[lines.length - 1] + " " + w).trim(); if (g.measureText(tryL).width > 1450 * s && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
    g.globalAlpha = a; lines.slice(0, 2).forEach((L, i, arr) => text(g, L, W / 2, H - (arr.length - i) * size * 1.15 - 30 * s, size, "#ffffff", { w: 700, stroke: "#1e1834" })); g.restore(); }
}
const SUBTXT = {}; let LOGO = null;
Promise.all([fetch("../voicesp2.json").then((r) => r.json()).then((v) => v.lines.forEach((L) => (SUBTXT[L.who + "@" + L.t0] = L.text))), makeLogo3D(scene.environment).then((l) => (LOGO = l)), document.fonts.load("700 40px Fredoka")]).then(() => { window.ready = true; });

function renderAt(t) {
  const sh = shot(t); camera.fov = sh.fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(sh.pos); camera.lookAt(sh.look); camera.updateMatrixWorld();
  animBob(t); animLili(t); animKlik(t); setProps(t); WV.update(t); setParticles(t);
  if (WV.reeds) WV.reeds.forEach((r) => (r.rotation.z = 0.06 * Math.sin(t * 1.6 + r.userData.ph)));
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
