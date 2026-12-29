// Cozy music made in code: a soft pad, a quiet bass and a plucked tune.
// Every part of the world has its own slow little song. The songs are original,
// and are not meant to copy any country's traditional music.
const T = (root, bpm, wave, scale, chords, seed) => ({ root, bpm, wave, scale, chords, seed });
const MAJOR = [0, 2, 4, 5, 7, 9, 11], DORIAN = [0, 2, 3, 5, 7, 9, 10], MIXO = [0, 2, 4, 5, 7, 9, 10], LYD = [0, 2, 4, 6, 7, 9, 11];
// chords are scale steps (0 = home); two bars each
export const TUNES = {
  globe: T(53, 66, 'sine', MAJOR, [0, 5, 3, 4], 11),
  Europe: T(55, 76, 'triangle', MAJOR, [0, 4, 5, 3], 23),
  Asia: T(50, 64, 'sine', LYD, [0, 1, 5, 0], 37),
  Africa: T(52, 80, 'triangle', MIXO, [0, 6, 3, 0], 41),
  'North America': T(48, 72, 'triangle', MAJOR, [0, 3, 0, 4], 59),
  'South America': T(57, 78, 'sine', DORIAN, [0, 3, 6, 0], 67),
  Oceania: T(51, 68, 'sine', LYD, [0, 4, 1, 0], 73),
};
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const PENTA = [0, 1, 2, 4, 5]; // the scale steps the tune uses: nothing that can clash
function rnd(seed) { let s = seed * 7919 + 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function degree(t, d) { return t.root + t.scale[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7); }

// the plucked tune: a two-bar idea (A), a change (B), played A A B A
function melody(t) {
  const r = rnd(t.seed), idea = (n) => {
    const notes = []; let p = 4 + Math.floor(r() * 4);
    for (let s = 0; s < 16; s += 1) {
      const strong = s % 4 === 0, play = strong ? r() < 0.8 : s % 2 === 0 ? r() < 0.42 : r() < 0.1;
      if (!play || s > n) continue;
      p = Math.max(0, Math.min(9, p + Math.round((r() - 0.5) * 4)));
      notes.push([s, p]);
    }
    return notes;
  };
  const a = idea(13), b = idea(14);
  return [a, a, b, a];
}

export class Music {
  constructor(ctx, out) {
    this.ctx = ctx; this.name = null; this.tune = null; this.bar = 0; this.at = 0; this.on = null;
    this.gain = ctx.createGain(); this.gain.gain.value = 1;
    // a short soft echo gives it room
    this.echo = ctx.createDelay(1); this.echo.delayTime.value = 0.42;
    const fb = ctx.createGain(), wet = ctx.createGain(), lp = ctx.createBiquadFilter();
    fb.gain.value = 0.32; wet.gain.value = 0.3; lp.type = 'lowpass'; lp.frequency.value = 1800;
    this.echo.connect(lp).connect(fb).connect(this.echo); lp.connect(wet).connect(this.gain);
    this.gain.connect(out);
  }
  // change the song: the old one fades away, the new one starts
  set(name) {
    if (this.name === name || !TUNES[name]) return;
    const first = !this.name, t = this.ctx.currentTime;
    this.name = name;
    if (this.bus) { const g = this.bus.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 1.4); const old = this.bus; setTimeout(() => old.disconnect(), 9000); }
    this.bus = this.ctx.createGain(); this.bus.gain.setValueAtTime(0, t); this.bus.gain.linearRampToValueAtTime(1, t + (first ? 2 : 2.2));
    this.bus.connect(this.gain); this.bus.connect(this.echo);
    this.tune = TUNES[name]; this.mel = melody(this.tune); this.bar = 0; this.at = t + (first ? 0.15 : 1);
  }
  // call often: writes the next two bars a little ahead of time
  tick(ahead = 0.8) {
    if (!this.tune) return;
    const now = this.ctx.currentTime;
    if (this.at < now - 0.5) this.at = now + 0.1; // woke up late: carry on from here
    while (this.at < now + ahead) { this.twoBars(this.at); this.at += (60 / this.tune.bpm) * 8; this.bar++; }
  }
  voice(type, f, t, len, vol, attack, cut) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack);
    if (attack > 0.1) { g.gain.setValueAtTime(vol, t + Math.max(attack, len - 1)); g.gain.linearRampToValueAtTime(0, t + len + 0.9); }
    else g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    if (cut) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; o.connect(lp).connect(g); } else o.connect(g);
    g.connect(this.bus); o.start(t); o.stop(t + len + 1);
  }
  twoBars(t) {
    const tn = this.tune, beat = 60 / tn.bpm, ch = tn.chords[this.bar % tn.chords.length], len = beat * 8;
    // pad: the chord, held softly
    for (const [i, d] of [0, 2, 4].entries()) { const f = hz(degree(tn, ch + d)); this.voice('triangle', f * (1 + (i - 1) * 0.0015), t, len, 0.032, 1.1, 900); }
    // bass: long, low notes
    const root = degree(tn, ch) - 12;
    this.voice('sine', hz(root), t, beat * 3.6, 0.11, 0.03); this.voice('sine', hz(root + 7), t + beat * 4, beat * 3.2, 0.07, 0.03);
    // tune: every third time round it rests, so it never nags
    const round = Math.floor(this.bar / 4);
    if (round % 3 === 2 && this.bar % 4 < 2) return;
    for (const [s, p] of this.mel[this.bar % 4]) {
      const step = PENTA[p % 5] + 7 * Math.floor(p / 5), f = hz(degree(tn, step) + 12), at = t + s * beat / 2;
      this.voice(tn.wave, f, at, 1.5, 0.075, 0.008); this.voice('sine', f * 2, at, 0.5, 0.016, 0.005);
    }
  }
}
