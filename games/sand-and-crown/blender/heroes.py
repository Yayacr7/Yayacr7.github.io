# The Emperor's Four and the new fighters: long open coats, locs, braids, gold, glowing runes, and a giant made of stone.
import numpy as np, math
from PIL import Image, ImageDraw
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import cast as C
from cast import R, F, MUS, RED, CRIMSON, BLUE, TEAL, GREEN, OCHRE, CREAM, PURPLE, BLACK, BROWN, WHITE, limb, torso, tunic, loin, belt, strap, cuirass, bracers, boots, sandals, greaves, pauldron, manica, fighter
from gear import ss, NBN
from human import BI, BONES
INK, GOLDC, SILVER = R(.10,.09,.12), R(.93,.68,.22), R(.8,.84,.9)
# ---------------------------------------------------------------- small helpers
def tube(b, P, r, cell, col, W, n=6, close=False, geo=None, period=.12):
    P = np.asarray(P, float); T = np.roll(P, -1, 0) - np.roll(P, 1, 0) if close else np.gradient(P, axis=0); k = len(P); r = np.broadcast_to(r, k); u = np.cross(T[0], [0, 0, 1.]); u = u if np.linalg.norm(u) > 1e-6 else np.array([1., 0, 0]); V = []
    for p, t, rr in zip(P, T, r):
        t = t / max(np.linalg.norm(t), 1e-9); u = u - t * (u @ t); u /= max(np.linalg.norm(u), 1e-9); w = np.cross(t, u); V += [p + rr * (math.cos(2*math.pi*q/n) * u + math.sin(2*math.pi*q/n) * w) for q in range(n)]
    V = np.array(V); FF = [(j*n+q, j*n+(q+1) % n, ((j+1) % k)*n+(q+1) % n, ((j+1) % k)*n+q) for j in range(k if close else k-1) for q in range(n)]
    if not close: FF += [tuple(range(n))[::-1], tuple(range((k-1)*n, k*n))]
    c = np.asarray(col, float); c = np.repeat(c, n, 0) if c.ndim == 2 else c; W = np.repeat(W, n, 0) if isinstance(W, np.ndarray) else W; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); uv = np.stack([np.tile(np.arange(n) / n * .08, k), np.repeat(L, n)], 1); (geo or b.geo).add(V, FF, cell, c, W, period, uv)
def surf(b, x, z, back=False, tol=.022):  # y of the outermost cloth or skin at this place
    X = np.vstack([b.V[(b.arms < .4)]] + b.geo.V); k = (np.abs(X[:, 0] - x) < tol) & (np.abs(X[:, 2] - z) < tol)
    while not k.any() and tol < .1: tol *= 1.5; k = (np.abs(X[:, 0] - x) < tol) & (np.abs(X[:, 2] - z) < tol)
    y = X[k][:, 1]; return y.max() if back else y.min()
def hw(b, P, drop=.10):  # follows the head, and lower down the chest
    P = np.asarray(P); z = b.J['neck'][2]; k = np.clip((z + .05 - P[:, 2]) / drop, 0, 1); W = np.zeros((len(P), NBN)); W[:, BI['head']] = 1 - k * .92; W[:, BI['chest']] = k * .92; return W
def ribbon(b, P, w, col, off=.004, geo=None, W=None, cell='plain'):  # a flat band lying on the front of the body along points (x, z)
    P = np.asarray(P, float); T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1), 1e-9)[:, None]; N = np.stack([-T[:, 1], T[:, 0]], 1); V = []
    for p, n in zip(P, N):
        for s in (-1, 1): q = p + n * s * w / 2; V.append([q[0], surf(b, q[0], q[1], tol=.012) - off, q[1]])
    V = np.array(V); f = [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(P) - 1)]; f = [q if np.cross(V[q[1]] - V[q[0]], V[q[3]] - V[q[0]])[1] < 0 else q[::-1] for q in f]; (geo or b.geo).add(V, f, cell, col, b.near(V) if W is None else W, .2)
def glyph(b, x, z, s, col, kind=0):  # small glowing signs
    G = [[[(0, -1), (0, 1)], [(0, .9), (.6, .3)], [(0, .2), (.6, -.4)]], [[(-.5, -1), (-.5, 1)], [(-.5, .2), (.5, 1)], [(-.5, .2), (.5, -1)]], [[(0, -1), (0, 1)], [(-.6, 1), (.6, 1)], [(-.4, 0), (.4, 0)]], [[(-.6, 0), (0, 1), (.6, 0), (0, -1), (-.6, 0)]], [[(-.6, -.7), (0, 1), (.6, -.7), (-.6, -.7)]]][kind % 5]
    for L in G: L = np.array(L, float) * s + [x, z]; Q = np.concatenate([np.linspace(a, c, 5) for a, c in zip(L, L[1:])]); ribbon(b, Q[np.r_[True, np.linalg.norm(np.diff(Q, axis=0), axis=1) > 1e-6]], s * .26, col, .005, b.rune)
