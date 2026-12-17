// Caper Crew sound: small synthesized cues, no audio files to download.
export class Sound {
  constructor() {
    this.ctx = null;
    this.volume = 0.7;
    this.hostMuted = false;
    this.mode = 'off'; // heist music: 'off' | 'sneak' | 'chase'
    this.musicOn = true;
    this.step = 0;
    this.nextT = 0;
    this.timer = null;
  }

  // Browsers only allow sound after a press; call this from any input.
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.applyVolume();
      // Short shared noise buffer for swishes and clicks.
      const len = this.ctx.sampleRate * 0.5;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      let seed = 12345;
      for (let i = 0; i < len; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; d[i] = seed / 0x3fffffff - 1; }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setVolume(v) { this.volume = v; this.applyVolume(); }
  setHostMuted(m) { this.hostMuted = m; this.applyVolume(); }
  applyVolume() {
    if (this.master) this.master.gain.value = this.hostMuted ? 0 : this.volume * 0.5;
  }

  tone(freq, dur, { type = 'sine', gain = 0.3, slide = 0, delay = 0 } = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  hiss(dur, { freq = 1200, q = 1, gain = 0.2, slide = 1, delay = 0 } = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime + delay;
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    if (slide !== 1) f.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.master);
    s.start(t);
    s.stop(t + dur + 0.02);
  }

  // ---------- Heist music: a sneaky bass line that turns into a chase when a guard runs ----------
  // Scheduled a quarter second ahead on the audio clock, so a slow frame never makes it stutter.
  setMusic(on) { this.musicOn = on; if (!on) this.music('off'); }
  music(mode) {
    if (!this.musicOn) mode = 'off';
    const was = this.mode;
    this.mode = mode;
    if (mode === 'off') { if (this.timer) { clearInterval(this.timer); this.timer = null; } return; }
    if (!this.ctx) return; // starts on a later frame, once a press has unlocked sound
    if (!this.timer) {
      this.step = 0;
      this.nextT = this.ctx.currentTime + 0.05;
      this.timer = setInterval(() => this.schedule(), 90);
    }
    if (mode === 'chase' && was !== 'chase') this.stinger();
  }
  stinger() { [0, 0.07, 0.14].forEach((d, i) => this.tone([392, 466, 587][i], 0.12, { type: 'square', gain: 0.07, delay: d })); }
  note(t, freq, dur, type, gain) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  tick(t, gain, freq) {
    const s = this.ctx.createBufferSource(); s.buffer = this.noise;
    const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    s.connect(f).connect(g).connect(this.master); s.start(t); s.stop(t + 0.07);
  }
  schedule() {
    if (!this.ctx || this.ctx.state !== 'running' || this.mode === 'off') return;
    if (this.nextT < this.ctx.currentTime - 0.5) this.nextT = this.ctx.currentTime + 0.05; // after a hidden tab
    const chase = this.mode === 'chase';
    const spb = 60 / (chase ? 150 : 104) / 2; // eighth notes
    // Sneak: tiptoe minor walk. Chase: driving octave pulse with a rising line.
    const SNEAK = [110, 0, 131, 0, 147, 0, 131, 0, 110, 0, 131, 0, 156, 147, 131, 0];
    const CHASE = [110, 220, 110, 220, 131, 262, 131, 262, 147, 294, 147, 294, 165, 330, 196, 392];
    while (this.nextT < this.ctx.currentTime + 0.25) {
      const i = this.step % 16, t = this.nextT;
      const f = (chase ? CHASE : SNEAK)[i];
      if (f) this.note(t, f, chase ? 0.11 : 0.16, chase ? 'sawtooth' : 'triangle', chase ? 0.035 : 0.07);
      if (chase || i % 2 === 0) this.tick(t, chase ? 0.025 : 0.012, chase ? 7000 : 9000);
      if (!chase && i === 12) this.note(t, 523, 0.09, 'sine', 0.02); // a little 'pling' on the off beat
      if (chase && i % 4 === 0) this.note(t, 55, 0.2, 'square', 0.04);
      this.step++;
      this.nextT += spb;
    }
  }

