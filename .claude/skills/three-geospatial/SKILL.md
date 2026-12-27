---
name: three-geospatial
description: >
  Adds physically based sky, aerial perspective, and volumetric clouds from
  takram three-geospatial (@takram/three-atmosphere and @takram/three-clouds).
  Use for Rekindle's Manhattan skyline, time of day, distance haze, and cloud shadows.
---

# three-geospatial

three-geospatial is a set of Three.js libraries for atmospheric scattering and volumetric clouds. It can give Rekindle a real sky, sun color, haze between towers, and clouds instead of a flat background.

- GitHub: https://github.com/takram-design-engineering/three-geospatial
- License: MIT
- npm: `@takram/three-atmosphere` 0.19.1, `@takram/three-clouds` 0.7.6
- Install: `npm install @takram/three-atmosphere @takram/three-clouds`

Atmosphere has a WebGPU entry, `@takram/three-atmosphere/webgpu`, marked work in progress, requiring `three` `>=0.182.0`. The older atmosphere path is GLSL and uses pmndrs `postprocessing`. Clouds WebGPU support is still work in progress. Clouds examples in the README are React Three Fiber. Rekindle is plain Three.js, so use the vanilla classes and check the installed exports.

Atmosphere uses an ECEF frame. A city authored in local meters is not automatically in ECEF.

## How Opus 5.6 should invoke this

Invoke this skill for sky, aerial perspective, time of day, or clouds over the city. Do not mix the GLSL `EffectComposer` path with a WebGPU `RenderPipeline` without checking compatibility. Render a frame before describing the result.

## Usage

WebGPU aerial perspective:

```ts
import { getSunDirectionECEF } from '@takram/three-atmosphere'
import {
  aerialPerspective,
  AtmosphereContext
} from '@takram/three-atmosphere/webgpu'
import { context, pass } from 'three/tsl'
import { RenderPipeline } from 'three/webgpu'

const atmosphereContext = new AtmosphereContext()
atmosphereContext.camera = camera
renderer.contextNode = context({
  ...renderer.contextNode.value,
  getAtmosphere: () => atmosphereContext
})

getSunDirectionECEF(date, atmosphereContext.sunDirectionECEF.value)

const passNode = pass(scene, camera, { samples: 0 })
const renderPipeline = new RenderPipeline(renderer)
renderPipeline.outputNode = aerialPerspective(
  passNode.getTextureNode('output'),
  passNode.getTextureNode('depth'),
)
```

Lighting: `renderer.library.addLight(AtmosphereLightNode, AtmosphereLight)`, then `scene.add(new AtmosphereLight())`.

Vanilla GLSL path uses `SkyMaterial`, `SkyLightProbe`, `SunDirectionalLight`, `AerialPerspectiveEffect`, and `PrecomputedTexturesGenerator`. Generate textures before the first lit frame.

Clouds, as shown in the README with R3F, place `Clouds` before `AerialPerspective`:

```tsx
<Clouds qualityPreset='high' coverage={0.4} />
<AerialPerspective sky sunLight skyLight />
```

For plain Three.js, use `CloudsEffect` from `@takram/three-clouds` in the same composer as aerial perspective, after confirming the constructor. Quality presets: Low, Medium, High, Ultra. If Low is too slow, use a skybox.

## Verify

1. Build passes.
2. A frame shows sky and distance haze that change with sun direction.
3. Frame time stays playable.
