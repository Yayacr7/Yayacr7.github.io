"""Rekindle: the clothed stand-in people, for storyboards and for Unreal until MetaHumans replace them.

  blender --background --python Tools/Blender/people.py -- export      writes Art/FBX/SM_<WHO>_<pose>.fbx
  blender --background --python Tools/Blender/people.py -- look DIR     close-ups to judge

Clothes are separate layers with a cut edge and thickness: trousers, a top, an open coat over it. Folds gather
at elbows, knees and waist the way cloth bunches there. Hair is thousands of strands, not a cap.
Heads and hands start from Blender's Human Base Meshes 1.4.1 (Dan Ulrich and others, CC0), kept in
Art/Source/head.npz, then sculpt() gives each person their own face, age and expression.
Every person stands at the origin, faces +X, and is modelled in metres.
"""
import json
import math
import os
import random
import sys

import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector, noise
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
from kit import ART, fbx, material  # noqa: E402

HEAD = np.load(os.path.join(ART, "Source", "head.npz"))
DROP = {"stand": 0.0, "sit": 0.44, "kneel": 0.50}  # how far the eyes drop: the same numbers as StoryRules.h

PEOPLE = {
    "MICAH": dict(age=41, h=1.83, wide=1.06, skin="MI_SkinWarm", lips="MI_LipsWarm", eye="MI_EyeBrown", hair="MI_HairBrown", style="crop", beard=.004,
                  top="MI_Hoodie", hood=True, coat="MI_CoatOlive", coat_len=.44, legs="MI_Denim", shoes="MI_Leather",
                  face=dict(id_jaw=.55, id_brow=.5, id_nose=.45, id_chin=.3), seed=1),
    "POSY":  dict(age=78, female=True, head=.93, h=1.58, wide=1.0, skin="MI_SkinDeep", lips="MI_LipsDeep", eye="MI_EyeBrown", hair="MI_HairWhite", style="bun", beard=0,
                  top="MI_ShirtWhite", hood=False, coat="MI_KnitMustard", coat_len=.42, legs="MI_TrouserGrey", shoes="MI_Leather",
                  face=dict(full_lips=.9, wide_nose=.9, id_cheek=.8, id_slim=.45, id_jaw=-.2), seed=2),
    "NADIA": dict(age=39, female=True, head=.95, h=1.72, wide=.90, skin="MI_SkinDeep", lips="MI_LipsDeep", eye="MI_EyeBrown", hair="MI_HairBlack", style="curls", beard=0,
                  top="MI_ShirtWhite", hood=False, coat="MI_ShirtNavy", coat_len=.43, legs="MI_TrouserGrey", shoes="MI_Leather",
                  face=dict(full_lips=.9, wide_nose=.9, id_cheek=.9, id_slim=.7, id_nose=-.2), seed=3),
    "CRANE": dict(age=52, h=1.88, wide=.98, skin="MI_SkinPale", lips="MI_LipsWarm", eye="MI_EyeGrey", hair="MI_HairGrey", style="swept", beard=0,
                  top="MI_ShirtWhite", hood=False, coat="MI_CoatBlack", coat_len=.24, legs="MI_TrouserGrey", shoes="MI_Leather",
                  face=dict(id_slim=.9, id_brow=.7, id_chin=.55, id_nose=.6), seed=4),
    "THEO":  dict(age=11, head=.95, h=1.42, wide=.86, skin="MI_SkinPale", lips="MI_LipsWarm", eye="MI_EyeBrown", hair="MI_HairBrown", style="mop", beard=0,
                  top="MI_Hoodie", hood=True, coat="MI_JacketYellow", coat_len=.45, legs="MI_Denim", shoes="MI_Rubber",
                  face=dict(id_slim=.2, id_jaw=-.5, id_nose=-.6, id_brow=-.7, id_chin=-.5), seed=5, child=True),
    "HAMID": dict(age=60, h=1.70, wide=1.18, skin="MI_SkinTan", lips="MI_LipsWarm", eye="MI_EyeBrown", hair="MI_HairGrey", style="crop", beard=.017,
                  top="MI_KnitRust", hood=False, coat=None, coat_len=.45, legs="MI_TrouserBrown", shoes="MI_Leather",
                  face=dict(id_jaw=.4, id_nose=.7, id_cheek=.4), seed=6, apron="MI_AwningGreen"),
    "CIVILIAN1": dict(age=30, female=True, head=.95, h=1.68, wide=.92, skin="MI_SkinTan", lips="MI_LipsWarm", eye="MI_EyeBrown", hair="MI_HairBlack", style="mop", beard=0,
                  top="MI_KnitMustard", hood=False, coat="MI_CoatBlack", coat_len=.30, legs="MI_Denim", shoes="MI_Rubber", face=dict(id_slim=.6), seed=11),
    "CIVILIAN2": dict(age=28, h=1.80, wide=1.1, skin="MI_SkinDeep", lips="MI_LipsDeep", eye="MI_EyeBrown", hair="MI_HairBlack", style="crop", beard=.004,
                  top="MI_Hoodie", hood=True, coat=None, coat_len=.44, legs="MI_TrouserGrey", shoes="MI_White", face=dict(full_lips=.9, wide_nose=.9, id_jaw=.6), seed=12),
    "CIVILIAN3": dict(age=45, female=True, head=.95, h=1.64, wide=.95, skin="MI_SkinPale", lips="MI_LipsWarm", eye="MI_EyeGrey", hair="MI_HairBrown", style="bun", beard=0,
                  top="MI_ShirtWhite", hood=False, coat="MI_CoatOlive", coat_len=.34, legs="MI_TrouserGrey", shoes="MI_Leather", face=dict(id_cheek=.6, id_slim=.5), seed=13),
    "CIVILIAN4": dict(age=55, h=1.76, wide=1.05, skin="MI_SkinWarm", lips="MI_LipsWarm", eye="MI_EyeBrown", hair="MI_HairGrey", style="swept", beard=.012,
                  top="MI_ShirtNavy", hood=False, coat="MI_TrouserBrown", coat_len=.42, legs="MI_TrouserGrey", shoes="MI_Leather", face=dict(id_brow=.5, id_nose=.4), seed=14),
}

# Wrist targets from the shoulder, in arm lengths: forward, outward, up. Then palm: how curled the fingers are.
GESTURES = {
    "rest":  ((.10, .10, -.965, .45), (.02, .13, -.97, .4)),
    "hip":   ((.12, .02, -.62, .8), (.08, .12, -.96, .4)),
    "point": ((.93, .06, .05, .1), (.06, .12, -.96, .6)),
    "open":  ((.60, .22, -.52, .12), (.56, .24, -.58, .12)),
    "one":   ((.62, .16, -.42, .15), (.04, .12, -.97, .5)),
    "fold":  ((.42, -.36, -.40, .5), (.46, -.33, -.33, .5)),
    "hold":  ((.60, -.10, -.18, .85), (.05, .12, -.96, .5)),
    "lap":   ((.50, -.06, -.70, .4), (.50, -.10, -.68, .4)),
    "work":  ((.66, -.12, -.52, .6), (.68, -.10, -.50, .6)),
    "chest": ((.40, -.30, -.28, .5), (.04, .12, -.97, .5)),
}
for _p in PEOPLE.values():  # coats make anyone look broad, so heads are a touch larger than life
    _p["head"] = _p.get("head", 1.0) * 1.055

FACES = {  # how much of each expression in sculpt()
    "calm": {}, "talk": dict(open=.42), "hurt": dict(hurt=.9), "hurt_talk": dict(hurt=.9, open=.36), "warm": dict(smile=.8),
    "warm_talk": dict(smile=.6, open=.36), "hard": dict(hard=.9), "hard_talk": dict(hard=.9, open=.40), "shout": dict(hard=.5, hurt=.4, open=1.0),
}


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def link(name, me):
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def capsules(name, parts, voxel, smooth=6):
    """One skin around many tapered limbs. parts: (a, b, radius a, radius b, flatten front-back)."""
    bm = bmesh.new()
    for a, b, ra, rb, flat in parts:
        a, b = Vector(a), Vector(b)
        d = b - a
        L = max(d.length, 1e-4)
        q = d.to_track_quat("Z", "X").to_matrix().to_4x4() if L > 1e-3 else Matrix()
        rings, n = [], 20
        for k in range(17):
            t = k / 16
            if t < .25:
                ang = (t / .25 - 1) * math.pi / 2
                z, r = ra * math.sin(ang), ra * math.cos(ang)
            elif t > .75:
                ang = (t - .75) / .25 * math.pi / 2
                z, r = L + rb * math.sin(ang), rb * math.cos(ang)
            else:
                s = (t - .25) / .5
                z, r = s * L, ra + (rb - ra) * s
            ring = []
            for i in range(n):
                c = 2 * math.pi * i / n
                p = a + (q @ Vector((math.cos(c) * max(r, 1e-4), math.sin(c) * max(r, 1e-4), z)))
                if flat != 1:
                    mid = a + d * min(1, max(0, z / L))
                    p.x = mid.x + (p.x - mid.x) * flat
                ring.append(bm.verts.new(p))
            rings.append(ring)
        for r0, r1 in zip(rings, rings[1:]):
            for i in range(n):
                bm.faces.new((r0[i], r0[(i + 1) % n], r1[(i + 1) % n], r1[i]))
        bm.faces.new(rings[0][::-1])
        bm.faces.new(rings[-1])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = link(name, me)
    m = ob.modifiers.new("skin", "REMESH")
    m.mode, m.voxel_size, m.use_smooth_shade = "VOXEL", voxel, True
    s = ob.modifiers.new("soft", "SMOOTH")
    s.factor, s.iterations = .5, smooth
    bake(ob)
    return ob


