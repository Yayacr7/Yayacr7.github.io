#!/bin/bash
# Shrinks the Blender exports for the web. bash pack.sh WEB_DIR TEX_DIRS...
set -e; cd "$(dirname "$0")"; W=$1; shift; A=assets; rm -rf $A; mkdir -p $A/tex
for f in $W/*.glb; do node_modules/.bin/gltfpack -i $f -o $A/$(basename $f) -cc -kn -km -kv -vp 16 -vtf -vn 10 >/dev/null; done
cp $W/anims.* $A/
for d in "$@"; do for f in $d/*; do n=$(basename ${f%.*}); q=82; case $n in *normal|*orm) q=86;; esac; [ -f $A/tex/$n.webp ] || ffmpeg -v error -y -i $f -c:v libwebp -quality $q -compression_level 6 $A/tex/$n.webp; done; done; du -sh $A
