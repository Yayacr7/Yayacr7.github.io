"""Skin, painted from the surface itself: every texel knows where on the head it lies, so zones, pores and creases land where they should.

paint(person, head) -> colour (sRGB 0-1), normal, roughness and hair-root maps for the face tile, and the same for the back of the head.
Height is in metres. Big creases also move the mesh (see relief()); pores only live in the normal map.
"""
import os
import pickle
import tempfile

import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, minimum_filter
from scipy.spatial import cKDTree

import base as B

SK = {  # deep colour, and how it leans: sRGB
    "warm": ((194, 151, 129), (172, 94, 82)), "olive": ((186, 145, 120), (158, 94, 78)), "tan": ((181, 134, 108), (148, 82, 66)), "pale": ((208, 167, 148), (190, 104, 92)), "fair": ((222, 180, 160), (208, 118, 104)),
    "hero": ((180, 133, 103), (156, 90, 73)),
    "brown": ((138, 97, 78), (112, 60, 52)), "deep": ((97, 68, 57), (80, 44, 40)),
}
LIN = lambda c: np.where(np.asarray(c) <= .04045, np.asarray(c) / 12.92, ((np.asarray(c) + .055) / 1.055) ** 2.4)
SRGB = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / np.where(np.equal(b, a), 1e-9, np.subtract(b, a)), 0, 1))
CACHE_OK = 30  # days
RNG = np.random.default_rng(5)
LAT = [RNG.random((32, 32, 32)).astype(np.float32) for _ in range(4)]


def noise(P, size, k=0):
    """Smooth 3D noise, 0-1."""
    q = P / size + 100
    i = np.floor(q)
    f = q - i
    f = f * f * (3 - 2 * f)
    return map_coordinates(LAT[k], [(i[..., a] + f[..., a]) for a in range(3)], order=1, mode="grid-wrap")


def fbm(P, size, k=0, n=3):
    return sum(noise(P * (1 + .07 * j), size / 2 ** j, (k + j) % 4) * .5 ** j for j in range(n)) / sum(.5 ** j for j in range(n))


class Tile:
    """One square of the UV layout: for each texel, three mesh corners and their shares."""

    def __init__(self, mats, u0, n, uv=None, polys=None):
        self.n = n
        uv = B.I["uv"].astype(np.float64) if uv is None else uv
        tri = []
        for f in polys or B.faces(*mats):
            for k in range(1, len(f) - 1):
                tri.append((f[0], f[k], f[k + 1]))
        tri = np.array(tri)
        self.vi, T = tri[..., 0], uv[tri[..., 1]] - [u0, 0]
        X = np.stack((T[..., 0] * n - .5, (1 - T[..., 1]) * n - .5), -1)
        who = np.full((n, n), -1, np.int32)
        bary = np.zeros((n, n, 3), np.float32)
        for t, (a, b, c) in enumerate(X):
            x0, y0 = np.maximum(np.floor(np.minimum(np.minimum(a, b), c)).astype(int), 0)
            x1, y1 = np.minimum(np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1, n)
            if x1 <= x0 or y1 <= y0:
                continue
            gx, gy = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1))
            d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
            if abs(d) < 1e-9:
                continue
            w1 = ((gx - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (gy - a[1])) / d
            w2 = ((b[0] - a[0]) * (gy - a[1]) - (gx - a[0]) * (b[1] - a[1])) / d
            w0 = 1 - w1 - w2
            ok = (w0 > -.02) & (w1 > -.02) & (w2 > -.02)
            who[y0:y1, x0:x1][ok] = t
            bary[y0:y1, x0:x1][ok] = np.stack((w0, w1, w2), -1)[ok]
        # Gutters take the nearest texel, so mip levels never pull in black.
        ok = who >= 0
        self.mask = ok
        if not ok.all():
            yx = np.argwhere(ok)
            _, i = cKDTree(yx).query(np.argwhere(~ok), workers=4)
            who[~ok], bary[~ok] = who[tuple(yx[i].T)], bary[tuple(yx[i].T)]
        self.who, self.bary = who, bary

    def at(self, val):
        c = val[self.vi[self.who]]
        w = self.bary.reshape(self.bary.shape + (1,) * (val.ndim - 1))
        return (c * w).sum(2)

    def pixel(self, uv):
        return np.stack((uv[..., 0] * self.n - .5, (1 - uv[..., 1]) * self.n - .5), -1)


def splat(img, xy, val, w=1.0):
    """Adds soft dots at fractional places."""
    n = img.shape[0]
    x, y = xy[:, 0], xy[:, 1]
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = x - i, y - j
    for di, dj, s in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
        a, b = i + di, j + dj
        ok = (a >= 0) & (b >= 0) & (a < n) & (b < n)
        np.add.at(img, (b[ok], a[ok]), (val * s * w)[ok])


def curve(pts, n=80, closed=False):
    """Catmull-Rom through points."""
    p = np.asarray(pts, float)
    p = np.concatenate((p[-1:], p, p[:2])) if closed else np.concatenate((2 * p[:1] - p[1:2], p, 2 * p[-1:] - p[-2:-1]))
    m = len(p) - 3
    t = np.linspace(0, m, n, endpoint=not closed)
    i = np.minimum(t.astype(int), m - 1)
    f = (t - i)[:, None]
    a, b, c, d = p[i], p[i + 1], p[i + 2], p[i + 3]
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)


