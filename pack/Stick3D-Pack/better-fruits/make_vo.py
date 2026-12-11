# usage: python3 make_vo.py voices.json [out.js]
# -> <prefix>_<who>[_<n>].wav + out.js with `const VO = {who: [{t0, env, len}], ...}` (mouth envelopes, 30 fps)
# "lines" may be the old dict {who: {t0, text}} (one line each) or a list of
#   {who, t0, text, speed?, pitch?, fx?}  with fx: "shout" | "whisper" | "echo" | "radio" | "megaphone", combinable with +
# "voices" may hold extra NPC speakers (e.g. "cop") besides sb/bn/pa; their lines get envelopes like everyone else
import json, sys, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
cfg = json.load(open(sys.argv[1]))
k = Kokoro("/opt/tools/kokoro-v1.0.int8.onnx", "/opt/tools/voices-v1.0.bin")
lines = cfg["lines"]
if isinstance(lines, dict): lines = [{"who": w, **L} for w, L in lines.items()]
FX = {
    "shout": "acompressor=threshold=-20dB:ratio=6:attack=5:release=60,volume=2.2,alimiter=limit=0.95",
    "whisper": "highpass=f=500,volume=0.55",
    "echo": "aecho=0.8:0.6:70|140:0.35|0.2",
    # EP12: speaker-box / police radio / megaphone (band-limited, a bit crushed and driven)
    "radio": "highpass=f=420,lowpass=f=3200,acrusher=bits=7:mode=log:mix=0.3,volume=2.0,alimiter=limit=0.9",
    "megaphone": "highpass=f=600,lowpass=f=4200,acompressor=threshold=-24dB:ratio=8,volume=8.0,aecho=0.8:0.5:45:0.3,alimiter=limit=0.9",
}
out, count = {}, {}
for L in lines:
    who = L["who"]; v = cfg["voices"][who]
    speed = L.get("speed", v.get("speed", 1.0)); p = L.get("pitch", v.get("pitch", 1.12))
    a, sr = k.create(L["text"], voice=v["voice"], speed=speed, lang="en-gb" if v["voice"].startswith("b") else "en-us")
    sf.write("vo_raw.wav", a, sr)
    n_ = count.get(who, 0); count[who] = n_ + 1
    name = f"{cfg.get('prefix', 'vo')}_{who}" + (f"_{n_}" if n_ else "") + ".wav"
    chain = [f"asetrate={sr}*{p}", "aresample=48000", f"atempo={1/p:.4f}",
             "silenceremove=start_periods=1:start_threshold=-45dB", "areverse", "silenceremove=start_periods=1:start_threshold=-45dB", "areverse"]
    chain += [FX[f] for f in L.get("fx", "").split("+") if f]
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "vo_raw.wav", "-af", ",".join(chain), "-ar", "48000", "-ac", "1", name], check=True)
    y, sr2 = sf.read(name); n = sr2 // 30
    env = [float(np.sqrt(np.mean(y[i:i + n] ** 2))) for i in range(0, len(y), n)]
    m = max(env) or 1; env = [round(min(1, e / m * 1.2), 2) for e in env]
    out.setdefault(who, []).append({"t0": L["t0"], "env": env, "wav": name})
    print(name, v["voice"], f"{len(y)/sr2:.2f}s at {L['t0']}", L.get("fx", ""))
for who in out: out[who].sort(key=lambda x: x["t0"])
open(sys.argv[2] if len(sys.argv) > 2 else "vo.js", "w").write("const VO = " + json.dumps(out) + ";\n")
