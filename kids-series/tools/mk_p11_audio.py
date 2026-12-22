# EP11 audio (rules in kids-series/CLAUDE.md): kids_music band, series jingle, signature sound per character, music drops out in tense moments
import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'mystery'), (2.8, 'soar'), (5.8, 'quirky'), (12.6, 'playful'), (16.2, 'tense'), (18.8, 'quirky'), (30.4, 'playful'), (37.6, 'tense'), (39.4, 'quirky'), (50.0, 'warm'), (53.4, 'mystery'),
       (60.4, 'warm'), (69.6, 'playful'), (82.0, 'soar'), (86.0, 'tense'), (88.6, 'soar'), (95.0, 'warm'), (104.0, 'playful'), (115.4, 'warm'), (119.4, 'soar'), (126.0, 'playful'), (138.0, 'quirky'), (148.0, 'warm'), (151.4, 'mystery'), (156.0, 'playful'), (161.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep11_sections.json', 'w'))
v = json.load(open(S + 'voicesp11.json')); P = json.load(open(S + 'pts11_out.json')); cnt = {}; sfx = []
mv = [[2.8, 5.8, 0.0], [16.2, 18.8, 0.0], [37.6, 39.4, 0.0], [86.6, 88.6, 0.0], [151.4, 156.0, 0.0], [156, 164, 0.13]]
SIG = {'bob': ('tap', 0.22), 'lili': ('ding', 0.16), 'klik': ('clack', 0.2), 'pip': ('peep', 0.2), 'nana': ('plink', 0.18), 'blu': ('blub', 0.2)}
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop11_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    sfx.append([fn, L['t0'], 1.3 if L['who'] != 'pip' else 1.4, L.get('pan', 0)])
    if not any(a <= L['t0'] <= b for a, b, z in mv if z == 0.0): mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
    s, vol = SIG[L['who']]; sfx.append([K + s + '.wav', L['t0'] - 0.25, vol, L.get('pan', 0)])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
E('breeze8', 0.0, 0.16); E('waves9', 0.0, 0.05); E('jingle', 2.8, 0.75)
E('whirr', 0.0, 0.1); E('thud', 0.4, 0.2)
for t0 in [3.0, 3.25, 3.5, 3.75]: E('rustle', t0 + 0.8, 0.12)
E('clack', 6.6, 0.3); E('clack', 6.9, 0.3); E('munch', 7.45, 0.6); E('bonk', 7.5, 0.35); E('kids_ooh', 8.2, 0.15)
# attempt 1: bigger fire
E('swish', 13.0, 0.25); E('clunk', 14.0, 0.3, -0.3)
for i in range(3): E('clunk', 15.4 + i * 0.3, 0.3); E('swish', 15.15 + i * 0.3, 0.18)
for k in range(17): E('whirr', 16.2 + k * 0.9, 0.12) if 16.2 + k * 0.9 < 18.6 else None
for k in range(6): E('swish', 16.3 + k * 0.45, 0.15)
E('wobble', 17.6, 0.3); E('thud', BL := 18.8, 0.9, P['foomp']); E('thud', 18.85, 0.6); E('swish', 18.8, 0.6); E('rustle', 19.0, 0.4); E('kids_ooh', 19.2, 0.25)
E('bonk', 22.8, 0.55)
# attempt 2: smoke sucker
E('ratchet', 30.2, 0.3); E('clunk', 30.4, 0.3, P['poof'])
E('whirr', 37.7, 0.4, P['poof']); E('whirr', 38.5, 0.45, P['poof']); E('wobble', 38.6, 0.4, P['poof']); E('swish', 38.6, 0.4); E('boing', 38.9, 0.3)
E('pop2', 39.4, 0.7, P['poof']); E('thud', 39.4, 0.7, P['poof']); E('swish', 39.45, 0.5); E('kids_ooh', 39.8, 0.2)
E('sting', 50.2, 0.2)
# attempt 3: nest, birdhouse, chimney
for t0 in [60.7, 61.0, 61.4, 61.8]: E('peep', t0, 0.18, P['nest'])
for t0 in [69.8, 69.9, 70.0, 70.1, 70.2, 70.3]: E('rustle', t0, 0.15)
for k in range(11): E('tap', 70.9 + k * 0.31, 0.35)
E('rustle', 73.0, 0.3); E('peep', 73.3, 0.15)
for i in range(8): E('clunk', 74.4 + i * 0.7, 0.25); E('plink', 74.45 + i * 0.7, 0.1)
E('swish', 75.7, 0.3); E('thud', 76.4, 0.4); E('blub', 76.6, 0.3); E('kids_ooh', 76.5, 0.15)
E('peep', 78.5, 0.2, P['perch']); E('peep', 78.8, 0.2, P['perch']); E('chime', 78.5, 0.3)
E('chime', 80.0, 0.4); E('glow', 80.2, 0.25)
E('whirr', 87.0, 0.25); E('glow', 87.3, 0.35); E('swish', 88.7, 0.25); E('chime', 89.4, 0.4); E('kids_cheer', 92.6, 0.4)
E('whirr', 95.8, 0.2); E('swish', 96.6, 0.3); E('chime', 96.7, 0.45); E('glow', 96.8, 0.3)
E('market_murmur', 104.0, 0.06)
for t0 in [106.0, 106.7, 107.5, 108.3, 109.6, 110.2, 110.8]: E('munch', t0, 0.35)
for t0 in [115.6, 115.9, 116.4, 116.8, 117.3]: E('peep', t0, 0.15, P['perch'])
E('glow', 119.4, 0.35); E('chime', 119.8, 0.5)
E('clunk', 122.6, 0.25); E('chime', 122.9, 0.4); E('kids_cheer', 126.2, 0.4)
E('clunk', 130.6, 0.25); E('ding', 133.3, 0.2); E('clack', 136.4, 0.3); E('clack', 136.7, 0.3); E('clack', 137.0, 0.3)
E('swish', 139.8, 0.2); E('bonk', 141.8, 0.55); E('kids_ooh', 142.0, 0.15)
E('kids_cheer', 148.4, 0.35); E('glow', 147.7, 0.3)
E('whirr', 153.6, 0.2); E('sting', 153.8, 0.45)
E('sting', 156.0, 0.6)
json.dump({"sections": "ep11_sections.json", "music_engine": S + "kids_music.py", "dur": 163, "default_vol": 0.24, "music_vol": mv, "sfx": sfx}, open(S + 'ep11_audio.json', 'w'))
print(len(sfx))
