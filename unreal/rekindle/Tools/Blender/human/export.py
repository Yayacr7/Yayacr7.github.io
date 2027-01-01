"""Writes the finished people for the browser game: exactly the meshes and sheets that the Cycles checks were made from.

  python export.py OUT_DIR WHO [WHO ...]        then: node games/rekindle/tools/pack.mjs OUT_DIR people

Each person is four meshes: body (clothes sheet), face (skin, eyes, mouth), hair (cards), wet (cornea and tears).
Axes are turned for three.js: x stays, up is y, left (+y in Blender) is -z.
"""
import json
import os
import sys

import bpy  # noqa: F401  (gives mathutils its home)
import numpy as np
from scipy.spatial import cKDTree

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import body as Bd  # noqa: E402
import build as U  # noqa: E402

KIND = dict(skin=0, skin2=0, cloth=1, shoe=1, hair=2, eye=3, mouth=4, lash=5, wet=6, trim=7, cape=8)
MESH = dict(skin="face", skin2="body", cloth="body", shoe="body", hair="hair", eye="face", mouth="face", lash="lash", wet="wet", trim="body", cape="cape")


def turn(v):
    return np.stack((v[:, 0], v[:, 2], -v[:, 1]), 1)


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-12)


def triangles(faces):
    return np.array([(f[0], f[k], f[k + 1]) for f in faces for k in range(1, len(f) - 1)], np.uint32)


def smooth(pos, tri):
    """Smooth normals, the same on both sides of a texture seam."""
    _, key = np.unique(np.round(pos * 2e5).astype(np.int64), axis=0, return_inverse=True)
    key = key.ravel()
    n = np.cross(pos[tri[:, 1]] - pos[tri[:, 0]], pos[tri[:, 2]] - pos[tri[:, 0]])
    s = np.zeros((key.max() + 1, 3))
    for k in range(3):
        np.add.at(s, key[tri[:, k]], n)
    return unit(s)[key]


def shade(pos, nor, blockers, rays=40, far=.16):
    """How much of the sky each point sees (nostrils, ears, under collars), by casting rays at the solid parts."""
    from mathutils.bvhtree import BVHTree
    P = np.concatenate([b[0] for b in blockers])
    at = np.cumsum([0] + [len(b[0]) for b in blockers])
    T = np.concatenate([b[1].astype(int) + a for b, a in zip(blockers, at)])
    tree = BVHTree.FromPolygons(P.tolist(), T.tolist())
    g = np.random.default_rng(1)
    d = unit(g.normal(size=(rays, 3)))
    _, first, inv = np.unique(np.round(pos * 4e2).astype(np.int64), axis=0, return_index=True, return_inverse=True)
    out = np.ones(len(first))
    for i, v in enumerate(first):
        n, s = nor[v], 0
        o = (pos[v] + n * .0007).tolist()
        for r in unit(n * 1.02 + d).tolist():  # cosine weighted
            h = tree.ray_cast(o, r, far)[3]
            s += 1 if h is None else min(1, h / far) ** .7
        out[i] = s / rays
    return out[inv.ravel()]


def Bd_place(g, info, J, wide):
    """Puts a head part made in the head's own space onto the finished body."""
    g["pos"] = g["pos"] * info["scale"] + np.asarray(J["eyes"])
    m = np.zeros((len(g["pos"]), wide))
    m[:, Bd.BONES.index("head")] = 1
    g["weight"] = m


def thickness(pos, nor, blockers, far=.014):
    """1 where light can shine through: rims of the ears, wings of the nose."""
    from mathutils.bvhtree import BVHTree
    tree = BVHTree.FromPolygons(blockers[0].tolist(), blockers[1].tolist())
    out = np.zeros(len(pos))
    for i, (a, n) in enumerate(zip(pos, nor)):
        h = tree.ray_cast((a - n * .0004).tolist(), (-n).tolist(), far)[3]
        out[i] = 0 if h is None else (1 - h / far) ** 1.5
    return out


