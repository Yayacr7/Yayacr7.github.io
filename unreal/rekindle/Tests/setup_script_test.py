"""Dry run of Content/Python/rekindle_setup.py with a fake `unreal` module (no engine needed).

  python3 Tests/setup_script_test.py

Proves the script's own logic: it finishes, every file it reads exists, every Custom node pin is
used by its shader, axes are solved for any quarter turn. It does NOT prove Unreal's API names.
"""
import importlib.util, json, math, os, re, sys
from unittest.mock import MagicMock

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
checks = fails = 0


def check(ok, text):
    global checks, fails
    checks += 1
    if not ok:
        fails += 1
        print("FAIL", text)


data = json.load(open(os.path.join(ROOT, "Art", "layout.json")))
u = MagicMock()
u.Paths.convert_relative_path_to_full.return_value = ROOT
u.EditorAssetLibrary.does_asset_exist.return_value = False


class Rec:
    def __init__(self, *a, **k):
        self.p, self.a, self.k = {}, a, k

    def set_editor_property(self, k, v):
        self.p[k] = v

    def get_editor_property(self, k):
        return self.p.setdefault(k, MagicMock())


for n in ("CollectionVectorParameter", "CollectionScalarParameter", "CustomInput", "AssetImportTask"):
    setattr(u, n, type(n, (Rec,), {}))


class V:
    def __init__(self, x, y, z):
        self.x, self.y, self.z = x, y, z


class StaticMesh(Rec):
    turn = 0

    def __init__(self, name):
        super().__init__()
        self.name = name
        self.p["static_materials"] = []

    def set_material(self, *a):
        pass

    def get_bounding_box(self):
        lo, hi = data["axis_check"]
        c, n = {0: (1, 0), 90: (0, 1), 180: (-1, 0), -90: (0, -1)}[StaticMesh.turn]
        f = lambda x, y, z: ((c * x + n * y) * 100, (n * x - c * y) * 100, z * 100)
        a, b = f(*lo), f(*hi)
        box = MagicMock()
        box.min, box.max = V(*map(min, a, b)), V(*map(max, a, b))
        return box


class SkeletalMesh(Rec):
    turn = 90

    def __init__(self, name):
        super().__init__()
        self.name, self.p["materials"] = name, [Rec()]
        self.p["materials"][0].p["material_slot_name"] = "MI_Teeth"

    def get_bounds(self):  # centre of the test box (2, 3.5, 2), padded a bit as Unreal does
        c, n = {0: (1, 0), 90: (0, 1), 180: (-1, 0), -90: (0, -1)}[SkeletalMesh.turn]
        b = MagicMock()
        b.origin = V((c * 2 + n * 3.5) * 100 + 9, (n * 2 - c * 3.5) * 100 - 7, 200)
        return b

    def get_all_morph_target_names(self):
        return json.load(open(os.path.join(ROOT, "Art", "faces.json")))["keys"]


u.StaticMesh, u.SkeletalMesh, u.Vector = StaticMesh, SkeletalMesh, V
u.FrameNumber = lambda n: n
u.Rotator = lambda roll=0, pitch=0, yaw=0: (roll, pitch, yaw)
imported, spawned, nodes, wires, outs, made = {}, [], [], [], [], {}


def import_tasks(tasks):
    for t in tasks:
        check(os.path.getsize(t.p["filename"]) > 1000, t.p["filename"] + " exists")
        path = t.p["destination_path"] + "/" + t.p["destination_name"]
        short = path.split("/")[-1]
        imported[path] = StaticMesh(path) if short.startswith("SM_") else SkeletalMesh(path) if short.startswith("SK_") else Rec()
        if t.p.get("options") and short.startswith("SM_") and fix_works:
            StaticMesh.turn = 0


fix_works = True
u.EditorAssetLibrary.load_asset.side_effect = lambda p: imported.get(p) or (Rec() if p.startswith("/Engine/") else None)


class Channel:
    def __init__(self):
        self.keys, self.default = [], None

    def add_key(self, frame, value, sub, unit, how):
        check(isinstance(frame, int) and 0 <= sub < 1, "key time")
        self.keys.append(((frame + sub) / mod.FPS, value))

    def set_default(self, v):
        self.default = v


class Section:
    def __init__(self, kind):
        self.ch, self.range = [Channel() for _ in range(9 if "Transform" in kind else 1)], None

    def set_range_seconds(self, a, b):
        self.range = (a, b)

    def get_channels_by_type(self, t):
        return self.ch

    def set_camera_binding_id(self, b):
        self.camera = b


