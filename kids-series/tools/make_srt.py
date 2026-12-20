# usage: python3 make_srt.py voices.json vo.mjs out.srt  -> English subtitles, timed to the generated voice lines
import json, sys
cfg = json.load(open(sys.argv[1])); src = open(sys.argv[2]).read(); VO = json.loads(src.split("=", 1)[1].strip().rstrip(";"))
dur = {(w, round(L["t0"], 2)): len(L["env"]) / 30 for w, Ls in VO.items() for L in Ls}
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
def wrap(t, n=42):
    if len(t) <= n: return t
    words = t.split(); best = None
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:]); sc = max(len(a), len(b))
        if best is None or sc < best[0]: best = (sc, a + "\n" + b)
    return best[1]
lines = sorted(cfg["lines"], key=lambda L: L["t0"]); out = []
for i, L in enumerate(lines):
    t0 = L["t0"]; t1 = t0 + dur.get((L["who"], round(t0, 2)), 1.5) + 0.25
    if i + 1 < len(lines): t1 = min(t1, lines[i + 1]["t0"] - 0.05)
    out.append(f"{i + 1}\n{ts(t0)} --> {ts(t1)}\n{wrap(L['text'])}\n")
open(sys.argv[3], "w").write("\n".join(out)); print(len(out), "cues")
