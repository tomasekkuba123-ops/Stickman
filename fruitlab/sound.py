"""Procedural ASMR sound design (numpy only, no downloads), tuned per fruit by profiles.SOUND.

python sound.py <events_dir> <out.wav> [--fruit kiwi]
Reads events_<phase>.json written by build.py (cut events + per-frame piece motion)
and lays the phases out back to back in the order of ORDER.
"""
import argparse, json, os, sys, wave
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from profiles import SOUND  # noqa: E402
P = dict(SOUND["melon"])

SR = 48000
FPS = 60
ORDER = [0, 1, 10, 100, 1000, 10000]
rng = np.random.default_rng(11)


# ----------------------------------------------------------------- primitives

def band_noise(n, lo, hi, tilt=0.0):
    x = rng.standard_normal(n)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    m = ((f >= lo) & (f <= hi)).astype(float)
    # soft edges
    m = np.convolve(m, np.hanning(41) / np.hanning(41).sum(), mode="same")
    if tilt:
        m *= (np.maximum(f, 20) / 1000.0) ** tilt
    y = np.fft.irfft(X * m, n)
    return y / (np.abs(y).max() + 1e-9)


def env_exp(n, tau, attack=0.002):
    t = np.arange(n) / SR
    a = np.minimum(1, t / max(attack, 1e-4))
    return a * np.exp(-t / tau)


def crack(n=None, bright=1.0):
    """Crisp rind crack: short burst of clicks."""
    n = n or int(0.05 * SR)
    y = band_noise(n, 1800, 11000 * bright, tilt=0.3) * env_exp(n, 0.008, 0.0005)
    clicks = np.zeros(n)
    for _ in range(rng.integers(3, 8)):
        i = rng.integers(0, n // 2)
        clicks[i] += rng.uniform(0.5, 1.0) * rng.choice([-1, 1])
    k = band_noise(256, 2500, 9000)
    y += np.convolve(clicks, k, mode="same") * 0.8
    return y


def squelch(dur, wet=1.0):
    """Wet juicy squish: lowpassed noise with fast amplitude wobble + bubbly resonances."""
    n = int(dur * SR)
    base = band_noise(n, 250, 2600, tilt=-0.4)
    t = np.arange(n) / SR
    wob = 0.55 + 0.45 * np.abs(band_noise(n, 8, 60))
    y = base * wob
    # tiny bubble pops
    for _ in range(int(dur * 40 * wet)):
        i = rng.integers(0, max(1, n - 2400))
        f0 = rng.uniform(700, 2200)
        L = int(rng.uniform(0.006, 0.02) * SR)
        tt = np.arange(L) / SR
        y[i:i + L] += 0.5 * np.sin(2 * np.pi * (f0 + 9000 * tt) * tt) * np.exp(-tt / 0.004)
    return y / (np.abs(y).max() + 1e-9)


def fibers(dur, density=600):
    """Crackling fibrous tearing (the melon flesh crystals)."""
    n = int(dur * SR)
    y = np.zeros(n)
    idx = rng.integers(0, n, int(dur * density))
    y[idx] = rng.uniform(-1, 1, idx.size) * rng.uniform(0.2, 1.0, idx.size) ** 2
    k = band_noise(128, 1500, 8000)
    y = np.convolve(y, k, mode="same")
    return y / (np.abs(y).max() + 1e-9)


def thock(strength=1.0, f0=140):
    """Knife edge meeting the table: dull woody knock."""
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f0 * t * (1 - 0.25 * t)) * np.exp(-t / 0.04)
    y += 0.5 * np.sin(2 * np.pi * f0 * 2.7 * t) * np.exp(-t / 0.015)
    y += 0.35 * band_noise(n, 400, 3500) * env_exp(n, 0.01, 0.0003)
    return strength * y / np.abs(y).max()


def thud(strength=1.0, size=1.0):
    """Melon piece landing: soft low thump + wet slap."""
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    f0 = 95 / max(size, 0.3) ** 0.4
    y = np.sin(2 * np.pi * f0 * t) * np.exp(-t / (0.05 * size ** 0.5 + 0.015))
    y += 0.6 * band_noise(n, 300, 4000, tilt=-0.3) * env_exp(n, 0.02 * size ** 0.5 + 0.006, 0.0005)
    return strength * y / np.abs(y).max()


def tick(strength=0.3, hard=0.0):
    """a crumb / seed / aril landing on the table"""
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    f0 = rng.uniform(2500, 6000) if hard else rng.uniform(1200, 3500)
    y = band_noise(n, f0 * 0.5, f0 * 2.2) * np.exp(-t / (0.002 + 0.002 * hard))
    if hard:
        y += 0.6 * np.sin(2 * np.pi * f0 * 1.3 * t) * np.exp(-t / 0.006)
    return strength * y / (np.abs(y).max() + 1e-9)


