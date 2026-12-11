# usage: python3 make_vo.py voices.json [out.js]
# -> <prefix>_<who>[_<n>].wav + out.js with `const VO = {who: [{t0, env, len}], ...}` (mouth envelopes, 30 fps)
# "lines" may be the old dict {who: {t0, text}} (one line each) or a list of
#   {who, t0, text, with? (["bn","pa"]: unison group line, EP30), speed?, pitch?, fx?, notes?/bpm?/choir? (sung, see sing())}  with fx: "shout" | "whisper" | "echo" | "radio" | "megaphone" | "muffled" | "trailer", combinable with +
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
    "muffled": "lowpass=f=650,volume=2.2,alimiter=limit=0.9",   # EP18: shouting from inside a cake
    # EP21: movie-trailer narrator (warm low end, pressed, big hall)
    "trailer": "bass=g=7:f=110,acompressor=threshold=-24dB:ratio=5:attack=8:release=120,aecho=0.8:0.6:110|230|390:0.32|0.2|0.12,volume=1.7,alimiter=limit=0.95",
    "megaphone": "highpass=f=600,lowpass=f=4200,acompressor=threshold=-24dB:ratio=8,volume=8.0,aecho=0.8:0.5:45:0.3,alimiter=limit=0.9",
}

# ---- EP18: singing. A line with "notes": [[word, midi, beats], ...] (+ "bpm", optional "choir": [[voice, semitones, delay_s], ...])
# is sung: each word is synthesised alone, its own pitch is measured (autocorrelation), then rubberband moves it to the
# note's pitch and stretches it to the note's length. Choir voices are sung the same way and mixed on top.
def f0_of(y, sr):
    n = len(y); seg = y[int(n * 0.2):int(n * 0.8)]
    if len(seg) < 2048: seg = y
    vals = []
    for i in range(0, max(1, len(seg) - 2048), 512):
        fr = seg[i:i + 2048] * np.hanning(min(2048, len(seg[i:i + 2048])))
        if np.sqrt(np.mean(fr ** 2)) < 0.02: continue
        ac = np.correlate(fr, fr, "full")[len(fr) - 1:]
        lo, hi = int(sr / 1000), int(sr / 70)
        if hi >= len(ac): continue
        lag = lo + int(np.argmax(ac[lo:hi])); vals.append(sr / lag)
    return float(np.median(vals)) if vals else 160.0
def sing_word(word, voice, midi, dur, lang):
    a, sr = k.create(word, voice=voice, speed=1.0, lang=lang)
    a = np.asarray(a, dtype=np.float32); nz = np.where(np.abs(a) > 0.01)[0]
    if len(nz): a = a[nz[0]:nz[-1] + 1]
    f0 = f0_of(a, sr); target = 440.0 * 2 ** ((midi - 69) / 12)
    ratio = min(4.0, max(0.25, target / f0)); tempo = max(0.2, min(4.0, (len(a) / sr) / max(0.08, dur * 0.92)))
    sf.write("sing_w.wav", a, sr)
    vib = ",vibrato=f=5.5:d=0.12" if dur > 0.5 else ""
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "sing_w.wav", "-af", f"rubberband=pitch={ratio:.4f}:tempo={tempo:.4f}{vib},aresample=48000", "-ac", "1", "sing_o.wav"], check=True)
    y, _ = sf.read("sing_o.wav")
    f1 = f0_of(y, 48000); r2 = target / f1 if f1 else 1.0
    if abs(r2 - 1) > 0.03 and 0.5 < r2 < 2.0:   # second pass: measure the result and correct what is left
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "sing_o.wav", "-af", f"rubberband=pitch={r2:.4f}", "sing_o2.wav"], check=True); y, _ = sf.read("sing_o2.wav")
    n = int(dur * 48000); y = np.pad(y, (0, max(0, n - len(y))))[:n]
    f = min(len(y), 1200); y[-f:] *= np.linspace(1, 0, f); return y
