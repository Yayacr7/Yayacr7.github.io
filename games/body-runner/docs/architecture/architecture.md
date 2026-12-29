# Architecture: Body Runner

```
Blender (art/*.py) → models.mjs ─┐
voice/lines.mjs → tts.py → a2f.py → bake.mjs ─→ dist/assets → build.mjs → dist/ (the game)
                                                                  ↑
src/game (rules, no graphics) → src/engine (render, actors, sound) → src/cinema (scenes) → src/main.js
```

| Module | Owns | Must not |
|---|---|---|
| `src/game/` | rules, level data, body path | touch three.js or the page |
| `src/engine/` | renderer, flesh shader, vessel, characters, sound | decide rules |
| `src/cinema/` | shots, lines, poses, played by the live game | change the run's score |
| `src/main.js` | modes, input, settings, saving | hold tuning numbers |
| `voice/` | everything spoken, made before the build | run in the browser (except `index.json`) |

Rules: fixed 60 Hz simulation with drawing in between. Same input, same run. No request to any other website. A missing voice or blocked storage never stops play.
Budget: under 10 MB to first play, 150 draw calls, 400k triangles (High), 200k (Low). Frame rate on real devices is still unmeasured.

Decisions: [ADR-0001 offline lip sync](adr-0001-offline-lip-sync.md).
