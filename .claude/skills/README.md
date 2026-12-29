# Game skills from awesome-gamedev-agent-skills

Seven Agent Skills that Claude Code loads when it works on the game at the site root
(a browser game in one `index.html`, drawn in 3D with three.js r187).

| Skill | Used for |
| --- | --- |
| `threejs-scene-setup` | the three.js renderer, camera, loop, resize, context loss |
| `threejs-materials-lighting` | materials, lights, shadows, colour space |
| `performance-optimization` | measuring and fixing frame rate (budget, CPU vs GPU) |
| `camera-systems` | follow cameras, smoothing, framing |
| `game-feel` | screen shake, hit-stop, flashes, accessibility toggles |
| `save-systems` | the save in the browser: versions, migrations, backups |
| `itch-publish` | putting the game on itch.io as an HTML5 game with butler |

Source: [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills),
commit `38c4a02` (Dec 8, 2026), copied unmodified. Apache License 2.0: see
`LICENSE-awesome-gamedev-agent-skills` and `NOTICE-awesome-gamedev-agent-skills` in this folder.

Added Dec 8, 2026 (same commit `38c4a02`, copied unmodified), 25 more for browser games and the replica:

| Group | Skills |
| --- | --- |
| Web engines | `threejs-gltf-loading`, `phaser-core`, `phaser-arcade-physics`, `pixijs-rendering` |
| Any engine | `game-ai`, `ai-behavior-trees-utility-ai`, `procedural-gen`, `dialogue-systems`, `audio-design`, `shader-programming`, `physics-tuning`, `level-design`, `input-systems`, `game-ui-ux`, `create-game-assets` |
| Genres | `platformer`, `roguelike`, `rpg`, `fps-shooter`, `tower-defense`, `card-game`, `visual-novel`, `survival-crafting`, `puzzle` |
| Workflow | `game-jam` |

Added Dec 27, 2026 (newer commit `07bce98`, copied unmodified, same licence): `game-visuals`, `web-game-playtest`,
`game-loop`. For a new game the studio's `/prototype` still comes first; `game-loop` is for improving one that exists.

Left out on purpose: the 44 Godot, Unity, Unreal, Roblox, Bevy, pygame, LÖVE, Defold and Ebitengine
skills (no game here uses those engines), `steam-publish` (not selling on Steam), and the router,
`prototype-fast` and `game-docs` (the game studio's `/prototype` and `design/game-brief.md` already do
those jobs; two competing flows would confuse which one runs).

Our own, written here Dec 29, 2026: `3d-modeling` (reference pictures to a finished game model: base meshes, sculpting,
hair, clothes, rig, LODs, side-by-side quality gate, licence rules), with tested helper scripts.

The other skills in this folder (`prototype`, `start`, `cut`...) come from Claude Code Game Studios
(MIT, see `../LICENSE-claude-code-game-studios`).

To update: clone the source repository, read what changed, and copy the same 35 folders over these ones.
