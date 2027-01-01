# Drop ForgeGUI pictures here

1. Save each picture with the exact name from `../PROMPTS.md`, as a PNG. Example: `power-surge.png`.
2. From `games/rekindle`, run `node tools/ui-kit.mjs import`. It checks the shape, the size and the see-through background, and says in plain words what is wrong with a picture it refuses.
3. Run `node build.mjs` and open the game. Each picture takes its place by itself; anything still missing keeps the drawn look.

`node tools/ui-kit.mjs status` lists what is still missing.

Only put pictures here that you made and may use in a game you sell. This folder is public.
