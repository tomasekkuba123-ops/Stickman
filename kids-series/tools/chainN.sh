#!/bin/bash
# usage: chainN.sh PREV_N PREV_NAME NEXT_N   -> waits for epPREVf, launches epNEXTf render, encodes PREV
cd /tmp/claude-0/s/519956574866/scratchpad/fruit
P=$1; NAME=$2; N=$3
while pgrep -f "cap_range.js ep${P}f" > /dev/null; do sleep 20; done
echo "ep$P frames $(ls ep${P}f | wc -l)"
if [ -n "$N" ]; then mkdir -p ep${N}f; for a in 0 1223 2446 3669; do b=$((a+1223)); [ $b -gt 4890 ] && b=4890; PAGE=kids/p$N.html nohup node cap_range.js ep${N}f 30 $a $b > ep${N}lane_$a.log 2>&1 & done; fi
OUT=/tmp/claude-0/s/519956574866/scratchpad/HappyHop_EP${P}_${NAME}.mp4
nice ffmpeg -y -loglevel error -framerate 30 -i ep${P}f/f%05d.jpg -i ep${P}_mix.wav -c:v libx264 -profile:v high -preset slow -crf 23 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart -shortest $OUT && ffprobe -v error -show_entries stream=width,height,r_frame_rate:format=duration -of csv=p=0 $OUT && ffmpeg -y -loglevel error -i $OUT -vf "fps=1/8.2,scale=320:-1,tile=5x4" -frames:v 1 ../ep${P}_sheet.jpg && echo ENC_OK
