"""Heads and bodies for Rekindle, built on two open human bases (licences in Art/Source/human/LICENCES.md):

  ict_face.npz   ICT-FaceKit's light face model (MIT): scan-registered topology with edge loops, eyes, teeth, gums, lashes,
                 60 identity shapes and 57 expression shapes in ARKit's vocabulary.
  mh_body.npz    MakeHuman's base body, shape targets and skeleton weights (CC0).

A person's head is a set of measurements (how wide the jaw is, how full the lips are ...) in standard deviations from the average
scanned face. The identity shapes that give those measurements with the least change are solved for, so features move together as they
do on real people. Age, sex and ancestry then add the matching MakeHuman difference, carried over surface to surface.

Axes here: x forward, y left, z up, metres. The head's own origin is halfway between the eyes.
"""
import json
import os

import numpy as np
from scipy.spatial import cKDTree

SRC = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../Art/Source/human"))
I = dict(np.load(os.path.join(SRC, "ict_face.npz")))  # read once: the archive unpacks on every access otherwise
M = dict(np.load(os.path.join(SRC, "mh_body.npz")))
META = json.loads(str(M["meta"]))
LM = np.array([1225, 1888, 1052, 367, 1719, 1722, 2199, 1447, 966, 3661, 4390, 3927, 3924, 2608, 3272, 4088, 3443, 268, 493, 1914, 2044, 1401, 3615, 4240, 4114, 2734, 2509, 978, 4527, 4942, 4857, 1140, 2075, 1147,
               4269, 3360, 1507, 1542, 1537, 1528, 1518, 1511, 3742, 3751, 3756, 3721, 3725, 3732, 5708, 5695, 2081, 0, 4275, 6200, 6213, 6346, 6461, 5518, 5957, 5841, 5702, 5711, 5533, 6216, 6207, 6470, 5517, 5966])
PART = dict(face=(0, 9409), head=(9409, 11248), mouth=(11248, 13294), socket=(13294, 14062), gums=(14062, 17039), teeth=(17039, 21451), eyeL=(21451, 23021), eyeR=(23021, 24591),
            tearL=(24591, 24795), tearR=(24795, 24999), blend=(24999, 25047), occl=(25047, 25351), lashL=(25351, 26035), lashR=(26035, 26719))
starts = np.concatenate(([0], np.cumsum(I["counts"].astype(int))[:-1]))


def turn(p):
    """ICT and MakeHuman both have x to the character's left, y up, z forward."""
    return np.stack((p[..., 2], p[..., 0], p[..., 1]), -1)


CO = turn(I["co"].astype(np.float64)) / 100
IDN = turn(I["idn"].astype(np.float64)) / 100
EXP = dict(zip([str(n) for n in I["expn"]], turn(I["exp"].astype(np.float64)) / 100))


def measures(p):
    """Works on positions or, because every measure is linear, on shape differences. In metres."""
    q = p[..., LM, :]
    X, Y, Z = q[..., 0], q[..., 1], q[..., 2]
    m = lambda A, *i: sum(A[..., k] for k in i) / len(i)
    return dict(face_w=Y[..., 15] - Y[..., 1], cheek_w=Y[..., 14] - Y[..., 2], jaw_w=Y[..., 12] - Y[..., 4], chin_w=Y[..., 10] - Y[..., 6], face_h=Z[..., 27] - Z[..., 8], low_h=Z[..., 33] - Z[..., 8],
                nose_w=Y[..., 35] - Y[..., 31], nose_l=Z[..., 27] - Z[..., 33], nose_out=X[..., 30] - m(X, 31, 35), bridge=X[..., 28] - m(X, 39, 42), lip_h=Z[..., 51] - Z[..., 57], mouth_w=Y[..., 54] - Y[..., 48],
                eye_open=m(Z, 37, 38, 43, 44) - m(Z, 40, 41, 46, 47), eye_w=(Y[..., 45] - Y[..., 42] + Y[..., 39] - Y[..., 36]) / 2, eye_gap=Y[..., 42] - Y[..., 39], eye_tilt=m(Z, 36, 45) - m(Z, 39, 42),
                brow_h=m(Z, 19, 24) - m(Z, 37, 44), brow_out=m(X, 19, 24) - m(X, 37, 44), chin_out=X[..., 8] - X[..., 57], lip_out=X[..., 51] - X[..., 33])


