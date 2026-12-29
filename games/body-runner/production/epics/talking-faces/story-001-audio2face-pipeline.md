# Story 001: Audio2Face pipeline

> **Epic**: Talking faces
> **Status**: Complete
> **Layer**: Presentation
> **Type**: Integration
> **Estimate**: L
> **Last Updated**: 2026-12-29

## Context
**GDD**: `design/gdd/talking-faces.md` · **ADR**: 0001 (Proposed; ordered by Yaya) · **Engine**: Web, three.js 0.187.0 · **Risk**: MEDIUM

## Acceptance Criteria
- [x] Each line goes in as sound and comes out as 52 ARKit + 16 tongue curves, jaw and eyes: 155 files in `voice/curves/`
- [x] The curves are baked into the character glTF files: 155 animations (`logic-test`, `voices`)
- [x] Silence keeps the lips still; "ma ma ma ma" opens the mouth 4 times (`voice/check.py`)
- [x] Lips and sound are within a tenth of a second, and lips match their own line better than another line (`voices`)
- [x] The mouth moves in the live game on the sound's clock (`talking`)
- [x] Voices can be switched off; skipping, pausing and leaving stop them (`voices`, `talking`)
- [x] Licences and NOTICE added; no NVIDIA model file in the repository
- [x] What could not run is written down (`voice/README.md`)

## Out of Scope
Story 002 (NVIDIA's own SDK on a GPU). Story 003 (recorded voices).

## Files
`voice/`, `art/lib.py`, `src/engine/{actor,audio,lineid}.js`, `src/cinema/director.js`, `src/main.js`, `tests/`

## Code review (Dec 29, 2026, done by Claude, not by a second person)
| Finding | Result |
|---|---|
| If the browser holds sound back, the sound clock stops and the face freezes mid-word | **Fixed**: falls back to the game clock. Test seen failing first |
| The jaw was closed too much on open vowels (mouthClose taken off twice) | **Fixed**: checked against NVIDIA's own mesh |
| Brows left the top of Bit's head on a scream | **Fixed**: capped |
| About 30 MB of decoded sound stays in memory (the 68 main lines, estimate) | Accepted for one chapter. Unload per chapter before Chapter 3 |
| Lines in `lines.mjs` repeat the words in the scene files | Accepted: `logic-test` fails if they differ |

## Completion Notes
Deviation: the SDK did not run (no GPU). NVIDIA's network ran on the CPU with a rewritten wrapper. Equality with the SDK is not proven: story 002.
Not checked: real phones, Safari, real listeners.
