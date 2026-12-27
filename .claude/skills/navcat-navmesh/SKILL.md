---
name: navcat-navmesh
description: >
  Builds and queries navigation meshes in pure JavaScript with navcat, including three.js helpers.
  Use for Rekindle street and interior pathfinding when a WASM Recast build is not wanted.
---

# navcat-navmesh

navcat is a JavaScript navigation-mesh library for floor-based 3D navigation. It can generate a walkable mesh from Rekindle's Three.js city and find paths for civilians and the Hunter, without a WASM runtime.

- GitHub: https://github.com/isaac-mason/navcat
- License: MIT
- npm: `navcat` 0.5.0
- Install: `npm install navcat`

It is engine-agnostic. Three.js helpers are in `navcat/three`. Coordinates are right-handed, indices counter-clockwise. Kinema uses navcat for creature crowds.

## How Opus 5.6 should invoke this

Invoke this skill for navmesh generation and path queries. Prefer one of navcat or recast-navigation for a given agent system. Leave foliage and small props out of the generation input.

## Usage

```ts
import { DEFAULT_QUERY_FILTER, findPath, type Vec3 } from 'navcat';
import { generateSoloNavMesh, type SoloNavMeshInput } from 'navcat/blocks';
import { createNavMeshHelper, getPositionsAndIndices } from 'navcat/three';
import * as THREE from 'three';

const [positions, indices] = getPositionsAndIndices([floor, box]);
const result = generateSoloNavMesh({ positions, indices }, options);
const navMesh = result.navMesh;

const start: Vec3 = [-4, 0, -4];
const end: Vec3 = [4, 0, 4];
const path = findPath(navMesh, start, end, [0.5, 0.5, 0.5], DEFAULT_QUERY_FILTER);

const navMeshHelper = createNavMeshHelper(navMesh);
scene.add(navMeshHelper.object);
```

Human-scale starting points from the README, for 1 unit = 1 meter:

- `walkableRadiusWorld` 0.2–0.5
- `walkableHeightWorld` 1.6–2.0
- `walkableClimbWorld` 0.3–0.5
- `walkableSlopeAngleDegrees` 35–50
- `cellSize` about `walkableRadiusWorld / 3`

Also available: `findSmoothPath`, `moveAlongSurface`, `raycast`, `findNearestPoly`, crowd simulation, off-mesh connections.

## Verify

1. The debug helper shows walkable streets.
2. `findPath` returns points that stay on that mesh.
3. Agents do not walk through walls.
