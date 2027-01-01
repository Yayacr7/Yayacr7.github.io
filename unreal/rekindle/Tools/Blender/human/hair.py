"""Hair as strand cards: narrow ribbons that follow combed guide curves, each painted with a lock of fine hairs.

Three passes give depth: a short dense undercoat, the main locks, and a few loose hairs that break the outline. The scalp under them is
painted with roots by skin.py, so there is no hard hairline. Roots are placed on the average head, so they are the same mesh points
whatever the face; brows and beard are tied to those points and move with the expressions.
"""
import numpy as np
from scipy.spatial import cKDTree

import base as B
from skin import REST, L, brow_line, curve, fbm, ss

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
    "hero": ([0, 14, 27, 38, 47, 55, 61, 64, 73, 77, 82, 100, 110, 122, 150, 180], [.063, .063, .061, .056, .045, .026, .006, -.018, -.022, .004, .020, .022, .000, -.040, -.078, -.086]),
    "receding": ([0, 12, 24, 34, 44, 53, 62, 69, 74, 80, 100, 110, 122, 150, 180], [.076, .077, .080, .078, .062, .034, .004, -.014, -.002, .020, .022, .000, -.038, -.074, -.080]),
    "soft": ([0, 14, 27, 38, 47, 55, 62, 69, 76, 82, 100, 110, 122, 150, 180], [.066, .066, .064, .058, .047, .032, .012, -.006, .000, .018, .022, -.004, -.040, -.080, -.086]),
    "puff": ([0, 14, 27, 38, 47, 55, 62, 69, 76, 82, 90, 100, 110, 122, 150, 180], [.068, .067, .066, .060, .046, .030, .010, -.006, -.004, .006, .010, .010, -.008, -.040, -.080, -.086]),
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
            wd = th * np.clip((end - s) / .28, 0, 1) ** .7 * np.clip((s - rng.uniform(-.03, .07)) / .05, 0, 1)  # strands do not all leave the skin on one line
            tint = rng.uniform(.42, 1.75) * (rng.uniform(1.8, 3.2) if rng.random() < grey else 1)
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
    if name == "groomed":
        return groom(sk, rng, lod)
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
    elif name == "curls":  # natural curls to the jaw, lifted off the face from a soft side parting
        part = .012 + .004 * rng.random()

        def comb(P, s):
            out = unit(np.stack((P[:, 0] - C0[0] - .02, P[:, 1] * 1.35, .55 * np.clip(P[:, 2] - .03, 0, 1) / .08 + 0 * P[:, 0]), 1))
            f = ss(75, 15, a(P))[:, None]
            away = np.where(P[:, 1:2] > part, 1.0, -1.0)
            wild = np.stack([fbm(P, .030, i) - .5 for i in range(3)], 1) * .9
            return out * (1.05 - .55 * s) + np.array([-1.5, 0, .30]) * f * (1 - .45 * s) + away * f * [0, .95, 0] - UP * (1.75 * s ** 1.2) + wild
        ln = lambda P: .070 + .058 * ss(50, 120, a(P)) * ss(.10, -.02, P[:, 2]) + .016 * ss(.03, .08, P[:, 2])
        layer("soft", 1000, comb, lambda P: ln(P) * .42, .7, .0110, (0, 3), steps=4)
        # locks of four to six cards that turn together, then thinner ones on the outside
        layer("soft", 1000, comb, ln, .95, .0080, (0, 4), steps=20, curl=(.0052, 2.9, 1), clump=(130, .82), roll=.45, taper=.75, blur=.005)
        layer("soft", 480, comb, lambda P: ln(P) * 1.02, 1.15, .0050, (2, 6), steps=20, curl=(.0062, 3.1, 1), clump=(90, .70), roll=.8, taper=.7)
        layer("soft", 70, comb, lambda P: ln(P) * .92, 1.2, .0026, (6, 8), steps=20, curl=(.0070, 2.8), roll=1.0, taper=.6)
        layer("soft", 520, comb, lambda P: .020 + 0 * P[:, 0], .35, .0042, (5, 8), steps=5, blur=.004, only=lambda P: ss(.016, .001, P[..., 2] - np.interp(azimuth(P), *LINES["soft"])))
    elif name == "puff":  # brushed back smooth and gathered into a full, curly puff at the crown of the back
        knot = np.array([-.140, 0, .108])                      # where the band sits, on the average head
        d = np.linalg.norm(sk.co - (knot + [.006, 0, -.004]), axis=1).argmin()
        band = sk.co[d]

        scalp = np.flatnonzero((REST[:N_SKIN, 2] > -.075) & (REST[:N_SKIN, 0] < .035))
        way = cKDTree(unit(REST[scalp] - C0))

        def drawn(tri, w, hug, steps, share, sag):
            """Lines from each root to the band that lie on the skull the whole way, as hair under tension does."""
            p0, u0 = (sk.co[tri] * w[..., None]).sum(1), unit((REST[tri] * w[..., None]).sum(1) - C0)
            u1 = unit(knot - C0)
            u1 = np.broadcast_to(u1, u0.shape) + rng.normal(0, .035, u0.shape)
            s = np.linspace(0, 1, steps + 1)[None, :, None] * np.reshape(share, (-1, 1, 1))
            bow = np.sin(s * np.pi) * (np.stack([fbm(p0, .02, i) - .5 for i in range(3)], 1) * sag)[:, None]
            U_ = unit(u0[:, None] * (1 - s) + u1[:, None] * s + bow)
            d, i = way.query(U_, k=5)
            g = 1 / (d + .004) ** 2
            g /= g.sum(-1, keepdims=True)
            at = (sk.co[scalp[i]] * g[..., None]).sum(2)
            nn = unit((sk.n[scalp[i]] * g[..., None]).sum(2))
            G = at + nn * (hug * np.minimum(1, s * 7 + .12))
            G[:, 0] = p0
            # the average of five points jumps a little: smooth along the strand
            for _ in range(3):
                G[:, 1:-1] = G[:, 1:-1] * .5 + (G[:, :-2] + G[:, 2:]) * .25
            flat, _ = sk.out(G.reshape(-1, 3), .0008)
            return flat.reshape(G.shape), unit((sk.n[tri] * w[..., None]).sum(1))

        def layer2(count, wide, cols, hug, steps, share, sag=.10, blur=.004, only=None, taper=.6, roll=.08):
            z = zone("puff", blur)
            tri, w = roots(sk.co, z if only is None else (lambda P: z(P) * only(P)), many(count), rng)
            G, N = drawn(tri, w, hug * rng.uniform(.7, 1.3, (len(tri), 1, 1)), steps, share(len(tri)), sag)
            r = ribbons(G, N, wide * fat * rng.uniform(.75, 1.2, len(tri)), cols, rng, roll=roll, taper=taper)
            R.append(r)
        back = lambda P: ss(.006, .040, P[..., 2] - np.interp(azimuth(P), *LINES["puff"]) + .012 * ss(70, 100, azimuth(P)))  # the thick cards start a finger behind the edge
        layer2(380, .0150, (0, 3), .0012, 6, lambda n: rng.uniform(.55, .95, n), only=back)
        layer2(330, .0100, (1, 5), .0026, 8, lambda n: rng.uniform(.80, 1.0, n), .16, only=back)
        # the first two fingers of hair: narrow locks over the square ends of the thick cards, so the edge reads as strands
        layer2(520, .0042, (4, 8), .0034, 6, lambda n: rng.uniform(.35, .75, n), .22, blur=.011, only=lambda P: ss(.062, .030, P[..., 2] - np.interp(azimuth(P), *LINES["puff"])))
        layer2(420, .0044, (4, 8), .0030, 6, lambda n: rng.uniform(.6, 1.0, n), .24, blur=.007)
        # baby hairs along the edge: short, fine, lying down
        layer2(560, .0030, (6, 8), .0008, 3, lambda n: rng.uniform(.06, .20, n), .8, blur=.013, roll=.2, taper=.4, only=lambda P: ss(.012, .000, P[..., 2] - np.interp(azimuth(P), *LINES["puff"])))
        # the puff: coils that leave the band in every direction and hang a little
        def ball(n, r0, r1, wide, cols, curl, steps, clump):
            u = unit(rng.normal(size=(n, 3)) * [1, 1.12, 1] + [-.45, 0, .22])
            w = unit(rng.normal(size=(clump, 3)) * [1, 1.12, 1] + [-.45, 0, .22])
            own = (u @ w.T).argmax(1)
            u = unit(u * .55 + w[own] * .45)
            s = np.linspace(0, 1, steps + 1)[None, :, None]
            ln = (r0 + (r1 - r0) * rng.random(n) ** .6)[:, None, None]
            G = band + u[:, None] * (.006 + ln * s) + np.array([-.012, 0, .004]) * s - UP * .016 * s ** 2
            T = unit(np.gradient(G, axis=1))
            a1 = unit(np.cross(T, UP + .013))
            b1 = np.cross(T, a1)
            ph0, sg = rng.random(clump)[own] * 6.283 + rng.normal(0, .35, n), np.where(rng.random(clump) > .5, 1, -1)[own]
            ph = ph0[:, None] + s[..., 0] * curl[1] * 6.283 * sg[:, None]
            rr = curl[0] * np.minimum(1, s[..., 0] * 5) * (.75 + .5 * rng.random((n, 1)))
            G = G + (a1 * np.cos(ph)[..., None] + b1 * np.sin(ph)[..., None]) * rr[..., None]
            flat = G.reshape(-1, 3)
            flat, _ = sk.out(flat, .003)
            r = ribbons(flat.reshape(G.shape), u, wide * fat * rng.uniform(.8, 1.2, n), cols, rng, roll=.8, taper=.8)
            out = unit(G - band)
            r["nor"] = unit(r["nor"] * .4 + np.repeat(out[:, :, None], 2, 2).reshape(-1, 3) * .6)
            R.append(r)
        # a few curls that got away in front of the ears
        scalp_ = REST[:N_SKIN]
        for sd in (1, -1):
            for hz, hx, lnk, ph in ((.022, -.030, .062, .3), (.012, -.036, .050, 2.1), (.034, -.024, .046, 4.0)):
                j = np.linalg.norm(scalp_ - [hx, sd * .070, hz], axis=1).argmin()
                m = 5
                t_ = np.linspace(0, 1, 21)[None, :, None]
                mid = sk.co[j] + sk.n[j] * (.002 + .006 * np.sin(t_ * 2.4)) + np.array([.006, sd * .001, 0]) * t_ - UP * lnk * t_
                an = ph + t_[..., 0] * 1.7 * 6.283 * sd
                rad = .0046 * np.minimum(1, t_[..., 0] * 4) * (1 - .25 * t_[..., 0])
                C_ = mid + (np.stack((np.cos(an), 0 * an, 0 * an), -1) + sk.n[j] * np.sin(an)[..., None]) * rad[..., None]
                G = C_ + rng.normal(0, .0007, (m, 1, 3)) * (1 + t_)
                flat, _ = sk.out(G.reshape(-1, 3), .0014)
                R.append(ribbons(flat.reshape(G.shape), np.repeat(sk.n[j][None], m, 0), .0030 * rng.uniform(.8, 1.2, m), (3, 8), rng, roll=.5, taper=.6))
        ball(many(300), .036, .052, .0130, (0, 3), (.0040, 1.5), 5, 150)
        ball(many(640), .046, .064, .0085, (0, 5), (.0068, 1.6), 9, 260)
        ball(many(150), .058, .074, .0042, (5, 8), (.0072, 1.8), 10, 110)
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


