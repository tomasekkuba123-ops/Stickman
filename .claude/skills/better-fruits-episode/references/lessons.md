# Lessons learned (bugs already fixed once)

- **Inverted geometry looks translucent.** Custom `sweep()` index order must be `a, a+1, b, b, a+1, b+1`; otherwise back faces render and the banana looks see-through.
- **Placing face parts:** `frontHit` must return coordinates in the parent's local space, not world space. The first raycast on a freshly created mesh can miss, so `placeOn` does a warm-up call; keep it, or one eye disappears.
- **Angry must not read as sad.** Brows tilt down toward the nose and lids slant down toward the nose. If it looks sad, flip the sign of brow rotation and lid slant.
- **Framing:** fov 40 (32 was too tight). Re-check framing with stills at every shot change; characters in front of the camera block screens/props: use a side angle, or hide a mesh when it sits between camera and subject (e.g. `TV.visible = look.z - camera.position.z > 0`, windshield `shield.visible=false` during a close-up).
- **Negative modulo** in JS stays negative: use `((x % n) + n) % n` for indexing colors/patterns.
- **Splitting the episode into several files** (head + parts concatenated with cat): make sure shared functions (`setScene`, `drawStar`) are included exactly once, else `X is not defined` or duplicate declarations.
- **Local server dies sometimes** → curl returns 000 → restart `python3 -m http.server 8765` before capturing.
- **Long renders:** run capture in the background and poll the frame count; a watcher with a timeout may be killed while the render continues, so check `ls frames | wc -l` before re-starting.
- **Loop:** anything driven by real `t` instead of `ts` (spinners, blinking lights) differs between first and last frame; keep it subtle or drive it with `ts`.
- **Don't** `ls node_modules` (denied); don't read frames inside the pack (denied) — work in the scratchpad.
- **Character facing:** a `Char` faces +z at `ry = 0`. Before posing a character at a wall, check that its face is toward the camera; a 3/4 back view reads as "no face". Rotate the root toward the camera and let the arm reach sideways instead.
- **Foreground blocking:** a character walking from A to B can cross right in front of the camera; check a still in the middle of every walk.
- **Captions over faces:** with close shots, put secondary captions at the bottom (y≈1500) instead of under the main title.
- **Render time:** 900 frames ≈ 22-25 min on SwiftShader, not 15. Plan for it.
- **Bloom veil:** a white haze over half the frame that disappears with `?bloom=0` comes from glossy surfaces (clearcoat road, car paint) whose specular highlights cross the bloom threshold. Make the road matte (roughness 0.95, clearcoat 0, envMapIntensity 0) and tame car paint (clearcoat ≤0.15, envMapIntensity 0.35, roughness ≥0.45). Debug with `?dbg=` toggles that hide one thing at a time.
- **Sfx folder is write-denied from the shell:** synthesize new sounds in the scratchpad, then `cp` them into `sfx/`.
- **Blender here:** `pip install bpy` works (Blender 5.x as a Python module, CPU only). Use it for single stills (panoramas, baked textures, GLB props), never for all 900 frames. Test at 512-768 px with 8 samples (~35 s) before the 4K render. Use "Standard" view transform for saturated neon (AgX washes it out). Window grids need world-position coordinates (x+y, z) or they stretch with the object scale.
- **Async textures:** when a page loads an image, set `window.ready = false` and only set it true in the loader callback, otherwise capture.js renders frames before the texture arrives.
- **Laser posts / poles in the foreground:** a thin vertical prop between the camera and the characters reads as a black bar; check every shot for them and remove or move the prop.
- **Check the finished mp4, not only stills:** contact sheet + full-res frames at every key beat + loudness at each voice line. Fix only what is wrong by re-rendering just those frames as stills (`capture.js dir 1 stills <t list>`, rename to f%04d by round(t*30)) and re-encoding; much cheaper than a full render.
- **Partial re-render:** `bash scripts/rerender.sh epN.html frames_epN eN_mix.wav out.mp4 0-59 640-718` (frame index ranges) replaces only those frames and re-encodes. Restart the http server first if curl gives 000.
- **arms() targets are torso-local** (origin at the hips, see setArmWorld). Big heads swallow hands: a facepalm on the strawberry does not read; use a point or a gesture away from the head instead.
- **EP5 viewer review (what went wrong):** the sneeze gag happened at the frame edge behind another character, the golden controller was out of frame, moustaches/glasses were too small to read on a phone, a 3 s empty skyline followed the hook, 5 s static sneak shot, a character crossed the lens at a cut, glossy floor hotspot. Rule: run `viewer_check.md` and stage every gag in its own clear shot.

