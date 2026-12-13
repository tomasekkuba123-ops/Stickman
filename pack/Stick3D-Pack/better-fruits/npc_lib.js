/* ================= npc_lib: Fruit PD blueberry cop (from EP12) ================= */
function makeCop() {
  const G = new THREE.Group(), body = new THREE.Group(); G.add(body);
  const navy = fabric("#1c2450"), skin = mat("#3a4ab8", { roughness: 0.35, clearcoat: 0.6 });
  const tor = mesh(rbox(0.75, 0.8, 0.5, 0.18), navy); tor.position.y = 0.95; body.add(tor);
  const badge = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 6), mat("#e8b23a", { metalness: 0.9, roughness: 0.3 })); badge.rotation.x = PI / 2; badge.position.set(0.18, 1.15, 0.26); body.add(badge);
  const head = new THREE.Group(); head.position.y = 1.72; body.add(head);
  const hs = mesh(new THREE.SphereGeometry(0.42, 32, 24), skin); head.add(hs);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; const c = mesh(new THREE.ConeGeometry(0.05, 0.08, 6), mat("#2a3480")); c.position.set(C(a) * 0.08, 0.42, S(a) * 0.08); head.add(c); }
  const cap = mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.2, 24), mat("#141a3a", { roughness: 0.5 })); cap.position.y = 0.36; cap.rotation.x = -0.12; head.add(cap);
  const visor = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 24, 1, false, -PI / 2, PI), mat("#0a0a14", { roughness: 0.2, clearcoat: 1 })); visor.position.set(0, 0.28, 0.16); visor.rotation.x = 0.15; head.add(visor);
  const cb = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 6), mat("#e8b23a", { metalness: 0.9 })); cb.rotation.x = PI / 2; cb.position.set(0, 0.38, 0.33); head.add(cb);
  const eyeM = mat("#ffffff", { roughness: 0.2 }), pupM = mat("#0a0a0a");
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.085, 16, 12), eyeM); e.position.set(s * 0.14, 0.08, 0.36); head.add(e); const p = mesh(new THREE.SphereGeometry(0.04, 10, 8), pupM); p.position.set(s * 0.14, 0.08, 0.44); head.add(p); const br = mesh(rbox(0.14, 0.03, 0.03, 0.01), mat("#0a0a20")); br.position.set(s * 0.14, 0.2, 0.39); br.rotation.z = s * 0.25; head.add(br); }
  const mus = mesh(new THREE.CapsuleGeometry(0.04, 0.2, 4, 8), mat("#1a1018")); mus.rotation.z = PI / 2; mus.position.set(0, -0.08, 0.4); head.add(mus);
  const mouth = mesh(new THREE.SphereGeometry(0.06, 12, 8), mat("#1a0510")); mouth.position.set(0, -0.17, 0.38); mouth.scale.set(1.3, 0.2, 0.5); head.add(mouth);
  const armR = new THREE.Group(); armR.position.set(0.42, 1.25, 0); body.add(armR);
  const ua = mesh(new THREE.CapsuleGeometry(0.1, 0.5, 4, 8), navy); ua.position.y = -0.3; armR.add(ua);
  const hand = mesh(new THREE.SphereGeometry(0.1, 12, 10), skin); hand.position.y = -0.62; armR.add(hand);
  const armL = new THREE.Group(); armL.position.set(-0.42, 1.25, 0); body.add(armL); const ua2 = ua.clone(); armL.add(ua2); const h2 = hand.clone(); armL.add(h2);
  G.userData = { head, mouth, armR, armL };
  return G;
}
/* ---------- EP29: ice-pop security guard (cold: invisible on thermal) ---------- */
function makePopGuard() {
  const G = new THREE.Group(), body = new THREE.Group(); G.add(body);
  const iceT = canvasTex(256, 512, (g, w, h) => { const bands = ["#ff5a8a", "#ffffff", "#5ab8ff"]; for (let i = 0; i < 3; i++) { g.fillStyle = bands[i]; g.fillRect(0, (i * h) / 3, w, h / 3 + 2); } for (let i = 0; i < 300; i++) { g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(hash(i) * w, hash(i * 3) * h, 2, 6); } });
  const ice = mat("#ffffff", { map: iceT, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.2 });
  const pop = mesh(rbox(0.8, 1.6, 0.42, 0.36), ice); pop.position.y = 1.55; body.add(pop);
  const bite = mesh(new THREE.SphereGeometry(0.14, 12, 10), mat("#ffffff", { roughness: 0.4 })); bite.position.set(0.36, 2.28, 0.0); bite.scale.set(1, 0.8, 1.8); body.add(bite);
  const wood = mat("#d8b07a", { roughness: 0.8 });
  for (const s of [-1, 1]) { const st = mesh(rbox(0.12, 0.8, 0.06, 0.03), wood); st.position.set(s * 0.16, 0.38, 0); body.add(st); const sh = mesh(rbox(0.2, 0.08, 0.28, 0.04), mat("#141418", { roughness: 0.4 })); sh.position.set(s * 0.16, 0.04, 0.05); body.add(sh); }
  const head = new THREE.Group(); head.position.y = 1.95; body.add(head);
  const cap = mesh(new THREE.CylinderGeometry(0.36, 0.33, 0.18, 24), mat("#141a3a", { roughness: 0.5 })); cap.position.y = 0.42; head.add(cap);
  const visor = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 24, 1, false, -PI / 2, PI), mat("#0a0a14", { roughness: 0.2 })); visor.position.set(0, 0.35, 0.14); head.add(visor);
  const eyeM = mat("#ffffff", { roughness: 0.2 }), pupM = mat("#0a0a0a");
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.08, 16, 12), eyeM); e.position.set(s * 0.15, 0.08, 0.2); head.add(e); const p = mesh(new THREE.SphereGeometry(0.038, 10, 8), pupM); p.position.set(s * 0.15, 0.08, 0.275); head.add(p); const br = mesh(rbox(0.14, 0.03, 0.03, 0.01), mat("#1a2a5a")); br.position.set(s * 0.15, 0.2, 0.23); br.rotation.z = -s * 0.2; head.add(br); }
  const mouth = mesh(new THREE.SphereGeometry(0.07, 12, 8), mat("#3a0a20")); mouth.position.set(0, -0.12, 0.21); mouth.scale.set(1.4, 0.35, 0.5); head.add(mouth);
  const badge = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 6), mat("#e8b23a", { metalness: 0.9, roughness: 0.3 })); badge.rotation.x = PI / 2; badge.position.set(-0.2, 1.25, 0.22); body.add(badge);
  const armR = new THREE.Group(); armR.position.set(0.42, 1.35, 0); body.add(armR);
  const ua = mesh(new THREE.CapsuleGeometry(0.07, 0.45, 4, 8), ice); ua.position.y = -0.28; armR.add(ua);
  const torch = mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.28, 12), mat("#222")); torch.rotation.x = PI / 2; torch.position.set(0, -0.56, 0.12); armR.add(torch);
  const armL = new THREE.Group(); armL.position.set(-0.42, 1.35, 0); body.add(armL); const ua2 = ua.clone(); armL.add(ua2);
  G.userData = { head, mouth, armR, armL, torch };
  return G;
}

