# Skyforge champion face, modelled in Blender (run headless):
#   blender -b --factory-startup --python vendor/three/face.py -- OUT_DIR [render]
# Sculpts one realistic, heroic head from a dense sphere with smooth falloffs:
# cranium, temples, brow ridge, deep eye sockets, a nose with bridge, tip and
# nostril wings, cheekbones and hollows, a philtrum, shaped lips with a mouth
# seam that opens, a defined jaw line and chin, and ears. Shape keys hold the
# fight's expressions (hurt, shout, ko, smile) and six identity shapes that
# every champion mixes differently (id_jaw, id_nose, id_brow, id_chin,
# id_cheek, id_slim). Writes face.json in the game's head frame
# (+X toward the opponent, +Y up), plus where the eyeballs sit.
# build: node vendor/three/face.mjs OUT_DIR/face.json -> face-baked.json
# With "render" it also renders review pictures with Cycles.
import bpy, sys, json, math, os
import numpy as np

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '.'
RENDER = 'render' in argv

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.mesh.primitive_uv_sphere_add(segments=160, ring_count=120, radius=1.0)
ob = bpy.context.active_object; ob.name = 'Face'; me = ob.data
n = len(me.vertices)
P = np.empty(n * 3); me.vertices.foreach_get('co', P); P = P.reshape(n, 3)

