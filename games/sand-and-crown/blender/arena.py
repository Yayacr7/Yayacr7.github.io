# The Colosseum in its glory days: 80 bays, four storeys, seating, emperor's box, gates, sails.
#   python arena.py OUT [render]
import bpy, sys, os, math, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mb import MB
import atlas, ground
OUT = sys.argv[1]; os.makedirs(OUT + '/tex', exist_ok=True)
A, B, WALL = 62., 42., 4.6; BAYS = 80
TIERS = [(2.0, 5.2, 9), (12.2, 12.6, 11), (26.2, 22.4, 10)]  # start depth, height, rows
RD, RH, PD = 1.0, .74, 2.6                                      # row depth/height, walkway
OUTER, TOP = 45., 43.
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
    def __init__(s, mb, t, d, z=0, flip=1): s.mb = mb; s.o, s.r, s.n = frame(t, d, z); s.n = s.n * flip
    def __enter__(s): s.i = len(s.mb.V); return s.mb
    def __exit__(s, *a): s.mb.xf(s.i, np.stack([s.r, s.n, [0, 0, 1]], 1), s.o)
def arch(mb, w, h, W, H, depth, y=0, seg=8, cell='stone', col=(1, 1, 1), back=None, z0=0):  # a wall W x H with an arched hole w x h; front faces +y
    r = w / 2; cz = z0 + h - r; pts = [(-r, z0)] + [(-r * math.cos(math.pi * i / seg), cz + r * math.sin(math.pi * i / seg)) for i in range(seg + 1)] + [(r, z0)]
    V = []; F = []
    for x, z in pts: V += [(x, y, z), (x, y - depth, z)]
    out = [(-W/2, z0)] + [(-W/2 + W * i / seg if 0 < i < seg else (-W/2 if i == 0 else W/2), z0 + H if 0 < i < seg else z0 + H) for i in range(seg + 1)] + [(W/2, z0)]
    base = len(V); V += [(x, y, z) for x, z in out]; n = len(pts)
    for i in range(n - 1): F.append((base + i, 2*i, 2*(i+1), base + i+1)); F.append((2*i, 2*i+1, 2*i+3, 2*i+2))
    F = [f[::-1] for f in F]; mb.add(np.array(V, float), F, cell, col)
    if back is not None:
        q = [(x, y - depth, z) for x, z in pts]; mb.add(np.array(q + [(0, y - depth, z0 + h * .4)]), [(i + 1, i, len(q)) for i in range(len(q) - 1)] + [(0, len(q) - 1, len(q))], 'plain', back)
def column(mb, x, y, z, h, r, cell='stone', col=(1, 1, 1), n=12):
    mb.box((x, y, z + .12 * r * 4), (r * 2.9, r * 2.9, r * .9), cell, col); mb.lathe((x, y, z), [(r * 1.25, r * .9), (r * 1.25, r * 1.2), (r, r * 1.5), (r * .97, h * .4), (r * .84, h - r * 1.7), (r * 1.0, h - r * 1.5), (r * 1.3, h - r * .7)], cell, col, n, cap=False); mb.box((x, y, z + h - r * .35), (r * 2.9, r * 2.9, r * .7), cell, col)
