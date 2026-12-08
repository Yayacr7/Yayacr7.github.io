# MIX MONSTERS

A free, kid-safe browser game. You run a colorful Monster Lab: drag two monsters into the cauldron and they mix into a new one. Discover all **200 monsters** (12 starters + 188 mixes, including 10 Legendary and 12 Secret) and fill your Monster Book. Every monster comes with a funny personality and a short **Real Fact**.

Plain HTML, CSS and JavaScript. No frameworks, no build step, no server, no ads, no accounts, no outside requests (the Fredoka font is stored in `fonts/`).

## How to play

1. Press **PLAY**.
2. **Drag** two monsters from your shelf into the cauldron, or **tap** one and then another. You can also drop one monster straight onto another one.
3. New combination? The cauldron bubbles, then your new monster pops out. A mix you already know is instant. A wrong mix fizzles and gives you a hint.
4. Fill the **Monster Book**. Tap any card to see the monster, its recipe and its fact. Stuck? Spend Goo to reveal one ingredient.
5. Earn **Goo** by discovering monsters, playing the mini-games, finishing missions, the daily visit reward, and from your **Habitat**, where monsters slowly make Goo (it stops at 120, so there is no need to wait around).
6. Level up your lab to unlock new elements: Plant (Lv 2), Electric (3), Ice (4), Light (5), Music (6), Candy (7), Space (8), Time (9), plus new habitat themes.

Screens: Lab, Monster Book, Habitat, Mini-Games (Goo Catch, Monster Match, Mix Rush), Shop, Missions (3 rotating + 7-day visit reward), Trophy Shelf (47 trophies), Settings, and For Parents & Teachers.

Secret monsters have unusual recipes: mixing a monster with itself, or long chains. The **Daily Mystery Mix** shows a riddle that is the same for everyone on the same date, so classmates can solve it together.

## Polish details (v1.1)

Ten small details, added with the game-dev skills for game feel, save systems, game UI, game assets and itch.io publishing:

1. **Screen shake** that matches the size of the moment: a nudge for a known mix or a fizzle, a punch for a Legendary. It uses decaying "trauma" with smooth waves, moves only the picture (never the game), and always settles back exactly. Strength slider in Settings (0-100%). Off with Reduced motion.
2. **Wind-up before rare reveals:** the cauldron squashes for 0.14 s, then springs out (Epic, Legendary, Secret). The monster is saved instantly; only the picture waits.
3. **Goo counts up** with a green **+N** pop instead of jumping.
4. **Safer flashes:** never more than 3 per second (WCAG 2.3.1), and a **Gentle flashes** setting swaps the bright white flash for a soft tint.
5. **Safer saves:** every save has a version number, the last good save is kept as a backup copy, a damaged save loads the backup (and says so), old saves are upgraded step by step, and a save from a newer version of the game is never overwritten.
6. **Backup codes:** Settings → Back up my lab gives a code that holds the whole lab (no personal info). Restore a backup on another device or browser. Wrong or cut-off codes are refused with a clear message.
7. **Pause menu** in the mini-games: a Pause button, Esc or P, and it pauses by itself when you switch tabs or apps.
8. **Keyboard focus follows you:** when you change screens with the keyboard, focus lands on the new screen (mouse and touch players see no change).
9. **Real app icons and a share picture**, drawn from the game's own monsters (`icons/`, made by `tools/make-icons.js`), plus a web app manifest so the game can be added to a phone's home screen. Every asset's source is recorded in `ASSETS.md`.
10. **itch.io-ready build:** `python3 mix-monsters/tools/build-itch.py` makes an upload zip and checks it against itch.io's HTML5 rules. Step-by-step page setup and page text are in `ITCH.md`.

## Run it

Open `index.html` in a browser. That's it. It also works from any static web server:

```
python3 -m http.server 8765
# then open http://localhost:8765/mix-monsters/  (from the repo root)
```

## Host it free on GitHub Pages

1. Put the `mix-monsters` folder in a GitHub repository.
2. In the repository: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, pick your branch (for example `main`) and the `/ (root)` folder, then **Save**.
3. After a minute the game is at `https://<your-user>.github.io/<repo>/mix-monsters/`. (In this repository: `https://yayacr7.github.io/mix-monsters/` once it is merged into `main`.)

Netlify works too: drag the `mix-monsters` folder onto the Netlify "Deploy manually" page.

**itch.io:** see `ITCH.md` (needs your own itch.io account).

## Add a new monster

