#!/bin/bash
# resumable final render of all five fruits (existing frames are skipped)
cd "$(dirname "$0")"
for fr in lemon pomegranate apple pineapple strawberry; do
  n=$(ls frames/$fr/*.png 2>/dev/null | wc -l)
  [ "$n" -ge 720 ] && continue
  find frames/$fr -name '*.png' -size -2k -delete 2>/dev/null   # drop placeholders of killed runs
  bpyenv/bin/python scene.py -- --fruit $fr --out frames/$fr/ --frames 1-720 --samples 8 --res 67 > logs/$fr.log 2>&1
done
echo ALLDONE
