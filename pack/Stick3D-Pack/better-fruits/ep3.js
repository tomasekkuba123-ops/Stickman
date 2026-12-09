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
const VO = {"pa": {"t0": 5.2, "env": [0.69, 1, 1, 0.93, 0.6, 0.31, 0.32, 0.69, 0.95, 1, 1, 0.96, 0.91, 0.97, 0.92, 0.82, 0.64, 0.3, 0.71, 0.91, 0.82, 0.78, 0.73, 0.68, 0.57, 0.47, 0.27, 0.11, 0.06]}, "sb": {"t0": 6.85, "env": [0.4, 0.6, 0.65, 0.83, 0.98, 0.35, 1, 0.18, 0.09, 0.11, 0.83, 1, 0.94, 0.88, 0.7, 0.52, 0.39, 0.38, 0.38, 0.25, 0.07]}, "bn": {"t0": 25.4, "env": [0.27, 0.58, 0.78, 0.62, 0.38, 0.12, 0.55, 1, 1, 1, 0.94, 0.91, 0.95, 0.97, 0.43, 0.31, 0.47, 0.51, 0.35, 0.49, 0.42, 0.28, 0.61, 0.6, 0.65, 0.7, 0.32, 0.03, 0.09, 0.35, 0.3, 0.21, 0.2, 0.14, 0.12, 0.04]}};
/* ================= EP3 tail: "PRISON BREAK" — jail front, cell, tunnel ================= */
/* ---------- neon glow (bloom) — reusable visual upgrade ---------- */
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
const BLOOM = params.get("bloom") !== "0";
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W * SCALE, H * SCALE, { type: THREE.HalfFloatType, samples: 4 }));
composer.setPixelRatio(1); composer.setSize(W * SCALE, H * SCALE);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(W * SCALE / 2, H * SCALE / 2), 0.8, 0.4, 2.2); composer.addPass(bloomPass);
composer.addPass(new OutputPass());
const CX = -300, TX = -400, LANE2 = SX + 2.5;
INSIDE.visible = false;
function setArmWorld(c, i, wp, pole) { c.root.updateMatrixWorld(true); c.arms[i].target.copy(c.torso.worldToLocal(wp.clone())); if (pole) c.arms[i].pole.copy(pole); }
const HOLE = V(CX + 0.3, 0, -0.9);           // floor hole the tunnel ends in
const DIG = V(CX + 3.33, 0.42, -2.4);        // dig spot on the right wall