# ---------------------------------------------------------------- long open coat with a patterned edge
def coat(b, col, ln=.85, sleeve=.8, edge=GOLDC, trim=INK, w=.075, flare=.26, motif=0, lining=None, collar=True, cell='linen'):
    V = b.V; J = b.J; z0 = J['spine1'][2] - .03; fr = V[:, 1] < J['chest'][1] + .02; ow = w + .02 * np.clip((J['neck'][2] - V[:, 2]) / .4, 0, 1)
    m = torso(b, z0, 9) & (b.w['neck'] < .62) & ~(fr & (np.abs(V[:, 0]) < ow)) & (b.arms < .5) & (V[:, 2] < J['neck'][2] + .045)
    if sleeve: m |= limb(b, 'L', 'uarm', -.4, 1.2) | limb(b, 'R', 'uarm', -.4, 1.2) | limb(b, 'L', 'farm', -.3, sleeve) | limb(b, 'R', 'farm', -.3, sleeve)
    def off(X):
        o = np.full(len(X), .020)
        for S in 'LR': a, c = J['uarm'+S], J['hand'+S]; d = c - a; t = np.clip((X - a) @ d / (d @ d), 0, 1); near = np.linalg.norm(X - a - t[:, None] * d, axis=1) < .11; o += near * (t > .15) * .034 * t ** 1.5
        return o
    b.shell(m, off, cell, col, rim=.014, relax=7, edge=edge, period=.3, smooth_edge=10, hide=False)
    oa = .30; pos, wt = b.skirt(z0 + .05, ln, cell, col, off=.030, flare=flare, wave=.012, tip=edge, n=60, rows=11, open=oa)
    for sg in (-1, 1):
        L = [];
        for z in np.linspace(J['neck'][2] + (-.02 if b.lo else .02), z0 + .06, 11): x = sg * (w + .022 + .02 * np.clip((J['neck'][2] - z) / .4, 0, 1)); L.append(np.array([x, surf(b, x, z) - .006, z]))
        n1 = len(L); aa = -math.pi / 2 + sg * (oa + .10)
        for t in np.linspace(.07, .985, 13): p = pos(aa, t); d = np.array([math.cos(aa), math.sin(aa), 0]); L.append(p + d * .012)
        L = np.array(L); WW = np.vstack([b.near(L[:n1]), wt(L[n1:])]); S_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]); at = lambda s: np.array([np.interp(s, S_, L[:, i]) for i in range(3)]); wa = lambda s: np.array([np.interp(s, S_, WW[:, i]) for i in range(NBN)])
        side = lambda s: (np.array([1, 0, 0]) if s < S_[n1 - 1] else np.array([-math.sin(aa), math.cos(aa), 0])); hwid = .034; ns = 34; ss_ = np.linspace(0, S_[-1], ns); P = [at(s) for s in ss_]; Q = np.vstack([np.array([p - side(s) * hwid, p + side(s) * hwid]) for p, s in zip(P, ss_)]); W2 = np.vstack([np.tile(wa(s), (2, 1)) for s in ss_]); FF = [(2*i, 2*i+2, 2*i+3, 2*i+1) for i in range(ns - 1)]; b.geo.add(Q, FF, 'cloth', trim, W2, .2)
        for e in (-1, 1): tube(b, [p + side(s) * hwid * e for p, s in zip(P, ss_)], .0045, 'gold', (1, 1, 1), np.array([wa(s) for s in ss_]), 5)
        step = .078; k = 0 if b.lo else int(S_[-1] / step)
        for i in range(k):   # the pattern: stepped arrows, waves or bolts
            s = (i + .55) * step; f = {0: [(-.75, -.32), (0, .32), (.75, -.32)], 1: [(-.7, 0), (-.25, .4), (.25, -.4), (.7, 0)], 2: [(-.1, -.5), (.35, -.02), (-.35, .02), (.1, .5)]}[motif]; pts = []
            for a, c in zip(f, f[1:]):
                for q in (0, 1): u = np.array(a) * (1 - q) + np.array(c) * q; sx = s + u[1] * step * .9; pts.append(at(sx) + side(sx) * u[0] * hwid + np.array([0, -.0045, 0]))
            tube(b, np.array(pts)[[0, 1, 3] if len(f) == 3 else [0, 1, 3, 5]], .0042, 'gold', (1.1, 1.05, 1), np.tile(wa(s), (3 if len(f) == 3 else 4, 1)), 4)
    if collar:  # a standing collar behind the neck
        z = J['neck'][2] + .01; Q = []; n = 13; r0 = .088
        for h, k in ((-.01, 1.0), (.04, 1.12), (.075, 1.32)):
            for a in np.linspace(-.15, math.pi + .15, n): Q.append([math.cos(a) * r0 * k, J['neck'][1] + .012 + math.sin(a) * r0 * .92 * k, z + h - .02 * (1 - math.sin(max(0, min(math.pi, a))))])
        FF = [(j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i) for j in range(2) for i in range(n-1)]; Q = np.array(Q); m_ = len(Q); cc = np.tile(col, (m_, 1)); cc[-n:] = edge; b.geo.add(np.vstack([Q, Q * [.985, .985, 1]]), FF + [tuple(q + m_ for q in f[::-1]) for f in FF], cell, np.vstack([cc, np.array(lining or trim) * np.ones((m_, 3))]), 'chest', .3)
# ---------------------------------------------------------------- gold
def chain(b, w, drop, r=.006, z=None, pend=0, cell='gold', links=True):
    z = z or b.J['neck'][2] - .005; P = [];
    for u in np.linspace(0, math.pi, 25): x = w * math.cos(u); zz = z - drop * math.sin(u) ** .8; P.append([x, surf(b, x, zz) - r * 1.1, zz])
    P = np.array(P); rr = r * (1 + .35 * np.sin(np.arange(25) * math.pi)) if not links else r * (1 + .3 * (np.arange(25) % 2)); tube(b, P, rr, cell, (1.05, 1, .95), b.near(P), 6)
    if pend: p = P[12] + [0, -.006, -.01]; b.geo.add(np.array([p + [0, 0, .02], p + [pend * .7, 0, -.01], p + [0, 0, -pend * 1.5], p + [-pend * .7, 0, -.01], p + [0, -.012, -.01]]), [(0, 3, 4), (3, 2, 4), (2, 1, 4), (1, 0, 4)], cell, (1.1, 1.05, 1), b.near(p[None]).repeat(5, 0), smooth=False)
def rings(b, S, bone='farm', ts=(.62, .7, .78, .88), r=.008, cell='gold'):
    a, c = b.J[bone+S], b.J[{'farm': 'hand', 'uarm': 'farm', 'shin': 'foot'}[bone]+S]; m = b.w[bone+S] > .4
    for t in ts: b.band(a + (c - a) * t, c - a, r * 1.6, .007, cell, (1, 1, 1), m, 16, thick=.007)
def earrings(b, r=.016, S='LR', cell='gold'):
    X = b.V[b.headw > .8]
    for q in S: sg = 1 if q == 'L' else -1; k = X[X[:, 0] * sg > (X[:, 0] * sg).max() - .014]; p = k[np.argmin(k[:, 2])]; tube(b, [p + [sg * .003, math.sin(a) * r, -r * .8 + math.cos(a) * r] for a in np.linspace(0, 2*math.pi, 13)[:-1]], .0028, cell, (1, 1, 1), 'head', 5, True)
def collar(b, n=3, cell='gold'):  # gold rings around the neck
    X = b.V[(b.w['neck'] > .35) & (b.arms < .1)]; nk = b.J['neck']
    for i in range(n):
        z = nk[2] + .022 + i * .017; P = []; k = np.abs(X[:, 2] - z) < .03; c = np.array([0, (X[k][:, 1].min() + X[k][:, 1].max()) / 2]); q = X[k][:, :2] - c; a = np.arctan2(q[:, 1], q[:, 0]); rr = np.linalg.norm(q, axis=1)
        for t in np.linspace(-math.pi, math.pi, 25)[:-1]: w = np.abs((a - t + math.pi) % (2*math.pi) - math.pi) < .5; R_ = min(.085, np.percentile(rr[w], 80) if w.any() else .06) + .008; P.append([math.cos(t) * R_, c[1] + math.sin(t) * R_, z + .018 * math.sin(t)])
        tube(b, P, .0062, cell, (1, 1, 1), 'neck', 6, True)
def boots2(b, col, top=.7, cuff=GOLDC):  # closed boots with a sole and a folded cuff
    for S in 'LR':
        a, f = b.J['shin'+S], b.J['foot'+S]; m = (b.w['foot'+S] + b.w['toe'+S] + b.w['shin'+S] > .5) & (b.V[:, 2] < f[2] + (a[2] - f[2]) * top); g = b.V[:, 2].min(); ft = (b.w['foot'+S] + b.w['toe'+S] > .4) & (b.V[:, 2] < f[2] + .05)
        b.shell(m & (b.V[:, 2] > f[2] - (.06 if b.lo else .01)), .016, 'leather', col, rim=.008, relax=8, period=.2, edge=cuff); X = b.V[ft]; d = b.J['toe'+S] - f; d[2] = 0; d /= np.linalg.norm(d); sd = np.array([-d[1], d[0], 0]); u, v = (X - f) @ d, (X - f) @ sd; lo, hi = u.min(), u.max(); ns, n = 9, 14; Q = []   # a rounded shoe around the whole foot
        for i, t in enumerate(np.linspace(0, 1, ns)):
            p = lo - .012 + (hi - lo + .03) * t; k = np.abs(u - p) < .03; k = k if k.any() else np.abs(u - p) < .06; vm = (v[k].min() + v[k].max()) / 2; wd = (v[k].max() - v[k].min()) / 2 + .012; tp = min(X[k][:, 2].max(), f[2] + .01) - g + .014; e = [.55, .92, 1, 1, 1, 1, .98, .86, .42][i]; tp = max(.04, tp) * [.9, 1, 1, 1, 1, .98, .95, .88, .55][i]
            for q in range(n): th = 2*math.pi*q/n; cx, sy = math.cos(th), math.sin(th); Q.append(f * [1, 1, 0] + d * p + sd * (vm + wd * e * np.sign(cx) * abs(cx) ** .7) + [0, 0, g + max(-.004, tp * (.5 + .5 * np.sign(sy) * abs(sy) ** .62))])
        Q = np.array(Q); FF = [(j*n+q, j*n+(q+1) % n, (j+1)*n+(q+1) % n, (j+1)*n+q) for j in range(ns-1) for q in range(n)] + [tuple(range(n))[::-1], tuple(range((ns-1)*n, ns*n))]; tw = ss(-.02, .03, (Q - b.J['toe'+S]) @ d); W = np.zeros((len(Q), NBN)); W[:, BI['foot'+S]] = 1 - tw; W[:, BI['toe'+S]] = tw; cc = np.tile(np.array(col, float), (len(Q), 1)); cc[Q[:, 2] < g + .012] *= .35; b.geo.add(Q, FF if sd @ np.cross(d, [0, 0, 1]) > 0 else [q[::-1] for q in FF], 'leather', cc, W, .2); b.hide |= ft & (b.V[:, 2] < f[2] + .02); mm = b.w['shin'+S] + b.w['foot'+S] > .5
        for t in (.14, .34, .52): b.band(f + (a - f) * t, a - f, .022, .005, 'leather', np.array(col) * .5, mm, 14, thick=.005)