def turn(v, ax, a):
    """Rotates v about unit axes by angles."""
    a = np.reshape(a, (-1, 1))
    return v * np.cos(a) + np.cross(ax, v) * np.sin(a) + ax * (ax * v).sum(1, keepdims=True) * (1 - np.cos(a))


def lock_lines(sk, p, n, rest, want, length, lift, wave, period, phase, tip, steps, least, droop):
    """The middle line of each lock. The way it heads swings from side to side, so it bends like real wavy hair; the last third rolls over."""
    G, ds = [p - n * .002], length / steps
    m = n
    for k in range(steps):
        s = (k + .5) / steps
        base = want(rest, s)
        base = unit(base - m * (base * m).sum(1, keepdims=True) * .75)
        ax = unit(np.cross(base, m))
        d = turn(base, m, wave * np.sin(6.283 * s * length / period + phase) * min(1, .35 + 1.6 * s))
        d = turn(d, ax, lift * (1 - s) ** 1.6 - droop * s - tip * max(0, s - .5) ** 1.3 * 2.2)
        q, m2 = sk.out(G[-1] + unit(d) * ds[:, None], least * min(1, .25 + 1.5 * s))
        m = unit(m * .55 + m2 * .45)
        G.append(q)
    return np.stack(G, 1)


def groom(sk, rng, lod=1.0):
    """Micah's hair: thick near-black waves, thrown up and back off the brow from a loose side parting, longest on top, a few curls come down.

    It is built the way a groom is: a hundred and seventy combed locks first, then the cards that make up each lock, then single loose hairs.
    """
    fat, dens = lod ** -.5, zone("hero", .004)
    R = []
    at = lambda tri, w: (REST[tri] * w[..., None]).sum(1)
    crown = lambda P: ss(.026, .072, P[:, 2] - .20 * np.clip(-P[:, 0] - .10, 0, 1)) * ss(125, 95, azimuth(P))
    line = LINES["hero"]
    above = lambda P: P[..., 2] - np.interp(azimuth(P), *line)

    def want(P, s):
        t, front = crown(P)[:, None], ss(-.05, .015, P[:, 0])
        r = np.tanh((P[:, 1] + .034) / .055) + .25 * (fbm(P, .025, 2) - .5)     # thrown over from his right, no hard parting
        rear = ss(-.055, -.10, P[:, 0])                                        # past the crown everything lies down and back
        over = np.stack((-.75 + .95 * front * (1 - s) - .35 * s - .3 * rear, r * (.70 + .35 * s) * (1 - .65 * rear), (.55 - 1.35 * s) * (1 - rear) - .75 * rear), 1)
        down = np.stack((-.92 + 0 * s * P[:, 0], .05 * side(P), -.62 - .25 * s + 0 * P[:, 0]), 1)
        nape = ss(105, 140, azimuth(P))[:, None]
        down = down * (1 - nape) + np.stack((-.25 + 0 * P[:, 0], .22 * side(P), -1.0 + 0 * P[:, 0]), 1) * nape
        return over * t + down * (1 - t) + np.stack([fbm(P, .055, i) - .5 for i in range(3)], 1) * .30

    def size(P):
        t = crown(P)
        burn = ss(.030, .008, P[:, 2]) * ss(84, 76, azimuth(P))
        return (.050 + .070 * t + .012 * ss(88, 125, azimuth(P)) * (1 - t)) * (1 - .80 * burn)

    def cards(tri, w, c_root, c_line, own, keep, spread, width, cols, roll=.35, taper=.7, puff=.5, fray=.0014):
        """Dresses lines with cards: each card keeps its place across the lock, closing in toward the tip."""
        p = (sk.co[tri] * w[..., None]).sum(1)
        n = unit((sk.n[tri] * w[..., None]).sum(1))
        k = c_line.shape[1]
        s = np.linspace(0, 1, k)[None, :, None]
        off = np.clip(p - c_root[own], -.012, .012)
        stay = keep * (1 - s) ** .8 + spread * s ** .5 * (1 - .75 * s ** 2)
        # each card stops at its own length along the lock
        cut = rng.uniform(.74, 1.0, len(p))[:, None] * np.linspace(0, 1, k)[None] * (k - 1)
        i0 = np.minimum(cut.astype(int), k - 2)
        f = (cut - i0)[..., None]
        L_ = c_line[own]
        rows = np.arange(len(p))[:, None]
        mid = L_[rows, i0] * (1 - f) + L_[rows, i0 + 1] * f
        G = mid + off[:, None] * stay + rng.normal(0, 1, (len(p), 1, 3)) * fray * np.sin(s * 2.6)
        G[:, 0] = p - n * .0015
        for j in range(1, k):
            G[:, j], _ = sk.out(G[:, j], .0016)
        r = ribbons(G, n, width * fat * rng.uniform(.75, 1.2, len(p)), cols, rng, roll=roll, taper=taper)
        around = unit(G - mid + unit(G - C0) * .004)                            # a lock catches light as one rounded form
        around = np.repeat(around[:, :, None], 2, 2).reshape(-1, 3)
        r["nor"] = unit(r["nor"] * (1 - puff) + around * puff)
        return r

    # 1. a short dense coat that hides the scalp
    tri, w = roots(sk.co, lambda P: dens(P) * (.04 + .96 * ss(.006, .024, above(P))), int(1000 * lod), rng)  # never at the front edge, where a wide card shows as a card
    P = at(tri, w)
    G, N = grow(sk, tri, w, want, size(P) * .42 * rng.uniform(.8, 1.2, len(P)), .30 + .35 * crown(P), steps=4, rng=rng)
    R.append(ribbons(G, N, .0105 * fat * rng.uniform(.8, 1.2, len(P)), (0, 3), rng, roll=.3, taper=.35))

    # 2. the locks
    M = 150
    tri, w = roots(sk.co, lambda P: dens(P) * (.6 + .4 * ss(.0, .07, P[:, 2])), M, rng)
    P, n, p = at(tri, w), unit((sk.n[tri] * w[..., None]).sum(1)), (sk.co[tri] * w[..., None]).sum(1)
    t = crown(P)
    ln = size(P) * rng.uniform(.84, 1.16, M)
    phase = fbm(P, .085, 3) * 9 + rng.normal(0, .30, M)  # neighbours wave together: hair, not noise
    lines = lock_lines(sk, p, n, P, want, ln, .30 + .30 * (1 - t) * ss(.0, .02, P[:, 2]) + .74 * t * rng.uniform(.85, 1.12, M) * (1 - .6 * ss(-.055, -.10, P[:, 0])), .34 * ss(-.012, .01, P[:, 2]) + .30 * t, rng.uniform(.078, .112, M), phase,
                       (rng.uniform(.9, 2.7, M)) * (.35 + .65 * t), 12, .0060 + .021 * t * rng.uniform(.25, 1, M) + .009 * (1 - t) * rng.random(M) * ss(.0, .02, P[:, 2]) + .002 * rng.random(M), .30 + .62 * t)
    tri2, w2 = roots(sk.co, dens, int(1750 * lod), rng)
    _, own = cKDTree(P).query(at(tri2, w2))
    R.append(cards(tri2, w2, p, lines, own, 1.0, .55, .0062, (2, 7)))

    # 3. finer strands on the outside of the same locks
    tri3, w3 = roots(sk.co, lambda P: dens(P) * (.25 + ss(.0, .06, P[:, 2])), int(620 * lod), rng)
    _, own = cKDTree(P).query(at(tri3, w3))
    R.append(cards(tri3, w3, p, lines, own, 1.0, .95, .0042, (4, 8), roll=.8, fray=.0032))

    # 4. loose hairs that leave the outline
    k = int(210 * lod)
    tri, w = roots(sk.co, lambda P: dens(P) * ss(-.02, .05, P[:, 2]), k, rng)
    Q, n4, p4 = at(tri, w), unit((sk.n[tri] * w[..., None]).sum(1)), (sk.co[tri] * w[..., None]).sum(1)
    tq = crown(Q)
    fly = lock_lines(sk, p4, n4, Q, want, size(Q) * rng.uniform(.9, 1.25, k), .45 + 1.0 * tq, rng.uniform(.3, .7, k), rng.uniform(.055, .085, k), rng.random(k) * 6.3, rng.uniform(.4, 3.6, k), 12, .007 + .012 * rng.random(k), .1 + .3 * tq)
    R.append(ribbons(fly, n4, .0040 * fat * rng.uniform(.7, 1.2, k), (6, 8), rng, roll=1.0, taper=.6))

    # 5. curls that come down over the edge of the forehead: root (angle from the front, side) and shape
    F = [(36, -1, .060, 2.0, .2), (30, -1, .068, 2.6, 1.6), (26, 1, .058, -2.2, 2.0), (41, 1, .060, 2.4, .6), (50, -1, .054, 2.4, .4), (50, 1, .054, -2.2, 3.6)]
    ang, sd, fl, roll_, ph = np.array(F, float).T
    a = np.radians(ang)
    z0 = np.interp(ang, *line) + .004
    from_ = np.stack((np.zeros(len(F)), np.zeros(len(F)), z0), 1)
    scalp = REST[:N_SKIN]
    az = np.degrees(np.arctan2(scalp[:, 1], scalp[:, 0] - C0[0]))
    pick = np.array([np.hypot((az - x * y) * .0012, scalp[:, 2] - h).argmin() for x, y, h in zip(ang, sd, z0)])
    fall = lambda P, s: np.stack((.75 - .9 * s + 0 * P[:, 0], sd * (.75 - .5 * s), .45 - 1.9 * s + 0 * P[:, 0]), 1)
    fl_ = lock_lines(sk, sk.co[pick], sk.n[pick], scalp[pick], fall, fl, np.full(len(F), .95), np.full(len(F), .85), np.full(len(F), .046), ph, roll_, 12, .004 + .003 * rng.random(len(F)), .5)
    own = np.repeat(np.arange(len(F)), max(3, int(8 * lod ** .5)))
    m = len(own)
    s = np.linspace(0, 1, 13)[None, :, None]
    G = fl_[own] + rng.normal(0, .0021, (m, 1, 3)) * (1 - .55 * s) + rng.normal(0, .0016, (m, 1, 3)) * s
    R.append(ribbons(G, sk.n[pick][own], .0036 * rng.uniform(.8, 1.2, m), (3, 8), rng, roll=.6, taper=.45))

    # 6. a soft edge along the hairline
    tri, w = roots(sk.co, lambda P: dens(P) * ss(.016, .001, above(P)), int(420 * lod), rng)
    P6 = at(tri, w)
    G, N = grow(sk, tri, w, want, size(P6) * .42 * rng.uniform(.6, 1.2, len(P6)), .45, steps=4, rng=rng)
    R.append(ribbons(G, N, .0040 * fat * rng.uniform(.7, 1.2, len(P6)), (5, 8), rng, roll=.5))
    return merge(R)


