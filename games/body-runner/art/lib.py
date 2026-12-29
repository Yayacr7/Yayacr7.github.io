"""Body Runner modelling library (Blender 5.3.1, headless).

Pipeline for every organic asset:
  1 base + sculpt : smooth-blended volumes (signed distance fields) meshed with OpenVDB,
                    then displaced along the normals for fine detail   -> HIGH mesh
  2 retopo        : QuadriFlow quads from the undetailed form          -> LOW mesh
  3 UV + bake     : normal, base colour, and an ORT map
                    (R ambient occlusion, G roughness, B thinness) from HIGH to LOW
  4 rig           : bones + weights, face parts, mouth shape keys
  5 LODs + glTF   : export_glb()
  6 gate          : cycles_render() is compared with the three.js render of the same file
Axes: Blender Z up, characters face -Y (glTF: Y up, facing +Z).
"""
import bpy, bmesh, math, os, sys, time
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
try:
    import openvdb as vdb
except ImportError:
    import pyopenvdb as vdb

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)
T0 = time.time()
def log(*a): print(f'[{time.time()-T0:6.1f}s]', *a, flush=True)

# ------------------------------------------------------------------ numpy helpers
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def lerp(a, b, t): return a + (b - a) * t
def hexc(h):
    """sRGB hex -> linear rgb"""
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)

def _hash(ix, iy, iz, seed):
    h = (ix.astype(np.int64) * 374761393 + iy.astype(np.int64) * 668265263 + iz.astype(np.int64) * 2147483647 + seed * 1274126177) & 0xffffffff
    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
    return (h ^ (h >> 16)) & 0xffffffff
def noise(P, freq=1., seed=0):
    """smooth value noise in -1..1"""
    Q = P * freq; I = np.floor(Q).astype(np.int64); F = Q - I
    U = F * F * F * (F * (F * 6 - 15) + 10)
    r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (U[..., 0] if dx else 1 - U[..., 0]) * (U[..., 1] if dy else 1 - U[..., 1]) * (U[..., 2] if dz else 1 - U[..., 2])
                r = r + w * (_hash(I[..., 0] + dx, I[..., 1] + dy, I[..., 2] + dz, seed) / 0xffffffff)
    return r * 2 - 1
def fbm(P, freq=1., oct=4, seed=0, gain=.5):
    a, r, s = 1., 0., 0.
    for i in range(oct):
        r = r + a * noise(P, freq * 2 ** i, seed + i * 17); s += a; a *= gain
    return r / s
def cells(P, freq, seed=0):
    """cellular noise: distance to nearest and second nearest feature points, and the cell id"""
    Q = P * freq; I = np.floor(Q).astype(np.int64)
    d1 = np.full(Q.shape[:-1], 9.); d2 = d1.copy(); idn = np.zeros(Q.shape[:-1])
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for dz in (-1, 0, 1):
                J = I + np.array([dx, dy, dz])
                h = [_hash(J[..., 0], J[..., 1], J[..., 2], seed + k) / 0xffffffff for k in (1, 2, 3)]
                d = np.sqrt(sum((J[..., k] + .15 + .7 * h[k] - Q[..., k]) ** 2 for k in range(3)))
                near = d < d1
                d2 = np.where(near, d1, np.minimum(d2, d)); idn = np.where(near, h[0], idn); d1 = np.where(near, d, d1)
    return d1, d2, idn

# ------------------------------------------------------------------ distance fields
def V(*a): return np.array(a, float)
def sphere(P, c, r): return np.linalg.norm(P - np.array(c), axis=-1) - r
def ellipsoid(P, c, r):
    r = np.array(r); Q = P - np.array(c)
    k0 = np.linalg.norm(Q / r, axis=-1); k1 = np.linalg.norm(Q / (r * r), axis=-1)
    return np.where(k1 > 1e-9, k0 * (k0 - 1) / np.maximum(k1, 1e-9), -r.min())
def capsule(P, a, b, ra, rb=None):
    rb = ra if rb is None else rb; a = np.array(a, float); b = np.array(b, float)
    ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(P - (a + t[..., None] * ab), axis=-1) - (ra + (rb - ra) * t)
def path(P, pts, radii):
    d = None
    for i in range(len(pts) - 1):
        c = capsule(P, pts[i], pts[i + 1], radii[i], radii[i + 1]); d = c if d is None else smin(d, c, .02)
    return d
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)

