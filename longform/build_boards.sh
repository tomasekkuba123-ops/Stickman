#!/bin/bash
# usage: bash longform/build_boards.sh <dir with capture.js, node_modules/three and a local server on :8765>
P=$(cd "$(dirname "$0")/.." && pwd); D=$1; B=$P/pack/Stick3D-Pack/better-fruits; L=$P/longform
{ sed -n 1,5905p $B/ep149.js | python3 $L/patch_head.py; cat $L/chars_v2.js $L/vault_set.js $L/vault_deco.js $L/lf1_boards.js; } > $D/lf1b.js
sed 's#./ep149.js#./lf1b.js#' $B/ep149.html > $D/lf1b.html
