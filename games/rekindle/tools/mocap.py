"""Real motion for Rekindle. Reads the commercial-safe packs, retargets them onto Micah, Nadia and Crane, adds the signature moves, and writes one GLB clip library for each rig.

blender 5.3.1 python: python -I tools/mocap.py PACKS   (PACKS holds q/ Quaternius, u/ Quaternius 2, k/ KayKit, c/ CMU BVH; addresses in mocap/SOURCES.md)

Everything is worked out in the game's own axes: x forward, y up, z to the right. A pose is a row of channels (see CH), the same numbers src/people.js poses a body with.
"""
import bpy, sys, os, gzip, json, math, struct
import numpy as np
PACKS = os.path.abspath(sys.argv[1]); HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); OUT = os.path.join(ROOT, 'mocap'); FPS = 30
RIGS = ['MICAH', 'NADIA', 'CRANE']; C = np.array([[0, -1, 0], [0, 0, 1], [-1, 0, 0]], float)  # Blender (facing -Y) to game
CH = [(k, 3) for k in ('hip', 'turn', 'chest', 'head', 'hl', 'hr', 'el', 'er', 'fl', 'fr')] + [('tl', 1), ('tr', 1), ('kl', 3), ('kr', 3), ('gl', 1), ('gr', 1), ('root', 2)]
AT = {}; n = 0
for k, w in CH: AT[k] = slice(n, n + w); n += w
WIDE = n

# ---- the names each pack gives its bones
def lr(f): return {s: f(s) for s in 'LR'}
MAPS = {
    'q': dict(hips='DEF-hips', chest='DEF-spine.003', head='DEF-head', upper=lr(lambda s: f'DEF-upper_arm.{s}'), fore=lr(lambda s: f'DEF-forearm.{s}'), hand=lr(lambda s: f'DEF-hand.{s}'), thigh=lr(lambda s: f'DEF-thigh.{s}'), shin=lr(lambda s: f'DEF-shin.{s}'), foot=lr(lambda s: f'DEF-foot.{s}'), fing=lr(lambda s: f'DEF-f_middle.02.{s}')),
    'k': dict(hips='hips', chest='chest', head='head', upper=lr(lambda s: f'upperarm.{s.lower()}'), fore=lr(lambda s: f'lowerarm.{s.lower()}'), hand=lr(lambda s: f'wrist.{s.lower()}'), thigh=lr(lambda s: f'upperleg.{s.lower()}'), shin=lr(lambda s: f'lowerleg.{s.lower()}'), foot=lr(lambda s: f'foot.{s.lower()}'), fing=None),
    'u': dict(hips='pelvis', chest='spine_03', head='Head', **{a: {'L': b + '_l', 'R': b + '_r'} for a, b in dict(upper='upperarm', fore='lowerarm', hand='hand', thigh='thigh', shin='calf', foot='foot', fing='middle_02').items()}),
    'c': dict(hips='Hips', chest='Spine1', head='Head', **{a: {'L': 'Left' + b, 'R': 'Right' + b} for a, b in dict(upper='Arm', fore='ForeArm', hand='Hand', thigh='UpLeg', shin='Leg', foot='Foot').items()}, fing=None),
}

def rig(who):
    b = gzip.decompress(open(f'{ROOT}/assets/{who}.bin', 'rb').read()); size = struct.unpack_from('<I', b)[0]; r = json.loads(b[4:4 + size])['rig']
    return dict(name=who, h=r['height'], J={k: np.array(v, float) for k, v in r['joints'].items()})

# ---- small maths
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def ry(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def euler(r): return ry(r[1]) @ rx(r[0]) @ rz(-r[2])
def angles(R): return np.array([math.asin(max(-1, min(1, -R[1, 2]))), math.atan2(R[0, 2], R[2, 2]), -math.atan2(R[1, 0], R[1, 1])])
def frame(along, front):
    y = unit(along); z = np.cross(front, y); z = np.cross([0, 0, 1], y) if z @ z < 1e-9 else z; z = unit(z); return np.stack([np.cross(y, z), y, z], 1)
def quat(R):
    from mathutils import Matrix
    return np.array(Matrix(R).to_quaternion())
def smooth(x, s):
    if s <= 0: return x
    r = int(3 * s) + 1; k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum(); p = np.pad(x, ((r, r), (0, 0)), 'edge'); return np.stack([np.convolve(p[:, i], k, 'valid') for i in range(x.shape[1])], 1)

# ---- reading a pack
class Pack:
    def __init__(self, kind, path):
        bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; self.kind = kind; self.map = MAPS[kind]; s.render.fps = FPS
        if kind == 'c': bpy.ops.import_anim.bvh(filepath=path, use_fps_scale=False, update_scene_fps=False, update_scene_duration=False); self.arm = bpy.context.object; self.step = 120 / FPS
        else: bpy.ops.import_scene.gltf(filepath=path); self.arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); self.step = 1
        self.last = int(max(a.frame_range[1] for a in bpy.data.actions)) if kind == 'c' else 0
        if kind == 'c': self.ref = self.grab([1])
        else: self.ref = self.clip('A_TPose' if kind in 'qu' else 'T-Pose', only=1)
    def names(self): m = self.map; return [m['hips'], m['chest'], m['head']] + [m[k][s] for k in ('upper', 'fore', 'hand', 'thigh', 'shin', 'foot') for s in 'LR'] + ([m['fing'][s] for s in 'LR'] if m['fing'] else [])
    def grab(self, frames):
        s = bpy.context.scene; o = {n: (np.zeros((len(frames), 3, 3)), np.zeros((len(frames), 3))) for n in self.names()}; M = np.array(self.arm.matrix_world)
        for i, f in enumerate(frames):
            s.frame_set(int(f), subframe=f - int(f))
            for n, (R, p) in o.items(): m = M @ np.array(self.arm.pose.bones[n].matrix); R[i] = C @ unit(m[:3, :3].T).T; p[i] = C @ m[:3, 3]
        return o
    def clip(self, name, only=0):
        a = bpy.data.actions[name]; d = self.arm.animation_data or self.arm.animation_data_create()
        for t in d.nla_tracks: t.mute = True
        d.action = a
        if a.slots: d.action_slot = a.slots[0]
        lo, hi = a.frame_range; return self.grab([lo] if only else np.arange(lo, hi + .01, self.step))
    def span(self, a, b): return self.grab(np.arange(max(2, a), min(self.last, b) + .01, self.step))  # frame 1 is the T-pose the converter added

