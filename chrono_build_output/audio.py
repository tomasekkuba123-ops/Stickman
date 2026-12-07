import json, wave, numpy as np
SR = 48000
DUR = 15.0
N = int(SR * DUR)
rng = np.random.default_rng(3)
ev = json.load(open('/tmp/claude-0/s/562343099167/scratchpad/events.json'))

def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x); acc = 0.0
    # vectorised via lfilter-like recursion in chunks
    from itertools import accumulate
    out = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        out[i] = acc
    return out

def lp_fft(x, fc_lo=None, fc_hi=None, slope=None):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    H = np.ones_like(f)
    if fc_hi: H *= 1 / np.sqrt(1 + (f / fc_hi) ** 4)
    if fc_lo: H *= 1 / np.sqrt(1 + (fc_lo / np.maximum(f, 1e-3)) ** 4)
    return np.fft.irfft(X * H, len(x))

def smooth_env(n, rate, lo, hi, seed):
    r = np.random.default_rng(seed)
    k = int(DUR * rate) + 3
    pts = r.uniform(lo, hi, k)
    xs = np.linspace(0, n, k)
    return np.interp(np.arange(n), xs, pts)

t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)

# --- wind ambience: band-limited noise with slow gusts, slightly different per channel
for ch, seed in ((L, 1), (R, 2)):
    w = lp_fft(rng.standard_normal(N), fc_lo=120, fc_hi=700)
    w2 = lp_fft(rng.standard_normal(N), fc_lo=600, fc_hi=2500) * 0.25
    g = smooth_env(N, 0.6, 0.45, 1.0, seed)
    g = np.convolve(g, np.ones(SR // 2) / (SR // 2), mode='same')
    ch += (w + w2 * g) * g * 1.0

wind_level = 0.06
L *= wind_level / np.std(L); R *= wind_level / np.std(R)
# calmer wind at the end
calm = np.interp(t, [0, 12.5, 14.5, 15], [1, 1, 0.65, 0.65])
L *= calm; R *= calm

# --- distant sea: low rumbling surf swells, fading in at the end
sea = lp_fft(rng.standard_normal(N), fc_lo=60, fc_hi=450)
swell = 0.55 + 0.45 * np.sin(2 * np.pi * t / 4.2 - 1.0) ** 2
seal = sea * swell
seal *= 0.05 / np.std(seal)
fade = np.interp(t, [0, 12.0, 14.0, 15], [0.18, 0.18, 1.0, 1.0])
sea2 = np.roll(seal, 3000)
L += seal * fade; R += sea2 * fade

# --- impacts
def clack(pitch, n=int(0.18 * SR)):
    tt = np.arange(n) / SR
    s = np.zeros(n)
    for k, (f, d, a) in enumerate([(1.0, 0.035, 1.0), (1.63, 0.025, 0.6), (2.41, 0.018, 0.45), (3.7, 0.012, 0.3)]):
        s += a * np.sin(2 * np.pi * f * pitch * tt + rng.uniform(0, 6)) * np.exp(-tt / d)
    nz = rng.standard_normal(n) * np.exp(-tt / 0.006) * 0.8
    nz = lp_fft(np.pad(nz, (0, 0)), fc_lo=800, fc_hi=6000) if n > 0 else nz
    out = s + nz * 1.5
    out[:24] *= np.linspace(0, 1, 24)
    return out

def thud(pitch, n=int(0.45 * SR)):
    tt = np.arange(n) / SR
    f = pitch * (1 + 0.5 * np.exp(-tt / 0.02))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-tt / 0.09)
    s += 0.5 * np.sin(ph * 2.3) * np.exp(-tt / 0.04)
    nz = lp_fft(rng.standard_normal(n), fc_hi=900) * np.exp(-tt / 0.015) * 2.0
    c = np.zeros(n); cc = clack(rng.uniform(520, 700), int(0.1 * SR)); c[:len(cc)] = cc * 0.25
    out = s + nz + c
    out[:24] *= np.linspace(0, 1, 24)
    return out

def add(sig, t0, gain, pan):
    i = int(t0 * SR)
    if i >= N: return
    seg = sig[:N - i] * gain
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(seg)] += seg * l; R[i:i + len(seg)] += seg * r

counts = {}
for e in ev:
    k = e['kind']; counts[k] = counts.get(k, 0) + 1
# density-aware gain: many simultaneous drums -> lower individual gain
for e in sorted(ev, key=lambda e: e['t']):
    k = e['kind']; pan = float(np.clip(e['x'] / 16, -0.8, 0.8))
    if k == 'plat':
        add(thud(rng.uniform(70, 95)), e['t'], 0.13, pan)
        add(clack(rng.uniform(700, 900)), e['t'], 0.07, pan)
    elif k in ('drum',):
        add(thud(rng.uniform(52, 72)), e['t'], 0.11 * rng.uniform(0.7, 1.1), pan)
    elif k == 'cap':
        add(clack(rng.uniform(800, 1100)), e['t'], 0.09 * rng.uniform(0.7, 1.1), pan)
        add(thud(rng.uniform(70, 90)), e['t'], 0.07, pan)
    elif k in ('arc', 'frz', 'cor', 'tymp', 'rake'):
        add(clack(rng.uniform(850, 1250)), e['t'], 0.09 * rng.uniform(0.7, 1.1), pan)
    elif k in ('tile', 'ridge'):
        add(clack(rng.uniform(1500, 2100)), e['t'], 0.10 * rng.uniform(0.7, 1.1), pan)

# master: gentle limiter, fades
peak = max(np.abs(L).max(), np.abs(R).max())
mx = np.stack([L, R], 1)
mx = np.tanh(mx / 0.6) * 0.6
mx *= 0.89 / np.abs(mx).max()
fin = np.ones(N); fin[:int(0.3 * SR)] = np.linspace(0, 1, int(0.3 * SR))
mx *= fin[:, None]
pcm = (mx * 32767).astype(np.int16)
with wave.open('/tmp/claude-0/s/562343099167/scratchpad/foley.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('counts', counts, 'peak before', peak)