# ---------------------------------------------------------------- hair
def scalp(b, col, low=.035, off=.004, cell='fur', fade=0):
    c, rx, ry, rz, chin = b.headbox(); X = b.V; y = (X[:, 1] - c[1]) / ry; line = low + .012 - (low + .07) * ss(-.35, .35, y); m = (b.headw > .55) & (X[:, 2] > c[2] + line) & ~((np.abs(X[:, 0]) > rx * .92) & (X[:, 2] < c[2] + .02) & (y < .15)); b.shell(m, off, cell, col, rim=.002, hide=False, period=.06, smooth_edge=8)
def strand(b, P, r, col, cell='fur', bump=.12, n=6, rng=None, taper=.55, knots=22):
    P = np.asarray(P, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); m = max(6, int(L[-1] * knots)); s = np.linspace(0, L[-1], m); Q = np.stack([np.interp(s, L, P[:, i]) for i in range(3)], 1)
    for _ in range(2): Q[1:-1] = (Q[:-2] + Q[1:-1] * 2 + Q[2:]) / 4
    rr = r * (1 - (1 - taper) * (s / L[-1]) ** 2) * (1 + bump * (np.arange(m) % 2 * 2 - 1)); sh = .75 + .5 * (np.arange(m) % 2); tube(b, Q, rr, cell, np.array(col)[None] * sh[:, None], hw(b, Q), n); return Q
def locs(b, col, tie=(0, .07, .135), rows=11, fall=17, ln=.34, side=.35, r=.0125, seed=3):
    c, rx, ry, rz, chin = b.headbox(); rng = np.random.default_rng(seed); K = c + np.array(tie) * [1, 1, 1]
    for i in range(rows):      # from the hairline up to the knot
        a = -1.9 + 3.8 * i / (rows - 1); el = .66 - .36 * ss(.5, 1.3, abs(a)); P = []
        for t in np.linspace(0, 1, 6): e = el + (1.25 - el) * t; d = np.array([math.sin(a) * math.cos(e) * rx, -math.cos(a) * math.cos(e) * ry, math.sin(e) * rz]); q = c + d * (.985 + .055 * ss(0, .25, t)); P.append(q * (1 - ss(.6, 1, t)) + K * ss(.6, 1, t))
        strand(b, P, r * .92, col, taper=.9)
    for i in range(9):
        a = 2.0 + 2.28 * i / 8; P = [c + np.array([math.sin(a) * math.cos(e) * rx, -math.cos(a) * math.cos(e) * ry, math.sin(e) * rz]) * 1.03 for e in np.linspace(-.35, .8, 5)] + [K]; strand(b, P, r * .92, col, taper=.9)
    for i in range(fall):      # and falling from it
        a = side * 2.2 + rng.uniform(-1.9, 1.9) + math.pi * .0; fw = i % 5 < 3; a = rng.uniform(.75, 1.75) if fw else a; d = np.array([math.sin(a) * 1.05, -math.cos(a) * .75 if fw else .55 * abs(math.cos(a)) + .2, 0]); L = ln * rng.uniform(.62, 1.0) * (.72 if fw and math.cos(a) > .4 else 1); out = rng.uniform(.8, 1.2) * (1.12 if fw else 1)
        P = [K, K + d * .04 + [0, 0, .035], K + d * .088 * out + [0, .01, .03], K + d * .125 * out + [0, .012, -.04], K + d * (.135 * out) + [0, .018, -L * .55], K + d * (.13 * out) + [0, .02, -L]]
        Q = strand(b, P, r * rng.uniform(.85, 1.12), np.array(col) * rng.uniform(.8, 1.35))
        if i % 3 == 0: j = len(Q) * 2 // 3; tube(b, Q[j:j+2], r * 1.25, 'gold', (1, 1, 1), hw(b, Q[j:j+2]), 7)
    tube(b, [K + [math.cos(t) * .034, math.sin(t) * .034, .005] for t in np.linspace(0, 2*math.pi, 13)[:-1]], .010, 'gold', (1, 1, 1), 'head', 6, True)
