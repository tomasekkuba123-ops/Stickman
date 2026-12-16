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
  if (typeof applyRays === "function") applyRays();
  if (BLOOM) composer.render(); else renderer.render(scene, camera);
}
/* ---------- EP56 visuals upgrade: colour grade pass (runs after OutputPass, in display space) ----------
   GRADE.on = true, then per shot: sat (0 = black & white), keepHue (0..1, -1 = off) + keepW: colours near that hue keep their saturation
   (noir with a red strawberry: keepHue 0.0, keepW 0.07), contrast, lift/gain [r,g,b], temp (-1 cold .. +1 warm), sepia, grain, ca (chromatic
   aberration, px), vig. Colour wipe: mixK (0 = ungraded, 1 = graded) and a circle wipeC [u,v] / wipeR (uv units, aspect-corrected): inside the
   circle the picture is ungraded, so animating wipeR floods the colour back from a point (a light switch, a door).
   EP59 visuals upgrade, comic-book look: poster (colour levels per channel, 0 = off), ink (black outlines from a luminance Sobel, 0..1.5),
   dots (halftone dot cell in output px, 0 = off; dots darken the shadows on a 45 degree grid). wipeInv: 1 = the grade grows INSIDE the
   wipe circle instead (the comic look spreading out of an opened comic book).
   EP63 visuals upgrade, X-ray: xray 0..1 (inverted luminance + glowing edges + scanlines, tinted xcol [r,g,b]); twin = half distance (uv*aspect)
   between TWO wipe circles side by side (goggle / binocular view: use wipeInv 1, wipeC centre, wipeR lens radius, twin ~0.13). keepHue also works in X-ray: that hue keeps its colour
   (gold glowing through the wall). */
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
/* EP72 visuals upgrade: GRADE.fish (0..1) peephole / fisheye: barrel distortion (centre magnified, edges squeezed) inside a circle of
   radius fishR (in screen heights), a dark lens falloff, a glassy rim and black outside. Render with a wide camera fov (~110). */
const GRADE = { on: false, sat: 1, keepHue: -1, keepW: 0.07, contrast: 1, lift: [0, 0, 0], gain: [1, 1, 1], temp: 0, sepia: 0, grain: 0, ca: 0, vig: 0, mixK: 1, wipeC: [0.5, 0.5], wipeR: 0, t: 0, poster: 0, ink: 0, dots: 0, wipeInv: 0, xray: 0, xcol: [0.45, 0.95, 1.0], twin: 0, haze: 0, hazeY: 0.5, hazeW: 0.08, mir: 0, fish: 0, fishR: 0.46, thermal: 0, tilt: 0, tiltY: 0.5, tiltW: 0.1, pixel: 0, pal: 0, drops: 0, dropSlide: 1, nvg: 0, nvgGain: 6, nvgR: 0, sketch: 0, sketchCol: 0, paint: 0, paintR: 7, paintWarm: 0.5, glitch: 0, ascii: 0, asciiCell: 14, asciiCol: 0, asciiRain: 0, vhs: 0, vhsRew: 0, blueprint: 0, bpDraw: 1, dream: 0, dreamWob: 0.5, glass: 0, glassCell: 34, glassArch: 1, kaleido: 0, kaleN: 6, kaleRot: 0, neon: 0, neonHue: 0.15, neonGlow: 1, neonFill: 0.1, film: 0, filmSepia: 0.85, filmFps: 18, turbo: 0, turboC: [0.5, 0.5], turboLines: 1, crack: 0, crackC: [0.5, 0.5], crackSeed: 1, led: 0, ledCell: 10, photo: 0, photoDev: 1, crt: 0, crtOff: 0, crtRoll: 0, frost: 0, frostC: [0.5, 0.5], frostR: 0, frostFog: 0, frostFC: [0.5, 0.45],
  set(o) { Object.assign(this, { sat: 1, keepHue: -1, keepW: 0.07, contrast: 1, lift: [0, 0, 0], gain: [1, 1, 1], temp: 0, sepia: 0, grain: 0, ca: 0, vig: 0, mixK: 1, wipeR: 0, poster: 0, ink: 0, dots: 0, wipeInv: 0, xray: 0, xcol: [0.45, 0.95, 1.0], twin: 0, haze: 0, hazeY: 0.5, hazeW: 0.08, mir: 0, fish: 0, fishR: 0.46, thermal: 0, tilt: 0, tiltY: 0.5, tiltW: 0.1, pixel: 0, pal: 0, drops: 0, dropSlide: 1, nvg: 0, nvgGain: 6, nvgR: 0, sketch: 0, sketchCol: 0, paint: 0, paintR: 7, paintWarm: 0.5, glitch: 0, ascii: 0, asciiCell: 14, asciiCol: 0, asciiRain: 0, vhs: 0, vhsRew: 0, blueprint: 0, bpDraw: 1, dream: 0, dreamWob: 0.5, glass: 0, glassCell: 34, glassArch: 1, kaleido: 0, kaleN: 6, kaleRot: 0, neon: 0, neonHue: 0.15, neonGlow: 1, neonFill: 0.1, film: 0, filmSepia: 0.85, filmFps: 18, turbo: 0, turboC: [0.5, 0.5], turboLines: 1, crack: 0, crackC: [0.5, 0.5], crackSeed: 1, led: 0, ledCell: 10, photo: 0, photoDev: 1, crt: 0, crtOff: 0, crtRoll: 0, frost: 0, frostC: [0.5, 0.5], frostR: 0, frostFog: 0, frostFC: [0.5, 0.45] }, o); this.on = true; return this; } };
