# ASMR sound track for "1 Cut vs 10,000 Cuts" (episode.py: fruits x SEG s), no music.
# python3 sound.py frames out.wav
import sys, json, os, wave
import numpy as np
from scipy.signal import butter, sosfilt

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from episode import FRUITS, SEG, T_SPLIT, T_FIN
SR = 48000
SFX = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'pack', 'Stick3D-Pack', 'sfx')
rng = np.random.default_rng(11)

PROF = {  # crunch gain, crackles/s, band, juice gain
    'lemon':       dict(cr=0.55, ck=140, band=(1200, 7000), ju=0.95),
    'pomegranate': dict(cr=0.60, ck=650, band=(1500, 9000), ju=0.80),
    'apple':       dict(cr=1.00, ck=380, band=(1800, 9500), ju=0.35),
    'pineapple':   dict(cr=0.85, ck=260, band=(900, 6000),  ju=0.70),
    'strawberry':  dict(cr=0.28, ck=60,  band=(800, 5000),  ju=1.05),
    'starfruit':   dict(cr=0.80, ck=320, band=(1500, 8500), ju=0.85),
    'mango':       dict(cr=0.32, ck=80,  band=(900, 5500),  ju=1.10),
    'avocado':     dict(cr=0.22, ck=45,  band=(700, 4500),  ju=0.55),
    'banana':      dict(cr=0.20, ck=40,  band=(600, 4000),  ju=0.45),
    'papaya':      dict(cr=0.34, ck=110, band=(900, 6000),  ju=0.95),
    'cantaloupe':  dict(cr=0.85, ck=280, band=(1200, 8000), ju=0.95),
}

def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, min(hi, SR / 2 - 100)], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f, order=2):
    return sosfilt(butter(order, f, 'lowpass', fs=SR, output='sos'), x)
def env(n, a, d_pow=1.0):
    t = np.linspace(0, 1, n)
    att = np.clip(t / max(a, 1e-3), 0, 1)
    return att * (1 - t) ** d_pow

def crunch(dur, p, gain=1.0):
    n = max(64, int(dur * SR))
    x = bp(rng.standard_normal(n), *p['band']) * 0.25
    x *= np.linspace(0.4, 1.0, n) * (1 - np.linspace(0, 1, n) ** 6)
    k = rng.poisson(p['ck'] * dur)
    for _ in range(k):
        i = rng.integers(0, n); m = int(SR * rng.uniform(0.002, 0.007))
        c = rng.standard_normal(m) * np.exp(-np.linspace(0, 6, m))
        f = rng.uniform(1500, 7000)
        c = bp(c, f * 0.7, f * 1.4, 1) * rng.uniform(0.5, 1.6)
        e = min(n, i + m); x[i:e] += c[:e - i]
    return x * p['cr'] * gain

def squelch(dur, p, gain=1.0):
    n = int(dur * SR)
    x = lp(rng.standard_normal(n), 1100) * 0.6
    am = np.zeros(n)
    for _ in range(int(6 + 40 * dur)):
        c = rng.integers(0, n); w = int(SR * rng.uniform(0.004, 0.015))
        lo, hi = max(0, c - w), min(n, c + w)
        am[lo:hi] += np.hanning(hi - lo) * rng.uniform(0.3, 1.0) if hi - lo > 2 else 0
    x *= (0.25 + am) * env(n, 0.05, 1.5)
    # wet chirps
    for _ in range(int(2 + 8 * dur)):
        c = rng.integers(0, max(1, n - 2000)); m = int(SR * rng.uniform(0.01, 0.03))
        t = np.arange(m) / SR; f0 = rng.uniform(250, 600)
        ch = np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f0 * 0.5, m)) / SR) * np.exp(-t * 120)
        e = min(n, c + m); x[c:e] += ch[:e - c] * 0.25
    return x * p['ju'] * gain

