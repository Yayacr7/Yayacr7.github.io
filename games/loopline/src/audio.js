// Loopline sound: small synthesized cues, no audio files to download.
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
      case 'plateDown': this.tone(520, 0.09, { type: 'square', gain: 0.12 }); this.tone(780, 0.12, { type: 'sine', gain: 0.15, delay: 0.03 }); break;
      case 'plateUp': this.tone(420, 0.08, { type: 'square', gain: 0.08, slide: 0.7 }); break;
      case 'doorOpen': this.hiss(0.35, { freq: 500, slide: 2.5, gain: 0.18 }); break;
      case 'doorClose': this.hiss(0.3, { freq: 1100, slide: 0.4, gain: 0.18 }); this.tone(90, 0.15, { type: 'sine', gain: 0.25, delay: 0.25 }); break;
      case 'laserOff': this.tone(900, 0.25, { type: 'sawtooth', gain: 0.07, slide: 0.2 }); break;
      case 'laserOn': this.tone(200, 0.2, { type: 'sawtooth', gain: 0.06, slide: 4 }); break;
      case 'pickup': [880, 1175, 1568].forEach((f, i) => this.tone(f, 0.18, { type: 'triangle', gain: 0.18, delay: i * 0.06 })); break;
      case 'alarm': for (let i = 0; i < 4; i++) { this.tone(880, 0.12, { type: 'square', gain: 0.12, delay: i * 0.24 }); this.tone(660, 0.12, { type: 'square', gain: 0.12, delay: i * 0.24 + 0.12 }); } break;
      case 'offScript': this.tone(300, 0.3, { type: 'sawtooth', gain: 0.09, slide: 0.5 }); this.hiss(0.2, { freq: 3000, gain: 0.06 }); break;
      case 'rewind': this.hiss(0.6, { freq: 3500, q: 2, slide: 0.15, gain: 0.16 }); this.tone(1400, 0.6, { type: 'sine', gain: 0.08, slide: 0.25 }); break;
      case 'tick': this.tone(1320, 0.05, { type: 'square', gain: 0.06 }); break;
      case 'start': this.tone(660, 0.08, { type: 'triangle', gain: 0.15 }); this.tone(990, 0.12, { type: 'triangle', gain: 0.15, delay: 0.07 }); break;
      case 'win': [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.4, { type: 'triangle', gain: 0.16, delay: i * 0.09 })); this.hiss(0.8, { freq: 6000, gain: 0.05, delay: 0.3 }); break;
      case 'ui': this.tone(740, 0.05, { type: 'triangle', gain: 0.1 }); break;
      case 'undo': this.tone(600, 0.15, { type: 'sine', gain: 0.12, slide: 0.5 }); break;
      default: break;
    }
  }
}
