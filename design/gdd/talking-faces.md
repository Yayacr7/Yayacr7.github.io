# Talking Faces

> **Status**: In Review (Yaya has not approved it yet)
> **Last Updated**: 2026-12-29
> **Implements Pillar**: 2, People first

## Summary
Every voiced line has a face made from its own sound: lips, jaw, tongue, cheeks, brows and small darts of the eyes.

## Overview
NVIDIA Audio2Face-3D listens to each recorded line once, on our computer. The result is stored beside the sound and played with it.
The game adds what the sound cannot know: whom the person is looking at, the mood of the line, blinking, breath.

## Player Fantasy
You forget to read the subtitles.

## Detailed Design

### Core Rules
1. A face belongs to a line, a speaker and a recording. New recording, new face.
2. Mouth, jaw and tongue come only from the voice.
3. Cheeks, nose, brows and lids add to the line's mood.
4. Where the person looks and when they blink belong to the scene. The voice adds small darts of the eyes on top.
5. Nods and tilts of the head come from callable-lipsync, because Audio2Face gives none.
6. The feeling given to the network comes from the script's mood, not from guessing at the voice.

| Mood in the script | Feeling given to Audio2Face |
|---|---|
| calm | none |
| warm | joy .45 |
| hurt | sadness .5, grief .2 |
| hard | anger .5 |
| shout | anger .7, fear .2 |

| Speaker | NVIDIA face listened with |
|---|---|
| Nadia, Posy | Claire |
| Micah, Theo, people in the street | James |
| Crane, Hamid | Mark |

### States and Transitions
| State | Mouth | Goes to |
|---|---|---|
| Silent | mood only | Voiced when a line with sound starts; Spelled when it has none |
| Voiced | the baked face, on the sound's clock | Silent, over about a fifth of a second |
| Spelled | shapes from the letters (TalkingHead) | Silent |

### Interactions with Other Systems
- **Cutscenes** start the line and wait for the sound, so the picture follows the voice.
- **Models** supply the 52 ARKit shapes. Two tongue shapes are added when a face loads.

## Formulas
- **Time in the track:** `frame = (t + gap - lead) * fps`, with gap .32 s, lead 0, 30 frames a second; frames in between are mixed.
- **Lips:** `mouthClose = clamp01((theirs - ours) / close)`. `theirs` is how far NVIDIA's lips part in this frame (mm), `ours` how far ours
  would without mouthClose, `close` what one whole mouthClose does to ours (about -38 mm). Pressed lips count as -1.5 mm at most. Example: theirs 5, ours 24 gives .5.
- **Cheeks:** `cheekPuff` is multiplied by .33, chosen by eye.
- **Tongue up:** `tipUp + .8 up + .5 rollUp - .25 down - .25 tipDown`. **Back:** `.7 in`. Both held to 0 to 1. First guesses, chosen by eye.

## Edge Cases
- **Sound blocked or missing:** the letters move the mouth.
- **Line cut off:** the mouth lets go smoothly, the sound fades.
- **A line changed in the script but not recorded:** it has no face; `tests/a2f-test.mjs` names it.
- **People in the crowd:** no tongue or teeth are modelled, so those shapes do nothing.

## Dependencies
Voices and sound (hard). Models with ARKit names (hard). Script moods (soft: calm if missing).

## Tuning Knobs
| Knob | Where | Safe range | Too much |
|---|---|---|---|
| Feelings by mood | `MOODS`, `run.py` | 0 to .7 | the same grimace on every line |
| Cheek puff | `PUFF`, `bake.mjs` | .2 to .5 | swollen cheeks |
| Tongue weights | `tongueOf`, `bake.mjs` | 0 to 1 | tongue through the teeth |
| Tongue lift | `tongue()`, `people.js` | .2 to .4 | tongue through the palate |

## Visual/Audio Requirements
ASSET-001 to 003 in `design/assets/specs/talking-faces-assets.md`.

## Game Feel
Lips meet on m, b and p. Vowels open as wide as the voice is loud. Never two mouths fighting: one source at a time.

## UI Requirements
None. Subtitles stay.

## Acceptance Criteria
- [x] TR-faces-001: every spoken line has a face made from its own recording, as long as the sound.
- [x] TR-faces-002: the packs the game plays hold those faces, frame by frame.
- [x] TR-faces-003: our lips part as far as NVIDIA's do and do not pass through each other.
- [x] TR-faces-004: tongue and eyes move with the voice in the running game.
- [x] TR-faces-005: players download no model, and all face tracks together stay under 2 MB.
- [x] TR-faces-006: licence texts and NVIDIA's notice are in the game's folder.
- [ ] TR-faces-007: the result is compared with NVIDIA's own SDK on an NVIDIA card.

## Open Questions
- How close is our port to the SDK? Needs a graphics card (story 002).
- Which voices will be final? Yaya decides.