def to_line(P, pts):
    """Distance to a curve, and how far along it (0-1)."""
    d, i = cKDTree(pts).query(P.reshape(-1, 3), workers=4)
    return d.reshape(P.shape[:-1]), i.reshape(P.shape[:-1]) / (len(pts) - 1)


REST = B.CO - (B.CO[slice(*B.PART["eyeL"])].mean(0) + B.CO[slice(*B.PART["eyeR"])].mean(0)) / 2  # zones are drawn on the average head, for everybody
L = REST[B.LM]
_tiles = {}


CACHE = os.environ.get("REKINDLE_CACHE", os.path.join(tempfile.gettempdir(), "rekindle_skin"))


def tile(name, n):
    key = (name, n)
    file = os.path.join(CACHE, f"{name}_{n}.pickle")  # only ever written by this script
    if key not in _tiles and os.path.exists(file) and os.path.getmtime(file) > os.path.getmtime(__file__) - 86400 * CACHE_OK:
        with open(file, "rb") as f:
            _tiles[key] = pickle.load(f)
    if key not in _tiles:
        t = Tile(["M_Face"], 0, n) if name == "face" else Tile(["M_BackHead"], 1, n)
        P = t.at(REST).astype(np.float32)
        z = {"P": P}
        side = np.where(P[..., 1:2] > 0, 1.0, -1.0)
        A = np.concatenate((P[..., :1], np.abs(P[..., 1:2]), P[..., 2:]), -1)  # both halves folded together
        fold = lambda i: L[i] * [1, np.sign(L[i][1]) or 1, 1]
        z["A"], z["side"] = A, side[..., 0]
        if name == "face":
            ring = curve(L[48:60], 160, True)
            uvr = {}
            # inside the lip line or not: by angle around the mouth in the plane of the face
            c = L[[48, 54]].mean(0)
            ang = np.arctan2(ring[:, 2] - c[2], ring[:, 1] - c[1])
            rad = np.hypot(ring[:, 2] - c[2], ring[:, 1] - c[1])
            o = np.argsort(ang)
            pa, pr = np.arctan2(P[..., 2] - c[2], P[..., 1] - c[1]), np.hypot(P[..., 2] - c[2], P[..., 1] - c[1])
            z["lip"] = (pr - np.interp(pa, ang[o], rad[o], period=2 * np.pi)) * np.where(P[..., 0] > c[0] - .012, 1, 0) + np.where(P[..., 0] > c[0] - .012, 0, .05)  # metres outside (+) or inside (-) the lip line
            z["lip_u"] = (P[..., 1] - c[1]) / (L[54][1] - c[1])
            z["seam"] = to_line(P, curve(L[[48, 60, 61, 62, 63, 64, 54]], 80))[0]
            z["brow"], z["brow_t"] = to_line(A, curve([fold(i) for i in (22, 23, 24, 25, 26)], 80))
            up = curve([fold(i) for i in (42, 43, 44, 45)], 60)
            lo = curve([fold(i) for i in (42, 47, 46, 45)], 60)
            z["upper"], z["lower"] = to_line(A, up), to_line(A, lo)
            z["nose_tip"] = np.linalg.norm(P - L[30], axis=-1)
            z["alar"] = np.linalg.norm(A - (fold(35) + [-.004, .006, .006]), axis=-1)
            z["cheek"] = np.linalg.norm((A - (fold(45) * .45 + fold(54) * .55 + [-.004, .010, .002])) / [1.6, 1.15, .85], axis=-1)
            z["bag"] = np.linalg.norm((A - (fold(46) * .5 + fold(47) * .5 + [.004, -.002, -.011])) / [2.0, 1.5, .55], axis=-1)
        _tiles[key] = t, z
        os.makedirs(CACHE, exist_ok=True)
        with open(file, "wb") as f:
            pickle.dump((t, z), f, protocol=5)
    return _tiles[key]


