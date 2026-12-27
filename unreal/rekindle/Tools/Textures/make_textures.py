"""Makes the tiling surface textures from maths, so they carry no licence at all.

  python3 Tools/Textures/make_textures.py        needs numpy and Pillow

Each surface gets T_<name>_C.jpg (colour variation, multiplied by the material's own colour) and
T_<name>_N.jpg (normal map, Unreal style: green points down). Every texture repeats without a seam.
They are a good start, not the finish: Megascans scans go in the same material slots (see ASSETS.md).
"""
import os

import numpy as np
from PIL import Image

N = 1024
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "Art", "Textures"))
yy, xx = np.mgrid[0:N, 0:N] / N
fx = np.fft.fftfreq(N) * N
RAD = np.hypot(fx[:, None], fx[None, :])


def noise(seed, low, high, slope=1.0, stretch=(1, 1)):
    """Seamless noise with features between N/high and N/low pixels. Mean 0, about -1 to 1."""
    r = np.random.default_rng(seed)
    f = np.fft.fft2(r.standard_normal((N, N)))
    rad = np.hypot(fx[:, None] * stretch[1], fx[None, :] * stretch[0])
    band = np.where((rad >= low) & (rad <= high), 1 / np.maximum(rad, 1) ** slope, 0)
    v = np.real(np.fft.ifft2(f * band))
    return np.clip(v / (v.std() * 2.5), -1, 1)


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def worn(seed, amount, cells):
    """Cracks: where two noises cross zero together."""
    return step(amount, 0, np.abs(noise(seed, 1, cells, 1.6)))


