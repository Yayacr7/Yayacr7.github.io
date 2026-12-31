# The people of Rekindle, and how to rebuild them

Everyone in the game is made here, in Python for Blender 5.3.1 (`pip install bpy==5.3.1`). There is no .blend file to open: these scripts are the source.

## Rebuild Micah (about 10 minutes)

```
cd games/rekindle
npm install
PYTHON=/path/to/python-with-bpy tools/micah.sh
```

It exports both outfits, packs them, builds the game and runs `tests/model-test.mjs`. Changed only a shape, not a colour? `python export.py RAW_DIR WHO --no-sheets` keeps the painted sheets and takes about a minute. Run one person at a time: two big exports can use up 16 GB. Anyone else: `python export.py RAW_DIR NADIA`, then `node tools/pack.mjs RAW_DIR people NADIA`, then `node build.mjs`.

## What each file does

| File | Job |
|---|---|
| `cast.py` | who they are: height, build, face numbers, hair style, skin, eyes, outfit. **Start here to change someone** |
| `base.py` | the scanned average head (ICT-FaceKit, MIT) and how it is stretched into a person |
| `photo.py` | reads real colour variation off MakeHuman's photographed skins (CC0) into `skins.npz` |
| `makehuman.py`, `body.py`, `closet.py` | the body (MakeHuman, CC0), its joints and weights, everyday clothes |
| `hero.py` | Micah's suit: trained build, raised panels, seams, piping, emblem, collar, gloves, boots, and the cape (hung by Blender's cloth solver) |
| `skin.py`, `eyes.py` | skin colour, pores, stubble, wrinkles; irises, corneas, tears |
| `hair.py` | the grooms: combed locks first, then the cards in each lock, then loose hairs |
| `tuck.py` | keeps teeth and gums behind the chin when the jaw opens |
| `build.py` | puts a head together with all 52 ARKit face shapes, and lights test pictures |
| `export.py` | writes the finished meshes and sheets for the game |

## Micah's face

`COEF` in `cast.py` is his head: sixty numbers in the space of the scanned faces, solved from marks on the approved picture (`games/rekindle/refs/micah/micah_plum_main_look.jpg`), a character made for this project and not a real person. The same method works for any head: `.claude/skills/3d-modeling/scripts/fit_head.py`, but keep only its numbers.

**Never warp or sculpt on top of them.** Until December 31, 2026 the head was also bent point by point toward the picture and then sculpted with strokes. It fitted the marks and looked puffy and squinting. The scan already knows how a cheek joins a jaw.

## Checking a face

1. `node tools/heads.mjs OUT.png '[{"who":"NADIA","face":{"jawOpen":0.5},"light":"night"}]' 480` takes a portrait with the game's own materials in about 10 seconds.
2. `node tools/faces.mjs refs/review/faces [PHOTO.png]` makes the review sheets.
3. `node tests/face-test.mjs` measures lips, range, symmetry, budgets and shoulders; `node tests/light-test.mjs` measures light where none should be. `lamp` and `sky` in a `heads.mjs` shot switch lights off one by one to find what makes a mark.

## What the game loads

| File | What is in it | When it shows |
|---|---|---|
| `MICAH.bin` | body, face, hair, lashes, tears, cape, and a light `...far` copy of each big one | always |
| `MICAH_hero.bin` | `bodyhero`, `hairhero`: panels and seams as real shapes, every strand of the groom | within about 3 m of the camera, not on Low |
| `MICAH_skin_*`, `MICAH_wear_*` | painted at 4K, stored at 2K (`_s`: 1K for Low and phones). C is colour, N is bumps plus roughness | always |
| `MICAHC*` | the everyday outfit. It uses the same skin sheet | before he finds the suit |

## Rules that keep it working

- Never rename a mesh, a joint or a face shape: the game, the 59 moves and the lip movements find them by name.
- Budgets (triangles): body 45,000, face 25,000, hair 30,000, cape 6,000. Micah's whole download stays under 4.5 MB. The test fails if one is passed.
- `kind` numbers in `export.py` must match `src/skin.js` in the game.

## If something looks wrong

| You see | Cause, and where to look |
|---|---|
| the head is off the neck | a joint was placed wrongly in `body.py`. `model-test` and `motion-test` both catch it |
| the corner of the mouth tears when he talks | `tuck.py` pushed points too far. `model-test` measures every face shape |
| an eyelid sinks into the eye, or a dark slit or orange spot by the eye | the lining of the socket and the rim of the lid. `build.py` (`relaxed`, `lining`) and `export.py` (shade and normals near the eye). `model-test` blinks both eyes and measures |
| a tooth pokes through a lip | `bite` in `cast.py` narrows the teeth, `drop` sets how far the upper ones hang |
| the head looks like a doll's | the shoulders are too wide, not the head too small: `slim` in `cast.py` |
| nostrils, mouth or eyes glow | the sky is mirrored where it cannot reach: `mirror` in `src/skin.js` |
| pale patches in the hair | bare scalp. Painted roots are in `skin.py`, their shine is removed in `src/skin.js` |
| the lining shows through the cape | each layer must be drawn from its own side only (`src/skin.js`, cape) |
| the game says the city could not be drawn | a file is missing from `assets/`. Look at the first 404 in the browser console |

## Look before you say it is done

The still pictures hide most mistakes. After a rebuild, look at him in the running game, close up, while he talks and blinks: `tools/film.mjs` opens the real game with its clock in your hands. If something looks wrong, find out which triangle is under that pixel before changing anything. Review pictures and what each round changed: `games/rekindle/refs/micah/review/NOTES.md`.
