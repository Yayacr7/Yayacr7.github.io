"""Puts a head together: skin, mouth, eyes, tears, lashes, brows, beard, hair, one 2048 texture sheet, and all 52 ARKit face shapes.

  python build.py look OUT_DIR WHO [size]     Cycles portraits (front, three-quarter, talking) made from exactly what the game gets
"""
import os
import sys

import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import base as B  # noqa: E402
import eyes as E  # noqa: E402
import hair as Hr  # noqa: E402
import skin as Sk  # noqa: E402
from cast import CAST  # noqa: E402

SIZE = 2048
SLOT = dict(face=(0, 0, 1536, 1536), back=(1536, 0, 512, 512), eye=(1536, 512, 512, 512), gums=(1536, 1024, 256, 256), teeth=(1792, 1024, 256, 256), lash=(1536, 1280, 512, 256), hair=(0, 1536, 1024, 512),
            tongue=(1024, 1536, 256, 256), fine=(1280, 1536, 768, 256))
ARKIT = ("browDownLeft browDownRight browInnerUp browOuterUpLeft browOuterUpRight cheekPuff cheekSquintLeft cheekSquintRight eyeBlinkLeft eyeBlinkRight eyeLookDownLeft eyeLookDownRight eyeLookInLeft eyeLookInRight "
         "eyeLookOutLeft eyeLookOutRight eyeLookUpLeft eyeLookUpRight eyeSquintLeft eyeSquintRight eyeWideLeft eyeWideRight jawForward jawLeft jawOpen jawRight mouthClose mouthDimpleLeft mouthDimpleRight mouthFrownLeft "
         "mouthFrownRight mouthFunnel mouthLeft mouthLowerDownLeft mouthLowerDownRight mouthPressLeft mouthPressRight mouthPucker mouthRight mouthRollLower mouthRollUpper mouthShrugLower mouthShrugUpper mouthSmileLeft "
         "mouthSmileRight mouthStretchLeft mouthStretchRight mouthUpperUpLeft mouthUpperUpRight noseSneerLeft noseSneerRight tongueOut").split()
assert len(ARKIT) == 52
RELAX = 12


def slot(uv, name):
    x, y, w, h = SLOT[name]
    return np.stack(((x + uv[..., 0] * w) / SIZE, 1 - (y + (1 - uv[..., 1]) * h) / SIZE), -1)


_DROP = None


def tongue_drop():
    """As the jaw opens the tongue lies down behind the lower teeth, so the upper teeth and the dark of the mouth can be seen."""
    global _DROP
    if _DROP is None:
        t = tongue_part()
        x = B.CO[t, 0]
        s = np.clip((x - x.min()) / (x.max() - x.min()), 0, 1)
        _DROP = np.zeros_like(B.CO)
        _DROP[t] = np.stack((-.007 * s, 0 * s, -.011 * np.sin(np.pi * np.clip(s * .8 + .1, 0, 1))), 1)
    return _DROP


def shape(key):
    """One ARKit shape as movements of the ICT head."""
    if key == "tongueOut":
        d = np.zeros_like(B.CO)
        a, b = B.PART["gums"]
        g = B.CO[a:b]
        tongue = (np.abs(g[:, 1]) < .021) & tongue_part()[a:b]
        s = np.clip((g[:, 0] - .05) / .045, 0, 1) ** 1.5
        d[a:b][tongue] = np.stack((s * .030, 0 * s, s * -.004), 1)[tongue]
        return d + B.EXP["jawOpen"] * .35
    if key == "jawOpen":
        return B.EXP[key] + tongue_drop()
    if key in ("browInnerUp", "cheekPuff"):
        return B.EXP[key + "_L"] + B.EXP[key + "_R"]
    far = {"mouthPucker": 1.3, "mouthFunnel": 1.2}.get(key, 1)  # the scan's average person hardly purses: too little to read as speech
    return far * B.EXP[key.replace("Left", "_L").replace("Right", "_R") if key not in ("jawLeft", "jawRight", "mouthLeft", "mouthRight") else key]


_tongue = None


