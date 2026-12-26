# Every movement in the game: poses typed as "where are the hands, feet and hips",
# solved with two-bone IK, blended smoothly, then baked onto the skeleton.
# Directions are (right, forward, up) from the fighter's own point of view, in metres.
import numpy as np, math
from scipy.interpolate import PchipInterpolator
from human import BONES, BI
W = lambda v: np.array([-v[0], -v[1], v[2]], float)
nz = lambda v: v / max(np.linalg.norm(v), 1e-9)
def rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def eul(p):  # lean forward, turn left, tilt right (degrees)
    a, b, c = np.radians(p); return rz(b) @ rx(a) @ ry(c)
def axis(u, a): u = nz(u); K = np.array([[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]]); return np.eye(3) + math.sin(a) * K + (1 - math.cos(a)) * K @ K
def fr(d, n): d = nz(d); n = nz(n - d * (n @ d)); return np.stack([d, n, np.cross(d, n)], 1)
DEF = dict(hip=(0, 0, 0), hr=(0, 0, 0), sp=(0, 0, 0), hd=(0, 0, 0),
  R=(.30, .08, .82), Rd=(.1, .25, -1), Ru=(-.1, 1, .25), Rp=(.5, -1, -.3), L=(-.30, .08, .82), Ld=(-.1, .25, -1), Lu=(.1, 1, .25), Lp=(-.5, -1, -.3),
  fR=(.11, 0, 0), fL=(-.11, 0, 0), yR=12, yL=-12, pR=0, pL=0, kR=(.15, 1, 0), kL=(-.15, 1, 0), gR=.35, gL=.35, cp=0, rel=0)
class Rig:
    def __init__(s, J):
        s.J = {k: np.array(v, float) for k, v in J.items()}; J = s.J; s.ank = J['footL'][2]; s.hand0 = {}
        for S in 'LR': d = nz(J['fingA'+S] - J['hand'+S]); s.hand0[S] = fr(d, J['row'+S])
    def ik(s, a0, b0, c0, A, C, pole):  # rest joints, new root, new end, pole direction -> rotations of both bones
        l1, l2 = np.linalg.norm(b0 - a0), np.linalg.norm(c0 - b0); v = C - A; D = np.clip(np.linalg.norm(v), abs(l1 - l2) + 1e-3, (l1 + l2) * .9985); u = nz(v); p = nz(pole - u * (pole @ u)); x = (l1*l1 - l2*l2 + D*D) / (2*D); h = math.sqrt(max(0, l1*l1 - x*x)); B = A + u * x + p * h; E = A + u * D
        n0 = np.cross(nz(b0 - a0), nz(c0 - b0)); n1 = np.cross(nz(B - A), nz(E - B)); return fr(B - A, n1) @ fr(b0 - a0, s.bend(n0, a0, b0)).T, fr(E - B, n1) @ fr(c0 - b0, s.bend(n0, a0, b0)).T, B, E
    def bend(s, n0, a0, b0): return n0
    def solve(s, q):
        J = s.J; G = {}; Pw = {}; hip = J['hips'] + W(q['hip']); G['hips'] = eul(q['hr']); Pw['hips'] = hip
        def fk(b, par, R): Pw[b] = Pw[par] + G[par] @ (J[b] - J[par]); G[b] = R
        sp = np.array(q['sp']); H = G['hips']
        for i, (b, p, k) in enumerate((('spine1', 'hips', .3), ('spine2', 'spine1', .65), ('chest', 'spine2', 1))): fk(b, p, H @ eul(sp * k))
        fk('neck', 'chest', G['chest'] @ eul(np.array(q['hd']) * .4)); fk('head', 'neck', G['chest'] @ eul(q['hd']))
        for e in 'LR': fk('eye' + e, 'head', G['head'])
        for S in 'LR':
            tgt = W(q[S]); d, u = W(q[S+'d']), W(q[S+'u']); HR = fr(d, u) @ s.hand0[S].T; 
            c = 'clav'+S; Pw[c] = Pw['chest'] + G['chest'] @ (J[c] - J['chest']); sh = Pw[c] + G['chest'] @ (J['uarm'+S] - J[c]); wrist = tgt + q['rel'] * sh - (1 - q['rel']) * (HR @ (J['grip'+S] - J['hand'+S])); want = nz(wrist - sh); rest = nz(G['chest'] @ (J['uarm'+S] - J[c])); up = max(0, want[2]) * .42 + .0; fw = np.clip(-(np.linalg.inv(G['chest']) @ want)[1], -.4, 1) * .28; sg = 1 if S == 'L' else -1
            G[c] = G['chest'] @ ry(-sg * up) @ rz(-sg * fw); fk('uarm'+S, c, None); R1, R2, B, E = s.ik(J['uarm'+S], J['farm'+S], J['hand'+S], Pw['uarm'+S], wrist, W(q[S+'p'])); G['uarm'+S] = R1; Pw['farm'+S] = B; Pw['hand'+S] = E
            ax = nz(E - B); rel = HR @ R2.T; tw = 2 * math.atan2(np.array([rel[2, 1] - rel[1, 2], rel[0, 2] - rel[2, 0], rel[1, 0] - rel[0, 1]]) @ ax * .5, 1 + (np.trace(rel) - 1) / 2 + 1e-6); G['farm'+S] = axis(ax, np.clip(tw, -2.4, 2.4) * .5) @ R2; G['hand'+S] = HR
            cu = q['g'+S]; rowx = J['row'+S]; pal = J['palm'+S]; d0 = J['fingA'+S] - J['hand'+S]; sgn = 1 if np.cross(rowx, d0) @ pal > 0 else -1
            for b, p, a in (('fingA'+S, 'hand'+S, 82), ('fingB'+S, 'fingA'+S, 100)): fk(b, p, G[p] @ axis(rowx, sgn * math.radians(a * cu)))
            fk('thumb'+S, 'hand'+S, HR @ axis(rowx, sgn * math.radians(38 * cu))); fk('grip'+S, 'hand'+S, HR)
            t = 'thigh'+S; fk(t, 'hips', None); f = q['f'+S]; FR = rz(math.radians(q['y'+S]) * -1) @ rx(math.radians(q['p'+S])); ankle = W((f[0], f[1], 0)) + np.array([0, 0, f[2]]) + FR @ np.array([0, 0, s.ank]) + np.array([0, .0, 0]); R1, R2, B, E = s.ik(J[t], J['shin'+S], J['foot'+S], Pw[t], ankle, W(q['k'+S])); G[t] = R1; Pw['shin'+S] = B; G['shin'+S] = R2; Pw['foot'+S] = E; G['foot'+S] = FR; fk('toe'+S, 'foot'+S, FR @ rx(math.radians(-min(0, q['p'+S]) * -.6 if q['p'+S] < 0 else 0)))
        c = q['cp']; fk('cape1', 'chest', G['chest'] @ rx(math.radians(-c * .4))); fk('cape2', 'cape1', G['cape1'] @ rx(math.radians(-c * .4))); fk('cape3', 'cape2', G['cape2'] @ rx(math.radians(-c * .3)))
        loc = np.stack([G[b] if p is None else G[p].T @ G[b] for b, p in BONES]); return loc, Pw['hips'] - J['hips'], Pw
