"""Spoken lines in, faces out: NVIDIA's Audio2Face-3D v3.0 network, run offline.

python tools/a2f/run.py MODEL VOICE LINES.json OUT [pack,pack]
  MODEL  nvidia/Audio2Face-3D-v3.0 from Hugging Face (network.onnx and the files beside it)
  VOICE  <pack>_<key>.f32, 24 kHz mono (the folder tools/voice.mjs reads)
  LINES  node tools/a2f/lines.mjs > LINES.json
  OUT    gets one <pack>.glb: an animation for each line, 30 frames a second

Uses the graphics card when onnxruntime-gpu finds one, otherwise the processor. See README.md.
"""
import json
import os
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glb  # noqa: E402
import post  # noqa: E402

GAP, OUT_FPS, BATCH = .32, 30, 6
ACTORS = ["Claire", "James", "Mark"]
FACES = dict(NADIA="Claire", POSY="Claire", MICAH="James", THEO="James", SOMEONE="James", CRANE="Mark", HAMID="Mark")
FEELINGS = "amazement anger cheekiness disgust fear grief joy outofbreath pain sadness".split()
# How much further than NVIDIA's default the lips and jaw move (their own setting, 1 by default). Raised so that speech reads at film distance.
BIG = 1.2
MOODS = dict(calm={}, warm=dict(joy=.45), hurt=dict(sadness=.5, grief=.2), hard=dict(anger=.5), shout=dict(anger=.7, fear=.2))


def load(path):
    """The same levelling and silence as tools/voice.mjs, so face and sound share one clock; then 16 kHz."""
    from scipy.signal import resample_poly
    w = np.fromfile(path, np.float32).astype(np.float64)
    loud = w[np.abs(w) > .02]
    k = min(.115 / max(np.sqrt((loud ** 2).sum() / max(len(loud), 1)), 1e-9), 4)
    a = np.zeros(int(np.ceil((len(w) / 24000 + GAP * 2) * 25)) * 960)
    at = round(GAP * 24000)
    a[at:at + len(w)] = np.tanh(w * k * 1.15) / 1.15
    return resample_poly(a, 2, 3).astype(np.float32)


def feeling(mood):
    v = np.zeros(10, np.float32)
    for k, x in MOODS[mood].items():
        v[FEELINGS.index(k)] = x
    return v


class Network:
    def __init__(self, folder):
        import onnxruntime as ort
        self.where = [p for p in ("CUDAExecutionProvider", "CPUExecutionProvider") if p in ort.get_available_providers()]
        self.s = ort.InferenceSession(f"{folder}/network.onnx", providers=self.where)
        # The SDK draws its noise once and uses it for every window (constantNoise). Its generator is CUDA's, so ours differs.
        self.noise = np.random.default_rng(0).standard_normal((1, 3, 60, 88831), dtype=np.float32)

    def __call__(self, jobs, picks):
        """jobs: (sound, actor, feelings); picks: points of the skin to keep, by actor. Gives (skin, tongue, jaw, eyes) for each."""
        plan = [post.windows(len(j[0])) for j in jobs]
        state, got, n = np.zeros((2, 2, len(jobs), 256), np.float32), [[] for _ in jobs], len(jobs)
        ident = np.eye(3, dtype=np.float32)[[ACTORS.index(j[1]) for j in jobs]]
        mood = np.stack([np.tile(j[2], (30, 1)) for j in jobs])
        for i in range(max(p[0] for p in plan)):
            feed = dict(window=np.stack([post.window(j[0], i) for j in jobs]), identity=ident, emotion=mood, input_latents=state,
                        noise=np.repeat(self.noise, n, 0))
            y, state = self.s.run(["prediction", "output_latents"], feed)
            for k in range(n):
                if i < plan[k][0]:
                    f = y[k, post.KEEP]
                    got[k].append(np.concatenate((f[:, :72006].reshape(30, -1, 3)[:, picks[jobs[k][1]]].reshape(30, -1), f[:, 72006:]), 1))
        out = []
        for g, (_, frames) in zip(got, plan):
            y = np.concatenate(g)[post.SKIP:post.SKIP + frames].astype(np.float64)
            e = y.shape[1]
            out.append((y[:, :e - 16825], y[:, e - 16825:e - 19], y[:, e - 19:e - 4], y[:, e - 4:]))
        return out


def main(model, voice, lines, out, only=None):
    os.makedirs(out, exist_ok=True)
    todo = [l for l in json.load(open(lines)) if not only or l["pack"] in only.split(",")]
    net, faces, done, t0 = Network(model), {a: post.Face(model, a) for a in ACTORS}, {}, time.time()
    print("running on", net.where[0], flush=True)
    for f in faces.values():
        f.c["lower_face_strength"] = BIG
    picks = {a: f.skin.pick for a, f in faces.items()}
    for l in todo:
        l["sound"] = load(f"{voice}/{l['pack']}_{l['key']}.f32")
    todo.sort(key=lambda l: len(l["sound"]))
    for i in range(0, len(todo), BATCH):
        some = todo[i:i + BATCH]
        for l, raw in zip(some, net([(l["sound"], FACES[l["who"]], feeling(l["mood"])) for l in some], picks)):
            f = faces[FACES[l["who"]]](*raw)
            done[l["pack"], l["key"]] = {k: v[::post.FPS // OUT_FPS] for k, v in f.items()}
        print(f"{min(i + BATCH, len(todo))}/{len(todo)} lines, {time.time() - t0:.0f} s", flush=True)
    for pack in sorted({l["pack"] for l in todo}):
        mine = [l for l in json.load(open(lines)) if l["pack"] == pack]
        size = glb.write(f"{out}/{pack}.glb", [(l["key"], dict(who=l["who"], text=l["text"], mood=l["mood"], actor=FACES[l["who"]]), done[pack, l["key"]]) for l in mine],
                         faces["James"].skin.names, faces["James"].tongue.names, OUT_FPS)
        print(pack, len(mine), "lines", size, "bytes")


if __name__ == "__main__":
    main(*sys.argv[1:])
