# render.sh <workdir> <page.html> <framesdir> <total frames>: 4 resumable processes over interleaved blocks of 100 frames; run it again to fill gaps
# starts its own page server on port 8765 when none answers, and stops it again at the end
cd "$1"; N=$4; if ! curl -s -o /dev/null http://localhost:8765/$2; then python3 -m http.server 8765 >/dev/null 2>&1 & SRV=$!; trap 'kill $SRV 2>/dev/null' EXIT; sleep 1; fi
P=""; for k in 0 1 2 3; do (for a in $(seq 0 $((N / 400))); do s=$(( (a * 4 + k) * 100 )); [ $s -ge $N ] && continue; e=$((s + 100)); [ $e -gt $N ] && e=$N; echo "$s $e"; done > $3.k$k.txt; PAGE=$2 node cap2.js $3 1 $3.k$k.txt) & P="$P $!"; done; wait $P; ls $3 | grep -c jpg
