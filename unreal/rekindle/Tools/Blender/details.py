"""The parts that make the city read as a real place up close: windows with rooms behind them, shopfronts,
cornices, rooftops, fire escapes and street furniture. No real brands or logos; every sign is a plain word.

All in metres. Wall parts take put(u, out, z) -> (x, y, z): u runs along the wall, out away from it.
"""
import math
import random

from mathutils import Vector

from kit import Build

SHOP_NAMES = ("CORNER DELI", "BOOKS + RECORDS", "LAUNDROMAT", "SHOE REPAIR", "FLOWERS", "HARDWARE", "BARBER", "BAKERY", "TAILOR", "LAMPS + RADIOS", "PHARMACY", "NOODLES")


class Wall:
    """One face of a building. Boxes and strips given as (along, out, up)."""

    def __init__(self, b, glass, along, at, out, flip=False):
        self.b, self.g, self.along, self.at, self.out, self.flip = b, glass, along, at, out, -1 if flip else 1

    def p(self, u, o, z):
        u *= self.flip
        return (u, self.at + self.out * o, z) if self.along == "x" else (self.at + self.out * o, u, z)

    def box(self, u0, u1, o0, o1, z0, z1, m, glass=False, r=0):
        a, c = self.p(u0, o0, z0), self.p(u1, o1, z1)
        lim = [v for k in range(3) for v in sorted((a[k], c[k]))]
        if r:
            self.b.rbox(*lim, m, r, 2)
        else:
            (self.g if glass else self.b).box(*lim, m)

    def quad(self, pts, m):
        f = self.b.bm.faces.new([self.b.bm.verts.new(self.p(*q)) for q in pts])
        f.material_index = self.b.slot(m)
        return f

    def sheet(self, rows, m, smooth=True):
        """A grid of points as one surface: curtains, awnings."""
        v = [[self.b.bm.verts.new(self.p(*q)) for q in row] for row in rows]
        i = self.b.slot(m)
        for a, c in zip(v, v[1:]):
            for k in range(len(a) - 1):
                f = self.b.bm.faces.new((a[k], a[k + 1], c[k + 1], c[k]))
                f.material_index, f.smooth = i, smooth

    def prism(self, outline, u0, u1, m):
        """outline: (out, z)."""
        self.b.loft([[self.p(u, o, z) for o, z in outline] for u in (u0, u1)], m, False)

    def tube(self, a, c, r, m, sides=8):
        self.b.tube(self.p(*a), self.p(*c), r, m, sides)


def room(w, rnd, u0, u1, z0, z1, back, lit, deep=2.4, wide=.5):
    """What you see through a window: a real little room. Walls, floor, ceiling and somebody's things.
    back: how far behind the wall face the room starts."""
    r = rnd.random()
    kind = "Warm" if r < lit * .72 else "Cool" if r < lit else None
    far, near = ("MI_Room" + kind, "MI_Room" + kind + "Dim") if kind else ("MI_RoomDark", "MI_RoomDark")
    a, c, lo, hi, o0, o1 = u0 - wide, u1 + wide, z0 - .55, z1 + .22, -back, -back - deep
    w.quad(((a, o1, lo), (c, o1, lo), (c, o1, hi), (a, o1, hi)), far)
    w.quad(((a, o0, lo), (a, o1, lo), (a, o1, hi), (a, o0, hi)), near)
    w.quad(((c, o1, lo), (c, o0, lo), (c, o0, hi), (c, o1, hi)), near)
    w.quad(((a, o0, hi), (a, o1, hi), (c, o1, hi), (c, o0, hi)), near)
    w.quad(((a, o1, lo), (a, o0, lo), (c, o0, lo), (c, o1, lo)), "MI_WoodDark")
    m, d = (u0 + u1) / 2, o1
    for k in range(rnd.randint(1, 2)):                                          # pictures
        u, z, s = m + rnd.uniform(-.6, .6), rnd.uniform(z0 + .9, z1 - .2), rnd.uniform(.16, .30)
        w.box(u - s, u + s, d, d + .03, z - s * .7, z + s * .7, "MI_WoodDark")
        w.box(u - s + .04, u + s - .04, d + .03, d + .034, z - s * .7 + .04, z + s * .7 - .04, rnd.choice(("MI_Linen", "MI_CarBlue", "MI_AwningRed", "MI_KnitMustard")))
    thing = rnd.random()
    if thing < .34:                                                             # bookcase
        u = m + rnd.choice((-1, 1)) * .45
        w.box(u - .42, u + .42, d, d + .30, lo, lo + 1.9, "MI_WoodDark")
        for s in range(4):
            q = u - .38
            while q < u + .33:
                t = rnd.uniform(.04, .10)
                w.box(q, q + t * .9, d + .30, d + .31, lo + .25 + s * .42, lo + .25 + s * .42 + rnd.uniform(.22, .34), rnd.choice(("MI_AwningRed", "MI_Linen", "MI_CarBlue", "MI_AwningGreen", "MI_KnitMustard")))
                q += t
    elif thing < .62:                                                           # sofa and standard lamp
        w.box(m - .8, m + .55, d + .1, d + .85, lo, lo + .45, "MI_Upholstery", r=.07)
        w.box(m - .8, m + .55, d + .1, d + .32, lo + .4, lo + .95, "MI_Upholstery", r=.07)
        w.tube((m + .75, d + .3, lo), (m + .75, d + .3, lo + 1.35), .02, "MI_Brass", 6)
        w.b.tube(w.p(m + .75, d + .3, lo + 1.35), w.p(m + .75, d + .3, lo + 1.62), .19, "MI_Bulb" if kind else "MI_Linen", 14, .12)
    elif thing < .82:                                                           # table, pendant
        w.box(m - .5, m + .5, d + .9, d + 1.6, lo + .72, lo + .76, "MI_WoodDark")
        for x in (-.44, .44):
            w.box(m + x - .03, m + x + .03, d + 1.2, d + 1.26, lo, lo + .72, "MI_WoodDark")
        w.tube((m, d + 1.25, hi), (m, d + 1.25, hi - .5), .008, "MI_Rubber", 5)
        w.b.tube(w.p(m, d + 1.25, hi - .72), w.p(m, d + 1.25, hi - .5), .20, "MI_Bulb" if kind else "MI_Linen", 14, .05)
    else:                                                                       # plant on the sill
        w.b.tube(w.p(m + .2, o0 - .16, z0), w.p(m + .2, o0 - .16, z0 + .16), .07, "MI_Brick", 12, .09)
        for k in range(16):
            an, h = rnd.uniform(0, 6.3), rnd.uniform(.15, .42)
            q = (m + .2 + math.cos(an) * h * .5, o0 - .16 + math.sin(an) * .1, z0 + .14 + h)
            f = w.b.bm.faces.new([w.b.bm.verts.new(w.p(*v)) for v in ((m + .2, o0 - .16, z0 + .14), (q[0] - .03, q[1], (q[2] + z0 + .14) / 2 + .05), q, (q[0] + .035, q[1], (q[2] + z0 + .14) / 2 + .03))])
            f.material_index = w.b.slot("MI_Foliage")
    cover = rnd.random()
    if cover < .42:                                                             # curtains with real folds
        full = rnd.uniform(.18, .46)
        cloth = rnd.choice(("MI_Linen", "MI_Linen", "MI_White", "MI_AwningGreen", "MI_KnitRust"))
        for s in (-1, 1):
            e = u0 if s < 0 else u1
            w.sheet([[(e - s * (u1 - u0) * full * t, o0 - .10 - .035 * math.sin(t * 24 + z) - .01, z) for t in (k / 14 for k in range(15))] for z in (z0 - .02, (z0 + z1) / 2, z1 + .04)], cloth)
    elif cover < .72:                                                           # blinds, some half way up
        low = z1 - (z1 - z0) * rnd.choice((.3, .5, .5, .85, 1))
        for k in range(int((z1 - low) / .085)):
            z = z1 - k * .085
            w.quad(((u0, o0 - .07, z), (u1, o0 - .07, z), (u1, o0 - .115, z - .032), (u0, o0 - .115, z - .032)), "MI_Linen")
        w.box(u0, u1, o0 - .11, o0 - .07, low - .03, low, "MI_Linen")
    elif cover < .86:                                                           # a roller shade
        low = z1 - (z1 - z0) * rnd.uniform(.2, .6)
        w.quad(((u0, o0 - .08, low), (u1, o0 - .08, low), (u1, o0 - .08, z1), (u0, o0 - .08, z1)), "MI_Linen")
        w.box(u0, u1, o0 - .09, o0 - .07, low - .02, low, "MI_WoodDark")


def sash(w, u0, u1, z0, z1, style, stone, depth=.22, frame="MI_White"):
    """The window itself: brick reveal is already there; this is frame, two sliding sashes, glass, sill and head."""
    m, f = (z0 + z1) / 2, .055
    for a, c, lo, hi in ((u0, u0 + f, z0, z1), (u1 - f, u1, z0, z1), (u0 + f, u1 - f, z1 - f, z1), (u0 + f, u1 - f, z0, z0 + f)):
        w.box(a, c, -depth - .10, -depth + .035, lo, hi, frame)
    for lo, hi, o in ((m - .02, z1 - f, -depth), (z0 + f, m + .02, -depth - .045)):  # top sash outside, bottom sash behind it
        a, c = u0 + f, u1 - f
        for q in ((a, a + .045, lo, hi), (c - .045, c, lo, hi), (a + .045, c - .045, hi - .04, hi), (a + .045, c - .045, lo, lo + .05)):
            w.box(q[0], q[1], o - .038, o, q[2], q[3], frame)
        if style % 3 == 0:
            w.box((a + c) / 2 - .012, (a + c) / 2 + .012, o - .03, o - .008, lo, hi, frame)
        if style % 3 == 1 and o == -depth:
            for t in (1 / 3, 2 / 3):
                w.box(a + (c - a) * t - .011, a + (c - a) * t + .011, o - .03, o - .008, lo, hi, frame)
        w.box(a + .04, c - .04, o - .022, o - .018, lo + .03, hi - .03, "MI_GlassClear", True)
    w.prism([(-depth - .02, z0 - .02), (.10, z0 - .05), (.12, z0 - .06), (.12, z0 - .13), (.09, z0 - .14), (.09, z0 - .16), (-depth - .02, z0 - .16)], u0 - .13, u1 + .13, stone)
    if style % 2:                                                               # a head with a small moulded cap
        w.box(u0 - .12, u1 + .12, -.02, .045, z1, z1 + .20, stone)
        w.prism([(0, z1 + .20), (.05, z1 + .20), (.07, z1 + .23), (.12, z1 + .25), (.12, z1 + .29), (0, z1 + .31)], u0 - .18, u1 + .18, stone)
    else:                                                                       # splayed lintel and keystone
        c = (u0 + u1) / 2
        w.b.loft([[w.p(u, o, z) for u, z in ((u0 - .06, z1), (u1 + .06, z1), (u1 + .16, z1 + .24), (u0 - .16, z1 + .24))] for o in (-.05, .025)], stone, False)
        w.b.loft([[w.p(c + u, o, z) for u, z in ((-.07, z1 - .02), (.07, z1 - .02), (.11, z1 + .29), (-.11, z1 + .29))] for o in (-.05, .06)], stone, False)


