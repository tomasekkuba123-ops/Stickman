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

/* ================= EPISODE "LAG" (30 s) ================= */
// story time ts: 0-2 and 28.6-30 show the frozen chase frame (seamless loop), 2-28.6 is the story.
const FREEZE = 28.6;
const HOME = { SB: V(-1.02, 0, 0.15), BN: V(0, 0, -0.1), PA: V(1.06, 0, 0.15) };
const RUN_END = { SB: V(-0.86, 0, 1.2), BN: V(0, 0, 2.2), PA: V(0.9, 0, 1.1) };

/* ---------- TV (faces the characters, i.e. -z) ---------- */
const tvCanvas = document.createElement("canvas"); tvCanvas.width = 960; tvCanvas.height = 540;
const tvCtx = tvCanvas.getContext("2d"), tvTex = new THREE.CanvasTexture(tvCanvas); tvTex.colorSpace = THREE.SRGBColorSpace;
const TV = new THREE.Group(); TV.position.set(0, 0, 3.9); TV.rotation.y = PI; scene.add(TV);
{
  const cab = mesh(new THREE.BoxGeometry(2.8, 0.5, 0.55), mat("#2b2233", { roughness: 0.6 })); cab.position.y = 0.25; TV.add(cab);
  const body = mesh(new THREE.BoxGeometry(2.35, 1.38, 0.08), mat("#0c0c10", { roughness: 0.3, clearcoat: 0.8 })); body.position.y = 1.25; TV.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 1.26), new THREE.MeshBasicMaterial({ map: tvTex, toneMapped: false })); scr.position.set(0, 1.25, 0.045); TV.add(scr);
  const leg = mesh(new THREE.BoxGeometry(0.5, 0.08, 0.25), mat("#16161b")); leg.position.y = 0.54; TV.add(leg);
}
function drawGame(g, gt, k = {}) {
  const w = 960, h = 540;
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#1b0f3a"); bg.addColorStop(1, "#3a1450"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(160,90,255,0.35)"; g.lineWidth = 2;
  for (let i = 0; i < 12; i++) { const y = 330 + i * i * 2.2; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let i = -10; i <= 10; i++) { g.beginPath(); g.moveTo(w / 2 + i * 30, 330); g.lineTo(w / 2 + i * 140, h); g.stroke(); }
  // boss
  const bx = w / 2 + Math.sin(gt * 1.7) * 30, by = 210 + Math.sin(gt * 2.3) * 10, rage = k.attack || 0;
  g.save(); g.translate(bx, by); g.scale(1 + rage * 0.3, 1 + rage * 0.3);
  g.fillStyle = "#6a1fb0"; g.beginPath(); g.arc(0, 0, 115, 0, PI * 2); g.fill();
  g.fillStyle = "#e8d9ff"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 60, -90); g.lineTo(s * 110, -170); g.lineTo(s * 95, -70); g.fill(); }
  for (const s of [-1, 1]) { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(s * 42, -20, 28, 22, s * 0.3, 0, PI * 2); g.fill(); g.fillStyle = "#ff2040"; g.beginPath(); g.arc(s * 38, -16, 11, 0, PI * 2); g.fill(); }
  g.fillStyle = "#1a0420"; g.beginPath(); g.ellipse(0, 50, 60, 18 + 30 * (k.laugh || 0), 0, 0, PI * 2); g.fill();
  g.fillStyle = "#fff"; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 22 - 9, 36); g.lineTo(i * 22 + 9, 36); g.lineTo(i * 22, 54); g.fill(); }
  g.restore();
  // players + shots
  const cols = ["#e8323a", "#f5d23a", "#e39a2c"];
  cols.forEach((c, i) => {
    const px = w / 2 + (i - 1) * 170, py = 470;
    if (!k.dead) { g.fillStyle = c; g.beginPath(); g.arc(px, py, 26, 0, PI * 2); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 4; g.stroke(); }
    if (k.shoot) for (let j = 0; j < 3; j++) { const u = (gt * 2.2 + j / 3 + i * 0.27) % 1; g.fillStyle = "#fff6a0"; g.beginPath(); g.arc(lerp(px, bx, u), lerp(py - 30, by + 60, u), 7, 0, PI * 2); g.fill(); }
  });
  // HP bar
  g.fillStyle = "#fff"; g.font = "900 34px Inter"; g.textAlign = "left"; g.fillText("BOSS", 60, 58);
  g.fillStyle = "#24102e"; g.fillRect(170, 30, 730, 34); g.strokeStyle = "#fff"; g.lineWidth = 3; g.strokeRect(170, 30, 730, 34);
  if (!k.dead && (Math.floor(gt * 6) % 2 || k.frozen)) { g.fillStyle = "#ff2b3a"; g.fillRect(172, 32, 10, 30); }
  g.fillStyle = "#ffd23a"; g.font = "900 26px Inter"; g.fillText("1 HP", 840, 100);
  if (k.slash) { g.strokeStyle = `rgba(255,255,255,${k.slash})`; g.lineWidth = 18; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(150 + i * 80, 260); g.lineTo(650 + i * 80, 520); g.stroke(); } g.fillStyle = `rgba(255,30,40,${0.35 * k.slash})`; g.fillRect(0, 0, w, h); }
}
function drawTV(ts, t) {
  const g = tvCtx, w = 960, h = 540;
  if (ts < 6.0) drawGame(g, ts, { shoot: true });
  else if (ts < 23.0) {
    drawGame(g, 6.0, { shoot: true, frozen: true });
    g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(0, 0, w, h);
    g.save(); g.translate(w / 2, h / 2); g.rotate(t * 6); g.lineWidth = 16; g.lineCap = "round";
    for (let i = 0; i < 10; i++) { g.strokeStyle = `rgba(255,255,255,${(i + 1) / 10})`; g.beginPath(); g.arc(0, 0, 60, (i / 10) * PI * 2, (i / 10) * PI * 2 + 0.35); g.stroke(); }
    g.restore();
    g.fillStyle = "#ff3344"; g.font = "900 44px Inter"; g.textAlign = "right"; g.fillText("PING: 999", w - 40, 60);
    g.fillStyle = "#fff"; g.font = "800 34px Inter"; g.textAlign = "center"; g.fillText("RECONNECTING...", w / 2, h / 2 + 130);
  } else if (ts < 23.8) { const u = seg(ts, 23.0, 23.8); drawGame(g, ts, { attack: eo(u), laugh: 1, slash: u > 0.55 ? 1 - seg(u, 0.55, 1) * 0.3 : 0 }); }
  else {
    drawGame(g, ts, { dead: true, laugh: 0.6 + 0.4 * Math.abs(S(ts * 10)) });
    g.fillStyle = "rgba(40,0,0,0.55)"; g.fillRect(0, 0, w, h);
    g.save(); g.translate(w / 2, h / 2 + 20); const p = 1 + 0.15 * Math.exp(-(ts - 23.8) * 6); g.scale(p, p);
    g.font = "900 78px Inter"; g.textAlign = "center"; g.lineWidth = 10; g.strokeStyle = "#000"; g.strokeText("GAME OVER", 0, 40); g.fillStyle = "#ff2b3a"; g.fillText("GAME OVER", 0, 40); g.restore();
  }
  tvTex.needsUpdate = true;
}

