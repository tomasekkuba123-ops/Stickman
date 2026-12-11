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
const VO = {"sb": [{"t0": 2.3, "env": [0.36, 0.82, 0.99, 0.98, 0.77, 0.81, 0.84, 0.89, 0.91, 0.85, 0.73, 0.53, 0.35, 0.36, 0.07, 0.03, 0.34, 0.51, 1, 1, 0.85, 0.77, 0.82, 0.72, 0.25, 0.12, 0.05, 0.24, 1, 0.78, 0.87, 0.91, 0.84, 0.51, 0.56, 0.84, 0.22, 0.16, 0.24, 0.21, 0.55, 0.68, 0.54, 0.4, 0.29, 0.2, 0.14, 0.14, 0.06, 0.05], "wav": "vo30_sb.wav"}, {"t0": 6.9, "env": [0.69, 1, 1, 1, 0.94, 0.82, 0.77, 0.76, 1, 1, 0.97, 0.95, 0.99, 0.69, 0.76, 0.83, 0.98, 0.97, 0.85, 0.85, 0.79, 0.75, 0.71, 0.64, 0.4, 0.5], "wav": "vo30_sb_1.wav"}, {"t0": 10.7, "env": [0.13, 0.19, 0.53, 0.57, 0.63, 0.36, 0.46, 1, 0.8, 0.77, 0.63, 0.53, 0.89, 1, 1, 1, 0.61, 0.53, 0.27, 0.01, 0.17, 0.51, 0.7, 0.69, 0.29, 0.05, 0.07, 0.07, 0.37, 0.71, 0.51, 0.27, 0.16, 0.11, 0.02, 0.04, 0.06], "wav": "vo30_sb_2.wav"}, {"t0": 14.4, "env": [0.34, 0.51, 0.57, 1, 0.94, 0.89, 1, 0.86, 0.22, 0.07, 0.07, 0.56, 1, 0.85, 0.32, 0.37, 0.25, 0.63, 0.48, 0.38, 0.48, 0.42, 0.38, 0.25, 0.07, 0.0, 0.0, 0.0, 0.16, 0.59, 0.7, 0.13, 0.19, 0.15, 0.38, 0.73, 0.83, 0.52, 0.36, 0.24, 0.21, 0.16, 0.14, 0.09, 0.04], "wav": "vo30_sb_3.wav"}, {"t0": 19.0, "env": [0.43, 1, 1, 1, 1, 0.87, 0.92, 0.85, 0.34, 0.7, 0.99, 1, 1, 1, 0.98, 1, 0.85, 0.77, 0.81, 0.52, 0.42], "wav": "vo30_sb_4.wav"}, {"t0": 22.6, "env": [0.82, 1, 0.52, 1, 1, 0.91, 0.86, 1, 1, 1, 1, 0.26, 0.26, 0.33, 0.75, 1, 1, 0.99, 0.8, 0.76, 0.81, 0.73, 0.79, 0.8, 0.66, 0.62, 0.61, 0.47, 0.21, 0.15], "wav": "vo30_sb_5.wav"}, {"t0": 25.1, "env": [0.35, 0.88, 0.99, 1, 0.8, 0.88, 0.95, 0.9, 1, 1, 1, 1, 0.28, 0.1, 0.51, 0.5, 1, 0.92, 0.77, 0.62, 0.52, 0.35, 0.31, 0.25, 0.1, 0.05, 0.05, 0.03], "wav": "vo30_sb_6.wav"}, {"t0": 26.6, "env": [0.92, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.82, 0.91, 1, 1, 1, 1, 0.98, 0.97, 0.89, 0.91, 0.8, 0.9, 0.79, 0.66, 0.33, 0.24], "wav": "vo30_pa_2.wav"}], "pa": [{"t0": 4.3, "env": [0.79, 1, 1, 0.96, 0.67, 0.72, 1, 0.83, 0.75, 0.81, 0.76, 0.86, 0.86, 0.83, 0.79, 0.65, 0.59, 0.46, 0.19], "wav": "vo30_pa.wav"}, {"t0": 6.9, "env": [0.69, 1, 1, 1, 0.94, 0.82, 0.77, 0.76, 1, 1, 0.97, 0.95, 0.99, 0.69, 0.76, 0.83, 0.98, 0.97, 0.85, 0.85, 0.79, 0.75, 0.71, 0.64, 0.4, 0.5], "wav": "vo30_sb_1.wav"}, {"t0": 12.7, "env": [0.82, 1, 1, 0.99, 1, 1, 1, 1, 1, 0.98, 0.81, 0.61, 1, 0.9, 0.91, 1, 0.94, 0.93, 0.75, 0.37, 0.48, 1, 1, 1, 0.88, 0.86, 0.69, 0.56, 0.38], "wav": "vo30_pa_1.wav"}, {"t0": 19.0, "env": [0.43, 1, 1, 1, 1, 0.87, 0.92, 0.85, 0.34, 0.7, 0.99, 1, 1, 1, 0.98, 1, 0.85, 0.77, 0.81, 0.52, 0.42], "wav": "vo30_sb_4.wav"}, {"t0": 26.6, "env": [0.92, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.82, 0.91, 1, 1, 1, 1, 0.98, 0.97, 0.89, 0.91, 0.8, 0.9, 0.79, 0.66, 0.33, 0.24], "wav": "vo30_pa_2.wav"}], "bn": [{"t0": 5.4, "env": [0.54, 0.76, 0.89, 1, 1, 0.45, 0.1, 0.28, 1, 1, 0.27, 0.21, 0.78, 0.69, 0.27, 0.15, 0.46, 0.76, 0.76, 0.77, 0.63, 0.52, 0.39, 0.12, 0.02, 0.06, 0.12, 0.11, 0.1, 0.05], "wav": "vo30_bn.wav"}, {"t0": 6.9, "env": [0.69, 1, 1, 1, 0.94, 0.82, 0.77, 0.76, 1, 1, 0.97, 0.95, 0.99, 0.69, 0.76, 0.83, 0.98, 0.97, 0.85, 0.85, 0.79, 0.75, 0.71, 0.64, 0.4, 0.5], "wav": "vo30_sb_1.wav"}, {"t0": 16.8, "env": [0.25, 0.61, 0.79, 0.91, 0.47, 0.32, 0.12, 0.05, 0.45, 1, 1, 1, 1, 1, 0.94, 0.43, 0.1, 0.2, 0.54, 0.48, 0.27, 0.6, 0.75, 0.3, 0.24, 0.78, 0.71, 0.6, 0.45, 0.51, 0.38, 0.26, 0.31, 0.23, 0.45, 0.36, 0.28, 0.25, 0.21, 0.15, 0.11, 0.11, 0.09], "wav": "vo30_bn_1.wav"}, {"t0": 19.0, "env": [0.43, 1, 1, 1, 1, 0.87, 0.92, 0.85, 0.34, 0.7, 0.99, 1, 1, 1, 0.98, 1, 0.85, 0.77, 0.81, 0.52, 0.42], "wav": "vo30_sb_4.wav"}, {"t0": 21.3, "env": [0.5, 1, 1, 1, 0.95, 0.45, 0.23, 0.1, 0.16, 0.98, 1.0, 0.74, 0.56, 0.27, 0.23, 0.09, 0.06, 0.03], "wav": "vo30_bn_2.wav"}, {"t0": 26.6, "env": [0.92, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.82, 0.91, 1, 1, 1, 1, 0.98, 0.97, 0.89, 0.91, 0.8, 0.9, 0.79, 0.66, 0.33, 0.24], "wav": "vo30_pa_2.wav"}]};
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

/* reaction library v2 (EP24): gasp, scream, shh, sigh, snore */
Object.assign(REACT.sb, {"gasp": {"env": [0.87, 1, 1, 1, 1, 1, 1, 1, 1, 0.95, 1, 0.96, 0.74, 0.38], "wav": "react_sb_gasp.wav"}, "scream": {"env": [0.78, 0.96, 1, 1, 1, 1, 1, 1, 1, 0.98, 0.96, 0.79, 0.69, 0.38, 0.4, 0.22], "wav": "react_sb_scream.wav"}, "shh": {"env": [0.71, 1, 0.27, 0.25, 0.91, 1, 0.63, 0.06, 0.21, 0.27, 1, 0.85, 0.58, 0.07, 0.22, 0.41, 0.64, 0.24, 0.09, 0.25, 0.59, 0.5, 0.25, 0.06, 0.19, 0.14, 0.63, 0.96, 0.48, 0.24, 0.14, 0.03, 0.03, 0.09, 0.12, 0.12, 0.09], "wav": "react_sb_shh.wav"}, "sigh": {"env": [0.46, 0.89, 1, 0.54, 0.06, 0.22, 0.55, 1, 0.72, 0.24, 0.15, 0.21, 1, 1, 0.87, 0.15, 0.15, 0.47, 0.94, 0.54, 0.08, 0.17, 0.66, 0.82, 0.56, 0.11, 0.15, 0.16, 0.57, 0.87, 0.79, 0.59, 0.47, 0.23, 0.02, 0.11, 0.11, 0.12, 0.07, 0.02, 0.01, 0.0, 0.0, 0.09, 0.71, 1, 1, 1, 0.63, 0.4, 0.19, 0.15, 0.12, 0.08, 0.04], "wav": "react_sb_sigh.wav"}, "snore": {"env": [0.68, 0.9, 0.41, 0.06, 0.47, 0.65, 0.46, 1, 1, 0.65, 0.67, 0.99, 1, 0.9, 0.71, 0.93, 0.87, 0.61, 0.81, 0.78, 0.66, 0.68, 0.46, 0.08, 0.11, 0.13, 0.61, 0.88, 0.75, 0.5, 0.35, 0.17, 0.05, 0.01, 0.0, 0.0, 0.01, 0.35, 0.56, 1, 0.91, 0.92, 0.98, 0.69, 0.68, 0.62, 0.44, 0.35, 0.27, 0.22, 0.12, 0.07, 0.05], "wav": "react_sb_snore.wav"}});
Object.assign(REACT.bn, {"gasp": {"env": [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.96, 0.6, 0.24, 0.16, 0.14], "wav": "react_bn_gasp.wav"}, "scream": {"env": [0.74, 1, 1, 1, 1, 1, 1, 1, 1, 0.97, 1, 0.84, 0.81, 0.58, 0.54, 0.21, 0.08, 0.04], "wav": "react_bn_scream.wav"}, "shh": {"env": [0.43, 0.7, 0.29, 0.36, 0.87, 1, 0.79, 0.11, 0.27, 0.79, 1, 0.81, 0.35, 0.17, 0.42, 0.68, 0.35, 0.06, 0.16, 0.41, 0.44, 0.25, 0.06, 0.14, 0.17, 0.46, 0.72, 0.6, 0.39, 0.26, 0.14, 0.02, 0.0, 0.04, 0.07, 0.07, 0.06], "wav": "react_bn_shh.wav"}, "sigh": {"env": [0.32, 0.4, 0.06, 0.18, 0.92, 1, 0.89, 0.22, 0.18, 0.64, 1, 1, 0.51, 0.11, 0.39, 0.88, 0.59, 0.13, 0.12, 0.66, 0.7, 0.36, 0.08, 0.1, 0.31, 0.61, 0.56, 0.51, 0.44, 0.24, 0.03, 0.07, 0.09, 0.08, 0.06, 0.05, 0.03, 0.03, 0.15, 0.45, 0.69, 0.83, 0.78, 0.55, 0.32, 0.17, 0.11, 0.1, 0.09, 0.03, 0.02, 0.02, 0.02], "wav": "react_bn_sigh.wav"}, "snore": {"env": [0.34, 0.72, 0.61, 0.04, 0.54, 0.45, 1, 1, 0.71, 0.84, 1, 1, 0.88, 0.86, 0.87, 0.67, 0.73, 0.68, 0.54, 0.5, 0.2, 0.12, 0.12, 0.6, 0.57, 0.49, 0.45, 0.28, 0.17, 0.02, 0.02, 0.02, 0.18, 0.41, 0.65, 0.66, 0.7, 0.77, 0.59, 0.59, 0.56, 0.41, 0.29, 0.24, 0.18, 0.14, 0.09, 0.1, 0.07], "wav": "react_bn_snore.wav"}});
Object.assign(REACT.pa, {"gasp": {"env": [0.76, 1, 1, 0.98, 0.98, 0.91, 0.9, 0.88, 0.91, 0.8, 0.72, 0.25, 0.35, 0.5], "wav": "react_pa_gasp.wav"}, "scream": {"env": [0.9, 1, 1, 1, 0.97, 1, 1, 0.99, 1, 1, 1, 1.0, 0.86, 0.83, 0.68, 0.25, 0.12], "wav": "react_pa_scream.wav"}, "shh": {"env": [0.64, 1, 0.74, 0.29, 0.29, 0.85, 0.85, 0.43, 0.17, 0.28, 0.28, 0.59, 0.73, 0.62, 0.31, 0.11, 0.29, 0.4, 0.4, 0.11, 0.13, 0.24, 0.5, 0.46, 0.14, 0.09, 0.19, 0.21, 0.66, 0.8, 0.55, 0.32, 0.17, 0.04, 0.07, 0.13, 0.11, 0.08, 0.03], "wav": "react_pa_shh.wav"}, "sigh": {"env": [0.84, 1, 1, 0.39, 0.29, 0.86, 0.85, 0.66, 0.57, 0.31, 0.2, 0.87, 0.81, 0.73, 0.52, 0.21, 0.61, 0.97, 0.59, 0.4, 0.37, 0.91, 0.77, 0.59, 0.37, 0.19, 0.22, 0.85, 0.81, 0.78, 0.78, 0.71, 0.31, 0.16, 0.15, 0.31, 0.57, 0.58, 0.65, 0.8, 0.78, 0.67, 0.47, 0.33, 0.3, 0.26, 0.27, 0.11], "wav": "react_pa_sigh.wav"}, "snore": {"env": [0.77, 1, 1, 0.56, 0.4, 0.57, 0.4, 1, 0.85, 0.73, 0.81, 0.9, 0.86, 0.81, 0.83, 0.9, 0.83, 0.8, 0.81, 0.82, 0.78, 0.81, 0.85, 0.68, 0.19, 0.16, 0.93, 0.9, 0.84, 0.77, 0.67, 0.62, 0.83, 0.93, 1, 0.91, 0.95, 0.85, 0.74, 0.77, 0.73, 0.57, 0.51, 0.49, 0.38, 0.29, 0.27, 0.16], "wav": "react_pa_snore.wav"}});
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

