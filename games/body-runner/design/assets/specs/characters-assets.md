# Asset Specs: Characters

> Source: `DESIGN.md` section 1, art bible sections 3, 5 and 8. Built in Blender 5.3.1 by `art/bit.py` and `art/cast.py`.

**Shared rules.** Sculpt, retopology, normal + occlusion + thickness bakes, rig, WebP textures. Face front is flat enough that mouth and lids sit on the skin.
Speaking characters are made with `Face.mouth(talk=True)`: 6 feeling shapes, then 18 talking shapes in this order-free, named set: jawOpen, mouthFunnel, mouthPucker,
mouthSmile / Frown / Stretch / UpperUp / LowerDown (Left, Right), mouthLeft, mouthRight, mouthShrugLower, mouthPress, tongueUp, tongueOut.

| ID | Look | Must have | Must not |
|---|---|---|---|
| CH-01 Bit | pearl-mint drop, gold nucleus, huge eyes, hook on the head | hook readable at 40 px; hands | any other mint object in the shot |
| CH-02 Ferra | crimson dished disc, scuffed rim, scar over one eye, one heavy lid | strong arms; amber eyes | a nucleus (red cells have none) |
| CH-03 Gran | honey-violet hill, rooted, pale brows | slow, big hands | a neck or fast motion |
| CH-04 Dot | amber chip with stubby spikes | never still | sharp, harmful-looking spikes |
| CH-05 bacteria | rod with a cheeky face | reads as a thief, not a monster | speech |
| CH-06 hungry cell | soft wall cell, sleepy eyes | dusk blue to honey gold by material | speech |
| CH-07 white cell | milky giant with a lobed violet nucleus | see-through edge | a face (until Phil is built) |

**Check for each:** Cycles beside the game (`tests/tools/compare.cjs`), all shapes (`tests/tools/face.cjs WHO shapes`), one real line (`tests/tools/face.cjs WHO "words" 0 .2 .4`).
