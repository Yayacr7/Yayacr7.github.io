"""Furniture and belongings: everything that stands in a room you can walk into. Metres.

Every piece is built at the origin with its front toward -y and its feet at z 0. put() sets it down in a room.
No brands. Paper things (posters, letters, labels) come from Art/Textures/paper_cells.json through city.py.
"""
import math
import random

import bpy  # first
import bmesh
from mathutils import Matrix, Vector, noise

BOOKS = ("MI_ClothRed", "MI_Linen", "MI_CarBlue", "MI_ClothGreen", "MI_KnitMustard", "MI_WoodDark", "MI_CarSand", "MI_TrouserBrown")


def put(b, piece, x, y, z=0.0, yaw=0.0, *a, **k):
    room, soft = b.bm, b.soft
    b.bm, b.soft = bmesh.new(), True
    piece(b, *a, **k)
    b.bm.transform(Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(yaw), 4, "Z"))
    me = bpy.data.meshes.new("piece")
    b.bm.to_mesh(me)
    b.bm.free()
    b.bm, b.soft = room, soft
    room.from_mesh(me)
    bpy.data.meshes.remove(me)


def cushion(b, c, size, mat, square=.35, crease=.010, seed=0, sag=0.0, n=(40, 18)):
    """A stuffed shape: soft corners, small creases, a dip where people sit."""
    i, rows = b.slot(mat), []
    pw = lambda v, e: math.copysign(abs(v) ** e, v)  # noqa: E731
    for q in range(n[1] + 1):
        v = -math.pi / 2 + math.pi * q / n[1]
        row = []
        for k in range(1 if q in (0, n[1]) else n[0]):
            u = 2 * math.pi * k / n[0]
            p = Vector((pw(math.cos(v), square) * pw(math.cos(u), square), pw(math.cos(v), square) * pw(math.sin(u), square), pw(math.sin(v), square * 1.6)))
            w = noise.noise(p * 2.6 + Vector((seed, 0, 0))) * crease + noise.noise(p * 7 + Vector((0, seed, 0))) * crease * .45
            r = Vector((p.x * size[0] / 2, p.y * size[1] / 2, p.z * size[2] / 2)) * (1 + w / min(size) * 1.5)
            if sag and p.z > 0:
                r.z -= sag * max(0, 1 - (p.x ** 2 + p.y ** 2) * .8)
            row.append(b.bm.verts.new(Vector(c) + r))
        rows.append(row)
    for a, d in zip(rows, rows[1:]):
        for k in range(n[0]):
            j = (k + 1) % n[0]
            f = [a[0], d[j], d[k]] if len(a) == 1 else [a[k], a[j], d[0]] if len(d) == 1 else [a[k], a[j], d[j], d[k]]
            f = b.bm.faces.new(f)
            f.material_index, f.smooth = i, True


def cloth(b, x0, x1, y0, y1, height, mat, n=(40, 40), thick=.006):
    """A sheet of cloth lying over things. height(x, y) gives its top."""
    i = b.slot(mat)
    for off in (0, -thick):
        g = [[b.bm.verts.new((x0 + (x1 - x0) * u / n[0], y0 + (y1 - y0) * v / n[1], height(x0 + (x1 - x0) * u / n[0], y0 + (y1 - y0) * v / n[1]) + off)) for u in range(n[0] + 1)] for v in range(n[1] + 1)]
        for a, d in zip(g, g[1:]):
            for k in range(n[0]):
                f = b.bm.faces.new((a[k], a[k + 1], d[k + 1], d[k]))
                f.material_index, f.smooth = i, True


def panel_door(b, x0, x1, y, z0, z1, mat, handle=None, knob="MI_Brass"):
    """A cabinet door with a sunk panel, standing on the face y and coming toward -y."""
    f, t = min(.055, (z1 - z0) * .28), .020
    g = .0025
    x0, x1, z0, z1 = x0 + g, x1 - g, z0 + g, z1 - g
    b.box(x0, x1, y - t * .55, y, z0, z1, mat)
    for a in ((x0, x0 + f, z0, z1), (x1 - f, x1, z0, z1), (x0 + f, x1 - f, z0, z0 + f), (x0 + f, x1 - f, z1 - f, z1)):
        b.rbox(a[0], a[1], y - t, y - t * .5, a[2], a[3], mat, .003, 2)
    if handle == "bar":
        c, z = (x0 + x1) / 2, (z0 + z1) / 2
        b.pipe([(c - .055, y - t, z), (c - .055, y - t - .022, z), (c - .048, y - t - .028, z), (c + .048, y - t - .028, z), (c + .055, y - t - .022, z), (c + .055, y - t, z)], .0045, knob, 10)
    elif handle:
        x, z = handle
        b.lathe((x, y - t, z), [(.006, 0), (.005, .010), (.012, .016), (.014, .022), (.010, .028), (0, .030)], knob, 18, (0, -1, 0))


def tap(b, x, y, z):
    b.lathe((x, y, z), [(.030, 0), (.030, .006), (.018, .014), (.015, .06), (.015, .08)], "MI_Chrome", 24)
    b.pipe([(x, y, z + .07), (x, y, z + .20), (x, y - .02, z + .255), (x, y - .07, z + .275), (x, y - .13, z + .260), (x, y - .15, z + .215)], .010, "MI_Chrome", 14)
    for s in (-1, 1):
        b.lathe((x + s * .10, y, z), [(.022, 0), (.020, .010), (.012, .018), (.012, .040)], "MI_Chrome", 20)
        for k in range(4):
            a = k * math.pi / 2 + .5
            b.tube((x + s * .10, y, z + .042), (x + s * .10 + math.cos(a) * .026, y + math.sin(a) * .026, z + .046), .005, "MI_Chrome", 8)


def sink(b, x, y, z, w=.60, d=.40):
    rim = lambda ww, dd, zz, e=.22: [(x + math.copysign(abs(math.cos(a)) ** e, math.cos(a)) * ww / 2, y + math.copysign(abs(math.sin(a)) ** e, math.sin(a)) * dd / 2, zz) for a in (i * math.pi / 24 for i in range(48))]  # noqa: E731
    b.loft([rim(w, d, z), rim(w + .03, d + .03, z + .004), rim(w + .025, d + .025, z + .008), rim(w - .02, d - .02, z + .006), rim(w - .04, d - .04, z - .01), rim(w - .07, d - .07, z - .15), rim(w - .16, d - .16, z - .165)], "MI_Chrome")
    b.lathe((x, y, z - .164), [(.030, 0), (.030, .003), (.018, .001)], "MI_Metal", 20)


def stove(b, w=.56, d=.62):
    """Old gas cooker with four burners, an oven window and a clock that stopped."""
    m = "MI_Enamel"
    b.rbox(-w / 2, w / 2, -d / 2, d / 2, .06, .90, m, .018, 3)
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.lathe((sx * (w / 2 - .06), sy * (d / 2 - .06), 0), [(.022, 0), (.018, .06)], "MI_Metal", 12)
    b.rbox(-w / 2 + .02, w / 2 - .02, -d / 2 - .028, -d / 2 + .002, .22, .70, m, .012, 3)
    b.rbox(-w / 2 + .10, w / 2 - .10, -d / 2 - .031, -d / 2 - .02, .33, .57, "MI_Pupil", .008, 2)
    b.pipe([(-w / 2 + .07, -d / 2 - .025, .655), (-w / 2 + .07, -d / 2 - .058, .660), (w / 2 - .07, -d / 2 - .058, .660), (w / 2 - .07, -d / 2 - .025, .655)], .009, "MI_Chrome", 12)
    b.rbox(-w / 2 + .02, w / 2 - .02, -d / 2 - .020, -d / 2 + .002, .08, .20, m, .010, 2)
    for k in range(5):
        x = -w / 2 + .08 + k * (w - .16) / 4
        b.lathe((x, -d / 2, .80), [(.026, 0), (.026, .006), (.019, .010), (.018, .028), (.012, .031), (0, .031)], "MI_Rubber", 24, (0, -1, 0))
        b.box(x - .0025, x + .0025, -d / 2 - .0335, -d / 2 - .030, .802, .817, "MI_White")
    b.rbox(-w / 2, w / 2, d / 2 - .05, d / 2, .88, 1.10, m, .015, 3)
    b.lathe((0, d / 2 - .05, 1.01), [(.05, 0), (.05, .006), (.044, .008), (.044, .004), (0, .004)], "MI_Chrome", 32, (0, -1, 0))
    b.tube((0, d / 2 - .056, 1.01), (.018, d / 2 - .056, 1.035), .0018, "MI_Pupil", 6)
    b.tube((0, d / 2 - .056, 1.01), (-.012, d / 2 - .056, 1.0), .0022, "MI_Pupil", 6)
    for sx in (-1, 1):
        for y in (-.15, .13):
            c = (sx * .135, y)
            b.lathe((*c, .90), [(.085, 0), (.085, .004), (.060, .002), (.045, .002), (.045, .014), (.030, .018), (0, .018)], "MI_Metal", 28)
            for k in range(4):
                a = k * math.pi / 2 + math.pi / 4
                p, q = Vector((*c, .926)) + Vector((math.cos(a), math.sin(a), 0)) * .025, Vector((*c, .926)) + Vector((math.cos(a), math.sin(a), 0)) * .110
                b.pipe([p, q, q - Vector((0, 0, .024))], .0055, "MI_Metal", 8)
            b.pipe([Vector((*c, .926)) + Vector((math.cos(a), math.sin(a), 0)) * .070 for a in (i * math.pi / 14 for i in range(29))], .0045, "MI_Metal", 8)


