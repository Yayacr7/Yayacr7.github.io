# Sprint 1 — 2026-12-29 to 2027-01-12

## Sprint Goal
People in Rekindle talk with faces made from their voices, and the first real player has tried the game.

## Goal Prerequisites
| Needed to show the goal | Status |
|---|---|
| Private play link | Ready |
| A real computer or phone to play on | Yaya |

## Capacity
Work is done in Claude sessions, not days, so no days are guessed. Yaya's part is playing and deciding.

## Tasks

### Must Have (Critical Path)
| ID | Task | Owner | Dependencies | Acceptance Criteria |
|---|---|---|---|---|
| 1-1 | Audio2Face faces for all 240 lines | Claude | none | story 001 |
| 1-2 | Play chapters 1 and 2 on a real device and say what looked worst | Yaya | none | device, smooth or not, worst thing |

### Should Have
| ID | Task | Owner | Dependencies | Acceptance Criteria |
|---|---|---|---|---|
| 1-3 | Compare with NVIDIA's SDK | Claude, on a card Yaya arranges | 1-1 | story 002 |
| 1-4 | Hunter design document, from the code | Claude | 1-2 | `/design-system hunter`, numbers marked as guesses until played |

### Nice to Have
| ID | Task | Owner | Dependencies | Acceptance Criteria |
|---|---|---|---|---|
| 1-5 | Final voices | Yaya decides | 1-1 | story 003 |

## Carryover from Previous Sprint
None: this is the first.

## Risks
| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| Too slow on a real computer | Unknown | High | Low setting; the game shows its own frame rate |
| No graphics card found | Medium | Medium | The port works without one; only the proof waits |

## Definition of Done for this Sprint
- [ ] 1-1 and 1-2 done
- [ ] All tests pass
- [ ] Known problems written down, not hidden
