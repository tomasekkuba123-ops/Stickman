/* Kids series characters v2: Lili (frog), Klik (crab), Bob (hamster).
   Y-up, 1 unit = 1 m, Root at (0,0,0) on the ground, every movable part is a Group with its origin at the joint pivot.
   v2: eyelids (blink / squint), brows, look-at pupils, expressive lip-sync mouth (open + width + smile/frown), walk / run / jump cycles,
   spring secondary motion (hard hat, goggles, backpack, eye stalks), physical materials (fur, wet skin, clearcoat shell). */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { dress } from "./newcast.js";
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const mat = (hex, r = 0.5, m = 0, o = {}) => new THREE.MeshPhysicalMaterial({ color: hex, roughness: r, metalness: m, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
const grp = (parent, name, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); if (parent) parent.add(g); return g; };
const sph = (r, ws = 32, hs = 24) => new THREE.SphereGeometry(r, ws, hs);
const cap = (r, len, rs = 16) => new THREE.CapsuleGeometry(r, len, 8, rs);
const seg = (parent, name, r0, r1, len, m, x = 0, y = 0, z = 0) => { const g = grp(parent, name, x, y, z); g.add(mesh(new THREE.CylinderGeometry(r0, r1, len, 18), m, 0, -len / 2, 0)); g.add(mesh(sph(r0, 16, 12), m)); return g; };
const canvasTex = (w, h, draw, srgb = true) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };

/* ---------- v3 detail helpers: iris texture, fur shells, leather with stitching, fine skin bumps ---------- */
const irisTex = (base, dark, light) => canvasTex(256, 256, (g, w, h) => { const c = w / 2; const gr = g.createRadialGradient(c, c, 10, c, c, c); gr.addColorStop(0, dark); gr.addColorStop(0.35, base); gr.addColorStop(0.78, light); gr.addColorStop(0.9, base); gr.addColorStop(1, dark); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { const a = hash(i * 3.3) * PI * 2, r0 = c * (0.3 + 0.2 * hash(i)), r1 = c * (0.75 + 0.2 * hash(i * 7)); g.strokeStyle = hash(i * 5) > 0.5 ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.16)"; g.lineWidth = 1 + 2 * hash(i * 9); g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a + 0.05) * r1, c + Math.sin(a + 0.05) * r1); g.stroke(); }
  g.strokeStyle = "rgba(0,0,0,0.55)"; g.lineWidth = 10; g.beginPath(); g.arc(c, c, c - 6, 0, PI * 2); g.stroke(); }, true);
const planarUV = (geo, r) => { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * r) + 0.5, p.getY(i) / (2 * r) + 0.5); uv.needsUpdate = true; return geo; };
const strandT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const v = Math.floor(120 + 135 * hash(i * 4.7)); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(hash(i * 1.7) * w, hash(i * 3.9) * h, 0.9 + 0.9 * hash(i), 0, PI * 2); g.fill(); } }, false);
function furShells(m, map, n = 4, len = 0.014, tint = "#ffffff", gap = 0.9) { // short soft fur: n alpha-tested shells over a sphere, open at the front (face / belly)
  const r = m.geometry.parameters.radius || 0.2; strandT.repeat.set(7, 7); const geo = new THREE.SphereGeometry(r, 40, 30, PI / 2 + gap, PI * 2 - 2 * gap);
  for (let k = 1; k <= n; k++) { const sm = new THREE.MeshStandardMaterial({ map, color: new THREE.Color(tint).multiplyScalar(0.9 + 0.1 * k / n), alphaMap: strandT, alphaTest: 0.25 + 0.6 * k / n, roughness: 0.95 });
    const sh = new THREE.Mesh(geo, sm); sh.scale.setScalar(1 + (len * k) / (n * r)); sh.castShadow = false; sh.receiveShadow = true; m.add(sh); } }
const leatherT = (base, stitch, rep = 1) => { const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = hash(i) > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)"; g.beginPath(); g.arc(hash(i * 2.3) * w, hash(i * 5.1) * h, 1 + 3 * hash(i * 7), 0, PI * 2); g.fill(); }
  if (stitch) { g.strokeStyle = stitch; g.lineWidth = 4; g.setLineDash([10, 8]); g.strokeRect(16, 16, w - 32, h - 32); } }); t.repeat.set(rep, rep); return t; };
const bumpT = (n, sz) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#808080"; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const x = hash(i * 1.1) * w, y = hash(i * 2.9) * h, r = sz * (0.5 + hash(i * 4.3)); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, hash(i) > 0.3 ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.4)"); gr.addColorStop(1, "rgba(128,128,128,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }, false);

/* ---------- shared face parts ---------- */
// eye: ball + iris on an aim group (look) + upper / lower lids in skin colour
function makeEye(parent, name, x, y, z, r, o) {
  const e = grp(parent, name, x, y, z); e.add(mesh(sph(r), o.sclera));
  const aim = grp(e, "Aim"); const ir = o.iris ? mesh(planarUV(sph(r * 0.6, 32, 20), r * 0.6), o.iris, 0, 0, r * 0.83) : null; if (ir) { ir.scale.z = 0.3; aim.add(ir); }
  const pu = mesh(sph(r * (o.pupilK || 0.38), 20, 14), o.pupil, 0, 0, r * 0.93); pu.scale.z = 0.28; aim.add(pu);
  const sh0 = mesh(sph(r * 0.14, 12, 10), o.shine, r * 0.22, r * 0.24, r * 0.88); aim.add(sh0); { const soft = mesh(sph(r * 0.3, 16, 12), o.glow || o.shine, -r * 0.05, -r * 0.3, r * 0.82); soft.scale.z = 0.2; soft.castShadow = false; if (o.glow) aim.add(soft); } aim.add(mesh(sph(r * 0.06, 8, 6), o.shine, -r * 0.13, -r * 0.15, r * 0.95));
  const lidU = mesh(new THREE.SphereGeometry(r * 1.12, 32, 12, 0, PI * 2, 0, PI / 2), o.lid); lidU.castShadow = false; e.add(lidU);
  const lidL = mesh(new THREE.SphereGeometry(r * 1.11, 32, 12, 0, PI * 2, PI / 2, PI / 2), o.lid); lidL.castShadow = false; e.add(lidL);
  e.userData = { aim, lidU, lidL, r, ir, pu, sh0, side: name === "RightEye" ? -1 : 1 }; return e;
}
function setEye(e, f) { const u = e.userData; const open = clamp(f.open ?? 1), happy = clamp(f.happy ?? 0);
  u.lidU.rotation.x = lerp(1.62, -1.15 - 0.25 * clamp(f.wide ?? 0), open) + 0.35 * clamp(f.angry ?? 0) * open; u.lidU.rotation.z = (f.lidTilt || 0);
  u.lidL.rotation.x = lerp(1.0, -0.55, happy) - (1 - open) * 0.5; const lk = f.look || [0, 0]; u.aim.rotation.set(-lk[1] * 0.45, lk[0] * 0.6, 0);
  /* EP5 finer faces: pupil size (0.6 scared .. 1.4 adoring), sparkle (bigger eye shine), one-eye wink */
  const pk = clamp(f.pupil ?? 1, 0.5, 1.6), sp = clamp(f.sparkle ?? 0); u.pu.scale.set(pk, pk, 0.28); if (u.ir) u.ir.scale.set(1 + (pk - 1) * 0.35, 1 + (pk - 1) * 0.35, 0.3); u.sh0.scale.setScalar(1 + 0.9 * sp);
  const wk = clamp(u.side > 0 ? f.winkL || 0 : f.winkR || 0); if (wk > 0) { u.lidU.rotation.x = lerp(u.lidU.rotation.x, 1.62, wk); u.lidL.rotation.x = lerp(u.lidL.rotation.x, 0.1, wk * 0.7); } }
// brow: a bent capsule over the eye; up (-1 sad .. +1 surprised), angry (inner end down)
function makeBrow(parent, x, y, z, len, th, m, side) { const b = grp(parent, "Brow", x, y, z); const c = mesh(cap(th, len), m); c.rotation.z = PI / 2; b.add(c); b.userData = { y0: y, side }; return b; }
function setBrow(b, f, amp = 0.03) { const u = b.userData; const tl = f.browTilt || 0; b.position.y = u.y0 + amp * (f.brow || 0) - amp * 0.6 * (f.angry || 0) + amp * tl * (u.side > 0 ? 0.9 : -0.35) + amp * 0.35 * (f.worry || 0);
  b.rotation.z = u.side * (0.42 * (f.angry || 0) - 0.3 * Math.max(0, -(f.brow || 0)) - 0.38 * (f.worry || 0)) + (u.side > 0 ? 0.18 * tl : 0);
  const as = f.browAsym || 0; if (as) { b.position.y += amp * 0.9 * as * u.side; b.rotation.z += 0.15 * as * (u.side > 0 ? 1 : 0); } }