/* ---------- EP22 environment upgrade: haunted night kit ----------
   makeHaunted({size, clearR, trees, graves}) -> { group, update(ts, cam), moon, flash(ts, times) , heightAt }
   Dark rolling ground, drifting ground mist, a big moon with a halo (follows the camera far away), twisted dead trees,
   tilted gravestones, iron fence, circling bats, and a lightning helper: flash(ts, [t...]) -> 0..1 (double strike). */
function makeHaunted(o = {}) {
  const size = o.size || 160, clearR = o.clearR || 10, G = new THREE.Group();
  const hAt = (x, z) => { const r = Math.hypot(x, z); return r < clearR ? 0 : 0.6 * ss(clamp((r - clearR) / 12)) * (0.5 + 0.5 * S(x * 0.09) * C(z * 0.07)); };
  const gT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#2a2234"; g.fillRect(0, 0, w, w); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${60 + 50 * hash(i)},${50 + 40 * hash(i * 3)},${70 + 40 * hash(i * 5)},0.35)`; g.fillRect(hash(i * 7) * w, hash(i * 11) * w, 2 + 3 * hash(i), 2); } });
  gT.wrapS = gT.wrapT = THREE.RepeatWrapping; gT.repeat.set(size / 6, size / 6);
  const geo = new THREE.PlaneGeometry(size, size, 80, 80); geo.rotateX(-PI / 2); const P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, hAt(P.getX(i), P.getZ(i))); geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, mat("#ffffff", { map: gT, roughness: 1 })); ground.receiveShadow = true; G.add(ground);
  // moon + halo (placed relative to the camera in update)
  const moonT = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, w * 0.18, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(255,250,220,0.55)"); gr.addColorStop(1, "rgba(255,250,220,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); g.fillStyle = "#fff8dc"; g.beginPath(); g.arc(w / 2, w / 2, w * 0.2, 0, PI * 2); g.fill(); g.fillStyle = "rgba(200,190,160,0.5)"; for (const [x, y, r] of [[0.45, 0.45, 0.04], [0.56, 0.55, 0.03], [0.5, 0.6, 0.02]]) { g.beginPath(); g.arc(x * w, y * w, r * w, 0, PI * 2); g.fill(); } });
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonT, transparent: true, depthWrite: false, fog: false, toneMapped: false })); moon.scale.setScalar(60); G.add(moon);
  // dead trees
  const barkM = mat("#1c1620", { roughness: 0.95 }), trees = [];
  const branch = (parent, len, rad, depth, seed) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.6, rad, len, 6), barkM); b.position.y = len / 2; b.castShadow = true; const g = new THREE.Group(); g.add(b); parent.add(g);
    if (depth > 0) for (let k = 0; k < 2 + (hash(seed) > 0.5 ? 1 : 0); k++) { const c = new THREE.Group(); c.position.y = len * (0.6 + 0.35 * hash(seed + k)); c.rotation.set((hash(seed * 3 + k) - 0.5) * 1.6, hash(seed * 5 + k) * PI * 2, (hash(seed * 7 + k) - 0.5) * 1.6); g.add(c); branch(c, len * 0.62, rad * 0.6, depth - 1, seed * 1.7 + k * 3.1); } return g; };
  for (let i = 0; i < (o.trees || 14); i++) { const a = hash(i * 13.1) * PI * 2, r = clearR + 4 + hash(i * 7.7) * size * 0.3, x = C(a) * r, z = S(a) * r; const t = new THREE.Group(); t.position.set(x, hAt(x, z), z); t.rotation.y = hash(i) * 6; t.scale.setScalar(0.8 + 0.7 * hash(i * 3)); branch(t, 3.2, 0.28, 3, i + 1); G.add(t); trees.push(t); }
  // graves
  const stoneM = mat("#6a6878", { roughness: 0.9 }), graves = [];
  for (let i = 0; i < (o.graves || 26); i++) { const a = hash(i * 3.7 + 1) * PI * 2, r = clearR + 1.5 + hash(i * 9.1) * 16, x = C(a) * r, z = S(a) * r; const g = new THREE.Group(); g.position.set(x, hAt(x, z), z); g.rotation.set((hash(i) - 0.5) * 0.25, hash(i * 2) * 0.6 - 0.3, (hash(i * 4) - 0.5) * 0.25);
    if (i % 4 === 0) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.2, 0.14), stoneM); v.position.y = 0.6; const hb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 0.14), stoneM); hb.position.y = 0.85; g.add(v, hb); }
    else { const s_ = new THREE.Mesh(rbox(0.8, 1.0, 0.18, 0.08), stoneM); s_.position.y = 0.45; const top = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.18, 16, 1, false, 0, PI), stoneM); top.rotation.set(PI / 2, 0, PI / 2); top.position.y = 0.95; g.add(s_, top); }
    g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); G.add(g); graves.push(g); }
  // iron fence ring
  { const fM = mat("#14101a", { metalness: 0.6, roughness: 0.5 }); const n = 140, R = clearR + 20, bars = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 5), fM, n), tips = new THREE.InstancedMesh(new THREE.ConeGeometry(0.06, 0.18, 5), fM, n), m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, x = C(a) * R, z = S(a) * R, y = hAt(x, z); m4.makeTranslation(x, y + 0.8, z); bars.setMatrixAt(i, m4); m4.makeTranslation(x, y + 1.68, z); tips.setMatrixAt(i, m4); } G.add(bars, tips); }
  // mist: big soft sprites drifting low
  const mistT = canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(200,200,230,0.5)"); gr.addColorStop(1, "rgba(200,200,230,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const mist = []; for (let i = 0; i < 40; i++) { const s_ = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistT, transparent: true, opacity: 0.35, depthWrite: false })); s_.scale.set(9, 2.6, 1); G.add(s_); mist.push({ s: s_, a: hash(i * 2.3) * PI * 2, r: 3 + hash(i * 5.9) * 30, sp: 0.02 + 0.03 * hash(i) }); }
  // bats
  const batM = new THREE.MeshBasicMaterial({ color: "#08060c", side: THREE.DoubleSide }), bats = [];
  for (let i = 0; i < 12; i++) { const b = new THREE.Group(); for (const s_ of [-1, 1]) { const w = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(s_ * 0.45, 0.05, 0.12), V(s_ * 0.3, -0.02, -0.2), V(0, 0, 0), V(s_ * 0.45, 0.05, 0.12), V(s_ * 0.2, 0, 0.15)]), batM); w.userData.s = s_; b.add(w); } const body = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), batM); b.add(body); G.add(b); bats.push({ b, r: 5 + 9 * hash(i * 3), h: 5 + 6 * hash(i * 7), sp: 0.4 + 0.5 * hash(i * 11), ph: hash(i * 13) * 6 }); }
  const flash = (ts, times) => { let f = 0; for (const t0 of times) { const u = ts - t0; if (u >= 0 && u < 0.6) f = Math.max(f, u < 0.08 ? 1 : u < 0.16 ? 0.2 : u < 0.24 ? 0.85 : Math.exp(-(u - 0.24) * 9) * 0.85); } return f; };
  const update = (ts, cam) => {
    const cl = G.worldToLocal(cam.clone ? cam.clone() : V(cam.x, cam.y, cam.z)); moon.position.set(cl.x - 120, 70, cl.z - 160);
    for (const m of mist) { const a = m.a + ts * m.sp; m.s.position.set(C(a) * m.r, 0.7 + hAt(C(a) * m.r, S(a) * m.r), S(a) * m.r); }
    for (const b of bats) { const a = ts * b.sp + b.ph; b.b.position.set(C(a) * b.r, b.h + 0.6 * S(ts * 2 + b.ph), S(a) * b.r); b.b.rotation.y = -a; b.b.children.forEach((w) => { if (w.userData.s) w.rotation.z = w.userData.s * 0.9 * S(ts * 18 + b.ph); }); }
  };
  return { group: G, update, moon, trees, graves, bats, flash, heightAt: hAt };
}

/* ---------- space kit (EP25): starfield, planet + moon, a space station exterior and a module interior ----------
   makeSpace({ planetR, interiorAt }) -> { group (exterior, place it anywhere), interior (group, a 4 m wide module 14 m long along z),
     update(ts, cam) keeps stars/planet around the camera, station, planet, window (interior porthole mesh), hatch (interior door pivot), panels } */
