"""Builds the Sand and Crown story scenes inside Unreal Engine.
In Unreal: Tools > Execute Python Script > pick this file. It imports the Blender characters and the Colosseum,
then makes one level and one Level Sequence per scene in /Game/Sand, with the same people, moves, cameras and cuts as the browser game.
NOTE: written without access to Unreal. It has never been run in the real editor, so expect to fix a line or two."""
import json, math, os, unreal
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, 'Source'); D = json.load(open(os.path.join(HERE, 'scenes.json'))); RIG = json.load(open(os.path.join(HERE, 'rigs.json'))); ROOT = '/Game/Sand'
AT = unreal.AssetToolsHelpers.get_asset_tools(); EAL = unreal.EditorAssetLibrary; MEL = unreal.MaterialEditingLibrary
unreal.SystemLibrary.execute_console_command(None, 'Interchange.FeatureFlags.Import.FBX 0')  # use the classic FBX importer, which reads the options below
EYES = {'azan': 'amber', 'nyra': 'amber', 'ishan': 'ice', 'brann': 'ice', 'cassia': 'green', 'bastian': 'blue', 'nilo': 'brown', 'valerius': 'ice', 'ferrox': 'green', 'lucan': 'green', 'titus': 'brownlight', 'zaria': 'brown', 'murmillo': 'brown', 'secutor': 'brown', 'thraex': 'brown', 'retiarius': 'brown', 'hoplo': 'brown', 'archer': 'brown', 'amazon': 'brown', 'guard': 'brown'}
actors = unreal.get_editor_subsystem(unreal.EditorActorSubsystem); levels = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)

def load(p): return unreal.load_asset(p) if EAL.does_asset_exist(p) else None
def bring(file, folder, options=None):
    name = os.path.splitext(os.path.basename(file))[0]; have = load(f'{folder}/{name}')
    if have: return have
    t = unreal.AssetImportTask(); t.filename = file; t.destination_path = folder; t.automated = True; t.replace_existing = True; t.save = True
    if options: t.options = options
    AT.import_asset_tasks([t]); return load(f'{folder}/{name}')
def fbx(kind, skeleton=None):
    o = unreal.FbxImportUI(); o.automated_import_should_detect_type = False; o.import_materials = False; o.import_textures = False
    if kind == 'static':
        o.mesh_type_to_import = unreal.FBXImportType.FBXIT_STATIC_MESH; o.import_as_skeletal = False; o.static_mesh_import_data.combine_meshes = True; o.static_mesh_import_data.vertex_color_import_option = unreal.VertexColorImportOption.REPLACE; o.static_mesh_import_data.auto_generate_collision = False
    elif kind == 'person':
        o.mesh_type_to_import = unreal.FBXImportType.FBXIT_SKELETAL_MESH; o.import_as_skeletal = True; o.import_mesh = True; o.import_animations = False; o.create_physics_asset = False; o.skeletal_mesh_import_data.import_morph_targets = True; o.skeletal_mesh_import_data.vertex_color_import_option = unreal.VertexColorImportOption.REPLACE
    else: o.mesh_type_to_import = unreal.FBXImportType.FBXIT_ANIMATION; o.import_as_skeletal = True; o.import_mesh = False; o.import_animations = True; o.skeleton = skeleton
    return o
def tex(n):
    for e in ('.png', '.jpg'):
        f = os.path.join(SRC, 'tex', n + e)
        if os.path.exists(f):
            t = bring(f, ROOT + '/Tex')
            if t and (n.endswith('normal') or n.endswith('orm')): t.set_editor_property('srgb', False); t.set_editor_property('compression_settings', unreal.TextureCompressionSettings.TC_NORMALMAP if n.endswith('normal') else unreal.TextureCompressionSettings.TC_MASKS); EAL.save_loaded_asset(t)
            return t