// mouth: dark cavity (lower half-sphere) + teeth + tongue; scale x = width, scale y = open, frown flips it
function makeMouth(parent, x, y, z, w, h, o) { const m = grp(parent, "Mouth", x, y, z); const inner = grp(m, "Inner");
  const cav = mesh(new THREE.SphereGeometry(w, 32, 16, 0, PI * 2, PI / 2, PI / 2), o.cavity); cav.scale.set(1, h / w, 0.38); cav.castShadow = false; inner.add(cav);
  const tg = mesh(sph(w * 0.55), o.tongue, 0, -h * 0.62, -w * 0.05); tg.scale.set(1.15, 0.4, 0.7); inner.add(tg);
  if (o.teeth) o.teeth.forEach((t) => inner.add(t)); if (o.lip) { const lp = mesh(new THREE.TorusGeometry(w * 1.0, o.lipT || w * 0.08, 8, 40, PI), o.lip); lp.rotation.z = PI; lp.scale.set(1, h / w, 1); inner.add(lp); }
  m.userData = { inner, h, w }; return m; }
function setMouth(m, f) { const sm = f.smile ?? 1, op = clamp(f.mouthOpen ?? 0), wd = f.mouthWid ?? 0; const base = Math.abs(sm) * 0.55 + 0.12;
  m.userData.inner.scale.set((1 + 0.22 * wd - 0.25 * (f.oo || 0)) * (sm < 0 ? 0.6 : 1), (base + 0.85 * op + 0.35 * (f.oo || 0)) * (sm < 0 ? -1 : 1), 1); m.userData.inner.position.y = sm < 0 ? -m.userData.h * 0.9 : 0; const sk = f.smirk || 0; m.userData.inner.rotation.z = 0.28 * sk; m.userData.inner.position.x = m.userData.w * 0.22 * sk; }
/* ---------- expression library: 15 named faces for every character (blend with rig.expr(name, k, base)) ---------- */
export const EXPR = {
  joy: { smile: 1, happy: 0.35, brow: 0.3, mouthOpen: 0.25, mouthWid: 0.3 },
  laugh: { smile: 1, happy: 0.8, open: 0.45, brow: 0.6, mouthOpen: 0.75, mouthWid: 0.6 },
  surprise: { wide: 1, brow: 1, smile: 0.25, oo: 0.9, mouthOpen: 0.55, mouthWid: -0.2 },
  curious: { brow: 0.35, browTilt: 1, smile: 0.45, lidTilt: 0.08, oo: 0.35, mouthOpen: 0.08, look: [0.25, 0.1] },
  fear: { wide: 1, brow: 0.8, worry: 1, smile: -0.6, mouthOpen: 0.4, mouthWid: 0.7 },
  sad: { brow: -0.6, worry: 0.9, smile: -0.8, open: 0.7, look: [0, -0.5] },
  think: { brow: 0.3, browTilt: 1, smile: 0.25, oo: 0.5, open: 0.85, lidTilt: 0.12, look: [0.55, 0.6] },
  excited: { wide: 0.8, brow: 0.9, smile: 1, happy: 0.35, mouthOpen: 0.65, mouthWid: 0.7 },
  disappointed: { brow: -0.5, worry: 0.5, smile: -0.45, open: 0.55, mouthWid: -0.3, look: [0, -0.6] },
  determined: { angry: 0.55, brow: -0.1, smile: 0.55, open: 0.85, mouthWid: 0.35 },
  confused: { browTilt: 1, brow: 0.2, worry: 0.3, smile: -0.25, mouthWid: -0.4, oo: 0.3, lidTilt: 0.2, look: [-0.35, 0.3] },
  relief: { happy: 0.5, open: 0.6, smile: 0.85, brow: -0.25, worry: 0.4, oo: 0.35, mouthOpen: 0.2 },
  embarrassed: { blush: 1, happy: 0.55, smile: 0.55, brow: -0.2, worry: 0.6, mouthWid: 0.5, look: [0.35, -0.45] },
  tired: { open: 0.42, brow: -0.45, worry: 0.3, smile: 0.1, oo: 0.3, mouthOpen: 0.12, look: [0, -0.25] },
  awe: { wide: 0.9, brow: 0.85, smile: 0.65, happy: 0.1, mouthOpen: 0.45, oo: 0.45, look: [0, 0.45], pupil: 1.35, sparkle: 0.8 },
  /* EP5: finer faces (pupil size, sparkle, wink, one brow, smirk) */
  shy: { blush: 0.9, happy: 0.3, open: 0.8, smile: 0.35, worry: 0.55, brow: 0.1, mouthWid: -0.3, pupil: 1.3, sparkle: 0.6, look: [0.45, -0.5] },
  hopeful: { brow: 0.55, worry: 0.45, smile: 0.6, pupil: 1.35, sparkle: 1, oo: 0.2, look: [0, 0.15] },
  proud: { happy: 0.65, open: 0.75, smile: 1, brow: 0.25, mouthWid: 0.55, mouthOpen: 0.15, sparkle: 0.4 },
  sly: { smirk: 0.85, browAsym: 0.9, open: 0.72, smile: 0.6, lidTilt: 0.1, look: [0.3, 0] },
  wink: { winkL: 1, smile: 1, happy: 0.45, smirk: 0.35, brow: 0.3, mouthWid: 0.3, sparkle: 0.5 },
  nervous: { worry: 0.85, brow: 0.35, smile: -0.2, mouthWid: 0.6, pupil: 0.75, wide: 0.3, look: [-0.3, -0.2] },
  touched: { happy: 0.6, open: 0.7, worry: 0.5, smile: 0.85, sparkle: 1, pupil: 1.35, blush: 0.6, brow: 0.2 },
};
EXPR.fear.pupil = 0.62; EXPR.surprise.pupil = 0.75; EXPR.joy.sparkle = 0.4; EXPR.laugh.sparkle = 0.3; EXPR.excited.sparkle = 0.7; EXPR.excited.pupil = 1.15; EXPR.curious.pupil = 1.2; EXPR.curious.browAsym = 0.45; EXPR.confused.browAsym = 0.7; EXPR.sad.pupil = 1.25;
const FACE0 = { open: 1, happy: 0, wide: 0, angry: 0, brow: 0, smile: 1, mouthOpen: 0, mouthWid: 0, oo: 0, lidTilt: 0, browTilt: 0, worry: 0, blush: 0, pupil: 1, sparkle: 0, winkL: 0, winkR: 0, browAsym: 0, smirk: 0 };
export function exprFace(name, k = 1, base = {}) { const e = EXPR[name] || {}; const out = { ...base }; k = clamp(k);
  for (const key of Object.keys(FACE0)) { const a = base[key] ?? FACE0[key], b = e[key] ?? (key === "open" ? 1 : key === "smile" ? a : FACE0[key]); out[key] = lerp(a, b, k); }
  if (e.look) { const a = base.look || [0, 0]; out.look = [lerp(a[0], e.look[0], k), lerp(a[1], e.look[1], k)]; } return out; }
/* ---------- spring secondary motion (deterministic: integrated over the last 1.2 s of a pose function) ---------- */
export function spring(fn, t, k = 70, c = 7, span = 1.2) { const dt = 1 / 120; let x = fn(t - span), v = 0; for (let s = t - span; s < t; s += dt) { const a = k * (fn(s) - x) - c * v; v += a * dt; x += v * dt; } return x; }
/* ---------- natural blink: every ~2.4-4.6 s, 0.16 s long, sometimes a double blink ---------- */
export function blinkAt(t, seed = 0) { let tt = 0.6 + hash(seed) * 2, i = 0; while (tt < t + 1) { const d = t - tt; if (d >= 0 && d < 0.16) return Math.abs(d - 0.08) / 0.08; if (hash(seed * 13 + i) > 0.82 && d >= 0.22 && d < 0.38) return Math.abs(d - 0.3) / 0.08; tt += 2.4 + 2.2 * hash(seed * 7 + i * 3.1); i++; } return 1; }

/* ---------- EP5: saccades — the eyes hop to a new spot every 0.5-1.7 s (a 60 ms jump), returns [dx, dy] to add to look ---------- */
export function saccade(t, seed = 0, amp = 0.14) { let t0 = hash(seed * 3.7) * 0.8, i = 0, a = [0, 0], b = [0, 0]; if (t < t0) return [0, 0];
  for (;;) { a = b; b = [(hash(seed * 11 + i * 1.7) - 0.5) * 2 * amp, (hash(seed * 5 + i * 2.9) - 0.5) * 1.2 * amp]; const d = 0.5 + 1.2 * hash(seed + i * 4.1);
    if (t < t0 + d) { const k = clamp((t - t0) / 0.06); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; } t0 += d; i++; } }

