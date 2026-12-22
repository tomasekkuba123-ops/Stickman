/* @@SETNEW9 */
/* ---------- EP9 NEW: the harbour market by the pier (4 stalls, sign, goods), Nana's bread cart, a sailboat; new friends Nana + Blu ---------- */
const MD = V(Math.cos(1.05), 0, Math.sin(1.05)), MS = V(-MD.z, 0, MD.x);
const PEND = WV.boat.position.clone().addScaledVector(MS, -1.6).setY(0), PSTART = PEND.clone().addScaledVector(MD, -11), MO = PSTART.clone().addScaledVector(MD, -5);
const Mp = (a, b) => V(MO.x + MD.x * a + MS.x * b, 0, MO.z + MD.z * a + MS.z * b);
const toM = (p) => { const q = V(p.x - MO.x, 0, p.z - MO.z); return { a: q.dot(MD), b: q.dot(MS) }; };
const onPier = (p) => { const m = toM(p); return m.a > 4.95 && m.a < 16.3 && Math.abs(m.b) < 0.8; };
const pierY = (p) => Math.max(groundH(p.x, p.z), SEA_Y) + 0.48;
const surf9 = (p) => (onPier(p) ? pierY(p) : groundH(p.x, p.z));
const My = (a, b, dy = 0) => { const p = Mp(a, b); p.y = Math.max(surf9(p), a > 3 ? SEA_Y + 0.48 : -9) + dy; return p; };
const MROT = Math.atan2(MD.x, MD.z);
K.clearArea(scene, Mp(-1.5, 0), 7.5, KEEP); K.clearArea(scene, Mp(4.0, 0), 2.6, KEEP); K.clearArea(scene, Mp(-6.5, 3.0), 3.0, KEEP);
const nana = makeNana(), blu = makeBlu(); for (const c of [nana, blu]) { scene.add(c); c.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
const RN = nana.userData.rig, RU = blu.userData.rig;
/* striped canvas */
const stripeT = (a, b, n = 6) => { const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d"); for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect((i * 128) / n, 0, 128 / n + 1, 64); }
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.beginPath(); g.arc(((i + 0.5) * 128) / n, 50, 128 / n / 2, 0, PI); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const labelT = (txt, bg, fg, w = 256, h = 64, size = 40) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = bg; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, 14); g.fill(); g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 4; g.stroke();
  g.fillStyle = fg; g.font = `900 ${size}px Fredoka, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const wood9 = mat("#c08a52", 0.7), wood9D = mat("#8a5a30", 0.75);
const STALLS = {};
function stall(key, b, c1, c2, label) { const g = new THREE.Group(); g.position.copy(My(0, b)); g.rotation.y = MROT + PI; scene.add(g);
  g.add(mesh(new RoundedBoxGeometry(1.3, 0.06, 0.62, 2, 0.02), wood9, 0, 0.5, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), wood9D, sx * 0.58, 0.25, sz * 0.25));
  const skirt = mesh(new THREE.PlaneGeometry(1.3, 0.4), mat("#ffffff", 0.8, 0, { map: stripeT(c1, c2, 8), side: THREE.DoubleSide }), 0, 0.28, 0.315); g.add(skirt);
  for (const sx of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.55, 8), wood9D, sx * 0.62, 0.78, -0.28));
  const aw = mesh(new THREE.PlaneGeometry(1.45, 0.85, 1, 1), mat("#ffffff", 0.75, 0, { map: stripeT(c1, "#ffffff", 8), side: THREE.DoubleSide }), 0, 1.47, 0.06); aw.rotation.x = -PI / 2 + 0.42; g.add(aw);
  const sg = mesh(new THREE.PlaneGeometry(0.95, 0.24), new THREE.MeshStandardMaterial({ map: labelT(label, "#fff6e0", c1), roughness: 0.6 }), 0, 1.72, -0.24); g.add(sg); const sgb = sg.clone(); sgb.rotation.y = PI; sgb.position.z = -0.25; g.add(sgb);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); STALLS[key] = g; return g; }
stall("lili", -3.3, "#3aa85a", "#ffffff", "GADGETS"); stall("pip", -1.1, "#e0503a", "#ffffff", "BERRIES"); stall("klik", 1.1, "#2a7ae8", "#ffffff", "SHELLS"); stall("bob", 3.3, "#f0a820", "#ffffff", "FIX-IT");
const onStall = (key, x, z, dy = 0.53) => STALLS[key].localToWorld(V(x, dy, z));
/* goods: berries + carrots, shells, wind-up windmills, tools */
const berryM = mat("#d8283a", 0.35, 0, { clearcoat: 0.8 }), basketM = mat("#c89a5a", 0.8);
function berryBasket() { const g = new THREE.Group(); const bk = mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.1, 16, 1, true), mat("#c89a5a", 0.8, 0, { side: THREE.DoubleSide })); bk.position.y = 0.05; g.add(bk); g.add(mesh(new THREE.CircleGeometry(0.1, 16).rotateX(-PI / 2), basketM, 0, 0.005, 0));
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.03 + 0.07 * hash(i * 3.1); g.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), berryM, Math.cos(a) * r, 0.09 + 0.02 * hash(i), Math.sin(a) * r)); }
  const hd = mesh(new THREE.TorusGeometry(0.12, 0.008, 6, 20, PI), basketM, 0, 0.1, 0); g.add(hd); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g; }
const BASK = [berryBasket(), berryBasket(), berryBasket()]; BASK.forEach((b, i) => { scene.add(b); });
const CARROTS = new THREE.Group(); for (let i = 0; i < 5; i++) { const c = mesh(new THREE.ConeGeometry(0.025, 0.16, 8), mat("#ff8a2a", 0.5)); c.rotation.z = PI / 2; c.position.set(0, 0.025, -0.08 + i * 0.04); CARROTS.add(c); const l = mesh(new THREE.ConeGeometry(0.02, 0.06, 5), mat("#4aa83a", 0.6)); l.rotation.z = PI / 2; l.position.set(0.1, 0.025, -0.08 + i * 0.04); CARROTS.add(l); }
scene.add(CARROTS); CARROTS.position.copy(onStall("pip", 0.4, 0.05)); CARROTS.rotation.y = MROT + PI;
const shellG = (() => { const g = new THREE.ConeGeometry(0.07, 0.04, 9, 1); g.scale(1, 1, 0.75); return g; })();
const shellM = ["#ff9a8a", "#ffd0a0", "#f6f0e0", "#ffb8d0", "#d8c0ff"].map((c) => mat(c, 0.3, 0, { clearcoat: 1, flatShading: true }));
const SHELLS9 = []; for (let i = 0; i < 9; i++) { const s = mesh(shellG, shellM[i % 5]); s.position.copy(onStall("klik", -0.45 + (i % 5) * 0.2 + 0.1 * Math.floor(i / 5), -0.12 + 0.2 * Math.floor(i / 5), 0.55)); s.rotation.set(0, i * 1.3, 0); s.castShadow = true; scene.add(s); SHELLS9.push(s); }
const RSHELL = mesh(shellG, mat("#ff4a3a", 0.3, 0, { clearcoat: 1, flatShading: true })); RSHELL.scale.setScalar(1.4); RSHELL.castShadow = true; scene.add(RSHELL);
const BSHELL = mesh(shellG, mat("#2a8aff", 0.3, 0, { clearcoat: 1, flatShading: true })); BSHELL.scale.setScalar(1.4); BSHELL.castShadow = true; scene.add(BSHELL);
function windToy() { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 6), wood9D, 0, 0.18, 0)); const hub = new THREE.Group(); hub.position.set(0, 0.36, 0.015); g.add(hub);
  ["#ff4a3a", "#ffd23a", "#3aa8ff", "#4ad86a"].forEach((c, i) => { const bl = mesh(new THREE.PlaneGeometry(0.06, 0.11).translate(0, 0.06, 0), mat(c, 0.5, 0, { side: THREE.DoubleSide })); bl.rotation.z = (i * PI) / 2; bl.rotation.y = 0.4; hub.add(bl); }); g.userData.hub = hub; g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g; }
const TOYS = [windToy(), windToy(), windToy()]; TOYS.forEach((w, i) => { scene.add(w); w.position.copy(onStall("lili", -0.4 + i * 0.4, -0.05 + 0.1 * (i % 2))); w.rotation.y = MROT + PI; });
const TOOLBOX = new THREE.Group(); TOOLBOX.add(mesh(new RoundedBoxGeometry(0.34, 0.14, 0.18, 2, 0.02), mat("#e03a2a", 0.4, 0.2), 0, 0.07, 0)); TOOLBOX.add(mesh(new THREE.TorusGeometry(0.06, 0.01, 6, 14, PI), mat("#333", 0.4, 0.6), 0, 0.14, 0));
scene.add(TOOLBOX); TOOLBOX.position.copy(onStall("bob", -0.3, 0)); TOOLBOX.rotation.y = MROT + PI + 0.2;
const GEARS = []; for (let i = 0; i < 3; i++) { const gr = mesh(new THREE.TorusGeometry(0.05 + 0.02 * i, 0.018, 6, 10), mat("#9aa0a6", 0.3, 0.9), 0, 0, 0); gr.rotation.x = -PI / 2; gr.position.copy(onStall("bob", 0.2 + i * 0.15, 0.1 - 0.1 * i, 0.55)); scene.add(gr); GEARS.push(gr); }
/* market sign on two posts, by the path */
const MSIGN = new THREE.Group(); MSIGN.position.copy(My(-2.0, -5.6)); MSIGN.rotation.y = MROT + PI + 0.5; scene.add(MSIGN);
for (const sx of [-1, 1]) MSIGN.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.7, 8), wood9D, sx * 0.7, 0.85, 0));
MSIGN.add(mesh(new THREE.PlaneGeometry(1.6, 0.42), new THREE.MeshStandardMaterial({ map: labelT("HAPPYHOP MARKET", "#ffe08a", "#c0502a", 512, 128, 64), side: THREE.DoubleSide, roughness: 0.6 }), 0, 1.45, 0.05)); MSIGN.traverse((o) => { if (o.isMesh) o.castShadow = true; });
/* bunting between the outer stalls */
const BUNT = new THREE.Group(); scene.add(BUNT); { const a0 = STALLS.lili.localToWorld(V(0.62, 1.55, -0.28)), a1 = STALLS.bob.localToWorld(V(-0.62, 1.55, -0.28)); const cols = ["#ff4a3a", "#ffd23a", "#3aa8ff", "#4ad86a", "#ff8ad0"];
  for (let i = 0; i <= 28; i++) { const u = i / 28; const p = lerpV(a0, a1, u); p.y -= 0.35 * Math.sin(u * PI); const f = mesh(new THREE.ConeGeometry(0.07, 0.14, 3), mat(cols[i % 5], 0.6, 0, { side: THREE.DoubleSide })); f.rotation.x = PI; f.scale.z = 0.15; f.position.copy(p).add(V(0, -0.07, 0)); f.rotation.y = MROT; BUNT.add(f); } }
/* bread: loaves, a cinnamon roll, Nana's cart with a wheel that pops off */
const breadM = mat("#c8803a", 0.55, 0, { clearcoat: 0.4 }), crustM = mat("#a8602a", 0.6);
const loafG = (() => { const g = new THREE.CapsuleGeometry(0.06, 0.12, 6, 12); g.rotateZ(PI / 2); g.scale(1, 0.8, 1); return g; })();
const LOAF = mesh(loafG, breadM); LOAF.castShadow = true; scene.add(LOAF);
const ROLL = new THREE.Group(); { const r = mesh(new THREE.TorusGeometry(0.035, 0.022, 8, 18), breadM); r.rotation.x = PI / 2; ROLL.add(r); const ic = mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 18), mat("#fff6e8", 0.4)); ic.rotation.x = PI / 2; ic.position.y = 0.016; ROLL.add(ic); } scene.add(ROLL);
const CART = new THREE.Group(); scene.add(CART); const CARTB = new THREE.Group(); CART.add(CARTB);
CARTB.add(mesh(new RoundedBoxGeometry(0.6, 0.2, 0.42, 2, 0.03), mat("#f0d0a0", 0.6), 0, 0.33, 0)); CARTB.add(mesh(new THREE.BoxGeometry(0.62, 0.04, 0.44), mat("#ff8ab0", 0.6), 0, 0.42, 0));
for (let i = 0; i < 5; i++) { const l = mesh(loafG, breadM); l.position.set(-0.18 + (i % 3) * 0.18, 0.47 + 0.05 * Math.floor(i / 3), -0.08 + 0.16 * (i % 2)); l.rotation.y = 0.3 * i; CARTB.add(l); }
const handle = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), wood9D, 0, 0.42, -0.42); handle.rotation.x = PI / 2 - 0.4; CARTB.add(handle);
const CWHEEL = []; for (const s of [-1, 1]) { const w = new THREE.Group(); const t = mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 20), wood9D); t.rotation.y = PI / 2; w.add(t); for (let k = 0; k < 4; k++) { const sp = mesh(new THREE.BoxGeometry(0.01, 0.24, 0.015), wood9D); sp.rotation.x = (k * PI) / 4; w.add(sp); } w.position.set(s * 0.33, 0.15, 0.02); CART.add(w); CWHEEL.push(w); }
CART.traverse((o) => { if (o.isMesh) o.castShadow = true; });
/* sailboat: white hull with a blue stripe, mast, cloth sail and a little flag */
const SB = new THREE.Group(); scene.add(SB); const SBH = new THREE.Group(); SB.add(SBH);
{ const hs = new THREE.Shape(); hs.moveTo(-1.7, 0.45); hs.quadraticCurveTo(-1.5, -0.3, 0, -0.38); hs.quadraticCurveTo(1.4, -0.32, 2.0, 0.55); hs.lineTo(-1.7, 0.45);
  const hg = new THREE.ExtrudeGeometry(hs, { depth: 1.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); hg.translate(0, 0, -0.6); SBH.add(mesh(hg, mat("#ffffff", 0.35, 0, { clearcoat: 0.9 })));
  const st = mesh(new THREE.BoxGeometry(3.7, 0.09, 1.38), mat("#2a6ae8", 0.4, 0, { clearcoat: 0.8 }), 0.12, 0.25, 0); SBH.add(st); SBH.add(mesh(new THREE.BoxGeometry(3.3, 0.05, 1.12), wood9, 0.1, 0.42, 0));
  const nmT = labelT("SUNNY", "#ffffff", "#2a6ae8", 256, 64, 44); const nm = mesh(new THREE.PlaneGeometry(0.8, 0.2), new THREE.MeshStandardMaterial({ map: nmT }), 0.9, 0.33, 0.69); SBH.add(nm); const nm2 = nm.clone(); nm2.rotation.y = PI; nm2.position.z = -0.69; SBH.add(nm2);
  SBH.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.8, 10), wood9D, 0.3, 1.8, 0)); SBH.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.7, 8).rotateZ(PI / 2), wood9D, -0.5, 0.75, 0)); }
const SAIL = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0, 16, 12).translate(0.8, 0, 0), mat("#fff4e0", 0.7, 0, { side: THREE.DoubleSide })); SAIL.position.set(-1.35, 1.8, 0.02); SAIL.castShadow = true; SBH.add(SAIL); WD.cloth(SAIL, "x0", 0.05, 3, 3); WD.cloths.push(SAIL);
const SFLAG = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.22, 12, 1).translate(-0.2, 0, 0), mat("#ffd23a", 0.6, 0, { side: THREE.DoubleSide })); SFLAG.position.set(0.3, 3.1, 0); SBH.add(SFLAG); WD.cloth(SFLAG, "x1", 0.06, 9, 4); WD.cloths.push(SFLAG);
SB.traverse((o) => { if (o.isMesh) o.castShadow = true; });
/* deck spots on the sailboat (local), used to stand characters on board */
const SBDECK = (x, z) => SB.localToWorld(V(x, 0.45, z));
