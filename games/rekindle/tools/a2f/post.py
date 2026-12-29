"""What the Audio2Face-3D SDK does with the network's answer, rewritten in numpy so it runs without CUDA.

A port of NVIDIA's MIT-licensed C++/CUDA code (Audio2Face-3D-SDK 1ca0f02, audio2face-sdk/source/audio2face-core:
animator.cu, teeth animator, eyes animator, blendshape_solver_base.cpp, blendshape_solver.cpp, bvls.cpp).
Copyright (c) NVIDIA CORPORATION & AFFILIATES, MIT; see licenses/Audio2Face-3D-SDK-MIT.txt.
It follows the same formulas; it is not the SDK, and has not been compared with the SDK's own output (that needs an NVIDIA GPU).
"""
import json

import numpy as np
from scipy.spatial.transform import Rotation

RATE, WINDOW, FPS = 16000, 16000, 60
STRIDE, KEEP = WINDOW * 30 // 60, slice(15, 45)          # each second-long window gives its middle 30 frames
FIRST = -WINDOW                                          # the first window ends where the sound begins
SKIP = 45                                                # frames before the sound: (WINDOW - 16000*15/60) / STRIDE * 30


def windows(samples):
    """How many windows it takes until a frame lands on the last sample."""
    frames = int(np.ceil(samples * FPS / RATE))
    return int(np.ceil((SKIP + frames) / 30)), frames


def window(sound, i):
    a = FIRST + i * STRIDE
    out = np.zeros(WINDOW, np.float32)
    lo, hi = max(a, 0), min(a + WINDOW, len(sound))
    if hi > lo:
        out[lo - a:hi - a] = sound[lo:hi]
    return out


def smooth(x, amount, dt=1 / FPS):
    """Two exponential filters in a row, both starting on the first frame."""
    if amount <= 0:
        return x
    k, y = 1 - .5 ** (dt / amount), x.copy()
    for _ in range(2):
        for i in range(1, len(y)):
            y[i] = y[i - 1] + (y[i] - y[i - 1]) * k
    return y


def solve(A, b, hi):
    """|Ax - b| smallest with 0 <= x <= hi: the bounded-variable least squares of the SDK's bvls.cpp.

    Written out rather than left to scipy's lsq_linear, which can stop early when a limit is almost zero (as the cancelled
    half of a left-right pair is): it did so in 1 of 200 made-up cases in tests/a2f_port_test.py.
    """
    x = np.linalg.solve(A, b)
    if (x >= 0).all() and (x <= hi).all():
        return x
    H, h = A.T @ A, A.T @ b
    side = np.zeros(len(b), int)                         # -1 held at 0, 1 held at hi, 0 free
    while True:                                          # a first point inside the box
        out = np.where(side == 0, np.where(x < 0, -1, np.where(x > hi, 1, 0)), 0)
        if not out.any():
            break
        side += out
        x = settle(H, h, np.where(side < 0, 0, np.where(side > 0, hi, x)), side == 0)
    for _ in range(20 * len(b)):
        g = H @ x - h
        pull = np.where(side < 0, -g, np.where(side > 0, g, 0))  # how much a held one wants to leave its limit
        i = int(np.argmax(pull))
        if pull[i] <= 1e-9 * (1 + np.abs(h).max()):
            return x
        side[i] = 0
        while True:                                      # walk toward the free answer, holding whatever hits a limit
            to = settle(H, h, x, side == 0)
            d = to - x
            with np.errstate(divide="ignore", invalid="ignore"):
                room = np.where((side == 0) & (to < 0), -x / d, np.where((side == 0) & (to > hi), (hi - x) / d, np.inf))
            j = int(np.argmin(room))
            if room[j] >= 1:
                x = to
                break
            x = x + max(room[j], 0) * d
            side[j] = -1 if to[j] < 0 else 1
            x[j] = 0 if to[j] < 0 else hi[j]
    return x


def settle(H, h, x, free):
    """The best values for the free ones while the others stay where they are."""
    x = x.copy()
    if free.any():
        x[free] = np.linalg.solve(H[np.ix_(free, free)], h[free] - H[np.ix_(free, ~free)] @ x[~free])
    return x


