#!/usr/bin/env python3
"""EP52 voices/audio upgrade: character leitmotifs. One short synthesized sting per character, saved as sfx/motif_<who>.wav.
SB = angry low brass stab (minor, accented), BN = bouncy marimba run up + boing, PA = drum fill + crash, POP = two-tone police trombone (wah-wah).
usage: python3 motifs.py OUTDIR"""
import numpy as np, wave, sys, os
sr = 44100
def save(name, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.85
    w = wave.open(os.path.join(sys.argv[1], f"motif_{name}.wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
def hz(n): return 440 * 2 ** ((n - 69) / 12)
def tone(f, d, harm=(1, .5, .33, .25), att=0.01, dec=3.0, vib=0.0, bend=0.0):
    t = np.arange(int(sr * d)) / sr; fr = f * (1 + vib * np.sin(2 * np.pi * 5.5 * t)) * (1 + bend * (1 - np.exp(-t * 18)))
    ph = 2 * np.pi * np.cumsum(fr) / sr; x = sum(a * np.sin((i + 1) * ph) for i, a in enumerate(harm))
    return x * np.minimum(1, t / att) * np.exp(-t * dec)
def place(buf, x, t):
    s = int(t * sr); buf[s:s + len(x)] += x[: max(0, len(buf) - s)]
def noise(d, dec, lp=None):
    t = np.arange(int(sr * d)) / sr; n = np.random.default_rng(3).standard_normal(len(t)) * np.exp(-t * dec)
    if lp: a = np.exp(-2 * np.pi * lp / sr); y = np.zeros_like(n); 
    if lp:
        for i in range(1, len(n)): y[i] = (1 - a) * n[i] + a * y[i - 1]
        n = y * 3
    return n
brass = (1, .9, .8, .6, .5, .35, .25, .15)
# SB: da-da-DAAA (minor, low brass)
b = np.zeros(int(sr * 1.3))
for n_, t_, d_ in [(43, 0, .14), (43, .16, .14), (46, .32, .8)]:
    for off in (0, 7, 12): place(b, 0.6 * tone(hz(n_ + off), d_ + .2, brass, .02, 2.5 if d_ > .5 else 9, .004, -.03), t_)
place(b, 0.5 * noise(.3, 14, 300), .32); save("sb", b)
# BN: marimba run up + slide whistle boing
b = np.zeros(int(sr * 1.3))
for i, n_ in enumerate([72, 76, 79, 84, 88]): place(b, 0.7 * tone(hz(n_), .4, (1, 0, .1, 0, .05), .002, 9), i * .085)
t = np.arange(int(sr * .55)) / sr; f = hz(76) * (1 + 0.5 * np.sin(2 * np.pi * 3.2 * t) * np.exp(-t * 2)); place(b, 0.45 * np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t * 3), .5); save("bn", b)
# PA: tom fill + crash
b = np.zeros(int(sr * 1.5))
for i, (f0, tt) in enumerate([(180, 0), (150, .09), (120, .18), (95, .27)]):
    tt_ = np.arange(int(sr * .3)) / sr; place(b, 0.9 * np.sin(2 * np.pi * f0 * (1 + .6 * np.exp(-tt_ * 30)) * tt_) * np.exp(-tt_ * 12), tt)
place(b, 1.2 * np.sin(2 * np.pi * 55 * np.arange(int(sr * .5)) / sr) * np.exp(-np.arange(int(sr * .5)) / sr * 8), .38)
place(b, 0.5 * noise(1.1, 3.5), .38); save("pa", b)
# POP: two-tone police trombone wah-wah (descending), with mute "wah" filter via amplitude shaping
b = np.zeros(int(sr * 1.6))
for n_, t_, d_ in [(58, 0, .32), (55, .36, .32), (58, .72, .32), (55, 1.08, .45)]:
    x = tone(hz(n_), d_, brass, .03, 2.0, .006, 0); tt_ = np.arange(len(x)) / sr; x *= 0.5 + 0.5 * np.minimum(1, tt_ / .12)
    place(b, 0.7 * x, t_)
save("pop", b)
print("motifs ok")
