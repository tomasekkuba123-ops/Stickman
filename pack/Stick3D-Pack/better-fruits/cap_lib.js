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
