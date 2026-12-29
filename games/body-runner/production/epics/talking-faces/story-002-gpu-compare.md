# Story 002: Compare with NVIDIA's own SDK on a GPU

> **Epic**: Talking faces
> **Status**: Blocked — BLOCKED: needs an NVIDIA GPU machine
> **Layer**: Presentation
> **Type**: Integration
> **Estimate**: M

## Acceptance Criteria
- [ ] The SDK (commit 1ca0f02) builds and runs on a machine with CUDA 12.8+ (12.x) and TensorRT 10.13+ (10.x)
- [ ] The same 155 wavs go through it, and each curve is compared with `voice/curves/`
- [ ] If they differ in a way you can see, the SDK's curves replace ours and the game is rebuilt

## Out of Scope
Unreal plugin. Audio2Emotion (needs a licence click by Yaya on Hugging Face).
