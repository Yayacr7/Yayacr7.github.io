// Puts Audio2Face faces into the packs the game plays. node tools/a2f/bake.mjs [FOLDER=faces] [pack,pack]
// tools/voice.mjs makes assets/voice/<pack>.mp3 and .bin first (sound, timing, nods of the head); this swaps the face in the .bin for the one in FOLDER/<pack>.glb.
import fs from 'node:fs'; import { gunzipSync, gzipSync } from 'node:zlib'; import { pathToFileURL } from 'node:url'; import { castLips, closeFor, ease } from './lips.mjs';
let cast; export const PUFF = .08; // Their solver uses cheekPuff to cancel the way their other shapes hollow the cheeks. Ours do not hollow them, so most of it would only look swollen. Chosen by eye.
export const FPS = 30, TONGUE = ['tongueUp', 'tongueBack'], NECK = 3, EYES = 2;
/** A face file: shape and tongue names, and for each line the raw tracks. */
export function readFaces(path) {
  const b = fs.readFileSync(path), n = b.readUInt32LE(12), d = JSON.parse(b.subarray(20, 20 + n)), at = 28 + n, KIND = { 5126: [Float32Array, 1], 5121: [Uint8Array, 255], 5122: [Int16Array, 32767] }, WIDE = { SCALAR: 1, VEC3: 3, VEC4: 4 };
  const get = (i) => { const a = d.accessors[i], v = d.bufferViews[a.bufferView], [T, k] = KIND[a.componentType], len = a.count * WIDE[a.type]; return Float32Array.from(new T(b.buffer.slice(b.byteOffset + at + v.byteOffset, b.byteOffset + at + v.byteOffset + len * T.BYTES_PER_ELEMENT)), (x) => x / k); };
  const lines = {}; for (const a of d.animations) { const o = lines[a.name] = { ...a.extras }; for (const c of a.channels) { const s = a.samplers[c.sampler], node = d.nodes[c.target.node].name; o[node + (c.target.path === 'translation' ? 'Move' : c.target.path === 'rotation' ? 'Turn' : '')] = get(s.output); o.times ??= get(s.input); } }
  return { doc: d, shapes: d.meshes[0].extras.targetNames, tongue: d.meshes[1].extras.targetNames, lines };
}
export function readPack(path) { const b = gunzipSync(fs.readFileSync(path)), n = b.readUInt32LE(0); return { head: JSON.parse(b.subarray(4, 4 + n)), rows: b.subarray(4 + n) }; }
/** NVIDIA's 16 tongue shapes as the two our mouths have: tip toward the roof, and drawn back. */
export const tongueOf = (w, i) => [w(i, 'tongueTipUp') + .8 * w(i, 'tongueUp') + .5 * w(i, 'tongueRollUp') - .25 * w(i, 'tongueDown') - .25 * w(i, 'tongueTipDown'), .7 * w(i, 'tongueIn')].map((v) => Math.max(0, Math.min(1, v)));
export async function bake(pack, dir = 'faces') {
  const ours = await (cast ??= castLips()), theirs = JSON.parse(fs.readFileSync(new URL('../../faces/lips.json', import.meta.url)));
  const file = `assets/voice/${pack}.bin`, { head, rows } = readPack(file), F = readFaces(`${dir}/${pack}.glb`), old = head.fps ?? 25, oldWide = head.names.length + NECK + (head.eyes ?? 0), oldNeck = head.names.length;
  const names = [...F.shapes.filter((n) => n !== 'tongueOut'), ...TONGUE], wide = names.length + NECK + EYES, out = [], lines = {}, byte = (v) => Math.max(0, Math.min(255, Math.round(v)));
  for (const [key, [at, dur, from]] of Object.entries(head.lines)) {
    const L = F.lines[key]; if (!L) throw Error(`${pack}: no face for line ${key}`); const N = L.times.length, S = F.shapes.length, G = F.tongue.length, count = Math.round(dur * old); if (Math.abs(N / FPS - dur) > .1) throw Error(`${pack} ${key}: ${N} frames for ${dur} s`);
    const rest = (a) => { const v = Array.from({ length: N }, (_, i) => (q(L.eyeLTurn, i, a) + q(L.eyeRTurn, i, a)) / 2).sort((x, y) => x - y); return v[N >> 1]; };
    const shape = names.slice(0, -2).map((n) => F.shapes.indexOf(n)), tongue = (i, n) => L.tongue[i * G + F.tongue.indexOf(n)], q = (T, i, a) => 2 * Math.asin(T[i * 4 + a]) * 180 / Math.PI; lines[key] = [at, dur, out.length / wide, N]; const mid = [rest(0), rest(1)];
    for (let i = 0; i < N; i++) {
      const w = Object.fromEntries(shape.map((j) => [F.shapes[j], L.face[i * S + j]])); w.cheekPuff *= PUFF; w.mouthClose = closeFor(ours[L.who], theirs[L.actor], w); ease(ours[L.who], w); for (const n of names.slice(0, -2)) out.push(byte(w[n] * 255)); for (const v of tongueOf(tongue, i)) out.push(byte(v * 255));
      const f = Math.min(count - 1.001, i / FPS * old), a = Math.floor(f), k = f - a; for (let j = 0; j < NECK; j++) { const r = (n) => rows[(from + n) * oldWide + oldNeck + j]; out.push(byte(r(a) + (r(a + 1) - r(a)) * k)); }
      for (const a of [1, 0]) out.push(byte(((q(L.eyeLTurn, i, a) + q(L.eyeRTurn, i, a)) / 2 - mid[a]) * 5 + 128)); // fifths of a degree from where they mostly rest: turn, tip. Where he looks is the scene's business.
    }
  }
  const js = Buffer.from(JSON.stringify({ names, gap: head.gap, fps: FPS, lead: 0, eyes: EYES, raw: true, by: 'Audio2Face-3D v3.0', lines })), n = Buffer.alloc(4); n.writeUInt32LE(js.length); fs.writeFileSync(file, gzipSync(Buffer.concat([n, js, Buffer.from(Uint8Array.from(out))]), { level: 9 })); return [Object.keys(lines).length, fs.statSync(file).size];
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const dir = process.argv[2] ?? 'faces'; for (const p of (process.argv[3]?.split(',') ?? fs.readdirSync(dir).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4)))) console.log(p, ...await bake(p, dir)); }
