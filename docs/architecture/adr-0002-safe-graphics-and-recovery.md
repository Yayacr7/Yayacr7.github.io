# ADR-0002: A Safe picture, and a way back when the graphics die

## Status
Accepted (ordered by Yaya, Jan 1, 2027: "reliability must come before improving graphics")

## Date
2027-01-01

## Last Verified
2027-01-02

## Decision Makers
Yaya (find the crash, explain it, offer a safer mode). The rest was decided while building and is written here for review.

## Summary
Auto measures the computer instead of guessing. A fourth setting, Safe, runs with no graphics card. A dead picture stops the game, says so, and starts again at the same place.

## Engine Compatibility
| Field | Value |
|---|---|
| Engine | Web, three.js 0.187 (`three/webgpu`, WebGL 2 path) |
| Domain | Rendering |
| Knowledge Risk | MEDIUM: three's device-lost code was read from source, not memory |
| Post-cutoff APIs | `renderer.onDeviceLost`, `renderer._isDeviceLost` |
| Verification Required | A real weak graphics card, Safari, a real phone |

## ADR Dependencies
| Field | Value |
|---|---|
| Depends On | None |
| Enables | Better graphics later, without risking this |
| Blocks | None |

## Context
- Auto chose Medium on every computer. With no graphics card (cloud desktops, blocked drivers) one picture took about 5.5 seconds and a key 4.7 seconds. Chrome's watchdog stops graphics that hang, which fits the report ("WebGL Device Lost"); that exact stop was not reproduced here, the 5.5 seconds were.
- When the graphics stop, three.js skips every draw without an error, so the rules, the sound and the objective went on behind a black screen.
- Fewer pixels could not fix it: nearly all the time went into what each pixel does.

## Decision
1. **Choose** (`src/guard.js`): the name of the graphics card picks Safe, Low or Medium. Before the menu opens, Auto also times a real picture and steps down if it takes over 350 ms.
2. **Safe** (`src/lite.js`, models from `tools/lite.mjs`): light models, one texture and one sum of lamps for each point, no shadows, one pass after. Same story, same rules, same controls.
3. **Keep up**: no new picture is asked for until the last is done, and time in between is played in small steps, so a slow computer still answers keys and never runs in slow motion.
4. **Notice**: the lost-device event, a picture that is exactly black twice, or one that takes over 12 seconds.
5. **Recover**: everything stops, a plain screen explains, and Restart in Safe mode returns to the same step or spot. Auto stays in Safe on that device until the player picks graphics again in Settings.

## Alternatives
- *Only lower the resolution*: tried and measured, still seconds a picture.
- *Rebuild the graphics in the same page after a loss*: every texture, target and compiled shader would have to be made again; a reload does the same and is certain.
- *Another engine*: the cost is in our own shaders, so it would not help.

## Consequences
- A second, small set of materials has to follow changes in the big one. `tests/reliability-test.mjs` and the story test in Safe (`Q=safe`) watch over it.
- New city or people: run `node tools/lite.mjs` again. `tests/model-test.mjs` fails if it was forgotten for a new piece.
- Safe has no shadows, no wet street, no blur, and squarer buildings.
