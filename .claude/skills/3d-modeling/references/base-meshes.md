# Base meshes and guides

## A likeness from one picture
1. Enlarge the face 8 to 12 times with a grid and mark 40 to 60 points: brows, lids, eye corners, nose bridge and base,
   lips, chin. Mark the outline of the far cheek and the jaw edge too. The picture may only show one side; that is fine.
2. Solve head shape, expression, head turn and lens together (`scripts/fit_head.py`). Keep distance believable (a portrait is
   taken from 2 to 5 m) and keep shape numbers small, or the head melts to chase bad marks.
3. Bend what is left with a smooth, left-right equal warp. Under 1.5 pixels average on a 110 pixel wide face is good.
4. Overlay it on the picture and look. Then look from the **front**: an outline fit from one side can hide a jaw that is far
   too wide. Fix by hand.
5. Keep shape and expression apart. The squint belongs to the resting face, not to the skull.

Make original people. Do not fit a real person, or another studio's character, without permission.

## MPFB / MakeHuman
CC0 bodies and clothes with loops and UVs. Set age, weight, muscle and height, then reshape. Its faces are plain: replace the head.

## Hunyuan3D 2.1 (image to 3D)
Needs an NVIDIA card (about 10 GB for shape, 21 GB for texture, 29 GB for both, by its README). One object per image, plain background,
front view. Treat the result as clay: retopologise, resculpt, re-texture. **Read its licence first:** it does not cover the EU, the
UK or South Korea and it says results may not be used or shown there, so a public website or a worldwide release is a problem
unless the owner accepts that risk or gets permission. Needs its notice file if its work is shipped.

## MapAnything (pictures to depth)
Use the Apache weights (`facebook/map-anything-apache`), not the other set. Wants a CUDA card; on a processor use
`memory_efficient_inference=True, minibatch_size=1` and small pictures. Take **numbers** from it: which blocks are tall, spacing,
shoreline, skyline shape. Depth from one picture is a guess and far things are the worst. Never keep its points, mesh or
pixels when the pictures belong to someone else.

## From scratch
Best for buildings, vehicles and props. Start from measured sizes; bevel every edge that catches light (2 to 10 mm).