def aircon(w, c, z, rnd):
    w.box(c - .33, c + .33, -.30, .30, z, z + .40, "MI_White", r=.02)
    for k in range(9):
        w.box(c - .28, c + .28, .30, .305, z + .05 + k * .034, z + .066 + k * .034, "MI_PlasticDark")
    for s in (-1, 1):
        w.tube((c + s * .28, .24, z), (c + s * .28, .01, z - .25), .010, "MI_Metal", 6)


def cornice(b, x0, x1, y0, y1, z, mat="MI_Trim", big=1.0):
    """The projecting top of an old building. z: underside of the frieze."""
    k = big
    b.moulding(x0, x1, y0, y1, [(0, z), (.05 * k, z), (.07 * k, z + .05), (.05 * k, z + .09), (.05 * k, z + .50), (.10 * k, z + .54), (.10 * k, z + .60),
                                (.46 * k, z + .64), (.50 * k, z + .66), (.50 * k, z + .74), (.55 * k, z + .79), (.63 * k, z + .86), (.66 * k, z + .93), (.66 * k, z + .97), (0, z + 1.02)], mat)
    for along, u0, u1, at, out in (("x", x0, x1, y0, -1), ("x", x0, x1, y1, 1), ("y", y0, y1, x0, -1), ("y", y0, y1, x1, 1)):
        w, n = Wall(b, None, along, at, out), max(2, round((u1 - u0) / 1.05))
        for q in range(n + 1):                                                  # scrolled brackets
            u = u0 + .10 + (u1 - u0 - .20) * q / n
            w.prism([(.04 * k, z + .10), (.10 * k, z + .11), (.14 * k, z + .18), (.12 * k, z + .26), (.16 * k, z + .36), (.28 * k, z + .44), (.42 * k, z + .48), (.45 * k, z + .54), (.44 * k, z + .64), (.04 * k, z + .64)], u - .07, u + .07, mat)
        d = int((u1 - u0) / .22)
        for q in range(d):                                                      # dentils
            u = u0 + (u1 - u0) * (q + .5) / d
            w.box(u - .055, u + .055, .04 * k, .16 * k, z + .535, z + .625, mat)


def parapet(b, x0, x1, y0, y1, z, h, wall, stone="MI_Trim", t=.30):
    """Wall round the roof with a sloping coping, corners properly joined."""
    b.moulding(x0, x1, y0, y1, [(0, z), (0, z + h), (.06, z + h), (.06, z + h + .06), (-.12, z + h + .12), (-t - .06, z + h + .06), (-t - .06, z + h), (-t, z + h), (-t, z)], wall)
    for f in b.bm.faces[-32:]:
        if min(v.co.z for v in f.verts) > z + h - .001:
            f.material_index = b.slot(stone)


def water_tank(b, x, y, z, r=1.65, h=3.3, legs=3.0):
    """Cedar staves, steel hoops, a cone roof with a hatch, braced legs, pipes and a ladder."""
    for k in range(6):
        a, n = math.pi * k / 3, math.pi * (k + 1) / 3
        p, q = Vector((x + math.cos(a) * r * .82, y + math.sin(a) * r * .82, z)), Vector((x + math.cos(n) * r * .82, y + math.sin(n) * r * .82, z))
        up = Vector((0, 0, legs))
        b.tube(p, p + up, .06, "MI_Metal", 10)
        b.lathe(p, [(.16, 0), (.16, .03), (.08, .05)], "MI_Metal", 12)
        b.tube(p + up * .06, q + up * .94, .014, "MI_Metal", 6)
        b.tube(q + up * .06, p + up * .94, .014, "MI_Metal", 6)
        b.tube(p + up * .5, q + up * .5, .028, "MI_Metal", 6)
        b.tube(p + up, q + up, .055, "MI_Metal", 8)
    for k in range(7):
        t = -r * .92 + k * r * .92 / 3
        half = math.sqrt(max(.02, r * r - t * t))
        b.box(x - half, x + half, y + t - .06, y + t + .06, z + legs + .02, z + legs + .18, "MI_WoodDark")
    base = z + legs + .18
    b.lathe((x, y, base), [(0, 0), (r, 0), (r, 0), (r * .965, h), (r * .965, h), (0, h)], "MI_WoodFloor", 88, wobble=lambda k, q: 1 - .012 * (k % 2))
    for k in range(11):                                                         # hoops sit closer together lower down
        q = h * (.03 + .94 * (k / 10) ** 1.35)
        rr = r * (1 - .035 * q / h) + .006
        b.lathe((x, y, base + q), [(rr, -.012), (rr + .016, -.010), (rr + .016, .010), (rr, .012)], "MI_Metal", 48)
        a = .6 + k * .5
        b.rbox(x + math.cos(a) * (rr + .02) - .03, x + math.cos(a) * (rr + .02) + .03, y + math.sin(a) * (rr + .02) - .03, y + math.sin(a) * (rr + .02) + .03, base + q - .03, base + q + .03, "MI_Metal", .008)
    b.lathe((x, y, base + h), [(r * 1.07, -.05), (r * 1.09, -.02), (r * 1.07, .02), (.14, r * .62), (.14, r * .70), (.06, r * .74), (0, r * .74)], "MI_CoatOlive", 24, smooth=False)
    b.tube((x, y, z), (x, y, base), .09, "MI_Steel", 12)
    b.pipe([(x + r + .10, y + .2, z), (x + r + .10, y + .2, base + h * .9), (x + r - .1, y + .2, base + h + .05)], .035, "MI_Steel", 8)
    for s in (-.2, .2):
        b.tube((x + s, y - r - .16, z), (x + s, y - r - .08, base + h + .1), .018, "MI_Metal", 8)
    for k in range(int((legs + h) / .3)):
        b.tube((x - .2, y - r - .15, z + .3 + k * .3), (x + .2, y - r - .15, z + .3 + k * .3), .012, "MI_Metal", 6)


def fan(b, x, y, z, r):
    b.lathe((x, y, z), [(r + .05, 0), (r + .05, .10), (r, .12), (r, .02)], "MI_Steel", 32)
    b.lathe((x, y, z + .015), [(r, 0), (0, 0)], "MI_Rubber", 32)
    for k in range(5):
        a = 2 * math.pi * k / 5
        b.loft([[(x + math.cos(a + o) * q, y + math.sin(a + o) * q, z + .05 + dz) for o, dz in ((-.28, 0), (.28, .035), (.28, .043), (-.28, .008))] for q in (.10, r * .94)], "MI_PlasticDark")
    b.lathe((x, y, z + .03), [(.10, 0), (.10, .05), (.05, .07), (0, .07)], "MI_Metal", 16)
    for k in range(5):
        q = r * (k + 1) / 5
        b.lathe((x, y, z + .13), [(q, -.004), (q + .008, 0), (q, .004)], "MI_Metal", 28)
    for k in range(3):
        a = math.pi * k / 3
        b.tube((x - math.cos(a) * r, y - math.sin(a) * r, z + .125), (x + math.cos(a) * r, y + math.sin(a) * r, z + .125), .007, "MI_Metal", 6)


def hvac(b, x, y, z, L=2.4, D=1.4, H=1.3):
    """A packaged rooftop unit on a kerb: panels, louvres, two fans, a duct going down through the roof."""
    b.box(x - L / 2 + .1, x + L / 2 - .1, y - D / 2 + .1, y + D / 2 - .1, z, z + .18, "MI_Metal")
    b.rbox(x - L / 2, x + L / 2, y - D / 2, y + D / 2, z + .18, z + H, "MI_Steel", .025, 2)
    for s in (-1, 1):
        for k in range(3):
            u = x - L / 2 + L * (k + .5) / 3
            b.rbox(u - L / 6 + .03, u + L / 6 - .03, *sorted((y + s * D / 2, y + s * (D / 2 + .012))), z + .25, z + H - .08, "MI_Steel", .008)
            if k != 1:
                for q in range(int((H - .5) / .075)):
                    zz = z + .36 + q * .075
                    b.loft([[(e, y + s * (D / 2 + o), zz + dz) for o, dz in ((.010, .05), (.045, .008), (.045, 0), (.010, .042))] for e in (u - L / 6 + .09, u + L / 6 - .09)], "MI_Metal", False)
            else:
                b.rbox(u + .16, u + .19, *sorted((y + s * (D / 2 + .012), y + s * (D / 2 + .04))), z + .65, z + .80, "MI_Rubber", .008)
    for k in (-1, 1):
        fan(b, x + k * L * .25, y, z + H, min(L * .20, D * .38))
    b.rbox(x + L / 2, x + L / 2 + .75, y - .32, y + .32, z + .45, z + 1.0, "MI_Steel", .02)
    b.rbox(x + L / 2 + .25, x + L / 2 + .77, y - .33, y + .33, z, z + .98, "MI_Steel", .02)
    for q in (.2, .5):
        b.box(x + L / 2 + q, x + L / 2 + q + .02, y - .345, y + .345, z + .42, z + 1.02, "MI_Metal")
    b.pipe([(x - L / 2 - .02, y + .3, z + .35), (x - L / 2 - .22, y + .3, z + .35), (x - L / 2 - .25, y + .3, z + .30), (x - L / 2 - .25, y + .3, z)], .03, "MI_Brass", 8)


