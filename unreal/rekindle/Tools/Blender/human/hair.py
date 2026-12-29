"""Hair as strand cards: narrow ribbons that follow combed guide curves, each painted with a lock of fine hairs.

Three passes give depth: a short dense undercoat, the main locks, and a few loose hairs that break the outline. The scalp under them is
painted with roots by skin.py, so there is no hard hairline. Roots are placed on the average head, so they are the same mesh points
whatever the face; brows and beard are tied to those points and move with the expressions.
"""
import numpy as np
from scipy.spatial import cKDTree

import base as B
from skin import REST, L, curve, fbm, ss

UP = np.array([0, 0, 1.0])
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
C0 = np.array([-.075, 0, .02])  # the middle of the skull
N_SKIN = B.PART["head"][1]
QUADS = np.array([f[:, 0] for f in B.faces("M_Face", "M_BackHead") if len(f) == 4 and f[:, 0].max() < N_SKIN])
TRI = np.concatenate((QUADS[:, [0, 1, 2]], QUADS[:, [0, 2, 3]]))


def azimuth(P):
    return np.degrees(np.arctan2(np.abs(P[..., 1]), P[..., 0] - C0[0]))


LINES = {  # height of the hairline at each angle from the front
    "full": ([0, 14, 27, 38, 47, 55, 62, 69, 74, 80, 100, 110, 122, 150, 180], [.067, .065, .062, .058, .046, .024, .000, -.014, -.002, .020, .022, .000, -.038, -.074, -.080]),
    "receding": ([0, 12, 24, 34, 44, 53, 62, 69, 74, 80, 100, 110, 122, 150, 180], [.076, .077, .080, .078, .062, .034, .004, -.014, -.002, .020, .022, .000, -.038, -.074, -.080]),
    "soft": ([0, 14, 27, 38, 47, 55, 62, 69, 76, 82, 100, 110, 122, 150, 180], [.058, .059, .060, .053, .040, .026, .014, .008, .010, .020, .022, -.004, -.040, -.080, -.086]),
}


def zone(line, blur=.007):
    a, h = LINES[line]

    def f(P):
        return ss(-blur, blur, P[..., 2] - np.interp(azimuth(P), a, h) + (fbm(P, .009, 1) - .5) * .010)
    return f


def normals(co, tri):
    n = np.cross(co[tri[:, 1]] - co[tri[:, 0]], co[tri[:, 2]] - co[tri[:, 0]])
    out = np.zeros_like(co)
    for k in range(3):
        np.add.at(out, tri[:, k], n)
    return unit(out)


def roots(co, dens, count, rng):
    """Places on the skin: triangle corners and shares, chosen by area times density."""
    a = np.linalg.norm(np.cross(co[TRI[:, 1]] - co[TRI[:, 0]], co[TRI[:, 2]] - co[TRI[:, 0]]), axis=1)
    c = np.cumsum(a * dens(REST[TRI].mean(1)))
    # evenly spread: stratified along the running sum
    t = np.searchsorted(c, (np.arange(count) + rng.random(count)) / count * c[-1]).clip(0, len(TRI) - 1)
    u = rng.random((count, 2))
    u = np.where(u.sum(1, keepdims=True) > 1, 1 - u, u)
    w = np.stack((1 - u.sum(1), u[:, 0], u[:, 1]), 1)
    o = rng.permutation(count)
    return TRI[t][o], w[o]


class Skull:
    def __init__(self, co):
        self.co, self.n = co[:N_SKIN], normals(co[:N_SKIN], TRI)
        self.tree = cKDTree(self.co)

    def out(self, p, least):
        """Keeps points at least this far outside the skin."""
        _, i = self.tree.query(p)
        d = ((p - self.co[i]) * self.n[i]).sum(1)
        return p + self.n[i] * np.maximum(0, least - d)[:, None], self.n[i]


