"""Speech in, face out: NVIDIA Audio2Face-3D v3.0 run offline on the CPU.

The network is NVIDIA's own file (nvidia/Audio2Face-3D-v3.0, network.onnx) run with ONNX Runtime.
NVIDIA's SDK itself needs an NVIDIA GPU (CUDA + TensorRT), so what the SDK does before and after the network is
ported here to numpy from its MIT source (audio2face-core: audio windows, animator.cpp/.cu, blendshape_solver*.cpp).
Known differences from the real SDK: the diffusion noise comes from numpy, not CUDA's generator, and the weights are
solved exactly with bounded least squares, like the SDK's CPU solver (not its GPU ADMM one). It has not been compared with the SDK's own output.

usage: python -I a2f.py MODELDIR LINES.json WAVDIR OUTDIR [--actor Claire] [--part i/n] [id ...]
writes OUTDIR/<line id>.json : 60 fps -> 30 fps curves, 52 ARKit + 16 tongue weights, jaw transform, eye angles"""
import sys, json, os, time, numpy as np, onnxruntime as ort, soundfile as sf
from scipy.optimize import lsq_linear; from scipy.signal import resample_poly
sys.dont_write_bytecode = True
SR, WIN, FPS =16000, 16000, 60; EMO = ['amazement', 'anger', 'cheekiness', 'disgust', 'fear', 'grief', 'joy', 'outofbreath', 'pain', 'sadness']; ACTORS = ['Claire', 'James', 'Mark']
class Solver:   # ARKit weights from a deformed mesh: regularised least squares with every weight between 0 and 1
    def __init__(s, npz, cfg):
        d = np.load(npz); c = json.load(open(cfg))['blendshape_params']; names = [n.decode() if isinstance(n, bytes) else str(n) for n in d['poseNames']][1:]; s.names = names; s.neutral = d['neutral'].astype(np.float64)
        D = np.stack([d[n] for n in names]).astype(np.float64); s.act = np.array(c['bsSolveActivePoses'], bool); mask = d['frontalMask'].astype(int) if 'frontalMask' in d else np.arange(len(s.neutral)); s.mask = mask
        sym = np.array(c['bsSolveSymmetryPoses'])[s.act]; s.D = D[s.act][:, mask].reshape(s.act.sum(), -1); n = len(s.D); S = []
        for k in range(sym.max() + 1):
            i = np.flatnonzero(sym == k)
            if len(i) == 2: r = np.zeros(n); r[i[0]], r[i[1]] = 1, -1; S.append(r)
        S = np.array(S).reshape(-1, n); bb = np.linalg.norm(s.neutral.max(0) - s.neutral.min(0)); s.sc = (bb / c['templateBBSize']) ** 2; s.T = c['strengthTemporalSmoothing']
        s.A = s.D @ s.D.T + c['strengthL1regularization'] ** 2 * .25 * s.sc + (c['strengthL2regularization'] * 10 + s.T * 100) * s.sc * np.eye(n) + c['strengthSymmetry'] * 10 * s.sc * S.T @ S
        s.R = np.linalg.cholesky(s.A).T; s.mul, s.off = np.array(c['bsWeightMultipliers']), np.array(c['bsWeightOffsets']); s.prev = np.zeros(n); s.err = []
    def __call__(s, verts):
        t = (verts - s.neutral)[s.mask].ravel(); b = s.D @ t + s.T * s.sc * s.prev; x = lsq_linear(s.R, np.linalg.solve(s.R.T, b), (0, 1), method='bvls').x; s.prev = x
        s.err.append((np.linalg.norm(t - x @ s.D), np.linalg.norm(t))); w = np.zeros(len(s.act)); w[s.act] = x; return w * s.mul + s.off
class Smooth:   # two chained exponential filters, as in the SDK's Interpolator
    def __init__(s, sec): s.sec, s.l = sec, None
    def __call__(s, x, dt=1 / FPS):
        if s.l is None: s.l = [x.copy(), x.copy()]; return x
        a = 1 - .5 ** (dt / s.sec) if s.sec > 0 else 1.
        for k in (0, 1): s.l[k] = s.l[k] + a * ((x if k == 0 else s.l[k - 1]) - s.l[k])
        return s.l[1]
def rigid(a, b):   # the turn and shift that take b onto a
    am, bm = a.mean(0), b.mean(0); U, _, Vt = np.linalg.svd((b - bm).T @ (a - am)); E = np.eye(3); E[2, 2] = np.linalg.det(Vt.T @ U.T); R = Vt.T @ E @ U.T; return R, am - bm @ R.T