/* ---------- JAIL FRONT on the street (right side, z -29..-43) ---------- */
const JAILFRONT = new THREE.Group(); STREET.add(JAILFRONT);
let towerBeam;
{
  const concrete = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#5d5072"; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${Math.random() > 0.5 ? 255 : 0},${Math.random() > 0.5 ? 255 : 0},255,${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 3; for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
  concrete.wrapS = concrete.wrapT = THREE.RepeatWrapping; concrete.repeat.set(3, 2);
  const b = mesh(new THREE.BoxGeometry(4, 8, 14), mat("#ffffff", { map: concrete, roughness: 0.85 }), false); b.position.set(SX + 10.6, 4, -36); JAILFRONT.add(b);
  const sg = neonSign("FRUIT CITY JAIL", "#ff4fd8", 9, 1.4, 118); sg.position.set(SX + 8.55, 6.2, -36); sg.rotation.y = -PI / 2; JAILFRONT.add(sg);
  const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 13.6), new THREE.MeshBasicMaterial({ color: "#36e2ff", toneMapped: false })); st.position.set(SX + 8.56, 5.1, -36); JAILFRONT.add(st);
  const winT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#120c1e"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,180,90,0.35)"; g.fillRect(0, h * 0.5, w, h * 0.5); g.fillStyle = "#8c8aa0"; for (let x = 20; x < w; x += 46) g.fillRect(x, 0, 12, h); g.strokeStyle = "#8c8aa0"; g.lineWidth = 14; g.strokeRect(0, 0, w, h); });
  for (let i = 0; i < 4; i++) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: winT, toneMapped: false })); wn.position.set(SX + 8.57, 3.2, -31 - i * 3.3); wn.rotation.y = -PI / 2; JAILFRONT.add(wn); }
  const gate = mesh(new THREE.BoxGeometry(0.15, 2.8, 2.4), mat("#2a2238", { metalness: 0.6, roughness: 0.4 }), false); gate.position.set(SX + 8.6, 1.4, -38.5); JAILFRONT.add(gate);
  const tower = mesh(new THREE.BoxGeometry(2, 1.6, 2), mat("#3a3050", { roughness: 0.7 }), false); tower.position.set(SX + 10.5, 8.8, -31.5); JAILFRONT.add(tower);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), new THREE.MeshBasicMaterial({ color: "#fffbe0", toneMapped: false })); lamp.position.set(SX + 9.4, 9.2, -31.5); JAILFRONT.add(lamp);
  towerBeam = new THREE.Mesh(new THREE.ConeGeometry(1.6, 12, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff6c8", transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  towerBeam.geometry.translate(0, -6, 0); towerBeam.position.copy(lamp.position); JAILFRONT.add(towerBeam);
}

/* ---------- CELL (x = -300): back wall z=-4, bars z=3.5, corridor to z=10 ---------- */
const CELL = new THREE.Group(); scene.add(CELL);
let door, wallCanvas, wallTex, holeDisk, holeRing, digHole, dirtPile, cellBeam, beamSpot, winOut;
{
  const conc = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#8a8294"; g.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } g.strokeStyle = "rgba(40,30,60,0.35)"; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } });
  conc.wrapS = conc.wrapT = THREE.RepeatWrapping; conc.repeat.set(3, 6);
  const fl = mesh(new THREE.PlaneGeometry(7, 14), mat("#ffffff", { map: conc, roughness: 0.6, clearcoat: 0.3 }), false); fl.rotation.x = -PI / 2; fl.position.set(CX, 0, 3); CELL.add(fl);
  const wallT = canvasTex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3b2c5e"); gr.addColorStop(1, "#24304e"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(0,0,0,0.22)"; g.lineWidth = 4; for (let y = 0; y < h; y += 42) { const o = (y / 42) % 2 ? 0 : 64; for (let x = -64; x < w; x += 128) g.strokeRect(x + o, y, 128, 42); } });
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(2, 1.5);
  const wallM = mat("#ffffff", { map: wallT, roughness: 0.9 });
  for (const s of [-1, 1]) { const w = mesh(new THREE.BoxGeometry(0.3, 4.2, 14), wallM, false); w.position.set(CX + s * 3.5, 2.1, 3); CELL.add(w); }
  const back = mesh(new THREE.BoxGeometry(7, 4.2, 0.3), wallM, false); back.position.set(CX, 2.1, -4.15); CELL.add(back);
  const fwall = mesh(new THREE.BoxGeometry(7, 4.2, 0.3), wallM, false); fwall.position.set(CX, 2.1, 10.15); CELL.add(fwall);
  const ceil = mesh(new THREE.BoxGeometry(7, 0.2, 14), mat("#1c1530"), false); ceil.position.set(CX, 4.2, 3); CELL.add(ceil);
  // neon strips (pink top, cyan bottom) on both side walls + back wall
  const pinkM = new THREE.MeshBasicMaterial({ color: "#ff4fd8", toneMapped: false }), cyanM = new THREE.MeshBasicMaterial({ color: "#36e2ff", toneMapped: false });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 14), pinkM); p.position.set(CX + s * 3.33, 3.9, 3); CELL.add(p); const c = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 14), cyanM); c.position.set(CX + s * 3.33, 0.12, 3); CELL.add(c); }
  { const p = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.05, 0.05), pinkM); p.position.set(CX, 3.9, -3.98); CELL.add(p); }
  // bars (front wall z=3.5), door on hinge at x = CX-2.6
  const barM = mat("#b9b4c8", { metalness: 0.85, roughness: 0.3 }), barG = new THREE.CylinderGeometry(0.035, 0.035, 4.2, 10);
  for (let x = -3.3; x <= 3.31; x += 0.3) { if (x > -2.65 && x < -1.35) continue; const b = mesh(barG, barM); b.position.set(CX + x, 2.1, 3.5); CELL.add(b); }
  for (const y of [0.15, 2.1, 3.9]) { const hb = mesh(new THREE.BoxGeometry(6.8, 0.08, 0.08), barM); hb.position.set(CX, y, 3.5); CELL.add(hb); }
  door = new THREE.Group(); door.position.set(CX - 2.6, 0, 3.5); CELL.add(door);
  for (let x = 0.15; x < 1.2; x += 0.3) { const b = mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.6, 10), barM); b.position.set(x, 1.85, 0); door.add(b); }
  for (const y of [0.15, 1.2, 2.1, 3.6]) { const hb = mesh(new THREE.BoxGeometry(1.2, 0.08, 0.08), barM); hb.position.set(0.6, y, 0); door.add(hb); }
  const lock = mesh(rbox(0.16, 0.24, 0.14, 0.03), mat("#d9b23a", { metalness: 0.8, roughness: 0.3 })); lock.position.set(1.12, 1.2, 0.02); door.add(lock);
  // bunk bed on the left wall
  const bunkM = mat("#6a7088", { metalness: 0.6, roughness: 0.4 }), mattM = fabric("#4b6fd8");
  const frame = mesh(new THREE.BoxGeometry(1.0, 0.12, 2.4), bunkM); frame.position.set(CX - 2.9, 0.38, -1.2); CELL.add(frame);
  const matt = mesh(rbox(0.95, 0.14, 2.3, 0.05), mattM); matt.position.set(CX - 2.9, 0.5, -1.2); CELL.add(matt);
  for (const z of [-2.35, -0.05]) { const lg = mesh(new THREE.BoxGeometry(0.08, 0.38, 0.08), bunkM); lg.position.set(CX - 2.5, 0.19, z); CELL.add(lg); }
  const pil = mesh(new THREE.CapsuleGeometry(0.14, 0.5, 6, 12), fabric("#f2eefa")); pil.rotation.z = PI / 2; pil.position.set(CX - 2.9, 0.65, -2.1); CELL.add(pil);
  // toilet (simple)
  const toi = mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.45, 20), mat("#e8eef6", { roughness: 0.15, clearcoat: 1 })); toi.position.set(CX + 2.9, 0.23, 0.6); CELL.add(toi);
  // window (back wall) with outside view: sunset sky + palm silhouette
  winOut = canvasTex(512, 340, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2a0f5c"); gr.addColorStop(0.55, "#ff4f7b"); gr.addColorStop(0.8, "#ffa64d"); gr.addColorStop(1, "#3a1747"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#14081e"; g.beginPath(); g.moveTo(330, h); g.quadraticCurveTo(350, 180, 380, 120); g.lineTo(392, 124); g.quadraticCurveTo(364, 190, 350, h); g.fill(); for (let k = 0; k < 7; k++) { g.save(); g.translate(386, 118); g.rotate(-2.6 + k * 0.75); g.beginPath(); g.ellipse(48, 0, 50, 9, 0, 0, PI * 2); g.fill(); g.restore(); } g.fillStyle = "#14081e"; g.fillRect(0, h - 40, w, 40); for (let i = 0; i < 12; i++) g.fillRect(i * 44, h - 40 - hash(i) * 70, 36, 120); });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshBasicMaterial({ map: winOut, toneMapped: false })); win.position.set(CX - 0.4, 2.95, -3.99); CELL.add(win);
  for (let x = -0.6; x <= 0.61; x += 0.3) { const b = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 8), barM); b.position.set(CX - 0.4 + x, 2.95, -3.95); CELL.add(b); }
  // scratch wall (plan + tally marks), updated per frame
  wallCanvas = document.createElement("canvas"); wallCanvas.width = 1024; wallCanvas.height = 600; wallTex = new THREE.CanvasTexture(wallCanvas); wallTex.colorSpace = THREE.SRGBColorSpace;
  const wp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshBasicMaterial({ map: wallTex, transparent: true, depthWrite: false })); wp.position.set(CX - 1.75, 1.75, -3.99); CELL.add(wp);
  // dig hole in the back wall + dirt pile
  digHole = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: "#0a0610" })); digHole.position.set(CX + 3.33, DIG.y, DIG.z); digHole.rotation.y = -PI / 2; CELL.add(digHole);
  dirtPile = mesh(new THREE.ConeGeometry(1, 1, 20), mat("#6b4a2e", { roughness: 1 })); dirtPile.position.set(CX + 2.85, 0, -3.35); CELL.add(dirtPile);
  // floor hole (tunnel exit)
  holeDisk = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32), new THREE.MeshBasicMaterial({ color: "#07040a" })); holeDisk.rotation.x = -PI / 2; holeDisk.position.set(HOLE.x, 0.006, HOLE.z); CELL.add(holeDisk);
  holeRing = mesh(new THREE.TorusGeometry(0.66, 0.1, 8, 32), mat("#6b4a2e", { roughness: 1 })); holeRing.rotation.x = -PI / 2; holeRing.scale.z = 0.5; holeRing.position.set(HOLE.x, 0.02, HOLE.z); CELL.add(holeRing);
  // searchlight beam through the window + spot on the floor
  cellBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.9, 5.5, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#fff6c8", transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); CELL.add(cellBeam);
  beamSpot = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), new THREE.MeshBasicMaterial({ color: "#fff6c8", transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })); beamSpot.rotation.x = -PI / 2; CELL.add(beamSpot);
  // corridor: EXIT sign, neon on the far wall
  const ex = neonSign("EXIT  →", "#5dff8a", 2.2, 0.6, 170); ex.position.set(CX - 2.0, 3.2, 9.98); ex.rotation.y = PI; CELL.add(ex);
  const cn = neonSign("CELL BLOCK F", "#ff4fd8", 3.2, 0.7, 120); cn.position.set(CX + 1.3, 3.3, 9.98); cn.rotation.y = PI; CELL.add(cn);
  const cn2 = neonSign("BLOCK F", "#36e2ff", 2.2, 0.6, 150); cn2.position.set(CX + 1.6, 3.55, -3.98); CELL.add(cn2);
}
const cellLight = new THREE.PointLight("#d8c8ff", 0, 14, 1.2); cellLight.position.set(CX, 3.6, -0.5); scene.add(cellLight);
const cellPink = new THREE.PointLight("#ff4fd8", 0, 9, 1.4); cellPink.position.set(CX - 2.8, 3.4, -2); scene.add(cellPink);
const cellCyan = new THREE.PointLight("#36e2ff", 0, 9, 1.4); cellCyan.position.set(CX + 2.8, 0.8, 1); scene.add(cellCyan);
const corrLight = new THREE.PointLight("#ff7ad8", 0, 12, 1.3); corrLight.position.set(CX, 3.4, 7); scene.add(corrLight);
function drawWall(ts) {
  const g = wallCanvas.getContext("2d"), w = 1024, h = 600; g.clearRect(0, 0, w, h);
  g.strokeStyle = "rgba(235,230,250,0.85)"; g.fillStyle = "rgba(235,230,250,0.85)"; g.lineWidth = 9; g.lineCap = "round";
  const k = seg(ts, 7.9, 9.0); // plan written progressively
  if (k > 0) {
    g.save(); g.beginPath(); g.rect(0, 0, w * k, h); g.clip();
    g.font = "900 86px Inter"; g.fillText("THE PLAN:", 40, 100); g.font = "800 66px Inter";
    g.fillText("1. SPOON", 60, 200); g.fillText("2. DIG", 60, 290); g.fillText("3. FREEDOM!", 60, 380);
    g.beginPath(); g.arc(640, 330, 70, 0, PI * 2); g.stroke(); g.beginPath(); g.moveTo(700, 380); g.lineTo(820, 500); g.stroke(); // spoon doodle
    g.restore();
  }
  const days = ts >= 13 ? 3 : ts >= 11 ? 2 : ts >= 9 ? 1 : 0;
  for (let d = 0; d < days; d++) { const x = 760 + d * 60; g.beginPath(); g.moveTo(x, 60); g.lineTo(x - 10, 200); g.stroke(); }
  wallTex.needsUpdate = true;
}