def tongue_part():
    """Points of the tongue: the two narrow islands of the gum mesh in the UV layout (its top and its underside)."""
    global _tongue
    if _tongue is None:
        from scipy.sparse import coo_matrix
        from scipy.sparse.csgraph import connected_components
        F = B.faces("M_GumsTongue")
        e = np.array([(f[k, 1], f[k - 1, 1]) for f in F for k in range(len(f))])
        n = len(B.I["uv"])
        _, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), directed=False)
        A = np.concatenate(F)
        _tongue = np.zeros(len(B.CO), bool)
        for q in np.unique(lab[A[:, 1]]):
            v = np.unique(A[lab[A[:, 1]] == q, 0])
            if len(v) > 250 and np.abs(B.CO[v, 1]).max() < .0215:
                _tongue[v] = True
    return _tongue


class Part(dict):
    """pos, nor (or None), uv, faces (lists), moves {shape: movement}, kind."""


def relaxed(co, d, rounds=RELAX, reach=.026):
    """Several lid shapes at once fold the rim of a lid over itself. Letting each point follow its neighbours a little lays it flat again."""
    from scipy.sparse import coo_matrix, diags
    F = B.faces("M_Face")
    e = np.array([(f[k, 0], f[k - 1, 0]) for f in F for k in range(len(f))])
    n = len(co)
    A = coo_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr()
    A.data[:] = 1
    mean = diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
    near = np.zeros(n)
    for s in "LR":
        a, b = B.PART["eye" + s]
        c = E.CENTRE[s] + (co[a:b] - B.CO[a:b]).mean(0)
        near = np.maximum(near, np.clip((reach - np.linalg.norm(co - c, axis=1)) / .006, 0, 1))
    near[9409:] = 0
    out = d.copy()
    for _ in range(rounds):
        out += (mean @ out - out) * near[:, None] * .7
    return out


