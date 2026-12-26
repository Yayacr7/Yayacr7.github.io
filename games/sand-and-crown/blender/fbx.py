# python fbx.py CHAR_DIR PROPS_BLEND ARENA_BLEND SCENES_JSON OUT WHO|props|arena : FBX files for Unreal Engine (made in Blender)
import bpy, sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
chars, props, arena, scenes, out, what = sys.argv[1:7]; os.makedirs(out, exist_ok=True); D = json.load(open(scenes))
KW = dict(use_selection=True, apply_unit_scale=True, apply_scale_options='FBX_SCALE_NONE', axis_forward='-Z', axis_up='Y', add_leaf_bones=False, use_armature_deform_only=False, mesh_smooth_type='FACE', path_mode='STRIP', bake_anim_simplify_factor=0, colors_type='LINEAR')
def save(obs, path, **k):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]; bpy.ops.export_scene.fbx(filepath=path, **{**KW, **k})
if what == 'props':
    bpy.ops.wm.open_mainfile(filepath=props); os.makedirs(out + '/props', exist_ok=True); used = {h for s in D.values() for p in s['people'].values() for h in p['held'].values()} | {q[0] for s in D.values() for q in s.get('props', [])} | {'portcullis', 'brazier'}; n = 0
    for o in list(bpy.data.objects):
        if o.type == 'MESH' and o.name in used: o.location = (0, 0, 0); save([o], f'{out}/props/{o.name}.fbx', object_types={'MESH'}, bake_anim=False); n += 1
    for k in ('lion',): r = bpy.data.objects[k + '_rig']; r.location = (0, 0, 0); save([r, bpy.data.objects[k]], f'{out}/props/{k}.fbx', object_types={'MESH', 'ARMATURE'}, bake_anim=False); n += 1
    print('props', n, 'missing', used - {f[:-4] for f in os.listdir(out + '/props')})
elif what == 'arena': bpy.ops.wm.open_mainfile(filepath=arena); m = [o for o in bpy.data.objects if o.type == 'MESH' and not o.hide_render]; save(m, out + '/colosseum.fbx', object_types={'MESH'}, bake_anim=False); print('arena', len(m), 'meshes', sum(len(o.data.polygons) for o in m), 'faces')
else:
    import anim; from human import BONES
    J = json.load(open(chars + '/joints.json'))[what]; bpy.ops.wm.open_mainfile(filepath=f'{chars}/{what}.blend'); rig = bpy.data.objects['rig']; kids = [o for o in bpy.data.objects if o.parent == rig and o.type == 'MESH']; d = f'{out}/{what}'; os.makedirs(d, exist_ok=True)
    save([rig] + kids, f'{d}/{what}.fbx', object_types={'MESH', 'ARMATURE'}, bake_anim=False, use_mesh_modifiers=False)
    want = sorted({c for s in D.values() for p in s['people'].values() if p['who'] == what for _, c in p['clips']}); R = anim.Rig(J); sc = bpy.context.scene; sc.render.fps = 30; rig.animation_data_create()
    for c in want:
        dur, fn, loop = anim.C[c]; k = max(2, round(dur * 30)); fr = [R.solve(fn((dur * i / k) % dur if loop else dur * i / k)) for i in range(k + 1)]; Q = anim.quats(np.array([f[0] for f in fr])); act = bpy.data.actions.new(c); rig.animation_data.action = act
        for i in range(k + 1):
            for j, (b, _) in enumerate(BONES): pb = rig.pose.bones[b]; pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = Q[i, j]; pb.keyframe_insert('rotation_quaternion', frame=i)
            rig.pose.bones['hips'].location = fr[i][1]; rig.pose.bones['hips'].keyframe_insert('location', frame=i)
        if not loop: [rig.pose.bones[b].keyframe_insert('rotation_quaternion', frame=k + 600) for b, _ in BONES]; rig.pose.bones['hips'].keyframe_insert('location', frame=k + 600); k += 600  # hold the last pose
        sc.frame_start = 0; sc.frame_end = k; save([rig], f'{d}/{what}_{c}.fbx', object_types={'ARMATURE'}, bake_anim=True, bake_anim_use_all_actions=False, bake_anim_use_nla_strips=False, bake_anim_force_startend_keying=True, bake_anim_simplify_factor=0 if loop else .01)
        rig.animation_data.action = None
    print(what, len(want), 'moves')
