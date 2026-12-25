# usage: python3 vo.py synth|time <epdir> <workdir> : voices + timeline from <epdir>/lines.py (SCENES, R, VOICES). R rows: [scene, offset, who, caption (normal case), spoken text or "", options]
# writes <workdir>/vo.js (VO, SCN, TOTAL), <workdir>/subs.srt and prints gaps and overlaps
import json, os, re, subprocess, sys, hashlib
mode, ep, wd = sys.argv[1:4]; sys.path.insert(0, ep); from lines import SCENES, R, VOICES
H = os.path.dirname(os.path.abspath(__file__)); mk = f"{H}/../../.claude/skills/better-fruits-episode/scripts/make_vo.py"; st = {}; t = 0
for n, d in SCENES: st[n] = round(t, 3); t += d
if mode == "synth":
    ps = []
    for j in range(4):
        d = f"{wd}/vj{j}"; os.makedirs(d, exist_ok=True); L = [{"who": w, "t0": i, "text": tx or cap, **o} for i, (s, off, w, cap, tx, o) in enumerate(R) if i % 4 == j]
        json.dump({"voices": VOICES, "prefix": f"{wd}/l{j}", "room": "room", "lines": L}, open(f"{d}/v.json", "w")); ps.append(subprocess.Popen(["python3", os.path.abspath(mk), "v.json", "vo.js"], cwd=d, stdout=subprocess.DEVNULL))
    assert all(p.wait() == 0 for p in ps); al = {}
    for j in range(4):
        for w, ls in json.loads(open(f"{wd}/vj{j}/vo.js").read()[len("const VO = "):-2]).items():
            for l in ls: al[int(l["t0"])] = l
    json.dump(al, open(f"{wd}/vo_raw.json", "w"))
if mode == "one":  # python3 vo.py one <epdir> <workdir> <row>: redo a single line
    i = int(sys.argv[4]); s_, off, w, cap, tx, o = R[i]; d = f"{wd}/vone{i}"; os.makedirs(d, exist_ok=True); json.dump({"voices": VOICES, "prefix": f"{wd}/one{i}", "room": "room", "lines": [{"who": w, "t0": i, "text": tx or cap, **o}]}, open(f"{d}/v.json", "w"))
    subprocess.run(["python3", os.path.abspath(mk), "v.json", "vo.js"], cwd=d, check=True, stdout=subprocess.DEVNULL); al = json.load(open(f"{wd}/vo_raw.json")); al[str(i)] = [l for ls in json.loads(open(f"{d}/vo.js").read()[len("const VO = "):-2]).values() for l in ls][0]; json.dump(al, open(f"{wd}/vo_raw.json", "w"))
al = {int(k): v for k, v in json.load(open(f"{wd}/vo_raw.json")).items()}; VO = {}; prev = 0; ps = ""; srt = []
for i, (s, off, w, cap, tx, o) in enumerate(R):
    l = dict(al[i]); l["t0"] = round(st[s] + off, 3); l["cap"] = cap.upper(); l["sh"] = 1 if "shout" in o.get("fx", "") else 0; VO.setdefault(w, []).append(l); e = l["t0"] + len(l["env"]) / 30; gap = l["t0"] - prev; prev = e; end = st[s] + dict(SCENES)[s]
    print(f"{s:8}{off:5.1f} {e - l['t0']:4.1f}s gap {gap:5.1f} {'<<< OVERLAP' if gap < 0 else ''}{'<<< PAST SCENE' if e > end else ''} {w} {cap}"); srt.append([l["t0"], e + 0.3, cap])
ts = lambda x: "%02d:%02d:%02d,%03d" % (x // 3600, x % 3600 // 60, x % 60, round(x % 1 * 1000) % 1000)
for a, b in zip(srt, srt[1:]): a[1] = min(a[1], b[0] - 0.05)
open(f"{wd}/subs.srt", "w").write("\n".join(f"{i + 1}\n{ts(a)} --> {ts(b)}\n{c}\n" for i, (a, b, c) in enumerate(srt)))
open(f"{wd}/vo.js", "w").write("const VO = " + json.dumps(VO) + ";\nconst SCN = " + json.dumps([[n, st[n], d] for n, d in SCENES]) + f", TOTAL = {t};\n"); print("total", t, "lines", len(R))
