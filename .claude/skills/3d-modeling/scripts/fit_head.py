#!/usr/bin/env python3
"""Fits a head made of "average + shapes" to points marked on one picture: shape, expression, head turn and camera together.

fit_head.py HEAD.npz MARKS.json OUT.npz
HEAD.npz   mean (n,3) in metres, x forward, y to the head's left, z up; shapes (k,n,3), one standard deviation each;
           faces_expr (e,n,3) optional, each used from 0 to 1; pairs (p,2) optional: matching left and right points.
MARKS.json {"size": [width, height], "marks": [[vertex, x, y, trust], ...], "distance": 3.0}
OUT.npz    points (n,3) with the shape applied, shape and expression numbers, camera (turn, move, focal length in pixels).
Prints the average and worst miss in pixels. Look at an overlay before you believe them.
"""
import json
import sys

import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

FACING = np.array([[0, 1.0, 0], [0, 0, -1], [-1, 0, 0]])  # camera: right, down, forward


def solve(mean, shapes, expr, marks, size, distance=3.0, pairs=None):
    marks = np.asarray(marks, float)
    v, goal, trust = marks[:, 0].astype(int), marks[:, 1:3], marks[:, 3:4]
    k, e, mid = len(shapes), len(expr), np.asarray(size) / 2
    allof = np.concatenate((shapes, expr)) if e else shapes

    def points(x, i=slice(None)):
        return mean[i] + np.tensordot(x[7:], allof[:, i], 1)

    def view(x, p):
        q = p @ (Rotation.from_rotvec(x[:3]).as_matrix() @ FACING).T + x[3:6]
        return mid + np.exp(x[6]) * q[:, :2] / q[:, 2:3]

    def miss(x, hold):
        out = [((view(x, points(x, v)) - goal) * trust).ravel(), x[7:7 + k] * hold, (x[5:6] - distance) * 2]
        if e:
            w = x[7 + k:]
            out += [w * hold * 1.5, np.minimum(w, 0) * 20, np.maximum(w - 1, 0) * 20]
        if pairs is not None:
            a, b = points(x, pairs[:, 0]), points(x, pairs[:, 1])
            out.append(np.concatenate(((a - b)[:, [0, 2]].ravel(), (a + b)[:, 1])) * 300)
        return np.concatenate(out)
    px, m = np.ptp(goal[:, 1]), np.ptp(mean[v][:, 2])
    focal, best = np.log(px / m * distance), None
    for turn in (-.8, -.3, .3, .8):  # try each way he may be looking
        at = (goal.mean(0) - mid) / np.exp(focal) * distance
        x = np.concatenate(([0, turn, 0, *at, distance, focal], np.zeros(k + e)))
        cam = least_squares(lambda c: miss(np.concatenate((c, x[7:])), 4), x[:7])
        if best is None or cam.cost < best[0]:
            best = cam.cost, np.concatenate((cam.x, x[7:]))
    x = best[1]
    for hold in (4, 2.5, 1.5, 1.2):
        x = least_squares(miss, x, args=(hold,), max_nfev=40).x
    d = np.linalg.norm(view(x, points(x, v)) - goal, axis=1)
    return x, points(x), d


def main():
    h, m = np.load(sys.argv[1]), json.load(open(sys.argv[2]))
    expr = h["faces_expr"] if "faces_expr" in h else np.zeros((0, *h["mean"].shape))
    x, p, d = solve(h["mean"], h["shapes"], expr, m["marks"], m["size"], m.get("distance", 3.0), h["pairs"] if "pairs" in h else None)
    k = len(h["shapes"])
    np.savez(sys.argv[3], points=p, shape=x[7:7 + k], expression=x[7 + k:], turn=x[:3], move=x[3:6], focal=np.exp(x[6]))
    print(f"miss: average {d.mean():.2f} px, worst {d.max():.2f} px at mark {d.argmax()}; largest shape number {np.abs(x[7:7 + k]).max():.1f}")


if __name__ == "__main__":
    main()
