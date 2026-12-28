"""Micah's suit: a one-piece technical suit cut to his own body, with raised panels, seams, cyan piping, emblem, standing collar, boots and cape.

Every seam is a curve laid on the body itself (given in the front view, or as "how far down the arm, which side of it"), so the mesh, the
bumps and the colour sheet all agree on where it runs. The piping and the emblem are thin raised geometry, so they stay sharp up close.
"""
import os

import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.spatial import ConvexHull, cKDTree

import base as B
import skin as Sk

W, H = 2048, 2048
SLOT = dict(suit=(0, 0, 2048, 1664), boot=(0, 1664, 640, 384), collar=(640, 1664, 640, 128), sole=(640, 1792, 256, 256), trim=(896, 1792, 128, 128), cape=(1280, 1664, 384, 384))
HEX = lambda s: Sk.LIN(np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)]) / 255)
PLUM, DEEP, GUN, GUND, CYAN, CAPE, LINING = [HEX(s) for s in ("442B50", "2A1A35", "2D2836", "1A1C20", "86C4CC", "3D2747", "5E6166")]
ss, unit = Sk.ss, lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
BOOT_TOP = .405


def slot(uv, name):
    x, y, w, h = SLOT[name]
    return np.stack(((x + uv[:, 0] * w) / W, 1 - (y + (1 - uv[:, 1]) * h) / H), 1)


def shape(q):
    """Build: broad shoulders, a deep chest and a narrow waist, still inside what a trained man looks like."""
    j = lambda n: B.joint(n, q)
    sh, wa, hp = j("upperarm01.L____head"), j("spine04____head"), j("upperleg01.L____head")
    out = q.copy()
    z, y = q[:, 2], q[:, 1]
    up = np.exp(-((z - sh[2] + .03) / .10) ** 2)
    core = ss(sh[1] * 1.9, sh[1] * .8, np.abs(y))
    out[:, 1] += np.sign(y) * np.minimum(np.abs(y), sh[1]) / sh[1] * .016 * ss(wa[2], sh[2] - .05, z) * ss(sh[2] + .16, sh[2] + .03, z)
    w = np.exp(-((z - wa[2] - .02) / .085) ** 2) * core
    out[:, 1] -= y * .075 * w
    out[:, 0] -= (q[:, 0] - wa[0]) * .07 * w
    chest = np.exp(-((z - sh[2] + .10) / .07) ** 2) * core * ss(.02, .08, q[:, 0])
    out[:, 0] += .008 * chest
    return out


