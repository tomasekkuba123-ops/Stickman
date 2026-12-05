# Unreal Texture Lab: "1 Cut vs 10,000 Cuts" fruit template

The watermelon project (branch `claude/blender-bpy-watermelon-video-oz9nb4`) turned into a template:
one shared scene + one small spec file per fruit, so every video has the same studio, camera, knife,
HUD, pacing and sound design.

| file | what |
|---|---|
| `core.py` | everything shared: shape/fracture, branded knife, studio (cream table, dark bg, lights, camera), rigid bodies, juice, puddle, the six phases (0 hook, 1, 10, 100, 1,000, 10,000) and the resumable render loop |
| `fruits/<name>.py` | the fruit: `shape()`, skin + flesh shaders (`materials`), `JUICE` colour/amount, `decorate()` extras (kiwi fuzz, wet beads ...), gravity scale, camera distance |
| `profiles.py` | per-fruit sound profile (crunchy vs wet) + fruit labels (no bpy) |
| `sound.py` | procedural ASMR track from the cut/physics events |
| `compose.py` | titles, counter, red progress bar, watermark, ending question; H.264 30 fps |
| `render_all.sh` / `watchdog.sh` | resumable render of a whole video, auto-restart if it dies or stalls |

## Setup
```bash
uv venv -p python3.11 bpyenv && uv pip install -p bpyenv/bin/python bpy   # Blender 5.0 as a module
export PY=$PWD/bpyenv/bin/python
```

## Use
```bash
$PY build.py kiwi 1 --frames 120,300 --res 50 --out test     # test stills
bash render_all.sh kiwi preview                               # 960x540 preview, all phases + sound
bash watchdog.sh kiwi final &                                 # 1920x1080 final, survives interruptions
```

## Rules kept from the melon (quality checklist)
- fruit rests naturally, flattened where it touches the table
- cuts at random angles, irregular chunks of different sizes (no grids); 10 slices with uneven spacing
- juice in the fruit's colour, clear + glossy (transmission), never dark/blood-like
- knife readable (low motion blur), 1 CUT in slow-mo, HUD top-left away from the knife
- hook: motion from frame 1
- wet glossy cut faces with flesh texture/seeds
- after 1 CUT the halves roll open and turn their cross-section to the camera