def save(name, tone, height, metres, depth):
    """tone: H x W or H x W x 3 around 1.0.  height: 0-1.  depth: metres from height 0 to 1."""
    if tone.ndim == 2:
        tone = np.repeat(tone[..., None], 3, 2)
    Image.fromarray((np.clip(tone * .5, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).save(os.path.join(OUT, "T_%s_C.jpg" % name), quality=88)
    k = depth * N / metres
    dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * .5 * k
    dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * .5 * k
    n = np.stack([-dx, -dy, np.ones_like(dx)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    Image.fromarray(((n * .5 + .5) * 255).round().astype(np.uint8)).save(os.path.join(OUT, "T_%s_N.jpg" % name), quality=93)


def brick():
    """2.4 m square: 32 courses of 75 mm, 11 bricks of 218 mm."""
    rows, cols = 32, 11
    v = yy * rows
    row = np.floor(v).astype(int)
    u = xx * cols + (row % 2) * .5
    col = np.floor(u).astype(int) % cols
    wob = noise(3, 8, 60, 1.0) * .012
    eu = np.minimum(u % 1, 1 - u % 1) * 218 + wob * 200
    ev = np.minimum(v % 1, 1 - v % 1) * 75 + wob * 200
    edge = step(3.5, 8.5, np.minimum(eu, ev))
    r = np.random.default_rng(5)
    each, warm, out = r.normal(1, .20, (rows, cols)), r.normal(0, .05, (rows, cols)), r.random((rows, cols))
    burnt = r.random((rows, cols)) < .07
    each = np.where(burnt, .45, each)
    face = each[row, col] * (1 + .22 * noise(6, 20, 300, .8)) * (1 + .2 * noise(7, 2, 9, 1))
    soot = 1 - .25 * step(.1, .9, noise(8, 1, 4, 1))
    tone = np.stack([face * (1 + warm[row, col]), face, face * (1 - warm[row, col])], -1)
    mortar = np.stack([1.15 + .15 * noise(9, 40, 400, .5)] * 3, -1) * np.array([.75, 1.6, 2.1])
    tone = (mortar * (1 - edge[..., None]) + tone * edge[..., None]) * soot[..., None]
    h = edge * (.8 + .2 * out[row, col]) + .10 * noise(10, 60, 400, .5) * edge + .06 * noise(11, 80, 500, .4)
    save("Brick", tone, h, 2.4, .012)


def stone():
    """3 m of limestone blocks, 600 x 1000 mm with thin joints."""
    rows, cols = 5, 3
    v = yy * rows
    row = np.floor(v).astype(int)
    u = xx * cols + (row % 2) * .5
    col = np.floor(u).astype(int) % cols
    joint = step(2, 7, np.minimum(np.minimum(u % 1, 1 - u % 1) * 1000, np.minimum(v % 1, 1 - v % 1) * 600))
    each = np.random.default_rng(2).normal(1, .06, (rows, cols))[row, col]
    streak = noise(21, 1, 60, 1.1, (1, 9))  # rain runs down
    tone = each * (1 + .10 * noise(22, 3, 200, 1)) * (1 - .22 * step(0, 1, streak)) * (.55 + .45 * joint)
    pits = step(.55, .9, noise(23, 60, 300, .3))
    save("Stone", tone, joint * .8 + .06 * noise(24, 20, 400, .8) - .25 * pits * joint, 3, .010)


def concrete():
    pits = step(.7, .95, noise(31, 40, 260, .2))
    stain = noise(32, 1, 12, 1.2)
    crack = worn(33, .006, 6) * step(.1, .5, noise(34, 1, 4, 1))
    tone = (1 + .12 * noise(35, 4, 300, 1)) * (1 - .2 * step(.1, 1, stain)) * (1 - .35 * pits) * (1 - .5 * crack)
    save("Concrete", tone, .5 + .1 * noise(36, 30, 500, .6) - .35 * pits - .4 * crack, 3, .006)


def asphalt():
    """Stones in tar, patched and cracked."""
    stones = np.abs(noise(41, 150, 420, 0))
    patch = step(.18, .22, noise(42, 1, 3, 1))
    seam = step(.03, 0, np.abs(noise(42, 1, 3, 1) - .2))
    crack = worn(43, .010, 9) * (1 - patch) * step(-.2, .4, noise(44, 1, 4, 1))
    tone = (.72 + .75 * stones) * (1 + .2 * noise(45, 2, 20, 1)) * (1 - .34 * patch) * (1 - .55 * crack) * (1 - .4 * seam)
    save("Asphalt", tone, .5 + .35 * stones * (1 - .4 * patch) - .5 * crack + .1 * patch, 4, .006)


def sidewalk():
    """Flags of 1.5 m with a tooled edge, gum spots and dirt in the joints."""
    e = np.minimum(np.minimum(xx * 2 % 1, 1 - xx * 2 % 1), np.minimum(yy * 2 % 1, 1 - yy * 2 % 1)) * 1500
    joint = step(3, 9, e)
    r = np.random.default_rng(4)
    gum = np.zeros((N, N))
    for x, y, s in zip(r.random(60), r.random(60), r.uniform(.004, .009, 60)):
        d = np.hypot((xx - x + .5) % 1 - .5, (yy - y + .5) % 1 - .5)
        gum = np.maximum(gum, step(s, s * .7, d))
    flag = r.normal(1, .05, (2, 2))[(yy * 2).astype(int) % 2, (xx * 2).astype(int) % 2]
    crack = worn(51, .004, 5) * step(.2, .5, noise(52, 1, 3, 1))
    tone = flag * (1 + .14 * noise(53, 3, 500, .7)) * (.45 + .55 * step(0, 60, e)) * (1 - .4 * gum) * (1 - .5 * crack)
    save("Sidewalk", tone, joint * .7 + .1 * noise(54, 60, 500, .4) + .1 * gum - .3 * crack, 3, .008)


def weave(name, threads, twill, depth, slub, blue=0.0):
    """Cloth: 25 cm square, over-under threads you can see close up."""
    a, b = xx * threads, yy * threads
    ia, ib = np.floor(a).astype(int), np.floor(b).astype(int)
    over = ((ia + ib * (1 if twill else 1)) % (4 if twill else 2)) < (3 if twill else 1)
    ra, rb = np.sin(np.pi * (a % 1)), np.sin(np.pi * (b % 1))
    h = np.where(over, .5 + .5 * ra * (.6 + .4 * rb), .5 * rb)
    r = np.random.default_rng(threads)
    warp, weft = r.normal(1, slub, threads)[ia % threads], r.normal(1, slub, threads)[ib % threads]
    tone = np.where(over, warp, weft * (1 + blue)) * (.7 + .4 * h) * (1 + .12 * noise(threads, 2, 30, 1))
    save(name, tone, h + .1 * noise(threads + 1, 200, 500, .2), .25, depth)


def wood():
    """Old floorboards: 9 boards across 1.35 m."""
    b = np.floor(xx * 9).astype(int)
    r = np.random.default_rng(8)
    grain = np.sin((xx * 9 % 1 + .25 * noise(61, 1, 10, 1.4, (1, .12)) + r.random(9)[b] * 9) * 34)
    gap = step(0, .025, np.minimum(xx * 9 % 1, 1 - xx * 9 % 1))
    tone = r.normal(1, .13, 9)[b] * (1 + .13 * grain + .15 * noise(62, 4, 200, .8, (1, .1))) * (.25 + .75 * gap)
    save("Wood", tone, gap * .8 + .05 * grain + .05 * noise(63, 50, 400, .5), 1.35, .004)


def plaster():
    crack = worn(71, .003, 4) * step(.1, .4, noise(72, 1, 3, 1))
    tone = (1 + .06 * noise(73, 2, 20, 1.2)) * (1 - .12 * step(.2, 1, noise(74, 1, 5, 1))) * (1 - .3 * crack)
    save("Plaster", tone, .5 + .12 * noise(75, 6, 90, 1.0) - .3 * crack, 2, .004)


def gear():
    """Micah's old coat: raised chevron ribs over a tight base cloth. 24 cm square."""
    v = (yy * 12 + np.abs((xx * 6) % 1 - .5) * 1.6) % 1
    rib = step(.10, .32, v) * step(.90, .68, v)
    thread = .5 + .5 * np.sin(xx * 2 * np.pi * 128) * np.sin(yy * 2 * np.pi * 128)
    worn_off = step(.35, 1, noise(91, 1, 6, 1.2))
    save("Gear", (.62 + .55 * rib + .10 * thread) * (1 + .10 * noise(92, 2, 40, 1)) * (1 + .5 * worn_off * rib), rib + .10 * thread, .24, .0035)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for f in (brick, stone, concrete, asphalt, sidewalk, wood, plaster, gear):
        f()
    weave("Denim", 160, True, .0006, .10, .9)
    weave("Wool", 90, True, .0012, .12, .1)
    weave("Canvas", 120, False, .0007, .07)
    weave("Knit", 64, False, .0022, .05)
    print(sorted(os.listdir(OUT)), sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) // 1024, "KB")