def grow(sk, tri, w, comb, length, lift, steps=7, gravity=.0, curl=None, clump=None, rng=None, hug=.0022):
    """Guide curves from the roots. comb(rest place, share along) -> wanted direction; lift: how upright at the root."""
    p = (sk.co[tri] * w[..., None]).sum(1)
    n = unit((sk.n[tri] * w[..., None]).sum(1))
    rest = (REST[tri] * w[..., None]).sum(1)
    out, d = [p - n * .0015], None
    step = length / steps
    for k in range(steps):
        s = (k + .5) / steps
        want = comb(rest, s)
        want = want - n * (want * n).sum(1, keepdims=True) * .8
        up = lift * (1 - s) ** 1.5
        v = unit(unit(want) + n * np.reshape(up, (-1, 1)) - UP * gravity * s)
        d = v if d is None else unit(d * .45 + v * .55)
        q = out[-1] + d * step[:, None]
        q, m = sk.out(q, hug + .0010 * k)
        n = unit(n * .4 + m * .6)
        out.append(q)
    G = np.stack(out, 1)
    lock = None
    if clump is not None:  # neighbours lean together toward the tips
        many, amount = clump
        _, i = cKDTree(rest[:many]).query(rest)
        s = np.linspace(0, 1, steps + 1)[None, :, None] ** 1.3
        lock = i
        G = G * (1 - s * amount) + (G[i] - G[i][:, :1] + G[:, :1] * .35 + G[i][:, :1] * .65) * s * amount
    if curl is not None:
        r, turns, *together = curl  # together: a whole lock waves as one
        s = np.linspace(0, 1, steps + 1)[None, :]
        T = unit(np.gradient(G, axis=1))
        a = unit(np.cross(T, UP + .01))
        b = np.cross(T, a)
        start, turn = rng.random((len(G), 1)), np.where(rng.random((len(G), 1)) > .5, 1, -1)
        if together and lock is not None:
            start, turn = start[lock] + (start - .5) * .16, turn[lock]
        ph = start * 6.283 + s * turns * 6.283 * turn
        rr = r * np.minimum(1, s * 4) * (.7 + .6 * rng.random((len(G), 1)))
        G = G + (a * np.cos(ph)[..., None] + b * np.sin(ph)[..., None]) * rr[..., None]
    return G, unit((sk.n[tri] * w[..., None]).sum(1))


def ribbons(G, N, width, cols, rng, roll=.5, taper=.55, flat=None):
    """Turns guide curves into cards. Returns positions, normals, uv (inside the hair tile), quads and the curve number of each vertex."""
    n, k = G.shape[:2]
    T = unit(np.gradient(G, axis=1))
    out = unit(G - C0) if flat is None else np.repeat(N[:, None], k, 1)
    S = unit(np.cross(T, out))
    a = rng.normal(0, roll, (n, 1, 1))
    S = S * np.cos(a) + np.cross(T, S) * np.sin(a)
    s = np.linspace(0, 1, k)[None, :, None]
    w = np.reshape(width, (-1, 1, 1)) * (1 - (1 - taper) * s) * .5
    P = np.stack((G - S * w, G + S * w), 2).reshape(-1, 3)
    flip = rng.random(n) > .5
    c = rng.integers(cols[0], cols[1], n)
    u0, u1 = (c + .04) / 8, (c + .96) / 8
    U = np.where(flip[:, None], np.stack((u1, u0), 1), np.stack((u0, u1), 1))
    uv = np.stack((np.repeat(U[:, None], k, 1), np.repeat(np.repeat(1 - s * .985 - .005, 2, 2), n, 0)), -1).reshape(-1, 2)
    face = unit(np.cross(S, T))
    face *= np.sign((face * out).sum(-1, keepdims=True) + 1e-9)
    nor = unit(out * .72 + face * .28)
    nor = np.repeat(nor[:, :, None], 2, 2).reshape(-1, 3)
    i = (np.arange(n)[:, None] * k * 2 + np.arange(k - 1)[None] * 2).reshape(-1)
    q = np.stack((i, i + 1, i + 3, i + 2), 1)
    return dict(pos=P, nor=nor, uv=uv, quads=q, curve=np.repeat(np.arange(n), 2 * k))


