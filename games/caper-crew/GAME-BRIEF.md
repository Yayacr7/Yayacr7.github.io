# Caper Crew: The Real Gem. Full brief for an AI helper

Written Jan 2, 2027 from the game's own code. Paste all of this into your AI chat, then attach screenshots.

## 1. What I want from you (the AI reading this)

You are a senior game designer and three.js developer. Help me take this game to a high level.

1. First tell me, in plain words, the 3 things holding the game back most, and why.
2. Then suggest improvements ranked by most fun for least work. For each: what changes, which decision or feeling it adds for the player, which files it touches, the risk, and how to test it.
3. Wait for me to pick before writing code.
4. When you write code, give small complete changes for the files named below, and keep the rules in section 2.

Do not assume you can see my code. Ask for a file when you need it. Say so when you are guessing. Do not invent player numbers, reviews or test results.

## 2. Rules that must stay true

- Kid-friendly. No violence, no scares, no way to lose. Guards only net a kid, and friends free them.
- Original characters, names, art and music. Do not copy Among Us, Fortnite, Roblox, GTA, Minecraft or any other game.
- Smooth on an ordinary laptop first; looks come second.
- Few words on screen. A 6 to 12 year old should understand it in the first minute.
- Same seed = same heist (the daily heist, ghost race and tests depend on it).
- No ads, no purchases, no accounts, no chat. Progress is saved on the device only.
- No outside requests at runtime: no CDN, no web fonts, no trackers.
- Keyboard, mouse and gamepad for OpenGame. Touch controls also work.

## 3. The game in short

A 3D cartoon museum heist. You control three kids and swap between them. Someone swapped the real gem for candy fakes. Sneak past robot guards, use clues to work out which of 4 gems is real, grab it, and race to the van with everyone.

- Genre: stealth, puzzle, action-adventure. Single player. A test player takes about 2 to 3 minutes per heist.
- Live at: https://opengame.io/g/hrtgcf8gjn
- Entered in OpenGame Game Jam #1 (Action & adventure). The judged version was locked on Dec 18, 2026, so changes now are for players, not judges.

### The crew
| Kid | Gadget | Sneaking skill |
|---|---|---|
| Pip | Lock picks: opens locked doors | Dash recharges faster (1.3 s, others 2.2 s) |
| Byte | Hacker tablet: lasers, gem camera, keypad | Guards take 1.6x longer to be sure they saw him |
| Mini | Fits through vents | Small and quick |

### How one heist goes
1. Pip picks the Security Room door (dial mini-game).
2. Byte hacks the computer (wire mini-game): lasers and gem camera off.
3. Collect 3 clue notes: Vault (Pip's lock), Art Wing (Mini's vent), Dino Hall (past a guard). Each rules out a gem, like "The real gem is NOT blue".
4. Pip opens the Gem Gallery. Grab the one gem that fits (claw mini-game). A fake pops into candy.
5. The alarm rings. Guards get sharper. Get all three kids to the van.
6. Bonus case: 4 staff in the Lobby say where they were. Camera log pages show one room was EMPTY. Whoever claimed that room lied. Name them after the getaway.

Mini-games: lock dial, wire matching, gem claw, keypad, vent crawl.

### The one building
About 91 x 70 m, flat, one floor. Gem Gallery, Vault and Dino Hall along the top; a long hallway; Security Room, Lobby and Art Wing below; Loading Dock with the van at the bottom left. **All five heists use this same building and nearly the same steps**, with a different sky and a new trick:

| Heist | New trick |
|---|---|
| 1 Sunny Hills Museum | 2 guards, learn the basics |
| 2 Moonlight Museum | 4 patrol guards, plus one standing watch in the Dino Hall |
| 3 The Watching Eye | The gem camera sweeps the room |
| 4 Double Lock | Vault needs Pip, then Byte; faster guards |
| 5 The Golden Vault | Gems are in the Vault, which has its own guard and camera |

### Stealth rules
- Guards see only inside their light: 5.2 m on Easy, 7.5 m on Tricky.
- Seen: the guard stares ("?!") for about 0.85 s on Easy, 0.6 s on Tricky, 0.5 s on Expert. Faster up close, slower at the edge of the light. Get out in time and it walks on.
- Otherwise it chases. Break its line of sight to shake it off (+10 coins, up to 3 times a heist).
- Only the kid you play can be seen. The other two copy your sneaking.
- Caught: that kid is stuck in a net and you take over another. Stand next to the net for 1.5 s to free them. After 8 s they go back to the van by themselves.
- Dash: a 0.28 s burst. Walking speed is 6.6 m/s.
- One surprise per heist: Lights Out (guards see less) or Shift Change (guards reverse their route).
- After the real gem is taken, guards see 0.9 m further and walk 10% faster.

### Rewards and replay
- Stars: escape, nobody caught, real gem first try.
- Score 0 to 5000: 1000 per star, 1000 for the case, up to 1000 for speed. Medals: Bronze 2000, Silver 3000, Gold 4000, Diamond 4600.
- Loot: 6 pieces a heist worth 10, 15 or 25 coins; the risky ones pay more.
- Crew Shop (bring 2): Decoy Duck 50, Smoke Puff 110, Sneaky Socks 140. Each upgrade is 150.
- 15 heist challenges; doing all of them unlocks a Gold suit. 3 golden ducks are hidden in each heist.
- XP levels unlock suit colours and hats. Levels beyond 7 give only titles.
- Ghost race against your own fastest run.
- Daily heist, the same for everyone, with 3 challenges and a streak.
- Ranked: Bronze, Silver, Gold, Platinum, Diamond (I to III), Master, then endless Legend. Never takes points away. New season each month.
- OpenGame leaderboards: best heist score, ranked season points.