function makeSpace(o = {}) {
  const G = new THREE.Group(), IN = new THREE.Group();
  // stars: points on a big sphere that follows the camera
  const N = 2600, sp = new Float32Array(N * 3), sc = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const u = hash(i * 1.7) * 2 - 1, a = hash(i * 3.3) * PI * 2, r = Math.sqrt(1 - u * u); sp.set([r * C(a) * 380, u * 380, r * S(a) * 380], i * 3); const w = 0.6 + 0.4 * hash(i * 5.1), tint = hash(i * 9.9); sc.set([w * (tint > 0.8 ? 1 : 0.85), w * 0.9, w * (tint < 0.2 ? 0.75 : 1)], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setAttribute("color", new THREE.BufferAttribute(sc, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, fog: false, toneMapped: false, depthWrite: false })); G.add(stars);
  // planet with clouds + atmosphere halo
  const pT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = "#1a4aa8"; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = hash(i * 2.1) * w, y = h * (0.15 + 0.7 * hash(i * 4.3)), r = 20 + 70 * hash(i * 7.7); g.fillStyle = hash(i) > 0.4 ? "#2a6a3a" : "#a08850"; g.beginPath(); g.ellipse(x, y, r * 1.6, r, hash(i * 3) * PI, 0, PI * 2); g.fill(); }
    g.fillStyle = "rgba(255,255,255,0.55)"; for (let i = 0; i < 160; i++) { const x = hash(i * 8.1) * w, y = h * hash(i * 6.2); g.beginPath(); g.ellipse(x, y, 30 + 60 * hash(i * 2.9), 6 + 8 * hash(i * 1.3), 0, 0, PI * 2); g.fill(); }
    g.fillStyle = "#eef4ff"; g.fillRect(0, 0, w, h * 0.06); g.fillRect(0, h * 0.94, w, h * 0.06); });
  const PR = o.planetR || 70;
  const planet = new THREE.Mesh(new THREE.SphereGeometry(PR, 64, 40), new THREE.MeshStandardMaterial({ map: pT, roughness: 0.9, fog: false })); G.add(planet);
  const haloT = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, w * 0.36, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(120,180,255,0.0)"); gr.addColorStop(0.08, "rgba(120,180,255,0.75)"); gr.addColorStop(1, "rgba(60,120,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(PR * 2.75); G.add(halo);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 20), new THREE.MeshStandardMaterial({ color: "#c8c4d0", roughness: 1, fog: false, map: canvasTex(256, 128, (g, w, h) => { g.fillStyle = "#b8b4c0"; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(80,76,90,${0.2 + 0.3 * hash(i)})`; g.beginPath(); g.arc(hash(i * 3) * w, hash(i * 7) * h, 3 + 10 * hash(i * 5), 0, PI * 2); g.fill(); } }) })); G.add(moon);
  // station: core modules, truss, solar wings, ring
  const station = new THREE.Group(); G.add(station);
  const hull = mat("#e8e8f0", { roughness: 0.45, metalness: 0.3 }), dark = mat("#2a2a34", { roughness: 0.6, metalness: 0.5 }), gold = mat("#d8a840", { roughness: 0.35, metalness: 0.9 });
  const panelT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = "#14286a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#5a8ae0"; g.lineWidth = 3; for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
  const mod = (r, len, x, y, z, rx = PI / 2, rz = 0, m = hull) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 28), m); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); c.castShadow = true; station.add(c); for (const s of [-1, 1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.04, 0.08, 8, 28), dark); ring.position.set(x, y, z); ring.rotation.set(rx === 0 ? PI / 2 : 0, rz ? PI / 2 : 0, 0); ring.position.add(rx ? V(0, 0, s * len / 2) : rz ? V(s * len / 2, 0, 0) : V(0, s * len / 2, 0)); station.add(ring); } return c; };
  mod(2.4, 14, 0, 0, 0); mod(2.0, 8, 0, 0, -11.5); mod(1.8, 9, 0, 0, 0, 0, PI / 2); mod(1.6, 6, 0, 4.2, 4, 0);
  const node = new THREE.Mesh(new THREE.SphereGeometry(2.7, 28, 20), hull); station.add(node);
  const truss = new THREE.Mesh(new THREE.BoxGeometry(46, 0.6, 0.6), dark); truss.position.set(0, 0, -5); station.add(truss);
  const panels = [];
  for (const s of [-1, 1]) for (const k of [0, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(9, 0.08, 4.2), new THREE.MeshStandardMaterial({ map: panelT, roughness: 0.25, metalness: 0.6, emissive: "#0a1440", emissiveIntensity: 0.5 })); p.position.set(s * (12 + k * 10), 0, -5); station.add(p); panels.push(p); }
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 12, 0, PI * 2, 0, PI / 3), gold); dish.position.set(0, 6.6, 4); dish.rotation.x = PI; station.add(dish);
  const portLights = []; for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), new THREE.MeshBasicMaterial({ color: "#ffe9a8", toneMapped: false })); l.position.set(2.42, 0.5, -5 + i * 2); l.rotation.y = PI / 2; station.add(l); portLights.push(l); }
  const beacons = []; for (const [x, y, z, c] of [[23, 0.5, -5, "#ff2030"], [-23, 0.5, -5, "#30ff60"], [0, 2.7, -15.5, "#ffffff"]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); b.position.set(x, y, z); station.add(b); beacons.push(b); }
  // airlock hatch on the side of the main module (x = +2.4, z = 4)
  const lockFrame = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 10, 28), dark); lockFrame.position.set(2.45, 0, 4); lockFrame.rotation.y = PI / 2; station.add(lockFrame);
  // ---- interior module: inverted cylinder along z, radius 2.2, length 14 ----
  const wallT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#d8dce6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#a8aebc"; g.lineWidth = 6; for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let i = 0; i < 30; i++) { g.fillStyle = ["#ff6a3a", "#36e2ff", "#ffd23a", "#7dff6a", "#2a2a34"][i % 5]; g.fillRect(hash(i * 3) * w, hash(i * 7) * h, 10 + 20 * hash(i), 6 + 8 * hash(i * 2)); } });
  wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(4, 4);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 14, 32, 1, true), mat("#ffffff", { map: wallT, roughness: 0.6, side: THREE.BackSide })); tube.rotation.x = PI / 2; tube.position.y = 2.2; tube.receiveShadow = true; IN.add(tube);
  for (const z of [-7, 7]) { const cap = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), mat("#b8bcc8", { roughness: 0.6 })); cap.position.set(0, 2.2, z); cap.rotation.y = z > 0 ? PI : 0; IN.add(cap); }
  for (let z = -6; z <= 6; z += 2) { const rib = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.07, 8, 32), mat("#8a90a0", { metalness: 0.5, roughness: 0.4 })); rib.position.set(0, 2.2, z); IN.add(rib); }
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 13.5), new THREE.MeshBasicMaterial({ color: "#eaf4ff", toneMapped: false })); strip.position.set(0, 4.36, 0); IN.add(strip);
  const handM = mat("#ffd23a", { roughness: 0.4 }); for (let z = -5; z <= 5; z += 2.5) for (const s of [-1, 1]) { const h_ = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 6, 14, PI), handM); h_.position.set(s * 2.05, 2.2, z); h_.rotation.set(0, s * PI / 2, PI / 2); IN.add(h_); }
  // porthole showing the planet (a simple painted disc)
  const winT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#02030a"; g.fillRect(0, 0, w, w); for (let i = 0; i < 80; i++) { g.fillStyle = "#fff"; g.fillRect(hash(i * 3) * w, hash(i * 5) * w, 2, 2); } const gr = g.createRadialGradient(w * 0.7, w * 1.1, w * 0.1, w * 0.7, w * 1.1, w * 0.75); gr.addColorStop(0, "#3a8ae0"); gr.addColorStop(0.85, "#1a4aa8"); gr.addColorStop(0.92, "#8ac8ff"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const win = new THREE.Mesh(new THREE.CircleGeometry(0.75, 32), new THREE.MeshBasicMaterial({ map: winT, toneMapped: false })); win.position.set(-2.0, 2.5, 0); win.rotation.y = PI / 2; IN.add(win);
  const winRim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.08, 10, 32), mat("#5a6070", { metalness: 0.7, roughness: 0.3 })); winRim.position.copy(win.position); winRim.rotation.y = PI / 2; IN.add(winRim);
  // hatch at the +z end (round door on a pivot)
  const hatch = new THREE.Group(); hatch.position.set(-1.0, 2.2, 6.95); IN.add(hatch);
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.12, 28), mat("#9aa0b0", { metalness: 0.6, roughness: 0.35 })); hd.rotation.x = PI / 2; hd.position.x = 1.0; hatch.add(hd);
  const hw = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 8, 20), mat("#ff4a3a", { roughness: 0.4 })); hw.position.set(1.0, 0, -0.08); hatch.add(hw);
  const update = (ts, cam) => {
    stars.position.copy(cam); planet.rotation.y = ts * 0.01;
    beacons.forEach((b, i) => (b.visible = Math.floor(ts * 2 + i * 0.5) % 2 === 0));
  };
  return { group: G, interior: IN, update, station, planet, halo, moon, stars, panels, window: win, hatch };
}

/* ---------- EP28 environment upgrade: alpine mountain kit (ski slope; pairs with makeSnow flakes from EP13) ----------
   makeMountain({ size, plateau, slope, trees }) -> { group, update(ts, cam), heightAt(x, z), sky, peaks, trees, flakes, sign }
   Local frame: a flat summit plateau around the origin (z < plateau), then the ski slope going DOWN towards +z
   (drop `slope` m per m), a run-out at the bottom. Pines line both sides of the piste, snow-capped peaks ring the horizon,
   snowflakes fall around the camera, and a "QUIET ZONE · AVALANCHE RISK" sign stands at the plateau edge. */
function makeMountain(o = {}) {
  const G = new THREE.Group(), size = o.size || 260, plat = o.plateau ?? 3, sl = o.slope ?? 0.42, bottom = o.bottom ?? 70;
  const back = o.back ?? -10; const hAt = (x, z) => { const d = z < back ? (back - z) * 0.5 : z < plat ? 0 : z > bottom ? -(bottom - plat) * sl : -(z - plat) * sl; const side = Math.max(0, Math.abs(x) - 7); return d + 0.04 * side * side * 0.15 + 0.35 * noise1(x * 0.11 + 1.3) * noise1(z * 0.09 + 4.1) * Math.min(1, side * 0.3) + 0.08 * S(x * 0.7) * C(z * 0.5); };
  const geo = new THREE.PlaneGeometry(size, size, 160, 160); geo.rotateX(-PI / 2); const P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, hAt(P.getX(i), P.getZ(i))); geo.computeVertexNormals();
  const snowT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#f2f6ff"; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { const b = 225 + 30 * hash(i); g.fillStyle = `rgba(${b - 25},${b - 12},255,0.35)`; g.fillRect(hash(i * 3) * w, hash(i * 7) * w, 2 + 3 * hash(i * 11), 1 + 2 * hash(i * 13)); } });
  snowT.wrapS = snowT.wrapT = THREE.RepeatWrapping; snowT.repeat.set(size / 5, size / 5);
  const ground = mesh(geo, mat("#ffffff", { map: snowT, roughness: 0.85, sheen: 0.4, sheenColor: new THREE.Color("#cfe4ff") }), false); ground.receiveShadow = true; G.add(ground);
  // sky dome (follows the camera)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, map: canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3a6ad0"); gr.addColorStop(0.45, "#8ab8f0"); gr.addColorStop(0.53, "#ffd8e8"); gr.addColorStop(1, "#ffffff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
  sky.renderOrder = -1; scene.add(sky);
  // peaks ring: rock cones with snow caps
  const rockM = mat("#5a6680", { roughness: 0.9, flatShading: true }), capM = mat("#f4f8ff", { roughness: 0.7, flatShading: true }), peaks = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2 + hash(i) * 0.3, r = 150 + 40 * hash(i * 3), h = 55 + 50 * hash(i * 5), w = 35 + 25 * hash(i * 7);
    const pk = new THREE.Group(); pk.position.set(C(a) * r, -30, S(a) * r); const body = new THREE.Mesh(new THREE.ConeGeometry(w, h, 7, 1), rockM); body.position.y = h / 2; pk.add(body);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(w * 0.42, h * 0.42, 7, 1), capM); cap.position.y = h - h * 0.21 + 0.3; pk.add(cap); pk.rotation.y = hash(i * 9) * PI; G.add(pk); peaks.push(pk); }
  // pines along the piste
  const pineM = mat("#1f5a3c", { roughness: 0.8, flatShading: true }), pineS = mat("#eef4ff", { roughness: 0.8, flatShading: true }), trunkM = mat("#4a3020", { roughness: 0.9 }), trees = [];
  const pine = (h) => { const t = new THREE.Group(); const tr = mesh(new THREE.CylinderGeometry(0.12, 0.18, h * 0.3, 6), trunkM); tr.position.y = h * 0.15; t.add(tr);
    for (let k = 0; k < 3; k++) { const r = h * (0.32 - k * 0.08), y = h * (0.3 + k * 0.22); const c = mesh(new THREE.ConeGeometry(r, h * 0.36, 8), pineM); c.position.y = y + h * 0.18; t.add(c); const s_ = mesh(new THREE.ConeGeometry(r * 0.75, h * 0.14, 8), pineS); s_.position.y = y + h * 0.33; t.add(s_); } return t; };
  for (let i = 0; i < (o.trees || 70); i++) { const s = hash(i * 1.7) > 0.5 ? 1 : -1, x = s * (9 + 28 * hash(i * 3.1)), z = -30 + 120 * hash(i * 5.3); const t = pine(3 + 4 * hash(i * 2.9)); t.position.set(x, hAt(x, z) - 0.1, z); t.rotation.y = hash(i) * 6; G.add(t); trees.push(t); }
  // sign at the plateau edge
  const sign = new THREE.Group(); { const pm = mat("#6a4a2a", { roughness: 0.8 }); for (const s_ of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), pm); p.position.set(s_ * 0.8, 1.1, 0); sign.add(p); }
    const bd = new THREE.Mesh(rbox(2.0, 1.0, 0.08, 0.04), new THREE.MeshStandardMaterial({ map: canvasTex(512, 256, (g, w, h) => { g.fillStyle = "#ffd23a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1a1a1a"; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#1a1a1a"; g.textAlign = "center"; g.font = "900 78px Inter"; g.fillText("QUIET ZONE", w / 2, 110); g.font = "800 46px Inter"; g.fillText("AVALANCHE RISK", w / 2, 185); }), roughness: 0.5 })); bd.position.y = 1.85; sign.add(bd);
    const cap = mesh(rbox(2.1, 0.12, 0.2, 0.05), pineS); cap.position.y = 2.42; sign.add(cap); }
  G.add(sign);
  // snowfall around the camera
  const NF = 1400, fg = new THREE.BufferGeometry(), fp = new Float32Array(NF * 3); fg.setAttribute("position", new THREE.BufferAttribute(fp, 3));
  const flakeT = canvasTex(32, 32, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const flakes = new THREE.Points(fg, new THREE.PointsMaterial({ size: 0.09, map: flakeT, transparent: true, opacity: 0.9, depthWrite: false, color: "#ffffff" })); flakes.frustumCulled = false; scene.add(flakes);
  function update(ts, cam) {
    sky.position.copy(cam);
    for (let i = 0; i < NF; i++) { const B = 16, H = 10, x = ((hash(i) * B + 0.4 * S(ts * 0.7 + i)) % B) - B / 2, z = hash(i * 5.3) * B - B / 2, y = ((hash(i * 2.7) * H - ts * (0.9 + 0.5 * hash(i * 3))) % H + H) % H - H * 0.4;
      fp[i * 3] = cam.x + x; fp[i * 3 + 1] = cam.y + y; fp[i * 3 + 2] = cam.z + z; }
    fg.attributes.position.needsUpdate = true;
  }
  return { group: G, update, heightAt: hAt, sky, peaks, trees, flakes, sign, pine };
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

/* ---------- CCTV / VHS tape look (EP23) ----------
   cctvDraw(src, o) draws the 3D frame `src` into octx as security-camera footage.
   o: { t, clock (s for the timestamp), cam ("CAM 03"), mode: "rec" | "rew" | "slow" | "ff",
        zoom: { cx, cy, k } (0..1 centre, k >= 1), pix (0..1 pixelation for the zoom), mark: { x, y, r, a } (screen px, red circle),
        tag (big label under the mode, e.g. "ENHANCE"), k (0..1 effect strength, for fading in/out) } */
let _cctvTmp = null;
function cctvDraw(src, o = {}) {
  const g = octx, w = out.width, h = out.height, s = SCALE, t = o.t || 0, k = o.k ?? 1, f = Math.floor(t * 30);
  const z = o.zoom || { cx: 0.5, cy: 0.5, k: 1 }, sw = src.width / z.k, sh = src.height / z.k;
  const sx = Math.max(0, Math.min(src.width - sw, z.cx * src.width - sw / 2)), sy = Math.max(0, Math.min(src.height - sh, z.cy * src.height - sh / 2));
  const rew = o.mode === "rew" || o.mode === "ff";
  // 1) base image: digital zoom + optional pixelation
  if (o.pix > 0.01) {
    const d = Math.max(0.06, 1 - o.pix); if (!_cctvTmp) _cctvTmp = document.createElement("canvas");
    _cctvTmp.width = Math.max(8, Math.round(w * d * 0.35)); _cctvTmp.height = Math.max(8, Math.round(h * d * 0.35));
    const c2 = _cctvTmp.getContext("2d"); c2.imageSmoothingEnabled = true; c2.drawImage(src, sx, sy, sw, sh, 0, 0, _cctvTmp.width, _cctvTmp.height);
    g.imageSmoothingEnabled = false; g.drawImage(_cctvTmp, 0, 0, w, h); g.imageSmoothingEnabled = true;
  } else g.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
  if (k <= 0) return;
  // 2) grade: desaturate + green-cyan tint, chroma split
  g.save(); g.globalAlpha = k; g.filter = "grayscale(0.8) contrast(1.35) brightness(0.8)"; g.drawImage(out, 0, 0); g.filter = "none"; g.restore();
  g.save(); g.globalCompositeOperation = "soft-light"; g.fillStyle = `rgba(60,200,150,${0.35 * k})`; g.fillRect(0, 0, w, h); g.restore();
  const cs = (rew ? 9 : 3.5) * s * k;
  g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.16 * k; g.filter = "sepia(1) saturate(6) hue-rotate(-50deg)"; g.drawImage(out, cs, 0); g.filter = "sepia(1) saturate(6) hue-rotate(150deg)"; g.drawImage(out, -cs, 0); g.restore();
  // 3) scanlines + grain
  g.save(); g.globalAlpha = 0.22 * k; g.fillStyle = "#000"; const step = Math.max(2, Math.round(4 * s)); for (let y = (f % 2) * step / 2; y < h; y += step) g.fillRect(0, y, w, step * 0.45); g.restore();
  let seed = f * 9301 + 49297; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  g.save(); g.globalAlpha = 0.1 * k; for (let i = 0; i < 260; i++) { g.fillStyle = rnd() > 0.5 ? "#fff" : "#000"; g.fillRect(rnd() * w, rnd() * h, 2 * s, 2 * s); } g.restore();
  // 4) tape tracking bands (strong while rewinding)
  const nb = rew ? 4 : 1;
  for (let i = 0; i < nb; i++) { const by = ((rnd() + t * (rew ? 2.3 : 0.15) * (i + 1)) % 1) * h, bh = (rew ? 26 + 50 * rnd() : 10) * s, off = (rew ? 60 : 14) * s * (rnd() - 0.5);
    g.save(); g.globalAlpha = k; g.drawImage(out, 0, by, w, bh, off, by, w, bh); g.fillStyle = `rgba(255,255,255,${rew ? 0.18 : 0.06})`; g.fillRect(0, by + bh * 0.4, w, 2 * s); g.restore(); }
  // 5) vignette + corner brackets
  const vg = g.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, h * 0.62); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, `rgba(0,0,0,${0.7 * k})`); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  g.save(); g.globalAlpha = k; g.strokeStyle = "rgba(235,255,240,0.85)"; g.lineWidth = 5 * s; const m = 60 * s, L = 90 * s;
  for (const [x, y, dx, dy] of [[m, m + 120 * s, 1, 1], [w - m, m + 120 * s, -1, 1], [m, h - m - 120 * s, 1, -1], [w - m, h - m - 120 * s, -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * L); g.lineTo(x, y); g.lineTo(x + dx * L, y); g.stroke(); }
  // 6) HUD text
  const mono = (sz) => `700 ${sz * s}px "DejaVu Sans Mono", "Courier New", monospace`;
  g.textBaseline = "alphabetic"; g.shadowColor = "rgba(0,0,0,0.8)"; g.shadowBlur = 6 * s; g.fillStyle = "#eafff0";
  g.font = mono(46); g.textAlign = "left"; g.fillText(o.cam || "CAM 03", m + 20 * s, m + 190 * s);
  const ck = Math.max(0, o.clock ?? t), hh = 2, mm = 47 + Math.floor(ck / 60), ss_ = Math.floor(ck % 60), fr = Math.floor((ck % 1) * 30);
  g.textAlign = "right"; g.fillText(`0${hh}:${mm}:${String(ss_).padStart(2, "0")}:${String(fr).padStart(2, "0")}`, w - m - 20 * s, m + 190 * s);
  g.font = mono(40); g.textAlign = "left";
  if (o.mode === "rew") g.fillText("◀◀ REW", m + 20 * s, h - m - 170 * s);
  else if (o.mode === "ff") g.fillText("▶▶ FF", m + 20 * s, h - m - 170 * s);
  else if (o.mode === "slow") g.fillText("▶ PLAY  x0.5", m + 20 * s, h - m - 170 * s);
  else { if (f % 30 < 18) { g.fillStyle = "#ff2b3a"; g.beginPath(); g.arc(m + 42 * s, h - m - 184 * s, 16 * s, 0, PI * 2); g.fill(); } g.fillStyle = "#eafff0"; g.fillText("REC", m + 72 * s, h - m - 170 * s); }
  if (z.k > 1.02) { g.textAlign = "right"; g.fillText(`ZOOM x${z.k.toFixed(1)}`, w - m - 20 * s, h - m - 170 * s); }
  if (o.tag) { g.font = mono(64); g.textAlign = "center"; g.fillStyle = f % 20 < 13 ? "#ffe14a" : "#eafff0"; g.fillText(o.tag, w / 2, h - m - 260 * s); }
  g.shadowBlur = 0;
  if (o.mark && o.mark.a > 0) { g.save(); g.globalAlpha = o.mark.a; g.strokeStyle = "#ff2b3a"; g.lineWidth = 9 * s; g.beginPath(); g.ellipse(o.mark.x, o.mark.y, o.mark.r * (1 + 0.06 * S(t * 12)), o.mark.r * 0.9, 0.1, 0, PI * 2); g.stroke(); g.restore(); }

}

/* ---------- animated heist blueprint (EP26) ----------
   blueprint(o) draws a full-screen blue plan over the frame.
   o: { t, k (0..1 fade/slide), title, step ("STEP 1"), stepText, walls: [[x0,y0,x1,y1]...] (0..1 of a 1000x1000 plan area),
        rooms: [{x,y,w,h,label}], route: [[x,y]...] (plan coords 0..1000), u (0..1 progress along the route), icons: [{who:"sb"|"bn"|"pa", u, off:[dx,dy]}],
        marks: [{x,y,label,col}], check: "✓" | "✗" | null, checkA } */
function blueprint(o) {
  const g = octx, w = out.width, h = out.height, s = SCALE, k = o.k ?? 1; if (k <= 0) return;
  g.save(); g.globalAlpha = k;
  const slide = (1 - ss(k)) * 120 * s; g.translate(0, slide);
  g.fillStyle = "#0b3f8a"; g.fillRect(0, -slide, w, h + slide);
  g.strokeStyle = "rgba(160,210,255,0.16)"; g.lineWidth = 1.5 * s; for (let x = 0; x < w; x += 30 * s) { g.beginPath(); g.moveTo(x, -slide); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 30 * s) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = "rgba(160,210,255,0.3)"; g.lineWidth = 2.5 * s; for (let x = 0; x < w; x += 150 * s) { g.beginPath(); g.moveTo(x, -slide); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 150 * s) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  // plan area: 1000x1000 units mapped to a square in the middle
  const S_ = 940 * s / 1000, ox = 70 * s, oy = 640 * s, P = (x, y) => [ox + x * S_, oy + y * S_];
  g.lineCap = "round"; g.lineJoin = "round";
  g.strokeStyle = "#eaf6ff"; g.lineWidth = 9 * s; (o.walls || []).forEach(([x0, y0, x1, y1]) => { const a = P(x0, y0), b = P(x1, y1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
  g.font = `700 ${30 * s}px "DejaVu Sans Mono", monospace`; g.textAlign = "center"; g.fillStyle = "rgba(234,246,255,0.85)";
  (o.rooms || []).forEach((r) => { const a = P(r.x, r.y); g.strokeStyle = "rgba(234,246,255,0.7)"; g.lineWidth = 3 * s; g.setLineDash([10 * s, 8 * s]); g.strokeRect(a[0], a[1], r.w * S_, r.h * S_); g.setLineDash([]); if (r.label) g.fillText(r.label, a[0] + r.w * S_ / 2, a[1] + r.h * S_ / 2 + 10 * s); });
  // route: drawn up to u, dashed, with an arrow head
  const R = o.route || []; if (R.length > 1) {
    const segs = []; let tot = 0; for (let i = 1; i < R.length; i++) { const d = Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]); segs.push(d); tot += d; }
    const at = (u) => { let d = u * tot; for (let i = 0; i < segs.length; i++) { if (d <= segs[i] || i === segs.length - 1) { const f = segs[i] ? Math.min(1, d / segs[i]) : 0; return [lerp(R[i][0], R[i + 1][0], f), lerp(R[i][1], R[i + 1][1], f), Math.atan2(R[i + 1][1] - R[i][1], R[i + 1][0] - R[i][0])]; } d -= segs[i]; } return [...R[R.length - 1], 0]; };
    const u = clamp(o.u ?? 1); g.strokeStyle = "#ffe14a"; g.lineWidth = 8 * s; g.setLineDash([22 * s, 14 * s]); g.lineDashOffset = -(o.t || 0) * 60 * s; g.beginPath();
    const n = 60; for (let i = 0; i <= n; i++) { const q = at((i / n) * u), a = P(q[0], q[1]); i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1]); } g.stroke(); g.setLineDash([]);
    if (u > 0.02) { const q = at(u), a = P(q[0], q[1]); g.save(); g.translate(a[0], a[1]); g.rotate(q[2]); g.fillStyle = "#ffe14a"; g.beginPath(); g.moveTo(26 * s, 0); g.lineTo(-10 * s, -18 * s); g.lineTo(-10 * s, 18 * s); g.closePath(); g.fill(); g.restore(); }
    // character tokens along the route
    const cols = { sb: "#ff3a4a", bn: "#ffe14a", pa: "#ff9a2a" }, ini = { sb: "SB", bn: "BN", pa: "PA" };
    (o.icons || []).forEach((ic) => { const q = at(clamp(ic.u)), a = P(q[0] + (ic.off ? ic.off[0] : 0), q[1] + (ic.off ? ic.off[1] : 0)); g.fillStyle = cols[ic.who]; g.strokeStyle = "#0b1a3a"; g.lineWidth = 6 * s; g.beginPath(); g.arc(a[0], a[1], 34 * s, 0, PI * 2); g.fill(); g.stroke(); g.fillStyle = "#0b1a3a"; g.font = `900 ${30 * s}px Inter`; g.fillText(ini[ic.who], a[0], a[1] + 11 * s); });
  }
  (o.marks || []).forEach((m) => { const a = P(m.x, m.y); g.strokeStyle = m.col || "#ff4a6a"; g.lineWidth = 7 * s; g.beginPath(); g.moveTo(a[0] - 26 * s, a[1] - 26 * s); g.lineTo(a[0] + 26 * s, a[1] + 26 * s); g.moveTo(a[0] + 26 * s, a[1] - 26 * s); g.lineTo(a[0] - 26 * s, a[1] + 26 * s); g.stroke(); if (m.label) { g.fillStyle = m.col || "#ff4a6a"; g.font = `800 ${28 * s}px "DejaVu Sans Mono", monospace`; g.fillText(m.label, a[0], a[1] + 64 * s); } });
  // header
  g.textAlign = "left"; g.fillStyle = "#eaf6ff"; g.font = `800 ${34 * s}px "DejaVu Sans Mono", monospace`; g.fillText(o.title || "OPERATION: HEIST", 70 * s, 200 * s);
  g.strokeStyle = "#eaf6ff"; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(70 * s, 220 * s); g.lineTo(w - 70 * s, 220 * s); g.stroke();
  if (o.step) { g.font = `italic 900 ${96 * s}px Inter`; g.fillStyle = "#ffe14a"; g.fillText(o.step, 70 * s, 340 * s); }
  if (o.stepText) { g.font = `900 ${58 * s}px Inter`; g.fillStyle = "#ffffff"; g.fillText(o.stepText, 70 * s, 430 * s); }
  if (o.check && (o.checkA ?? 1) > 0) { g.save(); g.globalAlpha = k * (o.checkA ?? 1); const ok = o.check === "✓"; g.translate(w - 200 * s, 330 * s); g.rotate(-0.15); g.scale(1 + 0.3 * Math.max(0, 1 - (o.checkA ?? 1)), 1 + 0.3 * Math.max(0, 1 - (o.checkA ?? 1))); g.strokeStyle = ok ? "#5dff8a" : "#ff3a4a"; g.lineWidth = 10 * s; g.strokeRect(-110 * s, -80 * s, 220 * s, 160 * s); g.fillStyle = ok ? "#5dff8a" : "#ff3a4a"; g.font = `900 ${130 * s}px Inter`; g.textAlign = "center"; g.fillText(o.check, 0, 46 * s); g.restore(); }
  g.restore();
}
/* ---------- auto stereo pan (EP27): where is a speaker's face on screen at time t? -1 left .. 1 right, null when off screen ---------- */
window.panAt = (who, t) => { window.renderAt(t); const c = window.CH[{ sb: "SB", bn: "BN", pa: "PA" }[who]]; if (!c || !c.root.visible) return null;
  const p = c.head.getWorldPosition(new THREE.Vector3()); p.y += 0.5; const v = p.clone().project(camera); const behind = p.clone().applyMatrix4(camera.matrixWorldInverse).z > 0;
  return behind || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05 ? null : v.x; };
/* ---------- EP29 visuals upgrade: thermal camera ----------
   thermalView(on, {cold}) swaps every mesh to a heat-palette shader (black-purple-red-orange-yellow-white).
   Heat comes from obj.userData.heat on the mesh or its nearest ancestor (characters ~0.9, default `cold` 0.12);
   facing surfaces read hotter (fresnel), so shapes stay readable. Points/sprites hide while it is on.
   thermalHud(o) draws grain, scanlines, a crosshair, a temperature scale and a label on the 2D canvas. */
const THERM = { mats: new Map(), on: false };
function thermMat(h) { const k = Math.round(h * 100); if (THERM.mats.has(k)) return THERM.mats.get(k);
  const m = new THREE.ShaderMaterial({ uniforms: { heat: { value: h } }, toneMapped: false,
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix *
#ifdef USE_INSTANCING
      instanceMatrix *
#endif
      vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float heat; varying vec3 vN; varying vec3 vV;
      vec3 pal(float t){ if (t < 0.25) return mix(vec3(0.02,0.0,0.07), vec3(0.32,0.02,0.55), t / 0.25); if (t < 0.5) return mix(vec3(0.32,0.02,0.55), vec3(0.92,0.12,0.2), (t - 0.25) / 0.25);
        if (t < 0.75) return mix(vec3(0.92,0.12,0.2), vec3(1.0,0.62,0.05), (t - 0.5) / 0.25); return mix(vec3(1.0,0.62,0.05), vec3(1.0,1.0,0.82), (t - 0.75) / 0.25); }
      void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float h = heat * (0.5 + 0.5 * f); gl_FragColor = vec4(pal(clamp(h, 0.0, 1.0)), 1.0); }` });
  THERM.mats.set(k, m); return m; }
function thermalView(on, o = {}) {
  if (on === THERM.on) return; THERM.on = on; const cold = o.cold ?? 0.12;
  scene.traverse((ob) => {
    if (ob.isPoints || ob.isSprite || ob.isLine) { if (on) { ob.userData._tv = ob.visible; ob.visible = false; } else if (ob.userData._tv !== undefined) ob.visible = ob.userData._tv; return; }
    if (!ob.isMesh) return;
    if (on) { let h = null, p = ob; while (p && h === null) { if (p.userData.heat !== undefined) h = p.userData.heat; p = p.parent; } ob.userData._m = ob.material; ob.material = thermMat(h ?? cold); }
    else if (ob.userData._m) { ob.material = ob.userData._m; delete ob.userData._m; } });
  if (typeof bloomPass !== "undefined") { if (on) { THERM.bs = bloomPass.strength; bloomPass.strength = 0; } else if (THERM.bs !== undefined) bloomPass.strength = THERM.bs; }
}
function thermalHud(o = {}) {
  const g = octx, w = out.width, h = out.height, s = SCALE, t = o.t || 0;
  g.save(); g.globalAlpha = 0.09; for (let i = 0; i < 900; i++) { const x = hash(i * 1.7 + Math.floor(t * 30) * 13.1) * w, y = hash(i * 3.1 + Math.floor(t * 30) * 7.7) * h; g.fillStyle = i % 2 ? "#fff" : "#000"; g.fillRect(x, y, 3 * s, 3 * s); }
  g.globalAlpha = 0.12; g.fillStyle = "#000"; for (let y = 0; y < h; y += 6 * s) g.fillRect(0, y, w, 2 * s); g.restore();
  g.save(); g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 3 * s; const cx = w / 2, cy = h * 0.5;
  g.beginPath(); g.moveTo(cx - 60 * s, cy); g.lineTo(cx - 18 * s, cy); g.moveTo(cx + 18 * s, cy); g.lineTo(cx + 60 * s, cy); g.moveTo(cx, cy - 60 * s); g.lineTo(cx, cy - 18 * s); g.moveTo(cx, cy + 18 * s); g.lineTo(cx, cy + 60 * s); g.stroke();
  const br = (x, y, dx, dy) => { g.beginPath(); g.moveTo(x, y + dy * 70 * s); g.lineTo(x, y); g.lineTo(x + dx * 70 * s, y); g.stroke(); }; const m = 50 * s; br(m, 230 * s, 1, 1); br(w - m, 230 * s, -1, 1); br(m, h - 230 * s, 1, -1); br(w - m, h - 230 * s, -1, -1);
  // scale bar
  const bx = w - 90 * s, by = 520 * s, bh = 700 * s, gr = g.createLinearGradient(0, by + bh, 0, by); [[0, "#050012"], [0.25, "#52088c"], [0.5, "#eb1f33"], [0.75, "#ff9e0d"], [1, "#ffffd0"]].forEach(([k, c]) => gr.addColorStop(k, c));
  g.fillStyle = gr; g.fillRect(bx, by, 26 * s, bh); g.strokeRect(bx, by, 26 * s, bh);
  g.fillStyle = "#fff"; g.font = `700 ${26 * s}px "DejaVu Sans Mono", monospace`; g.textAlign = "right"; g.fillText("40°", bx - 10 * s, by + 20 * s); g.fillText("-20°", bx - 10 * s, by + bh);
  g.textAlign = "left"; g.font = `800 ${36 * s}px "DejaVu Sans Mono", monospace`; g.fillText(o.label || "THERMAL", 70 * s, 290 * s);
  if (o.readout) { g.textAlign = "center"; g.font = `800 ${44 * s}px "DejaVu Sans Mono", monospace`; g.fillStyle = o.readCol || "#ffe14a"; g.fillText(o.readout, cx, cy + 120 * s); }
  if (Math.floor(t * 2) % 2) { g.fillStyle = "#ff3a4a"; g.beginPath(); g.arc(w - 120 * s, 280 * s, 12 * s, 0, PI * 2); g.fill(); }
  g.restore();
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
/* ---------- EP29: ice-pop security guard (cold: invisible on thermal) ---------- */
function makePopGuard() {
  const G = new THREE.Group(), body = new THREE.Group(); G.add(body);
  const iceT = canvasTex(256, 512, (g, w, h) => { const bands = ["#ff5a8a", "#ffffff", "#5ab8ff"]; for (let i = 0; i < 3; i++) { g.fillStyle = bands[i]; g.fillRect(0, (i * h) / 3, w, h / 3 + 2); } for (let i = 0; i < 300; i++) { g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(hash(i) * w, hash(i * 3) * h, 2, 6); } });
  const ice = mat("#ffffff", { map: iceT, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.2 });
  const pop = mesh(rbox(0.8, 1.6, 0.42, 0.36), ice); pop.position.y = 1.55; body.add(pop);
  const bite = mesh(new THREE.SphereGeometry(0.14, 12, 10), mat("#ffffff", { roughness: 0.4 })); bite.position.set(0.36, 2.28, 0.0); bite.scale.set(1, 0.8, 1.8); body.add(bite);
  const wood = mat("#d8b07a", { roughness: 0.8 });
  for (const s of [-1, 1]) { const st = mesh(rbox(0.12, 0.8, 0.06, 0.03), wood); st.position.set(s * 0.16, 0.38, 0); body.add(st); const sh = mesh(rbox(0.2, 0.08, 0.28, 0.04), mat("#141418", { roughness: 0.4 })); sh.position.set(s * 0.16, 0.04, 0.05); body.add(sh); }
  const head = new THREE.Group(); head.position.y = 1.95; body.add(head);
  const cap = mesh(new THREE.CylinderGeometry(0.36, 0.33, 0.18, 24), mat("#141a3a", { roughness: 0.5 })); cap.position.y = 0.42; head.add(cap);
  const visor = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 24, 1, false, -PI / 2, PI), mat("#0a0a14", { roughness: 0.2 })); visor.position.set(0, 0.35, 0.14); head.add(visor);
  const eyeM = mat("#ffffff", { roughness: 0.2 }), pupM = mat("#0a0a0a");
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.08, 16, 12), eyeM); e.position.set(s * 0.15, 0.08, 0.2); head.add(e); const p = mesh(new THREE.SphereGeometry(0.038, 10, 8), pupM); p.position.set(s * 0.15, 0.08, 0.275); head.add(p); const br = mesh(rbox(0.14, 0.03, 0.03, 0.01), mat("#1a2a5a")); br.position.set(s * 0.15, 0.2, 0.23); br.rotation.z = -s * 0.2; head.add(br); }
  const mouth = mesh(new THREE.SphereGeometry(0.07, 12, 8), mat("#3a0a20")); mouth.position.set(0, -0.12, 0.21); mouth.scale.set(1.4, 0.35, 0.5); head.add(mouth);
  const badge = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 6), mat("#e8b23a", { metalness: 0.9, roughness: 0.3 })); badge.rotation.x = PI / 2; badge.position.set(-0.2, 1.25, 0.22); body.add(badge);
  const armR = new THREE.Group(); armR.position.set(0.42, 1.35, 0); body.add(armR);
  const ua = mesh(new THREE.CapsuleGeometry(0.07, 0.45, 4, 8), ice); ua.position.y = -0.28; armR.add(ua);
  const torch = mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.28, 12), mat("#222")); torch.rotation.x = PI / 2; torch.position.set(0, -0.56, 0.12); armR.add(torch);
  const armL = new THREE.Group(); armL.position.set(-0.42, 1.35, 0); body.add(armL); const ua2 = ua.clone(); armL.add(ua2);
  G.userData = { head, mouth, armR, armL, torch };
  return G;
}
/* ================= EP30 tail: "THE LAST JOB" — season finale: one last heist, they retire, take a group selfie, BN posts it with the location. Sirens. "One more job?" ================= */
window.ready = true;
const Sx = (x, y, z) => V(SX + x, y, z);
const faceTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
INSIDE.visible = false;
STREET.children.forEach((o) => { if (o.isGroup && Math.abs(o.position.x - (SX + 8)) < 0.01 && Math.abs(o.position.z + 9) < 0.01) o.visible = false; });
CAR.rotation.order = "YXZ"; CAR.userData.shield.forEach((o) => (o.visible = false));
const CARP = Sx(4.2, 0, -9.0);
const SEAT = { sb: V(0.62, 0.45, 0.15), pa: V(0, 0.45, -1.4), bn: V(-0.6, 0.45, 0.15) };
const carZ = (ts) => CARP.z - 30 * Math.pow(seg(ts, 8.7, 10.2), 2);