/* ---------- phone ---------- */
const phCanvas = document.createElement("canvas"); phCanvas.width = 320; phCanvas.height = 640;
const phCtx = phCanvas.getContext("2d"), phTex = new THREE.CanvasTexture(phCanvas); phTex.colorSpace = THREE.SRGBColorSpace;
const PHONE = new THREE.Group(); scene.add(PHONE); PHONE.visible = false; PHONE.scale.setScalar(1.5);
{
  const b = mesh(new THREE.BoxGeometry(0.15, 0.3, 0.018), mat("#1c1c22", { roughness: 0.3, clearcoat: 1, metalness: 0.3 })); PHONE.add(b);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.136, 0.272), new THREE.MeshBasicMaterial({ map: phTex, toneMapped: false })); s.position.z = 0.0095; PHONE.add(s);
  const cam_ = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 12), mat("#333")); cam_.rotation.x = PI / 2; cam_.position.set(-0.04, 0.11, -0.011); PHONE.add(cam_);
}
function drawPhone(ts) {
  const g = phCtx, w = 320, h = 640, done = ts >= 23.0;
  g.fillStyle = "#0f1016"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff"; g.font = "700 20px Inter"; g.textAlign = "left"; g.fillText("9:41", 20, 34); g.textAlign = "right"; g.fillText("5G ▮▮▮", w - 20, 34);
  // cat
  g.save(); g.translate(w / 2, 220);
  g.fillStyle = "#ffb347"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 30, -55); g.lineTo(s * 75, -105); g.lineTo(s * 82, -35); g.fill(); }
  g.beginPath(); g.arc(0, 0, 80, 0, PI * 2); g.fill();
  g.fillStyle = "#1b1b1b"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 30, -8, 10, 18, 0, 0, PI * 2); g.fill(); }
  g.fillStyle = "#ff7aa0"; g.beginPath(); g.moveTo(-9, 18); g.lineTo(9, 18); g.lineTo(0, 28); g.fill();
  g.strokeStyle = "#1b1b1b"; g.lineWidth = 3; for (const s of [-1, 1]) for (const d of [-6, 6]) { g.beginPath(); g.moveTo(s * 20, 28 + d * 0.3); g.lineTo(s * 70, 22 + d); g.stroke(); }
  g.restore();
  g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "900 34px Inter"; g.fillText("CAT VIDEOS", w / 2, 370); g.fillStyle = "#ffd23a"; g.fillText("4K ULTRA HD", w / 2, 410);
  g.fillStyle = "#9aa"; g.font = "700 24px Inter"; g.fillText(done ? "Download complete" : "Downloading... 87 GB", w / 2, 460);
  g.fillStyle = "#2a2c38"; g.fillRect(30, 490, w - 60, 30);
  g.fillStyle = done ? "#3ddc84" : "#3f8cff"; g.fillRect(30, 490, (w - 60) * (done ? 1 : 0.99), 30);
  g.fillStyle = "#fff"; g.font = "900 54px Inter"; g.fillText(done ? "100%" : "99%", w / 2, 590);
  phTex.needsUpdate = true;
}