class Track:
    def __init__(self, kind):
        self.kind, self.sections = kind, []

    def add_section(self):
        self.sections.append(Section(self.kind))
        return self.sections[-1]

    def set_property_name_and_path(self, *a):
        self.path = a


class Owner:
    def __init__(self, what=None):
        self.what, self.tracks = what, []

    def add_track(self, kind):
        self.tracks.append(Track(str(kind)))
        return self.tracks[-1]


class Seq(Owner):
    def __init__(self):
        super().__init__()
        self.bound, self.marks = [], []

    def add_possessable(self, what):
        self.bound.append(Owner(what))
        return self.bound[-1]

    def get_binding_id(self, b):
        return b

    def add_marked_frame_range_to_sequence(self, a, b, unit, label):
        self.marks.append((a, label))

    def set_playback_end_seconds(self, t):
        self.end = t

    def set_display_rate(self, r):
        pass

    set_playback_start_seconds = set_display_rate


def create(name, folder, cls, factory):
    made[folder + "/" + name] = Seq() if cls is u.LevelSequence else MagicMock()
    if name.startswith("MPC"):
        made[folder + "/" + name].get_editor_property.return_value = []
    return made[folder + "/" + name]


u.AssetToolsHelpers.get_asset_tools.return_value.create_asset.side_effect = create
u.AssetToolsHelpers.get_asset_tools.return_value.import_asset_tasks.side_effect = import_tasks


class Actor(MagicMock):
    def set_editor_property(self, k, v):
        self.__dict__.setdefault("ep", {})[k] = v

    def set_folder_path(self, p):
        self.__dict__["folder"] = p


def spawn(cls, pos, rot):
    a = Actor()
    a.__dict__.update(cls=cls, pos=(pos.x, pos.y, pos.z), rot=rot)
    spawned.append(a)
    return a


subs = {}
u.get_editor_subsystem.side_effect = lambda c: subs.setdefault(id(c), MagicMock())
eas = u.get_editor_subsystem(u.EditorActorSubsystem)
eas.spawn_actor_from_class.side_effect = spawn
eas.get_all_level_actors.return_value = []


def node(material, cls, x, y):
    n = Rec()
    n.cls = cls
    n.get_name = lambda: str(cls)
    nodes.append(n)
    return n


u.MaterialEditingLibrary.create_material_expression.side_effect = node
u.MaterialEditingLibrary.connect_material_expressions.side_effect = lambda a, o, b, i: wires.append((a, o, b, i)) or True
u.MaterialEditingLibrary.connect_material_property.side_effect = lambda a, o, p: outs.append(p) or True
sys.modules["unreal"] = u
spec = importlib.util.spec_from_file_location("rekindle_setup", os.path.join(ROOT, "Content", "Python", "rekindle_setup.py"))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
StaticMesh.turn = 90  # the worst case: an importer that turns everything
mod.main()
check("DONE" in str(u.log.call_args_list[-1]), "script reached the end")
check(StaticMesh.turn == 0, "a turned import was turned back")
fix_works, StaticMesh.turn = False, 180
try:
    mod.straight_import(data)
    check(False, "an import that stays turned must stop the script")
except RuntimeError:
    check(True, "")

# Every Custom node: each pin is wired once and its shader really uses it.
customs = [n for n in nodes if n.cls is u.MaterialExpressionCustom]
check(len(customs) == 8, "8 custom nodes, got %d" % len(customs))
for n in customs:
    pins = [str(p.p["input_name"]) for p in n.p["inputs"]]
    code = re.sub(r"//.*", "", n.p["code"])
    for p in pins:
        check(sum(1 for w in wires if w[2] is n and w[3] == p) == 1, "pin %s wired once" % p)
        check(re.search(r"\b%s\b" % p, code), "pin %s used in shader" % p)
    # and the shader needs nothing that is not a pin
    for word in set(re.findall(r"\b((?:Mem|RoomMin|RoomMax|RoomWave)\d|[DSN][0LRUD]|Scene|Style|Freeze|Accent|LightSide|Pixel|WorldPos|Centre|Share)\b", code)):
        if word not in ("DX", "DY"):
            check(word in pins or re.search(r"\bfloat[234]? %s\b" % word, code), "%s used but not wired in %s" % (word, n.p["description"]))

# Every MPC name the C++ writes exists in the collection, and the reverse for names materials read.
names = set(mod.VECTORS) | set(mod.SCALARS)
written = set()
for f in ("World/WorldMemorySubsystem.cpp", "Story/StorySubsystem.cpp"):
    cpp = open(os.path.join(ROOT, "Source/Rekindle", f)).read()
    written |= set(re.findall(r'TEXT\("(Mem\d|Room(?:Min|Max|Wave)\d|Style(?:Strength|Freeze|Accent)|PreviewAll|Pulse\w*|EdgeSoftness|RestoredShare)"\)', cpp))
