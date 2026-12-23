# EP17 audio (rules in kids-series/CLAUDE.md): treasure hunt, jingle, signature sounds, music drops at tense moments (clunk, chest opening, Bob in the hole)
import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'playful'), (2.8, 'soar'), (5.8, 'playful'), (19.6, 'quirky'), (27.4, 'tense'), (28.6, 'quirky'), (33.8, 'playful'), (41.6, 'quirky'), (45.0, 'warm'), (51.4, 'mystery'), (56.0, 'soar'), (60.0, 'playful'), (72.0, 'warm'), (75.4, 'tense'), (82.4, 'soar'), (88.0, 'playful'), (91.0, 'soar'), (99.0, 'playful'), (110.0, 'warm'), (122.0, 'playful'), (132.6, 'tense'), (134.3, 'quirky'), (144.0, 'playful'), (148.6, 'soar'), (153.6, 'mystery'), (156.0, 'playful'), (161.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep17_sections.json', 'w'))
v = json.load(open(S + 'voicesp17.json')); cnt = {}; sfx = []
mv = [[2.8, 5.8, 0.0], [27.4, 28.7, 0.04], [77.6, 82.6, 0.04], [133.2, 134.4, 0.0], [153.4, 156.0, 0.04], [156, 164, 0.13]]
SIG = {'bob': ('tap', 0.22), 'lili': ('ding', 0.16), 'klik': ('clack', 0.2), 'pip': ('peep', 0.2), 'nana': ('plink', 0.18), 'blu': ('blub', 0.2)}
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop17_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    sfx.append([fn, L['t0'], 1.3 if L['who'] != 'pip' else 1.45, L.get('pan', 0)])
    if not any(a <= L['t0'] <= b for a, b, z in mv if z <= 0.05): mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
    s, vol = SIG[L['who']]; sfx.append([K + s + '.wav', L['t0'] - 0.25, vol, L.get('pan', 0)])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
E('breeze8', 0.0, 0.08); E('jingle', 2.8, 0.75); E('gull', 16.0, 0.06, 0.6); E('plip', 8.0, 0.1, 0.5); E('plip', 47.0, 0.1, 0.5)
E('whistle', 0.6, 0.25, 0.4)
for k in range(5): E('tap', 24.6 + k * 0.6, 0.2)
E('creak', 26.8, 0.35); E('whirr', 27.6, 0.35); E('boing', 28.2, 0.4); E('splash', 28.6, 0.8); E('sploosh', 28.65, 0.4); E('kids_ooh', 29.0, 0.25)
E('swish', 29.4, 0.4); E('bonk', 30.2, 0.65); E('clang', 30.22, 0.25)
E('creak', 31.8, 0.4); E('drip', 33.0, 0.3); E('thud', 33.4, 0.4)
for k in range(3): E('pop2', 35.0 + k * 0.8, 0.3)
for k in range(5): E('munch', 39.5 + k * 0.42, 0.4)
E('sting', 41.6, 0.2); E('peep', 51.4, 0.12); E('chime', 56.0, 0.35)
for k in range(6): E('tap', 57.0 + k * 0.33, 0.2)
E('creak', 61.6, 0.4); E('kids_cheer', 62.0, 0.15)
for k in range(5): E('tap', 62.2 + k * 0.5, 0.15)
E('thud', 65.6, 0.55); E('rope', 68.4, 0.4); E('rope', 69.6, 0.4); E('ratchet', 70.4, 0.3)
E('clack', 73.6, 0.35); E('clunk', 74.6, 0.4); E('whistle', 75.6, 0.4)
t = 75.8
while t < 82.2: E('chug', t, 0.3); t += 0.42
E('creakb', 79.3, 0.5); E('kids_cheer', 82.6, 0.6); E('chime', 82.8, 0.35)
for k in range(6): E('tap', 88.2 + k * 0.45, 0.15)
E('whistle', 91.0, 0.55)
t = 91.4; i = 0
while t < 147.6:
    sp = min(1, (t - 91) / 2.5) * (1 if t < 144.4 else max(0.15, (147.6 - t) / 3.2))
    E('chug', t, 0.16 + 0.06 * (i % 2)); t += 0.5 / max(0.35, sp) * 0.75; i += 1
E('bell', 103.4, 0.5); E('bell', 103.9, 0.45); E('bell', 104.4, 0.4); E('kids_cheer', 105.0, 0.35)
E('flap', 110.4, 0.2); E('flap', 113.0, 0.2); E('munch', 127.8, 0.3); E('munch', 128.4, 0.3)
E('swish', 133.4, 0.35); E('bonk', 134.2, 0.65); E('clang', 134.22, 0.3); E('kids_ooh', 134.6, 0.3)
E('whistle', 146.0, 0.45); E('creak', 147.2, 0.3); E('kids_cheer', 150.4, 0.5); E('chime', 151.4, 0.3)
E('wind', 153.6, 0.2); E('glow', 154.2, 0.25); E('sting', 156.0, 0.6)
json.dump({"sections": "ep17_sections.json", "music_engine": S + "kids_music.py", "dur": 163, "default_vol": 0.22, "music_vol": mv, "sfx": sfx}, open(S + 'ep17_audio.json', 'w'))
print(len(sfx))
