"""Rekindle: builds the block, the towers around it and the skyline, then exports them for Unreal.

  blender --background --python Tools/Blender/city.py -- export

Positions come from Tools/Story/world.py, the same map the cutscenes and missions use.
The three buildings you can enter are modelled where they stand. Everything else is a piece that is
centred on its own footprint, base at z = 0, front facing -Y, and placed by layout().
"""
import json
import math
import os
import random
import sys

import bpy  # first: as a pip module it is what makes bmesh and mathutils importable
import bmesh
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, "..", "Story")]
import world as W  # noqa: E402
from kit import ART, MATERIALS, Build, fbx, material  # noqa: E402,F401

# ---------------------------------------------------------------- city pieces
def building(name, w, d, floors, wall, seed, bays, shop=None, escape=False, setback=False, tank=False):
    """Real recessed windows on all four sides, so light and reflections have something to catch."""
    b, rnd = Build(name), random.Random(seed)
    ground, fh, rec, t = 4.6, 3.5, 0.28, 0.45
    top = ground + floors * fh
    hw, hd = w / 2, d / 2

    def side(width, depth, place, front):
        """Draws one wall in local (u, out, z) space; place() turns that into box limits."""
        n = max(2, round(bays * width / w))
        bay = width / n
        win_w, win_h = min(1.55, bay * 0.5), 2.05
        z = ground
        place(-width / 2, width / 2, -t, 0, z, z + 0.35, wall)
        for f in range(floors):
            z0 = ground + f * fh
            sill, head = z0 + 0.8, z0 + 0.8 + win_h
            if f:
                place(-width / 2, width / 2, -t, 0, z0, z0 + 0.35, wall)
            place(-width / 2, width / 2, -t, 0, z0 + 0.35, sill, wall)
            place(-width / 2, width / 2, -t, 0, head, z0 + fh, wall)
            for k in range(n):
                c = -width / 2 + (k + 0.5) * bay
                a0, a1 = c - win_w / 2, c + win_w / 2
                place(c - bay / 2, a0, -t, 0, sill, head, wall)
                place(a1, c + bay / 2, -t, 0, sill, head, wall)
                r = rnd.random()
                pane = "MI_WindowLit" if r < 0.36 else "MI_WindowCool" if r < 0.46 else "MI_Glass"
                place(a0, a1, -rec - 0.04, -rec, sill, head, pane)
                fr = 0.06
                for u0, u1, z1, z2 in ((a0, a0 + fr, sill, head), (a1 - fr, a1, sill, head), (a0, a1, head - fr, head),
                                       (a0, a1, sill, sill + fr), (a0, a1, sill + win_h * .5 - fr / 2, sill + win_h * .5 + fr / 2)):
                    place(u0, u1, -rec, -rec + 0.07, z1, z2, "MI_Metal")
                place(a0 - 0.12, a1 + 0.12, -0.02, 0.13, sill - 0.14, sill, "MI_Trim")
                place(a0 - 0.12, a1 + 0.12, -0.02, 0.07, head, head + 0.22, "MI_Trim")
                if front and f and rnd.random() < 0.13:
                    place(c - 0.36, c + 0.36, -0.15, 0.38, sill, sill + 0.46, "MI_Metal")
        for zc, out, h in ((ground - 0.1, 0.16, 0.34), (top - 0.15, 0.28, 0.28), (top + 0.13, 0.5, 0.3), (top + 0.43, 0.36, 0.55)):
            place(-width / 2 - out, width / 2 + out, -t, out, zc, zc + h, "MI_Trim")
        for k in range(int(width / 0.9)):  # cornice brackets
            u = -width / 2 + 0.45 + k * 0.9
            place(u - 0.09, u + 0.09, 0, 0.42, top - 0.35, top + 0.13, "MI_Trim")
        # Ground floor
        if front and shop:
            piers = max(2, round(width / 5.2))
            pw = width / piers
            for k in range(piers + 1):
                u = -width / 2 + k * pw
                place(max(-width / 2, u - 0.3), min(width / 2, u + 0.3), -t, 0.08, 0, ground, "MI_Trim")
            for k in range(piers):
                u0, u1 = -width / 2 + k * pw + 0.3, -width / 2 + (k + 1) * pw - 0.3
                place(u0, u1, -t, 0, 0, 0.55, "MI_Metal")
                place(u0, u1, -0.36, -0.32, 0.55, 3.3, "MI_Shop")
                place(u0, u1, -t, 0.05, 3.3, ground, "MI_Metal")
                for q in range(int((u1 - u0) / .5)):  # goods and shelves standing in the light
                    u = u0 + .2 + q * .5 + rnd.uniform(0, .15)
                    tall = rnd.choice((.5, .8, 1.2, 1.55))
                    place(u, u + rnd.uniform(.16, .34), -.31, -.24, .55, .55 + tall, rnd.choice(("MI_Metal", "MI_Trim", shop[0], "MI_Concrete")))
                place(u0, u1, -.31, -.25, 2.45, 2.5, "MI_Metal")
                for q in range(1, 4):
                    u = u0 + (u1 - u0) * q / 4
                    place(u - 0.035, u + 0.035, -0.32, -0.22, 0.55, 3.3, "MI_Metal")
                # Sloped awning built from thin steps
                for q in range(9):
                    place(u0, u1, q * 0.15, (q + 1) * 0.15 + 0.01, 3.32 - q * 0.075, 3.38 - q * 0.075, shop[0])
                place(u0, u1, 1.33, 1.37, 2.48, 2.76, shop[0])
            for k, (u, l_) in enumerate(((-width * .27, width * .28), (width * .27, width * .22))):
                place(u - l_ / 2, u + l_ / 2, 0.10, 0.16, 4.02, 4.09, shop[1])
                place(u - l_ / 2, u + l_ / 2, 0.10, 0.16, 3.62, 3.69, shop[1])
        else:
            place(-width / 2, width / 2, -t, 0, 0, ground, wall)
            place(-width / 2 - .1, width / 2 + .1, -t, 0.1, 0, 0.9, "MI_Trim")
            if front:
                place(-1.7, 1.7, -0.1, 0.25, 0, 3.7, "MI_Trim")
                place(-1.1, 1.1, 0.2, 0.28, 0, 3.0, "MI_Shop")
                place(-0.04, 0.04, 0.26, 0.32, 0, 3.0, "MI_Metal")
                place(-1.9, 1.9, 0, 1.6, 3.5, 3.72, "MI_Metal")

    B = b.box
    side(w, d, lambda u0, u1, o0, o1, z0, z1, m: B(u0, u1, -hd - o1, -hd - o0, z0, z1, m), True)
    side(w, d, lambda u0, u1, o0, o1, z0, z1, m: B(-u1, -u0, hd + o0, hd + o1, z0, z1, m), False)
    side(d, w, lambda u0, u1, o0, o1, z0, z1, m: B(hw + o0, hw + o1, u0, u1, z0, z1, m), False)
    side(d, w, lambda u0, u1, o0, o1, z0, z1, m: B(-hw - o1, -hw - o0, -u1, -u0, z0, z1, m), False)
    B(-hw + 0.1, hw - 0.1, -hd + 0.1, hd - 0.1, top - 0.3, top, "MI_Concrete")

    if escape:
        for f in range(1, floors):
            z = ground + f * fh + 0.45
            y0, y1 = -hd - 1.25, -hd - 0.14
            for k in range(8):
                B(-w * .2, w * .2, y0 + k * .15, y0 + k * .15 + .06, z, z + .04, "MI_Metal")
            for zz in (0.5, 1.0):
                b.tube((-w * .2, y0, z + zz), (w * .2, y0, z + zz), .022, "MI_Metal", 6)
            for k in range(13):
                x = -w * .2 + k * w * .4 / 12
                b.tube((x, y0, z), (x, y0, z + 1), .013, "MI_Metal", 6)
            if f < floors - 1:
                sx = 1 if f % 2 else -1
                for yy in (y0 + .15, y0 + .75):
                    b.tube((-sx * w * .13, yy, z), (sx * w * .13, yy, z + fh), .03, "MI_Metal", 6)
                for k in range(1, 14):
                    x = -sx * w * .13 + sx * w * .26 * k / 14
                    B(x - .1, x + .1, y0 + .15, y0 + .75, z + fh * k / 14, z + fh * k / 14 + .025, "MI_Metal")
    if setback:
        hw2, hd2, z2 = hw * .7, hd * .7, top + 10.5
        B(-hw2, hw2, -hd2, hd2, top, z2, wall)
        for f in range(3):
            for sgn in (-1, 1):
                for k in range(5):
                    c = -hw2 + (k + .5) * hw2 * 2 / 5
                    lit = "MI_WindowLit" if rnd.random() < .45 else "MI_Glass"
                    B(c - .7, c + .7, sgn * hd2 - .04, sgn * hd2 + .04, top + 1 + f * fh, top + 3 + f * fh, lit)
                    c = -hd2 + (k + .5) * hd2 * 2 / 5
                    B(sgn * hw2 - .04, sgn * hw2 + .04, c - .6, c + .6, top + 1 + f * fh, top + 3 + f * fh, lit)
        B(-hw2 - .3, hw2 + .3, -hd2 - .3, hd2 + .3, z2, z2 + .6, "MI_Trim")
    if tank:
        cx, cy = w * .2, d * .12
        for sx in (-1, 1):
            for sy in (-1, 1):
                b.tube((cx + sx * 1.1, cy + sy * 1.1, top), (cx + sx, cy + sy, top + 3), .09, "MI_Metal", 8)
        b.tube((cx, cy, top + 3), (cx, cy, top + 6.2), 1.65, "MI_BrickTan", 24)
        b.tube((cx, cy, top + 6.2), (cx, cy, top + 7.4), 1.8, "MI_Metal", 24, r2=.08)
    for k in range(3):
        x, y = rnd.uniform(-hw * .6, 0), rnd.uniform(-hd * .5, hd * .5)
        if not setback:
            B(x, x + 1.8, y, y + 1.3, top, top + 1.2, "MI_Metal")
    return b.finish()


def window(b, glass, along, c, at, out, sill, w, h, frame="MI_WoodDark", trim="MI_Trim", wall=.30):
    """Frame, sash bar, sill and lintel for a real opening. out: -1 when outside is toward smaller y or x."""
    def put(build, u0, u1, o0, o1, z0, z1, m):
        a, z = sorted((at + out * o0, at + out * o1)), (z0, z1)
        build.box(*((u0, u1, *a) if along == "x" else (*a, u0, u1)), *z, m)
    x0, x1, z1, f = c - w / 2, c + w / 2, sill + h, .055
    for u0, u1, a0, a1 in ((x0, x0 + f, sill, z1), (x1 - f, x1, sill, z1), (x0, x1, sill, sill + f), (x0, x1, z1 - f, z1), (x0, x1, sill + h / 2 - .025, sill + h / 2 + .025)):
        put(b, u0, u1, -.17, -.10, a0, a1, frame)
    put(b, x0 - .12, x1 + .12, -.02, .13, sill - .12, sill, trim)
    put(b, x0 - .12, x1 + .12, 0, .07, z1, z1 + .2, trim)
    put(glass, x0 + f, x1 - f, -.14, -.13, sill + f, z1 - f, "MI_GlassClear")


