"""Photographs kit pieces close up, in a plain studio, to judge the modelling and nothing else.

  python Tools/Blender/look.py -- OUT_DIR SM_Cab SM_Hydrant [--close x,y,z,dist] [--size 900] [--yaw 35]

Prints the triangle count of each piece. --close aims at one point of the piece, in metres.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import city  # noqa: E402
import kit  # noqa: E402


def studio(size, samples=24, threads=4):
    s = bpy.context.scene
    s.world = bpy.data.worlds.new("Studio")
    s.world.use_nodes = True
    n, l = s.world.node_tree.nodes, s.world.node_tree.links
    # A soft sky over a dark ground, so glass and chrome have something to reflect.
    g, m, r = n.new("ShaderNodeNewGeometry"), n.new("ShaderNodeSeparateXYZ"), n.new("ShaderNodeValToRGB")
    l.new(g.outputs["Incoming"], m.inputs[0])
    l.new(m.outputs[2], r.inputs[0])
    e = r.color_ramp.elements
    e[0].position, e[0].color, e[1].position, e[1].color = 0.0, (.62, .72, .86, 1), .06, (.05, .05, .055, 1)
    l.new(r.outputs[0], n["Background"].inputs[0])
    n["Background"].inputs[1].default_value = .7
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, -.18))
    bpy.context.object.data.materials.append(kit.material("MI_Concrete"))
    sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
    sun.data.energy, sun.data.angle, sun.rotation_euler = 3.2, .06, (.85, .1, .7)
    s.collection.objects.link(sun)
    cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
    s.collection.objects.link(cam)
    s.camera, cam.data.lens, cam.data.clip_end = cam, 60, 2000
    s.render.engine, s.cycles.samples, s.cycles.use_denoising, s.cycles.device = "CYCLES", samples, True, "CPU"
    s.render.threads_mode, s.render.threads = "FIXED", threads
    s.render.resolution_x, s.render.resolution_y = size, size * 9 // 16
    s.view_settings.view_transform, s.view_settings.look = "AgX", "AgX - Medium High Contrast"
    s.render.image_settings.file_format, s.render.image_settings.quality = "JPEG", 92
    return cam


def shoot(cam, obs, path, yaw=35, close=None, tilt=14):
    pts = [o.matrix_world @ Vector(c) for o in obs for c in o.bound_box]
    lo, hi = (Vector(f(p[i] for p in pts) for i in range(3)) for f in (min, max))
    aim, dist = (lo + hi) / 2, (hi - lo).length * 1.75
    if close:
        aim, dist = Vector(close[:3]), close[3]
    a, t = math.radians(yaw), math.radians(tilt)
    cam.location = aim + Vector((math.sin(a) * math.cos(t), -math.cos(a) * math.cos(t), math.sin(t))) * dist
    cam.rotation_euler = (aim - cam.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def face_shots(folder, who, body, face, eyes, says):
    """One close-up per expression, lit like the cutscenes: a warm key, a cool edge."""
    cam = studio(700, 40)
    bpy.context.scene.objects["Sun"].data.energy = .5
    kit.set_memory(1.0)
    bpy.context.scene.render.resolution_y = 700
    face.location = eyes
    for at, power, color, size in (((1.1, -.9, .5), 26, (1, .80, .58), .7), ((-.9, .9, .5), 30, (.50, .70, 1), .5), ((1.2, .9, 0), 5, (.8, .88, 1), 1.0)):
        l = bpy.data.objects.new("L", bpy.data.lights.new("L", "AREA"))
        l.data.energy, l.data.color, l.data.size = power, color, size
        l.location = eyes + Vector(at)
        l.rotation_euler = (eyes - l.location).to_track_quat('-Z', 'Y').to_euler()
        bpy.context.scene.collection.objects.link(l)
    cam.data.lens = 85
    for name, mix in says.items():
        for k in face.data.shape_keys.key_blocks[1:]:
            k.value = mix.get(k.name, 0)
        shoot(cam, [face], os.path.join(folder, "SM_%s_%s.jpg" % (who, name)), 68, (eyes.x - .04, 0, eyes.z - .03, .88), 2)


def main():
    args = sys.argv[sys.argv.index("--") + 1:]

    def opt(name, default):
        return args[args.index(name) + 1] if name in args else default
    out, close = args[0], opt("--close", None)
    city.reset()
    cam = studio(int(opt("--size", 900)))
    kit.set_memory(1.0)
    small = None
    for name in [a for a in args[1:] if a.startswith("SM_")]:
        if name in city.PAIRS | city.FILLS:
            obs = list((city.PAIRS | city.FILLS)[name]())
        elif name in city.BUILDERS:
            obs = [city.BUILDERS[name]()]
        else:
            small = small or city.small_props()
            obs = [small.pop(name).finish()]
        bpy.context.view_layer.update()
        deps, tris = bpy.context.evaluated_depsgraph_get(), 0
        for o in obs:
            me = o.evaluated_get(deps).to_mesh()
            me.calc_loop_triangles()
            tris += len(me.loop_triangles)
        shoot(cam, obs, os.path.join(out, name + opt("--tag", "") + ".jpg"), float(opt("--yaw", 35)), [float(v) for v in close.split(",")] if close else None, float(opt("--tilt", 14)))
        print("LOOK %s %d triangles" % (name, tris), flush=True)
        for o in obs:
            bpy.data.objects.remove(o)


if __name__ == "__main__":
    main()
