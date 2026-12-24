# usage: python3 build_vo.py synth|time <workdir>   synth = make the voices (4 at a time), time = only move the lines (after changing offsets)
import json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lines import SCENES, R, VOICES
mode, wd = sys.argv[1], sys.argv[2]; st = {}; t = 0
for n, d in SCENES: st[n] = t; t += d
mk = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../.claude/skills/better-fruits-episode/scripts/make_vo.py")
if mode == "synth":
    ps = []
    for j in range(4):
        d = f"{wd}/vj{j}"; os.makedirs(d, exist_ok=True)
        L = [{"who": w, "t0": i, "text": tx, **o} for i, (s, off, w, cap, tx, o) in enumerate(R) if i % 4 == j]
        json.dump({"voices": VOICES, "prefix": f"{wd}/lf{j}", "room": "room", "lines": L}, open(f"{d}/v.json", "w")); ps.append(subprocess.Popen(["python3", mk, "v.json", "vo.js"], cwd=d, stdout=subprocess.DEVNULL))
    assert all(p.wait() == 0 for p in ps)
    al = {}
    for j in range(4):
        for w, ls in json.loads(open(f"{wd}/vj{j}/vo.js").read()[len("const VO = "):-2]).items():
            for l in ls: al[int(l["t0"])] = l
    json.dump(al, open(f"{wd}/lf1_vo_raw.json", "w"))
al = {int(k): v for k, v in json.load(open(f"{wd}/lf1_vo_raw.json")).items()}; VO = {}; prev = None
for i, (s, off, w, cap, tx, o) in enumerate(R):
    l = dict(al[i]); l["t0"] = round(st[s] + off, 3); l["cap"] = cap; l["sh"] = 1 if "shout" in o.get("fx", "") else 0; VO.setdefault(w, []).append(l); e = l["t0"] + len(l["env"]) / 30
    gap = l["t0"] - prev if prev is not None else 0; prev = e
    print(f"{s:7} {off:5.1f} {e - l['t0']:4.1f}s gap {gap:5.1f} {'<<< OVERLAP' if gap < 0 else ''} {w} {cap}")
open(f"{wd}/lf1_vo.js", "w").write("const VO = " + json.dumps(VO) + ";\nconst SCN = " + json.dumps([[n, st[n], d] for n, d in SCENES]) + f", TOTAL = {t};\n"); print("total", t)