def material(name, colour, normal=None, orm=None, rough=.6, masked=False):
    have = load(f'{ROOT}/Mat/{name}')
    if have: return have
    m = AT.create_asset(name, ROOT + '/Mat', unreal.Material, unreal.MaterialFactoryNew()); P = unreal.MaterialProperty
    def sample(t, y, kind): s = MEL.create_material_expression(m, unreal.MaterialExpressionTextureSample, -700, y); s.texture = t; s.sampler_type = kind; return s
    v = MEL.create_material_expression(m, unreal.MaterialExpressionVertexColor, -700, -220); x = MEL.create_material_expression(m, unreal.MaterialExpressionMultiply, -350, -100); MEL.connect_material_expressions(v, '', x, 'B')
    if colour: s = sample(colour, 0, unreal.MaterialSamplerType.SAMPLERTYPE_COLOR); MEL.connect_material_expressions(s, 'RGB', x, 'A')
    else: x.set_editor_property('const_a', 1.0)
    MEL.connect_material_property(x, '', P.MP_BASE_COLOR)
    if masked and colour: m.set_editor_property('blend_mode', unreal.BlendMode.BLEND_MASKED); m.set_editor_property('two_sided', True); MEL.connect_material_property(s, 'A', P.MP_OPACITY_MASK)
    if normal: MEL.connect_material_property(sample(normal, 250, unreal.MaterialSamplerType.SAMPLERTYPE_NORMAL), 'RGB', P.MP_NORMAL); m.set_editor_property('two_sided', True)
    if orm: o = sample(orm, 500, unreal.MaterialSamplerType.SAMPLERTYPE_MASKS); MEL.connect_material_property(o, 'G', P.MP_ROUGHNESS); MEL.connect_material_property(o, 'B', P.MP_METALLIC)
    else: r = MEL.create_material_expression(m, unreal.MaterialExpressionConstant, -350, 200); r.set_editor_property('r', rough); MEL.connect_material_property(r, '', P.MP_ROUGHNESS)
    for u in (unreal.MaterialUsage.MATUSAGE_SKELETAL_MESH, unreal.MaterialUsage.MATUSAGE_MORPH_TARGETS): MEL.set_base_material_usage(m, u) if hasattr(MEL, 'set_base_material_usage') else None
    MEL.recompile_material(m); EAL.save_loaded_asset(m); return m
def glowing():  # rune signs, crystals and blades that light up in their own colour
    have = load(f'{ROOT}/Mat/M_rune')
    if have: return have
    m = AT.create_asset('M_rune', ROOT + '/Mat', unreal.Material, unreal.MaterialFactoryNew()); v = MEL.create_material_expression(m, unreal.MaterialExpressionVertexColor, -700, 0); x = MEL.create_material_expression(m, unreal.MaterialExpressionMultiply, -350, 0); x.set_editor_property('const_b', 8.0); MEL.connect_material_expressions(v, '', x, 'A'); MEL.connect_material_property(x, '', unreal.MaterialProperty.MP_EMISSIVE_COLOR)
    for u in (unreal.MaterialUsage.MATUSAGE_SKELETAL_MESH, unreal.MaterialUsage.MATUSAGE_MORPH_TARGETS): MEL.set_base_material_usage(m, u) if hasattr(MEL, 'set_base_material_usage') else None
    MEL.recompile_material(m); EAL.save_loaded_asset(m); return m
def mat_for(slot, who=None):
    s = slot.split('.')[0].lower()
    if s.startswith('gear') or s == 'plain': return material('M_gear', tex('gear_color'), tex('gear_normal'), tex('gear_orm'))
    if s.startswith('stone'): return material('M_stone', tex('stone_color'), tex('stone_normal'), None, .85)
    if s.startswith('brick'): return material('M_brick', tex('brick_color'), tex('brick_normal'), None, .92)
    if s.startswith('glow'): return material('M_dark_arch', tex('brick_color'), tex('brick_normal'), None, 1)  # behind the arches; the game lights these like torches
    if s.startswith('sand'): return material('M_sand', tex('sand_color'), tex('sand_normal'), None, .95)
    if s.startswith('eyes'): return material('M_eyes_' + EYES.get(who, 'brown'), tex('eyes_' + EYES.get(who, 'brown')), None, None, .12)
    if s.startswith('rune'): return glowing()
    if s.startswith('teeth'): return material('M_teeth', tex('teeth'), None, None, .3)
    if s.startswith('lash'): return material('M_lash', tex('lash'), None, None, .7, True)
    return material(f'M_{s}_{who}', tex(f'{s}_{who}'), None, None, .45 if s == 'skin' else .55, s in ('hair', 'brow'))
def dress(mesh, who=None):
    skel = isinstance(mesh, unreal.SkeletalMesh); L = list(mesh.materials if skel else mesh.static_materials)
    for q in L: q.set_editor_property('material_interface', mat_for(str(q.material_slot_name if not skel else q.get_editor_property('material_slot_name')), who))
    mesh.set_editor_property('materials' if skel else 'static_materials', L); EAL.save_loaded_asset(mesh)

