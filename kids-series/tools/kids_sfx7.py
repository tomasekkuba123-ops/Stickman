# EP7 self-synthesized wind bed for HappyHop Friends: the gusts follow the story's wind curve (numpy only)
import numpy as np, wave
SR = 48000; O = 'kidsfx/'; rng = np.random.default_rng(77)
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
WK = [[0, 0.45], [14.2, 0.45], [14.6, 0.95], [16.5, 0.6], [21.2, 0.6], [21.8, 1.0], [24.6, 0.95], [26.0, 0.6], [69.0, 0.6], [70.6, 0.0], [75.6, 0.0], [76.0, 0.14], [78.4, 0.1], [79.8, 0.0], [80.4, 1.0], [83.0, 0.85], [134.3, 0.85], [134.7, 1.0], [136.2, 0.85], [142.0, 0.85], [154.0, 0.15], [170, 0.15]]
def wk(t):
    out = np.zeros_like(t)
    for (a, va), (b, vb) in zip(WK[:-1], WK[1:]):
        m = (t >= a) & (t < b); u = (t[m] - a) / (b - a); u = u * u * (3 - 2 * u); out[m] = va + (vb - va) * u
    return out
D = 163.0; n = int(D * SR); t = T(D); k = wk(t); chans = []
for c in range(2):
    low = shaped(n, 90, 700, 0.3); hiss = shaped(n, 700, 5000); whistle = np.sin(2 * np.pi * np.cumsum(600 + 180 * np.sin(2 * np.pi * t / 5.3 + c)) / SR) * shaped(n, 1, 3)
    g = 0.6 + 0.4 * np.sin(2 * np.pi * t / 3.1 + c) * np.sin(2 * np.pi * t / 1.7)
    chans.append(low * (0.15 + k) * g + hiss * (k * g) ** 2 * 0.35 + whistle * 0.04 * k ** 3)
save('wind7', np.stack(chans, 1), 0.8)
# rotor: wooden whirr whose speed follows the windmill (spins from 80.4)
t2 = T(1.6); x = shaped(len(t2), 200, 2000) * (0.5 + 0.5 * np.sin(2 * np.pi * 5.0 * t2)) ** 2 * np.minimum(t2 / 0.1, 1) * np.minimum((1.6 - t2) / 0.3, 1)
save('rotor', x)
print('ok7')
