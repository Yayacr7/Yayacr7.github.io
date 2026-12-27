---
name: rapier-3d
description: >
  Adds Rapier 3D physics and a kinematic character controller to a browser game.
  Use for Rekindle walking, jumping, stairs, slopes, and collision with the city.
---

# rapier-3d

Rapier is a 3D physics engine with official JavaScript bindings and a built-in kinematic character controller. It is the practical physics choice for Rekindle traversal through streets, interiors, and rooftops.

- GitHub: https://github.com/dimforge/rapier
- License: Apache-2.0
- npm: `@dimforge/rapier3d-compat` 0.21.0, `@dimforge/rapier3d` 0.21.0
- Install: `npm install @dimforge/rapier3d-compat`

Use the `-compat` package when the bundler struggles with a separate WASM file. It embeds WASM as base64. Call `init()` before creating a world. The compat package exports `init(): Promise<void>`.

## How Opus 5.6 should invoke this

Invoke this skill for player collision and character movement. Do not also simulate the same bodies with Jolt. Use simple colliders for buildings where possible.

## Usage

```js
import RAPIER from '@dimforge/rapier3d-compat';

await RAPIER.init();

const world = new RAPIER.World({ x: 0.0, y: -9.81, z: 0.0 });
world.createCollider(RAPIER.ColliderDesc.cuboid(10.0, 0.1, 10.0));

const body = world.createRigidBody(
  RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0.0, 1.0, 0.0)
);
const collider = world.createCollider(RAPIER.ColliderDesc.capsule(0.5, 0.3), body);

const character = world.createCharacterController(0.01);
character.computeColliderMovement(collider, { x: 0.0, y: -0.02, z: 0.1 });
const movement = character.computedMovement();
const pos = body.translation();
body.setNextKinematicTranslation({
  x: pos.x + movement.x,
  y: pos.y + movement.y,
  z: pos.z + movement.z,
});

world.step();
```

From the JavaScript controller guide, version 0.21:

- The controller does not store the body.
- Prefer a cuboid, ball, or capsule.
- The built-in controller supports translation only, not rotation.
- It can stop at obstacles, slide on shallow slopes, climb stairs, and step over small obstacles.
- Apply corrected movement with `setNextKinematicTranslation` on a position-based kinematic body.

Ray query:

```js
const ray = new RAPIER.Ray({ x: 1, y: 2, z: 3 }, { x: 0, y: -1, z: 0 });
const hit = world.castRay(ray, 4.0, true);
```

## Verify

1. Build passes.
2. The character cannot walk through a wall.
3. Stairs and slopes behave as tuned.