/* EP36: Mrs. Plum, the night librarian. makeLibrarian() -> Group with userData {head, mouth, armR, armL, body}; ~2.2 m, faces +z. */
function makeLibrarian() {
  const G = new THREE.Group(), body = new THREE.Group(); G.add(body);
  const plumM = mat("#6a2a7a", { roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const knitT = canvasTex(128, 128, (g, w) => { g.fillStyle = "#3f7a4a"; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = 3; for (let x = 0; x < w; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 5, w); g.stroke(); } });
  const cardi = mat("#ffffff", { map: knitT, roughness: 0.95 });
  const torso = mesh(new THREE.CylinderGeometry(0.42, 0.55, 1.0, 20), cardi, true); torso.position.y = 0.95; body.add(torso);
  const skirt = mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.45, 20), mat("#4a3a5a", { roughness: 0.9 })); skirt.position.y = 0.42; body.add(skirt);
  for (const s of [-1, 1]) { const l = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 8), mat("#6a2a7a")); l.position.set(s * 0.2, 0.12, 0); body.add(l); const sh = mesh(new THREE.BoxGeometry(0.16, 0.08, 0.26), mat("#2a1a1a")); sh.position.set(s * 0.2, 0.03, 0.04); body.add(sh); }
  const head = new THREE.Group(); head.position.y = 1.78; body.add(head);
  const hm = mesh(new THREE.SphereGeometry(0.45, 32, 24), plumM, true); hm.scale.set(1, 1.08, 0.95); head.add(hm);
  const bloom = mesh(new THREE.SphereGeometry(0.452, 32, 24), new THREE.MeshPhysicalMaterial({ color: "#c8b0d8", transparent: true, opacity: 0.18, roughness: 0.9 })); bloom.scale.copy(hm.scale); head.add(bloom);
  const bun = mesh(new THREE.SphereGeometry(0.2, 16, 12), mat("#cfcfd6", { roughness: 0.9 })); bun.position.set(0, 0.5, -0.08); head.add(bun);
  const stem = mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.16, 6), mat("#5a3a1a")); stem.position.set(0, 0.68, -0.08); head.add(stem);
  const eyeM = mat("#ffffff", { roughness: 0.2 }), pupM = mat("#0a0a0a"), rimM = mat("#c8a040", { metalness: 0.9, roughness: 0.3 });
  const lids = [];
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.085, 16, 12), eyeM); e.position.set(s * 0.15, 0.08, 0.38); head.add(e); const p = mesh(new THREE.SphereGeometry(0.04, 10, 8), pupM); p.position.set(s * 0.15, 0.08, 0.46); head.add(p);
    const gl = mesh(new THREE.TorusGeometry(0.11, 0.015, 8, 24), rimM); gl.position.set(s * 0.15, 0.08, 0.46); head.add(gl);
    const lid = mesh(new THREE.SphereGeometry(0.09, 16, 12, 0, PI * 2, 0, PI / 2), plumM); lid.position.copy(e.position); lid.rotation.x = -0.2; head.add(lid); lids.push(lid); }
  const bridge = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.08, 6), rimM); bridge.rotation.z = PI / 2; bridge.position.set(0, 0.1, 0.47); head.add(bridge);
  const mouth = mesh(new THREE.SphereGeometry(0.06, 12, 8), mat("#2a0a1a")); mouth.position.set(0, -0.17, 0.41); mouth.scale.set(1.3, 0.3, 0.5); head.add(mouth);
  const arm = (s) => { const a = new THREE.Group(); a.position.set(s * 0.46, 1.35, 0); body.add(a); const u = mesh(new THREE.CapsuleGeometry(0.08, 0.5, 4, 8), cardi); u.position.y = -0.3; a.add(u); const h = mesh(new THREE.SphereGeometry(0.08, 10, 8), plumM); h.position.y = -0.62; a.add(h); return a; };
  const armR = arm(1), armL = arm(-1);
  G.userData = { head, mouth, armR, armL, body, lids };
  return G;
}

