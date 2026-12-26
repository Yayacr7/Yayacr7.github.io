# Anatomy: turns a recipe (sex, age, build, face shape) into a body in Blender units.
# Base anatomy is the public-domain (CC0) MakeHuman mesh; every face here is
# shaped by the numbers in cast.py.
import numpy as np, os
from mhp import load
A = os.environ.get('MH_DATA', '/tmp/hum/ara3d-data/package/assets/')
TEX = A + 'textures/'
BM, BA = load(A + 'base.pack')
TM, TA = load(A + 'targets.pack')
BASE = BA['positions'].reshape(-1, 3).astype(np.float64)
FV = BA['faceVerts'].reshape(-1, 4).astype(int); FU = BA['faceUVs'].reshape(-1, 4).astype(int); UV = BA['uvs'].reshape(-1, 2)
REG = BA['regions']; NB = 13380
def target(name):  # stored as differences between neighbours
    o, n, s = TM['targets'][name]
    f = lambda a: ((np.cumsum(TA[a+'lo'][o:o+n].astype(np.int64) | (TA[a+'hi'][o:o+n].astype(np.int64) << 8)) & 0xffff).astype(np.uint16).astype(np.int16)).astype(np.float64) * s
    return np.cumsum(TA['idx'][o:o+n].astype(np.int64)) & 0xffff, np.stack([f('x'), f('y'), f('z')], 1)
def add(P, name, w=1.0):
    if abs(w) < 1e-4: return
    i, d = target(name); P[i] += d * w
def both(P, name, w):  # name with {} for l/r
    if '{}' in name: add(P, name.format('l'), w); add(P, name.format('r'), w)
    else: add(P, name, w)
def morph(P, name, v):  # signed: name-incr / name-decr (or custom pair a|b)
    if '|' in name:
        stem, a, b = name.split('|')
    else: stem, a, b = name, 'incr', 'decr'
    both(P, f'{stem}-{a if v > 0 else b}', abs(v))
def build(r):
    P = BASE.copy(); sx = r.get('sex', 'male')
    race = r.get('race', {'caucasian': 1.0}); old = r.get('old', 0.0); mus = r.get('muscle', 0.7); wt = r.get('weight', 0.5); ht = r.get('height', 0.5); ideal = r.get('ideal', 0.8)
    ages = [('young', 1 - old), ('old', old)]
    ms = [('minmuscle', max(0, 1 - 2*mus)), ('averagemuscle', 1 - abs(2*mus - 1)), ('maxmuscle', max(0, 2*mus - 1))]
    ws = [('minweight', max(0, 1 - 2*wt)), ('averageweight', 1 - abs(2*wt - 1)), ('maxweight', max(0, 2*wt - 1))]
    for a, aw in ages:
        for q, qw in race.items(): add(P, f'macrodetails/{q}-{sx}-{a}', aw * qw)
        for m, mw in ms:
            for w, ww in ws:
                k = aw * mw * ww
                if k < 1e-4: continue
                add(P, f'macrodetails/universal-{sx}-{a}-{m}-{w}', k)
                if ht != 0.5: add(P, f'macrodetails/height/{sx}-{a}-{m}-{w}-{"max" if ht > .5 else "min"}height', k * abs(2*ht - 1))
                add(P, f'macrodetails/proportions/{sx}-{a}-{m}-{w}-idealproportions', k * ideal)
                if sx == 'female':
                    n = f'breast/{sx}-{a}-{m}-{w}-averagecup-averagefirmness'
                    if n in TM['targets']: add(P, n, k)
    for k, v in r.get('face', {}).items(): morph(P, k, v)
    for k, v in r.get('body', {}).items(): morph(P, k, v)
    return P
def conv(P, floor=None):  # decimetres, Y up, Z front -> metres, Z up, -Y front
    Q = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1) * 0.1
    return Q