def sdf_mesh(fn, lo, hi, voxel, name='high'):
    lo = np.array(lo, float); hi = np.array(hi, float); n = np.ceil((hi - lo) / voxel).astype(int) + 1
    gx, gy, gz = [lo[i] + voxel * np.arange(n[i]) for i in range(3)]
    F = np.empty(n, np.float32)
    Y, Z = np.meshgrid(gy, gz, indexing='ij')
    CH = 8
    for i in range(0, n[0], CH):
        xs = gx[i:i + CH]
        P = np.stack([np.broadcast_to(xs[:, None, None], (len(xs),) + Y.shape), np.broadcast_to(Y, (len(xs),) + Y.shape), np.broadcast_to(Z, (len(xs),) + Y.shape)], -1)
        F[i:i + CH] = fn(P)
    g = vdb.FloatGrid(voxel * 4); g.copyFromArray(np.clip(F, -voxel * 4, voxel * 4).astype(np.float32))
    pts, quads = g.convertToQuads(isovalue=0.)
    pts = pts * voxel + lo
    # keep the outward winding: volume must be positive
    a, b, c, d = [pts[quads[:, k]] for k in range(4)]
    vol = np.einsum('ij,ij->i', a, np.cross(b, c)).sum() + np.einsum('ij,ij->i', a, np.cross(c, d)).sum()
    if vol < 0: quads = quads[:, ::-1]
    return mesh_from(name, pts, quads)

def mesh_from(name, pts, faces, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, p)) for p in pts], [], [tuple(map(int, f)) for f in faces]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob
def co(ob):
    n = len(ob.data.vertices); a = np.empty(n * 3, np.float32); ob.data.vertices.foreach_get('co', a); return a.reshape(n, 3).astype(float)
def set_co(ob, P): ob.data.vertices.foreach_set('co', np.asarray(P, np.float32).ravel()); ob.data.update()
def normals(ob):
    n = len(ob.data.vertices); a = np.empty(n * 3, np.float32); ob.data.vertex_normals.foreach_get('vector', a); return a.reshape(n, 3).astype(float)
def relax(ob, it=4, f=.5):
    """plain laplacian smoothing to remove voxel steps"""
    me = ob.data; e = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get('vertices', e); e = e.reshape(-1, 2)
    P = co(ob); cnt = np.bincount(e.ravel(), minlength=len(P))[:, None]
    for i in range(it):
        for s in (f, -f * 1.03):
            S = np.zeros_like(P); np.add.at(S, e[:, 0], P[e[:, 1]]); np.add.at(S, e[:, 1], P[e[:, 0]])
            P = P + s * (S / np.maximum(cnt, 1) - P)
    set_co(ob, P)
def displace(ob, d): set_co(ob, co(ob) + normals(ob) * np.asarray(d)[:, None])
def paint(ob, rgb, name='Col'):
    a = ob.data.color_attributes.get(name) or ob.data.color_attributes.new(name, 'FLOAT_COLOR', 'POINT')
    c = np.ones((len(ob.data.vertices), 4), np.float32); c[:, :3] = rgb; a.data.foreach_set('color', c.ravel())
def active(ob, *others):
    for o in bpy.context.view_layer.objects:
        if o: o.select_set(False)
    for o in others: o.select_set(True)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob
def copy(ob, name):
    o = ob.copy(); o.data = ob.data.copy(); o.name = name; bpy.context.scene.collection.objects.link(o); return o
def join(obs, name):
    active(obs[0], *obs[1:]); bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = name; return o
def tris(ob): return sum(len(p.vertices) - 2 for p in ob.data.polygons)

# ------------------------------------------------------------------ retopo, UV, LOD
def retopo(ob, faces, name='low', sym=False):
    o = copy(ob, name); active(o)
    try: r = bpy.ops.object.quadriflow_remesh(target_faces=faces, use_mesh_symmetry=sym, use_preserve_sharp=False, use_preserve_boundary=False, smooth_normals=True)
    except RuntimeError: r = {'FAILED'}
    if 'FINISHED' not in r or len(o.data.polygons) < 20:
        log('NOTE quadriflow rejected', name, '- collapse-decimated instead'); bpy.data.objects.remove(o); bpy.context.view_layer.update(); o = decimate(ob, faces * 2 / tris(ob), name)
        o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool)); return o
    # pull the new cage back onto the sculpt
    m = o.modifiers.new('sw', 'SHRINKWRAP'); m.target = ob; m.wrap_method = 'NEAREST_SURFACEPOINT'; bpy.ops.object.modifier_apply(modifier='sw')
    o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool)); log('retopo', name, len(o.data.polygons), 'quads'); return o
