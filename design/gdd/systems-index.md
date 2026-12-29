# Systems Index: Rekindle

> **Source Concept**: `design/gdd/game-concept.md`. Written from the code on Dec 29, 2026, so "Implemented" means it exists and
> its tests pass here, not that players have approved it. Only system 8 has a full design document so far.

## Systems Enumeration
| # | System Name | Category | Priority | Status | Design Doc | Depends On |
|---|---|---|---|---|---|---|
| 1 | World memory (surges relight the city) | Core | MVP | Implemented | none yet; `src/memory.js` | none |
| 2 | Movement and flight | Core | MVP | Implemented | none yet; `src/rules.js`, `src/player.js` | 1, 3 |
| 3 | Collision and loose things | Core | MVP | Implemented | none yet; `src/physics.js` | none |
| 4 | Hunter: senses, plan, fight | Gameplay | MVP | Implemented | none yet; `src/hunter.js` | 1, 2, 3 |
| 5 | Street life and rescues | Gameplay | Full Vision | Implemented | none yet; `src/crowd.js`, `src/rescue.js` | 1, 3 |
| 6 | Story, choices, exposure | Narrative | MVP | Implemented | `games/rekindle/story/tale.ink` | 4 |
| 7 | Cutscenes | Narrative | MVP | Implemented | `design/cinematics.md` is the studio's camera guide; shot list in `story.json` | 8, 9 |
| 8 | Talking faces | Narrative | MVP | Implemented | [talking-faces.md](talking-faces.md) | 9 |
| 9 | Voices and sound | Audio | MVP | Implemented, voices are stand-ins | none yet; `src/audio.js` | none |
| 10 | Body motion | Gameplay | MVP | Implemented | `games/rekindle/mocap/SOURCES.md` | none |
| 11 | Screens, saving, settings | UI | MVP | Implemented | none yet; `src/ui.js` | none |

## Recommended Design Order
Write a system's document before the next real change to it, not all at once: 4 (Hunter) first, because its numbers are guesses
until people play, then 2 (feet still slide), then 9 (when actors are chosen).

## High-Risk Systems
| System | Risk | What would settle it |
|---|---|---|
| All drawing | Frame rate never measured on a graphics card | One play on a real computer, with the reading from Settings |
| 4 Hunter | Fair for the tests' stand-in player, unknown for people | Three people playing chapter 2 |
| 9 Voices | Yaya dislikes voices that sound like AI | Actors, or better voices once a price is agreed |

## Progress Tracker
| Metric | Count |
|---|---|
| Systems identified | 11 |
| Full design documents | 1 |
| Approved by Yaya | 0 |