_g = measures(IDN)
NAMES = list(_g)
G = np.stack([_g[k] for k in NAMES])            # measure x mode
SD = np.linalg.norm(G, axis=1)


def identity(seed, spread=.55, start=None, **want):
    """Identity coefficients that meet the wanted measurements (in standard deviations) and are otherwise a random, unremarkable person.
    start: begin from these coefficients instead; the measurements then say how far to move away from them."""
    A = G / SD[:, None]
    noise = np.random.default_rng(seed).normal(0, spread, len(IDN)) if start is None else np.asarray(start, float)
    if not want:
        return noise
    k = [NAMES.index(n) for n in want]
    W = A[k]
    t = np.array([want[NAMES[i]] for i in k]) + (0 if start is None else W @ noise)
    c = noise + W.T @ np.linalg.solve(W @ W.T + .02 * np.eye(len(k)), t - W @ noise)
    return np.clip(c, -2.6, 2.6)


# ---- MakeHuman differences, carried over
MH = turn(M["positions"].reshape(-1, 3).astype(np.float64)) / 10
FV = M["faceVerts"].reshape(-1, 4).astype(int)
REG = np.arange(len(MH)) < 13380


def target(name, k=1.0, out=None):
    out = np.zeros_like(MH) if out is None else out
    out[M["i|" + name]] += turn(M["d|" + name].astype(np.float64)) * 1e-4 * k
    return out


def joint(name, p):
    return p[META["joints"][name]].mean(0)


def macro(sex="male", age=30, race=None, muscle=.5, weight=.5, height=.5):
    """MakeHuman's own recipe: shares of child/young/old, of ancestry, of build. Returns the difference from its base shape."""
    race = race or {"caucasian": 1}
    if age < 25:
        ages = {"child": np.clip((25 - age) / 13.7, 0, 1), "young": np.clip(1 - (25 - age) / 13.7, 0, 1)}
    else:
        o = np.clip((age - 25) / 65, 0, 1)
        ages = {"young": 1 - o, "old": o}
    three = lambda v, a, b, c: {a: max(0, 1 - 2 * v), b: 1 - abs(2 * v - 1), c: max(0, 2 * v - 1)}
    out = np.zeros_like(MH)
    for a, ka in ages.items():
        for r, kr in race.items():
            target(f"macrodetails/{r}-{sex}-{a}", ka * kr, out)
        for m, km in three(muscle, "minmuscle", "averagemuscle", "maxmuscle").items():
            for w, kw in three(weight, "minweight", "averageweight", "maxweight").items():
                n = f"{sex}-{a}-{m}-{w}"
                if ka * km * kw > 0:
                    if f"i|macrodetails/universal-{n}" in M:
                        target(f"macrodetails/universal-{n}", ka * km * kw, out)
                    for h, kh in (("minheight", max(0, 1 - 2 * height)), ("maxheight", max(0, 2 * height - 1))):
                        if kh and f"i|macrodetails/height/{n}-{h}" in M:
                            target(f"macrodetails/height/{n}-{h}", ka * km * kw * kh, out)
    return out


def _marks(p):
    """The same few places on MakeHuman's head, from its joints and extremes."""
    eL, eR = joint("eye.L____head", p), joint("eye.R____head", p)
    mid, h = (eL + eR) / 2, np.linalg.norm(eL - eR)
    b = p[:13380]
    c = b[(np.abs(b[:, 1] - mid[1]) < .05 * h) & (b[:, 0] > mid[0] - .2 * h)]
    nose = c[(c[:, 2] < mid[2]) & (c[:, 2] > mid[2] - 1.1 * h)]
    nose = nose[np.argmax(nose[:, 0])]
    top = c[(c[:, 2] > mid[2]) & (c[:, 2] < mid[2] + .8 * h)]
    return eL, eR, nose, h


_CACHE = {}


