// Caper Crew sound: small synthesized cues, no audio files to download.
export class Sound {
  constructor() {
    this.ctx = null;
    this.volume = 0.7;
    this.hostMuted = false;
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
      case 'caught': this.tone(500, 0.4, { type: 'sawtooth', gain: 0.07, slide: 0.4 }); break;
      case 'bell': [0, 0.35].forEach((d) => { this.tone(1046, 0.9, { type: 'sine', gain: 0.22, delay: d }); this.tone(1568, 0.6, { type: 'sine', gain: 0.08, delay: d }); }); break;
      case 'vote': this.tone(520, 0.08, { type: 'square', gain: 0.08 }); break;
      case 'reveal': this.tone(220, 0.5, { type: 'sawtooth', gain: 0.06, slide: 2 }); this.hiss(0.6, { freq: 600, slide: 4, gain: 0.08 }); break;
      case 'win': [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.2, { type: 'triangle', gain: 0.16, delay: i * 0.11 })); break;
      case 'lose': [392, 349, 311, 262].forEach((f, i) => this.tone(f, 0.3, { type: 'triangle', gain: 0.14, delay: i * 0.18 })); break;
      case 'escape': [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.22, { type: 'square', gain: 0.08, delay: i * 0.09 })); break;
      case 'levelup': [523, 784, 1046, 1318, 1568].forEach((f, i) => this.tone(f, 0.25, { type: 'triangle', gain: 0.17, delay: i * 0.09 })); break;
      case 'van': this.hiss(1.4, { freq: 200, q: 0.7, gain: 0.18, slide: 2 }); this.tone(80, 1.2, { type: 'sawtooth', gain: 0.05, slide: 1.8 }); break;
      default: break;
    }
  }
}