def person_head(who, lod=1.0):
    p = CAST[who]
    co, size = B.head(p["seed"], p["face"], p["sex"], p["age"], p["race"], p["weight"], p["mh"], coef=p.get("coef"), sym=p.get("sym", .85))
    r = Sk.relief(p, co)
    co[:9409, 0] += r[:9409]
    if p.get("corner"):  # the corners of the mouth at rest
        for i in (48, 54):
            d = np.linalg.norm(B.CO[:9409] - Sk.L[i], axis=1)
            co[:9409] += np.array([-.0002, 0, p["corner"]]) * np.exp(-(d / .009) ** 2)[:, None]
    rest = p.get("rest", {})  # the look he wears when he feels nothing in particular, from the same shapes that move his face later
    if rest:
        co += relaxed(co, sum(shape(key) * size * v for key, v in rest.items())) if p.get("lead") else sum(shape(key) * size * v for key, v in rest.items())
    if p.get("bite"):  # a narrower set of teeth: thin lips press on a wide one, and it comes through at the corners
        for part in ("gums", "teeth"):
            a, b = B.PART[part]
            co[a:b] = co[a:b] * [1, p["bite"], 1] - [.0010, 0, 0]
    if p.get("drop"):  # how far the upper teeth hang below a resting lip
        for part in ("gums", "teeth"):
            a, b = B.PART[part]
            co[a:b, 2] -= p["drop"]
    balls = []
    if p.get("lead"):  # skin always lies on the eyeball, never behind it
        for s in "LR":
            a, b = B.PART["eye" + s]
            c = E.CENTRE[s] + (co[a:b] - B.CO[a:b]).mean(0)
            R = np.linalg.norm(E.ball()[0], axis=1).max() + .0007
            lids = np.unique(np.concatenate([f[:, 0] for m in ("M_Face", "M_LacrimalFluid", "M_EyeBlend", "M_EyeOcclusion") for f in B.faces(m)]))
            d = co[lids] - c
            r = np.linalg.norm(d, axis=1)
            put = (r < R) & (d[:, 0] > 0)
            co[lids[put]] = c + d[put] / r[put][:, None] * R
            a, b = B.PART["socket"]  # the lining of the socket: its front half goes inside the ball, or it pokes out under the eye
            d = co[a:b] - c
            r = np.linalg.norm(d, axis=1)
            lining = a + np.flatnonzero((r < .035) & (d[:, 0] > -.004))
            d, r = co[lining] - c, np.linalg.norm(co[lining] - c, axis=1)
            co[lining] = c + d / r[:, None] * np.minimum(r, R - .0022)[:, None]
            balls.append((c, R, lids, lining))
    rng = np.random.default_rng(p["seed"])
    k = p.get("size", size)
    parts = {}

    def ict(name, *groups, tile=None, off=0, kind="skin", pick=None):
        F = [f for f in B.faces(*groups) if pick is None or pick(f[:, 0])]
        used, first = {}, []
        faces = []
        for f in F:
            row = []
            for v, u in f:
                j = used.setdefault((v, u), len(used))
                if j == len(first):
                    first.append((v, u))
                row.append(j)
            faces.append(row)
        first = np.array(first)
        uv = B.I["uv"][first[:, 1]].astype(float) - [off, 0]
        parts[name] = Part(pos=co[first[:, 0]], nor=None, uv=slot(np.clip(uv, 0, 1), tile) if tile else uv, faces=faces, src=first[:, 0], kind=kind)

    ict("face", "M_Face", tile="face")
    ict("back", "M_BackHead", tile="back", off=1)
    t = tongue_part()
    ict("gums", "M_GumsTongue", tile="gums", off=2, kind="mouth", pick=lambda v: not t[v].all())
    ict("tongue", "M_GumsTongue", tile="tongue", off=2, kind="mouth", pick=lambda v: t[v].all())
    ict("teeth", "M_Teeth", tile="teeth", off=3, kind="mouth")
    ict("tears", "M_LacrimalFluid", kind="wet", off=4)
    ict("shade", "M_EyeOcclusion", kind="shade")
    centres = {}
    mid = (B.CO[slice(*B.PART["eyeL"])].mean(0) + B.CO[slice(*B.PART["eyeR"])].mean(0)) / 2
    for s in "LR":
        a, b = B.PART["eye" + s]
        shift = (co[a:b] - B.CO[a:b]).mean(0)
        c = E.CENTRE[s] + shift
        centres[s] = c
        P, q, uv = E.ball()
        parts["eye" + s] = Part(pos=P + c, nor=None, uv=slot(uv, "eye"), faces=q.tolist(), kind="eye", bone="eye" + s)
        P, q = E.cornea()
        parts["cornea" + s] = Part(pos=P + c, nor=None, uv=np.zeros((len(P), 2)), faces=q.tolist(), kind="wet", bone="eye" + s)
    sk = Hr.Skull(co)
    h = Hr.style(p["style"], sk, rng, lod)
    parts["hair"] = Part(pos=h["pos"], nor=h["nor"], uv=slot(h["uv"], "hair"), faces=h["quads"].tolist(), kind="hair")
    r = Hr.lashes(sk, p, rng)
    parts["lash"] = Part(pos=r["pos"], nor=r["nor"], uv=slot(r["uv"], "lash"), faces=r["quads"].tolist(), kind="lash", src=r["tie"])
    for name, r in (("brows", Hr.brows(sk, p, rng)), *([("beard", Hr.beard(sk, p, rng, lambda P: Sk.beard_zone(P * [1, 1, 1], dict(lip=np.linalg.norm(P - Sk.L[62], axis=-1) - .02)) ** (3 if p.get("fine_beard") else 1) , p["beard_len"], p.get("beard_n", 2600), lod))] if p.get("beard_len") else [])):
        parts[name] = Part(pos=r["pos"], nor=r["nor"], uv=slot(r["uv"], "fine"), faces=r["quads"].tolist(), kind="hair", src=r["tie"])
    moves = {key: shape(key) * k * (1 - rest.get(key, 0)) for key in ARKIT}
    for c, R, lids, lining in balls:  # a shape moves in a straight line and the eye is round: a closed lid must end up on the ball too
        for key in ("eyeBlinkLeft", "eyeBlinkRight", "eyeSquintLeft", "eyeSquintRight"):
            to = co[lids] + moves[key][lids] - c
            r = np.linalg.norm(to, axis=1)
            put = (r < R) & (to[:, 0] > 0) & (np.linalg.norm(moves[key][lids], axis=1) > 1e-5)
            moves[key][lids[put]] = c + to[put] / r[put][:, None] * R - co[lids[put]]
        for m in moves.values():
            m[lining] = 0
    return p, parts, moves, co, centres, k


