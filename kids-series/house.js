/* HappyHop house kit (EP3 upgrade, reused by every later episode that builds something).
   Everything is in metres; a wall is built in its own frame: x along the wall (0 = centre), y up from the floor, z = thickness (front face at +z).
   makeHouseKit(THREE, RoundedBoxGeometry) -> {
     M: materials, floor(w, d, n) -> {group, planks[]}, wall(w, h, holes, opt) -> Group, gable(w, h, peak, holes, opt) -> Group,
     roof(w, len, opt) -> Group, door(w, h, opt) -> Group (pivot on the hinge side, opens with rotation.y), win(w, h, opt) -> Group,
     roundWin(r) -> Group, chimney(h) -> Group, sign(drawFn) -> Group, vane() -> Group (userData.spin) }
   holes: [{ type: "door" | "win" | "round" | "crab", x, y, w, h }] (x = centre, y = bottom; round uses w as diameter). */
export function makeHouseKit(THREE, RoundedBoxGeometry) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const canvasTex = (w, h, draw, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (rep) t.repeat.set(rep[0], rep[1]); return t; };
  const bumpTex = (w, h, draw, rep) => { const t = canvasTex(w, h, draw, rep); t.colorSpace = THREE.NoColorSpace; return t; };
  const mat = (c, r, m = 0, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, metalness: m, ...o });
  const shade = (g) => g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  /* vertical board siding: 1 texture tile = 1 m, 6 boards, grain + nail heads + soft gaps; colour from the material */
  const boards = (base, n = 6) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const bw = w / n;
    for (let i = 0; i < n; i++) { const l = 0.9 + 0.2 * hash(i * 3.3); g.fillStyle = `rgba(${l > 1 ? "255,240,220" : "60,30,10"},${Math.abs(l - 1) * 0.9})`; g.fillRect(i * bw, 0, bw, h);
      for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(110,60,25,${0.12 + 0.15 * hash(i * 9 + k)})`; g.lineWidth = 1 + 1.5 * hash(k + i); const x = i * bw + bw * (0.15 + 0.7 * hash(i * 17 + k * 5)); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 4, h * 0.3, x - 4, h * 0.7, x + 2, h); g.stroke(); }
      g.fillStyle = "rgba(50,25,8,0.55)"; g.fillRect(i * bw - 1.5, 0, 3, h); g.fillStyle = "rgba(60,40,30,0.8)"; for (const y of [0.12, 0.88]) for (const x of [0.3, 0.7]) { g.beginPath(); g.arc(i * bw + x * bw, y * h, 2.6, 0, 7); g.fill(); } } };
  const boardBump = (n = 6) => (g, w, h) => { g.fillStyle = "#808080"; g.fillRect(0, 0, w, h); const bw = w / n; for (let i = 0; i < n; i++) { g.fillStyle = "#202020"; g.fillRect(i * bw - 2, 0, 4, h); for (let k = 0; k < 7; k++) { g.strokeStyle = `rgba(${hash(k + i) > 0.5 ? "160,160,160" : "90,90,90"},0.6)`; g.lineWidth = 1.5; const x = i * bw + bw * hash(i * 7 + k * 3); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 3, h); g.stroke(); } } };
  /* scalloped shingles, 1 tile = 1 m: rows of round-bottom tiles, each a little different */
  const shingles = (base, dark) => (g, w, h) => { g.fillStyle = dark; g.fillRect(0, 0, w, h); const rows = 6, cols = 6, rh = h / rows, cw = w / cols;
    for (let r = rows - 1; r >= 0; r--) for (let c = -1; c <= cols; c++) { const x = c * cw + (r % 2 ? cw / 2 : 0), y = r * rh; const l = 0.88 + 0.24 * hash(r * 31 + c * 7);
      const col = new THREE.Color(base).multiplyScalar(l); g.fillStyle = `#${col.getHexString()}`; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + cw - 2, y); g.lineTo(x + cw - 2, y + rh * 0.75); g.quadraticCurveTo(x + cw / 2, y + rh * 1.35, x + 2, y + rh * 0.75); g.closePath(); g.fill();
      g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 3; g.stroke(); g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x + 5, y + 3, cw - 10, 4); } };
  const shingleBump = (g, w, h) => { g.fillStyle = "#404040"; g.fillRect(0, 0, w, h); const rows = 6, cols = 6, rh = h / rows, cw = w / cols; for (let r = rows - 1; r >= 0; r--) for (let c = -1; c <= cols; c++) { const x = c * cw + (r % 2 ? cw / 2 : 0), y = r * rh; const gr = g.createLinearGradient(0, y, 0, y + rh * 1.2); gr.addColorStop(0, "#606060"); gr.addColorStop(1, "#d0d0d0"); g.fillStyle = gr; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + cw - 2, y); g.lineTo(x + cw - 2, y + rh * 0.75); g.quadraticCurveTo(x + cw / 2, y + rh * 1.35, x + 2, y + rh * 0.75); g.closePath(); g.fill(); } };
  const floorPl = (g, w, h) => { g.fillStyle = "#c8945a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(110,60,25,${0.15 + 0.2 * hash(i)})`; g.lineWidth = 1 + 2 * hash(i * 3); const y = hash(i * 7) * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 6 * Math.sin(i), w * 0.6, y - 6, w, y + 3); g.stroke(); } g.fillStyle = "#6a4a2a"; for (const x of [16, w - 16]) for (const y of [h * 0.3, h * 0.7]) { g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); } };
  const M = {
    wall: (base = "#e8b878") => mat("#ffffff", 0.78, 0, { map: canvasTex(384, 384, boards(base)), bumpMap: bumpTex(256, 256, boardBump()), bumpScale: 1.2, sheen: 0.25, sheenColor: new THREE.Color("#fff0d8") }),
    trim: (c = "#fff6e8") => mat(c, 0.55, 0, { clearcoat: 0.25 }),
    roof: (base = "#e2553a", dark = "#7a2a1a") => mat("#ffffff", 0.62, 0, { map: canvasTex(384, 384, shingles(base, dark)), bumpMap: bumpTex(256, 256, shingleBump), bumpScale: 2.0, clearcoat: 0.15 }),
    floor: mat("#ffffff", 0.7, 0, { map: canvasTex(256, 64, floorPl), sheen: 0.2 }),
    glass: mat("#cfeaff", 0.05, 0, { transmission: 0.0, transparent: true, opacity: 0.38, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6 }),
    stone: mat("#b9b2a6", 0.9, 0, { flatShading: true }),
    metal: mat("#9aa3ab", 0.3, 0.85),
    paint: (c) => mat(c, 0.45, 0, { clearcoat: 0.6, clearcoatRoughness: 0.2 }),
  };
  /* 2D outlines for holes */
  const crabPath = (p, x, y, w, h) => { // a door shaped like a crab: round body + two claw bumps on top
    const r = w / 2; p.moveTo(x - r, y); p.lineTo(x - r, y + h * 0.55); p.absarc(x - r * 0.62, y + h * 0.78, r * 0.42, PI * 1.05, PI * 0.05, true); p.absarc(x, y + h * 0.62, r * 0.38, PI, 0, true); p.absarc(x + r * 0.62, y + h * 0.78, r * 0.42, PI * 0.95, -PI * 0.05, true); p.lineTo(x + r, y + h * 0.55); p.lineTo(x + r, y); p.lineTo(x - r, y); };
  const holePath = (H) => { const p = new THREE.Path(); const { x, y, w, h } = H;
    if (H.type === "round") { p.absarc(x, y + w / 2, w / 2, 0, PI * 2, true); return p; }
    if (H.type === "crab") { crabPath(p, x, y, w, h); return p; }
    if (H.type === "door") { const r = w / 2; p.moveTo(x - r, y); p.lineTo(x + r, y); p.lineTo(x + r, y + h - r); p.absarc(x, y + h - r, r, 0, PI, false); p.lineTo(x - r, y); return p; }
    p.moveTo(x - w / 2, y); p.lineTo(x + w / 2, y); p.lineTo(x + w / 2, y + h); p.lineTo(x - w / 2, y + h); p.lineTo(x - w / 2, y); return p; };
  const extrude = (shape, depth, m) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 24 }); g.translate(0, 0, -depth / 2); return new THREE.Mesh(g, m); };
  /* trim around a hole: a tube following the outline (rounded, so it catches the light) */
  const holeTrim = (H, m, z) => { const pts = holePath(H).getSpacedPoints(64).map((q) => V(q.x, q.y, z)); const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, 0.03, 8, true); return new THREE.Mesh(g, m); };
  const T = 0.08;
  function addHoles(grp, shape, holes, trimM, opt) { const bits = grp.userData.winBits = grp.userData.winBits || []; for (const H of holes || []) { shape.holes.push(holePath(H)); if (opt.trim !== false) { grp.add(holeTrim(H, trimM, T / 2 + 0.01)); grp.add(holeTrim(H, trimM, -T / 2 - 0.01)); }
      if (H.type === "win") { const bar = (w, h, x, y) => { const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.05, 2, 0.012), trimM).translateX(x).translateY(y); grp.add(b); bits.push(b); }; bar(0.035, H.h, H.x, H.y + H.h / 2); bar(H.w, 0.035, H.x, H.y + H.h / 2);
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(H.w, H.h), M.glass); gl.position.set(H.x, H.y + H.h / 2, -0.005); grp.add(gl); bits.push(gl); grp.add(new THREE.Mesh(new RoundedBoxGeometry(H.w + 0.14, 0.05, 0.16, 2, 0.015), trimM).translateX(H.x).translateY(H.y - 0.03).translateZ(0.05)); }
      if (H.type === "round") { const gl = new THREE.Mesh(new THREE.CircleGeometry(H.w / 2, 32), M.glass); gl.position.set(H.x, H.y + H.w / 2, -0.005); grp.add(gl); for (const a of [0, PI / 2]) grp.add(new THREE.Mesh(new RoundedBoxGeometry(H.w, 0.03, 0.04, 2, 0.01), trimM).translateX(H.x).translateY(H.y + H.w / 2).rotateZ(a)); } } }
  function wall(w, h, holes = [], opt = {}) { const grp = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0);
    const trimM = opt.trimM || M.trim(); addHoles(grp, s, holes, trimM, opt); const m = extrude(s, T, opt.m || M.wall(opt.color)); grp.add(m); grp.userData.body = m;
    if (opt.corners !== false) for (const sx of [-1, 1]) grp.add(new THREE.Mesh(new RoundedBoxGeometry(0.1, h + 0.02, T + 0.05, 2, 0.02), trimM).translateX(sx * (w / 2 - 0.03)).translateY(h / 2));
    grp.add(new THREE.Mesh(new RoundedBoxGeometry(w + 0.04, 0.08, T + 0.05, 2, 0.02), trimM).translateY(h - 0.03)); shade(grp); return grp; }
  /* gable wall: rectangle h with a triangle on top up to h + peak */
  function gable(w, h, peak, holes = [], opt = {}) { const grp = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(0, h + peak); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0);
    const trimM = opt.trimM || M.trim(); addHoles(grp, s, holes, trimM, opt); const m = extrude(s, T, opt.m || M.wall(opt.color)); grp.add(m); grp.userData.body = m;
    for (const sx of [-1, 1]) grp.add(new THREE.Mesh(new RoundedBoxGeometry(0.1, h + 0.02, T + 0.05, 2, 0.02), trimM).translateX(sx * (w / 2 - 0.03)).translateY(h / 2)); shade(grp); return grp; }
  /* roof panel: w across (down the slope), len along the ridge; pivot at the ridge edge, slope goes to -y local along +x */
  function roof(w, len, opt = {}) { const grp = new THREE.Group(); const rm = opt.m || M.roof(opt.color, opt.dark); const tex = rm.map; tex.repeat.set(1, 1);
    const g = new RoundedBoxGeometry(w, 0.07, len, 2, 0.025); const uv = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getZ(i) + len / 2, w / 2 - P.getX(i)); // 1 m tiles, rows run along the ridge
    const m = new THREE.Mesh(g, rm); m.position.x = w / 2; grp.add(m); grp.add(new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.09, len + 0.02, 2, 0.02), opt.trimM || M.trim()).translateX(w - 0.01).translateY(-0.01)); shade(grp); return grp; }
  function door(w, h, opt = {}) { const grp = new THREE.Group(); const pivot = new THREE.Group(); grp.add(pivot); const s = new THREE.Shape(); if (opt.crab) crabPath(s, 0, 0, w - 0.02, h - 0.02); else { const r = (w - 0.02) / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, PI, false); s.lineTo(-r, 0); }
    const pm = opt.m || M.paint(opt.color || "#4aa0e0"); const dm = extrude(s, 0.05, pm); dm.position.x = w / 2; pivot.add(dm); grp.userData.mesh = dm; grp.userData.pivot = pivot;
    for (const y of [0.25, 0.65].map((k) => k * h)) pivot.add(new THREE.Mesh(new RoundedBoxGeometry(w * 0.75, 0.05, 0.07, 2, 0.015), opt.bandM || pm).translateX(w / 2).translateY(y));
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), mat("#ffd23a", 0.25, 0.6, { clearcoat: 1 })); knob.position.set(w * 0.85, h * 0.45, 0.06); pivot.add(knob); grp.position.x = -w / 2; shade(grp); return grp; }
  function chimney(h = 0.7) { const g = new THREE.Group(); g.add(new THREE.Mesh(new RoundedBoxGeometry(0.28, h, 0.28, 3, 0.03), M.stone).translateY(h / 2)); g.add(new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.08, 0.34, 2, 0.02), M.stone).translateY(h)); shade(g); return g; }
  function sign(draw, w = 0.7, h = 0.36) { const g = new THREE.Group(); const t = canvasTex(256, Math.round(256 * h / w), draw); g.add(new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.04, 2, 0.015), mat("#ffffff", 0.7, 0, { map: t }))); g.children[0].material.map.repeat.set(1, 1); shade(g); return g; }
  function vane() { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 8), M.metal).translateY(0.22)); const spin = new THREE.Group(); spin.position.y = 0.42; g.add(spin);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 3), M.paint("#ffc83a")); fin.rotation.z = -PI / 2; fin.position.x = 0.16; spin.add(fin); const tail = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.1, 0.01, 1, 0.004), M.paint("#ffc83a")); tail.position.x = -0.14; spin.add(tail); spin.add(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 6), M.metal).rotateZ(PI / 2));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), M.paint("#ffc83a")).translateY(0.46)); g.userData.spin = spin; shade(g); return g; }
  function floor(w, d, n = 8, opt = {}) { const grp = new THREE.Group(); const planks = []; const pw = w / n; for (let i = 0; i < n; i++) { const p = new THREE.Mesh(new RoundedBoxGeometry(pw - 0.012, 0.06, d, 2, 0.015), opt.m || M.floor); p.position.set(-w / 2 + pw * (i + 0.5), 0.03, 0); grp.add(p); planks.push(p); } shade(grp); return { group: grp, planks, pw }; }
  /* stone foundation: a box w x d whose top is at y = 0 and that reaches depth below (sunk into a slope) + stone texture */
  const stoneT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#8f877c"; g.fillRect(0, 0, w, h); for (let r = 0; r < 5; r++) for (let c = -1; c < 5; c++) { const x = c * 64 + (r % 2) * 32, y = r * 52; const l = 0.85 + 0.3 * hash(r * 7 + c); const col = new THREE.Color("#c4bcae").multiplyScalar(l); g.fillStyle = `#${col.getHexString()}`; g.beginPath(); g.roundRect(x + 3, y + 3, 58, 46, 12); g.fill(); g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(x + 10, y + 7, 40, 5); } }, [1, 1]);
  const stoneM = mat("#ffffff", 0.85, 0, { map: stoneT });
  function plinth(w, d, depth) { const g = new THREE.Group(); const b = new THREE.Mesh(new RoundedBoxGeometry(w, depth, d, 3, 0.05), stoneM); b.position.y = -depth / 2; const uv = b.geometry.attributes.uv, P = b.geometry.attributes.position, N = b.geometry.attributes.normal; for (let i = 0; i < P.count; i++) { const ax = Math.abs(N.getX(i)) > 0.5; uv.setXY(i, (ax ? P.getZ(i) : P.getX(i)) * 1.6, P.getY(i) * 1.6); } g.add(b); shade(g); return g; }
  function steps(w, n, rise, run) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new RoundedBoxGeometry(w - i * 0.06, rise * (n - i) + 0.4, run, 2, 0.04), stoneM); s.position.set(0, rise * (n - i) - (rise * (n - i) + 0.4) / 2, i * run + run / 2); g.add(s); } shade(g); return g; }
  /* hide grass / flowers / pebbles (instances) and small scenery objects inside a circle (keeps big things like terrain, sea, sky) */
  function clearArea(scene, c, r, keep = []) { const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
    scene.traverse((o) => { if (keep.includes(o)) return; if (o.isInstancedMesh) { let ch = false; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); p.setFromMatrixPosition(m4).applyMatrix4(o.matrixWorld); if (Math.hypot(p.x - c.x, p.z - c.z) < r) { o.setMatrixAt(i, zero); ch = true; } } if (ch) o.instanceMatrix.needsUpdate = true; } });
    for (const o of scene.children) { if (keep.includes(o) || o.isInstancedMesh || o.isLight) continue; const bb = new THREE.Box3().setFromObject(o); const sz = bb.getSize(new THREE.Vector3()); if (sz.x > 12 || sz.z > 12 || !isFinite(sz.x)) continue; const ctr = bb.getCenter(new THREE.Vector3()); if (Math.hypot(ctr.x - c.x, ctr.z - c.z) < r + Math.max(sz.x, sz.z) * 0.3) o.visible = false; } }
  const placeAt = (o, f) => { o.position.copy(f.p); o.rotation.copy(f.r); };
  return { M, wall, gable, roof, door, chimney, sign, vane, floor, canvasTex, mat, placeAt, plinth, steps, clearArea, stoneM };
}