const gradePass = new ShaderPass({
  uniforms: { tAscii: { value: canvasTex(640, 64, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 58px monospace"; g.textAlign = "center"; " .:-=+*#%@".split("").forEach((c, i) => g.fillText(c, i * 64 + 32, 50)); }) }, ascii: { value: 0 }, asciiCell: { value: 14 }, asciiCol: { value: 0 }, asciiRain: { value: 0 }, vhs: { value: 0 }, vhsRew: { value: 0 }, blueprint: { value: 0 }, bpDraw: { value: 1 }, dream: { value: 0 }, dreamWob: { value: 0.5 }, glass: { value: 0 }, glassCell: { value: 34 }, glassArch: { value: 1 }, kaleido: { value: 0 }, kaleN: { value: 6 }, kaleRot: { value: 0 }, neon: { value: 0 }, neonHue: { value: 0.15 }, neonGlow: { value: 1 }, neonFill: { value: 0.1 }, film: { value: 0 }, filmSepia: { value: 0.85 }, filmFps: { value: 18 }, turbo: { value: 0 }, turboC: { value: new THREE.Vector2(0.5, 0.5) }, turboLines: { value: 1 }, crack: { value: 0 }, crackC: { value: new THREE.Vector2(0.5, 0.5) }, crackSeed: { value: 1 }, led: { value: 0 }, ledCell: { value: 10 }, photo: { value: 0 }, photoDev: { value: 1 }, crt: { value: 0 }, crtOff: { value: 0 }, crtRoll: { value: 0 }, frost: { value: 0 }, frostC: { value: new THREE.Vector2(0.5, 0.5) }, frostR: { value: 0 }, frostFog: { value: 0 }, frostFC: { value: new THREE.Vector2(0.5, 0.45) }, tDiffuse: { value: null }, sat: { value: 1 }, keepHue: { value: -1 }, keepW: { value: 0.07 }, contrast: { value: 1 }, lift: { value: new THREE.Vector3() }, gain: { value: new THREE.Vector3(1, 1, 1) },
    temp: { value: 0 }, sepia: { value: 0 }, grain: { value: 0 }, ca: { value: 0 }, vig: { value: 0 }, mixK: { value: 1 }, wipeC: { value: new THREE.Vector2(0.5, 0.5) }, wipeR: { value: 0 }, time: { value: 0 }, poster: { value: 0 }, ink: { value: 0 }, dots: { value: 0 }, wipeInv: { value: 0 }, xray: { value: 0 }, twin: { value: 0 }, haze: { value: 0 }, hazeY: { value: 0.5 }, hazeW: { value: 0.08 }, mir: { value: 0 }, fish: { value: 0 }, fishR: { value: 0.46 }, thermal: { value: 0 }, tilt: { value: 0 }, tiltY: { value: 0.5 }, tiltW: { value: 0.1 }, pixel: { value: 0 }, pal: { value: 0 }, drops: { value: 0 }, dropSlide: { value: 1 }, nvg: { value: 0 }, nvgGain: { value: 6 }, nvgR: { value: 0 }, sketch: { value: 0 }, sketchCol: { value: 0 }, paint: { value: 0 }, paintR: { value: 7 }, paintWarm: { value: 0.5 }, glitch: { value: 0 }, xcol: { value: new THREE.Vector3(0.45, 0.95, 1.0) }, res: { value: new THREE.Vector2(W * SCALE, H * SCALE) } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat, keepHue, keepW, contrast, temp, sepia, grain, ca, vig, mixK, wipeR, time, poster, ink, dots, wipeInv, xray, twin, haze, hazeY, hazeW, mir, fish, fishR, thermal, tilt, tiltY, tiltW, pixel, pal, drops, dropSlide, nvg, nvgGain, nvgR, sketch, sketchCol, paint, paintR, paintWarm, glitch, ascii, asciiCell, asciiCol, asciiRain, vhs, vhsRew, blueprint, bpDraw, dream, dreamWob, glass, glassCell, glassArch, kaleido, kaleN, kaleRot, neon, neonHue, neonGlow, neonFill, film, filmSepia, filmFps, turbo, turboLines, crack, crackSeed, led, ledCell, photo, photoDev, crt, crtOff, crtRoll, frost, frostR, frostFog; uniform vec2 turboC, crackC, frostC, frostFC; uniform sampler2D tAscii; uniform vec3 lift, gain, xcol; uniform vec2 wipeC, res; varying vec2 vUv;
    vec3 hsv(vec3 c){ vec4 K = vec4(0., -1./3., 2./3., -1.); vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g)); vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
      float d = q.x - min(q.w, q.y); return vec3(abs(q.z + (q.w - q.y) / (6. * d + 1e-10)), d / (q.x + 1e-10), q.x); }
    float lum(vec2 u){ return dot(texture2D(tDiffuse, u).rgb, vec3(0.2126, 0.7152, 0.0722)); }
    float h21(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
    float fb(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return v; }
    void main(){
      vec2 dc = vUv - 0.5; vec2 off = dc * ca / res.y * 2.0; vec2 uv = vUv;
      float gBlk = 0.0, gSplit = 0.0;
      if (glitch > 0.0) { float fr = floor(time * 12.0);   // EP96: digital glitch, re-rolled 12 times a second
        float row = floor(vUv.y * (14.0 + 30.0 * h21(vec2(fr, 3.1))));
        float hr = h21(vec2(row, fr));
        if (hr < glitch * 0.55) uv.x += (h21(vec2(row, fr + 7.0)) - 0.5) * 0.22 * glitch;   // torn rows slide sideways
        vec2 blk = floor(vUv * res / (24.0 * res.x / 1080.0)); float hb = h21(blk + fr * 1.37);
        if (hb < glitch * 0.18) { gBlk = 1.0; uv = (floor(uv * res / 24.0) * 24.0 + 12.0) / res + (vec2(h21(blk + 2.0), h21(blk + 5.0)) - 0.5) * 0.06 * glitch; }   // corrupted macroblocks
        gSplit = glitch * (0.004 + 0.012 * step(0.7, hr)); }
      float vTrk = 0.0;
      if (film > 0.0) { float ff = floor(time * filmFps);   // EP120: OLD FILM gate weave, re-rolled every film frame
        uv += film * (vec2(h21(vec2(ff, 1.3)), h21(vec2(ff, 4.1))) - 0.5) * vec2(0.003, 0.005); }
      if (vhs > 0.0) { float ln = floor(vUv.y * 480.0);   // EP102: VHS tape. 480 "lines": wobble, rolling tracking band(s), head-switch noise at the bottom
        uv.x += vhs * (0.0012 * sin(ln * 0.21 + time * 7.0) + 0.0008 * (h21(vec2(ln, floor(time * 30.0))) - 0.5));
        float nb = 1.0 + 4.0 * vhsRew;
        for (int i = 0; i < 5; i++) { if (float(i) >= nb) break; float by = fract(time * (0.13 + 0.9 * vhsRew) * (1.0 + 0.37 * float(i)) + 0.23 * float(i));
          float d = abs(vUv.y - by); float bw = 0.018 + 0.03 * vhsRew; if (d < bw) { float k = 1.0 - d / bw; vTrk = max(vTrk, k); uv.x += vhs * k * (h21(vec2(ln, floor(time * 30.0) + float(i))) - 0.5) * (0.03 + 0.05 * vhsRew); } }
        if (vUv.y < 0.025) { uv.x += vhs * (0.025 - vUv.y) * 2.5 * (0.5 + h21(vec2(ln, floor(time * 30.0)))); vTrk = max(vTrk, 0.6); }
        uv.y += vhs * vhsRew * 0.004 * sin(time * 40.0); }
      float dR = 0.0;
      if (dream > 0.0) { vec2 dc = (vUv - 0.5) * vec2(res.x / res.y, 1.0); dR = length(dc);   // EP108: DREAM. edges swirl, everything breathes
        float sw = dream * dreamWob * smoothstep(0.22, 0.62, dR) * (0.9 + 0.3 * sin(time * 1.3));
        float an = sw * 1.4 * sin(time * 0.7 + dR * 6.0); vec2 rd = vec2(dc.x * cos(an) - dc.y * sin(an), dc.x * sin(an) + dc.y * cos(an));
        vec2 wuv = rd / vec2(res.x / res.y, 1.0) + 0.5; wuv += dream * dreamWob * 0.006 * vec2(sin(vUv.y * 18.0 + time * 2.0), cos(vUv.x * 14.0 + time * 1.7));
        uv = mix(uv, wuv, dream); }
      float kR = 0.0;
      if (kaleido > 0.0) { vec2 kc = (uv - 0.5) * vec2(res.x / res.y, 1.0); kR = length(kc);   // EP114: KALEIDOSCOPE / hypnosis
        float ka = atan(kc.y, kc.x) + kaleRot + 0.35 * kaleido * sin(kR * 9.0 - time * 3.0); float sg = 6.2832 / max(2.0, kaleN); ka = mod(ka, sg); ka = abs(ka - sg * 0.5);
        float kr2 = kR * (1.0 + 0.12 * kaleido * sin(time * 2.2)); vec2 kp = vec2(cos(ka), sin(ka)) * kr2 / vec2(res.x / res.y, 1.0) + 0.5;
        kp = abs(mod(kp + 1.0, 2.0) - 1.0); uv = mix(uv, kp, kaleido); }
      if (pixel > 0.5) { vec2 cell = vec2(pixel) / res; uv = (floor(vUv / cell) + 0.5) * cell; }
      float hb = 0.0, mb = 0.0, fr = 0.0;
      float dRim = 0.0, dHi = 0.0;
      if (drops > 0.0) { vec2 asp = vec2(res.x / res.y, 1.0); vec2 pp = vUv * asp; vec2 dsum = vec2(0.0);
        for (int Ly = 0; Ly < 3; Ly++) { float fl = float(Ly); float sc = 5.0 + fl * 5.5; vec2 q = pp * sc + vec2(fl * 3.7, fl * 1.3);
          float col = floor(q.x); if (Ly == 0) q.y += time * dropSlide * (0.25 + 0.5 * h21(vec2(col, 4.0)));
          vec2 id = floor(q); vec2 f = fract(q) - 0.5;
          if (h21(id + fl * 11.0) < drops * (0.5 - fl * 0.1)) { vec2 cc = (vec2(h21(id + 3.1), h21(id + 7.7)) - 0.5) * 0.45; float rad = (0.16 + 0.2 * h21(id + 5.3)) * (Ly == 0 ? 1.15 : 1.0);
            vec2 d = (f - cc) / rad; d.y *= 1.0 + 0.25 * float(Ly == 0); float dl = length(d);
            if (dl < 1.0) { dsum += -d * (0.8 + 0.6 * (1.0 - dl * dl)) * rad / sc; dRim = max(dRim, smoothstep(0.7, 1.0, dl) * (1.0 - smoothstep(0.97, 1.0, dl)));
              dHi = max(dHi, smoothstep(0.32, 0.0, length(d - vec2(-0.35, 0.4)))); } }
          if (Ly == 0) { float tx = fract(q.x) - 0.5 - (h21(vec2(col, 4.0)) - 0.5) * 0.45; float trail = smoothstep(0.06, 0.0, abs(tx)) * step(0.5, h21(vec2(col, 9.0))) * drops * 0.5;
            dsum += vec2(sign(tx) * 0.004, 0.0) * trail; } }
        uv += dsum / asp * 1.3; }
      if (fish > 0.0) { vec2 asp = vec2(res.x / res.y, 1.0); vec2 p = (vUv - 0.5) * asp; fr = length(p) / fishR;
        vec2 sp = p * (1.0 - fish + fish * fr * fr); uv = 0.5 + sp / asp; }
      if (haze > 0.0) { hb = exp(-pow((vUv.y - hazeY) / hazeW, 2.0)); float hw = haze * (0.25 + 0.75 * hb);
        uv.x += hw * 0.0045 * sin(vUv.y * 240.0 + time * 9.0) * sin(vUv.y * 41.0 - time * 3.3 + vUv.x * 6.0);
        uv.y += hw * 0.0022 * sin(vUv.x * 95.0 + time * 5.5 + vUv.y * 150.0); }
      if (mir > 0.0 && vUv.y < hazeY) { float d = hazeY - vUv.y; mb = mir * smoothstep(hazeW * 0.75, hazeW * 0.15, d) * smoothstep(0.0, 0.006, d);
        uv = mix(uv, vec2(uv.x + 0.003 * sin(vUv.y * 400.0 + time * 12.0), hazeY + d * 1.6), mb); }
      vec4 src = texture2D(tDiffuse, uv); vec3 c = vec3(texture2D(tDiffuse, uv + off).r, src.g, texture2D(tDiffuse, uv - off).b);
      if (tilt > 0.0) { float tr = tilt * smoothstep(tiltW * 0.5, tiltW * 3.0, abs(vUv.y - tiltY)) * 0.022 * res.y; if (tr > 0.3) { vec3 acc = c; float wsum = 1.0;
        for (int i = 1; i < 24; i++) { float fi = float(i); float rr = sqrt(fi / 24.0) * tr; float an = fi * 2.39996; vec3 sm = texture2D(tDiffuse, uv + vec2(cos(an), sin(an)) * rr / res).rgb;
          float wl = 1.0 + 2.0 * smoothstep(0.7, 1.2, dot(sm, vec3(0.333))); acc += sm * wl; wsum += wl; } c = acc / wsum; src.rgb = c; } }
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
      if (xray > 0.0) { vec2 e = 1.4 / res; float gx = lum(vUv + vec2(e.x, 0.)) - lum(vUv - vec2(e.x, 0.)), gy = lum(vUv + vec2(0., e.y)) - lum(vUv - vec2(0., e.y));
        float ed = smoothstep(0.03, 0.16, length(vec2(gx, gy))); float inv = pow(clamp(1.0 - L * 0.9, 0.0, 1.0), 2.2);
        float scan = 0.92 + 0.08 * sin(vUv.y * res.y * 1.6 + time * 40.0);
        vec3 xr = xcol * (0.08 + 0.55 * inv + 1.1 * ed) * scan; g = mix(g, xr, xray * (1.0 - keep)); g += keep * xray * 0.25 * c; }
      if (thermal > 0.0) { vec2 e = 2.5 / res; float tb = (lum(uv) * 2.0 + lum(uv + vec2(e.x, 0.)) + lum(uv - vec2(e.x, 0.)) + lum(uv + vec2(0., e.y)) + lum(uv - vec2(0., e.y))) / 6.0;
        float x = clamp(pow(tb, 0.8) * 1.15, 0.0, 1.0);
        vec3 ir = x < 0.25 ? mix(vec3(0.02, 0.0, 0.08), vec3(0.32, 0.02, 0.55), x / 0.25) : x < 0.5 ? mix(vec3(0.32, 0.02, 0.55), vec3(0.85, 0.08, 0.25), (x - 0.25) / 0.25)
          : x < 0.75 ? mix(vec3(0.85, 0.08, 0.25), vec3(1.0, 0.55, 0.05), (x - 0.5) / 0.25) : mix(vec3(1.0, 0.55, 0.05), vec3(1.0, 1.0, 0.85), (x - 0.75) / 0.25);
        ir *= 0.94 + 0.06 * sin(vUv.y * res.y * 0.9 - time * 30.0); g = mix(g, ir, thermal); }
      if (nvg > 0.0) { vec2 e = 1.5 / res; float nb = (lum(uv) * 2.0 + lum(uv + vec2(e.x, 0.)) + lum(uv - vec2(e.x, 0.)) + lum(uv + vec2(0., e.y)) + lum(uv - vec2(0., e.y))) / 6.0;
        float amp = 1.0 - exp(-nb * nvgGain); float hal = 0.0;
        for (int k = 0; k < 12; k++) { float an = float(k) * 0.5236; vec2 o = vec2(cos(an), sin(an)) / res; hal += smoothstep(0.55, 0.95, lum(uv + o * 16.0)) + 0.6 * smoothstep(0.55, 0.95, lum(uv + o * 38.0)); }
        float nz = h21(floor(vUv * res / 2.0) + fract(time * 13.7) * 57.3) - 0.5;
        float x = clamp(amp + hal * 0.05 + nz * 0.2 * (1.2 - amp), 0.0, 1.0);
        vec3 nv = mix(vec3(0.0, 0.03, 0.01), vec3(0.35, 1.0, 0.4), smoothstep(0.0, 0.8, x)) + vec3(0.6, 0.3, 0.6) * smoothstep(0.82, 1.0, x);
        nv *= 0.9 + 0.1 * sin(vUv.y * res.y * 1.2 + time * 25.0); nv *= 0.97 + 0.03 * sin(time * 47.0);
        if (nvgR > 0.0) { float r = length((vUv - 0.5) * vec2(res.x / res.y, 1.0)); nv *= 1.0 - smoothstep(nvgR * 0.8, nvgR, r); nv += vec3(0.05, 0.12, 0.05) * smoothstep(nvgR - 0.01, nvgR, r) * (1.0 - smoothstep(nvgR, nvgR + 0.01, r)); }
        g = mix(g, nv, nvg); }
      if (paint > 0.0) { float scl = res.x / 1080.0; vec2 px = paintR * scl / (3.0 * res);   // EP93: oil paint (4-sector Kuwahara + strokes)
        vec3 m0 = vec3(0.), m1 = vec3(0.), m2 = vec3(0.), m3 = vec3(0.), q0 = vec3(0.), q1 = vec3(0.), q2 = vec3(0.), q3 = vec3(0.);
        for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec2 o = vec2(float(i), float(j)) * px;
          vec3 a = texture2D(tDiffuse, uv + o).rgb, b = texture2D(tDiffuse, uv + o * vec2(-1., 1.)).rgb, cc = texture2D(tDiffuse, uv - o).rgb, d = texture2D(tDiffuse, uv + o * vec2(1., -1.)).rgb;
          m0 += a; q0 += a * a; m1 += b; q1 += b * b; m2 += cc; q2 += cc * cc; m3 += d; q3 += d * d; }
        m0 /= 16.; m1 /= 16.; m2 /= 16.; m3 /= 16.;
        float v0 = dot(q0 / 16. - m0 * m0, vec3(1.)), v1 = dot(q1 / 16. - m1 * m1, vec3(1.)), v2 = dot(q2 / 16. - m2 * m2, vec3(1.)), v3 = dot(q3 / 16. - m3 * m3, vec3(1.));
        vec3 pc = m0; float vm = v0; if (v1 < vm) { vm = v1; pc = m1; } if (v2 < vm) { vm = v2; pc = m2; } if (v3 < vm) { vm = v3; pc = m3; }
        vec2 e = 1.5 * scl / res; float gx = lum(uv + vec2(e.x, 0.)) - lum(uv - vec2(e.x, 0.)), gy = lum(uv + vec2(0., e.y)) - lum(uv - vec2(0., e.y));
        float an = atan(gy, gx) + 1.5708; vec2 pp = vUv * res / scl; vec2 rp = vec2(cos(an) * pp.x + sin(an) * pp.y, -sin(an) * pp.x + cos(an) * pp.y);
        float strk = h21(floor(rp / vec2(16.0, 3.5))) - 0.5;   // short brush strokes running along the edges
        float weave = sin(pp.x * 1.7) * sin(pp.y * 1.7);   // canvas weave
        float imp = clamp((gx - gy) * 3.0, -1.0, 1.0);   // impasto: thick paint catches the light from the top left
        float pl = dot(pc, vec3(0.2126, 0.7152, 0.0722)); pc = mix(vec3(pl), pc, 1.18);
        pc *= 1.0 + 0.09 * strk + 0.035 * weave; pc += 0.08 * imp;
        pc = mix(pc, pc * vec3(1.06, 0.98, 0.84) + vec3(0.025, 0.012, 0.0), paintWarm);   // old varnish
        g = mix(g, pc, paint); }
      if (glitch > 0.0) { vec3 sp = vec3(texture2D(tDiffuse, uv + vec2(gSplit, 0.)).r, g.g, texture2D(tDiffuse, uv - vec2(gSplit, 0.)).b); g = mix(g, sp, 0.9);
        if (gBlk > 0.5) g = floor(g * 4.0 + 0.5) / 4.0 * vec3(0.9, 1.1, 1.2);   // blocks lose colour depth
        float fr = floor(time * 12.0), ln = step(1.0 - 0.02 * glitch, h21(vec2(floor(vUv.y * res.y / 3.0), fr)));
        g = mix(g, vec3(h21(vUv * res + fr)), ln * 0.85);   // white noise lines
        g *= 0.92 + 0.08 * sin(vUv.y * res.y * 1.3 + time * 60.0);
        if (h21(vec2(fr, 9.9)) < 0.08 * glitch) g = g.gbr;   // a colour-channel swap flash now and then
      }
      if (vhs > 0.0) { vec2 px1 = vec2(1.0 / res.x, 0.0) * (res.x / 1080.0);   // luma slightly soft, chroma heavily smeared and late (YIQ)
        mat3 toY = mat3(0.299, 0.596, 0.211, 0.587, -0.274, -0.523, 0.114, -0.322, 0.312); mat3 toR = mat3(1.0, 1.0, 1.0, 0.956, -0.272, -1.106, 0.621, -0.647, 1.703);
        vec3 yS = vec3(0.0), cS = vec3(0.0);
        for (int i = -2; i <= 2; i++) yS += toY * texture2D(tDiffuse, uv + px1 * float(i) * 1.5).rgb;
        for (int i = 0; i < 8; i++) cS += toY * texture2D(tDiffuse, uv - px1 * (4.0 + float(i) * 3.0)).rgb;
        vec3 yiq = vec3(yS.x / 5.0, cS.y / 8.0 * 0.85, cS.z / 8.0 * 0.85);
        vec3 vc = clamp(toR * yiq, 0.0, 1.0);
        vc = vc * vec3(1.02, 0.98, 1.06) + vec3(0.02, 0.01, 0.04); vc = mix(vc, vc * vc * (3.0 - 2.0 * vc), 0.35);
        vc += (h21(vUv * res + floor(time * 30.0)) - 0.5) * 0.08 * (1.0 + vTrk * 4.0);
        vc = mix(vc, vec3(h21(vec2(floor(vUv.x * res.x / 3.0), floor(vUv.y * 480.0) + floor(time * 30.0)))), vTrk * 0.55);
        vc *= 0.93 + 0.07 * sin(vUv.y * 480.0 * 3.14159);
        vc = mix(vc, vc + vec3(0.25), vhsRew * step(0.985, h21(vec2(floor(vUv.y * 240.0), floor(time * 30.0)))));   // rewind streaks
        g = mix(g, vc, vhs); }
      if (ascii > 0.0) { vec2 csz = vec2(asciiCell, asciiCell * 1.6) * res.x / 1080.0; vec2 px = vUv * res; vec2 cell = floor(px / csz); vec2 f = fract(px / csz);   // EP99: ASCII terminal
        vec3 c3 = texture2D(tDiffuse, (cell + 0.5) * csz / res).rgb; float L = clamp(pow(dot(c3, vec3(0.2126, 0.7152, 0.0722)), 0.6) * 1.6, 0.0, 0.999);
        float sp = 0.25 + 0.5 * h21(vec2(cell.x, 3.3)), head = fract(-time * sp + h21(vec2(cell.x, 7.1))) * (res.y / csz.y + 12.0), dy = cell.y - head;
        float rain = asciiRain * step(0.0, dy) * exp(-dy * 0.22) * step(0.35, h21(vec2(cell.x, 1.9)));
        float gi = floor(L * 10.0); if (rain > 0.25) gi = max(gi, floor(4.0 + 6.0 * h21(cell + floor(time * 10.0))));
        float gl = texture2D(tAscii, vec2((gi + clamp(f.x, 0.05, 0.95)) / 10.0, f.y)).r;
        vec3 mono = vec3(0.25, 1.0, 0.45) * (0.6 + 1.1 * L), cv = c3 * 1.8 + 0.1;
        vec3 a = gl * mix(mono, cv, asciiCol) + rain * gl * vec3(0.6, 1.0, 0.7) + step(0.82, rain) * gl * 0.6;
        a += vec3(0.0, 0.025, 0.012); a *= 0.9 + 0.1 * sin(vUv.y * res.y * 1.6);
        g = mix(g, a, ascii); }
      if (sketch > 0.0) { float bo = floor(time * 8.0); vec2 jit = vec2(h21(vec2(bo, 1.7)), h21(vec2(bo, 9.1))) - 0.5;   // lines "boil" at 8 fps
        vec2 e = 1.8 / res; vec2 u2 = uv + jit * 1.5 / res;
        float l0 = (lum(u2) * 2.0 + lum(u2 + vec2(e.x, 0.)) + lum(u2 - vec2(e.x, 0.)) + lum(u2 + vec2(0., e.y)) + lum(u2 - vec2(0., e.y))) / 6.0;
        float gx = lum(u2 + vec2(e.x, 0.)) - lum(u2 - vec2(e.x, 0.)), gy = lum(u2 + vec2(0., e.y)) - lum(u2 - vec2(0., e.y));
        float edge = smoothstep(0.05, 0.22, length(vec2(gx, gy)));
        vec2 p = vUv * res * (1080.0 / res.x) + jit * 3.0; p += 1.5 * sin(p.yx * 0.03 + bo);
        float d = clamp(1.0 - l0 * 1.25, 0.0, 1.0);
        float h1 = smoothstep(0.62, 0.86, abs(fract(dot(p, vec2(0.707, 0.707)) / 9.0) - 0.5) * 2.0);
        float h2 = smoothstep(0.66, 0.88, abs(fract(dot(p, vec2(-0.707, 0.707)) / 8.0) - 0.5) * 2.0);
        float h3 = smoothstep(0.6, 0.85, abs(fract(p.y / 6.0) - 0.5) * 2.0);
        float ink = max(edge * 0.95, max(h1 * smoothstep(0.25, 0.4, d), max(h2 * smoothstep(0.5, 0.65, d), h3 * smoothstep(0.72, 0.85, d))) * 0.75);
        float pap = h21(floor(vUv * res / 2.0)) * 0.05 + 0.03 * sin(vUv.y * 40.0 + vUv.x * 7.0);
        vec3 paper = vec3(0.97, 0.95, 0.89) - pap, lead = vec3(0.2, 0.21, 0.25);
        vec3 sk = mix(paper, lead, ink * (0.85 + 0.15 * h21(vUv * res + bo)));
        sk = mix(sk, sk * (0.55 + 0.6 * c / max(0.2, lum(uv))), sketchCol * (1.0 - ink * 0.7));   // marker wash keeps some of the hue
        g = mix(g, sk, sketch); }
      if (kaleido > 0.0) { vec3 rb = 0.5 + 0.5 * cos(6.2832 * (kR * 2.4 - time * 0.4 + vec3(0.0, 0.33, 0.67)));   // EP114: hypno colour rings
        float ring = 0.5 + 0.5 * sin(kR * 60.0 - time * 8.0); vec3 kv = g * (0.8 + 0.35 * rb) + rb * 0.08 * ring;
        kv *= 1.0 - 0.35 * smoothstep(0.25, 0.6, kR); g = mix(g, kv, kaleido); }
      if (glass > 0.0) {   // EP111: STAINED GLASS. Voronoi panes (cell px at 1080 wide), each filled with the colour at its seed, richer
        vec2 P = vUv * res * (1080.0 / res.x) / glassCell; vec2 ip = floor(P), fp = fract(P); float d1 = 9.0, d2 = 9.0; vec2 seed = vec2(0.0), sid = vec2(0.0);
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 o = vec2(float(i), float(j)); vec2 jt = 0.15 + 0.7 * vec2(h21(ip + o), h21(ip + o + 17.3)); vec2 q = o + jt - fp;
          float d = dot(q, q); if (d < d1) { d2 = d1; d1 = d; seed = ip + o + jt; sid = ip + o; } else if (d < d2) { d2 = d; } }
        vec2 suv = seed * glassCell / (res * (1080.0 / res.x)); vec3 pc = texture2D(tDiffuse, clamp(suv, 0.001, 0.999)).rgb;
        float pl = dot(pc, vec3(0.299, 0.587, 0.114)); pc = clamp(mix(vec3(pl), pc, 1.9), 0.0, 1.5); pc = floor(pc * 4.0 + 0.5) / 4.0;
        pc = max(pc, vec3(0.08, 0.05, 0.12)) * (0.8 + 0.35 * h21(sid + 3.7));
        float mot = 0.85 + 0.2 * h21(floor(vUv * res / 3.0)) + 0.1 * sin(vUv.x * 90.0 + vUv.y * 60.0 + h21(sid) * 6.0);
        vec3 gc = pc * mot * (1.25 - 0.6 * sqrt(d1));
        float edge = sqrt(d2) - sqrt(d1); float lead = 1.0 - smoothstep(0.06, 0.12, edge);
        vec3 ld = mix(vec3(0.08, 0.075, 0.07), vec3(0.32, 0.3, 0.28), smoothstep(0.03, 0.0, abs(edge - 0.045)));
        vec3 gv = mix(gc, ld, lead);
        if (glassArch > 0.0) { vec2 a = (vUv - vec2(0.5, 0.45)) * vec2(res.x / res.y, 1.0); float w = 0.25;
          float inside = step(abs(a.x), w) * step(-0.42, a.y); float top = a.y - 0.1;
          if (top > 0.0) { inside *= step(length(vec2(abs(a.x) + w * 0.6, top)), w * 1.6); }
          vec3 st = vec3(0.22, 0.2, 0.19) * (0.75 + 0.3 * h21(floor(vUv * res / vec2(90.0, 45.0))));
          st *= 0.85 + 0.15 * step(0.06, fract(vUv.y * res.y / 45.0)) * step(0.04, fract(vUv.x * res.x / 90.0 + 0.5 * step(0.5, fract(vUv.y * res.y / 90.0))));
          gv = mix(gv, st, (1.0 - inside) * glassArch); }
        g = mix(g, gv, glass); }
      if (neon > 0.0) {   // EP117: NEON-VISION. Sobel edges of the frame drawn as glowing tubes in the object's own hue (rainbow drift where grey)
        vec2 e = 1.4 / res; vec3 c0 = texture2D(tDiffuse, uv).rgb;
        float tl = lum(uv + vec2(-e.x, e.y)), tt = lum(uv + vec2(0., e.y)), tr = lum(uv + e), ll = lum(uv - vec2(e.x, 0.)), rr = lum(uv + vec2(e.x, 0.)), bl = lum(uv - e), bb = lum(uv - vec2(0., e.y)), br = lum(uv + vec2(e.x, -e.y));
        float sx = -tl - 2. * ll - bl + tr + 2. * rr + br, sy = -bl - 2. * bb - br + tl + 2. * tt + tr; float ed = smoothstep(0.05, 0.3, length(vec2(sx, sy)));
        float gw = 0.0; for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854 + 0.39; vec2 q = uv + vec2(cos(a), sin(a)) * 6.0 / res;
          gw += smoothstep(0.03, 0.18, length(vec2(lum(q + vec2(e.x, 0.)) - lum(q - vec2(e.x, 0.)), lum(q + vec2(0., e.y)) - lum(q - vec2(0., e.y))))); } gw /= 8.0;
        vec3 hv = hsv(c0); vec3 rainbow = 0.5 + 0.5 * cos(6.2832 * (vUv.y * 0.7 + vUv.x * 0.3 - time * neonHue + vec3(0.0, 0.33, 0.67)));
        vec3 own = 0.5 + 0.5 * cos(6.2832 * (hv.x - vec3(0.0, 0.333, 0.667)));
        vec3 nc = normalize(mix(rainbow, own, smoothstep(0.15, 0.45, hv.y)) + 0.05) * 1.25;
        float scan = 0.85 + 0.15 * sin(vUv.y * res.y * 1.2);
        vec3 nv = c0 * neonFill + nc * (ed * 1.7 + gw * 0.9 * neonGlow) * scan + vec3(0.0, 0.008, 0.03);
        nv += nc * 0.35 * pow(ed, 3.0);   // hot white core
        g = mix(g, nv, neon); }
      if (dream > 0.0) { vec3 gl = vec3(0.0); float wsum = 0.0;   // soft glow: 12-tap blur of the bright parts
        for (int i = 0; i < 12; i++) { float a = float(i) * 0.5236; vec2 o = vec2(cos(a), sin(a)) * (10.0 + 8.0 * mod(float(i), 2.0)) / res * (res.x / 1080.0); vec3 sm = texture2D(tDiffuse, uv + o).rgb; gl += sm * smoothstep(0.35, 1.0, lum(uv + o)) + sm * 0.25; wsum += 1.25; }
        gl /= wsum; vec3 dv = g + gl * 0.9;
        float L2 = dot(dv, vec3(0.299, 0.587, 0.114)); dv = mix(vec3(L2), dv, 0.8);
        vec3 tint = mix(vec3(1.0, 0.82, 0.95), vec3(0.78, 0.92, 1.05), vUv.y + 0.08 * sin(time + vUv.x * 4.0)); dv = dv * tint * 0.92 + vec3(0.1, 0.07, 0.12);
        vec3 rb = 0.5 + 0.5 * cos(6.2832 * (dR * 1.6 - time * 0.15 + vec3(0.0, 0.33, 0.67)));
        dv = mix(dv, dv + rb * 0.35, smoothstep(0.38, 0.7, dR) * 0.8);
        vec2 sp = vUv * res * (1080.0 / res.x) / 42.0; vec2 si = floor(sp), sf = fract(sp) - 0.5; float hs = h21(si);
        float tw = step(0.93, hs) * pow(max(0.0, sin(time * (2.0 + 3.0 * hs) + hs * 40.0)), 6.0);
        float star = tw * (smoothstep(0.08, 0.0, abs(sf.x) * (1.0 + 40.0 * abs(sf.y))) + smoothstep(0.08, 0.0, abs(sf.y) * (1.0 + 40.0 * abs(sf.x)))) ;
        dv += vec3(1.0, 0.95, 0.85) * star * 1.2;
        dv = mix(dv, vec3(1.0, 0.94, 1.0), smoothstep(0.5, 0.85, dR) * 0.55);
        g = mix(g, dv, dream); }
      if (blueprint > 0.0) { vec2 e = 1.6 / res * (res.x / 1080.0);   // EP105: BLUEPRINT
        float tl = lum(uv + vec2(-e.x, e.y)), tc = lum(uv + vec2(0., e.y)), tr = lum(uv + e), ml = lum(uv - vec2(e.x, 0.)), mr = lum(uv + vec2(e.x, 0.)), bl = lum(uv - e), bc = lum(uv - vec2(0., e.y)), br = lum(uv + vec2(e.x, -e.y));
        float sx = tr + 2.0 * mr + br - tl - 2.0 * ml - bl, sy = tl + 2.0 * tc + tr - bl - 2.0 * bc - br;
        vec3 cx = texture2D(tDiffuse, uv + vec2(e.x * 1.5, 0.)).rgb - texture2D(tDiffuse, uv - vec2(e.x * 1.5, 0.)).rgb, cy = texture2D(tDiffuse, uv + vec2(0., e.y * 1.5)).rgb - texture2D(tDiffuse, uv - vec2(0., e.y * 1.5)).rgb;
        float edge = max(smoothstep(0.10, 0.34, length(vec2(sx, sy))), smoothstep(0.14, 0.4, length(cx) + length(cy)));
        vec2 px = vUv * res * (1080.0 / res.x);
        float gmin = max(smoothstep(0.92, 1.0, 1.0 - abs(fract(px.x / 27.0) - 0.5) * 2.0), smoothstep(0.92, 1.0, 1.0 - abs(fract(px.y / 27.0) - 0.5) * 2.0));
        float gmaj = max(smoothstep(0.975, 1.0, 1.0 - abs(fract(px.x / 135.0) - 0.5) * 2.0), smoothstep(0.975, 1.0, 1.0 - abs(fract(px.y / 135.0) - 0.5) * 2.0));
        float mott = h21(floor(px / 3.0)) * 0.03 + 0.04 * sin(px.x * 0.004 + px.y * 0.003) + 0.03 * sin(px.y * 0.011);
        vec3 paper = vec3(0.06, 0.24, 0.55) + mott + vec3(0.04, 0.08, 0.12) * smoothstep(0.2, 0.9, lum(uv)) * 0.8;
        paper += vec3(0.25, 0.32, 0.4) * (gmin * 0.10 + gmaj * 0.22);
        float vis = 1.0 - smoothstep(-0.003, 0.003, (1.0 - vUv.y) - bpDraw * 1.02);
        vec3 bpc = mix(paper, vec3(0.9, 0.96, 1.0), edge * 0.95 * vis);
        float scan = exp(-pow(((1.0 - vUv.y) - bpDraw * 1.02) * 180.0, 2.0)) * step(bpDraw, 0.999);
        bpc += vec3(0.5, 0.8, 1.0) * scan * 0.8;
        g = mix(g, bpc, blueprint); }
      if (pal > 0.5) { float bay = fract(dot(floor(vUv * res / max(pixel, 1.0)), vec2(0.5, 0.25))) - 0.375; g = floor(g * pal + 0.5 + bay * 0.6) / pal;
        if (pixel > 0.5) { vec2 f = fract(vUv * res / pixel); g *= 0.86 + 0.14 * step(0.12, f.x) * step(0.12, f.y); } }
      if (drops > 0.0) { g *= 1.0 - 0.22 * dRim; g += vec3(0.55, 0.6, 0.65) * dHi * 0.35; }
      if (frost > 0.0 || frostFog > 0.0) {   // EP141: FROSTED WINDOW. Ice grows in from the frame edges (frost 0..1), a wiped clear circle (frostC, frostR), breath fog (frostFog at frostFC)
        vec2 asp = vec2(res.x / res.y, 1.0), q = vUv * asp; float ed = min(min(vUv.x, 1.0 - vUv.x) * asp.x, min(vUv.y, 1.0 - vUv.y));
        float n = fb(q * 6.0), n2 = fb(q * 22.0 + 7.3);
        float grow = frost * 0.78 - ed + 0.24 * (n - 0.5) + 0.04;
        float dcl = length((vUv - frostC) * asp); float wipe = frostR > 0.0 ? smoothstep(frostR, frostR * 0.78, dcl + 0.04 * (n2 - 0.5)) : 0.0;
        float cov = smoothstep(0.0, 0.1, grow) * (1.0 - wipe) * step(0.001, frost);
        vec3 bl = vec3(0.0); for (int i = 0; i < 8; i++) { float an = float(i) * 0.785 + n * 3.0; bl += texture2D(tDiffuse, vUv + vec2(cos(an), sin(an)) * (7.0 + 12.0 * cov) / res).rgb; } bl /= 8.0;
        float rid = 1.0 - abs(fb(q * 13.0 + vec2(n * 2.5)) * 2.0 - 1.0); rid = pow(rid, 10.0) * 0.6;
        float spark = step(0.988, h21(floor(vUv * res / 2.0))) * cov;
        vec3 ice = mix(bl, vec3(0.84, 0.92, 1.0), 0.5 + 0.25 * n) + vec3(0.9, 0.95, 1.0) * rid * 0.55 + spark * 0.7;
        float rim = frostR > 0.0 ? smoothstep(0.045, 0.0, abs(dcl - frostR * 0.86)) : 0.0;
        g = mix(g * (1.0 - 0.12 * rim), ice, cov) + vec3(0.6, 0.7, 0.8) * rim * 0.1 * (1.0 - cov);
        float fd = length((vUv - frostFC) * asp); float fogm = frostFog * smoothstep(0.34, 0.04, fd + 0.06 * (n - 0.5));
        g = mix(g, bl * 0.55 + vec3(0.42, 0.47, 0.52), fogm * 0.88); }
      if (photo > 0.0) {   // EP132: INSTANT PHOTO. The frame becomes a polaroid: white paper, a square picture window, and the picture develops
        vec2 rp = vec2((vUv.x - 0.07) / 0.86, (vUv.y - 0.38) / 0.5); vec3 pc;
        vec3 paper = vec3(0.965, 0.955, 0.93) * (0.97 + 0.03 * h21(floor(vUv * res / 3.0)));
        if (rp.x >= 0.0 && rp.x <= 1.0 && rp.y >= 0.0 && rp.y <= 1.0) {
          vec3 c = texture2D(tDiffuse, vec2(rp.x, 0.5 + (rp.y - 0.5) * 0.581)).rgb;
          float n = h21(floor(rp * 18.0) + 3.1) * 0.6 + h21(floor(rp * 5.0)) * 0.4;
          float dv = clamp(photoDev * 1.15 - 0.1 + 0.3 * (n - 0.5) * (1.0 - photoDev), 0.0, 1.0);
          float l = dot(c, vec3(0.299, 0.587, 0.114)); vec3 dvc = mix(vec3(l), c, dv * dv);
          dvc = mix(dvc, dvc * vec3(0.82, 1.0, 1.1), 1.0 - dv); dvc = (dvc - 0.5) * (0.35 + 0.65 * dv) + 0.5;
          pc = mix(vec3(0.42, 0.47, 0.5), dvc, smoothstep(0.0, 0.85, dv)); pc = pc * 0.92 + vec3(0.06, 0.04, 0.02);
          vec2 e = min(rp, 1.0 - rp); pc *= 0.75 + 0.25 * smoothstep(0.0, 0.03, min(e.x, e.y)); float vg = length(rp - 0.5); pc *= 1.0 - 0.25 * vg * vg;
        } else { float d = max(max(-rp.x, rp.x - 1.0) * 0.86, max(-rp.y, rp.y - 1.0) * 0.5); pc = paper * (1.0 - 0.12 * smoothstep(0.012, 0.0, d)); }
        g = mix(g, pc, photo); }
      if (crt > 0.0) {   // EP135: OLD CRT TELEVISION. Curved glass, aperture grille, scanlines, bezel; crtRoll = channel change; crtOff = power-off collapse
        vec2 q = vUv - 0.5; float r2 = dot(q * vec2(1.0, 1.25), q * vec2(1.0, 1.25)); vec2 cq = q * (1.0 + 0.16 * crt * r2) * (1.0 + 0.06 * crt);
        float sy = max(0.004, 1.0 - smoothstep(0.0, 0.45, crtOff) * 0.996), sx = max(0.004, 1.0 - smoothstep(0.45, 0.85, crtOff) * 0.996);
        vec2 sq = vec2(cq.x / sx, cq.y / sy); vec2 su = sq + 0.5;
        su.y = fract(su.y + crtRoll * (time * 1.7 + 0.37 * sin(time * 9.0)));
        su.x += crtRoll * 0.03 * sin(vUv.y * 90.0 + time * 40.0);
        vec3 c = texture2D(tDiffuse, clamp(su, 0.0, 1.0)).rgb;
        vec3 cb = (texture2D(tDiffuse, clamp(su + vec2(2.5, 0.0) / res, 0.0, 1.0)).rgb + texture2D(tDiffuse, clamp(su - vec2(2.5, 0.0) / res, 0.0, 1.0)).rgb) * 0.5;
        c = mix(c, max(c, cb), 0.5);
        float st = h21(floor(vUv * res / 3.0) + floor(time * 30.0) * 7.31); c = mix(c, vec3(st), crtRoll * 0.65);
        float band = smoothstep(0.08, 0.0, abs(fract(su.y * 0.5 + time * 0.25) - 0.5)) * 0.06; c += band;
        float px = gl_FragCoord.x * 1080.0 / res.x; float m = mod(floor(px / 2.0), 3.0);
        vec3 grille = m < 0.5 ? vec3(1.0, 0.78, 0.78) : m < 1.5 ? vec3(0.78, 1.0, 0.78) : vec3(0.78, 0.78, 1.0);
        float lines = 0.8 + 0.2 * sin(su.y * 3.14159 * 2.0 * 320.0); c = pow(c, vec3(1.25)) * grille * lines * 1.45;
        c *= 1.0 + 2.5 * smoothstep(0.0, 0.5, crtOff);
        vec2 e = 0.5 - abs(cq); float inside = smoothstep(0.0, 0.012, min(e.x, e.y * 0.85));
        float rr = length(max(abs(cq) - vec2(0.44, 0.45), 0.0)); inside *= smoothstep(0.062, 0.05, rr);
        float on = step(abs(cq.x), sx * 0.5) * step(abs(cq.y), sy * 0.5); if (crtOff > 0.0) c *= on;
        if (crtOff > 0.84) { float dd = length(q * vec2(1.0, 1.8)); c = vec3(0.85, 0.95, 1.0) * smoothstep(0.03, 0.0, dd) * (1.0 - smoothstep(0.85, 1.0, crtOff)) * 3.0; }
        c *= 1.0 - 0.55 * smoothstep(0.08, 0.32, r2);
        float gl = smoothstep(0.35, 0.0, length(q - vec2(-0.22, 0.3))) * 0.07; vec3 glass = vec3(0.13, 0.15, 0.14) * (crtOff > 0.0 ? 1.0 : 0.25);
        c = mix(glass, c, crtOff > 0.0 ? max(on, step(0.84, crtOff)) : 1.0) + gl;
        float bz = length(q * vec2(1.0, 0.75)); vec3 bezel = vec3(0.09, 0.075, 0.065) * (0.8 + 0.5 * smoothstep(0.75, 0.2, bz)) + 0.03 * h21(floor(vUv * res / 2.0));
        bezel *= 1.0 - 0.6 * smoothstep(0.03, 0.0, rr - 0.062) * step(0.0, rr - 0.062);
        g = mix(g, mix(bezel, c, inside), crt); }
      if (led > 0.0) {   // EP129: LED JUMBOTRON. The frame is resampled on a grid of round diodes with R/G/B sub-diodes, a soft halo and a refresh band
        float cpx = ledCell * res.x / 1080.0; vec2 pc = uv * res / cpx; vec2 ci = floor(pc), cf = fract(pc) - 0.5; vec2 cuv = (ci + 0.5) * cpx / res;
        vec3 cc = (texture2D(tDiffuse, cuv).rgb * 2.0 + texture2D(tDiffuse, cuv + vec2(0.3, 0.0) * cpx / res).rgb + texture2D(tDiffuse, cuv - vec2(0.3, 0.0) * cpx / res).rgb) / 4.0;
        cc = floor(cc * 7.0 + 0.5) / 7.0;
        float sx = cf.x * 3.0 + 1.5; float sub = floor(clamp(sx, 0.0, 2.999)); vec3 subM = sub < 0.5 ? vec3(1.0, 0.12, 0.12) : sub < 1.5 ? vec3(0.12, 1.0, 0.12) : vec3(0.12, 0.12, 1.0);
        float d = length(vec2((fract(sx) - 0.5) * 0.55, cf.y)); float dot_ = smoothstep(0.36, 0.2, d) * smoothstep(0.5, 0.42, abs(cf.y));
        float halo = smoothstep(0.75, 0.0, length(cf)) * 0.35;
        float band = 1.0 - 0.18 * smoothstep(0.06, 0.0, abs(fract(vUv.y * 0.5 - time * 0.9) - 0.5));
        vec3 lc = cc * (subM * dot_ * 2.6 + halo) * band;
        g = mix(g, lc, led); }
      if (crack > 0.0) {   // EP126: CRACKED LENS. Radial cracks + ring cracks round crackC; every shard refracts the picture a little
        vec2 ar = vec2(res.x / res.y, 1.0); vec2 cp = (uv - crackC) * ar; float cr = length(cp), ca0 = atan(cp.y, cp.x);
        const float NR = 15.0; float sd = crackSeed * 7.31; float best = 1.0, rayEnd = 0.0; float sec = 0.0;
        for (int i = 0; i < 15; i++) { float fi = float(i); float ai = (fi + 0.5 + 0.7 * (h21(vec2(fi, sd)) - 0.5)) * 6.2831853 / NR - 3.14159265;
          float wig = 0.05 * sin(cr * 38.0 + fi * 2.1) + 0.03 * sin(cr * 91.0 + fi);
          float da = abs(mod(ca0 - ai - wig + 3.14159265, 6.2831853) - 3.14159265); float L = crack * (0.25 + 0.75 * h21(vec2(fi, sd + 3.0)));
          float dd = cr * sin(min(da, 1.5707)) / ar.x; if (da < 1.5707 && cr < L) { float w = mix(1.0, 0.25, cr / max(L, 1e-3)); best = min(best, dd / w); }
          if (da < 3.14159265 / NR) sec = fi; }
        float ringD = 1.0, ring = 0.0;
        for (int k = 1; k < 5; k++) { float fk = float(k); float Rk = (0.045 + 0.05 * fk) * (0.8 + 0.4 * h21(vec2(sec, fk + sd))) * crack; float dr = abs(cr - Rk) / ar.x;
          if (cr > Rk) ring = fk; if (Rk < crack * 0.42) ringD = min(ringD, dr); }
        float px = 1.0 / res.y; float line = smoothstep(2.2 * px, 0.4 * px, best) + 0.8 * smoothstep(1.8 * px, 0.3 * px, ringD);
        float shadow = smoothstep(4.5 * px, 1.5 * px, best) - smoothstep(1.5 * px, 0.4 * px, best);
        vec2 sid = vec2(sec, ring + sd); vec2 off = (vec2(h21(sid), h21(sid + 4.1)) - 0.5) * 0.012 * crack * step(0.0, crack * 0.6 - cr);
        vec3 sh = vec3(texture2D(tDiffuse, uv + off * 1.1).r, texture2D(tDiffuse, uv + off).g, texture2D(tDiffuse, uv + off * 0.9).b);
        sh *= 0.92 + 0.16 * h21(sid + 9.0) * step(cr, crack * 0.6); g = mix(g, sh, clamp(crack * 3.0, 0.0, 1.0));
        float core = smoothstep(0.045 * crack, 0.0, cr / ar.x); float dust = h21(floor(uv * res / 3.0) + sd);
        g = mix(g, vec3(0.92) * (0.7 + 0.3 * dust), core * 0.85);
        g = mix(g, g * 0.45, clamp(shadow, 0.0, 1.0) * 0.6); g = mix(g, vec3(0.97, 0.98, 1.0), clamp(line, 0.0, 1.0) * 0.85); }
      if (turbo > 0.0) {   // EP123: TURBO. Zoom (radial) blur toward turboC, RGB split along the rays, anime speed lines, bright core
        vec2 tv = uv - turboC; float tr = length(tv * vec2(res.x / res.y, 1.0)); vec3 zb = vec3(0.0); float zw = 0.0;
        for (int i = 0; i < 16; i++) { float fi = float(i) / 15.0; float sc = 1.0 - turbo * 0.16 * fi * smoothstep(0.05, 0.5, tr); float wgt = 1.0 - 0.6 * fi;
          zb.r += texture2D(tDiffuse, turboC + tv * (sc - 0.012 * turbo * fi)).r * wgt; zb.g += texture2D(tDiffuse, turboC + tv * sc).g * wgt; zb.b += texture2D(tDiffuse, turboC + tv * (sc + 0.012 * turbo * fi)).b * wgt; zw += wgt; }
        zb /= zw;
        float an = atan(tv.y * res.y / res.x, tv.x); float sector = floor((an + 3.14159) / 6.28318 * 160.0); float hs = h21(vec2(sector, floor(time * 15.0)));
        float lnk = step(0.8, hs) * smoothstep(0.22 + 0.2 * hs, 0.75, tr) * turboLines;
        float edge = fract((an + 3.14159) / 6.28318 * 160.0); lnk *= smoothstep(0.5, 0.15, abs(edge - 0.5));
        zb = mix(zb, vec3(1.0), lnk * 0.75 * turbo);
        zb += vec3(1.0, 0.95, 0.85) * 0.25 * turbo * smoothstep(0.25, 0.0, tr);
        zb *= 1.0 - 0.35 * turbo * smoothstep(0.45, 0.9, tr);
        g = mix(g, zb, clamp(turbo * 1.2, 0.0, 1.0)); }
      if (film > 0.0) { float ff = floor(time * filmFps);   // EP120: OLD FILM (silent-movie reel)
        float L = smoothstep(0.03, 0.92, dot(g, vec3(0.299, 0.587, 0.114)));
        float flick = 1.0 + 0.16 * (h21(vec2(ff, 9.0)) - 0.5);
        vec3 fv = mix(vec3(L), vec3(L * 1.06 + 0.03, L * 0.94 + 0.01, L * 0.74), filmSepia) * flick;
        vec2 gp = floor(vUv * res * (1080.0 / res.x) / 2.0); fv += (h21(gp + ff * 3.17) - 0.5) * 0.13;
        for (int i = 0; i < 3; i++) { float hs = h21(vec2(ff, float(i) * 7.0 + 0.5)); if (hs < 0.55) {
          float x = h21(vec2(floor(ff / 4.0) * 0.37 + float(i), 2.0)) + 0.01 * (h21(vec2(ff, float(i) + 3.0)) - 0.5);
          float w = (0.8 + 1.6 * h21(vec2(ff, float(i) + 11.0))) / res.x * (res.x / 1080.0);
          float d = abs(vUv.x - x - 0.002 * sin(vUv.y * 17.0 + ff));
          float seg_ = step(h21(vec2(ff, float(i) + 21.0)) * 0.6, fract(vUv.y * 0.7 + h21(vec2(ff, float(i))))); 
          fv = mix(fv, vec3(hs < 0.3 ? 0.93 : 0.06), smoothstep(w * 1.6, 0.0, d) * 0.75 * seg_); } }
        vec2 dp = vUv * res * (1080.0 / res.x) / 48.0; vec2 di = floor(dp), df = fract(dp) - 0.5; float hd = h21(di + ff * 1.91);
        if (hd > 0.988) { float r = 0.06 + 0.22 * h21(di + ff); fv = mix(fv, vec3(h21(di * 3.0 + ff) > 0.5 ? 0.95 : 0.04), smoothstep(r, r * 0.4, length(df * vec2(1.0, 0.6 + h21(di + 9.0)))) * 0.85); }
        fv *= 1.0 - 0.5 * smoothstep(0.22, 0.72, length(dc * vec2(1.0, 0.72)));
        vec2 q = abs(dc) * 2.0 - vec2(0.9, 0.95); float rr = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.03; fv *= smoothstep(0.07, 0.0, rr);
        g = mix(g, fv, film); }
      g += (h21(vUv * res + fract(time * 7.3) * 91.7) - 0.5) * grain;
      g *= 1.0 - vig * smoothstep(0.35, 0.85, length(dc * vec2(1.0, 1.6)));
      if (fish > 0.0) { g *= 1.0 - 0.55 * smoothstep(0.55, 1.0, fr); g += vec3(0.25, 0.3, 0.35) * smoothstep(0.9, 0.98, fr) * (1.0 - smoothstep(0.98, 1.0, fr)) * (0.6 + 0.4 * dc.y);
        g *= 1.0 - smoothstep(0.985, 1.0, fr); }
      vec2 a = (vUv - wipeC) * vec2(res.x / res.y, 1.0); if (twin > 0.0) { a.x = abs(a.x) - twin; } float sw = smoothstep(wipeR - 0.04, wipeR + 0.04, length(a)); float m = mixK * (wipeInv > 0.5 ? 1.0 - sw : sw);
      gl_FragColor = vec4(mix(src.rgb, clamp(g, 0.0, 1.0), m), 1.0);
    }` });
gradePass.enabled = false; composer.addPass(gradePass);
/* EP75 visuals upgrade: GRADE.thermal (0..1) = thermal camera. Luminance (lightly blurred) is mapped to an "ironbow" false-colour palette
   (black-violet cold -> magenta -> orange -> white hot) with faint scan bands. Heat is brightness, so in a thermal shot darken the world
   (exposure / lights down) and call heatUp(objects, k) to make warm bodies glow: it sets an emissive on every mesh under them (k 0..1, a
   colder value for cold bodies), heatUp(objects, 0) restores them. minL: skip materials darker than this (keeps pupils and
   outlines dark when it is used as a frost / glow tint). */
function heatUp(objs, k, col = "#ffffff", minL = 0) { for (const o of objs) o.traverse((m) => { if (!m.isMesh || !m.material) return; const ms = Array.isArray(m.material) ? m.material : [m.material];
  ms.forEach((mt) => { if (!mt.emissive) return; if (minL > 0 && k > 0 && mt.color && (mt.color.r * 0.2126 + mt.color.g * 0.7152 + mt.color.b * 0.0722) < minL) { if (mt.userData.em0) { mt.emissive.copy(mt.userData.em0.c); mt.emissiveIntensity = mt.userData.em0.i; } return; } if (!mt.userData.em0) mt.userData.em0 = { c: mt.emissive.clone(), i: mt.emissiveIntensity }; if (k <= 0) { mt.emissive.copy(mt.userData.em0.c); mt.emissiveIntensity = mt.userData.em0.i; } else { mt.emissive.set(col); mt.emissiveIntensity = k; } }); }); }
/* EP78 visuals upgrade: GRADE.tilt (0..1) = TILT-SHIFT MINIATURE. Everything outside a sharp horizontal band (centre tiltY, half-width tiltW,
   in screen 0..1 from the bottom) gets a growing 24-tap disc blur (up to ~1.8 % of the frame height at tilt 1, bright taps weigh more, so
   lights bloom into bokeh). With sat ~1.4 and contrast ~1.15 and a high camera looking down, a real set reads as a tiny model. ----------- */
/* EP84 visuals upgrade: GRADE.drops (0..1 = how wet) + dropSlide = RAIN ON THE LENS. Three layers of procedural round droplets (hashed
   cells, big ones in front) sit on the glass; each drop is a tiny lens that refracts the frame upside-down inside it, gets a dark rim and a
   specular highlight; the front layer slides down per column (dropSlide = speed) and some columns leave a wet trail. Works on any shot:
   storm, car wash, sprinkler, sneezing pineapple. GRADE.set({drops: 0.6, t}) (t drives the sliding). ---------------------------------- */
/* EP141 visuals upgrade: GRADE.frost (0..1) = FROSTED WINDOW. Ice grows in from the frame edges with a ragged fbm front: behind it the
   scene is blurred and whitened, with feathery ridged crystals and glints. frostC [u,v] + frostR (screen heights) = a circle wiped clear
   with a wet rim; frostFog (0..1) at frostFC = a breath fog patch. Animate frost for the freeze, frostR for the wipe. Uses GRADE.t. */
/* EP135 visuals upgrade: GRADE.crt (0..1) + crtRoll (0..1) + crtOff (0..1) = OLD CRT TELEVISION. The frame is shown on a curved tube:
   barrel bulge, rounded corners in a dark plastic bezel, an RGB aperture grille, 320 scanlines, a soft rolling hum band and a glass
   reflection. crtRoll = channel change: the picture rolls vertically, tears sideways and drowns in static. crtOff = power-off: the
   picture flares and squashes to a bright horizontal line (0..0.45), then to a dot (0.45..0.85) that fades out (to 1). Uses GRADE.t. */
/* EP132 visuals upgrade: GRADE.photo (0..1) + photoDev (0..1) = INSTANT PHOTO. The whole frame becomes a polaroid print: off-white paper,
   a square picture window (x 7..93 %, y 12..62 % from the top, the middle square of the scene) and a thick bottom margin for a caption.
   photoDev 0 = blank blue-grey; the picture then develops in blotches: shadows first, low contrast and cold, then full colour with a
   faded warm cast, an inner edge shade and a soft vignette. */
/* EP129 visuals upgrade: GRADE.led (0..1) + ledCell (diode pitch in 1080p px, default 10) = LED JUMBOTRON / stadium screen. Each cell
   samples the frame at its centre (3 taps), quantises to 8 levels, and lights three round sub-diodes R | G | B with a soft halo, black
   gaps between cells and a slow refresh band rolling up the screen (uses GRADE.t). Use it on a "fan cam" shot and draw the screen's
   graphics (FAN CAM / KISS CAM / REPLAY frames) in the 2D overlay on top. ------- */
/* EP126 visuals upgrade: GRADE.crack (0..1 = how far the cracks have run) = CRACKED CAMERA LENS. Around crackC (screen uv) 15
   jittered radial cracks (wiggly, thinning toward their tips, each its own length) and up to 4 broken ring cracks; the picture
   in every shard (sector x ring) is shifted a little with a slight RGB split and its own brightness, so the glass reads as broken;
   a pulverised white core at the impact, a dark edge beside every line. crackSeed picks another pattern. Animate crack 0 -> 1 in
   ~0.15 s on the hit (and shake the camera) — it stays for the rest of the shot. ------- */
/* EP123 visuals upgrade: GRADE.turbo (0..1) = TURBO / warp speed. A 16-tap zoom blur toward turboC (screen uv, default centre:
   put it on the vanishing point), stronger with distance from the centre so the target stays sharp; R and B are sampled at slightly
   different scales (chromatic split along the rays); 160 angular sectors flicker anime speed lines at 15 Hz (turboLines 0..1);
   a warm glow in the core and darkened edges. Pair it with a camera FOV kick (50 -> 85) and a camera shake for the boost. -------- */
/* EP120 visuals upgrade: GRADE.film (0..1) = OLD FILM / silent movie. Everything is re-rolled per film frame (filmFps, default 18, so
   it judders against 30 fps): gate weave (the whole picture hops a few px), exposure flicker, coarse 2 px grain, 0-3 vertical
   scratches (light or dark, broken into segments, slowly wandering), dust specks and hairs, a heavy oval vignette and the
   rounded corners of the film gate. Contrast-stretched luminance tinted to sepia by filmSepia (0 = black and white).
   For the undercranked look also quantize the scene time in the tail (ts = floor(ts * 12) / 12). ------------ */
/* EP117 visuals upgrade: GRADE.neon (0..1) = NEON-VISION / vector glow. A 3x3 Sobel on the frame's luminance gives thin edges; 8 taps
   on a ring 6 px out give a soft halo; both are drawn in the object's own hue (saturated pixels) or a slow rainbow drift (grey ones,
   neonHue = drift speed), with faint scanlines and a hot core on strong edges. neonFill (0..1) keeps that much of the original frame
   underneath (0 = pure black), neonGlow scales the halo. Good for goggles POVs, blackouts, "inside the computer" scenes. ------------ */
/* EP114 visuals upgrade: GRADE.kaleido (0..1) = KALEIDOSCOPE / HYPNOSIS. UV stage: polar coordinates round the centre, the angle folded
   into kaleN mirrored wedges (kaleRot spins it), with a rippling twist that runs outwards and a slow zoom pulse; mirror-wrapped so it never
   samples off-screen. Colour stage: rainbow rings that drift outwards, fine pulsing hypno rings and a darker rim. Ramp it for "you are
   getting sleepy", trips, dizzy hits; spin kaleRot with time. ------------------------------------------------------------------------ */
/* EP111 visuals upgrade: GRADE.glass (0..1) = STAINED GLASS. Screen-space Voronoi panes (glassCell px at 1080 wide); each pane takes the
   scene colour at its seed, saturated x1.9 and posterized to 4 tones, with seedy-glass mottling and a bright heart (light shining through).
   Panes are joined by dark lead came with a thin highlight. glassArch 1 frames it as a pointed gothic window in a stone-block wall.
   Use for legends, flashbacks and "the story as told in church". ------------------------------------------------------------------- */
/* EP108 visuals upgrade: GRADE.dream (0..1) = DREAM SEQUENCE. UV stage: the picture swirls around the centre more and more towards the
   edges (angle ~ sin(time + r)), plus a slow liquid wobble (dreamWob 0..1 scales both). Colour stage: a soft 12-tap glow added on top,
   slightly desaturated pastel grade (pink at the bottom to sky blue at the top), a rainbow halo near the edges, twinkling four-point
   sparkles on a 42 px grid and a milky white vignette. Ramp dream 0 -> 1 to fall asleep, 1 -> 0 to wake up. ---------------------- */
/* EP105 visuals upgrade: GRADE.blueprint (0..1) = THE PLAN ON BLUEPRINT PAPER. A Sobel on luminance plus a colour-difference edge
   (so a red fruit on a red wall still gets its outline) draws white technical lines on deep-blue paper with a fine 27 px grid, a major
   135 px grid and a mottled cyanotype tint; brighter areas are a touch lighter. bpDraw (0..1) reveals the drawing top-to-bottom behind a
   glowing scan line (1 = fully drawn). Pair it with mixK to fade blueprint -> real shot. Put arrows/labels on the 2D overlay. ----- */
/* EP102 visuals upgrade: GRADE.vhs (0..1) = HOME VIDEO ON VHS. 480-line look: every line wobbles a little, a tracking band rolls up the
   picture (lines jitter sideways and fill with snow), head-switching noise tears the bottom 2.5 %, luma is a little soft while chroma is
   smeared ~30 px and late (YIQ, colour bleeding to the right), slightly lifted blacks and warm/blue cast, grain and scanlines. vhsRew (0..1)
   = REWIND/FAST-SEARCH: more and faster tracking bands, white streaks and a vertical shake. Draw the camcorder OSD (PLAY, REC dot, date
   stamp) on the 2D overlay. -------------------------------------------------------------------------------------------------------- */
/* EP99 visuals upgrade: GRADE.ascii (0..1) = ASCII TERMINAL. The frame is cut into character cells (asciiCell 1080p pixels wide, 1.6x
   tall); each cell's luminance picks a glyph from " .:-=+*#%@" (a canvas atlas, tAscii) drawn in phosphor green (asciiCol 0) or in the
   cell's own colour (asciiCol 1), with faint scanlines. asciiRain (0..1) adds falling columns of bright random glyphs ("code rain") at
   per-column speeds from GRADE.t. Mix with mixK / wipeR for "the world turns into code" transitions; small cells (8-10) keep faces
   readable, big ones (20+) are pure texture. ------------------------------------------------------------------------------------------ */
/* EP96 visuals upgrade: GRADE.glitch (0..1) = DIGITAL GLITCH, re-rolled 12 times a second from GRADE.t: random horizontal rows tear and
   slide sideways, 24 px macroblocks get corrupted (sampled from a wrong spot, colour depth crushed to 4 levels, cold tint), a red/blue
   channel split that jumps on torn rows, thin white-noise lines, scan flicker and an occasional channel-swap flash. Small values (0.1-0.3)
   for a jammed CCTV feed, 1 for a full meltdown; ramp it with mixK or on/off per frame for "signal lost" moments. --------------------- */
/* EP93 visuals upgrade: GRADE.paint (0..1) = OIL PAINTING. A 4-sector Kuwahara filter (16 taps per quadrant, radius paintR 1080p
   pixels, default 7) flattens each area into the colour of its calmest neighbourhood while keeping edges hard, like dabs of paint; short
   brush strokes (a hash grid stretched along the local edge direction) and a canvas weave modulate the brightness, a luminance emboss
   adds impasto highlights from the top left, saturation goes up 18 % and paintWarm (0..1) adds an old yellow varnish. Use it for
   "this is a painting" shots, a museum heist, or mixK/wipeR to let a scene dry into a canvas. --------------------------------------- */
/* EP90 visuals upgrade: GRADE.sketch (0..1) = PENCIL STORYBOARD. Lightly blurred luminance picks up to three hatch layers (diagonal,
   cross-diagonal, horizontal) as it gets darker, Sobel edges become pencil outlines, everything sits on warm paper with grain and soft
   fibre bands, and the whole drawing "boils" (lines jitter + wobble to a new random offset 8 times a second) like hand-drawn frames.
   sketchCol (0..1) adds a marker wash that keeps some of the original hue between the lines. Combine with wipeR/wipeInv to have the
   drawing grow out of a point, or mixK to fade from sketch to the real colour shot. --------------------------------------------- */
/* EP87 visuals upgrade: GRADE.nvg (0..1) = NIGHT-VISION GOGGLES. Lightly blurred luminance is amplified with auto-gain
   (1 - exp(-L * nvgGain), so a near-black room still reads), mapped to green phosphor, with per-2px sensor noise that is strongest in the
   dark, scan bands and a faint flicker. Bright sources (> ~0.6) bloom into a 12-tap halo and burn to white-violet: switching a lamp on
   in an NVG shot is the classic "blinded" gag. nvgR (height units, e.g. 0.42) adds the round tube mask with a faint green rim.
   Light the scene dim but not black (ambient ~0.15): pure black amplifies to pure noise. ------------------------------------------ */
/* EP81 visuals upgrade: GRADE.pixel (block size in 1080p pixels, e.g. 14) + GRADE.pal (colour levels per channel, e.g. 4) = 8-BIT GAME LOOK.
   The frame is sampled once per block (hard pixels), quantised to pal levels with an ordered (Bayer-like) dither, and every block gets a
   thin dark grid line like an old LCD/CRT pixel. Pair it with a pixel-font HUD (score, lives) drawn on the 2D overlay. -------------------------- */
function applyGrade() {
  gradePass.enabled = BLOOM && GRADE.on; if (!gradePass.enabled) return; const u = gradePass.uniforms, G = GRADE;
  u.sat.value = G.sat; u.keepHue.value = G.keepHue; u.keepW.value = G.keepW; u.contrast.value = G.contrast; u.lift.value.set(...G.lift); u.gain.value.set(...G.gain); u.temp.value = G.temp; u.sepia.value = G.sepia;
  u.drops.value = G.drops; u.dropSlide.value = G.dropSlide; u.grain.value = G.grain; u.ca.value = G.ca; u.vig.value = G.vig; u.mixK.value = G.mixK; u.wipeC.value.set(...G.wipeC); u.wipeR.value = G.wipeR; u.time.value = G.t; u.poster.value = G.poster; u.ink.value = G.ink; u.dots.value = G.dots; u.wipeInv.value = G.wipeInv; u.xray.value = G.xray; u.twin.value = G.twin; u.haze.value = G.haze; u.hazeY.value = G.hazeY; u.hazeW.value = G.hazeW; u.mir.value = G.mir; u.fish.value = G.fish; u.fishR.value = G.fishR; u.thermal.value = G.thermal; u.tilt.value = G.tilt; u.tiltY.value = G.tiltY; u.tiltW.value = G.tiltW; u.pixel.value = G.pixel * SCALE; u.pal.value = G.pal; u.nvg.value = G.nvg; u.nvgGain.value = G.nvgGain; u.nvgR.value = G.nvgR; u.sketch.value = G.sketch; u.sketchCol.value = G.sketchCol; u.xcol.value.set(...G.xcol);
  u.paint.value = G.paint; u.paintR.value = G.paintR; u.paintWarm.value = G.paintWarm;
  u.glitch.value = G.glitch; u.ascii.value = G.ascii; u.asciiCell.value = G.asciiCell; u.asciiCol.value = G.asciiCol; u.asciiRain.value = G.asciiRain; u.vhs.value = G.vhs; u.vhsRew.value = G.vhsRew; u.blueprint.value = G.blueprint; u.bpDraw.value = G.bpDraw; u.dream.value = G.dream; u.dreamWob.value = G.dreamWob; u.glass.value = G.glass; u.glassCell.value = G.glassCell; u.glassArch.value = G.glassArch; u.kaleido.value = G.kaleido; u.kaleN.value = G.kaleN; u.kaleRot.value = G.kaleRot; u.neon.value = G.neon; u.neonHue.value = G.neonHue; u.neonGlow.value = G.neonGlow; u.neonFill.value = G.neonFill; u.film.value = G.film; u.filmSepia.value = G.filmSepia; u.filmFps.value = G.filmFps; u.turbo.value = G.turbo; u.turboC.value.set(G.turboC[0], G.turboC[1]); u.turboLines.value = G.turboLines; u.crack.value = G.crack; u.crackC.value.set(G.crackC[0], G.crackC[1]); u.crackSeed.value = G.crackSeed; u.led.value = G.led; u.ledCell.value = G.ledCell; u.photo.value = G.photo; u.photoDev.value = G.photoDev; u.crt.value = G.crt; u.crtOff.value = G.crtOff; u.crtRoll.value = G.crtRoll; u.frost.value = G.frost; u.frostC.value.set(G.frostC[0], G.frostC[1]); u.frostR.value = G.frostR; u.frostFog.value = G.frostFog; u.frostFC.value.set(G.frostFC[0], G.frostFC[1]);
}
/* ---------- EP66 visuals upgrade: GOD RAYS (screen-space light shafts). RAYS.on = true and RAYS.at = a world point (the sun, a skylight,
   a lamp): every pixel marches 48 steps toward that point's screen position and gathers the bright pixels it crosses (above thr), with a
   decay per step, so bright openings smear into beams through dust and between occluders (trees, bars, bodies cut the beams). strength,
   decay (0.9..0.98), thr (display-space brightness 0..1), col tint. Runs after the OutputPass and before the grade. Fades out when the
   light point leaves the frame (edge) and is off when it is behind the camera. ---------- */
const RAYS = { on: false, at: null, strength: 0.9, decay: 0.955, thr: 0.62, col: [1.0, 0.92, 0.75], len: 0.85 };
const raysPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, c: { value: new THREE.Vector2(0.5, 0.5) }, strength: { value: 0 }, decay: { value: 0.955 }, thr: { value: 0.62 }, col: { value: new THREE.Vector3(1, 0.92, 0.75) }, len: { value: 0.85 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 c; uniform float strength, decay, thr, len; uniform vec3 col; varying vec2 vUv;
    void main(){ vec4 src = texture2D(tDiffuse, vUv); vec2 d = (c - vUv) * len / 48.0; vec2 p = vUv; float w = 1.0, acc = 0.0;
      for (int i = 0; i < 48; i++) { p += d; vec3 s = texture2D(tDiffuse, clamp(p, 0.0, 1.0)).rgb; float b = max(0.0, dot(s, vec3(0.3333)) - thr) / (1.0 - thr); acc += b * w; w *= decay; }
      gl_FragColor = vec4(src.rgb + col * acc * strength / 12.0, 1.0); }` });
