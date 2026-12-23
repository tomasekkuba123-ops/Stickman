/* HappyHop Friends — new cast (from the Bob/Klik/Lili Blender pack + a matching Pip), hung on the joints of the old rigs, so every episode keeps
   its story, poses, props and cameras. Data: cast/NAME.json + .bin, written by bob-klik-lili/export_cast.py.
   dress(root, key, opts): key bob | klik | lili | pip; opts.tint(name, r, g, b, x, y, z) -> [r,g,b] recolours, opts.noGear hides hat / belt / sash. */
import * as THREE from "three";
const base = new URL("./cast/", import.meta.url);
const DATA = Object.fromEntries(await Promise.all(["bob", "klik", "lili", "pip"].map(async (k) => [k, { j: await (await fetch(new URL(k + ".json", base))).json(), b: await (await fetch(new URL(k + ".bin", base))).arrayBuffer() }])));
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const mk = (c, r, m, cc, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, metalness: m, clearcoat: cc, clearcoatRoughness: 0.15, ...o });
const arr = (b, d) => { const s = new Int16Array(b, d.o * 2, d.n), f = new Float32Array(d.n), k = d.s / 32767; for (let i = 0; i < d.n; i++) f[i] = s[i] * k; return f; };
const at = (P, path) => { const [a, sub] = path.split("."); let g; const m = a.match(/^legs([LR])(\d)$/); if (m) g = P.legs.find((l) => l.userData.s === (m[1] === "L" ? 1 : -1) && l.userData.i === +m[2]); else g = { hat: P.hatShell, gog: P.gogFrame }[a] || P[a]; return sub ? g.userData[sub] : g; };