def sheet(p, co, scale=1.0):
    """The person's texture sheet: colour with alpha, and normal xy + roughness."""
    from PIL import Image
    n = int(SIZE * scale)
    rng = np.random.default_rng(p["seed"] + 100)
    C, N = np.zeros((n, n, 4), np.float32), np.zeros((n, n, 3), np.float32)
    N[..., :2], N[..., 2], C[..., 3] = .5, .5, 1

    def put(name, color, normal=None, rough=.5, alpha=1.0):
        x, y, w, h = [int(v * scale) for v in SLOT[name]]

        def fit(a):
            a = np.asarray(a, np.float32)
            if a.shape[:2] == (h, w):
                return a
            if a.ndim == 2:
                return np.asarray(Image.fromarray(a, "F").resize((w, h), Image.BOX))
            return np.stack([np.asarray(Image.fromarray(a[..., k].copy(), "F").resize((w, h), Image.BOX)) for k in range(a.shape[2])], -1)
        C[y:y + h, x:x + w, :3] = fit(color)
        C[y:y + h, x:x + w, 3] = alpha if np.isscalar(alpha) else fit(alpha)
        if normal is not None:
            N[y:y + h, x:x + w, :2] = fit(normal[..., :2]) * .5 + .5
        N[y:y + h, x:x + w, 2] = rough if np.isscalar(rough) else fit(rough)
    zone = Hr.zone(Hr.STYLE_LINE[p["style"]], .009)
    for name, slot_ in (("face", "face"), ("head", "back")):
        r = Sk.paint(p, co, name, int(SLOT[slot_][2] * scale), zone)
        put(slot_, r["color"], r["normal"], r["rough"])
    put("eye", Sk.SRGB(E.paint(512, p["iris"], rng, p["age"]) * [[[p.get("white", 1)]]]), rough=.28)
    m = 256
    nz = lambda s: gaussian_filter(rng.random((m, m)), s, mode="wrap")
    unit = lambda a: (a - a.min()) / (a.max() - a.min())
    pink = np.array([.40, .135, .125]) * (.75 + .5 * unit(nz(5)))[..., None]
    put("gums", Sk.SRGB(pink), rough=.28)
    put("tongue", Sk.SRGB(np.array([.36, .13, .12]) * (.7 + .5 * unit(nz(2)))[..., None]), rough=.42)
    old = np.clip((p["age"] - 15) / 60, 0, 1)
    put("teeth", Sk.SRGB(np.array([.74, .69, .60 - .10 * old]) * (.86 + .22 * unit(nz(6)))[..., None] * (1 - .10 * old)), rough=.18)
    tone = Sk.LIN(np.array(p["hair"]) / 255)
    from hair import strand_tile
    c, a = strand_tile(1024, tone, rng, p.get("wave", 0), p.get("grey", 0))
    put("hair", Sk.SRGB(np.clip(c, 0, 1)), rough=.52, alpha=a)
    # Brows and beards: short single hairs, some of them grey
    w, h = 1536, 512
    a, c = np.zeros((h, w)), np.ones((h, w))
    fit = bool(p.get("lead"))
    for _ in range(70 if fit else 84):
        x0, ln, bend, th = rng.random() * w, rng.uniform(.5, .95), rng.normal(0, 26), rng.uniform(4.5, 7.5) if fit else rng.uniform(7, 11)
        tint = rng.uniform(.6, 1.35) * (rng.uniform(2.5, 4.5) if rng.random() < p.get("grey", 0) else 1)
        s = np.linspace(0, 1, 800)
        X, Y = x0 + bend * s ** 1.5, s * ln * (h - 1)
        for o in range(-7, 8):
            j = np.floor(X).astype(int) + o
            k = np.clip(th * (1 - s) ** .5 * .5 + .4 - np.abs(j + .5 - X), 0, 1)
            y, j = Y.astype(int), j % w
            c[y, j] = np.where(k > a[y, j] * .8, np.where(k > 0, tint, c[y, j]), c[y, j])
            a[y, j] = np.maximum(a[y, j], k)
    put("fine", Sk.SRGB(np.clip((Sk.LIN(np.array(p["brow_tone"]) / 255) if "brow_tone" in p else tone * (1.7 if p.get("lead") else 1)) * c[..., None], 0, 1)), rough=.52, alpha=a)
    # Lashes: thin, tapering, curved apart in small groups
    w, h = 1024, 256
    a = np.zeros((h, w))
    for _ in range(330):
        x0, ln, bend, th = rng.random() * w, rng.uniform(.55, .96), rng.normal(0, 9), rng.uniform(2.6, 4.2)
        s = np.linspace(0, 1, 420)
        X, Y = x0 + bend * s ** 1.6, h - 1 - s * ln * h
        for o in range(-3, 4):
            j = np.floor(X).astype(int) + o
            k = np.clip(th * (1 - s) ** .55 * .5 + .4 - np.abs(j + .5 - X), 0, 1)
            a[Y.astype(int), j % w] = np.maximum(a[Y.astype(int), j % w], k)
    put("lash", np.ones((h, w, 3)) * Sk.SRGB(np.minimum(tone * (.25 if p["age"] > 15 else .7), .02) + .004), rough=.5, alpha=np.asarray(Image.fromarray((a * 255).astype("u1")).resize((512, 256), Image.BOX)) / 255.0)
    return C, N


