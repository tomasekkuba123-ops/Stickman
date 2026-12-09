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
