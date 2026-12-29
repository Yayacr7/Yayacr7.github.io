#!/bin/bash
# Gets everything voice/ needs into one folder (about 1.1 GB): voice/setup.sh DIR   Then see voice/README.md.
set -euo pipefail; D=${1:?usage: voice/setup.sh DIR}; H=$(cd "$(dirname "$0")" && pwd); mkdir -p "$D/model" "$D/tts/onnx" "$D/tts/voices"
A=https://huggingface.co/nvidia/Audio2Face-3D-v3.0/resolve/b74132732fd9a9d29b237bec193ded64c9745e91
K=https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231
get() { while read -r _ f; do [ -s "$1/$f" ] || curl -fL --retry 3 -o "$1/$f" "$2/$f"; done < "$3"; (cd "$1" && sha256sum --quiet -c "$3"); }
get "$D/model" "$A" "$H/model.sha256"; get "$D/tts" "$K" "$H/tts.sha256"
[ -d "$D/venv" ] || python3 -m venv "$D/venv"; "$D/venv/bin/pip" install -q numpy scipy soundfile onnxruntime espeakng-loader==0.2.4 phonemizer-fork==3.3.2
echo "ready in $D (needs ffmpeg with rubberband as well)"
