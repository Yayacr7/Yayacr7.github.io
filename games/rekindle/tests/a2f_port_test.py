"""The numpy port of the SDK's maths, on made-up data with known answers. python tests/a2f_port_test.py [MODEL]
With the model folder it also checks that the solver finds back shapes it is shown."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../tools/a2f"))
import post  # noqa: E402

bad = 0


def ok(v, text, more=""):
    global bad
    bad += not v
    print("ok  " if v else "BAD ", text, more)


# Windows: the first ends where the sound begins, and frame 0 of the answer belongs to sample 0.
s = np.arange(1, 16001, dtype=np.float32)
ok(not post.window(s, 0).any(), "the first window is silence"); ok(post.window(s, 1)[8000] == 1 and post.window(s, 2)[0] == 1, "then the sound slides in by half a second")
first = post.FIRST + 16000 * 15 / 60 + post.SKIP * 16000 / 60
ok(first == 0, "after the skipped frames the clock reads zero", first)
for m in (1, 266, 267, 16000, 16001, 70000):
    w, f = post.windows(m)
    ok(w * 30 >= post.SKIP + f > (w - 1) * 30 and (f - 1) * 16000 / 60 < m <= f * 16000 / 60 + 1e-6, f"{m} samples: {w} windows, {f} frames")
# Smoothing: one amount of time takes a step half way, twice over.
x = np.zeros((61, 1)); x[1:] = 1
y = post.smooth(x, 1 / 60)
ok(abs(y[1, 0] - .25) < 1e-12 and y[-1, 0] > .999 and (post.smooth(np.ones((5, 2)), .1) == 1).all(), "smoothing", y[1, 0])
# Solver: box limits hold, and the answer beats every nearby point inside the box.
r = np.random.default_rng(1)
worst = 0
for _ in range(200):
    B = r.normal(size=(9, 6)); A = B.T @ B + .1 * np.eye(6); b = A @ r.uniform(-.6, 1.6, 6); hi = np.ones(6); hi[r.integers(6)] = 1e-10
    x = post.solve(A, b, hi); cost = np.sum((A @ x - b) ** 2)
    ok_box = (x >= -1e-9).all() and (x <= hi + 1e-9).all()
    near = np.clip(x + r.normal(size=(300, 6)) * .05, 0, hi)
    worst = max(worst, cost - (((near @ A.T) - b) ** 2).sum(1).min(), 0 if ok_box else 9)
ok(worst < 1e-8, "bounded solve is the best point in the box", worst)
# Rigid fit: a known turn and shift come back.
from scipy.spatial.transform import Rotation  # noqa: E402
P = r.normal(size=(5, 3)); R = Rotation.from_euler("xyz", [12, -5, 3], degrees=True).as_matrix(); G, t = post.rigid(P, P @ R.T + [1, 2, 3])
ok(np.allclose(G, R) and np.allclose(t, (P @ R.T + [1, 2, 3]).mean(0) - P.mean(0)), "jaw: known turn and shift")
if len(sys.argv) > 1:
    for who in ("Claire", "James", "Mark"):
        f = post.Face(sys.argv[1], who); S = f.skin; i = S.names.index("jawOpen"); k = list(S.on).index(i)
        for v in (.3, .8):
            w = S(np.repeat((S.neutral + v * S.D[k])[None], 40, 0))[-1]
            ok(abs(w[i] - v) < .12 and np.delete(w, i).max() < .15, f"{who}: a jaw open by {v} is read as", (round(w[i], 3), round(np.delete(w, i).max(), 3)))
print("FAIL" if bad else "PASS"); sys.exit(bool(bad))
