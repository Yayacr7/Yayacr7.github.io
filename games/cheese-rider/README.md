# Cheese Rider: a New York story

Play it: https://yayacr7.github.io/games/cheese-rider

Nico is a rat in New York City. He knows two rules: find food, and don't get stepped on. Then a wheel of cheese rolls into his life. Three chapters (subway, street, rooftops), four talking scenes, and an endless mode.

- **Hop:** tap for a small hop, hold for a big one. **Steer:** the stick, or A and D. **Walk and brake:** the stick, or W and S.
- `story.json` holds every line, camera shot and chapter. `voices.json` moves the mouths.
- `game.js` runs the game, `scenes.js` plays the talking scenes, `ride.js` is the cheese riding, `layout.js` places the city, `cast.js` is the actors, `sound.js` is the sound.
- Every model was made in Blender. The voices were made with Kokoro, an open voice model. The music and effects are original.
- To run it on a computer: `python3 -m http.server`, then open the address it shows.
