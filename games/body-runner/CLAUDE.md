# Body Runner

- **Engine**: Web (esbuild 0.25.12; three.js 0.187.0). Do not switch engine. The studio's reference pins three 0.186.1: check API answers against 0.187.
- **Language**: JavaScript, no framework
- **Build System**: `npm run build`; `npm test`; tests need `dist/` built first
- **Asset Pipeline**: Blender 5.3.1 Python sculpts in `art/` → `models.mjs` → `voice/bake.mjs` → `build.mjs`

Work only in this folder, on Body Runner's own branch. Yaya's rules in the repository's `CLAUDE.md` come first.

## Studio workflow (Claude Code Game Studios)
| Question | Read or update |
|---|---|
| Story, scenes, facts | `DESIGN.md` |
| Rules of play | `design/gdd/` (`systems-index.md` lists the systems) |
| How it must look | `design/art/art-bible.md` |
| What to model next | `design/assets/asset-manifest.md`, `design/assets/specs/` |
| Technical decisions | `docs/architecture/adr-*.md` |
| What we are doing now | `production/sprint-status.yaml`, `production/sprints/`, `production/epics/` |

New system: `/design-system`. New model: `/asset-spec`. New work: a story, then `/dev-story`, `/code-review`, `/story-done`.
A story is Complete only when each acceptance line was checked, and the story says how.

## Talking
Every spoken line lives in `voice/lines.mjs` and must have a voice and curves (`tests/logic-test.mjs` fails if one is missing).
The voices are computer stand-ins. Never call them recorded or acted. Read `voice/README.md` before touching faces.
