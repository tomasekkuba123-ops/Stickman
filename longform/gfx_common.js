/* Better Fruits, shared picture effects for every long episode (split out of gfx_v3.js; nothing here knows about a particular set).
   GFX = makeGFX({ floors: [{ x, y, z, w, d, lo, hi }], feet: [chars], blobs: [{ o, r, op }] }) after the set and the cast exist.
     floors  polished floor planes in world space; lo..hi = reflection from above .. at a grazing angle
     feet    characters that get soft contact shadows under both feet and the body; blobs = other objects that need one
   Per frame: GFX.look(name or {..}, mix) sets lights, exposure, bloom and colours from LOOKS; GFX.update({ mirror: 0..1 }) places shadows. */
import { Reflector } from "three/addons/objects/Reflector.js";
/* the light moods. key/fill/hemi/env/rim = intensities; colours; expo = exposure; the dark ones keep a bright blue rim so faces read on a phone */
const LOOKS = {
  warm: { key: 1.35, keyC: "#ffe9cc", fill: 0.42, fillC: "#8fb4ff", hemi: 0.3, env: 0.3, rimA: 95, rimAC: "#ffd9a0", rimB: 95, rimBC: "#7fb4ff", expo: 0.95, bT: 2.3, bS: 0.26, bR: 0.5, sat: 1.12, con: 1.07, lift: [0, 0.003, 0.012], gain: [1.015, 1, 0.985], mir: 1, lamp: 1, moon: 1, dawn: 0 },
  night: { key: 0.95, keyC: "#ffdcb4", fill: 0.4, fillC: "#6f96ff", hemi: 0.24, env: 0.22, rimA: 80, rimAC: "#ffc98a", rimB: 130, rimBC: "#6fa4ff", expo: 0.95, bT: 2.1, bS: 0.3, bR: 0.55, sat: 1.1, con: 1.08, lift: [0, 0.004, 0.018], gain: [1, 1, 1.01], mir: 0.95, lamp: 0.6, moon: 1.2, dawn: 0 },
  dark: { key: 1.5, keyC: "#7fa6ff", fill: 0.4, fillC: "#5a7cff", hemi: 0.34, env: 0.17, rimA: 95, rimAC: "#8ab4ff", rimB: 130, rimBC: "#a8ccff", expo: 1.12, bT: 2.0, bS: 0.32, bR: 0.6, sat: 1.0, con: 1.04, lift: [0.004, 0.012, 0.035], gain: [0.96, 1.0, 1.08], mir: 0.8, lamp: 0, moon: 1.8, dawn: 0 },
  dawn: { key: 2.1, keyC: "#ffb870", fill: 0.45, fillC: "#9fb4ff", hemi: 0.34, env: 0.3, rimA: 45, rimAC: "#ff9a5a", rimB: 45, rimBC: "#ffd09a", expo: 0.92, bT: 2.6, bS: 0.26, bR: 0.6, sat: 1.14, con: 1.05, lift: [0.006, 0.002, 0.01], gain: [1.04, 1.0, 0.95], mir: 1, lamp: 0.5, moon: 0, dawn: 1 },
};
const lookMix = (a, b, k) => { const A = LOOKS[a] || a, B = LOOKS[b] || b, r = {}; for (const n in A) r[n] = typeof A[n] === "number" ? lerp(A[n], B[n], k) : Array.isArray(A[n]) ? A[n].map((x, i) => lerp(x, B[n][i], k)) : "#" + new THREE.Color(A[n]).lerp(new THREE.Color(B[n]), k).getHexString(); return r; };
/* captions: clear gaps between words, a soft dark band behind them, wraps to two rows */
window.karaG = (t, v, text, y, size, col, o = {}) => { if (!v) return; const g = octx, w = out.width, s = SCALE, t0 = v.t0, dur = v.env.length / 30, hold = o.hold ?? 0.45; if (t < t0 || t > t0 + dur + hold) return;
    const words = text.split(" "), L = words.map((x) => Math.max(2, x.length)), tot = L.reduce((a, b) => a + b, 0), st = []; let acc = 0; for (const l of L) { st.push(t0 + dur * 0.92 * acc / tot); acc += l; } const fade = 1 - seg(t, t0 + dur + hold - 0.15, t0 + dur + hold);
    g.save(); g.font = `italic 900 ${size * s}px Inter`; g.textBaseline = "middle"; g.textAlign = "center"; g.lineJoin = "round"; const sp = size * 0.46 * s, ww = words.map((x) => g.measureText(x).width), rows = [[]]; let rw = 0; ww.forEach((q, i) => { if (rw && rw + sp + q > w * 0.86) { rows.push([]); rw = 0; } rows[rows.length - 1].push(i); rw += (rw ? sp : 0) + q; }); const rowW = rows.map((R_) => R_.reduce((a, i) => a + ww[i], 0) + sp * (R_.length - 1)), tw = Math.max(...rowW), lh = size * 1.12 * s, top_ = y * s - (rows.length - 1) * lh; let cur = -1; st.forEach((a, i) => { if (t >= a) cur = i; });
    { const bw = Math.min(w * 1.1, tw + size * 5 * s), bh = size * (2.0 + 1.1 * rows.length) * s; g.save(); g.translate(w / 2, (top_ + y * s) / 2); g.scale(bw / bh, 1); const r = g.createRadialGradient(0, 0, 0, 0, 0, bh / 2); r.addColorStop(0, `rgba(6,9,20,${0.42 * fade * seg(t, t0, t0 + 0.15)})`); r.addColorStop(0.55, `rgba(6,9,20,${0.26 * fade * seg(t, t0, t0 + 0.15)})`); r.addColorStop(1, "rgba(6,9,20,0)"); g.fillStyle = r; g.fillRect(-bh / 2, -bh / 2, bh, bh); g.restore(); }
    rows.forEach((R_, ri) => { let x = w / 2 - rowW[ri] / 2; const ry = top_ + ri * lh; R_.forEach((i) => { const wd = words[i], dt = t - st[i], cx = x + ww[i] / 2; x += ww[i] + sp; if (dt < 0) return; const k = Math.min(1, dt / 0.1), now = i === cur && t < t0 + dur, big = Math.min((1 + 0.3 * Math.exp(-dt * 10) * C(dt * 22)) * (now ? 1.08 : 1), 1 + sp * 0.9 / ww[i]); g.save(); g.globalAlpha = fade * k; g.translate(cx, ry + (1 - k) * 14 * s); g.scale(big, big);
      g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = size * 0.12 * s; g.shadowOffsetY = size * 0.07 * s; g.lineWidth = size * 0.19 * s; g.strokeStyle = "#0b0912"; g.strokeText(wd, 0, 0); g.shadowColor = "transparent"; g.fillStyle = now || o.allCol || t >= t0 + dur ? col : "#ffffff"; g.fillText(wd, 0, 0); g.restore(); }); }); g.restore(); };
