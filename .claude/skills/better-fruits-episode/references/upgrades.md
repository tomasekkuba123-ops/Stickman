# Upgrades: backlog + log

One upgrade per episode (≤ 45 min), rotate categories. When done, move the line to the log with the episode name.

## Backlog

### Voices
- ~~Character voices~~ done in EP3 (`better-fruits/voices.json`, `make_vo.py`). Next voice idea: a short line per character in every episode, plus the user's final voice pick if they change it.
- Short reaction sounds per character (grunt, laugh, yell) synthesized once, saved in `sfx/`.

### Environment
- Rain + wet-road reflections for Fruit City (reusable weather toggle).
- More street life: walking background fruits (simple low-poly crowd), traffic cars.
- Time-of-day variants for the street (sunset / night).
- Interior kit (walls, doors, shelves) to build new rooms faster.

### Visuals
- ~~Bloom on neon~~ done in EP3 (selective by brightness, see engine.md).
- Motion blur / speed lines in chases.
- Squash & stretch on jumps and landings; secondary motion on leaves, hood strings and headphones. (squash & stretch DONE in EP50: `jumpSS`/`bounceSS` in react_lib.js; secondary motion still open)
- Better caption animation (word-by-word highlight).
- Depth of field on close-ups.
- (done EP4) rain + wet neon street.
- (done EP5) Blender Cycles panorama as background + reflections. Next Blender ideas: detailed car/prop models exported to GLB, baked lighting for interiors.

