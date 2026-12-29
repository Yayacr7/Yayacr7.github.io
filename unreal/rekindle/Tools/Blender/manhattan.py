"""The island round the playable block: shoreline, rivers, piers, bridges, parks, trees, boats and every building out to uptown.

  python manhattan.py OUT_DIR          then: node games/rekindle/tools/pack.mjs OUT_DIR island

The outline is Manhattan's own (typed in from latitude and longitude, about 50 m accurate). Everything that stands on it is made up: no
real tower, name or sign is copied. Buildings are a kit of shapes modelled once in Blender and placed thousands of times, each with its own
size, stone and windows. Game axes: x east across the island, z toward the harbour, y up, metres. The block is at 0, 0, in the downtown.
"""
import json
import math
import os
import sys

import bpy  # first: it brings bmesh with it
import bmesh
import numpy as np

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(1883)
HOME = (40.7086, -74.0098)
SUN = np.array([-.86, .235, .45])
SUN = SUN / np.linalg.norm(SUN)


def at(lat, lon):
    e, n = (lon - HOME[1]) * 84300, (lat - HOME[0]) * 111200
    a = math.radians(29)
    return [e * math.cos(a) - n * math.sin(a), -(e * math.sin(a) + n * math.cos(a))]


ISLAND = [at(*p) for p in ((40.7008, -74.0150), (40.7022, -74.0176), (40.7052, -74.0188), (40.7100, -74.0181), (40.7140, -74.0172), (40.7178, -74.0160), (40.7258, -74.0115), (40.7290, -74.0112), (40.7420, -74.0095), (40.7485, -74.0085),
                                (40.7560, -74.0055), (40.7615, -74.0010), (40.7715, -73.9945), (40.7815, -73.9885), (40.7970, -73.9760), (40.8190, -73.9610), (40.8345, -73.9500), (40.8500, -73.9465), (40.8700, -73.9330), (40.8780, -73.9265),
                                (40.8725, -73.9110), (40.8590, -73.9200), (40.8470, -73.9290), (40.8300, -73.9345), (40.8130, -73.9340), (40.8020, -73.9290), (40.7945, -73.9300), (40.7835, -73.9430), (40.7700, -73.9480), (40.7590, -73.9590),
                                (40.7485, -73.9680), (40.7430, -73.9710), (40.7360, -73.9745), (40.7275, -73.9715), (40.7190, -73.9735), (40.7110, -73.9770), (40.7095, -73.9895), (40.7075, -73.9990), (40.7055, -74.0020), (40.7040, -74.0060), (40.7010, -74.0120))]
BROOKLYN = [at(*p) for p in ((40.6780, -74.0190), (40.6860, -74.0090), (40.6930, -74.0020), (40.7030, -73.9960), (40.7050, -73.9880), (40.7045, -73.9750), (40.7100, -73.9690), (40.7200, -73.9640), (40.7330, -73.9620), (40.7430, -73.9600), (40.7560, -73.9500),
                                  (40.7700, -73.9370), (40.7800, -73.9250), (40.7800, -73.8600), (40.6700, -73.8900), (40.6400, -73.9600), (40.6500, -74.0250))]
JERSEY = [at(*p) for p in ((40.6900, -74.0560), (40.7050, -74.0400), (40.7130, -74.0330), (40.7270, -74.0310), (40.7350, -74.0270), (40.7560, -74.0230), (40.7750, -74.0110), (40.8000, -73.9900), (40.8300, -73.9730), (40.8600, -73.9560), (40.8700, -74.0200), (40.7600, -74.0900), (40.6700, -74.1100))]
GOVERNORS = [at(*p) for p in ((40.6935, -74.0165), (40.6925, -74.0120), (40.6895, -74.0125), (40.6860, -74.0215), (40.6840, -74.0260), (40.6865, -74.0265), (40.6900, -74.0210))]
ROOSEVELT = [at(*p) for p in ((40.7500, -73.9610), (40.7620, -73.9500), (40.7725, -73.9405), (40.7715, -73.9395), (40.7600, -73.9490), (40.7495, -73.9600))]
BATTERY = [at(*p) for p in ((40.7008, -74.0150), (40.7022, -74.0176), (40.7052, -74.0188), (40.7056, -74.0172), (40.7046, -74.0150), (40.7030, -74.0135), (40.7012, -74.0128))]
CENTRAL = [at(*p) for p in ((40.7681, -73.9819), (40.8005, -73.9581), (40.7969, -73.9493), (40.7644, -73.9730))]


def shore(poly, rounds=2, rough=2.2, seed=5):
    """A typed outline has corners; a real shore has none. Rounds them off, then lets the edge wander a little (the same way for shapes that share it)."""
    P = np.array(poly, float)
    for _ in range(rounds):
        Q = np.roll(P, -1, 0)
        n = np.linalg.norm(Q - P, axis=1, keepdims=True)
        k = np.minimum(.25, 70 / np.maximum(n, 1))   # only the corner is cut, never the long side
        P = np.stack((P + (Q - P) * k, Q - (Q - P) * k), 1).reshape(-1, 2)
    w = lambda a, b: np.sin(P[:, 0] * a + seed) * np.sin(P[:, 1] * b + 1.7)
    return (P + np.stack((w(.031, .043), w(.047, .029)), 1) * rough).tolist()


