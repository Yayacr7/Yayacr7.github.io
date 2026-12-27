"""Rekindle setup. Run once inside the Unreal Editor:

    Tools > Execute Python Script... > Content/Python/rekindle_setup.py

Makes the materials, imports the Blender city, people and textures, builds /Game/Maps/L_Block, and
writes one Level Sequence per cutscene (/Game/Cinematics/LS_S0 to LS_S8) with a cine camera per shot.
Safe to run again. It rebuilds materials, meshes and the level, so keep your own work in other assets.
Level Sequences that already exist are kept, with their cameras. To remake them, delete them first.
Every step prints to the Output Log with [Rekindle].
"""
import json
import math
import os

import unreal

ROOT = unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_dir())
MAT_DIR, MESH_DIR, PEOPLE_DIR, TEX_DIR = "/Game/Materials", "/Game/Block", "/Game/People", "/Game/Textures"
CINE_DIR, MAP = "/Game/Cinematics", "/Game/Maps/L_Block"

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
VECTORS = (["Mem%d" % i for i in range(8)] + ["Pulse", "StyleAccent"]
           + ["Room%s%d" % (k, i) for k in ("Min", "Max", "Wave") for i in range(4)])
SCALARS = {"PulseIntensity": 0.0, "PulseWidth": 180.0, "EdgeSoftness": 300.0, "EdgeNoise": 110.0,
           "RestoredShare": 0.0, "PreviewAll": 0.0, "StyleStrength": 0.1, "StyleFreeze": 0.0}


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

    def custom(self, title, code, inputs, size=1):
        n = self.node(unreal.MaterialExpressionCustom)
        pins = []
        for name in inputs:
            p = unreal.CustomInput()
            p.set_editor_property("input_name", name)
            pins.append(p)
        n.set_editor_property("inputs", pins)
        kind = unreal.CustomMaterialOutputType
        n.set_editor_property("output_type", {1: kind.CMOT_FLOAT1, 2: kind.CMOT_FLOAT2, 3: kind.CMOT_FLOAT3}[size])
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
        for i in range(4):
            for k in ("Min", "Max", "Wave"):
                ins["Room%s%d" % (k, i)] = self.mpc_value("Room%s%d" % (k, i))
        ins["Softness"] = self.mpc_value("EdgeSoftness")
        ins["EdgeNoise"] = self.mpc_value("EdgeNoise")
        mask = self.custom("World memory", read("Shaders", "WorldMemoryMask.hlsl"), ins)
        # PreviewAll = 1 in MPC_WorldMemory shows the restored block in the editor without playing.
        return self.op(unreal.MaterialExpressionMax, mask, self.mpc_value("PreviewAll"))


def pick(enum, *names):
    """Unreal has renamed some choices between versions; use the first one this version has."""
    for n in names:
        if hasattr(enum, n):
            return getattr(enum, n)
    raise RuntimeError("%s has none of %s" % (enum, names))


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
    """Blackout: dusty, dim, unlit windows. Remembered: true colour, gloss, wet streets, light."""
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
    # The dark keeps every brick and scratch. It only loses its colour, its shine and its light.
    grey = g.node(unreal.MaterialExpressionDesaturation)
    g.wire(colour, grey, "")
    g.wire(g.const(.35), grey, "Fraction")
    dark = g.mul(grey, g.color(.62, .68, .78))
    g.out(g.lerp(dark, colour, mask), MP.MP_BASE_COLOR)

    # Puddles: soft-edged patches from slow world-space noise. Only the road turns them on.
    noise = g.node(unreal.MaterialExpressionNoise, scale=0.0035, levels=4, output_min=0.0, output_max=1.0)
    patch = g.saturate(g.mul(g.add(noise, g.const(-.45)), g.const(6)))
    rough = g.scalar("Roughness", .7)
    wet = g.lerp(rough, g.const(.04), g.mul(patch, g.scalar("Puddles", 0)))
    dull = g.op(unreal.MaterialExpressionMax, rough, g.scalar("DullRoughness", .8))
    g.out(g.lerp(dull, wet, mask), MP.MP_ROUGHNESS)
    g.out(g.scalar("Metallic", 0), MP.MP_METALLIC)

    g.out((norm_tex, "RGB"), MP.MP_NORMAL)
    glow = g.mul(g.vector("EmissiveColor", 0, 0, 0), g.scalar("EmissiveStrength", 0))
    g.out(g.mul(glow, mask), MP.MP_EMISSIVE_COLOR)
    finish(m)
    return m


# ------------------------------------------------------------------ post process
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
                      "RingColor": g.vector("RingColor", .45, .8, 1.0), "RingBrightness": g.scalar("RingBrightness", 2.5)}, size=3)
    g.out(grade, MP.MP_EMISSIVE_COLOR)
    finish(m)
    return m


