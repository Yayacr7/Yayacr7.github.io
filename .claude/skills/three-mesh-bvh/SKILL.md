---
name: three-mesh-bvh
description: >
  Speeds up Three.js raycasts and spatial queries on heavy meshes with three-mesh-bvh.
  Use for Rekindle camera collision, picking, and Hunter line of sight against the Blender city.
---

# three-mesh-bvh

three-mesh-bvh builds a bounding volume hierarchy on Three.js geometry so raycasts against dense meshes are fast. Rekindle's city, rooms, and props are detailed Blender meshes, so camera collision and line-of-sight checks need this instead of naive triangle tests.

- GitHub: https://github.com/gkjohnson/three-mesh-bvh
- License: MIT
- npm: `three-mesh-bvh` 0.10.1
- Install: `npm install three-mesh-bvh`

## How Opus 5.6 should invoke this

Invoke this skill for rendering-side raycasts: camera obstruction, clicking, and sight lines. Keep character physics in Rapier or Jolt. Build the BVH once for static city meshes.

## Usage

```js
import * as THREE from 'three';
import {
  computeBoundsTree, disposeBoundsTree,
  computeBatchedBoundsTree, disposeBatchedBoundsTree, acceleratedRaycast,
} from 'three-mesh-bvh';

THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;

const mesh = new THREE.Mesh(geom, material);
geom.computeBoundsTree();

const raycaster = new THREE.Raycaster();
raycaster.firstHitOnly = true;
raycaster.intersectObjects([mesh]);
```

`firstHitOnly = true` uses `raycastFirst` and returns sooner. Also available: `PointsBVH`, line BVHs, `SkinnedMeshBVH`, and `ObjectBVH`. The README says the skinned and object BVH APIs may change.

## Verify

1. Build passes.
2. A ray from the camera toward a wall returns the wall hit.
3. Raycast time stays acceptable on the city meshes.