TIP = BATTERY
ISLAND, BATTERY = shore(ISLAND), shore(BATTERY)
print("tip", np.max(np.array(ISLAND)[:, 1]), "block to west shore, east shore", min(p[0] for p in ISLAND if abs(p[1]) < 500), max(p[0] for p in ISLAND if abs(p[1]) < 500))


def inside(poly, x, z):
    P = np.array(poly)
    x, z = np.asarray(x, float), np.asarray(z, float)
    c = np.zeros(np.broadcast(x, z).shape, bool)
    for (x0, z0), (x1, z1) in zip(P, np.roll(P, -1, 0)):
        if z0 == z1:
            continue
        c ^= ((z0 > z) != (z1 > z)) & (x < (x1 - x0) * (z - z0) / (z1 - z0) + x0)
    return c


def edge(poly, x, z):
    """Metres to the outline."""
    P = np.array(poly)
    best = np.full(np.broadcast(x, z).shape, 1e9)
    for a, b in zip(P, np.roll(P, -1, 0)):
        d = b - a
        t = np.clip(((x - a[0]) * d[0] + (z - a[1]) * d[1]) / (d @ d), 0, 1)
        best = np.minimum(best, np.hypot(x - a[0] - t * d[0], z - a[1] - t * d[1]))
    return best


# ------------------------------------------------------------------ the kit: shapes one unit wide, deep and high, base in the middle
WALL, ROOF, CROWN, DARK = 0, 1, 2, 3


class Shape:
    def __init__(self):
        self.bm = bmesh.new()

    def prism(self, ring, z0, z1, top=1.0, part=WALL, cap=ROOF, shift=(0, 0)):
        """ring: outline points (x, z), counted round. top: how much smaller it is above."""
        a = [self.bm.verts.new((x, z, z0)) for x, z in ring]
        b = [self.bm.verts.new((x * top + shift[0], z * top + shift[1], z1)) for x, z in ring]
        n = len(ring)
        for i in range(n):
            f = self.bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
            f.material_index = part
        f = self.bm.faces.new(b)
        f.material_index = cap
        return self

    def box(self, w, d, z0, z1, x=0, y=0, **k):
        return self.prism([(x - w / 2, y - d / 2), (x + w / 2, y - d / 2), (x + w / 2, y + d / 2), (x - w / 2, y + d / 2)], z0, z1, **k)

    def edge(self, w, d, z, h=.008, t=.03, x=0, y=0):
        """A parapet standing up round a roof."""
        for sx, sy, a, b in ((0, -1, w, t), (0, 1, w, t), (-1, 0, t, d - 2 * t), (1, 0, t, d - 2 * t)):
            self.box(a, b, z, z + h, x + sx * (w - t) / 2, y + sy * (d - t) / 2, cap=WALL)
        return self

    def done(self, name):
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        me = bpy.data.meshes.new(name)
        self.bm.to_mesh(me)
        for m in ("wall", "roof", "crown", "dark"):
            me.materials.append(bpy.data.materials.get(m) or bpy.data.materials.new(m))
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        self.bm.free()
        return ob


def cut(w, d, c):
    """A rectangle with its corners cut."""
    a, b = w / 2, d / 2
    return [(-a + c, -b), (a - c, -b), (a, -b + c), (a, b - c), (a - c, b), (-a + c, b), (-a, b - c), (-a, -b + c)]


def cross(w, d, c):
    a, b = w / 2, d / 2
    return [(-a + c, -b), (a - c, -b), (a - c, -b + c), (a, -b + c), (a, b - c), (a - c, b - c), (a - c, b), (-a + c, b), (-a + c, b - c), (-a, b - c), (-a, -b + c), (-a + c, -b + c)]


