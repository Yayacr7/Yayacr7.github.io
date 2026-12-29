#!/bin/bash
# Rebuilds Micah from the Blender sources and puts him in the game. About 10 minutes on 4 cores, 6 GB of memory.
#   PYTHON=/path/to/python-with-bpy  tools/micah.sh  [raw folder]
# Guide: unreal/rekindle/Tools/Blender/human/README.md
set -e
cd "$(dirname "$0")/.."; H=../../unreal/rekindle/Tools/Blender/human; RAW=${1:-$(mktemp -d)}; PY=${PYTHON:-python3}
mkdir -p "$RAW/suit" "$RAW/everyday"
"$PY" -I $H/export.py "$RAW/suit" MICAH > "$RAW/suit.log" 2>&1 & A=$!
"$PY" -I $H/export.py "$RAW/everyday" MICAHC > "$RAW/everyday.log" 2>&1 & B=$!
wait $A || { tail -5 "$RAW/suit.log"; exit 1; }; wait $B || { tail -5 "$RAW/everyday.log"; exit 1; }
node tools/pack.mjs "$RAW/suit" people MICAH
node tools/pack.mjs "$RAW/everyday" people MICAHC
rm -f assets/MICAHC_skin_*.webp   # he has one skin; both outfits share it
node build.mjs
node tests/model-test.mjs
