# The cast: every face, body and outfit in the game, as numbers and armour pieces.
import numpy as np
from gear import ss
R = lambda *c: tuple(v ** 2.2 for v in c)          # colours typed as you see them
RED, CRIMSON, BLUE, TEAL, GREEN, OCHRE, CREAM, PURPLE, BLACK, BROWN, WHITE = R(.62,.13,.10), R(.45,.05,.07), R(.14,.25,.45), R(.10,.42,.42), R(.25,.38,.18), R(.80,.55,.2), R(.86,.8,.68), R(.36,.10,.36), R(.13,.12,.13), R(.42,.28,.18), R(.95,.94,.9)
STEEL, DARK, GOLD, PALE, OLD = (1.15,1.15,1.2), (.28,.27,.3), (1,1,1), (1.3,1.25,1.15), (.7,.66,.62)
def J(b, k): return b.J[k]
def torso(b, lo, hi, x=None, back=None, front=None):
    V = b.V; m = (b.torso + b.w['neck'] + b.w['uarmL'] + b.w['uarmR'] > .4) & (V[:, 2] > lo) & (V[:, 2] < hi) & (b.legs < .6)
    if x: m &= np.abs(V[:, 0]) < x
    if front is not None: fr = V[:, 1] < b.J['chest'][1]; m &= ~(fr & (V[:, 2] > front) & (np.abs(V[:, 0]) < .085 - .55 * np.maximum(0, front - V[:, 2] + .0)))
    return m
def limb(b, S, bone, t0, t1):
    nxt = {'uarm': 'farm', 'farm': 'hand', 'thigh': 'shin', 'shin': 'foot'}[bone] + S; t = b.along(bone + S, nxt); wb = b.w[bone + S] + b.w[nxt]
    side = b.V[:, 0] > 0 if S == 'L' else b.V[:, 0] < 0
    pre = {'uarm': 'clav', 'farm': 'uarm', 'thigh': 'hips', 'shin': 'thigh'}[bone]; wb = wb + (b.w[pre + S] if pre != 'hips' else b.w['hips'])
    if bone in ('uarm', 'farm'): wb = wb * (b.arms > .35)
    else: wb = wb * (b.legs > .3)
    return (wb > .45) & side & (t > t0) & (t < t1)
def shin_front(b, S): 
    a = b.J['shin' + S]; f = b.J['foot' + S]; t = np.clip((b.V[:, 2] - f[2]) / (a[2] - f[2]), 0, 1); y = f[1] + (a[1] - f[1]) * t; return b.V[:, 1] < y + .02
def sandals(b, col=(1, 1, 1), high=.45, sole=True):
    for S in 'LR':
        foot = (b.w['foot'+S] + b.w['toe'+S] + b.w['shin'+S] > .5) & (b.V[:, 2] < b.J['foot'+S][2] + .03); b.shell(foot, .004, 'leather', np.array(col) * .8, rim=.003, period=.14)
        a, f = b.J['shin'+S], b.J['foot'+S]; m = b.w['shin'+S] + b.w['foot'+S] > .5
        if high: 
         for i in range(4): t = .06 + i * high / 4; b.band(f + (a - f) * t, a - f, .016, .006, 'leather', np.array(col) * .7, m, 14, thick=.004)
def boots(b, col=(.7, .7, .7), top=.62):
    for S in 'LR':
        m = (b.w['foot'+S] + b.w['toe'+S] + b.w['shin'+S] > .5) & (b.V[:, 2] < b.J['foot'+S][2] + (b.J['shin'+S][2] - b.J['foot'+S][2]) * top); b.shell(m, .008, 'leather', col, rim=.006, relax=1, period=.18, edge=np.array(col) * 1.4)
        a, f = b.J['shin'+S], b.J['foot'+S]; mm = b.w['shin'+S] + b.w['foot'+S] > .5
        for t in (.1, .32, .52): b.band(f + (a - f) * t, a - f, .018, .004, 'leather', np.array(col) * .45, mm, 14, thick=.004)
