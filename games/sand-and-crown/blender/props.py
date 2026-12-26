# Weapons, chariots, warships and arena machines. python props.py OUT
import bpy, sys, os, math, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mb import MB
from arena import arch, column
R3 = lambda ax, a: {'x': np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]), 'y': np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]]), 'z': np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]])}[ax]
G = (1, 1, 1); D = {}
def prop(f): D[f.__name__] = f; return f
# held things: grip at the origin, blade/point along +Z
@prop
def gladius(m):
    m.lathe((0, 0, 0), [(.012, -.055), (.015, -.02), (.012, 0), (.015, .02), (.012, .05)], 'leather', (.7, .6, .55), 8); m.lathe((0, 0, -.075), [(.004, -.028), (.026, -.01), (.026, .008), (.01, .024)], 'bronze', G, 10); m.box((0, 0, .062), (.10, .034, .022), 'bronze')
    pr = [(.026, .07), (.024, .16), (.021, .32), (.027, .46), (.0, .60)]; V = []; 
    for w, z in pr: V += [(-w, 0, z), (0, -.0065 if w else 0, z), (w, 0, z), (0, .0065 if w else 0, z)]
    m.add(V, [(j*4+i, j*4+(i+1) % 4, (j+1)*4+(i+1) % 4, (j+1)*4+i) for j in range(4) for i in range(4)], 'iron', (1.5, 1.5, 1.55), .5)
@prop
def longsword(m):
    m.lathe((0, 0, 0), [(.013, -.1), (.017, -.03), (.013, .07)], 'leather', (.5, .2, .2), 8); m.lathe((0, 0, -.12), [(.004, -.035), (.032, -.012), (.032, .01), (.01, .03)], 'gold', G, 10); m.box((0, 0, .085), (.17, .04, .028), 'gold'); V = []
    for w, z in [(.033, .1), (.031, .4), (.028, .74), (0, .95)]: V += [(-w, 0, z), (0, -.008 if w else 0, z), (w, 0, z), (0, .008 if w else 0, z)]
    m.add(V, [(j*4+i, j*4+(i+1) % 4, (j+1)*4+(i+1) % 4, (j+1)*4+i) for j in range(3) for i in range(4)], 'iron', (1.3, 1.25, 1.2), .5)
def shaft(m, a, b, r=.014): m.tube([(0, 0, a), (0, 0, (a+b)/2), (0, 0, b)], r, 'wood', (1, .9, .8), 7)
@prop
def spear(m): shaft(m, -.85, 1.0); m.lathe((0, 0, 1.0), [(.018, -.08), (.02, 0), (.012, .04), (.034, .09), (.026, .18), (.001, .32)], 'iron', (1.4, 1.4, 1.45), 6, sy=.35); m.lathe((0, 0, -.85), [(.001, -.1), (.018, 0)], 'bronze', G, 6)
@prop
def trident(m):
    shaft(m, -.75, .95); m.lathe((0, 0, .95), [(.02, -.08), (.024, .03)], 'bronze', G, 8)
    m.tube([(-.10, 0, 1.12), (-.095, 0, 1.03), (0, 0, .97), (.095, 0, 1.03), (.10, 0, 1.12)], .011, 'iron', (1.3, 1.3, 1.35), 6)
    for x in (-.10, 0, .10): m.tube([(x, 0, .98 if x == 0 else 1.1), (x, 0, 1.2), (x, 0, 1.24)], [.011, .009, .009], 'iron', (1.3, 1.3, 1.35), 6); m.lathe((x, 0, 1.24), [(.02, 0), (.001, .1)], 'iron', (1.4, 1.4, 1.45), 4)
@prop
def axe(m): shaft(m, -.35, .62, .018); m.add([(0, -.012, .5), (.2, -.002, .66), (.24, 0, .5), (.2, -.002, .32), (0, -.012, .42), (0, .012, .5), (.2, .002, .66), (.24, 0, .5), (.2, .002, .32), (0, .012, .42), (-.12, 0, .46)], [(4, 3, 2, 1), (4, 1, 0), (9, 6, 7, 8), (9, 5, 6), (0, 1, 6, 5), (3, 4, 9, 8), (4, 0, 10), (5, 9, 10), (0, 5, 10), (9, 4, 10)], 'iron', (1.3, 1.3, 1.35), .5)
# shields: grip at the origin, face toward -Y
def dome(m, r, dep, cell, col, n=22, rows=5, sq=0, h=None, rim='bronze'):
    h = h or r; V = [(0, -dep - .04, 0)]; 
    for j in range(1, rows + 1):
        for i in range(n):
            a = 2*math.pi*i/n; k = j / rows; c, s = math.cos(a), math.sin(a); f = 1 / max(abs(c), abs(s)) if sq else 1; f = 1 + (f - 1) * .88 if sq else 1; V.append((c * r * k * f, -(dep * (1 - (k * (abs(c * f) if sq else 1)) ** 2)) - .04, s * h * k * f))
    F = [(0, 1 + (i+1) % n, 1 + i) for i in range(n)] + [(1 + j*n + i, 1 + j*n + (i+1) % n, 1 + (j+1)*n + (i+1) % n, 1 + (j+1)*n + i) for j in range(rows-1) for i in range(n)]
    V = np.array(V); C = np.array([col(v) if callable(col) else col for v in V], float); uv = V[:, [0, 2]]; m.add(V, F, cell, C, .8, uv, True, flip=True); m.add(V + [0, .012, 0], F, 'wood', (.6, .5, .45), .8, uv, True); m.tube(np.vstack([V[1 + (rows-1)*n:]]), .012, rim, G, 6, close=True); m.box((0, .0, 0), (.02, .03, .13), 'leather')
@prop
def parma(m): dome(m, .30, .07, 'plain', lambda v: (.5, .04, .03) if .1 < math.hypot(v[0], v[2]) < .22 else (.85, .55, .16)); m.lathe((0, -.105, 0), [(.08, 0), (.075, .02), (.04, .05), (.001, .06)], 'bronze', G, 14, 'y')
@prop
def scutum(m):
    dome(m, .33, .13, 'plain', lambda v: (.42, .02, .02) if abs(v[0]) > .06 and abs(v[2]) > .08 else (.85, .6, .2), 28, 6, 1, .56); m.lathe((0, -.165, 0), [(.1, 0), (.09, .025), (.04, .06), (.001, .07)], 'bronze', G, 14, 'y')