def rooftop(b, x0, x1, y0, y1, z, rnd, tank=True):
    """Everything that collects on a flat New York roof."""
    w, d = x1 - x0, y1 - y0
    b.box(x0, x1, y0, y1, z - .3, z, "MI_Asphalt")
    for k in range(1, int(d / 1.1)):                                            # felt laps
        b.box(x0, x1, y0 + k * 1.1, y0 + k * 1.1 + .05, z, z + .008, "MI_Rubber")
    cx, cy = x0 + w * .70, y0 + d * .62
    if tank:
        water_tank(b, cx, cy, z, min(1.65, w * .17))
    # Stair house: brick box, sloping roof, steel door and its lamp
    sx, sy = x0 + w * .24, y0 + d * .74
    b.box(sx - 1.4, sx + 1.4, sy - 1.6, sy + 1.6, z, z + 2.5, "MI_BrickTan")
    b.loft([[(e, sy + o, z + h) for o, h in ((-1.75, 2.62), (-1.75, 2.72), (1.75, 2.58), (1.75, 2.48))] for e in (sx - 1.55, sx + 1.55)], "MI_Metal", False)
    b.rbox(sx - .50, sx + .50, sy - 1.65, sy - 1.6, z, z + 2.12, "MI_Metal", .01)
    b.rbox(sx - .43, sx + .43, sy - 1.68, sy - 1.64, z + .04, z + 2.06, "MI_PaintGreen", .01)
    b.tube((sx + .33, sy - 1.70, z + 1.0), (sx + .33, sy - 1.75, z + 1.0), .035, "MI_Chrome", 12)
    b.lathe((sx, sy - 1.72, z + 2.30), [(.05, .06), (.13, 0), (.12, -.015), (0, -.02)], "MI_Bulb", 16)
    if d > 9:
        hvac(b, x0 + w * .30, y0 + d * .30, z, min(2.4, w * .28))
    if w > 14:
        hvac(b, x0 + w * .62, y0 + d * .24, z, 2.0, 1.2, 1.1)
    for k in range(4):                                                          # vents: pipes and turning cowls
        x, y = x0 + w * rnd.uniform(.12, .88), y0 + d * rnd.uniform(.42, .52)
        if k % 2:
            b.lathe((x, y, z), [(.07, 0), (.07, .75), (.075, .77), (.06, .77), (.06, .5)], "MI_Metal", 14)
        else:
            b.lathe((x, y, z), [(.17, 0), (.13, .06), (.13, .42), (.24, .46), (.27, .60), (.20, .72), (0, .76)], "MI_Steel", 24, wobble=lambda q, h: 1 + (.06 if q % 2 and h > .45 else 0))
    # Skylight, an aerial, cables, and two chairs somebody carried up
    x, y = x0 + w * .50, y0 + d * .80
    b.box(x - .7, x + .7, y - .5, y + .5, z, z + .35, "MI_Metal")
    b.loft([[(e, y + o, z + h) for o, h in ((-.52, .35), (0, .72), (.52, .35))] for e in (x - .72, x + .72)], "MI_WindowCool", False)
    ax, ay = x0 + w * .42, y0 + d * .90
    b.tube((ax, ay, z), (ax, ay, z + 3.4), .02, "MI_Steel", 8)
    for k in range(7):
        b.tube((ax - .55 + k * .05, ay - .5 + k * .16, z + 3.2), (ax + .55 - k * .05, ay - .5 + k * .16, z + 3.2), .006, "MI_Steel", 5)
    b.tube((ax, ay - .55, z + 3.2), (ax, ay + .55, z + 3.2), .010, "MI_Steel", 6)
    b.pipe([(ax, ay, z + .02), (ax + .8, ay - 1.0, z + .03), (sx + 1.4, sy - .6, z + .03), (sx + 1.41, sy - .6, z + 1.2)], .010, "MI_Rubber", 6)
    for q in (0, 1):
        px, py = x0 + w * .44 + q * .9, y0 + d * .10 + .9
        for s in (-.24, .24):
            b.pipe([(px + s, py - .25, z), (px + s, py + .20, z + .42), (px + s, py + .30, z + .85)], .010, "MI_Chrome", 6)
            b.pipe([(px + s, py + .28, z), (px + s, py - .20, z + .42)], .010, "MI_Chrome", 6)
        for k in range(6):
            b.box(px - .24, px + .24, py - .20 + k * .07, py - .155 + k * .07, z + .42, z + .426, "MI_AwningGreen")
            b.box(px - .24, px + .24, py + .21 + k * .014, py + .216 + k * .014, z + .47 + k * .064, z + .515 + k * .064, "MI_AwningGreen")


def fire_escape(w, u0, u1, zs, gap):
    """Balconies of flat bars on brackets, railings, slanting stairs, and the drop ladder. zs: floor heights."""
    o0, o1, h = .14, 1.20, zs[1] - zs[0] if len(zs) > 1 else 3.5
    for n, z in enumerate(zs):
        for k in range(18):
            o = o0 + (o1 - o0) * k / 17
            w.box(u0, u1, o - .012, o + .012, z, z + .03, "MI_Metal")
        for o in (o0, o1):
            w.box(u0, u1, o - .02, o + .02, z - .04, z + .035, "MI_Metal")
        for q in range(4):
            u = u0 + (u1 - u0) * q / 3
            w.tube((u, 0, z - .02), (u, o1, z - .02), .022, "MI_Metal", 6)
            w.b.pipe([w.p(u, 0, z - .75), w.p(u, .35, z - .42), w.p(u, .75, z - .16), w.p(u, o1, z - .03)], .018, "MI_Metal", 6)
        for zz in (.52, 1.02):
            w.b.pipe([w.p(u0, 0, z + zz), w.p(u0, o1, z + zz), w.p(u1, o1, z + zz), w.p(u1, 0, z + zz)], .016, "MI_Metal", 6)
        m = round((u1 - u0) / .13)
        for k in range(m + 1):
            u = u0 + (u1 - u0) * k / m
            w.tube((u, o1, z), (u, o1, z + 1.02), .007, "MI_Metal", 5)
        for k in range(1, 8):
            for u in (u0, u1):
                w.tube((u, o1 * k / 8, z), (u, o1 * k / 8, z + 1.02), .007, "MI_Metal", 5)
        if n < len(zs) - 1:
            s = 1 if n % 2 else -1
            mid, run = (u0 + u1) / 2, min(1.35, (u1 - u0) * .34)
            for o in (.42, .98):
                w.tube((mid - s * run, o, z), (mid + s * run, o, z + h), .024, "MI_Metal", 6)
                w.tube((mid - s * run, o, z + .85), (mid + s * run, o, z + h + .85), .013, "MI_Metal", 6)
            for k in range(1, 15):
                u = mid - s * run + 2 * s * run * k / 15
                w.box(u - .10, u + .10, .42, .98, z + h * k / 15, z + h * k / 15 + .018, "MI_Metal")
    z, u = zs[0], u0 + .45
    for s in (-.2, .2):
        w.tube((u + s, o1 + .05, z - 1.9), (u + s, o1 + .05, z + 1.0), .016, "MI_Metal", 6)
    for k in range(9):
        w.tube((u - .2, o1 + .05, z - 1.75 + k * .3), (u + .2, o1 + .05, z - 1.75 + k * .3), .010, "MI_Metal", 6)


