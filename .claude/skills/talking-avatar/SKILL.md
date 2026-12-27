---
name: talking-avatar
description: >
  Runs browser neural lip-sync with interviewflowai talking-avatar. Use for a Rekindle
  portrait overlay driven by a voice clip or stream. For in-scene Blender characters,
  prefer callable-lipsync, because this library owns its own canvas and expects Oculus visemes.
---

# talking-avatar

Talking Avatar turns speech into mouth shapes in the browser, with no server. It can give a Rekindle dialogue portrait lip-sync from any TTS clip, but it is a close-up avatar view rather than a driver for a character standing in the city.

- GitHub: https://github.com/interviewflowai/talking-avatar
- License: MIT, commercial use allowed
- npm: `@interviewflowai/talking-avatar` 0.3.2
- Install: `npm install @interviewflowai/talking-avatar three`
- `three` >= 0.160. ESM only.

## How Opus 5.6 should invoke this

Invoke this skill for a portrait dialogue widget. Do not use NVIDIA Audio2Face-3D. Rekindle's 34 face keys in `unreal/rekindle/Art/faces.json` are ARKit-style names, not Oculus visemes. Without visemes, this library's mouth will not move unless names are mapped and the required visemes exist.

## Usage

```js
import { AVATARS, TalkingAvatar } from "@interviewflowai/talking-avatar";

const avatar = new TalkingAvatar({
  container: document.getElementById("avatar"),
});

document.getElementById("start").onclick = () => {
  avatar.speak("/hello.mp3");
  // avatar.attachStream(mediaStream);
};
```

Custom morph names:

```js
new TalkingAvatar({
  container,
  avatarUrl: "/characters/micah.glb",
  morphTargets: {
    viseme_PP: ["LipsClosed"],
    viseme_aa: "MouthOpenWide",
    eyeBlinkLeft: "Blink_L",
    eyeBlinkRight: "Blink_R",
  },
});
```

Required visemes: `viseme_sil`, `viseme_PP`, `viseme_FF`, `viseme_TH`, `viseme_DD`, `viseme_kk`, `viseme_CH`, `viseme_SS`, `viseme_nn`, `viseme_RR`, `viseme_aa`, `viseme_E`, `viseme_I`, `viseme_O`, `viseme_U`.

Optional ARKit shapes: `jawOpen`, `mouthFunnel`, `mouthPucker`, `mouthRollLower`, `mouthClose`, `mouthPressLeft`, `mouthPressRight`.

The avatar plays the audio itself. Do not play the same line elsewhere. `speak` resolves when the clip ends. `dispose()` releases the canvas. Audio needs a user gesture first.

## Verify

1. The portrait mouth moves with the clip.
2. If a Rekindle GLB is used, log its morph names first and confirm visemes or a real mapping exist.