/* ---------- motion helpers ---------- */
function runLegs(c, u, amp = 1) {
  const ph = u * PI * 2 * 2.4;
  c.legs.forEach((L, i) => { const q = ph + i * PI; L.foot.set(L.s * c.o.footX * 0.75, Math.max(0, S(q)) * 0.2 * amp, 0.3 * C(q) * amp); L.pitch = -0.4 * S(q) * amp; });
  return ph;
}
function standLegs(c, spread = 1) { c.legs.forEach((L) => { L.foot.set(L.s * c.o.footX * spread, 0, 0.02); L.pitch = 0; }); }
const runK = (ts) => ss(seg(ts, 25.35, 25.6));
function runPos(name, c, ts) { const u = seg(ts, 25.4, FREEZE); c.root.position.copy(lerpV(HOME[name], RUN_END[name], u * u * 0.4 + u * 0.6)); }
const mashT = (c, t, k = 1) => { const m = S(t * 24) * 0.018 * k; c.arms[0].target.set(-0.17, c.o.playY + m, 0.45); c.arms[1].target.set(0.17, c.o.playY - m, 0.45); c.arms[0].pole.set(-0.8, -0.5, -0.4); c.arms[1].pole.set(0.8, -0.5, -0.4); };

/* ---------- STRAWBERRY ---------- */
function animSB(c, ts) {
  const pl = ts < 6, shock = seg(ts, 6.0, 6.2) * (1 - seg(ts, 6.6, 6.7));
  const bang = ts >= 6.6 && ts < 9.0, bu = (ts - 6.6) / 0.48, bph = bu - Math.floor(bu);
  const point = seg(ts, 9.1, 9.4) * (1 - seg(ts, 12.8, 13.1));
  const watch = seg(ts, 13.0, 13.4) * (1 - seg(ts, 21.0, 21.3));
  const glare = seg(ts, 21.0, 22.4) * (1 - runK(ts));
  const run = runK(ts);
  c.root.position.copy(HOME.SB); c.root.rotation.y = 0.25;
  if (ts >= 25.4) runPos("SB", c, ts);
  const yaw = lerp(0.25, 0.95, point) + 0.2 * watch + 0.45 * glare - 0.25 * run;
  c.root.rotation.y = lerp(yaw, 0, run);
  // body
  const slam = bang ? (bph < 0.55 ? -eo(bph / 0.55) : -1 + eio((bph - 0.55) / 0.45)) : 0; // 0 up .. -1 down
  c.hips.position.y = c.o.hipY + 0.012 * S(ts * 2.2) + (bang ? 0.03 * slam : 0) - 0.04 * glare;
  c.torso.rotation.set(0.1 * (pl ? 1 : 0) + (bang ? -0.25 * slam - 0.05 : 0) + 0.25 * run + 0.08 * glare, 0, bang ? 0.04 * S(ts * 30) : 0);
  c.neck.rotation.set(-0.1 * point + (bang ? 0.08 * slam : 0) - 0.1 * glare, 0.1 * watch, 0);
  c.ctrlHeld = true; c.oneHand = 0; c.ctrlHidden = false; c.arms.forEach((A) => (A.point = false));
  if (pl || shock || (ts >= 6 && ts < 6.6)) { mashT(c, ts, pl ? 1 : 0); }
  else if (bang) {
    const up = 1 + slam; // 1 up, 0 down
    c.arms[0].target.set(-0.2, lerp(0.15, 1.0, up), lerp(0.55, 0.35, up)); c.arms[1].target.set(0.2, lerp(0.15, 1.0, up), lerp(0.55, 0.35, up));
    c.arms[0].pole.set(-0.9, 0, -0.4); c.arms[1].pole.set(0.9, 0, -0.4); c.ctrlTilt = -0.4 * up;
  } else if (run > 0) {
    const ph = ts * PI * 2 * 2.4;
    c.arms[0].target.set(-0.4, 0.5 + 0.12 * S(ph), 0.25 * C(ph)); c.arms[1].target.set(0.4, 0.5 - 0.12 * S(ph), -0.25 * C(ph)); c.oneHand = -1;
    c.arms[1].target.y += 0.45 * (ts < FREEZE ? 1 : 1); c.arms[1].target.z = 0.3; c.arms[1].point = false; // fist raised while chasing
  } else {
    // pointing / watching / glaring: controller in left hand
    c.oneHand = -1;
    c.arms[0].target.set(-0.35, 0.35, 0.35); c.arms[0].pole.set(-0.8, -0.5, -0.4);
    const pT = V(0.7, 0.85 + 0.04 * S(ts * 20) * (ts < 10.4 ? 1 : 0.3), 0.42), rest = V(0.38, 0.38, 0.32), fistUp = V(0.45, 0.75 + 0.05 * S(ts * 16), 0.35);
    c.arms[1].target.copy(lerpV(lerpV(rest, fistUp, glare), pT, point)); c.arms[1].pole.set(0.8, -0.6, -0.5); c.arms[1].point = point > 0.5;
  }
  if (!bang) c.ctrlTilt = 0;
  if (run > 0) runLegs(c, ts - 25.4); else if (bang) { c.legs.forEach((L, i) => { const lift = (Math.floor(bu) % 2 === i && bph < 0.5) ? S(bph / 0.5 * PI) * 0.14 : 0; L.foot.set(L.s * c.o.footX, lift, 0.02); L.pitch = -lift; }); } else standLegs(c);
  const red = (bang ? 1 : 0) * (0.6 + 0.4 * S(ts * 9)) + 0.5 * glare;
  c.headMesh.material.emissive.set("#ff1a00"); c.headMesh.material.emissiveIntensity = red * 0.25;
  // face
  let f = { open: 0.8 * blink(ts, 0.3), slant: 0.5, lx: 0, ly: 0, brow: 0.35, mouth: "angry", mo: 0.4, mw: 0 };
  if (shock) f = { open: 1, slant: 0, lx: 0, ly: 0.1, brow: -0.2, browY: 0.04, mouth: "yell", mo: 0.6 };
  if (bang) f = { open: 0.6, slant: 0.6, brow: 0.6, browY: -0.02, mouth: "angry", mo: 1.1 + 0.1 * S(ts * 25), mw: 0.1, lx: 0, ly: -0.2 };
  if (point) f = { open: 0.75, slant: 0.6, brow: 0.6, mouth: ts < 10.5 ? "yell" : "angry", mo: ts < 10.5 ? 1.2 + 0.1 * S(ts * 30) : 0.6, mw: 0.1, lx: 0.5, ly: 0 };
  if (watch && !point) f = { open: ts > 18 && ts < 21 ? 1 : 0.8 * blink(ts, 0.7), slant: 0.4, brow: ts > 18 ? -0.1 : 0.4, browY: ts > 18 ? 0.03 : 0, mouth: ts > 18 ? "yell" : "angry", mo: ts > 18 ? 0.45 : 0.4, lx: ts > 18 ? 0.35 : 0.45, ly: 0 };
  if (glare) f = { open: 0.5, slant: 0.7, brow: 0.7, browY: -0.03, mouth: "angry", mo: 0.35 + 0.05 * S(ts * 40), lx: 0.45, ly: 0, glow: ss(seg(ts, 21.6, 22.4)) };
  if (run) f = { open: 0.95, slant: 0.6, brow: 0.6, mouth: "yell", mo: 1.25, mw: 0.1, lx: 0.1, ly: 0, glow: 0.6 };
  c.setFace(f);
}
function blink(t, off) { const u = ((t + off) % 3.3); return u < 0.12 ? 1 - S((u / 0.12) * PI) : 1; }