/* ---------- gait: legs / body bob for walk (amp 0..1), run (run 0..1), jump crouch ---------- */
function gaitLeg(phase, side, amp, run) { const p = phase * PI * 2 + (side > 0 ? 0 : PI); const sw = Math.sin(p) * (0.45 + 0.35 * run) * amp; const lift = Math.max(0, Math.cos(p)) * (0.5 + 0.6 * run) * amp; return { sw, lift }; }

/* ================= LILI — frog, smart inventor (1.05 m) ================= */
export function makeLili() {
  const spotT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#6AB03A"; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(70,140,40,${0.25 + 0.2 * hash(i)})`; g.beginPath(); g.arc(hash(i * 3) * w, hash(i * 7) * h, 6 + 16 * hash(i * 11), 0, PI * 2); g.fill(); }
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(255,255,255,${0.04 * hash(i * 5)})`; g.fillRect(hash(i * 13) * w, hash(i * 17) * h, 2, 2); } });
  const skinB = bumpT(900, 7); skinB.repeat.set(3, 3);
  const M = { skin: mat("#ffffff", 0.42, 0, { map: spotT, bumpMap: skinB, bumpScale: 0.6, clearcoat: 0.7, clearcoatRoughness: 0.28, sheen: 0.45, sheenRoughness: 0.4, sheenColor: new THREE.Color("#d8ffb0") }), belly: mat("#D7E69C", 0.5, 0, { sheen: 0.4, sheenColor: new THREE.Color("#ffffe0") }),
    frame: mat("#6B4226", 0.4, 0.05, { clearcoat: 0.6 }), lens: mat("#E0F7FA", 0.03, 0, { transparent: true, opacity: 0.12, depthWrite: false, clearcoat: 1 }),
    pack: mat("#ffffff", 0.7, 0, { map: leatherT("#8D5524", "rgba(240,210,160,0.8)"), sheen: 0.5, sheenColor: new THREE.Color("#c89060") }), pack2: mat("#ffffff", 0.72, 0, { map: leatherT("#6e3f18", "rgba(230,190,140,0.7)") }), buckle: mat("#B0BEC5", 0.28, 0.85), sclera: mat("#FFFFFF", 0.1, 0, { clearcoat: 1 }), iris: mat("#ffffff", 0.15, 0, { map: irisTex("#3f8a1e", "#163208", "#86cc3c"), clearcoat: 1, clearcoatRoughness: 0.02 }), glow: new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.1, depthWrite: false }),
    pupil: mat("#111111", 0.05, 0, { clearcoat: 1 }), shine: new THREE.MeshBasicMaterial({ color: "#ffffff" }), cavity: mat("#5C1B22", 0.75, 0, { side: THREE.DoubleSide }), teeth: mat("#FAF9F6", 0.3, 0, { clearcoat: 0.6 }), tongue: mat("#E86A7A", 0.55), brow: mat("#3f7a22", 0.6) };
  const root = grp(null, "Root"), P = {};
  const hips = P.hips = grp(root, "Hips", 0, 0.32, 0);
  const body = P.body = grp(hips, "Body", 0, 0.16, 0);
  const pts = []; for (let i = 0; i <= 18; i++) { const k = i / 18, y = -0.19 + k * 0.36; const r = k < 0.14 ? 0.15 * Math.sin((k / 0.14) * PI / 2) + 0.003 : 0.15 - (0.15 - 0.09) * Math.pow((k - 0.14) / 0.86, 1.4); pts.push(new THREE.Vector2(Math.max(0.001, r), y)); }
  const b = mesh(new THREE.LatheGeometry(pts, 40), M.skin); b.scale.set(1.05, 1, 0.95); body.add(b);
  const bel = mesh(sph(0.12), M.belly, 0, -0.05, 0.066); bel.scale.set(0.95, 1.25, 0.68); body.add(bel);
  // backpack (spring swing)
  const bp = P.backpack = grp(body, "Backpack", 0, 0.06, -0.12);
  const packMain = grp(bp, "Pack"); packMain.position.set(0, -0.06, -0.08);
  packMain.add(mesh(new RoundedBoxGeometry(0.24, 0.28, 0.15, 5, 0.05), M.pack));
  packMain.add(mesh(new RoundedBoxGeometry(0.17, 0.12, 0.06, 4, 0.025), M.pack, 0, -0.06, -0.09)); packMain.add(mesh(new RoundedBoxGeometry(0.175, 0.045, 0.065, 3, 0.02), M.pack2, 0, -0.005, -0.092));
  const flap = mesh(new RoundedBoxGeometry(0.245, 0.1, 0.16, 4, 0.04), M.pack2, 0, 0.12, -0.0); packMain.add(flap);
  for (const s of [-1, 1]) { packMain.add(mesh(new RoundedBoxGeometry(0.06, 0.1, 0.11, 3, 0.02), M.pack, s * 0.135, -0.06, 0)); packMain.add(mesh(new THREE.BoxGeometry(0.03, 0.12, 0.01), M.pack2, s * 0.05, 0.05, -0.083)); packMain.add(mesh(new THREE.BoxGeometry(0.034, 0.024, 0.014), M.buckle, s * 0.05, 0.01, -0.09)); }
  packMain.add(mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 16, PI), M.pack2, 0, 0.17, 0)); packMain.add(mesh(new THREE.BoxGeometry(0.035, 0.024, 0.014), M.buckle, 0, -0.03, -0.125));
  for (const s of [-1, 1]) { const st = mesh(new THREE.TorusGeometry(0.105, 0.012, 8, 24, PI * 1.2), M.pack2); st.rotation.set(0, PI / 2, PI * 0.42); st.position.set(s * 0.075, 0.0, 0.07); bp.add(st); bp.add(mesh(new THREE.BoxGeometry(0.022, 0.02, 0.01), M.buckle, s * 0.075, -0.07, 0.19)); }
  // head (big, the eyes sit on top)
  const head = P.head = grp(body, "Head", 0, 0.2, 0);
  const hd = mesh(sph(0.22), M.skin, 0, 0.09, 0.02); hd.scale.set(1.08, 0.74, 0.86); head.add(hd);
  const jaw = mesh(sph(0.2), M.belly, 0, 0.02, 0.05); jaw.scale.set(1.04, 0.45, 0.82); head.add(jaw);
  for (const s of [-1, 1]) head.add(mesh(sph(0.105), M.skin, s * 0.12, 0.215, 0.03));
  const EO = { sclera: M.sclera, iris: M.iris, pupil: M.pupil, shine: M.shine, glow: M.glow, lid: M.skin, pupilK: 0.34 };
  P.eyeL = makeEye(head, "LeftEye", 0.12, 0.225, 0.085, 0.09, EO); P.eyeR = makeEye(head, "RightEye", -0.12, 0.225, 0.085, 0.09, EO);
  P.browL = makeBrow(head, 0.12, 0.335, 0.1, 0.07, 0.013, M.brow, 1); P.browR = makeBrow(head, -0.12, 0.335, 0.1, 0.07, 0.013, M.brow, -1);
  const gog = P.goggles = grp(head, "Goggles", 0, 0.225, 0.19); const gg = grp(gog, "Frame"); P.gogFrame = gg;
  for (const s of [-1, 1]) { gg.add(mesh(new THREE.TorusGeometry(0.108, 0.02, 14, 44), M.frame, s * 0.12, 0, 0)); const ln = mesh(new THREE.CircleGeometry(0.1, 36), M.lens, s * 0.12, 0, 0.004); ln.castShadow = false; gg.add(ln);
    { const hl = mesh(new THREE.RingGeometry(0.068, 0.082, 24, 1, 0.5, 1.1), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }), s * 0.12, 0, 0.006); hl.castShadow = false; gg.add(hl); }
    const tp = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.29, 8), M.frame, s * 0.222, 0.01, -0.14); tp.rotation.x = PI / 2; tp.rotation.y = s * 0.15; gg.add(tp); gg.add(mesh(sph(0.016), M.frame, s * 0.225, 0.0, 0.0)); }
  const br = mesh(new THREE.TorusGeometry(0.03, 0.013, 8, 16, PI), M.frame, 0, 0.005, 0.0); gg.add(br);
  for (const s of [-1, 1]) { const bl = mesh(sph(0.03), mat("#ff8f9a", 0.7, 0, { transparent: true, opacity: 0, depthWrite: false }), s * 0.2, 0.075, 0.125); bl.scale.set(1.3, 0.7, 0.3); bl.rotation.y = s * 0.75; bl.castShadow = false; head.add(bl); (P.blush = P.blush || []).push(bl); bl.userData.base = 0; }
  P.mouth = makeMouth(head, 0, 0.035, 0.155, 0.16, 0.085, { cavity: M.cavity, tongue: M.tongue, lip: M.skin, lipT: 0.012,
    teeth: Array.from({ length: 9 }, (_, j) => { const i = j - 4; return mesh(new RoundedBoxGeometry(0.026, 0.028, 0.014, 2, 0.006), M.teeth, i * 0.031, -0.014 - 0.0011 * i * i, 0.03 - 0.0011 * i * i); }) });
  // arms (3-finger hands)
  const arm = (name, s) => { const a = grp(body, name, s * 0.12, 0.1, 0); const up = seg(a, "Upper", 0.034, 0.03, 0.16, M.skin);
    const fo = seg(up, "Forearm", 0.03, 0.027, 0.14, M.skin, 0, -0.16, 0); const hand = grp(fo, "Hand", 0, -0.15, 0);
    hand.add(mesh(sph(0.042), M.skin)); for (let f = -1; f <= 1; f++) { const fg = grp(hand, "Finger", f * 0.024, -0.02, 0.005); fg.rotation.z = f * 0.38; fg.add(mesh(cap(0.012, 0.055), M.skin, 0, -0.035, 0)); fg.add(mesh(sph(0.019, 12, 8), M.skin, 0, -0.07, 0)); }
    a.userData = { up, fo, hand, s }; return a; };
  P.armL = arm("LeftArm", 1); P.armR = arm("RightArm", -1);
  const leg = (name, s) => { const l = grp(hips, name, s * 0.09, 0.0, 0); const th = seg(l, "Thigh", 0.052, 0.04, 0.16, M.skin);
    const sh = seg(th, "Shin", 0.04, 0.032, 0.14, M.skin, 0, -0.16, 0); const ft = grp(sh, "Foot", 0, -0.14, 0.0);
    const pad = mesh(sph(0.05), M.skin, 0, -0.008, 0.04); pad.scale.set(1.1, 0.32, 1.5); ft.add(pad);
    for (let f = -1; f <= 1; f++) { const toe = mesh(cap(0.014, 0.07), M.skin, f * 0.047, -0.01, 0.1); toe.rotation.set(PI / 2, 0, -f * 0.35); ft.add(toe); ft.add(mesh(sph(0.021, 12, 8), M.skin, f * 0.062, -0.012, 0.145)); }
    l.userData = { th, sh, ft, s }; return l; };
  P.legL = leg("LeftLeg", 1); P.legR = leg("RightLeg", -1);
  return dress(finishRig(root, P, { name: "Lili", height: 1.05, hipY: 0.32, legLen: 0.3, faceUp: 0.03 }), "lili");
}

/* ================= KLIK — crab, clumsy strongman (0.65 m, low-poly faceted) ================= */
export function makeKlik(opts = {}) {
  const hexT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = "#E34227"; g.fillRect(0, 0, w, h); const R = 30; g.lineWidth = 5; for (let row = -1; row < 7; row++) for (let col = -1; col < 12; col++) { const cx = col * R * 1.73 + (row % 2) * R * 0.866, cy = row * R * 1.5;
      g.beginPath(); for (let k = 0; k < 6; k++) { const a = PI / 6 + k * PI / 3; g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); } g.closePath(); g.fillStyle = `hsl(${8 + 4 * hash(row * 9 + col)},${72 + 8 * hash(col)}%,${50 + 6 * hash(row + col * 3)}%)`; g.fill(); g.strokeStyle = "#a82a14"; g.stroke(); } });
  const hexB = canvasTex(512, 256, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); const R = 30; g.lineWidth = 7; g.strokeStyle = "#000"; for (let row = -1; row < 7; row++) for (let col = -1; col < 12; col++) { const cx = col * R * 1.73 + (row % 2) * R * 0.866, cy = row * R * 1.5; g.beginPath(); for (let k = 0; k < 6; k++) { const a = PI / 6 + k * PI / 3; g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); } g.closePath(); g.stroke(); } }, false);
  const gloveB = bumpT(700, 5); gloveB.repeat.set(2, 2);
  const M = { shell: mat("#E34227", 0.24, 0.03, { flatShading: true, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.35 }), hex: mat("#ffffff", 0.22, 0.03, { map: hexT, bumpMap: hexB, bumpScale: 2.2, flatShading: true, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.35 }),
    tan: mat("#DDA874", 0.6, 0, { flatShading: true }), glove: mat("#F4C430", 0.3, 0.05, { bumpMap: gloveB, bumpScale: 0.35, clearcoat: 0.9, clearcoatRoughness: 0.15 }), cuff: mat("#fff8e8", 0.5), white: mat("#FFFFFF", 0.1, 0, { clearcoat: 1 }), pupil: mat("#111111", 0.05),
    shine: new THREE.MeshBasicMaterial({ color: "#ffffff" }), cavity: mat("#4a1418", 0.8, 0, { side: THREE.DoubleSide }), teeth: mat("#FAF9F6", 0.3), tongue: mat("#E86A7A", 0.55), brow: mat("#a82a14", 0.5) };
  const root = grp(null, "Root"), P = {};
  const hips = P.hips = grp(root, "Hips", 0, 0.28, 0); const body = P.body = grp(hips, "ShellBody");
  const shG = new THREE.IcosahedronGeometry(0.2, 3); const sh = mesh(shG, M.hex); sh.scale.set(1.15, 0.66, 0.88); body.add(sh);
  const rim = mesh(new THREE.TorusGeometry(0.205, 0.03, 6, 22), M.shell, 0, -0.04, 0); rim.rotation.x = PI / 2; rim.scale.set(1.13, 0.86, 1); body.add(rim);
  const ub = mesh(new THREE.IcosahedronGeometry(0.16, 1), M.tan, 0, -0.06, 0.06); ub.scale.set(1.2, 0.52, 0.86); body.add(ub);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const sp = mesh(new THREE.ConeGeometry(0.018, 0.05, 5), M.shell, s * (0.19 + i * 0.02), 0.03, 0.1 - i * 0.06); sp.rotation.z = -s * 1.2; body.add(sp); }
  for (const s of [-1, 1]) { const bl = mesh(sph(0.03), mat("#ff8f9a", 0.7, 0, { transparent: true, opacity: 0, depthWrite: false }), s * 0.125, 0.02, 0.152); bl.scale.set(1.3, 0.7, 0.3); bl.rotation.y = s * 0.6; bl.castShadow = false; body.add(bl); (P.blush = P.blush || []).push(bl); bl.userData.base = 0; }
  P.mouth = makeMouth(body, 0, -0.005, 0.165, 0.085, 0.06, { cavity: M.cavity, tongue: M.tongue, lip: M.tan, lipT: 0.012,
    teeth: [-1, 1].map((s) => mesh(new RoundedBoxGeometry(0.032, 0.036, 0.014, 2, 0.007), M.teeth, s * 0.019, -0.019, 0.022)) });
  const stalk = (name, s) => { const g = grp(body, name, s * 0.085, 0.09, 0.08); const st = mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.17, 8), M.shell, 0, 0.085, 0); g.add(st);
    const eye = makeEye(g, "Eye", 0, 0.2, 0, 0.068, { sclera: M.white, pupil: M.pupil, shine: M.shine, lid: M.shell, pupilK: 0.46 }); eye.userData.side = s; g.userData = { eye, s }; return g; };
  P.stalkL = stalk("LeftEyeStalk", 1); P.stalkR = stalk("RightEyeStalk", -1); P.eyeL = P.stalkL.userData.eye; P.eyeR = P.stalkR.userData.eye;
  P.browL = makeBrow(P.eyeL, 0, 0.085, 0.02, 0.05, 0.012, M.brow, 1); P.browR = makeBrow(P.eyeR, 0, 0.085, 0.02, 0.05, 0.012, M.brow, -1);
  // claw arms
  const armBase = (name, s) => { const a = grp(body, name, s * 0.21, 0.0, 0.04); const up = grp(a, "Upper"); up.rotation.z = s * -0.85;
    up.add(mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.11, 7), M.shell, 0, 0.055, 0)); up.add(mesh(new THREE.IcosahedronGeometry(0.04, 0), M.shell));
    const fo = grp(up, "Forearm", 0, 0.11, 0); fo.rotation.z = s * 0.95; fo.add(mesh(new THREE.IcosahedronGeometry(0.038, 0), M.shell)); fo.add(mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.09, 7), M.shell, 0, 0.045, 0));
    a.userData = { up, fo, s }; return { a, fo }; };
  { const { a, fo } = armBase("RightClawArm", -1); P.clawR = a; const cl = P.claw = grp(fo, "Claw", 0, 0.09, 0); cl.rotation.z = 0.1;
    const palm = mesh(new THREE.IcosahedronGeometry(0.075, 1), M.shell, 0, 0.06, 0); palm.scale.set(1.0, 1.15, 0.72); cl.add(palm);
    const jawShape = (L, T, hook) => { const s_ = new THREE.Shape(); s_.moveTo(-T, 0); s_.quadraticCurveTo(-T * 1.25, L * 0.55, -T * 0.2 + hook, L); s_.quadraticCurveTo(T * 0.4, L * 0.7, T * 0.55, L * 0.45); s_.lineTo(T * 0.2, L * 0.38); s_.lineTo(T * 0.5, L * 0.25); s_.lineTo(T * 0.15, L * 0.18); s_.quadraticCurveTo(T * 0.6, L * 0.05, T, 0); s_.closePath();
      const gm = new THREE.ExtrudeGeometry(s_, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.014, bevelSegments: 1, curveSegments: 5 }); gm.translate(0, 0, -0.025); return gm; };
    const upper = mesh(jawShape(0.17, 0.06, 0.03), M.shell, -0.025, 0.1, 0); cl.add(upper);
    const hinge = P.pincer = grp(cl, "LowerClaw", 0.035, 0.09, 0); const lo = mesh(jawShape(0.12, 0.04, -0.02), M.shell); lo.scale.x = -1; hinge.add(lo); hinge.rotation.z = -0.35; }
  { const { a, fo } = armBase("LeftClawArm", 1); P.clawL = a; const gl = P.glove = grp(fo, "BoxingGlove", 0, 0.08, 0); gl.rotation.z = -0.12;
    gl.add(mesh(new THREE.CylinderGeometry(0.062, 0.058, 0.075, 24), M.cuff, 0, 0.025, 0)); for (const y of [0.0, 0.05]) { const r_ = mesh(new THREE.TorusGeometry(0.061, 0.006, 6, 24), M.glove, 0, y, 0); r_.rotation.x = PI / 2; gl.add(r_); }
    const fist = mesh(new RoundedBoxGeometry(0.17, 0.19, 0.16, 6, 0.078), M.glove, 0, 0.15, 0.0); gl.add(fist); const knk = mesh(sph(0.085), M.glove, 0, 0.21, 0.02); knk.scale.set(1.0, 0.7, 0.95); gl.add(knk);
    const th = mesh(cap(0.034, 0.06), M.glove, -0.078, 0.12, 0.045); th.rotation.z = 0.5; gl.add(th); gl.add(mesh(new THREE.TorusGeometry(0.05, 0.007, 6, 18, PI), mat("#d8a418", 0.4), 0, 0.2, 0.08));
    { const seam = mesh(new THREE.TorusGeometry(0.083, 0.004, 6, 40), mat("#c8961a", 0.5), 0, 0.15, 0); seam.rotation.y = PI / 2; seam.scale.set(1, 1.12, 1); gl.add(seam); const lace = mat("#fff8e8", 0.6);
      for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) { const l_ = mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.06, 6), lace, 0, 0.045 + k * 0.03, -0.062); l_.rotation.z = PI / 2 + sd * 0.45; gl.add(l_); } } }
  // 6 walking legs, 3 segments, pointed tips on the ground
  P.legs = [];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const z = 0.085 - i * 0.085; const l = grp(body, `Leg${s > 0 ? "L" : "R"}${i}`, s * 0.17, -0.07, z); l.rotation.y = s * (i - 1) * -0.4;
    const up = grp(l, "Upper"); up.rotation.z = s * -1.3; up.add(mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.1, 6), M.shell, 0, 0.05, 0));
    const kn = grp(up, "Knee", 0, 0.1, 0); kn.add(mesh(new THREE.IcosahedronGeometry(0.03, 0), M.shell)); kn.rotation.z = s * -1.3;
    kn.add(mesh(new THREE.CylinderGeometry(0.026, 0.02, 0.12, 6), M.shell, 0, 0.06, 0)); const an = grp(kn, "Ankle", 0, 0.12, 0); an.rotation.z = s * -0.35; an.add(mesh(new THREE.IcosahedronGeometry(0.022, 0), M.shell));
    { const tip = mesh(new THREE.ConeGeometry(0.02, 0.11, 6), M.shell, 0, 0.055, 0); tip.rotation.x = PI; an.add(tip); } l.userData = { up, kn, an, s, i }; P.legs.push(l); }
  return dress(finishRig(root, P, { name: "Klik", height: 0.65, hipY: 0.28, crab: true }), "klik", opts);
}

/* ================= BOB — hamster, clumsy leader (0.90 m) ================= */
export function makeBob(opts = {}) {
  const furT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#D29B64"; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const x = hash(i * 1.3) * w, y = hash(i * 2.7) * h, l = 5 + 9 * hash(i * 5.1), a = PI / 2 + (hash(i * 7.7) - 0.5) * 0.7;
      g.strokeStyle = hash(i * 3.3) > 0.5 ? `rgba(255,225,180,${0.18 + 0.2 * hash(i)})` : `rgba(140,90,45,${0.18 + 0.2 * hash(i * 9)})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
  const furB = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#808080"; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const x = hash(i * 1.3) * w, y = hash(i * 2.7) * h, l = 5 + 9 * hash(i * 5.1), a = PI / 2 + (hash(i * 7.7) - 0.5) * 0.7;
      g.strokeStyle = hash(i * 3.3) > 0.5 ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }, false);
  const fur2T = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#F3DFC1"; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.strokeStyle = `rgba(${hash(i) > 0.5 ? "255,255,255" : "200,170,130"},0.25)`; const x = hash(i * 1.9) * w, y = hash(i * 4.1) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2 * (hash(i * 3) - 0.5), y + 6); g.stroke(); } });
  furT.repeat.set(2, 2); furB.repeat.set(2, 2);
  const beltT = canvasTex(512, 64, (g, w, h) => { g.fillStyle = "#7A4F2B"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e8c890"; g.lineWidth = 3; g.setLineDash([10, 8]); for (const y of [10, h - 10]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let i = 0; i < 300; i++) { g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(hash(i) * w, hash(i * 3) * h, 6, 2); } });
  beltT.repeat.set(4, 1);
  const M = { fur: mat("#ffffff", 0.85, 0, { map: furT, bumpMap: furB, bumpScale: 1.4, sheen: 0.8, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ffd8a8") }), fur2: mat("#ffffff", 0.9, 0, { map: fur2T, sheen: 0.8, sheenColor: new THREE.Color("#ffffff") }),
    pink: mat("#E8A2A2", 0.6, 0, { sheen: 0.4, sheenColor: new THREE.Color("#ffd0d0") }), hat: mat("#F5C71A", 0.25, 0.05, { clearcoat: 1, clearcoatRoughness: 0.12 }), hatD: mat("#e2b10c", 0.3, 0.05, { clearcoat: 1 }),
    belt: mat("#ffffff", 0.55, 0, { map: beltT, sheen: 0.4, sheenColor: new THREE.Color("#c89060") }), beltP: mat("#ffffff", 0.6, 0, { map: leatherT("#7A4F2B", "rgba(232,200,144,0.8)"), sheen: 0.4, sheenColor: new THREE.Color("#c89060") }), buckle: mat("#9AA0A6", 0.25, 0.9),
    white: mat("#FFFFFF", 0.1, 0, { clearcoat: 1 }), iris: mat("#ffffff", 0.15, 0, { map: irisTex("#6a4026", "#24140a", "#b07a48"), clearcoat: 1, clearcoatRoughness: 0.02 }), pupil: mat("#111111", 0.05), shine: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
    glow: new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.22, depthWrite: false }), cavity: mat("#4D1519", 0.8, 0, { side: THREE.DoubleSide }), teeth: mat("#FAF9F6", 0.3, 0, { clearcoat: 0.6 }), tongue: mat("#E86A7A", 0.55), brow: mat("#8a5a30", 0.7) };
  const root = grp(null, "Root"), P = {};
  const hips = P.hips = grp(root, "Hips", 0, 0.11, 0); const body = P.body = grp(hips, "Body", 0, 0.24, 0);
  const bd = mesh(sph(0.24, 40, 30), M.fur); bd.scale.set(1.05, 1.15, 1.0); body.add(bd); furShells(bd, furT, 4, 0.016, "#fff4e8");
  const bel = mesh(sph(0.2), M.fur2, 0, -0.02, 0.07); bel.scale.set(0.9, 1.1, 0.9); body.add(bel);
  P.tail = grp(body, "Tail", 0, -0.1, -0.22); P.tail.add(mesh(sph(0.045), M.fur));
  const tb = P.belt = grp(body, "ToolBelt", 0, -0.05, 0);
  const tor = mesh(new THREE.TorusGeometry(0.25, 0.034, 12, 56), M.belt); tor.rotation.x = PI / 2; tor.scale.set(1.04, 1.02, 1.6); tb.add(tor);
  tb.add(mesh(new RoundedBoxGeometry(0.11, 0.075, 0.03, 2, 0.012), M.buckle, 0, 0, 0.262)); tb.add(mesh(new RoundedBoxGeometry(0.07, 0.042, 0.036, 2, 0.008), M.beltP, 0, 0, 0.266));
  const pouch = (x, z, ry) => { const p = grp(tb, "Pouch", x, -0.04, z); p.rotation.y = ry; p.add(mesh(new RoundedBoxGeometry(0.1, 0.12, 0.075, 3, 0.022), M.beltP)); p.add(mesh(new RoundedBoxGeometry(0.104, 0.04, 0.08, 3, 0.015), M.beltP, 0, 0.05, 0.004)); p.add(mesh(sph(0.011), M.buckle, 0, 0.035, 0.045)); return p; };
  pouch(0.235, 0.09, 1.2); pouch(-0.23, 0.1, -1.15);
  const ham = grp(tb, "Hammer", 0.26, -0.03, -0.02); ham.rotation.z = -0.15; ham.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 8), mat("#b07a40", 0.5), 0, -0.04, 0)); ham.add(mesh(new RoundedBoxGeometry(0.07, 0.03, 0.03, 2, 0.006), M.buckle, 0, 0.04, 0));
  { const pts = []; for (let i = 0; i < 64; i++) { const a = (i / 64) * PI * 2; const d = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).applyAxisAngle(new THREE.Vector3(0, 0, 1), 0.62);
      const k = 1 / Math.sqrt((d.x / 0.252) ** 2 + (d.y / 0.276) ** 2 + (d.z / (d.z > 0 ? 0.262 : 0.24)) ** 2); pts.push(d.multiplyScalar(k * 1.04)); }
    body.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, 0.016, 6, true), M.beltP)); body.add(mesh(new RoundedBoxGeometry(0.05, 0.04, 0.02, 2, 0.006), M.buckle, 0.08, 0.06, 0.262)); }
  const head = P.head = grp(body, "Head", 0, 0.22, 0);
  const hd = mesh(sph(0.21, 40, 30), M.fur); hd.scale.set(1.1, 0.96, 1.0); head.add(hd); furShells(hd, furT, 4, 0.012, "#fff4e8", 0.75);
  for (const s of [-1, 1]) { const ch = mesh(sph(0.115), M.fur2, s * 0.115, -0.065, 0.115); ch.scale.set(1.08, 0.88, 0.85); head.add(ch); const blush = mesh(sph(0.03), mat("#f4a0a0", 0.7, 0, { transparent: true, opacity: 0.6 }), s * 0.14, -0.04, 0.2); blush.scale.set(1.3, 0.7, 0.3); blush.castShadow = false; head.add(blush); (P.blush = P.blush || []).push(blush); blush.userData.base = 0.45; }
  const muz = mesh(sph(0.09), M.fur2, 0, -0.05, 0.15); muz.scale.set(1.2, 0.8, 0.8); head.add(muz);
  for (const s of [-1, 1]) { const ear = mesh(sph(0.055), M.fur, s * 0.17, 0.1, -0.02); ear.scale.set(1, 1, 0.45); ear.rotation.z = -s * 0.5; head.add(ear); const ei = mesh(sph(0.035), M.pink, s * 0.172, 0.1, 0.0); ei.scale.set(1, 1, 0.3); ei.rotation.z = -s * 0.5; head.add(ei); }
  const EO = { sclera: M.white, iris: M.iris, pupil: M.pupil, shine: M.shine, glow: M.glow, lid: M.fur, pupilK: 0.3 };
  P.eyeL = makeEye(head, "LeftEye", 0.085, 0.035, 0.172, 0.046, EO); P.eyeR = makeEye(head, "RightEye", -0.085, 0.035, 0.172, 0.046, EO);
  P.browL = makeBrow(head, 0.088, 0.1, 0.19, 0.045, 0.011, M.brow, 1); P.browR = makeBrow(head, -0.088, 0.1, 0.19, 0.045, 0.011, M.brow, -1);
  P.nose = grp(head, "Nose", 0, -0.015, 0.218); { const n = mesh(sph(0.026), M.pink); n.scale.set(1.3, 0.8, 0.8); P.nose.add(n); P.nose.add(mesh(sph(0.007, 8, 6), M.shine, 0.008, 0.01, 0.018)); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const wh = mesh(new THREE.CylinderGeometry(0.0025, 0.001, 0.12, 4), mat("#5a4030", 0.6), s * 0.11, -0.03 - i * 0.012, 0.2); wh.rotation.z = s * (PI / 2 + (i - 1) * 0.18); wh.castShadow = false; head.add(wh); }
  P.mouth = makeMouth(head, 0, -0.075, 0.198, 0.055, 0.05, { cavity: M.cavity, tongue: M.tongue, teeth: [-1, 1].map((s) => mesh(new RoundedBoxGeometry(0.026, 0.038, 0.012, 2, 0.006), M.teeth, s * 0.014, -0.019, 0.022)) });
  const hat = P.hat = grp(head, "HardHat", 0, 0.12, 0); const hatG = grp(hat, "Shell"); P.hatShell = hatG;
  hatG.add(mesh(new THREE.SphereGeometry(0.22, 48, 24, 0, PI * 2, 0, PI / 2), M.hat));
  hatG.add(mesh(new THREE.CylinderGeometry(0.232, 0.236, 0.02, 56), M.hat, 0, 0.005, 0.0));
  const visor = mesh(new THREE.CylinderGeometry(0.21, 0.225, 0.018, 48, 1, false, -PI / 2.6, PI / 1.3), M.hat, 0, 0.002, 0.07); visor.scale.set(1.04, 1, 1.25); hatG.add(visor);
  for (const x of [-0.06, 0, 0.06]) { const r = mesh(new THREE.TorusGeometry(0.222, 0.015, 8, 44, PI), M.hatD, x, 0, 0); r.rotation.y = PI / 2; r.scale.set(1, 1, 1); hatG.add(r); }
  { const r_ = mesh(new THREE.TorusGeometry(0.221, 0.012, 6, 56), M.hatD, 0, 0.025, 0); r_.rotation.x = PI / 2; hatG.add(r_); }
  { const rim = mesh(new THREE.TorusGeometry(0.234, 0.009, 8, 64), M.hatD, 0, 0.004, 0); rim.rotation.x = PI / 2; hatG.add(rim); // rolled brim edge
  }
  { const bd_ = mesh(new THREE.CircleGeometry(0.045, 24), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(64, 64, 62, 0, PI * 2); g.fill(); g.strokeStyle = "#c8401a"; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 54, 0, PI * 2); g.stroke(); g.fillStyle = "#d8461c"; g.font = "bold 84px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("B", 64, 70); }), roughness: 0.4 }));
    bd_.position.set(0, 0.075, 0.238); bd_.rotation.x = -0.36; hatG.add(bd_); }
  const arm = (name, s) => { const a = grp(body, name, s * 0.22, 0.1, 0); const up = grp(a, "Upper"); up.add(mesh(new THREE.CylinderGeometry(0.05, 0.042, 0.16, 16), M.fur, 0, -0.08, 0)); up.add(mesh(sph(0.052), M.fur));
    const paw = grp(up, "Paw", 0, -0.18, 0); paw.add(mesh(sph(0.042), M.pink)); for (let f = -1; f <= 1; f++) paw.add(mesh(sph(0.017, 10, 8), M.pink, f * 0.021, -0.036, 0.01)); a.userData = { up, fo: up, paw, s }; return a; };
  P.armL = arm("LeftArm", 1); P.armR = arm("RightArm", -1);
  const leg = (name, s) => { const l = grp(hips, name, s * 0.11, 0.0, 0); const th = grp(l, "Thigh"); th.add(mesh(cap(0.052, 0.05), M.fur, 0, -0.03, 0)); const ft = grp(th, "Foot", 0, -0.1, 0.0); const fm = mesh(sph(0.056), M.pink, 0, -0.002, 0.04); fm.scale.set(1.05, 0.38, 1.45); ft.add(fm);
    for (let f = -1; f <= 1; f++) ft.add(mesh(sph(0.017, 10, 8), M.pink, f * 0.026, -0.006, 0.115)); l.userData = { th, sh: null, ft, s }; return l; };
  P.legL = leg("LeftLeg", 1); P.legR = leg("RightLeg", -1);
  return dress(finishRig(root, P, { name: "Bob", height: 0.9, hipY: 0.11, short: true }), "bob", opts);
}