STYLE_LINE = dict(groomed="hero", tousled="full", swept="full", parted="receding", crop="receding", curls="soft", puff="puff", coils="soft", mop="full")


def brows(sk, p, rng):
    """Two rows of small cards: they start upright by the nose and lie down toward the temple."""
    th = p.get("brow", 1)
    n = p.get("brow_n", 230 if th > 1.25 else 120)
    line = brow_line(p)
    t = np.sort(rng.random(n) ** .9)
    if p.get("lead"):  # brows begin thinly and end in single hairs: no square corner by the nose
        t = np.sort(np.interp(rng.random(n), [0, .05, .16, .90, 1], [0, .07, .20, .86, 1]))
    c = line[(t * 199).astype(int)]
    w = np.interp(t, [0, .12, .45, .75, 1], [.0026, .0040, .0039, .0024, .0005]) * (.62 + .38 * th)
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
        up = np.interp(t, [0, .2, .6, 1], [1.25, .60, .08, -.40] if p.get("brow_flat") else [1.7, .75, .10, -.40]) + rng.normal(0, .18, n)
        v = unit(np.stack((np.full(n, -.35), np.full(n, float(s)), up), 1))
        ln = np.interp(t, [0, .3, 1], [.0085, .0100, .0065]) * rng.uniform(.8, 1.15, n) * (np.interp(t, [0, .14, 1], [.72, 1, .9]) * rng.uniform(.75, 1.05, n) if p.get("lead") else 1)
        G = [root - N * .0008]
        for k in range(3):
            v = unit(v - N * (v * N).sum(1, keepdims=True) + N * (.30 - .16 * k))
            r, _ = sk.out(G[-1] + v * (ln / 3)[:, None], .0005 + .0003 * k)
            G.append(r)
            v = v - UP * [0, 0, .16]
        r = ribbons(np.stack(G, 1), N, .0026 * (.8 + .3 * th) * p.get("brow_fine", 1) * rng.uniform(.8, 1.2, n), (5, 8), rng, roll=.25, taper=.5, flat=True)
        r["tie"] = i[r["curve"], 0]
        out.append(r)
    return merge(out)


def lashes(sk, p, rng):
    """Cards along both lids, tied to the lid's own edge so they close with it."""
    out = []
    tree = cKDTree(REST[:9409])
    for s in (1, -1):
        for lid, idx, ln, up, n, fwd in (("up", (42, 43, 44, 45), .0098, .50, 30, 1.0), ("low", (42, 47, 46, 45), .0026 if p.get("lead") else .0052, -.40, 22, 1.0)):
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
    short = length < .002  # stubble: single short hairs that lie close
    G, N = grow(sk, tri, w, comb, length * rng.uniform(.6, 1.2, len(tri)), .8 if short else .55, steps=2 if short else 4, rng=rng, hug=.0008, curl=(.0012, .7))
    r = ribbons(G, N, (.0010 if short else .0040) * lod ** -.5 * rng.uniform(.7, 1.2, len(tri)), (4, 8), rng, roll=.5, flat=True)
    r["tie"] = tri[r["curve"], 0]
    return r