def decimate(ob, ratio, name):
    o = copy(ob, name); active(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = ratio; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); return o
def unwrap(ob, angle=66, margin=.01):
    active(ob); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(angle), island_margin=margin, area_weight=.2, correct_aspect=True)
    bpy.ops.object.mode_set(mode='OBJECT')

# ------------------------------------------------------------------ baking
def setup_cycles(samples=8):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_adaptive_sampling = False
def _mat(name):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    return m, m.node_tree.nodes, m.node_tree.links
def vertex_ao(ob, dist, inside=False, samples=40):
    """open sky seen from each vertex within dist, 0..1. inside=True looks inward: 1 = thin, 0 = deep"""
    s = bpy.context.scene; setup_cycles(samples); w = bpy.data.worlds.get('W') or bpy.data.worlds.new('W'); s.world = w; w.light_settings.distance = dist; hid = {o: o.hide_render for o in bpy.data.objects}
    for o in hid: o.hide_render = o != ob
    if inside: ob.data.flip_normals()
    m, _, _ = _mat('ao'); ob.data.materials.clear(); ob.data.materials.append(m); a = ob.data.color_attributes.get('ao') or ob.data.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); ob.data.color_attributes.active_color = a
    active(ob); b = s.render.bake; b.use_selected_to_active = False; b.target = 'VERTEX_COLORS'; bpy.ops.object.bake(type='AO'); b.target = 'IMAGE_TEXTURES'
    c = np.empty(len(ob.data.vertices) * 4, np.float32); ob.data.color_attributes['ao'].data.foreach_get('color', c); v = c.reshape(-1, 4)[:, 0].astype(float); ob.data.color_attributes.remove(ob.data.color_attributes['ao'])
    if inside: ob.data.flip_normals()
    for o, h in hid.items(): o.hide_render = h
    e = np.empty(len(ob.data.edges) * 2, np.int32); ob.data.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); n = np.maximum(np.bincount(e.ravel(), minlength=len(v)), 1)
    for _ in range(3): q = np.bincount(e[:, 0], v[e[:, 1]], len(v)) + np.bincount(e[:, 1], v[e[:, 0]], len(v)); v = .4 * v + .6 * q / n
    return np.clip(v, 0, 1)
def bake_set(high, low, name, size=1024, extrude=.03, rough=(.28, .5), ao_dist=.35, thin_dist=.35, rough_freq=9., samples=8):
    """bakes base colour, normal and ORT; returns dict of images"""
    ao_, th_ = vertex_ao(high, ao_dist), 1 - vertex_ao(high, thin_dist, True); paint(high, np.stack([ao_, th_, ao_], 1), 'AoThin'); log('ao', ao_.mean().round(2), 'thin', th_.mean().round(2))
    setup_cycles(samples)
    imgs = {}
    tm, tn, tl = _mat(name + '_target'); tex = tn.new('ShaderNodeTexImage'); tn.active = tex
    low.data.materials.clear(); low.data.materials.append(tm)
    hm, hn, hl = _mat(name + '_src'); high.data.materials.clear(); high.data.materials.append(hm)
    out = next(n for n in hn if n.type == 'OUTPUT_MATERIAL')
    em = hn.new('ShaderNodeEmission'); hl.new(em.outputs[0], out.inputs['Surface'])
    # colour
    at = hn.new('ShaderNodeAttribute'); at.attribute_name = 'Col'
    # ORT: occlusion and thinness are measured on the sculpt itself, per vertex (vertex_ao), then carried across
    pt = hn.new('ShaderNodeAttribute'); pt.attribute_name = 'AoThin'; sp = hn.new('ShaderNodeSeparateColor'); hl.new(pt.outputs['Color'], sp.inputs[0])
    nz = hn.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = rough_freq; nz.inputs['Detail'].default_value = 5
    geo = hn.new('ShaderNodeNewGeometry'); hl.new(geo.outputs['Position'], nz.inputs['Vector'])
    mr = hn.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7
    mr.inputs['To Min'].default_value = rough[0]; mr.inputs['To Max'].default_value = rough[1]; hl.new(nz.outputs[0], mr.inputs['Value'])
    cmb = hn.new('ShaderNodeCombineColor'); hl.new(mr.outputs[0], cmb.inputs[1])
    hl.new(sp.outputs[0], cmb.inputs[0]); hl.new(sp.outputs[1], cmb.inputs[2])
    b = bpy.context.scene.render.bake; b.use_selected_to_active = True; b.cage_extrusion = extrude; b.max_ray_distance = extrude * 2.5; b.margin = 8
    def run(kind, btype, src=None, srgb=False):
        im = bpy.data.images.new(f'{name}_{kind}', size, size, alpha=False, float_buffer=False); im.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'
        tex.image = im
        if src is not None: hl.new(src, em.inputs['Color'])
        active(low, high); bpy.ops.object.bake(type=btype); im.filepath_raw = os.path.join(OUT, f'{name}_{kind}.png'); im.file_format = 'PNG'; im.save(); imgs[kind] = im; log('baked', name, kind)
    run('base', 'EMIT', at.outputs['Color'], True); run('ort', 'EMIT', cmb.outputs[0]); run('normal', 'NORMAL')
    return imgs
