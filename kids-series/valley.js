/* HappyHop Friends — the world: Hopwood Valley.
   Built in the 6 passes: 1 blocking (terrain height field, hill, pond, clubhouse spot), 2 shapes (rounded fairy-tale trees, treehouse,
   rocks, path), 3 materials (vertex-coloured grass, wood, wicker, water), 4 clutter (thousands of grass tufts, flowers, mushrooms, pebbles,
   butterflies, fences), 5 light (warm morning sun with soft shadows that follow the action, sky dome, haze), 6 camera (episode file).
   Layout: clubhouse tree at (-5,0,-2), Sunny Hill top at (0, 9, -40), pond at (15,-, -62), the far-side slope runs from the top to the pond. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mat = (hex, r = 0.6, m = 0, o = {}) => new THREE.MeshPhysicalMaterial({ color: hex, roughness: r, metalness: m, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
const canvasTex = (w, h, draw, srgb = true) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
function vnoise(x, z) { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi; const h = (a, b) => hash(a * 57.13 + b * 131.7); const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  return (h(xi, zi) * (1 - u) + h(xi + 1, zi) * u) * (1 - v) + (h(xi, zi + 1) * (1 - u) + h(xi + 1, zi + 1) * u) * v; }

export const HILL = V(0, 0, -40), POND = V(15, 0, -63), POND_R = 7.5, CLUB = V(-5.5, 0, -2.5);
/* ---------- pass 1: the height field ---------- */
export const STREAM = [V(-26, 0, -36), V(-21, 0, -26), V(-16.5, 0, -15), V(-13, 0, -5), V(-13.6, 0, 5), V(-11.5, 0, 15), V(-9, 0, 26), V(-7, 0, 38)];
const _streamC = new THREE.CatmullRomCurve3(STREAM.map((p) => p.clone())); export const curveStream = _streamC; const _sPts = []; for (let i = 0; i <= 160; i++) _sPts.push(_streamC.getPoint(i / 160));
export function distToStream(x, z) { if (x < -32 || x > -2 || z < -42 || z > 44) return 99; let b = 1e9; for (const p of _sPts) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < b) b = d; } return Math.sqrt(b); }
export function groundH(x, z) { let y = groundRaw(x, z); const ds = distToStream(x, z); if (ds < 2.8) { const k = 1 - ds / 2.8; y -= 0.62 * k * k * (3 - 2 * k); } return y; }
export function groundRaw(x, z) {
  const dh = Math.hypot(x - HILL.x, (z - HILL.z) * 0.9); let y = 10.5 * Math.exp(-(dh * dh) / (2 * 9.5 * 9.5));
  y += 0.35 * (vnoise(x * 0.12, z * 0.12) - 0.5) + 0.12 * (vnoise(x * 0.5 + 9, z * 0.5) - 0.5);
  for (const [cx, cz, r, hh] of [[-34, -62, 14, 6], [32, -12, 12, 3.5], [-28, 8, 12, 2.5], [40, -84, 12, 5], [-42, -30, 12, 4]]) { const d = Math.hypot(x - cx, z - cz); y += hh * Math.exp(-(d * d) / (2 * r * r)); }
  const dp = Math.hypot(x - POND.x, z - POND.z); if (dp < POND_R + 12) { const q = dp / POND_R; const bowl = WATER_Y - 0.85 + 0.85 * q * q + 0.04 * Math.sin(x * 1.3) * Math.sin(z * 1.1); const kk = 0.5; const h = Math.max(0, Math.min(1, 0.5 + 0.5 * (bowl - y) / kk)); y = bowl * (1 - h) + y * h - kk * h * (1 - h); }
  const di = Math.hypot(x - ISLE.x, z - ISLE.z), R = isleR(x, z); if (di > R - 9) { const k = Math.min(1, (di - (R - 9)) / 13); const kk = k * k * (3 - 2 * k); y = y * (1 - kk) + SEA_Y - 2.4 * kk; }
  return y; }
export const ISLE = V(2, 0, -36), SEA_Y = -0.7;
export function isleR(x, z) { const a = Math.atan2(z - ISLE.z, x - ISLE.x); return 66 + 6 * Math.sin(3 * a + 0.5) + 4 * Math.sin(5 * a + 1.3) + 2.5 * Math.sin(9 * a); }
export const isLand = (x, z) => Math.hypot(x - ISLE.x, z - ISLE.z) < isleR(x, z) - 11;
export const WATER_Y = -0.25;
export const groundN = (x, z) => { const e = 0.05; return V(groundH(x - e, z) - groundH(x + e, z), 2 * e, groundH(x, z - e) - groundH(x, z + e)).normalize(); };
// path: clubhouse -> up the front of the hill -> top; far side: top -> pond
export const PATH_UP = [V(-1, 0, 3), V(0.5, 0, -6), V(-1.5, 0, -14), V(1.5, 0, -22), V(-0.5, 0, -30), V(0.2, 0, -36.5)];
export const PATH_DOWN = [V(0.6, 0, -41.5), V(3.5, 0, -46), V(6.2, 0, -50), V(8.6, 0, -53.4), V(10.3, 0, -55.6)];
const pathCurve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => p.clone()));
export const PATH_WEST = [V(-3.6, 0, 0.2), V(-8.5, 0, -3.2), V(-13, 0, -5), V(-18, 0, -6.5), V(-23, 0, -10.5)];
export const curveUp = pathCurve(PATH_UP), curveDown = pathCurve(PATH_DOWN), curveWest = pathCurve(PATH_WEST);
export const onGround = (p) => V(p.x, groundH(p.x, p.z), p.z);
function distToPath(x, z) { let best = 99; for (const c of [curveUp, curveDown, curveWest]) for (let i = 0; i <= 60; i++) { const p = c.getPoint(i / 60); best = Math.min(best, Math.hypot(p.x - x, p.z - z)); } return best; }

