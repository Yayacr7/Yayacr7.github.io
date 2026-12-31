// The same measure as lips.py for the game's own faces: how far each shape opens the lips, in millimetres, for each speaker.
import fs from 'node:fs'; import { ModelFile } from '../../src/load.js';
export const CAST = ['MICAH', 'NADIA', 'CRANE', 'POSY', 'HAMID', 'THEO'];
export async function lipsOf(who) {
  const f = await ModelFile.open(new Uint8Array(fs.readFileSync(`assets/${who}.bin`))), m = f.meshes.face, K = f.info.keys.face, n = m.n, p = f.read(m.pos, n, Uint16Array), uv = f.read(m.uv, n, Float32Array), D = K.map((_, q) => f.read(m.morph[q], n, Int16Array)), s = m.morphScale / 2047 * 1000;
  const at = (i, j) => (p[i * 4 + j] / 65535 * m.span + m.lo[j]) * 1000, y = (name, i) => D[K.indexOf(name)][i * 4 + 1] * s, both = (name, i) => y(name + 'Left', i) + y(name + 'Right', i), mid = []; for (let i = 0; i < n; i++) if (Math.abs(at(i, 2)) < 2.5 && uv[i * 2 + 1] > .27) mid.push(i); // the face itself, not teeth or gums
  const pick = (v, down) => { const top = Math.max(...mid.map(v)); return mid.filter((i) => v(i) > top / 2).sort((a, b) => (at(a, 1) - at(b, 1)) * (down ? -1 : 1)).slice(0, 4); }, a = pick((i) => both('mouthUpperUp', i)), b = pick((i) => -both('mouthLowerDown', i), true), mean = (l, name) => l.reduce((t, i) => t + y(name, i), 0) / l.length;
  return Object.fromEntries(K.map((k) => [k, mean(a, k) - mean(b, k)]));
}
/** The same for every speaker; SOMEONE (radio voices, people in the street) gets the average. */
export async function castLips() { const all = await Promise.all(CAST.map(lipsOf)), out = Object.fromEntries(CAST.map((c, i) => [c, all[i]])); out.SOMEONE = Object.fromEntries(Object.keys(all[0]).map((k) => [k, all.reduce((t, o) => t + o[k], 0) / all.length])); return out; }
/** How far the lips part (mm, from rest) for shapes w. */
export const partOf = (lips, w, but) => { let t = 0; for (const n in w) if (n !== but) t += w[n] * (lips[n] ?? 0); return t; };
/** Our mouthClose for a frame of theirs. Pressed lips stop at 1.5 mm past touching: theirs are soft and squash further, ours would cross. */
export const PRESS = -1.5;
export const closeFor = (ours, theirs, w) => Math.max(0, Math.min(1, (Math.max(PRESS, partOf(theirs, w)) - partOf(ours, w, 'mouthClose')) / ours.mouthClose));
/** Rolled, pressed and shrugged lips add up, and together can push past each other even with mouthClose at 0. Ease every closing shape by the same share until they only press. */
export const MEET = -2.5;
export function ease(ours, w) { const t = partOf(ours, w); if (t >= MEET) return w; let shut = 0; for (const n in w) shut += Math.min(0, w[n] * (ours[n] ?? 0)); const k = Math.max(0, 1 - (MEET - t) / -shut); for (const n in w) if ((ours[n] ?? 0) < 0) w[n] *= k; return w; }