def braids(b, col, n=15, ln=.52, r=.0095, beads='gold'):
    c, rx, ry, rz, chin = b.headbox(); rng = np.random.default_rng(8)
    for i in range(n):
        a = .85 + (2*math.pi - 1.7) * i / (n - 1); P = []
        for e in np.linspace(1.35, -.15, 7): P.append(c + np.array([math.sin(a) * math.cos(e) * rx, -math.cos(a) * math.cos(e) * ry, math.sin(e) * rz]) * 1.05)
        e = P[-1]; L = ln * rng.uniform(.8, 1.05); d = np.array([math.sin(a), -math.cos(a), 0]); front = math.cos(a) > .1; d2 = d * (.02 if front else .05); P += [e + d2 + [0, .02, -.08], e + d2 * 1.6 + [0, .03, -L * .45], e + d2 * 1.8 + [0, .035, -L]]
        q = np.array(P); 
        for k in range(7, len(q)):
            if front: q[k][1] = min(q[k][1], surf(b, q[k][0], q[k][2]) - .014) if q[k][2] < b.J['neck'][2] + .02 else q[k][1]
            else: q[k][1] = max(q[k][1], surf(b, q[k][0], q[k][2], True) + .016) if q[k][2] < b.J['neck'][2] + .02 else q[k][1]
        Q = strand(b, q, r, np.array(col) * rng.uniform(.8, 1.3), bump=.22, knots=34)
        for j in (len(Q) - 3, len(Q) * 3 // 4):
            if (i + j) % 2: tube(b, Q[j:j+2], r * 1.4, beads, (1, 1, 1), hw(b, Q[j:j+2]), 7)
def plait(b, a, col, ln, r=.02, cell='fur'):  # a beard or hair plait straight down from point a
    P = [a, a + [0, -.012, -ln * .3], a + [0, -.014, -ln * .65], a + [0, -.006, -ln]]; Q = strand(b, P, r, col, cell, .2, 7, taper=.5, knots=60); W = 0; tube(b, Q[-3:-1], r * .75, 'gold', (1, 1, 1), hw(b, Q[-3:-1]), 7)
def hood(b, col, edge=None, mask=None):
    c, rx, ry, rz, chin = b.headbox(); X = b.V; y = (X[:, 1] - c[1]) / ry; face = (y < -.28) & (np.abs(X[:, 0]) < rx * .86) & (X[:, 2] < c[2] + .062); m = ((b.headw + b.w['neck'] > .5) & ~face & ~((b.w['neck'] > .4) & (y < -.2)))
    b.shell(m, lambda X: .030 + .022 * ss(c[2], c[2] + .10, X[:, 2]), 'linen', col, rim=.02, relax=5, edge=edge if edge is not None else np.array(col) * 1.5, period=.2, smooth_edge=12, hide=False); b.hide |= (b.headw > .5) & (X[:, 2] > c[2] + .055)
    if mask is not None: mm = (b.headw + b.w['neck'] > .5) & (X[:, 2] < c[2] - .028) & (X[:, 2] > b.J['neck'][2] - .0); b.shell(mm, .012, 'cloth', mask, rim=.006, relax=3, period=.2, hide=True)
def mantle(b, col, n=3, r=.115):  # thick fur over both shoulders
    for i in range(n)[::-1]:
        V = b.V; z = V[:, 2]; top = b.J['neck'][2]; m = (b.torso + b.w['uarmL'] + b.w['uarmR'] > .5) & (b.w['neck'] < .5) & (z > top - .085 - .055 * i) & (np.abs(V[:, 0]) < abs(b.J['uarmL'][0]) + .035 + .02 * i); b.shell(m, lambda X, i=i: .034 + .012 * (n - i) + .012 * np.sin(X[:, 0] * 90 + i * 2) * np.cos(X[:, 1] * 80), 'fur', np.array(col) * (1.05 - .14 * i), rim=.03, relax=1, period=.09, hide=False)
def sash(b, col, tip, z=None):
    z = z or b.J['spine1'][2] + .005; b.band([0, b.J['hips'][1], z], [0, 0, 1], .10, .012, 'linen', col, b.arms < .3, 30, thick=.01);
    for x, L in ((.055, .42), (.095, .34)):
        y = surf(b, x, z) - .012; Q = []; n = 7
        for t in np.linspace(0, 1, n): Q += [[x - .028 - .008 * t, y - .035 * t, z - .02 - L * t], [x + .028 + .008 * t, y - .035 * t, z - .02 - L * t]]
        Q = np.array(Q); W = np.zeros((len(Q), NBN)); k = np.clip((z - Q[:, 2]) / L, 0, 1) * .75; W[:, BI['hips']] = 1 - k; W[:, BI['thighL']] = k; cc = np.tile(col, (len(Q), 1)); cc[-4:] = tip; f = [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(n-1)]; m_ = len(Q); b.geo.add(np.vstack([Q, Q + [0, .009, 0]]), [q[::-1] for q in f] + [tuple(i + m_ for i in q) for q in f], 'linen', np.vstack([cc, cc]), np.vstack([W, W]), .2)
def trousers(b, col, lo=.35):
    z = b.J['foot'+'L'][2] + (b.J['shinL'][2] - b.J['footL'][2]) * lo; m = (b.torso + b.legs > .5) & (b.V[:, 2] < b.J['spine1'][2] + .02) & (b.V[:, 2] > z); b.shell(m, lambda X: .014 + .012 * ss(b.J['shinL'][2] + .25, b.J['shinL'][2] - .12, X[:, 2]), 'cloth', col, relax=3, rim=.006, period=.25)
# ---------------------------------------------------------------- the old-north look: wings, horns, woven gold, brooches, crowns, furs (original shapes from Norse carving, no film designs)
def wings(b, cell='gold', col=(1, 1, 1), size=1.0, n=6, up=.0, out=.022, geo=None):
    c, rx, ry, rz, chin = b.headbox(); n = 4 if b.lo else n
    for sg in (-1, 1):
        root = c + np.array([sg * (rx + out), -.012, .030 + up])
        for i in range(n):
            t = i / (n - 1); th = math.radians(82 - 74 * t); L = size * (.185 - .085 * t); d = np.array([sg * .30, math.cos(th), math.sin(th)]); d /= np.linalg.norm(d); w = np.cross(d, [sg, 0, 0]); w /= np.linalg.norm(w); o = np.array([sg, 0, 0]) * (.004 + .0035 * (n - i)); p = root + np.array([0, .012 * t, -.030 * t]) + o; V = []
            for s, k in ((0, .5), (.35, 1), (.75, .85), (1, .08)): q = p + d * L * s + np.array([sg * .02, .025 * s, 0]) * s; V += [q - w * .0135 * size * k, q + np.array([sg * .0035, 0, 0]), q + w * .0135 * size * k, q - np.array([sg * .0025, 0, 0])]
            FF = [(j*4+q, j*4+(q+1) % 4, (j+1)*4+(q+1) % 4, (j+1)*4+q) for j in range(3) for q in range(4)] + [(3, 2, 1, 0), (12, 13, 14, 15)]; V = np.array(V); f0 = FF[0]; nn = np.cross(V[f0[1]] - V[f0[0]], V[f0[3]] - V[f0[0]]); FF = FF if nn @ (V[list(f0)].mean(0) - V[:8].mean(0)) > 0 else [f[::-1] for f in FF]; b.geo.add(V, FF, cell, np.array(col) * (1.08 - .05 * i), 'head', .12, smooth=False)
        a = root + [sg * .016, 0, 0]; tube(b, [a + [-sg * .014, 0, 0], a, a + [sg * .010, 0, 0]], [.026 * size, .024 * size, .008], cell, col, 'head', 8)
def horns(b, col=(1.1, 1, .85), size=1.0, cell='gold', tip=GOLDC):
    c, rx, ry, rz, chin = b.headbox()
    for sg in (-1, 1): p = c + np.array([sg * (rx + .006), -.02, .05]); P = [p + np.array(q) * [sg, 1, 1] * size for q in ((0, 0, 0), (.045, -.004, .012), (.085, -.018, .045), (.098, -.036, .098), (.085, -.052, .145))]; tube(b, P, np.array([.024, .021, .016, .010, .002]) * size, 'marble', np.array([np.array(col) * k for k in (.45, .6, .8, 1, 1.1)]), 'head', 7); tube(b, P[:2], .0265 * size, cell, (1, 1, 1), 'head', 8)
def circlet(b, cell='gold', gem=(.25, .8, 1), points=0, z=.066, tall=.05):
    c, rx, ry, rz, chin = b.headbox(); X = b.geo.V; H_ = np.vstack([b.V[b.headw > .6]] + [v for v, w in zip(b.geo.V, b.geo.W) if w[:, BI['head']].mean() > .8]); P = []; n = 24
    for t in range(n):
        a = 2*math.pi*t/n; zz = z - .022 * (1 - math.cos(a)) * .5; d = np.array([math.sin(a), -math.cos(a), 0]); q = H_[np.abs(H_[:, 2] - c[2] - zz) < .016] - c; al = np.abs(np.cross(q, d)[:, 2]) < .022; r = (q[al] @ d).max() if al.any() else rx; P.append(c + d * (min(r, ry * 1.22) + .006) + [0, 0, zz])
    P = np.array(P); tube(b, P, .0065, cell, (1, 1, 1), 'head', 5, True); tube(b, P + [0, 0, .012], .004, cell, (1, 1, 1), 'head', 4, True); f = P[0] + [0, -.008, .006]
    b.geo.add(np.array([f + [0, 0, .030], f + [.017, 0, 0], f + [0, 0, -.026], f + [-.017, 0, 0], f + [0, -.008, 0], f + [0, .006, 0]]), [(1, 0, 4), (2, 1, 4), (3, 2, 4), (0, 3, 4), (0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 0, 5)], cell, (1.1, 1.05, 1), 'head', smooth=False)
    if gem: g = f + [0, -.008, .001]; b.rune.add(np.array([g + [0, -.002, .013], g + [.007, -.002, 0], g + [0, -.002, -.012], g + [-.007, -.002, 0], g + [0, -.007, 0]]), [(1, 0, 4), (2, 1, 4), (3, 2, 4), (0, 3, 4)], 'plain', gem, 'head', smooth=False)
    for i in range(points):
        k = (i * n / points) % n; j = int(k); p = P[j]; d = (p - c) * [1, 1, 0]; d /= np.linalg.norm(d); s = np.array([-d[1], d[0], 0]); hh = tall * (1.5 if i == 0 else 1.15 if i % 2 == 0 else .75); V = [p - s * .013, p + d * .005, p + s * .013, p - d * .004, p + [0, 0, hh] + d * hh * .16]; b.geo.add(np.array(V), [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], cell, (1.05, 1, .95), 'head', smooth=False)
def weave(b, P, N, S, W, amp=.018, step=.055, r=.0042, cell='gold', close=False):  # two gold cords that cross over and under
    P = np.asarray(P, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); k = max(2, round(L[-1] / step)); m = k * (4 if b.lo else 8) + (0 if close else 1); s = np.linspace(0, L[-1], m, endpoint=not close); g = lambda A: np.stack([np.interp(s, L, np.asarray(A, float)[:, i]) for i in range(np.asarray(A).shape[1])], 1); Q, n_, s_, w_ = g(P), g(N), g(S), g(W); ph = s / L[-1] * k * math.pi
    for q in (0, 1): sg = 1 - 2 * q; tube(b, Q + s_ * (amp * sg * np.sin(ph))[:, None] + n_ * (.003 + .003 * sg * np.cos(ph))[:, None], r, cell, (1.05, 1, .95), w_, 4, close)
def wovenbelt(b, z=None, w=.062, col=INK, cell='gold', off=.014):
    z = z or b.J['spine1'][2] + .012; n = 32; sv = [np.asarray(v) for v in b.geo.V]; b.geo.V = [v[(v[:, 2] > z - .015) & (g_[:, BI['cape1']] + g_[:, BI['cape2']] + g_[:, BI['cape3']] < .02) & (v[:, 1] < b.J['hips'][1] + .17)] for v, g_ in zip(sv, b.geo.W)]; b.geo.V = [v for v in b.geo.V if len(v)] or [sv[0][:1]]; o, d = b.band([0, b.J['hips'][1], z], [0, 0, 1], w, off, 'leather', col, b.arms < .3, n); b.geo.V = sv + [b.geo.V[-1]]; lo, hi = o[:n], o[n:]; m = (lo + hi) / 2; mm = np.vstack([m, m[:1]]); dd = np.vstack([d, d[:1]]); W = b.near(mm); weave(b, mm, dd, np.tile([0, 0, 1.], (n + 1, 1)), W, w * .30, .06, .0045, cell, False)
    for q in (lo, hi): tube(b, q + d * .002, .005, cell, (1, 1, 1), b.near(q), 4, True)
def wovenfront(b, z0=None, z1=None, amp=.017, col=INK, cell='gold', w=.052):  # a woven gold stripe down the chest
    z0 = z0 or b.J['neck'][2] - .075; z1 = z1 or b.J['spine1'][2] + .05; Z = np.linspace(z0, z1, 12); e_ = .012 if b.lo else 0; ribbon(b, [(0, z) for z in Z], w, col, .006 + e_, cell='leather'); P = np.array([[0, surf(b, 0, z, tol=.02) - .010 - e_, z] for z in Z]); W = b.near(P); weave(b, P, np.tile([0, -1., 0], (12, 1)), np.tile([1., 0, 0], (12, 1)), W, amp, .055, .0042, cell); [tube(b, P + [sg * w / 2, .001, 0], .0038, cell, (1, 1, 1), W, 4) for sg in (-1, 1)]
def brooches(b, cell='gold', gem=(1, .55, .12), x=.105, dz=.055, r=.027):
    z = b.J['neck'][2] - dz; n = 8 if b.lo else 14
    for sg in (-1, 1):
        y = surf(b, sg * x, z) - .004; c = np.array([sg * x, y, z]); V = [c + [math.cos(t) * r * k, -h_, math.sin(t) * r * k] for k, h_ in ((1, 0), (.94, .008), (.62, .009), (.52, .014)) for t in np.linspace(0, 2*math.pi, n, endpoint=False)] + [c + [0, -.016, 0]]; V = np.array(V); W = b.near(c[None]).repeat(len(V), 0); b.geo.add(V, [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(3) for i in range(n)] + [(3*n+i, 3*n+(i+1) % n, 4*n) for i in range(n)], cell, (1.05, 1, .95), W, .1)
        if gem: g = c + [0, -.017, 0]; b.rune.add(np.array([g + [math.cos(t) * r * .3, 0, math.sin(t) * r * .3] for t in np.linspace(0, 2*math.pi, 6, endpoint=False)] + [g + [0, -.006, 0]]), [(i, (i+1) % 6, 6) for i in range(6)], 'plain', gem, W[:7], smooth=False)
AMBER, SKY, VIOL, MOSS = (1, .55, .12), (.25, .8, 1), (.72, .35, 1), (.35, 1, .5)
FURG, FURB, FURW = R(.52,.49,.47), R(.40,.29,.21), R(.82,.80,.78)
def north(**kw):  # adds the old-north pieces on top of an outfit
    def wrap(f):
        def g(b, *a, **k):
            f(b, *a, **k)
            for name, args in kw.items():
                args = args if isinstance(args, list) else [args]
                for q in args: dict(beard=lambda b, col, ln: b.beard(col, ln), wings=wings, horns=horns, circlet=circlet, belt=wovenbelt, front=wovenfront, brooch=brooches, fur=mantle, cape=lambda b, **z: b.cape(z['col'], z.get('ln', 1.0), edge=z.get('edge', GOLDC), width=z.get('width', .24)), glyphs=lambda b, col, at: [glyph(b, x, b.J['chest'][2] + zz, s, col, k_) for x, zz, s, k_ in at], plait=lambda b, col, ln, r=.02: plait(b, np.array([0, surf(b, 0, b.J['mouth'][2] - .062) + .006, b.J['mouth'][2] - .062]), col, ln, r))[name](b, **q)
        return g
    return wrap
O = C.OUT; C.boots = lambda b, col=(.7, .7, .7), top=.62: boots2(b, np.array(col) * .8, top); C.sandals = lambda b, col=(1, 1, 1), high=.45, sole=True: boots2(b, np.array(col) * (.62, .5, .42), .62)
for k_, kw in dict(
 cassia=dict(fur=dict(col=FURB, n=1), brooch=dict(gem=AMBER), belt={}, front={}, circlet=dict(gem=AMBER), cape=dict(col=CRIMSON, ln=.80, width=.20)),
 bastian=dict(fur=dict(col=FURB, n=3), belt=dict(w=.075, z=None), glyphs=dict(col=MOSS, at=[(-.10, .01, .034, 1), (-.06, -.085, .026, 3)]), plait=dict(col=R(.52,.27,.12), ln=.11)),
 nilo=dict(fur=dict(col=FURG, n=1), brooch=dict(gem=SKY), circlet=dict(gem=SKY, z=.06), cape=dict(col=R(.06,.26,.28), ln=.6, width=.19)),
 valerius=dict(fur=dict(col=FURW, n=2), brooch=dict(gem=VIOL, r=.036), belt=dict(col=PURPLE), circlet=dict(gem=VIOL, points=12, tall=.085, z=.062)),
 lucan=dict(beard=dict(col=R(.28,.16,.09), ln=.012), front=dict(col=CRIMSON), belt=dict(col=CRIMSON), brooch=dict(gem=AMBER)),
 ferrox=dict(front=dict(col=CRIMSON), belt=dict(col=CRIMSON), brooch=dict(gem=AMBER), wings=dict(size=1.45, up=.02, out=.016)),
 titus=dict(fur=dict(col=FURG, n=2), brooch=dict(gem=SKY, cell='iron'), belt=dict(cell='iron'), plait=dict(col=R(.72,.70,.67), ln=.17, r=.022)),
 zaria=dict(circlet=dict(gem=SKY), wings=dict(size=1.25, cell='iron', col=(1.35, 1.38, 1.5), out=.003), front=dict(col=BLUE), brooch=dict(gem=SKY), cape=dict(col=R(.10,.20,.42), ln=1.05, edge=SILVER), belt=dict(col=BLUE)),
 murmillo=dict(horns=dict(size=1.25), fur=dict(col=FURB, n=2), glyphs=dict(col=AMBER, at=[(0, -.02, .045, 1)])),
 secutor=dict(horns=dict(size=.95, cell='iron'), fur=dict(col=FURG, n=1), belt=dict(cell='iron')),
 thraex=dict(front={}, fur=dict(col=FURB, n=1), wings=dict(size=1.0)),
 retiarius=dict(fur=dict(col=FURG, n=2), belt={}, glyphs=dict(col=SKY, at=[(-.06, -.05, .035, 0), (.06, -.05, .035, 4)])),
 hoplo=dict(wings=dict(size=1.15), front=dict(col=BLUE), belt=dict(col=BLUE)),
 archer=dict(fur=dict(col=FURB, n=1), belt=dict(cell='iron'), brooch=dict(gem=MOSS)),
 amazon=dict(wings=dict(size=1.3, cell='iron', col=(1.35, 1.38, 1.5)), front=dict(col=PURPLE), belt=dict(col=PURPLE), cape=dict(col=PURPLE, ln=.95, edge=SILVER)),
 guard=dict(wings=dict(size=1.1, up=.02), front=dict(col=CRIMSON), belt=dict(col=CRIMSON), brooch=dict(gem=AMBER))).items(): O[k_] = north(**kw)(O[k_])
_g = O['guard']
def d_guard(b):  # the Emperor's guards wear gold
    add = b.geo.add; b.geo.add = lambda V, F, cell, *a, **k: add(V, F, 'gold' if cell in ('bands', 'iron') else cell, *a, **k); _g(b)
O['guard'] = d_guard
# ---------------------------------------------------------------- painted marks: scars and tattoos on the skin picture
def marks(p, r, b, V, FF, U):
    if not r.get('marks'): return p
    tri = [f for f in FF]; bv = BVHTree.FromPolygons([Vector(v) for v in V], tri); im = Image.open(p).convert('RGB'); n = im.size[0]; lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay); ez = b.J['eyeL'][2]
    for org, L, w, col, al in r['marks']:
        z = ez if org == 'face' else b.J['chest'][2]; L = np.array(L, float); S = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]); m = max(2, int(S[-1] / .0012))
        for i, s in enumerate(np.linspace(0, S[-1], m)):
            x, zz = np.interp(s, S, L[:, 0]), np.interp(s, S, L[:, 1]); h = bv.ray_cast(Vector((x, -2, z + zz)), Vector((0, 1, 0)), 4)
            if h[0] is None: continue
            f = tri[h[2]]; q = np.array([V[k] for k in f]); dd = 1 / (np.linalg.norm(q - np.array(h[0]), axis=1) + 1e-4) ** 2; uv = (np.array(U[h[2]]) * dd[:, None]).sum(0) / dd.sum(); k = (1 - (2 * i / (m - 1) - 1) ** 4) if m > 8 else 1; rr = w * n * (.35 + .65 * k); cx, cy = uv[0] * n, (1 - uv[1]) * n; d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=tuple(int(255 * v) for v in col) + (int(255 * al),))
    from PIL import ImageFilter
    im.paste(lay.convert('RGB'), (0, 0), lay.filter(ImageFilter.GaussianBlur(.7)).split()[3]); im.save(p); return p
