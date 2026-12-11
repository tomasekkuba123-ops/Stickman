// BETTER FRUITS — procedural 3D gamer fruits (strawberry, banana, pineapple) + a 12 s 9:16 animation.
// window.renderAt(t) draws one frame into the output canvas (deterministic, for frame capture).
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const W = 1080, H = 1920, DUR = 30;
const params = new URLSearchParams(location.search);
const SCALE = parseFloat(params.get("scale") || "1");

/* ---------------- renderer / scene ---------------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W * SCALE, H * SCALE, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const out = document.createElement("canvas");
out.width = W * SCALE; out.height = H * SCALE;
out.style.width = "100vw"; out.style.height = "auto";
document.body.appendChild(out);
const octx = out.getContext("2d");

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
scene.background = new THREE.Color("#1a1622");
scene.fog = new THREE.Fog("#1a1622", 9, 22);

const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 60);

/* lights */
scene.add(new THREE.HemisphereLight("#cfd6ff", "#3a2a30", 0.55));
const key = new THREE.DirectionalLight("#fff1e0", 2.6);
key.position.set(-3.5, 6, 5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -4; key.shadow.camera.right = 4; key.shadow.camera.top = 5; key.shadow.camera.bottom = -2;
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
scene.add(key);
const fill = new THREE.DirectionalLight("#9fb6ff", 0.6); fill.position.set(4, 3, 4); scene.add(fill);
const rimA = new THREE.SpotLight("#ff3ad0", 60, 14, 0.7, 0.6); rimA.position.set(-3.5, 3.2, -3); scene.add(rimA); scene.add(rimA.target);
const rimB = new THREE.SpotLight("#2ee6ff", 60, 14, 0.7, 0.6); rimB.position.set(3.5, 3.2, -3); scene.add(rimB); scene.add(rimB.target);
const tvGlow = new THREE.PointLight("#5aa8ff", 0, 6, 1.6); tvGlow.position.set(0, 1.4, 2.4); scene.add(tvGlow);

/* ---------------- helpers ---------------- */
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = (x) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const eio = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };
const eo = (x) => 1 - (1 - clamp(x)) ** 3;
const lerp = (a, b, k) => a + (b - a) * k;
const lerpV = (a, b, k) => a.clone().lerp(b, k);
const wob = (u, f = 16, d = 5) => (u < 0 ? 0 : Math.sin(u * f) * Math.exp(-u * d));
const S = Math.sin, C = Math.cos, PI = Math.PI;
// deterministic noise
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const noise1 = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };

function mat(color, o = {}) { return new THREE.MeshPhysicalMaterial({ color, roughness: 0.6, ...o }); }
function mesh(geo, m, cast = true) { const x = new THREE.Mesh(geo, m); x.castShadow = cast; x.receiveShadow = true; return x; }
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function smoothProfile(pts, n = 48) { const cv = new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))); return cv.getPoints(n); }

/* fabric noise texture (shared) */
const fabricBump = canvasTex(256, 256, (g, w, h) => {
  const id = g.createImageData(w, h);
  for (let i = 0; i < w * h; i++) { const x = i % w, y = (i / w) | 0; const v = 128 + 40 * Math.sin(x * 1.7) * Math.sin(y * 1.7) + (Math.random() - 0.5) * 70; id.data.set([v, v, v, 255], i * 4); }
  g.putImageData(id, 0, 0);
}, false);
fabricBump.wrapS = fabricBump.wrapT = THREE.RepeatWrapping; fabricBump.repeat.set(6, 6);
const fabric = (color, o = {}) => mat(color, { roughness: 0.92, sheen: 0.6, sheenRoughness: 0.8, sheenColor: new THREE.Color("#8a8aa0"), bumpMap: fabricBump, bumpScale: 0.6, ...o });

/* sweep a tube along a curve with radius function -> BufferGeometry */
function sweep(curve, steps, radial, rFn) {
  const fr = curve.computeFrenetFrames(steps, false), pos = [], uv = [], idx = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, P = curve.getPointAt(t), N = fr.normals[i], B = fr.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * PI * 2, [rx, ry] = rFn(t, a);
      pos.push(P.x + (N.x * C(a)) * rx + (B.x * S(a)) * ry, P.y + (N.y * C(a)) * rx + (B.y * S(a)) * ry, P.z + (N.z * C(a)) * rx + (B.z * S(a)) * ry);
      uv.push(j / radial, t);
    }
  }
  for (let i = 0; i < steps; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* raycast onto a head from the front: returns {p, n} in head-local space */
const ray = new THREE.Raycaster();
function frontHit(obj, x, y) {
  // x,y are in the coordinate space of obj.parent (the head group); result returned in that space too
  const par = obj.parent; par.updateMatrixWorld(true);
  const o = par.localToWorld(V(x, y, 10)), d = par.localToWorld(V(x, y, 0)).sub(o).normalize();
  ray.set(o, d);
  const h = ray.intersectObject(obj, true)[0];
  if (!h) return { p: V(x, y, 0.3), n: V(0, 0, 1) };
  const nW = h.face.normal.clone().transformDirection(h.object.matrixWorld);
  const inv = new THREE.Matrix3().getNormalMatrix(new THREE.Matrix4().copy(par.matrixWorld).invert());
  return { p: par.worldToLocal(h.point.clone()), n: nW.applyMatrix3(inv).normalize() };
}

/* ---------------- face parts ---------------- */
const eyeWhite = mat("#ffffff", { roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 });
const pupilM = mat("#0a0606", { roughness: 0.2, clearcoat: 1 });
const irisM = mat("#7a4316", { roughness: 0.3, clearcoat: 1 });
const hiM = new THREE.MeshBasicMaterial({ color: "#ffffff" });
function makeEye(r, skinM) {
  const g = new THREE.Group();
  const ball = mesh(new THREE.SphereGeometry(r, 32, 24), eyeWhite); g.add(ball);
  const look = new THREE.Group(); g.add(look);
  const irisMat = irisM.clone(); const iris = mesh(new THREE.SphereGeometry(r * 0.52, 24, 16), irisMat, false); iris.scale.set(1, 1, 0.35); iris.position.z = r * 0.86; look.add(iris);
  const pup = mesh(new THREE.SphereGeometry(r * 0.27, 20, 12), pupilM, false); pup.scale.set(1, 1, 0.4); pup.position.z = r * 0.97; look.add(pup);
  const hi = new THREE.Mesh(new THREE.SphereGeometry(r * 0.1, 12, 8), hiM); hi.position.set(-r * 0.18, r * 0.2, r * 1.03); look.add(hi);
  // upper lid: hemisphere shell in skin colour, rotated down to squint
  const lidPivot = new THREE.Group(); g.add(lidPivot);
  const lid = mesh(new THREE.SphereGeometry(r * 1.07, 32, 16, 0, PI * 2, 0, PI / 2), skinM, false); lidPivot.add(lid);
  // lower lid
  const lid2 = mesh(new THREE.SphereGeometry(r * 1.06, 32, 16, 0, PI * 2, 0, PI / 2), skinM, false); lid2.rotation.x = PI; g.add(lid2);
  g.userData = { look, lidPivot, lid2, r, irisMat };
  return g;
}
/* eye state: open 0..1 (1 wide), slant radians (angry = inner corner down), look x,y */
function setEye(e, open, slant, lx, ly, side) {
  const { look, lidPivot, lid2 } = e.userData;
  look.rotation.set(-ly * 0.5, lx * 0.6, 0);
  // lid closes from top: at open=1 lid rotated back (-1.25), at 0 rotated forward to cover (0.25)
  lidPivot.rotation.set(lerp(0.15, -1.35, open), 0, -slant * side);
  lid2.rotation.set(PI + lerp(-0.35, 0.55, open), 0, 0);
}
function makeBrow(len, thick, color) {
  const m = mat(color, { roughness: 0.9, bumpMap: fabricBump, bumpScale: 2 });
  const g = new THREE.Group();
  const curve = new THREE.QuadraticBezierCurve3(V(-len / 2, 0, 0), V(0, thick * 0.9, 0.02), V(len / 2, -thick * 0.1, 0));
  const b = mesh(sweep(curve, 20, 10, (t) => { const w = thick * (0.55 + 0.6 * S(PI * Math.min(1, t * 1.25 + 0.05))); return [w, w * 0.6]; }), m, false);
  g.add(b); return g;
}
/* mouth: dark cavity + top/bottom teeth + tongue. kind: angry | grin | yell */
function makeMouth(kind, w, h, lipColor) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  if (kind === "grin") { // D shape: straight-ish top, round bottom, corners up
    shape.moveTo(-w / 2, h * 0.15); shape.quadraticCurveTo(0, h * 0.0, w / 2, h * 0.15);
    shape.bezierCurveTo(w * 0.45, -h * 0.9, -w * 0.45, -h * 0.9, -w / 2, h * 0.15);
  } else if (kind === "yell") { // tall rounded, slanted
    shape.moveTo(-w / 2, 0); shape.bezierCurveTo(-w / 2, h * 0.6, w / 2, h * 0.75, w / 2, h * 0.1);
    shape.bezierCurveTo(w / 2, -h * 0.7, -w / 2, -h * 0.6, -w / 2, 0);
  } else { // angry: wide box, corners pulled down
    shape.moveTo(-w / 2, -h * 0.25); shape.quadraticCurveTo(-w * 0.3, h * 0.5, 0, h * 0.45); shape.quadraticCurveTo(w * 0.3, h * 0.5, w / 2, -h * 0.25);
    shape.quadraticCurveTo(0, -h * 0.55, -w / 2, -h * 0.25);
  }
  const ext = { depth: 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.022, bevelSegments: 4, curveSegments: 24 };
  const lip = mesh(new THREE.ExtrudeGeometry(shape, ext), mat(lipColor, { roughness: 0.4, clearcoat: 0.6 }), false);
  lip.scale.set(1.12, 1.18, 1); lip.position.z = -0.03; g.add(lip);
  const cav = mesh(new THREE.ExtrudeGeometry(shape, ext), mat("#3a0710", { roughness: 0.7 }), false); cav.position.z = 0.0; g.add(cav);
  const toothM = mat("#fbfbf4", { roughness: 0.25, clearcoat: 0.8 });
  const teeth = new THREE.Group(); g.add(teeth);
  const nT = kind === "yell" ? 6 : 8;
  const box = new THREE.BoxGeometry(1, 1, 1);
  const bb = new THREE.Box2(); shape.getPoints(40).forEach((p) => bb.expandByPoint(p));
  const tw = (w * 0.86) / nT;
  for (const row of [1, -1]) {
    if (kind === "grin" && row === -1) continue;
    for (let i = 0; i < nT; i++) {
      const x = -w * 0.43 + tw * (i + 0.5);
      const edge = row === 1 ? yOnShape(shape, x, true) : yOnShape(shape, x, false);
      const th = (kind === "grin" ? h * 0.28 : h * 0.22) * (1 - 0.3 * Math.abs(x / (w / 2)) ** 2);
      const tm = mesh(new THREE.CapsuleGeometry(tw * 0.5, th * 0.6, 4, 8), toothM, false);
      tm.position.set(x, edge - row * th * 0.45, 0.05); tm.scale.set(1, 1, 0.7);
      teeth.add(tm);
    }
  }
  if (kind !== "angry") {
    const tongue = mesh(new THREE.SphereGeometry(w * 0.26, 24, 12), mat("#d0485a", { roughness: 0.45, clearcoat: 0.5 }), false);
    tongue.scale.set(1.1, 0.45, 0.6); tongue.position.set(w * 0.05, bb.min.y + h * 0.18, 0.04); g.add(tongue);
  }
  return g;
}
function yOnShape(shape, x, top) {
  const pts = shape.getPoints(80); let best = top ? -1e9 : 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1]; if ((a.x - x) * (b.x - x) > 0) continue;
    const k = (x - a.x) / (b.x - a.x || 1e-6), y = a.y + (b.y - a.y) * k;
    best = top ? Math.max(best, y) : Math.min(best, y);
  }
  return best;
}
/* place an object on the head surface facing the normal */
function placeOn(head, obj, x, y, push = 0) {
  frontHit(head, x, y); const { p, n } = frontHit(head, x, y); // first raycast on a fresh mesh can miss (stale matrices) -> warm up
  obj.position.copy(p).addScaledVector(n, push);
  obj.quaternion.setFromUnitVectors(V(0, 0, 1), n.clone().lerp(V(0, 0, 1), 0.5).normalize());
  return obj;
}

/* ---------------- props ---------------- */
function makeHeadphones(r, cupColor = "#151518", accent = null, logo = false) {
  const g = new THREE.Group();
  const m = mat(cupColor, { roughness: 0.35, clearcoat: 0.5 });
  const pad = mat("#0e0e10", { roughness: 0.8, bumpMap: fabricBump, bumpScale: 1 });
  const band = mesh(new THREE.TorusGeometry(r, 0.045, 12, 48, PI), m); band.scale.set(1, 1.05, 1.4); g.add(band);
  for (const s of [-1, 1]) {
    const cup = new THREE.Group(); cup.position.set(s * r, -0.02, 0); g.add(cup);
    const shell = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.11, 32), m); shell.rotation.z = PI / 2; cup.add(shell);
    const cush = mesh(new THREE.TorusGeometry(0.13, 0.055, 12, 32), pad); cush.rotation.y = PI / 2; cush.position.x = -s * 0.06; cup.add(cush);
    if (accent) { const ring = mesh(new THREE.TorusGeometry(0.15, 0.018, 8, 32), mat(accent, { roughness: 0.4, emissive: accent, emissiveIntensity: 0.25 })); ring.rotation.y = PI / 2; ring.position.x = s * 0.056; cup.add(ring); }
    if (logo) { const l = mesh(new THREE.CircleGeometry(0.06, 24), mat("#c9c3ff", { emissive: "#8f84ff", emissiveIntensity: 0.6 }), false); l.position.x = s * 0.058; l.rotation.y = s * PI / 2; cup.add(l); }
    const yoke = mesh(new THREE.TorusGeometry(0.19, 0.02, 8, 24, PI), m); yoke.rotation.y = PI / 2; yoke.position.y = 0.0; cup.add(yoke);
  }
  return g;
}
function makeController(light = null) {
  const g = new THREE.Group();
  const m = mat("#1b1c22", { roughness: 0.35, clearcoat: 0.6 });
  const body = mesh(new THREE.CapsuleGeometry(0.085, 0.2, 8, 16), m); body.rotation.z = PI / 2; body.scale.set(0.75, 1, 0.55); g.add(body);
  for (const s of [-1, 1]) {
    const grip = mesh(new THREE.CapsuleGeometry(0.06, 0.13, 8, 12), m); grip.position.set(s * 0.13, -0.07, 0.0); grip.rotation.z = s * 0.45; grip.rotation.x = 0.5; g.add(grip);
    const stick = mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.03, 16), mat("#2a2b33", { roughness: 0.5 })); stick.position.set(s * 0.055, -0.035, 0.055); stick.rotation.x = PI / 2; g.add(stick);
  }
  const cols = ["#3fd6a0", "#ff5a7a", "#69a7ff", "#ff9de3"];
  [[0.15, 0.02], [0.185, -0.01], [0.15, -0.04], [0.115, -0.01]].forEach(([x, y], i) => {
    const b = mesh(new THREE.SphereGeometry(0.014, 10, 8), mat("#26272e", { emissive: cols[i], emissiveIntensity: 0.5 }), false); b.position.set(x - 0.0, y + 0.02, 0.05); g.add(b);
  });
  const dpad = mesh(new THREE.BoxGeometry(0.06, 0.018, 0.01), mat("#30313a")); dpad.position.set(-0.15, 0.01, 0.05); g.add(dpad);
  const dpad2 = dpad.clone(); dpad2.rotation.z = PI / 2; g.add(dpad2);
  const pad = mesh(new THREE.BoxGeometry(0.11, 0.05, 0.01), mat("#24252c", { roughness: 0.2 })); pad.position.set(0, 0.03, 0.05); g.add(pad);
  if (light) { const lb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.012, 0.03), new THREE.MeshBasicMaterial({ color: light })); lb.position.set(0, 0.062, 0.0); g.add(lb); }
  return g;
}

/* ---------------- body rig ---------------- */
const Y = V(0, 1, 0);
function segMesh(m, A, B) { const d = B.clone().sub(A), L = d.length(); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.scale.set(1, L, 1); }
function ik(S0, T, a, b, P) {
  const d0 = T.clone().sub(S0); let d = d0.length(); d = Math.min(d, (a + b) * 0.999); d = Math.max(d, Math.abs(a - b) + 1e-3);
  const dir = d0.normalize();
  const cosA = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
  const pole = P.clone().sub(S0); pole.addScaledVector(dir, -pole.dot(dir)); pole.normalize();
  const E = S0.clone().addScaledVector(dir, a * cosA).addScaledVector(pole, a * sinA);
  const Tc = S0.clone().addScaledVector(dir, d);
  return { E, T: Tc };
}
function makeFist(skin, size = 0.1) {
  const g = new THREE.Group();
  const palm = mesh(new THREE.SphereGeometry(size, 20, 16), skin); palm.scale.set(1.0, 0.9, 1.15); palm.position.z = size * 0.4; g.add(palm);
  for (let i = 0; i < 4; i++) { const k = mesh(new THREE.SphereGeometry(size * 0.34, 12, 10), skin); k.position.set((i - 1.5) * size * 0.45, size * 0.35, size * 1.1); g.add(k); }
  const th = mesh(new THREE.CapsuleGeometry(size * 0.26, size * 0.5, 4, 8), skin); th.position.set(size * 0.8, -size * 0.1, size * 0.8); th.rotation.set(0.6, 0, -0.9); g.add(th);
  const finger = mesh(new THREE.CapsuleGeometry(size * 0.24, size * 1.1, 4, 8), skin); finger.rotation.x = PI / 2; finger.position.set(-size * 0.2, size * 0.3, size * 1.7); finger.visible = false; g.add(finger);
  g.userData.finger = finger;
  return g; // +z points away from wrist
}
function makeShoe(upperC, accentC, soleC = "#e9e7e2") {
  const g = new THREE.Group();
  const up = mesh(new THREE.SphereGeometry(0.13, 24, 16), mat(upperC, { roughness: 0.55, clearcoat: 0.3 })); up.scale.set(0.95, 0.72, 1.6); up.position.set(0, 0.07, 0.08); g.add(up);
  const toe = mesh(new THREE.SphereGeometry(0.11, 20, 12), mat(accentC, { roughness: 0.6 })); toe.scale.set(1.05, 0.6, 1.1); toe.position.set(0, 0.05, 0.22); g.add(toe);
  const sole = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 28), mat(soleC, { roughness: 0.7 })); sole.scale.set(1.02, 1, 1.85); sole.position.set(0, 0.025, 0.1); g.add(sole);
  const lace = mesh(new THREE.BoxGeometry(0.12, 0.015, 0.14), mat("#f2f2f2", { roughness: 0.8 })); lace.position.set(0, 0.155, 0.12); lace.rotation.x = 0.35; g.add(lace);
  const collar = mesh(new THREE.TorusGeometry(0.075, 0.03, 10, 20), mat(accentC, { roughness: 0.6 })); collar.rotation.x = PI / 2; collar.position.set(0, 0.15, -0.01); g.add(collar);
  return g;
}