/* ---------- whiteboard: THE LAST JOB ---------- */
{ const t = canvasTex(1024, 640, (g, w, h) => {
    g.fillStyle = "#f6f6f2"; g.fillRect(0, 0, w, h); g.strokeStyle = "#9aa"; g.lineWidth = 16; g.strokeRect(0, 0, w, h);
    g.fillStyle = "#d0202a"; g.font = "900 70px Inter"; g.textAlign = "center"; g.fillText("THE LAST JOB", w / 2, 100);
    g.textAlign = "left"; g.fillStyle = "#222"; g.font = "800 46px Inter"; g.fillText("1. ONE LAST HEIST", 120, 220); g.fillText("2. GET AWAY", 120, 300); g.fillText("3. RETIRE", 120, 380);
    g.fillStyle = "#1a3a9a"; g.font = "900 44px Inter"; g.fillText("4. NO MORE HEISTS. EVER.", 120, 470);
    g.strokeStyle = "#d0202a"; g.lineWidth = 8; g.beginPath(); g.ellipse(390, 455, 330, 52, 0, 0, PI * 2); g.stroke(); });
  scene.traverse((o) => { if (o.isMesh && o.geometry.type === "BoxGeometry" && Math.abs(o.geometry.parameters.width - 2.3) < 0.01 && Math.abs(o.geometry.parameters.height - 1.45) < 0.01 && Array.isArray(o.material)) o.material[4] = mat("#ffffff", { map: t, roughness: 0.3 }); }); }

