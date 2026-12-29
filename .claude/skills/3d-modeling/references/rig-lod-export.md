# Rig, LODs and export

## Rig
- Bake down to the project's skeleton. At most 4 weights per point, adding up to 1, none empty.
- Three loops at every joint. Check arms up, deep crouch, full sprint and the widest action pose.
- 52 ARKit shapes with the standard names (`browDownLeft` ... `tongueOut`). Subtract whatever part of a shape the resting face already
  uses, or the lids will go through the eye. View each at full strength.
- Retarget moves by matching rest poses, scaling the hips by leg length, then planting feet. List the licence of each clip.

## LODs (starting points for a hero on the web)
| Part | Cutscene hero | Game | Far |
| --- | --- | --- | --- |
| Head | 25k triangles | 8 to 12k | 3k |
| Hair | 45 to 60k | 25 to 30k | 5 to 11k |
| Body and suit | 45k | 15 to 18k | 2 to 6k |
| Cape | 10k | 5k | 1k |

Load the hero set only when a cutscene or close-up needs it. Lock UV seams, borders and shape-key areas when simplifying.

## Textures
Bake at 4K, ship 2K and 1K. sRGB for colour, linear for normal and roughness. WebP is simple and small to download; KTX2 saves
graphics memory. Pack roughness into the blue channel of a two-channel normal map.

## Web file
glTF/GLB, +Y up, transforms applied, named shape keys. Compress with meshopt **or** Draco, not both. Quantise positions to 16 bits.
Write down the download size before and after.

## Shader match
Screens will not match Cycles by themselves. Copy the things that carry the look: rounded hair normals, scatter wrap on skin, dark
seam cuts, roughness differences. Then compare game screenshots with the same reference.
