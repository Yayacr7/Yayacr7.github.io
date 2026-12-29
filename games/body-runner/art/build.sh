#!/bin/bash
# Rebuild every model. BLENDER must point at Blender 5.3.1. Add "fast" for quick low-res bakes.
set -o pipefail
[ -x "$BLENDER" ] || { echo "BLENDER is not set to a Blender 5.3.1 program" >&2; exit 1; }
cd "$(dirname "$0")/.."; run() { "$BLENDER" -b --factory-startup --python art/$1.py -- $2 $3 2>&1 | grep -E '^\[|Error|line [0-9]' | sed "s/^/$2: /"; }
M=$1; ONLY=$2; has() { [ -z "$ONLY" ] || [[ " $ONLY " == *" $1 "* ]]; }; r() { has $2 && run $1 $2 $3; }
( r bit bit $M; r cast ferra $M; r cast gran $M; r cast platelet $M; r world pod $M ) & ( r cast tissue $M; r cast bacteria $M; r world redcell $M; r world white $M; r world oxygen $M; r world plaque $M; r world valve $M; r world vessel $M ) & r world marrow $M; wait
