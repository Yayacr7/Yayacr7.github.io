---
name: jolt-physics-js
description: >
  Adds Jolt Physics to the browser through JoltPhysics.js. Use it for Rekindle only
  when ragdolls, vehicles, or Jolt's character controller are needed instead of Rapier.
---

# jolt-physics-js

JoltPhysics.js is an Emscripten port of Jolt Physics, an AAA-oriented 3D physics engine. It can support Rekindle ragdolls, vehicles, and character motion, but it should not run alongside Rapier on the same bodies.

- GitHub: https://github.com/jrouwe/JoltPhysics.js
- License: MIT
- npm: `jolt-physics` 1.1.2
- Install: `npm install jolt-physics`

The API matches Jolt C++. Reference: https://jrouwe.github.io/JoltPhysics/. Check `JoltJS.idl` for exposed interfaces. Destroy allocated Jolt objects; the README has a memory-management section.

## How Opus 5.6 should invoke this

Invoke this skill only if Rapier is not the chosen engine, or if a Jolt-only feature is required. Prefer `jolt-physics/wasm-compat`, which embeds the WASM file.

## Usage

```js
import initJolt from 'jolt-physics/wasm-compat';

const Jolt = await initJolt();
```

Other entry points: `jolt-physics/wasm`, `jolt-physics/asm`, and multithread builds. The separate WASM flavor needs `locateFile`.

The official example `Examples/falling_shapes.html` initializes Jolt, creates shapes such as `SphereShape`, `BoxShape`, and `CapsuleShape`, and creates bodies with `BodyCreationSettings`.

```js
import initJolt from 'jolt-physics/wasm-compat';

initJolt().then(function (Jolt) {
  const shape = new Jolt.BoxShape(new Jolt.Vec3(0.5, 0.5, 0.5), 0.05, null);
});
```

## Verify

1. Build passes and WASM initializes.
2. A dynamic body falls onto the floor.
3. No leaked Jolt objects after teardown.