def make_drawn(mpc):
    """His power, drawn over the photograph: halftone and ink in the shadows, rim light, print freeze-frames."""
    m = fresh_material("M_PP_DrawnStyle")
    m.set_editor_property("material_domain", unreal.MaterialDomain.MD_POST_PROCESS)
    m.set_editor_property("blendable_location", pick(unreal.BlendableLocation, "BL_SCENE_COLOR_AFTER_TONEMAPPING", "BL_AFTER_TONEMAPPING"))
    g = Graph(m, mpc)
    uv = (g.node(unreal.MaterialExpressionScreenPosition), "ViewportUV")
    size = (g.node(unreal.MaterialExpressionViewProperty, property=unreal.MaterialExposedViewProperty.MEVP_VIEW_SIZE), "Property")
    # A 1.5 pixel step at 1080p, whatever the real resolution, so lines keep their weight.
    step = g.custom("Line step", "return float2(1.5 / 1080.0 * Size.y / Size.x, 1.5 / 1080.0);", {"Size": size}, size=2)
    spots = {"0": uv}
    for tag, x, y in (("L", -1, 0), ("R", 1, 0), ("U", 0, -1), ("D", 0, 1)):
        spots[tag] = g.add(uv, g.mul(step, g.node(unreal.MaterialExpressionConstant2Vector, r=float(x), g=float(y))))

    def look(texture, tag, *channels):
        t = g.node(unreal.MaterialExpressionSceneTexture, scene_texture_id=pick(unreal.SceneTextureId, texture))
        g.wire(spots[tag], t, "")
        c = g.node(unreal.MaterialExpressionComponentMask, r="r" in channels, g="g" in channels, b="b" in channels, a=False)
        g.wire((t, "Color"), c, "")
        return c

    ins = {"Scene": (g.node(unreal.MaterialExpressionSceneTexture, scene_texture_id=unreal.SceneTextureId.PPI_POST_PROCESS_INPUT0), "Color"),
           "Pixel": g.custom("1080p pixels", "return float2(UV.x * Size.x / Size.y, UV.y) * 1080.0;", {"UV": uv, "Size": size}, size=2)}
    for tag in "0LRUD":
        ins["D" + tag] = look("PPI_SCENE_DEPTH", tag, "r")
        ins["S" + tag] = look("PPI_CUSTOM_STENCIL", tag, "r")
        if tag != "0":
            ins["N" + tag] = look("PPI_WORLD_NORMAL", tag, "r", "g", "b")
    ins.update({"Style": g.mpc_value("StyleStrength"), "Freeze": g.mpc_value("StyleFreeze"), "Accent": g.mpc_value("StyleAccent"),
                "LightSide": g.node(unreal.MaterialExpressionConstant2Vector, r=1.0, g=0.0)})
    g.out(g.custom("Drawn style", read("Shaders", "DrawnStyle.hlsl"), ins, size=3), MP.MP_EMISSIVE_COLOR)
    finish(m)
    return m


# ------------------------------------------------------------------ skyline, glass, people
def make_skyline(mpc):
    """Far towers. Their windows wake with the share of the block he has restored: the skyline is the progress bar."""
    m = fresh_material("M_Skyline")
    m.set_editor_property("used_with_nanite", True)
    g = Graph(m, mpc)
    # The second UV set holds each tower's own centre, so every tower wakes at its own moment.
    centre = g.mul(g.node(unreal.MaterialExpressionTextureCoordinate, coordinate_index=1), g.const(100000))
    share = g.op(unreal.MaterialExpressionMax, g.mpc_value("RestoredShare"), g.mpc_value("PreviewAll"))
    lit = g.custom("Skyline windows", read("Shaders", "SkylineWindows.hlsl"),
                   {"WorldPos": g.world_pos(), "Centre": centre, "Normal": g.node(unreal.MaterialExpressionVertexNormalWS), "Share": share})
    g.out(g.vector("BaseColor", .045, .05, .06), MP.MP_BASE_COLOR)
    g.out(g.scalar("Roughness", .6), MP.MP_ROUGHNESS)
    g.out(g.mul(g.vector("WindowColor", 1, .68, .38), g.mul(lit, g.scalar("WindowGlow", 1.6))), MP.MP_EMISSIVE_COLOR)
    finish(m)
    return m


CLEAR = ("MI_GlassClear", "MI_GlassTint")
SEE_THROUGH = ("SM_Cab", "SM_Car", "SM_Bus", "SM_CoffeeCart", "SM_NewsBox", "SM_MicahFlat")  # solid pieces with clear parts in them


def make_glass(mpc):
    """Clear panes of the buildings you can enter."""
    m = fresh_material("M_GlassClear")
    m.set_editor_property("blend_mode", unreal.BlendMode.BLEND_TRANSLUCENT)
    m.set_editor_property("translucency_lighting_mode", unreal.TranslucencyLightingMode.TLM_SURFACE_PER_PIXEL_LIGHTING)
    m.set_editor_property("two_sided", True)
    g = Graph(m, mpc)
    g.out(g.vector("BaseColor", .5, .6, .6), MP.MP_BASE_COLOR)
    g.out(g.scalar("Roughness", .04), MP.MP_ROUGHNESS)
    g.out(g.scalar("Opacity", .10), MP.MP_OPACITY)
    finish(m)
    return m