def sing(L, cfg, who):
    beat = 60.0 / L.get("bpm", 120); v = cfg["voices"][who]
    parts = [[v["voice"], 0, 0.0]] + L.get("choir", [])
    tot = sum(nb for _, _, nb in L["notes"]) * beat; mix = np.zeros(int((tot + 0.6) * 48000))
    for voice, semi, dl in parts:
        lang = "en-gb" if voice.startswith("b") else "en-us"; t = dl
        for w, m, nb in L["notes"]:
            y = sing_word(w, voice, m + semi, nb * beat, lang); i = int(t * 48000); mix[i:i + len(y)] += y * (1.0 if semi == 0 and dl == 0 else 0.6); t += nb * beat
    mix /= max(1e-6, np.abs(mix).max()) / 0.9
    return mix.astype(np.float32), 48000
out, count = {}, {}
for L in lines:
    who = L["who"]; v = cfg["voices"][who]
    speed = L.get("speed", v.get("speed", 1.0)); p = L.get("pitch", v.get("pitch", 1.12))
    if "notes" in L: a, sr = sing(L, cfg, who); p = 1.0
    else: a, sr = k.create(L["text"], voice=v["voice"], speed=speed, lang="en-gb" if v["voice"].startswith("b") else "en-us")
    sf.write("vo_raw.wav", a, sr)
    n_ = count.get(who, 0); count[who] = n_ + 1
    name = f"{cfg.get('prefix', 'vo')}_{who}" + (f"_{n_}" if n_ else "") + ".wav"
    chain = [f"asetrate={sr}*{p}", "aresample=48000", f"atempo={1/p:.4f}",
             "silenceremove=start_periods=1:start_threshold=-45dB", "areverse", "silenceremove=start_periods=1:start_threshold=-45dB", "areverse"]
    fxc = [FX[f] for f in L.get("fx", "").split("+") if f]
    if "with" in L:  # EP30: unison group line: every member says it in their own voice, stretched to the lead's length, slightly late, mixed
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "vo_raw.wav", "-af", ",".join(chain), "-ar", "48000", "-ac", "1", "vo_lead.wav"], check=True)
        mix, _ = sf.read("vo_lead.wav"); mix = mix.copy()
        for j, w in enumerate(L["with"]):
            vw = cfg["voices"][w]; pw = vw.get("pitch", 1.12)
            a2, sr3 = k.create(L["text"], voice=vw["voice"], speed=L.get("speed", vw.get("speed", 1.0)), lang="en-gb" if vw["voice"].startswith("b") else "en-us")
            sf.write("vo_raw2.wav", a2, sr3)
            c2 = [f"asetrate={sr3}*{pw}", "aresample=48000", f"atempo={1/pw:.4f}", "silenceremove=start_periods=1:start_threshold=-45dB", "areverse", "silenceremove=start_periods=1:start_threshold=-45dB", "areverse"]
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "vo_raw2.wav", "-af", ",".join(c2), "-ar", "48000", "-ac", "1", "vo_w.wav"], check=True)
            y2, _ = sf.read("vo_w.wav"); r = min(2.0, max(0.5, len(y2) / len(mix)))
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "vo_w.wav", "-af", f"atempo={r:.4f}", "-ar", "48000", "-ac", "1", "vo_w2.wav"], check=True)
            y2, _ = sf.read("vo_w2.wav"); d = int(48000 * (0.018 + 0.017 * j)); n2 = min(len(y2), len(mix) - d)
            if n2 > 0: mix[d:d + n2] += 0.85 * y2[:n2]
        mix /= max(1e-6, np.abs(mix).max()) / 0.9; sf.write("vo_raw.wav", mix.astype(np.float32), 48000)
        chain = []
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "vo_raw.wav", "-af", ",".join(chain + fxc) or "anull", "-ar", "48000", "-ac", "1", name], check=True)
    y, sr2 = sf.read(name); n = sr2 // 30
    env = [float(np.sqrt(np.mean(y[i:i + n] ** 2))) for i in range(0, len(y), n)]
    m = max(env) or 1; env = [round(min(1, e / m * 1.2), 2) for e in env]
    out.setdefault(who, []).append({"t0": L["t0"], "env": env, "wav": name})
    for w in L.get("with", []): out.setdefault(w, []).append({"t0": L["t0"], "env": env, "wav": name})  # mouths of the whole group move
    print(name, v["voice"], f"{len(y)/sr2:.2f}s at {L['t0']}", L.get("fx", ""))
for who in out: out[who].sort(key=lambda x: x["t0"])
open(sys.argv[2] if len(sys.argv) > 2 else "vo.js", "w").write("const VO = " + json.dumps(out) + ";\n")