class Suit:
    def __init__(self, q, k):
        import bpy  # noqa: F401
        from mathutils.bvhtree import BVHTree
        import body as Bd
        self.q, self.k = q, k
        self.j = j = lambda n: B.joint(n, q)
        self.bw = Bd.body_weights()[:13380]
        dom = self.bw.argmax(1)
        N = Bd.BONES
        neck = j("neck01____head")
        F = B.FV[(B.FV < 13380).all(1)]
        # smooth like stretched cloth: small skin details are bridged, the build stays
        p = q[:13380].copy()
        e = np.unique(np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 3]], F[:, [3, 0]]]), 1), axis=0)
        e = e[e[:, 0] != e[:, 1]]
        deg = np.bincount(e.ravel(), minlength=len(p))[:, None]

        def relax(a, l):
            s = np.zeros_like(a)
            np.add.at(s, e[:, 0], a[e[:, 1]])
            np.add.at(s, e[:, 1], a[e[:, 0]])
            return a + (s / np.maximum(deg, 1) - a) * l
        hand = np.isin(dom, [N.index(b + s) for s in "LR" for b in ("hand", "fingA", "fingB", "thumb")])
        z, y, x = p[:, 2], np.abs(p[:, 1]), p[:, 0]
        extra = np.exp(-(((y - .10) / .035) ** 2 + ((z - j("spine02____head")[2] - .01) / .06) ** 2)) * (x > 0)  # chest points
        extra += np.exp(-((y / .03) ** 2 + ((z - j("spine04____head")[2] + .0) / .05) ** 2)) * (x > 0)  # navel
        cr = j("upperleg01.L____head")[2]
        extra += np.exp(-((y / .05) ** 2 + ((z - cr + .06) / .07) ** 2)) * 1.0
        soft = np.where(hand, .10, .38) + .55 * np.clip(extra, 0, 1)
        for i in range(26):
            n = relax(p, .5)
            p = p + (n - p) * np.clip(soft, 0, .95)[:, None] * (1 if i % 2 else 1)
            if i % 2:  # give the volume back
                m = relax(p, -.47)
                p = p + (m - p) * np.where(hand, .10, .36)[:, None]
        t3 = np.concatenate((F[:, [0, 1, 2]], F[:, [0, 2, 3]]))
        self.n0 = Hn(p, t3)
        p = p + self.n0 * np.where(hand, .0014, .0030)[:, None]
        self.pos, self.F, self.dom = p, F, dom
        self.tree = BVHTree.FromPolygons(p.tolist(), t3[(p[t3][:, :, 2].max(1) < neck[2] + .10)].tolist())
        # the cut: neckline and boot tops
        c = p[F].mean(1)
        line = neck[2] + .036 - .52 * (c[:, 0] - neck[0])
        keep = (c[:, 2] < line) & (c[:, 2] > BOOT_TOP - .05) & ~np.isin(dom[F], [N.index("head")]).any(1)
        keep |= hand[F].any(1)
        self.keep = keep
        self.axes()

    # ---- places on the body
    def axes(self):
        j = self.j
        self.arm = [j(n) for n in ("upperarm01.L____head", "lowerarm01.L____head", "wrist.L____head")]
        self.leg = [j(n) for n in ("upperleg01.L____head", "lowerleg01.L____head", "foot.L____head")]
        self.out = {}
        for name, (a, b, c) in (("arm", self.arm), ("leg", self.leg)):
            d = unit(c - a)
            o = np.array([0, 1.0, 0])
            o = unit(o - d * (o @ d))
            self.out[name] = (d, o, unit(np.cross(o, d) * np.sign(np.cross(o, d)[0])))

    def limb(self, P, name):
        """Along the limb (0 root, 1 elbow or knee, 2 wrist or ankle) and the angle round it (0 outside, 90 front, 180 inside)."""
        a, b, c = self.arm if name == "arm" else self.leg
        d, o, f = self.out[name]
        l1, l2 = np.linalg.norm(b - a), np.linalg.norm(c - b)
        s1, s2 = ((P - a) @ (b - a)) / l1 ** 2, ((P - b) @ (c - b)) / l2 ** 2
        low = s1 > 1
        s = np.where(low, 1 + np.maximum(s2, 0), s1)
        ax = np.where(low[..., None], b + np.maximum(s2, 0)[..., None] * (c - b), a + s1[..., None] * (b - a))
        v = P - ax
        return s, np.degrees(np.arctan2(v @ f, v @ o))

    def on(self, pts, where, step=.004):
        """A curve on the left half of the suit. where: front, back (y, z), or arm, leg (along, angle)."""
        pts = np.asarray(pts, float)
        n = 60
        t = np.linspace(0, len(pts) - 1, n * (len(pts) - 1) + 1)
        Q = np.stack([np.interp(t, np.arange(len(pts)), pts[:, i]) for i in range(2)], 1)
        out = []
        for u, v in Q:
            if where in ("front", "back"):
                s = 1 if where == "front" else -1
                h = self.tree.ray_cast((s * 1.0, u, v), (-s, 0, 0))
            else:
                a, b, c = self.arm if where == "arm" else self.leg
                d, o, f = self.out[where]
                m = a + (b - a) * u if u <= 1 else b + (c - b) * (u - 1)
                r = o * np.cos(np.radians(v)) + f * np.sin(np.radians(v))
                h = self.tree.ray_cast((m + r * .30).tolist(), (-r).tolist())
            if h[0] is not None:
                out.append(h[0])
        P = np.array(out)
        # even spacing, corners a little rounded
        l = np.concatenate(([0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))))
        m = max(int(l[-1] / .001), 8)
        P = np.stack([np.interp(np.linspace(0, l[-1], m), l, P[:, i]) for i in range(3)], 1)
        k = min(5, m // 6)
        S = gaussian_filter(P, (k, 0), mode="nearest")
        S[0], S[-1] = P[0], P[-1]
        return S

    def lines(self):
        """(seams, piping): curves on the left side; the right side is the mirror."""
        z = {n: self.j(v)[2] for n, v in dict(neck="neck01____head", hip="upperleg01.L____head", chest="spine02____head", waist="spine04____head").items()}
        up, lo = z["neck"], z["hip"]
        Z = lambda f: lo + (up - lo) * f  # 0 hip joints, 1 base of the neck
        f, b = "front", "back"
        A = self.on
        seams = [
            A([(0, Z(1.02)), (0, Z(.8)), (0, Z(.5)), (0, Z(.12))], f), A([(0, Z(1.0)), (0, Z(.7)), (0, Z(.4)), (0, Z(.0))], b),
            A([(0, Z(.637)), (.050, Z(.60)), (.094, Z(.575)), (.125, Z(.533)), (.192, Z(.57))], f),            # under the chest
            A([(.094, Z(.575)), (.157, Z(.661)), (.185, Z(.72))], f),
            A([(.014, Z(.541)), (.052, Z(.608)), (.168, Z(.795))], f),
            A([(.062, Z(.95)), (.105, Z(.925)), (.142, Z(.89)), (.178, Z(.80)), (.186, Z(.72))], f),            # collar to armpit
            A([(.0, Z(.80)), (.05, Z(.845)), (.110, Z(.875))], f),
            A([(.091, Z(.57)), (.073, Z(.42)), (.060, Z(.27)), (.052, Z(.150))], f),                         # middle panel
            A([(0, Z(.08)), (.096, Z(.205)), (.150, Z(.27)), (.176, Z(.31))], f),                              # the point at the waist
            A([(.096, Z(.205)), (.092, Z(.08)), (.104, Z(-.10))], f),
            A([(.100, Z(.31)), (.165, Z(.40))], f), A([(.108, Z(.40)), (.160, Z(.475))], f),
            A([(.134, Z(.245)), (.105, Z(.13)), (.128, Z(.08)), (.168, Z(.135))], f),
            A([(.0, Z(.94)), (.08, Z(.90)), (.16, Z(.80))], b), A([(.10, Z(.86)), (.11, Z(.6)), (.09, Z(.4)), (.06, Z(.22)), (0, Z(.12))], b), A([(.15, Z(.72)), (.14, Z(.5)), (.13, Z(.3)), (.15, Z(.1))], b),
            A([(.10, 78), (.46, 62), (.62, 20), (.66, 0), (.62, -25), (.46, -62), (.10, -88)], "arm"),       # shoulder cap, with a point
            A([(.10, 66), (.42, 50), (.56, 16), (.60, 0), (.56, -20), (.42, -50), (.10, -74)], "arm"),
            A([(.38, 105), (.7, 95), (1.0, 100), (1.3, 105), (1.9, 100)], "arm"),
            A([(.62, 20), (.86, 40), (1.02, 70)], "arm"), A([(.62, -25), (.86, -60), (1.0, -100)], "arm"),
            A([(1.10, -60), (1.36, -10), (1.52, 20)], "arm"), A([(1.30, -72), (1.55, -30), (1.72, 12)], "arm"), A([(1.52, -80), (1.74, -40), (1.86, 5)], "arm"),
            A([(1.93, a) for a in range(-180, 181, 30)], "arm"), A([(1.985, a) for a in range(-180, 181, 30)], "arm"),
            A([(.16, 70), (.45, 78), (.80, 84), (1.02, 62)], "leg"), A([(.80, 84), (1.02, 112)], "leg"), A([(.10, 0), (.5, -4), (1.0, -10), (1.3, -14)], "leg"),
            A([(.86, 40), (1.0, 34), (1.14, 44), (1.22, 90), (1.14, 132), (1.0, 142), (.86, 136), (.80, 90), (.86, 40)], "leg"),
            A([(.2, 180), (.6, 180), (1.2, 180)], "leg"),
        ]
        pipe = [
            A([(.096, Z(.580)), (.154, Z(.657))], f),
            A([(.178, Z(.555)), (.116, Z(.466)), (.102, Z(.34)), (.090, Z(.215))], f),
            A([(.164, Z(.205)), (.128, Z(.145))], f),
            A([(.20, 22), (.34, 60), (.55, 64), (.78, 66)], "leg"),
            A([(1.00, -52), (1.10, -30), (1.26, 34), (1.5, 44), (1.88, 52)], "arm"),
            A([(.60, 24), (.665, 4)], "arm"),
            A([(1.215, 58), (1.30, 82)], "leg"),
        ]
        return seams, pipe

    def panels(self, P, n, w):
        """Soft masks at places P (folded to the left side): cap, flank, forearm, glove, knee, and how much each lies on a joint that creases."""
        A = P * [1, 1, 1]
        A[..., 1] = np.abs(A[..., 1])
        lo, up = self.j("upperleg01.L____head")[2], self.j("neck01____head")[2]
        z = (A[..., 2] - lo) / (up - lo)
        s, a = self.limb(A, "arm")
        r, g = self.limb(A, "leg")
        arm, leg = w[..., 0], w[..., 1]
        aa = np.abs(a)
        tip = np.interp(aa, [0, 20, 55, 75, 90], [.60, .56, .42, .10, -.2])
        cap = ss(.02, -.02, s - tip) * ss(.05, .25, arm + (s > -.25) * .3) * ss(88, 76, aa) * ss(-.30, -.22, s)
        fore = arm * ss(1.02, 1.06, s) * ss(1.95, 1.92, s) * ss(6, -6, a - np.interp(s, [1.0, 1.10, 1.26, 1.5, 1.88], [-52, -30, 34, 44, 52])) * ss(-128, -118, a)
        glove = arm * ss(1.925, 1.935, s)
        body = np.clip(1 - arm - leg, 0, 1)
        flank = body * ss(0, .008, A[..., 1] - np.interp(z, [-.1, .06, .15, .27, .40, .53, .62, .75], [.155, .150, .125, .110, .122, .118, .150, .19])) * ss(.76, .70, z)
        thigh = leg * ss(8, -8, g - np.interp(r, [0, .18, .33, .72, 1.0], [0, 24, 58, 60, 20])) * ss(-60, -48, g) * ss(1.02, .95, r)
        knee = leg * ss(.80, .86, r) * ss(1.22, 1.16, r) * ss(60, 48, np.abs(g - 90))
        return dict(cap=cap, fore=fore, glove=glove, flank=flank, thigh=thigh, knee=knee, s=s, a=a, r=r, g=g, z=z, arm=arm, leg=leg, body=body)

    def limbness(self):
        N = __import__("body").BONES
        arm = self.bw[:, [N.index(b + s) for s in "LR" for b in ("upper", "fore", "hand", "fingA", "fingB", "thumb")]].sum(1)
        leg = self.bw[:, [N.index(b + s) for s in "LR" for b in ("thigh", "shin", "foot")]].sum(1)
        return np.stack((arm, leg), 1)

    # ---- the mesh
    def mesh(self):
        """The suit with its own UV charts (front and back of trunk, arms, legs, hands), refined once and given its raised panels."""
        import bpy
        import body as Bd
        N = Bd.BONES
        F = self.F[self.keep]
        grp = np.zeros(len(N), int)
        for i, b in enumerate(N):
            grp[i] = 1 if b[:4] in ("uppe", "fore") else 2 if b[:4] in ("hand", "fing", "thum") else 3 if b[:4] in ("thig", "shin", "foot") else 0
        area = grp[self.dom]
        lab = np.array([np.bincount(area[f]).argmax() for f in F])
        fn = self.n0[F].mean(1)
        c = self.pos[F].mean(1)
        d, o, f_ = self.out["arm"]
        face = np.where(np.isin(lab, (2,)), (unit(fn) @ f_ * .3 + (fn[:, 1] * np.sign(c[:, 1]) * o[1] + fn[:, 2] * o[2])) > 0, fn[:, 0] > 0)
        lab = lab * 4 + face * 2 + (c[:, 1] > 0) * (lab > 0)
        used, inv = np.unique(F, return_inverse=True)
        inv = inv.reshape(F.shape)
        me = bpy.data.meshes.new("suit")
        me.from_pydata(self.pos[used].tolist(), [], inv.tolist())
        me.update()
        ed = {}
        for i, f in enumerate(inv.tolist()):
            for a, b in zip(f, f[1:] + f[:1]):
                ed.setdefault((min(a, b), max(a, b)), []).append(lab[i])
        for e in me.edges:
            q = ed[tuple(sorted(e.vertices))]
            e.use_seam = bool(len(q) < 2 or q[0] != q[1])
        ob = bpy.data.objects.new("suit", me)
        bpy.context.scene.collection.objects.link(ob)
        bpy.context.view_layer.objects.active = ob
        ob.select_set(True)
        me.uv_layers.new(name="u")
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.unwrap(method="ANGLE_BASED", margin=0)
        bpy.ops.object.mode_set(mode="OBJECT")
        U = np.empty(len(me.loops) * 2)
        me.uv_layers[0].data.foreach_get("uv", U)
        U = packed(U.reshape(-1, 2), inv, lab, self.pos[used], *SLOT["suit"][2:])
        uq, ui = np.unique(np.round(U * 65536).astype(int), axis=0, return_inverse=True)
        ui = ui.ravel()
        polys, at = [], 0
        for f in inv.tolist():
            polys.append((f, ui[at:at + 4].tolist()))
            at += 4
        bpy.data.objects.remove(ob)
        uv = uq / 65536
        self.used, self.coarse = used, (self.pos[used], polys, uv)
        P, G, uv2 = Bd.finer(self.pos[used], [(f, u) for f, u in polys], uv)
        self.fine = (P, G, uv2)
        return self.fine

    def curves(self):
        if not hasattr(self, "_c"):
            s, p = self.lines()
            both = lambda L: [m for c in L for m in (c, c * [1, -1, 1])]
            self._c = both(s), both(p)
        return self._c

    def relief(self, P, n, w, fine=True):
        """Height over the smooth suit in metres, and the masks. Small things (stitches, wrinkles) only when asked."""
        M = self.panels(P, n, w)
        seams, pipe = self.curves()
        a = np.concatenate(seams)
        run = np.concatenate([np.arange(len(c)) * .001 for c in seams])
        flat = P.reshape(-1, 3)
        d, i = cKDTree(a).query(flat, workers=4)
        d, along = d.reshape(P.shape[:-1]), run[i].reshape(P.shape[:-1])
        dp = cKDTree(np.concatenate(pipe)).query(flat, workers=4)[0].reshape(P.shape[:-1])
        h = .0026 * M["cap"] + .0009 * M["fore"] + .0008 * M["flank"] + .0008 * M["thigh"] + .0016 * M["knee"] + .0005 * M["glove"]
        h += -.0011 * np.exp(-(d / .0011) ** 2) + .0010 * np.exp(-((d - .0032) / .0015) ** 2)
        h -= .0008 * np.exp(-(dp / .0042) ** 2)
        if fine:
            st = np.exp(-((d - .0060) / .0008) ** 2) * (np.sin(along * 2 * np.pi / .0052) > -.25)
            h += .00012 * st
            M["stitch"] = st
            no = lambda s, k=0: Sk.fbm(P, s, k) - .5
            s, r = M["s"], M["r"]
            el, wr = np.exp(-((s - 1.0) / .16) ** 2), np.exp(-((s - 1.9) / .07) ** 2)
            inner = .35 + .65 * ss(20, 90, M["a"])
            wave = lambda u, f, k: np.maximum(0, np.sin(u * f + no(.05, k) * 9 + no(.018, k) * 4)) ** 1.6
            wr_ = M["arm"] * (el * inner * .0014 * wave(s, 46, 0) + wr * .0009 * wave(s, 90, 1) + .0004 * wave(s + M["a"] / 260, 34, 2) * ss(.6, .9, s) * ss(1.9, 1.5, s))
            wr_ += M["leg"] * (np.exp(-((r - 1.03) / .12) ** 2) * (.35 + .65 * ss(120, 170, np.abs(M["g"]))) * .0014 * wave(r, 52, 1) + np.exp(-((r - .12) / .10) ** 2) * ss(-20, 60, M["g"]) * .0009 * wave(r - M["g"] / 300, 40, 2))
            wr_ += M["body"] * (np.exp(-((M["z"] - .30) / .13) ** 2) * .0006 * wave(M["z"] + .5 * np.abs(P[..., 1]), 52, 0) + ss(.12, .17, np.abs(P[..., 1])) * np.exp(-((M["z"] - .74) / .10) ** 2) * .0011 * wave(M["z"] - 1.5 * np.abs(P[..., 1]), 44, 3))
            wr_ = gaussian_filter(wr_, 3.0)
            h += wr_ * (1 - .8 * M["cap"]) * ss(0, .004, d) + no(.030, 1) * .0006 + no(.010, 2) * .00020
        M["d"], M["dp"] = d, dp
        return h, M

    def surface(self, near):
        P, G, uv = self.fine if hasattr(self, "fine") else self.mesh()
        tri = np.array([(f[0], f[k], f[k + 1]) for f, _ in G for k in range(1, len(f) - 1)])
        n = Hn(P, tri)
        w = self.limbness()
        t = cKDTree(self.pos)
        d, i = t.query(P, k=4)
        g = 1 / (d + 1e-5)
        lw = (w[i] * (g / g.sum(1, keepdims=True))[..., None]).sum(1)
        h, _ = self.relief(P, n, lw, fine=False)
        self.P, self.N, self.G, self.uv, self.lw, self.tri = P, n, G, uv, lw, tri
        return P + n * h[:, None], G, uv

    def strip(self, c, width, lift, closed=False):
        """A rounded ribbon lying on the suit along a curve, tapered to a point at both ends."""
        m = max(int(len(c) * .001 / .007), 4)
        l = np.linspace(0, len(c) - 1, m).round().astype(int)
        C = c[l]
        _, i = self._vt.query(C)
        n = unit(gaussian_filter(self.N2[i], (1, 0)))
        T = unit(np.gradient(C, axis=0))
        S = np.cross(n, T)
        k = np.minimum(1, np.minimum(np.arange(m), np.arange(m)[::-1]) * .007 / .010 + .15)[:, None] * width / 2
        base = C + n * .0004
        P = np.stack((base - S * k - n * .0022, base - S * k * .72 + n * lift, base + n * lift * 1.25, base + S * k * .72 + n * lift, base + S * k - n * .0022), 1)
        q = [[a * 5 + b, a * 5 + 5 + b, a * 5 + 6 + b, a * 5 + 1 + b] for a in range(m - 1) for b in range(4)]
        return P.reshape(-1, 3), q

    def trim(self, D):
        """The piping and the emblem, lying on the finished surface D."""
        from mathutils.bvhtree import BVHTree
        self._vt, self.N2 = cKDTree(D), Hn(D, self.tri)
        tree = BVHTree.FromPolygons(D.tolist(), self.tri.tolist())

        def sit(c):
            out = []
            for v in c:
                a, *_ = tree.find_nearest(v.tolist())
                out.append(a)
            return np.array(out)
        P, F, at = [], [], 0
        for c in self.curves()[1]:
            p, q = self.strip(sit(c), .0046, .0010)
            P.append(p)
            F += [[v + at for v in f] for f in q]
            at += len(p)
        p, f = emblem(self, tree)
        P.append(p)
        F += [[v + at for v in g] for g in f]
        return np.concatenate(P), F

    # ---- the sheet
    def paint(self, scale=1.0):
        n = int(SLOT["suit"][2] * scale)
        hgt = int(SLOT["suit"][3] * scale)
        P, G, uv = self.fine
        t = Raster(uv, G, n, hgt)
        X, w = t.at(self.P).astype(np.float32), t.at(self.lw).astype(np.float32)
        nn = unit(t.at(self.N))
        h, M = self.relief(X, nn, w)
        gx, gy = np.gradient(X, axis=1), np.gradient(X, axis=0)
        nm = Sk.to_normal(h, gx, gy, t.mask)
        no = lambda s, k=0: Sk.fbm(X, s, k)
        gun = np.clip(M["cap"] + .55 * M["fore"] + .60 * M["flank"] + .5 * M["thigh"] + .8 * M["knee"] * .7 + .35 * M["glove"], 0, 1)[..., None]
        d_, o_, f_ = self.out["arm"]
        nl = nn * np.stack((np.ones_like(X[..., 1]), np.sign(X[..., 1]), np.ones_like(X[..., 1])), -1)
        back = M["glove"] * ss(1.99, 2.02, M["s"]) * ss(.35, .50, nl @ (o_ * .85 + [0, 0, .45]))
        gun = np.maximum(gun, back[..., None] * .9)
        M["back"] = back
        C = PLUM * (1 - gun) + (GUN * .62 + PLUM * .38) * gun
        C = C * (.80 + .22 * no(.05) + .34 * no(.009, 1) + .10 * no(.0035, 2))[..., None]
        wear = ss(.55, .75, no(.022, 3)) * .16
        C = C * (1 + wear[..., None])
        C = C + (DEEP * .55 - C) * (np.exp(-(M["d"] / .0014) ** 2) * .85)[..., None]
        C = C * (1 + .22 * np.exp(-((M["d"] - .0032) / .0014) ** 2) * (1 - M["cap"]))[..., None]
        C = C * (1 - .10 * M["stitch"])[..., None]
        shade = np.clip((gaussian_filter(h, 5 * scale) - h) * 1000, -1, 1)
        C = C * (1 - .28 * np.clip(shade, 0, 1))[..., None]
        k = ss(.0026, .0016, M["dp"])[..., None]
        C = C * (1 - k) + CYAN * .85 * k
        rough = .66 - .13 * gun[..., 0] - .05 * wear + .07 * (no(.012, 2) - .5) - .16 * M["cap"] * (.6 + .8 * no(.01, 0))
        rough = rough * (1 - k[..., 0]) + .34 * k[..., 0]
        return C, nm[..., :2] * .5 + .5, rough


def packed(U, F, lab, P, w, h, pad=7):
    """Charts at one scale on the surface, laid on their long side, in rows, as large as the tile allows."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    nf = len(F)
    e = {}
    for i, f in enumerate(F.tolist()):
        for a, b in zip(f, f[1:] + f[:1]):
            e.setdefault((min(a, b), max(a, b)), []).append(i)
    pr = np.array([q for q in e.values() if len(q) == 2 and lab[q[0]] == lab[q[1]]])
    nc, isl = connected_components(coo_matrix((np.ones(len(pr)), (pr[:, 0], pr[:, 1])), (nf, nf)), directed=False)
    U = U.reshape(nf, 4, 2).copy()
    X = P[F]
    area = lambda q: .5 * np.abs((q[:, 2, 0] - q[:, 0, 0]) * (q[:, 3, 1] - q[:, 1, 1]) - (q[:, 3, 0] - q[:, 1, 0]) * (q[:, 2, 1] - q[:, 0, 1]))
    A3 = .5 * np.linalg.norm(np.cross(X[:, 2] - X[:, 0], X[:, 3] - X[:, 1]), axis=1)
    box = []
    for c in range(nc):
        m = isl == c
        q = U[m]
        k = area(q).sum()
        r = area(q) / np.maximum(A3[m], 1e-12)
        if k < 1e-9 or np.percentile(r, 95) / max(np.percentile(r, 5), 1e-12) > 40:  # the solver gave up on this one: lay it flat
            v = X[m].reshape(-1, 3)
            _, _, V = np.linalg.svd(v - v.mean(0), full_matrices=False)
            q = ((v - v.mean(0)) @ V[:2].T).reshape(-1, 4, 2)
            k = area(q).sum()
            print("flat chart", m.sum())
        q = q * np.sqrt(A3[m].sum() / k)
        best = min(((lambda z: np.ptp(z[..., 1]) )(q @ np.array([[np.cos(t), np.sin(t)], [-np.sin(t), np.cos(t)]])), t) for t in np.linspace(0, np.pi, 60))[1]
        q = q @ np.array([[np.cos(best), np.sin(best)], [-np.sin(best), np.cos(best)]])
        U[m] = q - q.reshape(-1, 2).min(0)
        box.append((np.ptp(q[..., 1]), np.ptp(q[..., 0]), c))
    box.sort(reverse=True)

    def lay(k):
        """Rows of charts; small ones go into the free ends of earlier rows."""
        rows, at, y = [], {}, 0
        for bh, bw, c in box:
            bw, bh = bw * k + pad, bh * k + pad
            for r in rows:
                if r[0] + bw <= w and bh <= r[2]:
                    at[c] = (r[0], r[1])
                    r[0] += bw
                    break
            else:
                if y + bh > h or bw > w:
                    return None
                rows.append([bw, y, bh])
                at[c] = (0, y)
                y += bh
        return at
    lo, hi = 100, 4000
    for _ in range(30):
        k = (lo + hi) / 2
        lo, hi = (k, hi) if lay(k) else (lo, k)
    at = lay(lo)
    print("suit sheet: %d charts, %.1f texels per cm" % (nc, lo / 100))
    for c in range(nc):
        U[isl == c] = U[isl == c] * lo + np.array(at[c]) + pad / 2
    U = U / [w, h]
    return np.stack((U[..., 0], U[..., 1]), -1).reshape(-1, 2)


def Hn(p, t):
    n = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]])
    out = np.zeros_like(p)
    for k in range(3):
        np.add.at(out, t[:, k], n)
    return unit(out)


class Raster(Sk.Tile):
    """As skin.Tile, for a tile that is not square."""

    def __init__(self, uv, polys, w, h):
        T = np.array([(f[0], f[k], f[k + 1], u[0], u[k], u[k + 1]) for f, u in polys for k in range(1, len(f) - 1)])
        self.vi = T[:, :3]
        X = np.stack((uv[T[:, 3:]][..., 0] * w - .5, (1 - uv[T[:, 3:]][..., 1]) * h - .5), -1)
        who, bary = np.full((h, w), -1, np.int32), np.zeros((h, w, 3), np.float32)
        lo, hi = np.maximum(np.floor(X.min(1)).astype(int), 0), np.ceil(X.max(1)).astype(int) + 1
        for i, (a, b, c) in enumerate(X):
            x0, y0, x1, y1 = lo[i, 0], lo[i, 1], min(hi[i, 0], w), min(hi[i, 1], h)
            d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
            if abs(d) < 1e-9 or x1 <= x0 or y1 <= y0:
                continue
            gx, gy = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1))
            w1 = ((gx - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (gy - a[1])) / d
            w2 = ((b[0] - a[0]) * (gy - a[1]) - (gx - a[0]) * (b[1] - a[1])) / d
            w0 = 1 - w1 - w2
            ok = (w0 > -.03) & (w1 > -.03) & (w2 > -.03)
            who[y0:y1, x0:x1][ok] = i
            bary[y0:y1, x0:x1][ok] = np.stack((w0, w1, w2), -1)[ok]
        self.mask = ok = who >= 0
        yx = np.argwhere(ok)
        _, i = cKDTree(yx).query(np.argwhere(~ok), workers=4)
        who[~ok], bary[~ok] = who[tuple(yx[i].T)], bary[tuple(yx[i].T)]
        self.who, self.bary, self.n = who, bary, w


# ------------------------------------------------------------------ emblem: a flame rising through an open ring
def emblem_sdf(X, Y):
    """Inside > 0. Unit: half the emblem's height."""
    r, a = np.hypot(X, Y + .30), np.degrees(np.arctan2(X, -(Y + .30)))  # 0 at the bottom
    aa = np.abs(a)
    th = np.interp(aa, [0, 60, 118, 132], [.066, .058, .036, 0])
    ring = np.where(aa < 132, th - np.abs(r - .62), -1)
    inner = np.where(aa < 112, np.interp(aa, [0, 90, 112], [.028, .022, 0]) - np.abs(r - .47), -1)
    out = np.maximum(ring, inner)

    def taper(pts, wid, n=90):
        c = Sk.curve(pts, n)
        t = np.linspace(0, 1, n)
        w = np.interp(t, np.linspace(0, 1, len(wid)), wid)
        d, i = cKDTree(c).query(np.stack((X.ravel(), Y.ravel()), 1), workers=4)
        return (w[i] - d).reshape(X.shape)
    for s in (1, -1):  # small thorns on the ring
        for ang, ln in ((104, .30), (66, .15), (38, .11)):
            t = np.radians(ang)
            b, d = np.array([s * np.sin(t) * .62, -.30 - np.cos(t) * .62]), np.array([s * np.sin(t + .55), -np.cos(t + .55)])
            out = np.maximum(out, taper([b - d * .02, b + d * ln * .5, b + d * ln + [0, .03]], [.045, .03, .0]))
    out = np.maximum(out, taper([(0, -.74), (0, -.95), (0, -1.12)], [.075, .055, 0]))
    out = np.maximum(out, taper([(0, -.86), (-.02, -.5), (0, -.2)], [.03, .05, .08]))
    # the flame: tongues that lean and curl
    for pts, w in (([(-.02, -.62), (-.17, -.30), (-.13, .02), (.07, .28), (.06, .58), (-.03, .80), (.05, 1.02)], [.03, .12, .145, .12, .09, .05, 0]),
                   ([(.03, -.60), (.20, -.32), (.22, -.05), (.12, .16), (.20, .38), (.24, .58)], [.02, .12, .13, .09, .055, 0]),
                   ([(-.08, -.50), (-.29, -.22), (-.27, .06), (-.16, .22), (-.20, .42), (-.14, .60)], [.02, .09, .10, .07, .045, 0])):
        out = np.maximum(out, taper(pts, w))
    for pts, w in (([(.03, -.44), (-.02, -.16), (.05, .06), (.12, .30)], [.0, .042, .036, 0]), ([(-.17, -.26), (-.17, .0), (-.06, .20)], [0, .026, 0]), ([(.13, -.30), (.13, -.08), (.05, .10)], [0, .022, 0])):
        out = np.minimum(out, -taper(pts, w))  # cuts of dark between the tongues
    return out


def emblem(suit, tree):
    """Raised applique on the chest: about 11 cm high, 1 mm thick, sharp at any distance."""
    n = 150
    g = np.linspace(-1.2, 1.2, n)
    X, Y = np.meshgrid(g, g)
    D = emblem_sdf(X, Y)
    up, lo = suit.j("neck01____head")[2], suit.j("upperleg01.L____head")[2]
    size, zc = .066, lo + (up - lo) * .755
    pts, faces, seen = [], [], {}

    def corner(i, j):
        k = (i, j)
        if k not in seen:
            seen[k] = len(pts)
            pts.append((X[i, j], Y[i, j]))
        return seen[k]

    def edge(a, b):
        k = (a, b) if a < b else (b, a)
        if k not in seen:
            da, db = D[a], D[b]
            t = da / (da - db)
            seen[k] = len(pts)
            pts.append((X[a] + (X[b] - X[a]) * t, Y[a] + (Y[b] - Y[a]) * t))
        return seen[k]
    rim = []
    for i in range(n - 1):
        for j in range(n - 1):
            q = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]
            ins = [D[c] > 0 for c in q]
            if not any(ins):
                continue
            poly, cut = [], []
            for a in range(4):
                b = (a + 1) % 4
                if ins[a]:
                    poly.append(corner(*q[a]))
                if ins[a] != ins[b]:
                    e = edge(q[a], q[b])
                    poly.append(e)
                    cut.append(e)
            faces.append(poly)
            if len(cut) == 2:
                rim.append(cut if ins[0] or True else cut[::-1])
    Q = np.array(pts)
    dep = np.clip(np.interp(np.hypot(0, 0), [0], [0]) + 0, 0, 0)
    top, base = [], []
    from scipy.interpolate import RegularGridInterpolator
    f = RegularGridInterpolator((g, g), D, bounds_error=False, fill_value=-1)
    inside = np.clip(f(Q[:, ::-1]), 0, .05) / .05 + dep
    for (a, b), k in zip(Q, inside):
        h = tree.ray_cast((1.0, a * size, zc + b * size), (-1, 0, 0))
        p, nr = np.array(h[0]), np.array(h[1])
        nr = nr if nr[0] > 0 else -nr
        top.append(p + nr * (.0010 + .0007 * k))
        base.append(p - nr * .0012)
    m = len(top)
    P = np.array(top + base)
    c = P[:m]
    out = []
    for poly in faces:
        a, b, d = c[poly[0]], c[poly[1]], c[poly[-1]]
        out.append(poly if np.cross(b - a, d - a)[0] > 0 else poly[::-1])
    for a, b in rim:
        out.append([a, b, b + m, a + m])
    return P, out


