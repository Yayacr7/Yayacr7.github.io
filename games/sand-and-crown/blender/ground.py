# Stone and sand surfaces, written with numpy.
import numpy as np, sys
from PIL import Image
from scipy.ndimage import gaussian_filter
rng = np.random.default_rng(11); N = 1024
def nz(s): g = gaussian_filter(rng.standard_normal((N, N)), s, mode='wrap'); return g / g.std()
def nrm(h, k): gx = np.roll(h, -1, 1) - np.roll(h, 1, 1); gy = np.roll(h, -1, 0) - np.roll(h, 1, 0); n = np.stack([-gx*k, gy*k, np.ones_like(h)], -1); return n / np.linalg.norm(n, axis=-1)[..., None]
sv = lambda a, p, q=88: Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(p, quality=q)
def make(out):
    y, x = np.mgrid[0:N, 0:N] / N; h = nz(40) * .5 + nz(9) * .35 + nz(1.5) * .22; tone = np.zeros((N, N)); joint = np.zeros((N, N)); rows = 6
    for r in range(rows):       # travertine blocks
        m = (y * rows).astype(int) == r; k = 3 + (r % 2); off = [0, .13, .27, .05, .2, .1][r]; u = ((x + off) % 1) * k; b = u.astype(int); fu = np.abs(u - b - .5); fv = np.abs(y * rows - r - .5)
        e = np.maximum((fu - .5) * (N / k) + 5, (fv - .5) * (N / rows) + 5); e = np.clip(e / 5, 0, 1); joint = np.where(m, e, joint); tone = np.where(m, np.array([rng.normal(0, 1) for _ in range(k)])[b], tone)
    pits = np.clip(nz(2.2) + .5 * gaussian_filter(rng.standard_normal((N, N)), (1, 9), mode='wrap') * 5 - 1.5, 0, 1.2); stain = np.clip(gaussian_filter(rng.standard_normal((N, N)), (90, 7), mode='wrap'), None, None); stain = stain / stain.std()
    H = h * .8 - 2.2 * joint - 1.4 * pits; c = np.array((.80, .70, .56)) * (1 + .055 * tone + .05 * nz(30) + .035 * nz(3) - .33 * joint - .22 * pits - .06 * np.clip(stain, 0, 2))[..., None]; c = c * (1 + np.array((.02, 0, -.04)) * nz(60)[..., None])
    sv(c, out + '/stone_color.jpg'); sv(nrm(H, .55) * .5 + .5, out + '/stone_normal.jpg', 92)
    sand(out, x, y); brick(out, x, y)
def brick(out, x, y):       # old Roman brick: long thin courses, worn, patched with rough stone
    rows = 26; joint = np.zeros((N, N)); tone = np.zeros((N, N)); hue = np.zeros((N, N)); wob = nz(26) * .0012
    yy = (y + wob) % 1; r_ = (yy * rows).astype(int)
    for r in range(rows):
        k = int(rng.integers(8, 12)); u = ((x + rng.random()) % 1) * k; b = u.astype(int); fu = np.abs(u - b - .5); fv = np.abs(yy * rows - r - .5); e = np.clip(np.maximum((fu - .5) * (N / k) + 3.4, (fv - .5) * (N / rows) + 4.4) / 4, 0, 1); m = r_ == r; joint = np.where(m, e, joint); tone = np.where(m, rng.normal(0, 1, k)[b], tone); hue = np.where(m, rng.normal(0, 1, k)[b], hue)
    worn = np.clip(nz(46) * .9 + nz(9) * .45 - .55, 0, 1); pits = np.clip(nz(2.5) + .5 * nz(6) - 1.3, 0, 1.4); j = joint * (1 - .75 * worn)
    c = np.array((.735, .575, .425)) * (1 + .075 * tone + .05 * nz(24) + .04 * nz(2))[..., None] * (1 + np.array((.02, -.015, -.045)) * hue[..., None]); c = c * (1 - j[..., None]) + np.array((.60, .51, .41)) * j[..., None]; w = worn[..., None] * .72; c = c * (1 - w) + np.array((.76, .66, .53)) * (1 + .08 * nz(4) + .05 * nz(1))[..., None] * w; c = c * (1 - .30 * pits - .05 * np.clip(nz(60), 0, 2))[..., None]
    H = nz(9) * .5 + nz(1.6) * .25 + tone * .35 * (1 - worn) - 2.1 * j - 1.9 * pits - 1.4 * worn; sv(c, out + '/brick_color.jpg'); sv(nrm(H, .55) * .5 + .5, out + '/brick_normal.jpg', 92)
def sand(out, x, y):
    rip = np.sin((x * 9 + .10 * nz(70) + y * 3) * 2 * np.pi) * .5; foot = np.zeros((N, N))
    for _ in range(260):
        cx, cy, a, s = rng.random(), rng.random(), rng.random() * 6.28, rng.uniform(.008, .02); dx = (x - cx + .5) % 1 - .5; dy = (y - cy + .5) % 1 - .5; u = dx * np.cos(a) + dy * np.sin(a); v = -dx * np.sin(a) + dy * np.cos(a); d = (u / (s * 1.7)) ** 2 + (v / s) ** 2; foot += -np.exp(-d * 1.5) + .55 * np.exp(-(np.sqrt(d) - 1.35) ** 2 * 9)
    H = rip * .25 + nz(24) * .5 + nz(5) * .32 + nz(1) * .3 + foot * 1.5; c = np.array((.80, .62, .42)) * (1 + .06 * nz(50) + .04 * nz(8) + .055 * nz(.8) + .05 * foot)[..., None]
    sv(c, out + '/sand_color.jpg'); sv(nrm(H, .5) * .5 + .5, out + '/sand_normal.jpg', 92)
if __name__ == '__main__': make(sys.argv[1])