raysPass.enabled = false; composer.insertPass(raysPass, composer.passes.indexOf(gradePass));
const _rv = new THREE.Vector3();
function applyRays() {
  raysPass.enabled = BLOOM && RAYS.on && !!RAYS.at; if (!raysPass.enabled) return;
  _rv.copy(RAYS.at).project(camera); const behind = _rv.z > 1; const u = raysPass.uniforms;
  const ex = Math.max(0, Math.abs(_rv.x) - 1), ey = Math.max(0, Math.abs(_rv.y) - 1); const fade = behind ? 0 : Math.max(0, 1 - 1.2 * Math.max(ex, ey));
  u.c.value.set(_rv.x * 0.5 + 0.5, _rv.y * 0.5 + 0.5); u.strength.value = RAYS.strength * fade; u.decay.value = RAYS.decay; u.thr.value = RAYS.thr; u.col.value.set(...RAYS.col); u.len.value = RAYS.len;
  raysPass.enabled = fade > 0.01;
}
/* EP138 visuals upgrade: presentSplit(views, o) = SPLIT SCREEN. Each view {pos, look, fov, before?(), after?(info)} is rendered with the full
   pipeline (present(), grade included) and shown in its own horizontal band, the bands separated by slanted comic-style dividers (o.angle,
   default -0.1 rad; o.border px at 1080 wide, default 12; o.col divider colour). o.k = per-band 0..1: a band's height grows with ss(k) (the
   others make room) while it slides in from the left/right (alternating), so adding a caller to the conversation pushes the stack. Each
   band shows the CENTRE of its view's 9:16 frame, so frame the subject in the middle (tight fov for 3-4 bands). after(info) gets
   {i, dx, cy, top, bot} in canvas px to draw a name tag. Draws straight into octx: call it instead of present() + drawImage. */
