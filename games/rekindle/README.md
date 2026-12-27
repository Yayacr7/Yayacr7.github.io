# Rekindle (browser version)

A 3D story game: nine cutscenes, 22 story steps, one block of a made-up New York-style city. The city, rooms, people, clothes and textures are the Blender models from `unreal/rekindle`; everything is drawn with three.js.

- **Play:** serve this folder and open `index.html` (it cannot run from a double-click, because it loads model files).
- **Build:** `npm install`, then `node build.mjs`. The story comes from `unreal/rekindle/Content/Story/story.json`, the radio choices from `story/radio.ink`.
- **Remake the people:** `python unreal/rekindle/Tools/Blender/human/export.py RAW_FOLDER MICAH` (one or two people at a time: it needs a lot of memory), then `node tools/pack.mjs RAW_FOLDER people MICAH`. Heads start from ICT-FaceKit and bodies from MakeHuman, see `CREDITS.txt`.
- **Remake the city:** `unreal/rekindle/Tools/Blender/web_export.py` (Blender 5.3 Python), then `node tools/pack.mjs RAW_FOLDER`, then `node tools/nav.mjs`.
- **Tests:** `npm test` (rules against the C++, walk map), `node tests/story-test.mjs 0 6` (also `7 12` and `13 21`), `node tests/ui-test.mjs desktop` (also `phone`, `sizes`, `storage`), `node tests/moves-test.mjs` (car hop, dive and roll, flow, counter, a Hunter who hears and follows).
- **Recorded voices:** put `assets/voice/<line id>.mp3` in place and list the ids in `assets/voice/list.json`. Until then the scenes are subtitles, lip movement and sound made in code.
- **Web address options:** `?q=low|medium|high` picks the graphics, `?webgpu` tries the newer WebGPU path, which is not tested yet (the normal one is WebGL 2).

The movement extras and the Hunter's hearing and learning exist only in this browser version, not in the Unreal project.