def make_person(mpc):
    """Skin, hair and eyes of the Blender stand-ins. MetaHumans bring their own, much better ones."""
    m = fresh_material("M_StandInSkin")
    for use in ("used_with_nanite", "used_with_skeletal_mesh", "used_with_morph_targets"):
        m.set_editor_property(use, True)
    m.set_editor_property("shading_model", unreal.MaterialShadingModel.MSM_SUBSURFACE_PROFILE)
    g = Graph(m, mpc)
    g.out(g.vector("BaseColor", .5, .3, .2), MP.MP_BASE_COLOR)
    g.out(g.scalar("Roughness", .5), MP.MP_ROUGHNESS)
    g.out(g.scalar("Scatter", 0), MP.MP_OPACITY)
    finish(m)
    return m


# ------------------------------------------------------------------ textures
def import_files(files, folder, options=None):
    """files: {asset name: path on disk}"""
    tasks = []
    for name, path in files.items():
        t = unreal.AssetImportTask()
        for k, v in dict(filename=path, destination_path=folder, destination_name=name, replace_existing=True, automated=True, save=True).items():
            t.set_editor_property(k, v)
        if options:
            t.set_editor_property("options", options)
        tasks.append(t)
    tools.import_asset_tasks(tasks)
    out = {}
    for name in files:
        out[name] = eal.load_asset(folder + "/" + name)
        if not out[name]:
            raise RuntimeError("Import failed: %s/%s. Look above in the Output Log." % (folder, name))
    return out


def import_textures(data):
    names = sorted({v["texture"] for v in data["materials"].values() if v["texture"]})
    out = import_files({"T_%s_%s" % (n, k): os.path.join(ROOT, "Art", "Textures", "T_%s_%s.jpg" % (n, k)) for n in names for k in "CN"}, TEX_DIR)
    for name, t in out.items():
        if name.endswith("_N"):  # made with green pointing down, the way Unreal wants it
            t.set_editor_property("compression_settings", unreal.TextureCompressionSettings.TC_NORMALMAP)
            t.set_editor_property("srgb", False)
            eal.save_loaded_asset(t)
    log("%d textures" % len(out))
    return out


# ------------------------------------------------------------------ material instances
PERSON = ("MI_Skin", "MI_Lips", "MI_Eye", "MI_Hair", "MI_Pupil", "MI_Teeth")


def make_instances(parents, data, textures):
    out = {}
    for name, v in data["materials"].items():
        person = name.startswith(PERSON)
        mi = asset(name, MAT_DIR, unreal.MaterialInstanceConstant, unreal.MaterialInstanceConstantFactoryNew())
        mel.set_material_instance_parent(mi, parents["glass" if name in CLEAR else "person" if person else "surface"])
        # The textures average mid grey, so a textured surface needs twice its colour to land on it.
        colour = [min(1.0, c * 2) for c in v["color"]] if v["texture"] else v["color"]
        if name not in CLEAR:
            mel.set_material_instance_vector_parameter_value(mi, "BaseColor", unreal.LinearColor(*colour, 1))
            mel.set_material_instance_scalar_parameter_value(mi, "Roughness", float(v["roughness"]))
        if person:
            mel.set_material_instance_scalar_parameter_value(mi, "Scatter", .7 if name.startswith(PERSON[:2]) else 0.0)
        elif name not in CLEAR:
            mel.set_material_instance_vector_parameter_value(mi, "EmissiveColor", unreal.LinearColor(*v["emissive"], 1))
            for key, value in (("Metallic", v["metallic"]), ("EmissiveStrength", v["emissive_strength"]),
                               ("Puddles", 1.0 if v["puddles"] else 0.0), ("Tiling", 1.0 / v["metres"]),
                               ("DullRoughness", .55 if name in ("MI_Glass", "MI_CurtainGlass") else .8)):
                mel.set_material_instance_scalar_parameter_value(mi, key, float(value))
        if v["texture"]:
            mel.set_material_instance_texture_parameter_value(mi, "BaseColorTexture", textures["T_%s_C" % v["texture"]])
            mel.set_material_instance_texture_parameter_value(mi, "NormalTexture", textures["T_%s_N" % v["texture"]])
        mel.update_material_instance(mi)
        eal.save_loaded_asset(mi)
        out[name] = mi
    out["MI_Skyline"] = parents["skyline"]
    log("%d material instances" % len(out))
    return out


# ------------------------------------------------------------------ meshes
# Things that move, or that are small and solid, get a simple hull. The rest you can walk into and climb.
SIMPLE_HULL = ("SM_Cab", "SM_Bus", "SM_Car", "SM_CoffeeCart", "SM_Hydrant", "SM_TrashBags", "SM_AxisCheck")


def fbx_files(names):
    return {n: os.path.join(ROOT, "Art", "FBX", n + ".fbx") for n in names}


