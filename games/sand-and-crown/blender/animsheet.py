import sys, json, bpy, math, numpy as np, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import anim, chars
from human import BONES
from mathutils import Matrix, Quaternion
src, who, out = sys.argv[1:4]; clips = sys.argv[4].split(',')
J = json.load(open(src + '/joints.json'))[who]; bpy.ops.wm.open_mainfile(filepath=f'{src}/{who}.blend'); rig = bpy.data.objects['rig']; r = anim.Rig(J); sc = bpy.context.scene
kids = [o for o in bpy.data.objects if o.parent == rig]; n = 0; 
gw = None
for ci, c in enumerate(clips):
    dur, fn, loop = anim.C[c]
    for k in range(5):
        R, T, _ = r.solve(fn(dur * k / (5 if loop else 4))); q = anim.quats(R[None])[0]
        for i, (b, p) in enumerate(BONES): pb = rig.pose.bones[b]; pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = q[i]
        rig.pose.bones['hips'].location = T; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); a = math.radians(-35); M = Matrix.Translation((k * 1.9, 0, -ci * 2.35)) @ Matrix.Rotation(a, 4, 'Z')
        for o in kids:
            if o.name in ('teeth', 'lash', 'brow'): continue
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); x = bpy.data.objects.new('i', me); x.matrix_world = M; sc.collection.objects.link(x)
        J2 = r.J; g = _['gripR']; h = anim.fr(J2['fingAR'] - J2['handR'], J2['rowR']); Rg = np.eye(3)
        G = {}; 
        for i, (b, p) in enumerate(BONES): G[b] = R[i] if p is None else G[p] @ R[i]
        for S, L, cc in (('R', .7, (.9, .9, 1)), ('L', .45, (1, .2, .1))):
            u = G['hand' + S] @ anim.nz(J2['row' + S]); p0 = _['grip' + S]; m = bpy.data.meshes.new('s'); s_ = np.cross(u, [0, 0, 1.01]) * .02; m.from_pydata([p0 - u*.08 - s_, p0 - u*.08 + s_, p0 + u * L + s_, p0 + u * L - s_], [], [(0, 1, 2, 3)]); mt = bpy.data.materials.new('s'); mt.diffuse_color = (*cc, 1); m.materials.append(mt); x = bpy.data.objects.new('s', m); x.matrix_world = M; sc.collection.objects.link(x)
for o in kids: o.hide_render = True
sc.render.engine = 'CYCLES'; sc.cycles.samples = 4; sc.cycles.use_denoising = True; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.7, .72, .75, 1); l = bpy.data.lights.new('s', 'SUN'); l.energy = 3; o = bpy.data.objects.new('s', l); o.rotation_euler = (.7, .4, 0); sc.collection.objects.link(o)
N = len(clips); c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(9.8, 2.35 * N * 1.0); o = bpy.data.objects.new('c', c); o.location = (3.8, -20, 1.05 - (N - 1) * 1.175); o.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(o); sc.camera = o; k = 900 / 9.8; sc.render.resolution_x = 900; sc.render.resolution_y = int(2.35 * N * k); c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = 9.8; sc.render.filepath = out; bpy.ops.render.render(write_still=True)
