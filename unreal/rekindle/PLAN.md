# Rekindle plan (approved December 27, 2026, story first)

Yahya's order of importance: **1. story and dialogue-heavy cutscenes, 2. movement, surges, Hunter, interiors and a living
city, 3. the photoreal and drawn look.** The sections below the table are the original design notes.

| Part | Written | Seen running in Unreal |
|---|---|---|
| Nine scenes, 121 lines, Level Sequences, motion art, lens display | Yes | No |
| Movement: sprint, leap, dash, climb, wall run | Yes | No |
| Hunter: search, chase, ambush, losing him by hiding | Yes | No |
| Buildings A, B and C with rooms that remember | Yes, C as a lobby only | No |
| Traffic, crowd, sound hooks | Yes, no sound files | No |
| Skyline that wakes with the block | Yes | No |
| Clothed Blender stand-ins | Yes | No |
| MetaHumans, performances, voices, Megascans, Niagara dust, interior cubemaps, World Partition, saving | No | No |

**Next, on the GPU PC:** build, run the setup script, play, send the first error or a capture. Then the look gate on Micah's
flat (S0) and the roof (S3), then a MetaHuman Micah, then voices.

## Look target: photoreal world, comic-book power
Replaces the earlier "zero comic gloss" target (Yahya, Dec 27, 2026).

**One rule: the world is real, his power is drawn.** Models, surfaces, light, skin, hair and clothes are
photoreal. Ink, halftone, bold colour and stepped frames are a layer on top, driven by the surge.
This is an original look inspired by the Spider-Verse films' techniques. No characters, logos, suits,
lettering, shots or frames from those films, or from any Marvel game or comic.

### How strong the style is
Strength is one number, 0 to 1. First guesses, to be tuned in Unreal:

| Moment | Strength | What you see |
|---|---|---|
| Blackout | 0.1 | Real, dark, muted. Ink only in the deepest shadows |
| Surge peak (about half a second) | 1.0 | Impact burst, halftone wave, strong rim light, stepped frames |
| Remembered street | 0.3 | Crisp and real, bold colour contrast, fine halftone in shadow edges |
| Fast movement | 0.4 | Rim light and short ink speed accents at the screen edge |
| Hunter close | 0.6 | His own colour, and rougher, scratchier ink |
| Cutscene close-ups | 0.1 to 0.2 | Skin, eyes and cloth stay clean |

### The style pieces
| Piece | How in Unreal 5.9 | Limit |
|---|---|---|
| Colour contrast | Coloured lights in the scene first, light grade second. Cold blackout, warm remembered street, one separate colour for the Hunter | Skin stays natural |
| Halftone and ink shadows | Post-process material reading scene light and depth; shadows only | Never on faces in close-up; no outline around everything |
| Rim light | Real lights on the hero, plus a small mask-driven boost during surges | Off when nothing nearby could light him |
| Impact bursts | Niagara: drawn shapes on the wave front, mixed with real dust, sparks and litter | About half a second; no words copied from comics |
| Stepped frames | Hero and Hunter poses held at 12 or 15 a second in cutscenes and at surge peaks | Camera, controls and world stay at full frame rate |
| Colour offset | Slight print-style shift at the wave front only | Never on the whole screen |

Settings: Comic style Off / Subtle / Full, Stepped frames on / off, Reduce flashes on / off.
Bursts are limited to 3 flashes a second at most.

### The photoreal layer underneath
| Area | Do | Do not |
|---|---|---|
| Surfaces | Scanned brick, concrete, asphalt; grime where water runs, chipped edges, patched road, gum, stains, faded paint | Clean or repeating walls, same dirt everywhere |
| Wet street | Wet asphalt sheen, puddles in dips and gutters, some rough dry patches | One even mirror across the whole road |
| Light | Real lamp colours and brightness, light only from things you can see, soft shadow, true blacks with detail | Neon everywhere, rim light with no reason to be there, heavy bloom |
| Camera | Real lens lengths, natural depth of field, slight grain, gentle highlight roll-off | Strong lens flare, whole-screen colour fringing, heavy vignette |
| Skin | Subsurface scattering, pores, uneven colour, stubble, small marks, dry and oily areas | Smooth, even, waxy skin |
| Eyes | Wet line, soft shadow from the lids, slight redness, tiny constant movement | Glowing or oversized irises |
| Hair | Strand groom with flyaways, uneven hairline, fine face hair | Solid cap, perfect shine |
| Clothes | Everyday jacket, hoodie, shirt, denim, boots; weave, seams, pilling, creases at elbows and knees, layers that slide | Skin-tight body paint, plastic armor, spotless cloth |
| Skyline | Dense towers to the horizon (see The city below) | Flat backdrop, empty sky, copied landmarks |
| Motion | Weight, starts and stops, uneven breathing, tired posture | Floating, constant hero poses |

