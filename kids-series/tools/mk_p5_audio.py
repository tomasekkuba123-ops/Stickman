import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'playful'), (5.6, 'warm'), (9.0, 'playful'), (13.4, 'mystery'), (23.4, 'tense'), (26.5, 'quirky'), (30.0, 'warm'), (38.4, 'soar'),
       (44.8, 'warm'), (51.6, 'mystery'), (55.0, 'warm'), (66.2, 'quirky'), (70.0, 'mystery'), (76.6, 'warm'), (83.8, 'soar'), (88.6, 'warm'),
       (103.6, 'playful'), (113.0, 'quirky'), (117.4, 'warm'), (124.8, 'mystery'), (129.8, 'soar'), (136.0, 'warm'), (145.6, 'playful'), (152.0, 'warm'), (156.0, 'soar'), (161.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep5_sections.json', 'w'))
v = json.load(open(S + 'voicesp5.json')); cnt = {}; sfx = []
mv = [[5.6, 9.0, 0.0], [51.6, 66.0, 0.07], [124.8, 129.6, 0.08], [156, 164, 0.13]]
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop5_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    pan = {'bob': -0.12, 'lili': 0.12, 'klik': 0.0, 'pip': -0.05}[L['who']]
    sfx.append([fn, L['t0'], 1.25 if L['who'] != 'pip' else 1.35, pan]); mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
# cold open: digging and raking
for t in [0.4, 1.2, 2.0, 4.2]: E('brush', t, 0.3, -0.2); E('thud', t + 0.1, 0.18, -0.2)
for t in [3.0, 3.6, 4.6, 5.2]: E('swish', t, 0.22, 0.25)
E('jingle', 5.6, 0.75)
for t in [9.2, 10.4, 11.6]: E('brush', t, 0.2, -0.1)
# the bush rustles, eyes peek
E('rustle', 13.4, 0.5, -0.35); E('rustle', 15.4, 0.35, -0.35); E('rustle', 18.4, 0.4, -0.35); E('peep', 18.7, 0.3, -0.35); E('rustle', 20.3, 0.45, -0.35)
# Klik charges, Pip curls, poke
E('swish', 24.0, 0.4, 0.2); E('roll', 24.6, 0.3); E('swish', 25.4, 0.45, -0.2); E('rustle', 25.9, 0.5, -0.3); E('bpop', 26.0, 0.4, -0.3)
E('bonk', 26.5, 0.55, -0.3); E('boing', 26.7, 0.35); E('tap', 27.4, 0.3); E('tap', 27.9, 0.3)
E('roll', 28.0, 0.3, -0.35); E('rustle', 28.6, 0.4, -0.4)
E('ding', 38.6, 0.4); E('chime', 41.4, 0.3)
# tiptoe
for i in range(8): E('tap', 52.4 + i * 0.42, 0.18, 0.1 + i * 0.03)
# planting seeds
for t in [58.4, 59.8, 61.2]: E('plip', t, 0.35, 0.1)
for t in [62.6, 63.4, 64.2]: E('brush', t, 0.25, -0.1)
E('rustle', 56.6, 0.25, -0.35); E('rustle', 60.8, 0.25, -0.35)
# spill!
E('swish', 66.2, 0.35); E('thud', 66.4, 0.45); E('puff', 66.45, 0.3)
for i in range(9): E('plip', 66.5 + i * 0.09, 0.22, -0.3 + i * 0.05)
E('rustle', 69.3, 0.3, -0.35); E('pop2', 69.6, 0.25, -0.35); E('chime', 74.6, 0.3)
# Pip comes out
E('rustle', 80.4, 0.4, -0.3); for_ = [81.2, 81.7, 82.2, 82.7, 83.2]
for t in for_: E('tap', t, 0.15, -0.25)
E('sting', 83.8, 0.3)
E('bpop', 95.0, 0.3, -0.1); E('chime', 102.6, 0.3)
# walk & dig
for t in [104.0, 104.5, 105.0]: E('tap', t, 0.15)
for t in [105.2, 105.7, 106.2, 106.7, 108.4, 108.9]: E('brush', t, 0.3); E('thud', t + 0.05, 0.12)
E('plip', 107.1, 0.4); E('ding', 107.3, 0.3)
# watering can from the barrel
E('clunk', 107.6, 0.3, 0.3); E('gurgle', 108.0, 0.3, 0.3); E('creak', 110.2, 0.2, 0.2)
E('pour', 114.0, 0.45); E('drip', 116.8, 0.25); E('drip', 117.3, 0.2)
# time skip, bloom
E('whirr', 124.8, 0.25); E('chime', 126.0, 0.35); E('rustle', 127.4, 0.2)
E('swish', 129.6, 0.35); E('sting', 129.8, 0.55); E('jingle', 130.2, 0.35)
for i in range(6): E('pop2', 130.0 + i * 0.12, 0.22, -0.3 + i * 0.12)
E('boing', 131.0, 0.3); E('boing', 132.0, 0.25); E('boing', 140.6, 0.25); E('ding', 141.0, 0.3)
E('boing', 143.6, 0.3); E('chime', 146.0, 0.35); E('boing', 146.4, 0.3)
# hug poke
E('swish', 148.4, 0.3); E('rustle', 148.8, 0.4); E('bonk', 148.9, 0.45); E('boing', 149.1, 0.3)
E('sting', 156.0, 0.6)
json.dump({"sections": "ep5_sections.json", "dur": 163, "default_vol": 0.24, "music_vol": mv, "sfx": sfx}, open(S + 'ep5_audio.json', 'w'))
print(len(sfx))