def eyes(k):
    from human import TEX
    if k != 'amber': return Image.open(TEX + f'eyes_{k}.png').convert('RGB')
    a = np.asarray(Image.open(TEX + 'eyes_brownlight.png').convert('RGB')).astype(float) / 255; mx, mn = a.max(2), a.min(2); s = np.clip((mx - mn) / np.maximum(mx, .05) * 1.6 - .25, 0, 1)[..., None]; g = np.clip(a.mean(2, keepdims=True) * 2.1, 0, 1); return Image.fromarray((np.clip(a * (1 - s) + s * g * np.array((1.0, .66, .14)), 0, 1) * 255).astype(np.uint8))
# ---------------------------------------------------------------- the people
def d_azan(b):   # the Panther
    trousers(b, R(.15,.13,.17)); boots2(b, (.38, .33, .34), .75); [rings(b, S) for S in 'LR']; coat(b, R(.17,.12,.27), .92, .55, GOLDC, R(.09,.07,.12), motif=0); sash(b, R(.42,.10,.16), GOLDC); collar(b, 2); chain(b, .072, .10, .0065); chain(b, .078, .19, .0055, pend=.026); earrings(b, .017); pauldron(b, 'R', 'gold', (1, .95, .9), 1.12, 3); scalp(b, INK); locs(b, INK); b.beard(INK, .022)
