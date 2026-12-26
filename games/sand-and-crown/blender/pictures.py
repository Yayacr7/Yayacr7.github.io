# Blender pictures of the finished models. python pictures.py ALL ARENA PROPS OUT which
import bpy, sys, os, math, json, numpy as np, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import anim
from human import BONES
from mathutils import Matrix, Vector
A, AR, PR, OUT, which = sys.argv[1:6]; J = json.load(open(A + '/joints.json'))
ar = json.load(open(AR + '/arena.json')); sc = None
def open_arena(lit=.03):  # lit: how bright the torches behind the arches are
    global sc; bpy.ops.wm.open_mainfile(filepath=AR + '/colosseum.blend'); sc = bpy.context.scene; bpy.data.objects['hypo'].hide_render = True; bpy.data.materials['glow'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = lit
def empty():
    global sc; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def who(n, clip, t, at, turn, held=(), face=None):  # turn: degrees, 0 = facing the camera side (-Y)
    with bpy.data.libraries.load(f'{A}/{n}.blend') as (s, d): d.objects = [o for o in s.objects]
    obs = [o for o in d.objects if o]; rig = next(o for o in obs if o.type == 'ARMATURE')
    for o in obs: sc.collection.objects.link(o)
    dur, fn, _ = anim.C[clip]; r = anim.Rig(J[n]); R, T, Pw = r.solve(fn(dur * t)); q = anim.quats(R[None])[0]
    for i, (b, p) in enumerate(BONES): pb = rig.pose.bones[b]; pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = q[i]
    rig.pose.bones['hips'].location = T; M = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, 'Z'); rig.matrix_world = M
    for o in obs:
        if o.type == 'MESH' and o.data.shape_keys and face:
            for k, v in face.items():
                if k in o.data.shape_keys.key_blocks: o.data.shape_keys.key_blocks[k].value = v
    G = {}
    for i, (b, p) in enumerate(BONES): G[b] = R[i] if p is None else G[p] @ R[i]
    for S, pn in held:
        with bpy.data.libraries.load(PR + '/props.blend') as (s, d): d.objects = [pn]
        o = d.objects[0]; sc.collection.objects.link(o); jj = r.J; dr = anim.nz(jj['fingA'+S] - jj['hand'+S]); row = anim.nz(jj['row'+S]); dr = anim.nz(dr - row * (dr @ row)); k = -1 if pn in SH else 1
        B = np.stack([np.cross(dr, row) * k, dr * k, row], 1)
        W = G['hand'+S] @ B; m = Matrix([list(W[0]) + [0], list(W[1]) + [0], list(W[2]) + [0], [0, 0, 0, 1]]); o.matrix_world = M @ Matrix.Translation(Pw['grip'+S]) @ m
SH = ('parma', 'scutum', 'aspis')
def crowd(n=9000):
    random.seed(4); V = []; F = []; C = []
    def pt(d, th):
        c, s = math.cos(th), math.sin(th); a, b = ar['A'], ar['B']; nx, ny = c / a, s / b; l = math.hypot(nx, ny); return a * c + nx / l * d, b * s + ny / l * d, math.atan2(ny, nx)
    pal = [(.45, .38, .27), (.5, .46, .38), (.55, .12, .08), (.6, .4, .12), (.2, .28, .4), (.35, .4, .22), (.5, .3, .2), (.42, .3, .16)]
    for _ in range(n):
        d, z, k = random.choice(ar['seats']); th = random.random() * 2 * math.pi; x, y, a = pt(d, th)
        if abs(th - math.pi / 2) < .16 and k == 0: continue
        if k == 0 and (abs(math.sin(th)) < .09): continue
        if any(g[0] == k and g[1] <= math.degrees(th) < g[2] for g in ar.get('gaps', [])): continue
        u = random.random(); col = random.choice(pal); sk = random.choice([(.55, .36, .24), (.42, .26, .16), (.25, .14, .08), (.65, .45, .32)]); h = .75 + .5 * (u > .6); up = u > .85
        def blob(cx, cy, z0, z1, r0, r1, c):
            i = len(V)
            for zz, rr in ((z0, r0), (z1, r1)):
                for q in range(6): e = q * math.pi / 3; V.append((cx + rr * math.cos(e), cy + rr * math.sin(e), zz)); C.append(c)
            F.extend([(i + q, i + (q + 1) % 6, i + 6 + (q + 1) % 6, i + 6 + q) for q in range(6)]); F.append(tuple(i + 6 + q for q in range(6)))
        blob(x, y, z, z + h, .24, .19, col); blob(x, y, z + h + .02, z + h + .26, .09, .10, sk)
        if up:
            for s in (-1, 1): ax, ay = x - math.sin(a) * .24 * s, y + math.cos(a) * .24 * s; blob(ax, ay, z + h - .1, z + h + .5, .06, .04, sk)
    me = bpy.data.meshes.new('crowd'); me.from_pydata(V, [], F); ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.concatenate([np.array(C), np.ones((len(C), 1))], 1).ravel()); m = bpy.data.materials.new('crowd'); m.use_nodes = True; nt = m.node_tree; v = nt.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'Col'; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .85; nt.links.new(v.outputs[0], b.inputs['Base Color']); me.materials.append(m); o = bpy.data.objects.new('crowd', me); sc.collection.objects.link(o)