@prop
def aspis(m): dome(m, .42, .12, 'bronze', G, 26, 5); m.lathe((0, -.15, 0), [(.2, 0), (.19, .008), (.001, .02)], 'gold', (1, .9, .8), 20, 'y'); [m.box((.27 * math.cos(a), -.115, .27 * math.sin(a)), (.05, .02, .05), 'gold', (1, .9, .8), tilt=R3('y', -a)) for a in np.linspace(0, 2*math.pi, 9)[:-1]]
@prop
def bow(m):  # grip at origin, limbs along Z, arrow flies to -Y; string is drawn in the game
    P = [(0, .24 - .0, -.62), (0, .17, -.60), (0, .06, -.48), (0, -.02, -.30), (0, -.03, -.12), (0, 0, 0), (0, -.03, .12), (0, -.02, .30), (0, .06, .48), (0, .17, .60), (0, .24, .62)]; m.tube(P, [.006, .010, .013, .016, .017, .019, .017, .016, .013, .010, .006], 'wood', (1.1, .8, .6), 7); m.tube([(0, .002, -.07), (0, 0, 0), (0, .002, .07)], .023, 'leather', (.8, .6, .5), 8)
    for z in (-.3, .3): m.tube([(0, -.02, z - .02), (0, -.02, z + .02)], .02, 'gold', G, 7)
@prop
def arrow(m):  # tip toward -Y, nock at origin
    m.tube([(0, 0, 0), (0, -.4, 0), (0, -.72, 0)], .0055, 'wood', (1.3, 1.2, 1), 5); m.lathe((0, -.72, 0), [(.013, 0), (.001, .07)], 'iron', (1.4, 1.4, 1.4), 4, 'y')
    for a in (0, 2.09, 4.19): u = np.array([math.cos(a), 0, math.sin(a)]); q = np.array([(0, -.02, 0), (0, -.16, 0), u * .024 + [0, -.13, 0], u * .024 + [0, -.01, 0]]); m.add(q, [(0, 1, 2, 3), (3, 2, 1, 0)], 'plume', (.7, .08, .06), .2)
@prop
def quiver(m): m.lathe((0, 0, -.25), [(.045, 0), (.05, .02), (.06, .5), (.066, .52)], 'leather', (.9, .8, .75), 10); [m.box((.025 * math.cos(i), .025 * math.sin(i * 2), .36), (.03, .004, .12), 'plume', (.7, .08, .06)) for i in range(7)]
@prop
def net(m):
    for i in range(12): a = 2*math.pi*i/12; m.tube([(math.cos(a) * r, math.sin(a) * r, .25 - .25 * r * r) for r in (0, .35, .7, 1.0)], .012, 'cloth', (.6, .5, .35), 4)
    for r in (.3, .6, .9): m.tube([(math.cos(a) * r, math.sin(a) * r, .25 - .25 * r * r) for a in np.linspace(0, 2*math.pi, 19)[:-1]], .012, 'cloth', (.6, .5, .35), 4, close=True)
def wheel(m, c, r=.48):
    c = np.array(c); m.tube([c + [0, math.cos(a) * r, math.sin(a) * r] for a in np.linspace(0, 2*math.pi, 25)[:-1]], .042, 'wood', (.8, .7, .6), 6, close=True); m.tube([c + [0, math.cos(a) * (r + .035), math.sin(a) * (r + .035)] for a in np.linspace(0, 2*math.pi, 25)[:-1]], .022, 'iron', G, 5, close=True); m.lathe(c, [(.09, -.1), (.11, 0), (.09, .1)], 'bronze', G, 10, 'x')
    for a in np.linspace(0, 2*math.pi, 9)[:-1]: m.tube([c, c + np.array([0, math.cos(a), math.sin(a)]) * r], .022, 'wood', (.9, .75, .6), 5)
@prop
def cwheel(m): wheel(m, (0, 0, 0))
def cart(m, col):  # origin on the ground under the axle; horses pull toward -Y
    m.box((0, 0, .62), (1.05, .95, .08), 'wood'); m.tube([(-.86, 0, .5), (0, 0, .5), (.86, 0, .5)], .05, 'wood', (.7, .6, .5), 8); col = np.array(col)
    def side(u, v): a = math.pi * (u - .5) * 1.25; h = .92 - .34 * abs(u - .5) * 2; return (math.sin(a) * .56, -.10 - math.cos(a) * .46, .64 + h * v)
    m.grid(side, 22, 5, 'plain', lambda u, v: (.9, .6, .18) if v > .85 or v < .1 or abs(abs(u - .5) - .25) < .03 else col, .8); m.grid(lambda u, v: tuple(np.array(side(u, v)) * [.95, .95, 1] + [0, .01, 0]), 22, 5, 'wood', (.7, .6, .5), .8, flip=True); m.tube([side(u, 1.0) for u in np.linspace(0, 1, 23)], .03, 'gold', G, 7)
    m.lathe((0, -.60, 1.18), [(.16, 0), (.15, .03), (.08, .07), (.001, .09)], 'gold', G, 14, 'y'); m.tube([(0, -.3, .6), (0, -1.2, .62), (0, -2.4, .95), (0, -3.25, 1.12)], .045, 'wood', (.8, .7, .6), 7); m.tube([(-1.05, -2.95, 1.38), (-.5, -2.95, 1.56), (0, -2.95, 1.30), (.5, -2.95, 1.56), (1.05, -2.95, 1.38)], .04, 'wood', (.9, .7, .5), 7); m.tube([(0, -2.95, 1.05), (0, -2.95, 1.3)], .03, 'bronze', G, 6)
    for x in (-.58, .58):
        m.tube([(x * .4, -.5, 1.42), (x * .7, -1.8, 1.55), (x * .95, -2.9, 1.72), (x, -3.5, 1.72)], .010, 'leather', (.6, .5, .45), 4)
