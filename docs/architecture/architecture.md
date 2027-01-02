# Rekindle — Master Architecture

## Document Status
- **Version**: 1, written from the code on 2026-12-29 (`/create-architecture`)
- **Engine**: Web: three.js 0.187, esbuild 0.28.2, JavaScript
- **GDDs covered**: `design/gdd/talking-faces.md`. The other systems have code and tests but no full design document yet.
- **ADRs**: ADR-0001

## Engine Knowledge Gap
Check three.js answers against `games/rekindle/node_modules/three` (0.187), not memory: the WebGPU renderer and its node shaders
change between releases. `?webgpu` crashed on the build computer; the shipped path is WebGL 2 through the same renderer.

## System Layers
| Layer | Modules in `games/rekindle/src` |
|---|---|
| Presentation | `ui`, `art`, `fx`, `post`, `audio`, `film`, `shots`, `cutscene` |
| Feature | `hunter`, `crowd`, `rescue`, `power`, `look`, the story and choices (`main`, `story/`) |
| Core | `player`, `people`, `motion`, `poses`, `speech`, `cape`, `memory`, `rules`, `nav`, `physics` |
| Foundation | `load`, `stage`, `world`, `island`, `surface`, `skin`, `sky`, `clouds`, `input` |

`main.js` owns the running game and calls every other module once a frame. `rules.js` and `memory.js` touch no drawing, so node can test them.

## Data: made once, played many times
```
Blender scripts ──> raw models ──> tools/pack.mjs ──> assets/*.bin, *.webp ──> load.js
Motion packs ─────> tools/mocap.py ─────────────────> mocap/ ───────────────> motion.js
story.json, tale.ink ─> build.mjs, tools/direct.mjs ─> story/ ─────────────> main.js, film.js
Voice recordings ─> tools/voice.mjs ─> <pack>.mp3, head nods ─┐
                 └> tools/a2f/run.py ─> faces/*.glb ─> bake.mjs ┴> <pack>.bin ─> audio.js ─> people.js
```
Rule: anything slow, large or licensed only for making things stays on the left. Players get the right-hand side.

## One frame
input → player and Hunter rules → physics → motion and poses → people (body, then face) → memory of the city → camera → drawing.
In a scene: sound clock → timeline (`film`) → people → drawing, so the picture follows the voice.

## Boundaries
- `audio.speak()` returns the line in progress; its `face(t)` fills `out` (shapes by ARKit name), `neck` and `eyes`. `people.js` is the only reader.
- Models are found by mesh, joint and shape **name**. Names are a contract; `tests/model-test.mjs` holds it.
- Save data goes through one place in `main.js` and survives a missing or blocked store.

## Missing Decisions (ADRs to write when next touched)
1. Why three.js and Rapier stay, and WebGPU is off by default.
2. How the Hunter's plan and the rules shared with the Unreal version stay in step.
3. What Low, Medium and High may drop, once a real frame rate is known. (Safe, and what happens when the graphics die: ADR-0002.)
