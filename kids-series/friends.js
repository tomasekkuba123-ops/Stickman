/* HappyHop Friends — new island friends made from the main rigs (same skeleton, faces and expressions), recoloured and dressed.
   recolorRig(rig, test, filt, hsl): clones every material that test() accepts; maps are redrawn through a canvas filter, plain colours shifted in HSL.
   makeNana(): a white bunny baker (Bob's rig, no hard hat / tool belt, long ears, straw sun hat, apron).
   makeBlu():  a blue crab sailor, Klik's cousin (Klik's rig in blue with a little sailor cap). */
import * as THREE from "three";
import { makeBob, makeKlik, mat } from "./chars.js";

const filtTex = (tex, filt) => { const img = tex.image; const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d"); g.filter = filt; g.drawImage(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = tex.colorSpace; t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; t.repeat.copy(tex.repeat); t.anisotropy = tex.anisotropy; return t; };
export function recolorRig(obj, test, filt, hsl = [0, 0, 0], colTo = null) {
  const done = new Map();
  obj.traverse((o) => { if (!o.isMesh) return; const swap = (m) => { if (!test(m)) return m; if (done.has(m)) return done.get(m); const n = m.clone();
      if (n.map && filt) n.map = filtTex(n.map, filt); if (colTo) n.color.set(colTo); else if (!n.map) n.color.offsetHSL(hsl[0], hsl[1], hsl[2]);
      if (n.sheenColor && colTo) n.sheenColor.set(colTo); done.set(m, n); return n; };
    o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material); });
  return obj;
}
const hslOf = (m) => { const h = {}; m.color.getHSL(h); return h; };

export function makeNana() {
  const sst = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  /* fur: snow white with a soft cream shade where Bob is brown; the mouth stays dark */
  const c = makeBob({ look: "nana", noGear: true, teethOut: true, tint: (n, r0, g0, b0) => { if (n !== "Bob_body" && n !== "Bob_arms") return [r0, g0, b0]; const w = sst(0.09, 0.22, r0), k = sst(0.1, 0.6, g0), v = 0.93 + 0.07 * k; const q = [0.86 * v, (0.77 + 0.05 * k) * v, (0.68 + 0.09 * k) * v]; return [r0 + (q[0] - r0) * w, g0 + (q[1] - g0) * w, b0 + (q[2] - b0) * w]; } }), r = c.userData.rig; c.name = "Nana"; r.P.hat.visible = false; r.P.belt.visible = false;
  const head = r.P.head, hp = r.P.hat.position.clone(); const furM = mat("#f1e8dc", 0.8, 0, { sheen: 0.7, sheenColor: new THREE.Color("#ffffff") });
  /* long bunny ears with pink insides */
  const pinkIn = mat("#f2a8b8", 0.6, 0, { sheen: 0.5, sheenColor: new THREE.Color("#ffd0d8") });
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.085, hp.y + 0.02, hp.z - 0.02); g.rotation.set(-0.15, 0, -s * 0.18); head.add(g);
    const e = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 6, 12), furM || mat("#f4f0ea", 0.85)); e.scale.set(1, 1, 0.55); e.position.y = 0.14; e.castShadow = true; g.add(e);
    const i = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.16, 6, 10), pinkIn); i.scale.set(1, 1, 0.3); i.position.set(0, 0.14, 0.022); g.add(i); g.userData.s = s; (r.P.ears = r.P.ears || []).push(g); }
  /* straw sun hat with a ribbon, tilted back so the ears poke out in front of the crown */
  const straw = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#e8c878"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "rgba(160,120,50,0.5)"; g.lineWidth = 2; for (let y = 0; y < 128; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y + 3); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1); return t; })();
  const strawM = mat("#ffffff", 0.8, 0, { map: straw, side: THREE.DoubleSide });
  const hat = new THREE.Group(); hat.position.set(hp.x, hp.y - 0.03, hp.z - 0.05); hat.rotation.x = -0.35; head.add(hat);
  hat.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.012, 48), strawM)); const cr = new THREE.Mesh(new THREE.SphereGeometry(0.208, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2), strawM); cr.scale.y = 0.72; hat.add(cr);
  const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.209, 0.212, 0.034, 40, 1, true), mat("#ff7aa0", 0.5, 0, { side: THREE.DoubleSide })); rib.position.y = 0.02; hat.add(rib);
  const bow = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), mat("#ff7aa0", 0.5)); bow.scale.set(1.6, 0.8, 0.6); bow.position.set(0.16, 0.03, -0.14); hat.add(bow);
  hat.traverse((o) => { if (o.isMesh) o.castShadow = true; }); r.P.sunhat = hat;
  /* apron */
  const ap = new THREE.Mesh(new THREE.CylinderGeometry(0.236, 0.243, 0.15, 28, 1, true, -0.75, 1.5), mat("#ffc8d8", 0.7, 0, { side: THREE.DoubleSide })); ap.position.set(0, -0.12, 0.003); ap.scale.z = 0.9; r.P.body.add(ap);
  const pk = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.05), mat("#ff9ab8", 0.7, 0, { side: THREE.DoubleSide })); pk.position.set(0, -0.12, 0.224); r.P.body.add(pk);
  return c;
}

export function makeBlu() {
  /* shell, legs and claw: red -> ocean blue; the tan belly and the yellow glove stay */
  const c = makeKlik({ look: "blu", tint: (n, r0, g0, b0) => { if (n === "Klik_glove") return [r0, g0, b0]; const w = Math.max(0, Math.min(1, (r0 - Math.max(g0, b0) * 3.2) / (r0 * 0.4 + 1e-4))) * (r0 > 0.12 ? 1 : 0.0); const q = [r0 * 0.02 + 0.003, r0 * 0.27 + g0 * 0.4, r0 * 0.86]; return [r0 + (q[0] - r0) * w, g0 + (q[1] - g0) * w, b0 + (q[2] - b0) * w]; } }), r = c.userData.rig; c.name = "Blu";
  /* little white sailor cap with a blue band */
  const cap = new THREE.Group(); const c0 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.05, 24), mat("#ffffff", 0.5)); cap.add(c0);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.087, 0.087, 0.018, 24), mat("#1e3a8a", 0.5)); band.position.y = -0.018; cap.add(band);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 24), mat("#ffffff", 0.5)); top.position.y = 0.03; cap.add(top);
  cap.position.set(0, 0.2, 0.0); cap.rotation.z = 0.18; r.P.body.add(cap); cap.traverse((o) => { if (o.isMesh) o.castShadow = true; }); r.P.cap = cap;
  return c;
}
