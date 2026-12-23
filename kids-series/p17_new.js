/* @@SETNEW17 */
/* EP17 "The Little Train": Lili's ride-on train on a loop of track around the meadow. The track is broken where a little brook runs
   out of a spring pool. Bob's jump (the train lands in the brook, its chimney cap lands on his helmet), Klik's cookie bridge (he eats the middle),
   then two planks from behind the rock, carried together and tied with Blu's sailor knot. A flower arch on the far side of the loop.
   Upgrade: train.js (track with gaps, a locomotive and wagons that follow the curve, seats to ride in, turning wheels, steam puffs). */
[CHEST16, BOOT16, COCO16, XMARK, SHOVEL, CK16, MAP15, ...Object.values(BRACE16)].forEach((o) => (o.visible = false)); [H1, H2, H3].forEach((h) => h.set(0));
ROCK16.position.copy(Lp(-0.3, -1.2)); ROCK16.position.y = surf9(Lp(-0.3, -1.2)) + 0.28;
const LP17 = (x, y) => Lp(x, y);
const TC = [0, -0.4], TRX = 3.2, TRY = 1.7, TTH0 = -0.45;
const trackPts = []; for (let i = 0; i < 96; i++) { const a = TTH0 + (i / 96) * PI * 2; trackPts.push(Lp(TC[0] + TRX * Math.cos(a), TC[1] + TRY * Math.sin(a))); }
const TCURVE = new THREE.CatmullRomCurve3(trackPts, true, "centripetal");
const nearS = (target, L) => { let best = 1e9, bu = 0; for (let k = 0; k < 3000; k++) { const p = TCURVE.getPointAt(k / 3000); const d = (p.x - target.x) ** 2 + (p.z - target.z) ** 2; if (d < best) { best = d; bu = k / 3000; } } return bu * L; };
const TLEN = TCURVE.getLength(); const SGAP = nearS(Lp(3.2, -0.4), TLEN); const GAPW = 0.46;
const TR = makeTrain(THREE, scene, { curve: TCURVE, ground: (x, z) => surf9(V(x, 0, z)), gaps: [[SGAP - GAPW / 2, SGAP + GAPW / 2]], cars: 3, colors: ["#ff5a4a", "#ffd23a", "#5ab8ff", "#7ad06a"] });
/* the brook and its spring pool */
const brookM = new THREE.MeshStandardMaterial({ color: "#5ab8e8", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.88 });
const BROOK = new THREE.Group(); scene.add(BROOK);
{ const a = Lp(2.3, -0.4), b = Lp(6.5, -0.4); const d = b.clone().sub(a); const len = Math.hypot(d.x, d.z); const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.5, len, 2, 40), brookM); strip.rotation.x = -PI / 2; strip.rotation.z = -Math.atan2(d.x, d.z) + PI;
  const mid = a.clone().add(b).multiplyScalar(0.5); strip.position.set(mid.x, surf9(mid) + 0.016, mid.z); strip.receiveShadow = true; BROOK.add(strip);
  const P = strip.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const yy = P.getY(i); P.setX(i, P.getX(i) * (1 + 0.25 * Math.sin(yy * 2.3))); } P.needsUpdate = true;
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), brookM); pool.rotation.x = -PI / 2; pool.position.copy(a); pool.position.y = surf9(a) + 0.017; BROOK.add(pool);
  for (let i = 0; i < 26; i++) { const u = i / 25; const p = a.clone().lerp(b, u * 0.7); const side = i % 2 ? 1 : -1; const n = V(-d.z, 0, d.x).normalize(); p.addScaledVector(n, side * (0.3 + 0.05 * Math.sin(i * 3))); if (u < 0.08) continue;
    const st = mesh(new THREE.IcosahedronGeometry(0.05 + 0.03 * ((i * 7) % 3) / 2, 0), mat("#a8a8a0", 0.8)); st.position.copy(p); st.position.y = surf9(p) + 0.02; st.castShadow = true; BROOK.add(st); }
  for (let i = 0; i < 12; i++) { const an = (i / 12) * PI * 2; const p = a.clone().add(V(Math.cos(an) * 0.48, 0, Math.sin(an) * 0.48)); if (Math.cos(an - Math.atan2(d.z, d.x)) > 0.8) continue; const st = mesh(new THREE.IcosahedronGeometry(0.06, 0), mat("#b0aca0", 0.8)); st.position.copy(p); st.position.y = surf9(p) + 0.02; st.castShadow = true; BROOK.add(st); } }