class Solver:
    """A mesh in, blendshape weights out."""

    def __init__(self, npz, config, pick=None):
        z, c = np.load(npz), json.load(open(config))["blendshape_params"]
        self.names = [n.decode() if isinstance(n, bytes) else str(n) for n in z["poseNames"]][1:]
        neutral = z["neutral"]
        D = np.stack([z[n] for n in self.names]).astype(np.float64)
        size = np.linalg.norm(neutral.max(0) - neutral.min(0))
        self.pick = z["frontalMask"].astype(int) if "frontalMask" in z.files else np.arange(len(neutral))
        self.neutral = neutral[self.pick].reshape(-1).astype(np.float64)
        self.on = np.flatnonzero(c["bsSolveActivePoses"])
        self.D = D[:, self.pick].reshape(len(D), -1)[self.on]
        self.mul, self.add = np.array(c["bsWeightMultipliers"], float), np.array(c["bsWeightOffsets"], float)
        self.scale = (size / c["templateBBSize"]) ** 2
        self.temporal = c["strengthTemporalSmoothing"]
        n, s = len(self.on), self.scale
        S = np.zeros((n, n))
        for a, b in self.pairs(c["bsSolveSymmetryPoses"]):
            r = np.zeros(n); r[a], r[b] = 1, -1
            S += np.outer(r, r)
        self.cancel = self.pairs(c["bsSolveCancelPoses"])
        self.A = (self.D @ self.D.T + c["strengthL1regularization"] ** 2 * .25 * s * np.ones((n, n))
                  + (c["strengthL2regularization"] * 10 * s + self.temporal * 100 * s) * np.eye(n)
                  + c["strengthSymmetry"] * 10 * s * S)

    def pairs(self, ids):
        got = {}
        for i, p in enumerate(self.on):
            got.setdefault(ids[p], []).append(i)
        return [v for v in got.values() if len(v) == 2]

    def __call__(self, mesh):
        """mesh: [frames, picked points * 3]"""
        B, last, out = (mesh - self.neutral) @ self.D.T, np.zeros(len(self.on)), np.zeros((len(mesh), len(self.names)))
        for f, b in enumerate(B):
            b, hi = b + self.temporal * self.scale * last, np.ones(len(self.on))
            x = solve(self.A, b, hi)
            if self.cancel:
                for i, j in self.cancel:
                    hi[j if x[i] >= x[j] else i] = 1e-10
                x = solve(self.A, b, hi)
            last = x
            out[f, self.on] = x
        return out * self.mul + self.add


def rigid(P, Q):
    """The turn that best carries points P onto Q, and how far their middle moves."""
    p, q = P.mean(0), Q.mean(0)
    U, _, V = np.linalg.svd((P - p).T @ (Q - q))
    R = V.T @ np.diag([1, 1, np.sign(np.linalg.det(V.T @ U.T))]) @ U.T
    return R, q - p


class Face:
    """One of NVIDIA's three trained faces (Claire, James, Mark): geometry in, everything the game needs out."""

    def __init__(self, folder, who):
        self.c = json.load(open(f"{folder}/model_config_{who}.json"))["config"]
        m = np.load(f"{folder}/model_data_{who}.npz")
        self.skin, self.tongue = (Solver(f"{folder}/bs_{k}_{who}.npz", f"{folder}/bs_{k}_config_{who}.json") for k in ("skin", "tongue"))
        n, p, c = m["neutral_skin"].reshape(-1, 3), self.skin.pick, self.c
        y = (n[:, 1] - n[:, 1].min()) / np.ptp(n[:, 1])
        self.low = np.repeat(1 / (1 + np.exp(-(c["face_mask_level"] - y[p]) / c["face_mask_softness"])), 3)
        self.n, self.t, self.jaw = n[p].reshape(-1), m["neutral_tongue"].reshape(-1), m["neutral_jaw"].reshape(-1, 3).astype(float)
        self.fixed = (m["lip_open_pose_delta"].reshape(-1, 3)[p].reshape(-1) * c["lip_open_offset"]
                      - m["eye_close_pose_delta"].reshape(-1, 3)[p].reshape(-1) * c["eyelid_open_offset"])
        self.dart = m["saccade_rot_matrix"]

    def __call__(self, skin, tongue, jaw, eyes):
        c = self.c
        d = skin * c["skin_strength"] + self.fixed
        lower, upper = smooth(d, c["lower_face_smoothing"]), smooth(d, c["upper_face_smoothing"])
        skin = self.n + upper * c["upper_face_strength"] * (1 - self.low) + lower * c["lower_face_strength"] * self.low
        off = np.tile([0, c["tongue_height_offset"], c["tongue_depth_offset"]], len(self.t) // 3)
        shift = np.array([0, c["lower_teeth_height_offset"], c["lower_teeth_depth_offset"]])
        J = jaw.reshape(len(jaw), -1, 3) * c["lower_teeth_strength"] + shift + self.jaw
        turn, move = zip(*(rigid(self.jaw, j) for j in J))
        at = (np.arange(len(eyes)) * 30 // FPS + int(c["eye_saccade_seed"])) % len(self.dart)
        base = [c["right_eye_rot_x_offset"], c["right_eye_rot_y_offset"], c["left_eye_rot_x_offset"], c["left_eye_rot_y_offset"]]
        eyes = eyes * c["eyeballs_strength"] + np.tile(self.dart[at], 2) * c["saccade_strength"] + base
        return dict(face=self.skin(skin), tongue=self.tongue(self.t + tongue * c["tongue_strength"] + off),
                    jawTurn=Rotation.from_matrix(np.stack(turn)).as_quat(), jawMove=np.stack(move) / 100, eyes=eyes)
