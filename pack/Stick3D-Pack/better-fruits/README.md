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
- `ep4.html` / `ep4.js`: HEIST CLUB EP4 "Getaway Driver" (30 s, rainy neon street, cautious banana driver, traffic lights, ramp jump, twist: it was a game on the HQ TV). Render: `PAGE=ep4.html DUR=30 node capture.js frames 1 30`
  - `ep4.js` = heist head + EP2 part A + setScene/drawStar + `ep4_vo.js` (from `make_vo.py voices4.json ep4_vo.js`) + `fx.js` (shared bloom/voice helpers) + EP4 tail
  - rain upgrade: instanced rain around the camera, matte wet road + neon reflection planes, ripples, drops on the lens
  - audio: `mix_audio.py e4_audio.json e4_mix.wav` (new sfx: rain, screech, gameover)
- `ep5.html` / `ep5.js`: HEIST CLUB EP5 "Undercover" (30 s, disguises in HQ, VIP penthouse over Fruit City, golden controller, laser grid, twist: WANTED screen "THE MOUSTACHE GANG"). Render: `PAGE=ep5.html DUR=30 node capture.js frames 1 30`
- `ep6.html` / `ep6.js`: HEIST CLUB EP6 "The Vault" (30 s, the gang tries to hack and drill an "uncrackable" vault for hours; twist: the door just said PULL). Voices v2 (`voices6.json`, several lines per character with shout/whisper/echo). Render: `PAGE=ep6.html DUR=30 node capture.js frames 1 30`
- `ep7.html` / `ep7.js`: HEIST CLUB EP7 "The Rope" (30 s, getaway by speedboat from Fruit Beach; the boat is still tied to the dock and slingshots back in front of the cops). Animated ocean upgrade. Render: `PAGE=ep7.html DUR=30 node capture.js frames 1 30`
- `ep8.html` / `ep8.js`: HEIST CLUB EP8 "The Diamond" (30 s, skylight rope drop into the Fruit Museum, banana sneezes, the diamond melts on the roof: it was an ice sculpture). Depth-of-field upgrade (`DOF` in `fx.js`). Render: `PAGE=ep8.html DUR=30 node capture.js frames 1 30`
- `ep9.html` / `ep9.js`: HEIST CLUB EP9 "The Train" (30 s, getaway on a "train" that turns out to be the Fruit Land kiddie ride going in circles, cops waiting at the fence). Reaction-sound upgrade: `react_lib.js` + `sfx/react_<who>_<laugh|yes|whoa|ugh|huh>.wav`, `addReact(who, name, t0)` makes the mouth move. Render: `PAGE=ep9.html DUR=30 node capture.js frames 1 30`
  - Blender upgrade: `pip install bpy` then `python3 blender/city_pano.py pano.png 4096 24` renders a 360° neon city panorama with Cycles (CPU, ~15 min at 4K). Converted to `pano_city.jpg`, it is the penthouse background and reflection environment (`scene.background` / `scene.environment` via PMREM; `?prot=` rotates it)
  - audio: `mix_audio.py e5_audio.json e5_mix.wav` (new sfx: alarm)
- `ep10.html` / `ep10.js`: HEIST CLUB EP10 "The Tunnel" (30 s, dig to the bank, BN holds the map upside down, they pop up in the Fruit PD holding cell). Environment upgrade: `env_kit.js` `makeTunnel({len, r})` (dirt tube, wooden frames, swinging lanterns, 3 point lights that follow the shot). Camera trick: shoot from behind the one-sided dig face to see the diggers' faces.
- `ep11.html` / `ep11.js`: HEIST CLUB EP11 "The Casino" (30 s, PA hacks the mega slot and wins one coin, BN wins the banana jackpot on the penny slot, coin flood). Visuals upgrade: `cap_lib.js` karaoke captions `kara(t, voLine, text, y, size, col)`: words pop in one by one in time with the voice line, the word being said is coloured.
- `ep12.html` / `ep12.js`: HEIST CLUB EP12 "The Drive-Thru" (30 s, the getaway car stops for banana shakes; the window clerk is a blueberry cop: "three shakes... and three handcuffs"). Voices upgrade: `make_vo.py` fx `radio` and `megaphone` (combine with `+`), NPC voices in voicesN.json (e.g. "cop": am_onyx). `npc_lib.js` makeCop() blueberry cop.
- `ep13.html` / `ep13.js`: HEIST CLUB EP13 "The Snow Job" (30 s, they hide the loot in a snowman with a banana nose; next morning the whole park is a snowman contest full of banana noses). Environment upgrade: `env_kit.js` snow kit: `makeSnow` (falling flakes that follow the camera), `makeSnowGround`, `makeSnowPine`, `makeSnowman({nose, hat, scarf})`.
- `ep14.html` / `ep14.js`: HEIST CLUB EP14 "The Grand Prix" (30 s, the gang grabs the trophy, flees in race karts and accidentally wins the race; the newspaper shows their faces). Visuals upgrade: `cap_lib.js` `speedLines(t, k, cx, cy, col)` anime speed streaks; newspaper overlay that prints the live render in sepia.
- `ep15.html` / `ep15.js`: HEIST CLUB EP15 "The Magic Show" (30 s, PA's vanishing act distracts the crowd while SB steals the key to Fruit City; BN reappears in the back of a police car). Voices upgrade: crowd reactions `sfx/crowd_cheer|ooh|gasp|laugh|boo|applause.wav`, made by `crowd/make_crowd.py` (20 Kokoro voices, random offsets and pitches, mixed into one crowd).
- `ep16.html` / `ep16.js`: HEIST CLUB EP16 "The Deep Dive" (30 s, diving helmets, the giant golden pearl is the eye of a rock fish; it blinks, they swim for it). Environment upgrade: `env_kit.js` `makeUnderwater()` (blue fog, light shafts, bubbles, drifting specks, sea grass, fish schools, sand floor). New sfx `sfx/roar.wav` (synthesized).
- `ep17.html` / `ep17.js`: HEIST CLUB EP17 "The Gallery" (30 s, the gang swaps a famous painting at night; at the morning auction BN's scribble sells for a million and their stolen painting is worth $12). Visuals upgrade: `cap_lib.js` `comicPanels(panels, setShot)` comic split-screen (each panel renders its own camera, slanted borders, slide-in, dimmed when not talking) + `panelTag`.