def channels(P, d, R, keep='stay', heading=None, soft=0, floor=None):
    """One clip on one body: directions of the limbs are kept, lengths are the new body's, places scale with the legs."""
    m, J, h, ref = P.map, R['J'], R['h'], P.ref; N = len(d[m['hips']][1]); X = np.array([1., 0, 0])
    pos = lambda n: d[n][1]; T = lambda n: ref[n][1][0]; turn = lambda n: d[n][0] @ ref[n][0][0].T  # how far a bone has turned since the T-pose
    th = lambda n: .5 * (pos(m[n]['L']) + pos(m[n]['R'])); legs = lambda q: np.mean([np.linalg.norm(q(m['thigh'][s]) - q(m['shin'][s])) + np.linalg.norm(q(m['shin'][s]) - q(m['foot'][s])) for s in 'LR'])
    mine = np.mean([np.linalg.norm(J['hip' + s] - J['knee' + s]) + np.linalg.norm(J['knee' + s] - J['foot' + s]) for s in 'LR']); k = mine / legs(T)
    ank = np.stack([pos(m['foot'][s]) for s in 'LR'], 1); low = floor if floor is not None else (np.percentile(ank[:, :, 1].min(1), 4) if P.kind == 'c' else min(T(m['foot'][s])[1] for s in 'LR'))
    hips = th('thigh'); go = hips[-1] - hips[0]
    if heading == 'travel': yaw = math.atan2(-go[2], go[0])
    elif heading == 'chest': f = (turn(m['chest']) @ X).mean(0); yaw = math.atan2(-f[2], f[0])
    elif heading is not None: yaw = heading
    else: yaw = 0
    U = ry(-yaw); t = np.arange(N) / max(1, N - 1); base = hips.copy(); base[:, 1] = 0
    if keep == 'line': c = np.polyfit(t, base, 1); path = np.outer(t, c[0]) + c[1]
    elif keep == 'follow': path = smooth(base, 2.2)
    elif keep == 'mean': path = np.repeat(base.mean(0)[None], N, 0)
    else: path = np.repeat(base[:1], N, 0)
    o = np.zeros((N, WIDE)); put = lambda n, v: o.__setitem__((slice(None), AT[n]), v)
    root = (path - path[0]) @ U.T * k / h; put('root', root[:, [0, 2]])
    hip = (hips - path) @ U.T * k; hip[:, 1] = (hips[:, 1] - low) * k + J['footL'][1] + J['hip'][1] - J['hipL'][1] - J['hip'][1]; put('hip', hip / h)
    W = lambda n: U @ turn(n) @ U.T if False else U @ turn(n)
    qh, qc, qd = W(m['hips']), W(m['chest']), W(m['head'])
    put('turn', np.unwrap(np.array([angles(r) for r in qh]), axis=0)); put('chest', np.array([angles(a.T @ b) for a, b in zip(qh, qc)])); put('head', np.array([angles(a.T @ b) for a, b in zip(qc, qd)]))
    for s in 'LR':
        l = s.lower(); a, b, w = (pos(m[n][s]) @ U.T for n in ('upper', 'fore', 'hand')); ua, fa = np.linalg.norm(J['shoulder' + s] - J['elbow' + s]), np.linalg.norm(J['elbow' + s] - J['wrist' + s])
        u, f = unit(b - a), unit(w - b); hand = u * ua + f * fa; line = unit(hand); out = u * ua - line * np.sum(u * ua * line, 1, keepdims=True); hint = out / ua * 1.6 + .18 * (W(m['upper'][s]) @ -X)
        into = lambda v: np.einsum('nji,nj->ni', qc, v); put('h' + l, into(hand) / h); put('e' + l, into(unit(hint)))
        th_, sh, ft = (pos(m[n][s]) @ U.T for n in ('thigh', 'shin', 'foot')); p = (ft - path @ U.T) * k; p[:, 1] = (ank[:, 'LR'.index(s), 1] - low) * k; under = np.array([J['hip' + s][0], 0, J['hip' + s][2] * 1.05]); put('f' + l, (p - under) / h)
        A, B = unit(sh - th_), unit(ft - sh); line = unit(ft - th_); bend = (sh - th_) - line * np.sum((sh - th_) * line, 1, keepdims=True); kn = bend / np.linalg.norm(sh - th_, axis=1, keepdims=True) * 1.4 + .22 * (W(m['thigh'][s]) @ X)
        back = np.array([ry(-.7 * v) for v in o[:, AT['turn']][:, 1]]); put('k' + l, unit(np.einsum('nij,nj->ni', back, kn)))
        toe = W(m['foot'][s]) @ X; put('t' + l, -np.arcsin(np.clip(toe[:, 1], -1, 1))[:, None])
        g = np.full(N, .34)
        if m['fing']: q = np.array([quat(x.T @ y) for x, y in zip(turn(m['hand'][s]), turn(m['fing'][s]))]); g = np.clip(2 * np.arccos(np.clip(np.abs(q[:, 0]), 0, 1)) / 2.6, 0, 1)
        put('g' + l, g[:, None])
    return smooth(o, soft)

# ---- shaping clips
def loop(o):  # the end meets the start: the difference is spread over the whole cycle
    t = np.linspace(0, 1, len(o))[:, None]; d = o[-1] - o[0]; d[AT['root']] = 0; return o - d * (t - .5)
def resample(o, n): t = np.linspace(0, len(o) - 1, n); i = np.minimum(t.astype(int), len(o) - 2); f = (t - i)[:, None]; return o[i] * (1 - f) + o[i + 1] * f
def lead(o):  # start a stride with the left foot furthest forward, as the game counts it
    b = o[:-1].copy(); k = int(np.argmax(b[:, AT['fl']][:, 0])); r = b[:, AT['root']].copy(); b = np.roll(b, -k, 0); b[:, AT['root']] = r; b = np.vstack([b, b[:1]]); b[-1, AT['root']] = o[-1, AT['root']]; return b
def stride(o, h):  # how far one cycle really carries him, from the foot that is on the ground
    v = []
    for f, t in (('fl', 'tl'), ('fr', 'tr')): p = o[:, AT[f]]; s = np.diff(p[:, 0]); y = .5 * (p[1:, 1] + p[:-1, 1]); on = (y < y.min() + .022) & (s < 0); v += list(-s[on]) if on.any() else [-s.min()]
    return float(np.median(v) * (len(o) - 1) * h)

