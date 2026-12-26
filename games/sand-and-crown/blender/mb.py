# Small mesh kit for buildings and props (boxes, lathes, arches, sweeps) with metre-true textures.
import numpy as np, math, bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from atlas import CELLS
class MB:
    def __init__(s): s.V = []; s.F = []; s.U = []; s.C = []; s.M = []; s.S = []; s.n = 0
    def add(s, V, F, cell, col=(1, 1, 1), period=None, uv=None, smooth=False, flip=False):
        V = np.asarray(V, float).reshape(-1, 3); col = np.asarray(col, float); col = np.tile(col, (len(V), 1)) if col.ndim == 1 else col
        tile = cell in ('stone', 'sand', 'brick', 'glow', 'rune'); per = period or (4.0 if tile else 1.0)
        for f in F:
            f = [int(i) for i in f]; f = f[::-1] if flip else f; n = np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]]) if len(f) == 3 else np.cross(V[f[2]] - V[f[0]], V[f[3]] - V[f[1]])
            if uv is not None: q = uv[f] / per
            else:
                h = math.hypot(n[0], n[1])
                if abs(n[2]) > 1.2 * h: q = V[f][:, :2] / per
                else: t = np.array([-n[1], n[0]]) / max(h, 1e-9); q = np.stack([V[f][:, :2] @ t, V[f][:, 2]], 1) / per
            if not tile:
                ci = CELLS.index(cell); sp = (q.max(0) - q.min(0)).max(); q = q / (sp / .98) if sp > .98 else q; q = np.clip((q - np.floor(q.min(0))) * .5, .012, .988); q = np.stack([(ci % 4 + q[:, 0]) / 4, 1 - (ci // 4 + 1 - q[:, 1]) / 4], 1)
            s.F.append(tuple(i + s.n for i in f)); s.U.append(q); s.M.append(cell if tile else 'gear'); s.S.append(smooth)
        s.V.append(V); s.C.append(col); s.n += len(V)
    def box(s, c, size, cell, col=(1, 1, 1), rot=0, period=None, bevel=0, taper=1.0, tilt=None):
        x, y, z = np.array(size) / 2; V = np.array([(i*x, j*y, k*z) for k in (-1, 1) for j in (-1, 1) for i in (-1, 1)], float); V[4:, :2] *= taper
        if tilt is not None: V = V @ tilt.T
        r = np.array([[math.cos(rot), -math.sin(rot), 0], [math.sin(rot), math.cos(rot), 0], [0, 0, 1]]); V = V @ r.T + np.array(c); s.add(V, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (1, 3, 7, 5), (3, 2, 6, 7), (2, 0, 4, 6)], cell, col, period)
    def lathe(s, c, prof, cell, col=(1, 1, 1), n=16, axis='z', period=None, smooth=True, cap=True, sx=1, sy=1):
        P = np.array(prof, float); m = len(P); a = 2*math.pi*np.arange(n)/n; V = np.array([[r*math.cos(t)*sx, r*math.sin(t)*sy, z] for r, z in P for t in a]); 
        uv = np.array([[t * max(P[:, 0]), z] for r, z in P for t in a]); F = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(m-1) for i in range(n)]
        if axis == 'y': V = V[:, [0, 2, 1]] * [1, 1, -1]
        if axis == 'x': V = V[:, [2, 0, 1]]
        c = np.array(c); good = [f for f in F if (f[1] % n) != 0 or True]; s.add(V + c, good, cell, col, period, None if axis != 'z' else None, smooth)
        if cap:
            for j, fl in ((0, True), (m-1, False)):
                if P[j][0] > 1e-3: s.add(V[j*n:(j+1)*n] + c, [tuple(range(n))], cell, col, period, flip=fl) if n <= 4 else s.add(np.vstack([V[j*n:(j+1)*n], V[j*n:(j+1)*n].mean(0)]) + c, [(i, (i+1) % n, n) for i in range(n)], cell, col, period, flip=fl)
    def tube(s, P, r, cell, col=(1, 1, 1), n=8, period=None, close=False):
        P = np.asarray(P, float); T = np.gradient(P, axis=0); V = []; k = len(P); r = np.broadcast_to(r, k); u = np.cross(T[0], [0, 0, 1]); u = u if np.linalg.norm(u) > 1e-6 else np.array([1., 0, 0])
        for p, t, rr in zip(P, T, r):
            t = t / np.linalg.norm(t); u = u - t * (u @ t); u = u / np.linalg.norm(u); w = np.cross(t, u); V += [p + rr * (math.cos(2*math.pi*q/n) * u + math.sin(2*math.pi*q/n) * w) for q in range(n)]
        F = [(j*n+q, j*n+(q+1) % n, ((j+1) % k)*n+(q+1) % n, ((j+1) % k)*n+q) for j in range(k if close else k-1) for q in range(n)]
        s.add(np.array(V), F, cell, col, period, None, True)
        if not close: s.add(np.array(V[:n]), [tuple(range(n))[::-1]], cell, col, period); s.add(np.array(V[-n:]), [tuple(range(n))], cell, col, period)
    def grid(s, fn, nu, nv, cell, col=(1, 1, 1), period=None, uv=None, both=False, smooth=True, flip=False):
        V = np.array([fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]); F = [(j*(nu+1)+i, j*(nu+1)+i+1, (j+1)*(nu+1)+i+1, (j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]
        U = np.array([uv(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]) if uv else None; C = col
        if callable(col): C = np.array([col(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)])
        s.add(V, F, cell, C, period, U, smooth, flip)
        if both: s.add(V, F, cell, C, period, U, smooth, not flip)
    def xf(s, start, M=None, t=(0, 0, 0)):  # move everything added since `start`
        for i in range(start, len(s.V)): s.V[i] = (s.V[i] @ np.asarray(M).T if M is not None else s.V[i]) + np.array(t)
    def object(s, name, mats, ao=0, dist=2.0, floor=None, power=1.0):
        V = np.vstack(s.V); C = np.vstack(s.C)
        me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], s.F); names = sorted(set(s.M)); 
        for n in names: me.materials.append(mats[n])
        u = me.uv_layers.new(name='UV'); u.data.foreach_set('uv', np.concatenate(s.U).ravel()); me.polygons.foreach_set('material_index', [names.index(m) for m in s.M]); me.polygons.foreach_set('use_smooth', s.S); me.update()
        if ao:
            N = np.zeros((len(V), 3)); 
            for p in me.polygons:
                for i in p.vertices: N[i] += np.array(p.normal) * min(1, p.area)
            N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]; F2 = list(s.F); V2 = V.tolist()
            if floor is not None: k = len(V2); R = 500; V2 += [(-R, -R, floor), (R, -R, floor), (R, R, floor), (-R, R, floor)]; F2.append((k, k+1, k+2, k+3))
            b = BVHTree.FromPolygons([Vector(v) for v in V2], F2); rng = np.random.default_rng(3); D = rng.standard_normal((ao, 3)); D /= np.linalg.norm(D, axis=1)[:, None]; o = np.zeros(len(V)); L = dist * .01
            for i in range(len(V)):
                n = N[i]; p = Vector(V[i] + n * L); h = 0
                for q in D:
                    q = q if q @ n > 0 else -q; r = b.ray_cast(p, Vector(q), dist)
                    if r[0] is not None: h += 1 - .7 * r[3] / dist
                o[i] = 1 - h / ao
            C = C * np.clip(.18 + .92 * o, .12, 1)[:, None] ** power
        a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([C, np.ones((len(C), 1))], 1).ravel()); me.color_attributes.active_color = a
        ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); return ob
