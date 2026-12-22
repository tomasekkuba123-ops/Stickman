# EP12 audio (rules in kids-series/CLAUDE.md): night mood, jingle, signature sounds, music drops out at tense moments
import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'mystery'), (2.8, 'soar'), (5.8, 'mystery'), (12.4, 'playful'), (20.4, 'tense'), (26.0, 'quirky'), (30.0, 'playful'), (37.0, 'tense'), (39.6, 'quirky'), (48.2, 'warm'), (53.4, 'mystery'),
       (63.8, 'warm'), (67.6, 'mystery'), (78.4, 'warm'), (82.2, 'playful'), (90.4, 'soar'), (94.0, 'tense'), (98.6, 'soar'), (106.0, 'warm'), (118.4, 'playful'), (128.0, 'soar'), (136.4, 'quirky'), (143.4, 'playful'), (148.0, 'warm'), (151.8, 'mystery'), (156.0, 'playful'), (161.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep12_sections.json', 'w'))
v = json.load(open(S + 'voicesp12.json')); cnt = {}; sfx = []
mv = [[2.8, 5.8, 0.0], [20.6, 24.4, 0.0], [37.2, 39.6, 0.0], [67.6, 74.2, 0.04], [95.6, 98.6, 0.0], [151.8, 156.0, 0.0], [156, 164, 0.13]]
SIG = {'bob': ('tap', 0.22), 'lili': ('ding', 0.16), 'klik': ('clack', 0.2), 'pip': ('peep', 0.2), 'nana': ('plink', 0.18), 'blu': ('blub', 0.2)}
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop12_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    sfx.append([fn, L['t0'], 1.3 if L['who'] != 'pip' else 1.45, L.get('pan', 0)])
    if not any(a <= L['t0'] <= b for a, b, z in mv if z <= 0.04): mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
    s, vol = SIG[L['who']]; sfx.append([K + s + '.wav', L['t0'] - 0.25, vol, L.get('pan', 0)])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
E('waves9', 0.0, 0.1); E('crickets', 0.0, 0.08); E('jingle', 2.8, 0.75); E('owlshort', 7.5, 0.15, -0.5)
E('boing', 0.35, 0.2); E('thud', 0.75, 0.15)
# attempt 1: Bob's lantern up the stairs
E('swish', 13.0, 0.25); E('clunk', 13.8, 0.3)
for k in range(14): E('tap', 15.9 + k * 0.39, 0.22)
E('wind', 21.0, 0.5); E('wind7', 21.8, 0.35); E('swish', 22.0, 0.6); E('wobble', 23.0, 0.3); E('puff', 24.2, 0.5); E('sting', 24.3, 0.3)
E('bonk', 26.0, 0.55); E('kids_ooh', 26.3, 0.15)
# attempt 2: the moon mirror
E('roll', 28.7, 0.3); E('clunk', 30.6, 0.3); E('creak', 33.8, 0.3); E('creakb', 36.5, 0.3); E('glow', 36.8, 0.4); E('creak', 37.4, 0.25)
E('chime', 39.6, 0.5); E('swish', 39.7, 0.3); E('wobble', 40.2, 0.3); E('swish', 41.8, 0.3); E('bpop', 42.4, 0.4); E('kids_ooh', 42.8, 0.2); E('boing', 45.4, 0.3)
E('whirr', 48.2, 0.15); E('sting', 48.4, 0.2)
# attempt 3: fireflies
E('crickets', 67.6, 0.25); E('owl', 69.0, 0.12, 0.4); E('rustle', 68.2, 0.2); E('rustle', 70.2, 0.2); E('wobble', 70.8, 0.15)
E('glow', 74.6, 0.3); E('chime', 75.4, 0.25); E('glow', 76.4, 0.25); E('plip', 78.4, 0.3); E('plip', 78.6, 0.3); E('chime', 78.9, 0.35); E('kids_ooh', 79.0, 0.15)
for k in range(7): E('tap', 83.0 + k * 0.6, 0.12)
for k in range(10): E('ratchet', 90.4 + k * 0.4, 0.2)
E('pop2', 97.2, 0.5); E('swish', 97.3, 0.4); E('glow', 97.6, 0.35); E('chime', 98.6, 0.6); E('whirr', 98.7, 0.2); E('kids_cheer', 99.2, 0.45)
E('horn', 103.8, 0.35, 0.5); E('horn', 116.0, 0.25, 0.3); E('gull', 110.0, 0.12, -0.4)
E('horn', 121.2, 0.35); E('kids_cheer', 122.0, 0.3); E('munch', 123.0, 0.3); E('munch', 123.6, 0.3); E('clunk', 121.0, 0.2)
E('glow', 128.0, 0.3); E('swish', 128.4, 0.2); E('chime', 133.3, 0.45); E('chime', 136.5, 0.4); E('plip', 137.8, 0.2); E('plip', 138.1, 0.2); E('plip', 138.4, 0.2)
E('bonk', 139.2, 0.55); E('kids_ooh', 139.5, 0.15); E('glow', 143.4, 0.35); E('munch', 144.6, 0.3); E('kids_cheer', 147.0, 0.35); E('swish', 149.8, 0.2); E('glow', 150.2, 0.25)
E('sting', 152.0, 0.35); E('sting', 156.0, 0.6)
json.dump({"sections": "ep12_sections.json", "music_engine": S + "kids_music.py", "dur": 163, "default_vol": 0.22, "music_vol": mv, "sfx": sfx}, open(S + 'ep12_audio.json', 'w'))
print(len(sfx))
