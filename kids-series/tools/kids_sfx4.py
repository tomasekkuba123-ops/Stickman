# EP4 self-synthesized water sounds for HappyHop Friends (numpy only, no samples)
import numpy as np, wave
SR = 48000; O = 'kidsfx/'; rng = np.random.default_rng(44)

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

def drop(f0=1400, d=0.06):
    t = T(d); f = f0 * (1 + 1.2 * t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d * 0.25))

def add(buf, y, i):
    m = min(len(y), len(buf) - i)
    if m > 0: buf[i:i + m] += y[:m]

# rain ambience: 113 s, rises over 2.6 s, fades 107.4-112.4 (placed at t=8.6)
D = 113.0; n = int(D * SR); t = T(D); chans = []
for c in range(2):
    ch = shaped(n, 400, 7000, 0.35) * 0.6 + shaped(n, 90, 600) * 0.35
    for k in range(int(D * 28)):
        add(ch, drop(rng.uniform(900, 3200), rng.uniform(0.02, 0.06)) * rng.uniform(0.08, 0.35), int(rng.integers(0, n)))
    chans.append(ch)
env = np.clip(t / 2.6, 0, 1) ** 1.5 * (1 - np.clip((t - 107.4) / 5.0, 0, 1)) ** 1.3 * (1 + 0.08 * np.sin(2 * np.pi * t / 9.0))
save('rainloop', np.stack([chans[0] * env, chans[1] * env], 1), 0.8)

# plink: one big drop on a shell
t = T(0.35); x = np.zeros(len(t)); add(x, drop(1800, 0.08), 0); x += 0.4 * np.sin(2 * np.pi * 3400 * t) * np.exp(-t / 0.04)
save('plink', x)

# sploosh: a big splash (low whump + bright spray + scattered drops)
t = T(1.4); x = shaped(len(t), 60, 500) * np.exp(-t / 0.18) * 1.2 + shaped(len(t), 300, 9000, 0.2) * np.minimum(t / 0.03, 1) * np.exp(-t / 0.45) * 0.8
for k in range(25):
    s = rng.uniform(0.05, 1.0); add(x, drop(rng.uniform(700, 2400), 0.05) * rng.uniform(0.1, 0.4) * np.exp(-s / 0.6), int(s * SR))
save('sploosh', x)

# pour: steady stream into water (3 s)
t = T(3.0); x = shaped(len(t), 250, 5000, 0.15) * (1 + 0.25 * np.sin(2 * np.pi * 7 * t + 2 * np.sin(2 * np.pi * 1.3 * t)))
for k in range(60): add(x, drop(rng.uniform(500, 1500), 0.04) * 0.25, int(rng.integers(0, len(t))))
save('pour', x * np.minimum(t / 0.15, 1) * np.minimum((3.0 - t) / 0.4, 1))

# gurgle: water running down the pipe (2.5 s of low bubbles)
t = T(2.5); x = shaped(len(t), 150, 1500) * 0.3
for k in range(40):
    tt = T(0.09); f = rng.uniform(180, 520) * (1 + 1.5 * tt / 0.09)
    add(x, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 0.09) * rng.uniform(0.3, 0.8), int(rng.integers(0, len(t))))
save('gurgle', x * np.minimum(t / 0.2, 1) * np.minimum((2.5 - t) / 0.4, 1))

# drip: single small drop
x = np.zeros(int(0.15 * SR)); add(x, drop(1300, 0.05), 0); save('drip', x)
print('ok4')