@prop
def chariot_red(m): cart(m, (.5, .03, .03))
@prop
def chariot_blue(m): cart(m, (.04, .12, .42))
@prop
def chariot_green(m): cart(m, (.05, .26, .08))
@prop
def chariot_white(m): cart(m, (.75, .7, .62))
@prop
def chariot_black(m): cart(m, (.03, .025, .03))
@prop
def chariot_purple(m): cart(m, (.2, .03, .24))
def ship(m, sail, hull):
    L, Wd = 13.0, 1.9
    def w(t): return Wd * (1 - abs(2*t - 1) ** 2.6) ** .75
    def sheer(t): return 1.45 + 1.5 * abs(2*t - 1) ** 3.2
    def side(sg): return lambda u, v: (sg * w(u) * math.sin(v * math.pi / 2) ** .6 if v > 0 else 0, -L/2 + L * u, -.7 + (sheer(u) + .7) * v ** 1.15)
    for sg in (-1, 1): m.grid(side(sg), 26, 7, 'wood', lambda u, v: np.array(hull) * (1.5 if .72 < v < .86 else 1) if v < .9 else (1.0, .7, .25), 1.4, flip=sg > 0); m.grid(lambda u, v, sg=sg: tuple(np.array(side(sg)(u, .45 + .55 * v)) * [.93, .985, 1]), 26, 3, 'wood', (.6, .5, .42), 1.4, flip=sg < 0); m.tube([side(sg)(u, 1.0) for u in np.linspace(0, 1, 27)], .07, 'wood', (.9, .6, .3), 6)
    m.grid(lambda u, v: ((v - .5) * 2 * w(.03 + .94 * u) * .92, -L/2 + L * (.03 + .94 * u), .78), 24, 2, 'wood', (.85, .75, .65), 1.4, flip=True); m.grid(lambda u, v: ((v - .5) * 2 * w(.03 + .94 * u) * .92, -L/2 + L * (.03 + .94 * u), .78), 24, 2, 'wood', (.85, .75, .65), 1.4)
    m.tube([(0, -L/2 + .3, -.35), (0, -L/2 - .7, -.3), (0, -L/2 - 1.5, -.12)], [.32, .24, .08], 'bronze', G, 8); m.tube([(0, -L/2 + .1, 2.3), (0, -L/2 - .35, 3.0), (0, -L/2 - .3, 3.7), (0, -L/2 + .15, 4.0)], [.22, .19, .16, .1], 'wood', np.array(hull) * 1.3, 7); m.lathe((0, -L/2 + .15, 4.0), [(.05, -.15), (.24, 0), (.18, .2), (.01, .3)], 'gold', G, 9); m.tube([(0, L/2 - .1, 2.3), (0, L/2 + .6, 3.3), (0, L/2 + .4, 4.4), (0, L/2 - .4, 4.8)], [.2, .17, .13, .07], 'gold', G, 7)
    m.tube([(0, -.6, .5), (0, -.6, 4), (0, -.6, 8.3)], [.15, .13, .08], 'wood', G, 8); m.tube([(-3.1, -.7, 7.3), (0, -.7, 7.5), (3.1, -.7, 7.3)], [.05, .08, .05], 'wood', G, 6); fn = lambda u, v: ((u - .5) * 6 * (1 - .06 * v), -.8 - 1.0 * math.sin(math.pi * v) * (.5 + .5 * math.sin(math.pi * u)), 7.35 - 4.9 * v); m.grid(fn, 12, 9, 'linen', lambda u, v: sail if (int(u * 12.01) // 2) % 2 else (.85, .78, .62), 1.5, both=True)
    m.lathe((0, -1.72, 5.1), [(.8, 0), (.8, .03), (.55, .05), (.01, .06)], 'gold', G, 18, 'y')
    for sg in (-1, 1):
        for i in range(5): m.lathe((sg * (w(.3 + i * .1) + .02), -L/2 + L * (.3 + i * .1), 1.42), [(.36, 0), (.33, .06), (.12, .12), (.01, .14)] if sg > 0 else [(.01, -.14), (.12, -.12), (.33, -.06), (.36, 0)], 'plain', sail if i % 2 else (.8, .55, .16), 14, 'x')
@prop
def ship_red(m): ship(m, (.5, .03, .03), (.75, .55, .42))
@prop
def ship_blue(m): ship(m, (.04, .1, .36), (.5, .48, .5))
@prop
def ship_black(m): ship(m, (.09, .02, .09), (.3, .25, .25))
@prop
def oar(m): m.tube([(0, 0, 0), (1.6, 0, -.55), (3.2, 0, -1.1)], .035, 'wood', G, 5); m.box((3.5, 0, -1.2), (.8, .04, .22), 'wood', (1.1, .9, .7), tilt=R3('y', .33))
@prop
def ballista(m):  # shoots toward -Y
    m.box((0, .1, .75), (.22, 1.7, .16), 'wood'); [m.tube([(x, y, 0), (x * .3, y * .3, .72)], .05, 'wood', (.8, .7, .6), 6) for x, y in ((-.55, -.4), (.55, -.4), (0, .9))]; m.box((0, -.6, .82), (.95, .16, .42), 'wood', (.9, .7, .55)); [m.lathe((sg * .36, -.6, .62), [(.09, 0), (.09, .42)], 'cloth', (.6, .5, .35), 8) for sg in (-1, 1)]; [m.tube([(sg * .38, -.6, .84), (sg * .95, -.32, .84)], [.045, .025], 'wood', (1, .8, .6), 6) for sg in (-1, 1)]; m.tube([(-.95, -.32, .84), (0, .55, .86), (.95, -.32, .84)], .01, 'cloth', (.8, .7, .5), 4); m.lathe((0, -1.0, .88), [(.03, -.5), (.03, .9)], 'wood', G, 6, 'y'); m.box((0, -.69, .82), (1.0, .03, .1), 'bronze')
@prop
def spina(m):  # the wall down the middle of the race track (long axis X)
    m.box((0, 0, .55), (56, 4.2, 1.1), 'marble', (.9, .84, .78), period=2); m.box((0, 0, 1.18), (56.6, 4.7, .22), 'marble', (.8, .5, .42), period=2)
    for sg in (-1, 1):
        m.lathe((sg * 28, 0, 0), [(2.1, 0), (2.1, 1.1), (2.35, 1.1), (2.35, 1.3)], 'marble', (.9, .84, .78), 24, period=2)
        for x, y in ((28.9, 0), (28.1, 1.1), (28.1, -1.1)): m.lathe((sg * x, y, 1.3), [(.55, 0), (.5, .5), (.38, 2.2), (.2, 3.6), (.25, 3.8), (.01, 4.3)], 'gold', (1, .95, .9), 12)
        m.box((sg * 9, 0, 2.2), (2.2, 2.2, 1.9), 'marble', (.8, .5, .42), period=2); column(m, sg * 9, 0, 3.1, 5.2, .42, 'marble'); m.lathe((sg * 9, 0, 8.3), [(.25, 0), (.5, .3), (.42, .8), (.62, 1.5), (.2, 1.9), (.28, 2.2), (.01, 2.6)], 'gold', G, 10)
        for i in range(7): m.lathe((sg * 17.5 + (i - 3) * .75, 0, 3.0), [(.02, 0), (.3, .22), (.3, .4), (.02, .66)], 'gold', G, 8)
        for x in (-2.8, 2.8): column(m, sg * 17.5 + x, 0, 1.3, 1.6, .14, 'marble', n=8)
        m.box((sg * 17.5, 0, 2.95), (6.2, .5, .14), 'marble')
    m.box((0, 0, 2.1), (3.2, 3.2, 1.7), 'marble', (.8, .5, .42), period=2); m.box((0, 0, 8.6), (1.9, 1.9, 11.4), 'stone', (1, .62, .5), taper=.62, period=3); m.box((0, 0, 14.8), (1.18, 1.18, 1.1), 'gold', taper=.02)
@prop
def portcullis(m):
    for x in np.linspace(-2.4, 2.4, 11): m.box((x, 0, 3.1), (.11, .11, 6.2), 'iron', (.55, .55, .58)); m.lathe((x, 0, 0), [(.001, -.25), (.075, 0)], 'iron', (.7, .7, .72), 4)
    for z in np.linspace(.5, 5.7, 7): m.box((0, 0, z), (5.0, .13, .12), 'iron', (.5, .5, .52))
@prop
def brazier(m): [m.tube([(math.cos(a) * .4, math.sin(a) * .4, 0), (math.cos(a) * .12, math.sin(a) * .12, .7), (math.cos(a) * .35, math.sin(a) * .35, 1.15)], .03, 'bronze', G, 6) for a in (0, 2.09, 4.19)]; m.lathe((0, 0, 1.1), [(.08, 0), (.4, .14), (.5, .34), (.44, .34), (.3, .2)], 'bronze', G, 14, cap=False); m.lathe((0, 0, 1.3), [(.42, 0), (.001, .12)], 'plain', (.05, .02, .01), 10)
@prop
def lever(m): m.box((0, 0, .5), (.9, .7, 1.0), 'marble', (.8, .7, .62), period=1.5); m.box((0, 0, 1.04), (1.05, .85, .1), 'bronze')
@prop
def crank(m): m.tube([(0, 0, 0), (0, 0, .6), (0, 0, 1.15)], [.05, .045, .04], 'wood', G, 7); m.lathe((0, 0, 1.15), [(.02, -.02), (.1, .06), (.1, .14), (.01, .22)], 'gold', G, 9)
def standard(m, col): m.tube([(0, 0, 0), (0, 0, 2.5), (0, 0, 5)], .06, 'wood', G, 7); m.tube([(-.9, 0, 4.5), (0, 0, 4.5), (.9, 0, 4.5)], .04, 'wood', G, 6); m.lathe((0, 0, 5), [(.05, 0), (.25, .15), (.1, .4), (.42, .6), (.3, .85), (.01, 1.1)], 'gold', G, 9, sy=.5); m.grid(lambda u, v: ((u - .5) * 1.6, .07 + .07 * math.sin(u * 7) * v, 4.45 - 2.6 * v + (.35 * abs(u - .5) * 2 if v > .95 else 0)), 8, 6, 'linen', lambda u, v: col if .08 < u < .92 and v < .88 else (.85, .55, .15), 1, both=True); m.box((0, 0, .15), (1.2, 1.2, .3), 'stone')
@prop
def standard_red(m): standard(m, (.5, .03, .03))
@prop
def standard_blue(m): standard(m, (.04, .1, .36))
@prop
def target(m):
    m.lathe((0, 0, 0), [(.75, -.1), (.75, .08)], 'cloth', (.75, .6, .35), 24, 'y'); [m.lathe((0, -.09 - i * .008, 0), [(r, 0), (r, .008)], 'plain', c, 24, 'y') for i, (r, c) in enumerate(((.7, (.8, .75, .65)), (.52, (.5, .03, .03)), (.35, (.8, .75, .65)), (.18, (.9, .55, .05))))]; m.tube([(math.cos(a) * .75, 0, math.sin(a) * .75) for a in np.linspace(0, 2*math.pi, 25)[:-1]], .05, 'wood', G, 6, close=True)
@prop
def barricade(m):
    for x in (-1.1, 0, 1.1): m.tube([(x - .5, -.5, 0), (x + .4, .4, 1.5)], .07, 'wood', G, 6); m.tube([(x + .5, -.5, 0), (x - .4, .4, 1.5)], .07, 'wood', G, 6)
    m.tube([(-1.7, 0, .8), (1.7, 0, .8)], .08, 'wood', (.8, .7, .6), 6)
@prop
def tile(m): m.box((0, 0, -.35), (3.92, 3.92, .7), 'stone', (1, .95, .9), period=4); m.box((0, 0, .015), (3.3, 3.3, .03), 'marble', (.95, .86, .76), period=2)
@prop
def tower(m):
    m.box((0, 0, 2.4), (3, 3, 4.8), 'wood', (.85, .75, .65), taper=.85, period=2); m.box((0, 0, 4.9), (3.4, 3.4, .25), 'wood', period=2)
    for sg in (-1, 1): m.box((sg * 1.6, 0, 5.5), (.15, 3.4, 1.0), 'wood'); m.box((0, sg * 1.6, 5.4), (3.4, .15, .8), 'wood'); m.box((0, sg * 1.62, 3.0), (1.3, .05, 1.9), 'linen', (.5, .03, .03))
@prop
def rock(m): r = np.random.default_rng(2); m.lathe((0, 0, 0), [(.9, 0), (1.15, .4), (1.0, .95), (.55, 1.3), (.02, 1.4)], 'stone', (.9, .85, .8), 9, smooth=False)
@prop
def crown(m): m.lathe((0, 0, 0), [(.115, 0), (.12, .03), (.125, .05)], 'gold', G, 20, cap=False); m.lathe((0, 0, 0), [(.125, .05), (.12, .03), (.112, 0)], 'gold', G, 20, cap=False); [m.box((math.cos(a) * .122, math.sin(a) * .122, .085), (.035, .012, .08), 'gold', rot=a + math.pi/2, taper=.2) for a in np.linspace(0, 2*math.pi, 13)[:-1]]
# ---------------------------------------------------------------- old magic: glowing stones, crystals, the riding wheels
AMB, CYA, VIO = (1, .55, .12), (.2, .75, 1), (.65, .3, 1)
def sign(m, c, s, col, k=0, ax=(1, 0, 0), up=(0, 0, 1), w=.09):  # a glowing letter
    c, ax, up = (np.array(q, float) for q in (c, ax, up)); G = [[[(0, -1), (0, 1)], [(0, .9), (.6, .3)], [(0, .2), (.6, -.4)]], [[(-.5, -1), (-.5, 1)], [(-.5, .2), (.5, 1)], [(-.5, .2), (.5, -1)]], [[(0, -1), (0, 1)], [(-.6, 1), (.6, 1)], [(-.4, 0), (.4, 0)]], [[(-.6, 0), (0, 1), (.6, 0), (0, -1), (-.6, 0)]], [[(-.6, -.7), (0, 1), (.6, -.7), (-.6, -.7)]], [[(-.6, -1), (0, 1), (.6, -1)], [(-.3, -.2), (.3, -.2)]]][k % 6]
    for L in G: m.tube([c + ax * x * s + up * y * s for x, y in L], s * w, 'rune', col, 4)
def boulder(m, r, seed, col=(.8, .74, .66), sq=(1, 1, 1), cell='stone', n=9, k=6):
    rg = np.random.default_rng(seed); V = []; 
    for j in range(k + 1):
        e = -math.pi/2 + math.pi * j / k
        for i in range(n): a = 2*math.pi*i/n + .3*j; q = r * rg.uniform(.86, 1.1); V.append((q * math.cos(e) * math.cos(a) * sq[0], q * math.cos(e) * math.sin(a) * sq[1], q * math.sin(e) * sq[2]))
    m.add(V, [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(k) for i in range(n)], cell, col, 4)
@prop
def runestone(m):  # a tall leaning stone with signs, 4.2 m
    rg = np.random.default_rng(4); V = []; L = [(.62, .42, 0), (.66, .44, .5), (.56, .38, 1.7), (.50, .34, 2.9), (.34, .26, 3.8), (.10, .1, 4.25)]
    for x, y, z in L: V += [(x * a * rg.uniform(.92, 1.06), y * b * rg.uniform(.92, 1.06), z) for a, b in ((-1, -.6), (-.6, -1), (.6, -1), (1, -.6), (1, .6), (.6, 1), (-.6, 1), (-1, .6))]
    m.add(V, [(j*8+i, j*8+(i+1) % 8, (j+1)*8+(i+1) % 8, (j+1)*8+i) for j in range(5) for i in range(8)], 'stone', (.62, .58, .56), 3)
    for i, z in enumerate((1.0, 1.75, 2.45, 3.05)): sign(m, (0, -.475 + .035 * z, z), .27 - .03 * i, AMB, i)
    for i, z in enumerate((1.0, 1.75, 2.45)): sign(m, (0, .475 - .035 * z, z), .26 - .03 * i, AMB, i + 2)
@prop
def crystal(m):  # a cluster of crystals
    rg = np.random.default_rng(9)
    for i in range(7):
        a = i * 2.4; h = [2.2, 1.5, 1.3, 1.1, .9, .8, .7][i]; r = .10 + h * .085; d = np.array([math.cos(a) * .34, math.sin(a) * .34, 1]) if i else np.array([.05, 0, 1]); d /= np.linalg.norm(d); b = np.array([math.cos(a), math.sin(a), 0]) * (.3 if i else 0); u = np.cross(d, [0, 1, .1]); u /= np.linalg.norm(u); w = np.cross(d, u); V = [b + d * z * h + rr * r * (math.cos(t) * u + math.sin(t) * w) for z, rr in ((0, .7), (.72, 1.0)) for t in np.linspace(0, 2*math.pi, 7)[:-1]] + [b + d * h]; c = np.array([np.array((.25, .06, .55)) * (1 - k) + np.array((.8, .5, 1)) * k for k in ([0] * 6 + [.7] * 6 + [1])])
        m.add(V, [(q, (q+1) % 6, 6 + (q+1) % 6, 6 + q) for q in range(6)] + [(6 + q, 6 + (q+1) % 6, 12) for q in range(6)], 'rune', c)
    boulder(m, .42, 5, (.5, .46, .46), (1.3, 1.2, .45))
@prop
def floater(m):  # a flat-topped piece of old floor that hangs in the air; you can stand on it (top at 0, about 3.4 m wide)
    n = 12; V = []; rg = np.random.default_rng(6)
    for r, z in ((1.62, 0), (1.72, -.14), (1.55, -.42), (1.05, -1.0), (.55, -1.6), (.12, -2.2)): V += [(r * math.cos(2*math.pi*i/n) * (1 if z > -.2 else rg.uniform(.82, 1.1)), r * math.sin(2*math.pi*i/n) * (1 if z > -.2 else rg.uniform(.82, 1.1)), z) for i in range(n)]
    m.add(V, [((j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n, j*n+i) for j in range(5) for i in range(n)], 'stone', (.85, .78, .7), 3); m.add(V[:n] + [(0, 0, .0)], [(i, (i+1) % n, n) for i in range(n)], 'marble', (.95, .86, .74), 2); m.tube([(1.38 * math.cos(a), 1.38 * math.sin(a), .012) for a in np.linspace(0, 2*math.pi, 25)[:-1]], .035, 'rune', CYA, 4, close=True); sign(m, (0, 0, .014), .5, CYA, 3, (1, 0, 0), (0, 1, 0), .06)
@prop
def runering(m):  # the great circle in the sand
    for r, w in ((13, .09), (12.2, .04), (9.2, .05)): m.tube([(r * math.cos(a), r * math.sin(a), 0) for a in np.linspace(0, 2*math.pi, 73)[:-1]], w, 'rune', AMB, 4, close=True)
    for i in range(12): a = 2*math.pi*i/12; sign(m, (10.7 * math.cos(a), 10.7 * math.sin(a), 0), .85, AMB, i, (-math.sin(a), math.cos(a), 0), (math.cos(a), math.sin(a), 0), .07)
    m.tube([(3 * math.cos(a), 3 * math.sin(a), 0) for a in np.linspace(0, 2*math.pi, 37)[:-1]], .06, 'rune', AMB, 4, close=True)
    for i in range(8):  # an eight-pointed compass star
        a = 2*math.pi*i/8; R = 9.2 if i % 2 == 0 else 6.4; [m.tube([(3 * math.cos(a + q), 3 * math.sin(a + q), 0), (R * math.cos(a), R * math.sin(a), 0)], .05, 'rune', AMB, 4) for q in (-.39, .39)]
def rider(m, col, rc):  # a great wheel you stand on; it rolls along Y, axle along X, centre at 0, radius 1.0
    W = .30; n = 26
    for x in (-W, W): m.tube([(x, math.cos(a) * .95, math.sin(a) * .95) for a in np.linspace(0, 2*math.pi, n + 1)[:-1]], .055, 'gold', G, 6, close=True)
    m.grid(lambda u, v: ((v - .5) * 2 * W, math.cos(u * 2*math.pi) * 1.0, math.sin(u * 2*math.pi) * 1.0), 30, 2, 'plain', col, .6, flip=True)
    for sg in (-1, 1):
        m.lathe((sg * (W - .02), 0, 0), [(.93, 0), (.80, sg * .045), (.3, sg * .06), (.24, sg * .15), (.001, sg * .17)], 'bronze', (.9, .85, .8), 24, 'x'); 
        for i in range(6): a = 2*math.pi*i/6; sign(m, (sg * (W + .05), .58 * math.cos(a), .58 * math.sin(a)), .15, rc, i, (0, -math.sin(a), math.cos(a)), (0, math.cos(a), math.sin(a)), .11)
    for i in range(16): a = 2*math.pi*i/16; m.box((0, math.cos(a) * 1.0, math.sin(a) * 1.0), (2 * W * .9, .07, .05), 'gold', G, tilt=R3('x', a - math.pi/2))
@prop
def rider_red(m): rider(m, (.5, .03, .03), AMB)
@prop
def rider_blue(m): rider(m, (.04, .1, .4), CYA)
@prop
def rider_dark(m): rider(m, (.06, .04, .09), VIO)
@prop
def rider_green(m): rider(m, (.04, .22, .1), (.3, 1, .4))
@prop
def hurdle(m):  # a low wall to hop over, 5 m wide
    m.box((0, 0, .32), (5, .5, .64), 'stone', (.9, .82, .74), period=3); m.box((0, 0, .68), (5.2, .62, .1), 'marble', (.9, .82, .72), period=2); [sign(m, (x, sg * .27, .34), .17, AMB, i) for sg in (-1, 1) for i, x in enumerate((-1.8, -.6, .6, 1.8))]
@prop
def key(m): m.tube([(.12 * math.cos(a), 0, .16 + .12 * math.sin(a)) for a in np.linspace(0, 2*math.pi, 13)[:-1]], .025, 'gold', G, 6, close=True); m.tube([(0, 0, .04), (0, 0, -.18), (0, 0, -.4)], .025, 'gold', G, 6); [m.box((.06, 0, z), (.12, .03, .05), 'gold') for z in (-.28, -.37)]; m.lathe((0, 0, .16), [(.001, -.05), (.045, 0), (.001, .05)], 'rune', CYA, 6)
@prop
def cage(m):  # low cover for hiding behind
    m.box((0, 0, .08), (2.2, 1.6, .16), 'wood', (.7, .6, .5)); m.box((0, 0, 1.44), (2.2, 1.6, .12), 'wood', (.7, .6, .5)); [m.tube([(x, y, .1), (x, y, .8), (x, y, 1.4)], .035, 'iron', (.8, .8, .8), 5) for x in np.linspace(-1.0, 1.0, 7) for y in (-.72, .72)]; [m.tube([(x, y, .1), (x, y, .8), (x, y, 1.4)], .035, 'iron', (.8, .8, .8), 5) for x in (-1.0, 1.0) for y in (-.24, .24)]; m.box((0, 0, .7), (1.9, 1.3, 1.1), 'linen', (.35, .10, .08), taper=.92)
def flameblade(m, gold, rc, curve=.10, ln=.72, w=.036):  # a curved blade with a glowing edge
    m.lathe((0, 0, 0), [(.013, -.075), (.016, -.02), (.013, .06)], 'leather', (.35, .2, .2), 8); m.lathe((0, 0, -.09), [(.002, -.03), (.026, -.008), (.02, .012)], gold, G, 8); m.box((0, 0, .07), (.13, .036, .022), gold); V = []; H = np.linspace(0, 1, 8)
    for t in H: x = curve * t * t; ww = w * (1 - .25 * t) * (1 if t < .99 else 0); z = .08 + ln * t; V += [(x - ww, 0, z), (x, -.007 * (t < .99), z), (x + ww, 0, z), (x, .007 * (t < .99), z)]
    m.add(V, [(j*4+i, j*4+(i+1) % 4, (j+1)*4+(i+1) % 4, (j+1)*4+i) for j in range(7) for i in range(4)], 'iron', (1.2, 1.15, 1.2), .5); m.tube([(curve * t * t + w * (1 - .25 * t) * (1 if t < .99 else 0), 0, .08 + ln * t) for t in H], .006, 'rune', rc, 4)
@prop
def clawblade(m): flameblade(m, 'gold', VIO, .16, .66)
@prop
def emberblade(m): flameblade(m, 'gold', AMB, .12, .70)
@prop
def stormspear(m):
    shaft(m, -.95, 1.0, .016); m.lathe((0, 0, 1.0), [(.02, -.1), (.026, 0), (.016, .05), (.05, .14), (.036, .30), (.001, .52)], 'iron', (1.5, 1.55, 1.7), 6, sy=.3); m.tube([(.0, -.016, 1.1), (.012, -.018, 1.22), (-.008, -.014, 1.3), (0, -.008, 1.45)], .006, 'rune', CYA, 4); m.tube([(0, .016, 1.1), (.012, .018, 1.22), (-.008, .014, 1.3), (0, .008, 1.45)], .006, 'rune', CYA, 4)
    for z in (-.6, -.2, .5): m.tube([(0, 0, z - .025), (0, 0, z), (0, 0, z + .025)], .022, 'iron', (1.3, 1.35, 1.5), 7)
@prop
def frostaxe(m):  # two blades
    shaft(m, -.5, .78, .021)
    for sg in (-1, 1): m.add([(0, -.02, .62), (sg * .27, -.003, .86), (sg * .34, 0, .62), (sg * .27, -.003, .38), (0, -.02, .5), (0, .02, .62), (sg * .27, .003, .86), (sg * .27, .003, .38), (0, .02, .5)], [f if sg > 0 else f[::-1] for f in [(4, 3, 2, 1), (4, 1, 0), (8, 6, 2, 7), (8, 5, 6), (0, 1, 6, 5), (3, 4, 8, 7)]], 'iron', (1.1, 1.15, 1.25), .5); m.tube([(sg * .27, 0, .86), (sg * .325, 0, .74), (sg * .34, 0, .62), (sg * .325, 0, .50), (sg * .27, 0, .38)], .009, 'rune', CYA, 4)
    m.lathe((0, 0, .78), [(.03, 0), (.036, .03), (.001, .11)], 'iron', G, 6)
@prop
def orbstaff(m): shaft(m, -.9, .95, .015); [m.tube([(0, 0, .9), (math.cos(a) * .09, math.sin(a) * .09, 1.02), (math.cos(a) * .07, math.sin(a) * .07, 1.18)], .010, 'bronze', G, 5) for a in (0, 2.09, 4.19)]; m.lathe((0, 0, 1.08), [(.001, -.07), (.05, -.05), (.07, 0), (.05, .05), (.001, .07)], 'rune', VIO, 8)
@prop
def skyhall(m):  # a floating rock with golden towers, seen far up in the sky (about 60 m wide)
    rg = np.random.default_rng(21); n = 14; V = []
    for r, z in ((30, 0), (31, -1.5), (27, -6), (18, -14), (9, -23), (2, -32)): V += [(r * math.cos(2*math.pi*i/n) * rg.uniform(.85, 1.1), .7 * r * math.sin(2*math.pi*i/n) * rg.uniform(.85, 1.1), z) for i in range(n)]
    m.add(V, [((j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n, j*n+i) for j in range(5) for i in range(n)], 'stone', (.55, .5, .55), 8); m.add(V[:n] + [(0, 0, 1.2)], [(i, (i+1) % n, n) for i in range(n)], 'stone', (.42, .5, .3), 8)
    def tower(x, y, r, h, k=8): m.lathe((x, y, 0), [(r * 1.25, 0), (r * 1.2, 1), (r, 1.4), (r * .92, h * .62), (r * 1.18, h * .64), (r * 1.18, h * .68), (r * .8, h * .70), (r * .55, h * .84), (.03, h * 1.12)], 'gold', (1, .92, .8), k); [m.box((x + r * 1.0 * math.cos(a), y + r * 1.0 * math.sin(a), z), (r * .34, r * .34, h * .05), 'rune', (1, .7, .25), rot=a) for z in (h * .2, h * .36, h * .5) for a in np.linspace(0, 2*math.pi, 6)[:-1]]
    tower(0, 0, 4.2, 34, 10)
    for x, y, r, h in ((-9, 2, 2.6, 23), (9, 2, 2.6, 23), (-16, -1, 2.0, 16), (16, -1, 2.0, 16), (-5, -7, 1.6, 13), (5, -7, 1.6, 13), (-22, 1, 1.4, 11), (22, 1, 1.4, 11)): tower(x, y, r, h)
    for x0, x1, z in ((-9, 0, 9), (0, 9, 9), (-16, -9, 6), (9, 16, 6)): m.box(((x0 + x1) / 2, 1, z), (abs(x1 - x0), 1.4, 1.0), 'gold', (.9, .85, .75))
@prop
def northking(m):  # a stone giant with a sword, standing guard on the rim, 7 m
    S = (.78, .72, .66); m.box((0, 0, .35), (2.6, 2.2, .7), 'stone', S, period=2); m.lathe((0, 0, .7), [(1.02, 0), (.86, 1.6), (.72, 2.6), (.98, 3.5), (1.08, 4.15), (.55, 4.6), (.24, 4.75), (.24, 4.95)], 'stone', S, 9, sy=.72); m.lathe((0, -.06, 5.55), [(.18, 0), (.34, .22), (.36, .5), (.30, .75), (.08, .92)], 'stone', S, 8)
    for sg in (-1, 1): m.lathe((sg * 1.02, 0, 4.0), [(.05, -.05), (.42, .22), (.46, .5), (.30, .78), (.04, .86)], 'gold', G, 8); m.tube([(sg * 1.15, 0, 4.3), (sg * 1.2, -.25, 3.5), (sg * .7, -.85, 3.05), (sg * .1, -1.05, 3.1)], .23, 'stone', S, 6); m.tube([(sg * .34, -.02, 6.15), (sg * .62, .02, 6.35), (sg * .78, .04, 6.7), (sg * .72, .05, 7.1)], .07, 'gold', G, 5)
    m.lathe((0, -.10, 5.05), [(.02, -.55), (.22, 0), (.30, .55), (.26, .78)], 'stone', (.65, .6, .55), 7); m.box((0, -1.08, 1.95), (.36, .12, 2.3), 'iron', (.9, .9, 1)); m.box((0, -1.08, 3.15), (1.1, .2, .16), 'gold', G); m.box((0, -1.08, 3.5), (.13, .13, .6), 'leather'); m.lathe((0, -1.08, 3.78), [(.02, 0), (.14, .1), (.02, .24)], 'gold', G, 7)
    for i, z in enumerate((1.3, 1.75, 2.2, 2.65)): sign(m, (0, -1.15, z), .13, CYA, i)
    for sg in (-1, 1): m.box((sg * .13, -.39, 6.08), (.10, .05, .05), 'rune', CYA)
def beasts(OUT, g):
    import beasts as B; from mathutils import Vector; import gear, chars
    out = {}
    for nm, D, tris, pal in (('horse', B.HORSE, 4200, None), ('lion', B.LION, 4600, None)):
        V, F, ob = B.make(nm, D, tris, None, g); bpy.data.objects.remove(ob); W = B.weights(V, D); J = B.joints(D); N = gear.vnorm(V, F); names = [b for b, _ in B.BB]
        if nm == 'horse':
            c = np.tile([.36, .19, .105], (len(V), 1)); low = np.clip((.55 - V[:, 2]) / .3, 0, 1)[:, None]; c = c * (1 - low * .85); muz = np.clip((-1.42 - V[:, 1]) / .12, 0, 1)[:, None]; c = c * (1 - .6 * muz); bl = (np.abs(V[:, 0]) < .035) & (V[:, 1] < -1.2) & (N[:, 2] > .15) ; c[bl] = (.8, .72, .62)
        else:
            c = np.tile([.62, .38, .17], (len(V), 1)); be = np.clip(-N[:, 2], 0, 1)[:, None] * .5; c = c * (1 - be) + be * np.array((.85, .7, .5)); mz = (V[:, 1] < -.985) & (V[:, 2] < .96); c[mz] = (.85, .72, .56); c[(V[:, 1] < -1.075) & (V[:, 2] > .915)] = (.06, .03, .03); c[(V[:, 1] > .90)] = (.12, .06, .03)
        m = MB(); m.add(V, F, 'plain', np.clip(np.array(c), 0, 1) ** (1.75 if nm == 'horse' else 1.5), .5, None, True); WW = [W]
        def extra(fn, bone):
            i = len(m.V); fn(); 
            for v in m.V[i:]: w = np.zeros((len(v), len(names))); w[:, names.index(bone)] = 1; WW.append(w)
        if nm == 'horse':
            def mane():  # one sheet of hair over the crest of the neck, falling to one side, with a ragged edge
                path = np.array([(0, -.56, 1.34), (0, -.80, 1.55), (0, -1.02, 1.76), (0, -1.13, 1.90), (0, -1.19, 1.99)]); rad = [.24, .195, .158, .130, .112]; up = np.array((0, .72, .69))
                def at(u, v, side=-1): k = u * 4; i = min(3, int(k)); q = k - i; c = path[i] * (1 - q) + path[i+1] * q; rr = rad[i] * (1 - q) + rad[i+1] * q; an = -.35 + v * (1.95 + .28 * abs(math.sin(u * 29)) + .1 * math.sin(u * 61)); out = 1.32 + .05 * math.sin(u * 47) + .22 * max(0, v - .6); return tuple(c + rr * out * (math.cos(an) * up * (1.0) + math.sin(an) * np.array((side * .8, 0, 0)) + (np.array((0, .05, -.45)) * v * v)))
                m.grid(lambda u, v: at(u, v), 26, 6, 'plume', (.045, .025, .016), .3, both=True); m.grid(lambda u, v: at(.86 + .14 * u, v * .5 - .1, 1), 5, 3, 'plume', (.045, .025, .016), .3, both=True)
                m.grid(lambda u, v: ((u - .5) * (.10 - .05 * v), -1.17 - .13 * v, 2.11 - .16 * v + .03 * math.cos((u - .5) * 6)), 4, 4, 'plume', (.045, .025, .016), .3, both=True)
            extra(mane, 'neck')
            extra(lambda: m.grid(lambda u, v: (math.cos(u * 2 * math.pi) * (.035 + .062 * math.sin(v * 2.75)), .93 + .20 * math.sin(v * 1.7) + math.sin(u * 2 * math.pi) * (.03 + .05 * math.sin(v * 2.75)), 1.44 - 1.0 * v - .04 * math.sin(u * 18) * v), 10, 7, 'plume', (.045, .025, .016), .3, both=True), 'tail1')
            extra(lambda: [m.lathe((sg * .092, -1.235, 1.955), [(.001, -.03), (.022, -.02), (.031, 0), (.022, .02), (.001, .03)], 'plain', (.01, .006, .005), 8) for sg in (-1, 1)], 'head'); extra(lambda: (m.tube([(math.cos(a) * .115, -1.40 + math.sin(a) * .06, 1.77 + math.sin(a) * .10) for a in np.linspace(0, 2*math.pi, 13)[:-1]], .012, 'leather', (.8, .3, .25), 5, close=True), m.tube([(.105, -1.40, 1.77), (.12, -1.18, 1.96), (.06, -1.08, 2.1), (-.06, -1.08, 2.1), (-.12, -1.18, 1.96), (-.105, -1.40, 1.77)], .011, 'leather', (.8, .3, .25), 5), m.lathe((0, -1.17, 2.12), [(.01, 0), (.05, .12), (.06, .3), (.01, .42)], 'plume', (.6, .04, .04), 8), m.lathe((0, -1.33, 1.925), [(.05, 0), (.04, .02), (.001, .03)], 'gold', G, 10, 'y')), 'head'); extra(lambda: (m.tube([(math.cos(a) * .285, -.56 + math.sin(a) * .04, 1.23 + math.sin(a) * .335) for a in np.linspace(0, 2*math.pi, 21)[:-1]], .028, 'leather', (.9, .3, .25), 6, close=True), m.tube([(math.cos(a) * .275, -.86 + .34 * abs(math.cos(a)) ** 2, 1.22 + math.sin(a) * .1) for a in np.linspace(math.pi, 2*math.pi, 12)], .026, 'gold', G, 6)), 'spine')
        else:
            def mane(): 
                rr = np.random.default_rng(1)
                for k, (y, z, r, n_, ln) in enumerate(((-.83, .99, .162, 24, .13), (-.78, .975, .175, 26, .19), (-.70, .94, .19, 26, .24), (-.61, .89, .205, 24, .27), (-.52, .84, .21, 22, .26))):
                    for i in range(n_):
                        a = 2*math.pi * i / n_ + k * .2; d = np.array([math.cos(a), 0, math.sin(a)]); p = np.array([0, y, z]) + d * [r * .95, 0, r]; t = np.array([-math.sin(a), 0, math.cos(a)]); e = p + d * ln * .55 + np.array([0, ln * .75, -ln * .25]) + rr.normal(0, .012, 3); w_ = r * .27; cc = np.array((.55, .25, .09)) * rr.uniform(.7, 1.25); m.add([p - t * w_, p + t * w_, e + t * w_ * .3, e - t * w_ * .3, p + d * .05 + [0, .05, 0]], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (3, 2, 1, 0)], 'plume', np.array([cc * .55, cc * .55, cc * 1.5, cc * 1.5, cc]), .2, smooth=True)
            extra(mane, 'neck'); extra(lambda: [(m.lathe((sg * .068, -.978, 1.012), [(.001, -.024), (.017, -.016), (.024, 0), (.017, .016), (.001, .024)], 'plain', (.85, .42, .04), 8), m.lathe((sg * .072, -.994, 1.013), [(.001, -.013), (.012, 0), (.001, .013)], 'plain', (.01, .01, .01), 6)) for sg in (-1, 1)], 'head')
        o = m.object(nm, {'gear': g}, 14, .4); WA = np.vstack(WW)
        for i, b in enumerate(names):
            vg = o.vertex_groups.new(name=b); nz = np.flatnonzero(WA[:, i] > .02); [vg.add([int(q)], float(WA[q, i]), 'REPLACE') for q in nz]
        ad = bpy.data.armatures.new(nm + '_rig'); rg = bpy.data.objects.new(nm + '_rig', ad); bpy.context.collection.objects.link(rg); bpy.context.view_layer.objects.active = rg; bpy.ops.object.mode_set(mode='EDIT')
        for b, p in B.BB:
            e = ad.edit_bones.new(b); e.head = J[b]; e.tail = Vector(J[b]) + Vector((0, .05, 0))
            if p: e.parent = ad.edit_bones[p]
        bpy.ops.object.mode_set(mode='OBJECT'); o.parent = rg; md = o.modifiers.new('rig', 'ARMATURE'); md.object = rg; out[nm] = (rg, o); print(nm, len(m.F), flush=True)
    return out
if __name__ == '__main__':
    OUT = sys.argv[1]; bpy.ops.wm.read_factory_settings(use_empty=True); import atlas; os.makedirs(OUT + '/tex', exist_ok=True)
    if not os.path.exists(OUT + '/tex/gear_color.png'): atlas.make(OUT + '/tex')
    from chars import mat
    g = mat('gear', OUT + '/tex/gear_color.png', gearmaps=True); st = mat('stone', None); ms = dict(gear=g, stone=st, sand=st, rune=mat('rune'))
    for k, f in D.items():
        m = MB(); f(m); s = np.vstack(m.V); size = np.linalg.norm(s.max(0) - s.min(0)); o = m.object(k, ms, 14, min(2, size * .3)); print(k, len(o.data.polygons), end=' ')
    beasts(OUT, g); bpy.ops.wm.save_as_mainfile(filepath=OUT + '/props.blend')
