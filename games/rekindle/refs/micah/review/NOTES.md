# Review rounds: Micah

Blender 5.3.1, Cycles, compared with `micah_plum_main_look.jpg` and `micah_plum_action_sheet.jpg`. Rounds 1 to 7 are quick low-sample checks; rounds 8 and 30 are final ones (up to 256 samples, stopping early where the picture is already clean, denoised).

| Round | What was wrong | What changed |
|---|---|---|
| 1 | closed collar, all-black lining, hair standing on end | first suit, emblem and cape |
| 2 | skin too smooth, seams too soft | open collar notch, deeper seams |
| 3 | lining too black, boots plain | grey lining, boot panels and piping |
| 4 | hair a solid cap, stubble patchy | tousled parting, short even stubble |
| 5-6 | too many hair triangles for the budget | fewer, wider hair cards |
| 7 | he looked surprised: high arched brows, wide eyes | a resting expression built into the face: brows down, lids lower |
| 8 | brows too black, side tufts sticking out, cape bunched under him on landing | thinner lower brows, hair closer to the head, cape kept on his back and opened in a hover |
| 9-13 | "puffy, soft and plastic" face, clumpy hair, "a flat purple sweater", no build | started over: the head is fitted to marks placed on the approved picture and sculpted (cheekbones, jaw, brow, nose); a new hair groom of single locks with a finer set for close shots; suit built as panels with bevelled edges, seams, real piping and an emblem traced from the picture; trained build under it |
| 14-17 | shoulder pads like balls, waist too thin, pads through the cape, collar too wide | flatter caps, fuller waist and arms, cape rides with the shoulder, closer collar |
| 18-19 | in the game: pale skin, no visible stubble, faint brows, lamp glare on the scalp, hair shining in flat patches | warmer skin, stubble and scalp repainted, brows thicker, glare removed, each strand shines by itself |
| 20-24 | too few loose waves and curls, wide blank eyes, weak frown, brows tilting up like worry | longer waves on top and more loose strands; lids lower, deeper frown lines; brows start low by the nose and peak past the middle; less orange skin |
| 25 | seen only in the running game, very close: a tooth through the lip, grey teeth, a dark slit and an orange spot under the eye, skin folded at the lid, a pale ring round the mouth | narrower teeth with soft light between them; socket lining tucked inside the eye; lid rim laid flat; shade and normals by the eye corrected; stubble closer to the lips |
| 26-30 | cape like a stiff board behind his right shoulder, shoulder pad poking through, lining almost black | cloth on the shoulder now rides with the arm; upright, the cape hangs in front of the arm the way it was cut, and is only held back when he leans over; lining in the approved grey |

Still different from the approved picture (round 30): it is a game model, and next to the picture you can tell. The picture's hair has thinner, airier loops with sky showing through; his skin has more fine lines; the cape here blows less far to the side; the emblem and some seams sit slightly differently.

`pose_*` pictures use the exact bones and cape of the running game. `game_*` pictures are the real browser build (Playwright, software graphics).