def _bridge():
    """For each point of the ICT face and head: the triangle of MakeHuman's head it lies on once the two are lined up."""
    if _CACHE:
        return _CACHE
    ref = MH + macro("male", 25)
    keep = np.zeros(len(MH), bool)
    keep[:13380] = True
    eL, eR, nose, h = _marks(ref)
    iL, iR = CO[slice(*PART["eyeL"])].mean(0), CO[slice(*PART["eyeR"])].mean(0)
    s = np.linalg.norm(iL - iR) / h
    mid = (eL + eR) / 2
    q = (ref - mid) * s + (iL + iR) / 2          # MakeHuman's head, in ICT's place
    n = PART["head"][1]
    tri = np.concatenate((FV[:, [0, 1, 2]], FV[:, [0, 2, 3]]))
    tri = tri[(keep[tri]).all(1) & (q[tri][:, :, 2].min(1) > CO[:n, 2].min() - .06)]
    warp = CO[:n].copy()
    # A few rounds of: find the nearest place, move there smoothly. The remaining error only blurs an already smooth difference.
    tree = cKDTree(q[tri].mean(1))
    mine = cKDTree(CO[:n])
    near_d, near_i = mine.query(CO[:n], k=60)
    for r in (.03, .02, .012):
        _, t = tree.query(warp)
        move = q[tri[t]].mean(1) - warp
        w = np.exp(-(near_d / r) ** 2)
        warp += (move[near_i] * w[..., None]).sum(1) / w.sum(1, keepdims=True)
    _, t = tree.query(warp, k=4)
    a = q[tri[t]].mean(2)
    w = 1 / (np.linalg.norm(a - warp[:, None], axis=2) + .002) ** 2
    _CACHE.update(tri=tri[t], w=w / w.sum(1, keepdims=True), s=s, ref=ref, near=(near_i, np.exp(-(near_d / .010) ** 2)), warp=warp)
    # Away from the features the two heads are only alike in the large, so the difference is spread over a few centimetres there.
    pick = np.random.default_rng(1).choice(n, 1400, replace=False)
    far = np.exp(-(np.linalg.norm(CO[:n, None] - CO[pick][None], axis=2) / .036) ** 2) / np.maximum(1e-6, np.array([len(k) for k in mine.query_ball_point(CO[pick], .02)]))[None]
    c = CO[LM[33]] + [-.03, 0, 0]
    r = np.linalg.norm((CO[:n] - c) / [1.0, .062 / .06, 1.05], axis=1)
    e = np.clip((r - .055) / .04, 0, 1)
    _CACHE.update(pick=pick, far=far / far.sum(1, keepdims=True), edge=(e * e * (3 - 2 * e))[:, None])
    return _CACHE


def carried(shape):
    """A MakeHuman shape as a difference on the ICT head, with the change of place and size taken out."""
    B = _bridge()
    new = MH + shape
    a, b = _marks(B["ref"]), _marks(new)
    k = a[3] / b[3]
    d = ((new - (b[0] + b[1]) / 2) * k - (B["ref"] - (a[0] + a[1]) / 2)) * B["s"]
    v = (d[B["tri"]].mean(2) * B["w"][..., None]).sum(1)
    i, w = B["near"]
    fine = (v[i] * w[..., None]).sum(1) / w.sum(1, keepdims=True)
    return fine * (1 - B["edge"]) + B["far"] @ fine[B["pick"]] * B["edge"], 1 / k


def follow(d, base):
    """Moves the eyes, teeth, gums, lashes and tear line with the skin around them."""
    n = PART["head"][1]
    out = np.zeros_like(CO)
    out[:n] = d
    lips, lids = LM[48:60], {"L": LM[42:48], "R": LM[36:42]}
    for name, (a, b) in PART.items():
        if name in ("face", "head"):
            continue
        if name[-1] in "LR" and name[:3] in ("eye", "tea", "las"):
            out[a:b] = d[lids[name[-1]]].mean(0)
        elif name in ("socket", "blend", "occl"):
            left = base[a:b, 1] > 0
            out[a:b][left], out[a:b][~left] = d[lids["L"]].mean(0), d[lids["R"]].mean(0)
        elif name == "mouth":
            _, i = cKDTree(base[:n]).query(base[a:b], k=6)
            near = d[i].mean(1)
            deep = np.clip((base[LM[62], 0] - base[a:b, 0]) / .02, 0, 1)[:, None]
            out[a:b] = near * (1 - deep) + d[lips].mean(0) * deep
        else:
            out[a:b] = d[lips].mean(0)
    return out


_twin = []


