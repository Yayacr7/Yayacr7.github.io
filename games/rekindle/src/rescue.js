// The two people Micah can stop for. Each is a real place in the dark street; a surge close by is the only thing that helps, and everybody sees it.
import * as T from 'three/webgpu';
import { Person } from './people.js';
import * as poses from './poses.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), UP = V(0, 1, 0);
export const RESCUE = { ladder: { secs: 50, goal: 'Surge next to the ladder' }, nurse: { secs: 45, goal: 'Give the nurse light' } };
export class Rescue {
  constructor(game, kind) {
    this.game = game; this.kind = kind; this.left = RESCUE[kind].secs; this.done = 0; const g = game, w = g.stage.world, m = g.stage.memory, pl = g.player.p; let best = null, score = 1e9;
    for (let x = -42; x <= 42; x += 2.8) for (const s of [-1, 1]) { const p = V(x, 0, s * 13), d = p.distanceTo(pl), n = g.nav.at(x, 0, p.z, .5); if (!n || d < 9) continue; const e = V(x, 1.6, p.z), wall = w.ray(e, V(0, 0, s), 6), high = w.ray(V(x, 3.6, p.z), V(0, 0, s), 6); if (!wall || !high || Math.abs(high.distance - wall.distance) > .25) continue;
      const z = p.z + s * (wall.distance - 1.05), base = V(x, .1, z); if (w.ray(base, UP, 4.6) || w.ray(V(x + .5, .1, z), UP, 4.6) || !g.nav.at(x, 0, z, .3) || g.crowd.all.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 1.1)) continue; const k = Math.abs(d - 19) + m.at([x, 1, z]) * 60; if (k < score) { score = k; best = { x, z, s }; } }
    this.at = best ? V(best.x, w.floor(V(best.x, .3, best.z), .5, 1) ?? 0, best.z) : pl.clone(); this.side = best?.s ?? 1; this.group = new T.Group(); g.stage.scene.add(this.group);
    const P = g.saved ??= {}, body = (k, who) => { const p = P[k] ??= new Person(who, g.stage.scene, 11 + k.length); p.visible = true; p.fresh = true; return p; }, out = Math.PI / 2 * -this.side; // facing the wall
    if (kind === 'ladder') { this.climb = 1; const p = this.her = body('her', 'CIVILIAN2'); p.yaw = out; this.ladder(); } else { const p = this.her = body('her', 'CIVILIAN2'), q = this.him = body('him', 'CIVILIAN3'); q.position.copy(this.at); q.yaw = 0; p.position.copy(this.at).add(V(.25, 0, -.62 * this.side)); p.yaw = out; }
    this.y0 = this.at.y; this.clock = 0;
  }
  ladder() {
    const m = new T.MeshStandardNodeMaterial({ color: 0x8d9296, metalness: .75, roughness: .42 }), rail = new T.BoxGeometry(.045, 4.1, .07), rung = new T.CylinderGeometry(.016, .016, .42, 8).rotateZ(Math.PI / 2), G = this.group; G.position.copy(this.at); G.rotation.x = .235 * this.side; // it leans on the wall
    for (const s of [-1, 1]) { const o = new T.Mesh(rail, m); o.position.set(s * .22, 2.02, 0); G.add(o); } for (let i = 1; i < 14; i++) { const o = new T.Mesh(rung, m); o.position.y = i * .29; G.add(o); } G.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  }
  get text() { return `${RESCUE[this.kind].goal}. ${Math.ceil(this.left)} s`; }
  /** 'lit', 'missed' or nothing yet. */
  update(dt) {
    const g = this.game, m = g.stage.memory; this.clock += dt; if (!this.done) { this.left -= dt; if (m.at([this.at.x, 1, this.at.z]) > .6) this.done = 1; else if (this.left <= 0) this.done = -1; }
    const p = this.her, see = g.player.body.eyes(this.eye ??= V()); let w;
    if (this.kind === 'ladder') {
      if (this.done === 1 && this.climb > 0) this.climb = Math.max(0, this.climb - dt / 3.4); const h = .25 + this.climb * 1.6, on = this.climb > 0; p.position.set(this.at.x, this.y0 + (on ? h : 0), this.at.z + this.side * (on ? h * .235 - .34 : -.45));
      if (on) { w = poses.climb(this.done === 1 ? this.clock * .8 : .1 + Math.sin(this.clock * 7) * .004); w.head = [0, 0, this.done === 1 ? .25 : .1]; p.look = this.done ? null : see; } else { p.yaw += Math.atan2(Math.sin(-Math.PI / 2 * this.side * -1 - p.yaw), Math.cos(Math.PI / 2 * this.side - p.yaw)) * Math.min(1, dt * 5); w = poses.hands(poses.stand(p.clock, 3), 'chest'); p.look = see; p.mood = 'warm'; }
    } else { const q = this.him, pump = Math.sin(this.clock * 2.6); w = poses.kneel(p.clock, 1); w.chest = [0, 0, .28 + pump * .05]; w.gl = w.gr = .45 + pump * .3; p.look = this.done === 1 && this.clock % 5 > 3 ? see : q.eyes(this.eye2 ??= V()); p.mood = this.done === 1 ? 'warm' : 'hurt'; q.want = poses.down(1); q.group.updateMatrixWorld(true); q.update(dt, q.fresh); q.fresh = false; }
    // A phone light beside them, so they can be found in the dark.
    const f = this.done < 0 ? 0 : 1; this.lamp = f ? { p: V(this.at.x, this.at.y + (this.kind === 'ladder' ? 3.1 : 1.5), this.at.z - this.side * 1.15), rgb: V(.95, .92, 1).multiplyScalar(7 + .5 * Math.sin(this.clock * 7.3)) } : null;
    p.want = w; p.group.updateMatrixWorld(true); p.update(dt, p.fresh); p.fresh = false; return this.done && !this.told ? (this.told = true, this.done > 0 ? 'lit' : 'missed') : null;
  }
  end() { this.lamp = null; this.group.removeFromParent(); this.her.visible = false; if (this.him) this.him.visible = false; }
}
