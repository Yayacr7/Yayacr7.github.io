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
SLOT = dict(suit=(0, 0, 2048, 1664), boot=(0, 1664, 640, 384), collar=(640, 1664, 640, 128), sole=(640, 1792, 256, 256), trim=(896, 1792, 128, 128), cape=(1280, 1664, 384, 384), lining=(1664, 1664, 384, 384))
HEX = lambda s: Sk.LIN(np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)]) / 255)
PLUM, DEEP, GUN, GUND, CYAN, CAPE, LINING = [HEX(s) for s in ("44294C", "2A1A30", "2A2931", "1A1C20", "86C4CC", "3D2747", "5E6166")]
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
    out[:, 1] += np.sign(y) * np.minimum(np.abs(y), sh[1]) / sh[1] * .026 * ss(wa[2], sh[2] - .05, z) * ss(sh[2] + .16, sh[2] + .03, z)
    w = np.exp(-((z - wa[2] - .02) / .085) ** 2) * core
    out[:, 1] -= y * .060 * w
    out[:, 0] -= (q[:, 0] - wa[0]) * .10 * w
    chest = np.exp(-((z - sh[2] + .10) / .07) ** 2) * core * ss(.02, .08, q[:, 0])
    out[:, 0] += .008 * chest
    return out


class Suit:
    detail = 1  # 2: the close-up model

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
        soft = np.where(hand, .10, .30) + .60 * np.clip(extra, 0, 1)
        for i in range(14):
            n = relax(p, .5)
            p = p + (n - p) * np.clip(soft, 0, .95)[:, None] * (1 if i % 2 else 1)
            if i % 2:  # give the volume back
                m = relax(p, -.47)
                p = p + (m - p) * np.where(hand, .10, .36)[:, None]
        t3 = np.concatenate((F[:, [0, 1, 2]], F[:, [0, 2, 3]]))
        self.axes()
        p = self.muscles(p, np.where(hand, 0, 1.0), Hn(p, t3))
        for _ in range(2):
            p = p + (relax(p, .5) - p) * np.where(hand, 0, .5)[:, None]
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

    def muscles(self, p, k, n):
        """A trained build that reads through the cloth: every shape is a soft-edged mound with one firm border, in metres."""
        lo, up = self.j("upperleg01.L____head")[2], self.j("neck01____head")[2]
        A = p * [1, 1, 1]
        A[:, 1] = np.abs(A[:, 1])
        y, z = A[:, 1], (A[:, 2] - lo) / (up - lo)
        N = __import__("body").BONES
        arm = self.bw[:, [N.index(b + s) for s in "LR" for b in ("upper", "fore")]].sum(1)
        leg = self.bw[:, [N.index(b + s) for s in "LR" for b in ("thigh", "shin")]].sum(1)
        tr = np.clip(1 - arm - leg, 0, 1)
        g = lambda v, c, w: np.exp(-((v - c) / w) ** 2)
        fr, bk = ss(.15, .55, n[:, 0]), ss(-.15, -.55, n[:, 0])
        h = np.zeros(len(p))
        edge = np.interp(y, [0, .03, .09, .15, .19], [.665, .625, .605, .650, .74])          # lower border of the chest
        pec = ss(edge - .012, edge + .055, z) * ss(1.0, .80, z) * ss(.002, .030, y) * ss(.215, .150, y)
        h += fr * (tr + arm * .4) * (.0150 * pec - .0050 * g(y, 0, .012) * ss(.58, .66, z) * ss(1.0, .86, z))
        h -= fr * tr * .0050 * g(z, edge - .035, .030) * ss(.19, .15, y)
        for c, w, a in ((.535, .042, .0050), (.435, .044, .0052), (.330, .050, .0046)):          # abdominals
            h += fr * tr * a * g(z, c, w) * g(y, .037, .027)
        h -= fr * tr * (.0040 * g(y, 0, .009) * ss(.18, .26, z) * ss(.62, .56, z) + .0045 * g(y, np.interp(z, [.1, .3, .6], [.060, .083, .098]), .013) * ss(.12, .25, z) * ss(.62, .52, z))
        for c in (.46, .53, .60):                                                                # the saw edge over the ribs
            h += tr * .0035 * g(z - (y - .13) * .9, c, .022) * g(y, .135, .022) * ss(-.3, .2, n[:, 0])
        h += tr * .0130 * g(z, .70, .13) * ss(.09, .15, y) * ss(.5, -.2, n[:, 0])                 # the wings of the back
        h += tr * .0090 * g(z, .94, .07) * g(y, .085, .05)                                       # neck to shoulder
        h += bk * tr * (.0070 * g(z, .78, .10) * g(y, .085, .045) + .0050 * g(z, .33, .16) * g(y, .038, .022) - .0065 * g(y, 0, .013) * ss(.1, .3, z))
        h -= tr * .0050 * g(z, .10, .05) * g(y, .115, .03) * fr                                   # the line over the hip
        s, a = self.limb(A, "arm")
        r, q = self.limb(A, "leg")
        ar = lambda v, c, w: np.exp(-(np.angle(np.exp(1j * np.radians(v - c))) / np.radians(w)) ** 2)
        h += np.clip(arm + .5 * g(y, .19, .03) * (z > .7), 0, 1) * (.0110 * ss(-.15, .08, s) * ss(.56, .34, s) * np.maximum(ar(a, 10, 75), .0))    # shoulder
        h += arm * (.0085 * g(s, .66, .20) * ar(a, 95, 48) + .0085 * g(s, .55, .22) * ar(a, -92, 48) - .0040 * g(s, .60, .06) * ar(a, 0, 30))
        h += arm * (.0070 * g(s, 1.20, .16) * ar(a, 30, 70) + .0050 * g(s, 1.25, .18) * ar(a, 170, 60) - .0030 * g(s, 1.72, .14))
        h += leg * (.0100 * g(r, .42, .26) * ar(q, 80, 45) + .0070 * g(r, .45, .25) * ar(q, 15, 40) + .0065 * g(r, .80, .09) * ar(q, 135, 26) + .0050 * g(r, .74, .10) * ar(q, 45, 26))
        h += leg * (.0075 * g(r, .45, .24) * ar(q, -95, 50) + .0085 * g(r, 1.27, .16) * ar(q, -95, 60) - .0030 * g(r, .55, .20) * ar(q, 110, 9) - .0035 * g(r, .90, .05) * ar(q, 90, 60))
        h += arm * .0032 * ss(1.95, 1.6, s)                                                       # fuller arms all round
        return p + n * (h * k * 1.55)[:, None]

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
        cap = ss(.010, -.010, s - tip) * ss(.05, .25, arm + (s > -.25) * .3) * ss(88, 76, aa) * ss(-.30, -.22, s)
        fore = arm * ss(1.02, 1.06, s) * ss(1.95, 1.92, s) * ss(3, -3, a - np.interp(s, [1.0, 1.10, 1.26, 1.5, 1.88], [-52, -30, 34, 44, 52])) * ss(-128, -118, a)
        glove = arm * ss(1.915, 1.930, s) * ss(2.10, 1.99, s) + arm * .25 * ss(1.99, 2.10, s)
        body = np.clip(1 - arm - leg, 0, 1)
        flank = body * ss(0, .005, A[..., 1] - np.interp(z, [-.1, .06, .15, .27, .40, .53, .62, .75], [.155, .150, .125, .110, .122, .118, .150, .19])) * ss(.76, .70, z)
        thigh = leg * ss(3, -3, g - np.interp(r, [0, .18, .33, .72, 1.0], [0, 24, 58, 60, 20])) * ss(-60, -48, g) * ss(1.02, .95, r)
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
        lab = lab * 4 + face * 2 + (c[:, 1] > 0)
        left = c[:, 1] > 0  # he is cut the same on both sides, so both sides share one half of the cloth sheet: twice the detail
        _, twin = cKDTree(self.q[F].mean(1)).query(self.q[F[left]].mean(1) * [1, -1, 1])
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
        U = U.reshape(-1, 4, 2)
        half = packed(U[left].reshape(-1, 2), inv[left], lab[left], self.pos[used], *SLOT["suit"][2:]).reshape(-1, 4, 2)
        U = np.zeros_like(U)
        U[left] = half
        c4 = self.q[F]
        _, co_ = zip(*[cKDTree(c4[t] * [1, -1, 1]).query(c4[i]) for i, t in zip(np.flatnonzero(left), twin)]) if False else (0, 0)
        for i, t, u in zip(np.flatnonzero(left), twin, half):
            dd = np.linalg.norm(c4[t][:, None] * [1, -1, 1] - c4[i][None], axis=2)
            U[t] = u[dd.argmin(1)]
        assert (np.abs(U).sum((1, 2)) > 0).all(), "a face has no twin"
        U = U.reshape(-1, 2)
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
        if self.detail > 1:
            P, G, uv2 = Bd.finer(P, G, uv2)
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
        h = .0021 * M["cap"] + .0024 * M["fore"] + .0020 * M["flank"] + .0018 * M["thigh"] + .0022 * M["knee"] + .0024 * M["glove"]
        # a seam is a welt: a narrow raised band with a dark cut on each side
        ends = np.concatenate([np.minimum(np.arange(len(c)), np.arange(len(c))[::-1]) * .001 for c in seams])[i].reshape(d.shape)
        M["seam"] = f_ = ss(.0, .016, ends)
        h += f_ * (.0011 * ss(.0040, .0026, d) - .0014 * np.exp(-((d - .0044) / .0009) ** 2) - .0008 * np.exp(-(d / .0006) ** 2))
        # the piping lies in a channel with a lip
        h += -.0016 * ss(.0044, .0030, dp) + .0012 * np.exp(-((dp - .0062) / .0016) ** 2)
        if fine:
            st = np.exp(-((d - .0070) / .0007) ** 2) * (np.sin(along * 2 * np.pi / .0046) > -.2) * M["seam"]
            h += .00030 * st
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
            h += wr_ * 1.7 * (1 - .8 * M["cap"]) * ss(0, .004, d) + no(.030, 1) * .0005 + no(.010, 2) * .00034 + no(.0035, 3) * .00030 * (1 - .6 * M["cap"])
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
            p, q = self.strip(sit(c), .0052, .0012)
            P.append(p)
            F += [[v + at for v in f] for f in q]
            at += len(p)
        p, f, tone = emblem(self, tree)
        uv = np.concatenate((np.tile([[.5, .62]], (at, 1)), np.stack((np.full(len(p), .5), tone), 1)))
        P.append(p)
        F += [[v + at for v in g] for g in f]
        return np.concatenate(P), F, uv

    # ---- the sheet
    def paint(self, scale=1.0):
        n = int(SLOT["suit"][2] * scale)
        hgt = int(SLOT["suit"][3] * scale)
        P, G, uv = self.fine
        t = Raster(uv, [g for g in G if self.P[g[0]][:, 1].mean() > 0], n, hgt)
        X, w = t.at(self.P).astype(np.float32), t.at(self.lw).astype(np.float32)
        nn = unit(t.at(self.N))
        h, M = self.relief(X, nn, w)
        gx, gy = np.gradient(X, axis=1), np.gradient(X, axis=0)
        nm = Sk.to_normal(h, gx, gy, t.mask)
        no = lambda s, k=0: Sk.fbm(X, s, k)
        gun = np.clip(.62 * M["cap"] + .85 * M["fore"] + .85 * M["flank"] + .62 * M["thigh"] + .8 * M["knee"] + .55 * M["glove"], 0, 1)[..., None]
        d_, o_, f_ = self.out["arm"]
        nl = nn * np.stack((np.ones_like(X[..., 1]), np.sign(X[..., 1]), np.ones_like(X[..., 1])), -1)
        back = M["glove"] * ss(1.99, 2.02, M["s"]) * ss(.35, .50, nl @ (o_ * .85 + [0, 0, .45]))
        gun = np.maximum(gun, back[..., None] * .9)
        M["back"] = back
        C = PLUM * (1 - gun) + (GUN * .62 + PLUM * .38) * gun
        C = C * (.38 + .34 * no(.05) + .50 * no(.012, 1) + .46 * no(.0036, 2))[..., None]
        wear = ss(.52, .72, no(.022, 3)) * .22
        C = C * (1 + wear[..., None])
        cut = np.clip(np.exp(-((M["d"] - .0044) / .0010) ** 2) * .95 + .45 * np.exp(-(M["d"] / .0007) ** 2), 0, 1) * M["seam"]
        C = C + (DEEP * .32 - C) * cut[..., None]
        C = C * (1 + .30 * np.exp(-((M["d"] - .0024) / .0011) ** 2) * M["seam"])[..., None]
        lip = np.exp(-((M["dp"] - .0042) / .0011) ** 2)
        C = C + (DEEP * .30 - C) * lip[..., None] * .85
        C = C * (1 + .45 * M["stitch"])[..., None]
        shade = np.clip((gaussian_filter(h, 5 * scale) - h) * 1000, -1, 1)
        C = C * (1 - .28 * np.clip(shade, 0, 1))[..., None]
        k = ss(.0030, .0020, M["dp"])[..., None]
        C = C * (1 - k) + CYAN * .85 * k
        rough = .64 - .14 * gun[..., 0] - .07 * wear + .14 * (no(.012, 2) - .5) - .20 * M["cap"] * (.6 + .8 * no(.01, 0)) - .06 * np.exp(-((M["d"] - .0024) / .0012) ** 2)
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
    """Inside > 0. Unit: half the emblem's height. Drawn after the approved picture (its emblem is 970 dots tall)."""
    r, a = np.hypot(X, Y + .19), np.degrees(np.arctan2(X, -(Y + .19)))  # 0 at the bottom
    aa = np.abs(a)
    chip = .012 * np.sign(np.sin(a * .42)) * (aa > 22) + .008 * np.sin(a * 1.1)     # hammered, not machined
    out = np.where(aa < 146, np.interp(aa, [0, 70, 108, 146], [.062, .056, .042, 0]) + chip * (aa < 95) - np.abs(r - .60), -1)

    def taper(pts, wid, n=90):
        c = Sk.curve([((x - 400) / 485, (485 - y) / 485) for x, y in pts], n)
        t = np.linspace(0, 1, n)
        w = np.interp(t, np.linspace(0, 1, len(wid)), np.array(wid) / 485)
        d, i = cKDTree(c).query(np.stack((X.ravel(), Y.ravel()), 1), workers=4)
        return (w[i] - d).reshape(X.shape)
    for pts, w in (([(404, 735), (372, 610), (325, 470), (278, 335), (328, 245), (372, 160), (344, 72)], [14, 46, 44, 26, 24, 20, 0]),   # the left tongue
                   ([(408, 740), (432, 620), (396, 480), (412, 350), (492, 250), (538, 165), (484, 85), (450, 0)], [14, 46, 50, 38, 40, 28, 15, 0]),  # the tall one
                   ([(405, 700), (400, 560), (368, 420)], [30, 58, 26]),
                   ([(520, 280), (550, 225), (556, 165)], [10, 14, 0]), ([(396, 390), (432, 310), (446, 232)], [22, 14, 0]),
                   ([(504, 535), (492, 465), (528, 395), (570, 318)], [4, 27, 17, 0]), ([(312, 540), (304, 510), (314, 482)], [2, 11, 0]),    # sparks
                   ([(408, 742), (330, 672), (268, 612), (238, 548)], [24, 25, 13, 0]), ([(405, 748), (482, 668), (528, 606), (552, 544)], [24, 25, 14, 0]),  # the cup
                   ([(396, 735), (394, 840), (390, 910), (386, 975)], [13, 20, 17, 0]),
                   ([(118, 574), (75, 552), (32, 528)], [13, 9, 0]), ([(690, 566), (745, 538), (806, 500)], [13, 9, 0]), ([(690, 598), (716, 602), (738, 610)], [10, 7, 0])):
        out = np.maximum(out, taper(pts, w))
    for pts, w in (([(300, 400), (296, 320), (340, 250)], [0, 6, 0]), ([(462, 345), (480, 290), (478, 262)], [0, 8, 0]), ([(418, 690), (396, 590), (408, 500)], [0, 7, 0]), ([(440, 690), (452, 640), (440, 580)], [0, 6, 0])):
        out = np.minimum(out, -taper(pts, w))  # cuts of dark between the tongues
    return out


