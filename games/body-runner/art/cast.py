"""Everyone else in the slice: Ferra, Gran Stem, a platelet, a hungry tissue cell, a bacterium.
usage: blender -b --factory-startup --python art/cast.py -- NAME [fast]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
A = sys.argv[sys.argv.index('--') + 1:]; NAME = A[0]; FAST = 'fast' in A; SZ = 512 if FAST else 1024
reset()
def disc(P, R, r, web):   # a dished red-cell form: ring + thin web, axis along Y
    rho = np.hypot(P[..., 0], P[..., 2]); ring = np.hypot(rho - (R - r), P[..., 1]) - r
    w = np.maximum(rho - (R - r), np.abs(P[..., 1]) - web); return smin(ring, w, r * .8)
def limb(A, pts, rad, hand, tips, hr, tr, k=.03):
    a = path(A, pts + [hand], rad); h = ellipsoid(A, hand, hr)
    for t in tips: h = smin(h, capsule(A, hand, t, tr * 1.15, tr), .014)
    return smin(a, h, k)
def arm_bones(B, pts, hand, parent):
    for s, g in (('L', 1), ('R', -1)):
        m = lambda p: (p[0] * g, p[1], p[2])
        B['arm' + s] = (m(pts[0]), m(pts[1]), parent); B['fore' + s] = (m(pts[1]), m(pts[2]), 'arm' + s); B['hand' + s] = (m(pts[2]), m(hand), 'fore' + s)
def arm_weights(W, P, wa, x1, x2, e=.05):
    X = P[:, 0]; t1 = ss(x1 - e, x1 + e, np.abs(X)); t2 = ss(x2 - e, x2 + e, np.abs(X))
    for s, g in (('L', 1), ('R', -1)):
        q = X * g > 0; W['arm' + s] = wa * q * (1 - t1); W['fore' + s] = wa * q * t1 * (1 - t2); W['hand' + s] = wa * q * t2
def finish(name, low, imgs, face, B, W, eye, pup, size, skin_sss, skincol, extra=(), cam=((0, 0, 0), 3.2, .08, 18), open_deg=(48, -48), key=('smile', .6), alpha=1., deep='#3a0a18'):
    B.update(face.bones); rig = armature(B, name.capitalize() + 'Rig'); set_mat(low, pbr(name + '_skin', imgs, sss_radius=skin_sss, sss=.5, scale=.12, alpha=alpha)); bind(low, rig, W); low.name = 'body'
    ex = []
    for o, bone in extra: rigid(o, rig, bone); ex.append(o)
    em = pbr('eye', {'base': eye_image('eye_' + name, eye, pupil=pup, size=size)}, rough=.12, sss=.1, coat=1); mm = pbr('mouthIn', {'base': mouth_image('mouth_' + name, deep)}, rough=.35, coat=.5); sk = pbr('facekit', vcol=True, rough=.34, sss_radius=skin_sss)
    obs = face.finish(rig, {'eye': em, 'skin': sk, 'mouthIn': mm, 'mouthLip': sk}); allo = [rig, low] + ex + obs; export_glb(allo, name)
    for s in 'LR':
        for k, d in zip('UD', open_deg): b = rig.pose.bones['lid' + k + s]; b.rotation_mode = 'XYZ'; b.rotation_euler.x = math.radians(d)
    for o in obs:
        if o.data.shape_keys: o.data.shape_keys.key_blocks[key[0]].value = key[1]
    cycles_render(name, allo[1:], *cam)

if NAME == 'ferra':
    AR = [(.60, 0, -.06), (.80, -.06, -.17), (.93, -.14, -.05)]; HD = (.985, -.18, .045)
    TIPS = [(1.10, -.19, .16), (1.13, -.21, .06), (1.07, -.24, -.045), (.93, -.28, .10)]
    def parts(P):
        Q = P.copy(); Q[..., 0] = np.abs(Q[..., 0]); b = disc(P, .70, .215, .10); a = limb(Q, AR, [.115, .092, .088, .09], HD, TIPS, (.12, .10, .115), .046); return b, a
    fn = lambda P: (lambda b, a: smin(b, a, .06))(*parts(P))
    high = sdf_mesh(fn, (-1.25, -.5, -.8), (1.25, .4, .8), .0095); relax(high, 5); form = copy(high, 'form'); low = retopo(high, 4200, 'body')
    P = co(high); N = normals(high); b, a = parts(P); rho = np.hypot(P[:, 0], P[:, 2]); th = np.arctan2(P[:, 2], P[:, 0]); front = P[:, 1] < 0
    d1, d2, _ = cells(P, 26, 3); peb = ss(.0, .45, d2 - d1)
    scuff = ss(.25, .6, fbm(P * np.array([1, 1, 2.2]), 7, 4, 12)) * ss(.48, .62, rho)
    det = (peb - .5) * .0009 + fbm(P, 4, 4, 1) * .012 * ss(.35, .6, rho) - scuff * .008 + np.sin(th * 46 + fbm(P, 5, 2, 7) * 5) * .0022 * ss(.42, .55, rho) * ss(.69, .6, rho)
    # tired folds under the eyes, laugh lines, an old notch in the rim, a scar over one eye
    ax = np.abs(P[:, 0])
    for k, (ex, ez, r0) in enumerate([(.185, .075, .185), (.185, .075, .212)]):
        d = np.abs(np.hypot((ax - ex), (P[:, 2] - ez)) - r0); det -= np.exp(-(d / .008) ** 2) * .007 * front * ss(.02, -.06, P[:, 2] - ez) * ss(.0, .1, ax)
    sc = np.abs((P[:, 0] + .27) * .9 + (P[:, 2] - .3) * .42); mk = front * ss(.17, .1, np.abs(P[:, 2] - .27)); scar = np.exp(-(sc / .010) ** 2) * mk; det -= scar * .010; det += np.exp(-((sc - .022) / .009) ** 2) * mk * .004
    notch = np.exp(-((th - 2.25) / .05) ** 2) * ss(.55, .69, rho) * (a > .08); det -= notch * .035
    isA = ss(.02, -.005, a - .0) * ss(.68, .74, ax); det += np.sin(ax * 80) * .0022 * isA * ss(.95, .88, ax); displace(high, det)
    c = np.tile(hexc('#c2262b'), (len(P), 1)); c = lerp(c, hexc('#e8483c'), (ss(.4, .66, rho) * .75)[:, None]); c = lerp(c, hexc('#7d0f1e'), ((1 - peb) * .13)[:, None]); c = lerp(c, hexc('#e07a62'), (scuff * .6)[:, None])
    c = lerp(c, hexc('#f3a48c'), (scar * .8)[:, None]); c = lerp(c, hexc('#d63a33'), (isA * .5)[:, None]); c = lerp(c, hexc('#ff7a5c'), (np.exp(-(((ax - .33) / .07) ** 2 + ((P[:, 2] + .075) / .05) ** 2)) * front * .55)[:, None]); paint(high, c)
    unwrap(low); imgs = bake_set(high, low, NAME, SZ, .025, (.24, .5), .3, .32)
    f = Face(form); f.eyes(.185, .075, .148, hexc('#cf3433'), inset=.30).brows(.195, .315, .105, .027, hexc('#5c0a16'), arch=.12).mouth(-.17, .155, hexc('#8f1420'), h=.12, talk=True)
    B = {'root': ((0, 0, -.6), (0, 0, -.4), None), 'spine': ((0, 0, -.4), (0, 0, 0), 'root'), 'head': ((0, 0, 0), (0, 0, .5), 'spine')}; arm_bones(B, AR, HD, 'spine')
    P = co(low); b, a = parts(P); wa = ss(.04, -.03, a - b) * ss(.6, .7, np.abs(P[:, 0])); hd = ss(-.35, .15, P[:, 2]); W = {'root': (1 - wa) * 0, 'spine': (1 - wa) * (1 - hd), 'head': (1 - wa) * hd}; arm_weights(W, P, wa, .80, .93)
    finish(NAME, low, imgs, f, B, W, '#c98a2e', .36, .80, (1, .25, .15), None, open_deg=(28, -45), key=('side', .8), cam=((0, 0, 0), 3.6, .06, 16))

elif NAME == 'gran':
    AR = [(.72, -.1, .0), (1.0, -.38, -.24), (.84, -.76, -.34)]; HD = (.68, -.88, -.32); TIPS = [(.42, -.96, -.18), (.36, -.98, -.33), (.42, -.97, -.48), (.64, -1.06, -.10)]
    rng = np.random.default_rng(7); roots = []
    for i in range(16):
        a0 = i / 16 * 6.283 + rng.uniform(-.15, .15); r = rng.uniform(1.25, 1.75); p0 = V(math.cos(a0) * .62, math.sin(a0) * .55, -.62); p2 = V(math.cos(a0) * r, math.sin(a0) * r * .8 + .15, -1.12 + rng.uniform(-.1, .12)); p1 = (p0 + p2) / 2 + V(0, 0, rng.uniform(-.12, .16)); roots.append((p0, p1, p2, rng.uniform(.08, .15)))
    BUD = [((0, .06, .93), .27), ((-.24, .10, .84), .17), ((.23, .13, .86), .18), ((.05, .28, .84), .2)]
    def parts(P):
        Q = P.copy(); Q[..., 0] = np.abs(Q[..., 0]); b = smin(ellipsoid(P, (0, 0, .12), (.76, .68, .74)), ellipsoid(P, (0, .03, -.42), (.92, .78, .46)), .3)
        for p0, p1, p2, r in roots: b = smin(b, path(P, [p0, p1, p2], [r * 1.5, r, r * .35]), .16)
        for q, r in BUD: b = smin(b, sphere(P, q, r), .05)
        return b, limb(Q, AR, [.17, .125, .10, .10], HD, TIPS, (.16, .12, .145), .068, .04)
    fn = lambda P: (lambda b, a: smin(b, a, .09))(*parts(P))
    high = sdf_mesh(fn, (-1.95, -1.6, -1.45), (1.95, 1.75, 1.3), .0175); relax(high, 5); form = copy(high, 'form'); low = decimate(high, 19000 / tris(high), 'body'); low.data.polygons.foreach_set('use_smooth', np.ones(len(low.data.polygons), bool))   # fingers too close for a quad remesh: it tears
    P = co(high); b, a = parts(P); ax = np.abs(P[:, 0]); front = P[:, 1] < -.2; d1, d2, _ = cells(P, 9, 3); peb = ss(0, .5, d2 - d1)
    fold = np.sin(P[:, 2] * 34 + fbm(P, 2.2, 3, 5) * 6); body = ss(.05, .2, a); fm = np.exp(-((P[:, 0] / .5) ** 2 + ((P[:, 2] - .12) / .3) ** 2)) * front
    det = (peb - .5) * .010 * (1 - .8 * fm) * (.25 + .75 * body) + fbm(P, 2.4, 4, 1) * .035 * (1 - fm) * (.15 + .85 * body) + fold * .011 * ss(.0, -.5, P[:, 2]) * body
    for r0 in (.205, .235, .262): d = np.abs(np.hypot(ax - .25, (P[:, 2] - .17) * 1.05) - r0); det -= np.exp(-(d / .010) ** 2) * .013 * front * ss(.0, -.09, P[:, 2] - .17)
    for z0 in (.47, .53, .59): det -= np.exp(-((P[:, 2] - z0 - .05 * np.cos(P[:, 0] * 9)) / .009) ** 2) * .010 * front * ss(.36, .2, ax)
    displace(high, det)
    c = np.tile(hexc('#a874c9'), (len(P), 1)); c = lerp(c, hexc('#f0b45e'), (ss(-.1, -1.0, P[:, 2]) * .85)[:, None]); c = lerp(c, hexc('#d9a6e6'), (ss(.2, .8, P[:, 2]) * .7)[:, None]); c = lerp(c, hexc('#6b3c93'), ((1 - peb) * .4 * (1 - fm))[:, None])
    bd = np.min([sphere(P, q, r) for q, r in BUD], 0); c = lerp(c, hexc('#ffd59a'), (ss(.04, -.0, bd) * ss(.7, .85, P[:, 2]) * .85)[:, None]); c = lerp(c, hexc('#ff9fb0'), (np.exp(-(((ax - .45) / .1) ** 2 + ((P[:, 2] + .03) / .07) ** 2)) * front * .5)[:, None]); paint(high, c)
    unwrap(low); imgs = bake_set(high, low, NAME, SZ, .05, (.25, .5), .5, .6)
    f = Face(form); f.eyes(.25, .17, .165, hexc('#b586d2'), inset=.38).brows(.265, .43, .13, .036, hexc('#f4dcc0'), arch=.3).mouth(-.13, .20, hexc('#7d4597'), h=.15, talk=True)
    B = {'root': ((0, 0, -1.1), (0, 0, -.8), None), 'spine': ((0, 0, -.8), (0, 0, -.2), 'root'), 'head': ((0, 0, -.2), (0, 0, .7), 'spine')}; arm_bones(B, AR, HD, 'spine')
    P = co(low); b, a = parts(P); wa = ss(.06, -.05, a - b); rt = ss(-.45, -.85, P[:, 2]); hd = ss(-.4, .1, P[:, 2]); W = {'root': (1 - wa) * rt, 'spine': (1 - wa) * (1 - rt) * (1 - hd), 'head': (1 - wa) * (1 - rt) * hd}
    X, Y = np.abs(P[:, 0]), P[:, 1]; t1 = ss(-.26, -.42, Y); t2 = ss(-.70, -.82, Y)
    for s, g in (('L', 1), ('R', -1)): q = P[:, 0] * g > 0; W['arm' + s] = wa * q * (1 - t1); W['fore' + s] = wa * q * t1 * (1 - t2); W['hand' + s] = wa * q * t2
    finish(NAME, low, imgs, f, B, W, '#8a5a2c', .34, .84, (1, .4, .8), None, open_deg=(24, -34), key=('smile', .7), cam=((0, 0, -.1), 5.6, .08, 14))

elif NAME == 'platelet':
    rng = np.random.default_rng(3); SP = []
    for i in range(9):
        a0 = i / 9 * 6.283 + rng.uniform(-.2, .2); l = rng.uniform(.62, .82); SP.append((V(math.cos(a0) * .36, 0, math.sin(a0) * .36), V(math.cos(a0) * l, rng.uniform(-.1, .14), math.sin(a0) * l)))
    def fn(P):
        b = ellipsoid(P, (0, 0, 0), (.47, .25, .45))
        for p, q in SP: b = smin(b, capsule(P, p, q, .085, .03), .09)
        return b
    high = sdf_mesh(fn, (-1.4, -.5, -1.4), (1.4, .5, 1.4), .012); relax(high, 4); form = copy(high, 'form'); low = retopo(high, 2600, 'body')
    P = co(high); rho = np.hypot(P[:, 0], P[:, 2]); d1, d2, idn = cells(P, 11, 3); front = (P[:, 1] < 0) * ss(.4, .2, rho)
    gr = ss(.4, .2, d1); displace(high, gr * .014 * (1 - front) + fbm(P, 6, 4, 1) * .010 * (1 - front) + fbm(P, 30, 2, 2) * .0014)
    c = np.tile(hexc('#f2a63a'), (len(P), 1)); c = lerp(c, hexc('#ffd98a'), (ss(.4, .8, rho))[:, None]); c = lerp(c, hexc('#d8662a'), (gr * .75 * (1 - front))[:, None]); paint(high, c)
    unwrap(low); imgs = bake_set(high, low, NAME, 512, .03, (.25, .5), .25, .3)
    f = Face(form); f.eyes(.155, .06, .135, hexc('#f2a63a'), inset=.4).brows(.16, .245, .06, .018, hexc('#8a3512')).mouth(-.13, .125, hexc('#b04e1c'), h=.11, talk=True)
    B = {'root': ((0, 0, -.4), (0, 0, -.2), None), 'spine': ((0, 0, -.2), (0, 0, 0), 'root'), 'head': ((0, 0, 0), (0, 0, .4), 'spine')}
    P = co(low); hd = ss(-.35, .1, P[:, 2]); W = {'spine': 1 - hd, 'head': hd}
    finish(NAME, low, imgs, f, B, W, '#5a3a8c', .5, .95, (1, .5, .1), None, open_deg=(58, -52), key=('wide', .9), cam=((0, 0, 0), 2.7, .05, 16))

elif NAME == 'tissue':
    # a hungry cell of the vessel wall: a soft hexagonal cushion with a face, seated in a collar
    def hexr(P): x, z = np.abs(P[..., 0]), np.abs(P[..., 2]); return np.maximum(x * .866 + z * .5, z)
    def fn(P):
        h = smax(hexr(P) - .74, ellipsoid(P, (0, .35, 0), (.98, .78, .98)), .16); rim = smax(np.abs(hexr(P) - .80) - .07, np.abs(P[..., 1] - .18) - .10, .06); return smin(h, rim, .05)
    high = sdf_mesh(fn, (-1.1, -.7, -1.1), (1.1, .8, 1.1), .0125); relax(high, 6); form = copy(high, 'form'); low = retopo(high, 1500, 'body')
    P = co(high); d1, d2, _ = cells(P, 10, 3); peb = ss(0, .5, d2 - d1); fm = np.exp(-((P[:, 0] / .4) ** 2 + (P[:, 2] / .35) ** 2)) * (P[:, 1] < 0)
    displace(high, (peb - .5) * .010 * (1 - fm) + fbm(P, 4, 4, 1) * .016 * (1 - fm)); r = np.hypot(P[:, 0], P[:, 2])
    c = np.tile(hexc('#f0e2d8'), (len(P), 1)); c = lerp(c, hexc('#c98f86'), (ss(.6, .85, r) * .8)[:, None]); c = lerp(c, hexc('#d8b0a6'), ((1 - peb) * .5 * (1 - fm))[:, None]); paint(high, c)   # neutral: the game tints it from dusk blue to honey
    unwrap(low); imgs = bake_set(high, low, NAME, 512, .03, (.22, .45), .3, .35)
    f = Face(form); f.eyes(.24, .10, .17, hexc('#ecdcd2'), inset=.45).brows(.25, .34, .095, .024, hexc('#8a5a5a')).mouth(-.17, .17, hexc('#b57a74'), h=.14)
    B = {'root': ((0, .6, 0), (0, .3, 0), None), 'spine': ((0, .3, 0), (0, 0, 0), 'root'), 'head': ((0, 0, 0), (0, 0, .4), 'spine')}
    P = co(low); hd = ss(.25, -.2, P[:, 1]); W = {'root': ss(.1, .5, P[:, 1]) + .001, 'head': hd}
    finish(NAME, low, imgs, f, B, W, '#6a4a8c', .42, .92, (1, .5, .4), None, open_deg=(30, -45), key=('frown', .8), cam=((0, 0, 0), 3.4, .1, 22))

elif NAME == 'bacteria':
    rng = np.random.default_rng(2); TL = []
    for i in range(4):
        y = .62; p = [V(rng.uniform(-.12, .12), y, rng.uniform(-.12, .12))]; ph = i * 1.6
        for k in range(1, 9): p.append(V(p[0][0] + math.sin(k * .95 + ph) * .16, y + k * .15, p[0][2] + math.cos(k * .95 + ph) * .16))
        TL.append(p)
    PIL = [(rng.uniform(0, 6.283), rng.uniform(-.35, .6), rng.uniform(.09, .17)) for _ in range(46)]
    def parts(P):
        b = capsule(P, (0, -.35, 0), (0, .5, 0), .335, .30); 
        for a0, y, l in PIL: d = V(math.cos(a0), .15, math.sin(a0)); b = smin(b, capsule(P, V(0, y, 0) + d * .28, V(0, y, 0) + d * (.31 + l), .03, .014), .03)
        t = np.min([path(P, p, [.034] * 7 + [.026, .012]) for p in TL], 0); return b, t
    fn = lambda P: (lambda b, t: smin(b, t, .04))(*parts(P))
    high = sdf_mesh(fn, (-.62, -.8, -.62), (.62, 1.95, .62), .0105); relax(high, 4); form = copy(high, 'form'); low = decimate(high, .055, 'body'); low.data.polygons.foreach_set('use_smooth', np.ones(len(low.data.polygons), bool))
    P = co(high); fm = ss(-.35, -.55, P[:, 1]); d1, d2, _ = cells(P * np.array([1, .6, 1]), 13, 3); peb = ss(0, .5, d2 - d1); rb = ss(.45, .30, np.hypot(P[:, 0], P[:, 2]))
    displace(high, ((peb - .5) * .012 + np.sin(P[:, 1] * 42) * .004) * (1 - fm) + fbm(P, 5, 4, 1) * .010 * (1 - fm)); c = np.tile(hexc('#9fc42e'), (len(P), 1)); c = lerp(c, hexc('#4d8f2c'), ((1 - peb) * .7 * (1 - fm))[:, None]); c = lerp(c, hexc('#e3e86a'), (ss(.36, .5, np.hypot(P[:, 0], P[:, 2])) + ss(.8, 1.6, P[:, 1])).clip(0, 1)[:, None] * .8); paint(high, c)
    unwrap(low); imgs = bake_set(high, low, NAME, 512, .02, (.2, .42), .2, .25)
    f = Face(form); f.eyes(.125, .075, .105, hexc('#9fc42e'), inset=.45).brows(.125, .20, .06, .02, hexc('#2f5a1c'), arch=0).mouth(-.10, .125, hexc('#4d7a22'), h=.10)
    B = {'root': ((0, .5, 0), (0, .3, 0), None), 'spine': ((0, .3, 0), (0, 0, 0), 'root'), 'head': ((0, 0, 0), (0, -.5, 0), 'spine'), 'tail1': ((0, .62, 0), (0, 1.0, 0), 'root'), 'tail2': ((0, 1.0, 0), (0, 1.4, 0), 'tail1'), 'tail3': ((0, 1.4, 0), (0, 1.8, 0), 'tail2')}
    P = co(low); y = P[:, 1]; W = {'head': ss(.2, -.2, y), 'spine': ss(-.2, .2, y) * ss(.6, .4, y), 'root': ss(.4, .6, y) * ss(.85, .7, y), 'tail1': ss(.7, .85, y) * ss(1.1, .95, y), 'tail2': ss(.95, 1.1, y) * ss(1.5, 1.3, y), 'tail3': ss(1.3, 1.5, y)}
    finish(NAME, low, imgs, f, B, W, '#c23a2a', .3, .8, (.6, 1, .2), None, open_deg=(30, -30), key=('smile', 1.), cam=((0, .4, 0), 3.6, .15, 38))