def kettle(b, mat="MI_PlasticRed"):
    b.lathe((0, 0, 0), [(0, 0), (.095, 0), (.102, .012), (.104, .035), (.096, .080), (.070, .118), (.045, .130), (.045, .134), (.040, .140), (.012, .148), (.007, .155), (.012, .164), (.010, .176), (0, .180)], mat, 40)
    b.pipe([(.085, 0, .060), (.120, 0, .085), (.142, 0, .125), (.156, 0, .140)], .020, mat, 16, .011)
    b.pipe([(-.070, 0, .115), (-.078, 0, .185), (-.045, 0, .235), (.015, 0, .240), (.060, 0, .200), (.062, 0, .125)], .005, "MI_Chrome", 10)
    b.pipe([(-.050, 0, .231), (-.012, 0, .244), (.026, 0, .234)], .011, "MI_WoodDark", 14)


def mug(b, mat="MI_Enamel", full=False, r=.040, h=.092):
    b.lathe((0, 0, 0), [(0, .002), (r * .80, 0), (r * .93, .004), (r, .014), (r, h - .003), (r - .0015, h), (r - .0045, h - .002), (r - .005, .010), (0, .008)], mat, 40)
    b.pipe([(r - .003, 0, h * .80), (r + .016, 0, h * .84), (r + .028, 0, h * .68), (r + .028, 0, h * .44), (r + .015, 0, h * .24), (r - .003, 0, h * .25)], .0052, mat, 12)
    if full:
        b.lathe((0, 0, h - .012), [(0, 0), (r - .005, 0), (r - .0048, .0015)], "MI_Coffee", 40)


def bottle(b, mat, h=.24, r=.034, cap="MI_Metal"):
    b.lathe((0, 0, 0), [(0, .004), (r * .9, 0), (r, .008), (r, h * .60), (r * .85, h * .68), (r * .38, h * .80), (r * .36, h * .94)], mat, 24)
    b.lathe((0, 0, h * .93), [(r * .44, 0), (r * .44, h * .07), (0, h * .07)], cap, 20)


def plate_rack(b):
    b.rbox(-.20, .20, -.13, .13, 0, .012, "MI_WoodDark", .004)
    for k in range(9):
        x = -.16 + k * .04
        for y in (-.09, .09):
            b.tube((x, y, .01), (x, y, .12), .004, "MI_WoodDark", 8)
    for k in range(5):
        r = .118 if k < 3 else .085
        b.lathe((-.14 + k * .04, 0, .02 + r), [(0, .004), (r * .6, .003), (r * .68, .006), (r, .018), (r - .001, .021), (r * .66, .010), (0, .008)], "MI_Enamel", 40, (1, .10, 0))


def kitchen(b, w, paint, top, stove_at=None, sink_at=None, wall=True, seed=1, shelf_h=(1.55, 2.20)):
    """A run of real cabinets. Back edge at y 0, front at y -.68. x from 0 to w."""
    rnd = random.Random(seed)
    gaps = [(stove_at - .29, stove_at + .29)] if stove_at else []
    runs = [(0, gaps[0][0]), (gaps[0][1], w)] if gaps else [(0, w)]
    for x0, x1 in runs:
        if x1 - x0 < .2:
            continue
        b.box(x0, x1, -.66, 0, .10, .90, paint)
        b.box(x0 + .02, x1 - .02, -.60, -.02, 0, .10, "MI_Metal")
        n = max(1, round((x1 - x0) / .52))
        for k in range(n):
            a, c = x0 + (x1 - x0) * k / n, x0 + (x1 - x0) * (k + 1) / n
            panel_door(b, a, c, -.66, .74, .895, paint, "bar")
            panel_door(b, a, c, -.66, .11, .735, paint, (c - .06 if k % 2 == 0 else a + .06, .66))
        holes = (sink_at - .29, sink_at + .29) if sink_at and x0 < sink_at < x1 else None
        for p, q, y0, y1 in ([(x0, x1, -.71, 0)] if not holes else [(x0, holes[0], -.71, 0), (holes[1], x1, -.71, 0), (*holes, -.71, -.535), (*holes, -.155, 0)]):
            b.box(p, q, y0 + .012, y1, .90, .94, top)
        b.tube((x0, -.698, .92), (x1, -.698, .92), .020, top, 14)
    if sink_at:
        sink(b, sink_at, -.345, .938)
        tap(b, sink_at, -.09, .94)
        cushion(b, (sink_at - .22, -.09, .957), (.09, .06, .032), "MI_JacketYellow", .5, .004, 3, n=(24, 10))
        put(b, bottle, sink_at + .22, -.09, .94, 0, "MI_PlasticGreen", .19, .028, "MI_White")
    if stove_at:
        put(b, stove, stove_at, -.33)
        put(b, kettle, stove_at - .135, -.20, .932, 25)
    if wall:
        for r in range(5):                                                      # tiles, one row shifted
            x = -.08 * (r % 2)
            while x < w - .01:
                p, q = max(x + .0015, 0), min(x + .1585, w)
                if q - p > .01:
                    b.box(p, q, -.010 - rnd.uniform(0, .0012), 0, .945 + r * .080, .945 + r * .080 + .077, "MI_Tile")
                x += .16
        lo, hi = shelf_h
        b.box(0, w, -.33, 0, lo, hi, paint)
        n = max(2, round(w / .46))
        for k in range(n):
            a, c = w * k / n, w * (k + 1) / n
            panel_door(b, a, c, -.33, lo + .005, hi - .005, paint, (c - .05 if k % 2 == 0 else a + .05, lo + .09))
        b.box(-.01, w + .01, -.36, 0, hi, hi + .03, paint)
    for k in range(4):                                                          # mugs on hooks under the cupboard
        x = .20 + k * .11
        if wall and x < w - .1:
            b.pipe([(x, -.17, shelf_h[0]), (x, -.17, shelf_h[0] - .025), (x, -.155, shelf_h[0] - .032), (x, -.145, shelf_h[0] - .022)], .0022, "MI_Brass", 8)
            put(b, mug, x + .0, -.215, shelf_h[0] - .125, 90, ("MI_Enamel", "MI_PlasticRed", "MI_PlasticGreen", "MI_Tile")[k], r=.036, h=.082)
    put(b, plate_rack, min(w - .3, (sink_at or .3) + .62), -.22, .94, 0)
    x = .16 if not stove_at or stove_at > .7 else w - .2
    for k, (m, h, r) in enumerate((("MI_GlassBrown", .27, .032), ("MI_PlasticGreen", .22, .030), ("MI_Enamel", .15, .045))):
        put(b, bottle, x + k * .085, -.10 - .03 * (k % 2), .94, 0, m, h, r)
    b.rbox(x - .06, x + .24, -.46, -.26, .94, .958, "MI_WoodFloor", .006)       # chopping board
    b.lathe((x + .02, -.36, .958), [(0, 0), (.02, .002), (.034, .025), (.030, .05), (.012, .060), (0, .056)], "MI_PlasticRed", 20)
    b.box(w * .5 - .10, w * .5 + .10, -.742, -.733, .42, .86, "MI_Linen")       # tea towel over a handle


def fridge(b, w=.66, d=.66, h=1.74):
    m = "MI_Enamel"
    b.rbox(-w / 2, w / 2, -d / 2 + .05, d / 2, .05, h, m, .045, 4)
    for z0, z1 in ((.10, h * .68), (h * .69, h - .01)):
        b.rbox(-w / 2 + .003, w / 2 - .003, -d / 2 - .01, -d / 2 + .045, z0, z1, m, .030, 4)
        c = z1 - .14 if z0 < .5 else z0 + .13
        b.pipe([(-w / 2 + .07, -d / 2 - .01, c + .10), (-w / 2 + .07, -d / 2 - .045, c + .09), (-w / 2 + .07, -d / 2 - .050, c), (-w / 2 + .07, -d / 2 - .045, c - .09), (-w / 2 + .07, -d / 2 - .01, c - .10)], .010, "MI_Chrome", 12)
    b.box(-w / 2 + .04, w / 2 - .04, -d / 2 + .02, d / 2 - .05, 0, .06, "MI_Rubber")
    rnd = random.Random(8)
    for k in range(5):                                                          # notes under magnets
        x, z, a = rnd.uniform(-.08, .22), rnd.uniform(.62, 1.05), rnd.uniform(-.12, .12)
        s, t = rnd.uniform(.05, .08), rnd.uniform(.05, .09)
        q = [(x + (u * math.cos(a) - v * math.sin(a)), -d / 2 - .0125 - .004 * (v < 0), z + u * math.sin(a) + v * math.cos(a)) for u, v in ((-s, -t), (s, -t), (s, t), (-s, t))]
        f = b.bm.faces.new([b.bm.verts.new(p) for p in q])
        f.material_index = b.slot(("MI_White", "MI_KnitMustard", "MI_Linen")[k % 3])
        b.lathe((x, -d / 2 - .012, z + t * .8), [(.012, 0), (.012, .005), (0, .006)], ("MI_PlasticRed", "MI_CarBlue", "MI_PlasticGreen")[k % 3], 16, (0, -1, 0))


