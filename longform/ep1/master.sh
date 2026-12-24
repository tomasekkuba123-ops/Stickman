G=$(python3 -c "print(round(-14.2-($1)+4.6,2))"); ffmpeg -y -loglevel error -i lf1_raw.wav -af "volume=${G}dB,acompressor=threshold=-12dB:ratio=3:attack=4:release=120,alimiter=limit=0.8:level=0:attack=2:release=60" -ar 48000 -c:a pcm_s16le lf1_mix.wav
ffmpeg -hide_banner -i lf1_mix.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1
vd(){ ffmpeg -hide_banner -ss $1 -t $2 -i lf1_mix.wav -af volumedetect -f null - 2>&1 | grep -oE "(mean|max)_volume: [-0-9.]+" | tr '\n' ' '; echo "@$1 +$2 $3"; }
vd 0.3 3 voice; vd 17.3 2 voice; vd 114 1 shout; vd 231.7 1 rock; vd 353 1; vd 352.2 1 gus; vd 334.3 2 bucket; vd 23.5 2 ticho; vd 46 1 bonk; vd 125 2 donut; vd 174 1 crash; vd 282 3 deal; vd 314 1 heart; vd 80 3 tile