KEYS = [k for k in DEF]
def P(base=None, **k): q = dict(DEF if base is None else base); q.update(k); return q
def keyed(ks, loop=False):  # [(time, pose)...] -> function of time, eased through every pose
    T = np.array([k[0] for k in ks], float); X = np.array([np.concatenate([np.atleast_1d(np.array(k[1][c], float)) for c in KEYS]) for k in ks])
    if loop: D = T[-1]; T = np.concatenate([T[:-1] - D, T, T[1:] + D]); X = np.concatenate([X[:-1], X, X[1:]])
    f = PchipInterpolator(T, X, axis=0)
    def g(t):
        x = f(t); q = {}; i = 0
        for c in KEYS: n = np.size(DEF[c]); q[c] = x[i] if n == 1 else x[i:i+n]; i += n
        return q
    return g
# ------------------------------------------------------------------ poses
CI = P(hip=(0, .02, -.10), hr=(6, -28, 0), sp=(6, 12, 0), hd=(-8, 18, 0), R=(.34, .22, 1.02), Rd=(-.15, 1, .05), Ru=(-.1, .25, 1), Rp=(.8, -.6, -.6), L=(-.14, .42, 1.16), Ld=(.15, 1, .1), Lu=(.25, 0, 1), Lp=(-.9, -.2, -.5), fL=(-.13, .24, 0), fR=(.17, -.22, 0), yL=-4, yR=42, pR=0, gR=1, gL=1, kL=(-.1, 1, 0), kR=(.6, .8, 0))
C = {}
def clip(n, dur, fn, loop=False): C[n] = (dur, fn, loop)
S_ = P(hip=(0, 0, -.012), R=(.27, .07, .80), L=(-.27, .07, .80), fR=(.10, -.03, 0), fL=(-.12, .05, 0))
def brea(b, a=.008, tw=1.2, T=3.):
    def f(t):
        q = dict(b); s = math.sin(2*math.pi*t/T); q['hip'] = np.array(b['hip']) + [.006 * math.sin(2*math.pi*t/T), 0, a * s]; q['sp'] = np.array(b['sp'], float) + [-1.0 * s, tw * math.sin(2*math.pi*t/T + 1), 0]; q['hd'] = np.array(b['hd'], float) + [.8 * s, 0, 0]
        for S in 'LR': q[S] = np.array(b[S]) + [0, 0, a * 1.3 * s]
        q['cp'] = b['cp'] + 2 + 2 * s; return q
    return f
clip('stand', 3, brea(S_), True); clip('idle', 2, brea(CI, .014, 2.0, 2.), True)
SS = P(S_, R=(.40, .20, 1.16), Rd=(.1, 1, .1), Ru=(0, 0, 1), Rp=(.8, -1, -.6), gR=1); clip('spearstand', 3, brea(SS), True)
def gait(T, stride, lift, bob, lean, arm, run, guard=0):
    def f(t):
        ph = 2*math.pi*t/T; q = P(S_); fz = {}
        for S, o, sg in (('L', 0, -1), ('R', math.pi, 1)):
            p = (ph + o) % (2*math.pi); st = math.pi * (1.0 if not run else .72)
            if p < st: k = p / st; y = stride * (.5 - k); z = 0; pit = -14 * (1 - min(1, k * 4)) + (38 if run else 24) * max(0, k - .6) / .4
            else: k = (p - st) / (2*math.pi - st); e = k*k*(3 - 2*k); y = stride * (-.5 + e); z = lift * math.sin(math.pi * min(1, k * 1.05)) ** .8 * (1 if run else 1); pit = (58 if run else 30) * (1 - k) ** 1.2 - 14 * k
            q['f'+S] = (sg * (.07 if run else .09), y + (.02 if not run else -.02), z + max(0, pit) * .0016); q['p'+S] = pit; q['y'+S] = sg * 6
        s1 = math.sin(ph + .35); q['hip'] = (.012 * math.sin(ph), 0, -.03 - (.045 if run else .0) + bob * math.cos(2*ph + (.6 if not run else 2.4))); q['hr'] = (lean, -7 * math.cos(ph) * (1 if not run else 1.5), 2 * math.sin(ph)); q['sp'] = (lean * .5, 12 * math.cos(ph) * (1 if not run else 1.6), 0); q['hd'] = (-lean * 1.25, -5 * math.cos(ph), 0)
        for S, sg, k in (('L', -1, -math.cos(ph)), ('R', 1, math.cos(ph))):
            if run: q[S] = (sg * (.235 - .05 * max(0, k)), .10 + arm * k, 1.02 + .13 * k); q[S+'d'] = (-.25 * sg, .7 + .2 * k, .35 + .5 * k); q[S+'u'] = (-.1*sg, -.5, 1); q['g'+S] = .9
            else: q[S] = (sg * .27, .05 + arm * k, .81 + .035 * abs(k)); q[S+'d'] = (0, .25 + .35 * k, -1); q[S+'u'] = (-.15*sg, 1, .3)
            q[S+'p'] = (sg * .45, -1, -.2)
        if guard: q['R'] = (.33, .10 + .06 * math.cos(ph), .98); q['Rd'] = (-.05, 1, -.1); q['Ru'] = (.05, .3, 1); q['L'] = (-.16, .36 + .02 * math.cos(ph), 1.10); q['Ld'] = (.2, 1, .1); q['Lu'] = (.2, 0, 1); q['Lp'] = (-.9, -.2, -.5); q['gR'] = q['gL'] = 1; q['Rp'] = (.8, -.6, -.6)
        q['cp'] = (34 if run else 12) + 5 * math.sin(2*ph); return q
    return f
