# Face review, December 31, 2026

Made with `node tools/faces.mjs`. Every face is the game's own model, materials and lights, not a Blender render and not retouched. `in-real-scenes.jpg` is four frames from the cutscenes.

| What was asked | Micah | Nadia | How it was checked |
|---|---|---|---|
| Starts from a real human base, no sculpting on top | yes | yes | ICT-FaceKit scan average; 60 shape numbers in `cast.py`; the old warp and sculpt code is deleted |
| Eyes: own ball, iris, cornea, tear line, lids, catchlight | yes | yes | sheet. The caruncle (inner corner) is the scan's own small one |
| Teeth, gums, tongue, dark mouth; no glow, no smear | yes | yes | sheet; `tests/light-test.mjs`: black with the lamps off, and a lamp behind the head does not reach the mouth |
| Skin with pores, no orange glow | yes | yes | sheet, day, night and scenes |
| Brows and lashes are hairs | yes | yes | `tests/face-test.mjs` |
| 52 shapes with real range | yes | yes | jaw opens 33 mm, a kiss pulls the corners in 7 mm |
| Audio2Face run again, all 240 lines | yes | yes | `tests/a2f-test.mjs` |

**Our verdict:** both read as real adults and pass this list. The last word is Yahya's.

**Still visible:** Micah is clearly the same type of man as the approved picture, not a double: his hair is choppier and his jaw a little wider. In dim blue scenes irises look greyer than in the studio. Seen very close, hair ends in cards. Nadia's shirt meets her neck with a ragged shadow. Skin scatter is a fast copy of what Cycles does.
**Not done yet:** Crane, Posy, Hamid and Theo still have their old heads.

The photo on the sheets is Eileen Collins, by NASA, public domain (taken from the scikit-image package). It is there only to compare skin, eyes and hair; no face here is based on anyone. It is the only real photo with a clear licence that could be reached from this computer.