def greaves(b, cell='bronze', col=(1, 1, 1), sides='LR'):
    for S in sides:
        m = limb(b, S, 'shin', -.09, .9) & shin_front(b, S); b.shell(m, .012, cell, col, rim=.01, edge=np.array(col) * 1.25, limb=('shin'+S, 'foot'+S), period=.22, hide=False)
def bracers(b, cell='leather', col=(1, 1, 1), sides='LR', t0=.32, t1=.93, trim=None):
    for S in sides:
        b.shell(limb(b, S, 'farm', t0, t1), .007, cell, col, rim=.006, limb=('farm'+S, 'hand'+S), edge=trim, period=.16)
def manica(b, S, cell='bands', col=(1, 1, 1)):
    b.shell(limb(b, S, 'uarm', -.18, 1.2) | limb(b, S, 'farm', -.1, .95), .012, cell, col, rim=.008, limb=('uarm'+S, 'farm'+S), period=.26)
def pauldron(b, S, cell='bronze', col=(1, 1, 1), size=1.0, layers=2):
    a = b.J['uarm'+S]; sg = 1 if S == 'L' else -1; V = b.V; arm = b.w['uarm'+S] + b.w['clav'+S] + b.w['chest']
    for i in range(layers)[::-1]:
        c = a + np.array([sg * (.012 + .028 * i), 0, .015 - .03 * i]); d = np.linalg.norm((V - c) * [1, .95, 1], axis=1); m = (arm > .5) & (d < .098 * size) & (((V - a) @ np.array([sg * .75, 0, .66])) > -.022 - .01 * i) & (V[:, 0] * sg > a[0] * sg - .06)
        b.shell(m, .016 + .008 * (layers - i), cell, np.array(col) * (1 - .1 * i), rim=.012, relax=2, edge=np.array(col) * 1.3, hide=False, period=.2)
def belt(b, z, cell='leather', col=(1, 1, 1), w=.055, buckle='bronze', off=.012):
    m = b.arms < .3; r, d = b.band([0, b.J['hips'][1], z], [0, 0, 1], w, off, cell, col, m, 32); 
    if buckle:
        n = len(r) // 2; i = np.argmin(r[:n, 1]); p = (r[i] + r[i + n]) / 2; k = 12; q = np.array([p + [np.cos(t) * .034, -.008, np.sin(t) * .034] for t in np.linspace(0, 2*np.pi, k, endpoint=False)] + [p + [0, -.016, 0]]); b.geo.add(q, [(i2, (i2+1) % k, k) for i2 in range(k)], buckle, (1, 1, 1), b.near(q))
def strap(b, S, col=(1, 1, 1), cell='leather', w=.045, off=.008):  # over one shoulder, across to the other hip
    sg = 1 if S == 'L' else -1; c = (b.J['chest'] + b.J['spine2']) / 2; ax = np.array([sg * .72, 0, -.70]) ; m = (b.arms < .35) & (b.legs < .3) & (b.headw < .3) & (b.w['neck'] < .4); b.band(c + np.array([0, 0, .0]), np.array([.70 * sg, 0, .72]) * [1, 1, 1] @ np.diag([-1, 1, 1]), w, off, cell, col, m, 36)
def cuirass(b, cell, col, off=.014, edge=None, neck=None, lo=None, x=.80, relax=0, period=.24):
    z0 = lo or b.J['spine1'][2] - .02; z1 = b.J['neck'][2] + .035; ax = abs(b.J['uarmL'][0]) * x; V = b.V
    fr = V[:, 1] < b.J['neck'][1] + .02; top = np.where(fr, b.J['neck'][2] - .05 + 1.0 * np.clip(np.abs(V[:, 0]) - .055, 0, .06), z1)
    m = torso(b, z0, 9, ax) & (V[:, 2] < top) & (b.w['neck'] < .6); arm = (np.abs(V[:, 0]) > ax * .8) & (V[:, 2] < b.J['uarmL'][2] - .03) & (b.arms > .45); b.shell(m & ~arm, off, cell, col, rim=.012, edge=edge, relax=relax, period=period)
