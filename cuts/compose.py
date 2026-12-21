# Titles, CUTS counter, watermark, whip transitions; encodes 1920x1080 30 fps H.264 + AAC.
# python3 compose.py frames audio.wav out.mp4 [--preview N]  (N = only every N-th second for a quick look)
import sys, os, re, json, math, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from episode import FRUITS as FR, FPS, SEGF, T_SPLIT, T_FIN, TOTAL
W, H = 1920, 1080
TQ = T_FIN + 1.6   # end question
ANTON = os.path.join(HERE, 'Anton-Regular.ttf')
SEMI = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
frames_dir, audio, out = sys.argv[1], sys.argv[2], sys.argv[3]
only = None
if '--frames' in sys.argv:   # debug: write PNGs of given global frame indices instead of a video
    only = [int(x) for x in sys.argv[sys.argv.index('--frames') + 1].split(',')]

_fc = {}
def font(path, size):
    k = (path, size)
    if k not in _fc: _fc[k] = ImageFont.truetype(path, size)
    return _fc[k]

def text_img(txt, size, fill, stroke, path=ANTON):
    f = font(path, size)
    l, t, r, b = f.getbbox(txt, stroke_width=stroke)
    im = Image.new('RGBA', (r - l + 24, b - t + 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.text((12 - l, 12 - t), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0, 255))
    # soft drop shadow for depth
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sh.putalpha(im.getchannel('A').filter(ImageFilter.GaussianBlur(6)).point(lambda v: v * 0.55))
    base = Image.new('RGBA', (im.width + 8, im.height + 8), (0, 0, 0, 0))
    base.alpha_composite(sh, (6, 8)); base.alpha_composite(im, (0, 0))
    return base

_tc = {}
def cached(key, fn):
    if key not in _tc: _tc[key] = fn()
    return _tc[key]

def paste_center(canvas, im, cx, cy, scale=1.0, alpha=1.0):
    if abs(scale - 1) > 1e-3:
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.LANCZOS)
    if alpha < 0.999:
        a = im.getchannel('A').point(lambda v: int(v * alpha)); im = im.copy(); im.putalpha(a)
    canvas.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))

def eoutback(x, s=1.7):
    x = min(1, max(0, x)) - 1; return x * x * ((s + 1) * x + s) + 1

YELLOW = (255, 214, 10, 255)
WHITE = (255, 255, 255, 255)

def counter_value(t, cuts):
    if t < T_SPLIT:
        return 0 if t < 0.42 else 1
    if t >= T_FIN: return 10000
    n = sum(1 for c in cuts if c <= t)
    t10 = cuts[9]
    if t <= t10: return n
    u = (t - t10) / (T_FIN - 0.05 - t10)
    v = int(10 * (999.9 ** (min(1.0, u) ** 1.25)))
    return max(n, min(9999, v))

def overlay(img, fi, f, cuts):
    t = f / FPS
    cv = img.convert('RGBA')
    # top title
    if t < T_SPLIT:
        ti = cached('t1', lambda: text_img('1 CUT', 128, WHITE, 9))
        s = 1.0 + 0.25 * (1 - eoutback(t / 0.25)) if fi > 0 or True else 1.0
        paste_center(cv, ti, W / 2, 105, s)
    else:
        ti = cached('t2', lambda: text_img('10,000 CUTS', 128, YELLOW, 9))
        s = 1.0 + 0.35 * (1 - eoutback((t - T_SPLIT) / 0.3))
        paste_center(cv, ti, W / 2, 105, s)
    # bottom counter
    v = counter_value(t, cuts)
    lab = cached('lab', lambda: text_img('CUTS', 54, WHITE, 6))
    num_txt = '{:,}'.format(v)
    hit = t >= T_FIN
    col = YELLOW if hit else WHITE
    num = cached(('n', num_txt, hit), lambda: text_img(num_txt, 96, col, 8))
    sc = 1.0
    if hit:
        sc = 1.0 + 0.9 * (1 - eoutback((t - T_FIN) / 0.4, 2.2))
        # flash ring
        if t - T_FIN < 0.35:
            a = 1 - (t - T_FIN) / 0.35
            ov = Image.new('RGBA', (W, H), (255, 240, 180, int(70 * a)))
            cv.alpha_composite(ov)
    total_w = lab.width + 20 + num.width * sc
    x0 = W / 2 - total_w / 2
    paste_center(cv, lab, x0 + lab.width / 2, 985)
    paste_center(cv, num, x0 + lab.width + 20 + num.width * sc / 2, 975, sc)
    if fi == len(FR) - 1 and t >= TQ:
        q = cached('q', lambda: text_img('Which one was the most satisfying?', 64, WHITE, 6))
        paste_center(cv, q, W / 2, 860, 1.0 + 0.2 * (1 - eoutback((t - TQ) / 0.35)), min(1, (t - TQ) / 0.2))
    wm = cached('wm', lambda: text_img('UNREAL TEXTURE LAB', 22, (235, 235, 235, 150), 0, SEMI))
    cv.alpha_composite(wm, (W - wm.width - 24, H - wm.height - 18))
    return cv.convert('RGB')