def beard_zone(A, z):
    """Where a man's beard grows, 0-1: jaw, chin, lip, down the neck; clear of the lips and the upper cheek."""
    x, y, h = A[..., 0], A[..., 1], A[..., 2]
    ear = L[14] * [1, abs(np.sign(L[14][1])), 1]
    line = np.interp(y, [0, .018, .030, .045, .060, .075], [L[33][2] + .002, L[33][2] - .004, L[48][2] + .004, L[48][2] + .016, L[33][2] + .012, L[27][2] - .010])
    top = ss(.013, -.013, h - line + (fbm(A, .008) - .5) * .010 + (fbm(A, .0028, 1) - .5) * .006)
    neck = ss(L[8][2] - .034, L[8][2] - .018, h - .35 * (x - L[8][0]) * 0 - .25 * y)
    back = ss(ear[0] - .030, ear[0] - .016, x)
    return top * neck * back * ss(*((.0001, .0014) if z.get("close") else (.0008, .0035)), z["lip"])


def lines(p, z):
    """Creases: (curves on the folded face, depth in millimetres, width in millimetres) as one height field, plus broad folds and bags."""
    A, P, age = z["A"], z["P"], p["age"]
    old = ss(20, 72, age)
    f = lambda i: L[i] * [1, np.sign(L[i][1]) or 1, 1]
    h = np.zeros(A.shape[:-1])
    wob = (fbm(P, .018, 1) - .5)

    def crease(pts, depth, width, fade=(.15, .85), where=A, puff=.35):
        nonlocal h
        d, t = to_line(where + wob[..., None] * .003, curve(pts, 90))
        k = ss(0, fade[0], t) * ss(1, fade[1], t)
        w = width / 1000
        h += (-np.exp(-(d / w) ** 2) + puff * np.exp(-((d - 2.2 * w) / (1.6 * w)) ** 2)) * k * depth / 1000

    if age < 16:
        return h
    top = f(24)
    for j, up in enumerate((.018, .027, .036, .045)):  # forehead, following the brows
        crease([[top[0] + .006 - .10 * up, 0, top[2] + up - .002], [top[0] - .10 * up, .016, top[2] + up + .001], [top[0] - .014 - .10 * up, .034, top[2] + up - .001], [top[0] - .034 - .1 * up, .050, top[2] + up - .010]], (.10 + .55 * old) * (1, .85, .7, .4)[j] * p.get("frown", 1), 1.0 + .5 * old, (0, .6))
    b = f(22)
    crease([b + [.003, -.004, -.004], b + [.003, -.0035, .008], b + [0, -.002, .017]], (.22 + .75 * old) * p.get("frown", 1), 1.2, (.25, .6))
    crease([b + [.002, -.0015, -.001], b + [.001, .001, .006], b + [-.002, .003, .013]], (.08 + .3 * old) * p.get("frown", 1), .9, (.25, .6))
    e = f(45)
    for j, (dy, dz) in enumerate(((.022, .010), (.024, .001), (.022, -.008), (.017, -.015))):  # crow's feet
        crease([e + [-.004, .006, .001 - .002 * j], e + [-.010, .006 + dy * .5, dz * .5 - .001], e + [-.022, .004 + dy, dz]], (.08 + .55 * old) * (1, 1, .8, .5)[j], .7, (.2, .5))
    n, m = f(35), f(54)
    crease([n + [-.006, .008, .010], n + [-.006, .014, .001], (n + m) / 2 + [-.004, .013, .001], m + [-.006, .011, .004], m + [-.010, .013, -.010]], .20 + 1.15 * old, 1.9 + 1.1 * old, (.12, .55), puff=.6)  # nose to mouth
    crease([m + [-.002, .003, -.002], m + [-.003, .006, -.011], m + [-.007, .008, -.024]], .10 + .75 * old, 1.6, (.2, .5))
    lo = [f(42), f(47), f(46), f(45)]
    crease([q + [0, 0, -.0045 - .001 * k] for k, q in enumerate(lo)], .16 + .4 * old, .8, (.1, .8))
    crease([lo[0] + [-.001, .002, -.005], lo[1] + [-.002, .0, -.012], lo[2] + [-.004, .004, -.015], lo[3] + [-.008, .004, -.012]], .15 + .85 * old, 2.0, (.1, .55))
    chin = f(8)
    crease([[f(57)[0] - .001, 0, f(57)[2] - .009], [f(57)[0] - .003, .010, f(57)[2] - .010], [f(57)[0] - .009, .020, f(57)[2] - .013]], .2 + .5 * old, 2.2, (0, .5))
    if age > 45:
        for j, dz in enumerate((-.030, -.046, -.062)):
            crease([[chin[0] - .030 - .008 * j, 0, chin[2] + dz], [chin[0] - .037 - .008 * j, .025, chin[2] + dz + .004], [chin[0] - .062 - .008 * j, .048, chin[2] + dz + .014]], .2 + .7 * old, 1.6, (0, .5))
    # Upright lines on an old lip
    h -= ss(.010, .001, z["lip"]) * ss(-.001, .001, z["lip"]) * np.maximum(0, np.sin(z["lip_u"] * 46 + wob * 9)) ** 3 * old ** 2 * .00022
    return h * (1 + .9 * ss(55, 78, age)) * (1 + (p.get("wear", 1) - 1) * .8 if p.get("lead") else 1)


