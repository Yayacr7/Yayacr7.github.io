"""Bodies and clothes: MakeHuman's CC0 body at each person's build, the scanned-topology head joined to it at the neck, and real garments
(seams, pockets, plackets, folds) fitted to that body. Everything comes back as the same Parts build.py makes, with four bones a vertex."""
import json
import os

import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree

import base as B
import skin as Sk

SRC = B.SRC
K = dict(np.load(os.path.join(SRC, "clothes.npz")))
INFO = json.loads(str(K["info"]))
BONES = (["hips", "spine", "chest", "neck", "head"] + [b + s for s in "LR" for b in ("upper", "fore", "hand", "thigh", "shin", "foot")] + ["eyeL", "eyeR"] + [b + s for s in "LR" for b in ("fingA", "fingB", "thumb")])
W, H = 2048, 1024                                                   # the clothes sheet
SLOT = dict(suit=(0, 0, 1024, 1024), body=(1024, 0, 1024, 768), shoes=(1024, 768, 512, 256), apron=(1536, 768, 512, 256))


def slot(uv, name):
    x, y, w, h = SLOT[name]
    return np.stack(((x + uv[:, 0] * w) / W, 1 - (y + (1 - uv[:, 1]) * h) / H), 1)


def bone_map():
    out = np.zeros((len(B.META["bones"]), len(BONES)))
    for i, b in enumerate(B.META["bones"]):
        n = b["name"]
        s = n[-1] if n[-2:-1] == "." else ""
        put = lambda k, w=1.0: out.__setitem__((i, BONES.index(k)), w)
        if n in ("neck01", "neck02"):
            put("neck")
        elif n == "neck03":
            put("neck", .5), put("head", .5)
        elif n in ("root", "spine05") or n.startswith("pelvis"):
            put("hips")
        elif n in ("spine04", "spine03"):
            put("spine")
        elif n in ("spine02", "spine01") or n.startswith(("clavicle", "breast")):
            put("chest")
        elif n.startswith("shoulder01"):
            put("chest", .55), put("upper" + s, .45)
        elif n.startswith("upperarm"):
            put("upper" + s)
        elif n.startswith("lowerarm"):
            put("fore" + s)
        elif n.startswith(("wrist", "metacarpal")):
            put("hand" + s)
        elif n.startswith("finger1"):
            put("thumb" + s)
        elif n.startswith("finger"):
            put(("fingA" if n[8] == "1" else "fingB") + s)
        elif n.startswith("upperleg"):
            put("thigh" + s)
        elif n.startswith("lowerleg"):
            put("shin" + s)
        elif n.startswith(("foot", "toe")):
            put("foot" + s)
        else:
            put("head")
    return out


_w = None


def body_weights():
    global _w
    if _w is None:
        off, M = B.M["wOff"].astype(int), bone_map()
        val = B.M["wVal"].astype(float)
        row = np.repeat(np.arange(len(off) - 1), np.diff(off))
        _w = np.zeros((len(off) - 1, len(BONES)))
        np.add.at(_w, row, M[B.M["wBone"].astype(int)] * val[:, None])
        _w /= np.maximum(_w.sum(1, keepdims=True), 1e-9)
    return _w


def four(w):
    top = np.argsort(-w, 1)[:, :4]
    v = np.take_along_axis(w, top, 1)
    v = np.round(v / v.sum(1, keepdims=True) * 255).astype(int)
    v[:, 0] += 255 - v.sum(1)
    return top.astype(np.uint8), v.astype(np.uint8)


def polys(sizes, verts, uvs):
    at, out = 0, []
    for n in sizes:
        v, u = verts[at:at + n].tolist(), uvs[at:at + n].tolist()
        if len(v) == 4 and v[3] in v[:3]:
            v, u = v[:3], u[:3]
        out.append((v, u))
        at += n
    return out


def split(F, uv):
    """One vertex for each (point, uv) pair."""
    used, first, faces = {}, [], []
    for v, u in F:
        r = []
        for a, b in zip(v, u):
            j = used.setdefault((a, b), len(used))
            if j == len(first):
                first.append((a, b))
            r.append(j)
        faces.append(r)
    first = np.array(first)
    return first[:, 0], uv[first[:, 1]], faces


def fitted(p):
    """The body in metres, standing on z = 0, with its joints."""
    q = B.MH + B.macro(p["sex"], p["age"], p["race"], p["muscle"], p["weight"], p.get("tall", .5))
    for t, k in p.get("shape", {}).items():
        B.target(t, k, q)
    vis = q[:13380]
    k = p.get("body_h", p["h"]) / (vis[:, 2].max() - vis[:, 2].min())
    q = q * k
    if p.get("hero"):
        import hero
        q = hero.shape(q)
    hip = (B.joint("upperleg01.L____head", q) + B.joint("upperleg01.R____head", q)) / 2
    return q - [hip[0], 0, q[:13380, 2].min()], k


