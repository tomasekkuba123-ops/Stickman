/* snow.js — reusable winter kit for HappyHop.
   const SN = makeSnow(THREE, scene, { ground, center, radius, skip: [objects that must stay snow-free, e.g. the characters] })
   SN.cover(k)                 snow on every upward-facing surface (shader patch on standard materials), k 0..1
   SN.hideGrass(center, r)     hides grass / flower instances under the snow blanket
   SN.flakes(n, box)           falling snowflakes around box {c, w, h, d}; SN.fall(k) sets how hard it snows
   SN.ball(r)                  a lumpy snowball mesh (radius r), SN.snowman(o) → { g, parts, set(k) }
   SN.angel(pos, ry)           a snow-angel imprint decal → set(k) presses it in
   SN.update(t)                once per frame */
export function makeSnow(THREE, scene, opt = {}) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI; const ground = opt.ground || (() => 0);
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const U = { uSnow: { value: 0 } }; const skip = new Set();
  (opt.skip || []).forEach((o) => o.traverse((c) => { if (c.material) [].concat(c.material).forEach((m) => skip.add(m)); }));
  const patch = (m) => { if (m.userData.snowy || skip.has(m) || m.transparent || !(m.isMeshStandardMaterial)) return; m.userData.snowy = true; const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); sh.uniforms.uSnow = U.uSnow;
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSnowN; varying vec3 vSnowP;").replace("#include <defaultnormal_vertex>", "#include <defaultnormal_vertex>\nvSnowN = normalize((vec4(transformedNormal, 0.0) * viewMatrix).xyz);")
        .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvSnowP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      if (!sh.vertexShader.includes("vSnowP = ")) sh.vertexShader = sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvSnowP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uSnow; varying vec3 vSnowN; varying vec3 vSnowP;")
        .replace("#include <color_fragment>", `#include <color_fragment>
  { float n = sin(vSnowP.x * 7.1 + sin(vSnowP.z * 5.3)) * 0.5 + sin(vSnowP.z * 9.7 + vSnowP.x * 2.1) * 0.5;
    float k = smoothstep(0.35, 0.75, vSnowN.y + n * 0.08) * uSnow; vec3 sc = mix(vec3(0.86, 0.9, 0.97), vec3(1.0, 0.99, 0.97), 0.5 + 0.5 * n);
    diffuseColor.rgb = mix(diffuseColor.rgb, sc, k); }`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.9, smoothstep(0.35, 0.75, vSnowN.y) * uSnow);"); };
    m.customProgramCacheKey = () => "snow1"; m.needsUpdate = true; };
  const M4 = new THREE.Matrix4(), P3 = V(), Q = new THREE.Quaternion(), S3 = V();
  const snowM = new THREE.MeshStandardMaterial({ color: "#f6f8ff", roughness: 0.85 }); snowM.userData.snowy = true;
  const lump = (r, seed = 1) => { const g = new THREE.IcosahedronGeometry(r, 4); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { P3.fromBufferAttribute(p, i); const n = P3.clone().normalize();
      const d = 1 + 0.035 * Math.sin(n.x * 9 + seed) * Math.sin(n.y * 7 + seed * 2) + 0.02 * Math.sin(n.z * 13 + seed * 3); P3.copy(n).multiplyScalar(r * d); p.setXYZ(i, P3.x, P3.y, P3.z); } g.computeVertexNormals(); return g; };
  const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
  /* falling flakes */
  let FL = null, flk = [], box = null, fallK = 1;
  const flakeT = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,0.8)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
  const angelT = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = "rgba(120,140,190,0.55)";
    g.beginPath(); g.ellipse(128, 70, 30, 30, 0, 0, PI * 2); g.fill(); g.beginPath(); g.ellipse(128, 150, 38, 60, 0, 0, PI * 2); g.fill();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 30, 120); g.quadraticCurveTo(128 + s * 120, 60, 128 + s * 110, 150); g.quadraticCurveTo(128 + s * 80, 150, 128 + s * 34, 150); g.fill(); g.beginPath(); g.moveTo(128 + s * 20, 190); g.lineTo(128 + s * 70, 250); g.lineTo(128 + s * 6, 250); g.fill(); }
    const t = new THREE.CanvasTexture(c); return t; })();
  const angels = [];
  const api = {
    snowM, lump,
    cover(k) { U.uSnow.value = k; },
    patchAll() { scene.traverse((o) => { if (o.material) [].concat(o.material).forEach(patch); }); },
    hideGrass(c, r, keep = () => false) { scene.updateMatrixWorld(true); scene.traverse((o) => { if (!o.isInstancedMesh || o.userData.snowOwn || keep(o)) return; let ch = false;
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M4); P3.setFromMatrixPosition(M4).applyMatrix4(o.matrixWorld); const dx = P3.x - c.x, dz = P3.z - c.z;
          if (dx * dx + dz * dz < r * r) { const sc = V(); M4.decompose(P3, Q, sc); const hgt = sc.y; if (o.geometry.boundingSphere == null) o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius * hgt < 0.5) { M4.compose(P3, Q, sc.setScalar(0)); o.setMatrixAt(i, M4); ch = true; } } }
        if (ch) o.instanceMatrix.needsUpdate = true; }); },
    flakes(n, b) { box = b; const g = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      for (let i = 0; i < n; i++) flk.push({ x: (hash(i) - 0.5) * b.w, y: hash(i + 0.3) * b.h, z: (hash(i + 0.7) - 0.5) * b.d, v: 0.35 + 0.35 * hash(i + 0.9), ph: hash(i + 0.11) * 6.28, s: 0.6 + 0.8 * hash(i + 0.5) });
      FL = new THREE.Points(g, new THREE.PointsMaterial({ map: flakeT, size: 0.05, transparent: true, depthWrite: false, opacity: 0.95, sizeAttenuation: true, color: "#ffffff" })); FL.frustumCulled = false; FL.userData.snowOwn = true; scene.add(FL); return FL; },
    fall(k) { fallK = k; },
    ball(r, seed = 1) { return mesh(lump(r, seed), snowM); },
    snowman(o = {}) { const g = new THREE.Group(); const R = o.r || [0.36, 0.27, 0.19]; const parts = {}; let y = 0;
      parts.base = mesh(lump(R[0], 1), snowM); y = R[0] * 0.92; parts.base.position.y = y; g.add(parts.base);
      parts.mid = mesh(lump(R[1], 2), snowM); y += R[0] * 0.78 + R[1] * 0.8; parts.mid.position.y = y; g.add(parts.mid); parts.midTop = y + R[1] * 0.85;
      parts.head = new THREE.Group(); const hb = mesh(lump(R[2], 3), snowM); parts.head.add(hb); parts.head.position.y = parts.midTop + R[2] * 0.85; g.add(parts.head); parts.headR = R[2];
      const stoneM = new THREE.MeshStandardMaterial({ color: "#2a2a30", roughness: 0.6 }); stoneM.userData.snowy = true;
      parts.eyes = [-1, 1].map((s) => { const e = mesh(new THREE.SphereGeometry(0.028, 12, 10), stoneM); e.position.set(s * 0.07, 0.05, R[2] * 0.93); parts.head.add(e); return e; });
      const carM = new THREE.MeshStandardMaterial({ color: "#ff8a2a", roughness: 0.5 }); carM.userData.snowy = true;
      parts.nose = mesh(new THREE.ConeGeometry(0.03, 0.16, 12).rotateX(PI / 2).translate(0, 0, 0.08), carM); parts.nose.position.set(0, -0.005, R[2] * 0.92); parts.head.add(parts.nose);
      parts.smile = [-2, -1, 0, 1, 2].map((i) => { const s = mesh(new THREE.SphereGeometry(0.016, 8, 6), stoneM); const a = i * 0.3; s.position.set(Math.sin(a) * 0.09, -0.07 + (1 - Math.cos(a)) * 0.09, R[2] * 0.9); parts.head.add(s); return s; });
      const btnM = new THREE.MeshStandardMaterial({ color: "#2a8ad8", roughness: 0.4, metalness: 0.2 }); btnM.userData.snowy = true;
      parts.buttons = [0, 1, 2].map((i) => { const b = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.015, 14).rotateX(PI / 2), btnM); const a = 0.55 - i * 0.45; b.position.set(0, parts.mid.position.y + Math.sin(a) * R[1], Math.cos(a) * R[1] * 0.98); b.rotation.x = -a; g.add(b); return b; });
      const scM = new THREE.MeshStandardMaterial({ color: "#e83a5a", roughness: 0.85 }); scM.userData.snowy = true;
      parts.scarf = new THREE.Group(); parts.scarf.add(mesh(new THREE.TorusGeometry(R[2] * 0.95, 0.035, 8, 24).rotateX(PI / 2), scM)); const tl = mesh(new THREE.BoxGeometry(0.06, 0.2, 0.02), scM); tl.position.set(0.08, -0.1, R[2] * 0.9); tl.rotation.z = 0.2; parts.scarf.add(tl);
      parts.scarf.position.y = parts.midTop + 0.01; g.add(parts.scarf);
      const sticks = new THREE.MeshStandardMaterial({ color: "#6a4224", roughness: 0.9 }); sticks.userData.snowy = true;
      parts.arms = [-1, 1].map((s) => { const a = new THREE.Group(); const st = mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.4, 6).translate(0, 0.2, 0), sticks); a.add(st); const f = mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.1, 5).translate(0, 0.05, 0), sticks); f.position.y = 0.32; f.rotation.z = s * 0.6; a.add(f);
        a.position.set(s * R[1] * 0.9, parts.mid.position.y + 0.05, 0); a.rotation.z = -s * 1.0; g.add(a); return a; });
      scene.add(g); return { g, parts }; },
    angel(pos, ry = 0, size = 0.9) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: angelT, transparent: true, depthWrite: false, opacity: 0, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
      m.rotation.set(-PI / 2, 0, ry); m.position.copy(pos); m.position.y = ground(pos.x, pos.z) + 0.012; m.userData.snowOwn = true; scene.add(m); const a = { m, set(k) { m.material.opacity = k; m.visible = k > 0.01; } }; angels.push(a); return a; },
    update(t) { if (!FL) return; const p = FL.geometry.attributes.position; const n = flk.length; const on = Math.round(n * fallK);
      for (let i = 0; i < n; i++) { const f = flk[i]; let y = (f.y - t * f.v) % box.h; if (y < 0) y += box.h; if (i >= on) { p.setXYZ(i, 0, -99, 0); continue; }
        p.setXYZ(i, box.c.x + f.x + Math.sin(t * 0.8 + f.ph) * 0.15, box.c.y + y, box.c.z + f.z + Math.cos(t * 0.6 + f.ph) * 0.15); }
      p.needsUpdate = true; FL.visible = on > 0; } };
  return api;
}
