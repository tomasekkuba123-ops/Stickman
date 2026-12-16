# usage: python3 make_vo.py voices.json [out.js]
# -> <prefix>_<who>[_<n>].wav + out.js with `const VO = {who: [{t0, env, len}], ...}` (mouth envelopes, 30 fps)
# "lines" may be the old dict {who: {t0, text}} (one line each) or a list of
#   {who, t0, text, with? (["bn","pa"]: unison group line, EP30), speed?, pitch?, fx?, notes?/bpm?/choir? (sung, see sing())}  glitch? (0..1, EP61), with fx: "shout" | "whisper" | "echo" | "radio" | "megaphone" | "muffled" | "trailer", combinable with +; morph? (helium|giant|robot, EP39), glide? [r0, r1] (EP39), lang? (fr|es|it|ja|pt|hi|zh) + voice? (EP42)
# EP48: fx "tremble" | "sweat" (nervous voices) and "stammer": n (stutter the first n words)
# "room": "outdoor" | "car" | "small" | "room" | "hall" | "tiles" per line or for the whole file (EP36)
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
    # EP48: nervous voice. "tremble" = shaky vibrato + amplitude wobble (scared, lying); "sweat" = tremble + breathy high cut
    "tremble": "vibrato=f=6.5:d=0.35,tremolo=f=9:d=0.3",
    "sweat": "vibrato=f=7.5:d=0.5,tremolo=f=11:d=0.35,highpass=f=160,treble=g=-4:f=5000",
    # EP58 voices upgrade: time effects. "slowmo" = the line stretched to ~2.6x with the pitch dropped (movie slow motion: "noooo"),
    # "fastfwd" = 2x speed + chipmunk pitch, "rewind" = played backwards with a tape-stop wobble. Pair slowmo with a visual time warp.
    "slowmo": "rubberband=tempo=0.38:pitch=0.62,lowpass=f=3200,aecho=0.8:0.75:90|180:0.35|0.2,volume=1.6,alimiter=limit=0.95",
    "fastfwd": "rubberband=tempo=2.0:pitch=1.6,highpass=f=200,volume=1.2",
    "rewind": "areverse,vibrato=f=4:d=0.3,rubberband=tempo=1.4,volume=1.2",
    "megaphone": "highpass=f=600,lowpass=f=4200,acompressor=threshold=-24dB:ratio=8,volume=8.0,aecho=0.8:0.5:45:0.3,alimiter=limit=0.9",
}

# EP36: room acoustics. A line's "room" (or the file's top-level "room") puts the voice in a space: early reflections
# + tail tuned per room, applied after the fx. "outdoor" is dry with a little low cut, "car" short and dull, "small" a closet/booth,
# "room" an ordinary room, "hall" a big stone hall/library, "tiles" a bathroom/pool.
ROOMS = {
    "outdoor": "highpass=f=90",
    "car": "lowpass=f=6500,aecho=0.8:0.9:5|9|14:0.18|0.12|0.07",
    "small": "aecho=0.8:0.9:7|13|19|26:0.22|0.16|0.11|0.06",
    "room": "aecho=0.8:0.88:17|29|43|61:0.24|0.17|0.11|0.06",
    "hall": "aecho=0.8:0.85:43|79|127|181|247|331|431:0.30|0.26|0.21|0.16|0.12|0.08|0.05,apad=pad_dur=0.6",
    "tiles": "treble=g=3:f=5000,aecho=0.8:0.9:19|31|47|67|91:0.34|0.27|0.2|0.14|0.08,apad=pad_dur=0.3",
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

# ---- EP55 voices upgrade: crowds. A line with "crowd": n is chanted by n different Kokoro voices (all accents/genders),
# each with its own pitch (0.85-1.35, fruit crowd), speed and a 0-140 ms late start; "repeat": k says it k times with "gap" s between
# (ONE MORE SONG! x3). Mixed, compressed and put in "room" like any other line. who can be any speaker (e.g. "crowd"); see crowd.py for walla.
CROWD_VOICES = ['af_alloy', 'af_aoede', 'af_bella', 'af_heart', 'af_jessica', 'af_kore', 'af_nicole', 'af_nova', 'af_river', 'af_sarah', 'af_sky', 'am_adam', 'am_echo', 'am_eric',
                'am_fenrir', 'am_liam', 'am_michael', 'am_onyx', 'am_puck', 'am_santa', 'bf_alice', 'bf_emma', 'bf_isabella', 'bf_lily', 'bm_daniel', 'bm_fable', 'bm_george', 'bm_lewis']
def crowd_line(L):
    rng = np.random.default_rng(L.get("seed", 7)); n = int(L["crowd"]); reps = int(L.get("repeat", 1)); gap = L.get("gap", 0.25)
    vs = [CROWD_VOICES[i % len(CROWD_VOICES)] for i in rng.permutation(max(n, len(CROWD_VOICES)))[:n]]
    tracks = []
    for j, vv in enumerate(vs):
        pch = float(rng.uniform(0.85, 1.35)); spd = float(rng.uniform(0.95, 1.12)) * L.get("speed", 1.0)
        a, sr = k.create(L["text"], voice=vv, speed=spd, lang="en-gb" if vv.startswith("b") else "en-us")
        sf.write("crowd_raw.wav", a, sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "crowd_raw.wav", "-af", f"asetrate={sr}*{pch:.3f},aresample=48000,atempo={1/pch:.4f},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ac", "1", "crowd_v.wav"], check=True)
        y, _ = sf.read("crowd_v.wav"); tracks.append((float(rng.uniform(0, 0.14)), y * float(rng.uniform(0.6, 1.0))))
    ph = max(len(y) for _, y in tracks) / 48000 + 0.14
    mix = np.zeros(int((reps * (ph + gap)) * 48000) + 48000)
    for r in range(reps):
        for d, y in tracks: i = int((r * (ph + gap) + d) * 48000); mix[i:i + len(y)] += y
    mix /= max(1e-6, np.abs(mix).max()) / 0.9
    return mix.astype(np.float32), 48000