/* ---------- season-one trophy shelf (loot from earlier episodes) ---------- */
const gold = mat("#ffc83a", { metalness: 1, roughness: 0.22 });
const SHELF = new THREE.Group(); SHELF.position.set(3.5, 0, -2.2); SHELF.rotation.y = -0.4; scene.add(SHELF);
const SHY = [0.55, 1.2, 1.85, 2.5];
{ const wood = mat("#3a2a22", { roughness: 0.7 });
  for (const s of [-1, 1]) { const sd = mesh(rbox(0.08, 2.9, 0.5, 0.02), wood); sd.position.set(s * 0.72, 1.45, 0); SHELF.add(sd); }
  const bk = mesh(new THREE.BoxGeometry(1.5, 2.9, 0.04), mat("#1e1826", { roughness: 0.9 })); bk.position.set(0, 1.45, -0.24); SHELF.add(bk);
  SHY.forEach((y) => { const p = mesh(rbox(1.5, 0.06, 0.5, 0.02), wood); p.position.set(0, y - 0.03, 0); SHELF.add(p);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.02, 0.02), new THREE.MeshBasicMaterial({ color: "#ffd98a", toneMapped: false })); strip.position.set(0, y + 0.55, 0.2); SHELF.add(strip); });
  const top = mesh(rbox(1.5, 0.06, 0.5, 0.02), wood); top.position.set(0, 2.93, 0); SHELF.add(top);
  // 1: console box (EP1)
  const bx = BOX.clone(); bx.visible = true; bx.scale.setScalar(0.45); bx.position.set(-0.3, SHY[0], 0); bx.rotation.y = 0.3; SHELF.add(bx);
  // 2: secret recipe scroll (EP2)
  const sc = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 16), mat("#f1e3b8", { roughness: 0.8 })); sc.rotation.z = PI / 2; sc.position.set(0.35, SHY[0] + 0.07, 0.05); SHELF.add(sc);
  const rib = mesh(new THREE.TorusGeometry(0.065, 0.012, 6, 16), mat("#d0202a")); rib.rotation.y = PI / 2; rib.position.set(0.35, SHY[0] + 0.07, 0.05); SHELF.add(rib);
  // 3: moon rock (EP25)
  const mr = mesh(new THREE.IcosahedronGeometry(0.17, 1), mat("#9a9aa6", { roughness: 0.95, flatShading: true })); mr.scale.set(1.2, 0.85, 1); mr.position.set(-0.32, SHY[1] + 0.15, 0); SHELF.add(mr);
  const dome = mesh(new THREE.SphereGeometry(0.24, 24, 12, 0, PI * 2, 0, PI / 2), mat("#bfe8ff", { transparent: true, opacity: 0.22, roughness: 0.05 }), false); dome.position.set(-0.32, SHY[1], 0); SHELF.add(dome);
  // 4: golden popsicle (EP29)
  const gp = new THREE.Group(); gp.position.set(0.35, SHY[1] + 0.04, 0); gp.rotation.z = -0.15; SHELF.add(gp);
  { const b = mesh(rbox(0.2, 0.34, 0.07, 0.05), gold); b.position.y = 0.3; gp.add(b); const st = mesh(new THREE.BoxGeometry(0.05, 0.18, 0.02), mat("#d8b98a")); st.position.y = 0.1; gp.add(st); }
  // 5: QUIETEST SKIER trophy (EP28)
  const cup = mesh(new THREE.LatheGeometry([V(0, 0), V(0.14, 0), V(0.14, 0.04), V(0.04, 0.08), V(0.04, 0.2), V(0.18, 0.3), V(0.2, 0.48)].map((p) => new THREE.Vector2(p.x, p.y)), 24), gold); cup.position.set(0, SHY[2], 0); SHELF.add(cup);
  for (const s of [-1, 1]) { const hd = mesh(new THREE.TorusGeometry(0.08, 0.018, 8, 16, PI), gold); hd.rotation.z = s * PI / 2; hd.position.set(s * 0.2, SHY[2] + 0.36, 0); SHELF.add(hd); }
  // 6: slice of cake under glass (EP24) + walkie (EP27)
  const cake = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 24, 1, false, 0, 0.9), mat("#7a3a1e", { roughness: 0.8 })); cake.position.set(-0.35, SHY[3] + 0.06, 0); SHELF.add(cake);
  const ic = mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.03, 24, 1, false, 0, 0.9), mat("#ffb6d0")); ic.position.set(-0.35, SHY[3] + 0.135, 0); SHELF.add(ic);
  const wk = mesh(rbox(0.1, 0.26, 0.06, 0.02), mat("#20232a", { roughness: 0.5 })); wk.position.set(0.32, SHY[3] + 0.13, 0); SHELF.add(wk);
  const an = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 6), mat("#111")); an.position.set(0.35, SHY[3] + 0.34, 0); SHELF.add(an);
  // plaques
  [["EP1", -0.3, 0], ["EP2", 0.35, 0], ["EP25", -0.32, 1], ["EP29", 0.35, 1], ["EP28", 0, 2], ["EP24", -0.35, 3], ["EP27", 0.32, 3]].forEach(([txt, x, i]) => {
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.07), new THREE.MeshBasicMaterial({ map: canvasTex(128, 40, (g, w, h) => { g.fillStyle = "#c9a23a"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a1a08"; g.font = "900 26px Inter"; g.textAlign = "center"; g.fillText(txt, w / 2, 30); }) }));
    pl.position.set(x, SHY[i] + 0.01, 0.255); SHELF.add(pl); });
  const sign = neonSign("SEASON 1", "#ffd23a", 1.6, 0.4, 150); sign.position.set(0, 3.25, 0); SHELF.add(sign);
}
const shelfLight = new THREE.SpotLight("#ffe2b0", 0, 6, 0.6, 0.6, 1.2); shelfLight.position.set(2.2, 3.6, 0.6); shelfLight.target.position.set(3.5, 1.5, -2.2); scene.add(shelfLight, shelfLight.target);

/* ---------- phone ---------- */
const PHONE = new THREE.Group(); scene.add(PHONE);
{ const b = mesh(rbox(0.2, 0.4, 0.03, 0.03), mat("#16161c", { roughness: 0.4, metalness: 0.4 })); PHONE.add(b);
  const lens = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.01, 16), mat("#050508", { roughness: 0.1 })); lens.rotation.x = PI / 2; lens.position.set(-0.05, 0.14, 0.018); PHONE.add(lens);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(0.012, 12), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false })); fl.position.set(0.0, 0.15, 0.017); fl.name = "flash"; PHONE.add(fl); }

