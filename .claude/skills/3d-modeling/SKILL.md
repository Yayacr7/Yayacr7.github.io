---
name: 3d-modeling
description: >
  Builds realistic 3D models in Blender from reference images and ships them to a game: characters, faces, hair,
  clothing, suits, capes, props, vehicles, buildings and interiors, with rigs, bakes, LODs and web export. Use when
  making, rebuilding or judging any model with a physical look, matching a character to concept art, or fixing plastic
  skin, clumpy hair, flat clothes or blocky buildings. Not for 2D sprites or icons (`create-game-assets`), or for only
  loading a finished GLB (`threejs-gltf-loading`).
---

# 3D modeling, from reference to game

Works for any game and any character. Nothing here is tied to one project: the project's own brief, palette and
skeleton come first. Every step ends in a picture that gets compared with the reference.

**The one rule:** measure and look, then change. Never call a model done from the code, a wireframe or a small thumbnail.

## 0. Before you start

- Project rules win over this skill (house rules, budgets, licences, "ask before spending").
- Look for an existing pipeline (`grep -ril "bpy" --include=*.py .`) and extend it. Keep its bone, mesh and shape-key names.
- Tools: Blender 5.3.1 as a Python module (`pip install bpy==5.3.1` in its own environment) or the app. Run scripts with `python -I`.
- Check the machine: `nvidia-smi`, memory, disk. Say plainly what cannot run. Never fake a result.

## 1. Intake (15 minutes that save days)

1. Collect the references. Note who owns each one and whether it may be committed (`references/licences.md`).
2. Write the target down with `assets/intake-template.md`: who or what, size in metres, proportions, palette in hex,
   materials, must-have details, must-avoid list, triangle and download budgets.
3. Zoom into the reference 6 to 8 times and list what you see, not what you expect: which way the light comes from,
   where edges are hard or soft, how many locks the hair has, where each seam runs.
4. Decide the comparison cameras now: front, three-quarter, close-up, and one per action pose.

## 2. Choose the base

| Making | Start from | Why |
| --- | --- | --- |
| A person who must look like a picture | a real scanned-average head with shape basis, fitted to marks (`scripts/fit_head.py`), body from MPFB/MakeHuman | real anatomy, clean loops, expressions included |
| A person with no likeness target | MPFB/MakeHuman | fast, CC0, rigged |
| A creature, statue or odd prop | image-to-3D (Hunyuan3D 2.1 or similar) as a guide, then retopology | shape ideas fast; read its licence first |
| A street or skyline | photos plus depth (MapAnything) as a layout guide only | heights and spacing; rebuild all geometry clean |
| Hard-surface props, vehicles, buildings | model from measurements | exact edges beat any generator |

Never sculpt a human face from raw maths, and never ship a generated mesh as it came. Details: `references/base-meshes.md`.

## 3. Build order

Do them in this order. A wrong skull cannot be saved by good pores.

1. **Proportions** against a height bar. 2. **Big planes** (skull, jaw, ribcage, massing). 3. **Secondary forms** (muscle,
folds, frames). 4. **Clean quads** with loops at joints, eyes and mouth. 5. **UVs** (mirror left and right to double the
detail when both sides match). 6. **High detail** (multires or displacement: pores, creases, stitches). 7. **Bake** normal,
AO, cavity and curvature from high to low, at twice the shipped size. 8. **Materials**. 9. **Hair**. 10. **Clothes**.
11. **Rig and weights**. 12. **LODs and export**.

How to do each: `references/faces-and-hair.md`, `references/clothing-and-cloth.md`, `references/rig-lod-export.md`.

## 4. Quality gate (mandatory, every round)

1. Render in Cycles from the reference's own camera and light, plus front, three-quarter, close-up and action poses.
2. Put each next to the reference: `python scripts/side_by_side.py out.jpg reference.jpg render.png ... --height 900`.
3. Look at the picture at full size and write the three worst differences. Fix those first. Save the round and a one-line note.
4. Reject on sight:

| Tell | Usual cause | Fix |
| --- | --- | --- |
| Plastic or waxy skin | one roughness, no fine bumps, too much light under the skin | pores, T-zone and cheek roughness, scatter of 1 to 3 mm |
| Mushy, puffy face | the head was warped or sculpted away from the scan | go back to the scan's own shape numbers; fit those to the marks and stop there |
| Doll's head | shoulders too wide for the head | joints 15 to 20% of the height apart |
| Glowing nostrils, tongue or iris | sky reflections where no sky is seen | cut mirrored light by occlusion; shade a mouth by depth and by how far it is open |
| Dead or staring eyes | lids too open, white whites, no corner | lower the lids, warm grey whites, separate cornea and tear line |
| Clumpy hair | noise-combed cards, wide cards | combed locks first, narrow cards inside each lock, a few loose hairs |
| Sweater suit | muscle smoothed away, seams only painted | firm forms under the cloth, raised panels, cut seams, real piping |
| Floating seams or piping | lines not snapped to the surface | project curves on the final mesh, sit trims in a channel |
| Cardboard cape | one sheet | two layers, a hem, more cloth than the collar so it gathers |
| Toy buildings | same window everywhere, no depth | recessed glass, varied floors, roof clutter, grime where water runs |
| Glow everywhere | emission used as colour | light it with lamps; keep emission tiny |

5. Run `python scripts/mesh_report.py model.glb --height 1.85` (quads, triangles, loose parts, weights, shape keys, size).
6. Then the live build: screenshots of the real game on desktop and phone sizes, high and low quality, still and moving.
   A model that only looks good in Cycles is not finished.
7. Stop when a fresh viewer cannot name a big difference, or when you hit a real limit. If you hit a limit, say which.

## 5. Finish

- Sizes before and after, triangle counts per LOD, tests run, what still does not match.
- Licence ledger and NOTICE files updated (`references/licences.md`).
- Sources, review pictures and notes committed; other people's pictures are not.