function makeGFX(cfg) {
  const soft = canvasTex(128, 128, (g, w) => { g.clearRect(0, 0, w, w); const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(255,255,255,0.72)"); r.addColorStop(0.7, "rgba(255,255,255,0.2)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  /* 1. polished floors: a half-size mirror image, stronger at grazing angles */
  const mirrors = (cfg.floors || []).map((f) => {
    const m = new Reflector(new THREE.PlaneGeometry(f.w, f.d), { textureWidth: Math.round(W * SCALE / 2), textureHeight: Math.round(H * SCALE / 2), multisample: 0, clipBias: 0.002, shader: { name: "FloorMirror",
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, k: { value: 1 }, lo: { value: f.lo ?? 0.08 }, hi: { value: f.hi ?? 0.5 }, px: { value: new THREE.Vector2(2 / (W * SCALE), 2 / (H * SCALE)) } },
    vertexShader: "uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW; void main(){ vUv = textureMatrix * vec4(position, 1.0); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `uniform sampler2D tDiffuse; uniform float k, lo, hi; uniform vec2 px; varying vec4 vUv; varying vec3 vW;
      void main(){ vec2 uv = vUv.xy / vUv.w; vec3 e = normalize(cameraPosition - vW); float f = pow(1.0 - clamp(e.y, 0.0, 1.0), 3.0); vec3 c = vec3(0.0); float n = 0.0;
        for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { float w = 1.0 / (1.0 + float(i * i + j * j)); c += min(texture2D(tDiffuse, uv + vec2(float(i), float(j) * 1.8) * px * ${(2.2 * SCALE).toFixed(3)}).rgb, vec3(1.6)) * w; n += w; }
        gl_FragColor = vec4(c / n, clamp(lo + hi * f, 0.0, hi) * k); }` } });
m.material.transparent = true; m.material.depthWrite = false; m.rotation.x = -PI / 2; m.position.set(f.x, f.y, f.z); m.renderOrder = -1; scene.add(m);
    const b = m.onBeforeRender; m.onBeforeRender = function (r, s, c) { if (s.overrideMaterial) return; b.call(this, r, s, c); }; m.userData.k = f.k ?? 1; return m; });
  /* 2. contact shadows */
  const mk = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: soft, color: "#060812", transparent: true, depthWrite: false, opacity: 0, fog: false })); m.rotation.x = -PI / 2; m.renderOrder = -2; scene.add(m); return m; };
  const feet = cfg.feet || [], others = cfg.blobs || [], blobs = Array.from({ length: feet.length * 3 + others.length }, mk);
  const blobAt = (b, p, h, r, op, g0 = 0) => { b.position.set(p.x, g0 + 0.018, p.z); const q = 1 + h * 0.8; b.scale.set(r * q, r * q, 1); b.material.opacity = op * Math.max(0, 1 - h / 1.1); b.visible = b.material.opacity > 0.01; };
  /* 3. metal: a small studio as the reflection for gold, brass and steel */
  const studio = new THREE.Scene(); studio.background = new THREE.Color("#150c06"); const strip = (x, y, z, w, h, col, I) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(I), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };
  strip(0, 6, 1, 7, 2.2, "#fff0d0", 5); strip(-6, 2, 2, 1.4, 6, "#ffdca0", 4); strip(6, 1.5, 3, 1.0, 6, "#ffffff", 5); strip(0, 1, 7, 6, 0.8, "#ffcf90", 2.4); strip(0, -5, 0, 9, 9, "#7a4a1c", 0.7); strip(3, 2, -6, 3, 2, "#6ab8ff", 1.6);

  const metal = pmrem.fromScene(studio, 0.02).texture, seen = new Set();
  const polish = (root = scene) => root.traverse((o) => { const m = o.material; if (!m || Array.isArray(m) || seen.has(m) || !m.isMeshStandardMaterial || m.metalness < 0.8) return; seen.add(m); m.envMap = metal; m.envMapIntensity = m.userData.env ?? 0.9; m.needsUpdate = true; });
  polish();
  /* one mirror-like glint can be thousands of times brighter than white; without a ceiling the bloom smears it over half the picture for a frame */
  { const h = bloomPass.materialHighPassFilter, f = h.fragmentShader; h.fragmentShader = f.replace(/(vec4 texel = )(texture2D\( tDiffuse, vUv \));/, "$1min( $2, vec4( 9.0 ) );"); if (h.fragmentShader === f) console.error("bloom clamp not applied"); h.needsUpdate = true; }
  let L = LOOKS.warm;
  return { polish, metal, get now() { return L; },
    look(a, b, k = 0) { L = b ? lookMix(a, b, k) : LOOKS[a] || a; key.intensity = L.key; key.color.set(L.keyC); fill.intensity = L.fill; fill.color.set(L.fillC); if (HEMI) HEMI.intensity = L.hemi; scene.environmentIntensity = L.env; rimA.intensity = L.rimA; rimA.color.set(L.rimAC); rimB.intensity = L.rimB; rimB.color.set(L.rimBC); renderer.toneMappingExposure = L.expo; bloomPass.threshold = L.bT; bloomPass.strength = L.bS; bloomPass.radius = L.bR; Object.assign(GRADE, { on: true, sat: L.sat, contrast: L.con, lift: L.lift, gain: L.gain, temp: 0, vig: 0 }); return L; },
    update({ mirror = 1, ground = () => 0 } = {}) { let n = 0;
      for (const c of feet) { const vis = c.root.visible; c.root.updateWorldMatrix(true, false); for (const l of c.legs) { const p = c.root.localToWorld(l.foot.clone()), g0 = ground(p); blobAt(blobs[n], p, Math.max(0, p.y - g0 - 0.1), 0.62, 0.62, g0); blobs[n++].visible &&= vis; } const h = c.hips.getWorldPosition(V()), g0 = ground(h); blobAt(blobs[n], h, Math.max(0, c.root.position.y - g0) + Math.max(0, h.y - g0 - 0.95), 1.9, 0.42, g0); blobs[n++].visible &&= vis; }
      for (const q of others) { const p = q.o.getWorldPosition(V()), g0 = ground(p); blobAt(blobs[n], p, Math.max(0, p.y - g0 - (q.h || 0)), q.r, q.op ?? 0.45, g0); blobs[n++].visible &&= q.o.visible; }
      mirrors.forEach((m) => { m.visible = mirror > 0.01; m.material.uniforms.k.value = mirror * L.mir * m.userData.k; }); } };
}