def bake(ob):
    """Applies the modifiers."""
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    ob.modifiers.clear()
    old, ob.data = ob.data, me
    bpy.data.meshes.remove(old)


def push(ob, amount):
    """Moves every point along its normal by amount(points, normals)."""
    me, n = ob.data, len(ob.data.vertices)
    co, no = np.empty(n * 3), np.empty(n * 3)
    me.vertices.foreach_get("co", co)
    me.vertices.foreach_get("normal", no)
    co, no = co.reshape(-1, 3), no.reshape(-1, 3)
    me.vertices.foreach_set("co", (co + no * np.asarray(amount(co, no))[:, None]).ravel())
    me.update()


def folds(bones, seed, size=.010, hem=None):
    """Cloth bunches where a limb bends. bones: (a, b, bend at a, bend at b), 0 to 1."""
    segs = [(np.array(a), np.array(b), ba, bb) for a, b, ba, bb in bones]

    def amount(co, no):
        d = np.stack([np.linalg.norm(co - (a + np.clip(((co - a) @ (b - a)) / max((b - a) @ (b - a), 1e-6), 0, 1)[:, None] * (b - a)), axis=1) for a, b, _, _ in segs])
        own, out = d.argmin(0), np.zeros(len(co))
        for k, (a, b, ba, bb) in enumerate(segs):
            pick = np.where(own == k)[0]
            if not len(pick):
                continue
            axis = (b - a) / max(np.linalg.norm(b - a), 1e-6)
            side = np.cross(axis, (0, 1, 0) if abs(axis[1]) < .8 else (1, 0, 0))
            side /= np.linalg.norm(side)
            other, L = np.cross(axis, side), np.linalg.norm(b - a)
            for i in pick:
                r = co[i] - a
                u, c = float(r @ axis), math.atan2(float(r @ side), float(r @ other))
                near = max(ba * math.exp(-(u / .10) ** 2), bb * math.exp(-((u - L) / .10) ** 2))
                sway = noise.noise(Vector((math.cos(c) * 1.3, math.sin(c) * 1.3, u * 5 + seed)))
                tight = 1 - abs(noise.noise(Vector((math.cos(c) * 1.1 + seed, math.sin(c) * 1.1, u * 26 + sway * 3.2)))) * 2.4
                loose = noise.noise(Vector((math.cos(c) * 2.6, math.sin(c) * 2.6 + seed * 3, u * 5.5)))
                out[i] = size * (near * max(0, tight) * 1.35 + .75 * loose + .25 * noise.noise(Vector(co[i] * 38)))
                if hem is not None:  # long drops hang in columns
                    low = max(0.0, min(1.0, (hem[0] - co[i][2]) / hem[1]))
                    out[i] += size * 1.7 * low * noise.noise(Vector((math.atan2(co[i][1], co[i][0]) * 3.4, seed, co[i][2] * .9)))
        return out
    return amount


def cut(ob, point, normal, keep_if=None):
    """Slices cloth and throws away the side the normal points to, for faces keep_if says may go."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    may = [f for f in bm.faces if keep_if is None or keep_if(f.calc_center_median())]
    geom = list({v for f in may for v in f.verts}) + list({e for f in may for e in f.edges}) + may
    bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-5, plane_co=point, plane_no=normal)
    n, p = Vector(normal), Vector(point)
    dead = [f for f in bm.faces if (f.calc_center_median() - p).dot(n) > 0 and (keep_if is None or keep_if(f.calc_center_median()))]
    bmesh.ops.delete(bm, geom=dead, context="FACES")
    bm.to_mesh(ob.data)
    bm.free()


def open_front(ob, wide_top, wide_low, z_top, z_low, x0):
    """Opens a coat down the front: a gap that widens toward the neck."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    slope = (wide_top - wide_low) / (z_top - z_low)
    front = lambda c: c.x > x0 and abs(c.y) < .16 and c.z < z_top + .1  # noqa: E731
    for s in (-1, 1):
        may = [f for f in bm.faces if front(f.calc_center_median())]
        geom = list({v for f in may for v in f.verts}) + list({e for f in may for e in f.edges}) + may
        bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-5, plane_co=(0, s * wide_low, z_low), plane_no=(0, s, -slope))
    dead = [f for f in bm.faces if front(f.calc_center_median()) and abs(f.calc_center_median().y) < wide_low + slope * (f.calc_center_median().z - z_low)]
    bmesh.ops.delete(bm, geom=dead, context="FACES")
    bm.to_mesh(ob.data)
    bm.free()


def thick(ob, t):
    m = ob.modifiers.new("cloth", "SOLIDIFY")
    m.thickness, m.offset = t, -1
    bake(ob)


