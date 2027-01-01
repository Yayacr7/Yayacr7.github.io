# Art Bible: Rekindle

> **Status**: written from the approved direction (Yahya, Dec 27 to 29, 2026) and the game as built. Sections are short on purpose.
> The fuller design notes are in `unreal/rekindle/PLAN.md`.

## 1. Visual Identity Statement
**The world is real, his power is drawn.** When in doubt, make it real, and leave the ink to the moment of the surge.

## 2. Mood & Atmosphere
| State | Feeling | Light |
|---|---|---|
| Blackout | muted, watchful, never pitch black | cold sky, torches, candles, headlights |
| Surge peak | a shout | hard rim light, halftone wave, burst, half a second |
| Remembered street | relief | warm lamps, wet asphalt, deep contact shadows |
| Hunter close | wrong | one harsh colour of his own, scratchier ink |
| Island from the air | freedom | low golden sun, haze that swallows the far shore |
| Close-ups | private | one key, one rim, soft background, no ink on skin |

## 3. Shape Language
- **City:** straight, tall, stacked. Setbacks, cornices, fire escapes, water towers.
- **Micah:** a V: wide shoulders, narrow waist, panels that follow muscle, one long soft shape (the cape).
- **Crane:** upright and closed: long coat, no loose edges.
- **Power:** slabs, slants and dots. Never circles of glowing magic.

## 4. Color System
| Role | Colour |
|---|---|
| Warm: memory, goal, safe | `#ffb45e` |
| Cool: help, energy | `#7fd3ff` |
| Danger, Hunter's alarm | `#ff4d5e` |
| Ink | `#07080c` |
| Paper | `#f2ead8` |
| Micah: plum, gunmetal, icy cyan | `#3A2A48`, `#23252A`, `#86C4CC` |
| Cape outside, lining | `#34263F`, `#5E6166` |

Danger is never shown by colour alone: it also has a word, a sound or a shape. Micah is never blue, red and yellow.

## 5. Character Design Direction
- Real proportions, pores, uneven skin colour, separate wet eyes, brows and lashes as hair.
- **Real clothes:** weave, seams, folds, thickness at every edge. Nothing painted on.
- A face must hold in a close-up that fills the screen, and stay readable at ten metres.
- Micah matches `games/rekindle/refs/micah/micah_plum_main_look.jpg`. Everyone else is an original person, nobody's likeness.
- Heads stay in the scan's own shape space: no sculpting or warping on top. Nothing in a face glows. Brows and lashes are hairs.
- In a close-up a face keeps its own colours: key, softer fill from the other side, rim. Pale skin takes less key light, deep skin more. Irises keep their colour in any light.
- A face passes only on its sheet (`games/rekindle/refs/review/faces/`): neutral, smile, talking, close-up, day and night, and in a real scene.
- Mouths move from the voice (`design/gdd/talking-faces.md`).

## 6. Environment Design Language
- New York in layout and habit, with no named skyscraper, real brand or transit logo. All signs are made up.
- Dirt where water runs, wear where hands and tyres go. No wall repeats side by side.
- Rooms tell who lives there before anyone speaks.

## 7. UI/HUD Visual Direction
- Anton for titles, Barlow Condensed for everything else. Slanted slabs of ink and paper.
- The display fades when nothing is happening. Subtitles never leave the safe edge.
- Settings for comic style, flashes, text and motion; at most 3 flashes a second.

## 8. Asset Standards
| Asset | Most triangles | Texture |
|---|---|---|
| Micah: body, face, hair, cape | 45,000 / 25,000 / 30,000 / 6,000 | 2048 skin, 2048 wear, half size on Low |
| Close-up hair for all six, drawn only when the camera is near | 75,000 | shares the skin sheet |
| Nadia, Crane, Posy, Hamid, Theo: body, face, hair | 45,000 / 25,600 / 30,000 | 2048 skin, 2048 wear, half size on Low |
| Micah: far versions | 18,000 / 8,000 / 13,000 / 2,500 | shared |
| Micah: close-up set | over twice the body, used within about 3 m | shared |
| Micah: everything he downloads | 4.5 MB | |
| Face tracks, all scenes | 2 MB | |

- Built in Blender 5.3.1 with scripts, kept in `unreal/rekindle/Tools/Blender`; packed by `games/rekindle/tools/pack.mjs`.
- 25 body joints and 52 ARKit names never change.
- Every asset has a source and a licence that allows a commercial game, written in `CREDITS.txt`, `NOTICE` or `mocap/SOURCES.md`.
- Nothing ships unseen: Blender render beside the reference, then a screenshot of the running game.

## 9. Reference Direction
| Take | Leave |
|---|---|
| Printed-comic technique: halftone, stepped frames, colour offset | any film's characters, lettering, shots |
| Big-studio superhero games as a bar for light and camera | their hero, suits, story, screenshots in this public repo |
| Night photographs of New York streets | logos, landmarks by name |
