import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'playful'), (5.6, 'warm'), (9.6, 'playful'), (15.4, 'quirky'), (25.4, 'warm'), (29.6, 'quirky'), (41.4, 'playful'), (44.2, 'quirky'), (53.6, 'warm'),
       (56.4, 'mystery'), (63.0, 'quirky'), (70.8, 'warm'), (76.0, 'playful'), (80.4, 'soar'), (88.0, 'playful'), (93.4, 'soar'), (103.0, 'tense'), (106.0, 'mystery'),
       (113.6, 'soar'), (115.8, 'warm'), (125.4, 'mystery'), (128.0, 'warm'), (138.6, 'playful'), (146.6, 'warm'), (152.0, 'mystery'), (156.0, 'soar'), (161.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep8_sections.json', 'w'))
v = json.load(open(S + 'voicesp8.json')); cnt = {}; sfx = []
mv = [[5.6, 9.6, 0.0], [56.4, 63.0, 0.12], [106.0, 113.4, 0.1], [156, 164, 0.13]]
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop8_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    pan = {'bob': -0.12, 'lili': 0.12, 'klik': 0.0, 'pip': -0.05}[L['who']]
    sfx.append([fn, L['t0'], 1.25 if L['who'] != 'pip' else 1.35, pan]); mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
E('breeze8', 0.0, 0.22)
E('jingle', 5.6, 0.75)
# Bob digs a little between favours
for a, b in [(13.2, 15.6), (31.0, 32.4), (45.0, 46.0)]:
    t = a
    while t < b: E('dig', t, 0.32, 0.1); t += 0.45
# box carry
E('bpop', 20.2, 0.3); E('thud', 25.3, 0.45, -0.2); E('ding', 26.0, 0.3)
# tangled Klik: wobble, spin, rings fall away
E('wobble', 33.0, 0.35); E('swish', 36.4, 0.4); E('swish', 37.8, 0.4); E('swish', 39.2, 0.4); E('rope', 40.4, 0.3); E('chime', 40.7, 0.4)
# pebble pop
E('pop2', 51.4, 0.45); E('swish', 52.2, 0.3); E('plip', 53.0, 0.3)
# Bob sits down, sad sigh moment
E('thud', 56.8, 0.25); E('sting', 63.0, 0.25)
E('creak', 76.0, 0.15)
# Klik's big dig: fast scrapes + dirt fountain, plug breaks
E('sting', 80.6, 0.4)
t = 81.6
while t < 87.4: E('dig', t, 0.3, 0.15); t += 0.16
E('clunk', 87.4, 0.45); E('chime', 87.6, 0.45)
# moss bed + building pops
E('rustle', 89.0, 0.3); E('bpop', 90.6, 0.35)
for t0 in [93.6, 94.2, 94.8, 95.6, 98.7, 99.5, 100.3, 101.2, 101.6, 102.0]: E('pop2', t0, 0.32, 0.1); E('tap', t0 + 0.1, 0.15)
E('ding', 95.9, 0.3)
E('swish', 103.2, 0.4); E('tap', 105.6, 0.12); E('tap', 106.0, 0.12)
# surprise!
E('boing', 113.5, 0.4); E('sting', 113.6, 0.55); E('chime', 113.7, 0.4)
# door and room
E('door', 125.3, 0.45); E('ding', 128.2, 0.25); E('chime', 133.6, 0.3)
E('door', 146.8, 0.4)
for t0 in [150.2, 152.8]: E('snore', t0, 0.35, -0.1)
E('sting', 156.0, 0.6)
json.dump({"sections": "ep8_sections.json", "dur": 163, "default_vol": 0.24, "music_vol": mv, "sfx": sfx}, open(S + 'ep8_audio.json', 'w'))
print(len(sfx))
