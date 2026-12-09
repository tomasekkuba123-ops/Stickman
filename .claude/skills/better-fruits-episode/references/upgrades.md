# Upgrades: backlog + log

One upgrade per episode (≤ 25 min), rotate categories. When done, move the line to the log with the episode name.

## Backlog

### Voices
- Character voices with Kokoro TTS (already installed in the pack, `tools/tts.py`): one distinct voice per fruit for 1-3 short lines per episode ("WHERE IS THE CONSOLE?!"). First time: render 3 sample voices per character and let the user pick; save the choice to `assets/voice/FRUITS_VOICES.json` and never change it. Mouth: open/close `mo` by voice loudness (no Rhubarb needed for the stylized mouths).
- Short reaction sounds per character (grunt, laugh, yell) synthesized once, saved in `sfx/`.

### Environment
- Rain + wet-road reflections for Fruit City (reusable weather toggle).
- More street life: walking background fruits (simple low-poly crowd), traffic cars.
- Time-of-day variants for the street (sunset / night).
- Interior kit (walls, doors, shelves) to build new rooms faster.

### Visuals
- Bloom on neon and glowing eyes (UnrealBloomPass, check render time on SwiftShader first).
- Motion blur / speed lines in chases.
- Squash & stretch on jumps and landings; secondary motion on leaves, hood strings and headphones.
- Better caption animation (word-by-word highlight).
- Depth of field on close-ups.

## Log
| episode | upgrade | time total | notes |
|---|---|---|---|
| EP1 The Last Console | Fruit City, cars, police, wanted HUD (before budget rule) | – | |
| EP2 The Secret Recipe | juice bar + blender SFX (before budget rule) | – | |
