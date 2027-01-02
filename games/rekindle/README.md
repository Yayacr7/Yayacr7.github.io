# Rekindle (browser version)

A 3D story game: twelve cutscenes, 25 story steps, one detailed block of a New York-style city with the whole island round it. The city, rooms, people, clothes and textures are the Blender models from `unreal/rekindle`; everything is drawn with three.js.

- **Play:** serve this folder and open `index.html` (it cannot run from a double-click, because it loads model files).
- **Build:** `npm install`, then `node build.mjs`. The story comes from `unreal/rekindle/Content/Story/story.json`, the choices and their consequences from `story/tale.ink`.
- **Remake the people:** `python unreal/rekindle/Tools/Blender/human/export.py RAW_FOLDER MICAH` (one or two people at a time: it needs a lot of memory), then `node tools/pack.mjs RAW_FOLDER people MICAH`. Heads start from ICT-FaceKit and bodies from MakeHuman, see `CREDITS.txt`.
- **Micah has two outfits:** `MICAH` (the plum suit and cape, `human/hero.py`) and `MICAHC` (the same head in everyday clothes, worn until he finds the suit). They share one skin sheet. The cape is eighteen bones in three strings moved by `src/cape.js`.
- **Remake the island:** `unreal/rekindle/Tools/Blender/manhattan.py RAW_FOLDER`, then `node tools/pack.mjs RAW_FOLDER island`. In Free run he can fly over all of it (`src/island.js`).
- **Remake the city:** `unreal/rekindle/Tools/Blender/web_export.py` (Blender 5.3 Python), then `node tools/pack.mjs RAW_FOLDER`, then `node tools/nav.mjs`.
- **Tests:** `npm test` (rules against the C++, walk map, the packed people: height, joints, face shapes, budgets, colours; lips, range and build of Micah and Nadia; nothing in a face glows and no lamp shines through a head; and the Audio2Face faces), `python tests/a2f_port_test.py [MODEL]` (our port of NVIDIA's maths), `node tests/story-test.mjs 0 6` (also `7 13`, `14 20` and `21 24`), `node tests/ui-test.mjs desktop` (also `phone`, `sizes`, `storage`), `node tests/moves-test.mjs` (movement), `node tests/systems-test.mjs` (Hunter tactics, sight, crowd, loose things, rescues, exposure), `node tests/film-test.mjs` (timelines, voices, lips, tongue), `node tests/closeup-test.mjs` (the right set of models at every distance).
- **Voices:** 240 computer stand-ins. To use an actor, save the line as 24 kHz mono float in a folder and run `node tools/voice.mjs FOLDER`, then the two Audio2Face steps in `tools/a2f/README.md`; the face is worked out again from the new sound.
- **Direct a scene by hand:** `node build.mjs studio`, open `studio.html` (Theatre.js editor, AGPL, never published), then export over `story/film.json`. `node tools/direct.mjs` makes that file again from the shot list.
- **Look at a face:** `node tools/heads.mjs OUT.png '[{"who":"MICAH","turn":0.6,"light":"day"}]'` (studio, day or night light, any expression); `node tools/faces.mjs` makes the review sheets in `refs/review/faces`.
- **Graphics and weak computers:** Auto picks from the name of the graphics card and then times a real picture. Safe is for computers with no graphics card (`src/lite.js`); its light models come from `node tools/lite.mjs`, to be run again after a new city or new people. If the graphics crash or go black, `src/guard.js` stops the game, explains, and restarts at the same place. Why: `docs/architecture/adr-0002-safe-graphics-and-recovery.md`. Tests: `node tests/reliability-test.mjs auto` (also `unknown`, `crash`, `story`, `menu`), and `Q=safe node tests/story-test.mjs 0 24` plays the whole story in Safe.
- **Remake the sky:** `node tools/sky.mjs FOLDER`.
- **Web address options:** `?q=safe|low|medium|high` picks the graphics, `?webgpu` tries the newer WebGPU path, which is not tested yet (the normal one is WebGL 2). Only that path has the pmndrs denoiser: it needs compute shaders.

The movement extras and the Hunter's hearing and learning exist only in this browser version, not in the Unreal project.

## What each library does here

| Library | Its job |
|---|---|
| Theatre.js core | camera, focus, lens, light and handheld timelines for all twelve scenes |
| NVIDIA Audio2Face-3D | lips, jaw, tongue, cheeks, brows and eye darts for every recorded line, worked out once (`tools/a2f/README.md`, `NOTICE`) |
| callable-lipsync | the small nods and tilts of the head for every recorded line, worked out once |
| TalkingHead | lip shapes from spelling when a line has no sound |
| n8ao-webgpu | contact shadows on Medium and High, deeper where the city is remembered |
| takram three-geospatial | cloud shapes and the colour of the evening air |
| pmndrs denoiser | cleans street reflections, WebGPU only |
| mistreevous | the Hunter's plan: patrol, investigate, cut off, flank, ambush |
| navcat | walking map for the Hunter, the crowd and the guide |
| three-mesh-bvh | what the Hunter can see, and a camera that stays out of walls |
| Rapier | Micah's body, cars as moving walls, bins and boxes that get knocked about |
| inkjs | choices, exposure and what people remember |

Left out on purpose: Jolt and Recast (they do the same jobs as Rapier and navcat), talking-avatar (there is no portrait on screen), three-volumetric-pass (no licence). Kinema was a reference for movement feel.

Design documents, the sprint and stories: `design/`, `docs/architecture/` and `production/` at the top of the repository.

## The cutscenes

No two of the same kind in a row. Solo scenes have almost no words; combined ones start with Micah alone and somebody walks in.

| Order | Scene | Kind |
|---|---|---|
| 1 | S0 Things I Kept | solo |
| 2 | S1 Lights Out | dialogue |
| 3 | N1 Sixty Watts | solo, one take |
| 4 | S2 What Did You Do | dialogue |
| 5 | N2 Old Skin | solo, montage |
| 6 | S3 Dead Men Don't Climb | combined, one take until Nadia arrives |
| 7 | S4 The Box Was Light | dialogue |
| 8 | S5 Going Up | combined |
| 9 | S6 Pallbearer | dialogue |
| 10 | N3 Second Try | solo |
| 11 | S7 Say Her Name | dialogue |
| 12 | S8 Good Morning | combined |

## How people move

Recorded and ready-made motion lives in `mocap/` (one GLB library for each of Micah, Nadia and Crane, sources in `mocap/SOURCES.md`, made by `tools/mocap.py` in Blender). `src/motion.js` plays it with three.js's AnimationMixer on a hidden skeleton and turns the result into the pose the body is asked for, so feet still find stairs, heads still turn to people and the fight keeps its own timing. What has no recording (climbing, the surge, charging a leap, sitting) is still drawn in `src/poses.js`. Which idle Micah and Nadia stand in during a scene, and the snaps of the head, are on the Theatre.js timeline (`ACTING` in `tools/direct.mjs`).

Flight: sprint, hold leap and surge to leap forward into it; standing still, the same goes straight up; or press leap again high in the air. Asking for sprint in the air is a burst (signature pose), then he cruises with his arms back. Coming down with speed he lands running, dropping straight down he lands in the deep crouch. The camera is on a spring, so a burst leaves it behind for a moment. The camera steers, leap goes up, crouch goes down, let go to brake. It burns energy and it is seen. Numbers in `FLY` (`src/rules.js`); this is only in the browser game, not in the Unreal project. Test: `node tests/motion-test.mjs`.
