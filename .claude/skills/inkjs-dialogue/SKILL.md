---
name: inkjs-dialogue
description: >
  Plays branching interactive narrative with inkjs, the JavaScript port of inkle's ink.
  Use for Rekindle Story Mode choices, variables, and dialogue flow.
---

# inkjs-dialogue

inkjs runs ink stories in the browser. It can drive Rekindle's dialogue-heavy Story Mode: lines, choices, and story flags.

- GitHub: https://github.com/y-lohse/inkjs
- License: MIT
- npm: `inkjs` 2.4.1
- Install: `npm install inkjs`

Existing writing is under `unreal/rekindle/Story/` and `unreal/rekindle/Content/Story/story.json`. Reuse it. Do not invent plot.

## How Opus 5.6 should invoke this

Invoke this skill when playing or authoring branching dialogue. Compile ink to JSON, then load it with `Story`. Use tags or callbacks to start voice, camera, and lip-sync. Do not use ink variables for per-frame animation.

## Usage

```js
import { Story } from 'inkjs';

const storyContent = await fetch('story.json').then((r) => r.text());
const story = new Story(storyContent);

while (story.canContinue) {
  const line = story.Continue();
  showSubtitle(line, story.currentTags);
}

for (const choice of story.currentChoices) {
  showChoice(choice.text, () => {
    story.ChooseChoiceIndex(choice.index);
  });
}
```

`fetch` needs a web server because of CORS. Node can `import { Story } from 'inkjs'`. Strip a BOM if the compiled JSON has one. `ContinueMaximally()` returns all remaining text until a choice or the end.

## Verify

1. The story starts at the first line.
2. Each choice continues into the matching branch.
3. Speakers match the screenplay.