def pose(**k):
    base = dict(hip=[0, 0, 0], turn=[0, 0, 0], chest=[0, 0, .03], head=[0, 0, 0], hl=[.03, -.395, -.055], hr=[.03, -.395, .055], el=[-.45, 0, -.5], er=[-.45, 0, .5], fl=[.012, 0, -.012], fr=[-.02, 0, .014], tl=[0], tr=[0], kl=[1, 0, -.2], kr=[1, 0, .22], gl=[.34], gr=[.34], root=[0, 0]); o = np.zeros(WIDE)
    for n, v in {**base, **k}.items(): o[AT[n]] = v
    return o
def timeline(keys, end):  # [(seconds, pose, ease)]: ease 'snap' arrives quickly and settles
    n = int(round(end * FPS)) + 1; o = np.zeros((n, WIDE))
    for i in range(n):
        t = i / FPS; j = max(q for q in range(len(keys)) if keys[q][0] <= t + 1e-6)
        if j == len(keys) - 1: o[i] = keys[-1][1]; continue
        a, b = keys[j], keys[j + 1]; u = (t - a[0]) / (b[0] - a[0]); e = b[2] if len(b) > 2 else 'soft'; u = {'soft': u * u * (3 - 2 * u), 'snap': 1 - (1 - u) ** 4, 'fall': u * u, 'push': u ** 1.6 * (2.6 - 1.6 * u) if u < 1 else 1}[e]; o[i] = a[1] + (b[1] - a[1]) * u
    return o
def breathe(o, life, amount=1, closed=True):
    """The small shifts of a real person standing (CMU 140_07), laid over an authored pose. The feet stay where they are."""
    n = len(o); q = resample(life, n); q = loop(q) if closed else q; q = q - q.mean(0)
    for c in ('hip', 'turn', 'chest', 'head'): g = np.array([1, .4, 1.]) if c == 'hip' else np.ones(3); o[:, AT[c]] += q[:, AT[c]] * amount * g * (.6 if c == 'head' else 1)
    for c in ('hl', 'hr'): o[:, AT[c]] += q[:, AT[c]] * amount * .35
    return o