def relief(p, co):
    """The broad part of the creases, bags and jowls, given to the mesh itself, moved along x (out of the face)."""
    t, z = tile("face", 512)
    h = gaussian_filter(lines(p, z), 1.2)
    old = ss(38, 80, p["age"])
    h += (np.exp(-(z["bag"] / .008) ** 2) * .0020 * old - np.exp(-(z["cheek"] / .016) ** 2) * .0034 * ss(45, 80, p["age"])) * p.get("wear", 1)
    out = np.zeros(len(co))
    uv, F = B.I["uv"], np.concatenate(B.faces("M_Face"))
    xy = t.pixel(uv[F[:, 1]].astype(float))
    out[F[:, 0]] = map_coordinates(h, [xy[:, 1], xy[:, 0]], order=1, mode="nearest")
    return out


def strokes(t, uv_at, start, direction, length, value, steps=9):
    """Draws short hairs into an image. start: vertex shares are not needed: hairs move in texels directly."""
    img = np.zeros((t.n, t.n))
    for k in range(steps):
        s = k / (steps - 1)
        splat(img, start + direction * (length * s)[:, None], value * (1 - .75 * s))
    return img


def scatter(t, P, density, rng, count):
    """Random texels, chosen by real surface area times density."""
    gy, gx = np.gradient(P, axis=0), np.gradient(P, axis=1)
    area = np.linalg.norm(np.cross(gx, gy), axis=-1) * t.mask * density
    c = np.cumsum(area.ravel())
    i = np.searchsorted(c, rng.random(count) * c[-1])
    y, x = np.divmod(np.minimum(i, t.n * t.n - 1), t.n)
    return np.stack((x + rng.random(count) - .5, y + rng.random(count) - .5), 1), y, x


def flow(P):
    """Texel step for a given 3D step: the inverse of the surface's own stretch."""
    gx, gy = np.gradient(P, axis=1), np.gradient(P, axis=0)
    a, b, c = (gx * gx).sum(-1), (gx * gy).sum(-1), (gy * gy).sum(-1)
    d = np.maximum(a * c - b * b, 1e-20)

    def go(V, y, x):
        u, v = (gx[y, x] * V).sum(-1), (gy[y, x] * V).sum(-1)
        A, Bb, C, D = a[y, x], b[y, x], c[y, x], d[y, x]
        r = np.stack(((C * u - Bb * v) / D, (A * v - Bb * u) / D), -1)
        k = np.linalg.norm(r, axis=1, keepdims=True)
        return r / np.maximum(k, 1e-9) * np.minimum(k, 60)
    return go, gx, gy


