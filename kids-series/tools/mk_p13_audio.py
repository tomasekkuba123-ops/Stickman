# EP13 audio (rules in kids-series/CLAUDE.md): night mood, jingle, signature sounds, music drops out at tense moments
import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'playful'), (2.8, 'soar'), (5.8, 'quirky'), (16.4, 'playful'), (22.4, 'tense'), (26.2, 'quirky'), (33.0, 'playful'), (39.6, 'tense'), (40.6, 'quirky'), (49.8, 'warm'), (56.6, 'playful'), (72.0, 'tense'), (80.0, 'soar'), (96.0, 'warm'), (103.6, 'tense'), (105.6, 'playful'), (111.4, 'warm'), (122.4, 'playful'), (125.8, 'warm'), (133.4, 'quirky'), (145.0, 'warm'), (152.4, 'mystery'), (156.0, 'playful'), (161.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep13_sections.json', 'w'))
v = json.load(open(S + 'voicesp13.json')); cnt = {}; sfx = []
mv = [[2.8, 5.8, 0.0], [24.4, 26.2, 0.0], [39.6, 40.6, 0.0], [75.0, 80.0, 0.04], [104.8, 105.6, 0.0], [152.4, 156.0, 0.0], [156, 164, 0.13]]
SIG = {'bob': ('tap', 0.22), 'lili': ('ding', 0.16), 'klik': ('clack', 0.2), 'pip': ('peep', 0.2), 'nana': ('plink', 0.18), 'blu': ('blub', 0.2)}
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop13_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    sfx.append([fn, L['t0'], 1.3 if L['who'] != 'pip' else 1.45, L.get('pan', 0)])
    if not any(a <= L['t0'] <= b for a, b, z in mv if z <= 0.04): mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
    s, vol = SIG[L['who']]; sfx.append([K + s + '.wav', L['t0'] - 0.25, vol, L.get('pan', 0)])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
E('crickets', 0.0, 0.12); E('breeze8', 0.0, 0.08); E('jingle', 2.8, 0.75); E('owlshort', 9.0, 0.12, -0.5)
E('plip', 2.0, 0.3); E('wobble', 2.1, 0.2)
for k in range(28): E('swish', 17.6 + k * 0.24, 0.12) if 17.6 + k * 0.24 < 25.8 else None
for k in range(20): E('tap', 17.7 + k * 0.4, 0.15) if 17.7 + k * 0.4 < 25.8 else None
E('creak', 21.0, 0.25); E('creakb', 23.4, 0.3); E('wobble', 24.8, 0.3)
E('pop2', 26.2, 0.9); E('sploosh', 26.25, 0.7); E('splash', 26.3, 0.5); E('bonk', 26.3, 0.5); E('kids_ooh', 26.6, 0.2)
for k in range(8): E('drip', 27.0 + k * 0.9, 0.18)
E('clunk', 32.4, 0.25); E('boing', 33.0, 0.2)
E('gurgle', 38.4, 0.5); E('pour', 39.8, 0.5); E('whirr', 40.4, 0.2); E('puff', 40.6, 0.6); E('bpop', 40.7, 0.5); E('gurgle', 40.9, 0.45); E('splat', 41.4, 0.5); E('kids_ooh', 41.6, 0.2)
for k in range(6): E('bpop', 41.8 + k * 0.5, 0.2)
E('munch', 45.2, 0.4); E('munch', 45.8, 0.4); E('sting', 50.2, 0.2); E('chime', 56.8, 0.3)
E('pour', 63.6, 0.45); E('paper', 68.6, 0.3); E('paper', 69.6, 0.3); E('paper', 70.6, 0.3)
for k in range(8): E('swish', 72.6 + k * 0.9, 0.1); E('tap', 72.9 + k * 0.9, 0.12)
E('tap', 75.0, 0.3); E('tap', 76.6, 0.3); E('tap', 78.0, 0.3)
E('sploosh', 80.0, 0.8); E('swish', 80.05, 0.7); E('whirr', 80.1, 0.35); E('kids_cheer', 80.6, 0.5)
E('flap', 96.0, 0.5); E('chime', 96.2, 0.4); E('wind', 97.0, 0.15)
E('splash', 105.6, 0.8); E('sploosh', 105.65, 0.6); E('kids_ooh', 105.9, 0.2)
for k in range(5): E('drip', 107.8 + k * 0.5, 0.18)
E('clunk', 111.0, 0.25); E('kids_cheer', 112.0, 0.35); E('paper', 117.6, 0.3); E('munch', 123.4, 0.3); E('munch', 124.2, 0.3); E('munch', 127.0, 0.25)
E('glow', 126.0, 0.25); E('chime', 130.4, 0.25)
E('sploosh', 135.0, 0.5); E('swish', 135.05, 0.4); E('whirr', 136.0, 0.2); E('bonk', 139.2, 0.6); E('splash', 139.25, 0.3); E('kids_ooh', 139.5, 0.15)
E('kids_cheer', 142.6, 0.3); E('owl', 146.0, 0.12, 0.4)
E('wind7', 152.4, 0.4); E('wind', 153.6, 0.5); E('thud', 154.8, 0.7); E('thud', 155.3, 0.45); E('rainloop', 154.6, 0.12)
E('sting', 156.0, 0.6)
json.dump({"sections": "ep13_sections.json", "music_engine": S + "kids_music.py", "dur": 163, "default_vol": 0.22, "music_vol": mv, "sfx": sfx}, open(S + 'ep13_audio.json', 'w'))
print(len(sfx))