def merge(parts):
    out, at, c = {k: [] for k in parts[0]}, 0, 0
    for p in parts:
        for k in p:
            out[k].append(p[k] + (at if k == "quads" else c if k == "curve" else 0))
        at += len(p["pos"])
        c += p["curve"].max() + 1
    return {k: np.concatenate(v) for k, v in out.items()}


def strand_tile(n, tone, rng, wave=0.0, grey=0.0):
    """Eight locks side by side, root at the top: colour (linear) and alpha."""
    big = 2
    m = n * big
    col, alpha, hi = np.zeros((m, m)), np.zeros((m, m)), np.zeros((m, m))
    rows = np.arange(m)
    s = rows / m
    for c in range(8):
        w = m / 8
        count = (46, 46, 40, 34, 26, 18, 9, 5)[c]
        for _ in range(count):
            x0 = rng.normal(.5, .19 if c < 6 else .24)
            x1 = x0 * .55 + .5 * .45 + rng.normal(0, .10)
            bend = rng.normal(0, .07) * np.sin(s * np.pi) + wave * np.sin(s * 9 + rng.random() * 6.3) * .1
            x = np.clip(x0 + (x1 - x0) * s + bend, .05, .95)
            end = rng.uniform(.62, 1.0)
            th = (rng.uniform(1.5, 2.9) if c < 6 else rng.uniform(1.0, 1.5)) * m / 1024
            wd = th * np.clip((end - s) / .28, 0, 1) ** .7
            tint = rng.uniform(.55, 1.3) * (rng.uniform(1.8, 3.2) if rng.random() < grey else 1)
            px = (c + x) * w
            for o in range(-4, 5):
                j = np.floor(px).astype(int) + o
                k = np.clip(wd * .5 + .5 - np.abs(j + .5 - px), 0, 1)
                ok = (j >= c * w) & (j < (c + 1) * w) & (k > 0)
                r, j, k = rows[ok], j[ok], k[ok]
                shade = tint * (1 - .30 * ((j + .5 - px[ok]) / np.maximum(wd[ok], .5)) ** 2)
                col[r, j] = np.where(k >= alpha[r, j] * .8, shade, col[r, j])
                alpha[r, j] = np.maximum(alpha[r, j], k)
    # colour bleeds outward so smaller mip levels stay the right tone
    from scipy.ndimage import gaussian_filter
    a = gaussian_filter(alpha, 6 * m / 1024) + 1e-4
    b = gaussian_filter(col * alpha, 6 * m / 1024) / a
    col = col * alpha + np.clip(b, .4, 1.8) * (1 - alpha)
    down = lambda x: x.reshape(n, big, n, big).mean((1, 3))
    col, alpha = down(col), down(alpha)
    root = np.interp(np.arange(n) / n, [0, .12, .5, 1], [.55, .82, 1.0, 1.12])[:, None]
    return (np.asarray(tone)[None, None] * (col * root)[..., None]), np.clip(alpha * 1.25, 0, 1)


def side(P):
    return np.where(P[:, 1] > 0, 1.0, -1.0)