def g(a, m, s): return np.exp(-((a - m) / s) ** 2)
def g2(a, ma, sa, b, mb, sb): return np.exp(-((a - ma) / sa) ** 2 - ((b - mb) / sb) ** 2)
def ss(e0, e1, a):
    t = np.clip((a - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

# sphere coordinates: x side, z up, w forward (Blender's front is -Y)
x, z, w = P[:, 0].copy(), P[:, 2].copy(), -P[:, 1].copy()

# ---------- the mouth seam: two rows of vertices meeting on the mouth line ----------
ZM = -0.50
rows = np.unique(np.round(z, 6))
up_row = rows[rows > ZM].min(); lo_row = rows[rows < ZM].max()
mz = (w > 0.5) & (np.abs(x) < 0.36)
bl = ss(0.36, 0.22, np.abs(x)) * ss(0.5, 0.7, w)
is_up = np.isclose(z, up_row) & mz; is_lo = np.isclose(z, lo_row) & mz
z = np.where(is_up, z + (ZM + 0.003 - z) * bl, z)
z = np.where(is_lo, z + (ZM - 0.003 - z) * bl, z)
k = np.sqrt(np.maximum(1 - z ** 2, 0)) / np.maximum(np.sqrt(x ** 2 + w ** 2), 1e-6)
x = np.where(is_up | is_lo, x * k, x); w = np.where(is_up | is_lo, w * k, w)
ax = np.abs(x)
front = ss(0.05, 0.75, w)

# ---------- macro form ----------
# the face is a flatter mask on the front of the skull; the lower face (nose,
# mouth, jaw, chin) comes forward of the sphere the way a real face does
def prof(zz):  # how far forward the face plane sits at each height
    return np.interp(zz, [-1.0, -0.9, -0.78, -0.6, -0.45, -0.25, 0.0, 0.25, 0.55, 1.0],
                         [0.4, 0.74, 0.88, 0.93, 0.96, 0.98, 0.95, 0.94, 0.8, 0.0])
def smax(a, b, k=0.004): return 0.5 * (a + b + np.sqrt((a - b) ** 2 + k))
lowerW = ss(0.0, 0.45, w) * ss(0.45, 0.1, z)
shapeX = 1 - 0.62 * (x / 0.74) ** 2
W = w + (smax(prof(z) * shapeX, w) - w) * lowerW
W -= 0.07 * ss(0.3, 0.75, z) * ss(0.3, 0.9, w)              # the forehead slopes back
X = x.copy(); Z = z.copy()

# ---------- sculpted features (on the sphere's coordinates) ----------
dW = np.zeros(n); dO = np.zeros(n)
fr = front
dW += 0.045 * g(z, 0.2, 0.06) * g(x, 0, 0.42) * fr                                # brow ridge
dW -= 0.02 * g2(ax, 0.0, 0.07, z, 0.12, 0.06) * fr                                # glabella dip
dW -= 0.14 * g2(ax, 0.31, 0.135, z, 0.04, 0.095) * fr                             # eye sockets
dW += 0.025 * g2(ax, 0.31, 0.11, z, -0.07, 0.035) * fr                            # lower lid
bridge = g(x, 0, 0.055) * ss(0.1, -0.05, z) * ss(-0.4, -0.3, z)
dW += (0.05 + 0.15 * ss(0.05, -0.32, z)) * bridge * fr                            # nose bridge
dW += 0.09 * g2(x, 0, 0.075, z, -0.33, 0.06) * fr                                 # nose tip
dW += 0.065 * g2(ax, 0.095, 0.05, z, -0.37, 0.045) * fr                           # nostril wings
dW -= 0.03 * g2(ax, 0.05, 0.025, z, -0.4, 0.02) * fr                              # nostrils
dW -= 0.018 * g2(x, 0, 0.025, z, -0.45, 0.03) * fr                                # philtrum
bow = 0.012 * g(ax, 0.05, 0.03)                                                   # cupid's bow
dW += 0.05 * g(z, -0.465 + bow, 0.03) * g(x, 0, 0.2) * fr                         # upper lip
dW += 0.055 * g(z, -0.545, 0.04) * g(x, 0, 0.18) * fr                             # lower lip
dW -= 0.03 * g2(x, 0, 0.18, z, -0.64, 0.035) * fr                                 # chin crease
dW += 0.04 * g2(x, 0, 0.17, z, -0.8, 0.08) * fr                                   # chin
dO += 0.05 * g2(ax, 0.52, 0.16, z, -0.1, 0.1) * fr                                # cheekbones
dO -= 0.03 * g2(ax, 0.47, 0.14, z, -0.42, 0.12) * fr                              # cheek hollows
dO -= 0.03 * g2(ax, 0.72, 0.12, z, 0.3, 0.15)                                     # temples
dO += 0.025 * g(z, -0.62, 0.12) * ss(0.45, 0.65, ax) * ss(-0.1, 0.4, w)           # jaw line
side = ss(0.75, 0.97, ax / np.maximum(np.sqrt(x * x + w * w + z * z), 1e-6))
ear = g2(z, -0.05, 0.17, w, -0.08, 0.1) * side
dO += 0.15 * ear                                                                  # ears
dO -= 0.05 * g2(z, -0.05, 0.08, w, -0.06, 0.04) * side                            # ear bowl

nrm = np.stack([x, z, W], 1); nrm /= np.linalg.norm(nrm, axis=1)[:, None]
X = X + nrm[:, 0] * dO; Z = Z + nrm[:, 1] * dO; W = W + dW + nrm[:, 2] * dO

# ---------- proportions: narrower skull, longer face, jaw taper, neck ----------
X *= 0.8
X *= np.interp(Z, [-1.0, -0.85, -0.55, -0.2, 1.0], [0.55, 0.62, 0.92, 1.0, 1.0])
Z = np.where(Z < 0, Z * 1.1, Z)
back_low = ss(0.2, -0.3, W) * ss(-0.45, -0.95, Z)                                  # under the skull: into the neck
X *= 1 - 0.35 * back_low; W = W * (1 - 0.4 * back_low)
W = np.where(W < 0, W * 0.96, W)
base = np.stack([X, -W, Z], 1)

# eyeball centre (in Blender coords) for the game: set into the socket so the
# brow and cheek frame it and about a third of the ball shows
near = (np.abs(X - 0.248) < 0.03) & (np.abs(Z - 0.04) < 0.03) & (W > 0)
wS = float(np.mean(W[near]))
EYE = (0.248, -(wS + 0.095 - 0.085), 0.04)

# ---------- colour slots: 0 skin, 1 lips, 2 mouth, 3 brow, 4 cheek ----------
slot = np.zeros(n, dtype=np.int32)
slot[(fr > 0.5) & (g(x, 0, 0.19) > 0.35) & (z > -0.6) & (z < -0.43) & (np.abs(z - (-0.505)) < 0.07)] = 1
slot[(is_up | is_lo) & (ax < 0.19)] = 2
browC = 0.165 + 0.035 * np.cos((ax - 0.3) * 5)
slot[(fr > 0.45) & (np.abs(z - browC) < 0.032 - 0.02 * ss(0.3, 0.5, ax)) & (ax > 0.1) & (ax < 0.48)] = 3
slot[(fr > 0.4) & (g2(ax, 0.47, 0.11, z, -0.2, 0.09) > 0.6) & (slot == 0)] = 4

# ---------- expressions ----------
def key(dx=0, dy=0, dz=0):
    k_ = base.copy(); k_[:, 0] += dx; k_[:, 1] += dy; k_[:, 2] += dz; return k_
jawW = np.where(z < ZM, ss(-0.35, 0.35, W), 0.0)
mouthC = 1 - g(z, ZM, 0.09) * (1 - g(x, 0, 0.17))
browIn = g(z, 0.18, 0.07) * ss(0.4, 0.8, fr) * g(ax, 0.25, 0.2)
browInner = browIn * ss(0.45, 0.12, ax)
corner = g(ax, 0.19, 0.06) * g(z, ZM, 0.07) * fr
hurt = key(dz=0.05 * browInner - 0.06 * jawW * mouthC, dx=0.03 * np.sign(x) * corner)
shout = key(dz=-0.045 * browInner - 0.025 * browIn - 0.2 * jawW * mouthC, dy=0.03 * jawW,
            dx=0.02 * np.sign(x) * corner)
ko = key(dz=0.03 * browIn - 0.1 * jawW * mouthC)
smile = key(dz=0.05 * corner + 0.025 * g2(ax, 0.45, 0.14, z, -0.2, 0.12) * fr, dx=0.03 * np.sign(x) * corner,
            dy=-0.01 * corner)
KEYS = [('hurt', hurt), ('shout', shout), ('ko', ko), ('smile', smile)]
bx, bf, bz = base[:, 0], -base[:, 1], base[:, 2]
lowJaw = ss(-0.3, -0.9, bz) * ss(-0.35, 0.3, bf)
noseT = g2(x, 0, 0.1, z, -0.25, 0.14) * fr
browT = g(z, 0.2, 0.08) * g(x, 0, 0.5) * fr
chinT = g2(x, 0, 0.3, z, -0.85, 0.18) * ss(0, 0.5, bf)
cheekT = g2(ax, 0.5, 0.2, z, -0.15, 0.16) * fr
KEYS += [
  ('id_jaw',   key(dx=0.1 * np.sign(bx) * lowJaw * ss(0.05, 0.4, np.abs(bx)))),
  ('id_nose',  key(dy=-0.08 * noseT, dz=-0.02 * noseT)),
  ('id_brow',  key(dy=-0.05 * browT, dz=-0.025 * browT)),
  ('id_chin',  key(dy=-0.05 * chinT, dz=-0.08 * chinT)),
  ('id_cheek', key(dx=0.04 * np.sign(bx) * cheekT, dy=-0.02 * cheekT)),
  ('id_slim',  key(dx=-0.09 * bx * ss(-0.9, 0.1, bz))),
]

me.vertices.foreach_set('co', base.ravel())
for p in me.polygons: p.use_smooth = True
me.update()
ob.shape_key_add(name='Basis')
for nm, arr in KEYS:
    sk = ob.shape_key_add(name=nm); sk.data.foreach_set('co', arr.ravel())

# ---------- export ----------
def evaluated(nm=None):
    for kb in me.shape_keys.key_blocks: kb.value = 0.0
    if nm: me.shape_keys.key_blocks[nm].value = 1.0
    dg = bpy.context.evaluated_depsgraph_get()
    e = ob.evaluated_get(dg); m = e.to_mesh()
    m.calc_loop_triangles()
    co = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', co)
    no = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('normal', no)
    tri = np.empty(len(m.loop_triangles) * 3, dtype=np.int32); m.loop_triangles.foreach_get('vertices', tri)
    e.to_mesh_clear()
    return co.reshape(-1, 3), no.reshape(-1, 3), tri
def game(v):   # Blender (x side, -y forward, z up) -> game head frame (x forward, y up, z = -x side)
    return np.stack([-v[:, 1], v[:, 2], -v[:, 0]], 1)

co0, no0, tri = evaluated()
out = {'pos': np.round(game(co0), 5).ravel().tolist(), 'nrm': np.round(game(no0), 4).ravel().tolist(),
       'idx': tri.tolist(), 'slot': slot.tolist(), 'slots': ['skin', 'lips', 'mouth', 'brow', 'cheek'], 'morph': [],
       'eye': [round(-EYE[1], 4), round(EYE[2], 4), round(EYE[0], 4), 0.095]}
for nm, _ in KEYS:
    c, nn, _t = evaluated(nm)
    out['morph'].append({'name': nm, 'dpos': np.round(game(c - co0), 5).ravel().tolist(),
                         'dnrm': np.round(game(nn - no0), 4).ravel().tolist()})

# ---------- hair: sculpted styles that sit on this head ----------
# Each style is a shell grown from the scalp (above a hairline that clears the
# face and ears), given volume, combed strand ridges running from the crown,
# then made solid with Blender's Solidify modifier.
def mesh_obj(name, verts, faces):
    m = bpy.data.meshes.new(name); m.from_pydata(verts, [], faces); m.update()
    o = bpy.data.objects.new(name, m); bpy.context.collection.objects.link(o); return o
def export_obj(o):
    for p_ in o.data.polygons: p_.use_smooth = True
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); m = e.to_mesh(); m.calc_loop_triangles()
    co = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', co)
    no = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('normal', no)
    tri = np.empty(len(m.loop_triangles) * 3, dtype=np.int32); m.loop_triangles.foreach_get('vertices', tri)
    e.to_mesh_clear()
    co = co.reshape(-1, 3); no = no.reshape(-1, 3)
    return {'pos': np.round(game(co), 5).ravel().tolist(), 'nrm': np.round(game(no), 4).ravel().tolist(), 'idx': tri.tolist()}
BL = base.copy(); Ln = np.linalg.norm(BL, axis=1); wn = (-BL[:, 1]) / Ln
hairline = np.interp(wn, [-1, -0.5, -0.25, 0.2, 0.55, 1], [-0.62, -0.42, 0.22, 0.3, 0.5, 0.56])
scalp = BL[:, 2] > hairline
polys = [tuple(p_.vertices) for p_ in me.polygons]
def scalp_shell(thick):
    keep = [pl for pl in polys if all(scalp[v] for v in pl)]
    used = sorted({v for pl in keep for v in pl}); ix = {v: i for i, v in enumerate(used)}
    V = BL[used]; nn = V / np.linalg.norm(V, axis=1)[:, None]
    V = V + nn * thick(V)[:, None]
    return V, [tuple(ix[v] for v in pl) for pl in keep]
def strands(V, k=26, amp=0.012):
    ang = np.arctan2(V[:, 0], -V[:, 1]); h = V[:, 2]
    return 1 + amp * np.sin(ang * k + h * 3.0) / 0.012 * 0.012
def solid(o, t=0.035):
    md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = t; md.offset = -1
HAIR = {}
# crop: short, fuller on top and swept forward
def t_crop(V):
    up = np.clip((V[:, 2] - 0.2) / 0.8, 0, 1); fw = np.clip(-V[:, 1], 0, 1)
    ang = np.arctan2(V[:, 0], -V[:, 1])
    return 0.035 + 0.09 * up ** 1.3 + 0.04 * up * fw + 0.012 * np.sin(ang * 26 + V[:, 2] * 4)
V, F = scalp_shell(t_crop); o = mesh_obj('crop', [tuple(v) for v in V], F); solid(o); HAIR['crop'] = export_obj(o)
# long: the crop plus a fall of hair down the back to the shoulders
def t_long(V):
    ang = np.arctan2(V[:, 0], -V[:, 1])
    return 0.045 + 0.05 * np.clip((V[:, 2] - 0.2) / 0.8, 0, 1) + 0.014 * np.sin(ang * 22 + V[:, 2] * 3)
V, F = scalp_shell(t_long)
nu, nv = 36, 18
vs = []; fs = []
for j in range(nv + 1):
    t = j / nv; zz = 0.35 - t * 2.4
    for i in range(nu + 1):
        a_ = math.radians(-118 + 236 * i / nu)
        r = 0.86 + 0.1 * math.sin(t * math.pi) + 0.08 * t
        flare = 1 + 0.15 * t
        ridge = 0.02 * math.sin(i * 1.9 + t * 4)
        vs.append((math.sin(a_) * (r + ridge) * 0.82 * flare, math.cos(a_) * (r + ridge) * 0.95 + 0.06 * t, zz))
for j in range(nv):
    for i in range(nu):
        a0 = j * (nu + 1) + i; fs.append((a0, a0 + 1, a0 + nu + 2, a0 + nu + 1))
off = len(V); allv = [tuple(v) for v in V] + vs; allf = F + [tuple(q + off for q in f_) for f_ in fs]
o = mesh_obj('long', allv, allf); solid(o, 0.04); HAIR['long'] = export_obj(o)
# spiky: a short base with tapered spikes swept back from the crown
V, F = scalp_shell(lambda V: 0.04 + 0.03 * np.clip((V[:, 2] - 0.2) / 0.8, 0, 1))
o = mesh_obj('spiky', [tuple(v) for v in V], F); solid(o)
spk = []
rng = np.random.default_rng(7)
for i in range(16):
    th = math.radians(rng.uniform(-150, 150)); el = rng.uniform(0.25, 0.85)
    d = np.array([math.sin(th) * math.cos(el) * 0.82, -math.cos(th) * math.cos(el), math.sin(el)])
    d /= np.linalg.norm(d)
    if d[2] * 1.0 < hairline[np.argmin(np.linalg.norm(BL / Ln[:, None] - d, axis=1))] / 1.0 and d[2] < 0.2: continue
    bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=0.17, radius2=0.0, depth=0.55, location=tuple(d * 0.98 + d * 0.22))
    c = bpy.context.active_object
    tgt = d + np.array([0, 0.45, 0.15]); tgt /= np.linalg.norm(tgt)
    c.rotation_mode = 'QUATERNION'
    from mathutils import Vector
    c.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector(tuple(tgt)))
    spk.append(c)