def whip(img, amount, direction):
    """horizontal whip pan: shift + directional blur. amount 0..1"""
    if amount <= 0.001: return img
    a = np.asarray(img).astype(np.float32)
    shift = int(direction * amount * W * 0.7)
    a = np.roll(a, shift, axis=1)
    if shift < 0: a[:, shift:] = 0
    elif shift > 0: a[:, :shift] = 0
    k = int(5 + amount * 160)
    cs = np.cumsum(np.pad(a, ((0, 0), (k, 0), (0, 0)), mode='edge'), axis=1)
    a = (cs[:, k:] - cs[:, :-k]) / k
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def get_frame(fi, f):
    p = os.path.join(frames_dir, FR[fi], '%04d.png' % (f + 1))
    im = Image.open(p).convert('RGB')
    if im.size != (W, H): im = im.resize((W, H), Image.LANCZOS)
    return im

CUTS = [json.load(open(os.path.join(frames_dir, fr, 'cuts.json')))['cuts'] for fr in FR]
OUT_N, IN_N = 6, 4

def render(g):
    fi, f = divmod(g, SEGF)
    img = get_frame(fi, f)
    if fi < len(FR) - 1 and f >= SEGF - OUT_N:
        img = whip(img, ((f - (SEGF - OUT_N) + 1) / OUT_N) ** 1.6, -1)
    if fi > 0 and f < IN_N:
        img = whip(img, (1 - (f + 1) / (IN_N + 1)) ** 1.6, -1)
        img = whip(img, 0, 1)
    return overlay(img, fi, f, CUTS[fi])

if only:
    os.makedirs(out, exist_ok=True)
    for g in only: render(g).save(os.path.join(out, 'c%05d.jpg' % g), quality=88)
    sys.exit()

N = SEGF * len(FR)
# mastering: synth audio has ~25 dB crest factor, so linear loudnorm can't reach -14 LUFS without clipping.
# gain to -26 LUFS-relative target, oversampled double limiter at -4 dBFS; AAC twoloop overshoot ~2 dB
# -> about -16 LUFS / -2 dBTP with crunchy transients kept.
meas = subprocess.run(['ffmpeg', '-hide_banner', '-i', audio, '-af', 'ebur128', '-f', 'null', '-'],
                      capture_output=True, text=True).stderr
lin = float(re.findall(r'I:\s+(-?[0-9.]+) LUFS', meas)[-1])
gain = -10.0 - lin
LN = ('highpass=f=25,aresample=192000,volume=%.2fdB,alimiter=limit=0.63:attack=2:release=60:level=false,'
      'alimiter=limit=0.63:attack=0.2:release=15:level=false,aresample=48000' % gain)
print('loudness in', lin, 'LUFS, gain', gain)
cmd = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
       '-i', audio, '-map', '0:v', '-map', '1:a',
       '-af', LN,
       '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
       '-c:a', 'aac', '-aac_coder', 'twoloop', '-b:a', '256k', '-t', '%g' % TOTAL, '-movflags', '+faststart', out]
pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for g in range(N):
    pr.stdin.write(render(g).tobytes())
    if g % 300 == 0: print('frame', g, flush=True)
pr.stdin.close(); pr.wait()
print('done', out)
