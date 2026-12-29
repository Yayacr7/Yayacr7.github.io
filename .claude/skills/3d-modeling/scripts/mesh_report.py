#!/usr/bin/env python3
"""Facts about a model file (.glb, .gltf, .blend), printed, never judged. Needs Blender's Python (bpy).

mesh_report.py FILE [--height METRES]
"""
import sys

import bpy

ARKIT = set("""browDownLeft browDownRight browInnerUp browOuterUpLeft browOuterUpRight cheekPuff cheekSquintLeft cheekSquintRight eyeBlinkLeft
eyeBlinkRight eyeLookDownLeft eyeLookDownRight eyeLookInLeft eyeLookInRight eyeLookOutLeft eyeLookOutRight eyeLookUpLeft eyeLookUpRight
eyeSquintLeft eyeSquintRight eyeWideLeft eyeWideRight jawForward jawLeft jawOpen jawRight mouthClose mouthDimpleLeft mouthDimpleRight
mouthFrownLeft mouthFrownRight mouthFunnel mouthLeft mouthLowerDownLeft mouthLowerDownRight mouthPressLeft mouthPressRight mouthPucker
mouthRight mouthRollLower mouthRollUpper mouthShrugLower mouthShrugUpper mouthSmileLeft mouthSmileRight mouthStretchLeft mouthStretchRight
mouthUpperUpLeft mouthUpperUpRight noseSneerLeft noseSneerRight tongueOut""".split())


def main():
    args = sys.argv[1:]
    want = float(args.pop(args.index("--height") + 1)) if "--height" in args else None
    f = args[0]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if f.endswith(".blend"):
        bpy.ops.wm.open_mainfile(filepath=f)
    else:
        bpy.ops.import_scene.gltf(filepath=f)
    lo, hi, total = [1e9] * 3, [-1e9] * 3, 0
    for o in [o for o in bpy.context.scene.objects if o.type == "MESH"]:
        m = o.data
        m.calc_loop_triangles()
        total += len(m.loop_triangles)
        for v in m.vertices:
            w = o.matrix_world @ v.co
            lo, hi = [min(a, b) for a, b in zip(lo, w)], [max(a, b) for a, b in zip(hi, w)]
        quads = sum(len(p.vertices) == 4 for p in m.polygons)
        big = sum(len(p.vertices) > 4 for p in m.polygons)
        edges = {}
        for p in m.polygons:
            for k in p.edge_keys:
                edges[k] = edges.get(k, 0) + 1
        groups = [sum(g.weight > 1e-4 for g in v.groups) for v in m.vertices] if o.vertex_groups else []
        keys = {k.name for k in m.shape_keys.key_blocks} if m.shape_keys else set()
        print(f"{o.name}: {len(m.vertices)} points, {len(m.loop_triangles)} triangles, quads {quads}, more than 4 sides {big}, "
              f"open edges {sum(n == 1 for n in edges.values())}, edges with 3+ faces {sum(n > 2 for n in edges.values())}, "
              f"UV sets {len(m.uv_layers)}" + (f", weights per point up to {max(groups)}, points with none {groups.count(0)}" if groups else "")
              + (f", shape keys {len(keys)}, ARKit {len(keys & ARKIT)} of 52" if keys else ""))
    size = [b - a for a, b in zip(lo, hi)]
    print("all together:", total, "triangles; size x y z in metres:", *[round(s, 3) for s in size])
    if want:
        print("height is", round(size[2], 3), "wanted", want, "difference", round((size[2] - want) * 100, 1), "cm")


main()
