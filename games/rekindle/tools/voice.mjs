// Turns spoken lines into what the game plays: one sound file per scene, and the face for every 1/25 s of it.
// node tools/voice.mjs FOLDER   (FOLDER holds <pack>_<key>.f32, 24 kHz mono; swap in an actor's recording of a line and run again)
// The small nods of the head come from callable-lipsync (Apache-2.0), and so does a first face; tools/a2f/bake.mjs then puts the Audio2Face-3D face in its place.
// It all runs here, once, so players download no model. Next steps: tools/a2f/README.md
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import * as ort from 'onnxruntime-web'; import { LipSync, Arkit } from 'callable-lipsync'; import { allLines, keyOf } from './lines.mjs';
const dir = process.argv[2], RATE = 24000, GAP = .32, model = await LipSync.load(ort, { model: 'tiny' }), arkit = await Arkit.load({ model: 'tiny' }), packs = {}; for (const l of allLines()) (packs[l.pack] ??= []).push(l);
const only = process.argv[3]?.split(','), names = arkit.names, neckAt = 106;
for (const [pack, lines] of Object.entries(packs)) {
  if (only && !only.includes(pack)) continue; const sound = [], face = [], list = {}; let at = 0;
  for (const l of lines) {
    const key = keyOf(l.who, l.text), b = fs.readFileSync(`${dir}/${pack}_${key}.f32`), w = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
    let e = 0, n = 0; for (const x of w) if (Math.abs(x) > .02) { e += x * x; n++; } const k = Math.min(.115 / Math.sqrt(e / Math.max(n, 1)), 4), a = new Float32Array(Math.ceil((w.length / RATE + GAP * 2) * 25) * RATE / 25); w.forEach((x, i) => { a[i + Math.round(GAP * RATE)] = Math.tanh(x * k * 1.15) / 1.15; });
    const low = new Float32Array(Math.floor(a.length * 2 / 3)); for (let i = 0; i < low.length; i++) { const p = i * 1.5, j = Math.floor(p), f = p - j; low[i] = f ? (a[j] + a[j + 1]) / 2 : (a[Math.max(0, j - 1)] + 2 * a[j] + a[Math.min(a.length - 1, j + 1)]) / 4; }
    model.reset?.(); const F = await model.process(low), N = Math.round(a.length / RATE * 25); const from = face.length / (names.length + 3);
    for (let i = 0; i < N; i++) { const f = F[Math.min(i, F.length - 1)], s = arkit.convert(f); for (let j = 0; j < names.length; j++) face.push(Math.max(0, Math.min(255, Math.round(s[j] * 255)))); for (let j = 0; j < 3; j++) face.push(Math.max(0, Math.min(255, Math.round(f[neckAt + j] * 200 + 128)))); }
    list[key] = [+at.toFixed(3), +(a.length / RATE).toFixed(3), from, N]; at += a.length / RATE; sound.push(a);
  }
  const all = Buffer.concat(sound.map((a) => Buffer.from(a.buffer))); fs.writeFileSync(`${dir}/${pack}.raw`, all); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', `${dir}/${pack}.raw`, '-c:a', 'libmp3lame', '-b:a', '56k', `assets/voice/${pack}.mp3`]); fs.unlinkSync(`${dir}/${pack}.raw`);
  const js = Buffer.from(JSON.stringify({ names, gap: GAP, lines: list })), n = Buffer.alloc(4); n.writeUInt32LE(js.length); const { gzipSync } = await import('node:zlib'); fs.writeFileSync(`assets/voice/${pack}.bin`, gzipSync(Buffer.concat([n, js, Buffer.from(Uint8Array.from(face))]), { level: 9 })); console.log(pack, lines.length, 'lines', at.toFixed(0) + ' s', fs.statSync(`assets/voice/${pack}.mp3`).size, fs.statSync(`assets/voice/${pack}.bin`).size);
}
process.exit(0);