/* ---------- TUNNEL (x = -400, along z) ---------- */
const TUNNEL = new THREE.Group(); scene.add(TUNNEL);
{
  const dirt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#4a3222"; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const c = Math.random(); g.fillStyle = c > 0.7 ? "rgba(120,86,56,0.5)" : "rgba(20,12,8,0.4)"; g.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 5, 3 + Math.random() * 5); } for (let i = 0; i < 40; i++) { g.fillStyle = "#6e6a70"; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 8 + Math.random() * 14, 6 + Math.random() * 8, 0, 0, PI * 2); g.fill(); } });
  dirt.wrapS = dirt.wrapT = THREE.RepeatWrapping; dirt.repeat.set(3, 8);
  const tube = mesh(new THREE.CylinderGeometry(1.25, 1.25, 30, 32, 1, true), mat("#ffffff", { map: dirt, roughness: 1, side: THREE.BackSide }), false);
  tube.rotation.x = PI / 2; tube.position.set(TX, 1.05, 0); TUNNEL.add(tube);
  const fl = mesh(new THREE.PlaneGeometry(2.2, 30), mat("#ffffff", { map: dirt, roughness: 1 }), false); fl.rotation.x = -PI / 2; fl.position.set(TX, 0.0, 0); TUNNEL.add(fl);
  // wooden supports + string lights (neon-ish)
  for (let z = -12; z <= 12; z += 3) {
    const beamM = mat("#7a5634", { roughness: 0.9 });
    for (const s of [-1, 1]) { const p = mesh(new THREE.BoxGeometry(0.14, 2.0, 0.14), beamM, false); p.position.set(TX + s * 0.95, 1.0, z); TUNNEL.add(p); }
    const top = mesh(new THREE.BoxGeometry(2.1, 0.14, 0.14), beamM, false); top.position.set(TX, 2.0, z); TUNNEL.add(top);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: (z / 3) % 2 ? "#ff4fd8" : "#36e2ff", toneMapped: false })); bulb.position.set(TX, 1.88, z); TUNNEL.add(bulb);
  }
}
const tunLights = [0, 1, 2].map((i) => { const l = new THREE.PointLight(i % 2 ? "#36e2ff" : "#ff4fd8", 0, 6, 1.5); l.position.set(TX, 1.7, -3 + i * 3); scene.add(l); return l; });
const lantern = new THREE.PointLight("#ffb46a", 0, 5, 1.6); scene.add(lantern);

/* ---------- spoon (in strawberry's right fist) ---------- */
const SPOON = new THREE.Group();
{
  const sm = mat("#e8e8f2", { metalness: 1, roughness: 0.15 });
  const handle = mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.3, 10), sm); handle.rotation.x = PI / 2; handle.position.z = 0.12; SPOON.add(handle);
  const bowl = mesh(new THREE.SphereGeometry(0.06, 16, 10), sm); bowl.scale.set(1, 0.35, 1.4); bowl.position.z = 0.32; SPOON.add(bowl);
}
SB.arms[1].fist.add(SPOON);

/* ---------- voice envelopes (from ep3_vo.js) ---------- */
function talk(who, ts) { const v = VO[who]; if (!v) return 0; const i = Math.floor((ts - v.t0) * 30); return i >= 0 && i < v.env.length ? v.env[i] : 0; }
const speaking = (who, ts) => { const v = VO[who]; return v && ts >= v.t0 && ts < v.t0 + v.env.length / 30; };

