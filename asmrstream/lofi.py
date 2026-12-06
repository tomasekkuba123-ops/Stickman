"""Original procedural lo-fi hip hop, generated from scratch with numpy/scipy (no samples, no loops
taken from anywhere), so the result is fully owned by the channel and copyright-free.

track(seed) -> (stereo float32 array, info dict). Every seed gives a different track: key, tempo,
progression, voicings, drum groove, melody, sound colour and arrangement all come from the seed.
"""
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000

QUAL = {"maj7": [0, 4, 7, 11], "m7": [0, 3, 7, 10], "7": [0, 4, 7, 10], "m9": [0, 3, 7, 10, 14],
        "maj9": [0, 4, 7, 11, 14], "6/9": [0, 4, 7, 9, 14], "m11": [0, 3, 7, 10, 17], "9": [0, 4, 7, 10, 14]}
# (root offset from key, quality, bars)
PROGS = [
    [(2, "m9", 1), (7, "9", 1), (0, "maj9", 1), (9, "m7", 1)],
    [(0, "maj7", 1), (9, "m9", 1), (2, "m7", 1), (7, "9", 1)],
    [(5, "maj9", 1), (4, "m7", 1), (2, "m9", 1), (0, "maj7", 1)],
    [(9, "m9", 1), (5, "maj7", 1), (0, "6/9", 1), (7, "9", 1)],
    [(5, "maj7", 2), (4, "m7", 1), (9, "m9", 1)],
    [(2, "m11", 2), (7, "9", 2)],
    [(0, "maj9", 2), (5, "maj9", 2)],
    [(9, "m9", 1), (2, "m9", 1), (4, "m7", 1), (9, "m7", 1)],
    [(4, "m7", 1), (9, "m9", 1), (2, "m9", 1), (7, "9", 1)],
    [(5, "maj9", 1), (7, "9", 1), (4, "m7", 1), (9, "m9", 1)],
]
KICKS = ["x.....x...x.....", "x......x..x.....", "x.....x.......x.", "x..x......x.....", "x.......x.x....."]


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR / 2 - 100) / (SR / 2), "low", output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc / (SR / 2), "high", output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], "band", output="sos"), x)


