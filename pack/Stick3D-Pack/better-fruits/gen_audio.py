# usage: python3 gen_audio.py N spec.json  -> eN_sections.json, eN_audio.json (vo from voicesN.json, reacts, extra sfx)
import json, subprocess, sys
N = sys.argv[1]; spec = json.load(open(sys.argv[2]))
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'
json.dump(spec['sections'], open(f'e{N}_sections.json', 'w'))
v = json.load(open(f'voices{N}.json')); cnt = {}; sfx = []; mv = [[0, 2, 0.25], [28.6, 30, 0.25]]
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vo{N}_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    sfx.append([fn, L['t0'], 1.0] + ([L['pan']] if 'pan' in L else [])); mv.append([L['t0'] - 0.1, L['t0'] + d + 0.1, 0.3])
for r in spec.get('reacts', []): sfx.append([S + f"react_{r[0]}_{r[1]}.wav", r[2], 0.9] + r[3:4])
for e in spec['sfx']: sfx.append([e[0] if not e[0].startswith("/") else S + e[0][1:], e[1], e[2]] + list(e[3:4]))
json.dump({"sections": f"e{N}_sections.json", "dur": 30, "default_vol": 0.6, "music_vol": mv, "sfx": sfx}, open(f'e{N}_audio.json', 'w'))