def quarter_turn(data, options=None):
    """How many degrees the importer turned the test box, and the box's scale."""
    box = import_files(fbx_files(["SM_AxisCheck"]), MESH_DIR, options)["SM_AxisCheck"].get_bounding_box()
    turn, scale = solve_axes((box.min.x, box.min.y, box.min.z), (box.max.x, box.max.y, box.max.z), *data["axis_check"])
    if abs(scale - 100) > 1:
        raise RuntimeError("Meshes came in at %.2f units per metre, expected 100. Check the FBX import scale." % scale)
    return turn


def straight_import(data):
    """Everything counts on Blender (x, y, z) in metres landing on Unreal (100x, -100y, 100z).
    Imports one lopsided box, measures how this Unreal version turned it, and turns the rest back."""
    turn = quarter_turn(data)
    if turn == 0:
        return None
    log("The importer turns meshes by %d degrees. Turning them back." % turn)
    ui = unreal.FbxImportUI()
    ui.set_editor_property("import_as_skeletal", False)
    ui.set_editor_property("mesh_type_to_import", unreal.FBXImportType.FBXIT_STATIC_MESH)
    ui.set_editor_property("automated_import_should_detect_type", False)
    ui.static_mesh_import_data.set_editor_property("import_rotation", unreal.Rotator(roll=0, pitch=0, yaw=-turn))
    if quarter_turn(data, ui) != 0:
        raise RuntimeError("Meshes come in turned by %d degrees and the import setting did not fix it. Send this line to whoever "
                           "maintains the project; everything would be built the wrong way round." % turn)
    return ui