/* ================= PIP — shy hedgehog (EP5, 0.62 m): soft cream face + belly, a coat of two-tone quills (instanced), big dark eyes, button nose, a leaf stuck in his quills =================
   rig.curl(k, bristle): 0..1 rolls him into a spiky ball (body + head tuck, limbs hide, quills stand up); call after pose / face. */
export function makePip() {
  const spT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#6e4a30"; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.strokeStyle = hash(i) > 0.5 ? "rgba(40,22,10,0.35)" : "rgba(190,150,110,0.25)"; const x = hash(i * 1.3) * w, y = hash(i * 2.1) * h; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 7); g.stroke(); } });
  const faceT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#f1dcb8"; g.fillRect(0, 0, w, h); for (let i = 0; i < 3500; i++) { g.strokeStyle = `rgba(${hash(i) > 0.5 ? "255,250,235" : "200,160,120"},0.28)`; const x = hash(i * 1.9) * w, y = hash(i * 4.1) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2 * (hash(i * 3) - 0.5), y + 5); g.stroke(); } });
  const M = { coat: mat("#ffffff", 0.9, 0, { map: spT }), face: mat("#ffffff", 0.85, 0, { map: faceT, sheen: 0.7, sheenColor: new THREE.Color("#fff0d8") }), pink: mat("#e8a49a", 0.6, 0, { sheen: 0.4, sheenColor: new THREE.Color("#ffd0d0") }),
    nose: mat("#1e1410", 0.15, 0, { clearcoat: 1, clearcoatRoughness: 0.05 }), white: mat("#FFFFFF", 0.1, 0, { clearcoat: 1 }), iris: mat("#ffffff", 0.15, 0, { map: irisTex("#5a3418", "#140904", "#9a6a38"), clearcoat: 1, clearcoatRoughness: 0.02 }),
    pupil: mat("#0c0806", 0.05), shine: new THREE.MeshBasicMaterial({ color: "#ffffff" }), glow: new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.22, depthWrite: false }),
    cavity: mat("#5a1a1e", 0.8, 0, { side: THREE.DoubleSide }), tongue: mat("#f07a88", 0.55), brow: mat("#5a3a24", 0.7), leaf: mat("#5cc04a", 0.45, 0, { clearcoat: 0.6, side: THREE.DoubleSide }), stem: mat("#3a7a2a", 0.6) };
  const quillGeo = (len, r) => { const g = new THREE.ConeGeometry(r, len, 6, 3); g.translate(0, len / 2, 0); const p = g.attributes.position, col = []; const a = new THREE.Color("#3e2618"), b = new THREE.Color("#7a5434"), c = new THREE.Color("#f2e2c8");
    for (let i = 0; i < p.count; i++) { const u = p.getY(i) / len; const k = u < 0.55 ? a.clone().lerp(b, u / 0.55) : u < 0.78 ? b.clone() : b.clone().lerp(c, (u - 0.78) / 0.22); col.push(k.r, k.g, k.b); } g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); return g; };
  const qM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 });
  const quills = (parent, R, sc, n, len, keep, sweep, seed) => { const pts = []; const N = n * 3; for (let i = 0; i < N; i++) { const y = 1 - (2 * (i + 0.5)) / N, rr = Math.sqrt(1 - y * y), a = i * 2.39996 + seed; const d = V(Math.cos(a) * rr, y, Math.sin(a) * rr); if (keep(d)) pts.push(d); }
    const im = new THREE.InstancedMesh(quillGeo(len, len * 0.16), qM, pts.length); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), cl = new THREE.Color();
    pts.forEach((d, i) => { const p = V(d.x * R * sc.x, d.y * R * sc.y, d.z * R * sc.z); const dir = d.clone().add(sweep).normalize(); q.setFromUnitVectors(V(0, 1, 0), dir); const s = 0.8 + 0.4 * hash(i * 3.1 + seed); m4.compose(p, q, V(s, s * (0.85 + 0.3 * hash(i * 7.7)), s)); im.setMatrixAt(i, m4); cl.setHSL(0.07, 0.25, 0.85 + 0.15 * hash(i * 5.3)); im.setColorAt(i, cl); });
    im.castShadow = true; im.receiveShadow = true; const g = grp(parent, "Quills"); g.add(im); return g; };
  const root = grp(null, "Root"), P = {};
  const hips = P.hips = grp(root, "Hips", 0, 0.07, 0); const body = P.body = grp(hips, "Body", 0, 0.17, 0);
  const bd = mesh(sph(0.19, 40, 30), M.coat); bd.scale.set(1.0, 0.95, 1.05); body.add(bd);
  const bel = mesh(sph(0.155), M.face, 0, -0.025, 0.075); bel.scale.set(0.88, 0.98, 0.78); body.add(bel);
  P.quB = quills(body, 0.185, V(1.0, 0.95, 1.05), 260, 0.1, (d) => d.z < 0.32 - 0.25 * Math.max(0, -d.y) && d.y > -0.55, V(0, 0.15, -0.75), 0.3);
  const head = P.head = grp(body, "Head", 0, 0.19, 0.035);
  const hd = mesh(sph(0.145, 40, 30), M.face); hd.scale.set(1.06, 0.95, 1.0); head.add(hd);
  const cap_ = mesh(new THREE.SphereGeometry(0.15, 36, 24, 0, PI * 2, 0, PI * 0.62), M.coat); cap_.scale.set(1.05, 0.98, 1.0); cap_.rotation.x = -0.95; cap_.position.set(0, 0.006, -0.012); head.add(cap_);
  P.quH = quills(head, 0.142, V(1.06, 0.95, 1.0), 110, 0.085, (d) => d.z < -0.05 + 0.45 * Math.max(0, d.y - 0.35) && d.y > -0.45 && !(d.y > 0.6 && d.z > -0.2), V(0, 0.35, -0.8), 1.1);
  const sn = mesh(sph(0.065), M.face, 0, -0.04, 0.135); sn.scale.set(0.78, 0.66, 1.6); head.add(sn);
  P.nose = grp(head, "Nose", 0, -0.03, 0.235); { const n = mesh(sph(0.025), M.nose); n.scale.set(1.25, 0.9, 0.9); P.nose.add(n); P.nose.add(mesh(sph(0.007, 8, 6), M.shine, 0.008, 0.01, 0.02)); }
  for (const s of [-1, 1]) { const ear = mesh(sph(0.034), M.face, s * 0.105, 0.085, 0.02); ear.scale.set(1, 1, 0.45); ear.rotation.z = -s * 0.4; head.add(ear); const ei = mesh(sph(0.022), M.pink, s * 0.107, 0.085, 0.032); ei.scale.set(1, 1, 0.3); ei.rotation.z = -s * 0.4; head.add(ei);
    const blush = mesh(sph(0.026), mat("#f49a9a", 0.7, 0, { transparent: true, opacity: 0.6 }), s * 0.098, -0.03, 0.106); blush.scale.set(1.3, 0.7, 0.3); blush.castShadow = false; head.add(blush); (P.blush = P.blush || []).push(blush); blush.userData.base = 0.5; }
  const EO = { sclera: M.white, iris: M.iris, pupil: M.pupil, shine: M.shine, glow: M.glow, lid: M.face, pupilK: 0.44 };
  P.eyeL = makeEye(head, "LeftEye", 0.058, 0.03, 0.112, 0.04, EO); P.eyeR = makeEye(head, "RightEye", -0.058, 0.03, 0.112, 0.04, EO);
  P.browL = makeBrow(head, 0.06, 0.085, 0.128, 0.034, 0.008, M.brow, 1); P.browR = makeBrow(head, -0.06, 0.085, 0.128, 0.034, 0.008, M.brow, -1);
  P.mouth = makeMouth(head, 0, -0.084, 0.18, 0.04, 0.034, { cavity: M.cavity, tongue: M.tongue });
  { const lf = grp(head, "Leaf", 0.04, 0.13, -0.04); lf.rotation.set(-0.5, 0.4, -0.5); const sh_ = new THREE.Shape(); sh_.moveTo(0, 0); sh_.quadraticCurveTo(0.045, 0.04, 0, 0.11); sh_.quadraticCurveTo(-0.045, 0.04, 0, 0);
    lf.add(mesh(new THREE.ShapeGeometry(sh_, 10), M.leaf)); lf.add(mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.1, 5), M.stem, 0, 0.05, 0.001)); P.leaf = lf; }
  const arm = (name, s) => { const a = grp(body, name, s * 0.16, 0.035, 0.05); const up = grp(a, "Upper"); up.add(mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.1, 12), M.face, 0, -0.05, 0)); up.add(mesh(sph(0.034), M.face));
    const paw = grp(up, "Paw", 0, -0.115, 0); paw.add(mesh(sph(0.028), M.pink)); for (let f = -1; f <= 1; f++) paw.add(mesh(sph(0.011, 8, 6), M.pink, f * 0.014, -0.024, 0.007)); a.userData = { up, fo: up, paw, s }; return a; };
  P.armL = arm("LeftArm", 1); P.armR = arm("RightArm", -1);
  const leg = (name, s) => { const l = grp(hips, name, s * 0.085, 0.0, 0.02); const th = grp(l, "Thigh"); th.add(mesh(cap(0.038, 0.03), M.face, 0, -0.02, 0)); const ft = grp(th, "Foot", 0, -0.066, 0.0); const fm = mesh(sph(0.04), M.pink, 0, 0, 0.03); fm.scale.set(1.05, 0.4, 1.4); ft.add(fm);
    for (let f = -1; f <= 1; f++) ft.add(mesh(sph(0.012, 8, 6), M.pink, f * 0.018, -0.004, 0.083)); l.userData = { th, sh: null, ft, s }; return l; };
  P.legL = leg("LeftLeg", 1); P.legR = leg("RightLeg", -1);
  const r = finishRig(root, P, { name: "Pip", height: 0.62, hipY: 0.07, short: true }); const rig = r.userData.rig;
  rig.curl = (k = 0, bristle = 0) => { const b = clamp(Math.max(k, bristle)); P.quB.scale.setScalar(1 + 0.22 * b); P.quH.scale.setScalar(1 + 0.25 * b); if (k <= 0) { for (const l of [P.armL, P.armR, P.legL, P.legR]) l.scale.setScalar(1); return; }
    P.body.rotation.x += 1.0 * k; P.head.rotation.x += 0.9 * k; P.head.position.z = 0.035 + 0.05 * k; P.head.position.y = 0.19 - 0.06 * k; P.hips.position.y += 0.06 * k; for (const l of [P.armL, P.armR, P.legL, P.legR]) l.scale.setScalar(Math.max(0.02, 1 - k)); };
  const pose0 = rig.pose; rig.pose = (o) => { P.head.position.set(0, 0.19, 0.035); pose0(o); };
  rig.curl(0); return dress(r, "pip", { keep: (o) => o.isInstancedMesh || o.parent === P.leaf });
}

