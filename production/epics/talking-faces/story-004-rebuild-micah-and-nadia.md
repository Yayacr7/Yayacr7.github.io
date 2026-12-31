# Story 004: Micah's and Nadia's faces rebuilt

> **Epic**: Talking Faces
> **Status**: In Review
> **Type**: Visual
> **Last Updated**: 2026-12-31

## Context
Yahya stopped all other work: the faces on the Audio2Face sheet did not read as people. **ADR**: ADR-0001. **GDD**: `design/gdd/talking-faces.md`. **Art bible**: sections 5 and 8.

## Acceptance Criteria
- [x] Heads stay in the scan's own shape space; warp and sculpt code removed.
- [x] Eyes, mouth, skin, brows, lashes and hair pass the list in `games/rekindle/refs/review/faces/README.md`.
- [x] Big, readable mouth shapes; Audio2Face run again for all 240 lines.
- [x] Checked in studio, day and night light and in real scenes.
- [ ] Yahya approves both faces.

## Test Evidence
- `games/rekindle/tests/face-test.mjs` (new), `model-test`, `a2f-test`, `film-test`, `closeup-test`, `motion-test` and the full story: all pass, 2026-12-31
- `games/rekindle/refs/review/faces/`, `production/qa/evidence/faces-rebuilt-in-scenes.jpg`

## Code review (own work, 2026-12-31)
Found and fixed: sky mirrored in nostrils, mouths and irises; shoulder joints 24% of his height apart (now 19%); lips crossing by 6.9 mm once speech was made bigger; ballooning cheeks; a run that lost all its work when memory ran out (now one pack at a time).
Known: `skin.js` treats Micah and Nadia (`LEADS`) and the rest differently until the others are rebuilt.
