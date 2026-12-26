# Unreal Engine 5.9 kit

The game's own cutscenes run in the browser. This kit is for making film versions of the same scenes in Unreal Engine 5.9 on your own computer.

**Not tested in Unreal.** It was written on a computer that cannot run Unreal. The Blender files were loaded back and checked, and the script was run against a stand-in for Unreal's Python tools. A line or two may need fixing the first time.

1. Unzip the kit and open `SandAndCrown.uproject`.
2. Choose **Tools > Execute Python Script** and pick `build_cutscenes.py`. It takes a while the first time.
3. Open **Content > Sand > Scenes**. Each scene has a level (`s5_Level`) and a sequence (`s5`). Open the level, then the sequence, and press play.
4. To save a video: **Window > Cinematics > Movie Render Queue**, add the sequence, press Render.

What you get: 18 scenes, 119 shots, every person with their moves, props in their hands, cameras, cuts and lights. The spoken lines are in `subtitles/`.
What you do not get: moving faces, the crowd, sound, voices and particles. Those are only in the browser game for now.
