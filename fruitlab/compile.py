"""Compilation: all fruit videos in one, with a short title card before each part.

usage: python compile.py out.mp4 name1=video1.mp4 name2=video2.mp4 ...
Every part except the last is cut before its end caption ("Which one was the most satisfying?"),
so the question appears only once, at the very end.
"""
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from compose import text_layer  # noqa: E402

W, H, FPS = 1920, 1080, 30
CARD = 1.2      # s, title card
CUT = 43.0      # s, length of every part except the last
FADE = 0.25


def card(path, idx, total, name):
    img = Image.new("RGB", (W, H), (12, 12, 13))
    big = text_layer(name, 150)
    small = text_layer(f"{idx} / {total}", 46, fill=(230, 60, 60))
    img.paste(big, ((W - big.width) // 2, (H - big.height) // 2 - 30), big)
    img.paste(small, ((W - small.width) // 2, (H + big.height) // 2 + 10), small)
    wm = text_layer("UNREAL TEXTURE LAB", 28, fill=(245, 245, 245), track=6)
    img.paste(wm, (W - wm.width - 48, H - wm.height - 40), wm)
    img.save(path)


def main():
    out, parts = sys.argv[1], [a.split("=", 1) for a in sys.argv[2:]]
    tmp = tempfile.mkdtemp()
    inputs, chains, n = [], [], len(parts)
    for i, (name, video) in enumerate(parts):
        png = os.path.join(tmp, f"card{i}.png")
        card(png, i + 1, n, name)
        inputs += ["-loop", "1", "-t", str(CARD), "-i", png,
                   "-f", "lavfi", "-t", str(CARD), "-i", "anullsrc=r=48000:cl=stereo", "-i", video]
        c, s, v = 3 * i, 3 * i + 1, 3 * i + 2
        dur = None if i == n - 1 else CUT
        trim = f"trim=0:{dur}," if dur else ""
        atrim = f"atrim=0:{dur}," if dur else ""
        end = (dur or 46.8) - FADE
        chains.append(f"[{c}:v]fps={FPS},format=yuv420p,fade=in:0:d={FADE},fade=out:st={CARD - FADE}:d={FADE},setsar=1[cv{i}]")
        chains.append(f"[{s}:a]aformat=sample_rates=48000:channel_layouts=stereo[ca{i}]")
        chains.append(f"[{v}:v]{trim}setpts=PTS-STARTPTS,scale={W}:{H},fps={FPS},format=yuv420p,setsar=1,"
                      f"fade=in:0:d={FADE}" + (f",fade=out:st={end}:d={FADE}" if dur else "") + f"[vv{i}]")
        chains.append(f"[{v}:a]{atrim}asetpts=PTS-STARTPTS,aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo,"
                      f"afade=in:0:d=0.1" + (f",afade=out:st={end}:d={FADE}" if dur else "") + f"[va{i}]")
    seq = "".join(f"[cv{i}][ca{i}][vv{i}][va{i}]" for i in range(n))
    fc = ";".join(chains) + f";{seq}concat=n={2 * n}:v=1:a=1[v][a0];[a0]loudnorm=I=-14:TP=-1.5:LRA=11[a]"
    cmd = ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
           "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-r", str(FPS),
           "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out]
    subprocess.run(cmd, check=True)


if __name__ == "__main__":
    main()