def stairs(b, x0, x1, y0, y1, land, z0, rise, steps, run, mat="MI_Concrete"):
    """One storey of a switchback stair climbing toward +y and back. land: depth of the lower landing."""
    mid, half, r = (x0 + x1) / 2, rise / 2, rise / 2 / steps
    for k in range(steps):
        y = y0 + land + k * run
        b.box(x0, mid - .08, y, y + run + .02, z0 + k * r, z0 + (k + 1) * r, mat)
        if k:
            b.box(x0, mid - .08, y, y + run + .02, z0 + (k - 1) * r - .05, z0 + k * r, mat)
        y = y0 + land + (steps - 1 - k) * run
        b.box(mid + .08, x1, y - .02, y + run, z0 + half + (k - .9) * r - .05, z0 + half + (k + 1) * r, mat)
    ye = y0 + land + steps * run
    b.box(x0, x1, ye, y1, z0 + half - .16, z0 + half, mat)
    for x, s, lo in ((mid - .12, 1, z0), (mid + .12, -1, z0 + half)):
        ya, yb = (y0 + land, ye) if s > 0 else (ye, y0 + land)
        b.tube((x, ya, lo + .95), (x, yb, lo + half + .95), .025, "MI_Metal", 8)
        for k in range(steps // 2 + 1):
            t = k / (steps // 2)
            y, z = ya + (yb - ya) * t, lo + half * t
            b.tube((x, y, z), (x, y, z + .95), .012, "MI_Metal", 6)


def enter_a():
    """The brick walk-up: halls and stairs on every floor, Micah's flat, Posy's flat, the roof."""
    b, g, a = Build("SM_WalkupA"), Build("SM_WalkupA_Glass"), W.A
    x0, x1, y0, y1, h, top = a["x0"], a["x1"], a["y0"], a["y1"], a["storey"], W.A_ROOF
    real = (2, 3)
    front, cols = [], (-35.2, -32.6, -30.0)
    for f in range(1, 5):
        for c in cols:
            front.append((c, f * h + .85, 1.15, 1.75, f in real))
        front.append((-38.45, f * h + .95, .9, 1.55, True))
    holes = [(c - w / 2, c + w / 2, s, s + t) for c, s, w, t, _ in front] + [(-39.1, -37.8, 0, 2.5), (-36.6, -33.2, .7, 2.9), (-32.4, -28.7, .7, 2.9)]
    b.wall("x", x0, x1, y0, .30, 0, top + .9, "MI_Brick", holes, "MI_Plaster")
    for c, s, w, t, open_ in front:
        window(b, g, "x", c, y0, -1, s, w, t)
        if not open_:
            b.box(c - w / 2, c + w / 2, y0 + .2, y0 + .24, s, s + t, "MI_WindowLit" if (c * 7 + s) % 3 < 1.3 else "MI_Glass")
    for u0, u1, m in ((-36.6, -33.2, "MI_AwningGreen"), (-32.4, -28.7, "MI_AwningRed")):  # two dark shops
        b.box(u0, u1, y0 + .16, y0 + .2, .7, 2.9, "MI_Shop")
        for k in range(1, 4):
            b.box(u0 + (u1 - u0) * k / 4 - .03, u0 + (u1 - u0) * k / 4 + .03, y0 + .08, y0 + .18, .7, 2.9, "MI_Metal")
        for q in range(8):
            b.box(u0 - .1, u1 + .1, y0 - (q + 1) * .15 - .01, y0 - q * .15, 3.02 - q * .07, 3.07 - q * .07, m)
        b.box(u0, u1, y0 - .06, y0, 3.12, 3.36, "MI_WoodDark")
    b.box(-39.35, -37.55, y0 - .12, y0, 2.5, 2.75, "MI_Trim")
    for x in (-39.25, -37.65):
        b.box(x - .1, x + .1, y0 - .12, y0 + .02, 0, 2.5, "MI_Trim")
    # Other outside walls, with windows on the back
    back = [(c, f * h + .9, 1.0, 1.6) for f in range(0, 5) for c in (-38.5, -30.0)]
    b.wall("x", x0, x1, y1 - .30, .30, 0, top + .9, "MI_BrickTan", [(c - w / 2, c + w / 2, s, s + t) for c, s, w, t in back])
    for c, s, w, t in back:
        window(b, g, "x", c, y1, 1, s, w, t)
    b.wall("y", y0 + .3, y1 - .3, x0, .30, 0, top + .9, "MI_BrickTan", (), "MI_Plaster")
    b.wall("y", y0 + .3, y1 - .3, x1 - .30, .30, 0, top + .9, "MI_BrickTan")
    b.box(x0 - .12, x1 + .12, y0 - .22, y0 + .4, top + .72, top + .95, "MI_Trim")
    for k in range(13):
        b.box(x0 + .3 + k * .92, x0 + .5 + k * .92, y0 - .18, y0, top + .3, top + .72, "MI_Trim")
    # Floors. The stairwell (x -37..-31, y 24..30.7) stays open except for its landings.
    for f in range(0, 6):
        z, mat = f * h, "MI_WoodFloor" if f < 5 else "MI_Concrete"
        lo = z - .28 if f else -.1
        b.box(x0 + .3, -37.0, y0 + .3, y1 - .3, lo, z, mat)
        b.box(-37.0, x1 - .3, y0 + .3, 24.0, lo, z, mat)
        b.box(-31.0, x1 - .3, 24.0, y1 - .3, lo, z, mat)
        b.box(-37.0, -31.0, 24.0, 25.7 if f else y1 - .3, lo, z, "MI_Concrete")
        if f == 5:
            break
        doors = [(24.3, 25.4, z, z + 2.15)] + ([(21.7, 22.75, z, z + 2.1)] if f in real else [])
        b.wall("y", y0 + .3, y1 - .3, -37.2, .2, z, z + h - .28, "MI_PlasterGreen", doors, "MI_Plaster")
        for d in doors:
            for y in (d[0] - .08, d[1]):
                b.box(-37.24, -36.96, y, y + .08, z, d[3], "MI_WoodDark")
            b.box(-37.24, -36.96, d[0] - .08, d[1] + .08, d[3], d[3] + .1, "MI_WoodDark")
        if f not in real:  # a closed door
            b.box(-37.24, -37.18, 21.7, 22.7, z, z + 2.1, "MI_WoodDark")
        b.wall("x", -37.0, x1 - .3, 23.8, .2, z, z + h - .28, "MI_Plaster")
        b.wall("y", 24.0, y1 - .3, -31.0, .2, z, z + h - .28, "MI_Plaster")
        stairs(b, -36.95, -31.05, 24.0, y1 - .3, 1.7, z, h, 10, .28)
    # Roof: stair house, parapet at the back, the hatch lamp
    b.wall("x", -37.2, -30.8, 24.0, .2, top, top + 2.7, "MI_BrickTan", [(-35.3, -34.2, top, top + 2.15)])
    b.wall("x", -37.2, -30.8, y1 - .32, .2, top, top + 2.7, "MI_BrickTan")
    for x in (-37.2, -31.0):
        b.wall("y", 24.2, y1 - .32, x, .2, top, top + 2.7, "MI_BrickTan")
    b.box(-37.4, -30.6, 23.8, y1, top + 2.7, top + 2.85, "MI_Metal")
    # Fire escape
    for f in range(1, 5):
        z = f * h + .55
        for k in range(9):
            b.box(-34.0, -29.0, y0 - 1.3 + k * .14, y0 - 1.3 + k * .14 + .08, z, z + .035, "MI_Metal")
        for zz in (.5, 1.0):
            b.tube((-34, y0 - 1.3, z + zz), (-29, y0 - 1.3, z + zz), .022, "MI_Metal", 6)
        for k in range(14):
            x = -34 + k * 5 / 13
            b.tube((x, y0 - 1.3, z), (x, y0 - 1.3, z + 1), .012, "MI_Metal", 6)
        if f < 4:
            for yy in (y0 - 1.15, y0 - .55):
                b.tube((-33.2, yy, z), (-30, yy, z + h), .03, "MI_Metal", 6)
            for k in range(1, 14):
                x = -33.2 + 3.2 * k / 14
                b.box(x - .1, x + .1, y0 - 1.15, y0 - .55, z + h * k / 14, z + h * k / 14 + .025, "MI_Metal")
    for sx in (-1, 1):  # the tank stands behind the stair house
        for sy in (-1, 1):
            b.tube((-29.9 + sx * .75, 28.3 + sy * .75, top), (-29.9 + sx * .7, 28.3 + sy * .7, top + 3.2), .07, "MI_Metal", 8)
    b.tube((-29.9, 28.3, top + 3.2), (-29.9, 28.3, top + 6.0), 1.15, "MI_WoodDark", 28)
    b.tube((-29.9, 28.3, top + 6.0), (-29.9, 28.3, top + 7.0), 1.28, "MI_Metal", 28, r2=.06)
    b.box(-31.0, -29.6, 19.0, 20.0, top, top + 1.1, "MI_Steel")
    return b.finish(), g.finish()


def facade(b, along, u0, u1, at, out, z0, storey, floors, bay, wall, seed, lit=.30, big=False):
    """Closed floors: recessed panes with frames, sills and piers. For everything you cannot enter."""
    rnd, n = random.Random(seed), max(2, round((u1 - u0) / bay))
    bay = (u1 - u0) / n

    def put(a0, a1, o0, o1, lo, hi, m):
        s = sorted((at + out * o0, at + out * o1))
        b.box(*((a0, a1, *s) if along == "x" else (*s, a0, a1)), lo, hi, m)
    ww, wh, sill = (bay * .84, storey - .75, .5) if big else (min(1.5, bay * .55), storey * .56, storey * .24)
    for f in range(floors):
        z = z0 + f * storey
        put(u0, u1, -.4, 0, z, z + sill, wall)
        put(u0, u1, -.4, 0, z + sill + wh, z + storey, wall)
        for k in range(n):
            c = u0 + (k + .5) * bay
            put(c - bay / 2, c - ww / 2, -.4, .05 if big else 0, z + sill, z + sill + wh, wall)
            put(c + ww / 2, c + bay / 2, -.4, .05 if big else 0, z + sill, z + sill + wh, wall)
            r = rnd.random()
            put(c - ww / 2, c + ww / 2, -.30, -.26, z + sill, z + sill + wh, "MI_WindowLit" if r < lit * .7 else "MI_WindowCool" if r < lit else "MI_Glass")
            put(c - .03, c + .03, -.26, -.2, z + sill, z + sill + wh, "MI_Metal")
            if not big:
                put(c - ww / 2 - .1, c + ww / 2 + .1, -.02, .1, z + sill - .12, z + sill, "MI_Trim")


def enter_b():
    """The stone high-rise: lobby with lifts, stairs, the sixth-floor office, the terrace."""
    b, g, a = Build("SM_StoneB"), Build("SM_StoneB_Glass"), W.B
    x0, x1, y0, y1, lob, st = a["x0"], a["x1"], a["y0"], a["y1"], a["lobby"], a["storey"]
    oz, tz, top = W.OFFICE_Z, W.TERRACE_Z, W.b_floor(a["top"])
    L = "MI_Limestone"
    # Lobby front: tall windows and the way in
    bays = [(-2.6, .4), (1.4, 4.4), (11.6, 14.6), (15.6, 18.6)]
    b.wall("x", x0, x1, y0, .4, 0, lob, L, [(p, q, .5, 4.6) for p, q in bays] + [(6.2, 9.8, 0, 3.4)], "MI_Plaster")
    for p, q in bays:
        window(b, g, "x", (p + q) / 2, y0, -1, .5, q - p, 4.1, "MI_Metal")
    b.box(5.6, 10.4, y0 - 2.2, y0 + .1, 3.55, 3.8, "MI_Metal")
    for x in (6.2, 8.0, 9.8):
        b.box(x - .06, x + .06, y0 + .15, y0 + .25, 0, 3.4, "MI_Metal")
    b.box(6.2, 9.8, y0 + .12, y0 + .28, 3.3, 3.55, "MI_Metal")
    # Closed floors 1-4 in front, then the office floor with real windows
    n5 = [x0 + (k + .5) * 2.4 for k in range(10)]
    facade(b, "x", x0, x1, y0, -1, lob, st, 4, 2.4, L, 31)
    b.wall("x", x0, x1, y0, .4, oz, tz, L, [(c - .75, c + .75, oz + .7, oz + 2.9) for c in n5], "MI_Plaster")
    for c in n5:
        window(b, g, "x", c, y0, -1, oz + .7, 1.5, 2.2, "MI_Metal")
    b.box(x0 - .3, x1 + .3, y0 - .35, y0 + .1, lob - .3, lob, "MI_Trim")
    b.wall("x", x0, x1, y0, .35, tz, tz + 1.0, L)  # terrace parapet
    b.box(x0 - .25, x1 + .25, y0 - .3, y0 + .45, tz + 1.0, tz + 1.15, "MI_Trim")
    # Sides and back
    for at, out, s in ((x0, -1, 41), (x1, 1, 43)):
        b.box(*sorted((at, at - out * .4)), y0 + .4, y1 - .4, 0, lob, L)
        facade(b, "y", y0 + .4, y1 - .4, at, out, lob, st, 5, 2.6, L, s)
        facade(b, "y", 22.6, y1 - .4, at, out, tz, st, a["top"] - a["terrace"], 2.6, L, s + 1)
        b.box(*sorted((at, at - out * .35)), y0, 22.6, tz, tz + 1.0, L)
    b.box(x0, x1, y1 - .4, y1, 0, lob, L)
    facade(b, "x", x0, x1, y1, 1, lob, st, a["top"] - 1, 2.6, L, 47)
    # Tower face above the terrace, with the door you come out of
    b.wall("x", x0, x1, 22.6, .35, tz, tz + st, L, [(-1.4, -.1, tz, tz + 2.3)] + [(c - .7, c + .7, tz + .9, tz + 2.8) for c in n5[2:]], "MI_Plaster")
    for c in n5[2:]:
        b.box(c - .7, c + .7, 22.8, 22.84, tz + .9, tz + 2.8, "MI_WindowLit" if int(c * 3) % 3 == 0 else "MI_Glass")
    facade(b, "x", x0, x1, 22.6, -1, tz + st, st, a["top"] - a["terrace"] - 1, 2.4, L, 53)
    b.box(x0 - .4, x1 + .4, 22.2, y1 + .4, top, top + .7, "MI_Trim")
    b.box(x0 + 3, x1 - 3, 25, y1 - 2.5, top + .7, top + 7, L)
    b.box(x0 + 7, x1 - 7, 27, y1 - 4.5, top + 7, top + 12, "MI_Trim")
    b.tube((8, 30, top + 12), (8, 30, top + 24), .35, "MI_Metal", 10, r2=.06)
    # Floors and the wall between front rooms and the core (y 30..30.2)
    core = lambda z: [(-2.6, -1.4, z, z + 2.3)]  # noqa: E731
    for z, ht, floor, door in ((0, lob - .4, "MI_Trim", True), (oz, st - .4, "MI_WoodFloor", True)):
        b.box(x0 + .4, x1 - .4, y0 + .4, 30.0, z - .3, z, floor)
        b.box(x0 + .4, x1 - .4, y0 + .4, 30.0, z + ht, z + ht + .1, "MI_Plaster")
        b.wall("x", x0 + .4, x1 - .4, 30.0, .2, z, z + ht, "MI_Plaster", core(z))
    b.box(x0 + .4, x1 - .4, y0, 30.0, tz - .3, tz, "MI_Sidewalk")
    for z in (lob, lob + st, lob + 2 * st, lob + 3 * st):
        b.wall("x", x0 + .4, 2.4, 30.0, .2, z - .4, z + st - .4, "MI_Plaster")
    b.box(x0 + .4, x1 - .4, 22.95, y1 - .4, tz + st - .3, tz + st, "MI_Concrete")
    # Stairs, and the passage from their top to the terrace
    b.wall("y", 30.2, y1 - .4, 2.4, .2, 0, tz + st, "MI_Plaster")
    b.box(x0 + .4, 2.4, 30.2, y1 - .4, -.3, 0, "MI_Concrete")
    stairs(b, -3.55, 2.35, 30.2, y1 - .4, 1.7, 0, lob, 15, .2)
    for f in range(5):
        stairs(b, -3.55, 2.35, 30.2, y1 - .4, 1.7, lob + f * st, st, 10, .3)
    for f in range(1, 7):
        b.box(x0 + .4, 2.4, 30.2, 31.9, W.b_floor(f) - .2, W.b_floor(f), "MI_Concrete")
    b.wall("y", 22.95, 30.2, 2.4, .2, tz, tz + st - .3, "MI_Plaster")
    # Lift: a cab that stands into the lobby, doors half open
    b.wall("x", 5.6, 14.4, 28.1, .15, 0, 3.4, "MI_Trim", [(9.05, 10.95, 0, 2.5), (6.2, 8.0, 0, 2.5), (12.0, 13.8, 0, 2.5)])
    for p, q in ((6.2, 8.0), (12.0, 13.8)):
        b.box(p, q, 28.16, 28.2, 0, 2.5, "MI_Steel")
        b.box((p + q) / 2 - .01, (p + q) / 2 + .01, 28.14, 28.17, 0, 2.5, "MI_Metal")
    for x in (5.6, 8.6, 11.25, 14.25):
        b.box(x, x + .15, 28.25, 30, 0, 3.4, "MI_Trim")
    b.box(5.6, 14.4, 28.1, 30, 3.4, 3.5, "MI_Trim")
    for x in (8.75, 11.2):
        b.box(x, x + .05, 28.25, 29.95, 0, 2.6, "MI_WoodDark")
    b.box(8.8, 11.2, 29.92, 29.98, 0, 2.6, "MI_Steel")
    b.box(9.3, 10.7, 28.6, 29.6, 2.5, 2.55, "MI_Bulb")
    b.box(11.35, 11.6, 28.06, 28.1, 1.05, 1.4, "MI_Steel")
    # Lobby: columns and a desk
    for x in (1.0, 16.0):
        for y in (19.5, 25.5):
            b.tube((x, y, 0), (x, y, lob - .4), .38, "MI_Trim", 28)
            b.box(x - .5, x + .5, y - .5, y + .5, 0, .25, "MI_Trim")
    b.box(13.2, 17.2, 26.4, 27.1, 0, 1.1, "MI_WoodDark")
    b.box(13.1, 17.3, 26.3, 27.2, 1.1, 1.16, "MI_Trim")
    b.box(6.6, 9.4, 18.2, 25.8, 0, .012, "MI_Upholstery")
    # Office: desks with screens, shelves, a few papers
    for x, y in ((6.6, 18.2), (6.6, 25.6), (13.8, 18.2), (13.8, 27.6), (17.4, 24.0)):
        b.box(x - .9, x + .9, y - .4, y + .4, oz + .70, oz + .74, "MI_WoodDark")
        for sx in (-.85, .85):
            b.box(x + sx - .03, x + sx + .03, y - .36, y + .36, oz, oz + .70, "MI_Metal")
        b.box(x - .33, x + .33, y + .10, y + .13, oz + .86, oz + 1.24, "MI_Rubber")
        b.box(x - .31, x + .31, y + .095, y + .10, oz + .88, oz + 1.22, "MI_Screen")
        b.box(x - .04, x + .04, y + .10, y + .16, oz + .74, oz + .90, "MI_Metal")
        b.box(x - .55, x - .33, y - .25, y + .05, oz + .74, oz + .75, "MI_White")
        b.box(x - .28, x + .28, y - .98, y - .48, oz + .44, oz + .52, "MI_Upholstery")
        b.box(x - .27, x + .27, y - 1.04, y - .97, oz + .55, oz + 1.05, "MI_Upholstery")
        b.tube((x, y - .73, oz + .05), (x, y - .73, oz + .44), .035, "MI_Metal", 8)
    for x in (-3.3, 19.0):
        for k in range(5):
            b.box(x, x + .3, 24.5, 29.0, oz + .1 + k * .5, oz + .13 + k * .5, "MI_WoodDark")
        rnd = random.Random(int(x))
        for k in range(4):
            y = 24.6
            while y < 28.8:
                w = rnd.uniform(.03, .07)
                if rnd.random() < .8:
                    b.box(x + .04, x + .26, y, y + w * .92, oz + .13 + k * .5, oz + .13 + k * .5 + rnd.uniform(.24, .36), rnd.choice(("MI_White", "MI_AwningRed", "MI_WoodDark", "MI_CarBlue", "MI_Trim")))
                y += w
    # Terrace: planters and two benches
    for x in (-1.5, 2.5, 14.5, 18.0):
        b.box(x - .9, x + .9, 15.7, 16.3, tz, tz + .55, "MI_Concrete")
        rnd = random.Random(int(x * 3))
        for k in range(26):
            p = (x + rnd.uniform(-.8, .8), 16 + rnd.uniform(-.22, .22), tz + .5)
            b.tube(p, (p[0] + rnd.uniform(-.15, .15), p[1] + rnd.uniform(-.15, .15), tz + rnd.uniform(.8, 1.3)), .05, "MI_Leaf", 5, r2=.01)
    return b.finish(), g.finish()


def enter_c():
    """The glass tower: one tall lobby you can walk into, 26 floors of curtain wall above it."""
    b, g, a = Build("SM_GlassC"), Build("SM_GlassC_Glass"), W.C
    x0, x1, y0, y1, lob, st, fl = a["x0"], a["x1"], a["y0"], a["y1"], a["lobby"], a["storey"], a["floors"]
    top, n = lob + fl * st, 14
    for k in range(n + 1):
        x = x0 + (x1 - x0) * k / n
        b.box(x - .06, x + .06, y1 - .3, y1, 0, lob - .4, "MI_Steel")
        if k < n and k not in (6, 7):
            g.box(x + .06, x + (x1 - x0) / n - .06, y1 - .16, y1 - .14, .1, lob - .4, "MI_GlassClear")
    b.box(x0, x1, y1 - .3, y1, 3.0, 3.12, "MI_Steel")
    for box in ((x0, x0 + .4, y0, y1), (x1 - .4, x1, y0, y1), (x0, x1, y0, y0 + .4)):
        b.box(*box, 0, lob, "MI_Concrete")
    b.box(x0, x1, y0, y1, -.3, 0, "MI_Trim")
    b.box(x0, x1, y0, y1, lob - .4, lob, "MI_Steel")
    b.box(11, 21, -35.5, -30, 0, lob - .4, "MI_WoodDark")
    b.box(13, 19, -28.0, -27.0, 0, 1.1, "MI_Trim")
    for x in (7, 25):
        for y in (-22, -32):
            b.tube((x, y, 0), (x, y, lob - .4), .5, "MI_Concrete", 28)
    rnd = random.Random(17)
    for f in range(fl):
        z = lob + f * st
        inset = 0 if f < 18 else 2.5
        X0, X1, Y0, Y1 = x0 + inset, x1 - inset, y0 + inset, y1 - inset
        b.box(X0 + .1, X1 - .1, Y0 + .1, Y1 - .1, z - .05, z + .55, "MI_Metal", ("bottom",))
        for along, u0, u1, at, out in (("x", X0, X1, Y1, 1), ("x", X0, X1, Y0, -1), ("y", Y0, Y1, X0, -1), ("y", Y0, Y1, X1, 1)):
            m = round((u1 - u0) / 2)
            run = 0
            for k in range(m):
                p, q = u0 + (u1 - u0) * k / m, u0 + (u1 - u0) * (k + 1) / m
                if run <= 0:  # light comes in runs: one tenant, one row
                    pane, run = rnd.choices(("MI_CurtainGlass", "MI_WindowCool", "MI_WindowLit"), (.70, .19, .11))[0], rnd.randint(2, 6)
                run -= 1
                s = sorted((at - out * .12, at - out * .08))
                b.box(*((p, q, *s) if along == "x" else (*s, p, q)), z + .5, z + st, pane)
                s = sorted((at - out * .12, at + out * .06))
                b.box(*((p - .035, p + .035, *s) if along == "x" else (*s, p - .035, p + .035)), z, z + st, "MI_Steel")
        if inset and f == 18:
            b.box(x0, x1, y0, y1, z - .1, z + .3, "MI_Steel")
    b.box(x0 + 2.4, x1 - 2.4, y0 + 2.4, y1 - 2.4, top, top + 1.2, "MI_Steel")
    b.box(x0 + 8, x1 - 8, y0 + 7, y1 - 7, top + 1.2, top + 5, "MI_Metal")
    return b.finish(), g.finish()


def street():
    """The 30 m avenue, both pavements, and cross streets at the ends of the block."""
    b, K, H = Build("SM_Street"), W.KERB, W.AVENUE_HALF
    b.box(-260, 260, -K, K, -.4, -.16, "MI_Asphalt")
    for s in (-1, 1):
        for x in (s * 55, s * 147, s * 239):
            for t in (-1, 1):
                b.box(x - 9, x + 9, *sorted((t * K, t * 240)), -.4, -.16, "MI_Asphalt")
        for x0, x1 in ((-46, 46), (64, 138), (156, 230), (-138, -64), (-230, -156)):
            b.box(x0, x1, *sorted((s * K, s * (H + .5 if x0 == -46 else 60))), -.4, 0, "MI_Sidewalk")
            b.box(x0, x1, *sorted((s * (K - .02), s * (K + .2))), -.4, .012, "MI_Trim")
        for k in range(58):  # lane lines
            x = -258 + k * 9
            if abs(abs(x) - 55) > 11:
                b.box(x, x + 3, s * 3.3 - .06, s * 3.3 + .06, -.16, -.154, "MI_Paint")
        b.box(-260, 260, s * .12 - .05, s * .12 + .05, -.16, -.154, "MI_CabYellow")
        for k in range(14):  # crossings at both ends of the block
            y = -K + .7 + k * 1.4
            b.box(s * 47.2, s * 50.0, y, y + .7, -.16, -.154, "MI_Paint") if s > 0 else b.box(-50.0, -47.2, y, y + .7, -.16, -.154, "MI_Paint")
    for x, y in ((-30, 4), (-6, -5), (18, 6), (33, -3)):  # covers
        b.tube((x, y, -.17), (x, y, -.150), .42, "MI_Metal", 28)
    return b.finish()


def lamp():
    b = Build("SM_StreetLamp")
    b.tube((0, 0, 0), (0, 0, .5), .19, "MI_Metal", 16, r2=.12)
    b.tube((0, 0, .5), (0, 0, 5.6), .075, "MI_Metal", 12, r2=.055)
    pts = [Vector((0, -1.5 * math.sin(a), 5.6 + .7 * (1 - math.cos(a)))) for a in (math.pi / 2 * k / 8 for k in range(9))]
    for p, q in zip(pts, pts[1:]):
        b.tube(p, q, .045, "MI_Metal", 10)
    b.tube((0, -1.55, 6.34), (0, -1.55, 6.12), .1, "MI_Metal", 16, r2=.3)
    b.tube((0, -1.55, 6.12), (0, -1.55, 6.05), .25, "MI_LampHead", 16)
    return b.finish()


def car(name, paint, roof=False):
    b = Build(name)
    if roof:  # a cab
        b.box(-.42, .42, .15, .42, 1.47, 1.66, "MI_SignGold")

    def ring(y, w_, z0, z1, taper):
        hw_, n, out = w_ / 2, 5, []
        prof = [(hw_ * .86, z0), (hw_, z0 + .16), (hw_, z0 + (z1 - z0) * .55), (hw_ * taper, z1)]
        for x, z in prof:
            out.append((x, y, z))
        out += [(-x, y, z) for x, z in reversed(prof)]
        return out
    # y = length, front at -Y. Lower body, then cabin.
    b.loft([ring(y, w_, z0, z1, .86) for y, w_, z0, z1 in (
        (-2.28, 1.45, .42, .66), (-2.18, 1.7, .32, .76), (-1.7, 1.82, .27, .88), (-.95, 1.86, .25, .97),
        (.9, 1.86, .25, 1.02), (1.75, 1.82, .27, 1.0), (2.15, 1.7, .34, .93), (2.26, 1.5, .44, .84))], paint)
    b.loft([[(x * w_, y + dy, z) for x, dy, z in ((.5, 0, .93), (.5, 0, 1.0), (.4, .02, z1), (-.4, .02, z1), (-.5, 0, 1.0), (-.5, 0, .93))]
            for y, w_, z1 in ((-1.0, 1.62, 1.02), (-.3, 1.66, 1.40), (.35, 1.66, 1.46), (1.0, 1.62, 1.38), (1.75, 1.52, 1.05))], "MI_Glass")
    b.loft([[(x * w_, y, z + dz) for x, dz in ((.42, 0), (.40, .035), (-.40, .035), (-.42, 0))]
            for y, w_, z in ((-.3, 1.5, 1.395), (.35, 1.55, 1.45), (1.0, 1.5, 1.375))], paint)
    for s in (-1, 1):
        for y in (-1.42, 1.38):
            b.tube((s * .72, y, .33), (s * .945, y, .33), .33, "MI_Rubber", 24)
            b.tube((s * .90, y, .33), (s * .955, y, .33), .21, "MI_Metal", 16)
        b.box(s * .62 - .19, s * .62 + .19, -2.262, -2.2, .60, .70, "MI_Paint")
        b.box(s * .62 - .17, s * .62 + .17, 2.2, 2.262, .70, .79, "MI_AwningRed")
        b.box(s * .95 - .09, s * .95 + .09, -.78, -.6, .98, 1.1, paint)
    return b.finish(.012)


def axis_check():
    """A lopsided box. rekindle_setup.py reads its imported bounds to learn how Unreal turned the axes."""
    b = Build("SM_AxisCheck")
    b.box(1, 3, 1, 6, 0, 4, "MI_Metal")
    return b.finish()


def bus():
    """12 m city bus."""
    b = Build("SM_Bus")
    b.loft([[(x * 1.27, y, z) for x, z in ((.9, .32), (1, .5), (1, 2.7), (.92, 3.0), (-.92, 3.0), (-1, 2.7), (-1, .5), (-.9, .32))] for y in (-5.95, 5.95)], "MI_White", False)
    for s in (-1, 1):
        for k in range(7):
            y = -5.2 + k * 1.5
            b.box(*sorted((s * 1.262, s * 1.285)), y, y + 1.38, 1.25, 2.45, "MI_WindowCool" if k % 3 else "MI_WindowLit")
        b.box(*sorted((s * 1.262, s * 1.28)), -5.9, 5.9, .75, .95, "MI_CarBlue")
        for y in (-3.6, 3.4):
            b.tube((s * .95, y, .48), (s * 1.29, y, .48), .48, "MI_Rubber", 28)
            b.tube((s * 1.25, y, .48), (s * 1.30, y, .48), .28, "MI_Steel", 18)
        b.box(s * .95 - .16, s * .95 + .16, -5.99, -5.94, .62, .82, "MI_Bulb")
    b.box(-1.12, 1.12, -5.98, -5.94, 1.15, 2.4, "MI_Glass")
    b.box(-.8, .8, -5.99, -5.94, 2.5, 2.78, "MI_SignGold")
    b.box(-1.0, 1.0, 5.94, 5.98, 1.5, 2.5, "MI_Glass")
    return b.finish(.02)


def cart():
    """Hamid's coffee cart. The counter faces -Y."""
    b = Build("SM_CoffeeCart")
    b.box(-1.1, 1.1, -.55, .55, .35, 1.0, "MI_Steel")
    b.box(-1.2, 1.2, -.75, .6, 1.0, 1.05, "MI_Steel")
    for x in (-1.05, 1.05):
        for y in (-.5, .5):
            b.tube((x, y, 1.05), (x, y, 2.25), .022, "MI_Steel", 8)
        b.tube((x * .82, -.60, .3), (x * .82, .60, .3), .3, "MI_Rubber", 24)
    for k in range(8):
        b.box(-1.35 + k * .3375, -1.35 + (k + 1) * .3375, -.95, .75, 2.25, 2.30, "MI_AwningRed" if k % 2 else "MI_Linen")
        b.box(-1.35 + k * .3375, -1.35 + (k + 1) * .3375, -.97, -.95, 2.08, 2.30, "MI_AwningRed" if k % 2 else "MI_Linen")
    for x, r, h in ((-.7, .17, .5), (-.3, .14, .42)):
        b.tube((x, .15, 1.05), (x, .15, 1.05 + h), r, "MI_Steel", 24)
        b.tube((x, .15, 1.05 + h), (x, .15, 1.12 + h), r, "MI_Metal", 24, r2=.03)
    for k in range(5):
        b.tube((.25 + k * .1, -.45, 1.05), (.25 + k * .1, -.45, 1.22 + .05 * (k % 3)), .036, "MI_White", 14, r2=.045)
    b.box(.2, 1.0, .0, .4, 1.05, 1.45, "MI_GlassClear")
    b.tube((.85, -.6, 1.05), (.85, -.6, 1.17), .05, "MI_Bulb", 16)
    return b.finish(.006)


def subway():
    """Stairs down that are gated off: green railings, two globe lamps."""
    b = Build("SM_SubwayEntrance")
    b.box(-1.1, 1.1, -2.3, 2.3, .005, .02, "MI_Rubber")
    for k in range(9):
        b.box(-1.0, 1.0, -2.2 + k * .3, -1.9 + k * .3, .01, .02 + (.0 if k else .01), "MI_Concrete")
    for x in (-1.15, 1.15):
        b.tube((x, -2.3, 1.05), (x, 2.3, 1.05), .04, "MI_AwningGreen", 10)
        for k in range(24):
            b.tube((x, -2.3 + k * .2, 0), (x, -2.3 + k * .2, 1.05), .012, "MI_AwningGreen", 6)
        b.tube((x, -2.3, 0), (x, -2.3, 2.7), .055, "MI_AwningGreen", 12)
        b.tube((x, -2.3, 2.7), (x, -2.3, 3.0), .17, "MI_Bulb", 20)
    b.tube((-1.15, 2.3, 1.05), (1.15, 2.3, 1.05), .04, "MI_AwningGreen", 10)
    b.box(-1.0, 1.0, -2.28, -2.24, .1, 1.5, "MI_Metal")
    return b.finish()


def scaffold():
    """Pavement shed: 12 m long, 4 m deep, green boards on top."""
    b = Build("SM_Scaffold")
    for k in range(5):
        for y in (-1.9, 1.9):
            b.tube((-6 + k * 3, y, 0), (-6 + k * 3, y, 3.2), .045, "MI_Steel", 10)
        b.tube((-6 + k * 3, -1.9, 3.1), (-6 + k * 3, 1.9, 3.1), .045, "MI_Steel", 10)
        if k < 4:
            b.tube((-6 + k * 3, 1.9, .4), (-3 + k * 3, 1.9, 2.9), .025, "MI_Steel", 8)
            b.tube((-6 + k * 3, 1.9, 2.9), (-3 + k * 3, 1.9, .4), .025, "MI_Steel", 8)
    b.box(-6.2, 6.2, -2.1, 2.1, 3.2, 3.32, "MI_WoodDark")
    for y in (-2.12, 2.08):
        b.box(-6.2, 6.2, y, y + .04, 3.3, 4.3, "MI_AwningGreen")
    b.box(-3, 3, -.05, .05, 3.0, 3.06, "MI_Bulb")
    return b.finish()


def small_props():
    out = {}
    b = Build("SM_Hydrant")
    b.tube((0, 0, 0), (0, 0, .12), .17, "MI_AwningRed", 18)
    b.tube((0, 0, .12), (0, 0, .62), .115, "MI_AwningRed", 18)
    b.tube((0, 0, .62), (0, 0, .78), .13, "MI_AwningRed", 18, r2=.04)
    b.tube((-.2, 0, .48), (.2, 0, .48), .055, "MI_AwningRed", 14)
    b.tube((0, -.2, .45), (0, 0, .45), .07, "MI_AwningRed", 14)
    out["SM_Hydrant"] = b
    b, r = Build("SM_TrashBags"), random.Random(3)
    for k in range(7):
        x, y, s = r.uniform(-.8, .8), r.uniform(-.35, .35), r.uniform(.26, .38)
        rings = []
        for q in range(9):
            t = q / 8
            rad = s * (math.sin(math.pi * min(1, .12 + t * .95)) ** .7) + .02
            rings.append([(x + math.cos(a) * rad * r.uniform(.88, 1.1), y + math.sin(a) * rad * r.uniform(.88, 1.1), t * s * 1.7) for a in (2 * math.pi * i / 16 for i in range(16))])
        b.loft(rings, "MI_Rubber")
    out["SM_TrashBags"] = b
    b = Build("SM_Bench")
    for k in range(5):
        b.box(-.9, .9, -.25 + k * .1, -.17 + k * .1, .43, .47, "MI_WoodDark")
    for k in range(4):
        b.box(-.9, .9, .27, .31, .55 + k * .1, .63 + k * .1, "MI_WoodDark")
    for x in (-.8, .8):
        b.box(x - .03, x + .03, -.25, .3, 0, .43, "MI_Metal")
        b.box(x - .03, x + .03, .25, .30, .43, .95, "MI_Metal")
    out["SM_Bench"] = b
    b = Build("SM_TrafficLight")
    b.tube((0, 0, 0), (0, 0, 5.6), .09, "MI_AwningGreen", 14, r2=.07)
    b.tube((0, 0, 5.4), (0, -5.0, 5.9), .06, "MI_AwningGreen", 12)
    for y in (-3.0, -5.0):
        b.box(-.2, .2, y - .17, y + .17, 4.7, 5.75, "MI_CabYellow")
        for z, m in ((5.5, "MI_SignRose"), (5.2, "MI_SignGold"), (4.9, "MI_SignTeal")):
            b.tube((-.23, y, z), (-.19, y, z), .11, m, 18)
    out["SM_TrafficLight"] = b
    b, r = Build("SM_Tree"), random.Random(12)
    b.box(-.7, .7, -.7, .7, 0, .03, "MI_Metal")
    b.tube((0, 0, 0), (0, 0, 2.6), .11, "MI_WoodDark", 12, r2=.07)
    for k in range(9):
        a, e = k * 2.4, r.uniform(1.0, 1.9)
        tip = Vector((math.cos(a) * e, math.sin(a) * e, 3.4 + r.uniform(0, 1.8)))
        b.tube((0, 0, 1.9 + k * .08), tip, .05, "MI_WoodDark", 7, r2=.012)
        for q in range(190):
            p = tip + Vector((r.gauss(0, .45), r.gauss(0, .45), r.gauss(0, .38)))
            d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, .5))).normalized() * .13
            i = b.slot("MI_Leaf")
            s = d.cross(Vector((r.gauss(0, 1), r.gauss(0, 1), 1))).normalized() * .055
            b.bm.faces.new([b.bm.verts.new(v) for v in (p - d, p + s, p + d, p - s)]).material_index = i
    out["SM_Tree"] = b
    # Posy's flat. Origin at the flat's corner (x -37, y 15.3), placed once per flat.
    b, X, Y = Build("SM_FlatFurniture"), -37.0, 15.3

    def B(x0, x1, y0, y1, z0, z1, m):
        b.box(x0 - X, x1 - X, y0 - Y, y1 - Y, z0, z1, m)
    B(-31.65, -30.75, 18.15, 19.05, .16, .42, "MI_Upholstery")  # armchair, facing the table
    B(-30.95, -30.70, 18.1, 19.1, .16, 1.12, "MI_Upholstery")
    for y in (18.05, 19.0):
        B(-31.65, -30.7, y, y + .16, .16, .64, "MI_Upholstery")
    B(-34.6, -33.9, 18.9, 20.3, .70, .74, "MI_WoodDark")  # table
    for x in (-34.55, -33.98):
        for y in (18.95, 20.2):
            B(x, x + .05, y, y + .05, 0, .70, "MI_WoodDark")
    B(-34.5, -34.15, 19.3, 19.8, .74, 1.0, "MI_WoodDark")  # the old radio
    B(-34.15, -34.14, 19.35, 19.6, .79, .95, "MI_Linen")
    b.tube((-34.13 - X, 19.7 - Y, .87), (-34.16 - X, 19.7 - Y, .87), .035, "MI_Steel", 14)
    B(-30.2, -29.85, 17.35, 17.8, 0, .68, "MI_White")  # oxygen machine
    B(-30.21, -30.2, 17.45, 17.7, .48, .60, "MI_Screen")
    b.tube((-29.4 - X, 19.8 - Y, 0), (-29.4 - X, 19.8 - Y, 1.45), .02, "MI_Metal", 10)  # floor lamp
    b.tube((-29.4 - X, 19.8 - Y, 1.45), (-29.4 - X, 19.8 - Y, 1.75), .22, "MI_Bulb", 24, r2=.14)
    B(-28.75, -28.35, 20.6, 23.3, 0, 2.0, "MI_WoodDark")  # shelves
    r = random.Random(77)
    for k in range(5):
        y = 20.7
        while y < 23.1:
            w = r.uniform(.025, .06)
            if r.random() < .85:
                B(-28.79, -28.6, y, y + w * .9, .12 + k * .38, .12 + k * .38 + r.uniform(.17, .28), r.choice(("MI_AwningRed", "MI_Linen", "MI_CarBlue", "MI_AwningGreen", "MI_KnitMustard", "MI_WoodDark")))
            y += w
    B(-35.9, -33.7, 23.05, 23.75, 0, .9, "MI_White")  # kitchen counter
    B(-35.95, -33.65, 23.0, 23.78, .9, .94, "MI_Trim")
    B(-35.9, -33.7, 23.4, 23.78, 1.45, 2.15, "MI_White")
    B(-33.4, -32.7, 23.05, 23.75, 0, 1.75, "MI_White")
    B(-33.9, -30.3, 17.2, 20.8, 0, .012, "MI_AwningRed")  # rug
    B(-33.7, -30.5, 17.4, 20.6, .012, .016, "MI_Linen")
    for k in range(6):
        r2 = random.Random(k)
        y, z = 17.0 + k * .85, 1.5 + r2.uniform(-.1, .15)
        B(-36.98, -36.95, y, y + .45, z, z + .55, "MI_WoodDark")
        B(-36.95, -36.945, y + .05, y + .40, z + .05, z + .50, r2.choice(("MI_Linen", "MI_CarSand", "MI_White")))
    for c in (-35.2, -32.6, -30.0):  # curtains
        for s in (-1, 1):
            rings = []
            for z in (.55, 1.4, 2.3, 2.72):
                rings.append([(c + s * (.55 + q * .035) - X, 15.42 + .035 * math.sin(q * 1.9 + z) - Y + (.03 if e else 0), z) for e, qs in ((0, range(13)), (1, range(12, -1, -1))) for q in qs])
            b.loft(rings, "MI_Linen")
        b.tube((c - 1.05 - X, 15.44 - Y, 2.74), (c + 1.05 - X, 15.44 - Y, 2.74), .014, "MI_Metal", 8)
    out["SM_FlatFurniture"] = b
    out["SM_MicahFlat"] = micah_flat()
    b = Build("SM_CeilingLamp")
    b.tube((0, 0, 0), (0, 0, .25), .01, "MI_Metal", 6)
    b.tube((0, 0, -.12), (0, 0, 0), .19, "MI_Bulb", 24, r2=.10)
    out["SM_CeilingLamp"] = b
    b = Build("SM_Billboard")
    b.box(-4, 4, -.12, 0, 0, 4.4, "MI_Metal")
    b.box(-3.85, 3.85, -.14, -.12, .15, 4.25, "MI_SignTeal")
    for k, (x, w, z, h) in enumerate(((-3.2, 6.4, 2.6, .9), (-3.2, 4.2, 1.5, .55), (-3.2, 5.2, .7, .35))):
        b.box(x, x + w, -.16, -.14, z, z + h, ("MI_SignGold", "MI_SignRose", "MI_SignGold")[k])
    out["SM_Billboard"] = b
    return out