/* ---------- timeline helpers ---------- */
const copState3 = (ts) => ({ x: LANE2, z: lerp(-6, -34, eo(seg(ts, 2, 3.8))) });
function crawl(c, ts, z0, speed, hipY, pitch, stuck = 0) {
  const ph = ts * 5.5 + z0;
  const z = z0 + speed * (ts - 15) - stuck;
  placeIn(c, scene, TX, 0, z, 0); c.hips.position.y = hipY + 0.03 * S(ph * 2); c.torso.rotation.set(pitch, 0, 0.06 * S(ph)); c.neck.rotation.set(-pitch * 0.8, 0.15 * S(ph * 0.5), 0);
  c.root.updateMatrixWorld(true);
  const hand = (i) => { const s = i ? 1 : -1, q = ph + i * PI; return c.root.localToWorld(V(s * 0.32, 0.12 + Math.max(0, S(q)) * 0.12, 0.85 + 0.18 * C(q))); };
  setArmWorld(c, 0, hand(0), V(-0.9, 0, -0.3)); setArmWorld(c, 1, hand(1), V(0.9, 0, -0.3));
  c.legs.forEach((L, i) => { const q = ph + i * PI; L.foot.set(L.s * 0.28, 0.06 + Math.max(0, S(q)) * 0.06, -0.55 + 0.12 * C(q)); L.pitch = 1.1; });
}
function walkTo(c, ts, t0, t1, a, b, ry) { const k = ss(seg(ts, t0, t1)); placeIn(c, CELL, 0, 0, 0, ry); c.root.position.copy(lerpV(a, b, k)); if (k > 0 && k < 1) c.legs.forEach((L, i) => { const q = ts * PI * 2 * 1.6 + i * PI; L.foot.set(L.s * c.o.footX * 0.8, Math.max(0, S(q)) * 0.12, 0.18 * C(q)); L.pitch = 0; }); else standLegs(c); return k; }
function riseFromHole(c, ts, t0, to, ry) { const k = eo(seg(ts, t0, t0 + 0.55)); placeIn(c, CELL, 0, 0, 0, ry); c.root.position.set(HOLE.x, lerp(-2.4, 0, k), HOLE.z); if (k < 1) { c.legs.forEach((L) => { L.foot.set(L.s * 0.25, -0.2, 0); L.pitch = 0; }); } }
const cellP = (x, z) => V(CX + x, 0, z);

/* ---------- STRAWBERRY ---------- */
function animSB(c, ts) {
  c.arms.forEach((A) => (A.point = false)); SPOON.visible = ts >= 6.6;
  let f = { open: 0.8 * blink(ts, 0.3), slant: 0.5, brow: 0.4, mouth: "angry", mo: 0.4, lx: 0, ly: 0 };
  const fury = { open: 0.75, slant: 0.85, brow: 0.8, mouth: "angry", mo: 0.9, mw: 0.12, lx: 0, ly: 0, glow: 1 };
  if (ts < 5) { // back seat of the police car
    placeIn(c, COPS[0], -0.72, 0.45, -1.45, 0); sitLegs(c); c.torso.rotation.set(0.1, 0, 0); c.neck.rotation.set(0.2, 0, 0);
    arms(c, V(-0.15, 0.55, 0.45), V(0.15, 0.55, 0.45)); f = { ...f, ly: -0.3 };
  } else if (ts < 6.6) { // in the cell, arms crossed, behind pineapple
    placeIn(c, CELL, CX - 1.2, 0, 1.3, 0.25); standLegs(c); c.torso.rotation.set(0, 0, 0); c.neck.rotation.set(0, 0.2, 0);
    arms(c, V(0.25, 0.75, 0.38), V(-0.25, 0.78, 0.4)); f = { ...f, lx: 0.4 };
  } else if (ts < 9) { // "I have a plan." then scratches the wall
    const turn = ss(seg(ts, 7.9, 8.3));
    placeIn(c, CELL, CX - 1.3, 0, lerp(-1.7, -3.05, turn), lerp(0.15, PI - 0.25, turn)); standLegs(c); c.torso.rotation.set(0.05, 0, 0); c.neck.rotation.set(0, 0, 0);
    if (ts < 7.9) { arms(c, V(-0.4, 0.55, 0.3), V(0.38, 1.25, 0.4)); const tk = talk("sb", ts); f = { open: 0.85, slant: 0.35, brow: 0.35, mouth: "grin", mo: 0.35 + 0.9 * tk, mw: 0.05, lx: 0, ly: 0.05 }; }
    else { const sc = S(ts * 22); arms(c, V(-0.4, 0.6, 0.3), V(0.1 + 0.25 * seg(ts, 8.3, 9) + 0.04 * sc, 0.95 + 0.06 * S(ts * 11), 0.55)); f = { ...f, ly: 0.1, mouth: "grin", mo: 0.5 }; }
  } else if (ts < 15) { // digging, day 1..3 (freeze when the searchlight passes)
    const caught = ts > 12.25 && ts < 13.0;
    placeIn(c, CELL, CX + 2.45, 0, DIG.z + 0.1, -0.25); c.root.updateMatrixWorld(true);
    if (caught) { standLegs(c); c.hips.position.y = c.o.hipY; c.torso.rotation.set(-0.05, 0, 0); c.neck.rotation.set(0, 0, 0); arms(c, V(-0.3, 0.45, -0.25), V(0.3, 0.45, -0.25)); f = { open: 1, slant: 0, brow: -0.3, browY: 0.04, mouth: "grin", mo: 0.25, mw: -0.3, lx: -0.6, ly: 0 }; }
    else {
      c.hips.position.y = c.o.hipY - 0.22; c.legs.forEach((L) => { L.foot.set(L.s * 0.42, 0, 0.1); L.pitch = 0; }); c.torso.rotation.set(0.2, 0.35, -0.3); c.neck.rotation.set(-0.1, -0.1, 0.15);
      const sc = 0.07 * S(ts * 26), tired = ts > 13 ? 1 : 0;
      setArmWorld(c, 1, DIG.clone().add(V(-0.25, 0.05 + sc * 0.5, 0.1 + sc)), V(0.9, -0.4, -0.2)); c.arms[0].target.set(-0.35, 0.55, 0.35);
      f = { open: tired ? 0.45 : 0.75, slant: 0.6, brow: 0.6, mouth: "angry", mo: 0.6 + 0.2 * S(ts * 13), lx: 0, ly: 0.2 };
    }
  } else if (ts < 19) { crawl(c, ts, 0, 0.9, 0.42, 1.15); f = { ...f, open: 0.9, ly: -0.2, mouth: "angry", mo: 0.6 }; }
  else { // pops out of the hole, realizes, fury
    riseFromHole(c, ts, 19.0, null, 0.2);
    if (ts > 19.7) { const k = walkTo(c, ts, 19.7, 20.3, V(HOLE.x, 0, HOLE.z), cellP(-0.8, -1.3), 0.1); }
    if (ts >= 24) { const k = ss(seg(ts, 24, 24.5)); placeIn(c, CELL, 0, 0, 0, lerp(0.1, 0.45, k)); c.root.position.copy(cellP(-0.8, -1.3)); }
    if (ts >= 25.7) { const k = ss(seg(ts, 25.7, 26.6)); c.root.position.copy(lerpV(cellP(-0.8, -1.3), cellP(-0.55, 1.95), k)); c.root.rotation.y = lerp(0.45, 0.05, k); if (k > 0 && k < 1) c.legs.forEach((L, i) => { const q = ts * PI * 2 * 1.8 + i * PI; L.foot.set(L.s * 0.28, Math.max(0, S(q)) * 0.12, 0.18 * C(q)); }); }
    c.torso.rotation.set(0, 0, 0); c.neck.rotation.set(0, 0, 0);
    if (ts < 19.6) { arms(c, V(-0.6, 1.0, 0.3), V(0.6, 1.25, 0.3)); f = { open: 0.9, slant: -0.2, brow: -0.3, mouth: "grin", mo: 1.0, lx: 0, ly: 0.1 }; }
    else if (ts < 20.9) { arms(c, V(-0.7, 1.15, 0.2), V(0.7, 1.35, 0.25)); f = { open: 0.95, slant: -0.25, brow: -0.35, mouth: "grin", mo: 1.1 + 0.1 * S(ts * 20), mw: 0.08, lx: 0.3 * S(ts * 3), ly: 0.1 }; }
    else if (ts < 22) { arms(c, V(-0.35, 0.5, 0.3), V(0.35, 0.65, 0.3)); c.neck.rotation.set(0, 0.6 * S((ts - 20.9) * 4), 0); f = { open: 1, slant: 0, brow: -0.2, mouth: "yell", mo: 0.3, lx: 0.6 * S((ts - 20.9) * 4), ly: 0 }; }
    else if (ts < 24) { arms(c, V(-0.4, 0.7, 0.35), V(0.4, 0.75, 0.35)); f = { ...fury, mo: 0.5, glow: seg(ts, 22, 22.4) }; c.torso.rotation.set(0.05 * S(ts * 30), 0, 0); }
    else if (ts < 26.2) { arms(c, V(-0.35, 0.55, 0.3), V(0.35, 0.75, 0.35)); f = { open: 1, slant: 0, brow: -0.4, browY: 0.05, mouth: "yell", mo: 0.7, lx: -0.5, ly: 0 }; }
    else { const shake = 0.04 * S(ts * 40); arms(c, V(-0.45, 0.7 + shake, 0.35), V(0.45, 0.9 + shake, 0.4)); c.torso.rotation.set(0.08, 0, shake); f = { ...fury, mo: 1.0 + 0.15 * S(ts * 30), glow: 1 }; }
  }
  c.setFace(f);
}