def style(name, sk, rng, lod=1.0):
    """The hair on the head. Returns merged cards, most important first within each pass."""
    a = lambda P: azimuth(P)
    Pp = lambda tri, w: (REST[tri] * w[..., None]).sum(1)
    many = lambda k: max(20, int(k * lod))
    fat = lod ** -.55
    R = []

    def layer(line, count, comb, length, lift, width, cols, blur=.006, only=None, **kw):
        z = zone(line, blur)
        dens = z if only is None else (lambda P: z(P) * only(P))
        tri, w = roots(sk.co, dens, many(count), rng)
        P = Pp(tri, w)
        ln = length(P) * rng.uniform(.72, 1.18, len(P))
        roll, taper = kw.pop("roll", .45), kw.pop("taper", .6)
        G, N = grow(sk, tri, w, comb, ln, lift(P) if callable(lift) else lift, rng=rng, **kw)
        if name not in ("mop", "tousled"):  # nothing may stray onto the forehead
            _, i = sk.tree.query(G)
            Q = REST[i]
            low = Q[..., 2] - np.interp(azimuth(Q), *LINES[line])
            fine = ~((azimuth(Q) < 52) & (low < -.005)).any(1)
            G, N, P = G[fine], N[fine], P[fine]
        R.append(ribbons(G, N, (width * fat) * rng.uniform(.7, 1.2, len(P)), cols, rng, roll=roll, taper=taper))

    top = lambda P: ss(.030, .075, P[:, 2] - .22 * np.clip(-P[:, 0] - .10, 0, 1)) * ss(125, 95, a(P))
    J = lambda k: rng.normal(0, k, 3)
    if name == "swept":  # grown out a little, pushed back by hand
        def comb(P, s):
            t = top(P)[:, None]
            back = np.stack((np.full(len(P), -1.0), .30 * side(P) - .30, .10 - .9 * s * np.ones(len(P))), 1)
            down = np.stack((np.full(len(P), -.55), .05 * side(P), np.full(len(P), -1.0)), 1)
            wild = np.stack([fbm(P, .022, i) - .5 for i in range(3)], 1) * 1.1
            return back * t + down * (1 - t) + wild
        ln = lambda P: .011 + .040 * top(P) * (1 - .35 * ss(.0, -.06, -P[:, 0] - .09)) + .010 * ss(110, 150, a(P)) * (1 - top(P))
        layer("full", 1300, comb, lambda P: ln(P) * .62, lambda P: .25 + .25 * top(P), .0085, (0, 3), steps=4)
        layer("full", 1500, comb, ln, lambda P: .30 + .52 * top(P), .0066, (1, 6), clump=(190, .28), blur=.004, gravity=.25)
        layer("full", 420, comb, lambda P: ln(P) * 1.08, lambda P: .40 + .65 * top(P), .0050, (6, 8), roll=.9, gravity=.2)
        layer("full", 380, comb, lambda P: ln(P) * .75, .5, .0045, (5, 8), only=lambda P: ss(.020, .002, P[..., 2] - np.interp(azimuth(P), *LINES["full"])))
    elif name == "tousled":  # thick, dark, a hand's width long: lifted off the forehead, thrown to one side, breaking into loose waves
        def comb(P, s):
            t = top(P)[:, None]
            f = ss(-.02, .06, P[:, 0])[:, None]
            r = np.tanh((P[:, 1] - .026) / .014)  # falls to both sides of a loose parting, left of the middle
            back = np.stack((-.62 - .25 * s + .25 * f[:, 0] * (1 - s), r * (.62 + .05 * s), .70 - 2.0 * s + 0 * P[:, 0]), 1)
            down = np.stack((np.full(len(P), -.75), .06 * side(P), -.85 + 0 * P[:, 0]), 1)
            wild = np.stack([fbm(P, .040, i) - .5 for i in range(3)], 1) * 1.2
            return back * t + down * (1 - t) + wild
        ln = lambda P: .030 + .078 * top(P) + .012 * ss(88, 125, a(P)) * (1 - top(P)) + .014 * ss(60, 84, a(P)) * (1 - top(P))
        layer("full", 1500, comb, lambda P: ln(P) * .50, lambda P: .30 + .30 * top(P), .0115, (0, 3), steps=4)
        layer("full", 1700, comb, ln, lambda P: .30 + .85 * top(P), .0100, (0, 4), steps=9, clump=(95, .86), curl=(.0060, 1.15, 1), gravity=1.1, taper=.75, blur=.004, roll=.35)
        layer("full", 800, comb, lambda P: ln(P) * 1.04, lambda P: .30 + .88 * top(P), .0085, (0, 5), steps=9, clump=(75, .90), curl=(.0082, 1.35, 1), roll=.4, gravity=1.1, taper=.7)
        layer("full", 110, comb, lambda P: ln(P) * .95, lambda P: .30 + .85 * top(P), .0048, (6, 8), steps=9, curl=(.0085, 1.5), roll=.9, gravity=1.0)
        fore = lambda P: ss(46, 20, a(P)) * ss(.022, .004, P[..., 2] - np.interp(azimuth(P), *LINES["full"]))
        layer("full", 95, lambda P, s: np.stack((.9 - 1.0 * s + 0 * P[:, 0], np.where(P[:, 1] > .01, .9, -.75), .55 - 2.1 * s + 0 * P[:, 0]), 1), lambda P: .050 + 0 * P[:, 0], 1.0, .0060, (3, 7), only=fore, steps=9, clump=(11, .88), curl=(.0070, 1.2, 1), gravity=.5, taper=.6)
        layer("full", 380, comb, lambda P: ln(P) * .6, .75, .0045, (5, 8), steps=4, only=lambda P: ss(.020, .002, P[..., 2] - np.interp(azimuth(P), *LINES["full"])))
    elif name == "parted":  # neat, combed over from one side
        def comb(P, s):
            t = top(P)[:, None]
            r = np.where(P[:, 1] > .030, 1.0, -1.0)
            over = np.stack((np.full(len(P), -.62), r * .95, .18 - .8 * s * np.ones(len(P))), 1)
            down = np.stack((np.full(len(P), -.75), .02 * side(P), np.full(len(P), -.85)), 1)
            return over * t + down * (1 - t) + np.stack([fbm(P, .03, i) - .5 for i in range(3)], 1) * .5
        ln = lambda P: .014 + .044 * top(P) * np.where(P[:, 1] > .030, .55, 1) + .008 * ss(110, 150, a(P)) * (1 - top(P))
        layer("receding", 1300, comb, lambda P: ln(P) * .6, .30, .0085, (0, 3), steps=4)
        layer("receding", 1500, comb, ln, lambda P: .22 + .30 * top(P), .0080, (1, 6), clump=(120, .30), blur=.004)
        layer("receding", 260, comb, ln, .5, .0050, (6, 8), roll=.8)
        layer("receding", 360, comb, lambda P: ln(P) * .7, .4, .0042, (5, 8), only=lambda P: ss(.020, .002, P[..., 2] - np.interp(azimuth(P), *LINES["receding"])))
    elif name == "crop":  # short, thick, a little curl left in it
        def comb(P, s):
            t = top(P)[:, None]
            return np.stack((np.full(len(P), .1), .3 * side(P), np.full(len(P), .2)), 1) * t + np.stack((np.full(len(P), -.5), .05 * side(P), np.full(len(P), -1.0)), 1) * (1 - t) + np.stack([fbm(P, .011, i) - .5 for i in range(3)], 1) * 3
        ln = lambda P: .011 + .013 * top(P)
        layer("receding", 1500, comb, lambda P: ln(P) * .8, .7, .0075, (0, 4), steps=4)
        layer("receding", 1700, comb, ln, .9, .0062, (2, 7), steps=5, curl=(.0022, .9), blur=.004)
        layer("receding", 420, comb, ln, 1.1, .0040, (6, 8), roll=.9, steps=5)
    elif name == "curls":  # loose dark curls to the jaw, off the face
        def comb(P, s):
            out = unit(np.stack((P[:, 0] - C0[0] - .02, P[:, 1] * 1.4, np.full(len(P), .02)), 1))
            f = ss(60, 20, a(P))[:, None]
            return out * (1.0 - .75 * s) + np.array([-1.3, 0, .35]) * f * (1 - .5 * s) + side(P)[:, None] * f * [0, .8, 0] - UP * (2.0 * s) + np.stack([fbm(P, .025, i) - .5 for i in range(3)], 1) * .9
        ln = lambda P: .062 + .050 * ss(60, 130, a(P)) * ss(.09, -.02, P[:, 2])
        layer("soft", 1100, comb, lambda P: ln(P) * .5, .9, .0110, (0, 3), steps=5)
        layer("soft", 1500, comb, ln, .95, .0080, (0, 5), steps=16, curl=(.0062, 2.6), clump=(210, .5), roll=.7, taper=.8)
        layer("soft", 420, comb, lambda P: ln(P) * 1.05, 1.3, .0060, (4, 8), steps=16, curl=(.0085, 3.8), roll=1.0, taper=.8)
        layer("soft", 420, comb, lambda P: ln(P) * .25, .5, .0045, (5, 8), only=lambda P: ss(.018, .002, P[..., 2] - np.interp(azimuth(P), *LINES["soft"])))
    elif name == "coils":  # short white coils, rounded
        def comb(P, s):
            return unit(np.stack((P[:, 0] - C0[0], P[:, 1] * 1.1, P[:, 2] + .01), 1)) + np.stack([fbm(P, .012, i) - .5 for i in range(3)], 1) * 2.4 - UP * .3 * s
        ln = lambda P: .020 + .018 * ss(-.02, .06, P[:, 2])
        layer("soft", 1500, comb, lambda P: ln(P) * .7, 1.2, .0085, (0, 3), steps=5, curl=(.002, 1))
        layer("soft", 2100, comb, ln, 1.4, .0062, (0, 6), steps=10, curl=(.0034, 2.3), roll=1.0, taper=.9)
        layer("soft", 600, comb, lambda P: ln(P) * 1.12, 1.6, .0045, (6, 8), steps=10, curl=(.0042, 2.6), roll=1.2)
    elif name == "mop":  # a boy's hair: falls forward from the crown, needs a cut
        crown = np.array([-.125, .010, .095])

        def comb(P, s):
            d = P - crown
            d = d - unit(P - C0) * (d * unit(P - C0)).sum(1, keepdims=True)
            return unit(d) + np.stack([fbm(P, .020, i) - .5 for i in range(3)], 1) * 1.3 - UP * .5 * s
        ln = lambda P: .034 + .020 * top(P)
        layer("full", 1200, comb, lambda P: ln(P) * .6, .4, .0095, (0, 3), steps=4)
        layer("full", 1600, comb, ln, lambda P: .45 + .35 * top(P), .0085, (0, 6), clump=(130, .5), gravity=.3, blur=.004)
        layer("full", 420, comb, lambda P: ln(P) * 1.1, .8, .0055, (5, 8), roll=.9, gravity=.2)
    return merge(R)


