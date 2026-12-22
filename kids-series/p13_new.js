/* @@SETNEW13 */
/* EP13 "Lili's Moon Rocket": a launch meadow west of the cottage (open grass, the cottage and treehouse behind), a pond, Lili's water rocket
   with fins, a swelling body and a parachute with a "HELLO MOON!" note, a floor pump, Klik's fizzy lemonade, Blu's bucket, a picnic blanket;
   the lighthouse is lit again (EP12). Upgrade: spray.js (water drops, splashes, foam, rocket trail with gravity). */
[FB, LANTERN, MIRROR, JAR, KROLL, FBLAMP].forEach((o) => (o.visible = false)); SW.P.visible = false; LANTL.intensity = 0; FBL.intensity = 0;
const LP = V(-26.5, 0, -10.5); LP.y = groundH(LP.x, LP.z);
const FW13 = V(0.38, 0, 0.93).normalize(), RT13 = V(0.93, 0, -0.38).normalize();             // FW13: from the pad toward the audience; RT13: audience's right
const Lp = (x, y, dy) => { const p = LP.clone().addScaledVector(RT13, x).addScaledVector(FW13, y); p.y = dy === undefined ? groundH(p.x, p.z) : groundH(p.x, p.z) + dy; return p; };
const LROT = Math.atan2(FW13.x, FW13.z);
NK.MOON.scale.setScalar(44);
/* launch pad: round wooden deck on three short legs, a launch rod, a little ladder sign */
const PAD = new THREE.Group(); PAD.position.copy(LP); PAD.rotation.y = LROT; scene.add(PAD);
{ PAD.add(mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.08, 28), wood9, 0, 0.16, 0)); for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2; PAD.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.14, 8), wood9D, Math.cos(a) * 0.34, 0.06, Math.sin(a) * 0.34)); }
  PAD.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), mat("#c8c8d0", 0.3, 0.8), 0, 0.45, 0));
  const ring = mesh(new THREE.TorusGeometry(0.43, 0.025, 8, 32), mat("#ffd23a", 0.4), 0, 0.2, 0); ring.rotation.x = PI / 2; PAD.add(ring);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; PAD.add(mesh(new THREE.BoxGeometry(0.06, 0.012, 0.16), mat(i % 2 ? "#ffffff" : "#e8402e", 0.5), Math.cos(a) * 0.3, 0.205, Math.sin(a) * 0.3).rotateY(-a)); } }
/* Lili's water rocket */
const ROCKET = new THREE.Group(); scene.add(ROCKET); const RBODY = new THREE.Group(); ROCKET.add(RBODY);
const rocketM = mat("#ff6a5a", 0.35, 0, { clearcoat: 0.6 }), rocketW = mat("#ffffff", 0.35, 0, { clearcoat: 0.6 });
{ const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new THREE.Vector2(0.03 + 0.13 * Math.sin(Math.min(1, u * 1.5) * PI * 0.5) * (u > 0.85 ? 1 - (u - 0.85) * 2.5 : 1), u * 0.62)); }
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), rocketW); body.castShadow = true; RBODY.add(body);
  for (const y of [0.18, 0.42]) { const b = mesh(new THREE.CylinderGeometry(0.162, 0.162, 0.06, 28), rocketM, 0, y, 0); RBODY.add(b); }
  const win = mesh(new THREE.CircleGeometry(0.055, 20), mat("#7ad0ff", 0.1, 0, { emissive: "#3a8ad8", emissiveIntensity: 0.4 }), 0, 0.3, 0.163); RBODY.add(win); RBODY.add(mesh(new THREE.TorusGeometry(0.058, 0.01, 6, 20), mat("#ffd23a", 0.4), 0, 0.3, 0.164)); }
const NOSE = mesh(new THREE.ConeGeometry(0.12, 0.24, 28), rocketM, 0, 0.74, 0); ROCKET.add(NOSE);
for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2 + 0.5; const f = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.14, -0.06), new THREE.Vector2(0.14, -0.02), new THREE.Vector2(0, 0.2)]), { depth: 0.015, bevelEnabled: false }), mat("#3a7ad8", 0.4));
  const g = new THREE.Group(); g.rotation.y = -a; f.position.set(0.1, 0.08, -0.0075); g.add(f); ROCKET.add(g); }
