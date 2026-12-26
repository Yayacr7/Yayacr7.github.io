# Horses and lions: smooth bodies grown from muscles (blended capsules), then thinned for the game.
import bpy, numpy as np, math
from skimage.measure import marching_cubes
from mathutils import Vector
S = lambda *a: a
def sd(P, a, b, ra, rb, sq=1.0):
    a, b = np.array(a, float), np.array(b, float); d = b - a; L = d @ d; t = np.clip(((P - a) @ d) / max(L, 1e-9), 0, 1); q = P - a - t[..., None] * d; q = q * [1 / sq, 1, 1]; return np.linalg.norm(q, axis=-1) * min(1, sq ** .5) - (ra + (rb - ra) * t)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
HORSE = dict(res=.022, k=.07, box=((-.42, -1.75, -.02), (.42, 1.15, 2.35)),
 joints=dict(root=(0, 0, 1.25), spine=(0, -.25, 1.28), neck=(0, -.72, 1.42), head=(0, -1.20, 1.98), jaw=(0, -1.27, 1.88), tail1=(0, .86, 1.42), tail2=(0, 1.0, 1.05),
   fuL=(.17, -.66, 1.05), flL=(.17, -.62, .66), ffL=(.17, -.62, .26), huL=(.18, .62, 1.15), hlL=(.18, .60, .74), hfL=(.18, .80, .38)),
 caps=[((0, -.52, 1.24), (0, .52, 1.25), .31, .315, .86), ((0, -.62, 1.22), (0, -.7, 1.12), .27, .2, .85), ((0, .58, 1.32), (0, .74, 1.22), .30, .22, .9), ((0, -.62, 1.36), (0, -1.02, 1.76), .235, .15, .62), ((0, -1.02, 1.76), (0, -1.18, 1.97), .15, .115, .7), ((0, -1.16, 1.98), (0, -1.36, 1.80), .118, .088, .8), ((0, -1.36, 1.80), (0, -1.58, 1.58), .085, .058, .85), ((0, -1.52, 1.62), (0, -1.60, 1.54), .062, .062, .95), ((0, -1.2, 1.90), (0, -1.28, 1.82), .11, .09, .7),
   ((.055, -1.13, 2.06), (.075, -1.10, 2.19), .032, .008, .7), ((.15, -.62, 1.25), (.17, -.66, 1.0), .16, .12, 1), ((.17, -.66, 1.02), (.17, -.62, .68), .105, .062, 1), ((.17, -.62, .68), (.17, -.62, .3), .058, .040, 1), ((.17, -.62, .3), (.17, -.67, .14), .046, .046, 1), ((.17, -.68, .12), (.17, -.70, .02), .055, .075, 1),
   ((.14, .56, 1.28), (.18, .56, 1.0), .24, .16, .85), ((.18, .56, 1.0), (.18, .60, .74), .15, .08, 1), ((.18, .60, .76), (.18, .78, .42), .075, .05, 1), ((.18, .79, .42), (.18, .74, .2), .045, .042, 1), ((.18, .74, .2), (.18, .70, .12), .046, .05, 1), ((.18, .69, .12), (.18, .68, .02), .055, .075, 1)])
LION = dict(res=.0165, k=.055, box=((-.36, -1.25, -.02), (.36, .95, 1.35)),
 joints=dict(root=(0, 0, .76), spine=(0, -.2, .78), neck=(0, -.56, .86), head=(0, -.80, .98), jaw=(0, -.90, .90), tail1=(0, .62, .80), tail2=(0, .88, .55),
   fuL=(.13, -.50, .66), flL=(.135, -.44, .38), ffL=(.135, -.46, .12), huL=(.13, .45, .70), hlL=(.13, .40, .42), hfL=(.13, .56, .20)),
 caps=[((0, -.42, .76), (0, .32, .77), .205, .175, .82), ((0, -.45, .78), (0, -.58, .80), .2, .18, .85), ((0, .36, .78), (0, .52, .74), .185, .13, .85), ((0, -.55, .84), (0, -.76, .95), .16, .13, .9), ((0, -.80, .985), (0, -.89, .975), .15, .125, 1.0), ((.035, -.92, .94), (.028, -1.035, .915), .072, .064, 1.0), ((0, -.88, .87), (0, -1.0, .855), .062, .045, 1.25), ((.062, -.93, 1.045), (.03, -.96, 1.04), .03, .026, 1.1), ((.105, -.80, 1.10), (.115, -.80, 1.14), .042, .03, 1), ((0, -.88, 1.04), (0, -1.04, .965), .06, .045, .8),
   ((.12, -.46, .76), (.135, -.50, .60), .145, .105, 1), ((.135, -.50, .62), (.135, -.44, .38), .098, .07, 1), ((.135, -.44, .38), (.135, -.46, .12), .068, .052, 1), ((.135, -.47, .065), (.135, -.57, .05), .068, .058, 1.15),
   ((.11, .42, .74), (.13, .40, .56), .15, .1, .85), ((.13, .40, .56), (.13, .42, .42), .11, .07, 1), ((.13, .42, .42), (.13, .55, .21), .052, .036, 1), ((.13, .55, .2), (.13, .50, .07), .036, .042, 1), ((.13, .48, .055), (.13, .40, .045), .055, .048, 1.1), ((0, .60, .79), (0, .80, .62), .034, .024, 1), ((0, .80, .62), (0, .96, .36), .024, .02, 1), ((0, .93, .40), (0, 1.0, .30), .03, .045, 1)])
