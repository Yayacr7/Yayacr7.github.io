// Plays cutscenes live in the game. A scene is a generator: `yield 1.2` waits, `yield* cine.say(...)` speaks,
// cine.go(gen) runs something alongside. Time comes from the game loop, so scenes can be stepped in tests.
import * as THREE from 'three'; import { lineId } from '../engine/lineid.js'; import VOICE from '../../voice/index.json';
const e3 = t => t * t * (3 - 2 * t), cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
export class Director {
  constructor(ui, sound) { this.ui = ui; this.sound = sound; this.tr = []; this.active = false; this.cam = { p: new THREE.Vector3(), l: new THREE.Vector3(), f: 40, r: 0, shake: 0 }; this.T = 0; this.log = []; }
  play(gen, done) { this.stop(); this.active = true; this.done = done; this.T = 0; this.main = { g: gen, w: 0 }; this.tr = [this.main]; this.ui.bars(true); this.ui.skip(true); }
  go(g) { const t = { g, w: 0 }; this.tr.push(t); return t; }
  kill(t) { this.tr = this.tr.filter(q => q !== t); }
  stop() { this.sound.hush?.(); this.talker?.hush(); this.talker = null; this.tr = []; this.active = false; this.ui.bars(false); this.ui.line(null); this.ui.skip(false); this.ui.caption(null); }
  skip() { if (!this.active) return; const d = this.done; this.done = null; this.stop(); this.onSkip?.(); d?.(true); }
  update(dt) { if (!this.active) return; this.T += dt; for (const t of [...this.tr]) { t.w -= dt; let guard = 0; while (t.w <= 0 && guard++ < 400) { const r = t.g.next(t.w); if (r.done) { this.kill(t); if (t === this.main) { const d = this.done; this.done = null; this.stop(); d?.(false); return; } break; } t.w += Math.max(0, r.value || 0); if (!r.value) { t.w = 0; break; } } } }
  /** run fn(k, dt) every frame for sec seconds, k 0..1 */
  *tween(sec, fn, ease = e3) { let t0 = this.T; while (this.T - t0 < sec) { fn(ease((this.T - t0) / sec)); yield 0; } fn(1); }
  /** one unbroken camera move through keys [time, [pos], [look], fov, roll] ; pos/look may be functions */
  *track(keys) { const v = (q, i) => typeof q === 'function' ? q()[i] : q[i]; const t0 = this.T, end = keys.at(-1)[0]; let run = true; while (run) { const t = Math.min(end, this.T - t0); if (t >= end) run = false; let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1] || b, d = keys[Math.min(keys.length - 1, i + 2)], raw = Math.min(1, (t - b[0]) / Math.max(.001, c[0] - b[0])), u = raw; const m = (n, j) => cr(v(a[n], j), v(b[n], j), v(c[n], j), v(d[n], j), u); this.cam.p.set(m(1, 0), m(1, 1), m(1, 2)); this.cam.l.set(m(2, 0), m(2, 1), m(2, 2)); const s = k => cr(a[k] ?? 0, b[k] ?? 0, c[k] ?? 0, d[k] ?? 0, u); this.cam.f = s(3); this.cam.r = s(4); if (run) yield 0; } }
  cut(p, l, f = 40, r = 0) { this.cam.p.set(...p); this.cam.l.set(...l); this.cam.f = f; this.cam.r = r; }
  /** say a line out loud: recorded sound and its lip-sync clip when there is one, a murmur when there is not. Returns its length, 0 for a murmur. */
  speak(who, actor, text, murmur) { const id = lineId(who, text), len = VOICE[id], full = this.sound.speech !== false && len; const clock = full ? this.sound.speak(id) : null; if (!clock) this.sound.voice(who, Math.min(murmur - .3, .35 + text.length * .042)); if (this.talker !== actor) this.talker?.hush(); this.talker = actor; if (!(full && actor?.speak(id, this.manual ? null : clock))) { actor?.hush(); actor?.say(Math.min(murmur - .25, .3 + text.length * .044)); return 0; } return len; }
  *say(who, actor, text, { sec, gap = .28, hold } = {}) { const d0 = sec ?? .75 + text.length * .050; this.ui.line(who, text); const len = this.speak(who, actor, text, d0), d = Math.max(d0, len + .06); this.log.push([+this.T.toFixed(2), who, text, len]); yield d; if (!hold) this.ui.line(null); yield Math.max(Math.min(gap, .1), gap - (d - d0)); }
  *caption(text, sec) { this.log.push([+this.T.toFixed(2), 'caption', text]); this.ui.caption(text); yield sec; this.ui.caption(null); yield .5; }
}
