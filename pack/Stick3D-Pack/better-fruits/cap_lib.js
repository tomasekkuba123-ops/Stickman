/* ================= cap_lib: word-by-word "karaoke" captions synced to a VO line (EP11 visuals upgrade) =================
   kara(t, v, text, y, size, col, opts): v = a VO line {t0, env}; words appear one by one across the line, the word being
   said is big and coloured, words already said are white. Layout wraps to 86% of the frame width, centred at y (1080x1920 px).
   karaT(t, t0, dur, ...) does the same for a caption without a voice line. */
function karaT(t, t0, dur, text, y, size, col, o = {}) {
  const g = octx, w = out.width, s = SCALE, hold = o.hold ?? 0.45;
  if (t < t0 || t > t0 + dur + hold) return;
  const words = text.split(" "), L = words.map((x) => Math.max(2, x.length)), tot = L.reduce((a, b) => a + b, 0);
  const on = []; let acc = 0; for (const l of L) { on.push(t0 + dur * 0.92 * (acc / tot)); acc += l; }
  const fade = 1 - seg(t, t0 + dur + hold - 0.15, t0 + dur + hold);
  g.save(); g.font = `italic 900 ${size * s}px Inter`; g.textBaseline = "middle"; g.lineJoin = "round";
  const sp = size * 0.28 * s, maxW = w * 0.86, lines = [[]]; let lw = 0;
  words.forEach((wd, i) => { const ww = g.measureText(wd).width; if (lw > 0 && lw + sp + ww > maxW) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ wd, ww, i }); lw += (lw > 0 ? sp : 0) + ww; });
  const lh = size * 1.08 * s, y0 = y * s - ((lines.length - 1) * lh) / 2;
  let cur = -1; on.forEach((a, i) => { if (t >= a) cur = i; });
  lines.forEach((ln, li) => {
    const tw = ln.reduce((a, q) => a + q.ww, 0) + sp * (ln.length - 1); let x = w / 2 - tw / 2;
    for (const q of ln) {
      const dt = t - on[q.i]; if (dt < 0) { x += q.ww + sp; continue; }
      const k = Math.min(1, dt / 0.12), pop = 1 + 0.35 * Math.exp(-dt * 10) * C(dt * 22), isCur = q.i === cur && t < t0 + dur;
      g.save(); g.globalAlpha = fade * k; g.translate(x + q.ww / 2, y0 + li * lh + (1 - k) * 18 * s); g.rotate(o.rot ?? -0.04); g.scale(pop * (isCur ? 1.12 : 1), pop * (isCur ? 1.12 : 1));
      g.lineWidth = size * 0.17 * s; g.strokeStyle = "#0b0912"; g.textAlign = "center"; g.strokeText(q.wd, 0, 0);
      g.fillStyle = isCur || o.allCol || t >= t0 + dur ? col : "#ffffff"; g.fillText(q.wd, 0, 0); g.restore();
      x += q.ww + sp;
    }
  });
  g.restore();
}
function kara(t, v, text, y, size, col, o = {}) { if (!v) return; karaT(t, v.t0, v.env.length / 30, text, y, size, col, o); }

/* ================= speed lines (EP14 visuals upgrade) =================
   speedLines(t, k, cx, cy): anime streaks radiating from (cx, cy) (0..1 of the frame), k = strength 0..1.
   Lines are deterministic per frame (hash of the frame index), thinner and longer at the edges, none in the inner ellipse. */
