"""Shared film audio: from audio import Mix. Every sound is synthesized here or comes from the self-made kidsfx/lffx folders.
A film's sound.py builds the event list and calls m.write(); then `bash film/master.sh <workdir> <name>` mixes and masters (fixed gain + limiter, so quiet scenes stay quiet)."""
import json, os, subprocess, sys, wave
import numpy as np
SR = 48000; rng = np.random.default_rng(11)
T = lambda d: np.arange(int(SR * d)) / SR
N = lambda d: rng.standard_normal(int(SR * d))
S = lambda f, t: np.sin(2 * np.pi * f * t)
def lp(x, f): F = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F / (1 + (q / f) ** 4), len(x))
def hp(x, f): return x - lp(x, f)
def pno(f, d=1.6, dec=2.2):
    t = T(d); return sum(S(f * h * (1 + 0.0004 * h * h), t) * np.exp(-t * dec * (0.6 + 0.4 * h)) / h ** 1.3 for h in range(1, 8)) + 0.25 * lp(N(d), 1800) * np.exp(-t * 60)
def grains(d, n, f0, f1, dec, sh=1.0):
    t = T(d); o = np.zeros(len(t))
    for _ in range(n): i = int(SR * d * 0.92 * rng.random() ** sh); f = f0 + (f1 - f0) * rng.random(); m = min(int(SR * 0.12), len(t) - i); q = np.arange(m) / SR; o[i:i + m] += (0.4 + 0.6 * rng.random()) * S(f, q) * np.exp(-q * dec)
    return o
def bank():
    B = {}
    t = T(0.95); B['ring'] = (S(1180, t) + 0.7 * S(1490, t) + 0.35 * S(2960, t)) * (0.35 + 0.65 * (S(22, t) > 0)) * np.minimum(1, t * 90) * np.where(t > 0.8, np.exp(-(t - 0.8) * 22), 1)
    c = sum(pno(f, 2.6, 1.3) for f in (110, 116.5, 130.8, 155.6, 164.8, 185, 233)); B['plonk'] = c + 0.8 * np.pad(lp(N(0.3), 700) * np.exp(-T(0.3) * 14), (0, len(c) - int(SR * 0.3)))
    for i, m in enumerate((60, 62, 64, 65, 67, 69, 71, 72, 76, 79)): B[f'pno{i}'] = pno(440 * 2 ** ((m - 69) / 12), 1.1, 3)
    B['icefall'] = grains(3.4, 260, 1700, 5200, 60, 0.9) * np.interp(T(3.4), [0, 0.3, 2.2, 3.4], [0.5, 1, 0.8, 0.0]); t = T(0.12); B['tock'] = (S(1350, t) + 0.5 * S(2700, t)) * np.exp(-t * 60)
    B['clatter'] = grains(1.4, 90, 700, 2600, 40, 1.2) + 0.4 * lp(N(1.4), 1200) * np.exp(-T(1.4) * 6)
    t = T(1.3); B['scratch'] = hp(lp(N(1.3), 5200), 900) * (np.abs(S(4.6, t)) ** 0.6) * np.minimum(1, t * 30); t = T(0.45); B['crack'] = hp(N(0.45), 700) * np.exp(-t * 55) + 0.5 * hp(N(0.45), 1500) * np.exp(-np.abs(t - 0.06) * 160)
    t = T(2.4); f = 190 + 28 * S(5.3, t) + 10 * S(11, t); B['buzz'] = lp(np.tanh(3 * np.sin(2 * np.pi * np.cumsum(f) / SR)), 2600) * (0.6 + 0.4 * S(3.7, t)) * np.sin(np.pi * t / 2.4) ** 0.4
    t = T(0.7); B['bigstep'] = S(1, 62 * t + 5 * np.exp(-t * 22)) * np.exp(-t * 7) + 0.4 * lp(N(0.7), 420) * np.exp(-t * 16); t = T(1.8); B['doorcreak'] = lp(np.tanh(5 * np.sin(2 * np.pi * np.cumsum(70 + 190 * (t / 1.8) + 30 * S(3, t)) / SR)) * (0.5 + 0.5 * (S(34 + 10 * t, t) > 0)), 1900) * np.sin(np.pi * t / 1.8) ** 0.5
    t = T(0.9); B['sneezeblast'] = lp(hp(N(0.9), 250), 2600) * np.minimum(1, t * 40) * np.exp(-t * 4.2) + 0.7 * S(52, t) * np.exp(-t * 7); t = T(1.4); B['inhale'] = hp(lp(N(1.4), 3800), 700) * (t / 1.4) ** 1.6
    t = T(0.5); B['slap'] = hp(N(0.5), 350) * np.exp(-t * 48) + 0.8 * lp(N(0.5), 500) * np.exp(-t * 22); t = T(0.16); B['clock'] = (S(980, t) + 0.6 * S(1960, t)) * np.exp(-t * 70); t = T(0.16); B['clock2'] = (S(760, t) + 0.6 * S(1520, t)) * np.exp(-t * 70)
    t = T(1.6); B['cartroll'] = lp(N(1.6), 480) * (0.7 + 0.3 * S(9, t)) * np.sin(np.pi * t / 1.6) ** 0.5 + 0.12 * grains(1.6, 24, 900, 1500, 45)
    t = T(2.0); B['glassring'] = (S(2093, t) + 0.6 * S(3136, t) + 0.4 * S(4699, t)) * np.exp(-t * 3) + 0.5 * grains(2.0, 50, 2500, 6500, 30, 2.2); t = T(0.5); B['softpuff'] = lp(N(0.5), 650) * np.minimum(1, t * 60) * np.exp(-t * 12)
    t = T(1.2); B['swell'] = (S(330, t) + S(415, t) + S(494, t)) * (t / 1.2) ** 2; t = T(1.6); B['tada'] = sum(np.where(t > a, (S(f, t - a) + 0.35 * S(2 * f, t - a) + 0.2 * S(3 * f, t - a)) * np.exp(-np.maximum(t - a, 0) * 2.2), 0) for a, f in [(0, 392), (0, 494), (0.16, 523), (0.16, 659), (0.16, 784)])
    t = T(0.8); B['zap'] = np.tanh(4 * S(55, t)) * (rng.random(len(t)) > 0.5) * np.exp(-t * 5) + 0.7 * hp(N(0.8), 1800) * np.exp(-t * 9) * (S(37, t) > 0); t = T(0.55); B['boop'] = S(1, 420 * t + 160 * t * t) * np.exp(-t * 7)
    t = T(1.6); B['engine'] = lp(np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum(60 + 40 * (t / 1.6)) / SR)), 700) * np.sin(np.pi * t / 1.6) ** 0.4; t = T(2.2); B['steam'] = hp(lp(N(2.2), 7000), 1500) * np.sin(np.pi * t / 2.2) ** 0.5; t = T(1.1); B['bubble'] = sum(np.where((t > a) & (t < a + 0.09), S(1, (260 + 900 * (t - a) + k * 40) * (t - a)) * np.sin(np.pi * np.clip((t - a) / 0.09, 0, 1)), 0) for k, a in enumerate(np.linspace(0, 0.95, 9)))
    return B