## Log
| episode | upgrade | time total | notes |
|---|---|---|---|
| EP1 The Last Console | Fruit City, cars, police, wanted HUD (before budget rule) | – | |
| EP2 The Secret Recipe | juice bar + blender SFX (before budget rule) | – | |
| EP3 Prison Break | character voices (Kokoro, pitched up, mouth envelopes) + bonus with spare time: neon bloom, reframed reveal shots | ~85 min | built fast by reusing EP2 street/cars; render ~22 min; one partial re-render of 55 frames for a caption fix |
| EP4 Getaway Driver | environment: rain (instanced drops, wet-road neon reflections, ripples, lens drops) | ~110 min | reuses street/cars/HQ; road specular and glossy car paint caused a bloom veil, fixed with matte materials |
| EP5 Undercover | visuals: Blender (bpy 5.3) Cycles 360° city panorama as background + env map | ~75 min | bpy installs with pip; one 4K still is ~15 min on 4 CPUs; never Blender for the 900 frames (no GPU) |
| EP6 The Vault | voices v2: make_vo.py takes several lines per character with emotion fx (shout, whisper, echo, combinable with +); VO is an array per character, talk()/speaking() in fx.js handle it | ~60 min | echo makes the vault sound big; keep every line under 2 s |
| EP7 The Rope | environment: animated ocean (CPU sum-of-sines grid that follows the camera, reflects the Blender panorama), beach, dock, speedboat with spray, rope from segments | ~70 min | waves poke through the sand near the shore, so flatten the ocean for z > -1; a third passenger hides behind the two front seats, so stand him up on the rear bench |
| EP8 The Diamond | visuals: depth of field (BokehPass after bloom in fx.js; a shot sets `dof: <focus m>`, render sets `DOF.focus` before present()) | ~100 min | DOF only on close-ups of a prop; a blurred bloom hotspot becomes a big pink haze, so kill hotspots first |
| EP9 The Train | voices: reaction sound library (laugh/yes/whoa/ugh/huh per character, Kokoro, `react_lib.js` + `addReact()`) | ~90 min | reactions are 0.4–0.8 s, perfect between lines; mix them at 0.9 |
| EP10 The Tunnel | environment: reusable tunnel kit (`env_kit.js` makeTunnel: dirt tube, frames, lanterns, lights that follow the focus) | ~110 min | big heads fill a 2.5 m tunnel: shoot from behind the dig face (one-sided cap is invisible from behind); a prop reveal reads best as a 2D overlay insert |
| EP11 The Casino | visuals: karaoke captions (`cap_lib.js` kara/karaT, word timing from the VO length weighted by word length) | ~80 min | built while EP10 rendered; slot reels = cylinders with a canvas strip, symbols drawn rotated 90° (canvas x runs around the reel) |
| EP12 The Drive-Thru | voices: radio + megaphone fx in make_vo.py, NPC voice lines (cop) | ~70 min | radio needs volume 2.0 and megaphone 8.0 after the band-pass or they sit under the music; a speaker post is a cheap "voice from a box" prop |
| EP13 The Snow Job | environment: snow kit in env_kit.js (flakes, ground drifts, pines, snowmen builder) | ~80 min | title shot first framed the gang from behind: frame arrivals from in front; canvas banner text at 104px clipped, keep 10% margin |
| EP15 The Magic Show | voices: crowd reaction library (20 Kokoro voices mixed, crowd/make_crowd.py) | ~85 min | stage spotlights at 30, not 260 (bloom ate the faces); put spots to the sides so they don't glare in the eyes |
| EP14 The Grand Prix | visuals: speed lines (cap_lib.js speedLines) + newspaper insert of the live frame | ~90 min | gantry posts blocked the podium, so the podium moved; the title crane shot started inside the red grandstand: check the first frame of every moving shot |
| EP17 The Gallery | visuals: comic split-screen panels (cap_lib.js comicPanels/panelTag) | ~85 min | a slow staggered slide-in left a nearly black frame: slide all panels in within ~0.3 s; frame each panel camera on the face band, it only shows the centre strip |
| EP16 The Deep Dive | environment: underwater kit (env_kit.js makeUnderwater) | ~95 min | glass helmets (r 0.9) leave no room for cameras between characters: spread them for talk beats; the fish hid behind the gang until a high overview camera showed it |
| EP19 The Pyramid | environment: desert kit (env_kit.js makeDesert) | ~75 min | head already declares IX (page error); gold statue under a 30 spot bloomed white; the statue blocked the throne until it sank into the floor |
| EP18 The Cake | voices: singing (make_vo.py notes/bpm/choir via rubberband) + muffled fx | ~100 min | pitch detector was capped at 450 Hz (BN sings higher); the inside-cake camera must sit outside the BackSide wall with the outer mesh hidden; the chief shot missed the chief until the viewer check |
| EP20 The Big One | visuals: freeze-frame character intro cards (cap_lib.js introCard) | ~90 min | the first vault light pass (spot 140) blew out everything; hand-held coins covered faces until shrunk; a worker restart killed the render at 745/900, finished with rerender.sh |
| EP21 The Train | voices: trailer narrator fx (make_vo.py `trailer`) + kid NPC voice | ~110 min | roof close-ups showed profiles until the cameras used getWorldDirection + the outward normal; the leader must stand first in the file or he hides behind the others; a string-light pole cut the jump shot (lights only on the back half) |
| EP22 The Haunted House | environment: haunted kit (env_kit.js) | ~120 min | viewer check found a PA line over an empty wall (faceCam aimed at the neck) and a blown-out disco/ghost: fixed with a partial rerender of 3 ranges |
| EP23 The Replay | visuals: CCTV/VHS tape look (cap_lib.js cctvDraw) + replay story clock | ~130 min | bloom haze from the white glossy store (threshold 4.0 fixed it); a double IX offset emptied the title shot; viewer check: BN walked through the SB close-up, fixed with a 46-frame rerender |
| EP24 The Midnight Snack | voices: reaction library v2 (react_lib gasp/scream/shh/sigh/snore) | ~120 min | flashlight beams bloom on glossy heads (accepted); viewer check OK, no rerender |
| EP25 The Space Station | environment: space kit (env_kit.js makeSpace) | ~110 min | the planet read as a floor until it was made bigger and farther; a floating PA kept blocking shots; a camera move went through SB; glossy heads catch pink bloom glints from the module lights (accepted) |
| EP26 The Plan | visuals: blueprint overlay (cap_lib.js blueprint) | ~125 min | a palm hid the keypad (hidden now), close-ups blocked by other characters; viewer check: rear car shot has some tail-light bloom (accepted) |
| EP27 The Walkie-Talkies | voices: auto stereo pan (pan.js + mix_audio pan field) | ~120 min | close-ups centre the speaker so pans stay near 0; car front shots drowned in headlight bloom; viewer check: hook text ran off the screen edges (76→64 px, 43-frame rerender) |
| EP28 The Avalanche | environment: alpine mountain kit (env_kit.js makeMountain) | ~130 min | name clash with the EP13 makeSnow; white-on-white wave (tinted blue); viewer check: 2 s of plain white whiteout cut to 0.7 s, hook line 2 too wide (286-frame rerender) |
| EP29 The Thermal Goggles | visuals: thermal camera (cap_lib.js thermalView/thermalHud) | ~135 min | material swap broke color.set (restore first); held popsicle covered BN face; viewer check: hook + title ran off the edges, camera swung through a wall on SB turn, "HOW?!" seen from behind (226-frame rerender) |
| EP30 The Last Job | voices: unison group lines (make_vo.py "with") | ~120 min | selfie and ending cameras too close at first (stills caught it); viewer check: phone location text too small for a phone screen (28→42 px, 103-frame rerender) |
| EP31 The New Hideout | environment: arcade kit (env_kit.js makeArcade) | ~150 min (render restarted after a worker restart) | clearcoat floor + 6x cabinet lights = glare (no clearcoat, lights down); cabinet rows outside the 9:16 frame (moved inward); viewer check: BN walked through the SB close-up (cut to a reverse shot), one full-res bloom spike frame (copied the previous frame) |
| EP32 The Split | visuals: split screen (cap_lib.js splitScreen) | ~140 min (render resumed after a worker restart) | duct haze bloomed (threshold up); the merge camera had to sit on the -z side; viewer check: OK, no fixes |
| EP33 The Interrogation | voices: lip-sync v2 (make_vo.py wid track + fx.js setFace wrapper) | ~120 min | first cameras sat inside the walls/behind Pop (characters are much taller than the 1 m table); hook text on the eyes; viewer check: the ending never showed SB/PA fleeing, added a 1.2 s cut to the empty observation room (43-frame rerender) |
| EP34 The Museum Job | environment: museum kit (env_kit.js makeMuseum) | ~130 min | night scene far too bright from the env map + 60-unit rim spots (env 0.22, hemi 0.12, exposure 0.62, rims 30 at night); torch glare; viewer check: OK (empty 2.5 s establishing shot is the weakest part) |
| EP35 | visuals | picture-in-picture rear-view mirror (cap_lib.js pipView) | ~2.5 h incl. 1 partial re-render |
| EP36 The Library | voices: room acoustics (make_vo.py room presets) | ~140 min | booth too small for the characters (4 m wide in the end), cameras inside shelves; viewer check: OK, two captions of the same speaker overlap for 0.5 s at 22 s (left in) |
| EP37 The Jungle Idol | environment: jungle kit (env_kit.js makeJungle) | ~170 min | cameras inside temple walls, caption overlap, gift-shop shots blocked; viewer check: the 5 s ending (also the hook frame) showed the back of SB's head -> new front camera from behind the counter, partial re-render 0-59 + 750-899 (twice: first try hid Banana behind SB) |
| EP38 The Replay | visuals: telestrator + replay badge + wipe (cap_lib.js telestrator/replayBadge/replayWipe) | ~150 min | cameras behind SB/PA -> side cameras; viewer check: OK |
| EP39 The Voice Lock | voices: morph helium/giant/robot + glide (make_vo.py) | ~150 min | robot voice too quiet (volume 18 + limiter); viewer check: lock captions overlapped the next speaker 3x -> lock caption moved to y 1330, one dropped (panel shows the text), partial re-render of 188 frames |
| EP40 The Train Job | environment: train kit (env_kit.js makeTrain) | ~160 min | station canopy hid heads (hidden), BN hidden behind PA, Pop washed out (station light 14); viewer check: OK, one 2 s shot from behind at the station reveal |
| EP41 The Group Chat | visuals: phone chat overlay (cap_lib.js chatView) | ~160 min | viewer check: BN close-up showed only the mouth (faceCam up/look raised), partial re-render 67 frames |
| EP42 The French Job | voices: per-line language + accent voices (make_vo.py lang) | ~165 min | viewer check: golden croissant + bloom hid BN face in hook/final, hook text clipped at the edges, 3 s shot from behind -> gold material toned down, text 60/62, over-Pop camera; partial re-render 414 frames |
| EP43 The Crane Job | environment: construction site + crane rig (env_kit.js makeConstruction) | ~170 min | viewer check: payoff + hook shot showed the trio from behind, a 3 s shot was 60% black sky with tiny characters -> cheated poses toward camera, new front cameras; partial re-render 384 frames |
| EP44 Breaking News | visuals: TV news overlay (cap_lib.js newsOverlay) | ~170 min | stills: helicopter camera behind buildings, CCTV blocked, BN head cut; viewer check: "HI POP!" ending without Pop on screen -> Pop walks into HQ; SB close-up pulled back; partial re-render 217 frames |
| EP45 The Press Conference | voices: crowd walla (make_walla.py) + reporter NPCs | ~170 min | stills: flashes too bright (light 22 -> lower, overlay 0.1); viewer check: final/hook showed only the back of Pop's hat -> Pop turns to the camera, new angle with all faces; partial re-render 162 frames |
| EP46 The Produce Section | environment: supermarket kit (env_kit.js makeSupermarket) | ~175 min (renders killed by a worker restart, resumed with rerender.sh) | stills: heads hidden in crates, captions overlapping (hall room padding), night too bright, empty final; viewer check: 2 s of empty store while Pop walked out of a fixed shot -> camera tracks his head; partial re-render 67 frames |
| EP47 Over And Out | visuals: comicPage + comicBubble (cap_lib.js) | ~160 min | viewer check: final/hook showed SB and Pop from behind -> SB keeps facing the camera with Pop behind him ("behind you" composition); partial re-render 241 frames |
| EP48 The Interrogation | voices: tremble/stammer/sweat styles (make_vo.py) | ~175 min | stills: room too small and dark -> 10x10 room, LSPOT 26; viewer check: SB's head blocked BN's confession, final showed Pop's back -> new BN close-up and final angle with PA + SB faces; partial re-render 240 frames |
| EP49 The Buried Treasure | environment: makeBeach (env_kit.js) | ~150 min | viewer check: pink umbrella blocked the 7.5 s shot -> umbrellas moved; worker restart killed the render at frame 413 -> resumed with rerender.sh |
| EP50 The Big One | visuals: squash & stretch (react_lib.js) | ~170 min | stills: BN blocked SB, cake candles glared, camera inside BN; viewer check: Pop half out of frame in the final -> new final angle with Pop, cake and trio; partial re-render 240 frames |
| EP51 The Ferris Wheel | environment: makeFunfair (env_kit.js) | ~150 min | stills: the rim and spokes crossed the riders and neighbour gondolas sat side by side (too wide for 9:16) -> gondolas hang in front of the wheel, the wheel stops on its side so Pop's gondola is directly below; sideways door panels blocked the view -> door drops down; bulb bloom haze -> bulbs 1.25x, threshold 1.3; viewer check OK |
| EP52 | voices | character leitmotifs (motifs.py: brass stab / marimba / tom fill / trombone) + robot NPC makeRobotGuard with robot-morph voice |
| EP53 | visuals | whip-pan + punch-in cut transitions: cap_lib whipYaw(t, cuts) camera yaw smear + cutFX(g, w, h, src, t, cuts) motion-smear/flash overlay |
| EP54 | environment | bank + vault kit makeBank (marble lobby, teller counter, laser grid, hinged round vault door with spinning wheel, vault with gold bars, deposit-box walls) |
| EP55 | voices | crowd chant ("crowd": n voices, random pitch/delay) in make_vo + crowd.py walla bed |
| EP56 | visuals | fx.js GRADE pass: b/w with a kept hue (red strawberry), contrast/lift/gain, sepia, grain, chromatic aberration, vignette, circular colour wipe |
| EP57 | environment | env_kit makeAirport (hall, glass wall + runway + plane, departures board, oval baggage carousel with moving bags, X-ray belt + live monitor screen, check-in counters) |
| EP58 | voices | make_vo fx "slowmo" / "fastfwd" / "rewind" (time-stretched voices) paired with a story-time warp (0.2x) in the tail |
| EP59 | visuals | fx.js GRADE comic mode: poster (flat colour levels), ink (Sobel outlines), dots (halftone shadows), wipeInv (the look grows out of a point) + full-screen page inserts |
| EP60 | environment | env_kit makeFactory: brick hall, rippling chocolate vat with paddle and fall, conveyor + WRAP-O machine, shipping crate |
| EP61 | voices | make_vo "glitch" 0..1 (60 ms grains: stutter, bitcrush, dropout, octave jump; seeded by crc32 of the text) + image glitch slices |
| EP62 | environment | env_kit makeCinema: screen with live feed, seat rows, crowd |
| EP63 | visuals | fx.js GRADE xray (inverted luminance + glowing edges + scanlines, xcol tint, keepHue keeps gold) + twin (binocular two-lens wipe) |
| EP64 | environment | env_kit makeStudio: game-show set (LED wall, podiums with buzzers and score screens, audience bleachers, prize door, studio lights with 3 modes) |
| EP65 | voices | make_vo "dist" (distance: lowpass, quieter, room echo grows with metres) + "pan" (left/right in the mix), the caption shows an arrow and "(far away)" |
| EP66 | visuals | RAYS god rays: volumetric light shafts in the grade |
| EP67 | environment | makeKitchen: tiles, stoves, pans, freezer |
| EP68 | voices | make_vo underwater: muffled helmet voice, vibrato, bubble blubs |
| EP69 | visuals | GRADE haze/mir: heat shimmer + inferior mirage mirroring the sky |
| EP70 | environment | makeBowling: cosmic bowling alley, lanes, pins with setPins physics, neon, scoring screens |
| EP71 | voices | make_vo doppler {v, d, at}: pass-by pitch/speed/loudness shift |
| EP72 | visuals | GRADE fish/fishR: peephole fisheye lens (barrel distortion, glass rim) |
| EP73 | environment | env_kit makeCarWash({x}): tunnel with soak/foam arches, spinning wrap and top brushes, rinse, blower, traffic light, update(t,{soak,foam,brush,rinse,blow}) |
| EP74 | voices | make_vo "canyon": the last loud word comes back n times, gap/decay/lowpass per repeat, echo times exported for captions |
| EP75 | visuals | fx GRADE.thermal (ironbow palette from blurred luminance + scan bands) and heatUp(objs,k,col,minL) emissive heat/frost tint |
| EP76 | environment | env_kit makeCasino({x}): slot machines with canvas reels (setReels/pull/coinsAt), roulette with a spinning wheel, card table, cashier cage, chandeliers, neon sign, setJackpot |
| EP77 | voices | make_vo "gramophone": 0..1 per line, a 1920s record: horn band-pass, tube saturation, wow + flutter, hiss with the once-per-turn thump, crackle clicks, needle noise lead-in |
| EP78 | visuals | fx GRADE.tilt/tiltY/tiltW: tilt-shift miniature (sharp band, growing 24-tap disc blur with bright-tap bokeh) + drone HUD and SIGNAL LOST static |
| EP79 | environment | env_kit makeLaundromat({x}): washers with spinning drums + opening portholes (holeBox cabinets), soap machine, MEGA DRY dryer that tumbles its load, folding table, chairs, night window, neon sign, floor foam |
| EP80 | voices | make_vo "breath": band-limited pants in gaps, inhale/exhale, breathy noise + tremor |
| EP81 | visuals | fx GRADE.pixel/pal: 8-bit look (block sampling, dithered palette, LCD grid) + chip sfx (coin/die/warp) |
| EP82 | environment | env_kit makeIceRink: marked glossy ice, boards + glass, goals, bleachers, scoreboard, spots, trophy case, resurfacer with wet strip |
| EP83 | voices | make_vo "whisper": STFT envelope smoothing + random phase = unvoiced whisper, mixed with w |
| EP84 | visuals | GRADE.drops lens raindrops (refraction, sliding drops with trails) + instanced rain field + lightning silhouettes |
| EP85 | environment | makeRooftop + makeHeli: reusable rooftop set and helicopter with spinning rotors and searchlight |
| EP86 | voices | make_vo "stuffy": head-cold voice (m->b, n->d, nasal EQ, rasp, sniffs) |
| EP87 | visuals | GRADE.nvg night vision: auto-gain phosphor, sensor noise, halo burn-out when the lights come on, tube mask |
| EP88 | environment | env_kit makeGreenhouse: glass house, instanced beds, giant decoys, grow lights, sprinkler mist and drops |
| EP89 | voices | make_vo "hiccup": n synthesized hiccups spliced into word gaps, times exported to the page |
| EP90 | visuals | fx GRADE.sketch/sketchCol: pencil storyboard (outlines, hatching by darkness, paper, boiling lines, marker wash) |
| EP91 | environment | env_kit makeGym: treadmills, mirror wall, weights, swinging bag, lockers, roll-up academy banner |
| EP92 | voices | make_vo "autotune": f0 tracking, scale snapping, vocoder resynthesis with hard note steps, doubled track |
| EP93 | visuals | fx GRADE.paint: Kuwahara filter, edge-aligned brush strokes, canvas weave, impasto emboss, varnish tint |
| EP94 | environment | env_kit makeLibrary: instanced book shelves, rail ladder, reading lamps, desk with bell and stamp, rare book dome, falling-book avalanche |
| EP95 | voices | make_vo "shiver": stuttered first syllable, jaw-chatter tremolo + pitch wobble, teeth clicks in pauses, lip-trill brrr |
| EP96 | visuals | fx GRADE.glitch: torn rows, corrupted macroblocks, jumping RGB split, noise lines, channel-swap flashes; plus a live security monitor fed by a WebGLRenderTarget |
| EP97 | environment | env_kit makeGarage: painted bays, striped pillars with bay plates, parked cars, flickering fluorescent tubes, EXIT signs, P3 roundels, exit barrier, pay booth with sliding window, lane(u) driving path |
| EP98 | voices | make_vo "mouthful": chewing jaw crossfades a muffled and a closed-mouth voice at ~3.3 Hz, wet squelches in pauses, a gulp at the end |
| EP99 | visuals | fx GRADE.ascii: luminance-to-glyph cells from a canvas atlas, phosphor green or own colour, falling code rain, wipe/mix transitions |
| EP100 | environment | env_kit makeCityHall: marble rotunda, columns, coffered dome with oculus light, chandelier, cheering instanced balcony audience, golden 100 trophy, podium, unrolling banner, confetti cannons, house lights |
| EP101 | voices | make_vo "yawn": synthesized yawn spliced at a word gap (inhale, gliding aaa-ooh with moving formants, mm), drooping tired line, yawn times to the page |
| EP102 | visuals | fx GRADE.vhs + vhsRew: tape wobble, tracking bands, chroma smear, head-switch noise, rewind streaks |
| EP103 | environment | env_kit makeCourtroom: walnut panels, judge bench with seal, two-tier jury box, witness stand, bar gate, gallery, window shafts with dust, gavel |
| EP104 | voices | make_vo "laugh": giggle tremor, spliced hh-ha bursts, synthesized ha-ha tail with squeaky in-breath, laugh times to the page |
| EP105 | visuals | fx GRADE.blueprint + bpDraw: Sobel + colour edges as white lines on blue paper, grids, mottling, top-down draw-on reveal behind a glowing scan line |
| EP106 | environment | env_kit makePrison: cell block with instanced bars, opening doors, upper tier, bunks, flickering lamps, searchlight, flip-up poster + floor hole |
| EP107 | voices | make_vo "sneeze": build-up "ah... ah..." with rising pitch and breath, explosive "choo" with noise burst and room slap, sniffle after |
| EP108 | visuals | fx GRADE.dream: soft glow bloom, pastel lift, swirling wobble, dreamy vignette for dream sequences |
| EP109 | environment | env_kit makeLighthouse: sea with waves, headland, striped tower with turning beams + setBeam, pier, boat with oars + rope, keeper hut, moon/stars, dawn update |
| EP110 | voices | make_vo "cry": tearful wobble + voice cracks, sob in-breaths in the deepest gaps, a synthesized wail tail and a sniffle; sob/wail times go to the page |
| EP111 | visuals | fx GRADE.glass: Voronoi stained-glass panes with lead came, posterized saturated colour, pointed stone arch frame |
| EP112 | environment | makeCampsite: forest campsite with a live campfire light, tents, lake |
| EP113 | voices | make_vo slowmo: line stretched + pitched down, slow-mo dive |
| EP114 | visuals | GRADE.kaleido: hypnosis kaleidoscope swirl |
| EP115 | environment | makePool: indoor aqua center with animated water + caustics |
| EP116 | voices | make_vo "helium": pitch + formant shift up, thin nasal band + flutter, optional balloon gulp/squeak before and an air-escaping glide after; helium times go to the page |
| EP117 | visuals | GRADE.neon: night-vision neon edge look + POV HUD |
| EP118 | environment | makeFarm: farm yard with swaying instanced corn, windmill, chickens |
| EP119 | voices | make_vo bumpy: shaky ride voice synced to body jolts |
| EP120 | visuals | GRADE.film: silent-movie look + intertitle cards |
| EP121 | environment | makeHarbor: animated water, pier, containers, crane, speedboat + wake |
| EP122 | voices | make_vo windy: shouting into a gale, eaten words |
| EP123 | visuals | GRADE.turbo: warp-speed zoom blur + speed lines |
| EP124 | environment | env_kit makeAquarium: walk-in aquarium hall, caustic light, fish schools, shark, pearl clam, catwalk |
| EP125 | voices | make_vo puff: out-of-breath runner voice (stride jolts, breaths, gasps, wheeze) |
| EP126 | visuals | fx.js GRADE.crack: cracked camera lens (radial + ring cracks, shifted shards) |
| EP127 | environment | env_kit makeSkyCity: sky + city from above, FRUIT PD tower and plaza, hot air balloon with burner and deflate |
| EP128 | voices | make_vo phone: bad phone line with dropouts that the captions turn into *KRZZT* |
| EP129 | visuals | GRADE.led jumbotron LED screen grade: RGB pixel grid, scanlines, colored frame |
| EP130 | environment | makeSewer: brick vault tunnel, water channel, walkways, manholes with shafts and ladders, rats, a lobby room above the last manhole |
| EP131 | voices | make_vo helmet: helmet comb reflections, low-pass, hiss and hum, in/out breaths, radio talk beeps; fog times to the page |
| EP132 | visuals | GRADE.photo: instant-photo develop (frame, blank-to-colour chemistry, shake) |
| EP133 | env | makeOpera: reusable opera house set (stage, curtain, chandelier, instanced audience) |
| EP134 | voices | make_vo fan: talking into a spinning fan (blade chop, warble, wind) |
| EP135 | visuals | GRADE.crt: CRT television look with channel roll and power-off |
| EP136 | env | env_kit makeDiner: retro diner with counter, booths, pie carousel, glass dome, kitchen hatch |
| EP137 | voices | make_vo vent: voices inside a metal air duct (duct modes, ring, knocks) |
| EP138 | visuals | fx.js presentSplit: split-screen bands, each a live camera, slanted dividers, bands slide in |
| EP139 | env | env_kit makeToyStore: toy shop with instanced toy shelves, ball pit, giant teddy, podium, life-size figure box |
| EP140 | voices | make_vo ghost: reverse-reverb swell, octave-down double, wobble, breath and a long dark tail |
| EP141 | visuals | fx.js GRADE.frost: frosted window with ice crystals from the edges, wiped clear circle, breath fog |
| EP142 | env | env_kit makeHotel: hotel lobby with a working elevator (doors, floor display, buttons), stairs door, desk, cart |
| EP143 | voices | make_vo robot: channel vocoder (log bands, saw+fifth+octave carrier), ring mod, bitcrush, chirp prefix |
| EP144 | visuals | fx.js presentAnaglyph: real stereo red/cyan anaglyph from two eye renders with convergence |
| EP145 | env | env_kit makeZoo: zoo with monkey cage (door, sign), animated monkeys, penguin pool, giraffe, kiosk |
| EP146 | voices | make_vo rewind: tape rewind gibberish with motor speed ramp, wow & flutter, hiss, whirr, stop clunk |
| EP147 | visuals | fx.js presentGrid: CCTV monitor wall of live cameras with tint, scanlines, noise, REC, static and focus zoom |
| EP148 | env | env_kit makeCastle: throne room with dais, throne, crown pedestal, sentry boxes, torches, armour and a settable wall clock |
| EP149 | voices | make_vo strain: lifting voice with grunt, word-split huffs, rising pitch, tremble, pressed tone, relief exhale |
| EP150 | visuals | presentComic — live 3D comic-book pages (panels, bubbles, sfx bursts, page turn) |
| EP151 | env | makeCircus — big top, ring, stands with balloon audience, trapezes, cannon, podium + Golden Ring, follow-spots |
| EP152 | voices | tincan — tin-can telephone: band-limited voice, can resonances + comb, string rattle, flutter, string twang |
| EP153 | visuals | presentLivestream phone live stream UI |