def d_nyra(b):   # the Ember
    trousers(b, R(.20,.07,.08), .3); tunic(b, R(.55,.10,.07), sleeves=0, off=.007); cuirass(b, 'gold', (.95, .85, .8), .014, x=.7); boots2(b, (.6, .26, .2), .8); coat(b, R(.62,.11,.06), .82, 0, GOLDC, R(.22,.03,.04), motif=1, w=.085); belt(b, b.J['spine1'][2] + .012, 'gold', (1, 1, 1), .055, 'gold'); bracers(b, 'gold', (1, .95, .9)); rings(b, 'L', 'uarm', (.5, .58, .66)); rings(b, 'R', 'uarm', (.5, .58, .66)); collar(b, 3); earrings(b, .021); scalp(b, R(.26,.07,.05)); braids(b, R(.30,.08,.05)); circlet(b, gem=(1, .42, .08)); wings(b, size=1.15, out=.006)
    z = b.J['chest'][2] - .16
    for i in range(3): glyph(b, 0, z - i * .055 + .02, .017, (1, .42, .08), [3, 2, 3][i])
def d_ishan(b):   # the Storm
    trousers(b, R(.22,.27,.36)); boots2(b, (.5, .54, .66), .7, SILVER); tunic(b, R(.82,.86,.9), sleeves=.4, off=.008); coat(b, R(.12,.26,.44), .98, .9, SILVER, R(.05,.10,.2), motif=2); sash(b, R(.75,.8,.88), R(.2,.5,.8)); bracers(b, 'iron', (1.2, 1.25, 1.35)); [pauldron(b, S, 'iron', (1.1, 1.2, 1.35), 1.1, 3) for S in 'LR']; brooches(b, 'iron', SKY, x=.12); circlet(b, 'iron', SKY); wings(b, 'iron', (1.35, 1.4, 1.55), 1.2, out=.014); chain(b, .07, .12, .006, pend=.03, cell='iron')
    for i in range(2): glyph(b, (-1) ** i * .035, b.J['chest'][2] + .02, .020, (.25, .8, 1), 4)
