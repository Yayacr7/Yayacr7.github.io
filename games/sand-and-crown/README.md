# Sand and Crown

A story game in the Colosseum. A bored Emperor locks a hundred people in his arena and promises the last one a wish. Cassia comes to find her brother and to end the games.

Play: open `index.html` from a web address (it cannot run by double-clicking the file).

**Fourteen games:** The First Hundred (sword fight), Rain of Arrows (bow), Thunder Wheels (chariots), The Great Wheels (wheel race), The Falling Floor, Night of Lions, The Dark (sneaking), The Panther (duel), The Climb (over fire), The Sleeper (stone giant), Champions of the North (three against three), The Flooded Arena (ships), The Battle of the War, The Last Two. Plus Endless Sands. **Eighteen story scenes, two endings.**

**Four ways to fight** (keys 1 to 4, C, the STYLE button, or the D-pad): Sword, Storm Fists, Stone Guard, Open Hand. The three bare-handed styles were acted out on video for this game; `blender/capture.py` turned the video into arm and body directions (`blender/moves.json`). The video itself is not in this folder. Footwork and the spinning kick were made by hand.

**The Ring:** one-on-one fights against nine rivals, first to win two rounds.

## Change it
- `src/styles.js` holds the styles and rivals, `src/ring.js` the Ring, `src/fx.js` the effects.
- `src/story.js` holds every line, pose and camera. `src/events.js` and `src/more.js` hold the games, `src/games.js` their order.
- `npm install`, then `node build.mjs` writes `game.js`, `index.html` and `style.css` here.
- Tests: `node tests/logic-test.mjs`, `node tests/browser-test.mjs`, `node tests/story-test.mjs 0 19` (a robot plays the story).

## Models
The people, faces, animals, props and Colosseum are made by the Python scripts in `blender/` with Blender 5.3.1. `unreal/` is a kit that rebuilds the scenes in Unreal Engine 5.9; it has never been run in Unreal.

## Credits
- Body and face base shapes, skins, eyes and hair come from the MakeHuman community data (CC0 1.0): Data Collection AB, Joel Palmius, Jonas Hauquier; hair by Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski and others.
- Fonts: Cinzel and Alegreya Sans (SIL Open Font License).
- three.js (MIT), meshoptimizer (MIT).
- Music and sounds are made in code. The story, names and people are made up.
