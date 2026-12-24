#!/bin/bash
# usage: bash longform/build_boards.sh <dir with capture.js, node_modules/three and a local server on :8765>
P=$(cd "$(dirname "$0")/.." && pwd); D=$1; B=$P/pack/Stick3D-Pack/better-fruits
{ sed -n 1,5905p $B/ep149.js | sed 's/^const W = 1080, H = 1920, DUR = 30;/const W = 1920, H = 1080, DUR = 30;/'; cat $P/longform/vault_set.js $P/longform/lf1_boards.js; } > $D/lf1b.js
sed 's#./ep149.js#./lf1b.js#' $B/ep149.html > $D/lf1b.html
