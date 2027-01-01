// What makes one hop different from another. Bites to spend or save, landings to aim for, gold cheese in risky places, and stars for doing it well.
// Bites: earned by three perfect landings in a row or a gold cheese, spent on a second hop in the air, or thrown to Duchess when she catches up.
import * as T from 'three';
import { S, END, BAG, K, pad, sweet, lands } from './ride.js';
const $ = id => document.getElementById(id), hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const icon = (d, c) => `<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true"><path d="${d}"/></svg>`, BITE = 'M12 2.500a9.500 9.500 0 1 0 9.500 9.500 3.600 3.600 0 0 1-3.700-3.300A3.600 3.600 0 0 1 14 6a3.600 3.600 0 0 1-2-3.500zM8 8.600a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400zm6.500 5a1.900 1.900 0 1 1 0 3.800 1.900 1.900 0 0 1 0-3.800z', GOLD = 'M1.500 13.500 19 4.500q3 2 3.500 6.500h-3.200a2 2 0 0 0-3.800 0H9zM1.500 14.500H22.500V20.500h-4.300a2.200 2.200 0 0 0-4.400 0H1.500z';
export class Depth {
  constructor(world) {
    Object.assign(this, world); this.on = false; this.box = new T.Group(); this.scene.add(this.box); this.clock = 0; this.got = new Set(); this.golds = [];
    const gold = new T.MeshStandardMaterial({ map: this.cheese.map, vertexColors: true, emissive: '#b87400', emissiveIntensity: 1.3, metalness: .5, roughness: .25 });
    const beam = new T.CylinderGeometry(20, 20, 520, 12, 1, true), light = new T.MeshBasicMaterial({ color: '#ffd23a', transparent: true, opacity: .26, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false }); // so it can be seen from far away
    this.shown = [0, 1, 2].map(() => { const g = new T.Group(), m = new T.Mesh(this.geo.CheeseSlice, gold), f = new T.Sprite(this.flare('#ffe14a')); m.scale.setScalar(.8); m.castShadow = true; f.scale.setScalar(330); const ray = new T.Mesh(beam, light); ray.position.y = -260; g.add(m, f, ray); g.ray = ray; g.spin = m; g.visible = false; this.box.add(g); return g; });
    const ring = new T.RingGeometry(.84, 1, 40); ring.rotateX(-Math.PI / 2); this.rings = Array.from({ length: 5 }, () => { const m = new T.Mesh(ring, new T.MeshBasicMaterial({ color: '#ff7a1a', transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.i = -1; m.renderOrder = 2; this.box.add(m); return m; });
    const dot = new T.CircleGeometry(30, 28), rim = new T.RingGeometry(36, 46, 32), flat = o => new T.MeshBasicMaterial({ transparent: true, opacity: o, toneMapped: false, fog: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }); dot.rotateX(-Math.PI / 2); rim.rotateX(-Math.PI / 2);
    this.spot = new T.Group(); this.spot.add(new T.Mesh(dot, flat(.6)), new T.Mesh(rim, flat(.95))); for (const m of this.spot.children) m.renderOrder = 3; this.spot.visible = false; this.box.add(this.spot);
  }
  /** The landing spot: green on the next pad, blue on this one, red over nothing. */
  aim() { const l = this.wantSpot() && S.on < END && (S.was && S.charge > 0 || !S.ground && S.air > .1) ? lands() : null; this.spot.visible = !!l; if (!l) return; this.spot.position.copy(this.at(l.x, l.y, l.z + 4 + this.soft(S.on + (l.on === 1 ? 0 : 1)))); for (const m of this.spot.children) m.material.color.set(['#ff2a1f', '#1f7bff', '#00b84a'][l.on]); }
  /** kind: how the mission is won, which decides how long it will be. */
  open(c, forever) {
    this.on = true; this.box.visible = true; this.forever = forever; this.seed = c.seed; this.got = new Set(); this.golds = []; this.chain = 0; this.best = 0; this.eaten = 0; this.pop = -1; this.popT = 0; BAG.n = 1;
    if (!forever) { const about = c.pads ? c.pads - 1 : c.kind === 'crumbs' ? c.n * 1.6 : c.kind === 'feed' ? c.n * 2 : c.n; for (const f of [.2, .5, .8]) this.place(Math.max(1, Math.round(about * f))); } this.show();
  }
  close() { this.on = this.box.visible = false; }
  place(i) { while (pad(i).small || this.golds.some(g => g.i === i)) i++; const k = this.golds.length, side = k % 3 === 1, s = hash(i, this.seed) < .5 ? -1 : 1, p = pad(i); if (i >= END) return;
    const n = pad(i + 1), w = Math.atan2(n.y - p.y, n.x - p.x), a = side ? p.len * .3 : p.len / 2 + 190, b = side ? s * (p.wide / 2 + 6) : 0, h = side ? p.yaw : w; // up high over a gap, or just past the edge of a pad
    this.golds.push({ i, side, x: p.x + Math.cos(h) * a - Math.sin(p.yaw) * b, y: p.y + Math.sin(h) * a + Math.cos(p.yaw) * b, z: p.top + (side ? 58 : 322) }); }
  gain() { const had = BAG.n; BAG.n = Math.min(K.max, BAG.n + 1); if (BAG.n > had) { this.bump('bites'); } this.show(); return BAG.n > had; }
  bump(id) { const e = $(id); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
  /** He reached a new pad. Gives back extra points. */
  land(perfect) {
    if (!perfect) { this.chain = 0; return 0; } this.chain++; this.best = Math.max(this.best, this.chain); this.pop = S.on; this.popT = 1; this.sfx('tap', .7, 1.1 + .14 * Math.min(6, this.chain)); this.puff(8, 170);
    if (this.chain % 3 === 0) { const more = this.gain(); this.sfx('goal', .3, 1.3); this.word(more ? 'Perfect x' + this.chain + '! +1 bite' : 'Perfect x' + this.chain + '!'); } else this.word(this.chain > 1 ? 'Perfect x' + this.chain + '!' : 'Perfect!'); if (this.chain === 1) this.teach('perfect', 'Right in the middle! Do 3 in a row to earn a bite'); return 1;
  }
  bite() { this.eaten++; this.sfx('hop', .5, 1.5); this.sfx('tap', .6, .8); this.crumbs(); this.puff(10, 150); this.bump('bites'); this.show(); this.learnt('bite'); }
  fell() { this.chain = 0; if (BAG.n) return this.teach('bite', 'Falling? Tap in the air to eat a bite and hop again', true); return false; }
  word(t) { const e = $('wow'); e.textContent = t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
  /** After the ride has moved. Gives back extra points. */
  step(dt) {
    if (!this.on) return 0; let extra = 0; if (this.forever) while ((this.golds.at(-1)?.i ?? 3) < S.on + 10) this.place((this.golds.at(-1)?.i ?? 2) + 5 + Math.floor(hash(this.golds.length, 5) * 4));
    for (const g of this.golds) { if (this.got.has(g.i) || Math.abs(g.i - S.on) > 2) continue; if (Math.hypot(g.x - S.p[0], g.y - S.p[1], g.z - S.p[2]) < (g.side ? 112 : 108)) { this.got.add(g.i); extra += 5; this.sfx('goal', .5, 1.15 + .1 * this.got.size); this.puff(14, 200); this.learnt(g.side ? 'side' : 'high'); const more = this.forever || this.got.size === 3 ? this.gain() : false; this.word(this.forever ? 'Gold! +5' : `Gold ${this.got.size}/3!` + (more ? ' +1 bite' : '')); this.bump('golds'); this.show(); }
      else if (g.i - S.on === 1 || g.i === S.on) this.teach(g.side ? 'side' : 'high', g.side ? 'Gold cheese! It hangs off the edge, so lean out carefully' : 'Gold cheese! Stop at the edge, hold your hop and jump high'); }
    return extra;
  }
  stars() { return 1 | (this.got.size >= 3 ? 2 : 0) | (BAG.n >= K.max ? 4 : 0); }
  show() { const row = (n, m, d, c) => Array.from({ length: m }, (_, i) => icon(d, c + (i < n ? ' has' : ''))).join(''); $('bites').innerHTML = row(BAG.n, K.max, BITE, 'b'); $('bites').setAttribute('aria-label', `${BAG.n} bites`); $('golds').innerHTML = this.forever ? '' : row(this.got.size, 3, GOLD, 'g'); $('golds').setAttribute('aria-label', this.forever ? '' : `${this.got.size} of 3 gold`); }
  draw(dt) {
    if (!this.on) return; this.aim(); this.clock += dt; this.popT = Math.max(0, this.popT - dt * 1.8); if (this.lastN !== BAG.n || this.lastM !== K.max) { this.lastN = BAG.n; this.lastM = K.max; this.show(); }
    const next = this.golds.filter(g => !this.got.has(g.i) && g.i >= S.on - 1 && g.i < S.on + 10).slice(0, 3); this.shown.forEach((m, k) => { const g = next[k]; m.visible = !!g; if (!g) return; m.position.copy(this.at(g.x, g.y, g.z - 20 + 9 * Math.sin(this.clock * 2.6 + g.i))); m.ray.visible = !g.side; m.spin.rotation.set(.25, this.clock * 2.6 + k, 0); });
    this.rings.forEach((m, k) => { const i = S.on + k; if (i > END || i < 1) { m.visible = false; return; } const p = pad(i), [a, b] = sweet(p), hot = i === this.pop ? this.popT : 0; m.visible = i > S.on || hot > 0; m.position.copy(this.at(p.x, p.y, p.top + 2 + this.soft(i))); m.rotation.y = -p.yaw; m.scale.set(b * (1 + .5 * (1 - hot) * (hot ? 1 : 0)), 1, a * (1 + .5 * (1 - hot) * (hot ? 1 : 0))); m.material.color.set(hot ? '#ffe14a' : '#ff7a1a'); m.material.opacity = hot || (i === S.on + 1 ? .85 : .5); });
  }
}