def sky(el=28, az=-120, s=.16, sun=3.2):
    for o in [o for o in bpy.data.objects if o.type in ('LIGHT', 'CAMERA')]: bpy.data.objects.remove(o)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree; g = n.nodes.new('ShaderNodeTexCoord'); r = n.nodes.new('ShaderNodeValToRGB'); x = n.nodes.new('ShaderNodeSeparateXYZ'); n.links.new(g.outputs['Generated'], x.inputs[0]); n.links.new(x.outputs[2], r.inputs[0]); n.links.new(r.outputs[0], n.nodes['Background'].inputs[0]); e = r.color_ramp.elements; e[0].position = .0; e[0].color = (.95, .70, .45, 1); e[1].position = .6; e[1].color = (.10, .27, .62, 1); q = e.new(.16); q.color = (.62, .66, .72, 1); n.nodes['Background'].inputs[1].default_value = .75
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = sun; l.angle = .012; l.color = (1, .84, .62); o = bpy.data.objects.new('sun', l); a, b = math.radians(el), math.radians(az); d = Vector((math.cos(b) * math.cos(a), math.sin(b) * math.cos(a), math.sin(a))); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(o)
def cam(loc, tgt, lens, res, samples, f=None, focus=None):
    c = bpy.data.cameras.new('c'); c.lens = lens; c.clip_end = 3000; o = bpy.data.objects.new('c', c); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); sc.camera = o
    if f: c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = (Vector(focus or tgt) - Vector(loc)).length
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.render.resolution_x, sc.render.resolution_y = res; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
def shoot(n): sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 90; sc.render.filepath = f'{OUT}/{n}.jpg'; bpy.ops.render.render(write_still=True); print('shot', n, flush=True)
S = float(os.environ.get('Q', 1)); R = lambda w, h: (int(w * S), int(h * S)); N = int(40 * S) + 4
if which == 'arena':
    open_arena(); crowd(); sky(47, -150, sun=3.6)
    who('cassia', 'atk1', 0, (-1.3, -12, 0), 150, [('R', 'gladius'), ('L', 'parma')]); who('ferrox', 'raise', .3, (-2.3, -7.2, 0), 10, [('R', 'longsword')])
    cam((-2.9, -15.6, 1.2), (-.9, 0, 5.2), 25, R(1600, 900), N, 4, (-1.3, -12, 1.2)); shoot('colosseum_inside')
if which == 'out': open_arena(1.0); sky(9, 200, sun=2.2); n = sc.world.node_tree.nodes; e = next(x for x in n if x.type == 'VALTORGB').color_ramp.elements; e[0].color = (1, .36, .12, 1); e[1].color = (.62, .22, .16, 1); e[2].color = (.16, .17, .27, 1); cam((4, -214, 2.6), (-2, 0, 27), 24, R(1500, 1000), N); shoot('colosseum_outside')
if which == 'air': open_arena(); crowd(); sky(40, -150, sun=3.4); cam((62, -78, 58), (-6, 10, 10), 24, R(1600, 900), N); shoot('colosseum_above')
if which == 'box':
    open_arena(); crowd(3500); sky(34, -70); z = ar['box']['z']; tx, ty, tz = ar['box']['throne']; who('valerius', 'sitbored', .2, (tx, ty - .1, tz), 0); who('guard', 'spearstand', 0, (-2.7, ty - 1.9, z + .02), 0, [('R', 'spear')]); who('guard', 'spearstand', .5, (2.9, ty - 1.9, z + .02), 0, [('R', 'spear')]); cam((-2.4, ty - 8.2, z + 1.7), (0.1, ty, z + 1.9), 30, R(1600, 900), N); shoot('emperors_box')
if which in ('cast1', 'cast2'):
    empty(); sky(30, -125, sun=2.6); me = bpy.data.meshes.new('f'); me.from_pydata([(-30, -30, 0), (30, -30, 0), (30, 6, 0), (-30, 6, 0), (30, 7, 16), (-30, 7, 16)], [], [(0, 1, 2, 3), (3, 2, 4, 5)]); m = bpy.data.materials.new('f'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.34, .22, .13, 1); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .95; me.materials.append(m); o = bpy.data.objects.new('f', me); sc.collection.objects.link(o)
    L = dict(cast1=[('nilo', 'crossed', .1, ()), ('zaria', 'spearstand', .2, [('R', 'spear')]), ('cassia', 'idle', .2, [('R', 'gladius'), ('L', 'parma')]), ('bastian', 'crossed', .3, ()), ('titus', 'talk', .2, ()), ('valerius', 'point', .5, ()), ('ferrox', 'stand', .4, [('R', 'longsword')]), ('lucan', 'stand', .7, ())], cast2=[('murmillo', 'idle', .1, [('R', 'gladius'), ('L', 'scutum')]), ('secutor', 'block', .1, [('R', 'gladius'), ('L', 'scutum')]), ('thraex', 'idle', .5, [('R', 'gladius'), ('L', 'parma')]), ('retiarius', 'idle', .7, [('R', 'trident')]), ('hoplo', 'thrust', .45, [('R', 'spear'), ('L', 'aspis')]), ('archer', 'bowhold', .1, [('L', 'bow')]), ('amazon', 'atk1', .27, [('R', 'gladius'), ('L', 'aspis')]), ('guard', 'spearstand', .1, [('R', 'spear'), ('L', 'scutum')])])[which]
    for i, (n, c, t, h) in enumerate(L): who(n, c, t, ((i - 3.5) * 1.06, .5 * ((i % 2) == 1), 0), -(i - 3.5) * 3 , h)
    cam((0, -11.5, 1.5), (0, 0, .98), 44, R(1800, 720), N); shoot(which)
