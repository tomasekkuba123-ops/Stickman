#!/usr/bin/env python3
"""HappyHop Friends — EP9 audio upgrade: a richer kids' band, all synthesized (numpy only, no samples).
usage: kids_music.py sections.json out.wav duration
Same sections format as music_bed.py ([{"t":0,"mood":"playful"}, ...]; moods playful | soar | tense | quirky | mystery | warm).
Instruments per mood: Karplus-Strong ukulele strums, glockenspiel melody (motif that varies per bar), plucked upright bass,
soft marimba off-beats, shaker + hand-claps and a warm pad. Everything is panned in a small stereo stage (bass centre,
uke left, glock right, marimba spread) with a short room reverb. Sections crossfade over 0.8 s and end on a downbeat."""
import sys, json, wave
import numpy as np

SR = 48000
f = lambda m: 440.0 * 2 ** ((m - 69) / 12)
MOODS = {  # bpm, root, progression (chord tones), scale, swing, instruments
    "playful": (118, 60, [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], [0, 2, 4, 7, 9], 0.12, "uke glock bass mar shaker clap"),
    "soar":    (126, 62, [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], [0, 2, 4, 7, 9, 11], 0.0, "uke glock bass pad shaker clap"),
    "tense":   (96, 57, [[0, 3, 7], [0, 3, 7], [1, 5, 8], [0, 3, 6]], [0, 1, 3, 6, 7], 0.0, "bass pad mar"),
    "quirky":  (108, 60, [[0, 4, 7, 10], [5, 9, 12, 15], [0, 4, 7, 10], [7, 11, 14, 17]], [0, 3, 5, 7, 10], 0.2, "bass mar glock shaker"),
    "sneak":   (104, 57, [[0, 3, 7], [0, 3, 8], [5, 8, 12], [7, 11, 14]], [0, 3, 5, 7, 8], 0.16, "bass mar shaker"),
    "chase":   (150, 57, [[0, 3, 7], [8, 12, 15], [5, 8, 12], [7, 11, 14]], [0, 2, 3, 5, 7, 8], 0.0, "uke bass mar shaker clap kick"),
    "mystery": (78, 50, [[0, 3, 7], [8, 12, 15], [5, 8, 12], [7, 10, 14]], [0, 2, 3, 7, 8], 0.0, "pad glock bass"),
    "warm":    (86, 60, [[0, 4, 7, 11], [9, 12, 16], [5, 9, 12, 16], [7, 11, 14]], [0, 2, 4, 7, 9], 0.1, "uke pad bass glock"),
}

def ks(freq, dur, rng, bright=0.5, decay=0.996):
    """Karplus-Strong plucked string."""
    n = int(dur * SR); p = max(2, int(SR / freq)); buf = rng.uniform(-1, 1, p) * (0.6 + 0.4 * bright); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; nxt = buf[(i + 1) % p]; buf[i % p] = decay * 0.5 * (buf[i % p] + nxt)
    return out

_ks_cache = {}
def pluck(m, dur, seed, bright=0.5, decay=0.996):
    key = (m, round(dur, 2), bright, decay, seed % 3)
    if key not in _ks_cache: _ks_cache[key] = ks(f(m), dur, np.random.default_rng(seed % 3 + m), bright, decay)
    return _ks_cache[key]

def glock(m, dur):
    t = np.arange(int(dur * SR)) / SR; fr = f(m)
    return (np.sin(2 * np.pi * fr * t) + 0.35 * np.sin(2 * np.pi * fr * 2.76 * t) * np.exp(-t * 9) + 0.15 * np.sin(2 * np.pi * fr * 5.4 * t) * np.exp(-t * 18)) * np.exp(-t * 3.2) * np.minimum(t / 0.002, 1)

def marimba(m, dur):
    t = np.arange(int(dur * SR)) / SR; fr = f(m)
    return (np.sin(2 * np.pi * fr * t) + 0.4 * np.sin(2 * np.pi * fr * 4 * t) * np.exp(-t * 30)) * np.exp(-t * 7) * np.minimum(t / 0.002, 1)

def add(out, x, st, pan, g):
    if st >= len(out): return
    x = x[: len(out) - st]; l = np.cos((pan + 1) * np.pi / 4) * 1.414; r = np.sin((pan + 1) * np.pi / 4) * 1.414
    out[st:st + len(x), 0] += x * g * l; out[st:st + len(x), 1] += x * g * r

