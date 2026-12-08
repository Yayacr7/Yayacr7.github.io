# Game skills for Skyforge Champions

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

The rest of that collection (Godot, Unity, Unreal, Roblox, Defold, Ebitengine and genre skills) was
left out on purpose: the game uses none of those engines.

To update: clone the source repository, read what changed, and copy the same seven folders over
these ones.