# ---- numbers: the game uses metres with y up; Unreal uses centimetres with z up
V = lambda p: unreal.Vector(p[0] * 100, p[2] * 100, p[1] * 100)
yaw = lambda r: -math.degrees(r)
MOOD = dict(day=(50, -40, 7.0, (1, .95, .86)), gold=(14, -60, 6.0, (1, .72, .45)), noon=(66, -30, 8.0, (1, .97, .9)), night=(38, 30, .35, (.55, .68, 1)), war=(26, -70, 6.5, (1, .8, .6)), dusk=(9, -60, 4.5, (1, .6, .35)), storm=(34, -40, 4.0, (.8, .85, 1)), sea=(48, -40, 6.5, (1, .96, .9)))
people = {}
def person(who):
    if who in people: return people[who]
    folder = f'{ROOT}/People/{who}'; mesh = bring(os.path.join(SRC, who, who + '.fbx'), folder, fbx('person')); dress(mesh, who); clips = {}
    for f in sorted(os.listdir(os.path.join(SRC, who))):
        if f.endswith('.fbx') and f != who + '.fbx': a = bring(os.path.join(SRC, who, f), folder, fbx('anim', mesh.skeleton)); clips[f[len(who) + 1:-4]] = a
    people[who] = (mesh, clips); return people[who]
def spawn(cls, at=(0, 0, 0), rot=(0, 0, 0), label=None):
    a = actors.spawn_actor_from_class(cls, V(at), unreal.Rotator(*rot)); a.set_actor_label(label) if label else None; return a
def spawn_mesh(mesh, at=(0, 0, 0), label=None): a = actors.spawn_actor_from_object(mesh, V(at)); a.set_actor_label(label or mesh.get_name()); return a
LIN = unreal.MovieSceneKeyInterpolation.LINEAR; STEP = unreal.MovieSceneKeyInterpolation.CONSTANT; UNIT = unreal.MovieSceneTimeUnit.DISPLAY_RATE
def key(ch, f, v, how=LIN): ch.add_key(unreal.FrameNumber(int(f)), float(v), 0.0, UNIT, how)
def move_track(bind, end, big=1):
    t = bind.add_track(unreal.MovieScene3DTransformTrack); s = t.add_section(); s.set_range(0, end); c = s.get_all_channels(); [key(q, 0, big) for q in c[6:9]]; return c
def prop(name): m = bring(os.path.join(SRC, 'props', name + '.fbx'), ROOT + '/Props', fbx('static')); dress(m); return m
def hold(actor, bone, name, q):
    # the person is still in the pose they were modelled in, so put the prop in its place in the world and then attach it to the hand
    x, y, z, w = q; o = spawn_mesh(prop(name), label=f'{actor.get_actor_label()}_{name}'); c = actor.skeletal_mesh_component; o.static_mesh_component.set_mobility(unreal.ComponentMobility.MOVABLE); o.set_actor_location_and_rotation(c.get_socket_location(bone), unreal.Quat(-x, y, -z, w).rotator(), False, False); R = unreal.AttachmentRule.KEEP_WORLD; o.attach_to_component(c, bone, R, R, R, False)

