// The people on the pavement. In the dark they stand together and wait; when light comes back they turn, point and start to walk.
import * as T from 'three/webgpu';
import { Person } from './people.js';
import * as poses from './poses.js';
export class Crowd {
  constructor(game, most) {
    this.game = game; const list = game.stage.info.crowd; this.all = list.map(([k, x, y, yaw], i) => ({ k, p: new T.Vector3(x, 0, -y), home: x, yaw: yaw * Math.PI / 180, face: yaw * Math.PI / 180, seed: i * 1.7 + 1, awe: 0, v: 0, dir: i % 2 ? 1 : -1, phase: i * .37 % 1, mine: null })); for (const c of this.all) { const f = game.stage.world.floor(c.p, 1, 2); c.p.y = f ?? 0; }
    this.pool = [0, 1, 2, 3].map((k) => Array.from({ length: Math.ceil(most / 4) }, (_, i) => { const p = new Person('CIVILIAN' + (k + 1), game.stage.scene, i * 4 + k + 1); p.visible = false; p.free = true; return p; }));
    this.eye = new T.Vector3(); this.tick = 0;
  }
  show(on) { this.off = !on; if (!on) for (const c of this.all) if (c.mine) { c.mine.visible = false; c.mine.free = true; c.mine = null; } }
  update(dt, cam) {
    if (this.off) return; const g = this.game, m = g.stage.memory, pl = g.player.p, h = g.hunter; this.tick++;
    if (this.tick % 12 === 1) { // the nearest ones get bodies
      const byDist = this.all.map((c) => [c, c.p.distanceTo(cam.position)]).sort((a, b) => a[1] - b[1]), left = this.pool.map((q) => q.length), keep = new Set(); for (const [c, d] of byDist) if (d < 55 && left[c.k] > 0) { left[c.k]--; keep.add(c); }
      for (const c of this.all) if (c.mine && !keep.has(c)) { c.mine.visible = false; c.mine.free = true; c.mine = null; } for (const c of keep) if (!c.mine) { const b = this.pool[c.k].find((x) => x.free); if (b) { b.free = false; b.visible = true; c.mine = b; b.fresh = true; } }
    }
    for (const c of this.all) {
      const b = c.mine, lit = m.at([c.p.x, 1, c.p.z]), scared = h?.active && h.p.distanceTo(c.p) < 7, near = pl.distanceTo(c.p); if (m.pulse && Math.hypot(m.pulse.p[0] - c.p.x, m.pulse.p[2] - c.p.z) < m.pulse.r + 3 && c.awe <= 0 && !c.sawIt) { c.awe = 5 + c.seed % 3; c.sawIt = true; } if (!m.pulse) c.sawIt = false; c.awe -= dt;
      const want = scared ? 3.2 : lit > .7 && c.awe <= 0 && c.k !== 1 ? 1.15 : 0; if (scared) c.dir = Math.sign(c.p.x - h.p.x) || 1; c.v += (want - c.v) * Math.min(1, dt * 3); const nx = c.p.x + c.v * c.dir * dt; if (Math.abs(nx) > 44) c.dir *= -1; else if (c.v > .05) { const i = g.nav.at(nx, c.p.y, c.p.z, 1); if (i >= 0 && Math.abs(g.nav.y[i] - c.p.y) < .3 && Math.hypot(g.nav.x(i) - nx, g.nav.z(i) - c.p.z) < .5 && !this.all.some((o) => o !== c && Math.abs(o.p.z - c.p.z) < .5 && (o.p.x - nx) * c.dir > 0 && (o.p.x - nx) * c.dir < .7)) c.p.x = nx; else { c.dir *= -1; c.v = 0; } }
      if (!b) continue; const face = c.v > .2 ? (c.dir > 0 ? 0 : Math.PI) : c.awe > 0 || near < 4 ? Math.atan2(-(pl.z - c.p.z), pl.x - c.p.x) : c.face; c.yaw += Math.atan2(Math.sin(face - c.yaw), Math.cos(face - c.yaw)) * Math.min(1, dt * 3.5); c.phase = (c.phase + dt * c.v / 1.4) % 1;
      b.position.copy(c.p); b.yaw = c.yaw; b.vel.set(c.v, 0, 0); const far = cam.position.distanceTo(c.p); { // nobody stands between the lens and the player
        const ax = pl.x - cam.position.x, az = pl.z - cam.position.z, bx = c.p.x - cam.position.x, bz = c.p.z - cam.position.z, L = Math.hypot(ax, az) || 1, along = (bx * ax + bz * az) / L, off = Math.abs(bx * az - bz * ax) / L; b.visible = !(Math.abs(c.p.y - pl.y) < 3 && L < 9 && along > -.6 && along < L - .5 && off < .75); }
      b.skip = (b.skip ?? 0) + dt; if (far > 22 && this.tick % 3 !== c.k % 3 && !b.fresh) continue;
      let w = c.v > .15 ? poses.locomotion(c.phase, Math.max(.9, c.v)) : poses.stand(b.clock, c.seed); if (c.v < .15) poses.hands(w, c.awe > 3 ? 'point' : c.awe > 0 ? 'chest' : lit > .5 ? 'rest' : ['hold', 'fold', 'rest', 'hip'][Math.floor(c.seed) % 4]); b.want = w; b.look = near < 9 || c.awe > 0 ? g.player.body.eyes(b.lookAt ??= new T.Vector3()) : null; b.group.updateMatrixWorld(true); b.update(Math.min(b.skip, .1), b.fresh); b.skip = 0; b.fresh = false;
    }
  }
}
