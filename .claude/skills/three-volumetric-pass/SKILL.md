---
name: three-volumetric-pass
description: >
  Documents three-volumetric-pass, a raymarched screen-space fog and light-beam pass
  for Three.js. Use it only as a reference for Rekindle interior beams, because the
  repository has no stated license and the npm package was not found.
---

# three-volumetric-pass

three-volumetric-pass raymarches screen-space volumetrics for fog, clouds, and light beams in Three.js, using the pmndrs postprocessing library. It could add god-rays through blinds in Micah's flat, but it is not safe to vendor until its license is known.

- GitHub: https://github.com/Ameobea/three-volumetric-pass
- License: none stated. GitHub license is null, and there is no LICENSE file.
- npm: README says `npm install three-volumetric-pass postprocessing`, but `three-volumetric-pass` returned 404 on npm on 2026-12-27.
- package.json version 0.1.0
- Peers: `three` `>=0.151 <=0.159`, `postprocessing` `^6.33.4`. That three range is older than the repo starter's three 0.186.1.

## How Opus 5.6 should invoke this

Invoke this skill when considering local fog or light shafts. Do not copy the source into Rekindle while the license is missing. Prefer Three.js `GodraysNode` from `three/addons/tsl/display/GodraysNode.js`, or ordinary fog, and say which replacement was used.

## Usage recorded from the README

```ts
import { EffectComposer, RenderPass } from 'postprocessing';
import { VolumetricPass } from 'three-volumetric-pass';

const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });

composer.addPass(new RenderPass(scene, camera));
const volumetricPass = new VolumetricPass(scene, camera, {
  halfRes: true,
});

composer.addPass(volumetricPass);
composer.render();
```

## Verify

1. Do not add the unlicensed source.
2. If a replacement beam effect is added, capture a frame of the flat and check the console.