/* ---------- BANANA ---------- */
function animBN(c, ts) {
  const pl = ts < 6, lag = ts >= 6 && ts < 9, watch = ts >= 9 && ts < 13;
  const inno = seg(ts, 13.0, 13.3) * (1 - seg(ts, 17.35, 17.5));
  const snatch = ts >= 17.35 && ts < 21, scared = seg(ts, 21.0, 21.6) * (1 - runK(ts)), go = ts >= 23.8 ? 1 : 0;
  const run = runK(ts), hop = ts > 25.0 && ts < 25.45 ? S(seg(ts, 25.0, 25.45) * PI) : 0;
  c.root.position.copy(HOME.BN); c.root.rotation.y = 0; if (ts >= 25.4) runPos("BN", c, ts);
  c.root.position.y = hop * 0.35;
  c.hips.position.y = c.o.hipY + 0.015 * S(ts * 2.5) - 0.06 * scared;
  c.torso.rotation.set(0.05 * S(ts * 2.5) + 0.2 * run - 0.1 * hop, 0, inno * 0.1 * S(ts * 3.2) + (go ? 0.08 * wob(ts - 23.8, 14, 4) : 0));
  c.neck.rotation.set(-0.05 * inno, watch ? 0.25 * S((ts - 9) * 1.6) : 0, inno * 0.08 * S(ts * 3.2 + 1));
  c.head.scale.set(1, 1, 1);
  c.ctrlHeld = true; c.ctrlHidden = ts >= 13.0; c.oneHand = 0; c.arms.forEach((A) => (A.point = false));
  if (ts < 13) mashT(c, ts, pl ? 1 : 0.2);
  if (inno || (ts >= 13 && ts < 17.35)) { c.arms[0].target.set(-0.22, 0.45, -0.32); c.arms[1].target.set(0.22, 0.45, -0.34); c.arms[0].pole.set(-0.9, 0.2, 0.2); c.arms[1].pole.set(0.9, 0.2, 0.2); }
  if (snatch) { const k = eo(seg(ts, 17.35, 17.6)); c.arms[0].target.set(-0.3, lerp(0.45, 0.85, k), lerp(-0.32, 0.4, k)); c.arms[1].target.set(0.35, lerp(0.45, 0.9, k), lerp(-0.34, 0.45, k)); c.arms[0].pole.set(-0.9, -0.4, -0.4); c.arms[1].pole.set(0.9, -0.4, -0.4); }
  if (ts >= 21 && run === 0) { const tr = 0.03 * S(ts * 40); c.arms[0].target.set(-0.28, 0.95 + tr, 0.45); c.arms[1].target.set(0.28, 0.95 - tr, 0.45); c.arms[0].pole.set(-0.9, -0.4, -0.4); c.arms[1].pole.set(0.9, -0.4, -0.4); }
  if (run > 0 || hop) { const ph = ts * PI * 2 * 2.6; c.arms[0].target.set(-0.55, 1.05 + 0.15 * S(ph), 0.15); c.arms[1].target.set(0.55, 1.05 + 0.15 * S(ph + PI), 0.15); }
  if (run > 0) runLegs(c, ts - 25.4); else standLegs(c);
  let f = { open: 0.9 * blink(ts, 1.1), slant: -0.2, brow: -0.25, mouth: "grin", mo: 0.85, lx: -0.1, ly: 0.05 };
  if (lag) f = { open: 0.95, slant: -0.1, brow: -0.3, browY: 0.02, mouth: "grin", mo: 0.6, lx: 0.7, ly: -0.3 }; // guilty side-eye at his pocket
  if (watch) f = { open: 0.95 * blink(ts, 0.5), slant: -0.1, brow: -0.2, mouth: "grin", mo: 0.55, lx: ts < 11 ? -0.5 : 0.5, ly: 0 };
  if (ts >= 13 && ts < 17.35) f = { open: 0.8, slant: -0.3, brow: -0.35, browY: 0.04, mouth: "yell", mo: 0.32, mw: -0.45, lx: 0.25 * S(ts * 1.5), ly: 0.6 }; // whistle
  if (snatch) f = { open: 1, slant: 0, brow: -0.4, browY: 0.05, mouth: ts < 18 ? "yell" : "grin", mo: ts < 18 ? 0.8 : 0.5 + 0.04 * S(ts * 30), lx: 0.5, ly: 0 };
  if (ts >= 21 && !run) f = { open: 1, slant: -0.1, brow: -0.45, browY: 0.05, mouth: "grin", mo: 0.55 + 0.05 * S(ts * 40), mw: 0.05, lx: (ts % 1.2 < 0.6 ? -0.6 : 0.6), ly: 0 };
  if (run || hop) f = { open: 1, slant: 0, brow: -0.5, browY: 0.06, mouth: "yell", mo: 1.3, lx: 0, ly: 0 };
  c.setFace(f);
}