  // a cartoon "voice": one blip a word (up to 9), wobbling around a base pitch
  voice(base = 260, wave = 'triangle', words = 6) {
    const n = Math.max(3, Math.min(9, words));
    for (let i = 0; i < n; i++) {
      const f = base * (1 + (Math.sin(i * 2.3 + base) * 0.22) + (i === n - 1 ? 0.25 : 0));
      this.tone(f, 0.07, { type: wave, gain: wave === 'square' || wave === 'sawtooth' ? 0.05 : 0.12, slide: 1.1 + (i % 2) * 0.15, delay: i * 0.085 });
    }
  }
  play(name) {
    switch (name) {
      case 'click': this.tone(660, 0.06, { type: 'triangle', gain: 0.12 }); break;
      case 'step': this.hiss(0.05, { freq: 900, gain: 0.03 }); break;
      case 'task': [660, 880, 1320].forEach((f, i) => this.tone(f, 0.16, { type: 'triangle', gain: 0.18, delay: i * 0.07 })); break;
      case 'botTask': this.tone(990, 0.08, { type: 'sine', gain: 0.05 }); break;
      case 'fail': this.tone(300, 0.22, { type: 'square', gain: 0.08, slide: 0.6 }); break;
      case 'good': this.tone(880, 0.08, { type: 'triangle', gain: 0.12 }); break;
      case 'alarm': for (let i = 0; i < 3; i++) { this.tone(880, 0.14, { type: 'square', gain: 0.1, delay: i * 0.3 }); this.tone(660, 0.14, { type: 'square', gain: 0.1, delay: i * 0.3 + 0.15 }); } break;
      case 'fixed': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.14, { type: 'triangle', gain: 0.15, delay: i * 0.06 })); break;
      case 'bubble': this.tone(300, 0.35, { type: 'sine', gain: 0.22, slide: 2.2 }); this.hiss(0.25, { freq: 2500, gain: 0.05, delay: 0.1 }); break;
      case 'pop': this.tone(1200, 0.08, { type: 'sine', gain: 0.22, slide: 0.4 }); this.hiss(0.08, { freq: 4000, gain: 0.08 }); break;
      case 'swipe': this.hiss(0.3, { freq: 3000, slide: 0.3, gain: 0.1 }); this.tone(700, 0.25, { type: 'triangle', gain: 0.08, slide: 0.5 }); break;
      case 'spotted': this.tone(1400, 0.1, { type: 'square', gain: 0.1 }); this.tone(1400, 0.1, { type: 'square', gain: 0.1, delay: 0.14 }); break;
      case 'shook': [659, 784, 988, 1319].forEach((f, i) => this.tone(f, 0.12, { type: 'triangle', gain: 0.14, delay: i * 0.05 })); this.hiss(0.25, { freq: 2500, slide: 0.4, gain: 0.06 }); break;
      case 'caught': this.tone(500, 0.4, { type: 'sawtooth', gain: 0.07, slide: 0.4 }); break;
      case 'notice': this.tone(520, 0.09, { type: 'triangle', gain: 0.16, slide: 1.6 }); this.tone(980, 0.12, { type: 'triangle', gain: 0.12, delay: 0.1 }); break;
      case 'phew': this.tone(700, 0.25, { type: 'sine', gain: 0.1, slide: 0.6 }); break;
      case 'bell': [0, 0.35].forEach((d) => { this.tone(1046, 0.9, { type: 'sine', gain: 0.22, delay: d }); this.tone(1568, 0.6, { type: 'sine', gain: 0.08, delay: d }); }); break;
      case 'vote': this.tone(520, 0.08, { type: 'square', gain: 0.08 }); break;
      case 'reveal': this.tone(220, 0.5, { type: 'sawtooth', gain: 0.06, slide: 2 }); this.hiss(0.6, { freq: 600, slide: 4, gain: 0.08 }); break;
      case 'win': [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.2, { type: 'triangle', gain: 0.16, delay: i * 0.11 })); break;
      case 'lose': [392, 349, 311, 262].forEach((f, i) => this.tone(f, 0.3, { type: 'triangle', gain: 0.14, delay: i * 0.18 })); break;
      case 'escape': [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.22, { type: 'square', gain: 0.08, delay: i * 0.09 })); break;
      case 'levelup': [523, 784, 1046, 1318, 1568].forEach((f, i) => this.tone(f, 0.25, { type: 'triangle', gain: 0.17, delay: i * 0.09 })); break;
      case 'boing': this.tone(180, 0.35, { type: 'sine', gain: 0.25, slide: 3.2 }); this.tone(360, 0.2, { type: 'triangle', gain: 0.1, slide: 0.5, delay: 0.18 }); break;
      case 'cheer': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.18, { type: 'square', gain: 0.07, delay: i * 0.07 })); this.hiss(0.6, { freq: 1800, q: 0.6, gain: 0.12, slide: 1.2, delay: 0.2 }); break;
      case 'beep': [880, 1175, 880, 1318].forEach((f, i) => this.tone(f, 0.07, { type: 'square', gain: 0.07, delay: i * 0.09 })); break;
      case 'huh': this.tone(420, 0.14, { type: 'triangle', gain: 0.13, slide: 0.7 }); this.tone(380, 0.22, { type: 'triangle', gain: 0.13, slide: 1.5, delay: 0.15 }); break;
      case 'spin': this.tone(600, 0.3, { type: 'triangle', gain: 0.1, slide: 2.5 }); break;
      case 'achoo': this.tone(700, 0.08, { type: 'triangle', gain: 0.12, slide: 1.4 }); this.hiss(0.25, { freq: 3000, gain: 0.14, slide: 0.4, delay: 0.12 }); break;
      case 'squeak': this.tone(1300, 0.09, { type: 'sine', gain: 0.18, slide: 1.5 }); this.tone(1500, 0.12, { type: 'sine', gain: 0.15, slide: 0.7, delay: 0.1 }); break;
      case 'whoosh': this.hiss(0.22, { freq: 1500, slide: 2.2, gain: 0.08 }); break;
      case 'sparkle': [1568, 2093, 2637].forEach((f, i) => this.tone(f, 0.12, { type: 'sine', gain: 0.08, delay: i * 0.06 })); break;
      case 'van': this.hiss(1.4, { freq: 200, q: 0.7, gain: 0.18, slide: 2 }); this.tone(80, 1.2, { type: 'sawtooth', gain: 0.05, slide: 1.8 }); break;
      default: break;
    }
  }
}
