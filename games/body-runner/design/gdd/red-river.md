# The Red River (Chapter 1)

> Status: built. Written from `src/game/sim.js` and `level1.js`; if they disagree, the code is what ships and this page must be fixed.

## Summary
Ride the blood, surge on the heartbeat, carry oxygen that keeps slipping away, feed 22 hungry cells.

## Overview
A fixed 60-step simulation with no graphics. The vessel is 2,960 units long; the run ends at 2,900 and the middle scene starts at 1,305.

## Player Fantasy
"I am fast, I am helping, and I am still not made for this."

## Detailed Design
- Forward motion is automatic. The player steers anywhere in a round vessel.
- Surge near a beat: full ride and a longer chain. Off the beat: a small push, and the chain is lost.
- Carry up to 6 oxygen. Each leaves by itself. Tucked in behind a red cell it lasts longer.
- Passing a hungry cell with oxygen feeds it, using the piece closest to slipping.
- Plaque, white cells and bacteria cost oxygen and speed. Nobody dies. A surge above 9 bonks bacteria away.
- Valves open for the first 62% of each beat.

## Formulas
| Rule | Value |
|---|---|
| Speed wanted | (stretch speed + surge + draft × 4) × 0.4 if just hit |
| Stretch speed / beat | 15, 17, 19, 20, 15 / 1.05, 1.00, 0.92, 0.86, 0.92 s |
| Good beat | within 0.17 s (× 1.4 on easy); perfect within 0.085 s |
| Surge | 15 + min(6, chain × 0.8) + 2 if perfect; off the beat at least 5 |
| Oxygen life | 9 s; easy 13.5 s; in a draft 16 s |
| Hit | lose 2 oxygen (1 to bacteria), 0.55 s slow, 1.6 s safe |
| Stars | 95% fed = 3, 60% = 2, 25% = 1 |

## Edge Cases
No oxygen beside a hungry cell: it asks, and is not failed. Closed valve: the player waits, never more than 1.2 s (tested). Storage blocked: play still works. Paused or hidden tab: the simulation stops.

## Dependencies
Body path, heartbeat clock, cutscene director (middle scene), voices (the end scene names the cells that were fed).

## Tuning Knobs
`TUNE` in `sim.js`; `STRETCHES`, `RADIUS` and the lists in `level1.js`.

## Visual/Audio
A pressure wave down the walls on every beat. The heartbeat sound is the clock. Fed cells turn from dusk blue to honey gold.

## Game Feel
Steering answers in the same step. A surge widens the view and lays a trail. A hit squashes Bit; no long loss of control.

## UI Requirements
Beat ring, oxygen count, fed count, pause. All on screen on phones both ways.

## Cross-References
`DESIGN.md` sections 2 and 3; `talking-faces.md`.

## Acceptance Criteria
- [x] A good simulated player earns 3 stars and an idle one 0 (`logic-test`)
- [x] A clumsy simulated player still feeds some, and easy mode helps (`logic-test`)
- [x] Nobody gets stuck at a gate or leaves the vessel (`logic-test`)
- [x] Playable by keyboard, mouse and touch (`browser-test`)
- [ ] Real people understand the beat without help: **not tested**
- [ ] 60 frames a second on a real laptop and phone: **not measured**

## Open Questions
Is the oxygen leak sad-funny or just annoying? Only players can say.
