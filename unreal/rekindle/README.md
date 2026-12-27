# Rekindle (working title) · Phase 1

You play a hero who faked his death. In a citywide blackout his powers come back. Every surge makes
the city *remember* him: grey, dead streets turn sharp, wet, lit and full of colour. That light is
also how the Hunter finds him.

**The one choice the whole game is built on:** you need the light to win, and the light is what gets you caught.

"Rekindle" has not been checked for trademarks or other games with that name. Do that before you show it publicly.

## Start it (Unreal Engine 5.9, Windows)

You need Unreal Engine 5.9 and Visual Studio 2022 or newer with "Game development with C++".

1. Copy the `rekindle` folder to a short path such as `C:\Dev\Rekindle`.
2. Right-click `Rekindle.uproject` > **Generate Visual Studio project files**.
3. Double-click `Rekindle.uproject`. When it asks to rebuild the `Rekindle` module, click **Yes**.
   (If that fails: open the solution, choose **Development Editor / Win64**, press **Ctrl+Shift+B**, copy the first red error.)
   The editor will say the map L_Block is missing. That is expected: step 4 makes it.
4. **Tools > Execute Python Script...** > `Content/Python/rekindle_setup.py`. Wait for `[Rekindle] DONE` in the Output Log.
5. Press **Play**. WASD, mouse, Space to jump, **F to surge** (gamepad: sticks, A, RB).

To see the restored block without playing: open `/Game/Materials/MPC_WorldMemory`, set **PreviewAll** to 1. Put it back to 0.

Safe to run step 4 again. It rebuilds the assets it made and every actor tagged `RekindleSetup`, so
duplicate anything you want to edit by hand.

## What is in Phase 1

| Part | Where |
|---|---|
| Rules of memory and alert, no Unreal in them | `Source/Rekindle/Core/WorldMemoryMath.h` |
| Surges, writes the MPC, restored % | `World/WorldMemorySubsystem` |
| Hunter alert meter and stages | `World/HunterAlertSubsystem` |
| Lamps that stutter on when the wave reaches them | `World/MemoryLight` |
| Area to restore | `World/MemoryBlockVolume` |
| Hero: walk, look, jump, surge meter | `Player/RekindleCharacter` |
| Test HUD | `UI/RekindleHUD` |
| Shader code used by the Custom nodes | `Shaders/*.hlsl` |
| Builds MPC, materials, level | `Content/Python/rekindle_setup.py` |
| Builds and exports the city block | `Tools/Blender/build_block.py` |
| Tuning numbers | Project Settings > Game > Rekindle |

## The re-render, in maths

`MPC_WorldMemory` is the only link between code and picture.

| Parameter | Type | Meaning |
|---|---|---|
| `Mem0`..`Mem7` | vector | xyz = centre of a remembered area, w = its radius (cm) |
| `Pulse` | vector | xyz = where the last surge started, w = ring radius now |
| `PulseIntensity`, `PulseWidth` | scalar | ring brightness 1 to 0, thickness (cm) |
| `EdgeSoftness`, `EdgeNoise` | scalar | width of the border, how ragged it is (cm) |
| `RestoredShare` | scalar | 0 to 1, free to use in any material |
| `PreviewAll` | scalar | editor only: 1 shows everything restored |

    t  = saturate((radius - distance(P, centre) + noise * EdgeNoise) / EdgeSoftness)
    M  = max over all 8 areas of t*t*(3 - 2t)          0 = blackout, 1 = remembered

`M_MemorySurface` (all block materials):

    BaseColor = lerp(grey(C) * (.41,.45,.50), C, M)
    Roughness = lerp(max(R, .85), R or puddle .04, M)
    Normal    = lerp((0,0,1), NormalTexture, M)
    Emissive  = EmissiveColor * EmissiveStrength * M

`M_PP_WorldMemory` (whole screen, before depth of field):

    Dark  = lerp(luminance(Scene), Scene, .18) * (.50,.57,.68)
    Final = lerp(Dark, Scene, M) + RingColor * Ring * RingBrightness

Because the second one works on the screen, **any scanned or bought asset you drop in joins the effect
with no special material.**

When all 8 areas are used, the nearest one grows to cover the new surge, so a restored place never goes dark again.

## Blender

    blender --background --python Tools/Blender/build_block.py -- export
    blender --background --python Tools/Blender/build_block.py -- render Art/Previews

- 1 Blender unit = 1 m, base at z = 0, front faces -Y, material slots named `MI_...`.
- The FBX files are already in `Art/FBX`; you only need this after changing the script.
- `SM_AxisCheck` is a lopsided box. The setup script measures it after import to learn how Unreal turned
  the axes, and stops with a message if the scale is wrong.

## What makes it look photoreal

Phase 1 is a lit stage, not final art. The wall materials are plain colours in Unreal (the brick pattern
in the Blender previews is made inside Blender and does not export). The biggest jump, in order:

1. Scanned brick, concrete and asphalt from Fab into `BaseColorTexture` and `NormalTexture` on the `MI_...` materials. UVs are 1 unit = 1 m.
2. Real props: bins, signs, wires, litter, trees.
3. The hero (Phase 4). A MetaHuman or a sculpt with scanned skin beats anything made in code.

## Checks you can run without Unreal

    g++ -std=c++20 -Wall -Wextra -o wmt Tests/world_memory_test.cpp && ./wmt
    python3 Tests/setup_script_test.py

The first tests the rules, compares the shader files with them, and plays the loop with the default numbers.
The second dry-runs the setup script with a fake `unreal` module.

Every Unreal class, property and enum the setup script uses was also looked up in Epic's 5.9 Python
reference (Dec 26, 2026). **The project has not been compiled or opened in Unreal yet**, because Unreal
was not available where it was written. Light and exposure numbers are paper estimates: tune by eye.

## Next phases

2. **Movement:** sprint, boosted leap, air dash, camera that reacts to speed.
3. **The Hunter:** Niagara pulse, the villain arrives at `OnStageChanged`, searches `GetLastSurgeOrigin()`.
4. **Hero and cutscene:** Blender character checklist and rig, animation, the blackout awakening in Sequencer.
5. **The full loop:** restore the block, survive the answer, win, lose, restart.
