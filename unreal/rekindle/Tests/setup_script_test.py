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


class StaticMesh(MagicMock):
    pass


u.StaticMesh = StaticMesh
u.Vector = V
mesh = StaticMesh()
mesh.get_bounding_box.return_value.min, mesh.get_bounding_box.return_value.max = V(100, -600, 0), V(300, -100, 400)
mesh.get_editor_property.side_effect = lambda k: [] if k == "static_materials" else MagicMock()
u.EditorAssetLibrary.load_asset.return_value = mesh
mpc = MagicMock()
mpc.get_editor_property.return_value = []
u.AssetToolsHelpers.get_asset_tools.return_value.create_asset.return_value = mpc
nodes, wires = [], []


def make(material, cls, x, y):
    n = Rec()
    n.cls = cls
    n.get_name = lambda: str(cls)
    nodes.append(n)
    return n


u.MaterialEditingLibrary.create_material_expression.side_effect = make
u.MaterialEditingLibrary.connect_material_expressions.side_effect = lambda a, o, b, i: wires.append((a, o, b, i)) or True
sys.modules["unreal"] = u
spec = importlib.util.spec_from_file_location("rekindle_setup", os.path.join(ROOT, "Content", "Python", "rekindle_setup.py"))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
mod.main()
check("DONE" in str(u.log.call_args_list[-1]), "script reached the end")

# Every Custom node: each pin is wired once and its shader really uses it.
customs = [n for n in nodes if n.cls is u.MaterialExpressionCustom]
check(len(customs) == 4, "4 custom nodes, got %d" % len(customs))
for n in customs:
    pins = [str(p.p["input_name"]) for p in n.p["inputs"]]
    code = re.sub(r"//.*", "", n.p["code"])
    for p in pins:
        check(sum(1 for w in wires if w[2] is n and w[3] == p) == 1, "pin %s wired once" % p)
        check(re.search(r"\b%s\b" % p, code), "pin %s used in shader" % p)

# Every MPC name the C++ writes exists in the collection, and the reverse for names materials read.
cpp = open(os.path.join(ROOT, "Source/Rekindle/World/WorldMemorySubsystem.cpp")).read()
names = set(mod.VECTORS) | set(mod.SCALARS)
written = set(re.findall(r'TEXT\("(Mem\d|Pulse\w*|EdgeSoftness|RestoredShare)"\)', cpp))
check(len(written) == 12, "C++ writes 12 parameters, got %s" % written)
check(written <= names, "C++ writes unknown parameters %s" % (written - names))
read_names = {n.p["parameter_name"] for n in nodes if n.cls is u.MaterialExpressionCollectionParameter}
check(read_names <= names, "materials read unknown parameters %s" % (read_names - names))
ini = open(os.path.join(ROOT, "Config/DefaultGame.ini")).read()
check(float(re.search(r"EdgeSoftness=([\d.]+)", ini)[1]) == mod.SCALARS["EdgeSoftness"], "softness default matches ini")

# Files on disk
for n in data["triangles"]:
    check(os.path.getsize(os.path.join(ROOT, "Art", "FBX", n + ".fbx")) > 1000, n + ".fbx exists")
check({m[0] for m in data["meshes"]} <= set(data["triangles"]), "layout only uses exported meshes")

# Axes: any quarter turn is solved, and a turned mesh lands exactly where Blender had it.
src = data["axis_check"]
for c, n in ((1, 0), (0, 1), (-1, 0), (0, -1)):
    f = lambda x, y, z: ((c * x + n * y) * 100, (n * x - c * y) * 100, z * 100)
    a, b = f(*src[0]), f(*src[1])
    place, s = mod.solve_axes([min(p) for p in zip(a, b)], [max(p) for p in zip(a, b)], *src)
    check(abs(s - 100) < 1e-6 and all(abs(p - q) < 1e-6 for p, q in zip(place(3, 7, 2), f(3, 7, 2))), "axes %d %d" % (c, n))
    for yaw in (0, 90, 180, -90, 33):
        r, q = math.radians(yaw), math.radians(-yaw)
        px, py = 2.0, 5.0
        want = place(10 + px * math.cos(r) - py * math.sin(r), -4 + px * math.sin(r) + py * math.cos(r), 0)
        mx, my, _ = place(px, py, 0)
        ox, oy, _ = place(10, -4, 0)
        got = (ox + mx * math.cos(q) - my * math.sin(q), oy + mx * math.sin(q) + my * math.cos(q))
        check(abs(got[0] - want[0]) < 1e-6 and abs(got[1] - want[1]) < 1e-6, "yaw %s" % yaw)
try:
    mod.solve_axes([0, 0, 0], [1, 1, 1], *src)
    check(False, "nonsense bounds must fail")
except RuntimeError:
    check(True, "")
print("%d checks, %d failed" % (checks, fails))
sys.exit(1 if fails else 0)
