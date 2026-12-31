# Epic: Talking Faces

> **Layer**: Core
> **GDD**: design/gdd/talking-faces.md
> **Architecture Module**: tools/a2f, audio, people
> **Status**: In Progress

## Overview
Give every voiced line a face from NVIDIA Audio2Face-3D, baked offline, and prove it against NVIDIA's own SDK when a card is available.

## Governing ADRs
| ADR | Decision | Engine Risk |
|---|---|---|
| ADR-0001 | Bake faces offline with Audio2Face-3D | LOW |

## Stories
| # | Story | Type | Status | ADR |
|---|---|---|---|---|
| 001 | [Audio2Face faces for all 240 lines](story-001-audio2face-faces.md) | Integration | In Review | ADR-0001 |
| 002 | [Compare with NVIDIA's SDK](story-002-compare-with-the-sdk.md) | Integration | Blocked: needs an NVIDIA graphics card | ADR-0001 |
| 003 | [Final voices](story-003-final-voices.md) | Config/Data | Blocked: Yaya chooses the voices and the price | ADR-0001 |
| 004 | [Micah's and Nadia's faces rebuilt](story-004-rebuild-micah-and-nadia.md) | Visual | In Review: Yahya approves both faces | ADR-0001 |

## Definition of Done
All three stories complete, TR-faces-001 to 007 ticked in the GDD, and Yaya has watched a scene and approved it.