class Char {
  constructor(o) {
    this.o = o;
    this.root = new THREE.Group(); scene.add(this.root);
    this.hips = new THREE.Group(); this.hips.position.y = o.hipY; this.root.add(this.hips);
    this.torso = new THREE.Group(); this.hips.add(this.torso);
    this.neck = new THREE.Group(); this.neck.position.y = o.neckY - o.hipY; this.torso.add(this.neck);
    this.head = new THREE.Group(); this.neck.add(this.head);
    this.arms = []; this.legs = [];
    const sleeveG = new THREE.CylinderGeometry(1, 0.9, 1, 16, 1, true), jointG = new THREE.SphereGeometry(1, 16, 12);
    for (const s of [-1, 1]) {
      const up = mesh(sleeveG, o.sleeveM), lo = mesh(sleeveG, o.sleeveM), el = mesh(jointG, o.sleeveM), sh = mesh(jointG, o.sleeveM);
      [up, lo, el, sh].forEach((m) => this.root.add(m));
      const cuff = mesh(new THREE.CylinderGeometry(1, 1, 1, 16), o.cuffM || o.sleeveM); this.root.add(cuff);
      const fist = makeFist(o.handM, o.hand || 0.1); this.root.add(fist);
      this.arms.push({ s, up, lo, el, sh, cuff, fist, target: V(s * 0.3, 0, 0.4), pole: V(s * 0.6, -0.4, -0.6), fistRoll: 0 });
      const th = mesh(sleeveG, o.legM), sn = mesh(sleeveG, o.legM), kn = mesh(jointG, o.legM), hp = mesh(jointG, o.legM);
      [th, sn, kn, hp].forEach((m) => this.root.add(m));
      const shoe = makeShoe(o.shoe[0], o.shoe[1], o.shoe[2]); this.root.add(shoe);
      this.legs.push({ s, th, sn, kn, hp, shoe, foot: V(s * o.footX, 0, 0), yaw: s * 0.12 });
    }
    this.controller = null; this.ctrlHeld = true; this.free = null;
    this.face = {};
  }
  update() {
    const o = this.o; this.root.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(this.root.matrixWorld).invert();
    const toRoot = (obj, v) => v.clone().applyMatrix4(obj.matrixWorld).applyMatrix4(inv);
    for (const A of this.arms) {
      const Sp = toRoot(this.torso, V(A.s * o.shoulderX, o.shoulderY - o.hipY, o.shoulderZ || 0));
      const T = toRoot(this.torso, A.target), P = toRoot(this.torso, A.pole);
      const { E, T: Tc } = ik(Sp, T, o.upperArm, o.foreArm, P);
      const r = o.sleeveR;
      segMesh(A.up, Sp, E); A.up.scale.x = A.up.scale.z = r;
      // forearm stops before the wrist; cuff ring at wrist
      const dir = Tc.clone().sub(E).normalize(), wrist = Tc.clone().addScaledVector(dir, -0.04);
      segMesh(A.lo, E, wrist); A.lo.scale.x = A.lo.scale.z = r * 0.92;
      A.el.position.copy(E); A.el.scale.setScalar(r * 0.95);
      A.sh.position.copy(Sp); A.sh.scale.setScalar(r * 1.1);
      segMesh(A.cuff, wrist.clone().addScaledVector(dir, -0.05), wrist); A.cuff.scale.x = A.cuff.scale.z = r * 0.85;
      A.fist.position.copy(Tc); A.fist.lookAt(Tc.clone().add(dir).applyMatrix4(this.root.matrixWorld)); // lookAt uses world target
      A.fist.rotateZ(A.fistRoll); A.fist.userData.finger.visible = !!A.point;
      A.E = E; A.T = Tc;
    }
    for (const L of this.legs) {
      const Hp = toRoot(this.hips, V(L.s * o.hipX, 0, 0));
      const F = L.foot.clone().add(V(0, o.ankleY, 0));
      const { E, T: Tc } = ik(Hp, F, o.thigh, o.shin, Hp.clone().add(V(L.s * 0.15, 0, 1)));
      segMesh(L.th, Hp, E); L.th.scale.x = L.th.scale.z = o.legR;
      segMesh(L.sn, E, Tc); L.sn.scale.x = L.sn.scale.z = o.legR * 0.92;
      L.kn.position.copy(E); L.kn.scale.setScalar(o.legR * 0.95);
      L.hp.position.copy(Hp); L.hp.scale.setScalar(o.legR * 1.05);
      L.shoe.position.set(Tc.x, Tc.y - o.ankleY, Tc.z); L.shoe.rotation.set(L.pitch || 0, L.yaw, 0);
    }
    if (this.controller && this.ctrlHeld) {
      // controller sits between the two fists (or in one fist)
      const a = this.arms[0].T, b = this.arms[1].T;
      if (this.oneHand) { const f = this.arms[this.oneHand < 0 ? 0 : 1]; this.controller.position.copy(f.T).add(V(0, 0.1, 0.04)); this.controller.rotation.set(0.2, 0, this.oneHand * 0.5); }
      else { this.controller.position.copy(a).add(b).multiplyScalar(0.5).add(V(0, 0.03, 0.05)); this.controller.rotation.set(-0.5 + (this.ctrlTilt || 0), this.rotation?.y || 0, (b.y - a.y) * 2); }
      if (this.controller.parent !== this.root) this.root.add(this.controller);
    }
    if (this.controller) this.controller.visible = this.ctrlHeld && !this.ctrlHidden;
  }
  setFace(f) {
    const F = this.face;
    for (const [i, e] of [F.eyeL, F.eyeR].entries()) if (e) { setEye(e, f.open ?? 1, f.slant ?? 0, f.lx ?? 0, f.ly ?? 0, i === 0 ? -1 : 1); const m = e.userData.irisMat, g = f.glow ?? 0; m.emissive.setRGB(1, 0.05, 0.02); m.emissiveIntensity = g * 3; m.color.setRGB(lerp(0.48, 1, g), lerp(0.26, 0.1, g), lerp(0.09, 0.05, g)); }
    for (const [i, b] of [F.browL, F.browR].entries()) if (b) { const s = i === 0 ? -1 : 1; b.rotation.z = b.userData.base + s * (f.brow ?? 0); b.position.y = b.userData.y0 + (f.browY ?? 0); }
    for (const k of Object.keys(F.mouths || {})) { const m = F.mouths[k]; m.visible = k === f.mouth; if (m.visible) m.scale.set(1 + (f.mw ?? 0), Math.max(0.12, f.mo ?? 1), 1); }
  }
}

