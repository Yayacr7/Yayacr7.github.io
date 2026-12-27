"""Cars and the bus. Original shapes, no real make or badge.

Front is -Y, wheels stand on z = 0. The car body is one skin worked out from a few curves (side view, plan view,
how round each part is). Doors, glass and lamps are areas of that skin, so their edges follow it exactly.
"""
import math

import bmesh
import numpy as np

from kit import Build


def curve(*pts):
    """A smooth curve through (y, value) points that never overshoots."""
    y, v = (np.array(c, float) for c in zip(*pts))
    h, s = np.diff(y), np.diff(v) / np.diff(y)
    m = np.concatenate(([s[0]], [0 if a * b <= 0 else 2 * a * b / (a + b) for a, b in zip(s, s[1:])], [s[-1]]))

    def f(q):
        q = min(max(q, y[0]), y[-1])
        k = min(int(np.searchsorted(y, q, "right")) - 1, len(h) - 1)
        t = (q - y[k]) / h[k]
        return float((2 * t ** 3 - 3 * t ** 2 + 1) * v[k] + (t ** 3 - 2 * t * t + t) * h[k] * m[k] + (3 * t * t - 2 * t ** 3) * v[k + 1] + (t ** 3 - t * t) * h[k] * m[k + 1])
    return f


AXLES, WHEEL, ARCH = (-1.40, 1.42), .335, .395
COWL, ROOF0, ROOF1, DECK = -.92, -.12, 1.02, 1.80          # windscreen foot and top, rear glass top and foot
half = curve((-2.36, .60), (-2.32, .72), (-2.22, .815), (-2.0, .885), (-1.4, .925), (0, .93), (1.4, .92), (2.0, .885), (2.22, .82), (2.33, .72), (2.36, .62))
belt = curve((-2.36, .60), (-2.25, .66), (-1.9, .73), (-.92, .865), (.3, .905), (1.5, .935), (2.0, .925), (2.36, .86))
top = curve((-2.36, .64), (-2.25, .725), (-1.9, .82), (-1.4, .895), (-.95, .955), (-.5, 1.215), (-.12, 1.405), (.35, 1.462), (.8, 1.440), (1.05, 1.385), (1.45, 1.185), (1.80, 1.035), (2.15, 1.015), (2.36, .95))
sill = curve((-2.36, .32), (-2.1, .24), (-1.4, .20), (1.4, .20), (2.1, .26), (2.36, .36))


def skin(y, s):
    """A point on the right-hand half of the body. s: 0 sill, 1 belt line, 2 middle of the roof or bonnet."""
    w, zb, zt, z0 = half(y), belt(y), top(y), sill(y)
    if s <= 1:
        z = z0 + (zb - z0) * s
        crease = .012 * math.exp(-((s - .74) / .07) ** 2)                      # the line along the doors
        return w * (1 - .13 * max(0, 1 - s / .22) ** 2 - .055 * max(0, (s - .72) / .28) ** 1.6) + crease - .010 * math.exp(-((s - .45) / .16) ** 2), z
    a = (s - 1) * math.pi / 2
    tall = min(1, max(0, (zt - zb) / .45))
    n = 2 / (2.4 + 1.6 * tall)                                                # boxier over the cabin
    c, d = max(0, math.cos(a)) ** n, math.sin(a) ** (2 / (2.2 + 1.3 * tall))
    lean = 1 - .27 * tall * d ** 1.2                                           # the cabin narrows toward the roof
    return w * .945 * c * lean, zb + (zt - zb) * d


