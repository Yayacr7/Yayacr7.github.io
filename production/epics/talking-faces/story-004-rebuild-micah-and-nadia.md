# Story 004: The six main faces rebuilt

> **Epic**: Talking Faces
> **Status**: In Review
> **Type**: Visual
> **Last Updated**: 2027-01-01

## Context
Yahya stopped all other work: the faces on the Audio2Face sheet did not read as people. **ADR**: ADR-0001. **GDD**: `design/gdd/talking-faces.md`. **Art bible**: sections 5 and 8.

## Acceptance Criteria
- [x] Heads stay in the scan's own shape space; warp and sculpt code removed.
- [x] Eyes, mouth, skin, brows, lashes and hair pass the list in `games/rekindle/refs/review/faces/README.md`.
- [x] Big, readable mouth shapes; Audio2Face run again for all 240 lines.
- [x] Checked in studio, day and night light and in real scenes.
- [x] Round 2 (Yahya's notes, 2027-01-01): rugged Micah, adult Nadia, light and eyes that hold up in scenes, clean collar, close-up hair for all.
- [x] Crane, Posy, Hamid and Theo rebuilt the same way.
- [ ] Yahya approves the faces.

## Test Evidence
- `games/rekindle/tests/face-test.mjs` and `light-test.mjs` (new; the second fails without its fix), `model-test`, `a2f-test`, `film-test`, `closeup-test`, `motion-test` and the full story: all pass, 2026-12-31
- `games/rekindle/refs/review/faces/`, `production/qa/evidence/faces-rebuilt-in-scenes.jpg`

## Code review (own work, 2026-12-31)
Found and fixed: sky mirrored in nostrils, mouths and irises; shoulder joints 24% of his height apart (now 19%); lips crossing by 6.9 mm once speech was made bigger; ballooning cheeks; back lamps shining through the head onto the upper lip; a lamp glint between closed lips; a run that lost all its work when memory ran out (now one pack at a time).

## Code review, round 2 (own work, 2027-01-01)
Found and fixed: a broad lamp glare on the eyeball that hid the iris; the blackout's grey-and-blue filter at 40% on faces; a light shadow model of the hair printing a wide streak on Theo's forehead; single dark points that looked like nicks in Crane's lip; dents in the chest along a shirt's edge; folds worked out from the printed pattern that made white collars look like foil; an apron strap floating behind Hamid's neck.
Evidence: `games/rekindle/tests/eyes-test.mjs` (new; fails on the build Yahya turned down: Micah's iris measured -.07 and -.12 warmth in night scenes, now .39 and .26), `tests/ui-test.mjs ipad` (new), all 24 runs, `production/qa/evidence/faces-all-six-in-scenes.jpg`.