class Track:
    def __init__(self, seed):
        self.r = np.random.default_rng(seed)
        r = self.r
        self.seed = seed
        self.bpm = float(r.uniform(68, 88))
        self.key = int(r.integers(0, 12))
        self.prog = PROGS[r.integers(len(PROGS))]
        self.swing = float(r.uniform(0.54, 0.63))
        self.cutoff = float(r.uniform(6500, 10000))
        self.ep_bright = float(r.uniform(0.6, 1.6))
        self.ep_decay = float(r.uniform(1.2, 2.6))
        self.kick_pat = KICKS[r.integers(len(KICKS))]
        self.hat_open = float(r.uniform(0, 0.25))
        self.mel_prob = float(r.uniform(0.18, 0.35))
        self.mel_inst = str(r.choice(["bell", "epiano", "pluck"]))
        self.beat = 60.0 / self.bpm
        self.step = self.beat / 4

    # ----------------------------------------------------------- instruments
    def env(self, n, a, d):
        t = np.arange(n) / SR
        return np.minimum(1, t / a) * np.exp(-t / d)

    def epiano(self, m, dur, vel):
        n = int((dur + 1.0) * SR)
        t = np.arange(n) / SR
        f = mtof(m) * (1 + self.r.normal(0, 0.0007))
        I = self.ep_bright * vel * np.exp(-t / 0.35)
        y = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * t))
        y += 0.12 * vel * np.sin(2 * np.pi * f * 14.1 * t) * np.exp(-t / 0.05)   # tine
        e = self.env(n, 0.004, self.ep_decay * (0.8 + 0.4 * (60 / max(m, 30))))
        rel = np.ones(n)
        k = int(dur * SR)
        if k < n:
            rel[k:] = np.exp(-np.arange(n - k) / (0.25 * SR))
        return vel * y * e * rel

    def pluck(self, m, dur, vel):
        n = int((dur + 0.6) * SR)
        t = np.arange(n) / SR
        f = mtof(m)
        y = sum((0.6 ** h) * np.sin(2 * np.pi * f * (h + 1) * t) * np.exp(-t * (2.5 + 2 * h)) for h in range(5))
        return vel * y * self.env(n, 0.003, 0.9)

    def bell(self, m, dur, vel):
        n = int((dur + 1.5) * SR)
        t = np.arange(n) / SR
        f = mtof(m)
        y = np.sin(2 * np.pi * f * t + 1.2 * np.exp(-t / 0.2) * np.sin(2 * np.pi * f * 3.5 * t))
        return 0.7 * vel * y * self.env(n, 0.002, 1.1)

    def bass(self, m, dur, vel):
        n = int((dur + 0.2) * SR)
        t = np.arange(n) / SR
        f = mtof(m)
        y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.1)
        e = self.env(n, 0.008, 1.4)
        k = int(dur * SR)
        e[k:] *= np.exp(-np.arange(n - k) / (0.05 * SR))
        return vel * y * e

    def kick(self, vel):
        n = int(0.45 * SR)
        t = np.arange(n) / SR
        f = 48 + 75 * np.exp(-t / 0.035)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.13)
        y[:200] += self.r.normal(0, 0.3, 200) * np.linspace(1, 0, 200)
        return vel * y

    def snare(self, vel):
        n = int(0.35 * SR)
        t = np.arange(n) / SR
        nz = bp(self.r.standard_normal(n), 900, 6500) * np.exp(-t / 0.07)
        tone = np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.04)
        y = 0.8 * nz / (np.abs(nz).max() + 1e-9) + 0.5 * tone
        return vel * lp(y, 5500)

    def hat(self, vel, open_=False):
        n = int((0.32 if open_ else 0.06) * SR)
        t = np.arange(n) / SR
        y = hp(self.r.standard_normal(n), 7000) * np.exp(-t / (0.09 if open_ else 0.014))
        return 0.5 * vel * y / (np.abs(y).max() + 1e-9)

    # ----------------------------------------------------------- arrangement
    def voicing(self, root, qual, prev):
        notes = [self.key + root + iv for iv in QUAL[qual]]
        best, bc = None, 1e9
        for shift in range(-24, 25, 12):
            for inv in range(len(notes)):
                v = sorted([x + shift + (12 if i < inv else 0) for i, x in enumerate(notes)])
                if v[0] < 50 or v[-1] > 79:
                    continue
                c = abs(np.mean(v) - (np.mean(prev) if prev else 63))
                if c < bc:
                    best, bc = v, c
        return best or sorted(x + 12 for x in notes)

    def render(self, minutes=None):
        r = self.r
        bar = self.beat * 4
        target = (minutes or r.uniform(2.6, 3.6)) * 60
        bars = int(target / bar) // 4 * 4
        bars = max(bars, 24)
        # sections: intro, A, B, break, A2, outro (in bars)
        intro, outro, brk = 4, 4, 4
        rest = bars - intro - outro - brk
        a = (rest // 3) // 4 * 4
        b = rest - 2 * a
        secs = [("intro", intro), ("A", a), ("B", b), ("break", brk), ("A", a), ("outro", outro)]
        n = int((bars * bar + 3) * SR)
        keys = np.zeros((2, n)); drums = np.zeros((2, n)); bassb = np.zeros(n); mel = np.zeros((2, n))
        sc = np.zeros(n)   # sidechain envelope (kick)
        prog, bi, prev = self.prog, 0, None
        chord_seq = []
        for name, length in secs:
            for _ in range(length):
                chord_seq.append(name)
        # chord timeline
        timeline, pi, left = [], 0, 0
        for i in range(bars):
            if left == 0:
                root, qual, left = prog[pi % len(prog)]
                pi += 1
                prev = self.voicing(root, qual, prev)
                cur = (root, qual, prev)
            timeline.append(cur)
            left -= 1
        scale = [0, 2, 4, 7, 9]
        mel_note = 72 + self.key % 12
        for i in range(bars):
            sec = chord_seq[i]
            t0 = i * bar
            root, qual, voice = timeline[i]
            new_chord = i == 0 or timeline[i - 1] is not timeline[i]
            # --- keys: chord on 1 (strummed), sometimes re-hit
            hits = [(0, 3.6)] if new_chord or r.random() < 0.6 else [(0, 3.6)]
            if r.random() < 0.35:
                hits = [(0, 1.4), (r.choice([6, 7, 10]) * 0.25, 2.0)]
            for (pos, ln) in hits:
                for j, m in enumerate(voice):
                    s = self.epiano(m, ln * self.beat, 0.33 * r.uniform(0.8, 1.05))
                    p = int((t0 + pos * self.beat + j * r.uniform(0.008, 0.02)) * SR)
                    pan = (j / max(1, len(voice) - 1) - 0.5) * 0.5
                    add(keys, s, p, pan)
            # --- bass
            if sec not in ("intro",):
                bnote = 36 + (self.key + root) % 12
                add1(bassb, self.bass(bnote, 1.6 * self.beat, 0.55), int(t0 * SR))
                if r.random() < 0.6:
                    add1(bassb, self.bass(bnote + r.choice([0, 7, 12]), 0.8 * self.beat, 0.4),
                         int((t0 + r.choice([2.5, 3.0, 3.5]) * self.beat) * SR))
            # --- drums
            if sec in ("A", "B") or (sec == "outro" and i < bars - 2):
                for k in range(16):
                    tt = t0 + k * self.step + (self.swing - 0.5) * 2 * self.step * (k % 2)
                    tt += r.normal(0, 0.004)
                    p = int(tt * SR)
                    if self.kick_pat[k] == "x" or (k == 13 and r.random() < 0.12):
                        add(drums, self.kick(0.95 * r.uniform(0.85, 1)), p, 0)
                        add1(sc, np.exp(-np.arange(int(0.25 * SR)) / (0.08 * SR)), p)
                    if k in (4, 12):
                        add(drums, self.snare(0.5 * r.uniform(0.85, 1)), p + int(0.012 * SR), 0.05)
                    elif r.random() < 0.05:
                        add(drums, self.snare(0.12), p, 0.05)
                    if k % 2 == 0 or r.random() < 0.25:
                        op = k in (14, 6) and r.random() < self.hat_open
                        add(drums, self.hat(r.uniform(0.18, 0.32) * (1.1 if k % 4 == 0 else 0.8), op), p, 0.25)
            elif sec == "break":
                for k in (4, 12):
                    add(drums, self.hat(0.2), int((t0 + k * self.step) * SR), 0.25)
            # --- melody (B and late A)
            if sec == "B" or (sec == "A" and i > bars * 0.6):
                for k in range(0, 16, 2):
                    if r.random() < self.mel_prob:
                        deg = r.choice(scale)
                        cand = [o * 12 + self.key + deg for o in range(4, 8)]
                        mel_note = min(cand, key=lambda x: abs(x - mel_note + r.normal(0, 3)))
                        mel_note = int(np.clip(mel_note, 64, 86))
                        ln = r.choice([1, 2, 3]) * self.step * 2
                        tt = t0 + k * self.step + (self.swing - 0.5) * 2 * self.step * ((k // 2) % 2)
                        s = getattr(self, self.mel_inst)(mel_note, ln, 0.22 * r.uniform(0.8, 1))
                        add(mel, s, int(tt * SR), r.uniform(-0.3, 0.3))
        # --- mix
        duck = 1 - 0.35 * np.clip(sc, 0, 1)
        keys = np.vstack([lp(hp(keys[0], 110, 4), 4200), lp(hp(keys[1], 110, 4), 4200)]) * duck
        mel = np.vstack([hp(mel[0], 150), hp(mel[1], 150)])
        bassb = lp(bassb, 300) * duck
        mix = 2.2 * keys + 1.5 * mel * duck + 0.45 * drums + 0.32 * bassb[None, :]
        mix = np.vstack([hp(mix[0], 38, 4), hp(mix[1], 38, 4)])
        # intro/outro filter sweep feel: low-passed intro
        ni = int(intro * bar * SR)
        for c in range(2):
            mix[c, :ni] = 0.6 * lp(mix[c, :ni], 1800) + 0.4 * mix[c, :ni] * np.linspace(0, 1, ni)
        # tape wow + flutter
        t = np.arange(n) / SR
        warp = t + 0.0018 * np.sin(2 * np.pi * 0.45 * t + r.uniform(0, 6)) + 0.00012 * np.sin(2 * np.pi * 7 * t)
        warp = np.clip(warp, 0, t[-1])
        mix = np.vstack([np.interp(warp, t, mix[0]), np.interp(warp, t, mix[1])])
        # vinyl: hiss + crackle
        hiss = lp(hp(r.standard_normal(n), 1500), 7000) * 0.006
        crack = np.zeros(n)
        idx = r.integers(0, n, int(n / SR * r.uniform(6, 14)))
        crack[idx] = r.uniform(-1, 1, idx.size) * r.uniform(0.02, 0.12, idx.size)
        crack = bp(crack, 1000, 9000)
        mix += (hiss + crack)[None, :]
        mix = np.vstack([lp(mix[0], self.cutoff), lp(mix[1], self.cutoff)])
        mix = np.tanh(1.4 * mix) / np.tanh(1.4)
        # fades
        f = int(2.5 * SR)
        mix[:, :f] *= np.linspace(0, 1, f)
        mix[:, -f:] *= np.linspace(1, 0, f)
        info = dict(bpm=self.bpm, key=self.key, bars=bars, bar=bar, swing=self.swing)
        return mix.astype(np.float32), info


def add(buf, s, p, pan):
    if p >= buf.shape[1]:
        return
    j = min(buf.shape[1], p + s.size)
    s = s[: j - p]
    l, rr = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
    buf[0, p:j] += s * l
    buf[1, p:j] += s * rr


def add1(buf, s, p):
    if p >= buf.size:
        return
    j = min(buf.size, p + s.size)
    buf[p:j] += s[: j - p]
