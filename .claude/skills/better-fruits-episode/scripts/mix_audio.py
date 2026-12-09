#!/usr/bin/env python3
"""Mix a synthesized music bed + SFX events into a -14 LUFS episode track.

usage: mix_audio.py events.json out.wav
events.json = {
  "sections": "e3_sections.json",          # music moods for tools/music_bed.py
  "dur": 30,
  "music_vol": [[0, 2, 0.25], [14, 22, 0.35]],  # optional [from, to, vol] ducking; default 0.6 elsewhere
  "default_vol": 0.6,
  "sfx": [["whoosh", 0.0, 0.8], ["pop", 3.6, 0.7]]  # [name in pack/Stick3D-Pack/sfx, start s, volume]
}
"""
import json, os, subprocess, sys, tempfile

PACK = os.path.join(os.path.dirname(__file__), "../../../../pack/Stick3D-Pack")
cfg = json.load(open(sys.argv[1])); out = sys.argv[2]
dur = cfg.get("dur", 30)
base = os.path.dirname(os.path.abspath(sys.argv[1]))
music = tempfile.mktemp(suffix=".wav")
subprocess.run(["python3", f"{PACK}/tools/music_bed.py", os.path.join(base, cfg["sections"]), music, str(dur)], check=True)
expr = str(cfg.get("default_vol", 0.6))
for a, b, v in reversed(cfg.get("music_vol", [])):
    expr = f"if(between(t,{a},{b}),{v},{expr})"
args = ["ffmpeg", "-y", "-loglevel", "error", "-i", music]
fc = [f"[0]volume='{expr}':eval=frame[m]"]
ev = cfg.get("sfx", [])
for i, (n, t, v) in enumerate(ev):
    args += ["-i", n if n.endswith(".wav") else f"{PACK}/sfx/{n}.wav"]; d = int(t * 1000)
    fc.append(f"[{i+1}]aformat=sample_rates=48000:channel_layouts=stereo,volume={v},adelay={d}|{d}[s{i}]")
fc.append("[m]" + "".join(f"[s{i}]" for i in range(len(ev))) +
          f"amix=inputs={len(ev)+1}:normalize=0,atrim=0:{dur},loudnorm=I=-14:TP=-1.5[a]")
args += ["-filter_complex", ";".join(fc), "-map", "[a]", "-ar", "48000", out]
subprocess.run(args, check=True); os.remove(music)
print("mix ok", len(ev), "sfx ->", out)
