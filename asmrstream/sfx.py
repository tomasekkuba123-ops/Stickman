"""24 procedural 'satisfying' ASMR sounds (no recordings). Each kind is a gesture generator:
gesture(kind, rng) -> mono float array, about 0.1-1.6 s, randomised on every call.
"""
import os, sys
import numpy as np
from scipy.signal import butter, sosfilt

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "fruitlab"))
import sound as S          # noqa: E402  (fruit cutting synthesis from the video series)
from profiles import SOUND  # noqa: E402

SR = 48000
FRUITS = ["melon", "kiwi", "orange", "dragonfruit", "avocado", "tomato", "redcabbage", "pomegranate"]
OTHER = ["soap", "kinetic_sand", "ice_glass", "ice_crush", "glass_tap", "bubble_wrap", "floral_foam", "slime",
         "leaves", "chalk", "dominoes", "marbles", "candy", "cornstarch", "bread_crust", "paper"]
KINDS = FRUITS + OTHER   # 24
LABEL = {"melon": "meloun", "kiwi": "kiwi", "orange": "pomeranč", "dragonfruit": "dračí ovoce", "avocado": "avokádo",
         "tomato": "rajče", "redcabbage": "červené zelí", "pomegranate": "granátové jablko", "soap": "krájení mýdla",
         "kinetic_sand": "kinetický písek", "ice_glass": "led ve skle", "ice_crush": "drcení ledu",
         "glass_tap": "ťukání na sklo", "bubble_wrap": "bublinková fólie", "floral_foam": "aranžovací pěna",
         "slime": "sliz", "leaves": "suché listí", "chalk": "drcení křídy", "dominoes": "domino",
         "marbles": "kuličky", "candy": "křupavé bonbony", "cornstarch": "kukuřičný škrob",
         "bread_crust": "křupavá kůrka", "paper": "mačkání papíru"}


def filt(x, lo=None, hi=None, order=2):
    if lo and hi:
        sos = butter(order, [lo / (SR / 2), min(hi, SR / 2 - 200) / (SR / 2)], "band", output="sos")
    elif lo:
        sos = butter(order, lo / (SR / 2), "high", output="sos")
    else:
        sos = butter(order, min(hi, SR / 2 - 200) / (SR / 2), "low", output="sos")
    return sosfilt(sos, x)


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def grains(r, dur, rate, lo, hi, dec=0.004, amp=(0.2, 1.0), shape=None):
    """dense cloud of tiny clicks/crackles (crunch, crumble, sand)"""
    n = int(dur * SR)
    y = np.zeros(n + 2000)
    k = r.poisson(rate * dur)
    pos = r.integers(0, n, k)
    if shape is not None:
        keep = r.random(k) < shape(pos / n)
        pos = pos[keep]
    y[pos] = r.uniform(-1, 1, pos.size) * r.uniform(*amp, pos.size) ** 2
    ker = filt(r.standard_normal(int(0.02 * SR)), lo, hi) * np.exp(-np.arange(int(0.02 * SR)) / (dec * SR))
    return norm(np.convolve(y, ker)[: n + 2000])


def tone(f, d, n=None, partials=((1, 1.0),), detune=0.0):
    n = n or int(d * 5 * SR)
    t = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f * h * (1 + detune * h) * t) * np.exp(-t / (d / h ** 0.5)) for h, a in partials)


