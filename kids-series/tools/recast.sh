#!/bin/bash
# renders every episode with the new cast, one after another: N NAME FRAMES
cd /tmp/claude-0/s/519956574866/scratchpad/fruit
while read N NAME T; do D=n${N}f; OUT=../HappyHop_EP${N}_${NAME}_new.mp4; [ -f $OUT.ok ] && continue; mkdir -p $D; H=$(( (T+3)/4 ))
 echo "start $N $(date +%H:%M)"
 for try in 1 2 3; do for i in 0 1 2 3; do a=$((i*H)); b=$((a+H)); [ $b -gt $T ] && b=$T; PAGE=kids/p$N.html node cap_range.js $D 30 $a $b > n${N}lane_$i.log 2>&1 & done; wait; [ $(ls $D/f*.jpg | wc -l) -ge $T ] && break; echo "retry $N"; done
 ffmpeg -y -loglevel error -framerate 30 -i $D/f%05d.jpg -i ep${N}_mix.wav -c:v libx264 -profile:v high -preset medium -crf 22 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart -shortest $OUT < /dev/null && ffprobe -v error -show_entries stream=width,height,r_frame_rate:format=duration -of csv=p=0 $OUT && ffmpeg -y -loglevel error -i $OUT -vf "fps=1/8.2,scale=384:-1,tile=5x4" -frames:v 1 ../ep${N}_newsheet.jpg < /dev/null && touch $OUT.ok && echo "ENC_OK $N $(date +%H:%M)"
done <<'L'
4 Drip_Drop 4980
5 The_Shy_Hedgehog 4890
6 Lanterns_at_Night 4890
7 The_Big_Wind 4890
8 Bobs_Cozy_Burrow 4890
9 Market_Day 4890
10 Island_Festival 4890
11 Nanas_Bakery 4890
12 The_Dark_Lighthouse 4890
13 Lilis_Moon_Rocket 4890
14 The_Big_Storm 4890
15 Pips_Birthday_Surprise 4890
16 The_Treasure_Map 4890
17 The_Little_Train 4890
18 The_Snow_Day 4890
L
echo ALLDONE
