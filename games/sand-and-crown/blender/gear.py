# Armour, cloth and helmets, modelled around whatever body they are given.
import numpy as np, math
from scipy.spatial import cKDTree
import human as H
from human import BI, BONES
from atlas import CELLS
NBN = len(BONES)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def vnorm(V, F):
    N = np.zeros_like(V)
    for k in (3, 4):
        f = np.array([q for q in F if len(q) == k])
        if len(f):
            n = np.cross(V[f[:, 2]] - V[f[:, 0]], V[f[:, -1]] - V[f[:, 1]]) if k == 4 else np.cross(V[f[:, 1]] - V[f[:, 0]], V[f[:, 2]] - V[f[:, 0]])
            for j in range(k): np.add.at(N, f[:, j], n)
    return N / np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
class Geo:  # growing gear mesh
    def __init__(s): s.V = []; s.F = []; s.U = []; s.C = []; s.W = []; s.n = 0; s.smooth = []
    def add(s, V, F, cell, col, W, period=.2, uv=None, smooth=True, both=False):
        V = np.asarray(V, float); F = [tuple(int(i) for i in f) for f in F]
        col = np.asarray(col, float); col = np.tile(col[:3], (len(V), 1)) if col.ndim == 1 else col
        if isinstance(W, str): w = np.zeros((len(V), NBN)); w[:, BI[W]] = 1; W = w
        elif isinstance(W, dict):
            w = np.zeros((len(V), NBN))
            for k, v in W.items(): w[:, BI[k]] = v
            W = w
        ci = CELLS.index(cell); cx, cy = ci % 4, ci // 4
        fn = [np.cross(V[f[1]] - V[f[0]], V[f[-1]] - V[f[0]]) for f in F]
        for f, n in zip(F, fn):
            idx = list(f)
            if uv is not None: q = uv[idx] / period
            else:
                a = np.argmax(np.abs(n)); p = V[idx] / period
                q = p[:, [1, 2]] if a == 0 else (p[:, [0, 2]] if a == 1 else p[:, [0, 1]])
            sp = q.max(0) - q.min(0)
            if sp.max() > .98: q = q / (sp.max() / .98)
            q = q - np.floor(q.min(0)); q = np.clip(q * .5, .012, .988)   # period = half a cell
            s.U.append(np.stack([(cx + q[:, 0]) / 4, 1 - (cy + 1 - q[:, 1]) / 4], 1)); s.F.append(tuple(i + s.n for i in f)); s.smooth.append(smooth)
        s.V.append(V); s.C.append(col); s.W.append(W); s.n += len(V)
        return len(V)
