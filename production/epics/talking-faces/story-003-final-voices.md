# Story 003: Final voices

> **Epic**: Talking Faces
> **Status**: Blocked — BLOCKED: needs the right ElevenLabs key for the samples, then Yahya picks by ear
> **Layer**: Core
> **Type**: Config/Data
> **Estimate**: M

## Context
**GDD**: `design/gdd/talking-faces.md` | **Requirement**: `TR-faces-001` | **ADR**: ADR-0001 (2026-12-29) | **Asset**: ASSET-004

## Acceptance Criteria
- [ ] All 240 lines recorded, with permission in writing to use them in a commercial game.
- [ ] Faces made again from the recordings; `tests/a2f-test.mjs` and `tests/film-test.mjs` pass.
- [ ] Yaya has listened and approved.

## Plan (Yahya, 2027-01-01)
ElevenLabs. 3 library voices for each of 7 parts, the same 3 lines each, before anything else is recorded. Ready: `games/rekindle/tools/voices/cast.json` (briefs and lines), `audition.mjs` (`check`, `find`, `render`, `sheet`), `tests/voices-test.mjs`. Plan tier and sources: `games/rekindle/refs/review/voices/README.md`. The full 240 lines wait for his choice.

## Dependencies
- Depends on: `production/epics/talking-faces/story-001-audio2face-faces.md`
- Unlocks: None
