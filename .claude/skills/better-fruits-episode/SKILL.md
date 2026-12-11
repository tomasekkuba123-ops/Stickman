---
name: better-fruits-episode
description: Make a new 3D animated short (9:16, 1080x1920, 30 fps, ~30 s) with the user's Better Fruits gamer characters (angry strawberry, happy banana, yelling pineapple) in three.js: plan the script, build scenes and animation, render frames headless, synthesize music + SFX, encode the mp4 and deliver it. Use this whenever the user asks for a new episode, a next "díl"/"epizoda", a HEIST CLUB / Fruit City / GTA-style fruit video, a 3D fruit animation, a remake or fix of LAG / EP1 / EP2, or anything with "Better Fruits", strawberry/banana/pineapple characters, even if they only say "udělej další" after a fruit episode.
---

# Better Fruits 3D episodes

The user (writes in Czech, answer in Czech; on-screen captions in English) owns three characters built procedurally in three.js. Every episode is one standalone page that renders deterministically at any time `t`, captured frame by frame in headless Chromium and encoded with ffmpeg. No AI video, the user explicitly wants real 3D animation.

Source of truth: `pack/Stick3D-Pack/better-fruits/` (README lists each episode). Finished episodes:
| file | episode | where |
|---|---|---|
| `fruits.js` | 12.5 s test | HQ gamer room |
| `lag.js` | "LAG" | HQ room, TV, phone |
| `heist.js` | HEIST CLUB EP1 "The Last Console" | HQ → Fruit City street → store → chase |
| `ep2.js` | HEIST CLUB EP2 "The Secret Recipe" | juice bar, giant blender |

Unused series ideas: "Getaway Driver", "Undercover". EP1–EP20 = HEIST CLUB season 1 (EP20 "The Big One" is the finale: the vault gold was chocolate). Season 2 ideas: space station heist, time-machine heist, heist on a moving train, robbing a haunted mansion, a rival gang (grapes) steals from them.

## Time budget: one episode ≤ 3 hours

The user wants every episode to be a bit better than the last one, but one episode must never take more than 3 hours of work (wall clock, renders included). Plan the time like this:

| step | budget |
|---|---|
| plan + user OK | 10 min |
| build the story (reuse everything possible) | 70 min |
| **one upgrade** (see below) | 45 min |
| stills check + fixes | 20 min |
| audio (while the render runs) | 10 min |
| final render (~25 min, background) + contact sheet + delivery | 30 min |

**Hard limit, not a goal.** The user does not want any episode to take longer than 3 hours (2 hours was too tight for good quality). Enforce it with the clock:
- Right after the user approves the plan: `bash scripts/timer.sh start EP3`. Run `bash scripts/timer.sh check` after every workflow step and obey what it prints: at 90 min the story must be built, at 130 min drop the upgrade and unfinished beats and start the final render, at 165 min deliver what exists.
- The final render takes ~25 min (900 frames at ~1.5 s each on SwiftShader), so it must start by minute 140 at the latest. Start it as soon as the stills look right and do the audio while it runs.
- If the plan itself looks bigger than 3 hours, shrink it in the plan (fewer locations, reuse more) before asking for the OK, and tell the user what was cut.

Rules that keep it under 3 h:
- **Exactly one upgrade per episode**, picked from `references/upgrades.md` (backlog). Rotate categories: environment → voices → visuals → environment… Small and reusable beats big and one-off: an upgrade goes into the shared head or a reusable builder so all later episodes get it for free.
- If the upgrade isn't working after its 45 min, drop it (put it back in the backlog with a note) and ship the episode without it. A finished episode on time is worth more than a half-built upgrade.
- Reuse sets, props and code from earlier episodes; new sets only when the story needs them, and then make them reusable.
- At most 2 full renders. Find problems with low-res stills, not with full renders.
- **Spare time is for polish.** If the episode is done well before the limit, the user wants the rest used to make it better (next backlog upgrade, weak shots reframed, small gags), then a second render. Still at most 2 full renders and within the 3 hours.
- Log the real time per step at the end in `references/upgrades.md`. If an episode went over, write why and what to cut next time.

## Workflow

