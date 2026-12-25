# usage: master.sh <workdir> <name>  -> <name>_mix.wav at about -14 LUFS (fixed gain + limiter)
L=$(cd "$(dirname "$0")" && pwd); cd "$1"; n=$2; python3 $L/mix_raw.py ${n}_audio.json ${n}_raw.wav || exit 1
lufs(){ ffmpeg -hide_banner -i $1 -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | grep -oE "\-[0-9.]+"; }
G=$(python3 -c "print(round(-14.2-($(lufs ${n}_raw.wav))+${3:-4.6},2))")
ffmpeg -y -loglevel error -i ${n}_raw.wav -af "volume=${G}dB,acompressor=threshold=-12dB:ratio=3:attack=4:release=120,alimiter=limit=0.8:level=0:attack=2:release=60" -ar 48000 -c:a pcm_s16le ${n}_mix.wav; echo "gain $G -> $(lufs ${n}_mix.wav) LUFS"; ffmpeg -hide_banner -i ${n}_mix.wav -af volumedetect -f null - 2>&1 | grep -oE "(mean|max)_volume: [-0-9.]+"
