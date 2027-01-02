# Story 001: Survive weak and crashing graphics

> **Epic**: Reliability
> **Status**: In Review
> **Layer**: Foundation
> **Type**: Integration
> **Last Updated**: 2027-01-02

## Context
Yaya played on a cloud desktop: black screen on Auto, "WebGL Device Lost", the game going on unseen, no explanation, Low too slow to answer, and a subtitle left on the title screen. **ADR**: ADR-0002.

## Acceptance Criteria
- [x] Auto picks graphics the computer can draw, by name and by measuring one picture.
- [x] A crash, a black picture or a picture that never finishes stops the game and shows a recovery screen.
- [x] Restart in Safe mode returns to the same story step or the same spot.
- [x] With no graphics card at all: keys answered in under a second, real-time clock, Free run and Continue start with one click, the whole story can be finished.
- [x] Nothing of the story is left on the title screen.
- [ ] Yaya tries it on the same cloud desktop.

## Test Evidence
- `games/rekindle/tests/reliability-test.mjs` (new: auto, unknown, crash, story, menu). On the old build: no recovery screen after a crash, and the subtitle "Every floor's dark. Keep a hand on the wall." stays on the title.
- The whole story played in Safe: `Q=safe node tests/story-test.mjs 0 24`
- All 30 test runs pass on the final build, 2027-01-02
- `production/qa/evidence/recovery-screen.png`, `production/qa/evidence/safe-beside-low.jpg`

## Measured (no graphics card, 4 processor cores, 1280x720)
| | Before, Auto (Medium) | Before, Low | Now, Auto (Safe) |
|---|---|---|---|
| One picture | about 5,500 ms | about 3,600 ms | about 105 ms |
| A key press waits | 4,714 ms | not measured | up to 131 ms |

## Code review (own work, 2027-01-02)
Found and fixed: a whole face with 52 shapes cost 64 ms on the processor, now moved in the script (16 ms); the sky was drawn first and then covered, now last; the recovery screen's "same graphics" button would have been overruled by the remembered limit; the question about slow graphics could come back after every reload, now once a visit.
Also found by playing the whole story in one sitting: sprinting at the office stairs set off the hop over cars, which put Micah inside the steps, where he could not move (15 of 15 runs at the old code). Stairs no longer count as something to hop, a hop that is cut short ends on top, and a body inside something solid is lifted out. Regression test in `tests/moves-test.mjs`.
Not checked: a real weak graphics card, Safari, a real phone.
