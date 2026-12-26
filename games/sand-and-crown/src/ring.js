// The Ring: one against one, hands only if you like, first to win two rounds.
import { E, V3, clamp, damp, rand, pick, bump, mood } from './engine.js';
import { W, fire, brazier, sparks, dust, cheer } from './world.js';
import { Fighter, Control } from './combat.js';
import { Game, flatD } from './events.js';
import { STYLES, RIVALS, ORDER4, counter } from './styles.js';
import { circle, crack } from './fx.js';
import { sfx, music } from './audio.js';
const R = 9.5, a = V3(), b = V3(), MOOD = ['day', 'gold', 'dusk', 'day', 'storm', 'dusk', 'storm', 'night', 'gold'];
export class Ring extends Game {
  static pick = 0; static get need() { return ['cassia', RIVALS[Ring.pick].id]; }
  start() {
    const q = this.q = RIVALS[Ring.pick], i = Ring.pick, z = 1 - this.easy * .14; mood(MOOD[i]); music(i > 6 ? 'last' : 'fight'); W.want = .5; const B = this.brawl({ attackers: 3 }); B.sink = false; B.duel = true;
    this.me = B.add(this.cassia({ hp: 110 }), 0, 3.4, Math.PI); this.c = new Control(this.me); this.c.yaw = Math.PI; this.c.dist = 3.7; this.c.h = 1.4; this.c.sh = .8; const x = this.x = B.add(new Fighter(q.id, { weapon: 'gladius', team: 2, hp: q.hp * 1.5 * (.8 + .2 * this.dif) * z, pow: (.5 + i * .035) * this.dif * z, skill: q.skill, speed: 4.4 + i * .06, name: q.n }), 0, -3.4, 0); x.star = 1; x.puppet = true; x.setStyle(q.sty, true); this.me.setStyle(this.g.style?.() || 'storm', true); this.c.lock = x;
    B.bounds = f => { const l = Math.hypot(f.pos.x, f.pos.z); if (l > R) { f.pos.x *= R / l; f.pos.z *= R / l; } }; for (let k = 0; k < 12; k++) { const t = k / 12 * 6.283 + .26; this.things.push(brazier(Math.cos(t) * (R + 1.6), Math.sin(t) * (R + 1.6), k % 4 === 0)); }
    B.onFall = f => this.down(f); this.w = [0, 0]; this.n = 0; this.use = {}; this.t2 = 0; this.st = 'wait'; this.h.set({ pipN: 2, pips: 0 });
  }
  round() {
    this.n++; const B = this.B, f = this.me, x = this.x; for (const [g, z, y] of [[f, 3.4, Math.PI], [x, -3.4, 0]]) { g.hp = g.max; g.stam = 100; g.pos.set(0, 0, z); g.vel.set(0, 0, 0); g.mv.set(0, 0, 0); g.yaw = g.body = g.want = y; g.p.face = {}; g.p.overlay(null); g.set('free', g.idle, { fade: .01 }); g.B = B; g.queue = null; } B.cmb = 0; this.c.yaw = Math.PI; this.c.pitch = .15; this.c.lock = x; x.puppet = true; this.st = this.n === 1 ? 'vs' : 'count'; this.t2 = this.n === 1 ? 2.9 : 1.5;
    if (this.n === 1) { this.h.vs?.(['Cassia', f.sty], [this.q.n, x.sty]); sfx('horn'); sfx('heavy'); B.bark(x, this.q.say, true); } else { this.h.splash?.('Round ' + this.n, this.w[0] === this.w[1] ? 'The last one decides' : '', '#ffd98a'); sfx('bell'); }
  }
  down(f) {
    if (this.st !== 'fight') return; const won = f !== this.me; this.w[won ? 0 : 1]++; this.st = 'ko'; this.t2 = 2.6; this.loser = f; this.x.puppet = true; this.me.mv.set(0, 0, 0); this.x.mv.set(0, 0, 0); this.B.slow(1.0, .16); this.h.splash?.(won ? 'Down!' : 'You are down', '', won ? '#ffd98a' : '#ff8a6a'); sfx('heavy'); sfx('gasp'); cheer(1); bump(.7); crack(f.pos, STYLES[(won ? this.me : this.x).sty].c, 3.4); this.ka = Math.atan2(E.cam.position.x - f.pos.x, E.cam.position.z - f.pos.z);
    if (won && this.w[0] < 2) { const s = Object.entries(this.use).sort((p, q) => q[1] - p[1])[0]?.[0]; this.plan = s && s !== 'sword' && this.q.skill > .35 ? counter(s) : null; }
  }
  step(dt) {
    this.t += dt; const f = this.me, x = this.x, B = this.B; if (this.st === 'wait') this.round(); this.t2 -= dt;
    if (this.st === 'vs' || this.st === 'count') { if (this.t2 < .0) { this.st = 'fight'; x.puppet = false; x.cd = 1; this.h.splash?.('Fight!', '', '#ff8a5a'); sfx('horn'); if (this.plan) { x.setStyle(this.plan, true); circle(x.pos, STYLES[this.plan].c); B.bark(x, pick(['I know your style now', 'My turn to change', 'That will not work twice']), true); this.plan = null; } } }
    else if (this.st === 'fight') { this.c.step(dt, B); this.use[f.sty] = (this.use[f.sty] || 0) + dt; if (this.q.all && x.alive && (this.sw = (this.sw ?? 8) - dt) < 0 && x.st === 'free') { this.sw = rand(7, 11); const n = Math.random() < this.q.skill ? counter(f.sty) : pick(ORDER4.slice(1)); if (n !== x.sty) { x.setStyle(n, true); circle(x.pos, STYLES[n].c); sfx('chain', .7, x.pos); B.bark(x, STYLES[n].n + '!', true); } } }
    else if (this.st === 'ko' && this.t2 < 0) { if (this.w[0] > 1) { this.st = 'end'; f.p.overlay('raise', { again: true }); this.score = 470 + f.hp * 2.2 + (this.w[1] ? 60 : 190) + clamp((120 - this.t) / 120) * 110; this.win(); } else if (this.w[1] > 1) { this.st = 'end'; this.lose(this.q.n + ' took two rounds.'); } else this.round(); }
    B.step(dt); this.bars(); this.h.set({ boss: [this.q.n, x.hp / x.max], pips: this.w[0], sub: this.w[1] ? this.w[1] + ' round lost' : '', count: this.n || 1, countL: 'round', obj: STYLES[x.sty].n });
  }
  cam(dt) {
    const C = E.cam, f = this.me, x = this.x; if (this.st === 'vs' || this.st === 'wait') { const k = clamp(1 - this.t2 / 2.9), s = k < .5 ? -1 : 1, g = s < 0 ? f : x, o = s < 0 ? -1 : 1; const u = (k % .5) * 2; const q = g.p.scale || 1; a.set((1.5 - u * .5) * q, (1.25 + u * .12) * q, g.pos.z + o * 2.3 * q * q); C.position.copy(a); C.lookAt(-.15, 1.42 * q, g.pos.z); C.fov = innerWidth < innerHeight ? 56 : 38; C.updateProjectionMatrix(); E.focus.copy(g.pos); return; }
    if ((this.st === 'ko' || this.st === 'end') && this.loser && !E.calm) { this.ka += dt * .5; const p = this.loser.pos; a.set(p.x + Math.sin(this.ka) * 4.6, 1.5, p.z + Math.cos(this.ka) * 4.6); const m = 1 - Math.exp(-5 * dt); C.position.lerp(a, m); b.copy(p).lerp((this.loser === f ? x : f).pos, .4).y = 1.0; C.lookAt(b); C.fov = damp(C.fov, 48, 4, dt); C.updateProjectionMatrix(); E.focus.copy(p); return; }
    this.c.cam(dt, { extra: clamp(flatD(f.pos, x.pos) * .2, 0, 1.7) });
  }
}
