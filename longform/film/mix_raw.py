# same mixer as the skill's mix_audio.py, but float output without loudnorm: LF1 uses a fixed gain + limiter so silent scenes stay silent
#!/usr/bin/env python3
"""Mix a synthesized music bed + SFX events into a -14 LUFS episode track.

usage: mix_audio.py events.json out.wav
events.json = {
  "sections": "e3_sections.json",          # music moods for tools/music_bed.py
  "dur": 30,
  "music_vol": [[0, 2, 0.25], [14, 22, 0.35]],  # optional [from, to, vol] ducking; default 0.6 elsewhere
  "default_vol": 0.6,
  "sfx": [["whoosh", 0.0, 0.8], ["pop", 3.6, 0.7, -0.6]]  # [name in pack/Stick3D-Pack/sfx, start s, volume, optional pan -1 left .. 1 right]
}
"""
import json, os, subprocess, sys, tempfile

PACK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../pack/Stick3D-Pack")
cfg = json.load(open(sys.argv[1])); out = sys.argv[2]
dur = cfg.get("dur", 30)
base = os.path.dirname(os.path.abspath(sys.argv[1]))
music = tempfile.mktemp(suffix=".wav")
subprocess.run(["python3", os.path.join(os.path.dirname(os.path.abspath(__file__)), "music.py"), os.path.join(base, cfg["sections"]), music, str(dur)], check=True)
expr = str(cfg.get("default_vol", 0.6))
for a, b, v in reversed(cfg.get("music_vol", [])):
    expr = f"if(between(t,{a},{b}),{v},{expr})"
from concurrent.futures import ThreadPoolExecutor
import math
ev = cfg.get("sfx", [])
def part(j, evs):
    """one group of effects (or the ducked music, j = 0) as its own float wav; amix gets very slow with hundreds of inputs"""
    f = f"{music}.{j}.wav"; args = ["ffmpeg", "-y", "-loglevel", "error", "-threads", "1"]; fc = []
    if j == 0: args += ["-i", music]; fc = [f"[0]volume='{expr}':eval=frame,apad,atrim=0:{dur}[a]"]
    else:
        for i, e in enumerate(evs):
            n, t, v = e[:3]; p = max(-1.0, min(1.0, e[3])) if len(e) > 3 else 0.0; args += ["-i", n]; d = int(t * 1000)
            gl, gr = math.cos((p + 1) * math.pi / 4) * 1.414, math.sin((p + 1) * math.pi / 4) * 1.414
            pan = f",pan=stereo|c0={gl:.3f}*c0|c1={gr:.3f}*c1" if p else ""
            fc.append(f"[{i}]aformat=sample_rates=48000:channel_layouts=stereo{pan},volume={v},adelay={d}|{d}[s{i}]")
        fc.append("".join(f"[s{i}]" for i in range(len(evs))) + f"amix=inputs={len(evs)}:normalize=0,apad,atrim=0:{dur}[a]")
    subprocess.run(args + ["-filter_complex", ";".join(fc), "-map", "[a]", "-ar", "48000", "-c:a", "pcm_f32le", f], check=True); return f
ev.sort(key=lambda e: e[1]); groups = [None] + [ev[i:i + 45] for i in range(0, len(ev), 45)]
with ThreadPoolExecutor(4) as ex: fs = list(ex.map(lambda a: part(*a), enumerate(groups)))
a = ["ffmpeg", "-y", "-loglevel", "error"]
for f in fs: a += ["-i", f]
subprocess.run(a + ["-filter_complex", "".join(f"[{i}]" for i in range(len(fs))) + f"amix=inputs={len(fs)}:normalize=0,atrim=0:{dur}[a]", "-map", "[a]", "-ar", "48000", "-c:a", "pcm_f32le", out], check=True)
for f in fs + [music]: os.remove(f)
print("mix ok", len(ev), "sfx ->", out)