/* ---------- BANANA ---------- */
function animBN(c, ts) {
  c.arms.forEach((A) => (A.point = false)); c.head.scale.set(1, 1, 1);
  let f = { open: 0.9 * blink(ts, 1.1), slant: -0.2, brow: -0.25, mouth: "grin", mo: 0.85, lx: 0, ly: 0 };
  const horror = { open: 1, slant: 0, brow: -0.5, browY: 0.06, mouth: "yell", mo: 1.1, lx: 0, ly: 0 };
  if (ts < 5) { placeIn(c, COPS[0], 0.05, 0.45, -1.45, 0); sitLegs(c); c.torso.rotation.set(-0.05, 0, 0); arms(c, V(-0.2, 0.75, 0.5), V(0.2, 0.75, 0.5)); f = { ...f, lx: 0.4 * S(ts * 2) }; }
  else if (ts < 15) { // chilling on the bunk the whole time
    placeIn(c, CELL, CX - 2.75, 0.05, -1.0, PI / 2 - 0.25); sitLegs(c); c.torso.rotation.set(-0.12, 0, 0); c.neck.rotation.set(0, -0.6, 0.05 * S(ts * 1.5));
    arms(c, V(-0.3, 0.25, 0.25), V(0.3, 0.25, 0.25)); const sleepy = ts > 11 && ts < 15 && !(ts > 12.25 && ts < 13);
    f = sleepy ? { open: 0.12, slant: -0.1, brow: -0.2, mouth: "grin", mo: 0.3, lx: 0, ly: -0.3 } : { ...f, lx: -0.4 };
    if (ts > 12.25 && ts < 13) f = { ...horror, mo: 0.5, lx: 0.5 };
  } else if (ts < 19) { crawl(c, ts, -1.9, 0.9, 0.28, 1.35); f = { ...f, mouth: "grin", mo: 0.6, ly: -0.1 }; }
  else {
    if (ts < 21.6) { placeIn(c, CELL, HOLE.x, -3, HOLE.z, 0); standLegs(c); }
    else riseFromHole(c, ts, 21.0, null, 0);
    if (ts >= 21.6) walkTo(c, ts, 22.5, 23.6, V(HOLE.x, 0, HOLE.z), cellP(-2.0, 2.85), lerp(0, -0.7, ss(seg(ts, 22.3, 22.6))));
    c.torso.rotation.set(0, 0, 0.06 * S(ts * 2.5)); c.neck.rotation.set(0, 0, 0);
    arms(c, V(-0.35, 0.75, 0.3), V(0.35, 0.75, 0.3)); f = { open: 0.85, slant: -0.25, brow: -0.3, mouth: "grin", mo: 0.7, lx: 0.2 * S(ts * 2), ly: 0 };
    if (ts >= 23.6) { // leans back on the door -> it swings open -> stumbles out
      const lean = ss(seg(ts, 23.6, 24.0)), fall = eo(seg(ts, 24.2, 25.0));
      placeIn(c, CELL, 0, 0, 0, PI); c.root.position.copy(lerpV(cellP(-2.0, 2.95), cellP(-1.45, 4.4), fall));
      if (fall > 0 && fall < 1) c.legs.forEach((L, i) => { const q = ts * PI * 2 * 2.5 + i * PI; L.foot.set(L.s * 0.3, Math.max(0, S(q)) * 0.15, -0.2 * C(q)); L.pitch = 0; }); else standLegs(c);
      c.torso.rotation.set(-0.22 * lean * (1 - fall) - 0.25 * S(PI * fall), 0, 0); c.neck.rotation.set(0, 0, 0);
      arms(c, V(-0.55, 0.9 + 0.5 * S(PI * fall), 0.1), V(0.55, 0.9 + 0.5 * S(PI * fall), 0.1));
      f = fall > 0 && fall < 1 ? { ...horror, mo: 1.0 } : { open: 0.6, slant: -0.3, brow: -0.3, mouth: "grin", mo: 0.6, lx: 0, ly: 0 };
      if (ts >= 25.0) { // turns around (now outside), "Uh... guys?"
        const k = ss(seg(ts, 25.0, 25.4)); c.root.rotation.y = ts < 26.2 ? lerp(PI, PI + 0.38, k) : 0.1; c.torso.rotation.set(0, 0, 0);
        const tk = talk("bn", ts); arms(c, V(-0.25, 0.85, 0.35), V(0.55, 1.35, 0.3)); c.arms[1].point = ts > 25.4;
        f = { open: 0.9, slant: -0.3, brow: -0.45, browY: 0.04, mouth: "grin", mo: 0.35 + 0.9 * tk, mw: -0.15, lx: 0.3, ly: 0 };
        if (!speaking("bn", ts) && ts > 26.8) f = { open: 0.9, slant: -0.3, brow: -0.45, browY: 0.04, mouth: "grin", mo: 0.55, mw: -0.2, lx: 0.45, ly: 0 };
      }
    }
  }
  c.setFace(f);
}

