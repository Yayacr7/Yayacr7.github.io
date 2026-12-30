# Cheese Rider: a New York story

Play it: https://yayacr7.github.io/games/cheese-rider

Nico is a rat in New York City. He knows two rules: find food, and don't get stepped on. Then a wheel of cheese rolls into his life. Five chapters of five missions (subway, street, rooftops, bridge, and the race home before sunrise), a short talk before every mission, and an endless mode.

- **Bites:** he carries up to 3 bites of cheese. Tap in the air to eat one and hop again. Duchess takes one if she catches him.
- **Perfect landings:** land in the orange ring. Three in a row earns a bite.
- **Stars:** each mission has 3: finish it, get all 3 gold cheeses, finish with a full bag of bites. Stars open Swiss (8), Parmesan (20) and Mozzarella (38). `depth.js` runs all of this, the cheeses are in `ride.js`.
- **Hop:** tap for a small hop, hold for a big one. The landing spot shows where you come down: green is the next pad, blue is this one, red is a fall. **Steer:** the stick points where he goes, let go and he lines up with the next pad. Or A and D. **Walk and brake:** the stick, or W and S.
- **Turn too hard** and the cheese tips over. **Settings** (in the menu and while playing) has the controls, balance, brightness, camera and sound.
- `story.json` holds every line, camera shot, chapter and mission. `voices.json` moves the mouths.
- `game.js` runs the game, `scenes.js` plays the talking scenes, `missions.js` is what you have to do in each mission, `ride.js` is the cheese riding, `topple.js` is tipping over, `physics.js` is loose boxes and springy ears, `settings.js` is the settings area, `layout.js` places the city, `cast.js` is the actors, `sound.js` is the sound.
- Every model was made in Blender. The voices are stand-ins made with Kokoro, an open voice model, until the final recordings are added. The music and effects are original.
- To run it on a computer: `python3 -m http.server`, then open the address it shows.
