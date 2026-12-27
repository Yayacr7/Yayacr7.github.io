"""Writes the city and the people as plain arrays for the browser game (games/rekindle/tools/pack.mjs reads them).

  python Tools/Blender/web_export.py OUT_DIR [city] [people]

Axes are turned for three.js here: x stays, up is y, and the avenue's north side (+y in Blender) is -z.
"""
import json
import math
import os
import sys

import bpy
import numpy as np

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import city  # noqa: E402
import kit  # noqa: E402
import people as P  # noqa: E402
from city import W  # noqa: E402

NAMES = list(kit.MATERIALS) + ["MI_Skyline"]
LAYERS = sorted({m[5] for m in kit.MATERIALS.values() if m[5] and m[5] != "Paper"})


def turn(v):
    return np.stack((v[:, 0], v[:, 2], -v[:, 1]), 1)


def arrays(ob, uv_name=None):
    """Corner data welded into vertices: position, normal, uv in texture tiles, material number."""
    me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    me.calc_loop_triangles()
    n, t = len(me.loops), len(me.loop_triangles)
    vi, tl, tm = np.empty(n, np.int32), np.empty(t * 3, np.int32), np.empty(t, np.int32)
    me.loops.foreach_get("vertex_index", vi)
    me.loop_triangles.foreach_get("loops", tl)
    me.loop_triangles.foreach_get("material_index", tm)
    co, no, uv = np.empty(len(me.vertices) * 3), np.empty(n * 3), np.zeros(n * 2)
    me.vertices.foreach_get("co", co)
    me.corner_normals.foreach_get("vector", no)
    layer = me.uv_layers[uv_name] if uv_name else (me.uv_layers[0] if me.uv_layers else None)
    if layer:
        layer.data.foreach_get("uv", uv)
    co, no, uv = turn(co.reshape(-1, 3)), turn(no.reshape(-1, 3)), uv.reshape(-1, 2)
    ids = np.array([NAMES.index(m.name.split(".")[0]) for m in me.materials] or [0])
    mat = np.repeat(ids[np.clip(tm, 0, len(ids) - 1)], 3)
    metres = np.array([kit.MATERIALS[k][6] if k in kit.MATERIALS else 1 for k in NAMES])
    v = vi[tl]
    rows = np.column_stack((v, np.round(no[tl] * 100), np.round(uv[tl] / (1 if uv_name else metres[mat][:, None]) * 1024), mat)).astype(np.int32)
    _, first, index = np.unique(rows, axis=0, return_index=True, return_inverse=True)
    c = tl[first]
    return dict(pos=co[vi[c]].astype(np.float32), nor=no[c].astype(np.float32), uv=(rows[first, 4:6] / 1024).astype(np.float32),
                mat=mat[first].astype(np.uint8), index=index.ravel().astype(np.uint32), src=vi[c])


