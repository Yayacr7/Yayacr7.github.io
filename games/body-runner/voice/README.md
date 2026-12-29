# Voices and talking faces

Every spoken line goes: **text → voice file → NVIDIA Audio2Face-3D → 52 ARKit + 16 tongue curves, jaw and eyes → our faces → glTF → the game.**
All of it happens before the game is built. The browser only plays an mp3 and an animation.

| Step | File | Makes |
|---|---|---|
| 1. The script: every line, its feeling, the time its scene allows | `lines.mjs` | JSON list |
| 2. Stand-in voices (Kokoro-82M, Apache-2.0). **They are computer voices, to be replaced by recordings** | `tts.py` | one wav per line |
| 3. NVIDIA's Audio2Face-3D v3.0 network | `a2f.py` | `curves/<line>.json` (30 fps) |
| 4. Copy the curves onto our cartoon mouths, brows, lids and eyes | `bake.mjs` | one glTF animation per line inside `bit`, `ferra`, `gran` and `platelet` `.glb`, plus mp3s |

```bash
voice/setup.sh ~/a2f                                  # models (checked by sha256) and Python packages
node voice/lines.mjs > ~/a2f/lines.json
P=~/a2f/venv/bin/python
$P -I voice/tts.py ~/a2f/lines.json ~/a2f/tts ~/a2f/wav        # add line ids at the end to do only those
$P -I voice/a2f.py ~/a2f/model ~/a2f/lines.json ~/a2f/wav voice/curves
node models.mjs && node voice/bake.mjs voice/curves ~/a2f/wav && node build.mjs
$P -B voice/check.py ~/a2f/model ~/a2f/tts                     # controls: silence, "ma ma ma ma", three faces
```

**Using a real recording:** save it as `~/a2f/wav/<line id>.wav` (any rate, mono or stereo), run `a2f.py` with that id, then the last build line.

## What is NVIDIA's and what is not

NVIDIA's SDK needs an NVIDIA graphics card. This was made on a computer without one, so:

| Part | Here |
|---|---|
| The network (`network.onnx`, 725 MB, sha256 `db47c270…`) | **NVIDIA's own file, unchanged**, run by ONNX Runtime on the CPU |
| Cutting the sound into windows, smoothing, jaw, eyes, solving the ARKit weights | rewritten in numpy from the SDK's MIT source |
| TensorRT / CUDA, the SDK's C++ library | **not run**: no GPU. `cmake` stops at "Could not find nvcc, please set CUDAToolkit_ROOT" |
| Diffusion noise | numpy's random numbers, not CUDA's, so single frames will differ a little from the SDK |
| Compared with the SDK's own output | **no**. That needs the GPU |
| Audio2Emotion | **not used**: locked behind a sign-in and licence click (HTTP 401). Feelings are set by hand per line in `lines.mjs` and go into the network's emotion input |
| UE5 plugin | not needed |

Speed: about 2 to 5 seconds of work per second of speech on 4 CPU cores.
On a GPU machine: NVIDIA card with a driver for CUDA 12.8 or newer (12.x), TensorRT 10.13 or newer (10.x), git-lfs, Python 3.8 to 3.10,
and network access to `bootstrap.packman.nvidia.com`. Build the SDK there, run the same wavs and compare its weights with `curves/`.

## How the curves reach a cartoon face

Our characters have a mouth, brows, lids and eyes, but no nose or cheeks. The talking four carry ARKit-named mouth shapes
(`jawOpen`, `mouthFunnel`, `mouthPucker`, smile / frown / stretch / upper / lower by side, shrug, press) and a tongue (`tongueUp`, `tongueOut`).
Some ARKit weights are merged (dimple into smile, roll into press) and played 1.5 to 1.6 times bigger so they read from a distance.
Brows, lids, eyes and head nod come from a small invisible mesh, `a2fDrivers`, whose weights hold those curves.
The original 52 + 16 curves stay in `curves/`, so a more detailed face can use all of them later.
