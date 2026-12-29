// The thing to do in each mission: pick up cheese, beat the clock, outrun Duchess, race somebody, drop nothing, or feed the rats. The hopping never changes.
import * as T from 'three';
import { S, END, BAG, pad } from './ride.js';
import { Actor } from './cast.js';
const $ = id => document.getElementById(id), rad = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const SPOTS = { crumbs: [1, 3, 4, 6, 0], feed: [1, 3, 4, 0] }; // which pads of every eight have something on them
const TINTS = [null, 'd9d2ff', 'ffd9b8', 'c9d6e6', 'fff0c8'];
export class Missions {
  constructor(world) {
    Object.assign(this, world); this.c = null; this.box = new T.Group(); this.scene.add(this.box);
    this.bits = Array.from({ length: 9 }, () => { const g = new T.Group(), m = new T.Mesh(this.geo.CheeseSlice, this.cheese), f = new T.Sprite(this.flare('#ffc648')); m.scale.setScalar(.62); m.castShadow = true; f.scale.setScalar(210); g.add(m, f); g.spin = m; g.i = -1; g.visible = false; this.box.add(g); return g; });
    this.rats = Array.from({ length: 6 }, (_, k) => { const a = new Actor(this.kit, k % 3 === 2 ? 'nonna' : 'pip', { scale: k % 3 === 2 ? 1.1 : .92, tint: TINTS[k % 5], shadow: true }), m = new T.Mesh(this.geo.CheeseSlice, this.cheese); m.scale.setScalar(.34); a.gift = m; a.i = -1; a.group.visible = m.visible = false; this.box.add(a.group, m); return a; });
    this.rivals = {}; this.load = {};
  }
  rival(who) { return this.rivals[who] ||= (() => { const a = new Actor(this.kit, who, { scale: who === 'sal' ? 1.5 : 1.15, shadow: true }); this.box.add(a.group); return a; })(); }
  /** Begin a mission. Better riders get faster rivals; every failed try makes the clock and the rivals a little kinder. */
  open(c, tries = 0, skill = .35) {
    this.close(); this.c = c; if (!c) return; const kind = Math.min(4, tries); this.box.visible = true; this.got = new Set(); this.n = 0; this.going = false; this.t = c.sec ? Math.round(c.sec * (1 + .15 * kind) * (c.fixed ? 1 : 1 - .5 * Math.max(0, skill - .35))) : 0; this.pace = (c.pace || 0) * (1 - .08 * kind) * (1 + .9 * (skill - .35)); this.falls = 0; this.hops = 0; this.along = [0]; this.last = -1; this.over = false; this.eat = 0; this.want = (c.n || 0) + (c.kind === 'careful' ? Math.min(3, tries) : 0);
    this.r = c.kind === 'chase' ? -1000 : c.kind === 'race' ? 120 : 0; this.foe = c.kind === 'chase' ? this.rival('duchess') : c.kind === 'race' ? this.rival(c.who) : null; if (this.foe) { this.foe.free(); this.foe.group.visible = true; this.foe.play('Idle', 0); }
    if (c.carry) { this.pack = this.load[c.carry] ||= (() => { const m = new T.Mesh(this.geo[c.carry], this.city); m.scale.setScalar(.36); m.castShadow = true; this.box.add(m); return m; })(); this.pack.visible = true; }
    this.show();
  }
  /** The goal in words, with the clock he really gets. */
  goal() { return this.c.goal.replace('{s}', this.t); }
  close() { this.c = null; this.box.visible = false; for (const b of this.bits) { b.i = -1; b.visible = false; } for (const a of this.rats) { a.i = -1; a.group.visible = a.gift.visible = false; } for (const w in this.rivals) this.rivals[w].group.visible = false; for (const w in this.load) this.load[w].visible = false; this.foe = this.pack = null; }
  /** Is there something on pad i, and where? */
  thing(i) {
    const c = this.c, s = c && SPOTS[c.kind]; if (!s || i < 2 || !s.includes(i % 8)) return null; const p = pad(i), feed = c.kind === 'feed'; if (feed && p.small) return null; const side = hash(i, c.seed) < .5 ? -1 : 1, off = side * p.wide * (feed ? .36 : p.small ? .06 : .1 + .16 * hash(i, 3)), on = feed ? p.len * .12 : 0;
    return [p.x - Math.sin(p.yaw) * off + Math.cos(p.yaw) * on, p.y + Math.cos(p.yaw) * off + Math.sin(p.yaw) * on, p.top, side, p.yaw];
  }
  aim(i) { // steering help leans toward the cheese: first the bit on this pad, then the one on the next
    if (this.c?.kind !== 'crumbs') return null; const q = !this.got.has(S.on) && this.thing(S.on); if (q && (q[0] - S.p[0]) * Math.cos(q[4]) + (q[1] - S.p[1]) * Math.sin(q[4]) > 50) return q; return this.got.has(i) ? null : this.thing(i); }
  /** How far along the course, in centimetres, the middle of pad i is. */
  dist(i) { const a = this.along; while (a.length <= i) { const k = a.length, p = pad(k), q = pad(k - 1); a.push(a[k - 1] + Math.hypot(p.x - q.x, p.y - q.y)); } return a[i]; }
  me() { const p = pad(S.on), d = (S.p[0] - p.x) * Math.cos(p.yaw) + (S.p[1] - p.y) * Math.sin(p.yaw); return this.dist(S.on) + d; }
  /** 0 to 1, how much of the mission is done. */
  far() { const c = this.c; if (!c) return 0; return clamp(c.n && c.kind !== 'careful' ? (c.kind === 'streak' ? this.hops / this.want : this.n / c.n) : S.on / END, 0, 1); }
  /** One moment of the mission. Gives back 'win', or why it was lost. */
  step(dt, waiting, falls, hops) {
    const c = this.c; if (!c || this.over) return ''; if (!waiting || S.on > 0) this.going = true; const fell = falls > this.falls; this.falls = falls; this.hops = hops; let end = '';
    if (c.kind === 'crumbs') { for (const b of this.bits) if (b.i >= 0 && !this.got.has(b.i) && Math.hypot(b.at[0] - S.p[0], b.at[1] - S.p[1]) < 118 && Math.abs(b.at[2] + 60 - S.p[2]) < 150) this.take(b); if (this.n >= c.n && S.ground) end = 'win'; }
    else if (c.kind === 'feed') { if (S.ground && this.thing(S.on) && !this.got.has(S.on)) this.take(this.rats.find(a => a.i === S.on)); if (this.n >= c.n && S.ground) end = 'win'; }
    else if (c.kind === 'streak') { if (fell && falls % 3 === 0) this.want = Math.max(3, this.want - 1); if (hops >= this.want && S.ground) end = 'win'; }
    else if (S.on >= END && S.ground) end = 'win';
    if (this.going && !end) {
      if (c.kind === 'time' && (this.t -= dt) <= 0) end = c.c === 4 ? 'The sun beat you. One more try!' : 'Too slow. One more try!';
      if (c.kind === 'careful' && falls >= this.want) end = c.carry ? 'It\'s soup now. One more try!' : 'Shredded. One more try!';
      if (this.foe) {
        const me = this.me(), gap = me - this.r, chase = c.kind === 'chase';
        if (fell) this.r = chase ? Math.min(this.r, me - 640) : this.r; // a fall is bad enough without a cat on top of it
        if (this.eat > 0) this.eat -= dt; else this.r += dt * (gap > (chase ? 640 : 430) ? Math.max(this.pace, 860) : !chase && gap < -450 ? this.pace * .6 : this.pace); // never far behind, never hopelessly ahead
        if (chase && this.r > me - 95 && !waiting) { if (BAG.n > 0) { BAG.n--; this.eat = 1.7; this.r = me - 130; this.threw?.(); } else end = 'Got you. One more try!'; } // a bite buys time: she stops to eat it if (chase && waiting) this.r = Math.min(this.r, me - 260);
        if (!chase && this.r >= this.dist(END)) end = (c.who === 'sal' ? 'Sal' : 'Duchess') + ' got there first. One more try!';
      }
    }
    if (end) this.over = end; this.show(); return end;
  }
  take(b) { if (!b) return; this.got.add(b.i); this.n++; this.sfx('tap', .8, 1 + .05 * this.n); this.sfx('goal', .22, 1.25 + .04 * this.n); this.puff(6, 120); b.gone = .001; const h = $('hops'); h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); }
  show() { // the number at the top of the screen
    const c = this.c; if (!c) return; const s = Math.max(0, Math.ceil(this.t)), left = Math.max(0, this.want - this.falls), k = c.kind; let big, small = '', word = false;
    if (k === 'crumbs') { big = `${this.n}/${c.n}`; small = 'cheese'; } else if (k === 'feed') { big = `${this.n}/${c.n}`; small = 'rats fed'; } else if (k === 'streak') { big = `${Math.min(this.hops, this.want)}/${this.want}`; small = 'in a row'; }
    else if (k === 'time') { big = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; } else if (k === 'careful') { big = left; small = left === 1 ? 'fall left' : 'falls left'; }
    else if (k === 'chase') { const g = this.me() - this.r; big = this.eat > 0 ? 'Munch!' : g < 330 ? 'Go!' : g < 620 ? 'She\'s close' : 'Keep going'; word = true; } else if (k === 'race') { big = this.me() > this.r ? 'You\'re first' : (c.who === 'sal' ? 'Sal' : 'Duchess') + '\'s first'; word = true; } else { big = this.hops; small = 'hops'; }
    if (this.over && this.foe) { big = this.over === 'win' ? (k === 'chase' ? 'Safe!' : 'You won!') : k === 'chase' ? 'Caught!' : 'Too late!'; word = true; } const key = big + small; if (key !== this.last) { this.last = key; const e = $('num'); e.textContent = big; e.className = (word ? 'word' : '') + (k === 'time' && s <= 8 || big === 'Go!' ? ' hurry' : ''); $('best').textContent = small; }
    const r = $('road'), total = this.foe ? this.dist(END) : 1; r.classList.toggle('duel', !!this.foe); r.style.setProperty('--p', this.foe ? clamp(this.me() / total, 0, 1) : this.far()); if (this.foe) { r.style.setProperty('--r', clamp(this.r / total, 0, 1)); r.style.setProperty('--rc', c.kind === 'race' && c.who === 'sal' ? '#4a7f9a' : '#3d8a2e'); }
  }
  draw(dt, down) {
    const c = this.c; if (!c) return; this.clock = (this.clock || 0) + dt; const near = i => i >= S.on - 1 && i < S.on + 9;
    if (c.kind === 'crumbs' || c.kind === 'feed') {
      const pool = c.kind === 'feed' ? this.rats : this.bits, hide = b => { b.i = -1; b.gone = 0; (b.group || b).visible = false; if (b.gift) b.gift.visible = false; };
      for (const b of pool) if (b.i >= 0 && (!near(b.i) || (b.gone > .35 && !b.group))) hide(b);
      for (let i = Math.max(2, S.on - 1); i < S.on + 9; i++) { const q = this.thing(i); if (!q || pool.some(b => b.i === i) || (this.got.has(i) && !pool[0].group)) continue; const b = pool.find(b => b.i < 0); if (!b) break; b.i = i; b.at = q; b.gone = this.got.has(i) ? 1 : 0; const o = b.group || b; o.visible = true; o.position.copy(this.at(q[0], q[1], q[2])); if (b.group) { b.free(); b.group.rotation.y = Math.PI - (q[4] + Math.PI - q[3] * .5); b.play(b.gone ? 'Cheer' : 'Look', 0); b.gift.position.copy(this.at(q[0] - 40 * Math.cos(q[4]), q[1] - 40 * Math.sin(q[4]) - q[3] * 14, q[2])); b.gift.visible = !!b.gone; } }
      for (const b of pool) if (b.i >= 0) { if (b.gone) b.gone += dt; if (b.group) { if (b.gone) { b.play('Cheer', .15); b.gift.visible = true; b.gift.scale.setScalar(.34 * Math.min(1, b.gone * 5)); } b.update(dt); } else { const k = b.gone ? Math.max(.01, 1 - b.gone * 3) : 1; b.position.y = b.at[2] + 58 + 9 * Math.sin(this.clock * 3 + b.i) + (b.gone ? b.gone * 260 : 0); b.spin.rotation.y = this.clock * 2.2 + b.i; b.scale.setScalar(k); } }
    }
    if (this.foe && this.over && this.over !== 'win' && c.kind === 'chase') this.r = Math.min(this.me() + 95, this.r + dt * 420); // she lands right beside him
    if (this.foe) { // Duchess runs on the pads, Sal flies just above them
      const a = this.foe, sal = a.model === 'sal'; let i = Math.max(0, S.on - 6); while (i < END && this.dist(i + 1) <= this.r) i++; const p = pad(i), n = pad(Math.min(END, i + 1)), d = this.r - this.dist(i), span = Math.max(1, this.dist(Math.min(END, i + 1)) - this.dist(i)), k = clamp(d / span, i ? 0 : -1, 1), a0 = p.len / 2 / span, a1 = 1 - n.len / 2 / span, u = clamp((k - a0) / Math.max(.05, a1 - a0), 0, 1), jump = i < END ? 4 * u * (1 - u) : 0, side = sal ? 105 : -Math.min(p.wide, n.wide) * .2;
      const yaw = Math.atan2(n.y - p.y, n.x - p.x) || p.yaw, x = p.x + (n.x - p.x) * k - Math.sin(yaw) * side, y = p.y + (n.y - p.y) * k + Math.cos(yaw) * side, z = p.top + (n.top - p.top) * u + (sal ? 135 + 12 * Math.sin(this.clock * 4) + 30 * jump : 95 * jump), run = this.going && !this.over;
      a.group.position.copy(this.at(x, y, z)); a.group.rotation.y = Math.PI - yaw; const eating = this.eat > 0; a.play(sal ? 'Flap' : run && !eating ? 'Prowl' : 'Idle', .2); a.update(dt * (sal ? 1.2 : run && !eating ? 2.6 : 1));
    }
    if (this.pack) { const h = this.v ||= new T.Vector3(); this.head.updateWorldMatrix(true, false); this.head.getWorldPosition(h); this.pack.visible = true; this.pack.position.set(h.x, h.y + (down ? 40 : 34) + Math.sin(this.clock * 9), h.z); this.pack.rotation.set(.05 * Math.sin(this.clock * 7), -S.heading + .3, .05 * Math.cos(this.clock * 6)); }
  }
}
