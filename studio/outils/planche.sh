#!/bin/bash
# Planche de contrôle : rend quelques images fixes d'une composition et les assemble.  outils/planche.sh Ep01 "15 45 80 ..." sortie.jpg
COMP=$1; FR=$2; OUT=${3:-exports/planche.jpg}; D=$(mktemp -d); i=0; IN=""; F=""
for f in $FR; do npx remotion still ${BUNDLE:-src/index.ts} $COMP $D/$i.png --frame=$f --timeout=120000 --log=error >/dev/null 2>&1 || echo "échec image $f"; IN="$IN -i $D/$i.png"; F="$F[$i]scale=270:-1[v$i];"; i=$((i+1)); done
L=""; for j in $(seq 0 $((i-1))); do L="$L[v$j]"; done
if [ $i -eq 1 ]; then ffmpeg -loglevel error -y $IN -vf scale=540:-1 $OUT; else ffmpeg -loglevel error -y $IN -filter_complex "$F${L}hstack=$i" $OUT; fi && echo $OUT
