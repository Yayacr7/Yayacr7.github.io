# Asset Specs — System: Talking Faces

> **Source**: design/gdd/talking-faces.md
> **Art Bible**: design/art/art-bible.md
> **Generated**: 2026-12-29
> **Status**: 4 assets specced / 0 approved / 0 in production / 3 done

No image prompts here: these assets are movement, made from sound.

## ASSET-001 — Face performances
| Field | Value |
|---|---|
| Category | Animation |
| Dimensions | one animation a line, 30 frames a second, 240 lines |
| Format | glTF binary (`.glb`): 52 ARKit weights, 16 tongue weights, jaw turn and shift, two eyes |
| Naming | `games/rekindle/faces/<pack>.glb`, animations named by the line's key |

**Description:** what NVIDIA's network and our port of its solver give, before any fitting to our models. Opens in Blender or any glTF reader; it holds no model.
**Art Bible anchors:** §5, mouths move from the voice.
**Status:** Done

## ASSET-002 — Playable face tracks
| Field | Value |
|---|---|
| Category | Animation |
| Format | gzip, one byte a value, 53 shapes + 3 neck + 2 eyes |
| Naming | `games/rekindle/assets/voice/<pack>.bin` beside `<pack>.mp3` |
| Budget | 2 MB for all packs |

**Description:** ASSET-001 fitted to our lips and tongue. What the game downloads.
**Status:** Done

## ASSET-003 — Tongue shapes
| Field | Value |
|---|---|
| Category | 3D |
| Format | two morph targets, `tongueUp` and `tongueBack`, made from `tongueOut` when a face loads |
| Budget | no extra download |

**Description:** the tip rises toward the roof of the mouth for l, t, d and n, and draws back for k and g. It must never show through teeth or lips.
**Status:** Done

## ASSET-004 — Final voices
| Field | Value |
|---|---|
| Category | Audio |
| Format | 24 kHz mono, one file a line, no music or room behind it |
| Count | 240 lines, 7 speakers |

**Description:** real performances to replace the computer stand-ins. Faces rebuild from them with one command each.
**Status:** Needed (Yaya decides who and at what price)