/* ---------------- STRAWBERRY ---------------- */
function buildStrawberry() {
  const sleeveM = fabric("#17171c"), skin = mat("#d3222b", { roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2, sheen: 0.3, sheenColor: new THREE.Color("#ff8a8a") });
  const handM = mat("#c9312d", { roughness: 0.5, clearcoat: 0.3, bumpMap: fabricBump, bumpScale: 0.3 });
  const c = new Char({ hipY: 0.6, neckY: 1.28, shoulderX: 0.44, shoulderY: 1.16, shoulderZ: 0, upperArm: 0.34, foreArm: 0.3, sleeveR: 0.12, sleeveM, cuffM: fabric("#121216"), handM, hand: 0.11,
    legM: fabric("#1c1d22", { sheen: 0.3 }), legR: 0.13, hipX: 0.2, thigh: 0.3, shin: 0.27, ankleY: 0.1, footX: 0.32, shoe: ["#3b3c42", "#8a8b90", "#dedcd6"] });
  // hoodie torso
  const prof = smoothProfile([[0.0, 0.52], [0.4, 0.55], [0.5, 0.75], [0.52, 0.95], [0.48, 1.14], [0.32, 1.27], [0.0, 1.3]]);
  const hoodTex = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = "#1a1a20"; g.fillRect(0, 0, w, h);
    g.font = "900 64px Inter, Arial"; g.fillStyle = "#d9d6cf"; g.textAlign = "center";
    g.save(); g.translate(w / 2, h * 0.43); g.rotate(-0.02); g.fillText("BETTER", 0, 0); g.fillText("FRUITS", 6, 62); g.restore();
    g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.5})`; g.fillRect(w / 2 - 140 + Math.random() * 280, h * 0.3 + Math.random() * 120, 3, 2); }
  });
  const torso = mesh(new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p.x, p.y - 0.6)), 48, -PI, PI * 2), fabric("#ffffff", { map: hoodTex }));
  c.torso.add(torso);
  const pocket = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.2, 32, 1, true, -0.55, 1.1), fabric("#15151a", { side: THREE.DoubleSide }));
  pocket.position.set(0, 0.2 - 0.6 + 0.6 - 0.35, 0.03); pocket.scale.set(1.03, 1, 1.03); c.torso.add(pocket); pocket.position.y = 0.73 - 0.6;
  const hood = mesh(new THREE.TorusGeometry(0.3, 0.12, 16, 40), fabric("#18181d")); hood.rotation.x = PI / 2 - 0.25; hood.position.set(0, 1.25 - 0.6, -0.06); c.torso.add(hood);
  for (const s of [-1, 1]) { const str = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 8), mat("#cfcfcf", { roughness: 0.8 })); str.position.set(s * 0.08, 1.06 - 0.6, 0.4); str.rotation.x = -0.25; c.torso.add(str); const tip = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.05, 8), mat("#9a9a9a", { metalness: 0.8, roughness: 0.3 })); tip.position.set(s * 0.08, 0.89 - 0.6, 0.44); c.torso.add(tip); c["str" + s] = str; }
  const hp = makeHeadphones(0.42); hp.rotation.x = PI / 2 - 0.15; hp.rotation.z = PI; hp.position.set(0, 1.18 - 0.6, 0.12); hp.scale.set(1, 1, 0.8); c.torso.add(hp);
  // head: heart-shaped lathe
  const hp2 = smoothProfile([[0.0, -0.02], [0.14, 0.05], [0.33, 0.24], [0.5, 0.5], [0.59, 0.77], [0.6, 0.99], [0.55, 1.17], [0.42, 1.29], [0.22, 1.35], [0.0, 1.36]], 64);
  const headGeo = new THREE.LatheGeometry(hp2, 72, -PI, PI * 2);
  // subtle dimple displacement
  const pa = headGeo.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); const a = Math.atan2(x, z); const k = 1 + 0.012 * S(a * 18 + y * 40) * S(y * 30); pa.setXYZ(i, x * k, y, z * k); }
  headGeo.computeVertexNormals();
  const head = mesh(headGeo, skin); c.head.add(head); c.head.position.y = -0.1;
  c.headMesh = head;
  // face
  const F = c.face;
  F.eyeL = makeEye(0.15, skin); F.eyeR = makeEye(0.15, skin);
  placeOn(head, F.eyeL, -0.2, 0.8, -0.06); placeOn(head, F.eyeR, 0.2, 0.8, -0.06); c.head.add(F.eyeL, F.eyeR);
  F.browL = makeBrow(0.3, 0.05, "#4a2414"); F.browR = makeBrow(0.3, 0.05, "#4a2414"); F.browR.scale.x = -1;
  placeOn(head, F.browL, -0.22, 1.0, 0.0); placeOn(head, F.browR, 0.22, 1.0, 0.0);
  F.browL.userData = { base: F.browL.rotation.z, y0: F.browL.position.y }; F.browR.userData = { base: F.browR.rotation.z, y0: F.browR.position.y };
  c.head.add(F.browL, F.browR);
  F.mouths = { angry: makeMouth("angry", 0.4, 0.2, "#a3151d"), grin: makeMouth("grin", 0.42, 0.24, "#a3151d"), yell: makeMouth("yell", 0.3, 0.3, "#a3151d") };
  for (const m of Object.values(F.mouths)) { placeOn(head, m, 0, 0.5, -0.02); c.head.add(m); }
  // seeds
  const seedG = new THREE.SphereGeometry(0.014, 8, 6), seedM = mat("#d8b04a", { roughness: 0.4, clearcoat: 0.6 });
  const pits = new THREE.SphereGeometry(0.03, 8, 6), pitM = mat("#a8121b", { roughness: 0.5 });
  const seeds = [], avoid = [V(-0.2, 0.8), V(0.2, 0.8), V(0, 0.5), V(-0.22, 1.0), V(0.22, 1.0)];
  const rAt = (y) => { for (let i = 0; i < hp2.length - 1; i++) if (y >= hp2[i].y && y <= hp2[i + 1].y) return lerp(hp2[i].x, hp2[i + 1].x, (y - hp2[i].y) / (hp2[i + 1].y - hp2[i].y)); return 0; };
  for (let row = 0; row < 15; row++) {
    const y = 0.1 + row * 0.08, r = rAt(y), n = Math.max(6, Math.round(r * 30));
    for (let j = 0; j < n; j++) {
      const a = ((j + (row % 2) * 0.5) / n) * PI * 2 - PI, x = r * S(a), z = r * C(a);
      if (z > 0 && avoid.some((v, i) => Math.hypot(x - v.x, (y - v.y) * (i >= 3 ? 1.8 : 1)) < (i === 2 ? 0.3 : 0.23))) continue;
      seeds.push([x, y, z, a]);
    }
  }
  const im = new THREE.InstancedMesh(seedG, seedM, seeds.length), ip = new THREE.InstancedMesh(pits, pitM, seeds.length), dm = new THREE.Object3D();
  seeds.forEach(([x, y, z, a], i) => {
    dm.position.set(x * 0.995, y, z * 0.995); dm.rotation.set(0, a, 0); dm.scale.set(0.8, 1.4, 0.5); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix);
    dm.position.set(x * 1.005, y, z * 1.005); dm.scale.set(1, 1.3, 0.25); dm.updateMatrix(); ip.setMatrixAt(i, dm.matrix);
  });
  c.head.add(im);
  // calyx leaves + stem
  const leafM = mat("#3f8a2e", { roughness: 0.55, side: THREE.DoubleSide, sheen: 0.4, sheenColor: new THREE.Color("#b8ff9a") });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2 + 0.2, len = 0.38 + 0.08 * hash(i);
    const curve = new THREE.CubicBezierCurve3(V(0, 0, 0), V(len * 0.35, 0.05, 0), V(len * 0.75, 0.0, 0), V(len, -0.14, 0));
    const leaf = mesh(sweep(curve, 16, 8, (t) => [0.012 + 0.005 * S(PI * t), 0.02 + 0.09 * S(PI * Math.pow(t, 0.7))]), leafM);
    leaf.position.y = 1.32; leaf.rotation.y = a; c.head.add(leaf);
  }
  const stem = mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.25, 12), mat("#5aa040", { roughness: 0.5 })); stem.position.y = 1.44; stem.rotation.z = 0.15; c.head.add(stem);
  c.controller = makeController(); c.oneHand = -1;
  return c;
}

/* ---------------- BANANA ---------------- */
function buildBanana() {
  const skin = mat("#f2cf2c", { roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.35 });
  const spots = canvasTex(512, 1024, (g, w, h) => {
    g.fillStyle = "#f5d23a"; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#c9b23a"); gr.addColorStop(0.08, "#f5d23a"); gr.addColorStop(0.9, "#f5d23a"); gr.addColorStop(1, "#a9c43a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(120,70,20,${0.25 + Math.random() * 0.4})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 2 + Math.random() * 5, 0, 0, PI * 2); g.fill(); }
    for (let k = 0; k < 5; k++) { g.fillStyle = "rgba(200,160,30,0.25)"; g.fillRect((k / 5) * w - 3, 0, 6, h); }
  });
  skin.map = spots; skin.color.set("#ffffff");
  const sleeveM = fabric("#231a2e", { sheen: 0.8, sheenColor: new THREE.Color("#a68bd6"), roughness: 0.6 });
  const c = new Char({ hipY: 0.72, neckY: 1.85, shoulderX: 0.36, shoulderY: 1.72, shoulderZ: -0.02, upperArm: 0.36, foreArm: 0.32, sleeveR: 0.11, sleeveM, cuffM: fabric("#191320"), handM: mat("#f2cf2c", { roughness: 0.45, clearcoat: 0.3 }), hand: 0.1,
    legM: mat("#f0cc2c", { roughness: 0.45, clearcoat: 0.3 }), legR: 0.07, hipX: 0.15, thigh: 0.38, shin: 0.34, ankleY: 0.1, footX: 0.36, shoe: ["#f4f4f2", "#2a1f38", "#f0efe9"] });
  // banana body from below the hips to the top stem (in torso space, hips at y=0)
  const curve = new THREE.CatmullRomCurve3([V(0.02, -0.25, 0.1), V(0, 0.1, 0.17), V(0, 0.65, 0.17), V(-0.02, 1.25, 0.1), V(-0.1, 1.75, -0.05), V(-0.2, 2.0, -0.18)]);
  const prof = (t) => t < 0.07 ? 0.1 + (0.33 - 0.1) * ss(t / 0.07) : t < 0.78 ? 0.33 + 0.02 * S(t * 7) : lerp(0.33, 0.075, ss((t - 0.78) / 0.17));
  const geo = sweep(curve, 90, 40, (t, a) => { const r = prof(t) * (1 + 0.05 * C(a * 5)); return [r, r]; });
  const body = mesh(geo, skin); c.torso.add(body); c.headMesh = body;
  const tip = mesh(new THREE.SphereGeometry(0.1, 16, 12), mat("#4a3520", { roughness: 0.9 })); tip.position.copy(curve.getPointAt(0)).add(V(0, -0.03, 0)); tip.scale.set(1, 0.7, 1); c.torso.add(tip);
  const stemP = curve.getPointAt(0.97); const stem = mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.18, 8), mat("#6b5a2a", { roughness: 0.85 })); stem.position.copy(stemP).add(V(-0.03, 0.06, -0.03)); stem.rotation.set(-0.5, 0, 0.4); c.torso.add(stem);
  const stemTop = mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 8), mat("#3c2a18", { roughness: 0.95 })); stemTop.position.set(0, 0.09, 0); stem.add(stemTop);
  // head = the torso itself (face placed on the body); use torso group as "head" pivot by moving the neck pivot to the body
  c.neck.position.set(0, 1.12, 0); c.head.position.set(0, -1.12, 0);
  body.removeFromParent(); c.head.add(body); tip.removeFromParent(); c.head.add(tip); stem.removeFromParent(); c.head.add(stem);
  const F = c.face;
  F.eyeL = makeEye(0.12, skin); F.eyeR = makeEye(0.12, skin);
  placeOn(body, F.eyeL, -0.14, 1.42, -0.05); placeOn(body, F.eyeR, 0.14, 1.4, -0.05); c.head.add(F.eyeL, F.eyeR);
  F.browL = makeBrow(0.2, 0.035, "#4a2c14"); F.browR = makeBrow(0.2, 0.035, "#4a2c14"); F.browR.scale.x = -1;
  placeOn(body, F.browL, -0.15, 1.6, 0.0); placeOn(body, F.browR, 0.15, 1.58, 0.0);
  F.browL.userData = { base: F.browL.rotation.z, y0: F.browL.position.y }; F.browR.userData = { base: F.browR.rotation.z, y0: F.browR.position.y }; c.head.add(F.browL, F.browR);
  F.mouths = { grin: makeMouth("grin", 0.42, 0.3, "#c79a1e"), yell: makeMouth("yell", 0.28, 0.3, "#c79a1e"), angry: makeMouth("angry", 0.34, 0.18, "#c79a1e") };
  for (const m of Object.values(F.mouths)) { placeOn(body, m, 0.0, 1.16, -0.03); c.head.add(m); }
  // headphones over the top of the banana
  const hp = makeHeadphones(0.36, "#17141c", "#6c3fa8", true); hp.position.set(-0.03, 1.66, -0.02); hp.rotation.z = 0.12; c.head.add(hp);
  // open jacket: lathe shell with an open front
  const jp = smoothProfile([[0.38, 0.2], [0.41, 0.4], [0.42, 0.7], [0.41, 0.95], [0.33, 1.08], [0.2, 1.12]]);
  const jacketM = fabric("#2a1f35", { side: THREE.DoubleSide, sheen: 0.9, sheenColor: new THREE.Color("#b49be0"), roughness: 0.55, clearcoat: 0.25 });
  const jacket = mesh(new THREE.LatheGeometry(jp, 40, 0.75, PI * 2 - 1.5), jacketM); jacket.position.z = -0.03; c.torso.add(jacket);
  const hood = mesh(new THREE.TorusGeometry(0.27, 0.1, 14, 32, PI * 1.3), fabric("#2a1f35")); hood.position.set(0, 1.08, -0.12); hood.rotation.set(PI / 2 - 0.2, 0, PI - 0.65 + PI * 0.0); c.torso.add(hood);
  hood.rotation.set(PI / 2 - 0.3, 0, -PI * 0.15 - PI / 2 + PI);
  for (const s of [-1, 1]) {
    const zip = mesh(new THREE.BoxGeometry(0.02, 0.85, 0.02), mat("#9b98a3", { metalness: 0.9, roughness: 0.3 }));
    const ang = s * 0.75; zip.position.set(S(ang) * 0.41, 0.62, C(ang) * 0.41 - 0.03); c.torso.add(zip);
    const str = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.36, 8), mat("#bdbdbd", { roughness: 0.8 })); str.position.set(s * 0.22, 0.92, 0.33); c.torso.add(str);
  }
  c.controller = makeController("#3f7dff");
  return c;
}

/* ---------------- PINEAPPLE ---------------- */
function buildPineapple() {
  const draw = (bump) => (g, w, h) => {
    g.fillStyle = bump ? "#606060" : "#c9862a"; g.fillRect(0, 0, w, h);
    const cols = 22, rows = 16, cw = w / cols, ch = h / rows;
    for (let r = -1; r <= rows; r++) for (let q = -1; q <= cols; q++) {
      const cx = (q + (r % 2 ? 0.5 : 0)) * cw, cy = (r + 0.5) * ch;
      const gr = g.createRadialGradient(cx, cy - ch * 0.1, 2, cx, cy, cw * 0.7);
      if (bump) { gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.7, "#9a9a9a"); gr.addColorStop(1, "#202020"); }
      else { gr.addColorStop(0, "#f3b64a"); gr.addColorStop(0.55, "#d9902c"); gr.addColorStop(0.85, "#9a6a1c"); gr.addColorStop(1, "#5e6a24"); }
      g.fillStyle = gr; g.beginPath(); g.moveTo(cx, cy - ch * 0.62); g.lineTo(cx + cw * 0.55, cy); g.lineTo(cx, cy + ch * 0.62); g.lineTo(cx - cw * 0.55, cy); g.closePath(); g.fill();
      g.strokeStyle = bump ? "#000" : "rgba(70,60,20,0.8)"; g.lineWidth = 3; g.stroke();
      g.fillStyle = bump ? "#fff" : "#7a4a22"; g.beginPath(); g.moveTo(cx, cy - ch * 0.05); g.lineTo(cx + cw * 0.08, cy + ch * 0.18); g.lineTo(cx - cw * 0.08, cy + ch * 0.18); g.fill();
      if (!bump) { g.fillStyle = "rgba(255,230,170,0.7)"; g.beginPath(); g.arc(cx, cy - ch * 0.02, 2.5, 0, PI * 2); g.fill(); }
    }
  };
  const map = canvasTex(1024, 1024, draw(false)), bump = canvasTex(1024, 1024, draw(true), false);
  const skin = mat("#ffffff", { map, bumpMap: bump, bumpScale: 3, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.5 });
  const faceSkin = mat("#e19a35", { roughness: 0.5, clearcoat: 0.3 });
  const sleeveM = fabric("#16161b");
  const c = new Char({ hipY: 0.58, neckY: 1.22, shoulderX: 0.43, shoulderY: 1.12, shoulderZ: 0, upperArm: 0.33, foreArm: 0.3, sleeveR: 0.12, sleeveM, cuffM: fabric("#111115"), handM: mat("#d98a2b", { roughness: 0.55, clearcoat: 0.2, bumpMap: bump, bumpScale: 0.8 }), hand: 0.1,
    legM: fabric("#1b1b20"), legR: 0.14, hipX: 0.2, thigh: 0.29, shin: 0.26, ankleY: 0.1, footX: 0.33, shoe: ["#3a3530", "#5a524a", "#c9c2b5"] });
  const prof = smoothProfile([[0.0, 0.5], [0.42, 0.53], [0.5, 0.75], [0.5, 0.95], [0.45, 1.12], [0.3, 1.24], [0.0, 1.27]]);
  const tex = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = "#18181d"; g.fillRect(0, 0, w, h); g.fillStyle = "#d6d3cc"; g.textAlign = "center";
    g.font = "900 54px Inter, Arial"; g.fillText("HEIST CLUB", w / 2, h * 0.62); g.fillRect(w / 2 - 120, h * 0.66, 240, 6);
    g.font = "900 46px Inter, Arial"; g.fillText("BETTER FRUITS", w / 2, h * 0.36);
  });
  const torso = mesh(new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p.x, p.y - 0.58)), 48, -PI, PI * 2), fabric("#ffffff", { map: tex })); c.torso.add(torso);
  const hood = mesh(new THREE.TorusGeometry(0.29, 0.12, 16, 40), fabric("#17171c")); hood.rotation.x = PI / 2 - 0.25; hood.position.set(0, 1.2 - 0.58, -0.06); c.torso.add(hood);
  for (const s of [-1, 1]) { const str = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 8), mat("#cfcfcf", { roughness: 0.8 })); str.position.set(s * 0.08, 1.03 - 0.58, 0.4); str.rotation.x = -0.25; c.torso.add(str); }
  const head = mesh(new THREE.SphereGeometry(0.47, 64, 48), skin); head.scale.set(1, 1.08, 0.96); head.position.y = 0.42; c.head.add(head); c.headMesh = head;
  const F = c.face;
  F.eyeL = makeEye(0.12, faceSkin); F.eyeR = makeEye(0.13, faceSkin);
  placeOn(head, F.eyeL, -0.17, 0.52, -0.05); placeOn(head, F.eyeR, 0.18, 0.54, -0.05); c.head.add(F.eyeL, F.eyeR);
  F.browL = makeBrow(0.24, 0.045, "#4a2a12"); F.browR = makeBrow(0.24, 0.045, "#4a2a12"); F.browR.scale.x = -1;
  placeOn(head, F.browL, -0.18, 0.68, 0.0); placeOn(head, F.browR, 0.19, 0.71, 0.0);
  F.browL.userData = { base: F.browL.rotation.z, y0: F.browL.position.y }; F.browR.userData = { base: F.browR.rotation.z, y0: F.browR.position.y }; c.head.add(F.browL, F.browR);
  F.mouths = { yell: makeMouth("yell", 0.3, 0.26, "#a8621c"), angry: makeMouth("angry", 0.32, 0.16, "#a8621c"), grin: makeMouth("grin", 0.34, 0.22, "#a8621c") };
  for (const m of Object.values(F.mouths)) { placeOn(head, m, 0.02, 0.28, -0.02); c.head.add(m); }
  // crown
  const leafM = mat("#4f8a3a", { roughness: 0.5, side: THREE.DoubleSide, sheen: 0.5, sheenColor: new THREE.Color("#c8ffb0"), clearcoat: 0.3 });
  const leafM2 = mat("#3b7030", { roughness: 0.55, side: THREE.DoubleSide });
  c.crown = new THREE.Group(); c.crown.position.y = 0.88; c.head.add(c.crown); c.leaves = [];
  let n = 0;
  for (const [ring, count, len, tilt] of [[0, 5, 0.75, 0.12], [1, 9, 0.68, 0.38], [2, 12, 0.55, 0.7], [3, 14, 0.42, 1.0]]) {
    for (let i = 0; i < count; i++, n++) {
      const a = (i / count) * PI * 2 + ring * 0.37, L = len * (0.85 + 0.3 * hash(n * 3.1));
      const curve = new THREE.CubicBezierCurve3(V(0, 0, 0), V(0, L * 0.4, 0.02), V(0, L * 0.75, L * 0.1), V(0, L, L * 0.28));
      const lf = mesh(sweep(curve, 14, 6, (t) => [0.008 + 0.004 * (1 - t), 0.065 * (1 - t) ** 0.8 + 0.004]), hash(n) > 0.5 ? leafM : leafM2);
      const piv = new THREE.Group(); piv.rotation.y = a; const tiltG = new THREE.Group(); tiltG.rotation.x = tilt + 0.1 * hash(n * 7); piv.add(tiltG); tiltG.add(lf);
      piv.position.set(S(a) * 0.04 * ring, -0.02 * ring, C(a) * 0.04 * ring); c.crown.add(piv); c.leaves.push({ tiltG, base: tiltG.rotation.x, ph: hash(n * 11) * 6 });
    }
  }
  const hp = makeHeadphones(0.5, "#141417", null, true); hp.position.set(0, 0.62, -0.02); c.head.add(hp);
  c.controller = makeController();
  return c;
}

/* ---------------- set: gaming room diorama ---------------- */
function buildSet() {
  const floorTex = canvasTex(1024, 1024, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.6); gr.addColorStop(0, "#4b4452"); gr.addColorStop(1, "#211c27"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.04})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  });
  const floor = mesh(new THREE.CircleGeometry(12, 64), mat("#ffffff", { map: floorTex, roughness: 0.85 }), false); floor.rotation.x = -PI / 2; scene.add(floor);
  // rug
  const rug = mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.02, 64), fabric("#3a2a52", { sheen: 1, sheenColor: new THREE.Color("#c08bff") }), false); rug.scale.z = 0.7; rug.position.set(0, 0.01, 0.4); scene.add(rug);
  // back wall with LED strip + posters
  const wall = mesh(new THREE.PlaneGeometry(14, 7), mat("#2a2433", { roughness: 0.95 }), false); wall.position.set(0, 3.5, -2.6); scene.add(wall);
  const led = new THREE.Mesh(new THREE.BoxGeometry(9, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: "#ff4fd8" })); led.position.set(0, 3.2, -2.55); scene.add(led);
  const led2 = new THREE.Mesh(new THREE.BoxGeometry(9, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: "#36e2ff" })); led2.position.set(0, 0.12, -2.55); scene.add(led2);
  const wallGlow = new THREE.PointLight("#ff4fd8", 8, 6, 1.5); wallGlow.position.set(0, 3.0, -2.2); scene.add(wallGlow);
  const poster = (txt, col, x, y, rz) => { const t = canvasTex(512, 700, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,0.25)"; for (let i = 0; i < 8; i++) g.fillRect(0, i * 90, w, 30); g.fillStyle = "#fff"; g.font = "900 110px Inter"; g.textAlign = "center"; txt.split(" ").forEach((s, i) => g.fillText(s, w / 2, 250 + i * 130)); }); const p = mesh(new THREE.PlaneGeometry(0.9, 1.23), mat("#ffffff", { map: t, roughness: 0.6 }), false); p.position.set(x, y, -2.58); p.rotation.z = rz; scene.add(p); };
  poster("GAME ON", "#e0335a", -2.4, 2.1, 0.05); poster("LVL 99", "#3355e0", 2.5, 2.2, -0.04);
  // couch behind the characters
  const couchM = fabric("#4a3d63", { sheen: 1, sheenColor: new THREE.Color("#a58ad8") });
  const base = mesh(new THREE.BoxGeometry(4.2, 0.45, 1.0), couchM); base.position.set(0, 0.23, -1.55); scene.add(base);
  const back = mesh(new THREE.CapsuleGeometry(0.25, 4.0, 8, 16), couchM); back.rotation.z = PI / 2; back.scale.set(1, 1, 0.8); back.position.set(0, 0.85, -1.95); scene.add(back);
  for (const s of [-1, 1]) { const arm = mesh(new THREE.CapsuleGeometry(0.22, 0.7, 8, 16), couchM); arm.rotation.x = PI / 2; arm.position.set(s * 2.15, 0.6, -1.55); scene.add(arm); }
  for (let i = -1; i <= 1; i++) { const cu = mesh(new THREE.CapsuleGeometry(0.2, 1.0, 8, 16), fabric("#5a4b78")); cu.rotation.z = PI / 2; cu.scale.set(1, 1, 1.6); cu.position.set(i * 1.3, 0.5, -1.45); scene.add(cu); }
  // snacks
  const can = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 20), mat("#2bd46a", { metalness: 0.7, roughness: 0.3 })); can.position.set(1.75, 0.1, 1.1); scene.add(can);
  const bowl = mesh(new THREE.SphereGeometry(0.22, 24, 12, 0, PI * 2, PI / 2, PI / 2), mat("#ff7a3a", { side: THREE.DoubleSide })); bowl.position.set(-1.8, 0.22, 1.0); scene.add(bowl);
  for (let i = 0; i < 14; i++) { const p = mesh(new THREE.SphereGeometry(0.045, 8, 6), mat("#f6e7b0", { roughness: 0.9 })); p.position.set(-1.8 + (hash(i) - 0.5) * 0.25, 0.2 + hash(i * 2) * 0.05, 1.0 + (hash(i * 3) - 0.5) * 0.25); scene.add(p); }
}

/* ---------------- build ---------------- */
buildSet();
const SB = buildStrawberry(), BN = buildBanana(), PA = buildPineapple();
SB.root.position.set(-1.02, 0, 0.15); SB.root.rotation.y = 0.25;
BN.root.position.set(0, 0, -0.1);
PA.root.position.set(1.06, 0, 0.15); PA.root.rotation.y = -0.25;
rimA.target.position.set(0, 1, 0); rimB.target.position.set(0, 1, 0);

/* sparkles / anger puffs */
const puffs = []; const puffTex = canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,240,240,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
for (let i = 0; i < 16; i++) { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false })); p.visible = false; scene.add(p); puffs.push(p); }
const stars = []; const starM = new THREE.MeshBasicMaterial({ color: "#ffe14a" });
const starShape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.035 : 0.08, a = (i / 10) * PI * 2 + PI / 2; i ? starShape.lineTo(C(a) * r, S(a) * r) : starShape.moveTo(C(a) * r, S(a) * r); }
for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.02, bevelEnabled: false }), starM); s.visible = false; scene.add(s); stars.push(s); }

/* ================= HEIST CLUB EP2 "THE SECRET RECIPE" (30 s) ================= */
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const FREEZE = 28.6;
const rbox = (w, h, d, r = 0.1, seg_ = 4) => new RoundedBoxGeometry(w, h, d, seg_, r);
function blink(t, off) { const u = ((t + off) % 3.3); return u < 0.12 ? 1 - S((u / 0.12) * PI) : 1; }
camera.far = 400; camera.updateProjectionMatrix();
[SB, BN, PA].forEach((c) => { c.ctrlHeld = false; if (c.controller) c.controller.visible = false; });

/* ---------- glow / neon helpers ---------- */
function neonSign(text, color, w = 3, h = 1, font = 130) {
  const t = canvasTex(1024, Math.round(1024 * h / w), (g, cw, ch) => {
    g.clearRect(0, 0, cw, ch); g.font = `900 ${font}px Inter`; g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = color; g.shadowBlur = 40; g.fillStyle = color; g.fillText(text, cw / 2, ch / 2); g.shadowBlur = 12; g.fillStyle = "#ffffff"; g.globalAlpha = 0.85; g.fillText(text, cw / 2, ch / 2);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }));
}
const winTex = [0, 1, 2].map((v) => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
  const cols = 4 + v, rows = 10 + v * 2, cw = w / cols, ch = h / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const lit = Math.random(); if (lit < 0.35) continue;
    g.fillStyle = lit > 0.85 ? "#7ef6ff" : lit > 0.7 ? "#ff8ad8" : "#ffd59a"; g.globalAlpha = 0.5 + Math.random() * 0.5;
    g.fillRect(c * cw + cw * 0.2, r * ch + ch * 0.25, cw * 0.6, ch * 0.5);
  }
}));

/* ---------- sky + sun (follows the camera; hidden indoors) ---------- */
const skyTex = canvasTex(64, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "#0d0626"); gr.addColorStop(0.25, "#2a0f5c"); gr.addColorStop(0.4, "#8a1f7a"); gr.addColorStop(0.47, "#ff4f7b"); gr.addColorStop(0.5, "#ffa64d"); gr.addColorStop(0.53, "#3a1747"); gr.addColorStop(1, "#140a22");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const SKY = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 24), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, toneMapped: false })); scene.add(SKY);
const SUN = new THREE.Group(); scene.add(SUN);
{
  const sunTex = canvasTex(512, 512, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(255,240,200,1)"); gr.addColorStop(0.28, "rgba(255,170,80,1)"); gr.addColorStop(0.32, "rgba(255,90,120,0.55)"); gr.addColorStop(1, "rgba(255,60,140,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 7; i++) g.fillRect(0, w * 0.55 + i * 22, w, 6 + i * 1.5); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshBasicMaterial({ map: sunTex, transparent: true, fog: false, toneMapped: false, depthWrite: false })); SUN.add(s);
}

/* ---------- STREET (center x=100, road along z) ---------- */
const STREET = new THREE.Group(); scene.add(STREET);
const SX = 100;
{
  const roadTex = canvasTex(256, 1024, (g, w, h) => {
    g.fillStyle = "#1d1a24"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.fillStyle = "#f2c230"; for (let y = 0; y < h; y += 128) { g.fillRect(w / 2 - 6, y, 4, 70); g.fillRect(w / 2 + 2, y, 4, 70); }
    g.fillStyle = "#e8e8f0"; g.fillRect(10, 0, 5, h); g.fillRect(w - 15, 0, 5, h);
  });
  roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping; roadTex.repeat.set(1, 30);
  const road = mesh(new THREE.PlaneGeometry(12, 400), mat("#ffffff", { map: roadTex, roughness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.3 }), false);
  road.rotation.x = -PI / 2; road.position.set(SX, 0, -60); STREET.add(road);
  for (const s of [-1, 1]) {
    const walk = mesh(new THREE.BoxGeometry(3, 0.18, 400), mat("#6b5a7a", { roughness: 0.8 }), false); walk.position.set(SX + s * 7.5, 0.09, -60); STREET.add(walk);
    const curb = mesh(new THREE.BoxGeometry(0.2, 0.2, 400), mat("#d9d2e0", { roughness: 0.6 }), false); curb.position.set(SX + s * 6.05, 0.1, -60); STREET.add(curb);
    const ground = mesh(new THREE.PlaneGeometry(60, 400), mat("#2a1f33", { roughness: 0.9 }), false); ground.rotation.x = -PI / 2; ground.position.set(SX + s * 39, 0.01, -60); STREET.add(ground);
  }
  // buildings
  const signs = [["JUICE", "#ff4fd8"], ["ARCADE", "#36e2ff"], ["MOTEL", "#ff5050"], ["PIZZA", "#ffd23a"], ["CLUB", "#a37bff"], ["TACOS", "#7dff6a"], ["24/7", "#ff9a3a"], ["DINER", "#ff4f8a"]];
  let n = 0;
  for (const s of [-1, 1]) for (let z = 50; z > -240; n++) {
    const d = 9 + hash(n * 3.3) * 7, hgt = 7 + hash(n * 7.1) * (s > 0 ? 16 : 22), dep = 10;
    if (s > 0 && z < -6 && z - d < -6 && z > -20) { z = -20; continue; } // gap for the store (built below)
    const colr = ["#2b2140", "#3a2448", "#1f2a44", "#40263a"][n % 4];
    const m = new THREE.MeshStandardMaterial({ color: colr, roughness: 0.8, emissive: "#ffffff", emissiveMap: winTex[n % 3], emissiveIntensity: 0.9 });
    const b = mesh(new THREE.BoxGeometry(dep, hgt, d - 0.6), m, false); b.position.set(SX + s * (9 + dep / 2), hgt / 2, z - d / 2); STREET.add(b);
    const trim = mesh(new THREE.BoxGeometry(dep + 0.3, 0.3, d - 0.3), mat(colr, { roughness: 0.6 }), false); trim.position.set(b.position.x, hgt, b.position.z); STREET.add(trim);
    if (hash(n * 1.7) > 0.35) { const [txt, col] = signs[n % signs.length]; const sg = neonSign(txt, col, 4, 1.2); sg.position.set(SX + s * 8.95, 3.6 + hash(n) * 2, z - d / 2); sg.rotation.y = -s * PI / 2; STREET.add(sg); }
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, d - 0.8), new THREE.MeshBasicMaterial({ color: n % 2 ? "#ff4fd8" : "#36e2ff", toneMapped: false })); stripe.position.set(SX + s * 8.98, 2.4, z - d / 2); STREET.add(stripe);
    z -= d;
  }
  // palms + streetlights
  const trunkTex = canvasTex(64, 512, (g, w, h) => { g.fillStyle = "#7a5634"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 18) { g.fillStyle = "#4e331d"; g.fillRect(0, y, w, 5); } });
  const trunkG = sweep(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.25, 3, 0), V(0.7, 6.5, 0)]), 20, 10, (t) => { const r = 0.24 - 0.09 * t; return [r, r]; });
  const trunkM = mat("#ffffff", { map: trunkTex, roughness: 0.9 });
  const frondG = sweep(new THREE.CubicBezierCurve3(V(0, 0, 0), V(1.0, 0.9, 0), V(2.2, 0.5, 0), V(3.0, -1.0, 0)), 18, 6, (t) => [0.02, 0.05 + 0.42 * S(PI * Math.min(1, t * 1.1))]);
  const frondM = mat("#2f8a4a", { roughness: 0.6, side: THREE.DoubleSide, sheen: 0.4, sheenColor: new THREE.Color("#9affc0") });
  const poleM = mat("#3a3346", { roughness: 0.4, metalness: 0.6 }), lampM = new THREE.MeshBasicMaterial({ color: "#ffe0a8", toneMapped: false });
  for (const s of [-1, 1]) for (let z = 40, i = 0; z > -230; z -= 14, i++) {
    const p = new THREE.Group(); p.position.set(SX + s * 8.0, 0.18, z + (s > 0 ? 7 : 0)); p.rotation.y = hash(i * 5 + s) * PI * 2; STREET.add(p);
    const tr = mesh(trunkG, trunkM); p.add(tr);
    for (let k = 0; k < 9; k++) { const f = mesh(frondG, frondM); f.position.set(0.7, 6.5, 0); f.rotation.set(hash(k + i) * 0.3, (k / 9) * PI * 2, 0); f.scale.setScalar(0.9 + hash(k * 3 + i) * 0.3); p.add(f); }
    if (i % 2 === 0) {
      const sl = new THREE.Group(); sl.position.set(SX + s * 6.6, 0.18, z - 4); STREET.add(sl);
      const pole = mesh(new THREE.CylinderGeometry(0.08, 0.11, 6, 10), poleM); pole.position.y = 3; sl.add(pole);
      const arm = mesh(new THREE.BoxGeometry(1.4, 0.1, 0.1), poleM); arm.position.set(-s * 0.65, 6, 0); sl.add(arm);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), lampM); lamp.scale.y = 0.5; lamp.position.set(-s * 1.3, 5.9, 0); sl.add(lamp);
    }
  }
  // ramp (at the end of the chase)
  const rs = new THREE.Shape(); rs.moveTo(0, 0); rs.lineTo(4, 0); rs.lineTo(4, 1.2); rs.lineTo(0, 0);
  const ramp = mesh(new THREE.ExtrudeGeometry(rs, { depth: 3.4, bevelEnabled: false }), mat("#c9a04a", { roughness: 0.7 }));
  ramp.rotation.y = -PI / 2; ramp.position.set(SX - 2.5 - 1.7, 0, -4); STREET.add(ramp);
  const stripeR = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.25), new THREE.MeshBasicMaterial({ color: "#ff3a3a" })); stripeR.position.set(SX - 2.5, 1.0, -0.6); stripeR.rotation.x = -PI / 2 + 0.29; STREET.add(stripeR);
}
/* store front (right side, z -6..-20) */
const STORE_Z = -13;
let keypadScreen;
const kpCanvas = document.createElement("canvas"); kpCanvas.width = 256; kpCanvas.height = 160; const kpCtx = kpCanvas.getContext("2d"); const kpTex = new THREE.CanvasTexture(kpCanvas); kpTex.colorSpace = THREE.SRGBColorSpace;
{
  const b = mesh(new THREE.BoxGeometry(10, 9, 14), new THREE.MeshStandardMaterial({ color: "#241c38", roughness: 0.7 }), false); b.position.set(SX + 14, 4.5, STORE_Z); STREET.add(b);
  const glass = mesh(new THREE.BoxGeometry(0.1, 2.6, 10), mat("#7fd6ff", { roughness: 0.05, transmission: 0, transparent: true, opacity: 0.35, emissive: "#3a7bff", emissiveIntensity: 0.4 }), false); glass.position.set(SX + 8.97, 1.5, STORE_Z); STREET.add(glass);
  const door = mesh(new THREE.BoxGeometry(0.12, 2.5, 1.6), mat("#4bd2ff", { roughness: 0.1, transparent: true, opacity: 0.5, emissive: "#38a8ff", emissiveIntensity: 0.7 }), false); door.position.set(SX + 8.95, 1.45, STORE_Z + 1.0); STREET.add(door);
  const sg = neonSign("ELECTRO MART", "#36e2ff", 7, 1.3, 120); sg.position.set(SX + 8.9, 4.0, STORE_Z); sg.rotation.y = -PI / 2; STREET.add(sg);
  const sale = neonSign("SOLD OUT", "#ff3a6a", 3.4, 0.9, 150); sale.position.set(SX + 8.88, 2.2, STORE_Z - 3); sale.rotation.y = -PI / 2; STREET.add(sale);
  const kp = mesh(rbox(0.12, 0.5, 0.36, 0.03), mat("#2a2a33", { roughness: 0.3, metalness: 0.5 })); kp.position.set(SX + 8.94, 1.45, STORE_Z + 2.2); STREET.add(kp);
  keypadScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.19), new THREE.MeshBasicMaterial({ map: kpTex, toneMapped: false })); keypadScreen.position.set(SX + 8.87, 1.56, STORE_Z + 2.2); keypadScreen.rotation.y = -PI / 2; STREET.add(keypadScreen);
}
function drawKeypad(ts) {
  const g = kpCtx, p = Math.min(99, Math.floor(seg(ts, 10.3, 13.1) * 99)), ok = ts > 13.3;
  g.fillStyle = ok ? "#0d3a1a" : "#1a0d0d"; g.fillRect(0, 0, 256, 160); g.fillStyle = ok ? "#5dff8a" : "#ff4a4a"; g.font = "900 40px Inter"; g.textAlign = "center";
  g.fillText(ok ? "OPEN" : `${p}%`, 128, 95); kpTex.needsUpdate = true;
}

/* ---------- STORE INTERIOR (x = -100) ---------- */
const INSIDE = new THREE.Group(); scene.add(INSIDE);
const IX = -100;
const lasers = [];
{
  const tiles = canvasTex(512, 512, (g, w) => { g.fillStyle = "#e8e4f0"; g.fillRect(0, 0, w, w); g.strokeStyle = "#b9b2c8"; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, w); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(3, 6);
  const fl = mesh(new THREE.PlaneGeometry(8, 16), mat("#ffffff", { map: tiles, roughness: 0.25, clearcoat: 0.8 }), false); fl.rotation.x = -PI / 2; fl.position.set(IX, 0, 0); INSIDE.add(fl);
  const wallM = mat("#3a2d55", { roughness: 0.9 });
  for (const s of [-1, 1]) { const w = mesh(new THREE.BoxGeometry(0.2, 5, 16), wallM, false); w.position.set(IX + s * 4, 2.5, 0); INSIDE.add(w); }
  const back = mesh(new THREE.BoxGeometry(8, 5, 0.2), wallM, false); back.position.set(IX, 2.5, -8); INSIDE.add(back);
  const ceil = mesh(new THREE.BoxGeometry(8, 0.2, 16), mat("#221a33"), false); ceil.position.set(IX, 5, 0); INSIDE.add(ceil);
  for (let z = -6; z <= 6; z += 3) { const l = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.05, 0.4), new THREE.MeshBasicMaterial({ color: "#f4f0ff", toneMapped: false })); l.position.set(IX, 4.88, z); INSIDE.add(l); }
  // shelves with colourful product boxes
  const cols = ["#ff4f7b", "#36e2ff", "#ffd23a", "#7dff6a", "#a37bff", "#ff9a3a"];
  for (const s of [-1, 1]) for (let z = -7; z <= 6; z += 2.6) {
    const sh = mesh(new THREE.BoxGeometry(0.8, 2.6, 2.4), mat("#2a2238", { roughness: 0.7 })); sh.position.set(IX + s * 3.5, 1.3, z); INSIDE.add(sh);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const bx = mesh(new THREE.BoxGeometry(0.5, 0.55, 0.45), mat(cols[(((r * 4 + k + (z | 0)) % 6) + 6) % 6], { roughness: 0.5 }), false); bx.position.set(IX + s * 3.25, 0.55 + r * 0.8, z - 0.85 + k * 0.57); INSIDE.add(bx); }
  }
  // pedestal + spotlight cone
  const ped = mesh(new THREE.CylinderGeometry(0.55, 0.65, 1.1, 32), mat("#f2eefa", { roughness: 0.2, clearcoat: 1 })); ped.position.set(IX + 0.9, 0.55, 3.0); INSIDE.add(ped);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.02, 8, 48), new THREE.MeshBasicMaterial({ color: "#36e2ff", toneMapped: false })); ring.rotation.x = PI / 2; ring.position.set(IX + 0.9, 1.1, 3.0); INSIDE.add(ring);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.8, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#bfefff", transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })); cone.position.set(IX + 0.9, 3.0, 3.0); INSIDE.add(cone);
  const sg = neonSign("LAST ONE!", "#ff4fd8", 2.6, 0.8, 150); sg.position.set(IX + 0.9, 3.6, -7.85); INSIDE.add(sg);
  // lasers across the aisle
  for (const [z, y, a] of [[-3.0, 0.55, 0], [-3.0, 1.6, 0.12], [-1.2, 1.05, -0.1], [0.4, 0.5, 0.05], [0.4, 1.9, 0], [1.8, 1.25, 0.15]]) {
    const gp = new THREE.Group(); gp.position.set(IX, y, z); gp.rotation.z = a; INSIDE.add(gp);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 6.6, 6), new THREE.MeshBasicMaterial({ color: "#ff2030", toneMapped: false })); core.rotation.z = PI / 2; gp.add(core);
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.6, 8), new THREE.MeshBasicMaterial({ color: "#ff2030", transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false })); glow.rotation.z = PI / 2; gp.add(glow);
    lasers.push({ gp, core, glow, z, y });
  }
}

/* ---------- cardboard console box ---------- */
function makeBox() {
  const g = new THREE.Group(), w = 0.72, h = 0.46, d = 0.3, t = 0.015;
  const card = mat("#c79a5c", { roughness: 0.9 }), inner = mat("#5c4128", { roughness: 1 });
  const art = canvasTex(512, 330, (c, cw, ch) => {
    const gr = c.createLinearGradient(0, 0, cw, ch); gr.addColorStop(0, "#14143a"); gr.addColorStop(1, "#3a1460"); c.fillStyle = gr; c.fillRect(0, 0, cw, ch);
    c.fillStyle = "#f4f4ff"; c.beginPath(); c.roundRect(150, 110, 210, 150, 24); c.fill(); c.fillStyle = "#14143a"; c.fillRect(178, 140, 154, 18); c.fillStyle = "#36e2ff"; c.fillRect(178, 230, 154, 6);
    c.fillStyle = "#fff"; c.font = "900 46px Inter"; c.textAlign = "center"; c.fillText("NEXT-GEN", cw / 2, 60); c.fillStyle = "#ffd23a"; c.font = "900 30px Inter"; c.fillText("CONSOLE  8K", cw / 2, 96); c.fillStyle = "#ff4f7b"; c.font = "900 26px Inter"; c.fillText("LIMITED EDITION", cw / 2, 305);
  });
  const front = mesh(new THREE.BoxGeometry(w, h, t), [card, card, card, card, mat("#ffffff", { map: art, roughness: 0.6 }), inner]); front.position.set(0, h / 2, d / 2); g.add(front);
  const backW = mesh(new THREE.BoxGeometry(w, h, t), [card, card, card, card, inner, card]); backW.position.set(0, h / 2, -d / 2); g.add(backW);
  for (const s of [-1, 1]) { const sd = mesh(new THREE.BoxGeometry(t, h, d), [s > 0 ? card : inner, s > 0 ? inner : card, card, card, card, card]); sd.position.set(s * w / 2, h / 2, 0); g.add(sd); }
  const bot = mesh(new THREE.BoxGeometry(w, t, d), inner); bot.position.y = t / 2; g.add(bot);
  const sticker = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.14), new THREE.MeshBasicMaterial({ map: canvasTex(512, 170, (c, cw, ch) => { c.fillStyle = "#ffe14a"; c.fillRect(0, 0, cw, ch); c.fillStyle = "#c00"; c.font = "900 64px Inter"; c.textAlign = "center"; c.fillText("DEMO UNIT", cw / 2, 78); c.font = "900 44px Inter"; c.fillText("EMPTY BOX", cw / 2, 140); }) }));
  sticker.rotation.x = -PI / 2; sticker.position.y = t + 0.003; g.add(sticker);
  const flaps = [];
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(0, h, s * d / 2); g.add(piv); const f = mesh(new THREE.BoxGeometry(w, t, d / 2), card); f.position.z = -s * d / 4; piv.add(f); flaps.push({ piv, s }); }
  g.userData.flaps = flaps;
  return g;
}
const BOX = makeBox(); scene.add(BOX);
function setFlaps(k) { BOX.userData.flaps.forEach(({ piv, s }) => (piv.rotation.x = s * lerp(0, 2.3, k))); }

/* ---------- cars ---------- */
function makeCar(body, accent, police = false) {
  const car = new THREE.Group(), bm = mat(body, { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05, metalness: 0.3 });
  const am = mat(accent, { roughness: 0.3, clearcoat: 1, metalness: 0.4 });
  const chrome = mat("#e8e8f2", { roughness: 0.08, metalness: 1 }), dark = mat("#141218", { roughness: 0.7 });
  const add = (geo, m, x, y, z) => { const o = mesh(geo, m); o.position.set(x, y, z); car.add(o); return o; };
  for (const s of [-1, 1]) { add(rbox(0.32, 0.78, 5.0, 0.15), bm, s * 1.24, 0.86, 0); add(rbox(0.06, 0.08, 4.6, 0.03), am, s * 1.41, 1.0, 0); }
  add(rbox(2.8, 0.72, 1.5, 0.25), bm, 0, 0.84, 1.85); add(rbox(2.8, 0.78, 1.3, 0.25), bm, 0, 0.86, -1.95);
  add(new THREE.BoxGeometry(2.3, 0.1, 3.6), dark, 0, 0.5, -0.1);
  add(rbox(2.84, 0.16, 0.5, 0.06), chrome, 0, 0.55, 2.55); add(rbox(2.84, 0.16, 0.4, 0.06), chrome, 0, 0.55, -2.55);
  const seatM = mat(police ? "#222" : "#f4ecd8", { roughness: 0.6, sheen: 0.5 });
  for (const [x, z, wdt] of [[-0.6, 0.15, 1.0], [0.6, 0.15, 1.0], [0, -1.35, 2.1]]) { add(rbox(wdt, 0.36, 0.95, 0.12), seatM, x, 0.72, z); add(rbox(wdt, 0.9, 0.28, 0.12), seatM, x, 1.15, z - 0.48); }
  // windshield
  const frame = add(rbox(2.5, 0.06, 0.06, 0.02), chrome, 0, 1.75, 1.0);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 0.6), new THREE.MeshPhysicalMaterial({ color: "#bfe8ff", roughness: 0.05, transparent: true, opacity: 0.25, side: THREE.DoubleSide })); glass.position.set(0, 1.45, 1.08); glass.rotation.x = -0.35; car.add(glass);
  car.userData.shield = [frame, glass];
  for (const s of [-1, 1]) { const post = add(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 8), chrome, s * 1.22, 1.45, 1.08); post.rotation.x = -0.35; car.userData.shield.push(post); }
  // steering wheel
  const wheelS = mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 24), dark); wheelS.position.set(-0.6, 1.3, 0.85); wheelS.rotation.x = -0.6; car.add(wheelS); car.userData.steer = wheelS;
  // lights
  const hl = new THREE.MeshBasicMaterial({ color: "#fff6d8", toneMapped: false }), tl = new THREE.MeshBasicMaterial({ color: "#ff1a3a", toneMapped: false });
  for (const s of [-1, 1]) { const h_ = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), hl); h_.position.set(s * 0.95, 0.9, 2.61); car.add(h_); const t_ = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.12), tl); t_.position.set(s * 0.9, 0.95, -2.61); t_.rotation.y = PI; car.add(t_); }
  // wheels
  car.userData.wheels = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const wg = new THREE.Group(); wg.position.set(sx * 1.25, 0.46, sz * 1.6); car.add(wg);
    const tire = mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.38, 28), mat("#111114", { roughness: 0.85 })); tire.rotation.z = PI / 2; wg.add(tire);
    const rim = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.4, 16), chrome); rim.rotation.z = PI / 2; wg.add(rim);
    for (let k = 0; k < 5; k++) { const sp = mesh(new THREE.BoxGeometry(0.42, 0.06, 0.06), mat(accent, { metalness: 0.6, roughness: 0.3 })); sp.rotation.x = (k / 5) * PI; sp.position.x = sx * 0.05; wg.add(sp); }
    car.userData.wheels.push(wg);
  }
  if (police) {
    const bar = add(rbox(1.6, 0.16, 0.36, 0.06), dark, 0, 1.95, -0.2);
    const posts = add(new THREE.BoxGeometry(2.4, 0.08, 0.1), chrome, 0, 1.85, -0.2);
    const red = new THREE.Mesh(rbox(0.7, 0.18, 0.34, 0.06), new THREE.MeshBasicMaterial({ color: "#ff2030", toneMapped: false })); red.position.set(-0.42, 2.05, -0.2); car.add(red);
    const blue = new THREE.Mesh(rbox(0.7, 0.18, 0.34, 0.06), new THREE.MeshBasicMaterial({ color: "#2060ff", toneMapped: false })); blue.position.set(0.42, 2.05, -0.2); car.add(blue);
    car.userData.lights = { red, blue };
    const doorTex = canvasTex(512, 160, (c, cw, ch) => { c.fillStyle = "#f4f4f8"; c.fillRect(0, 0, cw, ch); c.fillStyle = "#16163a"; c.font = "900 84px Inter"; c.textAlign = "center"; c.fillText("FRUIT PD", cw / 2, 110); });
    for (const s of [-1, 1]) { const dp = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshBasicMaterial({ map: doorTex })); dp.position.set(s * 1.41, 0.85, 0); dp.rotation.y = s * PI / 2; car.add(dp); }
  }
  return car;
}
const CAR = makeCar("#ff2e88", "#36e2ff"); scene.add(CAR);
const COPS = [makeCar("#16163a", "#f4f4f8", true), makeCar("#16163a", "#f4f4f8", true)]; COPS.forEach((c) => scene.add(c));
const copLights = [new THREE.PointLight("#ff2030", 0, 14, 1.4), new THREE.PointLight("#2060ff", 0, 14, 1.4)]; copLights.forEach((l) => scene.add(l));
const alarm = new THREE.PointLight("#ff1020", 0, 18, 1.2); alarm.position.set(IX, 4, 0); scene.add(alarm);
const storeLight = new THREE.PointLight("#36e2ff", 0, 12, 1.5); storeLight.position.set(SX + 7, 2.5, STORE_Z + 1); scene.add(storeLight);
const insideLight = new THREE.PointLight("#f4f0ff", 0, 20, 1.0); insideLight.position.set(IX, 4.3, 0); scene.add(insideLight);
const pedLight = new THREE.SpotLight("#bfefff", 0, 8, 0.4, 0.5); pedLight.position.set(IX + 0.9, 4.8, 3.0); pedLight.target.position.set(IX + 0.9, 1.1, 3.0); scene.add(pedLight, pedLight.target);

/* ---------- whiteboard in the HQ ---------- */
{
  const t = canvasTex(1024, 640, (g, w, h) => {
    g.fillStyle = "#f6f6f2"; g.fillRect(0, 0, w, h); g.strokeStyle = "#9aa"; g.lineWidth = 16; g.strokeRect(0, 0, w, h);
    g.fillStyle = "#d0202a"; g.font = "900 60px Inter"; g.textAlign = "center"; g.fillText("THE SECRET RECIPE", w / 2, 90);
    g.strokeStyle = "#1a3a9a"; g.lineWidth = 8; g.beginPath(); g.moveTo(130, 160); g.lineTo(330, 160); g.lineTo(300, 380); g.lineTo(160, 380); g.closePath(); g.stroke();
    g.fillStyle = "#ff7aa0"; g.fillRect(170, 250, 125, 120); g.fillStyle = "#1a3a9a"; g.font = "800 34px Inter"; g.fillText("JUICE BAR", 230, 430); g.fillText("$$$", 230, 480);
    g.textAlign = "left"; g.fillStyle = "#222"; g.font = "800 40px Inter"; g.fillText("1. SNEAK IN", 450, 200); g.fillText("2. GRAB RECIPE", 450, 260); g.fillText("3. GET RICH", 450, 320);
    g.fillStyle = "#d0202a"; g.font = "900 34px Inter"; g.fillText("NO CAMERAS", 470, 430); g.fillText("NO GUARDS", 470, 480); g.fillText("EASY!", 470, 530);
  });
  const wb = new THREE.Group(); wb.position.set(-1.7, 0, -0.9); wb.rotation.y = 0.75; scene.add(wb);
  const board = mesh(new THREE.BoxGeometry(2.3, 1.45, 0.06), [mat("#ccc"), mat("#ccc"), mat("#ccc"), mat("#ccc"), mat("#ffffff", { map: t, roughness: 0.3 }), mat("#ccc")]); board.position.y = 1.75; wb.add(board);
  for (const s of [-1, 1]) { const lg = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8), mat("#888", { metalness: 0.8, roughness: 0.3 })); lg.position.set(s * 0.95, 0.55, 0); wb.add(lg); }
}

/* ---------- character placement ---------- */
function placeIn(c, parent, x, y, z, ry) { if (c.root.parent !== parent) parent.add(c.root); c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); }
function standLegs(c, spread = 1) { c.legs.forEach((L) => { L.foot.set(L.s * c.o.footX * spread, 0, 0.02); L.pitch = 0; }); }
function sitLegs(c) { c.hips.position.y = 0.47; c.legs.forEach((L) => { L.foot.set(L.s * 0.26, 0, 0.42); L.pitch = 0; }); }
function runLegs(c, u, amp = 1) { const ph = u * PI * 2 * 2.4; c.legs.forEach((L, i) => { const q = ph + i * PI; L.foot.set(L.s * c.o.footX * 0.75, Math.max(0, S(q)) * 0.2 * amp, 0.3 * C(q) * amp); L.pitch = -0.4 * S(q) * amp; }); return ph; }
function arms(c, l, r, pl = V(-0.8, -0.5, -0.4), pr = V(0.8, -0.5, -0.4)) { c.arms[0].target.copy(l); c.arms[1].target.copy(r); c.arms[0].pole.copy(pl); c.arms[1].pole.copy(pr); }
const fistW = (c, i) => c.root.localToWorld(c.arms[i].T.clone());

/* ---------- scene switching / lights ---------- */
const HQ_LIGHTS = { key: key.position.clone() };
function setScene(where, focus) {
  const street = where === "street", inside = where === "inside", hq = where === "hq";
  SKY.visible = street; SUN.visible = street; STREET.visible = street; INSIDE.visible = inside; CAR.visible = street; COPS.forEach((c) => (c.visible = false));
  scene.fog.color.set(street ? "#3a1747" : inside ? "#2a2040" : "#1a1622"); scene.fog.near = street ? 25 : 9; scene.fog.far = street ? 140 : 22;
  scene.background.set(street ? "#3a1747" : inside ? "#1c1630" : "#1a1622");
  if (hq) { key.position.copy(HQ_LIGHTS.key); key.target.position.set(0, 0, 0); key.intensity = 2.6; key.color.set("#fff1e0"); rimA.position.set(-3.5, 3.2, -3); rimB.position.set(3.5, 3.2, -3); rimA.target.position.set(0, 1, 0); rimB.target.position.set(0, 1, 0); }
  else {
    key.position.copy(focus).add(street ? V(-6, 14, -16) : V(-3, 8, 5)); key.target.position.copy(focus); key.intensity = street ? 2.2 : 1.6; key.color.set(street ? "#ffb070" : "#f4f0ff");
    rimA.position.copy(focus).add(V(-3.5, 3.2, -3)); rimB.position.copy(focus).add(V(3.5, 3.2, -3)); rimA.target.position.copy(focus).add(V(0, 1, 0)); rimB.target.position.copy(focus).add(V(0, 1, 0));
  }
  key.target.updateMatrixWorld();
  const sc = street ? 9 : 4; key.shadow.camera.left = -sc; key.shadow.camera.right = sc; key.shadow.camera.top = sc + 1; key.shadow.camera.bottom = -sc; key.shadow.camera.updateProjectionMatrix();
  storeLight.intensity = street ? 10 : 0; insideLight.intensity = inside ? 18 : 0; pedLight.intensity = inside ? 40 : 0; tvGlow.intensity = 0;
}

function drawStar(g, x, y, r, filled) {
  g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = -PI / 2 + (i / 10) * PI * 2; i ? g.lineTo(x + C(a) * rr, y + S(a) * rr) : g.moveTo(x + C(a) * rr, y + S(a) * rr); } g.closePath();
  g.lineWidth = r * 0.22; g.strokeStyle = "#0b0912"; g.stroke(); g.fillStyle = filled ? "#ffe14a" : "rgba(255,255,255,0.18)"; g.fill();
}
const VO = {"sb": [{"t0": 4.3, "env": [0.17, 0.41, 0.12, 0.05, 0.63, 1, 0.74, 0.19, 0.21, 0.38, 0.68, 0.62, 0.4, 0.41, 0.32, 0.07, 0.06, 0.1, 0.59, 0.73, 0.7, 0.41, 0.27, 0.4, 0.69, 0.88, 0.67, 0.2, 0.04, 0.17, 0.16, 0.25, 0.66, 0.5, 0.4, 0.18, 0.03, 0.0, 0.0], "wav": "vo17_sb.wav"}, {"t0": 14.2, "env": [0.25, 0.21, 0.41, 1, 1, 1, 0.56, 0.0, 0.62, 0.95, 0.18, 0.24, 0.32, 0.61, 0.68, 0.56, 0.46, 0.37, 0.26, 0.22, 0.15, 0.08, 0.02], "wav": "vo17_sb_1.wav"}, {"t0": 23.4, "env": [0.72, 0.92, 0.88, 0.9, 1, 1, 0.88, 0.59, 0.99, 1, 0.83, 0.69, 0.7, 0.86, 1, 1, 0.91, 0.45, 0.11, 0.03, 0.38, 0.4, 0.56, 1, 1, 0.92, 0.8, 0.56, 0.5, 0.18, 1, 0.94, 0.79, 0.73, 0.78, 0.56, 0.58, 0.61, 0.46, 0.36, 0.37, 0.28, 0.51, 0.42, 0.33], "wav": "vo17_sb_2.wav"}], "pa": [{"t0": 6.6, "env": [0.28, 0.74, 0.38, 0.31, 0.76, 0.92, 1, 1, 1, 1, 1, 1, 0.37, 0.65, 0.58, 0.35, 0.28, 0.42, 0.42, 0.26, 0.3, 0.25, 0.39, 0.54, 0.59, 0.47, 0.37, 0.33, 0.2, 0.02, 0.07, 0.06], "wav": "vo17_pa.wav"}], "bn": [{"t0": 9.0, "env": [0.2, 0.52, 0.5, 0.09, 0.4, 1, 1, 0.96, 0.92, 0.35, 0.43, 0.8, 0.7, 0.72, 0.8, 0.68, 0.54, 0.23, 0.11, 0.12, 0.19, 0.38, 0.37, 0.33, 0.3, 0.16, 0.1, 0.12, 0.38, 0.37, 0.26, 0.15, 0.09, 0.03, 0.02], "wav": "vo17_bn.wav"}, {"t0": 26.0, "env": [0.2, 0.46, 0.7, 1, 0.97, 0.84, 0.81, 0.85, 1, 1, 1, 1, 0.84, 0.68, 0.58, 0.37, 0.22, 0.25, 0.21, 0.09, 0.02, 0.05, 0.04], "wav": "vo17_bn_1.wav"}], "auc": [{"t0": 20.4, "env": [0.27, 0.32, 0.43, 1, 0.84, 0.88, 0.87, 0.82, 0.72, 0.52, 0.64, 0.66, 0.53, 0.39, 0.28, 0.18, 0.3, 0.83, 0.82, 0.84, 0.7, 0.68, 0.49, 0.64, 0.68, 0.95, 0.88, 0.86, 0.48, 0.83, 0.63, 0.77, 0.64, 0.57, 0.56, 0.33, 0.44, 0.36, 0.26, 0.28, 0.12, 0.12, 0.07, 0.05, 0.01], "wav": "vo17_auc.wav"}]};
/* ================= shared FX (from EP3): neon bloom, voice envelopes, arm helper =================
/* ---------- neon glow (bloom) — reusable visual upgrade ---------- */
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
const BLOOM = params.get("bloom") !== "0";
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W * SCALE, H * SCALE, { type: THREE.HalfFloatType, samples: 4 }));
composer.setPixelRatio(1); composer.setSize(W * SCALE, H * SCALE);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(W * SCALE / 2, H * SCALE / 2), 0.8, 0.4, 2.2); composer.addPass(bloomPass);
// depth of field (EP8 upgrade): a shot sets DOF.focus (distance in m, 0 = off), DOF.aperture, DOF.maxblur before present()
const DOF = { focus: 0, aperture: 0.02, maxblur: 0.01 };
const bokehPass = new BokehPass(scene, camera, { focus: 5, aperture: 0.02, maxblur: 0.01 }); bokehPass.enabled = false; composer.addPass(bokehPass);
composer.addPass(new OutputPass());
function setArmWorld(c, i, wp, pole) { c.root.updateMatrixWorld(true); c.arms[i].target.copy(c.torso.worldToLocal(wp.clone())); if (pole) c.arms[i].pole.copy(pole); }
const voLines = (who) => { const v = VO[who]; return !v ? [] : Array.isArray(v) ? v : [v]; };
const voAt = (who, ts) => voLines(who).find((v) => ts >= v.t0 && ts < v.t0 + v.env.length / 30);
function talk(who, ts) { const v = voAt(who, ts); return v ? v.env[Math.floor((ts - v.t0) * 30)] || 0 : 0; }
const speaking = (who, ts) => !!voAt(who, ts);
// make neon (unlit, non-tone-mapped) materials HDR-bright so only they cross the bloom threshold; call once after building the sets
function boostNeon(skip = []) { if (!BLOOM) return; const seen = new Set(); scene.traverse((o) => { const m = o.material; if (!m || Array.isArray(m) || seen.has(m)) return; seen.add(m); if (!(m.isMeshBasicMaterial && m.toneMapped === false && m.fog !== false)) return; for (let q = o; q; q = q.parent) if (skip.includes(q)) return; m.color.multiplyScalar(m.map ? 1.25 : 3.2); }); }
function present() {
  bokehPass.enabled = BLOOM && DOF.focus > 0;
  if (bokehPass.enabled) { const u = bokehPass.uniforms; u.focus.value = DOF.focus; u.aperture.value = DOF.aperture; u.maxblur.value = DOF.maxblur; }
  if (BLOOM) composer.render(); else renderer.render(scene, camera);
}
/* reaction sounds (EP9 upgrade): REACT[who][laugh|yes|whoa|ugh|huh] = {env, wav}; addReact(who, name, t0) adds one to VO so talk()/speaking() see it */
const REACT = {"sb": {"laugh": {"env": [0.87, 1, 1, 0.98, 0.35, 0.75, 1, 1, 0.99, 1, 0.83, 0.36, 0.65, 1, 1, 0.88, 0.74, 0.72, 0.59, 0.49, 0.54, 0.26], "wav": "react_sb_laugh.wav"}, "yes": {"env": [0.47, 1, 1, 1, 0.94, 0.85, 0.78, 0.68, 0.31, 0.29, 0.36, 0.28, 0.15], "wav": "react_sb_yes.wav"}, "whoa": {"env": [0.61, 1, 1, 1, 1, 1, 1, 1, 0.92, 0.83, 0.57, 0.47, 0.16], "wav": "react_sb_whoa.wav"}, "ugh": {"env": [0.5, 0.77, 1, 1, 1, 1, 0.95, 0.53, 0.27, 0.34, 0.47, 0.42, 0.26, 0.06], "wav": "react_sb_ugh.wav"}, "huh": {"env": [0.46, 1, 1, 0.94, 0.94, 0.9, 0.73, 0.46, 0.4, 0.23, 0.08], "wav": "react_sb_huh.wav"}}, "bn": {"laugh": {"env": [0.65, 0.84, 1, 0.96, 0.95, 1, 1, 0.62, 0.3, 0.68, 1, 0.97, 0.7, 0.53, 0.28, 0.25, 0.12, 0.06, 0.04], "wav": "react_bn_laugh.wav"}, "yes": {"env": [0.56, 1, 1, 1, 1, 1, 1.0, 0.94, 0.96, 0.86, 0.41, 0.14, 0.12, 0.09], "wav": "react_bn_yes.wav"}, "whoa": {"env": [0.75, 1, 1, 1, 1, 1, 1.0, 1, 0.98, 0.64, 0.25, 0.16, 0.08], "wav": "react_bn_whoa.wav"}, "ugh": {"env": [0.27, 0.51, 0.69, 0.75, 0.27, 0.19, 0.7, 1, 1, 1, 0.99, 0.75, 0.6, 0.41, 0.13, 0.04, 0.03, 0.03], "wav": "react_bn_ugh.wav"}, "huh": {"env": [0.67, 1, 1, 1, 1, 1, 0.75, 0.44, 0.31, 0.11, 0.04, 0.03], "wav": "react_bn_huh.wav"}}, "pa": {"laugh": {"env": [0.68, 1, 0.88, 0.81, 0.85, 1, 1, 0.9, 0.76, 0.88, 1, 1, 1, 0.87, 0.85, 0.85, 0.78, 0.71, 0.58, 0.4], "wav": "react_pa_laugh.wav"}, "yes": {"env": [0.89, 1, 1, 1, 0.91, 0.91, 0.94, 1, 1, 1.0, 0.74, 0.55, 0.4, 0.08, 0.08, 0.08], "wav": "react_pa_yes.wav"}, "whoa": {"env": [0.87, 1, 1, 1, 0.95, 0.93, 0.91, 0.96, 0.91, 0.84, 0.62, 0.25, 0.23, 0.1, 0.1], "wav": "react_pa_whoa.wav"}, "ugh": {"env": [0.74, 1, 1, 0.94, 0.93, 0.99, 1, 0.9, 1, 0.74], "wav": "react_pa_ugh.wav"}, "huh": {"env": [0.5, 0.89, 1, 0.99, 0.84, 0.78, 0.66, 0.6, 0.56, 0.49, 0.36, 0.24], "wav": "react_pa_huh.wav"}}};
function addReact(who, name, t0) { const r = REACT[who][name]; VO[who] = [...voLines(who), { t0, env: r.env, wav: r.wav }]; }
/* ================= env kit (EP10 upgrade): reusable underground tunnel ================= */
// makeTunnel({len, r, beams}) -> {group, lanterns:[{pos, light}], update(ts, focus)}; tunnel runs from z=0 to z=-len (local), floor at y=0
function makeTunnel(o = {}) {
  const len = o.len || 30, R = o.r || 1.9, G = new THREE.Group();
  const dirt = canvasTex(512, 512, (g, w) => { g.fillStyle = "#5a3e2a"; g.fillRect(0, 0, w, w); for (let i = 0; i < 5000; i++) { const c = 40 + Math.random() * 60; g.fillStyle = `rgba(${c + 40},${c + 15},${c - 10},${0.25 + Math.random() * 0.4})`; const s = 1 + Math.random() * 5; g.fillRect(Math.random() * w, Math.random() * w, s, s); } for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(150,140,130,${0.3 + Math.random() * 0.4})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * w, 4 + Math.random() * 10, 3 + Math.random() * 7, Math.random() * 3, 0, PI * 2); g.fill(); } });
  dirt.wrapS = dirt.wrapT = THREE.RepeatWrapping; dirt.repeat.set(len / 3, 3);
  const segs = Math.round(len * 4), rad = 32, geo = new THREE.CylinderGeometry(R, R, len, rad, segs, true); geo.rotateX(PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(y, x); const n = 1 + 0.08 * noise1(a * 3 + z * 0.7) + 0.05 * noise1(a * 9 - z * 2.3) + 0.03 * noise1(z * 5 + a * 17); let nx = x * n, ny = y * n; if (ny < -R * 0.55) ny = -R * 0.55 + (ny + R * 0.55) * 0.15; p.setXYZ(i, nx, ny + R * 0.55, z - len / 2); }
  geo.computeVertexNormals();
  const tube = mesh(geo, mat("#ffffff", { map: dirt, roughness: 1, side: THREE.BackSide }), false); tube.receiveShadow = true; G.add(tube);
  const floor = mesh(new THREE.PlaneGeometry(R * 1.7, len), mat("#ffffff", { map: dirt, roughness: 1 }), false); floor.rotation.x = -PI / 2; floor.position.set(0, 0.02, -len / 2); G.add(floor);
  // end cap (the dig face)
  const cap = mesh(new THREE.CircleGeometry(R * 1.1, 24), mat("#ffffff", { map: dirt, roughness: 1 }), false); cap.position.set(0, R * 0.55, -len); G.add(cap);
  // wooden support frames + lanterns
  const wood = mat("#7a5232", { roughness: 0.85 }), lanterns = [];
  const every = o.beams || 3.2;
  for (let z = -1.5; z > -len + 1; z -= every) {
    for (const s of [-1, 1]) { const post = mesh(new THREE.BoxGeometry(0.16, R * 1.25, 0.16), wood); post.position.set(s * R * 0.78, R * 0.62, z); post.rotation.z = -s * 0.06; G.add(post); }
    const beam = mesh(new THREE.BoxGeometry(R * 1.8, 0.18, 0.18), wood); beam.position.set(0, R * 1.25, z); G.add(beam);
    const lan = new THREE.Group(); lan.position.set(R * 0.45, R * 1.12, z + 0.15); G.add(lan);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 10), new THREE.MeshBasicMaterial({ color: "#ffc070", toneMapped: false })); lan.add(glass);
    const capT = mesh(new THREE.ConeGeometry(0.1, 0.08, 10), mat("#2a2620")); capT.position.y = 0.12; lan.add(capT);
    lanterns.push({ obj: lan, glass, z });
  }
  // a few rocks + planks on the floor
  for (let i = 0; i < Math.floor(len / 2); i++) { const r = mesh(new THREE.DodecahedronGeometry(0.08 + hash(i * 3.3) * 0.12, 0), mat("#6a5a4a", { roughness: 1 })); r.position.set((hash(i) - 0.5) * R * 1.4, 0.06, -hash(i * 7.1) * len); G.add(r); }
  // 3 moving lights: put them at the lanterns nearest to the focus point
  const lights = [0, 1, 2].map(() => { const l = new THREE.PointLight("#ffb060", 0, 7, 1.4); scene.add(l); return l; });
  function update(ts, focus, on = true) {
    const lz = focus ? focus.z - G.position.z : 0;
    const near = lanterns.slice().sort((a, b) => Math.abs(a.z - lz) - Math.abs(b.z - lz)).slice(0, 3);
    lights.forEach((l, i) => { const L = near[i]; if (!on || !L) { l.intensity = 0; return; } L.obj.updateMatrixWorld(true); L.obj.getWorldPosition(l.position); l.position.y -= 0.15; l.intensity = 7 * (0.85 + 0.15 * noise1(ts * 7 + i * 13)); });
    lanterns.forEach((L, i) => L.obj.rotation.z = 0.08 * S(ts * 1.3 + i));
  }
  return { group: G, lanterns, update, R, len };
}

/* ================= snow kit (EP13 upgrade): falling snow, snowy ground, snowy pines, snowmen ================= */
// makeSnow({count, w, h}) -> {points, update(ts, center)}: deterministic flakes in a w x h x w box that follows `center`
function makeSnow(o = {}) {
  const N = o.count || 5000, Wd = o.w || 18, H = o.h || 9;
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 3); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const tex = canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.45, "rgba(255,255,255,0.8)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const m = new THREE.PointsMaterial({ size: o.size || 0.07, map: tex, transparent: true, depthWrite: false, opacity: o.opacity ?? 0.95, color: o.color || "#ffffff" });
  const points = new THREE.Points(geo, m); points.frustumCulled = false; scene.add(points);
  const fall = o.fall || 0.9;
  function update(ts, c) {
    for (let i = 0; i < N; i++) {
      const sp = fall * (0.6 + 0.8 * hash(i * 1.7)), ph = hash(i * 2.9) * 6.28;
      const x = (hash(i) - 0.5) * Wd + 0.35 * S(ts * (0.6 + hash(i * 4.1)) + ph), z = (hash(i * 3.3) - 0.5) * Wd + 0.3 * C(ts * 0.7 + ph);
      const y = H - ((hash(i * 5.7) * H + ts * sp) % H);
      pos[i * 3] = c.x + x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = c.z + z;
    }
    geo.attributes.position.needsUpdate = true;
  }
  return { points, update };
}
// snow ground: gently rolling white plane with sparkle-free soft material
function makeSnowGround(size = 80, seg_ = 120) {
  const geo = new THREE.PlaneGeometry(size, size, seg_, seg_); geo.rotateX(-PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const r = Math.hypot(x, z); p.setY(i, (0.12 * noise1(x * 0.35 + 3.1) * noise1(z * 0.31 + 7.7) + 0.05 * noise1(x * 1.7 + z * 1.3)) * Math.min(1, r / 6)); }
  geo.computeVertexNormals();
  const tex = canvasTex(256, 256, (g, w) => { g.fillStyle = "#eef4ff"; g.fillRect(0, 0, w, w); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${170 + hash(i) * 60},${190 + hash(i) * 50},255,${0.08 + 0.12 * hash(i * 3)})`; g.beginPath(); g.arc(hash(i * 5) * w, hash(i * 7) * w, 1 + 3 * hash(i * 9), 0, PI * 2); g.fill(); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(size / 4, size / 4);
  const g = mesh(geo, mat("#ffffff", { map: tex, roughness: 0.92 }), false); g.receiveShadow = true; return g;
}
// snowy pine: stacked cones with white caps
function makeSnowPine(h = 4) {
  const G = new THREE.Group(), green = mat("#1e4a3a", { roughness: 0.85 }), snowM = mat("#f4f8ff", { roughness: 0.9 });
  const trunk = mesh(new THREE.CylinderGeometry(0.12, 0.16, h * 0.25, 8), mat("#4a3020", { roughness: 0.9 })); trunk.position.y = h * 0.12; G.add(trunk);
  for (let i = 0; i < 4; i++) { const r = h * (0.36 - i * 0.07), y = h * (0.28 + i * 0.18); const c = mesh(new THREE.ConeGeometry(r, h * 0.34, 10), green); c.position.y = y + h * 0.17; G.add(c); const s = mesh(new THREE.ConeGeometry(r * 0.72, h * 0.16, 10), snowM); s.position.y = y + h * 0.27; G.add(s); }
  return G;
}
// snowman: 3 balls, coal eyes + buttons, stick arms, nose ("carrot" | "banana"), optional hat; returns {group, parts}
function makeSnowman(o = {}) {
  const G = new THREE.Group(), snowM = o.snowM || mat("#f6f9ff", { roughness: 0.9 }), coal = mat("#141418", { roughness: 0.6 });
  const s = o.scale || 1, rs = [0.5 * s, 0.36 * s, 0.26 * s]; let y = 0; const balls = [];
  rs.forEach((r, i) => { const b = mesh(new THREE.SphereGeometry(r, 24, 18), snowM); y += i ? r * 1.65 : r * 0.9; b.position.y = y; G.add(b); balls.push(b); y += i ? 0 : 0; if (i < 2) y += r * 0.3; });
  const head = balls[2], hy = head.position.y, hr = rs[2];
  for (const sx of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.03 * s, 8, 6), coal); e.position.set(sx * hr * 0.35, hy + hr * 0.25, hr * 0.9); G.add(e); }
  for (let i = 0; i < 5; i++) { const a = -0.5 + (i / 4); const m_ = mesh(new THREE.SphereGeometry(0.02 * s, 6, 4), coal); m_.position.set(Math.sin(a) * hr * 0.55, hy - hr * 0.35 - 0.05 * s * Math.cos(a * 2), hr * 0.85); G.add(m_); }
  const by = balls[1].position.y; for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(0.035 * s, 8, 6), coal); b.position.set(0, by + rs[1] * (0.5 - i * 0.45), rs[1] * 0.97); G.add(b); }
  let nose;
  if (o.nose === "banana") { nose = new THREE.Group(); const segs = 6; for (let i = 0; i < segs; i++) { const u = i / (segs - 1); const sp = mesh(new THREE.SphereGeometry(0.045 * s * (1 - 0.5 * Math.abs(u - 0.4)), 10, 8), mat("#ffd21a", { roughness: 0.5 })); sp.position.set(0.05 * s * Math.sin(u * 2.2), 0.06 * s * u * u, 0.05 * s * i); nose.add(sp); } const tip = mesh(new THREE.SphereGeometry(0.02 * s, 6, 4), mat("#5a3a10")); tip.position.set(0.05 * s * Math.sin(2.2), 0.06 * s, 0.05 * s * segs); nose.add(tip); }
  else { nose = mesh(new THREE.ConeGeometry(0.04 * s, 0.22 * s, 10), mat("#ff7a1a", { roughness: 0.6 })); nose.rotation.x = PI / 2; nose.position.z = 0.1 * s; }
  const ng = new THREE.Group(); ng.add(nose); if (o.nose === "banana") nose.scale.setScalar(o.noseScale || 2.0); ng.position.set(0, hy, hr * 0.92); G.add(ng);
  const stick = mat("#5a3a20", { roughness: 0.9 });
  for (const sx of [-1, 1]) { const a = mesh(new THREE.CylinderGeometry(0.015 * s, 0.02 * s, 0.6 * s, 6), stick); a.position.set(sx * (rs[1] + 0.22 * s), by + 0.12 * s, 0); a.rotation.z = sx * (1.0 + 0.25 * hash(sx + 3)); G.add(a); }
  if (o.hat) { const hm = mat("#1a1420", { roughness: 0.5 }); const brim = mesh(new THREE.CylinderGeometry(hr * 0.9, hr * 0.9, 0.03 * s, 20), hm); brim.position.y = hy + hr * 0.85; G.add(brim); const top = mesh(new THREE.CylinderGeometry(hr * 0.6, hr * 0.6, hr * 0.8, 20), hm); top.position.y = hy + hr * 1.25; G.add(top); }
  if (o.scarf) { const sc = mesh(new THREE.TorusGeometry(hr * 0.85, 0.05 * s, 8, 20), mat(o.scarf, { roughness: 0.8 })); sc.rotation.x = PI / 2; sc.position.y = hy - hr * 0.75; G.add(sc); }
  return { group: G, balls, nose: ng, height: hy + hr };
}

