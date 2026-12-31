"""How the colour of real skin changes over a face, read off MakeHuman's photographed skins (CC0) and laid on our heads point by point.

  python photo.py TEXTURES_DIR      reads the skins once and writes Art/Source/human/skins.npz (colour at every point of the head)

Only the way colour varies is used (redder cheeks and nose, sallow lids, darker jaw), never the photograph itself: pores and hairs are finer
than these pictures, so skin.py adds them.
"""
import os
import sys

import numpy as np

import base as B

FILE = os.path.join(B.SRC, "skins.npz")
NAMES = dict(cm="middleage_caucasian_male", cf="middleage_caucasian_female", am="middleage_african_male", af="middleage_african_female", oa="old_african_female", oc="old_caucasian_male", yc="young_caucasian_male")


def closest(P, a, b, c):
    """Shares of the three corners at the place on each triangle nearest to P."""
    ab, ac, ap = b - a, c - a, P - a
    d1, d2, d3 = (ab * ab).sum(-1), (ab * ac).sum(-1), (ac * ac).sum(-1)
    e1, e2 = (ab * ap).sum(-1), (ac * ap).sum(-1)
    k = np.maximum(d1 * d3 - d2 * d2, 1e-18)
    w = np.stack((1 - (d3 * e1 - d2 * e2) / k - (d1 * e2 - d2 * e1) / k, (d3 * e1 - d2 * e2) / k, (d1 * e2 - d2 * e1) / k), -1)
    w = np.clip(w, 0, 1)
    return w / w.sum(-1, keepdims=True)


def read(folder):
    from PIL import Image
    from scipy.ndimage import gaussian_filter, map_coordinates
    M, F = B.M, B.FV
    U, uv = M["faceUVs"].reshape(-1, 4).astype(int), M["uvs"].reshape(-1, 2).astype(float)
    ref = B.MH + B.macro("male", 25)
    eL, eR, _, h = B._marks(ref)
    iL, iR = B.CO[slice(*B.PART["eyeL"])].mean(0), B.CO[slice(*B.PART["eyeR"])].mean(0)
    q = (ref - (eL + eR) / 2) * (np.linalg.norm(iL - iR) / h) + (iL + iR) / 2
    warp = B._bridge()["warp"]
    T, V = np.concatenate((F[:, [0, 1, 2]], F[:, [0, 2, 3]])), np.concatenate((U[:, [0, 1, 2]], U[:, [0, 2, 3]]))
    ok = (T < 13380).all(1) & (q[T][:, :, 2].min(1) > warp[:, 2].min() - .03)
    T, V = T[ok], V[ok]
    _, near = B.cKDTree(q[T].mean(1)).query(warp, k=12)
    a, b, c = [q[T[near][..., k]] for k in range(3)]
    w = closest(warp[:, None], a, b, c)
    hit = (w[..., None] * np.stack((a, b, c), 2)).sum(2)
    best = np.linalg.norm(hit - warp[:, None], axis=-1).argmin(1)
    i = np.arange(len(warp))
    at = (w[i, best][..., None] * uv[V[near[i, best]]]).sum(1)
    out = {}
    for k, name in NAMES.items():
        im = np.asarray(Image.open(os.path.join(folder, f"skin_{name}_bare.jpg")).convert("RGB"), np.float32)
        n = im.shape[0]
        xy = [(1 - at[:, 1]) * n - .5, at[:, 0] * n - .5]
        out[k] = np.stack([map_coordinates(gaussian_filter(im[..., j], n / 2048 * 2.5), xy, order=1, mode="nearest") for j in range(3)], -1).round().astype(np.uint8)
    np.savez_compressed(FILE, **out)
    print({k: v.mean(0).round(0).tolist() for k, v in out.items()})


_all = {}


def _smooth(v, good):
    """Fills the places where the photograph shows something else (the wet inside of a lid, the lips) from the skin around them."""
    near_d, near_i = B.cKDTree(B.CO[:len(v)][good]).query(B.CO[:len(v)], k=40)
    w = np.exp(-(near_d / np.maximum(near_d[:, :1] * 1.6, .003)) ** 2)
    fill = (v[good][near_i] * w[..., None]).sum(1) / w.sum(1, keepdims=True)
    return np.where(good[:, None], v, fill)


def tint(kinds):
    """The change of colour over the head, 1 = as the face is on average. kinds: {skin: share}"""
    if not _all:
        _all.update(np.load(FILE))
    from skin import REST, L, curve, to_line
    P = REST[:B.PART["head"][1]]
    lids = np.minimum(*[to_line(P, curve(L[a:a + 6], 80, True))[0] for a in (36, 42)])
    lips = np.minimum(to_line(P, curve(L[48:60], 90, True))[0], to_line(P, curve(L[[48, 60, 61, 62, 63, 64, 54]], 80))[0])
    good = (lids > .013) & (lips > .009) & (np.linalg.norm(P - L[57] + [0, 0, .010], axis=1) > .011)
    cheek = good & (P[:, 0] > 0) & (P[:, 2] < .03) & (P[:, 2] > -.10)
    out = 0
    for k, share in kinds.items():
        c = np.log(np.maximum((_all[k].astype(float) / 255) ** 2.2, 1e-3))
        c = c - np.median(c[cheek], axis=0)
        out = out + share * _smooth(np.clip(c, -.6, .45), good)
    return np.exp(out)


if __name__ == "__main__":
    read(sys.argv[1])
