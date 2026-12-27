"""Shared by city.py, people.py and storyboard.py: mesh building and preview materials.

1 Blender unit = 1 metre. The preview materials follow the same rules as M_MemorySurface in Unreal
(dark and rough in the blackout, true once remembered), so the storyboards are honest about them.
"""
import math
import os

import bpy  # first: as a pip module it is what makes bmesh and mathutils importable
import bmesh
import numpy as np
from mathutils import Vector

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
ART = os.path.join(ROOT, "Art")

# name: base colour, roughness, metallic, emissive colour, emissive strength, texture, metres one texture tile covers
MATERIALS = {
    "MI_Brick":      ((0.30, 0.105, 0.07), 0.82, 0.0, None, 0, "Brick", 2.4),
    "MI_BrickTan":   ((0.40, 0.27, 0.18), 0.80, 0.0, None, 0, "Brick", 2.4),
    "MI_BrickDark":  ((0.13, 0.075, 0.06), 0.80, 0.0, None, 0, "Brick", 2.4),
    "MI_Limestone":  ((0.50, 0.45, 0.38), 0.70, 0.0, None, 0, "Stone", 3.0),
    "MI_Concrete":   ((0.27, 0.27, 0.265), 0.78, 0.0, None, 0, "Concrete", 3.0),
    "MI_Trim":       ((0.50, 0.46, 0.40), 0.62, 0.0, None, 0, "Concrete", 3.0),
    "MI_Metal":      ((0.035, 0.04, 0.045), 0.42, 0.9, None, 0, "Concrete", 3.0),
    "MI_Steel":      ((0.46, 0.47, 0.48), 0.28, 1.0, None, 0, "Concrete", 3.0),
    "MI_Glass":      ((0.02, 0.028, 0.035), 0.06, 0.0, None, 0, None, 1),
    "MI_CurtainGlass": ((0.035, 0.05, 0.06), 0.05, 0.35, None, 0, None, 1),
    "MI_GlassClear": ((0.8, 0.9, 0.9), 0.03, 0.0, None, 0, None, 1),
    "MI_WindowLit":  ((0.05, 0.045, 0.04), 0.10, 0.0, (1.0, 0.62, 0.30), 1.5, None, 1),
    "MI_WindowCool": ((0.04, 0.045, 0.05), 0.10, 0.0, (0.60, 0.78, 1.0), 1.1, None, 1),
    "MI_Shop":       ((0.05, 0.05, 0.05), 0.08, 0.0, (1.0, 0.72, 0.44), 1.3, None, 1),
    "MI_LampHead":   ((0.2, 0.2, 0.2), 0.3, 0.0, (1.0, 0.72, 0.42), 22, None, 1),
    "MI_Bulb":       ((0.5, 0.45, 0.4), 0.4, 0.0, (1.0, 0.70, 0.40), 9, None, 1),
    "MI_Screen":     ((0.01, 0.01, 0.012), 0.15, 0.0, (0.45, 0.70, 1.0), 2.2, None, 1),
    "MI_SignTeal":   ((0.02, 0.10, 0.10), 0.4, 0.0, (0.05, 0.75, 0.70), 5, None, 1),
    "MI_SignRose":   ((0.12, 0.02, 0.05), 0.4, 0.0, (1.0, 0.12, 0.28), 5, None, 1),
    "MI_SignGold":   ((0.12, 0.08, 0.02), 0.4, 0.0, (1.0, 0.58, 0.12), 5, None, 1),
    "MI_Asphalt":    ((0.040, 0.041, 0.043), 0.62, 0.0, None, 0, "Asphalt", 4.0),
    "MI_Sidewalk":   ((0.21, 0.205, 0.195), 0.72, 0.0, None, 0, "Sidewalk", 3.0),
    "MI_Paint":      ((0.55, 0.53, 0.47), 0.6, 0.0, None, 0, "Concrete", 3.0),
    "MI_Plaster":    ((0.42, 0.40, 0.34), 0.85, 0.0, None, 0, "Plaster", 2.0),
    "MI_PlasterGreen": ((0.20, 0.27, 0.22), 0.85, 0.0, None, 0, "Plaster", 2.0),
    "MI_WoodFloor":  ((0.20, 0.105, 0.05), 0.45, 0.0, None, 0, "Wood", 1.35),
    "MI_WoodDark":   ((0.10, 0.05, 0.028), 0.42, 0.0, None, 0, "Wood", 1.35),
    "MI_Linen":      ((0.46, 0.42, 0.34), 0.95, 0.0, None, 0, "Canvas", 0.12),
    "MI_Upholstery": ((0.16, 0.06, 0.05), 0.95, 0.0, None, 0, "Wool", 0.12),
    "MI_AwningRed":  ((0.30, 0.03, 0.03), 0.85, 0.0, None, 0, "Canvas", 0.18),
    "MI_AwningGreen": ((0.03, 0.15, 0.085), 0.85, 0.0, None, 0, "Canvas", 0.18),
    "MI_Leaf":       ((0.03, 0.075, 0.022), 0.7, 0.0, None, 0, None, 1),
    "MI_CarBlue":    ((0.02, 0.07, 0.19), 0.18, 0.55, None, 0, None, 1),
    "MI_CarSand":    ((0.42, 0.36, 0.27), 0.2, 0.5, None, 0, None, 1),
    "MI_CarGraphite": ((0.06, 0.065, 0.07), 0.2, 0.6, None, 0, None, 1),
    "MI_CabYellow":  ((0.72, 0.36, 0.015), 0.25, 0.1, None, 0, None, 1),
    "MI_White":      ((0.62, 0.62, 0.60), 0.35, 0.0, None, 0, None, 1),
    "MI_Rubber":     ((0.015, 0.015, 0.015), 0.9, 0.0, None, 0, None, 1),
    "MI_GlassTint": ((0.10, 0.13, 0.13), 0.03, 0.0, None, 0, None, 1),
    "MI_Chrome":     ((0.62, 0.63, 0.64), 0.09, 1.0, None, 0, None, 1),
    "MI_PaintRed":   ((0.33, 0.022, 0.014), 0.34, 0.0, None, 0, None, 1),
    "MI_PaintGreen": ((0.018, 0.085, 0.052), 0.38, 0.0, None, 0, None, 1),
    "MI_PaintBlack": ((0.016, 0.017, 0.019), 0.36, 0.0, None, 0, None, 1),
    "MI_PlasticDark": ((0.028, 0.029, 0.031), 0.62, 0.0, None, 0, None, 1),
    "MI_TailLight":  ((0.26, 0.006, 0.006), 0.12, 0.0, (1.0, 0.03, 0.02), .35, None, 1),
    "MI_Amber":      ((0.50, 0.16, 0.01), 0.14, 0.0, None, 0, None, 1),
    "MI_Foliage":    ((0.05, 0.12, 0.03), 0.7, 0.0, None, 0, None, 1),
    "MI_Bread":      ((0.42, 0.20, 0.07), 0.75, 0.0, None, 0, None, 1),
    # Rooms seen through windows. The walls glow a little, as if a lamp were on: no real light per window.
    "MI_RoomWarm":   ((0.40, 0.30, 0.20), 0.9, 0.0, (1.0, 0.60, 0.28), .62, None, 1),
    "MI_RoomWarmDim": ((0.34, 0.25, 0.17), 0.9, 0.0, (1.0, 0.54, 0.24), 0.30, None, 1),
    "MI_RoomCool":   ((0.34, 0.36, 0.38), 0.9, 0.0, (0.68, 0.84, 1.0), .50, None, 1),
    "MI_RoomCoolDim": ((0.28, 0.30, 0.32), 0.9, 0.0, (0.62, 0.80, 1.0), 0.24, None, 1),
    "MI_RoomDark":   ((0.085, 0.08, 0.075), 0.9, 0.0, None, 0, None, 1),
    # People. Skin and hair are only good enough for the stand-ins; MetaHumans bring their own.
    "MI_SkinWarm":   ((0.50, 0.27, 0.18), 0.48, 0.0, None, 0, None, 1),
    "MI_SkinPale":   ((0.60, 0.38, 0.29), 0.50, 0.0, None, 0, None, 1),
    "MI_SkinDeep":   ((0.155, 0.072, 0.042), 0.44, 0.0, None, 0, None, 1),
    "MI_SkinTan":    ((0.36, 0.195, 0.12), 0.50, 0.0, None, 0, None, 1),
    "MI_LipsWarm":   ((0.40, 0.15, 0.12), 0.40, 0.0, None, 0, None, 1),
    "MI_LipsDeep":   ((0.16, 0.055, 0.045), 0.38, 0.0, None, 0, None, 1),
    "MI_EyeWhite":   ((0.62, 0.59, 0.55), 0.10, 0.0, None, 0, None, 1),
    "MI_EyeBrown":   ((0.055, 0.025, 0.012), 0.06, 0.0, None, 0, None, 1),
    "MI_EyeGrey":    ((0.13, 0.19, 0.22), 0.06, 0.0, None, 0, None, 1),
    "MI_Teeth":     ((0.58, 0.53, 0.44), 0.25, 0.0, None, 0, None, 1),
    "MI_Pupil":      ((0.004, 0.004, 0.004), 0.05, 0.0, None, 0, None, 1),
    "MI_HairBlack":  ((0.013, 0.010, 0.009), 0.52, 0.0, None, 0, None, 1),
    "MI_HairBrown":  ((0.055, 0.028, 0.016), 0.52, 0.0, None, 0, None, 1),
    "MI_HairGrey":   ((0.25, 0.24, 0.235), 0.55, 0.0, None, 0, None, 1),
    "MI_HairWhite":  ((0.36, 0.35, 0.335), 0.62, 0.0, None, 0, None, 1),
    "MI_Denim":      ((0.055, 0.085, 0.16), 0.88, 0.0, None, 0, "Denim", 0.13),
    "MI_CoatOlive":  ((0.075, 0.075, 0.045), 0.86, 0.0, None, 0, "Canvas", 0.10),
    "MI_CoatBlack":  ((0.022, 0.022, 0.026), 0.92, 0.0, None, 0, "Wool", 0.12),
    "MI_Hoodie":     ((0.15, 0.155, 0.165), 0.95, 0.0, None, 0, "Knit", 0.08),
    "MI_KnitRust":   ((0.27, 0.085, 0.035), 0.95, 0.0, None, 0, "Knit", 0.08),
    "MI_KnitMustard": ((0.36, 0.21, 0.04), 0.95, 0.0, None, 0, "Knit", 0.08),
    "MI_ShirtNavy":  ((0.022, 0.032, 0.075), 0.85, 0.0, None, 0, "Canvas", 0.10),
    "MI_ShirtWhite": ((0.52, 0.51, 0.48), 0.85, 0.0, None, 0, "Canvas", 0.10),
    "MI_TrouserGrey": ((0.075, 0.075, 0.08), 0.9, 0.0, None, 0, "Wool", 0.12),
    "MI_TrouserBrown": ((0.11, 0.075, 0.05), 0.9, 0.0, None, 0, "Canvas", 0.10),
    "MI_JacketYellow": ((0.55, 0.30, 0.02), 0.6, 0.0, None, 0, "Canvas", 0.10),
    "MI_Gear":       ((0.020, 0.034, 0.062), 0.62, 0.12, None, 0, "Gear", 0.075),
    "MI_GearTrim":   ((0.30, 0.20, 0.09), 0.38, 0.6, None, 0, "Gear", 0.24),
    "MI_Paper":      ((0.5, 0.5, 0.5), 0.88, 0.0, None, 0, "Paper", 1.0),
    "MI_Brass":      ((0.42, 0.27, 0.10), 0.34, 1.0, None, 0, "Concrete", 3.0),
    "MI_LensGlow":   ((0.02, 0.05, 0.07), 0.08, 0.0, (0.30, 0.72, 1.0), 6, None, 1),
    "MI_WoodPolished": ((0.17, 0.075, 0.034), 0.26, 0.0, None, 0, "Wood", 1.35),
    "MI_Enamel":     ((0.58, 0.57, 0.52), 0.18, 0.0, None, 0, None, 1),
    "MI_EnamelGreen": ((0.17, 0.27, 0.22), 0.30, 0.0, None, 0, None, 1),
    "MI_CoatOliveEnamel": ((0.055, 0.075, 0.040), 0.25, 0.0, None, 0, None, 1),
    "MI_Tile":       ((0.55, 0.56, 0.52), 0.12, 0.0, None, 0, None, 1),
    "MI_Marble":     ((0.48, 0.45, 0.40), 0.24, 0.0, None, 0, "Concrete", 1.6),
    "MI_PlasticRed": ((0.36, 0.022, 0.014), 0.32, 0.0, None, 0, None, 1),
    "MI_PlasticGreen": ((0.03, 0.15, 0.075), 0.32, 0.0, None, 0, None, 1),
    "MI_ClothRed":   ((0.22, 0.026, 0.024), 0.80, 0.0, None, 0, None, 1),
    "MI_ClothGreen": ((0.035, 0.11, 0.065), 0.80, 0.0, None, 0, None, 1),
    "MI_RugRed":     ((0.20, 0.030, 0.026), 0.98, 0.0, None, 0, "Wool", 0.10),
    "MI_Cardboard":  ((0.33, 0.21, 0.115), 0.88, 0.0, None, 0, "Plaster", 0.7),
    "MI_Board":      ((0.018, 0.10, 0.045), 0.30, 0.0, None, 0, None, 1),
    "MI_Terracotta": ((0.32, 0.12, 0.060), 0.80, 0.0, None, 0, "Plaster", 0.7),
    "MI_GlassBrown": ((0.085, 0.030, 0.008), 0.08, 0.0, None, 0, None, 1),
    "MI_Coffee":     ((0.018, 0.008, 0.004), 0.08, 0.0, None, 0, None, 1),
    "MI_Soil":       ((0.030, 0.020, 0.013), 0.98, 0.0, None, 0, "Asphalt", 0.6),
    "MI_Leather":    ((0.045, 0.026, 0.016), 0.5, 0.0, None, 0, "Plaster", 0.6),
}


