/* @@SETNEW15 */
/* EP15 "Pip's Birthday Surprise": the launch meadow of EP13 becomes a party place: two striped poles for a "HAPPY BIRTHDAY PIP!" banner,
   a table with a long cloth and a cake with five candles, gift boxes to hide behind, a wobbly crate stack, a balloon box with a map inside.
   Upgrade: balloon.js (helium balloons on strings that lag, sway, carry things away and pop). */
[ROPE14, POST14, ROD, FLINE, COOKIE, FISH, ...PUDS14.map((p) => p.m.m), RBW14.mesh].forEach((o) => (o.visible = false)); POND.visible = true;
const BL = makeBalloons(THREE, scene);
const BCOL = ["#ff5a7a", "#ffd23a", "#5ab8ff", "#7ad06a", "#c07aff", "#ff9a3a"];
/* striped poles */
const POLEX = 1.7, POLEY = -0.6, POLE_TOP = 2.3;
const POLES15 = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.copy(Lp(s * POLEX, POLEY)); scene.add(g); for (let i = 0; i < 8; i++) g.add(mesh(new THREE.CylinderGeometry(0.045, 0.05, POLE_TOP / 8, 12), mat(i % 2 ? "#ffffff" : "#ff5a7a", 0.45), 0, (i + 0.5) * POLE_TOP / 8, 0));
  g.add(mesh(new THREE.SphereGeometry(0.075, 16, 12), mat("#ffd23a", 0.3, 0.2), 0, POLE_TOP + 0.05, 0)); g.add(mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.06, 16), wood9D, 0, 0.03, 0)); return g; });
const poleTop = (s) => POLES15[s < 0 ? 0 : 1].position.clone().add(V(0, POLE_TOP - 0.06, 0));
const poleBase = (s) => POLES15[s < 0 ? 0 : 1].position.clone().add(V(0, 0.35, 0));
/* the banner: a cloth strip (canvas text) that hangs from two corner points, or lies flat */
const banT = (() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 136; const g = c.getContext("2d"); g.fillStyle = "#fff6e0"; g.fillRect(0, 0, 1024, 136);
  for (let i = 0; i < 26; i++) { g.fillStyle = BCOL[i % 6]; g.beginPath(); g.moveTo(i * 40, 0); g.lineTo(i * 40 + 40, 0); g.lineTo(i * 40 + 20, 22); g.fill(); }
  g.font = "700 74px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; const txt = "HAPPY BIRTHDAY PIP!"; let x = 512 - g.measureText(txt).width / 2;
  for (const [i, ch] of [...txt].entries()) { g.fillStyle = BCOL[i % 6]; g.strokeStyle = "#5a3a2a"; g.lineWidth = 5; const w = g.measureText(ch).width; g.textAlign = "left"; g.strokeText(ch, x, 82); g.fillText(ch, x, 82); x += w; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
const BAN_W = 3.0, BAN_H = 0.4;
const BANNER = new THREE.Mesh(new THREE.PlaneGeometry(BAN_W, BAN_H, 28, 2), new THREE.MeshStandardMaterial({ map: banT, roughness: 0.8, side: THREE.DoubleSide })); BANNER.castShadow = true; BANNER.frustumCulled = false; scene.add(BANNER);
const setBanner = (L, R, hang, sag, flut, t) => { const P = BANNER.geometry.attributes.position; const nx = 29; const hd = hang.clone().normalize();
  for (let j = 0; j < 3; j++) for (let i = 0; i < nx; i++) { const u = i / (nx - 1), v = j / 2; const p = L.clone().lerp(R, u); const s = Math.sin(u * PI); p.y -= sag * s; p.addScaledVector(hd, v * BAN_H);
      p.x += flut * s * Math.sin(t * 6 + u * 9 + v * 2) * 0.05; p.z += flut * s * Math.cos(t * 5 + u * 7) * 0.05; P.setXYZ(j * nx + i, p.x, p.y, p.z); }
  P.needsUpdate = true; BANNER.geometry.computeVertexNormals(); BANNER.geometry.computeBoundingSphere(); };
const BROLL = new THREE.Group(); scene.add(BROLL); { const r = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.55, 16), new THREE.MeshStandardMaterial({ map: banT, roughness: 0.8 })); r.rotation.z = PI / 2; BROLL.add(r); BROLL.add(mesh(new THREE.TorusGeometry(0.072, 0.012, 6, 16), mat("#ff5a7a", 0.5), 0, 0, 0).rotateY(PI / 2)); }
/* table with a long cloth, the cake with five candles */
const TABLEP = Lp(0, -0.1);
const TABLE15 = new THREE.Group(); TABLE15.position.copy(TABLEP); TABLE15.rotation.y = LROT; TABLE15.scale.set(1, 0.82, 1); scene.add(TABLE15);
{ TABLE15.add(mesh(new THREE.BoxGeometry(1.3, 0.04, 0.62), wood9, 0, 0.55, 0)); const cl = mesh(new THREE.BoxGeometry(1.34, 0.5, 0.66), mat("#ff9ab8", 0.85), 0, 0.3, 0); TABLE15.add(cl);
  for (let i = 0; i < 14; i++) TABLE15.add(mesh(new THREE.SphereGeometry(0.035, 10, 8), mat("#ffffff", 0.6), -0.62 + i * 0.095, 0.08, 0.335)); TABLE15.add(mesh(new THREE.BoxGeometry(1.36, 0.06, 0.68), mat("#ffffff", 0.7), 0, 0.53, 0)); }
