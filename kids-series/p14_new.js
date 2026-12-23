/* @@SETNEW14 */
/* EP14 "The Big Storm": Blu's boat Sunny drifts off from the pier in a storm; a rope, Klik's fishing rod with a cookie, a fish, puddles on the beach.
   Reuses EP4 weather.js (rain, wet surfaces, grey sky, puddles, rainbow) and EP13 spray.js; EP14 upgrade: storm.js (lightning bolts + wind-slanted rain). */
[ROCKET, CHUTEG, NOTE, BUNDLE, PUMP, HOSE13, LEMON, BUCKET, BLANKET, POND, PAD, STORM, ...RIPPLES].forEach((o) => (o.visible = false)); FLASH13.intensity = 0; NK.MOON.scale.setScalar(26);
const WXSKIP = [bob, lili, klik, pip, nana, blu]; const WX = makeWeather(THREE, scene, WV, groundH, { skip: WXSKIP });
let SEA14 = null; scene.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.parameters && o.geometry.parameters.radius === 520) SEA14 = o; }); if (SEA14) WXSKIP.push(SEA14);
const SHORE14 = []; scene.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.type === "TubeGeometry" && o.material && o.material.transparent) { o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius > 30) SHORE14.push(o); } });
const WIRES14 = []; scene.children.forEach((o) => { if (o.isMesh && o.geometry && o.geometry.type === "TubeGeometry" && o.material && o.material.type === "MeshBasicMaterial") { o.geometry.computeBoundingSphere(); const s = o.geometry.boundingSphere; WIRES14.push({ o, c: s.center.clone().applyMatrix4(o.matrixWorld), r: s.radius }); } });
const SEA14M = SEA14 ? { r: SEA14.material.roughness, cr: SEA14.material.clearcoatRoughness, cc: SEA14.material.clearcoat } : null;
const STK = makeStorm(THREE, scene, { n: 1800, splash: 0, size: 14, ground: (x, z) => surf9(V(x, 0, z)) });
const DOCKP = Mp(16.6, -1.75);
/* the mooring rope (a tube rebuilt every frame) */
const ROPE14 = mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(0, 0, 0), V(1, 0, 0)), 24, 0.018, 6), mat("#e8d4a0", 0.8)); scene.add(ROPE14);
const POST14 = mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.5, 10), wood9D); scene.add(POST14);
/* Klik's fishing rod, line, bobber, cookie; the cheeky fish */
const ROD = new THREE.Group(); scene.add(ROD); { const r = mesh(new THREE.CylinderGeometry(0.008, 0.016, 1.3, 8), mat("#8a5a30", 0.6), 0, 0.65, 0); ROD.add(r); ROD.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 12), mat("#c8c8d0", 0.3, 0.8), 0.03, 0.18, 0).rotateZ(PI / 2)); }
const FLINE = mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(0, 0, 0), V(1, 0, 0)), 16, 0.004, 4), mat("#ffffff", 0.5)); scene.add(FLINE);
const COOKIE = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.018, 16), mat("#d8964a", 0.6)); scene.add(COOKIE);
{ for (let i = 0; i < 5; i++) COOKIE.add(mesh(new THREE.SphereGeometry(0.008, 6, 4), mat("#4a2a1a", 0.6), (hash(i) - 0.5) * 0.06, 0.01, (hash(i * 3) - 0.5) * 0.06)); }
const FISH = new THREE.Group(); scene.add(FISH); { const b = mesh(new THREE.SphereGeometry(0.1, 16, 12), mat("#ff8a3a", 0.4, 0, { clearcoat: 0.6 })); b.scale.set(1.5, 0.9, 0.7); FISH.add(b);
  const tl = mesh(new THREE.ConeGeometry(0.07, 0.12, 4), mat("#ffb03a", 0.4)); tl.rotation.z = PI / 2; tl.position.x = -0.19; FISH.add(tl); FISH.userData.tail = tl;
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.024, 10, 8), mat("#ffffff", 0.2), 0.08, 0.03, s * 0.055); FISH.add(e); FISH.add(mesh(new THREE.SphereGeometry(0.012, 8, 6), mat("#1a1a2a", 0.2), 0.095, 0.035, s * 0.07)); } }
/* puddles on the beach between the stalls and the pier */
const PUDS14 = [[3.1, -1.1, 0.55, 1], [2.2, 0.35, 0.6, 2], [3.3, 1.35, 0.5, 3], [1.5, -0.7, 0.45, 4]].map(([a, b, r, s]) => { const p = Mp(a, b); return { p, r, m: WX.puddle(p.x, p.z, r, s, (x, z) => surf9(V(x, 0, z))) }; });
const RBWC14 = Mp(34, -34).setY(SEA_Y - 3); const RBW14 = STK.rainbow(RBWC14, 30, Mp(15, 0).sub(RBWC14).setY(0).normalize());
/* lighthouse search beam reuse: the lamp of EP12 */
const SPR14 = makeSpray(THREE, scene, { max: 3000, ground: (x, z) => Math.max(surf9(V(x, 0, z)), SEA_Y) });
const BOLTS14 = [[3.6, 1], [23.0, 2], [48.0, 3], [69.0, 4], [151.0, 5]].map(([t0, s]) => { const a = Mp(40 + 12 * hash(s), -30 + 25 * hash(s * 3)); return STK.bolt(t0, a.clone().setY(38), a.clone().setY(SEA_Y), s); });