/* ---------- PINEAPPLE ---------- */
function animPA(c, ts) {
  const pl = ts < 6, shock = ts >= 6 && ts < 9;
  const accused = seg(ts, 9.4, 9.7) * (1 - seg(ts, 10.9, 11.0)), yell = seg(ts, 11.0, 11.2) * (1 - seg(ts, 12.8, 13.0));
  const point = seg(ts, 13.0, 13.4) * (1 - seg(ts, 17.0, 17.2));
  const grab = seg(ts, 17.15, 17.4), show = seg(ts, 17.55, 18.0) * (1 - seg(ts, 21.0, 21.4));
  const glare = seg(ts, 21.0, 22.4) * (1 - runK(ts)), run = runK(ts);
  c.root.position.copy(HOME.PA); if (ts >= 25.4) runPos("PA", c, ts);
  const yaw = -0.25 - 0.45 * yell - 0.35 * point * (1 - grab) - 0.5 * grab * (1 - show) + 0.2 * show - 0.4 * glare;
  c.root.rotation.y = lerp(yaw, 0, run);
  c.hips.position.y = c.o.hipY + 0.012 * S(ts * 2.1) - 0.04 * yell - 0.04 * glare;
  c.torso.rotation.set(0.06 * (pl ? 1 : 0) - 0.12 * accused + 0.15 * yell + 0.2 * run + 0.08 * glare, 0, 0.03 * S(ts * 30) * yell);
  c.neck.rotation.set(-0.12 * yell + 0.08 * accused, -0.15 * yell, 0.04 * S(ts * 33) * yell);
  const jig = 0.04 + 0.14 * yell + 0.08 * run + 0.06 * (ts > 6 && ts < 6.4 ? 1 : 0);
  c.leaves.forEach((l) => { l.tiltG.rotation.x = l.base + jig * S(ts * (8 + yell * 18) + l.ph); });
  c.ctrlHeld = true; c.ctrlHidden = ts >= 13.0; c.oneHand = 0; c.arms.forEach((A) => (A.point = false));
  if (ts < 13) {
    mashT(c, ts, pl ? 1 : 0);
    if (yell) { const k = yell; c.arms[0].target.lerp(V(-0.5, 0.75 + 0.05 * S(ts * 18), 0.4), k); c.arms[1].target.lerp(V(0.45, 0.7 + 0.05 * S(ts * 18 + 1), 0.4), k); c.oneHand = 1; }
  } else if (run === 0) {
    // left arm points at banana, right arm grabs the phone and shows it
    const pT = V(-0.72, 0.82 + 0.03 * S(ts * 14), 0.38), rest = V(-0.38, 0.38, 0.3);
    c.arms[0].target.copy(lerpV(rest, pT, point)); c.arms[0].pole.set(-0.8, -0.6, -0.5); c.arms[0].point = point > 0.5;
    const R0 = V(0.38, 0.38, 0.3), reach = V(-0.55, 0.55, 0.15), showP = V(-0.05, 0.85, 0.75), low = V(0.3, 0.45, 0.4);
    let R = R0.clone(); if (grab > 0) R = lerpV(R0, reach, eo(grab)); if (ts > 17.4) R = lerpV(reach, showP, eio(seg(ts, 17.4, 17.9))); if (ts > 21.0) R = lerpV(showP, low, ss(seg(ts, 21.0, 21.5)));
    c.arms[1].target.copy(R); c.arms[1].pole.set(0.8, -0.6, -0.5);
  } else { const ph = ts * PI * 2 * 2.4; c.arms[0].target.set(-0.4, 0.5 - 0.12 * S(ph), -0.25 * C(ph)); c.arms[1].target.set(0.4, 0.55 + 0.12 * S(ph), 0.3); }
  if (run > 0) runLegs(c, ts - 25.4 + 0.2); else standLegs(c, 1 + 0.15 * yell);
  let f = { open: 0.85 * blink(ts, 2.2), slant: 0.4, brow: 0.35, mouth: "angry", mo: 0.5, lx: 0, ly: 0 };
  if (shock) f = { open: 1, slant: 0, brow: -0.2, browY: 0.03, mouth: "yell", mo: 0.5, lx: ts > 6.8 ? -0.6 : 0, ly: 0 };
  if (accused) f = { open: 1, slant: 0, brow: -0.3, browY: 0.05, mouth: "yell", mo: 0.45, lx: -0.6, ly: 0 };
  if (yell) f = { open: 1, slant: 0.5, brow: 0.55, mouth: "yell", mo: 1.25 + 0.12 * S(ts * 30), mw: 0.1, lx: -0.6, ly: 0 };
  if (point) f = { open: 0.75, slant: 0.6, brow: 0.6, mouth: "angry", mo: 0.6, lx: -0.6, ly: 0 };
  if (ts > 17.15 && ts < 21) f = { open: ts > 17.9 ? 0.6 : 1, slant: 0.6, brow: 0.6, mouth: "angry", mo: ts > 17.9 ? 0.45 : 0.8, lx: ts > 17.9 ? -0.15 : -0.6, ly: ts > 17.9 ? -0.25 : 0 };
  if (glare) f = { open: 0.5, slant: 0.7, brow: 0.7, browY: -0.03, mouth: "angry", mo: 0.35, lx: -0.55, ly: 0, glow: ss(seg(ts, 21.6, 22.4)) };
  if (run) f = { open: 0.95, slant: 0.6, brow: 0.6, mouth: "yell", mo: 1.25, mw: 0.1, lx: -0.1, ly: 0, glow: 0.6 };
  c.setFace(f);
}
SB.o.playY = 0.4; BN.o.playY = 0.75; PA.o.playY = 0.4;