def d_brann(b):   # the Mountain
    loin(b, R(.3,.22,.16)); trousers(b, R(.27,.22,.18)); b.skirt(b.J['spine1'][2] - .02, .42, 'fur', R(.5,.46,.42), off=.02, flare=.25, wave=.006); belt(b, b.J['spine1'][2] + .01, 'leather', (.7, .6, .55), .13, None); wovenbelt(b, b.J['spine1'][2] + .01, .085, R(.2,.13,.09), 'iron', .022); boots2(b, (.62, .5, .44), .8, BROWN); mantle(b, R(.72,.70,.68)); bracers(b, 'iron', (1, 1, 1.05), trim=(1.6, 1.6, 1.7)); rings(b, 'R', 'uarm', (.55, .68), .012, 'iron'); scalp(b, R(.40,.20,.09), low=.075); [strand(b, [b.headbox()[0] + np.array([sg * .02, -math.cos(e) * b.headbox()[2], math.sin(e) * b.headbox()[3]]) * [1, 1.02, 1.04] for e in np.linspace(.75, 3.3, 12)], .021, R(.62,.34,.16), bump=.25, knots=40, taper=.8) for sg in (-1, 0, 1)]; b.beard(R(.62,.34,.16), .034); a = b.J['mouth'] + [0, -.012, -.062]; a[1] = surf(b, 0, a[2]) + .006; plait(b, a, R(.62,.34,.16), .17, .021); [plait(b, a + [sg * .034, .014, .018], R(.56,.30,.14), .10, .012) for sg in (-1, 1)]
    z = b.J['chest'][2]
    for x, zz, s, k in ((-.095, .035, .034, 3), (.095, .035, .034, 3), (0, -.10, .036, 3)): glyph(b, x, z + zz, s, (.25, .75, 1), k)
def d_golem(b):   # the Sleeper: one stone giant
    rng = np.random.default_rng(11); J = b.J; b.hide[:] = True; L = {}
    def stone(p0, p1, r0, r1, W, seg=5, n=8, flat=1.0, col=(.62, .53, .42), cell='marble'):
        p0, p1 = np.array(p0, float), np.array(p1, float); d = p1 - p0; ln = np.linalg.norm(d); d /= ln; u = np.cross(d, [0, 1, .01]); u /= np.linalg.norm(u); w = np.cross(d, u); V = []; prof = np.sin(np.linspace(.42, math.pi - .42, seg)) ** .45
        for j, t in enumerate(np.linspace(0, 1, seg)):
            for i in range(n): a = 2*math.pi*i/n + .39; k = 1 / max(abs(math.cos(a)), abs(math.sin(a))) ** .45; rr = (r0 * (1 - t) + r1 * t) * prof[j] * k * rng.uniform(.93, 1.07); V.append(p0 + d * ln * t + rr * (math.cos(a) * u + math.sin(a) * w * flat))
        V = np.array(V); FF = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(seg-1) for i in range(n)] + [tuple(range(n))[::-1], tuple(range((seg-1)*n, seg*n))]; c = np.array(col) * rng.uniform(.5, .95, (len(V), 1)) * (1 - .35 * (rng.random((len(V), 1)) > .75) * np.array([[1, .5, 1]])); b.geo.add(V, FF, cell, c, W, .5, smooth=False); return V
    def seam(P, W, w=.012, col=(1, .62, .12)): tube(b, P, w, 'plain', col, W, 5, geo=b.rune)
    hp, s1, s2, ch, nk, hd = (J[k] for k in ('hips', 'spine1', 'spine2', 'chest', 'neck', 'head'))
    stone(hp + [0, 0, -.12], s1 + [0, 0, .03], .19, .17, 'hips', flat=.8); stone(s1, s2 + [0, -.01, .06], .16, .19, 'spine1', flat=.85); stone(s2 + [0, 0, .0], nk + [0, .02, -.0], .24, .30, 'chest', 6, 10, .74); stone(nk + [0, 0, -.03], hd + [0, 0, .03], .09, .08, 'neck'); stone(hd + [0, -.02, -.05], hd + [0, -.02, .20], .11, .10, 'head', 5, 8, 1.05)
    stone(hd + [-.115, -.095, .118], hd + [.115, -.095, .118], .026, .026, 'head', 5, 6)
    for S, sg in (('L', 1), ('R', -1)):
        a, f, h = J['uarm'+S], J['farm'+S], J['hand'+S]; stone(a + [sg * .02, 0, .11], a + [sg * .06, 0, -.10], .15, .15, 'uarm'+S, 5, 8); stone(a, f, .085, .08, 'uarm'+S); d = h - f; stone(f - d * .06, h + d * .06, .10, .135, 'farm'+S, 5, 8); g = J['fingA'+S]; stone(h, g + (g - h) * .7, .085, .10, 'hand'+S, 4, 8); t, k, o = J['thigh'+S], J['shin'+S], J['foot'+S]; stone(t + [0, 0, .02], k, .125, .10, 'thigh'+S, 5, 8); stone(k + [0, -.05, .06], k + [0, -.05, -.07], .075, .07, 'shin'+S, 4, 6); stone(k, o + [0, 0, -.02], .095, .13, 'shin'+S, 5, 8); T = J['toe'+S]; stone(o + [0, .09, -.03], T + [0, -.09, .02], .085, .09, 'foot'+S, 4, 8)
        seam([f + d * .2 + [0, -.128, .0], f + d * .5 + [sg * .02, -.140, .0], f + d * .8 + [0, -.150, 0]], 'farm'+S); seam([k + [0, -.13, .10], k + [sg * .02, -.135, .02], k + [-sg * .01, -.135, -.06]], 'shin'+S, .010); e = hd + [sg * .042, -.135, .082]; seam([e - [.022, 0, 0], e, e + [.022, 0, 0]], 'head', .012, (1, .8, .3)); seam([a + [sg * .02, -.158, .07], a + [sg * .07, -.158, .0], a + [sg * .03, -.158, -.06]], 'uarm'+S, .011)
    y = min(q[:, 1].min() for q in b.geo.V[2:3]) - .004; z = ch[2] + .05; K = [(.0, .11), (.075, .0), (0, -.11), (-.075, 0)]; tube(b, [[x, y - .0, z + zz] for x, zz in K], .013, 'plain', (1, .7, .2), 'chest', 5, True, b.rune); tube(b, [[x * .45, y - .012, z + zz * .45] for x, zz in K], .02, 'plain', (1, .85, .45), 'chest', 5, True, b.rune)
    for sg in (-1, 1): seam([[sg * .09, y, z], [sg * .15, y + .01, z + .05], [sg * .20, y + .04, z + .03]], 'chest', .010); seam([[sg * .05, y + .01, z - .09], [sg * .08, y + .03, z - .16], [sg * .05, y + .06, z - .22]], 'chest', .010)
