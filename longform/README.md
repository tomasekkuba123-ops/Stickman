# Longform (Better Fruits, 16:9)
- `LF1_script.md`: script (English lines, Czech translation)
- `vault_set.js`: the contest vault set (`makeArena`)
- `lf1_boards.js`: storyboard, 12 key frames (t = 1..12)
- `build_boards.sh OUTDIR`: head of `ep149.js` (lines before its tail, W/H swapped to 1920x1080) + set + boards -> `lf1b.js`, `lf1b.html`; capture with `PAGE=lf1b.html node capture.js out 1 stills 1,2,...,12`
- `PRAVIDLA.md`: rules for long videos, learned from HappyHop EP9-EP18
- `chars_v2.js` + `patch_head.py`: characters v2 (big glossy eyes with iris and glints, original mouths and teeth, three-finger hands, blush, teal hoodie for Pineapple); swapped in by `build_boards.sh`
- `vault_deco.js`: vault v2 (columns, crest, chandelier, treasures, portraits, beach behind the exit, Gus the worm, camera, clock, dust); `decorate(AR).update(t, light 0..1)`
- key frames 13..15 = character sheets with expressions