def tunic(b, col, cell='cloth', off=.008, sleeves=.5, lo=None, relax=4, edge=None, vneck=.05):
    z0 = lo or b.J['hips'][2] - .06; V = b.V; fr = V[:, 1] < b.J['neck'][1] + .01; top = np.where(fr, b.J['neck'][2] - vneck + 1.1 * np.clip(np.abs(V[:, 0]) - .045, 0, .09), b.J['neck'][2] + .03)
    m = torso(b, z0, 9) & (V[:, 2] < top) & (b.w['neck'] < .7) & (b.arms < .5)
    if sleeves: m |= limb(b, 'L', 'uarm', -.4, sleeves) | limb(b, 'R', 'uarm', -.4, sleeves)
    m &= V[:, 2] < top; b.shell(m, off, cell, col, rim=.008, relax=relax, edge=edge, period=.3)
def loin(b, col, off=.01):  b.shell((b.torso + b.legs > .5) & (b.V[:, 2] < b.J['spine1'][2] + .01) & (b.V[:, 2] > b.J['thighL'][2] - .1), off, 'cloth', col, relax=3)
# ---------------------------------------------------------------- outfits
def d_cassia(b):
    tunic(b, RED, sleeves=.0, off=.006); loin(b, RED, .006); b.skirt(b.J['spine1'][2] - .02, .36, 'linen', RED, off=.008, wave=.007, flare=.35, tip=OCHRE, n=48, rows=7)
    cuirass(b, 'leather', (1.15, 1.05, 1), .012, edge=(1.9, 1.5, 1.1), x=.74); b.skirt(b.J['spine1'][2] - .0, .21, 'leather', (.95, .9, .9), strips=20, off=.016, tip=(1.9, 1.4, .9)); belt(b, b.J['spine1'][2] + .012, 'studs', (.8, .8, .8))
    strap(b, 'R', (.7, .65, .6)); pauldron(b, 'L', 'bronze', (.95, .95, .95), .98, 3); bracers(b, 'leather', (.9, .85, .8), trim=(1.7, 1.3, .9)); boots(b, (.75, .7, .66), .7)
def d_bastian(b):
    loin(b, GREEN); b.skirt(b.J['spine1'][2] - .03, .40, 'linen', GREEN, off=.01, wave=.008, flare=.3, tip=OCHRE); belt(b, b.J['spine1'][2] + .0, 'leather', (.8, .75, .7), .12); b.skirt(b.J['spine1'][2] - .03, .24, 'fur', BROWN, off=.02, flare=.3, wave=.004)
    strap(b, 'L', (.85, .8, .75), w=.065); pauldron(b, 'R', 'iron', OLD, 1.12, 3); b.cape(BROWN, .8, 'fur', width=.27)
    manica(b, 'R', 'leather', (.8, .75, .7)); bracers(b, 'studs', (.9, .9, .9), 'L'); boots(b, (.6, .52, .45), .8); b.beard(R(.52, .27, .12), .034)
def d_nilo(b):
    tunic(b, TEAL, sleeves=.55, edge=OCHRE); loin(b, TEAL, .006); b.skirt(b.J['spine1'][2] - .02, .36, 'linen', TEAL, off=.008, wave=.007, tip=OCHRE)
    for i in range(6): b.band([0, b.J['hips'][1], b.J['spine1'][2] + .015 + i * .032], [0, 0, 1], .026, .006, 'leather', np.array((.95, .85, .75)) * (1 - .08 * (i % 2)), b.arms < .3, 28)
    bracers(b, 'leather', (.95, .85, .8)); sandals(b)
