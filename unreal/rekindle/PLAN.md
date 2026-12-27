# Rekindle upgrade plan (waiting for Yahya's approval)

Nothing here is built yet. Concept and one-block focus stay as they are.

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
| Wet street | Damp patches in gutters and dips, mostly rough asphalt | Mirror floor across the whole road |
| Light | Real lamp colours and brightness, light only from things you can see, soft shadow, true blacks with detail | Neon everywhere, rim light with no reason to be there, heavy bloom |
| Camera | Real lens lengths, natural depth of field, slight grain, gentle highlight roll-off | Strong lens flare, whole-screen colour fringing, heavy vignette |
| Skin | Subsurface scattering, pores, uneven colour, stubble, small marks, dry and oily areas | Smooth, even, waxy skin |
| Eyes | Wet line, soft shadow from the lids, slight redness, tiny constant movement | Glowing or oversized irises |
| Hair | Strand groom with flyaways, uneven hairline, fine face hair | Solid cap, perfect shine |
| Clothes | Everyday jacket, hoodie, shirt, denim, boots; weave, seams, pilling, creases at elbows and knees, layers that slide | Skin-tight body paint, plastic armor, spotless cloth |
| Skyline | Detailed skyscrapers around the block, some windows lit by batteries | Flat backdrop, empty sky |
| Motion | Weight, starts and stops, uneven breathing, tired posture | Floating, constant hero poses |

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
4. Three views: wide, 2 metres, and close-up. Style also checked in motion for shimmer and crawling dots.
5. Five people who do not know the project say what looks fake and what looks messy. Fix the top answer first.
6. Frame rate measured on Yahya's PC with style off and on.

## Order of work, stop after each step
1. Run Phase 1 in Unreal 5.9 and fix it. Proof: video of a surge.
2. Beauty corner, 20 m of street: style off, then the hybrid layer. Proof: gate, in blackout, surge peak and remembered.
3. Hero: face, eyes, hair, clothes. Proof: gate, plus a turnaround.
4. Movement: street, fire escape, rooftops, dive back. Proof: Yahya plays it.
5. Full block, Niagara surge, the Hunter.
6. Cutscene (about 45 s) with facial capture and recorded voices, then the win and lose loop. Proof: gate.

Keep: surge, alert and test code. Retire: code-made buildings, cars, cylinder hero, plain glowing ring,
flat blue blackout grade.

## Needed from Yahya
- The PC: graphics card, memory, free disk space.
- Yes or no to Epic and Megascans assets (each price and licence confirmed on Fab first).
- 3 or 4 screenshots of the reference clip, which Claude has not seen.
- Approval to start step 1 only.
