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