# ---------------------------------------------------------------- mesh building
class Build:
    def __init__(self, name):
        self.name, self.bm, self.slots, self.own_uv, self.soft = name, bmesh.new(), [], {}, False

    def slot(self, mat):
        if mat not in self.slots:
            self.slots.append(mat)
        return self.slots.index(mat)

    def box(self, x0, x1, y0, y1, z0, z1, mat, skip=()):
        """skip: faces that can never be seen, e.g. ("back", "bottom")."""
        i = self.slot(mat)
        v = [self.bm.verts.new(c) for c in ((x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
                                            (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1))]
        made = []
        for n, f in dict(bottom=(0, 3, 2, 1), top=(4, 5, 6, 7), front=(0, 1, 5, 4), right=(1, 2, 6, 5),
                         back=(2, 3, 7, 6), left=(3, 0, 4, 7)).items():
            if n not in skip:
                made.append(self.bm.faces.new([v[k] for k in f]))
                made[-1].material_index = i
        return made

    def tube(self, a, b, r, mat, sides=12, r2=None):
        i, a, b = self.slot(mat), Vector(a), Vector(b)
        q = (b - a).to_track_quat('Z', 'Y')
        rings = []
        for p, rad in ((a, r), (b, r if r2 is None else r2)):
            rings.append([self.bm.verts.new(p + q @ Vector((math.cos(t) * rad, math.sin(t) * rad, 0)))
                          for t in (2 * math.pi * k / sides for k in range(sides))])
        for k in range(sides):
            f = self.bm.faces.new((rings[0][k], rings[0][(k + 1) % sides], rings[1][(k + 1) % sides], rings[1][k]))
            f.material_index, f.smooth = i, True
        for ring, rev in ((rings[0], True), (rings[1], False)):
            self.bm.faces.new(ring[::-1] if rev else ring).material_index = i

    def sheet(self, corners, uv, mat="MI_Paper", curl=.006, seed=0, n=6):
        """A thin page. corners: bottom left, bottom right, top right, top left, seen from its front. uv: x0, y0, x1, y1."""
        i, c = self.slot(mat), [Vector(p) for p in corners]
        out = (c[1] - c[0]).cross(c[3] - c[0]).normalized()
        g = []
        for a in range(n + 1):
            for b in range(n + 1):
                u, v = b / n, a / n
                p = (c[0] * (1 - u) + c[1] * u) * (1 - v) + (c[3] * (1 - u) + c[2] * u) * v
                edge = (2 * abs(u - .5)) ** 3 * (.6 + .4 * math.sin(seed)) + (2 * abs(v - .5)) ** 3 * (.6 + .4 * math.cos(seed * 1.7))
                g.append((self.bm.verts.new(p + out * (.0012 + curl * (edge + .35 + .35 * math.sin(u * 5 + seed) * math.sin(v * 4 + seed)))),
                          (uv[0] + (uv[2] - uv[0]) * u, uv[1] + (uv[3] - uv[1]) * v)))
        for a in range(n):
            for b in range(n):
                q = [g[a * (n + 1) + b], g[a * (n + 1) + b + 1], g[(a + 1) * (n + 1) + b + 1], g[(a + 1) * (n + 1) + b]]
                f = self.bm.faces.new([v for v, _ in q])
                f.material_index, f.smooth = i, True
                self.own_uv[f] = {v: t for v, t in q}

    def loft(self, sections, mat, smooth=True):
        """Closed skin through rings with equal point counts."""
        i = self.slot(mat)
        rings = [[self.bm.verts.new(p) for p in s] for s in sections]
        n = len(rings[0])
        for a, b in zip(rings, rings[1:]):
            for k in range(n):
                f = self.bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
                f.material_index, f.smooth = i, smooth
        self.bm.faces.new(rings[0][::-1]).material_index = i
        self.bm.faces.new(rings[-1]).material_index = i

    def lathe(self, at, prof, mat, sides=32, axis=(0, 0, 1), smooth=True, wobble=None):
        """Turned on a lathe. prof: (radius, height along the axis). A repeated point gives a hard edge."""
        i, at, q = self.slot(mat), Vector(at), Vector(axis).to_track_quat('Z', 'Y')
        rings = []
        for r, h in prof:
            if r < 1e-6:
                rings.append([self.bm.verts.new(at + q @ Vector((0, 0, h)))])
            else:
                rings.append([self.bm.verts.new(at + q @ Vector((math.cos(a) * r * (wobble(k, h) if wobble else 1), math.sin(a) * r * (wobble(k, h) if wobble else 1), h)))
                              for k, a in ((k, 2 * math.pi * k / sides) for k in range(sides))])
        for (p, a), (o, c) in zip(zip(prof, rings), zip(prof[1:], rings[1:])):
            if p == o:
                continue
            for k in range(sides):
                n = (k + 1) % sides
                f = [a[k], a[n], c[n], c[k]] if len(a) > 1 and len(c) > 1 else [a[0], c[n], c[k]] if len(c) > 1 else [a[k], a[n], c[0]] if len(a) > 1 else None
                if f:
                    f = self.bm.faces.new(f)
                    f.material_index, f.smooth = i, smooth

    def rbox(self, x0, x1, y0, y1, z0, z1, mat, r=.02, seg=2, at=None, turn=0.0):
        """A box with really rounded edges. at/turn: spin it by turn degrees round the upright through at."""
        new = self.box(x0, x1, y0, y1, z0, z1, mat)  # by hand, not by index: bmesh reuses the numbers of deleted faces
        es = list({e for f in new for e in f.edges})
        vs = {v for f in new for v in f.verts}
        r = min(r, .49 * min(abs(x1 - x0), abs(y1 - y0), abs(z1 - z0)))
        out = bmesh.ops.bevel(self.bm, geom=es + list(vs), offset=r, segments=seg, profile=.5, affect='EDGES', clamp_overlap=True)
        for f in out["faces"]:
            f.material_index, f.smooth = self.slot(mat), True
        if turn:
            c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
            for v in {v for f in out["faces"] + [f for f in new if f.is_valid] for v in f.verts}:
                dx, dy = v.co.x - at[0], v.co.y - at[1]
                v.co.x, v.co.y = at[0] + dx * c - dy * s, at[1] + dx * s + dy * c

    def moulding(self, x0, x1, y0, y1, prof, mat):
        """Runs a profile round a rectangle with true mitred corners. prof: (how far out, height)."""
        i = self.slot(mat)
        rings = [[self.bm.verts.new(c) for c in ((x0 - o, y0 - o, z), (x1 + o, y0 - o, z), (x1 + o, y1 + o, z), (x0 - o, y1 + o, z))] for o, z in prof]
        for a, c in zip(rings, rings[1:]):
            for k in range(4):
                self.bm.faces.new((a[k], a[(k + 1) % 4], c[(k + 1) % 4], c[k])).material_index = i

    def prism(self, outline, along, u0, u1, mat, smooth=False):
        """Pushes an outline through space. along "x": outline is (y, z); "y": (x, z); "z": (x, y)."""
        put = {"x": lambda p, u: (u, p[0], p[1]), "y": lambda p, u: (p[0], u, p[1]), "z": lambda p, u: (p[0], p[1], u)}[along]
        self.loft([[put(p, u) for p in outline] for u in (u0, u1)], mat, smooth)

    def pipe(self, pts, r, mat, sides=10, r2=None):
        """One bent tube through many points."""
        i, pts, up = self.slot(mat), [Vector(p) for p in pts], None
        if self.soft and 2 < len(pts) < 16:  # round the bends
            e = [pts[0] * 2 - pts[1]] + pts + [pts[-1] * 2 - pts[-2]]
            pts = [((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) / 2
                   for a, b, c, d in zip(e, e[1:], e[2:], e[3:]) for t in (0, .2, .4, .6, .8)] + [pts[-1]]
        rings = []
        for k, p in enumerate(pts):
            t = (pts[min(k + 1, len(pts) - 1)] - pts[max(k - 1, 0)]).normalized()
            if up is None:
                up = t.orthogonal().normalized()
            up = (up - t * up.dot(t)).normalized()
            side, rad = t.cross(up), r if r2 is None else r + (r2 - r) * k / (len(pts) - 1)
            rings.append([self.bm.verts.new(p + (up * math.cos(a) + side * math.sin(a)) * rad) for a in (2 * math.pi * q / sides for q in range(sides))])
        for a, c in zip(rings, rings[1:]):
            for q in range(sides):
                f = self.bm.faces.new((a[q], a[(q + 1) % sides], c[(q + 1) % sides], c[q]))
                f.material_index, f.smooth = i, True
        self.bm.faces.new(rings[0][::-1]).material_index = i
        self.bm.faces.new(rings[-1]).material_index = i

    def text(self, words, centre, height, depth, mat, face=(0, -1), width=None):
        """Raised letters standing on a wall. face: the way they look, in x and y. width: squeeze to fit."""
        cu = bpy.data.curves.new("words", "FONT")
        cu.body, cu.size, cu.extrude, cu.align_x, cu.align_y, cu.resolution_u = words, height, depth / 2, "CENTER", "CENTER", 3
        ob = bpy.data.objects.new("words", cu)
        bpy.context.scene.collection.objects.link(ob)
        bpy.context.view_layer.update()
        me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        k = min(1, width / max(ob.dimensions.x, .001)) if width else 1
        i, c, right = self.slot(mat), Vector(centre), Vector((-face[1], face[0], 0))
        vs = [self.bm.verts.new(c + right * (v.co.x * k) + Vector((0, 0, v.co.y)) + Vector((*face, 0)) * (v.co.z + depth / 2)) for v in me.vertices]
        for p in me.polygons:
            try:
                self.bm.faces.new([vs[q] for q in p.vertices]).material_index = i
            except ValueError:
                pass
        bpy.data.objects.remove(ob)
        bpy.data.curves.remove(cu)

    def wall(self, along, u0, u1, at, thick, z0, z1, mat, holes=(), inside=None):
        """A straight wall with openings. along "x": the wall runs in x and fills y from at to at + thick.
        holes: (u0, u1, z0, z1). inside: another material for the last 2 cm on the far side."""
        us = sorted({u0, u1, *(min(max(h[k], u0), u1) for h in holes for k in (0, 1))})
        for a, b in zip(us, us[1:]):
            mid, cuts, z = (a + b) / 2, sorted((h[2], h[3]) for h in holes if h[0] < (a + b) / 2 < h[1]), z0
            for lo, hi in cuts + [(z1, z1)]:
                if lo - z > .001:
                    for t0, t1, m in ((at, at + thick - .02, mat), (at + thick - .02, at + thick, inside)) if inside else ((at, at + thick, mat),):
                        self.box(*((a, b, t0, t1) if along == "x" else (t0, t1, a, b)), z, lo, m)
                z = max(z, hi)

    def split(self, mats):
        """Moves the faces with these materials into a mesh of their own, called <name>_Glass."""
        out, want = Build(self.name + "_Glass"), {self.slots.index(m) for m in mats if m in self.slots}
        out.bm.free()
        out.bm, out.slots = self.bm.copy(), list(self.slots)
        bmesh.ops.delete(out.bm, geom=[f for f in out.bm.faces if f.material_index not in want], context="FACES")
        gone = [f for f in self.bm.faces if f.material_index in want]
        bmesh.ops.delete(self.bm, geom=gone, context="FACES")
        return out

    def finish(self, bevel=0.0):
        me = bpy.data.meshes.new(self.name)
        bmesh.ops.recalc_face_normals(self.bm, faces=[f for f in self.bm.faces if f not in self.own_uv])
        # Box-projected UVs, 1 UV unit = 1 metre, so any tiling texture lands at real size.
        uv = self.bm.loops.layers.uv.new("UVMap")
        for f in self.bm.faces:
            n = f.normal
            ax = max(range(3), key=lambda k: abs(n[k]))
            for l in f.loops:
                if f in self.own_uv:
                    l[uv].uv = self.own_uv[f][l.vert]
                    continue
                c = l.vert.co
                l[uv].uv = (c.y, c.z) if ax == 0 else (c.x, c.z) if ax == 1 else (c.x, c.y)
        self.bm.to_mesh(me)
        self.bm.free()
        used = np.unique([p.material_index for p in me.polygons]) if len(me.polygons) else []
        for p in me.polygons:
            p.material_index = int(np.searchsorted(used, p.material_index))
        for k in used:
            me.materials.append(material(self.slots[k]))
        ob = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(ob)
        if bevel:
            m = ob.modifiers.new("Bevel", "BEVEL")
            m.width, m.segments, m.limit_method = bevel, 2, 'ANGLE'
            m.harden_normals = True
        return ob


# -------------------------------------------------- preview materials
MEM = 6  # remembered spheres a preview can show at once


def memory_group():
    """WorldMemoryMask.hlsl for the preview: a few spheres, and one switch for the whole city."""
    g = bpy.data.node_groups.get("WorldMemory")
    if g:
        return g
    g = bpy.data.node_groups.new("WorldMemory", "ShaderNodeTree")
    g.interface.new_socket("Mask", in_out="OUTPUT", socket_type="NodeSocketFloat")
    n, l = g.nodes, g.links
    geo, out = n.new("ShaderNodeNewGeometry"), n.new("NodeGroupOutput")
    top = n.new("ShaderNodeValue")
    top.name = "All"
    prev = top.outputs[0]
    for i in range(MEM):
        d, s, q, m, x = (n.new(t) for t in ("ShaderNodeVectorMath", "ShaderNodeMath", "ShaderNodeMath", "ShaderNodeMapRange", "ShaderNodeMath"))
        d.operation, d.name, s.operation, s.name, q.operation, x.operation = "DISTANCE", "C%d" % i, "SUBTRACT", "R%d" % i, "DIVIDE", "MAXIMUM"
        q.inputs[1].default_value, m.interpolation_type = 3.0, "SMOOTHSTEP"
        l.new(geo.outputs["Position"], d.inputs[0])
        l.new(d.outputs["Value"], s.inputs[1])
        l.new(s.outputs[0], q.inputs[0])
        l.new(q.outputs[0], m.inputs["Value"])
        l.new(m.outputs["Result"], x.inputs[0])
        l.new(prev, x.inputs[1])
        prev = x.outputs[0]
    l.new(prev, out.inputs[0])
    return g


def set_memory(everything=0.0, spheres=()):
    """spheres: [(x, y, z, radius)], newest last."""
    g = memory_group()
    g.nodes["All"].outputs[0].default_value = everything
    for i in range(MEM):
        x, y, z, r = (list(spheres)[-MEM:] + [(0, 0, 0, 0)] * MEM)[i]
        g.nodes["C%d" % i].inputs[1].default_value = (x, y, z)
        g.nodes["R%d" % i].inputs[0].default_value = r


def memory_at(p, everything, spheres):
    def one(s):
        t = min(1, max(0, (s[3] - math.dist(p, s[:3])) / 3))
        return t * t * (3 - 2 * t)
    return max([everything] + [one(s) for s in spheres if s[3] > 0])


def material(name):
    m = bpy.data.materials.get(name)
    if m:
        return m
    col, rough, metal, emi, power, tex, metres = MATERIALS[name]
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*col, 1)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    mask = n.new("ShaderNodeGroup")
    mask.node_tree = memory_group()

    def mix(kind, a, bb, blend="MIX", fac=None):
        x = n.new("ShaderNodeMix")
        x.data_type, k = kind, 6 if kind == "RGBA" else 2
        if kind == "RGBA":
            x.blend_type = blend
        for sock, val in ((k, a), (k + 1, bb)):
            if hasattr(val, "links"):
                l.new(val, x.inputs[sock])
            else:
                x.inputs[sock].default_value = val
        if fac is None:
            l.new(mask.outputs[0], x.inputs[0])
        elif hasattr(fac, "links"):
            l.new(fac, x.inputs[0])
        else:
            x.inputs[0].default_value = fac
        return x.outputs[2 if kind == "RGBA" else 0]

    skin = name.startswith(("MI_Skin", "MI_Lips"))
    colour, r_out = (*col, 1), rough
    if tex:
        uv, scale = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeMapping")
        scale.inputs["Scale"].default_value = (1 / metres,) * 3
        l.new(uv.outputs["UV"], scale.inputs["Vector"])
        pics = []
        for suffix, space in (("C", "sRGB"), ("N", "Non-Color")):
            t = n.new("ShaderNodeTexImage")
            t.image = bpy.data.images.load(os.path.join(ART, "Textures", "T_%s_%s.jpg" % (tex, suffix)), check_existing=True)
            t.image.colorspace_settings.name = space
            l.new(scale.outputs[0], t.inputs["Vector"])
            pics.append(t.outputs[0])
        colour = mix("RGBA", (*(min(1, c * 2) for c in col), 1), pics[0], "MULTIPLY", 1.0)
        # Unreal's normal maps point green down; Blender wants it up.
        split, join, flip = n.new("ShaderNodeSeparateColor"), n.new("ShaderNodeCombineColor"), n.new("ShaderNodeInvert")
        l.new(pics[1], split.inputs[0])
        l.new(split.outputs[1], flip.inputs["Color"])
        l.new(split.outputs[0], join.inputs[0])
        l.new(flip.outputs[0], join.inputs[1])
        l.new(split.outputs[2], join.inputs[2])
        nm = n.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = .9
        l.new(join.outputs[0], nm.inputs["Color"])
        l.new(nm.outputs[0], b.inputs["Normal"])
    if name == "MI_Asphalt":  # damp only in the low patches
        noise, ramp, geo = n.new("ShaderNodeTexNoise"), n.new("ShaderNodeMapRange"), n.new("ShaderNodeNewGeometry")
        noise.inputs["Scale"].default_value = .3
        l.new(geo.outputs["Position"], noise.inputs["Vector"])
        for k, v in ((1, .50), (2, .62), (3, rough), (4, .10)):
            ramp.inputs[k].default_value = v
        l.new(noise.outputs[0], ramp.inputs[0])
        r_out = ramp.outputs[0]

    # Same rules as M_MemorySurface: dark and rough -> true colour and gloss. People always look like themselves.
    if name.startswith(("MI_Skin", "MI_Lips", "MI_Eye", "MI_Hair", "MI_Pupil", "MI_Teeth")):
        b.inputs["Base Color"].default_value, b.inputs["Roughness"].default_value = (*col, 1), rough
    else:
        dim = mix("RGBA", colour, (.62, .68, .78, 1), "MULTIPLY", 1.0)
        l.new(mix("RGBA", dim, colour), b.inputs["Base Color"])
        l.new(mix("FLOAT", max(rough, .55) if name in ("MI_Glass", "MI_CurtainGlass") else max(rough, .8), r_out), b.inputs["Roughness"])
    b.inputs["Metallic"].default_value = metal
    if skin:  # pores and uneven colour, so close-ups are not plastic
        geo, pores, blotch, bump = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeTexNoise"), n.new("ShaderNodeTexNoise"), n.new("ShaderNodeBump")
        pores.inputs["Scale"].default_value, blotch.inputs["Scale"].default_value = 520, 26
        bump.inputs["Strength"].default_value, bump.inputs["Distance"].default_value = .22, .0012
        for t in (pores, blotch):
            l.new(geo.outputs["Object"], t.inputs["Vector"])
        l.new(pores.outputs[0], bump.inputs["Height"])
        l.new(bump.outputs[0], b.inputs["Normal"])
        l.new(mix("RGBA", (*(c * .84 for c in col), 1), (min(1, col[0] * 1.16), col[1] * 1.02, col[2] * 1.02, 1), "MIX", blotch.outputs[0]), b.inputs["Base Color"])
        b.inputs["Subsurface Weight"].default_value = .22
        b.inputs["Subsurface Radius"].default_value = (.012, .005, .003)
        b.inputs["Subsurface Scale"].default_value = 1.0
    if name in ("MI_GlassClear", "MI_GlassTint"):
        clear, both = n.new("ShaderNodeBsdfTransparent"), n.new("ShaderNodeMixShader")
        fres = n.new("ShaderNodeFresnel")  # clear face on, a mirror at a glancing angle, like real glass
        fres.inputs[0].default_value = 1.5
        up = n.new("ShaderNodeMapRange")
        up.inputs[3].default_value, up.inputs[4].default_value = (.03, .95) if name == "MI_GlassClear" else (.12, 1.0)
        b.inputs["Metallic"].default_value = 1.0
        for k in ("Base Color", "Roughness"):
            for q in list(b.inputs[k].links):
                l.remove(q)
        b.inputs["Base Color"].default_value, b.inputs["Roughness"].default_value = (.9, .93, .95, 1), .02
        clear.inputs[0].default_value = (1, 1, 1, 1) if name == "MI_GlassClear" else (.45, .50, .49, 1)
        l.new(fres.outputs[0], up.inputs[0])
        l.new(up.outputs[0], both.inputs[0])
        l.new(clear.outputs[0], both.inputs[1])
        l.new(b.outputs[0], both.inputs[2])
        l.new(both.outputs[0], n["Material Output"].inputs[0])
    if emi:
        b.inputs["Emission Color"].default_value = (*emi, 1)
        l.new(mix("FLOAT", 0.0, float(power)), b.inputs["Emission Strength"])
    return m


def fbx(ob, name, armature=None):
    """Writes one mesh for Unreal and returns its triangle count."""
    folder = os.path.join(ART, "FBX")
    os.makedirs(folder, exist_ok=True)
    for o in bpy.context.scene.objects:
        o.select_set(o in (ob, armature))
    bpy.context.view_layer.objects.active = ob
    me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    me.calc_loop_triangles()
    count = len(me.loop_triangles)
    bpy.ops.export_scene.fbx(filepath=os.path.join(folder, name + ".fbx"), use_selection=True, object_types={"MESH", "ARMATURE"} if armature else {"MESH"},
                             use_mesh_modifiers=not armature, mesh_smooth_type="FACE", bake_anim=False,
                             axis_forward="-Z", axis_up="Y", add_leaf_bones=False)
    return count