def patch(ob, name, inside, lift, mat):
    """A second layer sewn on: pockets, plackets, collars, cuffs."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bm.normal_update()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not inside(f.calc_center_median(), f.normal)], context="FACES")
    if not bm.faces:
        bm.free()
        return None
    for v in bm.verts:
        v.co += v.normal * lift
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = link(name, me)
    thick(o, lift * .9)
    return dress(o, mat)


def dress(ob, mat):
    ob.data.materials.clear()
    ob.data.materials.append(material(mat))
    ob.data.polygons.foreach_set("material_index", np.zeros(len(ob.data.polygons), dtype=np.int32))
    ob.data.polygons.foreach_set("use_smooth", np.ones(len(ob.data.polygons), dtype=bool))
    return ob


def bend(a, b, la, lb, pole):
    """Where the elbow or knee goes, for limb lengths la and lb."""
    a, b, pole = Vector(a), Vector(b), Vector(pole)
    d = b - a
    L = min(d.length, (la + lb) * .998)
    n = d.normalized()
    b = a + n * L
    k = (la * la - lb * lb + L * L) / (2 * L)
    out = pole - n * pole.dot(n)
    out = out.normalized() if out.length > 1e-5 else Vector((0, 0, -1))
    return a + n * k + out * math.sqrt(max(la * la - k * k, 0)), b


def skeleton(p, pose, gesture):
    h, w = p["h"], p["wide"]
    low = DROP[pose]
    hip = Vector((0, 0, .53 * h - low))
    neck = hip + Vector((.004 * h, 0, .315 * h))
    lean = {"stand": .0, "sit": -.012, "kneel": .035}[pose] * h
    neck.x += lean
    chest = hip.lerp(neck, .62) + Vector((.018 * h, 0, 0))
    J = dict(hip=hip, chest=chest, neck=neck, head=neck + Vector((.028 * h + lean * .3, 0, .112 * h)))
    J["eyes"] = Vector((neck.x + .088 * p.get("head", 1), 0, .93 * h - low))
    thigh, shin, up, fore = .245 * h, .245 * h, .165 * h, .150 * h
    for s, side in ((1, "L"), (-1, "R")):
        h0 = hip + Vector((0, s * .050 * h * w, -.01 * h))
        if pose == "stand":
            foot, pole = Vector((.012 * h if s > 0 else -.020 * h, s * (.062 if s > 0 else .072) * h * w, .046 * h)), Vector((1, s * .15, 0))
        elif pose == "sit":
            foot, pole = Vector((.27 * h + (.03 * h if s > 0 else -.02 * h), s * .075 * h * w, .046 * h)), Vector((.4, s * .1, 1))
        elif s > 0:  # kneel: left foot forward, right knee down
            foot, pole = Vector((.215 * h, .070 * h, .046 * h)), Vector((1, .1, .6))
        else:
            foot, pole = Vector((-.235 * h, -.065 * h, .040 * h)), Vector((.6, 0, -1))
        J["hip" + side] = h0
        J["knee" + side], J["foot" + side] = bend(h0, foot, thigh, shin, pole)
        sh = neck + Vector((-.006 * h, s * .087 * h * w, -.040 * h))
        g = GESTURES[gesture][0 if s < 0 else 1]  # the first set is the right arm
        arm = (up + fore)
        want = sh + Vector((g[0] * arm, s * g[1] * arm, g[2] * arm))
        J["shoulder" + side] = sh
        J["elbow" + side], J["wrist" + side] = bend(sh, want, up, fore, (-.55, s * (.9 if gesture in ("hip",) else .30), -.55))
        J["curl" + side] = g[3]
    return J


def hand(J, side, p, curl, mat, name, pointing):
    """The bundle's right hand (fingers down, back of the hand toward -y, thumb toward +x), curled and placed."""
    v = HEAD["hand"].astype(float).copy()
    fingers = (((-.041, -.024), (-.061, -.076)), ((-.026, -.031), (-.023, -.104)), ((-.007, -.032), (.008, -.116)), ((.017, -.027), (.043, -.102)), ((.040, .018), (.082, -.024)))
    segs = [(np.array((a[0], a[1])), np.array((b[0], b[1]))) for a, b in fingers]
    flat = v[:, [0, 2]]
    d = np.stack([np.linalg.norm(flat - (a + np.clip((flat - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1)[:, None] * (b - a)), axis=1) for a, b in segs])
    own = d.argmin(0)
    for f, (a, b) in enumerate(segs):
        L = np.linalg.norm(b - a)
        ax = (b - a) / L
        s = (flat - a) @ ax
        pick = (own == f) & (s > -.006)
        c = (.05 if pointing and f == 3 else curl) * (2.7 if f < 4 else .7) * (1.12 - .06 * f if f < 4 else 1)
        t = np.clip(s[pick] / L, 0, 1)
        ang = c * t  # an even curl
        mid = v[pick, 1].mean()
        along = np.where(c > 1e-3, L * np.sin(c * t) / max(c, 1e-3), L * t) + np.minimum(s[pick], 0) + np.maximum(s[pick] - L, 0) * np.cos(c)
        down = np.where(c > 1e-3, L * (1 - np.cos(c * t)) / max(c, 1e-3), 0) + np.maximum(s[pick] - L, 0) * math.sin(c)
        off = v[pick, 1] - mid
        side_ = flat[pick] - a - s[pick][:, None] * ax
        q = a + along[:, None] * ax - (off * np.sin(ang))[:, None] * ax + side_
        v[pick] = np.stack([q[:, 0], mid + down + off * np.cos(ang), q[:, 1]], 1)
    k = p["h"] / 1.80 * (.94 if p.get("female") else 1)
    wr, el = J["wrist" + side], J["elbow" + side]
    s = 1 if side == "L" else -1
    d = (wr - el).normalized()
    if d.z < -.6:
        palm = Vector((-.30, -s, 0))  # hanging: palm toward the leg
    else:
        palm = Vector((0, -s * .45, .9)) if curl < .3 and not pointing else Vector((-.1, -s * .9, -.25))
    palm = (palm - d * palm.dot(d)).normalized()
    thumb = d.cross(palm) if side == "R" else palm.cross(d)
    M = np.stack([np.array(thumb), np.array(palm), -np.array(d)])  # hand x, y, z in the body
    co = (v - np.array((0, 0, .066))) * k @ M + np.array(wr)
    quads = HEAD["hand_quads"]
    return dress(quad_mesh(name, co, quads if side == "R" else quads[:, ::-1]), mat)


def quad_mesh(name, co, quads, levels=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(co.tolist(), [], [list(dict.fromkeys(q)) for q in quads.tolist()])
    me.update()
    ob = link(name, me)
    m = ob.modifiers.new("s", "SUBSURF")
    m.levels = m.render_levels = 1
    if levels != 0:
        bake(ob)
    else:
        ob.modifiers.clear()
    return ob


def gauss(*pairs):
    """Product of bell curves: gauss(values, centre, width, ...)."""
    out = 1.0
    for v, c, w in zip(pairs[::3], pairs[1::3], pairs[2::3]):
        out = out * np.exp(-((v - c) / w) ** 2)
    return out


LIP_Y, LIP_Z = (0, .004, .008, .012, .016, .020, .024, .028), (-.07245, -.07225, -.07195, -.0719, -.0724, -.0728, -.07315, -.0735)


def sculpt(co, p, mood, base):
    """Who this is, how old, and what the face is doing. Metres from the point between the eyes: x out of the face."""
    x, y, z = co.T.copy()
    x0, y0, z0 = base.T  # the plain head, where the lip line is known
    ay, sy = np.abs(y), np.sign(y)
    f, d, face = p["face"], np.zeros_like(co), ss(-.045, -.01, x)
    jaw = ss(-.05, -.10, z) * ss(-.09, -.03, x) * ss(.012, .035, ay) * ss(-.135, -.115, z)
    d[:, 1] += sy * jaw * .0065 * f.get("id_jaw", 0)
    chin = gauss(z, -.103, .014, ay, 0, .024) * face
    d[:, 0] += chin * .006 * f.get("id_chin", 0)
    d[:, 2] -= chin * .003 * f.get("id_chin", 0)
    nose = gauss(z, -.022, .018, ay, 0, .012) * ss(.0, .02, x)
    d[:, 0] += nose * .0075 * f.get("id_nose", 0)
    d[:, 2] -= gauss(z, -.035, .009, ay, 0, .012) * ss(.01, .03, x) * .0035 * f.get("id_nose", 0)
    wing = gauss(z, -.038, .009, ay, .014, .008) * face
    d[:, 1] += sy * wing * .0035 * f.get("wide_nose", 0)
    lips = gauss(z, -.072, .011, ay, 0, .024) * face
    d[:, 0] += lips * .0040 * f.get("full_lips", 0)
    d[:, 0] += gauss(z, .016, .009) * ss(.055, .02, ay) * face * .0045 * f.get("id_brow", 0)
    cheek = gauss(z, -.030, .016, ay, .046, .017) * face
    d[:, 1] += sy * cheek * .0045 * f.get("id_cheek", 0)
    d[:, 0] += cheek * .0035 * f.get("id_cheek", 0)
    hollow = gauss(z, -.062, .020, ay, .046, .016) * ss(-.06, -.02, x)
    d[:, 1] -= sy * hollow * .0065 * f.get("id_slim", 0)
    d[:, 1] -= y * .05 * f.get("id_slim", 0) * ss(-.11, -.05, z)
    age = p.get("age", 40)
    old = max(0, min(1, (age - 30) / 48))
    # Lines that every grown face has, deeper with the years
    naso = np.exp(-((ay - (.0165 + (-.037 - z) * .42)) / .0022) ** 2) * ss(-.036, -.045, z) * ss(-.086, -.070, z) * face
    d[:, 0] -= naso * (.0002 + .0022 * old)
    d[:, 0] += np.exp(-((ay - (.0225 + (-.037 - z) * .42)) / .0060) ** 2) * ss(-.036, -.045, z) * ss(-.086, -.070, z) * face * .0028 * old
    for k, c in enumerate((.034, .043, .052)):
        d[:, 0] -= np.exp(-((z - c - .0025 * np.sin(ay * 90 + k)) / .0011) ** 2) * ss(.045, .02, ay) * face * .0011 * old
    for k in range(3):  # crow's feet
        d[:, 0] -= np.exp(-((z - (.002 + (k - 1) * (ay - .044) * .5)) / .0008) ** 2) * gauss(ay, .053, .006) * .0014 * old
    bag = np.exp(-((z + .0145 - .35 * (ay - .032) ** 2 * 30) / .0022) ** 2) * gauss(ay, .032, .012) * face
    d[:, 0] -= bag * (.0002 + .0017 * old)
    d[:, 2] -= gauss(z, -.085, .016, ay, .042, .013) * ss(-.06, -.01, x) * .0055 * old  # jowls
    d[:, 0] += gauss(z, -.085, .012, ay, .036, .012) * face * .0020 * old
    # Expression
    e = FACES[mood]
    inner = gauss(z, .016, .012, ay, .014, .014) * face
    outer = gauss(z, .016, .012, ay, .040, .014) * face
    d[:, 2] += inner * (.0055 * e.get("hurt", 0) - .0045 * e.get("hard", 0)) - outer * .0015 * e.get("hurt", 0)
    d[:, 1] -= sy * inner * .0025 * e.get("hard", 0)
    corner = gauss(z, -.071, .010, ay, .027, .011) * face
    d[:, 2] += corner * (.0065 * e.get("smile", 0) - .0035 * e.get("hurt", 0) - .0012 * e.get("hard", 0))
    d[:, 1] += sy * corner * .0050 * e.get("smile", 0)
    d[:, 0] -= corner * .0030 * e.get("smile", 0)
    d += (gauss(z, -.034, .013, ay, .038, .014) * face * e.get("smile", 0))[:, None] * np.array((.0025, 0, .0035))
    lower = gauss(z, -.0085, .005, ay, .032, .013) * face
    d[:, 2] += lower * (.0018 * e.get("smile", 0) + .0010 * e.get("hard", 0))
    co = co + d
    open_ = e.get("open", 0) * .15  # radians of jaw
    if open_:
        x, y, z = co.T
        # Where the lips really meet, read off the mesh. Below it the jaw turns; toward the corners less and less.
        line = np.interp(np.abs(y0), LIP_Y, LIP_Z)
        gap, near = np.sqrt(np.clip(1 - (y0 / .0245) ** 2, 0, 1)), ss(0, .024, line - z0)
        w = np.where(x0 > -.004, (z0 < line) * (gap + (1 - gap) * near), ss(-.045, -.085, z0)) * ss(-.085, -.045, x0) * ss(-.150, -.118, z0)
        a, px, pz = open_ * w, x + .075, z + .035
        co = np.stack([px * np.cos(a) + pz * np.sin(a) - .075, y, -px * np.sin(a) + pz * np.cos(a) - .035], 1)
    return co


# The face's vocabulary. Same names as Apple's ARKit set, so a phone or a MetaHuman performance can drive it too.
KEYS = ["jawOpen", "mouthPucker", "mouthFunnel", "browInnerUp"] + [k + s for k in (
    "mouthSmile", "mouthFrown", "mouthStretch", "mouthPress", "mouthLowerDown", "mouthUpperUp",
    "browDown", "browOuterUp", "cheekSquint", "eyeSquint", "eyeWide", "eyeBlink", "noseSneer") for s in ("Left", "Right")] + [
    "gazeLeft", "gazeRight", "gazeUp", "gazeDown"]  # the last four turn the eyeballs only


def express(co, base, key):
    """How far each point of the skin travels at full strength of one key. Left is +y: the person's own left."""
    x0, y0, z0 = base.T
    ay, sy, d = np.abs(y0), np.sign(y0), np.zeros_like(co)
    face = ss(-.045, -.01, x0)
    side = ss(-.005, .005, y0) if key.endswith("Left") else ss(.005, -.005, y0) if key.endswith("Right") else np.ones(len(co))
    k = key.replace("Left", "").replace("Right", "")
    line = np.interp(ay, LIP_Y, LIP_Z)
    under = (z0 < line) * 1.0
    corner = gauss(z0, -.071, .010, ay, .027, .011) * face
    lips = np.exp(-((z0 - line) / .0085) ** 2) * ss(.030, .018, ay) * face
    if k == "jawOpen":
        gap, near = np.sqrt(np.clip(1 - (y0 / .0245) ** 2, 0, 1)), ss(0, .024, line - z0)
        a = .19 * np.where(x0 > -.004, under * (gap + (1 - gap) * near), ss(-.045, -.085, z0)) * ss(-.085, -.045, x0) * ss(-.150, -.118, z0)
        px, pz = co[:, 0] + .075, co[:, 2] + .035
        return np.stack([px * np.cos(a) + pz * np.sin(a) - px, 0 * a, -px * np.sin(a) + pz * np.cos(a) - pz], 1)
    if k in ("mouthPucker", "mouthFunnel"):
        ring = np.exp(-((z0 - line) / .012) ** 2) * ss(.036, .012, ay) * face
        d[:, 1] = -y0 * .42 * np.exp(-((z0 - line) / .014) ** 2) * ss(.048, .024, ay) * face
        d[:, 0] = ring * (.0075 if k == "mouthPucker" else .0055)
        if k == "mouthFunnel":
            d[:, 2] = lips * (1 - 2 * under) * .0032
    elif k == "mouthSmile":
        d[:, 2], d[:, 1], d[:, 0] = corner * .0070, sy * corner * .0058, -corner * .0032
        d += (gauss(z0, -.034, .013, ay, .038, .014) * face)[:, None] * np.array((.0025, 0, .0036))
    elif k == "mouthFrown":
        d[:, 2], d[:, 1] = -corner * .0052, sy * corner * .0010
    elif k == "mouthStretch":
        wide = np.exp(-((z0 - line) / .012) ** 2) * ss(.004, .024, ay) * ss(.046, .028, ay) * face
        d[:, 1], d[:, 0], d[:, 2] = sy * wide * .0062, -wide * .0020, -wide * .0010
    elif k == "mouthPress":
        d[:, 2], d[:, 0] = -(line - z0) * -.30 * lips, -lips * .0020
    elif k == "mouthLowerDown":
        d[:, 2], d[:, 0] = -lips * under * .0046, lips * under * .0012
    elif k == "mouthUpperUp":
        d[:, 2], d[:, 0] = lips * (1 - under) * .0036, lips * (1 - under) * .0008
    elif k == "browInnerUp":
        inner = gauss(z0, .016, .013, ay, .012, .014) * face
        d[:, 2] = inner * .0068
        for q in (.034, .043, .052):  # the forehead folds
            d[:, 0] += (np.exp(-((z0 - q - .004) / .0018) ** 2) - .8 * np.exp(-((z0 - q) / .0012) ** 2)) * ss(.040, .015, ay) * face * .0011
    elif k == "browDown":
        inner, outer = gauss(z0, .016, .012, ay, .014, .014) * face, gauss(z0, .016, .012, ay, .036, .014) * face
        d[:, 2], d[:, 1], d[:, 0] = -inner * .0056 - outer * .0022, -sy * inner * .0030, inner * .0012
    elif k == "browOuterUp":
        d[:, 2] = gauss(z0, .017, .013, ay, .040, .014) * face * .0060
    elif k == "cheekSquint":
        d += (gauss(z0, -.026, .013, ay, .038, .015) * face)[:, None] * np.array((.0022, 0, .0042))
    elif k == "eyeSquint":
        d[:, 2] = gauss(z0, -.0085, .005, ay, .032, .013) * face * .0024
    elif k == "noseSneer":
        d[:, 2] = gauss(z0, -.032, .011, ay, .014, .008) * face * .0036 + gauss(z0, -.058, .006, ay, .012, .009) * face * .0016
    elif k in ("eyeBlink", "eyeWide"):
        # The upper lid is a shutter on a ball: every point slides round the eye, the edge furthest, the brow not at all.
        r, t = np.hypot(co[:, 0], co[:, 2]), (ay - .0323) / .0125
        th = np.arctan2(co[:, 2], co[:, 0])
        shut = np.sqrt(np.clip(1 - t * t * .72, 0, 1)) * ss(1.45, .95, np.abs(t))
        top, low, high = .40 * shut, -.46 * shut, .84
        to = np.where(th > top, high - (high - th) * (high - low) / (high - top), low + (th - top) * .5)
        if k == "eyeWide":
            to = th + (.13 * shut) * ss(high, top, th)
        w = ss(.0220, .0165, r) * (co[:, 0] > .002) * (th > (top * .45)) * (th < high) * (shut > 0)
        a = th + (to - th) * w
        lift = np.where(k == "eyeBlink", np.clip(.0134 - r, 0, .004), 0) * w  # over the ball, not through it
        d[:, 0], d[:, 2] = np.cos(a) * (r + lift) - co[:, 0], np.sin(a) * (r + lift) - co[:, 2]
    return d * side[:, None]


def head(p, J, look, mood, name, keys=False):
    """Skin, lips, teeth, wet eyes that look at something, lashes, brows and hair. keys: also the face's shape keys."""
    co = HEAD["pos"].astype(float).copy()
    fem, kid = HEAD["female"].astype(float), HEAD["kid"].astype(float)
    if p.get("female"):
        co += fem * 1.15
    if p.get("child"):
        co += kid * .75 + fem * .5
    plain = quad_mesh("plain", HEAD["pos"].astype(float), HEAD["quads"])
    base = np.empty(len(plain.data.vertices) * 3)
    plain.data.vertices.foreach_get("co", base)
    base = base.reshape(-1, 3)
    bpy.data.objects.remove(plain)
    ob = quad_mesh(name, co, HEAD["quads"])
    me = ob.data
    co = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get("co", co)
    co = sculpt(co.reshape(-1, 3), p, mood, base)
    size = p.get("head", 1.0)
    eyes_at = J["eyes"]
    yaw, pitch = look
    turn = np.array(Matrix.Rotation(yaw * .72, 3, "Z") @ Matrix.Rotation(-pitch * .72, 3, "Y"))

    def place(v, stiff=False):
        """Turns on the neck: the skull goes, the collarbones stay."""
        v = np.atleast_2d(np.asarray(v, dtype=float))
        pivot = np.array((-.082, 0, -.075))
        w = 1 if stiff else ss(-.165, -.085, v[:, 2])[:, None]
        return ((v + ((v - pivot) @ turn.T + pivot - v) * w) * size) + np.array(eyes_at)
    me.vertices.foreach_set("co", co.ravel())
    me.update()
    bm = bmesh.new()
    bm.from_mesh(me)
    dead = [f for f in bm.faces if f.calc_center_median().z < (-.200 if f.calc_center_median().x > -.085 else -.148)]  # the nape ends inside the collar
    if FACES[mood].get("open") or keys:  # the lips are one skin in the mesh: part it where they meet
        low = base[:, 2] < np.interp(np.abs(base[:, 1]), LIP_Y, LIP_Z)
        dead += [f for f in bm.faces if len({bool(low[v.index]) for v in f.verts}) == 2 and all(abs(base[v.index][1]) < .0232 and base[v.index][0] > .004 for v in f.verts)]
    bmesh.ops.delete(bm, geom=dead, context="FACES")
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    tree0 = KDTree(len(co))
    for i, v in enumerate(co):
        tree0.insert(v, i)
    tree0.balance()
    was = np.array([tree0.find(v.co)[1] for v in me.vertices])  # which point of the whole head each one was
    n, t = len(me.vertices), len(me.polygons)
    pos, tri = np.empty(n * 3), np.empty(t * 3, dtype=np.int32)
    me.vertices.foreach_get("co", pos)
    me.polygons.foreach_get("vertices", tri)
    pos, tri = pos.reshape(-1, 3), tri.reshape(-1, 3)
    c = pos[tri].mean(1)
    drop = FACES[mood].get("open", 0) * .014
    up = -.0635 + .0022 * np.exp(-((np.abs(c[:, 1]) - .0055) / .004) ** 2) - np.abs(c[:, 1]) * .24
    lo = -.0835 - drop + 1.1 * np.abs(c[:, 1]) ** 1.35 * .9
    lip = (np.abs(c[:, 1]) < .0262) & (c[:, 2] < up) & (c[:, 2] > lo) & (c[:, 0] > .008)
    dress(ob, p["skin"])
    me.materials.append(material(p["lips"]))
    me.polygons.foreach_set("material_index", lip.astype(np.int32))
    me.vertices.foreach_set("co", place(pos).ravel())
    me.update()
    out = [ob]

    bm = bmesh.new()
    mats = ["MI_EyeWhite", p["eye"], "MI_Pupil", "MI_Teeth", p["lips"]]
    gaze = np.array(Matrix.Rotation(yaw * .28, 3, "Z") @ Matrix.Rotation(-pitch * .28, 3, "Y"))
    for s in (-1, 1):
        centre, r = np.array((0, s * .0323, 0)), .01205

        def ball(rad, lo_, hi, mat, bulge=0.0):
            rows = []
            for i in range(13):
                a = lo_ + (hi - lo_) * i / 12
                v = np.array([(math.cos(a) * (1 + bulge * math.cos(a * 2.6)), math.sin(a) * math.cos(b), math.sin(a) * math.sin(b)) for b in (2 * math.pi * j / 36 for j in range(36))]) * rad
                rows.append([bm.verts.new(q) for q in place(centre + v @ gaze.T, True)])
            for u, v in zip(rows, rows[1:]):
                for j in range(36):
                    fc = bm.faces.new((u[j], v[j], v[(j + 1) % 36], u[(j + 1) % 36]))
                    fc.material_index, fc.smooth = mat, True
        ball(r * 1.004, .001, .20, 2)
        ball(r * 1.002, .20, .49, 1)
        ball(r, .48, 2.1, 0)
        eye_n = len(bm.verts)
    jaw_from = None
    for top_, bot, back in ((-.0600, -.0750, 0), (-.0765, -.0840, .0022)):  # two rows of teeth, each tooth a little rounded
        if back:
            jaw_from = len(bm.verts)
        rows = []
        for j in range(57):
            a, q = -1.05 + 2.1 * j / 56, abs(math.sin(math.pi * j / 4))
            v = np.array([(math.cos(a) * .024 - .0065 - back - .0009 * (1 - q ** .5), math.sin(a) * .0235, zz) for zz in (top_, bot + (.0010 if not back else 0) * (1 - q ** .6))])
            rows.append([bm.verts.new(q_) for q_ in place(v, True)])
        for u, v in zip(rows, rows[1:]):
            f = bm.faces.new((u[0], v[0], v[1], u[1]))
            f.material_index, f.smooth = 3, True
    rows = []  # tongue, and the dark behind it
    for i in range(9):
        t = i / 8
        rows.append([bm.verts.new(q) for q in place(np.array([(.0135 - .032 * t, math.sin(b) * .0125 * math.sin(math.pi * (.18 + .55 * t)), -.0800 + .0035 * math.cos(b) + .004 * t) for b in (-1.6 + 3.2 * j / 10 for j in range(11))]), True)])
    for u, v in zip(rows, rows[1:]):
        for j in range(10):
            f = bm.faces.new((u[j], u[j + 1], v[j + 1], v[j]))
            f.material_index, f.smooth = 4, True
    bag_from = len(bm.verts)
    rows = []
    for i in range(9):
        a = i / 8 * 1.5
        rows.append([bm.verts.new(q) for q in place(np.array([(.006 - math.sin(a) * .040, math.cos(a) * .027 * math.cos(b), -.0745 + math.cos(a) * .022 * math.sin(b)) for b in (2 * math.pi * j / 20 for j in range(20))]), True)])
    for u, v in zip(rows, rows[1:]):
        for j in range(20):
            f = bm.faces.new((u[j], v[j], v[(j + 1) % 20], u[(j + 1) % 20]))
            f.material_index, f.smooth = 2, True
    em = bpy.data.meshes.new(name + "_eyes")
    bm.to_mesh(em)
    bm.free()
    for m in mats:
        em.materials.append(material(m))
    out.append(link(name + "_eyes", em))
    out.append(strands(p, pos, tri, place, name + "_hair"))
    if keys:
        whole, here = {}, place(pos)
        lids = KDTree(len(pos))
        for i, v in enumerate(here):
            lids.insert(v, i)
        lids.balance()
        for o in out:
            o.shape_key_add(name="Basis")
        hv = np.empty(len(out[2].data.vertices) * 3)
        out[2].data.vertices.foreach_get("co", hv)
        hv = hv.reshape(-1, 3)
        near = np.array([lids.find(v)[1] for v in hv])
        ev = np.empty(len(out[1].data.vertices) * 3)
        out[1].data.vertices.foreach_get("co", ev)
        ev = ev.reshape(-1, 3)
        for key in KEYS:
            eyes = ev.copy()
            if key.startswith("gaze"):
                skin = np.zeros_like(pos)
                rot = {"gazeLeft": Matrix.Rotation(.30, 3, "Z"), "gazeRight": Matrix.Rotation(-.30, 3, "Z"), "gazeUp": Matrix.Rotation(-.22, 3, "Y"), "gazeDown": Matrix.Rotation(.24, 3, "Y")}[key]
                R = turn @ np.array(rot) @ turn.T
                for s, (a, b) in zip((-1, 1), ((0, eye_n // 2), (eye_n // 2, eye_n))):
                    c = place(np.array((0, s * .0323, 0)), True)
                    eyes[a:b] = (ev[a:b] - c) @ R.T + c
            else:
                skin = place(pos + express(co[was], base[was], key)) - here
                if key == "jawOpen":  # lower teeth and tongue ride on the jaw
                    pivot, R = place(np.array((-.075, 0, -.035)), True), turn @ np.array(Matrix.Rotation(.19, 3, "Y")) @ turn.T
                    eyes[jaw_from:bag_from] = (ev[jaw_from:bag_from] - pivot) @ R.T + pivot
            # Only points that move by a twentieth of a millimetre or more are kept: the files get much smaller.
            still = lambda d: np.where(np.linalg.norm(d, axis=1, keepdims=True) < .00005, 0, d)  # noqa: E731
            for o, v in zip(out, (here + still(skin), eyes, hv + still(skin[near]))):
                o.shape_key_add(name=key).data.foreach_set("co", v.ravel())
    return out


def strands(p, pos, tri, place, name):
    """Grows hair, brows, lashes and beard from the skin, combed by style and kept off the head. Metres."""
    rnd, rs = random.Random(p["seed"]), np.random.default_rng(p["seed"])
    C = np.array((-.092, 0, .020))
    cen = pos[tri].mean(1)
    nor = np.cross(pos[tri[:, 1]] - pos[tri[:, 0]], pos[tri[:, 2]] - pos[tri[:, 0]])
    area = np.linalg.norm(nor, axis=1)
    nor = nor / np.maximum(area, 1e-12)[:, None]
    x, y, z = cen.T
    ay = np.abs(y)
    u = cen - C
    fw = u[:, 0] / np.maximum(np.hypot(u[:, 0], u[:, 1]), 1e-6)
    st = p["style"]
    line = np.interp(fw, [-1, -.35, -.12, .10, .30, .42, .62, .82, 1], [-.085, -.075, -.040, -.012, -.006, .034, .052, .064, .070])
    if st == "swept":
        line = line + .013 * ss(.55, .75, fw) * ss(1.0, .9, fw) + .004
    if p.get("female") or p.get("child"):
        line = line - .006 * ss(.4, .7, fw)
    ear = (ay > .066) & (z < .012) & (x < -.052) & (x > -.118) & (np.abs(nor[:, 1]) < 2)
    line = line + rs.normal(0, .0022, len(line))                    # nobody has a ruled hairline
    scalp = (z > line - .005) & ~ear & (z > -.09)
    thick = area * ss(-.005, .012, z - line)                        # thin at the edge, full further in
    skull = BVHTree.FromPolygons(pos.tolist(), tri.tolist())
    verts, faces = [], []

    def grow(root, normal, length, comb, width, steps, curl=0.0, off=.0016, fall=.0, stiff=.45):
        if LIGHT and steps > 4:  # fewer, wider strands
            width, steps = width * 1.9, max(4, round(steps * .55))
        q, d = Vector(root), Vector(normal)
        phase, line_ = rnd.uniform(0, 6.28), []
        for i in range(steps + 1):
            t = i / steps
            line_.append((q.copy(), width * (1 - t * .75)))
            if i == steps:
                break
            want = Vector(comb((np.array(q) - C) / .115, t)) + Vector((0, 0, -fall * t))
            d = (d * stiff + want.normalized() * .75).normalized()
            if curl:
                a = phase + t * curl * 6.28
                side = d.cross(Vector((.3, .5, .8))).normalized()
                d = (d + (side * math.cos(a) + d.cross(side) * math.sin(a)) * .95).normalized()
            q = q + d * length / steps
            near, n, _, dist = skull.find_nearest(q)
            if near is not None and (dist < off or (q - near).dot(n) < 0):
                q = near + n * off
        o = len(verts)
        for i, (c, w) in enumerate(line_):
            t = (line_[min(i + 1, steps)][0] - line_[max(i - 1, 0)][0]).normalized()
            s = t.cross(c - Vector(C))
            s = s.normalized() * w if s.length > 1e-7 else Vector((0, w, 0))
            verts.extend((c - s, c + s))
            if i:
                faces.append((o + i * 2 - 2, o + i * 2 - 1, o + i * 2 + 1, o + i * 2))

    idx = np.where(scalp)[0]
    count = dict(crop=11000, swept=9500, bun=10500, curls=7500, mop=9000)[st] // (4 if LIGHT else 1)
    for t in rs.choice(idx, count, p=thick[idx] / thick[idx].sum()):
        a, b = rs.random(2)
        a, b = (1 - a, 1 - b) if a + b > 1 else (a, b)
        root = pos[tri[t, 0]] * (1 - a - b) + pos[tri[t, 1]] * a + pos[tri[t, 2]] * b
        n, r = nor[t], (root - C) / .115
        up, c = float(ss(-.1, .75, r[2])), noise.noise(Vector(r) * 4 + Vector((p["seed"], 0, 0)))
        edge = float(ss(0, .02, root[2] - line[t]))  # shorter and finer at the hairline
        j = lambda: rnd.uniform(-.35, .35)  # noqa: E731
        if st == "crop":
            j1, j2 = j(), j()
            comb = lambda q, t: (.95 * up + .10 + j1, q[1] * .5 + c * .9 + j2, .26 * up - .95 * (1 - up) - .5 * t)  # noqa: E731
            grow(root, n, (.006 + .027 * up + .008 * rnd.random()) * (.55 + .45 * edge), comb, .00055, 5)
        elif st == "swept":
            j1 = j()
            comb = lambda q, t: (-1, q[1] * .35 + c * .5 + j1 * .5, .42 * up - 1.0 * t - .55 * (1 - up))  # noqa: E731
            grow(root, n, (.018 + .050 * up) * (.6 + .4 * edge), comb, .00055, 7, off=.002)
        elif st == "bun":
            j1 = j() * .25
            comb = lambda q, t: (-1.05 - q[0] * .3, -q[1] * .75 + j1, .60 - q[2] * .85)  # noqa: E731
            wisp = rnd.random() < .035                                # a few hairs always come loose
            grow(root, n * (.8 if wisp else .1), (.055 + .075 * max(0, r[0] + .4)) * (.7 if wisp else 1), comb, .00022 if wisp else .0005 * (.35 + .65 * edge), 8,
                 curl=.5 * wisp, off=.006 * rnd.random() + .003 if wisp else .0008 + .0014 * edge + .003 * rnd.random() * edge)
        elif st == "mop":
            j1 = j()
            comb = lambda q, t: (.30 * np.sign(q[0]) * (1 - up) + .55 * up + c + j1, q[1] * 1.2 + c * .8, .55 * (1 - t) * up - 1.05 * t)  # noqa: E731
            grow(root, n, .040 + .022 * rnd.random(), comb, .0006, 8, off=.003 + .007 * rnd.random())
        else:  # curls, tied close at the sides
            grow(root, n, (.030 + .034 * up + .012 * rnd.random()) * (.55 + .45 * edge), lambda q, t: tuple(q), .0007, 13, curl=3.1, off=.003)
    if st == "bun":
        for _ in range(1500 if LIGHT else 3200):
            a, b, o, up = rnd.uniform(0, 6.28), rnd.uniform(-1.56, 1.56), len(verts), rnd.random()
            lock = .0035 * math.sin(b * 11 + a * .4) + .004 * up ** 6 + .0015 * up  # wound in thick turns, with loose ends
            for i in range(8):
                t, r = a + i * .26, (.031 + lock) * max(.02, math.cos(b + .05 * math.sin(a + i * .3)))
                q = Vector((-.205 + math.sin(b) * (.026 + lock), math.cos(t) * r, .062 + math.sin(t) * r))
                w = .0010 if LIGHT else .0006
                flat = Vector((math.cos(b), -math.sin(b) * math.cos(t), -math.sin(b) * math.sin(t))) * w  # lies on the bun, so its middle is not a hole
                verts.extend((q - flat, q + flat))
                if i:
                    faces.append((o + i * 2 - 2, o + i * 2 - 1, o + i * 2 + 1, o + i * 2))
    fine = p.get("female") or p.get("child")
    for s in (-1, 1):
        for _ in range(480 if fine else 900):
            t = rnd.random()
            yb, zb = .0105 + .041 * t, .0135 + .0062 * math.sin(min(1, t * 1.25) * 2.2) - .0022 * t + rnd.uniform(-1, 1) * (.0022 if fine else .0032) * (1 - t * .75)
            near, n, _, _ = skull.find_nearest(Vector((.03, s * yb, zb)))
            grow(near, n * .4, .0075 if fine else .0090, lambda q, tt, t=t: (.02, s, .55 - 1.0 * t), .00030, 3, off=.0005)
        for k in range(46):  # lashes
            t = k / 45 * 2 - 1
            q = Vector((math.sqrt(max(.0133 ** 2 - (.0112 * t) ** 2, 1e-8)) + .0008, s * .0323 + .0112 * t, .0043 * math.sqrt(max(0, 1 - t * t * .9)) + .0006))
            grow(q, (1, t * .5, .1), .0062 if p.get("female") else .0045, lambda q_, tt, t=t: (.8, t * .7, .25 + .9 * tt), .00016, 3, off=0)
    if p["beard"]:
        mouth = ((np.abs(z + .0725) / .0105) ** 2 + (ay / .0275) ** 2) < 1
        jaw_ = (z < np.interp(ay, [0, .02, .035, .055, .07], [-.083, -.074, -.058, -.044, -.005])) & (z > -.128) & (x > -.066) & (nor[:, 2] > -1.1)
        lip = (z < -.0465) & (z > -.0635) & (ay < .029) & (x > .01)
        ids = np.where((jaw_ | lip) & ~mouth & (ay < .078))[0]
        full = p["beard"] > .015
        for t in rs.choice(ids, (9500 if full else 7500) // (3 if LIGHT and full else 1), p=area[ids] / area[ids].sum()):
            grow(cen[t] + rs.normal(0, .0006, 3), nor[t], p["beard"] * (.55 + .8 * rnd.random()), lambda q, tt: (.45, 0, -.85), .0004 if full else .00016, 4 if full else 1, off=.0004)
    me = bpy.data.meshes.new(name)
    me.from_pydata(place(np.array([tuple(v) for v in verts]), False).tolist(), [], faces)
    me.materials.append(material(p["hair"]))
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), dtype=bool))
    me.update()
    # Under the strands the scalp is darkened, a little inside the hairline, so no skin shines through.
    keep = np.where(scalp & (z > line + .005))[0]
    under = bpy.data.meshes.new(name + "_under")
    vn = np.zeros_like(pos)
    np.add.at(vn, tri.ravel(), np.repeat(nor, 3, axis=0))
    vn /= np.maximum(np.linalg.norm(vn, axis=1), 1e-9)[:, None]
    under.from_pydata(place(pos + vn * .0007).tolist(), [], tri[keep].tolist())
    under.materials.append(material(p["hair"]))
    return join([link(name, me), link(name + "_under", under)], name)


def join(obs, name):
    obs = [o for o in obs if o]
    for o in bpy.context.scene.objects:
        o.select_set(o in obs)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1:
        bpy.ops.object.join()
    obs[0].name = name
    return obs[0]


def cloth_uv(ob):
    """Metres on the surface, by the way each face points, so the weave has its true size."""
    me = ob.data
    layer = me.uv_layers.get("UVMap") or me.uv_layers.new(name="UVMap")
    n = len(me.loops)
    vi, co, no, tot = np.empty(n, np.int32), np.empty(len(me.vertices) * 3), np.empty(len(me.polygons) * 3), np.empty(len(me.polygons), np.int32)
    me.loops.foreach_get("vertex_index", vi)
    me.vertices.foreach_get("co", co)
    me.polygons.foreach_get("normal", no)
    me.polygons.foreach_get("loop_total", tot)
    P, N = co.reshape(-1, 3)[vi], np.abs(np.repeat(no.reshape(-1, 3), tot, axis=0))
    side = (N[:, 0] > N[:, 1])[:, None]
    uv = np.where(side, P[:, [1, 2]], P[:, [0, 2]])
    uv = np.where((N[:, 2] > np.maximum(N[:, 0], N[:, 1]) * 1.5)[:, None], P[:, [0, 1]], uv)
    layer.data.foreach_set("uv", uv.ravel())


def person(who, pose="stand", gesture=None, look=(0, 0), mood="calm", light=False, split=False):
    """Builds one person and returns the object. look: (yaw, pitch) of the gaze in radians. light: fewer triangles.
    split: returns (body without its head, head with shape keys) for the cutscenes."""
    global LIGHT
    LIGHT = light
    p = PEOPLE[who]
    h, w = p["h"], p["wide"]
    gesture = gesture or {"stand": "rest", "sit": "lap", "kneel": "work"}[pose]
    J = skeleton(p, pose, gesture)
    vox, obs, seed = .0085 * h / 1.8, [], p["seed"] * 7.3
    hip, chest, neck = J["hip"], J["chest"], J["neck"]
    bent = {"stand": .35, "sit": 1.0, "kneel": 1.0}[pose]

    # Trousers
    parts, bones = [(hip + Vector((0, -.036 * h * w, .035 * h)), hip + Vector((0, .036 * h * w, .035 * h)), .068 * h, .068 * h, .92)], []
    for s in "LR":
        a, k, f = J["hip" + s], J["knee" + s], J["foot" + s]
        low = f + (k - f).normalized() * .012 * h
        parts += [(a, k, .058 * h * w ** .5, .040 * h, 1), (k, low, .040 * h, .035 * h, 1)]
        bones += [(a, k, .6 * bent, bent), (k, low, bent, .8)]
    t = capsules("t", parts, vox)
    push(t, folds(bones, seed, .0095 * h / 1.8))
    for s in "LR":
        f, k = J["foot" + s], J["knee" + s]
        d = (f - k).normalized()
        cut(t, f + d * .004 * h, d, lambda c, f=f: (c - f).length < .09 * h)
    top_low = (.475 if p["coat"] is None or p["hood"] else .50) * h - DROP[pose]
    if pose == "stand":  # slimmer wherever a coat, an apron or a top hangs over them, so jeans never poke through
        over = min([top_low] + [p["coat_len"] * h] * bool(p["coat"]) + [.34 * h] * bool(p.get("apron")))
        push(t, lambda co, no: -.015 * h * np.clip((co[:, 2] - over + .005 * h) / (.03 * h), 0, 1))
    thick(t, .004)
    obs.append(dress(t, p["legs"]))

    # Shoes
    for s in "LR":
        f, sy = J["foot" + s], 1 if s == "L" else -1
        fwd, down = Vector((.985, sy * .17, 0)), Vector((0, 0, -1))
        if pose == "kneel" and s == "R":
            fwd, down = Vector((.25, 0, -.97)), Vector((-.97, 0, -.25))
        heel, ball_, toe = f + down * .024 * h - fwd * .022 * h, f + down * .027 * h + fwd * .075 * h, f + down * .029 * h + fwd * .108 * h
        b = capsules("b", [(f + (J["knee" + s] - f).normalized() * .035 * h, f, .030 * h, .029 * h, 1), (f, heel, .029 * h, .0195 * h, 1), (f - down * .002 * h, ball_, .027 * h, .0215 * h, 1),
                           (heel, ball_, .019 * h, .0225 * h, 1), (ball_, toe, .0225 * h, .0155 * h, 1)], .006)
        obs.append(dress(b, p["shoes"]))
        sole = capsules("s", [(heel + down * .012 * h, ball_ + down * .011 * h, .0185 * h, .0225 * h, 1), (ball_ + down * .011 * h, toe + down * .008 * h, .0225 * h, .016 * h, 1)], .006, 3)
        obs.append(dress(sole, "MI_Rubber"))

    def upper(grow, sleeve, bottom, size, skirt=0.0):
        """Torso and arms in one garment. grow: how far it stands off the body, in metres."""
        g = grow
        W0, W1 = .098 * h * w, .078 * h * w
        ps = [(chest + Vector((0, -W0 * .62, .035 * h)), chest + Vector((0, W0 * .62, .035 * h)), .060 * h + g, .060 * h + g, .90),
              (chest + Vector((0, -W0 * .52, -.02 * h)), chest + Vector((0, W0 * .52, -.02 * h)), .060 * h + g, .060 * h + g, .90),
              (hip + Vector((0, -W1 * .50, .10 * h)), hip + Vector((0, W1 * .50, .10 * h)), .058 * h + g, .058 * h + g, .92),
              (hip + Vector((0, -W1 * .50, .01 * h)), hip + Vector((0, W1 * .50, .01 * h)), .070 * h + g, .070 * h + g, .90),
              (neck + Vector((-.006 * h, 0, -.045 * h)), neck + Vector((.004 * h, 0, .012 * h)), .050 * h + g, .036 * h + g, 1)]
        bs = [(hip, chest, .8, .25)]
        if skirt:
            z = max(bottom, .1)
            for s in "LR":
                y = J["hip" + s].y
                if pose == "stand":
                    ps.append((Vector((0, y * 1.1, hip.z)), Vector((-.004 * h, y * 1.25, z)), .070 * h + g, (.078 if bottom > .4 * h else .107) * h + g, .95))
                else:
                    ps.append((J["hip" + s], J["hip" + s].lerp(J["knee" + s], .55), .066 * h + g, .062 * h + g, 1))
            if pose != "stand":
                ps.append((hip, Vector((-.05 * h, 0, max(z, .12))), .09 * h, .07 * h, .8))
        for s in "LR":  # the yoke goes with the body, the sleeve is its own tube, sewn in at the shoulder
            ps.append((neck + Vector((-.004 * h, 0, -.022 * h)), J["shoulder" + s], .031 * h + g, .033 * h + g, 1))
        o = capsules("u", ps, vox)
        push(o, folds(bs, seed + size * 900, size, (hip.z + .05 * h, .25 * h) if skirt else None))
        if pose == "stand" or not skirt:
            cut(o, (0, 0, bottom), (0, 0, -1))
        cut(o, neck + Vector((.004 * h, 0, .012 * h)), Vector((-.36, 0, .93)), lambda c: c.z > neck.z - .03 * h and abs(c.y) < .07 * h)
        sleeves = []
        for s in "LR":
            a, e, wr = J["shoulder" + s], J["elbow" + s], J["wrist" + s]
            d = (wr - e).normalized()
            t = capsules("sleeve", [(a, e, .0320 * h + g, .0275 * h + g, 1), (e, wr - d * .006 * h, .029 * h + g, .0225 * h + g, 1)], vox)
            push(t, folds([(a, e, .55, .9), (e, wr, .9, .75)], seed + size * 900 + ord(s), size))
            cut(t, wr - d * sleeve * h, d, lambda c, wr=wr: (c - wr).length < .075 * h)
            sleeves.append(t)
        return join([o] + sleeves, "u")

    under = bool(p["coat"])  # a shirt lies closer when a coat goes over it
    top = upper(.0 if under else .004, .004, top_low, (.0040 if under else .0075) * h / 1.8)
    thick(top, .004)
    obs.append(dress(top, p["top"]))
    if p["hood"]:  # the hood lies folded on the back of the neck
        n = neck + Vector((0, 0, .008 * h))
        ring = [n + Vector((math.cos(a) * .058 * h - .012 * h, math.sin(a) * .062 * h, (-.016 - .010 * math.cos(a)) * h)) for a in (2 * math.pi * i / 14 for i in range(15))]
        hood = [(ring[i], ring[i + 1], *((.013 + .013 * (1 - math.cos(2 * math.pi * j / 14)) / 2) * h for j in (i, i + 1)), 1) for i in range(14)]
        hood += [(n + Vector((-.070 * h, -.03 * h, -.01 * h)), n + Vector((-.070 * h, .03 * h, -.01 * h)), .026 * h, .026 * h, .8), (n + Vector((-.068 * h, 0, -.01 * h)), n + Vector((-.078 * h, 0, -.075 * h)), .036 * h, .016 * h, .7)]
        o = capsules("hood", hood, .007)
        push(o, lambda co, no: [.006 * (1 - abs(noise.noise(Vector(c) * 24))) for c in co])
        obs.append(dress(o, p["top"]))
        for s in (-1, 1):
            a = n + Vector((.052 * h, s * .018 * h, -.022 * h))
            obs.append(dress(capsules("cord", [(a, a + Vector((.022 * h, s * .002 * h, -.055 * h)), .0022, .0022, 1), (a + Vector((.022 * h, s * .002 * h, -.055 * h)), a + Vector((.026 * h, s * .003 * h, -.095 * h)), .0022, .0026, 1)], .0016, 2), "MI_ShirtWhite"))
    else:  # shirt collar: two leaves
        for s in (-1, 1):
            bm = bmesh.new()
            rows = []
            for i in range(13):
                a = s * (math.pi * (1 - i / 12) * .97 + .05)
                c = neck + Vector((math.cos(a) * .040 * h + .006 * h, math.sin(a) * .041 * h, (.020 - .020 * (i / 12)) * h))
                o_ = Vector((math.cos(a), math.sin(a), 0))
                drop_ = .026 * h + (.016 * h if i > 9 else 0) * (i - 9) / 3
                rows.append([bm.verts.new(c), bm.verts.new(c + o_ * .007 * h - Vector((0, 0, .004 * h))), bm.verts.new(c + o_ * .015 * h - Vector((0, 0, drop_)))])
            for u, v in zip(rows, rows[1:]):
                for q in range(2):
                    bm.faces.new((u[q], u[q + 1], v[q + 1], v[q]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            me = bpy.data.meshes.new("collar")
            bm.to_mesh(me)
            bm.free()
            c = link("collar", me)
            m = c.modifiers.new("s", "SUBSURF")
            m.levels = 2
            thick(c, .003)
            obs.append(dress(c, p["top"]))
        for i in range(5):
            z = neck.z - (.03 + i * .055) * h
            hit = top.ray_cast(Vector((.6, 0, z)), Vector((-1, 0, 0)))
            if hit[0]:
                obs.append(dress(capsules("button", [(hit[1] + Vector((.0, 0, 0)), hit[1] + Vector((.0022, 0, 0)), .0048, .0048, .5)], .0014, 1), "MI_Trim"))

    if p.get("apron"):
        ap = upper(.013, .004, .34 * h - DROP[pose], .005, 1.0)
        thick(ap, .003)
        obs.append(patch(ap, "apron", lambda c, n: c.x > .012 * h and abs(c.y) < (.088 if c.z < hip.z + .12 * h else .055) * h and c.z < chest.z + .06 * h, .004, p["apron"]))
        bpy.data.objects.remove(ap)
        for s in (-1, 1):
            a = Vector((.074 * h, s * .046 * h, chest.z + .055 * h))
            obs.append(dress(capsules("strap", [(a, neck + Vector((.028 * h, s * .040 * h, .006 * h)), .006, .006, .4), (neck + Vector((.028 * h, s * .040 * h, .006 * h)), neck + Vector((-.045 * h, s * .02 * h, .012 * h)), .006, .006, .4)], .003, 2), p["apron"]))

    if p["coat"]:
        low = p["coat_len"] * h - (DROP[pose] if pose != "sit" else DROP[pose] * .8)
        long_ = p["coat_len"] < .40
        c = upper(.013, .012, low, .0125 * h / 1.8, 1.0)
        open_front(c, .050 * h, .026 * h if not long_ else .032 * h, neck.z - .02 * h, max(low, .05), .0)
        thick(c, .006)
        obs.append(dress(c, p["coat"]))
        # Pockets with flaps, a placket down each edge, cuffs
        pz = hip.z + .035 * h
        if pose == "stand":
            obs.append(patch(c, "flap", lambda q, n: q.x > .02 * h and .045 * h < abs(q.y) < .088 * h and pz - .012 * h < q.z < pz + .014 * h and n.x > .1, .005, p["coat"]))
            obs.append(patch(c, "pocket", lambda q, n: q.x > .02 * h and .047 * h < abs(q.y) < .086 * h and pz - .075 * h < q.z < pz - .012 * h and n.x > .1, .0028, p["coat"]))
        for s in "LR":
            wr, d = J["wrist" + s], (J["wrist" + s] - J["elbow" + s]).normalized()
            obs.append(patch(c, "cuff", lambda q, n, wr=wr, d=d: -.036 * h < (q - wr).dot(d) < 0 and (q - wr).length < .062 * h, .0035, p["coat"]))
        # Collar: stands up behind the neck and folds down over the chest
        bm, rows = bmesh.new(), []
        for i in range(29):
            a = -2.45 + 4.9 * i / 28 + math.pi  # around the back
            back = max(0, -math.cos(a))
            r = Vector((math.cos(a) * .052 * h - .004 * h, math.sin(a) * .058 * h, 0))
            z = neck.z + (.012 * back - .030 * (1 - back)) * h
            o_ = Vector((math.cos(a), math.sin(a), 0))
            tall = (.022 + .012 * back) * h
            rows.append([bm.verts.new(r + Vector((neck.x, 0, z)) + v) for v in (o_ * .002 * h, o_ * .004 * h + Vector((0, 0, tall)), o_ * .012 * h + Vector((0, 0, tall * 1.02)), o_ * .032 * h + Vector((0, 0, -.018 * h * (1.2 - back * .5))))])
        for u, v in zip(rows, rows[1:]):
            for q in range(3):
                bm.faces.new((u[q], v[q], v[q + 1], u[q + 1]))
        me = bpy.data.meshes.new("coatcollar")
        bm.to_mesh(me)
        bm.free()
        cc = link("coatcollar", me)
        m = cc.modifiers.new("s", "SUBSURF")
        m.levels = 2
        thick(cc, .005)
        push(cc, lambda co, no: [.003 * noise.noise(Vector(q) * 20) for q in co])
        obs.append(dress(cc, p["coat"]))

    # Hands
    for s in "LR":
        obs.append(hand(J, s, p, J["curl" + s], p["skin"], "hand", gesture == "point" and s == "R"))
    if light:
        for o in obs:
            if o and len(o.data.polygons) > 3000:
                m = o.modifiers.new("d", "DECIMATE")
                m.ratio = .11
                bake(o)
    for o in obs:
        if o:
            cloth_uv(o)
    if split:
        # One head per person, with the point between the eyes at the origin, whatever the body is doing.
        face = head(p, {"eyes": Vector((0, 0, 0))}, look, mood, "head", True)
        for o in face:
            cloth_uv(o)
        for o, bone in zip(face, ("head", "head", "head")):
            o.vertex_groups.new(name=bone).add(range(len(o.data.vertices)), 1.0, "REPLACE")
        return join(obs, "SM_%s_%s_Body" % (who, pose)), join(face, "SK_%s_Face" % who), J
    body = head(p, J, look, mood, "head")
    if light:
        m = body[0].modifiers.new("d", "DECIMATE")
        m.ratio = .16
        bake(body[0])
        body[0].data.polygons.foreach_set("use_smooth", np.ones(len(body[0].data.polygons), dtype=bool))
    for o in body:
        cloth_uv(o)
    return join(obs + body, "SM_%s_%s" % (who, pose))


LIGHT = False
EXPORTS = [("MICAH", "stand"), ("MICAH", "kneel"), ("POSY", "sit"), ("POSY", "stand"), ("NADIA", "stand"), ("CRANE", "stand"), ("THEO", "stand"), ("THEO", "sit"),
           ("HAMID", "stand")] + [("CIVILIAN%d" % k, "stand") for k in range(1, 5)]


def look_test(folder, only=None, light_=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine, sc.cycles.device, sc.cycles.samples, sc.cycles.use_denoising = "CYCLES", "CPU", 40, True
    sc.view_settings.view_transform = "AgX"
    from kit import set_memory
    set_memory(1.0)
    wd = bpy.data.worlds.new("w")
    sc.world, wd.use_nodes = wd, True
    wd.node_tree.nodes["Background"].inputs[0].default_value = (.03, .04, .06, 1)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam)
    sc.camera = cam
    for loc, e, size, col in (((2.2, 1.8, 2.6), 90, 1.0, (1, .80, .60)), ((-1.8, -2.0, 2.4), 110, .8, (.5, .7, 1)), ((2.5, -2.5, 1.2), 14, 2, (1, 1, 1))):
        l = bpy.data.lights.new("l", "AREA")
        l.energy, l.size, l.color = e, size, col
        o = bpy.data.objects.new("l", l)
        o.location = loc
        o.rotation_euler = (Vector((0, 0, 1.3)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        sc.collection.objects.link(o)
    for who in only or PEOPLE:
        ob = person(who, light=light_)
        print(who, len(ob.data.polygons))
        h = PEOPLE[who]["h"]
        for tag, at, dist, lens, res in (("face", .91, 1.15, 85, (520, 520)), ("body", .53, 5.0, 60, (360, 640))):
            sc.render.resolution_x, sc.render.resolution_y = res
            cam.data.lens = lens
            cam.location = (dist * math.cos(.5), dist * math.sin(.5), at * h + .03)
            cam.rotation_euler = (Vector((0, 0, at * h)) - cam.location).to_track_quat("-Z", "Y").to_euler()
            sc.render.filepath = os.path.join(folder, "%s_%s.png" % (who, tag))
            bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(ob)


CAST = [(w, q) for w, q in EXPORTS if w in ("MICAH", "POSY", "NADIA", "CRANE", "THEO", "HAMID")]


def rig(ob, eyes):
    """One bone is enough: the acting is in the shape keys. Unreal needs a skeleton to load shape keys at all."""
    arm = bpy.data.objects.new("Face", bpy.data.armatures.new("Face"))
    bpy.context.scene.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="EDIT")
    b = arm.data.edit_bones.new("head")
    b.head, b.tail = eyes + Vector((-.08, 0, -.08)), eyes + Vector((-.08, 0, .08))
    bpy.ops.object.mode_set(mode="OBJECT")
    ob.parent = arm
    ob.modifiers.new("Armature", "ARMATURE").object = arm
    return arm


def talk_test(folder, only=None):
    """Close-ups of the face saying things, straight from the shape keys Unreal gets."""
    import look as studio
    says = {"rest": {}, "ah": dict(jawOpen=.75, mouthLowerDownLeft=.4, mouthLowerDownRight=.4), "oo": dict(mouthPucker=.95, jawOpen=.18),
            "ee": dict(mouthStretchLeft=.8, mouthStretchRight=.8, mouthUpperUpLeft=.4, mouthUpperUpRight=.4, jawOpen=.2, cheekSquintLeft=.3, cheekSquintRight=.3),
            "blink": dict(eyeBlinkLeft=1, eyeBlinkRight=1, mouthPressLeft=.8, mouthPressRight=.8),
            "grief": dict(browInnerUp=1, mouthFrownLeft=.8, mouthFrownRight=.8, eyeSquintLeft=.6, eyeSquintRight=.6, jawOpen=.12),
            "anger": dict(browDownLeft=1, browDownRight=1, noseSneerLeft=.8, noseSneerRight=.8, mouthLowerDownLeft=.7, mouthLowerDownRight=.7, mouthUpperUpLeft=.5, mouthUpperUpRight=.5, jawOpen=.28),
            "joy": dict(mouthSmileLeft=1, mouthSmileRight=1, cheekSquintLeft=.8, cheekSquintRight=.8, eyeSquintLeft=.7, eyeSquintRight=.7, jawOpen=.25, gazeLeft=.6)}
    for who in only or ("MICAH", "POSY", "NADIA", "CRANE", "THEO"):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        body, face, J = person(who, "stand", split=True)
        studio.face_shots(folder, who, body, face, J["eyes"], says)


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if "look" in args:
        k = args.index("look")
        look_test(args[k + 1], [a for a in args[k + 2:] if a != "light"], "light" in args)
    if "talk" in args:
        k = args.index("talk")
        talk_test(args[k + 1], args[k + 2:])
    if "export" in args:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        for who, pose in EXPORTS:
            ob = person(who, pose, light=True)
            print("EXPORTED", ob.name, fbx(ob, "SM_%s_%s" % (who, pose)))
            bpy.data.objects.remove(ob)
        cube = quad_mesh("SK_AxisCheck", np.array([(x, y, z) for z in (0, 4) for x, y in ((1, 1), (3, 1), (3, 6), (1, 6))], dtype=float), np.array(((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))), 0)
        cube.vertex_groups.new(name="head").add(range(8), 1.0, "REPLACE")
        fbx(cube, "SK_AxisCheck", rig(cube, Vector((2, 3, 2))))
        eyes, faces = {}, set()
        for who, pose in CAST:
            bpy.ops.wm.read_factory_settings(use_empty=True)
            body, face, J = person(who, pose, light=True, split=True)
            eyes.setdefault(who, {})[pose] = [round(v, 5) for v in J["eyes"]]
            print("EXPORTED", body.name, fbx(body, body.name))
            if who not in faces:
                faces.add(who)
                print("EXPORTED", face.name, fbx(face, face.name, rig(face, Vector((0, 0, 0)))), "with", len(face.data.shape_keys.key_blocks) - 1, "shape keys")
        with open(os.path.join(ART, "faces.json"), "w") as f:  # where each head sits on each body, metres
            json.dump({"eyes": eyes, "keys": KEYS}, f, indent=1)
