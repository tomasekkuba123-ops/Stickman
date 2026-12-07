"""HUD + ASMR sound for the vertical "1 CUT vs 10,000 CUTS" Shorts (Unreal Texture Lab style).

python3 short_post.py <render_dir> <out.mp4>
<render_dir>/frames/####.png and <render_dir>/events.json come from candy_cane_cuts.py.
Sound is procedural (no downloads, no copyright): hard-candy cracks, knife on wood,
shard patter, rapid chops, sugar-dust crunch and a soft sleigh-bell sparkle.
"""
import json, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "fruitlab"))
import sound as S                       # noqa: E402
from compose import text_layer, paste_center, ease_out_back, BOLD, SEMI, ACCENT  # noqa: E402

SR = S.SR
rng = np.random.default_rng(24)
S.rng = rng


# ------------------------------------------------------------------ sound

def glass_pings(n_pings=6, strength=0.5):
    """hard-candy shards: short glassy resonances"""
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for _ in range(n_pings):
        f = rng.uniform(2600, 8200)
        o = rng.integers(0, n // 3)
        d = rng.uniform(0.006, 0.02)
        y[o:] += rng.uniform(0.3, 1) * np.sin(2 * np.pi * f * t[: n - o]) * np.exp(-t[: n - o] / d)
    return strength * y / (np.abs(y).max() + 1e-9)


def candy_crack(strength=1.0, size=1.0):
    """knife snapping through hard candy: bright crack + glass pings + woody thock"""
    n = int(0.35 * SR)
    y = np.zeros(n)
    c = S.crack(int(0.06 * SR), bright=1.25)
    y[:c.size] += 1.0 * c
    p = glass_pings(int(4 + 6 * size), 0.55)
    y[200:200 + p.size] += p
    k = S.thock(0.55 * size, f0=rng.uniform(150, 180))
    o = int(0.012 * SR)
    y[o:o + k.size] += k[: n - o]
    return strength * y


def chop(strength=0.6, crunch=1.0):
    """fast-stage chop: crunchy candy + knife tap on the board"""
    n = int(0.2 * SR)
    y = np.zeros(n)
    c = S.crack(int(0.035 * SR), bright=1.15) * crunch
    y[:c.size] += c
    k = S.thock(0.7, f0=rng.uniform(160, 200))
    o = int(0.006 * SR)
    y[o:o + k.size] += k[: n - o]
    return strength * y


def grind(dur, strength=0.5):
    """sugar crushed to powder: dense granular crunch"""
    n = int(dur * SR)
    y = S.fibers(dur, 2600) * 0.7 + 0.35 * S.band_noise(n, 2500, 12000) * S.band_noise(n, 15, 70).clip(0)
    sh = np.minimum(1, np.linspace(0, 8, n)) * np.minimum(1, np.linspace(6, 0, n))
    return strength * y * sh


def sand(dur, strength=0.25):
    """settling sugar dust: fine hiss of tiny grains"""
    n = int(dur * SR)
    y = S.patter(dur, 900, hard=1.0) * 1.2 + 0.25 * S.band_noise(n, 5000, 14000) * S.env_exp(n, dur * 0.25, 0.01)
    return strength * y


def bells(strength=0.18):
    """soft sleigh-bell sparkle for stage changes"""
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for _ in range(9):
        o = int(rng.uniform(0, 0.25) * SR)
        f = rng.uniform(3800, 6200)
        L = n - o
        tt = t[:L]
        y[o:] += rng.uniform(0.3, 1) * (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 1.51 * tt)) * np.exp(-tt / 0.12)
    return strength * y / (np.abs(y).max() + 1e-9)


def chime(strength=0.25):
    """final bell (C6 + E6 + G6)"""
    n = int(2.5 * SR)
    t = np.arange(n) / SR
    y = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in
            ((1046.5, 1, 1.2), (1318.5, 0.6, 0.9), (1568, 0.5, 0.8), (2093, 0.3, 0.5), (3140, 0.15, 0.25)))
    return strength * y / np.abs(y).max()