def emblem(suit, tree):
    """Raised applique on the chest: about 11 cm high, 1 mm thick, sharp at any distance."""
    n = 150
    g = np.linspace(-1.2, 1.2, n)
    X, Y = np.meshgrid(g, g)
    D = emblem_sdf(X, Y)
    up, lo = suit.j("neck01____head")[2], suit.j("upperleg01.L____head")[2]
    size, zc = .069, lo + (up - lo) * .755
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
    inside = np.sqrt(np.clip(f(Q[:, ::-1]), 0, .075) / .075) + dep
    ripple = .5 + .5 * np.sin(Q[:, 0] * 17 + 2.2 * np.sin(Q[:, 1] * 6.5)) * np.clip(inside * 1.6 - .5, 0, 1)
    for (a, b), k, w_ in zip(Q, inside, ripple):
        h = tree.ray_cast((1.0, a * size, zc + b * size), (-1, 0, 0))
        p, nr = np.array(h[0]), np.array(h[1])
        nr = nr if nr[0] > 0 else -nr
        top.append(p + nr * (.0012 + .0030 * k + .0016 * (w_ - .5) * k))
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
    tone = np.clip(.10 + .62 * inside + .5 * (ripple - .5) * inside, .04, .96)
    return P, out, np.concatenate((tone, np.full(m, .04)))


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
        b = a * (1 - (.010 + .060 * f ** 1.1))  # the two ends part toward the top: the notch
        h = -.020 + (height + .020) * f
        rr = np.array([np.interp(max(hh, 0) / .075 * 5, np.arange(6), [np.interp(bb, a, Rn[q]) for q in range(6)]) for bb, hh in zip(b, h)])
        r = np.maximum(rr, .056) + .0048 + .008 * (1 - f) ** 3 + .002 * f ** 2 + .004 * front * f
        drop = -.034 * front * (1 - .55 * f)
        d = np.stack((-np.cos(b), np.sin(b), 0 * b), 1)
        d = unit(d - np.outer(d @ ax, ax))
        c = base + np.outer(h + drop, ax)
        out.append(c + d * r[:, None])
        inn.append(c + d * (r - .0068)[:, None])
    pad = np.array(out)
    suit.ring = pad[2]
    P = np.concatenate((pad, [pad[-1] * .5 + inn[-1] * .5 + ax * .0034], np.array(inn)[::-1]))
    m = len(P)
    F = [([q * K + c, q * K + c + 1, q * K + K + c + 1, q * K + K + c],) * 2 for q in range(m - 1) for c in range(K - 1)]
    F += [([q * K + s_, (q + 1) * K + s_, (m - 2 - q) * K + s_, (m - 1 - q) * K + s_][:: 1 if s_ else -1],) * 2 for q in range(rows - 1) for s_ in (0, K - 1)]
    uv = np.stack(np.broadcast_arrays(np.linspace(0, 1, K)[None], 1 - np.minimum(np.arange(m) / (rows), 2 - np.arange(m) / rows)[:, None] * .98 - .01), -1)
    return P.reshape(-1, 3), F, uv.reshape(-1, 2)