EXP = 'expression/units/caucasian/'
EXPR = {
 'blink': {'eye-left-closure': 1, 'eye-right-closure': 1},
 'open': {'mouth-open': .75, 'mouth-parling': .3},
 'angry': {'eyebrows-left-down': 1, 'eyebrows-right-down': 1, 'nose-compression': .5, 'nose-left-elevation': .5, 'nose-right-elevation': .5, 'eye-left-slit': .35, 'eye-right-slit': .35, 'mouth-retraction': .3},
 'smile': {'mouth-corner-puller': .9, 'eye-left-slit': .25, 'eye-right-slit': .25},
 'sad': {'eyebrows-left-inner-up': 1, 'eyebrows-right-inner-up': 1, 'mouth-depression': .6, 'eye-left-slit': .3, 'eye-right-slit': .3},
 'shock': {'eyebrows-left-up': 1, 'eyebrows-right-up': 1, 'eye-left-opened-up': .9, 'eye-right-opened-up': .9, 'mouth-open': .3},
}
def expr(P, name):
    Q = P.copy()
    for k, w in EXPR[name].items(): add(Q, EXP + k, w)
    return Q
class Proxy:
    def __init__(s, f):
        s.meta, a = load(A + 'proxies/' + f + '.pack'); n = s.meta['vertexCount']
        s.ref = a['refs'].reshape(n, 3).astype(int); s.w = a['weights'].reshape(n, 3); s.off = a['offsets'].reshape(n, 3)
        s.fv = a['faceVerts'].reshape(-1, 4).astype(int); s.fs = a['faceSizes']; s.fu = a['faceUVs'].reshape(-1, 4).astype(int); s.uv = a['uvs'].reshape(-1, 2)
        s.delv = a.get('deleteVerts')
    def fit(s, P):
        sc = np.array([abs(P[a][i] - P[b][i]) / d for i, (a, b, d) in enumerate(s.meta['scale'])]) if s.meta.get('scale') else np.ones(3)
        return (P[s.ref] * s.w[:, :, None]).sum(1) + s.off * sc
    def faces(s): return [tuple(f[:n]) if not (n == 4 and f[3] == f[0]) else tuple(f[:3]) for f, n in zip(s.fv, s.fs)], [tuple(u[:n]) if not (n == 4 and f[3] == f[0]) else tuple(u[:3]) for f, u, n in zip(s.fv, s.fu, s.fs)]
    def weights(s, W): return np.einsum('vk,vkb->vb', s.w, W[s.ref])
# ---------- skeleton ----------
def jt(P, b, e='head'): return P[BM['joints'][f'{b}____{e}']].mean(0)
BONES = [('hips', None)] + [('spine1', 'hips'), ('spine2', 'spine1'), ('chest', 'spine2'), ('neck', 'chest'), ('head', 'neck'), ('eyeL', 'head'), ('eyeR', 'head')]
for S in 'LR':
    BONES += [('clav'+S, 'chest'), ('uarm'+S, 'clav'+S), ('farm'+S, 'uarm'+S), ('hand'+S, 'farm'+S), ('fingA'+S, 'hand'+S), ('fingB'+S, 'fingA'+S), ('thumb'+S, 'hand'+S), ('grip'+S, 'hand'+S)]
    BONES += [('thigh'+S, 'hips'), ('shin'+S, 'thigh'+S), ('foot'+S, 'shin'+S), ('toe'+S, 'foot'+S)]
