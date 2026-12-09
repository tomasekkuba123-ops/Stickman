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
const VO = {"sb": {"t0": 8.3, "env": [0.23, 0.65, 0.8, 0.99, 1, 0.83, 0.16, 0.81, 1, 0.54, 0.74, 0.6, 0.45, 0.45, 0.69, 0.47, 0.24, 0.49, 0.85, 0.5, 0.07, 0.08, 0.23, 0.25, 0.14, 0.26, 0.53, 0.56, 0.48, 0.44, 0.43, 0.36, 0.15, 0.14, 0.23, 0.21, 0.13, 0.1, 0.12, 0.19, 0.14, 0.12, 0.07]}, "bn": {"t0": 20.4, "env": [0.27, 0.53, 0.78, 0.9, 0.59, 0.24, 0.48, 0.84, 1, 1, 1, 0.8, 0.63, 1, 0.97, 0.12, 0.21, 0.33, 0.3, 0.24, 0.72, 0.96, 0.72, 0.63, 0.38, 0.31, 0.23, 0.15, 0.08, 0.02, 0.03]}, "pa": {"t0": 26.4, "env": [0.5, 0.97, 1, 1, 1, 0.76, 0.33, 0.12, 0.79, 0.8, 0.8, 0.84, 0.82, 0.78, 0.71, 0.55, 0.45, 0.41, 0.22, 0.09, 0.07]}};
/* ================= shared FX (from EP3): neon bloom, voice envelopes, arm helper =================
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
function setArmWorld(c, i, wp, pole) { c.root.updateMatrixWorld(true); c.arms[i].target.copy(c.torso.worldToLocal(wp.clone())); if (pole) c.arms[i].pole.copy(pole); }
function talk(who, ts) { const v = VO[who]; if (!v) return 0; const i = Math.floor((ts - v.t0) * 30); return i >= 0 && i < v.env.length ? v.env[i] : 0; }
const speaking = (who, ts) => { const v = VO[who]; return v && ts >= v.t0 && ts < v.t0 + v.env.length / 30; };
// make neon (unlit, non-tone-mapped) materials HDR-bright so only they cross the bloom threshold; call once after building the sets
function boostNeon(skip = []) { if (!BLOOM) return; const seen = new Set(); scene.traverse((o) => { const m = o.material; if (!m || Array.isArray(m) || seen.has(m)) return; seen.add(m); if (!(m.isMeshBasicMaterial && m.toneMapped === false && m.fog !== false)) return; for (let q = o; q; q = q.parent) if (skip.includes(q)) return; m.color.multiplyScalar(m.map ? 1.25 : 3.2); }); }
function present() { if (BLOOM) composer.render(); else renderer.render(scene, camera); }
/* ================= EP5 tail: "UNDERCOVER" — disguises, penthouse, golden controller, WANTED twist ================= */
INSIDE.visible = false; BOX.visible = false;
const PX = -500;                       // penthouse set offset
const BG = new THREE.Color("#1a1622"); scene.background = BG;
const ENV0 = scene.environment;
window.ready = false;

/* ---------- Blender panorama (upgrade): neon Fruit City at dusk, used as background + reflections ---------- */
let panoTex = null, panoEnv = null;
new THREE.TextureLoader().load("./pano_city.jpg", (tx) => {
  tx.mapping = THREE.EquirectangularReflectionMapping; tx.colorSpace = THREE.SRGBColorSpace;
  panoTex = tx; panoEnv = pmrem.fromEquirectangular(tx).texture;
  window.ready = true; renderAt(parseFloat(params.get("t") || "1.5"));
}, undefined, () => { window.ready = true; });