# ------------------------------------------------------------------ cape
ROWS = np.array([.055, .20, .36, .52, .68, .84, .995])  # where the joints sit down the cape
COLS = np.array([.14, .5, .86])


def cape(suit, near, solid, frames=150):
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
        a = u * np.radians(np.where(u > 0, np.interp(t, [0, .05, .12, .2, 1], [126, 104, 82, 68, 64]), np.interp(t, [0, .05, .12, .2, 1], [140, 139, 134, 126, 113])))  # wide round the throat, then back over the shoulders
        top = np.stack([np.interp(a, ra[o_], suit.ring[o_, k_]) for k_ in range(3)], 1)
        d_ = np.stack((-np.cos(a), np.sin(a), 0 * a), 1)
        r = np.interp(t, [0, .13, .2, 1], [.004, .112, .140, .27])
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
    hem = 3.3
    arc *= 1.34  # more cloth than collar: it gathers
    phi = (hem - arc) / length
    r0 = arc / phi
    flat = np.stack([np.stack(((r0 + t * length) * np.sin(u * phi / 2), (r0 + t * length) * np.cos(u * phi / 2), 0 * u), 1) for t in v])
    pat.data.foreach_set("co", flat.reshape(-1))
    pat.value = 0
    g = ob.vertex_groups.new(name="pin")
    for i, w in ((0, 1.0),):
        g.add([i * nu + j for j in range(nu)], w, "REPLACE")
    m = ob.modifiers.new("cloth", "CLOTH")
    s = m.settings
    s.quality, s.mass, s.air_damping = 10, .40, 1.4
    s.tension_stiffness = s.compression_stiffness = 22
    s.shear_stiffness, s.bending_stiffness = 7, .12
    s.tension_damping = s.compression_damping = 12
    s.bending_damping = 1.0
    s.vertex_group_mass, s.pin_stiffness = "pin", 1.0
    s.rest_shape_key = pat
    m.collision_settings.distance_min, m.collision_settings.collision_quality = .010, 4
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
    for i in range(1, nv):  # nothing of the suit may show through the cloth
        for j in range(nu):
            h = bt.find_nearest(X[i, j].tolist())
            gap = (X[i, j] - np.array(h[0])) @ np.array(h[1])
            if gap < .011 and np.linalg.norm(X[i, j] - np.array(h[0])) < .05:
                X[i, j] += np.array(h[1]) * (.011 - gap)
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
    # two layers of cloth with a rolled hem between them: plum outside, gunmetal inside
    X = X.reshape(-1, 3)
    quad = np.array(F)
    n = Hn(X, np.concatenate((quad[:, [0, 1, 2]], quad[:, [0, 2, 3]])))
    away = X - np.array([nk[0], 0, 0]) * [1, 1, 0]
    away[:, 2] = 0
    n = n * np.sign((n * away).sum())
    flip = np.cross(X[quad[:, 1]] - X[quad[:, 0]], X[quad[:, 2]] - X[quad[:, 0]])
    if (flip * n[quad[:, 0]]).sum() < 0:
        quad = quad[:, ::-1]
    m, half = len(X), .0019
    edge = [*range(nu), *[i * nu + nu - 1 for i in range(1, nv)], *[(nv - 1) * nu + j for j in range(nu - 2, -1, -1)], *[i * nu for i in range(nv - 2, 0, -1)]]
    swell = np.ones(m)
    swell[[(nv - 1) * nu + j for j in range(nu)]] = 1.7
    swell[[i * nu + j for i in range(nv) for j in (0, nu - 1)]] = 1.7
    P2 = np.concatenate((X + n * (half * swell)[:, None], X - n * (half * swell)[:, None]))
    rim = [[a, a + m, b + m, b] for a, b in zip(edge, edge[1:] + edge[:1])]
    a, b, c, _ = P2[rim[0]]
    if np.cross(b - a, c - a) @ (P2[rim[0]].mean(0) - X.mean(0)) < 0:
        rim = [r[::-1] for r in rim]
    F = quad.tolist() + (quad[:, ::-1] + m).tolist() + rim
    sheets = np.concatenate((slot(uv, "cape"), slot(uv, "lining")))
    return P2, F, sheets, np.concatenate((W_, W_)), names, J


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
    half = lambda a: a.reshape(a.shape[0] // 2, 2, a.shape[1] // 2, 2, *a.shape[2:]).mean((1, 3))
    put("suit", *[half(a) for a in suit.paint(2.0)])  # painted at 4K, kept at 2K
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
    g_ = 1 - (np.mgrid[:h, :w][0] + .5) / h  # bottom: the dark foot of a bevel; top: the lit crest
    put("trim", (HEX("1F4A52") * (1 - ss(.05, .55, g_))[..., None] + CYAN * ss(.05, .55, g_)[..., None] + (HEX("B4E4E6") - CYAN) * (ss(.65, 1, g_) * .6)[..., None]), None, .30)
    w, h = SLOT["cape"][2:]
    y, x = np.mgrid[:h, :w] / np.array([h, w])[:, None, None]
    e = np.minimum.reduce([x * 2.0, (1 - x) * 2.0, (1 - y) * 1.3])
    hem = line(e - .022, .006)
    st = line(e - .034, .003) * (np.sin((x + y) * 520) > -.2) + line(e - .012, .003) * (np.sin((x + y) * 520) > -.2)
    twill = nz(w, h, 1.1) * .5 + .25 * np.sin((x * 2 + y) * w * 1.05)
    wool = (.62 + .40 * nz(w, h, 14) + .22 * nz(w, h, 5) + .12 * nz(w, h, 1.2))[..., None]
    b = bump(gaussian_filter(-hem * 1.5 + st * .45 + twill * .10 + nz(w, h, 2.2) * .7, .5), 1.0)
    for name, tone in (("cape", CAPE), ("lining", LINING * .62)):
        put(name, tone * wool * (1 - .50 * hem + .25 * st)[..., None], b, .80)
    out = C.copy()
    out[..., :3] = Sk.SRGB(np.clip(C[..., :3], 0, 1))
    return out, N