# ------------------------------------------------------------------ looking at it
def smooth_normals(co):
    """Normals of the whole head at once, so the face and the back of the head meet without a line."""
    out = np.zeros_like(co)
    for f in ("M_Face", "M_BackHead", "M_GumsTongue", "M_Teeth"):
        T = triangles(f)
        n = np.cross(co[T[:, 1]] - co[T[:, 0]], co[T[:, 2]] - co[T[:, 0]])
        for k in range(3):
            np.add.at(out, T[:, k], n)
    return Hr.unit(out)


_tri = {}


def triangles(m):
    if m not in _tri:
        _tri[m] = np.array([(f[0, 0], f[k, 0], f[k + 1, 0]) for f in B.faces(m) for k in range(1, len(f) - 1)])
    return _tri[m]


def scene_head(who, x=0, turn=0.0, mood=None, maps=None, got=None, gaze=(0, 0), extra=None, still=False):
    import bpy
    p, parts, moves, co, centres, k = got
    global SCATTER
    SCATTER = .0018 if p["skin"] in ("brown", "deep") else .0032
    root = bpy.data.objects.new(who, None)
    bpy.context.scene.collection.objects.link(root)
    M = materials(maps)
    if extra is not None:
        M2 = materials(extra)
        M |= dict(skin2=M2["skin"], cloth=M2["cloth"], shoe=M2["cloth"], trim=M2["trim"], cape=M2["cape"])
    a, b = parts["face"], parts["back"]
    parts = {k: v for k, v in parts.items() if k not in ("face", "back")}
    parts["skin"] = Part(pos=np.concatenate((a["pos"], b["pos"])), nor=None, uv=np.concatenate((a["uv"], b["uv"])), src=np.concatenate((a["src"], b["src"])), kind="skin",
                         faces=a["faces"] + [[v + len(a["pos"]) for v in f] for f in b["faces"]])
    for name, q in parts.items():
        pos = q["pos"].copy()
        if mood and "src" in q and not still:
            for key, v in mood.items():
                pos += moves[key][q["src"]] * v
        if "bone" in q and not still:
            c = centres[q["bone"][-1]]
            a, b = gaze[0] * .5, gaze[1] * .4
            R = np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]) @ np.array([[np.cos(b), 0, -np.sin(b)], [0, 1, 0], [np.sin(b), 0, np.cos(b)]])
            pos = (pos - c) @ R.T + c
        me = bpy.data.meshes.new(name)
        me.from_pydata(pos.tolist(), [], q["faces"])
        loops = np.concatenate([np.asarray(f) for f in q["faces"]])
        me.uv_layers.new().data.foreach_set("uv", q["uv"][loops].ravel())
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        if q["nor"] is not None:
            me.normals_split_custom_set_from_vertices(q["nor"].tolist())
        me.materials.append(M[q["kind"]])
        o = bpy.data.objects.new(name, me)
        o.parent = root
        if q["kind"] in ("skin", "eye", "mouth", "skin2", "cloth", "shoe", "cape", "trim"):  # the same surface points, joined, so shading has no seams
            w = o.modifiers.new("w", "WELD")
            w.merge_threshold = 2e-6
        o.visible_shadow = q["kind"] not in ("wet", "shade")
        bpy.context.scene.collection.objects.link(o)
    root.location.y, root.rotation_euler.z = x, turn
    return root