def render(mood, dur, seed):
    bpm, root, prog, scale, swing, inst = MOODS[mood]; beat = 60 / bpm; bar = beat * 4; n = int(dur * SR)
    out = np.zeros((n, 2)); rng = np.random.default_rng(seed + 7)
    sw = lambda k8: (k8 + (swing if k8 % 2 else 0)) * beat / 2   # swung eighth position (in s)
    motif = [rng.integers(0, len(scale)) for _ in range(8)]
    for bi in range(int(dur / bar) + 1):
        ch = prog[bi % len(prog)]; s0 = bi * bar
        if s0 * SR >= n: break
        if "pad" in inst:
            L = int(bar * SR); tt = np.arange(L) / SR; e = np.minimum(1, np.minimum(tt / 0.4, (bar - tt) / 0.4))
            pad = sum(np.sin(2 * np.pi * f(root + c - 12) * tt + np.sin(2 * np.pi * 0.3 * tt) * 0.4) + 0.4 * np.sin(2 * np.pi * f(root + c) * 1.003 * tt) for c in ch) / len(ch)
            add(out, pad * e, int(s0 * SR), -0.2, 0.09); add(out, pad * e, int(s0 * SR) + 900, 0.2, 0.07)
        if "bass" in inst:  # root - fifth walking bass on beats
            for k in range(4):
                m = root - 24 + (ch[0] if k % 2 == 0 else ch[min(2, len(ch) - 1)]) + (12 if k == 3 and mood in ("playful", "quirky") else 0)
                add(out, pluck(m, beat * 0.95, seed, 0.25, 0.9985), int((s0 + k * beat) * SR), 0.0, 0.34)
        if "uke" in inst:  # down-down-up-up-down-up strum
            pat = [0, 2, 3, 5, 6, 7] if mood != "warm" else [0, 3, 4, 6]
            for k8 in pat:
                st = s0 + sw(k8); up = k8 % 2 == 1
                for j, c in enumerate(ch[::-1] if up else ch):
                    add(out, pluck(root + c, 0.6, seed + j, 0.7, 0.994) * (0.7 if up else 1), int((st + j * 0.012) * SR), -0.45, 0.07)
        if "glock" in inst:  # 2-bar motif, every other bar answers an octave up
            cnt = 4 if mood in ("warm", "mystery") else 6
            for k in range(cnt):
                if mood == "mystery" and k % 2: continue
                deg = scale[(motif[(k + bi) % 8] + (bi % 2) * 2) % len(scale)]
                if k == 0: deg = ch[0] % 12 if (ch[0] % 12) in scale else scale[0]
                st = s0 + sw(k * (8 // cnt) if cnt == 4 else [0, 1, 3, 4, 6, 7][k])
                add(out, glock(root + 12 + deg + (12 if bi % 4 == 3 and k > 2 else 0), 0.9), int(st * SR), 0.45, 0.09 if mood != "mystery" else 0.06)
        if "mar" in inst:  # off-beat chord tones
            for k in range(4):
                c = ch[(k + bi) % len(ch)]; add(out, marimba(root + c, 0.4), int((s0 + sw(2 * k + 1)) * SR), 0.25 if k % 2 else -0.25, 0.1)
        if "shaker" in inst:
            for k8 in range(8):
                L = int(0.06 * SR); x = rng.standard_normal(L) * np.exp(-np.arange(L) / SR * (60 if k8 % 2 else 90)); x = np.diff(x, prepend=0)
                add(out, x, int((s0 + sw(k8)) * SR), 0.3, 0.035 if k8 % 2 else 0.022)
        if "clap" in inst:
            for k in (1, 3):
                L = int(0.12 * SR); tt = np.arange(L) / SR; x = rng.standard_normal(L) * (np.exp(-tt * 40) + 0.6 * np.exp(-np.maximum(0, tt - 0.012) * 40) * (tt > 0.012)); x = np.diff(x, prepend=0)
                add(out, x, int((s0 + k * beat) * SR), -0.1, 0.05)
        if mood in ("playful", "soar", "chase"):  # soft kick
            for k in (0, 2):
                L = int(0.25 * SR); tt = np.arange(L) / SR; kick = np.sin(2 * np.pi * (48 + 80 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14)
                add(out, kick, int((s0 + k * beat) * SR), 0.0, 0.22)
    if mood == "mystery":
        t = np.arange(n) / SR; out += (np.sin(2 * np.pi * f(root - 24) * t) * 0.08 * (0.7 + 0.3 * np.sin(t * 0.7)))[:, None]
    return out

def room(x):
    """short room reverb: a few damped, decorrelated echoes per channel"""
    y = x.copy()
    for d, g in [(0.023, 0.32), (0.037, 0.26), (0.051, 0.2), (0.079, 0.14), (0.113, 0.09)]:
        k = int(d * SR); y[k:, 0] += x[:-k, 1] * g; k2 = int((d * 1.13) * SR); y[k2:, 1] += x[:-k2, 0] * g
    return y

def main():
    secs, outp, dur = json.load(open(sys.argv[1])), sys.argv[2], float(sys.argv[3]); n = int(dur * SR)
    mix = np.zeros((n, 2)); xf = int(0.8 * SR)
    for i, s in enumerate(secs):
        a = int(s["t"] * SR); b = int(secs[i + 1]["t"] * SR) if i + 1 < len(secs) else n
        if a >= n: break
        seg = render(s["mood"], (min(n, b + xf) - a) / SR, i)
        w = np.ones(len(seg))
        if i: w[:xf] = np.linspace(0, 1, xf)
        if i + 1 < len(secs): w[-xf:] = np.linspace(1, 0, xf)
        mix[a:a + len(seg)] += seg * w[:, None] * s.get("gain", 1.0)
    mix = room(mix); mix *= 0.5 / max(1e-6, np.abs(mix).max())
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(outp, "wb") as wf: wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())
    print("kids music", outp, dur, "s", [s["mood"] for s in secs])

if __name__ == "__main__":
    main()
