# Better Fruits 3D (strawberry, banana, pineapple)
Procedural three.js models of the three gamer fruits + a 12.5 s 9:16 test animation.
- `fruits.js`: models, rig (2-bone IK arms and legs), faces/expressions, room set, animation timeline, camera, text overlays
- `index.html`: open it via a local server (`npm i three@0.170.0 && python3 -m http.server 8765`), then visit `?play=1` for live playback or `?t=5` for one frame
- `capture.js`: `node capture.js frames 1 30` renders every frame (1080x1920, 30 fps) through headless Chromium
- `sections.json`: music moods for `tools/music_bed.py`; SFX from `sfx/`
Output: `02-videos/better-fruits/better_fruits_test.mp4`

## Episodes
- `lag.html` / `lag.js`: "LAG" (30 s). Render: `PAGE=lag.html DUR=30 node capture.js frames 1 30`
- `heist.html` / `heist.js`: HEIST CLUB EP1 "The Last Console" (30 s, neon Fruit City, car chase). Render: `PAGE=heist.html DUR=30 node capture.js frames 1 30`
- `ep2.html` / `ep2.js`: HEIST CLUB EP2 "The Secret Recipe" (30 s, juice bar + giant blender). Render: `PAGE=ep2.html DUR=30 node capture.js frames 1 30`
- music: `tools/music_bed.py <ep>_sections.json music.wav 30`, SFX from `sfx/`
- `ep3.html` / `ep3.js`: HEIST CLUB EP3 "Prison Break" (30 s, jail front on the Fruit City street, neon cell block, tunnel, first character voices). Render: `PAGE=ep3.html DUR=30 node capture.js frames 1 30`
  - voices: `python3 make_vo.py voices.json` (Kokoro TTS, pitched up) -> `vo_*.wav` + `ep3_vo.js` mouth envelopes; `ep3.js` = heist head + EP2 part A + setScene/drawStar + `ep3_vo.js` + EP3 tail
  - audio: `python3 ../../../.claude/skills/better-fruits-episode/scripts/mix_audio.py e3_audio.json e3_mix.wav`