check(len(written) == 28, "C++ writes 28 parameters, got %d %s" % (len(written), sorted(written)))
check(written <= names, "C++ writes unknown parameters %s" % (written - names))
read_names = {n.p["parameter_name"] for n in nodes if n.cls is u.MaterialExpressionCollectionParameter}
check(read_names <= names, "materials read unknown parameters %s" % (read_names - names))
ini = open(os.path.join(ROOT, "Config/DefaultGame.ini")).read()
check(float(re.search(r"EdgeSoftness=([\d.]+)", ini)[1]) == mod.SCALARS["EdgeSoftness"], "softness default matches ini")

# The level
count = lambda cls: sum(a.cls is cls for a in spawned)
for cls, n in ((u.StaticMeshActor, len(data["meshes"])), (u.TrafficCar, len(data["traffic"])), (u.Civilian, len(data["crowd"])),
               (u.MemoryRoom, len(data["rooms"])), (u.HideSpot, len(data["hide_spots"])), (u.MemoryLight, len(data["lights"])), (u.StoryActor, 6)):
    check(count(cls) == n, "%s: %d of %d" % (cls, count(cls), n))
cpp = open(os.path.join(ROOT, "Source/Rekindle/Story/StorySubsystem.cpp")).read()
check("/Game/Cinematics/LS_" in cpp and "/Game/People/SM_" in cpp, "C++ looks where the script puts things")

# The cutscenes
story = json.load(open(os.path.join(ROOT, "Content", "Story", "story.json")))
sys.path.insert(0, os.path.join(ROOT, "Tools", "Story"))
for sc in story["scenes"]:
    q = made["/Game/Cinematics/LS_" + sc["id"]]
    check(q.end == sc["duration"], sc["id"] + " length")
    cuts = q.tracks[0].sections
    check(len(cuts) == len(sc["shots"]), sc["id"] + " one cut per shot")
    check(cuts[0].range[0] == 0 and all(a.range[1] == b.range[0] for a, b in zip(cuts, cuts[1:])) and abs(cuts[-1].range[1] - sc["duration"]) < .02,
          sc["id"] + " no black gaps between shots")
    for sh, cut in zip(sc["shots"], cuts):
        ch = cut.camera.tracks[0].sections[0].ch
        times = [t for t, _ in ch[0].keys]
        check(times == sorted(times) and abs(times[0] - sh["start"]) < 1e-3 and abs(times[-1] - sh["end"]) < 2e-3, "%s keys cover the shot" % sc["id"])
        check(all(abs(ch[k].keys[0][1] - sh["cam"][k]) < .01 and abs(ch[k].keys[-1][1] - sh["cam_end"][k]) < .01 for k in range(3)), "camera starts and ends right")
        yaw = [v for _, v in ch[5].keys]
        check(max([abs(a - b) for a, b in zip(yaw, yaw[1:])]) < 60, "camera never spins round")
        pitch, yaw = math.radians(ch[4].keys[-1][1]), math.radians(yaw[-1])
        d = [b - a for a, b in zip(sh["cam_end"], sh["aim_end"])]
        dot = (math.cos(pitch) * math.cos(yaw) * d[0] + math.cos(pitch) * math.sin(yaw) * d[1] + math.sin(pitch) * d[2]) / math.dist((0, 0, 0), d)
        check(dot > math.cos(math.radians(1.2)), "camera looks at its subject")
        check([c.default for c in ch[6:9]] == [1.0] * 3, "scale stays 1")
    cast = [b for b in q.bound if getattr(b.what, "cls", None) is u.StoryActor]
    check(len(cast) == len(sc["cast"]), sc["id"] + " everyone in the scene is on the timeline")
    for b, c in zip(cast, sc["cast"]):
        ch, last = b.tracks[0].sections[0].ch, ([m for m in sc["moves"] if m["who"] == c["who"]] or [c])[-1]
        times = [t for t, _ in ch[0].keys]
        check(times == sorted(times), "%s %s keys in order" % (sc["id"], c["who"]))
        check(all(abs(ch[k].keys[-1][1] - last["pos"][k]) < .01 for k in range(3)) and abs((ch[5].keys[-1][1] - last["yaw"] + 180) % 360 - 180) < .01,
              "%s %s ends on the mark" % (sc["id"], c["who"]))
    check(len(q.marks) == len(sc["lines"]) + len(sc["art"]) + len(sc["events"]) and len({m[0] for m in q.marks}) == len(q.marks), sc["id"] + " marks")