/* ---------- penthouse set ---------- */
const PENT = new THREE.Group(); PENT.position.set(PX, 0, 0); scene.add(PENT); PENT.visible = false;
const neonM = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
let doorL, doorR, scanPlane, scanEmitter, poster, posterMat, goldCtrl, pedRing;
const pLasers = [];
{
  const fl = mesh(new THREE.PlaneGeometry(14, 14), mat("#2a1a3c", { roughness: 0.45, metalness: 0.3, clearcoat: 0.2 }), false); fl.rotation.x = -PI / 2; PENT.add(fl);
  // inlaid neon lines on the floor
  for (const x of [-5, 5]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 13), neonM("#ff4fd8")); l.rotation.x = -PI / 2; l.position.set(x, 0.01, 0); PENT.add(l); }
  const wallM = mat("#2b1f42", { roughness: 0.55 });
  // back wall with a door gap at x 4.2..5.8 (height 2.7)
  const wA = mesh(new THREE.BoxGeometry(11.2, 5, 0.2), wallM, false); wA.position.set(-1.4, 2.5, -7); PENT.add(wA);
  const wB = mesh(new THREE.BoxGeometry(1.2, 5, 0.2), wallM, false); wB.position.set(6.4, 2.5, -7); PENT.add(wB);
  const wC = mesh(new THREE.BoxGeometry(1.6, 2.3, 0.2), wallM, false); wC.position.set(5.0, 3.85, -7); PENT.add(wC);
  for (const [y, c] of [[0.15, "#36e2ff"], [4.7, "#ff4fd8"]]) { const s = new THREE.Mesh(new THREE.BoxGeometry(14, 0.06, 0.05), neonM(c)); s.position.set(0, y, -6.88); PENT.add(s); }
  // elevator: bright box behind the door, sliding panels, cyan neon frame
  const el = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.7, 1.2), new THREE.MeshBasicMaterial({ color: "#ffe9c8", side: THREE.BackSide })); el.position.set(5.0, 1.35, -7.7); PENT.add(el);
  const dm = mat("#c9c3d8", { metalness: 0.8, roughness: 0.25 });
  doorL = mesh(new THREE.BoxGeometry(0.8, 2.7, 0.06), dm); doorL.position.set(4.6, 1.35, -6.95); PENT.add(doorL);
  doorR = mesh(new THREE.BoxGeometry(0.8, 2.7, 0.06), dm); doorR.position.set(5.4, 1.35, -6.95); PENT.add(doorR);
  for (const [x, y, w, h] of [[4.15, 1.37, 0.06, 2.74], [5.85, 1.37, 0.06, 2.74], [5.0, 2.74, 1.76, 0.06]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), neonM("#36e2ff")); f.position.set(x, y, -6.86); PENT.add(f); }
  const vip = neonSign("VIP", "#ffd23a", 1.4, 0.6, 150); vip.position.set(5.0, 3.4, -6.85); PENT.add(vip);
  const ph = neonSign("PENTHOUSE", "#ff4fd8", 3.6, 0.8, 130); ph.position.set(2.0, 3.9, -6.85); PENT.add(ph);
  // ceiling + neon strips
  const ceil = mesh(new THREE.BoxGeometry(14, 0.2, 14), mat("#1c1430"), false); ceil.position.set(0, 5.05, 0); PENT.add(ceil);
  for (const z of [-5, -2, 1, 4]) { const s = new THREE.Mesh(new THREE.BoxGeometry(8, 0.04, 0.12), neonM("#b27bff")); s.position.set(0, 4.93, z); PENT.add(s); }
  // glass side walls (x = ±7): mullions + faint glass, the panorama shows through
  const mm = mat("#15121c", { metalness: 0.7, roughness: 0.35 });
  for (const sx of [-7, 7]) {
    for (let z = -7; z <= 7; z += 2) { const m = mesh(new THREE.BoxGeometry(0.1, 5, 0.1), mm, false); m.position.set(sx, 2.5, z); PENT.add(m); }
    for (const y of [0.05, 1.05]) { const r = mesh(new THREE.BoxGeometry(0.08, 0.06, 14), mm, false); r.position.set(sx * 0.995, y, 0); PENT.add(r); }
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), new THREE.MeshPhysicalMaterial({ color: "#bfe8ff", roughness: 0.05, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false })); gl.rotation.y = PI / 2; gl.position.set(sx, 2.5, 0); PENT.add(gl);
  }
  // white leather couch + low table (luxury)
  const cm = mat("#efe8f4", { roughness: 0.45, clearcoat: 0.4 });
  const cb = mesh(rbox(1.0, 0.45, 3.2, 0.12), cm); cb.position.set(-5.6, 0.25, -2.5); PENT.add(cb);
  const cbk = mesh(rbox(0.3, 0.6, 3.2, 0.12), cm); cbk.position.set(-6.1, 0.7, -2.5); PENT.add(cbk);
  const tb = mesh(rbox(0.9, 0.08, 1.6, 0.04), mat("#15121c", { metalness: 0.6, roughness: 0.2 })); tb.position.set(-4.4, 0.42, -2.5); PENT.add(tb);
  // pedestal with the golden controller
  const ped = mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.1, 32), mat("#f2eefa", { roughness: 0.2, clearcoat: 1 })); ped.position.set(2.2, 0.55, -3.0); PENT.add(ped);
  pedRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.02, 8, 48), neonM("#ffd23a")); pedRing.rotation.x = PI / 2; pedRing.position.set(2.2, 1.1, -3.0); PENT.add(pedRing);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.8, 3.8, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#fff0b0", transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide })); cone.position.set(2.2, 3.0, -3.0); PENT.add(cone);
  goldCtrl = makeController(); goldCtrl.scale.setScalar(1.6);
  const gold = mat("#ffc83a", { metalness: 1, roughness: 0.22, clearcoat: 0.6 });
  goldCtrl.traverse((o) => { if (o.isMesh) o.material = gold; });
  goldCtrl.position.set(2.2, 1.32, -3.0); PENT.add(goldCtrl);
  // laser grid in front of the pedestal
  for (const [y, a] of [[0.35, 0.05], [0.75, -0.06], [1.15, 0.04], [1.55, -0.03]]) {
    const gp = new THREE.Group(); gp.position.set(2.2, y, -1.9); gp.rotation.z = a; PENT.add(gp);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 3.6, 6), neonM("#ff1a3a")); core.rotation.z = PI / 2; gp.add(core);
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 8), new THREE.MeshBasicMaterial({ color: "#ff2040", transparent: true, opacity: 0.25, depthWrite: false })); glow.rotation.z = PI / 2; gp.add(glow);
    pLasers.push({ gp, core, glow });
  }
  for (const x of [0.4, 4.0]) for (const y of [0.35, 0.75, 1.15, 1.55]) { const e = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 12), mm); e.rotation.z = PI / 2; e.position.set(x, y + (x - 2.2) * 0.0, -1.9); e.visible = false; PENT.add(e); }
  // scanner: ceiling emitter + a horizontal light sheet that sweeps down
  scanEmitter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 1.8), neonM("#3dffb0")); scanEmitter.position.set(5.0, 4.9, -4.4); PENT.add(scanEmitter);
  scanPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), new THREE.MeshBasicMaterial({ color: "#3dffb0", transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }));
  scanPlane.rotation.x = -PI / 2; scanPlane.position.set(5.0, 2.4, -4.4); PENT.add(scanPlane);
  // the WANTED screen (neon frame)
  posterMat = new THREE.MeshBasicMaterial({ map: canvasTex(900, 660, drawWanted), toneMapped: false, fog: false });
  poster = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.2), posterMat); poster.position.set(-1.6, 3.35, -6.87); PENT.add(poster);
  for (const [x, y, w, h] of [[-1.6, 4.48, 3.12, 0.06], [-1.6, 2.22, 3.12, 0.06], [-3.13, 3.35, 0.06, 2.32], [-0.07, 3.35, 0.06, 2.32]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), neonM("#ff4fd8")); f.position.set(x, y, -6.85); PENT.add(f); }
}
function drawWanted(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2a0f3a"); gr.addColorStop(1, "#120820"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "italic 900 130px Inter"; g.lineWidth = 14; g.strokeStyle = "#0b0912"; g.strokeText("WANTED", w / 2, 90); g.fillStyle = "#ff3355"; g.fillText("WANTED", w / 2, 90);
  // three cartoon mugshots, all with moustaches + shades
  const face = (cx, cy, kind) => {
    g.save(); g.translate(cx, cy);
    g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(-120, -150, 240, 300);
    if (kind === "sb") { g.fillStyle = "#e8323a"; g.beginPath(); g.moveTo(0, 110); g.bezierCurveTo(-130, 40, -110, -95, 0, -85); g.bezierCurveTo(110, -95, 130, 40, 0, 110); g.fill(); g.fillStyle = "#3aa040"; for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(i * 26, -92, 16, 34, i * 0.4, 0, PI * 2); g.fill(); } g.fillStyle = "#1a1210"; g.fillRect(-70, -128, 140, 36); g.fillRect(-100, -96, 200, 14); }
    if (kind === "bn") { g.fillStyle = "#f2cf2c"; g.beginPath(); g.ellipse(0, 0, 70, 135, 0.12, 0, PI * 2); g.fill(); g.fillStyle = "#5a4a20"; g.fillRect(-10, -150, 22, 26); }
    if (kind === "pa") { g.fillStyle = "#e0952f"; g.beginPath(); g.ellipse(0, 20, 95, 105, 0, 0, PI * 2); g.fill(); g.strokeStyle = "rgba(120,60,10,0.6)"; g.lineWidth = 4; for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(k * 26 - 60, -70); g.lineTo(k * 26 + 60, 110); g.stroke(); g.beginPath(); g.moveTo(k * 26 + 60, -70); g.lineTo(k * 26 - 60, 110); g.stroke(); } g.fillStyle = "#3aa040"; for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(i * 22, -110, 14, 46, i * 0.35, 0, PI * 2); g.fill(); } }
    const ey = kind === "bn" ? -35 : 0;
    g.fillStyle = "#0b0912"; g.beginPath(); g.roundRect(-62, ey - 18, 54, 34, 10); g.roundRect(8, ey - 18, 54, 34, 10); g.fill(); g.fillRect(-10, ey - 8, 20, 6);
    g.fillStyle = "#ff4fd8"; g.fillRect(-52, ey - 12, 16, 5); g.fillRect(18, ey - 12, 16, 5);
    const my = ey + 45; g.fillStyle = "#1a1210"; g.beginPath(); g.moveTo(0, my - 6); g.quadraticCurveTo(-40, my - 18, -62, my + 4); g.quadraticCurveTo(-30, my + 6, 0, my + 6); g.quadraticCurveTo(30, my + 6, 62, my + 4); g.quadraticCurveTo(40, my - 18, 0, my - 6); g.fill();
    g.restore();
  };
  face(160, 330, "sb"); face(450, 330, "bn"); face(740, 330, "pa");
  g.font = "italic 900 62px Inter"; g.lineWidth = 9; g.strokeStyle = "#0b0912"; g.strokeText("THE MOUSTACHE GANG", w / 2, 540); g.fillStyle = "#ffd23a"; g.fillText("THE MOUSTACHE GANG", w / 2, 540);
  g.font = "900 38px Inter"; g.fillStyle = "#ffffff"; g.fillText("REWARD: 1,000,000 COINS", w / 2, 610);
}