def gesture(kind, r):
    if kind in FRUITS:
        S.P = dict(SOUND[kind])
        S.rng = r
        dur = r.uniform(0.25, 0.7)
        y = S.slice_sound(dur, 1.0)
        if r.random() < 0.4:
            th = S.thud(r.uniform(0.2, 0.5), r.uniform(0.3, 0.8))
            p = int(r.uniform(0.1, 0.3) * SR)
            y = np.concatenate([y, np.zeros(p + th.size)])
            y[-th.size:] += th
        return norm(y)
    if kind == "soap":           # knife sliding through soap: soft dry scrape + curls crumbling
        d = r.uniform(0.5, 1.1); n = int(d * SR)
        y = norm(filt(r.standard_normal(n), 600, 5000)) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.7 * 0.6
        y += 0.5 * grains(r, d, 900, 1500, 7000)[:n]
        return norm(y)
    if kind == "kinetic_sand":   # slow cut through sand: hissy crumble with soft bulk
        d = r.uniform(0.7, 1.4); n = int(d * SR)
        y = grains(r, d, 6000, 2000, 12000, 0.002)[:n] * 0.6
        y += 0.5 * norm(filt(r.standard_normal(n), 150, 1200)) * np.sin(np.pi * np.linspace(0, 1, n))
        return norm(y)
    if kind == "ice_glass":      # cubes clinking in a glass: bright inharmonic tinks
        y = np.zeros(int(1.2 * SR))
        for _ in range(r.integers(1, 4)):
            f = r.uniform(1800, 4200)
            s = tone(f, 0.12, int(0.6 * SR), ((1, 1), (2.76, 0.5), (5.4, 0.25)))
            p = int(r.uniform(0, 0.4) * SR)
            y[p:p + s.size] += s[: y.size - p] * r.uniform(0.4, 1)
        return norm(y)
    if kind == "ice_crush":      # crunching ice: hard cracks + grinding
        d = r.uniform(0.3, 0.7); n = int(d * SR)
        y = grains(r, d, 450, 1500, 11000, 0.006, (0.4, 1.0))[:n]
        y += 0.4 * norm(filt(r.standard_normal(n), 300, 2500)) * env(n, 0.003, d / 3)
        return norm(y)
    if kind == "glass_tap":      # fingernail on glass: clear ringing tone
        f = r.choice([880, 988, 1175, 1319, 1568, 1760]) * r.uniform(0.98, 1.02)
        y = tone(f, 0.6, int(1.6 * SR), ((1, 1), (2.32, 0.3), (4.25, 0.12)))
        y[:300] += r.normal(0, 0.6, 300) * np.linspace(1, 0, 300)
        return norm(y)
    if kind == "bubble_wrap":    # pops
        y = np.zeros(int(0.8 * SR))
        for _ in range(r.integers(1, 5)):
            n = int(0.04 * SR)
            s = filt(r.standard_normal(n), 800, 9000) * env(n, 0.0003, 0.004)
            s += 0.5 * np.sin(2 * np.pi * r.uniform(300, 700) * np.arange(n) / SR) * env(n, 0.0005, 0.006)
            p = int(r.uniform(0, 0.6) * SR)
            y[p:p + n] += norm(s) * r.uniform(0.5, 1)
        return norm(y)
    if kind == "floral_foam":    # squeezing dry floral foam: crisp crackle
        d = r.uniform(0.4, 0.9)
        return grains(r, d, 2500, 2500, 13000, 0.0015, shape=lambda u: np.sin(np.pi * u))
    if kind == "slime":          # poking slime: wet squelch + air bubbles
        S.rng = r
        y = S.squelch(r.uniform(0.35, 0.8), 1.4)
        return norm(filt(y, 120, 3500))
    if kind == "leaves":         # dry leaves crushed in hand
        d = r.uniform(0.5, 1.0)
        return grains(r, d, 1600, 1200, 9000, 0.003, shape=lambda u: np.sin(np.pi * u) ** 0.5)
    if kind == "chalk":          # gym chalk crushed: soft dusty crumble
        d = r.uniform(0.4, 0.9); n = int(d * SR)
        y = grains(r, d, 1200, 600, 4500, 0.006)[:n]
        y += 0.3 * norm(filt(r.standard_normal(n), 200, 1500)) * env(n, 0.01, d / 2)
        return norm(y)
    if kind == "dominoes":       # cascade of wooden clicks, accelerating
        k = r.integers(6, 16)
        gaps = np.cumsum(np.linspace(0.11, 0.045, k) * r.uniform(0.9, 1.1, k))
        y = np.zeros(int((gaps[-1] + 0.2) * SR))
        for g in gaps:
            n = int(0.05 * SR)
            s = tone(r.uniform(1400, 2000), 0.012, n, ((1, 1), (2.1, 0.5))) + 0.3 * filt(r.standard_normal(n), 1000, 6000) * env(n, 0.0002, 0.003)
            p = int(g * SR)
            y[p:p + n] += s * r.uniform(0.6, 1)
        return norm(y)
    if kind == "marbles":        # glass marbles clicking + rolling
        d = r.uniform(0.5, 1.0); n = int(d * SR)
        y = 0.15 * norm(filt(r.standard_normal(n), 400, 3000)) * np.sin(np.pi * np.linspace(0, 1, n))
        for _ in range(r.integers(2, 6)):
            s = tone(r.uniform(2500, 5000), 0.02, int(0.1 * SR), ((1, 1), (2.6, 0.4)))
            p = int(r.uniform(0, d - 0.1) * SR)
            y[p:p + s.size] += s * r.uniform(0.4, 1)
        return norm(y)
    if kind == "candy":          # biting hard candy: sharp cracks
        d = r.uniform(0.15, 0.35)
        return grains(r, d, 300, 1800, 12000, 0.004, (0.6, 1.0))
    if kind == "cornstarch":     # squeezing cornstarch: squeaky creak
        d = r.uniform(0.4, 0.9); n = int(d * SR)
        t = np.arange(n) / SR
        f = r.uniform(250, 500) * (1 + 0.3 * np.sin(2 * np.pi * r.uniform(1, 3) * t))
        saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
        y = filt(saw, 600, 4000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * r.uniform(25, 45) * t)))
        y *= np.sin(np.pi * np.linspace(0, 1, n))
        return norm(y + 0.3 * grains(r, d, 400, 1500, 6000)[:n])
    if kind == "bread_crust":    # knife through crusty bread
        d = r.uniform(0.4, 0.9)
        return grains(r, d, 1800, 900, 8000, 0.004, (0.3, 1.0), shape=lambda u: 1 - 0.6 * u)
    if kind == "paper":          # crumpling paper
        d = r.uniform(0.5, 1.1)
        return grains(r, d, 700, 1500, 10000, 0.008, (0.2, 1.0))
    raise ValueError(kind)
