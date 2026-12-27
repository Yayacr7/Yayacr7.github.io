// Movement, fight and Hunter rules. Ports of Core/TraversalRules.h, CombatRules.h and StoryRules.h, in metres.
import { clamp01, smooth } from './memory.js';
const { min, max } = Math;
export const MOVE = { gravity: 13.72, walk: 4.8, sprint: 10.5, crouch: 2.3, jump: 6.4, leap: 15, leapForward: 7.5, charge: .45, run: 11.5, runTime: 1.6, runMin: 4.5, climb: 12.5, climbTime: 1.5, outOff: 6.2, upOff: 8.6, mantleUp: 5.6, mantleOn: 4.2, dash: 23, dashTime: .18, boostTime: 3.5, boost: 1.3, heavy: 17 };
/** Flight, in the browser game only: how fast, how hard he pushes, and what a second of it costs. */
export const FLY = { cruise: 13, fast: 25, up: 9, push: 2.4, brake: 3.2, cost: 9, least: 12, clear: 1.7, top: 62, gather: .36, launch: 17, lift: 2.5, runUp: 6, runGather: .10, runLaunch: 9.5, burst: .75, settle: 4.6 };
export const leapUp = (held) => MOVE.jump + (MOVE.leap - MOVE.jump) * smooth(held / MOVE.charge);
export const climbSpeed = (t) => MOVE.climb * (1 - clamp01(t / MOVE.climbTime) ** 2);
export const fovAt = (base, speed, kick) => base + 22 * smooth((speed - 5) / 19) + kick;
export const armAt = (base, speed) => base + 2.3 * smooth((speed - 5) / 19);

export const FIGHT = { guard: 100, guardPer: 16, guardWait: 4, hitAt: [.13, .14, .26], hitEnd: [.40, .42, .74], power: [6, 7, 15], chain: .45, dodge: .42, safe: .30, perfect: .16, rest: .25, perfectEnergy: 25, slow: .7, slowScale: .35, reach: 2.1, lunge: 4.8, surgeReach: 7.5, surgePower: 40,
  poise: 100, poisePer: 5, poiseWait: 3, windup: .62, recover: .85, breakShare: .35, craneReach: 2.3, cranePower: 36, down: 6, grow: 1.2, most: 175 };
