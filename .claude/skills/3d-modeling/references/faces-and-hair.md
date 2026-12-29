# Faces, eyes and hair

## Sculpt
- Order: skull width, jaw angle, cheekbone, hollow under it, brow bone, socket, nose, lips, lids. Then folds, then pores.
- A lean face needs the **undercut** below the jaw as much as the jaw edge itself.
- Lips and eyes ruin likeness fastest: check lid height, lid fold, lip thickness and the bow of the upper lip.
- Anything that sits on the skin (tear line, lashes, lid shade) must follow every stroke; keep skin outside the eyeball.
- High detail: pores 0.1 to 0.4 mm, denser on nose and cheeks, none on lids and lips. Bake to normal plus cavity.

## Skin
Colour variation at three sizes, redder nose, cheeks and ears, darker lids, stubble cast under real stubble hairs. Roughness about
0.40 on the T-zone, 0.55 on the cheeks. Random-walk scatter, radius ratio about 1 / 0.32 / 0.16, scale 2 to 3 mm.

## Eyes
Ball, sunken iris with fibres, clear cornea with a bulge, tear line, lashes on both lids. Whites are warm grey, darker toward the
corners. The upper lid covers the top of the iris at rest.

## Hair as cards
1. Shorter coat to hide the scalp, plus a scalp colour under it. 2. About 150 to 200 **combed locks**, each a guide line with a direction,
a wave length and a roll at the tip; neighbours share their wave. 3. 8 to 14 narrow cards per lock (4 to 7 mm), each with its own length.
4. Fine cards on the outside. 5. 100 or so single loose hairs. 6. A soft hairline and hand-placed locks where the reference has them.
- Round the normals across a lock so it shines as one form. Use an anisotropic shader along the strand; roots darker.
- Alpha test the hero hair; fade only brows and lashes. Fewer, wider cards for far models.
- No hard parting unless the reference has one: a gap shows as a bright strip of scalp.