1. **Plan first, then wait.** Write a short plan in Czech: title, hook (first 1.5 s), beats with timestamps for 30 s, the twist ending, which sets/props are reused and which are new, **the one upgrade for this episode and its time estimate**, risks. Wait for the user's OK; the repo rules require it, and the user likes to approve the story.
2. **Work in the scratchpad**, not in the pack (renders and frames inside the pack are Read-denied, so you could not look at them). Set up `<scratch>/fruit/`: copy `capture.js`, `index.html`, the base episode `.js`; `npm i three@0.170.0`; serve with `python3 -m http.server 8765` (restart it if curl gives 000).
3. **Build the episode file** = the shared head + a new tail. The head is everything in `heist.js` above the line `/* ================= HEIST CLUB EP1`, i.e. renderer, helpers, `Char` rig, the three builders, HQ room, puffs/stars. Take city/street/car/`setScene`/`drawStar` code from `heist.js` or `ep2.js` when the episode needs them. Make the page with `sed 's#./fruits.js#./epN.js#' index.html > epN.html`. See `references/engine.md` for the API.
4. **Check stills before the full render.** `PAGE=epN.html node capture.js stills 0.5 stills 0.5,2.5,5,...` (scale 0.5 = fast) and look at them with Read. Debug a framing with `CAM=x,y,z,lx,ly,lz`. Fix and repeat; it is far cheaper than re-rendering 900 frames.
5. **Audio:** write `eN_sections.json` (moods: playful, soar, tense, quirky, mystery, warm) and an events file, then `python3 scripts/mix_audio.py eN_audio.json eN_mix.wav`. SFX come from `pack/Stick3D-Pack/sfx/` (whoosh, pop, impact, slam, thud2, zap, ping, sparkle, rumble, blender, typing, beeps, click, tick, hum, riser, success…). A missing sound is synthesized with ffmpeg `aevalsrc` and saved there for reuse; never download sounds or music.
6. **Final render** (start by minute 140): `bash scripts/render.sh epN.html eN_mix.wav <pack>/02-videos/better-fruits/<name>.mp4` (~25 min for 900 frames; run it in the background). It must report 1080x1920, 30/1, 30.0 s.
7. **Verify like a viewer, not like the builder.** Make 2 fps sheets of the finished mp4 (`ffmpeg -ss 0/10/20 -t 10 -i out.mp4 -vf "fps=2,scale=200:-1,tile=10x2" -frames:v 1 viewN.jpg`), look at every one and pretend you have never seen the script. Answer the checklist in `references/viewer_check.md` honestly; anything that fails gets fixed (re-render only those frames) before delivery. Technical checks too: 1080x1920, 30/1, 30.0 s, loop end = start, voice lines audible.
8. **Ask for feedback** in one line with the delivery ("co vylepšit příště?") and add the answer to the backlog.
9. **Deliver + save:** send the mp4 with SendUserFile (display render), summarize in Czech in a few lines. Copy the episode `.js`, `.html`, sections json, and any new sfx into the pack, update the README, commit and push to the session branch. mp4s are gitignored, so the user downloads them from the chat.

## Character voices (from EP3 on)

Kokoro TTS (`pip install kokoro-onnx soundfile`, weights in `/opt/tools/`, see `00-setup/install_v4_tools.sh`; reinstall if a fresh container lacks them, ~1 min). Voices + pitch are saved in `pack/Stick3D-Pack/better-fruits/voices.json`; use the same voices in every episode. `make_vo.py voices.json` renders each line (pitched up so the fruits sound small), trims silence and writes `ep3_vo.js` with 30 fps loudness envelopes; `talk(who, ts)` in the episode drives the mouth (`mo`). Keep it to 1-3 short lines per episode and show the line as a caption too (many viewers watch muted).

## Story staging rules (from viewer reviews)

- **Show, don't caption.** A caption may name what happens, never replace it. If a gag is only readable from the caption, stage it again.
- **Every key gag gets its own clear shot**: the character doing it is centered, nothing in front, the cause and the effect in the same or consecutive shots (sneeze → moustache flies → laser hits → alarm).
- **The goal of the heist is shown big** (a 1 s insert shot) before the characters go for it.
- **Phone-size props:** a prop the joke depends on (disguise, loot, key item) must be at least ~1/10 of the frame width in the shot where it matters; scale it up cartoonishly rather than realistically.
- **No dead air:** no shot longer than ~3 s without a new action, a camera move or a reaction; no empty establishing shot longer than ~1.2 s right after the hook; never an empty frame or a character crossing the lens at a cut.
- **Twist needs a reaction:** after the reveal, give the characters a physical reaction (grab, look at each other, faint) not only a yell.
- **Night neon look:** skies and panoramas dark enough to read as night; watch for bright floor hotspots from spot lights on glossy floors.

## Style rules (why they matter)

- **Format:** 1080x1920, 30 fps, 30 s, hook in the first 1.5 s, big italic captions with a pop-in, a vignette. Short-form viewers decide in a second.
- **Seamless loop:** for `t < 2` and `t ≥ FREEZE` (≈28.6) render the state at FREEZE, so the last frame is the first frame and the Short replays without a cut. The episode opens on the cliffhanger ("HOW DID WE GET HERE?") and flashes back.
- **Every episode ends with a twist** (empty box, "WE ARE THE RECIPE?!").
- **Personalities:** strawberry = angry leader (slanted lids, angry brows, glowing red irises when furious); banana = happy, clumsy; pineapple = yelling, big gestures.
- **GTA *style*, not GTA:** the user wants every location to feel like the neon Vice-style Fruit City (pink/cyan neon strips, purple fog, sunset sky, palms in windows), indoors too. Neon Fruit City, wanted stars, minimap, chase. Never the GTA/Rockstar name, logo or font, real characters, "WASTED" or "MISSION PASSED". Use our own wording ("HEIST COMPLETE", "FRUIT PD"). No PlayStation/Xbox logos on props. This keeps the channel safe from copyright strikes.
- Sound and music are always self-synthesized (no license problems).

## Lessons learned

Read `references/lessons.md` before building something new, and add every new bug you fix to it. It lists the bugs that already cost hours (inverted sweep winding, raycast warm-up, angry faces reading as sad, characters blocking the camera, negative modulo…).