clip('walk', 1.0, gait(1.0, .72, .10, .016, 3, .20, 0), True); clip('run', .62, gait(.62, 1.05, .26, .032, 13, .27, 1), True); clip('runarmed', .62, gait(.62, 1.0, .24, .03, 13, .2, 1, 1), True); clip('walkarmed', .9, gait(.9, .62, .09, .014, 5, .1, 0, 1), True)
def back(f, T): return lambda t: f((T - t) % T)
clip('backstep', .9, back(gait(.9, .5, .08, .012, 3, .1, 0, 1), .9), True)
# sword
w1 = P(CI, hr=(4, -48, 0), sp=(2, -30, 4), hd=(-6, 60, 0), hip=(.02, -.06, -.10), R=(.42, -.10, 1.38), Rd=(.35, -.1, 1), Ru=(.3, -1, .35), Rp=(1, -.2, -.3), L=(-.16, .38, 1.14), fL=(-.12, .22, 0))
h1 = P(CI, hr=(10, 18, 0), sp=(12, 30, -4), hd=(-10, -34, 0), hip=(-.02, .16, -.15), R=(-.02, .62, 1.12), Rd=(-.2, 1, -.12), Ru=(-.45, 1, .10), Rp=(1, 0, -.5), L=(-.33, .10, 1.0), Ld=(-.3, 1, 0), fL=(-.13, .42, 0), fR=(.17, -.28, .0), pR=26, yR=25)
e1 = P(h1, sp=(14, 46, -5), hd=(-10, -50, 0), R=(-.40, .32, .92), Rd=(-1, .25, -.35), Ru=(-.75, -.45, -.1), Rp=(.4, .6, -.7))
clip('atk1', .62, keyed([(0, CI), (.17, w1), (.27, h1), (.36, e1), (.45, e1), (.62, CI)]))
w2 = P(CI, hr=(6, 26, 0), sp=(6, 44, -3), hd=(-8, -50, 0), hip=(0, .05, -.12), R=(-.40, .20, 1.30), Rd=(-.7, .2, .5), Ru=(-.7, -.7, .4), Rp=(.5, .8, -.5), fL=(-.13, .34, 0))
h2 = P(CI, hr=(10, -20, 0), sp=(10, -8, 4), hd=(-8, 20, 0), hip=(.02, .20, -.15), R=(.18, .64, 1.14), Rd=(.1, 1, 0), Ru=(.55, 1, .05), Rp=(.9, .2, -.5), L=(-.34, .02, 1.0), fL=(-.12, .46, 0), pR=26)
e2 = P(h2, hr=(8, -40, 0), sp=(8, -28, 5), hd=(-8, 55, 0), R=(.62, .12, 1.05), Rd=(1, .3, -.1), Ru=(.9, -.6, .1), Rp=(.3, -.8, -.6))
clip('atk2', .60, keyed([(0, CI), (.14, w2), (.25, h2), (.34, e2), (.42, e2), (.60, CI)]))
w3 = P(CI, hr=(-6, -18, 0), sp=(-16, -10, 3), hd=(4, 22, 0), hip=(0, -.02, -.02), R=(.14, -.04, 1.86), Rd=(-.1, .1, 1), Ru=(0, -1, .1), Rp=(1, .4, 0), L=(-.12, .10, 1.74), Ld=(.1, .3, 1), Lu=(.2, -1, .2), Lp=(-1, .4, 0), fL=(-.12, .30, .10), pL=10)
h3 = P(CI, hr=(22, 4, 0), sp=(24, 12, 0), hd=(-26, -10, 0), hip=(0, .26, -.26), R=(.04, .74, .82), Rd=(0, 1, -.35), Ru=(0, .9, -.35), Rp=(1, -.2, -.2), L=(-.30, .30, .96), Ld=(-.2, 1, -.1), fL=(-.12, .56, 0), fR=(.17, -.30, 0), pR=38)
e3 = P(h3, R=(.02, .64, .62), Rd=(0, .8, -.7), Ru=(0, .6, -.8), hip=(0, .26, -.30))
clip('atk3', .95, keyed([(0, CI), (.16, P(w3, R=(.36, .05, 1.35))), (.34, w3), (.40, w3), (.50, h3), (.56, e3), (.70, e3), (.95, CI)]))
wt = P(CI, hr=(4, -52, 0), sp=(6, -22, 0), hd=(-8, 62, 0), hip=(0, -.08, -.14), R=(.34, -.18, 1.12), Rd=(-.1, 1, 0), Ru=(-.05, 1, .12), Rp=(.6, -1, .1)); ht = P(CI, hr=(14, 14, 0), sp=(14, 24, 0), hd=(-18, -26, 0), hip=(0, .28, -.20), R=(.08, .84, 1.20), Rd=(-.05, 1, .05), Ru=(0, 1, .05), Rp=(1, -.2, -.4), L=(-.36, .0, 1.02), fL=(-.12, .58, 0), fR=(.17, -.30, 0), pR=34)
clip('thrust', .66, keyed([(0, CI), (.20, wt), (.30, ht), (.40, ht), (.66, CI)]))
wb = P(CI, hr=(6, 0, 0), sp=(8, 34, 0), hd=(-8, -26, 0), L=(-.22, .20, 1.18), hip=(0, -.02, -.16)); hb = P(CI, hr=(14, -46, 0), sp=(12, -34, 0), hd=(-12, 72, 0), hip=(0, .26, -.16), L=(.02, .72, 1.24), Ld=(.1, 1, .1), R=(.40, -.06, .98), fL=(-.12, .54, 0), pR=30)
clip('bash', .58, keyed([(0, CI), (.13, wb), (.23, hb), (.32, hb), (.58, CI)]))
BL = P(CI, hip=(0, .0, -.17), hr=(10, -34, 0), sp=(12, 14, 0), hd=(-10, 20, 0), L=(.0, .40, 1.26), Ld=(.05, 1, .1), Lu=(.12, 0, 1), R=(.36, .10, .96)); clip('block', 2, brea(BL, .006, 1, 2.), True); clip('blockhit', .34, keyed([(0, BL), (.07, P(BL, hip=(0, -.10, -.19), sp=(-2, 10, 0), L=(.02, .26, 1.22))), (.34, BL)]))
def roll(t):
    k = min(1, t / .62); e = k*k*(3-2*k)*.35 + k*.65; tk = math.sin(math.pi * min(1, k * 1.08)) ** .6; a = 360 * e; q = P(CI); mix = lambda A_, B_: tuple(np.array(A_) * (1 - tk) + np.array(B_) * tk); r = -a; c = np.array([0, 0, .42]); H = eul((a, 0, 0)); up = H @ np.array([0, 0, 1]); fw = H @ np.array([0, -1, 0]); hz = .34 + .10 * math.cos(math.radians(a))
    q['hip'] = tuple(np.array(mix(CI['hip'], (0, 0, -.52))) + [0, 0, 0]); q['hr'] = (a + CI['hr'][0] * (1 - tk), CI['hr'][1] * (1 - tk), 0); q['sp'] = mix(CI['sp'], (62, 0, 0)); q['hd'] = mix(CI['hd'], (42, 0, 0)); hp = np.array([0, 0, .92]) + [0, 0, q['hip'][2]]
    def L_(v): w = H @ np.array([-v[0], -v[1], v[2]]); w = w + hp; return np.array([-w[0], -w[1], max(.03, w[2])])
    d = lambda v: (lambda w: (-w[0], -w[1], w[2]))(H @ W(v))
    for S, sg in (('L', -1), ('R', 1)):
        q[S] = mix(CI[S], L_((sg * .20, .44, .08))); q[S+'d'] = mix(CI[S+'d'], d((-sg * .4, .5, -.8))); q[S+'u'] = mix(CI[S+'u'], d((-sg * .5, .8, .5))); q[S+'p'] = mix(CI[S+'p'], d((sg, -.2, -.4))); f = L_((sg * .11, .26, -.30)); q['f'+S] = mix(CI['f'+S], f); q['k'+S] = mix(CI['k'+S], d((sg * .3, 1, .9))); q['p'+S] = a * tk if a < 180 else (a - 360) * tk
    return q