def signature(life):
    """Yahya's own moves, written as poses. The library clips above lend only their timing and the way a body shifts its weight."""
    J = {}; al = dict(hip=[.012, -.022, 0], turn=[0, .10, .07], chest=[0, -.06, .09], hl=[.075, -.365, -.085], hr=[.065, -.37, .085], el=[-.8, .05, -.6], er=[-.8, .05, .6], fl=[.075, 0, -.02], fr=[-.075, .006, .03], tr=[.12], kl=[1, 0, -.22], kr=[1, 0, .35], gl=[.5], gr=[.5])
    A = pose(**al, head=[0, 0, -.10]); L = pose(**{**al, 'chest': [0, .10, .09], 'hip': [.012, -.026, -.006]}, head=[.03, .80, -.08]); R = pose(**{**al, 'chest': [0, -.24, .09], 'hip': [.012, -.026, .006]}, head=[-.03, -.82, -.08]); L2 = pose(**{**al, 'chest': [0, .04, .09]}, head=[0, .45, -.10])
    J['idle_alert'] = breathe(timeline([(0, A), (1.5, A), (1.72, L, 'snap'), (2.5, L), (2.76, R, 'snap'), (3.7, R), (3.95, L2, 'snap'), (4.4, L2), (5.1, A), (6.4, A)], 6.4), life, .7)
    a, b = pose(hip=[0, -.008, .012], turn=[.02, .03, 0], chest=[-.03, -.03, .02], fl=[.02, 0, -.02], fr=[-.015, 0, .02]), pose(hip=[0, -.010, -.012], turn=[-.02, -.03, 0], chest=[.03, .03, .03], fl=[.02, 0, -.02], fr=[-.015, 0, .02], head=[0, .08, .02])
    J['idle_loose'] = breathe(timeline([(0, a), (2.4, a), (3.6, b), (6.2, b), (7.4, a)], 7.4), life, 1.2)
    pk = dict(hr=[.055, -.270, .042], er=[-.75, -.05, .75], gr=[.55], hl=[.03, -.395, -.055]); a, b = pose(**pk, hip=[0, -.012, .018], turn=[.035, -.05, 0], chest=[-.05, .02, .01], fl=[.035, 0, -.03], fr=[-.02, 0, .012], kl=[1, 0, -.35]), pose(**pk, hip=[0, -.010, -.014], turn=[-.025, .02, 0], chest=[.03, 0, .02], fl=[.035, 0, -.03], fr=[-.02, 0, .012], kl=[1, 0, -.35], head=[0, .12, .04])
    J['idle_pocket'] = breathe(timeline([(0, a), (2.9, a), (4.0, b), (6.0, b), (7.2, a)], 7.2), life, 1.0)
    cr = dict(hl=[.088, -.165, .125], hr=[.112, -.138, -.118], el=[.35, -.7, -.62], er=[.42, -.7, .62], gl=[.42], gr=[.42], chest=[0, 0, -.02], fl=[.02, 0, -.035], fr=[-.01, 0, .035]); a, b = pose(**cr, hip=[0, -.010, .010], turn=[.02, .02, -.02]), pose(**{**cr, 'chest': [0, .05, .01]}, hip=[0, -.012, -.010], turn=[-.02, 0, -.02], head=[.05, -.10, .05])
    J['idle_crossed'] = breathe(timeline([(0, a), (2.6, a), (3.8, b), (5.6, b), (6.8, a)], 6.8), life, .7)
    hh = dict(hl=[.035, -.240, -.050], hr=[.035, -.240, .050], el=[-.45, 0, -1], er=[-.45, 0, 1], gl=[.5], gr=[.5], fl=[.03, 0, -.045], fr=[-.01, 0, .045], kl=[1, 0, -.3], kr=[1, 0, .3]); a, b = pose(**hh, hip=[0, -.012, .012], turn=[.03, 0, -.02], chest=[-.04, .03, -.02]), pose(**hh, hip=[0, -.012, -.010], turn=[-.02, .02, -.01], chest=[.03, -.04, .03], head=[0, -.14, .10])
    J['idle_hips'] = breathe(timeline([(0, a), (2.5, a), (3.6, b), (5.7, b), (6.8, a)], 6.8), life, .7)
    # the flying jump: a long diagonal, front arm out, back arm tucked at the hip
    fly = dict(hip=[0, 0, 0], turn=[-.10, .22, .86], chest=[0, .16, -.08], head=[.05, -.32, -.72], hr=[.085, .395, .02], er=[-.6, .2, .8], hl=[-.045, -.235, -.060], el=[-1, -.05, -.45], gl=[.95], gr=[.12], fl=[-.385, .200, .0], fr=[-.325, .165, .01], tl=[1.35], tr=[1.0], kl=[.7, -.7, -.1], kr=[.8, -.6, .1])
    a, b = pose(**fly), pose(**{**fly, 'turn': [-.06, .18, .90], 'fl': [-.395, .212, 0], 'fr': [-.335, .150, .01], 'hr': [.07, .398, .03]}); J['fly'] = timeline([(0, a), (.55, b), (1.1, a)], 1.1)
    reach = pose(hip=[0, -.03, 0], turn=[0, .1, .35], chest=[0, .05, .15], head=[0, -.1, -.35], hl=[.02, -.18, -.24], hr=[.22, -.05, .16], el=[-.6, -.4, -.7], er=[-.6, -.5, .6], fl=[.13, .04, -.03], fr=[-.05, .10, .03], tl=[-.05], tr=[.5])
    deep = pose(hip=[-.03, -.315, 0], turn=[.05, .20, .80], chest=[0, .10, .38], head=[0, -.20, -.78], hl=[.17, -.345, -.045], hr=[.20, -.335, .035], el=[-.55, .1, -.9], er=[-.55, .1, .9], gl=[.08], gr=[.08], fl=[.13, 0, -.055], fr=[-.17, .035, .055], tl=[.05], tr=[1.0], kl=[1, .15, -.55], kr=[1, -.25, .55])
    low = pose(hip=[-.02, -.330, 0], turn=[.05, .18, .92], chest=[0, .08, .36], head=[0, -.10, -.62], hl=[.17, -.325, -.05], hr=[.19, -.320, .045], el=[-.8, .3, -.9], er=[-.8, .3, .9], gl=[.06], gr=[.06], fl=[.13, 0, -.055], fr=[-.18, .04, .055], tl=[.05], tr=[1.0], kl=[1, .15, -.55], kr=[1, -.25, .55])
    push = pose(hip=[-.04, -.215, 0], turn=[.03, .12, .82], chest=[0, .04, .10], head=[0, -.05, -.55], hl=[.12, -.385, -.06], hr=[.13, -.385, .055], el=[-.9, 0, -.4], er=[-.9, 0, .4], gl=[.1], gr=[.1], fl=[.115, 0, -.05], fr=[-.15, .025, .05], tl=[0], tr=[.75], kl=[1, 0, -.42], kr=[1, 0, .42])
    # ---- flight, drawn by hand around the same silhouette. Nobody was captured flying: these are keyframes, not motion capture.
    def legs(a, near=.0, bent=.0, open_=.012):  # both legs trailing straight behind a body pitched forward by a; near/bent fold them a little
        x, y = -math.sin(a) * .484, .49 - math.cos(a) * .484; return dict(fl=[x + near * .15, y, -open_], fr=[x + near, y - bent, open_], tl=[a + .30], tr=[a + .15], kl=[math.cos(a) + .15, -math.sin(a), -.1], kr=[math.cos(a) + .15, -math.sin(a), .1])
    tuck = dict(hl=[-.035, -.262, -.058], el=[-1, -.05, -.45], gl=[.95]); point = dict(hr=[.075, .395, .015], er=[-.55, .15, .85], gr=[.95])
    hv = dict(hl=[.07, -.350, -.120], hr=[.07, -.345, .125], el=[-.8, .1, -.7], er=[-.8, .1, .7], gl=[.18], gr=[.18], fl=[.02, .030, -.012], fr=[-.055, .085, .012], tl=[.75], tr=[1.0], kl=[1, 0, -.15], kr=[1, 0, .2])
    a, b, c_ = pose(**hv, turn=[0, .04, .07], chest=[0, -.04, .02], hip=[0, .004, 0]), pose(**{**hv, 'hl': [.05, -.325, -.155], 'hr': [.085, -.33, .150], 'fr': [-.075, .105, .012]}, turn=[.03, .06, .10], chest=[-.03, -.05, .04], hip=[0, .016, .004]), pose(**{**hv, 'hl': [.085, -.345, -.135], 'fl': [.0, .042, -.012]}, turn=[-.03, .01, .06], chest=[.03, -.02, .02], hip=[0, -.004, -.004])
    J['fly_hover'] = breathe(timeline([(0, a), (1.0, b), (2.1, c_), (3.2, a)], 3.2), life, .5)
    fw = dict(**legs(1.22, .03, .02), **tuck, **point, chest=[0, .12, -.12], head=[.04, -.22, -.82]); a, b = pose(**fw, turn=[-.08, .16, 1.22]), pose(**{**fw, **legs(1.25, .05, .035), 'hr': [.06, .398, .025]}, turn=[-.04, .12, 1.25], hip=[0, .006, 0]); J['fly_forward'] = timeline([(0, a), (.8, b), (1.6, a)], 1.6)
    # cruising: a dart. Both arms swept back along the hips, legs together, chin up to see where he is going
    back = dict(hl=[-.050, -.380, -.085], hr=[-.050, -.380, .085], el=[-.9, .05, -.5], er=[-.9, .05, .5], gl=[.45], gr=[.45]); cz = dict(**legs(1.45, .0, .010, .008), **back, chest=[0, 0, -.13], head=[0, 0, -.92])
    a, b = pose(**cz, turn=[0, 0, 1.45]), pose(**{**cz, 'hl': [-.060, -.374, -.096], 'hr': [-.044, -.383, .080]}, turn=[.025, 0, 1.465], hip=[0, .005, 0]); J['fly_cruise'] = timeline([(0, a), (.7, b), (1.4, a)], 1.4); cruise = a
    for side, n in ((-1, 'fly_bank_l'), (1, 'fly_bank_r')):  # roll into the turn, look through it, the low arm opens like a wing
        k = dict(**legs(1.34, .035, .02), chest=[side * .16, -side * .14, -.10], head=[-side * .20, -side * .42, -.74]); arm = dict(back)
        if side < 0: arm.update(hl=[-.04, -.335, -.185], el=[-.9, .2, -.5], gl=[.25])
        else: arm.update(hr=[-.04, -.335, .185], er=[-.9, .2, .5], gr=[.25])
        a, b = pose(**k, **arm, turn=[side * .72, -side * .10, 1.34]), pose(**k, **arm, turn=[side * .80, -side * .12, 1.37], hip=[0, .008, 0]); J[n] = timeline([(0, a), (.6, b), (1.2, a)], 1.2)
    dv = dict(**legs(1.40, .0, .008, .006), hl=[-.055, -.385, -.065], hr=[-.055, -.385, .065], el=[-.9, 0, -.5], er=[-.9, 0, .5], gl=[.7], gr=[.7], chest=[0, 0, -.06], head=[0, 0, -.42]); a, b = pose(**dv, turn=[0, 0, 1.42]), pose(**{**dv, 'hl': [-.065, -.380, -.075], 'hr': [-.05, -.387, .06]}, turn=[.02, 0, 1.44]); J['fly_dive'] = timeline([(0, a), (.18, b), (.4, a)], .4)
    rear = pose(turn=[0, .05, -.34], chest=[0, 0, .10], head=[0, -.05, .20], hl=[.16, -.10, -.30], hr=[.18, -.09, .29], el=[-.5, -.6, -.6], er=[-.5, -.6, .6], gl=[.05], gr=[.05], fl=[.21, .06, -.03], fr=[.12, .12, .03], tl=[-.35], tr=[.05], kl=[1, .2, -.2], kr=[1, .2, .25]); J['fly_brake'] = timeline([(0, cruise), (.24, rear, 'snap'), (.42, rear), (1.0, J['fly_hover'][0])], 1.0)
    gath = pose(hip=[-.02, -.235, 0], turn=[0, .1, .62], chest=[0, 0, .32], head=[0, 0, -.55], hl=[-.10, -.33, -.11], hr=[.10, -.36, .06], el=[-1, .1, -.6], er=[-.7, .1, .7], gl=[.95], gr=[.95], fl=[.10, 0, -.045], fr=[-.12, .02, .05], tr=[.6], kl=[1, 0, -.4], kr=[1, 0, .4]); burst = pose(hip=[.01, .03, 0], turn=[-.04, .12, .16], chest=[0, .10, -.14], head=[0, -.08, -.36], **tuck, **point, fl=[-.04, .02, -.012], fr=[-.08, .07, .012], tl=[1.2], tr=[1.25]); J['fly_takeoff'] = timeline([(0, J['idle_alert'][0]), (.26, gath), (.36, gath), (.50, burst, 'snap'), (.78, burst), (1.10, pose(**fw, turn=[-.08, .16, 1.22]))], 1.1)
    # off a run: the last step loads one leg, it drives, the chest is thrown forward and the body flattens out behind the fist
    load = pose(hip=[.01, -.120, 0], turn=[.02, -.10, .34], chest=[0, -.10, .16], head=[0, .10, -.36], hl=[.16, -.24, -.09], hr=[-.12, -.29, .10], el=[-.7, -.5, -.5], er=[-.9, .1, .5], gl=[.7], gr=[.9], fl=[.10, 0, -.01], fr=[-.20, .10, .02], tr=[.9], kl=[1, 0, -.1], kr=[1, -.2, .15])
    drive = pose(hip=[.03, .02, 0], turn=[-.03, .10, .62], chest=[0, .10, -.04], head=[0, -.10, -.60], hl=[-.03, -.270, -.075], el=[-1, 0, -.5], gl=[.9], hr=[.20, .16, .05], er=[-.5, -.4, .7], gr=[.9], fl=[-.26, .05, -.01], fr=[.10, .20, .02], tl=[1.2], tr=[.4], kl=[1, -.3, -.1], kr=[1, .1, .15])
    J['fly_leap'] = timeline([(0, load), (.10, load), (.26, drive, 'snap'), (.52, pose(**fw, turn=[-.08, .16, 1.22])), (.80, pose(**fw, turn=[-.08, .16, 1.22]))], .8)
    # and back into a run: the chest comes up, the feet swing under him, one reaches for the ground
    swing = pose(turn=[0, 0, .52], chest=[0, 0, -.10], head=[0, 0, -.40], hl=[-.02, -.33, -.15], hr=[.02, -.33, .15], el=[-.8, .1, -.7], er=[-.8, .1, .7], gl=[.3], gr=[.3], fl=[-.02, .12, -.015], fr=[-.16, .19, .015], tl=[.5], tr=[.9], kl=[1, 0, -.1], kr=[1, -.1, .15])
    reach2 = pose(hip=[0, -.02, 0], turn=[0, .06, .02], chest=[0, -.06, .02], head=[0, 0, -.06], hl=[-.03, -.29, -.15], hr=[.12, -.26, .14], el=[-.8, -.2, -.6], er=[-.7, -.4, .6], gl=[.4], gr=[.4], fl=[.15, .05, -.012], fr=[-.12, .15, .015], tl=[-.25], tr=[.7], kl=[1, .1, -.1], kr=[1, 0, .15])
    J['fly_settle'] = timeline([(0, cruise), (.26, swing), (.50, reach2), (.80, reach2)], .8)
    half = pose(hip=[-.01, -.085, 0], turn=[.02, .06, .34], chest=[0, 0, .18], head=[0, 0, -.30], hl=[.10, -.36, -.08], hr=[.08, -.37, .08], fl=[.07, 0, -.035], fr=[-.09, .008, .04], tr=[.2], kl=[1, 0, -.3], kr=[1, 0, .35]); up = J['idle_alert'][0].copy()
    J['fly_land'] = timeline([(0, reach), (.13, deep, 'fall'), (.30, low), (.62, low), (.90, push, 'push'), (1.16, half), (1.5, up)], 1.5)
    return J