class Body:  # the surface gear is fitted to
    def __init__(s, V, F, W, J, P=None):
        s.lo = len(V) < 3000; s.V = V; s.F = F; s.W = W; s.J = J; s.N = vnorm(V, F); s.tree = cKDTree(V); s.hide = np.zeros(len(V), bool); s.P = P; s.geo = Geo(); s.rune = Geo()
        s.w = {b: W[:, i] for b, i in BI.items()}
        s.ground = V[:, 2].min(); s.legs = np.maximum.reduce([s.w[k + S] for k in ('thigh', 'shin', 'foot', 'toe') for S in 'LR'])
        s.arms = np.maximum.reduce([s.w[k + S] for k in ('uarm', 'farm', 'hand', 'fingA', 'fingB', 'thumb') for S in 'LR'])
        s.headw = s.w['head'] + s.w['eyeL'] + s.w['eyeR']
        s.torso = s.w['hips'] + s.w['spine1'] + s.w['spine2'] + s.w['chest'] + s.w['clavL'] + s.w['clavR']
    def near(s, V, k=4):
        d, i = s.tree.query(V, k=k); w = 1 / (d + 1e-3); w /= w.sum(1)[:, None]; W = np.einsum('vk,vkb->vb', w, s.W[i]); return W
    def along(s, a, b):  # 0..1 along bone a->b per vertex, and radius
        d = s.J[b] - s.J[a]; L2 = d @ d; t = (s.V - s.J[a]) @ d / L2; return t
    # ---- a shell of armour or cloth grown from the body surface ----
    def shell(s, mask, off, cell, col, rim=.006, relax=0, hide=True, period=.2, limb=None, edge=None, fit=None, smooth_edge=6):
        keep = [f for f in s.F if (all(mask[i] for i in f) if not s.lo else sum(mask[i] for i in f) * 2 >= len(f))]
        if not keep: return
        used = sorted({i for f in keep for i in f}); ix = {v: i for i, v in enumerate(used)}; used = np.array(used)
        F = [tuple(ix[i] for i in f) for f in keep]; V = s.V[used].copy(); N = s.N[used]
        o = off(s.V[used]) if callable(off) else off
        # neighbours + boundary
        ec = {}
        for f in F:
            for a, b in zip(f, f[1:] + f[:1]): ec[(min(a, b), max(a, b))] = ec.get((min(a, b), max(a, b)), 0) + 1
        E = np.array(list(ec)); bd = [e for e, c in ec.items() if c == 1]; isb = np.zeros(len(V), bool)
        for a, b in bd: isb[a] = isb[b] = True
        be = np.array(bd) if bd else np.zeros((0, 2), int)
        for _ in range(smooth_edge):   # smooth the cut line
            S = np.zeros_like(V); c = np.zeros(len(V)); np.add.at(S, be[:, 0], V[be[:, 1]]); np.add.at(S, be[:, 1], V[be[:, 0]]); np.add.at(c, be[:, 0], 1); np.add.at(c, be[:, 1], 1)
            k = isb & (c >= 2); V[k] = V[k] * .5 + .5 * S[k] / c[k][:, None]
        V = V + N * (o[:, None] if np.ndim(o) else o)
        for _ in range(relax):
            S = np.zeros_like(V); c = np.zeros(len(V)); np.add.at(S, E[:, 0], V[E[:, 1]]); np.add.at(S, E[:, 1], V[E[:, 0]]); np.add.at(c, E[:, 0], 1); np.add.at(c, E[:, 1], 1)
            k = ~isb; V[k] = V[k] * .5 + .5 * S[k] / c[k][:, None]
        if fit is not None: V = fit(V, N)
        uv = None
        if limb:
            a, b = limb; d = s.J[b] - s.J[a]; L = np.linalg.norm(d); d = d / L; t = (V - s.J[a]) @ d; q = V - s.J[a] - t[:, None] * d
            ux = np.cross(d, [0, 1, 0]); ux /= np.linalg.norm(ux); uy = np.cross(d, ux); ang = np.arctan2(q @ ux, q @ uy); uv = np.stack([ang * .06, -t], 1)
        W = s.W[used]; col2 = np.tile(np.asarray(col, float), (len(V), 1))
        if edge is not None: col2[isb] = edge
        F0 = list(F); n = len(V)
        if rim:  # turn the edge inwards so armour looks thick
            bi = np.flatnonzero(isb); m = {v: n + i for i, v in enumerate(bi)}
            V = np.vstack([V, V[bi] - N[bi] * rim]); W = np.vstack([W, W[bi]]); col2 = np.vstack([col2, col2[bi] * .55])
            if uv is not None: uv = np.vstack([uv, uv[bi]])
            dirc = {(a, b) for f in F for a, b in zip(f, f[1:] + f[:1])}
            for a, b in bd:
                if (a, b) in dirc: F0.append((b, a, m[a], m[b]))
                else: F0.append((a, b, m[b], m[a]))
        s.geo.add(V, F0, cell, col2, W, period, uv)
        if hide: # inner body faces that can never be seen
            inner = np.zeros(len(s.V), bool); inner[used] = True
            for a in np.flatnonzero(isb): inner[used[a]] = False
            s.hide |= inner
    # ---- a band that wraps the body: belts, straps, arm rings ----
    def band(s, c, axis, width, off, cell, col, mask=None, n=28, up=None, period=.2, W=None, tilt=0, thick=.006, hang=0):
        axis = np.asarray(axis, float); axis /= np.linalg.norm(axis); c = np.asarray(c, float)
        u = np.cross(axis, [0, 1, 0]) if abs(axis[1]) < .9 else np.cross(axis, [1, 0, 0]); u /= np.linalg.norm(u); v = np.cross(axis, u)
        X = np.vstack([s.V] + s.geo.V) if s.geo.V else s.V
        M = np.concatenate([mask if mask is not None else np.ones(len(s.V), bool), np.ones(len(X) - len(s.V), bool)]) if True else None
        if mask is not None and len(X) > len(s.V):
            d, i = s.tree.query(X[len(s.V):]); M[len(s.V):] = mask[i]
        X = X[M]; h = (X - c) @ axis; q = X - c; pu, pv = q @ u, q @ v; r = np.hypot(pu, pv); a = np.arctan2(pv, pu)
        rows = [-width/2, width/2]; R = []
        for hh in rows:
            wn = max(.03, width * .6); k = np.abs(h - hh) < wn
            while k.sum() < 14 and wn < 1: wn *= 1.4; k = np.abs(h - hh) < wn
            rr = []
            for i in range(n):
                t = -math.pi + 2 * math.pi * i / n; da = np.abs((a[k] - t + math.pi) % (2 * math.pi) - math.pi); w = da < 2.2 * math.pi / n
                rr.append((r[k][w] * np.cos(da[w])).max() if w.any() else np.nan)
            rr = np.array(rr); 
            if np.isnan(rr).any(): g = ~np.isnan(rr); rr = np.interp(np.arange(n), np.flatnonzero(g), rr[g], period=n)
            rr = np.maximum(rr, (np.roll(rr, 1) + np.roll(rr, -1)) / 2); R.append(rr)
        V = []; ang = -math.pi + 2 * math.pi * np.arange(n) / n; d = np.cos(ang)[:, None] * u + np.sin(ang)[:, None] * v
        for hh, rr, o in ((rows[0], R[0], off - thick), (rows[0], R[0], off), (rows[1], R[1], off), (rows[1], R[1], off - thick)): V.append(c + axis * hh + d * (rr + o)[:, None])
        V = np.vstack(V); F = [(j*n + i, j*n + (i+1) % n, (j+1)*n + (i+1) % n, (j+1)*n + i) for j in range(3) for i in range(n)]
        uv = np.stack([np.tile(np.arange(n) / n * 2 * math.pi * R[0].mean(), 4), np.repeat([0, 0, width, width], n)], 1)
        s.geo.add(V, F, cell, col, W if W is not None else s.near(V), period, uv); return V[n:3*n], d
    # ---- hanging leather strips (pteruges) or a skirt ----
    def skirt(s, z0, ln, cell, col, strips=0, off=.012, flare=.22, tip=None, period=.2, n=None, rows=6, front=None, wave=0, gap=.12, open=0):
        c = np.array([0, s.J['hips'][1], 0]); k = (s.legs + s.torso > .5) & (s.arms < .3)
        X = np.vstack([s.V[k]] + s.geo.V) if s.geo.V else s.V[k]
        d, i = s.tree.query(X); X = X[(s.arms[i] < .3)]
        ns = n or (strips * 2 if strips else 40); hs = np.linspace(0, 1, rows); hs = np.append(hs[:-1] * .9 / hs[-2], [.905, 1.0]) if tip is not None and not strips else hs; rows = len(hs); ang = 2 * math.pi * np.arange(ns) / ns; D = np.stack([np.cos(ang), np.sin(ang), 0 * ang], 1)
        q = X - c; a = np.arctan2(q[:, 1], q[:, 0]); r = np.hypot(q[:, 0], q[:, 1]); R = []
        for t in hs:
            z = z0 - t * ln; w = np.abs(X[:, 2] - z) < max(.035, ln / rows); rr = []
            for t2 in ang:
                da = np.abs((a[w] - t2 + math.pi) % (2*math.pi) - math.pi); g = da < 2.6 * math.pi / ns; rr.append((r[w][g] * np.cos(da[g])).max() if g.any() else .1)
            rr = np.array(rr); 
            for _ in range(3): rr = np.maximum(rr, (np.roll(rr, 1) + np.roll(rr, -1)) / 2)
            if R: rr = np.maximum(rr, R[-1])
            R.append(rr)
        R = np.array(R) + off + flare * ln * hs[:, None] ** 1.3 * .45
        if wave: R = R + wave * np.sin(ang * 13)[None] * hs[:, None]
        pos = lambda j, t2: None
        def wt(V):
            t = np.clip((z0 - V[:, 2]) / max(ln, .01), 0, 1); W = np.zeros((len(V), NBN)); L = ss(-.09, .09, V[:, 0]); k2 = .15 + .62 * ss(0, .8, t)
            W[:, BI['thighL']] = k2 * L; W[:, BI['thighR']] = k2 * (1 - L); W[:, BI['hips']] = 1 - k2; return W
        if not strips:
            V = np.vstack([c + D * R[j][:, None] + [0, 0, z0 - hs[j] * ln] for j in range(rows)]); keep = [i for i in range(ns) if abs((ang[i] + math.pi / ns + math.pi / 2 + math.pi) % (2 * math.pi) - math.pi) > open]; F = [(j*ns + i, (j+1)*ns + i, (j+1)*ns + (i+1) % ns, j*ns + (i+1) % ns) for j in range(rows-1) for i in keep]
            uv = np.stack([np.tile(np.arange(ns) / ns * 2*math.pi * R[0].mean(), rows), np.repeat(-hs * ln, ns)], 1); C = np.tile(np.asarray(col, float), (len(V), 1))
            if tip is not None: C[-2*ns:] = tip
            m = len(V); V2 = np.vstack([V, V - np.tile(D, (rows, 1)) * .006]); F2 = F + [(a_ + m, d_ + m, c_ + m, b_ + m) for a_, b_, c_, d_ in F]; C2 = np.vstack([C, C * .35])
            s.geo.add(V2, F2, cell, C2, wt(V2), period, np.vstack([uv, uv])); return lambda a, t: c + np.array([math.cos(a), math.sin(a), 0]) * np.interp(t, hs, [np.interp(a % (2*math.pi), ang, r_, period=2*math.pi) for r_ in R]) + np.array([0, 0, z0 - t * ln]), wt
        else:
            for i in range(strips):
                a0 = ang[(2*i) % ns]; w = 2*math.pi / strips * (1 - gap) / 2; VV = []; 
                for j in range(rows):
                    rr = R[j][(2*i) % ns] + (.004 if i % 2 else 0)
                    for sgn in (-1, 1):
                        t2 = a0 + sgn * w * (1 if j < rows - 1 else .55); z = z0 - hs[j] * ln - (.018 if j == rows - 1 else 0)
                        VV.append(c + np.array([math.cos(t2) * rr, math.sin(t2) * rr, z]))
                VV = np.array(VV); D2 = np.array([math.cos(a0), math.sin(a0), 0]); m = len(VV); F = []
                for j in range(rows - 1): F += [(2*j, 2*j+2, 2*j+3, 2*j+1), (m+2*j, m+2*j+1, m+2*j+3, m+2*j+2), (2*j, m+2*j, m+2*j+2, 2*j+2), (2*j+1, 2*j+3, m+2*j+3, m+2*j+1)]
                F.append((2*rows-2, m+2*rows-2, m+2*rows-1, 2*rows-1)); V2 = np.vstack([VV, VV - D2 * .008]); C = np.tile(np.asarray(col, float), (2*m, 1))
                if tip is not None: C[[m-2, m-1, 2*m-2, 2*m-1]] = tip
                W = wt(V2); W[:] = wt(np.array([[math.cos(a0) * R[0].mean(), 0, z] for z in V2[:, 2]]))
                s.geo.add(V2, F, cell, C, W, period, np.stack([np.tile([0, .05], 2*rows), V2[:, 2]], 1), smooth=False)
    def cape(s, col, ln=1.05, cell='linen', edge=None, width=.23):
        J = s.J; nx, ny = 15, 12; V = []; W = []; top = J['neck'][2] - .035
        back = s.V[(s.torso > .5)]
        for j in range(ny):
            t = j / (ny - 1); z = top - .02 - t * ln
            for i in range(nx):
                u = i / (nx - 1) * 2 - 1; hw = width * (.62 + .55 * ss(0, .25, t) + .35 * t); x = u * hw
                k = np.abs(back[:, 0] - x) < .05; k &= np.abs(back[:, 2] - z) < .06; yb = back[k][:, 1].max() if k.any() else (V[-nx][1] if j else J['chest'][1] + .08)
                if j and yb < V[-nx][1] - .0: yb = V[-nx][1] - .004
                y = yb + .022 + .018 * math.cos(u * 9) * ss(.08, .6, t) + .05 * t; V.append([x, y, z + (.05 * (1 - abs(u)) if j == 0 else 0)])
        V = np.array(V); W = np.zeros((len(V), NBN)); t = np.repeat(np.arange(ny) / (ny - 1), nx)
        a = ss(.08, .25, t); b = ss(.3, .55, t); c = ss(.62, .9, t); W[:, BI['chest']] = 1 - a; W[:, BI['cape1']] = a * (1 - b); W[:, BI['cape2']] = a * b * (1 - c); W[:, BI['cape3']] = a * b * c
        F = [(j*nx + i, j*nx + i+1, (j+1)*nx + i+1, (j+1)*nx + i) for j in range(ny-1) for i in range(nx-1)]; C = np.tile(np.asarray(col, float), (len(V), 1))
        if edge is not None: C[-nx:] = edge; C[::nx] = edge; C[nx-1::nx] = edge
        m = len(V); V2 = np.vstack([V, V + [0, -.006, 0]]); F2 = F + [tuple(q + m for q in f[::-1]) for f in F]; uv = np.stack([V[:, 0], V[:, 2]], 1)
        F = [f[::-1] for f in F]; F2 = F + [tuple(q + m for q in f[::-1]) for f in F]
        s.geo.add(V2, F2, cell, np.vstack([C, C * .6]), np.vstack([W, W]), .3, np.vstack([uv, uv]))
    # ---- helmets: a shell over the head whose lower edge is a function of the angle ----
    def headbox(s):
        k = (s.headw > .6); X = s.V[k]; c = np.array([0, (X[:, 1].min() + X[:, 1].max()) / 2 + .008, 0]); eye = s.J['eyeL'][2]; top = X[:, 2].max(); c[2] = eye + .012
        kk = np.abs(X[:, 2] - c[2]) < .05; return c, np.abs(X[kk][:, 0]).max(), (X[kk][:, 1].max() - X[kk][:, 1].min()) / 2, top - c[2], X[:, 2].min()
    def helmet(s, kind, cell='bronze', col=(1, 1, 1), trim=(1, 1, 1), crest=None, trimcell='gold', nseg=48, nrow=14):
        c, rx, ry, rz, chin = s.headbox(); off = .016; rx += off - .004; ry += off; rz += off; low = c[2] - chin
        def edge(a):  # angle from front (0) to back (pi); returns z below/above eye line
            a = abs(a); brow = .032
            if kind == 'open': e = brow - (brow + .075) * ss(.95, 1.5, a); return e
            if kind == 'legion': return brow - (brow + .085) * ss(1.15, 1.6, a)
            if kind == 'corinth':
                if a < .1: return brow
                return brow + (-(low + .012) - brow) * ss(.62, .74, a) * (1 - .32 * ss(1.35, 2.2, a)) 
            return -(low + .006) * (1 - .22 * ss(1.4, 2.4, a))      # full
        V = []; ang = -math.pi + 2*math.pi * np.arange(nseg) / nseg
        def pt(a, z, k=1.0):
            t = np.clip(z / rz, -1, 1); 
            if z >= 0: f = math.sqrt(max(0, 1 - t ** 2.3 if t > 0 else 1))
            else: f = 1 - .16 * ss(0, low, -z) + (.10 * ss(.0, low, -z) if abs(a) > 2 else 0)
            jaw = 1.0 + (.05 if z < 0 and abs(a) < 1 else 0)
            return c + np.array([math.sin(a) * rx * f * k, -math.cos(a) * ry * f * k * jaw, z])
        for j in range(nrow + 1):
            for a in ang:
                e = edge(a); th = (j / nrow); z = rz * math.sin((1 - th) * math.pi / 2) * (1 if e < 0 else 1); 
                z = e + (rz - e) * math.cos(th * math.pi / 2) ** 1.0; V.append(pt(a, z))
        F = [(j*nseg + i, (j+1)*nseg + i, (j+1)*nseg + (i+1) % nseg, j*nseg + (i+1) % nseg) for j in range(nrow) for i in range(nseg)]
        n0 = len(V); V += [pt(a, edge(a), .93) for a in ang]; F += [(nrow*nseg + i, n0 + i, n0 + (i+1) % nseg, nrow*nseg + (i+1) % nseg) for i in range(nseg)]
        V = np.array(V); C = np.tile(np.asarray(col, float), (len(V), 1)); uv = np.stack([np.tile(ang * .1, nrow + 2), V[:, 2]], 1); s.geo.add(V, F, cell, C, 'head', .2, uv)
        def tube(P, r, cl, cc, m=5, close=False):
            P = np.array(P); T = np.gradient(P, axis=0); VV = []; k = len(P)
            for p, t in zip(P, T):
                t = t / np.linalg.norm(t); u = np.cross(t, p - c); u /= np.linalg.norm(u); w = np.cross(t, u); VV += [p + r * (math.cos(2*math.pi*q/m) * u + math.sin(2*math.pi*q/m) * w) for q in range(m)]
            FF = [(j*m + q, j*m + (q+1) % m, ((j+1) % k)*m + (q+1) % m, ((j+1) % k)*m + q) for j in range(k if close else k-1) for q in range(m)]; s.geo.add(np.array(VV), FF, cl, cc, 'head', .2)
        aa = np.linspace(-math.pi, math.pi, 49)[:-1]; tube([pt(a, edge(a), 1.01) for a in aa], .006, trimcell, trim, close=True)
        if kind in ('open', 'legion'):   # cheek guards and neck guard
            for sg in (-1, 1):
                G = []; m = 6
                for j in range(m):
                    t = j / (m - 1); z = -.01 - t * (low - .012); w0 = .78 + .1 * t - .12 * math.sin(t * math.pi); w1 = 1.42 - .28 * t
                    for i in range(4): G.append(pt(sg * (w0 + (w1 - w0) * i / 3), z, 1.0))
                FF = [(j*4 + i, j*4 + i+1, (j+1)*4 + i+1, (j+1)*4 + i) for j in range(m-1) for i in range(3)]; G = np.array(G); I = G + (c + [0, 0, -.03] - G) * .06; nn = len(G)
                FF = [f if sg > 0 else f[::-1] for f in FF]; FF = [f[::-1] for f in FF]; FF2 = FF + [tuple(q + nn for q in f[::-1]) for f in FF]; s.geo.add(np.vstack([G, I]), FF2, cell, np.asarray(col) * .92, 'head', .2)
        if kind in ('legion', 'murmillo'):
            hw = {'legion': .055, 'murmillo': .062}[kind]; G = []; aa = np.linspace(-math.pi, math.pi, 40)[:-1]
            for a in aa:
                b = abs(a); z = (.036 if kind == 'murmillo' else .034) - ((.10 if kind == 'legion' else .07) * ss(1.1, 2.2, b)); w = hw * (.75 + .55 * ss(1.8, 2.8, b) if kind == 'legion' else 1.0) * (1 if kind == 'murmillo' else (.35 if b < 1.2 else 1))
                p = pt(a, z, 1.0); d = np.array([math.sin(a), -math.cos(a), 0]); G += [p, p + d * w + [0, 0, -.35 * w * (1 if b > 1.2 else .3)], p + d * w + [0, 0, -.35 * w * (1 if b > 1.2 else .3) - .005], p + [0, 0, -.007]]
            k = len(aa); FF = [(i*4 + q, i*4 + (q+1) % 4, ((i+1) % k)*4 + (q+1) % 4, ((i+1) % k)*4 + q) for i in range(k) for q in range(4)]; s.geo.add(np.array(G), FF, trimcell if kind == 'murmillo' else cell, trim if kind == 'murmillo' else col, 'head', .2)
        if kind == 'murmillo':  # grille visor
            G = []; aa = np.linspace(-1.15, 1.15, 13); zs = np.linspace(.03, -.055, 5)
            for z in zs: G += [pt(a, z, 1.06) for a in aa]
            FF = [(j*13 + i, (j+1)*13 + i, (j+1)*13 + i+1, j*13 + i+1) for j in range(4) for i in range(12)]; s.geo.add(np.array(G), FF, 'grille', (1, 1, 1), 'head', .2, np.stack([np.tile(aa * .1, 5), np.repeat(zs, 13)], 1))
            tube([pt(0, z, 1.07) for z in np.linspace(.035, -.06, 6)], .005, trimcell, trim); 
        if kind in ('secutor', 'mask'):
            for sg in (-1, 1):  # eye holes
                ex = s.J['eyeL'][0]; a = sg * math.asin(min(.9, ex / rx)); rr = .021 if kind == 'secutor' else .02; q = [];
                for i in range(14):
                    t = 2*math.pi*i/14; q.append(pt(a + math.cos(t) * rr * (1 if kind == 'secutor' else 1.35) / rx, .0 - .012 + math.sin(t) * rr * (1 if kind == 'secutor' else .6), 1.006))
                ce = np.mean(q, 0); s.geo.add(np.array(q + [ce]), [(i, (i+1) % 14, 14) for i in range(14)], 'plain', (.004, .003, .003), 'head'); s.geo.add(np.array(q + [ce]), [((i+1) % 14, i, 14) for i in range(14)], 'plain', (.004, .003, .003), 'head'); tube(q, .0045, trimcell, trim, close=True)
        if kind == 'secutor': tube([pt(0, z, 1.0) + [0, 0, 0] for z in np.linspace(-low * .9, rz * .98, 18)] + [pt(math.pi, z) for z in np.linspace(rz * .95, -.02, 10)], .009, trimcell, trim)
        if kind == 'mask':   # a golden face: brow, nose, lips, beard lines
            tube([pt(a, .018 + .016 * math.cos(a * 2.2), 1.045) for a in np.linspace(-.85, -.08, 8)], .009, cell, col, 6); tube([pt(a, .018 + .016 * math.cos(a * 2.2), 1.045) for a in np.linspace(.08, .85, 8)], .009, cell, col, 6)
            G = []
            for j in range(7):
                t = j / 6; z = .022 - t * .066; w = .008 + .012 * t; d = .008 + .03 * t * (1 if j < 6 else .55); p = pt(0, z); G += [p + [-w * 1.5, .004, 0], p + [-w * .45, -d, 0], p + [w * .45, -d, 0], p + [w * 1.5, .004, 0]]
            FF = [(j*4 + i, (j+1)*4 + i, (j+1)*4 + i+1, j*4 + i+1) for j in range(6) for i in range(3)] + [(24, 25, 26, 27)[::-1]]; s.geo.add(np.array(G), FF, cell, col, 'head')
            for zz, w in ((-.066, .30), (-.076, .26)): tube([pt(a, zz - .012 * abs(a) / w * (1 if zz > -.07 else -.4), 1.05) for a in np.linspace(-w, w, 8)], .0055, cell, col, 6)
        if kind == 'corinth':  # nose guard
            G = []
            for j in range(6): z = .034 - .062 * j / 5; w = .011 + .004 * j / 5; p = pt(0, max(z, -.03), 1.03); p[2] = c[2] + z; p[1] -= .012 * j / 5; G += [p + [-w, .006, 0], p + [0, -.006, 0], p + [w, .006, 0]]
            FF = [(j*3 + i, (j+1)*3 + i, (j+1)*3 + i+1, j*3 + i+1) for j in range(5) for i in range(2)]; FF += [f[::-1] for f in FF]; s.geo.add(np.array(G), FF, cell, col, 'head')
        if crest:
            cc, h, a0, a1, side = crest.get('col', (.5, .02, .02)), crest.get('h', .09), crest.get('a0', -1.0), crest.get('a1', 2.6), crest.get('side', False)
            def ridge(t, r):  # t along the arc from forehead over to the nape
                y = -math.cos(t) * 0; th = a0 + (a1 - a0) * t; p = np.array([0, math.sin(th) * ry * (1 + r / ry), math.cos(th) * rz * (1 + r / rz)]); 
                if side: p = np.array([p[1] * rx / ry, 0, p[2]])
                return c + p
            m = 22; T = np.linspace(0, 1, m); wv = np.array([0, 0, 0.]); wv[1 if side else 0] = 1; G = []; Cc = []
            for t in T:
                hh = h * (.35 + .65 * math.sin(min(1, t * 1.25 + .12) * math.pi * .62)); 
                for r, w, k in ((.004, .008, .5), (.016, .011, .6), (hh * .6, .017, .9), (hh, .009, 1.15)): G += [ridge(t, r) - wv * w, ridge(t, r) + wv * w]; Cc += [np.asarray(cc) * k] * 2
            FF = []
            for i in range(m - 1):
                A, B = i * 8, (i + 1) * 8
                for q in range(3): FF += [(A + 2*q, B + 2*q, B + 2*q+2, A + 2*q+2), (A + 2*q+1, A + 2*q+3, B + 2*q+3, B + 2*q+1)]
                FF.append((A + 6, B + 6, B + 7, A + 7))
            FF += [(0, 2, 3, 1), (2, 4, 5, 3), (4, 6, 7, 5)]; e = (m-1) * 8; FF += [(e, e+1, e+3, e+2), (e+2, e+3, e+5, e+4), (e+4, e+5, e+7, e+6)]
            G = np.array(G); uv = np.stack([np.repeat(T, 8) * .5, np.tile(np.repeat([0, .02, .06, .1], 2), m)], 1); s.geo.add(G, FF, 'plume', np.array(Cc), 'head', .12, uv)
            tube([ridge(t, .004) for t in T], .009, trimcell, trim)
        k = s.headw > .5
        if kind in ('secutor', 'mask'): s.hide |= s.headw > .75
        else: s.hide |= k & (s.V[:, 2] > c[2] + .06)
    def beard(s, col, ln=.02):
        J = s.J; e = s.J['eyeL']; c, rx, ry, rz, chin = s.headbox(); X = s.V; front = X[:, 1] < c[1] - .01
        mz = J['mouth'][2]; ax = np.abs(X[:, 0]); z = X[:, 2] - mz
        top = np.where(ax < .036, .013, .013 + .9 * (ax - .036)); lips = (np.abs(z + .001) < .0095) & (ax < .027)
        m = (s.headw + s.w['neck'] > .6) & front & (z < top) & (z > -.085) & (ax < .078) & ~lips
        o = lambda V: .0025 + ln * ss(-.012, -.05, V[:, 2] - mz) * ss(.075, .035, np.abs(V[:, 0])) + .0015 * np.sin(V[:, 0] * 420)
        s.shell(m, o, 'fur', col, rim=.003, hide=False, period=.09, smooth_edge=5)
    def laurel(s, col=(1, 1, 1)):
        c, rx, ry, rz, chin = s.headbox(); 
        for sg in (-1, 1):
            for i in range(11):
                a = sg * (.12 + i * .235); z = .062 + .004 * math.cos(i) - .014 * i / 10; k = 1.03 * math.sqrt(1 - (z / (rz * 1.02)) ** 2.3)
                for up in (-1, 1):
                    p = c + np.array([math.sin(a) * rx * k, -math.cos(a) * ry * k, z]); t = np.array([math.cos(a) * rx, math.sin(a) * ry, 0]) * -sg; t /= np.linalg.norm(t); t = t * .9 + np.array([0, 0, .55 * up]); t /= np.linalg.norm(t); n = np.array([math.sin(a), -math.cos(a), .2]); b = np.cross(t, n)
                    q = np.array([p, p + t * .02 + b * .0085 + n * .004, p + t * .042 + n * .009, p + t * .02 - b * .0085 + n * .004]); s.geo.add(np.vstack([q, q - n * .002]), [(0, 1, 2, 3), (7, 6, 5, 4)], 'gold', col, 'head', smooth=False)