def to_normal(h, gx, gy, mask=None):
    """Height in metres to a tangent-space normal (x right, y up in the image)."""
    dx, dy = np.gradient(h, axis=1) / np.maximum(np.linalg.norm(gx, axis=-1), 2e-5), np.gradient(h, axis=0) / np.maximum(np.linalg.norm(gy, axis=-1), 2e-5)
    ok = (np.linalg.norm(gx, axis=-1) > 4e-5) & (np.linalg.norm(gy, axis=-1) > 4e-5)  # flat in the gutters between islands
    if mask is not None:
        ok &= minimum_filter(mask, 5)
    n = np.stack((-dx * ok, dy * ok, np.ones_like(h)), -1)
    return n / np.linalg.norm(n, axis=-1, keepdims=True)


def brow_line(p, n=200):
    """The middle of the (left) brow, from the nose to the temple. The painted hairs and the hair cards both follow this one line."""
    line = curve([L[i] * [1, np.sign(L[i][1]) or 1, 1] for i in (22, 23, 24, 25, 26)], n)
    s = np.linspace(0, 1, n)
    line = line + [0, 0, p.get("brow_low", 0)]
    line[:, 2] -= p.get("brow_flat", 0) * np.interp(s, [0, .25, .6, 1], [.0062, .0050, .0022, 0])  # low by the nose, highest past the middle: a set brow, not a worried one
    line[:, 1] -= (1 - s) ** 2 * p.get("brow_flat", 0) * .0022  # and it starts nearer the nose
    return line


