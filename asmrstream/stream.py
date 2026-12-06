"""Build a long non-repeating lo-fi + ASMR audio stream.

python stream.py OUTDIR --hours 24 [--seed 1] [--sample-minutes 10]
Writes OUTDIR/<name> - hodina NN.m4a (AAC 192 kb/s, 1 file per hour) + tracklist.txt.
--sample-minutes N: write one short sample file instead.
Every track is a fresh lo-fi composition (lofi.py) with one of 24 ASMR sound kinds (sfx.py)
played in time with the beat. Tracks are crossfaded, so the stream never stops or repeats.
"""
import argparse, os, subprocess, sys
from multiprocessing import Pool
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lofi, sfx  # noqa: E402

SR = 48000
XF = 3.0          # crossfade seconds
TARGET_RMS = 10 ** (-17 / 20)
NAME = "Lo-fi ASMR Stream - Unreal Texture Lab"


def kind_for(i, seed):
    cycle, k = divmod(i, len(sfx.KINDS))
    order = np.random.default_rng(seed * 1000 + cycle).permutation(len(sfx.KINDS))
    return sfx.KINDS[order[k]]


def make_track(args):
    i, seed = args
    tr = lofi.Track(seed * 100000 + i)
    mix, info = tr.render()
    kind = kind_for(i, seed)
    r = np.random.default_rng(seed * 7 + i)
    bar, beat = info["bar"], tr.beat
    bars = info["bars"]
    layer = np.zeros_like(mix)
    for b in range(bars):
        u = b / bars
        busy = 0.15 if (b < 4 or b >= bars - 4) else 0.7
        if r.random() > busy:
            continue
        for _ in range(1 + (r.random() < 0.35)):
            pos = r.choice([0, 1, 2, 3, 1.5, 2.5, 3.5, 0.5])
            t = b * bar + pos * beat + (tr.swing - 0.5) * beat * (pos % 1 > 0)
            g = sfx.gesture(kind, r)
            p = int(t * SR)
            if p >= layer.shape[1]:
                continue
            j = min(layer.shape[1], p + g.size)
            pan = r.uniform(-0.45, 0.45)
            gain = r.uniform(0.55, 0.85)
            layer[0, p:j] += g[: j - p] * gain * np.cos((pan + 1) * np.pi / 4) * 1.414
            layer[1, p:j] += g[: j - p] * gain * np.sin((pan + 1) * np.pi / 4) * 1.414
    # balance: ASMR layer clearly audible but under the music
    mr = np.sqrt(np.mean(mix ** 2)) + 1e-9
    lr = np.sqrt(np.mean(layer ** 2)) + 1e-9
    out = mix + layer * (0.55 * mr / lr)
    out *= TARGET_RMS / (np.sqrt(np.mean(out ** 2)) + 1e-9)
    out = np.tanh(out * 1.2) / 1.2            # gentle limiter
    f = int(1.0 * SR)
    out[:, :f] *= np.linspace(0, 1, f); out[:, -f:] *= np.linspace(1, 0, f)
    info.update(kind=kind, i=i, dur=out.shape[1] / SR)
    return out.astype(np.float32), info


NOTE = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("outdir")
    ap.add_argument("--hours", type=float, default=24)
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--sample-minutes", type=float, default=0)
    ap.add_argument("--workers", type=int, default=4)
    a = ap.parse_args()
    os.makedirs(a.outdir, exist_ok=True)
    total = (a.sample_minutes * 60) if a.sample_minutes else a.hours * 3600
    if a.sample_minutes:
        out = [os.path.join(a.outdir, f"{NAME} - ukázka.m4a")]
        cmd = ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
               "-t", str(total), "-c:a", "aac", "-b:a", "192k", out[0]]
    else:
        cmd = ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
               "-t", str(total), "-c:a", "aac", "-b:a", "192k", "-f", "segment", "-segment_time", "3600",
               "-segment_start_number", "1", "-reset_timestamps", "1",
               os.path.join(a.outdir, f"{NAME} - hodina %02d.m4a")]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    tl = open(os.path.join(a.outdir, "tracklist.txt"), "w", encoding="utf-8")
    xf = int(XF * SR)
    tail = None
    written = 0.0
    def batches():
        # small bounded batches: pool.imap would queue finished tracks without limit and run out of RAM
        i = 0
        while True:
            for item in pool.map(make_track, [(j, a.seed) for j in range(i, i + 2 * a.workers)]):
                yield item
            i += 2 * a.workers

    with Pool(a.workers) as pool:
        for audio, info in batches():
            start = written
            if tail is not None:
                w = np.linspace(0, 1, xf, dtype=np.float32)
                audio[:, :xf] = audio[:, :xf] * w + tail * (1 - w)
            body, tail = audio[:, :-xf], audio[:, -xf:]
            try:
                ff.stdin.write(np.ascontiguousarray(body.T).tobytes())
            except BrokenPipeError:
                break
            written += body.shape[1] / SR
            h, m, s = int(start // 3600), int(start % 3600 // 60), int(start % 60)
            tl.write(f"{h:02d}:{m:02d}:{s:02d}  #{info['i'] + 1:03d}  tónina {NOTE[info['key']]}  "
                     f"{info['bpm']:.0f} BPM  ASMR: {sfx.LABEL[info['kind']]}\n")
            tl.flush()
            print(f"track {info['i'] + 1}  {written / 60:.1f} min", flush=True)
            if written >= total:
                break
        pool.terminate()
    try:
        ff.stdin.write(np.ascontiguousarray(tail.T).tobytes())
        ff.stdin.close()
    except BrokenPipeError:
        pass
    ff.wait()
    tl.close()


if __name__ == "__main__":
    main()