### Finished but NOT live yet
These are built and tested, waiting for my OK to publish:
- **The Candy Mystery**: a story across the 5 heists. Someone called "S" trades candy for gems; a talking briefing before each heist, a note from S after each, a confession, and an ending where S turns out to be Professor Sprinkle, a lonely candy maker.
- Guards that search where they last saw you (Tricky and Expert).
- Expert level: an extra guard in most heists, longer sight, guards that look behind them.
- The Dino Hall guard that stands watch, with a free Decoy Duck to pull it away.
- New ranked tricks: look-back guards, double surprise, Art Wing guard, jumpy guards.

### Controls
WASD or arrows walk. Q/R turn the camera. E, Space or Enter act. 1/2/3 or Tab swap kids. F crew follow or wait. Shift dash. G and H gadgets. Esc or P pause.

## 4. How it is built

- JavaScript modules, three.js 0.181.0, esbuild, OpenGame SDK. No engine, no TypeScript, no model files: everything is drawn in code.
- Music and sounds are also made in code (WebAudio). No recorded audio or voices, only cartoon beeps.
- Look: toon shading, black ink outlines, chunky masked kids, rounded robot guards, sunset or night city outside. Walls near the camera sink to waist height.
- Built size: about 850 KB (index.html, game.js, style.css).

| File in games/caper-crew/src | Job |
|---|---|
| world.js | Map, rooms, doors, vents, guard routes, collision, sight, pathfinding |
| crew.js | All heist rules: kids, guards, nets, gadgets, clues, surprises. No drawing |
| levels.js | The 5 heists, staff, loot, shop, score, challenges, ranks |
| story.js | Story lines and notes |
| progress.js | XP, coins, unlocks, saves, ghost |
| view.js | three.js drawing: building, characters, camera, effects |
| main.js | Game loop, controls, menus, HUD, cutscenes, OpenGame SDK |
| minigames.js, audio.js | Mini-games; music and sounds |
| index.html, style.css | Page, menus, HUD |

- Build: `npm run build` makes dist/. Publishing is a separate step I approve each time.
- Tests: tests/logic-test.mjs (280 checks, a bot plays whole heists), tests/music-test.mjs (9), tests/browser-test.mjs (125, real key presses in Chromium). All passed on the newest build.
- Code: https://github.com/Yayacr7/Yayacr7.github.io/tree/claude/aaa-browser-game-opengame-5i0tw1/games/caper-crew (this branch has the newest version; the main branch is older)

Speed limits to respect (OpenGame): about 45 fps at 1920x1080 on an ordinary laptop, playable in 10 s. Now: 46 to 55 draw calls and about 250,000 triangles a frame. The game lowers its own quality when it runs slowly. **Its real speed on a laptop with a graphics card has never been measured.**

## 5. What real people said

- Classmates: the map was too small and they kept hitting walls (it has been made bigger since), it was not fun enough yet, and it should be more competitive.
- A Game Jam playtester liked the kids' abilities, the mix of mechanics and the investigation. They wanted better storytelling and better stealth difficulty (both built, not live yet).
- Me, earlier: it was hard to understand at first (arrows and tips were added).

No one has measured how many players finish a heist, come back or quit.

## 6. What I think it needs to reach a high level

These are opinions from the developer side, most important first.

1. **Five different places, not one building five times.** Heists 1 to 5 share a map and a step order, so by heist 3 a player has seen it. Give each heist its own layout and one toy only it has. Ideas: a rooftop greenhouse, a moving museum train, an aquarium with glass tunnels, a toy museum with conveyor belts.
2. **Kids who need each other at the same moment.** Now they take turns: Pip's door, then Byte's computer, then Mini's vent. Better: Mini holds a button while Pip crosses, Byte turns a camera while Mini runs. This is the game's most original idea and it is underused.
3. **More than one way in.** The steps are always the same. Let players choose: loud and fast, quiet and slow, or a hidden route found by exploring.
4. **Guards with personality.** All guards behave almost the same. Add 2 or 3 clear types, such as one that hears but cannot see, a sleepy one, and a fast one on a fixed track.
5. **A calmer screen.** Goal card, clues, tips, crew chatter, pace card, map, gadget buttons and messages can all show together. Show one thing at a time. The results screen is also a long list.
6. **A better camera and cleaner walls.** Big flat wall tops and nearby furniture fill part of the picture in tight places.
7. **Richer sound.** Real music and short recorded voices would lift it more than extra graphics. They need licences that allow this use.
8. **Proof from players.** Watch 5 kids play without helping. Write down where they stop, what they say, and whether they ask for another go. Measure the frame rate on a school laptop.

**Do not add more ranks, coins, badges or menus yet.** There is already plenty to collect. The heists themselves need more variety first.

Suggested first step: build ONE new heist in a new place, with one moment where two kids must work together, and test it with 5 kids before making more.
