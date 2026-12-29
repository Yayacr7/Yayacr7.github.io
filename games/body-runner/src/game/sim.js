// The rules of the run. Fixed 60 Hz steps, no graphics, no clock of its own: same inputs, same run.
import { STRETCHES, FINISH, SLIPPERY_AT } from './level1.js';
export const DT = 1 / 60, MAX_O2 = 6;
export const TUNE = { leak: 9, leakDraft: 16, surgeOn: 15, surgeOff: 5, surgeFade: 1.15, window: .17, perfect: .085, steer: 46, drag: 5.2, reachCell: 2.7, reachO2: 1.5, bodyR: .62, coolOff: .32 };
export class Sim {
  constructor(path, level, { easy = false } = {}) {
    this.path = path; this.easy = easy; this.level = level.map(e => ({ ...e })); this.t = 0; this.s = 6; this.x = 0; this.y = -1; this.vx = 0; this.vy = 0; this.surge = 0; this.slow = 0; this.safe = 0; this.cool = 0;
    this.o2 = []; this.fed = 0; this.total = level.filter(e => e.type === 'cell').length; this.chain = 0; this.best = 0; this.hits = 0; this.dropped = 0; this.names = []; this.phase = 0; this.beatN = 0; this.period = STRETCHES[0].beat; this.stretch = 0; this.events = []; this.done = false; this.hold = false; this.draft = 0; this.speed = STRETCHES[0].speed; this.first = 0; this.cells = [];
  }
  emit(type, o = {}) { this.events.push({ type, ...o }); }
  take() { const e = this.events; this.events = []; return e; }
  /** signed distance in seconds to the nearest beat */
  off() { const p = this.phase; return (p < .5 ? p : p - 1) * this.period; }
  valveOpen(e) { const p = (this.phase + 1) % 1; return p < .62; }
  /** input: {x,y} wanted direction -1..1, or {tx,ty} a wanted place in the vessel; surge: pressed this step */
  step(inp) {
    if (this.done) return; const T = TUNE, dt = DT; this.t += dt;
    this.phase += dt / this.period; if (this.phase >= 1) { this.phase -= 1; this.beatN++; this.emit('beat'); if (this.missed && --this.missed === 0) this.chain = 0; }
    while (this.stretch + 1 < STRETCHES.length && this.s >= STRETCHES[this.stretch + 1].s) { this.stretch++; this.emit('stretch', { i: this.stretch }); }
    const st = STRETCHES[this.stretch]; this.period += (st.beat - this.period) * .01; this.cool -= dt; this.safe -= dt; this.slow = Math.max(0, this.slow - dt);
    if (inp.surge && this.cool <= 0 && !this.hold) {
      const o = Math.abs(this.off()); this.cool = T.coolOff;
      if (o < T.window * (this.easy ? 1.4 : 1)) { const perfect = o < T.perfect; this.chain++; this.best = Math.max(this.best, this.chain); this.surge = Math.max(this.surge, T.surgeOn + Math.min(6, this.chain * .8) + (perfect ? 2 : 0)); this.missed = 4; this.emit('ride', { perfect, chain: this.chain }); }
      else { this.chain = 0; this.surge = Math.max(this.surge, T.surgeOff); this.emit('offbeat', { early: this.off() < 0 }); }
    }
    this.surge = Math.max(0, this.surge - this.surge * dt / T.surgeFade * 1.6 - dt * .8);
    const want = (st.speed + this.surge + this.draft * 4) * (this.slow > 0 ? .4 : 1); this.speed += (want - this.speed) * Math.min(1, dt * 4.5);
    // steering
    let ax, ay; if (inp.tx !== undefined) { ax = Math.max(-1, Math.min(1, (inp.tx - this.x) * .55 - this.vx * .06)); ay = Math.max(-1, Math.min(1, (inp.ty - this.y) * .55 - this.vy * .06)); } else { ax = inp.x || 0; ay = inp.y || 0; }
    const m = Math.hypot(ax, ay); if (m > 1) { ax /= m; ay /= m; }
    this.vx += (ax * T.steer - this.vx * T.drag) * dt; this.vy += (ay * T.steer - this.vy * T.drag) * dt; this.x += this.vx * dt; this.y += this.vy * dt;
    const lim = Math.max(.4, this.path.radius(this.s) * .93 - T.bodyR - .25), r = Math.hypot(this.x, this.y);
    if (r > lim) { const nx = this.x / r, ny = this.y / r, vn = this.vx * nx + this.vy * ny; this.x = nx * lim; this.y = ny * lim; if (vn > 0) { this.vx -= nx * vn * 1.25; this.vy -= ny * vn * 1.25; if (vn > 5) this.emit('scrape', { v: vn }); } }
    let ds = this.speed * dt; this.waiting = false;
    for (const e of this.level) {   // things that move or block
      const d = e.s - this.s; if (d < -30) continue; if (d > 140) break;
      if (e.type === 'white') { e.s += e.v * dt * (d < 90 ? 1 : 0); e.a += dt * .16; }
      if (e.type === 'germ' && !e.gone) { const a = e.a + Math.sin(this.t * 1.3 + e.ph) * .5, q = this.path.radius(e.s) * (.42 + .22 * Math.sin(this.t * .9 + e.ph * 2)); e.x = Math.cos(a) * q; e.y = Math.sin(a) * q; e.s += dt * 3; }
      if (e.type === 'valve' && !e.passed) { if (d < 1.1 + ds && d > -.5) { if (!this.valveOpen(e)) { ds = Math.min(ds, Math.max(0, d - 1.1)); this.waiting = true; if (!e.knock) { e.knock = true; this.emit('gate', { e }); } } } if (d <= .2) { e.passed = true; this.emit('through', { e }); } }
    }
    const s0 = this.s; this.s += ds;
    // oxygen slips away: that is the whole point of Bit in this chapter
    for (let i = this.o2.length - 1; i >= 0; i--) { this.o2[i] -= dt / (this.draft > .5 ? T.leakDraft : this.easy ? T.leak * 1.5 : T.leak); if (this.o2[i] <= 0 && !this.hold) { this.o2.splice(i, 1); this.dropped++; this.emit('slip'); } }
    for (const e of this.level) {
      const d = e.s - this.s; if (d < -14) continue; if (d > 14) break;
      if (e.type === 'o2' && !e.got) { const c = Math.hypot(e.x - this.x, e.y - this.y); if (e.s >= s0 - 1.2 && e.s <= this.s + 1.2 && c < T.reachO2) { if (this.o2.length < MAX_O2) { e.got = true; this.o2.push(1); this.emit('o2', { e, n: this.o2.length }); } } }
      else if (e.type === 'cell' && !e.fed) { const R = this.path.radius(e.s), cx = Math.cos(e.a) * R * .9, cy = Math.sin(e.a) * R * .9; if (Math.abs(d) < 2.2 && Math.hypot(cx - this.x, cy - this.y) < T.reachCell + (this.easy ? .8 : 0)) { if (this.o2.length) { this.o2.sort((a, b) => a - b).shift(); e.fed = true; this.fed++; this.names.push(e.name); this.emit('fed', { e }); } else if (!e.asked) { e.asked = true; this.emit('empty', { e }); } } }
      else if (this.safe <= 0 && !this.hold) {
        if (e.type === 'plaque') { const R = this.path.radius(e.s), px = Math.cos(e.a) * R, py = Math.sin(e.a) * R; if (Math.abs(d) < 2.6 * e.size && Math.hypot((px - this.x), (py - this.y)) < 2.9 * e.size * Math.sqrt(1 - (d / (3.6 * e.size)) ** 2)) this.hit(e, px, py); }
        else if (e.type === 'white') { const R = this.path.radius(e.s) - 2.3, px = Math.cos(e.a) * R, py = Math.sin(e.a) * R; if (Math.hypot(d, px - this.x, py - this.y) < 2.9) this.hit(e, px, py); }
        else if (e.type === 'germ' && !e.gone && Math.hypot(d, e.x - this.x, e.y - this.y) < 1.45) { if (this.surge > 9) { e.gone = true; this.emit('bonk', { e }); } else { this.hit(e, e.x, e.y, true); e.gone = this.o2.length > 0; } }
      }
    }
    if (!this.slippery && this.s >= SLIPPERY_AT) { this.slippery = true; this.emit('slippery'); }
    if (this.s >= FINISH) { this.done = true; this.emit('done'); }
  }
  hit(e, px, py, thief) {
    this.hits++; this.safe = 1.6; this.slow = .55; this.surge = 0; this.chain = 0; const d = Math.hypot(this.x - px, this.y - py) || 1; this.vx += (this.x - px) / d * 11; this.vy += (this.y - py) / d * 11; const n = Math.min(this.o2.length, thief ? 1 : 2); this.o2.splice(0, n); this.dropped += n; this.emit('hit', { e, lost: n });
  }
  grade() { const f = this.fed / this.total; return f >= .95 ? 3 : f >= .6 ? 2 : f >= .25 ? 1 : 0; }
}
