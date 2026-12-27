"""The eye in layers: a white with veins that dips into a coloured iris behind a clear bulging cornea, a film of tears along the lower lid,
and the soft shade the lids throw on the ball."""
import numpy as np
from scipy.ndimage import gaussian_filter

import base as B

RADIUS, IRIS, DEEP = .01500, .00595, .0011  # ball, iris, how far the iris sits behind the white's curve
CENTRE = {s: (B.CO[slice(*B.PART["eye" + s])].max(0) + B.CO[slice(*B.PART["eye" + s])].min(0)) / 2 for s in "LR"}


def rings(profile, seg):
    """A surface of revolution around +x: profile is (radius, x)."""
    a = np.arange(seg) / seg * 2 * np.pi
    P = np.array([[x, r * np.cos(t), r * np.sin(t)] for r, x in profile for t in a])
    q = [(i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j) for i in range(len(profile) - 1) for j in range(seg)]
    return P, np.array(q)


def ball(seg=36):
    edge = np.arcsin(IRIS / RADIUS)
    out = [(RADIUS * np.sin(a), RADIUS * np.cos(a)) for a in np.linspace(edge, 1.9, 13)][::-1]
    lim = RADIUS * np.cos(edge)
    iris = [(IRIS * k, lim - DEEP * .55 * min(1, (1 - k) * 9) - DEEP * .45 * (1 - k)) for k in (.97, .9, .75, .6, .45, .3, .15, .001)]
    P, q = rings(out + iris, seg)
    r = np.hypot(P[:, 1], P[:, 2])
    front = np.arange(len(P)) >= (len(out) - 1) * seg
    # flat map: iris fills the middle 0.25 of the tile's radius, the white goes on outside it
    ang = np.arccos(np.clip(P[:, 0] / RADIUS, -1, 1))
    k = np.where(front, r / IRIS * .25, .25 + (ang - edge) / (1.9 - edge) * .24)
    t = np.arctan2(P[:, 2], P[:, 1])
    return P, q[:, ::-1], np.stack((.5 + k * np.cos(t), .5 + k * np.sin(t)), 1)


def cornea(seg=36):
    """The clear front: a tighter curve that swells out over the iris, blending into the white."""
    edge = np.arcsin(IRIS / RADIUS)
    pr = []
    for a in np.linspace(edge * 1.9, .0008, 14):
        b = np.clip((edge * 1.18 - a) / (edge * 1.18), 0, 1)
        pr.append((RADIUS * np.sin(a) * 1.0, RADIUS * np.cos(a) + .00006 + .00155 * (b * b * (3 - 2 * b)) ** .85))
    P, q = rings(pr, seg)
    return P, q[:, ::-1]


def paint(n, iris, rng, age=30):
    """The flat map used by ball(): linear colour."""
    y, x = np.mgrid[:n, :n]
    u, v = (x + .5) / n - .5, .5 - (y + .5) / n
    r, t = np.hypot(u, v), np.arctan2(v, u)
    k = r / .25
    nz = lambda s: gaussian_filter(rng.random((n, n)), s * n / 512, mode="wrap")
    norm = lambda a: (a - a.min()) / (a.max() - a.min())
    # Iris: fibres run outward from a ragged collar around the pupil
    c = 720
    f1 = gaussian_filter(rng.random(c), 1.0, mode="wrap")
    f2 = gaussian_filter(rng.random(c), 3.2, mode="wrap")
    ti = ((t + np.pi) / (2 * np.pi) * c + 2.2 * np.sin(k * 9 + f2[((t + np.pi) / (2 * np.pi) * c).astype(int) % c] * 9)).astype(int) % c
    fib = norm(f1)[ti] * .7 + norm(f2)[ti] * .5
    dark, mid, warm = [np.asarray(q, float) for q in iris]
    col = dark + (mid - dark) * np.clip(fib * 1.25 - .05, 0, 1)[..., None]
    collar = np.exp(-((k - .46 - .05 * (norm(f2)[ti] - .5)) / .10) ** 2)
    col = col * (1 - collar[..., None] * .55) + warm * (.6 + .7 * fib[..., None]) * collar[..., None] * .55
    col *= (.62 + .5 * np.clip((k - .2) / .5, 0, 1) - .75 * np.clip((k - .82) / .18, 0, 1) ** 1.4)[..., None]
    col *= np.clip((k - .335 - .012 * norm(f1)[ti]) / .05, 0, 1)[..., None] * .98 + .004
    # White: never white; veins from the corners, warmer toward them
    s = np.clip((r - .25) / .24, 0, 1)
    side = np.abs(np.cos(t))
    white = np.array([.60, .555, .50]) * (1 - .12 * age / 80) * np.ones((n, n, 1))
    white = white * (1 - (.10 * nz(18) + .03)[..., None])
    vein = np.zeros((n, n))
    for _ in range(46):
        a = rng.choice([0, np.pi]) + rng.normal(0, .50)
        q, d = .47, 0.0
        for _ in range(int(rng.uniform(50, 150))):
            d = d * .93 + rng.normal(0, .007)
            a += d
            q -= .0014
            px, py = (.5 + q * np.cos(a)) * n, (.5 - q * np.sin(a)) * n
            if 0 <= px < n and 0 <= py < n and q > .285:
                vein[int(py), int(px)] += rng.uniform(.4, 1) * np.clip((q - .28) / .12, 0, 1)
    vein = np.clip(gaussian_filter(vein, .8 * n / 512) * 1.7, 0, 1)
    red = np.array([.42, .10, .07])
    white = white + (red - white) * np.clip(vein * .55 + .16 * side * s ** 1.5, 0, 1)[..., None]
    b = np.clip((k - .93) / .16, 0, 1)[..., None]
    b = b * b * (3 - 2 * b)
    return np.clip(col * (1 - b) + white * b, 0, 1)
