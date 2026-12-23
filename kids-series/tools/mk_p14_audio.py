# EP14 audio (rules in kids-series/CLAUDE.md): storm (rain, wind, synthesized thunder on every bolt), jingle, signature sounds, music drops at tense moments, sunny ending
import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'tense'), (2.8, 'soar'), (5.8, 'tense'), (16.4, 'playful'), (22.4, 'tense'), (27.0, 'quirky'), (33.8, 'playful'), (38.6, 'tense'), (41.0, 'quirky'), (49.8, 'mystery'), (53.6, 'warm'), (60.4, 'soar'), (66.0, 'tense'), (78.0, 'soar'), (90.4, 'warm'), (100.0, 'warm'), (110.6, 'soar'), (117.0, 'warm'), (125.4, 'playful'), (147.0, 'warm'), (153.0, 'quirky'), (156.0, 'playful'), (161.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep14_sections.json', 'w'))
v = json.load(open(S + 'voicesp14.json')); cnt = {}; sfx = []
mv = [[2.8, 5.8, 0.0], [23.4, 27.0, 0.0], [40.8, 41.4, 0.0], [70.6, 78.0, 0.04], [139.0, 139.8, 0.0], [156, 164, 0.13]]
SIG = {'bob': ('tap', 0.22), 'lili': ('ding', 0.16), 'klik': ('clack', 0.2), 'pip': ('peep', 0.2), 'nana': ('plink', 0.18), 'blu': ('blub', 0.2)}
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop14_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    sfx.append([fn, L['t0'], 1.35 if L['who'] != 'pip' else 1.5, L.get('pan', 0)])
    if not any(a <= L['t0'] <= b for a, b, z in mv if z <= 0.04): mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
    s, vol = SIG[L['who']]; sfx.append([K + s + '.wav', L['t0'] - 0.25, vol, L.get('pan', 0)])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
E('rain14', 0.0, 0.32); E('wind14', 0.0, 0.18); E('waves9', 0.0, 0.14); E('jingle', 2.8, 0.75)
for t0, far in [(3.6, 0), (23.0, 1), (48.0, 1), (69.0, 0), (151.0, 1)]: E('thunderfar' if far else 'thunder', t0 + (0.6 if far else 0.15), 0.55 if far else 0.8, 0.3)
E('creak', 1.0, 0.3); E('creakb', 6.5, 0.3); E('creak', 12.0, 0.25)
E('rope', 16.8, 0.5); E('creakb', 19.8, 0.3); E('creak', 22.0, 0.35)
E('swish', PULLED := 23.6, 0.5); E('sploosh', 24.0, 0.8); E('splash', 24.05, 0.5); E('kids_ooh', 24.4, 0.2)
for k in range(5): E('swish', 24.6 + k * 0.4, 0.2)
E('bonk', 27.0, 0.6); E('sploosh', 26.8, 0.4); E('wobble', 27.1, 0.25)
for k in range(6): E('drip', 30.0 + k * 0.8, 0.18)
E('swish', 38.2, 0.4); E('ratchet', 38.6, 0.4); E('plip', 39.5, 0.4); E('splash', 39.55, 0.25)
E('ratchet', 41.0, 0.5); E('splash', 41.0, 0.5); E('boing', 41.4, 0.3); E('munch', 43.7, 0.5); E('munch', 44.1, 0.4); E('plip', 45.1, 0.4); E('splash', 45.1, 0.35); E('kids_ooh', 44.4, 0.2)
E('plip', 46.8, 0.35); E('plip', 47.8, 0.35); E('sting', 50.2, 0.25); E('glow', 53.8, 0.3); E('chime', 55.6, 0.3)
E('kids_cheer', 61.4, 0.25); E('chime', 67.4, 0.35); E('glow', 67.5, 0.3)
E('swish', 70.8, 0.4); E('sploosh', 71.3, 0.8); E('splash', 71.35, 0.4)
for k in range(12): E('splash', 71.8 + k * 0.5, 0.12)
E('rope', 77.4, 0.5); E('rope', 80.0, 0.5)
for k in range(9): E('creak', 80.6 + k * 1.1, 0.25); E('swish', 80.9 + k * 1.1, 0.18)
E('thud', 90.2, 0.4); E('kids_cheer', 90.6, 0.5); E('rope', 95.0, 0.45); E('rope', 96.4, 0.4); E('ding', 97.6, 0.2)
E('chime', 103.6, 0.35); E('glow', 104.0, 0.25); E('gull', 104.5, 0.2, -0.4); E('munch', 107.6, 0.35); E('munch', 108.2, 0.35)
E('glow', 110.8, 0.4); E('chime', 112.0, 0.4); E('kids_ooh', 113.6, 0.25); E('gull', 120.0, 0.18, 0.5)
E('kids_cheer', 129.8, 0.3)
for t0 in (131.1, 134.3, 135.5): E('sploosh', t0, 0.55); E('splash', t0 + 0.05, 0.35)
E('swish', 138.4, 0.4); E('sploosh', 139.25, 0.9); E('splash', 139.3, 0.6); E('bonk', 139.7, 0.6); E('kids_ooh', 139.8, 0.2)
for k in range(10): E('drip', 140.4 + k * 0.9, 0.18)
E('kids_cheer', 144.2, 0.3); E('gull', 148.0, 0.15, -0.3); E('chime', 153.4, 0.3)
E('sting', 156.0, 0.6)
json.dump({"sections": "ep14_sections.json", "music_engine": S + "kids_music.py", "dur": 163, "default_vol": 0.22, "music_vol": mv, "sfx": sfx}, open(S + 'ep14_audio.json', 'w'))
print(len(sfx))