def make_audio(ev, out_wav):
    fps, frames = ev["fps"], ev["frames"]
    dur = frames / fps + 0.6
    buf = np.zeros((2, int(dur * SR)))
    place = S.place
    place(buf, S.ring(1.6), 0.05, 0.35)
    place(buf, S.whoosh(0.5), 0.0, 0.5)
    for st in ev["stages"]:
        t0 = (st["start"] - 1) / fps
        if st["n"] > 1:
            place(buf, S.whoosh(0.45), t0 - 0.2, 0.6)
        place(buf, bells(), t0 + 0.05, 1.0, pan=rng.uniform(-0.3, 0.3))
    for f, n, kind in ev["events"]:
        t = (f - 1) / fps
        pan = rng.uniform(-0.25, 0.25)
        if kind in ("slow", "cut"):
            g = 1.0 if kind == "slow" else 0.8
            place(buf, candy_crack(g, 1.3 if kind == "slow" else 0.9), t, 1.0, pan)
            place(buf, S.patter(0.6 if kind == "slow" else 0.35, 140 if kind == "slow" else 80, hard=1.0), t + 0.03, 0.8, pan)
        elif kind == "chop":
            g = {100: 0.65, 1000: 0.55, 10000: 0.5}.get(n, 0.6)
            place(buf, chop(g, 1.0 if n == 100 else 0.75), t + rng.uniform(-0.004, 0.004), 1.0, pan)
            if n >= 1000:
                place(buf, S.patter(0.15, 300, hard=1.0), t + 0.01, 0.5, pan)
        elif kind == "dust":
            place(buf, sand(1.8, 0.35), t, 1.0)
    for st in ev["stages"]:
        if st["n"] == 10000:
            c0, c1 = st["chop"]
            place(buf, grind((c1 - c0) / fps + 0.1, 0.35), (c0 - 1) / fps, 1.0)
            place(buf, chime(0.22), (st["end"] - 70) / fps, 1.0)
    # gentle room + limiter
    k = np.exp(-np.arange(int(0.08 * SR)) / (0.02 * SR)) * rng.standard_normal(int(0.08 * SR)) * 0.02
    for c in range(2):
        buf[c] += np.convolve(buf[c], k)[: buf.shape[1]]
    buf /= np.abs(buf).max() + 1e-9
    buf = np.tanh(buf * 1.6) / np.tanh(1.6)
    pcm = (buf.T * 0.89 * 32767).astype(np.int16)
    with wave.open(out_wav, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


# ------------------------------------------------------------------ HUD

def counters(ev):
    out = {}
    for st in ev["stages"]:
        n, (c0, c1) = st["n"], st["chop"]
        marks = sorted(f for f, m, k in ev["events"] if m == n and k in ("slow", "cut"))
        for f in range(st["start"], st["end"] + 1):
            if not st["fast"]:
                c = sum(1 for m in marks if m <= f)
                c = n if f > c1 + 6 else c
            else:
                u = min(max((f - c0) / max(1, c1 - c0), 0), 1)
                c = int(round(n * u ** 1.35))
            out[f] = (st, min(c, n))
    return out


def hud(f, W, H, ev, cnt, cache):
    s = W / 1080
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    st, c = cnt[f]
    n, f0, f1 = st["n"], st["start"], st["end"]
    # hook title on the first second
    if f < 26:
        a = min(1, f / 5) * min(1, (26 - f) / 6)
        k = ("hook", W)
        if k not in cache:
            cache[k] = (text_layer("1 CUT", int(120 * s)), text_layer("vs", int(80 * s), fill=ACCENT),
                        text_layer("10,000 CUTS", int(120 * s)))
        l1, l2, l3 = cache[k]
        paste_center(im, l1, W / 2, H * 0.43, ease_out_back(f / 8), a)
        paste_center(im, l2, W / 2, H * 0.43 + 118 * s, ease_out_back((f - 3) / 8), a)
        paste_center(im, l3, W / 2, H * 0.43 + 236 * s, ease_out_back((f - 6) / 8), a)
    else:
        fa = f - max(f0, 26)
        lab = cache.setdefault(("lab", n, W), text_layer(st["label"], int(118 * s)))
        out_a = min(1, max(0, (f1 + 1 - f) / 4)) if n != 10000 else 1
        paste_center(im, lab, W / 2, H * 0.115, ease_out_back(fa / 10), out_a)
        out_a *= min(1, max(0, (ev["frames"] - 62 - f) / 6))     # counter makes room for the question
        out_a *= min(1, max(0, fa / 6))
        key = ("cnt", c, n, W)
        if key not in cache:
            if len(cache) > 300:
                cache.clear()
            cache[key] = text_layer(f"{c:,}  /  {n:,}", int(54 * s), fnt=SEMI)
        lay = cache[key]
        paste_center(im, lay, W / 2, H * 0.80, 1.0, out_a)
        bw, bh = int(520 * s), max(4, int(14 * s))
        x0, y0 = (W - bw) // 2, int(H * 0.80 + 48 * s)
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((x0, y0, x0 + bw, y0 + bh), bh // 2, fill=(255, 255, 255, int(70 * out_a)))
        if c:
            d.rounded_rectangle((x0, y0, x0 + max(bh, int(bw * c / n)), y0 + bh), bh // 2,
                                fill=(*ACCENT, int(255 * out_a)))
    wm = cache.setdefault(("wm", W), text_layer("UNREAL TEXTURE LAB", int(30 * s), fill=(245, 245, 245), track=int(6 * s)))
    paste_center(im, wm, W / 2, H * 0.055, 1.0, 0.9)
    last = ev["frames"]
    if f > last - 60:
        k = ("q", W)
        if k not in cache:
            cache[k] = (text_layer("Which one was", int(76 * s)), text_layer("the most satisfying?", int(76 * s)))
        q1, q2 = cache[k]
        u = ease_out_back((f - (last - 60)) / 10)
        paste_center(im, q1, W / 2, H * 0.80, u)
        paste_center(im, q2, W / 2, H * 0.80 + 92 * s, u)
    return im


def main():
    rd, out = sys.argv[1], sys.argv[2]
    ev = json.load(open(os.path.join(rd, "events.json")))
    fps, frames = ev["fps"], ev["frames"]
    wav = os.path.join(rd, "sound.wav")
    make_audio(ev, wav)
    first = Image.open(os.path.join(rd, "frames", "0001.png"))
    W, H = first.size
    cnt = counters(ev)
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(fps),
           "-i", "-", "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "17",
           "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-14:TP=-1.0:LRA=11", "-c:a", "aac", "-b:a", "192k",
           "-ar", "48000", "-shortest", "-movflags", "+faststart", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    cache = {}
    for f in range(1, frames + 1):
        base = Image.open(os.path.join(rd, "frames", f"{f:04d}.png")).convert("RGBA")
        base.alpha_composite(hud(f, W, H, ev, cnt, cache))
        p.stdin.write(base.convert("RGB").tobytes())
    p.stdin.close()
    p.wait()
    print("done", out)


if __name__ == "__main__":
    main()
