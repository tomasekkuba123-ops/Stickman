# EP15 voices upgrade: crowd reactions built from many Kokoro voices (cheer, ooh, gasp, laugh, boo) + synthetic applause.
# usage: python3 make_crowd.py <outdir>   -> crowd_<name>.wav (48 kHz mono, ~2.5 s)
import sys, os, random, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
out = sys.argv[1] if len(sys.argv) > 1 else "."
k = Kokoro("/opt/tools/kokoro-v1.0.int8.onnx", "/opt/tools/voices-v1.0.bin")
VO = ["af_alloy", "af_bella", "af_heart", "af_jessica", "af_kore", "af_nicole", "af_sarah", "af_sky", "am_adam", "am_echo", "am_eric", "am_liam", "am_michael", "am_onyx", "am_puck", "bf_alice", "bf_emma", "bm_daniel", "bm_george", "bm_lewis"]
TXT = {"cheer": ["Wooo!", "Yeah!", "Yaaay!", "Woohoo!", "Bravo!"], "ooh": ["Ooooh!", "Ohhh!", "Woah!"], "gasp": ["Huh!", "Oh!", "Ah!"], "laugh": ["Ha ha ha!", "Hahaha!", "Heh heh!"], "boo": ["Booo!", "Boooo!"]}
SR = 48000
def tts(text, voice, pitch, speed):
    a, sr = k.create(text, voice=voice, speed=speed, lang="en-gb" if voice.startswith("b") else "en-us")
    sf.write("_c.wav", a, sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "_c.wav", "-af", f"asetrate={sr}*{pitch},aresample={SR},atempo={1/pitch:.4f}", "-ac", "1", "_c2.wav"], check=True)
    y, _ = sf.read("_c2.wav"); return y
def applause(dur, rng):
    n = int(dur * SR); y = np.zeros(n)
    for _ in range(int(dur * 260)):  # many claps: short filtered noise bursts
        t = rng.integers(0, n - 2000); L = rng.integers(300, 900); b = rng.standard_normal(L) * np.exp(-np.linspace(0, 6, L)); y[t:t + L] += b * rng.uniform(0.2, 1.0)
    env = np.minimum(1, np.linspace(0, 6, n)) * np.minimum(1, np.linspace(4, 0, n)); return y * env
for name, texts in list(TXT.items()) + [("applause", None)]:
    rng = np.random.default_rng(abs(hash(name)) % 2**31); random.seed(name)
    dur = 2.6; mix = np.zeros(int(dur * SR) + SR)
    if texts:
        for i, v in enumerate(VO):
            y = tts(random.choice(texts), v, random.uniform(0.9, 1.25), random.uniform(0.85, 1.15))
            t = int(random.uniform(0, 0.35 if name in ("gasp",) else 0.6) * SR); y = y[: len(mix) - t]
            pan_gain = random.uniform(0.35, 0.8); mix[t:t + len(y)] += y * pan_gain
        if name == "cheer": mix[: int(dur * SR)] += 0.25 * applause(dur, rng)
    else: mix[: int(dur * SR)] = 0.6 * applause(dur, rng)
    mix = mix[: int(dur * SR)]
    # room: short reverb tail via feedback delays
    for d, g in [(0.031, 0.35), (0.047, 0.28), (0.071, 0.2)]:
        s = int(d * SR); mix[s:] += g * mix[:-s]
    mix *= 0.9 / (np.abs(mix).max() or 1)
    fade = int(0.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
    p = os.path.join(out, f"crowd_{name}.wav"); sf.write(p, mix.astype(np.float32), SR); print(p, f"{len(mix)/SR:.2f}s")
for f in ("_c.wav", "_c2.wav"):
    if os.path.exists(f): os.remove(f)
