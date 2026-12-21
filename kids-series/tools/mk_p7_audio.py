import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'playful'), (5.6, 'warm'), (9.6, 'playful'), (14.4, 'quirky'), (19.6, 'playful'), (22.2, 'tense'), (25.4, 'mystery'), (30.4, 'quirky'), (41.6, 'warm'), (47.8, 'soar'),
       (54.4, 'playful'), (64.4, 'quirky'), (69.8, 'mystery'), (75.4, 'quirky'), (80.4, 'soar'), (84.0, 'warm'), (91.6, 'tense'), (95.0, 'soar'), (104.6, 'playful'), (114.4, 'warm'),
       (121.6, 'playful'), (128.2, 'soar'), (131.0, 'playful'), (142.0, 'warm'), (152.4, 'mystery'), (156.0, 'soar'), (161.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep7_sections.json', 'w'))
v = json.load(open(S + 'voicesp7.json')); cnt = {}; sfx = []
mv = [[5.6, 9.6, 0.0], [69.8, 80.0, 0.08], [156, 164, 0.13]]
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop7_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    pan = {'bob': -0.12, 'lili': 0.12, 'klik': 0.0, 'pip': -0.05}[L['who']]
    sfx.append([fn, L['t0'], 1.25 if L['who'] != 'pip' else 1.35, pan]); mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
E('wind7', 0.0, 0.42)
E('jingle', 5.6, 0.75)
# helmet gust
E('swish', 14.5, 0.5, -0.2); E('clunk', 16.4, 0.35, -0.2); E('clunk', 16.9, 0.2, -0.25)
for i in range(6): E('tap', 15.4 + i * 0.36, 0.16, -0.1 - i * 0.03)
E('bpop', 19.3, 0.3)
# snap! kite flies away and lands in the tree
E('snip', 22.4, 0.6); E('swish', 22.5, 0.5, -0.3); E('sting', 22.6, 0.3); E('rustle', 24.6, 0.55, -0.3)
for i in range(10): E('tap', 26.4 + i * 0.32, 0.12)
# jumps and the bump
for t in [32.2, 33.2, 34.2]: E('boing', t, 0.35); E('thud', t + 0.55, 0.25)
E('wobble', 36.4, 0.35); E('bonk', TOPPLE := 38.4, 0.55); E('boing', 38.6, 0.3)
E('ding', 43.6, 0.4); E('chime', 48.6, 0.35)
# building: tower segments, sails, rope, leaf
for t in [56.4, 57.6, 58.8]: E('thud', t, 0.5, 0.1); E('pop2', t + 0.05, 0.3, 0.1)
E('clack', 59.3, 0.3)
for t in [61.5, 62.25, 62.95, 63.75]: E('swish', t - 0.8, 0.3); E('plink', t, 0.35, 0.2)
E('snip', 66.0, 0.5); E('snip', 66.3, 0.45); E('rope', 66.4, 0.3); E('clunk', 66.8, 0.25)
E('rustle', 68.6, 0.25); E('bpop', 69.0, 0.25)
# lull, blowing, creak
E('puff', 75.6, 0.45); E('puff', 76.4, 0.4); E('puff', 77.2, 0.4); E('creak', 76.2, 0.4); E('creak', 77.6, 0.3)
E('sting', 80.4, 0.5); E('rotor', 81.0, 0.3)
for t in range(82, 142, 2): E('rotor', t + 0.4, 0.14, 0.2)
E('boing', 81.8, 0.3)
# lift up/down
E('bpop', 92.4, 0.3)
for i in range(10): E('ratchet', 93.2 + i * 0.6, 0.2, 0.2)
E('rustle', 102.7, 0.5, -0.2); E('swish', 104.0, 0.35); E('chime', 104.3, 0.4)
for i in range(9): E('ratchet', 108.4 + i * 0.62, 0.17, 0.2)
E('bpop', 114.3, 0.3); E('ding', 115.6, 0.35)
E('rope', 126.4, 0.4); E('clack', 127.6, 0.3); E('jingle', 128.6, 0.3)
# dance
for t in [131.6, 132.8, 134.0, 137.2, 138.4, 139.6]: E('boing', t, 0.18); E('tap', t + 0.45, 0.15)
E('swish', 134.6, 0.45); E('clunk', 136.15, 0.35); E('ding', 136.3, 0.3)
E('sting', 156.0, 0.6)
json.dump({"sections": "ep7_sections.json", "dur": 163, "default_vol": 0.24, "music_vol": mv, "sfx": sfx}, open(S + 'ep7_audio.json', 'w'))
print(len(sfx))
