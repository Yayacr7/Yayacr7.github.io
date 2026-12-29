"""Stand-in voices, made offline with Kokoro-82M (Apache-2.0) through ONNX Runtime. Replace any file in voice/audio with a real recording and rerun a2f.py.
usage: python -I voice/tts.py LINES.json MODELDIR OUTDIR [id ...]"""
import sys, json, os, subprocess, concurrent.futures as cf, numpy as np, onnxruntime as ort, soundfile as sf, espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper; EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
LINES, MD, OUT, ONLY = sys.argv[1], sys.argv[2], sys.argv[3], set(sys.argv[4:]); SR = 24000; os.makedirs(OUT, exist_ok=True)
#        voice mix                              pitch speed  colour (ffmpeg)
CAST = {'bit':   ({'af_heart': .55, 'af_sky': .45}, 1.27, 1.02, 'highpass=f=170,treble=g=2:f=5000'),
        'gran':  ({'bf_emma': .6, 'bf_lily': .4}, .84, .92, 'bass=g=4:f=160,treble=g=-2:f=6000'),
        'ferra': ({'af_bella': .6, 'bf_isabella': .4}, .87, 1.0, 'bass=g=3:f=180'),
        'dot':   ({'am_puck': .5, 'af_nova': .5}, 1.5, 1.05, 'highpass=f=260')}
vocab = json.load(open(MD + '/tokenizer.json'))['model']['vocab']; opt = ort.SessionOptions(); opt.intra_op_num_threads = 4; S = ort.InferenceSession(MD + '/onnx/model.onnx', opt, providers=['CPUExecutionProvider'])
V = {w: sum(np.fromfile(f'{MD}/voices/{v}.bin', np.float32).reshape(-1, 256) * k for v, k in m[0].items()) for w, m in CAST.items()}
def ipa(t, who): return phonemize(t.replace('’', "'").replace('“', '"').replace('”', '"'), 'en-gb' if who == 'gran' else 'en-us', 'espeak', preserve_punctuation=True, with_stress=True, strip=True).replace('ʲ', 'j').replace('r', 'ɹ').replace('x', 'k').replace('ɬ', 'l')
def synth(p, who, speed):
    ids = [vocab[c] for c in p if c in vocab]; w = S.run(None, dict(input_ids=np.array([[0, *ids, 0]], np.int64), style=V[who][min(len(ids), len(V[who]) - 1)][None], speed=np.array([speed], np.float32)))[0].ravel()
    e = np.abs(w) > .012; i = np.flatnonzero(e); return w[max(0, i[0] - 700):i[-1] + 1900]
def one(l):
    who = l['who']; pitch, base, col = CAST[who][1:]; p = l.get('ipa') or ipa(l.get('say', l['text']), who); sp = base
    if 'scream' in l:   # one long vowel from the same voice, stretched and wobbled: a tumbling yell
        p = 'wˈɑːː! ˈɑːːː!' if l['text'][0] == 'W' else 'ˈɑːː ˈɑːː ˈɑːː ˈɑːː!'; w = synth(p, who, .6); st = l['scream'] / (len(w) / SR)
        t = np.arange(len(w)) / SR * st; w = np.interp(np.arange(len(w)) + SR * .0016 * np.sin(2 * np.pi * 5.5 * t) / st, np.arange(len(w)), w).astype(np.float32)
    else:
        w = synth(p, who, sp); room = l['sec'] - .08
        if len(w) / SR > room: sp = min(base * 1.28, base * len(w) / SR / room * 1.03); w = synth(p, who, sp)
        elif len(w) / SR < room * .7: sp = base * max(.8, len(w) / SR / (room * .7)); w = synth(p, who, sp)   # there is time: do not rush it
        st = 1
    raw = f'{OUT}/{l["id"]}.raw.wav'; sf.write(raw, w, SR); o = f'{OUT}/{l["id"]}.wav'   # pitch and colour change, timing does not
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', f'rubberband=pitch={pitch}:tempo={1 / st:.4f},{col},loudnorm=I=-18:TP=-2,aresample={SR}', '-ac', '1', o], check=True); os.remove(raw)
    d = sf.info(o).duration; assert np.abs(sf.read(o)[0]).max() > .1, 'silent file ' + o; return l, d, sp, p
if __name__ == '__main__':
    L = [l for l in json.load(open(LINES)) if not ONLY or l['id'] in ONLY]; tot = 0
    for l in L:
        l, d, sp, p = one(l); tot += d
        if not l.get('vary') or d > l['sec']: print(f'{l["who"]:6}{d:5.2f}s of {l["sec"]:4} x{sp:.2f} {"LONG" if d > l["sec"] else "    "} {l["text"]}  [{p}]', flush=True)
    print(len(L), 'lines', round(tot, 1), 's')