/* EP45: fruit reporters for crowds. makeReporter(kind, i) -> Group (faces +z, ~1.7 m) with userData {head, armR, armL, mic, cam, flash, mouth, press}.
   kind: "orange" | "grape" | "apple" | "lemon" | "kiwi" | "plum"; armR holds a microphone or a camera (with a flash plane you light up). */
function makeReporter(kind = "orange", i = 0) {
  const COL = { orange: "#ff8a1a", grape: "#7a3ac8", apple: "#4ac84a", lemon: "#ffe13a", kiwi: "#8a6a3a", plum: "#5a2a6a" }[kind] || "#ff8a1a";
  const G = new THREE.Group(), body = new THREE.Group(); G.add(body);
  const skin = mat(COL, { roughness: 0.45, clearcoat: 0.6 });
  const coat = mat(["#3a4a6a", "#6a4a3a", "#2a2a33", "#5a6a4a"][i % 4], { roughness: 0.7 });
  const torso = mesh(rbox(0.62, 0.7, 0.4, 0.16), coat, true); torso.position.y = 0.85; body.add(torso);
  for (const s of [-1, 1]) { const lg = mesh(new THREE.CapsuleGeometry(0.08, 0.36, 4, 8), mat("#22222a")); lg.position.set(s * 0.15, 0.3, 0); body.add(lg); const sh = mesh(rbox(0.18, 0.08, 0.28, 0.04), mat("#141418")); sh.position.set(s * 0.15, 0.04, 0.05); body.add(sh); }
  const head = new THREE.Group(); head.position.y = 1.5; body.add(head);
  const hg = kind === "lemon" ? new THREE.SphereGeometry(0.36, 24, 18) : new THREE.SphereGeometry(0.4, 24, 18);
  const hm = mesh(hg, skin, true); if (kind === "lemon") hm.scale.set(1, 0.85, 0.85); if (kind === "grape") hm.scale.set(0.9, 1.08, 0.9); head.add(hm);
  if (kind === "orange" || kind === "apple") { const st = mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.14, 6), mat("#5a3a1a")); st.position.y = 0.42; head.add(st); const lf = mesh(new THREE.SphereGeometry(0.1, 8, 6), mat("#3a9a3a")); lf.scale.set(1, 0.3, 0.5); lf.position.set(0.08, 0.45, 0); head.add(lf); }
  const eyeM = mat("#ffffff", { roughness: 0.2 }), pupM = mat("#0a0a0a");
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.085, 14, 10), eyeM); e.position.set(s * 0.14, 0.06, 0.33); head.add(e); const p = mesh(new THREE.SphereGeometry(0.04, 10, 8), pupM); p.position.set(s * 0.14, 0.06, 0.41); head.add(p); }
  const mouth = mesh(new THREE.SphereGeometry(0.07, 12, 8), mat("#3a0a20")); mouth.position.set(0, -0.14, 0.36); mouth.scale.set(1.3, 0.5, 0.5); head.add(mouth);
  const press = mesh(new THREE.PlaneGeometry(0.22, 0.14), new THREE.MeshBasicMaterial({ map: canvasTex(110, 70, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#c0303a"; g.font = "900 30px Inter"; g.textAlign = "center"; g.fillText("PRESS", w / 2, 46); }) }));
  press.position.set(-0.16, 1.0, 0.205); body.add(press);
  const mkArm = (s) => { const a = new THREE.Group(); a.position.set(s * 0.38, 1.12, 0); body.add(a); const u = mesh(new THREE.CapsuleGeometry(0.07, 0.42, 4, 8), coat); u.position.y = -0.26; a.add(u); const hnd = mesh(new THREE.SphereGeometry(0.08, 10, 8), skin); hnd.position.y = -0.54; a.add(hnd); return a; };
  const armR = mkArm(1), armL = mkArm(-1);
  const mic = new THREE.Group(); mic.position.set(0, -0.6, 0.1); armR.add(mic);
  { const hnd = mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.3, 10), mat("#202024", { metalness: 0.5, roughness: 0.4 })); hnd.rotation.x = PI / 2; hnd.position.z = 0.1; mic.add(hnd); const ball = mesh(new THREE.SphereGeometry(0.07, 12, 10), mat("#555560", { metalness: 0.6, roughness: 0.5 })); ball.position.z = 0.28; mic.add(ball); const flag = mesh(rbox(0.12, 0.1, 0.1, 0.02), mat(["#e11d2e", "#2a6ad8", "#ffd23a", "#2a8a4a"][i % 4])); flag.position.z = 0.17; mic.add(flag); }
  const cam = new THREE.Group(); cam.position.set(0, -0.58, 0.14); armR.add(cam);
  { const b = mesh(rbox(0.26, 0.18, 0.14, 0.03), mat("#1a1a1e", { roughness: 0.4 })); cam.add(b); const l = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 14), mat("#0a0a0c", { roughness: 0.2, metalness: 0.5 })); l.rotation.x = PI / 2; l.position.z = 0.12; cam.add(l); }
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.08), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false, transparent: true, opacity: 0 })); flash.position.set(0, 0.13, 0.08); cam.add(flash);
  G.userData = { head, armR, armL, mic, cam, flash, mouth, press, body };
  return G;
}

