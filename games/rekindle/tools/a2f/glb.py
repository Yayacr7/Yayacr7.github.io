"""Writes faces as glTF: one animation a line, on a `face` and a `tongue` with named morph targets, a `jaw` and two eyes.

The meshes are single specks: the file carries movement, not a model. Any glTF reader can put it on a face with the same names.
"""
import json
import struct

import numpy as np
from scipy.spatial.transform import Rotation


def write(path, lines, shapes, tongue, fps):
    blob, views, access = [], [], []
    size = 0

    def add(a, kind, **more):
        nonlocal size
        b = a.tobytes()
        b += b"\0" * (-len(b) % 4)
        views.append(dict(buffer=0, byteOffset=size, byteLength=len(b)))
        types = {"float32": 5126, "uint8": 5121, "int16": 5122}
        access.append(dict(bufferView=len(views) - 1, componentType=types[a.dtype.name], count=a.size // dict(SCALAR=1, VEC3=3, VEC4=4)[kind], type=kind, **more))
        blob.append(b); size += len(b)
        return len(access) - 1

    speck = add(np.zeros((3, 3), np.float32), "VEC3", min=[0, 0, 0], max=[0, 0, 0])

    def mesh(name, names):
        return dict(name=name, primitives=[dict(attributes=dict(POSITION=speck), targets=[dict(POSITION=speck)] * len(names))],
                    weights=[0] * len(names), extras=dict(targetNames=names))

    def small(q):
        return np.round(np.clip(q, -1, 1) * 32767).astype("<i2")

    times, anims = {}, []
    for key, about, f in lines:
        n = len(f["face"])
        if n not in times:
            t = (np.arange(n) / fps).astype("<f4")
            times[n] = add(t, "SCALAR", min=[0], max=[float(t[-1])])
        sam, cha = [], []

        def track(node, what, acc):
            sam.append(dict(input=times[n], output=acc, interpolation="LINEAR"))
            cha.append(dict(sampler=len(sam) - 1, target=dict(node=node, path=what)))

        def byte(w):
            return add(np.round(np.clip(w, 0, 1) * 255).astype(np.uint8).reshape(-1), "SCALAR", normalized=True)

        track(0, "weights", byte(f["face"]))
        track(1, "weights", byte(f["tongue"]))
        track(2, "rotation", add(small(f["jawTurn"]), "VEC4", normalized=True))
        track(2, "translation", add(f["jawMove"].astype("<f4"), "VEC3"))
        for node, k in ((3, 2), (4, 0)):  # the SDK gives the right eye first; x tips the eye, y turns it
            q = Rotation.from_euler("yx", f["eyes"][:, [k + 1, k]], degrees=True).as_quat()
            track(node, "rotation", add(small(q), "VEC4", normalized=True))
        anims.append(dict(name=key, samplers=sam, channels=cha, extras=about))
    doc = dict(asset=dict(version="2.0", generator="Rekindle tools/a2f",
                          copyright="Movement made with NVIDIA Audio2Face-3D v3.0. Licensed by NVIDIA Corporation under the NVIDIA Open Model License"),
               scene=0, scenes=[dict(nodes=[0, 1, 2, 3, 4])],
               nodes=[dict(name="face", mesh=0), dict(name="tongue", mesh=1), dict(name="jaw"), dict(name="eyeL"), dict(name="eyeR")],
               meshes=[mesh("face", shapes), mesh("tongue", tongue)], animations=anims, accessors=access, bufferViews=views, buffers=[dict(byteLength=size)])
    js = json.dumps(doc, separators=(",", ":")).encode()
    js += b" " * (-len(js) % 4)
    data = b"".join(blob)
    with open(path, "wb") as o:
        o.write(struct.pack("<4sII", b"glTF", 2, 28 + len(js) + len(data)) + struct.pack("<I4s", len(js), b"JSON") + js + struct.pack("<I4s", len(data), b"BIN\0") + data)
    return 28 + len(js) + len(data)
