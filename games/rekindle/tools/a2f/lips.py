"""How far each shape opens the lips of NVIDIA's three faces, in millimetres. python tools/a2f/lips.py MODEL > faces/lips.json

NVIDIA's mouthClose and ours are not the same movement: theirs can be strong with the jaw shut, where ours would push the
lower lip through the upper one. bake.mjs uses these numbers to choose our mouthClose so that our lips part as far as theirs.
"""
import json
import sys

import numpy as np

out = {}
for who in ("Claire", "James", "Mark"):
    z = np.load(f"{sys.argv[1]}/bs_skin_{who}.npz")
    names = [n.decode() if isinstance(n, bytes) else str(n) for n in z["poseNames"]][1:]
    P, D = z["neutral"] * 10, np.stack([z[n] for n in names]) * 10
    mid = np.zeros(len(P), bool); mid[z["frontalMask"]] = True
    mid &= np.abs(P[:, 0]) < 2.5
    move = lambda n: D[names.index(n + "Left"), :, 1] + D[names.index(n + "Right"), :, 1]
    up, low = move("mouthUpperUp"), -move("mouthLowerDown")
    a, b = np.flatnonzero(mid & (up > .5 * up[mid].max())), np.flatnonzero(mid & (low > .5 * low[mid].max()))
    a, b = a[np.argsort(P[a, 1])[:4]], b[np.argsort(-P[b, 1])[:4]]
    out[who] = {n: round(float(d[a, 1].mean() - d[b, 1].mean()), 3) for n, d in zip(names, D)}
json.dump(out, sys.stdout, indent=0)
