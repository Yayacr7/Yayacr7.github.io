---
name: recast-navigation-js
description: >
  Builds and queries navigation meshes and crowds with the WebAssembly port of Recast Navigation.
  Use for Rekindle civilians and Hunter pathfinding, including tiled city navmeshes and temporary obstacles.
---

# recast-navigation-js

recast-navigation-js is a WebAssembly port of Recast Navigation for navmesh generation, pathfinding, and crowds. It lets Rekindle civilians walk the streets and lets the Hunter path around buildings instead of moving in straight lines.

- GitHub: https://github.com/isaac-mason/recast-navigation-js
- License: MIT
- npm: `recast-navigation` 0.44.0
- Install: `npm install recast-navigation`

Pick this or navcat, not both, for the same agents. Three.js helpers are in `@recast-navigation/three`. Vite may need `optimizeDeps.exclude: ['recast-navigation']`.

## How Opus 5.6 should invoke this

Invoke this skill when generating a navmesh or moving crowd agents. Call `await init()` first. Use a tiled navmesh for a large city. Feed only walkable surfaces.

## Usage

```ts
import { init, NavMeshQuery, Crowd } from 'recast-navigation';
import { generateSoloNavMesh } from 'recast-navigation/generators';

await init();

const { success, navMesh } = generateSoloNavMesh(positions, indices, navMeshConfig);
const navMeshQuery = new NavMeshQuery(navMesh);

const start = { x: 0, y: 0, z: 0 };
const end = { x: 2, y: 0, z: 0 };
const { path } = navMeshQuery.computePath(start, end);

const crowd = new Crowd(navMesh, { maxAgents: 10, maxAgentRadius: 0.6 });
const agent = crowd.addAgent(initialAgentPosition, {
  radius: 0.5,
  height: 1.8,
  maxAcceleration: 4.0,
  maxSpeed: 1.0,
  collisionQueryRange: 0.5,
  pathOptimizationRange: 0.0,
  separationWeight: 1.0,
});
agent.requestMoveTarget({ x: 2, y: 0, z: 0 });
crowd.update(dt);
```

- `generateSoloNavMesh` for small areas.
- `generateTiledNavMesh` for larger environments.
- `generateTileCache` for temporary obstacles.
- Positions and indices: right-handed, counter-clockwise, flat arrays.

## Verify

1. `init()` succeeds.
2. A debug navmesh covers sidewalks and stops at walls.
3. An agent reaches a target on the other side of a block without crossing a building.