def d_valerius(b):
    tunic(b, WHITE, 'linen', .012, .75, relax=6, edge=PURPLE); loin(b, WHITE, .012); b.skirt(b.J['spine1'][2] + .05, 1.0, 'linen', WHITE, off=.012, wave=.010, flare=.13, tip=GOLD and R(.8, .6, .2), n=56, rows=12)
    V = b.V; sgn = (V[:, 0] * .75 + (V[:, 2] - b.J['chest'][2]) * .62); m = (b.torso + b.w['uarmL'] > .5) & (sgn > -.13) & (V[:, 2] > b.J['hips'][2] - .05) & (V[:, 2] < b.J['neck'][2] + .03) & (b.w['neck'] < .5) & (b.w['uarmR'] < .3); b.shell(m, .030, 'linen', PURPLE, rim=.02, relax=8, edge=R(.85, .62, .2), period=.3, smooth_edge=14)
    b.skirt(b.J['spine1'][2] + .03, .62, 'linen', PURPLE, off=.026, wave=.012, flare=.16, tip=R(.85, .62, .2), n=56, rows=9); b.cape(PURPLE, 1.18, edge=R(.85, .62, .2), width=.25); b.laurel(); bracers(b, 'gold', (1, 1, 1), t0=.72, t1=.93); sandals(b, (1.1, .9, .6), high=0)
def d_ferrox(b, mask=True):
    tunic(b, BLACK, sleeves=.5); loin(b, BLACK); cuirass(b, 'iron', (.30, .29, .33), .016, edge=(2.9, 2.0, .9), x=.82); b.skirt(b.J['spine1'][2] - .01, .42, 'linen', CRIMSON, off=.012, wave=.006); b.skirt(b.J['spine1'][2] - .0, .27, 'leather', (.35, .3, .3), strips=18, off=.02, tip=(3.5, 2.3, 1.1)); belt(b, b.J['spine1'][2] + .012, 'gold', (1, 1, 1), .06, 'gold')
    for S in 'LR': pauldron(b, S, 'gold', (1, .95, .9), 1.15, 3)
    bracers(b, 'gold', (1, .95, .9)); greaves(b, 'gold', (1, .95, .9)); boots(b, (.3, .27, .27), .5); b.cape(CRIMSON, 1.12, edge=R(.7, .5, .15))
    if mask: b.helmet('mask', 'gold', (1.05, 1, .95), (.5, .4, .35), dict(col=R(.55, .06, .06), h=.105, a0=-.75, a1=2.5), trimcell='bronze')
def d_lucan(b): d_ferrox(b, False)
def d_titus(b):
    tunic(b, OCHRE, sleeves=.6, off=.012, relax=6); loin(b, OCHRE); b.skirt(b.J['spine1'][2], .55, 'linen', OCHRE, off=.01, wave=.009, flare=.22, tip=BROWN); belt(b, b.J['spine1'][2] + .02, 'leather', (.8, .75, .7), .07); strap(b, 'R', (.6, .55, .5)); bracers(b, 'leather', (.7, .65, .6)); b.cape(BROWN, .95); sandals(b); b.beard(R(.72, .70, .67), .03)
def d_zaria(b):
    tunic(b, BLUE, sleeves=0, off=.006); loin(b, BLUE, .006); cuirass(b, 'scale', (1.05, 1.05, 1.05), .013, edge=(1.6, 1.4, 1.2), x=.74); b.skirt(b.J['spine1'][2] - .02, .37, 'linen', BLUE, off=.008, wave=.007, tip=OCHRE); b.skirt(b.J['spine1'][2], .2, 'leather', (.6, .55, .55), strips=20, off=.016, tip=(2, 1.5, 1))
    belt(b, b.J['spine1'][2] + .012, 'gold', (.95, .95, .95), .05, 'gold')
    for S in 'LR': pauldron(b, S, 'bronze', (1, 1, 1), .92, 2)
    bracers(b, 'bronze', (1, 1, 1)); greaves(b, 'bronze'); boots(b, (.6, .5, .45), .45)