function speedLines(t, k, cx = 0.5, cy = 0.45, col = "255,255,255") {
  if (k <= 0) return;
  const g = octx, w = out.width, h = out.height, f = Math.floor(t * 30), N = 70;
  g.save(); g.lineCap = "round";
  for (let i = 0; i < N; i++) {
    const r1 = hash(i * 7.3 + f * 0.37), a = (i / N) * PI * 2 + (hash(i * 3.1 + f * 1.7) - 0.5) * 0.08;
    if (r1 > 0.35 + 0.65 * k) continue;
    const inner = 0.42 + 0.18 * hash(i * 5.7 + f), len = 0.25 + 0.5 * hash(i * 9.1 + f * 0.7);
    const ex = C(a), ey = S(a), R = Math.hypot(w, h) * 0.6;
    const x0 = w * cx + ex * R * inner, y0 = h * cy + ey * R * inner, x1 = w * cx + ex * R * (inner + len), y1 = h * cy + ey * R * (inner + len);
    const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${0.55 * k})`);
    g.strokeStyle = gr; g.lineWidth = (2 + 6 * hash(i * 2.3 + f)) * SCALE; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  }
  g.restore();
}

// ---- comic split-screen panels (EP17 visuals upgrade) ----
// panels: [{poly: [[x,y],...] in 1080x1920 design px, shot: {...}, dx: slide offset px, dim: 0..1, offY: px}]
// setShot(shot) must place the camera (and anything per-panel); the scene is rendered once per panel and the
// centre band of the frame (same height as the panel) is copied into the clipped polygon. Borders drawn last.
function comicPanels(panels, setShot) {
  const g = octx, s = SCALE, H = out.height, W_ = out.width;
  g.fillStyle = "#0b0912"; g.fillRect(0, 0, W_, H);
  const path = (p) => { g.beginPath(); p.poly.forEach((q, i) => (i ? g.lineTo((q[0] + (p.dx || 0)) * s, q[1] * s) : g.moveTo((q[0] + (p.dx || 0)) * s, q[1] * s))); g.closePath(); };
  for (const p of panels) {
    setShot(p.shot); present();
    const ys = p.poly.map((q) => q[1] * s), y0 = Math.min(...ys), band = Math.max(...ys) - y0;
    g.save(); path(p); g.clip();
    g.drawImage(renderer.domElement, 0, H / 2 - band / 2 + (p.offY || 0) * s, W_, band, (p.dx || 0) * s, y0, W_, band);
    if (p.dim) { g.fillStyle = `rgba(5,5,15,${0.55 * p.dim})`; g.fillRect(0, 0, W_, H); }
    g.restore();
  }
  for (const p of panels) { g.save(); path(p); g.lineJoin = "round"; g.lineWidth = 22 * s; g.strokeStyle = "#0b0912"; g.stroke(); g.lineWidth = 9 * s; g.strokeStyle = "#ffffff"; g.stroke(); g.restore(); }
}
// a name tag in a panel corner
function panelTag(txt, x, y, col, a = 1) {
  const g = octx, s = SCALE; if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = `italic 900 ${54 * s}px Inter`; const w = g.measureText(txt).width + 36 * s;
  g.translate(x * s, y * s); g.rotate(-0.04); g.fillStyle = col; g.fillRect(0, -50 * s, w, 66 * s); g.lineWidth = 6 * s; g.strokeStyle = "#0b0912"; g.strokeRect(0, -50 * s, w, 66 * s);
  g.fillStyle = "#0b0912"; g.fillText(txt, 18 * s, 0); g.restore();
}

/* ---------- EP20 visuals upgrade: freeze-frame character intro card ----------
   introCard(g, w, h, s, { t, t0, t1, head: Vector3 (world), name, role, col })
   Call after the 3D frame is drawn into g. While t0<=t<t1 the caller should render a frozen ts.
   Draws a camera-flash pop, a dark vignette with a spotlight hole on the head, a slanted colour band
   sliding in with the NAME and a role tag. */
function screenOf(v, w, h) { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h }; }
function introCard(g, w, h, s, o) {
  const { t, t0, t1 } = o; if (t < t0 || t >= t1) return;
  const u = t - t0, out_ = clamp((t1 - t) / 0.15), inn = clamp(u / 0.18);
  const sp = screenOf(o.head, w, h), R = (o.r || 420) * s;
  g.save(); g.globalAlpha = out_;
  const rg = g.createRadialGradient(sp.x, sp.y, R * 0.55, sp.x, sp.y, R * 1.6);
  rg.addColorStop(0, "rgba(8,4,20,0)"); rg.addColorStop(1, "rgba(8,4,20,0.78)"); g.fillStyle = rg; g.fillRect(0, 0, w, h);
  // speed-stripe band
  const by = (o.y || 1380) * s, bh = 230 * s, sl = 90 * s, dx = (1 - eio(inn)) * -w;
  g.translate(dx, 0);
  g.fillStyle = "#0b0912"; g.beginPath(); g.moveTo(-20, by - bh / 2 - 14 * s + sl); g.lineTo(w + 20, by - bh / 2 - 14 * s - sl); g.lineTo(w + 20, by + bh / 2 + 14 * s - sl); g.lineTo(-20, by + bh / 2 + 14 * s + sl); g.fill();
  g.fillStyle = o.col; g.beginPath(); g.moveTo(-20, by - bh / 2 + sl); g.lineTo(w + 20, by - bh / 2 - sl); g.lineTo(w + 20, by + bh / 2 - sl); g.lineTo(-20, by + bh / 2 + sl); g.fill();
  g.globalAlpha = out_ * 0.18; g.fillStyle = "#ffffff"; for (let i = 0; i < 9; i++) { const x = ((i * 157 + u * 900 * s) % (w + 200 * s)) - 100 * s; g.fillRect(x, by - bh / 2 - sl, 22 * s, bh + 2 * sl); }
  g.globalAlpha = out_;
  g.save(); g.translate(w * 0.5, by + 10 * s); g.rotate(-Math.atan2(2 * sl, w)); const pop_ = 1 + 0.18 * Math.exp(-u * 10) * Math.cos(u * 22); g.scale(pop_, pop_);
  g.font = `italic 900 ${150 * s}px Inter`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 22 * s; g.strokeStyle = "#0b0912"; g.strokeText(o.name, 0, 30 * s); g.fillStyle = "#ffffff"; g.fillText(o.name, 0, 30 * s);
  g.font = `italic 900 ${58 * s}px Inter`; const tw = g.measureText(o.role).width + 50 * s; g.fillStyle = "#0b0912"; g.fillRect(-tw / 2, 70 * s, tw, 76 * s); g.fillStyle = o.col; g.fillText(o.role, 0, 128 * s);
  g.restore(); g.restore();
  if (u < 0.25) { g.save(); g.globalAlpha = (1 - u / 0.25) * 0.85; g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.restore(); }
}

/* ---------- CCTV / VHS tape look (EP23) ----------
   cctvDraw(src, o) draws the 3D frame `src` into octx as security-camera footage.
   o: { t, clock (s for the timestamp), cam ("CAM 03"), mode: "rec" | "rew" | "slow" | "ff",
        zoom: { cx, cy, k } (0..1 centre, k >= 1), pix (0..1 pixelation for the zoom), mark: { x, y, r, a } (screen px, red circle),
        tag (big label under the mode, e.g. "ENHANCE"), k (0..1 effect strength, for fading in/out) } */
let _cctvTmp = null;
function cctvDraw(src, o = {}) {
  const g = octx, w = out.width, h = out.height, s = SCALE, t = o.t || 0, k = o.k ?? 1, f = Math.floor(t * 30);
  const z = o.zoom || { cx: 0.5, cy: 0.5, k: 1 }, sw = src.width / z.k, sh = src.height / z.k;
  const sx = Math.max(0, Math.min(src.width - sw, z.cx * src.width - sw / 2)), sy = Math.max(0, Math.min(src.height - sh, z.cy * src.height - sh / 2));
  const rew = o.mode === "rew" || o.mode === "ff";
  // 1) base image: digital zoom + optional pixelation
  if (o.pix > 0.01) {
    const d = Math.max(0.06, 1 - o.pix); if (!_cctvTmp) _cctvTmp = document.createElement("canvas");
    _cctvTmp.width = Math.max(8, Math.round(w * d * 0.35)); _cctvTmp.height = Math.max(8, Math.round(h * d * 0.35));
    const c2 = _cctvTmp.getContext("2d"); c2.imageSmoothingEnabled = true; c2.drawImage(src, sx, sy, sw, sh, 0, 0, _cctvTmp.width, _cctvTmp.height);
    g.imageSmoothingEnabled = false; g.drawImage(_cctvTmp, 0, 0, w, h); g.imageSmoothingEnabled = true;
  } else g.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
  if (k <= 0) return;
  // 2) grade: desaturate + green-cyan tint, chroma split
  g.save(); g.globalAlpha = k; g.filter = "grayscale(0.8) contrast(1.35) brightness(0.8)"; g.drawImage(out, 0, 0); g.filter = "none"; g.restore();
  g.save(); g.globalCompositeOperation = "soft-light"; g.fillStyle = `rgba(60,200,150,${0.35 * k})`; g.fillRect(0, 0, w, h); g.restore();
  const cs = (rew ? 9 : 3.5) * s * k;
  g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.16 * k; g.filter = "sepia(1) saturate(6) hue-rotate(-50deg)"; g.drawImage(out, cs, 0); g.filter = "sepia(1) saturate(6) hue-rotate(150deg)"; g.drawImage(out, -cs, 0); g.restore();
  // 3) scanlines + grain
  g.save(); g.globalAlpha = 0.22 * k; g.fillStyle = "#000"; const step = Math.max(2, Math.round(4 * s)); for (let y = (f % 2) * step / 2; y < h; y += step) g.fillRect(0, y, w, step * 0.45); g.restore();
  let seed = f * 9301 + 49297; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  g.save(); g.globalAlpha = 0.1 * k; for (let i = 0; i < 260; i++) { g.fillStyle = rnd() > 0.5 ? "#fff" : "#000"; g.fillRect(rnd() * w, rnd() * h, 2 * s, 2 * s); } g.restore();
  // 4) tape tracking bands (strong while rewinding)
  const nb = rew ? 4 : 1;
  for (let i = 0; i < nb; i++) { const by = ((rnd() + t * (rew ? 2.3 : 0.15) * (i + 1)) % 1) * h, bh = (rew ? 26 + 50 * rnd() : 10) * s, off = (rew ? 60 : 14) * s * (rnd() - 0.5);
    g.save(); g.globalAlpha = k; g.drawImage(out, 0, by, w, bh, off, by, w, bh); g.fillStyle = `rgba(255,255,255,${rew ? 0.18 : 0.06})`; g.fillRect(0, by + bh * 0.4, w, 2 * s); g.restore(); }
  // 5) vignette + corner brackets
  const vg = g.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, h * 0.62); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, `rgba(0,0,0,${0.7 * k})`); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  g.save(); g.globalAlpha = k; g.strokeStyle = "rgba(235,255,240,0.85)"; g.lineWidth = 5 * s; const m = 60 * s, L = 90 * s;
  for (const [x, y, dx, dy] of [[m, m + 120 * s, 1, 1], [w - m, m + 120 * s, -1, 1], [m, h - m - 120 * s, 1, -1], [w - m, h - m - 120 * s, -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * L); g.lineTo(x, y); g.lineTo(x + dx * L, y); g.stroke(); }
  // 6) HUD text
  const mono = (sz) => `700 ${sz * s}px "DejaVu Sans Mono", "Courier New", monospace`;
  g.textBaseline = "alphabetic"; g.shadowColor = "rgba(0,0,0,0.8)"; g.shadowBlur = 6 * s; g.fillStyle = "#eafff0";
  g.font = mono(46); g.textAlign = "left"; g.fillText(o.cam || "CAM 03", m + 20 * s, m + 190 * s);
  const ck = Math.max(0, o.clock ?? t), hh = 2, mm = 47 + Math.floor(ck / 60), ss_ = Math.floor(ck % 60), fr = Math.floor((ck % 1) * 30);
  g.textAlign = "right"; g.fillText(`0${hh}:${mm}:${String(ss_).padStart(2, "0")}:${String(fr).padStart(2, "0")}`, w - m - 20 * s, m + 190 * s);
  g.font = mono(40); g.textAlign = "left";
  if (o.mode === "rew") g.fillText("◀◀ REW", m + 20 * s, h - m - 170 * s);
  else if (o.mode === "ff") g.fillText("▶▶ FF", m + 20 * s, h - m - 170 * s);
  else if (o.mode === "slow") g.fillText("▶ PLAY  x0.5", m + 20 * s, h - m - 170 * s);
  else { if (f % 30 < 18) { g.fillStyle = "#ff2b3a"; g.beginPath(); g.arc(m + 42 * s, h - m - 184 * s, 16 * s, 0, PI * 2); g.fill(); } g.fillStyle = "#eafff0"; g.fillText("REC", m + 72 * s, h - m - 170 * s); }
  if (z.k > 1.02) { g.textAlign = "right"; g.fillText(`ZOOM x${z.k.toFixed(1)}`, w - m - 20 * s, h - m - 170 * s); }
  if (o.tag) { g.font = mono(64); g.textAlign = "center"; g.fillStyle = f % 20 < 13 ? "#ffe14a" : "#eafff0"; g.fillText(o.tag, w / 2, h - m - 260 * s); }
  g.shadowBlur = 0;
  if (o.mark && o.mark.a > 0) { g.save(); g.globalAlpha = o.mark.a; g.strokeStyle = "#ff2b3a"; g.lineWidth = 9 * s; g.beginPath(); g.ellipse(o.mark.x, o.mark.y, o.mark.r * (1 + 0.06 * S(t * 12)), o.mark.r * 0.9, 0.1, 0, PI * 2); g.stroke(); g.restore(); }

}

/* ---------- animated heist blueprint (EP26) ----------
   blueprint(o) draws a full-screen blue plan over the frame.
   o: { t, k (0..1 fade/slide), title, step ("STEP 1"), stepText, walls: [[x0,y0,x1,y1]...] (0..1 of a 1000x1000 plan area),
        rooms: [{x,y,w,h,label}], route: [[x,y]...] (plan coords 0..1000), u (0..1 progress along the route), icons: [{who:"sb"|"bn"|"pa", u, off:[dx,dy]}],
        marks: [{x,y,label,col}], check: "✓" | "✗" | null, checkA } */
function blueprint(o) {
  const g = octx, w = out.width, h = out.height, s = SCALE, k = o.k ?? 1; if (k <= 0) return;
  g.save(); g.globalAlpha = k;
  const slide = (1 - ss(k)) * 120 * s; g.translate(0, slide);
  g.fillStyle = "#0b3f8a"; g.fillRect(0, -slide, w, h + slide);
  g.strokeStyle = "rgba(160,210,255,0.16)"; g.lineWidth = 1.5 * s; for (let x = 0; x < w; x += 30 * s) { g.beginPath(); g.moveTo(x, -slide); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 30 * s) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = "rgba(160,210,255,0.3)"; g.lineWidth = 2.5 * s; for (let x = 0; x < w; x += 150 * s) { g.beginPath(); g.moveTo(x, -slide); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 150 * s) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  // plan area: 1000x1000 units mapped to a square in the middle
  const S_ = 940 * s / 1000, ox = 70 * s, oy = 640 * s, P = (x, y) => [ox + x * S_, oy + y * S_];
  g.lineCap = "round"; g.lineJoin = "round";
  g.strokeStyle = "#eaf6ff"; g.lineWidth = 9 * s; (o.walls || []).forEach(([x0, y0, x1, y1]) => { const a = P(x0, y0), b = P(x1, y1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
  g.font = `700 ${30 * s}px "DejaVu Sans Mono", monospace`; g.textAlign = "center"; g.fillStyle = "rgba(234,246,255,0.85)";
  (o.rooms || []).forEach((r) => { const a = P(r.x, r.y); g.strokeStyle = "rgba(234,246,255,0.7)"; g.lineWidth = 3 * s; g.setLineDash([10 * s, 8 * s]); g.strokeRect(a[0], a[1], r.w * S_, r.h * S_); g.setLineDash([]); if (r.label) g.fillText(r.label, a[0] + r.w * S_ / 2, a[1] + r.h * S_ / 2 + 10 * s); });
  // route: drawn up to u, dashed, with an arrow head
  const R = o.route || []; if (R.length > 1) {
    const segs = []; let tot = 0; for (let i = 1; i < R.length; i++) { const d = Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]); segs.push(d); tot += d; }
    const at = (u) => { let d = u * tot; for (let i = 0; i < segs.length; i++) { if (d <= segs[i] || i === segs.length - 1) { const f = segs[i] ? Math.min(1, d / segs[i]) : 0; return [lerp(R[i][0], R[i + 1][0], f), lerp(R[i][1], R[i + 1][1], f), Math.atan2(R[i + 1][1] - R[i][1], R[i + 1][0] - R[i][0])]; } d -= segs[i]; } return [...R[R.length - 1], 0]; };
    const u = clamp(o.u ?? 1); g.strokeStyle = "#ffe14a"; g.lineWidth = 8 * s; g.setLineDash([22 * s, 14 * s]); g.lineDashOffset = -(o.t || 0) * 60 * s; g.beginPath();
    const n = 60; for (let i = 0; i <= n; i++) { const q = at((i / n) * u), a = P(q[0], q[1]); i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1]); } g.stroke(); g.setLineDash([]);
    if (u > 0.02) { const q = at(u), a = P(q[0], q[1]); g.save(); g.translate(a[0], a[1]); g.rotate(q[2]); g.fillStyle = "#ffe14a"; g.beginPath(); g.moveTo(26 * s, 0); g.lineTo(-10 * s, -18 * s); g.lineTo(-10 * s, 18 * s); g.closePath(); g.fill(); g.restore(); }
    // character tokens along the route
    const cols = { sb: "#ff3a4a", bn: "#ffe14a", pa: "#ff9a2a" }, ini = { sb: "SB", bn: "BN", pa: "PA" };
    (o.icons || []).forEach((ic) => { const q = at(clamp(ic.u)), a = P(q[0] + (ic.off ? ic.off[0] : 0), q[1] + (ic.off ? ic.off[1] : 0)); g.fillStyle = cols[ic.who]; g.strokeStyle = "#0b1a3a"; g.lineWidth = 6 * s; g.beginPath(); g.arc(a[0], a[1], 34 * s, 0, PI * 2); g.fill(); g.stroke(); g.fillStyle = "#0b1a3a"; g.font = `900 ${30 * s}px Inter`; g.fillText(ini[ic.who], a[0], a[1] + 11 * s); });
  }
  (o.marks || []).forEach((m) => { const a = P(m.x, m.y); g.strokeStyle = m.col || "#ff4a6a"; g.lineWidth = 7 * s; g.beginPath(); g.moveTo(a[0] - 26 * s, a[1] - 26 * s); g.lineTo(a[0] + 26 * s, a[1] + 26 * s); g.moveTo(a[0] + 26 * s, a[1] - 26 * s); g.lineTo(a[0] - 26 * s, a[1] + 26 * s); g.stroke(); if (m.label) { g.fillStyle = m.col || "#ff4a6a"; g.font = `800 ${28 * s}px "DejaVu Sans Mono", monospace`; g.fillText(m.label, a[0], a[1] + 64 * s); } });
  // header
  g.textAlign = "left"; g.fillStyle = "#eaf6ff"; g.font = `800 ${34 * s}px "DejaVu Sans Mono", monospace`; g.fillText(o.title || "OPERATION: HEIST", 70 * s, 200 * s);
  g.strokeStyle = "#eaf6ff"; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(70 * s, 220 * s); g.lineTo(w - 70 * s, 220 * s); g.stroke();
  if (o.step) { g.font = `italic 900 ${96 * s}px Inter`; g.fillStyle = "#ffe14a"; g.fillText(o.step, 70 * s, 340 * s); }
  if (o.stepText) { g.font = `900 ${58 * s}px Inter`; g.fillStyle = "#ffffff"; g.fillText(o.stepText, 70 * s, 430 * s); }
  if (o.check && (o.checkA ?? 1) > 0) { g.save(); g.globalAlpha = k * (o.checkA ?? 1); const ok = o.check === "✓"; g.translate(w - 200 * s, 330 * s); g.rotate(-0.15); g.scale(1 + 0.3 * Math.max(0, 1 - (o.checkA ?? 1)), 1 + 0.3 * Math.max(0, 1 - (o.checkA ?? 1))); g.strokeStyle = ok ? "#5dff8a" : "#ff3a4a"; g.lineWidth = 10 * s; g.strokeRect(-110 * s, -80 * s, 220 * s, 160 * s); g.fillStyle = ok ? "#5dff8a" : "#ff3a4a"; g.font = `900 ${130 * s}px Inter`; g.textAlign = "center"; g.fillText(o.check, 0, 46 * s); g.restore(); }
  g.restore();
}
/* ---------- auto stereo pan (EP27): where is a speaker's face on screen at time t? -1 left .. 1 right, null when off screen ---------- */
window.panAt = (who, t) => { window.renderAt(t); const c = window.CH[{ sb: "SB", bn: "BN", pa: "PA" }[who]]; if (!c || !c.root.visible) return null;
  const p = c.head.getWorldPosition(new THREE.Vector3()); p.y += 0.5; const v = p.clone().project(camera); const behind = p.clone().applyMatrix4(camera.matrixWorldInverse).z > 0;
  return behind || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05 ? null : v.x; };
/* ---------- EP29 visuals upgrade: thermal camera ----------
   thermalView(on, {cold}) swaps every mesh to a heat-palette shader (black-purple-red-orange-yellow-white).
   Heat comes from obj.userData.heat on the mesh or its nearest ancestor (characters ~0.9, default `cold` 0.12);
   facing surfaces read hotter (fresnel), so shapes stay readable. Points/sprites hide while it is on.
   thermalHud(o) draws grain, scanlines, a crosshair, a temperature scale and a label on the 2D canvas. */
const THERM = { mats: new Map(), on: false };
function thermMat(h) { const k = Math.round(h * 100); if (THERM.mats.has(k)) return THERM.mats.get(k);
  const m = new THREE.ShaderMaterial({ uniforms: { heat: { value: h } }, toneMapped: false,
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix *
#ifdef USE_INSTANCING
      instanceMatrix *
#endif
      vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float heat; varying vec3 vN; varying vec3 vV;
      vec3 pal(float t){ if (t < 0.25) return mix(vec3(0.02,0.0,0.07), vec3(0.32,0.02,0.55), t / 0.25); if (t < 0.5) return mix(vec3(0.32,0.02,0.55), vec3(0.92,0.12,0.2), (t - 0.25) / 0.25);
        if (t < 0.75) return mix(vec3(0.92,0.12,0.2), vec3(1.0,0.62,0.05), (t - 0.5) / 0.25); return mix(vec3(1.0,0.62,0.05), vec3(1.0,1.0,0.82), (t - 0.75) / 0.25); }
      void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float h = heat * (0.5 + 0.5 * f); gl_FragColor = vec4(pal(clamp(h, 0.0, 1.0)), 1.0); }` });
  THERM.mats.set(k, m); return m; }
