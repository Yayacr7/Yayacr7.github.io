# The people in the stands: five simple bodies, sitting down, each as a near and a far version. python crowd.py OUT
# Colour tells the game what each part is: red = part (body, head, left arm, right arm, lap), green = what it is made of (cloth, skin, hair, gold, white cloth).
import bpy, sys, math, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
CLOTH, SKIN, HAIR, GOLD, WHITE = range(5); BODY, HEAD, ARML, ARMR, LAP = range(5)
class M:
    def __init__(s): s.V = []; s.F = []; s.C = []
    def rings(s, L, n, part, mat, cap=True, ph=0):  # L: (centre, rx, ry) stacked
        b = len(s.V)
        for (c, rx, ry) in L: s.V += [(c[0] + rx * math.cos(2*math.pi*i/n + ph), c[1] + ry * math.sin(2*math.pi*i/n + ph), c[2]) for i in range(n)]
        mt = mat if isinstance(mat, list) else [mat] * len(L); s.C += [(part, q) for q in mt for _ in range(n)]
        s.F += [(b + j*n+i, b + j*n+(i+1) % n, b + (j+1)*n+(i+1) % n, b + (j+1)*n+i) for j in range(len(L) - 1) for i in range(n)]
        if cap: s.F.append(tuple(range(b + (len(L)-1)*n, b + len(L)*n)))
    def limb(s, P, r, n, part, mats):
        b = len(s.V); P = np.array(P, float); T = np.gradient(P, axis=0)
        for p, t, rr, q in zip(P, T, r, mats): t = t / np.linalg.norm(t); u = np.cross(t, [0, .3, 1]); u /= np.linalg.norm(u); w = np.cross(t, u); s.V += [tuple(p + rr * (math.cos(2*math.pi*i/n) * u + math.sin(2*math.pi*i/n) * w)) for i in range(n)]; s.C += [(part, q)] * n
        s.F += [(b + j*n+i, b + j*n+(i+1) % n, b + (j+1)*n+(i+1) % n, b + (j+1)*n+i) for j in range(len(P) - 1) for i in range(n)] + [tuple(range(b + (len(P)-1)*n, b + len(P)*n))]
def person(kind, near):  # seat at z = 0, looks toward -Y
    m = M(); n = 8 if near else 5; w = {0: 1.0, 1: .86, 2: 1.12, 3: .9, 4: .78}[kind]; sc = .80 if kind == 4 else 1; white = WHITE if kind in (0, 3) else CLOTH
    if near: m.rings([((0, .0, -.02), .23*w, .19), ((0, .0, .16), .21*w, .165), ((0, .0, .36), .205*w, .14), ((0, .01, .52), .215*w, .13), ((0, .015, .60), .12*w, .09), ((0, .01, .68), .055, .055)], n, BODY, [CLOTH, CLOTH, CLOTH, white, white, SKIN], ph=math.pi/n)
    else: m.rings([((0, 0, -.02), .24*w, .19), ((0, .01, .52), .21*w, .13), ((0, .01, .67), .06, .06)], n, BODY, [CLOTH, white, SKIN], ph=math.pi/n)
    for x in ((-.1, .1) if near else (0,)): m.limb([(x*w, 0, .08), (x*1.1*w, -.40, .10), (x*1.1*w, -.44, -.36)], [.10, .085, .075] if near else [.17, .15, .13], 5 if near else 4, LAP, [CLOTH] * 3)
    if near and kind == 0: m.limb([(-.17, .02, .57), (-.02, -.135, .42), (.17, -.13, .22), (.21, .0, .12)], [.035, .04, .045, .04], 4, BODY, [GOLD] * 4)   # a sash across the chest
    h = .80; r = .088
    if near:
        m.rings([((0, -.005, h - .115), .045, .05), ((0, -.02, h - .075), .070, .075), ((0, -.012, h - .01), .083, .094), ((0, 0, h + .055), .078, .09), ((0, .005, h + .10), .042, .05)], n, HEAD, SKIN, ph=math.pi/n); b = len(m.V); m.V += [(-.013, -.092, h + .01), (.013, -.092, h + .01), (0, -.122, h - .028), (0, -.092, h - .04)]; m.C += [(HEAD, SKIN)] * 4; m.F += [(0 + b, 2 + b, 1 + b), (b, 3 + b, 2 + b), (1 + b, 2 + b, 3 + b)]
        if kind in (0, 4): m.rings([((0, .022, h - .02), .092, .085), ((0, .012, h + .06), .092, .102), ((0, .008, h + .118), .05, .06)], n, HEAD, HAIR, ph=math.pi/n)
        if kind == 1: m.rings([((0, .045, h - .16), .088, .06), ((0, .03, h - .02), .100, .085), ((0, .014, h + .065), .094, .104), ((0, .012, h + .125), .05, .06)], n, HEAD, HAIR, ph=math.pi/n); m.rings([((0, .09, h + .09), .045, .045), ((0, .10, h + .15), .045, .045), ((0, .10, h + .18), .02, .02)], 5, HEAD, HAIR)
        if kind == 2: m.rings([((0, -.035, h - .14), .04, .045), ((0, -.03, h - .07), .076, .075)], n, HEAD, HAIR, ph=math.pi/n)            # bald with a beard
        if kind == 3: m.rings([((0, .02, h - .15), .12, .10), ((0, .022, h - .02), .105, .095), ((0, .014, h + .07), .098, .108), ((0, .02, h + .13), .05, .06)], n, HEAD, CLOTH, ph=math.pi/n)     # a cloth over the head
    else: m.rings([((0, -.01, h - .10), .055, .06), ((0, -.005, h), .092, .10), ((0, .0, h + .10), .05, .055)], n, HEAD, [SKIN, SKIN, CLOTH if kind == 3 else HAIR], ph=math.pi/n)
    for sg, pt in ((-1, ARML), (1, ARMR)):
        P = [(sg*.20*w, .01, .55), (sg*.27*w, -.03, .32), (sg*.13*w, -.30, .19)]; m.limb(P, [.06, .048, .034] if near else [.06, .05, .04], 5 if near else 3, pt, [white, SKIN if kind != 3 else CLOTH, SKIN])
    m.V = [(x * sc, y * sc, z * sc) for x, y, z in m.V]; return m
if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); mt = bpy.data.materials.new('crowd')
    for k in range(5):
        for near in (1, 0):
            m = person(k, near); me = bpy.data.meshes.new(f'p{k}_{near}'); me.from_pydata(m.V, [], m.F); me.materials.append(mt); me.polygons.foreach_set('use_smooth', [True] * len(m.F)); a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.array([[p / 8, q / 8, 0, 1] for p, q in m.C], float).ravel()); me.color_attributes.active_color = a; me.update(); o = bpy.data.objects.new(me.name, me); o.location = (k * 1.2, 0 if near else 2, 0); bpy.context.collection.objects.link(o); print(me.name, sum(len(f) - 2 for f in m.F))
    bpy.ops.wm.save_as_mainfile(filepath=sys.argv[1] + '/crowd.blend')