def tock(gain=1.0):
    n = int(0.09 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 150 * t) * np.exp(-t * 55) * 0.9
    x += np.sin(2 * np.pi * 420 * t) * np.exp(-t * 90) * 0.25
    cl = bp(rng.standard_normal(n), 2500, 9000) * np.exp(-t * 400) * 0.5
    return (x + cl) * gain

def drip(gain=1.0):
    m = int(0.06 * SR); t = np.arange(m) / SR; f0 = rng.uniform(1300, 2300)
    return np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f0 * 0.55, m)) / SR) * np.exp(-t * 70) * gain

def swish(dur=0.09, gain=1.0):
    n = int(dur * SR)
    return bp(rng.standard_normal(n), 2000, 6000) * env(n, 0.3, 2.0) * gain * 0.4

def thud(gain=1.0):
    n = int(0.2 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 85 * t) * np.exp(-t * 22) + lp(rng.standard_normal(n), 400) * np.exp(-t * 30) * 0.4) * gain

def load(name):
    with wave.open(os.path.join(SFX, name + '.wav')) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        if w.getnchannels() == 2: a = a.reshape(-1, 2).mean(1)
    return a

WHOOSH, IMPACT = load('whoosh'), load('impact')
N = int(SEG * len(FRUITS) * SR)
out = np.zeros((N, 2), np.float32)

def put(x, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= N: return
    if i < 0: x = x[-i:]; i = 0
    e = min(N, i + len(x)); x = x[:e - i] * gain
    out[i:e, 0] += x * np.sqrt(0.5 * (1 - pan)); out[i:e, 1] += x * np.sqrt(0.5 * (1 + pan))

frames_dir = sys.argv[1]
for fi, fr in enumerate(FRUITS):
    off = fi * SEG
    info = json.load(open(os.path.join(frames_dir, fr, 'cuts.json')))
    p = PROF[fr]
    cuts = info['cuts']; tc = info['t_cut1']
    # ---- 1 CUT: one slow, satisfying cut
    put(crunch(0.24, p, 1.4), off + tc - 0.23, 0.9)
    put(tock(1.0), off + tc, 0.8)
    put(squelch(0.45, p, 1.3), off + tc - 0.02, 0.9)
    put(thud(0.5), off + tc + 0.25, 0.6, -0.3); put(thud(0.5), off + tc + 0.3, 0.6, 0.3)
    for _ in range(14):
        put(drip(), off + tc + rng.uniform(0.25, 1.4), rng.uniform(0.08, 0.2), rng.uniform(-0.7, 0.7))
    # ---- 10,000 CUTS: fruit slides in, then every cut
    put(WHOOSH, off + T_SPLIT - 0.12, 0.35)
    for k, t in enumerate(cuts):
        P = (cuts[k + 1] - t) if k + 1 < len(cuts) else (t - cuts[k - 1])
        dur = 0.35 * P + 0.01 if k else 0.11
        pan = float(rng.uniform(-0.25, 0.25))
        g = float(rng.uniform(0.85, 1.1))
        put(crunch(dur, p, g), off + t - dur, 0.8, pan)
        put(tock(g * 0.8), off + t, 0.55, pan)
        put(squelch(min(0.16, 0.9 * P), p, g * 0.8), off + t - 0.01, 0.6, pan)
        put(swish(0.07, 0.6), off + t + 0.30, 0.35, 0.4)   # slice lands on the fan
    # ---- finale: 10,000 hit + slices fanning out
    put(IMPACT, off + T_FIN, 0.9)
    n = len(cuts)
    for k in range(n):
        put(swish(0.12, 0.5), off + T_FIN + 0.05 + 0.95 * k / max(1, n - 1), 0.4, float(rng.uniform(-0.6, 0.6)))
    # ---- whoosh into the next fruit
    if fi < len(FRUITS) - 1:
        put(WHOOSH, off + SEG - 0.3, 0.9)

out /= max(1e-6, np.abs(out).max()) / 0.9
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
print('audio', N / SR, 's')
