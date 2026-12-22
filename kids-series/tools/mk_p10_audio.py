# EP10 audio (rules from kids-series/CLAUDE.md): kids_music band, series jingle, signature sound per character, music drops out in tense moments
import json, subprocess
S = '/tmp/claude-0/s/519956574866/scratchpad/fruit/'; K = S + 'kidsfx/'
sec = [(0, 'quirky'), (2.8, 'soar'), (5.8, 'playful'), (10.4, 'quirky'), (23.2, 'playful'), (31.4, 'quirky'), (40.0, 'tense'), (42.0, 'quirky'), (51.0, 'warm'), (60.4, 'soar'),
       (68.2, 'tense'), (80.0, 'soar'), (86.0, 'playful'), (95.0, 'playful'), (106.0, 'quirky'), (111.8, 'warm'), (119.8, 'soar'), (138.0, 'soar'), (145.2, 'playful'), (151.4, 'warm'), (156.0, 'playful'), (161.0, 'warm')]
json.dump([{"t": t, "mood": m} for t, m in sec], open(S + 'ep10_sections.json', 'w'))
v = json.load(open(S + 'voicesp10.json')); P = json.load(open(S + 'pts10_out.json')); cnt = {}; sfx = []
# music silent: logo handled by jingle; countdown before the launch, the wobbling tower until the star is placed, Bob's countdown
mv = [[2.8, 5.8, 0.0], [40.0, 42.0, 0.0], [73.0, 79.9, 0.0], [118.8, 120.0, 0.0], [156, 164, 0.13]]
SIG = {'bob': ('tap', 0.22), 'lili': ('ding', 0.16), 'klik': ('clack', 0.2), 'pip': ('peep', 0.2), 'nana': ('plink', 0.18), 'blu': ('blub', 0.2)}
for L in v['lines']:
    k = cnt.get(L['who'], 0); cnt[L['who']] = k + 1
    fn = S + f"vop10_{L['who']}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    sfx.append([fn, L['t0'], 1.3 if L['who'] != 'pip' else 1.4, L.get('pan', 0)])
    if not any(a <= L['t0'] <= b for a, b, _ in mv if _ == 0.0): mv.append([L['t0'] - 0.15, L['t0'] + d + 0.15, 0.1])
    s, vol = SIG[L['who']]; sfx.append([K + s + '.wav', L['t0'] - 0.25, vol, L.get('pan', 0)])
E = lambda n, t, vol, p=0: sfx.append([K + n + '.wav', t, vol, p])
E('breeze8', 0.0, 0.16); E('waves9', 0.0, 0.07)
E('jingle', 2.8, 0.75)
for t0 in [0.3, 1.0, 1.7]: E('boing', t0 + 0.4, 0.18); E('thud', t0 + 0.5, 0.15)
# attempt 1: crates
for t0 in [11.4, 13.4, 15.4, 17.4]: E('swish', t0 + 0.25, 0.2); E('clunk', t0 + 1.35, 0.32, -0.2)
for t0 in [19.5, 19.8, 20.1, 20.4]: E('tap', t0, 0.18)
E('creak', 20.8, 0.3); E('wobble', 21.4, 0.35); E('creak', 22.4, 0.3)
E('clang', FALL := 23.2, 0.2); E('thud', 23.5, 0.45, P['crash']); E('thud', 23.7, 0.35); E('thud', 23.9, 0.3); E('rustle', 24.0, 0.45); E('bonk', 24.2, 0.5); E('kids_ooh', 23.4, 0.2)
# attempt 2: spring launcher
E('ratchet', 37.6, 0.35); E('ratchet', 38.6, 0.35); E('boing', 39.2, 0.2)
E('tick', 40.0, 0.25) if False else None
for t0 in [40.0, 40.6, 41.2]: E('tap', t0, 0.25)
E('boing', 42.0, 0.6, P['boing']); E('swish', 42.3, 0.35); E('swish', 43.5, 0.3); E('splat', 44.6, 0.6, P['splat']); E('munch', 47.9, 0.4); E('munch', 48.5, 0.35)
E('sting', 51.2, 0.25)
# attempt 3: friend tower
for t0 in [62.6, 64.4, 65.6, 68.4]: E('boing', t0 + 0.1, 0.25); E('thud', t0 + 0.45, 0.2)
E('creak', 71.0, 0.25); E('wobble', 74.0, 0.4); E('creak', 75.5, 0.3); E('creak', 77.6, 0.25)
E('chime', 79.85, 0.55, P['star']); E('glow', 80.0, 0.4); E('kids_cheer', 80.5, 0.35); E('pop2', 80.1, 0.3)
E('swish', 83.2, 0.4); E('rustle', 84.0, 0.5, P['hay']); E('bonk', 84.4, 0.5); E('rustle', 84.3, 0.3)
# festival
E('chime', 91.0, 0.3); E('plink', 91.4, 0.2); E('plink', 91.7, 0.2)
E('market_murmur', 92.0, 0.08); E('market_murmur', 104.0, 0.08)
E('munch', 109.8, 0.4); E('munch', 110.4, 0.35); E('munch', 111.0, 0.3)
E('crickets', 112.0, 0.08)
# fireworks: whistle up (swish) + pop/boom for each shell
import math
SH = [119.8, 120.6, 121.4, 122.2, 123.0, 124.0, 127.6, 131.4] + [137.0, 137.4, 137.9, 138.5, 139.0, 139.4, 139.9, 140.4, 141.0, 141.5, 142.0, 142.4, 142.9, 143.4, 143.8] + [145.0, 145.8, 146.8, 147.6, 148.4, 149.4, 150.2]
for i, t0 in enumerate(SH):
    rise = 1.2; E('whirr', t0, 0.08); E('thud', t0 + rise, 0.45 + 0.1 * (i % 3), (-0.4 + 0.2 * (i % 5))); E('pop2', t0 + rise + 0.05, 0.3); E('sparkle' if False else 'chime', t0 + rise + 0.4, 0.06)
E('kids_ooh', 121.2, 0.3); E('kids_ooh', 125.4, 0.2); E('kids_cheer', 144.2, 0.35); E('kids_cheer', 148.0, 0.45)
E('sting', 156.0, 0.6)
json.dump({"sections": "ep10_sections.json", "music_engine": S + "kids_music.py", "dur": 163, "default_vol": 0.24, "music_vol": mv, "sfx": sfx}, open(S + 'ep10_audio.json', 'w'))
print(len(sfx))