BONES += [('cape1', 'chest'), ('cape2', 'cape1'), ('cape3', 'cape2')]
BI = {b: i for i, (b, _) in enumerate(BONES)}
def skeleton(P):  # P in MH space -> joints in Blender space (before floor shift)
    J = {}
    g = lambda b, e='head': conv(jt(P, b, e)[None])[0]
    pl, pr = g('upperleg01.L'), g('upperleg01.R')
    J['hips'] = np.array([0, (pl[1] + pr[1]) / 2, (pl[2] + pr[2]) / 2 + .04])
    J['spine1'] = g('spine05') if g('spine05')[2] > J['hips'][2] + .02 else g('spine04'); J['spine2'] = g('spine03'); J['chest'] = g('spine01'); J['chest'] = (g('spine02') + g('spine01')) / 2
    J['neck'] = g('neck01'); J['head'] = g('head'); J['mouth'] = (g('oris01', 'tail') + g('oris05', 'tail')) / 2; J['eyeL'] = g('eye.L'); J['eyeR'] = g('eye.R')
    for S in 'LR':
        s = '.' + S
        J['clav'+S] = g('clavicle'+s); J['uarm'+S] = g('upperarm01'+s); J['farm'+S] = g('lowerarm01'+s); J['hand'+S] = g('wrist'+s)
        J['fingA'+S] = (g('finger3-1'+s) + g('finger4-1'+s)) / 2; J['fingB'+S] = (g('finger3-2'+s) + g('finger4-2'+s)) / 2; J['thumb'+S] = g('finger1-2'+s)
        J['thigh'+S] = g('upperleg01'+s); J['shin'+S] = g('lowerleg01'+s); J['foot'+S] = g('foot'+s); J['toe'+S] = g('toe3-1'+s)
        J['tip'+S] = (g('finger3-3'+s, 'tail') + g('finger4-3'+s, 'tail')) / 2
        # palm normal: from finger row and hand direction
        d = J['fingA'+S] - J['hand'+S]; row = g('finger2-1'+s) - g('finger5-1'+s); nrm = np.cross(d, row); nrm /= np.linalg.norm(nrm)
        if (nrm @ (g('finger1-3'+s, 'tail') - J['fingA'+S])) < 0: nrm = -nrm
        J['palm'+S] = nrm; J['row'+S] = row / np.linalg.norm(row)
        J['grip'+S] = J['fingA'+S] * .85 + J['hand'+S] * .15 + nrm * .032
    zc = J['chest'][2]; bk = J['chest'][1] + .12
    J['cape1'] = np.array([0, bk, J['neck'][2] - .06]); J['cape2'] = np.array([0, bk + .05, zc - .28]); J['cape3'] = np.array([0, bk + .07, zc - .65])
    return J
def bmap(n):
    S = n[-1] if n[-2:] in ('.L', '.R') else ''
    b = n[:-2] if S else n
    if b in ('root', 'pelvis'): return {'hips': 1}
    if b in ('spine05', 'spine04'): return {'spine1': 1}
    if b in ('spine03',): return {'spine2': 1}
    if b in ('spine02', 'spine01', 'breast'): return {'chest': 1}
    if b in ('neck01', 'neck02'): return {'neck': 1}
    if b == 'neck03': return {'neck': .5, 'head': .5}
    if b == 'eye': return {'eye'+S: 1}
    if b == 'clavicle': return {'clav'+S: 1}
    if b == 'shoulder01': return {'clav'+S: .45, 'uarm'+S: .55}
    if b.startswith('upperarm'): return {'uarm'+S: 1}
    if b.startswith('lowerarm'): return {'farm'+S: 1}
    if b == 'wrist' or b.startswith('metacarpal') or b == 'finger1-1': return {'hand'+S: 1}
    if b.startswith('finger1'): return {'thumb'+S: 1}
    if b.startswith('finger'): return {('fingA' if b.endswith('-1') else 'fingB')+S: 1}
    if b.startswith('upperleg'): return {'thigh'+S: 1}
    if b.startswith('lowerleg'): return {'shin'+S: 1}
    if b == 'foot': return {'foot'+S: 1}
    if b.startswith('toe'): return {'toe'+S: 1}
    return {'head': 1}
def base_weights():
    W = np.zeros((len(BASE), len(BONES))); off = BA['wOff'].astype(int); vi = np.repeat(np.arange(len(BASE)), np.diff(off))
    M = np.zeros((len(BM['bones']), len(BONES)))
    for i, b in enumerate(BM['bones']):
        for k, v in bmap(b['name']).items(): M[i, BI[k]] += v
    np.add.at(W, vi, M[BA['wBone'].astype(int)] * BA['wVal'][:, None])
    s = W.sum(1); W[s < 1e-6, 0] = 1; return W / np.maximum(W.sum(1), 1e-9)[:, None]
W0 = base_weights()