# ---- which clip becomes what. Speeds and moments are measured, not typed in.
def gather(R, cache):
    o, info = {}, {}
    def add(name, rows, src, **k):
        for f in ('fl', 'fr'): rows[:, AT[f]][:, 1] = np.maximum(rows[:, AT[f]][:, 1], -.006)  # no foot goes through the floor
        o[name] = rows; info[name] = dict(seconds=round((len(rows) - 1) / FPS, 4), source=src, **k)
    q = lambda n, **k: channels(cache['q'], cache['q:' + n], R, **k); kk = lambda f, n, **k: channels(cache['k:' + f], cache[f'k:{f}:{n}'], R, **k); c = lambda n, **k: channels(cache['c:' + n], cache['c:%s:d' % n], R, soft=.8, **k); Q, K, M = 'Quaternius Universal Animation Library: ', 'KayKit Character Animations 1.1: ', 'CMU mocap '
    def gait(name, trial):  # one whole stride out of the middle of a real walk or run
        r = c(trial, keep='line', heading='travel'); mid = len(r) / 2
        for foot in ('fl', 'fr'):  # cut from the same step to the same step, on whichever foot has two in the recording
            f = smooth(r[:, AT[foot]][:, :1], 1)[:, 0]; tops = [i for i in range(1, len(f) - 1) if f[i] == f[max(0, i - 3):i + 4].max() and f[i] > f.mean()]; tops = [t for i, t in enumerate(tops) if not i or t - tops[i - 1] > 8]
            if len(tops) > 1: break
        a, b = min(zip(tops, tops[1:]), key=lambda p: abs((p[0] + p[1]) / 2 - mid)); w = loop(r[a:b + 1]); w[:, AT['root']] -= w[0, AT['root']]; w = w if foot == 'fl' else lead(w); s = stride(w, R['h']); add(name, w, M + trial, loop=1, stride=round(s, 3), speed=round(s * FPS / (len(w) - 1), 3), root=1)
    gait('walk', '07_01'); gait('jog', '16_35'); gait('run', '09_01')
    for name, n in (('sprint', 'Sprint_Loop'), ('crouch_walk', 'Crouch_Fwd_Loop')): r = lead(loop(q(n, keep='mean'))); s = stride(r, R['h']); r[:, AT['root']] = np.linspace(0, 1, len(r))[:, None] * [s / R['h'], 0]; add(name, r, Q + n, loop=1, stride=round(s, 3), speed=round(s * FPS / (len(r) - 1), 3), root=1)
    r = c('16_08', keep='follow', heading='travel'); v = np.r_[0, np.linalg.norm(np.diff(r[:, AT['root']], axis=0), axis=1)] * FPS * R['h']; top = int(np.argmax(smooth(v[:, None], 2))); stop = next((i for i in range(top, len(v)) if v[i] < v[top] * .22), len(v) - 1); a, b = max(0, stop - 14), min(len(r), stop + 16); add('stop', r[a:b], M + '16_08', root=1, still=round((stop - a) / FPS, 3))
    r = c('127_25', keep='follow', heading='travel'); y = np.minimum(r[:, AT['fl']][:, 1], r[:, AT['fr']][:, 1]); top = int(np.argmax(y)); a = top; b = top
    while a > 0 and y[a] > .035: a -= 1
    while b < len(y) - 1 and y[b] > .035: b += 1
    s, e = max(0, a - 4), min(len(r), b + 5); r = r[s:e]; f = np.clip(y[s:e] - .0, 0, 9)[:, None]; r[:, AT['fl']][:, 1:2] -= f * .75; r[:, AT['fr']][:, 1:2] -= f * .75; r[:, AT['hip']][:, 1:2] -= f * .75; add('run_jump', r, M + '127_25', root=1, off=round((a - s) / FPS, 3), on=round((b - s) / FPS, 3))
    for name, n in (('jump_start', 'Jump_Start'), ('jump_land', 'Jump_Land'), ('roll', 'Roll'), ('hit_chest', 'Hit_Chest'), ('hit_head', 'Hit_Head'), ('fall', 'Death01')): add(name, q(n), Q + n)
    for name, n in (('jump_loop', 'Jump_Loop'), ('crouch', 'Crouch_Idle_Loop'), ('talk', 'Idle_Talking_Loop'), ('sit_talk', 'Sitting_Talking_Loop'), ('kneel_work', 'Fixing_Kneeling')): add(name, loop(q(n, keep='mean')), Q + n, loop=1)
    u = lambda n, **k: channels(cache['u'], cache['u:' + n], R, **k); K2 = 'Quaternius Universal Animation Library 2: '
    for name, n in (('air_hang', 'LiftAir_Idle_Loop'), ('air_fall', 'LiftAir_Fall_Air_Loop'), ('wall_run_l', 'WallRun_L_Loop'), ('wall_run_r', 'WallRun_R_Loop')): add(name, loop(u(n, keep='mean')), K2 + n, loop=1)
    for name, n in (('air_impact', 'LiftAir_Fall_Impact'), ('air_start', 'NinjaJump_Start'), ('air_land', 'NinjaJump_Land'), ('air_double', 'DoubleJump'), ('get_up', 'LayToIdle')): add(name, u(n), K2 + n)
    r = u('JogToFlip', keep='mean'); up = r[:, AT['hip']][:, 1:2].clip(0)  # the game throws him, the clip only turns him over
    for n in ('fl', 'fr', 'hip'): r[:, AT[n]][:, 1:2] -= up
    add('air_flip', r, K2 + 'JogToFlip')
    r = u('SafetyVault'); f = np.minimum(r[:, AT['fl']][:, 1], r[:, AT['fr']][:, 1]).clip(0)[:, None] * .8  # the game itself carries him over the car
    for n in ('fl', 'fr', 'hip'): r[:, AT[n]][:, 1:2] -= f
    add('vault', r, K2 + 'SafetyVault')
    add('prone_swim', loop(q('Swim_Fwd_Loop', keep='mean')), Q + 'Swim_Fwd_Loop', loop=1)
    for name, n in (('jab', 'Punch_Jab'), ('cross', 'Punch_Cross')): r = q(n); h = r[:, AT['hl']][:, 0], r[:, AT['hr']][:, 0]; i = int(np.argmax(np.maximum(*h) if name == 'jab' else np.maximum(*h))); add(name, r, Q + n, contact=round(i / FPS, 3), limb='LR'[int(h[1][i] > h[0][i])])
    P = cache['c:135_04']; d = cache['c:135_04:d']; an = [d[P.map['foot'][s]][1] for s in 'LR']; which = int(an[1][:, 1].max() > an[0][:, 1].max()); i = int(np.argmax(an[which][:, 1])); hp = d['Hips'][1][i]; go = an[which][i] - hp; r = channels(P, {k: (a[max(0, i - 17):i + 22], b[max(0, i - 17):i + 22]) for k, (a, b) in d.items()}, R, soft=.6, keep='follow', heading=math.atan2(-go[2], go[0]), floor=float(np.percentile(np.minimum(an[0][:, 1], an[1][:, 1]), 4))); r[:, AT['root']] = 0; add('kick', r, M + '135_04', contact=round(min(i, 17) / FPS, 3), limb='LR'[which])
    for name, f, n in (('dodge_back', 'MovementAdvanced', 'Dodge_Backward'), ('dodge_fwd', 'MovementAdvanced', 'Dodge_Forward'), ('dodge_left', 'MovementAdvanced', 'Dodge_Left'), ('dodge_right', 'MovementAdvanced', 'Dodge_Right')): add(name, kk(f, n, keep='follow'), K + n, root=1)
    r = kk('CombatMelee', 'Melee_Unarmed_Attack_Punch_A', keep='follow'); r[:, AT['root']] = 0; h = np.maximum(r[:, AT['hl']][:, 0], r[:, AT['hr']][:, 0]); i = int(np.argmax(h)); add('swing', r, K + 'Melee_Unarmed_Attack_Punch_A', contact=round(i / FPS, 3)); r[:, AT['fl']] *= [.62, 1, .8]; r[:, AT['fr']] *= [.62, 1, .8]
    g = c('13_17', keep='follow', heading='chest'); up = np.minimum(g[:, AT['hl']][:, 1], g[:, AT['hr']][:, 1]) - .5 * np.maximum(g[:, AT['hl']][:, 0], g[:, AT['hr']][:, 0]); t = np.r_[0, np.linalg.norm(np.diff(smooth(g[:, :18], 2), axis=0), axis=1)]; L = 54; k = [t[i:i + L].sum() - 1.2 * up[i:i + L].mean() + 3 * np.abs(g[i, :36] - g[i + L, :36]).sum() / 10 for i in range(0, len(g) - L)]; a = int(np.argmin(k)); w = loop(g[a:a + L + 1]); f = (np.array([1, 0, 0.]) * 0); w[:, AT['hip']] -= [w[:, AT['hip']][:, 0].mean(), 0, w[:, AT['hip']][:, 2].mean()]; w[:, AT['root']] = 0; add('guard', w, M + '13_17', loop=1)
    for name, n in (('wait_a', '140_07'), ('wait_b', '137_28'), ('wait_c', '141_20')):
        r = c(n, keep='mean', heading='chest'); t = np.linalg.norm(np.diff(smooth(r[:, :12], 3), axis=0), axis=1); L = min(len(r) - 1, 210); a = int(np.argmin([t[i:i + L - 1].sum() for i in range(0, len(r) - L)])) if len(r) > L + 1 else 0; w = loop(r[a:a + L + 1]); w[:, AT['hip']][:, [0, 2]] -= w[:, AT['hip']][:, [0, 2]].mean(0); add(name, w, M + n, loop=1)
    for name, r in signature(o['wait_a']).items(): add(name, r, ('Procedural keyframes for flight, not motion capture' if name.startswith('fly_') and name != 'fly_land' else "Yahya's signature move, keyframed for Rekindle, not motion capture"), loop=int(name not in ('fly_land', 'fly_brake', 'fly_takeoff', 'fly_leap', 'fly_settle')))
    info['fly_land']['deep'] = .13; info['fly_land']['rise'] = .62
    return o, info

