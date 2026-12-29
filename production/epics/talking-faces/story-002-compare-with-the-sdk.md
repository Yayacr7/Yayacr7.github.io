# Story 002: Compare with NVIDIA's SDK

> **Epic**: Talking Faces
> **Status**: Blocked — BLOCKED: needs a computer with an NVIDIA graphics card
> **Layer**: Core
> **Type**: Integration
> **Estimate**: S once the card is there

## Context
**GDD**: `design/gdd/talking-faces.md` | **Requirement**: `TR-faces-007` | **ADR**: ADR-0001 (2026-12-29)
**Engine**: outside the game: CUDA 12.8 or 12.9, TensorRT 10.13 or later but below 11 | **Risk**: MEDIUM

## Acceptance Criteria
- [ ] The SDK builds at `1ca0f02` and its sample runs.
- [ ] The same 16 kHz sound (three lines, one per NVIDIA face) goes through the SDK and through `run.py`.
- [ ] The difference is written down for every shape, with the largest and the average.
- [ ] If any shape differs by more than .1 on average, find out why and fix `post.py`, or bake with the SDK's own output.

## Implementation Notes
Steps in `games/rekindle/tools/a2f/README.md`. Noise will differ: also run `run.py` with three seeds to see how much noise alone moves the face.

## Out of Scope
Audio2Emotion: a person must accept its separate licence.

## QA Test Cases
- Given the same sound, when both have run, then the per-shape table is in `production/qa/evidence/`.

## Dependencies
- Depends on: `production/epics/talking-faces/story-001-audio2face-faces.md`
- Unlocks: None