/* two planks with little rails, behind the rock */
const PLANKS = [0, 1].map((i) => { const g = new THREE.Group(); scene.add(g); g.add(mesh(new RoundedBoxGeometry(0.44, 0.04, 1.0, 2, 0.01), wood9, 0, 0.02, 0)); for (const x of [-0.15, 0.15]) g.add(mesh(new THREE.BoxGeometry(0.03, 0.025, 1.0), mat("#c8ccd4", 0.3, 0.8), x, 0.052, 0)); g.traverse((o) => (o.castShadow = true)); return g; });
/* giant cookies for Klik's bridge */
const CBR = [0, 1, 2].map(() => { const c = COOKIE.clone(); c.scale.set(4.2, 2.0, 4.2); scene.add(c); return c; });
/* the chimney cap that flies off */
const CAP17 = mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.05, 14), mat("#ffd23a", 0.3)); CAP17.castShadow = true; scene.add(CAP17);
/* Blu's knot: rope loops around both plank ends */
const KNOT17 = [0, 1].map(() => { const k = mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 20), mat("#e8d4a0", 0.8)); scene.add(k); return k; });
/* snack basket in the second wagon */
const SNACKB = new THREE.Group(); { SNACKB.add(mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.08, 14), mat("#c8964a", 0.8), 0, 0.04, 0)); for (let i = 0; i < 3; i++) { const c = COOKIE.clone(); c.scale.setScalar(1.1); c.position.set(Math.cos(i * 2.1) * 0.04, 0.09, Math.sin(i * 2.1) * 0.04); c.rotation.x = 0.4; SNACKB.add(c); } } TR.cars[3].g.add(SNACKB); SNACKB.position.set(0.13, 0.19, 0.0);
/* station sign */
const STAT17 = new THREE.Group(); scene.add(STAT17);
{ const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d"); g.fillStyle = "#fff6e0"; g.fillRect(0, 0, 256, 96); g.strokeStyle = "#ff5a4a"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 88); g.fillStyle = "#5a3a2a"; g.font = "700 34px Fredoka, sans-serif"; g.textAlign = "center"; g.fillText("HAPPYHOP", 128, 44); g.fillText("STATION", 128, 80);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const b = mesh(new THREE.PlaneGeometry(0.6, 0.225), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8, side: THREE.DoubleSide }), 0, 0.95, 0); STAT17.add(b); STAT17.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 8), wood9D, 0, 0.42, -0.01)); STAT17.traverse((o) => (o.castShadow = true)); }
/* flower arch over the far side of the track (placed in the story where Bob stands up) */
const ARCH17 = new THREE.Group(); scene.add(ARCH17);
{ const gm = mat("#5aa83a", 0.7); for (const x of [-0.36, 0.36]) ARCH17.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8), gm, x, 0.475, 0)); const top = mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 24, PI), gm, 0, 0.95, 0); ARCH17.add(top);
  const FC = ["#ff5a7a", "#ffd23a", "#ffffff", "#c07aff", "#ff9a3a"]; for (let i = 0; i < 13; i++) { const a = (i / 12) * PI; ARCH17.add(mesh(new THREE.SphereGeometry(0.045, 10, 8), mat(FC[i % 5], 0.5), Math.cos(a) * 0.36, 0.95 + Math.sin(a) * 0.36, 0.0)); }
  for (let i = 0; i < 10; i++) for (const x of [-0.36, 0.36]) ARCH17.add(mesh(new THREE.SphereGeometry(0.038, 8, 6), mat(FC[(i + 2) % 5], 0.5), x + (i % 2 ? 0.03 : -0.03), 0.12 + i * 0.085, 0.02)); ARCH17.traverse((o) => (o.castShadow = true)); }
/* butterflies over the ride */
const BFLY = [0, 1, 2, 3].map((i) => { const g = new THREE.Group(); scene.add(g); const c = ["#ffb03a", "#7ac0ff", "#ff7ab8", "#ffe04a"][i]; for (const s of [-1, 1]) { const w = mesh(new THREE.CircleGeometry(0.05, 10), new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.6 })); w.position.x = s * 0.04; w.userData.s = s; g.add(w); } return g; });
