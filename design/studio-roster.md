# Studio roster: a role for each of the 50 agents

The agents are instruction files for Claude helpers (`.claude/agents/`), not people.
Each one is started only when a task needs it; running all 50 at once would cost a lot
and make nothing better. Yaya's rules in `CLAUDE.md` come first for every agent:
rate before building, no fake reviews or results, check the work before saying done.

Games on this site are browser games (`engine.name: Web`), so there is no web
specialist agent: `lead-programmer` covers engine checks against
`docs/engine-reference/web/`.

## Core team: works on the replica from the first build (18)

| Agent | Role on this site |
|---|---|
| creative-director | Keeps the game's feel and look on target; checks every change against what Yaya said to keep and to avoid. |
| cinematic-director | Leads how the 3D games are shot: the camera Director (shot choice, cuts, slow motion, replays), flight and impact moments, and the film look; owns `design/cinematics.md`. Added Dec 8, 2026 at Yaya's request so cinematics have one owner. |
| game-designer | Core loop, controls, difficulty, the goal; writes `design/game-brief.md` with Yaya's words kept. |
| prototyper | Makes the first build in `prototypes/<name>/` that opens with a double-click. |
| gameplay-programmer | Turns the brief's mechanics into working code. |
| lead-programmer | Code structure and review; also the web engine expert (three.js, canvas, browser limits). |
| technical-artist | Shapes, materials, lighting and effects in three.js; keeps them fast. |
| art-director | Colours, style and readability; makes sure nothing is copied from the original game's art. |
| ui-programmer | Menus, HUD, score, pause and the tweak panel's layout. |
| ux-designer | First minute of play, touch and keyboard controls, what a new player sees. |
| systems-designer | The numbers: speeds, damage, timers, difficulty curve (kept in `config.js`). |
| level-designer | Layouts, stages and pacing. |
| qa-tester | Scripted key presses in a headless browser; writes the bug list. |
| qa-lead | Marks every line of the brief built, missing, broken or not assessed. |
| performance-analyst | Measures frame time and draw calls; finds the slow part before anything is "optimized". |
| accessibility-specialist | Text size, colour-blind safe colours, remappable keys, reduced motion. |
| sound-designer | Sound effect list and timing (only if the game gets sound). |
| audio-director | Overall sound style and volume balance (only if the game gets sound). |

## On call: joins when the game needs it (17)

| Agent | Role on this site |
|---|---|
| producer | Scope: says what fits in one sitting and what waits. |
| technical-director | Big tech choices (2D vs 3D, three.js vs Phaser, when to grow into Vite + TypeScript). |
| ai-programmer | Enemy or opponent behaviour. |
| engine-programmer | Game loop, physics, collisions, loading. |
| tools-programmer | The tweak panel and debug tools. |
| economy-designer | Coins, unlocks and upgrades, if the game has them. |
| writer | Any text in the game: tutorial lines, item names. |
| narrative-director | Story, if the game has one. |
| world-builder | Setting and lore, if the game has them. |
| security-engineer | Save data and privacy; online play safety (Skyforge already has online mode). |
| network-programmer | Online multiplayer, if the game uses it. |
| devops-engineer | Publishing to GitHub Pages and the build/test steps once the game grows. |
| release-manager | The clean share copy for itch.io or a link. |
| community-manager | itch.io page text and patch notes, written honestly (no fake reviews or hype). |
| analytics-engineer | Only if Yaya asks for play stats; nothing is tracked without telling players. |
| localization-lead | Only if the game is translated. |
| live-ops-designer | Only after a public launch (updates, events). |

## Bench: only if a game moves to Godot, Unity or Unreal (15)

These are engine experts. Web games do not use them; they stay ready in case a game is
ever rebuilt in one of these engines.

| Agent | Role on this site |
|---|---|
| godot-specialist | Lead for a Godot version. |
| godot-gdscript-specialist | GDScript code in a Godot version. |
| godot-csharp-specialist | C# code in a Godot version. |
| godot-shader-specialist | Shaders in a Godot version. |
| godot-gdextension-specialist | Native code in a Godot version. |
| unity-specialist | Lead for a Unity version. |
| unity-ui-specialist | Menus in a Unity version. |
| unity-shader-specialist | Shaders in a Unity version. |
| unity-dots-specialist | Large-scale performance in a Unity version. |
| unity-addressables-specialist | Asset loading in a Unity version. |
| unreal-specialist | Lead for an Unreal version. |
| ue-blueprint-specialist | Blueprints in an Unreal version. |
| ue-gas-specialist | Abilities system in an Unreal version. |
| ue-replication-specialist | Online play in an Unreal version. |
| ue-umg-specialist | Menus in an Unreal version. |

18 + 17 + 15 = 50.

## Working on Rekindle (from Dec 29, 2026)

Rekindle (`games/rekindle`) is the studio's current game, at rigor `standard`. Its documents:

| What | Where | Who keeps it |
|---|---|---|
| Concept, systems, design documents | `design/gdd/` | game-designer, narrative-director |
| Art bible, asset specs | `design/art/`, `design/assets/` | art-director, technical-artist |
| Architecture and decisions | `docs/architecture/` | technical-director, lead-programmer |
| Sprint, epics, stories | `production/` | producer, qa-lead |
| Shots and cuts | `design/cinematics.md` | cinematic-director |

For each change: pick or write a story, build it, `/code-review`, `/story-done`. Yaya's rules in `CLAUDE.md` still come first.