def wheel(b, x, y, side, r=WHEEL):
    """Tyre with grooves and a shoulder, a ten-spoke alloy rim, disc, calliper and nuts. side: +1 or -1, the outside."""
    ax, w = (side, 0, 0), .205
    at = (x - side * w / 2, y, r)
    groove = [(r, .040), (r, .062), (r - .008, .064), (r - .008, .072), (r, .074), (r + .001, .098), (r - .008, .100), (r - .008, .108), (r + .001, .110), (r, .134), (r - .008, .136), (r - .008, .144), (r, .146), (r, .166)]
    b.lathe(at, [(.215, .012), (.255, 0), (.300, .006), (r - .012, .022)] + groove + [(r - .012, .184), (.300, .200), (.262, .206), (.232, .203), (.222, .192)], "MI_Rubber", 56, ax,
            wobble=lambda k, h: 1 - (.010 if k % 2 and (h < .04 or h > .166) and h > .02 and h < .19 else 0))
    b.lathe(at, [(.215, .012), (.205, .03), (.200, .10), (.206, .17), (.226, .190), (.228, .200), (.222, .203), (.214, .196)], "MI_Steel", 48, ax)
    b.lathe(at, [(0, .100), (.150, .100), (.150, .106), (.150, .106), (.142, .114), (0, .114)], "MI_Metal", 40, ax)
    b.rbox(*sorted((x - side * .02, x + side * .035)), y - .15, y - .09, r - .07, r + .07, "MI_PaintRed", .01)
    b.lathe(at, [(0, .192), (.030, .191), (.036, .184), (.036, .184), (.052, .182), (.060, .160)], "MI_Steel", 28, ax)
    X = lambda h: x - side * w / 2 + side * h  # noqa: E731
    for k in range(5):
        for q in (-.13, .13):
            a0, a1 = 2 * math.pi * k / 5 + q * .9, 2 * math.pi * k / 5 + q * 1.35
            secs = []
            for t in (0, .35, .7, 1):
                rad, a, wd, dp = .040 + (.212 - .040) * t, a0 + (a1 - a0) * t, .019 - .006 * t, .180 + .010 * t * t - .012 * math.sin(math.pi * t)
                cy, cz = math.cos(a), math.sin(a)
                secs.append([(X(dp - h), y + cy * rad - cz * o, r + cz * rad + cy * o) for o, h in ((-wd, .012), (-wd * .5, 0), (wd * .5, 0), (wd, .012), (wd * .7, .034), (-wd * .7, .034))])
            b.loft(secs, "MI_Steel")
        a = 2 * math.pi * (k + .5) / 5
        b.lathe((X(.178), y + math.cos(a) * .043, r + math.sin(a) * .043), [(.0075, 0), (.0075, .009), (.004, .012), (0, .012)], "MI_Metal", 6, ax)


def seat(b, x, y, z, w=.50, mat="MI_Leather"):
    b.rbox(x - w / 2, x + w / 2, y - .25, y + .26, z, z + .16, mat, .055, 3)
    b.loft([[(x + sx * w * .5 * k, y + .20 + t * .20 + d, z + .12 + t * .56) for sx, d in ((-.92, -.045), (-.6, -.07), (0, -.055), (.6, -.07), (.92, -.045), (1, 0), (.8, .05), (-.8, .05), (-1, 0))] for t, k in ((0, .92), (.3, 1), (.75, .96), (1, .74))], mat)
    b.rbox(x - .13, x + .13, y + .39, y + .47, z + .74, z + .92, mat, .035, 3)
    for s in (-.06, .06):
        b.tube((x + s, y + .42, z + .64), (x + s, y + .43, z + .78), .007, "MI_Chrome", 8)