def garment(name, q, k, puff=0.0):
    """A piece of clothing on this body: each of its points hangs from a triangle of the skin."""
    g = lambda f: K[f"{name}|{f}"]
    r, w, o = g("refs").reshape(-1, 3).astype(int), g("weights").reshape(-1, 3).astype(float), g("offsets").reshape(-1, 3).astype(float)
    # scale: along MakeHuman's x, y, z; ours is (z, x, y)
    sc = np.array([abs(q[int(i)][a] - q[int(j)][a]) / float(d) for a, (i, j, d) in zip((1, 2, 0), INFO[name])])  # x, y, z of MakeHuman
    o = np.stack((o[:, 2] * sc[2], o[:, 0] * sc[0], o[:, 1] * sc[1]), 1)
    p = (q[r] * w[..., None]).sum(1) + o
    n = len(g("faceVerts"))
    sizes = g("faceSizes").astype(int) if f"{name}|faceSizes" in K else np.full(n // 4, 4)
    return p, polys(sizes, g("faceVerts").astype(int), g("faceUVs").astype(int)), g("uvs").reshape(-1, 2).astype(float), (g("deleteVerts").astype(int) if f"{name}|deleteVerts" in K else np.zeros(0, int))


def tailored(name, p, q, k):
    """The garment on this body, but cut like cloth: the change from the average body is spread over a few centimetres, so no single bump
    or fold of skin pulls the fabric with it."""
    g, F, uv, gone = garment(name, q, k)
    a = B.MH + B.macro(p["sex"], 25)
    a = a * k
    g0 = garment(name, a, k)[0]
    t = cKDTree(g0)
    d, i = t.query(g0, k=48)
    w = np.exp(-(d / .030) ** 2)
    w /= w.sum(1, keepdims=True)
    # the change is a stretch as well as a move, so it is fitted locally: average place + average difference
    diff = g - g0
    for _ in range(3):
        diff = (diff[i] * w[..., None]).sum(1)
    return g0 + diff, F, uv, gone


def finer(p, F, uv, crease=0.0):
    """One round of Catmull-Clark, so cloth edges read as cloth and not as polygons."""
    import bpy
    me = bpy.data.meshes.new("g")
    me.from_pydata(p.tolist(), [], [v for v, _ in F])
    l = me.uv_layers.new()
    l.data.foreach_set("uv", uv[np.concatenate([u for _, u in F])].ravel())
    ob = bpy.data.objects.new("g", me)
    bpy.context.scene.collection.objects.link(ob)
    m = ob.modifiers.new("s", "SUBSURF")
    m.levels = 1
    m.uv_smooth = "PRESERVE_BOUNDARIES"
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    P = np.empty(len(e.vertices) * 3)
    e.vertices.foreach_get("co", P)
    U = np.empty(len(e.loops) * 2)
    e.uv_layers[0].data.foreach_get("uv", U)
    U = U.reshape(-1, 2)
    uq, inv = np.unique(np.round(U * 8192).astype(int), axis=0, return_inverse=True)
    inv = inv.ravel()
    G = [([e.loops[i].vertex_index for i in q.loop_indices], [int(inv[i]) for i in q.loop_indices]) for q in e.polygons]
    P = P.reshape(-1, 3).copy()
    bpy.data.objects.remove(ob)
    bpy.data.meshes.remove(me)
    return P, G, uq / 8192


def apron(cloth, q):
    """A shopkeeper's apron: a sheet laid over the front of what is already worn, with its own weight at the hem."""
    ny, nz = 30, 46
    chest, low = B.joint("spine01____head", q)[2] - .045, B.joint("lowerleg01.L____head", q)[2] + .10
    waist = B.joint("spine04____head", q)[2]
    y, z = np.linspace(-1, 1, ny), np.linspace(chest, low, nz)
    half = np.where(z > waist + .03, .125 + .055 * np.clip((chest - z) / (chest - waist), 0, 1) ** 3, .235)
    half = gaussian_filter(half, 1.2)
    Y, Z = y[None] * half[:, None], np.repeat(z[:, None], ny, 1)
    front = cloth[(cloth[:, 0] > -.02)]
    t = cKDTree(front[:, 1:])
    X = np.zeros_like(Y)
    for i in range(nz):
        for j in range(ny):
            k = t.query_ball_point([Y[i, j], Z[i, j]], .028)
            X[i, j] = front[k, 0].max() if k else np.nan
        row = X[i]
        ok = ~np.isnan(row)
        X[i] = np.interp(np.arange(ny), np.flatnonzero(ok), row[ok]) if ok.any() else X[i - 1]
    belly = int(np.argmin(np.abs(z - waist)))
    for i in range(belly, nz):  # below the belly it hangs, it does not cling
        X[i] = np.maximum(X[i], X[belly] - .10 * (i - belly) / (nz - belly) * (1 + 1.2 * np.abs(y) ** 2))
    X = gaussian_filter(X, (1.5, 1.5)) + .011
    s = np.clip((waist - Z) / (waist - low), 0, 1)
    X += .009 * s * np.sin(Y * 38 + 1.1) + .004 * s * np.sin(Y * 83)
    P = np.stack((X, Y, Z), -1).reshape(-1, 3)
    uv = np.stack(np.broadcast_arrays((y[None] + 1) / 2, 1 - (np.arange(nz)[:, None] / (nz - 1))), -1).reshape(-1, 2)
    i = (np.arange(nz - 1)[:, None] * ny + np.arange(ny - 1)[None]).ravel()
    F = [([a, a + ny, a + ny + 1, a + 1],) * 2 for a in i.tolist()]
    P, F, uv = [P], list(F), [uv]
    n = ny * nz
    for s in (1, -1):  # neck strap and waist ties
        neck = B.joint("neck01____head", q)
        a, b = np.array([X[0, 0] - .002, s * half[0] * .93, chest - .006]), np.array([neck[0] - .066, s * .012, neck[2] - .012])
        c = np.array([neck[0] + .045, s * .105, neck[2] - .005])
        t_ = np.linspace(0, 1, 14)[:, None]
        L_ = (1 - t_) ** 2 * a + 2 * t_ * (1 - t_) * c + t_ ** 2 * b
        d, k = cKDTree(cloth).query(L_)
        up = L_ - cloth[k]
        L_ = cloth[k] + up / np.maximum(np.linalg.norm(up, axis=1, keepdims=True), 1e-6) * np.maximum(d, .007)[:, None]
        R = np.stack((L_ - [0, .010, 0], L_ + [0, .010, 0]), 1).reshape(-1, 3)
        P.append(R)
        uv.append(np.tile([[.02, .5], [.06, .5]], (14, 1)))
        F += [([n + 2 * j, n + 2 * j + 2, n + 2 * j + 3, n + 2 * j + 1],) * 2 for j in range(13)]
        n += 28
    return np.concatenate(P), F, np.concatenate(uv)


def dress(p, who, head, moves=None):
    """head: what build.person_head returned. Gives (parts of the body, joints, transform for the head)."""
    from mathutils.bvhtree import BVHTree
    from build import Part
    _, hp, _, co, centres, size = head
    q, k = fitted(p)
    eyes = (B.joint("eye.L____head", q) + B.joint("eye.R____head", q)) / 2
    n = B.PART["head"][1]
    hs = size * (1.0 if p.get('hero') else 1.035)  # a touch larger than life reads right on screen
    at = eyes + [.0, 0, 0]
    placed = co * hs + at
    # Neck: from under the jaw down, the scanned head's skin comes to lie on the body's own neck and shoulders.
    tri = np.concatenate((B.FV[:, [0, 1, 2]], B.FV[:, [0, 2, 3]]))
    tri = tri[(tri < 13380).all(1)]
    tri = tri[(q[tri][:, :, 2].min(1) > B.joint("spine02____head", q)[2] - .12)]
    tri = tri[(np.abs(q[tri][:, :, 1]).max(1) < .30)]
    bvh = BVHTree.FromPolygons(q.tolist(), tri.tolist())
    r = Sk.REST[:n]
    chin = Sk.L[8][2]
    start = np.interp(r[:, 0], [-.10, -.02, .06], [chin - .010, chin - .018, chin - .012])
    w = Sk.ss(start, start - .050, r[:, 2])
    skin = placed[:n].copy()
    goal = skin.copy()
    for i in np.flatnonzero(w > 0):
        hit, nor, _, _ = bvh.find_nearest(skin[i].tolist())
        goal[i] = np.array(hit) + np.array(nor) * .0006
    skin += (goal - skin) * w[:, None]
    # ease out the kinks where the two meet
    F = np.concatenate([np.stack((f[:, 0], np.roll(f[:, 0], 1)), 1) for f in B.faces("M_Face", "M_BackHead")])
    F = F[(F < n).all(1)]  # the lining of the mouth shares this material
    band = (w > 0)
    for _ in range(10):
        s, c = np.zeros_like(skin), np.zeros(n)
        for a, b in ((0, 1), (1, 0)):
            np.add.at(s, F[:, a], skin[F[:, b]])
            np.add.at(c, F[:, a], 1)
        m = s / np.maximum(c, 1)[:, None]
        hold = band & (w < .98)
        skin[hold] += (m - skin)[hold] * .5
    neckmove = np.zeros_like(placed)
    neckmove[:n] = skin - placed[:n]
    # Which skin shows: not what clothes cover, not what the head's own neck covers
    if p.get("hero"):
        import hero
        hero.Suit.detail = p.get("detail", 1)
        made = hero.Suit(q, k)
        return hero_parts(p, made, hp, placed, skin, w, neckmove, n, hs, at, centres, q)
    suit = p["suit"]
    cp, cF, cuv, gone = tailored(suit, p, q, k)
    sp, sF, suv, _ = garment(p["shoes"], q, k)
    if p.get("ankles"):
        sF = [f for f in sF if sp[f[0]][:, 2].max() < .115]  # no socks showing through
    hide = np.zeros(len(q), bool)
    hide[13380:] = True
    hide[gone] = True
    J0 = B.joint("upperleg01.L____head", q)[2] - .18
    cloth = [BVHTree.FromPolygons(P.tolist(), [v for v, _ in F]) for P, F in ((cp, cF), (sp, sF))]
    qn = np.zeros_like(q)
    t3 = np.concatenate((B.FV[:, [0, 1, 2]], B.FV[:, [0, 2, 3]]))
    cr = np.cross(q[t3[:, 1]] - q[t3[:, 0]], q[t3[:, 2]] - q[t3[:, 0]])
    for a in range(3):
        np.add.at(qn, t3[:, a], cr)
    qn /= np.maximum(np.linalg.norm(qn, axis=1, keepdims=True), 1e-12)

    def under(P, N, reach=.05):
        """How far outside this skin the nearest cloth is (9 = bare)."""
        out = np.full(len(P), 9.0)
        for i, (a, b) in enumerate(zip(P, N)):
            for t in cloth:
                hit = t.ray_cast((a - b * .012).tolist(), b.tolist(), reach + .012)
                if hit[3] is not None:
                    out[i] = min(out[i], hit[3] - .012)
        return out
    low = np.flatnonzero((np.arange(len(q)) < 13380) & (q[:, 2] < at[2] - .08))
    over = np.full(len(q), 9.0)
    over[low] = under(q[low], qn[low])
    body = q - qn * np.where(over < 9, np.clip(.006 - over, 0, .02) + .002, 0)[:, None]  # covered skin steps back behind the cloth
    bust = np.flatnonzero(w > .6)
    _, j = cKDTree(q[:13380]).query(skin[bust])
    o2 = under(skin[bust], qn[j])
    step = np.zeros(n)
    step[bust] = np.where(o2 < 9, np.clip(.008 - o2, 0, .025) + .003, 0)
    if p.get("lead"):  # skin that steps back behind a shirt does it on a slope that starts in the open, or the edge of the cloth prints on the chest as a row of dents
        for k_ in range(22):
            m, c = np.zeros(n), np.zeros(n)
            for a, b in ((0, 1), (1, 0)):
                np.add.at(m, F[:, a], step[F[:, b]])
                np.add.at(c, F[:, a], 1)
            m /= np.maximum(c, 1)
            step = np.where(w > .6, np.maximum(m * .97, step) if k_ < 12 else (m + step) / 2, 0)
    skin[bust] -= qn[j] * step[bust][:, None]
    neckmove[:n] = skin - placed[:n]
    hide |= over < .05
    nk = B.joint("neck01____head", q)  # skin seen past an open collar stays, a step behind the cloth
    open_ = (np.arange(len(q)) < 13380) & (np.linalg.norm((q - nk) * [1, 1, .8], axis=1) < .135)
    d, _ = cKDTree(skin[w > .9]).query(q)
    hide |= (d < .011) & (q[:, 2] > skin[:, 2].min() + .004)
    hide |= q[:, 2] > at[2] - .10
    if not p.get("ankles") and not p.get("skirt"):
        hide |= q[:, 2] < J0
    own = BVHTree.FromPolygons(skin.tolist(), [f[:, 0].tolist() for f in B.faces("M_Face", "M_BackHead") if f[:, 0].max() < n])
    for i in np.flatnonzero(open_):  # where the head brings its own neck, the body's throat stays hidden
        a, b = q[i], qn[i]
        if own.ray_cast((a - b * .03).tolist(), b.tolist(), .065)[3] is not None:
            open_[i] = False
            hide[i] = True
    hide &= ~open_
    edge = d < .03
    body[edge] = q[edge] - qn[edge] * np.maximum(np.linalg.norm((q - body)[edge], axis=1), .005)[:, None]
    body[open_ & ~edge] -= qn[open_ & ~edge] * .002
    fx, fu = B.M["faceVerts"].reshape(-1, 4).astype(int), B.M["faceUVs"].reshape(-1, 4).astype(int)
    keep = ~hide[fx].all(1) & (fx < 13380).all(1)
    foot = q[fx][:, :, 2].max(1) < .10
    keep &= ~foot
    bv, buv, bf = split([(a, b) for a, b in zip(fx[keep].tolist(), fu[keep].tolist())], B.M["uvs"].reshape(-1, 2).astype(float))
    bw = body_weights()
    tree = cKDTree(q[:13380])

    def near(P, soft=.012):
        d, i = tree.query(P, k=6)
        g = np.exp(-(d - d[:, :1]) / soft)
        return (bw[i] * (g / g.sum(1, keepdims=True))[..., None]).sum(1)

    parts = {}

    def add(name, P, F, uv, tile, kind, w_=None, fine=False):
        if fine:
            P, F, uv = finer(P, F, uv)
        v, u, f = split(F, uv)
        parts[name] = Part(pos=P[v], nor=None, uv=slot(u, tile), faces=f, kind=kind, weight=near(P)[v] if w_ is None else w_[v], weld=v)
        return P
    parts["body"] = Part(pos=body[bv], nor=None, uv=slot(buv, "body"), faces=bf, kind="skin2", weight=bw[bv], weld=bv)
    # Clothes never sink into the skin
    cp2 = add("suit", cp, cF, cuv, "suit", "cloth", fine=len(cp) < 4600)
    add("shoes", sp, sF, suv, "shoes", "shoe", fine=False)
    if p.get("apron"):
        P, F2, uv = apron(cp2, q)
        w2 = near(P, .05)
        s = np.clip((B.joint("spine05____head", q)[2] - P[:, 2]) / .12, 0, 1)[:, None]
        hang = np.zeros_like(w2)
        side = np.clip(P[:, 1] / .16 * .5 + .5, 0, 1)
        hang[:, BONES.index("hips")] = .45
        hang[:, BONES.index("thighL")], hang[:, BONES.index("thighR")] = .55 * side, .55 * (1 - side)
        parts["apron"] = Part(pos=P, nor=None, uv=slot(uv, "apron"), faces=[f for f, _ in F2], kind="cloth", weight=w2 * (1 - s) + hang * s, weld=np.arange(len(P)))
    if p.get("skirt"):  # a skirt follows both thighs a little, not one leg each
        g = parts["suit"]
        low = np.clip((B.joint("upperleg01.L____head", q)[2] - g["pos"][:, 2]) / .10, 0, 1)
        side = np.clip(g["pos"][:, 1] / .10 * .5 + .5, 0, 1)
        m = np.zeros_like(g["weight"])
        m[:, BONES.index("hips")] = .4
        m[:, BONES.index("thighL")], m[:, BONES.index("thighR")] = .6 * side, .6 * (1 - side)
        arm = np.abs(g["pos"][:, 1]) > .26
        low[arm] = 0
        g["weight"] = g["weight"] * (1 - low[:, None]) + m * low[:, None]
    return joints(parts, hp, q, at, hs, centres, neckmove, near, parts["shoes"]["pos"][:, 2].min())


def joints(parts, hp, q, at, hs, centres, neckmove, near, floor, more=None):
    """Stands everybody on the floor and lists where the bones sit."""
    chin = Sk.L[8][2]
    J = {}
    jj = lambda n: B.joint(n, q) - [0, 0, floor]
    J["hip"] = (jj("upperleg01.L____head") + jj("upperleg01.R____head")) / 2 + [0, 0, .015]
    J["chest"], J["neck"], J["skull"] = jj("spine02____head"), jj("neck01____head"), jj("head____head")
    J["head"], J["eyes"] = jj("head____head") + [0, 0, .08], at - [0, 0, floor]
    for s in "LR":
        c = lambda n: jj(n.replace("*", s))
        J["shoulder" + s], J["elbow" + s], J["wrist" + s] = c("upperarm01.*____head"), c("lowerarm01.*____head"), c("wrist.*____head")
        J["hip" + s], J["knee" + s], J["foot" + s] = c("upperleg01.*____head"), c("lowerleg01.*____head"), c("foot.*____head")
        J["fingA" + s] = sum(c(f"finger{f}-1.*____head") for f in (2, 3, 4, 5)) / 4
        J["fingB" + s] = sum(c(f"finger{f}-2.*____head") for f in (2, 3, 4, 5)) / 4
        J["thumb" + s] = c("finger1-1.*____head")
        J["knuckle" + s] = c("finger2-1.*____head") - c("finger5-1.*____head")
        J["palm" + s] = c("finger3-1.*____head") - c("wrist.*____head")
        J["eye" + s] = centres[s] * hs + at - [0, 0, floor]
    for k_, v in (more or {}).items():
        J[k_] = v - [0, 0, floor]
    for g in parts.values():
        g["pos"] = g["pos"] - [0, 0, floor]
    # weights of the head's own parts
    for name, g in hp.items():
        m = np.zeros((len(g["pos"]), len(BONES)))
        m[:, BONES.index(g["bone"] if "bone" in g else "head")] = 1
        g["pos"] = g["pos"] * hs + at
        if name in ("face", "back"):
            v = g["src"]
            g["pos"] = g["pos"] + neckmove[v]
            t = Sk.ss(chin + .012, chin - .035, Sk.REST[v][:, 2] - .35 * np.clip(Sk.REST[v][:, 0] + .02, -.05, 0))[:, None]
            m = m * (1 - t) + near(g["pos"]) * t
        elif "src" in g and name == "beard":
            g["pos"] = g["pos"] + neckmove[g["src"]]
        elif name == "hair" and len(g["pos"]):
            pass
        g["pos"] = g["pos"] - [0, 0, floor]
        g["weight"] = m
    return parts, J, dict(scale=hs, floor=floor)


def hero_parts(p, made, hp, placed, skin, w, neckmove, n, hs, at, centres, q):
    """Micah's suit, boots, collar, piping and cape (hero.py), weighted to his bones."""
    import hero
    from build import Part
    bw, tree = body_weights(), cKDTree(q[:13380])

    def near(P, soft=.012, k=6):
        d, i = tree.query(P, k=k)
        g = np.exp(-(d - d[:, :1]) / soft)
        return (bw[i] * (g / g.sum(1, keepdims=True))[..., None]).sum(1)
    parts = {}

    def add(name, P, F, uv, tile, w_, kind="cloth"):
        v, u, f = split(F, uv)
        parts[name] = Part(pos=P[v], nor=None, uv=hero.slot(u, tile), faces=f, kind=kind, weight=w_[v], weld=v)
    D, G, uv = made.surface(near)
    add("suit", D, G, uv, "suit", near(D, .018, 10))
    P, F, tuv = made.trim(D)
    parts["trim"] = Part(pos=P, nor=None, uv=hero.slot(tuv, "trim"), faces=F, kind="trim", weight=near(P, .018, 10), weld=np.arange(len(P)))
    P, G, uv, S, SF, su = hero.boots(made)
    foot = np.zeros(len(BONES))
    for s, sg in (("L", 1), ("R", -1)):
        m = P * [1, sg, 1]
        add("boot" + s, m, [(v, u) if sg > 0 else (v[::-1], u[::-1]) for v, u in G], uv, "boot", near(m, .02, 12))
        m = S * [1, sg, 1]
        f = foot.copy()
        f[BONES.index("foot" + s)] = 1
        parts["sole" + s] = Part(pos=m, nor=None, uv=hero.slot(su, "sole"), faces=[v if sg > 0 else v[::-1] for v in SF], kind="cloth", weight=np.tile(f, (len(m), 1)), weld=np.arange(len(m)))
    P, F, uv = hero.collar(made, skin[w > .5])
    f = np.zeros(len(BONES))
    f[BONES.index("chest")], f[BONES.index("neck")] = .72, .28
    low = np.clip((P[:, 2] - P[:, 2].min()) / .05, 0, 1)[:, None]
    chest = np.zeros(len(BONES))
    chest[BONES.index("chest")] = 1
    add("collar", P, F, uv, "collar", chest * (1 - low) + f * low)
    neckskin = np.flatnonzero(w > .45)  # the neck slims a little inside the collar, so cloth never meets skin
    c = B.joint("neck01____head", q)
    d = skin[neckskin] - c
    d[:, 2] = 0
    r = np.linalg.norm(d, axis=1, keepdims=True)
    skin[neckskin] -= d / np.maximum(r, 1e-6) * np.minimum(.004 + .010 * np.clip((r - .06) / .05, 0, 4), r * .6) * np.clip((w[neckskin][:, None] - .45) / .35, 0, 1)
    neckmove[:n] = skin - placed[:n]
    parts["skirtless"] = None
    del parts["skirtless"]
    P, F, uv, W_, names, J = hero.cape(made, near, None)
    m = np.zeros((len(P), len(BONES) + len(names)))
    m[:, len(BONES):] = W_[:, :-1]
    m[:, BONES.index("chest")] = W_[:, -1]
    for s_ in "LR":  # what lies on the point of the shoulder rides with the arm, so the arm cannot come through it
        tip, wr = made.j(f"upperarm01.{s_}____head"), made.j(f"wrist.{s_}____head")
        k_ = .97 * np.exp(-(np.linalg.norm((P - tip + [0, 0, .045]) / [.150, .150, .172], axis=1)) ** 4)[:, None]  # nearly all of the way: at half, the cloth stands up like a board when the arm comes down
        t_ = (np.arctan2(abs((wr - tip)[1]), -(wr - tip)[2]) - .13) * (1 if s_ == "L" else -1)  # it was hung with his arms down: turn it back up with them
        d_ = P - tip
        up_ = np.stack((d_[:, 0], d_[:, 1] * np.cos(t_) - d_[:, 2] * np.sin(t_), d_[:, 1] * np.sin(t_) + d_[:, 2] * np.cos(t_)), 1)
        P = P * (1 - k_) + (tip + up_) * k_
        m = m * (1 - k_)
        m[:, BONES.index("upper" + s_)] += k_[:, 0]
    parts["cape"] = Part(pos=P, nor=None, uv=uv, faces=F, kind="cape", weight=m, weld=np.arange(len(P)))
    p["_suit"], p["_bones"] = made, names
    floor = min(parts["soleL"]["pos"][:, 2].min(), 0)
    got = joints(parts, hp, q, at, hs, centres, neckmove, near, floor, J)
    for g in [*parts.values(), *hp.values()]:
        if "weight" in g and g["weight"].shape[1] == len(BONES):
            g["weight"] = np.concatenate((g["weight"], np.zeros((len(g["weight"]), len(names)))), 1)
    return got


# ------------------------------------------------------------------ colour of the clothes
def classes(a):
    r, g, b = [gaussian_filter(a[..., i], 1.2) for i in range(3)]
    lum = a @ [.3, .59, .11]
    return dict(red=Sk.ss(.012, .035, r - g), blue=Sk.ss(.02, .06, b - r), green=Sk.ss(.0, .012, np.minimum(g - r, g - b) + .004)), lum


def tinted(a, lum, mask, colour, keep=.0, mean=None):
    m = (lum * mask).sum() / max(mask.sum(), 1) if mean is None else mean
    new = np.clip(lum / max(m, 1e-3), 0, 2.4)[..., None] * np.asarray(colour)
    return a + (new * (1 - keep) + a * keep - a) * mask[..., None]


def look(p, a):
    """a: linear colour of the suit. Everyday clothes, each person's own."""
    C, lum = classes(Sk.SRGB(a))
    lum = Sk.LIN(np.clip(lum, 0, 1))
    y, x = np.mgrid[:a.shape[0], :a.shape[1]] / a.shape[0]
    w = p.get("wear_id")
    red = C["red"]
    if w == "MICAH":
        stripe = gaussian_filter((red > .5).astype(float), 5) > .25
        a = np.where((stripe & (y < .66))[..., None], np.asarray([.115, .118, .125]) * (.86 + .28 * np.random.default_rng(3).random(lum.shape))[..., None], a)  # grey melange
        a = tinted(a, lum, C["blue"], (.030, .040, .058))
        a = np.where(((lum < .2) & (C["blue"] < .3) & ~stripe)[..., None], a * [1.25, 1.18, 1.0], a)
    elif w == "THEO":
        stripe = gaussian_filter((red > .5).astype(float), 5) > .25
        coat = ~stripe & (C["blue"] < .3) & (lum > .012)
        a = tinted(a, lum, coat.astype(float), (.62, .33, .030))
        a = np.where(stripe[..., None], a[..., ::-1] * [1, 1.3, 1.5], a)
        a = tinted(a, lum, C["blue"], (.055, .075, .115))
    elif w == "HAMID":
        s = (C["blue"] < .3).astype(float)
        a = tinted(a, lum, s, (.17, .135, .10), .1)
        a = tinted(a, lum, C["blue"], (.040, .040, .042))
    elif w == "POSY":
        skirt = (y > .10) & (y < .515) & (x < .785)
        a = np.where(skirt[..., None], tinted(a, lum, skirt.astype(float), (.050, .018, .036)), tinted(a, lum, (~skirt).astype(float), (.36, .20, .045), .0))
    elif w == "NADIA":
        shirt = ((x < .352) & (y > .30)) | ((x > .715) & (y > .19))
        a = tinted(a, lum, shirt.astype(float), (.105, .026, .018))
    elif w == "CRANE":
        a = a * 1.35 + .0015
    elif w == "CIV1":
        a = tinted(a, lum, (C["blue"] < .3).astype(float), (.10, .15, .13))
    elif w == "CIV2":
        tee = (y < .44) | (x > .72)
        a = np.where(tee[..., None], np.asarray([.30, .24, .20]) * (.92 + .16 * np.random.default_rng(3).random(lum.shape))[..., None], a)
    elif w == "CIV4":
        a = tinted(a, lum, C["blue"], (.055, .060, .070))
    return a


def sheet(p, scale=1.0):
    if p.get("hero"):
        import hero
        return hero.sheet(p["_suit"])
    from PIL import Image
    w, h = int(W * scale), int(H * scale)
    C, N = np.zeros((h, w, 4), np.float32), np.zeros((h, w, 3), np.float32)
    C[..., 3], N[..., :2], N[..., 2] = 1, .5, .8
    img = lambda n, size: np.asarray(Image.open(os.path.join(SRC, f"T_{n}.jpg")).convert("RGB").resize(size, Image.LANCZOS), np.float32) / 255
    rng = np.random.default_rng(p["seed"])

    def put(name, c, n=None, r=.8):
        x, y, a, b = [int(v * scale) for v in SLOT[name]]
        C[y:y + b, x:x + a, :3] = np.clip(c, 0, 1)
        if n is not None:
            N[y:y + b, x:x + a, :2] = n[..., :2]
        N[y:y + b, x:x + a, 2] = r
    size = lambda n: tuple(int(v * scale) for v in SLOT[n][2:])
    s = size("suit")
    a = Sk.LIN(img(p["suit"], s))
    prints = [(.44, .12, .63, .21), (.195, .115, .315, .168), (.73, .15, .76, .18)] if p["suit"] == "male_casualsuit06" else []  # no logos on our people
    box = lambda b: (slice(int(b[1] * s[1]), int(b[3] * s[1])), slice(int(b[0] * s[0]), int(b[2] * s[0])))
    for b in prints:
        a[box(b)] = Sk.LIN(np.array([.81, .81, .81]))
    a = look(p, a)
    f = os.path.join(SRC, f"T_{p['suit']}_normal.jpg")
    n = img(p["suit"] + "_normal", s) if os.path.exists(f) else np.full((s[1], s[0], 3), .5)
    if not os.path.exists(f):  # folds from the photo's own shading
        g = gaussian_filter(np.log(a.mean(-1) + .02), s[0] / 1024 * 2.5)  # in stops, so a white collar on a dark suit folds like cloth, not like foil
        gx, gy = np.gradient(g, axis=1), np.gradient(g, axis=0)
        n[..., 0], n[..., 1] = .5 - .11 * np.tanh(gx * 7), .5 + .11 * np.tanh(gy * 7)
    for b in prints:
        n[box(b)] = [.5, .5, 1]
    put("suit", Sk.SRGB(np.clip(a, 0, 1)), n, .82)
    s = size("body")
    t = Sk.LIN(img("skin_" + p["sex"], s))
    lum = np.stack([gaussian_filter(t[..., i], s[0] / 40) for i in range(3)], -1)
    base = Sk.LIN(np.array(Sk.SK[p["skin"]][0]) / 255) * [.95, .92, .89]
    mean = np.median(t.reshape(-1, 3), 0)
    put("body", Sk.SRGB(np.clip(base * np.clip(t / mean, .2, 1.7) ** (.8 if p["skin"] in ("brown", "deep") else 1) * (1 + .1 * (rng.random((s[1], s[0], 1)) - .5)), 0, 1)), None, .56)
    s = size("shoes")
    a = Sk.LIN(img(p["shoes"], s)) * p.get("shoe_tone", 1)
    if p["shoes"] == "shoes06":  # polished leather
        a = np.repeat(a.mean(-1, keepdims=True), 3, 2) * .16 * [1.1, 1, .92] + .004
    put("shoes", Sk.SRGB(np.clip(a, 0, 1)), None, .55)
    s = size("apron")
    y, x = np.mgrid[:s[1], :s[0]] / np.array(s[::-1])[:, None, None]
    weave = .9 + .2 * rng.random((s[1], s[0]))
    hem = 1 - .35 * (np.minimum.reduce([x, 1 - x, y * 1.4, (1 - y) * 1.4]) % 1 < .018)
    c = np.asarray((.020, .062, .040)) * (weave * hem)[..., None] * (.8 + .5 * gaussian_filter(rng.random((s[1], s[0])), 9)[..., None])
    pocket = (np.abs(x - .5) < .28) & (np.abs(y - .47) < .10)
    edge = pocket & ~((np.abs(x - .5) < .272) & (np.abs(y - .47) < .092))
    c = np.where(edge[..., None], c * .5, c)
    put("apron", Sk.SRGB(np.clip(c, 0, 1)), None, .85)
    return C, N