/* ================= rig API =================
   rig.face(f): f = { look:[x,y], open, happy, wide, angry, brow, smile (-1..1), mouthOpen, mouthWid, oo }
   rig.pose(o): o = { t, walk (0..1 amplitude), phase (cycles), run (0..1), jump (0..1 progress of a jump, height via o.jumpH), arms: fn(rig) }
   rig.secondary(t, poseFn): spring motion of hat / goggles / backpack / eye stalks from the root path poseFn(t) -> {x,y,z} */
function finishRig(root, P, info) {
  const rig = { root, P, info };
  const armRest = (a, k = 1) => { const u = a.userData; a.rotation.set(0, 0, u.s * (info.restZ || 0.22) * k); if (u.up && u.fo && u.up !== u.fo) { u.up.rotation.set(0, 0, 0); u.fo.rotation.set(-0.25, 0, 0); } else if (u.up) u.up.rotation.set(0, 0, 0); };
  rig.armRest = armRest;
  rig.face = (f = {}) => { for (const e of [P.eyeL, P.eyeR]) if (e) setEye(e, f); for (const b of [P.browL, P.browR]) if (b) setBrow(b, f, info.crab ? 0.02 : 0.025); if (P.mouth) setMouth(P.mouth, f); if (P.blush) for (const m of P.blush) { const k = clamp(f.blush || 0); m.material.opacity = lerp(m.userData.base, 0.85, k); m.visible = m.material.opacity > 0.01; m.scale.setScalar(1); m.scale.set(1.3 * (1 + 0.35 * k), 0.7 * (1 + 0.25 * k), 0.3); } };
  rig.expr = (name, k = 1, base = {}) => exprFace(name, k, base);
  rig.pose = (o = {}) => { const t = o.t || 0, amp = o.walk || 0, run = o.run || 0, ph = o.phase || 0;
    P.hips.position.y = info.hipY; P.hips.rotation.set(0, 0, 0); P.body.rotation.set(0, 0, 0); P.body.position.x = 0;
    const bob = Math.abs(Math.sin(ph * PI * 2)) * (0.025 + 0.04 * run) * amp; P.hips.position.y += bob; P.body.rotation.x = (0.08 * amp + 0.22 * run) * (info.crab ? 0 : 1); P.body.rotation.z = Math.sin(ph * PI * 2) * 0.05 * amp * (info.crab ? 0 : 1);
    const breathe = Math.sin(t * 2.2) * 0.012; P.body.scale.set(1 - breathe * 0.4, 1 + breathe, 1 - breathe * 0.4);
    const jk = o.jump ?? -1; let crouch = 0, tuck = 0; if (jk >= 0) { crouch = jk < 0.25 ? Math.sin((jk / 0.25) * PI) : jk > 0.8 ? Math.sin(((jk - 0.8) / 0.2) * PI) * 0.8 : 0; tuck = jk > 0.25 && jk < 0.8 ? Math.sin(((jk - 0.25) / 0.55) * PI) : 0; P.hips.position.y -= crouch * 0.06; P.body.scale.y *= 1 - 0.1 * crouch + 0.06 * tuck; }
    if (info.crab) { // scuttle: legs step in alternating triplets, body sways sideways
      P.body.position.x = Math.sin(ph * PI * 2) * 0.012 * amp; P.legs.forEach((l) => { const u = l.userData; const p = ph * PI * 2 + (u.i % 2 === (u.s > 0 ? 0 : 1) ? 0 : PI); const lift = Math.max(0, Math.sin(p)) * 0.35 * amp + tuck * 0.5;
        u.up.rotation.z = u.s * (-1.3 + lift * 0.7); u.kn.rotation.z = u.s * (-1.3 - lift * 0.4); l.rotation.y = u.s * (u.i - 1) * -0.4 + Math.cos(p) * 0.25 * amp; }); }
    else for (const l of [P.legL, P.legR]) { const u = l.userData; const g = gaitLeg(ph, u.s, amp, run); l.rotation.set(0, 0, 0); u.th.rotation.set(-g.sw - crouch * 0.6 - tuck * 0.8, 0, 0); if (u.sh) u.sh.rotation.set(g.lift * 0.9 + crouch * 1.1 + tuck * 1.4, 0, 0);
      u.ft.rotation.set(info.short ? g.sw * 0.6 : -(g.lift * 0.9 + crouch * 0.5) + g.sw + crouch * 0.6 - (u.sh ? 0 : 0), 0, 0); if (!u.sh) u.th.position.y = g.lift * 0.03; }
    // arms swing opposite to the legs (overridden by o.arms)
    for (const a of [P.armL, P.armR].filter(Boolean)) { armRest(a); const u = a.userData; a.rotation.x = Math.sin(ph * PI * 2 + (u.s > 0 ? PI : 0)) * (0.5 + 0.5 * run) * amp - 0.4 * run; if (tuck) a.rotation.z = u.s * ((info.restZ || 0.22) + 1.1 * tuck); }
    if (info.crab) for (const a of [P.clawL, P.clawR]) { const u = a.userData; a.rotation.set(0, 0, 0); u.up.rotation.z = u.s * -1.2; u.fo.rotation.z = u.s * 0.8; a.rotation.x = Math.sin(ph * PI * 2 + (u.s > 0 ? 0 : PI)) * 0.25 * amp; }
    if (o.arms) o.arms(rig); };
  rig.secondary = (t, poseFn) => { const acc = (ax) => (s) => { const a = poseFn(s - 0.04), b = poseFn(s), c = poseFn(s + 0.04); return (a[ax] - 2 * b[ax] + c[ax]) / (0.04 * 0.04); };
    const lagY = spring((s) => poseFn(s).y, t, 90, 8) - poseFn(t).y, lagX = spring((s) => poseFn(s).x, t, 60, 6) - poseFn(t).x, lagZ = spring((s) => poseFn(s).z, t, 60, 6) - poseFn(t).z;
    const ry = poseFn(t).ry || 0, cs = Math.cos(ry), sn = Math.sin(ry); const fwd = lagX * sn + lagZ * cs, side = lagX * cs - lagZ * sn;   // lag in the character's own frame
    if (P.hat) { P.hatShell.rotation.set(clamp(-fwd * 3.5 + lagY * 2.0, -0.45, 0.45), 0, clamp(side * 3.5, -0.4, 0.4)); P.hatShell.position.y = clamp(lagY * 0.6, -0.03, 0.05); }
    if (P.gogFrame) { P.gogFrame.position.y = clamp(lagY * 0.35, -0.025, 0.025); P.gogFrame.rotation.z = clamp(side * 1.2, -0.12, 0.12); }
    if (P.backpack) { P.backpack.rotation.set(clamp(-fwd * 3 + lagY * 2.2, -0.5, 0.5), 0, clamp(side * 3, -0.35, 0.35)); }
    if (P.stalkL) for (const st of [P.stalkL, P.stalkR]) st.rotation.set(clamp(-fwd * 5 + lagY * 3, -0.6, 0.6), 0, -st.userData.s * 0.12 + clamp(side * 5, -0.5, 0.5)); };
  rig.pose({}); rig.face({});
  root.userData = { P, name: info.name, height: info.height, rig };
  return root;
}
