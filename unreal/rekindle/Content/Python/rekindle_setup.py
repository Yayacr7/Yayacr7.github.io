"""Rekindle Phase 1 setup. Run once inside the Unreal Editor:

    Tools > Execute Python Script... > Content/Python/rekindle_setup.py

Makes MPC_WorldMemory, the materials, imports the Blender block and builds /Game/Maps/L_Block.
Safe to run again: it rebuilds what it made. Do not keep your own work in L_Block or in the
assets it creates; duplicate them first. Every step prints to the Output Log with [Rekindle].
"""
import json
import os

import unreal

ROOT = unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_dir())
MAT_DIR, MESH_DIR, MAP = "/Game/Materials", "/Game/Block", "/Game/Maps/L_Block"

tools = unreal.AssetToolsHelpers.get_asset_tools()
mel = unreal.MaterialEditingLibrary
eal = unreal.EditorAssetLibrary
MP = unreal.MaterialProperty


def log(text):
    unreal.log("[Rekindle] " + text)


def read(*parts):
    with open(os.path.join(ROOT, *parts), encoding="utf-8") as f:
        return f.read()


def asset(name, folder, cls, factory):
    path = folder + "/" + name
    found = eal.load_asset(path) if eal.does_asset_exist(path) else None
    made = found or tools.create_asset(name, folder, cls, factory)
    if not made:
        raise RuntimeError("Could not create " + path)
    return made


# ------------------------------------------------------------------ MPC_WorldMemory
VECTORS = ["Mem%d" % i for i in range(8)] + ["Pulse"]
SCALARS = {"PulseIntensity": 0.0, "PulseWidth": 180.0, "EdgeSoftness": 300.0, "EdgeNoise": 110.0,
           "RestoredShare": 0.0, "PreviewAll": 0.0}


def make_mpc():
    mpc = asset("MPC_WorldMemory", MAT_DIR, unreal.MaterialParameterCollection, unreal.MaterialParameterCollectionFactoryNew())
    have = {str(p.get_editor_property("parameter_name")) for p in
            list(mpc.get_editor_property("vector_parameters")) + list(mpc.get_editor_property("scalar_parameters"))}
    if have == set(VECTORS) | set(SCALARS):
        log("MPC_WorldMemory already right")  # keep it: replacing parameters breaks material links
        return mpc
    vec = []
    for name in VECTORS:
        p = unreal.CollectionVectorParameter()
        p.set_editor_property("parameter_name", name)
        p.set_editor_property("default_value", unreal.LinearColor(0, 0, 0, 0))
        vec.append(p)
    sca = []
    for name, value in SCALARS.items():
        p = unreal.CollectionScalarParameter()
        p.set_editor_property("parameter_name", name)
        p.set_editor_property("default_value", value)
        sca.append(p)
    mpc.set_editor_property("vector_parameters", vec)
    mpc.set_editor_property("scalar_parameters", sca)
    eal.save_loaded_asset(mpc)
    log("MPC_WorldMemory: %d vectors, %d scalars" % (len(vec), len(sca)))
    return mpc