function presentSplit(views, o = {}) {
  const g = octx, w = out.width, h = out.height, n = views.length, tn = Math.tan(o.angle ?? -0.1), bw = (o.border ?? 12) * w / 1080;
  const ks = views.map((v, i) => Math.max(0, Math.min(1, (o.k && o.k[i] !== undefined) ? o.k[i] : 1))), wt = ks.map((k) => k * k * (3 - 2 * k)), tot = wt.reduce((a, b) => a + b, 0) || 1;
  const cum = [0]; wt.forEach((x) => cum.push(cum[cum.length - 1] + x / tot));
  const yAt = (i, x) => (i <= 0 ? -h : i >= n ? 2 * h : h * cum[i] + (x - w / 2) * tn);
  g.fillStyle = o.bg || "#0b0912"; g.fillRect(0, 0, w, h);
  views.forEach((v, i) => { if (wt[i] <= 0.001) return;
    if (v.before) v.before();
    camera.fov = v.fov || 40; camera.updateProjectionMatrix(); camera.position.copy(v.pos); camera.lookAt(v.look);
    present();
    const dx = (1 - wt[i]) * w * (i % 2 ? 1 : -1), top = Math.max(0, yAt(i, w / 2)), bot = Math.min(h, yAt(i + 1, w / 2)), cy = (top + bot) / 2;
    g.save(); g.translate(dx, 0); g.beginPath(); g.moveTo(-10, yAt(i, -10)); g.lineTo(w + 10, yAt(i, w + 10)); g.lineTo(w + 10, yAt(i + 1, w + 10)); g.lineTo(-10, yAt(i + 1, -10)); g.closePath(); g.clip();
    g.drawImage(renderer.domElement, 0, cy - h / 2); g.restore();
    if (v.after) v.after({ i, dx, cy, top, bot }); });
  g.save(); for (let i = 1; i < n; i++) { if (wt[i - 1] <= 0.001 || wt[i] <= 0.001) continue; g.beginPath(); g.moveTo(-10, yAt(i, -10)); g.lineTo(w + 10, yAt(i, w + 10));
    g.lineWidth = bw + 10 * w / 1080; g.strokeStyle = "#0b0912"; g.stroke(); g.lineWidth = bw; g.strokeStyle = o.col || "#ffffff"; g.stroke(); } g.restore();
}
/* EP144 visuals upgrade: presentAnaglyph(v, o) = RED/CYAN 3D. The view {pos, look, fov} is rendered twice with the full pipeline, from two
   eyes o.sep metres apart (default 0.22, a cartoon-wide base) along the camera's right vector, both toed in on o.conv metres ahead (default:
   the look point = zero parallax there; nearer things float out of the screen, farther ones sink in). The left eye keeps only red, the right
   only green+blue, and they are added: a real stereo pair for red/cyan glasses, and without glasses the classic doubled red/cyan fringes
   that grow with distance from the convergence plane. o.k 0..1 scales the separation (animate it for "taking the glasses off"; 0 = a normal
   mono frame). o.gray 0..1 (default 0.3) desaturates first (half-colour anaglyph, less red/cyan rivalry). v.before(eye) runs before each eye
   (eye -1 left, +1 right). Draws straight into octx: call it instead of present() + drawImage. */
