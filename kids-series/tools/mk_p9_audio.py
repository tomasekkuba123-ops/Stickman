# EP9 audio: kids_music.py band (upgrade), spatial voice pan (pan9.js), sea ambience, gulls, crowd walla
import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'playful'), (5.6, 'soar'), (9.6, 'playful'), (22.6, 'warm'), (26.0, 'mystery'), (38.4, 'soar'), (47.6, 'playful'), (56.4, 'quirky'), (65.8, 'playful'),
       (73.2, 'playful'), (81.2, 'warm'), (84.2, 'soar'), (88.0, 'quirky'), (96.0, 'playful'), (103.6, 'tense'), (106.6, 'quirky'), (111.4, 'warm'), (116.6, 'playful'),
       (122.0, 'warm'), (138.0, 'warm'), (148.8, 'soar'), (156.0, 'playful'), (161.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep9_sections.json', 'w'))
v = json.load(open(S + 'voicesp9.json')); P = json.load(open(S + 'pts9_out.json')); cnt = {}; sfx = []
mv = [[5.6, 9.6, 0.0], [38.4, 40.2, 0.12], [156, 164, 0.13]]
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop9_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    sfx.append([fn, L['t0'], 1.3 if L['who'] != 'pip' else 1.4, L.get('pan', 0)]); mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
E('waves9', 0.0, 0.16)
E('jingle', 5.6, 0.75)
for t0, p in [(1.5, 0.5), (12.0, -0.6), (24.5, 0.3), (33.5, -0.4), (44.0, 0.6), (60.5, -0.5), (70.0, 0.4), (86.5, -0.6), (118.5, 0.5), (131.0, -0.3), (143.5, 0.6)]: E('gull', t0, 0.22, p)
E('tap', 0.5, 0.2, -0.3); E('tap', 0.9, 0.2, -0.3); E('tap', 1.3, 0.2, -0.3)
for t0 in [20.0, 20.4, 20.8, 21.2]: E('tap', t0, 0.22, 0.2)
E('sting', 26.0, 0.25)
# boat arrives: horn, sail flaps, creaks; everybody runs
E('horn', 38.6, 0.7, P['horn']); E('kids_ooh', 39.2, 0.25); E('boing', 38.5, 0.3)
for t0 in [41.2, 41.5, 41.8, 42.1, 42.4, 42.7, 43.0, 43.3]: E('tap', t0, 0.13)
for t0 in [45.5, 49.0, 52.5]: E('flap', t0, 0.3, P['boat'])
E('horn', 53.4, 0.45, P['boat']); E('creakb', 55.0, 0.4); E('thud', 55.1, 0.35); E('creakb', 56.6, 0.3)
E('boing', 56.4, 0.3); E('thud', 57.0, 0.25); E('roll', 57.6, 0.25)
# crab dance clicks
for i in range(14): E('clack', 66.0 + i * 0.22, 0.2, P['crab'] + (0.25 if i % 2 else -0.25))
E('kids_cheer', 69.0, 0.3)
# market bustle once friends arrive
E('market_murmur', 73.2, 0.14); E('market_murmur', 85.0, 0.12, 0.3); E('market_murmur', 97.0, 0.12, -0.3); E('market_murmur', 109.0, 0.1)
E('sparkle' if False else 'chime', 84.6, 0.35)
E('kaching', 96.0, 0.5, P['deal']); E('pop2', 94.4, 0.3); E('swish', 95.0, 0.25)
E('swish', 98.5, 0.2); E('kaching', 101.0, 0.45, P['swap']); E('clack', 101.0, 0.25, P['swap'])
# wheel pops, rolls, Bob fixes it
E('clunk', 103.6, 0.55, P['pop']); E('roll', 103.8, 0.4, P['pop']); E('thud', 104.8, 0.3, P['pop'])
for t0 in [109.3, 109.6, 109.9, 110.2, 110.5]: E('clang', t0, 0.22, P['fix'])
E('ratchet', 110.6, 0.3, P['fix']); E('chime', 110.9, 0.4, P['fix'])
E('munch', 114.5, 0.4); E('munch', 115.1, 0.35)
E('whirr', 120.6, 0.35, P['toy']); E('kaching', 121.0, 0.35, P['toy'])
# picnic at dusk: softer waves, crickets later
E('rustle', 124.5, 0.25); E('crickets', 140.0, 0.12)
E('kids_cheer', 149.0, 0.5); E('boing', 149.1, 0.3); E('sting', 149.2, 0.4)
E('flap', 150.4, 0.3); E('creakb', 152.0, 0.3); E('gull', 153.5, 0.25, 0.5)
E('sting', 156.0, 0.6)
json.dump({"sections": "ep9_sections.json", "music_engine": S + "kids_music.py", "dur": 163, "default_vol": 0.24, "music_vol": mv, "sfx": sfx}, open(S + 'ep9_audio.json', 'w'))
print(len(sfx))
