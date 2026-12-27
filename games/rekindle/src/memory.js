// World Memory: where the city has been remembered, and how loud that is to the Hunter.
// The rules of Source/Rekindle/Core/WorldMemoryMath.h in metres. tests/rules-test.mjs compares the two.
export const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
export const smooth = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const SURGE = { radius: 15, speed: 18, soft: 3, alert: 8, alertWhole: 70, coolDelay: 4, cool: 3, floor: 40 };
export const STAGES = ['Unaware', 'Curious', 'Searching', 'Hunting'];
export const MOST = 8;

export class Field {
  spheres = [];
  add(p, radius) {
    const s = this.spheres, inside = s.findIndex((q) => dist(p, q.p) + radius <= q.target + .01);
    if (inside >= 0) return inside;
    if (s.length < MOST) return s.push({ p: [...p], r: 0, target: radius }) - 1;
    let best = 0; s.forEach((q, i) => { if (dist(p, q.p) < dist(p, s[best].p)) best = i; });
    s[best].target = Math.max(s[best].target, dist(p, s[best].p) + radius);
    return best;
  }
  advance(dt, speed) { let grew = false; for (const q of this.spheres) if (q.r < q.target) { q.r = Math.min(q.target, q.r + speed * dt); grew = true; } return grew; }
  at(p, soft) { let m = 0; for (const q of this.spheres) if (q.r > 0) m = Math.max(m, smooth((q.r - dist(p, q.p)) / soft)); return m; }
}

export class Rooms {
  /** list: { id, lo, hi, leak } in game axes. */
  constructor(list) { this.rooms = list.map((r) => ({ ...r, from: [0, 0, 0], r: 0, awake: false })); }
  in(p, pad = 0) { return this.rooms.findIndex((r) => p.every((v, i) => v >= r.lo[i] - pad && v <= r.hi[i] + pad)); }
  static to(r, p) { return dist(p, p.map((v, i) => Math.max(r.lo[i], Math.min(r.hi[i], v)))); }
  static far(r, p) { return dist(p, p.map((v, i) => v - r.lo[i] > r.hi[i] - v ? r.lo[i] : r.hi[i])); }
  surge(p, radius) {
    const at = this.in(p);
    this.rooms.forEach((r, i) => { if (!r.awake && (i === at || Rooms.to(r, p) < radius * (at >= 0 ? .35 : .6))) Object.assign(r, { awake: true, r: 0, from: [...p] }); });
    return at >= 0 ? this.rooms[at].leak : 1;
  }
  advance(dt, speed, soft) { let grew = false; for (const r of this.rooms) { const full = Rooms.far(r, r.from) + soft; if (r.awake && r.r < full) { r.r = Math.min(full, r.r + speed * dt); grew = true; } } return grew; }
  at(i, p, soft) { const r = this.rooms[i]; return r.awake && r.r > 0 ? smooth((r.r - dist(p, r.from)) / soft) : 0; }
  get share() { return this.rooms.filter((r) => r.awake).length / this.rooms.length; }
}

export class Alert {
  level = 0; quiet = 0;
  surge(cost, loud = 1) { this.level = Math.min(100, this.level + cost * loud); this.quiet = 0; }
  restored(part, whole) { if (part > 0) { this.level = Math.min(100, this.level + part * whole); this.quiet = 0; } }
  cool(dt, delay, rate, share, floorAtFull) { this.quiet += dt; const floor = Math.min(this.level, clamp01(share) * floorAtFull); if (this.quiet >= delay) this.level = Math.max(floor, this.level - rate * dt); }
  get stage() { return this.level >= 75 ? 3 : this.level >= 45 ? 2 : this.level >= 15 ? 1 : 0; }
}

export class Memory {
  constructor(rooms) {
    this.list = Object.entries(rooms).map(([id, r]) => { const [x0, y0, z0, x1, y1, z1] = r.box; return { id, leak: r.leak, lo: [x0, z0, -y1], hi: [x1, z1, -y0] }; });
    this.probes = [];
    // The street and the building fronts: what "a third of the block" is a third of.
    for (let x = -44; x <= 44; x += 4) { for (let z = -14; z <= 14; z += 4) this.probes.push([x, .5, z]); for (const z of [-15, 15]) for (const y of [5, 10]) this.probes.push([x, y, z]); }
    this.reset();
  }
  reset() { this.field = new Field(); this.rooms = new Rooms(this.list); this.alert = new Alert(); this.all = 0; this.pulse = null; this.share = 0; this.lastSurge = null; this.surges = 0; }
  surge(p, quiet = false) {
    const loud = this.rooms.surge(p, SURGE.radius);
    if (this.rooms.in(p) < 0 || loud >= .7) this.field.add(p, this.rooms.in(p) < 0 ? SURGE.radius : SURGE.radius * loud);
    this.pulse = { p: [...p], r: 0 }; this.lastSurge = [...p]; this.surges++;
    if (!quiet) this.alert.surge(SURGE.alert, loud);
    this.loud = loud;
    return loud;
  }
  /** 0 blackout, 1 remembered, at a point. */
  at(p) { const r = this.rooms.in(p), m = r >= 0 ? this.rooms.at(r, p, SURGE.soft) : this.field.at(p, SURGE.soft); return Math.max(this.all, m); }
  advance(dt, watched = true) {
    const grew = this.field.advance(dt, SURGE.speed) | this.rooms.advance(dt, SURGE.speed, SURGE.soft);
    if (grew) {
      const now = .88 * this.probes.reduce((a, p) => a + (this.field.at(p, SURGE.soft) > .5), 0) / this.probes.length + .12 * this.rooms.share;
      if (watched) this.alert.restored((now - this.share) * (this.loud ?? 1), SURGE.alertWhole);
      this.share = Math.max(this.share, now);
    }
    if (this.pulse) { this.pulse.r += SURGE.speed * 1.35 * dt; if (this.pulse.r > SURGE.radius * 1.9) this.pulse = null; }
    if (watched) this.alert.cool(dt, SURGE.coolDelay, SURGE.cool, this.share, SURGE.floor);
  }
}
