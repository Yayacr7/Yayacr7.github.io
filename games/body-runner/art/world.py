"""World pieces: redcell, white, oxygen, plaque, valve, vessel, marrow, pod.
usage: blender -b --factory-startup --python art/world.py -- NAME [fast]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
A = sys.argv[sys.argv.index('--') + 1:]; NAME = A[0]; FAST = 'fast' in A
reset()
def static(name, high, low, size, extrude, rough, ao, thin, sss=(1, .3, .15), cam=((0, 0, 0), 3.2, .3, 25), lods=(), **k):
    imgs = bake_set(high, low, name, size, extrude, rough, ao, thin); m = pbr(name, imgs, sss_radius=sss, sss=.4, scale=.12); set_mat(low, m); obs = [low]
    for i, r in enumerate(lods): o = decimate(low, r, f'{low.name}_lod{i+1}'); obs.append(o)
    export_glb(obs, name); cycles_render(name, [low] + k.get('also', []), *cam)

if NAME == 'redcell':
    def fn(P):
        rho = np.hypot(P[..., 0], P[..., 2]); ring = np.hypot((rho - .70), P[..., 1]) - .255; web = np.maximum(rho - .70, np.abs(P[..., 1]) - .085); return smin(ring, web, .2)
    high = sdf_mesh(fn, (-1.05, -.4, -1.05), (1.05, .4, 1.05), .0125); relax(high, 5)
    P = co(high); P = P * (1 + .025 * fbm(P, 1.3, 2, 4))[:, None]; P[:, 1] += .035 * P[:, 0] * P[:, 2] + .02 * np.sin(P[:, 0] * 2.4); set_co(high, P)   # not a perfect coin
    
    # clean lathe cage (poles on the dimples) wrapped on to the sculpt: no pinches on a shape seen hundreds of times
    nr, ns = 18, 44; pt = [V(0, .3, 0)] + [V(math.sin(t) * .955 * math.cos(a), math.cos(t) * .3, math.sin(t) * .955 * math.sin(a)) for t in np.linspace(0, math.pi, nr + 1)[1:-1] for a in np.arange(ns) / ns * 2 * math.pi] + [V(0, -.3, 0)]
    fc = [(0, 1 + i, 1 + (i + 1) % ns) for i in range(ns)] + [(1 + j * ns + i, 1 + (j + 1) * ns + i, 1 + (j + 1) * ns + (i + 1) % ns, 1 + j * ns + (i + 1) % ns) for j in range(nr - 2) for i in range(ns)] + [(len(pt) - 1, 1 + (nr - 2) * ns + (i + 1) % ns, 1 + (nr - 2) * ns + i) for i in range(ns)]
    low = mesh_from('redcell', pt, fc); active(low); m = low.modifiers.new('sw', 'SHRINKWRAP'); m.target = high; m.wrap_method = 'NEAREST_SURFACEPOINT'; bpy.ops.object.modifier_apply(modifier='sw'); relax(low, 3)
    if np.einsum('ij,ij->i', normals(low), co(low) * np.array([1, 6, 1])).mean() < 0: low.data.flip_normals()
    P = co(high); rho = np.hypot(P[:, 0], P[:, 2]); d1, d2, _ = cells(P, 21, 3); peb = ss(0, .5, d2 - d1)
    displace(high, (peb - .5) * .003 + fbm(P, 5, 4, 1) * .010 + fbm(P, 30, 2, 8) * .0012); c = np.tile(hexc('#b8161f'), (len(P), 1)); c = lerp(c, hexc('#ea4a3a'), (ss(.45, .9, rho) * .7)[:, None]); c = lerp(c, hexc('#6e0a18'), (ss(.5, .1, rho) * .45)[:, None]); c = lerp(c, hexc('#8c0f1c'), ((1 - peb) * .15)[:, None]); paint(high, c)
    unwrap(low); static(NAME, high, low, 512, .03, (.22, .42), .4, .4, lods=(.30, .09))
elif NAME == 'white':
    def fn(P):
        d = ellipsoid(P, (0, 0, 0), (1, .93, .97)); r = fbm(P, 2.1, 2, 5); b1 = cells(P, 2.3, 11)[0]; b2 = cells(P + .3, 4.6, 5)[0]   # soft blebs, big and small
        return (d - .24 * ss(.75, .0, b1) - .07 * ss(.6, 0, b2) - .05 * r) * .75
    high = sdf_mesh(fn, (-1.35,) * 3, (1.35,) * 3, .017); relax(high, 4); low = retopo(high, 3000, 'white'); P = co(high); N = np.linalg.norm(P, axis=1); d1, d2, _ = cells(P, 11, 3)
    displace(high, ss(.45, .1, d1) * .014 + fbm(P, 9, 3, 1) * .012); c = np.tile(hexc('#d9d3ea'), (len(P), 1)); c = lerp(c, hexc('#fff6ec'), ss(1.08, 1.28, N)[:, None]); c = lerp(c, hexc('#a99ad0'), (ss(1.14, .98, N) * .8)[:, None]); c = lerp(c, hexc('#f0b9cf'), (ss(.35, .1, d1) * .35)[:, None]); paint(high, c)
    L = [((-.38, .1, .22), .33), ((.05, 0, .36), .30), ((.40, .05, .04), .32), ((.12, -.05, -.34), .30)]
    def nf(P):
        d = None
        for i, (q, r) in enumerate(L): s = sphere(P, q, r); d = s if d is None else smin(d, s, .05)
        for i in range(3): d = smin(d, capsule(P, L[i][0], L[i + 1][0], .11), .06)
        return d + .02 * fbm(P, 6, 3, 2)
    nh = sdf_mesh(nf, (-.85,) * 3, (.85,) * 3, .025, 'nh'); relax(nh, 3); nu = retopo(nh, 900, 'nucleus'); f = fbm(co(nu), 6, 3, 4) * .5 + .5; paint(nu, lerp(hexc('#4a1f86'), hexc('#a25ad6'), f[:, None]))
    unwrap(low); imgs = bake_set(high, low, NAME, 512 if FAST else 1024, .06, (.2, .42), .4, .5); set_mat(low, pbr(NAME, imgs, sss_radius=(.8, .7, 1), sss=.6, scale=.25)); set_mat(nu, pbr('nucleus', vcol=True, rough=.4)); export_glb([low, nu], NAME); cycles_render(NAME, [low], (0, 0, 0), 4.2, .3, 25)
elif NAME == 'oxygen':
    fn = lambda P: smin(sphere(P, (-.42, 0, 0), .56), sphere(P, (.42, 0, 0), .56), .16)
    high = sdf_mesh(fn, (-1.1, -.7, -.7), (1.1, .7, .7), .03); relax(high, 3); low = retopo(high, 420, 'oxygen'); P = co(low); paint(low, lerp(hexc('#58c8ff'), hexc('#e8fbff'), ss(-.2, .5, P[:, 2])[:, None])); set_mat(low, pbr('oxygen', vcol=True, emit=hexc('#2a86c8'), rough=.12, coat=1)); export_glb([low], NAME); cycles_render(NAME, [low], (0, 0, 0), 3.4)
elif NAME == 'plaque':
    # a waxy yellow build-up; sits on the wall (z=0 plane) and bulges toward +z
    rng = np.random.default_rng(5); BL = [(V(rng.normal(0, .38), rng.normal(0, .62), rng.uniform(-.05, .22)), rng.uniform(.2, .42)) for _ in range(26)]
    def fn(P):
        d = ellipsoid(P, (0, 0, -.12), (.95, 1.45, .55))
        for q, r in BL: d = smin(d, sphere(P, q + V(0, 0, .12), r), .10)
        return smax(d, -(P[..., 2] + .28), .05)
    high = sdf_mesh(fn, (-1.5, -2.0, -.45), (1.5, 2.0, 1.1), .02); relax(high, 4); low = retopo(high, 1300, 'plaque'); P = co(high); d1, d2, _ = cells(P, 5.5, 3); peb = ss(0, .4, d2 - d1)
    displace(high, (peb - .5) * .035 + fbm(P, 7, 4, 1) * .022 + fbm(P, 28, 2, 3) * .004); c = np.tile(hexc('#e2b64a'), (len(P), 1)); c = lerp(c, hexc('#fff0b8'), (ss(.35, .75, P[:, 2]) * .8)[:, None]); c = lerp(c, hexc('#9a5a1e'), ((1 - peb) * .75)[:, None]); c = lerp(c, hexc('#a8332c'), ss(.1, -.2, P[:, 2])[:, None]); paint(high, c)
    unwrap(low); static(NAME, high, low, 512, .07, (.18, .45), .5, .4, sss=(1, .7, .2), cam=((0, 0, .1), 5, .5, 35), lods=(.3,))
elif NAME == 'valve':
    # one leaflet of three: a pocket-shaped sail. hinge along the arc at the wall, free edge toward the middle
    nu_, nv_ = 150, 120; pts = []; 
    def surf(u, v, off):   # u across the arc (-1..1), v from the wall (0) to the free edge (1)
        ang = u * math.pi / 3 * .985; r = 1.0 - v * (1 - .06 * np.abs(u)) * 1.0 ; belly = .55 * np.sin(v * math.pi * .55) * np.cos(u * math.pi / 2) ** .5
        edge = np.maximum(1.0 - v, 0); rad = 1.02 * edge * 1 + v * np.abs(u) * .93; x = np.sin(ang) * np.maximum(rad, .015); z = -np.cos(ang) * np.maximum(rad, .015); return np.stack([x, belly - .18 * v + off, z], -1)
    fs = []
    for side in (0, 1):
        u, v = np.meshgrid(np.linspace(-1, 1, nu_), np.linspace(0, 1, nv_)); S = surf(u, v, (-.012 if side else .012) * (1 + 1.4 * ss(.9, 1, v))); base = side * nu_ * nv_; pts.append(S.reshape(-1, 3))
        for j in range(nv_ - 1):
            for i in range(nu_ - 1): q = base + j * nu_ + i; f = (q, q + 1, q + nu_ + 1, q + nu_); fs.append(f if side else f[::-1])
    bd = [i for i in range(nu_)] + [j * nu_ + nu_ - 1 for j in range(1, nv_)] + [(nv_ - 1) * nu_ + i for i in range(nu_ - 2, -1, -1)] + [j * nu_ for j in range(nv_ - 2, 0, -1)]; M = nu_ * nv_
    for i in range(len(bd)): a, b = bd[i], bd[(i + 1) % len(bd)]; fs.append((a, b, b + M, a + M))
    high = mesh_from('high', np.concatenate(pts), fs); low = decimate(high, .035, 'valve'); low.data.polygons.foreach_set('use_smooth', np.ones(len(low.data.polygons), bool)); P = co(high); r = np.hypot(P[:, 0], P[:, 2]); a = np.arctan2(P[:, 0], -P[:, 2])
    fib = np.sin(a * 60 + fbm(P, 4, 3, 2) * 9); displace(high, (fib * .004 + fbm(P, 9, 3, 1) * .008) * ss(.0, .12, r) * ss(1.0, .93, r) * ss(1.03, .92, np.abs(a) / (math.pi / 3))); c = np.tile(hexc('#f2c4b4'), (len(P), 1)); c = lerp(c, hexc('#c8483f'), (ss(.6, 1, r))[:, None]); c = lerp(c, hexc('#ffe9da'), (ss(.2, .9, fib) * .6)[:, None]); c = lerp(c, hexc('#b03038'), (ss(.52, .6, fbm(P, 3.4, 4, 9) * .5 + .5) * .35)[:, None]); paint(high, c)
    unwrap(low); static(NAME, high, low, 512, .04, (.2, .42), .3, .12, cam=((0, .1, -.5), 3.4, .4, 30))
elif NAME == 'vessel':
    # wall module: radius 1, 4 long, tiles in both directions. High = 0.9M-quad sculpt of the endothelium.
    LZ = 4.0; NT, NZ = (900, 600) if FAST else (1400, 900); nt, nz = 15, 7; rng = np.random.default_rng(11); J = rng.uniform(.12, .88, (nt, nz, 2)); HT = rng.uniform(0, 1, (nt, nz))
    def height(U, Zv):   # u, v in 0..1, periodic
        a, b = U * nt, Zv * nz; ia, ib = np.floor(a).astype(int), np.floor(b).astype(int); d1 = np.full(U.shape, 9.); d2 = d1.copy(); idn = d1 * 0; cx = d1 * 0; cy = d1 * 0
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                q = J[(ia + i) % nt, (ib + j) % nz]; dx, dy = ia + i + q[..., 0] - a, ib + j + q[..., 1] - b; d = np.hypot(dx, dy * .92); n = d < d1; d2 = np.where(n, d1, np.minimum(d2, d)); cx, cy = np.where(n, dx, cx), np.where(n, dy, cy); idn = np.where(n, HT[(ia + i) % nt, (ib + j) % nz], idn); d1 = np.where(n, d, d1)
        t = 2 * math.pi; C = np.stack([np.cos(U * t) * 2, np.sin(U * t) * 2, np.cos(Zv * t) * 1.3 + 7, np.sin(Zv * t) * 1.3], -1); PP = C[..., :3] + C[..., 3:] * np.array([.7, .4, .9])
        body = ss(0, .55, d2 - d1); nuc = np.exp(-((cx / .22) ** 2 + (cy / .27) ** 2)); folds = fbm(PP, 1.2, 3, 3); fine = fbm(PP, 13, 3, 6); fiber = np.sin(U * t * 90 + folds * 9 + fbm(PP, 3, 2, 8) * 5)
        long = np.sin(U * t * 5 + 2.4 * np.sin(Zv * t) + folds * 2)   # long soft folds along the flow
        return body, nuc, folds, fine, fiber, long, idn
    def rad(b, n, f, fi, fb, lg): return 1 - (b * .030 + n * .042 + f * .05 + lg * .035 + fi * .0045 + fb * .0016 * b)
    u, v = np.meshgrid(np.arange(NT) / NT, np.linspace(0, 1, NZ + 1)); B_ = height(u, v % 1.); R = rad(*B_[:6]); a = u * 2 * math.pi
    pts = np.stack([np.cos(a) * R, -(v * LZ), np.sin(a) * R], -1).reshape(-1, 3); q = np.arange(NT * NZ); i, j = q % NT, q // NT; fs = np.stack([j * NT + i, j * NT + (i + 1) % NT, (j + 1) * NT + (i + 1) % NT, (j + 1) * NT + i], 1)
    me = bpy.data.meshes.new('high'); me.from_pydata(pts, [], fs); me.update(); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); high = bpy.data.objects.new('high', me); bpy.context.scene.collection.objects.link(high); log('vessel high', len(fs))
    if normals(high)[0] @ pts[0] > 0: high.data.flip_normals()
    b, n, f, fi, fb, lg, idn = [x.reshape(-1) for x in B_]; c = np.tile(hexc('#b3242c'), (len(pts), 1)); c = lerp(c, hexc('#e0574a'), (n * .75 + b * .15).clip(0, 1)[:, None]); c = lerp(c, hexc('#5e0a1a'), ((1 - b) * .8)[:, None]); c = lerp(c, hexc('#d0403c'), (idn * .35)[:, None]); c = lerp(c, hexc('#7c1430'), (ss(.0, .6, -lg) * .35)[:, None]); c = lerp(c, hexc('#ff9a78'), (n ** 3 * .35)[:, None]); paint(high, c)
    nt2, nz2 = 72, 24; u, v = np.meshgrid(np.arange(nt2) / nt2, np.linspace(0, 1, nz2 + 1)); H = height(u, v % 1.); R2 = 1 - (H[0] * .012 + H[1] * .03 + H[2] * .05 + H[5] * .035); a = u * 2 * math.pi
    P2 = np.stack([np.cos(a) * R2, -(v * LZ), np.sin(a) * R2], -1).reshape(-1, 3); F2 = [(j * nt2 + i, j * nt2 + (i + 1) % nt2, (j + 1) * nt2 + (i + 1) % nt2, (j + 1) * nt2 + i) for j in range(nz2) for i in range(nt2)]; low = mesh_from('vessel', P2, F2)
    if normals(low)[0] @ P2[0] > 0: low.data.flip_normals(); 
    lay = low.data.uv_layers.new(name='UVMap')
    for p in low.data.polygons:
        ii = [vi % nt2 for vi in p.vertices]; wrap = max(ii) == nt2 - 1 and min(ii) == 0
        for li, vi in zip(p.loop_indices, p.vertices): i, j = vi % nt2, vi // nt2; lay.data[li].uv = ((i + (nt2 if wrap and i == 0 else 0)) / nt2, j / nz2)
    bpy.context.scene.render.bake.margin = 0; static(NAME, high, low, 1024 if FAST else 2048, .09, (.16, .42), .22, .10, cam=((0, -2.2, 0), 2.1, .02, 4, 20, 520, 32))
elif NAME == 'marrow':
    # the cathedral: spongy bone struts round an open cave, wet and honeycombed
    def fn(P):
        w = P + .55 * np.stack([noise(P, .55, k) for k in (1, 2, 3)], -1); s = 1.45; g = np.sin(w[..., 0] * s) * np.cos(w[..., 1] * s) + np.sin(w[..., 1] * s) * np.cos(w[..., 2] * s) + np.sin(w[..., 2] * s) * np.cos(w[..., 0] * s)
        strut = (np.abs(g) - .34 - .12 * noise(P, .9, 7)) / 2.2; hole = .20 - np.abs(noise(P, 1.15, 21)) ; strut = smax(strut, (-.10 + .32 * (noise(P, 1.05, 21) > 9)) * np.ones_like(strut) + (noise(P, 1.0, 33) - .42) * .5, .12)
        cave = ellipsoid(P, (0, 0, .3), (4.3, 6.2, 3.3)); cave = smin(cave, capsule(P, (0, -9, .8), (0, 0, .4), 2.0, 2.4), .8); d = smax(strut, -cave - .25 * noise(P, .8, 5), .35)
        floor = P[..., 2] + 2.35 + .35 * noise(P * np.array([1, 1, 0]), .7, 9) + .1 * noise(P, 2.1, 4); d = smin(d, floor, .5); return smax(d, ellipsoid(P, (0, 0, 0), (7.6, 9.4, 6.2)), .2)
    high = sdf_mesh(fn, (-8, -9.6, -4.2), (8, 9.6, 6.4), .085 if FAST else .062); relax(high, 4); log('marrow high', len(high.data.vertices)); low = decimate(high, .055 if FAST else .034, 'marrow'); low.data.polygons.foreach_set('use_smooth', np.ones(len(low.data.polygons), bool))
    P = co(high); d1, d2, idn = cells(P, 1.9, 3); peb = ss(0, .5, d2 - d1); sm = fbm(P, 1.3, 4, 2); displace(high, (peb - .5) * .05 + fbm(P, 3.2, 4, 1) * .05)
    c = np.tile(hexc('#d98a5a'), (len(P), 1)); c = lerp(c, hexc('#ffd9a0'), (ss(-.2, .5, sm) * .6)[:, None]); c = lerp(c, hexc('#a02c3c'), ((1 - peb) * .7)[:, None]); c = lerp(c, hexc('#b0365a'), (ss(-1.4, -2.4, P[:, 2]) * .65)[:, None]); c = lerp(c, hexc('#8c3a86'), (ss(1.5, 4., P[:, 2]) * .5)[:, None]); paint(high, c)
    unwrap(low, 66, .003); static(NAME, high, low, 1024 if FAST else 2048, .2, (.2, .48), 1.0, .8, cam=((0, 3, -.2), 8.5, .05, 0, 22, 520, 32))
elif NAME == 'pod':
    # the birth pod: an open bud of petals with a membrane tag that says "B-" and is torn after the dash
    def fn(P):
        r = np.linalg.norm(P * np.array([1, 1, .92]), axis=-1); shell = np.abs(r - .92) - (.045 + .03 * ss(.3, -.8, P[..., 2])); a = np.arctan2(P[..., 0], -P[..., 1])
        lip = .28 + .24 * np.cos(a * 5) - .25 * np.cos(a); d = smax(shell, P[..., 2] - lip, .06); d = smin(d, capsule(P, (0, 0, -.9), (0, .1, -1.7), .3, .42), .3)
        for k in range(5): b = k * 6.283 / 5 + .4; d = smin(d, path(P, [(math.cos(b) * .2, math.sin(b) * .2, -1.1), (math.cos(b) * .8, math.sin(b) * .8, -1.35), (math.cos(b) * 1.3, math.sin(b) * 1.3, -1.7)], [.16, .1, .04]), .16)
        return d
    high = sdf_mesh(fn, (-1.45, -1.45, -1.95), (1.45, 1.45, 1.05), .017); relax(high, 4); low = decimate(high, .016, 'pod'); low.data.polygons.foreach_set('use_smooth', np.ones(len(low.data.polygons), bool)); P = co(high); a = np.arctan2(P[:, 0], P[:, 1]); vein = 1 - np.abs(noise(P + .2 * fbm(P, 3, 3, 1)[:, None], 3.2, 6)) * 5
    displace(high, np.clip(vein, 0, 1) * .022 + np.sin(a * 40 + P[:, 2] * 5) * .004 + fbm(P, 8, 3, 2) * .008); c = np.tile(hexc('#e89a6a'), (len(P), 1)); c = lerp(c, hexc('#ffe2b4'), ss(-.2, .5, P[:, 2])[:, None]); c = lerp(c, hexc('#c2385a'), (np.clip(vein, 0, 1) * .75)[:, None]); c = lerp(c, hexc('#8c2f4a'), ss(-.9, -1.6, P[:, 2])[:, None]); paint(high, c); unwrap(low)
    # tag
    n = 40; pt, fc = [], []; rng = np.random.default_rng(1); tear = np.interp(np.linspace(0, 1, n + 1), np.linspace(0, 1, 12), rng.uniform(-.05, .05, 12))
    for s in (0, 1):
        for i in range(n + 1): z = i / n * 2 - 1; hw = (1 - abs(z) ** 5 * .25); pt += [V(-.24 * hw, .012 * s, z * .15), V(.20 + tear[i] + .04 * math.sin(i * 2.3), .012 * s + .02, z * .15)]
    m = 2 * (n + 1)
    for i in range(n): q = 2 * i; fc += [(q, q + 1, q + 3, q + 2), (m + q, m + q + 2, m + q + 3, m + q + 1), (q, q + 2, m + q + 2, m + q), (q + 1, m + q + 1, m + q + 3, q + 3)]
    tag = mesh_from('tag', pt, fc, False); paint(tag, np.tile(hexc('#fff0cf'), (len(pt), 1)))
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = 'B-'; cu.size = .27; cu.extrude = .006; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; to = bpy.data.objects.new('txt', cu); bpy.context.scene.collection.objects.link(to); to.rotation_euler.x = math.pi / 2; to.location = (0, -.01, .0); active(to); bpy.ops.object.convert(target='MESH'); bpy.ops.object.transform_apply(); to = bpy.context.view_layer.objects.active; paint(to, np.tile(hexc('#6a1c3a'), (len(to.data.vertices), 1)))
    tag = join([tag, to], 'tag'); set_mat(tag, pbr('tag', vcol=True, rough=.5, coat=.2)); set_co(tag, co(tag) + V(0, -1.12, -.30))
    imgs = bake_set(high, low, NAME, 512, .05, (.2, .42), .4, .2); set_mat(low, pbr(NAME, imgs, sss_radius=(1, .5, .3), sss=.6, scale=.2)); export_glb([low, tag], NAME); cycles_render(NAME, [low, tag], (0, 0, -.3), 5.2, .25, 12)