const CAKE15 = new THREE.Group(); TABLE15.add(CAKE15); CAKE15.position.set(0, 0.57, 0);
const FLAMES = [];
{ CAKE15.add(mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.16, 32), mat("#fff0d8", 0.6), 0, 0.08, 0)); CAKE15.add(mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.03, 32), mat("#ff7aa8", 0.5), 0, 0.15, 0));
  CAKE15.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 32), mat("#fff0d8", 0.6), 0, 0.22, 0)); CAKE15.add(mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.025, 32), mat("#7ac8ff", 0.5), 0, 0.27, 0));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; CAKE15.add(mesh(new THREE.SphereGeometry(0.025, 8, 6), mat(BCOL[i % 6], 0.4), Math.cos(a) * 0.24, 0.17, Math.sin(a) * 0.24)); }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 + 0.3; const x = Math.cos(a) * 0.1, z = Math.sin(a) * 0.1; CAKE15.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 8), mat(BCOL[i], 0.4), x, 0.33, z));
    const f = mesh(new THREE.ConeGeometry(0.014, 0.04, 8), new THREE.MeshBasicMaterial({ color: "#ffcc4a" }), x, 0.4, z); f.userData.glow = mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffe08a", transparent: true, opacity: 0.35, depthWrite: false }), 0, -0.005, 0); f.add(f.userData.glow); CAKE15.add(f); FLAMES.push(f); } }
const CANDLEL = new THREE.PointLight("#ffb050", 0, 3, 2); CAKE15.add(CANDLEL); CANDLEL.position.set(0, 0.5, 0);
/* gift boxes (hiding places) */
const GIFTS = [[-0.95, 0.12, 0.62, 0.5, 0], [0.95, 0.12, 0.55, 0.48, 1], [-2.55, 0.15, 0.7, 0.62, 2], [2.55, 0.15, 0.62, 0.56, 3]].map(([x, y, w, h, i]) => { const g = new THREE.Group(); g.position.copy(Lp(x, y)); g.rotation.y = LROT + (i - 1.5) * 0.15; scene.add(g);
  g.add(mesh(new RoundedBoxGeometry(w, h, w * 0.9, 3, 0.03), mat(BCOL[(i + 2) % 6], 0.5), 0, h / 2, 0)); g.add(mesh(new THREE.BoxGeometry(w + 0.01, h + 0.01, 0.08), mat(BCOL[(i + 4) % 6], 0.45), 0, h / 2, 0)); g.add(mesh(new THREE.BoxGeometry(0.08, h + 0.01, w * 0.9 + 0.01), mat(BCOL[(i + 4) % 6], 0.45), 0, h / 2, 0));
  for (const s of [-1, 1]) { const b = mesh(new THREE.TorusGeometry(0.07, 0.025, 8, 16), mat(BCOL[(i + 4) % 6], 0.45), s * 0.06, h + 0.04, 0); b.rotation.set(0, 0, s * 0.6); g.add(b); } return g; });
/* wobbly crate stack */
const CRATE15 = [0, 1, 2].map((i) => { const c = mesh(new RoundedBoxGeometry(0.46, 0.4, 0.46, 2, 0.02), wood9, 0, 0, 0); scene.add(c); for (const s of [-1, 1]) c.add(mesh(new THREE.BoxGeometry(0.47, 0.05, 0.47), wood9D, 0, s * 0.13, 0)); return c; });
const CRATEP = Lp(-1.2, -0.75);
/* balloon box (the map is inside) and the map */
const BBOX = new THREE.Group(); BBOX.position.copy(Lp(-2.3, -0.9)); BBOX.rotation.y = LROT + 0.4; scene.add(BBOX); { BBOX.add(mesh(new THREE.BoxGeometry(0.5, 0.32, 0.4), mat("#d8a868", 0.8), 0, 0.16, 0)); for (const s of [-1, 1]) { const f = mesh(new THREE.BoxGeometry(0.5, 0.015, 0.2), mat("#c89858", 0.8), 0, 0.32, s * 0.24); f.rotation.x = s * 0.9; BBOX.add(f); } }
const mapT = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 200; const g = c.getContext("2d"); g.fillStyle = "#f2dfae"; g.fillRect(0, 0, 256, 200); g.strokeStyle = "#8a6a3a"; g.lineWidth = 6; g.strokeRect(6, 6, 244, 188);
  g.fillStyle = "#7ac0a0"; g.beginPath(); g.ellipse(120, 105, 80, 55, 0.3, 0, PI * 2); g.fill(); g.setLineDash([10, 8]); g.strokeStyle = "#c0402a"; g.lineWidth = 5; g.beginPath(); g.moveTo(60, 150); g.quadraticCurveTo(110, 60, 170, 95); g.stroke(); g.setLineDash([]);
  g.lineWidth = 8; g.beginPath(); g.moveTo(160, 82); g.lineTo(182, 108); g.moveTo(182, 82); g.lineTo(160, 108); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const MAP15 = mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshStandardMaterial({ map: mapT, roughness: 0.9, side: THREE.DoubleSide })); scene.add(MAP15);
/* Pip's stool behind the table */
const STOOL = new THREE.Group(); scene.add(STOOL); { STOOL.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20), mat("#ffd23a", 0.5), 0, 0.33, 0)); for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2 + 0.78; STOOL.add(mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.32, 8), wood9D, Math.cos(a) * 0.14, 0.16, Math.sin(a) * 0.14)); } }
/* Klik's snack */
const SNACK15 = COOKIE.clone(); SNACK15.scale.setScalar(1.6); scene.add(SNACK15);
/* rubber scrap left on Bob's helmet after the big pop */
const SCRAP = mesh(new THREE.SphereGeometry(0.06, 10, 6, 0, PI * 2, 0, PI * 0.45), mat("#ff5a7a", 0.3, 0, { clearcoat: 1 })); scene.add(SCRAP);
