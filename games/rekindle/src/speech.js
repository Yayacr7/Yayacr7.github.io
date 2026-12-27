// Mouths, blinks and glances. A port of Source/Rekindle/Core/SpeechRules.h, checked against it by tests/rules-test.mjs.
import { clamp01, smooth } from './memory.js';
export const JAW = 0, PUCKER = 1, FUNNEL = 2, STRETCH = 3, PRESS = 4, LOWER = 5, UPPER = 6;
const S = { a: [1.10, .62, 0, 0, .12, 0, .30, .10], e: [.80, .34, 0, 0, .46, 0, .25, .15], i: [.90, .26, 0, 0, .62, 0, .20, .25], o: [1.05, .44, .25, .62, 0, 0, .15, 0], u: [.90, .18, .85, .10, 0, 0, 0, 0],
  m: [.75, 0, .05, 0, 0, 1, 0, 0], f: [.70, .07, 0, 0, 0, .25, 0, .55], r: [.60, .16, .45, .15, 0, 0, 0, 0], ' ': [.25, .10, 0, 0, 0, 0, 0, 0], ',': [2.6, 0, 0, 0, 0, 0, 0, 0], '.': [4, 0, 0, 0, 0, 0, 0, 0] };
S.y = S.i; S.w = S.u; S.b = S.p = S.m; S.v = S.f; S.q = S.r; S[';'] = S[':'] = S['-'] = S[',']; S['?'] = S['!'] = S['.'];
const OTHER = [.55, .17, 0, 0, .15, 0, .12, .18], NONE = [0, 0, 0, 0, 0, 0, 0, 0];
const sound = (c) => S[c = c.toLowerCase()] ?? (/[a-z0-9]/.test(c) ? OTHER : NONE);
export function mouthAt(text, share, out = new Float64Array(7)) {
  out.fill(0); let n = text.length; while (n && sound(text[n - 1])[0] >= 2) n--;
  let total = 0; for (let i = 0; i < n; i++) total += sound(text[i])[0];
  if (total <= 0 || share <= 0 || share >= 1) return out;
  const at = share * total, reach = 1.15; let from = 0, sum = 0;
  for (let i = 0; i < n; i++) {
    const s = sound(text[i]), to = from + s[0], lap = Math.min(to, at + reach) - Math.max(from, at - reach);
    if (lap > 0) { const d = ((from + to) / 2 - at) / reach, w = lap / (1 + 2 * d * d); sum += w; for (let k = 0; k < 7; k++) out[k] += s[k + 1] * w; }
    from = to; if (from > at + reach) break;
  }
  const edge = smooth(Math.min(at, total - at) / .8); for (let k = 0; k < 7; k++) out[k] = sum > 0 ? out[k] / sum * edge : 0;
  out[JAW] *= 1 - .75 * clamp01(out[PRESS]); return out;
}
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.547; return s - Math.floor(s); };
export function blinkAt(time, seed) {
  const n = Math.floor(time / 5.5); let out = 0;
  for (let k = 0; k < 2; k++) { const t = time - (n + .5 * k + hash(n * 2 + k + seed * 31) * .36) * 5.5; if (t > 0 && t < .24) out = Math.max(out, t < .08 ? smooth(t / .08) : 1 - smooth((t - .10) / .14)); }
  return out;
}
export function glanceAt(time, seed) {
  const n = Math.floor(time / 1.3), k = smooth((time / 1.3 - n) * 1.3 / .05), h = (a, b) => hash(a + seed * b) * 2 - 1;
  return [(h(n - 1, 17) + (h(n, 17) - h(n - 1, 17)) * k) * .22, (h(n - 1, 53) + (h(n, 53) - h(n - 1, 53)) * k) * .14];
}
/** innerUp, down, outerUp, smile, frown, cheek, squint, sneer */
export const BROWS = { calm: [0, 0, 0, 0, 0, 0, 0, 0], warm: [0, 0, .10, .55, 0, .40, .30, 0], hurt: [.85, 0, 0, 0, .45, 0, .35, 0], hard: [0, .75, 0, 0, 0, 0, .45, .20], shout: [.25, .60, 0, 0, 0, .25, 0, .60] };
