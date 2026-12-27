// Ansel Crane. The brain is the tested rule set; this file gives it eyes, legs, a route and a temper.
import * as T from 'three/webgpu';
import { BehaviourTree, State } from 'mistreevous';
import { Brain, CraneFight, FIGHT } from './rules.js';
import * as poses from './poses.js';
import { clamp01, smooth } from './memory.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), a = V(), b = V(), UP = V(0, 1, 0), HALF = Math.cos(70 * Math.PI / 180), turnTo = (p, q, k) => p + Math.atan2(Math.sin(q - p), Math.cos(q - p)) * k;
const { SUCCEEDED: YES, FAILED: NO, RUNNING: RUN } = State;
/** Patrol, look into a surge, search, then in a chase: drop on you, cut you off, come round behind you, or just run. */
export const MIND = `root {
  selector {
    action [Down] while(IsDown)
    action [Caught] while(Is, "caught")
    action [Drop] while(Is, "ambush")
    selector while(Is, "chase") {
      sequence { condition [CanDrop] action [CallAmbush] }
      action [HoldCorner] while(Cutting)
      action [Flank] while(Flanking)
      sequence { condition [WantsCutOff] action [CutOff] }
      sequence { condition [WantsFlank] action [StartFlank] }
      action [Chase]
    }
    action [Investigate] while(Is, "investigate")
    action [Search] while(Is, "search")
    action [Patrol] while(Is, "away")
  }
}`;
/** Where the line from p to q enters a car's box (0 to 1), or null. */
function crosses(p, q, c, hx, hz) { let lo = 0, hi = 1; for (const [a, d, m, h] of [[p[0], q[0] - p[0], c.x, hx], [p[2], q[2] - p[2], c.z, hz]]) { if (Math.abs(d) < 1e-6) { if (Math.abs(a - m) > h) return null; continue; } let t0 = (m - h - a) / d, t1 = (m + h - a) / d; if (t0 > t1) [t0, t1] = [t1, t0]; lo = Math.max(lo, t0); hi = Math.min(hi, t1); if (lo > hi) return null; } return lo; }
export class Hunter {
  constructor(game) { this.game = game; this.body = game.person('CRANE'); this.p = V(); this.v = V(); this.yaw = 0; this.phase = 0; this.habit = { hide: 0, inside: 0, up: 0 }; this.on(false); }
  on(yes, p, chase = false) { this.brain = new Brain(); this.fight = new CraneFight(); this.brain.allowed = yes; this.path = null; this.next = 0; this.goal = V(); this.last = null; this.height = 0; this.hit = 0; this.tried = []; this.aloft = 0; this.combo = 0; if (yes) { this.p.copy(p); this.goal.copy(p); this.last = p.clone(); this.brain.go(chase ? 'chase' : 'search'); if (chase) this.brain.suspicion = 1; } this.was = null; this.before = 'away'; this.came = yes && !!p; this.cut = this.flank = null; this.cutNext = this.flankNext = 0; this.lastV = null; this.tactic = ''; this.tree ??= new BehaviourTree(MIND, this); this.tree.reset(); }
  /** Somewhere on the block. Once he has come he stays, and walks his round between hunts. */
  get active() { return this.brain.allowed && (this.came || this.brain.state !== 'away') && !this.paused; }
  near(d) { return this.active && this.p.distanceTo(this.game.player.p) < d; }
  /** He sees far into remembered light, and hardly at all into the dark. That is why he turned the city off. */
  sees(pl) { const eye = a.copy(this.p).setY(this.p.y + 1.68), to = b.copy(pl.p).setY(pl.p.y + (pl.crouched ? .8 : 1.35)).sub(eye), d = to.length(), lit = this.game.stage.memory.at([pl.p.x, pl.p.y + 1, pl.p.z]), range = (.84 + .32 * this.heat) * (12 + 30 * lit + (this.game.stage.world.torch?.on ? 10 : 0)) * (pl.crouched ? .7 : 1); if (d > range) return false; if (d > 2.5 && (to.x * Math.cos(this.yaw) - to.z * Math.sin(this.yaw)) / Math.hypot(to.x, to.z) < HALF) return false; return this.game.stage.world.sight(eye, V().addVectors(eye, to)); }
  /** Running feet and hard landings carry; a crouched man in the dark makes no sound. */
  hear(p, far) {
    if (!this.active || this.fight.down || this.brain.state === 'chase' || this.paused) return; const d = this.p.distanceTo(p); if (d > far || this.heard > this.game.time) return; this.heard = this.game.time + 1.4; const miss = d * .22, r = this.game.rand;
    this.last = V(p.x + (r() - .5) * miss, p.y, p.z + (r() - .5) * miss); this.goal.copy(this.last); this.tried = []; this.hunt = 3; this.brain.suspicion = Math.min(.95, this.brain.suspicion + .22); if (this.brain.state === 'search') this.brain.t = 0; this.game.bark('hunter_curious', 'CRANE');
  }
  /** Walks the city's walking mesh. A stopped car in the way is walked round, not through. */
  go(where, speed, dt) {
    const g = this.game; this.next -= dt; if (this.next <= 0) { this.next = .35; const w = g.nav.path([this.p.x, this.p.y, this.p.z], [where.x, where.y, where.z]); this.path = w ? this.round(w.slice(1)) : null; this.stuck = !w; }
    let to = null; while (this.path?.length) { to = b.set(...this.path[0]).sub(this.p); if (Math.hypot(to.x, to.z) < .35) { this.path.shift(); to = null; } else break; }
    const d = to ? Math.hypot(to.x, to.z) : 0, k = 1 - Math.exp(-dt * 7); this.v.x += ((to ? to.x / d * speed : 0) - this.v.x) * k; this.v.z += ((to ? to.z / d * speed : 0) - this.v.z) * k;
  }
  inCar(x, z) { return this.game.stage.world.moving.some((c) => Math.abs(x - c.x) < c.len / 2 + .5 && Math.abs(z - c.z) < 1.4); }
  round(way) {
    const g = this.game, out = []; let from = [this.p.x, this.p.y, this.p.z]; for (const q of way) {
      for (const c of g.stage.world.moving) { const hx = c.len / 2 + .5, hz = 1.4; if (Math.abs(q[1]) > 1 || Math.abs(from[1]) > 1) break; const t = crosses(from, q, c, hx - .12, hz - .12); if (t === null) continue;
        const [u, v] = [-1, 1].map((s) => { const e = [[c.x - hx * Math.sign(q[0] - from[0] || 1), 0, c.z + hz * s], [c.x + hx * Math.sign(q[0] - from[0] || 1), 0, c.z + hz * s]]; return { e, d: Math.hypot(e[0][0] - from[0], e[0][2] - from[2]) + Math.hypot(e[1][0] - q[0], e[1][2] - q[2]) }; }); const side = u.d < v.d ? u : v; for (const e of side.e) if (g.nav.at(...e, .8)) out.push(e); break; }
      out.push(q); from = q; }
    return out;
  }
  receive(power, heavy, from) {
    if (this.fight.down) return false; const down = this.fight.receive(power, heavy), g = this.game; this.hit = heavy ? 1 : .6; a.subVectors(this.p, from).setY(0).normalize(); this.v.addScaledVector(a, down ? 7 : heavy ? 4.2 : 1.8); this.brain.suspicion = 1; this.brain.lost = 0; this.last = from.clone(); if (this.brain.state === 'away') this.brain.go('chase'); g.audio?.play(down ? 'fight_down' : heavy ? 'fight_heavy' : 'fight_hit'); if (down) { g.word('RUN', 1.1); this.brain.go('search'); this.goal.copy(this.p); } return down;
  }
  // ---- what he does is a behaviour tree (Mistreevous, MIT). The tested rule set below it (rules.js) decides how sure he is of you; the tree decides what a man like him does about it.
  Down() { this.v.multiplyScalar(Math.exp(-this.dt * 5)); return RUN; }
  Caught() { this.v.set(0, 0, 0); if (this.fresh) this.game.caught(); return RUN; }
  Is(s) { return this.brain.state === s; }
  IsDown() { return this.fight.down; }
  /** Patrol: a slow round of the block. The more exposed you are, the closer his round comes to where you are. */
  Patrol() {
    const g = this.game, r = g.rand; this.wait = (this.wait ?? 0) - this.dt; if (this.fresh || (!this.path?.length && this.wait <= 0)) { this.wait = 2 + r() * 2.5; const pl = g.player.p, hot = this.heat > .5; for (let i = 0; i < 14; i++) { const q = V(hot ? pl.x + (r() - .5) * 44 : (r() - .5) * 84, 0, r() < .5 ? 12 : -12); if (Math.abs(q.x) < 46 && q.distanceTo(this.p) > 12 && g.nav.at(q.x, 0, q.z, 1)) { this.goal.copy(q); this.next = 0; break; } } if (r() < .35) g.bark('hunter_patrol', 'CRANE'); }
    this.go(this.goal, 1.9, this.dt); if (!this.path?.length) this.yaw += Math.sin(this.body.clock * .9) * this.dt * .9; if (this.brain.suspicion >= 1) this.brain.go('chase'); return RUN;
  }
  /** Investigate: straight to the last surge. */
  Investigate() { const g = this.game, m = g.stage.memory; if (this.fresh) { this.goal.set(...(m.lastSurge ?? [this.p.x, this.p.y, this.p.z])); this.last = this.goal.clone(); if (!this.came) this.arrive(); g.bark('hunter_curious', 'CRANE'); } this.go(this.goal, 4.6, this.dt); return RUN; }
  Search() {
    const g = this.game, pl = g.player, dt = this.dt; if (this.fresh) { g.bark(this.before === 'chase' ? 'hunter_lost' : 'hunter_search', 'CRANE'); this.hunt = 0; this.tried = []; if (this.before === 'chase') { const H = this.habit; if (pl.hidden || pl.crouched) H.hide++; if (pl.feetRoom >= 0) H.inside++; if (pl.p.y > 6) H.up++; } } this.hunt -= dt;
    // He thinks like you: first the hiding places close to where he lost you, then the way you were running.
    if (this.hunt <= 0) { this.hunt = 3.6; const c = this.last ?? this.p, spots = g.stage.info.hide.map(([x, y, z]) => V(x, z, -y)).filter((s) => s.distanceTo(c) < 16 + 4 * this.habit.hide && !this.tried.includes(s.x)), s = spots.sort((p, q) => p.distanceTo(this.p) - q.distanceTo(this.p))[0]; if (s && this.tried.length < 2 + this.habit.hide) { this.tried.push(s.x); this.goal.copy(s).add(V((g.rand() - .5) * 5, 0, (g.rand() - .5) * 5)); } else for (let i = 0; i < 12; i++) { const t = V(c.x + (g.rand() - .5) * 22, c.y, c.z + (g.rand() - .5) * 22); if (g.nav.at(t.x, t.y, t.z, .6)) { this.goal.copy(t); break; } } } this.go(this.goal, 3.3 + .5 * this.heat, dt);
    if (!this.path?.length) this.yaw += Math.sin(this.body.clock * 1.3) * dt * 1.4; return RUN;
  }
  /** Lost sight for a moment, out in the street, and he has not tried it just now. */
  WantsCutOff() { if (this.seen || this.game.time < (this.cutNext ?? 0) || this.brain.lost < .5 || !this.lastV || this.lastV.lengthSq() < 9 || this.last.y > 3) return false; this.cutNext = this.game.time + 9 - 4 * this.heat; return this.game.rand() < .40 + .55 * this.heat; }
  /** Cut off: not where you are, where you are going. He takes a corner ahead of you that he can reach first. */
  CutOff() {
    const g = this.game, way = V().copy(this.lastV).setY(0).normalize(); let best = null, score = 0;
    for (let i = 0; i < 18; i++) { const a = (i % 9 - 4) * .3, r = i < 9 ? 13 : 20, q = V(this.last.x + (way.x * Math.cos(a) - way.z * Math.sin(a)) * r, 0, this.last.z + (way.x * Math.sin(a) + way.z * Math.cos(a)) * r), n = g.nav.at(q.x, 0, q.z, 1.5); if (!n) continue; const mine = g.nav.far([this.p.x, this.p.y, this.p.z], n.p) / 8.4, yours = r / 9 + 2.2, s = Math.cos(a) * 2 + (yours - mine) * .5; if (mine < yours && s > score) { score = s; best = n.p; } }
    if (!best) return NO; this.cut = { p: V(...best), t: 0 }; this.next = 0; this.tactic = 'cutoff'; g.bark('hunter_cutoff', 'CRANE'); return YES;
  }
  Cutting() { return !!this.cut && !this.seen && this.cut.t < 6; }
  HoldCorner() { const c = this.cut; c.t += this.dt; this.go(c.p, 8.4, this.dt); if (this.p.distanceTo(c.p) < 1) { c.t += this.dt; this.v.multiplyScalar(Math.exp(-this.dt * 8)); this.yaw = turnTo(this.yaw, Math.atan2(-(this.last.z - this.p.z), this.last.x - this.p.x), 1 - Math.exp(-this.dt * 6)); this.brain.lost = Math.min(this.brain.lost, 3); } return RUN; }
  /** You are behind something, and he knows which. He does not come at the front of it. */
  WantsFlank() { const g = this.game, pl = g.player, far = this.last.distanceTo(this.p); return !this.seen && !this.cut && this.brain.lost > .25 && far > 4 && far < 18 && this.last.y < 3 && (!this.lastV || this.lastV.lengthSq() < 6 || pl.crouched) && (this.flankNext ?? 0) < g.time; }
  StartFlank() {
    const g = this.game, d = V().subVectors(this.last, this.p).setY(0).normalize(), n = V(-d.z, 0, d.x), spot = (a, b) => { const q = V().copy(this.last).addScaledVector(n, a).addScaledVector(d, b); const p = g.nav.at(q.x, 0, q.z, 1.2)?.p; return p && !this.inCar(p[0], p[2]) ? p : null; }; this.flankNext = g.time + 7; const sides = g.rand() < .5 ? [1, -1] : [-1, 1];
    for (const r of [5.5, 3.4]) for (const s of sides) { const p = spot(r * s, 0), q = spot(1.5 * s, 3.4) ?? spot(3 * s, 1.5); if (p && q && g.nav.far([this.p.x, this.p.y, this.p.z], p) < 17 && g.nav.far(p, q) < 14) { this.flank = { list: [V(...p), V(...q)], t: 0 }; this.next = 0; this.tactic = 'flank'; g.bark('hunter_flank', 'CRANE'); return YES; } } return NO;
  }
  Flanking() { return !!this.flank && !this.seen && this.flank.t < 5; }
  Flank() { const f = this.flank; f.t += this.dt; this.brain.lost = Math.min(this.brain.lost, 3.5); const to = f.list[0]; this.go(to, 5.6, this.dt); if (Math.hypot(this.p.x - to.x, this.p.z - to.z) < .9 || this.inCar(to.x, to.z) && Math.hypot(this.p.x - to.x, this.p.z - to.z) < 4) { f.list.shift(); this.next = 0; if (!f.list.length) this.flank = null; } return RUN; }
  /** A roof is a head start, not a hiding place; and when the whole city knows your face he stops running after you and drops in front of you. */
  CanDrop() { const g = this.game, pl = g.player, B = this.brain, far = this.p.distanceTo(pl.p); this.aloft = pl.p.y - this.p.y > 4 && pl.ground ? (this.aloft ?? 0) + this.dt : 0; const run = this.heat > .55 && pl.speed > 9 && far > 13 && pl.feetRoom < 0 && this.seen; this.outrun = run ? (this.outrun ?? 0) + this.dt : 0; return B.sinceAmbush > 14 && far > 5 && (this.aloft > 5 - Math.min(2, this.habit.up) || this.outrun > 1.6); }
  CallAmbush() { this.aloft = this.outrun = 0; this.brain.go('ambush'); this.brain.sinceAmbush = 0; return YES; }
  Drop() { if (this.fresh) { const g = this.game, pl = g.player, run = V(pl.v.x, 0, pl.v.z); if (run.lengthSq() < 1) run.set(Math.cos(pl.yaw), 0, -Math.sin(pl.yaw)); run.normalize(); let spot = null; for (const d of [13, 9, 6]) { const q = V().copy(pl.p).addScaledVector(run, d), i = g.nav.at(q.x, pl.p.y, q.z, 1.5); if (i) { spot = V(...i.p); break; } } this.p.copy(spot ?? this.p); this.height = 8; this.fall = 0; this.v.set(0, 0, 0); this.last = pl.p.clone(); this.tactic = 'ambush'; this.came = true; this.yaw = Math.atan2(-(pl.p.z - this.p.z), pl.p.x - this.p.x); g.word('ABOVE YOU', .9); g.audio?.play('hunter_drop'); } return RUN; }
  Chase() { // ends every step, so a better idea can take over at once
    const g = this.game, pl = g.player, F = this.fight, dt = this.dt, far = this.p.distanceTo(pl.p); if (this.fresh) g.bark('hunter_chase', 'CRANE'); this.tactic = 'chase'; this.cut = this.seen ? null : this.cut; if (this.seen) this.flank = null;
    if (F.state === 'ready' || far > FIGHT.craneReach * 1.6) { const t = this.seen ? V().copy(pl.p).addScaledVector(pl.v, far > 9 ? Math.min(1.5, far * .085) : Math.min(.55, far * .06)).setY(pl.p.y) : this.last ?? pl.p; if (far < 1.5) this.v.multiplyScalar(Math.exp(-dt * 9)); else this.go(this.stuck ? V(t.x, 0, t.z) : t, 6.9 + .9 * this.heat, dt); } else { this.v.multiplyScalar(Math.exp(-dt * 9)); if (F.state === 'windup' && F.t < FIGHT.windup * .75) this.yaw = turnTo(this.yaw, Math.atan2(-(pl.p.z - this.p.z), pl.p.x - this.p.x), 1 - Math.exp(-dt * 9)); } return YES;
  }
  /** How exposed Micah is, 0 to 1. */
  get heat() { return clamp01(this.game.heat / 100); }
  update(dt, newSurge) {
    const g = this.game, pl = g.player, B = this.brain, m = g.stage.memory, F = this.fight, far = this.p.distanceTo(pl.p); this.dt = dt; this.seen = this.active && !F.down && this.sees(pl); this.hit = Math.max(0, this.hit - dt * 3);
    if (this.active && F.advance(dt, far, this.seen && B.state === 'chase' && (g.ink.open < 2 || F.state !== 'ready' || F.t > .45)) ) { a.subVectors(pl.p, this.p); if (far < FIGHT.craneReach && (a.x * Math.cos(this.yaw) - a.z * Math.sin(this.yaw)) / Math.max(far, .1) > .3) g.craneBlow(FIGHT.cranePower * (this.combo ? .6 : 1), this.p); else g.audio?.play('fight_miss');
      // He learns: once you have beaten him down he follows a missed blow with a quick second one.
      if (!this.combo && far < 3.4 && F.most > 100 && g.rand() < .55) { this.combo = 1; F.t = FIGHT.recover - .30; } else this.combo = 0; }
    if (this.combo && F.state === 'ready' && far < FIGHT.craneReach && this.seen) { F.go('windup'); F.t = FIGHT.windup * .42; }
    if (!F.down) {
      B.advance({ dt, stage: m.alert.stage, sees: this.seen, hidden: pl.hidden, indoors: pl.feetRoom >= 0, newSurge, distance: far, broken: pl.fight.guard <= 0, toGoal: Math.hypot(this.p.x - this.goal.x, this.p.z - this.goal.z) }); this.seen &&= !(pl.hidden && far > 3); if (this.seen) { this.last = pl.p.clone(); this.lastV = pl.v.clone(); }
      this.fresh = B.state !== this.was; if (this.fresh) { this.before = this.was; this.was = B.state; this.next = 0; this.cut = this.flank = null; if (B.state !== 'chase') this.tactic = B.state; }
    } else this.fresh = false;
    if (B.allowed) this.tree.step(); this.walk(dt); this.pose(dt);
  }
  arrive() { const g = this.game, pl = g.player.p; let best = null, far = 0; for (let i = 0; i < 60; i++) { const x = (g.rand() - .5) * 84, z = (g.rand() < .5 ? -1 : 1) * (11 + g.rand() * 2.5), s = g.nav.at(x, 0, z, 1), d = Math.hypot(x - pl.x, z - pl.z); if (s && d > 24 && d < 46 && d > far) { far = d; best = s; } } if (best) this.p.set(...best.p); this.came = true; this.next = 0; }
  walk(dt) { const n = this.game.nav; if (this.height > 0) { this.fall += 26 * dt; this.height = Math.max(0, this.height - this.fall * dt); if (!this.height) { this.game.audio?.play('land_heavy'); this.game.player.cam.shake = .7; this.game.fx?.ring(this.p, 2); } } else {
    const nx = this.p.x + this.v.x * dt, nz = this.p.z + this.v.z * dt, i = n.at(nx, this.p.y, nz, .35); if (i) { this.p.x = i.p[0]; this.p.z = i.p[2]; for (const c of this.game.stage.world.moving) { const dx = this.p.x - c.x, dz = this.p.z - c.z, hx = c.len / 2 + .3, hz = 1.22; if (this.p.y < 1 && Math.abs(dx) < hx && Math.abs(dz) < hz) { if (hx - Math.abs(dx) < hz - Math.abs(dz)) this.p.x = c.x + Math.sign(dx || 1) * hx; else this.p.z = c.z + Math.sign(dz || 1) * hz; } } const f = this.game.stage.world.floor(this.p, .6, 1.2), y = f ?? i.p[1]; this.p.y += (y - this.p.y) * (1 - Math.exp(-dt * 16)); } else this.v.multiplyScalar(.5); } }
  pose(dt) {
    const b = this.body, F = this.fight, v = Math.hypot(this.v.x, this.v.z), B = this.brain; b.visible = this.active; if (!this.active) return; let w, rate = 14;
    const M = b.motion, W = M.info.swing.contact; rate = 34;
    if (F.down) { const left = FIGHT.down - F.t, up = M.len('get_up'); if (left < up) M.play('get_up', { at: up - left, fade: .25 }); else M.play('fall', { at: .12 + F.t * 1.5, fade: .08 }); } else if (this.height > 0) M.play('jump_loop', { fade: .1 });
    else if (F.state === 'windup') { M.play('swing', { at: W * .88 * smooth(clamp01(F.t / FIGHT.windup)), fade: .16 }); rate = 26; } else if (F.state === 'recover') { const k = F.t / FIGHT.recover; M.play('swing', { at: k < .1 ? W * (.88 + .12 * k / .1) : W + (M.len('swing') - W) * smooth((k - .2) / .8), fade: .05 }); rate = 50; } else if (this.hit > .2) M.play(this.hitBy ?? 'hit_chest', { at: (1 - this.hit) * .4, fade: .05 });
    else if (v > .4) M.go(v, dt); else if (B.state === 'chase') M.play('guard', { fade: .25 }); else M.idle('alert'); w = M.step(dt); if (this.seen) w.head[1] *= .3;
    if (v > .5 && F.state === 'ready' && !F.down) this.yaw = turnTo(this.yaw, Math.atan2(-this.v.z, this.v.x), 1 - Math.exp(-dt * 8)); b.want = w; b.rate = rate; b.position.copy(this.p); b.position.y += this.height; b.yaw = this.yaw; b.vel.set(v, 0, 0); b.mood = B.state === 'chase' ? 'shout' : 'hard'; b.look = this.seen && !F.down ? this.game.player.body.eyes(this.eyeTo ??= V()) : null; b.group.updateMatrixWorld(true); b.update(dt);
  }
}