SCATTER = .0032


def hexes(bpy, w=64, h=111):
    """One repeat of a hexagon mesh as a height picture."""
    y, x = np.mgrid[:h, :w]
    p = np.stack(((x + .5) / w, (y + .5) / h * 1.7321), -1)
    d = np.min([np.maximum(np.abs(q[..., 0]), np.abs(q[..., 0]) * .5 + np.abs(q[..., 1]) * .866) for q in [p - np.array(c) for c in ((0, 0), (1, 0), (0, 1.7321), (1, 1.7321), (.5, .866))]], 0)
    a = 1 - Sk.ss(.34, .48, d)
    im = bpy.data.images.new("hex", w, h, float_buffer=True)
    im.colorspace_settings.name = "Non-Color"
    im.pixels.foreach_set(np.repeat(a[..., None], 4, 2).astype(np.float32).ravel())
    im.pack()
    return im


def materials(maps):
    import bpy
    C, N = maps
    ims = []
    for name, a, cs in (("C", C, "sRGB"), ("N", N, "Non-Color")):
        im = bpy.data.images.new(name, a.shape[1], a.shape[0], alpha=True, float_buffer=False)
        im.colorspace_settings.name = cs
        im.alpha_mode = "CHANNEL_PACKED"
        px = np.ones((*a.shape[:2], 4), np.float32)
        px[..., :a.shape[2]] = a
        im.pixels.foreach_set(px[::-1].ravel())
        im.pack()
        ims.append(im)
    out = {}
    for kind in ("skin", "cloth", "mouth", "eye", "hair", "lash", "wet", "shade", "trim", "cape"):
        m = out[kind] = bpy.data.materials.new(kind)
        m.use_nodes = True
        t = m.node_tree
        n, l = t.nodes, t.links
        b = n["Principled BSDF"]
        if kind == "wet":
            g, tr, mx, fr = n.new("ShaderNodeBsdfGlossy"), n.new("ShaderNodeBsdfTransparent"), n.new("ShaderNodeMixShader"), n.new("ShaderNodeFresnel")
            g.inputs["Roughness"].default_value = .02
            fr.inputs["IOR"].default_value = 1.16  # the open sky is a softer mirror than the one in this empty studio
            l.new(fr.outputs[0], mx.inputs[0])
            l.new(tr.outputs[0], mx.inputs[1])
            l.new(g.outputs[0], mx.inputs[2])
            l.new(mx.outputs[0], n["Material Output"].inputs[0])
            continue
        if kind == "shade":
            tr, em, mx, uv, sp, rp = [n.new("ShaderNode" + k) for k in ("BsdfTransparent", "BsdfDiffuse", "MixShader", "UVMap", "SeparateXYZ", "ValToRGB")]
            em.inputs[0].default_value = (.05, .015, .01, 1)
            l.new(uv.outputs[0], sp.inputs[0])
            l.new(sp.outputs[1], rp.inputs[0])
            e = rp.color_ramp.elements
            e[0].position, e[0].color, e[1].position, e[1].color = 0, (.0, .0, .0, 1), 1, (0, 0, 0, 1)
            q = e.new(.5)
            q.color = (0, 0, 0, 1)
            l.new(rp.outputs[0], mx.inputs[0])
            l.new(tr.outputs[0], mx.inputs[1])
            l.new(em.outputs[0], mx.inputs[2])
            l.new(mx.outputs[0], n["Material Output"].inputs[0])
            continue
        tx, tn, sp, cb, nm = [n.new("ShaderNode" + k) for k in ("TexImage", "TexImage", "SeparateColor", "CombineColor", "NormalMap")]
        tx.image, tn.image = ims
        l.new(tx.outputs[0], b.inputs["Base Color"])
        l.new(tn.outputs[0], sp.inputs[0])
        l.new(sp.outputs[2], b.inputs["Roughness"])
        l.new(sp.outputs[0], cb.inputs[0])
        l.new(sp.outputs[1], cb.inputs[1])
        cb.inputs[2].default_value = 1
        if kind == "cape":  # plum outside, grey inside
            b.inputs["Sheen Weight"].default_value = .12
        if kind == "trim":
            b.inputs["Specular IOR Level"].default_value = .7
            b.inputs["Metallic"].default_value = .15
            b.inputs["Emission Color"].default_value = (.24, .55, .60, 1)
            b.inputs["Emission Strength"].default_value = .06
        if kind in ("skin", "cloth", "cape"):
            l.new(cb.outputs[0], nm.inputs["Color"])
            l.new(nm.outputs[0], b.inputs["Normal"])
        if kind in ("cloth", "cape"):  # hexagon knit, 2.6 mm across, finer than the sheet can hold
            hx = bpy.data.images.get("hex") or hexes(bpy)
            uv, mp, ht, bm = [n.new("ShaderNode" + k) for k in ("UVMap", "Mapping", "TexImage", "Bump")]
            ht.image = hx
            mp.inputs["Scale"].default_value = (560, 560 / 1.7321, 1)
            l.new(uv.outputs[0], mp.inputs[0])
            l.new(mp.outputs[0], ht.inputs[0])
            l.new(ht.outputs[0], bm.inputs["Height"])
            bm.inputs["Strength"].default_value = .35
            bm.inputs["Distance"].default_value = .0004
            l.new(nm.outputs[0], bm.inputs["Normal"])
            l.new(bm.outputs[0], b.inputs["Normal"])
        if kind == "cloth":
            b.inputs["Sheen Weight"].default_value = .10
            b.inputs["Sheen Roughness"].default_value = .5
        if kind == "skin":
            b.subsurface_method = "RANDOM_WALK_SKIN"
            b.inputs["Subsurface Weight"].default_value = 1
            b.inputs["Subsurface Radius"].default_value = (1, .32, .16)
            b.inputs["Subsurface Scale"].default_value = SCATTER
            b.inputs["Specular IOR Level"].default_value = .42
        if kind in ("hair", "lash"):
            l.new(tx.outputs[1], b.inputs["Alpha"])
            b.inputs["Specular IOR Level"].default_value = .22
            if kind == "hair":  # the shine runs across the strands
                b.inputs["Specular IOR Level"].default_value = .34
                b.inputs["Roughness"].default_value = .50
                b.inputs["Anisotropic"].default_value = .85
                tg = n.new("ShaderNodeTangent")
                tg.direction_type = "UV_MAP"
                l.new(tg.outputs[0], b.inputs["Tangent"])
                l.remove(b.inputs["Roughness"].links[0])
        if kind in ("eye", "mouth"):
            b.inputs["Subsurface Weight"].default_value = .3
            b.inputs["Subsurface Scale"].default_value = .002
            b.inputs["Coat Weight"].default_value = .6 if kind == "mouth" else 0
            b.inputs["Specular IOR Level"].default_value = .2 if kind == "eye" else .5
    return out