# ---- onto the body
PARENT = dict(hips=None, spine='hips', chest='spine', neck='chest', head='neck'); HEAD = dict(hips='hip', chest='chest', neck='neck', head='skull')
for s in 'LR': PARENT.update({'upper' + s: 'chest', 'fore' + s: 'upper' + s, 'hand' + s: 'fore' + s, 'fingA' + s: 'hand' + s, 'thigh' + s: 'hips', 'shin' + s: 'thigh' + s, 'foot' + s: 'shin' + s}); HEAD.update({'upper' + s: 'shoulder' + s, 'fore' + s: 'elbow' + s, 'hand' + s: 'wrist' + s, 'fingA' + s: 'fingA' + s, 'thigh' + s: 'hip' + s, 'shin' + s: 'knee' + s, 'foot' + s: 'foot' + s})
def bend(a, b, la, lb, hint):
    d = b - a; L = np.linalg.norm(d); most = (la + lb) * .999
    if L > most: b = a + d * most / L; L = most
    u = unit(b - a); L = max(L, abs(la - lb) + .01); x = (la * la - lb * lb + L * L) / (2 * L); f = hint - u * (hint @ u); f = np.array([0, 0, 1.]) if f @ f < 1e-9 else unit(f); return a + u * x + f * math.sqrt(max(0, la * la - x * x)), b