clip('roll', .72, roll)
clip('hit', .42, keyed([(0, CI), (.08, P(CI, hr=(-6, -36, 0), sp=(-16, -14, 6), hd=(-16, 22, 8), hip=(0, -.10, -.12), R=(.46, .02, 1.10), L=(-.40, .18, 1.12))), (.42, CI)]))
DWN = P(CI, hip=(0, -.35, -.76), hr=(-84, 0, 0), sp=(-4, 4, 0), hd=(12, 14, 0), R=(.52, -.86, .09), Rd=(.8, -.6, 0), Ru=(-.5, -.7, .1), Rp=(.3, 0, 1), L=(-.52, -.72, .09), Ld=(-.8, -.4, 0), Lu=(.4, -.8, .1), Lp=(-.3, 0, 1), fR=(.20, .46, .05), fL=(-.17, .30, .02), pR=-42, pL=-4, yR=30, yL=-14, kR=(.5, .3, 1), kL=(-.3, .3, 1), gR=.4, gL=.3)
MID = P(CI, hip=(0, -.24, -.30), hr=(-34, 0, 0), sp=(-22, 0, 4), hd=(18, 0, 0), R=(.60, .10, 1.30), L=(-.56, .20, 1.36), Rd=(.6, .5, .6), Ld=(-.6, .5, .6), fR=(.16, .22, .10), fL=(-.13, .22, .02), pR=-20)
clip('fall', 1.0, keyed([(0, CI), (.10, P(CI, sp=(-14, 0, 4), hr=(-10, 0, 0), hip=(0, -.10, -.08), R=(.5, .1, 1.2), L=(-.45, .2, 1.2))), (.30, MID), (.50, DWN), (.58, P(DWN, hip=(0, -.35, -.73))), (.68, DWN), (1.0, DWN)]))
KN = P(CI, hip=(0, .02, -.46), hr=(8, 0, 0), sp=(12, 0, 0), hd=(6, 0, 0), fL=(-.13, .30, 0), fR=(.13, -.40, .06), pR=62, yR=4, yL=-4, R=(.30, .26, .46), L=(-.18, .34, .56), Rd=(0, .5, -1), Ld=(.1, .6, -1), Ru=(-.2, 1, .4), Lu=(.2, 1, .4), kR=(.1, 1, -.3), gR=.8, gL=.4)
clip('getup', .95, keyed([(0, DWN), (.30, P(DWN, hip=(0, -.25, -.66), hr=(-40, 0, 0), sp=(24, 0, 0), hd=(20, 0, 0), R=(.42, -.55, .10), L=(-.40, -.40, .12), Rp=(.8, -1, .3), Lp=(-.8, -1, .3))), (.62, KN), (.95, CI)]))
clip('diebk', 1.5, keyed([(0, CI), (.12, P(CI, sp=(-18, -8, 5), hr=(-10, 0, 0), hip=(0, -.10, -.10), hd=(-22, 0, 0), R=(.52, .1, 1.1), L=(-.46, .2, 1.1))), (.38, MID), (.62, DWN), (.70, P(DWN, hip=(0, -.35, -.735))), (.84, P(DWN, hd=(4, 36, 0))), (1.5, P(DWN, hd=(4, 46, 0), gR=.2, gL=.2))]))
FF = P(CI, hip=(0, .30, -.78), hr=(86, 0, 0), sp=(-3, 6, 0), hd=(-6, 62, 0), R=(.50, 1.02, .08), Rd=(.5, .8, 0), Ru=(-.8, .5, .1), Rp=(1, .3, .5), L=(-.42, .52, .07), Ld=(-.6, -.6, 0), Lu=(.7, -.6, .1), Lp=(-1, 0, .6), fR=(.16, -.52, .08), fL=(-.13, -.60, .08), pR=84, pL=84, kR=(.3, .2, -1), kL=(-.3, .2, -1), gR=.25, gL=.25)
KK = P(CI, hip=(0, .05, -.52), hr=(0, 0, 0), sp=(14, 0, 0), hd=(20, 0, 0), fL=(-.13, -.36, .06), fR=(.13, -.36, .06), pR=72, pL=72, R=(.30, .16, .56), Rd=(0, .3, -1), Ru=(-.2, 1, .2), L=(-.10, .24, .92), Ld=(.7, .1, -.1), Lu=(0, 0, 1), kR=(.1, 1, -.5), kL=(-.1, 1, -.5), gR=.5, gL=.5)
clip('diefw', 2.1, keyed([(0, CI), (.14, P(CI, sp=(22, 0, 0), hip=(0, -.04, -.14), hd=(10, 0, 0), L=(-.08, .24, 1.0))), (.55, KK), (1.05, P(KK, sp=(20, 0, 6), hd=(30, 0, 8))), (1.42, FF), (1.50, P(FF, hip=(0, .30, -.755))), (1.6, FF), (2.1, FF)]))
clip('knees', 3, brea(KK, .008, .6), True); clip('tokneel', .9, keyed([(0, S_), (.55, KN), (.9, KN)])); clip('kneel', 3, brea(P(KN, hd=(22, 0, 0), L=(-.14, .34, .60)), .007, .6), True)
# bow
BW = P(CI, hr=(0, -72, 0), sp=(0, -4, 2), hd=(0, 74, 0), hip=(0, 0, -.06), L=(-.02, .62, 1.34), Ld=(0, 1, 0), Lu=(.10, 0, 1), Lp=(-1, 0, -.4), R=(.02, .22, 1.30), Rd=(-.1, 1, .02), Ru=(-.5, 0, 1), Rp=(1, -.6, .1), fL=(-.06, .24, 0), fR=(.08, -.24, 0), yL=30, yR=82, gR=.8, gL=1); BD = P(BW, R=(.09, -.10, 1.385), sp=(0, -10, 0), Rp=(.8, -1, .15))
clip('bowidle', 2, brea(P(BW, L=(-.20, .42, 1.10), Ld=(.3, .9, -.35), Lu=(.45, .3, .9), R=(.12, .22, 1.06), hr=(2, -50, 0), hd=(0, 52, 0)), .008, 1, 2.), True); clip('bowdraw', .5, keyed([(0, BW), (.42, BD), (.5, BD)])); clip('bowhold', 1.4, brea(BD, .003, .3, 1.4), True); clip('bowfire', .42, keyed([(0, BD), (.05, P(BD, R=(.26, -.22, 1.38), L=(-.03, .63, 1.35), gR=.2)), (.16, P(BD, R=(.30, -.24, 1.34), gR=.2)), (.42, BW)]))
# life
CH = P(S_, hr=(-3, 0, 0), sp=(-8, 0, 0), hd=(-12, 0, 0), R=(.24, .08, 1.92), Rd=(0, .1, 1), Ru=(-.6, -1, .1), Rp=(1, .3, 0), L=(-.24, .08, 1.92), Ld=(0, .1, 1), Lu=(.6, -1, .1), Lp=(-1, .3, 0), gR=1, gL=1, fR=(.17, 0, 0), fL=(-.17, .03, 0))
def cheer(t): q = dict(CH); s = abs(math.sin(math.pi * t / .8)); q['hip'] = (0, 0, -.05 + .06 * s); q['R'] = (.24, .08, 1.74 + .18 * s); q['L'] = (-.24, .08, 1.74 + .18 * abs(math.sin(math.pi * t / .8 + .5))); q['sp'] = (-6 - 3 * s, 4 * math.sin(math.pi * t / .8), 0); return q
clip('cheer', 1.6, cheer, True); SW = P(CH, L=(-.27, .07, .80), Ld=DEF['Ld'], Lu=DEF['Lu'], Lp=DEF['Lp'], gL=.35, R=(.16, .10, 1.96), Ru=(.1, .35, 1), Rd=(-.5, 1, .2), sp=(-6, -6, 0)); clip('raise', 2.4, brea(SW, .01, 1, 2.4), True)
def talk(t):
    q = brea(S_)(t); a = math.sin(2*math.pi*t/3); b = math.sin(2*math.pi*t/1.5 + .6); q['R'] = (.24 + .05 * a, .30 + .06 * b, 1.02 + .07 * a); q['Rd'] = (-.1 + .3 * a, 1, .2 + .2 * b); q['Ru'] = (-.9, .1, .35 + .2 * a); q['Rp'] = (.6, -1, -.3); q['L'] = (-.26, .16 + .04 * a, .90 + .03 * b); q['Ld'] = (0, .9, -.4); q['Lu'] = (.8, .3, .4); q['hd'] = (2 * b, 5 * a, 2 * b); q['sp'] = (2, 3 * a, 0); return q