/* ================= underwater kit (EP16 upgrade): caustics, god rays, bubbles, drifting specks, seaweed, sand ================= */
// makeUnderwater({size, center}) -> {group, update(ts, camPos), causticLight, bubbleAt(list)}
function makeUnderwater(o = {}) {
  const G = new THREE.Group(), size = o.size || 60;
  // sand floor with ripples
  const sg = new THREE.PlaneGeometry(size, size, 160, 160); sg.rotateX(-PI / 2);
  const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.05 * S(x * 2.2 + 0.6 * S(z * 0.7)) + 0.25 * noise1(x * 0.15 + 2.3) * noise1(z * 0.13 + 5.1)); }
  sg.computeVertexNormals();
  const sandT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#d8c08a"; g.fillRect(0, 0, w, w); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${140 + hash(i) * 80},${120 + hash(i) * 70},${80 + hash(i) * 40},0.35)`; g.fillRect(hash(i * 3) * w, hash(i * 5) * w, 2, 2); } }); sandT.wrapS = sandT.wrapT = THREE.RepeatWrapping; sandT.repeat.set(size / 3, size / 3);
  const sand = mesh(sg, mat("#ffffff", { map: sandT, roughness: 0.95 }), false); sand.receiveShadow = true; G.add(sand);
  // caustics: a spotlight from above whose map is an animated caustic pattern (several pre-drawn frames)
  const CF = [];
  for (let f = 0; f < 8; f++) { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineCap = "round";
    for (let i = 0; i < 60; i++) { const cx = hash(i * 3.1) * 256, cy = hash(i * 7.3) * 256, r = 18 + 26 * hash(i * 1.7), ph = (f / 8) * PI * 2 + hash(i) * 6; g.lineWidth = 2 + 3 * hash(i * 9); g.beginPath(); for (let a = 0; a <= 24; a++) { const t = (a / 24) * PI * 2, rr = r * (1 + 0.25 * S(t * 3 + ph) + 0.15 * S(t * 5 - ph)); const x = cx + C(t) * rr, y = cy + S(t) * rr; a ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; CF.push(tx); }
  const causticLight = new THREE.SpotLight("#bff4ff", 0, 40, 0.9, 0.6, 1.0); causticLight.map = CF[0]; causticLight.castShadow = false; scene.add(causticLight, causticLight.target);
  // god rays: additive cones from above
  const rayM = new THREE.MeshBasicMaterial({ color: "#a8e8ff", transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const rays = []; for (let i = 0; i < 7; i++) { const r = mesh(new THREE.CylinderGeometry(0.2, 1.4 + hash(i) * 1.2, 16, 16, 1, true), rayM, false); r.castShadow = false; r.position.set((hash(i * 3) - 0.5) * 18, 8, (hash(i * 5) - 0.5) * 14 - 3); r.rotation.z = (hash(i * 7) - 0.5) * 0.35; G.add(r); rays.push(r); }
  // seaweed: segmented swaying strips
  const weeds = [], wm = mat("#2a8a4a", { roughness: 0.6, side: THREE.DoubleSide });
  for (let i = 0; i < (o.weeds || 36); i++) { const h = 1.2 + 2.2 * hash(i * 4.4), geo = new THREE.PlaneGeometry(0.22, h, 1, 10); geo.translate(0, h / 2, 0); const w_ = mesh(geo, wm, false); const a = hash(i * 2.2) * PI * 2, rr = 3 + 12 * hash(i * 6.1); w_.position.set(C(a) * rr, 0, S(a) * rr - 2); w_.rotation.y = hash(i) * PI; w_.userData.base = geo.attributes.position.array.slice(); w_.userData.ph = hash(i * 8) * 6; G.add(w_); weeds.push(w_); }
  // rocks
  for (let i = 0; i < 18; i++) { const r = mesh(new THREE.DodecahedronGeometry(0.3 + 0.9 * hash(i * 3.3), 1), mat("#6a6a7a", { roughness: 0.9 })); const a = hash(i * 9.1) * PI * 2, rr = 5 + 14 * hash(i * 2.9); r.position.set(C(a) * rr, 0.1, S(a) * rr - 3); r.scale.y = 0.6; G.add(r); }
  // specks (marine snow) + bubbles (instanced)
  const NSP = 1500, spG = new THREE.BufferGeometry(), spP = new Float32Array(NSP * 3); spG.setAttribute("position", new THREE.BufferAttribute(spP, 3));
  const specks = new THREE.Points(spG, new THREE.PointsMaterial({ size: 0.02, color: "#e8fbff", transparent: true, opacity: 0.4, depthWrite: false })); specks.frustumCulled = false; scene.add(specks);
  const NB = 160, bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: "#e8ffff", roughness: 0.05, transparent: true, opacity: 0.45, clearcoat: 1 }), NB); bubbles.frustumCulled = false; scene.add(bubbles);
  const dmy = new THREE.Object3D();
  function update(ts, cam, sources = []) {
    causticLight.map = CF[Math.floor(ts * 8) % 8];
    rays.forEach((r, i) => (r.material.opacity = 0.05 + 0.025 * S(ts * 0.7 + i)));
    weeds.forEach((w_) => { const a = w_.geometry.attributes.position, b = w_.userData.base; for (let i = 0; i < a.count; i++) { const y = b[i * 3 + 1]; a.array[i * 3] = b[i * 3] + 0.18 * y * y * 0.12 * S(ts * 1.4 + w_.userData.ph + y * 0.8); a.array[i * 3 + 2] = b[i * 3 + 2] + 0.1 * y * S(ts * 1.1 + w_.userData.ph); } a.needsUpdate = true; });
    for (let i = 0; i < NSP; i++) { spP[i * 3] = cam.x + ((hash(i) * 14 + 0.3 * S(ts * 0.3 + i)) % 14) - 7; spP[i * 3 + 1] = ((hash(i * 3.7) * 8 + ts * 0.08 * (0.5 + hash(i * 2))) % 8); spP[i * 3 + 2] = cam.z + ((hash(i * 5.3) * 14 + 0.3 * C(ts * 0.25 + i)) % 14) - 7; }
    spG.attributes.position.needsUpdate = true;
    // bubbles rise from the given sources ({p: Vector3, rate}) + a few ambient columns
    let k = 0; const src = sources.length ? sources : [{ p: V(G.position.x, 0.2, -2), rate: 1 }];
    for (let i = 0; i < NB; i++) { const s = src[i % src.length], ph = hash(i * 1.3) * 3, life = 2.6, u = ((ts + ph) % life) / life; const r = 0.03 + 0.05 * hash(i * 4.1); dmy.position.set(s.p.x + 0.15 * S(ts * 3 + i) + (hash(i * 2) - 0.5) * 0.2, s.p.y + u * 6, s.p.z + 0.15 * C(ts * 2.6 + i)); dmy.scale.setScalar(r * (0.6 + 0.6 * u)); dmy.updateMatrix(); bubbles.setMatrixAt(k++, dmy.matrix); }
    bubbles.instanceMatrix.needsUpdate = true;
  }
  return { group: G, update, causticLight, rays, weeds, specks, bubbles };
}