const _anaA = document.createElement("canvas"), _anaB = document.createElement("canvas");
function presentAnaglyph(v, o = {}) {
  const g = octx, w = out.width, h = out.height, k = Math.max(0, Math.min(1, o.k ?? 1)), sep = (o.sep ?? 0.22) * k, gray = o.gray ?? 0.3;
  camera.fov = v.fov || 40; camera.updateProjectionMatrix();
  const look = v.look.clone(), fwd = look.clone().sub(v.pos).normalize(), right = fwd.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
  const conv = o.conv ? v.pos.clone().add(fwd.clone().multiplyScalar(o.conv)) : look;
  if (sep < 0.002) { camera.position.copy(v.pos); camera.lookAt(look); if (v.before) v.before(0); present(); g.drawImage(renderer.domElement, 0, 0); return; }
  for (const [cv, s] of [[_anaA, -1], [_anaB, 1]]) {
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    camera.position.copy(v.pos).addScaledVector(right, s * sep / 2); camera.lookAt(conv); if (v.before) v.before(s); present();
    const c = cv.getContext("2d"); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.drawImage(renderer.domElement, 0, 0);
    if (gray > 0) { c.globalCompositeOperation = "saturation"; c.globalAlpha = gray; c.fillStyle = "#808080"; c.fillRect(0, 0, w, h); c.globalAlpha = 1; }
    c.globalCompositeOperation = "multiply"; c.fillStyle = s < 0 ? "#ff0000" : "#00ffff"; c.fillRect(0, 0, w, h); c.globalCompositeOperation = "source-over"; }
  g.save(); g.globalCompositeOperation = "source-over"; g.fillStyle = "#000"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "lighter"; g.drawImage(_anaA, 0, 0); g.drawImage(_anaB, 0, 0); g.restore();
  camera.position.copy(v.pos); camera.lookAt(look);
}
/* EP147 visuals upgrade: presentGrid(views, o) = CCTV MONITOR WALL. Each view {pos, look, fov, before?(), label?} is rendered with the full
   pipeline and drawn, centre-cropped, into its cell of an o.cols x o.rows grid (default 2 x 2) with o.gap px bezels (at 1080 wide). With
   o.cctv (default 1) every cell gets the security-camera look: desaturated + green/blue tint (o.tint, default "#7affb0"), raised contrast,
   scanlines, rolling noise, a dim vignette, "CAM n" + label, a timestamp (o.clock string) and a blinking REC dot. o.static[i] 0..1 = snow
   on that cell (signal lost). o.hi = index of a highlighted cell (pulsing red frame). o.focus + o.k 0..1 = that cell zooms out of the
   grid to full screen (ss eased), the rest stay behind it. Draws straight into octx: call it instead of present() + drawImage. */
