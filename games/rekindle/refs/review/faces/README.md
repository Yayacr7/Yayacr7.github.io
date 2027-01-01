# Face review, round 2: January 1, 2027

**Status: waiting for Yahya.** Round 1 (December 31, 2026) was not approved. This round answers each of his notes.

Made with `node tools/faces.mjs`. Every face is the game's own model, materials and lights, not a Blender render and not retouched. `in-real-scenes.jpg` is ten untouched frames from the cutscenes (High quality).

| Yahya's note | What changed | How it was checked |
|---|---|---|
| Micah too young and soft | leaner face and cheeks, heavier straight brows set lower, narrowed eyes, jaw back to the picture's width, stubble you can see from across a room | `micah.jpg`, next to the approved picture |
| Hair choppy | 150 longer locks that wave together, swept up and back, a few loose strands on the forehead, more flyaways | `micah.jpg` |
| Waxy and flat in scenes | the night's blue light steps back in close-ups; a key, a fill from the other side and a rim light, each face metered by its own skin | `in-real-scenes.jpg` |
| Grey eyes in blue scenes | a wide lamp glare on the eyeball is gone and faces keep their own colour in the blackout | `tests/eyes-test.mjs` reads the iris out of real frames; the build he turned down fails it |
| Nadia doll-like | longer, more uneven face, smaller eyes, thinner and softer brows, more strands in the bun and at the edges | `nadia.jpg` |
| Ragged shadow at her shirt | the skin under the shirt steps back on a slope, and the shade on the neck is smooth | `nadia.jpg`, scenes |
| Hair reads as cards | every main character has a close-up set with 53,000 to 74,000 triangles of hair, drawn only when the camera is near | `tests/eyes-test.mjs`, `tests/closeup-test.mjs` |
| The other four | Crane, Posy, Hamid and Theo rebuilt the same way | their sheets, `tests/face-test.mjs` |

**Still visible:** Micah is the same type of man as the approved picture, not a double: his hair has fewer clean curls. At 10 cm from the lens hair still ends in strips. Upper teeth show little on a wide "ah" for everyone but Posy. Striped shirts are the original MakeHuman cloth and look painted up close.
**Not checked:** a real graphics card, a real iPad or phone, Safari, real players.

The photo on the sheets is Eileen Collins, by NASA, public domain (taken from the scikit-image package). It is there only to compare skin, eyes and hair; no face here is based on anyone.