/* ================= desert kit (EP19 upgrade): dunes, sky dome with sun, cacti, tumbleweeds, blowing sand, heat-haze strip ================= */
// makeDesert({size, flatR}) -> {group, update(ts, cam), sky, sun, cacti, weeds, heightAt(x,z)}  (flatR: flat circle around the set's centre)
function makeDesert(o = {}) {
  const G = new THREE.Group(), size = o.size || 220, flatR = o.flatR || 10;
  const hAt = (x, z) => { const r = Math.hypot(x, z), k = ss(Math.min(1, Math.max(0, (r - flatR) / 18))); return k * (2.2 * S(x * 0.045 + 0.7 * S(z * 0.03)) * C(z * 0.05) + 1.4 * noise1(x * 0.07 + 3.1) * noise1(z * 0.06 + 1.7) + 0.02 * r) + 0.06 * S(x * 1.3 + z * 0.4); };
  const dg = new THREE.PlaneGeometry(size, size, 200, 200); dg.rotateX(-PI / 2);
  const p = dg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hAt(p.getX(i), p.getZ(i)));
  dg.computeVertexNormals();
  const st = canvasTex(256, 256, (g, w) => { g.fillStyle = "#e8b878"; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(170,110,60,0.35)"; g.lineWidth = 2; for (let y = 0; y < w; y += 9) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + 3 * S(x * 0.08 + y)); g.stroke(); } for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,230,180,${0.3 * hash(i)})`; g.fillRect(hash(i * 3) * w, hash(i * 5) * w, 2, 2); } });
  st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(size / 6, size / 6);
  const dunes = mesh(dg, mat("#ffffff", { map: st, roughness: 0.95 }), false); dunes.receiveShadow = true; G.add(dunes);
  // sky dome: vertical gradient + sun glow (follows the camera)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, map: canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2a6ad8"); gr.addColorStop(0.42, "#7ab8f0"); gr.addColorStop(0.5, "#ffd8a0"); gr.addColorStop(0.53, "#f0b070"); gr.addColorStop(1, "#c88850"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
  sky.renderOrder = -1; scene.add(sky);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(22, 40), new THREE.MeshBasicMaterial({ color: "#fff6d0", fog: false, toneMapped: false })); scene.add(sun);
  // cacti (saguaro: trunk + arms, rounded)
  const cm = mat("#3a8a3a", { roughness: 0.6 }), cacti = [];
  const cactus = (h) => { const c = new THREE.Group(); const t = mesh(new THREE.CapsuleGeometry(0.28, h, 6, 14), cm); t.position.y = h / 2 + 0.28; c.add(t); for (const s of [-1, 1]) { if (hash(h * 7 + s) < 0.25) continue; const ay = h * (0.35 + 0.3 * hash(h + s)); const a1 = mesh(new THREE.CapsuleGeometry(0.17, 0.5, 4, 10), cm); a1.rotation.z = s * PI / 2; a1.position.set(s * 0.5, ay, 0); c.add(a1); const a2 = mesh(new THREE.CapsuleGeometry(0.17, 0.7 + 0.4 * hash(h * s), 4, 10), cm); a2.position.set(s * 0.78, ay + 0.45, 0); c.add(a2); } return c; };
  for (let i = 0; i < (o.cacti || 22); i++) { const a = hash(i * 4.7) * PI * 2, r = flatR + 3 + 40 * hash(i * 2.3); const c = cactus(1.6 + 2.4 * hash(i * 1.9)); c.position.set(C(a) * r, hAt(C(a) * r, S(a) * r) - 0.1, S(a) * r); c.rotation.y = hash(i) * 6; G.add(c); cacti.push(c); }
  // tumbleweeds: wire balls rolling with the wind (+x)
  const wm = new THREE.MeshStandardMaterial({ color: "#a07840", roughness: 1, wireframe: true });
  const weeds = []; for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45 + 0.2 * hash(i), 1), wm); t.userData.ph = hash(i * 3) * 40; t.userData.z = (hash(i * 7) - 0.5) * 30; scene.add(t); weeds.push(t); }
  // blowing sand (points that stream along +x near the ground, around the camera)
  const NS = 900, sg = new THREE.BufferGeometry(), sp = new Float32Array(NS * 3); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const sand = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.03, color: "#f8e0b0", transparent: true, opacity: 0.55, depthWrite: false })); sand.frustumCulled = false; scene.add(sand);
  // heat haze: a shimmering additive strip along the horizon in front of the camera
  const haze = new THREE.Mesh(new THREE.PlaneGeometry(120, 3), new THREE.MeshBasicMaterial({ color: "#fff0d0", transparent: true, opacity: 0.12, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, toneMapped: false })); scene.add(haze);
  function update(ts, cam) {
    const ox = G.position.x, oz = G.position.z;
    sky.position.copy(cam); sun.position.set(cam.x - 120, cam.y + 150, cam.z - 300); sun.lookAt(cam);
    weeds.forEach((t, i) => { const L = 60, x = ((ts * 2.2 + t.userData.ph) % L) - L / 2; t.position.set(ox + x, hAt(x, t.userData.z) + 0.45 + 0.25 * Math.abs(S(ts * 3 + i)), oz + t.userData.z); t.rotation.set(0, 0, -ts * 4.5 - i); });
    for (let i = 0; i < NS; i++) { const x = ((hash(i) * 24 + ts * (3 + 2 * hash(i * 3))) % 24) - 12, z = hash(i * 5.3) * 20 - 10; sp[i * 3] = cam.x + x; sp[i * 3 + 2] = cam.z + z; sp[i * 3 + 1] = hAt(cam.x + x - ox, cam.z + z - oz) + 0.05 + 0.6 * hash(i * 7.7) + 0.1 * S(ts * 5 + i); }
    sg.attributes.position.needsUpdate = true;
    haze.position.set(cam.x, 0.9, cam.z - 45); haze.lookAt(cam.x, 0.9, cam.z); haze.material.opacity = 0.08 + 0.05 * S(ts * 7);
  }
  return { group: G, update, sky, sun, cacti, weeds, heightAt: hAt };
}
/* ================= cap_lib: word-by-word "karaoke" captions synced to a VO line (EP11 visuals upgrade) =================
   kara(t, v, text, y, size, col, opts): v = a VO line {t0, env}; words appear one by one across the line, the word being
   said is big and coloured, words already said are white. Layout wraps to 86% of the frame width, centred at y (1080x1920 px).
   karaT(t, t0, dur, ...) does the same for a caption without a voice line. */