/* a whole little house laid out from the kit. Local frame: x = width, z = depth (front at +z), y up from the floor top.
   Returns { group, parts: {name: Object3D}, final: {name: {p: Vector3, r: Euler}} } — every part sits at its final place; an episode can
   move parts elsewhere and back with K.placeAt(part, final). opt: { w, d, h, peak, wallColor, roofColor, roofDark, doorColor, crab } */
export function cottage(THREE, K, opt = {}) { const PI = Math.PI; const w = opt.w || 2.6, d = opt.d || 2.2, h = opt.h || 1.5, pk = opt.peak || 0.85, T = 0.08;
  const G = new THREE.Group(); const parts = {}, final = {}; const wallM = K.M.wall(opt.wallColor || "#e8b878"), trimM = K.M.trim(opt.trimColor);
  const put = (name, o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); G.add(o); parts[name] = o; final[name] = { p: o.position.clone(), r: o.rotation.clone() }; return o; };
  const fl = K.floor(w + 0.3, d + 0.3, 9); put("floor", fl.group, 0, -0.06, 0); parts.planks = fl.planks;
  const doorH = { type: opt.crab ? "crab" : "door", x: 0, y: 0.02, w: 0.78, h: 1.12 };
  put("front", K.gable(w, h, pk, opt.noDoor ? [] : [doorH], { m: wallM, trimM }), 0, 0, d / 2 - T / 2);
  put("back", K.gable(w, h, pk, [{ type: "round", x: 0, y: h + 0.05, w: 0.42 }], { m: wallM, trimM }), 0, 0, -d / 2 + T / 2, PI);
  put("left", K.wall(d - 2 * T, h, [{ type: "win", x: 0, y: 0.62, w: 0.62, h: 0.52 }], { m: wallM, trimM }), -w / 2 + T / 2, 0, 0, -PI / 2);
  put("right", K.wall(d - 2 * T, h, [{ type: "win", x: 0, y: 0.62, w: 0.62, h: 0.52 }], { m: wallM, trimM }), w / 2 - T / 2, 0, 0, PI / 2);
  const ang = Math.atan2(pk, w / 2), rw = Math.hypot(w / 2, pk) + 0.28, rl = d + 0.42; const rm = K.M.roof(opt.roofColor, opt.roofDark);
  put("roofR", K.roof(rw, rl, { m: rm, trimM }), 0, h + pk + 0.05, 0, 0, 0, -ang);
  put("roofL", K.roof(rw, rl, { m: rm, trimM }), 0, h + pk + 0.05, 0, PI, 0, -ang);
  put("ridge", new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, rl + 0.04, 14), trimM).rotateX(PI / 2), 0, h + pk + 0.07, 0);
  parts.ridge.castShadow = true;
  put("door", K.door(0.74, 1.08, { crab: opt.crab, color: opt.doorColor || "#4aa0e0" }), -0.37, 0.03, d / 2 + 0.005);
  put("chimney", K.chimney(0.75), w * 0.24, h + pk * 0.35, -d * 0.22);
  put("vane", K.vane(), 0, h + pk + 0.1, d / 2 - 0.15);
  return { group: G, parts, final, dims: { w, d, h, pk, ang } };
}
