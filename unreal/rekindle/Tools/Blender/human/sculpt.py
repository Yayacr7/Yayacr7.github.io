"""Sculpting on top of the solved head: planes and folds a portrait shows but landmarks cannot hold. Left and right are done together.

Every stroke is (place on the average head, size in mm across / up / deep, height in mm along the skin's own direction).
"""
import numpy as np

import base as B

_c = {}


def rest():
    if not _c:
        a, b = [B.CO[slice(*B.PART["eye" + s])].mean(0) for s in "LR"]
        _c["R"] = B.CO - (a + b) / 2
    return _c["R"]


def normals(co):
    n = np.zeros_like(co)
    for m in ("M_Face", "M_BackHead"):
        T = np.array([(f[0, 0], f[k, 0], f[k + 1, 0]) for f in B.faces(m) for k in range(1, len(f) - 1)])
        v = np.cross(co[T[:, 1]] - co[T[:, 0]], co[T[:, 2]] - co[T[:, 0]])
        for k in range(3):
            np.add.at(n, T[:, k], v)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)


def dab(co, at, size, push, along=None):
    """One soft stroke, both sides. at and size in mm; push in mm along the skin, or a direction in mm."""
    R, n = rest() * 1000, normals(co)
    d = np.zeros_like(co)
    for s in ((1, -1) if at[1] else (1,)):
        k = np.exp(-(((R - np.array(at) * [1, s, 1]) / size) ** 2).sum(1))[:, None]
        d += k * (n * push if along is None else np.array(along) * [1, s, 1]) / 1000
    d[9409:B.PART["head"][1]] *= .999
    return co + d * (np.arange(len(co)) < B.PART["head"][1])[:, None]


def groove(co, pts, width, push):
    """A stroke drawn along a line."""
    from skin import curve, to_line
    R, n = rest() * 1000, normals(co)
    A = np.stack((R[:, 0], np.abs(R[:, 1]), R[:, 2]), 1)
    d, t = to_line(A, curve(np.array(pts, float), 90))
    k = np.exp(-(d / width) ** 2) * np.clip(np.minimum(t, 1 - t) * 6, 0, 1)
    return co + n * (k * push / 1000 * (np.arange(len(co)) < B.PART["head"][1]))[:, None]


def micah(co):
    """Lean, square and hard-edged: the bones show, nothing is padded."""
    first = co.copy()
    # the back of the jaw comes in, so the front view narrows from cheekbone to chin
    co = dab(co, (-32, 64, -72), (26, 24, 24), 0, (0, -9.5, 0))
    co = dab(co, (-12, 50, -92), (20, 16, 18), 0, (0, -3.0, 0))
    co = dab(co, (-4, 52, -58), (17, 13, 14), 0, (0, -2.3, 0))       # hollow under the cheekbone
    co = dab(co, (6, 40, -62), (12, 11, 13), -1.8)
    co = dab(co, (4, 50, -31), (15, 15, 7), 1.9)                    # cheekbone
    co = dab(co, (-18, 65, -26), (16, 10, 7), 0, (0, 1.5, 0))
    co = groove(co, [(-39, 69, -52), (-30, 62, -74), (-18, 50, -92), (-4, 36, -104), (12, 18, -110)], 5.0, 2.0)   # the edge of the jaw
    co = groove(co, [(-44, 60, -70), (-34, 50, -90), (-20, 38, -106), (-6, 22, -116)], 7.0, -3.4)               # cut in under it
    co = dab(co, (19, 13, -104), (8, 8, 8), 1.6)                    # two corners of the chin
    co = dab(co, (24, 0, -101), (8, 2.2, 7), -.9)
    co = dab(co, (27, 0, -87), (8, 14, 4), -1.3)                    # under the lower lip
    co = groove(co, [(24, 8, 17), (20, 22, 21), (12, 38, 21), (0, 53, 13)], 5.0, 1.9)   # brow bone
    co = groove(co, [(20, 14, 7), (17, 26, 11), (9, 40, 11), (0, 50, 6)], 3.6, -2.0)    # deep above the lid
    co = dab(co, (15, 13, 3), (6, 5, 7), -1.7)                      # inner corner of the socket
    co = dab(co, (24, 9, -14), (8, 5, 10), -1.0)                    # the sides of the bridge
    co = dab(co, (30, 0, -8), (8, 4, 14), .9)
    co = groove(co, [(14, 18, -14), (12, 30, -17), (4, 42, -14)], 3.0, -.6)   # under the eye
    co = dab(co, (24, 15, -44), (7, 5, 6), 0, (0, -2.3, 0))
    co = dab(co, (40, 7, -34), (8, 4, 7), 0, (0, -.9, 0))          # narrower nostrils
    co = groove(co, [(28, 3, -51), (30, 3.4, -58)], 1.8, .5)
    co = groove(co, [(26, 4.5, 6), (26, 4.8, 15), (24, 4.0, 27)], 1.9, -1.5)      # the frown he always half wears
    co = groove(co, [(24, 9.5, 8), (24, 9.5, 16), (22, 8.0, 26)], 2.6, .8)
    # lips: thinner, a clear bow, the corners a touch down
    R = rest() * 1000
    k = np.exp(-(((R[:, 0] - 28) / 14) ** 2 + (R[:, 1] / 24) ** 4 + ((R[:, 2] + 70) / 11) ** 4))
    k[B.PART["head"][1]:] = 0
    mid = co[B.LM[[62, 66]], 2].mean()
    co[:, 2] += (mid - co[:, 2]) * .22 * k
    co = dab(co, (31, 0, -60.5), (6, 2.6, 2.2), 0, (0, 0, -.5))
    co = dab(co, (17, 26, -71), (6, 5, 5), 0, (-.6, 0, -.7))
    # whatever rests on the skin (tears, lashes, the shadow round the eye) goes with it
    n = B.PART["head"][1]
    used = {m: np.unique(np.concatenate([f[:, 0] for f in B.faces(m)])) for m in ("M_LacrimalFluid", "M_EyeBlend", "M_EyeOcclusion", "M_EyeLashes")}
    v = np.unique(np.concatenate(list(used.values())))
    v = v[v >= n]
    from scipy.spatial import cKDTree
    d, i = cKDTree(first[:9409]).query(first[v], k=6)
    w = 1 / (d + 1e-4)
    co[v] += ((co - first)[i] * (w / w.sum(1, keepdims=True))[..., None]).sum(1)
    return co