def write(folder, name, data, book):
    book[name] = {"verts": len(data["pos"]), "tris": len(data["index"]) // 3, "parts": {}}
    with open(os.path.join(folder, name + ".raw"), "wb") as f:
        for k, v in data.items():
            book[name]["parts"][k] = [f.tell(), v.dtype.name, int(v.size)]
            f.write(v.tobytes())
            f.write(b"\0" * (-f.tell() % 4))
    print("WEB", name, book[name]["verts"], book[name]["tris"], flush=True)


BONES = ["hips", "spine", "chest", "neck", "head"] + [b + s for s in "LR" for b in ("upper", "fore", "hand", "thigh", "shin", "foot")] + ["tailBL", "tailBR", "tailFL", "tailFR"]


def skin(p, J, d, coat):
    """Four bones for each vertex, by distance to the bones. The bind pose holds the arms away from the body for this."""
    h, w = p["h"], p["wide"]
    seg = {"hips": (J["hip"], J["hip"].lerp(J["chest"], .25), .085), "spine": (J["hip"].lerp(J["chest"], .35), J["chest"], .085), "chest": (J["chest"], J["neck"], .085),
           "neck": (J["neck"], J["head"], .035)}
    for s in "LR":
        fw = (J["wrist" + s] - J["elbow" + s]).normalized()
        seg |= {"upper" + s: (J["shoulder" + s], J["elbow" + s], .034), "fore" + s: (J["elbow" + s], J["wrist" + s], .028), "hand" + s: (J["wrist" + s] + fw * .01, J["wrist" + s] + fw * .15, .03),
                "thigh" + s: (J["hip" + s], J["knee" + s], .055), "shin" + s: (J["knee" + s], J["foot" + s], .04)}
        f = J["foot" + s].copy()
        g = f.copy()
        g.x += .10 * h
        f.z -= .02 * h
        g.z -= .03 * h
        seg["foot" + s] = (f, g, .03)
    v = np.stack((d["pos"][:, 0], -d["pos"][:, 2], d["pos"][:, 1]), 1)
    D = np.full((len(v), len(BONES)), 9.0)
    for k, (a, b, r) in seg.items():
        a, ab = np.array(a), np.array(b) - np.array(a)
        t = np.clip(((v - a) @ ab) / (ab @ ab), 0, 1)
        D[:, BONES.index(k)] = np.linalg.norm(v - a - t[:, None] * ab, axis=1) - r * h
    W_ = np.exp(-(D - D.min(1, keepdims=True)) / .022)
    hip, hem = J["hip"].z, p["coat_len"] * h if p["coat"] else 0
    if p["coat"]:  # the skirt of the coat hangs from four bones of its own
        k = np.clip((hip + .01 * h - v[:, 2]) / (.05 * h), 0, 1) * coat * (np.abs(v[:, 1]) < .28 * h)
        W_ *= (1 - k * .82)[:, None]
        fx, fy = 1 / (1 + np.exp(-(v[:, 0] - hip * 0) / .035)), 1 / (1 + np.exp(-v[:, 1] / .03))
        tot = W_.sum(1) / np.maximum(1 - k * .82, .01) * k * .82
        for name, q in (("tailBL", (1 - fx) * fy), ("tailBR", (1 - fx) * (1 - fy)), ("tailFL", fx * fy), ("tailFR", fx * (1 - fy))):
            W_[:, BONES.index(name)] = tot * q
    top = np.argsort(-W_, 1)[:, :4]
    ww = np.take_along_axis(W_, top, 1)
    ww = np.round(ww / ww.sum(1, keepdims=True) * 255).astype(int)
    ww[:, 0] += 255 - ww.sum(1)
    d["joints"], d["weights"] = top.astype(np.uint8), ww.astype(np.uint8)
    j = {k: [round(q, 4) for q in (x.x, x.z, -x.y)] for k, x in J.items() if hasattr(x, "z")}
    return {"joints": j, "height": h, "wide": w, "hem": hem}


def main():
    out, jobs = sys.argv[1], sys.argv[2:] or ["city", "people"]
    os.makedirs(out, exist_ok=True)
    if "city" in jobs:
        book = {}
        city.reset()
        for name, ob in city.everything().items():
            if name != "SM_AxisCheck":
                bpy.context.view_layer.update()
                write(out, name, arrays(ob, "Tower" if "Skyline" in name else None), book)
            bpy.data.objects.remove(ob)
        with open(os.path.join(out, "city.json"), "w") as f:
            json.dump(book, f)
    if "people" in jobs:
        book, rigs = {}, {}
        P.GESTURES["bind"] = ((.02, .74, -.67, .35), (.02, .74, -.67, .35))
        for who in ("MICAH", "CRANE", "NADIA", "POSY", "THEO", "HAMID", "CIVILIAN1", "CIVILIAN2", "CIVILIAN3", "CIVILIAN4"):
            p, crowd = P.PEOPLE[who], who.startswith("CIV")
            bpy.ops.wm.read_factory_settings(use_empty=True)
            body, face, J = P.person(who, "stand", "bind", light=crowd, split=True)
            bpy.context.view_layer.update()
            d = arrays(body)
            rigs[who] = skin(p, J, d, np.isin(d["mat"], [NAMES.index(p["coat"])]).astype(float) if p["coat"] else np.zeros(len(d["pos"])))
            rigs[who]["eyes"] = [round(J["eyes"].x, 4), round(J["eyes"].z, 4), 0]
            write(out, who + "_body", {k: v for k, v in d.items() if k != "src"}, book)
            if not crowd:
                bpy.ops.wm.read_factory_settings(use_empty=True)
                _, face, _ = P.person(who, "stand", "bind", light=True, split=True)
                bpy.context.view_layer.update()
            keys = face.data.shape_keys
            rest = np.empty(len(face.data.vertices) * 3)
            face.data.vertices.foreach_get("co", rest)
            moves = []
            for k in keys.key_blocks[1:]:
                co = np.empty_like(rest)
                k.data.foreach_get("co", co)
                moves.append(turn((co - rest).reshape(-1, 3)))
            for k in keys.key_blocks:
                k.value = 0
            bpy.context.view_layer.update()
            d = arrays(face)
            if not crowd:
                d["morph"] = np.concatenate([m[d["src"]] for m in moves]).astype(np.float32)
            write(out, who + "_face", {k: v for k, v in d.items() if k != "src"}, book)
        with open(os.path.join(out, "people.json"), "w") as f:
            json.dump({"meshes": book, "rigs": rigs, "bones": BONES, "keys": P.KEYS}, f)
    with open(os.path.join(out, "world.json"), "w") as f:
        json.dump({"materials": [[k, *kit.MATERIALS[k]] for k in kit.MATERIALS], "layers": LAYERS, "rooms": W.ROOMS, "places": W.PLACES, "hide": W.HIDE_SPOTS, "layout": city.layout(),
                   "traffic": city.traffic(), "crowd": city.crowd(), "lights": city.lights(city.layout())}, f)


main()
