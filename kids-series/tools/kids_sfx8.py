# EP8 self-synthesized sounds for HappyHop Friends: digging scrapes, a soft snore, a gentle breeze bed, a door creak-click (numpy only)
import numpy as np, wave
SR = 48000; O = 'kidsfx/'; rng = np.random.default_rng(88)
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
# dig: a crunchy scrape of soil (grainy noise with crackle) then little falling crumbs
t = T(0.45); n = len(t)
crack = (rng.random(n) < 0.004) * rng.standard_normal(n) * 3
x = (shaped(n, 300, 3500) + shaped(n, 2000, 9000) * 0.3 + np.convolve(crack, np.exp(-np.arange(200) / 30), 'same')) * np.exp(-t / 0.12) * np.minimum(t / 0.01, 1)
crumbs = np.zeros(n)
for i in range(7):
    p = int((0.15 + 0.04 * i + 0.02 * rng.random()) * SR); m = 600
    if p + m < n: crumbs[p:p + m] += shaped(m, 1500, 6000) * np.exp(-np.arange(m) / 120) * 0.35
save('dig', x + crumbs)
# snore: in-breath rumble then a whistly out-breath, cute and soft
t = T(2.4); n = len(t)
inb = (t < 1.1) * np.sin(np.pi * np.clip(t / 1.1, 0, 1)) ** 2
rumble = shaped(n, 60, 400) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 34 * t)))
outb = (t > 1.3) * np.sin(np.pi * np.clip((t - 1.3) / 1.0, 0, 1)) ** 2
whis = np.sin(2 * np.pi * np.cumsum(900 - 300 * np.clip((t - 1.3) / 1.0, 0, 1)) / SR)
save('snore', rumble * inb * 0.8 + (whis * 0.35 + shaped(n, 800, 3000) * 0.25) * outb, 0.7)
# breeze: a light 163 s bed of moving air (quieter than EP7's wind)
D = 163.0; n = int(D * SR); t = T(D); ch = []
for c in range(2):
    g = 0.55 + 0.45 * np.sin(2 * np.pi * t / 7.3 + c) * np.sin(2 * np.pi * t / 2.9 + 2 * c)
    ch.append(shaped(n, 120, 900, 0.3) * g * 0.7 + shaped(n, 900, 4000) * g ** 2 * 0.12)
save('breeze8', np.stack(ch, 1), 0.6)
# door: little wooden creak then a click
t = T(0.9); n = len(t)
f0 = 380 + 120 * np.sin(2 * np.pi * 1.3 * t); cr = np.sign(np.sin(2 * np.pi * np.cumsum(f0) / SR)) * (np.sin(2 * np.pi * 23 * t) > 0.3)
cr = np.convolve(cr, np.ones(12) / 12, 'same') * np.sin(np.pi * np.clip(t / 0.65, 0, 1)) * 0.5
cl = np.zeros(n); p = int(0.72 * SR); cl[p:p + 900] = shaped(900, 1500, 7000) * np.exp(-np.arange(900) / 90)
save('door', cr + cl)
print('ok8')
