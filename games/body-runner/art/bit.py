"""Bit: the player. A naive B cell (not said until Chapter 8): pearl-mint membrane, gold nucleus, and
the hook: a Y-shaped receptor whose two prongs have different tips, so there is one shape it fits."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
FAST = 'fast' in sys.argv
reset()
ARM = [(.33, 0, .0), (.47, -.02, -.10), (.60, -.05, -.20)]; HAND = (.672, -.07, -.262)
LEG = [(.15, 0, -.36), (.17, -.01, -.53)]
HK = [(0, 0, .42), (.012, 0, .56), (.0, 0, .66)]; PL = (-.10, -.0, .80); PR = (.115, 0, .785)
def parts(P):
    A = P.copy(); A[..., 0] = np.abs(A[..., 0])
    body = smin(ellipsoid(P, (0, 0, .06), (.405, .375, .40)), ellipsoid(P, (0, .01, -.16), (.40, .37, .30)), .16)
    arm = path(A, ARM + [HAND], [.085, .066, .058, .066])
    hand = ellipsoid(A, HAND, (.098, .08, .094))
    for tip, r in (((.82, -.10, -.262), .041), ((.80, -.115, -.365), .042), ((.705, -.10, -.42), .040), ((.64, -.205, -.225), .040)):
        hand = smin(hand, capsule(A, HAND, tip, .048, r), .012)
    arm = smin(arm, hand, .035)
    leg = smin(capsule(A, LEG[0], LEG[1], .10, .078), ellipsoid(A, (.185, -.045, -.565), (.105, .135, .062)), .05)
    hook = path(P, HK, [.05, .036, .042]); hook = smin(hook, path(P, [HK[2], (-.075, 0, .715), PL], [.04, .036, .036]), .025); hook = smin(hook, path(P, [HK[2], (.075, 0, .71), PR], [.04, .036, .036]), .025)
    hook = smin(hook, sphere(P, PL, .06), .015)                                    # left tip: a ball
    q = np.abs(P - np.array([.125, 0, .80])) - np.array([.042, .042, .042]); cube = np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - .014
    hook = smin(hook, cube, .012)                                                  # right tip: a soft cube
    return body, arm, leg, hook
def fn(P):
    b, a, l, h = parts(P); return smin(smin(smin(b, a, .07), l, .08), h, .05)
high = sdf_mesh(fn, (-.95, -.6, -.75), (.95, .6, 1.0), .0085, 'high'); relax(high, 5); log('sculpt', len(high.data.vertices))
form = copy(high, 'form')
low = retopo(high, 4200, 'body')
# ---- fine sculpt: soft membrane pebbling, stretch lines at the joints, ribbing on the hook
P = co(high); N = normals(high); b, a, l, h = parts(P)
d1, d2, _ = cells(P, 15, 4); peb = ss(.0, .5, d2 - d1)
face = np.exp(-((P[:, 0] / .3) ** 2 + ((P[:, 2] - .03) / .24) ** 2)) * (P[:, 1] < 0)
det = (peb - .6) * .0042 * (1 - .75 * face) + fbm(P, 5, 3, 2) * .008 * (1 - face) + fbm(P, 38, 2, 8) * .0011
isH = ss(.03, -.005, h) * ss(.44, .5, P[:, 2]); det += np.sin(P[:, 2] * 130) * .0028 * isH * ss(.72, .68, P[:, 2])
isA = ss(.02, -.005, a) * ss(.38, .42, np.abs(P[:, 0])); det += np.sin(np.abs(P[:, 0]) * 95) * .0016 * isA * ss(.62, .55, np.abs(P[:, 0]))
displace(high, det)
c = np.tile(hexc('#8fe8d4'), (len(P), 1)); c = lerp(c, hexc('#cdf9ea'), (ss(-.1, .5, P[:, 2]) * .75)[:, None]); c = lerp(c, hexc('#4cc4ba'), (ss(-.15, -.55, P[:, 2]) * .8)[:, None])
c = lerp(c, hexc('#5cc3c4'), ((1 - peb) * .35 * (1 - face))[:, None]); c = lerp(c, hexc('#ffd79a'), isH[:, None] * .85); c = lerp(c, hexc('#ffb765'), (isH * ss(.7, .8, P[:, 2]))[:, None])
c = lerp(c, hexc('#ffa9a0'), (np.exp(-(((np.abs(P[:, 0]) - .255) / .06) ** 2 + ((P[:, 2] + .035) / .042) ** 2)) * (P[:, 1] < 0) * .75)[:, None])  # cheeks
c = lerp(c, hexc('#8fe3d6'), (isA * .3)[:, None]); paint(high, c)
unwrap(low); imgs = bake_set(high, low, 'bit', 512 if FAST else 1024, .02, (.2, .42), .25, .3)
# ---- rig
B = {'root': ((0, 0, -.45), (0, 0, -.3), None), 'spine': ((0, 0, -.28), (0, 0, .0), 'root'), 'head': ((0, 0, .0), (0, 0, .42), 'spine'),
     'hook1': (HK[0], HK[1], 'head'), 'hook2': (HK[1], HK[2], 'hook1')}
for s, g in (('L', 1), ('R', -1)):
    m = lambda p: (p[0] * g, p[1], p[2])
    B['arm' + s] = (m(ARM[0]), m(ARM[1]), 'spine'); B['fore' + s] = (m(ARM[1]), m(ARM[2]), 'arm' + s); B['hand' + s] = (m(ARM[2]), m(HAND), 'fore' + s); B['leg' + s] = (m(LEG[0]), m(LEG[1]), 'root')
face_k = Face(form); skin = hexc('#8fe8d4')
face_k.eyes(.135, .10, .118, skin, inset=.42).brows(.14, .275, .062, .0155, hexc('#2f8f96')).mouth(-.085, .10, hexc('#4aa9a8'), h=.10, talk=True)
B.update(face_k.bones); rig = armature(B, 'BitRig')
P = co(low); b, a, l, h = parts(P); X = P[:, 0]
wa = ss(.035, -.03, a - b) * ss(.3, .4, np.abs(X)); wl = ss(.03, -.05, l - b) * ss(-.36, -.44, P[:, 2]); wh = ss(.02, -.03, h - b) * ss(.41, .47, P[:, 2])
core = np.clip(1 - wa - wl - wh, 0, 1); hd = ss(-.22, .1, P[:, 2]); W = {'root': core * (1 - hd) * ss(-.1, -.4, P[:, 2]) * .6, 'head': core * hd}; W['spine'] = core - W['root'] - W['head']
W['hook1'] = wh * (1 - ss(.52, .6, P[:, 2])); W['hook2'] = wh * ss(.52, .6, P[:, 2])
t1, t2 = ss(.43, .51, np.abs(X)), ss(.57, .64, np.abs(X))
for s, g in (('L', 1), ('R', -1)):
    q = (X * g > 0); W['arm' + s] = wa * q * (1 - t1); W['fore' + s] = wa * q * t1 * (1 - t2); W['hand' + s] = wa * q * t2; W['leg' + s] = wl * q
mat = pbr('bit_skin', imgs, sss_radius=(.4, 1., .9), sss=.6, scale=.15, alpha=.82); set_mat(low, mat); bind(low, rig, W); low.name = 'body'
# ---- insides: a lobed glowing nucleus and little organelles
nuc = sdf_mesh(lambda P: smin(smin(sphere(P, (0, .02, -.03), .15), sphere(P, (.08, .05, .02), .1), .06), sphere(P, (-.07, .04, -.09), .1), .06) + .012 * fbm(P, 9, 3, 5), (-.3, -.3, -.3), (.3, .3, .3), .012, 'nucH'); relax(nuc, 3)
nl = retopo(nuc, 420, 'nucleus'); PN = co(nl); f = fbm(PN, 11, 3, 4) * .5 + .5; paint(nl, lerp(hexc('#ff8a2a'), hexc('#ffe08a'), f[:, None])); set_mat(nl, pbr('nucleus', vcol=True, emit=hexc('#ff9a35'), rough=.4)); rigid(nl, rig, 'spine')
org = []; rng = np.random.default_rng(4)
for i in range(11):   # bean-shaped mitochondria and round vesicles
    ang = rng.uniform(0, 6.28); r = rng.uniform(.22, .29); c0 = V(math.cos(ang) * r, math.sin(ang) * r * .8, rng.uniform(-.28, .22)); d = rng.normal(size=3); d /= np.linalg.norm(d); long = i % 2
    fnc = (lambda P, c0=c0, d=d: capsule(P, c0 - d * .035, c0 + d * .035, .022) + .003 * np.sin(((P - c0) @ d) * 160)) if long else (lambda P, c0=c0: sphere(P, c0, .024))
    o = sdf_mesh(fnc, c0 - .085, c0 + .085, .009, 'o'); o = decimate(o, .22, 'org'); paint(o, np.tile(hexc(['#ff9d7a', '#8be0ff', '#ffd27a'][i % 3]), (len(o.data.vertices), 1))); org.append(o)
org = join(org, 'organelles'); set_mat(org, pbr('organelle', vcol=True, rough=.4)); rigid(org, rig, 'spine')
em, mm = pbr('eye', {'base': eye_image('eye_bit', '#2f8fb0', pupil=.42, size=.98)}, rough=.12, sss=.1, coat=1), pbr('mouthIn', {'base': mouth_image('mouth_bit')}, rough=.35, coat=.5)
sk = pbr('facekit', vcol=True, rough=.32, sss_radius=(.4, 1, .9))
obs = face_k.finish(rig, {'eye': em, 'skin': sk, 'mouthIn': mm, 'mouthLip': sk})
allo = [rig, low, nl, org] + obs; export_glb(allo, 'bit')
for s in 'LR':   # open the lids for the render; the game poses these bones itself
    rig.pose.bones['lidU' + s].rotation_mode = 'XYZ'; rig.pose.bones['lidD' + s].rotation_mode = 'XYZ'
    rig.pose.bones['lidU' + s].rotation_euler.x = math.radians(52); rig.pose.bones['lidD' + s].rotation_euler.x = math.radians(-50)
for o in obs:
    if o.data.shape_keys: o.data.shape_keys.key_blocks['wide'].value = .7
cycles_render('bit', allo[1:], (0, 0, .06), 3.0, .1, 20)
