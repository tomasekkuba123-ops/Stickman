import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
fs = sorted(glob.glob(os.path.join(d, '[0-9]*.png')))
W, H = 480, 270; cols = 4
im = Image.new('RGB', (W * cols, H * ((len(fs) + cols - 1) // cols)))
for i, f in enumerate(fs):
    t = Image.open(f).convert('RGB').resize((W, H)); dr = ImageDraw.Draw(t)
    fr = int(os.path.basename(f)[:4]); dr.text((6, 4), '%d  %.2fs' % (fr, (fr - 1) / 30), fill=(255, 0, 255))
    im.paste(t, ((i % cols) * W, (i // cols) * H))
im.save(out, quality=82)