def armchair(b, mat="MI_Upholstery", throw="MI_KnitMustard"):
    """Faces -y. .95 wide, .90 deep, 1.12 high: the chair somebody has sat in for thirty years."""
    b.rbox(-.40, .40, -.36, .40, .15, .30, mat, .035, 3)
    cushion(b, (0, -.07, .375), (.66, .72, .20), mat, .30, .012, 2, .035)
    cushion(b, (0, .33, .74), (.72, .22, .78), mat, .32, .016, 5)
    for s in (-1, 1):
        cushion(b, (s * .395, -.01, .40), (.17, .80, .46), mat, .30, .010, 7 + s)
        b.pipe([(s * .395, -.405, .20), (s * .395, -.418, .40), (s * .395, -.405, .60)], .006, mat, 8)   # piping
        cushion(b, (s * .30, .27, .82), (.13, .22, .40), mat, .38, .010, 9 + s, n=(24, 14))              # wings
        for y in (-.32, .36):
            b.lathe((s * .33, y, 0), [(.014, 0), (.016, .02), (.024, .05), (.030, .11), (.026, .16)], "MI_WoodDark", 16)
    for k in range(6):                                                          # buttons
        b.lathe((-.16 + (k % 3) * .16, .215, .72 + (k // 3) * .17), [(.013, 0), (.012, .006), (0, .008)], mat, 14, (0, -1, 0))
    if throw:                                                                   # a knitted throw over one arm
        cloth(b, .28, .52, -.24, .16, lambda x, y: .652 - .30 * max(0, abs(x - .395) - .055) ** .8 * 2.4 + .006 * math.sin(y * 42) * (abs(x - .395) > .05), throw, (22, 34), .008)


def chair(b, seat="MI_Linen"):
    """A kitchen chair with a ladder back."""
    for sx in (-1, 1):
        b.lathe((sx * .18, -.17, 0), [(.012, 0), (.016, .06), (.013, .10), (.019, .25), (.017, .43)], "MI_WoodDark", 14)
        b.pipe([(sx * .17, .20, 0), (sx * .17, .18, .44), (sx * .165, .20, .70), (sx * .155, .245, .95)], .016, "MI_WoodDark", 12, .012)
        b.tube((sx * .18, -.16, .16), (sx * .17, .19, .16), .009, "MI_WoodDark", 10)
    b.tube((-.18, -.17, .22), (.18, -.17, .22), .009, "MI_WoodDark", 10)
    b.rbox(-.215, .215, -.215, .205, .425, .452, "MI_WoodDark", .010, 3)
    cushion(b, (0, -.01, .468), (.37, .37, .045), seat, .35, .005, 4, .008, (32, 10))
    for z in (.62, .76, .90):
        b.prism([(-.150, .205 + (z - .6) * .13), (-.075, .222 + (z - .6) * .13), (.075, .222 + (z - .6) * .13), (.150, .205 + (z - .6) * .13), (.150, .218 + (z - .6) * .13), (.075, .235 + (z - .6) * .13), (-.075, .235 + (z - .6) * .13), (-.150, .218 + (z - .6) * .13)], "z", z - .022, z + .022, "MI_WoodDark")


def table(b, w, d, h=.74, mat="MI_WoodDark", drawer=True):
    b.rbox(-w / 2, w / 2, -d / 2, d / 2, h - .032, h, mat, .009, 3)
    for s in (-1, 1):
        b.box(-w / 2 + .05, w / 2 - .05, s * (d / 2 - .055) - .009, s * (d / 2 - .055) + .009, h - .125, h - .032, mat)
        b.box(s * (w / 2 - .055) - .009, s * (w / 2 - .055) + .009, -d / 2 + .05, d / 2 - .05, h - .125, h - .032, mat)
        for t in (-1, 1):
            b.box(s * (w / 2 - .055) - .027, s * (w / 2 - .055) + .027, t * (d / 2 - .055) - .027, t * (d / 2 - .055) + .027, h - .16, h - .032, mat)
            b.lathe((s * (w / 2 - .055), t * (d / 2 - .055), 0), [(.012, 0), (.017, .03), (.014, .06), (.019, .20), (.026, h - .24), (.018, h - .21), (.027, h - .18), (.027, h - .155)], mat, 20)
    if drawer:
        panel_door(b, -.16, .16, -d / 2 + .046, h - .118, h - .040, mat, (0, h - .079))


def radio(b, w=.46, d=.24, h=.30, lit=False):
    """A valve radio with a rounded top. Front toward -y."""
    out = [(-w / 2, 0), (w / 2, 0)] + [(w / 2 - .07 + .07 * math.cos(a), h - .07 + .07 * math.sin(a)) for a in (i * math.pi / 16 for i in range(9))] + [(-w / 2 + .07 - .07 * math.sin(a), h - .07 + .07 * math.cos(a)) for a in (i * math.pi / 16 for i in range(9))]
    b.prism(out, "y", -d / 2, d / 2, "MI_WoodPolished")
    b.rbox(-w / 2 + .03, w * .16, -d / 2 - .004, -d / 2 + .004, .04, h - .04, "MI_Linen", .012, 3)
    for k in range(9):
        x = -w / 2 + .052 + k * (w * .66 - .075) / 8
        b.rbox(x - .003, x + .003, -d / 2 - .012, -d / 2, .035, h - .035, "MI_WoodPolished", .002)
    b.rbox(w * .20, w / 2 - .03, -d / 2 - .006, -d / 2, h * .50, h - .045, "MI_Brass", .006, 3)
    b.rbox(w * .215, w / 2 - .038, -d / 2 - .008, -d / 2 - .003, h * .535, h - .055, "MI_Bulb" if lit else "MI_CarSand", .004, 2)
    for k in range(9):
        x = w * .235 + k * (w * .235 - .036) / 8
        b.box(x - .0008, x + .0008, -d / 2 - .0088, -d / 2 - .0078, h * .56, h * .56 + (.022 if k % 2 else .034), "MI_Pupil")
    b.box(w * .30, w * .305, -d / 2 - .0095, -d / 2 - .0078, h * .55, h - .06, "MI_PlasticRed")
    for x in (w * .25, w * .40):
        b.lathe((x, -d / 2, h * .26), [(.026, 0), (.026, .004), (.020, .007), (.019, .024), (.015, .027), (0, .027)], "MI_WoodDark", 28, (0, -1, 0), wobble=lambda k, z: 1 + .03 * (k % 2) * (z > .006))
        b.lathe((x, -d / 2, h * .26), [(.030, 0), (.030, .002), (.024, .003)], "MI_Brass", 28, (0, -1, 0))
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.lathe((sx * (w / 2 - .05), sy * (d / 2 - .04), -.008), [(.012, 0), (.012, .010)], "MI_Rubber", 12)


def oxygen(b):
    """The machine that breathes for Posy: rounded plastic, vents, a flow tube, a bottle of water, castors. Front toward -x of the room (-y here)."""
    b.rbox(-.225, .225, -.175, .175, .06, .68, "MI_Enamel", .045, 4)
    b.rbox(-.19, .19, -.182, -.168, .40, .60, "MI_Rubber", .012, 3)
    b.rbox(-.17, -.04, -.186, -.178, .48, .58, "MI_Screen", .006, 2)
    b.lathe((.03, -.182, .53), [(.020, 0), (.019, .014), (0, .015)], "MI_PlasticGreen", 24, (0, -1, 0))
    b.tube((.12, -.192, .43), (.12, -.192, .58), .012, "MI_GlassTint", 18)
    b.lathe((.12, -.192, .50), [(0, 0), (.008, .004), (.008, .012), (0, .016)], "MI_Pupil", 14)
    for k in range(9):
        b.rbox(-.15, .15, -.181, -.172, .13 + k * .022, .139 + k * .022, "MI_Rubber", .002)
    b.pipe([(-.14, 0, .67), (-.14, 0, .725), (-.10, 0, .74), (.10, 0, .74), (.14, 0, .725), (.14, 0, .67)], .013, "MI_Rubber", 12)
    b.lathe((-.12, -.22, .24), [(0, 0), (.042, 0), (.045, .01), (.045, .12), (.030, .14)], "MI_GlassTint", 24)
    b.lathe((-.12, -.22, .245), [(0, 0), (.040, 0), (.040, .075), (0, .075)], "MI_CurtainGlass", 24)
    b.lathe((-.12, -.22, .38), [(.033, 0), (.033, .022), (.010, .026), (.008, .045)], "MI_PlasticGreen", 20)
    b.pipe([(-.12, -.22, .42), (-.14, -.26, .46), (-.24, -.33, .40), (-.34, -.38, .16), (-.42, -.46, .02), (-.52, -.62, .012), (-.62, -.80, .012), (-.70, -.88, .05), (-.74, -.88, .35), (-.78, -.84, .64), (-.84, -.90, .66)], .0042, "MI_GlassTint", 10)
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.lathe((sx * .17 - .012, sy * .12, .028), [(.028, 0), (.028, .024)], "MI_Rubber", 18, (1, 0, 0))


def floor_lamp(b, lit=True):
    b.lathe((0, 0, 0), [(0, 0), (.15, 0), (.155, .008), (.13, .022), (.03, .034), (.014, .05), (.011, .60), (.020, .62), (.020, .64), (.011, .66), (.011, 1.40), (.018, 1.42), (.018, 1.46)], "MI_Brass", 32)
    pleat = lambda k, z: 1 + .018 * (k % 2)  # noqa: E731
    b.lathe((0, 0, 1.42), [(.225, 0), (.140, .32)], "MI_Bulb" if lit else "MI_Linen", 72, wobble=pleat)
    b.lathe((0, 0, 1.415), [(.229, 0), (.229, .012), (.224, .012)], "MI_KnitMustard", 48)
    b.lathe((0, 0, 1.735), [(.143, 0), (.143, .010), (.138, .010)], "MI_KnitMustard", 48)
    b.pipe([(.05, 0, 1.40), (.05, 0, 1.30)], .0016, "MI_Brass", 6)
    b.lathe((.05, 0, 1.285), [(0, 0), (.006, .004), (.004, .016), (0, .018)], "MI_Brass", 12)


def row_of_books(b, x0, x1, y0, z, rnd, tall=(.17, .28), deep=.17, gaps=.10):
    x = x0
    while x < x1 - .02:
        w, h = rnd.uniform(.016, .045), rnd.uniform(*tall)
        if x + w > x1:
            break
        if rnd.random() < gaps:                                                 # a leaning one after a gap
            x += .03
        m, d = rnd.choice(BOOKS), deep * rnd.uniform(.8, 1)
        b.rbox(x, x + w * .96, y0, y0 + d, z, z + h, m, min(.004, w * .2), 1)
        b.box(x + .002, x + w * .96 - .002, y0 + .006, y0 + d - .002, z + h - .002, z + h + .0012, "MI_White")
        if rnd.random() < .6:                                                   # a band on the spine
            b.box(x + .001, x + w * .95, y0 - .0008, y0 + .002, z + h * .72, z + h * .78, rnd.choice(("MI_Brass", "MI_Linen", "MI_White")))
        x += w


def bookcase(b, w, d, h, seed=77, shelves=5):
    """Back at y d/2, books toward -y, with the odd photograph, clock and pot among them."""
    rnd, m = random.Random(seed), "MI_WoodDark"
    for x in (-w / 2, w / 2 - .024):
        b.rbox(x, x + .024, -d / 2, d / 2, 0, h, m, .004)
    b.box(-w / 2, w / 2, d / 2 - .010, d / 2, 0, h, m)
    b.rbox(-w / 2 - .015, w / 2 + .015, -d / 2 - .015, d / 2, h - .028, h, m, .008, 3)
    b.box(-w / 2, w / 2, -d / 2 + .02, d / 2, 0, .08, m)
    step = (h - .12) / shelves
    for s in range(shelves):
        z = .08 + s * step
        b.box(-w / 2 + .02, w / 2 - .02, -d / 2 + .006, d / 2, z, z + .022, m)
        z += .022
        x = -w / 2 + .035
        while x < w / 2 - .12:
            run = min(rnd.uniform(.25, .8), w / 2 - .035 - x)
            row_of_books(b, x, x + run, -d / 2 + rnd.uniform(.02, .05), z, rnd, (.16, min(.28, step - .05)))
            x += run
            if x < w / 2 - .22 and rnd.random() < .75:
                k = rnd.random()
                if k < .35:
                    put(b, frame, x + .09, -d / 2 + .10, z, rnd.uniform(-14, 14), .13, .17, "MI_CarSand", stand=True)
                elif k < .60:
                    put(b, pot, x + .09, -d / 2 + .13, z, 0, .06, .11, seed + s)
                elif k < .80:
                    b.lathe((x + .09, -d / 2 + .12, z), [(0, 0), (.05, 0), (.052, .01), (.035, .06), (.045, .10), (.030, .15), (.022, .19), (.028, .21)], "MI_CarBlue", 28)
                else:
                    put(b, clock, x + .09, -d / 2 + .11, z, 0)
                x += .19


def frame(b, w, h, fill="MI_Linen", wood="MI_WoodDark", stand=False):
    """A picture frame with a mount. Standing ones lean back a little; hung ones have their back at y 0."""
    f = max(.012, w * .09)
    for a in ((-w / 2, -w / 2 + f, 0, h), (w / 2 - f, w / 2, 0, h), (-w / 2, w / 2, 0, f), (-w / 2, w / 2, h - f, h)):
        b.rbox(a[0], a[1], -.020, 0, a[2], a[3], wood, .004, 2)
    b.box(-w / 2 + f, w / 2 - f, -.008, -.002, f, h - f, "MI_White")
    m = f + w * .10
    b.box(-w / 2 + m, w / 2 - m, -.009, -.0075, m, h - m, fill)
    if stand:
        for v in b.bm.verts:  # put() gives every piece a mesh of its own, so this is only the frame
            v.co.y += v.co.z * .22
        b.box(-.012, .012, .01, .05, 0, h * .6, wood)


def clock(b):
    b.lathe((0, .03, .055), [(.055, 0), (.058, .006), (.058, .045), (.050, .050), (.050, .044), (0, .044)], "MI_Brass", 40, (0, -1, 0))
    b.lathe((0, -.013, .055), [(0, 0), (.048, 0)], "MI_White", 40, (0, -1, 0))
    for a, r, t in ((.6, .028, .0018), (2.3, .038, .0013)):
        b.tube((0, -.015, .055), (math.sin(a) * r, -.015, .055 + math.cos(a) * r), t, "MI_Pupil", 6)
    for s in (-1, 1):
        b.tube((s * .03, .01, .012), (s * .042, .01, 0), .005, "MI_Brass", 8)


def pot(b, r=.10, h=.16, seed=0, leaves=18, tall=.34):
    b.lathe((0, 0, 0), [(0, 0), (r * .70, 0), (r * .92, h * .82), (r * 1.06, h * .82), (r * 1.06, h), (r * .95, h), (r * .92, h * .90), (0, h * .88)], "MI_Terracotta", 32)
    rnd, i = random.Random(seed), b.slot("MI_Foliage")
    for k in range(leaves):
        a, ln, lean = rnd.uniform(0, 6.283), tall * rnd.uniform(.55, 1), rnd.uniform(.25, .9)
        d, up = Vector((math.cos(a), math.sin(a), 0)), Vector((0, 0, 1))
        side, rows, wide = d.cross(up), [], r * rnd.uniform(.16, .28)
        for q in range(8):
            t = q / 7
            c = Vector((0, 0, h * .85)) + d * ln * lean * t + up * ln * (t - .55 * lean * t * t)
            w = wide * math.sin(math.pi * min(1, .12 + t * .88)) + .0008
            rows.append([b.bm.verts.new(c - side * w + up * w * .35), b.bm.verts.new(c), b.bm.verts.new(c + side * w + up * w * .35)])
        for p, c in zip(rows, rows[1:]):
            for j in (0, 1):
                f = b.bm.faces.new((p[j], p[j + 1], c[j + 1], c[j]))
                f.material_index, f.smooth = i, True


def rug(b, w, d, base="MI_RugRed", line="MI_Linen", inner="MI_CarBlue"):
    """A woven rug with borders, a row of diamonds and a fringe at both ends."""
    b.rbox(-w / 2, w / 2, -d / 2, d / 2, 0, .010, base, .004, 2)
    for k, (e, t, m) in enumerate(((.07, .03, line), (.16, .015, inner), (.22, .010, line))):
        z = .0102 + k * .0002
        for a in ((-w / 2 + e, w / 2 - e, -d / 2 + e, -d / 2 + e + t), (-w / 2 + e, w / 2 - e, d / 2 - e - t, d / 2 - e), (-w / 2 + e, -w / 2 + e + t, -d / 2 + e, d / 2 - e), (w / 2 - e - t, w / 2 - e, -d / 2 + e, d / 2 - e)):
            b.box(*a, .006, z, m)
    n = max(3, round((w - .7) / .42))
    for ring, m, z in ((.19, line, .0104), (.155, inner, .0106), (.09, base, .0108), (.045, line, .0110)):
        i = b.slot(m)
        for k in range(n):
            for y in (-d * .17, d * .17):
                c = (-w / 2 + .35 + (w - .7) * (k + .5) / n, y)
                b.bm.faces.new([b.bm.verts.new((c[0] + a * ring, c[1] + e * ring * 1.15, z)) for a, e in ((1, 0), (0, 1), (-1, 0), (0, -1))]).material_index = i
    rnd = random.Random(int(w * 100))
    for s in (-1, 1):
        for k in range(int(w / .022)):
            x = -w / 2 + .011 + k * .022
            j = rnd.uniform(-.012, .012)
            b.pipe([(x, s * d / 2, .006), (x + j * .5, s * (d / 2 + .03), .004), (x + j, s * (d / 2 + rnd.uniform(.05, .065)), .003)], .0026, line, 5)


def bed(b, L=2.0, w=1.10, blanket="MI_CoatOlive"):
    """Head toward +x. Iron frame, a sagging mattress, a pillow with a dent, a blanket kicked half off."""
    for x, h in ((-L / 2, .62), (L / 2, .95)):
        for y in (-w / 2, w / 2):
            b.lathe((x, y, 0), [(.016, 0), (.018, h), (.026, h + .012), (.024, h + .036), (0, h + .046)], "MI_Metal", 16)
        for z in (.30, h - .02):
            b.tube((x, -w / 2, z), (x, w / 2, z), .013, "MI_Metal", 12)
        for k in range(1, 7):
            y = -w / 2 + w * k / 7
            b.tube((x, y, .30), (x, y, h - .02), .007, "MI_Metal", 10)
    for y in (-w / 2, w / 2):
        b.box(-L / 2, L / 2, y - .012, y + .012, .26, .32, "MI_Metal")
    cushion(b, (0, 0, .40), (L - .04, w - .02, .22), "MI_Linen", .16, .010, 1, .012, (72, 14))
    cushion(b, (L / 2 - .26, .02, .555), (.42, .68, .15), "MI_White", .48, .018, 6, .045)

    def lie(x, y):
        edge = max(0, abs(y) - (w / 2 - .02))
        fold = noise.noise(Vector((x * 2.3, y * 3.1, 1))) * .045 + noise.noise(Vector((x * 7 + y * 3, y * 6, 4))) * .018
        roll = .075 * math.exp(-((x - (.36 + .10 * math.sin(y * 4))) / .10) ** 2)
        return .518 + max(0, fold + .012) + roll - min(.36, edge * 5.5) + (.012 * math.sin(x * 24 + 2 * math.sin(x * 5)) if edge else 0)
    cloth(b, -L / 2 + .03, .52, -w / 2 - .075, w / 2 + .075, lie, blanket, (84, 72), .010)


def radiator(b, w=.9, h=.62):
    """Cast iron, painted too many times. Back toward +y."""
    n = round(w / .062)
    for k in range(n):
        x = -w / 2 + .031 + k * .062
        for y in (-.045, .045):
            b.rbox(x - .023, x + .023, y - .022, y + .022, .09, h, "MI_White", .020, 3)
        for z in (.13, h - .05):
            b.tube((x - .031, 0, z), (x + .031, 0, z), .030, "MI_White", 14)
        if k in (0, n - 1):
            for y in (-.045, .045):
                b.lathe((x, y, 0), [(.022, 0), (.014, .03), (.020, .10)], "MI_White", 12)
    b.pipe([(w / 2, 0, .13), (w / 2 + .07, 0, .13), (w / 2 + .085, 0, .11), (w / 2 + .085, 0, 0)], .013, "MI_Brass", 12)
    b.lathe((w / 2 + .055, 0, .14), [(.013, 0), (.013, .03), (.028, .034), (.030, .042), (.022, .050), (0, .052)], "MI_Brass", 20)


def crate(b, w=.38, d=.36, h=.30, seed=0, inside="MI_Metal"):
    """A cardboard box with its flaps open and something of a neighbour's in it."""
    rnd, m, t = random.Random(seed), "MI_Cardboard", .005
    for a in ((-w / 2, w / 2, -d / 2, -d / 2 + t), (-w / 2, w / 2, d / 2 - t, d / 2), (-w / 2, -w / 2 + t, -d / 2 + t, d / 2 - t), (w / 2 - t, w / 2, -d / 2 + t, d / 2 - t)):
        b.box(*a, 0, h, m)
    b.box(-w / 2 + t, w / 2 - t, -d / 2 + t, d / 2 - t, .001, t, m)
    i = b.slot(m)
    for ax, s, half, dep in ((1, -1, w / 2, d / 2), (1, 1, w / 2, d / 2), (0, -1, d / 2, w / 2), (0, 1, d / 2, w / 2)):
        a = math.radians(rnd.uniform(-25, 35))
        ln = d * .42
        at = lambda u, o, z: (u, s * o, z) if ax else (s * o, u, z)  # noqa: E731
        q = [at(-half, dep, h), at(half, dep, h), at(half - .01, dep + ln * math.cos(a), h + ln * math.sin(a)), at(-half + .01, dep + ln * math.cos(a), h + ln * math.sin(a))]
        f = b.bm.faces.new([b.bm.verts.new(p) for p in q])
        f.material_index = i
    b.box(-.025, .025, -d / 2 - .0008, -d / 2 + .001, h * .55, h, "MI_KnitMustard")            # tape
    for k in range(4):
        b.lathe((rnd.uniform(-.10, .10), rnd.uniform(-.10, .10), h * .45), [(0, 0), (.04, 0), (.045, .10), (.02, rnd.uniform(.12, .20)), (0, .2)], rnd.choice((inside, "MI_Brass", "MI_WoodPolished", "MI_Rubber")), 18, (rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), 1))


def stack_of_books(b, n=12, seed=3):
    rnd, z = random.Random(seed), 0
    for _ in range(n):
        w, d, h = rnd.uniform(.15, .20), rnd.uniform(.21, .27), rnd.uniform(.016, .040)
        m, t = rnd.choice(BOOKS), rnd.uniform(-9, 9)
        x, y = rnd.uniform(-.015, .015), rnd.uniform(-.015, .015)
        for z0, z1 in ((z, z + .003), (z + h - .003, z + h)):
            b.rbox(x - w / 2, x + w / 2, y - d / 2, y + d / 2, z0, z1, m, .0012, 1, (0, 0), t)
        b.rbox(x - w / 2 + .006, x + w / 2 - .005, y - d / 2 + .005, y + d / 2 - .005, z + .003, z + h - .003, "MI_White", .0008, 1, (0, 0), t)
        b.rbox(x - w / 2 - .001, x - w / 2 + .004, y - d / 2, y + d / 2, z, z + h, m, .002, 1, (0, 0), t)
        z += h


def stool(b, h=.48):
    b.lathe((0, 0, h - .032), [(0, 0), (.165, 0), (.182, .008), (.186, .020), (.178, .030), (.12, .026), (0, .022)], "MI_WoodPolished", 44)
    for k in range(4):
        a = k * math.pi / 2 + .6
        p, q = Vector((math.cos(a) * .11, math.sin(a) * .11, h - .03)), Vector((math.cos(a) * .19, math.sin(a) * .19, 0))
        b.pipe([p, p.lerp(q, .3), p.lerp(q, .6), q], .015, "MI_WoodPolished", 14, .012)
    b.pipe([(math.cos(a) * .152, math.sin(a) * .152, h * .42) for a in (i * math.pi / 16 for i in range(33))], .007, "MI_WoodPolished", 10)


def driver(b, handle, L=.10):
    """A screwdriver lying along -y."""
    flute = lambda k, h: 1 - (.10 if k % 4 == 0 and .012 < h < L * .78 else 0)  # noqa: E731
    b.lathe((0, 0, .0135), [(0, 0), (.008, .001), (.0125, .006), (.0132, .020), (.0132, L * .72), (.0095, L * .84), (.0110, L * .93), (.008, L), (0, L)], handle, 32, (0, -1, 0), wobble=flute)
    b.lathe((0, -L, .0135), [(.0042, -.004), (.0040, .004), (.0030, .006), (.0030, .094), (.0042, .102), (.0008, .114)], "MI_Chrome", 14, (0, -1, 0))


def pliers(b):
    for s in (-1, 1):
        b.pipe([(s * .030, 0, .011), (s * .031, -.03, .011), (s * .025, -.07, .011), (s * .010, -.105, .011), (0, -.118, .011)], .0078, "MI_PlasticRed", 14, .0065)
        b.prism([(s * .001, -.112), (s * .012, -.118), (s * .011, -.135), (s * .0045, -.178), (s * .0008, -.180)], "z", .0055, .0165, "MI_Chrome")
    b.lathe((0, -.120, .004), [(.011, 0), (.011, .014), (.006, .016), (0, .016)], "MI_Chrome", 24)


def soldering(b):
    """A soldering station: supply with a dial, spring stand, damp sponge, the iron resting in its spring."""
    b.rbox(-.070, .070, .01, .125, 0, .085, "MI_Rubber", .008, 3)
    b.rbox(-.062, .062, .004, .012, .010, .076, "MI_Metal", .003)
    b.lathe((.022, .004, .040), [(.020, 0), (.018, .014), (.015, .016), (0, .016)], "MI_Rubber", 28, (0, -1, 0))
    b.box(.021, .023, -.0135, -.011, .044, .057, "MI_White")
    b.lathe((-.035, .004, .056), [(.005, 0), (.004, .004), (0, .005)], "MI_PlasticRed", 14, (0, -1, 0))
    b.rbox(-.052, -.020, .000, .006, .022, .040, "MI_PlasticRed", .003)
    b.rbox(-.085, .050, -.105, -.015, 0, .012, "MI_Metal", .004, 2)
    cushion(b, (-.045, -.058, .017), (.055, .062, .014), "MI_JacketYellow", .3, .002, 2, n=(24, 8))
    p, q = Vector((.022, -.090, .030)), Vector((.022, -.010, .100))
    d = (q - p).normalized()
    u, v = d.orthogonal().normalized(), d.cross(d.orthogonal().normalized())
    b.pipe([p.lerp(q, k / 160) + (u * math.cos(k * .5) + v * math.sin(k * .5)) * (.012 + .004 * k / 160) for k in range(161)], .0013, "MI_Chrome", 7)
    b.tube((.022, -.055, .010), (.022, -.050, .055), .003, "MI_Chrome", 10)
    ax = [p + d * t for t in (.02, .075, .085, .10, .19)]
    b.tube(ax[0], ax[1], .0028, "MI_Chrome", 14, .0045)
    b.lathe(ax[2], [(.0045, -.006), (.012, 0), (.013, .008), (.0095, .016), (.0095, .055), (.0110, .085), (.0085, .105), (0, .106)], "MI_CarBlue", 28, d)
    e = ax[2] + d * .105
    b.pipe([e, e + d * .03, e + Vector((.03, .04, .035)), e + Vector((.075, .075, -.03)), Vector((.105, .10, .02)), Vector((.115, .15, .006)), Vector((.07, .165, .006)), Vector((.03, .125, .02))], .0032, "MI_Rubber", 9)


def circuit(b, w=.28, d=.26, seed=5):
    """An open radio board: legs, cans, coils, bands, copper tracks."""
    rnd = random.Random(seed)
    b.rbox(0, w, 0, d, 0, .0016, "MI_Board", .0006, 1)
    for k in range(34):                                                         # tracks, square corners
        x, y = rnd.uniform(.01, w - .06), rnd.uniform(.01, d - .05)
        a, c = rnd.uniform(.02, .06), rnd.uniform(.01, .05)
        b.box(x, x + a, y, y + .0012, .0014, .0019, "MI_Brass")
        b.box(x + a, x + a + .0012, y, min(d - .004, y + c), .0014, .0019, "MI_Brass")
    for x in (.012, w - .012):
        for y in (.012, d - .012):
            b.lathe((x, y, .0016), [(.006, 0), (.006, .002), (.003, .003), (0, .003)], "MI_Chrome", 14)
    spots = [(x, y) for x in (.045, .09, .135, .18, .225) for y in (.04, .085, .13, .175, .22)]
    rnd.shuffle(spots)
    for k, (x, y) in enumerate(spots):
        z = .0016
        if k < 6:                                                               # capacitors
            r, h = rnd.uniform(.006, .011), rnd.uniform(.018, .034)
            b.lathe((x, y, z), [(r, 0), (r, .003), (r * .94, .004), (r, .005), (r, h - .001), (r * .93, h), (r * .55, h - .0006), (0, h - .0006)], ("MI_CarBlue", "MI_Rubber", "MI_PlasticRed")[k % 3], 26)
            b.lathe((x, y, z + h - .0008), [(0, 0), (r * .80, 0), (r * .80, .0006), (0, .0006)], "MI_Chrome", 22)
        elif k < 15:                                                            # resistors with bands
            t = rnd.choice(((1, 0), (0, 1)))
            c = Vector((x, y, z + .0045))
            dv = Vector((*t, 0))
            b.pipe([c - dv * .016 - Vector((0, 0, .004)), c - dv * .014, c + dv * .014, c + dv * .016 - Vector((0, 0, .004))], .0005, "MI_Chrome", 6)
            b.lathe(c - dv * .0065, [(0, 0), (.0024, .0004), (.0030, .002), (.0025, .0035), (.0025, .0095), (.0030, .011), (.0024, .0126), (0, .013)], "MI_CarSand", 14, dv)
            for q, m in ((.004, "MI_PlasticRed"), (.0062, "MI_Pupil"), (.0084, "MI_Brass")):
                b.lathe(c - dv * .0065, [(.0027, q), (.0027, q + .001)], m, 14, dv)
        elif k < 19:                                                            # chips
            b.rbox(x - .012, x + .012, y - .0035, y + .0035, z + .002, z + .0055, "MI_Rubber", .0006, 1)
            for j in range(7):
                for s in (-1, 1):
                    b.box(x - .0108 + j * .0036 - .0005, x - .0108 + j * .0036 + .0005, y + s * .0044 - .0005, y + s * .0044 + .0005, z, z + .0042, "MI_Chrome")
        elif k < 22:                                                            # a coil on a former
            b.lathe((x, y, z), [(.009, 0), (.009, .002), (.006, .002), (.006, .018), (.009, .018), (.009, .020), (0, .020)], "MI_White", 22)
            b.pipe([(x + math.cos(j * .6) * .0072, y + math.sin(j * .6) * .0072, z + .003 + j * .00016) for j in range(90)], .0008, "MI_Brass", 6)
        else:                                                                   # a valve
            b.lathe((x, y, z), [(.011, 0), (.011, .008), (.009, .009)], "MI_Rubber", 24)
            b.lathe((x, y, z + .009), [(.009, 0), (.0105, .006), (.0105, .034), (.007, .042), (.002, .046), (0, .050)], "MI_GlassTint", 24)
            b.lathe((x, y, z + .011), [(.005, 0), (.005, .024), (0, .024)], "MI_Metal", 12)
    for k, m in enumerate(("MI_PlasticRed", "MI_Rubber", "MI_KnitMustard")):    # wires running off the edge
        y = .05 + k * .012
        b.pipe([(w - .02, y, .003), (w - .01, y, .014), (w + .02, y - .01, .010), (w + .05, y - .03 * k, .002), (w + .075, y + .02, .002)], .0012, m, 7)


def desk_lamp(b, lit=False):
    """A lamp with two sprung arms. Reaches toward -x."""
    b.lathe((0, 0, 0), [(0, 0), (.078, 0), (.080, .008), (.074, .020), (.020, .028), (.012, .040), (0, .042)], "MI_CoatOliveEnamel", 40)
    p = [Vector((0, 0, .035)), Vector((.075, 0, .235)), Vector((-.155, .02, .425)), Vector((-.205, .03, .385))]
    for a, c in zip(p, p[1:3]):
        for s in (-.010, .010):
            b.tube(a + Vector((0, s, 0)), c + Vector((0, s, 0)), .0032, "MI_Chrome", 10)
        e, f = a.lerp(c, .08), a.lerp(c, .42)
        d = (f - e).normalized()
        u, v = d.orthogonal().normalized(), d.cross(d.orthogonal().normalized())
        b.pipe([e.lerp(f, k / 120) + (u * math.cos(k * .6) + v * math.sin(k * .6)) * .0052 for k in range(121)], .0008, "MI_Chrome", 5)
    for q in p[:3]:
        b.lathe(q - Vector((0, .018, 0)), [(.010, 0), (.010, .036), (0, .036)], "MI_Metal", 18, (0, 1, 0))
    ax = Vector((-.45, .05, -.9)).normalized()
    b.tube(p[2], p[3], .006, "MI_Chrome", 12)
    b.lathe(p[3] - ax * .045, [(0, 0), (.018, .002), (.026, .012), (.028, .040), (.050, .062), (.072, .100), (.078, .128), (.080, .130), (.076, .128), (.066, .098), (.024, .050)], "MI_CoatOliveEnamel", 44, ax)
    b.lathe(p[3] + ax * .02, [(.012, 0), (.022, .025), (.026, .045), (.018, .062), (0, .068)], "MI_Bulb" if lit else "MI_White", 24, ax)


def folded_coat(b, mat="MI_Gear", w=.42, d=.31, layers=4):
    """Heavy cloth folded four times: rolled edges on the fold side, loose ends on the other, a collar on top."""
    i, z = b.slot(mat), 0.0
    for k in range(layers):
        t = .027 - .002 * k
        ox, oy = .008 * math.sin(k * 2.2), .006 * math.cos(k * 1.7)
        out = []                                                                # an outline seen from the side: round at -x, thin lips at +x
        for a in range(13):
            q = math.pi / 2 + math.pi * a / 12
            out.append((-w / 2 + t * .48 + math.cos(q) * t * .48, t / 2 + math.sin(q) * t * .48))
        out += [(-w / 4, .001), (0, 0), (w / 4, .002), (w / 2 - .02, .003), (w / 2 - .004 * k, .004), (w / 2 + .004 - .004 * k, .008), (w / 2 - .002, t * .46), (w / 2 - .018, t * .5), (w / 2 + .002, t * .56), (w / 2 + .003, t * .84), (w / 2 - .012, t * .97), (w / 4, t * .99), (0, t), (-w / 4, t * .98)]
        rows = []
        for j in range(31):
            v = -1 + 2 * j / 30
            pinch = 1 - .55 * max(0, abs(v) - .90) / .10
            rows.append([(x + ox + .007 * noise.noise(Vector((v * 2.2, k, x * 3))), v * d / 2 + oy + .004 * math.sin(x * 14 + k), z + t / 2 + (zz - t / 2) * pinch + .0035 * noise.noise(Vector((x * 9, v * 3.5, k * 3)))) for x, zz in out])
        b.loft(rows, mat)
        z += t * .93
    for s in (-1, 1):                                                           # the collar, lying open
        rows = []
        for j in range(17):
            u = j / 16
            c = Vector((-.10 + .23 * u, s * (.030 + .055 * u ** 1.4), z + .004))
            h = .034 * (1 - .5 * u)
            rows.append([c + Vector((0, s * q * h * 1.7, math.sin(q * math.pi) * .010 + .002 * math.sin(j))) for q in (0, .25, .5, .75, 1)] + [c + Vector((0, s * q * h * 1.7, math.sin(q * math.pi) * .010 - .004)) for q in (1, .75, .5, .25, 0)])
        b.loft(rows, mat)
    for k in range(3):
        b.lathe((-.01 + k * .055, 0, z + .001), [(.009, 0), (.010, .002), (.007, .004), (.004, .0025), (0, .0025)], "MI_Brass", 24)


def tape_recorder(b, w=.28, d=.25):
    """A reel recorder with a real tape path, five keys, a meter and a woven speaker."""
    b.rbox(-w / 2, w / 2, -d / 2, d / 2, 0, .052, "MI_Rubber", .010, 3)
    b.rbox(-w / 2 + .006, w / 2 - .006, -d / 2 + .055, d / 2 - .006, .050, .057, "MI_Chrome", .003, 2)
    for x, full in ((-.062, .050), (.062, .034)):
        b.lathe((x, .045, .057), [(0, 0), (.054, 0), (.054, .0012), (0, .0012)], "MI_GlassTint", 44)
        b.lathe((x, .045, .0585), [(.012, 0), (full, 0), (full, .0055), (.012, .0055)], "MI_WoodDark", 44)
        b.lathe((x, .045, .0645), [(0, 0), (.0125, 0), (.054, 0), (.054, .0012), (.0125, .0012), (.0125, .003), (.008, .004), (0, .004)], "MI_GlassTint", 44)
        for k in range(3):
            a = k * 2.094 + x * 9
            b.tube((x + math.cos(a) * .013, .045 + math.sin(a) * .013, .0665), (x + math.cos(a) * .050, .045 + math.sin(a) * .050, .0665), .0022, "MI_Chrome", 8)
    path = [Vector(p) for p in ((-.110, .030, .0615), (-.075, -.028, .0615), (-.030, -.036, .0615), (.030, -.036, .0615), (.070, -.028, .0615), (.094, .032, .0615))]
    for p in path[1:5]:
        b.lathe((p.x, p.y + .004, .057), [(.0045, 0), (.0045, .008), (0, .008)], "MI_Chrome", 16)
    for a, c in zip(path, path[1:]):
        v = [b.bm.verts.new(q) for q in (a - Vector((0, 0, .0028)), c - Vector((0, 0, .0028)), c + Vector((0, 0, .0028)), a + Vector((0, 0, .0028)))]
        b.bm.faces.new(v).material_index = b.slot("MI_WoodDark")
    b.rbox(-.026, .026, -.050, -.030, .056, .070, "MI_Metal", .003, 2)
    for k in range(5):
        x = -w / 2 + .018 + k * .034
        b.rbox(x, x + .029, -d / 2 + .010, -d / 2 + .040, .050, .064 if k != 1 else .057, "MI_White" if k else "MI_PlasticRed", .003, 2)
    b.rbox(.060, .120, -d / 2 + .010, -d / 2 + .042, .050, .056, "MI_CarSand", .003, 2)
    b.tube((.090, -d / 2 + .014, .0566), (.074, -d / 2 + .036, .0566), .0007, "MI_Pupil", 5)
    for k in range(12):
        b.rbox(-w / 2 + .02 + k * .012, -w / 2 + .026 + k * .012, -d / 2 - .001, -d / 2 + .004, .010, .040, "MI_Metal", .001, 1)
    b.pipe([(-w / 2 - .001, .0, .035), (-w / 2 - .016, .0, .040), (-w / 2 - .020, 0, .030), (-w / 2 - .020, .09, .026), (-w / 2 - .001, .10, .030)], .004, "MI_Leather", 9)


# ------------------------------------------------------------------ office and lobbies
def office_desk(b, w=1.8, d=.8, seed=0):
    """Screen, keyboard, papers, a drawer unit, a mesh chair pushed back. You sit on the -y side."""
    rnd = random.Random(seed)
    b.rbox(-w / 2, w / 2, -d / 2, d / 2, .705, .735, "MI_WoodPolished", .006, 2)
    for s in (-1, 1):
        x = s * (w / 2 - .06)
        b.rbox(x - .025, x + .025, -d / 2 + .05, d / 2 - .05, 0, .025, "MI_Metal", .006)
        b.rbox(x - .020, x + .020, -.05, .05, .02, .705, "MI_Metal", .006)
    b.box(-w / 2 + .1, w / 2 - .1, d / 2 - .10, d / 2 - .085, .35, .70, "MI_Metal")
    s = rnd.choice((-1, 1))
    b.rbox(s * .60 - .20, s * .60 + .20, -.28, .30, .03, .60, "MI_White", .006)
    for k in range(3):
        b.rbox(s * .60 - .195, s * .60 + .195, -.296, -.28, .04 + k * .187, .215 + k * .187, "MI_White", .004)
        b.rbox(s * .60 - .06, s * .60 + .06, -.306, -.294, .175 + k * .187, .187 + k * .187, "MI_Metal", .003)
    b.rbox(-.31, .31, .115, .140, .86, 1.23, "MI_Rubber", .008, 3)              # screen
    b.box(-.300, .300, .1135, .1155, .872, 1.220, "MI_Screen")
    cushion(b, (0, .150, 1.05), (.36, .05, .22), "MI_Rubber", .4, 0, 0, n=(28, 12))
    b.pipe([(0, .165, 1.02), (0, .205, .98), (0, .205, .76)], .016, "MI_Chrome", 14)
    b.lathe((0, .19, .735), [(0, 0), (.115, 0), (.115, .006), (.02, .012)], "MI_Chrome", 36)
    b.rbox(-.22, .22, -.17, -.03, .735, .750, "MI_Rubber", .005, 2)             # keyboard
    for r in range(5):
        for k in range(14):
            if r == 4 and 3 < k < 10:
                continue
            b.rbox(-.208 + k * .0298, -.183 + k * .0298, -.060 - r * .0246, -.0385 - r * .0246, .749, .7555, "MI_Metal", .002, 1)
    b.rbox(-.09, .085, -.1585, -.1370, .749, .7555, "MI_Metal", .002, 1)
    cushion(b, (.31, -.10, .750), (.062, .105, .036), "MI_Rubber", .6, 0, 0, n=(24, 12))
    b.pipe([(.31, -.05, .745), (.32, .02, .738), (.27, .10, .738), (.12, .18, .738)], .0018, "MI_Rubber", 6)
    z = .735
    for k in range(7):                                                          # papers, not quite square
        b.rbox(-.70, -.49, -.22, .075, z, z + .0025, "MI_White", .0004, 1, (-.6, -.07), rnd.uniform(-7, 7))
        z += .0027
    b.tube((-.66, -.10, z + .004), (-.55, -.02, z + .004), .004, "MI_CarBlue", 10)
    put(b, mug, .46, .08, .735, rnd.uniform(0, 360), rnd.choice(("MI_Enamel", "MI_PlasticRed", "MI_CarBlue")), True)
    if rnd.random() < .6:
        put(b, pot, -.42, .22, .735, 0, .06, .10, seed, 16, .22)
    if rnd.random() < .7:
        put(b, desk_lamp, .72, .20, .735, 0)
    put(b, office_chair, rnd.uniform(-.1, .1), -.74, 0, 180 + rnd.uniform(-28, 28))


def office_chair(b):
    """Faces -y."""
    for k in range(5):
        a = k * 2 * math.pi / 5 + .3
        d = Vector((math.cos(a), math.sin(a), 0))
        b.pipe([Vector((0, 0, .105)), d * .15 + Vector((0, 0, .095)), d * .29 + Vector((0, 0, .070))], .020, "MI_Rubber", 12, .013)
        for s in (-1, 1):
            c = d * .29 + d.cross(Vector((0, 0, 1))) * s * .012
            b.lathe(c + Vector((0, 0, .028)) - d.cross(Vector((0, 0, 1))) * .007, [(.027, 0), (.027, .014), (0, .014)], "MI_Rubber", 18, d.cross(Vector((0, 0, 1))))
    b.lathe((0, 0, .09), [(.030, 0), (.028, .14), (.017, .14), (.017, .32)], "MI_Chrome", 20)
    b.rbox(-.11, .11, -.10, .12, .40, .435, "MI_Metal", .010)
    cushion(b, (0, -.02, .475), (.50, .48, .085), "MI_Rubber", .36, .003, 1, .012)
    rows = []                                                                   # a back bent to a spine
    for k in range(17):
        t = k / 16
        z, y = .58 + .52 * t, .235 + .035 * math.sin(t * 5.2) + .05 * t
        w = .225 * (1 - .22 * t ** 3)
        rows.append([(x * w, y - .035 * (abs(x) ** 2), z) for x in (-1, -.75, -.5, -.25, 0, .25, .5, .75, 1)] + [(x * w, y - .035 * (abs(x) ** 2) + .018, z) for x in (1, .75, .5, .25, 0, -.25, -.5, -.75, -1)])
    b.loft(rows, "MI_TrouserGrey")
    b.pipe([(0, .08, .41), (0, .26, .42), (0, .285, .52), (0, .28, .72)], .020, "MI_Metal", 12)
    for s in (-1, 1):
        b.pipe([(s * .10, .02, .42), (s * .29, .02, .43), (s * .30, .02, .50), (s * .30, .01, .66)], .012, "MI_Metal", 12)
        b.rbox(s * .30 - .035, s * .30 + .035, -.14, .12, .655, .685, "MI_Rubber", .012, 3)


def reception(b, w=4.0, d=.8, h=1.10):
    """A front desk: ribbed face, stone top with a drip edge, a lower desk behind, a bell, a book, a lamp."""
    b.box(-w / 2 + .04, w / 2 - .04, -d / 2 + .06, d / 2 - .02, 0, .10, "MI_Metal")
    b.box(-w / 2 + .02, w / 2 - .02, -d / 2 + .03, -d / 2 + .08, .10, h, "MI_WoodPolished")
    n = int((w - .08) / .062)
    for k in range(n):
        x = -w / 2 + .05 + k * (w - .10) / (n - 1)
        b.tube((x, -d / 2 + .03, .12), (x, -d / 2 + .03, h - .05), .024, "MI_WoodPolished", 14)
    for s in (-1, 1):
        b.rbox(s * (w / 2 - .035) - .035, s * (w / 2 - .035) + .035, -d / 2, d / 2, 0, h, "MI_WoodPolished", .010)
    b.rbox(-w / 2, w / 2, -d / 2 - .02, -d / 2 + .30, h, h + .045, "MI_Marble", .010, 3)
    b.box(-w / 2, w / 2, -d / 2 + .02, -d / 2 + .034, .10, .13, "MI_Brass")
    b.rbox(-w / 2 + .05, w / 2 - .05, -d / 2 + .10, d / 2, .72, .75, "MI_WoodPolished", .006)
    b.lathe((-.9, -d / 2 + .13, h + .045), [(0, 0), (.045, 0), (.045, .006), (.040, .008), (.036, .024), (.018, .036), (.005, .038), (.005, .046), (0, .048)], "MI_Brass", 36)
    b.rbox(.3, .72, -d / 2 + .02, -d / 2 + .26, h + .045, h + .055, "MI_Leather", .003)
    for s in (-1, 1):
        b.rbox(.51 + s * .1 - .095, .51 + s * .1 + .095, -d / 2 + .03, -d / 2 + .25, h + .055, h + .068, "MI_White", .004)
    b.tube((.62, -d / 2 + .10, h + .072), (.70, -d / 2 + .20, h + .072), .004, "MI_Pupil", 10)
    for x in (-w * .2, w * .2):
        b.rbox(x - .27, x + .27, .05, .07, .86, 1.16, "MI_Rubber", .008, 2)
        b.lathe((x, .08, .75), [(0, 0), (.09, 0), (.09, .006), (.012, .010), (.012, .15)], "MI_Metal", 24)
    put(b, desk_lamp, w / 2 - .35, .15, .75, 0)
    put(b, office_chair, .2, .85, 0, 0)


def column(b, h, r=.38):
    """Fluted, with a real base and capital."""
    b.rbox(-r - .13, r + .13, -r - .13, r + .13, 0, .16, "MI_Marble", .010)
    b.lathe((0, 0, .16), [(r + .11, 0), (r + .13, .03), (r + .12, .07), (r + .05, .085), (r + .04, .11), (r + .07, .14), (r + .05, .17), (r + .01, .19), (r, .22)], "MI_Marble", 72)
    flute = lambda k, z: 1 - .035 * max(0, math.sin(k * math.pi / 3)) * (0 < z < h - 1.1)  # noqa: E731
    b.lathe((0, 0, .40), [(r, -.03), (r, 0), (r, .02), (r * .94, h - 1.12), (r * .94, h - 1.08)], "MI_Marble", 120, wobble=flute)
    b.lathe((0, 0, h - .70), [(r * .94, 0), (r + .03, .02), (r + .03, .05), (r * .95, .07), (r * .95, .22), (r + .04, .27), (r + .10, .38), (r + .11, .44)], "MI_Marble", 72)
    for k in range(8):                                                          # leaves under the block
        a = k * math.pi / 4
        c, s = math.cos(a), math.sin(a)
        rows = [[((r * .95 + o) * c - q * s, (r * .95 + o) * s + q * c, h - .63 + z) for q in (-w, 0, w)] + [((r * .95 + o - .02) * c - q * s, (r * .95 + o - .02) * s + q * c, h - .63 + z) for q in (w, 0, -w)] for w, o, z in ((.08, .01, 0), (.10, .02, .08), (.085, .05, .17), (.05, .10, .235), (.015, .13, .215))]
        b.loft(rows, "MI_Marble")
    b.rbox(-r - .14, r + .14, -r - .14, r + .14, h - .26, h - .16, "MI_Marble", .010)
    b.rbox(-r - .18, r + .18, -r - .18, r + .18, h - .16, h, "MI_Marble", .010)


def mailboxes(b, cols=5, rows=4):
    """Brass letterboxes for a hall. Back at y 0."""
    w, h = .13, .17
    b.rbox(-cols * w / 2 - .03, cols * w / 2 + .03, -.10, 0, -.03, rows * h + .03, "MI_WoodDark", .006)
    for c in range(cols):
        for r in range(rows):
            x, z = -cols * w / 2 + c * w, r * h
            b.rbox(x + .004, x + w - .004, -.112, -.098, z + .004, z + h - .004, "MI_Brass", .004, 2)
            b.rbox(x + .025, x + w - .025, -.114, -.110, z + h * .70, z + h * .79, "MI_Pupil", .002, 1)
            b.rbox(x + .035, x + w - .035, -.1145, -.111, z + h * .46, z + h * .58, "MI_White", .001, 1)
            b.lathe((x + w * .5, -.112, z + h * .24), [(.007, 0), (.006, .003), (0, .0035)], "MI_Chrome", 14, (0, -1, 0))


def flat_door(b, w=1.0, h=2.10, number=None):
    """A closed panelled door in its opening: letter slot, spyhole, knob, two locks. Front toward -y."""
    b.box(-w / 2, w / 2, -.022, .022, 0, h, "MI_PaintGreen")
    for z0, z1 in ((.12, .74), (.86, 1.02), (1.14, h - .14)):
        for x0, x1 in ((-w / 2 + .11, -.05), (.05, w / 2 - .11)) if z1 - z0 > .3 else ((-w / 2 + .11, w / 2 - .11),):
            for s in (-1, 1):
                for a in ((x0, x1, z0, z0 + .018), (x0, x1, z1 - .018, z1), (x0, x0 + .018, z0, z1), (x1 - .018, x1, z0, z1)):
                    b.rbox(a[0], a[1], *sorted((s * .020, s * .031)), a[2], a[3], "MI_PaintGreen", .004, 1)
                b.rbox(x0 + .045, x1 - .045, *sorted((s * .020, s * .027)), z0 + .045, z1 - .045, "MI_PaintGreen", .004, 1)
    b.lathe((0, -.022, 1.52), [(.013, 0), (.013, .004), (.007, .005), (0, .004)], "MI_Brass", 20, (0, -1, 0))
    b.rbox(-.11, .11, -.034, -.024, .915, .965, "MI_Brass", .004)
    for s in (-1, 1):
        b.lathe((w / 2 - .075, s * .022, 1.05), [(.028, 0), (.027, .006), (.011, .010), (.011, .030), (.026, .040), (.030, .054), (.024, .066), (0, .070)], "MI_Brass", 28, (0, s, 0))
    for z in (1.20, 1.36):
        b.lathe((w / 2 - .075, -.022, z), [(.020, 0), (.019, .008), (0, .010)], "MI_Brass", 24, (0, -1, 0))
    if number:
        b.text(number, (0, -.024, 1.68), .10, .006, "MI_Brass")


def skirting(b, x0, x1, y0, y1, z=0.0, h=.14, mat="MI_White", gaps=()):
    """Boards round the foot of a room's walls, inside x0..x1, y0..y1. gaps: (side, from, to), side n s e w."""
    for side, u0, u1 in (("s", x0, x1), ("n", x0, x1), ("w", y0, y1), ("e", y0, y1)):
        cuts, u = sorted((a, c) for s, a, c in gaps if s == side), u0
        for a, c in cuts + [(u1, u1)]:
            if a - u > .02:
                prof = [(0, 0), (.018, 0), (.018, h - .035), (.013, h - .022), (.013, h - .012), (.006, h), (0, h)]
                if side in "sn":
                    k, y = (1, y0) if side == "s" else (-1, y1)
                    b.prism([(y + k * o, z + q) for o, q in prof], "x", u, a, mat)
                else:
                    k, x = (1, x0) if side == "w" else (-1, x1)
                    b.prism([(x + k * o, z + q) for o, q in prof], "y", u, a, mat)
            u = c


def pendant(b):
    """Ceiling lamp. Hangs from z .25 to -.14 like the plain one did."""
    b.lathe((0, 0, .215), [(.012, 0), (.045, .008), (.050, .030), (.048, .035)], "MI_White", 28)
    b.tube((0, 0, .02), (0, 0, .22), .004, "MI_Rubber", 8)
    b.lathe((0, 0, -.02), [(.016, .05), (.020, .02), (.055, .012), (.060, .004), (.050, 0)], "MI_Brass", 28)
    b.lathe((0, 0, -.14), [(0, .010), (.06, .006), (.12, .012), (.17, .034), (.188, .070), (.170, .100), (.10, .120), (.05, .122)], "MI_Bulb", 48)


def planter(b, w=1.8, d=.6, h=.55, seed=0):
    """A stone trough with a lip and a proper hedge of leaves."""
    b.rbox(-w / 2, w / 2, -d / 2, d / 2, 0, h - .06, "MI_Concrete", .012)
    for a in ((-w / 2 - .03, w / 2 + .03, -d / 2 - .03, -d / 2 + .05), (-w / 2 - .03, w / 2 + .03, d / 2 - .05, d / 2 + .03), (-w / 2 - .03, -w / 2 + .05, -d / 2 + .051, d / 2 - .051), (w / 2 - .05, w / 2 + .03, -d / 2 + .051, d / 2 - .051)):
        b.rbox(*a, h - .08, h, "MI_Concrete", .012)
    b.box(-w / 2 + .05, w / 2 - .05, -d / 2 + .05, d / 2 - .05, h - .10, h - .045, "MI_Soil")
    rnd, i = random.Random(seed), b.slot("MI_Foliage")
    for k in range(18):                                                         # stems
        x, y = rnd.uniform(-w / 2 + .1, w / 2 - .1), rnd.uniform(-d / 2 + .1, d / 2 - .1)
        t = Vector((x + rnd.uniform(-.12, .12), y + rnd.uniform(-.10, .10), h + rnd.uniform(.35, .75)))
        base = Vector((x, y, h - .05))
        b.pipe([base, base.lerp(t, .5) + Vector((rnd.uniform(-.03, .03), rnd.uniform(-.03, .03), 0)), t], .006, "MI_WoodDark", 6, .002)
        for _ in range(46):
            c = base.lerp(t, rnd.uniform(.15, 1.02)) + Vector((rnd.gauss(0, .065), rnd.gauss(0, .065), rnd.gauss(0, .03)))
            dv = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(.3, .6))).normalized()
            s, ln = dv.orthogonal().normalized(), rnd.uniform(.035, .065)
            f = b.bm.faces.new([b.bm.verts.new(p) for p in (c, c + dv * ln * .5 + s * ln * .24, c + dv * ln, c + dv * ln * .5 - s * ln * .24)])
            f.material_index = i