oval = lambda w, d, n: [(math.cos(t) * w / 2, math.sin(t) * d / 2) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)]
KIT = {
    "slab": lambda s: s.box(1, 1, 0, .985).edge(1, 1, .985, .015).box(.55, .45, .985, 1.035, .05, .1, part=DARK),
    "steps": lambda s: s.box(1, 1, 0, .52).edge(1, 1, .52, .01).box(.82, .82, .52, .74).edge(.82, .82, .74, .01).box(.62, .62, .74, .92).edge(.62, .62, .92, .01).box(.36, .36, .92, 1.0, part=CROWN),
    "deco": lambda s: s.prism(cross(1, 1, .10), 0, .42).prism(cross(.80, .80, .12), .42, .70).prism(cross(.60, .60, .10), .70, .86).prism(cross(.44, .44, .08), .86, .93, part=CROWN, cap=CROWN).prism(cut(.32, .32, .08), .93, .975, .55, part=CROWN, cap=CROWN).prism(cut(.10, .10, .03), .975, 1.16, .12, part=CROWN, cap=CROWN),
    "glass": lambda s: s.prism(cut(1, 1, .14), 0, .97, .93).prism(cut(.86, .86, .12), .97, 1.0, part=CROWN),
    "taper": lambda s: s.box(1, 1, 0, .05).prism(cut(.98, .98, .02), .05, .94, .66).prism(cut(.60, .60, .02), .94, 1.0, .9, part=CROWN),
    "pair": lambda s: s.box(.52, .92, 0, 1.0, -.22, -.04).edge(.52, .92, 1.0, .012, x=-.22, y=-.04).box(.52, .92, 0, .86, .24, .04).edge(.52, .92, .86, .012, x=.24, y=.04).box(.3, .4, .86, .90, .24, 0, part=DARK),
    "cross": lambda s: s.prism(cross(1, 1, .20), 0, .95).prism(cross(.80, .80, .16), .95, 1.0, part=CROWN).box(.3, .3, 1.0, 1.05, part=DARK),
    "podium": lambda s: s.box(1, 1, 0, .16).edge(1, 1, .16, .008).box(.66, .58, .16, .98, .06, -.05).edge(.66, .58, .98, .02, x=.06, y=-.05).box(.4, .3, .98, 1.03, .06, -.05, part=DARK),
    "round": lambda s: s.prism(oval(1, 1, 20), 0, .96).prism(oval(.90, .90, 20), .96, 1.0, part=CROWN),
    "slant": lambda s: s.box(1, 1, 0, .80).prism([(-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5)], .80, 1.0, 1.0, cap=CROWN),
    "ell": lambda s: s.box(1, .46, 0, 1.0, 0, -.27).edge(1, .46, 1.0, .02, y=-.27).box(.46, .54, 0, .92, -.27, .23).edge(.46, .54, .92, .02, x=-.27, y=.23).box(.2, .2, 1.0, 1.10, .2, -.27, part=DARK),
    "court": lambda s: s.box(1, .34, 0, 1.0, 0, -.33).box(.32, .66, 0, 1.0, -.34, .17).box(.32, .66, 0, .97, .34, .17).edge(1, .34, 1.0, .02, y=-.33).box(.18, .16, 1.0, 1.09, .1, -.33, part=DARK),
    "walkup": lambda s: s.box(1, 1, 0, .94).box(1.05, 1.04, .94, .985, part=CROWN).edge(1, 1, .985, .03).box(.22, .3, .985, 1.12, .2, .1, part=DARK),
    "spire": lambda s: s.prism(cut(1, 1, .06), 0, .30).prism(cut(.78, .78, .10), .30, .72, .94).prism(cut(.66, .66, .12), .72, .88, .82).prism(cut(.46, .46, .10), .88, .95, .7, part=CROWN, cap=CROWN).prism(cut(.16, .16, .05), .95, 1.25, .1, part=CROWN, cap=CROWN),
}


