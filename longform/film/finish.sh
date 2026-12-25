# finish.sh <n> <framesdir> <workdir with mix+subs+vo.js> <outdir>: flicker check + mp4 + srt + texts + contact sheet
n=$1; F=$2; D=$3; O=$4; L=$(cd "$(dirname "$0")" && pwd); mkdir -p $O; (python3 $L/flicker.py $F > $O/lf$n.flicker.txt 2>&1) &
ffmpeg -y -loglevel error -framerate 30 -i $F/f_%05d.jpg -i $D/lf${n}_mix.wav -c:v libx264 -preset veryfast -crf 21 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $O/LF$n.mp4
cp $D/subs.srt $L/../ep$n/lf$n.srt; cp $D/subs.srt $O/LF$n.srt; python3 $L/publish.py $n $D/vo.js > $O/LF$n.txt; cp $O/LF$n.txt $L/../ep$n/publish.txt; wait
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration,size -of csv=p=0 $O/LF$n.mp4; ffmpeg -y -loglevel error -i $O/LF$n.mp4 -vf "fps=1/8,scale=240:-1,tile=8x6" -frames:v 1 $O/lf$n.sheet.jpg; tail -5 $O/lf$n.flicker.txt