# ------------------------------------------------------------------ material graph helper
class Graph:
    """Adds nodes to one material and fails loudly if any wire does not connect."""

    def __init__(self, material, mpc):
        self.m, self.mpc, self.row = material, mpc, 0

    def node(self, cls, **props):
        self.row += 1
        n = mel.create_material_expression(self.m, cls, -1600 + (self.row % 6) * 230, (self.row // 6) * 190)
        if not n:
            raise RuntimeError("Could not create node " + str(cls))
        for k, v in props.items():
            n.set_editor_property(k, v)
        return n

    def wire(self, src, dst, pin):
        src, out = src if isinstance(src, tuple) else (src, "")
        if not mel.connect_material_expressions(src, out, dst, pin):
            raise RuntimeError("Wire failed: %s[%s] -> %s[%s]" % (src.get_name(), out, dst.get_name(), pin))

    def out(self, src, prop):
        src, name = src if isinstance(src, tuple) else (src, "")
        if not mel.connect_material_property(src, name, prop):
            raise RuntimeError("Output failed: %s -> %s" % (src.get_name(), prop))

    def const(self, v):
        return self.node(unreal.MaterialExpressionConstant, r=float(v))

    def color(self, r, g, b):
        return self.node(unreal.MaterialExpressionConstant3Vector, constant=unreal.LinearColor(r, g, b, 1))

    def scalar(self, name, v):
        return self.node(unreal.MaterialExpressionScalarParameter, parameter_name=name, default_value=float(v))

    def vector(self, name, r, g, b):
        return self.node(unreal.MaterialExpressionVectorParameter, parameter_name=name, default_value=unreal.LinearColor(r, g, b, 1))

    def mpc_value(self, name):
        return self.node(unreal.MaterialExpressionCollectionParameter, collection=self.mpc, parameter_name=name)

    def op(self, cls, a, b, pins=("A", "B")):
        n = self.node(cls)
        self.wire(a, n, pins[0])
        self.wire(b, n, pins[1])
        return n

    def mul(self, a, b):
        return self.op(unreal.MaterialExpressionMultiply, a, b)

    def add(self, a, b):
        return self.op(unreal.MaterialExpressionAdd, a, b)

    def lerp(self, a, b, t):
        n = self.op(unreal.MaterialExpressionLinearInterpolate, a, b)
        self.wire(t, n, "Alpha")
        return n

    def saturate(self, a):
        n = self.node(unreal.MaterialExpressionSaturate)
        self.wire(a, n, "")
        return n

    def custom(self, title, code, inputs, float3=False):
        n = self.node(unreal.MaterialExpressionCustom)
        pins = []
        for name in inputs:
            p = unreal.CustomInput()
            p.set_editor_property("input_name", name)
            pins.append(p)
        n.set_editor_property("inputs", pins)
        kind = unreal.CustomMaterialOutputType
        n.set_editor_property("output_type", kind.CMOT_FLOAT3 if float3 else kind.CMOT_FLOAT1)
        n.set_editor_property("description", title)
        n.set_editor_property("code", code)
        for name, src in inputs.items():
            self.wire(src, n, name)
        return n

    def world_pos(self):
        """Unreal keeps world positions in a wide format that Custom nodes cannot do maths on."""
        w = self.node(unreal.MaterialExpressionWorldPosition)
        t = self.node(unreal.MaterialExpressionTruncateLWC)
        self.wire(w, t, "")
        return t

    def memory(self, pos):
        ins = {"WorldPos": pos}
        for i in range(8):
            v = self.mpc_value("Mem%d" % i)
            ins["Mem%d" % i] = v
        ins["Softness"] = self.mpc_value("EdgeSoftness")
        ins["EdgeNoise"] = self.mpc_value("EdgeNoise")
        mask = self.custom("World memory", read("Shaders", "WorldMemoryMask.hlsl"), ins)
        # PreviewAll = 1 in MPC_WorldMemory shows the restored block in the editor without playing.
        return self.op(unreal.MaterialExpressionMax, mask, self.mpc_value("PreviewAll"))


def fresh_material(name):
    m = asset(name, MAT_DIR, unreal.Material, unreal.MaterialFactoryNew())
    mel.delete_all_material_expressions(m)
    return m


def finish(m):
    mel.recompile_material(m)
    eal.save_loaded_asset(m)
    log(m.get_name() + " built")


# ------------------------------------------------------------------ M_MemorySurface
def make_surface(mpc):
    """Blackout: grey, rough, flat, unlit windows. Remembered: true colour, gloss, detail, light."""
    m = fresh_material("M_MemorySurface")
    m.set_editor_property("used_with_nanite", True)
    g = Graph(m, mpc)
    mask = g.memory(g.world_pos())

    uv = g.node(unreal.MaterialExpressionTextureCoordinate)
    uv = g.mul(uv, g.scalar("Tiling", 1.0))
    sampler = unreal.MaterialSamplerType
    base_tex = g.node(unreal.MaterialExpressionTextureSampleParameter2D, parameter_name="BaseColorTexture",
                      texture=eal.load_asset("/Engine/EngineResources/WhiteSquareTexture"), sampler_type=sampler.SAMPLERTYPE_COLOR)
    norm_tex = g.node(unreal.MaterialExpressionTextureSampleParameter2D, parameter_name="NormalTexture",
                      texture=eal.load_asset("/Engine/EngineMaterials/DefaultNormal"), sampler_type=sampler.SAMPLERTYPE_NORMAL)
    g.wire(uv, base_tex, "Coordinates")
    g.wire(uv, norm_tex, "Coordinates")

    colour = g.mul((base_tex, "RGB"), g.vector("BaseColor", .5, .5, .5))
    grey = g.node(unreal.MaterialExpressionDesaturation)
    g.wire(colour, grey, "")
    g.wire(g.const(1), grey, "Fraction")
    dark = g.mul(grey, g.color(.41, .45, .50))
    g.out(g.lerp(dark, colour, mask), MP.MP_BASE_COLOR)

    # Puddles: soft-edged patches from slow world-space noise. Only the road turns them on.
    noise = g.node(unreal.MaterialExpressionNoise, scale=0.0035, levels=4, output_min=0.0, output_max=1.0)
    patch = g.saturate(g.mul(g.add(noise, g.const(-.45)), g.const(6)))
    rough = g.scalar("Roughness", .7)
    wet = g.lerp(rough, g.const(.04), g.mul(patch, g.scalar("Puddles", 0)))
    dull = g.op(unreal.MaterialExpressionMax, rough, g.const(.85))
    g.out(g.lerp(dull, wet, mask), MP.MP_ROUGHNESS)
    g.out(g.scalar("Metallic", 0), MP.MP_METALLIC)

    g.out(g.lerp(g.color(0, 0, 1), (norm_tex, "RGB"), mask), MP.MP_NORMAL)
    glow = g.mul(g.vector("EmissiveColor", 0, 0, 0), g.scalar("EmissiveStrength", 0))
    g.out(g.mul(glow, mask), MP.MP_EMISSIVE_COLOR)
    finish(m)
    return m


# ------------------------------------------------------------------ M_PP_WorldMemory
def pick(enum, *names):
    """Unreal has renamed some choices between versions; use the first one this version has."""
    for n in names:
        if hasattr(enum, n):
            return getattr(enum, n)
    raise RuntimeError("%s has none of %s" % (enum, names))


def make_post(mpc):
    """Grades everything on screen, so bought or scanned assets take part without special materials."""
    m = fresh_material("M_PP_WorldMemory")
    m.set_editor_property("material_domain", unreal.MaterialDomain.MD_POST_PROCESS)
    # Before depth of field: colour and depth still line up, so the edge does not shimmer.
    m.set_editor_property("blendable_location", pick(unreal.BlendableLocation, "BL_SCENE_COLOR_BEFORE_DOF",
                          "BL_SCENE_COLOR_AFTER_DOF", "BL_BEFORE_TRANSLUCENCY", "BL_BEFORE_TONEMAPPING"))
    g = Graph(m, mpc)
    pos = g.world_pos()
    scene = g.node(unreal.MaterialExpressionSceneTexture,
                   scene_texture_id=pick(unreal.SceneTextureId, "PPI_POST_PROCESS_INPUT0"))
    ring = g.custom("Surge ring", read("Shaders", "WorldMemoryPulse.hlsl"),
                    {"WorldPos": pos, "Pulse": g.mpc_value("Pulse"), "Intensity": g.mpc_value("PulseIntensity"),
                     "Width": g.mpc_value("PulseWidth")})
    grade = g.custom("Blackout grade", read("Shaders", "WorldMemoryGrade.hlsl"),
                     {"Scene": (scene, "Color"), "M": g.memory(pos), "Ring": ring,
                      "RingColor": g.vector("RingColor", .45, .8, 1.0), "RingBrightness": g.scalar("RingBrightness", 6)}, float3=True)
    g.out(grade, MP.MP_EMISSIVE_COLOR)
    finish(m)
    return m


# ------------------------------------------------------------------ material instances
def make_instances(parent, data):
    out = {}
    for name, v in data["materials"].items():
        mi = asset(name, MAT_DIR, unreal.MaterialInstanceConstant, unreal.MaterialInstanceConstantFactoryNew())
        mel.set_material_instance_parent(mi, parent)
        mel.set_material_instance_vector_parameter_value(mi, "BaseColor", unreal.LinearColor(*v["color"], 1))
        mel.set_material_instance_vector_parameter_value(mi, "EmissiveColor", unreal.LinearColor(*v["emissive"], 1))
        for key, value in (("Roughness", v["roughness"]), ("Metallic", v["metallic"]),
                           ("EmissiveStrength", v["emissive_strength"]), ("Puddles", 1.0 if v["puddles"] else 0.0)):
            mel.set_material_instance_scalar_parameter_value(mi, key, float(value))
        mel.update_material_instance(mi)
        eal.save_loaded_asset(mi)
        out[name] = mi
    log("%d material instances" % len(out))
    return out


# ------------------------------------------------------------------ meshes
EXACT_COLLISION = ("SM_Street", "SM_StreetLamp")  # a simple hull would fill the kerbs and the lamp arm


def import_meshes(names, instances):
    tasks = []
    for name in names:
        t = unreal.AssetImportTask()
        for k, v in dict(filename=os.path.join(ROOT, "Art", "FBX", name + ".fbx"), destination_path=MESH_DIR,
                         destination_name=name, replace_existing=True, automated=True, save=True).items():
            t.set_editor_property(k, v)
        tasks.append(t)
    tools.import_asset_tasks(tasks)

    sms = unreal.get_editor_subsystem(unreal.StaticMeshEditorSubsystem)
    out = {}
    for name in names:
        mesh = eal.load_asset(MESH_DIR + "/" + name)
        if not isinstance(mesh, unreal.StaticMesh):
            raise RuntimeError("Import failed: %s/%s. Look above in the Output Log." % (MESH_DIR, name))
        for i, sm in enumerate(mesh.get_editor_property("static_materials")):
            slot = str(sm.get_editor_property("material_slot_name")).split(".")[0]
            if slot in instances:
                mesh.set_material(i, instances[slot])
            else:
                unreal.log_warning("[Rekindle] %s: no material called %s" % (name, slot))
        exact = name in EXACT_COLLISION
        nanite = mesh.get_editor_property("nanite_settings")
        nanite.set_editor_property("enabled", not exact)
        sms.set_nanite_settings(mesh, nanite, True)
        if exact:
            mesh.get_editor_property("body_setup").set_editor_property(
                "collision_trace_flag", unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
        eal.save_loaded_asset(mesh)
        out[name] = mesh
    log("%d meshes imported" % len(out))
    return out


def solve_axes(lo, hi, src_lo, src_hi):
    """Works out how the importer turned Blender axes into Unreal axes, from one lopsided box.

    Returns place(x, y, z) in Unreal units. Unreal is left-handed, so the map is always a
    mirror plus a quarter turn, which also means every yaw flips sign.
    """
    s = (hi[2] - lo[2]) / (src_hi[2] - src_lo[2])
    for c, n in ((1, 0), (0, 1), (-1, 0), (0, -1)):
        def place(x, y, z, c=c, n=n):
            return ((c * x + n * y) * s, (n * x - c * y) * s, z * s)
        a, b = place(*src_lo), place(*src_hi)
        if all(abs(min(p, q) - l) < s * .02 and abs(max(p, q) - h) < s * .02 for p, q, l, h in zip(a, b, lo, hi)):
            return place, s
    raise RuntimeError("Cannot read the import axes from bounds %s %s" % (lo, hi))


# ------------------------------------------------------------------ level
def build_level(data, meshes, post):
    if not hasattr(unreal, "MemoryLight"):
        raise RuntimeError("The C++ module is not loaded. Build the project first, then run this again.")
    les = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
    eas = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    if eal.does_asset_exist(MAP):
        les.load_level(MAP)
        eas.destroy_actors([a for a in eas.get_all_level_actors() if a.actor_has_tag("RekindleSetup")])
    elif not les.new_level(MAP):
        raise RuntimeError("Could not create " + MAP)

    box = meshes["SM_AxisCheck"].get_bounding_box()
    lo, hi = (tuple((v.x, v.y, v.z)) for v in (box.min, box.max))
    place, scale = solve_axes(lo, hi, *data["axis_check"])
    if abs(scale - 100) > 1:
        raise RuntimeError("Meshes came in at %.2f units per metre, expected 100. Check the FBX import scale." % scale)

    def spawn(cls, pos, yaw=0.0, pitch=0.0, label=None):
        a = eas.spawn_actor_from_class(cls, unreal.Vector(*pos), unreal.Rotator(roll=0, pitch=pitch, yaw=yaw))
        if not a:
            raise RuntimeError("Could not spawn " + str(cls))
        a.set_editor_property("tags", ["RekindleSetup"])
        if label:
            a.set_actor_label(label)
        return a

    for name, x, y, z, yaw in data["meshes"]:
        a = spawn(unreal.StaticMeshActor, place(x, y, z), -yaw, label=name)
        a.static_mesh_component.set_static_mesh(meshes[name])

    for x, y, z, lumens, r, gr, b, radius, shadows in data["lights"]:
        a = spawn(unreal.MemoryLight, place(x, y, z), label="MemoryLight")
        a.set_editor_property("full_intensity", float(lumens))
        c = a.get_editor_property("light")
        c.set_light_color(unreal.LinearColor(r, gr, b, 1))
        c.set_attenuation_radius(radius * scale)
        c.set_cast_shadows(shadows)

    # Night. Starting values worked out on paper for a fixed exposure of EV 2.5; tune by eye.
    moon = spawn(unreal.DirectionalLight, (0, 0, 3000), yaw=-62, pitch=-42, label="Moon")
    lc = moon.light_component
    lc.set_mobility(unreal.ComponentMobility.MOVABLE)
    lc.set_intensity(3.0)
    lc.set_light_color(unreal.LinearColor(.55, .68, 1, 1))
    spawn(unreal.SkyAtmosphere, (0, 0, 0), label="Sky")
    sky = spawn(unreal.SkyLight, (0, 0, 1000), label="SkyLight")
    sky.light_component.set_mobility(unreal.ComponentMobility.MOVABLE)
    sky.light_component.set_editor_property("real_time_capture", True)
    fog = spawn(unreal.ExponentialHeightFog, (0, 0, 0), label="Fog")
    fog.component.set_editor_property("fog_density", 0.012)
    fog.component.set_editor_property("enable_volumetric_fog", True)

    vol = spawn(unreal.PostProcessVolume, (0, 0, 0), label="WorldMemoryPost")
    vol.set_editor_property("unbound", True)
    pp = vol.get_editor_property("settings")
    for k, v in (("auto_exposure_method", unreal.AutoExposureMethod.AEM_HISTOGRAM), ("auto_exposure_min_brightness", 2.5),
                 ("auto_exposure_max_brightness", 2.5), ("auto_exposure_bias", 0.0), ("bloom_intensity", .8)):
        pp.set_editor_property("override_" + k, True)
        pp.set_editor_property(k, v)
    vol.set_editor_property("settings", pp)
    vol.add_or_update_blendable(post, 1.0)

    block = spawn(unreal.MemoryBlockVolume, (0, 0, 0), label="Block")
    block.get_editor_property("bounds").set_box_extent(unreal.Vector(4600, 1500, 1000))
    spawn(unreal.PlayerStart, tuple(p + q for p, q in zip(place(-9, -1.6, 0), (0, 0, 110))), label="PlayerStart")
    les.save_current_level()
    log("%s built: %d meshes, %d lights" % (MAP, len(data["meshes"]), len(data["lights"])))


def main():
    data = json.loads(read("Art", "layout.json"))
    with unreal.ScopedSlowTask(5, "Building Rekindle Phase 1") as task:
        task.make_dialog(False)
        mpc = make_mpc()
        task.enter_progress_frame(1, "Materials")
        surface, post = make_surface(mpc), make_post(mpc)
        task.enter_progress_frame(1, "Material instances")
        instances = make_instances(surface, data)
        task.enter_progress_frame(1, "Importing the block")
        meshes = import_meshes(sorted(data["triangles"]), instances)
        task.enter_progress_frame(1, "Building the level")
        build_level(data, meshes, post)
        task.enter_progress_frame(1, "Done")
    log("DONE. Press Play: WASD, mouse, Space, F to surge.")


if __name__ == "__main__":
    main()
