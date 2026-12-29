# ADR-0001: Lip sync is made offline with Audio2Face-3D and baked into glTF

## Status
Proposed. Yaya ordered the tool and the offline approach on Dec 29, 2026; only Yaya marks an ADR Accepted.

## Date
2026-12-29

## Decision Makers
Yaya (tool, offline use), Claude (CPU route, cartoon mapping).

## Summary
Curves from NVIDIA's network are baked as one glTF animation per line. The browser plays them on the sound's clock.

## Engine Compatibility
Web, three.js 0.187.0. Uses `GLTFLoader` morph-target animation data. Risk: low. Checked in Chromium only.

## Context
Characters only murmured. The game must stay small, run on phones and never call a server. The build computer has no NVIDIA card, and the SDK needs CUDA and TensorRT.

## Decision
1. Run NVIDIA's unchanged `network.onnx` on the CPU with ONNX Runtime.
2. Rewrite the steps around it (windows, smoothing, jaw, eyes, ARKit solve) in numpy from NVIDIA's MIT source.
3. Keep all 52 + 16 curves in `voice/curves/`. Copy them onto 18 cartoon mouth shapes, plus brows, lids, eyes and head.
4. Store them inside the characters' `.glb` files, named by line id.

## Alternatives Considered
| Option | Why not |
|---|---|
| NVIDIA's SDK as it is | cannot build or run here (no GPU). Best option once a GPU machine exists; same file format, so it can replace the curves |
| NVIDIA's cloud service | needs an account and sends the lines to a server |
| Loudness-driven mouth in the browser | cannot tell m from a; no feelings |

## Consequences
Good: no server, works offline, 0.6 MB more model data for all lines. Bad: every changed word means rerunning the pipeline; the port is not proven equal to the SDK.

## Risks
Our curves may differ from the official SDK. Watch: compare both on the same wavs when a GPU is available.

## Validation Criteria
`voice/check.py` (silence, "ma ma ma ma", three faces), and the `voices` and `talking` browser tests.

## GDD Requirements Addressed
`design/gdd/talking-faces.md`: lips follow the sound; feelings; works without a server.
