# Rekindle (browser version)

A 3D story game: nine cutscenes, 22 story steps, one block of a made-up New York-style city. The city, rooms, people, clothes and textures are the Blender models from `unreal/rekindle`; everything is drawn with three.js.

- **Play:** serve this folder and open `index.html` (it cannot run from a double-click, because it loads model files).
- **Build:** `npm install`, then `node build.mjs`. The story comes from `unreal/rekindle/Content/Story/story.json`, the choices and their consequences from `story/tale.ink`.
- **Remake the people:** `python unreal/rekindle/Tools/Blender/human/export.py RAW_FOLDER MICAH` (one or two people at a time: it needs a lot of memory), then `node tools/pack.mjs RAW_FOLDER people MICAH`. Heads start from ICT-FaceKit and bodies from MakeHuman, see `CREDITS.txt`.
- **Remake the city:** `unreal/rekindle/Tools/Blender/web_export.py` (Blender 5.3 Python), then `node tools/pack.mjs RAW_FOLDER`, then `node tools/nav.mjs`.
- **Tests:** `npm test` (rules against the C++, walk map), `node tests/story-test.mjs 0 6` (also `7 13` and `14 21`), `node tests/ui-test.mjs desktop` (also `phone`, `sizes`, `storage`), `node tests/moves-test.mjs` (movement), `node tests/systems-test.mjs` (Hunter tactics, sight, crowd, loose things, rescues, exposure), `node tests/film-test.mjs` (timelines, voices, lips).
- **Voices:** 240 computer stand-ins. To use an actor, save the line as 24 kHz mono float in a folder and run `node tools/voice.mjs FOLDER`; the lips are worked out again from the new sound.
- **Direct a scene by hand:** `node build.mjs studio`, open `studio.html` (Theatre.js editor, AGPL, never published), then export over `story/film.json`. `node tools/direct.mjs` makes that file again from the shot list.
- **Remake the sky:** `node tools/sky.mjs FOLDER`.
- **Web address options:** `?q=low|medium|high` picks the graphics, `?webgpu` tries the newer WebGPU path, which is not tested yet (the normal one is WebGL 2). Only that path has the pmndrs denoiser: it needs compute shaders.

The movement extras and the Hunter's hearing and learning exist only in this browser version, not in the Unreal project.

## What each library does here

| Library | Its job |
|---|---|
| Theatre.js core | camera, focus, lens, light and handheld timelines for all nine scenes |
| callable-lipsync | face and neck movement for every recorded line, worked out once when the voices are made |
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