out, count = {}, {}
for L in lines:
    who = L["who"]; v = cfg["voices"].get(who, {"voice": "am_adam"})
    speed = L.get("speed", v.get("speed", 1.0)); p = L.get("pitch", v.get("pitch", 1.12))
    if L.get("crowd"): a, sr = crowd_line(L); p = 1.0
    elif "notes" in L: a, sr = sing(L, cfg, who); p = 1.0
    else:
        # EP42 voices upgrade: languages + fake accents. "lang": fr|es|it|ja|pt|hi|zh picks the phonemizer, "voice" overrides the speaker's voice.
        # Real French text + "lang":"fr" = real French; ENGLISH text + "lang":"fr" = an English line read with French phonemes (a fake French accent).
        LANGS = {"fr": "fr-fr", "es": "es", "it": "it", "ja": "ja", "pt": "pt-br", "hi": "hi", "zh": "cmn", "us": "en-us", "gb": "en-gb"}
        # EP48: "stammer": n repeats the first sound of the first n words ("home" -> "h... h-home"), read as a nervous stutter
        if L.get("stammer"):
            ws = L["text"].split(" "); n = int(L["stammer"]) if not isinstance(L["stammer"], bool) else 1
            for j in range(min(n, len(ws))):
                w0 = ws[j]; c0 = w0[0]; ws[j] = f"{c0}... {c0}-{w0}" if c0.isalpha() else w0
            L = {**L, "text": " ".join(ws)}
        # EP86 voices upgrade: "stuffy" 0..1 = a HEAD COLD. The text is read through a blocked nose: nasals turn into their oral twins
        # (m -> b, n -> d: "my nose" -> "by dose"), the voice gets the nasal-murmur EQ (boost ~300 Hz, dip 1 kHz, dull top), a hoarse
        # rasp, a wet sniff before the line and a short sniffle after it. "said" keeps the original text for captions (voLines().said).
        if L.get("stuffy"):
            import re as _re
            L = {**L, "said": L["text"], "text": _re.sub(r"[mnMN]", lambda m_: {"m": "b", "n": "d", "M": "B", "N": "D"}[m_.group(0)], L["text"])}
        vv = L.get("voice", v["voice"]); lg = LANGS.get(L.get("lang", ""), "en-gb" if vv.startswith("b") else "en-us")
        a, sr = k.create(L["text"], voice=vv, speed=speed, lang=lg)
    sf.write("vo_raw.wav", a, sr)
    n_ = count.get(who, 0); count[who] = n_ + 1
    name = f"{cfg.get('prefix', 'vo')}_{who}" + (f"_{n_}" if n_ else "") + ".wav"
    chain = [f"asetrate={sr}*{p}", "aresample=48000", f"atempo={1/p:.4f}",
             "silenceremove=start_periods=1:start_threshold=-45dB", "areverse", "silenceremove=start_periods=1:start_threshold=-45dB", "areverse"]
    fxc = [FX[f] for f in L.get("fx", "").split("+") if f]
    # EP39 voices upgrade: voice morphs. "morph": helium (chipmunk, formants up), giant (deep, formants down),
    # robot (phase-zeroed FFT buzz), and "glide": [r0, r1] = tape-speed ramp over the line (deflating helium, slowing down)
    MORPH = {"helium": "rubberband=pitch=1.75:formant=shifted,highpass=f=220,volume=1.2",
             "giant": "rubberband=pitch=0.58:formant=shifted,lowpass=f=3800,aecho=0.8:0.8:35:0.25,volume=1.4",
             "robot": "afftfilt=real='hypot(re,im)*sin(0)':imag='hypot(re,im)*cos(0)':win_size=512:overlap=0.75,aecho=0.8:0.7:9:0.3,highpass=f=150,volume=18,alimiter=limit=0.9"}
    if L.get("morph"): fxc.insert(0, MORPH[L["morph"]])
    if L.get("stuffy"): st_ = float(L["stuffy"]); fxc.insert(0, f"equalizer=f=300:t=q:w=1.2:g={7 * st_:.1f},equalizer=f=1000:t=q:w=1.0:g={-9 * st_:.1f},lowpass=f={int(4200 - 1600 * st_)},volume=1.6")
    rm = L.get("room", cfg.get("room"))
    if rm: fxc.append(ROOMS[rm])
    # EP65 voices upgrade: distance. "dist": metres from the listener (camera). Air absorbs the highs (lowpass falls with distance), the
    # direct sound drops (~1/(1+d/5)) while the room's late reflections grow (longer, wetter echo), so a far call sounds like it comes from
    # across a dark hall. "dist": 0 with fx "whisper" = right in your ear. Pair it with "pan" (-1 left .. 1 right, read by gen_audio.py).
    if L.get("dist"):
        d = float(L["dist"]); lp = max(1500, int(11000 / (1 + d / 4))); wet = min(0.55, 0.12 + 0.03 * d); dl = int(40 + 9 * d)
        fxc.append(f"lowpass=f={lp},volume={max(0.42, 1 / (1 + d / 5)):.3f},aecho=0.8:0.9:{dl}|{int(dl * 1.7)}|{int(dl * 2.6)}|{int(dl * 3.7)}:{wet:.2f}|{wet * 0.75:.2f}|{wet * 0.5:.2f}|{wet * 0.3:.2f},apad=pad_dur={0.2 + d * 0.03:.2f}")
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
    y, sr2 = sf.read(name)
    if L.get("glide"):  # variable-rate read: rate goes r0 -> r1 over the line (pitch and speed move together, like a tape)
        r0, r1 = L["glide"]; pos, outg = 0.0, []
        while pos < len(y) - 1: u = pos / len(y); outg.append(pos); pos += r0 + (r1 - r0) * u
        y = np.interp(np.array(outg), np.arange(len(y)), y).astype(np.float32); sf.write(name, y, sr2)
    if L.get("glitch"):  # EP61 voices upgrade: digital glitch. "glitch": 0..1 strength. 60 ms grains: some stutter (repeat 2-3x),
        # some are bit-crushed to 3-4 bits, some drop out, some jump up an octave; seeded by the text so a re-run sounds the same
        gs = float(L["glitch"]); rg = np.random.default_rng(__import__("zlib").crc32(L["text"].encode())); gl = int(0.06 * sr2); outz = []
        for i in range(0, len(y), gl):
            ch = y[i:i + gl].copy(); r = rg.random()
            if r < 0.22 * gs: outz += [ch] * int(rg.integers(2, 4))
            elif r < 0.34 * gs: q = float(2 ** int(rg.integers(2, 4))); outz.append(np.round(ch * q) / q)
            elif r < 0.42 * gs: outz.append(ch * 0.05)
            elif r < 0.5 * gs: outz.append(np.repeat(ch[::2], 1)[: len(ch)])
            else: outz.append(ch)
        y = np.concatenate(outz).astype(np.float32); sf.write(name, y, sr2)
    if L.get("doppler"):  # EP71 voices upgrade: DOPPLER pass-by. "doppler": {"v": speed m/s, "d": closest distance m, "at": 0..1 = when in
        # the line the speaker passes the listener}. The line is re-read at a varying rate (pitch + speed together, like a tape): higher while
        # coming closer, dropping as it flies away; loudness ~ (d/r)^0.9 and a lowpass on the far ends. Cartoon speed of sound (110 m/s) so the
        # bend is obvious. The speaker's motion in the scene must pass the camera at t0 + at * length.
        dp = L["doppler"]; vd = float(dp.get("v", 14)); dd = float(dp.get("d", 2.5)); at = float(dp.get("at", 0.5)); cs = 110.0
        n = len(y); tp = at * n / sr2; pos, outd, gain = 0.0, [], []
        while pos < n - 1:
            tt = pos / sr2; x = vd * (tt - tp); r = (x * x + dd * dd) ** 0.5; vr = -vd * x / r   # radial speed toward the listener
            outd.append(pos); gain.append(min(1.0, (dd / r) ** 0.9)); pos += 1.0 / (1.0 - vr / cs)
        y = np.interp(np.array(outd), np.arange(n), y) * np.maximum(0.12, np.array(gain))
        y = (y / max(1e-6, np.abs(y).max()) * 0.92).astype(np.float32); sf.write(name, y, sr2)
    if L.get("underwater"):  # EP68 voices upgrade: talking underwater (in a diving helmet / under the sea). "underwater": 0..1.
        # Muffled (lowpass falls to ~700 Hz), wobbling pitch (slow vibrato), a short tinny helmet echo, and BUBBLES: a burst of blub pops
        # (rising sine chirps 300-900 Hz, 25-60 ms) on loud syllables + a gurgle at the end; seeded by the text.
        uw = float(L["underwater"]); lp = int(2200 - 1500 * uw)
        sf.write("vo_uw.wav", y, sr2)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "vo_uw.wav", "-af", f"lowpass=f={lp},lowpass=f={lp},vibrato=f=4.5:d={0.18 + 0.25 * uw:.2f},aecho=0.8:0.6:23|37:0.35|0.2,volume=1.6,alimiter=limit=0.9", "-ar", str(sr2), "-ac", "1", "vo_uw2.wav"], check=True)
        y, _ = sf.read("vo_uw2.wav"); y = np.concatenate([y, np.zeros(int(0.35 * sr2))]).astype(np.float32)
        rg = np.random.default_rng(__import__("zlib").crc32(("uw" + L["text"]).encode())); fr_ = int(0.03 * sr2)
        lvl = np.array([np.sqrt(np.mean(y[i:i + fr_] ** 2)) for i in range(0, len(y), fr_)]); thr = np.percentile(lvl, 70)
        def blub(at, f0, dur, amp):
            nb = int(dur * sr2); tt = np.arange(nb) / sr2; f = f0 * (1 + 2.2 * tt / dur); ph = 2 * np.pi * np.cumsum(f) / sr2
            w = np.sin(ph) * np.sin(np.pi * tt / dur) ** 2 * amp; e = min(len(y), at + nb); y[at:e] += w[: e - at].astype(np.float32)
        pk = float(np.max(np.abs(y))) or 1
        for kk_, l_ in enumerate(lvl):
            if l_ > thr and rg.random() < 0.35 * uw: blub(kk_ * fr_ + int(rg.integers(0, fr_)), rg.uniform(300, 900), rg.uniform(0.025, 0.06), pk * rg.uniform(0.15, 0.3))
        end = len(y) - int(0.33 * sr2)
        for j in range(int(4 + 5 * uw)): blub(end + int(j * 0.035 * sr2 + rg.integers(0, int(0.02 * sr2))), rg.uniform(250, 700), rg.uniform(0.03, 0.05), pk * rg.uniform(0.12, 0.25))
        y = (y / max(1e-6, np.abs(y).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    if L.get("gramophone"):  # EP77 voices upgrade: an OLD RECORD (1920s gramophone). "gramophone": 0..1 = age. Narrow horn band (~350-3200 Hz),
        # a soft tube saturation, wow (0.55 Hz) + flutter (7 Hz) pitch wobble from a variable-rate read, surface hiss, crackle (random clicks)
        # and a slow "thump" of the record going round (0.6 Hz), plus a short lead-in of needle noise before the voice starts. Seeded by the text.
        ag = float(L["gramophone"]); rg = np.random.default_rng(__import__("zlib").crc32(("gr" + L["text"]).encode()))
        n0 = len(y); tt_ = np.arange(n0) / sr2; rate = 1.0 + 0.012 * ag * np.sin(2 * np.pi * 0.55 * tt_) + 0.004 * ag * np.sin(2 * np.pi * 7.0 * tt_)
        pos = np.cumsum(rate) - rate[0]; pos = pos[pos < n0 - 1]; y = np.interp(pos, np.arange(n0), y).astype(np.float32)
        sf.write("vo_gr.wav", y, sr2)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "vo_gr.wav", "-af", f"highpass=f={int(250 + 150 * ag)},highpass=f={int(250 + 150 * ag)},lowpass=f={int(4200 - 1200 * ag)},lowpass=f={int(4200 - 1200 * ag)},acompressor=threshold=-22dB:ratio=4,volume=2.2,aecho=0.8:0.5:12:0.2", "-ar", str(sr2), "-ac", "1", "vo_gr2.wav"], check=True)
        y, _ = sf.read("vo_gr2.wav"); y = np.tanh(y * (1.5 + 1.5 * ag)) / np.tanh(1.5 + 1.5 * ag)
        lead = int(0.45 * sr2); y = np.concatenate([np.zeros(lead), y, np.zeros(int(0.3 * sr2))]); n1 = len(y); pk = float(np.max(np.abs(y))) or 1
        hiss = rg.normal(0, 1, n1); hs = np.zeros(n1); acc = 0.0
        for j in range(n1): acc += 0.35 * (hiss[j] - acc); hs[j] = acc
        y = y + hs * pk * 0.05 * ag * (0.8 + 0.2 * np.sin(2 * np.pi * 0.6 * np.arange(n1) / sr2))
        for _ in range(int((10 + 30 * ag) * n1 / sr2)):
            at = int(rg.integers(0, n1 - 200)); ln = int(rg.integers(8, 60)); y[at:at + ln] += pk * rg.uniform(0.15, 0.6) * ag * rg.choice([-1, 1]) * np.exp(-np.arange(ln) / (ln / 4))
        y = (y / max(1e-6, np.abs(y).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    if L.get("breath"):  # EP80 voices upgrade: OUT OF BREATH. "breath": 0..1 = how tired. Every pause inside the line (TTS pauses on "..." and
        # commas, >= 0.1 s) gets a pant inserted (a sharp exhale + a quick rising inhale, band-limited noise), the line starts with an inhale and
        # ends with a long exhale; the voice gets breathy (high-band noise that follows the voice envelope) and a slight 5.5 Hz tremor.
        bb = float(L["breath"]); rg = np.random.default_rng(__import__("zlib").crc32(("br" + L["text"]).encode()))
        def bpn(n, lo, hi):   # band-limited noise via FFT masking
            X = np.fft.rfft(rg.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / sr2); X *= np.clip((f - lo * 0.8) / (lo * 0.4), 0, 1) * np.clip((hi * 1.2 - f) / (hi * 0.4), 0, 1)
            z = np.fft.irfft(X, n); return z / max(1e-9, np.abs(z).max())
        pk = float(np.abs(y).max()) or 1.0
        def pant(scale=1.0):
            ne = int((0.16 + 0.06 * bb) * sr2 * scale); ni = int((0.13 + 0.05 * bb) * sr2 * scale); gp = int(0.04 * sr2)
            ex = bpn(ne, 500, 2600) * np.exp(-np.linspace(0, 4.5, ne)) * np.clip(np.linspace(0, 12, ne), 0, 1)
            inh = bpn(ni, 1400, 5200) * np.sin(np.linspace(0, np.pi, ni)) ** 1.5
            return np.concatenate([ex * 0.65, np.zeros(gp), inh * 0.45, np.zeros(gp)]) * pk * (0.55 + 0.45 * bb)
        fr = int(0.01 * sr2); nfr = len(y) // fr; rms = np.array([np.sqrt(np.mean(y[i * fr:(i + 1) * fr] ** 2)) for i in range(nfr)]); thr = 0.06 * rms.max()
        loud = np.where(rms > thr)[0]; first, last = (loud[0], loud[-1]) if len(loud) else (0, nfr - 1)
        cuts = []; i = first
        while i < last:
            if rms[i] <= thr:
                j = i
                while j < last and rms[j] <= thr: j += 1
                if j - i >= 8: cuts.append(((i + j) // 2) * fr)
                i = j
            else: i += 1
        parts = [pant(0.9), np.zeros(int(0.05 * sr2))]; prev = 0
        for c in cuts: parts += [y[prev:c], pant(1.0 + 0.3 * rg.random())]; prev = c
        parts += [y[prev:], pant(1.3)[: int(0.3 * sr2)] * 1.2]
        y = np.concatenate(parts).astype(np.float64)
        # breathiness + tremor
        env_ = np.convolve(np.abs(y), np.ones(int(0.02 * sr2)) / int(0.02 * sr2), mode="same")
        y = y * (1 + 0.12 * bb * np.sin(2 * np.pi * 5.5 * np.arange(len(y)) / sr2)) + bpn(len(y), 2000, 7000) * env_ * 0.9 * bb
        y = (y / max(1e-6, np.abs(y).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    if L.get("whisper"):  # EP83 voices upgrade: WHISPER. "whisper": 0..1. STFT (1024/256, hann): each frame's magnitude is smoothed over
        # ~20 bins so the harmonics (the pitch) disappear and only the vocal-tract envelope stays, then re-synthesized with random phase =
        # unvoiced breath shaped like the words. Lows below ~350 Hz are cut, 2-6 kHz air lifted; w mixes it with the dry voice (w 1 = pure whisper).
        ww = float(L["whisper"]); rg = np.random.default_rng(__import__("zlib").crc32(("wh" + L["text"]).encode()))
        N, H = 1024, 256; win = np.hanning(N); pad = np.concatenate([np.zeros(N), y.astype(np.float64), np.zeros(N)]); nf = (len(pad) - N) // H
        f = np.fft.rfftfreq(N, 1 / sr2); tilt = np.clip((f - 250) / 300, 0, 1) * (1 + 0.8 * np.exp(-((f - 4000) / 2200) ** 2)) * np.clip((9000 - f) / 2000, 0, 1)
        ker = np.ones(21) / 21; outw = np.zeros(len(pad)); norm = np.zeros(len(pad))
        for i in range(nf):
            fr_ = pad[i * H:i * H + N] * win; M = np.abs(np.fft.rfft(fr_)); Me = np.sqrt(np.convolve(M ** 2, ker, mode="same")) * tilt
            z = np.fft.irfft(Me * np.exp(1j * rg.uniform(0, 2 * np.pi, len(Me))), N) * win; outw[i * H:i * H + N] += z; norm[i * H:i * H + N] += win ** 2
        wh = (outw / np.maximum(norm, 1e-3))[N:N + len(y)]
        wh = wh / max(1e-9, np.abs(wh).max()) * float(np.abs(y).max())
        y = (1 - ww) * 0.6 * y + ww * wh * 1.1
        y = (y / max(1e-6, np.abs(y).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    if L.get("stuffy"):  # EP86: sniff before, sniffle after, hoarse rasp following the voice envelope
        st_ = float(L["stuffy"]); rg = np.random.default_rng(__import__("zlib").crc32(("st" + L["text"]).encode()))
        def bpn2(n, lo, hi):
            X = np.fft.rfft(rg.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / sr2); X *= np.clip((f - lo * 0.8) / (lo * 0.4), 0, 1) * np.clip((hi * 1.2 - f) / (hi * 0.4), 0, 1)
            z = np.fft.irfft(X, n); return z / max(1e-9, np.abs(z).max())
        pk = float(np.abs(y).max()) or 1.0
        def sniff(d, a):
            n = int(d * sr2); e = np.sin(np.linspace(0, np.pi, n)) ** 0.6 * np.linspace(0.6, 1.0, n); return bpn2(n, 1800, 6500) * e * a * pk
        env_ = np.convolve(np.abs(y), np.ones(int(0.015 * sr2)) / int(0.015 * sr2), mode="same")
        y = y + bpn2(len(y), 150, 900) * env_ * 0.8 * st_
        y = np.concatenate([sniff(0.32, 0.55 * st_), np.zeros(int(0.06 * sr2)), y, np.zeros(int(0.08 * sr2)), sniff(0.14, 0.35 * st_), np.zeros(int(0.04 * sr2)), sniff(0.18, 0.4 * st_)])
        y = (y / max(1e-6, np.abs(y).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    if L.get("autotune"):  # EP92 voices upgrade: AUTOTUNE. "autotune": {"key": "C", "scale": "major"|"minor"|"pent", "amt": 0..1, "dbl": 0..1}
        # or just 1. f0 is tracked every 10 ms (autocorrelation of the 900 Hz-lowpassed signal, 70-520 Hz, voiced when the normalised
        # peak > 0.45), median-smoothed, and each voiced frame is snapped to the nearest note of the scale, with no glide between notes,
        # so the voice jumps in hard steps: the robotic pop-chart effect. dbl adds a detuned doubled track for a "produced" sheen.
        at_ = L["autotune"] if isinstance(L["autotune"], dict) else {}; amt_a = float(at_.get("amt", 1.0)); dbl_a = float(at_.get("dbl", 0.5))
        keys_a = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
        sc_a = {"major": [0, 2, 4, 5, 7, 9, 11], "minor": [0, 2, 3, 5, 7, 8, 10], "pent": [0, 2, 4, 7, 9]}[at_.get("scale", "major")]; k0 = keys_a.get(at_.get("key", "C"), 0)
        allowed_a = np.array([m for m in range(24, 100) if (m - k0) % 12 in sc_a])
        yy_a = np.asarray(y, dtype=np.float64); X_a = np.fft.rfft(yy_a); f_a = np.fft.rfftfreq(len(yy_a), 1 / sr2); X_a[f_a > 900] = 0; lp_a = np.fft.irfft(X_a, len(yy_a))
        hop_a = int(0.01 * sr2); win_a = int(0.04 * sr2); lo_a, hi_a = int(sr2 / 520), int(sr2 / 70); f0s_a = []; rmsA_a = []
        for i_a in range(0, len(yy_a) - win_a, hop_a):
            fr_ = lp_a[i_a:i_a + win_a] * np.hanning(win_a); rmsA_a.append(np.sqrt(np.mean(yy_a[i_a:i_a + win_a] ** 2)))
            ac_a = np.correlate(fr_, fr_, "full")[win_a - 1:]; 
            if ac_a[0] <= 1e-9: f0s_a.append(0); continue
            seg_ = ac_a[lo_a:hi_a] / ac_a[0]; j_a = int(np.argmax(seg_)); f0s_a.append(sr2 / (lo_a + j_a) if seg_[j_a] > 0.45 else 0)
        rmsA_a = np.array(rmsA_a); f0s_a = np.array(f0s_a); f0s_a[rmsA_a < 0.05 * (rmsA_a.max() or 1)] = 0
        f0m_a = f0s_a.copy()
        for i_a in range(1, len(f0s_a) - 1):
            w3_a = [v for v in f0s_a[i_a - 1:i_a + 2] if v > 0]
            f0m_a[i_a] = float(np.median(w3_a)) if len(w3_a) >= 2 else 0
        # rubberband smooths per-frame ratio changes away, so the tuned voice is rebuilt with a vocoder instead: a band-limited saw that
        # sits exactly on the snapped note (hard steps between notes) is shaped frame by frame with the voice's cepstrally smoothed
        # spectral envelope, then mixed over the original by the voiced mask (consonants stay natural).
        N_a = 2048; H_a = N_a // 8; wn_a = np.hanning(N_a); nfr_a = 1 + max(0, (len(yy_a) - N_a) // H_a)
        tf_a = np.arange(len(f0m_a)) * hop_a / sr2; tgt_f = np.zeros(len(f0m_a))
        lastf_a = 0
        for i_a, f0_a in enumerate(f0m_a):
            if f0_a > 0: mi_a = 69 + 12 * np.log2(f0_a / 440); lastf_a = 440 * 2 ** ((allowed_a[np.argmin(np.abs(allowed_a - mi_a))] - 69) / 12); tgt_f[i_a] = lastf_a
        vm_a = (f0m_a > 0).astype(float); vm_a = np.convolve(vm_a, np.ones(5) / 5, "same")
        fs_ = np.interp(np.arange(len(yy_a)) / sr2, tf_a, tgt_f); fs_ = np.where(fs_ > 0, fs_, (lastf_a or 150))
        ph_a = np.cumsum(2 * np.pi * fs_ / sr2); car_a = np.zeros(len(yy_a))
        for k_a in range(1, 40): car_a += np.where(k_a * fs_ < 0.45 * sr2, np.sin(k_a * ph_a) / k_a, 0)
        ob_ = np.zeros(len(yy_a) + N_a); nrm_a = np.zeros(len(yy_a) + N_a); lif_a = int(sr2 / 600)
        def senv_(x):
            m = np.abs(np.fft.rfft(x)) + 1e-9; c = np.fft.irfft(np.log(m)); c[lif_a:-lif_a] = 0; return np.exp(np.fft.rfft(c).real)
        for fi_a in range(nfr_a):
            i_a = fi_a * H_a; V_a = np.fft.rfft(yy_a[i_a:i_a + N_a] * wn_a); C_a = np.fft.rfft(car_a[i_a:i_a + N_a] * wn_a)
            Y_a = C_a / senv_(car_a[i_a:i_a + N_a] * wn_a) * senv_(yy_a[i_a:i_a + N_a] * wn_a)
            ob_[i_a:i_a + N_a] += np.fft.irfft(Y_a) * wn_a; nrm_a[i_a:i_a + N_a] += wn_a ** 2
        voc_a = ob_[:len(yy_a)] / np.maximum(nrm_a[:len(yy_a)], 1e-3); vmask_a = np.interp(np.arange(len(yy_a)) / sr2, tf_a, vm_a) * amt_a
        voc_a *= np.sqrt(np.mean(yy_a ** 2)) / max(1e-9, np.sqrt(np.mean(voc_a[vmask_a > 0.5] ** 2)) if (vmask_a > 0.5).any() else 1)
        y2 = vmask_a * voc_a + (1 - vmask_a) * yy_a + 0.25 * vmask_a * yy_a
        if dbl_a > 0:   # doubled track: the tuned voice delayed 14 ms and detuned +8 cents by resampling, mixed under
            d_a = int(0.014 * sr2); idx_a = np.arange(len(y2)) * 2 ** (8 / 1200); dt_a = np.interp(idx_a, np.arange(len(y2)), y2, right=0)
            y2 = y2 + 0.45 * dbl_a * np.concatenate([np.zeros(d_a), dt_a[:-d_a]])
        y = (y2 / max(1e-6, np.abs(y2).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    hic_t = []
    if L.get("hiccup"):  # EP89 voices upgrade: HICCUPS. "hiccup": n = how many hiccups break the line. Word gaps are found from the RMS
        # envelope (as in "breath"); n of them (spread evenly, plus one right before the first word when n >= 3) get a synthesized hiccup:
        # a tiny sharp inhale, then a 110 ms voiced "hic" (glottal pulse train gliding 540 -> 300 Hz through F1 ~450 / F2 ~2300 Hz formants,
        # 4 ms attack, fast exponential decay) closed by a soft "k" click. The word after each hiccup jumps up in pitch for 0.25 s. The
        # hiccup times go to the JSON ("hic": [s after t0]) so the page can jerk the character's body on each one.
        nh = int(L["hiccup"]); rg = np.random.default_rng(__import__("zlib").crc32(("hic" + L["text"]).encode())); pk = float(np.max(np.abs(y))) or 1
        def bpn3(n, lo, hi):
            X = np.fft.rfft(rg.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / sr2); X *= np.clip((f - lo * 0.8) / (lo * 0.4), 0, 1) * np.clip((hi * 1.2 - f) / (hi * 0.4), 0, 1)
            z = np.fft.irfft(X, n); return z / max(1e-9, np.abs(z).max())
        def hic():
            ni = int(0.05 * sr2); inh = bpn3(ni, 1500, 5000) * np.linspace(0, 1, ni) ** 2 * 0.18
            nv = int(0.11 * sr2); tt = np.arange(nv) / sr2; f0 = 300 + 240 * np.exp(-tt / 0.03); ph = 2 * np.pi * np.cumsum(f0) / sr2
            src = sum(np.sin(k * ph) / k for k in range(1, 14))
            X = np.fft.rfft(src); f = np.fft.rfftfreq(nv, 1 / sr2); X *= 0.15 + np.exp(-((f - 450) / 160) ** 2) + 0.7 * np.exp(-((f - 2300) / 380) ** 2) + 0.3 * np.exp(-((f - 3200) / 400) ** 2)
            v_ = np.fft.irfft(X, nv); v_ /= max(1e-9, np.abs(v_).max()); env_ = np.minimum(1, tt / 0.004) * np.exp(-tt / 0.045); v_ *= env_ * 0.95; v_[-int(0.004 * sr2):] *= np.linspace(1, 0, int(0.004 * sr2))
            nk = int(0.018 * sr2); k_ = bpn3(nk, 1800, 4200) * np.exp(-np.arange(nk) / (0.004 * sr2)) * 0.25
            return np.concatenate([inh, np.zeros(int(0.012 * sr2)), v_, k_]) * pk
        fr = int(0.01 * sr2); nfr = len(y) // fr; rms = np.array([np.sqrt(np.mean(y[i * fr:(i + 1) * fr] ** 2)) for i in range(nfr)]); thr = 0.1 * rms.max()
        loud = np.where(rms > thr)[0]; first, last = (loud[0], loud[-1]) if len(loud) else (0, nfr - 1)
        gaps = []; i = first
        while i < last:
            if rms[i] <= thr:
                j = i
                while j < last and rms[j] <= thr: j += 1
                if j - i >= 3: gaps.append(((i + j) // 2) * fr)
                i = j
            else: i += 1
        if len(gaps) < nh:   # TTS words often run together: fall back to the deepest RMS dips between words
            sm_ = np.convolve(rms, np.ones(5) / 5, mode="same"); cand = [i for i in range(first + 15, last - 15) if sm_[i] == sm_[max(0, i - 12):i + 13].min()]
            cand.sort(key=lambda i: sm_[i]); gaps = sorted(set(gaps + [i * fr for i in cand[: nh * 2]]))
        picks = []
        if nh >= 3: picks.append(max(0, first * fr - int(0.03 * sr2)))
        k_left = nh - len(picks)
        if gaps and k_left > 0: idx = np.linspace(0, len(gaps) - 1, min(k_left, len(gaps))).round().astype(int); picks += [gaps[j] for j in sorted(set(idx))]
        picks = sorted(set(picks)); parts = []; prev = 0; tot = 0
        def bump(seg_):   # the word after a hiccup comes out higher: +4 semitones fading over 0.25 s (resample-based)
            nb = min(len(seg_), int(0.25 * sr2));
            if nb < 32: return seg_
            r = 1 + 0.26 * np.linspace(1, 0, nb); pos = np.cumsum(r); pos = pos[pos < len(seg_) - 1]
            head = np.interp(pos, np.arange(len(seg_)), seg_); return np.concatenate([head, seg_[int(pos[-1]) + 1:]]) if len(pos) else seg_
        fd = int(0.006 * sr2)
        def fade(seg_, a_in=True, a_out=True):
            seg_ = np.array(seg_, dtype=np.float64)
            if len(seg_) > 2 * fd:
                if a_in: seg_[:fd] *= np.linspace(0, 1, fd)
                if a_out: seg_[-fd:] *= np.linspace(1, 0, fd)
            return seg_
        for c in picks:
            parts.append(fade(y[prev:c] if not parts else bump(y[prev:c]), a_in=bool(parts))); tot += len(parts[-1])
            h_ = hic(); hic_t.append(round((tot + int(0.062 * sr2)) / sr2, 3)); parts += [h_, np.zeros(int(0.07 * sr2))]; tot += len(h_) + int(0.07 * sr2); prev = c
        parts.append(fade(bump(y[prev:]), a_out=False) if picks else y[prev:]); y = np.concatenate(parts).astype(np.float64)
        y = (y / max(1e-6, np.abs(y).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    if L.get("shiver"):  # EP95 voices upgrade: SHIVER (freezing cold). "shiver": 0..1. (1) the first syllable stutters: the 90 ms after the
        # line's onset is played 2 (amt > 0.6: 3) extra times with 45 ms gaps ("I-i-i-it's"); (2) jaw chatter: amplitude tremolo at ~12 Hz
        # with a jittered rate plus a 9 Hz pitch wobble (variable-rate resampling); (3) teeth clicks: in every pause > 120 ms a burst of
        # 2 ms band-passed clicks at ~17 Hz; (4) a lip-trill "brrr" (110 Hz buzz with 26 Hz flutter) after the last word.
        sv_a = float(L["shiver"]); yv = np.asarray(y, dtype=np.float64); rg_s = np.random.default_rng(__import__("zlib").crc32(("shv" + L["text"]).encode()))
        def bp_s(n, lo, hi):
            X = np.fft.rfft(rg_s.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / sr2); X[(f < lo) | (f > hi)] = 0; z = np.fft.irfft(X, n); return z / max(1e-9, np.abs(z).max())
        frs = int(0.01 * sr2); rm_s = np.array([np.sqrt(np.mean(yv[i:i + frs] ** 2)) for i in range(0, len(yv) - frs, frs)]); th_s = 0.12 * (rm_s.max() or 1)
        on_s = int(np.argmax(rm_s > th_s)) * frs; sl = int(0.09 * sr2); seg_s = yv[on_s:on_s + sl].copy(); fd = int(0.008 * sr2)
        seg_s[:fd] *= np.linspace(0, 1, fd); seg_s[-fd:] *= np.linspace(1, 0, fd)
        rep = 3 if sv_a > 0.6 else 2; gap = np.zeros(int(0.045 * sr2))
        yv = np.concatenate([yv[:on_s]] + [np.concatenate([seg_s * (0.8 + 0.2 * k / rep), gap]) for k in range(rep)] + [yv[on_s:]])
        n_s = len(yv); tt_s = np.arange(n_s) / sr2
        rate = 12 + 1.5 * np.sin(2 * np.pi * 0.7 * tt_s); ph_s = 2 * np.pi * np.cumsum(rate) / sr2
        yv *= 1 - 0.42 * sv_a * (0.5 + 0.5 * np.sin(ph_s))
        pos_s = np.cumsum(1 + 0.035 * sv_a * np.sin(2 * np.pi * 9 * tt_s)); pos_s = pos_s[pos_s < n_s - 1]; yv = np.interp(pos_s, np.arange(n_s), yv)
        rm2 = np.array([np.sqrt(np.mean(yv[i:i + frs] ** 2)) for i in range(0, len(yv) - frs, frs)]); quiet = rm2 < 0.08 * (rm2.max() or 1)
        pk_s = float(np.abs(yv).max()) or 1; i = 0
        while i < len(quiet):
            if quiet[i]:
                j = i
                while j < len(quiet) and quiet[j]: j += 1
                if j - i >= 12 and i > 0:
                    for c0 in range(i * frs + int(0.02 * sr2), min(j * frs, i * frs + int(0.26 * sr2)), int(sr2 / 17)):
                        nk = int(0.002 * sr2); ck = bp_s(nk * 3, 1800, 5200)[:nk] * np.exp(-np.arange(nk) / (0.0006 * sr2)) * 0.22 * sv_a * pk_s
                        if c0 + nk < len(yv): yv[c0:c0 + nk] += ck
                i = j
            else: i += 1
        nb = int(0.38 * sr2); tb = np.arange(nb) / sr2; pb = 2 * np.pi * np.cumsum(110 + 6 * np.sin(2 * np.pi * 5 * tb)) / sr2
        brr = sum(np.sin(k * pb) / k for k in range(1, 9)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 26 * tb))) * np.minimum(1, tb / 0.03) * np.exp(-tb / 0.22)
        X = np.fft.rfft(brr); f = np.fft.rfftfreq(nb, 1 / sr2); X *= np.exp(-((f - 300) / 260) ** 2) + 0.3 * np.exp(-((f - 1100) / 300) ** 2); brr = np.fft.irfft(X, nb); brr /= max(1e-9, np.abs(brr).max())
        lw = len(yv) - 1
        while lw > 0 and abs(yv[lw]) < 0.05 * pk_s: lw -= 1
        yv = np.concatenate([yv[:lw + int(0.06 * sr2)], np.zeros(int(0.05 * sr2)), brr * 0.45 * sv_a * pk_s, np.zeros(int(0.1 * sr2))])
        y = (yv / max(1e-6, np.abs(yv).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    nd = len(y); echo_t = []; ny = None
    if L.get("mouthful"):  # EP98 voices upgrade: MOUTHFUL (talking with the mouth full of cake). "mouthful": 0..1. (1) the jaw chews at
        # ~3.3 Hz (jittered): a chew envelope c(t) crossfades the voice between a muffled version (lowpass 2.6 kHz -> 1.7 kHz with amt, the
        # highs and the "s/t" consonants gone, +7 dB "mmf" boost at 260 Hz) and an almost closed-mouth hum (lowpass 420 Hz) when the jaw shuts;
        # (2) wet chewing squelches in every pause > 140 ms (12-30 ms band-passed noise bursts 500-2500 Hz, rhythmic at the chew rate, plus a
        # low lip smack); (3) a GULP after the last word: a throat thump (falling sine 260 -> 90 Hz, 140 ms) under a short squelch.
        mf_a = float(L["mouthful"]); yv = np.asarray(y, dtype=np.float64); rg_m = np.random.default_rng(__import__("zlib").crc32(("mf" + L["text"]).encode()))
        def fft_lp(x, fc, lo=0.0, boost=None):
            X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / sr2); g = 1 / (1 + (f / fc) ** 6); g[f < lo] = 0
            if boost: g = g * (1 + (10 ** (boost[1] / 20) - 1) * np.exp(-((f - boost[0]) / (0.6 * boost[0])) ** 2))
            return np.fft.irfft(X * g, len(x))
        muf = fft_lp(yv, 2600 - 900 * mf_a, 60, (260, 7)); hum = fft_lp(yv, 420, 60, (220, 6)) * 1.5
        tt_m = np.arange(len(yv)) / sr2; rate = 3.3 * (1 + 0.12 * np.sin(2 * np.pi * 0.7 * tt_m + rg_m.uniform(0, 6)))
        ph_m = 2 * np.pi * np.cumsum(rate) / sr2; c_m = (0.5 + 0.5 * np.sin(ph_m)) ** 2 * (0.35 + 0.55 * mf_a)   # 0 open .. ~0.9 jaw shut
        yv = muf * (1 - c_m) + hum * c_m
        fr_ = int(0.02 * sr2); lv = np.array([np.sqrt(np.mean(yv[i:i + fr_] ** 2)) for i in range(0, len(yv), fr_)]); pk = float(lv.max()) or 1
        quiet = lv < 0.08 * pk; pk_amp = float(np.abs(yv).max()) or 1
        def bp_m(n, lo, hi):
            X = np.fft.rfft(rg_m.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / sr2); X[(f < lo) | (f > hi)] = 0; z = np.fft.irfft(X, n); return z / max(1e-9, np.abs(z).max())
        def squelch(at, amp):
            n = int(rg_m.uniform(0.012, 0.03) * sr2); e_ = np.exp(-np.arange(n) / (0.3 * n)) * np.sin(np.pi * np.minimum(1, np.arange(n) / (0.15 * n)) / 2)
            w = bp_m(n, rg_m.uniform(500, 900), rg_m.uniform(1600, 2500)) * e_ * amp; e2 = min(len(out_m), at + n); out_m[at:e2] += w[: e2 - at]
            ns = int(0.012 * sr2); sm = np.sin(2 * np.pi * 140 * np.arange(ns) / sr2) * np.exp(-np.arange(ns) / (0.25 * ns)) * amp * 0.5; e3 = min(len(out_m), at + ns); out_m[at:e3] += sm[: e3 - at]
        out_m = np.concatenate([yv, np.zeros(int(0.45 * sr2))])
        i = 0; per = int(sr2 / 3.3)
        while i < len(quiet):   # pauses > 140 ms get chewing
            if quiet[i]:
                j = i
                while j < len(quiet) and quiet[j]: j += 1
                if (j - i) * fr_ > 0.14 * sr2 and j < len(quiet):
                    for at in range(i * fr_ + int(0.03 * sr2), j * fr_ - int(0.03 * sr2), per): squelch(at + int(rg_m.integers(0, int(0.02 * sr2))), pk_amp * rg_m.uniform(0.25, 0.45) * mf_a)
                i = j
            else: i += 1
        ee = len(yv) + int(0.08 * sr2)
        for k_ in range(2): squelch(ee + int(k_ * 0.09 * sr2), pk_amp * 0.4 * mf_a)
        ng = int(0.14 * sr2); tg = np.arange(ng) / sr2; fg = 260 * np.exp(-tg / 0.08) + 90; gp = np.sin(2 * np.pi * np.cumsum(fg) / sr2) * np.sin(np.pi * tg / 0.14) ** 2 * pk_amp * 0.8 * mf_a
        g0 = ee + int(0.2 * sr2); g1 = min(len(out_m), g0 + ng); out_m[g0:g1] += gp[: g1 - g0]
        y = (out_m / max(1e-6, np.abs(out_m).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2); ny = len(yv)
    if L.get("canyon"):  # EP74 voices upgrade: CANYON ECHO. "canyon": {"n": 3, "gap": 0.6, "tail": 0.6, "decay": 0.55, "lp": 0.35}.
        # The last `tail` seconds (the last word) come back n times from across the canyon, `gap` s apart: each repeat is quieter (decay^i),
        # duller (one-pole lowpass gets heavier), a bit wider in time (smeared with a short diffuse echo) and slightly lower, like the sound
        # bouncing off a far rock wall. The mouth envelope stays on the dry part only, and the echo times go to the JSON ("echo": [[dt, gain]])
        # so the page can draw the repeating word drifting away.
        cy = L["canyon"]; ne = int(cy.get("n", 3)); gap = float(cy.get("gap", 0.6)); tail = float(cy.get("tail", 0.6)); dec = float(cy.get("decay", 0.55)); lpk = float(cy.get("lp", 0.35))
        loud = np.nonzero(np.abs(y) > 0.06 * np.abs(y).max())[0]; ee = int(loud[-1]) + int(0.04 * sr2) if len(loud) else nd; ee = min(nd, ee)
        tl = y[max(0, ee - int(tail * sr2)):ee].astype(np.float64); fade = np.ones(len(tl)); fl = min(len(tl), int(0.02 * sr2)); fade[:fl] = np.linspace(0, 1, fl); tl = tl * fade
        tot = max(nd, ee + int((ne * gap + 0.4) * sr2)); yy = np.zeros(tot + len(tl)); yy[:nd] = y
        for i in range(1, ne + 1):
            a_ = min(0.95, lpk + 0.18 * i); e_ = np.zeros(len(tl)); acc = 0.0
            for j in range(len(tl)): acc = acc + (1 - a_) * (tl[j] - acc); e_[j] = acc
            rate = 1.0 - 0.025 * i; idx = np.arange(0, len(e_) - 1, rate); e_ = np.interp(idx, np.arange(len(e_)), e_)
            sm = np.zeros(len(e_) + int(0.09 * sr2)); sm[:len(e_)] += e_
            for dly, g_ in ((0.031, 0.35), (0.057, 0.25), (0.083, 0.15)): d_ = int(dly * sr2); sm[d_:d_ + len(e_)] += g_ * e_
            st = ee - len(tl) + int(i * gap * sr2); gn = dec ** i; yy[st:st + len(sm)] += gn * sm[: len(yy) - st]
            echo_t.append([round((ee - len(tl)) / sr2 + i * gap, 3), round(gn, 3)])
        y = (yy / max(1e-6, np.abs(yy).max()) * 0.92).astype(np.float32); sf.write(name, y, sr2); ny = min(len(y), ee + int(0.12 * sr2))
    yawn_t = []
    if L.get("yawn"):  # EP101 voices upgrade: YAWN (too tired to talk). "yawn": amt 0..1 or {"at": 0..1 where in the line, "amt": 0..1}.
        # (1) The line is cut at the word gap nearest "at" (the deepest RMS dip in a +-25 % window) and a synthesized yawn goes in: a quiet
        # breathy inhale (band noise 400-2500 Hz, 0.45 s) then a long voiced "aaa-ooh" (additive glottal source, 28 harmonics; f0 rises from
        # 1.3x to 1.7x the speaker's own pitch and sags to 0.75x; formants glide F1 780->480, F2 1250->850 Hz, i.e. "aah" closing to "ooh")
        # with breath noise mixed in and a jaw-shut "mm" at the end. (2) Sleepiness: the whole line is re-read at a rate that droops from 1.0
        # to 1 - 0.12*amt (slower and lower towards the end, like a tape running down). (3) The yawn's start/end go to the JSON ("yawn":
        # [t0, t1] in s after the line start) so the page can open the mouth wide, close the eyes and stretch the arms.
        yw = L["yawn"] if isinstance(L["yawn"], dict) else {"amt": float(L["yawn"])}; amt_y = float(yw.get("amt", 1.0)); at_y = float(yw.get("at", 0.5))
        rg_y = np.random.default_rng(__import__("zlib").crc32(("yawn" + L["text"]).encode())); yv = np.asarray(y, dtype=np.float64); pk_y = float(np.abs(yv).max()) or 1
        f0b = f0_of(yv.astype(np.float32), sr2) or 160.0
        fr = int(0.01 * sr2); rms = np.array([np.sqrt(np.mean(yv[i:i + fr] ** 2)) for i in range(0, len(yv) - fr, fr)]); sm_ = np.convolve(rms, np.ones(7) / 7, mode="same")
        c0 = int(at_y * len(rms)); lo_ = max(5, c0 - len(rms) // 4); hi_ = min(len(rms) - 5, c0 + len(rms) // 4)
        cut = (lo_ + int(np.argmin(sm_[lo_:hi_]))) * fr if hi_ > lo_ else len(yv)
        if at_y >= 0.98: cut = len(yv)
        if at_y <= 0.02: cut = 0
        def bpn_y(n, lo, hi):
            X = np.fft.rfft(rg_y.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / sr2); X[(f < lo) | (f > hi)] = 0; z = np.fft.irfft(X, n); return z / max(1e-9, np.abs(z).max())
        ni = int(0.45 * sr2); inh = bpn_y(ni, 400, 2500) * np.sin(np.pi * np.arange(ni) / ni) ** 1.5 * 0.12
        dv = 1.0 + 0.5 * amt_y; nv = int(dv * sr2); u = np.arange(nv) / nv
        f0c = f0b * (1.3 + 0.4 * np.sin(np.pi * np.minimum(1, u / 0.55)) - 0.55 * np.clip((u - 0.55) / 0.45, 0, 1) ** 1.3)
        f0c *= 1 + 0.012 * np.sin(2 * np.pi * 5.5 * np.arange(nv) / sr2)
        F1 = 780 - 300 * u; F2 = 1250 - 400 * u; F3 = 2600 - 200 * u
        ph = 2 * np.pi * np.cumsum(f0c) / sr2; vo_y = np.zeros(nv)
        for kh in range(1, 29):
            fk = kh * f0c; a = (np.exp(-((fk - F1) / 130) ** 2) + 0.6 * np.exp(-((fk - F2) / 170) ** 2) + 0.25 * np.exp(-((fk - F3) / 260) ** 2) + 0.05) / kh ** 0.6
            vo_y += a * np.sin(kh * ph) * (fk < 5000)
        env_y = np.minimum(1, u / 0.12) * (1 - np.clip((u - 0.8) / 0.2, 0, 1)) ** 1.5 * (0.75 + 0.25 * np.sin(np.pi * u))
        vo_y = vo_y / max(1e-9, np.abs(vo_y).max()) * env_y + bpn_y(nv, 300, 3000) * env_y * 0.1
        nm = int(0.25 * sr2); tm = np.arange(nm) / sr2; mm = np.sin(2 * np.pi * np.cumsum(np.full(nm, f0b * 0.8)) / sr2) * np.exp(-tm / 0.09) * 0.25   # "mm" as the jaw shuts
        X = np.fft.rfft(mm); f = np.fft.rfftfreq(nm, 1 / sr2); X[f > 600] = 0; mm = np.fft.irfft(X, nm)
        yawn_ = np.concatenate([inh, np.zeros(int(0.04 * sr2)), vo_y, mm]) * pk_y * (0.6 + 0.35 * amt_y)
        gap = np.zeros(int(0.12 * sr2)); fd = int(0.008 * sr2); a_ = yv[:cut].copy(); b_ = yv[cut:].copy()
        if len(a_) > fd: a_[-fd:] *= np.linspace(1, 0, fd)
        if len(b_) > fd: b_[:fd] *= np.linspace(0, 1, fd)
        pre = np.concatenate([a_, gap if len(a_) else np.zeros(0)]); yawn_t[:] = [len(pre) / sr2, (len(pre) + len(yawn_)) / sr2]
        yv = np.concatenate([pre, yawn_, gap if len(b_) else np.zeros(0), b_])
        r1 = 1 - 0.12 * amt_y; pos, outp = 0.0, []
        while pos < len(yv) - 1: outp.append(pos); pos += 1 + (r1 - 1) * pos / len(yv)
        outp = np.array(outp); yv = np.interp(outp, np.arange(len(yv)), yv)
        conv = lambda s_: float(np.searchsorted(outp, s_ * sr2)) / sr2; yawn_t[:] = [round(conv(yawn_t[0]), 3), round(conv(yawn_t[1]), 3)]
        y = (yv / max(1e-6, np.abs(yv).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    sneeze_t = []
    if L.get("sneeze"):  # EP107 voices upgrade: SNEEZE. "sneeze": amt 0..1 or {"at": 0..1 where in the line (1 = after it, 0 = before), "amt", "n": 2..4 build-ups}.
        # (1) The build-up: n rising "ah"s (additive voiced /a/, 28 harmonics, F1 800 / F2 1300 / F3 2600; f0 climbs 1.2x -> 2.0x of the
        # speaker's pitch, each longer and louder) separated by sharp inhales (band noise 600-3000 Hz with a rising centre).
        # (2) The "CHOO": a 25 ms broadband burst (1-7 kHz) on a fast attack, then a short voiced /u/ (F1 320 / F2 800) whose f0 drops from
        # 2.2x to 1.2x, a noisy exhale tail, and (3) a little sniff 0.3 s later. Cut point = the deepest word gap near "at".
        # (4) "sneeze": [build_start, choo_time] goes to the JSON so heads can tilt back during the build and snap forward on the choo.
        sz = L["sneeze"] if isinstance(L["sneeze"], dict) else {"amt": float(L["sneeze"])}; amt_s = float(sz.get("amt", 1.0)); at_s = float(sz.get("at", 1.0)); nb_s = int(sz.get("n", 3))
        rg_s = np.random.default_rng(__import__("zlib").crc32(("sneeze" + L["text"]).encode())); yv = np.asarray(y, dtype=np.float64); pk_s = float(np.abs(yv).max()) or 1
        f0b = f0_of(yv.astype(np.float32), sr2) or 160.0
        def bpn_s(n, lo, hi):
            X = np.fft.rfft(rg_s.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / sr2); X[(f < lo) | (f > hi)] = 0; z = np.fft.irfft(X, n); return z / max(1e-9, np.abs(z).max())
        def vow(f0a, f0z, dur, F, att=0.06):
            nv = int(dur * sr2); u = np.arange(nv) / nv; f0c = f0a + (f0z - f0a) * u; ph = 2 * np.pi * np.cumsum(f0c) / sr2; v = np.zeros(nv)
            for kh in range(1, 29):
                fk = kh * f0c; a = (np.exp(-((fk - F[0]) / 140) ** 2) + 0.6 * np.exp(-((fk - F[1]) / 180) ** 2) + 0.25 * np.exp(-((fk - F[2]) / 260) ** 2) + 0.04) / kh ** 0.6
                v += a * np.sin(kh * ph) * (fk < 6000)
            env_ = np.minimum(1, u / att) * (1 - u) ** 0.8; return v / max(1e-9, np.abs(v).max()) * env_
        parts = []; 
        for i in range(nb_s):
            ni = int((0.16 + 0.04 * i) * sr2); inh = bpn_s(ni, 600 + 300 * i, 3000 + 500 * i) * np.sin(np.pi * np.arange(ni) / ni) * (0.18 + 0.06 * i)
            r0 = 1.2 + 0.8 * i / max(1, nb_s - 1); a_ = vow(f0b * r0, f0b * (r0 + 0.12), 0.2 + 0.07 * i, (800, 1300, 2600)) * (0.45 + 0.2 * i)
            parts += [inh, np.zeros(int(0.03 * sr2)), a_, np.zeros(int((0.18 - 0.03 * i) * sr2))]
        build = np.concatenate(parts)
        nbst = int(0.025 * sr2); burst = bpn_s(nbst, 1000, 7000) * np.exp(-np.arange(nbst) / (0.008 * sr2)) * 1.0
        choo = vow(f0b * 2.2, f0b * 1.2, 0.22, (320, 800, 2400), att=0.01) * 0.9
        ne = int(0.35 * sr2); exh = bpn_s(ne, 500, 4000) * np.exp(-np.arange(ne) / (0.09 * sr2)) * 0.45
        ns = int(0.12 * sr2); sniff = bpn_s(ns, 2500, 7000) * np.sin(np.pi * np.arange(ns) / ns) * 0.2
        chooP = np.concatenate([burst, choo]); chooP[:len(exh)] += exh[:len(chooP)] if len(exh) <= len(chooP) else exh[:len(chooP)]
        tailP = np.concatenate([chooP, exh[len(chooP):] if len(exh) > len(chooP) else np.zeros(0), np.zeros(int(0.3 * sr2)), sniff])
        snz = np.concatenate([build, tailP]) * pk_s * (0.7 + 0.3 * amt_s)
        fr = int(0.01 * sr2); rms = np.array([np.sqrt(np.mean(yv[i:i + fr] ** 2)) for i in range(0, max(1, len(yv) - fr), fr)]); sm_ = np.convolve(rms, np.ones(7) / 7, mode="same")
        c0 = int(at_s * len(rms)); lo_ = max(5, c0 - len(rms) // 4); hi_ = min(len(rms) - 5, c0 + len(rms) // 4)
        cut = (lo_ + int(np.argmin(sm_[lo_:hi_]))) * fr if hi_ > lo_ else len(yv)
        if at_s >= 0.98: cut = len(yv)
        if at_s <= 0.02: cut = 0
        gap = np.zeros(int(0.1 * sr2)); fd = int(0.008 * sr2); a2 = yv[:cut].copy(); b2 = yv[cut:].copy()
        if len(a2) > fd: a2[-fd:] *= np.linspace(1, 0, fd)
        if len(b2) > fd: b2[:fd] *= np.linspace(0, 1, fd)
        pre = np.concatenate([a2, gap if len(a2) else np.zeros(0)])
        sneeze_t[:] = [round(len(pre) / sr2, 3), round((len(pre) + len(build)) / sr2, 3)]
        yv = np.concatenate([pre, snz, gap if len(b2) else np.zeros(0), b2])
        y = (yv / max(1e-6, np.abs(yv).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    laugh_t = []
    if L.get("laugh"):  # EP104 voices upgrade: LAUGH (can't keep a straight face). "laugh": amt 0..1 or {"amt": 0..1, "mid": true, "tail": n}.
        # (1) Giggle tremor: the line's pitch shakes at ~5.5 Hz (a modulated fractional delay, +-(2..5) %) and its loudness pulses with it,
        # both growing towards the end (the laugh is winning). (2) "mid": two short "hh-ha" bursts are spliced into the deepest word gap
        # near the middle. (3) A synthesized laugh tail: n "ha"s (aspirated /h/ noise 800-3000 Hz, then a voiced /a/ of 28 harmonics with
        # F1 820 / F2 1250 / F3 2600 formants, each a bit lower and quieter), ending in a squeaky in-breath "hee" (f0 x2.3, /i/ formants).
        # (4) Every "ha" start/end goes to the JSON ("laugh": [[t0, t1], ...]) so shoulders and heads can bounce with them.
        lw = L["laugh"] if isinstance(L["laugh"], dict) else {"amt": float(L["laugh"])}; amt_l = float(lw.get("amt", 1.0))
        rg_l = np.random.default_rng(__import__("zlib").crc32(("laugh" + L["text"]).encode())); yv = np.asarray(y, dtype=np.float64); pk_l = float(np.abs(yv).max()) or 1
        f0b = f0_of(yv.astype(np.float32), sr2) or 160.0
        def bpn_l(n, lo, hi):
            X = np.fft.rfft(rg_l.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / sr2); X[(f < lo) | (f > hi)] = 0; z = np.fft.irfft(X, n); return z / max(1e-9, np.abs(z).max())
        def ha(f0s, dur, F, hdur=0.05, amp=1.0):
            nh = int(hdur * sr2); h_ = bpn_l(nh, 800, 3000) * np.sin(np.pi * np.arange(nh) / nh) * 0.35
            nv = int(dur * sr2); u = np.arange(nv) / nv; f0c = f0s * (1.0 - 0.12 * u) * (1 + 0.01 * np.sin(2 * np.pi * 6 * np.arange(nv) / sr2))
            ph = 2 * np.pi * np.cumsum(f0c) / sr2; v = np.zeros(nv)
            for kh in range(1, 29):
                fk = kh * f0c; a = (np.exp(-((fk - F[0]) / 140) ** 2) + 0.6 * np.exp(-((fk - F[1]) / 180) ** 2) + 0.25 * np.exp(-((fk - F[2]) / 260) ** 2) + 0.04) / kh ** 0.6
                v += a * np.sin(kh * ph) * (fk < 5500)
            env_ = np.minimum(1, u / 0.08) * (1 - u) ** 1.2; v = v / max(1e-9, np.abs(v).max()) * env_ + bpn_l(nv, 500, 3500) * env_ * 0.12
            return np.concatenate([h_, v]) * amp
        # (1) tremor
        nn = len(yv); tt_ = np.arange(nn) / sr2; grow = 0.35 + 0.65 * (np.arange(nn) / nn)
        D = (0.0006 + 0.0012 * amt_l) * sr2 * grow; lfo = np.sin(2 * np.pi * 5.5 * tt_ + 0.6 * np.sin(2 * np.pi * 0.7 * tt_))
        yv = np.interp(np.arange(nn) - D * (1 + lfo), np.arange(nn), yv) * (1 - 0.3 * amt_l * grow * (0.5 + 0.5 * lfo))
        segs = []
        if lw.get("mid"):
            fr = int(0.01 * sr2); rms = np.array([np.sqrt(np.mean(yv[i:i + fr] ** 2)) for i in range(0, len(yv) - fr, fr)]); sm_ = np.convolve(rms, np.ones(7) / 7, mode="same")
            c0 = len(rms) // 2; lo_ = max(5, c0 - len(rms) // 4); hi_ = min(len(rms) - 5, c0 + len(rms) // 4)
            if hi_ > lo_:
                cut = (lo_ + int(np.argmin(sm_[lo_:hi_]))) * fr; fd = int(0.008 * sr2); a_ = yv[:cut].copy(); b_ = yv[cut:].copy(); a_[-fd:] *= np.linspace(1, 0, fd); b_[:fd] *= np.linspace(0, 1, fd)
                parts, tcur = [a_], len(a_)
                for i in range(2):
                    hh = ha(f0b * (1.45 - 0.08 * i), 0.12, (820, 1250, 2600), 0.04, 0.7); segs.append([tcur / sr2, (tcur + len(hh)) / sr2]); parts += [hh, np.zeros(int(0.05 * sr2))]; tcur += len(hh) + int(0.05 * sr2)
                yv = np.concatenate(parts + [b_])
        nt = int(lw.get("tail", 3 + round(3 * amt_l))); tail = [np.zeros(int(0.08 * sr2))]; tcur = len(yv) + len(tail[0])
        for i in range(nt):
            hh = ha(f0b * (1.6 - 0.07 * i) * (1 + 0.04 * rg_l.normal()), 0.13 + 0.02 * rg_l.random(), (820, 1250, 2600), 0.045, 0.95 - 0.06 * i)
            segs.append([tcur / sr2, (tcur + len(hh)) / sr2]); g_ = np.zeros(int((0.045 + 0.02 * rg_l.random()) * sr2)); tail += [hh, g_]; tcur += len(hh) + len(g_)
        if nt:
            hee = ha(f0b * 2.3, 0.22, (320, 2300, 3000), 0.12, 0.5); hee *= np.linspace(0.3, 1, len(hee)) ** 0.5; segs.append([tcur / sr2, (tcur + len(hee)) / sr2]); tail.append(hee)
        tl = np.concatenate(tail) * pk_l * (0.55 + 0.35 * amt_l)
        yv = np.concatenate([yv, tl]); laugh_t[:] = [[round(a, 3), round(b, 3)] for a, b in segs]
        y = (yv / max(1e-6, np.abs(yv).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    slow_t = []
    if L.get("slowmo"):  # EP113 voices upgrade: SLOW-MO. "slowmo": rate 0..1 or {"at": 0..1 where it starts (snapped to the nearest word gap),
        # "rate": 0.25..0.6 playback speed, "end": 0..1 where it ends (default the end of the line)}. The part between is replayed like a
        # slowed tape: plain resampling, so the pitch drops with the speed (a deep "nooooo"); a soft low-pass, a long dark reverb tail and a
        # low swell under it sell the movie slow-motion. (EP113) "slowmo": [start, end] (line time) goes to the page so it can slow the scene.
        sm = L["slowmo"] if isinstance(L["slowmo"], dict) else {"rate": float(L["slowmo"])}; rate = float(sm.get("rate", 0.4)); at_m = float(sm.get("at", 0.0)); en_m = float(sm.get("end", 1.0))
        yv = np.asarray(y, dtype=np.float64); nn = len(yv); fr = int(0.01 * sr2)
        rms = np.array([np.sqrt(np.mean(yv[i:i + fr] ** 2)) for i in range(0, max(fr, nn - fr), fr)]); sm_ = np.convolve(rms, np.ones(5) / 5, mode="same")
        def snap(x):
            if x <= 0.01: return 0
            if x >= 0.99: return nn
            c0 = int(x * len(sm_)); lo_, hi_ = max(1, c0 - 25), min(len(sm_) - 1, c0 + 25); return (lo_ + int(np.argmin(sm_[lo_:hi_]))) * fr
        a_ = snap(at_m); b_ = max(a_ + fr, snap(en_m)); seg_ = yv[a_:b_]; m = int(len(seg_) / rate)
        slow = np.interp(np.arange(m) * rate, np.arange(len(seg_)), seg_)
        k_ = max(1, int(sr2 / 3000)); slow = np.convolve(slow, np.ones(k_) / k_, mode="same")   # soften the top
        tail_n = int(1.2 * sr2); rv = np.zeros(m + tail_n); rg_m = np.random.default_rng(7)
        for d_, g_ in [(0.043, 0.5), (0.071, 0.42), (0.113, 0.33), (0.167, 0.26), (0.239, 0.2), (0.331, 0.15), (0.457, 0.1)]:
            o_ = int(d_ * sr2); rv[o_:o_ + m] += slow * g_
        out_ = np.concatenate([slow, np.zeros(tail_n)]) + rv * 0.6
        tq = np.arange(len(out_)) / sr2; swell = np.sin(2 * np.pi * 55 * tq) * 0.12 * np.minimum(1, tq / 0.4) * np.exp(-np.maximum(0, tq - m / sr2) * 2.5)
        out_ = out_ + swell * (np.abs(slow).max() if m else 1)
        pre, post = yv[:a_], yv[b_:]; fd = int(0.006 * sr2)
        if len(pre) > fd: pre = pre.copy(); pre[-fd:] *= np.linspace(1, 0.3, fd)
        yv = np.concatenate([pre, out_, post]); slow_t[:] = [round(len(pre) / sr2, 3), round((len(pre) + m) / sr2, 3)]
        y = (yv / max(1e-6, np.abs(yv).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    helium_t = []
    if L.get("helium"):  # EP116 voices upgrade: HELIUM. "helium": amt 0..1 or {"amt": 0..1, "at": 0..1 where it starts (snapped to a word gap),
        # "end": 0..1, "inhale": true (a balloon gulp "hhff" + rubber squeak before it), "deflate": true (the last ~0.35 s glides even higher
        # and thins out like air escaping)}. The part is pitch- AND formant-shifted up (rubberband without formant keeping = the cartoon
        # balloon voice: x1.45..1.8 with amt), given a thin nasal band (+3 dB 2.5-4 kHz, low cut 220 Hz) and a little flutter. Line times
        # [start, end] of the helium part go to the page as "helium" (so it can squeeze the balloon / shake the speaker).
        hw = L["helium"] if isinstance(L["helium"], dict) else {"amt": float(L["helium"])}; amt_h = float(hw.get("amt", 1.0)); at_h = float(hw.get("at", 0.0)); en_h = float(hw.get("end", 1.0))
        yv = np.asarray(y, dtype=np.float64); nn = len(yv); fr = int(0.01 * sr2)
        rms = np.array([np.sqrt(np.mean(yv[i:i + fr] ** 2)) for i in range(0, max(fr, nn - fr), fr)]); sm_ = np.convolve(rms, np.ones(5) / 5, mode="same")
        def snap_h(x):
            if x <= 0.01: return 0
            if x >= 0.99: return nn
            c0 = int(x * len(sm_)); lo_, hi_ = max(1, c0 - 25), min(len(sm_) - 1, c0 + 25); return (lo_ + int(np.argmin(sm_[lo_:hi_]))) * fr
        a_ = snap_h(at_h); b_ = max(a_ + fr, snap_h(en_h)); seg_ = yv[a_:b_].astype(np.float32)
        r_h = 1.45 + 0.35 * amt_h; tin, tout = name + ".hin.wav", name + ".hout.wav"; sf.write(tin, seg_, sr2)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tin, "-af", f"rubberband=pitch={r_h:.3f}:transients=crisp,highpass=f=220,equalizer=f=3200:t=q:w=1.2:g=3,vibrato=f=11:d=0.08", "-ar", str(sr2), tout], check=True)
        hel, _ = sf.read(tout); hel = np.asarray(hel, dtype=np.float64)
        if hel.ndim > 1: hel = hel.mean(axis=1)
        import os as _os; _os.remove(tin); _os.remove(tout)
        if hw.get("deflate") and len(hel) > int(0.5 * sr2):   # air escaping: the last 0.35 s speeds up (pitch glides up) and gets breathy
            dn = int(0.35 * sr2); tl_ = hel[-dn:]; rate_ = np.linspace(1.0, 1.9, dn); pos_ = np.cumsum(rate_); pos_ = pos_[pos_ < dn - 1]
            gl = np.interp(pos_, np.arange(dn), tl_); rg_h = np.random.default_rng(5); air = rg_h.standard_normal(len(gl)) * np.abs(gl).max() * 0.12
            air = np.convolve(air, np.ones(3) / 3, mode="same") * np.linspace(0.2, 1, len(gl)); hel = np.concatenate([hel[:-dn], (gl + air) * np.linspace(1, 0.15, len(gl))])
        pk_h = float(np.abs(yv).max()) or 1; hel = hel / max(1e-6, np.abs(hel).max()) * pk_h * 0.9
        pre, post = yv[:a_], yv[b_:]; inh = np.zeros(0)
        if hw.get("inhale"):   # "hhhff" gulp from the balloon (band noise 900-3500 Hz rising) + a short rubber squeak (f0 glide 900->1400 Hz)
            rg_i = np.random.default_rng(11); n_ = int(0.42 * sr2); nz = rg_i.standard_normal(n_); sp_ = np.fft.rfft(nz); fq = np.fft.rfftfreq(n_, 1 / sr2)
            sp_[(fq < 900) | (fq > 3500)] = 0; nz = np.fft.irfft(sp_, n_); nz = nz / (np.abs(nz).max() or 1) * pk_h * 0.35 * np.sin(np.linspace(0, np.pi, n_)) ** 0.7
            m_ = int(0.12 * sr2); ph_ = 2 * np.pi * np.cumsum(np.linspace(900, 1400, m_)) / sr2; sq = np.sin(ph_) * pk_h * 0.25 * np.sin(np.linspace(0, np.pi, m_)) * (1 + 0.5 * np.sin(ph_ * 2.01))
            inh = np.concatenate([sq, np.zeros(int(0.04 * sr2)), nz, np.zeros(int(0.08 * sr2))])
        fd = int(0.006 * sr2)
        if len(pre) > fd: pre = pre.copy(); pre[-fd:] *= np.linspace(1, 0.3, fd)
        yv = np.concatenate([pre, inh, hel, post]); helium_t[:] = [round((len(pre) + len(inh)) / sr2, 3), round((len(pre) + len(inh) + len(hel)) / sr2, 3)]
        y = (yv / max(1e-6, np.abs(yv).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    bump_t = []
    if L.get("bumpy"):  # EP119 voices upgrade: BUMPY RIDE. "bumpy": amt 0..1 or {"amt": 0..1, "rate": jolts per second on a rough surface
        # (cobbles ~7, 0 = none), "at": [line seconds of big jolts (speed bumps)], "stutter": true}. Each jolt is a short modulated delay
        # pulse (the voice is shaken: pitch dips and snaps back), a loudness dip and a low "thud" under it; big jolts also squeeze out
        # a breathy "uh" grunt and (stutter) repeat the 60 ms before them ("s-s-shaking"). Line times of every jolt go to the page as
        # "bumpy" so the body / camera can bounce on exactly the same beats.
        bw = L["bumpy"] if isinstance(L["bumpy"], dict) else {"amt": float(L["bumpy"])}; amt_b = float(bw.get("amt", 1.0)); rate_b = float(bw.get("rate", 7.0))
        rg_b = np.random.default_rng(__import__("zlib").crc32(("bump" + L["text"]).encode())); yv = np.asarray(y, dtype=np.float64); nn = len(yv); dur_b = nn / sr2; pk_b = float(np.abs(yv).max()) or 1
        small = []
        if rate_b > 0:
            tcur = 0.05 + 0.1 * rg_b.random()
            while tcur < dur_b - 0.05: small.append(tcur); tcur += (1.0 / rate_b) * (0.6 + 0.8 * rg_b.random())
        bigs = sorted(float(x) for x in bw.get("at", []) if 0 <= float(x) < dur_b)
        if bw.get("stutter") and bigs:   # repeat the 60 ms before each big jolt (from the last jolt backwards so indices stay valid)
            for tj in reversed(bigs):
                i0 = int(tj * sr2); r_ = int(0.06 * sr2)
                if i0 > r_ * 2: ch = yv[i0 - r_:i0].copy() * np.hanning(r_); yv = np.concatenate([yv[:i0], ch, np.zeros(int(0.015 * sr2)), ch, yv[i0:]])
            sh = 0.0; nb = []
            for tj in bigs: nb.append(tj + sh + 2 * 0.075); sh += 2 * 0.075
            small = [t_ + sum(0.15 for b in bigs if b < t_) for t_ in small]; bigs = nb
        nn = len(yv); tq = np.arange(nn) / sr2; d = np.zeros(nn); g = np.ones(nn)
        for tj in small: w_ = np.exp(-((tq - tj) / 0.022) ** 2); d += 0.0025 * amt_b * (0.6 + 0.8 * rg_b.random()) * w_; g -= 0.25 * amt_b * w_
        for tj in bigs: w_ = np.exp(-((tq - tj) / 0.035) ** 2); d += 0.006 * w_; g -= 0.55 * w_
        src = np.arange(nn) - d * sr2; yb = np.interp(src, np.arange(nn), yv) * np.clip(g, 0.2, 1.0)
        for tj in small + bigs:   # low thud under every jolt (bigger for the big ones)
            big_ = tj in bigs; m_ = int((0.12 if big_ else 0.06) * sr2); i0 = int(tj * sr2)
            if i0 + m_ >= nn: continue
            th = np.sin(2 * np.pi * (55 if big_ else 75) * np.arange(m_) / sr2) * np.exp(-np.arange(m_) / sr2 / (0.04 if big_ else 0.02)) * pk_b * (0.35 if big_ else 0.12 * amt_b)
            yb[i0:i0 + m_] += th
        for tj in bigs:   # breathy "uh" pushed out by the jolt (noise burst shaped like a vowel)
            m_ = int(0.09 * sr2); i0 = int((tj + 0.01) * sr2)
            if i0 + m_ >= nn: continue
            nz = rg_b.standard_normal(m_); sp_ = np.fft.rfft(nz); fq = np.fft.rfftfreq(m_, 1 / sr2); sp_ *= np.exp(-((fq - 600) / 350) ** 2) + 0.6 * np.exp(-((fq - 1100) / 400) ** 2)
            uh = np.fft.irfft(sp_, m_); uh = uh / (np.abs(uh).max() or 1) * pk_b * 0.3 * np.hanning(m_); yb[i0:i0 + m_] += uh
        bump_t[:] = [round(t_, 3) for t_ in sorted(small + bigs)]
        y = (yb / max(1e-6, np.abs(yb).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    wind_t = []
    if L.get("windy"):  # EP122 voices upgrade: WINDY (shouting into a gale / rotor downwash). "windy": amt 0..1 or {"amt": 0..1,
        # "gusts": [line seconds], "eat": [[s0, s1], ...] = stretches the wind blows away (a word nobody hears), "seed"}.
        # Under the voice: 1/f wind noise whose brightness and level breathe slowly, a low mic-rumble, and a 9-14 Hz buffeting flutter.
        # The voice itself dips and goes dull (lowpass) at random and hard in every gust; in an "eat" stretch it drops to ~12 %,
        # muffled and smeared, so the caption can blow that word away. Gust times (incl. eat centres) go to the page as "windy".
        ww = L["windy"] if isinstance(L["windy"], dict) else {"amt": float(L["windy"])}; amt_w = float(ww.get("amt", 1.0))
        rg_w = np.random.default_rng(int(ww.get("seed", __import__("zlib").crc32(("wind" + L["text"]).encode()))))
        yv = np.asarray(y, dtype=np.float64); pad_w = int(0.25 * sr2); yv = np.concatenate([np.zeros(pad_w // 2), yv, np.zeros(pad_w)]); nn = len(yv); tq = np.arange(nn) / sr2; pk_w = float(np.abs(yv).max()) or 1
        off_w = (pad_w // 2) / sr2
        gusts = [float(g_) + off_w for g_ in ww.get("gusts", [])]; eats = [(float(a_) + off_w, float(b_) + off_w) for a_, b_ in ww.get("eat", [])]
        slow = np.interp(tq, np.linspace(0, tq[-1], 12), rg_w.random(12))   # slow random breathing of the wind
        gk = 0.35 * amt_w * slow
        for g_ in gusts: gk += 0.6 * np.exp(-((tq - g_) / 0.3) ** 2)
        ek = np.zeros(nn)
        for a_, b_ in eats: ek = np.maximum(ek, np.clip(np.minimum((tq - a_ + 0.04) / 0.08, (b_ + 0.04 - tq) / 0.08), 0, 1))
        gk = np.clip(np.maximum(gk, ek), 0, 1)
        k_ = np.hanning(17); k_ /= k_.sum(); yl = np.convolve(yv, k_, mode="same"); k2 = np.hanning(41); k2 /= k2.sum(); yll = np.convolve(yv, k2, mode="same")
        flut = 1 - 0.22 * amt_w * (0.5 + 0.5 * np.sin(2 * np.pi * (9 + 5 * slow) * tq))
        yvo = (yv * (1 - gk) + yl * gk) * (1 - 0.55 * gk) * flut
        yvo = yvo * (1 - ek) + yll * ek * 0.12
        nz = rg_w.standard_normal(nn); sp_ = np.fft.rfft(nz); fq = np.fft.rfftfreq(nn, 1 / sr2); sp_ /= np.sqrt(np.maximum(fq, 30)); sp_ *= np.exp(-fq / 2500); wn = np.fft.irfft(sp_, nn); wn /= (np.abs(wn).max() or 1)
        sp2 = np.fft.rfft(rg_w.standard_normal(nn)); sp2 *= (fq < 140) * 1.0; rb = np.fft.irfft(sp2, nn); rb /= (np.abs(rb).max() or 1)
        wl = (0.10 + 0.25 * gk) * amt_w; yw = yvo + pk_w * (wn * wl * 0.9 + rb * wl * 0.6 * flut)
        wind_t[:] = [round(g_, 3) for g_ in sorted(gusts + [(a_ + b_) / 2 for a_, b_ in eats])]
        y = (yw / max(1e-6, np.abs(yw).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    puff_t = {}
    if L.get("puff"):  # EP125 voices upgrade: OUT OF BREATH (talking while running). "puff": amt 0..1 or {"amt": 0..1, "spm": footfalls
        # per minute (default 170), "gasps": how many word gaps get a gasp (default 2), "end": true = a long wheeze after the line, "seed"}.
        # (1) Every footfall shakes the voice: a short delay pulse (pitch jolt) + a loudness dip, so words bounce on the stride.
        # (2) Breathiness: band noise (1-5 kHz) that follows the voice envelope, more of it the more tired (amt).
        # (3) Gasps: the deepest word gaps get a sharp voiced-less in-breath "hhah" (noise with a rising formant 700->1800 Hz) plus a
        #     short exhale, pushing the rest of the line later. (4) "end": a wheezy "hhhh-huh" tail. Footfalls and gasp spans go to the
        #     page as "puff": {"steps": [...], "gasps": [[t0, t1], ...]} so the run cycle and chest heave lock to the audio.
        pw = L["puff"] if isinstance(L["puff"], dict) else {"amt": float(L["puff"])}; amt_p = float(pw.get("amt", 1.0)); spm = float(pw.get("spm", 170))
        rg_p = np.random.default_rng(int(pw.get("seed", __import__("zlib").crc32(("puff" + L["text"]).encode())))); yv = np.asarray(y, dtype=np.float64); pk_p = float(np.abs(yv).max()) or 1
        def bpn_p(n, lo, hi):
            X = np.fft.rfft(rg_p.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / sr2); X[(f < lo) | (f > hi)] = 0; z = np.fft.irfft(X, n); return z / max(1e-9, np.abs(z).max())
        def gasp(dur):   # in-breath with a rising formant, then a tiny exhale
            n_ = int(dur * sr2); u = np.arange(n_) / n_; X = np.fft.rfft(rg_p.normal(0, 1, n_)); out_ = np.zeros(n_)
            for a_, b_ in ((0, 0.5), (0.5, 1.0)):   # two halves with the formant moving up
                i0, i1 = int(a_ * n_), int(b_ * n_); m_ = i1 - i0; Xs = np.fft.rfft(rg_p.normal(0, 1, m_)); f = np.fft.rfftfreq(m_, 1 / sr2)
                fc = 700 + 1100 * (a_ + b_) / 2; Xs *= np.exp(-((f - fc) / 500) ** 2) + 0.4 * np.exp(-((f - 2 * fc) / 800) ** 2); z = np.fft.irfft(Xs, m_); out_[i0:i1] = z / max(1e-9, np.abs(z).max())
            env_ = np.minimum(1, u / 0.35) ** 1.5 * np.minimum(1, (1 - u) / 0.12); ex = bpn_p(int(0.07 * sr2), 400, 1500) * np.hanning(int(0.07 * sr2)) * 0.35
            return np.concatenate([out_ * env_ * 0.5, np.zeros(int(0.02 * sr2)), ex])
        fr = int(0.01 * sr2); rms = np.array([np.sqrt(np.mean(yv[i:i + fr] ** 2)) for i in range(0, max(fr, len(yv) - fr), fr)])
        sm_ = np.convolve(rms, np.ones(7) / 7, mode="same"); cand = []
        for _ in range(int(pw.get("gasps", 2))):
            lo_, hi_ = 12, len(sm_) - 12
            if hi_ <= lo_: break
            m_ = sm_.copy(); m_[:lo_] = 9; m_[hi_:] = 9
            for c_ in cand: m_[max(0, c_ - 35):c_ + 35] = 9
            c_ = int(np.argmin(m_))
            if m_[c_] < 0.3 * rms.max(): cand.append(c_)
        parts, prev, gsp = [], 0, []
        for cut in sorted(c_ * fr for c_ in cand):
            fd = int(0.008 * sr2); a_ = yv[prev:cut].copy(); a_[-fd:] *= np.linspace(1, 0, fd); parts.append(a_); t_ = sum(len(q) for q in parts)
            gg = gasp(0.2 + 0.06 * amt_p) * pk_p * (0.5 + 0.4 * amt_p); gsp.append([t_ / sr2, (t_ + len(gg)) / sr2]); parts.append(gg); prev = cut
        b_ = yv[prev:].copy()
        if prev: fd = int(0.008 * sr2); b_[:fd] *= np.linspace(0, 1, fd)
        yv = np.concatenate(parts + [b_])
        if pw.get("end"):
            t_ = len(yv) + int(0.05 * sr2); gg = gasp(0.26) * pk_p * 0.7; wz = bpn_p(int(0.35 * sr2), 900, 3500) * np.sin(np.pi * np.arange(int(0.35 * sr2)) / int(0.35 * sr2)) * pk_p * 0.3
            yv = np.concatenate([yv, np.zeros(int(0.05 * sr2)), gg, np.zeros(int(0.04 * sr2)), wz]); gsp.append([t_ / sr2, (t_ + len(gg)) / sr2])
        nn = len(yv); tq = np.arange(nn) / sr2; per = 60.0 / max(spm, 1); ph0 = 0.05 + per * rg_p.random()
        steps = list(np.arange(ph0, nn / sr2, per)) if spm > 0 else [];   # spm 0 = standing / crawling: no stride
        d = np.zeros(nn); g = np.ones(nn)
        for tj in steps: w_ = np.exp(-((tq - tj) / 0.025) ** 2); d += 0.0018 * amt_p * w_; g -= 0.3 * amt_p * w_
        yo = np.interp(np.arange(nn) - d * sr2, np.arange(nn), yv) * np.clip(g, 0.3, 1)
        ev = np.convolve(np.abs(yv), np.ones(int(0.03 * sr2)) / int(0.03 * sr2), mode="same"); yo += bpn_p(nn, 1000, 5000) * ev * (0.35 + 0.6 * amt_p)
        puff_t = {"steps": [round(float(s_), 3) for s_ in steps], "gasps": [[round(a, 3), round(b, 3)] for a, b in gsp]}
        y = (yo / max(1e-6, np.abs(yo).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    phone_t = {}
    if L.get("phone"):  # EP128 voices upgrade: BAD PHONE LINE. "phone": amt 0..1 or {"amt": 0..1, "drops": [[s0, s1], ...] line seconds
        # where the signal breaks up, "auto": n extra random micro-dropouts, "loud": true (shouting into the phone: clipped), "seed"}.
        # (1) Narrowband: FFT mask 300-3400 Hz with a nasal bump at 1.4 kHz. (2) Codec: per-20 ms frame gain jitter + mu-law quantisation
        # to 5-8 bits (worse with amt) and a faint hiss floor. (3) Every drop span is rebuilt from 40 ms frames: each frame is either
        # digital "krrzt" (band noise chopped at 45 Hz), a frozen frame repeated (robot warble) or silence, so words go missing.
        # (4) "loud": tanh overdrive. Drop spans go to the page as "phone": {"drops": [[t0, t1], ...]} so captions can glitch those words.
        pw = L["phone"] if isinstance(L["phone"], dict) else {"amt": float(L["phone"])}; amt_f = float(pw.get("amt", 1.0))
        rg_f = np.random.default_rng(int(pw.get("seed", __import__("zlib").crc32(("phone" + L["text"]).encode())))); yv = np.asarray(y, dtype=np.float64); nn = len(yv); pk_f = float(np.abs(yv).max()) or 1
        X = np.fft.rfft(yv); fq = np.fft.rfftfreq(nn, 1 / sr2); X *= ((fq > 300) & (fq < 3400)) * (1 + 0.8 * np.exp(-((fq - 1400) / 300) ** 2)); yv = np.fft.irfft(X, nn)
        fr = int(0.02 * sr2); gj = np.repeat(1 + 0.18 * amt_f * rg_f.standard_normal(nn // fr + 1), fr)[:nn]; yv = yv * gj
        yv = yv / (np.abs(yv).max() or 1); bits = 8 - 3 * amt_f; mu = 255.0; cmp_ = np.sign(yv) * np.log1p(mu * np.abs(yv)) / np.log1p(mu); q = 2 ** bits; cmp_ = np.round(cmp_ * q) / q; yv = np.sign(cmp_) * (np.expm1(np.abs(cmp_) * np.log1p(mu)) / mu)
        drops = [[float(a), float(b)] for a, b in pw.get("drops", [])]
        for _ in range(int(pw.get("auto", 0))): a = 0.2 + rg_f.random() * max(0.1, nn / sr2 - 0.5); drops.append([a, a + 0.06 + 0.08 * rg_f.random()])
        f40 = int(0.04 * sr2)
        for a, b in drops:
            i0, i1 = max(0, int(a * sr2)), min(nn, int(b * sr2)); frz = yv[max(0, i0 - f40):i0].copy() if i0 >= f40 else np.zeros(f40)
            for j in range(i0, i1, f40):
                m_ = min(f40, i1 - j); r_ = rg_f.random()
                if r_ < 0.45:   # krrzt
                    nz = rg_f.standard_normal(m_); Xn = np.fft.rfft(nz); fn = np.fft.rfftfreq(m_, 1 / sr2); Xn[(fn < 900) | (fn > 3200)] = 0; nz = np.fft.irfft(Xn, m_); nz /= (np.abs(nz).max() or 1)
                    yv[j:j + m_] = nz * 0.45 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 45 * np.arange(m_) / sr2)))
                elif r_ < 0.75: yv[j:j + m_] = frz[:m_] * 0.8
                else: yv[j:j + m_] = 0
        yv += rg_f.standard_normal(nn) * 0.008 * (0.5 + amt_f)
        if pw.get("loud"): yv = np.tanh(yv * 4.0) / np.tanh(4.0)
        phone_t = {"drops": [[round(a, 3), round(b, 3)] for a, b in sorted(drops)]}
        y = (yv / max(1e-6, np.abs(yv).max()) * 0.9 * min(1.0, pk_f / 0.9 + 0.1)).astype(np.float32); sf.write(name, y, sr2)
    helmet_t = {}
    if L.get("helmet"):  # EP131 voices upgrade: SPACE HELMET RADIO. "helmet": amt 0..1 or {"amt": 0..1, "beep": true (radio talk tones), "fog": 0..1
        # (breath loudness), "seed"}. (1) Inside a glass bubble: a comb of 2.1/3.4/5.3 ms reflections (small-sphere ring) + lowpass 5.5 kHz.
        # (2) Suit life support: a faint fan hiss and a 118 Hz pump hum. (3) Breathing: in-breaths in the word gaps longer than 0.22 s and
        # an out-breath after the last word (band noise 400-2500 Hz, swelling envelope). (4) "beep": a 2525 Hz talk tone over the first
        # 0.16 s and a 2475 Hz tone appended at the end, like an open space-to-ground loop. The breath spans go to the page as
        # "helmet": {"fog": [[t0, t1, k], ...], "beeps": [t_start, t_end]} so the visor can fog up on each breath.
        hw = L["helmet"] if isinstance(L["helmet"], dict) else {"amt": float(L["helmet"])}; amt_h = float(hw.get("amt", 1.0)); fogk = float(hw.get("fog", 0.8))
        rg_h = np.random.default_rng(int(hw.get("seed", __import__("zlib").crc32(("helmet" + L["text"]).encode())))); yv = np.asarray(y, dtype=np.float64); nn = len(yv); pk_h = float(np.abs(yv).max()) or 1
        out_h = yv.copy()
        for dms, g_ in ((2.1, 0.5), (3.4, 0.35), (5.3, 0.25)):
            d_ = int(dms / 1000 * sr2); out_h[d_:] += amt_h * g_ * yv[:-d_]
        X = np.fft.rfft(out_h); fq = np.fft.rfftfreq(nn, 1 / sr2); X *= 1 / (1 + (fq / 5500) ** 4); out_h = np.fft.irfft(X, nn); out_h /= (np.abs(out_h).max() or 1)
        def bp_h(n, lo, hi):
            Z = np.fft.rfft(rg_h.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / sr2); Z[(f < lo) | (f > hi)] = 0; z = np.fft.irfft(Z, n); return z / max(1e-9, np.abs(z).max())
        fr = int(0.02 * sr2); en = np.array([np.sqrt(np.mean(out_h[i:i + fr] ** 2)) for i in range(0, nn, fr)]); thr = 0.12 * (en.max() or 1); act = en > thr
        gaps = []; i = 0
        while i < len(act):
            if not act[i]:
                j = i
                while j < len(act) and not act[j]: j += 1
                if i > 0 and j < len(act) and (j - i) * 0.02 > 0.22: gaps.append((i * 0.02, j * 0.02))
                i = j
            else: i += 1
        last = (np.nonzero(act)[0].max() + 1) * 0.02 if act.any() else nn / sr2
        tail = 0.7; beep = bool(hw.get("beep", True)); bl = 0.25 if beep else 0
        tot = nn + int((tail + bl) * sr2); res = np.zeros(tot); res[:nn] = out_h * 0.9
        fogs = []
        for a, b in gaps:
            dur = min(0.45, b - a - 0.05); i0 = int((b - dur - 0.02) * sr2); m_ = int(dur * sr2); e_ = np.sin(np.pi * np.linspace(0, 1, m_)) ** 1.5
            res[i0:i0 + m_] += bp_h(m_, 500, 2600) * e_ * 0.10 * fogk; fogs.append([round(b - dur - 0.02, 3), round(b - 0.02, 3), 0.5])
        i0 = int((last + 0.05) * sr2); m_ = int(0.6 * sr2); e_ = np.sin(np.pi * np.linspace(0, 1, m_) ** 0.6) ** 2
        res[i0:i0 + m_] += bp_h(m_, 300, 1800) * e_ * 0.14 * fogk; fogs.append([round(last + 0.05, 3), round(last + 0.65, 3), 1.0])
        tt_ = np.arange(tot) / sr2; res += 0.006 * amt_h * bp_h(tot, 2000, 8000) + 0.004 * amt_h * np.sin(2 * np.pi * 118 * tt_)
        beeps = []
        if beep:
            m_ = int(0.16 * sr2); res[:m_] += 0.22 * np.sin(2 * np.pi * 2525 * np.arange(m_) / sr2) * np.minimum(1, np.minimum(np.arange(m_), m_ - np.arange(m_)) / 80)
            j0 = int((last + 0.25) * sr2); m_ = int(0.22 * sr2); res[j0:j0 + m_] += 0.22 * np.sin(2 * np.pi * 2475 * np.arange(m_) / sr2) * np.minimum(1, np.minimum(np.arange(m_), m_ - np.arange(m_)) / 80)
            beeps = [0.0, round(last + 0.25, 3)]
        helmet_t = {"fog": fogs, "beeps": beeps}
        y = (res / max(1e-6, np.abs(res).max()) * 0.9 * min(1.0, pk_h / 0.9 + 0.1)).astype(np.float32); sf.write(name, y, sr2)
    fan_t = {}
    if L.get("fan"):  # EP134 voices upgrade: TALKING INTO A FAN. "fan": amt 0..1 or {"amt": 0..1, "rate": blade passes per second (default 22),
        # "spin": seconds for the blades to spin up from still (0 = already running), "off": line second where the fan stops (spins down), "seed"}.
        # (1) Blade chop: every blade pass cuts the voice (gain dips to 1-amt with a soft edge), giving the robot "we-e-e are" warble.
        # (2) Each pass also sweeps a short comb delay (0.6-2.4 ms) for the phasey metallic ring. (3) A motor hum (rate x 2 harmonics) and a
        # band-noise air whoosh pulsing at the blade rate under the line. The blade rate over time goes to the page as "fan": {"rate":, "spin":,
        # "off":} so the on-screen blades turn in step with the chop.
        fw = L["fan"] if isinstance(L["fan"], dict) else {"amt": float(L["fan"])}; amt_n = float(fw.get("amt", 0.85)); rate = float(fw.get("rate", 22.0)); spin = float(fw.get("spin", 0.0)); off = fw.get("off")
        rg_n = np.random.default_rng(int(fw.get("seed", __import__("zlib").crc32(("fan" + L["text"]).encode())))); yv = np.asarray(y, dtype=np.float64); nn = len(yv); pk_n = float(np.abs(yv).max()) or 1
        tt_n = np.arange(nn) / sr2
        rr = rate * (np.clip(tt_n / spin, 0, 1) ** 1.5 if spin > 0 else np.ones(nn))
        if off is not None: rr = rr * np.clip(1 - (tt_n - float(off)) / 0.8, 0, 1) ** 1.5
        ph = np.cumsum(rr) / sr2; blade = 0.5 + 0.5 * np.cos(2 * np.pi * ph); chop = 1 - amt_n * blade ** 2.5
        dly = (0.6 + 1.8 * blade) / 1000 * sr2; idx = np.clip(np.arange(nn) - dly, 0, nn - 1); i0 = idx.astype(int); fr_ = idx - i0; i1 = np.minimum(i0 + 1, nn - 1)
        comb = yv[i0] * (1 - fr_) + yv[i1] * fr_; out_n = (yv + 0.55 * amt_n * comb) * chop
        Z = np.fft.rfft(rg_n.standard_normal(nn)); f = np.fft.rfftfreq(nn, 1 / sr2); Z[(f < 300) | (f > 3000)] = 0; air = np.fft.irfft(Z, nn); air /= max(1e-9, np.abs(air).max())
        spd = rr / max(rate, 1e-6); hum = np.sin(2 * np.pi * np.cumsum(rr * 2) / sr2) + 0.4 * np.sin(2 * np.pi * np.cumsum(rr * 4) / sr2)
        out_n = out_n / max(1e-9, np.abs(out_n).max()) + spd * (0.05 * air * (0.4 + 0.6 * blade) + 0.025 * hum) * amt_n
        fan_t = {"rate": rate, "spin": spin, **({"off": float(off)} if off is not None else {})}
        y = (out_n / max(1e-6, np.abs(out_n).max()) * 0.9 * min(1.0, pk_n / 0.9 + 0.1)).astype(np.float32); sf.write(name, y, sr2)
    vent_t = {}
    if L.get("vent"):  # EP137 voices upgrade: INSIDE AN AIR VENT (crawling through a sheet-metal duct). "vent": amt 0..1 or {"amt": 0..1,
        # "w": duct width m (default 0.6), "len": duct length m (default 5), "crawl": knee/hand knocks per second (default 2.2, 0 = still),
        # "far": 0..1 (heard from OUTSIDE the duct, through the grille: duller and quieter), "seed"}.
        # (1) Cross-modes of the square duct: peaks at c/2w and its harmonics (286/572/858 Hz at 0.6 m) give the boxy "tin can" colour.
        # (2) A short metallic comb (w/c ~1.75 ms, feedback 0.5) rings like the thin walls; (3) a long feedback comb at the round trip of
        # the duct (2*len/c) gives a fluttery tube echo. (4) Crawling: sheet-metal knocks (inharmonic decaying partials + a noise click)
        # on a slightly irregular beat, ducked under the voice, continuing 0.35 s past the line; the knock times go to the page as
        # "vent": {"knocks": [...]} so the camera/duct can shake in step. far > 0: 900 Hz low-pass, -8 dB, extra muffled ring.
        vw = L["vent"] if isinstance(L["vent"], dict) else {"amt": float(L["vent"])}; amt_v = float(vw.get("amt", 0.85)); dw = float(vw.get("w", 0.6)); dl = float(vw.get("len", 5.0))
        crawl = float(vw.get("crawl", 2.2)); far = float(vw.get("far", 0.0))
        rg_v = np.random.default_rng(int(vw.get("seed", __import__("zlib").crc32(("vent" + L["text"]).encode()))))
        yv = np.concatenate([np.asarray(y, dtype=np.float64), np.zeros(int(0.4 * sr2))]); nn = len(yv); pk_v = float(np.abs(y).max()) or 1
        Y = np.fft.rfft(yv); f = np.fft.rfftfreq(nn, 1 / sr2); f0 = 343.0 / (2 * dw); gain = np.ones_like(f)
        for kq in range(1, 6): gain += amt_v * (2.2 / kq) * np.exp(-0.5 * ((f - kq * f0) / (0.06 * kq * f0 + 25)) ** 2)
        gain *= 1 / (1 + (f / (5200 - 4300 * far)) ** 4); gain *= 1 / (1 + (140 / np.maximum(f, 1)) ** 2)
        wet = np.fft.irfft(Y * gain, nn)
        def fbcomb(x, d, g):
            d = max(1, int(d)); o = x.copy()
            for i0 in range(d, len(o), d): o[i0:i0 + d] += g * o[i0 - d:i0][:len(o[i0:i0 + d])]
            return o
        wet = fbcomb(wet, dw / 343.0 * sr2, 0.5 * amt_v); wet = wet + 0.35 * amt_v * (fbcomb(wet, 2 * dl / 343.0 * sr2, 0.45) - wet)
        wet = wet / max(1e-9, np.abs(wet).max())
        env_v = np.convolve(np.abs(np.concatenate([np.asarray(y, dtype=np.float64), np.zeros(nn - len(y))])), np.ones(int(0.03 * sr2)) / int(0.03 * sr2), "same"); env_v /= max(1e-9, env_v.max())
        knocks = []; kn = np.zeros(nn)
        if crawl > 0:
            tk = float(rg_v.uniform(0.05, 0.3)); 
            while tk < nn / sr2 - 0.12:
                knocks.append(round(tk, 3)); i0 = int(tk * sr2); L_ = min(nn - i0, int(0.35 * sr2)); tt = np.arange(L_) / sr2; a = float(rg_v.uniform(0.6, 1.0))
                part = sum(np.sin(2 * np.pi * fr * (1 + rg_v.uniform(-0.04, 0.04)) * tt + rg_v.uniform(0, 6)) * np.exp(-tt * dc) * w_ for fr, dc, w_ in [(170, 18, 1.0), (395, 26, 0.6), (683, 34, 0.45), (1127, 45, 0.3), (1810, 60, 0.18)])
                part += rg_v.standard_normal(L_) * np.exp(-tt * 300) * 0.8
                kn[i0:i0 + L_] += a * part
                tk += (1.0 / crawl) * float(rg_v.uniform(0.8, 1.2)) * (0.55 if len(knocks) % 2 else 1.45)   # knee, hand, knee, hand
            kn /= max(1e-9, np.abs(kn).max())
        out_v = wet * (1 - 0.25 * far) + kn * 0.22 * (1 - 0.65 * env_v) * (0.5 if far > 0 else 1.0)
        if far > 0: Z = np.fft.rfft(out_v); Z *= 1 / (1 + (f / 900) ** 4); out_v = np.fft.irfft(Z, nn) * (10 ** (-8 * far / 20))
        vent_t = {"knocks": knocks}
        y = (out_v / max(1e-6, np.abs(out_v).max()) * 0.9 * min(1.0, pk_v / 0.9 + 0.1) * (10 ** (-8 * far / 20) if far > 0 else 1)).astype(np.float32); sf.write(name, y, sr2)
    ghost_t = {}
    if L.get("ghost"):  # EP140 voices upgrade: GHOST. "ghost": amt 0..1 or {"amt": 0..1, "pre": reverse-swell seconds (default 0.45),
        # "oct": octave-down layer mix (default 0.55), "wob": vibrato depth ms (default 2.5), "tail": reverb seconds (default 2.2), "seed"}.
        # (1) Reverse reverb: the line is reversed, convolved with a decaying noise burst and reversed back, so every word is sucked in
        # by a rising "hhhwoo" swell before it starts (the voice itself is delayed by "pre"). (2) A rubberband octave-down copy under the
        # voice (the deep second throat). (3) Slow 5 Hz vibrato through a modulated delay and a 0.7 Hz amplitude drift. (4) Breathy air:
        # band noise following the voice envelope. (5) A long, dark (low-passed) reverb tail. The page gets "ghost": {"pre": s} so the
        # mouth/sheet can start with the swell.
        gw = L["ghost"] if isinstance(L["ghost"], dict) else {"amt": float(L["ghost"])}; amt_g = float(gw.get("amt", 0.9)); pre = float(gw.get("pre", 0.45))
        octm = float(gw.get("oct", 0.55)); wob = float(gw.get("wob", 2.5)); tail_g = float(gw.get("tail", 2.2))
        rg_g = np.random.default_rng(int(gw.get("seed", __import__("zlib").crc32(("ghost" + L["text"]).encode()))))
        y0 = np.asarray(y, dtype=np.float64); pk_g = float(np.abs(y0).max()) or 1; npre = int(pre * sr2); ntail = int(tail_g * sr2)
        sf.write("ghost_in.wav", y0.astype(np.float32), sr2)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "ghost_in.wav", "-af", f"rubberband=pitch=0.5,aresample={sr2}", "-ac", "1", "ghost_oct.wav"], check=True)
        oc, _ = sf.read("ghost_oct.wav"); oc = np.asarray(oc, dtype=np.float64)[:len(y0)]; oc = np.pad(oc, (0, len(y0) - len(oc)))
        nn = npre + len(y0) + ntail; tt = np.arange(nn) / sr2
        dry = np.zeros(nn); dry[npre:npre + len(y0)] = y0 + octm * amt_g * oc / max(1e-9, np.abs(oc).max()) * pk_g
        d = (wob / 1000 * sr2) * (1 + np.sin(2 * np.pi * 5.0 * tt)) * amt_g + 2; idx = np.clip(np.arange(nn) - d, 0, nn - 1); i0 = idx.astype(int); fr_ = idx - i0; i1 = np.minimum(i0 + 1, nn - 1)
        vib = dry[i0] * (1 - fr_) + dry[i1] * fr_; vib *= 1 - 0.18 * amt_g * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * tt))
        def irn(sec, lp):
            n_ = int(sec * sr2); ir = rg_g.standard_normal(n_) * np.exp(-np.arange(n_) / sr2 * 5.5 / sec); Z = np.fft.rfft(ir); f_ = np.fft.rfftfreq(n_, 1 / sr2); Z *= 1 / (1 + (f_ / lp) ** 2); ir = np.fft.irfft(Z, n_); return ir / max(1e-9, np.sqrt((ir ** 2).sum()))
        def conv(x, ir): L_ = len(x) + len(ir) - 1; nf = 1 << (L_ - 1).bit_length(); return np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(ir, nf), nf)[:len(x)]
        rev_in = np.zeros(nn); rev_in[npre:npre + len(y0)] = y0[::-1][::-1]
        swell = conv(dry[::-1], irn(max(0.2, pre * 1.6), 3000))[::-1]; swell[npre + len(y0):] *= 0
        tailr = conv(vib, irn(tail_g, 1800))
        env_g = np.convolve(np.abs(dry), np.ones(int(0.04 * sr2)) / int(0.04 * sr2), "same"); env_g /= max(1e-9, env_g.max())
        Z = np.fft.rfft(rg_g.standard_normal(nn)); f_ = np.fft.rfftfreq(nn, 1 / sr2); Z[(f_ < 900) | (f_ > 6000)] = 0; air = np.fft.irfft(Z, nn); air /= max(1e-9, np.abs(air).max())
        nz = lambda x: x / max(1e-9, np.abs(x).max())
        out_g = nz(vib) * 0.8 + amt_g * (0.55 * nz(swell) + 0.45 * nz(tailr) + 0.12 * air * env_g)
        ghost_t = {"pre": round(pre, 3)}
        y = (out_g / max(1e-6, np.abs(out_g).max()) * 0.9 * min(1.0, pk_g / 0.9 + 0.1)).astype(np.float32); sf.write(name, y, sr2)
    robot_t = {}
    if L.get("robot"):  # EP143 voices upgrade: ROBOT (channel vocoder). "robot": amt 0..1 or {"amt": 0..1, "f0": carrier Hz (default 105),
        # "bands": vocoder bands (default 20), "ring": ring-mod Hz (default 0 = off), "crush": rbits (default 6), "chirp": true/false, "glide":
        # semitones the carrier falls over the line (default 0; a "power down"), "seed"}. (1) A real channel vocoder: the voice is split by
        # STFT into log-spaced bands, each band's envelope (smoothed over ~12 ms) modulates the same band of a buzzy carrier (sawtooth
        # f0 + a fifth + an octave, slightly detuned, plus a little noise for the consonants), so the words keep their shape but lose
        # the human pitch: a flat, monotone machine. (2) Optional ring modulation for a metallic/Dalek edge. (3) Bitcrush + 8 kHz sample
        # rhold for the cheap-speaker grit. (4) 12 % of the dry voice stays under it for intelligibility. (5) "chirp": a two-tone
        # "bee-boop" data chirp before the line. The page gets "robot": {"chirp": s} (voice offset).
        rw = L["robot"] if isinstance(L["robot"], dict) else {"amt": float(L["robot"])}; amt_r = float(rw.get("amt", 1.0)); f0r = float(rw.get("f0", 105))
        rnb = int(rw.get("bands", 20)); ringf = float(rw.get("ring", 0)); rbits = int(rw.get("crush", 6)); glide = float(rw.get("glide", 0)); chirp = bool(rw.get("chirp", False))
        rg_r = np.random.default_rng(int(rw.get("seed", __import__("zlib").crc32(("robot" + L["text"]).encode()))))
        y0 = np.asarray(y, dtype=np.float64); pk_r = float(np.abs(y0).max()) or 1; rnn = len(y0); rtt = np.arange(rnn) / sr2
        fr_c = f0r * 2 ** (-glide * (rtt / max(rtt[-1], 1e-3)) / 12)
        def saw(fr): ph = np.cumsum(fr) / sr2; return 2 * (ph - np.floor(ph + 0.5))
        rcar = saw(fr_c) + 0.6 * saw(fr_c * 1.4983 * 1.003) + 0.5 * saw(fr_c * 2.002) + 0.08 * rg_r.standard_normal(rnn)
        rhop = 256; rwin = 1024; w_ = np.hanning(rwin); npad = rnn + rwin
        def stft(x): x = np.pad(x, (rwin // 2, rwin)); fr = [np.fft.rfft(x[ri_:ri_ + rwin] * w_) for ri_ in range(0, len(x) - rwin, rhop)]; return np.array(fr)
        Xv = stft(y0); Xc = stft(rcar); rfq = np.fft.rfftfreq(rwin, 1 / sr2)
        redges = np.geomspace(80, 7500, rnb + 1); rY = np.zeros_like(Xc)
        for rb_ in range(rnb):
            m_ = (rfq >= redges[rb_]) & (rfq < redges[rb_ + 1])
            if not m_.any(): continue
            ev = np.sqrt((np.abs(Xv[:, m_]) ** 2).mean(1)); ec = np.sqrt((np.abs(Xc[:, m_]) ** 2).mean(1)) + 1e-9
            ev = np.convolve(ev, np.ones(3) / 3, "same"); rY[:, m_] = Xc[:, m_] * (ev / ec)[:, None]
        outv = np.zeros(rnn + 2 * rwin); nrm = np.zeros(rnn + 2 * rwin)
        for k_, rF_ in enumerate(rY): ri_ = k_ * rhop; outv[ri_:ri_ + rwin] += np.fft.irfft(rF_, rwin) * w_; nrm[ri_:ri_ + rwin] += w_ ** 2
        voc = (outv / np.maximum(nrm, 1e-6))[rwin // 2:rwin // 2 + rnn]
        if ringf > 0: voc = voc * (0.55 + 0.45 * np.sin(2 * np.pi * ringf * rtt))
        voc /= max(1e-9, np.abs(voc).max())
        rq_ = 2 ** (rbits - 1); rhold = max(1, int(sr2 / 8000)); rcr = np.repeat(np.round(voc[::rhold] * rq_) / rq_, rhold)[:rnn]
        mixv = (1 - 0.5 * amt_r) * voc + 0.5 * amt_r * rcr; mixv = mixv * amt_r + y0 / pk_r * (0.12 + (1 - amt_r) * 0.88)
        pre_r = 0.0
        if chirp:
            rnc = int(0.28 * sr2); rtc = np.arange(rnc) / sr2; rfc = np.where(rtc < 0.12, 1800, 1200) ; rch = 0.35 * np.sign(np.sin(2 * np.pi * np.cumsum(rfc) / sr2)) * (rtc % 0.14 < 0.11)
            pre_r = 0.32; mixv = np.concatenate([rch, np.zeros(int(0.04 * sr2)), mixv])
        robot_t = {"chirp": round(pre_r, 3)}
        y = (mixv / max(1e-6, np.abs(mixv).max()) * 0.9 * min(1.0, pk_r / 0.9 + 0.1)).astype(np.float32); sf.write(name, y, sr2)
    rew_t = {}
    if L.get("rewind"):  # EP146 voices upgrade: REWIND (tape spooled backwards). "rewind": amt 0..1 or {"amt": 0..1, "speed": top speed x
        # (default 3.2), "ramp": seconds to reach it (default 0.35), "fwd": true = fast-forward instead (not reversed), "hiss": tape noise 0..1
        # (default 0.35), "stop": true = a motor "clunk" at the end, "seed"}. (1) The line is reversed (unless fwd) and read with a
        # time-varying speed that accelerates from 1x to the top speed like a tape motor spinning up and slows at the very end: the pitch
        # rises and falls with it (classic rewind gibberish). (2) Wow & flutter: 0.7 Hz + 9 Hz speed wobble. (3) Tape hiss band noise and a
        # motor whirr whose pitch follows the speed. (4) Optional stop clunk. The page gets "rewind": {"dur": s, "fwd": bool}.
        ww = L["rewind"] if isinstance(L["rewind"], dict) else {"amt": float(L["rewind"])}; amt_w = float(ww.get("amt", 1.0)); top = float(ww.get("speed", 3.2)); ramp = float(ww.get("ramp", 0.35))
        fwd = bool(ww.get("fwd", False)); hiss_w = float(ww.get("hiss", 0.35)); stop_w = bool(ww.get("stop", True))
        rg_w = np.random.default_rng(int(ww.get("seed", __import__("zlib").crc32(("rewind" + L["text"]).encode()))))
        y0 = np.asarray(y, dtype=np.float64); pk_w = float(np.abs(y0).max()) or 1; src = y0 if fwd else y0[::-1]; ns = len(src)
        est = int(ns / top * 1.6) + sr2; tw = np.arange(est) / sr2
        spd = 1 + (top - 1) * np.clip(tw / max(ramp, 1e-3), 0, 1) ** 1.5
        spd *= 1 + 0.05 * np.sin(2 * np.pi * 0.7 * tw) + 0.025 * np.sin(2 * np.pi * 9 * tw)
        pos = np.cumsum(spd); n_out = int(np.searchsorted(pos, ns - 2)); n_out = max(1, min(n_out, est)); pos = pos[:n_out]; spd = spd[:n_out]
        tail_s = int(0.12 * sr2); fall = np.linspace(1, 0.25, tail_s) if n_out > tail_s else None
        i0w = np.clip(pos.astype(int), 0, ns - 2); frw = pos - i0w; outw = src[i0w] * (1 - frw) + src[i0w + 1] * frw
        if fall is not None: outw[-tail_s:] *= fall
        # anti-alias-ish: gentle low-pass that opens with speed (keeps the chipmunk bright but not harsh)
        Zw = np.fft.rfft(outw); fw_ = np.fft.rfftfreq(len(outw), 1 / sr2); Zw *= 1 / (1 + (fw_ / 9000) ** 4); outw = np.fft.irfft(Zw, len(outw))
        tt_w = np.arange(n_out) / sr2
        Zn = np.fft.rfft(rg_w.standard_normal(n_out)); fn_ = np.fft.rfftfreq(n_out, 1 / sr2); Zn[(fn_ < 2000) | (fn_ > 9000)] = 0; hs = np.fft.irfft(Zn, n_out); hs /= max(1e-9, np.abs(hs).max())
        whirr = np.sin(2 * np.pi * np.cumsum(140 * spd) / sr2) * 0.5 + 0.25 * np.sin(2 * np.pi * np.cumsum(280 * spd) / sr2)
        outw = outw / pk_w * 0.85 + amt_w * (hiss_w * 0.18 * hs + 0.07 * whirr * np.clip(spd / top, 0, 1))
        if stop_w:
            nk_ = int(0.18 * sr2); tk_ = np.arange(nk_) / sr2; clunk = np.sin(2 * np.pi * (70 - 80 * tk_) * tk_) * np.exp(-tk_ * 30) * 0.8 + 0.3 * rg_w.standard_normal(nk_) * np.exp(-tk_ * 90)
            outw = np.concatenate([outw, clunk])
        rew_t = {"dur": round(len(outw) / sr2, 3), "fwd": fwd}
        y = (outw / max(1e-6, np.abs(outw).max()) * 0.9 * min(1.0, pk_w / 0.9 + 0.1)).astype(np.float32); sf.write(name, y, sr2)
    strain_t = {}
    if L.get("strain"):  # EP149 voices upgrade: STRAIN (talking while lifting something far too heavy). "strain": amt 0..1 or {"amt": 0..1,
        # "grunt": true = a pressed "nnngh" before the line (default true), "huff": chance 0..1 of an effort breath between words (default
        # 0.8), "rise": extra pitch over the line in semitones (default 3), "relief": true = a "haaah" exhale after it, "seed"}.
        # (1) Words are found on a 10 ms energy envelope; between them a sharp exhale "huff" (band noise) and a held-breath gap are inserted
        # ("It's... so... HEAVY"). (2) Each word is pressed: resampled up by a pitch that climbs along the line (2-4 semitones) with a fast
        # 7.5 Hz effort tremble (amplitude + micro-delay). (3) Pressed phonation: soft tanh saturation + a 1-3 kHz presence lift. (4) The
        # grunt: glottal pulses (128 -> 150 Hz) through a 1.1 kHz low-pass with a swelling envelope and a throat-noise layer.
        # The page gets "strain": {"grunt": [t0, t1] | null, "huffs": [t...], "words": [[t0, t1]...], "dur"} to squeeze the face on effort.
        so = L["strain"] if isinstance(L["strain"], dict) else {"amt": float(L["strain"])}; amt_k = float(so.get("amt", 1.0))
        grunt_k = bool(so.get("grunt", True)); huff_p = float(so.get("huff", 0.8)); rise_k = float(so.get("rise", 3.0)); relief_k = bool(so.get("relief", False))
        rg_k = np.random.default_rng(int(so.get("seed", __import__("zlib").crc32(("strain" + L["text"]).encode()))))
        yk = np.asarray(y, dtype=np.float64); pk_k = float(np.abs(yk).max()) or 1; hk = int(0.01 * sr2)
        envk = np.array([np.sqrt(np.mean(yk[i:i + hk] ** 2)) for i in range(0, len(yk) - hk, hk)]); thk = 0.1 * (envk.max() or 1)
        # cut points: the (words-1) deepest envelope dips (Kokoro leaves almost no silence between words, so a gap detector finds one word)
        nw_k = max(1, len(L["text"].split())); es = np.convolve(envk, np.ones(3) / 3, "same"); cand = []
        act = np.where(es >= 0.25 * es.max())[0]; a_k, b_k = (int(act[0]), int(act[-1])) if len(act) else (0, len(es))
        for i in range(a_k + 8, b_k - 8):
            if es[i] == es[max(0, i - 6):i + 7].min() and es[i] < 0.55 * es.max(): cand.append(i)
        cand.sort(key=lambda i: es[i]); cuts = []
        for i in cand:
            if len(cuts) >= nw_k - 1: break
            if all(abs(i - c) >= 12 for c in cuts): cuts.append(i)
        cuts = sorted(cuts); bnd = [0] + [c * hk for c in cuts] + [len(yk)]; segs_k = [(bnd[i], bnd[i + 1]) for i in range(len(bnd) - 1)]
        if not segs_k: segs_k = [(0, len(yk))]
        def bp_k(n, lo, hi):
            Z = np.fft.rfft(rg_k.standard_normal(n)); f_ = np.fft.rfftfreq(n, 1 / sr2); Z[(f_ < lo) | (f_ > hi)] = 0; x = np.fft.irfft(Z, n); return x / max(1e-9, np.abs(x).max())
        def huff_k(d=0.16):
            n = int(d * sr2); tt = np.arange(n) / sr2; return bp_k(n, 350, 2200) * np.exp(-tt / (d * 0.35)) * np.minimum(1, tt / 0.012)
        out_k, words_k, huffs_k, gr_k, cur = [], [], [], None, 0
        if grunt_k:
            n = int(0.42 * sr2); tt = np.arange(n) / sr2; f0g = 128 + 22 * tt / tt[-1]; ph = np.cumsum(f0g) / sr2
            pul = (ph % 1.0) ** 3 * 2 - 0.5; Z = np.fft.rfft(pul); f_ = np.fft.rfftfreq(n, 1 / sr2); Z *= 1 / (1 + (f_ / 1100) ** 4); pul = np.fft.irfft(Z, n)
            g = (pul / max(1e-9, np.abs(pul).max()) + 0.25 * bp_k(n, 300, 1800)) * np.sin(np.pi * np.clip(tt / tt[-1], 0, 1)) ** 0.7 * (0.5 + 0.5 * tt / tt[-1])
            out_k += [g * 0.55 * pk_k, np.zeros(int(0.08 * sr2))]; gr_k = [0.0, round(n / sr2, 3)]; cur = n + int(0.08 * sr2)
        nseg = len(segs_k)
        for j, (a, b) in enumerate(segs_k):
            w = yk[a:b]; prog = j / max(1, nseg - 1); r = 2 ** ((1.5 * amt_k + rise_k * amt_k * prog) / 12)
            w = np.interp(np.arange(0, len(w) - 1, r), np.arange(len(w)), w); tw = np.arange(len(w)) / sr2
            trem = 1 - 0.22 * amt_k * (0.5 + 0.5 * np.sin(2 * np.pi * 7.5 * tw + rg_k.random() * 6))
            dl = 0.0006 * amt_k * sr2 * (1 + np.sin(2 * np.pi * 7.5 * tw + 1.1)); w = np.interp(np.arange(len(w)) - dl, np.arange(len(w)), w) * trem
            words_k.append([round(cur / sr2, 3), round((cur + len(w)) / sr2, 3)]); out_k.append(w); cur += len(w)
            if j < nseg - 1:
                if rg_k.random() < huff_p:
                    hf = huff_k(0.13 + 0.06 * rg_k.random()) * 0.35 * pk_k * amt_k; gap = np.zeros(int((0.05 + 0.08 * rg_k.random()) * sr2))
                    huffs_k.append(round((cur + len(gap)) / sr2, 3)); out_k += [gap, hf]; cur += len(gap) + len(hf)
                gap2 = np.zeros(int((0.06 + 0.1 * amt_k * rg_k.random()) * sr2)); out_k.append(gap2); cur += len(gap2)
        if relief_k:
            n = int(0.7 * sr2); tt = np.arange(n) / sr2; rel = bp_k(n, 300, 1700) * np.exp(-tt / 0.3) * np.minimum(1, tt / 0.04)
            gap = np.zeros(int(0.12 * sr2)); out_k += [gap, rel * 0.4 * pk_k]; huffs_k.append(round((cur + len(gap)) / sr2, 3)); cur += len(gap) + n
        yk = np.concatenate(out_k); dr = 1 + 2.5 * amt_k; yk = 0.6 * yk + 0.4 * np.tanh(yk / pk_k * dr) / np.tanh(dr) * pk_k
        Zk = np.fft.rfft(yk); f_ = np.fft.rfftfreq(len(yk), 1 / sr2); Zk *= 1 + 0.5 * amt_k * np.exp(-((f_ - 2000) / 900) ** 2); yk = np.fft.irfft(Zk, len(yk))
        strain_t = {"grunt": gr_k, "huffs": huffs_k, "words": words_k, "dur": round(len(yk) / sr2, 3)}
        y = (yk / max(1e-6, np.abs(yk).max()) * 0.9 * min(1.0, pk_k / 0.9 + 0.1)).astype(np.float32); sf.write(name, y, sr2)
    tin_t = {}
    if L.get("tincan"):  # EP152 voices upgrade: TIN CAN PHONE (two cans and a string). "tincan": amt 0..1 or {"amt": 0..1, "tension":
        # 0..1 (default 0.7; tighter string = brighter, less rattle), "twang": true = a string pluck before the line (default true), "seed"}.
        # (1) The voice is band-passed hard (cn_lo 350 .. cn_hi 2400-3200 Hz by tension) and runs through the CAN: three sharp metal
        # resonances (~1.05, 2.1, 3.3 kHz, high Q) plus a 1.3 ms comb from the can's bottom. (2) The STRING: a buzzy rattle (noise
        # chopped at 90-140 Hz) that follows the speech envelope, stronger on a slack string. (3) Small flutter as the string sways.
        # (4) A twang: a plucked-string tone (Karplus-Strong at ~180 Hz) with a can thud. The page gets "tincan": {"twang": s} = the
        # line's own start after the pluck.
        tc = L["tincan"] if isinstance(L["tincan"], dict) else {"amt": float(L["tincan"])}; amt_c = float(tc.get("amt", 1.0)); ten = float(tc.get("tension", 0.7)); tw_on = bool(tc.get("twang", True))
        rg_c = np.random.default_rng(int(tc.get("seed", __import__("zlib").crc32(("tincan" + L["text"]).encode()))))
        yc = np.asarray(y, dtype=np.float64); pk_c = float(np.abs(yc).max()) or 1; nc_ = len(yc); tcn = np.arange(nc_) / sr2
        Zc = np.fft.rfft(yc); fc_ = np.fft.rfftfreq(nc_, 1 / sr2); hi_c = 2400 + 800 * ten
        band = 1 / (1 + (350 / np.maximum(fc_, 1)) ** 4) / (1 + (fc_ / hi_c) ** 6)
        res = sum(g_ / (1 + ((fc_ - f0_) / (f0_ / 18)) ** 2) for f0_, g_ in ((1050, 2.2), (2100, 1.5), (3300, 1.0)))
        Zc = Zc * band * (0.35 + res); yw = np.fft.irfft(Zc, nc_)
        dcm = int(0.0013 * sr2); yw[dcm:] += 0.45 * yw[:-dcm]
        envc = np.convolve(np.abs(yc), np.ones(int(0.02 * sr2)) / int(0.02 * sr2), "same"); envc /= max(1e-9, envc.max())
        chop = (np.sin(2 * np.pi * np.cumsum(90 + 50 * rg_c.random() + 0 * tcn) / sr2) > 0.3).astype(float)
        Zn = np.fft.rfft(rg_c.standard_normal(nc_)); Zn[(fc_ < 900) | (fc_ > 4000)] = 0; buzz = np.fft.irfft(Zn, nc_); buzz /= max(1e-9, np.abs(buzz).max())
        rat = buzz * chop * envc * (0.08 + 0.25 * (1 - ten)) * amt_c
        yw = yw / max(1e-9, np.abs(yw).max()); yw = yw * (1 + 0.12 * amt_c * np.sin(2 * np.pi * 3.3 * tcn)) + rat
        yw = amt_c * yw + (1 - amt_c) * yc / pk_c
        pre_c = 0.0
        if tw_on:
            ntw = int(0.42 * sr2); per = int(sr2 / (170 + 30 * ten)); buf = rg_c.uniform(-1, 1, per); outt = np.zeros(ntw)
            for i in range(ntw): outt[i] = buf[i % per]; buf[i % per] = 0.5 * (buf[i % per] + buf[(i + 1) % per]) * 0.996
            th = np.sin(2 * np.pi * 140 * np.arange(ntw) / sr2) * np.exp(-np.arange(ntw) / (0.03 * sr2)); outt = 0.6 * outt / max(1e-9, np.abs(outt).max()) + 0.4 * th
            yw = np.concatenate([outt * 0.55, np.zeros(int(0.06 * sr2)), yw]); pre_c = round((ntw + int(0.06 * sr2)) / sr2, 3)
        tin_t = {"twang": pre_c}
        y = (yw / max(1e-6, np.abs(yw).max()) * 0.85 * min(1.0, pk_c / 0.9 + 0.1)).astype(np.float32); sf.write(name, y, sr2)
    kz_t = {}
    if L.get("kazoo"):  # EP155 voices upgrade: KAZOO. "kazoo": amt 0..1 or {"amt": 0..1, "up": semitones the hum sits above the voice
        # (default 3), "buzz": 0..1 membrane rasp (default 0.7), "mix": 0..1 how much of the natural voice stays under it (default 0.2)}.
        # The line is HUMMED through a kazoo: f0 is tracked every 10 ms (autocorrelation, as autotune), a buzzy membrane carrier follows it
        # (a hard-clipped pulse with even + odd harmonics, a little nasal noise rasp locked to each cycle, 5.5 Hz vibrato), and the carrier
        # is shaped frame by frame with the voice's cepstrally smoothed spectral envelope (so the words are still half-readable), then
        # pushed through the kazoo tube: a nasal 1.2-3.4 kHz band, three resonances and a 0.9 ms comb. Unvoiced bits (s, t) pass as a
        # thin buzz. The page gets "kazoo": {"voiced": share of voiced frames}.
        kz = L["kazoo"] if isinstance(L["kazoo"], dict) else {"amt": float(L["kazoo"])}; amt_k = float(kz.get("amt", 1.0)); up_k = float(kz.get("up", 3)); bz_k = float(kz.get("buzz", 0.7)); mix_k = float(kz.get("mix", 0.2))
        yk_ = np.asarray(y, dtype=np.float64); pk_k = float(np.abs(yk_).max()) or 1; nk_ = len(yk_)
        Xk = np.fft.rfft(yk_); fk_ = np.fft.rfftfreq(nk_, 1 / sr2); Xk[fk_ > 900] = 0; lpk = np.fft.irfft(Xk, nk_)
        hopk = int(0.01 * sr2); wink = int(0.04 * sr2); lok, hik = int(sr2 / 520), int(sr2 / 70); f0k = []; rmk = []
        for ik in range(0, nk_ - wink, hopk):
            frk = lpk[ik:ik + wink] * np.hanning(wink); rmk.append(np.sqrt(np.mean(yk_[ik:ik + wink] ** 2))); ack = np.correlate(frk, frk, "full")[wink - 1:]
            if ack[0] <= 1e-9: f0k.append(0); continue
            sgk = ack[lok:hik] / ack[0]; jk = int(np.argmax(sgk)); f0k.append(sr2 / (lok + jk) if sgk[jk] > 0.4 else 0)
        rmk = np.array(rmk); f0k = np.array(f0k); f0k[rmk < 0.05 * (rmk.max() or 1)] = 0
        f0km = f0k.copy()
        for ik in range(1, len(f0k) - 1):
            w3k = [v_ for v_ in f0k[max(0, ik - 2):ik + 3] if v_ > 0]; f0km[ik] = float(np.median(w3k)) if len(w3k) >= 2 else 0
        vmk = (f0km > 0).astype(float); lastk = np.median(f0km[f0km > 0]) if (f0km > 0).any() else 160.0
        tfk = np.arange(len(f0km)) * hopk / sr2; fill = f0km.copy()
        for ik in range(len(fill)):
            if fill[ik] <= 0: fill[ik] = lastk
            else: lastk = fill[ik]
        fsk = np.interp(np.arange(nk_) / sr2, tfk, np.convolve(fill, np.ones(5) / 5, "same")) * 2 ** (up_k / 12) * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * np.arange(nk_) / sr2))
        phk = np.cumsum(2 * np.pi * fsk / sr2); car = np.tanh(6 * (np.sin(phk) + 0.35 * np.sin(2 * phk + 0.6))) 
        rngk = np.random.default_rng(155); car += bz_k * 0.5 * rngk.standard_normal(nk_) * (0.5 + 0.5 * np.sin(phk)) ** 6
        # cross-synthesis: carrier shaped with the voice's smoothed envelope
        Nk = 1024; Hk = Nk // 4; wnk = np.hanning(Nk); outk = np.zeros(nk_ + Nk); nrm = np.zeros(nk_ + Nk)
        for st in range(0, nk_ - Nk, Hk):
            V_ = np.fft.rfft(yk_[st:st + Nk] * wnk); C_ = np.fft.rfft(car[st:st + Nk] * wnk)
            lv = np.log(np.abs(V_) + 1e-6); cep = np.fft.irfft(lv); cep[30:-30] = 0; envv = np.exp(np.fft.rfft(cep).real[:len(lv)])
            lc = np.log(np.abs(C_) + 1e-6); cepc = np.fft.irfft(lc); cepc[30:-30] = 0; envc_ = np.exp(np.fft.rfft(cepc).real[:len(lc)])
            Y_ = C_ / (envc_ + 1e-6) * envv; outk[st:st + Nk] += np.fft.irfft(Y_, Nk) * wnk; nrm[st:st + Nk] += wnk ** 2
        kzv = outk[:nk_] / np.maximum(nrm[:nk_], 1e-3)
        Zk = np.fft.rfft(kzv); fq = np.fft.rfftfreq(nk_, 1 / sr2)
        tube = 1 / (1 + (1200 / np.maximum(fq, 1)) ** 3) / (1 + (fq / 3400) ** 4) * (0.4 + sum(g_ / (1 + ((fq - f_) / (f_ / 10)) ** 2) for f_, g_ in ((1300, 1.6), (2200, 1.2), (3100, 0.8))))
        kzv = np.fft.irfft(Zk * tube, nk_); cmb = int(0.0009 * sr2); kzv[cmb:] += 0.5 * kzv[:-cmb]
        vmS = np.interp(np.arange(nk_) / sr2, tfk, np.convolve(vmk, np.ones(5) / 5, "same"))
        kzv = kzv / max(1e-9, np.abs(kzv).max()) * (0.25 + 0.75 * vmS); yn_ = yk_ / pk_k
        ykz = amt_k * (kzv + mix_k * yn_) + (1 - amt_k) * yn_
        kz_t = {"voiced": round(float(vmk.mean()), 3)}
        y = (ykz / max(1e-6, np.abs(ykz).max()) * 0.85 * min(1.0, pk_k / 0.9 + 0.1)).astype(np.float32); sf.write(name, y, sr2)
    cry_t = []
    if L.get("cry"):  # EP110 voices upgrade: CRY (bawling). "cry": amt 0..1 or {"amt": 0..1, "sobs": n per gap, "wail": seconds}.
        # (1) Tearful wobble: an irregular 6-8 Hz pitch shake (modulated fractional delay) + amplitude tremble, growing along the line.
        # (2) Voice cracks: 2-3 short upward pitch breaks (a fast delay ramp = +~25 % pitch for ~90 ms) on loud frames.
        # (3) Sob in-breaths: in the two deepest word gaps, n stuttered voiced inhales "hu-hu-huh" (breathy /u/ with a rising f0, noisy).
        # (4) A synthesized wail tail "waaa-aah": /u/->/a/ formant glide, f0 from x1.9 falling to x1.3 with a wide 5 Hz vibrato and two
        #     sob dips, then a wet sniffle. (5) "cry": [[t0, t1], ...] of every sob and the wail goes to the JSON so heads/shoulders heave.
        cw = L["cry"] if isinstance(L["cry"], dict) else {"amt": float(L["cry"])}; amt_c = float(cw.get("amt", 1.0))
        rg_c = np.random.default_rng(__import__("zlib").crc32(("cry" + L["text"]).encode())); yv = np.asarray(y, dtype=np.float64); pk_c = float(np.abs(yv).max()) or 1
        f0c_ = f0_of(yv.astype(np.float32), sr2) or 160.0
        def bpn_c(n, lo, hi):
            X = np.fft.rfft(rg_c.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / sr2); X[(f < lo) | (f > hi)] = 0; z = np.fft.irfft(X, n); return z / max(1e-9, np.abs(z).max())
        def vowel(f0a, f0b_, dur, Fa, Fb, vib=0.0, breath=0.3):
            nv = int(dur * sr2); u = np.arange(nv) / nv; tq = np.arange(nv) / sr2
            f0 = (f0a + (f0b_ - f0a) * u) * (1 + vib * np.sin(2 * np.pi * 5.0 * tq + 2 * np.sin(2 * np.pi * 0.9 * tq)))
            ph = 2 * np.pi * np.cumsum(f0) / sr2; v = np.zeros(nv); F = [Fa[i] + (Fb[i] - Fa[i]) * u for i in range(3)]
            for kh in range(1, 31):
                fk = kh * f0; a = (np.exp(-((fk - F[0]) / 150) ** 2) + 0.6 * np.exp(-((fk - F[1]) / 190) ** 2) + 0.25 * np.exp(-((fk - F[2]) / 260) ** 2) + 0.03) / kh ** 0.6
                v += a * np.sin(kh * ph) * (fk < 6000)
            return v / max(1e-9, np.abs(v).max()) + bpn_c(nv, 600, 4000) * breath
        # (1) wobble
        nn = len(yv); tt_ = np.arange(nn) / sr2; grow = 0.4 + 0.6 * (np.arange(nn) / nn)
        lfo = np.sin(2 * np.pi * 6.5 * tt_ + 1.2 * np.sin(2 * np.pi * 1.3 * tt_)); D = (0.0008 + 0.0014 * amt_c) * sr2 * grow
        dl = D * (1 + lfo)
        # (2) cracks on loud frames
        fr = int(0.01 * sr2); rms = np.array([np.sqrt(np.mean(yv[i:i + fr] ** 2)) for i in range(0, max(fr, nn - fr), fr)])
        loud = np.where(rms > 0.5 * rms.max())[0]
        for ci in (rg_c.choice(loud, size=min(len(loud), 2 + int(amt_c > 0.6)), replace=False) if len(loud) else []):
            a0 = ci * fr; L_ = int(0.09 * sr2); idx = np.arange(a0, min(nn, a0 + L_)); dl[idx] += 0.25 * (idx - a0) * np.sin(np.pi * (idx - a0) / L_) ** 0.3
        yv = np.interp(np.arange(nn) - dl, np.arange(nn), yv) * (1 - 0.35 * amt_c * grow * (0.5 + 0.5 * np.sin(2 * np.pi * 7.3 * tt_)))
        # (3) sobs in the two deepest gaps
        segs = []; nsob = int(cw.get("sobs", 3))
        sm_ = np.convolve(rms, np.ones(7) / 7, mode="same"); cand = []
        for _ in range(2):
            lo_, hi_ = 8, len(sm_) - 8
            if hi_ <= lo_: break
            m_ = sm_.copy(); m_[:lo_] = 9; m_[hi_:] = 9
            for c_ in cand: m_[max(0, c_ - 30):c_ + 30] = 9
            c_ = int(np.argmin(m_))
            if m_[c_] < 0.25 * rms.max(): cand.append(c_)
        cuts = sorted(c_ * fr for c_ in cand); parts, prev, shift = [], 0, 0
        for cut in cuts:
            fd = int(0.008 * sr2); a_ = yv[prev:cut].copy(); a_[-fd:] *= np.linspace(1, 0, fd); parts.append(a_); tcur = sum(len(q) for q in parts)
            for i in range(nsob):
                d_ = 0.09 + 0.03 * rg_c.random(); hu = vowel(f0c_ * (1.5 + 0.15 * i), f0c_ * (1.7 + 0.15 * i), d_, (330, 800, 2300), (360, 900, 2400), 0, 0.8)
                e_ = np.sin(np.pi * np.arange(len(hu)) / len(hu)) ** 0.7; hu *= e_ * (0.45 + 0.1 * i)
                segs.append([tcur / sr2, (tcur + len(hu)) / sr2]); g_ = np.zeros(int((0.04 + 0.03 * rg_c.random()) * sr2)); parts += [hu * pk_c, g_]; tcur += len(hu) + len(g_)
            prev = cut
        b_ = yv[prev:].copy()
        if cuts: fd = int(0.008 * sr2); b_[:fd] *= np.linspace(0, 1, fd)
        yv = np.concatenate(parts + [b_])
        # (4) wail + sniffle
        wl = float(cw.get("wail", 0.6 + 0.6 * amt_c))
        if wl > 0:
            gap = np.zeros(int(0.06 * sr2)); w_ = vowel(f0c_ * 1.9, f0c_ * 1.3, wl, (350, 750, 2300), (850, 1250, 2600), 0.045, 0.25)
            u = np.arange(len(w_)) / len(w_); env_ = np.minimum(1, u / 0.12) * (1 - u) ** 0.8 * (1 - 0.55 * np.exp(-((u - 0.45) / 0.05) ** 2) - 0.55 * np.exp(-((u - 0.72) / 0.05) ** 2))
            w_ = w_ * env_ * 0.85; t0w = len(yv) + len(gap); segs.append([t0w / sr2, (t0w + len(w_)) / sr2])
            ns = int(0.28 * sr2); us = np.arange(ns) / ns; sn = bpn_c(ns, 1500, 6000) * np.sin(np.pi * us) ** 2 * (0.4 + 0.6 * us) * 0.35
            yv = np.concatenate([yv, gap, w_ * pk_c, np.zeros(int(0.08 * sr2)), sn * pk_c])
        cry_t[:] = [[round(a, 3), round(b, 3)] for a, b in segs]
        y = (yv / max(1e-6, np.abs(yv).max()) * 0.9).astype(np.float32); sf.write(name, y, sr2)
    if ny is None: ny = len(y)
    n = sr2 // 30
    env = [float(np.sqrt(np.mean(y[i:i + n] ** 2))) for i in range(0, ny, n)]   # EP74: the mouth/caption track ends with the dry line
    m = max(env) or 1; env = [round(min(1, e / m * 1.2), 2) for e in env]
    # EP33: mouth width track from the spectral centroid per frame: bright sounds (ee, s) -> wide, dark (oo, oh) -> round
    wid = []
    for i in range(0, ny, n):
        fr = y[i:i + n]
        if len(fr) < 64 or np.sqrt(np.mean(fr ** 2)) < 0.02 * m: wid.append(0); continue
        sp = np.abs(np.fft.rfft(fr * np.hanning(len(fr)))); fq = np.fft.rfftfreq(len(fr), 1 / sr2); band = (fq > 150) & (fq < 6000)
        c = float((sp[band] * fq[band]).sum() / max(1e-9, sp[band].sum())); wid.append(round(max(-1, min(1, (c - 1700) / 1300)), 2))
    wid = [round((wid[max(0, i - 1)] + 2 * wid[i] + wid[min(len(wid) - 1, i + 1)]) / 4, 2) for i in range(len(wid))]
    out.setdefault(who, []).append({"t0": L["t0"], "env": env, "wid": wid, "wav": name, **({"echo": echo_t} if echo_t else {}), **({"hic": hic_t} if hic_t else {}), **({"yawn": yawn_t} if yawn_t else {}), **({"laugh": laugh_t} if laugh_t else {}), **({"sneeze": sneeze_t} if sneeze_t else {}), **({"cry": cry_t} if cry_t else {}), **({"slowmo": slow_t} if slow_t else {}), **({"helium": helium_t} if helium_t else {}), **({"bumpy": bump_t} if bump_t else {}), **({"windy": wind_t} if wind_t else {}), **({"puff": puff_t} if puff_t else {}), **({"phone": phone_t} if phone_t else {}), **({"helmet": helmet_t} if helmet_t else {}), **({"fan": fan_t} if fan_t else {}), **({"vent": vent_t} if vent_t else {}), **({"ghost": ghost_t} if ghost_t else {}), **({"robot": robot_t} if robot_t else {}), **({"rewind": rew_t} if rew_t else {}), **({"strain": strain_t} if strain_t else {}), **({"tincan": tin_t} if tin_t else {}), **({"kazoo": kz_t} if kz_t else {})})
    for w in L.get("with", []): out.setdefault(w, []).append({"t0": L["t0"], "env": env, "wid": wid, "wav": name})  # mouths of the whole group move
    print(name, v["voice"], f"{len(y)/sr2:.2f}s at {L['t0']}", L.get("fx", ""))
for who in out: out[who].sort(key=lambda x: x["t0"])
open(sys.argv[2] if len(sys.argv) > 2 else "vo.js", "w").write("const VO = " + json.dumps(out) + ";\n")