def gate_zone(t): return min(abs(math.remainder(t, 2*math.pi)), abs(math.remainder(t - math.pi, 2*math.pi)))
IMP = math.pi / 2     # emperor's box
def build():
    m = {k: MB() for k in ('bowl', 'top', 'facade', 'box', 'gates', 'sails', 'city')}
    # --- arena wall, dressed in marble, with bronze rail
    g = lambda t, j: gate_zone(t) < .105
    b = m['bowl']; ring(b, [(0, -.6), (0, .5), (.0, .5)], col=(.62, .56, .5), skip=g); ring(b, [(-.12, 0), (-.12, .55), (.02, .62)], 'marble', (.72, .62, .55), n=240, period=1.6, skip=g); ring(b, [(.02, .6), (.02, WALL - .5)], 'marble', (.95, .9, .84), n=240, period=1.9, skip=g); ring(b, [(-.2, WALL - .5), (-.2, WALL - .1), (.8, WALL - .1)], 'marble', (.85, .78, .7), n=240, period=1.6, skip=g); ring(b, [(.02, WALL - .5), (-.2, WALL - .5)], 'marble', (.6, .55, .5), n=240, period=1.6, skip=g)
    ring(b, [(.8, WALL - .1), (2.0, WALL - .1), (2.0, 5.2)], col=(.95, .93, .9))
    for i in range(64):
        t = 2*math.pi * (i + .5) / 64
        if gate_zone(t) < .13 or abs(math.remainder(t - IMP, 2*math.pi)) < .17: continue
        with Loc(b, t, 0, flip=-1) as q:
            q.box((0, .12, WALL / 2), (.42, .28, WALL - .3), 'marble', (.9, .55, .45)); q.box((0, .16, WALL - .38), (.6, .4, .2), 'gold', (.9, .9, .9)); q.box((0, .16, .3), (.56, .4, .5), 'marble', (.6, .4, .35))
            if i % 4 == 1: q.grid(lambda u, v: ((u - .5) * 1.5, .34 + .05 * math.sin(u * 9) * v, WALL - .45 - 2.9 * v), 6, 5, 'linen', lambda u, v: (.42, .02, .02) if .12 < u < .88 and v < .85 else (.8, .5, .12), both=True)
            if i % 8 == 5: q.box((0, .2, 1.1), (1.5, .14, 1.7), 'plain', (.01, .008, .006)); [q.box((x, .3, 1.1), (.07, .07, 1.7), 'iron', (.5, .5, .5)) for x in np.linspace(-.6, .6, 6)]
    ring(b, [(.35, WALL + .75), (.35, WALL + .83), (.27, WALL + .83), (.27, WALL + .75), (.35, WALL + .75)], 'bronze', n=160, period=1.)
    for i in range(160): t = 2*math.pi*i/160; b.box(P(t, .31, WALL + .33), (.06, .06, .85), 'bronze')
    # --- seating
    seats = []
    for k, (d0, z0, rows) in enumerate(TIERS):
        prof = []; cols = []
        for r in range(rows): prof += [(d0 + r * RD, z0 + r * RH), (d0 + r * RD, z0 + (r + 1) * RH)]; cols += [(.98, .95, .9), (.72, .68, .62)]; seats.append([round(d0 + r * RD + .55, 2), round(z0 + (r + 1) * RH, 2), k])
        e = d0 + rows * RD; z = z0 + rows * RH; prof += [(e + PD - .4, z)]; nxt = TIERS[k + 1] if k < 2 else None
        if nxt: prof += [(nxt[0], z), (nxt[0], nxt[1])]
        fix = [np.array((.96, .93, .88)) if abs(prof[i + 1][1] - prof[i][1]) < 1e-6 else np.array((.70, .65, .58)) for i in range(len(prof) - 1)]; ring(b, prof, cols=fix)
        for i in range(20 if k < 2 else 40):  # stairways and entrances
            t = 2*math.pi * (i + .5) / (20 if k < 2 else 40)
            if k == 0 and (gate_zone(t) < .16 or abs(math.remainder(t - IMP, 2*math.pi)) < .2): continue
            for r in range(rows * 2): 
                with Loc(b, t, d0 + r * RD / 2 + .25, z0 + (r + 1) * RH / 2, flip=1) as q: q.box((0, 0, -.12), (1.15, .5, .28), 'stone', (.6, .55, .5))
            if nxt:
                with Loc(b, t, nxt[0] - .02, z, flip=-1) as q: arch(q, 1.7, 2.6, 2.6, 3.1, .5, .35, 6, back=(.012, .009, .007), col=(.85, .8, .72)); q.box((0, .2, 3.2), (3, .8, .25), 'stone', (.9, .85, .78))
    # --- top gallery: columns and roof
    tp = m['top']; d = TIERS[2][0] + TIERS[2][2] * RD + .8; z = TIERS[2][1] + TIERS[2][2] * RH
    ring(tp, [(d - .4, z), (d - .4, z + .5), (d + 7, z + .5), (d + 7, z + 8.6)], col=(.8, .74, .66))
    for i in range(BAYS):
        t = 2*math.pi * (i + .5) / BAYS
        with Loc(tp, t, d + .5, z + .5, flip=-1) as q: column(q, 0, 0, 0, 7, .42, 'marble', (.95, .88, .8), 10)
        if i % 2: 
            with Loc(tp, t, d + 6.8, z + .5, flip=-1) as q: q.box((0, .1, 3), (2, .3, 5), 'plain', (.03, .022, .018))
    ring(tp, [(d + 1.2, z + 7.5), (d - .3, z + 7.5), (d - .3, z + 8.6), (d - .7, z + 8.8), (d - .7, z + 9.1), (OUTER, z + 10.2)], col=(.93, .88, .8)); ring(tp, [(d + 7, z + 7.5), (d + 1.2, z + 7.5)], 'wood', (.5, .45, .4), n=80, period=2.)
    top = z + 10.2
    # --- outside: three storeys of arches, half columns, and the attic with its windows and shields
    f = m['facade']; H3 = [0, 11.2, 22.4, 33.4]; per = 2*math.pi
    for i in range(BAYS):
        t = per * (i + .5) / BAYS; W = np.linalg.norm(P(per * (i + 1) / BAYS, OUTER, 0) - P(per * i / BAYS, OUTER, 0)) + .02
        with Loc(f, t, OUTER, 0, flip=1) as q:
            for s in range(3):
                h = H3[s + 1] - H3[s]; arch(q, 4.3, 7.4 if s == 0 else 6.7, W, h, 2.4, 0, 8, z0=H3[s] + (0 if s == 0 else 1.0), col=(1, .97, .92), back=(.05, .038, .028))
                if s: q.box((0, -.6, H3[s] + .5), (W, 1.2, 1.0), 'stone', (.95, .9, .85)); 
                q.box((0, .15, H3[s + 1] - .55), (W, 1.1, .5), 'stone', (.95, .92, .86)); q.box((0, .35, H3[s + 1] - .2), (W, 1.5, .28), 'stone', (1, .97, .92))
                q.lathe((-W/2, 0, H3[s] + .4), [(.78, 0), (.78, .4), (.6, .6), (.55, h - 2.4), (.62, h - 2.2), (.85, h - 1.6), (.85, h - 1.3)], 'stone', (1, .97, .92), 10, cap=False); q.box((-W/2, .1, H3[s] + .3), (1.8, 1.6, .7), 'stone', (.9, .86, .8))
                if s: # statues
                    c = 'marble'; q.box((0, -.9, H3[s] + 1.4), (1.3, 1.0, .8), 'stone'); q.lathe((0, -.9, H3[s] + 1.8), [(.55, 0), (.45, .8), (.36, 1.7), (.5, 2.3), (.42, 2.75), (.16, 2.95), (.13, 3.05), (.22, 3.2), (.23, 3.42), (.12, 3.6), (.01, 3.65)], c, (1, .97, .93), 9, sy=.7); a_ = 1 if (i * 7 + s) % 3 else -1; q.tube([(.42*a_, -.9, H3[s] + 4.3), (.75*a_, -.7, H3[s] + 3.7), (.72*a_, -.45, H3[s] + 4.6)], .1, c, (1, .97, .93), 6); q.tube([(-.42*a_, -.9, H3[s] + 4.3), (-.62*a_, -.85, H3[s] + 3.6), (-.45*a_, -.6, H3[s] + 3.1)], .1, c, (1, .97, .93), 6)
            q.box((0, -.5, (H3[3] + top + 1) / 2), (W, 1, top + 1 - H3[3]), 'stone', (1, .97, .92)); q.box((-W/2, .1, (H3[3] + top) / 2), (.9, .4, top - H3[3]), 'stone'); q.box((0, .3, top + .7), (W, 1.5, .5), 'stone')
            if i % 2: q.box((0, .02, H3[3] + 5.4), (1.7, .2, 2.4), 'plain', (.03, .022, .018)); q.box((0, .08, H3[3] + 4.0), (2.3, .4, .25), 'stone'); q.box((0, .08, H3[3] + 6.8), (2.3, .4, .25), 'stone')
            else: q.lathe((0, 0, H3[3] + 5.6), [(1.25, 0), (1.25, .12), (.9, .32), (.3, .5), (.01, .52)], 'gold', (.95, .9, .85), 16, 'y')
            for xx in (-W/4, W/4): q.box((xx, .5, H3[3] + 7.6), (.45, 1.0, .5), 'stone')
    ring(f, [(OUTER + 7, .05), (OUTER, .5)], col=(.8, .75, .68))
    # --- masts and sails
    s = m['sails']
    for i in range(BAYS):
        t = per * i / BAYS; s.tube([P(t, OUTER + .6, top - 5), P(t, OUTER + .6, top + 5.5)], .17, 'wood', n=6, period=2)
        if i % 2 == 0: s.tube([P(t, OUTER + .6, top + 5.3), P(t, 8, top + .6)], .045, 'cloth', (.5, .4, .28), n=4)
    for i in range(BAYS):
        t0, t1 = per * i / BAYS, per * (i + 1) / BAYS; mid = (t0 + t1) / 2; cover = 9 if math.sin(mid) > -.35 else 23
        def fn(u, v, t0=t0, t1=t1, c=cover): d = OUTER + .2 - (OUTER - c) * v; return P(t0 + (t1 - t0) * (.04 + .92 * u), d, top + 5.1 - (4.7) * v * (OUTER - c) / 36 - 1.5 * math.sin(math.pi * u) * (.35 + .65 * math.sin(v * math.pi)) - 1.2 * math.sin(math.pi * v))
        c = (.95, .85, .66) if i % 2 else (.62, .1, .06); s.grid(fn, 4, 7, 'linen', c, 3.2, both=True)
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
        w, dd, h = rng.uniform(9, 22), rng.uniform(8, 17), rng.uniform(6, 17); hill = 26 * math.exp(-((px - 330) ** 2 + (py - 240) ** 2) / 26000) + 32 * math.exp(-((px + 360) ** 2 + (py + 200) ** 2) / 30000) + 22 * math.exp(-((px + 200) ** 2 + (py - 380) ** 2) / 24000); rot = round(a * 4) / 4 + rng.uniform(-.1, .1); k = rng.uniform(.75, 1.05); wall = np.array([(.95, .78, .6), (.95, .88, .76), (.85, .6, .45), (.98, .92, .85)][rng.integers(4)]) * k; i0 = len(c.V)
        c.box((0, 0, h / 2 - 6), (w, dd, h + 12), 'stone', wall); e = .7; rz = h; V = np.array([(-w/2 - e, -dd/2 - e, rz), (w/2 + e, -dd/2 - e, rz), (w/2 + e, dd/2 + e, rz), (-w/2 - e, dd/2 + e, rz), (-w/2 + dd/2.4, 0, rz + dd * .24), (w/2 - dd/2.4, 0, rz + dd * .24)]); c.add(V, [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)], 'leather', np.array((1.6, .95, .75)) * k, 3)
        for fl in range(int(h // 3.6)):
            for xx in np.arange(-w/2 + 1.8, w/2 - 1, 3.6):
                for sy in (-1, 1): X, Y, Z = xx, sy * (dd/2 + .04), 2 + fl * 3.4; c.add(np.array([(X-.5, Y, Z-.7), (X+.5, Y, Z-.7), (X+.5, Y, Z+.7), (X-.5, Y, Z+.7)]), [(0, 1, 2, 3)], 'plain', (.04, .03, .025), flip=sy > 0)
        R = np.array([[math.cos(rot), -math.sin(rot), 0], [math.sin(rot), math.cos(rot), 0], [0, 0, 1]]); c.xf(i0, R, (px, py, hill)); n += 1
    for _ in range(300):
        a = rng.uniform(0, per); r = rng.uniform(135, 560); px, py = r * math.cos(a) * 1.1, r * math.sin(a); hill = 26 * math.exp(-((px - 330) ** 2 + (py - 240) ** 2) / 26000) + 32 * math.exp(-((px + 360) ** 2 + (py + 200) ** 2) / 30000) + 22 * math.exp(-((px + 200) ** 2 + (py - 380) ** 2) / 24000); h = rng.uniform(7, 14); g_ = rng.uniform(.7, 1.1)
        if rng.random() < .6: c.lathe((px, py, hill), [(.3, 0), (1.3, 1.5), (1.5, h * .4), (.8, h * .8), (.02, h)], 'fur', np.array((.10, .2, .07)) * g_, 6, period=3)
        else: c.lathe((px, py, hill), [(.3, 0), (.3, h * .6), (4.2, h * .72), (4.6, h * .8), (2.5, h * .95), (.02, h)], 'fur', np.array((.13, .24, .07)) * g_, 8, period=3)
    def hills(u, v): px, py = (u - .5) * 1500, (v - .5) * 1500; r = math.hypot(px, py); return (px, py, (26 * math.exp(-((px - 330) ** 2 + (py - 240) ** 2) / 26000) + 32 * math.exp(-((px + 360) ** 2 + (py + 200) ** 2) / 30000) + 22 * math.exp(-((px + 200) ** 2 + (py - 380) ** 2) / 24000)) - .15 - 2.5 * (r < 118) + max(0, r - 560) * .10 * (1 + .5 * math.sin(math.atan2(py, px) * 5)))
    c.grid(hills, 48, 48, 'sand', lambda u, v: np.array((.62, .62, .42)) * (.85 + .2 * math.sin(u * 40) * math.cos(v * 33)), 12)
    for i in range(40):  # aqueduct
        q0 = len(c.V); arch(c, 5.5, 13, 8, 17, 2.4, 0, 8, col=(.95, .85, .72)); arch(c, 5.5, 13, 8, 17, .01, -2.4, 8, col=(.7, .62, .52)); c.box((0, -1.2, 17.6), (8, 3, 1.2), 'stone'); c.xf(q0, None, (-160 + i * 8, 262 + 0, 0))
    json.dump(dict(A=A, B=B, WALL=WALL, OUTER=OUTER, top=top, seats=seats, tiers=TIERS, box=dict(z=5.85, throne=[0, B + 3.4, 6.5])), open(OUT + '/arena.json', 'w')); return m
def materials():
    from chars import mat
    g = mat('gear', OUT + '/tex/gear_color.png', gearmaps=True); ms = {'gear': g}
    for n in ('stone', 'sand'):
        x = mat(n, OUT + f'/tex/{n}_color.jpg', rough=.88); nt = x.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(OUT + f'/tex/{n}_normal.jpg'); t.image.colorspace_settings.name = 'Non-Color'; nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t.outputs[0], nm.inputs['Color']); nt.links.new(nm.outputs[0], nt.nodes['Principled BSDF'].inputs['Normal']); ms[n] = x
    return ms
if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if not os.path.exists(OUT + '/tex/gear_color.png'): atlas.make(OUT + '/tex')
    if not os.path.exists(OUT + '/tex/sand_color.jpg'): ground.make(OUT + '/tex')
    ms = materials(); m = build(); f = MB(); f.grid(lambda u, v: P(u * 2*math.pi, (v - 1) * 42 + .3, 0) if v > .999 else np.array([math.cos(u*2*math.pi) * (A + .3) * v, math.sin(u*2*math.pi) * (B + .3) * v, 0]), 72, 10, 'sand', (1, 1, 1), 7); m['floor'] = f
    AO = dict(bowl=(14, 5), top=(14, 6), facade=(10, 5), box=(20, 3), gates=(20, 3), sails=(0, 0), city=(0, 0), floor=(0, 0))
    for k, mb in m.items(): o = mb.object(k, ms, *AO[k], floor=None if k in ('floor', 'city', 'sails') else 0); print(k, len(o.data.vertices), sum(len(p.vertices) - 2 for p in o.data.polygons), flush=True)
    bpy.ops.wm.save_as_mainfile(filepath=OUT + '/colosseum.blend')