/* ---------- helpers ---------- */
function stand(c, x, y, z, ry) { c.hips.position.y = c.o.hipY; placeIn(c, scene, x, y, z, ry); standLegs(c); c.torso.rotation.set(0, 0, 0); c.neck.rotation.set(0, 0, 0); }
function walkW(c, a, b, ts, t0, t1, ry, amp = 0.5, sp = 0.8) { const k = seg(ts, t0, t1), x = lerp(a.x, b.x, ss(k)), z = lerp(a.z, b.z, ss(k)); stand(c, x, 0, z, ry ?? faceTo(a, b)); if (k > 0 && k < 1) { runLegs(c, (ts - t0) * sp, amp); c.hips.position.y = c.o.hipY + 0.02 * Math.abs(S(ts * 9)); } return k; }
const relax = (c) => arms(c, V(-0.42, 0.05, 0.1), V(0.42, 0.05, 0.1));
const cheer = (c, ts, ph = 0) => arms(c, V(-0.7, 1.45 + 0.1 * S(ts * 9 + ph), 0.2), V(0.7, 1.45 + 0.1 * S(ts * 9 + ph + 1.5), 0.2));
const yellF = { open: 1, slant: 0, brow: -0.35, browY: 0.05, mouth: "yell", mo: 1.1, lx: 0, ly: 0 };
const grinF = { open: 1, slant: -0.3, brow: -0.4, mouth: "grin", mo: 1.15, mw: 0.1, lx: 0, ly: 0 };
const shockF = { open: 1, slant: -0.1, brow: -0.6, browY: 0.07, mouth: "yell", mo: 0.9, mw: -0.3, lx: 0, ly: 0 };
const furyF = { open: 0.8, slant: 0.85, brow: 0.8, mouth: "yell", mo: 1.0, mw: 0.12, lx: 0, ly: 0, glow: 0.4 };
const slyF = { open: 0.7, slant: 0.55, brow: 0.45, mouth: "grin", mo: 0.6, mw: 0.15, lx: 0, ly: 0 };
const sadF = { open: 0.9, slant: -0.6, brow: -0.7, browY: 0.08, mouth: "yell", mo: 0.8, mw: -0.2, lx: 0, ly: 0.2 };
// phases
const PH = (ts) => ts < 6.6 ? "pitch" : ts < 10.2 ? "street" : ts < 16.6 ? "shelf" : ts < 21.0 ? "selfie" : ts < 24.4 ? "phone" : "sirens";
const HQP = { sb: V(-0.45, 0, -0.1), bn: V(0.25, 0.2, -1.3), pa: V(1.3, 0.2, -1.25) };
const ROW = { sb: V(0.65, 0, -0.35), bn: V(1.5, 0, -0.05), pa: V(2.35, 0, -0.3) };          // in front of the couch / shelf
const SELF = { bn: V(0.3, 0, 0.45), sb: V(-0.35, 0, 0.1), pa: V(0.95, 0, 0.15) };            // selfie huddle
const SELFCAM = V(0.32, 2.1, 3.7);
const END = { sb: V(-0.8, 0, 0.3), bn: V(0.15, 0, 0.4), pa: V(1.1, 0, 0.3) };
const DOOR = { sb: Sx(8.2, 0, -12.6), pa: Sx(8.1, 0, -13.5), bn: Sx(8.0, 0, -11.7) };
const CARB = { sb: Sx(5.9, 0, -9.6), pa: Sx(5.6, 0, -11.2), bn: Sx(6.2, 0, -8.4) };
function seatCar(c, who) { placeIn(c, CAR, SEAT[who].x, SEAT[who].y, SEAT[who].z, 0); sitLegs(c); c.torso.rotation.set(-0.05, 0, 0); c.neck.rotation.set(0, 0, 0); }
function hop(c, who, ts, t0, t1, from) { const k = seg(ts, t0, t1); CAR.updateMatrixWorld(true); const to = CAR.localToWorld(SEAT[who].clone()); stand(c, lerp(from.x, to.x, ss(k)), lerp(0, to.y, k) + 0.9 * S(k * PI), lerp(from.z, to.z, ss(k)), PI); sitLegs(c); c.hips.position.y = lerp(c.o.hipY, 0.47, k); }
function getaway(c, who, ts, d) { // run from the store door to the car, hop in
  if (ts < 8.0 + d) { walkW(c, DOOR[who], CARB[who], ts, 6.6 + d, 8.0 + d, undefined, 0.9, 1.3); c.torso.rotation.set(0.2, 0, 0); }
  else if (ts < 8.5 + d) hop(c, who, ts, 8.0 + d, 8.5 + d, CARB[who]);
  else seatCar(c, who); }
const sirenK = (ts) => ts < 24.4 ? 0 : 1;

