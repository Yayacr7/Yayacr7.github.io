# Game Brief: Dreamrunner

## In your words
"Dreamrunner is a third-person 3D adventure game where players enter different dream dimensions. ... The world of dreams is breaking apart. Different dreams are colliding ... explore these dimensions, solve puzzles, collect Dream Fragments, defeat nightmare creatures, and discover why the dream world is collapsing. ... mysterious, beautiful, adventurous, and occasionally frightening. The central gameplay idea: Every dream dimension has different rules. The player must learn those rules to survive and progress."
"using these images." (two mood pictures: a pastel tower of stairs, arches, water channels and floating islands; a golden desert sky of floating rock islands, a sandstorm wall, a spired tower and a blue energy beam)

**Pitch:** Walk into broken dreams, learn each one's rule, and carry its three Dream Fragments back before the dreams collapse.

**Genre:** 3D third-person exploration / light puzzle adventure

**Controls:** WASD or arrows move, mouse looks (click the screen first), Space jumps, F or right click sends a light pulse, E holds a tether in the Amber Drift, Esc or P pauses. Phones: left stick, drag to look, Jump / Light / Tether buttons.

**Question:** Is learning a new rule in each dream (and using it to reach the fragments) fun?

**Hooks:** Each dream bends one rule: doors that lead somewhere else; a storm that breathes on a clock. Its creatures follow the same rule, so learning the dream also teaches you how to beat what lives there.

## Look and references
- The Threshold: a violet starry void, a round platform, the Dream Well and three gates.
- The Lilac Stair (from the pastel picture): pastel pink, lavender, blue and peach blocks with stairs, arched windows, water channels and waterfalls, floating islands and cubes, soft bloom.
- The Amber Drift (from the golden picture): low golden sun, floating rock islands over a sand sea, a turning sandstorm wall, a spired citadel on the horizon, a crackling blue tether beam.
- Not copied: no characters, buildings, names, logos or levels from any existing game; the two pictures were used only for colour and mood and are not stored in the repo (one is a screenshot of a commercial game).

## The dreams and their rules
- **The Lilac Stair:** doors never lead where they seem (3 door pairs: one loop, one to a floating isle, one from the isle to the tower top). The Hollows only move when you are not looking at them. Water channels carry you.
- **The Amber Drift:** lighter gravity; the storm breathes every 15 s (3 s warning, 3.4 s gust west). Shelter behind a storm stone or hold your tether to a blue crystal. Sand Hollows only move during a gust.
- **The Fault:** opens when all 6 fragments are in the Dream Well; a short reveal of why the dreams are falling (the prototype's ending).

## Goal & fail state
- Collect 3 fragments in each dream (a way back appears after the third), then enter the Fault.
- Hollows drain lucidity (5 diamonds; a fragment gives one back). At 0 you wake up and dream again from the dream's start; fragments are kept. Falling out of a dream only costs time.

## Features
- [x] Third-person hero (hooded runner, glowing scarf, lantern), camera that avoids walls
- [x] Hub + 2 dreams + ending, each with its own sky, light, fog, music chord
- [x] Door pairs, water currents, gusts with shelter, tether, low gravity, moving islands
- [x] Hollows with a rule each, light pulse to dispel them, lucidity
- [x] Rule card on entry, dream-voice lines, pause, woke-up, ending screens
- [x] Progress saved on the device, Continue / Start over, Graphics High/Low
- [x] Touch controls for phones and tablets

## Out of scope (later)
- More dreams (the colliding-dreams idea: two rule sets at once), bosses, story scenes, voice, a real map, gamepad.

## Avoid
- Copying any game's characters, levels or look; storing the reference pictures in the public repo.