STYLE_LINE = dict(tousled="full", swept="full", parted="receding", crop="receding", curls="soft", coils="soft", mop="full")


def brows(sk, p, rng):
    """Two rows of small cards: they start upright by the nose and lie down toward the temple."""
    th = p.get("brow", 1)
    n = p.get("brow_n", 230 if th > 1.25 else 120)
    f = lambda i: L[i] * [1, np.sign(L[i][1]) or 1, 1]
    line = curve([f(i) for i in (22, 23, 24, 25, 26)], 200)
    t = np.sort(rng.random(n) ** .9)
    c = line[(t * 199).astype(int)]
    w = np.interp(t, [0, .15, .55, .85, 1], [.0022, .0032, .0028, .0016, .0005]) * (.75 + .3 * th + .9 * max(0, th - 1.25))
    place = c + np.stack((np.zeros(n), np.zeros(n), rng.uniform(-1, .7, n) * w), 1)
    out = []
    tree = cKDTree(REST[:9409])
    for s in (1, -1):
        q = place * [1, s, 1]
        d, i = tree.query(q, k=3)
        g = 1 / (d + 1e-5)
        g /= g.sum(1, keepdims=True)
        root = (sk.co[i] * g[..., None]).sum(1) + ((q - (REST[i] * g[..., None]).sum(1)) * [0, 1, 1])
        N = unit((sk.n[i] * g[..., None]).sum(1))
        root, _ = sk.out(root, .0002)
        up = np.interp(t, [0, .2, .6, 1], [1.7, .75, .10, -.40]) + rng.normal(0, .18, n)
        v = unit(np.stack((np.full(n, -.35), np.full(n, float(s)), up), 1))
        ln = np.interp(t, [0, .3, 1], [.0085, .0100, .0065]) * rng.uniform(.8, 1.15, n)
        G = [root - N * .0008]
        for k in range(3):
            v = unit(v - N * (v * N).sum(1, keepdims=True) + N * (.30 - .16 * k))
            r, _ = sk.out(G[-1] + v * (ln / 3)[:, None], .0005 + .0003 * k)
            G.append(r)
            v = v - UP * [0, 0, .16]
        r = ribbons(np.stack(G, 1), N, .0026 * (.8 + .3 * th) * rng.uniform(.8, 1.2, n), (5, 8), rng, roll=.25, taper=.5, flat=True)
        r["tie"] = i[r["curve"], 0]
        out.append(r)
    return merge(out)


