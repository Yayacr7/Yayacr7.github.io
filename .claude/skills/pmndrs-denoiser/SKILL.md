---
name: pmndrs-denoiser
description: >
  Denoises Three.js WebGPU shadows, reflections, and path-traced frames with the pmndrs
  denoiser TSL nodes. Use when Rekindle shadows or screen-space reflections are noisy.
  Not a replacement for ambient occlusion (n8ao-webgpu).
---

# pmndrs-denoiser

pmndrs Denoiser is a WebGPU denoising library. Its denoiser/three entry adds TSL nodes that clean noisy real-time shadows and reflections, which helps Rekindle keep cinematic lighting without grain.

- GitHub: https://github.com/pmndrs/denoiser
- License: MIT. OIDN weights are Apache-2.0 (Intel).
- npm: `denoiser` 2.3.0
- Install: `npm install denoiser`
- The three.js nodes need `three` r187 or newer, and `await renderer.init()`. The web starter pins three 0.186.1, so check compatibility before depending on these nodes.

## How Opus 5.6 should invoke this

Invoke this skill only when a shadow or reflection signal is noisy. Create the renderer first, then share its GPUDevice. If the nodes fail on three 0.186, record the version gap and leave them out rather than inventing an API.

## Usage

```ts
import * as THREE from 'three/webgpu';
import { Denoiser } from 'denoiser';

const renderer = new THREE.WebGPURenderer({ canvas });
await renderer.init();

const denoiser = await Denoiser.create({
  device: renderer.backend.device,
  precision: 'fp16',
});
```

Real-time nodes:

```ts
import { pass, mrt, output, vec4, normalView, materialRoughness, packNormalToRGB, velocity } from 'three/tsl';
import { ffxShadows, ffxReflections } from 'denoiser/three';

const scenePass = pass(scene, camera);
scenePass.setMRT(mrt({
  output,
  normal: vec4(packNormalToRGB(normalView), materialRoughness),
  velocity,
}));
const depth = scenePass.getTextureNode('depth');
const nTex = scenePass.getTextureNode('normal');
const velTex = scenePass.getTextureNode('velocity');

const shadow = ffxShadows(visibility, {
  camera, depth, velocity: velTex,
  normal: nTex, normalSpace: 'view', normalEncoding: 'packed',
});

const refl = ffxReflections(ssrNode, {
  camera, depth, velocity: velTex,
  roughness: nTex.a,
  normal: nTex, normalSpace: 'view', normalEncoding: 'packed',
});
```

- `ffxShadows` returns denoised visibility in `.r`.
- `ffxReflections` reads hit distance from `radiance.a` unless you pass one. Pixels with no reflection must be 0.
- Call `.resetHistory()` on camera cuts, teleports, and scene switches.
- `denoise()` is async and meant for stills or path-traced frames, not the gameplay loop.
- `OrtRuntime` cannot adopt the renderer's device. Prefer the default runtime.

## Verify

1. Build passes on the installed three version.
2. A noisy reflection or shadow is cleaner after the node.
3. A camera cut does not smear the previous frame.
