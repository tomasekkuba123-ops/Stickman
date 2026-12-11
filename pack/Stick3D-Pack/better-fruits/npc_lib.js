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
