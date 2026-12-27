"""Takes the framed photograph on Micah's desk: Micah, Nadia and Crane on a good day, years ago.

  python Tools/Blender/friends_photo.py && python Tools/Textures/make_paper.py
"""
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import kit  # noqa: E402
import look  # noqa: E402
import people  # noqa: E402

bpy.ops.wm.read_factory_settings(use_empty=True)
cam = look.studio(800, 48)
kit.set_memory(1.0)
s = bpy.context.scene
s.objects["Sun"].data.color, s.objects["Sun"].data.energy = (1, .74, .48), 5.0
for who, y, x, turn, mood, gaze in (("NADIA", 0, 0, 4, "warm_talk", -8), ("MICAH", .47, -.10, -14, "warm", -14), ("CRANE", -.49, -.12, 16, "warm", 10)):
    o = people.person(who, "stand", None, (math.radians(gaze), 0), mood)
    o.location, o.rotation_euler = (x, y, 0), (0, 0, math.radians(turn))
sea = bpy.data.objects.new("far", bpy.data.meshes.new("far"))                   # an out-of-focus evening behind them
s.collection.objects.link(sea)
b = kit.Build("lights")
for k in range(60):
    b.box(-14, -13.9, -9 + k * .3, -9 + k * .3 + .10, 1.0 + (k * 7 % 11) * .22, 1.1 + (k * 7 % 11) * .22, "MI_Bulb")
b.box(-15, -14.8, -12, 12, 0, 1.4, "MI_BrickDark")
b.finish()
eye = people.PEOPLE["NADIA"]["h"] * .90
cam.location = (2.15, .05, eye + .03)
cam.rotation_euler = (Vector((0, 0, eye - .06)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.lens, cam.data.dof.use_dof, cam.data.dof.focus_distance, cam.data.dof.aperture_fstop = 50, True, 2.0, 1.8
s.render.resolution_y = 716
s.render.filepath = os.path.join(kit.ART, "Source", "friends.jpg")
bpy.ops.render.render(write_still=True)
