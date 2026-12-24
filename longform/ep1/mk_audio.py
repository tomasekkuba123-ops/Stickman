# LF1 audio: python3 mk_audio.py <workdir> -> lf1_audio.json + lf1_sections.json. All sounds are synthesized here or come from the self-made kidsfx/.
import json, os, subprocess, sys, wave
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lines import SCENES, R
W = sys.argv[1].rstrip('/') + '/'; K = W + 'kidsfx/'; X = W + 'lffx/'; os.makedirs(X, exist_ok=True); SR = 48000; rng = np.random.default_rng(7)
def T(d): return np.arange(int(SR * d)) / SR
def lp(x, f): # one-pole twice, fast enough through fft
    F = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F / (1 + (q / f) ** 4), len(x))
def hp(x, f): return x - lp(x, f)
def N(d): return rng.standard_normal(int(SR * d))
def save(n, x, peak=0.8):
    x = x / (np.abs(x).max() + 1e-9) * peak; k = min(200, len(x) // 4); x[-k:] *= np.linspace(1, 0, k)
    with wave.open(X + n + '.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
t = T(0.9); save('buzzer', np.tanh(3 * (np.sign(np.sin(2 * np.pi * 116 * t)) + np.sign(np.sin(2 * np.pi * 174 * t)))) * np.minimum(1, t * 80) * (t < 0.85), 0.7)
t = T(0.7); save('lights', np.sin(2 * np.pi * (70 * t + 6 * np.exp(-t * 30))) * np.exp(-t * 9) + 0.5 * lp(N(0.7), 2500) * np.exp(-t * 40))
t = T(0.06); save('tick', np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 130) + 0.3 * hp(N(0.06), 3000) * np.exp(-t * 200), 0.6)
t = T(0.22); c = np.zeros(len(t))
for k in range(9): i = int(SR * (0.004 + 0.017 * k * (0.7 + 0.6 * rng.random()))); n = min(700, len(t) - i); c[i:i + n] += rng.standard_normal(n) * np.exp(-np.arange(n) / 110) * (1 - k * 0.08)
save('crunch', lp(hp(c, 500), 6500), 0.8)
t = T(1.0); save('heart', sum(np.where(t > a, np.sin(2 * np.pi * 52 * (t - a)) * np.exp(-np.maximum(t - a, 0) * 16) * g, 0) for a, g in [(0.0, 1), (0.22, 0.7)]))
t = T(0.35); save('snap', hp(N(0.35), 900) * np.exp(-t * 60) + 0.6 * np.sin(2 * np.pi * 420 * t) * np.exp(-t * 45))
t = T(1.6); cr = lp(N(1.6), 900) * np.exp(-t * 5) * 2.2 + np.sin(2 * np.pi * 58 * t) * np.exp(-t * 7) * 1.5
for k in range(34): i = int(SR * (0.03 + 1.1 * rng.random() ** 1.6)); f = 900 + 2600 * rng.random(); n = min(5000, len(t) - i); q = np.arange(n) / SR; cr[i:i + n] += 0.35 * np.sin(2 * np.pi * f * q) * np.exp(-q * 45)
save('crash', cr)
t = T(0.55); f = 95 + 40 * np.sin(2 * np.pi * 7 * t) - 60 * t; save('burp', lp(np.tanh(4 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.6 * np.sin(2 * np.pi * 33 * t))), 900) * np.sin(np.pi * t / 0.55) ** 0.6)
t = T(1.5); f = 58 + 26 * np.sin(2 * np.pi * 1.3 * t) + 14 * np.sin(2 * np.pi * 5.1 * t); save('growl', lp(np.tanh(3 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * (1 + 0.8 * np.sin(2 * np.pi * 17 * t + 2 * np.sin(9 * t))), 520) * np.sin(np.pi * t / 1.5) ** 0.7)
t = T(0.9); save('crinkle', hp(N(0.9), 2500) * (lp((rng.random(len(t)) > 0.9985).astype(float) * 60, 60) ** 1) , 0.6)
t = T(0.5); save('whoosh', lp(hp(N(0.5), 300), 1600) * np.sin(np.pi * t / 0.5) ** 2, 0.7)
t = T(1.4); f = 300 * (1 - 0.72 * (t / 1.4) ** 0.6); save('fallwhistle', np.sin(2 * np.pi * np.cumsum(f * 4) / SR) * np.minimum(1, t * 20) * (1 - t / 1.5), 0.5)
t = T(1.6); f = 180 * 2 ** (2.2 * t / 1.6); save('riser', (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.6 * lp(N(1.6), 3000)) * (t / 1.6) ** 2, 0.7)
t = T(1.8); save('boom', np.sin(2 * np.pi * (44 * t + 9 * (1 - np.exp(-t * 14)))) * np.exp(-t * 2.6) + 0.3 * lp(N(1.8), 300) * np.exp(-t * 5))
t = T(1.6); s = np.zeros(len(t)); 
for i, f in enumerate([523, 659, 784, 1047]): q = np.maximum(t - 0.11 * i, 0); s += np.where(t > 0.11 * i, (np.sin(2 * np.pi * f * q) + 0.3 * np.sin(4 * np.pi * f * q)) * np.exp(-q * (3 if i == 3 else 9)), 0)
save('fanfare', s)
# --- timeline
st = {}; q = 0
for n, d in SCENES: st[n] = q; q += d
sec = [('hook', 0, 'soar'), ('hook', 3.9, 'tense'), ('hook', 8.2, 'soar'), ('rules', 0, 'quirky'), ('bucket', 0, 'tense'), ('bucket', 10.6, 'quirky'), ('plan', 0, 'mystery'), ('plan', 10.9, 'playful'), ('bored', 0, 'quirky'), ('night', 0, 'mystery'), ('sand', 0, 'playful'), ('sand', 7, 'tense'), ('sand', 23, 'quirky'), ('offer', 0, 'quirky'), ('offer', 9, 'tense'), ('offer', 21, 'quirky'), ('offer', 27, 'tense'), ('accuse', 0, 'tense'), ('accuse', 7.2, 'playful'), ('accuse', 16, 'quirky'), ('accuse', 24, 'mystery'), ('trap', 0, 'mystery'), ('trap', 11, 'playful'), ('trap', 14, 'quirky'), ('pizza', 0, 'warm'), ('pizza', 13, 'tense'), ('pizza', 21.4, 'soar'), ('pizza', 25, 'warm'), ('stare', 0, 'tense'), ('deal', 0, 'quirky'), ('deal', 5.2, 'tense'), ('deal', 16, 'quirky'), ('truth', 0, 'warm'), ('truth', 11.6, 'tense'), ('truth', 17.6, 'soar'), ('bill', 0, 'soar'), ('bill', 9.6, 'quirky'), ('gus', 0, 'mystery'), ('gus', 9.2, 'soar')]
json.dump([{"t": round(st[s] + o, 2), "mood": m} for s, o, m in sec], open(W + 'lf1_sections.json', 'w'))
sil = [('rules', 13.3, 16.0), ('bucket', 7.4, 9.7), ('plan', 6.0, 7.5), ('bored', 11.2, 13.0), ('night', 10.0, 12.6), ('sand', 4.8, 7.0), ('sand', 15.8, 23.2), ('sand', 28.6, 31.6), ('offer', 22.6, 25.4), ('offer', 30.3, 31.1), ('accuse', 19.4, 22.3), ('trap', 4.4, 11.0), ('trap', 13.6, 17.0), ('pizza', 15.2, 21.4), ('stare', 2.4, 9.6), ('deal', 9.3, 14.3), ('truth', 7.0, 8.6), ('truth', 11.4, 14.4), ('truth', 20.2, 23.2), ('bill', 14.4, 17.0), ('bill', 19.6, 24), ('gus', 1.2, 3.4), ('gus', 4.4, 6.2)]
mv = [[round(st[s] + a, 2), round(st[s] + b, 2), 0.02] for s, a, b in sil]; sfx = []
cnt = {}
for i, (s, off, w, cap, tx, o) in enumerate(R):
    j = i % 4; k = cnt.get((j, w), 0); cnt[(j, w)] = k + 1; fn = W + f"lf{j}_{w}" + (f"_{k}" if k else "") + ".wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn])); T0 = st[s] + off
    sfx.append([fn, T0, 3.4 if w == 'gu' else 2.1, 0])
    if not any(a <= T0 <= b for a, b, z in mv if z <= 0.05): mv.append([round(T0 - 0.15, 2), round(T0 + d + 0.15, 2), 0.09])
def E(s, u, n, vol, p=0): sfx.append([(X if os.path.exists(X + n + '.wav') else K) + n + '.wav', round(st[s] + u, 3), round(vol * 0.62, 3), p])
def steps(s, a, b, every=0.27, vol=0.16, p=0, n='tap'):
    u = a; i = 0
    while u < b: E(s, u, n, vol * (1 if i % 2 else 0.8), p); u += every; i += 1
def crow(s, u, n=0.3): E(s, u, 'kids_ooh', n)
E('hook', 0, 'boom', .5); E('hook', 3.8, 'whoosh', .5); E('hook', 3.95, 'sting', .35); E('hook', 6.5, 'whoosh', .6); E('hook', 7.45, 'lights', .8); E('hook', 8.2, 'boom', .7); E('hook', 8.2, 'fanfare', .4); E('hook', 8.45, 'kaching', .5)
E('rules', 2.0, 'buzzer', .3); E('rules', 9.0, 'chime', .3); E('rules', 14.4, 'crickets' if 0 else 'drip', .4); E('rules', 15.5, 'squeak', .25); E('rules', 17.4, 'clang', .7); E('rules', 21.4, 'drip', .4); E('rules', 22.4, 'gurgle', .15); steps('rules', 24.7, 25.9)
E('bucket', .2, 'wind', .35); E('bucket', .4, 'rustle', .25); E('bucket', 1.4, 'rustle', .25); E('bucket', 2.4, 'rustle', .25)
for u in (3.4, 4.6, 5.6): E('bucket', u, 'whoosh', .35); E('bucket', u + .05, 'boom', .35)
for u in (6.5, 7.4, 8.1): E('bucket', u, 'heart', .45)
E('bucket', 7.9, 'rope', .25); steps('bucket', 9.0, 9.6, .1, .35); E('bucket', 9.65, 'bonk', 1); E('bucket', 9.67, 'boom', .6); E('bucket', 10.3, 'thud', .5, -.4); E('bucket', 10.35, 'thud', .5, .4); E('bucket', 10.0, 'peep', .2); E('bucket', 10.8, 'peep', .15); steps('bucket', 10.8, 12.4, .3, .22, 0, 'squeak'); E('bucket', 13.2, 'whistle', .25); E('bucket', 14.0, 'clang', .7); E('bucket', 14.6, 'chime', .4)
steps('plan', .9, 3.0, .3, .13, .5); E('plan', 3.9, 'creak', .4, .4); E('plan', 6.4, 'ding', .3); E('plan', 7.8, 'rustle', .4, .4); E('plan', 8.8, 'clunk', .35, .4); steps('plan', 9.1, 11, .3, .13, .5); E('plan', 10.6, 'whoosh', .5); E('plan', 11.12, 'thud', .8)
E('plan', 13.2, 'rope', .3); [E('plan', 16.6 + .7 * k, 'thud', .3) for k in range(3)]; E('plan', 18.3, 'whirr', .15)
for k in range(5): E('bored', .1 + k * .5, 'tick', .5)
E('bored', 0, 'boom', .3); steps('bored', 3.8, 6, .22, .3, 0, 'thud'); [E('bored', 8 + k * .9, 'pop2', .2) for k in range(3)]; [E('bored', 11.4 + k * .5, 'tick', .45) for k in range(4)]; E('bored', 13.6, 'squeak', .25)
E('night', .5, 'lights', .9); [E('night', 1.2 + k * 2.6, 'snore', .3, -.3 if k % 2 else .2) for k in range(6)]; steps('night', 4.4, 6.9, .42, .3, 0, 'squeak'); E('night', 7.2, 'crinkle', .7, .3); E('night', 9.4, 'crunch', 1.1, .3); E('night', 10.1, 'sting', .35); E('night', 11.1, 'heart', .6); E('night', 11.9, 'heart', .6); [E('night', 12.75 + k * .27, 'crunch', .8 + .2 * (k % 2), .2) for k in range(11)]; [E('night', 15.9 + k * .1, 'tick', .4) for k in range(15)]; E('night', 17.7, 'burp', .7)
E('sand', 0, 'boom', .5); E('sand', 0, 'bell', .3); E('sand', 3.9, 'creak', .45); E('sand', 4.75, 'whoosh', .3); E('sand', 5.4, 'sting', .4); steps('sand', 8.7, 10.3, .2, .3); E('sand', 15.75, 'pop2', .9); E('sand', 16.3, 'boing', .5); E('sand', 16.35, 'roll', .32); E('sand', 18.6, 'roll', .18); E('sand', 19.6, 'wobble', .3); E('sand', 20.3, 'wobble', .4); E('sand', 21.0, 'thud', .4); E('sand', 21.8, 'squeak', .15); steps('sand', 25.6, 26.4, .28, .2); [E('sand', 28.8 + k * .9, 'creakb', .22) for k in range(2)]; E('sand', 30.3, 'ding', .6); E('sand', 31.0, 'chime', .3)
steps('offer', .2, 2.7, .32, .25); E('offer', 2.9, 'kaching', .5); [E('offer', 8.9 + k * .7, 'squeak', .5) for k in range(4)]; E('offer', 11.7, 'kaching', .7); E('offer', 14.4, 'whoosh', .4); E('offer', 15.4, 'rope', .5); [E('offer', 27.3 + k * .75, 'creak', .3) for k in range(4)]; E('offer', 28.2, 'riser', .4); E('offer', 30.3, 'snap', 1); E('offer', 30.35, 'fallwhistle', .4); E('offer', 31.1, 'crash', 1.5); E('offer', 31.12, 'boom', .7); E('offer', 32.6, 'peep', .2); E('offer', 33.4, 'peep', .15); E('offer', 34, 'clunk', .3)
E('accuse', 0, 'boom', .5); E('accuse', 0, 'bell', .3); E('accuse', 7.3, 'whoosh', .4); E('accuse', 9.6, 'rustle', .4); [E('accuse', 14.4 + k * .28, 'crunch', .55, .5) for k in range(9)]; E('accuse', 16.2, 'whoosh', .3); E('accuse', 19.6, 'crunch', .8, .5); E('accuse', 20.3, 'gurgle', .15, .4); E('accuse', 24.0, 'lights', .5); E('accuse', 27.1, 'thunder', .8); E('accuse', 27.1, 'sting', .3)
steps('trap', .1, 3, .35, .16); [E('trap', .4 + k * .5, 'jingle' if k == 5 else 'plink', .2) for k in range(5)]; E('trap', 1.7, 'rope', .3); E('trap', 4.3, 'lights', 1); [E('trap', 1.6 + k * 2.6, 'snore', .3, -.5) for k in range(4)]; steps('trap', 6.3, 7.9, .4, .3, .3, 'squeak'); E('trap', 8.2, 'crinkle', .7, .4); [E('trap', 9.1 + k * .3, 'crunch', .8, .4) for k in range(5)]; steps('trap', 10.2, 10.9, .1, .3); E('trap', 11.0, 'jingle', .8); E('trap', 11.05, 'boing', .7); E('trap', 11.6, 'clang', .9, -.3); E('trap', 11.9, 'rope', .6); E('trap', 12.1, 'bonk', .9, .3); E('trap', 12.35, 'crash', .5); E('trap', 12.6, 'boing', .9); E('trap', 12.95, 'whistle', .3); E('trap', 13.3, 'thud', .7); E('trap', 13.6, 'lights', .7); [E('trap', 14.1 + k * .8, 'creak', .3) for k in range(8)]; [E('trap', 14.9 + k * .285, 'tap', .35, .3) for k in range(10)]; E('trap', 16.9, 'snore', .25, -.5); E('trap', 19.6, 'snore', .3, -.5)
E('pizza', 0, 'boom', .5); E('pizza', 0, 'bell', .3); E('pizza', 1.6, 'growl', 1); E('pizza', 3.4, 'whirr', .2); E('pizza', 5.2, 'tap', .4); E('pizza', 5.45, 'tap', .4); E('pizza', 6.4, 'chime', .2); E('pizza', 9.9, 'growl', .4); steps('pizza', 11, 12.8, .32, .2, .3); E('pizza', 13.4, 'creak', .4); E('pizza', 14.1, 'glow', .4); E('pizza', 15.8, 'sting', .5); [E('pizza', 16.6 + k, 'heart', .45) for k in range(5)]; E('pizza', 21.3, 'whoosh', .7); E('pizza', 22.4, 'whoosh', .7); E('pizza', 22.4, 'riser', .5); E('pizza', 23.5, 'buzzer', .7); E('pizza', 24.7, 'splat', 1); E('pizza', 24.72, 'thud', .7); E('pizza', 25.9, 'boom', .8); E('pizza', 25.9, 'clang', .3); E('pizza', 29.4, 'chime', .25); steps('pizza', 35, 36.4, .33, .25)
E('stare', 0, 'wind', .3); E('stare', 2.3, 'whoosh', .3); [E('stare', 2.6 + k * .75, 'heart', .45) for k in range(3)]; [E('stare', 2.8 + k * .3, 'rope', .1) for k in range(5)]; E('stare', 4.5, 'whoosh', .3); [E('stare', u, 'plip', .6) for u in (5.3, 6.0, 6.6)]; [E('stare', 7 + k * .5, 'tick', .5) for k in range(4)]; E('stare', 9.2, 'creak', .4); E('stare', 9.55, 'thud', 1)
E('deal', 0, 'boom', .5); E('deal', 0, 'bell', .3); E('deal', 5.4, 'heart', .5); E('deal', 7.0, 'heart', .6); E('deal', 9.05, 'whoosh', .6); [E('deal', 9.5 + k * .5, 'tick', .5) for k in range(9)]; E('deal', 10.8, 'squeak', .2); E('deal', 12.7, 'squeak', .2); E('deal', 14.1, 'thud', .4)
E('truth', 1.9, 'plink', .3); [E('truth', 4.4 + k * .4, 'crunch', .8) for k in range(6)]; E('truth', 4.9, 'glow', .25); E('truth', 7.0, 'crunch', .5); E('truth', 10, 'swish', .3); E('truth', 11.7, 'sting', .5); E('truth', 12, 'crinkle', .4); E('truth', 14.2, 'whoosh', .7); steps('truth', 17.7, 19.5, .14, .35); E('truth', 19.6, 'whoosh', .3); [E('truth', 20.7 + k * .5, 'heart', .45) for k in range(3)]; E('truth', 22.5, 'buzzer', .8); E('truth', 23.3, 'boom', .8); E('truth', 23.3, 'clang', .3)
E('bill', 0, 'fanfare', .6); E('bill', .1, 'kids_cheer', .6); [E('bill', .55 + k * .75, 'thud', .25) for k in range(6)]; E('bill', 5.2, 'swish', .5); [E('bill', 5.4 + k * .3, 'paper', .35) for k in range(13)]; E('bill', 9.5, 'thud', .3); E('bill', 14.5, 'kaching', .6); E('bill', 15, 'thud', .4); E('bill', 12.9, 'sting', .35); E('bill', 17.6, 'pop2', .7); E('bill', 17.8, 'clang', .25); E('bill', 21, 'pop2', .4); E('bill', 23.3, 'tick', .5)
E('gus', 1.2, 'lights', .9); E('gus', 2, 'wind', .15); E('gus', 3.6, 'pop2', .7); E('gus', 4.4, 'squeak', .2); E('gus', 5.2, 'squeak', .2); E('gus', 9.3, 'fanfare', .6); E('gus', 9.4, 'kids_cheer', .5); [E('gus', 9.3 + k * .9, 'puff', .4) for k in range(4)]; E('gus', 10.3, 'ding', .5); E('gus', 13.8, 'whoosh', .5); [E('gus', 14.15 + k * .18, 'pop2', .5) for k in range(4)]
miss = sorted({s[0] for s in sfx if not os.path.exists(s[0])}); assert not miss, miss
json.dump({"sections": W + "lf1_sections.json", "music_engine": W + "kids_music.py", "dur": q, "default_vol": 0.21, "music_vol": mv, "sfx": sfx}, open(W + 'lf1_audio.json', 'w')); print(len(sfx), 'sounds', q, 's')
