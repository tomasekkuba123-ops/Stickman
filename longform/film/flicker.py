# flicker.py framesdir [step]: finds single-frame flashes/pops: frame i differs from both neighbours while the neighbours match each other
import glob, sys, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
def rd(f): return np.asarray(Image.open(f).convert('L').resize((96, 54), Image.BILINEAR), np.float32)
if __name__ == '__main__':
    fs = sorted(glob.glob(sys.argv[1] + '/f_*.jpg'))
    with ProcessPoolExecutor(4) as ex: a = np.stack(list(ex.map(rd, fs, chunksize=100)))
    n = np.array([int(f[-9:-4]) for f in fs]); ok = (n[2:] - n[:-2]) == 2
    # area (blocks of the picture) that jumps away and straight back
    d1 = np.abs(a[1:-1] - a[:-2]); d2 = np.abs(a[1:-1] - a[2:]); d3 = np.abs(a[2:] - a[:-2]); blink = np.minimum(d1, d2) - d3; s = (np.clip(blink, 0, None) > 14).mean((1, 2)) * 100; s[~ok] = 0
    print(len(fs), 'frames,', int((s > 1.5).sum()), 'suspicious'); 
    c = [];  # clusters: suspicious frames closer than half a second
    for i in np.where(s > 1.5)[0]:
        f = n[i + 1]
        if c and f - c[-1][1] < 15: c[-1][1] = f; c[-1][2] += 1; c[-1][3] = max(c[-1][3], s[i])
        else: c.append([f, f, 1, s[i]])
    for a_, b_, k, m in c: print(f'{a_}-{b_}  t={a_ / 30:.1f}-{b_ / 30:.1f}  {k} frames, max {m:.0f}%')
