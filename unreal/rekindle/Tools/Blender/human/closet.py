"""Copies the CC0 MakeHuman clothes we use out of the npm package ara3d-data into Art/Source/human (run once, by hand).

  python closet.py PACKAGE_ASSETS_DIR
"""
import json
import os
import sys

import numpy as np
from PIL import Image

import makehuman

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "Art", "Source", "human")
SUITS = ["male_casualsuit05", "male_elegantsuit01", "male_casualsuit01", "male_casualsuit03", "female_elegantsuit01", "female_casualsuit01", "male_casualsuit06", "toigo_male_double-breasted_suit", "male_worksuit01"]
SHOES = ["shoes01", "shoes02", "shoes04", "shoes06"]


def main(src):
    out, info = {}, {}
    for n in SUITS + SHOES:
        kind = "shoes" if n in SHOES else "outfit"
        m, a = makehuman.pack(f"{src}/proxies/{kind}_{n}.pack")
        for k in ("refs", "weights", "offsets", "faceVerts", "faceUVs", "uvs", "faceSizes", "deleteVerts"):
            if k in a:
                v = a[k]
                out[f"{n}|{k}"] = v.astype(np.float32) if v.dtype.kind == "f" else v.astype(np.uint16)
        info[n] = m["scale"]
        size = 512 if kind == "shoes" else 1024
        for tag in ("", "_normal"):
            f = f"{src}/textures/outfit_{n}{tag}.jpg"
            if os.path.exists(f):
                Image.open(f).convert("RGB").resize((size, size), Image.LANCZOS).save(f"{OUT}/T_{n}{tag}.jpg", quality=90)
    out["info"] = json.dumps(info)
    for s in ("male", "female"):
        Image.open(f"{src}/textures/skin_young_caucasian_{s}_bare.jpg").convert("RGB").resize((1024, 1024), Image.LANCZOS).save(f"{OUT}/T_skin_{s}.jpg", quality=90)
    np.savez_compressed(f"{OUT}/clothes.npz", **out)


main(sys.argv[1])
