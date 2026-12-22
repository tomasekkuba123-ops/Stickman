# EP9 sfx (all synthesized): waves9 (163 s sea bed, slow stereo swells), gull, horn (boat toot), kaching, flap (sail), creakb (boat creak)
import numpy as np, wave
SR = 48000; K = '/tmp/claude-0/s/519956574866/scratchpad/fruit/kidsfx/'; rng = np.random.default_rng(9)
def save(n, x):
    x = np.atleast_2d(x.T).T if x.ndim == 2 else np.stack([x, x], 1); x = x / max(1e-6, np.abs(x).max()) * 0.8
    with wave.open(K + n + '.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
from scipy.signal import lfilter
def lpf(x, a): return lfilter([a], [1, -(1 - a)], x)
# waves: brown-ish noise, amplitude swells every ~6-9 s, independent per channel
n = 163 * SR; t = np.arange(n) / SR; ch = []
for c in range(2):
    w = lpf(rng.standard_normal(n), 0.06) ; w2 = lpf(rng.standard_normal(n), 0.4) * 0.25
    sw = np.zeros(n); tt = rng.uniform(0, 3)
    while tt < 163: d = rng.uniform(5.5, 8.5); i0 = int(tt * SR); L = min(int(d * SR), n - i0); u = np.arange(L) / (d * SR); sw[i0:i0 + L] += np.sin(np.pi * u) ** 2 * (1 - u) ** 0.5 * rng.uniform(0.7, 1.0); tt += d * rng.uniform(0.6, 0.85)
    ch.append((w + w2 * sw) * (0.35 + sw))
save('waves9', np.stack(ch, 1))
# gull: two-three falling "kee-ow" calls with harmonics + rasp
def call(d, f0, f1):
    L = int(d * SR); u = np.arange(L) / L; f = f0 + (f1 - f0) * u ** 0.6 + 60 * np.sin(u * 40); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph) + 0.15 * rng.standard_normal(L) * np.sin(ph) ** 2
    return x * np.sin(np.pi * u) ** 0.7
g = np.zeros(int(1.6 * SR))
for k, (st, d) in enumerate([(0, 0.32), (0.42, 0.28), (0.8, 0.45)]): c = call(d, 1900 - k * 80, 1200); g[int(st * SR):int(st * SR) + len(c)] += c * (0.8 if k < 2 else 1)
save('gull', g)
# horn: low toot, two tones with slight vibrato, chiff onset
L = int(1.6 * SR); u = np.arange(L) / SR; env = np.minimum(1, u / 0.08) * np.minimum(1, (1.6 - u) / 0.35)
f = 180 * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * u)); ph = 2 * np.pi * np.cumsum(f) / SR
x = sum(np.sin(k * ph) / k ** 0.9 for k in range(1, 9)) + 0.6 * sum(np.sin(k * ph * 1.26) / k for k in range(1, 6))
x = lpf(x, 0.25) * env + lpf(rng.standard_normal(L), 0.3) * np.exp(-u * 18) * 0.6
save('horn', x)
# ka-ching: drawer clunk + two bright bell hits
L = int(1.2 * SR); u = np.arange(L) / SR; x = lpf(rng.standard_normal(L), 0.3) * np.exp(-u * 40) * 0.8
for st, fr in [(0.08, 2637), (0.16, 3520)]:
    i = int(st * SR); v = u[: L - i]; x[i:] += (np.sin(2 * np.pi * fr * v) + 0.4 * np.sin(2 * np.pi * fr * 2.4 * v)) * np.exp(-v * 5)
save('kaching', x)
# flap: sail cloth flutter
L = int(0.9 * SR); u = np.arange(L) / SR; x = rng.standard_normal(L) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * u) ** 8) * np.sin(np.pi * u / 0.9)
save('flap', lpf(x, 0.35))
# creakb: wooden boat creak (bowed resonance)
L = int(0.8 * SR); u = np.arange(L) / SR; f = 95 + 40 * np.sin(u * 3); ph = 2 * np.pi * np.cumsum(f) / SR
x = (np.sign(np.sin(ph)) * 0.4 + np.sin(3 * ph) * 0.4) * (0.6 + 0.4 * rng.standard_normal(L) ** 2 * 0.3) * np.sin(np.pi * u / 0.8) ** 2
save('creakb', lpf(x, 0.12))
print('ok')
