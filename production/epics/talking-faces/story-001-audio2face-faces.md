# Story 001: Audio2Face faces for all 240 lines

> **Epic**: Talking Faces
> **Status**: In Review
> **Layer**: Core
> **Type**: Integration
> **Estimate**: L
> **Last Updated**: 2026-12-29

## Context
**GDD**: `design/gdd/talking-faces.md` | **Requirement**: `TR-faces-001` to `006`
**ADR**: ADR-0001: Faces are baked with Audio2Face-3D (2026-12-29)
**Engine**: three.js 0.187 | **Risk**: LOW

## Acceptance Criteria
- [x] Every spoken line has a face made from its own recording, as long as the sound.
- [x] The packs hold those faces, frame by frame.
- [x] Lips part as far as NVIDIA's and do not pass through each other.
- [x] Tongue and eyes move with the voice in the running game.
- [x] No model reaches players; all tracks under 2 MB.
- [x] Licences and notice in the game's folder.

## Implementation Notes
Run the network with onnxruntime; port the SDK's steps; keep raw glTF; fit `mouthClose`; add two tongue shapes at load.

## Out of Scope
- Story 002: proof against the SDK. Story 003: final voices.

## Files
- `games/rekindle/tools/a2f/` (`run.py`, `post.py`, `glb.py`, `lips.py`, `lips.mjs`, `lines.mjs`, `bake.mjs`, `README.md`)
- `games/rekindle/src/audio.js`, `games/rekindle/src/people.js`
- `games/rekindle/faces/`, `games/rekindle/assets/voice/*.bin`
- `games/rekindle/tests/a2f-test.mjs`, `games/rekindle/tests/a2f_port_test.py`, `games/rekindle/tests/film-test.mjs`
- `games/rekindle/NOTICE`, `games/rekindle/licenses/`

## QA Test Cases
- **Lips:** Given all lines, when their mouthClose is copied across unfitted, then the control check fails; when fitted, lips never cross by 3 mm in more than 1 frame in 500.
- **Solver:** Given 200 made-up problems, then no nearby point inside the limits is better.
- **In the game:** Given a close-up of someone talking, then tongue and eyes move and nothing pokes through the lips. Screenshot kept.

## Test Evidence
**Status**: [x] Written and passing
- `games/rekindle/tests/a2f-test.mjs`, `games/rekindle/tests/a2f_port_test.py`, `games/rekindle/tests/film-test.mjs`
- Picture: `production/qa/evidence/talking-faces-before-after.jpg`
- Review: `production/qa/code-review-talking-faces-2026-12-29.md`

## Completion Notes
**Run result:** OBSERVED, `production/qa/evidence/talking-faces-before-after.jpg` (Chromium, software graphics)
**Own calls, waiting for Yaya to keep or change:**
1. `cheekPuff` is kept to a twelfth (`bake.mjs`; a third until December 31, 2026).
2. The strength of the feelings: warm .45 joy, hurt .5 sadness and .2 grief, hard .5 anger, shout .7 anger and .2 fear (`run.py`).
3. NVIDIA's Claire speaks for Nadia and Posy, James for Micah, Theo and strangers, Mark for Crane and Hamid (`run.py`).

The story becomes Complete when those are answered.

## Dependencies
- Depends on: None
- Unlocks: `production/epics/talking-faces/story-002-compare-with-the-sdk.md`, `production/epics/talking-faces/story-003-final-voices.md`