const _gridC = document.createElement("canvas"), _noiseC = document.createElement("canvas");
{ _noiseC.width = 256; _noiseC.height = 256; const g = _noiseC.getContext("2d"), d = g.createImageData(256, 256); for (let i = 0; i < 256 * 256; i++) { const v = Math.floor(hash(i * 1.37) * 255); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0); }
function presentGrid(views, o = {}) {
  const g = octx, w = out.width, h = out.height, s = w / 1080, cols = o.cols || 2, rows = o.rows || 2, gap = (o.gap ?? 14) * s, cctv = o.cctv ?? 1, tint = o.tint || "#7affb0", t = o.t ?? 0;
  if (_gridC.width !== w || _gridC.height !== h) { _gridC.width = w; _gridC.height = h; }
  const cw = (w - gap * (cols + 1)) / cols, ch = (h - gap * (rows + 1)) / rows;
  const rectOf = (i) => { const c = i % cols, r = Math.floor(i / cols); return [gap + c * (cw + gap), gap + r * (ch + gap), cw, ch]; };
  const fk = o.focus !== undefined ? Math.max(0, Math.min(1, o.k ?? 0)) : 0, fe = fk * fk * (3 - 2 * fk);
  g.fillStyle = o.bg || "#0a0c0e"; g.fillRect(0, 0, w, h);
  const order = views.map((_, i) => i).filter((i) => i !== o.focus); if (o.focus !== undefined) order.push(o.focus);
  for (const i of order) { const v = views[i];
    let [x, y, rw, rh] = rectOf(i); if (i === o.focus && fe > 0) { x = lerp(x, 0, fe); y = lerp(y, 0, fe); rw = lerp(rw, w, fe); rh = lerp(rh, h, fe); }
    if (v.before) v.before();
    camera.fov = v.fov || 40; camera.updateProjectionMatrix(); camera.position.copy(v.pos); camera.lookAt(v.look); present();
    const sc = Math.max(rw / w, rh / h), dw = w * sc, dh = h * sc;
    g.save(); g.beginPath(); g.rect(x, y, rw, rh); g.clip();
    if (cctv > 0) g.filter = `grayscale(${0.85 * cctv}) contrast(${1 + 0.35 * cctv}) brightness(${1 + 0.12 * cctv})`;
    g.drawImage(renderer.domElement, x + (rw - dw) / 2, y + (rh - dh) / 2, dw, dh); g.filter = "none";
    if (cctv > 0) {
      g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.55 * cctv; g.fillStyle = tint; g.fillRect(x, y, rw, rh); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      const st = (o.static && o.static[i]) || 0; const nz = 0.1 * cctv + 0.9 * st; if (nz > 0) { g.globalAlpha = nz; g.globalCompositeOperation = st > 0.5 ? "source-over" : "overlay";
        const ox = Math.floor(hash(Math.floor(t * 30) + i * 7) * 256), oy = Math.floor(hash(Math.floor(t * 30) * 3 + i) * 256); const pat = g.createPattern(_noiseC, "repeat"); g.translate(-ox, -oy); g.fillStyle = pat; g.fillRect(x + ox, y + oy, rw, rh); g.translate(ox, oy);
        g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
      g.fillStyle = "rgba(0,0,0,0.22)"; for (let yy = y; yy < y + rh; yy += 4 * s) g.fillRect(x, yy, rw, 1.5 * s);
      const bandY = y + ((t * 0.35 + i * 0.27) % 1) * rh; const bg = g.createLinearGradient(0, bandY - 40 * s, 0, bandY + 40 * s); bg.addColorStop(0, "rgba(255,255,255,0)"); bg.addColorStop(0.5, "rgba(255,255,255,0.07)"); bg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = bg; g.fillRect(x, bandY - 40 * s, rw, 80 * s);
      const vg = g.createRadialGradient(x + rw / 2, y + rh / 2, Math.min(rw, rh) * 0.3, x + rw / 2, y + rh / 2, Math.max(rw, rh) * 0.75); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.55)"); g.fillStyle = vg; g.fillRect(x, y, rw, rh);
      const fs = Math.max(18 * s, Math.min(rw, rh) * 0.055); g.font = `700 ${fs}px monospace`; g.textAlign = "left"; g.fillStyle = "#e8ffe8"; g.shadowColor = "#000"; g.shadowBlur = 4 * s;
      g.fillText(`CAM ${i + 1}${v.label ? "  " + v.label : ""}`, x + fs * 0.7, y + fs * 1.5); if (o.clock) { g.textAlign = "right"; g.fillText(o.clock, x + rw - fs * 0.7, y + rh - fs * 0.8); }
      if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = "#ff2a2a"; g.beginPath(); g.arc(x + rw - fs * 1.4, y + fs * 1.15, fs * 0.38, 0, PI * 2); g.fill(); g.textAlign = "right"; g.fillStyle = "#ff8a8a"; g.fillText("REC", x + rw - fs * 2.0, y + fs * 1.5); }
      g.shadowBlur = 0; }
    g.restore();
    if (o.hi === i && fe < 0.98) { g.save(); g.strokeStyle = `rgba(255,60,60,${0.6 + 0.4 * Math.abs(Math.sin(t * 8))})`; g.lineWidth = 8 * s; g.strokeRect(x - 2 * s, y - 2 * s, rw + 4 * s, rh + 4 * s); g.restore(); }
  }
}
/* EP150 visuals upgrade: presentComic(views, o) = COMIC BOOK PAGE. The frame becomes a printed page: paper (o.paper, default warm
   newsprint with a faint halftone) and slanted ink-bordered panels. o.layout = list of panels, each 4 normalized [x, y] corners
   (clockwise from top-left); default = a 3-tier page with diagonal gutters. Each view {pos, look, fov, before?(), box?, bubble?, sfx?}
   is rendered with the full pipeline (its fov is the panel's own vertical fov; o.panelFov false = frame fov) (o.grade = GRADE settings applied while rendering the panels, e.g. {poster: 6, ink: 1, dots: 7},
   so the art looks printed) and drawn cover-scaled into its panel. Panel extras: box "MEANWHILE..." = yellow caption box in the panel's
   top-left corner; bubble {text, x, y, tx, ty, w?} = speech balloon centred at (x, y) page-normalized with its tail pointing at (tx, ty)
   (o.k-independent pop-in from bubble.a 0..1); sfx {text, x, y, rot, col, a} = sound-effect lettering on a starburst. o.reveal[i] 0..1 =
   panel i pops onto the page (scale + alpha, eased) so a page can assemble beat by beat. o.focus + o.k = that panel grows to fill the
   frame (the camera "dives into" it; corners lerp to the frame corners, border fades out). o.flip 0..1 = page turn: the page squeezes
   to its spine with a shadow (0..0.5), then the views passed in unfold as the next page (0.5..1): swap views/layout at 0.5. o.page = page number in the corner, o.title = a masthead strip. Draws straight into
   octx: call it instead of present() + drawImage. */
