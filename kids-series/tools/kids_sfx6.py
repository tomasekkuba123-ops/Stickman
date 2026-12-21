# EP6 self-synthesized night sounds for HappyHop Friends (numpy only, no samples)
import numpy as np, wave
SR = 48000; O = 'kidsfx/'; rng = np.random.default_rng(66)

def save(n, x, norm=0.89):
    x = np.asarray(x, dtype=float)
    if x.ndim == 1: x = np.stack([x, x], 1)
    x = x / max(1e-9, np.abs(x).max()) * norm
    w = wave.open(O + n + '.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()

T = lambda d: np.arange(int(d * SR)) / SR

def shaped(n, lo, hi, tilt=0.0):
    X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
    g = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4) * np.maximum(f, 20) ** (-tilt)
    y = np.fft.irfft(X * g, n); return y / np.abs(y).max()

def add(buf, y, i):
    m = min(len(y), len(buf) - i)
    if m > 0: buf[i:i + m] += y[:m]

def hoot1(d, f0, glide):
    t = T(d); f = f0 * (1 + glide * np.sin(np.pi * t / d))
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.6
    y = (np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)) * env
    return y + shaped(len(t), f0 * 0.8, f0 * 3) * env * 0.08

# owl: "hoo... hoo-hoo" (2.2 s)
x = np.zeros(int(2.2 * SR)); add(x, hoot1(0.55, 390, 0.06), 0); add(x, hoot1(0.22, 400, 0.05), int(0.95 * SR)); add(x, hoot1(0.6, 380, 0.07), int(1.3 * SR))
save('owl', x)
# owlshort: single soft hoo
save('owlshort', hoot1(0.5, 410, 0.06))

# crickets ambience: 100 s with fade in and out
D = 100.0; n = int(D * SR); t = T(D); chans = []
for c in range(2):
    ch = shaped(n, 2000, 9000) * 0.02
    for k in range(5):
        f = rng.uniform(3800, 5200); rate = rng.uniform(1.3, 2.4); ph0 = rng.uniform(0, 6); amp = rng.uniform(0.3, 1)
        chirp = (np.sin(2 * np.pi * rate * t + ph0) > 0.55).astype(float)
        trill = 0.5 + 0.5 * np.sin(2 * np.pi * 30 * t)
        ch += np.sin(2 * np.pi * f * t) * chirp * trill * amp * 0.25
    chans.append(ch)
env = np.clip(t / 4, 0, 1) * (1 - np.clip((t - 94) / 6, 0, 1))
save('crickets', np.stack([chans[0] * env, chans[1] * env], 1), 0.7)

# wind: 16 s gusts building up
D = 16.0; n = int(D * SR); t = T(D); chans = []
for c in range(2):
    base = shaped(n, 120, 900, 0.3)
    hiss = shaped(n, 800, 4000)
    g = 0.55 + 0.45 * np.sin(2 * np.pi * t / 3.1 + c) * np.sin(2 * np.pi * t / 1.7)
    chans.append(base * g + hiss * g ** 2 * 0.25)
env = np.clip(t / 3, 0, 1) ** 1.5 * (0.6 + 0.4 * np.clip(t / 12, 0, 1)) * np.minimum((D - t) / 1.5, 1)
save('wind', np.stack([chans[0] * env, chans[1] * env], 1), 0.8)

# glow: lantern lights up (soft rising shimmer + bell)
t = T(1.1); f = 600 * (1 + 0.8 * np.minimum(t / 0.25, 1))
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.5) * np.minimum(t / 0.05, 1) * 0.5
for h, a in [(1, 1), (2.76, 0.4), (5.4, 0.2)]: x += a * np.sin(2 * np.pi * 1320 * h * t) * np.exp(-t / 0.35) * np.minimum(t / 0.01, 1) * 0.5
x += shaped(len(t), 3000, 10000) * np.exp(-t / 0.2) * 0.12
save('glow', x)

# paper: crinkly fold (0.5 s)
t = T(0.5); x = np.zeros(len(t))
for k in range(30): s = int(rng.uniform(0, 0.42) * SR); add(x, shaped(int(0.03 * SR), 1500, 8000) * np.exp(-T(0.03) / 0.008) * rng.uniform(0.3, 1), s)
save('paper', x * np.sin(np.pi * t / 0.5))
print('ok6')