/* small procedural surface detail: object-space noise bump (soft fur strands / wet skin) so close-ups do not look like plastic */
/* m.userData.dust.value 0..1 = flour on the fur (the page sets it) */
function detail(m, kind) { const dust = m.userData.dust = { value: 0 }; m.onBeforeCompile = (s) => { s.uniforms.uDust = dust;
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vObj;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;");
  s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vObj; uniform float uDust;
float h31(vec3 p){ p = fract(p * vec3(127.1, 311.7, 74.7)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
float det(vec3 p){ return ${kind === "fur" ? "n3(p * vec3(330.0, 70.0, 330.0) + n3(p * 30.0) * 3.0) * 0.7 + n3(p * vec3(700.0, 160.0, 700.0)) * 0.3" : "n3(p * 150.0) * 0.6 + n3(p * 60.0) * 0.4"}; }`)
    .replace("#include <color_fragment>", `#include <color_fragment>\nfloat dv = det(vObj); diffuseColor.rgb *= ${kind === "fur" ? "0.80 + 0.36 * dv" : kind === "plain" ? "1.0" : "0.95 + 0.1 * dv"}; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.88, 0.85) * (0.85 + 0.2 * dv), uDust * (0.75 + 0.5 * n3(vObj * 25.0)));`)
    .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n{ float amt = ${kind === "fur" ? "0.0011" : kind === "plain" ? "0.0" : "0.0006"}; vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); float hx = dFdx(dv) * amt, hy = dFdy(dv) * amt; vec3 R1 = cross(sy, normal), R2 = cross(normal, sx); float dt = dot(sx, R1); vec3 gr = sign(dt) * (hx * R1 + hy * R2); normal = normalize(abs(dt) * normal - gr); }`); };
  m.customProgramCacheKey = () => "det-" + kind; return m; }
const MATS = new Map();
function material(p, key) { const id = p.mat + key; if (MATS.has(id)) return MATS.get(id); const fur = /Fur/.test(p.mat), skin = /FrogSkin/.test(p.mat), shell = /CrabShell/.test(p.mat);
  const m = mk(p.col ? "#ffffff" : new THREE.Color().setRGB(...p.color), p.rough, p.metal ? 0.85 : 0, p.coat, p.col ? { vertexColors: true } : {});
  if (fur) { m.sheen = 0.7; m.sheenRoughness = 0.5; m.sheenColor = new THREE.Color("#ffe6c8"); detail(m, "fur"); } if (skin) { m.sheen = 0.3; m.sheenColor = new THREE.Color("#d8ffb0"); m.clearcoat = 0.6; detail(m, "skin"); } if (shell) { m.clearcoat = 0.9; m.roughness = 0.28; m.envMapIntensity = 1.2; }
  if (/Helmet|Glove/.test(p.mat)) { m.color.set("#e8c070"); if (!p.col) m.color.set("#f0b400"); m.envMapIntensity = 0.8; m.clearcoat = 0.6; }
  if (p.col && !m.userData.dust) detail(m, "plain");
  if (/Tooth/.test(p.mat)) m.color.set("#fbf8ee"); if (/^Leather$|Backpack/.test(p.mat)) detail(m, "skin"); MATS.set(id, m); return m; }

/* ---------- eyes of the new design: ball + curved iris / pupil caps + glint, two lids with a lash line ---------- */
const capGeo = (r, a) => { const g = new THREE.SphereGeometry(r, 36, 14, 0, PI * 2, 0, a); g.rotateX(PI / 2); return g; };
function eye2(parent, name, c, r, o) { const e = new THREE.Group(); e.name = name; e.position.set(...c); e.rotation.y = o.yaw || 0; parent.add(e); const add = (g, geo, m, sh = false) => { const q = new THREE.Mesh(geo, m); q.castShadow = sh; q.receiveShadow = true; g.add(q); return q; };
  add(e, new THREE.SphereGeometry(r, 36, 26), o.white, true); const aim = new THREE.Group(); e.add(aim); const u = { aim, r, v2: true, side: o.side, a: { pu: o.pa, ir: o.ia } };
  if (o.iris) u.ir = add(aim, capGeo(r * 1.012, o.ia), o.iris); u.pu = add(aim, capGeo(r * 1.026, o.pa), o.pupil);
  const gl = (x, y, k, op = 1) => { const q = add(aim, new THREE.SphereGeometry(r * k, 14, 10), op < 1 ? o.soft : o.shine); q.position.set(x * r, y * r, Math.sqrt(1.04 - x * x - y * y) * r); q.scale.z = 0.35; q.lookAt(e.localToWorld(new THREE.Vector3())); q.rotation.set(-Math.asin(y), Math.asin(x), 0); return q; };
  u.sh0 = gl(-0.24 * 1, 0.3, 0.15); u.sh1 = gl(0.22, -0.24, 0.075);
  const lid = (k, up) => { const g = new THREE.Group(); e.add(g); add(g, new THREE.SphereGeometry(r * k, 36, 14, 0, PI * 2, up ? 0 : PI / 2, PI / 2), o.lid); if (up) { const l = add(g, new THREE.TorusGeometry(r * k, r * 0.03, 6, 30, PI), o.lash); l.rotation.x = PI / 2; } return g; };
  u.lidU = lid(1.075, true); u.lidL = lid(1.055, false); e.userData = u; return e; }
/* a wider / smaller pupil stays a true cap on the ball (scaling the mesh would cut through the white of the eye) */
const capScale = (m, a, k) => { const g = m.geometry, a2 = Math.asin(Math.min(0.97, Math.sin(a) * k)); g.userData.p0 ||= { p: g.attributes.position.array.slice(), a: a }; if (Math.abs(g.userData.p0.a - a2) < 1e-4) return; g.userData.p0.a = a2; const q = g.userData.p0.p, o = g.attributes.position.array, n = g.attributes.normal.array;
  for (let i = 0; i < q.length; i += 3) { const x = q[i], y = q[i + 1], z = q[i + 2], h = Math.hypot(x, y), r = Math.hypot(h, z), t = Math.atan2(h, z) * a2 / a, sn = Math.sin(t), c = h > 1e-9 ? sn / h : 0; n[i] = x * c; n[i + 1] = y * c; n[i + 2] = Math.cos(t); o[i] = n[i] * r; o[i + 1] = n[i + 1] * r; o[i + 2] = n[i + 2] * r; } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
export function setEye2(e, f) { const u = e.userData; const open = clamp(f.open ?? 1), happy = clamp(f.happy ?? 0), ang = clamp(f.angry ?? 0), wide = clamp(f.wide ?? 0); const sq = clamp((1 - open) * 1.0);
  let U = lerp(-1.42, 0.44, sq) + 0.42 * ang * open, L = lerp(lerp(1.42, 0.05, happy * 0.85), 0.44, sq); const wk = clamp(u.side > 0 ? f.winkL || 0 : f.winkR || 0); U = lerp(U, 0.44, wk); L = lerp(L, 0.44, wk); if (U > L) U = L;
  u.lidU.rotation.set(U, 0, 0); u.lidL.rotation.set(L, 0, 0); u.lidU.visible = U > -1.3; u.lidL.visible = L < 1.3; u.lidU.rotation.z = (f.lidTilt || 0) * 0.8 - u.side * 0.28 * ang;
  const lk = f.look || [0, 0]; u.aim.rotation.set(-lk[1] * 0.42, lk[0] * 0.55, 0); const pk = clamp(f.pupil ?? 1, 0.5, 1.45), sp = clamp(f.sparkle ?? 0); capScale(u.pu, u.a.pu, pk, u.r * 1.026); if (u.ir) capScale(u.ir, u.a.ir, 1 + (pk - 1) * 0.3, u.r * 1.012);
  const gs = 1 + 0.6 * sp; u.sh0.scale.set(gs, gs, 0.35); u.sh1.scale.set(gs, gs, 0.35); e.scale.setScalar(1 + 0.07 * wide); }

/* joints of the new bodies (metres, in the old group tree) + the arm pose the meshes were modelled in */
const JOINT = {
  bob: (P) => { for (const a of [P.armL, P.armR]) { const s = a.userData.s; a.position.set(s * 0.175, 0.025, 0.0); a.userData.paw.position.y = -0.17; } P.hat.position.set(0, 0.073, -0.015); return () => { for (const a of [P.armL, P.armR]) a.rotation.set(-0.12, 0, a.userData.s * 0.72); }; },
  pip: (P) => { for (const a of [P.armL, P.armR]) { const s = a.userData.s; a.position.set(s * 0.135, 0.045, 0.05); a.userData.paw.position.y = -0.115; } return () => { for (const a of [P.armL, P.armR]) a.rotation.set(-0.15, 0, a.userData.s * 0.45); }; },
  lili: (P) => { for (const a of [P.armL, P.armR]) { a.position.set(a.userData.s * 0.125, 0.09, -0.01); a.userData.fo.position.y = -0.172; a.userData.hand.position.y = -0.141; } for (const l of [P.legL, P.legR]) l.position.x = l.userData.s * 0.12;
    return () => { for (const a of [P.armL, P.armR]) { const s = a.userData.s; a.rotation.set(0, 0, s * 0.62); a.userData.fo.rotation.set(-0.25, 0, -s * 0.14); } }; },
  klik: (P) => { for (const a of [P.clawL, P.clawR]) { const s = a.userData.s; a.position.set(s * 0.17, 0.01, 0.01); a.userData.fo.position.y = 0.083; } P.claw.position.y = 0.079; P.glove.position.y = 0.079; P.stalkL.position.set(0.056, 0.1, 0.06); P.stalkR.position.set(-0.056, 0.1, 0.06);
    for (const l of P.legs) { const { s, i } = l.userData; l.position.set(s * 0.13, -0.12, [0.096, 0, -0.096][i]); l.userData.kn.position.y = [0.043, 0.102, 0.084][i]; }
    return () => { for (const a of [P.clawL, P.clawR]) { const s = a.userData.s; a.rotation.set(0, 0, 0); a.userData.up.rotation.z = -s * 1.29; a.userData.fo.rotation.z = s * 0.75; } P.claw.rotation.z = 0; P.glove.rotation.z = 0; P.stalkL.rotation.set(0, 0, 0); P.stalkR.rotation.set(0, 0, 0); }; } };
const LID = { bob: "#c4803a", klik: "#de3424", lili: "#74b432", pip: "#e8d2aa", nana: "#e6dcd0", blu: "#1f7fd0" };
const std = (hex, r = 0.15, o = {}) => mk(hex, r, 0, 1, o);

export function dress(root, key, opts = {}) {
  const { j, b } = DATA[key], rig = root.userData.rig, P = rig.P, look = opts.look || key; const keep = opts.keep || (() => false);
  root.traverse((o) => { if (o.isMesh && !keep(o)) o.visible = false; }); const dead = []; root.traverse((o) => { if (o.isMesh && !keep(o)) dead.push(o); }); dead.forEach((o) => o.parent && o.parent.remove(o));
  const bindPose = JOINT[key](P); rig.pose({}); rig.secondaryReset?.(); bindPose(); const pos0 = root.position.clone(), rot0 = root.rotation.clone(), sc0 = root.scale.clone(); root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.scale.set(1, 1, 1); P.body.scale.set(1, 1, 1); root.updateMatrixWorld(true);
  const bones = j.bones.map((n) => at(P, n)), inv = bones.map((g) => g.matrixWorld.clone().invert()); const parts = {}, teeth = []; let body = null;
  for (const p of j.parts) { if (opts.noGear && (p.tag === "gear" || p.tag === "hat")) continue;
    const g = new THREE.BufferGeometry(), pos = arr(b, p.pos); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(arr(b, p.nor), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b.slice(p.idx.o * 2, p.idx.o * 2 + p.idx.n * 4)), 1));
    if (p.col) { const c = arr(b, p.col); if (opts.tint) for (let i = 0; i < p.count; i++) { const q = opts.tint(p.name, c[i * 3], c[i * 3 + 1], c[i * 3 + 2], pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); c[i * 3] = q[0]; c[i * 3 + 1] = q[1]; c[i * 3 + 2] = q[2]; } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); }
    const m = material(p, look); if (!p.target || p.morph) {
      g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(p.si ? Uint16Array.from(arr(b, p.si), Math.round) : new Uint16Array(p.count * 4).fill(j.bones.indexOf("body")), 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(p.sw ? arr(b, p.sw) : new Float32Array(p.count * 4).fill(0.25), 4));
      if (p.morph) { g.morphAttributes.position = p.morph.map((d) => new THREE.BufferAttribute(arr(b, d), 3)); g.morphTargetsRelative = true;
        const idx = g.index.array; g.morphAttributes.normal = p.morph.map((d, k) => { const h = new THREE.BufferGeometry(), a = pos.slice(), dd = g.morphAttributes.position[k].array; for (let i = 0; i < a.length; i++) a[i] += dd[i]; h.setAttribute("position", new THREE.BufferAttribute(a, 3)); h.setIndex(new THREE.BufferAttribute(idx, 1)); h.computeVertexNormals(); const n = h.attributes.normal.array, n0 = g.attributes.normal.array, out = new Float32Array(n.length);
          for (let i = 0; i < n.length; i += 3) { if (Math.abs(dd[i]) + Math.abs(dd[i + 1]) + Math.abs(dd[i + 2]) > 2e-4) { out[i] = n[i] - n0[i]; out[i + 1] = n[i + 1] - n0[i + 1]; out[i + 2] = n[i + 2] - n0[i + 2]; } } return new THREE.BufferAttribute(out, 3); }); }
      const o = new THREE.SkinnedMesh(g, m); o.name = p.name; o.bindMode = "attached"; root.add(o); o.updateMatrixWorld(true); o.bind(new THREE.Skeleton(bones, inv.map((x) => x.clone())), new THREE.Matrix4()); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; if (p.morph) { body = o; parts.mouth = p.mouth; } parts[p.name] = o;
    } else { const tg = at(P, p.target); g.applyMatrix4(tg.matrixWorld.clone().invert()); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); const o = new THREE.Mesh(g, m); o.name = p.name; o.castShadow = o.receiveShadow = true; if (/teeth|tongue/.test(p.tag)) { g.translate(-c.x, -c.y, -c.z); o.position.copy(c); o.userData.c = c.clone(); o.userData.tag = p.tag; teeth.push(o); o.castShadow = false; } tg.add(o); parts[p.name] = o; } }
  /* eyes, brows, blush */
  const white = std(key === "lili" ? "#f8c428" : "#f6f6f2", 0.12), pupil = std("#0c0a0a", 0.06), shine = new THREE.MeshBasicMaterial({ color: "#ffffff" }), lid = mk(LID[look], 0.5, 0, key === "bob" || key === "pip" ? 0.05 : 0.45); const lash = mk(new THREE.Color(LID[look]).multiplyScalar(0.3), 0.6, 0, 0);
  const iris = key === "bob" ? std(look === "nana" ? "#7a4a2a" : "#6a3818", 0.12) : key === "pip" ? std("#4a2a14", 0.12) : null; const E = { bob: [0.046, 0.86, 0.6, 0.1], klik: [0.059, 0, 0.52, 0], lili: [0.09, 0, 0.42, -0.08], pip: [0.047, 0.95, 0.72, 0.16] }[key];
  const eyes = key === "pip" ? [-1, 1].map((s) => ({ s, c: [s * 0.062, 0.462, 0.142] })) : j.eyes; const hw = new THREE.Vector3();
  for (const { s, c } of eyes) { const par = key === "klik" ? (s > 0 ? P.stalkL : P.stalkR) : P.head; hw.set(...c); par.worldToLocal(hw); const e = eye2(par, s > 0 ? "LeftEye2" : "RightEye2", hw.toArray(), E[0], { white, iris, pupil, shine, soft: shine, lid, lash, ia: E[1], pa: E[2], yaw: s * E[3], side: s }); if (s > 0) P.eyeL = e; else P.eyeR = e;
    if (key === "klik") par.userData.eye = e; const bz = { bob: [0.047, 0.05, 0.034, 0.01], klik: [0.073, 0.03, 0.05, 0.011], lili: [0.115, 0.075, 0.07, 0.013], pip: [0.058, 0.022, 0.034, 0.0085] }[key];
    const bg = new THREE.Group(); bg.position.set(hw.x, hw.y + bz[0], hw.z + bz[1]); const bm = new THREE.Mesh(new THREE.CapsuleGeometry(bz[3], bz[2], 6, 14), mk(new THREE.Color(LID[look]).multiplyScalar(0.42), 0.65, 0, 0.1)); bm.rotation.z = PI / 2; bm.castShadow = true; bg.add(bm); par.add(bg); bg.userData = { y0: bg.position.y, side: s }; if (key === "bob" && look === "bob") bg.position.y = bg.userData.y0 -= 0.004; if (s > 0) P.browL = bg; else P.browR = bg; }
  P.blush = []; const BL = { bob: [0.165, 0.505, 0.158, 0.6], pip: [0.105, 0.4, 0.158, 0.5], lili: [0.215, 0.775, 0.115, 0.95], klik: [0.135, 0.29, 0.128, 0.75] }[key]; for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.028, 20, 14), new THREE.MeshStandardMaterial({ color: "#ff8f98", roughness: 0.7, transparent: true, opacity: 0, depthWrite: false })); const par = key === "klik" ? P.body : P.head; hw.set(s * BL[0], BL[1], BL[2]); par.worldToLocal(hw); m.position.copy(hw); m.scale.set(1.3, 0.8, 0.35); m.rotation.y = s * BL[3]; m.userData.base = key === "bob" || key === "pip" ? 0.35 : 0; par.add(m); P.blush.push(m); }
  /* mouth: k = open; morphs close / frown / oo; wide = the oo morph backwards */
  P.mouth = null; const M = parts.mouth, H = (M.top - M.bot) * 0.01, prevFace = rig.face; const kp = opts.teethOut ?? (key === "bob");
  const smUp = { klik: 0.55, pip: 0.3, lili: 0.25, bob: 0.12 }[key]; const mouth = (f) => { const sm = f.smile ?? 1, op = clamp(f.mouthOpen ?? 0), o = clamp(f.oo || 0), wd = f.mouthWid ?? 0; const open = clamp(op * 1.25 + 0.32 * o + 0.18 * clamp((sm - 0.9) * 10) * clamp((wd + 0.1) * 2)); const cl = 1 - open; const w = body.morphTargetInfluences; w[0] = cl; w[1] = clamp((0.75 - sm) * 0.85, 0, 1.3) - (sm > 0.3 ? smUp * clamp((sm - 0.3) / 0.5) : 0); w[2] = clamp(0.95 * o - 0.28 * wd, -0.25, 1);
    const xs = 1 - 0.42 * w[2]; for (const q of teeth) { const c = q.userData.c, tg = q.userData.tag, tk = Math.min(1, cl * 2.5); q.position.copy(c); q.position.x *= xs; q.scale.set(Math.min(1, xs), 1, 1);
      if (tg === "tongue") { q.position.z -= 0.06 * tk + (key === "pip" ? 0.022 : 0); q.position.y += 0.02 * tk; q.visible = cl < 0.55; } else if (tg === "teethL") { q.position.y += (H * (1 - Math.pow(c.x / (M.w * 0.01), 2)) - 0.02) * cl; q.position.z -= 0.028 * cl; q.visible = cl < 0.8; } else if (kp) { q.position.z += 0.011 * cl; q.position.y += 0.004 * cl; } else { q.position.z -= 0.026 * cl; q.position.y += 0.004 * cl; q.visible = cl < 0.85; } } };
  rig.face = (f = {}) => { const { eyeL, eyeR } = P; P.eyeL = P.eyeR = null; prevFace(f); P.eyeL = eyeL; P.eyeR = eyeR; setEye2(eyeL, f); setEye2(eyeR, f); mouth(f); };
  if (key !== "klik" && key !== "lili") { const r = key === "bob" ? 0.5 : 0.4, r0 = rig.armRest; rig.restZ = r; rig.info.restZ = r; }
  /* crabs: a raised claw stops beside the eyes instead of crossing the face */
  if (key === "klik") for (const c of [P.clawL, P.clawR]) { const sd = c.userData.s; c.updateMatrix = function () { const z = this.rotation.z, k = z * sd; if (k > 0.12) { this.rotation.z = sd * (0.12 + 0.3 * (1 - Math.exp(-(k - 0.12) / 0.6))); THREE.Object3D.prototype.updateMatrix.call(this); this.rotation.z = z; } else THREE.Object3D.prototype.updateMatrix.call(this); }; 
    c.userData.up.updateMatrix = function () { const z = this.rotation.z, k = z * sd; if (k > -0.95) { this.rotation.z = sd * (-0.95 + 0.3 * (1 - Math.exp(-(k + 0.95) / 0.3))); THREE.Object3D.prototype.updateMatrix.call(this); this.rotation.z = z; } else THREE.Object3D.prototype.updateMatrix.call(this); }; }
  /* the PLONK gag: the page's plonk(t) sets hat.userData.spin: two turns that slow down */
  /* + the helmet never leans over the eyes while he runs; what it does cover (brows, eyes, nose) is hidden instead of poking through */
  if (key === "bob" && !opts.noGear) { const shell = P.hatShell, m = new THREE.Matrix4(), v = new THREE.Vector3(), y0 = P.hat.position.y; const under = (o, d) => { v.copy(o.position).applyMatrix4(m); o.visible = v.y < d; };
    P.hat.updateMatrix = function () { const y = this.rotation.y; this.rotation.y = y + (this.userData.spin || 0); const k = clamp((y0 - this.position.y) / 0.06); this.scale.set(1 + 0.08 * k, 1, 1 + 0.12 * k); THREE.Object3D.prototype.updateMatrix.call(this); this.rotation.y = y;
      if (shell.rotation.x > 0) shell.rotation.x = 0.04 * (1 - Math.exp(-shell.rotation.x / 0.1)); if (shell.position.y < 0) shell.position.y = Math.max(shell.position.y * 0.25, -0.006); shell.updateMatrix(); if (this.parent !== P.head) return; m.multiplyMatrices(this.matrix, shell.matrix).invert(); const c = opts.cover || [0.03, 0.03, 0.02]; for (const b of [P.browL, P.browR]) under(b, c[0]); for (const e of [P.eyeL, P.eyeR]) under(e, c[1]); under(parts.Bob_nose, c[2]); }; }
  root.position.copy(pos0); root.rotation.copy(rot0); root.scale.copy(sc0); P.claw && (P.claw.rotation.z = 0); rig.cast = { parts, body, teeth }; rig.pose({}); rig.face({}); root.updateMatrixWorld(true); return root;
}
