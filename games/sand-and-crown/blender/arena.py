# The old, broken Colosseum: tall on one side, fallen on the other, brick arches inside, walls under the floor, lit arches outside.
# Shaped after the four photos Yaya sent (Dec 26, 2026).
#   python arena.py OUT [render]
import bpy, sys, os, math, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mb import MB
import atlas, ground
OUT = sys.argv[1]; os.makedirs(OUT + '/tex', exist_ok=True)
A, B, WALL = 62., 42., 4.6; BAYS = 80
TIERS = [(2.0, 5.2, 8), (13.4, 17.5, 10)]  # start depth, height, rows
RD, RH, PD = 1.0, .74, 2.6                                      # row depth/height, walkway
OUTER, TOP, LOW = 45., 43., 39.5
BROKEN = [1, 2, 7, 8, 12, 13, 16, 18]   # upper seat blocks that have fallen in (18 degrees each)
def P(t, d, z): return np.array([(A + d) * math.cos(t), (B + d) * math.sin(t), z])
def ring(mb, prof, cell='stone', col=(1, 1, 1), n=160, t0=0, t1=2*math.pi, period=4., smooth=False, skip=None, cols=None):
    prof = np.array(prof, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(prof, axis=0), axis=1))]); T = np.linspace(t0, t1, n + 1); arc = np.concatenate([[0], np.cumsum([np.linalg.norm(P(T[i+1], prof[0][0], 0) - P(T[i], prof[0][0], 0)) for i in range(n)])])
    k = round(arc[-1] / period) * period / arc[-1] if t1 - t0 > 6.28 else 1
    for j in range(len(prof) - 1):
        V = []; U = []; F = []
        for i, t in enumerate(T): V += [P(t, *prof[j]), P(t, *prof[j+1])]; U += [[arc[i] * k, L[j]], [arc[i] * k, L[j+1]]]
        for i in range(n):
            if skip and skip((T[i] + T[i+1]) / 2, j): continue
            F.append((2*i, 2*i+1, 2*i+3, 2*i+2))
        c = np.tile(np.asarray(cols[j] if cols else col, float), (len(V), 1)); mb.add(np.array(V), F, cell, c, period, np.array(U), smooth)
def frame(t, d, z=0):  # local axes on the ellipse: right, outward, up
    e = 1e-3; r = P(t + e, d, 0) - P(t - e, d, 0); r /= np.linalg.norm(r); o = np.array([r[1], -r[0], 0]); return P(t, d, z), r, o
class Loc:  # build in local bay space then place
    def __init__(s, mb, t, d, z=0, flip=1): s.mb = mb; s.turn = flip > 0; s.o, s.r, s.n = frame(t, d, z); s.n = s.n * flip
    def __enter__(s): s.i = len(s.mb.V); s.f = len(s.mb.F); return s.mb
    def __exit__(s, *a):
        s.mb.xf(s.i, np.stack([s.r, s.n, [0, 0, 1]], 1), s.o)
        if s.turn:  # this placement mirrors the piece, so turn its faces back to the outside
            for i in range(s.f, len(s.mb.F)): s.mb.F[i] = s.mb.F[i][::-1]; s.mb.U[i] = s.mb.U[i][::-1]
def arch(mb, w, h, W, H, depth, y=0, seg=8, cell='stone', col=(1, 1, 1), back=None, z0=0):  # a wall W x H with an arched hole w x h; front faces +y
    r = w / 2; cz = z0 + h - r; pts = [(-r, z0)] + [(-r * math.cos(math.pi * i / seg), cz + r * math.sin(math.pi * i / seg)) for i in range(seg + 1)] + [(r, z0)]
    V = []; F = []
    for x, z in pts: V += [(x, y, z), (x, y - depth, z)]
    out = [(-W/2, z0)] + [(-W/2 + W * i / seg if 0 < i < seg else (-W/2 if i == 0 else W/2), z0 + H if 0 < i < seg else z0 + H) for i in range(seg + 1)] + [(W/2, z0)]
    base = len(V); V += [(x, y, z) for x, z in out]; n = len(pts)
    for i in range(n - 1): F.append((base + i, 2*i, 2*(i+1), base + i+1)); F.append((2*i, 2*i+1, 2*i+3, 2*i+2))
    F = [f[::-1] for f in F]; mb.add(np.array(V, float), F, cell, col)
    if back is not None:
        q = [(x, y - depth, z) for x, z in pts]; m_ = [(x * .55, y - depth, z0 + (z - z0) * .8) for x, z in pts]; k = len(q); mb.add(np.array(q + m_ + [(0, y - depth, z0 + h * .3)]), [(i + 1, i, k + i, k + i + 1) for i in range(k - 1)] + [(k + i + 1, k + i, 2 * k) for i in range(k - 1)] + [(0, k - 1, 2 * k - 1, k), (k, 2 * k - 1, 2 * k)], 'glow', np.array([(.30, .10, .025)] * k + [(.75, .32, .09)] * k + [(1, .53, .15)]) * back, flip=True)