1. **`js/monsters.js`**: add one line to `MONSTER_DATA`:

   ```js
   ['bubble_bee', 'Bubble Bee', 'water', 'rare',
    'round|#ffd23f|#7fe0ff|big|smile|antenna|wings|stripes|bubbles',
    'Buzzes underwater. Hates popping.',
    'Real fact goes here. Keep it TRUE and well known.',
    'Optional riddle for the Daily Mystery Mix.'],
   ```

   The look string is `body|color1|color2|eyes|mouth|top|side|pattern|aura|accent?`. All allowed part names are listed at the top of `monsters.js`. Try a few combinations in `tests/sheet.html` (open it in a browser to see every monster on one page).

2. **`js/recipes.js`**: add its recipe: `['honey_buzz', 'water', 'bubble_bee'],`. Order doesn't matter. Every pair can only make one monster.

3. Check it: `node tests/data-test.js`. This checks that names, looks, facts and recipes are unique, that every part name exists, that secrets really have unusual recipes, and it simulates a player to prove every monster can still be reached with the level unlocks.

New elements go in `MM.ELEMENTS` (with the level that unlocks them). New shop items go in `MM.SHOP_ITEMS` in `js/shop.js` (hats and accessories also need a small drawing in `drawHat` / `drawAcc` in `js/renderer.js`).

## Files

| File | What it does |
|---|---|
| `index.html` | All screens |
| `css/style.css` | Look, layout, animations, phone/tablet/desktop sizes |
| `js/monsters.js` | Elements, rarities and all monster data |
| `js/recipes.js` | The fixed recipe table |
| `js/renderer.js` | Draws every monster from its parts with Canvas (cached) |
| `js/lab.js` | Shelf, drag & drop (mouse + touch), cauldron, mixing, reveal |
| `js/book.js` | Monster Book, filters, cards, hints, dress-up |
| `js/habitat.js` | Habitat scene, wandering monsters, Goo tank |
| `js/minigame.js` | Goo Catch, Monster Match, Mix Rush |
| `js/shop.js` | Shop items and buying |
| `js/progress.js` | XP and levels, missions, trophies, daily reward, daily mystery |
| `js/audio.js` | Sounds and music made with the Web Audio API, read-aloud |
| `js/storage.js` | Save/load in localStorage (safe when storage is blocked) |
| `js/ui.js` | Screens, header, toasts, popups, particles |
| `js/main.js` | Start-up, title, missions/trophies screens, settings, backup codes, tutorial, break reminder, sharing |
| `icons/`, `manifest.webmanifest` | App icons, share picture, itch.io cover, home-screen install |
| `tools/make-icons.js` | Remakes the icons from the game's own monster drawings |
| `tools/build-itch.py` | Builds and checks the itch.io upload zip |
| `ITCH.md`, `ASSETS.md` | itch.io page steps and text; where every asset comes from |

## Tests

```
node mix-monsters/tests/data-test.js        # 3,072 data checks
python3 -m http.server 8765 &               # from the repo root
node mix-monsters/tests/browser-test.js     # 209 browser checks (needs Playwright + Chromium)
node mix-monsters/tests/polish-test.js      # 52 checks for the v1.1 polish details
```

The polish test covers: shake moves and settles exactly, 0% and reduced motion turn it off, the wind-up timing, Goo count-up ending on the exact number, the 3-flashes-a-second limit, gentle flashes, the backup copy, loading a damaged save, upgrading a version-1 save, protecting a newer save, backup codes (copy on a desktop, restore on a simulated iPhone, wrong and cut-off codes refused), the pause menu (button, Esc, tab switch, clock stops), keyboard focus, every icon at its exact size, and the itch.io build passing its checks and running.

The browser test covers: the first-time journey, every one of the 188 recipes through the real mixing code, mouse drag & drop, real touch drag on a phone, keyboard play, fizzles and hints, saving after refresh, the Book, hints, dress-up, shop, habitat (tapping, capped Goo), missions, trophies, sharing, settings, the break reminder, reset, all three mini-games, the daily reward pausing (not resetting), the daily mystery, blocked storage, opening from `file://`, no requests to other websites, and 10 screens on 8 device sizes (no sideways scrolling, the lab fits on one screen, buttons at least 48px).

**Not tested:** real Safari, Firefox and Edge browsers (only Chromium is available in the test setup, so iPhones and iPads were simulated in Chromium), real touch hardware, a screen reader, and real kids. The facts were written from well-known general knowledge and were not checked one by one against official sources.

## Kid safety

No ads, no chat, no accounts, no personal info, no outside links, no real money, and no network requests. Progress stays in the browser's localStorage on that device. After 25 minutes of play a sleepy monster suggests a break. The daily streak only pauses if a day is missed; it never resets.

Font: Fredoka, SIL Open Font License (see `fonts/OFL.txt`).
