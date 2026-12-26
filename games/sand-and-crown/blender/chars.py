# Builds the cast in Blender: body, face, eyes, hair and armour on one skeleton.
#   python chars.py OUT [names|all] [render]
import bpy, sys, os, math, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import human as H, cast as C, gear as G, heroes
from human import BI, BONES, W0, TEX
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image, ImageFilter
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'; WHO = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] != 'all' else list(C.CAST); RENDER = 'render' in sys.argv
os.makedirs(OUT + '/tex', exist_ok=True)
def new_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name, img=None, alpha=False, gearmaps=False, rough=.6, metal=0, vcol=True, sss=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    tex = None
    if img:
        tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(img, check_existing=True)
    if vcol:
        a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
        if tex:
            mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; nt.links.new(tex.outputs['Color'], mx.inputs[6]); nt.links.new(a.outputs['Color'], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
        else: nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    elif tex: nt.links.new(tex.outputs['Color'], b.inputs['Base Color'])
    if alpha and tex: nt.links.new(tex.outputs['Alpha'], b.inputs['Alpha'])
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.012, .005, .003); b.inputs['Subsurface Scale'].default_value = 1
    if gearmaps:
        for f, kind in (('gear_normal.png', 'n'), ('gear_orm.png', 'o')):
            t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(OUT + '/tex/' + f, check_existing=True); t.image.colorspace_settings.name = 'Non-Color'
            if kind == 'n': nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
            else: s = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(t.outputs['Color'], s.inputs['Color']); nt.links.new(s.outputs[1], b.inputs['Roughness']); nt.links.new(s.outputs[2], b.inputs['Metallic'])
    return m
def obj(name, V, F, UVs, col, W, material, smooth=True, keys=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], F); 
    u = me.uv_layers.new(name='UV'); u.data.foreach_set('uv', np.concatenate(UVs).ravel())
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.concatenate([col, np.ones((len(V), 1))], 1).ravel()); me.color_attributes.active_color = ca
    me.polygons.foreach_set('use_smooth', np.ones(len(F), bool) if smooth is True else np.array(smooth)); me.materials.append(material); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    W = np.where(W < .02, 0, W); W = W / np.maximum(W.sum(1), 1e-9)[:, None]
    for i, (b, _) in enumerate(BONES):
        nz = np.flatnonzero(W[:, i] > 0)
        if len(nz):
            g = o.vertex_groups.new(name=b)
            q = np.round(W[nz, i], 2)
            for w in np.unique(q): g.add([int(k) for k in nz[q == w]], float(w), 'REPLACE')
    if keys:
        o.shape_key_add(name='Basis')
        
        for k, VV in keys.items(): sk = o.shape_key_add(name=k); sk.data.foreach_set('co', VV.ravel()); sk.value = 0
    return o
def skin_tex(name, r):
    im = Image.open(TEX + 'skin_' + r['skin'] + '.jpg').convert('RGB').resize((1024, 1024) if r['hi'] else (512, 512), Image.LANCZOS); a = np.asarray(im).astype(float) / 255
    g = a.mean(2, keepdims=True); a = a * np.array(r['tone']); n = a.shape[0]
    a = np.clip(a, 0, 1); p = f'{OUT}/tex/skin_{name}.png'; Image.fromarray((a * 255).astype(np.uint8)).save(p); return p
def hair_tex(name, r):
    im = Image.open(TEX + 'hair_' + r['hair'] + '.png').convert('RGBA').resize((1024, 1024), Image.LANCZOS); a = np.asarray(im).astype(float) / 255; L = a[..., :3].mean(2); k = a[..., 3] > .4; mu = L[k].mean(); v = np.clip(1 + (L - mu) / max(mu, .08) * .55, .25, 2.2)
    c = np.clip(np.array(r['haircol']) * v[..., None], 0, 1); p = f'{OUT}/tex/hair_{name}.png'; Image.fromarray((np.concatenate([c, a[..., 3:]], 2) * 255).astype(np.uint8)).save(p); return p
