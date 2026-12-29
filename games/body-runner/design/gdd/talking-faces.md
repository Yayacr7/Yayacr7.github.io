# Talking faces and voices

> Status: built with stand-in voices.

## Summary
Every line is heard, and the speaker's mouth, brows, eyes and head move to that sound.

## Overview
155 lines (Bit 92, Ferra 52, Gran 10, Dot 1). 68 are used in every playthrough or are fixed barks; the rest are versions that depend on which cells were fed and how many.

## Player Fantasy
"They are talking to me."

## Detailed Design
- `voice/lines.mjs` holds each line, its feeling and its time limit. The id is made from speaker and words, so a changed word cannot play an old recording.
- Feelings are chosen by hand per line and passed to NVIDIA's network.
- The sound is the clock: the face reads its animation at the sound's current time.
- A line stays on screen at least as long as its sound. Skipping cuts the sound.
- The pose from the scene (happy, sad) stays under the speech.
- Voices can be switched off: the characters go back to murmurs and subtitles.

## Formulas
30 curve frames a second. Jaw = jawOpen × gain − mouthClose × 0.08. Gain: Bit 1.6, Ferra 1.5, Gran 1.5, Dot 1.6.

## Edge Cases
Voice still downloading or failing: murmur and subtitle for that line. Sound blocked by the browser: the game clock drives the face. Pause: sound and face stop together.

## Dependencies
Cutscene director; glTF character files; `voice/` pipeline (offline).

## Tuning Knobs
`GAIN` in `bake.mjs`; `emo` and `sec` in `lines.mjs`.

## Visual/Audio
mp3, one channel, 48 kbit/s, 1.9 MB in all, loaded in the background. Music drops while someone speaks.

## Game Feel
Lips and sound within a tenth of a second.

## UI Requirements
"Spoken voices" in Settings. Subtitles always.

## Cross-References
Art bible section 5; `docs/architecture/adr-0001-offline-lip-sync.md`; `voice/README.md`.

## Acceptance Criteria
See `production/epics/talking-faces/story-001-audio2face-pipeline.md`.

## Open Questions
Who records the real voices? Is a GPU run of NVIDIA's own SDK worth it (it would replace the CPU curves one for one)?
