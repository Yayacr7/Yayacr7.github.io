# Reads joint points measured from a video of a person acting out the fights (cap.npz, not in the repo)
# and keeps only small arrays of joint directions for the moments we use: moves.json. No picture is kept.
#   python capture.py cap.npz moves.json
import sys, json, numpy as np
from scipy.ndimage import gaussian_filter1d as gf
SEG = dict(  # name: first second, last second in the video
  storm0=(9.70, 10.12), storm1=(1.12, 1.96), storm2=(3.50, 4.02), storm3=(4.00, 4.98), storm4=(8.68, 9.80), roar=(10.45, 11.50),
  stone0=(11.70, 12.12), stone1=(12.15, 12.98), stone2=(13.12, 13.98), stone3=(15.12, 15.98), stone4=(16.16, 17.0),
  wind0=(17.10, 17.30), wind1=(17.28, 17.98), wind2=(19.92, 20.62), wind3=(17.98, 18.72), wind4=(18.70, 19.95))
w = np.load(sys.argv[1])['w']; X = np.stack([-w[..., 0], -w[..., 2], -w[..., 1]], -1)  # right, forward, up as the person feels it
for j in range(33):
    for k in range(3): v = X[:, j, k]; m = np.isnan(v); v[m] = np.interp(np.flatnonzero(m), np.flatnonzero(~m), v[~m])
X = gf(X, .75, axis=0); n = lambda v: np.linalg.norm(v, axis=-1); arm = np.median(n(X[:, 13] - X[:, 11]) + n(X[:, 15] - X[:, 13])); sh, hp = X[:, 12] - X[:, 11], X[:, 24] - X[:, 23]
yaw = np.degrees(np.unwrap(np.arctan2(sh[:, 1], sh[:, 0]))); up = (X[:, 11] + X[:, 12] - X[:, 23] - X[:, 24]) / 2; up /= n(up)[:, None]; leg = np.median(n(X[:, 26] - X[:, 24]) + n(X[:, 28] - X[:, 26])); out = {}
for k, (a, b) in SEG.items():
    i = np.arange(round(a * 24), round(b * 24) + 1); y = yaw[i] - 360 * np.round(yaw[i[0]] / 360); s = dict(yaw=y, tilt=np.degrees(np.arctan2(up[i][:, 0], up[i][:, 2])))
    for S, (q, e, h, ix, pk) in dict(L=(11, 13, 15, 19, 17), R=(12, 14, 16, 20, 18)).items(): s[S] = (X[i, h] - X[i, q]) / arm; s[S + 'e'] = (X[i, e] - X[i, q]) / arm; hd = (X[i, ix] + X[i, pk]) / 2 - X[i, h]; s[S + 'h'] = hd / n(hd)[:, None]
    if k == 'storm4': s['foot'] = (X[i, 28] - X[i, 24]) / leg; s['knee'] = (X[i, 26] - X[i, 24]) / leg
    out[k] = {q: np.round(v, 3).tolist() for q, v in s.items()}
json.dump(out, open(sys.argv[2], 'w'), separators=(',', ':')); print({k: len(v['yaw']) for k, v in out.items()})