bpy.ops.object.select_all(action='DESELECT')
for c in spk: c.select_set(True)
o.select_set(True); bpy.context.view_layer.objects.active = o
bpy.ops.object.modifier_apply(modifier='s')
bpy.ops.object.join()
HAIR['spiky'] = export_obj(bpy.context.active_object)
out['hair'] = HAIR
print('HAIR', {k: len(v['idx']) // 3 for k, v in HAIR.items()})
os.makedirs(OUT, exist_ok=True)
with open(os.path.join(OUT, 'face.json'), 'w') as f: json.dump(out, f, separators=(',', ':'))
print('FACE verts', n, 'tris', len(tri) // 3, 'eye', out['eye'])

# ---------- review renders (Cycles, skin with subsurface, glossy eyes) ----------
if RENDER:
    pal = [(0.72, 0.48, 0.36), (0.55, 0.27, 0.25), (0.06, 0.02, 0.02), (0.12, 0.08, 0.05), (0.74, 0.45, 0.38)]
    col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, s in enumerate(slot): col.data[i].color = (*pal[s], 1.0)
    mat = bpy.data.materials.new('skin'); mat.use_nodes = True
    nt = mat.node_tree; bsdf = nt.nodes['Principled BSDF']
    ca = nt.nodes.new('ShaderNodeVertexColor'); ca.layer_name = 'Col'
    nt.links.new(ca.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.5
    bsdf.inputs['Subsurface Weight'].default_value = 0.25
    bsdf.inputs['Subsurface Radius'].default_value = (0.3, 0.12, 0.08)
    me.materials.append(mat)
    for s_ in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=24, radius=0.095, location=(s_ * EYE[0], EYE[1], EYE[2]))
        e = bpy.context.active_object
        em = bpy.data.materials.new('eye'); em.use_nodes = True
        b2 = em.node_tree.nodes['Principled BSDF']
        b2.inputs['Base Color'].default_value = (0.9, 0.88, 0.85, 1); b2.inputs['Roughness'].default_value = 0.08
        e.data.materials.append(em)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.05, location=(s_ * EYE[0], EYE[1] - 0.082, EYE[2]))
        ir = bpy.context.active_object; ir.scale = (1, 0.4, 1)
        im = bpy.data.materials.new('iris'); im.use_nodes = True
        b3 = im.node_tree.nodes['Principled BSDF']
        b3.inputs['Base Color'].default_value = (0.12, 0.07, 0.03, 1); b3.inputs['Roughness'].default_value = 0.05
        ir.data.materials.append(im)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.cycles.device = 'CPU'
    sc.render.resolution_x = 360; sc.render.resolution_y = 420
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True
    wd.node_tree.nodes['Background'].inputs['Color'].default_value = (0.05, 0.06, 0.08, 1)
    bpy.ops.object.light_add(type='AREA', location=(-2.5, -3, 2)); kl = bpy.context.active_object
    kl.data.energy = 220; kl.data.size = 2; kl.rotation_euler = (math.radians(60), 0, math.radians(-40))
    bpy.ops.object.light_add(type='AREA', location=(3, 1.5, 1.5)); rl = bpy.context.active_object
    rl.data.energy = 160; rl.data.size = 1.5; rl.data.color = (0.6, 0.75, 1.0); rl.rotation_euler = (math.radians(70), 0, math.radians(120))
    bpy.ops.object.camera_add(); cam = bpy.context.active_object; sc.camera = cam; cam.data.lens = 85
    bpy.ops.object.empty_add(location=(0, 0, -0.15)); aim = bpy.context.active_object
    tc = cam.constraints.new('TRACK_TO'); tc.target = aim; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
    sc.view_settings.view_transform = 'AgX'
    views = {'front': (0, -8, 0.0), 'three': (-4.8, -6.2, 0.5), 'side': (-8, 0, 0.0)}
    for vn, loc in views.items():
        cam.location = loc
        for nm in [None] + [k_ for k_, _ in KEYS]:
            if vn != 'front' and nm and nm.startswith('id_'): continue
            if vn == 'side' and nm: continue
            for kb in me.shape_keys.key_blocks: kb.value = 0.0
            if nm: me.shape_keys.key_blocks[nm].value = 1.0
            sc.render.filepath = os.path.join(OUT, 'face-%s-%s.png' % (vn, nm or 'neutral'))
            bpy.ops.render.render(write_still=True)
    print('RENDERED')
