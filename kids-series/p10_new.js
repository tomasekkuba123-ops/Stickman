/* @@SETNEW10 */
/* EP10 festival set on the market meadow: tall festival pole with an empty star holder, the golden star, crates, hay pile, Lili's spring launcher,
   Nana's festival cake on a table, string lights along the bunting, the rocket rack on the beach, and the fireworks system (upgrade). */
const PO = Mp(-3.0, 0.0), POLE_H = 3.05;
const POLE = new THREE.Group(); POLE.position.copy(My(-3.0, 0.0)); scene.add(POLE);
{ const pm = mat("#ffffff", 0.5, 0, { map: stripeT("#e8403a", "#ffffff", 10) }); pm.map.wrapS = pm.map.wrapT = THREE.RepeatWrapping; pm.map.repeat.set(1, 6); pm.map.rotation = 0.35;
  POLE.add(mesh(new THREE.CylinderGeometry(0.045, 0.06, POLE_H, 16), pm, 0, POLE_H / 2, 0)); POLE.add(mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.08, 20), wood9D, 0, 0.04, 0));
  const cup = mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.06, 16), mat("#e0b040", 0.3, 0.7), 0, POLE_H + 0.03, 0); POLE.add(cup);
  const cols = ["#ff4a3a", "#ffd23a", "#3aa8ff", "#4ad86a", "#ff8ad0", "#b07aff"]; POLE.userData.rib = [];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; const rb = mesh(new THREE.BoxGeometry(0.035, 1.6, 0.006), mat(cols[i], 0.6, 0, { side: THREE.DoubleSide }), 0, 0, 0); const piv = new THREE.Group(); piv.position.set(0, POLE_H - 0.05, 0); piv.rotation.y = a; rb.position.set(0.05, -0.8, 0); piv.add(rb); POLE.add(piv); POLE.userData.rib.push(piv); } }
const STAR = new THREE.Group(); scene.add(STAR);
{ const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.075 : 0.18, a = PI / 2 + (i * PI) / 5; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2 }); sg.translate(0, 0, -0.025);
  const sm = mat("#ffd23a", 0.25, 0.4, { emissive: "#ffb020", emissiveIntensity: 0.15, clearcoat: 1 }); const s = mesh(sg, sm); STAR.add(s); STAR.userData.m = sm;
  const face = new THREE.Group(); for (const x of [-0.04, 0.04]) face.add(mesh(new THREE.SphereGeometry(0.014, 10, 8), mat("#3a2a1a", 0.3), x, 0.02, 0.05)); const sm2 = mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 12, PI), mat("#3a2a1a", 0.3), 0, -0.015, 0.05); sm2.rotation.z = PI; face.add(sm2); STAR.add(face);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,230,140,1)"); gr.addColorStop(1, "rgba(255,200,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.setScalar(0.9); STAR.add(glow); STAR.userData.glow = glow; }
/* crates for Bob's tower: start in a pile by the FIX-IT stall */
const CRATES = []; { const cm = mat("#c89458", 0.75), cd = mat("#8a5a30", 0.75); for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.add(mesh(new RoundedBoxGeometry(0.4, 0.3, 0.4, 2, 0.02), cm, 0, 0.15, 0));
  for (const z of [-0.205, 0.205]) { const sl = mesh(new THREE.BoxGeometry(0.42, 0.05, 0.01), cd, 0, 0.15, z); sl.rotation.z = 0.6; g.add(sl); } scene.add(g); CRATES.push(g); } }