def even(co, k=.85):
    """Real faces are nearly, not exactly, the same on both sides. Mixes each side with the mirror of the other."""
    if not _twin:
        d, i = cKDTree(CO).query(CO * [1, -1, 1])
        # each part of the head looks for its twin in the matching part, or lids could be paired with eyeballs
        for name, (a, b) in PART.items():
            other = name[:-1] + dict(L="R", R="L").get(name[-1], "") if name[:3] in ("eye", "tea", "las") else name
            c, e = PART[other]
            d[a:b], q = cKDTree(CO[c:e]).query(CO[a:b] * [1, -1, 1])
            i[a:b] = q + c
        _twin.extend((i, np.clip(1 - (d - .0006) / .001, 0, 1)[:, None]))
    i, w = _twin
    return co + ((co[i] * [1, -1, 1]) - co) * w * k / 2


def seal(co, press=.0003):
    """Lips at rest touch along their whole length."""
    n = PART["face"][1]
    out = co.copy()
    up, lo = LM[[60, 61, 62, 63, 64]], LM[[60, 67, 66, 65, 64]]
    y = CO[up][:, 1]
    o = np.argsort(y)
    gap = np.interp(CO[:n, 1], y[o], (co[up] - co[lo])[o][:, 2] + press)
    line = np.interp(CO[:n, 1], y[o], ((CO[up] + CO[lo]) / 2)[o][:, 2])
    x = np.interp(CO[:n, 1], y[o], CO[up][o][:, 0])
    z = CO[:n, 2] - line
    w = np.exp(-(z / .011) ** 2) * np.exp(-((CO[:n, 0] - x) / .018) ** 2) * (np.abs(CO[:n, 1]) < np.abs(y).max() * 1.02)
    # which lip a point belongs to follows the surface, not the height: walk out from both lips along the mesh
    side = _lips()
    out[:n, 2] -= gap * w * side * .5
    return out


_lip = []


def _lips():
    """+1 on the skin above the mouth opening, -1 below it, smooth round the corners."""
    if not _lip:
        from scipy.sparse import coo_matrix
        from scipy.sparse.csgraph import dijkstra
        F = faces("M_Face")
        e = np.array([(f[k, 0], f[k - 1, 0]) for f in F for k in range(len(f))])
        e = e[(e < PART["face"][1]).all(1)]
        n = PART["face"][1]
        d = np.linalg.norm(CO[e[:, 0]] - CO[e[:, 1]], axis=1)
        g = coo_matrix((d, (e[:, 0], e[:, 1])), (n, n)).tocsr()
        a = dijkstra(g, False, LM[[61, 62, 63]], min_only=True)
        b = dijkstra(g, False, LM[[67, 66, 65]], min_only=True)
        _lip.append(np.clip((b - a) / .006, -1, 1))
    return _lip[0]


def head(seed, want, sex="male", age=30, race=None, weight=.5, mh=1.0, sculpt=None, fit=None, coef=None, sym=.85):
    """The neutral head, eyes at the origin. fit: a head already solved to match a portrait (see likeness.py)."""
    if fit:
        co = np.load(os.path.join(SRC, fit + ".npz"))["co"].astype(float)
        size = carried(macro(sex, age, race, .5, weight))[1]
        if sculpt:
            co = sculpt(co)
        mid = (co[slice(*PART["eyeL"])].mean(0) + co[slice(*PART["eyeR"])].mean(0)) / 2
        return co - mid, size
    co = CO + np.tensordot(identity(seed, start=coef, **want), IDN, 1)
    d, size = carried(macro(sex, age, race, .5, weight))
    co = seal(even(co + follow(d * mh, co), sym))
    if sculpt:
        co = sculpt(co)
    mid = (co[slice(*PART["eyeL"])].mean(0) + co[slice(*PART["eyeR"])].mean(0)) / 2
    return co - mid, size


_faces = {}


def faces(*mats, lo=0, hi=1 << 30):
    """Polygons (vertex, uv) of the given ICT materials."""
    if (mats, lo, hi) not in _faces:
        _faces[mats, lo, hi] = _get(mats, lo, hi)
    return _faces[mats, lo, hi]


def _get(mats, lo, hi):
    names = [str(n) for n in I["mats"]]
    ids = [names.index(m) for m in mats]
    out = []
    for s, c, m in zip(starts, I["counts"].astype(int), I["mat"]):
        if m in ids:
            f = I["loops"][s:s + c].astype(int)
            if lo <= f[0, 0] < hi:
                out.append(f)
    return out