ROCKET.add(mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.05, 12), mat("#2a2a3a", 0.5), 0, -0.01, 0));
/* parachute: folded bundle on the nose, opens into a striped canopy with strings and the note */
const CHUTEG = new THREE.Group(); scene.add(CHUTEG);
const canT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d"); for (let i = 0; i < 8; i++) { g.fillStyle = ["#ff6a5a", "#ffd23a", "#5ac8ff", "#8ae05a"][i % 4]; g.fillRect(i * 32, 0, 32, 64); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const CANOPY = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 10, 0, PI * 2, 0, PI * 0.42), mat("#ffffff", 0.7, 0, { map: canT, side: THREE.DoubleSide })); CHUTEG.add(CANOPY); CANOPY.position.y = 1.0;
const STRINGS13 = []; for (let i = 0; i < 8; i++) { const s = mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 4), mat("#ffffff", 0.6)); CHUTEG.add(s); STRINGS13.push(s); }
const NOTE = new THREE.Group(); scene.add(NOTE); { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#fff8e0"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#e8402e"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 120);
  g.fillStyle = "#3a3a8a"; g.font = "bold 44px Fredoka, sans-serif"; g.textAlign = "center"; g.fillText("HELLO", 128, 56); g.fillText("MOON!", 128, 104); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const pm = mesh(new THREE.PlaneGeometry(0.34, 0.17), mat("#ffffff", 0.7, 0, { map: t, side: THREE.DoubleSide })); pm.position.y = -0.09; NOTE.add(pm); NOTE.userData.p = pm; }
const BUNDLE = mesh(new THREE.SphereGeometry(0.07, 12, 8), mat("#ffd23a", 0.7, 0, { map: canT })); BUNDLE.scale.set(1, 0.6, 1); scene.add(BUNDLE);
/* floor pump with hose to the rocket */
const PUMP = new THREE.Group(); scene.add(PUMP); { PUMP.add(mesh(new RoundedBoxGeometry(0.26, 0.03, 0.12, 2, 0.01), mat("#2a2a3a", 0.5), 0, 0.015, 0)); PUMP.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.55, 14), mat("#3aa85a", 0.35, 0.2), 0, 0.3, 0));
  const h = new THREE.Group(); PUMP.add(h); PUMP.userData.h = h; h.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 8), mat("#c8c8d0", 0.3, 0.8), 0, 0.2, 0)); h.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 10), mat("#2a2a3a", 0.6), 0, 0.42, 0).rotateZ(PI / 2)); }
const HOSE13 = mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(0, 0, 0), V(1, 0, 0)), 8, 0.012, 6), mat("#2a2a3a", 0.6)); scene.add(HOSE13);
/* Klik's fizzy lemonade, Blu's bucket, Pip's cookie basket, the picnic blanket, the pond */
const LEMON = new THREE.Group(); scene.add(LEMON); { LEMON.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 16), mat("#ffe85a", 0.1, 0, { transparent: true, opacity: 0.85, clearcoat: 1 }), 0, 0.1, 0)); LEMON.add(mesh(new THREE.CylinderGeometry(0.02, 0.045, 0.07, 14), mat("#ffe85a", 0.1, 0, { transparent: true, opacity: 0.85 }), 0, 0.235, 0)); LEMON.add(mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.02, 12), mat("#3aa85a", 0.5), 0, 0.275, 0));
  LEMON.add(mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.06, 16), mat("#ffffff", 0.6), 0, 0.1, 0)); }