def fighter(b, col, chest, helm, manicaS=None, greave=None, skirtcell='linen', paul=None, beltcell='bronze', cape=None):
    loin(b, col); b.skirt(b.J['spine1'][2] - .02, .38, 'linen', col, off=.01, wave=.007, tip=np.array(col) * .5, n=30, rows=5)
    if chest: chest(b)
    belt(b, b.J['spine1'][2], beltcell, (.95, .95, .95), .07, None, off=.007)
    if manicaS: manica(b, *manicaS)
    if greave: greaves(b, *greave)
    if paul: pauldron(b, *paul)
    if cape is not None: b.cape(cape, .95)
    sandals(b) if not greave else boots(b, (.6, .5, .45), .4)
    if helm: b.helmet(**helm, nseg=32, nrow=9)
CR = lambda c, **k: dict(col=R(*c), **k)
OUT = {
 'cassia': d_cassia, 'bastian': d_bastian, 'nilo': d_nilo, 'valerius': d_valerius, 'ferrox': d_ferrox, 'lucan': d_lucan, 'titus': d_titus, 'zaria': d_zaria,
 'murmillo': lambda b: fighter(b, RED, None, dict(kind='murmillo', cell='bronze', crest=CR((.6,.08,.06), h=.12)), ('R', 'bands', (1, 1, 1)), ('bronze', (1, 1, 1), 'L')),
 'secutor': lambda b: fighter(b, BLUE, lambda b: strap(b, 'L'), dict(kind='secutor', cell='iron', col=(1, 1, 1.05), trimcell='bronze'), ('R', 'mail', (1, 1, 1)), ('iron', (1, 1, 1), 'L')),
 'thraex': lambda b: fighter(b, OCHRE, lambda b: cuirass(b, 'leather', (.95, .9, .85), .014, edge=(1.6, 1.3, 1)), dict(kind='open', cell='bronze', crest=CR((.85,.62,.15), h=.10)), ('R', 'leather', (.9, .85, .8)), ('bronze', (1, 1, 1), 'LR'), paul=('L', 'bronze', (1, 1, 1), 1.0, 2)),
 'retiarius': lambda b: fighter(b, TEAL, lambda b: strap(b, 'R'), None, ('L', 'bands', (1, .9, .8)), None, paul=('L', 'bronze', (1, 1, 1), 1.25, 2)),
 'hoplo': lambda b: fighter(b, CREAM, lambda b: cuirass(b, 'bronze', (1, 1, 1), .016, edge=(1.4, 1.3, 1.1)), dict(kind='corinth', cell='bronze', crest=CR((.12,.2,.45), h=.11)), None, ('bronze', (1, 1, 1), 'LR'), cape=BLUE),
 'archer': lambda b: fighter(b, GREEN, lambda b: (tunic(b, GREEN, sleeves=.45), cuirass(b, 'studs', (.8, .8, .8), .014)), dict(kind='open', cell='iron', col=(.9, .9, .95), trimcell='bronze'), None, None),
 'amazon': lambda b: fighter(b, PURPLE, lambda b: (tunic(b, PURPLE, sleeves=0), cuirass(b, 'scale', (.95, .95, .95), .013, x=.74)), dict(kind='corinth', cell='iron', col=(1.1, 1.1, 1.15), trimcell='gold', crest=CR((.85,.8,.7), h=.10)), None, ('iron', (1.05, 1.05, 1.1), 'LR')),
 'guard': lambda b: (tunic(b, CRIMSON, sleeves=.5), fighter(b, CRIMSON, lambda b: (cuirass(b, 'bands', (1.1, 1.1, 1.15), .017, edge=(1.5, 1.3, 1)), b.skirt(b.J['spine1'][2], .24, 'leather', (.6, .5, .45), strips=14, off=.018, tip=(2, 1.5, 1), rows=4)), dict(kind='legion', cell='iron', col=(1.1, 1.1, 1.15), crest=CR((.62,.06,.05), h=.12, side=True, a0=-1.35, a1=1.35)), None, None, paul=('L', 'bands', (1.1, 1.1, 1.15), 1.1, 2), cape=CRIMSON), pauldron(b, 'R', 'bands', (1.1, 1.1, 1.15), 1.1, 2)),
}
MUS = {'torso/torso-muscle-pectoral': .7, 'torso/torso-muscle-dorsi': .5, 'stomach/stomach-tone': 1.0, 'armslegs/{}-upperarm-muscle': .5, 'armslegs/{}-lowerarm-muscle': .4, 'armslegs/{}-upperarm-shoulder-muscle': .6, 'armslegs/{}-upperleg-muscle': .4, 'armslegs/{}-lowerleg-muscle': .5, 'torso/torso-vshape': .4}
F = lambda **k: k
CAST = {
 'cassia': F(hi=True, sex='female', race={'caucasian': .8, 'asian': .2}, muscle=.78, weight=.42, height=.56, skin='young_caucasian_female_bare', tone=(.88,.76,.66), eyes='green', hair='ponytail01', haircol=(.30,.17,.10), brow='eyebrow005', out='cassia', body={'stomach/stomach-tone': .7, 'armslegs/{}-upperarm-muscle': .35, 'armslegs/{}-upperarm-shoulder-muscle': .3},
   face={'head/head-oval|incr|incr': 0, 'cheek/{}-cheek-bones': .55, 'cheek/{}-cheek-volume': -.25, 'nose/nose-scale-horiz': -.2, 'nose/nose-hump': .22, 'nose/nose-point|up|down': .15, 'mouth/mouth-scale-horiz': .1, 'mouth/mouth-lowerlip-volume': .3, 'mouth/mouth-upperlip-volume': .22, 'eyes/{}-eye-scale': .18, 'eyes/{}-eye-corner2|up|down': .3, 'chin/chin-width': -.1, 'chin/chin-jaw-drop': .1, 'eyebrows/eyebrows-angle|up|down': .15, 'neck/neck-scale-horiz': .1}, scar=1),
 'bastian': F(hi=True, sex='male', race={'caucasian': 1}, muscle=1.0, weight=.62, height=.82, ideal=.5, skin='young_caucasian_male_bare', tone=(.86,.73,.64), eyes='blue', hair='culturalibre_hair_02', haircol=(.52,.27,.12), brow='eyebrow001', out='bastian', body=MUS,
   face={'head/head-square|incr|incr': 0, 'nose/nose-scale-horiz': .5, 'nose/nose-width2': .4, 'nose/nose-hump': .3, 'chin/chin-width': .5, 'chin/chin-bones': .4, 'cheek/{}-cheek-volume': .3, 'forehead/forehead-scale-vert': -.1, 'eyes/{}-eye-scale': -.1, 'eyebrows/eyebrows-trans|down|up': .25, 'neck/neck-scale-horiz': .5}),
 'nilo': F(hi=True, sex='male', race={'african': .6, 'caucasian': .4}, muscle=.55, weight=.38, height=.42, skin='young_african_male_bare', tone=(1.22,1.10,1.0), eyes='brown', hair='short01', haircol=(.13,.09,.07), brow='eyebrow010', out='nilo',
   face={'eyes/{}-eye-scale': .35, 'nose/nose-scale-horiz': -.05, 'mouth/mouth-scale-horiz': .2, 'mouth/mouth-angles|up|down': .3, 'cheek/{}-cheek-volume': .15, 'chin/chin-width': -.25, 'ears/{}-ear-wing': .25}),
 'valerius': F(hi=True, sex='male', race={'caucasian': 1}, muscle=.4, weight=.78, height=.55, old=.42, skin='middleage_caucasian_male_bare', tone=(1.0,.95,.90), eyes='ice', hair='short04', haircol=(.42,.36,.30), brow='eyebrow008', out='valerius',
   face={'nose/nose-hump': .75, 'nose/nose-scale-vert': .3, 'nose/nose-point|down|up': .35, 'mouth/mouth-scale-horiz': -.05, 'mouth/mouth-lowerlip-volume': .25, 'mouth/mouth-angles|down|up': .3, 'neck/neck-double': .55, 'cheek/{}-cheek-volume': .3, 'eyes/{}-eye-bag': .5, 'eyebrows/eyebrows-angle|up|down': .35, 'chin/chin-cleft': .5}),
 'ferrox': F(hi=True, sex='male', race={'caucasian': .8, 'asian': .2}, muscle=.95, weight=.5, height=.74, skin='young_caucasian_male_bare', tone=(.88,.79,.72), eyes='green', hair=None, brow='eyebrow001', out='ferrox', body=MUS, face={}),
 'lucan': F(hi=True, sex='male', race={'caucasian': .8, 'asian': .2}, muscle=.95, weight=.5, height=.74, skin='young_caucasian_male_bare', tone=(.88,.79,.72), eyes='green', hair='short02', haircol=(.30,.17,.10), brow='eyebrow006', out='lucan', body=MUS,
   face={'cheek/{}-cheek-bones': .5, 'cheek/{}-cheek-volume': -.35, 'nose/nose-hump': .3, 'chin/chin-width': .2, 'chin/chin-prominent': .3, 'eyes/{}-eye-corner2|up|down': .2, 'mouth/mouth-lowerlip-volume': .15}, scar=2),
 'titus': F(hi=True, sex='male', race={'caucasian': .9, 'african': .1}, muscle=.62, weight=.5, height=.46, old=.72, skin='old_caucasian_male_bare', tone=(.92,.82,.74), eyes='brownlight', hair='short02', haircol=(.66,.64,.61), brow='eyebrow007', out='titus',
   face={'nose/nose-hump': .35, 'nose/nose-scale-horiz': .3, 'eyes/{}-eye-bag': .4, 'cheek/{}-cheek-volume': -.2, 'ears/{}-ear-scale': .2}),
 'zaria': F(hi=True, sex='female', race={'african': 1}, muscle=.85, weight=.42, height=.72, skin='young_african_female_bare', tone=(1.0,.94,.9), eyes='brown', hair='rehmanpolanski_hair_bun_brown', haircol=(.09,.07,.06), brow='eyebrow009', out='zaria', body={'stomach/stomach-tone': .7, 'armslegs/{}-upperarm-muscle': .5, 'armslegs/{}-upperarm-shoulder-muscle': .4},
   face={'cheek/{}-cheek-bones': .6, 'eyes/{}-eye-scale': .15, 'eyes/{}-eye-corner2|up|down': .35, 'chin/chin-prominent': .15, 'mouth/mouth-scale-horiz': .1, 'nose/nose-scale-horiz': -.15}),
}
for i, (k, sx, race, skin, tone, mu, wt, ht) in enumerate([
  ('murmillo', 'male', 'caucasian', 'young_caucasian_male_bare', (.85,.74,.66), .95, .6, .65), ('secutor', 'male', 'african', 'young_african_male_bare', (1,.95,.9), .95, .5, .6), ('thraex', 'male', 'caucasian', 'middleage_caucasian_male_bare', (.88,.78,.7), .85, .5, .5), ('retiarius', 'male', 'african', 'young_african_male_bare', (1.25,1.12,1.0), .85, .4, .6),
  ('hoplo', 'male', 'caucasian', 'young_caucasian_male_bare', (.8,.68,.6), .9, .5, .62), ('archer', 'male', 'asian', 'young_asian_male_bare', (.95,.9,.86), .7, .45, .5), ('amazon', 'female', 'caucasian', 'young_caucasian_female_bare', (.9,.8,.72), .85, .45, .6), ('guard', 'male', 'caucasian', 'young_caucasian_male_bare', (.9,.8,.74), .8, .5, .6)]):
    CAST[k] = F(hi=False, sex=sx, race={race: 1}, muscle=mu, weight=wt, height=ht, skin=skin, tone=tone, eyes='brown', hair=None, face={}, out=k, body=MUS if sx == 'male' else {'stomach/stomach-tone': .6, 'armslegs/{}-upperarm-muscle': .3})