/* EP52: big security robot with a hinged chest hatch and a cockpit inside (fits Officer Pop, 2.5 m). Treads, dome head with a
   scanning red visor + scan cone, antenna light, two arms with claws. userData: head, visor, scan, armL, armR, hatch (rotate .y to open),
   cockpit (group to put a pilot in), setEye(colour, k), setScan(on, sweep). */
function makeRobotGuard() {
  const G = new THREE.Group();
  const shell = new THREE.MeshPhysicalMaterial({ color: "#d8dde6", metalness: 0.5, roughness: 0.35, clearcoat: 0.6 });
  const dark = mat("#2a2e38", { roughness: 0.5, metalness: 0.4 }), yel = mat("#ffc21a", { roughness: 0.5 });
  // treads
  for (const s of [-1, 1]) { const tr = mesh(rbox(0.5, 0.5, 1.5, 0.2), dark, true); tr.position.set(s * 0.65, 0.25, 0); G.add(tr); for (let i = 0; i < 3; i++) { const w = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.52, 14), mat("#555a66", { metalness: 0.7, roughness: 0.4 })); w.rotation.z = PI / 2; w.position.set(s * 0.65, 0.25, -0.45 + i * 0.45); G.add(w); } }
  // body shell: back + sides + roof + floor (open front, closed by the hatch)
  const B = new THREE.Group(); B.position.y = 0.5; G.add(B);
  const bw = 1.7, bh = 2.75, bd = 1.25;
  const part = (w, h, d, x, y, z, m = shell) => { const p = mesh(rbox(w, h, d, 0.06), m, true); p.position.set(x, y, z); B.add(p); return p; };
  part(bw, bh, 0.12, 0, bh / 2, -bd / 2); part(0.12, bh, bd, -bw / 2, bh / 2, 0); part(0.12, bh, bd, bw / 2, bh / 2, 0); part(bw, 0.14, bd, 0, bh, 0); part(bw, 0.12, bd, 0, 0.06, 0);
  part(bw + 0.1, 0.12, 0.2, 0, 0.9, -bd / 2 - 0.02, yel);
  const cockpit = new THREE.Group(); B.add(cockpit); cockpit.position.set(0, 0.12, -0.05);
  { const pan = mesh(new THREE.BoxGeometry(1.3, 0.5, 0.06), dark); pan.position.set(0, 1.4, -0.5); cockpit.add(pan); for (let i = 0; i < 8; i++) { const l = mesh(new THREE.BoxGeometry(0.08, 0.06, 0.02), new THREE.MeshBasicMaterial({ color: ["#ff3a3a", "#3aff6a", "#ffd23a", "#3ab0ff"][i % 4] })); l.position.set(-0.5 + i * 0.14, 1.45, -0.46); cockpit.add(l); } }
  // hatch: hinged on the robot's right edge (x = +bw/2), opens outward
  const hatch = new THREE.Group(); hatch.position.set(bw / 2, 0, bd / 2); B.add(hatch);
  const hp = mesh(rbox(bw, bh, 0.12, 0.06), shell, true); hp.position.set(-bw / 2, bh / 2, 0); hatch.add(hp);
  const plT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#1a1e28"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffc21a"; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = "#ffc21a"; g.font = "900 54px Inter"; g.textAlign = "center"; g.fillText("SECURITY", w / 2, 110); g.font = "900 40px Inter"; g.fillText("UNIT 9", w / 2, 170); });
  const plate = mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({ map: plT, roughness: 0.5 })); plate.position.set(-bw / 2, bh * 0.6, 0.065); hatch.add(plate);
  for (let i = 0; i < 6; i++) { const r = mesh(new THREE.SphereGeometry(0.035, 8, 6), dark); r.position.set(-bw / 2 + (i % 2 ? 0.7 : -0.7), 0.3 + Math.floor(i / 2) * 1.05, 0.07); hatch.add(r); }
  // head
  const head = new THREE.Group(); head.position.y = 0.5 + bh + 0.08; G.add(head);
  const dome = mesh(new THREE.SphereGeometry(0.62, 28, 18, 0, PI * 2, 0, PI / 2), shell, true); dome.scale.set(1.15, 0.9, 1); head.add(dome);
  const neckR = mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.12, 28), dark); head.add(neckR);
  const visorM = new THREE.MeshBasicMaterial({ color: "#ff2a2a", toneMapped: false });
  const visor = mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.16, 28, 1, true, -0.9, 1.8), visorM); visor.position.y = 0.25; visor.scale.set(1.12, 1, 1.0); head.add(visor);
  const ant = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), dark); ant.position.set(0.3, 0.75, 0); head.add(ant);
  const antL = mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: "#ff3a3a", toneMapped: false })); antL.position.set(0.3, 1.02, 0); head.add(antL);
  const scanM = new THREE.MeshBasicMaterial({ color: "#ff3a3a", transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const scan = new THREE.Mesh(new THREE.ConeGeometry(1.2, 5, 24, 1, true), scanM); scan.rotation.x = PI / 2; scan.position.set(0, 0.25, 2.6); scan.rotation.z = 0; const scanG = new THREE.Group(); scanG.add(scan); head.add(scanG);
  // arms: shoulder group -> upper -> elbow group -> fore + claw
  const mkArm = (s) => { const sh = new THREE.Group(); sh.position.set(s * (bw / 2 + 0.18), 0.5 + bh - 0.45, 0); G.add(sh);
    const ball = mesh(new THREE.SphereGeometry(0.22, 14, 10), dark); sh.add(ball);
    const up = mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.0, 12), shell, true); up.position.y = -0.55; sh.add(up);
    const el = new THREE.Group(); el.position.y = -1.1; sh.add(el); el.add(mesh(new THREE.SphereGeometry(0.16, 12, 8), dark));
    const fo = mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.9, 12), shell, true); fo.position.y = -0.5; el.add(fo);
    const claw = new THREE.Group(); claw.position.y = -1.0; el.add(claw); for (const c of [-1, 1]) { const f = mesh(rbox(0.07, 0.3, 0.12, 0.03), yel); f.position.set(c * 0.08, -0.12, 0); f.rotation.z = c * 0.25; claw.add(f); }
    return { sh, el, claw }; };
  const armL = mkArm(-1), armR = mkArm(1);
  const setEye = (col, k = 1) => { visorM.color.set(col).multiplyScalar(k); antL.material.color.set(col).multiplyScalar(k); scanM.color.set(col); };
  const setScan = (on, sweep = 0) => { scan.visible = on; scanG.rotation.y = sweep; };
  G.userData = { head, visor, scan, scanG, armL, armR, hatch, cockpit, body: B, setEye, setScan, antL };
  return G;
}