/* phone follows banana's right fist (13-17.5) then pineapple's right fist */
function phoneUpdate(ts) {
  PHONE.visible = ts >= 13.0;
  if (!PHONE.visible) return;
  const bp = BN.arms[1].fist.getWorldPosition(V()), pp = PA.arms[1].fist.getWorldPosition(V());
  const k = ss(seg(ts, 17.3, 17.42));
  PHONE.position.copy(lerpV(bp, pp, k)).add(V(0, 0.12 + 0.25 * k, 0.04 + 0.06 * k));
  drawPhone(ts);
}

/* ---------- camera ---------- */
const camEnd = [V(0, 1.45, 6.9), V(0, 1.55, 1.6)];
function cam(t, ts) {
  const phoneP = PHONE.getWorldPosition(V());
  const shots = [
    [2.0, 4.0, [V(0, 1.3, 8.2), V(0, 1.6, 0)], [V(0.2, 1.3, 7.4), V(0, 1.6, 0)]],
    [4.0, 7.4, [V(1.45, 1.8, 0.75), V(0, 1.25, 3.9)], [V(1.05, 1.7, 1.45), V(0, 1.25, 3.9)]],
    [7.4, 9.0, [V(-0.3, 1.6, 3.7), V(-0.95, 1.45, 0)], [V(-0.5, 1.6, 3.2), V(-0.95, 1.45, 0)]],
    [9.0, 13.0, [V(0, 1.45, 6.9), V(0, 1.6, 0)], [V(0, 1.45, 6.1), V(0, 1.6, 0)]],
    [13.0, 17.7, [V(0.55, 1.75, 3.9), V(0.3, 1.6, 0)], [V(0.4, 1.75, 3.4), V(0.3, 1.6, 0)]],
    [17.7, 21.0, null, null],
    [21.0, 23.0, [V(0, 1.55, 5.4), V(0, 1.6, 0)], [V(0, 1.6, 4.5), V(0, 1.65, 0)]],
    [23.0, 25.0, [V(1.2, 1.75, 1.1), V(0, 1.25, 3.9)], [V(0.95, 1.7, 1.6), V(0, 1.25, 3.9)]],
    [25.0, 30.0, [V(0, 1.5, 8.6), V(0, 1.55, 0)], camEnd],
  ];
  let pos, look;
  if (t < 2 || t >= FREEZE) { pos = camEnd[0].clone(); look = camEnd[1].clone(); }
  else {
    const s = shots.find((x) => t >= x[0] && t < x[1]);
    if (!s[2]) { const k = eio(seg(t, s[0], s[1])); pos = phoneP.clone().add(V(0.1 - 0.06 * k, 0.04, 1.0 - 0.15 * k)); look = phoneP.clone().add(V(0.0, 0.02, -0.2)); }
    else { const k = s[0] === 25.0 ? ss(seg(t, 25.0, FREEZE)) : eio(seg(t, s[0], s[1])); pos = lerpV(s[2][0], s[3][0], k); look = lerpV(s[2][1], s[3][1], k); }
    const sh = (ts > 6.6 && ts < 9 ? 0.01 : 0) + (ts > 23.8 && ts < 24.3 ? 0.03 * (1 - seg(ts, 23.8, 24.3)) : 0) + (ts > 11 && ts < 12.8 ? 0.008 : 0);
    pos.x += noise1(t * 1.3) * 0.02 + noise1(t * 31) * sh; pos.y += noise1(t * 1.1 + 9) * 0.015 + noise1(t * 29 + 4) * sh;
  }
  camera.position.copy(pos); camera.lookAt(look);
  if (params.get("cam")) { const q = params.get("cam").split(",").map(Number); camera.position.set(q[0], q[1], q[2]); camera.lookAt(q[3], q[4], q[5]); }
  TV.visible = look.z - camera.position.z > 0;
}

