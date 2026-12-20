import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'warm'), (2.6, 'quirky'), (5.0, 'warm'), (8.6, 'tense'), (16.0, 'quirky'), (22.4, 'mystery'), (32.0, 'quirky'), (39.6, 'soar'),
       (43.0, 'warm'), (50.0, 'playful'), (55.0, 'quirky'), (58.6, 'playful'), (77.0, 'quirky'), (83.2, 'tense'), (88.6, 'quirky'), (90.6, 'playful'),
       (96.6, 'mystery'), (99.4, 'soar'), (104.8, 'warm'), (107.6, 'quirky'), (116.0, 'warm'), (123.0, 'soar'), (129.4, 'playful'), (137.4, 'warm'),
       (145.0, 'soar'), (150.0, 'warm'), (159.0, 'soar'), (162.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep4_sections.json', 'w'))
v = json.load(open(S + 'voicesp4.json')); cnt = {}; sfx = []
mv = [[5.0, 8.6, 0.0], [116.5, 122.8, 0.08], [159.0, 166, 0.13]]
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop4_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    pan = {'bob': -0.12, 'lili': 0.12, 'klik': 0.0}[L['who']]
    sfx.append([fn, L['t0'], 1.25, pan]); mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
# cold open: sunny, then one drop on Klik
E('plink', 2.9, 0.6, 0.1); E('drip', 3.25, 0.25)
E('jingle', 5.0, 0.75)
# rain arrives
E('rainloop', 8.6, 0.42)
for t in [6.8, 7.4, 7.9, 8.3]: E('drip', t, 0.25, (t - 7.5) * 0.5)
E('swish', 12.6, 0.25); E('rustle', 15.0, 0.25); E('swish', 15.4, 0.2)
# eave curtain pours near the house
for t in [16.0, 19.0, 22.0, 25.0, 28.0, 31.0]: E('pour', t, 0.16, 0.25)
E('sploosh', 16.3, 0.7); E('boing', 17.4, 0.25)
for t in [20.4, 21.0, 21.6, 22.0]: E('splash', t, 0.28, -0.2)
# bucket gag
E('clunk', 33.0, 0.35); E('pour', 33.6, 0.3); E('sploosh', 35.3, 0.55); E('boing', 35.6, 0.3)
E('ding', 39.9, 0.45); E('chime', 43.4, 0.4); E('chime', 47.2, 0.25)
# gutter carried, swing near Klik
E('rustle', 52.4, 0.22); E('swish', 55.2, 0.45, 0.2); E('swish', 56.0, 0.3, -0.2)
for i in range(3):
    t0 = 58.8 + i; E('clack', t0, 0.35, 0.3)
    for k in range(2): E('tap', t0 + 0.15 + k * 0.22, 0.3, 0.3)
E('creak', 63.6, 0.3); E('clunk', 67.0, 0.5); E('chime', 67.2, 0.25)
for i in range(3): E('swish', 72.2 + 0.8 * i, 0.2); E('clack', 72.6 + 0.8 * i, 0.38, 0.2)
# barrel rolls away and back
E('roll', 78.4, 0.35); E('roll', 80.6, 0.3); E('roll', 83.2, 0.45); E('roll', 85.6, 0.4)
E('bonk', 88.8, 0.55); E('boing', 89.0, 0.3)
E('roll', 90.6, 0.35); E('roll', 92.8, 0.35); E('clunk', 95.6, 0.5); E('puff', 95.65, 0.25)
# gutter on: water runs into the barrel
E('swish', 99.0, 0.25); E('gurgle', 99.4, 0.4, 0.2)
for t in [100.0, 102.6, 105.2, 107.8, 110.4, 113.0]: E('pour', t, 0.3, 0.2)
for t in [101.0, 103.5, 106.0, 108.5, 111.0, 113.5]: E('gurgle', t, 0.18, 0.2)
# Klik falls into the barrel
E('swish', 110.6, 0.35); E('sploosh', 111.05, 0.7); E('blub', 111.6, 0.3); E('blub', 111.9, 0.25); E('splash', 112.4, 0.35); E('drip', 113.0, 0.25); E('drip', 113.6, 0.2)
# rain stops, rainbow
for t in [121.4, 122.3, 123.6]: E('drip', t, 0.22, 0.3)
E('chime', 123.0, 0.45); E('sting', 124.6, 0.35)
# puddle jumps
E('swish', 129.3, 0.25); E('sploosh', 130.2, 0.6, -0.1); E('splash', 131.6, 0.3)
E('swish', 134.2, 0.25); E('sploosh', 134.95, 0.5, 0.1)
# fill can from the tap, water the flowers
E('creak', 137.4, 0.25); E('pour', 137.6, 0.35, 0.2)
E('pour', 142.8, 0.3, -0.2); E('pour', 144.6, 0.22, -0.2)
for i in range(6): E('pop2', 143.6 + i * 0.25 + 1.0, 0.25, -0.3 + i * 0.1)
E('chime', 145.4, 0.35)
E('sting', 159.0, 0.6)
json.dump({"sections": "ep4_sections.json", "dur": 166, "default_vol": 0.24, "music_vol": mv, "sfx": sfx}, open(S + 'ep4_audio.json', 'w'))
print(len(sfx))