# A second run keeps an animator's work.
before = dict(made)
u.EditorAssetLibrary.does_asset_exist.side_effect = lambda p: p in before
old = Actor()
old.actor_has_tag.side_effect = lambda t: t == mod.TAG
eas.get_all_level_actors.return_value = [old]
n = len(spawned)
mod.build_cinematics(story, {}, 0)
check(len(spawned) == n and all(made[k] is before[k] for k in made), "existing sequences are kept")

# The acting faces: one head per person, a place for it on every body, turned back whatever the importer did.
faces = json.load(open(os.path.join(ROOT, "Art", "faces.json")))
for a in [a for a in spawned if a.cls is u.StoryActor]:
    who = a.ep["who"]
    need = {m["pose"] for s in story["scenes"] for m in s["cast"] + s["poses"] if m["who"] == who} | {"stand"}
    check(os.path.exists(os.path.join(ROOT, "Art", "FBX", "SK_%s_Face.fbx" % who)), who + " has a face")
    check(need - {"stand"} <= set(a.ep["face_at"]), "%s: a place for the head in %s, has %s" % (who, need, set(a.ep["face_at"])))
    for pose, at in a.ep["face_at"].items():
        check(os.path.exists(os.path.join(ROOT, "Art", "FBX", "SM_%s_%s_Body.fbx" % (who, pose))), who + " body " + pose)
        check(60 < at.z < 180 and abs(at.y) < 12, "%s %s head at %.0f cm" % (who, pose, at.z))
    check(a.ep["face_yaw"] == -90.0, "face turned back")
for SkeletalMesh.turn in (0, 90, 180, -90):
    check(mod.import_faces({}) == SkeletalMesh.turn, "face turn %d" % SkeletalMesh.turn)
# If the heads fail to import, the rest still finishes.
real, mod.import_faces = mod.import_faces, MagicMock(side_effect=RuntimeError("no heads"))
imported.clear()
u.log.reset_mock()
fix_works = True
u.EditorAssetLibrary.does_asset_exist.side_effect = None
eas.get_all_level_actors.return_value = []
mod.main()
check("DONE" in str(u.log.call_args_list[-1]) and "no heads" in str(u.log_warning.call_args_list[-1]), "still finishes without heads")
mod.import_faces = real
# Every shape the C++ moves exists in the faces, and every glass material is see-through.
cpp = open(os.path.join(ROOT, "Source/Rekindle/Story/StoryActor.cpp")).read()
used = set(re.findall(r'Set\(TEXT\("(\w+)"\)', cpp)) | {k + s for k in re.findall(r'Both\(TEXT\("(\w+)"\)', cpp) for s in ("Left", "Right")}
check(len(used) > 25 and used <= set(faces["keys"]), "C++ moves unknown shapes: %s" % (used - set(faces["keys"])))
check(set(mod.CLEAR) <= set(data["materials"]), "clear glass exists")

# Files on disk
for n in data["triangles"]:
    check(os.path.getsize(os.path.join(ROOT, "Art", "FBX", n + ".fbx")) > 1000, n + ".fbx exists")
check({m[0] for m in data["meshes"]} <= set(data["triangles"]), "layout only uses exported meshes")

# Axes: any quarter turn is read correctly.
src = data["axis_check"]
for turn, c, n in ((0, 1, 0), (90, 0, 1), (180, -1, 0), (-90, 0, -1)):
    f = lambda x, y, z: ((c * x + n * y) * 100, (n * x - c * y) * 100, z * 100)
    a, b = f(*src[0]), f(*src[1])
    check(mod.solve_axes([min(p) for p in zip(a, b)], [max(p) for p in zip(a, b)], *src) == (turn, 100), "axes %d" % turn)
    # Turning that result back by -turn has to give (x, -y, z).
    r, (x, y, _) = math.radians(-turn), f(3, 7, 2)
    got = x * math.cos(r) - y * math.sin(r), x * math.sin(r) + y * math.cos(r)
    check(abs(got[0] - 300) < 1e-6 and abs(got[1] + 700) < 1e-6, "turning back %d" % turn)
try:
    mod.solve_axes([0, 0, 0], [1, 1, 1], *src)
    check(False, "nonsense bounds must fail")
except RuntimeError:
    check(True, "")
print("%d checks, %d failed" % (checks, fails))
sys.exit(1 if fails else 0)
