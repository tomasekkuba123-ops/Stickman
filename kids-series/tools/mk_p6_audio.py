import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'playful'), (5.6, 'warm'), (9.6, 'warm'), (16.0, 'mystery'), (22.2, 'tense'), (32.0, 'quirky'), (38.6, 'soar'),
       (44.4, 'playful'), (52.0, 'warm'), (60.6, 'playful'), (65.4, 'quirky'), (69.0, 'mystery'), (78.0, 'soar'), (84.8, 'warm'),
       (97.4, 'mystery'), (102.6, 'warm'), (106.8, 'soar'), (118.6, 'warm'), (131.8, 'playful'), (135.8, 'warm'),
       (147.4, 'mystery'), (156.0, 'soar'), (161.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep6_sections.json', 'w'))
v = json.load(open(S + 'voicesp6.json')); cnt = {}; sfx = []
mv = [[5.6, 9.6, 0.0], [78.0, 84.0, 0.2], [108.0, 118.0, 0.2], [156, 164, 0.13]]
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop6_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    pan = {'bob': -0.12, 'lili': 0.12, 'klik': 0.0, 'pip': -0.05}[L['who']]
    sfx.append([fn, L['t0'], 1.25 if L['who'] != 'pip' else 1.35, pan]); mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
# cold open: hide and seek
E('rustle', 0.2, 0.45, 0.3); E('boing', 0.5, 0.3); E('jingle', 5.6, 0.75)
for t in [13.8, 14.3, 14.8, 15.3, 15.8]: E('tap', t, 0.15, -0.2)
# owl & curl
E('owl', 20.4, 0.55, -0.4); E('roll', 20.7, 0.3); E('rustle', 21.0, 0.3)
E('roll', 28.0, 0.25); E('ding', 38.6, 0.4); E('chime', 41.6, 0.35)
# crickets start at dusk
E('crickets', 14.0, 0.22)
E('crickets', 108.0, 0.2)
# posts
for i in range(5): t = 47.4 + 0.85 * i; E('thud', t, 0.5, -0.3 + 0.12 * i); E('bpop', t + 0.05, 0.25, -0.3 + 0.12 * i)
# folding
for i in range(6): E('paper', 52.2 + 0.62 * i, 0.4, 0.1); E('pop2', 52.5 + 0.62 * i, 0.2, 0.1)
# light test
for i in range(6): E('plink', 57.55 + 0.55 * i, 0.22, 0.15)
# hanging
E('swish', 60.6, 0.3)
for i in range(4): E('clack', 61.9 + 0.95 * i, 0.3, -0.2 + 0.1 * i); E('swish', 61.7 + 0.95 * i, 0.2)
E('snip', 65.75, 0.5, -0.3); E('swish', 65.85, 0.35); E('bonk', 66.15, 0.6, -0.3); E('boing', 66.35, 0.35)
E('clack', 69.8, 0.3, -0.2)
E('paper', 70.8, 0.3, 0.2)
# lights on!
E('click', 78.0, 0.4) if False else E('tap', 78.0, 0.35)
for i in range(5): E('glow', 78.6 + 0.75 * i, 0.45, -0.4 + 0.2 * i)
E('sting', 82.0, 0.45)
# fireflies
E('jingle', 90.0, 0.2); E('chime', 94.4, 0.25)
for t in range(88, 118, 2): E('tap', t + 0.1, 0.08, 0.1)
# owl 2
E('owl', 97.6, 0.6, -0.4); E('owlshort', 104.6, 0.4, -0.4)
# stars
E('chime', 107.4, 0.3); E('jingle', 109.2, 0.3)
E('sting', 118.6, 0.4)
# Pip's lantern + door
E('clack', 140.6, 0.3); E('glow', 141.0, 0.55); E('creak', 143.6, 0.45, 0.2); E('clunk', 145.2, 0.35, 0.2)
# wind teaser
E('wind', 147.4, 0.5); E('rustle', 150.0, 0.35); E('rustle', 152.4, 0.35, 0.3)
E('sting', 156.0, 0.6)
json.dump({"sections": "ep6_sections.json", "dur": 163, "default_vol": 0.24, "music_vol": mv, "sfx": sfx}, open(S + 'ep6_audio.json', 'w'))
print(len(sfx))
