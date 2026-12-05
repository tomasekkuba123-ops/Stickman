"""Overlay titles + live cut counter + watermark on the rendered frames and encode the video (any fruit).

python compose.py <render_dir> <audio.wav> <out.mp4> [--phases 0,1,10,100,1000,10000] [--preview]
<render_dir>/p<N>_####.png frames, <render_dir>/events_<N>.json from build.py
"""
import argparse, json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1920, 1080, 60
BOLD = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
SEMI = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
LABEL = {1: "1 CUT", 10: "10 CUTS", 100: "100 CUTS", 1000: "1,000 CUTS", 10000: "10,000 CUTS"}
ACCENT = (255, 70, 80)


def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", size)


def ease_out_back(u):
    u = min(max(u, 0), 1)
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2


def text_layer(txt, size, fill=(255, 255, 255), fnt=BOLD, shadow=True, track=0):
    f = font(fnt, size)
    bb = f.getbbox(txt)
    w, h = bb[2] - bb[0] + 40 + track * len(txt), bb[3] - bb[1] + 40
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x = 20 - bb[0]
    if track:
        for ch in txt:
            d.text((x, 20 - bb[1]), ch, font=f, fill=fill)
            x += f.getlength(ch) + track
    else:
        d.text((x, 20 - bb[1]), txt, font=f, fill=fill)
    if shadow:
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
        sh.putalpha(im.split()[3].filter(ImageFilter.GaussianBlur(9)).point(lambda a: int(a * 0.8)))
        out = Image.new("RGBA", im.size, (0, 0, 0, 0))
        out.alpha_composite(sh, (0, 0))
        out.alpha_composite(sh, (0, 0))
        out.alpha_composite(im)
        return out
    return im


def paste_center(base, layer, cx, cy, scale=1.0, alpha=1.0):
    if scale <= 0.01 or alpha <= 0.01:
        return
    if abs(scale - 1) > 1e-3:
        layer = layer.resize((max(1, int(layer.width * scale)), max(1, int(layer.height * scale))), Image.LANCZOS)
    if alpha < 1:
        a = layer.split()[3].point(lambda v: int(v * alpha))
        layer = layer.copy()
        layer.putalpha(a)
    base.alpha_composite(layer, (int(cx - layer.width / 2), int(cy - layer.height / 2)))


def counter_curve(ph, data):
    """Per-frame cut count for the phase."""
    n = data["frames"]
    marks = data.get("cut_frames")
    out = [0] * (n + 1)
    if marks:
        marks = sorted(marks)
        j = 0
        for f in range(n + 1):
            while j < len(marks) and marks[j] <= f:
                j += 1
            out[f] = j
    else:
        f0, f1 = data["flurry"]
        for f in range(n + 1):
            u = min(max((f - f0) / (f1 - f0), 0), 1)
            out[f] = int(round(ph * (u ** 1.35)))
    return out


