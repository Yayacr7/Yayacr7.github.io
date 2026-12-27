// Ansel Crane. The brain is the tested rule set; this file gives it eyes, legs, a route and a temper.
import * as T from 'three/webgpu';
import { Brain, CraneFight, FIGHT } from './rules.js';
import * as poses from './poses.js';
import { clamp01 } from './memory.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), a = V(), b = V(), UP = V(0, 1, 0), HALF = Math.cos(70 * Math.PI / 180), turnTo = (p, q, k) => p + Math.atan2(Math.sin(q - p), Math.cos(q - p)) * k;
export class Hunter {
  constructor(game) { this.game = game; this.body = game.person('CRANE'); this.p = V(); this.v = V(); this.yaw = 0; this.phase = 0; this.habit = { hide: 0, inside: 0, up: 0 }; this.on(false); }
  on(yes, p, chase = false) { this.brain = new Brain(); this.fight = new CraneFight(); this.brain.allowed = yes; this.path = null; this.next = 0; this.goal = V(); this.last = null; this.height = 0; this.hit = 0; this.tried = []; this.aloft = 0; this.combo = 0; if (yes) { this.p.copy(p); this.goal.copy(p); this.last = p.clone(); this.brain.go(chase ? 'chase' : 'search'); if (chase) this.brain.suspicion = 1; } this.was = this.brain.state; }
  get active() { return this.brain.state !== 'away' && !this.paused; }
  near(d) { return this.active && this.p.distanceTo(this.game.player.p) < d; }
  /** He sees far into remembered light, and hardly at all into the dark. That is why he turned the city off. */
  sees(pl) { const eye = a.copy(this.p).setY(this.p.y + 1.68), to = b.copy(pl.p).setY(pl.p.y + (pl.crouched ? .8 : 1.35)).sub(eye), d = to.length(), lit = this.game.stage.memory.at([pl.p.x, pl.p.y + 1, pl.p.z]), range = (12 + 30 * lit + (this.game.stage.world.torch?.on ? 10 : 0)) * (pl.crouched ? .7 : 1); if (d > range) return false; if (d > 2.5 && (to.x * Math.cos(this.yaw) - to.z * Math.sin(this.yaw)) / Math.hypot(to.x, to.z) < HALF) return false; return this.game.stage.world.clear(eye, V().addVectors(eye, to)); }
  /** Running feet and hard landings carry; a crouched man in the dark makes no sound. */
  hear(p, far) {
    if (!this.active || this.fight.down || this.brain.state === 'chase' || this.paused) return; const d = this.p.distanceTo(p); if (d > far || this.heard > this.game.time) return; this.heard = this.game.time + 1.4; const miss = d * .22, r = this.game.rand;
    this.last = V(p.x + (r() - .5) * miss, p.y, p.z + (r() - .5) * miss); this.goal.copy(this.last); this.tried = []; this.hunt = 3; this.brain.suspicion = Math.min(.95, this.brain.suspicion + .22); if (this.brain.state === 'search') this.brain.t = 0; this.game.bark('hunter_curious', 'CRANE');
  }
  go(where, speed, dt) {
    const g = this.game; this.next -= dt; if (this.next <= 0) { this.next = .45; const w = g.nav.path([this.p.x, this.p.y, this.p.z], [where.x, where.y, where.z]); this.path = w ? w.slice(1) : null; this.stuck = !w; if (w) { let k = 0; while (k < Math.min(this.path.length - 1, 6) && Math.abs(this.path[k + 1][1] - this.p.y) < .1 && g.stage.world.clear(a.copy(this.p).setY(this.p.y + .8), b.set(...this.path[k + 1]).setY(this.p.y + .8))) k++; this.path.splice(0, k); } }
    let to = null; while (this.path?.length) { to = b.set(...this.path[0]).sub(this.p); if (Math.hypot(to.x, to.z) < .35) { this.path.shift(); to = null; } else break; }
    const d = to ? Math.hypot(to.x, to.z) : 0, k = 1 - Math.exp(-dt * 7); this.v.x += ((to ? to.x / d * speed : 0) - this.v.x) * k; this.v.z += ((to ? to.z / d * speed : 0) - this.v.z) * k;
  }
  receive(power, heavy, from) {
    if (this.fight.down) return false; const down = this.fight.receive(power, heavy), g = this.game; this.hit = heavy ? 1 : .6; a.subVectors(this.p, from).setY(0).normalize(); this.v.addScaledVector(a, down ? 7 : heavy ? 4.2 : 1.8); this.brain.suspicion = 1; this.brain.lost = 0; this.last = from.clone(); g.audio?.play(down ? 'fight_down' : heavy ? 'fight_heavy' : 'fight_hit'); if (down) { g.word('RUN', 1.1); this.brain.go('search'); this.goal.copy(this.p); } return down;
  }
  update(dt, newSurge) {
    const g = this.game, pl = g.player, B = this.brain, m = g.stage.memory, F = this.fight, far = this.p.distanceTo(pl.p); this.seen = this.active && !F.down && this.sees(pl); this.hit = Math.max(0, this.hit - dt * 3);
    if (this.active && F.advance(dt, far, this.seen && B.state === 'chase' && (g.ink.open < 2 || F.state !== 'ready' || F.t > .45)) ) { a.subVectors(pl.p, this.p); if (far < FIGHT.craneReach && (a.x * Math.cos(this.yaw) - a.z * Math.sin(this.yaw)) / Math.max(far, .1) > .3) g.craneBlow(FIGHT.cranePower * (this.combo ? .6 : 1), this.p); else g.audio?.play('fight_miss');
      // He learns: once you have beaten him down he follows a missed blow with a quick second one.
      if (!this.combo && far < 3.4 && F.most > 100 && g.rand() < .55) { this.combo = 1; F.t = FIGHT.recover - .30; } else this.combo = 0; }
    if (this.combo && F.state === 'ready' && far < FIGHT.craneReach && this.seen) { F.go('windup'); F.t = FIGHT.windup * .42; }
    if (F.down) { this.v.multiplyScalar(Math.exp(-dt * 5)); this.walk(dt); this.pose(dt); return; }
    B.advance({ dt, stage: m.alert.stage, sees: this.seen, hidden: pl.hidden, indoors: pl.feetRoom >= 0, newSurge, distance: far, broken: pl.fight.guard <= 0, toGoal: Math.hypot(this.p.x - this.goal.x, this.p.z - this.goal.z) }); this.seen &&= !(pl.hidden && far > 3); if (this.seen) this.last = pl.p.clone();
    // A roof is a head start, not a hiding place.
    if (B.state === 'chase' && this.aloft > 5 - Math.min(2, this.habit.up) && B.sinceAmbush > 14 && far > 5) { this.aloft = 0; B.go('ambush'); B.sinceAmbush = 0; }
    const fresh = B.state !== this.was, before = this.was; this.was = B.state;
    if (B.state === 'investigate') { if (fresh) { this.goal.set(...(m.lastSurge ?? [this.p.x, this.p.y, this.p.z])); if (before === 'away') this.arrive(); g.bark('hunter_curious', 'CRANE'); } this.go(this.goal, 4.6, dt); }
    else if (B.state === 'search') {
      if (fresh) { g.bark(before === 'chase' ? 'hunter_lost' : 'hunter_search', 'CRANE'); this.hunt = 0; this.tried = []; if (before === 'chase') { const H = this.habit; if (pl.hidden || pl.crouched) H.hide++; if (pl.feetRoom >= 0) H.inside++; if (pl.p.y > 6) H.up++; } } this.hunt -= dt;
      // He thinks like you: first the hiding places close to where he lost you, then the way you were running.
      if (this.hunt <= 0) { this.hunt = 3.6; const c = this.last ?? this.p, spots = g.stage.info.hide.map(([x, y, z]) => V(x, z, -y)).filter((s) => s.distanceTo(c) < 16 + 4 * this.habit.hide && !this.tried.includes(s.x)), s = spots.sort((p, q) => p.distanceTo(this.p) - q.distanceTo(this.p))[0]; if (s && this.tried.length < 2 + this.habit.hide) { this.tried.push(s.x); this.goal.copy(s).add(V((g.rand() - .5) * 5, 0, (g.rand() - .5) * 5)); } else for (let i = 0; i < 12; i++) { const t = V(c.x + (g.rand() - .5) * 22, c.y, c.z + (g.rand() - .5) * 22); if (g.nav.at(t.x, t.y, t.z, 1) >= 0) { this.goal.copy(t); break; } } } this.go(this.goal, 3.3, dt);
      if (!this.path?.length) this.yaw += Math.sin(this.body.clock * 1.3) * dt * 1.4;
    } else if (B.state === 'chase') {
      if (fresh) g.bark('hunter_chase', 'CRANE'); if (F.state === 'ready' || far > FIGHT.craneReach * 1.6) { this.aloft = pl.p.y - this.p.y > 4 && pl.ground ? this.aloft + dt : 0; const t = this.seen ? V().copy(pl.p).addScaledVector(pl.v, far > 9 ? Math.min(1.5, far * .085) : Math.min(.55, far * .06)).setY(pl.p.y) : this.last ?? pl.p; if (far < 1.5) this.v.multiplyScalar(Math.exp(-dt * 9)); else this.go(this.stuck ? V(t.x, 0, t.z) : t, 7.3, dt); } else { this.v.multiplyScalar(Math.exp(-dt * 9)); if (F.state === 'windup' && F.t < FIGHT.windup * .75) this.yaw = turnTo(this.yaw, Math.atan2(-(pl.p.z - this.p.z), pl.p.x - this.p.x), 1 - Math.exp(-dt * 9)); }
    } else if (B.state === 'ambush') { if (fresh) { const run = V(pl.v.x, 0, pl.v.z); if (run.lengthSq() < 1) run.set(Math.cos(pl.yaw), 0, -Math.sin(pl.yaw)); run.normalize(); let spot = null; for (const d of [13, 9, 6]) { const q = V().copy(pl.p).addScaledVector(run, d), i = g.nav.at(q.x, pl.p.y, q.z, 3); if (i >= 0) { spot = V(g.nav.x(i), g.nav.y[i], g.nav.z(i)); break; } } this.p.copy(spot ?? this.p); this.height = 8; this.fall = 0; this.v.set(0, 0, 0); this.last = pl.p.clone(); this.yaw = Math.atan2(-(pl.p.z - this.p.z), pl.p.x - this.p.x); g.word('ABOVE YOU', .9); g.audio?.play('hunter_drop'); } }
    else if (B.state === 'caught') { this.v.set(0, 0, 0); if (fresh) g.caught(); }
    this.walk(dt); this.pose(dt);
  }
  arrive() { const g = this.game, pl = g.player.p; let best = null, far = 0; for (let i = 0; i < 60; i++) { const x = (g.rand() - .5) * 84, z = (g.rand() < .5 ? -1 : 1) * (11 + g.rand() * 2.5), s = g.nav.at(x, 0, z, 1), d = Math.hypot(x - pl.x, z - pl.z); if (s >= 0 && d > 24 && d < 46 && d > far) { far = d; best = s; } } if (best !== null) this.p.set(g.nav.x(best), g.nav.y[best], g.nav.z(best)); }
  walk(dt) { const n = this.game.nav; if (this.height > 0) { this.fall += 26 * dt; this.height = Math.max(0, this.height - this.fall * dt); if (!this.height) { this.game.audio?.play('land_heavy'); this.game.player.cam.shake = .7; this.game.fx?.ring(this.p, 2); } } else { const nx = this.p.x + this.v.x * dt, nz = this.p.z + this.v.z * dt, i = n.at(nx, this.p.y, nz, 1); if (i >= 0) { this.p.x = nx; this.p.z = nz; const f = this.game.stage.world.floor(this.p, .6, 1.2), y = f ?? n.y[i]; this.p.y += (y - this.p.y) * (1 - Math.exp(-dt * 16)); } else this.v.multiplyScalar(.5); } }
  pose(dt) {
    const b = this.body, F = this.fight, v = Math.hypot(this.v.x, this.v.z), B = this.brain; b.visible = this.active; if (!this.active) return; this.phase = (this.phase + dt * v / (1.35 + .16 * v)) % 1; let w, rate = 14;
    if (F.down) { const left = FIGHT.down - F.t; w = left < 1.2 ? poses.rise(1 - left / 1.2) : poses.down(clamp01(F.t / .45)); rate = 18; } else if (this.height > 0) w = poses.air(-8, 0, b.clock); else if (F.state === 'windup') { w = poses.swing(F.t / FIGHT.windup, false); rate = 22; } else if (F.state === 'recover') { w = poses.swing(F.t / FIGHT.recover, true); rate = 40; } else if (this.hit > .2) { w = poses.hurt(this.hit); rate = 26; } else if (v > .4) w = poses.locomotion(this.phase, v); else w = B.state === 'chase' ? poses.guard(b.clock) : poses.stand(b.clock, 2, .5);
    if (v > .5 && F.state === 'ready' && !F.down) this.yaw = turnTo(this.yaw, Math.atan2(-this.v.z, this.v.x), 1 - Math.exp(-dt * 8)); b.want = w; b.rate = rate; b.position.copy(this.p); b.position.y += this.height; b.yaw = this.yaw; b.vel.set(v, 0, 0); b.mood = B.state === 'chase' ? 'shout' : 'hard'; b.look = this.seen && !F.down ? this.game.player.body.eyes(this.eyeTo ??= V()) : null; b.group.updateMatrixWorld(true); b.update(dt);
  }
}