/* ---------- characters ---------- */
function animSB(c, ts) {
  c.arms.forEach((A) => (A.point = false)); c.ctrlHeld = false;
  let f = { open: 0.75 * blink(ts, 0.3), slant: 0.6, brow: 0.5, mouth: "angry", mo: 0.35, lx: 0, ly: 0 };
  const tk = talk("sb", ts), sp = speaking("sb", ts), ph = PH(ts);
  if (ph === "pitch") { const p = HQP.sb; stand(c, p.x, 0, p.z, 0.55); arms(c, V(-0.55, 1.15, 0.1), V(0.42, 0.35 + 0.25 * tk, 0.4)); c.arms[0].point = true; c.neck.rotation.set(0, 0.15, 0); f = { ...f, slant: 0.5, brow: 0.35, mouth: sp ? "yell" : "angry", mo: sp ? 0.3 + 0.6 * tk : 0.35 }; }
  else if (ph === "street") { getaway(c, "sb", ts, 0); arms(c, V(-0.36, 0.95, 0.45), V(0.36, 0.95, 0.45)); f = sp ? { ...yellF, slant: 0.5, mo: 0.5 + 0.7 * tk } : { ...grinF, slant: 0.3 }; }
  else if (ph === "shelf") { const p = ROW.sb; stand(c, p.x, 0, p.z, 0.25); if (ts < 12.4) { relax(c); c.neck.rotation.set(0, -0.6, 0); f = { ...slyF, lx: -0.5 }; }
    else { arms(c, V(-0.42, 0.1, 0.2), V(0.5, 0.75 + 0.2 * tk, 0.45)); f = sp ? { ...slyF, mouth: "yell", mo: 0.3 + 0.6 * tk } : slyF; if (ts > 13.2 && ts < 14.2) { c.neck.rotation.set(0, -0.5, 0); f = { ...f, slant: 0.9, brow: 0.8, lx: -0.6 }; } } }
  else if (ph === "selfie" || ph === "phone") { const p = SELF.sb, pose = ts > 18.8; stand(c, p.x, 0, p.z, faceTo(p, SELFCAM)); c.torso.rotation.set(0, 0, -0.12);
    arms(c, V(-0.42, 0.1, 0.25), pose ? V(0.45, 1.4, 0.35) : V(0.42, 0.3, 0.35)); f = sp ? { ...yellF, slant: 0.3, mo: 0.5 + 0.7 * tk } : pose ? { ...grinF, slant: 0.35, brow: 0.1 } : slyF;
    if (ph === "phone" && ts > 22.4) { f = sp ? { ...furyF, mo: 0.5 + 0.8 * tk } : furyF; } }
  else { const p = END.sb; stand(c, p.x, 0, p.z, 0.15);
    if (ts < 25.0) { arms(c, V(-0.45, 0.55, 0.4), V(0.45, 0.55, 0.4)); c.neck.rotation.set(0, 0.5, 0); f = { ...shockF, lx: 0.5 }; }
    else if (ts < 26.5) { arms(c, V(-0.42, 0.1, 0.2), V(0.35, 0.95 + 0.15 * tk, 0.5)); c.neck.rotation.set(0, -0.15, 0); f = sp ? { ...slyF, mouth: "grin", mo: 0.4 + 0.5 * tk, lx: 0.2 } : { ...slyF, lx: 0.3 }; }
    else { cheer(c, ts, 0.6); c.hips.position.y = c.o.hipY + 0.12 * Math.abs(S(ts * 7)); f = sp ? { ...yellF, slant: 0.4, mo: 0.5 + 0.8 * tk } : { ...grinF, slant: 0.4 }; } }
  c.setFace(f);
}
function animPA(c, ts) {
  c.arms.forEach((A) => (A.point = false)); c.ctrlHeld = false;
  let f = { open: 0.85 * blink(ts, 2.2), slant: 0.2, brow: 0.1, mouth: "grin", mo: 0.9, lx: 0, ly: 0 };
  const jig = (k) => c.leaves.forEach((l) => { l.tiltG.rotation.x = l.base + k * S(ts * 10 + l.ph); }); jig(0.08);
  const tk = talk("pa", ts), sp = speaking("pa", ts), ph = PH(ts);
  if (ph === "pitch") { const p = HQP.pa; placeIn(c, scene, p.x, p.y, p.z, -0.15); sitLegs(c); c.torso.rotation.set(0.05, 0, 0); c.neck.rotation.set(0, -0.2, 0); arms(c, V(-0.4, 0.55, 0.4), V(0.4, 0.55, 0.4)); f = { ...f, mo: 0.6, lx: -0.4 };
    if (sp) { arms(c, V(-0.75, 1.35, 0.2), V(0.75, 1.35, 0.2)); f = { ...shockF, mouth: "yell", mo: 0.5 + 0.9 * tk }; jig(0.4); } }
  else if (ph === "street") { getaway(c, "pa", ts, 0.15); arms(c, V(-0.7, 1.3, 0.15), V(0.7, 1.3, 0.15)); f = sp ? { ...yellF, mo: 0.5 + 0.9 * tk } : { ...grinF, mouth: "yell" }; jig(0.35); }
  else if (ph === "shelf") { const p = ROW.pa; stand(c, p.x, 0, p.z, -0.35);
    if (sp || (ts > 12.6 && ts < 14.2)) { arms(c, V(-0.5, 1.05, 0.5), V(0.5, 1.05, 0.5)); c.torso.rotation.set(0.12, 0, 0.05 * S(ts * 12)); f = { ...sadF, mo: sp ? 0.5 + 0.9 * tk : 0.7 }; jig(0.3); }
    else { relax(c); c.neck.rotation.set(0, 0.3, 0); f = { ...f, lx: 0.3 }; } }
  else if (ph === "selfie" || ph === "phone") { const p = SELF.pa, pose = ts > 18.8; stand(c, p.x, 0, p.z, faceTo(p, SELFCAM)); c.torso.rotation.set(0, 0, 0.1);
    if (pose) { cheer(c, ts > 20 ? 20 : ts, 1); f = sp ? { ...yellF, mo: 0.6 + 0.8 * tk } : { ...grinF, mouth: "yell" }; jig(0.3); } else { relax(c); f = { ...grinF }; }
    if (ph === "phone" && ts > 22.4) f = { ...shockF }; }
  else { const p = END.pa; stand(c, p.x, 0, p.z, -0.15);
    if (ts < 26.5) { arms(c, V(-0.5, 0.7, 0.4), V(0.5, 0.7, 0.4)); c.neck.rotation.set(0, 0.45, 0); f = { ...shockF, lx: 0.5 }; jig(0.25); }
    else { cheer(c, ts); c.hips.position.y = c.o.hipY + 0.18 * Math.abs(S(ts * 8)); f = sp ? { ...yellF, mo: 0.6 + 0.8 * tk } : { ...grinF, mouth: "yell" }; jig(0.45); } }
  c.setFace(f);
}
function animBN(c, ts) {
  c.arms.forEach((A) => (A.point = false)); c.ctrlHeld = false;
  let f = { open: 0.9 * blink(ts, 1.1), slant: -0.2, brow: -0.25, mouth: "grin", mo: 0.85, lx: 0, ly: 0 };
  const tk = talk("bn", ts), sp = speaking("bn", ts), ph = PH(ts);
  if (ph === "pitch") { const p = HQP.bn; placeIn(c, scene, p.x, p.y, p.z, 0.1); sitLegs(c); c.torso.rotation.set(0.05, 0, 0); c.neck.rotation.set(0, -0.3, 0); arms(c, V(-0.4, 0.55, 0.4), V(0.45, 0.5 + 0.15 * Math.abs(S(ts * 3)), 0.5)); f = sp ? { ...grinF, mouth: "yell", mo: 0.4 + 0.7 * tk } : { ...grinF, mo: 0.8, lx: -0.5 }; if (sp) c.neck.rotation.set(0, 0.1, 0); }
  else if (ph === "street") { getaway(c, "bn", ts, 0.3); arms(c, V(-0.6, 1.3, 0.2), V(0.6, 1.3, 0.2)); f = sp ? { ...yellF, mo: 0.5 + 0.8 * tk } : grinF; }
  else if (ph === "shelf") { const p = ROW.bn; stand(c, p.x, 0, p.z, 0); if (ts < 12.4) { relax(c); c.neck.rotation.set(0, -0.7, 0); f = { ...grinF, lx: 0.6 }; } else { arms(c, V(-0.42, 0.1, 0.2), V(0.42, 0.1, 0.2)); f = { ...grinF, lx: ts > 12.6 && ts < 14.2 ? 0.6 : 0 }; if (ts > 15.6) { arms(c, V(-0.42, 0.1, 0.2), V(0.4, 0.9, 0.5)); f = { ...grinF, mo: 1.0 }; } } }
  else if (ph === "selfie" || ph === "phone") { const p = SELF.bn; stand(c, p.x, 0, p.z, faceTo(p, SELFCAM)); const up = ss(seg(ts, 16.6, 17.2));
    arms(c, V(-0.42, 0.15, 0.25), V(lerp(0.4, 0.3, up), lerp(0.4, 1.55, up), lerp(0.4, 0.75, up))); f = sp ? { ...grinF, mouth: "yell", mo: 0.4 + 0.8 * tk } : { ...grinF, mo: 1.1 };
    if (ph === "phone") { f = ts > 22.4 ? { ...grinF, mo: 0.6, lx: 0.4 * S(ts * 2) } : grinF; } }
  else { const p = END.bn; stand(c, p.x, 0, p.z, 0.05);
    if (ts < 26.5) { arms(c, V(-0.45, 0.4, 0.35), V(0.4, 0.9, 0.5)); c.neck.rotation.set(0, 0.5, 0); f = { ...grinF, mo: 0.6, lx: 0.5 }; }
    else { cheer(c, ts, 2.2); c.hips.position.y = c.o.hipY + 0.15 * Math.abs(S(ts * 7.5 + 1)); f = sp ? { ...yellF, mo: 0.6 + 0.8 * tk } : grinF; } }
  c.setFace(f);
}

/* ---------- camera ---------- */
const faceCam = (c, dist, side, up, ld = 0.5, fov = 50) => { c.root.updateMatrixWorld(true); const hp = c.head.getWorldPosition(V()), fw = c.root.getWorldDirection(V()).setY(0).normalize(), rt = V(fw.z, 0, -fw.x); return { pos: hp.clone().add(fw.multiplyScalar(dist)).add(rt.multiplyScalar(side)).add(V(0, up, 0)), look: hp.clone().add(V(0, ld, 0)), focus: hp.clone().setY(0), fov }; };
function shot(t, ts) {
  const tt = t < 2 || t >= FREEZE ? FREEZE - 0.001 : t, ph = PH(tt);
  if (ph === "pitch") { if (tt > 4.2 && tt < 5.3) return { where: "hq", ...faceCam(PA, 2.6, 0.5, 0.5, 0.45, 50) };
    if (tt > 5.3) return { where: "hq", ...faceCam(BN, 3.0, 0.7, 0.8, 0.75, 50) };
    const k = eio(seg(tt, 2, 4.2)); return { where: "hq", pos: lerpV(V(1.6, 2.3, 4.9), V(1.2, 2.1, 4.2), k), look: V(-0.4, 1.35, -0.8), focus: V(0, 0, -0.8), fov: 52 }; }
  if (ph === "street") { const k = eio(seg(tt, 6.6, 10.2)); return { where: "street", pos: lerpV(Sx(2.6, 2.4, -2.6), Sx(2.4, 2.7, -3.8), k), look: lerpV(Sx(6.8, 1.1, -10.8), Sx(4.8, 1.0, -14.5), k), focus: Sx(6, 0, -10), fov: 54 }; }
  if (ph === "shelf") { if (tt < 12.4) { const k = eio(seg(tt, 10.2, 12.4)); SHELF.updateMatrixWorld(true);
      const a = SHELF.localToWorld(V(0.1, 0.9, 1.6)), b = SHELF.localToWorld(V(-0.05, 3.0, 1.85)), la = SHELF.localToWorld(V(0, 0.7, 0)), lb = SHELF.localToWorld(V(0, 2.8, 0));
      return { where: "hq", pos: lerpV(a, b, k), look: lerpV(la, lb, k), focus: SHELF.position, fov: 48 }; }
    if (tt > 12.6 && tt < 14.2) return { where: "hq", ...faceCam(PA, 2.6, 0.4, 0.45, 0.45, 50) };
    return { where: "hq", ...faceCam(SB, 3.0, -0.7, 0.6, 0.5, 50) }; }
  if (ph === "selfie") { if (tt < 18.6) return { where: "hq", ...faceCam(BN, 3.4, 0.9, 1.0, 0.7, 52) };
    return { where: "hq", pos: SELFCAM.clone().add(V(0, 0, 0)), look: V(0.3, 1.75, 0.35), focus: V(0.3, 0, 0.5), fov: 62, selfie: true }; }
  if (ph === "phone") return { where: "hq", pos: SELFCAM.clone(), look: V(0.3, 1.75, 0.35), focus: V(0.3, 0, 0.5), fov: 62, selfie: true, phone: true };
  if (tt < 25.0) return { where: "hq", pos: V(0.2, 2.2, 5.2), look: V(0.15, 1.4, 0.2), focus: V(0, 0, 0.4), fov: 50 };
  if (tt < 26.5) return { where: "hq", ...faceCam(SB, 2.7, -0.4, 0.45, 0.45, 50) };
  const k = eio(seg(tt, 26.5, 28.6)); return { where: "hq", pos: lerpV(V(0.2, 2.2, 5.6), V(0.18, 2.1, 5.1), k), look: V(0.15, 1.45, 0.3), focus: V(0, 0, 0.4), fov: 50, end: true };
}

