// DRAWDOWN — all sound is made in code with the Web Audio API (no audio files).
export class Audio {
  constructor() { this.ctx = null; this.on = true; this.vol = 0.6; this.last = {}; }
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = this.on ? this.vol : 0; this.master.connect(c.destination);
    this.comp = c.createDynamicsCompressor(); this.comp.connect(this.master);
    const len = c.sampleRate * 1.5, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noise = b;
    // wind bed
    const src = c.createBufferSource(); src.buffer = b; src.loop = true;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 400; f.Q.value = 0.6;
    const g = c.createGain(); g.gain.value = 0.05; src.connect(f); f.connect(g); g.connect(this.comp); src.start();
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 220; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
    this.music();
  }
  setOn(on) { this.on = on; if (this.master) this.master.gain.value = on ? this.vol : 0; }
  throttle(k, ms) { const n = performance.now(); if (this.last[k] && n - this.last[k] < ms) return false; this.last[k] = n; return true; }
  noiseHit(dur, freq, q, vol, type = 'bandpass', pan = 0) {
    const c = this.ctx; if (!c) return;
    const s = c.createBufferSource(); s.buffer = this.noise; s.playbackRate.value = 0.7 + Math.random() * 0.6;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(), t = c.currentTime; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    const p = c.createStereoPanner ? c.createStereoPanner() : null;
    s.connect(f); f.connect(g); if (p) { p.pan.value = pan; g.connect(p); p.connect(this.comp); } else g.connect(this.comp);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  tone(f0, f1, dur, vol, type = 'sine', pan = 0) {
    const c = this.ctx; if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    const p = c.createStereoPanner ? c.createStereoPanner() : null;
    o.connect(g); if (p) { p.pan.value = pan; g.connect(p); p.connect(this.comp); } else g.connect(this.comp);
    o.start(t); o.stop(t + dur + 0.05);
  }
  // world sounds: v = 0..1 loudness by distance from the camera, pan -1..1
  shot(fx, v, pan) {
    if (!this.ctx || v < 0.03) return;
    if (fx === 'tracer') { if (this.throttle('mg', 45)) this.noiseHit(0.08, 1800, 1.2, 0.25 * v, 'bandpass', pan); }
    else if (fx === 'beam' || fx === 'beamHeavy') { if (this.throttle('las', 50)) this.tone(fx === 'beam' ? 1800 : 1100, 300, fx === 'beam' ? 0.12 : 0.25, 0.08 * v, 'sawtooth', pan); }
    else if (fx === 'arc') { if (this.throttle('arc', 60)) { this.noiseHit(0.2, 3200, 4, 0.25 * v, 'bandpass', pan); this.tone(220, 90, 0.2, 0.08 * v, 'square', pan); } }
    else if (fx === 'spray') { if (this.throttle('spray', 80)) this.noiseHit(0.35, 2500, 0.5, 0.2 * v, 'highpass', pan); }
    else if (fx === 'shell' || fx === 'rocket') { this.noiseHit(0.3, 400, 0.7, 0.45 * v, 'lowpass', pan); this.tone(160, 50, 0.25, 0.25 * v, 'sine', pan); }
    else if (fx === 'lob' || fx === 'plasma') { this.tone(120, 40, 0.4, 0.3 * v, 'sine', pan); this.noiseHit(0.25, 300, 0.7, 0.3 * v, 'lowpass', pan); }
  }
  boom(size, v, pan) {
    if (!this.ctx || v < 0.03 || !this.throttle('boom', 40)) return;
    this.noiseHit(0.6 + size * 0.4, 260, 0.5, Math.min(1, 0.5 * v * (0.6 + size * 0.3)), 'lowpass', pan);
    this.tone(90, 30, 0.6 + size * 0.3, 0.5 * v, 'sine', pan);
  }
  ui(kind) {
    if (!this.ctx) return;
    if (kind === 'click') this.tone(900, 700, 0.05, 0.08, 'triangle');
    else if (kind === 'select') this.tone(600, 900, 0.07, 0.06, 'triangle');
    else if (kind === 'order') { this.tone(500, 420, 0.06, 0.07, 'triangle'); }
    else if (kind === 'ready') { this.tone(660, 660, 0.12, 0.08, 'triangle'); setTimeout(() => this.tone(880, 880, 0.18, 0.08, 'triangle'), 110); }
    else if (kind === 'error') this.tone(220, 160, 0.18, 0.1, 'square');
    else if (kind === 'alert') { this.tone(520, 520, 0.15, 0.12, 'square'); setTimeout(() => this.tone(420, 420, 0.2, 0.12, 'square'), 170); }
    else if (kind === 'place') { this.noiseHit(0.4, 200, 0.6, 0.35, 'lowpass'); this.tone(110, 60, 0.3, 0.2); }
    else if (kind === 'radio') this.noiseHit(0.12, 2600, 3, 0.08, 'bandpass');
    else if (kind === 'ability') { this.tone(400, 1200, 0.25, 0.08, 'sine'); }
    else if (kind === 'win') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, f, 0.5, 0.1, 'triangle'), i * 160));
    else if (kind === 'lose') [392, 330, 262].forEach((f, i) => setTimeout(() => this.tone(f, f * 0.98, 0.6, 0.1, 'triangle'), i * 220));
  }
  // a slow desert drone: two detuned pads and a sparse plucked line
  music() {
    const c = this.ctx, g = c.createGain(); g.gain.value = 0.035; g.connect(this.comp);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(g);
    for (const f of [73.4, 110, 146.8]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = (Math.random() - .5) * 12; const og = c.createGain(); og.gain.value = 0.35; o.connect(og); og.connect(lp); o.start(); }
    const scale = [293.7, 329.6, 349.2, 440, 466.2, 587.3];
    const pluck = () => {
      if (!this.ctx) return;
      if (this.on && Math.random() < 0.7) { const f = scale[(Math.random() * scale.length) | 0]; this.tone(f, f * 0.995, 1.6, 0.03, 'triangle'); }
      setTimeout(pluck, 700 + Math.random() * 1600);
    };
    setTimeout(pluck, 2000);
  }
}