/* ---------- 2D overlay ---------- */
function overlay(t, ts) {
  const g = octx, w = out.width, h = out.height, s = SCALE;
  const big = (txt, y, size, col, a, rot = 0, sc = 1) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(w / 2, y * s); g.rotate(rot); g.scale(sc, sc); g.font = `900 ${size * s}px Inter`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = size * 0.16 * s; g.strokeStyle = "#0b0912"; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); };
  const pop = (t0) => 1 + 0.25 * Math.exp(-(t - t0) * 9) * C((t - t0) * 20);
  const frozen = t < 2 || t >= FREEZE;
  if (frozen) {
    // freeze-frame: desaturate a bit + buffering spinner + LAG!!!
    g.fillStyle = "rgba(10,8,20,0.35)"; g.fillRect(0, 0, w, h);
    g.save(); g.translate(w / 2, h * 0.86); g.rotate(t * 6); g.lineCap = "round"; g.lineWidth = 22 * s;
    for (let i = 0; i < 10; i++) { g.strokeStyle = `rgba(255,255,255,${(i + 1) / 10})`; g.beginPath(); g.arc(0, 0, 80 * s, (i / 10) * PI * 2, (i / 10) * PI * 2 + 0.35); g.stroke(); }
    g.restore();
    const tl = t < 2 ? t : t - FREEZE;
    big("LAG!!!", 330, 230, "#ff3344", 1, -0.05 + 0.01 * S(t * 40), 1 + 0.03 * S(t * 25));
    if (t < 2) big("(wait for it)", 470, 54, "#ffffff", 1 - seg(t, 1.6, 2.0));
    // glitch bars
    for (let i = 0; i < 6; i++) { const y = ((hash(Math.floor(t * 12) * 7 + i) * h) | 0); g.fillStyle = `rgba(${i % 2 ? "255,40,90" : "40,220,255"},0.18)`; g.fillRect(0, y, w, 6 * s + hash(i * 3 + Math.floor(t * 12)) * 20 * s); }
    return;
  }
  if (t < 2.5) { const k = 1 - seg(t, 2.0, 2.5); g.fillStyle = `rgba(255,255,255,${0.25 * k})`; for (let i = 0; i < 14; i++) { const y = (hash(i + Math.floor(t * 30)) * h) | 0; g.fillRect(0, y, w, 3 * s); } }
  if (t < 3.6) big("10 SECONDS EARLIER...", 220, 64, "#ffffff", seg(t, 2.0, 2.2) * (1 - seg(t, 3.3, 3.6)));
  if (t > 4.0 && t < 6.0) big("BOSS: 1 HP", 300, 120, "#ffd23a", 1 - seg(t, 5.8, 6.0), -0.04, pop(4.0));
  if (t > 6.1 && t < 9.0) big("PING: 999", 300, 150, "#ff3344", 1 - seg(t, 8.8, 9.0), 0.04, pop(6.1));
  if (t > 9.4 && t < 11.0) big("YOU!", 330, 230, "#ff3344", 1 - seg(t, 10.85, 11.0), -0.06, pop(9.4));
  if (t > 11.0 && t < 12.9) big("NO, YOU!", 330, 180, "#ffb02e", 1 - seg(t, 12.7, 12.9), 0.06, pop(11.0));
  if (t > 14.0 && t < 17.3) big("...", 300, 220, "#ffffff", 1 - seg(t, 17.1, 17.3), 0, pop(14.0));
  if (t > 19.3 && t < 21.0) big("CAT VIDEOS?!", 300, 130, "#ffd23a", 1 - seg(t, 20.8, 21.0), -0.04, pop(19.3));
  if (t > 23.8 && t < 25.0) big("GAME OVER", 320, 150, "#ff3344", 1 - seg(t, 24.8, 25.0), 0.03, pop(23.8));
  if (t > 25.4 && t < FREEZE) big("RUN!", 300, 210, "#7dff6a", seg(t, 25.4, 25.5), -0.05, pop(25.4));
}