def overlay(ph, f, data, cnt, cache):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    n = data["frames"]
    if ph == 0:
        u = f / n
        a = min(1, max(0, (f - 10) / 10)) * min(1, max(0, (n - f) / 12))
        k = "intro"
        if k not in cache:
            cache[k] = (text_layer("1 CUT", 112), text_layer("vs", 72, fill=ACCENT), text_layer("10,000 CUTS", 112),
                        text_layer("UNREAL TEXTURE LAB", 34, fill=(230, 230, 230), fnt=SEMI, track=10))
        l1, l2, l3, l4 = cache[k]
        gap = 10
        total = l1.width + l2.width + l3.width + 2 * gap
        x = (W - total) / 2
        cy = H * 0.84
        paste_center(im, l1, x + l1.width / 2, cy, ease_out_back((f - 10) / 16), a)
        x += l1.width + gap
        paste_center(im, l2, x + l2.width / 2, cy + 6, ease_out_back((f - 20) / 14), a)
        x += l2.width + gap
        paste_center(im, l3, x + l3.width / 2, cy, ease_out_back((f - 28) / 16), a)
        paste_center(im, l4, W * 0.5, H * 0.08, 1.0, min(1, max(0, (f - 2) / 14)) * min(1, max(0, (n - f) / 12)))
        return im
    lab = cache.setdefault(("lab", ph), text_layer(LABEL[ph], 92))
    HX = 70                                   # HUD left edge
    paste_center(im, lab, HX - 20 + lab.width / 2, 96, ease_out_back(f / 20), 1.0)
    c = cnt[min(f, len(cnt) - 1)]
    key = ("cnt", c, ph)
    if key not in cache:
        cache.clear() if len(cache) > 400 else None
        cache[key] = text_layer(f"{c:,}  /  {ph:,}", 46, fill=(255, 255, 255), fnt=SEMI)
    lay = cache[key]
    paste_center(im, lay, HX - 20 + lay.width / 2, 172, 1.0, min(1, f / 15))
    # progress bar
    bw = 420
    x0, y0 = HX, 208
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((x0, y0, x0 + bw, y0 + 10), 5, fill=(255, 255, 255, 60))
    p = c / ph
    if p > 0:
        d.rounded_rectangle((x0, y0, x0 + max(10, int(bw * p)), y0 + 10), 5, fill=(*ACCENT, 255))
    # watermark
    # watermark: small, crisp, readable (bold, near-opaque, soft dark halo)
    wm = cache.setdefault("wm", text_layer("UNREAL TEXTURE LAB", 28, fill=(245, 245, 245), fnt=BOLD, track=6))
    paste_center(im, wm, W - wm.width / 2 - 18, H - 42, 1.0, 0.92)
    if ph == 10000 and f > n - 150:
        q = cache.setdefault("q", text_layer("Which one was the most satisfying?", 64))
        paste_center(im, q, W / 2, H * 0.88, ease_out_back((f - (n - 150)) / 20), min(1, (n - f) / 10 + 0.0001))
    return im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("render_dir")
    ap.add_argument("audio")
    ap.add_argument("out")
    ap.add_argument("--phases", default="0,1,10,100,1000,10000")
    ap.add_argument("--crf", default="16")
    ap.add_argument("--step", type=int, default=2, help="60 fps timeline frames per output frame (2 -> 30 fps)")
    ap.add_argument("--outsize", default="1920x1080")
    ap.add_argument("--no-audio", action="store_true")
    a = ap.parse_args()
    phases = [int(p) for p in a.phases.split(",")]
    offsets = []
    ow, oh = a.outsize.split("x")
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
           "-r", str(FPS // a.step), "-i", "-"]
    if not a.no_audio:
        cmd += ["-i", a.audio]
    cmd += ["-vf", f"scale={ow}:{oh}:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", a.crf,
            "-pix_fmt", "yuv420p", "-movflags", "+faststart"]
    if not a.no_audio:
        cmd += ["-c:a", "aac", "-b:a", "256k", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-shortest"]
    cmd += [a.out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for ph in phases:
        data = json.load(open(os.path.join(a.render_dir, f"events_{ph}.json")))
        cnt = counter_curve(ph, data) if ph else []
        cache = {}
        n = data["frames"]
        for f in range(1, n + 1, a.step):
            fp = os.path.join(a.render_dir, f"p{ph}_{f:04d}.png")
            base = Image.open(fp).convert("RGBA")
            if base.size != (W, H):
                base = base.resize((W, H), Image.LANCZOS)
            base.alpha_composite(overlay(ph, f, data, cnt, cache))
            # quick white flash on phase entry
            if ph and f <= 6:
                fl = Image.new("RGBA", (W, H), (255, 255, 255, int(200 * (1 - f / 6))))
                base.alpha_composite(fl)
            p.stdin.write(base.convert("RGB").tobytes())
        print("phase", ph, "done", flush=True)
    p.stdin.close()
    p.wait()


if __name__ == "__main__":
    main()