/* ---------- overlay ---------- */
let SNAP = null;
function drawPhone(t, ts) {
  const g = octx, w = out.width, h = out.height, s = SCALE, k = ss(seg(ts, 21.0, 21.35));
  g.fillStyle = "#0b0912"; g.fillRect(0, 0, w, h);
  const sc = 0.85 + 0.15 * k, pw = 860 * s * sc, phh = 1640 * s * sc, x0 = (w - pw) / 2, y0 = (h - phh) / 2 + 40 * s;
  g.save(); g.globalAlpha = k; g.fillStyle = "#18161f"; g.beginPath(); g.roundRect(x0, y0, pw, phh, 90 * s * sc); g.fill();
  const ix = x0 + 30 * s * sc, iy = y0 + 30 * s * sc, iw = pw - 60 * s * sc, ih = phh - 60 * s * sc; g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(ix, iy, iw, ih, 64 * s * sc); g.fill(); g.clip();
  const u = (v) => v * s * sc;
  // header
  g.fillStyle = "#111"; g.font = `900 ${u(46)}px Inter`; g.textAlign = "left"; g.fillText("FruitGram", ix + u(40), iy + u(120));
  g.beginPath(); g.arc(ix + u(80), iy + u(210), u(40), 0, PI * 2); g.fillStyle = "#e0335a"; g.fill(); g.fillStyle = "#fff"; g.font = `900 ${u(30)}px Inter`; g.textAlign = "center"; g.fillText("HC", ix + u(80), iy + u(221));
  g.textAlign = "left"; g.fillStyle = "#111"; g.font = `800 ${u(34)}px Inter`; g.fillText("heistclub", ix + u(140), iy + u(200));
  // location line (the mistake)
  const locA = seg(ts, 22.2, 22.4), pulse = ts > 22.4 ? 0.5 + 0.5 * S(ts * 12) : 0;
  g.fillStyle = `rgb(${Math.round(90 + 165 * locA)},${Math.round(90 - 60 * locA)},${Math.round(90 - 50 * locA)})`; g.font = `800 ${u(42)}px Inter`;
  g.beginPath(); const px = ix + u(50), py = iy + u(292); g.arc(px, py - u(14), u(14), PI, 0); g.lineTo(px, py + u(12)); g.closePath(); g.fill(); g.fillText("SECRET HQ · 12 PULP STREET", px + u(30), py + u(4));
  if (locA > 0) { g.strokeStyle = `rgba(255,40,60,${0.6 + 0.4 * pulse})`; g.lineWidth = u(6); g.beginPath(); g.ellipse(ix + u(360), iy + u(280), u(345), u(50), 0, 0, PI * 2); g.stroke(); }
  // photo
  const py0 = iy + u(345), ph_ = iw; if (SNAP) { const sw = SNAP.width, sh = SNAP.height, side = Math.min(sw, sh * 0.82); g.drawImage(SNAP, (sw - side) / 2, sh * 0.06, side, side, ix, py0, iw, ph_); }
  // likes
  g.fillStyle = "#e0335a"; const hx = ix + u(60), hy = py0 + ph_ + u(70); g.beginPath(); g.moveTo(hx, hy + u(20)); g.bezierCurveTo(hx - u(45), hy - u(10), hx - u(20), hy - u(45), hx, hy - u(18)); g.bezierCurveTo(hx + u(20), hy - u(45), hx + u(45), hy - u(10), hx, hy + u(20)); g.fill();
  const likes = Math.floor(3 + 1200 * Math.pow(seg(ts, 21.4, 24.2), 2)); g.fillStyle = "#111"; g.font = `800 ${u(34)}px Inter`; g.fillText(`${likes} likes`, ix + u(110), hy + u(12));
  g.font = `600 ${u(32)}px Inter`; g.fillStyle = "#222"; g.fillText("heistclub  RETIRED!! last photo :)", ix + u(40), hy + u(80));
  g.restore();
  // notification banner
  const nA = seg(ts, 21.9, 22.1); if (nA > 0) { const ny = y0 + u(40) + (1 - nA) * -u(160);
    g.save(); g.globalAlpha = nA; g.fillStyle = "rgba(20,24,40,0.95)"; g.beginPath(); g.roundRect(x0 + u(40), ny, pw - u(80), u(170), u(36)); g.fill();
    g.fillStyle = "#2a5cff"; g.beginPath(); g.roundRect(x0 + u(80), ny + u(30), u(90), u(90), u(20)); g.fill(); g.fillStyle = "#fff"; g.font = `900 ${u(30)}px Inter`; g.textAlign = "center"; g.fillText("PD", x0 + u(125), ny + u(87));
    g.textAlign = "left"; g.font = `900 ${u(44)}px Inter`; g.fillText("FRUIT PD", x0 + u(195), ny + u(68)); g.font = `700 ${u(36)}px Inter`; g.fillStyle = "#c8d0ff"; g.fillText("liked your photo. See you soon!", x0 + u(195), ny + u(125)); g.restore(); }
}
function overlay(t, ts, sh) {
  const g = octx, w = out.width, h = out.height, s = SCALE;
  const big = (txt, y, size, col, a, rot = 0, sc = 1) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(w / 2, y * s); g.rotate(rot); g.scale(sc, sc); g.font = `italic 900 ${size * s}px Inter`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = size * 0.17 * s; g.strokeStyle = "#0b0912"; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); };
  const pop = (t0) => 1 + 0.25 * Math.exp(-(t - t0) * 9) * C((t - t0) * 20);
  const frozen = t < 2 || t >= FREEZE;
  // siren tint on the edges
  if (sirenK(ts) > 0 && !sh.phone) { const red = Math.floor(ts * 5) % 2 === 0, gr = g.createLinearGradient(red ? 0 : w, 0, red ? w * 0.45 : w * 0.55, 0); gr.addColorStop(0, red ? "rgba(255,30,50,0.32)" : "rgba(40,90,255,0.32)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  if (frozen) { big("WE RETIRED.", 300, 104, "#ffffff", 1, -0.05); big("FOR 9 SECONDS.", 420, 92, "#ffe14a", 1, -0.05, 1 + 0.02 * S(t * 6)); big("SEASON 2 SOON", 1720, 64, "#ff4f9a", 1, -0.03); return; }
  if (t > 2.1 && t < 4.2) { big("THE LAST JOB", 1540, 140, "#ffe14a", seg(t, 2.1, 2.3) * (1 - seg(t, 4.0, 4.2)), -0.04, pop(2.1)); big("HEIST CLUB EP.30 · SEASON FINALE", 1660, 50, "#ffffff", seg(t, 2.3, 2.5) * (1 - seg(t, 4.0, 4.2)), -0.04); }
  // selfie: viewfinder
  if (sh.selfie && !sh.phone) { g.save(); g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 6 * s; const m = 70 * s, L = 90 * s;
    [[m, m + 150 * s, 1, 1], [w - m, m + 150 * s, -1, 1], [m, h - m - 220 * s, 1, -1], [w - m, h - m - 220 * s, -1, -1]].forEach(([x, y, dx, dy]) => { g.beginPath(); g.moveTo(x, y + dy * L); g.lineTo(x, y); g.lineTo(x + dx * L, y); g.stroke(); });
    g.beginPath(); g.arc(w / 2, h - 170 * s, 62 * s, 0, PI * 2); g.lineWidth = 10 * s; g.stroke(); g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(w / 2, h - 170 * s, 48 * s, 0, PI * 2); g.fill(); g.restore(); }
  // flash
  const fl = ts > 20.0 && ts < 21.0 ? Math.exp(-(ts - 20.0) * 5) : 0; if (fl > 0.01) { g.fillStyle = `rgba(255,255,255,${fl})`; g.fillRect(0, 0, w, h); }
  const L = (who, i) => voLines(who)[i];
  kara(t, L("sb", 0), "ONE LAST JOB. THEN WE RETIRE.", 300, 80, "#ff8a8a");
  kara(t, L("pa", 0), "RETIRE?!", 300, 150, "#ffd23a", { allCol: true });
  kara(t, L("bn", 0), "CAN WE KEEP THE SNACKS?", 300, 84, "#ffe14a");
  kara(t, L("sb", 1), "GO GO GO!", 300, 150, "#ffffff", { allCol: true });
  kara(t, L("sb", 2), "SEASON ONE: COMPLETE.", 300, 92, "#ff8a8a");
  kara(t, L("pa", 2), "I'LL MISS IT!!!", 300, 130, "#ffd23a", { allCol: true });
  kara(t, L("sb", 3), "WE ARE OFFICIALLY... RETIRED.", 300, 80, "#ff8a8a");
  kara(t, L("bn", 2), "LAST PHOTO! EVERYBODY SAY...", 300, 80, "#ffe14a");
  kara(t, L("sb", 4), "HEIST CLUB!", 330, 150, "#ffffff", { allCol: true });
  kara(t, L("bn", 4), "POSTED!", 1760, 110, "#ffe14a", { allCol: true });
  kara(t, L("sb", 5), "...WITH OUR LOCATION?!", 1760, 86, "#ff8a8a");
  kara(t, L("sb", 6), "...ONE MORE JOB?", 300, 100, "#ff8a8a");
  kara(t, L("pa", 4), "ONE MORE JOB!!!", 300, 130, "#ffd23a", { allCol: true });
}

/* ---------- render ---------- */
addReact("pa", "gasp", 24.6); addReact("bn", "gasp", 24.7); addReact("bn", "laugh", 21.5);
let snapCanvas = null;
function renderAt(t) {
  const ts0 = t < 2 || t >= FREEZE ? FREEZE - 0.001 : t, phone = PH(ts0) === "phone";
  const ts = phone ? 20.02 : ts0; // the phone shows the frozen selfie
  const cz = carZ(ts); CAR.position.set(CARP.x, 0, cz); CAR.rotation.set(0, PI, 0); CAR.userData.wheels.forEach((wl) => (wl.rotation.x = (-cz / 0.46) % (PI * 2))); CAR.updateMatrixWorld(true);
  animPA(PA, ts); animBN(BN, ts); animSB(SB, ts);
  scene.updateMatrixWorld(true); SB.update(); BN.update(); PA.update();
  BOX.visible = PH(ts) === "street"; if (BOX.visible) { const a = fistW(SB, 0), b = fistW(SB, 1); BOX.position.copy(a.add(b).multiplyScalar(0.5)).add(V(0, -0.05, 0)); BOX.rotation.set(0, ts < 8.5 ? SB.root.rotation.y : PI, 0); BOX.scale.setScalar(0.8); }
  PHONE.visible = ts >= 16.6 && ts < 21.0; if (PHONE.visible) { PHONE.position.copy(fistW(BN, 1)).add(V(0, 0.12, 0)); PHONE.lookAt(SELFCAM); PHONE.rotateY(PI); }
  const sh = shot(t, ts0);
  if (camera.fov !== (sh.fov || 40)) { camera.fov = sh.fov || 40; camera.updateProjectionMatrix(); }
  setScene(sh.where, sh.focus || V());
  CAR.visible = sh.where === "street"; COPS.forEach((c) => (c.visible = false));
  SHELF.visible = sh.where === "hq"; shelfLight.intensity = sh.where === "hq" ? 30 : 0;
  const flash = Math.floor(ts * 5) % 2;
  if (sh.where === "street") { copLights.forEach((l, i) => { l.intensity = ts > 7.2 ? (flash === i ? 22 : 3) : 0; l.position.copy(Sx(6, 0, 4)).add(V(i ? 1.2 : -1.2, 2.4, 0)); }); storeLight.intensity = 10 + 8 * flash; storeLight.color.set("#ff3040"); }
  else { copLights.forEach((l, i) => { l.intensity = sirenK(ts) ? (flash === i ? 34 : 4) : 0; l.position.set(i ? 3.2 : -2.8, 2.6, 3.4); }); storeLight.intensity = 0; }
  camera.position.copy(sh.pos); camera.lookAt(sh.look);
  if (t >= 2 && t < FREEZE && !sh.selfie) { const kk = (ts > 8.0 && ts < 8.6) || (ts > 24.4 && ts < 24.9) ? 0.035 : 0; camera.position.x += noise1(t * 1.3) * 0.02 + noise1(t * 31) * kk; camera.position.y += noise1(t * 1.1 + 9) * 0.015 + noise1(t * 29 + 4) * kk; }
  if (params.get("cam")) { const q = params.get("cam").split(",").map(Number); camera.position.set(q[0], q[1], q[2]); camera.lookAt(q[3], q[4], q[5]); }
  DOF.focus = 0;
  present();
  if (phone) { if (!snapCanvas) { snapCanvas = document.createElement("canvas"); } snapCanvas.width = renderer.domElement.width; snapCanvas.height = renderer.domElement.height; snapCanvas.getContext("2d").drawImage(renderer.domElement, 0, 0); SNAP = snapCanvas; drawPhone(t, ts0); }
  else { octx.drawImage(renderer.domElement, 0, 0);
    const g = octx, w = out.width, h = out.height, vg = g.createRadialGradient(w / 2, h * 0.48, w * 0.35, w / 2, h / 2, h * 0.65);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.5)"); g.fillStyle = vg; g.fillRect(0, 0, w, h); }
  overlay(t, ts0, sh);
}
window.renderAt = renderAt; window.CH = { SB, BN, PA };
window.DUR = DUR;
window.frameData = () => out.toDataURL("image/jpeg", 0.95);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
else renderAt(parseFloat(params.get("t") || "1.5"));
