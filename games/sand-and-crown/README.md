# Sand and Crown

A story game in the Colosseum. A bored Emperor locks a hundred people in his arena and promises the last one a wish. Cassia comes to find her brother and to end the games.

Play: open `index.html` from a web address (it cannot run by double-clicking the file).

**Eight games:** The First Hundred (sword fight), Rain of Arrows (bow), Thunder Wheels (chariots), The Falling Floor, Night of Lions, The Flooded Arena (ships), The Battle of the War, The Last Two. Plus Endless Sands. **Eleven story scenes, two endings.**

## Change it
- `src/story.js` holds every line, pose and camera. `src/events.js` holds the eight games.
- `npm install`, then `node build.mjs` writes `game.js`, `index.html` and `style.css` here.
- Tests: `node tests/logic-test.mjs`, `node tests/browser-test.mjs`, `node tests/story-test.mjs 0 19` (a robot plays the story).

## Models
The people, faces, animals, props and Colosseum are made by the Python scripts in `blender/` with Blender 5.3.1. `unreal/` is a kit that rebuilds the scenes in Unreal Engine 5.9; it has never been run in Unreal.

## Credits
- Body and face base shapes, skins, eyes and hair come from the MakeHuman community data (CC0 1.0): Data Collection AB, Joel Palmius, Jonas Hauquier; hair by Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski and others.
- Fonts: Cinzel and Alegreya Sans (SIL Open Font License).
- three.js (MIT), meshoptimizer (MIT).
- Music and sounds are made in code. The story, names and people are made up.
