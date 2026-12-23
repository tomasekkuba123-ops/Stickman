# EP18 audio (rules in kids-series/CLAUDE.md): treasure hunt, jingle, signature sounds, music drops at tense moments (clunk, chest opening, Bob in the hole)
import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'quirky'), (2.8, 'soar'), (5.8, 'playful'), (19.6, 'quirky'), (27.6, 'tense'), (29.4, 'quirky'), (33.8, 'playful'), (41.6, 'quirky'), (45.0, 'warm'), (51.4, 'mystery'), (56.0, 'soar'), (57.4, 'playful'), (68.2, 'tense'), (72.4, 'warm'), (82.4, 'soar'), (88.0, 'playful'), (110.0, 'soar'), (119.0, 'warm'), (130.0, 'quirky'), (133.6, 'tense'), (134.3, 'quirky'), (144.0, 'playful'), (148.6, 'soar'), (153.6, 'mystery'), (156.0, 'playful'), (161.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep18_sections.json', 'w'))
v = json.load(open(S + 'voicesp18.json')); cnt = {}; sfx = []
mv = [[2.8, 5.8, 0.0], [27.6, 29.5, 0.04], [68.4, 72.4, 0.05], [133.4, 134.4, 0.0], [153.4, 156.0, 0.04], [156, 164, 0.13]]
SIG = {'bob': ('tap', 0.22), 'lili': ('ding', 0.16), 'klik': ('clack', 0.2), 'pip': ('peep', 0.2), 'nana': ('plink', 0.18), 'blu': ('blub', 0.2)}
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop18_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    sfx.append([fn, L['t0'], 1.3 if L['who'] != 'pip' else 1.45, L.get('pan', 0)])
    if not any(a <= L['t0'] <= b for a, b, z in mv if z <= 0.05): mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
    s, vol = SIG[L['who']]; sfx.append([K + s + '.wav', L['t0'] - 0.25, vol, L.get('pan', 0)])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
E('wind', 0.0, 0.12); E('jingle', 2.8, 0.75); E('wind', 60.0, 0.08); E('wind', 120.0, 0.08)
E('creak', 0.5, 0.2); E('roll', 0.8, 0.3); E('thud', 1.4, 0.45); E('splat', 1.42, 0.3)
E('roll', 22.2, 0.35); E('roll', 23.8, 0.4); E('roll', 25.4, 0.45); E('creakb', 27.8, 0.4); E('wobble', 28.4, 0.35); E('splat', 29.4, 0.8); E('sploosh', 29.45, 0.35); E('kids_ooh', 29.7, 0.25)
E('bonk', 29.95, 0.55); E('splat', 29.97, 0.35); E('brush', 33.4, 0.4)
for k in range(3): E('pop2', 35.8 + k * 0.6, 0.3)
E('swish', 37.8, 0.35); E('thud', 38.8, 0.3)
for k in range(5): E('munch', 39.7 + k * 0.42, 0.4)
E('creak', 42.8, 0.25); E('roll', 43.1, 0.3); E('thud', 43.7, 0.45); E('sting', 44.0, 0.2); E('chime', 56.0, 0.35)
for k in range(24): E('tap', 58.2 + k * 0.23, 0.12 + 0.05 * (k % 2), ((k * 3) % 5 - 2) * 0.2)
E('roll', 64.2, 0.25); E('roll', 65.8, 0.25); E('creak', 68.6, 0.35); E('creakb', 70.4, 0.3); E('thud', 72.4, 0.4); E('chime', 72.6, 0.3); E('wobble', 72.5, 0.2)
E('swish', 80.8, 0.35); E('chime', 82.0, 0.35); E('kids_cheer', 82.6, 0.6)
E('munch', 95.7, 0.25); E('pop2', 97.0, 0.35); E('plip', 99.6, 0.3); E('plip', 99.7, 0.3)
for k in range(3): E('clack', 102.6 + k * 0.35, 0.2)
for k in range(5): E('plip', 105.2 + k * 0.12, 0.2)
E('kids_cheer', 106.0, 0.3); E('thud', 111.2, 0.3)
for k in range(10): E('brush', 111.8 + k * 0.62, 0.18, ((k % 3) - 1) * 0.4)
E('chime', 118.0, 0.25); E('pour', 122.6, 0.35)
for k in range(6): E('pop2', 123.6 + k * 0.25, 0.2)
E('munch', 127.5, 0.3); E('munch', 128.0, 0.3); E('munch', 128.5, 0.3); E('brush', 131.0, 0.3)
E('bonk', 133.8, 0.35); E('creak', 133.85, 0.3); E('rustle', 133.9, 0.3); E('splat', 134.2, 0.6); E('bonk', 134.22, 0.5); E('kids_ooh', 134.6, 0.3)
E('kids_cheer', 150.4, 0.5); E('chime', 151.4, 0.3); E('flap', 154.0, 0.3); E('flap', 154.6, 0.25); E('glow', 154.2, 0.25); E('sting', 156.0, 0.6)
json.dump({"sections": "ep18_sections.json", "music_engine": S + "kids_music.py", "dur": 163, "default_vol": 0.22, "music_vol": mv, "sfx": sfx}, open(S + 'ep18_audio.json', 'w'))
print(len(sfx))