function karaT(t, t0, dur, text, y, size, col, o = {}) {
  const g = octx, w = out.width, s = SCALE, hold = o.hold ?? 0.45;
  if (t < t0 || t > t0 + dur + hold) return;
  const words = text.split(" "), L = words.map((x) => Math.max(2, x.length)), tot = L.reduce((a, b) => a + b, 0);
  const on = []; let acc = 0; for (const l of L) { on.push(t0 + dur * 0.92 * (acc / tot)); acc += l; }
  const fade = 1 - seg(t, t0 + dur + hold - 0.15, t0 + dur + hold);
  g.save(); g.font = `italic 900 ${size * s}px Inter`; g.textBaseline = "middle"; g.lineJoin = "round";
  const sp = size * 0.28 * s, maxW = w * 0.86, lines = [[]]; let lw = 0;
  words.forEach((wd, i) => { const ww = g.measureText(wd).width; if (lw > 0 && lw + sp + ww > maxW) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ wd, ww, i }); lw += (lw > 0 ? sp : 0) + ww; });
  const lh = size * 1.08 * s, y0 = y * s - ((lines.length - 1) * lh) / 2;
  let cur = -1; on.forEach((a, i) => { if (t >= a) cur = i; });
  lines.forEach((ln, li) => {
    const tw = ln.reduce((a, q) => a + q.ww, 0) + sp * (ln.length - 1); let x = w / 2 - tw / 2;
    for (const q of ln) {
      const dt = t - on[q.i]; if (dt < 0) { x += q.ww + sp; continue; }
      const k = Math.min(1, dt / 0.12), pop = 1 + 0.35 * Math.exp(-dt * 10) * C(dt * 22), isCur = q.i === cur && t < t0 + dur;
      g.save(); g.globalAlpha = fade * k; g.translate(x + q.ww / 2, y0 + li * lh + (1 - k) * 18 * s); g.rotate(o.rot ?? -0.04); g.scale(pop * (isCur ? 1.12 : 1), pop * (isCur ? 1.12 : 1));
      g.lineWidth = size * 0.17 * s; g.strokeStyle = "#0b0912"; g.textAlign = "center"; g.strokeText(q.wd, 0, 0);
      g.fillStyle = isCur || o.allCol || t >= t0 + dur ? col : "#ffffff"; g.fillText(q.wd, 0, 0); g.restore();
      x += q.ww + sp;
    }
  });
  g.restore();
}
function kara(t, v, text, y, size, col, o = {}) { if (!v) return; karaT(t, v.t0, v.env.length / 30, text, y, size, col, o); }

/* ================= speed lines (EP14 visuals upgrade) =================
   speedLines(t, k, cx, cy): anime streaks radiating from (cx, cy) (0..1 of the frame), k = strength 0..1.
   Lines are deterministic per frame (hash of the frame index), thinner and longer at the edges, none in the inner ellipse. */
