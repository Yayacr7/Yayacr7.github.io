// Micah in play: running, leaping, walls, dashing, fighting, and the camera behind him.
import * as T from 'three/webgpu';
import { FIGHT, FLY, HeroFight, MOVE, armAt, climbSpeed, fovAt, leapUp } from './rules.js';
import { clamp01, smooth } from './memory.js';
import { LOOK } from './post.js';
import * as poses from './poses.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), R = .30, TALL = 1.80, STEP = .42, UP = V(0, 1, 0), t0 = V(), t1 = V(), t2 = V(), t3 = V();
const turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export class Player {
  constructor(game) { this.game = game; this.body = game.person('MICAH'); this.p = V(); this.v = V(); this.yaw = 0; this.cam = { yaw: 0, pitch: .12, arm: 3.4, side: .5, roll: 0, kick: 0, dip: 0, shake: 0, at: V(), fov: 62 }; this.fight = new HeroFight(); this.reset(); }
  reset(p, yaw = 0) { if (p) this.p.copy(p); this.v.set(0, 0, 0); this.yaw = yaw; this.cam.yaw = yaw; this.cam.pitch = .1; this.ground = true; this.wall = null; this.vault = null; this.rest = 0; this.climbLeft = MOVE.climbTime; this.canDash = true; this.dash = 0; this.charge = -1; this.boost = 0; this.energy = 100; this.phase = 0; this.crouched = false; this.slow = 0; this.land = 0; this.hurt = 0; this.surging = 9; this.mantling = 0; this.airTime = 0; this.flow = 0; this.hop = null; this.roll = 0; this.skid = 0; this.diving = false; this.counter = 0; this.body.spin = 0; this.fight.refill(); this.cam.at.copy(this.p); this.fly = null; this.takeoff = -1; this.deep = 9; this.big = false; this.stopping = 0; this.fell = 0; this.flip = this.sprawl = 9; this.spent = this.runOff = false; this.settled = this.carry = 0; this.cam.pull = this.cam.pullV = 0; this.cam.easy = 0; this.body.motion && (this.body.motion.side = {}); this.safe = this.p.clone(); }
  get speed() { return this.v.length(); }
  get feetRoom() { return this.game.stage.memory.rooms.in([this.p.x, this.p.y + .5, this.p.z]); }
  get hidden() { return this.crouched && this.game.stage.info.hide.some(([x, y, z, r]) => Math.hypot(this.p.x - x, this.p.z + y) < r && Math.abs(this.p.y - z) < 1.2); }
  floor(p, up = STEP + .15, down = 1) { // the highest of five feelers, so stairs and kerbs are smooth
    const w = this.game.stage.world; let best = null; for (const [x, z] of [[0, 0], [.2, 0], [-.2, 0], [0, .2], [0, -.2]]) { const h = w.ray(t0.set(p.x + x, p.y + up, p.z + z), DOWN, up + down); if (h && h.normal.y > .5 && (best === null || h.point.y > best)) best = h.point.y; }
    for (const c of w.moving) if (Math.abs(p.x - c.x) < c.len / 2 && Math.abs(p.z - c.z) < .95) { const top = c.m === 'SM_Bus' ? 3 : 1.38; if (p.y > top - .5 && p.y - down < top) best = Math.max(best ?? -9, top); } return best;
  }
  findWall(dir, reach, h) { const x = this.game.stage.world.ray(t0.copy(this.p).setY(this.p.y + h), dir, reach + R); return x && Math.abs(x.normal.y) < .3 ? x : null; }
  /** Flow: every clean move adds to it, and it makes the next one faster. Standing still lets it go. */
  gain(k) { this.flow = Math.min(1, this.flow + k); }
  noise(far) { this.game.hunter?.hear(this.p, far); }
  /** Does the ground ahead rise in steps he can simply run up? */
  stairs(way, far) { let y = this.p.y; for (let d = .2; d < far + .2; d += .2) { const f = this.floor(t3.set(this.p.x + way.x * Math.min(d, far), y + 1.85, this.p.z + way.z * Math.min(d, far)).clone(), .1, 2.9); if (f === null || f > y + STEP + .04) return false; y = Math.max(y, f); } return true; }
  /** Running at a car, a cart or a low wall: over it, without losing a step. */
  tryHop(hv, way) {
    if (hv < 6 || this.hop || this.charge >= 0) return; const far = .55 + hv * .13, x = this.p.x + way.x * far, z = this.p.z + way.z * far, top = this.floor(t3.set(x, this.p.y + 1.85, z).clone(), .1, 1.6); if (top === null || top < this.p.y + STEP + .04 || top > this.p.y + 1.75 || this.stairs(way, far)) return;
    if (this.game.stage.world.ray(t0.set(this.p.x, top + 1, this.p.z), way, far + .8)) return; this.hop = { t: 0, a: this.p.clone(), way: way.clone(), v: hv, top: top + .06, len: Math.max(2.2, far * 2 + .4) }; this.gain(.16); this.noise(9); this.game.audio?.play('jump');
  }
  onHop(dt) {
    const h = this.hop; h.t += dt * h.v / h.len; const k = Math.min(1, h.t), up = Math.sin(Math.min(1, k * 1.25) * Math.PI * .5), to = t1.copy(h.a).addScaledVector(h.way, k * h.len), f = this.floor(t2.copy(to).setY(h.top + .3).clone(), .1, 4) ?? h.a.y, arc = h.a.y + (h.top - h.a.y + .12) * (k < .5 ? smooth(k * 2) : up);
    if (this.game.stage.world.ray(t0.copy(this.p).setY(this.p.y + 1), h.way, .5)) { this.hop = null; const on = this.floor(this.p.clone(), h.top - this.p.y + .1, .1); if (on !== null && on > this.p.y) this.p.y = on; /* stopped half way: on top of it, never inside */ return; } this.p.set(to.x, k > .5 ? Math.max(arc, f) : arc, to.z); this.v.copy(h.way).multiplyScalar(h.v); this.ground = false; this.airTime = .2; if (k >= 1) { this.hop = null; this.v.y = -1; }
  }
  /** Flight: a second press in the air. It burns the same energy a surge needs, and the Hunter can see it. */
  startFly(kick = 0) {
    this.fly = { t: 0, brake: 9, bank: 0, pitch: 0, still: true, lift: kick ? FLY.lift : 0, burst: 9, leap: 9, settle: 0, fast: false, low: 99 }; this.spent = false; if (!kick && Math.hypot(this.v.x, this.v.z) > 5) this.fly.leap = .12; this.big = false; this.charge = -1; this.early = 0; this.diving = false; this.ground = false; this.airTime = 1; this.crouched = false; this.game.fx?.ring(this.p, kick ? 1.6 : 1); this.game.audio?.play(kick ? 'leap' : 'dash'); this.cam.kick = Math.max(this.cam.kick, 9); this.noise(22); if (kick) this.v.y = kick; else if (this.v.y < 0) this.v.y *= .3; }
  /** Off a run: one loaded step, then forward and up, flat behind the fist. */
  leapFly() { const h = Math.max(1, Math.hypot(this.v.x, this.v.z)), k = Math.max(MOVE.sprint, h) * 1.35 / h; this.startFly(FLY.runLaunch); this.fly.leap = .16; this.fly.lift = FLY.lift; this.fly.still = false; this.v.x *= k; this.v.z *= k; this.flow = Math.min(1, this.flow + .2); }
  stopFly() { this.fly = null; this.canDash = true; }
  onFly(dt, sx, sy, input) {
    const f = this.fly, c = this.cam, cp = Math.cos(c.pitch), open = this.game.freeRun, high = open ? Math.max(0, Math.min(1, (this.p.y - 30) / 130)) : 0, fast = (input.fast ? FLY.fast : FLY.cruise) * (1 + high * (input.fast ? 2.6 : 1)), dive = input.down.has('crouch'), up = input.down.has('jump') && f.t > .25; f.t += dt; f.lift = Math.max(0, f.lift - dt); if (open) this.energy = Math.min(100, this.energy + dt * 6); else if (!f.lift) this.energy = Math.max(0, this.energy - (FLY.cost + 12) * dt); this.game.warm(dt * .5);
    if (this.energy <= 0 || this.feetRoom >= 0) { this.spent = this.energy <= 0; this.stopFly(); return; }
    // Where the camera looks is where he goes. Let go of the stick and he brakes to a hover.
    t1.set(Math.cos(c.yaw) * cp * sy + Math.sin(c.yaw) * sx, -Math.sin(c.pitch) * sy, -Math.sin(c.yaw) * cp * sy + Math.cos(c.yaw) * sx); if (t1.lengthSq() > 1) t1.normalize(); const pushing = t1.lengthSq() > .02; t1.multiplyScalar(fast); if (up) t1.y += FLY.up; if (dive) t1.y -= FLY.fast * .9;
    const going = this.v.length(); if (!pushing && !up && !dive && !f.still && f.leap > .8) { f.still = true; if (going > 7) f.brake = 0; } else if (pushing || dive) f.still = false; f.brake += dt; f.burst += dt; f.leap += dt;
    // Asking for full speed is a burst: the signature pose, a kick in the back, then arms in and cruise.
    if (input.fast && pushing && !f.fast && f.t > .5) { f.burst = 0; c.kick = Math.max(c.kick, 11); this.v.addScaledVector(t2.copy(t1).normalize(), 5); this.game.fx?.ring(this.p, 1.1); this.game.audio?.play('dash'); this.noise(14); } f.fast = input.fast && pushing;
    if (f.leap < .8 && !pushing) t1.set(this.v.x, 0, this.v.z); // the leap carries itself, even with the stick let go
    if (f.leap < 1.2 && !dive) t1.y = Math.max(t1.y, 10); // and it climbs out over the street before it goes flat
    if (f.t > .3 || this.takeoff < 0) this.v.lerp(t1, 1 - Math.exp(-dt * (f.still ? FLY.brake : FLY.push)));
    // The edge of the block and the top of the sky push back gently.
    const wall = (x, m) => Math.abs(x) > m ? -Math.sign(x) * (Math.abs(x) - m) * 6 * dt : 0; if (open) this.overCity(dt); else { this.v.x += wall(this.p.x, 62); this.v.z += wall(this.p.z, 48); if (this.p.y > FLY.top) this.v.y -= (this.p.y - FLY.top) * 5 * dt; } if (going > 15) this.gain(dt * .12);
    // Coming down with speed: the chest comes up, the feet swing under him, and he meets the street at a run.
    const along = Math.hypot(this.v.x, this.v.z), near = this.v.y < -.5 && along > 4 ? this.ray(DOWN, FLY.settle + 1, .5) : null; f.low = near ? near.distance - .5 : 99; const set = f.low < FLY.settle && f.t > .6; f.settle = Math.max(0, Math.min(.5, f.settle + (set ? dt * 1.5 : -dt * 2))); if (set) this.v.y = Math.max(this.v.y, -4 - f.low * 2.2);
  }
  /** Free run: the whole island is his. Out there the roofs are known only as heights, so he slides round towers and skims over streets and water, and lands on his own block. */
  overCity(dt) {
    const I = this.game.stage.island, p = this.p, v = this.v, soft = (x, lo, hi) => x < lo ? (lo - x) * 2 * dt : x > hi ? (hi - x) * 2 * dt : 0; v.x += soft(p.x, -1900, 1900); v.z += soft(p.z, -2900, 1450); v.y += soft(p.y, -99, 560); if (Math.abs(p.x) < 66 && Math.abs(p.z) < 52) return;
    const t = .22, r = 2.4, over = (x, z) => I.roof(x, z) + (Math.abs(x) < 262 && Math.abs(z) < 11 ? 0 : 1.6), hit = (x, z) => p.y + Math.min(0, v.y * t) < over(x, z); // one tower at a time: turn along the wall that is open
    if (hit(p.x + v.x * t + Math.sign(v.x) * r, p.z)) { v.x = p.y < over(p.x + Math.sign(v.x) * r, p.z) ? -Math.sign(v.x) * 3 : 0; v.y += 9 * dt; } if (hit(p.x, p.z + v.z * t + Math.sign(v.z) * r)) { v.z = p.y < over(p.x, p.z + Math.sign(v.z) * r) ? -Math.sign(v.z) * 3 : 0; v.y += 9 * dt; }
    const low = over(p.x, p.z) + .5; if (p.y + v.y * t < low) v.y = Math.max(v.y, (low - p.y) * 4);
  }
  leave() { if (this.wall) { this.wall = null; this.rest = .25; } }

  update(dt, input) {
    const g = this.game, c = this.cam, [sx, sy] = input.stick, sfx = (n) => g.audio?.play(n);
    c.yaw -= input.look[0]; c.pitch = Math.max(-1.15, Math.min(1.25, c.pitch + input.look[1]));
    const fwd = V(Math.cos(c.yaw), 0, -Math.sin(c.yaw)), right = V(Math.sin(c.yaw), 0, Math.cos(c.yaw)), push = fwd.multiplyScalar(sy).addScaledVector(right, sx), moving = push.lengthSq() > .02; if (push.lengthSq() > 1) push.normalize();
    const want = moving ? push.clone().normalize() : null; this.push = want; this.energy = Math.min(100, this.energy + 12 * dt); this.boost = Math.max(0, this.boost - dt); this.rest = Math.max(0, this.rest - dt); this.land = Math.max(0, this.land - dt * 2.6); this.hurt = Math.max(0, this.hurt - dt * 2.8); this.surging += dt; this.mantling = Math.max(0, this.mantling - dt);
    this.counter = Math.max(0, this.counter - dt); this.roll = Math.max(0, this.roll - dt); this.skid = Math.max(0, this.skid - dt); { const h = Math.hypot(this.v.x, this.v.z); this.flow = clamp01(this.flow + dt * (this.wall || this.dash > 0 ? .10 : h > 9 ? .05 : !this.ground ? 0 : -.45)); if (h > 8 && this.ground) this.noise(11); }
    const F = this.fight, wasStep = F.step, blow = F.advance(dt); if (blow) g.heroBlow(blow); if (F.step >= 0 && F.step !== wasStep && wasStep >= 0) this.lunge();
    // ---- buttons
    if (input.has('crouch')) { if (this.fly) { /* held: down */ } else if (!this.ground && !this.wall && !this.hop) { this.diving = true; this.rollAt = this.game.time; } else if (!this.crouched || g.stage.world.solid.room(this.p, TALL)) this.crouched = !this.crouched && this.ground; } if (this.ground) this.diving = false;
    if (input.has('attack') && !this.wall && !this.crouched && F.attack()) this.lunge();
    if (input.has('dash')) {
      if (this.ground) { if (!this.crouched && F.dodge()) { const d = want ?? V(-Math.cos(this.yaw), 0, Math.sin(this.yaw)); this.v.x = d.x * 11.5; this.v.z = d.z * 11.5; this.dodgeWay = d; sfx('dodge'); } }
      else if (this.canDash) { this.leave(); this.canDash = false; this.dashWay = want ?? V(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); this.dash = MOVE.dashTime; c.kick = Math.max(c.kick, 9); this.gain(.10); this.diving = false; sfx('dash'); g.fx?.trail(this.p, this.dashWay); }
    }
    if (input.has('jump') && !this.fly && !this.ground && !this.wall && !this.hop && !this.vault && this.airTime > .12 && this.energy >= FLY.least && this.feetRoom < 0 && !this.ray(DOWN, FLY.clear, .3)) this.startFly(); else if (input.has('jump') && !this.fly) { if (this.wall) { const w = this.wall, out = w.n; const way = w.type === 'run' ? w.way.clone().multiplyScalar(MOVE.run * .8) : V(); this.v.copy(way).addScaledVector(out, MOVE.outOff); this.v.y = MOVE.upOff; this.flip = 0; this.gain(.16); this.leave(); this.canDash = true; this.yaw = Math.atan2(-this.v.z, this.v.x); sfx('leap'); } else if (this.ground || this.airTime < .12) this.charge = 0; else this.early = .14; }
    this.early = Math.max(0, (this.early ?? 0) - dt); if (this.charge >= 0) this.charge += dt; if (this.ground && this.early > 0 && this.charge < 0) { this.charge = input.down.has('jump') ? 0 : .01; this.early = 0; if (!input.down.has('jump')) input.up.add('jump'); }
    if (input.up.has('jump') && this.charge >= 0) { if (this.ground || this.airTime < .12) { const k = clamp01(this.charge / MOVE.charge); this.crouched = false; this.v.y = leapUp(this.charge); if (want) { this.v.x += want.x * MOVE.leapForward * k * .6; this.v.z += want.z * MOVE.leapForward * k * .6; } this.ground = false; this.airTime = 1; this.climbLeft = MOVE.climbTime; this.gain(.06 + .10 * k * (this.speed > 8)); this.big = k > .6; if (k > .6) { c.kick = Math.max(c.kick, 7); sfx('leap'); g.fx?.ring(this.p); } else sfx('jump'); } this.charge = -1; }
    if (input.has('surge') && this.energy >= 34) { this.energy -= 34; this.boost = MOVE.boostTime; this.canDash = true; this.climbLeft = MOVE.climbTime; this.surging = 0; c.kick = 14; c.shake = Math.max(c.shake, .5); g.surge(); if (this.ground && this.charge > .05 && this.feetRoom < 0) { this.takeoff = 0; this.runOff = Math.hypot(this.v.x, this.v.z) > FLY.runUp; this.charge = -1; } } // surge while a leap is held: straight up
    if (this.takeoff >= 0) { this.takeoff += dt; if (this.takeoff > (this.runOff ? FLY.runGather : FLY.gather) && !this.fly) { this.energy = Math.max(this.energy, 40); if (this.runOff) { this.leapFly(); this.takeoff = -1; } else this.startFly(FLY.launch); } if (this.takeoff > .85) this.takeoff = -1; } this.deep += dt; this.flip += dt; this.sprawl += dt; this.settled = Math.max(0, this.settled - dt); this.carry = Math.max(0, this.carry - dt); if (this.wall || this.fly || this.ground) this.flip = 9; this.stopping = this.ground && !moving && Math.hypot(this.v.x, this.v.z) > 5 ? .5 : Math.max(0, this.stopping - dt);
    if (input.fast && this.crouched && moving && g.stage.world.solid.room(this.p, TALL)) this.crouched = false;
    // ---- speed
    const boost = (this.boost > 0 ? MOVE.boost : 1) * (1 + .32 * smooth(this.flow)), most = (this.crouched ? MOVE.crouch : input.fast ? MOVE.sprint : MOVE.walk) * boost, held = F.step >= 0;
    if (this.dash > 0) { this.dash -= dt; this.v.copy(this.dashWay).multiplyScalar(MOVE.dash); if (this.dash <= 0) this.v.copy(this.dashWay).multiplyScalar(MOVE.sprint * 1.15 * boost); }
    else if (this.vault || this.hop) { if (this.vault) this.v.set(0, 0, 0); }
    else if (this.takeoff >= 0 && !this.fly && !this.runOff || this.deep < .42) { this.v.x *= Math.exp(-dt * 9); this.v.z *= Math.exp(-dt * 9); if (!this.ground) this.v.y -= MOVE.gravity * dt; }
    else if (this.fly) this.onFly(dt, sx, sy, input);
    else if (this.wall) this.onWall(dt, want, boost);
    else {
      const hv = Math.hypot(this.v.x, this.v.z), ahead = want && hv > .5 ? (want.x * this.v.x + want.z * this.v.z) / hv : 1;
      // Weight: he leans into a sprint over half a second, and a hard turn at speed costs a planted foot.
      if (this.ground && hv > 8 && ahead < -.35 && this.skid <= 0) { this.skid = .24; this.flow *= .4; sfx('land'); }
      const k = this.ground ? (F.dodging ? 1.2 : held ? 5 : this.skid > 0 ? 7 : this.roll > 0 || this.carry > 0 && moving ? .8 : !moving ? 9 : hv > MOVE.walk * .9 && ahead > .4 ? (hv > most ? 1.6 : 4.2) : 11) : 2.6, tx = held || F.dodging && this.ground ? 0 : push.x * most, tz = held || F.dodging && this.ground ? 0 : push.z * most;
      if (this.ground || moving) { const e = 1 - Math.exp(-k * dt), keep = !this.ground && Math.hypot(this.v.x, this.v.z) > most ? .25 : 1; this.v.x += (tx - this.v.x) * e * keep; this.v.z += (tz - this.v.z) * e * keep; }
      if (!this.ground) { this.v.y -= MOVE.gravity * dt * (this.diving ? 2.3 : this.v.y < 0 ? 1.18 : 1); if (this.diving && want) { this.v.x += want.x * 5 * dt; this.v.z += want.z * 5 * dt; } this.v.y = Math.max(this.v.y, -46); if (this.rest <= 0 && want && !this.diving) this.tryWall(want); } else if (want && !this.crouched && F.step < 0 && ahead > .6) this.tryHop(hv, want);
    }
    this.moveBody(dt); this.pose(dt, moving, most); this.phase = (this.phase + dt * Math.hypot(this.v.x, this.v.z, this.wall ? this.v.y : 0) / (1.35 + .16 * Math.min(12, this.speed))) % 1;
  }
  lunge() { const g = this.game, h = g.hunter, d = this.push ?? V(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); let step = 2.6; if (h?.active) { t1.subVectors(h.p, this.p).setY(0); const far = t1.length(); if (far < FIGHT.lunge) { d.copy(t1).normalize(); step = Math.max(0, Math.min(15, (far - 1.15) / FIGHT.hitAt[this.fight.step])); } } this.yaw = Math.atan2(-d.z, d.x); if (this.ground) { this.v.x = d.x * step; this.v.z = d.z * step; } this.game.audio?.play('fight_swing'); }
  tryWall(want) {
    const h = this.climbLeft > 0 && this.findWall(want, .45, .95); if (h && want.dot(h.normal) < -.72) { this.wall = { type: 'climb', n: h.normal.clone().setY(0).normalize(), t: MOVE.climbTime - this.climbLeft }; return; }
    const v = Math.hypot(this.v.x, this.v.z); if (v > MOVE.runMin) { const along = t1.set(this.v.x / v, 0, this.v.z / v).clone(), side = t2.crossVectors(UP, along).clone(); const w = this.findWall(side, .6, .95) ?? this.findWall(side.negate(), .6, .95); if (w) { const nn = w.normal.clone().setY(0).normalize(), way = V().crossVectors(UP, nn); if (way.dot(along) < 0) way.negate(); this.wall = { type: 'run', n: nn, way, t: 0 }; this.game.audio?.play('wall'); } }
  }
  onWall(dt, want, boost) {
    const w = this.wall, into = t1.copy(w.n).negate(); w.t += dt; const seen = this.findWall(into.clone(), w.type === 'climb' ? .7 : .85, .95); if (seen) w.n.copy(seen.normal).setY(0).normalize();
    if (w.type === 'climb') {
      if (this.ray(UP, .35, TALL - .1) && this.overLedge(w.n)) return;
      this.climbLeft -= dt; this.yaw = Math.atan2(w.n.z, -w.n.x); if (!want || want.dot(w.n) > -.2 || this.climbLeft <= 0) { this.leave(); return; }
      if (!this.findWall(into.clone(), .8, 1.75) || !seen) { this.v.copy(w.n).multiplyScalar(-MOVE.mantleOn); this.v.y = MOVE.mantleUp; this.leave(); this.climbLeft = 0; this.mantling = .45; return; }
      this.v.copy(w.n).multiplyScalar(-.6); this.v.y = climbSpeed(w.t); return;
    }
    if (w.t > MOVE.runTime || !want || !seen) { this.leave(); return; } this.yaw = Math.atan2(-w.way.z, w.way.x); this.v.copy(w.way).multiplyScalar(MOVE.run * boost).addScaledVector(w.n, -.8); this.v.y = 1.7 * (1 - 1.6 * w.t / MOVE.runTime);
  }
  ray(dir, far, h) { return this.game.stage.world.ray(t0.copy(this.p).setY(this.p.y + h), dir, far); }
  /** An awning or cornice in the way: swing out, up and onto it, if there is room. */
  overLedge(n) {
    const w = this.game.stage.world; for (let d = .7; d <= 2.6; d += .2) {
      const out = this.p.clone().addScaledVector(n, d); if (w.ray(t0.copy(this.p).setY(this.p.y + .9), n, d + R)) return false; if (w.ray(t0.copy(out).setY(this.p.y + 1), UP, 4.4)) continue;
      let h = null; for (const f of [0, .12, .3, d - .4]) { const q = w.ray(t0.copy(this.p).addScaledVector(n, f).setY(this.p.y + 5.2), DOWN, 4.4); if (q && q.point.y > this.p.y + 1.2 && !w.ray(t1.copy(q.point).setY(q.point.y + .1), UP, TALL)) { h = q; break; } } if (!h) return false;
      this.vault = { t: 0, a: this.p.clone(), b: out.setY(h.point.y - .7), c: h.point.clone().setY(h.point.y + .06), n: n.clone() }; this.wall = null; this.v.set(0, 0, 0); return true; }
    return false;
  }
  onVault(dt) {
    const q = this.vault, k = smooth(q.t = Math.min(1, q.t + dt / .55)); this.p.copy(q.a).multiplyScalar((1 - k) ** 2).addScaledVector(q.b, 2 * k * (1 - k) * 1.15).addScaledVector(q.c, k * k); const sum = (1 - k) ** 2 + 2 * k * (1 - k) * 1.15 + k * k; this.p.multiplyScalar(1 / sum); this.mantling = .1; this.v.set(0, 0, 0); this.yaw = Math.atan2(q.n.z, -q.n.x);
    if (q.t >= 1) { this.vault = null; this.v.copy(q.n).multiplyScalar(-2.5); this.v.y = 1.5; this.climbLeft = MOVE.climbTime; this.rest = 0; }
  }
  moveBody(dt) {
    if (this.vault) { this.onVault(dt); return; } if (this.hop) { this.onHop(dt); if (this.hop) return; }
    // The body itself belongs to Rapier: it slides on walls, takes kerbs and stairs in its stride, stands on cars and shoves what is loose.
    const w = this.game.stage.world, solid = w.solid, h = this.crouched ? 1.15 : TALL, y0 = this.p.y, was = this.ground, down = was && this.v.y <= .01 && !this.wall; t2.copy(this.v).multiplyScalar(dt); if (down) t2.y = -Math.max(.02, dt * 2.5);
    const hit = solid.move(this.p, t2, h, down); let touched = false;
    if (hit.wall && !this.wall) { const into = this.v.x * hit.wall.x + this.v.z * hit.wall.z; if (into < 0) { this.v.x -= hit.wall.x * into; this.v.z -= hit.wall.z * into; } } if (hit.ceil && this.v.y > 0) this.v.y = 0;
    if (hit.ground && this.v.y <= .01) { if (!this.ground) this.onLand(); this.v.y = 0; touched = true; if (was) this.rise = Math.max(-.5, Math.min(.5, (this.rise ?? 0) + y0 - this.p.y)); } // the feet are on the stair at once, the body rolls up after them
    this.rise = (this.rise ?? 0) * Math.exp(-dt * 13);
    if (!touched) { this.airTime += dt; } else { this.airTime = 0; if (!this.ground) this.ground = true; this.climbLeft = MOVE.climbTime; this.canDash = true; if (this.wall) this.leave(); this.safeT = (this.safeT ?? 0) + dt; if (this.safeT > 1) { this.safeT = 0; this.safe.copy(this.p); } }
    if (!touched && this.airTime > .05) this.ground = false; if (this.p.y < -6 || !(this.game.freeRun && this.fly) && (Math.abs(this.p.x) > 75 || Math.abs(this.p.z) > 60)) { this.p.copy(this.safe); this.v.set(0, 0, 0); }
  }
  onLand() {
    const flew = !!this.fly, drop = -this.v.y, along = Math.hypot(this.v.x, this.v.z); if (flew) this.stopFly(); const spent = this.spent; this.spent = false; this.flip = 9;
    if (flew && along > 4) { const v = Math.min(17, along); this.v.x *= v / along; this.v.z *= v / along; this.carry = .9; this.settled = .34; this.ground = true; this.big = this.diving = false; this.gain(.3); this.cam.dip = .22; this.cam.kick = Math.max(this.cam.kick, 4); this.noise(12); this.game.audio?.play('land'); this.game.fx?.ring(this.p, .7); return; } // straight on into the run
    const tumble = this.diving; if (!(tumble && drop > 6) && (flew && drop > 3 || this.big && drop > 8 || drop > MOVE.heavy && !spent)) this.deep = 0; if (spent && drop > 8) this.sprawl = 0; this.big = false; if (tumble && drop > 6) { // the fall becomes speed: down, over the shoulder, and off again
      const h = Math.hypot(this.v.x, this.v.z), d = h > .5 ? t1.set(this.v.x / h, 0, this.v.z / h) : t1.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), v = Math.min(18, Math.max(h, 6) + drop * .28); this.v.x = d.x * v; this.v.z = d.z * v; this.roll = .42; this.gain(.3); this.diving = false; this.ground = true; this.cam.dip = .3; this.cam.kick = Math.max(this.cam.kick, 6); this.noise(12); this.game.audio?.play('dodge'); this.game.fx?.ring(this.p, .8); return; }
    this.diving = false; if (drop > 9) this.noise(20); if (drop > MOVE.heavy) this.flow = 0; const fall = -this.v.y, k = clamp01(fall / MOVE.heavy); this.cam.dip = .42 * k; this.land = k > .45 ? k : this.land; this.ground = true; if (fall > MOVE.heavy) { this.game.audio?.play('land_heavy'); this.cam.shake = Math.max(this.cam.shake, .55); this.game.fx?.ring(this.p, 1.5); if (this.deep === 0) this.game.power?.slam(this.p, clamp01((fall - 9) / 14)); this.game.stage.world.solid.blast(this.p, 3.5, 3); } else if (fall > 3) this.game.audio?.play('land'); }
  pose(dt, moving, most) {
    const b = this.body, F = this.fight, hv = Math.hypot(this.v.x, this.v.z); let w, rate = 16;
    if (!this.wall && F.step < 0 && hv > .4 && !(F.dodging && !this.push)) this.yaw = turnTo(this.yaw, Math.atan2(-this.v.z, this.v.x), 1 - Math.exp(-dt * (this.ground ? 12 : 7)));
    const turn = Math.atan2(Math.sin(this.yaw - (this.lastYaw ?? this.yaw)), Math.cos(this.yaw - (this.lastYaw ?? this.yaw))) / Math.max(dt, .001); this.lastYaw = this.yaw; this.lean = (this.lean ?? 0) + (Math.max(-.45, Math.min(.45, -turn * hv * .012)) - (this.lean ?? 0)) * (1 - Math.exp(-dt * 7));
    // What the body does comes from recorded people wherever there is a recording (see motion.js); the rest is drawn in poses.js.
    const M = b.motion, near = this.game.hunter?.near(9), blow = ['jab', 'cross', 'kick'][F.step], fly = this.fly, seek = (n, k, o = {}) => M.play(n, { at: M.len(n) * k, fade: .08, ...o }); let real = true; rate = 34;
    if (this.takeoff >= 0 && this.runOff) seek('fly_leap', this.takeoff / .8, { fade: .06 }); else if (this.takeoff >= 0) seek('fly_takeoff', Math.min(.98, this.takeoff / .85 * .9), { fade: .1 });
    else if (this.surging < .85 && !fly) { w = poses.surge(this.surging / .85); rate = 30; real = false; if (hv > 2 && this.ground) { const l = M.go(hv, dt).step(dt); w.fl = [...l.fl]; w.fr = [...l.fr]; w.tl = l.tl; w.tr = l.tr; w.kl = [...l.kl]; w.kr = [...l.kr]; w.hip = [...l.hip]; } }
    else if (this.hurt > .15) M.play(this.hurtBy ?? 'hit_chest', { at: (1 - this.hurt) * .42, fade: .05 });
    else if (F.dodging) { const d = this.dodgeWay ?? t1.set(-1, 0, 0), f = d.x * Math.cos(this.yaw) - d.z * Math.sin(this.yaw), r = d.x * Math.sin(this.yaw) + d.z * Math.cos(this.yaw); seek(Math.abs(f) >= Math.abs(r) ? (f > 0 ? 'dodge_fwd' : 'dodge_back') : r > 0 ? 'dodge_right' : 'dodge_left', Math.min(.98, F.inDodge / FIGHT.dodge), { fade: .06 }); }
    else if (blow) { const c = M.info[blow].contact, at = FIGHT.hitAt[F.step], end = FIGHT.hitEnd[F.step], wind = Math.min(c, .30); M.play(blow, { at: F.t < at ? c - wind * (1 - (F.t / at) ** 1.4) : c + (F.t - at) / (end - at) * .42, fade: .06 }); rate = 60; }
    else if (this.roll > 0) seek('roll', .10 + .62 * (1 - this.roll / .42), { fade: .05 }); else if (this.hop) seek('vault', Math.min(.98, this.hop.t), { fade: .07 });
    else if (fly) { // hover, forward, the two banks, the dive and the brake, crossfaded; pitch and roll are laid on top below
      const v = this.v.length(), side = fly.bank, burst = Math.min(fly.burst, fly.t);
      if (fly.leap < .78) M.play('fly_leap', { at: fly.leap, fade: .1 }); else if (fly.settle > .02) M.play('fly_settle', { at: fly.settle, fade: .16 }); else if (fly.still && fly.brake < 1) M.play('fly_brake', { fade: .12 }); else if (v < 4.5) M.play('fly_hover', { fade: .35 }); else if (this.v.y < -v * .72) M.play('fly_dive', { fade: .22 });
      else { M.play(burst < FLY.burst || v < 8 ? 'fly_forward' : 'fly_cruise', { fade: burst < FLY.burst ? .14 : .42 }); M.beside(side > 0 ? 'fly_bank_l' : 'fly_bank_r', Math.min(.95, Math.abs(side) * 1.05) * (burst < FLY.burst ? .5 : 1)); } rate = 26; }
    else if (this.diving) M.play('fly_dive', { fade: .15 });
    else if (this.wall?.type === 'climb') { w = poses.climb(this.phase); rate = 22; real = false; } else if (this.wall) { const side = Math.sign(-this.wall.n.x * Math.sin(this.yaw) - this.wall.n.z * Math.cos(this.yaw)) || 1; seek(side > 0 ? 'wall_run_r' : 'wall_run_l', (this.phase * 1.1) % 1, { fade: .1 }); } else if (this.dash > 0) M.play('fly_forward', { fade: .06 }); else if (this.flip < .95) M.play('air_flip', { at: .20 + this.flip * .62, fade: .1 }); else if (this.spent && !this.ground) M.play('air_fall', { fade: .3 }); else if (this.sprawl < .62) M.play('air_impact', { at: this.sprawl, fade: .06 }); else if (this.mantling > 0) { w = poses.mantle(); real = false; rate = 18; }
    else if (!this.ground) { if (this.big && (this.v.y > -9 || hv > 6)) M.play('fly', { fade: .16 }); else if (this.airTime > .06 || this.v.y > 2) { if (hv > 4 && this.v.y > -5) M.play('run_jump', { at: Math.min(.55, .16 + this.airTime * .5), fade: .1 }); else M.play('jump_loop', { fade: .22 }); } else if (!M.now && !M.gait) M.play('jump_loop'); }
    else if (this.deep < 1.45 && (hv < 3 || this.deep < .45)) M.play('fly_land', { at: this.deep + .06, fade: .05 });
    else if (this.crouched) { if (hv > .3) seek('crouch_walk', this.phase = (this.phase + dt * hv / 1.54) % 1, { fade: .2 }); else M.play('crouch', { fade: .2 }); }
    else if (this.land > .1 && hv < 3) M.play('jump_land', { at: .30 + (1 - this.land) * .55, fade: .06 });
    else if (this.skid > 0 || this.stopping > 0 && hv > .25) M.play('stop', { at: Math.min(M.len('stop') - .02, M.info.stop.still - .22 + (this.skid > 0 ? .24 - this.skid : .5 - this.stopping)), fade: .09 });
    else if (hv > .5) M.go(hv, dt); else if (near) M.play('guard', { fade: .25 }); else M.idle(this.game.hunter?.near(30) || this.game.stage.memory.alert.stage >= 2 ? 'alert' : 'calm');
    if (real) { w = M.step(dt); if (M.gait) { w.turn[0] += this.lean * .55; w.chest[0] += this.lean * .3; w.head[0] -= this.lean * .4; if (this.settled > 0) { const k = Math.sin(Math.min(1, this.settled / .34) * Math.PI * .5); w.hip[1] -= .055 * k; w.turn[2] -= .16 * k; w.chest[2] += .10 * k; } } if (b.look) w.head[1] *= .3; if (this.wasReal === false) this.ease = .18; this.ease = Math.max(0, (this.ease ?? 0) - dt); if (this.ease > 0) rate = 16; } else if (w.fl.length && !(hv > 2 && this.surging < .85)) M.step(0); this.wasReal = real;
    if (this.charge > .12 && this.ground && hv <= 2 && this.takeoff < 0) { const k = clamp01(this.charge / MOVE.charge); w = poses.charge(k); rate = 18; this.wasReal = false; } else if (this.charge > .12 && this.ground && hv > 2) { const k = clamp01(this.charge / MOVE.charge); w.turn[2] += .2 * k; w.hip[1] -= .05 * k; }
    // Flight only: he tips toward where he is going and rolls into the turn. A small drawn layer, not recorded motion.
    let tip = 0, k2 = 1; if (fly) { const v = this.v.length(), k = smooth((v - 3) / 8) * (this.takeoff < 0); fly.pitch += ((v > .5 ? Math.asin(Math.max(-1, Math.min(1, this.v.y / v))) : 0) * k - fly.pitch) * (1 - Math.exp(-dt * 6)); fly.bank += (Math.max(-1, Math.min(1, turn * .32)) - fly.bank) * (1 - Math.exp(-dt * 5)); tip = -fly.pitch * .85; k2 = 1 - Math.min(1, fly.settle * 3); tip *= k2; w.turn[0] -= fly.bank * .25 * k * k2; w.head[1] += fly.bank * .22 * k * k2; w.hip[1] += Math.sin(b.clock * 1.9) * .012 * (1 - k); } b.quick = M.name === 'idle_alert';
    b.want = w; b.rate = rate; b.spin = this.roll > 0 || this.hop ? 0 : (b.spin ?? 0) + ((fly ? tip : this.diving && !this.ground ? .65 : 0) - (b.spin ?? 0)) * (1 - Math.exp(-dt * (this.ground ? 16 : 9))); if (Math.abs(b.spin) < .004) b.spin = 0; b.position.copy(this.p); b.position.y += this.rise ?? 0; b.yaw = this.yaw; t1.copy(this.v).applyAxisAngle(UP, -this.yaw); b.vel.copy(t1); b.look = this.game.hunter?.near(14) ? this.game.hunter.body.eyes(this.eyeTo ??= V()) : null; b.mood = F.step >= 0 || this.charge > .2 ? 'hard' : this.hurt > .1 ? 'hurt' : 'calm'; b.group.updateMatrixWorld(true); b.update(dt); }

  /** The camera is on elastic: a sudden burst leaves it behind, then it catches up, a touch too far, and settles. */
  stretch(dt, v, calm) {
    const c = this.cam; c.easy = (c.easy ?? v) + (v - (c.easy ?? v)) * (1 - Math.exp(-dt * 1.8)); const want = this.fly || this.takeoff >= 0 ? Math.max(-.15, Math.min(1.9, (v - c.easy) * .17)) * calm : 0; c.pull ??= 0; c.pullV ??= 0; c.pullV += ((want - c.pull) * 46 - c.pullV * 8.5) * dt; c.pull += c.pullV * dt; return c.pull; }
  /** Behind the right shoulder, low, wide when fast. */
  camera(dt, cam) {
    const c = this.cam, w = this.game.stage.world, v = this.speed, calm = this.game.calm ? .35 : 1, indoors = this.feetRoom >= 0; c.kick += -c.kick * (1 - Math.exp(-dt * 3.5)); c.dip += -c.dip * (1 - Math.exp(-dt * 7)); c.shake = Math.max(0, c.shake - dt * 1.7);
    const base = this.fly ? 2.1 : indoors ? 2.15 : this.game.hunter?.near(6) ? 3.9 : 3.1, seen = this.fly ? Math.min(v, 17) : v, arm = armAt(base, seen) * (this.crouched ? .85 : 1) + this.stretch(dt, v, calm); c.arm += (arm - c.arm) * (1 - Math.exp(-dt * 4)); c.fov += (fovAt(58, seen, c.kick * calm) - c.fov) * (1 - Math.exp(-dt * 7));
    // Banking: the harder he turns at speed, the more the picture leans into it (the tangent of the turn, as a runner leans).
    const turned = Math.atan2(Math.sin(this.yaw - (c.was ?? this.yaw)), Math.cos(this.yaw - (c.was ?? this.yaw))) / Math.max(dt, .001); c.was = this.yaw; c.turn = (c.turn ?? 0) + (turned - (c.turn ?? 0)) * (1 - Math.exp(-dt * 5)); const bank = Math.max(-.075, Math.min(.075, Math.atan(v * c.turn / 9.81) * .09)) * (v > 5 ? 1 : 0);
    const lag = 1 - Math.exp(-dt * (this.fly ? 70 : v > 14 ? 24 : 15)); c.at.x += (this.p.x - c.at.x) * lag; c.at.z += (this.p.z - c.at.z) * lag; c.at.y += (this.p.y - c.at.y) * (1 - Math.exp(-dt * (this.ground ? 10 : this.fly ? 60 : 18)));
    // If nobody touches the look control at speed, drift behind him.
    if (this.idleLook > 1.1 && Math.hypot(this.v.x, this.v.z) > 3 && !this.wall) c.yaw = turnTo(c.yaw, Math.atan2(-this.v.z, this.v.x), 1 - Math.exp(-dt * .9));
    const back = V(-Math.cos(c.yaw) * Math.cos(c.pitch), Math.sin(c.pitch), Math.sin(c.yaw) * Math.cos(c.pitch)), right = V(Math.sin(c.yaw), 0, Math.cos(c.yaw)), high = (this.crouched ? .95 : 1.46) - c.dip, head = c.at.clone().setY(c.at.y + high), side = this.wall?.type === 'run' ? 1.6 * Math.sign(right.dot(this.wall.n) || 1) : this.game.hunter?.near(5) ? 1.05 : this.fly ? .25 : .46; c.side += (side - c.side) * (1 - Math.exp(-dt * 4));
    const sideHit = w.ray(head, right.clone().multiplyScalar(Math.sign(c.side)), Math.abs(c.side) + .25), s = sideHit ? Math.max(0, sideHit.distance - .25) * Math.sign(c.side) : c.side; head.addScaledVector(right, s); let far = c.arm; const hits = []; for (const [x, y] of [[0, 0], [.18, .1], [-.18, .1], [0, -.14]]) { const h = w.ray(t0.copy(head).addScaledVector(right, x).setY(head.y + y), back, c.arm + .3); if (h) hits.push(Math.max(.35, h.distance - .28)); }
    // A post or a cable crosses one or two of the four feelers: let it pass in front, do not jump forward for it.
    if (hits.length > 2 || hits.some((h) => h > c.arm - .35)) far = Math.min(far, ...hits);
    let over = 0; for (const m of w.moving) { if (Math.abs(m.x - this.p.x) > 14 || Math.abs(m.z - this.p.z) > 9) continue; carBox.min.set(m.x - m.len / 2 - .2, -.2, m.z - 1.15); carBox.max.set(m.x + m.len / 2 + .2, m.m === 'SM_Bus' ? 3.2 : 1.62, m.z + 1.15); if (carBox.containsPoint(head)) head.y = carBox.max.y + .15; eyeRay.origin.copy(head); eyeRay.direction.copy(back); const q = eyeRay.intersectBox(carBox, t2); if (q) { const near = q.distanceTo(head); if (near < 1.7) over = Math.max(over, carBox.max.y + .35 - head.y); else far = Math.min(far, near - .2); } }
    c.over = (c.over ?? 0) + (over - (c.over ?? 0)) * (1 - Math.exp(-dt * 8)); if (c.over > .01 && !w.ray(head, UP, c.over + .2)) head.y += c.over;
    // An edge of light, so a dark coat never melts into a dark street.
    const mem = this.game.stage.memory.at([this.p.x, this.p.y + 1, this.p.z]), ex = 1 / Math.max(.5, LOOK.exposure.value); w.rim.position.copy(this.p).addScaledVector(back, -1.15).addScaledVector(right, -.55); w.rim.position.y = this.p.y + 2.35; w.rimRgb.value.set(.62 + .38 * mem, .78, 1 - .45 * mem).multiplyScalar((this.fly ? 3.6 : 2.1) * ex);
    // In a fight a soft light hangs over the two of them, so every blow reads.
    const h = this.game.hunter; if (h?.near(8)) { const q = this.game.stage.soften = this.fightLamp ??= { p: V(), rgb: V() }; q.p.copy(this.p).add(h.p).multiplyScalar(.5).addScaledVector(back, .8); q.p.y = this.p.y + (indoors ? 2.3 : 3.4); q.rgb.set(.66 + .34 * mem, .76, 1 - .4 * mem).multiplyScalar((5 - 3.2 * mem) * ex); } else if (this.fly || this.takeoff >= 0) { const q = this.game.stage.soften = this.flyLamp ??= { p: V(), rgb: V() }; q.p.copy(this.p).addScaledVector(back, 1.3).addScaledVector(right, .7); q.p.y = this.p.y + 2.4; q.rgb.set(1, .82, .60).multiplyScalar((3.2 - 1.6 * mem) * ex); } else this.game.stage.soften = this.game.rescue?.lamp ?? null;
    if (this.game.freeRun && this.fly && (Math.abs(this.p.x) > 60 || Math.abs(this.p.z) > 46)) { const I = this.game.stage.island; for (let k = .5; k <= far + .4; k += .4) if (I.roof(head.x + back.x * k, head.z + back.z * k) > head.y + back.y * k + .3) { far = Math.max(.6, k - .5); break; } }
    c.now = far < (c.now ?? far) ? far : (c.now ?? far) + (far - (c.now ?? far)) * (1 - Math.exp(-dt * 5)); cam.position.copy(head).addScaledVector(back, c.now); const f = w.floor(cam.position, .3, 2); if (f !== null && cam.position.y < f + .22) cam.position.y = f + .22;
    // The last word is the wall's: if the lens is closer to anything than its own near plane, it comes in until it is clear.
    for (let i = 0; i < 7 && w.gap(cam.position, .3) < .17; i++) cam.position.lerp(head, .16);
    const q = c.shake ** 2 * .11 * calm, t = this.body.clock; cam.position.x += Math.sin(t * 61) * q; cam.position.y += Math.sin(t * 53 + 1) * q; cam.up.set(0, 1, 0); cam.lookAt(t1.copy(head).addScaledVector(back, -4)); const roll = (this.wall?.type === 'run' ? .12 * Math.sign(right.dot(this.wall.n)) : 0) + (this.lean ?? 0) * -.10 + bank; c.roll += (roll * calm - c.roll) * (1 - Math.exp(-dt * 6)); cam.rotateZ(c.roll);
    if (Math.abs(cam.fov - c.fov) > .02) { cam.fov = c.fov; cam.updateProjectionMatrix(); } this.body.visible = c.now > .55;
  }
}
const DOWN = V(0, -1, 0), carBox = new T.Box3(), eyeRay = new T.Ray();