def pbr(name, imgs=None, color=(1, 1, 1), rough=.35, sss=.35, sss_radius=(1., .3, .15), scale=.12, coat=.6, emit=None, vcol=False, alpha=1.):
    m, n, l = _mat(name); b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = sss_radius; b.inputs['Subsurface Scale'].default_value = scale
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12; b.inputs['Metallic'].default_value = 0; b.inputs['Alpha'].default_value = alpha
    if emit is not None: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 1
    if imgs:
        t = n.new('ShaderNodeTexImage'); t.image = imgs['base']; l.new(t.outputs[0], b.inputs['Base Color'])
        if 'ort' in imgs:
            o = n.new('ShaderNodeTexImage'); o.image = imgs['ort']; s = n.new('ShaderNodeSeparateColor'); l.new(o.outputs[0], s.inputs[0])
            l.new(s.outputs[1], b.inputs['Roughness']); 
            # B is "thinness"; exported in the metalness slot and re-read by the game's flesh shader (metalness forced to 0 there)
            m['ort'] = True; m['_sep'] = 1
        if 'normal' in imgs:
            t = n.new('ShaderNodeTexImage'); t.image = imgs['normal']; nm = n.new('ShaderNodeNormalMap'); l.new(t.outputs[0], nm.inputs['Color']); l.new(nm.outputs[0], b.inputs['Normal'])
    if vcol:
        a = n.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; l.new(a.outputs[0], b.inputs['Base Color'])
    return m
def set_mat(ob, m): ob.data.materials.clear(); ob.data.materials.append(m)

# ------------------------------------------------------------------ rig
def armature(bones, name='Rig'):
    """bones: name -> (head, tail, parent)"""
    a = bpy.data.armatures.new(name); o = bpy.data.objects.new(name, a); bpy.context.scene.collection.objects.link(o); active(o)
    bpy.ops.object.mode_set(mode='EDIT')
    for n, (h, t, p) in bones.items():
        b = a.edit_bones.new(n); b.head = Vector(h); b.tail = Vector(t); b.roll = 0
        if p: b.parent = a.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT'); return o
def bind(ob, rig, W):
    """W: bone name -> weight array; keeps the 4 strongest and normalises"""
    names = list(W); M = np.stack([np.clip(W[n], 0, None) for n in names], 1)
    k = min(4, M.shape[1]); idx = np.argsort(-M, 1)[:, k:]; np.put_along_axis(M, idx, 0, 1); M /= np.maximum(M.sum(1, keepdims=True), 1e-9)
    for j, n in enumerate(names):
        vg = ob.vertex_groups.new(name=n); w = M[:, j]
        for q in np.unique(np.round(w[w > .004], 2)): vg.add([int(i) for i in np.where((np.round(w, 2) == q) & (w > .004))[0]], float(max(q, .005)), 'REPLACE')
    ob.parent = rig; m = ob.modifiers.new('Armature', 'ARMATURE'); m.object = rig
def rigid(ob, rig, bone): bind(ob, rig, {bone: np.ones(len(ob.data.vertices))})

