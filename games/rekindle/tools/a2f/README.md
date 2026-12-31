# Talking faces from NVIDIA Audio2Face-3D

Speech goes in; 52 ARKit shapes, 16 tongue shapes, the turn of the jaw and both eyes come out, 30 times a second.
It runs once, beforehand. Players download only the result.

## Make the faces again

1. **Model:** put the files of [nvidia/Audio2Face-3D-v3.0](https://huggingface.co/nvidia/Audio2Face-3D-v3.0) in a folder (about 730 MB, no sign-in needed). Never commit them.
2. **Python:** `pip install numpy scipy onnxruntime` (on an NVIDIA card, `onnxruntime-gpu`).
3. **Sound:** a folder of `<pack>_<key>.f32`, 24 kHz mono. `node tools/a2f/lines.mjs > LINES.json` lists every pack, key and line.
4. `node tools/voice.mjs VOICE` packs the sound and works out the small nods of the head (Audio2Face gives none).
5. `python tools/a2f/run.py MODEL VOICE LINES.json faces` writes one glTF file a scene, an animation for each line.
6. `node tools/a2f/bake.mjs` fits those faces to ours and puts them in `assets/voice/*.bin`.
7. `node tests/a2f-test.mjs` and `node tests/film-test.mjs`.

For one new recording: save it over the old `.f32`, then run steps 4 to 7 with the pack name as the last argument of each tool.
`python tools/a2f/lips.py MODEL > faces/lips.json` is only needed if the model changes.

## What is NVIDIA's and what is ours

| Step | Whose |
|---|---|
| The neural network (`network.onnx`), its three faces and their settings | NVIDIA's, unchanged |
| Cutting the sound into windows, smoothing, solving for shapes, jaw, eyes (`post.py`) | Our numpy port of NVIDIA's MIT-licensed SDK code |
| Which of the three faces and which feeling each person gets (`run.py`) | Ours |
| Fitting `mouthClose` to our lips, a twelfth of `cheekPuff`, easing lips that would cross, 16 tongue shapes down to 2 (`bake.mjs`, `lips.mjs`) | Ours |

**The SDK itself has not been run.** It needs an NVIDIA graphics card. Known differences: the SDK draws its random noise with
CUDA's generator, ours is numpy's with a fixed seed; the network runs in 32-bit on the processor rather than through TensorRT.
How far that moves the result has not been measured, because there was no card to compare on.

Why `mouthClose` is solved again: in NVIDIA's faces that shape hardly changes how far the lips part, in ours it closes them by
38 mm. Copied across, it pushed the lower lip 8 mm through the upper one on m, b and p. `closeFor` picks the value that
leaves our lips as far apart as theirs, for each speaker. `cheekPuff` is kept to a twelfth (.08; it was a third until the new heads, whose cheeks fill sooner): their solver uses it to cancel the way their
other shapes hollow the cheeks, ours do not hollow them, and the faces looked swollen. Chosen by eye. `ease` lowers rolled, pressed and pursed lips by one share when together they would push the lips more than 2.5 mm into each other.

`BIG` in `run.py` moves the lower face 1.2 times as far as NVIDIA's default, with their own `lower_face_strength` setting, so speech reads at film distance.

Memory: about 6 GB. Run it a pack at a time (last argument) and a stop costs one pack, not the lot.

## On a computer with an NVIDIA card

`run.py` uses the card by itself once `onnxruntime-gpu` is installed. To run NVIDIA's own SDK and compare:

- **Needs** (from its README): CUDA 12.8 or 12.9, TensorRT 10.13 or later but below 11, 8 GB of memory, 4 GB on the card, and on
  Windows Visual Studio 2022. NVIDIA lists T4, L4, A10, A40, A100, L40S and RTX 3080, 3090, 4080, 4090 and 5090 as tested for v3.0.
- **Build:** clone the SDK at `1ca0f02`, `./fetch_deps.sh release`, `export TENSORRT_ROOT_DIR=...`, `./build.sh all release`,
  `./download_models.sh`, `./gen_testdata.sh`, `./run_sample.sh ./_build/release/audio2face-sdk/bin/sample-a2f-executor`.
- `download_models` also asks for the Audio2Emotion models. Those need a person to accept NVIDIA's separate licence on Hugging Face. We do not use them:
  the feeling of each line comes from the script (`MOODS` in `run.py`).

Licences: `NOTICE`, `licenses/`.