def shopfront(w, u0, u1, h, cloth, sign, name, rnd, wall="MI_PaintGreen", ceil=3.2):
    """One shop: recessed door, big panes, a lit room with counter and shelves, a sign board and an awning."""
    b, back, door = w.b, .38, u0 + .15 if rnd.random() < .5 else u1 - 1.25
    top, bulk = 2.72, .52
    a, c = u0 - .02, u1 + .02
    far, near = -4.2, -.34
    w.quad(((a, far, 0), (c, far, 0), (c, far, ceil), (a, far, ceil)), "MI_RoomWarm")
    w.quad(((a, near, 0), (a, far, 0), (a, far, ceil), (a, near, ceil)), "MI_RoomWarmDim")
    w.quad(((c, far, 0), (c, near, 0), (c, near, ceil), (c, far, ceil)), "MI_RoomWarmDim")
    w.quad(((a, near, ceil), (a, far, ceil), (c, far, ceil), (c, near, ceil)), "MI_RoomWarmDim")
    w.quad(((a, far, .02), (a, 0, .02), (c, 0, .02), (c, far, .02)), "MI_Trim")
    # Bulkhead with sunk panels, glass, bars, transom
    spans = [(u0, door - .04), (door + 1.14, u1)]
    for s0, s1 in spans:
        if s1 - s0 < .3:
            continue
        w.box(s0, s1, -back + .02, -.05, 0, bulk, wall)
        n = max(1, round((s1 - s0) / .8))
        for k in range(n):
            p, q = s0 + (s1 - s0) * k / n + .06, s0 + (s1 - s0) * (k + 1) / n - .06
            for e in ((p, q, .10, .13), (p, q, bulk - .13, bulk - .10), (p, p + .03, .10, bulk - .10), (q - .03, q, .10, bulk - .10)):
                w.box(e[0], e[1], -.05, -.025, e[2], e[3], wall)
        w.prism([(-back, bulk), (.0, bulk), (.02, bulk + .02), (.02, bulk + .05), (-back, bulk + .07)], s0, s1, wall)
        m = max(1, round((s1 - s0) / 1.5))
        for k in range(m + 1):
            u = min(max(s0 + (s1 - s0) * k / m, s0 + .03), s1 - .03)
            w.box(u - .03, u + .03, -.20, -.10, bulk + .05, h - .55, wall, r=.01)
        w.box(s0, s1, -.20, -.10, top, top + .06, wall)
        w.box(s0, s1, -.155, -.145, bulk + .05, h - .55, "MI_GlassClear", True)
        for k in range(int((s1 - s0) / .30)):                                   # goods in the window, never two rows alike
            u, tall, m_ = s0 + .18 + k * .30, rnd.uniform(.12, .42), rnd.choice(("MI_AwningRed", "MI_Linen", "MI_CarBlue", "MI_KnitMustard", "MI_PaintGreen", "MI_Bread", "MI_White"))
            o = -rnd.uniform(.45, .75)
            if rnd.random() < .5:
                b.lathe(w.p(u, o, bulk + .07), [(.06, 0), (.085, .02), (.085, tall * .7), (.04, tall * .85), (.04, tall), (0, tall)], m_, 14)
            else:
                w.box(u - .09, u + .09, o - .08, o + .08, bulk + .07, bulk + .07 + tall, m_, r=.012)
        w.box(s0, s1, -.95, -.32, bulk, bulk + .07, "MI_WoodFloor")
    # Door, set back in its own little porch
    d0, d1 = door, door + 1.10
    for p, q, lo, hi in ((d0, d0 + .07, 0, 2.3), (d1 - .07, d1, 0, 2.3), (d0, d1, 2.3, 2.38)):
        w.box(p, q, -.66, -.10, lo, hi, wall)
    for p, q, lo, hi in ((d0 + .07, d0 + .19, .03, 2.28), (d1 - .19, d1 - .07, .03, 2.28), (d0 + .19, d1 - .19, .03, .32), (d0 + .19, d1 - .19, 2.14, 2.28), (d0 + .19, d1 - .19, .92, 1.0)):
        w.box(p, q, -.66, -.61, lo, hi, wall)
    w.box(d0 + .19, d1 - .19, -.64, -.632, .32, 2.14, "MI_GlassClear", True)
    b.pipe([w.p(d1 - .13, -.61, .88), w.p(d1 - .13, -.55, .90), w.p(d1 - .13, -.55, 1.22), w.p(d1 - .13, -.61, 1.24)], .012, "MI_Brass", 8)
    w.box(d0 + .28, d0 + .62, -.628, -.622, 1.42, 1.62, "MI_White")
    w.box(d0 + .1, d1 - .1, -.58, -.12, .02, .035, "MI_Rubber")
    w.box(d0 + .07, d1 - .07, -.155, -.145, 2.38, h - .55, "MI_GlassClear", True)
    # Inside: counter, shelves, stock, hanging lamps
    cu = (u0 + u1) / 2
    w.box(cu - 1.0, cu + 1.1, -3.1, -2.5, 0, 1.0, "MI_WoodDark", r=.02)
    w.box(cu - 1.08, cu + 1.18, -3.16, -2.44, 1.0, 1.05, "MI_Trim", r=.01)
    for s in range(4):
        z = .55 + s * .6
        w.box(u0 + .3, u1 - .3, -4.15, -3.85, z, z + .035, "MI_WoodDark")
        u = u0 + .36
        while u < u1 - .45:
            t = rnd.uniform(.07, .20)
            w.box(u, u + t * .9, -4.10, -3.90, z + .035, z + .035 + rnd.uniform(.14, .42), rnd.choice(("MI_AwningRed", "MI_Linen", "MI_CarBlue", "MI_KnitMustard", "MI_PaintGreen", "MI_White", "MI_Bread")))
            u += t + rnd.uniform(0, .05)
    for k in range(max(2, round((u1 - u0) / 1.6))):
        u = u0 + .8 + k * 1.6
        if u < u1 - .3:
            w.tube((u, -1.7, ceil), (u, -1.7, 2.62), .006, "MI_Rubber", 5)
            b.lathe(w.p(u, -1.7, 2.42), [(.15, 0), (.13, .06), (.05, .16), (.03, .22), (0, .22)], "MI_PaintBlack", 18)
            b.lathe(w.p(u, -1.7, 2.42), [(.10, .02), (.10, .0), (.06, -.05), (0, -.06)], "MI_Bulb", 14)
    # Sign board: moulded frame and raised letters, a row of small lamps over it
    w.box(u0, u1, -.36, .02, h - .55, h - .02, wall)
    for e in ((u0, u1, h - .55, h - .50), (u0, u1, h - .07, h - .02), (u0, u0 + .05, h - .55, h - .02), (u1 - .05, u1, h - .55, h - .02)):
        w.box(e[0], e[1], .02, .055, e[2], e[3], "MI_Brass")
    way = {"x": (0, w.out), "y": (w.out, 0)}[w.along]
    b.text(name, w.p(cu, .02, h - .285), .30, .03, sign, way, (u1 - u0) * .82)
    for q in range(3):
        u = u0 + (u1 - u0) * (q + .5) / 3
        b.pipe([w.p(u, .02, h + .02), w.p(u, .20, h + .12), w.p(u, .38, h + .08), w.p(u, .42, h - .02)], .010, "MI_PaintBlack", 6)
        b.lathe(w.p(u, .42, h - .10), [(.09, 0), (.06, .06), (.02, .10), (0, .10)], "MI_PaintBlack", 16)
        b.lathe(w.p(u, .42, h - .10), [(.05, .02), (.05, 0), (0, -.02)], "MI_Bulb", 12)
    # Awning: striped cloth sagging between ribs, scalloped edge, iron frame
    if cloth:
        n, z0, z1, out = 6 * max(2, round((u1 - u0) / 1.1)), h - .62, 2.42, 1.35
        us = [u0 + .02 + (u1 - u0 - .04) * k / n for k in range(n + 1)]
        for k in range(n):
            m_ = cloth if (k // 2) % 2 else "MI_Linen"
            rows = [[(u, .03 + (out - .03) * t, z0 + (z1 - z0) * t - .05 * math.sin(math.pi * t) * (.6 + .4 * math.sin(k * 1.05))) for u in us[k:k + 2]] for t in (0, .25, .5, .75, 1)]
            w.sheet(rows, m_)
            mid = (us[k] + us[k + 1]) / 2
            w.sheet([[(us[k], out, z1), (mid, out, z1), (us[k + 1], out, z1)], [(us[k], out + .01, z1 - .17), (mid, out + .02, z1 - .24), (us[k + 1], out + .01, z1 - .17)]], m_)
        for u in (us[0], us[-1]):
            b.pipe([w.p(u, .02, z1), w.p(u, out, z1), w.p(u, .03, z0)], .013, "MI_Metal", 6)
        w.tube((us[0], out, z1), (us[-1], out, z1), .013, "MI_Metal", 6)


def entrance(w, c, h, stone, number):
    """The way into a block of flats: steps, stone surround with a hood, double doors with glass, lamps."""
    b = w.b
    for k in range(2):
        w.box(c - 1.5 + k * .15, c + 1.5 - k * .15, 0, .62 - k * .30, k * .14, (k + 1) * .14, stone)
    for s in (-1, 1):
        w.box(*sorted((c + s * 1.02, c + s * 1.42)), -.30, .10, 0, 2.95, stone)
        w.box(*sorted((c + s * .98, c + s * 1.46)), -.05, .14, .28, .48, stone)
        w.box(*sorted((c + s * .98, c + s * 1.46)), -.05, .15, 2.80, 2.95, stone)
        w.prism([(.10, 2.55), (.16, 2.58), (.30, 2.86), (.42, 2.92), (.42, 2.97), (.10, 2.97)], *sorted((c + s * 1.10, c + s * 1.34)), stone)
        b.lathe(w.p(c + s * 1.70, .16, 1.98), [(.03, .22), (.09, .19), (.11, .16), (.10, .16), (.085, -.10), (.03, -.14), (0, -.16)], "MI_Bulb", 6, smooth=False)
        b.pipe([w.p(c + s * 1.70, 0, 2.26), w.p(c + s * 1.70, .12, 2.30), w.p(c + s * 1.70, .16, 2.20)], .012, "MI_PaintBlack", 6)
        p, q = sorted((c + s * .02, c + s * 1.02))                              # one leaf of the door
        for e in ((p, p + .11, .28, 2.62), (q - .11, q, .28, 2.62), (p, q, .28, .55), (p, q, 1.02, 1.12), (p, q, 2.50, 2.62)):
            w.box(e[0], e[1], -.26, -.20, e[2], e[3], "MI_WoodDark")
        w.box(p + .11, q - .11, -.245, -.225, .55, 1.02, "MI_WoodDark")
        w.box(p + .20, q - .20, -.225, -.205, .63, .94, "MI_WoodDark")
        w.box(p + .11, q - .11, -.235, -.228, 1.12, 2.50, "MI_GlassClear", True)
        b.pipe([w.p(c + s * .10, -.20, 1.14), w.p(c + s * .10, -.13, 1.16), w.p(c + s * .10, -.13, 1.52), w.p(c + s * .10, -.20, 1.54)], .013, "MI_Brass", 8)
    w.prism([(-.3, 2.95), (.42, 2.95), (.46, 3.0), (.50, 3.06), (.56, 3.10), (.56, 3.16), (-.3, 3.26)], c - 1.62, c + 1.62, stone)
    w.box(c - 1.02, c + 1.02, -.30, -.18, 2.62, 2.95, "MI_WoodDark")
    way = {"x": (0, w.out), "y": (w.out, 0)}[w.along]
    b.text(number, w.p(c, -.18, 2.78), .20, .012, "MI_Brass", way)
    for q in ((c - 1.02, -2.6, c + 1.02, -2.6),):                               # the lit hall behind
        w.quad(((c - 1.02, -2.6, .1), (c + 1.02, -2.6, .1), (c + 1.02, -2.6, 2.95), (c - 1.02, -2.6, 2.95)), "MI_RoomWarm")
        for s in (-1, 1):
            w.quad(((c + s * 1.02, -2.6, .1), (c + s * 1.02, -.3, .1), (c + s * 1.02, -.3, 2.95), (c + s * 1.02, -2.6, 2.95)), "MI_RoomWarmDim")
        w.quad(((c - 1.02, -2.6, .27), (c - 1.02, -.2, .27), (c + 1.02, -.2, .27), (c + 1.02, -2.6, .27)), "MI_Trim")
        w.quad(((c - 1.02, -2.6, 2.95), (c - 1.02, -.3, 2.95), (c + 1.02, -.3, 2.95), (c + 1.02, -2.6, 2.95)), "MI_RoomWarmDim")
    w.box(c - 1.75, c - 1.55, .0, .03, 1.15, 1.55, "MI_Brass")                  # bell panel
    for k in range(8):
        w.box(c - 1.72 + (k % 2) * .08, c - 1.66 + (k % 2) * .08, .03, .038, 1.20 + (k // 2) * .08, 1.25 + (k // 2) * .08, "MI_White")


def walkup(name, w, d, floors, wall, seed, bays, shops=(), escape=False, setback=False, tank=False, frame="MI_White"):
    """A whole building nobody enters, built to be looked at from the pavement and from the next roof.
    Returns the solid mesh and its see-through glass."""
    b, g, rnd = Build(name), Build(name + "_Glass"), random.Random(seed)
    stone, ground, fh, t = "MI_Trim" if wall != "MI_Limestone" else "MI_Limestone", 4.6, 3.5, .42
    top, hw, hd = ground + floors * fh, w / 2, d / 2

    def storeys(face, half, n, zs, front, face_wall):
        bay = 2 * half / n
        ww, wh = min(1.45, bay * .5), 2.05
        for f, z in enumerate(zs):
            style = seed + (1 if front and f in (0, len(zs) - 1) else 0)
            sill, head = z + .82, z + .82 + wh
            face.box(-half, half, -t, 0, z, sill, face_wall)
            face.box(-half, half, -t, 0, head, z + fh, face_wall)
            for k in range(n):
                c = -half + (k + .5) * bay
                a0, a1 = c - ww / 2, c + ww / 2
                corner = not front and abs(c) > half - 3.4                      # party-wall ends of the sides are blind
                if corner:
                    face.box(c - bay / 2, c + bay / 2, -t, 0, sill, head, face_wall)
                    continue
                face.box(c - bay / 2, a0, -t, 0, sill, head, face_wall)
                face.box(a1, c + bay / 2, -t, 0, sill, head, face_wall)
                sash(face, a0, a1, sill, head, style, stone, frame=frame)
                room(face, rnd, a0, a1, sill, head, t, .42, 2.4, min(.5, (bay - ww) / 2 - .03))
                if front and rnd.random() < .16:
                    aircon(face, c, sill + .06, rnd)
                elif front and rnd.random() < .10:                              # window box with geraniums
                    face.box(a0 + .1, a1 - .1, .13, .33, sill - .10, sill + .08, "MI_WoodDark", r=.01)
                    for q in range(26):
                        u, o, zz = rnd.uniform(a0 + .15, a1 - .15), rnd.uniform(.14, .34), sill + rnd.uniform(.08, .30)
                        m = "MI_PaintRed" if q % 3 == 0 else "MI_Foliage"
                        face.quad(((u - .04, o, zz), (u, o + .03, zz - .02), (u + .04, o, zz + .01), (u, o - .02, zz + .05)), m)
    zs = [ground + f * fh for f in range(floors)]
    F, B_, R, L_ = Wall(b, g, "x", -hd, -1), Wall(b, g, "x", hd, 1, True), Wall(b, g, "y", hw, 1), Wall(b, g, "y", -hw, -1, True)
    n = max(2, round(bays))
    storeys(F, hw, n, zs, True, wall)
    storeys(B_, hw, max(2, n - 1), zs, False, wall if floors > 7 else "MI_BrickTan")
    m = max(2, round((d - .84) / 2.9))
    for face in (R, L_):
        storeys(face, hd - t, m, zs, False, wall if floors > 7 else "MI_BrickTan")
        face.box(-hd + t, hd - t, -t, 0, 0, ground, wall)
    B_.box(-hw, hw, -t, 0, 0, ground, wall)
    # Belt courses, corner stones, cornice, parapet
    for z in [ground - .30] + ([ground + fh * (floors - 1) - .1] if floors > 5 else []) + ([ground + fh * 2 - .1] if floors > 8 else []):
        b.moulding(-hw, hw, -hd, hd, [(0, z), (.06, z), (.08, z + .05), (.14, z + .12), (.14, z + .20), (.05, z + .25), (0, z + .28)], stone)
    if seed % 2:
        for z in range(int((top - ground - .4) / .62)):
            lo, k = ground + .02 + z * .62, .42 if z % 2 else .26
            for s in (-1, 1):
                F.box(*sorted((s * hw, s * (hw - k))), 0, .035, lo, lo + .56, stone, r=.012)
    cornice(b, -hw, hw, -hd, hd, top - .62, stone if floors > 7 else "MI_Trim", 1.0 if floors < 7 else 1.25)
    parapet(b, -hw, hw, -hd, hd, top + .30, .75, wall, stone)
    # The ground floor front
    if shops:
        k = len(shops)
        door = 2.9 if w > 8 else 0
        span = (w - door) / k
        for q in range(k):
            u0 = -hw + q * span + (door if q >= k / 2 else 0)
            shopfront(F, u0 + .32, u0 + span - .32, 3.75, shops[q][0], shops[q][1], shops[q][2], rnd, ("MI_PaintGreen", "MI_PaintBlack", "MI_PaintRed", "MI_WoodDark")[(seed + q) % 4])
            for u in (u0 + .16, u0 + span - .16):                               # pilasters between shops
                F.box(u - .16, u + .16, -t, .08, 0, ground - .3, stone)
                F.box(u - .19, u + .19, -.02, .13, 0, .42, stone)
                F.box(u - .19, u + .19, -.02, .14, ground - .62, ground - .42, stone)
        F.box(-hw, hw, -t, 0, 3.75, ground, wall)
        if door:
            c = -hw + (k - k // 2) * span + door / 2 if k > 1 else -hw + door / 2
            c = -hw + sum(1 for q in range(k) if q < k / 2) * span + door / 2
            for a0, a1 in ((c - 1.45, c - 1.02), (c + 1.02, c + 1.45)):
                F.box(a0, a1, -t, 0, 0, 3.75, wall)
            F.box(c - 1.02, c + 1.02, -t, 0, 2.95, 3.75, wall)
            entrance(F, c, ground, stone, str(100 + seed * 7))
    if escape:
        bay = w / n
        k = n // 2
        fire_escape(F, -hw + (k - 1) * bay + .15, -hw + (k + 1) * bay - .15, [z + .52 for z in zs[1:]], 0)
    # Drain pipe and cable up the front corner
    b.pipe([F.p(hw - .25, .09, top - .7), F.p(hw - .25, .09, 3.0), F.p(hw - .25, .16, 2.8), F.p(hw - .25, .16, .1)], .05, "MI_PaintBlack", 10)
    if setback:
        hw2, hd2, n2 = hw * .72, hd * .72, max(2, round(n * .7))
        zs2 = [top + .02 + f * fh for f in range(3)]
        F2, B2, R2, L2 = Wall(b, g, "x", -hd2, -1), Wall(b, g, "x", hd2, 1, True), Wall(b, g, "y", hw2, 1), Wall(b, g, "y", -hw2, -1, True)
        storeys(F2, hw2, n2, zs2, True, wall)
        storeys(B2, hw2, n2, zs2, False, wall)
        for face in (R2, L2):
            storeys(face, hd2 - t, max(2, round((hd2 - t) * 2 / 3.1)), zs2, False, wall)
        b.box(-hw + .3, hw - .3, -hd + .3, hd - .3, top - .25, top, "MI_Concrete")
        z = top + 3 * fh
        cornice(b, -hw2, hw2, -hd2, hd2, z - .62, stone)
        parapet(b, -hw2, hw2, -hd2, hd2, z + .30, .75, wall, stone)
        rooftop(b, -hw2 + .3, hw2 - .3, -hd2 + .3, hd2 - .3, z, rnd, tank or w > 14)
        for s in (-1, 1):                                                       # terrace life on the step
            hvac(b, s * hw * .86, hd * .2, top, 1.6, 1.0, 1.0)
    else:
        rooftop(b, -hw + .3, hw - .3, -hd + .3, hd - .3, top, rnd, tank)
    return b.finish(), g.finish()


# ------------------------------------------------------------ street furniture
def lamp():
    """Cast-iron post: stepped octagonal base, fluted shaft, scroll, long arm and a bell shade."""
    b, m = Build("SM_StreetLamp"), "MI_PaintBlack"
    b.lathe((0, 0, 0), [(.27, 0), (.27, .10), (.24, .13), (.24, .13), (.21, .62), (.23, .65), (.23, .70), (.17, .76), (.13, .95), (.12, 1.05)], m, 8, smooth=False)
    b.lathe((0, 0, 1.05), [(.12, 0), (.14, .03), (.14, .07), (.095, .11)], m, 24)
    b.lathe((0, 0, 1.12), [(.092, 0), (.060, 4.1)], m, 32, wobble=lambda k, h: 1 - .10 * (k % 2))
    for z in (2.9, 5.15):
        b.lathe((0, 0, z), [(.07, -.05), (.10, -.02), (.10, .02), (.07, .05)], m, 24)
    b.lathe((0, 0, 5.2), [(.062, 0), (.062, .75), (.09, .78), (.05, .86), (.055, .92), (.02, 1.02), (0, 1.08)], m, 20)
    arc = [(0, -1.55 * math.sin(a), 5.55 + .85 * (1 - math.cos(a)) if a < 1.57 else 6.4) for a in (math.pi / 2 * k / 14 for k in range(15))]
    b.pipe(arc + [(0, -1.62, 6.36), (0, -1.64, 6.30)], .040, m, 12, .026)
    b.pipe([(0, -.05 - .34 * math.sin(t) * (1 - t / 9), 5.62 + .30 - .30 * math.cos(t) * (1 - t / 9)) for t in (k * .35 for k in range(18))], .016, m, 8, .009)
    b.pipe([(0, -.05, 5.25), (0, -.45, 5.42), (0, -.85, 5.80), (0, -1.05, 6.10)], .016, m, 8)
    b.lathe((0, -1.64, 6.30), [(.03, .06), (.05, .02), (.09, -.02), (.12, -.10), (.28, -.19), (.31, -.24), (.29, -.245), (.10, -.12), (0, -.11)], m, 32)
    b.lathe((0, -1.64, 6.08), [(.17, .02), (.18, -.02), (.13, -.10), (0, -.13)], "MI_LampHead", 24)
    b.rbox(-.07, .07, -.25, -.18, .22, .52, m, .01)
    for k in range(4):
        a = math.pi / 4 + math.pi / 2 * k
        b.lathe((math.cos(a) * .22, math.sin(a) * .22, .10), [(.022, 0), (.022, .03), (.012, .04), (0, .04)], "MI_Metal", 6)
    return b.finish()


def hydrant():
    b, m = Build("SM_Hydrant"), "MI_PaintRed"
    b.lathe((0, 0, 0), [(.175, 0), (.175, .035), (.115, .045), (.105, .10), (.105, .12), (.150, .125), (.150, .150), (.110, .158), (.108, .50), (.125, .52), (.150, .525), (.150, .555), (.128, .562), (.122, .62), (.095, .69), (.055, .735), (.040, .745), (.040, .745)], m, 40)
    b.lathe((0, 0, .745), [(.030, 0), (.030, .045), (.024, .050), (0, .050)], m, 5, smooth=False)
    for z, r in ((.150, .135), (.555, .136), (.035, .15)):
        for k in range(8):
            a = 2 * math.pi * (k + .5) / 8
            b.lathe((math.cos(a) * r, math.sin(a) * r, z), [(.014, 0), (.014, .014), (.010, .018), (0, .018)], m, 6, smooth=False)
    for ax, r, L in (((1, 0, 0), .052, .175), ((-1, 0, 0), .052, .175), ((0, -1, 0), .072, .190)):
        at = (0, 0, .425)
        b.lathe(at, [(r * .8, .09), (r * .8, L - .055), (r * 1.18, L - .05), (r * 1.18, L - .035), (r * .98, L - .03), (r * 1.05, L - .025), (r * 1.05, L + .015), (r * .8, L + .022), (r * .3, L + .022), (r * .3, L + .022)], m, 28, ax, wobble=lambda k, h, L=L: 1 + (.05 if k % 4 < 2 and L - .027 < h < L + .016 else 0))
        b.lathe(at, [(r * .28, L + .02), (r * .28, L + .05), (0, L + .05)], m, 5, ax, False)
        d = Vector(ax)
        side = Vector((-ax[1], ax[0], 0)) * .02
        pts = [Vector(at) + d * (L + .02) * (1 - t) + d * .108 * t + side + Vector((0, 0, -.06 * t - .12 * math.sin(math.pi * t))) for t in (k / 16 for k in range(17))]
        for q, (p, n) in enumerate(zip(pts, pts[1:])):                          # chain, link by link
            mid, t = (p + n) / 2, (n - p).normalized()
            up = Vector((0, 0, 1)).cross(t).normalized() if q % 2 else t.cross(Vector((0, 0, 1)).cross(t)).normalized()
            b.pipe([mid + t * math.cos(a) * .011 + up * math.sin(a) * .007 for a in (2 * math.pi * k / 8 for k in range(9))], .0022, "MI_Steel", 5)
    b.lathe((0, 0, 0), [(.32, 0), (.32, .006), (0, .006)], "MI_Concrete", 24)
    return b


def bench():
    """Curved slats on cast arms."""
    b = Build("SM_Bench")
    curve = [(-.27, .425), (-.20, .435), (-.12, .430), (-.04, .420), (.04, .415), (.12, .425), (.20, .47), (.245, .555), (.275, .645), (.300, .735), (.325, .825), (.345, .905)]
    for k, (y, z) in enumerate(curve):
        n = curve[min(k + 1, 11)]
        p = curve[max(k - 1, 0)]
        t = Vector((0, n[0] - p[0], n[1] - p[1])).normalized()
        o = Vector((0, -t.z, t.y))
        c = Vector((0, y, z))
        b.loft([[Vector((x, 0, 0)) + c + t * a + o * d for a, d in ((-.033, 0), (-.026, .013), (.026, .013), (.033, 0), (.026, -.013), (-.026, -.013))] for x in (-.92, .92)], "MI_WoodFloor", False)
        for x in (-.78, 0, .78):
            b.lathe(c + o * .012 + Vector((x, 0, 0)), [(.009, 0), (.006, .005), (0, .006)], "MI_Steel", 8, o)
    for x in (-.78, 0, .78):
        b.pipe([(x, y, z - .022) if y < .2 else (x, y + .022, z) for y, z in curve], .017, "MI_PaintBlack", 8)
        b.pipe([(x, -.24, .41), (x, -.22, .25), (x, -.27, .10), (x, -.34, .012)], .020, "MI_PaintBlack", 8)
        b.pipe([(x, .20, .45), (x, .20, .25), (x, .27, .10), (x, .36, .012)], .020, "MI_PaintBlack", 8)
        b.pipe([(x, -.20, .22), (x, 0, .30), (x, .20, .22)], .013, "MI_PaintBlack", 8)
        b.pipe([(x, -.25, .43), (x, -.29, .56), (x, -.27, .65), (x, -.15, .675), (x, .10, .665), (x, .27, .66)], .018, "MI_PaintBlack", 10)
        b.pipe([(x, -.29 + .07 * math.sin(t) * (1 - t / 9), .60 - .05 + .05 * math.cos(t) * (1 - t / 9)) for t in (k * .5 for k in range(12))], .008, "MI_PaintBlack", 6)
        for y in (-.34, .36):
            b.rbox(x - .045, x + .045, y - .05, y + .05, 0, .018, "MI_PaintBlack", .008)
    return b


def traffic_light():
    b, m = Build("SM_TrafficLight"), "MI_PaintGreen"
    b.lathe((0, 0, 0), [(.24, 0), (.24, .05), (.17, .10), (.17, .55), (.14, .62), (.095, .70), (.075, 5.7), (.09, 5.72), (.09, 5.78), (.04, 5.86), (0, 5.90)], m, 24)
    b.rbox(-.06, .06, -.185, -.16, .18, .48, m, .01)
    b.pipe([(0, 0, 5.35), (0, -.6, 5.62), (0, -2.0, 5.86), (0, -5.1, 5.98)], .065, m, 12, .04)
    b.pipe([(0, 0, 5.75), (0, -1.2, 5.84), (0, -2.0, 5.87)], .018, m, 8)

    def head(y, z, lamps, r):
        h = len(lamps) * .345
        b.tube((0, y, z + .05), (0, y, z + .26), .024, m, 10)
        b.rbox(-.165, .165, y - .165, y + .165, z - h, z, "MI_PaintBlack", .03, 3)
        for k, lit in enumerate(lamps):
            c = z - .17 - k * .345
            b.lathe((-.165, y, c), [(r + .025, -.0), (r + .025, .02), (r, .02), (r, .008), (r * .7, .032), (0, .042)], lit, 28, (-1, 0, 0))
            b.lathe((-.166, y, c), [(r + .026, 0), (r + .026, .025)], "MI_PaintBlack", 28, (-1, 0, 0))
            i = b.slot("MI_PaintBlack")                                         # the hood: a half tunnel that shortens toward the bottom
            rows = []
            for a in (math.radians(-35 + 250 * q / 18) for q in range(19)):
                L = .06 + .17 * max(0, math.sin(a) * .5 + .5)
                rows.append([b.bm.verts.new((-.175 - e * L, y + math.cos(a) * (r + .022 + g), c + math.sin(a) * (r + .022 + g))) for e, g in ((0, 0), (1, 0), (1, .006), (0, .006))])
            for p, q in zip(rows, rows[1:]):
                for e in range(4):
                    f = b.bm.faces.new((p[e], p[(e + 1) % 4], q[(e + 1) % 4], q[e]))
                    f.material_index, f.smooth = i, True
    for y in (-3.0, -5.0):
        head(y, 5.70, ("MI_SignRose", "MI_Amber", "MI_PlasticDark"), .10)
    # Walk signal, push button, street name blades
    b.rbox(-.17, .17, -.40, -.10, 2.55, 2.90, "MI_PaintBlack", .025)
    b.box(-.176, -.170, -.37, -.13, 2.59, 2.86, "MI_PlasticDark")
    for z, dz in ((2.66, .09), (2.79, .035)):
        b.box(-.180, -.176, -.29, -.21, z - .02, z + dz, "MI_Amber")
    b.rbox(-.05, .05, -.13, -.07, 1.05, 1.22, "MI_JacketYellow", .012)
    b.lathe((0, -.13, 1.12), [(.022, 0), (.022, .010), (.014, .016), (0, .017)], "MI_Chrome", 16, (0, -1, 0))
    for words, z, face in (("MERIDIAN AV", 3.35, (0, -1)), ("E 41 ST", 3.62, (-1, 0))):
        if face[1]:
            b.box(.08, 1.12, -.010, .010, z - .11, z + .11, m)
            b.text(words, (.60, -.010, z), .15, .003, "MI_White", face, .9)
        else:
            b.box(-.010, .010, .08, 1.0, z - .11, z + .11, m)
            b.text(words, (-.010, .54, z), .15, .003, "MI_White", face, .8)
    return b


def trash_can():
    """City corner basket: steel straps, liner, lid ring."""
    b = Build("SM_TrashCan")
    for k in range(30):
        a = 2 * math.pi * k / 30
        c, s = math.cos(a), math.sin(a)
        b.pipe([(c * r, s * r, z) for r, z in ((.21, .03), (.225, .25), (.25, .55), (.285, .78), (.33, .86))], .0085, "MI_PaintGreen", 6)
    for r, z in ((.212, .04), (.232, .32), (.256, .60), (.33, .865)):
        b.lathe((0, 0, z), [(r + .010, -.012), (r + .014, 0), (r + .010, .012), (r - .004, 0)], "MI_PaintGreen", 36)
    b.lathe((0, 0, .03), [(0, 0), (.195, 0), (.235, .60), (.27, .78), (.345, .86), (.335, .74)], "MI_Rubber", 40, wobble=lambda k, h: 1 + .025 * math.sin(k * 2.3) * (h > .3))
    r = random.Random(5)
    for k in range(9):
        a, q = r.uniform(0, 6.3), r.uniform(0, .15)
        p = Vector((math.cos(a) * q, math.sin(a) * q, .70 + r.uniform(0, .08)))
        if k % 3:
            b.rbox(p.x - .07, p.x + .07, p.y - .05, p.y + .05, p.z, p.z + .09, r.choice(("MI_White", "MI_Linen", "MI_TrouserBrown")), .02, 2, (p.x, p.y), r.uniform(0, 90))
        else:
            d = Vector((r.gauss(0, 1), r.gauss(0, 1), .8)).normalized() * .055
            b.tube(p - d, p + d, .036, "MI_White", 14, .043)
    return b


def news_box():
    """Coin box for a free city paper, front toward -Y."""
    b = Build("SM_NewsBox")
    for x, m, words in ((-.27, "MI_PaintRed", "CITY PAPER"), (.27, "MI_CarBlue", "RENTALS")):
        b.rbox(x - .21, x + .21, -.20, .20, .32, 1.10, m, .03, 3)
        b.loft([[(e, y, z) for y, z in ((-.20, 1.09), (.20, 1.09), (.20, 1.22), (.10, 1.24))] for e in (x - .20, x + .20)], m)
        b.rbox(x - .17, x + .17, -.222, -.20, .56, 1.02, "MI_PlasticDark", .012)
        b.box(x - .145, x + .145, -.226, -.222, .60, .97, "MI_Paper")
        b.box(x - .150, x + .150, -.230, -.228, .59, .98, "MI_GlassClear")
        b.pipe([(x - .07, -.22, 1.035), (x - .06, -.25, 1.04), (x + .06, -.25, 1.04), (x + .07, -.22, 1.035)], .008, "MI_Chrome", 8)
        b.text(words, (x, -.20, .45), .062, .004, "MI_White", (0, -1), .34)
        for s in (-.14, .14):
            b.tube((x + s, .10, 0), (x + s, .10, .34), .018, "MI_Metal", 8)
            b.tube((x + s, -.12, 0), (x + s, -.12, .34), .018, "MI_Metal", 8)
    b.box(-.50, .50, -.16, .16, 0, .03, "MI_Metal")
    return b


def meter():
    """Parking meter with a solar top."""
    b = Build("SM_ParkingMeter")
    b.lathe((0, 0, 0), [(.10, 0), (.10, .02), (.04, .05), (.033, .08), (.033, 1.02), (.05, 1.05), (.05, 1.10)], "MI_Steel", 20)
    b.loft([[(math.copysign(abs(math.cos(a)) ** .6, math.cos(a)) * w, math.copysign(abs(math.sin(a)) ** .6, math.sin(a)) * d, z) for a in (2 * math.pi * k / 28 for k in range(28))] for z, w, d in ((1.10, .05, .05), (1.13, .085, .062), (1.22, .092, .066), (1.38, .090, .064), (1.46, .075, .055), (1.50, .045, .035))], "MI_PlasticDark")
    b.rbox(-.055, .055, -.074, -.060, 1.33, 1.41, "MI_Screen", .008)
    b.rbox(-.035, .035, -.075, -.062, 1.27, 1.285, "MI_Chrome", .003)
    b.rbox(-.030, .030, -.074, -.062, 1.17, 1.23, "MI_Amber", .006)
    return b


def cart():
    """Hamid's coffee cart. The counter faces -Y."""
    b, st = Build("SM_CoffeeCart"), "MI_Steel"
    b.rbox(-1.1, 1.1, -.55, .55, .42, 1.0, st, .03, 3)
    for s in (-1, 1):
        for k in range(4):                                                      # quilted panels, riveted edges
            x = -1.06 + k * .53
            b.rbox(x + .02, x + .51, *sorted((s * .55, s * .562)), .50, .94, st, .008)
            for q in range(5):
                for z in (.525, .915):
                    b.lathe((x + .06 + q * .102, s * .562, z), [(.006, 0), (.004, .003), (0, .004)], "MI_Chrome", 8, (0, s, 0))
    b.rbox(.20, .48, -.578, -.562, .56, .88, "MI_PlasticDark", .008)
    b.pipe([(.44, -.578, .66), (.44, -.605, .67), (.44, -.605, .77), (.44, -.578, .78)], .007, "MI_Chrome", 8)
    b.rbox(-1.2, 1.2, -.75, .6, 1.0, 1.05, st, .018, 3)
    b.pipe([(-1.22, -.78, .99), (1.22, -.78, .99)], .016, "MI_Chrome", 10)
    for x in (-1.05, 1.05):
        for y in (-.5, .5):
            b.lathe((x, y, 1.05), [(.045, 0), (.045, .012), (.022, .02), (.022, 1.2)], "MI_Chrome", 14)
        # Wheel: tyre, rim, sixteen spokes
        c, ax = Vector((x * .82, 0, .33)), (1, 0, 0)
        for y in (-.42, .42):
            c = Vector((x * .78, y, .30))
            b.lathe(c, [(.25, -.028), (.29, -.022), (.30, 0), (.29, .022), (.25, .028), (.245, 0), (.25, -.028)], "MI_Rubber", 40, ax)
            b.lathe(c, [(.245, -.022), (.235, 0), (.245, .022)], "MI_Chrome", 36, ax)
            b.lathe(c, [(0, -.05), (.028, -.05), (.028, .05), (0, .05)], "MI_Chrome", 14, ax)
            for k in range(16):
                a = 2 * math.pi * k / 16
                d = Vector((0, math.cos(a), math.sin(a)))
                b.tube(c + d * .026 + Vector((.03 * (k % 2 * 2 - 1), 0, 0)), c + d * .24, .003, "MI_Chrome", 5)
    b.tube((-.86, -.42, .30), (.86, -.42, .30), .014, "MI_Metal", 8)
    b.tube((-.86, .42, .30), (.86, .42, .30), .014, "MI_Metal", 8)
    b.pipe([(1.1, .42, .85), (1.42, .42, .88), (1.48, .42, .88), (1.48, -.42, .88), (1.42, -.42, .88), (1.1, -.42, .85)], .018, "MI_Chrome", 10)
    # Canopy: sagging striped cloth with a scalloped edge over an iron frame
    n = 32
    for k in range(n):
        x0, x1 = -1.36 + 2.72 * k / n, -1.36 + 2.72 * (k + 1) / n
        m = "MI_AwningRed" if (k // 2) % 2 else "MI_Linen"
        i = b.slot(m)
        rows = []
        for y in (-.98, -.6, -.2, .2, .55, .78):
            z = 2.26 + .20 * (1 - (abs(y + .1) / .9) ** 2)
            rows.append([(x, y, z - .02 * math.sin((x + 1.36) / 2.72 * math.pi * 4) ** 2) for x in (x0, x1)])
        rows = [[(x, -1.00, z - .16 - .05 * (abs(q) == 1)) for q, x in enumerate((x0, x1))] for z in (rows[0][0][2],)] + rows + [[(x, .80, rows[-1][0][2] - .16) for x in (x0, x1)]]
        v = [[b.bm.verts.new(p) for p in row] for row in rows]
        for a, c in zip(v, v[1:]):
            f = b.bm.faces.new((a[0], a[1], c[1], c[0]))
            f.material_index, f.smooth = i, True
    b.pipe([(-1.36, -.98, 2.24), (1.36, -.98, 2.24), (1.36, .78, 2.24), (-1.36, .78, 2.24), (-1.36, -.98, 2.24)], .014, "MI_Metal", 8)
    b.box(-1.06, 1.06, -.52, -.50, 1.96, 2.20, "MI_WoodDark")
    b.text("COFFEE", (-.55, -.52, 2.08), .15, .008, "MI_SignGold", (0, -1), .8)
    b.text("tea  eggs  rolls", (.45, -.52, 2.08), .105, .005, "MI_White", (0, -1), .95)
    for x in (-.6, 0, .6):
        b.tube((x, -.2, 2.42), (x, -.2, 2.16), .005, "MI_Rubber", 5)
        b.lathe((x, -.2, 2.10), [(.012, .06), (.030, .03), (.034, 0), (.022, -.03), (0, -.04)], "MI_Bulb", 16)
    # Two urns
    for x, r, h in ((-.72, .165, .50), (-.32, .14, .42)):
        z = 1.05
        b.lathe((x, .15, z), [(r + .02, 0), (r + .02, .03), (r, .05), (r, .05), (r, h), (r + .012, h + .01), (r + .012, h + .03), (r * .8, h + .07), (r * .25, h + .10), (r * .25, h + .10), (.018, h + .11), (.028, h + .14), (0, h + .16)], "MI_Chrome", 40)
        b.pipe([(x, .15 - r, z + .13), (x, .15 - r - .07, z + .13), (x, .15 - r - .08, z + .09)], .012, "MI_Brass", 10)
        b.tube((x, .15 - r - .05, z + .14), (x, .15 - r - .05, z + .19), .009, "MI_Rubber", 8)
        b.tube((x + .06, .15 - r + .01, z + .12), (x + .06, .15 - r + .01, z + .34), .007, "MI_GlassClear", 8)
        for s in (-1, 1):
            b.pipe([(x + s * r, .15, z + h * .55), (x + s * (r + .05), .15, z + h * .58), (x + s * (r + .05), .15, z + h * .78), (x + s * r, .15, z + h * .8)], .010, "MI_Rubber", 8)
    # Glass case of rolls on two shelves
    for e in ((.18, .19), (1.02, 1.03)):
        b.box(e[0], e[1], -.02, .42, 1.05, 1.52, "MI_GlassClear")
    b.box(.18, 1.03, -.03, -.02, 1.05, 1.52, "MI_GlassClear")
    b.rbox(.16, 1.05, -.05, .44, 1.52, 1.545, st, .008)
    b.box(.19, 1.02, 0, .42, 1.28, 1.287, "MI_GlassClear")
    r = random.Random(9)
    for z in (1.055, 1.290):
        for a in range(6):
            for c in range(3):
                x, y, w = .26 + a * .135, .06 + c * .125, r.uniform(.050, .060)
                b.lathe((x, y, z), [(w * .75, 0), (w, .018), (w * .85, .040), (w * .4, .055), (0, .058)], "MI_Bread", 14)
                if c == 0 and z < 1.2:
                    b.lathe((x, y, z + .048), [(w * .30, .010), (w * .15, .002), (0, .002)], "MI_WoodDark", 10)
    # Cups, lids, napkins, tips
    for k in range(5):
        x = -.10 + (k % 3) * .09
        for q in range(4 + k % 3):
            b.lathe((x, -.42 + (k // 3) * .09, 1.05 + q * .022), [(.028, 0), (.040, .10), (.042, .102), (.038, .104), (.027, .004)], "MI_White", 18)
    b.rbox(.42, .56, -.52, -.42, 1.05, 1.15, "MI_PlasticDark", .010)
    b.box(.435, .545, -.51, -.43, 1.15, 1.165, "MI_White")
    b.lathe((.80, -.46, 1.05), [(.050, 0), (.052, .13), (.047, .13), (.045, .008), (0, .008)], "MI_GlassClear", 24)
    for k in range(9):
        b.rbox(.77 + r.uniform(0, .05), .80 + r.uniform(0, .03), -.49 + r.uniform(0, .04), -.46 + r.uniform(0, .02), 1.06 + k * .008, 1.063 + k * .008, "MI_PaintGreen", .001, 1)
    b.tube((.95, .30, .05), (.95, .30, .38), .11, "MI_White", 20)
    b.box(-1.0, 1.0, -.45, .45, .16, .18, "MI_Metal")
    return b.finish()


def subway():
    """Stairs going down behind a locked gate: real steps in a tiled well, iron railings, two globe lamps."""
    b, g = Build("SM_SubwayEntrance"), "MI_PaintGreen"
    for k in range(9):                                                          # shallow, dark, and convincing from the pavement
        b.box(-1.02, 1.02, -2.2 + k * .48, -1.72 + k * .48, .004, .030 - k * .003, "MI_Concrete")
        b.box(-1.02, 1.02, -2.2 + k * .48, -2.15 + k * .48, .030 - k * .003, .034 - k * .003, "MI_JacketYellow" if k == 0 else "MI_Metal")
    for x in (-1.18, 1.18):
        b.rbox(x - .09, x + .09, -2.36, 2.42, 0, .24, "MI_Limestone", .015)
    b.rbox(-1.27, 1.27, 2.26, 2.44, 0, .24, "MI_Limestone", .015)

    def rail(p, q):
        p, q = Vector(p), Vector(q)
        n = max(2, round((q - p).length / .125))
        for z, r in ((1.12, .024), (.98, .013), (.32, .013)):
            b.tube(p + Vector((0, 0, z)), q + Vector((0, 0, z)), r, g, 10)
        for k in range(n + 1):
            c = p.lerp(q, k / n)
            b.tube(c + Vector((0, 0, .24)), c + Vector((0, 0, 1.12)), .008, g, 6)
            b.lathe(c + Vector((0, 0, .65)), [(.008, -.03), (.017, 0), (.008, .03)], g, 8)
    for x in (-1.18, 1.18):
        rail((x, -2.3, 0), (x, 2.35, 0))
        for y in (-2.3, 2.35):
            b.lathe((x, y, 0), [(.07, .24), (.07, .30), (.045, .34), (.045, 1.20), (.065, 1.22), (.065, 1.27), (.03, 1.30)], g, 16)
        b.lathe((x, -2.3, 1.27), [(.045, 0), (.034, .10), (.030, 1.28), (.055, 1.32), (.055, 1.38), (.09, 1.42), (.10, 1.44)], g, 18, wobble=lambda k, h: 1 - .10 * (k % 2) * (.1 < h < 1.28))
        b.lathe((x, -2.3, 2.86), [(.085, -.15), (.15, -.10), (.185, 0), (.15, .11), (.08, .165), (0, .175)], "MI_Bulb", 28)
        b.lathe((x, -2.3, 3.0), [(.10, .02), (.06, .06), (.02, .10), (0, .13)], g, 16)
    rail((-1.18, 2.35, 0), (1.18, 2.35, 0))
    b.box(-1.15, 1.15, -2.34, -2.30, 2.16, 2.48, "MI_PaintBlack")
    b.text("SUBWAY", (0, -2.34, 2.32), .20, .006, "MI_White", (0, -1), 1.6)
    for k in range(15):                                                         # folding gate, chained
        x = -1.06 + k * .152
        b.tube((x, -2.26, .06), (x, -2.26, 1.62), .010, "MI_Steel", 6)
        if k < 14:
            for q in range(6):
                z = .12 + q * .25
                b.tube((x, -2.255, z), (x + .152, -2.255, z + .22), .005, "MI_Steel", 5)
                b.tube((x + .152, -2.265, z), (x, -2.265, z + .22), .005, "MI_Steel", 5)
    b.rbox(-.05, .05, -2.31, -2.27, .92, 1.02, "MI_Brass", .012)
    b.pipe([(-.03, -2.29, 1.01), (-.03, -2.29, 1.06), (0, -2.29, 1.08), (.03, -2.29, 1.06), (.03, -2.29, 1.01)], .007, "MI_Chrome", 8)
    return b.finish()


def scaffold():
    """Pavement shed: 12 m long, 4 m deep. Tubes with couplers and base plates, planks, painted boards, work lamps."""
    b, st = Build("SM_Scaffold"), "MI_Steel"
    for k in range(5):
        x = -6 + k * 3
        for y in (-1.9, 1.9):
            b.rbox(x - .11, x + .11, y - .11, y + .11, 0, .035, "MI_WoodDark", .006)
            b.lathe((x, y, .035), [(.075, 0), (.075, .012), (.026, .02), (.026, .16), (.04, .16), (.04, .20), (.030, .20), (.030, 3.18)], st, 14)
            for z in (.45, 2.90):
                b.rbox(x - .05, x + .05, y - .05, y + .05, z - .045, z + .045, "MI_Metal", .015)
                b.tube((x + .04, y, z), (x + .085, y, z), .013, "MI_Brass", 6)
            b.box(x - .040, x + .040, y - .044, y + .044, 1.0, 1.9, "MI_JacketYellow" if y < 0 else "MI_White")
        b.tube((x, -2.1, 3.08), (x, 2.1, 3.08), .030, st, 12)
        if k < 4:
            b.tube((x, 1.94, .45), (x + 3, 1.94, 2.90), .021, st, 10)
            b.tube((x, 1.90, 2.90), (x + 3, 1.90, .45), .021, st, 10)
            b.tube((x, -1.9, 2.90), (x + 3, -1.9, 2.90), .021, st, 10)
            b.tube((x + 1.5, 0, 3.04), (x + 1.5, 0, 2.90), .008, "MI_Rubber", 6)
            b.lathe((x + 1.5, 0, 2.78), [(.03, .12), (.05, .09), (.05, .05)], "MI_PaintBlack", 14)
            b.lathe((x + 1.5, 0, 2.78), [(.030, .05), (.045, 0), (.030, -.05), (0, -.065)], "MI_Bulb", 16)
            for q in range(6):                                                  # cage round the bulb
                a = math.pi * q / 3
                b.pipe([(x + 1.5 + math.cos(a) * r, math.sin(a) * r, 2.78 + z) for r, z in ((.05, .06), (.075, 0), (.05, -.08), (0, -.10))], .003, "MI_Metal", 5)
    b.pipe([(-6 + 12 * k / 40, .03, 3.04 - .06 * abs(math.sin(k * math.pi / 5))) for k in range(41)], .008, "MI_Rubber", 6)
    r = random.Random(8)
    for k in range(17):
        y = -2.1 + k * .247
        b.box(-6.2 + r.uniform(-.05, .05), 6.2 + r.uniform(-.05, .05), y, y + .235, 3.11, 3.155, "MI_WoodFloor")
    for y in (-2.13, 2.09):
        for k in range(10):
            x = -6.2 + k * 1.24
            b.box(x + .004, x + 1.236, y, y + .02, 3.12, 4.25, "MI_PaintGreen")
            b.box(x + .02, x + .11, *sorted((y - .035 if y > 0 else y + .055, y if y > 0 else y + .02)), 3.12, 4.25, "MI_WoodFloor")
        b.box(-6.2, 6.2, y - .015, y + .045, 4.25, 4.30, "MI_WoodFloor")
    b.text("POST NO BILLS", (-3.6, -2.13, 3.68), .20, .003, "MI_White", (0, -1), 2.2)
    b.text("SHOPS OPEN", (2.4, -2.13, 3.68), .34, .003, "MI_White", (0, -1), 3)
    return b.finish()


def tree():
    """A pavement tree in an iron grate: forking branches and separate folded leaves."""
    b, r = Build("SM_Tree"), random.Random(12)
    for k in range(22):
        o = -.70 + k * .064
        b.box(-.70, .70, o, o + .030, .0, .025, "MI_Metal") if abs(o + .015) > .17 else [b.box(*sorted((s * .17, s * .70)), o, o + .030, 0, .025, "MI_Metal") for s in (-1, 1)]
    for e in ((-.74, .74, -.74, -.70), (-.74, .74, .70, .74), (-.74, -.70, -.70, .70), (.70, .74, -.70, .70)):
        b.box(*e, 0, .03, "MI_Metal")
    tips = []

    def grow(p, d, L, rad, depth):
        pts, q = [p], d
        for k in range(4):
            q = (q + Vector((r.gauss(0, .10), r.gauss(0, .10), .05))).normalized()
            pts.append(pts[-1] + q * L / 4)
        b.pipe(pts, rad, "MI_WoodDark", 10 if depth < 2 else 6, rad * .62)
        if depth == 4:
            tips.append(pts[-1])
            return
        for k in range(3 if depth < 3 else 2):
            a = r.uniform(0, 6.3) if depth else 2.1 * k + .4
            side = q.orthogonal().normalized()
            out = (side * math.cos(a) + q.cross(side) * math.sin(a))
            grow(pts[-1 - (k % 2) * (depth > 0)], (q * .72 + out * r.uniform(.55, .85)).normalized(), L * r.uniform(.60, .76), rad * .60, depth + 1)
        if depth > 1:
            tips.append(pts[-1])
    b.pipe([(.0, 0, 0), (.02, .01, .5), (-.01, .03, 1.2), (.02, 0, 1.75)], .125, "MI_WoodDark", 16, .085)
    b.lathe((0, 0, 0), [(.19, 0), (.15, .10), (.122, .28)], "MI_WoodDark", 16, wobble=lambda k, h: 1 + .10 * math.sin(k * 2.4))
    grow(Vector((.02, 0, 1.74)), Vector((0, 0, 1)), 1.25, .080, 0)
    for t in tips:
        for k in range(26):
            p = t + Vector((r.gauss(0, .24), r.gauss(0, .24), r.gauss(0, .19)))
            d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(-.3, .6))).normalized()
            s, n = d.cross(Vector((r.gauss(0, .5), r.gauss(0, .5), 1))).normalized(), None
            n, L = s.cross(d) * .018, r.uniform(.055, .085)
            v = [b.bm.verts.new(q) for q in (p - d * L, p - d * L * .1 + s * L * .55 + n, p + d * L, p - d * L * .1 - s * L * .55 + n, p + n * -.3)]
            i = b.slot("MI_Foliage" if k % 3 else "MI_Leaf")
            for f in ((0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)):
                f = b.bm.faces.new([v[q] for q in f])
                f.material_index = i
    return b


def trash_bags():
    b, r = Build("SM_TrashBags"), random.Random(3)
    for k in range(7):
        x, y, s = r.uniform(-.8, .8), r.uniform(-.35, .35), r.uniform(.26, .36)
        ph = [r.uniform(0, 6.3) for _ in range(6)]

        def crease(j, h, ph=ph):
            a = 2 * math.pi * j / 48
            up = min(1, h / (s * 1.5))
            return 1 + .05 * math.sin(a * 3 + ph[0]) + (.02 + .07 * up ** 2) * math.sin(a * 11 + ph[1] + h * 9) + .025 * math.sin(a * 19 + ph[2] - h * 14)
        prof = [(0, 0), (s * .78, 0), (s * .96, .05), (s * 1.04, s * .35), (s * 1.02, s * .7), (s * .88, s * 1.05), (s * .60, s * 1.32), (s * .28, s * 1.48), (s * .10, s * 1.56), (s * .085, s * 1.62), (s * .17, s * 1.74), (s * .24, s * 1.86), (s * .20, s * 1.87), (s * .04, s * 1.66)]
        b.lathe((x, y, 0), prof, "MI_PlasticDark" if k % 3 else "MI_Rubber", 48, (r.uniform(-.16, .16), r.uniform(-.16, .16), 1), wobble=crease)
        b.lathe((x, y, s * 1.59), [(s * .10, -.008), (s * .115, 0), (s * .10, .008)], "MI_JacketYellow", 14)
    b.rbox(.45, .95, -.62, -.30, 0, .34, "MI_TrouserBrown", .008, 1, (.7, -.46), 14)
    b.box(.69, .73, -.63, -.29, .34, .343, "MI_Linen")
    return b
