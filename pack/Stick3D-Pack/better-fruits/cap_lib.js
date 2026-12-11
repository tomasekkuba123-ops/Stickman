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