clip('talk', 3, talk, True); PT = P(S_, R=(.12, .66, 1.38), Rd=(0, 1, .04), Ru=(-.5, 0, 1), Rp=(1, -.2, -.6), sp=(4, 14, 0), hr=(2, 0, 0), hd=(-2, -10, 0), gR=.15, fL=(-.12, .14, 0)); clip('point', 2.2, keyed([(0, S_), (.35, P(PT, R=(.26, .30, 1.36))), (.55, PT), (1.8, PT), (2.2, S_)]))
CR = P(S_, R=(-.14, .24, 1.16), Rd=(-1, .25, .15), Ru=(0, .5, 1), Rp=(.8, .1, -.8), L=(.12, .28, 1.12), Ld=(1, .2, .1), Lu=(0, .5, 1), Lp=(-.8, .1, -.8), gR=.6, gL=.6, hd=(-3, 0, 0)); clip('crossed', 3, brea(CR), True)
SIT = P(S_, hip=(0, -.10, -.36), hr=(-6, 0, 0), sp=(-3, -4, 0), hd=(6, 6, 0), fR=(.16, .36, 0), fL=(-.16, .42, 0), kR=(.4, .5, 1), kL=(-.4, .5, 1), R=(.38, .26, .84), Rd=(.05, 1, -.25), Ru=(-1, 0, .25), Rp=(1, -1, 0), L=(-.38, .24, .84), Ld=(-.05, 1, -.25), Lu=(1, 0, .25), Lp=(-1, -1, 0)); clip('sit', 3, brea(SIT, .006, .8), True)
SB = P(SIT, L=(-.13, .12, 1.14), Ld=(.35, .1, 1), Lu=(.6, .8, 0), Lp=(-1, .3, -1), hd=(12, -4, -14), sp=(6, 0, -6), gL=.9); clip('sitbored', 3, brea(SB, .006, .8), True)
TH = P(S_, R=(.16, .52, 1.32), Rd=(-.8, .6, 0), Ru=(0, 0, 1), Rp=(1, -.2, -.5), gR=1, sp=(2, 8, 0), hd=(-2, -6, 0)); TD = P(TH, Ru=(0, .1, -1), R=(.16, .54, 1.24)); clip('thumbdown', 2.6, keyed([(0, S_), (.5, P(TH, Ru=(-.1, 1, .1))), (1.2, P(TH, Ru=(-.1, 1, .1))), (1.5, TD), (2.6, TD)])); clip('thumbup', 2.6, keyed([(0, S_), (.5, P(TH, Ru=(-.1, 1, .1))), (1.2, P(TH, Ru=(-.1, 1, .1))), (1.5, TH), (2.6, TH)]))
DR = P(S_, hip=(0, -.05, -.13), hr=(6, 0, 0), sp=(12, 0, 0), hd=(-14, 0, 0), R=(.16, .40, 1.12), Rd=(-.1, 1, .05), Ru=(-.4, 0, 1), L=(-.16, .40, 1.12), Ld=(.1, 1, .05), Lu=(.4, 0, 1), gR=1, gL=1, fR=(.19, -.08, 0), fL=(-.19, .10, 0), cp=30)
def drive(t): q = dict(DR); s = math.sin(2*math.pi*t/.5); q['hip'] = (0, -.05, -.13 + .014 * s); q['R'] = (.16, .40 + .03 * s, 1.12 + .02 * s); q['L'] = (-.16, .40 + .03 * s, 1.12 + .02 * s); q['sp'] = (12 + 1.6 * s, 0, 0); q['cp'] = 34 + 6 * s; return q
clip('drive', 1.0, drive, True); clip('whip', .6, keyed([(0, DR), (.18, P(DR, R=(.36, -.06, 1.66), Rd=(.2, -.2, 1), Ru=(0, -1, .2), sp=(2, -14, 0))), (.32, P(DR, R=(.16, .58, 1.18), Rd=(0, 1, -.2), Ru=(0, 1, .2), sp=(18, 10, 0))), (.6, DR)]))
JU = P(CI, hip=(0, 0, .02), hr=(10, -10, 0), sp=(8, 0, 0), hd=(-14, 6, 0), fL=(-.10, .26, .34), fR=(.12, -.30, .22), pR=48, pL=10, R=(.46, .06, 1.24), L=(-.44, .16, 1.26), Rd=(.4, .7, .2), Ld=(-.4, .7, .2), cp=36); clip('jump', .6, brea(JU, .01, 1, .6), True)
GT = P(S_, hip=(0, 0, -.20), hr=(4, 0, 0), sp=(2, 0, 0), hd=(14, 0, 0), R=(.30, .06, 1.72), Rd=(-.1, .5, 1), Ru=(-1, 0, .1), Rp=(1, .5, -.3), L=(-.30, .06, 1.72), Ld=(.1, .5, 1), Lu=(1, 0, .1), Lp=(-1, .5, -.3), fR=(.27, -.06, 0), fL=(-.27, .06, 0), kR=(.6, 1, 0), kL=(-.6, 1, 0), gR=.6, gL=.6)
def hold(t): q = dict(GT); s = math.sin(2*math.pi*t/.16) * .004 + .012 * math.sin(2*math.pi*t/1.6); q['hip'] = (0, 0, -.20 + s); q['R'] = (.30, .06, 1.72 + s); q['L'] = (-.30, .06, 1.72 + s); q['hd'] = (14 + 4 * math.sin(2*math.pi*t/1.6), 6 * math.sin(2*math.pi*t/1.6), 0); return q
clip('holdgate', 1.6, hold, True)
HM = P(S_, R=(.15, .10, 1.52), Rd=(-.3, .2, 1), Ru=(-.2, -1, .2), Rp=(1, .5, -.4), L=(-.15, .10, 1.52), Ld=(.3, .2, 1), Lu=(.2, -1, .2), Lp=(-1, .5, -.4), gR=.5, gL=.5, hd=(10, 0, 0)); clip('helmetoff', 3.0, keyed([(0, S_), (.8, HM), (1.2, HM), (1.8, P(HM, R=(.16, .22, 1.76), L=(-.16, .22, 1.76), hd=(-4, 0, 0))), (2.5, P(S_, R=(.15, .36, 1.0), L=(-.15, .36, 1.0), Rd=(-.2, 1, 0), Ld=(.2, 1, 0), Ru=(-1, 0, .3), Lu=(1, 0, .3), hd=(4, 0, 0))), (3.0, P(S_, hd=(4, 0, 0)))]))
clip('salute', 1.8, keyed([(0, S_), (.35, P(S_, R=(-.06, .20, 1.22), Rd=(-1, .1, .1), Ru=(0, .2, 1), Rp=(1, .1, -.5), gR=1)), (.85, P(S_, R=(-.06, .20, 1.22), Rd=(-1, .1, .1), Ru=(0, .2, 1), Rp=(1, .1, -.5), gR=1, hd=(8, 0, 0))), (1.4, P(S_, hd=(4, 0, 0))), (1.8, S_)]))
LV = P(S_, hip=(0, .06, -.10), sp=(22, 0, 0), hd=(-14, 0, 0), R=(.08, .52, 1.10), Rd=(0, 1, -.1), Ru=(-1, 0, .2), L=(-.08, .52, 1.02), Ld=(0, 1, -.1), Lu=(1, 0, .2), gR=1, gL=1, fL=(-.14, .22, 0), fR=(.14, -.20, 0), pR=10)
def lever(t): q = dict(LV); s = .5 - .5 * math.cos(2*math.pi*t/.8); q['R'] = (.08, .58 - .26 * s, 1.14 - .26 * s); q['L'] = (-.08, .58 - .26 * s, 1.06 - .26 * s); q['sp'] = (26 - 22 * s, 0, 0); q['hip'] = (0, .08 - .12 * s, -.08 - .08 * s); return q
clip('lever', .8, lever, True)
GIVE = P(S_, R=(.08, .56, 1.12), Rd=(0, 1, 0), Ru=(-1, 0, .1), L=(-.27, .07, .80), sp=(8, 6, 0), gR=.2, fL=(-.12, .16, 0)); clip('reach', 2.4, keyed([(0, S_), (.6, GIVE), (1.8, GIVE), (2.4, S_)]))
HG = P(S_, R=(.02, .42, 1.30), Rd=(-.7, .7, .1), Ru=(0, 0, 1), Rp=(1, 0, -.2), L=(-.02, .42, 1.18), Ld=(.7, .7, .1), Lu=(0, 0, 1), Lp=(-1, 0, -.2), sp=(10, 0, 0), hd=(8, 26, 14), gR=.2, gL=.2, fL=(-.10, .10, 0)); clip('hug', 3, brea(HG, .007, .6), True)
# ------------------------------------------------------------------ three bare-handed styles, acted out on video (see capture.py)
import json, os
CAP = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'moves.json'))); ARM, LEG = .52, .84
turn = lambda v, a: np.array([v[0]*math.cos(a) - v[1]*math.sin(a), v[0]*math.sin(a) + v[1]*math.cos(a), v[2]])
FEET = dict(storm=dict(hip=(0, .02, -.10), fL=(-.13, .24, 0), fR=(.17, -.24, 0), yL=-4, yR=42, pR=8), stone=dict(hip=(0, 0, -.20), fL=(-.27, .16, 0), fR=(.29, -.20, 0), yL=-22, yR=40), wind=dict(hip=(0, 0, -.15), fL=(-.15, .30, 0), fR=(.19, -.26, 0), yL=-6, yR=48))
def acted(n, view=0, hits=(), dur=None, step=0, open_=0, drop=0, lift=0):  # view: turn the whole move so it goes forward. hits: (second, hand, right, forward, up)
    c = {k: np.array(v) for k, v in CAP[n].items()}; N = len(c['yaw']); D0 = (N - 1) / 24; D = dur or D0; st = n[:-1] if n != 'roar' else 'storm'; B = dict(FEET[st]); a = math.radians(view); sty = st
    def at(k, t): return np.array([np.interp(t * 24, np.arange(N), c[k][:, j]) for j in range(c[k].shape[1])]) if c[k].ndim > 1 else np.interp(t * 24, np.arange(N), c[k])
    def f(t_):
        t = t_ / D * D0; q = P(None, **B); q['rel'] = 1; y = np.clip(at('yaw', t) + view, -80, 80); hy = y * .5; go = sum(math.exp(-((t - h[0]) / .10) ** 2) for h in hits); go = min(1, go); fw = max((1 / (1 + math.exp(-(t - h[0] + .10) / .035)) for h in hits), default=0) * (1 - max(0, (t_ - D * .72) / (D * .28)))
        q['hr'] = (6 + 6 * go, hy, 0); q['sp'] = (6 + 9 * go, y - hy, np.clip(at('tilt', t), -22, 22) * .7); q['hd'] = (-9 - 8 * go, np.clip(-y * .92, -74, 74), 0); h0 = np.array(B['hip']); q['hip'] = tuple(h0 + [0, .16 * fw + step * .5 * fw, -.03 * go - drop * go])
        if step: k = np.clip(fw * 1.0, 0, 1); q['fL'] = (B['fL'][0], B['fL'][1] + step * k, .13 * math.sin(math.pi * k)); q['pR'] = 28 * k + B.get('pR', 0) * (1 - k)
        for S in 'LR':
            v = turn(at(S, t), a); e = turn(at(S + 'e', t), a); hd = turn(at(S + 'h', t), a)
            for h in hits:
                if S in h[1]: k = math.exp(-((t - h[0]) / .075) ** 2) * .9; v = v * (1 - k) + np.array([h[2] * (1 if S == 'R' or len(h[1]) < 2 else -1), h[3], h[4]]) * k
            if lift and S in hits[0][1]: k = math.exp(-((t - hits[0][0] + .17) / .085) ** 2) * lift; v = v * (1 - k) + np.array([.16 * (1 if S == 'R' else -1), -.10, .92]) * k; e = e * (1 - k) + np.array([.42 * (1 if S == 'R' else -1), .05, .42]) * k  # a bigger wind-up, so everyone can see it coming
            pole = e - v * (e @ v) / max(v @ v, 1e-3); sg = 1 if S == 'R' else -1; pole = nz(pole + np.array([.10 * sg, -.10, -.12])); q[S] = tuple(v * ARM); q[S + 'p'] = tuple(pole); d = nz(v - e)
            if open_: d = nz(d * .35 + hd * .75 + np.array([0, 0, .25])); q[S + 'u'] = (-sg * .9, .25, .35); q['g' + S] = .06
            else: q[S + 'u'] = (-sg * .55, .1, .85) if abs(d[2]) < .8 else (-sg * .8, .7, .1); q['g' + S] = 1
            q[S + 'd'] = tuple(d)
        if 'foot' in c:  # the kick
            k = np.clip((t - .20) / .16, 0, 1) * np.clip((.98 - t) / .22, 0, 1); k = k*k*(3 - 2*k); ft = turn(at('foot', t), a); kn = turn(at('knee', t), a); g = math.exp(-((t - hits[0][0]) / .11) ** 2); hz = .92 + q['hip'][2]; T = np.array([ft[0] * .4 + .08, max(.1, ft[1]) * LEG, hz + ft[2] * LEG]); T = T * (1 - g) + np.array([.04, .84, 1.12]) * g; r = np.array(B['fR']); q['fR'] = tuple(r * (1 - k) + np.array([T[0], T[1], max(.05, T[2])]) * k); q['pR'] = -52 * k; q['kR'] = tuple(np.array([.5, .8, 0]) * (1 - k) + np.array([.5, .5, .7]) * k); q['hr'] = (6 - 26 * k, hy + 12 * k, 0); q['sp'] = (6 - 6 * k, y - hy, 0); q['hip'] = (0, .05 * k, B['hip'][2] + .08 * k); q['yL'] = -4 - 40 * k; q['hd'] = (6 * k, np.clip(-y - 10 * k, -74, 74), 0)
        q['cp'] = 6 + 26 * go; return q
    return D, f
