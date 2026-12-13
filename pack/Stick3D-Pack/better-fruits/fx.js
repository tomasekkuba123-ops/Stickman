/* ================= shared FX (from EP3): neon bloom, voice envelopes, arm helper =================
/* ---------- neon glow (bloom) — reusable visual upgrade ---------- */
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
const BLOOM = params.get("bloom") !== "0";
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W * SCALE, H * SCALE, { type: THREE.HalfFloatType, samples: 4 }));
composer.setPixelRatio(1); composer.setSize(W * SCALE, H * SCALE);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(W * SCALE / 2, H * SCALE / 2), 0.8, 0.4, 2.2); composer.addPass(bloomPass);
// depth of field (EP8 upgrade): a shot sets DOF.focus (distance in m, 0 = off), DOF.aperture, DOF.maxblur before present()
const DOF = { focus: 0, aperture: 0.02, maxblur: 0.01 };
const bokehPass = new BokehPass(scene, camera, { focus: 5, aperture: 0.02, maxblur: 0.01 }); bokehPass.enabled = false; composer.addPass(bokehPass);
composer.addPass(new OutputPass());
function setArmWorld(c, i, wp, pole) { c.root.updateMatrixWorld(true); c.arms[i].target.copy(c.torso.worldToLocal(wp.clone())); if (pole) c.arms[i].pole.copy(pole); }
const voLines = (who) => { const v = VO[who]; return !v ? [] : Array.isArray(v) ? v : [v]; };
const voAt = (who, ts) => voLines(who).find((v) => ts >= v.t0 && ts < v.t0 + v.env.length / 30);
const _talkTs = {};
function talk(who, ts) { _talkTs[who] = ts; const v = voAt(who, ts); return v ? v.env[Math.floor((ts - v.t0) * 30)] || 0 : 0; }
// EP33 lip-sync v2: VO lines carry "wid" (mouth width per frame from the spectral centroid). Every setFace of SB/BN/PA while they speak
// widens the mouth on bright sounds (ee, s) and rounds it on dark ones (oo, oh). Works in every episode that calls talk(who, ts).
function mouthW(who, ts) { const v = voAt(who, ts); return v && v.wid ? v.wid[Math.floor((ts - v.t0) * 30)] || 0 : 0; }
[[SB, "sb"], [BN, "bn"], [PA, "pa"]].forEach(([c, w]) => { const orig = c.setFace.bind(c); c.setFace = (f) => { const ts = _talkTs[w];
  if (f && ts !== undefined && speaking(w, ts) && f.mouth !== "flat") { const k = mouthW(w, ts); f = { ...f, mw: (f.mw ?? 0) + 0.4 * k, mo: (f.mo ?? 1) * (1 - 0.2 * k) }; }
  return orig(f); }; });
const speaking = (who, ts) => !!voAt(who, ts);
// make neon (unlit, non-tone-mapped) materials HDR-bright so only they cross the bloom threshold; call once after building the sets
function boostNeon(skip = []) { if (!BLOOM) return; const seen = new Set(); scene.traverse((o) => { const m = o.material; if (!m || Array.isArray(m) || seen.has(m)) return; seen.add(m); if (!(m.isMeshBasicMaterial && m.toneMapped === false && m.fog !== false)) return; for (let q = o; q; q = q.parent) if (skip.includes(q)) return; m.color.multiplyScalar(m.map ? 1.25 : 3.2); }); }
function present() {
  bokehPass.enabled = BLOOM && DOF.focus > 0;
  if (bokehPass.enabled) { const u = bokehPass.uniforms; u.focus.value = DOF.focus; u.aperture.value = DOF.aperture; u.maxblur.value = DOF.maxblur; }
  if (typeof applyGrade === "function") applyGrade();
  if (BLOOM) composer.render(); else renderer.render(scene, camera);
}
/* ---------- EP56 visuals upgrade: colour grade pass (runs after OutputPass, in display space) ----------
   GRADE.on = true, then per shot: sat (0 = black & white), keepHue (0..1, -1 = off) + keepW: colours near that hue keep their saturation
   (noir with a red strawberry: keepHue 0.0, keepW 0.07), contrast, lift/gain [r,g,b], temp (-1 cold .. +1 warm), sepia, grain, ca (chromatic
   aberration, px), vig. Colour wipe: mixK (0 = ungraded, 1 = graded) and a circle wipeC [u,v] / wipeR (uv units, aspect-corrected): inside the
   circle the picture is ungraded, so animating wipeR floods the colour back from a point (a light switch, a door).
   EP59 visuals upgrade, comic-book look: poster (colour levels per channel, 0 = off), ink (black outlines from a luminance Sobel, 0..1.5),
   dots (halftone dot cell in output px, 0 = off; dots darken the shadows on a 45 degree grid). wipeInv: 1 = the grade grows INSIDE the
   wipe circle instead (the comic look spreading out of an opened comic book). */
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
const GRADE = { on: false, sat: 1, keepHue: -1, keepW: 0.07, contrast: 1, lift: [0, 0, 0], gain: [1, 1, 1], temp: 0, sepia: 0, grain: 0, ca: 0, vig: 0, mixK: 1, wipeC: [0.5, 0.5], wipeR: 0, t: 0, poster: 0, ink: 0, dots: 0, wipeInv: 0,
  set(o) { Object.assign(this, { sat: 1, keepHue: -1, keepW: 0.07, contrast: 1, lift: [0, 0, 0], gain: [1, 1, 1], temp: 0, sepia: 0, grain: 0, ca: 0, vig: 0, mixK: 1, wipeR: 0, poster: 0, ink: 0, dots: 0, wipeInv: 0 }, o); this.on = true; return this; } };