const _comicC = document.createElement("canvas");
function presentComic(views, o = {}) {
  const g = octx, w = out.width, h = out.height, s = w / 1080, t = o.t ?? 0;
  const M = 34 / 1080, L = o.layout || [[[M, M + 0.07], [1 - M, M + 0.07], [1 - M, 0.36], [M, 0.4]], [[M, 0.42], [1 - M, 0.38], [1 - M, 0.66], [M, 0.62]], [[M, 0.64], [1 - M, 0.68], [1 - M, 1 - M * 0.56], [M, 1 - M * 0.56]]];
  const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const fk = o.focus !== undefined ? ease(o.k ?? 0) : 0;
  const pg = _comicC; if (pg.width !== w || pg.height !== h) { pg.width = w; pg.height = h; } const c = pg.getContext("2d");
  c.fillStyle = o.paper || "#f3ead2"; c.fillRect(0, 0, w, h);
  c.fillStyle = "rgba(160,120,60,0.09)"; const ds = 9 * s; for (let y = 0; y < h; y += ds) for (let x = (Math.floor(y / ds) % 2) * ds / 2; x < w; x += ds) { c.beginPath(); c.arc(x, y, 1.6 * s, 0, PI * 2); c.fill(); }
  if (o.title) { c.fillStyle = "#d8262e"; c.fillRect(M * w, M * w * 0.6, w - 2 * M * w, 0.055 * h); c.font = `italic 900 ${62 * s}px Inter`; c.textAlign = "center"; c.fillStyle = "#ffe14a"; c.strokeStyle = "#111"; c.lineWidth = 9 * s; c.lineJoin = "round"; const ty = M * w * 0.6 + 0.043 * h; c.strokeText(o.title, w / 2, ty); c.fillText(o.title, w / 2, ty); }
  const order = views.map((_, i) => i).filter((i) => i !== o.focus); if (o.focus !== undefined && views[o.focus]) order.push(o.focus);
  const sv = { ...GRADE }; const full = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const bubble = (b, k) => { if (!b || k <= 0) return; const bw = (b.w || 0.5) * w, fs = (b.size || 46) * s; c.font = `italic 900 ${fs}px Inter`; const words = b.text.split(" "), lines = []; let cur = "";
    for (const wd of words) { const tst = cur ? cur + " " + wd : wd; if (c.measureText(tst).width > bw * 0.78 && cur) { lines.push(cur); cur = wd; } else cur = tst; } lines.push(cur);
    const bh = lines.length * fs * 1.12 + fs * 0.9, cx = b.x * w, cy = b.y * h, sc = 0.6 + 0.4 * ease(k) + 0.08 * Math.sin(Math.min(1, k) * PI);
    c.save(); c.translate(cx, cy); c.scale(sc, sc); c.globalAlpha = Math.min(1, k * 2); c.fillStyle = "#fff"; c.strokeStyle = "#111"; c.lineWidth = 6 * s;
    const tx = (b.tx ?? b.x) * w - cx, ty = (b.ty ?? b.y + 0.12) * h - cy; c.beginPath(); c.ellipse(0, 0, bw / 2, bh / 2 + fs * 0.25, 0, 0, PI * 2); c.fill(); c.stroke();
    const ang = Math.atan2(ty, tx), r0 = Math.min(bw, bh) * 0.32; c.beginPath(); c.moveTo(Math.cos(ang - 0.25) * r0, Math.sin(ang - 0.25) * r0); c.lineTo(tx, ty); c.lineTo(Math.cos(ang + 0.25) * r0, Math.sin(ang + 0.25) * r0); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, 0, bw / 2 - 3 * s, bh / 2 + fs * 0.25 - 3 * s, 0, 0, PI * 2); c.fill();
    c.fillStyle = "#111"; c.textAlign = "center"; c.textBaseline = "middle"; lines.forEach((ln, i) => c.fillText(ln, 0, (i - (lines.length - 1) / 2) * fs * 1.12)); c.restore(); };
  const burst = (f) => { if (!f || (f.a ?? 1) <= 0) return; const fs = (f.size || 110) * s, k = f.a ?? 1; c.save(); c.translate(f.x * w, f.y * h); c.rotate(f.rot || -0.12); c.scale(0.7 + 0.3 * ease(k), 0.7 + 0.3 * ease(k)); c.globalAlpha = Math.min(1, k * 2);
    c.font = `italic 900 ${fs}px Inter`; const tw = c.measureText(f.text).width; c.beginPath(); const n = 18; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = (i % 2 ? 0.62 : 0.95) * (0.5 + 0.08 * hash(i * 3.1)); c.lineTo(Math.cos(a) * r * (tw + fs), Math.sin(a) * r * fs * 1.9); }
    c.closePath(); c.fillStyle = f.bg || "#ffe14a"; c.fill(); c.lineWidth = 6 * s; c.strokeStyle = "#111"; c.stroke();
    c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = fs * 0.16; c.strokeText(f.text, 0, 0); c.fillStyle = f.col || "#e8262e"; c.fillText(f.text, 0, 0); c.restore(); };
  for (const i of order) { const v = views[i]; if (!v || !L[i]) continue; const rv = o.reveal ? ease(o.reveal[i] ?? 1) : 1; if (rv <= 0) continue;
    const kk = i === o.focus ? fk : 0; let P = L[i].map((p, j) => [lerp(p[0], full[j][0], kk) * w, lerp(p[1], full[j][1], kk) * h]);
    const cx = P.reduce((a, p) => a + p[0], 0) / 4, cy = P.reduce((a, p) => a + p[1], 0) / 4, ps = 0.82 + 0.18 * rv + 0.05 * Math.sin(rv * PI); P = P.map((p) => [cx + (p[0] - cx) * ps, cy + (p[1] - cy) * ps]);
    const x0 = Math.min(...P.map((p) => p[0])), x1 = Math.max(...P.map((p) => p[0])), y0 = Math.min(...P.map((p) => p[1])), y1 = Math.max(...P.map((p) => p[1])), rw = x1 - x0, rh = y1 - y0;
    if (v.before) v.before();
    const sc = Math.max(rw / w, rh / h), dw = w * sc, dh = h * sc;   // v.fov = the PANEL's vertical fov: widen the render so the crop shows it
    const pf = o.panelFov === false ? (v.fov || 40) : (2 * Math.atan(Math.tan(((v.fov || 40) * PI) / 360) * (dh / rh)) * 180) / PI;
    if (o.grade) { GRADE.set(o.grade); GRADE.t = t; } camera.fov = Math.min(150, pf); camera.updateProjectionMatrix(); camera.position.copy(v.pos); camera.lookAt(v.look); present();
    c.save(); c.globalAlpha = Math.min(1, rv * 1.5); c.beginPath(); P.forEach((p, j) => (j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.save(); c.clip();
    c.drawImage(renderer.domElement, x0 + (rw - dw) / 2, y0 + (rh - dh) / 2, dw, dh); c.restore();
    c.lineWidth = 9 * s * (1 - kk); c.strokeStyle = "#111"; c.lineJoin = "miter"; if (kk < 0.99) c.stroke();
    if (v.box) { const fs = 34 * s; c.font = `italic 900 ${fs}px Inter`; const tw = c.measureText(v.box).width; const bx0 = P[0][0] + 10 * s, by0 = P[0][1] + 10 * s; c.fillStyle = "#ffe14a"; c.fillRect(bx0, by0, tw + fs, fs * 1.6); c.lineWidth = 5 * s; c.strokeRect(bx0, by0, tw + fs, fs * 1.6); c.fillStyle = "#111"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(v.box, bx0 + fs * 0.5, by0 + fs * 0.82); }
    c.restore();
    if (kk < 0.5) { bubble(v.bubble, (v.bubble && v.bubble.a) ?? 1); burst(v.sfx); }
  }
  if (o.focus !== undefined && fk >= 0.5 && views[o.focus]) { const v = views[o.focus]; bubble(v.bubble, (v.bubble && v.bubble.a) ?? 1); burst(v.sfx); }
  Object.assign(GRADE, sv);
  if (o.page) { c.font = `900 ${30 * s}px Inter`; c.fillStyle = "#3a3020"; c.textAlign = "right"; c.textBaseline = "alphabetic"; c.fillText(String(o.page), w - M * w, h - 8 * s); }
  const fl = ease(o.flip || 0);
  g.save(); g.fillStyle = "#0b0912"; g.fillRect(0, 0, w, h);
  if (fl <= 0) g.drawImage(pg, 0, 0);
  else { const half = fl < 0.5, sx = half ? 1 - fl * 2 : (fl - 0.5) * 2; const pw = w * sx;
    if (half) { g.drawImage(pg, 0, 0, pw, h); const sh = g.createLinearGradient(0, 0, pw, 0); sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(1, `rgba(0,0,0,${0.5 * fl * 2})`); g.fillStyle = sh; g.fillRect(0, 0, pw, h); }
    else { g.drawImage(pg, 0, 0, pw, h); g.fillStyle = `rgba(0,0,0,${0.4 * (1 - sx)})`; g.fillRect(0, 0, pw, h); }
    g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(pw, 0, 14 * s, h); }
  g.restore();
}
/* EP153 visuals upgrade: presentLivestream(v, o) = the frame is a PHONE LIVESTREAM. Renders view v {pos, look, fov, before?} full-screen with
   the full pipeline, then draws a vertical live-video UI on top (all sizes in 1080-wide units, own wording, no real app branding):
   top-left the streamer pill (round avatar o.avatar colour + o.name + a "Follow" chip), a pulsing red LIVE badge, an eye + viewer count
   (o.viewers, shown 1.2K style) and an X; on the right a column of action buttons (heart / bubble / arrow) with counts (o.likes);
   FLOATING HEARTS rising from the heart button (o.rate per second, plus o.bursts [{t, n}] for sudden floods, deterministic from t);
   the CHAT at the bottom-left: o.chat [{t, user, text, col?}] — every message whose t has passed slides up into a stack of the newest
   o.rows (default 6), older ones fade out at the top, the newest pops in with a light flash; o.gifts [{t, user, gift, col?}] slide a gift
   banner in from the left for 2.4 s; a comment input bar at the very bottom. o.k 0..1 fades the whole UI (0 = plain frame). o.ended 0..1
   draws the "LIVE ENDED" card over a blurred dimmed frame. o.time (seconds since going live) shows a running clock beside LIVE.
   Draws straight into octx: call it instead of present() + drawImage. Returns the chat stack's top y (to keep captions clear of it). */
function presentLivestream(v, o = {}) {
  const g = octx, w = out.width, h = out.height, s = w / 1080, t = o.t ?? 0, k = Math.max(0, Math.min(1, o.k ?? 1));
  if (v.before) v.before(); camera.fov = v.fov || 40; camera.updateProjectionMatrix(); camera.position.copy(v.pos); camera.lookAt(v.look); present();
  g.drawImage(renderer.domElement, 0, 0);
  const rr = (x, y, ww, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + ww, y, x + ww, y + hh, r); g.arcTo(x + ww, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath(); };
  const heart = (x, y, sz) => { g.beginPath(); g.moveTo(x, y + sz * 0.35); g.bezierCurveTo(x - sz * 1.1, y - sz * 0.35, x - sz * 0.45, y - sz * 1.05, x, y - sz * 0.45); g.bezierCurveTo(x + sz * 0.45, y - sz * 1.05, x + sz * 1.1, y - sz * 0.35, x, y + sz * 0.35); g.closePath(); };
  const fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K" : String(Math.round(n));
  const H_ = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  if (o.ended > 0) { g.save(); g.filter = `blur(${14 * s * o.ended}px)`; g.drawImage(renderer.domElement, 0, 0); g.restore(); }
  if (k <= 0 && !(o.ended > 0)) return h;
  g.save(); g.globalAlpha = k;
  // top + bottom shade for legibility
  let gr = g.createLinearGradient(0, 0, 0, 260 * s); gr.addColorStop(0, "rgba(0,0,0,0.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, 260 * s);
  gr = g.createLinearGradient(0, h - 760 * s, 0, h); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.6)"); g.fillStyle = gr; g.fillRect(0, h - 760 * s, w, 760 * s);
  g.font = `700 ${30 * s}px Inter`; g.textBaseline = "middle";
  // streamer pill
  const nm = o.name || "streamer"; const nw = g.measureText(nm).width; rr(28 * s, 60 * s, nw + 250 * s, 84 * s, 42 * s); g.fillStyle = "rgba(0,0,0,0.42)"; g.fill();
  g.fillStyle = o.avatar || "#ffd23a"; g.beginPath(); g.arc(70 * s, 102 * s, 34 * s, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#ff2a5a"; g.lineWidth = 4 * s; g.stroke();
  if (o.avatarText) { g.fillStyle = "#1a1220"; g.font = `900 ${30 * s}px Inter`; g.textAlign = "center"; g.fillText(o.avatarText, 70 * s, 103 * s); g.textAlign = "left"; }
  g.fillStyle = "#ffffff"; g.font = `800 ${30 * s}px Inter`; g.fillText(nm, 116 * s, 90 * s); g.font = `500 ${22 * s}px Inter`; g.fillStyle = "rgba(255,255,255,0.75)"; g.fillText(fmt(o.likes ?? 0) + " likes", 116 * s, 120 * s);
  rr(nw + 140 * s, 78 * s, 124 * s, 48 * s, 24 * s); g.fillStyle = "#ff2a5a"; g.fill(); g.fillStyle = "#fff"; g.font = `800 ${24 * s}px Inter`; g.textAlign = "center"; g.fillText("Follow", nw + 202 * s, 103 * s);
  // LIVE badge + clock, viewers, close
  const lx = w - 420 * s, pulse = 0.75 + 0.25 * Math.sin(t * 6);
  rr(lx, 74 * s, 104 * s, 52 * s, 10 * s); g.fillStyle = `rgba(255,${30 + 20 * pulse},${70 + 20 * pulse},1)`; g.fill(); g.fillStyle = "#fff"; g.font = `900 ${28 * s}px Inter`; g.fillText("LIVE", lx + 52 * s, 101 * s);
  if (o.time !== undefined) { const mm = Math.floor(o.time / 60), ss_ = Math.floor(o.time % 60); g.font = `700 ${22 * s}px Inter`; g.fillStyle = "rgba(255,255,255,0.85)"; g.fillText(`${mm}:${String(ss_).padStart(2, "0")}`, lx + 52 * s, 146 * s); }
  rr(lx + 118 * s, 74 * s, 170 * s, 52 * s, 26 * s); g.fillStyle = "rgba(0,0,0,0.42)"; g.fill();
  g.strokeStyle = "#fff"; g.lineWidth = 3 * s; g.beginPath(); g.ellipse(lx + 152 * s, 100 * s, 17 * s, 10 * s, 0, 0, Math.PI * 2); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(lx + 152 * s, 100 * s, 5 * s, 0, Math.PI * 2); g.fill();
  g.font = `800 ${26 * s}px Inter`; g.textAlign = "left"; g.fillText(fmt(o.viewers ?? 0), lx + 178 * s, 101 * s);
  g.strokeStyle = "#fff"; g.lineWidth = 5 * s; const cx = w - 72 * s, cy = 100 * s; g.beginPath(); g.moveTo(cx - 16 * s, cy - 16 * s); g.lineTo(cx + 16 * s, cy + 16 * s); g.moveTo(cx + 16 * s, cy - 16 * s); g.lineTo(cx - 16 * s, cy + 16 * s); g.stroke();
  // right action column
  const ax = w - 82 * s, ay = h - 700 * s;
  [["heart", fmt(o.likes ?? 0)], ["chat", fmt((o.chat || []).filter((m) => m.t <= t).length * 37 + 120)], ["share", "Share"]].forEach(([ic, lab], i) => { const y = ay + i * 150 * s;
    g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.arc(ax, y, 46 * s, 0, Math.PI * 2); g.fill(); g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineWidth = 5 * s;
    if (ic === "heart") { g.fillStyle = "#ff2a5a"; heart(ax, y + 6 * s, 30 * s); g.fill(); }
    if (ic === "chat") { rr(ax - 24 * s, y - 20 * s, 48 * s, 34 * s, 10 * s); g.fill(); g.beginPath(); g.moveTo(ax - 10 * s, y + 12 * s); g.lineTo(ax - 18 * s, y + 26 * s); g.lineTo(ax + 2 * s, y + 13 * s); g.fill(); }
    if (ic === "share") { g.beginPath(); g.moveTo(ax - 20 * s, y + 18 * s); g.quadraticCurveTo(ax - 16 * s, y - 8 * s, ax + 8 * s, y - 8 * s); g.stroke(); g.beginPath(); g.moveTo(ax + 4 * s, y - 22 * s); g.lineTo(ax + 24 * s, y - 8 * s); g.lineTo(ax + 4 * s, y + 6 * s); g.closePath(); g.fill(); }
    g.font = `800 ${24 * s}px Inter`; g.textAlign = "center"; g.fillStyle = "#fff"; g.fillText(lab, ax, y + 66 * s); });
  // floating hearts
  const cols = ["#ff2a5a", "#ff8ad8", "#ffd23a", "#8ad8ff", "#ff6a2a", "#b48aff"], LIFE = 2.6;
  const drawH = (i, t0) => { const a = (t - t0) / LIFE; if (a < 0 || a > 1) return; const x = ax + (Math.sin(a * 5 + i) * 40 - 30 * a) * s - (H_(i) * 60) * s, y = ay - (40 + a * 560) * s, sz = (18 + 10 * H_(i * 3)) * s * (a < 0.1 ? a / 0.1 : 1);
    g.globalAlpha = k * (1 - a) * 0.95; g.fillStyle = cols[i % cols.length]; heart(x, y, sz); g.fill(); g.globalAlpha = k; };
  const rate = o.rate ?? 3; if (rate > 0) for (let i = Math.floor((t - LIFE) * rate) - 1; i <= Math.floor(t * rate); i++) drawH(i, i / rate + H_(i) * 0.4 / rate);
  (o.bursts || []).forEach((b, bi) => { for (let j = 0; j < (b.n || 20); j++) drawH(1000 + bi * 97 + j, b.t + j * 0.05 + H_(j + bi) * 0.1); });
  // gift banners
  (o.gifts || []).forEach((gf) => { const a = t - gf.t; if (a < 0 || a > 2.4) return; const sl = Math.min(1, a / 0.25), out_ = a > 2.1 ? (a - 2.1) / 0.3 : 0, x = 28 * s - (1 - sl) * 600 * s - out_ * 600 * s, y = h - 1010 * s;
    gr = g.createLinearGradient(x, 0, x + 560 * s, 0); gr.addColorStop(0, gf.col || "#ff2a5a"); gr.addColorStop(1, "rgba(255,42,90,0)"); rr(x, y, 560 * s, 92 * s, 46 * s); g.fillStyle = gr; g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x + 46 * s, y + 46 * s, 34 * s, 0, Math.PI * 2); g.fill(); g.textAlign = "left"; g.fillStyle = "#fff"; g.font = `800 ${28 * s}px Inter`; g.fillText(gf.user, x + 92 * s, y + 32 * s);
    g.font = `600 ${24 * s}px Inter`; g.fillText("sent " + gf.gift, x + 92 * s, y + 64 * s); g.font = `900 ${50 * s}px Inter`; g.fillStyle = "#ffd23a"; g.fillText("x1", x + 420 * s, y + 48 * s); });
  // chat
  const rows = o.rows ?? 6, msgs = (o.chat || []).filter((m) => m.t <= t).slice(-rows - 1), lh = 58 * s, base = h - 150 * s; let topY = h;
  g.textAlign = "left";
  msgs.forEach((m, i) => { const idx = msgs.length - 1 - i, age = t - m.t, slide = Math.min(1, age / 0.2), y = base - (idx - 1 + slide) * lh;
    const fade = idx >= rows ? 1 - slide : 1; if (fade <= 0) return; topY = Math.min(topY, y - lh / 2);
    g.globalAlpha = k * fade * (idx > rows - 2 ? 0.6 : 1); g.font = `800 ${28 * s}px Inter`; const uw = g.measureText(m.user).width; g.font = `600 ${28 * s}px Inter`; const tw = g.measureText(m.text).width;
    rr(28 * s, y - 25 * s, Math.min(w * 0.72, uw + tw + 50 * s), 50 * s, 25 * s); g.fillStyle = age < 0.35 ? `rgba(255,255,255,${0.35 * (1 - age / 0.35)})` : "rgba(0,0,0,0.3)"; g.fill();
    g.fillStyle = m.col || "#9ad8ff"; g.font = `800 ${28 * s}px Inter`; g.fillText(m.user, 46 * s, y + 1 * s); g.fillStyle = "#fff"; g.font = `600 ${28 * s}px Inter`; g.fillText(m.text, 56 * s + uw, y + 1 * s); });
  g.globalAlpha = k;
  rr(28 * s, h - 104 * s, w * 0.62, 70 * s, 35 * s); g.fillStyle = "rgba(255,255,255,0.18)"; g.fill(); g.fillStyle = "rgba(255,255,255,0.7)"; g.font = `600 ${28 * s}px Inter`; g.fillText("Add comment...", 60 * s, h - 68 * s);
  g.restore();
  if (o.ended > 0) { const e = o.ended; g.save(); g.globalAlpha = e; g.fillStyle = "rgba(8,6,14,0.62)"; g.fillRect(0, 0, w, h);
    rr(w / 2 - 330 * s, h / 2 - 220 * s, 660 * s, 440 * s, 40 * s); g.fillStyle = "rgba(20,16,30,0.92)"; g.fill(); g.textAlign = "center"; g.fillStyle = "#fff"; g.font = `900 ${64 * s}px Inter`; g.fillText("LIVE ENDED", w / 2, h / 2 - 120 * s);
    g.font = `600 ${32 * s}px Inter`; g.fillStyle = "rgba(255,255,255,0.8)"; g.fillText(`${fmt(o.viewers ?? 0)} viewers  ·  ${fmt(o.likes ?? 0)} likes`, w / 2, h / 2 - 40 * s);
    if (o.endText) { g.font = `800 ${36 * s}px Inter`; g.fillStyle = "#ffd23a"; g.fillText(o.endText, w / 2, h / 2 + 60 * s); } g.restore(); }
  return topY;
}
/* EP156 visuals upgrade: presentJigsaw(v, o) = the frame is a JIGSAW PUZZLE lying on a wooden table. View v {pos, look, fov, before?} is
   rendered with the full pipeline, then cut into o.cols x o.rows (default 6 x 10) real jigsaw pieces (Bezier tabs/blanks, seeded by o.seed)
   with a thin cut line and a bevel highlight. o.k 0..1 assembles the puzzle: every piece flies in from its own scattered spot on the table
   (staggered, spinning, with a drop shadow, k = 1 lies flat and flush). o.missing [piece index] keeps holes open (table shows through) until
   o.fill 0..1 slides those pieces in from o.fillFrom [dx, dy] (output px at 1080 wide) with a little wobble and a "click" settle.
   o.explode 0..1 does the reverse (pieces lift and scatter outwards). o.pieceAt(x, y) style helper: window.jigsawIndex(col, row).
   Draws straight into octx: call it instead of present() + drawImage. ---------- */
const _jg = { key: "", paths: null, table: null };
window.jigsawIndex = (c, r, cols = 6) => r * cols + c;
function presentJigsaw(v, o = {}) {
  const g = octx, w = out.width, h = out.height, s = w / 1080, cols = o.cols ?? 6, rows = o.rows ?? 10, pw = w / cols, ph = h / rows, seed = o.seed ?? 7;
  if (v.before) v.before(); camera.fov = v.fov || 40; camera.updateProjectionMatrix(); camera.position.copy(v.pos); camera.lookAt(v.look); present();
  const src = renderer.domElement, H_ = (i) => { const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
  const key = [w, h, cols, rows, seed].join(",");
  if (_jg.key !== key) { _jg.key = key;
    const hE = [], vE = []; for (let r = 0; r <= rows; r++) { hE.push([]); for (let c = 0; c < cols; c++) hE[r].push(r === 0 || r === rows ? 0 : (H_(r * 31 + c * 7 + 1) > 0.5 ? 1 : -1)); }
    for (let r = 0; r < rows; r++) { vE.push([]); for (let c = 0; c <= cols; c++) vE[r].push(c === 0 || c === cols ? 0 : (H_(r * 13 + c * 29 + 2) > 0.5 ? 1 : -1)); }
    const edge = (p, ax, ay, bx, by, sg, j) => { if (!sg) { p.lineTo(bx, by); return; } const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = uy * sg, ny = -ux * sg;
      const P = (u, n) => [ax + ux * u * L + nx * n * L, ay + uy * u * L + ny * n * L], jj = (H_(j) - 0.5) * 0.06;
      p.lineTo(...P(0.36 + jj, 0)); p.bezierCurveTo(...P(0.42 + jj, 0.02), ...P(0.34 + jj, 0.12), ...P(0.38 + jj, 0.2));
      p.bezierCurveTo(...P(0.42 + jj, 0.3), ...P(0.58 + jj, 0.3), ...P(0.62 + jj, 0.2)); p.bezierCurveTo(...P(0.66 + jj, 0.12), ...P(0.58 + jj, 0.02), ...P(0.64 + jj, 0)); p.lineTo(bx, by); };
    _jg.paths = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const p = new Path2D(); p.moveTo(0, 0);
      edge(p, 0, 0, pw, 0, -hE[r][c], r * 100 + c); edge(p, pw, 0, pw, ph, vE[r][c + 1], r * 100 + c + 1 + 5000); edge(p, pw, ph, 0, ph, hE[r + 1][c], (r + 1) * 100 + c); edge(p, 0, ph, 0, 0, -vE[r][c], r * 100 + c + 5000); p.closePath(); _jg.paths.push(p); }
    const tc = document.createElement("canvas"); tc.width = w; tc.height = h; const tg = tc.getContext("2d"); tg.fillStyle = "#5a3418"; tg.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { tg.strokeStyle = `rgba(${H_(i) > 0.5 ? "30,14,6" : "140,90,50"},${0.08 + 0.12 * H_(i * 3)})`; tg.lineWidth = (1 + 4 * H_(i * 5)) * s; tg.beginPath(); const y0 = H_(i * 7) * h; tg.moveTo(0, y0);
      for (let x = 0; x <= w; x += 40 * s) tg.lineTo(x, y0 + Math.sin(x / (120 * s) + i) * 10 * s * H_(i * 9)); tg.stroke(); }
    const vg = tg.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, h * 0.75); vg.addColorStop(0, "rgba(255,220,160,0.08)"); vg.addColorStop(1, "rgba(0,0,0,0.5)"); tg.fillStyle = vg; tg.fillRect(0, 0, w, h); _jg.table = tc; }
  const k = Math.max(0, Math.min(1, o.k ?? 1)), ex = Math.max(0, Math.min(1, o.explode ?? 0)), miss = new Set(o.missing || []), fill = Math.max(0, Math.min(1, o.fill ?? 0));
  g.drawImage(_jg.table, 0, 0);
  const N = cols * rows, mar = Math.max(pw, ph) * 0.32, flat = [], loose = [];
  for (let i = 0; i < N; i++) { const c = i % cols, r = Math.floor(i / cols), x0 = c * pw, y0 = r * ph;
    let tx = x0, ty = y0, rot = 0, lift = 0;
    const order = H_(i * 3.3) * 0.55, ki = Math.max(0, Math.min(1, (k - order) / 0.45)), e = ki * ki * (3 - 2 * ki);
    if (e < 1) { const a = H_(i * 1.7) * Math.PI * 2, d = (0.55 + 0.6 * H_(i * 2.9)) * h; tx = x0 + (Math.cos(a) * d) * (1 - e); ty = y0 + (Math.sin(a) * d * 0.7) * (1 - e); rot = (H_(i * 4.1) - 0.5) * 2.4 * (1 - e); lift = 1 - e; }
    if (ex > 0) { const oi = H_(i * 5.7) * 0.4, ki2 = Math.max(0, Math.min(1, (ex - oi) / 0.6)), e2 = ki2 * ki2; const dx = x0 + pw / 2 - w / 2, dy = y0 + ph / 2 - h / 2, L = Math.hypot(dx, dy) || 1;
      tx += dx / L * e2 * h * (0.6 + 0.5 * H_(i)); ty += dy / L * e2 * h * (0.6 + 0.5 * H_(i * 2)) + e2 * 200 * s; rot += (H_(i * 6.1) - 0.5) * 3 * e2; lift = Math.max(lift, e2); }
    if (miss.has(i)) { if (fill <= 0) continue; const f = fill, fe = 1 - Math.pow(1 - f, 3), ff = o.fillFrom || [300, 700]; tx = x0 + ff[0] * s * (1 - fe); ty = y0 + ff[1] * s * (1 - fe) - Math.sin(Math.PI * Math.min(1, f * 1.2)) * 60 * s * (1 - fe);
      rot = 0.5 * (1 - fe) + (f > 0.85 ? 0.03 * Math.sin((f - 0.85) * 80) * (1 - f) * 6 : 0); lift = 1 - fe; }
    (lift > 0.001 || rot !== 0 ? loose : flat).push({ i, x0, y0, tx, ty, rot, lift });
  }
  const drawPiece = (p) => { const path = _jg.paths[p.i]; g.save(); g.translate(p.tx + pw / 2, p.ty + ph / 2); g.rotate(p.rot); g.translate(-pw / 2, -ph / 2);
    if (p.lift > 0.001) { g.save(); g.translate((6 + 18 * p.lift) * s, (8 + 26 * p.lift) * s); g.fillStyle = `rgba(0,0,0,${0.35 + 0.15 * p.lift})`; g.fill(path); g.restore(); }
    g.save(); g.clip(path); g.drawImage(src, p.x0 - mar, p.y0 - mar, pw + 2 * mar, ph + 2 * mar, -mar, -mar, pw + 2 * mar, ph + 2 * mar); g.restore();
    g.lineWidth = 2.2 * s; g.strokeStyle = "rgba(255,255,255,0.18)"; g.save(); g.translate(-1 * s, -1 * s); g.stroke(path); g.restore(); g.strokeStyle = "rgba(0,0,0,0.42)"; g.lineWidth = 1.6 * s; g.stroke(path); g.restore(); };
  if (flat.length === N - loose.length && loose.length === 0 && miss.size === 0) { g.drawImage(src, 0, 0); flat.forEach((p) => { g.save(); g.translate(p.x0, p.y0); g.lineWidth = 2.2 * s; g.strokeStyle = "rgba(255,255,255,0.16)"; g.save(); g.translate(-1 * s, -1 * s); g.stroke(_jg.paths[p.i]); g.restore(); g.strokeStyle = "rgba(0,0,0,0.4)"; g.lineWidth = 1.6 * s; g.stroke(_jg.paths[p.i]); g.restore(); }); }
  else { const all = new Path2D(); flat.forEach((p) => { const m = new DOMMatrix().translate(p.x0, p.y0); all.addPath(_jg.paths[p.i], m); });
    g.save(); g.clip(all); g.drawImage(src, 0, 0); g.restore();
    flat.forEach((p) => { g.save(); g.translate(p.x0, p.y0); g.lineWidth = 2.2 * s; g.strokeStyle = "rgba(255,255,255,0.16)"; g.save(); g.translate(-1 * s, -1 * s); g.stroke(_jg.paths[p.i]); g.restore(); g.strokeStyle = "rgba(0,0,0,0.4)"; g.lineWidth = 1.6 * s; g.stroke(_jg.paths[p.i]); g.restore(); });
    // hole shading for missing pieces
    for (const i of miss) { if (fill >= 1) break; const c = i % cols, r = Math.floor(i / cols); g.save(); g.translate(c * pw, r * ph); g.fillStyle = "rgba(0,0,0,0.25)"; g.fill(_jg.paths[i]); g.lineWidth = 4 * s; g.strokeStyle = "rgba(0,0,0,0.45)"; g.stroke(_jg.paths[i]); g.restore(); }
    loose.sort((a, b) => a.lift - b.lift).forEach(drawPiece); }
}
/* ---------- EP159 visuals upgrade: presentNewspaper(v, o) — the frame becomes a newspaper front page. The live 3D view (v) is printed
   as the front-page photo (grayscale / sepia + halftone dots), with masthead, dateline, headline, kicker, sub-headline, photo caption,
   three columns of body text, a fold crease and paper grain. Options: t, k (0 = plain full-frame 3D .. 1 = the page: the page zooms out of
   the photo), spin (0..1: the classic spinning-newspaper entrance, 1 = still), masthead, date, price, kicker, headline, sub, caption, body,
   mono (0..1 grayscale), halftone (0..1), sepia, cropY (0..1 vertical centre of the crop in the 3D frame), zoom {u, v, z} = "enhance" inside
   the photo (u, v in photo space 0..1), circle {u, v, r, k} = red marker ring drawn on the photo, stamp {text, k, col, rot}, extra (0..1
   "EXTRA!" burst). Returns the photo rectangle in screen px. ---------- */