const BUCKET = new THREE.Group(); scene.add(BUCKET); { BUCKET.add(mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.16, 18, 1, true), mat("#3a7ad8", 0.4, 0, { side: THREE.DoubleSide }), 0, 0.08, 0)); BUCKET.add(mesh(new THREE.CircleGeometry(0.1, 18), mat("#7ad0ff", 0.05, 0, { transparent: true, opacity: 0.8 }), 0, 0.12, 0).rotateX(-PI / 2));
  const hd = mesh(new THREE.TorusGeometry(0.11, 0.008, 6, 16, PI), mat("#c8c8d0", 0.3, 0.8), 0, 0.16, 0); BUCKET.add(hd); }
const BLANKET = new THREE.Group(); scene.add(BLANKET); { const ct = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#ffffff" : "#ff7a8a"; g.fillRect(i * 16, j * 16, 16, 16); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  BLANKET.add(mesh(new THREE.PlaneGeometry(1.5, 1.1), mat("#ffffff", 0.9, 0, { map: ct }), 0, 0.012, 0).rotateX(-PI / 2));
  const cm = mat("#d8964a", 0.6), chm = mat("#ffd23a", 0.5); for (let i = 0; i < 5; i++) { const c = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16), cm, -0.4 + i * 0.2, 0.03, 0.25 * Math.sin(i * 2)); BLANKET.add(c); }
  const ch = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 3, 1, false, 0, PI * 0.6), chm, 0.35, 0.06, -0.2); BLANKET.add(ch); BLANKET.add(mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 14), mat("#ffe85a", 0.1, 0, { transparent: true, opacity: 0.85 }), -0.1, 0.07, -0.3)); }
const PONDC = Lp(3.3, -1.7); const POND = new THREE.Group(); POND.position.copy(PONDC); scene.add(POND);
const pondY = PONDC.y + 0.03;
{ const w = mesh(new THREE.CircleGeometry(1.15, 40), mat("#3a9ad8", 0.05, 0, { clearcoat: 1, transparent: true, opacity: 0.92, emissive: "#1a4a80", emissiveIntensity: 0.25 }), 0, 0.03, 0); w.rotation.x = -PI / 2; POND.add(w); POND.userData.w = w;
  for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; const s = mesh(new THREE.DodecahedronGeometry(0.11 + 0.06 * hash(i), 0), mat("#9a9aa4", 0.9), Math.cos(a) * 1.2, 0.03, Math.sin(a) * 1.2); s.rotation.set(hash(i), hash(i * 2), 0); s.scale.y = 0.6; POND.add(s); }
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4, r = 0.5 + 0.35 * hash(i * 9); const lp = mesh(new THREE.CircleGeometry(0.13, 16, 0.3, PI * 1.8), mat("#5ac85a", 0.6), Math.cos(a) * r, 0.04, Math.sin(a) * r); lp.rotation.x = -PI / 2; POND.add(lp); } }
const RIPPLES = []; for (let i = 0; i < 4; i++) { const r = mesh(new THREE.RingGeometry(0.9, 1.0, 40), mat("#ffffff", 0.3, 0, { transparent: true, opacity: 0, depthWrite: false })); r.rotation.x = -PI / 2; scene.add(r); RIPPLES.push(r); }
/* dark storm clouds for the teaser (far over the sea) */
const STORM = new THREE.Group(); scene.add(STORM); { const cm = mat("#7a7a98", 0.9, 0, { emissive: "#2a2a44", emissiveIntensity: 0.6 }); for (let i = 0; i < 12; i++) { const c = mesh(new THREE.SphereGeometry(2.2 + 1.5 * hash(i), 16, 12), cm, (hash(i * 3) - 0.5) * 18, (hash(i * 5) - 0.5) * 2.5, (hash(i * 7) - 0.5) * 6); c.scale.y = 0.55; STORM.add(c); } STORM.visible = false; }
const FLASH13 = new THREE.PointLight("#dfe8ff", 0, 200, 0); scene.add(FLASH13);
const SPR = makeSpray(THREE, scene, { max: 5000, ground: (x, z) => { const d = Math.hypot(x - PONDC.x, z - PONDC.z); return d < 1.15 ? pondY - 0.05 : groundH(x, z) + 0.01; } });