def paint(p, co, name="face", n=1536, hair=None):
    """hair: function(places on the average head) -> 0-1, where the scalp hair grows."""
    t, z = tile(name, n)
    rng = np.random.default_rng(p["seed"] * 7 + (name == "face"))
    P, A, real = z["P"], z["A"], t.at(co)
    go, gx, gy = flow(real)
    age, old, male = p["age"], ss(28, 78, p["age"]), p["sex"] == "male" and p["age"] > 16
    base, red = LIN(np.array(SK[p["skin"]][0]) / 255), LIN(np.array(SK[p["skin"]][1]) / 255)
    dark = p["skin"] in ("brown", "deep")
    C = np.broadcast_to(base, P.shape).copy()
    mixin = lambda C, c, k: C + (np.asarray(c) - C) * np.clip(k, 0, 1)[..., None]
    big, mid, fine = fbm(P, .045, 0), fbm(P, .012, 1), fbm(P, .0032, 2)
    C *= (1 + (big - .5) * .26 + (mid - .5) * .24 + (fine - .5) * .24)[..., None]
    C = mixin(C, red, .26 * ss(.42, .75, fbm(P, .008, 3)) + .06)                          # blotches
    C = mixin(C, base * [1.02, .97, .74], .28 * ss(.4, .7, fbm(P, .03, 2)))               # yellower patches
    if p.get("photo"):
        import photo
        k = photo.tint(p["photo"])
        k = np.concatenate((k, np.ones((len(co) - len(k), 3))))
        far = ss(.105, .060, P[..., 2])[..., None]  # the photographed scalp is shaved: ours has its own hair
        k = np.log(t.at(k))
        grey = k.mean(-1, keepdims=True)  # light and dark, then colour: how much of each depends on the skin
        C *= np.exp((grey * p.get("photo_light", .5) + (k - grey) * (.45 if dark else .85)) * far)
    rough = (.58 if dark else .50) + (mid - .5) * .10 + (fine - .5) * .08
    h = np.zeros(P.shape[:2])
    ear = ss(.066, .078, A[..., 1]) * ss(-.060, -.045, P[..., 0])
    C = mixin(C, red, .34 * ear * (.5 if dark else 1))
    C = mixin(C, base * [.93, .90, .86], .5 * ss(L[8][2] - .01, L[8][2] - .05, P[..., 2]))  # the neck sees less sun
    pores = np.ones(P.shape[:2]) * .55
    if name == "face":
        k = .5 if dark else 1
        flush = p.get("flush", 1) * k
        C = mixin(C, red, flush * (.34 * np.exp(-(z["cheek"] / .020) ** 2) * (.6 + mid * .8) + .40 * np.exp(-(z["nose_tip"] / .013) ** 2) + .42 * np.exp(-(z["alar"] / .009) ** 2)))
        C = mixin(C, base * [1.05, 1.0, .88], .35 * ss(L[24][2] + .008, L[24][2] + .03, P[..., 2]))
        shade = base * ([.56, .58, .64] if dark else [.70, .56, .58])
        C = mixin(C, shade, (.30 + .30 * old) * np.exp(-(z["bag"] / .0085) ** 2) * p.get("tired", 1))
        C = mixin(C, shade * [1.12, .98, .98], (.42 if age > 15 else .22) * p.get("lid", 1) * ss(.010, .002, z["upper"][0]))
        lid = np.minimum(z["upper"][0], z["lower"][0])
        C = mixin(C, LIN(np.array((176, 104, 96)) / 255) * (.55 if dark else 1), .55 * ss(.0026, .0007, lid))
        C = mixin(C, base * .30, (.55 if age > 15 else .2) * ss(.0020, .0004, z["upper"][0]))                    # lash roots
        # Oily down the middle, matt on the cheeks
        tz = np.maximum(ss(.030, .010, A[..., 1]) * ss(L[24][2] - .004, L[24][2] + .02, P[..., 2]), np.maximum(np.exp(-(z["nose_tip"] / .020) ** 2), ss(.012, .004, A[..., 1]) * ss(L[33][2], L[33][2] + .01, P[..., 2])))
        rough += -.13 * tz + .05 * np.exp(-(z["cheek"] / .022) ** 2) - .06 * ss(.010, .003, lid) + .05 * old
        pores = .45 + .75 * np.exp(-(z["nose_tip"] / .020) ** 2) + .55 * np.exp(-(z["cheek"] / .020) ** 2) + .25 * tz
        pores *= ss(.002, .010, lid)
        # Lips
        lp = p.get("lip", (204, 140, 128) if age < 16 else (172, 112, 100) if not dark else (122, 76, 68))
        inside = ss(.0009, -.0011, z["lip"] + (mid - .5) * .0012)
        lc = LIN(np.array(lp) / 255) * (1 + (fine - .5) * .30)[..., None]
        lc = lc * (1 - .42 * ss(.0035, .0003, z["seam"]))[..., None] * (1 - .16 * ss(L[62][2] - .001, L[62][2] + .003, P[..., 2]))[..., None]  # the upper lip faces the ground
        C = C * (1 - inside[..., None] * .92) + lc * inside[..., None] * .92
        rough = rough * (1 - inside) + (.46 + (fine - .5) * .18) * inside
        pores *= 1 - inside
        folds = np.maximum(0, np.sin(z["lip_u"] * 62 + (mid - .5) * 14)) ** 2 * (.5 + noise(P, .003))
        h -= inside * folds * .00010 * ss(.0, .002, z["seam"])
        h += np.exp(-((z["lip"] - .0004) / .0011) ** 2) * .00012
        cr = lines(p, z)
        h += cr - gaussian_filter(cr, n / 512 * 1.2) * .6
        C *= (1 + np.clip(cr * 1000, -1.2, 0) * .16)[..., None]
    # Pores: one dimple around each of many points spread over the real surface
    q, y, x = scatter(t, real, np.maximum(pores, .02), rng, 60000 if name == "face" else 14000)
    d, i = cKDTree(real[y, x]).query(real.reshape(-1, 3), k=2, workers=4)
    size = (.00016 + .00020 * rng.random(len(y)) * pores[y, x])[i[:, 0]]
    dim = np.exp(-(d[:, 0] / size) ** 2).reshape(n, n)
    web = np.clip((d[:, 1] - d[:, 0]) / .00022, 0, 1).reshape(n, n)
    h += (-dim * .00017 * pores + web * .00004 * (.6 + old)) * p.get("pores", 1)
    h += ((fine - .5) * .00011 + (noise(real, .0011) - .5) * .000045) * (.7 + old)
    C *= (1 - dim * .24 * pores.clip(0, 1))[..., None]
    # Freckles, moles, age spots
    sp = p.get("spots", 1)
    for count, r0, r1, dark_k, tint in ((int(260 * sp), .0004, .0010, .30, (.62, .44, .30)), (int(9 * sp), .0008, .0017, .75, (.32, .20, .15)), (int(120 * old ** 2 * sp), .0012, .0034, .30, (.60, .44, .32))):
        if count:
            q, y, x = scatter(t, real, ss(.008, .016, A[..., 1]) + .02, rng, count)  # not on the middle line
            d, i = cKDTree(real[y, x]).query(real.reshape(-1, 3), workers=4)
            r = (r0 + (r1 - r0) * rng.random(count) ** 2)[i].reshape(n, n)
            C = mixin(C, base * tint, ss(1, .55, d.reshape(n, n) / r + (fine - .5) * .8) * dark_k)
    hairs = np.zeros((n, n))
    tone = LIN(np.array(p["hair"]) / 255)

    def grow(density, count, vec, length, strong, sway=.35):
        nonlocal hairs
        q, y, x = scatter(t, real, density, rng, count)
        V = vec(P[y, x], z["side"][y, x]) + rng.normal(0, sway, (count, 3))
        V /= np.linalg.norm(V, axis=1, keepdims=True)
        s = go(V * length, y, x)
        hairs = np.maximum(hairs, np.clip(strokes(t, None, q, s, .5 + .7 * rng.random(count), strong * (.55 + .45 * rng.random(count))), 0, 1))

    if name == "face":
        side = lambda s, v: np.stack((np.full_like(s, v[0]), s * v[1], np.full_like(s, v[2])), 1)
        if male and p.get("beard"):
            zone = beard_zone(A, {**z, "close": p.get("fine_beard")})
            C = mixin(C, C.mean((0, 1)) * ([.34, .35, .38] if p.get("lead") else [.60, .64, .70]), zone * (.46 if p.get("lead") else .34) * min(1.0, p["beard"]))
            if p.get("fine_beard"):  # an even three-day stubble: a grey-brown cast under very many short, soft hairs
                C = mixin(C, base * [.30, .31, .335], zone * (.50 + .20 * ss(.030, .010, np.abs(A[..., 1]))) * (.62 + .76 * fbm(P, .006, 1)) * p.get("cast_k", 1))  # heavier on lip and chin
                grow(zone * (.6 + .4 * ss(.3, .6, fbm(P, .007))), 52000, lambda P, s: side(s, (-.05, .25, -1)), .0021, .62, .45)
            else:
                grow(zone * (.35 + .65 * ss(.3, .6, fbm(P, .007))), int(30000 * p["beard"]), lambda P, s: side(s, (-.05, .25, -1)), .0016 + .0016 * p["beard"], .85, .5)
        # Under the brow cards: a shadow of skin seen through hair, and fine short hairs that follow the same line
        th, line = p.get("brow", 1), brow_line(p, 90)
        bd, bt = to_line(A, line)
        w = np.interp(bt, [0, .12, .45, .75, 1], [.0030, .0044, .0043, .0031, .0010]) * (.62 + .38 * th)
        zone = ss(w * 1.1, w * .35, bd + (fine - .5) * .0016) * (ss(.0, .30, bt) * ss(1.0, .80, bt) if p.get("lead") else ss(-.02, .10, bt)) * np.where(P[..., 0] > .0, 1, 0)
        tone_b = LIN(np.array(p.get("brow_tone", p["hair"])) / 255)
        C = mixin(C, tone_b * .55 + C * .45, zone * .30 * th)

        def brow(P, s):
            _, k = to_line(np.abs(P) * [1, 1, 0] + P * [0, 0, 1], line)
            up = np.interp(k, [0, .25, .6, 1], [1.5, .75, .15, -.35])
            return np.stack((np.full(len(P), -.25), s, up), 1)
        grow(zone, int(2300 * th), brow, .0052, .62, .20)
    if hair is not None:
        zone = hair(P)
        C = mixin(C, tone * .7 + C * .3, zone * p.get("cover", .85))
        edge = ss(.02, .5, zone) * 1.0
        grow(edge, 26000 if name == "face" else 30000, lambda P, s: np.stack((np.full(len(P), -.8), s * .25, np.full(len(P), .1)), 1), .0065, .8, .3)
    if hair is not None and p.get("lead"):  # so near-black hair never shows a pale scalp between its locks
        k = (.96 * np.clip(zone, 0, 1) ** 1.5)[..., None]
        C = C * (1 - k) + tone * k
    C = C * (1 - hairs[..., None] * .92) + tone * hairs[..., None] * .92
    rough = np.clip(rough + dim * .06, .22, .8)
    N = to_normal(h + gaussian_filter(hairs, .6) * .00004, gx, gy, t.mask)
    return dict(color=SRGB(np.clip(C, 0, 1)), normal=N, rough=rough)