const _np = { key: "", paper: null, dots: null, tmp: document.createElement("canvas") };
function presentNewspaper(v, o = {}) {
  const g = octx, w = out.width, h = out.height, s = w / 1080, t = o.t ?? 0;
  const cl = (x) => Math.max(0, Math.min(1, x)), ez = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
  const k = ez(o.k ?? 1), spin = ez(o.spin ?? 1);
  if (v) { if (v.before) v.before(); camera.fov = v.fov || 40; camera.updateProjectionMatrix(); camera.position.copy(v.pos); camera.lookAt(v.look); present(); }
  const src = renderer.domElement;
  if (k <= 0.001 && spin >= 0.999) { g.drawImage(src, 0, 0); return null; }
  const key = w + "x" + h;
  if (_np.key !== key) { _np.key = key;
    const pc = document.createElement("canvas"); pc.width = w; pc.height = h; const pg = pc.getContext("2d");
    pg.fillStyle = "#eee6d2"; pg.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const x = Math.random() * w, y = Math.random() * h; pg.fillStyle = Math.random() < 0.5 ? "rgba(120,100,70,0.07)" : "rgba(255,255,255,0.12)"; pg.fillRect(x, y, (1 + Math.random() * 5) * s, 1 * s); }
    const vg = pg.createRadialGradient(w / 2, h / 2, w * 0.4, w / 2, h / 2, h * 0.75); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(150,110,50,0.28)"); pg.fillStyle = vg; pg.fillRect(0, 0, w, h);
    const cr = pg.createLinearGradient(0, h * 0.5 - 22 * s, 0, h * 0.5 + 22 * s); cr.addColorStop(0, "rgba(0,0,0,0)"); cr.addColorStop(0.48, "rgba(90,70,40,0.16)"); cr.addColorStop(0.52, "rgba(255,255,255,0.22)"); cr.addColorStop(1, "rgba(0,0,0,0)"); pg.fillStyle = cr; pg.fillRect(0, h * 0.5 - 22 * s, w, 44 * s);
    _np.paper = pc;
    const dc = document.createElement("canvas"), ds = Math.round(7 * s); dc.width = dc.height = ds; const dg = dc.getContext("2d"); dg.fillStyle = "#fff"; dg.fillRect(0, 0, ds, ds);
    const rg = dg.createRadialGradient(ds / 2, ds / 2, 0, ds / 2, ds / 2, ds * 0.62); rg.addColorStop(0, "rgba(40,30,20,0.55)"); rg.addColorStop(1, "rgba(40,30,20,0)"); dg.fillStyle = rg; dg.fillRect(0, 0, ds, ds); _np.dots = dc; }
  // layout (page space = screen space at k = 1)
  const M = 44 * s, PX = M, PW = w - 2 * M, PY = 560 * s, PH = 690 * s;
  const sc = 1 + (1 - k) * 1.85, cx = w / 2, cy = PY + PH / 2;   // page zoom: at k = 0 the photo fills the frame
  // printed photo
  const tc = _np.tmp; if (tc.width !== Math.round(PW) || tc.height !== Math.round(PH)) { tc.width = Math.round(PW); tc.height = Math.round(PH); } const tg = tc.getContext("2d");
  const z = o.zoom || { u: 0.5, v: 0.5, z: 1 }, zz = Math.max(1, z.z || 1);
  const sw = w / zz, sh = (w * PH / PW) / zz; const cyS = (o.cropY ?? 0.5) * h; const sx0 = w / 2 - w / 2 + (z.u - 0.5) * w * (1 - 1 / zz) + (w - sw) / 2 - (z.u - 0.5) * 0; 
  let sxx = (w - sw) / 2 + (z.u - 0.5) * (w - sw), syy = cyS - (w * PH / PW) / 2 + (z.v - 0.5) * ((w * PH / PW) - sh) + ((w * PH / PW) - sh) / 2; syy = Math.max(0, Math.min(h - sh, syy)); sxx = Math.max(0, Math.min(w - sw, sxx));
  const mono = o.mono ?? 1, sep = o.sepia ?? 0.25, ht = o.halftone ?? 0.8, ink = k;   // print look fades in with the page
  tg.save(); tg.filter = `grayscale(${mono * ink}) contrast(${1 + 0.25 * ink}) sepia(${sep * ink}) brightness(${1 + 0.05 * ink})`; tg.drawImage(src, sxx, syy, sw, sh, 0, 0, tc.width, tc.height); tg.restore();
  if (ht > 0 && ink > 0) { tg.save(); tg.globalCompositeOperation = "multiply"; tg.globalAlpha = ht * ink; tg.fillStyle = tg.createPattern(_np.dots, "repeat"); tg.rotate(0.0); tg.fillRect(0, 0, tc.width, tc.height); tg.restore(); }
  if (o.circle && o.circle.k > 0) { const c_ = o.circle, ck = cl(c_.k); tg.save(); tg.strokeStyle = "rgba(220,30,30,0.9)"; tg.lineWidth = 9 * s; tg.lineCap = "round"; tg.beginPath();
    for (let i = 0; i <= 60 * ck; i++) { const a = -1.2 + (i / 60) * PI * 2.15, rr = c_.r * tc.width * (1 + 0.06 * Math.sin(i * 0.7)); const x = c_.u * tc.width + Math.cos(a) * rr * 1.1, y = c_.v * tc.height + Math.sin(a) * rr; i ? tg.lineTo(x, y) : tg.moveTo(x, y); } tg.stroke(); tg.restore(); }
  // background behind a spinning page
  if (spin < 0.999) { g.fillStyle = "#0c0a10"; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.rotate(t * 0.6); for (let i = 0; i < 16; i++) { g.rotate(PI / 8); g.fillStyle = i % 2 ? "rgba(255,210,58,0.10)" : "rgba(255,255,255,0.04)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(h, -h * 0.2); g.lineTo(h, h * 0.2); g.fill(); } g.restore(); }
  g.save();
  if (spin < 0.999) { const ss_ = 0.04 + 0.96 * spin; g.translate(w / 2, h / 2); g.rotate((1 - spin) * PI * 4.2); g.scale(ss_, ss_); g.translate(-w / 2, -h / 2); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 40 * s; g.fillStyle = "#000"; g.fillRect(0, 0, w, h); g.shadowBlur = 0; }
  g.translate(cx, cy); g.scale(sc, sc); g.translate(-cx, -cy);
  g.drawImage(_np.paper, 0, 0);
  // masthead
  g.fillStyle = "#14110c"; g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.fillRect(M, 70 * s, PW, 5 * s); g.font = `900 ${96 * s}px Georgia, "Times New Roman", serif`; g.fillText(o.masthead || "The Fruit City Times", w / 2, 172 * s);
  g.fillRect(M, 196 * s, PW, 3 * s); g.fillRect(M, 244 * s, PW, 2 * s);
  g.font = `italic 600 ${24 * s}px Georgia, serif`; g.textAlign = "left"; g.fillText(o.date || "TUESDAY, MIDNIGHT", M + 6 * s, 230 * s); g.textAlign = "right"; g.fillText(o.price || "25 SEEDS", w - M - 6 * s, 230 * s);
  g.textAlign = "center"; g.fillText(o.edition || "LATE EDITION", w / 2, 230 * s);
  // kicker + headline (auto-fit, up to 2 lines)
  if (o.kicker) { g.font = `800 ${30 * s}px Inter`; const kw = g.measureText(o.kicker).width + 34 * s; g.fillStyle = "#c81e24"; g.fillRect(w / 2 - kw / 2, 266 * s, kw, 44 * s); g.fillStyle = "#fff"; g.fillText(o.kicker, w / 2, 299 * s); }
  const head = (o.headline || "").toUpperCase(), hk = cl(o.headK ?? 1), shown = head.slice(0, Math.ceil(head.length * hk));
  const lines = head.split("\n"); let hsz = 120; g.font = `900 ${hsz * s}px Georgia, serif`; const maxW = Math.max(...lines.map((l) => g.measureText(l).width)); if (maxW > PW) hsz *= PW / maxW; hsz = Math.min(hsz, lines.length > 1 ? 104 : 140);
  g.font = `900 ${hsz * s}px Georgia, serif`; g.fillStyle = "#14110c"; let left = shown.length; const y0 = (lines.length > 1 ? 400 : 440) * s;
  lines.forEach((l, i) => { const part = l.slice(0, Math.max(0, left)); left -= l.length + 1; g.fillText(part, w / 2, y0 + i * hsz * 0.98 * s); });
  if (o.sub) { g.font = `italic 500 ${34 * s}px Georgia, serif`; g.fillStyle = "#3a332a"; g.fillText(o.sub, w / 2, 532 * s); }
  // photo + frame
  g.drawImage(tc, PX, PY, PW, PH); g.strokeStyle = "#14110c"; g.lineWidth = 3 * s; g.strokeRect(PX, PY, PW, PH);
  if (o.caption) { g.font = `italic 500 ${25 * s}px Georgia, serif`; g.fillStyle = "#3a332a"; g.textAlign = "left"; g.fillText(o.caption, PX, PY + PH + 36 * s); }
  // body columns
  const body = o.body || "Witnesses describe a strawberry, a banana and a pineapple in matching hoodies. Police say the trio is not very good at this. The suspects left behind a phone, a selfie stick and several very loud voice notes. Officer Pop declined to comment but was seen smiling. Residents are advised to keep their fruit bowls locked. More on page 7. ";
  const colW = (PW - 2 * 30 * s) / 3, by0 = PY + PH + 72 * s, lh = 30 * s; g.font = `500 ${21 * s}px Georgia, serif`; g.fillStyle = "#2a241c"; g.textAlign = "left";
  let wi = 0; const words = (body + body + body + body).split(" ");
  for (let c_ = 0; c_ < 3; c_++) { const x0 = PX + c_ * (colW + 30 * s); if (c_) { g.fillStyle = "rgba(20,17,12,0.5)"; g.fillRect(x0 - 15 * s, by0 - 22 * s, 1.5 * s, h - by0 - 60 * s); g.fillStyle = "#2a241c"; }
    for (let y = by0; y < h - 70 * s; y += lh) { let line = ""; while (wi < words.length) { const tst = line ? line + " " + words[wi] : words[wi]; if (g.measureText(tst).width > colW && line) break; line = tst; wi++; } g.fillText(line, x0, y); } }
  g.fillStyle = "#14110c"; g.fillRect(M, h - 54 * s, PW, 2 * s);
  // stamp
  if (o.stamp && o.stamp.k > 0) { const st = o.stamp, sk = cl(st.k), pz = 1 + 1.6 * Math.pow(1 - sk, 2); g.save(); g.globalAlpha = Math.min(1, sk * 3) * 0.92; g.translate(st.x ?? w * 0.72, st.y ?? PY + PH * 0.8); g.rotate(st.rot ?? -0.22); g.scale(pz, pz);
    g.font = `900 ${84 * s}px Inter`; const tw_ = g.measureText(st.text).width + 50 * s; g.strokeStyle = st.col || "#d02028"; g.lineWidth = 9 * s; g.strokeRect(-tw_ / 2, -64 * s, tw_, 92 * s); g.fillStyle = st.col || "#d02028"; g.textAlign = "center"; g.fillText(st.text, 0, 6 * s); g.restore(); }
  if (o.extra > 0) { const ek = cl(o.extra), pz = 0.6 + 0.4 * ez(ek * 1.6) + 0.04 * Math.sin(t * 9); g.save(); g.translate(w * 0.2, 330 * s); g.rotate(-0.25); g.scale(pz, pz); g.fillStyle = "#ffd23a"; g.beginPath();
    for (let i = 0; i < 24; i++) { const a = (i / 24) * PI * 2, r = (i % 2 ? 70 : 112) * s; g.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r); } g.closePath(); g.fill(); g.strokeStyle = "#14110c"; g.lineWidth = 4 * s; g.stroke();
    g.fillStyle = "#c81e24"; g.font = `italic 900 ${50 * s}px Inter`; g.textAlign = "center"; g.fillText("EXTRA!", 0, 17 * s); g.restore(); }
  g.restore();
  // crossfade out of the full-frame 3D at the start of the zoom-out
  if (k < 0.5 && spin >= 0.999) { g.save(); g.globalAlpha = 1 - k / 0.5; g.drawImage(src, 0, 0); g.restore(); }
  return { x: (PX - cx) * sc + cx, y: (PY - cy) * sc + cy, w: PW * sc, h: PH * sc };
}
window.presentNewspaper = presentNewspaper;