export function makeValley(scene) {
  const W = {};
  /* ---------- pass 2+3: terrain mesh with vertex colours (grass, path, sand, mud) ---------- */
  const N = 300, SZ = 200; const tg = new THREE.PlaneGeometry(SZ, SZ, N, N); tg.rotateX(-PI / 2); tg.translate(ISLE.x, 0, ISLE.z);
  const pos = tg.attributes.position, cols = new Float32Array(pos.count * 3), cc = new THREE.Color();
  const pathGrid = new Map(); const pk = (x, z) => Math.round(x) + "," + Math.round(z);
  for (const c of [curveUp, curveDown, curveWest]) for (let i = 0; i <= 400; i++) { const p = c.getPoint(i / 400); for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) { const k = pk(p.x + dx, p.z + dz); const d = Math.hypot(Math.round(p.x + dx) - p.x, Math.round(p.z + dz) - p.z); pathGrid.set(k, Math.min(pathGrid.get(k) ?? 9, d)); } }
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); const y = groundH(x, z); pos.setY(i, y);
    const n1 = vnoise(x * 0.18, z * 0.18), n2 = vnoise(x * 0.9 + 3, z * 0.9);
    const n3 = vnoise(x * 0.05 + 40, z * 0.05); cc.setHSL(0.25 + 0.06 * n1 + 0.035 * (n3 - 0.5) - 0.02 * Math.min(1, y / 9), 0.55 + 0.18 * n2, 0.33 + 0.12 * n1 + 0.05 * n2 + 0.06 * (n3 - 0.5));
    { const ds = distToStream(x, z); if (ds < 2.2) cc.lerp(new THREE.Color().setHSL(0.1, 0.25, 0.55 + 0.1 * n2), Math.min(1, (2.2 - ds) / 0.9) * 0.9); }
    const pd = pathGrid.get(pk(x, z)); if (pd !== undefined && pd < 1.25 && Math.hypot(x, z + 40) < 60) { const k = Math.min(1, (1.25 - pd) / 0.5); cc.lerp(new THREE.Color().setHSL(0.09, 0.42, 0.62 + 0.06 * n2), k); }
    const dI = Math.hypot(x - ISLE.x, z - ISLE.z) - isleR(x, z); if (dI > -11) cc.lerp(new THREE.Color().setHSL(0.12, 0.55, 0.74 + 0.05 * n2), Math.min(1, (dI + 11) / 2.5)); if (y < SEA_Y - 0.4) cc.lerp(new THREE.Color("#c8b080"), 1);
    const dp = Math.hypot(x - POND.x, z - POND.z); if (dp < POND_R + 6) { const above = y - WATER_Y; if (above < 0.45) cc.lerp(new THREE.Color().setHSL(0.11, 0.5, 0.72 + 0.05 * n2), Math.min(1, (0.45 - above) / 0.25) * 0.9); if (above < -0.08) cc.lerp(new THREE.Color("#b8a070"), Math.min(1, (-0.08 - above) / 0.3)); }
    cols.set([cc.r, cc.g, cc.b], i * 3); }
  tg.setAttribute("color", new THREE.BufferAttribute(cols, 3)); tg.computeVertexNormals();
  const grassT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#808080"; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.strokeStyle = hash(i) > 0.5 ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.22)"; const x = hash(i * 3.1) * w, y = hash(i * 7.3) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hash(i * 9) - 0.5) * 3, y - 5); g.stroke(); } }); grassT.repeat.set(80, 80);
  const terrain = mesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, map: grassT }), 0, 0, 0, false); terrain.material.map.colorSpace = THREE.NoColorSpace; scene.add(terrain); W.terrain = terrain;
  /* water */
  const waterN = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#8080ff"; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = hash(i) * w, y = hash(i * 5) * h, r = 6 + 20 * hash(i * 9); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(150,150,255,0.5)"); gr.addColorStop(1, "rgba(128,128,255,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }, false); waterN.repeat.set(4, 4);
  const water = mesh(new THREE.CircleGeometry(POND_R + 0.8, 64), mat("#4ac0e0", 0.08, 0, { clearcoat: 1, clearcoatRoughness: 0.05, normalMap: waterN, normalScale: new THREE.Vector2(0.25, 0.25), transparent: true, opacity: 0.88, envMapIntensity: 1.2 }), POND.x, WATER_Y, POND.z, false); water.rotation.x = -PI / 2; scene.add(water); W.water = water; W.waterN = waterN;
  const seaT = canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, w * 0.13, w / 2, h / 2, w * 0.5); gr.addColorStop(0, "#7fe6e0"); gr.addColorStop(0.2, "#38c0d8"); gr.addColorStop(0.5, "#1a8ec8"); gr.addColorStop(1, "#1670b0"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); seaT.wrapS = seaT.wrapT = THREE.ClampToEdgeWrapping;
  const seaN = waterN.clone(); seaN.repeat.set(40, 40); seaN.needsUpdate = true;
  const sea = mesh(new THREE.CircleGeometry(520, 96), mat("#ffffff", 0.12, 0, { map: seaT, clearcoat: 1, clearcoatRoughness: 0.08, normalMap: seaN, normalScale: new THREE.Vector2(0.3, 0.3) }), ISLE.x, SEA_Y, ISLE.z, false); sea.rotation.x = -PI / 2; scene.add(sea); W.sea = sea; W.seaN = seaN;
  // surf ring along the coast
  const surfPts = []; for (let i = 0; i <= 160; i++) { const a = (i / 160) * PI * 2; let r = 50; for (let k = 0; k < 40; k++) { const x = ISLE.x + Math.cos(a) * r, z = ISLE.z + Math.sin(a) * r; if (groundH(x, z) < SEA_Y) break; r += 1; } surfPts.push(V(ISLE.x + Math.cos(a) * r, SEA_Y + 0.03, ISLE.z + Math.sin(a) * r)); }
  W.surf = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(surfPts, true), 320, 0.35, 4, true), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.75, roughness: 0.4 }), 0, 0, 0, false); W.surf.scale.y = 0.15; W.surf.position.y = SEA_Y * 0.85; scene.add(W.surf);
  // neighbouring islands on the horizon (future friends live there)
  W.farIsles = []; [[-150, -120, 26, 9], [160, -150, 32, 12], [-110, 90, 20, 6], [120, 60, 18, 5], [20, -230, 40, 16]].forEach(([x, z, r, h], i) => { const g = new THREE.Group(); g.position.set(x, SEA_Y, z); scene.add(g);
    const sand = mesh(new THREE.CylinderGeometry(r, r * 1.08, 1.2, 40), mat("#f0d898", 0.9), 0, 0.2, 0, false); g.add(sand); const hill = mesh(new THREE.SphereGeometry(r * 0.88, 40, 20, 0, PI * 2, 0, PI / 2), mat("#5bbd45", 0.9), 0, 0.6, 0, false); hill.scale.y = h / (r * 0.88); g.add(hill);
    for (let k = 0; k < 9; k++) { const a = k * 2.4 + i, rr = r * (0.2 + 0.5 * hash(k + i * 9)); const yy = 0.6 + h * Math.sqrt(Math.max(0, 1 - (rr / (r * 0.88)) ** 2)); g.add(mesh(new THREE.IcosahedronGeometry(2.2 + 1.5 * hash(k * 3 + i), 2), mat(["#5bbd45", "#4aa83a", "#7acb4a", "#3f9a3a"][k % 4], 0.8), Math.cos(a) * rr, yy + 1.5, Math.sin(a) * rr, false)); }
    const hs = mesh(new RoundedBoxGeometry(3, 2.4, 3, 2, 0.2), mat(["#ffd23a", "#ff8ab8", "#8ad0ff", "#ffffff", "#ffb050"][i], 0.6), r * 0.15, h + 1.6, r * 0.1, false); g.add(hs); const rf = mesh(new THREE.ConeGeometry(2.6, 2, 4), mat("#e8452e", 0.6), r * 0.15, h + 3.8, r * 0.1, false); rf.rotation.y = PI / 4; g.add(rf); W.farIsles.push(g); });
  const padM = mat("#4fae3e", 0.5, 0, { clearcoat: 0.6, side: THREE.DoubleSide }); W.pads = [];
  [[-3.2, 1.0, 0.75], [-1.2, 2.6, 0.85], [1.2, 1.8, 1.25], [3.0, 3.2, 0.7], [-4.6, -0.4, 0.65], [0.4, -2.4, 0.8]].forEach(([dx, dz, r], i) => { const p = new THREE.Group(); const lp = mesh(new THREE.CircleGeometry(r, 28, 0.25, PI * 2 - 0.5), padM, 0, 0, 0, false); lp.rotation.x = -PI / 2; p.add(lp);
    if (i % 2 === 0) { const fl = new THREE.Group(); for (let k = 0; k < 6; k++) { const pe = mesh(new THREE.SphereGeometry(0.09, 10, 8), mat("#ffb8d8", 0.5)); pe.scale.set(0.5, 0.35, 1); pe.position.set(Math.cos(k) * 0.08, 0.06, Math.sin(k) * 0.08); pe.rotation.y = -k; fl.add(pe); } fl.add(mesh(new THREE.SphereGeometry(0.05, 10, 8), mat("#ffd23a", 0.5), 0, 0.08, 0)); fl.position.set(r * 0.3, 0, -r * 0.2); p.add(fl); }
    p.position.set(POND.x + dx, WATER_Y + 0.02, POND.z + dz); p.rotation.y = hash(i) * 6; scene.add(p); W.pads.push(p); });
  for (let i = 0; i < 14; i++) { const a = hash(i * 3) * PI * 2, r = POND_R + 0.6 + hash(i) * 0.8; const x = POND.x + Math.cos(a) * r, z = POND.z + Math.sin(a) * r; if (Math.abs(a - 2.12) < 0.95) continue; for (let k = 0; k < 3; k++) { const reed = mesh(new THREE.CylinderGeometry(0.02, 0.03, 1.2 + hash(i * 7 + k) * 0.6, 5), mat("#5a8a3a", 0.7), x + k * 0.12, groundH(x, z) + 0.6, z + (hash(k + i) - 0.5) * 0.2); reed.rotation.z = (hash(i + k * 3) - 0.5) * 0.3; scene.add(reed);
    if (k === 1) { const top = mesh(new THREE.CapsuleGeometry(0.05, 0.2, 4, 8), mat("#7a4a2a", 0.8), x + 0.12, groundH(x, z) + 1.35, z); scene.add(top); } } }

  /* ---------- pass 2+3: fairy-tale trees, the clubhouse treehouse, rocks, fences ---------- */
  const leafCols = ["#5bbd45", "#4aa83a", "#7acb4a", "#3f9a3a"], trunkM = mat("#8a5a34", 0.85, 0, { sheen: 0.3 });
  const barkT = canvasTex(128, 256, (g, w, h) => { g.fillStyle = "#8a5a34"; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(60,35,15,${0.3 + 0.3 * hash(i)})`; g.lineWidth = 2 + 3 * hash(i * 3); const x = hash(i * 5) * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, h * 0.3, x - 8, h * 0.6, x + 4, h); g.stroke(); } }); const barkM = mat("#ffffff", 0.9, 0, { map: barkT });
  const leafMats = leafCols.map((c) => mat(c, 0.75, 0, { sheen: 0.6, sheenColor: new THREE.Color("#d8ffb0"), sheenRoughness: 0.5 }));
  /* foliage blobs: noise-displaced, flattened underside, baked top-light / bottom-shade vertex colours */
  const n3 = (x, y, z) => Math.sin(1.7 * x + 0.3) * Math.sin(1.9 * y + 1.1) * Math.sin(2.3 * z + 0.7) * 0.6 + Math.sin(3.1 * x + 2 * y) * Math.sin(2.9 * z - 1.3 * y) * 0.4;
  const BLOBS = []; for (let b = 0; b < 8; b++) { let g = new THREE.IcosahedronGeometry(1, 5); g.deleteAttribute("normal"); g.deleteAttribute("uv"); g = mergeVertices(g); const P_ = g.attributes.position, C_ = new Float32Array(P_.count * 3);
    for (let i = 0; i < P_.count; i++) { const v = V(P_.getX(i), P_.getY(i), P_.getZ(i)); let k = 1 + 0.17 * n3(v.x * 2.2 + b * 3.1, v.y * 2.2 + b, v.z * 2.2 - b) + 0.06 * n3(v.x * 6 + b, v.y * 6, v.z * 6 + b); const lf = n3(v.x * 13 + b * 2, v.y * 13 - b, v.z * 13 + 0.5 * b); k += 0.045 * lf; v.multiplyScalar(k); if (v.y < -0.35) v.y = -0.35 + (v.y + 0.35) * 0.45; P_.setXYZ(i, v.x, v.y, v.z);
      const top = clamp01((v.y + 0.6) / 1.6), side = clamp01(0.5 + 0.5 * v.x * -0.55 + 0.5 * v.z * 0.35); const l = (0.42 + 0.5 * Math.pow(top, 0.8) + 0.12 * side + 0.06 * n3(v.x * 9, v.y * 9, v.z * 9)) * (0.84 + 0.2 * clamp01(0.5 + lf)); C_.set([l * (0.97 + 0.06 * lf), l, l * 0.93], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(C_, 3)); g.computeVertexNormals(); BLOBS.push(g); }
  const foliage = (hex) => new THREE.MeshStandardMaterial({ color: hex, vertexColors: true, roughness: 0.82 });
  const LEAF = ["#7fd65a", "#6cc84a", "#94dc5c", "#5fbf52", "#a6d856"].map(foliage), BLOSSOM = foliage("#ffb6d2"), PINE = foliage("#3f9a58"), BIRCHL = foliage("#b8e46a");
  const barkT2 = canvasTex(128, 256, (g, w, h) => { g.fillStyle = "#8a5a36"; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${hash(i) > 0.5 ? "60,35,18" : "170,120,80"},${0.25 + 0.3 * hash(i * 3)})`; g.lineWidth = 2 + 3 * hash(i * 7); const x = hash(i * 5) * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, h * 0.3, x - 10, h * 0.6, x + 4, h); g.stroke(); } });
  const bark2 = new THREE.MeshStandardMaterial({ map: barkT2, roughness: 0.9 });
  const birchT = canvasTex(64, 256, (g, w, h) => { g.fillStyle = "#f2eee4"; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.fillStyle = "#3a3330"; const y = hash(i) * h, x = hash(i * 3) * w; g.fillRect(x, y, 8 + 22 * hash(i * 5), 2 + 3 * hash(i * 7)); } });
  const birchM = new THREE.MeshStandardMaterial({ map: birchT, roughness: 0.7 });
  const blob = (m, r, x, y, z, seed) => { const o = mesh(BLOBS[seed % 8], m, x, y, z); o.scale.set(r, r * (0.85 + 0.2 * hash(seed)), r); o.rotation.y = hash(seed * 3) * 6; return o; };
  const limb = (m, r0, r1, from, to) => { const d = to.clone().sub(from), L = d.length(); const c = mesh(new THREE.CylinderGeometry(r1, r0, L, 14, 3), m); c.position.copy(from).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return c; };
  const roundTree = (s, seed, leafM, fruit) => { const t = new THREE.Group(); const h = (1.5 + 0.7 * hash(seed)) * s; t.add(limb(bark2, 0.26 * s, 0.15 * s, V(0, -0.1, 0), V(0, h, 0)));
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + seed; const tip = V(Math.cos(a) * 0.75 * s, h + (0.25 + 0.35 * hash(k + seed)) * s, Math.sin(a) * 0.75 * s); t.add(limb(bark2, 0.1 * s, 0.05 * s, V(0, h * 0.72, 0), tip)); t.add(blob(leafM, (0.62 + 0.25 * hash(seed + k * 5)) * s, tip.x, tip.y + 0.15 * s, tip.z, seed + k)); }
    t.add(blob(leafM, (0.95 + 0.2 * hash(seed * 7)) * s, 0, h + 0.65 * s, 0, seed + 5)); t.add(blob(leafM, 0.6 * s, 0.2 * s, h + 1.25 * s, -0.15 * s, seed + 6));
    for (let k = 0; k < 4; k++) { const rt = limb(bark2, 0.1 * s, 0.03 * s, V(0, 0.15 * s, 0), V(Math.cos(k * 1.6 + seed) * 0.55 * s, -0.08, Math.sin(k * 1.6 + seed) * 0.55 * s)); t.add(rt); }
    if (fruit) { const fm = mat(fruit, 0.35, 0, { clearcoat: 1 }); for (let k = 0; k < 9; k++) { const a = k * 0.7 + seed, e = 0.3 + 0.6 * hash(k * 3 + seed); t.add(mesh(new THREE.SphereGeometry(0.07 * s, 10, 8), fm, Math.cos(a) * 0.95 * s * (1 - e * 0.3), h + 0.3 * s + e * 0.8 * s, Math.sin(a) * 0.95 * s * (1 - e * 0.3))); } }
    return t; };
  const coneG = []; for (let b = 0; b < 4; b++) { let g = new THREE.ConeGeometry(1, 1.2, 14, 4); g.deleteAttribute("normal"); g.deleteAttribute("uv"); g = mergeVertices(g); const P_ = g.attributes.position, C_ = new Float32Array(P_.count * 3);
    for (let i = 0; i < P_.count; i++) { let x = P_.getX(i), y = P_.getY(i), z = P_.getZ(i); const r = Math.hypot(x, z); const a = Math.atan2(z, x); const wob = 1 + 0.12 * Math.sin(a * 7 + b) * (r > 0.6 ? 1 : 0); x *= wob; z *= wob; if (y < -0.55) y -= 0.12 * Math.sin(a * 7 + b) ** 2; P_.setXYZ(i, x, y, z); const l = 0.45 + 0.45 * clamp01((y + 0.6) / 1.2) + 0.15 * clamp01(r); C_.set([l, l, l], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(C_, 3)); g.computeVertexNormals(); coneG.push(g); }
  const pineTree = (s, seed) => { const t = new THREE.Group(); t.add(limb(bark2, 0.16 * s, 0.08 * s, V(0, -0.1, 0), V(0, 1.6 * s, 0))); for (let k = 0; k < 4; k++) { const r = (1.05 - k * 0.22) * s; const c = mesh(coneG[(k + seed) % 4], PINE, 0, (0.9 + k * 0.62) * s, 0); c.scale.set(r, s * (0.9 - 0.05 * k), r); c.rotation.y = k + seed; t.add(c); } return t; };
  const birchTree = (s, seed) => { const t = new THREE.Group(); const h = 2.4 * s; for (let k = 0; k < (hash(seed) > 0.5 ? 2 : 1); k++) { const lean = V((k ? 0.35 : -0.1) * s, h, (k ? 0.2 : 0) * s); const tr = limb(birchM, 0.1 * s, 0.06 * s, V(k * 0.15 * s, -0.1, 0), lean); t.add(tr); t.add(blob(BIRCHL, 0.55 * s, lean.x, lean.y + 0.2 * s, lean.z, seed + k)); t.add(blob(BIRCHL, 0.45 * s, lean.x + 0.35 * s, lean.y - 0.25 * s, lean.z, seed + k + 3)); t.add(blob(BIRCHL, 0.42 * s, lean.x - 0.3 * s, lean.y - 0.4 * s, lean.z + 0.2 * s, seed + k + 4)); } return t; };
  const tree = (x, z, s = 1, seed = 0, kind = "round", fruit = null) => { const t = kind === "pine" ? pineTree(s, seed) : kind === "birch" ? birchTree(s, seed) : roundTree(s, seed, kind === "blossom" ? BLOSSOM : LEAF[seed % LEAF.length], fruit);
    t.position.set(x, groundH(x, z) - 0.05, z); t.rotation.y = hash(seed * 11) * 6; t.userData = { s, kind }; scene.add(t); return t; };
  W.trees = []; let seed = 1;
  const okSpot = (x, z) => isLand(x, z) && ZONES.every(([cx, cz, r]) => Math.hypot(x - cx, z - cz) > r + 1.5) && distToPath(x, z) > 3.2 && distToStream(x, z) > 2.6 && Math.hypot(x - POND.x, z - POND.z) > POND_R + 2.5 && Math.hypot(x - CLUB.x, z - CLUB.z) > 4 && Math.hypot(x - 1, z - 2) > 5 && Math.hypot(x - HILL.x, z - HILL.z) > 6.5;
  W.okSpot = okSpot;
  // groves: trees grow where a low-frequency noise is high (open meadows stay free for future buildings)
  for (let i = 0; i < 2400 && W.trees.length < 150; i++) { const x = ISLE.x + (hash(i * 3.7) - 0.5) * 120, z = ISLE.z + (hash(i * 5.3) - 0.5) * 120; if (!okSpot(x, z)) continue; const dens = vnoise(x * 0.07 + 11, z * 0.07 - 3); if (dens < 0.52 && hash(i * 17) > 0.06) continue;
    const others = W.trees.some((t) => (t.position.x - x) ** 2 + (t.position.z - z) ** 2 < 4.4); if (others) continue;
    const hgt = groundRaw(x, z), r = hash(i * 13); let kind = "round", fr = null; if (hgt > 3.2 || (dens > 0.7 && r < 0.55)) kind = "pine"; else if (distToStream(x, z) < 8 && r < 0.6) kind = "birch"; else if (r > 0.93) kind = "blossom"; else if (r > 0.82) fr = r > 0.875 ? "#e8332a" : "#ffb030";
    W.trees.push(tree(x, z, 0.85 + hash(i * 9) * 0.6, seed++, kind, fr)); }
  // a few landmark trees near the clubhouse
  W.trees.push(tree(-9.5, -9.5, 1.5, 901, "round", "#e8332a")); W.trees.push(tree(3.8, -4.5, 1.15, 902, "blossom")); W.trees.push(tree(-16.5, 1.5, 1.2, 903, "birch")); W.trees.push(tree(-10.5, 9.5, 1.3, 904, "round"));
  // soft shade under the trees baked into the terrain colours
  { const C2 = terrain.geometry.attributes.color, P2 = terrain.geometry.attributes.position; for (let i = 0; i < P2.count; i++) { const x = P2.getX(i), z = P2.getZ(i); let sh = 0; for (const t of W.trees) { const dx = t.position.x - x, dz = t.position.z - z; const d2 = dx * dx + dz * dz; const r = 1.4 * t.userData.s; if (d2 < 9 * r * r) sh += Math.exp(-d2 / (2 * r * r)); } if (sh > 0.01) { const k = 1 - 0.38 * Math.min(1, sh); C2.setXYZ(i, C2.getX(i) * k, C2.getY(i) * k, C2.getZ(i) * k * 1.04); } } C2.needsUpdate = true; }
  // treehouse clubhouse
  const club = new THREE.Group(); club.position.copy(onGround(CLUB)); scene.add(club); W.club = club;
  club.add(mesh(new THREE.CylinderGeometry(0.55, 0.85, 5.2, 14), barkM, 0, 2.6, 0)); for (let k = 0; k < 5; k++) { const rt = mesh(new THREE.CylinderGeometry(0.12, 0.28, 1.4, 8), barkM, Math.cos(k * 1.3) * 0.8, 0.25, Math.sin(k * 1.3) * 0.8); rt.rotation.set(Math.sin(k * 1.3) * 0.9, 0, -Math.cos(k * 1.3) * 0.9); club.add(rt); }
  const plankT = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(28,${45 + 10 * hash(i)}%,${46 + 10 * hash(i * 3)}%)`; g.fillRect(0, i * 32, w, 31); g.fillStyle = "rgba(60,30,10,0.6)"; g.fillRect(0, i * 32 + 30, w, 2); g.fillStyle = "#4a2a14"; g.fillRect(20, i * 32 + 12, 4, 4); g.fillRect(w - 24, i * 32 + 12, 4, 4); } }); const plankM = mat("#ffffff", 0.75, 0, { map: plankT });
  club.add(mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.25, 24), plankM, 0, 3.4, 0));
  const hut = mesh(new RoundedBoxGeometry(2.6, 1.8, 2.2, 3, 0.08), plankM, 0, 4.45, 0); club.add(hut);
  const roofS = new THREE.Shape(); roofS.moveTo(-1.7, 0); roofS.lineTo(1.7, 0); roofS.lineTo(0, 1.3); roofS.closePath(); const roofG = new THREE.ExtrudeGeometry(roofS, { depth: 2.6, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }); roofG.translate(0, 0, -1.3);
  const shingleT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#c8402a"; g.fillRect(0, 0, w, h); for (let r = 0; r < 10; r++) for (let c = 0; c < 9; c++) { g.fillStyle = `hsl(${6 + 4 * hash(r * 9 + c)},62%,${44 + 8 * hash(r + c * 5)}%)`; g.beginPath(); g.arc(c * 30 + (r % 2) * 15, r * 26 + 20, 16, 0, PI); g.fill(); } });
  club.add(mesh(roofG, mat("#ffffff", 0.6, 0, { map: shingleT, clearcoat: 0.3 }), 0, 5.35, 0));
  const door = mesh(new RoundedBoxGeometry(0.7, 1.1, 0.06, 3, 0.03), mat("#4a8ae8", 0.5, 0, { clearcoat: 0.6 }), 0.4, 4.15, 1.12); club.add(door);
  const cw = mesh(new THREE.CircleGeometry(0.28, 28), new THREE.MeshStandardMaterial({ color: "#ffe9a8", emissive: "#ffcf6a", emissiveIntensity: 0.3 }), -0.65, 4.65, 1.12); club.add(cw); club.add(mesh(new THREE.TorusGeometry(0.29, 0.05, 10, 28), mat("#ffffff", 0.5), -0.65, 4.65, 1.13));
  const signT = canvasTex(512, 160, (g, w, h) => { g.fillStyle = "#c89a5a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#6a4020"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = "#4a2a14"; g.font = "900 64px 'Arial Rounded MT Bold', Arial"; g.textAlign = "center"; g.fillText("HAPPYHOP CLUB", w / 2, 102); });
  club.add(mesh(new THREE.PlaneGeometry(1.9, 0.6), mat("#ffffff", 0.7, 0, { map: signT }), 0, 5.55, 1.36)).rotation.set(0, 0, 0);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; const post = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 6), plankM, Math.cos(a) * 2.5, 3.8, Math.sin(a) * 2.5); club.add(post); }
  club.add(mesh(new THREE.TorusGeometry(2.5, 0.05, 6, 40), plankM, 0, 4.08, 0)).rotation.x = 0; club.children[club.children.length - 1].rotation.x = PI / 2;
  for (const s of [-1, 1]) { const rail = mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.5, 6), plankM, 1.3 + s * 0.25, 1.7, 2.1); rail.rotation.x = -0.25; club.add(rail); } for (let k = 0; k < 8; k++) club.add(mesh(new THREE.BoxGeometry(0.55, 0.05, 0.08), plankM, 1.3, 0.25 + k * 0.42, 1.65 + k * 0.1));
  const bunting = new THREE.Group(); for (let k = 0; k < 12; k++) { const tri = new THREE.Shape(); tri.moveTo(-0.13, 0); tri.lineTo(0.13, 0); tri.lineTo(0, -0.26); tri.closePath(); const f = mesh(new THREE.ShapeGeometry(tri), new THREE.MeshStandardMaterial({ color: ["#ff6a5a", "#ffd23a", "#4ab0ff", "#7ee05a"][k % 4], side: THREE.DoubleSide }), -1.6 + k * 0.29, 5.25 - 0.18 * Math.sin((k / 11) * PI), 1.4, false); bunting.add(f); } club.add(bunting);
  club.rotation.y = 0.35;
  // rocks
  const rockM = new THREE.MeshStandardMaterial({ color: "#ffffff", vertexColors: true, roughness: 0.88, flatShading: true }); W.rocks = [];
  const ROCKG = []; for (let b = 0; b < 6; b++) { let g = new THREE.IcosahedronGeometry(1, 2); g.deleteAttribute("normal"); g.deleteAttribute("uv"); g = mergeVertices(g); const P_ = g.attributes.position, C_ = new Float32Array(P_.count * 3);
    for (let i = 0; i < P_.count; i++) { const v = V(P_.getX(i), P_.getY(i), P_.getZ(i)); v.multiplyScalar(1 + 0.22 * n3(v.x * 1.8 + b * 5, v.y * 1.8, v.z * 1.8 - b)); v.y *= v.y < 0 ? 0.4 : 0.75; P_.setXYZ(i, v.x, v.y, v.z); const moss = clamp01((v.y - 0.25) * 2.2 + 0.3 * n3(v.x * 5, b, v.z * 5)); const grey = 0.58 + 0.12 * n3(v.x * 7, v.y * 7, v.z * 7);
      const c = new THREE.Color(grey * 1.02, grey, grey * 0.95).lerp(new THREE.Color("#6aa848"), moss * 0.85); C_.set([c.r, c.g, c.b], i * 3); } g.setAttribute("color", new THREE.BufferAttribute(C_, 3)); g.computeVertexNormals(); ROCKG.push(g); }
  W.ROCKG = ROCKG; W.rockM = rockM;
  const rock = (x, z, s) => { const r = mesh(ROCKG[Math.floor(hash(x * 3 + z) * 6)], rockM, x, groundH(x, z) + s * 0.15, z); r.scale.setScalar(s); r.rotation.set(0, hash(z) * 6, 0); scene.add(r); W.rocks.push(r); return r; };
  [[-3, -8, 0.6], [3.4, -18, 0.8], [-3.6, -27, 0.5], [2.9, -33, 0.45], [5.6, -48.0, 0.55], [9.2, -52.3, 0.5], [-3.6, 4, 0.4], [6, 0, 0.5], [19, -58, 0.8]].forEach(([x, z, s]) => rock(x, z, s));
  W.bumpRocks = [V(4.6, 0, -47.6), V(8.0, 0, -52.0)].map((p) => rock(p.x, p.z, 0.4));
  // fences along the path near the clubhouse
  const fenceM = mat("#f4efe6", 0.6); for (let i = 0; i < 16; i++) { const p = curveUp.getPoint(i / 15 * 0.35); const t = curveUp.getTangent(i / 15 * 0.35); const side = V(t.z, 0, -t.x).normalize().multiplyScalar(2.2); const q = p.clone().add(side);
    const post = mesh(new THREE.BoxGeometry(0.1, 0.7, 0.1), fenceM, q.x, groundH(q.x, q.z) + 0.35, q.z); scene.add(post); if (i < 15) { const p2 = curveUp.getPoint((i + 1) / 15 * 0.35).add(V(curveUp.getTangent((i + 1) / 15 * 0.35).z, 0, -curveUp.getTangent((i + 1) / 15 * 0.35).x).normalize().multiplyScalar(2.2)); const L = q.distanceTo(p2);
      for (const yy of [0.25, 0.55]) { const rl = mesh(new THREE.BoxGeometry(0.05, 0.06, L), fenceM, (q.x + p2.x) / 2, (groundH(q.x, q.z) + groundH(p2.x, p2.z)) / 2 + yy, (q.z + p2.z) / 2); rl.lookAt(p2.x, rl.position.y, p2.z); scene.add(rl); } } }
  // top of the hill: a signpost + a flag
  const top = onGround(V(-2.0, 0, -39.6)); const sp = new THREE.Group(); sp.position.copy(top); scene.add(sp); sp.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.2, 8), plankM, 0, 1.1, 0));
  const flagT = canvasTex(256, 160, (g, w, h) => { g.fillStyle = "#ffd23a"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8452e"; g.font = "900 54px Arial"; g.textAlign = "center"; g.fillText("SUNNY", w / 2, 70); g.fillText("HILL", w / 2, 130); });
  const flag = mesh(new THREE.PlaneGeometry(1.0, 0.62, 12, 4), mat("#ffffff", 0.7, 0, { map: flagT, side: THREE.DoubleSide }), 0.52, 1.85, 0); sp.add(flag); W.flag = flag; W.flagBase = flag.geometry.attributes.position.array.slice();

  /* ---------- pass 4: clutter — grass tufts, flowers, mushrooms, pebbles, butterflies ---------- */
  const blade = new THREE.ConeGeometry(0.035, 0.32, 3); blade.translate(0, 0.16, 0); const tuftParts = []; for (let k = 0; k < 7; k++) { const b = blade.clone(); b.rotateZ((hash(k) - 0.5) * 0.7); b.rotateY(k * 0.9); b.translate((hash(k * 3) - 0.5) * 0.12, 0, (hash(k * 5) - 0.5) * 0.12); b.scale(1, 0.7 + 0.6 * hash(k * 7), 1); tuftParts.push(b); }
  const tuftG = mergeGeometries(tuftParts); { const p = tuftG.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = Math.min(1, Math.max(0, p.getY(i) / 0.3)); const l = 0.5 + 0.65 * k; c.set([l, l * 1.02, l * (0.85 + 0.15 * k)], i * 3); } tuftG.setAttribute("color", new THREE.BufferAttribute(c, 3)); }
  const NT = 18000; const tufts = new THREE.InstancedMesh(tuftG, new THREE.MeshStandardMaterial({ roughness: 0.85, vertexColors: true }), NT); tufts.castShadow = false; tufts.receiveShadow = true; const D = new THREE.Object3D(); let nt = 0;
  for (let i = 0; i < NT * 3 && nt < NT; i++) { const near = i % 3 !== 0; const x = near ? (hash(i * 1.3) - 0.5) * 50 + (hash(i * 7.1) > 0.5 ? 6 : 0) : (hash(i * 1.3) - 0.5) * 120, z = near ? -40 + (hash(i * 2.9) - 0.5) * 100 : -40 + (hash(i * 2.9) - 0.5) * 120;
    if (!isLand(x, z) || distToPathFast(x, z) < 1.4 || Math.hypot(x - POND.x, z - POND.z) < POND_R + 1.4) continue; D.position.set(x, groundH(x, z) - 0.02, z); D.rotation.set(0, hash(i) * 6, 0); D.scale.setScalar((0.45 + hash(i * 3) * 0.45) * (0.55 + 0.45 * zoneK(x, z))); D.updateMatrix(); tufts.setMatrixAt(nt, D.matrix);
    tufts.setColorAt(nt, new THREE.Color().setHSL(0.26 + 0.06 * hash(i * 5), 0.6, 0.34 + 0.14 * hash(i * 9))); nt++; }
  tufts.count = nt; scene.add(tufts); W.tufts = tufts;
  const headG = (() => { const parts = []; for (let k = 0; k < 5; k++) { const pe = new THREE.SphereGeometry(0.045, 8, 6); pe.scale(1, 0.35, 0.6); pe.translate(0.05, 0, 0); pe.rotateY((k / 5) * PI * 2); parts.push(pe); } const ce = new THREE.SphereGeometry(0.03, 8, 6); ce.scale(1, 0.6, 1); ce.translate(0, 0.012, 0); parts.push(ce);
    const g = mergeGeometries(parts.map((p) => { p.deleteAttribute("uv"); return p; })); const p = g.attributes.position, c = new Float32Array(p.count * 3); const nCe = ce.attributes.position.count; for (let i = 0; i < p.count; i++) { const isC = i >= p.count - nCe; c.set(isC ? [1.4, 1.05, 0.25] : [1, 1, 1], i * 3); } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; })(), stemG = new THREE.CylinderGeometry(0.01, 0.012, 0.3, 4); stemG.translate(0, 0.15, 0);
  const NF = 3000, heads = new THREE.InstancedMesh(headG, new THREE.MeshStandardMaterial({ roughness: 0.55, vertexColors: true }), NF), stems = new THREE.InstancedMesh(stemG, new THREE.MeshStandardMaterial({ color: "#3a8a32", roughness: 0.8 }), NF); let nf = 0;
  const fc = ["#ff6fa8", "#ffd23a", "#ffffff", "#b87aff", "#ff8a3a", "#6ac8ff"];
  for (let i = 0; i < NF * 4 && nf < NF; i++) { const cx = (hash(i * 0.37) - 0.5) * 90, cz = -40 + (hash(i * 0.73) - 0.5) * 100; const clump = Math.floor(i / 6); const x = (hash(clump * 3.3) - 0.5) * 90 + (hash(i * 9.1) - 0.5) * 1.6, z = -40 + (hash(clump * 4.4) - 0.5) * 100 + (hash(i * 8.7) - 0.5) * 1.6;
    if (!isLand(x, z) || distToPathFast(x, z) < 1.3 || Math.hypot(x - POND.x, z - POND.z) < POND_R + 1.0 || zoneK(x, z) < 0.5) continue; const y = groundH(x, z); const h = 0.5 + 0.4 * hash(i * 2);
    D.position.set(x, y, z); D.rotation.set(0, 0, 0); D.scale.set(1, h, 1); D.updateMatrix(); stems.setMatrixAt(nf, D.matrix); D.position.set(x, y + 0.3 * h, z); D.rotation.set(0.3 * (hash(i * 6) - 0.5), hash(i * 5) * 6, 0.3 * (hash(i * 8) - 0.5)); D.scale.setScalar(0.75 + 0.4 * hash(i * 4)); D.updateMatrix(); heads.setMatrixAt(nf, D.matrix); heads.setColorAt(nf, new THREE.Color(fc[clump % 6])); nf++; }
  heads.count = stems.count = nf; heads.castShadow = false; stems.castShadow = false; scene.add(heads, stems); W.flowers = [heads, stems];
  const mushCap = mat("#e8332a", 0.45, 0, { clearcoat: 0.6 }), mushStem = mat("#f4ead8", 0.7); for (let i = 0; i < 40; i++) { const x = (hash(i * 31) - 0.5) * 70, z = -40 + (hash(i * 37) - 0.5) * 80; if (!isLand(x, z) || distToPathFast(x, z) < 1.5 || Math.hypot(x - POND.x, z - POND.z) < POND_R + 1 || zoneK(x, z) < 1) continue; const m = new THREE.Group(); const s = 0.6 + hash(i) * 0.8;
    m.add(mesh(new THREE.CylinderGeometry(0.05 * s, 0.07 * s, 0.22 * s, 10), mushStem, 0, 0.11 * s, 0)); m.add(mesh(new THREE.SphereGeometry(0.15 * s, 18, 10, 0, PI * 2, 0, PI / 2), mushCap, 0, 0.2 * s, 0)); for (let k = 0; k < 4; k++) m.add(mesh(new THREE.SphereGeometry(0.022 * s, 8, 6), mushStem, Math.cos(k * 1.7) * 0.09 * s, 0.31 * s, Math.sin(k * 1.7) * 0.09 * s, false)); m.position.set(x, groundH(x, z), z); scene.add(m); }
  { const NP = 700, peb = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.08, 0), mat("#b8b2a6", 0.85, 0, { flatShading: true }), NP); let np = 0;
    for (let i = 0; i < NP * 4 && np < NP; i++) { const x = (hash(i * 5.3 + 1) - 0.5) * 100, z = -40 + (hash(i * 6.1 + 2) - 0.5) * 110; if (!isLand(x, z)) continue; const nearW = distToStream(x, z) < 2.6 || distToPathFast(x, z) < 2.4; if (!nearW && hash(i * 9.7) > 0.15) continue; if (distToPathFast(x, z) < 1.1) continue;
      D.position.set(x, groundH(x, z) - 0.02, z); D.rotation.set(hash(i) * 6, hash(i * 2) * 6, 0); const sc = 0.4 + 1.1 * hash(i * 3) ** 2; D.scale.set(sc, sc * 0.6, sc); D.updateMatrix(); peb.setMatrixAt(np, D.matrix); peb.setColorAt(np, new THREE.Color().setHSL(0.09, 0.08 + 0.1 * hash(i * 4), 0.62 + 0.2 * hash(i * 7))); np++; }
    peb.count = np; peb.castShadow = false; peb.receiveShadow = true; scene.add(peb); }
  W.extraBushes = []; for (let i = 0; i < 90; i++) { const x = (hash(i * 13.7 + 5) - 0.5) * 96, z = -40 + (hash(i * 17.3 + 3) - 0.5) * 104; if (!isLand(x, z) || distToPathFast(x, z) < 2.6 || distToStream(x, z) < 3 || Math.hypot(x - POND.x, z - POND.z) < POND_R + 3 || zoneK(x, z) < 1) continue;
    if (W.trees.some((t) => (t.position.x - x) ** 2 + (t.position.z - z) ** 2 < 6)) continue; const b = new THREE.Group(); const s_ = 0.35 + 0.3 * hash(i * 3); const m = LEAF[i % 5];
    for (let k = 0; k < 3; k++) b.add(blob(m, s_ * (0.8 + 0.4 * hash(i * 7 + k)), (k - 1) * s_ * 0.9, s_ * 0.55, (hash(i * 5 + k) - 0.5) * s_, i * 3 + k)); b.position.set(x, groundH(x, z) - 0.05, z); b.rotation.y = hash(i) * 6; scene.add(b); W.extraBushes.push(b); }
  // butterflies
  W.butterflies = []; const wingM = [mat("#ffb03a", 0.5, 0, { side: THREE.DoubleSide }), mat("#6ac8ff", 0.5, 0, { side: THREE.DoubleSide }), mat("#ff7ab8", 0.5, 0, { side: THREE.DoubleSide })];
  for (let i = 0; i < 10; i++) { const b = new THREE.Group(); const wl = new THREE.Group(), wr = new THREE.Group(); const wg = new THREE.CircleGeometry(0.09, 12); const a = mesh(wg, wingM[i % 3], 0.08, 0, 0, false), c = mesh(wg, wingM[i % 3], -0.08, 0, 0, false); a.scale.set(1, 1.3, 1); c.scale.set(1, 1.3, 1); wl.add(a); wr.add(c); b.add(wl, wr); b.add(mesh(new THREE.CapsuleGeometry(0.012, 0.08, 4, 6), mat("#6a4a3a"), 0, 0, 0, false)); b.scale.setScalar(0.8);
    b.userData = { wl, wr, c: i < 5 ? V(-1 + i * 2.5, 0, -2 - i * 2) : V(4 + i * 1.5, 0, -52 - (i - 5) * 2), seed: i }; scene.add(b); W.butterflies.push(b); }
  /* ---------- sky dome + distant clouds ---------- */
  const skyT = canvasTex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3a8ae8"); gr.addColorStop(0.45, "#8ccaff"); gr.addColorStop(0.62, "#d8efff"); gr.addColorStop(0.72, "#fff4e0"); gr.addColorStop(1, "#d8e8c8"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, depthWrite: false })); scene.add(sky); W.sky = sky;
  const cloudM = new THREE.MeshLambertMaterial({ color: "#ffffff", vertexColors: true, emissive: "#c8d8f0", emissiveIntensity: 0.35 }); W.clouds = [];
  const CLG = (() => { let g = new THREE.IcosahedronGeometry(1, 3); g.deleteAttribute("normal"); g.deleteAttribute("uv"); g = mergeVertices(g); const P_ = g.attributes.position, C_ = new Float32Array(P_.count * 3); for (let i = 0; i < P_.count; i++) { let y = P_.getY(i); if (y < -0.2) { y = -0.2 + (y + 0.2) * 0.25; P_.setY(i, y); } const l = 0.72 + 0.28 * clamp01((y + 0.25) / 1.1); C_.set([l * 0.96, l * 0.98, l], i * 3); } g.setAttribute("color", new THREE.BufferAttribute(C_, 3)); g.computeVertexNormals(); return g; })();
  for (let i = 0; i < 18; i++) { const c = new THREE.Group(); const n = 9 + Math.floor(hash(i) * 6); for (let k = 0; k < n; k++) { const u = k / (n - 1) - 0.5; const r = (3.2 + 3.2 * (1 - Math.abs(u) * 1.6) + 1.5 * hash(i * 9 + k)); const o = mesh(CLG, cloudM, u * 20 + (hash(k * 5 + i) - 0.5) * 3, r * 0.35 + 1.2 * hash(k + i * 3), (hash(k + i) - 0.5) * 6, false); o.scale.setScalar(r); o.receiveShadow = false; c.add(o); }
    const a = (i / 18) * PI * 2 + 0.3 + 0.2 * hash(i * 7), R = 120 + 70 * hash(i * 3); c.position.set(ISLE.x + Math.cos(a) * R, 30 + 16 * hash(i * 5), ISLE.z + Math.sin(a) * R); c.rotation.y = -a + PI / 2; c.scale.setScalar(0.9 + 0.6 * hash(i * 11)); scene.add(c); W.clouds.push(c); }
  /* ---------- pass 5: light ---------- */
  const hemi = new THREE.HemisphereLight("#cfe4ff", "#5f7f3a", 0.62); scene.add(hemi);
  const sun = new THREE.DirectionalLight("#ffeccc", 3.3); sun.castShadow = true; sun.shadow.mapSize.set(3072, 3072); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 90 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4; scene.add(sun); scene.add(sun.target);
  const bounce = new THREE.DirectionalLight("#bfe8a0", 0.35); bounce.position.set(5, -3, 4); scene.add(bounce);
  scene.fog = new THREE.Fog("#cfe6f8", 28, 300);
  W.hemi = hemi; W.sun = sun;
  addDetails(scene, W, { mesh, mat, canvasTex, barkM, plankM, leafMats, rockM, okSpot });
  W.focus = (p) => { const d = V(-0.55, 0.75, 0.42).normalize(); sun.position.copy(p).add(d.multiplyScalar(40)); sun.target.position.copy(p); sun.target.updateMatrixWorld(); };
  W.update = (t) => { waterN.offset.set(t * 0.01, t * 0.007); seaN.offset.set(t * 0.004, -t * 0.003); W.surf.material.opacity = 0.55 + 0.25 * Math.sin(t * 1.3); W.pads.forEach((p, i) => (p.position.y = WATER_Y + 0.02 + 0.01 * Math.sin(t * 1.5 + i)));
    const f = W.flag.geometry.attributes.position; for (let i = 0; i < f.count; i++) { const x = W.flagBase[i * 3]; f.setZ(i, Math.sin(t * 6 + x * 5) * 0.06 * (x + 0.5)); } f.needsUpdate = true;
    W.butterflies.forEach((b) => { const u = b.userData, s = u.seed; const c = u.c; const x = c.x + 2.2 * Math.sin(t * 0.4 + s) + 0.6 * Math.sin(t * 1.3 + s * 2), z = c.z + 1.8 * Math.cos(t * 0.33 + s * 1.7); b.position.set(x, groundH(x, z) + 0.7 + 0.35 * Math.sin(t * 2.1 + s), z);
      b.rotation.y = t * 0.4 + s; const fl = Math.sin(t * 22 + s) * 0.9; u.wl.rotation.y = fl; u.wr.rotation.y = -fl; });
    W.clouds.forEach((c, i) => (c.position.x += 0));
    W.trees.forEach((tr, i) => { const sw = 0.018 * Math.sin(t * 1.3 + i * 0.7); tr.rotation.z = sw; tr.rotation.x = 0.6 * sw; });
    W.palms.forEach((p, i) => { p.userData.crown.rotation.z = 0.05 * Math.sin(t * 1.1 + i); p.userData.crown.rotation.x = 0.03 * Math.sin(t * 0.8 + i * 2); });
    W.gulls.forEach((g, i) => { const a = t * 0.18 + i * 2.1, r = 14 + 4 * i; g.position.set(g.userData.c.x + Math.cos(a) * r, g.userData.c.y + 1.5 * Math.sin(t * 0.5 + i), g.userData.c.z + Math.sin(a) * r); g.rotation.y = -a; const f = Math.sin(t * 6 + i) * 0.5; g.userData.wl.rotation.z = f; g.userData.wr.rotation.z = -f; });
    if (W.boat) { W.boat.position.y = SEA_Y + 0.08 * Math.sin(t * 1.2); W.boat.rotation.z = 0.04 * Math.sin(t * 1.0); }
    if (W.sail) { const a = t * 0.02; W.sail.position.set(ISLE.x + Math.cos(a + 2.2) * 95, SEA_Y, ISLE.z + Math.sin(a + 2.2) * 95); W.sail.rotation.y = -a; W.sail.rotation.z = 0.04 * Math.sin(t * 0.9); }
    if (W.lampLight) W.lampLight.rotation.y = t * 0.6; if (W.flowN) W.flowN.offset.set(0.02 * Math.sin(t * 0.5), -t * 0.35);
    if (W.swing) W.swing.rotation.x = 0.12 * Math.sin(t * 1.4); };
  return W;
}
export const ZONES = [[0.5, 6.2, 6.5], [0.3, -38.5, 4.5], [10.0, -54.8, 7.5]];
const zoneK = (x, z) => { let k = 1; for (const [cx, cz, r] of ZONES) { const d = Math.hypot(x - cx, z - cz); k = Math.min(k, clampK((d - r * 0.6) / (r * 0.4))); } return k; };
function clamp01(v) { return Math.max(0, Math.min(1, v)); }
function clampK(v) { return Math.max(0, Math.min(1, v)); }
const _fastPts = []; for (const c of [curveUp, curveDown, curveWest]) for (let i = 0; i <= 80; i++) _fastPts.push(c.getPoint(i / 80));
function distToPathFast(x, z) { let b = 99; for (const p of _fastPts) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < b) b = d; } return Math.sqrt(b); }

/* ---------- props: picnic basket, blanket, the Picnic Wagon (assembly parts), cake, apples, rope ---------- */
export function makeProps(scene) {
  const PR = {};
  const wickerT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#c8904a"; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) { g.fillStyle = (r + c) % 2 ? "#b07a38" : "#dca060"; g.fillRect(c * 16, r * 16 + ((c % 2) ? 4 : 0), 14, 10); } }); wickerT.repeat.set(2, 1);
  const wick = mat("#ffffff", 0.8, 0, { map: wickerT });
  const basket = new THREE.Group(); basket.add(mesh(new RoundedBoxGeometry(0.7, 0.42, 0.48, 3, 0.06), wick, 0, 0.21, 0)); const lid = new THREE.Group(); lid.position.set(0, 0.42, -0.24); basket.add(lid);
  const checkT = canvasTex(256, 256, (g, w, h) => { for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = (r + c) % 2 ? "#ffffff" : "#e8452e"; g.fillRect(c * 32, r * 32, 32, 32); } });
  lid.add(mesh(new RoundedBoxGeometry(0.72, 0.06, 0.5, 2, 0.02), wick, 0, 0.03, 0.24)); lid.add(mesh(new THREE.PlaneGeometry(0.5, 0.2), mat("#ffffff", 0.8, 0, { map: checkT, side: THREE.DoubleSide }), 0, 0.0, 0.5)).rotation.x = 0;
  const handle = mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 24, PI), mat("#a8703a", 0.6), 0, 0.42, 0); basket.add(handle); PR.basket = basket; PR.basketLid = lid; scene.add(basket);
  const blanket = mesh(new THREE.PlaneGeometry(2.4, 1.8, 12, 9), mat("#ffffff", 0.9, 0, { map: checkT, side: THREE.DoubleSide, sheen: 0.6 }), 0, 0, 0, false); blanket.rotation.x = -PI / 2; checkT.repeat.set(3, 2.2); PR.blanket = blanket; scene.add(blanket);
  const cake = new THREE.Group(); cake.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 32), mat("#f8e0b8", 0.6), 0, 0.08, 0)); cake.add(mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.05, 32), mat("#ff9ac0", 0.45, 0, { clearcoat: 0.5 }), 0, 0.17, 0));
  for (let k = 0; k < 10; k++) cake.add(mesh(new THREE.SphereGeometry(0.025, 10, 8), mat("#ffffff", 0.4), Math.cos(k * 0.63) * 0.2, 0.2, Math.sin(k * 0.63) * 0.2)); cake.add(mesh(new THREE.SphereGeometry(0.045, 14, 10), mat("#d8102a", 0.25, 0, { clearcoat: 1 }), 0, 0.24, 0)); PR.cake = cake; scene.add(cake);
  PR.apples = []; for (let i = 0; i < 4; i++) { const a = new THREE.Group(); a.add(mesh(new THREE.SphereGeometry(0.08, 18, 14), mat(i % 2 ? "#e8332a" : "#8ad040", 0.35, 0, { clearcoat: 0.8 }))); a.add(mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.05, 5), mat("#5a3a1a"), 0, 0.09, 0)); scene.add(a); PR.apples.push(a); }
  /* the Picnic Wagon: parts built separately so they can fly in during the invention */
  const W_ = new THREE.Group(); scene.add(W_); PR.wagon = W_; PR.wparts = {};
  const red = mat("#e8452e", 0.35, 0.05, { clearcoat: 0.9, clearcoatRoughness: 0.15 }), wood = mat("#c89a5a", 0.7), metal = mat("#d8dce0", 0.25, 0.85), tire = mat("#2a2a30", 0.7);
  const tub = new THREE.Group(); tub.add(mesh(new RoundedBoxGeometry(1.3, 0.38, 0.8, 4, 0.06), red, 0, 0.55, 0)); tub.add(mesh(new THREE.BoxGeometry(1.22, 0.05, 0.72), wood, 0, 0.7, 0)); for (const s of [-1, 1]) tub.add(mesh(new THREE.BoxGeometry(1.32, 0.05, 0.04), mat("#ffffff", 0.4), 0, 0.62, s * 0.41));
  const starT = canvasTex(128, 128, (g) => { g.fillStyle = "#ffd23a"; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 22 : 52, a = -PI / 2 + i * PI / 5; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.fill(); });
  for (const s of [-1, 1]) { const st = mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshStandardMaterial({ map: starT, transparent: true }), 0, 0.55, s * 0.405); st.rotation.y = s > 0 ? 0 : PI; tub.add(st); }
  W_.add(tub); PR.wparts.tub = tub;
  PR.wheels = []; for (const [x, z] of [[-0.42, 0.44], [0.42, 0.44], [-0.42, -0.44], [0.42, -0.44]]) { const wh = new THREE.Group(); wh.position.set(x, 0.24, z); const spin = new THREE.Group(); wh.add(spin); const tr = mesh(new THREE.TorusGeometry(0.19, 0.06, 12, 28), tire); spin.add(tr);
    spin.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 12), metal).rotateX(PI / 2)); for (let k = 0; k < 6; k++) { const sp = mesh(new THREE.BoxGeometry(0.02, 0.3, 0.02), metal); sp.rotation.z = (k / 6) * PI; spin.add(sp); } const hub = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 20), mat("#ffd23a", 0.4)); hub.rotation.x = PI / 2; spin.add(hub);
    W_.add(wh); PR.wheels.push({ wh, spin }); }
  const handleG = new THREE.Group(); handleG.position.set(0.68, 0.5, 0); const hb = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8), metal, 0.42, 0.18, 0); hb.rotation.z = PI / 2 - 0.4; handleG.add(hb); const grip = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 10), mat("#2a6ae8", 0.5), 0.82, 0.36, 0); grip.rotation.x = PI / 2; handleG.add(grip); W_.add(handleG); PR.wparts.handle = handleG;
  const umb = new THREE.Group(); umb.position.set(-0.4, 0.7, 0); umb.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.3, 8), metal, 0, 0.65, 0)); const canT = canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#4ab0ff"; g.fillRect(i * 64, 0, 64, h); } });
  const canopy = mesh(new THREE.ConeGeometry(0.85, 0.35, 16, 1, true), mat("#ffffff", 0.6, 0, { map: canT, side: THREE.DoubleSide }), 0, 1.38, 0); umb.add(canopy); umb.add(mesh(new THREE.SphereGeometry(0.04, 10, 8), mat("#ffd23a"), 0, 1.57, 0)); W_.add(umb); PR.wparts.umb = umb;
  const flagG = new THREE.Group(); flagG.position.set(0.55, 0.7, -0.3); flagG.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.8, 6), metal, 0, 0.4, 0)); const fl = mesh(new THREE.PlaneGeometry(0.3, 0.2), mat("#7ee05a", 0.6, 0, { side: THREE.DoubleSide }), 0.15, 0.7, 0); flagG.add(fl); W_.add(flagG); PR.wparts.flag = flagG;
  /* rope (rebuilt as a tube each frame from points) */
  PR.ropeM = mat("#d8b878", 0.8); PR.rope = null; PR.setRope = (pts) => { if (PR.rope) { scene.remove(PR.rope); PR.rope.geometry.dispose(); PR.rope = null; } if (!pts) return; PR.rope = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.025, 6, false), PR.ropeM); scene.add(PR.rope); };
  return PR;
}

/* ---------- extra set dressing (reused by every episode) ---------- */
function coastPoint(a) { let r = 40; for (let i = 0; i < 400; i++) { const x = ISLE.x + Math.cos(a) * r, z = ISLE.z + Math.sin(a) * r; if (groundH(x, z) < SEA_Y + 0.05) return { r, x, z }; r += 0.1; } return { r, x: ISLE.x + Math.cos(a) * r, z: ISLE.z + Math.sin(a) * r }; }
function addDetails(scene, W, K) {
  const { mesh, mat, canvasTex, barkM, plankM, leafMats, rockM, okSpot } = K;
  const onG = (o, x, z, dy = 0) => { o.position.set(x, groundH(x, z) + dy, z); scene.add(o); return o; };
  /* palms around the beach */
  W.palms = []; const trunkM = mat("#b8885a", 0.85), frondM = mat("#3fae4a", 0.6, 0, { side: THREE.DoubleSide, sheen: 0.4 }), cocoM = mat("#6a4a2a", 0.7);
  const frondG = (() => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.35, 0.9, 0, 1.9); sh.quadraticCurveTo(-0.35, 0.9, 0, 0); const g = new THREE.ShapeGeometry(sh, 8); g.rotateX(-PI / 2); return g; })();
  const palm = (x, z, s, seed) => { const p = new THREE.Group(); const segs = 7, lean = 0.25 + 0.2 * hash(seed); let px = 0, py = 0; for (let i = 0; i < segs; i++) { const sg = mesh(new THREE.CylinderGeometry(0.11 * s, 0.14 * s, 0.6 * s, 9), trunkM, px, py + 0.3 * s, 0); sg.rotation.z = -lean * (i / segs); p.add(sg); px += Math.sin(lean * (i / segs)) * 0.6 * s; py += Math.cos(lean * (i / segs)) * 0.58 * s; }
    const crown = new THREE.Group(); crown.position.set(px, py, 0); p.add(crown); for (let k = 0; k < 8; k++) { const f = mesh(frondG, frondM); f.scale.setScalar(s); f.rotation.set(0, (k / 8) * PI * 2 + seed, 0); const fr = new THREE.Group(); fr.add(f); f.rotation.x = 0; fr.rotation.y = (k / 8) * PI * 2 + seed; f.rotation.set(-0.35 - 0.25 * hash(k + seed), 0, 0); crown.add(fr); }
    for (let k = 0; k < 3; k++) crown.add(mesh(new THREE.SphereGeometry(0.1 * s, 10, 8), cocoM, Math.cos(k * 2.1) * 0.13 * s, -0.1 * s, Math.sin(k * 2.1) * 0.13 * s));
    p.userData.crown = crown; p.rotation.y = hash(seed * 3) * 6; onG(p, x, z, -0.05); W.palms.push(p); return p; };
  for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2 + 0.13 * hash(i); const c = coastPoint(a); const back = 4.5 + 3 * hash(i * 7); const x = ISLE.x + Math.cos(a) * (c.r - back), z = ISLE.z + Math.sin(a) * (c.r - back); if (groundH(x, z) < SEA_Y + 0.2) continue; palm(x, z, 1.1 + 0.5 * hash(i * 5), i);
    if (hash(i * 9) > 0.5) palm(x + 1.5 * Math.cos(a + 1.6), z + 1.5 * Math.sin(a + 1.6), 0.9, i + 50); }
  /* shells + starfish on the sand */
  const shellM = [mat("#ffd8c8", 0.4, 0, { clearcoat: 0.6 }), mat("#ffffff", 0.4), mat("#ffb070", 0.5)];
  for (let i = 0; i < 70; i++) { const a = hash(i * 3.3) * PI * 2; const c = coastPoint(a); const rr = c.r - 1.5 - 4 * hash(i); const x = ISLE.x + Math.cos(a) * rr, z = ISLE.z + Math.sin(a) * rr; const g = groundH(x, z); if (g < SEA_Y + 0.05) continue;
    if (i % 5 === 0) { const st = new THREE.Group(); for (let k = 0; k < 5; k++) { const arm = mesh(new THREE.ConeGeometry(0.05, 0.2, 6), mat("#ff7a4a", 0.6), Math.cos(k * 1.257) * 0.08, 0.02, Math.sin(k * 1.257) * 0.08); arm.rotation.set(PI / 2, 0, 0); arm.rotation.z = 0; arm.lookAt(Math.cos(k * 1.257) * 2, 0.02, Math.sin(k * 1.257) * 2); arm.rotateX(PI / 2); st.add(arm); } onG(st, x, z, 0.0); }
    else { const sh = mesh(new THREE.SphereGeometry(0.06 + 0.04 * hash(i), 10, 6, 0, PI * 2, 0, PI / 2), shellM[i % 3]); sh.scale.set(1, 0.5, 1.2); sh.rotation.y = hash(i) * 6; onG(sh, x, z, 0); } }
  /* pier + rowing boat (front right of the island) */
  { const a = 1.05; const c = coastPoint(a); const dir = V(Math.cos(a), 0, Math.sin(a)), side = V(-dir.z, 0, dir.x); const start = V(ISLE.x, 0, ISLE.z).addScaledVector(dir, c.r - 4); const L = 11; const pier = new THREE.Group(); scene.add(pier);
    for (let i = 0; i < L / 0.32; i++) { const p = start.clone().addScaledVector(dir, i * 0.32); const y = Math.max(groundH(p.x, p.z), SEA_Y) + 0.45; const b = mesh(new THREE.BoxGeometry(0.28, 0.06, 1.6), plankM, p.x, y, p.z); b.rotation.y = -a; b.rotation.y = Math.atan2(dir.x, dir.z) + PI / 2; pier.add(b);
      if (i % 5 === 0) for (const sd of [-1, 1]) { const q = p.clone().addScaledVector(side, sd * 0.75); const post = mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.0, 8), barkM, q.x, y - 0.6, q.z); pier.add(post); } }
    const end = start.clone().addScaledVector(dir, L); const boat = new THREE.Group(); const hullS = new THREE.Shape(); hullS.moveTo(-1.2, 0.35); hullS.quadraticCurveTo(-1.0, -0.25, 0, -0.3); hullS.quadraticCurveTo(1.0, -0.25, 1.4, 0.4); hullS.lineTo(-1.2, 0.35);
    const hg = new THREE.ExtrudeGeometry(hullS, { depth: 0.9, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); hg.translate(0, 0, -0.45); boat.add(mesh(hg, mat("#ff6a4a", 0.45, 0, { clearcoat: 0.8 }))); boat.add(mesh(new THREE.BoxGeometry(2.3, 0.05, 0.8), plankM, 0, 0.2, 0)); boat.add(mesh(new THREE.BoxGeometry(0.3, 0.05, 0.9), plankM, 0.2, 0.33, 0));
    const ns = canvasTex(256, 64, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a6ae8"; g.font = "900 44px Arial"; g.textAlign = "center"; g.fillText("HOPPY", w / 2, 48); }); const nm = mesh(new THREE.PlaneGeometry(0.7, 0.18), new THREE.MeshStandardMaterial({ map: ns }), 0, 0.12, 0.54); boat.add(nm);
    boat.position.copy(end.clone().addScaledVector(side, 1.6)); boat.rotation.y = Math.atan2(dir.x, dir.z) - PI / 2; scene.add(boat); W.boat = boat;
    for (let k = 0; k < 3; k++) { const life = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 20), mat(k % 2 ? "#ffffff" : "#ff4a3a", 0.5)); const q = start.clone().addScaledVector(dir, 3 + k * 3).addScaledVector(side, -0.85); life.position.set(q.x, Math.max(groundH(q.x, q.z), SEA_Y) + 0.75, q.z); life.rotation.y = Math.atan2(dir.x, dir.z); if (k === 1) scene.add(life); } }
  /* lighthouse on a rocky point (left front) */
  { const a = 2.35; const c = coastPoint(a); const x = ISLE.x + Math.cos(a) * (c.r - 2), z = ISLE.z + Math.sin(a) * (c.r - 2); const lh = new THREE.Group(); const y0 = Math.max(groundH(x, z), SEA_Y);
    for (let k = 0; k < 5; k++) { const rk = mesh(W.ROCKG[k % 6], rockM, Math.cos(k * 1.3) * 1.6, -0.3, Math.sin(k * 1.3) * 1.6); rk.scale.setScalar(1.4 + hash(k) * 0.8); lh.add(rk); }
    for (let k = 0; k < 6; k++) lh.add(mesh(new THREE.CylinderGeometry(1.0 - k * 0.08 - 0.08, 1.0 - k * 0.08, 1.4, 24), mat(k % 2 ? "#ff4a3a" : "#ffffff", 0.5, 0, { clearcoat: 0.4 }), 0, 0.7 + k * 1.4, 0));
    lh.add(mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.15, 24), mat("#3a3a4a", 0.4), 0, 8.5, 0)); lh.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 16), new THREE.MeshPhysicalMaterial({ color: "#fff6c0", emissive: "#ffd86a", emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }), 0, 9.1, 0));
    lh.add(mesh(new THREE.ConeGeometry(0.8, 0.9, 16), mat("#ff4a3a", 0.5), 0, 10.1, 0)); const beam = new THREE.Group(); beam.position.y = 9.1; const bm = new THREE.Mesh(new THREE.ConeGeometry(0.9, 9, 16, 1, true), new THREE.MeshBasicMaterial({ color: "#fff4b0", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide })); bm.rotation.z = PI / 2; bm.position.x = 4.6; beam.add(bm); lh.add(beam); W.lampLight = beam;
    lh.position.set(x, y0, z); scene.add(lh); W.lighthouse = lh; }
  /* sailboat on the horizon, seagulls */
  { const sb = new THREE.Group(); sb.add(mesh(new RoundedBoxGeometry(4, 0.8, 1.4, 2, 0.3), mat("#ffffff", 0.5), 0, 0.3, 0)); sb.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 5, 8), plankM, 0, 3, 0)); const ss_ = new THREE.Shape(); ss_.moveTo(0, 0); ss_.lineTo(2.2, 0); ss_.lineTo(0, 4.2); ss_.closePath(); sb.add(mesh(new THREE.ShapeGeometry(ss_), mat("#ffe8a0", 0.6, 0, { side: THREE.DoubleSide }), 0.1, 0.8, 0)); scene.add(sb); W.sail = sb; }
  W.gulls = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const wm = mat("#ffffff", 0.5, 0, { side: THREE.DoubleSide }); const wl = new THREE.Group(), wr = new THREE.Group(); const wgeo = new THREE.PlaneGeometry(0.7, 0.22); wgeo.translate(0.35, 0, 0); wgeo.rotateX(-PI / 2); wl.add(new THREE.Mesh(wgeo, wm)); const w2 = new THREE.Mesh(wgeo, wm); w2.scale.x = -1; wr.add(w2); g.add(wl, wr); const bd = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.3, 4, 8), wm); bd.rotation.z = PI / 2; g.add(bd);
    g.userData = { wl, wr, c: V(ISLE.x + (i - 1.5) * 18, 16 + i * 2, ISLE.z + 20 - i * 25) }; scene.add(g); W.gulls.push(g); }
  /* bushes with berries, stumps, logs, rock clusters, sunflowers */
  const bushM = [mat("#3f9a3a", 0.8, 0, { sheen: 0.6 }), mat("#4fb040", 0.8, 0, { sheen: 0.6 })], berryM = mat("#e8334a", 0.3, 0, { clearcoat: 1 }), berryB = mat("#4a5ae8", 0.3, 0, { clearcoat: 1 });
  let nb = 0; for (let i = 0; i < 400 && nb < 70; i++) { const x = ISLE.x + (hash(i * 4.1) - 0.5) * 100, z = ISLE.z + (hash(i * 6.7) - 0.5) * 100; if (!okSpot(x, z)) continue; nb++; const b = new THREE.Group(); const n = 3 + Math.floor(hash(i) * 3);
    for (let k = 0; k < n; k++) { const r = 0.35 + 0.25 * hash(i + k * 3); b.add(mesh(new THREE.IcosahedronGeometry(r, 2), bushM[k % 2], (k - n / 2) * 0.35, r * 0.7, (hash(k + i) - 0.5) * 0.4)); }
    if (i % 3 === 0) for (let k = 0; k < 9; k++) b.add(mesh(new THREE.SphereGeometry(0.04, 8, 6), i % 2 ? berryM : berryB, (hash(k * 3 + i) - 0.5) * 1.1, 0.3 + 0.5 * hash(k * 5 + i), 0.35 + 0.05 * hash(k)));
    b.rotation.y = hash(i * 9) * 6; onG(b, x, z, -0.05); }
  const stump = (x, z, s) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.28 * s, 0.35 * s, 0.35 * s, 14), barkM, 0, 0.17 * s, 0)); const top = mesh(new THREE.CircleGeometry(0.28 * s, 20), new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (c) => { c.fillStyle = "#e0b880"; c.fillRect(0, 0, 64, 64); c.strokeStyle = "#a87a48"; c.lineWidth = 2; for (let r = 4; r < 32; r += 5) { c.beginPath(); c.arc(32, 32, r, 0, PI * 2); c.stroke(); } }) }), 0, 0.351 * s, 0); top.rotation.x = -PI / 2; g.add(top); return onG(g, x, z); };
  const log = (x, z, ry) => { const g = new THREE.Group(); const l = mesh(new THREE.CylinderGeometry(0.2, 0.22, 1.8, 12), barkM, 0, 0.2, 0); l.rotation.z = PI / 2; g.add(l); g.rotation.y = ry; return onG(g, x, z); };
  for (let i = 0; i < 300; i++) { const x = ISLE.x + (hash(i * 8.1) - 0.5) * 100, z = ISLE.z + (hash(i * 2.3) - 0.5) * 100; if (!okSpot(x, z)) continue; if (i % 3 === 0) stump(x, z, 0.8 + 0.6 * hash(i)); else if (i % 3 === 1) log(x, z, hash(i) * 6); else { for (let k = 0; k < 3; k++) { const r = mesh(W.ROCKG[(i + k) % 6], rockM); r.scale.setScalar(0.25 + 0.3 * hash(i + k)); onG(r, x + k * 0.5, z + (hash(k + i) - 0.5), 0.0); } } if (i > 60) break; }
  for (let i = 0; i < 14; i++) { const x = -10 + (i % 7) * 0.7, z = 3.5 + Math.floor(i / 7) * 0.8; if (!okSpot(x, z)) continue; const sf = new THREE.Group(); const h = 1.0 + 0.3 * hash(i); sf.add(mesh(new THREE.CylinderGeometry(0.025, 0.03, h, 6), mat("#4a8a2a", 0.7), 0, h / 2, 0)); const head = new THREE.Group(); head.position.y = h; head.rotation.x = 0.4;
    for (let k = 0; k < 12; k++) { const pe = mesh(new THREE.SphereGeometry(0.06, 8, 6), mat("#ffc81a", 0.5)); pe.scale.set(0.6, 1.5, 0.3); pe.position.set(Math.cos(k * 0.52) * 0.13, Math.sin(k * 0.52) * 0.13, 0); pe.rotation.z = k * 0.52 - PI / 2; head.add(pe); } head.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 16), mat("#6a3a1a", 0.8), 0, 0, 0.01).rotateX(PI / 2)); sf.add(head); sf.rotation.y = 0.3; onG(sf, x, z); }
  /* clubhouse yard: mailbox, lanterns, rope swing, flower boxes, stepping stones along the path */
  const club = W.club; const cl = (o, x, y, z) => { o.position.set(x, y, z); club.add(o); return o; };
  { const mb = new THREE.Group(); mb.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 8), plankM, 0, 0.5, 0)); const box = mesh(new RoundedBoxGeometry(0.28, 0.24, 0.42, 3, 0.1), mat("#4ab0ff", 0.4, 0, { clearcoat: 0.8 }), 0, 1.1, 0); mb.add(box); const fl = mesh(new THREE.BoxGeometry(0.02, 0.18, 0.08), mat("#ff4a3a", 0.5), 0.15, 1.2, -0.08); mb.add(fl); cl(mb, 2.4, 0, 2.4); }
  for (const [x, z] of [[1.6, 3.4], [-1.6, 3.2], [2.9, 1.0]]) { const ln = new THREE.Group(); ln.add(mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.2, 8), mat("#3a3a4a", 0.4, 0.6), 0, 0.6, 0)); ln.add(mesh(new RoundedBoxGeometry(0.2, 0.26, 0.2, 2, 0.04), new THREE.MeshPhysicalMaterial({ color: "#fff0b0", emissive: "#ffc860", emissiveIntensity: 0.35, roughness: 0.3 }), 0, 1.32, 0)); ln.add(mesh(new THREE.ConeGeometry(0.17, 0.12, 4), mat("#3a3a4a", 0.4, 0.6), 0, 1.5, 0).rotateY(PI / 4)); cl(ln, x, 0, z); }
  { const sw = new THREE.Group(); sw.position.set(-1.5, 3.25, 1.2); for (const sd of [-1, 1]) sw.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.6, 6), mat("#d8b878", 0.8), sd * 0.3, -1.3, 0)); sw.add(mesh(new RoundedBoxGeometry(0.75, 0.06, 0.3, 2, 0.02), plankM, 0, -2.6, 0)); club.add(sw); W.swing = sw; }
  for (const x of [-0.9, 0.4]) { const fb = new THREE.Group(); fb.add(mesh(new RoundedBoxGeometry(0.6, 0.16, 0.2, 2, 0.03), plankM)); for (let k = 0; k < 5; k++) fb.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(["#ff6fa8", "#ffd23a", "#ffffff"][k % 3], 0.5), -0.22 + k * 0.11, 0.1, 0)); cl(fb, x === 0.4 ? -0.65 : -0.65, 4.32, 1.2); if (x === 0.4) fb.position.set(1.0, 4.32, -0.3), fb.rotation.y = PI / 2, fb.position.x = 1.32; }
  const stoneM = mat("#c8c0b0", 0.85, 0, { flatShading: true }); for (const c of [curveUp, curveDown]) for (let i = 0; i <= 90; i++) { const u = i / 90; const p = c.getPoint(u), tg = c.getTangent(u); const sd = (i % 2 ? 1 : -1) * (1.35 + 0.2 * hash(i)); const x = p.x - tg.z * sd, z = p.z + tg.x * sd; if (hash(i * 3 + (c === curveUp ? 0 : 50)) > 0.55) continue; const st = mesh(new THREE.DodecahedronGeometry(0.09 + 0.07 * hash(i), 0), stoneM); st.scale.y = 0.5; onG(st, x, z, 0.02); }
  /* the stream: a flowing ribbon of water in its carved bed, a spring with rocks at the top, an arched wooden bridge on the west trail */
  { const N = 220, pts = [], wl = []; let prevY = 1e9; for (let i = 0; i <= N; i++) { const u = i / N; const p = curveStream.getPoint(u); let y = groundRaw(p.x, p.z) - 0.36; y = Math.max(y, SEA_Y + 0.02); prevY = y; pts.push(p); wl.push(y); }
    { const sm = wl.slice(); for (let i = 0; i <= N; i++) { let s = 0, n = 0; for (let j = Math.max(0, i - 6); j <= Math.min(N, i + 6); j++) { s += wl[j]; n++; } sm[i] = s / n; } for (let i = 0; i <= N; i++) wl[i] = sm[i]; } // water follows the bed (it used to sink under the ground where the land rises)
    const pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) { const p = pts[i], tg = curveStream.getTangent(i / N); const sd = V(-tg.z, 0, tg.x).normalize(); const w = 1.15 + 0.25 * Math.sin(i * 0.3);
      for (const k of [-1, 1]) { const q = p.clone().addScaledVector(sd, k * w); pos.push(q.x, wl[i], q.z); uv.push((k + 1) / 2, i / 6); } if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const flowN = W.waterN.clone(); flowN.repeat.set(1, 1); flowN.needsUpdate = true; W.flowN = flowN;
    const sm = new THREE.MeshPhysicalMaterial({ color: "#5cc8e8", roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, normalMap: flowN, normalScale: new THREE.Vector2(0.35, 0.35), transparent: true, opacity: 0.86, side: THREE.DoubleSide });
    const st = new THREE.Mesh(g, sm); st.receiveShadow = true; scene.add(st); W.stream = st;
    // foam flecks + pebbles in the bed
    for (let i = 0; i < 60; i++) { const u = hash(i * 7.7); const p = curveStream.getPoint(u), tg = curveStream.getTangent(u); const sd = V(-tg.z, 0, tg.x).normalize(); const q = p.clone().addScaledVector(sd, (hash(i * 3) - 0.5) * 2.4); const r = mesh(W.ROCKG[i % 6], rockM); r.scale.setScalar(0.12 + 0.18 * hash(i * 5)); r.position.set(q.x, groundH(q.x, q.z) + 0.03, q.z); scene.add(r); }
    // spring
    const s0 = STREAM[0]; for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.4; const r = mesh(W.ROCKG[k % 6], rockM); r.scale.setScalar(0.6 + 0.5 * hash(k)); const x = s0.x + Math.cos(a) * (1.6 + 0.4 * hash(k * 3)) - 1.0, z = s0.z + Math.sin(a) * (1.6 + 0.4 * hash(k * 3)) - 1.2; r.position.set(x, groundH(x, z) + 0.1, z); scene.add(r); }
    // bridge
    const bp = V(-13, 0, -5); const tg = curveStream.getTangent(0.37).setY(0).normalize(); const across = V(-tg.z, 0, tg.x).normalize(); const by = groundRaw(bp.x, bp.z); const br = new THREE.Group(); br.position.set(bp.x, by, bp.z); br.rotation.y = Math.atan2(across.x, across.z); scene.add(br); W.bridge = br;
    const L = 4.2; for (let i = 0; i < 16; i++) { const u = i / 15 - 0.5; const z = u * L, y = 0.12 + 0.55 * Math.cos(u * PI); const pl = mesh(new RoundedBoxGeometry(1.5, 0.07, 0.24, 2, 0.02), plankM, 0, y, z); pl.rotation.x = Math.atan(0.55 * PI / L * Math.sin(u * PI)); br.add(pl); }
    for (const sd of [-0.72, 0.72]) { const rp = []; for (let i = 0; i <= 12; i++) { const u = i / 12 - 0.5; rp.push(V(sd, 0.72 + 0.55 * Math.cos(u * PI), u * L * 0.95)); } br.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp), 30, 0.04, 6), plankM)); for (let i = 0; i <= 6; i++) { const u = i / 6 - 0.5; const y = 0.12 + 0.55 * Math.cos(u * PI); br.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.62, 6), plankM, sd, y + 0.3, u * L * 0.95)); } }
    for (const sd of [-1, 1]) for (const xx of [-0.95, 0.95]) { const r = mesh(W.ROCKG[sd > 0 ? 1 : 3], rockM, xx, -0.05, sd * 2.25); r.scale.setScalar(0.32); br.add(r); } }
  /* hill top: bench + picnic table spot */
  { const bx = 2.6, bz = -40.5; const bench = new THREE.Group(); bench.add(mesh(new RoundedBoxGeometry(1.6, 0.08, 0.4, 2, 0.02), plankM, 0, 0.45, 0)); bench.add(mesh(new RoundedBoxGeometry(1.6, 0.35, 0.06, 2, 0.02), plankM, 0, 0.75, -0.2)); for (const sd of [-0.65, 0.65]) bench.add(mesh(new THREE.BoxGeometry(0.08, 0.45, 0.36), plankM, sd, 0.22, 0)); bench.rotation.y = -0.6; onG(bench, bx, bz); }
}
