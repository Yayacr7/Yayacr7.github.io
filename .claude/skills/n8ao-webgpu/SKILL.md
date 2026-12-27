---
name: n8ao-webgpu
description: >
  Adds N8AO screen-space ambient occlusion to a Three.js WebGPU/TSL scene so Rekindle's
  buildings, streets, rooms, and characters gain contact shadows and depth. Use when the
  city looks flat, or when adding n8ao-webgpu to a RenderPipeline. Not for sky, fog, or
  reflection denoising.
---

# n8ao-webgpu

N8AO-WebGPU is a screen-space ambient occlusion node for the Three.js WebGPU/TSL pipeline. In Rekindle it darkens corners, window reveals, street furniture contacts, and interior crevices so the Blender city stops looking flat.

- GitHub: https://github.com/andrewslabmd/n8ao-webgpu
- License: CC0-1.0
- npm: `n8ao-webgpu` 0.1.0
- Peer: `three@^0.182.0`
- Install: `npm install n8ao-webgpu three`

The upstream README uses `PostProcessing`. On the repo's three 0.186.1, `PostProcessing` was renamed to `RenderPipeline` in r183 and the old name only remains as a deprecated wrapper. Use `RenderPipeline`.

## How Opus 5.6 should invoke this

Invoke this skill when Rekindle's Three.js frame lacks depth in corners, or when adding ambient occlusion. Do not use it for volumetrics or lip-sync. After wiring it, render a frame and compare AO off versus combined. Do not claim the look improved unless a frame was actually rendered.

## Usage

```ts
import { RenderPipeline } from "three/webgpu";
import { N8AONode, createN8AOScenePass, applyQualityMode } from "n8ao-webgpu";

const scenePass = createN8AOScenePass(scene, camera);

const n8ao = new N8AONode({
  beautyNode: scenePass.getTextureNode("output"),
  beautyTexture: scenePass.getTexture("output"),
  depthNode: scenePass.getTextureNode("depth"),
  depthTexture: scenePass.getTexture("depth"),
  normalNode: scenePass.getTextureNode("normal"),
  normalTexture: scenePass.getTexture("normal"),
  scenePassNode: scenePass,
  scene,
  camera,
});

applyQualityMode(n8ao.configuration, "Medium");
n8ao.configuration.halfRes = true;
n8ao.configuration.depthAwareUpsampling = true;

const pipeline = new RenderPipeline(renderer);
pipeline.outputNode = n8ao.getTextureNode();
```

Tuning from the README:

```ts
n8ao.configuration.aoRadius = 5.0;
n8ao.configuration.distanceFalloff = 1.0;
n8ao.configuration.intensity = 5.0;
```

- `aoRadius` is world units unless `screenSpaceRadius` is true. Keep it one or two orders of magnitude below scene scale.
- Intensity around 2 is subtle; 5 is prominent.
- Lower `distanceFalloff` if halos appear.
- Quality presets: Performance, Low, Medium, High, Ultra. Changing quality recompiles shaders, so set it once at startup.
- Debug with `resolveDisplayMode("AO")` or `"Split"`, then return to `"Combined"`.
- `mesh.userData.treatAsOpaque = true` and `mesh.userData.cannotReceiveAO = true`.

Exports: `N8AONode`, `createN8AOScenePass`, `createDefaultN8AOConfiguration`, `applyQualityMode`, `resolveDisplayMode`.

## Verify

1. Build passes.
2. A rendered frame shows darker contacts under cars, benches, and wall corners, without halos.
3. Console has no shader errors.
