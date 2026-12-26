# Armour material sheet: 16 hand-written materials (colour, bumps, shine) in one picture,
# so every fighter's armour draws in one go. Each cell repeats every half cell.
import numpy as np, sys
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom
N = 256; H = N // 2; rng = np.random.default_rng(5)
CELLS = ['bronze', 'iron', 'gold', 'leather', 'cloth', 'linen', 'wood', 'fur', 'mail', 'scale', 'studs', 'plume', 'bands', 'marble', 'grille', 'plain']
y, x = np.mgrid[0:H, 0:H] / H
def noise(s, o=1): 
    g = gaussian_filter(rng.standard_normal((H, H)), s, mode='wrap'); return g / g.std()
def aniso(sy, sx): g = gaussian_filter(rng.standard_normal((H, H)), (sy, sx), mode='wrap'); return g / g.std()
def cell(n):
    one = np.ones((H, H)); h = np.zeros((H, H)); c = np.ones((H, H, 3)); r = one * .7; m = one * 0
    if n in ('bronze', 'iron', 'gold'):
        base = {'bronze': (.72, .46, .22), 'iron': (.56, .56, .58), 'gold': (.95, .68, .28)}[n]
        w = noise(7); f = noise(1.2); scr = np.clip(aniso(.5, 14) - 1.6, 0, 9)
        h = .6 * w + .05 * f - .25 * scr; c = c * base * (1 + .06 * w + .05 * f)[..., None]
        grime = np.clip(noise(12) * .5 + .1, 0, 1)[..., None] * .35
        c = c * (1 - grime) + grime * np.array((.2, .15, .1)) * 1.1; r = {'bronze': .38, 'iron': .42, 'gold': .28}[n] + .06 * w + .05 * f + grime[..., 0] * .5; m = one * .95 - grime[..., 0] * .5
    elif n in ('leather', 'studs'):
        w = noise(9); f = noise(1.6); cr = -np.abs(noise(3)); h = .35 * f + .5 * np.clip(cr + .25, -1, 0) * 0 + .3 * w
        c = c * (.42, .24, .13) * (1 + .14 * w + .07 * f)[..., None]; r = .62 + .05 * f
        if n == 'studs':
            u, v = (x * 4) % 1 - .5, (y * 4) % 1 - .5; d = np.sqrt(u*u + v*v); s = np.clip(1 - d / .2, 0, 1); k = (d < .2)
            h = h * .5 + np.sqrt(s) * 6; c[k] = (.78, .56, .3); r[k] = .35; m[k] = .9
    elif n in ('cloth', 'linen'):
        f = 32 if n == 'cloth' else 24; wv = np.sin(x * f * 2*np.pi) * np.sin(y * f * 2*np.pi); fold = aniso(16, 3) if n == 'linen' else noise(8)
        h = .5 * wv + 1.1 * fold; c = c * (.9 + .035 * wv + .05 * fold + .02 * noise(1))[..., None]; r = one * .9
    elif n == 'wood':
        g = aniso(20, 1.1); k = np.sin((x * 6 + .15 * noise(14)) * 2*np.pi); pl = (np.abs((x * 4) % 1 - .5) > .47)
        h = .6 * g + .3 * k - 5 * pl; c = c * (.45, .3, .17) * (1 + .13 * g + .05 * k - .5 * pl)[..., None]; r = .75 + .05 * g
    elif n == 'fur':
        g = aniso(5, .8) + .7 * aniso(9, 1.4); h = 1.2 * g; c = c * (.62 + .16 * g)[..., None]; r = one * .95
    elif n == 'mail':
        h = np.zeros((H, H))
        for ox, oy in ((0, 0), (.5, .5)):
            u, v = (x * 12 + ox) % 1 - .5, (y * 12 + oy) % 1 - .5; d = np.sqrt(u*u + v*v); h = np.maximum(h, np.exp(-((d - .36) / .1) ** 2))
        c = c * (.62, .62, .64) * (.25 + .75 * h)[..., None]; r = .42 + .3 * (1 - h); m = .3 + .65 * h; h = h * 5
    elif n == 'scale':
        h = np.zeros((H, H)); sh = np.zeros((H, H))
        for row in (0, 1):
            u = (x * 8 + .5 * row) % 1 - .5; v = (y * 4 + .5 * row) % 1; d = np.sqrt((u * 1.05) ** 2 + (np.clip(v - .5, 0, 1)) ** 2)
            inside = (d < .5); hh = np.where(inside, .3 + .7 * v, 0) + row * 0
            pick = hh > h; h = np.where(pick, hh, h); sh = np.where(pick, np.clip((.5 - d) / .1, 0, 1), sh)
        c = c * (.75, .55, .3) * (.35 + .65 * sh)[..., None]; r = .36 + .25 * (1 - sh); m = .5 + .45 * sh; h = h * 7
    elif n == 'plume':
        g = aniso(26, .7); h = 1.6 * g; c = c * (.72 + .16 * g)[..., None]; r = one * .85
    elif n == 'bands':
        v = (y * 4) % 1; e = np.clip(v / .1, 0, 1) * np.clip((1 - v) / .04, 0, 1); f = noise(1.5); w = noise(8)
        h = 5 * e * (.5 + .5 * v) + .1 * f; c = c * (.62, .6, .58) * (.3 + .7 * e + .05 * w)[..., None]; r = .4 + .06 * w + .3 * (1 - e); m = .9 * e + .1
    elif n == 'marble':
        t = noise(12) + .6 * noise(4); vein = np.exp(-(np.abs(t) / .08) ** 1.2); c = c * (.92, .9, .86) * (1 - .28 * vein + .02 * noise(2))[..., None]; r = .3 + .1 * vein; h = noise(2) * .1
    elif n == 'grille':
        u, v = (x * 8) % 1 - .5, (y * 8) % 1 - .5; d = np.sqrt(u*u + v*v); k = 1 / (1 + np.exp(-(d - .33) * 40)); h = 6 * k
        c = c * (.7, .5, .27) * (.04 + .96 * k)[..., None]; r = .9 - .5 * k; m = .9 * k
    elif n == 'plain':
        c = c * (.94 + .02 * noise(3))[..., None]; r = one * .65; h = noise(2) * .15
    return np.clip(c, 0, 1), h, np.clip(r, .05, 1), np.clip(m, 0, 1)
def make(out):
    C = np.zeros((4*N, 4*N, 3)); Nm = np.zeros_like(C); O = np.zeros_like(C)
    for i, n in enumerate(CELLS):
        c, h, r, m = cell(n); gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)); gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)); k = .28
        nn = np.stack([-gx * k, gy * k, np.ones_like(h)], -1); nn /= np.linalg.norm(nn, axis=-1)[..., None]
        ao = np.clip(1 + .12 * (h - gaussian_filter(h, 4, mode='wrap')), .5, 1); o = np.stack([ao, r, m], -1)
        ry, rx = (i // 4) * N, (i % 4) * N; T = lambda a: np.tile(a, (2, 2, 1))
        C[ry:ry+N, rx:rx+N] = T(c); Nm[ry:ry+N, rx:rx+N] = T(nn * .5 + .5); O[ry:ry+N, rx:rx+N] = T(o)
    s = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
    s(C ** (1 / 1.0)).save(out + '/gear_color.png'); s(Nm).save(out + '/gear_normal.png'); s(O).save(out + '/gear_orm.png')
if __name__ == '__main__': make(sys.argv[1])
