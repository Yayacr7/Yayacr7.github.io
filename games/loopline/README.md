# Loopline

A time-loop heist for OpenGame. Each loop lasts 10-14 seconds. When it ends, that run
becomes an echo that replays beside you, exactly as you played it. Stack up to 8 of
yourself to get the loot out. Block a past loop (close a door on it) and it goes
off-script.

- Play the built copy: `dist/index.html` (served from any static server).
- Build: `npm install` then `npm run build` (esbuild bundles three.js and the OpenGame SDK into `dist/game.js`).
- Tests: `npm test` (simulation: every room solved at par, exact replays, replay codes, off-script)
  and `node tests/browser-test.mjs` (plays all three rooms in Chromium with real key presses,
  menus, replay codes, the five OpenGame desktop sizes, shader count, draw calls).
- OpenGame: `opengame check .` passes; `opengame.json` declares one leaderboard and four achievements.

## How it stays fast
- The simulation is integer-only at a fixed 60 ticks a second, so replays are exact on every
  machine and frame rate; drawing interpolates between ticks.
- Static walls, floor, trims and door frames are merged per material (one draw each).
- A fixed light set (one hemisphere, one sun) and every material compiled behind the loading cover;
  the program count does not change in play (checked).
- No full-screen post passes; the vignette is CSS. Pixel budget of 1920x1080 device pixels
  (1280x720 on Low), whatever the screen's pixel ratio.
- Auto quality lowers resolution first, then turns shadows off only during a rewind, with a notice.

## What was measured (headless Chromium, software rendering, no GPU)
- Per frame: 40-61 draw calls, about 4,000-6,000 triangles, 13-14 shader programs.
- Game JavaScript: about 0.1-0.2 ms update and about 1 ms to submit the frame, at 1920x1080.
- Real frame rate on a laptop GPU was NOT measured here (software rendering ran at 10-15 fps,
  which proves function only). OpenGame's own playtest measures it on deploy.

## Rooms
| Room | Loop | Par | Idea |
| --- | --- | --- | --- |
| The Lobby | 10 s | 2 | Hold a plate so a later you can pass the door |
| Laser Hall | 12 s | 3 | Door, then the laser plate behind it, then the loot |
| The Vault | 14 s | 3 | The vault plate opens V but locks the hall door and the shutter: time it |