def solve(R, v):
    """Turns of every bone, in the game's axes, and where the hips are. The same sums as Person.update in src/people.js."""
    J, h = R['J'], R['h']; g = lambda n: v[AT[n]]; F = np.array([1., 0, 0]); hip = J['hip'] + g('hip') * h; qh = euler(g('turn')); qc = qh @ euler(g('chest')); mid = angles(qh.T @ qc) * .5; qs = qh @ euler(mid); sp = J['chest'] * .45 + J['hip'] * .55; S = hip + qh @ (sp - J['hip']); ch = S + qs @ (J['chest'] - sp); qd = qc @ euler(g('head')); qn = qc @ euler(g('head') * .4)
    o = dict(hips=qh, spine=qs, chest=qc, neck=qn, head=qd)
    for s in 'LR':
        l = s.lower(); A, B, W = J['shoulder' + s], J['elbow' + s], J['wrist' + s]; a = ch + qc @ (A - J['chest']); w = a + qc @ (g('h' + l) * h); hint = qc @ g('e' + l); e, w = bend(a, w, np.linalg.norm(A - B), np.linalg.norm(B - W), hint); o['upper' + s] = frame(e - a, -hint) @ frame(B - A, F).T; o['fore' + s] = frame(w - e, -hint) @ frame(W - B, F).T; o['hand' + s] = o['fore' + s]
        palm = unit(J['palm' + s]); nn = np.cross(palm, J['knuckle' + s]); nn = unit(nn) * (1 if s == 'L' else -1); ax = unit(np.cross(palm, nn)); t = g('g' + l)[0] * 1.45; k = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); o['fingA' + s] = o['hand' + s] @ (np.eye(3) + math.sin(t) * k + (1 - math.cos(t)) * k @ k)
        A, B, W = J['hip' + s], J['knee' + s], J['foot' + s]; a = hip + qh @ (A - J['hip']); f = g('f' + l); an = np.array([A[0] + f[0] * h, W[1] + f[1] * h, A[2] * 1.05 + f[2] * h]); kh = ry(g('turn')[1] * .7) @ g('k' + l); kn, an = bend(a, an, np.linalg.norm(A - B), np.linalg.norm(B - W), kh); o['thigh' + s] = frame(kn - a, kh) @ frame(B - A, F).T; o['shin' + s] = frame(an - kn, kh) @ frame(W - B, F).T; o['foot' + s] = ry(math.atan2(-kh[2], kh[0]) * .8) @ rz(-g('t' + l)[0])
    return o, hip