class A2F:
    def __init__(s, md, actor='Claire', threads=2):
        o = ort.SessionOptions(); o.intra_op_num_threads = threads; s.net = ort.InferenceSession(md + '/network.onnx', o, providers=['CPUExecutionProvider']); d = np.load(f'{md}/model_data_{actor}.npz'); s.d = {k: d[k].astype(np.float32) for k in d.files}; s.c = json.load(open(f'{md}/model_config_{actor}.json'))['config']; s.md, s.actor = md, actor
        y = s.d['neutral_skin'][:, 1]; h = (y - y.min()) / (y.max() - y.min()); s.low = (1 / (1 + np.exp(-(s.c['face_mask_level'] - h) / s.c['face_mask_softness'])))[:, None].astype(np.float32)
    def run(s, a, emo={}, seed=0):
        md, C, d = s.md, s.c, s.d; f = np.float32; N = len(a); idv = np.eye(3, dtype=f)[[ACTORS.index(s.actor)]]; e = np.zeros((1, 30, 10), f)
        for k, v in emo.items(): e[..., EMO.index(k)] = v
        lat = np.zeros((2, 2, 1, 256), f); rng = np.random.default_rng(seed); skin, tong = Solver(f'{md}/bs_skin_{s.actor}.npz', f'{md}/bs_skin_config_{s.actor}.json'), Solver(f'{md}/bs_tongue_{s.actor}.npz', f'{md}/bs_tongue_config_{s.actor}.json')
        lo, up = Smooth(C['lower_face_smoothing']), Smooth(C['upper_face_smoothing']); out = dict(t=[], skin=[], tongue=[], jaw=[], eyes=[]); k = 0; s.gap = []
        while -WIN + 8000 * k + 4000 < N:
            st = -WIN + 8000 * k; w = np.zeros(WIN, f); i0, i1 = max(0, st), min(N, st + WIN)
            if i1 > i0: w[i0 - st:i1 - st] = a[i0:i1]
            p, lat = s.net.run(['prediction', 'output_latents'], dict(window=(w * C['input_strength'])[None], identity=idv, emotion=e, input_latents=lat, noise=rng.standard_normal((1, 3, 60, 88831), f))); k += 1
            for i in range(15, 45):
                tm = (st + 4000 + (i - 15) * SR / FPS) / SR
                if tm < 0 or tm * SR >= N: continue
                r = p[0, i]; sk, tg, jw, ey = r[:72006].reshape(-1, 3), r[72006:88812].reshape(-1, 3), r[88812:88827].reshape(5, 3), r[88827:]
                pose = sk * C['skin_strength'] - d['eye_close_pose_delta'] * C['eyelid_open_offset'] + d['lip_open_pose_delta'] * C['lip_open_offset']; v = d['neutral_skin'] + up(pose) * C['upper_face_strength'] * (1 - s.low) + lo(pose) * C['lower_face_strength'] * s.low
                sac = d['saccade_rot_matrix'][int(tm * 30 + C['eye_saccade_seed']) % 5000]; R, t = rigid(d['neutral_jaw'] + jw * C['lower_teeth_strength'], d['neutral_jaw'])
                s.gap.append(s.lips(v)); out['t'].append(tm); out['skin'].append(skin(v)); out['tongue'].append(tong(d['neutral_tongue'] + tg * C['tongue_strength'])); out['jaw'].append([*R.ravel(), *t]); out['eyes'].append(np.array([*(ey[:2] * C['eyeballs_strength'] + sac * C['saccade_strength']), *(ey[2:] * C['eyeballs_strength'] + sac * C['saccade_strength'])]))
        s.names, s.tnames = skin.names, tong.names; E = np.array(skin.err); s.err = float(np.sqrt((E[:, 0] ** 2).sum() / max((E[:, 1] ** 2).sum(), 1e-9))); return {k: np.array(v) for k, v in out.items()}
    def lips(s, v):   # height between the two lips at the middle of the mouth, on NVIDIA's own mesh: a check that does not use the ARKit solve
        if not hasattr(s, '_lip'):
            b, x = np.load(f'{s.md}/bs_skin_{s.actor}.npz'), s.d['neutral_skin'][:, 0]; f = lambda n, sg: (b[n + 'Left'] + b[n + 'Right'])[:, 1] * sg * (np.abs(x) < .9); u, l = f('mouthUpperUp', 1), f('mouthLowerDown', -1); s._lip = (u > .8 * u.max(), l > .8 * l.max())
        a, b = s._lip; return float(v[a, 1].mean() - v[b, 1].mean())
def load(p):
    a, r = sf.read(p, dtype='float32', always_2d=True); a = a.mean(1); g = np.gcd(r, SR); return resample_poly(a, SR // g, r // g).astype(np.float32)
if __name__ == '__main__':
    A = sys.argv[1:]; actor, part = 'Claire', (0, 1)
    if '--actor' in A: i = A.index('--actor'); actor = A[i + 1]; del A[i:i + 2]
    if '--part' in A: i = A.index('--part'); part = tuple(map(int, A[i + 1].split('/'))); del A[i:i + 2]
    md, lines, wd, od, only = A[0], json.load(open(A[1])), A[2], A[3], set(A[4:]); os.makedirs(od, exist_ok=True); L = [l for l in lines if not only or l['id'] in only][part[0]::part[1]]; m = A2F(md, actor); r3 = lambda x, n=3: np.round(x, n).tolist()
    for l in L:
        t0 = time.time(); a = load(f'{wd}/{l["id"]}.wav'); r = m.run(a, l.get('emo') or {}, seed=int(l['id'].split('_')[1], 36) % 2 ** 31); h = slice(None, None, 2)   # 60 fps in, 30 fps kept
        act = [i for i in range(52) if np.abs(r['skin'][:, i]).max() > .004]; json.dump(dict(id=l['id'], who=l['who'], text=l['text'], emo=l.get('emo') or {}, actor=actor, fps=30, frames=len(r['t'][h]), sec=round(len(a) / SR, 3), fit=round(1 - m.err, 3), arkit={m.names[i]: r3(r['skin'][h, i]) for i in act}, tongue={n: r3(r['tongue'][h, i]) for i, n in enumerate(m.tnames)}, jaw=r3(r['jaw'][h], 4), eyes=r3(r['eyes'][h], 2)), open(f'{od}/{l["id"]}.json', 'w'), separators=(',', ':'))
        print(f'{l["id"]:16}{len(a) / SR:5.2f}s speech, {time.time() - t0:5.1f}s work, mesh fit {1 - m.err:.2f}, jawOpen max {r["skin"][:, 17].max():.2f}', flush=True)
