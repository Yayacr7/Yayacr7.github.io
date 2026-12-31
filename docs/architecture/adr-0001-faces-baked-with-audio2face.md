# ADR-0001: Faces are baked with Audio2Face-3D, not made while playing

## Status
Accepted (ordered by Yahya, Dec 29, 2026)

## Date
2026-12-29

## Last Verified
2026-12-29

## Decision Makers
Yahya (use Audio2Face-3D, offline, in the pipeline). The rest was decided while building and is written here for review.

## Summary
NVIDIA's network turns each recorded line into a face once, on our computer. The game downloads small tracks and no model.

## Engine Compatibility
| Field | Value |
|---|---|
| Engine | Web, three.js 0.187 |
| Domain | Animation, audio |
| Knowledge Risk | LOW: morph targets and byte arrays |
| Post-cutoff APIs | None in the game. Audio2Face-3D v3.0 and its SDK were read from source, not memory |
| Verification Required | Compare with NVIDIA's SDK on an NVIDIA card |

## ADR Dependencies
| Field | Value |
|---|---|
| Depends On | None |
| Enables | None |
| Blocks | None |

## Context
- **Problem:** lips came from a small browser model (callable-lipsync). It gave no tongue, and its eye values were never used.
- **Constraints:** a browser game; no NVIDIA card on the build computer; the SDK needs CUDA and TensorRT; the network is 725 MB.
- **Requirements:** TR-faces-001 to 007.

## Decision
1. Run NVIDIA's own `network.onnx` with onnxruntime, on the processor or a card, whichever is there.
2. Port what the SDK does around it to numpy (`tools/a2f/post.py`), and say plainly that it is a port.
3. Keep the untouched result as glTF (`faces/`); bake a fitted copy into the game's packs.
4. Solve `mouthClose` again for each speaker's lips and keep a twelfth of `cheekPuff` (a third until December 31, 2026); carry the rest across as it is.

### Implementation Guidelines
- Never commit the model. Never edit a `.glb` or `.bin` by hand: change the tool and run it again.
- `run.py` must level the sound exactly as `voice.mjs` does, or face and voice drift apart.
- The solver must pass `tests/a2f_port_test.py`.

## Alternatives Considered
| Alternative | Good | Why not |
|---|---|---|
| Wait for a graphics card and use the SDK | NVIDIA's exact output | Nothing to show until then. Still planned as a check |
| Keep callable-lipsync | already worked | No tongue; it still makes the head nods |
| Run a model in the player's browser | new lines without baking | A large download, and slow on phones |
| The Unreal plugin | official | Our game is a browser build |

## Consequences
- **Good:** tongue, eyes and jaw; any new recording gets a face with a few commands; nothing heavy for players.
- **Bad:** two steps when a line changes; our port must be kept in step with NVIDIA's code by hand.
- **Neutral:** glTF copies add to the repository, not to the download.

## Risks
| Risk | Answer |
|---|---|
| The port differs from the SDK | Known answers tested; story 002 compares them on a card |
| Licence terms change | Model and SDK versions are pinned; texts are in `licenses/` |

## GDD Requirements Addressed
| GDD | Requirement | How |
|---|---|---|
| `design/gdd/talking-faces.md` | TR-faces-001, 002, 005 | baked tracks, tested frame by frame |
| | TR-faces-003 | `closeFor` |
| | TR-faces-004 | two tongue shapes, darts added to the gaze |
| | TR-faces-006 | `NOTICE`, `licenses/` |
| | TR-faces-007 | open: needs an NVIDIA card |

## Migration Plan
Packs without the new header fields still play as before. **Rollback:** run `node tools/voice.mjs FOLDER`, which writes the old faces.

## Validation Criteria
`node tests/a2f-test.mjs`, `node tests/film-test.mjs`, and close-up screenshots of someone talking.
