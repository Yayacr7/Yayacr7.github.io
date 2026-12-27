---
name: talking-head
description: >
  Adds TalkingHead, a Three.js GLB class for lip-sync, moods, and blendshape playback.
  Use it for Rekindle dialogue when the avatar rig matches, including avatarOnly mode
  inside an existing scene. Not for CUDA Audio2Face.
---

# talking-head

TalkingHead is a browser JavaScript class that lip-syncs a full-body 3D GLB avatar and can play blendshape animation in time with audio. It can improve Rekindle cutscene dialogue when the character rig and blendshapes match what it expects.

- GitHub: https://github.com/met4citizen/TalkingHead
- License: MIT
- npm: `@met4citizen/talkinghead` 1.8.2
- Install: `npm install @met4citizen/talkinghead`
- Import name used by the README: `talkinghead`

The avatar must have a Mixamo-compatible rig and ARKit and Oculus viseme blend shapes. Rekindle stand-in faces may not have that rig. If they do not, drive the 34 shape keys with callable-lipsync instead.

## How Opus 5.6 should invoke this

Invoke this skill for dialogue acting, moods, or authored blendshape timelines. Use `avatarOnly: true` so TalkingHead does not create a second renderer inside the Rekindle scene. Check the rig before loading a Rekindle GLB.

## Usage

```javascript
import { TalkingHead } from "talkinghead";

const head = new TalkingHead(container, {
  avatarOnly: true,
  avatarOnlyCamera: camera,
  lipsyncModules: ["en"],
});

await head.showAvatar({
  url: "./avatars/micah.glb",
  body: "M",
  avatarMood: "neutral",
  lipsyncLang: "en",
});

scene.add(head.armature);

const clock = new THREE.Clock();
function animate() {
  head.animate(clock.getDelta() * 1000);
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);
```

Authored blendshapes in sync with audio:

```javascript
head.speakAudio({
  audio: audio,
  anim: {
    name: "blendshapes",
    dt: [33, 33, 33],
    vs: {
      "jawOpen": [0, 0.2, 0.4],
    }
  }
});
```

Direct control: `head.setFixedValue("jawOpen", 1)`. Set it back to `null` to resume normal animation. `head.setMood("happy")` changes mood.

callable-lipsync can drive TalkingHead with `driveTalkingHead(head, lip)` from `callable-lipsync/talkinghead`.

## Verify

1. The GLB loads and the armature appears in the Rekindle scene.
2. A spoken line moves the mouth.
3. If the rig is incompatible, stop and use callable-lipsync rather than forcing the loader.