function renderAt(t) {
  const ts = t < 2 || t >= FREEZE ? FREEZE - 0.001 : t;
  animSB(SB, ts); animBN(BN, ts); animPA(PA, ts);
  SB.update(); BN.update(); PA.update();
  scene.updateMatrixWorld(true);
  phoneUpdate(ts); drawTV(ts, t);
  stars.forEach((s) => (s.visible = false));
  // steam during the rage
  puffs.forEach((p, i) => {
    const ph = (ts * 0.9 + i / puffs.length) % 1, active = ts > 6.8 && ts < 9.0;
    p.visible = active; if (!active) return;
    const side = i % 2 ? -1 : 1, base = SB.head.localToWorld(V(side * 0.45, 1.2, 0));
    p.position.copy(base).add(V(side * ph * 0.35, ph * 0.75, 0)); p.scale.setScalar(0.15 + ph * 0.45); p.material.opacity = 0.85 * (1 - ph) * seg(ph, 0, 0.15);
  });
  // lights: TV glow follows screen state; red pulse on game over
  const tvCol = ts < 6 ? "#5aa8ff" : ts < 23 ? "#8890a8" : ts < 23.8 ? "#c070ff" : "#ff3040";
  tvGlow.color.set(tvCol); tvGlow.position.set(0, 1.4, 2.6); tvGlow.intensity = (ts < 6 ? 4 : ts < 23 ? 2 : 6) + 1.5 * noise1(ts * 6);
  rimA.intensity = 55 + 15 * S(ts * 1.3); rimB.intensity = 55 + 15 * C(ts * 1.1);
  cam(t, ts);
  PHONE.lookAt(camera.position);
  renderer.render(scene, camera);
  octx.drawImage(renderer.domElement, 0, 0);
  const g = octx, w = out.width, h = out.height, vg = g.createRadialGradient(w / 2, h * 0.48, w * 0.35, w / 2, h / 2, h * 0.65);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.45)"); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  overlay(t, ts);
}
window.renderAt = renderAt; window.CH = { SB, BN, PA };
window.DUR = DUR;
window.frameData = () => out.toDataURL("image/jpeg", 0.95);
window.ready = true;
if (params.get("play")) { const t0 = performance.now(); const loop = () => { renderAt(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
else renderAt(parseFloat(params.get("t") || "1.5"));