/* ---------- PINEAPPLE ---------- */
function animPA(c, ts) {
  c.arms.forEach((A) => (A.point = false));
  let f = { open: 0.85 * blink(ts, 2.2), slant: 0.4, brow: 0.35, mouth: "angry", mo: 0.5, lx: 0, ly: 0 };
  const horror = { open: 1, slant: 0, brow: -0.35, browY: 0.05, mouth: "yell", mo: 1.1, lx: 0, ly: 0 };
  const jig = (k) => c.leaves.forEach((l) => { l.tiltG.rotation.x = l.base + k * S(ts * 10 + l.ph); });
  jig(0.05);
  if (ts < 5) { placeIn(c, COPS[0], 0.78, 0.45, -1.45, 0); sitLegs(c); c.torso.rotation.set(0.05, 0, 0); arms(c, V(-0.2, 0.6, 0.45), V(0.2, 0.6, 0.45)); f = { ...f, slant: 0.6, brow: 0.6 }; }
  else if (ts < 9) { // grips the bars and yells "LET US OUT!!!"
    placeIn(c, CELL, CX + 0.9, 0, 3.0, 0); standLegs(c); c.root.updateMatrixWorld(true);
    const tk = talk("pa", ts), shake = speaking("pa", ts) ? 0.05 * S(ts * 38) : 0;
    c.torso.rotation.set(0.12, 0, shake); c.neck.rotation.set(-0.1, 0, 0);
    setArmWorld(c, 0, V(CX + 0.6 + shake, 1.45, 3.42), V(-0.9, -0.5, -0.3)); setArmWorld(c, 1, V(CX + 1.2 + shake, 1.5, 3.42), V(0.9, -0.5, -0.3));
    f = { open: 0.75, slant: 0.7, brow: 0.7, mouth: "yell", mo: 0.3 + 1.1 * tk, mw: 0.1, lx: 0, ly: 0 }; jig(0.06 + 0.2 * tk);
    if (ts > 6.6) { f = { ...f, mouth: "angry", mo: 0.4 }; }
  } else if (ts < 15) { // lookout under the window
    placeIn(c, CELL, CX - 0.35, 0, -2.75, PI); standLegs(c); c.torso.rotation.set(0, 0, 0); c.neck.rotation.set(-0.35, 0, 0);
    arms(c, V(-0.35, 0.65, 0.35), V(0.35, 0.65, 0.35));
    if (ts > 12.25 && ts < 13) { placeIn(c, CELL, CX - 0.35, 0, -2.75, PI - 2.4); c.neck.rotation.set(0, 0, 0); arms(c, V(-0.3, 0.5, -0.2), V(0.3, 0.5, -0.2)); f = { ...horror, mo: 0.4, lx: 0 }; jig(0.2); }
  } else if (ts < 19) { const stuck = ts > 16.6 && ts < 17.8 ? 0.9 * (ts - 16.6) : ts >= 17.8 ? 1.08 : 0; crawl(c, ts, -3.9, 0.9, 0.42, 1.15, stuck); f = ts > 16.6 && ts < 17.9 ? { ...horror, mo: 1.2 + 0.1 * S(ts * 30) } : { ...f, ly: -0.2 }; jig(ts > 16.6 && ts < 17.9 ? 0.35 : 0.08); }
  else {
    if (ts < 20.2) { placeIn(c, CELL, HOLE.x, -3, HOLE.z, 0); standLegs(c); }
    else riseFromHole(c, ts, 20.2, null, -0.2);
    if (ts > 20.8) walkTo(c, ts, 20.8, 21.4, V(HOLE.x, 0, HOLE.z), cellP(1.0, -1.2), -0.2);
    c.torso.rotation.set(0, 0, 0); c.neck.rotation.set(0, 0, 0); arms(c, V(-0.4, 0.6, 0.3), V(0.4, 0.6, 0.3));
    f = ts < 21.6 ? { open: 0.9, slant: -0.1, brow: -0.1, mouth: "grin", mo: 0.9, lx: -0.3, ly: 0 } : ts < 24 ? { ...horror, mo: 0.4, lx: -0.4 } : { ...horror, mo: 0.6, lx: -0.6 };
    if (ts >= 25.8) { const k = ss(seg(ts, 25.8, 26.7)); c.root.position.copy(lerpV(cellP(1.0, -1.2), cellP(0.45, 2.0), k)); c.root.rotation.y = lerp(-0.2, -0.15, k); arms(c, V(-0.6, 1.15 + 0.08 * S(ts * 20), 0.3), V(0.6, 1.2 + 0.08 * S(ts * 20 + 1), 0.3)); f = { ...horror, mo: 1.3 + 0.12 * S(ts * 30), mw: 0.12, lx: -0.3 }; jig(0.3); }
  }
  c.setFace(f);
}

/* ---------- scene switching ---------- */
function setScene3(where, focus) {
  const indoor = where === "cell" || where === "tunnel";
  setScene(indoor ? "inside" : where, focus);
  INSIDE.visible = false; CELL.visible = where === "cell"; TUNNEL.visible = where === "tunnel"; JUICE_OFF();
  insideLight.intensity = 0; pedLight.intensity = 0; storeLight.intensity = 0;
  cellLight.intensity = where === "cell" ? 14 : 0; cellPink.intensity = where === "cell" ? 10 : 0; cellCyan.intensity = where === "cell" ? 8 : 0; corrLight.intensity = where === "cell" ? 10 : 0;
  tunLights.forEach((l) => (l.intensity = where === "tunnel" ? 5 : 0)); lantern.intensity = where === "tunnel" ? 7 : 0;
  if (where === "cell") { key.color.set("#ffb47a"); key.intensity = 1.5; scene.background.set("#1a1430"); scene.fog.color.set("#1a1430"); scene.fog.near = 10; scene.fog.far = 26; }
  if (where === "tunnel") { key.intensity = 0.25; scene.background.set("#0a0608"); scene.fog.color.set("#0a0608"); scene.fog.near = 3; scene.fog.far = 11; }
}
function JUICE_OFF() {}

