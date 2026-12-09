# usage: python3 make_vo.py voices.json  -> vo_<who>.wav + ep3_vo.js (mouth envelopes, 30 fps)
import json, sys, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
cfg = json.load(open(sys.argv[1]))
k = Kokoro("/opt/tools/kokoro-v1.0.int8.onnx", "/opt/tools/voices-v1.0.bin")
out = {}
for who, L in cfg["lines"].items():
    v = cfg["voices"][who]
    a, sr = k.create(L["text"], voice=v["voice"], speed=v.get("speed", 1.0), lang="en-gb" if v["voice"].startswith("b") else "en-us")
    sf.write("vo_raw.wav", a, sr)
    p = v.get("pitch", 1.12)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "vo_raw.wav", "-af", f"asetrate={sr}*{p},aresample=48000,atempo={1/p:.4f},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ar", "48000", "-ac", "1", f"vo_{who}.wav"], check=True)
    y, sr2 = sf.read(f"vo_{who}.wav"); n = sr2 // 30
    env = [float(np.sqrt(np.mean(y[i:i + n] ** 2))) for i in range(0, len(y), n)]
    m = max(env) or 1; env = [round(min(1, e / m * 1.2), 2) for e in env]
    out[who] = {"t0": L["t0"], "env": env}
    print(who, v["voice"], f"{len(y)/sr2:.2f}s at {L['t0']}")
open("ep3_vo.js", "w").write("const VO = " + json.dumps(out) + ";\n")
