/* Better Fruits characters v2: HappyHop-quality faces on the same strawberry, banana and pineapple.
   build_boards.sh renames the old makeEye / makeMouth / makeFist to *_v1 and these take their place (function declarations only: the
   builders run before this part of the file). Eyes: big curved iris + pupil, two glints, lash line. Mouths: chunky rounded teeth that keep
   their shape when the mouth stretches. Hands: three fingers + thumb. upgradeChars() adds blush once, after the build. */
function capGeo(r, a) { return new THREE.SphereGeometry(r, 40, 14, 0, Math.PI * 2, 0, a).rotateX(Math.PI / 2); }
function irisTex(cols) { return canvasTex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, cols[0]); gr.addColorStop(0.62, cols[1]); gr.addColorStop(0.86, cols[2]); gr.addColorStop(0.95, "#1c0c06"); gr.addColorStop(1, "#1c0c06"); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 64; i++) { g.fillStyle = i % 2 ? "rgba(255,235,190,0.16)" : "rgba(30,10,0,0.14)"; g.fillRect(i * 4, h * 0.4, 2 + (i % 3), h * 0.5); } }); }
function makeEye(r0, skinM) {
  const r = r0 * (r0 >= 0.15 ? 1.2 : 1.17), g = new THREE.Group();
  const white = mat("#ffffff", { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 }); g.add(mesh(new THREE.SphereGeometry(r, 40, 28), white));
  const look = new THREE.Group(); g.add(look);
  const cols = r0 >= 0.15 ? ["#6a2a10", "#b4581c", "#e08a34"] : r0 > 0.125 || skinM.color.getHexString() !== "ffffff" ? ["#2c5a1e", "#4f9a34", "#8ad05a"] : ["#1e4a7a", "#3a86c8", "#74c4f0"];
  const irisMat = mat("#ffffff", { map: irisTex(cols), roughness: 0.16, clearcoat: 1 }); look.add(mesh(capGeo(r * 1.012, 0.72), irisMat, false));
  const pup = mesh(capGeo(r * 1.024, 0.47), mat("#070404", { roughness: 0.08, clearcoat: 1 }), false); look.add(pup);
  const gl = new THREE.MeshBasicMaterial({ color: "#ffffff" }); for (const [ax, ay, s] of [[-0.3, 0.32, 0.17], [0.25, -0.27, 0.085]]) { const q = new THREE.Mesh(capGeo(r * 1.036, s * 1.25), gl); q.rotation.set(-ay, ax, 0); look.add(q); }
  const lidPivot = new THREE.Group(); g.add(lidPivot); lidPivot.add(mesh(new THREE.SphereGeometry(r * 1.075, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), skinM, false));
  const lash = mesh(new THREE.TorusGeometry(r * 1.075, r * 0.05, 8, 40, Math.PI), mat("#2a1208", { roughness: 0.6 }), false); lash.rotation.x = Math.PI / 2; lidPivot.add(lash);
  const lid2 = mesh(new THREE.SphereGeometry(r * 1.06, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), skinM, false); lid2.rotation.x = Math.PI; g.add(lid2);
  g.userData = { look, lidPivot, lid2, r, irisMat, pup }; irisMat.color.set("#ffffff"); return g;
}
function makeMouth(kind, w0, h0, lipColor) {
  const g = new THREE.Group(), w = w0 * (kind === "yell" ? 1.3 : 1.16), h = h0 * (kind === "yell" ? 1.12 : 1.18), shape = new THREE.Shape();
  if (kind === "grin") { shape.moveTo(-w / 2, h * 0.26); shape.quadraticCurveTo(0, -h * 0.1, w / 2, h * 0.26); shape.bezierCurveTo(w * 0.5, -h * 0.95, -w * 0.5, -h * 0.95, -w / 2, h * 0.26); }
  else if (kind === "yell") { shape.moveTo(-w * 0.36, h * 0.44); shape.quadraticCurveTo(0, h * 0.56, w * 0.36, h * 0.44); shape.bezierCurveTo(w * 0.56, h * 0.3, w * 0.56, -h * 0.56, 0, -h * 0.6); shape.bezierCurveTo(-w * 0.56, -h * 0.56, -w * 0.56, h * 0.3, -w * 0.36, h * 0.44); }
  else { shape.moveTo(-w / 2, -h * 0.3); shape.bezierCurveTo(-w * 0.5, h * 0.35, -w * 0.25, h * 0.46, 0, h * 0.42); shape.bezierCurveTo(w * 0.25, h * 0.46, w * 0.5, h * 0.35, w / 2, -h * 0.3); shape.quadraticCurveTo(0, -h * 0.5, -w / 2, -h * 0.3); }
  const ext = { depth: 0.03, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 5, curveSegments: 32 };
  const lip = mesh(new THREE.ExtrudeGeometry(shape, { ...ext, bevelSize: 0.036 }), mat(lipColor, { roughness: 0.35, clearcoat: 0.7 }), false); lip.position.z = -0.022; g.add(lip);
  g.add(mesh(new THREE.ExtrudeGeometry(shape, ext), mat("#3c0812", { roughness: 0.75 }), false));
  const toothM = mat("#fffdf6", { roughness: 0.18, clearcoat: 0.9 }), teeth = []; const bb = new THREE.Box2(); shape.getPoints(40).forEach((p) => bb.expandByPoint(p));
  const row = (n, span, th, up) => { const tw = (w * span) / n; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * tw, e = yOnShape(shape, x, up), k = 1 - 0.28 * Math.abs(x / (w / 2)) ** 1.6; const q = mesh(new RoundedBoxGeometry(tw * 0.95, th * k, 0.05, 4, Math.min(tw, th * k) * 0.3), toothM, false); q.position.set(x, 0, 0.052); q.userData = { e, th: th * k, up }; g.add(q); teeth.push(q); } };
  if (kind === "grin") row(6, 0.8, h * 0.34, true); else if (kind === "yell") { row(5, 0.66, h * 0.25, true); row(4, 0.44, h * 0.17, false); } else { row(6, 0.82, h * 0.42, true); row(6, 0.8, h * 0.34, false); }
  if (kind !== "angry") { const t = mesh(new THREE.SphereGeometry(w * 0.25, 28, 14), mat("#ff6f86", { roughness: 0.35, clearcoat: 0.6 }), false); t.scale.set(1.15, kind === "yell" ? 0.62 : 0.5, 0.45); t.position.set(0, bb.min.y + h * (kind === "yell" ? 0.17 : 0.15), 0.035); g.add(t); }
  g.userData.teeth = teeth; g.userData.h = kind === "yell" ? h : 0; return g;
}
/* open the mouth by k: the cavity stretches, the teeth keep their size and stay on their gum line */
function setMouth(m, f) { const k = Math.min(1.3, Math.max(0.12, f.mo ?? 1)), u0 = m.userData; if (u0.p0 === undefined) { u0.p0 = m.position.y; u0.z0 = m.position.z; } m.scale.set(1 + (f.mw ?? 0), k, 1); m.position.y = u0.p0 - (u0.h || 0) * (0.14 + 0.55 * Math.max(0, k - 0.8)); if (u0.h) m.position.z = u0.z0 + 0.03 + 0.07 * Math.max(0, k - 0.7); for (const q of m.userData.teeth || []) { const u = q.userData, ky = k > 0.8 ? 0.8 / k * 1.1 : 1, s = u.up ? 1 : -1; q.scale.y = ky; q.position.y = u.e - s * u.th * ky * 0.46; } }
function makeFist(skin, size0 = 0.1) {
  const size = size0 * 1.12, g = new THREE.Group(); const palm = mesh(new THREE.SphereGeometry(size, 24, 18), skin); palm.scale.set(1.0, 0.72, 1.1); palm.position.z = size * 0.45; g.add(palm);
  const cap = (r, l, x, y, z, rx, ry) => { const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); const c = mesh(new THREE.CapsuleGeometry(r, l, 6, 14), skin); c.rotation.x = Math.PI / 2; c.position.z = l * 0.5; p.add(c); const c2 = mesh(new THREE.CapsuleGeometry(r * 0.96, l * 0.75, 6, 14), skin); const j = new THREE.Group(); j.position.z = l; j.rotation.x = 0.95; c2.rotation.x = Math.PI / 2; c2.position.z = l * 0.4; j.add(c2); p.add(j); g.add(p); return p; };
  const fs = [-1, 0, 1].map((i) => cap(size * 0.31, size * 0.55, i * size * 0.6, size * 0.05, size * 1.15, 0.15, i * 0.2)); cap(size * 0.32, size * 0.45, size * 0.8, 0, size * 0.45, 0.1, 0.95);
  const finger = mesh(new THREE.CapsuleGeometry(size * 0.3, size * 1.25, 6, 14), skin); finger.rotation.x = Math.PI / 2; finger.position.set(-size * 0.6, size * 0.1, size * 1.8); finger.visible = false; g.add(finger); g.userData.finger = finger; return g;
}
/* blush + skin polish, once */
function upgradeChars() {
  const T = canvasTex(128, 128, (g, w) => { g.clearRect(0, 0, w, w); const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  for (const [c, x, y, r, col, op] of [[SB, 0.4, 0.55, 0.14, "#ffa0a8", 0.8], [BN, 0.23, 1.22, 0.1, "#ff7a3a", 0.85], [PA, 0.31, 0.34, 0.12, "#ff6a4a", 0.6]]) for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshStandardMaterial({ color: col, map: T, transparent: true, opacity: op, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); c.root.updateMatrixWorld(true); frontHit(c.headMesh, s * x, y); const { p, n } = frontHit(c.headMesh, s * x, y); if (!p) continue; b.position.copy(p).addScaledVector(n, 0.018); b.quaternion.setFromUnitVectors(V(0, 0, 1), n); b.renderOrder = 2; c.head.add(b); }
}