def kit():
    names = []
    for n, f in KIT.items():
        ob = f(Shape()).done("K_" + n)
        if n == "slant":  # one side of the top rises
            for v in ob.data.vertices:
                if v.co.z > .99 and v.co.x < 0:
                    v.co.z = .82
        names.append("K_" + n)
    s = Shape()  # a wooden water tank on its legs, 1 unit = 1 metre
    s.prism(oval(3.6, 3.6, 12), 2.6, 6.2, part=DARK).prism(oval(3.9, 3.9, 12), 6.2, 7.5, .06, part=CROWN, cap=CROWN)
    for a, b in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
        s.box(.22, .22, 0, 2.6, a * 1.1, b * 1.1, part=DARK)
    s.done("R_tank")
    Shape().box(6, 4, 0, 3.0, part=DARK).box(2.2, 2.2, 3.0, 4.3, -1.4, .4, part=DARK).box(1.4, 1.4, 3.0, 3.8, 1.6, -.6, part=CROWN).done("R_plant")
    Shape().box(3.2, 5, 0, 2.9, part=WALL).prism(oval(.5, .5, 6), 2.9, 12, .25, part=CROWN).done("R_mast")
    # trees: a trunk and three lumps of leaves
    for n, sub in (("T_tree", 2), ("T_far", 1)):
        bm = bmesh.new()
        for (x, y, z, r) in (((0, 0, 6.4, 3.1), (1.7, .6, 5.2, 2.2), (-1.3, -1.1, 5.5, 2.4)) if sub == 2 else ((0, 0, 5.8, 3.6),)):
            v = bmesh.ops.create_icosphere(bm, subdivisions=sub if sub == 1 else 2, radius=r)["verts"]
            for q in v:
                k = 1 + .30 * math.sin(q.co.x * 2.9 + z) * math.sin(q.co.y * 2.3 + x) + .16 * math.sin(q.co.z * 4.1 + q.co.x * 3)
                q.co = (q.co.x * k + x, q.co.y * k + y, q.co.z * k * .86 + z)
        for f in bm.faces:
            f.smooth = True
        me = bpy.data.meshes.new(n)
        bm.to_mesh(me)
        bm.free()
        ob = bpy.data.objects.new(n, me)
        bpy.context.scene.collection.objects.link(ob)
        me.materials.append(bpy.data.materials.new("leaf"))
        me.materials.append(bpy.data.materials.new("bark"))
        if sub == 2:
            t = Shape().prism(oval(.55, .55, 6), 0, 5, .6, part=1).done("tmp")
            for o in (ob, t):
                o.select_set(True)
            bpy.context.view_layer.objects.active = ob
            t.data.materials.clear()
            bpy.ops.object.join()
            bpy.ops.object.select_all(action="DESELECT")
    # boats: a ferry with two decks, and a small launch
    hull = [(-32, -5), (-24, -8), (20, -8), (32, -2), (32, 2), (20, 8), (-24, 8), (-32, 5)]
    Shape().prism(hull, -1, 3.4, 1.02, part=DARK).prism([(x * .86, z * .9) for x, z in hull], 3.4, 7.0).prism([(x * .74, z * .8) for x, z in hull], 7.0, 10.0).box(8, 7, 10, 13, 14, 0).prism(oval(2.6, 2.6, 10), 10, 16, .8, part=DARK, shift=(0, 0)).done("B_ferry")
    h2 = [(-9, -2.6), (4, -2.6), (10, 0), (4, 2.6), (-9, 2.6)]
    Shape().prism(h2, -.6, 1.6, 1.05, part=DARK).box(6, 3.8, 1.6, 3.9, -1.5, 0).box(2.4, 3, 3.9, 5.2, .2, 0).done("B_launch")
    return names