const gradePass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, keepHue: { value: -1 }, keepW: { value: 0.07 }, contrast: { value: 1 }, lift: { value: new THREE.Vector3() }, gain: { value: new THREE.Vector3(1, 1, 1) },
    temp: { value: 0 }, sepia: { value: 0 }, grain: { value: 0 }, ca: { value: 0 }, vig: { value: 0 }, mixK: { value: 1 }, wipeC: { value: new THREE.Vector2(0.5, 0.5) }, wipeR: { value: 0 }, time: { value: 0 }, poster: { value: 0 }, ink: { value: 0 }, dots: { value: 0 }, wipeInv: { value: 0 }, res: { value: new THREE.Vector2(W * SCALE, H * SCALE) } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat, keepHue, keepW, contrast, temp, sepia, grain, ca, vig, mixK, wipeR, time, poster, ink, dots, wipeInv; uniform vec3 lift, gain; uniform vec2 wipeC, res; varying vec2 vUv;
    vec3 hsv(vec3 c){ vec4 K = vec4(0., -1./3., 2./3., -1.); vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g)); vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
      float d = q.x - min(q.w, q.y); return vec3(abs(q.z + (q.w - q.y) / (6. * d + 1e-10)), d / (q.x + 1e-10), q.x); }
    float lum(vec2 u){ return dot(texture2D(tDiffuse, u).rgb, vec3(0.2126, 0.7152, 0.0722)); }
    float h21(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 dc = vUv - 0.5; vec2 off = dc * ca / res.y * 2.0;
      vec4 src = texture2D(tDiffuse, vUv); vec3 c = vec3(texture2D(tDiffuse, vUv + off).r, src.g, texture2D(tDiffuse, vUv - off).b);
      float L = dot(c, vec3(0.2126, 0.7152, 0.0722)); vec3 h = hsv(c);
      float hd = abs(h.x - keepHue); hd = min(hd, 1.0 - hd);
      float keep = keepHue < 0.0 ? 0.0 : (1.0 - smoothstep(keepW * 0.6, keepW, hd)) * smoothstep(0.2, 0.45, h.y);
      vec3 g = mix(vec3(L), c, max(sat, keep));
      g = mix(g, L * vec3(1.07, 0.95, 0.78), sepia * (1.0 - keep));
      g *= vec3(1.0 + 0.1 * temp, 1.0, 1.0 - 0.1 * temp);
      g = (g - 0.5) * contrast + 0.5; g = g * gain + lift * (1.0 - g);
      if (poster > 0.5) g = floor(g * poster + 0.5) / poster;
      if (dots > 0.5) { vec2 q = mat2(0.7071, -0.7071, 0.7071, 0.7071) * (vUv * res) / dots; vec2 f = fract(q) - 0.5; float r = sqrt(clamp(1.0 - L * 1.4, 0.0, 1.0)) * 0.6;
        g *= 1.0 - 0.45 * (1.0 - smoothstep(r - 0.1, r + 0.1, length(f))); }
      if (ink > 0.0) { vec2 e = 1.6 / res; float tl = lum(vUv + vec2(-e.x, e.y)), t = lum(vUv + vec2(0., e.y)), tr = lum(vUv + e), l = lum(vUv - vec2(e.x, 0.)), r2 = lum(vUv + vec2(e.x, 0.)),
        bl = lum(vUv - e), b = lum(vUv - vec2(0., e.y)), br = lum(vUv + vec2(e.x, -e.y)); float gx = tr + 2. * r2 + br - tl - 2. * l - bl, gy = tl + 2. * t + tr - bl - 2. * b - br;
        g *= 1.0 - ink * smoothstep(0.12, 0.35, length(vec2(gx, gy))); }
      g += (h21(vUv * res + fract(time * 7.3) * 91.7) - 0.5) * grain;
      g *= 1.0 - vig * smoothstep(0.35, 0.85, length(dc * vec2(1.0, 1.6)));
      vec2 a = (vUv - wipeC) * vec2(res.x / res.y, 1.0); float sw = smoothstep(wipeR - 0.04, wipeR + 0.04, length(a)); float m = mixK * (wipeInv > 0.5 ? 1.0 - sw : sw);
      gl_FragColor = vec4(mix(src.rgb, clamp(g, 0.0, 1.0), m), 1.0);
    }` });
gradePass.enabled = false; composer.addPass(gradePass);
function applyGrade() {
  gradePass.enabled = BLOOM && GRADE.on; if (!gradePass.enabled) return; const u = gradePass.uniforms, G = GRADE;
  u.sat.value = G.sat; u.keepHue.value = G.keepHue; u.keepW.value = G.keepW; u.contrast.value = G.contrast; u.lift.value.set(...G.lift); u.gain.value.set(...G.gain); u.temp.value = G.temp; u.sepia.value = G.sepia;
  u.grain.value = G.grain; u.ca.value = G.ca; u.vig.value = G.vig; u.mixK.value = G.mixK; u.wipeC.value.set(...G.wipeC); u.wipeR.value = G.wipeR; u.time.value = G.t; u.poster.value = G.poster; u.ink.value = G.ink; u.dots.value = G.dots; u.wipeInv.value = G.wipeInv;
}