function thermalView(on, o = {}) {
  if (on === THERM.on) return; THERM.on = on; const cold = o.cold ?? 0.12;
  scene.traverse((ob) => {
    if (ob.isPoints || ob.isSprite || ob.isLine) { if (on) { ob.userData._tv = ob.visible; ob.visible = false; } else if (ob.userData._tv !== undefined) ob.visible = ob.userData._tv; return; }
    if (!ob.isMesh) return;
    if (on) { let h = null, p = ob; while (p && h === null) { if (p.userData.heat !== undefined) h = p.userData.heat; p = p.parent; } ob.userData._m = ob.material; ob.material = thermMat(h ?? cold); }
    else if (ob.userData._m) { ob.material = ob.userData._m; delete ob.userData._m; } });
  if (typeof bloomPass !== "undefined") { if (on) { THERM.bs = bloomPass.strength; bloomPass.strength = 0; } else if (THERM.bs !== undefined) bloomPass.strength = THERM.bs; }
}
function thermalHud(o = {}) {
  const g = octx, w = out.width, h = out.height, s = SCALE, t = o.t || 0;
  g.save(); g.globalAlpha = 0.09; for (let i = 0; i < 900; i++) { const x = hash(i * 1.7 + Math.floor(t * 30) * 13.1) * w, y = hash(i * 3.1 + Math.floor(t * 30) * 7.7) * h; g.fillStyle = i % 2 ? "#fff" : "#000"; g.fillRect(x, y, 3 * s, 3 * s); }
  g.globalAlpha = 0.12; g.fillStyle = "#000"; for (let y = 0; y < h; y += 6 * s) g.fillRect(0, y, w, 2 * s); g.restore();
  g.save(); g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 3 * s; const cx = w / 2, cy = h * 0.5;
  g.beginPath(); g.moveTo(cx - 60 * s, cy); g.lineTo(cx - 18 * s, cy); g.moveTo(cx + 18 * s, cy); g.lineTo(cx + 60 * s, cy); g.moveTo(cx, cy - 60 * s); g.lineTo(cx, cy - 18 * s); g.moveTo(cx, cy + 18 * s); g.lineTo(cx, cy + 60 * s); g.stroke();
  const br = (x, y, dx, dy) => { g.beginPath(); g.moveTo(x, y + dy * 70 * s); g.lineTo(x, y); g.lineTo(x + dx * 70 * s, y); g.stroke(); }; const m = 50 * s; br(m, 230 * s, 1, 1); br(w - m, 230 * s, -1, 1); br(m, h - 230 * s, 1, -1); br(w - m, h - 230 * s, -1, -1);
  // scale bar
  const bx = w - 90 * s, by = 520 * s, bh = 700 * s, gr = g.createLinearGradient(0, by + bh, 0, by); [[0, "#050012"], [0.25, "#52088c"], [0.5, "#eb1f33"], [0.75, "#ff9e0d"], [1, "#ffffd0"]].forEach(([k, c]) => gr.addColorStop(k, c));
  g.fillStyle = gr; g.fillRect(bx, by, 26 * s, bh); g.strokeRect(bx, by, 26 * s, bh);
  g.fillStyle = "#fff"; g.font = `700 ${26 * s}px "DejaVu Sans Mono", monospace`; g.textAlign = "right"; g.fillText("40°", bx - 10 * s, by + 20 * s); g.fillText("-20°", bx - 10 * s, by + bh);
  g.textAlign = "left"; g.font = `800 ${36 * s}px "DejaVu Sans Mono", monospace`; g.fillText(o.label || "THERMAL", 70 * s, 290 * s);
  if (o.readout) { g.textAlign = "center"; g.font = `800 ${44 * s}px "DejaVu Sans Mono", monospace`; g.fillStyle = o.readCol || "#ffe14a"; g.fillText(o.readout, cx, cy + 120 * s); }
  if (Math.floor(t * 2) % 2) { g.fillStyle = "#ff3a4a"; g.beginPath(); g.arc(w - 120 * s, 280 * s, 12 * s, 0, PI * 2); g.fill(); }
  g.restore();
}

