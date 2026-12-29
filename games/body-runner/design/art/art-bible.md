# Art Bible: Body Runner

> Written from the finished slice and `DESIGN.md` section 4. New art must match this page. Status: draft for Yaya's OK.

## 1. Visual Identity Statement
**A lantern made of living glass.** The body is warm, wet and enormous; Bit is the one cool, pale thing in it.
Three tests for any new picture: Can you find Bit in half a second? Does light come *through* something? Is something bigger than the screen?

## 2. Mood & Atmosphere
| Place | Feeling | Light |
|---|---|---|
| Marrow (opening) | cathedral, home | honey and violet, slow |
| Red River | rush hour, lantern | one warm source ahead, glowing fog |
| Single File (capillary) | close, quiet | pink walls against the camera |
| The Breach (Chapter 2) | storm at the edge of the world | cold daylight through a torn wall, amber platelets against it |
| The Hollow | wrong, silent | cold, no warm light at all |

## 3. Shape Language
Friends are round with one simple silhouette readable at 40 px: Bit a drop with a hook, Ferra a dish, Gran a hill, Dot a star.
Dangers are sticky or spiky but never gory. **Only the Hollow has straight edges.**

## 4. Color System
| Use | Colour |
|---|---|
| Body | crimson, wine, warm gold |
| Bit, and nothing else | pearl mint |
| Oxygen | ice blue to white |
| Hungry cell / fed cell | dusk blue / honey gold (also dim / bright, so colour is never the only sign) |
| Stem and white cells | violet, milk |
| Platelets | amber |

## 5. Character Design Direction
- Two big glossy eyes, lids, brows, one mouth. No nose, no teeth.
- The nucleus is a heart light: brighter with joy, dimmer with doubt.
- **Talking faces:** the 16 ARKit-named shapes and 2 tongue shapes made by `Face.mouth(talk=True)` in `art/lib.py`. Lips must close on m, b and p. The feeling
  (smile, frown) stays under the speech. The mouth never leaves the face surface and the tongue never pokes through a closed lip.
- Movement: squash and stretch, and always one small idle motion.

## 6. Environment Design Language
Sculpted wall modules bent along a path. Three depths in every view: something near the lens, the road, a glowing far end. Fog is lit plasma, never grey.

## 7. UI/HUD Visual Direction
Bricolage Grotesque on soft dark glass. HUD stays at the edges. The heartbeat ring is the only moving part. Subtitles always on, with the speaker's name in their colour.

## 8. Asset Standards
| | Limit |
|---|---|
| Speaking character | 20,000 triangles for the body, about 8,000 for face, eyes and mouth; 750 KB glTF with all its lines |
| Crowd cell | 3 detail levels, 100 KB |
| Whole model folder | 7 MB for the slice (now 6.2 MB) |
| Baked maps | normal, occlusion, thickness; WebP |
| Names | lowercase file per asset; `body`, `eye`, `skin`, `mouthIn`, `mouthLip`, `a2fDrivers` meshes |
| Gate | Blender Cycles picture beside the game (`tests/tools/compare.cjs`), and for a face `tests/tools/face.cjs WHO shapes` |

## 9. Reference Direction
Electron-microscope photographs, sea glass, backlit fruit, blown-glass lamps. Take the light, not the picture. Do not copy any film's or game's cell characters.