def car(name, paint, cab=False):
    b = Build(name)
    B1, B2, C1, C2 = .30, .385, 1.12, 1.40                                    # door pillars
    cuts = [-2.36, -2.33, -2.29, -2.22, -2.13, -2.02, COWL, -.55, ROOF0, B1, B2, ROOF1, C1, C2, DECK, 2.02, 2.13, 2.22, 2.29, 2.33, 2.36]
    ys = sorted(set(cuts) | {round(a + k * (c - a) / n, 4) for a, c in zip(cuts, cuts[1:]) for n in (max(1, round((c - a) / .055)),) for k in range(n)})
    LOW, HIGH, SIDE = 1.12, 1.52, 1.62                                        # glass: bottom, top, and where the windscreen starts
    ss = [k / 14 for k in range(14)] + [1, 1.05, LOW, 1.22, 1.32, 1.42, HIGH, 1.57, SIDE, 1.70, 1.78, 1.86, 1.94, 2.0]
    inside = lambda y, z: any((y - a) ** 2 + (z - WHEEL) ** 2 < ARCH ** 2 for a in AXLES)  # noqa: E731
    bm, slot = b.bm, b.slot
    for side in (-1, 1):
        grid = []
        for y in ys:
            row = []
            for s in ss:
                x, z = skin(y, s)
                yy = y
                if s < 1:  # pull points near a wheel arch on to its circle, so the arch is round
                    for a in AXLES:
                        d = math.hypot(y - a, z - WHEEL)
                        if abs(d - ARCH) < .030 and z > .12:
                            yy, z = a + (y - a) * ARCH / d, WHEEL + (z - WHEEL) * ARCH / d
                row.append(bm.verts.new((side * x, yy, z)) if s < 2 or side < 0 else None)
            grid.append(row)
        for i in range(len(ys) - 1):
            ym = (ys[i] + ys[i + 1]) / 2
            for j in range(len(ss) - 1):
                sm = (ss[j] + ss[j + 1]) / 2
                q = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]]
                if None in q:
                    q = [bm.verts.new((0, ys[i + (k in (1, 2))], top(ys[i + (k in (1, 2))]))) if v is None else v for k, v in enumerate(q)]
                c = sum((v.co for v in q), q[0].co * 0) / 4
                if sm < 1 and inside(c.y, c.z):
                    continue
                m = paint
                if LOW < sm < HIGH and (-.55 < ym < B1 or B2 < ym < C1):
                    m = "MI_GlassTint"
                elif (B1 < ym < B2 or C1 < ym < C1 + .02) and LOW < sm < HIGH:
                    m = "MI_PlasticDark"
                elif sm > SIDE and (COWL + .03 < ym < ROOF0 or ROOF1 < ym < DECK - .06):
                    m = "MI_GlassTint"
                elif sm < .16:
                    m = "MI_PlasticDark"
                elif ym < -2.02 and .66 < sm < 1:
                    m = "MI_GlassClear"
                elif ym > 2.02 and .60 < sm < .95:
                    m = "MI_TailLight"
                f = bm.faces.new(q if side < 0 else q[::-1])
                f.material_index, f.smooth = slot(m), True
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0004)

    def on(y, s, side, lift=.0015):
        x, z = skin(y, s)
        return side * (x + lift * (s < 1.6)), y, z + lift * (s >= 1.6)

    def seam(pts, r=.0032, m="MI_Rubber"):
        b.pipe(pts, r, m, 6)
    for side in (-1, 1):
        for y, lo in ((-.70, .17), (B1 + .04, .17), (1.02, .42)):               # door edges
            seam([on(y + .03 * (s < .3) * (y < 0), s, side) for s in (lo + (1.0 - lo) * k / 12 for k in range(13))])
        seam([on(-.70 + (1.02 + .70) * k / 24, .17, side) for k in range(25)])
        seam([on(-2.0 + (COWL + 2.03) * k / 14, 1.22, side) for k in range(15)])  # bonnet edge
        seam([on(DECK + .02 + (2.28 - DECK) * k / 10, 1.25, side) for k in range(11)])
        for y0, y1 in ((-.55, B1), (B2, C1)):                                  # window seals
            seam([on(y0 + (y1 - y0) * k / 14, LOW, side) for k in range(15)], .006)
            seam([on(y0 + (y1 - y0) * k / 14, HIGH, side) for k in range(15)], .006)
        seam([on(-.62 + (C2 + .62) * k / 22, LOW - .035, side, .003) for k in range(23)], .0055, "MI_Chrome")
        for a in AXLES:                                                         # rolled lip and dark liner of the arch
            lip = []
            for k in range(25):
                t = math.radians(-14 + 208 * k / 24)
                y, z = a + math.cos(t) * ARCH, WHEEL + math.sin(t) * ARCH
                s = (z - sill(y)) / (belt(y) - sill(y))
                lip.append((side * (skin(y, min(max(s, 0), 1))[0] + .002), y, z))
            b.pipe(lip, .011, paint, 8)
            i = slot("MI_PlasticDark")
            v = [[bm.verts.new((x, p[1], p[2])) for p in lip] for x in (side * .60, side * .915)]
            for k in range(24):
                bm.faces.new((v[0][k], v[0][k + 1], v[1][k + 1], v[1][k])).material_index = i
            wheel(b, side * .795, a, side)
        for y in (.17, .92):                                                    # handles
            x, _, z = on(y, .83, side)
            b.pipe([(x - side * .004, y - .085, z), (x + side * .026, y - .065, z + .002), (x + side * .030, y, z + .004), (x + side * .026, y + .065, z + .002), (x - side * .004, y + .085, z)], .010, "MI_Chrome", 8)
        # Mirror: a stalk and a shell with glass in it
        b.pipe([on(-.60, 1.05, side), (side * .99, -.615, .985)], .016, "MI_PlasticDark", 8)
        b.loft([[(side * (1.045 + math.cos(t) * .098 * k), y, 1.015 + math.sin(t) * .066 * k) for t in (2 * math.pi * q / 20 for q in range(20))] for y, k in ((-.700, .45), (-.685, .78), (-.655, .97), (-.61, 1.0), (-.595, .97))], paint)
        b.loft([[(side * (1.045 + math.cos(t) * .088), y, 1.015 + math.sin(t) * .057) for t in (2 * math.pi * q / 20 for q in range(20))] for y in (-.596, -.592)], "MI_Chrome")
        # Lamps behind the clear corner: a housing and two projectors
        for k, x in enumerate((.62, .755)):
            y = -2.235 + k * .06
            b.lathe((side * x, y + .05, .612), [(.020, 0), (.046, -.03), (.050, -.046), (.044, -.046), (.036, -.03), (0, -.02)], "MI_Chrome", 20, (0, 1, 0))
            b.lathe((side * x, y + .02, .612), [(.028, 0), (.026, -.010), (.016, -.018), (0, -.020)], "MI_Bulb", 20, (0, 1, 0))
        b.rbox(*sorted((side * .50, side * .66)), -2.372, -2.34, .375, .425, "MI_Bulb", .012)
        for k in range(2):                                                      # seats
            seat(b, side * .37, -.02 + k * .82, .34)
    # Nose and tail: closed panels carrying grille, plates and bumpers
    for y, s_ in ((-2.36, -1), (2.36, 1)):
        ring = [(skin(y, s)[0], skin(y, s)[1]) for s in (k / 10 for k in range(21))]
        out = [(x, z) for x, z in ring] + [(-x, z) for x, z in ring[::-1][1:]]
        f = bm.faces.new([bm.verts.new((x, y, z)) for x, z in (out if s_ < 0 else out[::-1])])
        f.material_index = slot(paint)
        b.rbox(-.62, .62, *sorted((y - s_ * .02, y + s_ * .022)), .33, .385, "MI_PlasticDark", .02, 3)
        b.rbox(-.155, .155, *sorted((y, y + s_ * .012)), .435 if s_ < 0 else .56, .515 if s_ < 0 else .64, "MI_White", .006)
        b.text("MMR 41" if cab else "KDL 207", (0, y + s_ * .012, .476 if s_ < 0 else .60), .058, .003, "MI_CarBlue", (0, s_), .27)
    b.rbox(-.47, .47, -2.372, -2.352, .54, .628, "MI_PlasticDark", .018, 3)
    for k in range(4):
        b.rbox(-.45, .45, -2.382, -2.366, .550 + k * .019, .557 + k * .019, "MI_Chrome", .003)
    b.pipe([(-.47, -2.374, .635), (0, -2.382, .640), (.47, -2.374, .635)], .007, "MI_Chrome", 8)
    b.lathe((-.52, 2.33, .27), [(.030, 0), (.030, .07), (.024, .07), (.024, .01)], "MI_Chrome", 18, (0, 1, 0))
    # Floor, dash, wheel, shelf
    b.box(-.74, .74, -.95, 1.9, .21, .25, "MI_PlasticDark")
    b.box(-.58, .58, -2.25, 2.25, .22, .30, "MI_PlasticDark")
    b.loft([[(x, y, z) for y, z in ((-.98, .40), (-.55, .42), (-.50, .72), (-.60, .84), (-.95, .885))] for x in (-.80, .80)], "MI_PlasticDark")
    b.rbox(-.16, .16, -.60, -.50, .66, .82, "MI_Screen", .015)
    b.pipe([(.37 + math.cos(t) * .175, -.36 + math.sin(t) * .075, .79 + math.sin(t) * .160) for t in (2 * math.pi * k / 28 for k in range(29))], .014, "MI_Rubber", 8)
    b.tube((.37, -.36, .79), (.37, -.55, .71), .028, "MI_PlasticDark", 12)
    b.box(-.17, .17, -.50, .72, .25, .52, "MI_PlasticDark")
    b.box(-.62, .62, 1.30, 1.82, .80, .84, "MI_PlasticDark")
    for x in (-.32, .30):                                                       # wipers lying on the screen foot
        b.pipe([(x, -.90, .975), (x + .30, -.80, 1.055), (x + .56, -.79, 1.060)], .006, "MI_Rubber", 6)
    if cab:
        b.rbox(-.40, .40, .12, .46, 1.462, 1.485, "MI_PlasticDark", .01)
        b.loft([[(sx * .36 * k, .29 + sy * .11 * k, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, k in ((1.485, 1), (1.60, .96), (1.625, .88))], "MI_SignGold")
        for s_ in (-1, 1):
            b.text("TAXI", (0, .29 + s_ * .108, 1.545), .095, .004, "MI_Rubber", (0, s_))
        for s_ in (-1, 1):
            b.text("CITY CAB  6R41", (s_ * .927, .62, .52), .085, .003, "MI_Rubber", (s_, 0), .62)
            for k in range(12):                                                 # a row of small squares along the door
                y = -.60 + k * .13
                x, z = skin(y, .69)
                b.box(*sorted((s_ * (x - .002), s_ * (x + .003))), y, y + .065, z - .016 + .032 * (k % 2) - .016, z + .032 * (k % 2) - .016 + .016, "MI_Rubber")
    b.pipe([(0, 1.25, 1.33), (0, 1.32, 1.40), (0, 1.36, 1.42)], .012, "MI_PlasticDark", 8, .004)
    return b.finish()


def bus(name="SM_Bus"):
    """12 m city bus: glass with people-sized seats behind it, doors, rounded roof, route sign."""
    b, L, H, W_ = Build(name), 6.0, 3.02, 1.275
    corner = lambda z0, z1, r, n=6: ([(W_ - r + math.cos(a) * r, z1 - r + math.sin(a) * r) for a in (math.pi / 2 * k / n for k in range(n + 1))])  # noqa: E731
    roof = corner(0, H, .26)
    top_ring = [(W_, 2.46)] + roof + [(-x, z) for x, z in roof[::-1]] + [(-W_, 2.46)]
    caps = ((-L, .93, -.06), (-L + .03, .975, -.02), (-L + .10, 1, 0), (L - .10, 1, 0), (L - .03, .975, -.02), (L, .93, -.06))
    b.loft([[(x * k, y, z + (dz if z > 2.6 else 0)) for x, z in top_ring] for y, k, dz in caps], "MI_White")
    b.rbox(-W_, W_, -L, L, .34, 1.16, "MI_White", .05, 3)
    arches = (-3.55, 3.35)
    for s in (-1, 1):
        X = lambda a, c: sorted((s * a, s * c))  # noqa: E731
        doors = (-5.35, .35) if s < 0 else ()                                   # kerb side for right-hand traffic
        posts, y = [-5.72], -5.72
        while y < 5.6:
            y += 1.42
            posts.append(min(y, 5.72))
        for p in posts:
            b.rbox(*X(W_ - .07, W_ + .004), p - .045, p + .045, 1.14, 2.50, "MI_PaintBlack", .01)
        for p, q in zip(posts, posts[1:]):
            b.box(*X(W_ - .022, W_ - .012), p + .045, q - .045, 1.16, 2.46, "MI_GlassTint")
            b.box(*X(W_ - .03, W_ - .002), p + .045, q - .045, 2.02, 2.045, "MI_PaintBlack")
        b.rbox(*X(W_ - .06, W_ + .012), -5.75, 5.75, 1.13, 1.17, "MI_PaintBlack", .008)
        b.box(*X(W_, W_ + .004), -5.9, 5.9, .78, .96, "MI_CarBlue")
        b.box(*X(W_, W_ + .004), -5.9, 5.9, .71, .74, "MI_CarBlue")
        for k in range(9):
            b.rbox(*X(W_ - .002, W_ + .003), -5.8 + k * 1.3, -5.785 + k * 1.3, .38, 1.12, "MI_PaintBlack", .001)
        for d in doors:
            b.box(*X(W_ - .03, W_ + .010), d - .02, d + 1.22, .36, 2.46, "MI_PaintBlack")
            for k in range(2):
                b.box(*X(W_ + .008, W_ + .018), d + .05 + k * .58, d + .55 + k * .58, .50, 2.38, "MI_GlassTint")
                b.pipe([(s * (W_ + .03), d + .50 + k * .16, z) for z in (.95, 1.0, 1.5, 1.55)], .012, "MI_JacketYellow", 8)
        for a in arches:
            lip = [(s * (W_ + .004), a + math.cos(t) * .60, .48 + math.sin(t) * .60) for t in (math.pi * k / 20 for k in range(21))]
            b.pipe(lip, .022, "MI_PaintBlack", 8)
            f = b.bm.faces.new([b.bm.verts.new((s * (W_ + .003), p[1], p[2])) for p in lip])
            f.material_index = b.slot("MI_PlasticDark")
            at, r = (s * 1.02, a, .48), .48
            b.lathe(at, [(.29, -.02), (.40, -.03), (r - .02, 0), (r, .03), (r, .10), (r - .012, .105), (r - .012, .125), (r, .13), (r, .22), (r - .02, .25), (.40, .27), (.30, .262)], "MI_Rubber", 48, (s, 0, 0))
            b.lathe(at, [(.30, .262), (.285, .255), (.27, .19), (.19, .15), (.17, .15), (.16, .24), (.15, .25), (0, .25)], "MI_Steel", 40, (s, 0, 0))
            for k in range(10):
                t = 2 * math.pi * k / 10
                b.lathe((s * 1.17, a + math.cos(t) * .215, .48 + math.sin(t) * .215), [(.016, 0), (.016, .022), (.008, .03), (0, .03)], "MI_Chrome", 6, (s, 0, 0))
        b.pipe([(s * 1.20, -5.96, 2.62), (s * 1.38, -6.16, 2.60), (s * 1.42, -6.20, 2.30)], .018, "MI_PaintBlack", 8)
        b.rbox(s * 1.42 - .11, s * 1.42 + .11, -6.27, -6.17, 1.92, 2.30, "MI_PaintBlack", .035, 3)
        b.box(s * 1.42 - .09, s * 1.42 + .09, -6.168, -6.166, 1.95, 2.27, "MI_Chrome")
        for k, r in enumerate((.075, .06)):
            b.lathe((s * (.98 - k * .19), -L + .01, .74), [(r, .03), (r, -.02), (r * .8, -.03), (0, -.035)], "MI_Bulb", 24, (0, 1, 0))
        b.rbox(s * 1.08 - .07, s * 1.08 + .07, L - .01, L + .012, .95, 1.30, "MI_TailLight", .015)
        b.rbox(s * 1.08 - .07, s * 1.08 + .07, L - .01, L + .012, .80, .93, "MI_Amber", .015)
        for k in range(10):                                                     # seats
            y = -3.0 + k * .88
            if not (s < 0 and -.1 < y < 2.0):
                b.rbox(s * .72 - .42, s * .72 + .42, y - .22, y + .22, .82, .90, "MI_CarBlue", .03)
                b.rbox(s * .72 - .42, s * .72 + .42, y + .18, y + .25, .88, 1.42, "MI_CarBlue", .03)
        b.pipe([(s * .42, -5.0, 2.28), (s * .42, 5.4, 2.28)], .017, "MI_Chrome", 8)
        for k in range(5):
            b.tube((s * .32, -3.4 + k * 2, .72), (s * .32, -3.4 + k * 2, 2.72), .017, "MI_JacketYellow", 10)
        b.box(*X(.9, 1.0), -5.3, 5.5, 2.66, 2.70, "MI_WindowCool")
    # Front
    b.loft([[(x, y, z) for x, z in ((-1.16, 1.02), (1.16, 1.02), (1.14, 2.38), (-1.14, 2.38))] for y in (-L - .006, -L + .004)], "MI_PaintBlack", False)
    b.loft([[(x, y, z) for x, z in ((-1.10, 1.08), (-.02, 1.08), (-.02, 2.32), (-1.08, 2.32))] for y in (-L - .012, -L - .008)], "MI_GlassTint", False)
    b.loft([[(x, y, z) for x, z in ((.02, 1.08), (1.10, 1.08), (1.08, 2.32), (.02, 2.32))] for y in (-L - .012, -L - .008)], "MI_GlassTint", False)
    b.rbox(-.98, .98, -L - .012, -L + .05, 2.46, 2.80, "MI_PaintBlack", .02)
    b.text("41  CROSSTOWN", (0, -L - .012, 2.63), .21, .006, "MI_SignGold", (0, -1), 1.8)
    b.rbox(-1.22, 1.22, -L - .07, -L + .05, .30, .56, "MI_PaintBlack", .05, 3)
    for x in (-.55, .55):
        b.pipe([(x - .1, -L - .03, 1.10), (x + .28, -L - .03, 1.55), (x + .34, -L - .025, 2.05)], .010, "MI_Rubber", 6)
    # Back
    b.rbox(-.95, .95, L - .02, L + .012, 1.55, 2.40, "MI_PaintBlack", .04, 3)
    for k in range(9):
        b.rbox(-.75, .75, L, L + .016, .62 + k * .075, .655 + k * .075, "MI_PlasticDark", .006)
    b.rbox(-1.22, 1.22, L - .05, L + .07, .30, .54, "MI_PaintBlack", .05, 3)
    b.text("4107", (.62, L + .004, 2.62), .15, .004, "MI_CarBlue", (0, 1))
    for y0, y1, h in ((-2.6, -.4, .22), (2.2, 4.8, .28)):                       # roof machinery
        b.rbox(-.85, .85, y0, y1, H - .02, H + h, "MI_White", .07, 3)
        for k in range(8):
            b.box(-.70, .70, y0 + .25 + k * .2, y0 + .33 + k * .2, H + h - .002, H + h + .006, "MI_PlasticDark")
    b.box(-1.2, 1.2, -5.9, 5.9, .66, .72, "MI_PlasticDark")
    return b.finish()