/* ---------- EP32: split screen. splitScreen(panels, opts) renders each panel's view and draws the centre band of it into its strip of the output.
   panels: [{ view: () => void (set scene/camera for this panel), label, col, slide: 0..1 }]; each view must leave the camera ready; this calls present().
   Use a wide fov (~70 for 3 strips, ~60 for 2) since only the middle band of the frame is kept. ---------- */
function splitScreen(panels, o = {}) {
  const g = octx, W = out.width, H = out.height, n = panels.length, s = SCALE, gap = 10 * s, dom = renderer.domElement, rr = dom.height / H;
  g.fillStyle = "#07050c"; g.fillRect(0, 0, W, H);
  panels.forEach((p, i) => {
    const y0 = (i * H) / n + (i ? gap / 2 : 0), ph = H / n - (i ? gap / 2 : 0) - (i < n - 1 ? gap / 2 : 0);
    p.view(); present();
    const dx = (1 - (p.slide ?? 1)) * W * (i % 2 ? 1 : -1);
    g.drawImage(dom, 0, (dom.height - ph * rr) / 2, dom.width, ph * rr, dx, y0, W, ph);
    const vg = g.createLinearGradient(0, y0, 0, y0 + ph); vg.addColorStop(0, "rgba(0,0,0,0.35)"); vg.addColorStop(0.25, "rgba(0,0,0,0)"); vg.addColorStop(0.75, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.35)"); g.fillStyle = vg; g.fillRect(dx, y0, W, ph);
    if (p.label) { g.save(); g.translate(dx, 0); g.font = `900 ${34 * s}px Inter`; const tw = g.measureText(p.label).width; g.fillStyle = p.col || "#ffe14a"; g.beginPath(); g.roundRect(28 * s, y0 + 22 * s, tw + 40 * s, 54 * s, 12 * s); g.fill(); g.fillStyle = "#0b0912"; g.textAlign = "left"; g.fillText(p.label, 48 * s, y0 + 61 * s);
      if (o.clock) { g.font = `700 ${34 * s}px 'DejaVu Sans Mono', monospace`; g.textAlign = "right"; g.fillStyle = "#ffe14a"; g.strokeStyle = "#0b0912"; g.lineWidth = 6 * s; g.strokeText(o.clock, W - 30 * s, y0 + 62 * s); g.fillText(o.clock, W - 30 * s, y0 + 62 * s); } g.restore(); }
    if (p.after) p.after(y0, ph, dx);
  });
  // strip borders
  g.fillStyle = o.border || "#ffe14a"; for (let i = 1; i < n; i++) g.fillRect(0, (i * H) / n - 3 * s, W, 6 * s);
}

