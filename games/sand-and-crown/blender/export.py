# Turns the .blend files into web files. python export.py KIND SRC DST names...
#   KIND = char (one .glb per name) | scene (whole file) | anims
import bpy, sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
kind, src, dst = sys.argv[1:4]; os.makedirs(dst, exist_ok=True)
def plain():  # materials keep only their name; the game gives them their pictures
    for m in bpy.data.materials:
        m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); b = nt.nodes.new('ShaderNodeBsdfPrincipled'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(b.outputs[0], o.inputs[0])
def glb(path): bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_image_format='NONE', export_animations=False, export_morph=True, export_morph_normal=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_yup=True, export_skins=True, export_lights=False, export_cameras=False, export_extras=True)
if kind == 'char':
    for n in sys.argv[4:]: bpy.ops.wm.open_mainfile(filepath=f'{src}/{n}.blend'); plain(); glb(f'{dst}/{n}.glb'); print(n, os.path.getsize(f'{dst}/{n}.glb') // 1024, 'KB', flush=True)
elif kind == 'scene':
    f = sys.argv[4]; keep = sys.argv[5].split(',') if len(sys.argv) > 5 else None; bpy.ops.wm.open_mainfile(filepath=src); plain()
    if keep:
        for o in list(bpy.data.objects):
            if o.name not in keep: bpy.data.objects.remove(o)
    glb(f'{dst}/{f}.glb'); print(f, os.path.getsize(f'{dst}/{f}.glb') // 1024, 'KB')
else:
    import anim; from human import BONES
    J = json.load(open(src))['cassia']; FPS = 24; B = anim.bake(J, FPS); H = J['hips'][2]; meta = {'fps': FPS, 'bones': [b for b, _ in BONES], 'clips': {}}; Q = []; off = 0
    for n, (dur, R, T, loop) in B.items():
        q = anim.quats(R); f, k, _ = q.shape; q = np.stack([q[..., 1], q[..., 2], q[..., 3], q[..., 0]], -1); a = np.concatenate([np.round(q.reshape(f, -1) * 32767), np.round(T / H * 16000)], 1).astype('<i2'); meta['clips'][n] = [off, f, round(dur, 3), int(loop)]; off += a.size; Q.append(a.ravel())
    np.concatenate(Q).tofile(dst + '/anims.bin'); json.dump(meta, open(dst + '/anims.json', 'w'), separators=(',', ':')); print('anims', len(B), off * 2 // 1024, 'KB')