const F = FIGHT;
export class HeroFight {
  constructor() { this.refill(); this.sinceHurt = 99; this.t = 0; this.since = 99; this.next = 0; this.landed = false; }
  refill() { this.guard = F.guard; this.step = -1; this.queued = false; this.inDodge = 99; }
  get dodging() { return this.inDodge < F.dodge; }
  get busy() { return this.step >= 0 || this.dodging; }
  begin() { this.step = this.since <= F.chain ? this.next : 0; this.t = 0; this.landed = this.queued = false; }
  attack() { if (this.dodging) return false; if (this.step >= 0) { this.queued = this.t > F.hitAt[this.step] * .5; return false; } this.begin(); return true; }
  dodge() { if (this.inDodge < F.dodge + F.rest) return false; this.step = -1; this.queued = false; this.inDodge = 0; this.next = 0; return true; }
  advance(dt) {
    this.inDodge += dt; this.sinceHurt += dt; this.since += dt; if (this.sinceHurt > F.guardWait) this.guard = min(F.guard, this.guard + F.guardPer * dt); if (this.step < 0) return 0;
    this.t += dt; let out = 0; if (!this.landed && this.t >= F.hitAt[this.step]) { this.landed = true; out = this.step + 1; }
    if (this.t >= F.hitEnd[this.step]) { this.next = (this.step + 1) % 3; this.step = -1; this.since = 0; if (this.queued) this.begin(); } return out;
  }
  receive(power) { if (this.inDodge < F.perfect) return 'perfect'; if (this.inDodge < F.safe) return 'dodged'; this.step = -1; this.queued = false; this.sinceHurt = 0; this.guard = max(0, this.guard - power); return this.guard <= 0 ? 'broken' : 'hit'; }
}
export class CraneFight {
  state = 'ready'; t = 0; poise = 100; most = 100; sinceHurt = 99;
  go(s) { this.state = s; this.t = 0; }
  get down() { return this.state === 'down'; }
  advance(dt, distance, can) {
    this.t += dt; this.sinceHurt += dt; if (this.sinceHurt > F.poiseWait && !this.down) this.poise = min(this.most, this.poise + F.poisePer * dt);
    if (this.state === 'ready') { if (can && distance < F.craneReach * .85) this.go('windup'); } else if (this.state === 'windup') { if (this.t >= F.windup) { this.go('recover'); return true; } } else if (this.state === 'recover') { if (this.t >= F.recover) this.go('ready'); } else if (this.t >= F.down) { this.go('ready'); this.poise = this.most; }
    return false;
  }
  receive(power, heavy) { if (this.down) return false; this.poise -= power; this.sinceHurt = 0; if (this.poise <= 0) { this.most = min(F.most, this.most * F.grow); this.go('down'); return true; } if (heavy && this.state === 'windup' && this.t < F.windup * F.breakShare) this.go('recover'); return false; }
}
export class Brain {
  state = 'away'; t = 0; suspicion = 0; lost = 0; sinceAmbush = 999; allowed = false;
  go(s) { if (this.state !== s) { this.state = s; this.t = 0; } }
  advance(S) {
    const { dt } = S; this.t += dt; this.sinceAmbush += dt; if (!this.allowed) { this.go('away'); this.suspicion = 0; return; }
    const sees = S.sees && !(S.hidden && S.distance > 3); this.suspicion = clamp01(this.suspicion + dt * (sees ? (S.distance < 9 ? 2.2 : .9) : -.25));
    switch (this.state) {
      case 'away': if (S.stage >= 1) this.go('investigate'); break;
      case 'investigate': if (this.suspicion >= 1) { this.go('chase'); this.lost = 0; } else if (S.toGoal < 2.5) this.go('search'); break;
      case 'search': if (this.suspicion >= 1) { this.go('chase'); this.lost = 0; } else if (S.newSurge) this.go('investigate'); else if (this.t > 14 && S.stage <= 0) this.go('away'); break;
      case 'chase': this.lost = sees ? 0 : this.lost + dt; if (S.distance < 1.7 && sees && S.broken) this.go('caught'); else if (this.lost > 4.5) { this.go('search'); this.suspicion = .3; } break;
      case 'ambush': if (this.t > .9) { this.go('chase'); this.lost = 0; this.suspicion = 1; } break;
      case 'caught': if (this.t > 2) { this.go('search'); this.suspicion = 0; } break;
    }
    if (S.newSurge && S.stage === 3 && !S.indoors && this.sinceAmbush > 25 && this.state !== 'caught' && this.state !== 'ambush' && S.distance > 12) { this.go('ambush'); this.sinceAmbush = 0; }
  }
}
/** One line of the mission list while it is being played. */
export class Step {
  constructor(d) { this.d = d; this.done = 0; this.need = d.count ?? d.share ?? d.seconds ?? 0; }
  advance(f) {
    switch (this.d.type) {
      case 'cutscene': this.done = f.sceneOver ? 1 : 0; return !!f.sceneOver;
      case 'goto': this.done = f.atPlace ? 1 : 0; return !!f.atPlace;
      case 'surge': this.done += f.newSurges; return this.done >= this.need;
      case 'restore': this.done = f.share; return this.done >= this.need;
      case 'hide': if (f.seen) this.done = 0; else if (f.hidden) this.done += f.dt; return this.done >= this.need;
      case 'escape': if (f.seen || f.hunter < 12) this.done = max(0, this.done - f.dt); else this.done += f.dt; return this.done >= this.need;
    }
  }
  get share() { return this.need > 0 ? clamp01(this.done / this.need) : this.done; }
}
/** How strongly the picture is drawn instead of filmed. */
export class Look {
  value = .1; peak = 0;
  advance(dt, { memory, speed, near, indoors, scene, freeze }) {
    let w = .10 + .20 * clamp01(memory); w = max(w, .40 * smooth((speed - 9) / 12)); if (indoors) w = min(w, .20); if (near) w = max(w, .36); if (scene !== undefined) w = scene; this.peak = max(0, this.peak - dt * 2); w = max(w, this.peak); if (freeze) w = 1; this.value += (w - this.value) * min(1, (w > this.value ? 14 : 3) * dt); return this.value;
  }
}
