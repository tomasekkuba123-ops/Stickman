# EP16 audio (rules in kids-series/CLAUDE.md): treasure hunt, jingle, signature sounds, music drops at tense moments (clunk, chest opening, Bob in the hole)
import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'playful'), (2.8, 'soar'), (5.8, 'playful'), (19.6, 'quirky'), (27.4, 'tense'), (29.85, 'quirky'), (33.0, 'playful'), (41.6, 'quirky'), (45.0, 'warm'), (51.2, 'mystery'), (56.6, 'soar'), (60.4, 'playful'), (72.2, 'warm'), (77.2, 'quirky'), (80.4, 'mystery'), (84.4, 'tense'), (87.4, 'soar'), (92.8, 'mystery'), (93.6, 'soar'), (99.6, 'warm'), (122.2, 'playful'), (130.4, 'quirky'), (133.6, 'tense'), (134.4, 'quirky'), (146.4, 'playful'), (148.6, 'soar'), (153.6, 'mystery'), (156.0, 'playful'), (161.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep16_sections.json', 'w'))
v = json.load(open(S + 'voicesp16.json')); cnt = {}; sfx = []
mv = [[2.8, 5.8, 0.0], [27.4, 29.85, 0.04], [80.2, 82.0, 0.0], [92.4, 93.6, 0.0], [133.4, 134.4, 0.0], [153.4, 156.0, 0.04], [156, 164, 0.13]]
SIG = {'bob': ('tap', 0.22), 'lili': ('ding', 0.16), 'klik': ('clack', 0.2), 'pip': ('peep', 0.2), 'nana': ('plink', 0.18), 'blu': ('blub', 0.2)}
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop16_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    sfx.append([fn, L['t0'], 1.3 if L['who'] != 'pip' else 1.45, L.get('pan', 0)])
    if not any(a <= L['t0'] <= b for a, b, z in mv if z <= 0.05): mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
    s, vol = SIG[L['who']]; sfx.append([K + s + '.wav', L['t0'] - 0.25, vol, L.get('pan', 0)])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
E('breeze8', 0.0, 0.08); E('paper', 0.3, 0.35); E('jingle', 2.8, 0.75); E('gull', 14.0, 0.08, 0.6); E('gull', 88.0, 0.06, -0.5)
E('swish', 20.4, 0.35)
t = 22.0
while t < 27.4: E('dig', t + 0.35, 0.55, -0.3); t += 1.25
E('clunk', 27.3, 0.3); E('boing', 27.6, 0.3); E('swish', 29.2, 0.5); E('bonk', PLONK1 := 29.85, 0.65); E('thud', 29.86, 0.4); E('kids_ooh', 30.2, 0.2); E('thud', 32.5, 0.35)
for k in range(6): E('rustle', 33.2 + k * 0.3, 0.12, 0.4)
t = 35.2
while t < 40.8: E('dig', t, 0.35, 0.4); t += 0.42
E('boing', 40.9, 0.55, 0.4); E('clack', 41.6, 0.3, 0.4)
for k in range(5): E('munch', 42.7 + k * 0.45, 0.35, 0.4)
E('thud', 50.5, 0.3); E('paper', 51.6, 0.4); E('paper', 54.2, 0.35); E('sting', 56.6, 0.25)
for k in range(10): E('tap', 63.75 + k * 0.6, 0.3); E('thud', 63.75 + k * 0.6, 0.12)
E('chime', 69.9, 0.4); E('pop2', 69.9, 0.3)
t = 77.2
while t < 83.6: E('dig', t, 0.3, ((t * 7) % 2) - 1); t += 0.33
E('clunk', 80.4, 0.8); E('kids_ooh', 80.8, 0.25); E('creak', 84.6, 0.4); E('creak', 85.6, 0.4); E('creak', 86.5, 0.4); E('thud', 87.3, 0.5); E('kids_cheer', 87.5, 0.4); E('thud', 87.8, 0.4)
E('creak', 92.8, 0.5); E('glow', 93.2, 0.5); E('chime', 93.4, 0.5); E('kids_cheer', 93.7, 0.6); E('chime', 97.4, 0.25)
E('swish', 102.4, 0.35); E('clack', 103.0, 0.3)
for k in range(5): E('munch', 104.6 + k * 0.5, 0.35)
for k in range(6): E('swish', 123.0 + k * 0.12, 0.25); E('ding', 123.7 + k * 0.12, 0.12)
E('kids_cheer', 124.3, 0.5); E('chime', 127.6, 0.25)
t = 131.2
while t < 134.6: E('dig', t, 0.22, 0.3); t += 0.5
E('swish', 133.6, 0.4); E('thud', 133.9, 0.6); E('bonk', 133.95, 0.65); E('clunk', 134.3, 0.35); E('kids_ooh', 134.5, 0.3)
E('creak', 144.8, 0.4); E('boing', 145.6, 0.5); E('kids_cheer', 146.0, 0.35)
t = 146.4
while t < 148.4: E('dig', t + 0.5, 0.35, -0.3); t += 1.1
E('kids_cheer', 150.4, 0.5); E('chime', 151.4, 0.3); E('whistle', 154.0, 0.35, 0.7); E('whistle', 155.3, 0.25, 0.7); E('sting', 156.0, 0.6)
json.dump({"sections": "ep16_sections.json", "music_engine": S + "kids_music.py", "dur": 163, "default_vol": 0.22, "music_vol": mv, "sfx": sfx}, open(S + 'ep16_audio.json', 'w'))
print(len(sfx))
