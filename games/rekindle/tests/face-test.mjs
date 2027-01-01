// The heads people look at longest, measured: are the lips shut at rest, do they open far enough to speak, are there teeth to see, is he built like a person?
// node tests/face-test.mjs [ASSETS=assets]     needs no browser. What a number cannot say (does it look alive?) is judged on the sheets in refs/review/faces.
import { gunzipSync } from 'node:zlib'; import fs from 'node:fs'; import { MeshoptDecoder as D } from 'meshoptimizer';
await D.ready; const from = process.argv[2] ?? 'assets'; let bad = 0; const ok = (v, t, more = '') => { console.log(v ? 'ok  ' : 'BAD ', t, more); if (!v) bad++; };
function face(who) {
  const b = gunzipSync(fs.readFileSync(`${from}/${who}.bin`)), n = b.readUInt32LE(0), head = JSON.parse(b.subarray(4, 4 + n)), m = head.meshes.face, K = head.keys.face;
  const s = ([at, len, size]) => { const o = new Uint8Array(m.n * size); D.decodeVertexBuffer(o, m.n, size, b.subarray(4 + n + at, 4 + n + at + len)); return o; }, p = new Uint16Array(s(m.pos).buffer), kind = Array.from({ length: m.n }, (_, i) => p[i * 4 + 3]);
  const at = (i, j) => p[i * 4 + j] / 65535 * m.span + m.lo[j], moved = {}, move = (k) => moved[k] ??= new Int16Array(s(m.morph[K.indexOf(k)]).buffer), d = (k, i, j) => move(k)[i * 4 + j] * m.morphScale / 2047;
  return { who, head, m, K, at, d, n: m.n, kind };
}
/** Points on the edge of each lip near the middle: the lowest that ride with the upper lip, the highest that ride with the lower one. */
function lips(f, wide = .0025) {
  const both = (k, i) => f.d(k + 'Left', i, 1) + f.d(k + 'Right', i, 1), mid = []; for (let i = 0; i < f.n; i++) if (Math.abs(f.at(i, 2)) < wide && f.at(i, 0) > f.front - .022) mid.push(i);
  const pick = (v, down) => { const top = Math.max(...mid.map(v)); return mid.filter((i) => v(i) > top / 2).sort((a, b) => (f.at(a, 1) - f.at(b, 1)) * (down ? -1 : 1)).slice(0, 4); }; return [pick((i) => both('mouthUpperUp', i)), pick((i) => -both('mouthLowerDown', i), true)];
}
const mean = (l, v) => l.reduce((t, i) => t + v(i), 0) / l.length;
for (const who of ['MICAH', 'MICAHC', 'NADIA', 'CRANE', 'POSY', 'HAMID', 'THEO']) {
  const f = face(who), J = f.head.rig.joints; f.front = 0; const eye = J.eyes[1]; for (let i = 0; i < f.n; i++) if (f.at(i, 1) < eye - .05 && f.at(i, 1) > eye - .085) f.front = Math.max(f.front, f.at(i, 0));
  const [up, low] = lips(f), gap = (w) => (mean(up, (i) => f.at(i, 1) + Object.entries(w).reduce((t, [k, v]) => t + v * f.d(k, i, 1), 0)) - mean(low, (i) => f.at(i, 1) + Object.entries(w).reduce((t, [k, v]) => t + v * f.d(k, i, 1), 0))) * 1000;
  const rest = gap({}), open = gap({ jawOpen: 1 });
  // The corners of the mouth are the points a kiss pulls in furthest: how far do they travel, and does a smile take the same points out?
  const y0 = mean(up, (i) => f.at(i, 1)), near = []; for (let i = 0; i < f.n; i++) if (Math.abs(f.at(i, 1) - y0) < .012 && f.at(i, 0) > f.front - .035 && Math.abs(f.at(i, 2)) > .012) near.push(i);
  const inward = (k, i) => -Math.sign(f.at(i, 2)) * f.d(k, i, 2), corner = near.sort((a, b) => inward('mouthPucker', b) - inward('mouthPucker', a)).slice(0, 40), kiss = mean(corner, (i) => inward('mouthPucker', i)) * 1000, smile = -mean(corner, (i) => inward('mouthSmileLeft', i) + inward('mouthSmileRight', i)) * 1000;
  ok(Math.abs(rest) < 2.5, `${who}: the lips meet at rest`, rest.toFixed(2) + ' mm'); ok(open - rest > 25, `${who}: the jaw opens wide enough for a big vowel`, (open - rest).toFixed(1) + ' mm');
  ok(kiss > 6 && kiss < 12 && smile > 3, `${who}: a kiss pulls the corners of the mouth in, a smile takes them out`, `${kiss.toFixed(1)} mm in, ${smile.toFixed(1)} mm out`);
  let l = 0, r = 0; for (let i = 0; i < f.n; i++) if (f.at(i, 1) > eye - .10 && f.at(i, 0) > .06) { l = Math.min(l, f.at(i, 2)); r = Math.max(r, f.at(i, 2)); } ok(Math.abs(l + r) < .003, `${who}: both halves of the face are the same width`, ((l + r) * 1000).toFixed(2) + ' mm apart');
  const tris = f.m.tris, hair = f.head.meshes.hair.tris; ok(tris <= 25600 && hair <= 30000, `${who}: face and hair inside their budgets`, `${tris} ${hair}`);
  const across = Math.abs(J.shoulderR[2] - J.shoulderL[2]) / f.head.rig.height; ok(across > .15 && across < .20, `${who}: shoulder joints as far apart as on a person`, (across * 100).toFixed(1) + '% of the height');
  ok(f.head.meshes.lash.tris > 3000, `${who}: brows and lashes are hairs, not paint`, f.head.meshes.lash.tris);
}
console.log(bad ? `FAIL ${bad}` : 'PASS'); process.exit(bad ? 1 : 0);