# ------------------------------------------------------------------ boots
def boots(suit):
    """A smooth knee boot lofted round the hull of the leg and foot, on a flat 2.5 cm sole. Left one; the right is its mirror."""
    p = suit.q[:13380]
    N = __import__("body").BONES
    sel = np.isin(suit.dom, [N.index("shinL"), N.index("footL")])
    V = p[sel]
    an, kn = suit.j("foot.L____head"), suit.j("lowerleg01.L____head")
    foot = V[V[:, 2] < .10]
    fwd = np.array([1.0, 0, 0])
    toe_v = foot[foot[:, 0].argmax()]
    heel_v = foot[foot[:, 0].argmin()]
    d = toe_v[:2] - heel_v[:2]
    fwd = np.array([*unit(d), 0])
    lat = np.cross([0, 0, 1.0], fwd)
    piv = an + fwd * .062 + [0, 0, .022]
    rings = []
    K = 44
    ang = np.linspace(0, 2 * np.pi, K, endpoint=False)

    F = suit.F
    Fs = F[sel[F].any(1)]
    E = np.unique(np.sort(np.concatenate([Fs[:, [0, 1]], Fs[:, [1, 2]], Fs[:, [2, 3]], Fs[:, [3, 0]]]), 1), axis=0)

    def ring(o, n, u, back=None, grow=.0045):
        a, b = p[E[:, 0]], p[E[:, 1]]
        da, db = (a - o) @ n, (b - o) @ n
        c = (da * db) < 0
        t = (da / (da - db))[c][:, None]
        X = a[c] + (b[c] - a[c]) * t
        if back is not None:
            X = X[(X - back[0]) @ back[1] < .004]
        v = np.cross(n, u)
        Q = np.stack(((X - o) @ u, (X - o) @ v), 1)
        Q = Q[ConvexHull(Q).vertices]
        m = (Q.min(0) + Q.max(0)) / 2
        r = np.array([np.max([_ray(m, np.array([np.cos(x), np.sin(x)]), Q)]) for x in ang]) + grow
        r = gaussian_filter(r, 1.2, mode="wrap")
        return (o + u * m[0] + v * m[1], u, v, r)
    for z in np.linspace(BOOT_TOP, an[2] + .055, 14):
        t = (z - an[2]) / (kn[2] - an[2])
        o = an + (kn - an) * t
        rings.append(ring(o, np.array([0, 0, 1.0]), fwd, grow=.0060 + .0025 * ss(.33, .40, z)))
    for th in np.linspace(12, 84, 9):  # round the heel, turning about the front of the ankle
        a = np.radians(th)
        u = fwd * np.cos(a) + np.array([0, 0, 1.0]) * np.sin(a)
        n = np.cross(u, lat)
        n = n if n @ (np.array([0, 0, 1.0]) * np.cos(a) - fwd * np.sin(a)) > 0 else -n
        rings.append(ring(piv, n, u, back=(piv + u * .006, u)))
    x0 = piv @ fwd + .010
    x1 = toe_v @ fwd
    for x in np.linspace(x0, x1 - .010, 13):
        rings.append(ring(fwd * x + lat * (an @ lat), -fwd, np.array([0, 0, 1.0]), grow=.0050 + .004 * ss(x1 - .07, x1 - .02, x)))
    # one sense of rotation and one starting side for all rings
    P = np.array([o + u * (np.cos(ang) * r)[:, None] + v * (np.sin(ang) * r)[:, None] for o, u, v, r in rings])
    for i in range(1, len(P)):
        best = min(((np.linalg.norm(np.roll(Z, s, 0) - P[i - 1], axis=1).sum(), s, f) for f, Z in ((0, P[i]), (1, P[i][::-1])) for s in range(K)))
        P[i] = np.roll(P[i][::-1] if best[2] else P[i], best[1], 0)
    P[:, :, :] = gaussian_filter(P, (1.0, 0, 0), mode="nearest")
    P[..., 2] = np.maximum(P[..., 2], .0015)
    # close the toe
    tip = P[-1].mean(0)
    more = []
    for k, (s, f) in enumerate(((.90, .007), (.68, .0125), (.36, .0160), (.05, .0172))):
        more.append((P[-1] - tip) * [1, s, 1] * [1, 1, .35 + .65 * s] + tip * 1 + fwd * f - [0, 0, .006 * (1 - s)])
    P = np.concatenate((P, np.array(more)))
    P[..., 2] = np.maximum(P[..., 2], .0015)
    # a turned-over top edge
    c = P[0].mean(0)
    top = np.array([c + (P[0] - c) * s + [0, 0, z] for s, z in ((.955, -.030), (.965, .001), (.985, .0045))])
    # the front rises to a low point
    fr = ss(.3, 1, unit(P[0] - c) @ fwd)[:, None] * [0, 0, 1]
    P[:5] += fr[None] * np.array([.030, .022, .014, .006, .002])[:, None, None]
    top += fr[None] * .030
    P = np.concatenate((top, P))
    m = len(P)
    F = [[a * K + b, a * K + (b + 1) % K, a * K + K + (b + 1) % K, a * K + K + b] for a in range(m - 1) for b in range(K)]
    P = P.reshape(-1, 3)
    # UV: u round the leg from the back, v down the boot. The seam runs down the back.
    l = np.concatenate(([0], np.cumsum(np.linalg.norm(np.diff(P.reshape(m, K, 3), axis=0), axis=2).mean(1))))
    l /= l[-1]
    r0 = P.reshape(m, K, 3)[3]
    b0 = int(np.argmin(r0 @ fwd))
    fl = 1 if np.cross((r0[b0] - r0.mean(0)), r0[(b0 + 1) % K] - r0.mean(0))[2] > 0 else -1
    uu = ((np.arange(K) - b0) * fl % K) / K
    uv, G = [], []
    for a in range(m):
        for b in range(K + 1):
            uv.append((b / K, 1 - l[a]))
    order = lambda b: int(round(uu[b] * K))
    for a in range(m - 1):
        for b in range(K):
            i, j2 = order(b), order((b + 1) % K)
            if fl > 0:
                j2 = i + 1
            else:
                i = i if i else K
                j2 = i - 1
            G.append((F[a * K + b], [a * (K + 1) + i, a * (K + 1) + j2, (a + 1) * (K + 1) + j2, (a + 1) * (K + 1) + i]))
    # sole: the outline of the boot near the floor, a little wider
    low = P[P[:, 2] < .030][:, :2]
    hull = low[ConvexHull(low).vertices]
    cen = hull.mean(0)
    A = np.linspace(0, 2 * np.pi, 56, endpoint=False)
    R = np.array([_ray(cen, np.array([np.cos(x), np.sin(x)]), hull) for x in A])
    R = gaussian_filter(R, 1.0, mode="wrap")
    D = np.stack((np.cos(A), np.sin(A)), 1)
    x = (cen + D * R[:, None]) @ fwd[:2]
    arch = np.exp(-((x - (x.min() + .37 * np.ptp(x))) / .030) ** 2)
    side = np.abs(((cen + D * R[:, None]) - cen) @ lat[:2])
    R = R - arch * .010 * (side > .02)
    S = []
    for dr, z in ((-.006, .012), (.0022, .010), (.0030, .004), (.0030, -.012), (.0010, -.0165), (-.010, -.018)):
        lift = .012 * ss(x.max() - .055, x.max(), x) * (z < 0)
        S.append(np.concatenate((cen + D * (R + dr)[:, None], (z + lift)[:, None]), 1))
    S = np.concatenate((np.concatenate(S), [[*cen, -.018]]))
    k = 56
    SF = [[a * k + b, a * k + k + b, a * k + k + (b + 1) % k, a * k + (b + 1) % k] for a in range(5) for b in range(k)] + [[5 * k + b, 6 * k, 5 * k + (b + 1) % k] for b in range(k)]
    su = np.stack((((S @ fwd) - x.min()) / np.ptp(x), ((S @ lat) - (S @ lat).min()) / np.ptp(x)), 1)
    return P, G, np.array(uv), S, SF, np.clip(su, 0, 1)


