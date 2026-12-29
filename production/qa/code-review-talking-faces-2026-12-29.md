# Code review: talking faces (story 001)

**Date:** 2026-12-29 | **Reviewer:** Claude, who also wrote the code. Nobody else has reviewed it.
**Files:** `tools/a2f/*`, `src/audio.js`, `src/people.js`, `tests/a2f-test.mjs`, `tests/a2f_port_test.py`, `tests/film-test.mjs`

## Found and fixed
| # | Problem | How it was found | Fix |
|---|---|---|---|
| 1 | The tongue never moved: its two shapes were added after the mesh was already built. The numbers that drive it did change, so a weaker test would have passed. | `film-test.mjs` measures the shape itself | shapes are added first |
| 2 | On some faces the tongue shapes would have moved a few lip and gum points | counting which points move | only mouth points, and only past 1.5 mm; tested |
| 3 | Cheeks looked swollen | close-ups in the running game, old beside new | a third of `cheekPuff` |
| 4 | Lips crossed on some closed sounds | `a2f-test.mjs` | `mouthClose` fitted to each speaker, pressed lips capped at 1.5 mm |
| 5 | Eyes sat a few degrees off where the scene points them | `a2f-test.mjs` | only the movement around their usual resting point is kept |

## Checked, no problem
- **Teeth:** a grey block in the corner of Micah's mouth looked like a fault. Drawn on its own, the mouth is sound: it is the row of lower side teeth seen edge-on.
- **Timing:** over all 240 lines, the lips follow the loudness of the sound best about 30 ms ahead of it. People also open the mouth slightly before the sound.

## Suggestions, not required
- Compare with NVIDIA's SDK on a graphics card (story 002).
- `cheekPuff`, the strength of the feelings and which NVIDIA face speaks for whom are choices. A person should look at them.

### Verdict: APPROVED WITH SUGGESTIONS