/* ---------- disguises: moustache + shades (+ fedora for the boss) ---------- */
function makeStache(w) {
  const g = new THREE.Group(), m = mat("#1a1210", { roughness: 0.85, sheen: 1, sheenColor: new THREE.Color("#5a4030") });
  for (const s of [-1, 1]) {
    const a = mesh(new THREE.CapsuleGeometry(0.034 * w, 0.13 * w, 6, 12), m); a.rotation.z = s * (PI / 2 - 0.3); a.position.set(s * 0.075 * w, -0.012 * w, 0); g.add(a);
    const tip = mesh(new THREE.SphereGeometry(0.026 * w, 10, 8), m); tip.position.set(s * 0.15 * w, 0.012 * w, 0); g.add(tip);
  }
  return g;
}
function makeShades(d) {
  const g = new THREE.Group(), m = mat("#0b0912", { roughness: 0.1, clearcoat: 1, metalness: 0.3 });
  for (const s of [-1, 1]) { const l = mesh(rbox(d * 0.62, d * 0.4, 0.03, 0.035), m); l.position.set(s * d * 0.5, 0, 0); g.add(l); const glint = new THREE.Mesh(new THREE.PlaneGeometry(d * 0.18, d * 0.05), new THREE.MeshBasicMaterial({ color: "#ff9be8", transparent: true, opacity: 0.8 })); glint.position.set(s * d * 0.5 - d * 0.12, d * 0.1, 0.02); glint.rotation.z = 0.3; g.add(glint); }
  const br = mesh(new THREE.BoxGeometry(d * 0.45, 0.025, 0.025), m); br.position.y = d * 0.06; g.add(br);
  return g;
}
const DIS = {};
for (const [k, c] of [["SB", SB], ["BN", BN], ["PA", PA]]) {
  const F = c.face, eL = F.eyeL.position, eR = F.eyeR.position, E = eL.clone().add(eR).multiplyScalar(0.5), d = eL.distanceTo(eR);
  const M = (F.mouths.grin || Object.values(F.mouths)[0]).position;
  const st = makeStache(2.1 * d / 0.36); st.position.copy(lerpV(E, M, 0.66)).add(V(0, 0, 0.12)); c.head.add(st);
  const sh = makeShades(d * 1.25); sh.position.copy(E).add(V(0, 0.01, 0.17)); c.head.add(sh);
  DIS[k] = { st, sh, st0: st.position.clone() };
}
{ // SB fedora
  const hm = mat("#2a2236", { roughness: 0.7, sheen: 1, sheenColor: new THREE.Color("#8a6ac0") });
  const hat = new THREE.Group(); const crown = mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.3, 24), hm); crown.position.y = 0.15; hat.add(crown);
  const brim = mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.03, 32), hm); hat.add(brim);
  const band = mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.07, 24), neonM("#ff4fd8")); band.position.y = 0.05; hat.add(band);
  hat.position.set(0, 1.3, -0.05); hat.rotation.set(-0.12, 0, 0.12); SB.head.add(hat); DIS.SB.hat = hat;
}
// BN's flying moustache (a copy that leaves the face when he sneezes)
const FLY = makeStache(2.1 * BN.face.eyeL.position.distanceTo(BN.face.eyeR.position) / 0.36); scene.add(FLY); FLY.visible = false;
// spare moustache in PA's fist at the start
const SPARE = makeStache(2.6); scene.add(SPARE);