def _ray(m, d, Q):
    """Distance from m to the outline of a convex polygon along d."""
    a, b = Q - m, np.roll(Q, -1, 0) - m
    e = b - a
    den = d[0] * e[:, 1] - d[1] * e[:, 0]
    with np.errstate(all="ignore"):
        t = (a[:, 0] * e[:, 1] - a[:, 1] * e[:, 0]) / den
        s = (a[:, 0] * d[1] - a[:, 1] * d[0]) / den
    ok = (np.abs(den) > 1e-12) & (t > 0) & (s >= -1e-6) & (s <= 1 + 1e-6)
    return t[ok].max() if ok.any() else np.linalg.norm(a, axis=1).max() * .5


# ------------------------------------------------------------------ collar
def collar(suit, neckskin):
    """A stiff standing band with a notch at the throat, 6 to 7.5 cm high, padded, with a turned edge."""
    nk, hd = suit.j("neck01____head"), suit.j("head____head")
    ax = unit(hd - nk)
    K, rows = 72, 9
    a = np.linspace(-np.pi, np.pi, K)  # 0 = back, +-pi = the throat
    V = np.concatenate((suit.pos[(np.abs(suit.pos[:, 2] - nk[2]) < .10) & (np.abs(suit.pos[:, 1]) < .13)], neckskin))

    def radius(o, x, grow):
        h = (V - o) @ ax
        s = V[(np.abs(h) < .008)]
        d = s - o
        d = d - np.outer(d @ ax, ax)
        r = np.linalg.norm(d, axis=1)
        t = np.arctan2(d[:, 1], -d[:, 0])
        k = np.array([np.max(r[np.abs(np.angle(np.exp(1j * (t - q)))) < .16], initial=0) for q in x])
        k[k == 0] = np.median(r)
        return np.minimum(gaussian_filter(k, 2.0, mode="wrap"), .115) + grow
    out, inn = [], []
    base = nk - ax * .006 + [.0, 0, 0]
    front = ss(1.5, 3.05, np.abs(a))
    height = .066 - .008 * front
    Rn = np.array([radius(base + ax * h, a, .0) for h in np.linspace(.0, .075, 6)])
    Rn = np.minimum.accumulate(gaussian_filter(Rn, (1, 2), mode=("nearest", "wrap")), axis=0)
    for i in range(rows):
        f = i / (rows - 1)
        b = a * (1 - (.012 + .105 * f ** 1.1))  # the two ends part toward the top: the notch
        h = -.020 + (height + .020) * f
        rr = np.array([np.interp(max(hh, 0) / .075 * 5, np.arange(6), [np.interp(bb, a, Rn[q]) for q in range(6)]) for bb, hh in zip(b, h)])
        r = np.maximum(rr, .056) + .0070 + .008 * (1 - f) ** 3 + .006 * f ** 2 + .004 * front * f
        drop = -.034 * front * (1 - .55 * f)
        d = np.stack((-np.cos(b), np.sin(b), 0 * b), 1)
        d = unit(d - np.outer(d @ ax, ax))
        c = base + np.outer(h + drop, ax)
        out.append(c + d * r[:, None])
        inn.append(c + d * (r - .0042)[:, None])
    pad = np.array(out)
    suit.ring = pad[2]
    P = np.concatenate((pad, [pad[-1] * .5 + inn[-1] * .5 + ax * .0022], np.array(inn)[::-1]))
    m = len(P)
    F = [([q * K + c, q * K + c + 1, q * K + K + c + 1, q * K + K + c],) * 2 for q in range(m - 1) for c in range(K - 1)]
    F += [([q * K + s_, (q + 1) * K + s_, (m - 2 - q) * K + s_, (m - 1 - q) * K + s_][:: 1 if s_ else -1],) * 2 for q in range(rows - 1) for s_ in (0, K - 1)]
    uv = np.stack(np.broadcast_arrays(np.linspace(0, 1, K)[None], 1 - np.minimum(np.arange(m) / (rows), 2 - np.arange(m) / rows)[:, None] * .98 - .01), -1)
    return P.reshape(-1, 3), F, uv.reshape(-1, 2)


