// Every sound effect is made here, in code. Speech comes in packs, one per scene: assets/voice/<scene>.mp3 and, beside it, the face that goes with every moment of it (tools/voice.mjs).
import { clamp01 } from './memory.js';
import { unzip } from './load.js';
export const keyOf = (who, text) => { let h = 2166136261; for (const c of `${who}|${text}`) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const LEAD = .1, ready = {}, asked = {};
/** One spoken line: how far it has got, and the face at this moment. */
class Said {
  constructor(pack, row) { this.pack = pack; [this.at, this.len, this.from, this.n] = row; this.gap = pack.head.gap; this.secs = this.len - this.gap * 2; this.out = {}; this.neck = [0, 0, 0]; this.eyes = pack.head.eyes ? [0, 0] : null; this.raw = !!pack.head.raw; }
  get time() { return this.clock ? this.clock.currentTime - this.t0 : null; }
  /** t: seconds since the line began. Fills out (ARKit names), neck (nod, turn, tilt) and eyes (turn, tip, in degrees). */
  face(t) {
    const { names: W, fps = 25, lead = LEAD, eyes = 0 } = this.pack.head, w = W.length + 3 + eyes, f = Math.max(0, Math.min(this.n - 1.001, (t + this.gap - lead) * fps)), i = Math.floor(f), k = f - i, F = this.pack.face, a = (this.from + i) * w, b = a + w, g = (j) => F[a + j] + (F[b + j] - F[a + j]) * k;
    for (let j = 0; j < W.length; j++) this.out[W[j]] = g(j) / 255; for (let j = 0; j < 3; j++) this.neck[j] = (g(W.length + j) - 128) / 200; for (let j = 0; j < eyes; j++) this.eyes[j] = (g(W.length + 3 + j) - 128) / 5; return this;
  }
  stop() { if (this.src) { const t = this.clock.currentTime; this.g.gain.setTargetAtTime(0, t, .03); this.src.stop(t + .15); this.src = null; } this.clock = null; }
}
export class Audio {
  constructor() { this.volume = .8; }
  /** Fetches a pack once. The sound is unpacked the first time it can be played. */
  pack(id) { return asked[id] ??= Promise.all([`assets/voice/${id}.bin`, `assets/voice/${id}.mp3`].map((u) => fetch(u).then((r) => { if (!r.ok) throw Error(u); return r.arrayBuffer(); }))).then(async ([b, mp3]) => { const u = await unzip(new Uint8Array(b)), n = new DataView(u.buffer, u.byteOffset).getUint32(0, true); const p = ready[id] = { head: JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))), face: u.subarray(4 + n), mp3 }; this.unpack(p); return p; }).catch(() => null); }
  unpack(p) { if (!p || p.sound || p.busy || !this.c) return; p.busy = true; this.c.decodeAudioData(p.mp3.slice(0)).then((s) => { p.sound = s; p.mp3 = null; }).catch(() => {}); }
  /** Says a line from a pack. how: { radio, from (seconds already gone), gain, pan }. Null when there is no recording of it. */
  speak(id, who, text, how = {}) {
    const p = ready[id], row = p?.head.lines[keyOf(who, text)]; if (!row) return null; const s = new Said(p, row), c = this.c; this.said?.stop(); this.said = s; if (!c || !p.sound) { this.unpack(p); return s; }
    const src = s.src = c.createBufferSource(), g = s.g = c.createGain(), pan = c.createStereoPanner?.(); src.buffer = p.sound; g.gain.value = (how.gain ?? 1) * 1.5; let out = src; if (how.radio) { const a = c.createBiquadFilter(), b = c.createBiquadFilter(); a.type = 'highpass'; a.frequency.value = 420; b.type = 'lowpass'; b.frequency.value = 3300; b.Q.value = 1.2; out = out.connect(a).connect(b); }
    out.connect(g); (pan ? (pan.pan.value = how.pan ?? 0, g.connect(pan)) : g).connect(this.m); if (how.room) { const w = c.createGain(); w.gain.value = how.room; g.connect(w).connect(this.wet); } const from = s.gap - LEAD + (how.from ?? 0); src.start(0, row[0] + from, Math.max(.05, row[1] - from)); s.clock = c; s.t0 = c.currentTime - (how.from ?? 0); return s;
  }
  lineSecs(id, who, text) { const r = ready[id]?.head.lines[keyOf(who, text)]; return r ? r[1] - ready[id].head.gap * 2 : null; }
  hush() { this.said?.stop(); this.said = null; }
  start() {
    if (this.c) { this.c.resume?.(); return; } const C = window.AudioContext ?? window.webkitAudioContext; if (!C) return; const c = this.c = new C(), m = this.m = c.createGain(); m.gain.value = this.volume; const lim = c.createDynamicsCompressor(); m.connect(lim).connect(c.destination);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const wet = this.wet = c.createConvolver(), ir = c.createBuffer(2, c.sampleRate * 2.4, c.sampleRate); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3.2; } wet.buffer = ir; const wg = c.createGain(); wg.gain.value = .28; wet.connect(wg).connect(m);
    // beds: wind, the hum of a living city, a low chord, a heartbeat for the chase
    this.wind = this.bed(300, .8); this.hum = this.bed(900, .4); this.city = this.tone([55, 82.5, 110.4], 'sawtooth', 260); this.chord = this.tone([73.4, 110, 146.8, 174.6], 'triangle', 700); this.fear = this.tone([36.7, 38.9], 'sawtooth', 180); this.beat = 0;
    for (const p of Object.values(ready)) this.unpack(p);
  }
  bed(f, q) { const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(this.m); s.start(); return { g, b }; }
  tone(fs, type, cut) { const c = this.c, b = c.createBiquadFilter(), g = c.createGain(); b.type = 'lowpass'; b.frequency.value = cut; g.gain.value = 0; for (const f of fs) { const o = c.createOscillator(), k = c.createGain(); o.type = type; o.frequency.value = f; o.detune.value = Math.random() * 8 - 4; k.gain.value = 1 / fs.length; o.connect(k).connect(b); o.start(); } b.connect(g).connect(this.m); g.connect(this.wet); return { g, b }; }
  setVolume(v) { this.volume = v; if (this.m) this.m.gain.value = v; }
  update(dt, { memory, speed, chase, indoors, scene }) {
    if (!this.c) return; const t = this.c.currentTime, s = (n, v, k = .5) => n.g.gain.setTargetAtTime(v, t, k); s(this.wind, .05 + .22 * clamp01((speed - 6) / 20) + (indoors ? 0 : .03), .15); this.wind.b.frequency.setTargetAtTime(280 + speed * 45, t, .15); s(this.hum, .018 * memory); s(this.city, .05 * memory * (indoors ? .4 : 1)); s(this.chord, scene ? .055 : .022 + .02 * memory, 1.2); s(this.fear, chase ? .10 : 0, .3);
    this.beat -= dt; if (chase && this.beat <= 0) { this.beat = .46; this.hit(62, 38, .16, .34); this.puff(.03, 3000, .05); }
  }
  hit(f0, f1, len, vol, type = 'sine', wet = 0, at = 0) { const c = this.c, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(10, f1), t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(g).connect(this.m); if (wet) g.connect(this.wet); o.start(t); o.stop(t + len); }
  puff(len, f, vol, f1 = f, type = 'bandpass', at = 0, wet = 0) { const c = this.c, t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; b.type = type; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); g.gain.setValueAtTime(.0005, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.03, len / 4)); g.gain.exponentialRampToValueAtTime(.0004, t + len); s.connect(b).connect(g).connect(this.m); if (wet) g.connect(this.wet); s.start(t, Math.random()); s.stop(t + len); }
  play(n) {
    if (!this.c) return; const P = (...a) => this.puff(...a), H = (...a) => this.hit(...a);
    switch (n) {
      case 'surge': H(38, 180, .9, .5, 'sine', 1); H(220, 880, 1.1, .10, 'triangle', 1, .12); H(330, 1320, 1.3, .06, 'triangle', 1, .2); P(1.4, 200, .35, 5200, 'bandpass', 0, 1); break;
      case 'far_surge': H(50, 90, 1.6, .25, 'sine', 1); P(2, 300, .08, 1500, 'bandpass', 0, 1); break;
      case 'jump': P(.14, 700, .10, 300); break; case 'leap': P(.45, 500, .28, 1800); H(90, 40, .3, .3); break; case 'dash': P(.3, 2200, .3, 500); break; case 'dodge': P(.2, 1500, .2, 500); break; case 'wall': P(.12, 1200, .16, 500); break;
      case 'land': P(.12, 420, .2, 160); H(90, 50, .1, .2); break; case 'land_heavy': H(80, 28, .4, .7, 'sine', 1); P(.5, 500, .4, 90, 'lowpass', 0, 1); break; case 'step': P(.05, 900 + Math.random() * 500, .045, 300); break;
      case 'fight_swing': P(.16, 900, .14, 2600); break; case 'fight_hit': H(170, 60, .12, .5); P(.09, 1800, .3, 400); break; case 'fight_heavy': H(120, 34, .3, .8, 'sine', 1); P(.18, 1400, .45, 200); break; case 'fight_hurt': H(140, 45, .2, .6); P(.12, 900, .3, 300); break; case 'fight_miss': P(.18, 700, .12, 1900); break; case 'fight_perfect': H(660, 1320, .5, .16, 'triangle', 1); P(.3, 3000, .12, 700); break; case 'fight_down': H(90, 24, .6, .9, 'sine', 1); P(.5, 700, .5, 100, 'lowpass', 0, 1); break;
      case 'hunter_drop': H(300, 40, .6, .4, 'sawtooth', 1); P(.5, 2600, .2, 300); break; case 'power_down': H(120, 18, 2.2, .5, 'sawtooth', 1); P(1.6, 2400, .25, 60, 'lowpass'); break; case 'heartbeat': for (let i = 0; i < 4; i++) { H(58, 36, .16, .6, 'sine', 0, i * .85); H(52, 34, .14, .4, 'sine', 0, i * .85 + .2); } break;
      case 'grab': P(.1, 900, .2, 300); break; case 'lens_wake': [440, 554, 659, 880].forEach((f, i) => H(f, f * 1.01, .3, .07, 'triangle', 1, i * .09)); break; case 'lens_off': [880, 554, 330].forEach((f, i) => H(f, f * .7, .2, .07, 'triangle', 1, i * .07)); break; case 'lens_lock': H(1200, 1210, .09, .08, 'square'); H(1600, 1610, .09, .06, 'square', 0, .09); break;
      case 'tape_play': case 'tape_stop': P(.05, 1800, .25, 600); H(200, 90, .06, .2, 'square'); break; case 'oxygen_alarm': for (let i = 0; i < 6; i++) H(880, 878, .18, .07, 'square', 1, i * .5); break; case 'lights_slam': for (let i = 0; i < 5; i++) { H(110, 50, .18, .5, 'square', 1, i * .12); P(.08, 3000, .12, 900, 'bandpass', i * .12); } break;
      case 'jar': H(1900, 1700, .3, .08, 'triangle', 1); P(.06, 4000, .1, 2000); break; case 'lift_open': H(784, 784, .5, .12, 'sine', 1); H(622, 622, .7, .12, 'sine', 1, .25); P(1, 200, .12, 400, 'bandpass', .5); break; case 'machine_hum': H(60, 60, 2.5, .15, 'sawtooth'); break; case 'ui': H(520, 560, .06, .05, 'triangle'); break; case 'step_done': H(392, 392, .3, .08, 'triangle', 1); H(587, 587, .5, .08, 'triangle', 1, .12); break;
    }
  }
}