/* ---------- lights ---------- */
const pentAmb = new THREE.PointLight("#b27bff", 0, 22, 1.0); pentAmb.position.set(PX, 4.2, -2); scene.add(pentAmb);
const pentAll = new THREE.PointLight("#fff4e8", 0, 26, 0.8); pentAll.position.set(PX - 0.5, 4.5, -3.5); scene.add(pentAll);
const pentRed = new THREE.PointLight("#ff1a30", 0, 22, 1.0); pentRed.position.set(PX + 1.5, 4.3, -2.5); scene.add(pentRed);
const scanLight = new THREE.PointLight("#3dffb0", 0, 6, 1.4); scene.add(scanLight);
const ctrlSpot = new THREE.SpotLight("#fff0b0", 0, 8, 0.35, 0.5); ctrlSpot.position.set(PX + 2.2, 4.8, -3.0); ctrlSpot.target.position.set(PX + 2.2, 1.2, -3.0); scene.add(ctrlSpot, ctrlSpot.target);
const posterSpot = new THREE.SpotLight("#ffffff", 0, 12, 0.5, 0.4); posterSpot.position.set(PX - 1.6, 4.6, -3.0); posterSpot.target.position.set(PX - 1.6, 2.6, -7); scene.add(posterSpot, posterSpot.target);