## The city: massive to look at, one block to play
You play one block. The city around it runs to the horizon. All distances are first guesses, to be tuned in Unreal.

| Ring | Distance | What it is |
|---|---|---|
| 0 Playable block | 0 to 100 m | Full detail, collision, props, street life, readable shop interiors |
| 1 Canyon | 100 to 400 m | Full modular towers on every side, streets that carry on, parked traffic. No entry |
| 2 District | 400 m to 2 km | Same modular kit, fewer props, denser and taller, varied roofs |
| 3 Horizon | 2 to 8 km | Merged low-detail towers in haze, bridges, cranes, red roof lights |

- **Height:** walk-ups and shops at street level, 20 to 40 floors behind them, a few towers of 60 or more.
  Setbacks, water towers, plant rooms and spires, so no two rooflines match.
- **Modelled on New York City:** see the next section. Style and layout, not copies of named buildings.
- **Streets are closed off by the story** (stalled traffic, police barriers, dark tunnels), not invisible walls.
- **Views are planned:** street level looking up, the fire escape gap, and the rooftop reveal, where the whole city opens up.

### New York reference: Manhattan canyons
| Part | What we build |
|---|---|
| Layout | Straight grid: a wide avenue (about 30 m wall to wall) crossed by narrow side streets (about 18 m). Sizes from general knowledge, to be checked against city maps |
| Canyon walls | Buildings touch and meet the pavement, with almost no gaps. Sky is a strip overhead |
| Mix on every block | Brick walk-ups (5 to 6 floors), stone and brick high-rises with stepped setbacks, modern glass towers behind and between them |
| Old details | Fire escapes with ladders, stone cornices, arched entries, painted brick wall signs, stoops, cellar doors |
| Rooftops | Wooden water towers, tar roofs, stair huts, vents, AC units, parapets, antennas. This is also the climbing route |
| Avenue props | Yellow cabs, buses, delivery bikes, food carts, newsstands, hydrants, mailboxes, bins and bag piles, scaffolding sheds, subway entrances, hanging traffic lights |
| Steam | Manhole steam, striped steam stacks, cellar vents, lit from behind by headlights |
| Light | Warm sodium-style lamps, shop windows, big billboards and a stacked-screen corner |

- **Reads as New York, but is ours:** no exact named skyscrapers, no real brands, agency badges or transit logos.
  Every sign and billboard is made up. Cabs and carts are our own designs.
- **Bustling, inside a blackout:** the avenue is full from the start, but stopped: stalled cabs, people with phone lights
  and torches, carts lit by gas flames. A surge gets it moving: signals change, screens wake, steam and traffic return.
- **Warm lights and billboards are the reward**, the same rule as the skyline. In the blackout the billboards are dark,
  with only their shapes against the sky. Headlights, flames and moonlight keep the street readable.
- **Billboards carry the hybrid look:** halftone and bold print colour belong there naturally. One is his faded memorial poster.
- **The moon sits low at the end of the avenue**, straight down the canyon, for the opening shot.

### Buildings you can enter
Three key buildings on the playable block, each with a different job. Every other door is shut for a visible
reason (shutters, chains, scaffolding), never a door that looks open and is not.

| Building | What you can enter | Why it is there |
|---|---|---|
| A. Brick walk-up (built first) | Entry hall, full stairwell, 2 flats, fire escape windows, roof with water tower | His old home. First safe climb to the rooftops |
| B. Stone high-rise | Lobby, stairwell and lift shaft, one office floor, setback terrace, roof | Fast way up, and a place to hide from the Hunter |
| C. Glass tower | Tall lobby, mezzanine, one open upper floor behind glass | The big reflection scene. The Hunter can see you through the glass |

Floors between the open ones are passed on the stairs behind locked doors, so a tall building needs few finished floors.
Order: A alone must work and hold its frame rate before B, and B before C.

**Going in with no cut**
- Real doors and real windows. No loading screen, fade or teleport.
- The interior loads while you are still outside, at least 2 seconds before you could reach it at full air-dash speed.
  If it is not ready the door sticks for a moment: he shoulders it open. You never see an empty room.
- Entries bend (vestibule, stair turn), so the whole interior is never in view from the street.
- The camera moves closer indoors and never passes through walls. Exposure shifts slowly, like eyes adjusting.
- Ways in and out at speed: a door, a fire escape window, the roof hatch, a leap out of an upper window.

**World memory indoors**
- One wave, inside and out. It passes through walls at the same speed and lights the building window by window from the street.
- Blackout rooms are dust sheets, dim shapes and torchlight. A remembered room gets its furniture detail, wallpaper,
  family photos and lamp light back. The style layer stays low indoors (about 0.2) so rooms feel real.
