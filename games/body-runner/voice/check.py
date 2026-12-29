"""Does the CPU port behave? Controls that could fail: silence must keep the mouth still, speech must move it, "ma ma ma ma" must
open the lips once per syllable, and all three of NVIDIA's faces must agree on when the mouth opens.
usage: python -B voice/check.py MODELDIR TTSDIR"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); md, td = sys.argv[1:3]; sys.argv = ['x', os.devnull, td, '/tmp']
import numpy as np
from scipy.signal import resample_poly, find_peaks
from a2f import A2F
import tts

bad = 0
def ok(name, v, note=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', name, '-', note, flush=True)
def say(p, speed=.8):
    w = resample_poly(tts.synth(p, 'bit', speed), 2, 3); return (w * .7 / np.abs(w).max()).astype(np.float32)

m = A2F(md, 'Claire', 4); r = m.run(np.zeros(24000, np.float32)); g0 = np.array(m.gap)
ok('silence keeps the lips still', np.ptp(g0[10:]) < .35 and r['skin'][10:, 17].max() < .12, f'lip gap moves {np.ptp(g0[10:]):.2f} cm, jawOpen max {r["skin"][10:, 17].max():.2f}')
a = say('mˈɑː mˈɑː mˈɑː mˈɑː'); G = {}
for who in ('Claire', 'James', 'Mark'):
    m = A2F(md, who, 4); r = m.run(a); g = np.array(m.gap); G[who] = g - g.mean()
    first = int(np.argmax(g < g.min() + .15 * np.ptp(g)))   # the first m; before it the face takes a breath
    pk = len(find_peaks(np.convolve(g[first:], np.ones(5) / 5, 'same'), prominence=.25 * np.ptp(g))[0])
    ok(f'{who}: "ma ma ma ma" opens the mouth 4 times', pk == 4, f'{pk} openings, lip gap range {np.ptp(g):.2f} cm, {1 - m.err:.0%} of the mesh movement kept by the ARKit weights')
    j = r['skin'][:, 17]; c = np.corrcoef(g, j)[0, 1]; ok(f'{who}: solved jawOpen follows the lips of the mesh', c > .8, f'correlation {c:.2f}')
c = [np.corrcoef(G['Claire'], x)[0, 1] for x in (G['James'], G['Mark'], np.roll(G['James'], 7))]   # half a syllable late
ok('the three faces agree on timing', min(c[:2]) > .7 and c[2] < .5, 'correlation %.2f and %.2f; shifted control %.2f' % tuple(c)); sys.exit(bad)
