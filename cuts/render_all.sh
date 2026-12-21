#!/bin/bash
# resumable final render of all five fruits, then sound + compose
cd "$(dirname "$0")"
mkdir -p logs frames out
for fr in lemon pomegranate apple pineapple strawberry; do
  n=$(ls frames/$fr/*.png 2>/dev/null | wc -l)
  find frames/$fr -name '*.png' -size -2k -delete 2>/dev/null
  [ "$n" -ge 720 ] && [ $(ls frames/$fr/*.png | wc -l) -ge 720 ] && continue
  bpyenv/bin/python scene.py -- --fruit $fr --out frames/$fr/ --frames 1-720 --samples 8 --res 67 > logs/$fr.log 2>&1
done
python3 sound.py frames out/audio.wav > logs/sound.log 2>&1
python3 compose.py frames out/audio.wav out/cuts_1_vs_10000_lemon_pomegranate_apple_pineapple_strawberry.mp4 > logs/compose.log 2>&1
echo ALLDONE > logs/DONE