def scene(sid, S):
    path = f'{ROOT}/Scenes/{sid}'; levels.new_level(path + '_Level'); end = S['frames']
    for part in arena: spawn_mesh(part)
    el, az, power, col = MOOD.get(S['mood'], MOOD['day']); sun = spawn(unreal.DirectionalLight, (0, 60, 0), (0, -el, az), 'Sun'); L = sun.light_component; L.set_mobility(unreal.ComponentMobility.MOVABLE); L.set_intensity(power); L.set_light_color(unreal.LinearColor(*col, 1)); spawn(unreal.SkyAtmosphere, label='Sky'); sk = spawn(unreal.SkyLight, (0, 30, 0), label='SkyLight'); sk.light_component.set_mobility(unreal.ComponentMobility.MOVABLE); sk.light_component.set_editor_property('real_time_capture', True); spawn(unreal.ExponentialHeightFog, label='Haze')
    if S['mood'] == 'night' or S['gate']:
        for x, z in ((50, 6), (50, -6), (-45.2, -1.1)): spawn_mesh(prop('brazier'), (x, 0, z)); f = spawn(unreal.PointLight, (x, 1.9, z), label='Fire'); f.light_component.set_mobility(unreal.ComponentMobility.MOVABLE); f.light_component.set_intensity(9000); f.light_component.set_light_color(unreal.LinearColor(1, .45, .15, 1)); f.light_component.set_attenuation_radius(1800)
    for n, x, y, z in S.get('props', []): spawn_mesh(prop(n), (x, y, z))
    seq = AT.create_asset(sid, ROOT + '/Scenes', unreal.LevelSequence, unreal.LevelSequenceFactoryNew()); seq.set_display_rate(unreal.FrameRate(30, 1)); seq.set_playback_start(0); seq.set_playback_end(end)
    for k, P in S['people'].items():
        mesh, clips = person(P['who']); a = spawn_mesh(mesh, label=k)
        for hand, name in P['held'].items(): hold(a, 'grip' + hand, name, RIG[P['who']][hand + ('s' if name in ('parma', 'scutum', 'aspis') else '')])
        b = seq.add_possessable(a); c = move_track(b, end, S.get('scale', {}).get(k, 1)); first = P['pos'][0][0]
        if first > 0: key(c[2], 0, -5000, STEP)  # not in the scene yet: wait under the ground
        old = None; turn = 0
        for f, x, y, z, r in P['pos']:
            jump = old and math.hypot(x - old[0], z - old[1]) > .4
            d = yaw(r); turn = d if old is None else turn + (d - turn + 180) % 360 - 180
            for n, v in ((0, x * 100), (1, z * 100), (2, y * 100), (5, turn)):
                if jump: key(c[n], max(0, f - 1), last[n])
                key(c[n], f, v)
            old = (x, z); last = {0: x * 100, 1: z * 100, 2: y * 100, 5: turn}
        if P['last'] < end - 1: key(c[2], P['last'], P['pos'][-1][2] * 100, STEP); key(c[2], P['last'] + 1, -5000, STEP)
        t = b.add_track(unreal.MovieSceneSkeletalAnimationTrack)
        for i, (f, clip) in enumerate(P['clips']):
            if clip not in clips: unreal.log_warning(f'{sid}: {k} has no move {clip}'); continue
            s = t.add_section(); s.set_range(f, P['clips'][i + 1][0] if i + 1 < len(P['clips']) else end); s.params.animation = clips[clip]
    if S['gate']:
        g = spawn_mesh(prop('portcullis'), (55.9, 5.6, 0)); g.static_mesh_component.set_mobility(unreal.ComponentMobility.MOVABLE); c = move_track(seq.add_possessable(g), end); key(c[0], 0, 5590); key(c[1], 0, 0); key(c[5], 0, -90); [key(c[2], f, y * 100) for f, y in S['gate']]
    if S['beasts']:
        lion = bring(os.path.join(SRC, 'props', 'lion.fbx'), ROOT + '/Props', fbx('person')); dress(lion)
        for path_ in S['beasts']:
            c = move_track(seq.add_possessable(spawn_mesh(lion, label='Lion')), end)
            for f, x, z, r in path_: key(c[0], f, x * 100); key(c[1], f, z * 100); key(c[2], f, 0); key(c[5], f, yaw(r))
    cuts = seq.add_track(unreal.MovieSceneCameraCutTrack)
    for i, s in enumerate(S['shots']):
        c0, l0, c1, l1, fov = s['cam']; cam = spawn(unreal.CineCameraActor, c0, label=f'Shot_{i + 1:02d}'); cc = cam.get_cine_camera_component(); fb = cc.filmback; fb.sensor_width = 23.76; fb.sensor_height = 13.365; cc.set_editor_property('filmback', fb); cc.set_editor_property('current_focal_length', 13.365 / 2 / math.tan(math.radians(fov) / 2)); cc.set_editor_property('current_aperture', 4.0 if fov < 40 else 11.0)
        fs = cc.focus_settings; fs.focus_method = unreal.CameraFocusMethod.MANUAL; fs.manual_focus_distance = 100 * math.dist(c0, l0); cc.set_editor_property('focus_settings', fs); b = seq.add_possessable(cam); ch = move_track(b, end)
        a0 = 0
        for f, c_, l_ in ((s['f'], c0, l0), (s['end'], c1, l1)):
            p = V(c_); r = unreal.MathLibrary.find_look_at_rotation(p, V(l_)); y_ = r.yaw if f == s['f'] else a0 + (r.yaw - a0 + 180) % 360 - 180; a0 = y_
            for q, v in zip(ch[:6], (p.x, p.y, p.z, 0, r.pitch, y_)): key(q, f, v)
        cut = cuts.add_section(); cut.set_range(s['f'], s['end']); cut.set_camera_binding_id(seq.get_binding_id(b))
        if s['say']: seq.add_marked_frame(unreal.MovieSceneMarkedFrame(frame_number=unreal.FrameNumber(s['f'] * 800), label=s['say'][1][:60]))
    EAL.save_loaded_asset(seq); levels.save_current_level(); unreal.log(f'Sand and Crown: {sid} is ready, {len(S["shots"])} shots')

m = bring(os.path.join(SRC, 'colosseum.fbx'), ROOT + '/Arena', fbx('static')); dress(m); arena = [m]
with unreal.ScopedSlowTask(len(D), 'Building the story scenes') as bar:
    bar.make_dialog(True)
    for sid, S in D.items():
        if bar.should_cancel(): break
        bar.enter_progress_frame(1, sid); scene(sid, S)