- **Rooms hold the story.** His flat remembers him: a coat on the hook, a photo, a voicemail.
- **Indoors is the quiet option.** A surge in a windowless stairwell should alert the Hunter much less than one on the
  avenue. A room with windows leaks light and costs more. First guess: 30% and 70% of a street surge.
- The block's progress adds these rooms, but the block can be finished without visiting every room.

**Which rooms are real and which are fake**
| Where | Rooms behind the glass |
|---|---|
| Buildings A, B, C, open floors | Real rooms, streamed in |
| Other windows on the playable block | Fake-depth rooms (interior cubemaps), with a few real shallow shop displays |
| Rings 1 and 2 | Fake-depth rooms only, several room pictures, mixed blinds and lamp colours |
| Ring 3 | Lit window pattern only, no depth |

A fake room can turn into a real one only while its blind is down or the window is out of view, so there is no visible pop.
Fake rooms read the same world-memory value, so they wake with the wave too.

**How Unreal does it (from Epic's docs, not yet run by us)**
- World Partition loads cells around the player. Interiors go on their own smaller grid, so street props and rooms load separately.
- Each building is a Level Instance. Runtime Data Layers (unloaded, loaded, activated) let a room be in memory but hidden,
  ready before you reach the door.
- A streaming source placed ahead of a fast-moving player starts loading early.
- Interior cubemaps are a common Unreal technique. The exact 5.9 material function was not found in Epic's docs, so check it in the editor.

**What must change in the Phase 1 code (found by reading it)**
1. Only 8 remembered areas exist, and when full the nearest one grows. Indoors that would wake rooms you never visited.
   Rooms need their own saved list, separate from the street's 8.
2. Lamps start dark and flicker on when they load. A streamed room would replay the flicker each time you return.
   A lamp that loads into a remembered room must start fully lit.
3. The restored area counts only the street and fronts. It needs the open rooms and roofs added.
4. Alert cost is the same everywhere. It needs an indoor and window factor.
These are plain rules, so they can be written and tested here before Unreal. Not written yet.

**Interior test (added to the look gate)**
- Ten runs from the street to the roof of A at full speed: no loading stop, no empty room, no visible swap.
- Leave and come back: a remembered room is still remembered.
- Frame rate at the doorway, where street and interior are both loaded (the worst spot).

### Building surfaces
| Surface | Must have |
|---|---|
| Glass facades | Panels tilted slightly differently so reflections break up, dirt at the edges, blinds, rooms with depth behind |
| Limestone and terracotta | Carved edges, soot under ledges, bird marks, chipped corners |
| Brick | Real mortar depth, repairs, soot, water marks under sills |
| Steel | Brushed and painted types, rust at joints, rivets or weld lines |
| Weathered concrete | Board marks, cracks, rain streaks, darker base |
| Window interiors | Fake-depth rooms far away, real rooms in 3 key buildings (see Buildings you can enter) |
| Wet asphalt | Wet sheen with puddles in dips and gutters, rough dry patches left so it is not one big mirror |

### The skyline is part of the game
In the blackout the whole city is dark: moonlit outlines, haze, red roof lights on batteries.
Each surge also wakes a far district, whose windows come on floor by floor. The skyline becomes the progress bar,
and it shows the Hunter where to look. Full block restored = city lit to the horizon.
So lit windows are the reward, and are not there at the start.

### How Unreal 5.9 does it (from Epic's docs, not yet run by us)
- **Nanite** for all solid buildings, placed as instances of one modular kit. Hard limit: 16 million loaded instances.
- **World Partition with HLODs.** The current map is a single level, so step 2 moves it over.
- **Lumen reach:** software ray tracing covers 200 m (up to 800 m). Lighting and reflections from the far city need
  **Far Field**, which needs hardware ray tracing and built HLOD1, and reaches 10 km by default.
- **Small lit windows** light a scene unevenly in Lumen. Window light on the street comes from a few real lights;
  far windows are only seen, not used as light sources.
- **Clear mirror reflections** also need hardware ray tracing, so glass is the biggest cost to watch.
- **Fallback for a weaker PC:** no Far Field, rings 2 and 3 as simpler meshes, fewer reflective panels.

### City light
Low moon down the street, haze between the rings so depth reads, one warm and one cold side to each shot,
wet ground picking up lamps, headlights cutting through steam. The halftone layer fades out with distance,
so far towers never fill with dots.

## Epic and Megascans assets
Direction received Dec 27, 2026: yes to Epic, Megascans and Fab assets. Nothing has been downloaded or bought.

| Need | First choice | We still make |
|---|---|---|
| Brick, stone, concrete, asphalt, rust, roof tar | Megascans surfaces | Wetness, grime placement, world-memory response |
| Cracks, stains, leaks, patches, litter | Megascans decals and small props | Where they go and why |
| Tower walls, windows, trims | City Sample Buildings | New York setbacks, cornices, our own building shapes |
| Parked and stalled traffic | City Sample Vehicles | Our own yellow cab colours and signs |
| People on the avenue | City Sample Crowds | Phone lights, blackout behaviour |
| Running, climbing, landing | Game Animation Sample | Boosted leap, air dash, surge poses |
| Hero face, skin, hair | MetaHuman | His own face, clothes and scars |
| Fire escapes, water towers, food carts, subway entrances, steam stacks | Search Fab, one pack per need | Anything not found, in Blender |
| Room furniture for buildings A, B and C | Search Fab and Megascans | His flat's personal objects, photos, notes |
| Billboards, shop signs, posters | None | All of it, made up |

**Rules for every asset**
1. Listed in `ASSETS.md` before use: name, maker, link, licence, tier, price and date checked on Fab.
2. Anything that costs money is asked about first, one by one.
3. **Never committed to this repo.** It is public, and the Fab Standard License allows sharing the files only with
   people working on the project. Assets live on Yahya's PC, and in a private repo or backup.
   The asset folders are already in `.gitignore`. The finished, packaged game may include them.
4. City Sample packs are marked for Unreal Engine products only, so they cannot move to a browser version.
5. Fab tiers: Personal is for up to $100,000 gross revenue from commercial activity in the last 12 months, Professional above that.
6. Remove or replace any real brand, plate, badge or readable sign that comes with a pack.
7. City Sample and the animation sample were last seen updated for 5.8. Each is opened in 5.9 in a test project first.

**One look, not a pile of packs**
- One master material family, so every asset gets the same wetness, dirt, colour range and world-memory response.
  Anything that cannot use it still joins through the full-screen effect.
- Same texture sharpness everywhere (first guess: 10 pixels per cm at the playable street and rooms).
- No surface repeats visibly within one view: blend 2 or 3 scans, plus decals over the joins.
- Bring in only what the current step needs. Step 2 needs about 15 surfaces, 20 decals and 30 props, not whole libraries.

## Who makes what
**Blender** makes everything you could touch: people, faces, clothes, buildings and their rooms, vehicles, street furniture,
props. **Unreal 5.9 and code** make everything else: story and cutscenes, fighting, movement, surges, the Hunter, shaders,
effects, screen graphics, light. No physical thing may look like a plain block. MetaHumans and scans still replace the
Blender people and flat materials for the final look.

## Changes to the idea itself
- **Hero:** ordinary clothes only. No suit under the jacket. He is a man in hiding, and that is the costume.
- **Surge:** not a plain glowing ring. The wave front is a drawn burst (ink, halftone, bold colour) that pushes
  real dust, litter, steam and cloth, then settles into crisp photoreal detail.
- **Blackout:** moonlight, car headlights and a few candles or phones. Dark, but never flat grey.
- **Remembered:** true, lived in and richly coloured. Detail, light and life first, style second.

## Look gate (steps 2, 3 and 6 must pass)
1. Unreal 5.9 captures only, from the running game, with no retouching.
2. **Style off first:** it must look real beside night street photos (comparison only, never in the game).
   Style is not allowed to hide weak models, skin or cloth.
3. **Style on second:** same shots at Subtle and Full. Faces, clothes and the route must stay easy to read.
4. Four views: rooftop skyline, wide street, 2 metres, and close-up. Style also checked in motion for shimmer and crawling dots.
5. Five people who do not know the project say what looks fake and what looks messy. Fix the top answer first.
6. Frame rate measured on Yahya's PC with style off and on, from the rooftop view (the heaviest one).

## Order of work, stop after each step
1. Run Phase 1 in Unreal 5.9 and fix it (the old blocks stay for this test only). Proof: video of a surge.
2. Beauty corner, 20 m of Manhattan-style avenue (brick walk-up, fire escape, stone high-rise, glass tower behind, steam): style off, then the hybrid layer. Proof: gate, in blackout, surge peak and remembered.
   Then a skyline test: rough boxes for rings 1 to 3, to prove height, density and frame rate before detail.
3. Hero: face, eyes, hair, clothes. Proof: gate, plus a turnaround.
4. Movement plus building A: street, hall, stairs, flat, fire escape, roof, dive back. Proof: Yahya plays it, and the interior test.
5. Full block, buildings B then C, finished skyline rings that light up with surges, Niagara surge, the Hunter.
6. Cutscene (about 45 s) with facial capture and recorded voices, then the win and lose loop. Proof: gate.

Keep: surge, alert and test code. Retire: code-made buildings, cars, cylinder hero, plain glowing ring,
flat blue blackout grade.

## Needed from Yahya
- The PC: graphics card, memory, free disk space.
- An Epic account signed in on that PC. Yahya accepts each licence on Fab, Claude cannot do that part.
- 3 or 4 screenshots of the reference clip, which Claude has not seen.
