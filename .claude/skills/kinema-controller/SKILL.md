---
name: kinema-controller
description: >
  Uses Kinema as a reference for a Three.js WebGPU plus Rapier third-person controller.
  Use it when tuning Rekindle movement feel, camera feedback, and creature navigation.
  It is a reference game, not an npm library to drop in unchanged.
---

# kinema-controller

Kinema is a browser third-person platformer and the framework under it: TypeScript, Three.js WebGPU with WebGL fallback, Rapier, and navcat. It is useful as a reference for Rekindle traversal feel, not as a replacement for Rekindle's story and city.

- GitHub: https://github.com/2600th/Kinema
- License: MIT
- Not published as a dependency to install into Rekindle. Clone it to read the controller.
- Start the reference with `npm ci` and `npm run dev`. Needs Node.js 20.19+ or 22.12+.

## How Opus 5.6 should invoke this

Invoke this skill when implementing or tuning third-person movement, jump feel, camera shake, or creature pathing. Copy patterns. Do not replace Rekindle's characters, story, or art with Kinema's toy platformer.

## What the README documents

- Coyote time, jump buffering, apex hang, double jump, crouch, ladders, ropes, grab, carry, and throw.
- A dynamic floating-capsule controller.
- Hitstop, FOV punch, camera shake.
- Creatures that path-find on a navcat navmesh.
- WebGPU first, WebGL fallback.

Gameplay lives in runtime systems: a class implementing `RuntimeSystem` (`src/core/RuntimeSystem.ts`), registered in `src/Game.ts`, talking through a typed `EventBus`.

Controls from the README: WASD move, mouse look, Space jump, Shift sprint, F interact.

## Verify

1. If code is borrowed, name the Kinema file it came from.
2. Rekindle movement still matches its own traversal rules.
3. Play the controller in a browser before calling the feel finished.
