# EP45 voices upgrade: crowd "walla". usage: python3 make_walla.py walla.json
# walla.json = {"items": [{out, dur, kind, lines?, n?, seed?, room?, bed?, fx?}, ...]}
#   kind: "questions" (reporters shouting over each other), "murmur" (unintelligible crowd bed), "ooh", "gasp", "laugh", "cheer", "boo",
#         or "custom" with your own "lines". Every voice is a different Kokoro speaker with its own pitch, speed, distance (lowpass + level)
#         and start time; a murmur bed (reversed, blurred speech) sits under it when "bed" > 0. The result is a normal wav for the sfx list.
import json, sys, subprocess, random, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("/opt/tools/kokoro-v1.0.int8.onnx", "/opt/tools/voices-v1.0.bin")
VOICES = ["af_sarah", "af_nicole", "af_bella", "af_sky", "am_michael", "am_adam", "am_echo", "am_liam", "bf_emma", "bf_isabella", "bm_george", "bm_lewis", "af_jessica", "am_santa"]
PRESET = {
    "ooh": ["Ooooooh!", "Oooooh.", "Ooooh!", "Whoa!", "Ooooooh..."],
    "gasp": ["Huh!", "Hah!", "Oh!", "Gasp!", "Ah!"],
    "laugh": ["Ha ha ha ha!", "Hah ha ha!", "Ha ha!", "He he he he!", "Ho ho ho!"],
    "cheer": ["Yeah!", "Woo!", "Yeaaah!", "Wooo hoo!", "Bravo!"],
    "boo": ["Booo!", "Boooooo!", "Boo!", "Booooo!"],
    "murmur": ["well I heard that they were in the store last night", "no way is that really them", "look at the banana", "I think it was the pineapple", "what did he just say", "this is so exciting"],
}
SR = 48000
def tts(text, voice, speed):
    lang = "en-gb" if voice.startswith("b") else "en-us"
    a, sr = k.create(text, voice=voice, speed=speed, lang=lang); sf.write("w_raw.wav", a, sr); return sr
def ff(inp, af, out): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", inp, "-af", af, "-ar", str(SR), "-ac", "1", out], check=True)
def trim_chain(sr, p): return [f"asetrate={sr}*{p:.3f}", f"aresample={SR}", f"atempo={1/p:.4f}", "silenceremove=start_periods=1:start_threshold=-45dB", "areverse", "silenceremove=start_periods=1:start_threshold=-45dB", "areverse"]
cfg = json.load(open(sys.argv[1]))
for it in cfg["items"]:
    R = random.Random(it.get("seed", 7)); dur = it["dur"]; kind = it.get("kind", "custom")
    lines = it.get("lines") or PRESET.get(kind, PRESET["murmur"]); n = it.get("n", 8)
    mix = np.zeros(int(SR * (dur + 2.0)), np.float32)
    vs = VOICES[:]; R.shuffle(vs)
    if kind != "murmur":
        for i in range(n):
            v = vs[i % len(vs)]; p = R.uniform(0.88, 1.22); sp = R.uniform(1.0, 1.25) if kind == "questions" else R.uniform(0.9, 1.1)
            sr = tts(lines[i % len(lines)], v, sp)
            near = R.random(); lp = int(2600 + 5000 * near); g = 0.45 + 0.55 * near
            fx = trim_chain(sr, p) + [f"lowpass=f={lp}"]
            if kind == "questions": fx += ["acompressor=threshold=-20dB:ratio=5", "volume=1.8"]
            ff("w_raw.wav", ",".join(fx), "w_one.wav"); y, _ = sf.read("w_one.wav"); y = y / max(1e-6, np.abs(y).max())
            # questions: staggered, each voice pushes in; reactions: tight cluster near the start
            st = (i / n) * max(0.1, dur - len(y) / SR) * R.uniform(0.7, 1.0) if kind == "questions" else R.uniform(0, 0.35) + (0.25 if near < 0.3 else 0)
            a = int(st * SR); b = min(len(mix), a + len(y)); mix[a:b] += g * y[: b - a]
    bed = it.get("bed", 0.35 if kind in ("questions", "murmur") else 0)
    if bed > 0:  # unintelligible bed: reversed, blurred speech from many voices, looped across the whole length
        bm = np.zeros_like(mix)
        for j in range(10):
            v = vs[(j + 3) % len(vs)]; sr = tts(PRESET["murmur"][j % len(PRESET["murmur"])], v, R.uniform(0.9, 1.15))
            ff("w_raw.wav", ",".join(trim_chain(sr, R.uniform(0.9, 1.15)) + ["areverse", "lowpass=f=1100", "highpass=f=180"]), "w_one.wav")
            y, _ = sf.read("w_one.wav"); y = y / max(1e-6, np.abs(y).max()); pos = int(R.uniform(-0.5, 0.3) * len(y))
            while pos < len(bm):
                a = max(0, pos); b = min(len(bm), pos + len(y)); bm[a:b] += y[a - pos: b - pos] * 0.5; pos += len(y) + int(R.uniform(0.1, 0.6) * SR)
        fade = np.minimum(1, np.minimum(np.arange(len(bm)) / (0.4 * SR), (len(bm) - np.arange(len(bm))) / (0.8 * SR)))
        mix += bed * bm / max(1e-6, np.abs(bm).max()) * fade
    mix = mix[: int(SR * (dur + 1.0))]; sf.write("w_mix.wav", mix / max(1e-6, np.abs(mix).max()) * 0.9, SR)
    room = {"outdoor": "highpass=f=90", "hall": "aecho=0.8:0.85:43|79|127|181|247:0.28|0.22|0.16|0.1|0.06", "room": "aecho=0.8:0.88:17|29|43|61:0.22|0.15|0.1|0.05"}[it.get("room", "outdoor")]
    ff("w_mix.wav", room + ",afade=t=out:st=%.2f:d=0.8" % max(0, dur + 0.2 - 0.8) + "," + it.get("fx", "anull") + ",alimiter=limit=0.9", it["out"])
    print(it["out"], kind, n, f"{dur}s")
