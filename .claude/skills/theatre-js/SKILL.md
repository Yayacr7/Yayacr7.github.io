---
name: theatre-js
description: >
  Sequences cinematic camera, light, and object animation with Theatre.js.
  Use it to author Rekindle cutscene timelines and play the exported JSON in the browser.
---

# theatre-js

Theatre.js is a motion-design library for the web. It can animate Three.js cameras, lights, and objects on a timeline, which fits Rekindle's dialogue-heavy cutscenes.

- GitHub: https://github.com/theatre-js/theatre
- License: `@theatre/core` is Apache-2.0. `@theatre/studio` is AGPL-3.0 and is for development only. Do not ship the studio.
- npm: `@theatre/core` 0.7.2
- Install: `npm install @theatre/core @theatre/studio`
- The README says 1.0 development moved temporarily to a private repo. Last public push was 2024-08-14.

## How Opus 5.6 should invoke this

Invoke this skill when authoring or playing a cutscene timeline. Export project state to JSON and load it with `getProject`. Remove `studio.initialize()` from the production bundle. If Theatre is awkward, GSAP timelines are an alternative, but this skill is specifically Theatre.js.

## Usage

From the Theatre.js Three.js guide:

```js
import { getProject, types } from '@theatre/core'
import studio from '@theatre/studio'

if (import.meta.env.DEV) {
  studio.initialize()
}

const project = getProject('Rekindle cutscene')
const sheet = project.sheet('Opening')

const cameraObj = sheet.object('Camera', {
  position: types.compound({
    x: types.number(camera.position.x),
    y: types.number(camera.position.y),
    z: types.number(camera.position.z),
  }),
})

cameraObj.onValuesChange((values) => {
  camera.position.set(values.position.x, values.position.y, values.position.z)
})
```

Production playback:

```js
import projectState from './state.json'

const project = getProject('Rekindle cutscene', { state: projectState })
project.ready.then(() => sheet.sequence.play())
```

The guide's rotation example multiplies Theatre values by `Math.PI`. Only do that if the authored values are in those units. For cameras, use the units you authored.

## Verify

1. The exported JSON plays the camera move.
2. The production build does not include the studio.
3. Skipping the cutscene stops the sequence and restores gameplay camera control.