/* EP35 visuals upgrade: picture-in-picture inset (rear-view mirror, phone, monitor).
   pipView(view, o) renders a second camera (view() sets camera like a shot) and draws its centre into an inset:
   o = {x, y, w, h (1080x1920 units, centre), shape: "mirror"|"rect", a (alpha/slide 0..1), label, col}. Camera is restored afterwards. */
function pipView(view, o = {}) {
  const a = o.a ?? 1; if (a <= 0.01) return;
  const g = octx, s = SCALE, dom = renderer.domElement, W = out.width, H = out.height;
  const sp = camera.position.clone(), sq = camera.quaternion.clone(), sf = camera.fov;
  view(); camera.updateProjectionMatrix(); present();
  const w = (o.w ?? 640) * s, h = (o.h ?? 230) * s, cx = (o.x ?? 540) * s, cy = (o.y ?? 560) * s - (1 - a) * 400 * s, rr = dom.width / W;
  const srcW = dom.width * 0.9, srcH = srcW * h / w;
  const path = () => { g.beginPath(); if ((o.shape ?? "mirror") === "mirror") { g.ellipse(cx, cy, w / 2, h / 2, 0, 0, PI * 2); } else g.roundRect(cx - w / 2, cy - h / 2, w, h, 26 * s); };
  g.save(); g.globalAlpha = Math.min(1, a * 1.5);
  g.fillStyle = "#0b0912"; g.save(); g.translate(0, 10 * s); path(); g.fill(); g.restore();                      // drop shadow
  g.save(); path(); g.clip(); g.drawImage(dom, (dom.width - srcW) / 2, (dom.height - srcH) / 2, srcW, srcH, cx - w / 2, cy - h / 2, w, h);
  const gl = g.createLinearGradient(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2); gl.addColorStop(0, "rgba(255,255,255,0.18)"); gl.addColorStop(0.35, "rgba(255,255,255,0)"); gl.addColorStop(1, "rgba(0,0,0,0.25)"); g.fillStyle = gl; g.fillRect(cx - w / 2, cy - h / 2, w, h); g.restore();
  g.lineWidth = 14 * s; g.strokeStyle = "#16141c"; path(); g.stroke(); g.lineWidth = 4 * s; g.strokeStyle = o.col ?? "#8a8798"; path(); g.stroke();
  if ((o.shape ?? "mirror") === "mirror") { g.fillStyle = "#16141c"; g.fillRect(cx - 14 * s, cy - h / 2 - 120 * s, 28 * s, 112 * s); }
  if (o.label) { g.font = `900 ${30 * s}px Inter`; const tw = g.measureText(o.label).width; g.fillStyle = o.col ?? "#ffe14a"; g.beginPath(); g.roundRect(cx - tw / 2 - 18 * s, cy + h / 2 - 8 * s, tw + 36 * s, 46 * s, 10 * s); g.fill(); g.fillStyle = "#0b0912"; g.textAlign = "center"; g.fillText(o.label, cx, cy + h / 2 + 26 * s); }
  g.restore();
  camera.position.copy(sp); camera.quaternion.copy(sq); camera.fov = sf; camera.updateProjectionMatrix();
}