def make(name, D, tris, colour, mat, extra=None):
    lo, hi = map(np.array, D['box']); r = D['res']; ax = [np.arange(lo[i], hi[i], r) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1); f = np.full(G.shape[:3], 9.)
    for a, b, ra, rb, sq in D['caps']:
        for sg in ((1, -1) if abs(a[0]) > 1e-6 else (1,)): f = smin(f, sd(G, (a[0]*sg, a[1], a[2]), (b[0]*sg, b[1], b[2]), ra, rb, sq), D['k'] * (.55 if max(ra, rb) < .07 else 1))
    f[:, :, G[0, 0, :, 2] < .0] = 1
    V, F, _, _ = marching_cubes(f, 0, spacing=(r, r, r)); V = V + lo; me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], [tuple(int(i) for i in t[::-1]) for t in F]); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
    m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = tris / len(F); bpy.ops.object.modifier_apply(modifier='d'); me = ob.data
    if me.polygons[0].normal.dot(me.polygons[0].center - Vector((0, 0, D['joints']['root'][2]))) < 0 and sum(p.normal.dot(p.center - Vector((0, p.center.y, D['joints']['root'][2]))) for p in me.polygons) < 0: me.flip_normals()
    V = np.array([v.co for v in me.vertices]); return V, [tuple(p.vertices) for p in me.polygons], ob
BB = [('root', None), ('spine', 'root'), ('neck', 'spine'), ('head', 'neck'), ('jaw', 'head'), ('tail1', 'root'), ('tail2', 'tail1')] + [(p + S_, {'fu': 'spine', 'fl': 'fu' + S_, 'ff': 'fl' + S_, 'hu': 'root', 'hl': 'hu' + S_, 'hf': 'hl' + S_}[p]) for S_ in 'LR' for p in ('fu', 'fl', 'ff', 'hu', 'hl', 'hf')]
def joints(D):
    J = {k: np.array(v, float) for k, v in D['joints'].items()}
    for k in list(J):
        if k.endswith('L'): J[k[:-1] + 'R'] = J[k] * [-1, 1, 1]
    return J
def weights(V, D):
    J = joints(D); h = D['joints']; nm = [b for b, _ in BB]; segs = dict(root=(J['root'], (J['huL'] + J['huR']) / 2 + [0, .15, .05]), spine=((J['root'] + J['spine']) / 2, (J['fuL'] + J['fuR']) / 2 + [0, 0, .15]), neck=(J['neck'], J['head']), head=(J['head'], J['head'] + (J['jaw'] - J['head']) * 3), jaw=(J['jaw'] + [0, 0, -.03], J['jaw'] + [0, -.1, -.05]), tail1=(J['tail1'], J['tail2']), tail2=(J['tail2'], J['tail2'] + [0, .12, -.35]))
    for S_ in 'LR':
        e = lambda k: J[k + S_]; toe = np.array([e('ff')[0], e('ff')[1] - .05, 0]); toh = np.array([e('hf')[0], e('hf')[1] - .1, 0]); segs.update({'fu' + S_: (e('fu'), e('fl')), 'fl' + S_: (e('fl'), e('ff')), 'ff' + S_: (e('ff'), toe), 'hu' + S_: (e('hu'), e('hl')), 'hl' + S_: (e('hl'), e('hf')), 'hf' + S_: (e('hf'), toh)})
    d = np.stack([np.maximum(sd(V, *segs[n], 0, 0), 1e-3) for n in nm], 1); d[:, nm.index('jaw')] *= 1.6 
    side = V[:, 0]; 
    for i, n in enumerate(nm):
        if n.endswith('L'): d[side < 0, i] = 9
        if n.endswith('R'): d[side > 0, i] = 9
        if n[:2] in ('fu', 'hu'): d[:, i] *= 1.35
    w = 1 / d ** 5; w /= w.sum(1)[:, None]; w[w < .04] = 0; return w / w.sum(1)[:, None]