class Mix:
    def __init__(s, W, scenes, R, F):
        s.W = W.rstrip('/') + '/'; s.X = s.W + 'sfx/'; os.makedirs(s.X, exist_ok=True); s.F = F.rstrip('/') + '/'; s.st = {}; q = 0
        for n, d in scenes: s.st[n] = q; q += d
        s.dur = q; s.sfx = []; s.R = R; s.quiet = []
        for n, x in bank().items(): s.save(n, x)
    def save(s, n, x, peak=0.8):
        x = x / (np.abs(x).max() + 1e-9) * peak; k = min(300, len(x) // 4); x[-k:] *= np.linspace(1, 0, k)
        with wave.open(s.X + n + '.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
    def E(s, sc, u, n, vol=0.4, p=0):
        fn = next((d + n + '.wav' for d in (s.X, s.F + 'lffx/', s.F + 'kidsfx/') if os.path.exists(d + n + '.wav')), None); assert fn, n
        s.sfx.append([fn, round(s.st[sc] + u, 3), round(vol * 0.62, 3), p])
    def rep(s, sc, a, b, dt, n, vol=0.3, p=0):
        u = a; i = 0
        while u < b - 1e-6: s.E(sc, u, n, vol * (1 if i % 2 else 0.85), p); u += dt; i += 1
    def steps(s, sc, a, b, every=0.27, vol=0.16, p=0, n='tap'): s.rep(sc, a, b, every, n, vol, p)
    def clock(s, sc, a, b, vol=0.2):
        for k in range(int((b - a) / 0.5)): s.E(sc, a + k * 0.5, 'clock' if k % 2 == 0 else 'clock2', vol, 0.3)
    def write(s, name, sections, silences, vols={}, bed=0.24):
        mv = [[round(s.st[a] + x, 2), round(s.st[a] + y, 2), z] for a, x, y, z in silences]; cnt = {}
        for i, r in enumerate(s.R):
            sc, off, w = r[:3]; j = i % 4; k = cnt.get((j, w), 0); cnt[(j, w)] = k + 1; fn = s.W + f"l{j}_{w}" + (f"_{k}" if k else "") + ".wav"
            d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn])); T0 = s.st[sc] + off; s.sfx.append([fn, round(T0, 3), vols.get(w, 2.1), 0])
            if not any(a <= T0 <= b and z <= 0.05 for a, b, z in mv): mv.append([round(T0 - 0.15, 2), round(T0 + d + 0.15, 2), 0.1])
        json.dump([{"t": round(s.st[a] + o, 2), "mood": m} for a, o, m in sections], open(s.W + name + '_sections.json', 'w'))
        json.dump({"sections": name + "_sections.json", "dur": s.dur, "default_vol": bed, "music_vol": mv, "sfx": s.sfx}, open(s.W + name + '_audio.json', 'w')); print(len(s.sfx), 'sounds', s.dur, 's')
