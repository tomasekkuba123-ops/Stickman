# usage: python3 visemes.py voices.json vo.mjs
# Adds phoneme-based mouth tracks to every voice line of a VO module (30 fps):
#   "oo"  0..1  rounded lips (o, u, w, sh)
#   "mbp" 0..1  lips closed (m, b, p) / lip bite (f, v)
#   "vw"  -1..1 viseme width (ee/s wide, oo narrow), blended with the spectral "wid" on the page
# Kokoro (this build) gives no phoneme timings, so the phonemes of the line's text are spread over
# its voiced frames by weight (vowels longer than consonants). The timing is approximate, not forced alignment.
import json, sys, re
from kokoro_onnx import Kokoro

k = Kokoro("/opt/tools/kokoro-v1.0.int8.onnx", "/opt/tools/voices-v1.0.bin")
cfg = json.load(open(sys.argv[1]))
src = open(sys.argv[2]).read()
pre, js = src.split("=", 1)
js = js.strip().rstrip(";")
VO = json.loads(js)

VOW = set("aeiouɑæʌɐəɚɛɪʊɔoɜ")
ROUND = set("oʊuɔw") | {"ʃ", "ʒ"}
WIDE = set("iɪeɛæsz")
CLOSED = set("mbp")
BITE = set("fv")

def visemes(ph):
    out = []
    for ch in ph:
        if ch in "ˈˌː ": continue
        if ch in ",.!?;:—-…": out.append(("pause", 0.8)); continue
        if ch in VOW: w = 2.2
        else: w = 1.0
        v = "round" if ch in ROUND else "wide" if ch in WIDE else "closed" if ch in CLOSED else "bite" if ch in BITE else ("open" if ch in VOW else "neutral")
        out.append((v, w))
    return out

texts = {(L["who"], round(L["t0"], 2)): L for L in cfg["lines"]}
for who, lines in VO.items():
    for L in lines:
        src_line = texts.get((who, round(L["t0"], 2)))
        env = L["env"]; n = len(env)
        oo = [0.0] * n; mbp = [0.0] * n; vw = [0.0] * n
        if not src_line: L["oo"], L["mbp"], L["vw"] = oo, mbp, vw; continue
        voice = cfg["voices"][who]["voice"]; lang = "en-gb" if voice.startswith("b") else "en-us"
        seq = [s for s in visemes(k.tokenizer.phonemize(src_line["text"], lang)) if s[0] != "pause"]
        m = max(env) or 1
        voiced = [i for i in range(n) if env[i] > 0.1 * m]
        if not seq or not voiced: L["oo"], L["mbp"], L["vw"] = oo, mbp, vw; continue
        tot = sum(w for _, w in seq); acc = 0; spans = []
        for v, w in seq: spans.append((v, acc / tot, (acc + w) / tot)); acc += w
        for j, i in enumerate(voiced):
            x = (j + 0.5) / len(voiced)
            for v, a, b in spans:
                if a <= x < b or (b >= 1 and x >= a):
                    if v == "round": oo[i] = 1.0; vw[i] = -0.7
                    elif v == "wide": vw[i] = 0.8
                    elif v == "closed": mbp[i] = 1.0
                    elif v == "bite": mbp[i] = 0.6; vw[i] = 0.3
                    elif v == "open": vw[i] = 0.1
                    break
        sm = lambda a: [round((a[max(0, i - 1)] + 2 * a[i] + a[min(n - 1, i + 1)]) / 4, 2) for i in range(n)]
        L["oo"], L["mbp"], L["vw"] = sm(oo), sm(mbp), sm(vw)

open(sys.argv[2], "w").write(pre + "= " + json.dumps(VO) + ";\n")
print("visemes ok:", {w: len(v) for w, v in VO.items()})