def import_meshes(names, folder, instances, options):
    out = import_files(fbx_files(names), folder, options)
    sms = unreal.get_editor_subsystem(unreal.StaticMeshEditorSubsystem)
    for name, mesh in out.items():
        if not isinstance(mesh, unreal.StaticMesh):
            raise RuntimeError("%s did not come in as a static mesh." % name)
        for i, sm in enumerate(mesh.get_editor_property("static_materials")):
            slot = str(sm.get_editor_property("material_slot_name")).split(".")[0]
            if slot in instances:
                mesh.set_material(i, instances[slot])
            else:
                unreal.log_warning("[Rekindle] %s: no material called %s" % (name, slot))
        exact = folder == MESH_DIR and not name.startswith(SIMPLE_HULL)
        nanite = mesh.get_editor_property("nanite_settings")
        nanite.set_editor_property("enabled", not name.endswith("_Glass") and not name.startswith(SEE_THROUGH))  # Nanite cannot draw see-through panes
        if exact:
            # Collision is read from the fallback mesh, so it has to be the whole mesh or doorways close up.
            nanite.set_editor_property("fallback_target", unreal.NaniteFallbackTarget.PERCENT_TRIANGLES)
            nanite.set_editor_property("fallback_percent_triangles", 1.0)
        sms.set_nanite_settings(mesh, nanite, True)
        if exact:
            mesh.get_editor_property("body_setup").set_editor_property(
                "collision_trace_flag", unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
        eal.save_loaded_asset(mesh)
    log("%d meshes imported into %s" % (len(out), folder))
    return out


def import_faces(instances):
    """The heads that act in the cutscenes: skeletal meshes with shape keys. Returns {who: asset} and how far they came in turned."""
    ui = unreal.FbxImportUI()
    for k, v in dict(import_mesh=True, import_as_skeletal=True, mesh_type_to_import=unreal.FBXImportType.FBXIT_SKELETAL_MESH, automated_import_should_detect_type=False,
                     import_animations=False, import_materials=False, import_textures=False, create_physics_asset=False).items():
        ui.set_editor_property(k, v)
    ui.skeletal_mesh_import_data.set_editor_property("import_morph_targets", True)
    names = sorted(f[:-4] for f in os.listdir(os.path.join(ROOT, "Art", "FBX")) if f.startswith("SK_"))
    out = import_files(fbx_files(names), PEOPLE_DIR, ui)
    for name, mesh in out.items():
        if not isinstance(mesh, unreal.SkeletalMesh):
            raise RuntimeError("%s did not come in as a skeletal mesh." % name)
    # The same lopsided box as for the city, but Unreal pads the bounds of skeletal meshes, so take the nearest quarter turn.
    b = out.pop("SK_AxisCheck").get_bounds()
    x, y = b.origin.x, b.origin.y
    if math.hypot(x, y) < 100:
        raise RuntimeError("The heads came in at the wrong scale: the test box sits at %.1f, %.1f instead of about 200, -350." % (x, y))
    turn = min((0, 90, 180, -90), key=lambda t: abs((math.degrees(math.atan2(y, x) - math.atan2(-350, 200)) - t + 180) % 360 - 180))
    for name, mesh in out.items():
        slots = mesh.get_editor_property("materials")
        for m in slots:
            slot = str(m.get_editor_property("material_slot_name")).split(".")[0]
            if slot in instances:
                m.set_editor_property("material_interface", instances[slot])
            else:
                unreal.log_warning("[Rekindle] %s: no material called %s" % (name, slot))
        mesh.set_editor_property("materials", slots)
        if len(mesh.get_all_morph_target_names()) < 20:
            unreal.log_warning("[Rekindle] %s has no shape keys, so this face will not move." % name)
        eal.save_loaded_asset(mesh)
    log("%d acting faces, turned by %d degrees" % (len(out), turn))
    return turn


def solve_axes(lo, hi, src_lo, src_hi):
    """Reads the turn and scale of an imported box whose Blender corners are known.

    Unreal is left-handed, so the map is always a mirror plus a quarter turn.
    0 means Blender (x, y, z) became (x, -y, z).
    """
    s = (hi[2] - lo[2]) / (src_hi[2] - src_lo[2])
    for turn, c, n in ((0, 1, 0), (90, 0, 1), (180, -1, 0), (-90, 0, -1)):
        a, b = (((c * x + n * y) * s, (n * x - c * y) * s, z * s) for x, y, z in (src_lo, src_hi))
        if all(abs(min(p, q) - l) < s * .02 and abs(max(p, q) - h) < s * .02 for p, q, l, h in zip(a, b, lo, hi)):
            return turn, s
    raise RuntimeError("Cannot read the import axes from bounds %s %s" % (lo, hi))


def place(x, y, z):
    """Blender metres to Unreal centimetres."""
    return x * 100.0, -y * 100.0, z * 100.0


# ------------------------------------------------------------------ level
def spawn(cls, pos, yaw=0.0, pitch=0.0, label=None, folder="Rekindle", tag="RekindleSetup"):
    eas = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    a = eas.spawn_actor_from_class(cls, unreal.Vector(*pos), unreal.Rotator(roll=0, pitch=pitch, yaw=yaw))
    if not a:
        raise RuntimeError("Could not spawn " + str(cls))
    a.set_editor_property("tags", [tag])
    a.set_folder_path(folder)
    if label:
        a.set_actor_label(label)
    return a


# Loops that play as soon as sounds with these names exist in /Game/Audio/SFX. Silent until then.
SOUNDS = (("city_dark", 0, 0, 6), ("steam", -20, 6, 1), ("subway_rumble", 14, -12, 0), ("wind_high", -31, 19, 18), ("oxygen_machine", -31, 18, 11))


def open_level():
    les = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
    eas = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    if eal.does_asset_exist(MAP):
        les.load_level(MAP)
        eas.destroy_actors([a for a in eas.get_all_level_actors() if a.actor_has_tag("RekindleSetup")])
    elif not les.new_level(MAP):
        raise RuntimeError("Could not create " + MAP)
    return les


def build_level(data, story, meshes, people, posts):
    for name, x, y, z, yaw in data["meshes"]:
        a = spawn(unreal.StaticMeshActor, place(x, y, z), -yaw, label=name, folder="Rekindle/City")
        a.static_mesh_component.set_static_mesh(meshes[name])

    for x, y, z, lumens, r, gr, b, radius, shadows in data["lights"]:
        a = spawn(unreal.MemoryLight, place(x, y, z), label="MemoryLight", folder="Rekindle/Lights")
        a.set_editor_property("full_intensity", float(lumens))
        c = a.get_editor_property("light")
        c.set_light_color(unreal.LinearColor(r, gr, b, 1))
        c.set_attenuation_radius(radius * 100.0)
        c.set_cast_shadows(shadows)

    for mesh, x, y, way in data["traffic"]:
        a = spawn(unreal.TrafficCar, place(x, y, 0), 0 if way > 0 else 180, label=mesh[3:], folder="Rekindle/Traffic")
        a.get_editor_property("body").set_static_mesh(meshes[mesh])
        a.set_editor_property("direction", float(way))

    for kind, x, y, yaw in data["crowd"]:
        a = spawn(unreal.Civilian, place(x, y, 0), -yaw, label="Civilian", folder="Rekindle/Crowd")
        a.get_editor_property("body").set_static_mesh(people["SM_CIVILIAN%d_stand" % (kind + 1)])

    for room in data["rooms"]:
        x0, y0, z0, x1, y1, z1 = room["box"]
        a = spawn(unreal.MemoryRoom, place((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), label="Room_" + room["id"], folder="Rekindle/Rooms")
        a.get_editor_property("bounds").set_box_extent(unreal.Vector((x1 - x0) * 50, (y1 - y0) * 50, (z1 - z0) * 50))
        a.set_editor_property("street_leak", float(room["leak"]))
    for x, y, z, r in data["hide_spots"]:
        spawn(unreal.HideSpot, place(x, y, z), label="HideSpot", folder="Rekindle/Rooms").set_editor_property("radius", r * 100.0)
    for name, x, y, z in SOUNDS:
        spawn(unreal.CitySound, place(x, y, z), label="Sound_" + name, folder="Rekindle/Sound").set_editor_property("sound", name)

    # Night. Starting values worked out on paper for a fixed exposure of EV 2.5; tune by eye.
    moon = spawn(unreal.DirectionalLight, (0, 0, 3000), yaw=-62, pitch=-42, label="Moon", folder="Rekindle/Sky")
    lc = moon.light_component
    lc.set_mobility(unreal.ComponentMobility.MOVABLE)
    lc.set_intensity(3.0)
    lc.set_light_color(unreal.LinearColor(.55, .68, 1, 1))
    spawn(unreal.SkyAtmosphere, (0, 0, 0), label="Sky", folder="Rekindle/Sky")
    sky = spawn(unreal.SkyLight, (0, 0, 1000), label="SkyLight", folder="Rekindle/Sky")
    sky.light_component.set_mobility(unreal.ComponentMobility.MOVABLE)
    sky.light_component.set_editor_property("real_time_capture", True)
    fog = spawn(unreal.ExponentialHeightFog, (0, 0, 0), label="Fog", folder="Rekindle/Sky").component
    for k, v in (("fog_density", .012), ("enable_volumetric_fog", True), ("volumetric_fog_scattering_distribution", .5), ("volumetric_fog_distance", 9000.0)):
        fog.set_editor_property(k, v)

    vol = spawn(unreal.PostProcessVolume, (0, 0, 0), label="Look")
    vol.set_editor_property("unbound", True)
    pp = vol.get_editor_property("settings")
    for k, v in (("auto_exposure_method", unreal.AutoExposureMethod.AEM_HISTOGRAM), ("auto_exposure_min_brightness", 2.5),
                 ("auto_exposure_max_brightness", 2.5), ("auto_exposure_bias", 0.0), ("bloom_intensity", .5), ("vignette_intensity", .35),
                 ("film_grain_intensity", .12), ("motion_blur_amount", .35), ("lumen_final_gather_quality", 1.5)):
        pp.set_editor_property("override_" + k, True)
        pp.set_editor_property(k, v)
    vol.set_editor_property("settings", pp)
    for post in posts:
        vol.add_or_update_blendable(post, 1.0)

    # Where the Hunter can walk. A new volume is a 2 m cube.
    nav = spawn(unreal.NavMeshBoundsVolume, (0, 0, 1400), label="HunterCanWalkHere")
    nav.set_actor_scale3d(unreal.Vector(47, 33, 16))

    block = spawn(unreal.MemoryBlockVolume, (0, 0, 0), label="Block")
    block.get_editor_property("bounds").set_box_extent(unreal.Vector(4600, 1500, 1000))
    start = next(p["pos"] for p in story["places"] if p["id"] == "start")
    spawn(unreal.PlayerStart, (start[0], start[1], start[2] + 100), label="PlayerStart")
    log("%s: %d city pieces, %d lights, %d cars, %d people, %d rooms" % (
        MAP, len(data["meshes"]), len(data["lights"]), len(data["traffic"]), len(data["crowd"]), len(data["rooms"])))


# ------------------------------------------------------------------ cutscenes
FPS = 24
TAG = "RekindleCinema"


def ease(move, t):
    """How far along its move a camera is. The same curve as FStoryShot::CameraAt in C++."""
    t = min(1.0, max(0.0, t))
    soft = t * t * (3 - 2 * t)
    return .85 * t + .15 * soft if move == "even" else soft


def camera_at(shot, time):
    """Where a shot's camera stands and looks, in Unreal centimetres."""
    k = ease(shot["move"], (time - shot["start"]) / max(shot["end"] - shot["start"], .1))
    path = shot.get("path")
    if not path:
        return tuple([p + (q - p) * k for p, q in zip(shot[u], shot[u + "_end"])] for u in ("cam", "aim"))
    n = len(path) // 2 - 1
    i = min(int(k * n), n - 1)
    f = k * n - i

    def curve(which):
        a, b, c, d = (path[2 * min(max(i + j, 0), n) + which] for j in (-1, 0, 1, 2))
        return [.5 * (2 * q + (r - p) * f + (2 * p - 5 * q + 4 * r - s) * f * f + (3 * q - p - 3 * r + s) * f ** 3)
                for p, q, r, s in zip(a, b, c, d)]
    return curve(0), curve(1)


def hand(t, a, b):
    """Nobody holds a camera perfectly still. Two slow waves that never line up."""
    return .6 * math.sin(t * a) + .4 * math.sin(t * b + 1.3)


def shot_keys(shot):
    """[(time, camera, (pitch, yaw), focus distance)]. A held or eased shot needs few keys, a moving hand many."""
    length = shot["end"] - shot["start"]
    if shot["move"] == "whip":
        times = [0, .05, .1, .15, .2, .25, .3, length]
    elif shot.get("path") or shot["move"] == "hand":
        n = max(2, math.ceil(length * 5))
        times = [length * k / n for k in range(n + 1)]
    else:
        times = [length * k / 6 for k in range(7)]
    out, last = [], None
    for dt in times:
        t = shot["start"] + min(dt, length)
        cam, aim = camera_at(shot, t)
        d = [q - p for p, q in zip(cam, aim)]
        pitch = math.degrees(math.atan2(d[2], math.hypot(d[0], d[1])))
        yaw = math.degrees(math.atan2(d[1], d[0]))
        if shot["move"] == "whip":
            yaw += 55 * (1 - min(1, dt / .28)) ** 2
        sway = .7 if shot["move"] == "hand" else .12
        pitch, yaw = pitch + sway * hand(t, 1.9, 3.1), yaw + sway * hand(t, 1.6, 2.7)
        if last is not None:  # never spin the long way round
            yaw += 360 * round((last - yaw) / 360)
        last = yaw
        out.append((t, cam, (pitch, yaw), math.sqrt(sum(v * v for v in d))))
    return out


class Sequence:
    """One Level Sequence. Times are in seconds."""

    def __init__(self, name, seconds):
        self.asset = asset(name, CINE_DIR, unreal.LevelSequence, unreal.LevelSequenceFactoryNew())
        self.asset.set_display_rate(unreal.FrameRate(FPS, 1))
        self.asset.set_playback_start_seconds(0.0)
        self.asset.set_playback_end_seconds(seconds)
        self.seconds = seconds
        self.cuts = self.asset.add_track(unreal.MovieSceneCameraCutTrack)
        self.marks = set()

    def key(self, channel, t, value, how):
        frame = math.floor(t * FPS + 1e-6)
        channel.add_key(unreal.FrameNumber(frame), float(value), max(0.0, min(.999, t * FPS - frame)), unreal.MovieSceneTimeUnit.DISPLAY_RATE, how)

    def section(self, owner, kind, t0, t1):
        track = owner.add_track(kind)
        s = track.add_section()
        s.set_range_seconds(t0, t1)
        return track, s

    def moves(self, binding, t0, t1, keys, how):
        """keys: [(time, (x, y, z), (roll, pitch, yaw))]"""
        _, s = self.section(binding, unreal.MovieScene3DTransformTrack, t0, t1)
        ch = s.get_channels_by_type(unreal.MovieSceneScriptingDoubleChannel)
        if len(ch) < 9:
            raise RuntimeError("A transform section has %d channels, expected 9" % len(ch))
        for t, pos, rot in keys:
            for c, v in zip(ch, (*pos, *rot)):
                self.key(c, t, v, how)
        for c in ch[6:9]:
            c.set_default(1.0)

    def mark(self, t, label):
        frame = int(round(t * FPS))
        while frame in self.marks:
            frame += 1
        self.marks.add(frame)
        self.asset.add_marked_frame_range_to_sequence(unreal.FrameNumber(frame), unreal.FrameNumber(frame), unreal.MovieSceneTimeUnit.DISPLAY_RATE, label)


def person_keys(scene, cast):
    """Where one person stands and faces through a scene. They turn, walk, and turn to what matters."""
    pos, yaw = cast["pos"], cast["yaw"]
    keys = [(0.0, pos, yaw)]

    def turn(t, want):
        keys.append((t, pos, keys[-1][2] + (want - keys[-1][2] + 180) % 360 - 180))
    for m in sorted((m for m in scene["moves"] if m["who"] == cast["who"]), key=lambda m: m["start"]):
        start = max(m["start"], keys[-1][0] + .05)
        end = max(m["end"], start + .1)
        way = [q - p for p, q in zip(pos, m["pos"])]
        far = math.hypot(way[0], way[1]) > 1
        keys.append((start, pos, keys[-1][2]))
        if far:
            turn(start + (end - start) * .3, math.degrees(math.atan2(way[1], way[0])))
            k = .3 * .3 * (3 - 2 * .3)
            keys[-1] = (keys[-1][0], [p + d * k for p, d in zip(pos, way)], keys[-1][2])
        pos = m["pos"]
        keys.append((end, pos, keys[-1][2]))
        turn(end + .35, m["yaw"])
    return [(t, p, (0.0, 0.0, y)) for t, p, y in keys]


def build_cinematics(story, eyes, turn):
    eas = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    names = ["LS_" + s["id"] for s in story["scenes"]]
    mine = [a for a in eas.get_all_level_actors() if a.actor_has_tag(TAG)]
    if mine and all(eal.does_asset_exist(CINE_DIR + "/" + n) for n in names):
        log("Kept the %d Level Sequences you already have. Delete %s to remake them." % (len(names), CINE_DIR))
        return
    for n in names:
        if eal.does_asset_exist(CINE_DIR + "/" + n) and not eal.delete_asset(CINE_DIR + "/" + n):
            raise RuntimeError("Close %s in Sequencer, then run this again." % n)
    eas.destroy_actors(mine)

    people = {}
    for who in (c["id"] for c in story["characters"]):
        first = next((m for s in story["scenes"] for m in s["cast"] if m["who"] == who), None)
        if not first:
            continue  # only ever a voice
        people[who] = spawn(unreal.StoryActor, first["pos"], first["yaw"], label="Story_" + who, folder="Rekindle/Cast", tag=TAG)
        people[who].set_editor_property("who", who)
        people[who].set_editor_property("face_at", {pose: unreal.Vector(*place(*at)) for pose, at in eyes.get(who, {}).items()})
        people[who].set_editor_property("face_yaw", float(-turn))

    smooth, straight = unreal.MovieSceneKeyInterpolation.SMART_AUTO, unreal.MovieSceneKeyInterpolation.LINEAR
    shots = 0
    for scene in story["scenes"]:
        seq = Sequence("LS_" + scene["id"], scene["duration"])
        for n, shot in enumerate(scene["shots"], 1):
            keys = shot_keys(shot)
            name = "%s_%02d_%s" % (scene["id"], n, "_".join(x for x in (shot["size"], shot["focus"]) if x))
            cam = spawn(unreal.CineCameraActor, keys[0][1], keys[0][2][1], keys[0][2][0], label=name, folder="Rekindle/Cameras/" + scene["id"], tag=TAG)
            lens = cam.get_cine_camera_component()
            lens.set_editor_property("current_focal_length", float(shot["lens"]))
            lens.set_editor_property("current_aperture", float(shot["fstop"]))
            lens.set_editor_property("constrain_aspect_ratio", False)
            focus = lens.get_editor_property("focus_settings")
            focus.set_editor_property("focus_method", unreal.CameraFocusMethod.MANUAL)
            focus.set_editor_property("manual_focus_distance", keys[0][3])
            lens.set_editor_property("focus_settings", focus)

            who = seq.asset.add_possessable(cam)
            seq.moves(who, shot["start"], shot["end"], [(t, p, (0.0, r[0], r[1])) for t, p, r, _ in keys], straight if shot["move"] == "whip" else smooth)
            track, part = seq.section(seq.asset.add_possessable(lens), unreal.MovieSceneFloatTrack, shot["start"], shot["end"])
            track.set_property_name_and_path("ManualFocusDistance", "FocusSettings.ManualFocusDistance")
            pull = part.get_channels_by_type(unreal.MovieSceneScriptingFloatChannel)[0]
            for t, _, _, d in keys:
                seq.key(pull, t, d, smooth)
            cut = seq.cuts.add_section()
            cut.set_range_seconds(shot["start"], shot["end"])
            cut.set_camera_binding_id(seq.asset.get_binding_id(who))
            shots += 1
        for cast in scene["cast"]:
            seq.moves(seq.asset.add_possessable(people[cast["who"]]), 0.0, scene["duration"], person_keys(scene, cast), smooth)
        # Every line and every piece of motion art is a mark on the timeline, so an animator can hit it.
        for line in scene["lines"]:
            seq.mark(line["start"], "%s (%s): %s" % (line["who"], line["feel"], line["text"]))
        for art in scene["art"]:
            seq.mark(art["start"], "ART %s: %s" % (art["type"], art["text"]))
        for e in scene["events"]:
            seq.mark(e["t"], "EVENT %s %s" % (e["type"], e["name"]))
        eal.save_loaded_asset(seq.asset)
    log("%d Level Sequences, %d cameras" % (len(names), shots))


def main():
    if not hasattr(unreal, "StoryActor"):
        raise RuntimeError("The C++ module is not loaded. Build the project first, then run this again.")
    data, story = json.loads(read("Art", "layout.json")), json.loads(read("Content", "Story", "story.json"))
    crew = sorted(f[:-4] for f in os.listdir(os.path.join(ROOT, "Art", "FBX")) if f.startswith("SM_") and f.split("_")[1].isupper())
    with unreal.ScopedSlowTask(7, "Building Rekindle") as task:
        task.make_dialog(False)
        task.enter_progress_frame(1, "Materials")
        mpc = make_mpc()
        parents = {"surface": make_surface(mpc), "skyline": make_skyline(mpc), "glass": make_glass(mpc), "person": make_person(mpc)}
        posts = make_post(mpc), make_drawn(mpc)
        task.enter_progress_frame(1, "Textures")
        instances = make_instances(parents, data, import_textures(data))
        task.enter_progress_frame(1, "Importing the city")
        options = straight_import(data)
        meshes = import_meshes(sorted(data["triangles"]), MESH_DIR, instances, options)
        task.enter_progress_frame(1, "Importing the people")
        people = import_meshes(crew, PEOPLE_DIR, instances, options)
        try:
            turn = import_faces(instances)
        except Exception as e:  # the story still works: without heads the game shows the still figures
            turn = 0
            for who in [c["id"] for c in story["characters"]]:
                if eal.does_asset_exist("%s/SK_%s_Face" % (PEOPLE_DIR, who)):
                    eal.delete_asset("%s/SK_%s_Face" % (PEOPLE_DIR, who))
            unreal.log_warning("[Rekindle] The acting faces did not come in, so people keep still faces. Please send this line: %s" % e)
        task.enter_progress_frame(1, "Building the level")
        les = open_level()
        build_level(data, story, meshes, people, posts)
        task.enter_progress_frame(1, "Filming the cutscenes")
        build_cinematics(story, json.loads(read("Art", "faces.json"))["eyes"], turn)
        les.save_current_level()
        task.enter_progress_frame(1, "Done")
    log("DONE. Press Play. The story starts by itself.")


if __name__ == "__main__":
    main()