def lashes(sk, p, rng):
    """Cards along both lids, tied to the lid's own edge so they close with it."""
    out = []
    tree = cKDTree(REST[:9409])
    for s in (1, -1):
        for lid, idx, ln, up, n, fwd in (("up", (42, 43, 44, 45), .0098, .50, 30, 1.0), ("low", (42, 47, 46, 45), .0052, -.40, 22, 1.0)):
            f = [L[i] * [1, s * np.sign(L[i][1]), 1] for i in idx]
            c = curve(f, 200)
            for row in range(2 if lid == "up" else 1):
                t = (np.arange(n) + .5 + .5 * row) / (n + .5)
                t = .05 + .94 * t
                q = c[(t * 199).astype(int).clip(0, 199)]
                _, i = tree.query(q)
                root = sk.co[i] + (q - REST[i]) * [0, 1, 0]
                spread = np.interp(t, [0, .5, 1], [-.55, .10, 1.0])
                v = unit(np.stack((np.full(n, fwd), s * spread, np.full(n, up * .15)), 1))
                k = np.interp(t, [0, .2, .7, 1], [.45, .80, 1.05, .95]) * rng.uniform(.9, 1.1, n) * (1 if row == 0 else .82) * p.get("lash", 1)
                G = [root - v * .0004]
                for j in range(4):
                    G.append(G[-1] + unit(v + UP * up * (.25 + .62 * j)) * (ln * k / 4)[:, None])
                G = np.stack(G, 1)
                S = unit(np.gradient(q, axis=0))
                w = np.linalg.norm(c[-1] - c[0]) / n * 1.75
                P = np.stack((G - S[:, None] * w / 2, G + S[:, None] * w / 2 * 1.0), 2)
                P[:, 1:] += (G[:, 1:] - G[:, :1])[:, :, None] * 0
                m = G.shape[1]
                u0 = rng.uniform(0, .88, n)
                uv = np.stack((np.stack((u0, u0 + .11), 1)[:, None].repeat(m, 1), np.linspace(.01, .99, m)[None, :, None].repeat(n, 0).repeat(2, 2)), -1)
                a = (np.arange(n)[:, None] * m * 2 + np.arange(m - 1)[None] * 2).reshape(-1)
                out.append(dict(pos=P.reshape(-1, 3), nor=np.tile([.9, 0, .43 * np.sign(up)], (n * m * 2, 1)), uv=uv.reshape(-1, 2), quads=np.stack((a, a + 1, a + 3, a + 2), 1), curve=np.repeat(np.arange(n), 2 * m), tie=np.repeat(i, 2 * m)))
    return merge(out)


def beard(sk, p, rng, dens, length, count, lod=1.0):
    tri, w = roots(sk.co, dens, int(count * lod), rng)

    def comb(P, s):
        return np.stack((np.full(len(P), .25), .18 * side(P), np.full(len(P), -1.0)), 1) + np.stack([fbm(P, .009, i) - .5 for i in range(3)], 1) * 1.6
    G, N = grow(sk, tri, w, comb, length * rng.uniform(.6, 1.2, len(tri)), .55, steps=4, rng=rng, hug=.0008, curl=(.0012, .7))
    r = ribbons(G, N, .0040 * lod ** -.5 * rng.uniform(.7, 1.2, len(tri)), (4, 8), rng, roll=.5, flat=True)
    r["tie"] = tri[r["curve"], 0]
    return r