def studio(w, h, at, to, lens, samples, exposure=0.0, wide=False):
    """One soft warm key from the side, a cool rim, low fill: the light of the reference portraits."""
    import bpy
    from mathutils import Vector
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.transparent_max_bounces = samples, True, 40
    sc.cycles.max_bounces = 5
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.view_settings.view_transform, sc.view_settings.exposure = "AgX", exposure
    try:
        sc.view_settings.look = "AgX - Medium High Contrast"
    except TypeError:
        pass

    def lamp(p, e, size, c):
        d = bpy.data.lights.new("l", "AREA")
        d.energy, d.size, d.color = e, size, c
        o = bpy.data.objects.new("l", d)
        o.location = p
        o.rotation_euler = (Vector(to) - Vector(p)).to_track_quat("-Z", "Y").to_euler()
        sc.collection.objects.link(o)
    if wide:
        lamp((3.2, 2.6, 3.2), 420, 1.2, (1, .92, .82))
        lamp((3.4, -3.4, 1.2), 70, 2.5, (.72, .84, 1))
        lamp((-2.6, -1.6, 2.6), 260, 1.0, (.8, .9, 1))
    k = 0 if wide else 1
    lamp((1.05, .95, .55), 17 * k, .55, (1, .90, .78))
    lamp((1.1, -1.2, .1), 3.0 * k, 1.2, (.70, .82, 1))
    lamp((-.9, -.75, .55), 15 * k, .45, (.75, .87, 1))
    W = bpy.data.worlds.new("w")
    sc.world = W
    W.use_nodes = True
    W.node_tree.nodes["Background"].inputs[0].default_value = (.030, .032, .038, 1)
    c = bpy.data.cameras.new("c")
    c.lens, c.clip_start = lens, .01
    o = bpy.data.objects.new("c", c)
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    sc.collection.objects.link(o)
    sc.camera = o