const CRPILE = [Mp(-1.8, -1.95), Mp(-1.45, -2.35), Mp(-2.15, -2.45), Mp(-1.8, -2.75)];
/* hay pile: the soft landing spot */
const HAYP = Mp(-3.3, -1.35); const HAY = new THREE.Group(); HAY.position.copy(My(-3.3, -1.35)); scene.add(HAY);
{ const hm = mat("#e8c45a", 0.9, 0, { sheen: 1, sheenColor: new THREE.Color("#fff0a0") }); const hb = mesh(new THREE.SphereGeometry(0.62, 24, 14, 0, PI * 2, 0, PI / 2), hm); hb.scale.set(1, 0.55, 0.85); HAY.add(hb);
  for (let i = 0; i < 40; i++) { const a = hash(i * 3) * PI * 2, r = 0.2 + 0.45 * hash(i * 5); const st = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.22, 4), hm, Math.cos(a) * r, 0.2 + 0.12 * hash(i), Math.sin(a) * r * 0.85); st.rotation.set(hash(i * 7) * 2 - 1, 0, hash(i * 9) * 2 - 1); HAY.add(st); } }
/* Lili's spring launcher */
const LAUNCH = new THREE.Group(); scene.add(LAUNCH); { LAUNCH.add(mesh(new RoundedBoxGeometry(0.4, 0.14, 0.3, 2, 0.03), mat("#3aa85a", 0.5), 0, 0.07, 0));
  const coil = new THREE.Group(); for (let i = 0; i < 7; i++) coil.add(mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 18), mat("#c8ccd8", 0.25, 0.9), 0, i * 0.035, 0).rotateX(PI / 2)); coil.position.y = 0.15; LAUNCH.add(coil); LAUNCH.userData.coil = coil;
  const cup = mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.05, 16), mat("#ffd23a", 0.4), 0, 0, 0); coil.add(cup); LAUNCH.userData.cup = cup; cup.position.y = 0.26;
  const crank = new THREE.Group(); crank.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), mat("#555", 0.4, 0.8), 0.08, 0, 0).rotateZ(PI / 2)); crank.add(mesh(new THREE.SphereGeometry(0.025, 8, 6), mat("#e03a2a", 0.4), 0.16, 0.05, 0)); crank.position.set(0.2, 0.08, 0); LAUNCH.add(crank); LAUNCH.userData.crank = crank; }
/* Nana's festival cake on a little table */
const CTAB = new THREE.Group(); CTAB.position.copy(My(-4.6, -1.8)); CTAB.rotation.y = MROT + PI / 2; scene.add(CTAB);
{ CTAB.add(mesh(new RoundedBoxGeometry(0.8, 0.05, 0.55, 2, 0.02), mat("#ffffff", 0.6, 0, { map: stripeT("#ff9ab8", "#ffffff", 10) }), 0, 0.5, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) CTAB.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), wood9D, sx * 0.34, 0.25, sz * 0.22)); }
const CAKE = new THREE.Group(); CTAB.add(CAKE); CAKE.position.set(0, 0.525, 0);
{ const tiers = [[0.24, 0.12, "#fff4e8"], [0.17, 0.11, "#ffd0e0"], [0.11, 0.1, "#fff4e8"]]; let y = 0; for (const [r, h, c] of tiers) { CAKE.add(mesh(new THREE.CylinderGeometry(r, r, h, 28), mat(c, 0.45, 0, { clearcoat: 0.3 }), 0, y + h / 2, 0));
    CAKE.add(mesh(new THREE.TorusGeometry(r, 0.018, 8, 28), mat("#ff7aa8", 0.4), 0, y + h, 0).rotateX(PI / 2)); y += h; }
  CAKE.userData.top = y; const cols = ["#c08a52", "#7ad05a", "#e0503a", "#8a5a30", "#ffffff", "#3a8ae8"]; for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; const f = mesh(new THREE.SphereGeometry(0.022, 10, 8), mat(cols[i], 0.4), Math.cos(a) * 0.075, y + 0.022, Math.sin(a) * 0.075); CAKE.add(f); }
  for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2; CAKE.add(mesh(new THREE.SphereGeometry(0.02, 8, 6), mat("#d8283a", 0.3, 0, { clearcoat: 0.8 }), Math.cos(a) * 0.21, 0.13, Math.sin(a) * 0.21)); } }