/* ---------- camera ---------- */
function shot(t, ts) {
  const tt = t < 2 || t >= FREEZE ? FREEZE - 0.001 : t;
  if (tt < 5) { const k = eio(seg(tt, 2, 5)), cp = copState3(tt); return { where: "street", pos: lerpV(V(SX - 4.8, 2.0, -21), V(SX - 4.2, 2.6, -24), k), look: lerpV(V(SX + 3, 2.2, -30), V(SX + 6, 3.4, -36), k), focus: V(cp.x, 0, cp.z) }; }
  if (tt < 6.6) { const k = eio(seg(tt, 5, 6.6)); return { where: "cell", pos: lerpV(V(CX + 0.95, 1.95, 6.6), V(CX + 0.95, 2.0, 6.0), k), look: V(CX + 0.75, 1.55, 2.5), focus: V(CX, 0, 1) }; }
  if (tt < 9) { const k = eio(seg(tt, 6.6, 9)); return { where: "cell", pos: lerpV(V(CX - 0.6, 1.9, 3.0), V(CX - 0.9, 1.95, 2.6), k), look: lerpV(V(CX - 1.4, 1.45, -1.8), V(CX - 1.6, 1.6, -3.2), k), focus: V(CX - 1, 0, -2) }; }
  if (tt < 15) { const k = (tt - 9) / 6; return { where: "cell", pos: V(CX + 1.3 + 0.2 * k, 1.75, 3.25 - 0.3 * k), look: V(CX + 2.25, 1.35, -2.2), focus: V(CX + 2, 0, -2) }; }
  if (tt < 19) { const z = 0.9 * (tt - 15); return { where: "tunnel", pos: V(TX + 0.2, 1.4, z + 4.8), look: V(TX, 0.75, z - 1.8), focus: V(TX, 0, z) }; }
  if (tt < 21.7) { const k = eio(seg(tt, 19, 21.7)); return { where: "cell", pos: lerpV(V(CX + 0.5, 1.9, 2.9), V(CX + 0.3, 2.05, 3.25), k), look: V(CX + 0.1, 1.05, -1.1), focus: V(CX, 0, 0), fov: 48 }; }
  if (tt < 23.6) return { where: "cell", pos: V(CX + 0.2, 2.1, 3.3), look: V(CX + 0.1, 1.05, -1.2), focus: V(CX, 0, 0), fov: 50 };
  if (tt < 26.2) { const k = eio(seg(tt, 23.6, 26.2)); return { where: "cell", pos: lerpV(V(CX - 2.95, 1.9, 0.2), V(CX - 2.9, 2.1, -0.7), k), look: lerpV(V(CX - 1.8, 1.2, 3.8), V(CX - 1.6, 1.45, 4.2), k), focus: V(CX - 1, 0, 2) }; }
  const k = eio(seg(tt, 26.2, 28.6)); return { where: "cell", pos: lerpV(V(CX - 0.8, 1.85, 9.85), V(CX - 0.85, 1.8, 9.4), k), look: V(CX - 0.85, 1.3, 2.0), focus: V(CX - 0.6, 0, 3) };
}

/* ---------- overlay ---------- */
function overlay(t, ts, where) {
  const g = octx, w = out.width, h = out.height, s = SCALE;
  const big = (txt, y, size, col, a, rot = 0, sc = 1) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(w / 2, y * s); g.rotate(rot); g.scale(sc, sc); g.font = `italic 900 ${size * s}px Inter`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = size * 0.17 * s; g.strokeStyle = "#0b0912"; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); };
  const pop = (t0) => 1 + 0.25 * Math.exp(-(t - t0) * 9) * C((t - t0) * 20);
  const frozen = t < 2 || t >= FREEZE;
  // day-change blackouts
  for (const d of [11, 13]) { const a = 1 - Math.abs(ts - d) / 0.22; if (a > 0 && !frozen) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, w, h); } }
  if (!frozen && ts < 4.7) { const flash = Math.floor(t * 6) % 2; for (let i = 0; i < 5; i++) drawStar(g, w - (70 + (4 - i) * 78) * s, 110 * s, 32 * s, ts < 3.6 || flash); }
  if (frozen) { big("WE DUG", 300, 150, "#ffffff", 1, -0.05); big("FOR 3 DAYS...", 445, 130, "#ffd23a", 1, -0.05, 1 + 0.02 * S(t * 6)); return; }
  if (t < 3.5) big("3 DAYS EARLIER...", 250, 72, "#ffffff", seg(t, 2.0, 2.2) * (1 - seg(t, 3.3, 3.5)));
  if (t > 3.6 && t < 5) { big("BUSTED.", 320, 190, "#ff3344", 1 - seg(t, 4.85, 5), -0.05, pop(3.6)); big("HEIST CLUB  EP.3", 420, 60, "#ffffff", seg(t, 3.9, 4.1) * (1 - seg(t, 4.85, 5)), -0.05); }
  const vb = (who, txt, y, size, col) => { const v = VO[who]; if (!v) return; const t1 = v.t0 + v.env.length / 30 + 0.35; if (t > v.t0 && t < t1) big(txt, y, size, col, 1 - seg(t, t1 - 0.15, t1), -0.04, pop(v.t0)); };
  vb("pa", "LET US OUT!!!", 290, 122, "#ffd23a");
  vb("sb", "\"I HAVE A PLAN.\"", 280, 96, "#ffffff");
  if (t > 8.0 && t < 9) big("THE PLAN", 280, 150, "#ff4fd8", 1 - seg(t, 8.85, 9), -0.04, pop(8.0));
  [[9.15, 11, "DAY 1"], [11.25, 13, "DAY 2"], [13.25, 15, "DAY 3"]].forEach(([a, b, txt]) => { if (t > a && t < b) big(txt, 290, 170, "#36e2ff", 1 - seg(t, b - 0.15, b), -0.04, pop(a)); });
  if (t > 12.25 && t < 13) big("DON'T MOVE!", 1500, 110, "#ffffff", 1, 0.04, pop(12.25));
  if (t > 15.3 && t < 19) big("ALMOST THERE...", 280, 110, "#ffd23a", seg(t, 15.3, 15.5) * (1 - seg(t, 18.8, 19)), -0.04);
  if (t > 16.7 && t < 17.9) big("STUCK!!!", 430, 120, "#ff3344", 1, 0.05, pop(16.7));
  if (t > 19.3 && t < 20.9) big("FREEDOM!!!", 290, 170, "#7dff6a", 1 - seg(t, 20.7, 20.9), -0.05, pop(19.3));
  if (t > 21.0 && t < 22) big("WAIT...", 290, 150, "#ffffff", 1 - seg(t, 21.85, 22), -0.03, pop(21.0));
  if (t > 22 && t < 24) { big("THIS IS", 250, 120, "#ffffff", 1 - seg(t, 23.85, 24), -0.04, pop(22)); big("OUR CELL?!", 380, 140, "#ff3344", 1 - seg(t, 23.85, 24), -0.04, pop(22.1)); }
  vb("bn", "UH... GUYS?", 300, 120, "#ffe14a");
  if (t > 26.4 && t < FREEZE) big("IT WAS OPEN?!", 290, 122, "#ff3344", 1, 0.03, pop(26.4));
}