def ao(V, N, bvh, n=28, dist=.35, lift=.004):
    rng = np.random.default_rng(1); d = rng.standard_normal((n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; o = np.zeros(len(V))
    for i in range(len(V)):
        nn = N[i]; p = V[i] + nn * lift; hit = 0
        for q in d:
            if q @ nn < 0: q = -q
            h = bvh.ray_cast(Vector(p), Vector(q), dist)
            if h[0] is not None: hit += 1 - .6 * h[3] / dist
        o[i] = 1 - hit / n
    return np.clip(.25 + .85 * o, .2, 1)
def armature(J):
    ad = bpy.data.armatures.new('rig'); ob = bpy.data.objects.new('rig', ad); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; bpy.ops.object.mode_set(mode='EDIT')
    for b, p in BONES:
        e = ad.edit_bones.new(b); e.head = J[b]; e.tail = Vector(J[b]) + Vector((0, .05, 0)); e.roll = 0
        if p: e.parent = ad.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT'); return ob
def build(name):
    r = C.CAST[name]; new_scene(); P = H.build(r); V0 = H.conv(P); fl = V0[:H.NB, 2].min(); sh = np.array([0, 0, -fl]); V0 = V0 + sh; J = {k: (v + sh if not k.startswith(('palm', 'row')) else v) for k, v in H.skeleton(P).items()}
    if r['hi']:
        k = (H.FV < H.NB).all(1); F = [tuple(int(i) for i in f) if f[3] != f[0] else tuple(int(i) for i in f[:3]) for f in H.FV[k]]; FUv = [H.UV[u] if f[3] != f[0] else H.UV[u[:3]] for f, u in zip(H.FV[k], H.FU[k])]; V = V0[:H.NB]; W = W0[:H.NB]
    else:
        px = H.Proxy('body_male1591' if r['sex'] == 'male' else 'body_female1605'); V = H.conv(px.fit(P)) + sh; F, U = px.faces(); F = [tuple(int(i) for i in f) for f in F]; FUv = [px.uv[list(u)] for u in U]; W = px.weights(W0)
    b = G.Body(V, F, W, J, P); C.OUT[r['out']](b); geo = b.geo; GV = np.vstack(geo.V)
    bvh = BVHTree.FromPolygons([Vector(v) for v in np.vstack([V, GV])], [f for f in F if not all(b.hide[i] for i in f)] + [tuple(i + len(V) for i in f) for f in geo.F])
    vis = [(f, u) for f, u in zip(F, FUv) if not all(b.hide[i] for i in f)]
    if r.get('rock'): vis = list(zip(F, FUv))[:1]
    F2, U2 = zip(*vis); used = np.unique(np.concatenate([np.array(f) for f in F2])); ix = -np.ones(len(V), int); ix[used] = np.arange(len(used)); F2 = [tuple(int(ix[i]) for i in f) for f in F2]
    N = b.N; a = ao(V[used], N[used], bvh, 20 if r['hi'] else 28); face = (b.headw[used] > .6); a = np.where(face, .35 + .65 * a, a); a = np.clip(a * 1.12, 0, 1); col = np.stack([a ** .8, a, a * (.97 + .03 * a)], 1)
    keys = None
    if r['hi']:
        E = {k: H.conv(H.expr(P, k)) + sh for k in H.EXPR}; keys = {k: e[:H.NB][used] for k, e in E.items()}
    objs = [] if r.get('rock') else [obj('skin', V[used], F2, U2, col, W[used], mat('skin', heroes.marks(skin_tex(name, r), r, b, V, F, FUv), rough=.5, sss=.25), keys=keys)]
    GN = G.vnorm(GV, geo.F); ga = ao(GV, GN, bvh, 18 if r['hi'] else 24, .3); gc = np.vstack(geo.C) * ga[:, None]
    objs.append(obj('gear', GV, geo.F, geo.U, gc, np.vstack(geo.W), mat('gear', OUT + '/tex/gear_color.png', gearmaps=True), smooth=geo.smooth))
    if b.rune.n: RV = np.vstack(b.rune.V); m_ = mat('rune'); p_ = m_.node_tree.nodes['Principled BSDF']; a_ = [n for n in m_.node_tree.nodes if n.type == 'VERTEX_COLOR'][0]; m_.node_tree.links.new(a_.outputs['Color'], p_.inputs['Emission Color']); p_.inputs['Emission Strength'].default_value = 3; objs.append(obj('rune', RV, b.rune.F, b.rune.U, np.vstack(b.rune.C), np.vstack(b.rune.W), m_))
    def prox(f, nm, material, keyed=True, colr=1.0):
        px = H.Proxy(f); v = H.conv(px.fit(P)) + sh; f_, u_ = px.faces(); ks = {k: H.conv(px.fit(H.expr(P, k))) + sh for k in H.EXPR} if keyed and r['hi'] else None
        w = px.weights(W0)
        if nm == 'eyes': q = [i for i, t in enumerate(u_) if not (px.uv[list(t)][:, 0].mean() > .85 and px.uv[list(t)][:, 1].mean() < .15)]; f_, u_ = [f_[i] for i in q], [u_[i] for i in q]
        if nm == 'teeth': yc = v[:, 1].min() + .026; q = [i for i, t in enumerate(f_) if v[list(t)][:, 1].mean() < yc]; f_, u_ = [f_[i] for i in q], [u_[i] for i in q]
        if nm == 'hair': w2 = np.zeros_like(w); w2[:, BI['head']] = 1; low = np.clip((J['neck'][2] + .06 - v[:, 2]) / .12, 0, 1)[:, None]; w2 = w2 * (1 - low * .85); w2[:, BI['chest']] += low[:, 0] * .85; w = w2
        cc = np.ones((len(v), 3)) * colr
        if nm == 'hair': aa = ao(v, G.vnorm(v, f_), bvh, 12, .1); cc = cc * (.55 + .45 * aa)[:, None]
        return obj(nm, v, [tuple(int(i) for i in q) for q in f_], [px.uv[list(q)] for q in u_], cc, w, material, keys=ks)
    ep = f"{OUT}/tex/eyes_{r['eyes']}.png"
    if not os.path.exists(ep): heroes.eyes(r['eyes']).resize((256, 256), Image.LANCZOS).save(ep)
    if r['out'] not in ('ferrox', 'murmillo', 'secutor', 'hoplo', 'amazon', 'golem', 'brute'): objs.append(prox('eyes_high-poly' if r['hi'] else 'eyes_low-poly', 'eyes', mat('eyes', ep, rough=.08), keyed=False))
    elif r['out'] in ('hoplo', 'amazon'): objs.append(prox('eyes_low-poly', 'eyes', mat('eyes', ep, rough=.08), keyed=False))
    if r['hi'] and r['out'] != 'ferrox':
        bp = f'{OUT}/tex/brow_{name}.png'; im = np.asarray(Image.open(TEX + f"eyebrows_{r['brow']}.png").convert('RGBA').resize((256, 256), Image.LANCZOS)).astype(float) / 255; im[..., :3] = np.array(r.get('browcol', r['haircol'])) * .75; Image.fromarray((im * 255).astype(np.uint8)).save(bp)
        objs.append(prox('eyebrows_' + r['brow'], 'brow', mat('brow', bp, alpha=True, rough=.8)))
        lp = f'{OUT}/tex/lash.png'; Image.open(TEX + 'eyelashes_eyelashes01.png').convert('RGBA').resize((256, 256), Image.LANCZOS).save(lp); objs.append(prox('eyelashes_eyelashes01', 'lash', mat('lash', lp, alpha=True, rough=.8), colr=.2))
        tp = f'{OUT}/tex/teeth.png'; Image.open(TEX + 'teeth_teeth_base.png').convert('RGB').resize((256, 256), Image.LANCZOS).save(tp); objs.append(prox('teeth_teeth_shape01', 'teeth', mat('teeth', tp, rough=.3), colr=.8))
        if r['hair']: objs.append(prox('hair_' + r['hair'], 'hair', mat('hair', hair_tex(name, r), alpha=True, rough=.55), keyed=False))
    rig = armature(J)
    for o in objs: o.parent = rig; m = o.modifiers.new('rig', 'ARMATURE'); m.object = rig
    tri = {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs}; print(name, 'tris', sum(tri.values()), tri, 'height', round(V[:, 2].max(), 2), flush=True)
    return rig, objs, J, r
def studio(res=(900, 1100), samples=48, bg=(.05, .045, .04)):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = res; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree; e = n.nodes.new('ShaderNodeTexEnvironment'); p = bpy.utils.resource_path('LOCAL') + '/datafiles/studiolights/world/sunset.exr'; e.image = bpy.data.images.load(p); n.links.new(e.outputs[0], n.nodes['Background'].inputs[0]); n.nodes['Background'].inputs[1].default_value = .55; sc.render.film_transparent = False
    def area(loc, e_, size, col, tgt=(0, 0, 1.2)):
        l = bpy.data.lights.new('a', 'AREA'); l.energy = e_; l.size = size; l.color = col; o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
    area((-2.2, -2.8, 3.0), 210, 1.4, (1, .9, .78)); area((2.6, 1.8, 2.6), 260, 1, (1, .72, .45)); area((2.4, -2.4, 1.2), 40, 2, (.65, .78, 1))
    me = bpy.data.meshes.new('bg'); me.from_pydata([(-6, 2.2, 0), (6, 2.2, 0), (6, 2.2, 5), (-6, 2.2, 5), (-6, -6, 0), (6, -6, 0)], [], [(0, 1, 2, 3), (4, 5, 1, 0)]); o = bpy.data.objects.new('bg', me); m = bpy.data.materials.new('bg'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.16, .115, .08, 1); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .9; me.materials.append(m); bpy.context.collection.objects.link(o)
def cam(loc, tgt, lens):
    sc = bpy.context.scene; c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); sc.camera = o
def shoot(p): bpy.context.scene.render.filepath = p; bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    import atlas
    if not os.path.exists(OUT + '/tex/gear_color.png'): atlas.make(OUT + '/tex')
    joints = json.load(open(OUT + '/joints.json')) if os.path.exists(OUT + '/joints.json') else {}
    for n in WHO:
        rig, objs, J, r = build(n); joints[n] = {k: [round(float(x), 4) for x in v] for k, v in J.items()}
        json.dump(joints, open(OUT + '/joints.json', 'w'))
        bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/{n}.blend')
        if RENDER:
            studio((380, 640), 12); h = J['head'][2]; cam((-1.2, -4.3, 1.25), (0, 0, h * .56), 62); shoot(f'{OUT}/r_{n}_body.png'); bpy.context.scene.render.resolution_y = 440; cam((-.32, -1.05, h + .1), (0, -.02, h + .045), 62); shoot(f'{OUT}/r_{n}_face.png')