- Scale-0.3 stills can show a bloom whiteout that does not exist at 0.5 or 1.0 (EP6 door). Judge bloom at scale 0.5+.
- `setScene()` calls `scene.background.set(...)`: if a panorama texture is the background, put the Color back first (`scene.background = BG`) or it throws.
- `setScene()` hides all COPS: set cop visibility after it, not before.
- A CPU ocean grid that follows the camera will poke through a low beach; fade waves to zero and push the grid under the sand near the shore.
- Front shots of three in a small boat: the back-row character disappears. Stand them up on a raised rear bench, and give them their own close shot for their line.
- Runners in a beach/street run shot: track the camera with the group (pos = group + offset), and remove palms/props between the camera path and the runners.
- A caption has to name what really happens on screen: the rope in EP7 never broke, so "*SNAP*" was wrong ("*YANK!*").
- A follow camera with a big side offset can pass through palms near the beach: clear props along the whole camera path, not only near the characters.
- Big heads swallow everything near them: a prop held at chest/shoulder height or a camera close to the head ends up inside the head. Hold props low (torso-local y ≈ 0.25) or out to the side, and keep cameras ≥1.5 m from a head.
- Characters are much bigger than small vehicles (kiddie train, boat): the one in front hides the one behind in every front shot. Turn the speaker's seat toward a side camera (placeIn ry) for their line.
- A twist sign/plaque must not be readable before the reveal: frame earlier shots so it is edge-on or out of frame.
- Face-down "rope drop" poses hide the face: tilt the body back (~1.05 rad) and lift the neck when the character has to react.
- A fixed camera next to a moving vehicle empties out once it passes (EP9 cop POV): end the shot before the vehicle leaves, or cut to the next speaker.
- Moving a voice line to match the picture is cheap: change t0 in voices json, epN_vo.js and the audio json, remix, partial re-render.
- Tight sets (tunnel, cell): the heads are ~1 m wide, so a 2.5 m tunnel has no room for a camera in front. Put the camera behind a one-sided wall (a FrontSide cap/plane is invisible from its back) and look through it at the faces.
- A prop the viewer must READ (map, note, newspaper) is hard in 3D: heads and bars cover it. Draw it as a 2D overlay insert (the prop's canvas texture via `octx.drawImage(tex.image, ...)`), animate its turn there.
- A point light close to the camera axis puts white glare spots in the glossy eyes (bloom). Move it high and to the side.
- Never edit a .sh script while it runs: bash reads scripts incrementally, the running copy breaks. `rerender.sh` now uses `_fix_<page>` so two re-renders can run side by side.
- Two or three full renders can run in parallel on the 4 cores (each ~22-25 min instead of ~22): render one episode while building the next.
- 9:16 frames are narrow: the horizontal field of view is only ~0.56x the vertical one. Three characters spread over 5 m need the camera 7+ m away; keep the staging tight (within ~3.5 m) instead.
- Characters facing a machine/prop show their backs to a camera in front of it. Stage them BESIDE the prop, turned 3/4 toward the camera.
- A "floor of X" plane (coins, water) must be much larger than every camera's view, or its edge shows in wide shots. Start it slightly above the floor so the carpet does not poke through the waves.
- CylinderGeometry UVs: u runs around the cylinder starting at +z; after `rotateZ(PI/2)` (axis = x) canvas x maps to screen up, so draw the symbols rotated +90° (no mirroring). rotation.x = 2*PI*i/N brings symbol i to the front.
- **Viewer check catches what stills miss (EP12–14).** Sample the finished mp4 at 2 fps in 3 sheets; look for: a shot whose first frame is a solid colour (camera inside a prop: EP14 started inside the grandstand), the gang seen only from behind in the title shot, signs whose text runs off the board. Fix with a partial re-render (`rerender.sh` frame ranges), not a full one.
- **Crowded close-ups (EP16):** with glass helmets (r≈0.9) three characters standing 1.5 m apart leave no room for a camera between them. Spread the characters for talking beats and move them to "action spots" (teleport on a cut) for the beat that needs them together. Check camera-to-character distances with a dbg evaluate (expose `window.DBG`).
- **Find a lost set piece with a debug overview camera:** `CAM=x,y,z,lx,ly,lz` from high up shows the real layout in one still (EP16 fish was there all along, just hidden behind the gang).
- **Tail names collide with the head (EP19):** the head already declares `IX` (store interior x = -100), `W`, `SKY`, `SX`, `STORE_Z`. A duplicate `const` makes the page throw and the capture time out. Before a new set, grep the concatenated head for the name; use unique set offsets (`PYX`, `VX`, `DS`).
- **Metal gold + bright spot = white blob (EP19/EP20):** a gold statue under a spotlight of 30, or a vault lit with a 140 spot, blew out the whole frame through bloom. Inside dark sets keep spots ≤ 20, point fills ≤ 8, and gold roughness ≥ 0.3.
- **Big props in front of the final camera (EP19):** a statue between the camera and the throne hid the payoff. When the story moves on, sink the old prop through the floor (with dust puffs) instead of leaving it there.
- **Hand-held props cover faces (EP20):** a coin held at mouth height in a close-up hides the face. Keep held props at chest height and ≤ 0.15 m radius at that scale; enlarge them only for the one shot about the prop.
- **Characters jumping toward a pile turn their back to a camera behind them:** spin them in the air (`ry = PI + PI*ss(j)`) so they land facing the camera.
- **Comic-panel slide-in (EP17):** staggered 0.35 s slides left a nearly black frame; slide all panels in within ~0.3 s.
- **Close-up cameras: `c.head` is the neck, not the face (EP21/EP22):** the head group's origin sits at the neck and the fruit head rises ~1–1.5 m above it, so a `faceCam` at head height + 0.15 framed hoodies and legs. Use up ≈ 1.0 (SB/PA) / 1.3 (BN) and look ≈ +0.5 / +0.75, call `c.root.updateMatrixWorld(true)` first, and keep the camera ≥ 3 m in front. If a third character stands on the camera line, push the camera sideways (`side` ≈ ±1.5–2) instead of closer.
- **Coordinates twice offset (EP23):** `In(START.x …)` where START was already built with `In()` added IX twice and sent the walk-in 100 m away: an empty title shot. When a helper adds a set offset, feed it local numbers only.
- **Bloom haze over white glossy sets (EP23):** a white clearcoat floor + pedestal under normal store lights pushed the whole lower frame over the bloom threshold (pink/white veil, worse with red alarm tint). Check a hazy still once with `?bloom=0`; if it is clean, raise `bloomPass.threshold` (4.0) / lower strength (0.6) for that episode rather than dimming every light.
- **Replay inside the episode (EP23):** keep two clocks: `ts = storyT(t)` drives poses (it can run backwards for a rewind or slower for slow-mo), while `talk()/speaking()` and captions use the real `t`, so the audio mix stays in sync.
- **Street palm at (SX+8, z -9) hides the keypad (EP26):** hide it for any keypad/door shot: `STREET.children.forEach(o => { if (o.isGroup && |x-(SX+8)|<0.01 && |z+9|<0.01) o.visible = false; })`.
- **capture.js PAGE must not carry a query string (EP27):** capture appends `?scale=`, so `ep27.html?x=1` becomes a broken URL and gives black frames. Use a separate html file for variants.
- **Headlight bloom in front car shots (EP27):** a camera in front of the car stares into the headlights; shoot cars from the side or high, or the faces drown in bloom.
- **Helper name already in env_kit (EP28):** `makeSnow` existed since EP13; a second declaration kills the page. `grep -n "function NAME" *.js` before adding a kit builder.
- **Material swaps must be undone first each frame (EP29 thermal):** a view that replaces materials (thermalView) breaks code that later does `mesh.material.color.set`. Restore originals at the start of renderAt, swap right before present().
- **Auto pan stays near 0 in close-ups (EP27):** faceCam centres the speaker, so stereo pan only matters in wide shots; that is fine, don't force it.
- **Held prop at face height again (EP29):** the golden popsicle held at shoulder height covered BN's face in the reaction close-up; hold props at chest height beside the body (arm target x ≈ 0.6, y ≈ 0.55).
- **Unison group lines (EP30):** `make_vo.py` line with `"with": ["bn","pa"]` renders every member's voice stretched to the lead's length, 18–35 ms late, mixed into one wav, and gives every member the envelope so all mouths move. Each member's caption index counts that line too.
- **Phone screen = the 3D frame (EP30):** render the scene from the selfie camera, copy `renderer.domElement` into a canvas and draw it inside a 2D phone UI instead of building a phone screen in 3D.
- **Hook text wider than the frame (EP27):** a 24-character line at 76 px italic ran off both edges of the freeze frame. Keep hook lines ≤ ~20 characters at 76 px, or drop to 64 px; check the t=1 still for edge clipping.
- **A full-white (or black) transition longer than ~0.7 s reads as a broken video (EP28):** viewers see nothing to watch. Keep blackouts/whiteouts short and cut straight to the payoff.
- **Camera tied to a turning character (EP29):** faceCam follows root rotation, so a character spinning 180° swings the camera through walls. Build the camera from a fixed direction while the character turns.
- **UI text inside a fake phone screen must be ≥ 40 px at 1080 wide (EP30):** the punchline sat in 28 px text that no viewer could read on a real phone.

- EP31: a glossy (clearcoat) floor under many coloured point lights turns into one white sheet; use roughness 0.7 without clearcoat for dark arcade/club floors.
- EP31: in 9:16 only ~28 degrees of horizontal FOV are visible at fov 50; set props for an interior shot within about +-2 m of the camera axis at 6 m.
- EP31: a character that walks to another spot during someone else's close-up will cross the lens; cut to a shot that looks along the walker's path instead.
- EP31: a single-frame bloom spike can appear only at full resolution (stills at 0.25 never show it); after the render scan the frames' mean brightness for jumps (>15 on 0-255) that are not cuts and replace the bad frame with its neighbour.
- Worker restarts kill background renders; frames already written survive, so resume with rerender.sh <page> frames_epN <wav> <out> <first missing>-899 instead of starting over.

- EP33: BN's face sits ~1 m above c.head (the neck); for BN close-ups put the camera at head + 1.2 m up and look at head + 0.75 m, as the faceCam(BN, 3, side, 1.3, 0.75) calls in EP22-28 do.
- EP33: a two-room set split by one-way glass works best when the observation shot looks from the interrogation side through the glass (tinted glass reads as a mirror) and the final gag cuts to the observation room from inside.
- EP32 split screen: each panel renders the whole scene again, so keep haze/bloom low (threshold 3+) or the thin panels wash out; a 3-way countdown reads best when the voice and the number change on the same frame in all panels.
- EP34 night interiors: the head's environment map, hemisphere light and the pink/cyan rim spots (60) light the set like day. For night set scene.environmentIntensity ~0.22, the HemisphereLight ~0.12, toneMappingExposure ~0.62 and rims ~30, then light it with the story light (torch, moon). Don't open with an empty-set establishing shot longer than ~1.5 s: put a character or caption in it.
- EP36 captions: two voice lines of the same speaker closer than ~0.4 s after the first one ends show two karaoke captions at once at the same y. Leave a gap, or give the second one another y. A set the trio must fit into (booth, lift, closet) needs ~4 m of width: the characters are ~1.2 m wide each.

- EP35: grep cap_lib.js for an existing function name before writing a new helper (duplicate names silently override). In-car close shots with pink paint bloom out: use bloomPass.threshold 4.5 and rims 14 while inside the car, restore after.

- EP39: an NPC/machine line followed within ~1 s by a hero line = two captions at y 300 at once. Give machine/NPC voices their own caption row (y ~1330, above the title zone) or drop the caption when the screen prop already shows the words.
- EP44+: capture.js page.goto needs { timeout: 180000 } when 3-4 renders run in parallel; a 30 s default made a partial re-render silently replace 0 frames. Check "replaced N" in the rerender log before using the output.

- EP40: a moving vehicle is easier as a still vehicle + scrolling world (setDist). Reveal shots from behind the heroes (looking at a sign) lose the faces; keep them under 2 s or add a reverse shot of the reaction.

- EP37: the last shot is also the hook (frames 0-59). Check it at full res from the final camera with all three faces: a still at one t is not enough when the camera dollies; test the dolly end AND the speaker of the last line must be visible.

- EP41: Banana close-ups need faceCam(BN, ~3.6, side, up >= 1.4, look >= 1.0): his face sits ~1.2 m above the head bone, a normal faceCam frames only his mouth.

- EP42: a metallic prop (metalness 1, roughness 0.2) + its own point light + bloom becomes a white blob over the face in the hook. Use metalness <= 0.7, roughness >= 0.45, light <= 0.4. Two-line hook captions at size 70+ clip the frame edges with the -0.05 tilt: keep them <= 62 for 24+ characters.

- EP43: night sets with a black sky: a wide shot that puts the horizon at mid-frame leaves the top half empty black and the characters tiny. Keep night cameras low and close (fov <= 60, characters fill >= 40% of the height). For a final argument between two characters, cheat both to ~35 deg toward the camera instead of facing each other in profile.

- EP44: when the last line greets or reacts to a character ("HI POP!"), that character must be on screen in the final shot (it is also the hook). Check the payoff line against the final frame, not just the faces of the trio.

- EP46: a fixed camera on a walking NPC loses him when he walks past it; for any walk longer than ~2 m, aim the camera at his head every frame (look = head - 0.5 m) instead of at a fixed point.

- EP45: a twist reveal character in the foreground of the hook must show his FACE; turn him toward the camera in the last second (a fourth-wall look sells the gag) instead of framing over his shoulder.

- EP49: set dressing (umbrellas, palms) must be checked against EVERY camera, not just the wide; move props out of close-up lines of sight. After a worker restart resume renders with rerender.sh from the first missing frame instead of starting over.

- EP47: for a "behind you" gag keep the victim FACING the camera and the threat behind him; turning the victim around to face the threat hides both faces in the hook.

- EP48: an over-the-shoulder shot from behind a seated character turns his head into a wall that fills half the frame; for a confession close-up put the camera on the table side, facing the speaker.

- EP50: the last shot of a finale must hold every recurring character AND the key prop (the cake) at once; test 3-4 CAM positions at the freeze time before rendering instead of fixing it after.

## Pipeline lessons (EP41–EP50)
- Grep `cap_lib.js` / `react_lib.js` for a name before adding a helper: `comicPanels`, `introCard` (EP20) and `splitScreen` (EP32) already existed, and a duplicate `freezeCard` was a SyntaxError and not a real upgrade.
- If the worker restarts mid-render, frames on disk survive: resume with `rerender.sh page frames audio out.mp4 FIRST-899` from the first missing frame, or re-encode a finished frame folder with ffmpeg; never start the 900 frames over.
- The Google Drive connector refuses uploads over ~7 MB; full-quality episodes are delivered in chat (SendUserFile), not via Drive. The user rejected 720p copies.
- Viewer check of the hook/final is the most valuable step: in 6 of 10 episodes (EP41–EP50) the last shot showed a back or half a face. Check the freeze frame at full size before the full render.

- EP51: in 9:16 two subjects side by side need ~2x the camera distance; stack them vertically instead (stop the Ferris wheel on its side, gondolas above each other). Props that hang (gondolas) must hang in FRONT of structure (rims, spokes) or the structure cuts through the faces.

- Room "hall" pads every line by 0.6 s and kara holds captions 0.45 s more, so lines closer than ~1 s overlap on screen. Wrap kara with { hold: 0.08 } (window.karaG) and check gaps with the VO overlap script before rendering.

- A camera behind characters who walk toward the set passes right through their heads: when a shot starts before the walk-in, put the camera high (3.5 m+) and behind their start points, not beside them.

- The twist character must be visible in the final frame: an NPC standing straight behind a hero is hidden by the hero head. Offset them into a gap between heroes (and higher), then check the final still for every character, not just the trio.

- A camera placed "behind the singer, looking at the crowd" sits right behind the head: put it above and between two characters (y 4.4) or the back of a head fills the frame for 2 s.

- A belt or carousel builder should expose its path (ovalP, XB) so the story can ride a prop on it; and every camera near a machine needs a check that it is not inside the machine (the SB close-up was inside the X-ray).

- A character who walks off to do a gag (Banana at the switch) must walk back into the final group: check the final still for all four faces, not only the ones the story is about.

- In a time warp only one function (story(t)) may map real time to story time; everyone except the hero who ignores it reads story(t), and double-sided sign planes must be split into two one-sided planes or they read mirrored from behind.

- A face shot computed from the facing direction lands inside whoever the character is looking at (a gray frame = the camera inside Pop): when a character turns to face someone, put the camera at a 3/4 angle from a fixed point instead.

- Never pass an already-world coordinate through K() again: K adds the set offset, so a world point ends up twice as far. Use V() for world points.

- Python hash() of a string changes between runs: seed random effects with zlib.crc32 so audio stays the same on every rebuild.

- Binocular masks: draw the outside mask on a separate canvas with destination-out circles; one path with two overlapping circles fills the overlap again (even-odd) or wrongly (nonzero). Keep the subject in the lens overlap, not in the gap between lenses.

- Final shot: check that every character in the twist (Pop) is in frame; walk them into the frame before the freeze rather than trusting a wide fov.

- Glossy studio floors under strong spots bloom into haze: keep roughness 0.4+ and the bloom threshold near 3. A character who turns to a door must get a camera on the door side, never keep the old front camera.

- Distance voices need a visual cue too (arrow + "far away" tag), otherwise viewers think the audio is broken. Keep the line hidden NPC out of every shot until the reveal.

- God rays need a dark surrounding; on a bright set the shafts vanish, so drop ambient before relying on RAYS.

- In a narrow kitchen set, put cameras along the aisle; a camera behind a character facing the counter hides its face.

- A prop that must appear later (the juice stand) has to be hidden until its beat, or it spoils the reveal in wide shots.

- Canvas text repeated in slots must be measured (measureText) and shrunk to fit, or the copies overlap; it showed in the hook frame.

- When an effect is timed in the audio (doppler pass), drive the animation from the voice line timing, not the other way round.

- In a narrow corridor, characters facing a door must be shot from cameras along the corridor axis; a camera behind them only sees backs and walls.

- A character inside a glass dome needs a camera close and level with the dome; from above, the glass reflections hide the face.

- An open-top car seen through its windshield gets a white glare slab: hide the windshield glass mesh for cabin shots. Emissive tints like frost or heat need a minimum lightness (minL) so dark faces and eyes do not wash out.

- For an echo, cut the repeat from the last LOUD sample, not from the padded end of the file, or every repeat is mostly silence. Stop the mouth and caption tracks at the dry end of the line so the echoes do not move the mouth.

- A camera placed for a set must be checked against the walls of that set: freezer shots from outside the wall showed only grey. Check the camera position in the room bounds before the stills.

- A camera inside a character head shows a red screen with floating seed dots, and inside Banana it shows white pillars. Every time a character moves (BN to BN2), check the shots that come after against the new position.

- A voice that has no mouth (a record, a radio) can still be a speaker: give it its own who ("rec") in the voices file, drive a prop (the horn) from talk(who), and colour its captions differently so viewers know who is talking.

- Tilt-shift only reads as a miniature from high up, looking down at 35-50 degrees, with lots of small detail in the sharp band. A low shot just looks out of focus. Raise saturation and contrast with it.

- A solid box behind a glass porthole hides whatever is inside the drum: a cabinet with a window needs a real hole in its front (shape with a hole + thin walls). A dark disc for the recess does the same, so use a ring.

- Breath pants need gain ~0.6 or they vanish under music; TTS ellipses do not always make a pause, so the pant is placed on detected gaps (>=8 frames).

- A giant NPC must fit under the ceiling (2.3x Pop poked through a 4.2 m roof -> 1.6x); camera paths must not pass through characters. A side-scroller needs the runners in single file and a pure side camera (hide props between camera and runners), else it shows 4 s of backs.

- Glossy white ice under strong spots blooms onto dark costumes as a white haze (only visible in sequential renders): keep ice off-white with some roughness, spots ~16, bloom strength ~0.2. Negative modulo in an ad index crashed the builder.

- Whisper check: autocorrelation periodicity drops 0.64 -> 0.20. Close-ups at 2.3 m crop the eyes of the big heads (use 3.2 m); a face camera placed in front of a character near a wall/vault door ends up inside it - offset sideways.

- Rooftop with a trio + landing heli: close-up cameras of the pilot land inside the trio unless the trio stands >=1 m back from the pad; check the final framing with fov 62 so the edge character is not cut.

- Lens drops over a face read as blotches: keep drops <= 0.2 in the final and on faces; a body cam on a thin character drifts off the body, mount it on the head (hat cam). Viewer check: close-ups at 2.5 m cropped Strawberry eyes, 3.3 m fixed it (partial re-render 219 frames).

- A blanket cylinder sized for the body swallowed the whole close-up: size props on a character from the torso, not the root. A hard sneeze push-in (camera moves 0.4 m forward) crops the eyes, start the close-up 0.6 m farther back. Viewer check: partial re-render 59 frames.

- Glowing lens emissive turns into blank white discs in NV (keep goggle emissive ~0.35); in a dark set a close-up camera 3 m in front of a character on the -z side can end up behind the vault wall, check the wall z. Viewer check: Strawberry eyes cropped in front() close-ups (camera up 0.25 + back 0.3), Banana seen side-on while talking (turned to a camera spot), partial re-render 261 frames.

- EP88: an InstancedMesh (drops) needs frustumCulled = false or it vanishes when its bounding sphere leaves the view; thin light-coloured particles on a light greenhouse background are invisible, make them darker and bigger; big decoy props block cameras, so stand the trio in a clear aisle.

- EP89: a new top-level const in an episode tail can clash with one in the shared head (alarm), node --check catches it; rename with a suffix.

- EP90: a seated NPC needs its seat height + a small backward offset or it hovers in front of the cushion; props held at the chest (popcorn) are placed from the head position, not the arm, so they stay in frame.

- EP91: when an NPC says the twist line, give it its own close-up (camera from the direction it faces), not a voice over a prop reveal; standLegs(c, spread) is the leg API for jumping jacks.

- Rubberband smooths per-frame pitch commands away, so hard autotune needs a vocoder resynthesis; handheld mic props must point up out of the fist or they hide in it or cover the eye.

- In 9:16 a wide object (a 4.8 m frame) needs ~7.4 m of camera distance at fov 60; hide props (cases, ropes) that block a POV instead of fighting the camera.

- Cameras placed by hand next to seated/standing characters often end up inside a body; check every new shot with a still before the render.

- A white haze over a whole cold set was bloom from bright frost walls right next to a strong light, not fog: bisect by toggling lights/passes and raise the bloom threshold.

- A second camera rendered into a WebGLRenderTarget gives a live in-scene monitor; render it before the main pass with the grade switched off, and check new top-level const names against the shared head (SX was taken).

- A driving loop is easiest as a waypoint polyline with lane(u) and the heading from lane(u±δ); check car width against pillars and booths. A 4-second static closing wide reads as dead air: cut to reactions before the freeze.

- A muffle filter below ~1.5 kHz kills intelligibility; keep the open-mouth lowpass ~1.7-2.6 kHz and let captions carry the words. A camera aimed at a speaker across a big prop (the cake) shows only the prop: shoot from the side.

- ASCII cells read dark: boost luminance (pow 0.6, x1.6) before picking glyphs, or faces vanish. A strong point light next to a bright screen blows out a close-up: keep prop lights tiny and screens tone-mapped.

- front() follows the character rotation, so a speaker who turns mid-shot drags the camera with them (into a prop); anchor the camera to a fixed point for shots where the character turns.

- EP101: a loop variable named k shadowed the kokoro instance k in make_vo (crash "int has no attribute create") - never reuse k/sr/y names inside effect blocks. Headlight discs (toneMapped false) facing the camera bloom into a white fog in night street wides: drop bloomPass.strength to ~0.12 for that shot and set it back explicitly in every other shot (bloom settings are global state).

- A reveal (pause ring, zoom) must stay on screen at least 1.5 s; check its start/end against the caption timing, not only the event time.

- A camera path that swings past a character must clear the leaves/hair, not only the head sphere; check mid-path stills, not just the ends.

- front() follows the character facing; when a character turns to face someone, the camera can end up in the wall. For "X faces Y" shots build the camera from the X->Y direction (3/4 between them), not from X rotation.

- In a stylized grade an empty set reads as an empty frame: every blueprint shot needs a character or a big prop in it, not just floor lines and an arrow.

- Prison bars in front of the faces for a whole episode tire the eye; shoot most dialogue from the corridor at an angle through the open door or inside the cell, and keep bars for the establishing shots.

- A front camera for an NPC can be blocked by characters that stand behind it in the story but are not in the shot: check the stills at every cut and frame the NPC from a position close to its face (here head + (0.15, 0.3, -1.3), fov 54).

- addReact only knows laugh, yes, whoa, ugh and huh: any other name crashes the page with ".env undefined". Check the reaction names before the stills run.

- Never use a voLines field that is not a number for timing (wid is not one): l.wid made NaN and a black frame. Take the line length from l.env.length / 30.

- An NPC who speaks the last line must face the camera: one that faces the trio shows its back in every front shot. Turn it toward the lens before the line (here Pop turns around and sits down).

- When a character walks away from the camera after its line, end its face shot before it turns (cut by GOPOSE + 0.7 s here): a tracked face camera that follows too long ends inside another character.

- Kokoro reads short lines fast (1-2 s): plan more lines or longer ones instead of leaving long gaps, and check every line length in the voN.log before timing shots.

- EP115: a strong point light that fills a whole hall washes out the frame (and bloom); keep big fills low (~25) and raise the bloom threshold with the lights. Room padding makes voice lines look longer than they are: check caption overlap on stills around each t0.

- EP118: K() vs V() — a prop placed with V(-4,...) lands at world x -4 instead of the set offset; always build set-local positions with the set K(). Scale a held prop down (0.6) or it hides the holder face.

- EP112: a campfire is the only key light, so its flicker must be slow and small (two sines + noise, +-15 %) or the whole frame strobes; give faces a weak cool rim from the sky so the back half is not black.

- EP117: in a POV the prop in front of the camera (glass case) fills the frame: move props out of the POV line first. Hue from hsv() must go through cos(2pi(h - [0,1/3,2/3])) or colours come out wrong.

- EP113: a slow-mo stretch makes a line 2-3x longer: plan the next line after the stretched length, not the written one.

- EP120: in a film-grade stretch the dialogue goes on intertitle cards; keep each card 1.5 s+ and render the scene undercranked (ts snapped to 12 fps) so it reads as old film.

- EP119: a shot() if-chain that starts with "tt > X" and ends with "tt < X" leaves frame t == X with no shot (renderAt crashes, the capture writes nothing): use >= on the first test or end the chain with an unconditional return.

- EP121: wake foam discs read as plates if they are opaque or big: keep them small, 0.3 opacity, and fade them with age.

- EP122: a caption word the wind "eats" must match the eat span in the audio; put the gust times into the page and blow those caption letters away on the same beat.

- EP114: a full-screen kaleidoscope hides the faces; keep each kaleido stretch under 1.5 s and cut back to a face shot right after so the viewer sees who got hypnotized.

- EP123: a turbo/zoom blur on a shot looking through a windshield turns the glass into haze: hide the windshield mesh for turbo shots and put turboC on the projected look point.

- EP125: when the trophy sits in the hand nearest the camera it covers the face; raise that arm sideways (armR z 2.4) or move the prop to the other hand.

- EP124: a character behind tank glass and water reads washed out; drop the water box opacity for shots through the glass or put the camera inside the tank.

- EP126: a CCTV point-of-view shot must hide the CCTV camera mesh itself, or its housing fills the frame.

- EP127: three characters in one small basket need fixed seat offsets per character and cameras raised for Banana, or heads clip into each other.

- EP128: when a voice effect deletes words (dropouts), send the spans to the page and swap those words in the captions, or the subtitles promise words nobody hears.

- EP129: a dark LED grade on the freeze frame made the loop start unreadable; keep the loop shot a normal camera and use the effect only mid-episode.

- EP130: a room built above a manhole was overexposed by its own point light plus the sewer lamps; give each space its own light level and lower exposure when cutting between them.

- EP131: a waiter that polls pgrep -f "resume.sh N" matches its own command line and waits forever; wait on a PID with kill -0 instead.

- EP133: an instanced audience needs a seeded per-seat bob phase, otherwise the whole crowd moves in lockstep and reads as one block.

- EP132: an instant-photo develop reads best as three stages (blank cream, ghostly cyan shapes, warm full colour); a single linear fade looks like a plain crossfade.

- EP135: a CRT aperture grille multiplied at full strength halves the brightness; keep it around 0.78 and lift the result (pow 1.25, x1.45) or the picture looks washed out and grey.

- EP134: a truck body built as one solid box hides its own interior from every camera; build cargo spaces from separate panels with the rear left open.

- EP137: never name a loop variable k in make_vo.py: it overwrote the Kokoro pipeline object k and crashed every later line with "int has no attribute create".

- - EP136: a camera behind a glass dome sees the scene through the transmissive glass; put the hero cam outside the dome or the faces go soft.

- - EP139: instanced shelves of boxed toys keep a busy set cheap; give every instance a random colour from a small palette instead of one texture per box.

- - EP138: in split screens every band is a crop of a 9:16 render, so frame faces in the vertical centre of each band camera or they get cut.

- - EP142: the elevator doors must sit in front of the floor display; put the display above the door frame (z behind the wall face) or the doors hide it.

- - EP140: a reverse-reverb swell makes a line start before its t0; set the karaoke start from the dry onset or the caption leads the voice.

- - EP143: name every helper variable of a new make_vo block with its own prefix (rb_, ri_...) so it never shadows names used by later blocks.

- - EP144: in a seated cinema row every front cam lands inside the row in front; put antagonists one row behind the crew and shoot from the aisle.

- - EP145: shooting into a cage through bars works only from close to the bars with a wide fov; from further away the bars hide the faces.

- - EP141: a frost overlay that covers most of the frame needs a big readable caption; low-contrast white on ice disappears, so stroke captions dark.

- - EP146: during a rewind captions run backwards too (reverse the karaoke string) so the viewer reads it as a rewind, not a glitch.

- - EP147: a grid cell is a centre crop of a 9:16 render; for 2x2 cells frame each camera like a square shot or the subject falls out of the cell.

- - EP148: a guard standing in a sentry box hides behind its pillars; shoot him from the front of the box (z in front of the opening), never from the side.

- - EP149: Kokoro leaves almost no silence between words, so a gap detector finds one word; split at the (words-1) deepest envelope dips inside the speech region instead. Also check make_vo for an existing fx name before writing one (shiver already existed from EP95).

- - EP150: a comic grade must be gated to the comic shots only; give each panel its own fov (2·atan(tan(fov/2)·dh/rh)) or wide panels look zoomed.

- - EP151: never rename globals with a blind sed — it also rewrites caption strings (CAR → CCAR); grep the overlay text after a rename. Long freeze captions: keep ≤ 58 px for 28+ characters.

- - EP152: a TubeGeometry string rebuilt per frame is cheap enough (3 strings, 32 points); string sag + a branch point sells the "tap".

- - EP153: keep the streamer pill and chat clear of faces; selfie camera needs distance x1.3.