def micah_flat():
    """The home of a man hiding from his own name. Everything on the desk and wall is there for the opening shot."""
    b, X, Y, r = Build("SM_MicahFlat"), -37.0, 15.3, random.Random(41)
    with open(os.path.join(ART, "Textures", "paper_cells.json")) as f:
        sheet = json.load(f)

    def B(x0, x1, y0, y1, z0, z1, m):
        b.box(x0 - X, x1 - X, y0 - Y, y1 - Y, z0, z1, m)

    def T(p, q, rad, m, sides=16, r2=None):
        b.tube((p[0] - X, p[1] - Y, p[2]), (q[0] - X, q[1] - Y, q[2]), rad, m, sides, r2)

    def uv(cell):
        x, y, w, h = (v / sheet["size"] for v in sheet["cells"][cell])
        return x, 1 - y - h, x + w, 1 - y

    def flat_page(cell, x, y, width, deg, z=.7625, curl=.004):
        """A page lying on the desk, readable from the room side (the reader looks toward the window)."""
        _, _, w, h = sheet["cells"][cell]
        hh, c, s = width * h / w / 2, math.cos(math.radians(deg)), math.sin(math.radians(deg))
        pts = [(x - X - (u * c - v * s), y - Y - (u * s + v * c), z) for u, v in ((-width / 2, -hh), (width / 2, -hh), (width / 2, hh), (-width / 2, hh))]
        b.sheet(pts, uv(cell), curl=curl, seed=x * 9)

    def wall_page(cell, y, z, width, deg):
        """A page pinned to the east wall. From the room, left is toward larger y."""
        _, _, w, h = sheet["cells"][cell]
        hh, c, s = width * h / w / 2, math.cos(math.radians(deg)), math.sin(math.radians(deg))
        pts = [(-28.335 - X, y - Y - (u * c - v * s), z + u * s + v * c) for u, v in ((-width / 2, -hh), (width / 2, -hh), (width / 2, hh), (-width / 2, hh))]
        b.sheet(pts, uv(cell), curl=.010, seed=y * 5)
        T((-28.337, y, z + hh * .92), (-28.352, y, z + hh * .92), .006, "MI_AwningRed", 10)

    # ---- the desk, under the windows
    b.box(-35.7 - X, -30.7 - X, 15.52 - Y, 16.22 - Y, .72, .76, "MI_WoodDark")
    B(-35.7, -30.7, 16.16, 16.20, .64, .72, "MI_WoodDark")
    for x in (-35.62, -33.2, -30.86):
        for y in (15.56, 16.10):
            B(x, x + .08, y, y + .08, 0, .72, "MI_WoodDark")
    B(-32.0, -31.0, 15.6, 16.15, .10, .70, "MI_WoodDark")
    for z in (.14, .33, .52):
        B(-31.96, -31.04, 16.15, 16.17, z, z + .16, "MI_WoodDark")
        T((-31.5, 16.17, z + .08), (-31.5, 16.195, z + .08), .014, "MI_Brass", 12)
    # Left end: radios he fixes for everybody else
    B(-35.55, -35.10, 15.62, 15.88, .76, 1.06, "MI_WoodDark")
    B(-35.52, -35.30, 15.88, 15.885, .80, 1.02, "MI_Linen")
    for k in range(9):
        B(-35.515, -35.305, 15.885, 15.889, .81 + k * .024, .817 + k * .024, "MI_WoodDark")
    for z in (.86, .96):
        T((-35.2, 15.88, z), (-35.2, 15.905, z), .022, "MI_Brass")
    B(-35.0, -34.72, 15.66, 15.92, .76, .775, "MI_PlasterGreen")  # an open circuit board
    for k in range(26):
        x, y = -34.98 + r.random() * .23, 15.68 + r.random() * .21
        if k % 3:
            T((x, y, .775), (x, y, .775 + r.uniform(.012, .035)), r.uniform(.004, .009), r.choice(("MI_Rubber", "MI_Brass", "MI_Steel", "MI_AwningRed")), 10)
        else:
            B(x, x + .025, y, y + .012, .775, .785, "MI_Rubber")
    # Tools
    for k, (x, a, h, m) in enumerate(((-34.62, 12, .10, "MI_AwningRed"), (-34.55, 8, .09, "MI_SignGold"), (-34.48, 15, .11, "MI_CarBlue"))):
        d = Vector((math.sin(math.radians(a)), -math.cos(math.radians(a)), 0))
        p = Vector((x, 16.02, .774))
        T(p, p + d * h, .013, m if m != "MI_SignGold" else "MI_JacketYellow", 8)
        T(p + d * h, p + d * (h + .11), .0035, "MI_Steel", 8)
    for s in (-1, 1):  # pliers
        T((-34.36 + s * .022, 16.05, .770), (-34.36, 15.93, .770), .008, "MI_AwningRed", 8)
        T((-34.36, 15.93, .770), (-34.36 - s * .012, 15.86, .770), .007, "MI_Steel", 8, .003)
    T((-34.22, 15.72, .76), (-34.22, 15.72, .85), .035, "MI_Steel", 20, .028)  # soldering iron stand
    T((-34.22, 15.72, .82), (-34.10, 15.86, .95), .009, "MI_Rubber", 10)
    flat_page("coat", -34.62, 15.74, .21, 7)
    flat_page("city", -34.00, 15.80, .23, -6)
    # The jar of fuses, and one two-dollar fuse left out for Posy
    T((-33.55, 15.80, .76), (-33.55, 15.80, .90), .047, "MI_GlassClear", 28)
    T((-33.55, 15.80, .90), (-33.55, 15.80, .925), .049, "MI_Steel", 28)
    for k in range(46):
        a, q = r.random() * 6.3, r.random() ** .5 * .030
        p, d = Vector((-33.55 + math.cos(a) * q, 15.80 + math.sin(a) * q, .768 + r.random() * .09)), Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, .5))).normalized() * .009
        T(p - d, p + d, .0032, "MI_Brass" if k % 3 else "MI_Steel", 7)
    T((-33.42, 15.93, .7645), (-33.395, 15.945, .7645), .0035, "MI_Brass", 10)
    T((-33.28, 15.68, .76), (-33.28, 15.68, .855), .040, "MI_White", 28, .042)  # cold coffee
    T((-33.28, 15.68, .8505), (-33.28, 15.68, .8557), .036, "MI_WoodDark", 28)
    for q in range(9):
        a0, a1 = (-1.2 + q * 2.4 / 9), (-1.2 + (q + 1) * 2.4 / 9)
        T((-33.24 + math.cos(a0) * .026, 15.68, .808 + math.sin(a0) * .028), (-33.24 + math.cos(a1) * .026, 15.68, .808 + math.sin(a1) * .028), .005, "MI_White", 8)
    flat_page("alive", -33.02, 15.98, .26, 10)
    flat_page("thanks", -33.02, 15.72, .15, -9, z=.764)
    # The tape recorder. It is the voice of the whole shot.
    B(-32.76, -32.48, 15.76, 16.00, .76, .815, "MI_Rubber")
    B(-32.75, -32.49, 15.84, 15.985, .815, .819, "MI_Steel")
    for x in (-32.675, -32.565):
        T((x, 15.92, .819), (x, 15.92, .8225), .030, "MI_WoodDark", 24)
        T((x, 15.92, .8225), (x, 15.92, .825), .011, "MI_White", 12)
    for k in range(5):
        B(-32.745 + k * .052, -32.70 + k * .052, 15.772, 15.80, .815, .826 if k != 1 else .819, "MI_Trim" if k else "MI_AwningRed")
    T((-32.50, 15.82, .815), (-32.50, 15.82, .819), .004, "MI_SignRose", 10)
    B(-32.43, -32.32, 15.80, 15.87, .76, .775, "MI_White")
    pts = [(-32.322 - X, 15.872 - Y, .7755), (-32.428 - X, 15.872 - Y, .7755), (-32.428 - X, 15.808 - Y, .7755), (-32.322 - X, 15.808 - Y, .7755)]
    b.sheet([pts[k] for k in (1, 0, 3, 2)][::-1], uv("tape"), curl=0, n=1)
    # A photograph of three friends, face half turned away
    c = [Vector(p) for p in ((-32.02, 15.66, .765), (-31.86, 15.72, .765))]
    up = Vector((.012, -.035, .135))
    q = [c[1], c[0], c[0] + up, c[1] + up]
    n = (q[1] - q[0]).cross(q[3] - q[0]).normalized() * .004
    b.sheet([p + n - Vector((X, Y, 0)) for p in q], uv("photo"), curl=0, n=1)
    for p0, p1 in zip(q, q[1:] + q[:1]):
        T(p0, p1, .007, "MI_WoodDark", 8)
    flat_page("lens", -31.92, 15.98, .20, -8)
    # The coat, folded, and the lens lying on it
    for k in range(4):
        h, g = .76 + k * .026, .012 * math.sin(k * 2.2)
        ring = lambda z, e: [(-31.40 + sx * (.20 - e) + g - X + .006 * math.sin(t * 9 + k), 15.86 + sy * (.15 - e) + g - Y + .005 * math.sin(t * 7 + k * 2), z)
                             for t, (sx, sy) in enumerate([(math.copysign(abs(math.cos(a)) ** .35, math.cos(a)), math.copysign(abs(math.sin(a)) ** .35, math.sin(a))) for a in (i * math.pi / 20 for i in range(40))])]
        b.loft([ring(h, .014), ring(h + .006, .002), ring(h + .013, 0), ring(h + .021, .003), ring(h + .027, .016)], "MI_Gear")
    lens = Vector((-31.38, 15.90, .872))
    ax = Vector((.10, .45, .9)).normalized()
    T(lens, lens + ax * .020, .036, "MI_Brass", 40)
    T(lens + ax * .020, lens + ax * .030, .030, "MI_Rubber", 40, .026)
    T(lens + ax * .0205, lens + ax * .0315, .022, "MI_LensGlow", 32)
    side = ax.cross(Vector((0, 0, 1))).normalized()
    for k in range(24):
        a = k * math.pi / 12
        d = side * math.cos(a) + ax.cross(side) * math.sin(a)
        T(lens + ax * .004 + d * .0355, lens + ax * .016 + d * .0355, .0022, "MI_Steel", 6)
    last = lens + side * .036
    for k in range(1, 22):  # the leather strap
        p = lens + side * (.036 + k * .008) + Vector((0, -.0009 * k * k * .3, -.0006 * k)) + ax * .004 * math.sin(k * .7)
        T(last, p, .0045, "MI_Leather", 7)
        last = p
    # Lamp, unlit, at the right end
    T((-30.90, 15.70, .76), (-30.90, 15.70, .775), .07, "MI_Metal", 28)
    T((-30.90, 15.70, .775), (-30.98, 15.70, 1.05), .008, "MI_Metal", 10)
    T((-30.98, 15.70, 1.05), (-31.10, 15.78, 1.22), .008, "MI_Metal", 10)
    T((-31.10, 15.78, 1.23), (-31.14, 15.81, 1.12), .025, "MI_CoatOlive", 24, .065)
    # ---- the wall he never takes down
    B(-28.352, -28.30, 17.45, 21.45, 1.02, 2.08, "MI_WoodDark")
    B(-28.354, -28.352, 17.50, 21.40, 1.07, 2.03, "MI_Linen")
    pages = (("mural", 17.98, 1.72, .42, 3), ("who", 17.96, 1.33, .38, -4), ("dead", 18.62, 1.56, .46, -1.5), ("city", 19.10, 1.30, .22, 5), ("train", 19.42, 1.62, .42, 2.5),
             ("lens", 19.88, 1.30, .22, -6), ("goodbye", 20.28, 1.58, .44, -2), ("alive", 20.92, 1.80, .52, 2), ("thanks", 20.72, 1.27, .22, 6), ("coat", 21.12, 1.36, .24, -3))
    for q in pages:
        wall_page(*q)
    pins = [Vector((-28.356, y, z + .10)) for _, y, z, _, _ in pages]
    for a, c in ((2, 4), (4, 6), (6, 7), (0, 2), (4, 7)):
        T(pins[a], pins[c], .0016, "MI_AwningRed", 5)
    # His old coat on a hook: heavy, ribbed, still hanging like somebody is in it
    T((-28.34, 17.02, 1.98), (-28.48, 17.02, 2.02), .010, "MI_Brass", 10)
    rows = []
    for z, w, d in ((.86, .33, .13), (1.05, .30, .12), (1.30, .25, .10), (1.52, .235, .095), (1.68, .25, .09), (1.78, .22, .07), (1.86, .10, .055), (1.93, .075, .05)):
        row = []
        for i in range(56):
            a = i * math.pi / 28
            f = 1 + (.10 * math.sin(a * 9 + z * 2) + .06 * math.sin(a * 17 + 1)) * max(0, min(1, (1.75 - z) / .9))
            row.append((-28.47 - X + math.cos(a) * d * f, 17.02 - Y + math.sin(a) * w * f, z + .015 * math.sin(a * 3) * (z < .9)))
        rows.append(row)
    b.loft(rows, "MI_Gear")
    for s in (-1, 1):
        arm = []
        for k in range(9):
            t = k / 8
            cy, cz = 17.02 + s * (.20 + .10 * t + .02 * math.sin(t * 6)), 1.72 - .70 * t
            arm.append([(-28.49 - X + math.cos(a) * (.062 - .012 * t) * (1 + .10 * math.sin(a * 5 + k)), cy - Y + math.sin(a) * (.066 - .012 * t), cz) for a in (i * math.pi / 12 for i in range(24))])
        b.loft(arm, "MI_Gear")
        T((-28.578, 17.02 + s * .012, .90), (-28.560, 17.02 + s * .010, 1.72), .0045, "MI_GearTrim", 8)
    # ---- the breaker panel on the west wall
    B(-36.98, -36.90, 19.32, 19.88, 1.15, 1.95, "MI_Metal")
    B(-36.90, -36.895, 19.36, 19.84, 1.19, 1.91, "MI_Steel")
    for k in range(12):
        y, z = (19.45, 19.64)[k % 2], 1.26 + (k // 2) * .078
        B(-36.895, -36.875, y, y + .11, z, z + .05, "MI_Rubber")
        B(-36.875, -36.86, y + (.02 if k != 7 else .06), y + (.05 if k != 7 else .09), z + .012, z + .038, "MI_White")
    b.sheet([(-36.893 - X, y - Y, z) for y, z in ((19.42, 1.76), (19.60, 1.76), (19.60, 1.885), (19.42, 1.885))], uv("panel"), curl=0, n=1)
    for y in (19.42, 19.78):
        T((-36.93, y, 1.95), (-36.93, y, 3.08), .014, "MI_Steel", 10)
    # ---- the rest of a small life
    B(-36.6, -34.6, 21.2, 22.3, .22, .46, "MI_Linen")  # bed
    b.loft([[(x - X, y - Y, z + .012 * math.sin(x * 11 + y * 7)) for x, y in [(-36.62 + 1.5 * t, 21.16) for t in (i / 12 for i in range(12))] + [(-35.12, 21.16 + 1.18 * t) for t in (i / 8 for i in range(8))] + [(-35.12 - 1.5 * t, 22.34) for t in (i / 12 for i in range(12))] + [(-36.62, 22.34 - 1.18 * t) for t in (i / 8 for i in range(8))]] for z in (.30, .46, .50)], "MI_CoatOlive")
    B(-35.05, -34.65, 21.35, 22.15, .46, .58, "MI_White")
    for x, y in ((-36.55, 21.22), (-34.7, 21.22), (-36.55, 22.22), (-34.7, 22.22)):
        B(x, x + .06, y, y + .06, 0, .22, "MI_WoodDark")
    B(-32.9, -29.2, 23.05, 23.75, 0, .9, "MI_PlasterGreen")  # kitchen
    B(-32.95, -29.15, 23.0, 23.78, .9, .94, "MI_WoodFloor")
    B(-31.3, -30.7, 23.15, 23.6, .905, .945, "MI_Steel")
    T((-31.0, 23.68, .94), (-31.0, 23.68, 1.22), .012, "MI_Steel", 12)
    T((-31.0, 23.68, 1.22), (-31.0, 23.50, 1.18), .010, "MI_Steel", 12)
    B(-32.9, -29.2, 23.42, 23.78, 1.55, 2.2, "MI_PlasterGreen")
    for k in range(5):
        T((-32.6 + k * .13, 23.4, .94), (-32.6 + k * .13, 23.4, 1.03 + .03 * (k % 3)), .035, ("MI_White", "MI_AwningRed", "MI_Linen")[k % 3], 20)
    T((-32.4, 16.75, .45), (-32.4, 16.75, .48), .19, "MI_WoodDark", 28)  # stool
    for k in range(3):
        a = k * 2.094
        T((-32.4 + math.cos(a) * .12, 16.75 + math.sin(a) * .12, .45), (-32.4 + math.cos(a) * .19, 16.75 + math.sin(a) * .19, 0), .014, "MI_WoodDark", 10)
    B(-33.8, -30.6, 17.6, 20.4, 0, .012, "MI_CarBlue")
    B(-33.7, -30.7, 17.7, 20.3, .010, .015, "MI_Linen")
    for k in range(4):  # neighbours' things waiting to be mended
        x, y, w = -29.5 + (k % 2) * .45, 21.9 + (k // 2) * .1, r.uniform(.32, .42)
        B(x, x + w, y, y + w, (k // 2) * .32, (k // 2) * .32 + .30, "MI_Linen" if k % 2 else "MI_TrouserBrown")
    for k in range(38):  # books and manuals in low stacks along the west wall
        z = .03 * (k % 13)
        j = r.uniform(-.02, .02)
        B(-36.9 + j, -36.62 + j, 17.0 + (k // 13) * .4 + j, 17.2 + (k // 13) * .4 + j, z, z + .027, r.choice(("MI_AwningRed", "MI_Linen", "MI_CarBlue", "MI_AwningGreen", "MI_KnitMustard", "MI_WoodDark")))
    for c in (-35.2, -32.6, -30.0):  # thin curtains, pushed wide
        for s in (-1, 1):
            rings = [[(c + s * (.60 + q * .016) - X, 15.42 + .03 * math.sin(q * 1.9 + z) - Y + (.02 if e else 0), z) for e, qs in ((0, range(13)), (1, range(12, -1, -1))) for q in qs] for z in (.98, 1.4, 2.3, 2.72)]
            b.loft(rings, "MI_Linen")
        T((c - 1.05, 15.44, 2.74), (c + 1.05, 15.44, 2.74), .014, "MI_Metal", 8)
    return b


def tower(name, w, d, tiers, wall, seed, big=False):
    """Full towers for the canyon beyond the block. tiers: (floors, share of the footprint)."""
    b, z, st = Build(name), 0, 3.8
    b.box(-w / 2, w / 2, -d / 2, d / 2, 0, 6, "MI_Trim")
    for k in range(int(w / 4)):
        b.box(-w / 2 + k * 4 + .5, -w / 2 + k * 4 + 3.5, -d / 2 - .05, -d / 2 + .1, .6, 4.6, "MI_Shop" if (k + seed) % 3 else "MI_Glass")
    z = 6
    for t, (floors, share) in enumerate(tiers):
        hw, hd = w / 2 * share, d / 2 * share
        for along, u, at, out in (("x", hw, -hd, -1), ("x", hw, hd, 1), ("y", hd, -hw, -1), ("y", hd, hw, 1)):
            facade(b, along, -u, u, at, out, z, st, floors, 3.2 if big else 2.8, wall, seed * 9 + t * 4 + len(along) + out, .36, big)
        z += floors * st
        b.box(-hw + .1, hw - .1, -hd + .1, hd - .1, z - .2, z, "MI_Concrete")
        b.box(-hw - .3, hw + .3, -hd - .3, -hd + .3, z - .2, z + .9, "MI_Trim")
        b.box(-hw - .3, hw + .3, hd - .3, hd + .3, z - .2, z + .9, "MI_Trim")
        b.box(-hw - .3, -hw + .3, -hd, hd, z - .2, z + .9, "MI_Trim")
        b.box(hw - .3, hw + .3, -hd, hd, z - .2, z + .9, "MI_Trim")
    b.box(-hw * .5, hw * .5, -hd * .5, hd * .5, z, z + 6, wall)
    return b.finish()


def skyline(ring):
    """Thousands of towers out to 8 km in three meshes. Second UV set: the tower's own centre in tens of
    kilometres, so each one can light up at its own moment (Shaders/SkylineWindows.hlsl)."""
    rnd, bm = random.Random(100 + ring), bmesh.new()
    uv0, uv1 = bm.loops.layers.uv.new("UVMap"), bm.loops.layers.uv.new("Tower")

    def put(cx, cy, w, d, z0, z1):
        v = [bm.verts.new((cx + sx * w / 2, cy + sy * d / 2, z)) for z in (z0, z1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for f in ((4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
            face = bm.faces.new([v[k] for k in f])
            for lp in face.loops:
                lp[uv0].uv = (lp.vert.co.x + lp.vert.co.y, lp.vert.co.z)
                lp[uv1].uv = (cx / 1000, cy / 1000)

    def height(x, y):
        """Two crowded hills of towers, like midtown and downtown, and low blocks between them."""
        hill = max(math.exp(-((x - 700) / 900) ** 2 - (y / 700) ** 2), .9 * math.exp(-((x + 3600) / 800) ** 2 - ((y - 200) / 650) ** 2), .35)
        return hill * (70 + 190 * rnd.random() ** 2.2) + rnd.uniform(10, 30)
    lo, hi, px, py = ((255, 900, 46, 40), (900, 2800, 74, 60), (2800, 8000, 150, 130))[ring]
    count = 0
    for i in range(int(-hi / px), int(hi / px) + 1):
        for j in range(int(-hi / py), int(hi / py) + 1):
            x, y = (i + .5) * px, (j + .5) * py
            r = math.hypot(x, y)
            near = abs(x) < 262 and abs(y) < 62  # the detailed canyon stands here
            if near or r > hi or (r < lo and not (ring == 0 and (abs(y) > 62 or abs(x) > 262))):
                continue
            if abs(y) < 32 or rnd.random() < (.06, .16, .30)[ring]:
                continue
            if abs(y) > 1900 + 300 * math.sin(x / 900):  # the rivers on both sides
                continue
            h, w, d = height(x, y), px * rnd.uniform(.62, .84), py * rnd.uniform(.66, .86)
            put(x, y, w, d, 0, h * .62)
            put(x, y, w * .74, d * .74, h * .62, h * .88)
            if h > 90:
                put(x, y, w * .45, d * .45, h * .88, h)
                if rnd.random() < .3:
                    put(x, y, 2.2, 2.2, h, h * 1.16)
            count += 1
    name = "SM_Skyline%d" % ring
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(material("MI_Concrete"))
    me.materials[0] = skyline_material()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    print(name, count, "towers")
    return ob


def skyline_material():
    """Preview of M_Skyline."""
    m = bpy.data.materials.get("MI_Skyline")
    if m:
        return m
    m = bpy.data.materials.new("MI_Skyline")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value, b.inputs["Roughness"].default_value = (.045, .05, .06, 1), .6
    uv, own, share = n.new("ShaderNodeUVMap"), n.new("ShaderNodeUVMap"), n.new("ShaderNodeValue")
    uv.uv_map, own.uv_map, share.name = "UVMap", "Tower", "Share"
    br, cell, white, tower_id = n.new("ShaderNodeTexBrick"), n.new("ShaderNodeVectorMath"), n.new("ShaderNodeTexWhiteNoise"), n.new("ShaderNodeTexWhiteNoise")
    br.offset = 0
    for k, v in (("Scale", 1.0), ("Brick Width", 3.4), ("Row Height", 3.9), ("Mortar Size", .75), ("Mortar Smooth", 0)):
        br.inputs[k].default_value = v
    l.new(uv.outputs[0], br.inputs["Vector"])
    cell.operation = "SNAP"
    cell.inputs[1].default_value = (3.4, 3.9, 1)
    l.new(uv.outputs[0], cell.inputs[0])
    l.new(cell.outputs[0], white.inputs["Vector"])
    l.new(own.outputs[0], tower_id.inputs["Vector"])
    prev = None
    for op, a, c in (("GREATER_THAN", white.outputs[0], .58), ("LESS_THAN", tower_id.outputs[0], share.outputs[0]), ("LESS_THAN", br.outputs["Fac"], .5)):
        x = n.new("ShaderNodeMath")
        x.operation = op
        l.new(a, x.inputs[0])
        if hasattr(c, "links"):
            l.new(c, x.inputs[1])
        else:
            x.inputs[1].default_value = c
        if prev:
            y = n.new("ShaderNodeMath")
            y.operation = "MULTIPLY"
            l.new(prev, y.inputs[0])
            l.new(x.outputs[0], y.inputs[1])
            prev = y.outputs[0]
        else:
            prev = x.outputs[0]
    b.inputs["Emission Color"].default_value = (1, .72, .42, 1)
    l.new(prev, b.inputs["Emission Strength"])
    return m


# The enterable buildings return two meshes: walls (exact collision) and clear glass (see-through, no Nanite).
PAIRS = {"SM_WalkupA": enter_a, "SM_StoneB": enter_b, "SM_GlassC": enter_c}
SHOPS = (("MI_AwningGreen", "MI_SignTeal"), ("MI_AwningRed", "MI_SignRose"), ("MI_AwningRed", "MI_SignGold"))
BUILDERS = {
    "SM_FillNarrow": lambda: building("SM_FillNarrow", 5.9, 18, 4, "MI_BrickTan", 3, 2, SHOPS[0]),
    "SM_FillBrick":  lambda: building("SM_FillBrick", 11.9, 20, 4, "MI_BrickDark", 5, 4, SHOPS[1], escape=True, tank=True),
    "SM_FillTan":    lambda: building("SM_FillTan", 11.9, 20, 4, "MI_BrickTan", 8, 5, SHOPS[2], escape=True),
    "SM_FillWide":   lambda: building("SM_FillWide", 25.9, 22, 8, "MI_Limestone", 11, 9, SHOPS[0], setback=True),
    "SM_FillSouthA": lambda: building("SM_FillSouthA", 17.9, 22, 9, "MI_BrickDark", 21, 6, SHOPS[1], escape=True, tank=True),
    "SM_FillSouthB": lambda: building("SM_FillSouthB", 17.9, 22, 13, "MI_Limestone", 23, 6, SHOPS[2], setback=True),
    "SM_FillSouthC": lambda: building("SM_FillSouthC", 11.9, 22, 6, "MI_Brick", 27, 4, SHOPS[0], escape=True, tank=True),
    "SM_FillSouthD": lambda: building("SM_FillSouthD", 15.9, 22, 11, "MI_BrickTan", 29, 5, SHOPS[1], tank=True),
    "SM_TowerStone": lambda: tower("SM_TowerStone", 34, 36, ((14, 1), (9, .8), (7, .58)), "MI_Limestone", 2),
    "SM_TowerBrick": lambda: tower("SM_TowerBrick", 36, 36, ((11, 1), (7, .76)), "MI_BrickDark", 3),
    "SM_TowerSteel": lambda: tower("SM_TowerSteel", 34, 38, ((30, 1), (12, .84)), "MI_Steel", 5, True),
    "SM_TowerPale":  lambda: tower("SM_TowerPale", 36, 34, ((18, 1), (12, .72), (8, .5)), "MI_Concrete", 7, True),
    "SM_Street": street, "SM_StreetLamp": lamp, "SM_Cab": lambda: car("SM_Cab", "MI_CabYellow", True), "SM_Bus": bus,
    "SM_CarBlue": lambda: car("SM_CarBlue", "MI_CarBlue"),
    "SM_CarSand": lambda: car("SM_CarSand", "MI_CarSand"),
    "SM_CarGraphite": lambda: car("SM_CarGraphite", "MI_CarGraphite"),
    "SM_CoffeeCart": cart, "SM_SubwayEntrance": subway, "SM_Scaffold": scaffold,
    "SM_Skyline0": lambda: skyline(0), "SM_Skyline1": lambda: skyline(1), "SM_Skyline2": lambda: skyline(2),
    "SM_AxisCheck": axis_check,
}
CARS = ("SM_Cab", "SM_Bus", "SM_CarBlue", "SM_CarSand", "SM_CarGraphite")


def everything():
    """{name: object} for every mesh in the kit."""
    out = {n: f() for n, f in BUILDERS.items()}
    for n, f in PAIRS.items():
        out[n], out[n + "_Glass"] = f()
    out.update({n: b.finish() for n, b in small_props().items()})
    return out


def layout():
    """[mesh, x, y, z, yaw] in metres and degrees."""
    out = [[n, 0, 0, 0, 0] for p in PAIRS for n in (p, p + "_Glass")]
    out += [["SM_Street", 0, 0, 0, 0]] + [["SM_Skyline%d" % k, 0, 0, 0, 0] for k in range(3)]
    H = W.AVENUE_HALF
    for m, x, d in (("SM_FillNarrow", -43, 18), ("SM_FillBrick", -22, 20), ("SM_FillTan", -10, 20), ("SM_FillWide", 33, 22)):
        out.append([m, x, H + d / 2, 0, 0])
    for m, x in (("SM_FillSouthA", -37), ("SM_FillSouthB", -19), ("SM_FillSouthC", -4), ("SM_FillSouthD", 38)):
        out.append([m, x, -H - 11, 0, 180])
    towers = ("SM_TowerStone", "SM_TowerSteel", "SM_TowerBrick", "SM_TowerPale")
    k = 0
    for s in (-1, 1):
        for x in (82, 120, 174, 212):
            for t in (-1, 1):
                out.append([towers[(k * 3 + k // 4) % 4], s * x, t * (H + 19), 0, 0 if t > 0 else 180])
                k += 1
    out.append(["SM_FlatFurniture", -37.0, 15.3, W.POSY_Z, 0])
    out.append(["SM_MicahFlat", -37.0, 15.3, W.MICAH_Z, 0])
    for name, r in W.ROOMS.items():
        if name not in ("posy",):
            x, y, z = r["lamp"]
            out.append(["SM_CeilingLamp", x, y, z, 0])
    for k in range(5):
        out.append(["SM_StreetLamp", -36 + k * 18, 10.8, 0, 0])
        out.append(["SM_StreetLamp", -27 + k * 17, -10.8, 0, 180])
    for s in (-1, 1):
        for x in (82, 110, 174, 202):
            for t in (-1, 1):
                out.append(["SM_StreetLamp", s * x, t * 10.8, 0, 0 if t > 0 else 180])
        out.append(["SM_TrafficLight", s * 46.0, 10.4, 0, 0])
        out.append(["SM_TrafficLight", s * 46.0, -10.4, 0, 180])
    out += [["SM_CoffeeCart", -12.0, 10.95, 0, 0], ["SM_SubwayEntrance", 27.0, 12.2, 0, 90], ["SM_Scaffold", -20.5, -12.8, 0, 0],
            ["SM_Hydrant", -26.0, 10.7, 0, 0], ["SM_Hydrant", 14.0, -10.7, 0, 180], ["SM_TrashBags", -20.0, 13.9, 0, 0], ["SM_TrashBags", 24.0, -13.6, 0, 180],
            ["SM_TrashBags", 37.0, 13.6, 0, 0], ["SM_Bench", 3.0, 11.2, 0, 0], ["SM_Bench", 12.0, -12.0, 0, 180],
            ["SM_Billboard", -37.0, -14.85, 13.0, 180], ["SM_Billboard", 33.0, 14.85, 14.0, 0]]
    for x, s in ((-31, 1), (-5, 1), (20, 1), (38, 1), (-40, -1), (-8, -1), (6, -1), (30, -1)):
        out.append(["SM_Tree", x, s * 11.6, 0, x * 37 % 360])
    # Parked cars and the traffic that died where it was. Lanes at y 1.7, 5 and the parking row at 8.6.
    for m, x, y in (("SM_CarBlue", -27, 8.7), ("SM_CarSand", 8.5, 8.7), ("SM_CarGraphite", 31, 8.7), ("SM_CarSand", -30, -8.7), ("SM_CarGraphite", 1, -8.7), ("SM_CarBlue", 26, -8.7)):
        out.append([m, x, y, -.16, 90 if y > 0 else -90])
    return [[m, round(x, 3), round(y, 3), round(z, 3), yaw] for m, x, y, z, yaw in out]


def traffic():
    """[mesh, x, y, direction]. South half drives toward +x, north half toward -x."""
    r, out = random.Random(9), []
    for y, d in ((-1.7, 1), (-5.0, 1), (1.7, -1), (5.0, -1)):
        x = -100 + r.uniform(0, 14)
        while x < 100:
            m = r.choices(("SM_Cab", "SM_CarGraphite", "SM_CarBlue", "SM_CarSand", "SM_Bus"), (5, 2, 1, 1, 1 if abs(y) == 5 else 0))[0]
            clear = any(math.hypot(x - mx, y - my) < (9 if m == "SM_Bus" else 5.4) for mx, my, mz, _ in W.MARKS.values() if mz == 0) or (abs(x) < 9 and y < 6 and y > -3)
            if not clear:
                out.append([m, round(x, 2), y, d])
            x += (15 if m == "SM_Bus" else 7.5) + r.uniform(0, 12)
    return out


def crowd():
    """[person mesh number, x, y, yaw]: people caught on the pavements."""
    r, out = random.Random(4), []
    while len(out) < 34:
        x, y = r.uniform(-45, 45), r.choice((-1, 1)) * r.uniform(11.2, 14.2)
        if all(math.hypot(x - o[1], y - o[2]) > 1.4 for o in out) and all(math.hypot(x - m[0], y - m[1]) > 4.5 for m in W.MARKS.values() if m[2] == 0) and all(math.hypot(x - h[0], y - h[1]) > 2.5 for h in W.HIDE_SPOTS) and abs(x - 27) > 3 and not -39.5 < x < -37.5:
            out.append([len(out) % 4, round(x, 2), round(y, 2), r.randrange(0, 360, 15)])
    return out


def lights(items):
    """[x, y, z, lumens, r, g, b, radius, casts shadows]"""
    out = []
    for m, x, y, z, yaw in items:
        s = 1 if yaw == 0 else -1
        if m == "SM_StreetLamp" and abs(x) < 60:
            out.append([x, y - s * 1.55, 5.9, 9000, 1.0, .72, .42, 20, True])
        elif m.startswith("SM_Fill") and "Narrow" not in m:
            for dx in (-3.5, 3.5):
                out.append([x + dx, s * (W.AVENUE_HALF - 1.6), 2.3, 1800, 1.0, .78, .52, 8, False])
    for r in W.ROOMS.values():
        x0, y0, z0, x1, y1, z1 = r["box"]
        out.append([*r["lamp"][:2], r["lamp"][2] - .25, 2600 if (x1 - x0) * (y1 - y0) > 200 else 900, 1.0, .74, .48, 14, True])
    out += [[-29.4, 19.8, W.POSY_Z + 1.55, 700, 1, .66, .38, 7, True], [-12, 10.4, 2.0, 500, 1, .7, .4, 6, False], [10, 29.0, 2.35, 500, .9, .95, 1, 5, True],
            [4.0, 27.5, 4.6, 1500, 1, .74, .48, 12, False], [14.5, 19.5, W.OFFICE_Z + 2.8, 1300, .85, .92, 1, 11, False], [8, 22.0, W.TERRACE_Z + 2.6, 900, 1, .72, .44, 10, True],
            [-34.75, 23.7, W.A_ROOF + 2.4, 800, 1, .70, .42, 10, True], [31.5, 14.2, 16, 2500, .3, .8, .8, 14, False], [-37, -14.2, 15, 2500, .3, .8, .8, 14, False]]
    return [[round(v, 3) if isinstance(v, float) else v for v in row] for row in out]


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"


def export():
    reset()
    folder = os.path.join(ART, "FBX")
    for f in os.listdir(folder) if os.path.isdir(folder) else ():
        if f.startswith("SM_") and not f.split("_")[1].isupper():  # people.py owns SM_MICAH_stand and friends
            os.remove(os.path.join(folder, f))
    kit = everything()
    counts = {n: fbx(ob, n) for n, ob in kit.items()}
    items = layout()
    data = {"units": "metres, Blender axes (Z up, right-handed)", "axis_check": [[1, 1, 0], [3, 6, 4]], "meshes": items,
            "lights": lights(items), "traffic": traffic(), "crowd": crowd(), "triangles": counts,
            "rooms": [{"id": k, "box": v["box"], "leak": v["leak"]} for k, v in W.ROOMS.items()], "hide_spots": W.HIDE_SPOTS,
            "materials": {k: {"color": v[0], "roughness": v[1], "metallic": v[2], "emissive": v[3] or [0, 0, 0], "emissive_strength": v[4],
                              "texture": v[5] or "", "metres": v[6], "puddles": k == "MI_Asphalt"} for k, v in MATERIALS.items()}}
    with open(os.path.join(ART, "layout.json"), "w") as f:
        json.dump(data, f, indent=1)
    print("EXPORTED", counts, "placed triangles:", sum(counts[m[0]] for m in items))


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if "export" in args:
        export()