def body(R):
    a = bpy.data.objects.new(R['name'], bpy.data.armatures.new(R['name'])); bpy.context.scene.collection.objects.link(a); bpy.context.view_layer.objects.active = a; bpy.ops.object.mode_set(mode='EDIT'); J = R['J']
    for n, p in PARENT.items(): b = a.data.edit_bones.new(n); w = C.T @ (J['chest'] * .45 + J['hip'] * .55 if n == 'spine' else J[HEAD[n]]); b.head = w; b.tail = w + np.array([0, 0, .06]); b.roll = 0; b.parent = a.data.edit_bones[p] if p else None
    bpy.ops.object.mode_set(mode='OBJECT'); [setattr(b, 'rotation_mode', 'QUATERNION') for b in a.pose.bones]; return a
def bake(arm, R, name, rows, travel=False):
    E = np.array(arm.data.bones['hips'].matrix_local)[:3, :3]; n = len(rows); W = {b: np.zeros((n, 3, 3)) for b in PARENT}; loc = np.zeros((n, 3))
    for i, v in enumerate(rows):
        o, hip = solve(R, v); d = hip - R['J']['hip']
        if travel: d = d + np.array([v[AT['root']][0], 0, v[AT['root']][1]]) * R['h']
        loc[i] = E.T @ C.T @ d
        for b in PARENT: W[b][i] = C.T @ o[b] @ C
    act = bpy.data.actions.new(name); act.use_fake_user = True; dd = arm.animation_data or arm.animation_data_create(); dd.action = act; fr = np.arange(n, dtype=float)
    def curve(path, i, y): c = act.fcurve_ensure_for_datablock(arm, path, index=i); c.keyframe_points.add(n); c.keyframe_points.foreach_set('co', np.stack([fr, y], 1).ravel()); c.keyframe_points.foreach_set('interpolation', np.ones(n, dtype=np.int32)); c.update()
    for b, p in PARENT.items():
        q = np.array([quat(E.T @ ((W[p][i].T if p else np.eye(3)) @ W[b][i]) @ E) for i in range(n)])
        for i in range(1, n):
            if q[i] @ q[i - 1] < 0: q[i] = -q[i]
        for i in range(4): curve(f'pose.bones["{b}"].rotation_quaternion', i, q[:, i])
    for i in range(3): curve('pose.bones["hips"].location', i, loc[:, i])
    slot = act.slots[0]; dd.action = None; t = dd.nla_tracks.new(); t.name = name; s = t.strips.new(name, 0, act); s.name = name
    if hasattr(s, 'action_slot'): s.action_slot = slot

def main():
    cache = {}
    def keep(p, **k): return p
    P = cache['q'] = Pack('q', PACKS + '/q/AnimationLibrary_Godot_Standard.gltf')
    for n in ('Sprint_Loop', 'Crouch_Fwd_Loop', 'Jump_Start', 'Jump_Land', 'Roll', 'Hit_Chest', 'Hit_Head', 'Death01', 'Jump_Loop', 'Crouch_Idle_Loop', 'Idle_Talking_Loop', 'Sitting_Talking_Loop', 'Fixing_Kneeling', 'Punch_Jab', 'Punch_Cross', 'Swim_Fwd_Loop'): cache['q:' + n] = P.clip(n)
    P = cache['u'] = Pack('u', PACKS + '/u/UAL2.glb')
    for n in ('LiftAir_Idle_Loop', 'LiftAir_Fall_Air_Loop', 'LiftAir_Fall_Impact', 'NinjaJump_Start', 'NinjaJump_Land', 'JogToFlip', 'DoubleJump', 'SafetyVault', 'WallRun_L_Loop', 'WallRun_R_Loop', 'LayToIdle'): cache['u:' + n] = P.clip(n)
    for f, L in dict(MovementAdvanced=['Dodge_Backward', 'Dodge_Forward', 'Dodge_Left', 'Dodge_Right'], CombatMelee=['Melee_Unarmed_Attack_Punch_A']).items():
        P = cache['k:' + f] = Pack('k', f'{PACKS}/k/Rig_Medium_{f}.glb')
        for n in L: cache[f'k:{f}:{n}'] = P.clip(n)
    for n in ('07_01', '16_35', '09_01', '16_08', '127_25', '135_04', '13_17', '140_07', '137_28', '141_20'): P = cache['c:' + n] = Pack('c', f'{PACKS}/c/{n}.bvh'); cache[f'c:{n}:d'] = P.span(2, 1400)
    os.makedirs(OUT, exist_ok=True); all_ = {}
    for who in RIGS:
        R = rig(who); clips, info = gather(R, cache); bpy.ops.wm.read_factory_settings(use_empty=True); bpy.context.scene.render.fps = FPS; arm = body(R)
        for n, r in clips.items():
            bake(arm, R, n, r)
            if info[n].get('root'): bake(arm, R, n + '_rm', r, True)
        bpy.ops.export_scene.gltf(filepath=f'{OUT}/{who}.glb', export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=False, export_optimize_animation_size=True, export_skins=True, export_def_bones=False, export_yup=True)
        open(f'{ROOT}/assets/moves_{who}.bin', 'wb').write(gzip.compress(open(f'{OUT}/{who}.glb', 'rb').read(), 9, mtime=0))  # the same library, packed for the game
        all_[who] = info; print(who, len(clips), 'clips', os.path.getsize(f'{OUT}/{who}.glb') // 1024, 'KB', flush=True)
    json.dump(all_, open(f'{OUT}/clips.json', 'w'), indent=1)
    for n, i in all_['MICAH'].items(): print(n, {k: v for k, v in i.items()})
main()
