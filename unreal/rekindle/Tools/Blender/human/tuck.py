"""Keeps the teeth, gums and tongue behind the chin when the jaw drops, by correcting the jawOpen shape.
Called by export.py; also fixes files that are already exported:  python tuck.py OUT_DIR WHO [WHO ...]"""
import json
import os
import sys

import bpy  # noqa: F401  (mathutils comes with it)
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ROOM = .0025  # how far behind the skin the mouth stays, metres
FALSE = .012  # nothing in a mouth sticks out this far: beyond it the ray has slipped past the corner of the lips and met the cheek
MOST = .010   # and no point is ever moved further than this


def outer(pos, tri):
    """The skin you can see from the front with the mouth shut (x is forward)."""
    tree = BVHTree.FromPolygons(pos.tolist(), tri.tolist())
    c = pos[tri].mean(1)
    n = np.cross(pos[tri[:, 1]] - pos[tri[:, 0]], pos[tri[:, 2]] - pos[tri[:, 0]])
    return tri[[k[0] > 0 and tree.ray_cast(Vector(p + [2e-4, 0, 0]), Vector((1, 0, 0)))[0] is None for p, k in zip(c, n)]]


def poke(pos, front, who):
    """How far each mouth point stands in front of (or too close behind) the skin."""
    n = np.cross(pos[front[:, 1]] - pos[front[:, 0]], pos[front[:, 2]] - pos[front[:, 0]])
    front = front[n[:, 0] > .35 * np.linalg.norm(n, axis=1)]  # the side of a cheek is not in front of the teeth
    tree, out = BVHTree.FromPolygons(pos.tolist(), front.tolist()), np.zeros(len(who))
    for i, v in enumerate(who):
        p = pos[v]
        hit = tree.ray_cast(Vector(p + [.03, 0, 0]), Vector((-1, 0, 0)), .06)[0]
        if hit is not None:
            d = max(0, p[0] - (hit[0] - ROOM))
            out[i] = d if d < FALSE else 0
    return out


def tuck(d, keys, say=""):
    pos, tri, mat = d["pos"].reshape(-1, 3).astype(float), d["index"].reshape(-1, 3).astype(int), d["mat"]
    skin, who, n = tri[(mat[tri] == 0).all(1)], np.flatnonzero(mat == 4), len(pos)
    if not len(who):
        return
    mv = d["morph"].reshape(len(keys), n, 3)
    j, front = keys.index("jawOpen"), outer(pos, skin)
    # The pocket behind the lips belongs to the skin: its points sit well behind the front surface, close to the teeth.
    lo, hi = pos[who].min(0) - .012, pos[who].max(0) + .012
    seen = np.zeros(n, bool)
    seen[front] = True
    tree = BVHTree.FromPolygons(pos.tolist(), front.tolist())
    inside = [v for v in np.flatnonzero((mat == 0) & ~seen & (pos > lo).all(1) & (pos < hi).all(1))
              if (h := tree.ray_cast(Vector(pos[v]), Vector((1, 0, 0)))[0]) is not None and h[0] - pos[v][0] > .003]
    who = np.concatenate((who, np.array(inside, int)))
    near = np.exp(-((pos[who][:, None] - pos[who][None]) ** 2).sum(-1) / (2 * .006 ** 2))
    rest = poke(pos, front, who)
    worst, first = [], mv[j, who, 0].copy()
    for _ in range(6):
        for k in (.35, .62, 1.0):
            over = np.maximum(poke(pos + mv[j] * k, front, who) - rest, 0)
            worst.append(over.max())
            push = np.max(near * (over / k)[None], axis=1)  # neighbours follow, so nothing tears
            mv[j, who, 0] = np.maximum(mv[j, who, 0] - push, first - MOST)
    print("TUCK", say, len(inside), "worst mm before %.1f, after %.1f" % (max(worst[:3]) * 1000, max(worst[-3:]) * 1000), flush=True)
    d["morph"] = mv.astype(np.float32).reshape(d["morph"].shape)


if __name__ == "__main__":
    for w in sys.argv[2:]:
        book = json.load(open(os.path.join(sys.argv[1], w + ".json")))["meshes"][w + "_face"]
        path = os.path.join(sys.argv[1], w + "_face.raw")
        raw = open(path, "rb").read()
        d = {k: np.frombuffer(raw, t, c, a).copy() for k, (a, t, c) in book["parts"].items()}
        tuck(d, book["keys"], w)
        with open(path, "r+b") as f:
            f.seek(book["parts"]["morph"][0])
            f.write(d["morph"].tobytes())