/* ---------- render ---------- */
function renderAt(t) {
  const ts = t < 2 || t >= FREEZE ? FREEZE - 0.001 : t;
  const cp = copState3(ts), cop = COPS[0];
  cop.position.set(cp.x, 0, cp.z); cop.rotation.set(0, 0, 0); cop.userData.wheels.forEach((w) => (w.rotation.x = (cp.z / 0.46) % (PI * 2))); cop.updateMatrixWorld(true);
  const sh = shot(t, ts);
  // hole, wall, door, beams
  const dk = ts < 9 ? 0 : ts < 15 ? seg(ts, 9, 15) : 1; digHole.scale.setScalar(0.05 + 0.4 * dk); digHole.visible = ts >= 9.2; dirtPile.scale.set(0.1 + 0.6 * dk, 0.05 + 0.5 * dk, 0.1 + 0.6 * dk); dirtPile.position.y = dirtPile.scale.y / 2; dirtPile.visible = ts >= 9.2;
  holeDisk.visible = holeRing.visible = ts >= 18.9; drawWall(ts);
  door.rotation.y = -1.45 * eo(seg(ts, 24.15, 25.0)) + 0.03 * S(PI * seg(ts, 25.0, 25.6));
  const sweep = seg(ts, 12.1, 13.15), beamOn = sweep > 0 && sweep < 1;
  cellBeam.visible = beamSpot.visible = beamOn; if (beamOn) { const fx = lerp(CX - 3, CX + 3.2, sweep), from = V(CX - 0.4, 2.95, -4.0), to = V(fx, 0, -1.2); cellBeam.position.copy(from).add(to).multiplyScalar(0.5); cellBeam.quaternion.setFromUnitVectors(V(0, 1, 0), from.clone().sub(to).normalize()); cellBeam.scale.y = from.distanceTo(to) / 5.5; beamSpot.position.set(fx, 0.01, -1.2); }
  towerBeam.rotation.set(0.9, 0, 0); towerBeam.rotation.y = 0; towerBeam.rotation.z = 0.6 * S(t * 1.6); towerBeam.rotation.x = 0.5 + 0.2 * S(t * 1.1);
  CAR.visible = false; BOX.visible = false;
  animPA(PA, ts); animBN(BN, ts); animSB(SB, ts);
  scene.updateMatrixWorld(true); SB.update(); BN.update(); PA.update();
  setScene3(sh.where, sh.focus || V());
  COPS.forEach((c, i) => (c.visible = sh.where === "street" && i === 0));
  const ph = Math.floor(t * 7) % 2; cop.userData.lights.red.visible = ph === 0; cop.userData.lights.blue.visible = ph === 1;
  copLights.forEach((l, i) => { l.intensity = sh.where === "street" ? (ph === i ? 30 : 4) : 0; l.position.set(cp.x + (i ? 0.5 : -0.5), 2.6, cp.z); });
  alarm.intensity = 0; lasers.forEach((L) => (L.gp.visible = false));
  if (sh.where === "tunnel") lantern.position.copy(SB.root.localToWorld(V(0, 1.3, 1.3)));
  puffs.forEach((p) => (p.visible = false)); stars.forEach((s) => (s.visible = false));
  // dirt puffs while digging
  if (ts > 9.2 && ts < 15 && !(ts > 12.25 && ts < 13)) for (let i = 0; i < 6; i++) { const p = puffs[i], u = ((ts * 2.2 + i / 6) % 1); p.visible = true; p.material.color.set("#a07850"); p.material.opacity = 0.8 * (1 - u); p.position.copy(DIG).add(V(-0.35 - u * 0.6, 0.1 + u * 0.4 * hash(i * 3), 0.2 + u * 0.6 * (hash(i) - 0.3))); p.scale.setScalar(0.12 + u * 0.25); }
  if (camera.fov !== (sh.fov || 40)) { camera.fov = sh.fov || 40; camera.updateProjectionMatrix(); }
  camera.position.copy(sh.pos); camera.lookAt(sh.look);
  if (t >= 2 && t < FREEZE) { const k = (ts > 26.4 ? 0.012 : 0) + (speaking("pa", ts) ? 0.01 : 0); camera.position.x += noise1(t * 1.3) * 0.02 + noise1(t * 31) * k; camera.position.y += noise1(t * 1.1 + 9) * 0.015 + noise1(t * 29 + 4) * k; }
  if (params.get("cam")) { const q = params.get("cam").split(",").map(Number); camera.position.set(q[0], q[1], q[2]); camera.lookAt(q[3], q[4], q[5]); }
  SKY.position.copy(camera.position); SUN.position.copy(camera.position).add(V(0, 12, -200)); SUN.lookAt(camera.position);
  if (BLOOM) composer.render(); else renderer.render(scene, camera);
  octx.drawImage(renderer.domElement, 0, 0);
  const g = octx, w = out.width, h = out.height, vg = g.createRadialGradient(w / 2, h * 0.48, w * 0.35, w / 2, h / 2, h * 0.65);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, `rgba(0,0,0,${sh.where === "tunnel" ? 0.7 : 0.45})`); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  overlay(t, ts, sh.where);
}
// make neon (unlit, non-tone-mapped) materials HDR-bright so only they cross the bloom threshold
if (BLOOM) { const seen = new Set(); scene.traverse((o) => { const m = o.material; if (!m || Array.isArray(m) || seen.has(m)) return; seen.add(m); if (!(m.isMeshBasicMaterial && m.toneMapped === false && m.fog !== false)) return; for (let q = o; q; q = q.parent) if (q === CAR || COPS.includes(q)) return; m.color.multiplyScalar(m.map ? 1.25 : 3.2); }); }
window.renderAt = renderAt; window.CH = { SB, BN, PA };
window.DUR = DUR;
window.frameData = () => out.toDataURL("image/jpeg", 0.95);
window.ready = true;
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
else renderAt(parseFloat(params.get("t") || "1.5"));