def look(out, who, height=900, samples=48, close=0):
    import bpy
    import time
    t0 = time.time()
    got = person_head(who)
    print("head", time.time() - t0)
    f = os.path.join(out, who + "_maps.npz")
    maps = sheet(got[0], got[3])
    np.savez(f, C=maps[0], N=maps[1])
    print("maps", time.time() - t0)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    talk = dict(jawOpen=.28, mouthSmileLeft=.55, mouthSmileRight=.5, mouthUpperUpLeft=.25, mouthUpperUpRight=.25, browInnerUp=.4, cheekSquintLeft=.4, cheekSquintRight=.4, eyeSquintLeft=.15, eyeSquintRight=.15)
    if close:
        scene_head(who, 0, -.25, None, maps, got)
        studio(height, height, (1.0, 0, .0), (0, 0, -.012), 150, samples)
        bpy.context.scene.render.filepath = os.path.join(out, who + "_close.png")
        bpy.ops.render.render(write_still=True)
        return
    scene_head(who, -.27, 0, None, maps, got)
    scene_head(who, 0, -.72, None, maps, got, (.25, 0))
    scene_head(who, .27, .35, talk, maps, got, (-.2, 0))
    studio(height * 9 // 5, height * 4 // 5, (2.6, 0, .0), (0, 0, -.015), 112, samples)
    bpy.context.scene.render.filepath = os.path.join(out, who + ".png")
    bpy.ops.render.render(write_still=True)


def whole(out, who, height=1000, samples=16):
    """The person dressed, front, three-quarter and back, and a head-and-shoulders view."""
    import bpy
    import body
    bpy.ops.wm.read_factory_settings(use_empty=True)
    got = person_head(who)
    maps = sheet(got[0], got[3], .5)
    parts, J, _ = body.dress(got[0], who, got)
    cl = body.sheet(got[0])
    got = (got[0], {**got[1], **parts}, got[2], got[3], got[4], got[5])
    print("joints", {k: [round(float(a), 3) for a in v] for k, v in J.items()})
    for x, turn in ((-1.05, 0), (0, -.75), (1.05, 2.6)):
        scene_head(who, x, turn, None, maps, got, extra=cl, still=True)
    e = J["eyes"]
    h = got[0]["h"]
    studio(height * 3 // 2, height, (9, 0, h * .62), (0, 0, h * .5), 118 / (h / 1.8) , samples, .5, wide=True)
    bpy.context.scene.render.filepath = os.path.join(out, who + "_body.png")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__" and sys.argv[1] == "look":
    look(sys.argv[2], sys.argv[3], *[int(v) for v in sys.argv[4:]])
if __name__ == "__main__" and sys.argv[1] == "whole":
    whole(sys.argv[2], sys.argv[3], *[int(v) for v in sys.argv[4:]])