function speedLines(t, k, cx = 0.5, cy = 0.45, col = "255,255,255") {
  if (k <= 0) return;
  const g = octx, w = out.width, h = out.height, f = Math.floor(t * 30), N = 70;
  g.save(); g.lineCap = "round";
  for (let i = 0; i < N; i++) {
    const r1 = hash(i * 7.3 + f * 0.37), a = (i / N) * PI * 2 + (hash(i * 3.1 + f * 1.7) - 0.5) * 0.08;
    if (r1 > 0.35 + 0.65 * k) continue;
    const inner = 0.42 + 0.18 * hash(i * 5.7 + f), len = 0.25 + 0.5 * hash(i * 9.1 + f * 0.7);
    const ex = C(a), ey = S(a), R = Math.hypot(w, h) * 0.6;
    const x0 = w * cx + ex * R * inner, y0 = h * cy + ey * R * inner, x1 = w * cx + ex * R * (inner + len), y1 = h * cy + ey * R * (inner + len);
    const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${0.55 * k})`);
    g.strokeStyle = gr; g.lineWidth = (2 + 6 * hash(i * 2.3 + f)) * SCALE; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  }
  g.restore();
}

// ---- comic split-screen panels (EP17 visuals upgrade) ----
// panels: [{poly: [[x,y],...] in 1080x1920 design px, shot: {...}, dx: slide offset px, dim: 0..1, offY: px}]
// setShot(shot) must place the camera (and anything per-panel); the scene is rendered once per panel and the
// centre band of the frame (same height as the panel) is copied into the clipped polygon. Borders drawn last.
function comicPanels(panels, setShot) {
  const g = octx, s = SCALE, H = out.height, W_ = out.width;
  g.fillStyle = "#0b0912"; g.fillRect(0, 0, W_, H);
  const path = (p) => { g.beginPath(); p.poly.forEach((q, i) => (i ? g.lineTo((q[0] + (p.dx || 0)) * s, q[1] * s) : g.moveTo((q[0] + (p.dx || 0)) * s, q[1] * s))); g.closePath(); };
  for (const p of panels) {
    setShot(p.shot); present();
    const ys = p.poly.map((q) => q[1] * s), y0 = Math.min(...ys), band = Math.max(...ys) - y0;
    g.save(); path(p); g.clip();
    g.drawImage(renderer.domElement, 0, H / 2 - band / 2 + (p.offY || 0) * s, W_, band, (p.dx || 0) * s, y0, W_, band);
    if (p.dim) { g.fillStyle = `rgba(5,5,15,${0.55 * p.dim})`; g.fillRect(0, 0, W_, H); }
    g.restore();
  }
  for (const p of panels) { g.save(); path(p); g.lineJoin = "round"; g.lineWidth = 22 * s; g.strokeStyle = "#0b0912"; g.stroke(); g.lineWidth = 9 * s; g.strokeStyle = "#ffffff"; g.stroke(); g.restore(); }
}
// a name tag in a panel corner
function panelTag(txt, x, y, col, a = 1) {
  const g = octx, s = SCALE; if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = `italic 900 ${54 * s}px Inter`; const w = g.measureText(txt).width + 36 * s;
  g.translate(x * s, y * s); g.rotate(-0.04); g.fillStyle = col; g.fillRect(0, -50 * s, w, 66 * s); g.lineWidth = 6 * s; g.strokeStyle = "#0b0912"; g.strokeRect(0, -50 * s, w, 66 * s);
  g.fillStyle = "#0b0912"; g.fillText(txt, 18 * s, 0); g.restore();
}

/* ---------- EP20 visuals upgrade: freeze-frame character intro card ----------
   introCard(g, w, h, s, { t, t0, t1, head: Vector3 (world), name, role, col })
   Call after the 3D frame is drawn into g. While t0<=t<t1 the caller should render a frozen ts.
   Draws a camera-flash pop, a dark vignette with a spotlight hole on the head, a slanted colour band
   sliding in with the NAME and a role tag. */
function screenOf(v, w, h) { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h }; }
function introCard(g, w, h, s, o) {
  const { t, t0, t1 } = o; if (t < t0 || t >= t1) return;
  const u = t - t0, out_ = clamp((t1 - t) / 0.15), inn = clamp(u / 0.18);
  const sp = screenOf(o.head, w, h), R = (o.r || 420) * s;
  g.save(); g.globalAlpha = out_;
  const rg = g.createRadialGradient(sp.x, sp.y, R * 0.55, sp.x, sp.y, R * 1.6);
  rg.addColorStop(0, "rgba(8,4,20,0)"); rg.addColorStop(1, "rgba(8,4,20,0.78)"); g.fillStyle = rg; g.fillRect(0, 0, w, h);
  // speed-stripe band
  const by = (o.y || 1380) * s, bh = 230 * s, sl = 90 * s, dx = (1 - eio(inn)) * -w;
  g.translate(dx, 0);
  g.fillStyle = "#0b0912"; g.beginPath(); g.moveTo(-20, by - bh / 2 - 14 * s + sl); g.lineTo(w + 20, by - bh / 2 - 14 * s - sl); g.lineTo(w + 20, by + bh / 2 + 14 * s - sl); g.lineTo(-20, by + bh / 2 + 14 * s + sl); g.fill();
  g.fillStyle = o.col; g.beginPath(); g.moveTo(-20, by - bh / 2 + sl); g.lineTo(w + 20, by - bh / 2 - sl); g.lineTo(w + 20, by + bh / 2 - sl); g.lineTo(-20, by + bh / 2 + sl); g.fill();
  g.globalAlpha = out_ * 0.18; g.fillStyle = "#ffffff"; for (let i = 0; i < 9; i++) { const x = ((i * 157 + u * 900 * s) % (w + 200 * s)) - 100 * s; g.fillRect(x, by - bh / 2 - sl, 22 * s, bh + 2 * sl); }
  g.globalAlpha = out_;
  g.save(); g.translate(w * 0.5, by + 10 * s); g.rotate(-Math.atan2(2 * sl, w)); const pop_ = 1 + 0.18 * Math.exp(-u * 10) * Math.cos(u * 22); g.scale(pop_, pop_);
  g.font = `italic 900 ${150 * s}px Inter`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 22 * s; g.strokeStyle = "#0b0912"; g.strokeText(o.name, 0, 30 * s); g.fillStyle = "#ffffff"; g.fillText(o.name, 0, 30 * s);
  g.font = `italic 900 ${58 * s}px Inter`; const tw = g.measureText(o.role).width + 50 * s; g.fillStyle = "#0b0912"; g.fillRect(-tw / 2, 70 * s, tw, 76 * s); g.fillStyle = o.col; g.fillText(o.role, 0, 128 * s);
  g.restore(); g.restore();
  if (u < 0.25) { g.save(); g.globalAlpha = (1 - u / 0.25) * 0.85; g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.restore(); }
}
/* ================= npc_lib: Fruit PD blueberry cop (from EP12) ================= */
function makeCop() {
  const G = new THREE.Group(), body = new THREE.Group(); G.add(body);
  const navy = fabric("#1c2450"), skin = mat("#3a4ab8", { roughness: 0.35, clearcoat: 0.6 });
  const tor = mesh(rbox(0.75, 0.8, 0.5, 0.18), navy); tor.position.y = 0.95; body.add(tor);
  const badge = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 6), mat("#e8b23a", { metalness: 0.9, roughness: 0.3 })); badge.rotation.x = PI / 2; badge.position.set(0.18, 1.15, 0.26); body.add(badge);
  const head = new THREE.Group(); head.position.y = 1.72; body.add(head);
  const hs = mesh(new THREE.SphereGeometry(0.42, 32, 24), skin); head.add(hs);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; const c = mesh(new THREE.ConeGeometry(0.05, 0.08, 6), mat("#2a3480")); c.position.set(C(a) * 0.08, 0.42, S(a) * 0.08); head.add(c); }
  const cap = mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.2, 24), mat("#141a3a", { roughness: 0.5 })); cap.position.y = 0.36; cap.rotation.x = -0.12; head.add(cap);
  const visor = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 24, 1, false, -PI / 2, PI), mat("#0a0a14", { roughness: 0.2, clearcoat: 1 })); visor.position.set(0, 0.28, 0.16); visor.rotation.x = 0.15; head.add(visor);
  const cb = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 6), mat("#e8b23a", { metalness: 0.9 })); cb.rotation.x = PI / 2; cb.position.set(0, 0.38, 0.33); head.add(cb);
  const eyeM = mat("#ffffff", { roughness: 0.2 }), pupM = mat("#0a0a0a");
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.085, 16, 12), eyeM); e.position.set(s * 0.14, 0.08, 0.36); head.add(e); const p = mesh(new THREE.SphereGeometry(0.04, 10, 8), pupM); p.position.set(s * 0.14, 0.08, 0.44); head.add(p); const br = mesh(rbox(0.14, 0.03, 0.03, 0.01), mat("#0a0a20")); br.position.set(s * 0.14, 0.2, 0.39); br.rotation.z = s * 0.25; head.add(br); }
  const mus = mesh(new THREE.CapsuleGeometry(0.04, 0.2, 4, 8), mat("#1a1018")); mus.rotation.z = PI / 2; mus.position.set(0, -0.08, 0.4); head.add(mus);
  const mouth = mesh(new THREE.SphereGeometry(0.06, 12, 8), mat("#1a0510")); mouth.position.set(0, -0.17, 0.38); mouth.scale.set(1.3, 0.2, 0.5); head.add(mouth);
  const armR = new THREE.Group(); armR.position.set(0.42, 1.25, 0); body.add(armR);
  const ua = mesh(new THREE.CapsuleGeometry(0.1, 0.5, 4, 8), navy); ua.position.y = -0.3; armR.add(ua);
  const hand = mesh(new THREE.SphereGeometry(0.1, 12, 10), skin); hand.position.y = -0.62; armR.add(hand);
  const armL = new THREE.Group(); armL.position.set(-0.42, 1.25, 0); body.add(armL); const ua2 = ua.clone(); armL.add(ua2); const h2 = hand.clone(); armL.add(h2);
  G.userData = { head, mouth, armR, armL };
  return G;
}
/* ================= EP17 tail: "THE GALLERY" — they swap the famous Golden Melon for BN's doodle; BN's doodle sells for a million ================= */
INSIDE.visible = false; BOX.visible = false;
const MU = -1900;
const neonM = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
const BGN = new THREE.Color("#070a1c"), BGD = new THREE.Color("#8ac8ff"); scene.background = BGN.clone();
window.ready = true;
const M = (x, y, z) => V(MU + x, y, z);
const HALL = new THREE.Group(); HALL.position.set(MU, 0, 0); scene.add(HALL);
const box = (w, h, d, m, x, y, z, par = HALL) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); par.add(b); return b; };
const WALLY = 7, SKL = { x0: -1.5, x1: 1.5, z0: -3.8, z1: -2.2 };
// ---- textures ----
const marble = canvasTex(512, 512, (g, w) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#e8e2d8" : "#3a3240"; g.fillRect(x * 128, y * 128, 128, 128); } g.strokeStyle = "rgba(120,110,120,0.35)"; for (let i = 0; i < 60; i++) { g.lineWidth = 1 + 2 * hash(i); g.beginPath(); g.moveTo(hash(i) * w, hash(i * 3) * w); g.bezierCurveTo(hash(i * 5) * w, hash(i * 7) * w, hash(i * 9) * w, hash(i * 11) * w, hash(i * 13) * w, hash(i * 17) * w); g.stroke(); } });
marble.wrapS = marble.wrapT = THREE.RepeatWrapping; marble.repeat.set(5, 4);
const wallT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#6a1a28"; g.fillRect(0, 0, w, w); g.fillStyle = "rgba(255,200,120,0.06)"; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 14, w); }); wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(6, 2);
const goldenT = canvasTex(512, 640, (g, w, h) => {
  const bg = g.createRadialGradient(w / 2, h * 0.45, 40, w / 2, h / 2, h * 0.7); bg.addColorStop(0, "#3a5a2a"); bg.addColorStop(1, "#0e1a0c"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const mg = g.createRadialGradient(w * 0.42, h * 0.38, 20, w / 2, h * 0.46, 200); mg.addColorStop(0, "#fff2a0"); mg.addColorStop(0.5, "#e8b830"); mg.addColorStop(1, "#8a5a10"); g.fillStyle = mg; g.beginPath(); g.ellipse(w / 2, h * 0.46, 190, 220, 0, 0, PI * 2); g.fill();
  g.strokeStyle = "rgba(120,80,10,0.5)"; g.lineWidth = 5; for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(w / 2, h * 0.46, Math.abs(i) * 55 + 8, 220, 0, 0, PI * 2); g.stroke(); }
  g.fillStyle = "#1a1008"; g.beginPath(); g.ellipse(w * 0.4, h * 0.42, 16, 22, 0, 0, PI * 2); g.ellipse(w * 0.6, h * 0.42, 16, 22, 0, 0, PI * 2); g.fill(); g.lineWidth = 8; g.strokeStyle = "#1a1008"; g.beginPath(); g.arc(w / 2, h * 0.5, 50, 0.3, PI - 0.3); g.stroke();
  g.fillStyle = "#3a2a10"; g.font = "italic 28px serif"; g.fillText("M. Melonardo", w - 210, h - 30);
  g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 1; for (let i = 0; i < 160; i++) { g.beginPath(); const x = hash(i) * w, y = hash(i * 3) * h; g.moveTo(x, y); g.lineTo(x + 10 * hash(i * 5), y + 10 * hash(i * 7)); g.stroke(); } });
const bnArtT = canvasTex(512, 640, (g, w, h) => {
  g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, w, h); g.lineCap = "round"; g.lineJoin = "round";
  g.fillStyle = "#ffd23a"; g.beginPath(); g.arc(w - 80, 80, 50, 0, PI * 2); g.fill(); g.strokeStyle = "#ffb020"; g.lineWidth = 8; for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; g.beginPath(); g.moveTo(w - 80 + C(a) * 62, 80 + S(a) * 62); g.lineTo(w - 80 + C(a) * 90, 80 + S(a) * 90); g.stroke(); }
  g.strokeStyle = "#e8c020"; g.lineWidth = 60; g.beginPath(); g.moveTo(w * 0.4, h * 0.2); g.quadraticCurveTo(w * 0.62, h * 0.48, w * 0.45, h * 0.78); g.stroke();
  g.strokeStyle = "#222"; g.lineWidth = 7; g.beginPath(); g.arc(w * 0.47, h * 0.4, 10, 0, PI * 2); g.arc(w * 0.56, h * 0.42, 10, 0, PI * 2); g.stroke(); g.beginPath(); g.arc(w * 0.52, h * 0.5, 30, 0.2, PI - 0.2); g.stroke();
  g.beginPath(); g.moveTo(w * 0.42, h * 0.78); g.lineTo(w * 0.36, h * 0.94); g.moveTo(w * 0.5, h * 0.78); g.lineTo(w * 0.56, h * 0.94); g.moveTo(w * 0.43, h * 0.5); g.lineTo(w * 0.25, h * 0.4); g.moveTo(w * 0.6, h * 0.5); g.lineTo(w * 0.8, h * 0.36); g.stroke();
  g.fillStyle = "#ff3a6a"; g.beginPath(); g.moveTo(w * 0.34, h * 0.17); g.lineTo(w * 0.38, h * 0.08); g.lineTo(w * 0.42, h * 0.15); g.lineTo(w * 0.46, h * 0.06); g.lineTo(w * 0.5, h * 0.16); g.closePath(); g.fill();
  g.strokeStyle = "#3ac84a"; g.lineWidth = 10; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 60 + 10, h - 10); g.lineTo(i * 60 + 25, h - 45); g.stroke(); }
  g.fillStyle = "#3a6aff"; g.font = "bold 46px Comic Sans MS, cursive"; g.fillText("BN", 30, 70); });
const abstractT = (k) => canvasTex(256, 320, (g, w, h) => { const cols = ["#ff3a6a", "#ffd23a", "#3a8aff", "#7dff6a", "#c84aff", "#ff8a2a", "#ffffff", "#111"]; g.fillStyle = cols[(k * 3) % 8]; g.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { g.fillStyle = cols[(k + i * 5) % 8]; if ((k + i) % 2) g.fillRect(hash(k * 9 + i) * w * 0.7, hash(k * 7 + i) * h * 0.7, 30 + hash(i + k) * 120, 30 + hash(i * 3 + k) * 150); else { g.beginPath(); g.arc(hash(k * 5 + i) * w, hash(k * 11 + i) * h, 20 + 60 * hash(i * 7 + k), 0, PI * 2); g.fill(); } } });
// ---- hall ----
{
  const fl = mesh(new THREE.PlaneGeometry(18, 16), mat("#ffffff", { map: marble, roughness: 0.18, metalness: 0.05 }), false); fl.rotation.x = -PI / 2; fl.position.set(0, 0, 2); fl.receiveShadow = true; HALL.add(fl);
  const wm = mat("#ffffff", { map: wallT, roughness: 0.8 });
  box(18, WALLY, 0.2, wm, 0, WALLY / 2, -4.1);                                          // back wall
  box(0.2, WALLY, 16, wm, 8.1, WALLY / 2, 2);                                           // right wall
  // left wall with a vent hole at z -1.5..-0.5, y 1.9..2.9
  box(0.2, 1.9, 16, wm, -8.1, 0.95, 2); box(0.2, WALLY - 2.9, 16, wm, -8.1, 2.9 + (WALLY - 2.9) / 2, 2);
  box(0.2, 1.0, 2.5, wm, -8.1, 2.4, -2.75); box(0.2, 1.0, 10.5, wm, -8.1, 2.4, 4.75);
  const duct = mesh(new THREE.BoxGeometry(2.0, 1.0, 1.0), mat("#2a2c34", { side: THREE.BackSide, metalness: 0.6, roughness: 0.5 })); duct.position.set(-9.2, 2.4, -1.0); HALL.add(duct);
  const gr = mesh(new THREE.BoxGeometry(0.05, 0.9, 1.0), mat("#8a8c94", { metalness: 0.8, roughness: 0.4 })); gr.position.set(-7.85, 0.45, -0.3); gr.rotation.z = -0.25; HALL.add(gr);
  // ceiling with a skylight hole
  const cm = mat("#5a5660", { roughness: 0.9 });
  box(18, 0.3, 12.2, cm, 0, WALLY + 0.15, SKL.z1 + 6.1);                                // front part
  box(SKL.x0 + 9, 0.3, 1.8, cm, (-9 + SKL.x0) / 2, WALLY + 0.15, (SKL.z0 + SKL.z1) / 2);   // left of the hole
  box(9 - SKL.x1, 0.3, 1.8, cm, (9 + SKL.x1) / 2, WALLY + 0.15, (SKL.z0 + SKL.z1) / 2);    // right of the hole
  box(18, 0.3, 0.3, cm, 0, WALLY + 0.15, -4.0);
  // gold trim + other paintings
  const gold = mat("#d8a22a", { metalness: 1, roughness: 0.25 });
  for (const [x, y, z, ry, k, sc] of [[-4.2, 2.6, -3.98, 0, 1, 1], [4.2, 2.6, -3.98, 0, 2, 1], [-6.8, 2.4, -3.98, 0, 3, 0.8], [6.8, 2.4, -3.98, 0, 4, 0.8], [7.98, 2.5, 0.5, -PI / 2, 5, 1], [7.98, 2.5, 3.5, -PI / 2, 6, 1]]) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(sc); HALL.add(g);
    box(1.5, 1.85, 0.08, gold, 0, 0, 0, g); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.6), mat("#ffffff", { map: abstractT(k), roughness: 0.6 })); p.position.z = 0.05; g.add(p);
    const lamp = box(0.6, 0.06, 0.12, gold, 0, 1.05, 0.12, g); }
  // guard desk
  box(1.6, 0.9, 0.8, mat("#3a2418", { roughness: 0.5 }), 5.6, 0.45, 1.2);
  const dl = box(0.12, 0.35, 0.12, mat("#c8a040", { metalness: 0.8 }), 5.95, 1.07, 1.45);
}
// the famous frame on the back wall + its canvas
const FRAME = new THREE.Group(); FRAME.position.set(MU, 2.6, -3.92); scene.add(FRAME);
{ const gold = mat("#e8b23a", { metalness: 1, roughness: 0.22 }); const f = mesh(rbox(1.9, 2.3, 0.14, 0.05), gold); FRAME.add(f); const back = mesh(new THREE.PlaneGeometry(1.5, 1.9), mat("#1a1210", { roughness: 0.9 })); back.position.z = 0.075; FRAME.add(back);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.22), new THREE.MeshBasicMaterial({ map: canvasTex(320, 90, (g, w, h) => { g.fillStyle = "#e8d8b0"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a1a10"; g.font = "bold 30px serif"; g.textAlign = "center"; g.fillText("THE GOLDEN MELON", w / 2, 40); g.font = "italic 22px serif"; g.fillText("priceless", w / 2, 74); }) })); pl.position.set(0, -1.45, 0.1); FRAME.add(pl); }
const CANV = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshStandardMaterial({ map: goldenT, roughness: 0.55 })); CANV.position.z = 0.09; FRAME.add(CANV);
const STOLEN = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.5), new THREE.MeshStandardMaterial({ map: goldenT, roughness: 0.55, side: THREE.DoubleSide })); scene.add(STOLEN);
const TAG12 = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ map: canvasTex(200, 120, (g, w, h) => { g.fillStyle = "#ff3a3a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 80px Inter"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$12", w / 2, h / 2 + 4); }), side: THREE.DoubleSide })); TAG12.position.set(0.45, -0.65, 0.02); TAG12.rotation.z = 0.2; STOLEN.add(TAG12);
const BNC = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.5), new THREE.MeshStandardMaterial({ map: bnArtT, roughness: 0.7, side: THREE.DoubleSide })); scene.add(BNC);
const SOLD = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.6), new THREE.MeshBasicMaterial({ map: canvasTex(400, 140, (g, w, h) => { g.fillStyle = "#ff2a3a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#fff"; g.font = "900 54px Inter"; g.textAlign = "center"; g.fillText("SOLD", w / 2, 58); g.font = "900 40px Inter"; g.fillText("$1,000,000", w / 2, 112); }), transparent: true })); scene.add(SOLD);
// easel for BN's art
const EASEL = new THREE.Group(); EASEL.position.set(MU - 1.8, 0, 0.3); scene.add(EASEL);
{ const wd = mat("#8a5a2a", { roughness: 0.6 }); for (const s of [-1, 1]) { const l = mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.0, 8), wd); l.position.set(s * 0.45, 1.0, 0); l.rotation.z = s * 0.12; EASEL.add(l); } const bl = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 8), wd); bl.position.set(0, 0.95, -0.35); bl.rotation.x = -0.25; EASEL.add(bl); const sh_ = mesh(new THREE.BoxGeometry(1.1, 0.05, 0.12), wd); sh_.position.set(0, 0.62, 0.05); EASEL.add(sh_); }
// skylight panes (slide open), rope, moonbeam, sky
const PANES = [0, 1].map((i) => { const p = mesh(new THREE.BoxGeometry(1.5, 0.05, 1.6), new THREE.MeshPhysicalMaterial({ color: "#9ad0ff", transparent: true, opacity: 0.35, roughness: 0.05 }), false); scene.add(p); return p; });
const ROPE = mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 8), mat("#d8c8a0", { roughness: 0.8 })); scene.add(ROPE);
const BEAM = mesh(new THREE.CylinderGeometry(1.4, 2.6, WALLY, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#8ab0ff", transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), false); BEAM.castShadow = false; BEAM.position.set(MU, WALLY / 2, -3.0); scene.add(BEAM);
const MOON = new THREE.Mesh(new THREE.CircleGeometry(3, 40), neonM("#fff4d8")); MOON.position.set(MU - 18, 30, -40); MOON.lookAt(MU, 8, 0); scene.add(MOON);
const SKYLINE = new THREE.Group(); scene.add(SKYLINE);
{ const wt = canvasTex(64, 128, (g, w, h) => { g.fillStyle = "#0c0e20"; g.fillRect(0, 0, w, h); for (let y = 4; y < h; y += 10) for (let x = 4; x < w; x += 10) if (hash(x * 7 + y) > 0.55) { g.fillStyle = hash(x + y * 3) > 0.5 ? "#ffd27a" : "#7ad8ff"; g.fillRect(x, y, 5, 6); } }); wt.wrapS = wt.wrapT = THREE.RepeatWrapping;
  for (let i = 0; i < 16; i++) { const a = -2.4 + (i / 15) * 2.6, r = 26 + 8 * hash(i), h = 10 + 18 * hash(i * 3); const m_ = new THREE.MeshBasicMaterial({ map: wt.clone(), toneMapped: false }); m_.map.repeat.set(1, h / 8); m_.map.needsUpdate = true; const b = new THREE.Mesh(new THREE.BoxGeometry(5, h, 5), m_); b.position.set(MU + C(a) * r, h / 2 - 2, -6 + S(a) * r); SKYLINE.add(b); } }
// guard (asleep) + auctioneer (grape, no cap)
const GUARD = makeCop(); GUARD.scale.setScalar(0.9); GUARD.position.set(MU + 6.35, -0.25, 1.2); GUARD.rotation.y = -PI / 2; scene.add(GUARD);
GUARD.userData.head.traverse((o) => { if (o.isMesh && o.geometry.type === "SphereGeometry" && (Math.abs(o.geometry.parameters.radius - 0.085) < 1e-3 || Math.abs(o.geometry.parameters.radius - 0.04) < 1e-3)) o.scale.y = 0.12; });
const AUC = makeCop(); AUC.scale.setScalar(0.95); scene.add(AUC);
AUC.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); const hx = o.material.color.getHexString(); if (hx === "3a4ab8".toLowerCase() || hx === "3a4ab8") o.material.color.set("#8a3ac8"); } });
AUC.userData.head.children.forEach((o) => { if (o.position.y > 0.25) o.visible = false; });
AUC.traverse((o) => { if (o.isMesh && o.geometry.type === "CylinderGeometry" && Math.abs(o.position.y - 1.15) < 0.01) o.visible = false; });
const BOW = mesh(new THREE.ConeGeometry(0.08, 0.16, 4), mat("#ff2a3a")); BOW.rotation.z = PI / 2; BOW.position.set(0, 1.4, 0.27); AUC.children[0].add(BOW);
const PODIUM = mesh(rbox(0.9, 1.1, 0.6, 0.06), mat("#3a2418", { roughness: 0.45 })); scene.add(PODIUM);
const GAVEL = new THREE.Group(); AUC.userData.armR.add(GAVEL); GAVEL.position.set(0, -0.66, 0.05);
{ const h = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8), mat("#5a3a1a")); h.rotation.x = PI / 2; h.position.z = 0.18; GAVEL.add(h); const hd = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 14), mat("#6a4422")); hd.rotation.z = PI / 2; hd.position.z = 0.38; GAVEL.add(hd); }
// visitors (morning): instanced heads + bodies in two blocks either side of the aisle
const NV = 44;
const VH = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshStandardMaterial({ roughness: 0.45 }), NV);
const VB = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.26, 0.34, 1.1, 14), new THREE.MeshStandardMaterial({ roughness: 0.8 }), NV);
VH.frustumCulled = VB.frustumCulled = false; scene.add(VH, VB);
const vc = ["#ff3a6a", "#ffd23a", "#7dff6a", "#3a8aff", "#ff8a2a", "#c84aff", "#f4a0c0", "#a0e0ff"], vb = ["#2a2a3a", "#4a2a3a", "#1a3a4a", "#3a3a2a"];
const VPOS = []; for (let i = 0; i < NV; i++) { const side = i % 2 ? 1 : -1, r = Math.floor(i / 2); const x = side * (2.6 + (r % 4) * 0.95 + 0.2 * hash(i)), z = -0.2 + Math.floor(r / 4) * 0.95 + 0.25 * hash(i * 3); VPOS.push([x, z, 0.85 + 0.3 * hash(i * 5)]); VH.setColorAt(i, new THREE.Color(vc[(i * 3) % 8])); VB.setColorAt(i, new THREE.Color(vb[i % 4])); }

/* ---------- helpers ---------- */
function stand(c, x, y, z, ry) { c.hips.position.y = c.o.hipY; placeIn(c, scene, x, y, z, ry); standLegs(c); c.torso.rotation.set(0, 0, 0); c.neck.rotation.set(0, 0, 0); }
function walkW(c, a, b, ts, t0, t1, ry) { const k = seg(ts, t0, t1); stand(c, lerp(a.x, b.x, ss(k)), a.y, lerp(a.z, b.z, ss(k)), ry ?? Math.atan2(b.x - a.x, b.z - a.z)); if (k > 0 && k < 1) { runLegs(c, (ts - t0) * 0.8, 0.5); c.hips.position.y = c.o.hipY + 0.02 * Math.abs(S(ts * 9)); } }
const relax = (c) => arms(c, V(-0.42, 0.05, 0.1), V(0.42, 0.05, 0.1));
const holdF = (c) => arms(c, V(-0.3, 0.85, 0.5), V(0.3, 0.85, 0.5));
const yellF = { open: 1, slant: 0, brow: -0.35, browY: 0.05, mouth: "yell", mo: 1.1, lx: 0, ly: 0 };
const grinF = { open: 1, slant: -0.3, brow: -0.4, mouth: "grin", mo: 1.15, mw: 0.1, lx: 0, ly: 0 };
const shockF = { open: 1, slant: -0.1, brow: -0.6, browY: 0.07, mouth: "yell", mo: 0.9, mw: -0.3, lx: 0, ly: 0 };
const MORN = 18.2, morning = (ts) => ts >= MORN;
const ROOF_SB = M(2.2, WALLY + 0.3, -3.0), HANG = M(0, 0, -3.0);
const sbHangY = (ts) => ts < 11.9 ? WALLY + 0.3 : ts < 16.6 ? (WALLY + 0.3) * (1 - ss(seg(ts, 11.9, 13.7))) : (WALLY + 0.3) * ss(seg(ts, 16.6, 18.1));
const PANELS = [4.2, 7.4];
const inPanels = (t) => t >= PANELS[0] && t < PANELS[1];
// morning spots
const SBM = M(-1.3, 0, 0.3), PAM = M(-2.6, 0, -0.5), BNM = M(1.15, 0, -3.0), AUCP = M(3.0, 0, -2.9);

/* ---------- STRAWBERRY ---------- */
function animSB(c, ts) {
  c.arms.forEach((A) => (A.point = false)); c.ctrlHeld = false;
  let f = { open: 0.75 * blink(ts, 0.3), slant: 0.6, brow: 0.5, mouth: "angry", mo: 0.35, lx: 0, ly: 0 };
  const tk = talk("sb", ts), sp = speaking("sb", ts);
  if (ts < 11.9) { stand(c, ROOF_SB.x, ROOF_SB.y, ROOF_SB.z, 0.9); relax(c); arms(c, V(-0.42, 0.1, 0.1), V(0.22, 1.35, 0.25)); if (sp) f = { ...f, mo: 0.3 + 0.7 * tk }; }
  else if (ts < 16.6 || ts < 18.2) { stand(c, HANG.x, sbHangY(ts), HANG.z, ts < 15.0 ? 0.25 : 0.1); if (sbHangY(ts) > 0.05) { arms(c, V(-0.12, 1.45, 0.05), V(0.12, 1.45, 0.05)); c.hips.position.y = c.o.hipY - 0.05; } else relax(c);
    if (ts > 14.0 && ts < 16.7) { holdF(c); f = { ...f, mouth: sp ? "angry" : "angry", mo: sp ? 0.2 + 0.5 * tk : 0.3, slant: 0.7, lx: -0.4 }; if (sp) c.neck.rotation.set(0, -0.5, 0); }
    if (ts >= 16.6) { arms(c, V(-0.12, 1.45, 0.05), V(0.3, 0.8, 0.5)); f = { ...grinF, slant: 0.4, mo: 0.8 }; } }
  else { stand(c, SBM.x, 0, SBM.z, 0.3); arms(c, V(-0.42, 0.3, 0.2), V(0.62, 0.35, 0.15)); f = ts < 22.2 ? { ...grinF, slant: 0.5, mo: 0.6, lx: 0.5 } : sp ? { ...yellF, slant: 0.8, brow: 0.8, mo: 0.5 + 0.9 * tk, glow: 1 } : { open: 0.8, slant: 0.85, brow: 0.8, mouth: "angry", mo: 0.8, mw: 0.12, lx: 0.4, ly: 0, glow: ts > 23.3 ? 1 : 0 }; if (ts > 22.2 && ts < 23.3) f = shockF; }
  c.setFace(f);
}
/* ---------- PINEAPPLE ---------- */
function animPA(c, ts) {
  c.arms.forEach((A) => (A.point = false)); c.ctrlHeld = false;
  let f = { open: 0.85 * blink(ts, 2.2), slant: 0.2, brow: 0.1, mouth: "grin", mo: 0.9, lx: 0, ly: 0 };
  const jig = (k) => c.leaves.forEach((l) => { l.tiltG.rotation.x = l.base + k * S(ts * 10 + l.ph); }); jig(0.08);
  const tk = talk("pa", ts), sp = speaking("pa", ts);
  if (!morning(ts)) { stand(c, MU - 8.75, 0.75, -1.0, PI / 2); arms(c, V(-0.42, 0.1, 0.1), V(0.22, 1.35, 0.25)); if (sp) { f = { ...yellF, mo: 0.5 + 0.9 * tk }; jig(0.3); } if (ts > 7.6 && ts < 8.8) f = { ...shockF, mouth: "yell", mo: 0.3 }; if (ts > 16.4) { arms(c, V(-0.42, 0.1, 0.1), V(0.3, 1.45, 0.4)); f = grinF; } }
  else { stand(c, PAM.x, 0, PAM.z, 0.4); relax(c); if (ts > 21.7 && ts < 22.5) { arms(c, V(-0.7, 1.2, 0.2), V(0.7, 1.2, 0.2)); f = grinF; } if (ts > 22.6) { f = ts > 25.4 ? { ...grinF, mo: 1.2 } : shockF; c.neck.rotation.set(0, 0.5, 0); } if (ts > 25.4) { arms(c, V(-0.7, 1.25 + 0.1 * S(ts * 9), 0.2), V(0.7, 1.25 + 0.1 * S(ts * 9 + 1), 0.2)); jig(0.3); } }
  c.setFace(f);
}
/* ---------- BANANA ---------- */
const BN_E = M(-2.9, 0, 0.6), BN_S = M(-1.0, 0, -2.75);
function animBN(c, ts) {
  c.arms.forEach((A) => (A.point = false)); c.ctrlHeld = false;
  let f = { open: 0.9 * blink(ts, 1.1), slant: -0.2, brow: -0.25, mouth: "grin", mo: 0.85, lx: 0, ly: 0 };
  const tk = talk("bn", ts), sp = speaking("bn", ts);
  if (ts < 12.4) { stand(c, BN_E.x, 0, BN_E.z, 0.15); relax(c); if (ts < 7.4) arms(c, V(-0.42, 0.1, 0.1), V(0.22, 1.35, 0.25)); if (ts > 8.8) { arms(c, V(-0.4, 0.3, 0.3), V(0.75, 0.9 + 0.1 * S(ts * 8), 0.3)); f = { ...grinF, mouth: sp ? "yell" : "grin", mo: sp ? 0.4 + 0.8 * tk : 1.1, lx: 0.3 }; } }
  else if (ts < 15.4) { walkW(c, BN_E, BN_S, ts, 12.6, 14.1, ts > 14.1 ? 0.6 : undefined); holdF(c); f = { ...grinF, mo: 0.9 }; }
  else if (ts < 16.2) { stand(c, BN_S.x, 0, BN_S.z, ss(seg(ts, 15.4, 15.6)) * -PI + 0.6 * (1 - ss(seg(ts, 15.4, 15.6)))); arms(c, V(-0.3, 1.1, 0.5), V(0.3, 1.1, 0.5)); f = grinF; }
  else if (!morning(ts)) { stand(c, BN_S.x, 0, BN_S.z, 0.3); arms(c, V(-0.42, 0.1, 0.1), V(0.6, 1.3, 0.3)); f = grinF; }
  else { stand(c, BNM.x, 0, BNM.z, -0.25); relax(c); f = { ...grinF, mo: 1.0 }; if (ts > 21.7) { arms(c, V(-0.7, 1.2, 0.2), V(0.7, 1.2, 0.2)); } if (sp) f = { ...yellF, mo: 0.5 + 0.8 * tk }; if (ts > 25.4) { c.neck.rotation.set(0, 0.3, 0); arms(c, V(-0.4, 0.3, 0.3), V(0.75, 1.3, 0.3)); } }
  c.setFace(f);
}

/* ---------- camera ---------- */
const PSHOT = {
  sb: { pos: M(4.3, WALLY + 2.25, -1.1), look: M(2.2, WALLY + 2.1, -3.0), fov: 64, roof: 1 },
  pa: { pos: M(-5.8, 2.45, -0.55), look: M(-8.4, 2.35, -1.0), fov: 64 },
  bn: { pos: M(-2.6, 2.2, 3.8), look: M(-2.8, 2.05, 0.6), fov: 64 },
};
function shot(t, ts) {
  const tt = t < 2 || t >= FREEZE ? FREEZE - 0.001 : t;
  if (tt < 4.2) { const k = eio(seg(tt, 2, 4.2)); return { pos: lerpV(M(0, 2.8, 9.5), M(0, 2.5, 7.4), k), look: M(0, 2.4, -3.5), focus: M(0, 0, -2), fov: 54 }; }
  if (tt < PANELS[1]) return { panels: 1, focus: M(0, 0, -1) };
  if (tt < 8.8) return { pos: M(2.4, 2.2, 2.8), look: M(5.9, 1.2, 1.2), focus: M(5.6, 0, 1.2), fov: 40 };
  if (tt < 11.9) return { pos: M(-2.3, 2.0, 4.0), look: M(-2.4, 1.65, 0.4), focus: BN_E, fov: 50 };
  if (tt < 14.2) { const y = Math.max(1.6, sbHangY(tt) + 1.3); return { pos: M(2.4, 1.6, 1.6), look: M(0, y, -3.0), focus: M(0, 0, -3), fov: 54 }; }
  if (tt < 16.4) return { pos: M(1.8, 1.9, 0.7), look: M(-0.4, 1.7, -3.1), focus: M(-0.3, 0, -3), fov: 50 };
  if (tt < MORN) return { pos: M(0, 2.8, 6.8), look: M(0, 2.6, -3.5), focus: M(0, 0, -2), fov: 54 };
  if (tt < 19.8) return { pos: M(0, 3.0, 8.4), look: M(0, 2.0, -3.5), focus: M(0, 0, -1), fov: 54 };
  if (tt < 22.2) return { pos: M(1.6, 2.2, 2.4), look: M(2.2, 1.9, -2.6), focus: M(2, 0, -2), fov: 52 };
  if (tt < 25.4) return { pos: M(-0.95, 1.95, 2.9), look: M(-1.3, 1.7, 0.3), focus: SBM, fov: 50 };
  const k = eio(seg(tt, 25.4, 28.6)); return { pos: lerpV(M(-0.6, 2.3, 5.4), M(-0.7, 2.2, 4.7), k), look: M(-0.4, 1.9, -1.6), focus: M(0, 0, -1), fov: 54 };
}

/* ---------- overlay ---------- */
function overlay(t, ts) {
  const g = octx, w = out.width, h = out.height, s = SCALE;
  const big = (txt, y, size, col, a, rot = 0, sc = 1) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(w / 2, y * s); g.rotate(rot); g.scale(sc, sc); g.font = `italic 900 ${size * s}px Inter`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = size * 0.17 * s; g.strokeStyle = "#0b0912"; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); };
  const pop = (t0) => 1 + 0.25 * Math.exp(-(t - t0) * 9) * C((t - t0) * 20);
  const frozen = t < 2 || t >= FREEZE;
  if (frozen) { big("WE STOLE THE", 300, 110, "#ffffff", 1, -0.05); big("WRONG PAINTING...", 420, 104, "#ffd23a", 1, -0.05, 1 + 0.02 * S(t * 6)); return; }
  if (t > 2.1 && t < 3.9) { big("THE GALLERY", 300, 130, "#ffd23a", seg(t, 2.1, 2.3) * (1 - seg(t, 3.75, 3.9)), -0.04, pop(2.1)); big("HEIST CLUB  EP.17", 410, 60, "#ffffff", seg(t, 2.3, 2.5) * (1 - seg(t, 3.75, 3.9)), -0.04); }
  const L = (who, i) => voLines(who)[i];
  if (inPanels(t)) { const a = seg(t, 4.2, 4.4); panelTag("SB · ROOF", 60, 110, "#ff3a4a", a); panelTag("PA · VENT", 60, 740, "#ffd23a", seg(t, 4.4, 4.6)); panelTag("BN · HALL", 60, 1370, "#7ae8ff", seg(t, 4.6, 4.8)); }
  kara(t, L("sb", 0), "POSITIONS. RADIO CHECK.", 560, 80, "#ff8a8a");
  kara(t, L("pa", 0), "THE GUARD IS ASLEEP!", 1190, 96, "#ffd23a");
  if (t > 7.6 && t < 8.8) big("Z z z . . .", 1500 - 60 * seg(t, 7.6, 8.8), 110, "#bfe0ff", seg(t, 7.6, 7.8) * (1 - seg(t, 8.6, 8.8)), -0.08 + 0.05 * S(t * 3));
  kara(t, L("bn", 0), "I BROUGHT MY OWN PAINTING!", 300, 90, "#ffe14a");
  kara(t, L("sb", 1), "(SWAP IT. NOW.)", 300, 100, "#c8c8ff");
  if (t > 18.3 && t < 19.7) big("NEXT MORNING...", 300, 100, "#ffd23a", seg(t, 18.3, 18.45) * (1 - seg(t, 19.55, 19.7)), -0.04, pop(18.3));
  kara(t, L("auc", 0), "\"SOLD! ONE MILLION!\"", 300, 100, "#d8a0ff");
  kara(t, L("sb", 2), "OURS IS WORTH TWELVE DOLLARS?!", 300, 88, "#ff3344");
  kara(t, L("bn", 1), "I'M AN ARTIST!", 300, 120, "#ffe14a", { allCol: true });
  if (t > 27.3 && t < FREEZE) big("ART IS WEIRD.", 1650, 110, "#ffd23a", seg(t, 27.3, 27.5), 0.02, pop(27.3));
}

/* ---------- render ---------- */
addReact("bn", "yes", 11.2); addReact("sb", "huh", 22.4); addReact("pa", "whoa", 21.9); addReact("bn", "laugh", 27.0);
const dummy = new THREE.Object3D();
const between = (a, b, k) => a.clone().lerp(b, k);
const sideHold = (c) => { const r = c.root.rotation.y; return c.root.position.clone().add(V(C(r) * 0.85, 0.95, -S(r) * 0.85)); };
const handsMid = (c, fw = 0.12) => fistW(c, 0).add(fistW(c, 1)).multiplyScalar(0.5).add(V(S(c.root.rotation.y) * fw, 0.05, C(c.root.rotation.y) * fw));
function setLight(ts, sh) {
  const m = morning(ts);
  scene.background.copy(m ? BGD : BGN); setScene("tunnel", sh.focus || M(0, 0, 0));
  INSIDE.visible = false; insideLight.intensity = 0; pedLight.intensity = 0; alarm.intensity = 0; lasers.forEach((L) => (L.gp.visible = false)); CAR.visible = false; COPS.forEach((c) => (c.visible = false)); copLights.forEach((l) => (l.intensity = 0));
  key.intensity = m ? 2.4 : 0.9; key.color.set(m ? "#fff0d8" : "#7a90ff");
  frameSpot.intensity = m ? 18 : 26; deskLamp.intensity = m ? 0 : 2.5;
  BEAM.visible = !m && !sh.roof; MOON.visible = !m;
  scene.fog.color.copy(m ? BGD : BGN); scene.fog.near = sh.roof ? 30 : 14; scene.fog.far = sh.roof ? 90 : 40;
}
const frameSpot = new THREE.SpotLight("#ffe8c0", 0, 14, 0.38, 0.5, 1.2); frameSpot.position.set(MU + 0.5, 6.0, 1.5); frameSpot.target.position.set(MU, 2.5, -3.9); scene.add(frameSpot, frameSpot.target);
const deskLamp = new THREE.PointLight("#ffb060", 0, 6, 1.5); deskLamp.position.set(MU + 6.6, 2.2, 0.4); scene.add(deskLamp);
function place(ts) {
  animPA(PA, ts); animBN(BN, ts); animSB(SB, ts);
  scene.updateMatrixWorld(true); SB.update(); BN.update(); PA.update();
  // guard: asleep at the desk, snorts at 7.7
  { const u = GUARD.userData, sn = Math.exp(-Math.max(0, ts - 7.7) * 4) * (ts > 7.7 ? 1 : 0); u.head.rotation.set(0.55 - 0.4 * sn + 0.04 * S(ts * 1.5), 0, 0.2); u.mouth.scale.set(1.3, 0.3 + 0.5 * (0.5 + 0.5 * S(ts * 1.5)), 0.5); u.armR.rotation.set(-1.2, 0, 0); u.armL.rotation.set(-1.2, 0, 0); GUARD.visible = !morning(ts); }
  // auctioneer (morning)
  AUC.visible = PODIUM.visible = morning(ts);
  { AUC.position.copy(AUCP).add(V(0.35, 0, -0.35)); AUC.rotation.y = -0.75; PODIUM.position.copy(AUCP).add(V(-0.15, 0.55, 0.15)); PODIUM.rotation.y = -0.75; const u = AUC.userData, bang = ts > 21.3 && ts < 21.8 ? S(seg(ts, 21.3, 21.8) * PI) : 0; u.armR.rotation.set(-1.4 - 1.0 * bang, 0, 0); u.armL.rotation.set(-0.2, 0, 0.2); u.mouth.scale.set(1.3, 0.2 + 1.2 * talk("auc", ts), 0.5); }
  // canvases
  const swapOut = seg(ts, 14.8, 15.2), swapIn = seg(ts, 15.4, 15.8);
  CANV.material.map = ts < 15.8 ? goldenT : bnArtT; CANV.visible = ts < 14.8 || ts >= 15.8;
  const frameP = FRAME.position.clone().add(V(0, 0, 0.12));
  STOLEN.visible = ts >= 14.8; TAG12.visible = ts > 22.2;
  if (ts >= 14.8) { const hp = morning(ts) ? sideHold(SB) : SB.root.position.y > 0.05 && ts > 16.6 ? fistW(SB, 1).add(V(0, -0.5, 0.1)) : handsMid(SB, 0.15).add(V(0, -0.35, 0)); const p = ts < 15.2 ? between(frameP, hp, ss(swapOut)) : hp; STOLEN.position.copy(p); STOLEN.rotation.set(0, morning(ts) ? SB.root.rotation.y : ts < 15.2 ? 0 : SB.root.rotation.y, 0); }
  BNC.visible = ts < 15.8;
  if (ts < 12.6) { BNC.position.copy(EASEL.position).add(V(0, 1.42, 0.08)); BNC.rotation.set(-0.12, 0, 0); }
  else if (ts < 15.4) { BNC.position.copy(handsMid(BN, 0.15)).add(V(0, -0.45, 0)); BNC.rotation.set(0, BN.root.rotation.y, 0); }
  else { BNC.position.copy(between(handsMid(BN, 0.15), frameP, ss(swapIn))); BNC.rotation.set(0, 0, 0); }
  SOLD.visible = ts > 21.6; { const k = ss(seg(ts, 21.6, 21.9)); SOLD.position.copy(FRAME.position).add(V(0.3, 0.6 + 2 * (1 - k), 0.3)); SOLD.rotation.set(0, 0, -0.18); SOLD.scale.setScalar(1 + 0.3 * Math.exp(-(ts - 21.75) * 10) * (ts > 21.75 ? 1 : 0)); }
  // skylight + rope
  const op = ss(seg(ts, 11.3, 11.8)) * (1 - ss(seg(ts, 18.0, 18.2)));
  PANES[0].position.set(MU - 0.75 - 1.4 * op, WALLY + 0.32, -3.0); PANES[1].position.set(MU + 0.75 + 1.4 * op, WALLY + 0.32, -3.0);
  const hy = SB.root.position.y + 2.2; ROPE.visible = ts > 11.8 && ts < 18.2 && !morning(ts); ROPE.scale.y = Math.max(0.01, WALLY + 3 - hy); ROPE.position.set(SB.root.position.x, (hy + WALLY + 3) / 2, SB.root.position.z);
  // visitors
  VH.visible = VB.visible = morning(ts);
  const cheer = ts > 21.7;
  for (let i = 0; i < NV; i++) { const [x, z, sc] = VPOS[i], j = cheer ? 0.18 * Math.max(0, S(ts * 10 + i * 1.7)) : 0.02 * S(ts * 2 + i); dummy.position.set(MU + x, 0.55 * sc + j, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(sc, sc, sc); dummy.updateMatrix(); VB.setMatrixAt(i, dummy.matrix); dummy.position.y = 1.35 * sc + j; dummy.updateMatrix(); VH.setMatrixAt(i, dummy.matrix); }
  VH.instanceMatrix.needsUpdate = VB.instanceMatrix.needsUpdate = true;
  puffs.forEach((p) => (p.visible = false)); stars.forEach((s) => (s.visible = false));
}
function camTo(sh, t) {
  if (camera.fov !== (sh.fov || 40)) { camera.fov = sh.fov || 40; camera.updateProjectionMatrix(); }
  camera.position.copy(sh.pos); camera.lookAt(sh.look);
  if (t >= 2 && t < FREEZE) { camera.position.x += noise1(t * 1.3) * 0.02; camera.position.y += noise1(t * 1.1 + 9) * 0.015; }
  DOF.focus = 0;
}
function renderAt(t) {
  const ts = t < 2 || t >= FREEZE ? FREEZE - 0.001 : t;
  place(ts);
  const sh = shot(t, ts);
  if (sh.panels) {
    const who = speaking("sb", ts) ? "sb" : speaking("pa", ts) ? "pa" : speaking("bn", ts) ? "bn" : "";
    const sl = (i) => -1100 * (1 - ss(seg(t, 4.2 + i * 0.07, 4.36 + i * 0.07))) * (i % 2 ? -1 : 1);
    const P = [
      { poly: [[0, 0], [1080, 0], [1080, 600], [0, 660]], shot: PSHOT.sb, dx: sl(0), dim: who && who !== "sb" ? 1 : 0, offY: 0 },
      { poly: [[0, 660], [1080, 600], [1080, 1260], [0, 1300]], shot: PSHOT.pa, dx: sl(1), dim: who && who !== "pa" ? 1 : 0 },
      { poly: [[0, 1300], [1080, 1260], [1080, 1920], [0, 1920]], shot: PSHOT.bn, dx: sl(2), dim: who && who !== "bn" ? 1 : 0 },
    ];
    comicPanels(P, (s_) => { setLight(ts, s_); camTo(s_, t); });
  } else {
    setLight(ts, sh); camTo(sh, t);
    if (params.get("cam")) { const q = params.get("cam").split(",").map(Number); camera.position.set(q[0], q[1], q[2]); camera.lookAt(q[3], q[4], q[5]); }
    present();
    octx.drawImage(renderer.domElement, 0, 0);
  }
  const g = octx, w = out.width, h = out.height, vg = g.createRadialGradient(w / 2, h * 0.48, w * 0.35, w / 2, h / 2, h * 0.65);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.5)"); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  overlay(t, ts);
}
window.renderAt = renderAt; window.CH = { SB, BN, PA };
window.DUR = DUR;
window.frameData = () => out.toDataURL("image/jpeg", 0.95);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
else renderAt(parseFloat(params.get("t") || "1.5"));