/* ---------- movement helpers ---------- */
function follow(c, ts, keys, tip = false) { // keys: [t, x, z, ry] in penthouse coords; moves between consecutive keys
  let i = 0; while (i < keys.length - 1 && ts > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const k = b === a ? 1 : clamp01(seg(ts, a[0], b[0]));
  const moving = (b[1] !== a[1] || b[2] !== a[2]) && k > 0 && k < 1;
  const x = lerp(a[1], b[1], ss(k)), z = lerp(a[2], b[2], ss(k));
  const ry = moving ? Math.atan2(b[1] - a[1], b[2] - a[2]) : k >= 1 ? b[3] : a[3];
  placeIn(c, scene, PX + x, 0, z, ry);
  if (moving) { runLegs(c, ts * (tip ? 0.55 : 0.8), tip ? 0.45 : 0.6); c.torso.rotation.set(tip ? 0.18 : 0.06, 0, 0); } else { standLegs(c); c.torso.rotation.set(0, 0, 0); }
  return moving;
}
function hop(ts, t0) { return 0.28 * Math.max(0, S(PI * seg(ts, t0, t0 + 0.4))) * (ts > t0 ? 1 : 0); }
function clamp01(v) { return Math.max(0, Math.min(1, v)); }
const relax = (c) => { const x = c.o.shoulderX + 0.1, y = c.o.shoulderY - 0.62; arms(c, V(-x, y, 0.08), V(x, y, 0.08)); };
const creep = (c, ts) => { const y = c.o.shoulderY - 0.1, b = 0.04 * S(ts * 5); arms(c, V(-0.32, y + b, 0.38), V(0.32, y - b, 0.38)); };
const shock = (c) => { const y = c.o.shoulderY + 0.32; arms(c, V(-0.3, y, 0.3), V(0.3, y, 0.3)); };
function puff(p, pos, t0, ts) { const u = (ts - t0) / 0.45; p.visible = u > 0 && u < 1; if (!p.visible) return; p.position.copy(pos); p.scale.setScalar(0.7 + 1.9 * u); p.material.opacity = 0.9 * (1 - u); }
const headW = (c) => { const v = V(); c.head.getWorldPosition(v); return v; };

/* ---------- character paths (penthouse coords) ---------- */
const PATH = {
  SB: [[10.6, 5.0, -7.4, 0], [12.0, 4.2, -4.2, 0], [15.5, 4.2, -4.2, 0], [16.9, 2.0, -0.95, PI], [17.6, 2.0, -0.95, PI], [18.1, 2.0, -1.2, PI]],
  BN: [[10.9, 5.0, -7.4, 0], [12.3, 5.15, -4.8, 0], [15.6, 5.15, -4.8, 0], [17.1, 3.3, -0.5, PI], [17.8, 3.3, -0.5, PI], [18.3, 3.3, -0.65, PI]],
  PA: [[11.2, 5.0, -7.4, 0], [12.5, 6.0, -4.3, -0.2], [15.55, 6.0, -4.3, -0.2], [17.0, 0.9, -0.6, PI], [17.7, 0.9, -0.6, PI], [18.2, 0.9, -0.8, PI]],
};
const FINAL = { SB: V(-2.55, 0, -4.7), BN: V(-1.6, 0, -5.1), PA: V(-0.65, 0, -4.7) };
const HQP = { SB: [-1.0, 0.3, 0.2], BN: [0, 0.0, 0], PA: [1.0, 0.3, -0.2] };
function stageOf(ts) { return ts < 9.8 ? "hq" : ts < 26.3 ? "pent" : "final"; }

/* ---------- STRAWBERRY (boss) ---------- */
function animSB(c, ts) {
  c.arms.forEach((A) => (A.point = false)); c.ctrlHeld = false;
  let f = { open: 0.8 * blink(ts, 0.3), slant: 0.5, brow: 0.4, mouth: "angry", mo: 0.4, lx: 0, ly: 0 };
  const st = stageOf(ts);
  if (st === "hq") {
    const p = HQP.SB; placeIn(c, scene, p[0], 0, p[1], p[2]); c.root.position.y += hop(ts, 6.4); standLegs(c); c.torso.rotation.set(0, 0, 0); c.neck.rotation.set(0, 0, 0); relax(c);
    if (ts < 6.4) f = { ...f, lx: 0.6 };
    else if (ts < 8.2) { f = { open: 0.9, slant: 0.2, brow: 0.1, mouth: "grin", mo: 0.6, lx: 0.2, ly: 0 }; arms(c, V(-0.25, 1.35, 0.35), V(0.42, 0.62, 0.1)); }
    else { const tk = talk("sb", ts); arms(c, V(-0.3, 0.82, 0.38), V(0.3, 0.82, 0.38)); f = { open: 0.75, slant: 0.55, brow: 0.5, mouth: speaking("sb", ts) ? "yell" : "angry", mo: speaking("sb", ts) ? 0.35 + 0.8 * tk : 0.5, mw: -0.05, lx: 0, ly: 0 }; }
  } else if (st === "pent") {
    const mv = follow(c, ts, PATH.SB, ts > 14.3); c.neck.rotation.set(0, 0, 0);
    if (ts < 14.3) { relax(c); if (ts > 12.0 && ts < 13.7) f = { ...f, open: 1, slant: 0.1, brow: 0.1, mouth: "angry", mo: 0.3, ly: 0.5 }; else if (ts >= 13.7) f = { open: 0.85, slant: 0.4, brow: 0.3, mouth: "grin", mo: 0.6, lx: 0, ly: 0 }; }
    else if (ts < 18.2) { creep(c, ts); f = { open: 0.7, slant: 0.6, brow: 0.6, mouth: "angry", mo: 0.3, lx: 0, ly: -0.1 }; }
    else if (ts < 21.1) { const r = ss(seg(ts, 18.2, 19.4)); arms(c, V(-0.32, 0.9, 0.3), lerpV(V(0.3, 1.0, 0.38), V(0.12, 1.02, 0.78), r)); f = { open: 0.95, slant: 0.4, brow: 0.5, mouth: "grin", mo: 0.5, mw: 0.15, lx: 0, ly: 0 }; if (ts > 20.0) f = { ...f, lx: 0.8, mouth: "angry", slant: 0.7, brow: 0.7 }; }
    else if (ts < 23.9) { shock(c); f = { open: 1, slant: 0, brow: -0.3, mouth: "yell", mo: 1.1, lx: 0, ly: 0 }; if (ts > 22.2) { f = { open: 0.75, slant: 0.85, brow: 0.8, mouth: "angry", mo: 0.9, mw: 0.12, lx: 0.8, ly: 0, glow: 1 }; arms(c, V(-0.45, 0.8, 0.3), V(0.45, 0.8, 0.3)); c.neck.rotation.set(0, 0.6, 0); } }
    else { relax(c); c.neck.rotation.set(0, -0.6, 0); f = { open: 1, slant: 0, brow: -0.4, mouth: "yell", mo: 0.8, lx: -0.6, ly: 0.3 }; }
    if (mv && ts > 14.3) f.ly = -0.2;
  } else {
    placeIn(c, scene, PX + FINAL.SB.x, 0, FINAL.SB.z, 0.15); standLegs(c); c.torso.rotation.set(0, 0, 0); c.neck.rotation.set(0, 0, 0);
    arms(c, V(-0.42, 1.4, 0.3), V(0.42, 1.4, 0.3)); f = { open: 1, slant: -0.1, brow: -0.45, browY: 0.04, mouth: "yell", mo: 0.9 + 0.05 * S(ts * 20), lx: 0.2, ly: 0 };
    if (ts > 27.2) { const k = ss(seg(ts, 27.2, 27.5)); arms(c, V(-0.45, 0.75, 0.2), lerpV(V(0.42, 1.4, 0.3), V(0.85, 1.25, 0.4), k)); c.arms[1].point = true; c.neck.rotation.set(0, 0.45 * k, 0); f = { open: 0.75, slant: 0.85, brow: 0.8, mouth: "angry", mo: 0.9, mw: 0.12, lx: 0.8, ly: 0, glow: 1 }; }
  }
  c.setFace(f);
}

/* ---------- BANANA (the sneezer) ---------- */
function animBN(c, ts) {
  c.arms.forEach((A) => (A.point = false)); c.ctrlHeld = false;
  let f = { open: 0.9 * blink(ts, 1.1), slant: -0.2, brow: -0.25, mouth: "grin", mo: 0.85, lx: 0, ly: 0 };
  const st = stageOf(ts); const D = DIS.BN.st; D.position.copy(DIS.BN.st0); D.rotation.set(0, 0, 0); D.visible = true;
  if (st === "hq") {
    const p = HQP.BN; placeIn(c, scene, p[0], 0, p[1], p[2]); c.root.position.y += hop(ts, 6.9); standLegs(c); c.torso.rotation.set(0, 0, 0); c.neck.rotation.set(0, 0, 0.05 * S(ts * 3)); relax(c);
    if (ts > 6.9) { arms(c, V(-0.5, 1.45, 0.25), V(0.5, 1.45, 0.25)); f = { open: 0.95, slant: -0.3, brow: -0.45, mouth: "grin", mo: 1.0, lx: 0, ly: 0.1 }; }
  } else if (st === "pent") {
    const mv = follow(c, ts, PATH.BN, ts > 14.5); c.neck.rotation.set(0, 0, 0);
    if (ts < 14.5) {
      relax(c);
      const slip = ss(seg(ts, 12.5, 12.9)) * (1 - ss(seg(ts, 13.4, 13.6)));
      D.rotation.z = 1.25 * slip; D.position.y -= 0.14 * slip; D.position.x += 0.1 * slip;
      if (ts > 12.5 && ts < 13.7) { f = { ...f, open: 1, mouth: "grin", mo: 0.5, mw: -0.2, lx: -0.3, ly: -0.5, brow: 0.3 }; }
      if (ts > 13.25 && ts < 13.75) arms(c, V(-0.42, 1.0, 0.08), V(0.12, 1.58, 0.42));
    } else if (ts < 19.8) { creep(c, ts); f = { open: 0.8, slant: -0.1, brow: -0.1, mouth: "grin", mo: 0.45, mw: -0.2, lx: 0.1, ly: 0 }; }
    else if (ts < 21.1) { // ah... ah...
      const k = seg(ts, 19.8, 21.05); c.neck.rotation.set(-0.35 * ss(k), 0, 0); c.torso.rotation.set(-0.12 * ss(k), 0, 0);
      arms(c, V(-0.3, 1.15, 0.35), V(0.3, 1.15, 0.35)); f = { open: 0.35 + 0.3 * S(ts * 7), slant: -0.4, brow: -0.6, browY: 0.05, mouth: "yell", mo: 0.6 + 0.5 * talk("bn", ts), lx: 0, ly: 0.5 };
    } else if (ts < 21.6) { // ACHOO
      const k = seg(ts, 21.1, 21.25); c.neck.rotation.set(0.45 * k, 0, 0); c.torso.rotation.set(0.25 * k, 0, 0); arms(c, V(-0.35, 1.0, 0.4), V(0.35, 1.0, 0.4));
      f = { open: 0.1, slant: 0, brow: 0.3, mouth: "yell", mo: 1.3, lx: 0, ly: 0 }; D.visible = false;
    } else if (ts < 23.9) { D.visible = false; shock(c); f = { open: 1, slant: 0, brow: -0.5, browY: 0.05, mouth: "yell", mo: 0.9, mw: -0.2, lx: -0.3, ly: 0 }; if (ts > 22.2) f = { open: 1, slant: -0.3, brow: -0.5, mouth: "grin", mo: 0.6, mw: -0.25, lx: -0.6, ly: 0 }; }
    else { D.visible = false; relax(c); c.neck.rotation.set(0, -0.6, 0); f = { open: 1, slant: 0, brow: -0.4, mouth: "yell", mo: 0.8, lx: -0.6, ly: 0.3 }; }
    if (mv && ts > 14.5) f.ly = -0.2;
  } else {
    D.visible = false;
    placeIn(c, scene, PX + FINAL.BN.x, 0, FINAL.BN.z, 0); standLegs(c); c.torso.rotation.set(0, 0, 0); c.neck.rotation.set(0, 0, 0.06);
    arms(c, V(-0.5, 1.5, 0.3), V(0.5, 1.5, 0.3)); f = { open: 1, slant: -0.3, brow: -0.5, browY: 0.05, mouth: "grin", mo: 1.1, mw: 0.1, lx: 0, ly: 0.1 };
    if (ts > 27.2) { const k = ss(seg(ts, 27.2, 27.5)); relax(c); arms(c, V(-0.42, 1.0, 0.08), lerpV(V(0.5, 1.5, 0.3), V(0.38, 1.55, 0.45), k)); c.arms[1].point = false; c.neck.rotation.set(-0.1 * k, 0, 0.1); f = { open: 0.6, slant: -0.4, brow: -0.5, mouth: "grin", mo: 1.2, mw: 0.25, lx: 0, ly: 0 }; }
  }
  c.setFace(f);
}

/* ---------- PINEAPPLE ---------- */
function animPA(c, ts) {
  c.arms.forEach((A) => (A.point = false)); c.ctrlHeld = false;
  let f = { open: 0.85 * blink(ts, 2.2), slant: 0.4, brow: 0.35, mouth: "angry", mo: 0.5, lx: 0, ly: 0 };
  const yell = { open: 1, slant: 0, brow: -0.35, browY: 0.05, mouth: "yell", mo: 1.1, lx: 0, ly: 0 };
  const jig = (k) => c.leaves.forEach((l) => { l.tiltG.rotation.x = l.base + k * S(ts * 10 + l.ph); });
  jig(0.06);
  const st = stageOf(ts);
  if (st === "hq") {
    const p = HQP.PA; placeIn(c, scene, p[0], 0, p[1], p[2]); c.root.position.y += hop(ts, 7.4); standLegs(c); c.torso.rotation.set(0, 0, 0); c.neck.rotation.set(0, 0, 0);
    if (ts < 6.3) { arms(c, V(-0.35, 0.7, 0.2), V(0.25, 1.45 + 0.05 * S(ts * 12), 0.4)); f = { ...yell, mo: 1.0 + 0.2 * S(ts * 14) }; jig(0.25); }
    else if (ts < 8.2) { arms(c, V(-0.6, 1.2, 0.25), V(0.6, 1.2, 0.25)); f = { open: 1, slant: -0.2, brow: -0.3, mouth: "grin", mo: 1.1, lx: 0, ly: 0 }; jig(0.2); }
    else { relax(c); f = { ...f, slant: 0.5, brow: 0.5, mouth: "grin", mo: 0.6, lx: -0.5 }; }
  } else if (st === "pent") {
    const mv = follow(c, ts, PATH.PA, ts > 14.4); c.neck.rotation.set(0, 0, 0);
    if (ts < 14.4) { relax(c); if (ts > 12.0 && ts < 13.7) f = { ...f, open: 1, ly: 0.5, mouth: "angry", mo: 0.3 }; else if (ts > 13.7) { f = { ...yell, mouth: "grin" }; arms(c, V(-0.55, 1.2, 0.25), V(0.55, 1.2, 0.25)); jig(0.2); } }
    else if (ts < 21.4) { creep(c, ts); f = { open: 0.7, slant: 0.5, brow: 0.5, mouth: "angry", mo: 0.3, lx: 0.3, ly: 0 }; if (ts > 20.0) f = { ...f, lx: 0.7, open: 1, slant: 0.1, brow: 0.0 }; }
    else if (ts < 23.9) { shock(c); f = { ...yell, mo: 1.25 + 0.1 * S(ts * 30) }; jig(0.3); }
    else { relax(c); c.neck.rotation.set(0, -0.5, 0); f = { ...yell, mo: 0.9, lx: -0.6, ly: 0.3 }; }
    if (mv && ts > 14.4) f.ly = -0.2;
  } else {
    placeIn(c, scene, PX + FINAL.PA.x, 0, FINAL.PA.z, -0.15); standLegs(c); c.torso.rotation.set(0, 0, 0); c.neck.rotation.set(0, 0, 0);
    const tk = talk("pa", ts), sh_ = speaking("pa", ts) ? 0.06 * S(ts * 38) : 0;
    arms(c, V(-0.62, 1.25 + sh_, 0.25), V(0.62, 1.25 - sh_, 0.25)); f = { ...yell, mo: speaking("pa", ts) ? 0.5 + 0.9 * tk : 1.15, mw: 0.1 }; jig(0.3);
  }
  c.setFace(f);
}

/* ---------- disguise visibility, flying moustache, puffs ---------- */
function disguises(ts) {
  const on = { SB: ts >= 6.4, BN: ts >= 6.9, PA: ts >= 7.4 };
  for (const k of ["SB", "BN", "PA"]) { DIS[k].sh.visible = on[k]; if (k !== "BN") DIS[k].st.visible = on[k]; else if (!on.BN) DIS.BN.st.visible = false; }
  DIS.SB.hat.visible = on.SB;
  SPARE.visible = ts < 6.4; if (SPARE.visible) { SPARE.position.copy(fistW(PA, 1)).add(V(0, 0.12, 0.08)); SPARE.rotation.set(0, 0, 0.15 * S(ts * 12)); }
  puffs.forEach((p) => (p.visible = false)); stars.forEach((s) => (s.visible = false));
  if (ts < 9.8) [["SB", 6.4], ["BN", 6.9], ["PA", 7.4]].forEach(([k, t0], i) => { const c = { SB, BN, PA }[k]; puff(puffs[i], headW(c).add(V(0, k === "BN" ? 1.3 : 0.55, 0.3)), t0, ts); });
  // BN's moustache flies into the lasers
  puff(puffs[3], V(PX + 2.25, 1.15, -1.9), 21.45, ts); if (puffs[3].visible) { puffs[3].material.color.set("#ff6070"); puffs[3].scale.multiplyScalar(0.35); } else puffs[3].material.color.set("#ffffff");
  FLY.visible = ts >= 21.12 && ts < 26.3;
  if (FLY.visible) {
    const a = V(PX + 3.3, 1.72, -0.85), b = V(PX + 2.25, 1.15, -1.9), fl = V(PX + 2.1, 0.03, -2.15);
    if (ts < 21.45) { const k = seg(ts, 21.12, 21.45); FLY.position.copy(lerpV(a, b, k)); FLY.position.y += 0.45 * S(PI * k); FLY.rotation.set(0, PI, k * 6); }
    else { const k = ss(seg(ts, 21.45, 21.95)); FLY.position.copy(lerpV(b, fl, k)); FLY.rotation.set(-PI / 2 * k, PI, 6 + k * 2); }
  }
}

/* ---------- scene switching ---------- */
function setScene5(where, focus, prot) {
  scene.background = BG; scene.backgroundIntensity = 1; scene.environment = ENV0; scene.environmentIntensity = 0.45;
  setScene(where === "hq" ? "hq" : "pent", focus);
  INSIDE.visible = false; insideLight.intensity = 0; pedLight.intensity = 0; alarm.intensity = 0; lasers.forEach((L) => (L.gp.visible = false));
  copLights.forEach((l) => (l.intensity = 0));
  PENT.visible = where !== "hq";
  if (where !== "hq") {
    if (panoTex) { scene.background = panoTex; scene.environment = panoEnv; scene.environmentIntensity = 0.7; scene.backgroundIntensity = 0.55; const pr = prot ?? PANO_ROT; scene.backgroundRotation.set(0, pr, 0); scene.environmentRotation.set(0, pr, 0); }
    scene.fog.near = 40; scene.fog.far = 120; key.intensity = 1.5; key.color.set("#ffd8f0");
  }
}
const PANO_ROT = parseFloat(params.get("prot") || "0");

/* ---------- camera ---------- */
function shot(t, ts) {
  const tt = t < 2 || t >= FREEZE ? FREEZE - 0.001 : t;
  if (tt < 3.3) { const k = eio(seg(tt, 2, 3.3)), p = V(PX - 4.6, 1.9, lerp(0.6, 0.1, k)); return { where: "pent", pos: p, look: p.clone().add(V(-1, 0.06, lerp(-0.4, 0.0, k))), focus: V(PX - 4, 0, 0), fov: 58, prot: 3.14 }; }
  if (tt < 9.8) { const k = eio(seg(tt, 3.3, 9.8)); return { where: "hq", pos: lerpV(V(0, 1.85, 6.4), V(0, 1.75, 5.2), k), look: V(0, 1.25, 0), focus: V(), fov: 46 }; }
  if (tt < 14.6) { const k = eio(seg(tt, 9.8, 14.6)); return { where: "pent", pos: lerpV(V(PX + 5.6, 2.0, 2.0), V(PX + 5.5, 1.9, 1.1), k), look: V(PX + 5.1, 1.3, -4.6), focus: V(PX + 5, 0, -4.5), fov: 50 }; }
  if (tt < 16.0) { const k = eio(seg(tt, 14.6, 16.0)); return { where: "pent", pos: lerpV(V(PX + 3.7, 1.85, -0.2), V(PX + 3.4, 1.75, -0.7), k), look: V(PX + 2.2, 1.3, -3.0), focus: V(PX + 2.2, 0, -3), fov: 34 }; }
  if (tt < 19.8) { const k = eio(seg(tt, 16.0, 19.8)); return { where: "pent", pos: lerpV(V(PX - 1.9, 2.3, -5.7), V(PX - 1.0, 2.0, -4.6), k), look: V(PX + 2.1, 1.1, -0.8), focus: V(PX + 2.2, 0, -1), fov: 50 }; }
  if (tt < 21.9) { const k = eio(seg(tt, 19.8, 21.9)); return { where: "pent", pos: lerpV(V(PX + 2.3, 2.0, -4.3), V(PX + 2.4, 1.95, -4.0), k), look: V(PX + 3.1, 1.65, -0.6), focus: V(PX + 3.2, 0, -0.6), fov: 40 }; }
  if (tt < 23.9) { const k = eio(seg(tt, 21.9, 23.9)); return { where: "pent", pos: lerpV(V(PX - 1.4, 2.2, -5.3), V(PX - 1.1, 2.1, -4.9), k), look: V(PX + 2.1, 1.1, -0.8), focus: V(PX + 2.2, 0, -1), fov: 50 }; }
  if (tt < 26.3) { const k = eio(seg(tt, 23.9, 26.3)); return { where: "pent", pos: lerpV(V(PX - 1.6, 1.9, -0.6), V(PX - 1.6, 2.7, -3.0), k), look: V(PX - 1.6, 3.2, -7), focus: V(PX - 1.6, 0, -5), fov: 50 }; }
  const k = eio(seg(tt, 26.3, 28.6)); return { where: "pent", pos: lerpV(V(PX - 1.6, 1.45, 1.2), V(PX - 1.6, 1.5, 0.6), k), look: V(PX - 1.6, 2.45, -6.5), focus: V(PX - 1.6, 0, -5.6), fov: 54 };
}

/* ---------- overlay ---------- */
function overlay(t, ts, where) {
  const g = octx, w = out.width, h = out.height, s = SCALE;
  const big = (txt, y, size, col, a, rot = 0, sc = 1) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(w / 2, y * s); g.rotate(rot); g.scale(sc, sc); g.font = `italic 900 ${size * s}px Inter`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = size * 0.17 * s; g.strokeStyle = "#0b0912"; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); };
  const pop = (t0) => 1 + 0.25 * Math.exp(-(t - t0) * 9) * C((t - t0) * 20);
  const frozen = t < 2 || t >= FREEZE;
  // wanted stars once the alarm goes off
  if (ts >= 21.45 && where !== "hq") { const n = Math.min(5, 1 + Math.floor((ts - 21.45) * 5)); const fl = ts < 23.9 ? Math.floor(t * 8) % 2 : 1; for (let i = 0; i < 5; i++) drawStar(g, w - (70 + (4 - i) * 78) * s, 110 * s, 32 * s, i < n && fl); }
  if (frozen) { big("NOBODY WILL", 1440, 105, "#ffffff", 1, -0.05); big("KNOW IT'S US...", 1560, 105, "#ffd23a", 1, -0.05, 1 + 0.02 * S(t * 6)); return; }
  if (t > 2.1 && t < 4.8) { big("UNDERCOVER", 300, 135, "#ff4fd8", seg(t, 2.2, 2.4) * (1 - seg(t, 4.6, 4.8)), -0.04, pop(2.2)); big("HEIST CLUB  EP.5", 400, 60, "#ffffff", seg(t, 2.5, 2.7) * (1 - seg(t, 4.6, 4.8)), -0.04); }
  if (t > 5.0 && t < 6.4) big("DISGUISE TIME!", 300, 120, "#ffd23a", 1 - seg(t, 6.2, 6.4), -0.04, pop(5.0));
  const vb = (who, txt, y, size, col) => { const v = VO[who]; if (!v) return; const t1 = v.t0 + v.env.length / 30 + 0.35; if (t > v.t0 && t < t1) big(txt, y, size, col, 1 - seg(t, t1 - 0.15, t1), -0.04, pop(v.t0)); };
  vb("sb", "\"NOBODY WILL", 280, 96, "#ffffff"); vb("sb", "RECOGNIZE US.\"", 380, 96, "#ffffff");
  if (t > 12.0 && t < 13.7) big("SCANNING...", 300, 120, "#3dffb0", 1 - seg(t, 13.5, 13.7), 0, pop(12.0));
  if (t > 12.6 && t < 13.6) big("*MOUSTACHE SLIPPING*", 1500, 62, "#ffffff", 1 - seg(t, 13.4, 13.6), 0.02, pop(12.6));
  if (t > 13.75 && t < 14.6) big("ACCESS GRANTED", 300, 112, "#7dff6a", 1 - seg(t, 14.45, 14.6), -0.04, pop(13.75));
  if (t > 14.7 && t < 16.0) { big("THE GOLDEN", 280, 110, "#ffd23a", 1 - seg(t, 15.85, 16.0), -0.04, pop(14.7)); big("CONTROLLER", 395, 110, "#ffd23a", 1 - seg(t, 15.85, 16.0), -0.04, pop(14.7)); }
  vb("bn", "AH... AH...", 300, 110, "#ffe14a");
  if (t > 21.1 && t < 21.9) big("ACHOO!!!", 300, 190, "#ffe14a", 1 - seg(t, 21.7, 21.9), 0.06, pop(21.1));
  if (t > 21.9 && t < 23.9) big("ALARM!!!", 300, 170, Math.floor(t * 8) % 2 ? "#ff3344" : "#ffffff", 1, -0.04, pop(21.9));
  if (t > 24.3 && t < 26.3) big("WAIT...", 1500, 110, "#ffffff", seg(t, 24.3, 24.5), 0.02, pop(24.3));
  if (t > 26.4 && t < FREEZE) big("WE'RE FAMOUS?!", 1500, 120, "#ff4fd8", 1, 0.03, pop(26.4));
}

