// The people on the pavement. In the dark they stand together and wait; when light comes back they turn, point and start to walk; when Crane runs, they run.
// They walk on the city's walking mesh with navcat's crowd: round lamps, round cars and round each other.
import * as T from 'three/webgpu';
import { crowd as flock } from 'navcat/blocks';
import { ALL } from './nav.js';
import { Person } from './people.js';
import * as poses from './poses.js';
const F = flock.CrowdUpdateFlags, FLAGS = F.ANTICIPATE_TURNS | F.OBSTACLE_AVOIDANCE | F.SEPARATION | F.OPTIMIZE_VIS;
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
export class Crowd {
  constructor(game, most) {
    this.game = game; const mesh = this.mesh = game.nav.mesh; this.sim = flock.create(.4);
    this.all = game.stage.info.crowd.map(([k, x, y, yaw], i) => { const at = game.nav.at(x, 0, -y, 2)?.p ?? [x, 0, -y], c = { k, p: new T.Vector3(...at), home: at, side: Math.sign(at[2]), yaw: yaw * Math.PI / 180, face: yaw * Math.PI / 180, seed: i * 1.7 + 1, awe: 0, v: 0, phase: i * .37 % 1, mine: null, mode: 'wait', t: 2 + i % 7, fear: 0 };
      c.id = flock.addAgent(this.sim, mesh, at, { radius: .3, height: 1.75, maxAcceleration: 9, maxSpeed: 1.2, collisionQueryRange: 3.2, separationWeight: 1.4, updateFlags: FLAGS, queryFilter: ALL }); c.a = this.sim.agents[c.id]; return c; });
    this.pool = [0, 1, 2, 3].map((k) => Array.from({ length: Math.ceil(most / 4) }, (_, i) => { const p = new Person('CIVILIAN' + (k + 1), game.stage.scene, i * 4 + k + 1); p.visible = false; p.free = true; return p; }));
    this.eye = new T.Vector3(); this.tick = 0;
  }
  show(on) { this.off = !on; if (!on) for (const c of this.all) if (c.mine) { c.mine.visible = false; c.mine.free = true; c.mine = null; } }
  /** Everyone back where the night began. */
  reset() { for (const c of this.all) { flock.resetMoveTarget(this.sim, c.id); c.a.position.splice(0, 3, ...c.home); c.a.velocity.fill(0); c.a.corridor.position = [...c.home]; const h = this.game.nav.at(...c.home); if (h) c.a.corridor.path = [h.ref]; c.p.set(...c.home); c.mode = 'wait'; c.fear = c.awe = 0; c.t = 2 + c.seed % 7; c.face = c.yaw; } }
  /** The ones who are running: cars stop for them. */
  get running() { return this.off ? [] : this.all.filter((c) => c.mode === 'panic').map((c) => c.p); }
  send(c, p, speed) { const h = this.game.nav.at(...p, 1.5); if (!h) return false; c.a.maxSpeed = speed; return flock.requestMoveTarget(this.sim, c.id, h.ref, h.p); }
  /** Away from him, on this side of the street if there is one, and never past him to get there. */
  flee(c, from) {
    let best = null, score = -1e9; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + c.seed, r = 13 + (i * 5 + c.seed) % 9, x = c.p.x + Math.cos(a) * r, z = c.p.z + Math.sin(a) * r, h = Math.abs(x) < 48 && this.game.nav.at(x, 0, z, 1.5); if (!h) continue;
      const far = Math.hypot(h.p[0] - from.x, h.p[2] - from.z), past = (from.x - c.p.x) * Math.cos(a) + (from.z - c.p.z) * Math.sin(a), s = far - Math.max(0, past) * 1.5 - (Math.sign(h.p[2]) !== c.side ? 7 : 0) - (Math.abs(h.p[2]) < 8 ? 9 : 0); if (s > score) { score = s; best = h.p; } }
    return best && this.send(c, best, 4.2 + c.seed % 3 * .5);
  }
  scare(c, from) { if (c.mode === 'panic') { c.t = Math.max(c.t, 3); return; } c.mode = 'panic'; c.t = 6 + c.seed % 4; c.freeze = c.seed % 5 < 1.6 ? 1.6 : .15 + c.seed % 1 * .35; c.from = from; c.ran = false; }
  update(dt, cam) {
    if (this.off) return; const g = this.game, m = g.stage.memory, pl = g.player.p, h = g.hunter; this.tick++;
    if (this.tick % 12 === 1) { // the nearest ones get bodies
      const byDist = this.all.map((c) => [c, c.p.distanceTo(cam.position)]).sort((a, b) => a[1] - b[1]), left = this.pool.map((q) => q.length), keep = new Set(); for (const [c, d] of byDist) if (d < 55 && left[c.k] > 0) { left[c.k]--; keep.add(c); }
      for (const c of this.all) if (c.mine && !keep.has(c)) { c.mine.visible = false; c.mine.free = true; c.mine = null; } for (const c of keep) if (!c.mine) { const b = this.pool[c.k].find((x) => x.free); if (b) { b.free = false; b.visible = true; c.mine = b; b.fresh = true; } }
    }
    const danger = h?.active && !g.scene && ['chase', 'ambush'].includes(h.brain.state) ? h.p : null, blows = danger && h.fight.state !== 'ready'; let loud = 0;
    for (const c of this.all) {
      if (danger && Math.abs(danger.y - c.p.y) < 4) { const d = danger.distanceTo(c.p); if (d < (blows ? 11 : 8.5)) { if (c.mode !== 'panic') loud++; this.scare(c, danger); } }
      else if (h?.active && c.mode !== 'panic' && h.p.distanceTo(c.p) < 2.2) this.scare(c, h.p);
      if (c.mode === 'panic') { // fear spreads
        c.t -= dt; c.freeze -= dt; if (c.freeze <= 0 && !c.ran) { c.ran = true; if (!this.flee(c, c.from)) c.freeze = 9; for (const o of this.all) if (o.mode !== 'panic' && o.p.distanceTo(c.p) < 3.5) this.scare(o, c.from); }
        if (c.ran && c.a.targetState !== 0 && Math.hypot(c.a.targetPosition[0] - c.p.x, c.a.targetPosition[2] - c.p.z) < 1 && danger && danger.distanceTo(c.p) < 12) this.flee(c, danger); if (c.t <= 0) { c.mode = 'wait'; c.t = 3 + c.seed % 5; flock.resetMoveTarget(this.sim, c.id); }
      } else {
        const lit = m.at([c.p.x, 1, c.p.z]); if (m.pulse && Math.hypot(m.pulse.p[0] - c.p.x, m.pulse.p[2] - c.p.z) < m.pulse.r + 3 && c.awe <= 0 && !c.sawIt) { c.awe = 5 + c.seed % 3; c.sawIt = true; flock.resetMoveTarget(this.sim, c.id); c.mode = 'wait'; } if (!m.pulse) c.sawIt = false; c.awe -= dt; c.t -= dt;
        if (c.mode === 'wait' && c.t <= 0 && c.awe <= 0 && lit > .6 && c.k !== 1) { const way = Math.sin(c.seed * 9 + this.tick) > 0 ? 1 : -1, x = c.p.x + way * (9 + c.seed % 12); c.t = 4; if (Math.abs(x) < 46 && this.send(c, [x, 0, c.home[2] + Math.sin(c.seed + this.tick) * .7], 1.05 + c.seed % 4 * .12)) { c.mode = 'walk'; c.t = 30; } }
        else if (c.mode === 'walk' && (c.t <= 0 || Math.hypot(c.a.targetPosition[0] - c.p.x, c.a.targetPosition[2] - c.p.z) < .7)) { c.mode = 'wait'; c.t = 3 + (c.seed + this.tick) % 9; flock.resetMoveTarget(this.sim, c.id); }
      }
    }
    if (loud) g.bark('civilian_panic', 'SOMEONE', 16);
    flock.update(this.sim, this.mesh, Math.max(dt, 1e-4));
    for (const c of this.all) {
      const b = c.mine, near = pl.distanceTo(c.p), A = c.a; if (near < .8 && near > .01 && Math.abs(pl.y - c.p.y) < 1.5) { const k = (.8 - near) / near * .5, n = g.nav.at(c.p.x + (c.p.x - pl.x) * k, c.p.y, c.p.z + (c.p.z - pl.z) * k, .3); if (n) { A.position[0] = n.p[0]; A.position[2] = n.p[2]; } } // someone steps aside for him
      c.v += (Math.hypot(A.velocity[0], A.velocity[2]) - c.v) * Math.min(1, dt * 8); c.p.set(A.position[0], c.p.y, A.position[2]);
      if (!b) continue; const f0 = g.stage.world.floor(this.eye.copy(c.p).setY(c.p.y + .1), .7, 1.2); c.p.y += ((f0 ?? A.position[1]) - c.p.y) * Math.min(1, dt * 12);
      const lit = m.at([c.p.x, 1, c.p.z]), panic = c.mode === 'panic', face = c.v > .2 ? Math.atan2(-A.velocity[2], A.velocity[0]) : panic ? Math.atan2(-(c.from.z - c.p.z), c.from.x - c.p.x) : c.awe > 0 || near < 4 ? Math.atan2(-(pl.z - c.p.z), pl.x - c.p.x) : c.face; c.yaw = turn(c.yaw, face, Math.min(1, dt * (panic ? 9 : 4))); c.phase = (c.phase + dt * c.v / (c.v > 2.6 ? 2.3 : 1.4)) % 1;
      b.position.copy(c.p); b.yaw = c.yaw; b.vel.set(c.v, 0, 0); const far = cam.position.distanceTo(c.p); { // nobody stands between the lens and the player
        const ax = pl.x - cam.position.x, az = pl.z - cam.position.z, bx = c.p.x - cam.position.x, bz = c.p.z - cam.position.z, L = Math.hypot(ax, az) || 1, along = (bx * ax + bz * az) / L, off = Math.abs(bx * az - bz * ax) / L; b.visible = !(Math.abs(c.p.y - pl.y) < 3 && L < 9 && along > -.6 && along < L - .5 && off < .75); }
      b.skip = (b.skip ?? 0) + dt; if (far > 22 && this.tick % 3 !== c.k % 3 && !b.fresh) continue;
      const M = b.motion, hold = Math.min(b.skip, .1); if (c.v > .15) M.go(Math.max(.7, c.v), hold); else if (panic) M.play('crouch', { fade: .25 }); else M.play(['wait_a', 'wait_b', 'wait_c', 'idle_hips', 'idle_crossed'][Math.floor(c.seed) % 5], { fade: .5 }); const w = M.step(hold); const sign = c.v < .15 ? panic ? 'chest' : c.awe > 3 ? 'point' : c.awe > 0 ? 'chest' : lit > .5 ? null : ['hold', null, null, null, null][Math.floor(c.seed) % 5] : null; if (sign) poses.hands(w, sign);
      b.want = w; b.rate = panic ? 24 : 18; b.look = panic ? (c.v < .15 ? h.body?.eyes(b.lookAt ??= new T.Vector3()) : null) : near < 9 || c.awe > 0 ? g.player.body.eyes(b.lookAt ??= new T.Vector3()) : null; b.group.updateMatrixWorld(true); b.update(Math.min(b.skip, .1), b.fresh); b.skip = 0; b.fresh = false;
    }
  }
}
