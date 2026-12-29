// Audio2Face faces: every line has one, they are what the game plays, and the lips do what the words need. node tests/a2f-test.mjs
import fs from 'node:fs'; import { readFaces, readPack, tongueOf, FPS, PUFF } from '../tools/a2f/bake.mjs'; import { castLips, partOf, closeFor } from '../tools/a2f/lips.mjs'; import { allLines, keyOf } from '../tools/lines.mjs';
let bad = 0, n = 0; const ok = (v, t, more = '') => { n++; console.log(v ? 'ok  ' : 'BAD ', t, more === '' ? '' : JSON.stringify(more)); if (!v) bad++; }, mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, corr = (a, b) => { const p = mean(a), q = mean(b); let s = 0, x = 0, y = 0; a.forEach((v, i) => { s += (v - p) * (b[i] - q); x += (v - p) ** 2; y += (b[i] - q) ** 2; }); return s / Math.sqrt(x * y); };
const packs = {}; for (const l of allLines()) (packs[l.pack] ??= []).push(l); const ours = await castLips(), theirs = JSON.parse(fs.readFileSync('faces/lips.json')), miss = [], still = [], off = [], bytes = [], jaws = [], gaps = [[], []], cross = [], naive = [], darts = [], tongues = [], quats = [], deep = []; let count = 0, frames = 0;
for (const [pack, list] of Object.entries(packs)) {
  const F = readFaces(`faces/${pack}.glb`), { head, rows } = readPack(`assets/voice/${pack}.bin`), S = F.shapes.length, G = F.tongue.length, wide = head.names.length + 3 + head.eyes; if (head.by !== 'Audio2Face-3D v3.0' || head.fps !== FPS || S !== 52 || G !== 16) bytes.push(pack); if (rows.length !== Object.values(head.lines).reduce((t, l) => t + l[3], 0) * wide) bytes.push(pack + ' length');
  const names = [...head.names], J = F.shapes.indexOf('jawOpen');
  for (const l of list) {
    const key = keyOf(l.who, l.text), f = F.lines[key], p = head.lines[key]; if (!f || !p || f.who !== l.who || f.text !== l.text) { miss.push([pack, l.text]); continue; } count++; const N = p[3]; frames += N; if (Math.abs(N / FPS - p[1]) > .05) off.push([pack, key, N, p[1]]);
    const jaw = [], turn = [], P = ours[l.who]; let top = 0, tongue = 0, dart = 0;
    for (let i = 0; i < N; i++) {
      const w = {}, g = {}; names.forEach((k, j) => { w[k] = rows[(p[2] + i) * wide + j] / 255; }); F.shapes.forEach((k, j) => { g[k] = f.face[i * S + j]; }); for (const k of names) if (k in g && k !== 'mouthClose' && Math.abs(g[k] * (k === 'cheekPuff' ? PUFF : 1) - w[k]) > .003) bytes.push([pack, key, i, k]);
      const T = tongueOf((a, k) => f.tongue[a * G + F.tongue.indexOf(k)], i); if (Math.abs(T[0] - w.tongueUp) > .003 || Math.abs(T[1] - w.tongueBack) > .003) bytes.push([pack, key, i, 'tongue']); tongue = Math.max(tongue, T[0]);
      jaw.push(g.jawOpen); turn.push(2 * Math.asin(f.jawTurn[i * 4]) * 57.3); top = Math.max(top, w.jawOpen); const a = partOf(theirs[f.actor], g), b = partOf(P, w); gaps[0].push(a); gaps[1].push(b); cross.push(partOf(P, w)); if (cross.at(-1) < -3) deep.push([pack, l.who, +(i / FPS).toFixed(1), +a.toFixed(1), +cross.at(-1).toFixed(1), l.text.slice(0, 30)]); naive.push(partOf(P, { ...w, mouthClose: g.mouthClose })); dart = Math.max(dart, Math.abs(rows[(p[2] + i) * wide + wide - 1] - 128) / 5, Math.abs(rows[(p[2] + i) * wide + wide - 2] - 128) / 5);
      for (const t of ['jawTurn', 'eyeLTurn', 'eyeRTurn']) { const q = f[t].slice(i * 4, i * 4 + 4); if (Math.abs(Math.hypot(...q) - 1) > .001) quats.push([pack, key, i, t]); }
    }
    if (top < .1) still.push([pack, l.text, +top.toFixed(2)]); if (top > .2) jaws.push(corr(jaw, turn)); darts.push(dart); tongues.push(tongue);
  }
}
const low = (a, v) => a.filter((x) => x < v).length / a.length;
ok(!miss.length && count === allLines().length, `all ${count} spoken lines have a face made from their own words`, miss.slice(0, 4)); ok(!off.length, 'each face is as long as its sound', off.slice(0, 4)); ok(!bytes.length, `the game's packs hold those same faces, frame by frame (${frames})`, bytes.slice(0, 4));
ok(!still.length, 'every line opens the mouth', still.slice(0, 8)); ok(mean(jaws) > .8, 'the jaw bone and the jaw shape, solved separately, move together', +mean(jaws).toFixed(3)); ok(!quats.length, 'jaw and eye turns are proper turns', quats.slice(0, 3));
ok(corr(...gaps) > .97, 'our lips part as far as theirs do', +corr(...gaps).toFixed(4)); ok(low(cross, -3) < .002, 'lips press but do not pass through each other', [+low(cross, -3).toFixed(4), +Math.min(...cross).toFixed(1), deep.slice(0, 6)]); ok(low(naive, -3) > .03, 'control: with their mouthClose copied across they would', +low(naive, -3).toFixed(3));
ok(Math.max(...darts) < 25 && mean(darts) > .5, 'eyes dart by a few degrees', [+mean(darts).toFixed(1), Math.max(...darts)]); ok(tongues.filter((t) => t > .08).length > count * .8, 'the tongue lifts in most lines', tongues.filter((t) => t > .08).length);
ok(closeFor({ jawOpen: 30, mouthClose: -30 }, { jawOpen: 30, mouthClose: 0 }, { jawOpen: .5 }) === 0 && Math.abs(closeFor({ jawOpen: 30, mouthClose: -30 }, { jawOpen: 30, mouthPressLeft: -15 }, { jawOpen: .5, mouthPressLeft: 1 }) - .5) < 1e-9, 'closeFor: nothing to close, and half to close');
for (const f of ['NOTICE', 'licenses/NVIDIA-Open-Model-License.txt', 'licenses/Audio2Face-3D-SDK-MIT.txt']) ok(fs.existsSync(f), f); ok(fs.readFileSync('NOTICE', 'utf8').includes('Licensed by NVIDIA Corporation under the NVIDIA Open Model License'), 'the notice NVIDIA asks for');
console.log(n, 'checks', bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