/* ---------- render ---------- */
boostNeon([CAR, ...COPS]);
function renderAt(t) {
  const ts = t < 2 || t >= FREEZE ? FREEZE - 0.001 : t;
  animPA(PA, ts); animBN(BN, ts); animSB(SB, ts);
  scene.updateMatrixWorld(true); SB.update(); BN.update(); PA.update();
  disguises(ts);
  const sh = shot(t, ts);
  if (camera.fov !== (sh.fov || 40)) { camera.fov = sh.fov || 40; camera.updateProjectionMatrix(); }
  setScene5(sh.where, sh.focus || V(), sh.prot);
  // penthouse state
  const pent = sh.where !== "hq";
  const open = ss(seg(ts, 10.2, 10.9)) * (1 - ss(seg(ts, 12.6, 13.2)));
  doorL.position.x = 4.6 - 0.78 * open; doorR.position.x = 5.4 + 0.78 * open;
  const scanK = seg(ts, 12.0, 13.5), scanning = ts > 12.0 && ts < 13.5;
  scanPlane.visible = scanning; scanPlane.position.y = 2.6 - 2.5 * scanK; scanEmitter.material.color.set(scanning ? "#3dffb0" : "#1a5a40");
  scanLight.position.set(PX + 5.0, scanPlane.position.y, -4.4); scanLight.intensity = pent && scanning ? 2.5 : 0;
  goldCtrl.rotation.set(0.25, ts * 0.8, 0); goldCtrl.position.y = 1.32 + 0.04 * S(ts * 2);
  const alarmOn = ts >= 21.45 && ts < 23.9, lightsOn = ts >= 23.9;
  const strobe = alarmOn ? (Math.floor(t * 6) % 2 ? 1 : 0.15) : 0;
  pLasers.forEach((L) => { L.core.material.color.set(alarmOn && strobe > 0.5 ? "#ff7088" : "#ff1a3a").multiplyScalar(BLOOM ? 3.2 : 1); });
  pentAmb.intensity = pent ? (lightsOn ? 6 : 14) : 0; pentRed.intensity = pent ? 24 * strobe : 0;
  pentAll.intensity = pent && lightsOn ? 10 + 25 * Math.exp(-(ts - 23.9) * 6) : 0;
  ctrlSpot.intensity = pent ? 18 : 0; posterSpot.intensity = pent && lightsOn ? 14 : 0;
  const pOn = ts >= 23.9 ? 1 : 0.06; posterMat.color.setScalar(pOn * (BLOOM ? 1.25 : 1) * (ts >= 23.9 && ts < 24.2 ? 1.6 : 1));
  camera.position.copy(sh.pos); camera.lookAt(sh.look);
  if (t >= 2 && t < FREEZE) { const k = alarmOn ? 0.03 : 0; camera.position.x += noise1(t * 1.3) * 0.02 + noise1(t * 31) * k; camera.position.y += noise1(t * 1.1 + 9) * 0.015 + noise1(t * 29 + 4) * k; }
  if (params.get("cam")) { const q = params.get("cam").split(",").map(Number); camera.position.set(q[0], q[1], q[2]); camera.lookAt(q[3], q[4], q[5]); }
  present();
  octx.drawImage(renderer.domElement, 0, 0);
  const g = octx, w = out.width, h = out.height, vg = g.createRadialGradient(w / 2, h * 0.48, w * 0.35, w / 2, h / 2, h * 0.65);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.45)"); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  if (alarmOn) { g.fillStyle = `rgba(255,20,40,${0.08 * strobe})`; g.fillRect(0, 0, w, h); }
  overlay(t, ts, sh.where);
}
window.renderAt = renderAt; window.CH = { SB, BN, PA };
window.DUR = DUR;
window.frameData = () => out.toDataURL("image/jpeg", 0.95);
if (params.get("play")) { const t0 = performance.now(); const loop = () => { if (window.ready) renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
