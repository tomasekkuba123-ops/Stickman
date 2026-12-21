# Unreal Texture Lab: "1 Cut vs 10,000 Cuts"

Episodes live in `episode.py` (select with `CUTS_EP=1|2`, default 2):
- EP1: lemon, pomegranate, apple, pineapple, strawberry; 5 x 24 s = 2:00 (finale at 20 s)
- EP2: starfruit, mango, avocado (with stone), banana, papaya, cantaloupe; 6 x 30 s = 3:00 (finale at 25 s)

Each fruit can be rendered on its own branch `claude/cuts-<fruit>` as `cuts/segments/<fruit>.mp4`; `merge.sh` collects them.

## EP1 notes

Format: 1920x1080, 30 fps, exactly 2:00 (5 x 24 s). Black glossy table, chef's knife (UNREAL TEXTURE LAB etch), juice, no music.

| file | what |
|---|---|
| `scene.py` | procedural Blender scene for one fruit (24 s): 1 CUT (0-3.5 s), 10,000 CUTS (3.5-20 s, cuts speed up to ~8/s, slices dealt into a fan), finale (20-24 s, wide fan). Writes `cuts.json` with the cut times. |
| `sound.py` | synthesized ASMR track (crunch, juicy squelch, board tock, drips, slice swishes) + whoosh/impact from `pack/Stick3D-Pack/sfx` |
| `compose.py` | upscale, Anton titles (1 CUT white / 10,000 CUTS yellow), CUTS counter, watermark, whip transitions, H.264 + AAC at -14 LUFS |
| `render_all.sh` | resumable render of all five fruits |

## Setup
```bash
uv venv -p 3.11 bpyenv && uv pip install -p bpyenv/bin/python bpy   # Blender 5.0 with OIDN
pip install scipy pillow numpy
```

## Run
```bash
bpyenv/bin/python scene.py -- --fruit lemon --out test/ --frames 50,330,700 --samples 4 --res 33   # quick stills
./render_all.sh                      # frames/<fruit>/0001-0720.png at 1280x720, 8 spp + OIDN
python3 sound.py frames audio.wav
python3 compose.py frames audio.wav out/cuts_1_vs_10000.mp4
```
