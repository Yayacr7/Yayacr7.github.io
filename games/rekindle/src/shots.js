// The shot list as written in story.json, turned into places. tools/direct.mjs makes the Theatre.js timelines from it.
import { clamp01, smooth } from './memory.js';
export const ease = (m, k) => { k = clamp01(k); const s = smooth(k); return m === 'even' ? .85 * k + .15 * s : s; };
/** Camera and aim of a shot at time t, in game metres: [cam, aim]. */
export function shotAt(sh, t) {
  const k = ease(sh.move, (t - sh.start) / Math.max(sh.end - sh.start, .1)), m = (p) => [p[0] / 100, p[2] / 100, p[1] / 100], mix = (a, b) => a.map((v, i) => v + (b[i] - v) * k);
  if (!sh.path) return [m(mix(sh.cam, sh.cam_end)), m(mix(sh.aim, sh.aim_end))];
  const n = sh.path.length / 2 - 1, i = Math.min(Math.floor(k * n), n - 1), f = k * n - i, P = (j, u) => sh.path[Math.min(Math.max(i + j, 0), n) * 2 + u];
  return [0, 1].map((u) => { const [a, b, c, d] = [-1, 0, 1, 2].map((j) => P(j, u)); return m(b.map((_, x) => .5 * (2 * b[x] + (c[x] - a[x]) * f + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * f * f + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * f ** 3))); });
}