def bridge(name, a, b, tower, high, deck, stone, n=26):
    """A hung bridge from shore to shore: two towers, a stiff deck, swept cables and their hangers. In real metres, in place."""
    a, b = np.array(a), np.array(b)
    d = b - a
    L = np.linalg.norm(d)
    u, v = d / L, np.array([-d[1], d[0]]) / L
    s = Shape()

    def block(c, w, l, z0, z1, part=WALL, top=1.0):
        q = [c + u * sx * l / 2 + v * sy * w / 2 for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        base = [s.bm.verts.new((*p, z0)) for p in q]
        m = sum(q) / 4
        up = [s.bm.verts.new((*(m + (p - m) * top), z1)) for p in q]
        for i in range(4):
            s.bm.faces.new((base[i], base[(i + 1) % 4], up[(i + 1) % 4], up[i])).material_index = part
        s.bm.faces.new(up).material_index = part
        s.bm.faces.new(base[::-1]).material_index = part
    wide = 26
    T = [a + u * L * tower, a + u * L * (1 - tower)]
    for c in T:
        if stone:  # two pointed arches cut through: three legs and the crown above
            for k in (-1, 0, 1):
                block(c + v * k * wide * .42, wide * .20, 9, -12, high - 18)
            block(c, wide * 1.08, 10, high - 18, high - 3)
            block(c, wide * 1.16, 11.5, high - 3, high)
            for k in (-.5, .5):  # the springing of the arches
                block(c + v * k * wide * .42 * 1.0, wide * .27, 9, high - 25, high - 18, top=1.5)
        else:
            for k in (-1, 1):
                block(c + v * k * wide * .5, 3.4, 5.5, -12, high, top=.8)
            for z in (deck - 4, deck + 17, high - 9):
                block(c, wide, 3.0, z, z + 4)
            for k in (-1, 1):
                block(c + v * k * wide * .5, 4.4, 6.5, high, high + 3, CROWN)
        block(c, wide * 1.35, 20, -14, 1.5)
    # the deck climbs from the shores
    m = 48
    ts = np.linspace(-.42, 1.42, m)
    hgt = lambda t: 1.0 + (deck - 1.0) * np.clip(np.minimum((t + .42) / .46, (1.42 - t) / .46), 0, 1) ** .8 + 3.5 * np.clip(1 - ((t - .5) / .5) ** 2, 0, 1)
    for t0, t1 in zip(ts, ts[1:]):
        p, q = a + u * L * t0, a + u * L * t1
        z0, z1 = hgt(t0), hgt(t1)
        for lo, hi, w, part in ((-2.6, 0, wide, WALL), (0, 1.3, .5, CROWN)):
            for side in ((0,) if w > 1 else (-1, 1)):
                o = v * side * wide / 2
                vs = [s.bm.verts.new((*(c + o + v * sy * w / 2), z + h)) for c, z in ((p, z0), (q, z1)) for h in (lo, hi) for sy in (-1, 1)]
                for f in ((0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)):
                    s.bm.faces.new([vs[i] for i in f]).material_index = ROOF if w > 1 and f == (2, 6, 7, 3) else part
        if t1 < .02 or t0 > .98:
            block((p + q) / 2, wide * .8, 4, -12, min(z0, z1) - 2.6)
    # cables
    def cable(t):
        lo = deck + 5.5
        if t < tower:
            k = max(0.0, (t + .12) / (tower + .12))
            return hgt(-.12) + (high - hgt(-.12)) * k ** 1.35
        if t > 1 - tower:
            return cable(1 - t)
        k = (t - .5) / (.5 - tower)
        return lo + (high - lo) * k * k

    def rod(p, q, r):
        p, q = np.array(p), np.array(q)
        w = unit(q - p)
        x = unit(np.cross(w, [0, 0, 1.0] if abs(w[2]) < .9 else [1.0, 0, 0]))
        y = np.cross(w, x)
        k = [s.bm.verts.new(e + (x * math.cos(t) + y * math.sin(t)) * r) for e in (p, q) for t in (0, 2.0944, 4.1888)]
        for i in range(3):
            s.bm.faces.new((k[i], k[(i + 1) % 3], k[3 + (i + 1) % 3], k[3 + i])).material_index = CROWN
    unit = lambda q: q / np.linalg.norm(q)
    ts = np.linspace(-.12, 1.12, n * 2 + 1)
    for side in (-1, -.32, .32, 1) if stone else (-1, 1):
        o = v * side * wide * .5
        pt = [(*(a + u * L * t + o), cable(t)) for t in ts]
        for p, q in zip(pt, pt[1:]):
            rod(p, q, .42)
        if abs(side) == 1:
            for t in np.linspace(-.10, 1.10, n * 3):
                z = cable(t)
                if z > hgt(t) + 2:
                    c = a + u * L * t + o
                    rod((*c, hgt(t)), (*c, z), .10)
    return s.done(name)


def ground(name, polys, y=-.5, wall=5.0):
    """Land: a flat top and a sea wall."""
    from mathutils.geometry import tessellate_polygon
    s = Shape()
    for part, poly in polys:
        P = np.array(poly)
        top = [s.bm.verts.new((*p, y + (.06 if part else 0))) for p in P]
        for t in tessellate_polygon([[(*p, 0) for p in P]]):
            f = s.bm.faces.new([top[i] for i in t])
            f.material_index = part
        if part == 0:
            low = [s.bm.verts.new((*p, y - wall)) for p in P]
            for i in range(len(P)):
                j = (i + 1) % len(P)
                s.bm.faces.new((top[i], top[j], low[j], low[i])).material_index = 3
    return s.done(name)


# ------------------------------------------------------------------ what stands where
def hill(x, z, cx, cz, rx, rz):
    return math.exp(-((x - cx) / rx) ** 2 - ((z - cz) / rz) ** 2)


STYLES = dict(glass=0, stone=1, brick=2, concrete=3, dark=4, tan=5, white=6)


def height(x, z, where):
    """(typical height, tail): two crowded hills of towers with low old streets between them."""
    r = rng.random()
    if where == "island":
        fidi = max(hill(x, z, 0, 60, 620, 700), .75 * hill(x, z, -520, -120, 230, 620))
        mid = max(hill(x, z, 250, -6050, 1150, 1050), .5 * hill(x, z, -900, -5000, 450, 600))
        up = .5 * hill(x, z, 800, -8300, 700, 1800) + .45 * hill(x, z, -700, -8600, 500, 1800)
        k = max(fidi, mid, up)
        base = 20 + 105 * k
        h = base * rng.uniform(.55, 1.25) + 270 * max(fidi, mid) ** 1.2 * r ** 1.75  # about a fifth of the towers come near the top, as in the views it is modelled on
        if k < .22 and r > .93:
            h = rng.uniform(50, 85)
        return max(h, 13)
    a, b = at(40.6925, -73.9855), at(40.7165, -74.0350)
    k = max(hill(x, z, *a, 520, 600), .8 * hill(x, z, *b, 420, 700), .55 * hill(x, z, *at(40.7460, -73.9500), 420, 500), .4 * hill(x, z, *at(40.7180, -73.9640), 200, 700))
    return 11 + 8 * r + (60 + 170 * r ** 2.5) * k


def pick(h):
    r = rng.random()
    if h > 170:
        shape = rng.choice(["glass", "taper", "deco", "spire", "cross", "slant", "podium", "steps"], p=[.18, .13, .13, .08, .15, .11, .11, .11])
    elif h > 75:
        shape = rng.choice(["slab", "steps", "deco", "glass", "pair", "cross", "podium", "round", "slant"], p=[.17, .22, .10, .10, .10, .13, .10, .03, .05])
    elif h > 32:
        shape = rng.choice(["slab", "steps", "ell", "court", "walkup", "podium"], p=[.26, .20, .15, .14, .17, .08])
    else:
        shape = rng.choice(["walkup", "ell", "court", "slab"], p=[.62, .14, .12, .12])
    if shape in ("deco", "spire"):
        style = rng.choice(["stone", "tan", "white"], p=[.55, .30, .15])
    elif shape in ("glass", "taper", "slant", "round"):
        style = rng.choice(["glass", "dark", "white"], p=[.62, .28, .10])
    elif h > 75:
        style = rng.choice(["stone", "tan", "glass", "dark", "concrete", "white", "brick"], p=[.24, .14, .20, .10, .14, .08, .10])
    else:
        style = rng.choice(["brick", "tan", "stone", "concrete", "white"], p=[.42, .24, .14, .12, .08])
    del r
    return shape, STYLES[style]


NEAR = lambda x, z, w, d: abs(x) < 266 + w / 2 and abs(z) < 64 + d / 2


def fill(poly, where, x0, x1, z0, z1, bx, bz, street, avenue, lot, parks, inset):
    out = []
    P = np.array(poly)
    x0, x1 = max(x0, P[:, 0].min()), min(x1, P[:, 0].max())
    # the avenue the block stands on runs from river to river, and stays open to the evening sun
    zs, z = [], 16.0
    while z < max(abs(z0), abs(z1)):
        zs.append((z, z + bz))
        z += bz + street
    rows = [r for r in [*zs, *[(-b, -a) for a, b in zs]] if r[0] < z1 and r[1] > z0]
    for za, zb in rows:
        k0 = int(math.floor(x0 / (bx + avenue)))
        for k in range(k0, int(x1 / (bx + avenue)) + 1):
            xa = k * (bx + avenue) + avenue / 2
            mx, mz = xa + bx / 2, (za + zb) / 2
            if not (inside(poly, mx, mz) or edge(poly, np.array(mx), np.array(mz)) < 120):
                continue
            h0 = height(mx, mz, where)
            x = xa
            while x < xa + bx - 7:
                w = lot * rng.uniform(.6, 1.5) * (1.35 if h0 > 90 else 1)
                w = min(w, xa + bx - x)
                if xa + bx - x - w < 9:
                    w = xa + bx - x
                deep = w > 24 and (h0 > 85 or rng.random() < .3)
                for za2, zb2 in (((za, zb),) if deep else ((za, (za + zb) / 2 - .5), ((za + zb) / 2 + .5, zb))):
                    d = zb2 - za2
                    cx, cz = x + w / 2, (za2 + zb2) / 2
                    cor = [(cx + a * w / 2, cz + b * d / 2) for a in (-1, 1) for b in (-1, 1)]
                    if NEAR(cx, cz, w, d) or not all(inside(poly, *c) for c in cor) or edge(poly, np.array(cx), np.array(cz)) < inset + min(w, d) / 2 or any(inside(q, *c) for q in parks for c in cor) or rng.random() < .025:
                        continue
                    h = height(cx, cz, where)
                    h = min(h, min(w, d) * 9.5)
                    shape, style = pick(h)
                    g = .3 if h < 40 else rng.uniform(.5, 3)
                    out.append([cx, cz, w - g, d - g, h, list(KIT).index(shape), style, rng.integers(256)])
                x += w
    return out


def city():
    parks = [BATTERY, CENTRAL]
    zone = [ISLAND, "island"]
    b = fill(*zone, -3000, 3000, -2300, 1300, 112, 56, 15, 24, 25, parks, 22)
    b += fill(*zone, -3000, 3000, -12000, -2315, 236, 60, 18, 30, 42, parks, 26)
    b += fill(ISLAND, "island", -3000, 6000, -21000, -12020, 236, 60, 18, 30, 80, parks, 30)
    b += fill(BROOKLYN, "far", 800, 6200, -8000, 5200, 180, 60, 18, 22, 62, [], 30)
    b += fill(JERSEY, "far", -5200, 0, -9000, 3500, 180, 60, 18, 22, 62, [], 30)
    b = np.array([q for q in b if q[1] < 9000])
    # one tall slab of glass on the west side, and a few more high neighbours, so the downtown has a peak
    K = list(KIT)
    for x, z, w, h, s, st in ((-455, -190, 58, 405, "taper", 0), (-330, 250, 44, 262, "deco", 1), (330, 190, 40, 283, "spire", 1), (120, 330, 42, 236, "slant", 0), (-140, -260, 46, 248, "cross", 4), (420, -170, 38, 226, "deco", 5)):
        b = b[~((np.abs(b[:, 0] - x) < (b[:, 2] + w) / 2) & (np.abs(b[:, 1] - z) < (b[:, 3] + w) / 2))]
        b = np.concatenate((b, [[x, z, w, w, h, K.index(s), st, int(rng.integers(256))]]))
    return b


def trees():
    out = []
    ways = [[(TIP[0][0], TIP[0][1] - 15), tuple(np.mean(BATTERY, 0))], [tuple(np.mean(BATTERY, 0)), (TIP[3][0] + 20, TIP[3][1])], [tuple(np.mean(BATTERY, 0)), (TIP[5][0], TIP[5][1] + 12)]]
    for poly, n in ((BATTERY, 1500), (GOVERNORS, 800), (CENTRAL, 4200)):
        P = np.array(poly)
        c = rng.uniform(P.min(0), P.max(0), (n * 6, 2))
        c = c[inside(poly, c[:, 0], c[:, 1]) & (edge(poly, c[:, 0], c[:, 1]) > 7)]
        lawn = np.sin(c[:, 0] * .021 + 1) * np.sin(c[:, 1] * .026) < .55  # open lawns
        way = np.min([edge(w, c[:, 0], c[:, 1]) for w in WAYS], 0) > 6
        c = c[lawn & way][:n]
        out += [[x, z, rng.uniform(1.0, 1.9), rng.integers(256)] for x, z in c]
    # street trees near the block's own streets
    for x in np.arange(-1500, 1500, 17):
        for z in (-14.2, 14.2):
            if abs(x) > 266 and rng.random() < .6 and inside(ISLAND, x, z) and edge(ISLAND, np.array(x), np.array(z)) > 20:
                out.append([x, z, rng.uniform(.5, .9), rng.integers(256)])
    del ways
    return np.array(out)


def _ways():
    m = np.mean(BATTERY, 0)
    B_ = np.array(TIP)
    w = [[p, m] for p in B_[[0, 2, 3, 5]]]
    ring = [m + (p - m) * .62 for p in B_]
    w += [[p, q] for p, q in zip(ring, ring[1:] + ring[:1])]
    C_ = np.array(CENTRAL)
    c = C_.mean(0)
    ring = [c + (p - c) * .72 for p in C_]
    w += [[p, q] for p, q in zip(ring, ring[1:] + ring[:1])] + [[C_[0] * .7 + C_[1] * .3, C_[3] * .7 + C_[2] * .3], [C_[0] * .3 + C_[1] * .7, C_[3] * .3 + C_[2] * .7]]
    return w


WAYS = _ways()


# ------------------------------------------------------------------ the map the game lights the city with
def chart(b, N=2048, size=5120, ox=-2560, oz=-3500):
    """Red: how high the evening shadow reaches here. Green: how tall the building here is. Blue: street, pavement, grass, path. All in steps of 2 m."""
    px = size / N
    Hm, use = np.zeros((N, N), np.float32), np.zeros((N, N), np.uint8)
    X, Z = np.meshgrid(ox + (np.arange(N) + .5) * px, oz + (np.arange(N) + .5) * px)
    land = inside(ISLAND, X, Z)
    use[land] = 0
    pav = lambda x, z, w, d, m, v: use.__setitem__((slice(max(int((z - d / 2 - m - oz) / px), 0), max(int((z + d / 2 + m - oz) / px) + 1, 0)), slice(max(int((x - w / 2 - m - ox) / px), 0), max(int((x + w / 2 + m - ox) / px) + 1, 0))), v)
    for x, z, w, d, h, *_ in b:
        if abs(x) < 3200 and -4000 < z < 2200:
            pav(x, z, w, d, 4.5, 64)
    shr = dict(steps=.8, deco=.8, taper=.85, spire=.75)
    K = list(KIT)
    near = [[x, z, 34, 36, h, 0, 0, 0] for x, z, h in ((s * v, t * 34, 105) for s in (-1, 1) for t in (-1, 1) for v in (60, 98, 136, 174, 212))] + [[0, t * 26, 90, 22, 24, 0, 0, 0] for t in (-1, 1)]
    for x, z, w, d, h, k, *_ in [*b, *near]:
        if not (abs(x) < 3200 and -4000 < z < 2200):
            continue
        for s, f in ((1, .55 if K[int(k)] in shr else 1), (shr.get(K[int(k)], 1), .9 if K[int(k)] in shr else 1), (.45, 1)):
            i0, i1, j0, j1 = [int(round(v)) for v in ((z - d * s / 2 - oz) / px, (z + d * s / 2 - oz) / px, (x - w * s / 2 - ox) / px, (x + w * s / 2 - ox) / px)]
            t = Hm[max(i0, 0):max(i1, 0), max(j0, 0):max(j1, 0)]
            np.maximum(t, h * f, out=t)
    for poly in (BATTERY,):
        m = inside(poly, X, Z)
        use[m] = 128
    for way in WAYS:
        use[(edge(way, X, Z) < 3.2) & (use == 128)] = 192
    rim = land & (edge(ISLAND, X, Z) < 14)
    use[rim] = 192
    # the sun stands in the west, low: walk from the sunny side and carry the shadow along
    S = Hm.copy()
    f = SUN[2] / -SUN[0]
    drop = px * math.hypot(1, f) * SUN[1] / math.hypot(SUN[0], SUN[2])
    rows = np.arange(N, dtype=np.float32)
    for j in range(1, N):
        S[:, j] = np.maximum(S[:, j], np.interp(rows + f, rows, S[:, j - 1]) - drop)
    from PIL import Image
    im = np.stack((np.clip(np.ceil(S / 2), 0, 255), np.clip(np.ceil(Hm / 2), 0, 255), use), -1).astype(np.uint8)
    Image.fromarray(im).save(os.path.join(OUT, "island.png"))
    return dict(x=ox, z=oz, size=size)


def write(ob, book):
    me = ob.data
    me.calc_loop_triangles()
    t = me.loop_triangles
    n = len(t)
    v, m, nr = np.empty(n * 3, np.int32), np.empty(n, np.int32), np.empty(n * 9, np.float32)
    t.foreach_get("vertices", v)
    t.foreach_get("material_index", m)
    co = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    t.foreach_get("split_normals", nr)
    P, N_, M = co[v], nr.reshape(-1, 3), np.repeat(m, 3)
    # Blender (x, y, z up) carries (x, z, height) here, a mirror: turn every triangle over
    P, N_ = P[:, [0, 2, 1]], N_[:, [0, 2, 1]]
    key = np.concatenate((np.round(P * 4096), np.round(N_ * 100), M[:, None]), 1).astype(np.int64)
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    idx = inv.ravel().reshape(-1, 3)[:, ::-1].astype(np.uint32)
    d = dict(pos=P[first].astype(np.float32), nor=N_[first].astype(np.float32), uv=np.zeros((len(first), 2), np.float32), mat=M[first].astype(np.uint8), index=idx)
    parts = {}
    with open(os.path.join(OUT, ob.name + ".raw"), "wb") as f:
        for k, a in d.items():
            parts[k] = [f.tell(), a.dtype.name, int(a.size)]
            f.write(a.tobytes())
            f.write(b"\0" * (-f.tell() % 4))
    book[ob.name] = {"tris": len(idx), "parts": parts}


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    kit()
    A = at
    bridge("X_stone", A(40.7080, -73.9992), A(40.7038, -73.9947), .20, 84, 41, True)
    bridge("X_steel", A(40.7098, -73.9922), A(40.7046, -73.9892), .20, 102, 42, False)
    bridge("X_truss", A(40.7143, -73.9755), A(40.7118, -73.9695), .16, 102, 42, False)
    ground("L_island", [(0, ISLAND), (1, BATTERY), (1, CENTRAL)])
    ground("L_far", [(0, BROOKLYN), (0, JERSEY), (0, GOVERNORS), (1, [tuple(np.mean(GOVERNORS, 0) + (np.array(p) - np.mean(GOVERNORS, 0)) * .86) for p in GOVERNORS]), (0, ROOSEVELT)])
    # piers: fingers of boards along both rivers
    s = Shape()
    I = np.array(ISLAND)
    for side, z0, z1, step in ((-1, -5200, -700, 128), (1, 60, 560, 118), (1, -1700, -900, 160)):
        for z in np.arange(z0, z1, step):
            xs = np.linspace(-2600, 2600, 2601)
            hit = xs[inside(ISLAND, xs, np.full(2601, z))]
            if len(hit) < 2 or rng.random() < .22:
                continue
            x, ln = hit[0] if side < 0 else hit[-1], rng.uniform(90, 230)
            s.box(ln, rng.uniform(16, 30), -5, .1, x + side * (ln / 2 - 12), z, part=ROOF, cap=ROOF)
            if rng.random() < .55:
                s.box(ln * .7, 13, .1, rng.uniform(6, 10), x + side * ln * .5, z, cap=ROOF)
    del I
    s.done("L_piers")
    b = city()
    t = trees()
    where = chart(b)
    book = {}
    for ob in bpy.data.objects:
        if ob.type == "MESH":
            write(ob, book)
    print("BUILDINGS", len(b), "TREES", len(t), "kit", {k: v["tris"] for k, v in book.items()})
    np.round(b[:, :2] * 2).astype(np.int16).tofile(os.path.join(OUT, "b_at.i16"))
    np.stack((np.clip(b[:, 2], 1, 255), np.clip(b[:, 3], 1, 255), np.clip(b[:, 4] / 2, 1, 255), b[:, 5], b[:, 6], b[:, 7]), 1).round().astype(np.uint8).tofile(os.path.join(OUT, "b_is.u8"))
    np.round(t[:, :2] * 2).astype(np.int16).tofile(os.path.join(OUT, "t_at.i16"))
    np.stack((t[:, 2] * 100, t[:, 3]), 1).round().astype(np.uint8).tofile(os.path.join(OUT, "t_is.u8"))
    json.dump({"meshes": book, "kit": ["K_" + k for k in KIT], "buildings": len(b), "trees": len(t), "map": where}, open(os.path.join(OUT, "island.json"), "w"))
