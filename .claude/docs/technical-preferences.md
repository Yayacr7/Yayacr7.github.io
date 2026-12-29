# Technical Preferences

<!-- project.yaml at the repo root is the machine-readable source of truth for
     engine, specialists, naming, performance, platform, and testing.framework.
     This file is the human-readable LEGACY FALLBACK: agents and skills resolve
     each key from project.yaml first and fall back here only when the
     project.yaml key is absent. /setup-engine dual-writes both.
     Forbidden patterns and allowed libraries are NOT migrated — they live only
     in this file. Populated by /setup-engine; updated as decisions are made. -->

## Engine & Language

- **Engine**: Web (esbuild 0.28.2, three.js 0.187)
- **Language**: JavaScript
- **Rendering**: three.js WebGPURenderer with TSL, on WebGL 2 (`?webgpu` is untested)
- **Physics**: Rapier 0.21

## Input & Platform

<!-- Written by /setup-engine. Read by /ux-design, /ux-review, /test-setup, /team-ui, and /dev-story -->
<!-- to scope interaction specs, test helpers, and implementation to the correct input methods. -->

- **Target Platforms**: Web browsers on computers, tablets and phones
- **Input Methods**: Keyboard and mouse, gamepad, touch
- **Primary Input**: Keyboard and mouse
- **Gamepad Support**: Full, never tried on a real gamepad
- **Touch Support**: Full, tried only in a simulated phone
- **Platform Notes**: No player has a model to download for speech: faces are baked

## Naming Conventions

- **Classes**: PascalCase
- **Variables**: camelCase
- **Signals/Events**: plain callbacks
- **Files**: one lower-case word, or kebab-case
- **Scenes/Prefabs**: scene ids S0 to S8, N1 to N3
- **Constants**: SCREAMING_SNAKE_CASE

## Performance Budgets

- **Target Framerate**: 60, not yet measured on a real graphics card
- **Frame Budget**: 16.7 ms
- **Draw Calls**: no number agreed yet
- **Memory Ceiling**: no number agreed yet

## Testing

- **Framework**: plain node scripts; Playwright for the running game
- **Minimum Coverage**: none set; every fixed bug gets a check
- **Required Tests**: Balance formulas, gameplay systems, networking (if applicable)

## Forbidden Patterns

<!-- Add patterns that should never appear in this project's codebase -->
- Another 3D or physics engine beside three.js and Rapier (Yahya, Dec 27, 2026)
- Models or assets without a clear licence for a commercial game
- Theatre.js studio in anything players download (AGPL)

## Allowed Libraries / Addons

<!-- Add approved third-party dependencies here -->
- Those in `games/rekindle/package.json`; jobs in `games/rekindle/README.md`, licences in `LIBRARIES.txt` and `NOTICE`

## Architecture Decisions Log

<!-- Quick reference linking to full ADRs in docs/architecture/ -->
- [ADR-0001](../../docs/architecture/adr-0001-faces-baked-with-audio2face.md): talking faces are baked with Audio2Face-3D

## Engine Specialists

<!-- Written by /setup-engine when engine is configured. -->
<!-- Read by /code-review, /architecture-decision, /architecture-review, and team skills -->
<!-- to know which specialist to spawn for engine-specific validation. -->

- **Primary**: lead-programmer (Web has no engine specialist)
- **Language/Code Specialist**: lead-programmer
- **Shader Specialist**: technical-artist
- **UI Specialist**: ui-programmer
- **Additional Specialists**: cinematic-director for scenes
- **Routing Notes**: check API answers against `games/rekindle/package.json`, not the template's version table

### File Extension Routing

<!-- Skills use this table to select the right specialist per file type. -->
<!-- If a row says [TO BE CONFIGURED], fall back to Primary for that file type. -->

| File Extension / Type | Specialist to Spawn |
|-----------------------|---------------------|
| Game code (primary language) | lead-programmer |
| Shader / material files | technical-artist |
| UI / screen files | ui-programmer |
| Scene / prefab / level files | cinematic-director (scenes), level-designer (city) |
| Native extension / plugin files | none on the web |
| General architecture review | Primary |