def column(mb, x, y, z, h, r, cell='stone', col=(1, 1, 1), n=12):
    mb.box((x, y, z + .12 * r * 4), (r * 2.9, r * 2.9, r * .9), cell, col); mb.lathe((x, y, z), [(r * 1.25, r * .9), (r * 1.25, r * 1.2), (r, r * 1.5), (r * .97, h * .4), (r * .84, h - r * 1.7), (r * 1.0, h - r * 1.5), (r * 1.3, h - r * .7)], cell, col, n, cap=False); mb.box((x, y, z + h - r * .35), (r * 2.9, r * 2.9, r * .7), cell, col)
def hsh(i, k=0): return math.sin(i * 127.1 + k * 311.7) * 43758.5453 % 1
def deg(t): return math.degrees(t) % 360
def tall(t): return 48 < deg(t) < 250          # the side of the outer wall that still stands
def quad(mb, p, n, cell, col, uv):             # one flat face that looks toward n
    p = np.array(p, float); m = np.cross(p[2] - p[0], p[3] - p[1]); f = (0, 1, 2, 3) if m @ n > 0 else (3, 2, 1, 0); mb.add(p, [f], cell, col, 4., np.array(uv, float))
def rwall(mb, d0, d1, ts, zs, top, hole=None, cell='brick', col=(1, 1, 1), var=.12):   # a curved wall with a stepped, broken top and real window holes
    ts = list(ts); H = [top((a + b) / 2) for a, b in zip(ts, ts[1:])]; arc = 0
    for i, (a, b) in enumerate(zip(ts, ts[1:])):
        h = H[i]; w = np.linalg.norm(P(b, d0, 0) - P(a, d0, 0)); _, r, o = frame((a + b) / 2, d0); up = np.array([0, 0, 1.]); u0, u1 = arc, arc + w; arc = u1; c = np.array(col) * (1 - var / 2 + var * hsh(i, 3))
        if h <= zs[0] + .05: continue
        Z = [z for z in zs if z < h - .25] + [h]
        for j, (z0, z1) in enumerate(zip(Z, Z[1:])):
            if hole and j < len(Z) - 2 and hole(i, j):
                k = c * .55
                for t, n in ((a, r), (b, -r)): quad(mb, [P(t, d0, z0), P(t, d1, z0), P(t, d1, z1), P(t, d0, z1)], n * (1 if t == a else 1), cell, k, [(0, z0), (d1 - d0, z0), (d1 - d0, z1), (0, z1)])
                for z, n in ((z0, up), (z1, -up)): quad(mb, [P(a, d0, z), P(b, d0, z), P(b, d1, z), P(a, d1, z)], n, cell, k, [(u0, 0), (u1, 0), (u1, d1 - d0), (u0, d1 - d0)])
                continue
            for d, n in ((d0, -o), (d1, o)): quad(mb, [P(a, d, z0), P(b, d, z0), P(b, d, z1), P(a, d, z1)], n, cell, c, [(u0, z0), (u1, z0), (u1, z1), (u0, z1)])
        quad(mb, [P(a, d0, h), P(b, d0, h), P(b, d1, h), P(a, d1, h)], up, cell, c * .95, [(u0, 0), (u1, 0), (u1, d1 - d0), (u0, d1 - d0)])
        for t, g, n in ((a, H[i - 1] if i else zs[0], -r), (b, H[i + 1] if i < len(H) - 1 else zs[0], r)):
            g = max(g, zs[0])
            if g < h - .02: quad(mb, [P(t, d0, g), P(t, d1, g), P(t, d1, h), P(t, d0, h)], n, cell, c * .9, [(0, g), (d1 - d0, g), (d1 - d0, h), (0, h)])