# ------------------------------------------------------------------ cape
ROWS = np.array([.055, .20, .36, .52, .68, .84, .995])  # where the joints sit down the cape
COLS = np.array([.14, .5, .86])


def cape(suit, near, solid, frames=130):
    """A cloak cut as part of a ring, sewn round the collar, hung on him by Blender's cloth solver (arms down), then given its joints."""
    import bpy
    q, dom = suit.pos, suit.dom
    N = __import__("body").BONES
    pos = q.copy()
    for s, sg in (("L", 1), ("R", -1)):  # arms down for the fitting
        a, w = suit.j(f"upperarm01.{s}____head"), suit.j(f"wrist.{s}____head")
        v = w - a
        turn = np.arctan2(abs(v[1]), -v[2]) - .13
        k = suit.bw[:, [N.index(b + s) for b in ("upper", "fore", "hand", "fingA", "fingB", "thumb")]].sum(1)[:, None]
        d = pos - a
        c, n = np.cos(-sg * turn), np.sin(-sg * turn)
        r = np.stack((d[:, 0], d[:, 1] * c - d[:, 2] * n, d[:, 1] * n + d[:, 2] * c), 1)
        pos = pos * (1 - k) + (a + r) * k
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    me = bpy.data.meshes.new("body")
    me.from_pydata(pos.tolist(), [], suit.F[(pos[suit.F][:, :, 2].max(1) < suit.j("head____head")[2])].tolist())
    b = bpy.data.objects.new("body", me)
    sc.collection.objects.link(b)
    m = b.modifiers.new("c", "COLLISION")
    b.collision.thickness_outer, b.collision.thickness_inner = .006, .02
    b.collision.cloth_friction = 8
    nu, nv = 57, 45
    nk = suit.j("neck01____head")
    length = (nk[2] + .03) - .27  # to the middle of the calf
    u, v = np.linspace(-1, 1, nu), np.linspace(0, 1, nv)
    P = []
    ra = np.arctan2(suit.ring[:, 1], -(suit.ring[:, 0] - nk[0]))
    o_ = np.argsort(ra)
    for i, t in enumerate(v):
        a = u * np.radians(np.interp(t, [0, .05, .12, .2, 1], [140, 128, 106, 98, 96]))  # wide round the throat, then back over the shoulders
        top = np.stack([np.interp(a, ra[o_], suit.ring[o_, k_]) for k_ in range(3)], 1)
        d_ = np.stack((-np.cos(a), np.sin(a), 0 * a), 1)
        r = np.interp(t, [0, .13, .2, 1], [.004, .125, .150, .27])
        z = np.interp(t, [0, .13, .2, 1], [0, -.030, -.096, -.096 - length * .82])
        fold = np.sin(u * np.pi * 7.5) * .030 * ss(.12, .5, t)
        P.append(top + d_ * (r + fold)[:, None] * [1.0, 1.30, 0] + [0, 0, z] - np.outer(ss(1.5, 2.3, np.abs(a)) * .02 * min(t / .1, 1), [0, 0, 1]))
    P = np.array(P)
    from mathutils.bvhtree import BVHTree
    bt = BVHTree.FromPolygons(pos.tolist(), suit.F.tolist())
    for i in range(nv):
        for j in range(nu):  # start outside the body
            for _ in range(3):
                h = bt.find_nearest(P[i, j].tolist())
                d_ = P[i, j] - np.array(h[0])
                if d_ @ np.array(h[1]) < .012:
                    P[i, j] = np.array(h[0]) + np.array(h[1]) * .013
    F = [[i * nu + j, i * nu + j + 1, i * nu + nu + j + 1, i * nu + nu + j] for i in range(nv - 1) for j in range(nu - 1)]
    c = bpy.data.meshes.new("cape")
    c.from_pydata(P.reshape(-1, 3).tolist(), [], F)
    ob = bpy.data.objects.new("cape", c)
    sc.collection.objects.link(ob)
    # the pattern it was cut from: a flat piece whose hem is wider than what it hangs over, so it falls in folds
    ob.shape_key_add(name="Basis")
    pat = ob.shape_key_add(name="pattern")
    arc = np.linalg.norm(np.diff(P[1], axis=0), axis=1).sum()
    hem = 2.7
    phi = (hem - arc) / length
    r0 = arc / phi
    flat = np.stack([np.stack(((r0 + t * length) * np.sin(u * phi / 2), (r0 + t * length) * np.cos(u * phi / 2), 0 * u), 1) for t in v])
    pat.data.foreach_set("co", flat.reshape(-1))
    pat.value = 0
    g = ob.vertex_groups.new(name="pin")
    for i, w in ((0, 1.0), (1, .8), (2, .2)):
        g.add([i * nu + j for j in range(nu)], w, "REPLACE")
    m = ob.modifiers.new("cloth", "CLOTH")
    s = m.settings
    s.quality, s.mass, s.air_damping = 8, .35, 1.4
    s.tension_stiffness = s.compression_stiffness = 22
    s.shear_stiffness, s.bending_stiffness = 12, .9
    s.tension_damping = s.compression_damping = 12
    s.bending_damping = 1.0
    s.vertex_group_mass, s.pin_stiffness = "pin", 1.0
    s.rest_shape_key = pat
    m.collision_settings.distance_min, m.collision_settings.collision_quality = .006, 3
    m.collision_settings.use_self_collision, m.collision_settings.self_distance_min = True, .005
    m.point_cache.frame_start, m.point_cache.frame_end = 1, frames
    sc.frame_end = frames
    for f in range(1, frames + 1):
        sc.frame_set(f)
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    X = np.empty(len(e.vertices) * 3)
    e.vertices.foreach_get("co", X)
    X = X.reshape(nv, nu, 3)
    X = gaussian_filter(X, (.7, .7, 0), mode="nearest")
    print("cape hem", X[-1].min(0), X[-1].max(0), "top", X[0].min(0), X[0].max(0))
    s_ = (u + 1) / 2
    J = {}
    for c_, x in zip("LCR", COLS[::-1]):  # his left is +y
        for r, t in enumerate(ROWS):
            i, j = t * (nv - 1), x * (nu - 1)
            J[f"cape{c_}{r + 1}"] = gaussian_filter(X, (1.5, 3, 0), mode="nearest")[min(int(round(i)), nv - 1), int(round(j))]
    T, S = np.meshgrid(v, s_, indexing="ij")
    names = [f"cape{c_}{r + 1}" for c_ in "LCR" for r in range(6)]
    W_ = np.zeros((nv * nu, len(names) + 1))  # last: the chest
    seg = np.clip(np.searchsorted(ROWS, T.ravel(), side="right") - 1, -1, 5)
    mid = (ROWS[:-1] + ROWS[1:]) / 2
    # rows: full weight at the middle of a segment, shared toward the next
    row = np.interp(T.ravel(), np.concatenate(([ROWS[0] * .4], mid)), np.arange(-1, 6))
    lo = np.floor(row).astype(int)
    fr = row - lo
    fr = fr * fr * (3 - 2 * fr)
    colx = S.ravel()
    for ci, center in enumerate(COLS[::-1]):
        k = np.clip(1 - np.abs(colx - center) / .36, 0, 1)
        k = np.where((ci == 0) & (colx > center) | (ci == 2) & (colx < center), 1, k)
        k = k * k * (3 - 2 * k)
        for r_, sh in ((lo, 1 - fr), (lo + 1, fr)):
            r_ = np.minimum(r_, 5)
            top = r_ < 0
            idx = np.where(top, len(names), ci * 6 + np.maximum(r_, 0))
            np.add.at(W_, (np.arange(len(colx)), idx), k * sh)
    W_ /= W_.sum(1, keepdims=True)
    del seg, solid, near
    uv = np.stack((S.ravel(), 1 - T.ravel()), 1)
    return X.reshape(-1, 3), F, uv, W_, names, J