# ------------------------------------------------------------------ face kit
class Face:
    """Eyes, lids, brows and a mouth that sit on any body surface. front = -Y."""
    def __init__(s, body, sx=1.):
        dg = bpy.context.evaluated_depsgraph_get(); s.bvh = BVHTree.FromObject(body, dg); s.parts = {}; s.bones = {}
    def hit(s, x, z):
        p, n, i, d = s.bvh.ray_cast(Vector((x, -50, z)), Vector((0, 1, 0)))
        if p is None: raise RuntimeError(f'face point off the body {x},{z}')
        return np.array(p), np.array(n)
    def eyes(s, x, z, r, skin, iris='#3a86a8', inset=.5, parent='head', sleepy=(0, 0), toe=0.):
        for side, sg in (('L', 1), ('R', -1)):
            p, n = s.hit(sg * x, z); c = p + V(0, 1, 0) * r * inset
            # eyeball: the pole looks forward so the iris texture is a clean polar map
            nu, nv = 32, 24; pts, uv, fs = [], [], []
            for j in range(nv + 1):
                t = math.pi * (j / nv) ** 1.25
                for i in range(nu + 1):
                    a = 2 * math.pi * i / nu; b = 1 + .05 * math.exp(-(t / .5) ** 2)
                    pts.append(c + r * b * V(math.sin(t) * math.cos(a), -math.cos(t), math.sin(t) * math.sin(a))); uv.append((i / nu, 1 - t / math.pi))
            for j in range(nv):
                for i in range(nu): q = j * (nu + 1) + i; fs.append((q, q + 1, q + nu + 2, q + nu + 1))
            e = mesh_from('eye' + side, pts, fs); lay = e.data.uv_layers.new(name='UVMap')
            for lp in e.data.loops: lay.data[lp.index].uv = uv[lp.vertex_index]
            bm = bmesh.new(); bm.from_mesh(e.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(e.data); bm.free()
            s.parts.setdefault('eye', []).append((e, 'eye' + side)); s.bones['eye' + side] = (c, c + V(0, -r, 0), parent)
            # lids: rigid shells that rotate round the eye's centre; the edge sits at the equator (looking forward) at rest
            for kind, up in (('U', 1), ('D', -1)):
                R = r * (1.09 if up > 0 else 1.065); th = r * .1; na, nb = 26, 12; pts, fs = [], []
                prof = [(R - th * 1.2, -.02), (R - th * .5, -.055), (R + th * .1, -.05), (R + th * .2, .03)]  # rounded lip on the edge
                prof += [(R + th * .12 * math.cos(q * 1.5), .03 + 1.75 * q) for q in np.linspace(.08, 1, nb)]
                for rr, el in prof:
                    for i in range(na + 1):
                        a = math.pi * i / na
                        # great-circle arcs hinged on the X axis
                        pts.append(c + rr * V(math.cos(a), -math.sin(a) * math.cos(el), up * math.sin(a) * math.sin(el)))
                m = len(prof)
                for j in range(m - 1):
                    for i in range(na): q = j * (na + 1) + i; f = (q, q + 1, q + na + 2, q + na + 1); fs.append(f if up > 0 else f[::-1])
                l = mesh_from('lid' + kind + side, pts, fs); 
                nrm = normals(l); P = co(l); 
                if np.einsum('ij,ij->i', nrm, P - c).mean() < 0: l.data.flip_normals()
                paint(l, np.tile(skin, (len(pts), 1)) * (.92 if up > 0 else .98)); s.parts.setdefault('skin', []).append((l, 'lid' + kind + side))
                s.bones['lid' + kind + side] = (c, c + V(0, -r * 1.1, 0), parent)
        return s
    def brows(s, x, z, w, h, col, arch=.25, parent='head', lift=.6):
        for side, sg in (('L', 1), ('R', -1)):
            N, M = 14, 8; pts, fs = [], []; cp, _ = s.hit(sg * x, z)
            for i in range(N + 1):
                t = i / N * 2 - 1; px = sg * (x + t * w); pz = z + arch * w * (1 - t * t) - .12 * w * t
                p, n = s.hit(px, pz); rad = h * (1 - abs(t) ** 3 * .75) * (1.1 - .25 * t); ctr = p + n * rad * lift
                tx = V(sg, 0, 0) - n * (n @ V(sg, 0, 0)); tx /= np.linalg.norm(tx); b = np.cross(n, tx)
                for j in range(M): a = 2 * math.pi * j / M; pts.append(ctr + rad * (math.cos(a) * b + .7 * math.sin(a) * n))
            for i in range(N):
                for j in range(M): fs.append((i * M + j, i * M + (j + 1) % M, (i + 1) * M + (j + 1) % M, (i + 1) * M + j))
            fs += [tuple(range(M))[::-1], tuple(N * M + j for j in range(M))]
            o = mesh_from('brow' + side, pts, fs); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
            paint(o, np.tile(col, (len(pts), 1))); s.parts.setdefault('skin', []).append((o, 'brow' + side)); s.bones['brow' + side] = (cp, cp + V(0, -.1, 0), parent)
        return s
    def mouth(s, z, w, lip, h=None, parent='head', off=.006, lipw=.09, talk=False):
        """shape keys: smile, frown, open, wide, oh, side. talk adds a tongue and ARKit-named keys, so Audio2Face curves can drive the mouth"""
        h = h or w
        #            width  curve  up    down
        S = {'rest': (.62, .22, .012, .012), 'smile': (1.0, .52, .02, .03), 'frown': (.66, -.36, .012, .012), 'open': (.66, .10, .22, .55),
             'wide': (1.0, .42, .10, .78), 'oh': (.34, .0, .32, .36), 'side': (.62, .1, .012, .012)}
        N, R = 28, 8; TN, TR = 12, 5
        # talking keys: W c u d as above, then per-side extras: corner lift, corner reach, extra opening, sideways shift, lift of the whole mouth
        r0 = S['rest']; T = {}
        def key(name, W=r0[0], c=r0[1], u=r0[2], d=r0[3], **k): T[name] = dict(p=(W, c, u, d), **k)
        if talk:
            key('jawOpen', .60, .12, .07, .80); key('mouthFunnel', .40, .04, .17, .20); key('mouthPucker', .30, .02, .03, .03, thick=1.35)
            for sd, sg in (('Left', 1), ('Right', -1)):
                key('mouthSmile' + sd, side=sg, lift=.34, reach=.42); key('mouthFrown' + sd, side=sg, lift=-.34, reach=.10); key('mouthStretch' + sd, side=sg, lift=-.10, reach=.45)
                key('mouthUpperUp' + sd, side=sg, up=.20); key('mouthLowerDown' + sd, side=sg, dn=.30); key('mouth' + sd, shift=.22 * sg)
            key('mouthShrugLower', raise_=.10); key('mouthPress', thick=.62); key('tongueUp', .60, .12, .07, .80, tongue=1.); key('tongueOut', .60, .12, .07, .80, tongue=.45, tout=1.)
            S.update({n: t['p'] for n, t in T.items()})
        def build(p, key):
            W, c, u, d = p; ring, fill = [], []; k = T.get(key, {}); sg = k.get('side', 0); q = lambda x: ss(-.15, .5, x * sg) if sg else 0.
            fx = lambda x: x * W * w * (1 + k.get('reach', 0) * q(x)) + (.25 * w if key == 'side' else 0) + k.get('shift', 0) * w; fz = lambda x: k.get('lift', 0) * h * q(x) * x * x + k.get('raise_', 0) * h
            xs = [-math.cos(math.pi * i / N) for i in range(N + 1)]
            def base(x): return c * (x * x - .45) * h * .8 + (.22 * x * h * .6 if key == 'side' else 0)
            top = [(fx(x), z + fz(x) + base(x) + (u + k.get('up', 0) * q(x)) * h * max(1 - x * x, 0) ** .5) for x in xs]
            bot = [(fx(x), z + fz(x) + base(x) - (d + k.get('dn', 0) * q(x)) * h * max(1 - x * x, 0) ** .6) for x in xs]
            fl = []
            for j in range(R + 1):
                for i in range(N + 1):
                    a, b = top[i], bot[i]; t = j / R; p, n = s.hit(a[0], a[1] + (b[1] - a[1]) * t); fl.append(p + n * off)
            if talk:   # the tongue: a low dome resting on the bottom lip, squeezed flat when the mouth is shut
                ht = .42 if 'tongue' not in k else .42 + .45 * k['tongue']; rise = min(1., (u + d) / .5)
                for j in range(TR + 1):
                    for i in range(TN + 1):
                        x = (i / TN * 2 - 1) * .60; tt = j / TR; a = fx(x); lo, hi = (np.interp(x, xs, [q_[1] for q_ in e]) for e in (bot, top)); crown = (1 - (x / .60) ** 2) ** .5
                        g = (hi - lo) * ht * tt * (.25 + .75 * crown) - k.get('tout', 0) * h * .30 * (1 - tt) * crown; p, n = s.hit(a, lo + g); fl.append(p + n * (off + w * rise * (.10 + .16 * k.get('tout', 0)) * crown * math.sin(math.pi * min(1, .15 + tt * .85)) ** .7))
            loop = top + bot[-2:0:-1]; L = len(loop); C = []
            for q in loop: p, n = s.hit(*q); C.append((p, n))
            tb = []; rad = lipw * h * k.get('thick', 1)
            for i in range(L):
                t = C[(i + 1) % L][0] - C[i - 1][0]; t /= max(np.linalg.norm(t), 1e-6); n = C[i][1]; b = np.cross(n, t)
                corner = 1 - .45 * abs(xs[i] if i <= N else xs[2 * N - i]) ** 6
                for j in range(6): a = 2 * math.pi * j / 6; tb.append(C[i][0] + n * off + rad * corner * (math.cos(a) * b * .8 + math.sin(a) * n * .75))
            return np.array(fl), np.array(tb), L
        fl0, tb0, L = build(S['rest'], 'rest')
        ff = [(j * (N + 1) + i, (j + 1) * (N + 1) + i, (j + 1) * (N + 1) + i + 1, j * (N + 1) + i + 1) for j in range(R) for i in range(N)]
        M0 = (R + 1) * (N + 1)
        if talk: ff += [(M0 + (j + 1) * (TN + 1) + i, M0 + j * (TN + 1) + i, M0 + j * (TN + 1) + i + 1, M0 + (j + 1) * (TN + 1) + i + 1) for j in range(TR) for i in range(TN)]
        tf = [(i * 6 + j, i * 6 + (j + 1) % 6, ((i + 1) % L) * 6 + (j + 1) % 6, ((i + 1) % L) * 6 + j) for i in range(L) for j in range(6)]
        fo = mesh_from('mouthIn', fl0, ff); to = mesh_from('mouthLip', tb0, tf)
        lay = fo.data.uv_layers.new(name='UVMap')
        for lp in fo.data.loops:
            v = lp.vertex_index; m = v - M0
            lay.data[lp.index].uv = ((v % (N + 1)) / N, 1 - (v // (N + 1)) / R) if m < 0 else (.5 + ((m % (TN + 1)) / TN - .5) * .42, .035 + .19 * (m // (TN + 1)) / TR)   # the tongue uses the painted tongue's own colours
        paint(to, np.tile(lip, (len(tb0), 1)))
        for o, k in ((fo, 0), (to, 1)):
            o.shape_key_add(name='Basis')
            for key in list(S)[1:]:
                pts = build(S[key], key)[k]; sk = o.shape_key_add(name=key, from_mix=False); sk.data.foreach_set('co', np.asarray(pts, np.float32).ravel()); sk.value = 0
        s.parts['mouthIn'] = [(fo, parent)]; s.parts['mouthLip'] = [(to, parent)]; return s
    def finish(s, rig, mats):
        obs = []
        for k, lst in s.parts.items():
            for o, b in lst: rigid(o, rig, b)
            for o, b in lst: set_mat(o, mats[k])
            o = join([q[0] for q in lst], k) if len(lst) > 1 else lst[0][0]; o.name = k; obs.append(o)
        return obs

def np_image(name, A, srgb=True):
    h, w = A.shape[:2]; im = bpy.data.images.new(name, w, h, alpha=False); im.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'
    px = np.ones((h, w, 4), np.float32); px[..., :3] = A; im.pixels.foreach_set(px.ravel()); im.filepath_raw = os.path.join(OUT, name + '.png'); im.file_format = 'PNG'; im.save(); return im
def tosrgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
def eye_image(name, iris, rim='#10222c', pupil=.3, size=.66, white='#fbf6ee'):
    """polar iris: v=1 is the front pole"""
    H, W = 512, 1024; v = np.linspace(0, 1, H)[:, None]; u = np.linspace(0, 1, W, endpoint=False)[None]; t = (1 - v) * math.pi
    a = u * 2 * math.pi; r = t / size; ir, rm = hexc(iris), hexc(rim)
    P = np.stack(np.broadcast_arrays(np.cos(a) * 3, np.sin(a) * 3, r * .6), -1); fib = fbm(P, 5, 4, 3) * .5 + .5; fib2 = noise(P * np.array([1, 1, .3]), 14, 9) * .5 + .5
    c = ir * (.45 + .9 * fib[..., None] * (.6 + .6 * fib2[..., None]))
    c = c + np.array([.9, .75, .35]) * (np.exp(-((r - pupil * 1.35) / .12) ** 2) * .35)[..., None] * fib[..., None]   # warm ring round the pupil
    c = c * (.7 + .9 * (.5 - .5 * np.sin(a)) * ss(.2, .9, r))[..., None]                                               # light pools at the bottom of the iris
    c = lerp(c, rm * .5, ss(.8, 1., r)[..., None]); c = lerp(np.array([.004, .006, .01]), c, ss(pupil * .92, pupil * 1.06, r)[..., None])
    w = hexc(white) * (1 - .35 * ss(1.2, 3.2, r))[..., None]; c = lerp(c, w, ss(.98, 1.07, r)[..., None])
    return np_image(name, tosrgb(c))
def mouth_image(name, deep='#3a0a18', tongue='#e0607a'):
    H, W = 128, 256; v = 1 - np.linspace(0, 1, H)[:, None] * 1.; u = np.linspace(-1, 1, W)[None]; v = np.broadcast_to(v, (H, W)); u = np.broadcast_to(u, (H, W))
    c = hexc(deep) * (.5 + .7 * v)[..., None]                                     # v = 0 top, 1 bottom
    top = .62 + .5 * u * u; m = ss(top, top + .06, v); shade = .6 + .5 * ss(top, 1.05, v) - .25 * np.exp(-(u / .06) ** 2) * ss(top + .1, 1, v)
    c = lerp(c, hexc(tongue) * shade[..., None], m[..., None]); tb = .17 - .1 * u ** 4
    c = lerp(c, hexc('#fff6ea') * (.85 + .15 * v)[..., None], (1 - ss(tb, tb + .03, v))[..., None] * (np.abs(u) < .86)[..., None])
    return np_image(name, tosrgb(c[::1]))

# ------------------------------------------------------------------ export + quality gate
def export_glb(obs, name):
    for o in bpy.context.view_layer.objects:
        if o: o.select_set(False)
    for o in obs: o.select_set(True)
    p = os.path.join(OUT, name + '.glb')
    # put thinness into the metalness slot so one packed texture ships
    for m in {s.material for o in obs if o.type == 'MESH' for s in o.material_slots}:
        if m and m.get('_sep'):
            n, l = m.node_tree.nodes, m.node_tree.links; sep = next(x for x in n if x.type == 'SEPARATE_COLOR'); b = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); l.new(sep.outputs[2], b.inputs['Metallic'])
    bpy.ops.export_scene.gltf(filepath=p, export_format='GLB', use_selection=True, export_yup=True, export_apply=False, export_morph=True, export_morph_normal=True, export_skins=True,
        export_animations=False, export_extras=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_tangents=False)
    for m in bpy.data.materials:
        if m.get('_sep'):
            b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
            for lk in list(b.inputs['Metallic'].links): m.node_tree.links.remove(lk)
    log('exported', name, os.path.getsize(p) // 1024, 'KB', {o.name: tris(o) for o in obs if o.type == 'MESH'}); return p
def cycles_render(name, obs, target=(0, 0, 0), dist=3.2, height=.25, angle=25, lens=60, res=520, samples=40, bg=(.05, .008, .012)):
    s = bpy.context.scene; setup_cycles(samples); s.cycles.use_denoising = True
    keep = set(obs)
    for o in bpy.data.objects:
        if o.type == 'MESH': o.hide_render = o not in keep
    w = bpy.data.worlds.get('W') or bpy.data.worlds.new('W'); s.world = w
    try: w.use_nodes = True
    except Exception: pass
    b = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); b.inputs[0].default_value = (*bg, 1); b.inputs[1].default_value = 3
    def light(n, loc, e, size, col):
        o = bpy.data.objects.get(n)
        if not o: o = bpy.data.objects.new(n, bpy.data.lights.new(n, 'AREA')); s.collection.objects.link(o)
        o.location = Vector(target) + Vector(loc) * dist / 3.2; o.data.energy = e * (dist / 3.2) ** 2; o.data.size = size * dist / 3.2; o.data.color = col
        o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()
    light('key', (-1.8, -2.4, 2.4), 130, 1.4, (1, .93, .85)); light('rim', (1.6, 2.4, 1.2), 260, 1.2, (1, .55, .35)); light('fill', (2.6, -1.6, -.4), 35, 2.5, (.6, .8, 1))
    cam = bpy.data.objects.get('Cam') or bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam'))
    if cam.name not in s.collection.objects: s.collection.objects.link(cam)
    a = math.radians(angle); cam.location = Vector(target) + Vector((math.sin(a) * dist, -math.cos(a) * dist, height * dist)); cam.rotation_euler = (Vector(target) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    cam.data.lens = lens; s.camera = cam; s.render.resolution_x = s.render.resolution_y = res; s.view_settings.view_transform = 'AgX'
    s.render.filepath = os.path.join(OUT, f'cycles_{name}.png'); bpy.ops.render.render(write_still=True); log('rendered', name)
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