def patter(dur, rate0, hard=0.0):
    """crumbs raining onto the table: dense at first, thinning out"""
    n = int(dur * SR)
    buf = np.zeros(n + SR // 10)
    t = 0.0
    while t < dur:
        u = t / dur
        rate = rate0 * (1 - u) ** 2 + 2
        s = tick(rng.uniform(0.05, 0.3) * (1 - 0.7 * u), hard)
        i = int(t * SR)
        buf[i:i + s.size] += s
        t += rng.exponential(1 / rate)
    return buf[:n]


def plop(strength=0.3):
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    f0 = rng.uniform(900, 2600)
    y = np.sin(2 * np.pi * (f0 + rng.uniform(3000, 9000) * t) * t) * np.exp(-t / 0.008)
    return strength * y


def ring(dur=2.2):
    """Steel 'shing' for the knife intro."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for f, a, d in ((2210, 1.0, 0.9), (3480, 0.6, 0.7), (5150, 0.45, 0.5), (7330, 0.3, 0.35), (1290, 0.35, 1.1)):
        y += a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / d) * (1 + 0.003 * np.sin(2 * np.pi * 5 * t))
    sweep = band_noise(n, 3000, 14000) * env_exp(n, 0.25, 0.08)
    return 0.7 * y / np.abs(y).max() + 0.25 * sweep


def whoosh(dur=0.6):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    y = band_noise(n, 200, 6000, tilt=-0.5) * np.sin(np.pi * t) ** 2
    return 0.5 * y


def slice_sound(dur, strength=1.0):
    """Full knife pass: crack at entry, fibres + squelch while travelling, thock at the bottom."""
    n = int((dur + 0.3) * SR)
    y = np.zeros(n)
    if P["crack"]:
        c = crack(bright=P["bright"])
        y[:c.size] += 0.9 * P["crack"] * c
    m = int(dur * SR)
    body = P["fibers"] * fibers(dur, P["fdens"]) + 0.6 * P["squelch"] * squelch(dur, P["wet"])
    shape = np.minimum(1, np.linspace(0, 6, m)) * np.linspace(1, 0.7, m)
    y[:m] += body * shape
    k = thock(0.8)
    y[m - 200:m - 200 + k.size] += k[: n - (m - 200)]
    return strength * y


# ----------------------------------------------------------------- mixing

def place(buf, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= buf.shape[1] or i + sig.size <= 0:
        return
    if i < 0:
        sig, i = sig[-i:], 0
    j = min(buf.shape[1], i + sig.size)
    s = sig[: j - i] * gain
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[0, i:j] += s * l * 1.414
    buf[1, i:j] += s * r * 1.414


def phase_audio(ph, data):
    frames = data["frames"]
    dur = frames / FPS
    buf = np.zeros((2, int(dur * SR) + SR))
    ev = data["events"]
    for f, kind, s in ev:
        t = f / FPS
        if kind == "ring":
            place(buf, ring(), t, 0.5)
            place(buf, whoosh(0.8), t - 0.4, 0.35)
        elif kind == "whoosh":
            place(buf, whoosh(0.55), t, 0.5 * s)
        elif kind == "slice_slow":
            place(buf, slice_sound(s, 1.0), t, 0.9)
        elif kind == "slice_long":
            place(buf, slice_sound(1.55, 1.0), t, 0.9)
        elif kind == "slice":
            place(buf, slice_sound(0.19, 1.0), t, 0.75 * s, pan=rng.uniform(-0.2, 0.2))
        elif kind == "chop":
            n = slice_sound(0.035, 1.0)
            place(buf, n, t, 0.55 * s, pan=rng.uniform(-0.3, 0.3))
        elif kind == "storm":
            f0, f1 = data.get("flurry", [f, f + 300])
            t0, t1 = f0 / FPS, f1 / FPS
            per_frame = s
            rate = min(per_frame * FPS, 40.0)     # audible chops / s (the rest blurs into texture)
            tt = t0
            while tt < t1:
                u = (tt - t0) / (t1 - t0)
                place(buf, crack(int(0.03 * SR), P["bright"]), tt, rng.uniform(0.2, 0.45) * (0.3 + 0.7 * P["crack"]),
                      pan=rng.uniform(-0.5, 0.5))
                if P["squelch"] > 0.5 and rng.random() < 0.4:
                    place(buf, squelch(0.05, P["wet"]) * env_exp(int(0.05 * SR), 0.02), tt, 0.15 * P["squelch"],
                          pan=rng.uniform(-0.4, 0.4))
                if rng.random() < 0.5:
                    place(buf, thock(0.3, rng.uniform(120, 170)), tt + 0.01, 0.35, pan=rng.uniform(-0.3, 0.3))
                tt += rng.exponential(1 / (rate * (0.6 + 0.8 * u)))
            bed = 0.6 * P["squelch"] * squelch(t1 - t0, 2.0 * P["wet"]) + \
                (0.5 * P["fibers"] + 0.15) * fibers(t1 - t0, (3 if ph == 10000 else 1.5) * P["fdens"] + 300)
            ramp_ = np.minimum(1, np.linspace(0, 4, bed.size)) * np.minimum(1, np.linspace(6, 0, bed.size))
            place(buf, bed * ramp_, t0, 0.35 if ph == 1000 else 0.5)
        elif kind == "thud":
            place(buf, thud(s, 1.2 * P["thud"]), t, 0.8)
        elif kind == "collapse":
            place(buf, 0.5 * squelch(1.6, 3.0 * max(P["wet"], 0.2)) * np.linspace(1, 0, int(1.6 * SR)), t,
                  0.6 * min(1.0, P["squelch"] + 0.2))
            if P["patter"] or P["plink"]:
                d = min(3.5, dur - t)
                if d > 0.3:
                    place(buf, patter(d, 260 * (P["patter"] + P["plink"]) * (ph / 10000) ** 0.25, P["plink"] > 0),
                          t + 0.05, 0.6, pan=rng.uniform(-0.2, 0.2))
    # physics-driven impacts: a piece decelerating sharply = it hit something
    mot = data.get("motion") or []
    if mot:
        M = np.array(mot)            # (frames-1, pieces) distance moved per frame
        v = M * FPS                  # units/s
        dv = v[:-1] - v[1:]          # deceleration
        npieces = M.shape[1]
        size = (1.0 if npieces <= 2 else (0.6 if npieces <= 11 else (0.35 if npieces < 400 else 0.2))) * P["thud"]
        hits = np.argwhere(dv > (12 if npieces <= 11 else 9))
        maxhits = {0: 0, 1: 30, 10: 120, 100: 500, 1000: 1500, 10000: 2600}[ph]
        if len(hits) > maxhits:
            sel = rng.choice(len(hits), maxhits, replace=False)
            hits = hits[sel]
        for fi, pi in hits:
            s = min(1.0, dv[fi, pi] / 60.0)
            g = (0.8 if npieces <= 11 else 0.25) * s
            t = (fi + 2) / FPS + rng.uniform(0, 1 / FPS)
            place(buf, thud(1.0, size * rng.uniform(0.7, 1.3)), t, g, pan=rng.uniform(-0.6, 0.6))
            if rng.random() < 0.3:
                place(buf, plop(), t + rng.uniform(0, 0.05), 0.4 * s)
    # juice drips sprinkled after cuts
    ndrips = int({0: 0, 1: 25, 10: 50, 100: 80, 1000: 120, 10000: 200}[ph] * P["drips"])
    first = min([e[0] for e in ev] or [0]) / FPS
    for _ in range(ndrips):
        place(buf, plop(rng.uniform(0.1, 0.3)), rng.uniform(first + 0.3, dur), 1.0, pan=rng.uniform(-0.5, 0.5))
    return buf[:, : int(dur * SR)]


def main(evdir, out, fruit=None):
    if fruit is None:
        fruit = json.load(open(os.path.join(evdir, "events_1.json"))).get("fruit", "melon")
    P.update(SOUND[fruit])
    print("sound profile:", fruit, P)
    parts = []
    for ph in ORDER:
        p = os.path.join(evdir, f"events_{ph}.json")
        data = json.load(open(p))
        a = phase_audio(ph, data)
        # transition whoosh into each phase
        if ph != 0:
            w = whoosh(0.5)
            a[:, : w.size // 2] += 0.4 * w[w.size // 2:]
        parts.append(a)
    full = np.concatenate(parts, axis=1)
    # quiet room tone
    room = band_noise(full.shape[1], 40, 900, tilt=-0.8) * 0.004
    full += room
    full /= np.abs(full).max() + 1e-9
    full *= 0.89
    pcm = (full.T * 32767).astype(np.int16)
    with wave.open(out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print("wrote", out, full.shape[1] / SR, "s")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("evdir")
    ap.add_argument("out")
    ap.add_argument("--fruit")
    a = ap.parse_args()
    main(a.evdir, a.out, a.fruit)