const CAKETOP = () => CAKE.localToWorld(V(0, CAKE.userData.top + 0.06, 0));
/* string lights along the bunting (glow at dusk) */
const BULBS = []; { const a0 = STALLS.lili.localToWorld(V(0.62, 1.62, -0.28)), a1 = STALLS.bob.localToWorld(V(-0.62, 1.62, -0.28)); const cols = ["#ffd26a", "#ff8a6a", "#8ad8ff", "#a8ff8a", "#ff9ad8"];
  for (let i = 0; i <= 22; i++) { const u = i / 22; const p = lerpV(a0, a1, u); p.y -= 0.35 * Math.sin(u * PI) + 0.12; const m = mat(cols[i % 5], 0.3, 0, { emissive: cols[i % 5], emissiveIntensity: 0 }); const b = mesh(new THREE.SphereGeometry(0.035, 10, 8), m); b.position.copy(p); b.castShadow = false; scene.add(b); BULBS.push(b); }
  /* and a ring of lights from the pole top to the ground (maypole style) */
  for (let r = 0; r < 6; r++) for (let i = 1; i <= 6; i++) { const a = (r / 6) * PI * 2 + 0.26, u = i / 7; const p = POLE.localToWorld(V(Math.cos(a) * 1.9 * u, POLE_H - 0.1 - (POLE_H - 0.6) * u + 0.25 * Math.sin(u * PI), Math.sin(a) * 1.9 * u)); const c = cols[(r + i) % 5];
    const m = mat(c, 0.3, 0, { emissive: c, emissiveIntensity: 0 }); const b = mesh(new THREE.SphereGeometry(0.03, 10, 8), m); b.position.copy(p); b.castShadow = false; b.visible = false; scene.add(b); BULBS.push(b); b.userData.ring = true; } }
const STRINGS = new THREE.Group(); scene.add(STRINGS); for (let r = 0; r < 6; r++) { const a = (r / 6) * PI * 2 + 0.26; const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(POLE.localToWorld(V(Math.cos(a) * 1.9 * u, POLE_H - 0.1 - (POLE_H - 0.6) * u + 0.25 * Math.sin(u * PI) + 0.03, Math.sin(a) * 1.9 * u))); }
  const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.004, 4); STRINGS.add(new THREE.Mesh(tg, mat("#333", 0.6))); } STRINGS.visible = false;
/* rocket rack on the beach by the pier start */
const RACK = new THREE.Group(); RACK.position.copy(My(2.4, -1.8)); RACK.rotation.y = MROT; scene.add(RACK);
{ RACK.add(mesh(new RoundedBoxGeometry(0.5, 0.18, 0.3, 2, 0.02), mat("#3aa85a", 0.5), 0, 0.09, 0)); RACK.userData.rk = []; const cs = ["#ff4a6a", "#ffd23a", "#3aa8ff", "#b07aff", "#4ad86a"];
  for (let i = 0; i < 5; i++) { const r = new THREE.Group(); r.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 10), mat(cs[i], 0.4), 0, 0.11, 0)); r.add(mesh(new THREE.ConeGeometry(0.03, 0.06, 10), mat("#ffffff", 0.4), 0, 0.25, 0)); r.position.set(-0.18 + i * 0.09, 0.18, 0); RACK.add(r); RACK.userData.rk.push(r); } }
/* fireworks (EP10 upgrade) */
const FW = makeFireworks(THREE, scene, { max: 12000 }).addLights();
/* butterflies follow the action: re-home the valley's butterflies over the meadow; clouds drift */
WV.butterflies.forEach((b, i) => { b.userData.c = Mp(-5.5 + (i % 5) * 1.3, -4 + (i * 1.7) % 8.5); });
WV.clouds.forEach((c) => { c.userData.x0 = c.position.x; c.userData.z0 = c.position.z; });