def frame(P, d, N=None):
    """Brings the shoulders in by d metres on each side: chest by degrees, arms and hands whole. MakeHuman's strong builds stand
    wider across the joints than people do, and a wide frame makes the best head look like a doll's."""
    y, z = np.abs(P[:, 1]), P[:, 2]
    step = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    k = lambda y: step(y, .060, .225) * np.maximum(step(z, 1.02, 1.24), step(y, .27, .34))
    out = P.copy()
    out[:, 1] = np.sign(P[:, 1]) * (y - d * k(y))
    if N is None:
        return out
    slope = 1 - d * (k(y + 1e-4) - k(y - 1e-4)) / 2e-4
    n = N.copy()
    n[:, 1] = N[:, 1] / np.maximum(slope, .3)
    return out, unit(n)


def person(who, out):
    crowd = who.startswith("CIV")
    got = U.person_head(who, .30 if crowd else .388 if who.startswith("MICAH") else U.CAST[who].get("lod", .72))
    p, hp, moves, co, centres, size = got
    parts, J, info = Bd.dress(p, who, got)
    parts = {k: v for k, v in {**hp, **parts}.items() if v["kind"] in KIND and len(v["pos"])}
    if crowd:
        parts = {k: v for k, v in parts.items() if k not in ("gums", "tongue", "teeth", "tearsL", "tears")}
    # The face and the back of the head are one skin
    a, b = parts.pop("face"), parts.pop("back")
    parts["skin"] = U.Part(pos=np.concatenate((a["pos"], b["pos"])), nor=None, uv=np.concatenate((a["uv"], b["uv"])), src=np.concatenate((a["src"], b["src"])), kind="skin",
                           weight=np.concatenate((a["weight"], b["weight"])), faces=a["faces"] + [[v + len(a["pos"]) for v in f] for f in b["faces"]])
    for g in parts.values():
        g["tri"] = triangles(g["faces"])
        if "bone" in g:  # eyeballs and corneas: outside is outside
            c, (i, j, k) = np.asarray(J[g["bone"]]), g["tri"].T.astype(int)
            q = g["pos"]
            if (np.cross(q[j] - q[i], q[k] - q[i]) * (q[i] - c)).sum() < 0:
                g["tri"] = g["tri"][:, ::-1]
        g["n"] = unit(np.asarray(g["nor"], float)) if g["nor"] is not None else smooth(g["pos"], g["tri"])
    if p.get("lead"):  # the rim of a lid turns in on itself, and its points would face anywhere: skin lying on the eye faces the way the eye does
        g = parts["skin"]
        for e in "LR":
            d = g["pos"] - np.asarray(J["eye" + e])
            r = np.linalg.norm(d, axis=1)
            k = (np.clip((.0185 - r) / .0025, 0, 1) * (d[:, 0] > .001))[:, None]
            g["n"] = unit(g["n"] * (1 - .85 * k) + d / np.maximum(r, 1e-6)[:, None] * .85 * k)
    # The body came with a face of its own. Above the join it is hidden inside the new head, until the mouth opens: cut it away.
    h, c = parts["skin"]["pos"], np.asarray(J["skull"])
    low, turnto = h[h[:, 2] < h[:, 2].min() + .10], lambda q: ((np.arctan2(q[:, 1] - c[1], q[:, 0] - c[0]) + np.pi) / (2 * np.pi) * 16).astype(int) % 16
    rim = np.array([low[turnto(low) == k][:, 2].min() if (turnto(low) == k).any() else h[:, 2].min() for k in range(16)])
    for k, g in parts.items():
        if g["kind"] == "skin2":
            m = g["pos"][g["tri"]].mean(1)
            gone = (m[:, 2] > rim[turnto(m)] + .035) & (np.linalg.norm(m[:, :2] - c[:2], axis=1) < .16)
            g["tri"] = g["tri"][~gone]
            print("CUT", who, k, int(gone.sum()), "of", len(gone), flush=True)
    solid = [(g["pos"], g["tri"]) for k, g in parts.items() if g["kind"] in ("skin", "skin2", "cloth", "shoe", "mouth", "eye")]  # not the cape: it moves away from him
    book = {}
    if not crowd:  # fewer, wider locks for when the camera is far away
        thin = U.person_head(who, .165 if who.startswith("MICAH") else .26)[1]
        far = {"hair": thin["hair"]}
        Bd_place(far["hair"], info, J, len(Bd.BONES) + len(p.get("_bones", [])))
        if who != "MICAHC":  # the close-up set for scenes: more than twice the strands, each finer. His everyday self borrows it from the suit
            far["hero"] = U.person_head(who, 1.0 if who == "MICAH" else p.get("close", 1.6))[1]["hair"]
            Bd_place(far["hero"], info, J, len(Bd.BONES) + len(p.get("_bones", [])))
            far["hero"]["tri"], far["hero"]["n"] = triangles(far["hero"]["faces"]), unit(np.asarray(far["hero"]["nor"], float))
        far["hair"]["tri"], far["hair"]["n"] = triangles(far["hair"]["faces"]), unit(np.asarray(far["hair"]["nor"], float))
    for mesh in ("body", "face", "hair", "lash", "wet", "hairfar", "hairhero", "cape"):
        gs = [g for k, g in parts.items() if (("lash" if k in ("brows", "beard") and not crowd else MESH[g["kind"]]) if not (crowd and g["kind"] == "lash") else "hair") == mesh]
        if mesh == "hairfar" and not crowd:
            gs = [far["hair"]]
        if mesh == "hairhero" and not crowd:
            gs = [far["hero"]] if "hero" in far else []
        if not gs:
            continue
        at = np.cumsum([0] + [len(g["pos"]) for g in gs])
        pos, nor = np.concatenate([g["pos"] for g in gs]), np.concatenate([g["n"] for g in gs])
        if mesh == "wet":
            ao = np.ones(len(pos))
        elif mesh in ("hair", "hairfar", "hairhero"):  # cards: roots sit deep in the hair, tips catch the light
            skull = np.array(J["skull"]) + [.0, 0, .09]
            r = np.linalg.norm(pos - skull, axis=1)
            ao = np.clip(.35 + .65 * (r - np.percentile(r, 5)) / max(np.percentile(r, 80) - np.percentile(r, 5), 1e-3), .35, 1)
            if p["style"] == "puff":  # pulled tight, every strand lies in the open
                puff = np.linalg.norm(pos - pos[r > np.percentile(r, 97)].mean(0), axis=1)
                ao = np.where(puff < .062, .30 + .25 * np.clip(puff / .05, 0, 1), .78)
            if crowd:
                ao[np.concatenate([np.full(len(g["pos"]), "src" in g) for g in gs])] = .8
        elif mesh == "lash":
            ao = np.full(len(pos), .8)
        else:
            ao = shade(pos, nor, solid, 24 if crowd else 40)
            if mesh == "face" and p.get("lead"):  # skin that rests on the eyeball is not in a dark hole; its lashes and creases already shade it
                kinds = np.concatenate([np.full(len(g["pos"]), KIND[g["kind"]]) for g in gs])
                for e in "LR":
                    q = np.linalg.norm(pos - np.asarray(J["eye" + e]), axis=1)
                    ao = np.where(kinds == 0, np.maximum(ao, .72 * np.clip((.030 - q) / .006, 0, 1)), ao)
        if mesh == "face" and p.get("lead"):  # the neck under a collar: points are far apart there, so its shade is smoothed along the skin and never falls to black in spots
            s = parts["skin"]
            i = [k for k, g in enumerate(gs) if g is s][0]
            E_ = np.concatenate((s["tri"][:, [0, 1]], s["tri"][:, [1, 2]], s["tri"][:, [2, 0]])).astype(int)
            a = ao[at[i]:at[i + 1]].copy()
            _, one = np.unique(np.round(s["pos"] * 5e4).astype(int), axis=0, return_inverse=True)
            one = one.ravel()
            E_, m = one[E_], one.max() + 1
            n_ = np.bincount(one, minlength=m)
            b = np.bincount(one, a, m) / n_
            low = (lambda t: t * t * (3 - 2 * t))(np.clip((J["eyes"][2] - .105 - np.bincount(one, s["pos"][:, 2], m) / n_) / .03, 0, 1))
            for _ in range(14):
                d = np.bincount(E_[:, 0], minlength=m) + np.bincount(E_[:, 1], minlength=m)
                b = b * (1 - .6 * low) + .6 * low * (np.bincount(E_[:, 0], b[E_[:, 1]], m) + np.bincount(E_[:, 1], b[E_[:, 0]], m)) / np.maximum(d, 1)
            b = b * (1 - low) + (.50 + .50 * b) * low
            ao[at[i]:at[i + 1]] = b[one]
        if mesh == "body":  # a neck in an open collar is dimmer, not black, and its points are too far apart to draw a clean edge
            soft = np.concatenate([np.full(len(g["pos"]), g["kind"] == "skin2") for g in gs])
            at_throat = np.clip((pos[:, 2] - J["eyes"][2] + .36) / .08, 0, 1) if p.get("lead") else 0  # the throat is as dim as the head's own neck beside it
            ao = np.where(soft, .72 - .55 * at_throat + (.28 - .10 * at_throat) * ao, ao)
        if mesh == "face" and p.get("lead"):  # where closed lips touch, each shades the other: no lamp glints on that wet edge
            i = [k for k, g in enumerate(gs) if g is parts["skin"]][0]
            sp, sn, mid = parts["skin"]["pos"], parts["skin"]["n"], parts["teeth"]["pos"].mean(0)
            near = np.flatnonzero((np.abs(sp[:, 1]) < .036) & (np.abs(sp[:, 2] - mid[2]) < .016) & (sp[:, 0] > mid[0]))
            up, down = near[sn[near, 2] > .25], near[sn[near, 2] < -.25]
            for a, b in ((up, down), (down, up)):
                q = cKDTree(sp[b]).query(sp[a])[0]
                k = at[i] + a
                ao[k] = np.maximum(ao[k] * (1 - .72 * np.exp(-(q / .0022) ** 2)), np.minimum(ao[k], .30))  # shaded, never a black rim when the mouth opens
            tri, one = parts["skin"]["tri"].astype(int), np.unique(np.round(sp * 5e4).astype(int), axis=0, return_inverse=True)[1].ravel()
            E_, m, a = one[np.concatenate((tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]))], one.max() + 1, ao[at[i]:at[i + 1]]
            b, d = np.bincount(one, a, m) / np.bincount(one, minlength=m), np.maximum(np.bincount(E_[:, 0], minlength=m) + np.bincount(E_[:, 1], minlength=m), 1)
            lip = np.bincount(one[near], minlength=m) > 0
            for _ in range(4):  # one dark point among light ones would print as a nick in the lip
                mean = (np.bincount(E_[:, 0], b[E_[:, 1]], m) + np.bincount(E_[:, 1], b[E_[:, 0]], m)) / d
                b = np.where(lip, np.maximum(b * .5 + mean * .5, mean * .8), b)
            ao[at[i]:at[i + 1]] = b[one]
        if mesh == "face" and p.get("lead"):  # the inner wall of a nostril looks at the middle of the nose: no lamp finds it
            i = [k for k, g in enumerate(gs) if g is parts["skin"]][0]
            sp, sn, tip = parts["skin"]["pos"], parts["skin"]["n"], J["eyes"][2] - .043
            x0 = sp[(np.abs(sp[:, 2] - tip) < .006), 0].max()
            hide = (np.abs(sp[:, 2] - tip) < .016) & (np.abs(sp[:, 1]) < .022) & (np.abs(sp[:, 1]) > .004) & (sp[:, 0] > x0 - .034) & (sn[:, 1] * np.sign(sp[:, 1]) < -.25) & (sn[:, 0] < .75)
            ao[at[i] + np.flatnonzero(hide)] *= .25
        if mesh == "face" and "teeth" in parts:  # with the lips shut no ray gets out of a mouth, so its shade comes from how deep each point lies instead
            front = parts["teeth"]["pos"][:, 0].max()
            for i, g in enumerate(gs):
                if g["kind"] == "mouth":
                    deep = np.clip(front - g["pos"][:, 0], 0, None)
                    ao[at[i]:at[i + 1]] = (np.exp(-deep / .017) if g is parts["teeth"] else .75 * np.exp(-deep / .020)) * .9 + .06
        thin = np.zeros(len(pos))
        if mesh == "face":
            s = parts["skin"]
            i = [k for k, g in enumerate(gs) if g is s][0]
            t = thickness(s["pos"], s["n"], (s["pos"], s["tri"].astype(int)))
            for e in "LR":  # eyelids are thin too, but the wet ball behind them stops the light
                t *= np.clip((np.linalg.norm(s["pos"] - np.asarray(J["eye" + e]), axis=1) - .024) / .008, 0, 1)
            t *= np.clip((np.abs(s["pos"][:, 1]) - .010) / .004, 0, 1) * np.where((np.abs(s["pos"][:, 1]) < .045) & (s["pos"][:, 2] < J["eyes"][2] - .026), 0, 1)  # only ears glow: a lit nostril reads as a coal
            thin[at[i]:at[i + 1]] = t
        if p.get("slim") and mesh in ("body", "cape"):
            pos, nor = frame(pos, p["slim"], nor)
        W = np.concatenate([g["weight"] for g in gs])
        joints, weights = Bd.four(W)
        d = dict(pos=turn(pos).astype(np.float32), nor=turn(nor).astype(np.float32), uv=np.concatenate([g["uv"] for g in gs]).astype(np.float32),
                 mat=np.concatenate([np.full(len(g["pos"]), KIND[g["kind"]]) for g in gs]).astype(np.uint8), ao=np.round(ao * 255).astype(np.uint8), thin=np.round(thin * 127).astype(np.uint8),
                 index=np.concatenate([g["tri"] + a for g, a in zip(gs, at)]).astype(np.uint32), joints=joints, weights=weights)
        keys = []
        if not crowd and mesh in ("face", "lash", "wet"):
            m = []
            for key in U.ARKIT:
                mv = np.concatenate([moves[key][g["src"]] if "src" in g else np.zeros((len(g["pos"]), 3)) for g in gs]) / size * info["scale"]
                if mesh == "face" or np.linalg.norm(mv, axis=1).max() > 2e-4:
                    keys.append(key)
                    m.append(turn(mv))
            if m:
                d["morph"] = np.concatenate(m).astype(np.float32)
                if mesh == "face":
                    from tuck import tuck
                    tuck(d, keys, who)
        name = f"{who}_{mesh}"
        book[name] = {"verts": len(pos), "tris": len(d["index"]), "keys": keys, "parts": {}}
        with open(os.path.join(out, name + ".raw"), "wb") as f:
            for k, v in d.items():
                book[name]["parts"][k] = [f.tell(), v.dtype.name, int(v.size)]
                f.write(v.tobytes())
                f.write(b"\0" * (-f.tell() % 4))
        print("WEB", name, book[name]["verts"], book[name]["tris"], len(keys), flush=True)
    if p.get("slim"):
        for k in J:
            if k[:-1] in ("shoulder", "elbow", "wrist", "fingA", "fingB", "thumb") or k.startswith("cape"):
                J[k] = frame(np.asarray(J[k], float)[None], p["slim"])[0]
    rig = dict(height=p["h"], joints={k: [round(float(q), 4) for q in turn(np.asarray(v, float)[None])[0]] for k, v in J.items()})
    from PIL import Image
    s = .5 if crowd else 1.0
    for tag, draw in (() if "--no-sheets" in sys.argv else (("skin", lambda: U.sheet(p, co, s)), *(() if "--skin" in sys.argv else (("wear", lambda: Bd.sheet(p, min(s, 1.0))),)))):  # --skin: the skin sheet only, the clothes keep the one they have
        C, N = draw()
        for t, a in (("C", C), ("N", N)):
            Image.fromarray(np.round(np.clip(a, 0, 1) * 255).astype(np.uint8)).save(os.path.join(out, f"{who}_{tag}_{t}.png"))
    with open(os.path.join(out, who + ".json"), "w") as f:
        json.dump({"meshes": book, "rig": rig, "bones": Bd.BONES + p.get("_bones", [])}, f)


for who_ in [w for w in sys.argv[2:] if not w.startswith("--")]:
    os.makedirs(sys.argv[1], exist_ok=True)
    person(who_, sys.argv[1])