# ------------------------------------------------------------------ the whole sheet
def sheet(suit, seed=8):
    C, N = np.zeros((H, W, 4), np.float32), np.zeros((H, W, 3), np.float32)
    C[..., :3], C[..., 3], N[..., :2], N[..., 2] = PLUM, 1, .5, .66
    rng = np.random.default_rng(seed)

    def put(name, c, n=None, r=.6):
        x, y, a, b = SLOT[name]
        C[y:y + b, x:x + a, :3] = np.clip(c, 0, 1)
        if n is not None:
            N[y:y + b, x:x + a, :2] = n
        N[y:y + b, x:x + a, 2] = r
    put("suit", *suit.paint())
    nz = lambda w, h, s: (lambda a: (a - a.min()) / np.ptp(a))(gaussian_filter(rng.random((h, w)), s, mode="wrap"))

    def bump(h, k):
        return np.stack((np.clip(.5 - np.gradient(h, axis=1) * k, 0, 1), np.clip(.5 + np.gradient(h, axis=0) * k, 0, 1)), -1)
    # boots: smooth dark leather, a shin panel, seams, a cuff
    w, h = SLOT["boot"][2:]
    y, x = np.mgrid[:h, :w] / np.array([h, w])[:, None, None]
    f = np.abs(x - .5) * 2  # 0 front of the leg, 1 back
    shin = ss(.02, -.02, f - np.interp(y, [0, .08, .30, .55, .64], [.30, .42, .36, .30, .0]))
    ank = ss(.02, -.02, np.abs(y - .60) - .06 * (1 - .5 * f)) * ss(.2, .3, f)
    line = lambda d, w_=.007: np.exp(-(d / w_) ** 2)
    seam = np.maximum.reduce([line(f - np.interp(y, [0, .08, .30, .55, .64], [.30, .42, .36, .30, .0])) * (y < .64), line(np.abs(y - .60) - .06 * (1 - .5 * f)) * (f > .2), line(y - .055 - .02 * f), line(1 - f, .012), line(f - .55 - .2 * y, .008) * (y > .66)])
    pan = np.clip(shin + ank, 0, 1)[..., None]
    grain = nz(w, h, 1.0)
    cy = line(y - (.115 - .20 * f), .0032) * (f < .36) * 1.0  # the chevron at the top of the boot
    cy = np.maximum(cy, line(f - np.interp(y, [.15, .30, .52], [.27, .22, .17]), .012) * ss(.15, .17, y) * ss(.50, .47, y))
    cy = ss(.35, .6, cy)
    big = nz(w, h, 14)
    col = (DEEP * .55 + GUN * .45) * (1 - pan) + GUN * .92 * pan
    col = col * (.72 + .35 * big + .22 * grain)[..., None] * (1 - .7 * seam)[..., None]
    wr = np.exp(-((y - .56) / .06) ** 2) * np.maximum(0, np.sin(y * 150 + big * 16 + np.cos(x * 6.28) * 2)) * .7
    col = col * (1 - cy[..., None]) + CYAN * .85 * cy[..., None]
    put("boot", col, bump(gaussian_filter(cy * 1.0 - seam * 1.6 + pan[..., 0] * .9 + wr * 1.3 + grain * .22, .6), 1.0), .44 + .12 * big + .1 * seam - .12 * cy)
    w, h = SLOT["collar"][2:]
    y, x = np.mgrid[:h, :w] / np.array([h, w])[:, None, None]
    ed = np.maximum(line(y - .16, .018), line(y - .86, .018))
    cen = line(np.minimum(x, 1 - x) - .022, .004)
    g = nz(w, h, 1.2)
    put("collar", PLUM * .92 * (.84 + .24 * nz(w, h, 9) + .12 * g)[..., None] * (1 - .6 * np.maximum(ed, cen))[..., None], bump(gaussian_filter(-np.maximum(ed, cen) * 1.8 + g * .15, .7), 1.0), .62)
    w, h = SLOT["sole"][2:]
    y, x = np.mgrid[:h, :w] / 256
    tread = ((np.sin(x * 120) > .2) * 1.0)
    put("sole", GUND * (.55 + .3 * nz(w, h, 3))[..., None], bump(gaussian_filter(tread, 1.0) * .0, 1.0), .72)
    w, h = SLOT["trim"][2:]
    put("trim", CYAN * (.93 + .09 * nz(w, h, 2))[..., None], None, .32)
    w, h = SLOT["cape"][2:]
    y, x = np.mgrid[:h, :w] / np.array([h, w])[:, None, None]
    e = np.minimum.reduce([x * 2.0, (1 - x) * 2.0, (1 - y) * 1.3])
    hem = line(e - .022, .006)
    put("cape", np.ones(3) * ((.80 + .22 * nz(w, h, 12) + .18 * nz(w, h, 2)) * (1 - .45 * hem))[..., None] * .5, bump(gaussian_filter(-hem * 1.6 + nz(w, h, 2.2) * .5, .6), 1.0), .78)
    out = C.copy()
    out[..., :3] = Sk.SRGB(np.clip(C[..., :3], 0, 1))
    return out, N