def d_wolf(b): fighter(b, R(.35,.32,.30), lambda b: (cuirass(b, 'studs', (.7, .68, .7), .014), mantle(b, R(.42,.40,.42), 2)), None, ('R', 'leather', (.7, .65, .65)), None); hood(b, R(.30,.28,.30), R(.6,.56,.52), R(.16,.15,.17)); bracers(b, 'fur', R(.5,.46,.44), 'L')
def d_nomad(b): trousers(b, R(.62,.5,.36)); tunic(b, R(.72,.6,.42), sleeves=.6, off=.012, relax=6); coat(b, R(.20,.42,.42), .8, .6, R(.9,.7,.35), R(.08,.2,.2), motif=1, collar=False); sash(b, R(.75,.35,.12), OCHRE); hood(b, R(.80,.66,.44), OCHRE, R(.72,.56,.36)); boots(b, (.7, .55, .42), .6)
def d_seer(b): tunic(b, R(.20,.12,.32), 'linen', sleeves=.9, off=.02, relax=8, edge=SILVER); [b.shell(limb(b, S, 'farm', -.25, .9) | limb(b, S, 'uarm', .7, 1.3), lambda X: .026, 'linen', R(.20,.12,.32), rim=.012, relax=5, edge=SILVER, period=.3) for S in 'LR']; b.skirt(b.J['spine1'][2] + .03, .95, 'linen', R(.20,.12,.32), off=.02, wave=.012, flare=.18, tip=SILVER, n=40, rows=8); sash(b, R(.5,.42,.7), SILVER); hood(b, R(.16,.09,.27), SILVER, R(.10,.06,.16)); [glyph(b, 0, b.J['chest'][2] + .06 - i * .075, .024, (.72, .35, 1), i + 1) for i in range(3)]; b.cape(R(.13,.07,.22), 1.05, edge=SILVER); sandals(b, high=0)
def d_brute(b): fighter(b, R(.45,.2,.12), lambda b: strap(b, 'R', w=.07), dict(kind='secutor', cell='bronze', col=(.7, .62, .6), trimcell='iron'), ('L', 'bands', (.8, .75, .75)), ('iron', (.8, .8, .8), 'LR'), paul=('L', 'iron', (.85, .85, .9), 1.35, 3)); pauldron(b, 'R', 'iron', (.85, .85, .9), 1.35, 3)
C.OUT.update(azan=d_azan, nyra=d_nyra, ishan=d_ishan, brann=d_brann, golem=d_golem, wolf=d_wolf, nomad=d_nomad, seer=d_seer, brute=d_brute)
SC = (.62, .42, .36); FM = {'stomach/stomach-tone': .8, 'armslegs/{}-upperarm-muscle': .4, 'armslegs/{}-upperarm-shoulder-muscle': .35}
CL = lambda x: [('face', [(x + i * .011, -.016 - i * .005), (x + .003 + i * .011, -.038), (x + .010 + i * .011, -.066 + i * .004)], .0016, SC, .8) for i in range(3)]   # three claw lines across one cheek
C.CAST.update({
 'azan': F(hi=True, sex='male', race={'african': 1}, muscle=.95, weight=.42, height=.72, ideal=1.0, skin='young_african_male_bare', tone=(.78,.74,.74), eyes='amber', hair=None, haircol=(.07,.06,.07), brow='eyebrow001', out='azan', body=MUS, marks=CL(-.062),
   face={'cheek/{}-cheek-bones': .75, 'cheek/{}-cheek-volume': -.35, 'chin/chin-width': .2, 'chin/chin-prominent': .25, 'nose/nose-scale-horiz': .1, 'eyes/{}-eye-corner2|up|down': .35, 'eyebrows/eyebrows-angle|up|down': .3, 'mouth/mouth-lowerlip-volume': .2, 'neck/neck-scale-horiz': .3}),
 'nyra': F(hi=True, sex='female', race={'asian': .5, 'african': .5}, muscle=.68, weight=.42, height=.62, skin='young_african_female_bare', tone=(1.32,1.16,1.04), eyes='amber', hair=None, haircol=(.26,.07,.05), brow='eyebrow009', out='nyra', body=FM, marks=[('face', [(-.012, .062), (0, .046), (.012, .062)], .0022, (.95, .62, .18), .9), ('face', [(.032, -.022), (.040, -.045)], .002, (.95, .62, .18), .9), ('face', [(-.032, -.022), (-.040, -.045)], .002, (.95, .62, .18), .9)],
   face={'cheek/{}-cheek-bones': .6, 'eyes/{}-eye-scale': .3, 'eyes/{}-eye-corner2|up|down': .5, 'chin/chin-width': -.45, 'chin/chin-jaw-drop': -.2, 'mouth/mouth-lowerlip-volume': .4, 'mouth/mouth-upperlip-volume': .3, 'nose/nose-scale-horiz': -.15, 'eyebrows/eyebrows-angle|up|down': .3}),
 'ishan': F(hi=True, sex='male', race={'asian': 1}, muscle=.8, weight=.38, height=.66, ideal=1.0, skin='young_asian_male_bare', tone=(.98,.93,.90), eyes='ice', hair='long01', haircol=(.74,.76,.80), browcol=(.36,.37,.42), brow='eyebrow006', out='ishan', body=MUS, marks=[('face', [(-.050, -.006), (-.038, -.028), (-.047, -.030), (-.034, -.060)], .0019, (.16, .42, .62), .85)],
   face={'cheek/{}-cheek-bones': .6, 'cheek/{}-cheek-volume': -.3, 'nose/nose-hump': .15, 'chin/chin-prominent': .2, 'eyes/{}-eye-corner2|up|down': .3, 'eyebrows/eyebrows-angle|up|down': .25}),
 'brann': F(hi=True, sex='male', race={'caucasian': 1}, muscle=1.0, weight=.82, height=.98, skin='middleage_caucasian_male_bare', tone=(.92,.82,.75), eyes='ice', hair=None, haircol=(.62,.34,.16), brow='eyebrow001', out='brann', body=MUS, marks=[('face', [(.030, .075), (.018, .040), (.026, .012), (.018, -.02)], .0024, SC, .8)] + [('chest', [(s * .02, .10), (s * .10, .13), (s * .16, .07), (s * .13, -.02), (s * .04, -.03)], .0028, (.10, .22, .32), .8) for s in (-1, 1)],
   face={'head/head-square|incr|incr': 0, 'nose/nose-scale-horiz': .5, 'nose/nose-hump': .4, 'chin/chin-width': .6, 'forehead/forehead-scale-vert': .1, 'neck/neck-scale-horiz': .7, 'cheek/{}-cheek-volume': .25, 'eyebrows/eyebrows-trans|down|up': .3}),
 'golem': F(hi=False, rock=1, sex='male', race={'caucasian': 1}, muscle=1, weight=.7, height=.7, skin='young_caucasian_male_bare', tone=(1,1,1), eyes='brown', hair=None, face={}, out='golem', body=MUS)})
for k, sx, race, skin, tone, mu, wt, ht in [('wolf', 'female', 'caucasian', 'young_caucasian_female_bare', (.88,.8,.75), .85, .45, .62), ('nomad', 'male', 'african', 'young_african_male_bare', (1.15,1.02,.92), .75, .42, .55), ('seer', 'female', 'asian', 'young_asian_female_bare', (.95,.9,.88), .5, .4, .55), ('brute', 'male', 'caucasian', 'middleage_caucasian_male_bare', (.85,.75,.68), 1.0, .9, .95)]:
    C.CAST[k] = F(hi=False, sex=sx, race={race: 1}, muscle=mu, weight=wt, height=ht, skin=skin, tone=tone, eyes='brown', hair=None, face={}, out=k, body=MUS if sx == 'male' else FM)
C.CAST['lucan'].update(hair='long01'); C.CAST['bastian'].update(hair='long01')
