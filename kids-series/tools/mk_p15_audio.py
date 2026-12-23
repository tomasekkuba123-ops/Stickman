# EP15 audio (rules in kids-series/CLAUDE.md): birthday party, jingle, signature sounds, music drops at tense moments (hiding), balloon squeaks and pops
import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'playful'), (2.8, 'soar'), (5.8, 'playful'), (19.6, 'quirky'), (24.4, 'tense'), (27.4, 'quirky'), (32.4, 'playful'), (39.0, 'soar'), (42.6, 'quirky'), (48.4, 'warm'), (51.6, 'tense'), (55.0, 'playful'), (62.8, 'soar'), (73.4, 'playful'), (76.6, 'mystery'), (88.5, 'soar'), (92.4, 'warm'), (113.4, 'playful'), (124.0, 'quirky'), (131.4, 'playful'), (138.6, 'soar'), (146.6, 'warm'), (153.6, 'mystery'), (156.0, 'playful'), (161.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep15_sections.json', 'w'))
v = json.load(open(S + 'voicesp15.json')); cnt = {}; sfx = []
mv = [[2.8, 5.8, 0.0], [25.8, 27.4, 0.0], [76.6, 88.4, 0.03], [104.6, 111.4, 0.05], [129.4, 130.9, 0.0], [156, 164, 0.13]]
SIG = {'bob': ('tap', 0.22), 'lili': ('ding', 0.16), 'klik': ('clack', 0.2), 'pip': ('peep', 0.2), 'nana': ('plink', 0.18), 'blu': ('blub', 0.2)}
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop15_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    sfx.append([fn, L['t0'], 1.3 if L['who'] != 'pip' else 1.45, L.get('pan', 0)])
    if not any(a <= L['t0'] <= b for a, b, z in mv if z <= 0.05): mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
    s, vol = SIG[L['who']]; sfx.append([K + s + '.wav', L['t0'] - 0.25, vol, L.get('pan', 0)])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
E('breeze8', 0.0, 0.08); E('jingle', 2.8, 0.75); E('gull', 14.0, 0.08, 0.6)
for t0 in (21.2, 22.6, 24.0): E('creak', t0 + 0.3, 0.3); E('thud', t0 + 0.35, 0.25)
E('creakb', 24.6, 0.35); E('wobble', 25.0, 0.3); E('creak', 25.6, 0.3); E('swish', 26.4, 0.5); E('clunk', 27.0, 0.5); E('clunk', 27.2, 0.4); E('thud', 27.4, 0.6); E('bonk', 27.45, 0.6); E('kids_ooh', 27.8, 0.2)
E('rustle', 34.4, 0.3); E('squeak', 34.7, 0.35); E('squeak', 35.1, 0.3); E('paper', 37.6, 0.4)
E('whirr', 39.0, 0.25); E('swish', 39.4, 0.4); E('squeak', 40.0, 0.3); E('kids_ooh', 40.4, 0.2); E('swish', 42.7, 0.3); E('plip', DROP := 43.35, 0.4)
E('boing', 45.6, 0.4); E('swish', 46.0, 0.4); E('flap', 46.4, 0.4); E('thud', 47.4, 0.45); E('paper', 47.8, 0.3)
E('sting', 51.8, 0.25); E('chime', 55.2, 0.3)
E('squeak', 63.0, 0.3); E('squeak', 63.4, 0.3); E('swish', 66.4, 0.25); E('rope', 69.6, 0.45); E('ding', 70.3, 0.2); E('rope', 71.8, 0.45); E('ding', 72.5, 0.2); E('kids_cheer', 73.6, 0.3)
E('tap', 77.0, 0.12); E('tap', 77.4, 0.12); E('rustle', 78.0, 0.2)
for k in range(8): E('tap', 76.2 + k * 0.55, 0.08, 0.5)
E('pop2', 88.4, 0.5); E('pop2', 88.6, 0.45); E('kids_cheer', 88.5, 0.7); E('chime', 88.6, 0.4); E('puff', 88.5, 0.4)
E('glow', 98.6, 0.3); E('chime', 102.6, 0.25); E('puff', BLOW := 111.4, 0.7); E('wind', 111.5, 0.2); E('kids_cheer', 111.8, 0.6); E('chime', 112.0, 0.35)
for k in range(6): E('munch', 117.8 + k * 0.6, 0.35)
for k in range(9): E('squeak', 124.8 + k * 0.62, 0.22 + 0.02 * k)
E('pop2', 130.8, 1.0); E('splat', 130.82, 0.5); E('bonk', 130.95, 0.6); E('kids_ooh', 131.2, 0.25)
for k in range(9): E('boing', 138.6 + k * 0.82, 0.15); E('tap', 138.9 + k * 0.82, 0.12)
E('kids_cheer', 139.0, 0.4); E('kids_cheer', 146.4, 0.3); E('paper', 152.9, 0.4); E('sting', 153.6, 0.3); E('sting', 156.0, 0.6)
json.dump({"sections": "ep15_sections.json", "music_engine": S + "kids_music.py", "dur": 163, "default_vol": 0.22, "music_vol": mv, "sfx": sfx}, open(S + 'ep15_audio.json', 'w'))
print(len(sfx))
