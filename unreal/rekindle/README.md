# Rekindle (working title)

Micah Dunn was Keepsake, until he let the city bury him. Six years later the grid goes down, his power comes
back, and every surge makes the dark city remember what it was. That light is also how the Hunter finds him.

> **Read this first.** This project has **never been compiled or opened in Unreal.** It was written on a machine
> without Unreal or a graphics card. The rules, story, shader maths and setup script are tested (see
> "Checks"), but expect a build error or two the first time. Send the **first** red error and it gets fixed.

## 1. What the PC needs
| | |
|---|---|
| Unreal Engine | 5.9, from the Epic Games Launcher |
| Visual Studio | 2026 (18.0+) or 2022 (17.14+), with **Desktop development with C++** and **Game development with C++**, and the Windows 11 SDK. VS 2026 18.10+ also needs the v14.50 LTSC toolset ([Epic's list](https://dev.epicgames.com/documentation/en-us/unreal-engine/setting-up-visual-studio-development-environment-for-cplusplus-projects-in-unreal-engine)) |
| Memory | Epic recommends 32 GB, and 8 GB on the graphics card |
| Graphics card | One with hardware ray tracing, for reflections of the far city |

## 2. Open it
1. Copy the `rekindle` folder to a short path, such as `C:\Dev\Rekindle`.
2. Right-click `Rekindle.uproject` > **Generate Visual Studio project files** (on Windows 11: Show more options).
3. Open `Rekindle.sln` (or `.slnx`), choose **Development Editor** and **Win64**, then press **Ctrl+Shift+B**.
4. When it succeeds, double-click `Rekindle.uproject`. It says the map L_Block is missing. That is expected.
5. **Tools > Execute Python Script...** > `Content/Python/rekindle_setup.py`. It makes the materials, imports the
   city and people, builds the level and films the twelve cutscenes. Wait for `[Rekindle] DONE` in the Output Log.
   Shaders keep compiling after that. Let them finish.
6. Press **Play**. The story starts by itself.

Running step 5 again rebuilds the materials, meshes and level. It **keeps** Level Sequences you have edited.

## 3. Play
| | Keyboard | Gamepad |
|---|---|---|
| Move, look | WASD, mouse | Sticks |
| Jump. Hold, then let go, for a boosted leap | Space | A |
| Sprint | Shift | RT |
| Hit. Three in a row, the third is heavy | Left mouse | X |
| Dodge on the ground, dash in the air | E | LB |
| Crouch, hide | C | B |
| **Surge** | F | RB |
| Skip a scene (hold) | Tab | Y |

Push into a wall to climb it. Run along one at speed to wall run.

**Fighting the Hunter.** Two red marks close in above his head before every swing. Dodge as they meet: a well-timed dodge
slows time for a moment and gives you surge energy. Three clean hits from him break your guard, and then he has you.
A surge close to him is a very heavy blow, but it raises the alert. You can put him down for six seconds and run. You
cannot beat him for good, and each time he gets up he is harder to put down.

Type these in the console (the ` key):
`rk.Step 9` jumps to a story step (0 to 21) · `rk.Style 0|1|2` drawn style off, subtle, full ·
`rk.SteppedFrames 0|1` · `rk.ReduceFlashes 0|1` for light-sensitive eyes

## 4. The story
Twelve scenes, 125 shots, 121 spoken lines, about 13 minutes, with play in between. Read `Story/SCREENPLAY.md`. Three of them (N1, N2, N3) and the openings of S3, S5 and S8 are Micah alone; the body motion for those (`ACT`), his change of clothes (`WEAR`) and the broken roof (`SLAM`) play only in the browser game so far.

`Story/rekindle.story` is the only file you write in. Shots look like `[CLOSE NADIA 75 f1.8 L push]`: size, who,
lens, aperture, side, camera move. After a change:

    python3 Tools/Story/compile_story.py

It places every camera, times every line, and refuses a shot where a face is hidden or a camera is in a wall.
Then delete that scene's `/Game/Cinematics/LS_...` and run the setup script again to refilm it.

**Edit it by hand in Sequencer.** Open `/Game/Cinematics/LS_S3`. Each shot is a real cine camera with keys for
position, focus and lens, and marks for every line, card and event. The game plays your version. Dialogue, title
cards and events still follow `story.json`, so keep the length the same.

**Motion art** (title cards, split panels, freeze-frame name strips, words, ink wipes, surge bursts, the lens
display) is drawn live by `Core/MotionArt.h`.

**Speech.** The stand-ins move their mouths to the words of each line, blink, glance and frown, using 34 shape keys made in
Blender. It reads spelling, not sound, so it is a placeholder for a real performance.

## 5. From stand-ins to the final look
Nothing below needs code. Give the asset this exact name and the game picks it up.

| Do this | How |
|---|---|
| **Real people** | Make a MetaHuman. Project Settings > Game > Rekindle > Cast Blueprints: add `MICAH` and pick it. Also `POSY`, `NADIA`, `CRANE`, `THEO`, `HAMID`. This is the biggest step up |
| Body acting | `/Game/Animation/Lines/S3_01_NADIA`, one per line. Idle: `/Game/Animation/Poses/MICAH_stand` |
| Face acting | `/Game/Animation/Faces/S3_01_NADIA`. MetaHuman Animator can make these from a recording |
| Voices | `/Game/Audio/VO/S3_01_NADIA`. Line names are in `story.json`. Until then you get subtitles only |
| Sounds | `/Game/Audio/SFX/surge`, `leap`, `dash`, `dodge`, `land_heavy`, `fight_swing`, `fight_hit`, `fight_heavy`, `fight_hurt`, `fight_miss`, `fight_perfect`, `fight_down`, `hunter_drop`, `city_dark`, `steam`, `subway_rumble`, `wind_high`, `oxygen_machine` and more: each scene's `sfx` events in `story.json` |
| Scanned walls and streets | Put a Megascans texture in `BaseColorTexture` and `NormalTexture` of the `MI_...` in `/Game/Materials`. `Tiling` 1 = repeats every metre |
| Scanned props | Drop them in the level. They join the memory effect without a special material |

Keep bought and scanned assets in `Content/Fab`, `Content/Megascans` or `Content/MetaHumans`. Git ignores those
folders, because this repo is public and the licence does not allow sharing the files. See `ASSETS.md`.

### Surge burst in Niagara
The surge already has its light wave and drawn burst. For dust and sparks, make a Niagara System `/Game/FX/NS_SurgeBurst`:
1. Start from an empty emitter. Add two float **User Parameters**: `Radius` and `Speed` (cm, cm per second). The game sets both.
2. Spawn Burst Instantaneous: 600. Life: `User.Radius / User.Speed`, plus 0.3 to 0.9 random.
3. Shape Location: Ring, radius 60. Add Velocity: From Point, `User.Speed` times 0.8 to 1.0.
4. Gravity -200, Drag 0.6, Collision on. Size 1 to 5 cm, warm white to blue. Turn off looping.

## 6. How it is built
| Part | Where |
|---|---|
| Memory, alert, movement, fight and speech rules, with no Unreal in them | `Source/Rekindle/Core/*.h` |
| Story: scenes, cameras, subtitles, missions | `Story/StorySubsystem` |
| Hero: sprint, leap, dash, climb, wall run, surge | `Player/RekindleCharacter` |
| Hunter: patrol, search, chase, ambush | `Hunter/` |
| Traffic, crowd, sounds | `City/CityLife` |
| Rooms, lamps, surges | `World/` |
| Shader code | `Shaders/*.hlsl` |
| City, people and storyboards in Blender | `Tools/Blender/`: `details.py` building parts and street furniture, `interiors.py` furniture and room props, `vehicles.py`, `people.py`, `city.py` puts them together |

One asset links code and picture: `MPC_WorldMemory`. Set its **PreviewAll** to 1 in the editor to see the whole city awake.

People: see `Tools/Blender/human/README.md`.

Rebuild the art: `python Tools/Blender/city.py -- export` and `python Tools/Blender/people.py -- export` (Python with `pip install bpy`).

## 7. Checks you can run without Unreal
    python3 Tools/Story/compile_story.py --check
    python3 Tests/setup_script_test.py
    g++ -std=c++20 -Wall -Wextra -ISource/Rekindle -o a.out Tests/story_rules_test.cpp && ./a.out
    g++ -std=c++20 -Wall -Wextra -o a.out Tests/world_memory_test.cpp && ./a.out
    g++ -std=c++20 -Wall -Wextra -ISource/Rekindle -o a.out Tests/fight_and_speech_test.cpp && ./a.out

The setup test uses a made-up `unreal` module. Class, property and enum names were looked up in Epic's 5.9 Python pages.

## 8. If something goes wrong
| You see | Do this |
|---|---|
| "Could not be compiled. Try rebuilding from source" | Build in Visual Studio (step 3) and read the first error |
| Script: "The C++ module is not loaded" | The build did not finish. Do step 3 first |
| Script stops at "axes" | The FBX importer turned the test box in a new way. Send the message |
| Everything is grey | That is the blackout. Press F, or set `PreviewAll` to 1 |
| Too dark or too bright | Select the **Look** volume > Exposure Compensation. The numbers were worked out on paper |
| Slow | `rk.Style 0`, Scalability: High, or turn off Hardware Ray Tracing in Project Settings |

## 9. Not done, or not known yet
- **Not seen by anyone:** the build, the look, cutscene quality in Unreal, how movement feels, frame rate.
- No voices, music or sound files. No body animation: stand-ins hold a pose and lean, in fights too, until MetaHumans
  and real animation replace them. Faces move by rule, not by performance.
- The fight was balanced with a simulated player. Nobody has played it.
- Bringing in the heads was written from Epic's documentation. If it fails, the still figures are used.
- The detailed buildings are heavy (about 6 million triangles on the block) and use exact collision. Nanite should
  draw them well, but the frame rate has not been measured.
- No save game. The story restarts from the beginning (`rk.Step` jumps ahead).
- The city is one level, without World Partition. Far Field lighting for the skyline needs that step.
- No interior cubemaps yet. Distant windows are a lit pattern without rooms behind them.
- "Rekindle" and "Keepsake" have not been checked for trademarks.