def still(n, open_=0, a=.012, T=1.6, view=0, bounce=0):
    D, f = acted(n, open_=open_, view=view); b = f(D * .5); g = brea(b, 0, 1.5, T); return lambda t: (lambda q: (q.update(hip=tuple(np.array(b['hip']) + [.012 * math.sin(2*math.pi*t/T), 0, a * math.sin(4*math.pi*t/T if bounce else 2*math.pi*t/T)]), R=tuple(np.array(b['R']) + [.01 * math.sin(2*math.pi*t/T), .012 * math.cos(2*math.pi*t/T), .012 * math.sin(2*math.pi*t/T + 1)]), L=tuple(np.array(b['L']) + [.01 * math.cos(2*math.pi*t/T), .012 * math.sin(2*math.pi*t/T), .012 * math.cos(2*math.pi*t/T + 1)])), q)[1])(g(t))
def add(n, *x, **k): D, f = acted(n, *x, **k); clip(n, D, f)
clip('storm0', 1.2, still('storm0', a=.018, T=1.2, bounce=1), True); clip('stone0', 2.4, still('stone0', a=.010, T=2.4), True); clip('wind0', 2.4, still('wind0', 1, .014, 2.4), True)
# seconds are counted from the start of each piece of video
add('storm1', hits=[(.50, 'L', .10, .96, .02)], dur=.62, step=.10); add('storm2', hits=[(.30, 'R', -.12, .80, .34)], dur=.46, step=.10); add('storm3', hits=[(.29, 'L', .10, .90, -.10), (.72, 'R', -.10, .92, -.12)], dur=.86, step=.18); add('storm4', 90, [(.50, '', 0, 0, 0)], dur=.92); add('roar', hits=[])
add('stone1', hits=[(.36, 'R', -.22, .90, .04)], dur=.86, step=.20, lift=.6); add('stone2', hits=[(.44, 'R', -.10, .84, -.34)], dur=.88, step=.20, drop=.05, lift=.95); add('stone3', hits=[(.47, 'R', -.12, .92, .08)], dur=.90, step=.24, lift=.55); add('stone4', hits=[(.40, 'RL', .06, .70, -.62)], dur=1.05, step=.30, drop=.20, lift=1)
add('wind1', -34, [(.24, 'LR', .16, .90, .10)], dur=.62, step=.10, open_=1); add('wind2', -52, [(.27, 'LR', .18, .92, .06)], dur=.62, step=.12, open_=1); add('wind3', 58, [(.29, 'LR', .14, .96, .0)], dur=.70, step=.22, open_=1); add('wind4', 50, [(.62, 'LR', .12, .97, .12)], dur=1.15, step=.30, open_=1)
def spin(t):  # the turning kick: wind up, all the way round, heel through at head height
    k = np.clip((t - .16) / .50, 0, 1); e = k*k*(3 - 2*k); b = still('storm0')(0); q = dict(b); q['hr'] = (4 - 16 * math.sin(math.pi * e), b['hr'][1] - 24 * math.sin(math.pi * min(1, t / .30)) + 360 * e, 0); l = np.clip((t - .30) / .18, 0, 1) * np.clip((.78 - t) / .16, 0, 1); l = l*l*(3 - 2*l); q['hip'] = (0, .06 * e * (1 - np.clip((t - .75) / .2, 0, 1)), b['hip'][2] + .10 * l); a = math.radians(360 * e); base = turn(np.array(b['fL']), a); q['fL'] = (base[0] * .4, base[1] * .4, .05 * math.sin(math.pi * e)); q['yL'] = b['yL'] - 360 * e if e < 1 else b['yL']; sw = math.radians(-150 + 330 * np.clip((t - .30) / .42, 0, 1)); K = np.array([-math.sin(sw) * .55, math.cos(sw) * .92, 1.22]); r = turn(np.array(b['fR']), a); q['fR'] = tuple(r * (1 - l) + K * l); q['pR'] = -20 * l; q['yR'] = b['yR'] - 360 * e if e < 1 else b['yR']; kv = turn(np.array([.5, .7, .3]), a); q['kR'] = tuple(kv); q['kL'] = tuple(turn(np.array([-.2, 1, 0]), a)); m = math.sin(math.pi * e)
    for S, sg in (('L', -1), ('R', 1)):
        v = np.array(b[S]) * (1 - .4 * m) + np.array([sg * .34, .02, -.05]) * m
        for c in (S,): q[c] = tuple(turn(v, a))
        for c in (S + 'd', S + 'u', S + 'p'): q[c] = tuple(turn(np.array(b[c]), a))
    q['sp'] = (4 + 8 * m, 14 * m, 10 * m); q['hd'] = (-6, 40 * m, 0); q['cp'] = 40 * m; return q
clip('storm5', .95, spin)
# ------------------------------------------------------------------ bake
def bake(J, fps=30):
    rig = Rig(J); out = {}
    for n, (dur, fn, loop) in C.items():
        k = max(2, round(dur * fps)); R = []; T = []
        for i in range(k + 1): r, t, _ = rig.solve(fn(dur * i / k if not loop else (dur * i / k) % dur)); R.append(r); T.append(t)
        out[n] = (dur, np.array(R), np.array(T), loop)
    return out
def quats(R):  # rotation matrices -> quaternions (w,x,y,z), continuous
    from scipy.spatial.transform import Rotation as Ro
    s = R.shape; q = Ro.from_matrix(R.reshape(-1, 3, 3)).as_quat()[:, [3, 0, 1, 2]].reshape(*s[:-2], 4)
    for i in range(1, len(q)): f = (q[i] * q[i-1]).sum(-1) < 0; q[i][f] *= -1
    return q
