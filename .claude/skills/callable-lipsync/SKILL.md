---
name: callable-lipsync
description: >
  Converts streaming speech into ARKit blendshape weights and head/neck motion in the
  browser. Use this to drive Rekindle's 34 Blender face shape keys on in-scene characters
  during dialogue and cutscenes.
---

# callable-lipsync

callable-lipsync is a small streaming speech-to-face model. Audio goes in, and ARKit weights plus head and neck rotation come out, in the browser. It is the best fit for Rekindle's in-scene faces because it returns weights you write onto morph targets.

- GitHub: https://github.com/callabledev/callable-lipsync
- License: Apache-2.0
- npm: `callable-lipsync` 0.6.0
- Install: `npm install callable-lipsync onnxruntime-web`

Rekindle shape keys from `unreal/rekindle/Art/faces.json`: jawOpen, mouthPucker, mouthFunnel, browInnerUp, mouthSmileLeft, mouthSmileRight, mouthFrownLeft, mouthFrownRight, mouthStretchLeft, mouthStretchRight, mouthPressLeft, mouthPressRight, mouthLowerDownLeft, mouthLowerDownRight, mouthUpperUpLeft, mouthUpperUpRight, browDownLeft, browDownRight, browOuterUpLeft, browOuterUpRight, cheekSquintLeft, cheekSquintRight, eyeSquintLeft, eyeSquintRight, eyeWideLeft, eyeWideRight, eyeBlinkLeft, eyeBlinkRight, noseSneerLeft, noseSneerRight, gazeLeft, gazeRight, gazeUp, gazeDown.

## How Opus 5.6 should invoke this

Invoke this skill when a Rekindle character speaks in the scene. Inspect the GLB morph dictionary first. Write a weight only when that morph name exists. ARKit output is 51 weights; Rekindle has 34 keys. Gaze names differ: Rekindle uses gazeLeft/Right/Up/Down, while ARKit uses eyeLook names, so map those explicitly. Do not use NVIDIA Audio2Face-3D.

## Usage

```js
import { LipSyncNode } from 'callable-lipsync/web';

const lip = await LipSyncNode.create(audioCtx, { model: 'tiny' });
speech.connect(lip.input);
lip.output.connect(audioCtx.destination);

const meshes = [];
gltf.scene.traverse((o) => { if (o.morphTargetDictionary) meshes.push(o); });

function applyFace() {
  const w = lip.weights();
  const f = lip.frame();
  if (!w) return;
  for (const m of meshes) {
    lip.names.forEach((name, i) => {
      const k = m.morphTargetDictionary[name];
      if (k !== undefined) m.morphTargetInfluences[k] = w[i];
    });
  }
}
```

`weights()` and `frame()` return null until the first frames arrive. Play `lip.output`, which is the same audio delayed by `lip.delay`. Neck rotation is in the FLAME frame at indices 106..108 and belongs on a bone, not a blendshape. Check rig axes: the model uses x across the face, y up, z forward.

`tiny` covers lips, jaw, cheeks, brows, blinks, gaze, head and neck. `nano` is smaller. Self-host model files with `base` instead of the jsDelivr default.

Offline:

```js
import * as ort from 'onnxruntime-web';
import { LipSync, Arkit } from 'callable-lipsync';

const model = await LipSync.load(ort, { model: 'tiny', base: '/models/tiny/' });
const arkit = await Arkit.load({ model: 'tiny', base: '/models/arkit/' });
const frames = await model.process(samples);
const weights = arkit.convert(frames[0]);
```

## Verify

1. Log morph target names on each face mesh.
2. Play one line and confirm jaw and lip shapes change with the audio.
3. Confirm the line is not played twice.
