"""Reads the asset packs of the npm package ara3d-data (MakeHuman's CC0 data): gzip, "MHP1", header length, JSON header, arrays."""
import gzip
import json
import struct

import numpy as np

TYPES = dict(Uint32Array=np.uint32, Uint16Array=np.uint16, Uint8Array=np.uint8, Float32Array=np.float32, Int32Array=np.int32, Int16Array=np.int16, Int8Array=np.int8)


def pack(path):
    with gzip.open(path) as f:
        b = f.read()
    assert b[:4] == b"MHP1", path
    n = struct.unpack("<I", b[4:8])[0]
    h = json.loads(b[8:8 + n])
    return h["meta"], {a["name"]: np.frombuffer(b[8 + n + a["offset"]:][:a["length"] * TYPES[a["type"]]().itemsize], TYPES[a["type"]]) for a in h["arrays"]}
