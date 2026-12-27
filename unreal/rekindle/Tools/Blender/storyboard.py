"""Draws the cutscenes before Unreal does: one still for every shot, with the same people, rooms and cameras.

  python Tools/Blender/storyboard.py -- OUT_DIR [S0 S1 ...] [--shots 1,3] [--size 960] [--samples 40]

  python Tools/Blender/storyboard.py -- x --sight     only checks that nothing stands between a camera and a face

Needs Blender's Python (pip install bpy). The motion art and subtitles are added by Tools/Story/animatic.py.
These are previews. They are lit and shaded by Blender on a processor, not by Lumen on a graphics card.
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, "..", "Story")]
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402
import city  # noqa: E402
import compile_story as cs  # noqa: E402
import kit  # noqa: E402
import people  # noqa: E402
import world as W  # noqa: E402

MOODS = {"kind": "warm", "easy": "warm", "amused": "warm", "warm": "warm", "dry": "calm", "pleased": "warm", "small smile": "warm", "first real smile": "warm", "cold": "hard", "furious": "shout",
         "shaking": "hurt", "breaking": "hurt", "ashamed": "hurt", "barely": "hurt", "hurting": "hurt", "wrecked": "hurt", "undone": "hurt", "scared": "hurt", "breathing": "warm", "gently": "warm",
         "grim": "hard", "dangerous": "hard", "still": "hard", "level": "hard", "cold again": "hard", "urgent": "hurt", "thin": "hurt", "out of breath": "hurt", "stunned": "hurt"}


def light(kind, name, loc, power, col, size=.5, aim=None, angle=None):
    d = bpy.data.lights.new(name, kind)
    d.energy, d.color = power, col
    if kind in ("AREA",):
        d.size = size
    elif kind != "SUN":
        d.shadow_soft_size = size
    if angle:
        d.spot_size, d.spot_blend = math.radians(angle), .25
    o = bpy.data.objects.new(name, d)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    if aim:
        o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def place_kit(kinds):
    """The whole block, each mesh once, linked wherever it stands."""
    items = city.layout() + [[m, x, y, 0, 0 if d > 0 else 180] for m, x, y, d in city.traffic()]
    for m, x, y, z, yaw in items:
        o = bpy.data.objects.new(m, kinds[m].data)
        bpy.context.scene.collection.objects.link(o)
        o.location, o.rotation_euler = (x, y, z), (0, 0, math.radians(yaw))
        for mod in kinds[m].modifiers:
            if mod.type == "BEVEL":
                q = o.modifiers.new("Bevel", "BEVEL")
                q.width, q.segments, q.limit_method = mod.width, mod.segments, mod.limit_method
    for o in kinds.values():
        bpy.data.objects.remove(o)


def when(sh):
    """The moment that says most: the middle of the first line in the shot, or two thirds in."""
    return sh["start"] + (sh["end"] - sh["start"]) * .62


def state(sc, scenes, t):
    """What the city remembers at this moment: (everything, spheres, power on)."""
    if sc["id"] == "S8" or sc["sky"] == "dusk":
        return 1.0, [], True
    dark = next((e["t"] for e in sc["events"] if e["type"] == "blackout"), None)
    if dark is not None and t < dark:
        return 1.0, [], True
    balls = []
    for s in scenes:
        for e in s["events"]:
            if e["type"] == "surge" and (s is sc and e["t"] < t or scenes.index(s) < scenes.index(sc)):
                p = cs.person_at(s, CHARS, "MICAH", e["t"])[0]
                balls.append((p[0], p[1], p[2] + 1, 15.0 if s is not sc else min(15.0, 18 * (t - e["t"]))))
    if sc["id"] in ("S4", "S5", "S6", "S7"):
        balls += [(-12, 6, 1, 14), (22, 8, 1, 13)]
    return 0.0, balls, False


def rig(sc, t, cam, aim, face, colour, everything, spheres):
    for o in [o for o in bpy.context.scene.objects if o.type == "LIGHT"]:
        bpy.data.objects.remove(o)
    w = bpy.context.scene.world.node_tree.nodes["Background"].inputs
    if sc["sky"] == "dusk":
        w[0].default_value, w[1].default_value = (.62, .44, .46, 1), .9
        light("SUN", "Sun", (0, 0, 60), 2.2, (1, .50, .25), aim=(60, 8, 52))
        light("SPOT", "Beam", (-27.0, -6.0, 19.0), 11000, (1, .55, .24), .15, (-32.4, 16.3, 8.4), 26)
        light("AREA", "Bounce", (-32.5, 18.6, W.MICAH_Z + 2.9), 60, (1, .70, .48), 3.5, (-32.5, 18.6, W.MICAH_Z))
        light("AREA", "Bounce", (-32.5, 18.8, W.MICAH_Z + 1.2), 18, (.72, .74, 1), 2.0, (-32.5, 15.8, W.MICAH_Z + .8))
    elif sc["id"] == "S8":
        w[0].default_value, w[1].default_value = (.50, .52, .66, 1), .55
        light("SUN", "Sun", (0, 0, 60), 3.6, (1, .70, .44), aim=(-60, 8, 50))
    else:
        roof = sc["set"] == "a_roof"  # out in the open: more sky, more moon
        w[0].default_value, w[1].default_value = (.055, .085, .16, 1), 1.3 if roof else .55
        light("SUN", "Moon", (0, 0, 60), .60 if roof else .16, (.55, .70, 1), aim=(-22, 38, 0))
    for x, y, z, lm, r, g, b, rad, _ in city.lights(city.layout()):
        if math.dist((x, y, z), aim) < 26:
            k = kit.memory_at((x, y, z), everything, spheres)
            if k > .02 and not (sc["sky"] == "dusk" and 6 < z < 11):
                light("POINT", "L", (x, y, z), lm * k / 24, (r, g, b), .12)
    if face:
        to = Vector((cam[0] - face[0], cam[1] - face[1], 0)).normalized()
        side = Vector((0, 0, 1)).cross(to)
        warm = kit.memory_at(face, everything, spheres)
        f = Vector(face)
        light("AREA", "Key", f + to * 1.1 + side * 1.2 + Vector((0, 0, .65)), 5 + 7 * warm, [a + (b - a) * warm for a, b in zip((.55, .70, 1), (1, .80, .60))], .8, face)
        light("AREA", "Rim", f - to * .95 - side * .85 + Vector((0, 0, .45)), 11, (1, .55, .25) if sc["sky"] == "dusk" else colour, .3, face)


CHARS = None


def sight(scenes):
    """Fires rays from every camera at the face it films. Prints the shots where a thing is in the way."""
    deps, bad = bpy.context.evaluated_depsgraph_get(), 0
    for sc in scenes:
        for n, sh in enumerate(sc["shots"], 1):
            if "path" in sh:
                continue
            for w in sh["who"][-1:] if sh["size"] not in ("TWO", "WIDE") else sh["who"]:
                hits = {}
                for k in (.05, .5, .95):
                    t = sh["start"] + (sh["end"] - sh["start"]) * k
                    cam, eye = Vector(cs.camera_at(sh, t)[0]), Vector(cs.person_at(sc, CHARS, w, t)[1])
                    side = (eye - cam).cross(Vector((0, 0, 1))).normalized() * .06
                    for p in (eye, eye + side, eye - side, eye - Vector((0, 0, .08))):
                        d = p - cam
                        hit, at, _, _, ob, _ = bpy.context.scene.ray_cast(deps, cam, d.normalized(), distance=d.length - .15)
                        if hit and "Glass" not in ob.name:
                            name = "%s near %.1f %.1f %.1f" % (ob.name, *at)
                            hits[name] = hits.get(name, 0) + 1
                if sum(hits.values()) > 2:
                    bad += 1
                    print("BLOCKED %s shot %d %s %s: %s of 12 rays" % (sc["id"], n, sh["size"], w, hits))
    print("%d shots with something in the way" % bad)


def main():
    global CHARS
    args = sys.argv[sys.argv.index("--") + 1:]

    def opt(name, default):
        return args[args.index(name) + 1] if name in args else default
    out, size, samples = args[0], int(opt("--size", 960)), int(opt("--samples", 40))
    only = {int(v) for v in opt("--shots", "").split(",") if v}
    CHARS, scenes, _ = cs.load()
    ids = [a for a in args[1:] if a in [s["id"] for s in scenes]] or [s["id"] for s in scenes]
    os.makedirs(out, exist_ok=True)
    city.reset()
    sc_ = bpy.context.scene
    sc_.world = bpy.data.worlds.new("W")
    sc_.world.use_nodes = True
    place_kit(city.everything())
    if "--sight" in args:
        bpy.context.view_layer.update()
        return sight(scenes)
    r = sc_.render
    r.engine, sc_.cycles.device, sc_.cycles.samples, sc_.cycles.use_denoising = "CYCLES", "CPU", samples, True
    sc_.cycles.max_bounces, sc_.cycles.use_adaptive_sampling, r.use_persistent_data = 5, True, False
    r.resolution_x, r.resolution_y = size, size * 9 // 16
    r.threads_mode, r.threads = "FIXED", int(opt("--threads", 2))
    sc_.view_settings.view_transform, sc_.view_settings.look = "AgX", "AgX - Medium High Contrast"
    r.image_settings.file_format, r.image_settings.quality = "JPEG", 92
    data = bpy.data.cameras.new("Cam")
    camera = bpy.data.objects.new("Cam", data)
    sc_.collection.objects.link(camera)
    sc_.camera, data.sensor_width, data.clip_end, data.clip_start = camera, cs.SENSOR_W, 12000, .02
    data.dof.use_dof = True
    for sid in ids:
        sc = next(s for s in scenes if s["id"] == sid)
        made = {}
        for n, sh in enumerate(sc["shots"], 1):
            times = [when(sh)]
            if sh.get("path") == "life":
                times = [sh["start"] + (sh["end"] - sh["start"]) * k for k in (.04, .20, .36, .50, .64, .78, .94)]
            for q, t in enumerate(times):
                if only and n not in only:
                    continue
                cam, aim = cs.camera_at(sh, t)
                everything, spheres, power = state(sc, scenes, t)
                kit.set_memory(everything, spheres)
                share = bpy.data.materials.get("MI_Skyline")
                if share:
                    share.node_tree.nodes["Share"].outputs[0].default_value = 1.0 if power else min(.7, .02 + .09 * len(spheres))
                for o in made.values():
                    o.hide_render = True
                face = None
                for w in sc["cast"]:
                    if sh["size"] == "POV":
                        break
                    pos, eye, yaw = cs.person_at(sc, CHARS, w, t)
                    pose = [p["pose"] for p in sc["poses"] if p["who"] == w and p["t"] <= t][-1]
                    line = next((l for l in sc["lines"] if l["who"] == w and l["start"] <= t <= l["end"]), None)
                    felt = [l for l in sc["lines"] if l["who"] == w and l["start"] <= t]
                    mood = MOODS.get(felt[-1]["feel"], "calm") if felt else "calm"
                    if line:
                        mood = {"warm": "warm_talk", "hurt": "hurt_talk", "hard": "hard_talk", "shout": "shout"}.get(mood, "talk")
                    other = cs.partner(sc, w, t)
                    look = (0, 0)
                    if other:
                        e2 = cs.person_at(sc, CHARS, other, t)[1]
                        turn = (math.degrees(math.atan2(e2[1] - eye[1], e2[0] - eye[0])) - yaw + 180) % 360 - 180
                        look = (max(-50, min(50, turn)), max(-20, min(20, math.degrees(math.atan2(e2[2] - eye[2], math.hypot(e2[0] - eye[0], e2[1] - eye[1]))))))
                    key = (w, pose, "talk" if line else None, round(look[0] / 12), round(look[1] / 10), mood)
                    if key not in made:
                        made[key] = people.person(w, pose, None, tuple(math.radians(v) for v in look), mood)
                        for m in [k for k in made if k[0] == w and k != key][:-2]:
                            bpy.data.objects.remove(made.pop(m))
                    o = made[key]
                    o.hide_render, o.location, o.rotation_euler = False, pos, (0, 0, math.radians(yaw))
                    if w == sh.get("focus"):
                        face = eye
                colour = next((c for i, c in CHARS.items() if i == sh.get("focus")), {"color": "#7fd3ff"})["color"]
                rgb = [(int(colour[k:k + 2], 16) / 255) ** 2.2 for k in (1, 3, 5)]
                rig(sc, t, cam, aim, face, rgb, everything, spheres)
                camera.location = cam
                camera.rotation_euler = (Vector(aim) - Vector(cam)).to_track_quat('-Z', 'Y').to_euler()
                data.lens = sh["real_lens"]
                data.dof.focus_distance, data.dof.aperture_fstop = math.dist(cam, face or aim), sh["fstop"]
                sc_.view_settings.exposure = float(opt("--exposure", 1.0 if sc["sky"] == "dusk" else .6 if power else 2.2 if sc["set"] == "office" else 1.5))
                r.filepath = os.path.join(out, "%s_%02d%s.jpg" % (sid, n, "abcdefg"[q] if len(times) > 1 else ""))
                bpy.ops.render.render(write_still=True)
                print("SHOT", r.filepath, flush=True)
        for o in made.values():
            bpy.data.objects.remove(o)


if __name__ == "__main__":
    main()