def gate_zone(t): return min(abs(math.remainder(t, 2*math.pi)), abs(math.remainder(t - math.pi, 2*math.pi)))
IMP = math.pi / 2     # emperor's box
def build():
    m = {k: MB() for k in ('bowl', 'top', 'facade', 'box', 'gates', 'hypo', 'city')}
    # --- arena wall, dressed in marble, with bronze rail
    g = lambda t, j: gate_zone(t) < .105
    b = m['bowl']; ring(b, [(0, -.6), (0, .5), (.0, .5)], col=(.62, .56, .5), skip=g); ring(b, [(-.12, 0), (-.12, .55), (.02, .62)], 'marble', (.72, .62, .55), n=240, period=1.6, skip=g); ring(b, [(.02, .6), (.02, WALL - .5)], 'brick', (1, .92, .82), n=240, skip=g); ring(b, [(-.2, WALL - .5), (-.2, WALL - .1), (.8, WALL - .1)], 'marble', (.85, .78, .7), n=240, period=1.6, skip=g); ring(b, [(.02, WALL - .5), (-.2, WALL - .5)], 'marble', (.6, .55, .5), n=240, period=1.6, skip=g)
    ring(b, [(.8, WALL - .1), (2.0, WALL - .1), (2.0, 5.2)], col=(.95, .93, .9))
    for i in range(64):
        t = 2*math.pi * (i + .5) / 64
        if gate_zone(t) < .13 or abs(math.remainder(t - IMP, 2*math.pi)) < .17: continue
        with Loc(b, t, 0, flip=-1) as q:
            q.box((0, .12, WALL / 2), (.5, .28, WALL - .3), 'stone', (.95, .86, .74)); q.box((0, .16, WALL - .38), (.6, .4, .2), 'gold', (.9, .9, .9)); q.box((0, .16, .3), (.56, .4, .5), 'marble', (.6, .4, .35))
            if i % 4 == 1: q.grid(lambda u, v: ((u - .5) * 1.5, .34 + .05 * math.sin(u * 9) * v, WALL - .45 - 2.9 * v), 6, 5, 'linen', lambda u, v: (.42, .02, .02) if .12 < u < .88 and v < .85 else (.8, .5, .12), both=True)
            if i % 8 == 5: q.box((0, .2, 1.1), (1.5, .14, 1.7), 'plain', (.01, .008, .006)); [q.box((x, .3, 1.1), (.07, .07, 1.7), 'iron', (.5, .5, .5)) for x in np.linspace(-.6, .6, 6)]
    ring(b, [(.35, WALL + .75), (.35, WALL + .83), (.27, WALL + .83), (.27, WALL + .75), (.35, WALL + .75)], 'bronze', n=160, period=1.)
    for i in range(160): t = 2*math.pi*i/160; b.box(P(t, .31, WALL + .33), (.06, .06, .85), 'bronze')
    # --- seating: the lower rows are whole, the upper rows have fallen in in places
    seats = []; R = math.radians; per = 2 * math.pi; fallen = lambda t: int(deg(t) // 18) in BROKEN
    for k, (d0, z0, rows) in enumerate(TIERS):
        prof = []
        for r in range(rows): prof += [(d0 + r * RD, z0 + r * RH), (d0 + r * RD, z0 + (r + 1) * RH)]; seats.append([round(d0 + r * RD + .55, 2), round(z0 + (r + 1) * RH, 2), k])
        e = d0 + rows * RD; z = z0 + rows * RH; prof += [(e, z)] if k else [(e + 2.0, z)]; fix = [np.array((.96, .90, .80)) if abs(prof[i + 1][1] - prof[i][1]) < 1e-6 else np.array((.66, .56, .46)) for i in range(len(prof) - 1)]; ring(b, prof, cols=fix, skip=(lambda t, j: fallen(t)) if k else None)
        for i in range(20):
            t = per * (i + .5) / 20
            if k == 0 and (gate_zone(t) < .16 or abs(math.remainder(t - IMP, per)) < .2) or k and i in BROKEN: continue
            for r in range(rows * 2):
                with Loc(b, t, d0 + r * RD / 2 + .25, z0 + (r + 1) * RH / 2, flip=1) as q: q.box((0, 0, -.12), (1.15, .5, .28), 'stone', (.6, .53, .46))
    (d1, z1, n1) = TIERS[1]; ZA = TIERS[0][1] + TIERS[0][2] * RH; DA = 12.0; ZB = z1 + n1 * RH; DB = 25.6; ZC = ZB + 6.4
    seats += [[11.2, round(ZA, 2), 2], [24.6, round(ZB, 2), 3]]     # people standing in front of the arches
    ring(b, [(d1 + n1 * RD - .02, ZB), (DB, ZB)], 'brick', (.95, .86, .74))
    for i in BROKEN:                                              # bare vaults where the seats were
        t0 = R(i * 18); rise = (ZB - z1 + .3) / (DB - DA); sl = lambda d: z1 - .3 + (d - DA) * rise
        b.grid(lambda u, v: P(t0 + R(18) * u, DA + (DB - DA) * v, sl(DA + (DB - DA) * v) + (.0 if u in (0, 1) else .45 * (hsh(round(u * 12), i + round(v * 9) * 7) - .6))), 12, 9, 'brick', lambda u, v: np.array((.92, .80, .68)) * (.8 + .25 * hsh(round(u * 12), round(v * 9))), 4., uv=lambda u, v: (u * 24, v * 15), smooth=False, flip=True)
        for sd in (0, 18):                                          # close the cut edge of the seats beside it
            for j in range(n1 + 2): d = d1 + (j - 1) * RD + .5; h = min(ZB, max(z1, z1 + j * RH)) + .12 + .5 * hsh(j, i + sd) - sl(d) + 1; b_ = R(i * 18 + sd + (.35 if sd == 0 else -.35)); q_ = Loc(b, b_, d, sl(d) - 1, flip=1); q_.__enter__().box((0, 0, h / 2), (.7, 1.04, h), 'brick', (.95, .84, .72)); q_.__exit__()
        for f in range(6):
            t = t0 + R(18) * (f + .5) / 6; cut = 3 + int(6 * hsh(i, f))
            for j in range(9):
                d = DA + .3 + (j + .5) * 1.45; h = (1.5 if j < cut else 2.6) * (.55 + .6 * hsh(i * 9 + j, f)); 
                with Loc(b, t, d, sl(d), flip=1) as q: q.box((0, 0, h / 2 - .5), (.8, 1.5, h + 1.0), 'brick', np.array((1, .88, .75)) * (.8 + .3 * hsh(j, i + f)))
    # --- the two rings of brick arches you see from the sand
    tp = m['top']
    def arcade(mb, d, z, H, n, w, h, dep, seed, back, top):
        ring(mb, [(d - .16, z + H - .5), (d - .16, z + H - .1), (d + 1.2, z + H - .1)], 'stone', (.88, .78, .66), n=160)
        for i in range(n):
            t = per * (i + .5) / n; W = np.linalg.norm(P(per * (i + 1) / n, d, 0) - P(per * i / n, d, 0)) + .03; c = np.array((1, .95, .88)) * (.84 + .24 * hsh(i, seed)); ww = w * (.86 + .25 * hsh(i, seed + 1)); hh = h * (.86 + .2 * hsh(i, seed + 2))
            with Loc(mb, t, d, 0, flip=-1) as q:
                arch(q, ww, hh, W, H - .4, dep, 0, 8, 'brick', c, back, z)
                if hsh(i, seed + 5) > .35: q.box((-W / 2, .1, z + H * .42), (.62, .34, H * .84), 'stone', c * .92)
                for s_ in (0, 1): # broken stubs of the next floor
                    g = top * hsh(i * 2 + s_, seed + 7) ** 1.6; q.box((W * (s_ - .5) / 2, -1.0, z + H - .1 + g / 2), (W / 2 + .02, 1.7, g + .1), 'brick', c * (.85 + .2 * hsh(i, s_)))
    arcade(tp, DA, ZA, z1 - ZA + .1, 80, 2.9, 4.9, 1.9, 1, 1, .0); arcade(tp, DB, ZB, 6.4, 72, 4.0, 5.1, 2.6, 21, 1, 1.5); ring(tp, [(DB + .8, ZC - .1), (OUTER - 8.8, ZC - .3), (LOW, ZC - 1.4)], 'brick', (.8, .72, .62))
    for i in range(9):                                           # the few columns still standing on the walkway
        t = R([24, 27, 58, 122, 126, 152, 203, 311, 337][i]); hh = [6.6, 3.1, 6.6, 6.6, 4.4, 2.6, 6.6, 6.6, 3.6][i]
        with Loc(tp, t, DB - 1.1, ZB, flip=-1) as q: column(q, 0, 0, 0, hh, .42, 'marble', (.95, .86, .76), 12)
    # --- the tall wall behind, with its square windows, stepping down where it broke
    def crest(t):
        g = deg(t); e = min(g - 48, 250 - g); i = int(g / 1.5); return 45.6 + .9 * hsh(i, 2) - (2.6 if hsh(int(g / 7), 5) > .72 else 0) - max(0, 9 - e) * 1.25 + (.6 if i % 2 else 0)
    n = 134; ts = np.linspace(R(48), R(250), n + 1); rwall(tp, OUTER - 9, OUTER - 7, ts, [ZC - 1, 34.6, 36.4, 39.6, 41.3], crest, lambda i, j: (j == 1 and i % 3 == 1) or (j == 3 and i % 3 == 2 and hsh(i, 9) > .25), col=(1, .93, .84)); ring(tp, [(OUTER - 7.1, 40.6), (OUTER - .9, 42.4)], 'brick', (.7, .62, .54), n=n, t0=R(50), t1=R(247))
    ring(tp, [(OUTER - 9.2, 37.6), (OUTER - 9.3, 38.1), (OUTER - 8.9, 38.1)], 'stone', (.9, .8, .68), n=n, t0=R(52), t1=R(245))
    top = 45.0
    # --- outside: the tall half keeps its three storeys of arches and the attic; the low half is the bare inner ring
    f = m['facade']; H3 = [0, 11.2, 22.4, 33.4]
    def bay(q, W, s, wide, pil, c):
        h = H3[s + 1] - H3[s]; arch(q, wide, 7.4 if s == 0 else 6.9, W, h, 2.8, 0, 10, z0=H3[s] + (0 if s == 0 else 1.0), col=c, back=1, cell='stone' if pil else 'brick')
        if s: q.box((0, -.6, H3[s] + .5), (W, 1.2, 1.0), 'stone', c * .95)
        q.box((0, .15, H3[s + 1] - .55), (W, 1.1, .5), 'stone', c * .95)
        if pil: q.box((0, .35, H3[s + 1] - .2), (W, 1.5, .28), 'stone', c); q.lathe((-W/2, 0, H3[s] + .4), [(.78, 0), (.78, .4), (.6, .6), (.55, h - 2.4), (.62, h - 2.2), (.85, h - 1.6), (.85, h - 1.3)], 'stone', c, 10, cap=False); q.box((-W/2, .1, H3[s] + .3), (1.8, 1.6, .7), 'stone', c * .9)
        else: q.box((-W/2, .06, H3[s] + h / 2), (.9, .4, h - .8), 'stone', c * .95)
    for i in range(BAYS):
        t = per * (i + .5) / BAYS; up = tall(t); D = OUTER if up else LOW; W = np.linalg.norm(P(per * (i + 1) / BAYS, D, 0) - P(per * i / BAYS, D, 0)) + .02; c = np.array((1, .95, .87)) * (.86 + .2 * hsh(i, 40))
        with Loc(f, t, D, 0, flip=1) as q:
            for s in range(3 if up else 2): bay(q, W, s, 4.3 if up else 3.9, up, c)
            if up:
                q.box((0, -.5, (H3[3] + 43) / 2), (W, 1, 43 - H3[3]), 'stone', c); q.box((-W/2, .1, (H3[3] + 42) / 2), (.9, .4, 42 - H3[3]), 'stone', c); q.box((0, .3, 42.7), (W, 1.5, .5), 'stone', c)
                if i % 2: q.box((0, .02, H3[3] + 5.2), (1.7, .2, 2.2), 'plain', (.04, .03, .022)); q.box((0, .08, H3[3] + 3.9), (2.3, .4, .25), 'stone', c)
                for xx in (-W/4, W/4): q.box((xx, .5, H3[3] + 7.3), (.45, 1.0, .5), 'stone', c)
                for s_ in (0, 1): g = 2.2 * hsh(i * 2 + s_, 44); q.box((W * (s_ - .5) / 2, -.6, 43 + g / 2 - .1), (W / 2 + .02, 1.2, g), 'stone', c * .95)
    lo = np.linspace(R(250), R(408), 118); rwall(f, LOW - 1.4, LOW, lo, [22.2, 24.6, 27.0], lambda t: 29.2 + 1.5 * hsh(int(deg(t) / 1.35), 60) - (2.4 if hsh(int(deg(t) / 6), 61) > .7 else 0), lambda i, j: j == 1 and i % 3 == 1, col=(1, .93, .84))
    for (g0, g1) in ((250, 257.5), (48, 40.5)):                  # the great sloping ends of the broken wall
        ts = np.linspace(R(g0), R(g1), 27); ts = ts if ts[1] > ts[0] else ts[::-1]; near = lambda t, a_=g0, b_=g1: abs((deg(t) - a_) / (b_ - a_))
        rwall(f, LOW - .2, OUTER - .5, ts, [0, 6, 12, 18, 24, 30, 36], lambda t: 43.6 - 6 * near(t) - 24 * near(t) ** 1.7 + .5 * hsh(int(near(t) * 26), 70), col=(1, .93, .84)); rwall(f, OUTER - 7.2, LOW, ts, [28, 34], lambda t: 41 - 13 * near(t) ** .8, col=(.9, .8, .7))
    ring(f, [(OUTER + 7, .05), (LOW - .5, .3)], col=(.72, .66, .58))
    # --- emperor's box
    x = m['box']; W, D = 15., 8.
    with Loc(x, IMP, 0, 0, flip=-1) as q:
        z = 5.6; q.box((0, -D/2 + 1.6, z / 2), (W, D, z), 'marble', (.95, .9, .84), period=2); q.box((0, -D/2 + 1.7, z + .1), (W + .7, D + .7, .3), 'marble', (.9, .6, .5), period=2); q.box((0, 1.75, z - .55), (W + .3, .25, .35), 'gold')
        for xx in np.linspace(-W/2 + .6, W/2 - .6, 6): column(q, xx, 1.0 if abs(xx) > 3 else 1.0, z + .25, 6.2, .32, 'marble', (1, .95, .9), 14) if abs(xx) > 3 else None
        for xx in (-W/2 + .6, W/2 - .6): column(q, xx, -5.4, z + .25, 6.2, .32, 'marble', (1, .95, .9), 14)
        q.box((0, -2.2, z + 6.65), (W + .6, D + .8, .55), 'marble', (.95, .9, .85), period=2); q.box((0, 1.85, z + 6.65), (W + .7, .1, .3), 'gold'); q.box((0, -2.2, z + 7.05), (W + 1.2, D + 1.4, .28), 'marble', period=2)
        V = np.array([(-W/2 - .5, 2.4, z + 7.2), (W/2 + .5, 2.4, z + 7.2), (0, 2.4, z + 9.8), (-W/2 - .5, -6.8, z + 7.2), (W/2 + .5, -6.8, z + 7.2), (0, -6.8, z + 9.8)]); q.add(V, [(1, 0, 2), (3, 4, 5), (0, 3, 5, 2), (4, 1, 2, 5)], 'marble', (.9, .82, .75), 2)
        q.lathe((0, 2.45, z + 8.1), [(.72, 0), (.72, .08), (.5, .2), (.01, .28)], 'gold', (1, 1, 1), 20, 'y'); [q.lathe((sx, 2.0, z + 7.3 if abs(sx) > 1 else z + 9.8), [(.05, 0), (.22, .1), (.1, .5), (.34, .8), (.34, 1.1), (.1, 1.4), (.01, 1.7)], 'gold', (1, 1, 1), 10) for sx in (-W/2 - .2, 0, W/2 + .2)]
        for sg in (-1, 1):  # purple drapes
            q.grid(lambda u, v: (sg * (W/2 - .25 - 2.4 * (1 - u) * (1 - .55 * math.sin(math.pi * min(1, v * .75)) ** 1)), 1.2 + .14 * math.sin(u * 22), z + 6.35 - 6 * v), 22, 8, 'linen', (.17, .015, .17), both=True); q.grid(lambda u, v: (sg * (2.0 + u * 3), 2.02 + .03 * math.sin(u * 12), z - .5 - 3.6 * v + .5 * (1 if v > .9 else 0) * abs(u - .5) * 2), 8, 8, 'linen', lambda u, v: (.17, .015, .17) if .08 < u < .92 and v < .85 else (.8, .5, .12), both=True); q.lathe((sg * 3.5, 2.08, z - 2.0), [(.55, 0), (.55, .06), (.4, .1), (.01, .14)], 'gold', (1, 1, 1), 16, 'y')
        q.box((0, -6.2, z + 3.3), (W - .4, .3, 6.4), 'linen', (.13, .015, .13), period=2)
        for j in range(3): q.box((0, -3.3, z + .35 + j * .22), (5.4 - j * .8, 3.6 - j * .7, .22), 'marble', (.95, .9, .84), period=2)
        zt = z + .9; q.box((0, -3.5, zt + .28), (1.35, 1.1, .56), 'gold'); q.box((0, -3.45, zt + .62), (1.1, 1.0, .14), 'cloth', (.3, .03, .28)); q.box((0, -4.0, zt + 1.35), (1.35, .16, 1.8), 'gold'); q.box((0, -3.9, zt + 1.35), (1.0, .1, 1.5), 'cloth', (.3, .03, .28)); q.lathe((0, -4.0, zt + 2.35), [(.42, -.06), (.42, .06), (.2, .14), (.01, .16)], 'gold', (1, 1, 1), 16, 'y')
        for sg in (-1, 1): q.box((sg * .72, -3.4, zt + .8), (.18, 1.1, .16), 'gold'); q.lathe((sg * .72, -2.85, zt + .98), [(.13, -.13), (.17, 0), (.1, .14), (.01, .18)], 'gold', (1, 1, 1), 8); q.box((sg * 5, -3.2, z + .5), (1.7, .8, .5), 'marble', (.8, .7, .6)); q.box((sg * 5, -3.2, z + .82), (1.6, .75, .16), 'cloth', (.35, .03, .03))
        q.box((0, 1.5, z + .75), (W - 1, .14, .1), 'gold'); [q.box((xx, 1.5, z + .45), (.08, .08, .6), 'gold') for xx in np.linspace(-W/2 + .6, W/2 - .6, 25)]
    # --- the walls under the arena floor (seen in The Falling Floor)
    hp = m['hypo']
    for j in range(-6, 6):
        y = j * 4 + 2.0; X = 56 * math.sqrt(max(0, 1 - (y / 37) ** 2)); x = -X; k = 0
        while x < X:
            L = 1.6 + 2.6 * hsh(k, j + 50); gap = hsh(k, j + 90) > .84; h = 2.2 + 1.7 * hsh(k // 3, j + 70) + .5 * hsh(k, j)
            if not gap: hp.box((x + L / 2, y + .12 * (hsh(k, 8) - .5), h / 2), (L + .02, .85, h), 'brick', np.array((1, .9, .78)) * (.72 + .35 * hsh(k, j + 9)))
            if hsh(k, j + 30) > .8 and abs(x) > 24: hp.box((x + L / 2, y + 2, h * .35), (.8, 3.4, h * .7), 'brick', (.85, .76, .66))
            x += L; k += 1
    # --- the two gates (the way in, and the way out)
    gt = m['gates']
    for t in (0, math.pi):
        with Loc(gt, t, 0, 0, flip=-1) as q:
            arch(q, 5.2, 6.0, 12, 8.2, 3.0, 1.0, 12, col=(1, .95, .88)); q.box((0, 1.0, 8.4), (12.6, 1.4, .5), 'marble', (.9, .8, .72), period=2); q.box((0, -1, 9.2), (11, 3.6, 1.2), 'stone', (.95, .9, .84))
            for sg in (-1, 1): column(q, sg * 3.7, 1.5, 0, 7.6, .42, 'marble', (.9, .62, .52), 14); q.box((sg * 6.0, -1.0, 4.1), (.2, 4.0, 8.2), 'stone', (.9, .85, .78)); q.lathe((sg * 4.8, 1.0, 8.6), [(.5, 0), (.4, .3), (.2, .5), (.55, 1.0), (.6, 1.2)], 'bronze', (1, 1, 1), 12); q.box((sg * 2.62, -4.5, 3), (.1, 6, 6), 'stone', (.3, .26, .22))
            q.box((0, -7.5, 3), (6, .1, 6.2), 'plain', (.006, .005, .004)); q.box((0, -4.5, 6.05), (6, 6, .1), 'stone', (.2, .17, .15)); q.lathe((0, 1.02, 7.05), [(.62, 0), (.62, .1), (.4, .3), (.01, .36)], 'gold', (1, 1, 1), 18, 'y')
    # --- Rome around it
    c = m['city']; rng = np.random.default_rng(4); n = 0
    while n < 400:
        a = rng.uniform(0, per); r = rng.uniform(150, 620); px, py = r * math.cos(a) * 1.1, r * math.sin(a); 
        if abs(px) < 75 and py < 0 and py > -420: continue
        w, dd, h = rng.uniform(9, 22), rng.uniform(8, 17), rng.uniform(6, 17); hill = 26 * math.exp(-((px - 330) ** 2 + (py - 240) ** 2) / 26000) + 32 * math.exp(-((px + 360) ** 2 + (py + 200) ** 2) / 30000) + 22 * math.exp(-((px + 200) ** 2 + (py - 380) ** 2) / 24000); rot = round(a * 4) / 4 + rng.uniform(-.1, .1); k = rng.uniform(.75, 1.05); wall = np.array([(.95, .78, .6), (.95, .88, .76), (.85, .6, .45), (.98, .92, .85)][rng.integers(4)]) * k; i0 = len(c.V)
        c.box((0, 0, h / 2 - 6), (w, dd, h + 12), 'stone', wall); e = .7; rz = h; V = np.array([(-w/2 - e, -dd/2 - e, rz), (w/2 + e, -dd/2 - e, rz), (w/2 + e, dd/2 + e, rz), (-w/2 - e, dd/2 + e, rz), (-w/2 + dd/2.4, 0, rz + dd * .24), (w/2 - dd/2.4, 0, rz + dd * .24)]); c.add(V, [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)], 'leather', np.array((1.6, .95, .75)) * k, 3)
        for fl in range(int(h // 3.6)):
            for xx in np.arange(-w/2 + 1.8, w/2 - 1, 3.6):
                for sy in (-1, 1): X, Y, Z = xx, sy * (dd/2 + .04), 2 + fl * 3.4; c.add(np.array([(X-.5, Y, Z-.7), (X+.5, Y, Z-.7), (X+.5, Y, Z+.7), (X-.5, Y, Z+.7)]), [(0, 1, 2, 3)], 'plain', (.04, .03, .025), flip=sy > 0)
        R = np.array([[math.cos(rot), -math.sin(rot), 0], [math.sin(rot), math.cos(rot), 0], [0, 0, 1]]); c.xf(i0, R, (px, py, hill)); n += 1
    for _ in range(300):
        a = rng.uniform(0, per); r = rng.uniform(135, 560); px, py = r * math.cos(a) * 1.1, r * math.sin(a)
        if abs(px) < 62 and py < 0: continue
        hill = 26 * math.exp(-((px - 330) ** 2 + (py - 240) ** 2) / 26000) + 32 * math.exp(-((px + 360) ** 2 + (py + 200) ** 2) / 30000) + 22 * math.exp(-((px + 200) ** 2 + (py - 380) ** 2) / 24000); h = rng.uniform(7, 14); g_ = rng.uniform(.7, 1.1)
        if rng.random() < .6: c.lathe((px, py, hill), [(.3, 0), (1.3, 1.5), (1.5, h * .4), (.8, h * .8), (.02, h)], 'fur', np.array((.10, .2, .07)) * g_, 6, period=3)
        else: c.lathe((px, py, hill), [(.3, 0), (.3, h * .6), (4.2, h * .72), (4.6, h * .8), (2.5, h * .95), (.02, h)], 'fur', np.array((.13, .24, .07)) * g_, 8, period=3)
    def hills(u, v): px, py = (u - .5) * 1500, (v - .5) * 1500; r = math.hypot(px, py); return (px, py, -1.4 if abs(px) < 100 and -440 < py < 0 else (26 * math.exp(-((px - 330) ** 2 + (py - 240) ** 2) / 26000) + 32 * math.exp(-((px + 360) ** 2 + (py + 200) ** 2) / 30000) + 22 * math.exp(-((px + 200) ** 2 + (py - 380) ** 2) / 24000)) - .15 - 2.5 * (r < 118) + max(0, r - 560) * .10 * (1 + .5 * math.sin(math.atan2(py, px) * 5)))
    c.grid(hills, 48, 48, 'sand', lambda u, v: np.array((.62, .62, .42)) * (.85 + .2 * math.sin(u * 40) * math.cos(v * 33)), 12)
    c.box((0, -245, -.2), (15, 306, .5), 'stone', (.42, .39, .37), period=2.4)                 # the road that leads to it
    for sg in (-1, 1):
        c.box((sg * 7.8, -250, .1), (.6, 296, .5), 'stone', (.62, .58, .52)); c.grid(lambda u, v, sg=sg: (sg * (8.1 + 72 * u), -99 - 300 * v, .03 + .25 * math.sin(u * 9 + v * 31) * u), 8, 24, 'sand', lambda u, v: np.array((.20, .36, .10)) * (.8 + .35 * hsh(round(u * 8), round(v * 24))), 9, flip=sg > 0)
        for i in range(60): c.box((sg * 8.6, -102 - i * 3.2, .75), (.09, .09, 1.1), 'iron', (.35, .33, .32))
        for zz in (.85, 1.25): c.box((sg * 8.6, -196, zz), (.05, 190, .05), 'iron', (.35, .33, .32))
    for i in range(150):                                                                     # people arriving
        t = math.radians(272 + (hsh(i, 1) - .5) * 105); far = i % 5 == 0; p = P(t, OUTER + 1.5 + 5 * hsh(i, 2), 0) if not far else np.array([(hsh(i, 1) - .5) * 12, -100 - 40 * hsh(i, 2), 0]); hh = 1.0 + .16 * hsh(i, 4); cl = np.array([(.75, .68, .55), (.55, .2, .14), (.8, .74, .62), (.35, .3, .26), (.5, .4, .24)][i % 5]) * .4; c.lathe(p, [(.27, 0), (.2, .8 * hh), (.23, 1.35 * hh), (.07, 1.45 * hh)], 'cloth', cl, 6, cap=False); c.lathe(p + [0, 0, 1.45 * hh], [(.02, 0), (.11, .1), (.1, .2), (.01, .27)], 'plain', (.45, .28, .18), 6)
    for i in range(40):  # aqueduct
        q0 = len(c.V); arch(c, 5.5, 13, 8, 17, 2.4, 0, 8, col=(.95, .85, .72)); arch(c, 5.5, 13, 8, 17, .01, -2.4, 8, col=(.7, .62, .52)); c.box((0, -1.2, 17.6), (8, 3, 1.2), 'stone'); c.xf(q0, None, (-160 + i * 8, 262 + 0, 0))
    json.dump(dict(A=A, B=B, WALL=WALL, OUTER=OUTER, top=top, seats=seats, gaps=[[1, i * 18, i * 18 + 18] for i in BROKEN], tiers=TIERS, box=dict(z=5.85, throne=[0, B + 3.4, 6.5])), open(OUT + '/arena.json', 'w')); return m
def materials():
    from chars import mat
    g = mat('gear', OUT + '/tex/gear_color.png', gearmaps=True); ms = {'gear': g}
    for n in ('stone', 'sand', 'brick'):
        x = mat(n, OUT + f'/tex/{n}_color.jpg', rough=.88); nt = x.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(OUT + f'/tex/{n}_normal.jpg'); t.image.colorspace_settings.name = 'Non-Color'; nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t.outputs[0], nm.inputs['Color']); nt.links.new(nm.outputs[0], nt.nodes['Principled BSDF'].inputs['Normal']); ms[n] = x
    x = bpy.data.materials.new('glow'); x.use_nodes = True; nt = x.node_tree; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; b = nt.nodes['Principled BSDF']; nt.links.new(a.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 2.2; b.inputs['Base Color'].default_value = (.05, .03, .02, 1); ms['glow'] = x
    return ms
if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if not os.path.exists(OUT + '/tex/gear_color.png'): atlas.make(OUT + '/tex')
    if not os.path.exists(OUT + '/tex/brick_color.jpg'): ground.make(OUT + '/tex')
    ms = materials(); m = build(); f = MB(); f.grid(lambda u, v: P(u * 2*math.pi, (v - 1) * 42 + .3, 0) if v > .999 else np.array([math.cos(u*2*math.pi) * (A + .3) * v, math.sin(u*2*math.pi) * (B + .3) * v, 0]), 72, 10, 'sand', (1, 1, 1), 7); m['floor'] = f
    AO = dict(bowl=(14, 5), top=(14, 6), facade=(10, 5), box=(20, 3), gates=(20, 3), hypo=(12, 3), city=(0, 0), floor=(0, 0))
    for k, mb in m.items(): o = mb.object(k, ms, *AO[k], floor=None if k in ('floor', 'city') else 0); print(k, len(o.data.vertices), sum(len(p.vertices) - 2 for p in o.data.polygons), flush=True)
    bpy.data.objects['hypo'].hide_render = True   # only the game shows these, when the floor falls
    bpy.ops.wm.save_as_mainfile(filepath=OUT + '/colosseum.blend')
