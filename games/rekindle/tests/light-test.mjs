// Nothing in a face lights up by itself, and no lamp shines through a head. Portraits with one light at a time, measured.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import sharp from 'sharp';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'light-')), out = path.join(dir, 'a.png'), oo = { mouthPucker: .9, mouthFunnel: .3, jawOpen: .12 }; let bad = 0;
const ok = (t, name, v) => { console.log(t ? 'ok  ' : 'BAD ', name, v); if (!t) bad++; };
const people = ['MICAH', 'NADIA'], close = { size: .09, up: -.055 }, jobs = people.flatMap((who) => [
  { who, ...close, face: { jawOpen: .5 }, lamp: [0, 0, 0], sky: 0 }, // no light at all
  { who, ...close, face: oo, lamp: [0, 0, 1], sky: 0 }, // only a lamp behind the head
  { who, ...close, lamp: [1, 0, 0], sky: 0 }]); // control: a lamp in front
execFileSync('node', ['tools/heads.mjs', out, JSON.stringify(jobs), '300', '3'], { stdio: 'inherit' });
const { data, info } = await sharp(out).removeAlpha().raw().toBuffer({ resolveWithObject: true }), w = info.width / 3, h = info.height / people.length;
const mean = (c, r) => { let t = 0, n = 0; for (let y = h * .2; y < h * .8; y += 2) for (let x = w * .25; x < w * .75; x += 2) { const i = ((Math.floor(r * h + y)) * info.width + Math.floor(c * w + x)) * 3; t += data[i] + data[i + 1] + data[i + 2]; n += 3; } return +(t / n).toFixed(1); };
people.forEach((who, r) => { ok(mean(0, r) < 2, `${who}: nothing glows in the dark, mouth open`, mean(0, r)); ok(mean(1, r) < 6, `${who}: a lamp behind the head does not reach the mouth`, mean(1, r)); ok(mean(2, r) > 40, `${who}: control, a lamp in front does`, mean(2, r)); });
fs.rmSync(dir, { recursive: true }); console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
