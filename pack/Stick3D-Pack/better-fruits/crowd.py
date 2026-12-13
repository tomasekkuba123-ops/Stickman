# EP55 voices upgrade: crowd walla. python3 crowd.py <out.wav> [seconds] [voices] [mood]
# Builds a crowd murmur from many Kokoro voices reading random nonsense phrases (pitched 0.85-1.35 for a fruit crowd),
# scattered in time, low-passed (distance) and put in a big room; the loop end crossfades into the start so it can be looped.
# mood "excited" = faster, brighter, louder peaks (concert crowd waiting); "calm" = slow murmur (museum, bank).
import sys, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
out = sys.argv[1]; dur = float(sys.argv[2]) if len(sys.argv) > 2 else 12; nv = int(sys.argv[3]) if len(sys.argv) > 3 else 16; mood = sys.argv[4] if len(sys.argv) > 4 else "excited"
k = Kokoro("/opt/tools/kokoro-v1.0.int8.onnx", "/opt/tools/voices-v1.0.bin")
VO = [v for v in k.get_voices() if v[:2] in ("af", "am", "bf", "bm")]
W = "yeah wow no way did you see that oh my gosh tonight show ticket where are they look over there so cool I love them wait what is that come on let's go hey hi okay sure maybe totally right here front row snack juice fruit band who is playing".split()
rng = np.random.default_rng(3); sr = 48000; mix = np.zeros(int((dur + 3) * sr))
for j in range(nv):
    vv = VO[j % len(VO)]; t = float(rng.uniform(-1.0, 0.5))
    while t < dur:
        txt = " ".join(rng.choice(W, int(rng.integers(3, 8)))) + rng.choice([".", "!", "?"])
        pch = float(rng.uniform(0.85, 1.35)); spd = float(rng.uniform(1.0, 1.25) if mood == "excited" else rng.uniform(0.85, 1.0))
        a, s0 = k.create(txt, voice=vv, speed=spd, lang="en-gb" if vv.startswith("b") else "en-us"); sf.write("walla_raw.wav", a, s0)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "walla_raw.wav", "-af", f"asetrate={s0}*{pch:.3f},aresample=48000,atempo={1/pch:.4f}", "-ac", "1", "walla_v.wav"], check=True)
        y, _ = sf.read("walla_v.wav"); g = float(rng.uniform(0.25, 0.8)); i = int(max(0, t) * sr); y = y[int(max(0, -t) * sr):]
        mix[i:i + len(y)] += g * y[:len(mix) - i]; t += len(y) / sr + float(rng.uniform(0.2, 1.2))
mix = mix[:int((dur + 1) * sr)]
x = int(sr * 1.0); head = mix[:x].copy(); body = mix[x:].copy(); body[-x:] = body[-x:] * np.linspace(1, 0, x) + head * np.linspace(0, 1, x); mix = body[:int(dur * sr)]
sf.write("walla_dry.wav", (mix / max(1e-6, np.abs(mix).max()) * 0.8).astype(np.float32), sr)
lp = "4200" if mood == "excited" else "2600"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "walla_dry.wav", "-af", f"highpass=f=180,lowpass=f={lp},aecho=0.8:0.8:47|89|137|211:0.3|0.22|0.15|0.08,acompressor=threshold=-22dB:ratio=3,alimiter=limit=0.8", "-ac", "1", "-ar", "48000", out], check=True)
print("walla", out, dur, "s", nv, "voices", mood)
