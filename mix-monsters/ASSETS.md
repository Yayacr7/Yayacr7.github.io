# Asset record (where every picture, sound and font comes from)

| Asset | Where it comes from | License / terms |
|---|---|---|
| All 200 monsters, hats, accessories, habitat scenes, cauldron | Drawn at runtime by `js/renderer.js` / `js/habitat.js` (Canvas 2D) | Part of this project |
| `icons/*.png` (app icons, favicon, share picture, itch cover) | Rendered from the game's own monster drawings by `tools/make-icons.js` | Part of this project |
| Sound effects and music | Made at runtime with the Web Audio API (`js/audio.js`) | Part of this project |
| Font `fonts/fredoka-latin.woff2` | Fredoka by Milena Brandão, Latin subset | SIL Open Font License 1.1 (`fonts/OFL.txt`) |
| Emoji in buttons and decorations | The player's own device emoji font (not shipped) | Not distributed with the game |

No generative-AI image, sound or voice tools were used for anything shown or played in the game.

Checks run on the icons (create-game-assets skill, `asset_report.py`): exact sizes 512, 192, 180,
512 maskable, 32, 1200×630 and 630×500, all passed. All are full-bleed opaque images on purpose
(icons and covers need a background).

To remake the icons after changing a monster: start `python3 -m http.server 8765` in the repo root,
then run `node mix-monsters/tools/make-icons.js`.
