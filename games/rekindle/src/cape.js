// Micah's cloak: three strings of seven beads (left, middle, right) hung from his chest, moved in the world and turned into bones.
// The cloth itself was cut and hung in Blender; here it only has to swing, stream and stay out of his body, so it costs almost nothing.
import * as T from 'three/webgpu';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), COLS = ['L', 'C', 'R'], N = 7, STEP = 1 / 120;
const Y = V(), X = V(), Z = V(), a = V(), b = V(), c = V(), m = new T.Matrix4(), inv = new T.Matrix4(), q = new T.Quaternion(), qi = new T.Quaternion();
const frame = (along, across, out) => { Y.copy(along).normalize(); Z.copy(across).addScaledVector(Y, -across.dot(Y)); if (Z.lengthSq() < 1e-8) Z.set(0, 0, 1).addScaledVector(Y, -Y.z); Z.normalize(); X.crossVectors(Y, Z); return out.setFromRotationMatrix(m.makeBasis(X, Y, Z)); };
/** Drag of the air on cloth, and how much of its hung shape a row keeps (shoulders yes, hem hardly). */
export const CLOTH = { drag: 1.5, gravity: 9.8, keep: [1, .55, .10, .045, .025, .014, .008], damp: .7, wind: V() };

export class Cape {
  constructor(body) {
    this.body = body; const J = body.J, B = body.B, chest = J.chest;
    this.rest = COLS.map((s) => Array.from({ length: N }, (_, i) => J[`cape${s}${i + 1}`].clone().sub(chest)));
    this.p = this.rest.map((r) => r.map((v) => v.clone())); this.o = this.p.map((r) => r.map((v) => v.clone())); this.goal = this.p.map((r) => r.map((v) => v.clone()));
    this.down = this.rest.map((r) => r.slice(1).map((v, i) => v.distanceTo(r[i]))); this.wide = [0, 1].map((k) => this.rest[k].map((v, i) => v.distanceTo(this.rest[k + 1][i])));
    this.bones = COLS.map((s) => Array.from({ length: N - 1 }, (_, i) => B[`cape${s}${i + 1}`]));
    this.turn = this.rest.map((r, k) => r.slice(1).map((v, i) => frame(a.subVectors(v, r[i]), b.subVectors(this.rest[2][i], this.rest[0][i]), new T.Quaternion()).invert()));
    // what the cloak rests on: [bone, bone or offset, radius]
    const h = body.h; this.solid = [['hips', 'chest', .138], ['chest', 'neck', .128], ['upperL', 'foreL', .056], ['upperR', 'foreR', .056], ['thighL', 'shinL', .092], ['thighR', 'shinR', .092], ['shinL', 'footL', .066], ['shinR', 'footR', .066], ['foreL', 'handL', .044], ['foreR', 'handR', .044]].map(([f, t, r]) => ({ f: B[f], t: B[t], r: r * h / 1.85, A: V(), B: V(), D: V(), l: 1 }));
    // how far behind him each point must stay when he leans over; upright, his right side may hang in front of the arm the way it was cut
    this.hang = this.rest.map((r) => r.map((v, i) => Math.min(.07, (i > 3 ? J.hip.x : chest.x) - chest.x - v.x - .02)));
    this.time = body.seed * 5; this.left = 0; this.last = V(); this.fresh = true; this.calm = 1;
  }
  /** Where the hung shape would be if the cloak were stiff. */
  aim() {
    const g = this.body.group, ch = this.body.B.chest; g.updateWorldMatrix(true, false); q.copy(ch.quaternion);
    for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) this.goal[k][i].copy(this.rest[k][i]).applyQuaternion(q).add(ch.position).applyMatrix4(g.matrixWorld);
    for (const s of this.solid) { s.A.copy(s.f.position).applyMatrix4(g.matrixWorld); s.B.copy(s.t.position).applyMatrix4(g.matrixWorld); s.D.subVectors(s.B, s.A); s.l = Math.max(s.D.lengthSq(), 1e-6); }
    this.floor = g.position.y + .025;
    // which way his back faces, at the hips and at the chest: a cloak may lie on it but never slide round to the front
    for (const [n, w] of [['hips', this.back[0]], ['chest', this.back[1]]]) { const B = this.body.B[n]; w.at.copy(B.position).applyMatrix4(g.matrixWorld); w.n.set(-1, 0, 0).applyQuaternion(B.quaternion).transformDirection(g.matrixWorld); }
    const lean = Math.max(0, Math.max(Math.abs(this.back[0].n.y), Math.abs(this.back[1].n.y)) - .16); this.upright += (Math.max(0, 1 - lean * 5) - this.upright) * .12;
    this.across.subVectors(this.goal[2][1], this.goal[0][1]).normalize(); this.open += ((this.body.hovers ? 1 : 0) - this.open) * .05;
  }
  reset() { for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) { this.p[k][i].copy(this.goal[k][i]); this.o[k][i].copy(this.goal[k][i]); } }
  step(dt) {
    const { p, o, goal } = this, t = this.time += dt, dd = dt * dt;
    for (let k = 0; k < 3; k++) for (let i = 1; i < N; i++) {
      const P = p[k][i], O = o[k][i]; a.subVectors(P, O).divideScalar(dt); if (a.lengthSq() > 3600) a.setLength(60); // speed of this bit of cloth
      b.copy(CLOTH.wind).sub(a).add(this.air); const v = b.length(), s = i / (N - 1); // the air it meets
      // cloth flaps across the wind, in waves that run down it
      const f = Math.min(v, 34) * .34 * s, w = Math.sin(t * (4.2 + v * .55) - i * 1.25 + k * 1.9) + .5 * Math.sin(t * (7.7 + v * .8) - i * 2.1 + k * 4.1); X.set(0, 1, 0).cross(b); if (X.lengthSq() > 1e-4) X.normalize();
      c.copy(b).multiplyScalar(CLOTH.drag * (.45 + .55 * s)).addScaledVector(X, f * w).add(Y.set(0, f * .5 * Math.cos(t * (3.1 + v * .4) - i * 1.1 + k) - CLOTH.gravity, 0)).addScaledVector(this.across, (k - 1) * 13 * this.open * s); // rising air opens it in a hover
      O.copy(P); P.addScaledVector(a, dt * Math.exp(-CLOTH.damp * dt)).addScaledVector(c, dd); P.lerp(goal[k][i], 1 - (1 - CLOTH.keep[i]) ** (dt * 60));
    }
    for (let n = 0; n < 5; n++) {
      for (let k = 0; k < 3; k++) { p[k][0].copy(goal[k][0]); for (let i = 1; i < N; i++) { const A = p[k][i - 1], P = p[k][i]; a.subVectors(P, A); const l = a.length() || 1e-6, e = (l - this.down[k][i - 1]) / l; if (i === 1) P.addScaledVector(a, -e); else { P.addScaledVector(a, -e * .5); A.addScaledVector(a, e * .5); } } }
      for (let k = 0; k < 2; k++) for (let i = 1; i < N; i++) { const A = p[k][i], P = p[k + 1][i]; a.subVectors(P, A); const l = a.length() || 1e-6, r = this.wide[k][i] * (1 + this.open * .75 * i / N), e = l > r ? (l - r) / l : l < r * .62 ? (l - r * .62) / l : 0; P.addScaledVector(a, -e * .5); A.addScaledVector(a, e * .5); }
      for (let k = 0; k < 3; k++) for (let i = 1; i < N; i++) {
        const P = p[k][i];
        for (const s of this.solid) { const u = Math.max(0, Math.min(1, a.subVectors(P, s.A).dot(s.D) / s.l)); a.copy(P).sub(b.copy(s.A).addScaledVector(s.D, u)); const d = a.length(), r = s.r + .035; if (d < r) { if (d < 1e-4) a.copy(goal[k][i]).sub(b); P.addScaledVector(a.normalize(), (r - d) * .9); } }
        if (i > 1) { const w = this.back[i > 3 ? 0 : 1], d = a.subVectors(P, w.at).dot(w.n) - (.07 + (this.hang[k][i] - .07) * this.upright); if (d < 0) P.addScaledVector(w.n, -d * .6); }
        if (P.y < this.floor) { P.y = this.floor; o[k][i].lerp(P, .3); }
      }
    }
    // one last pass from the top, so nothing ever looks stretched
    for (let k = 0; k < 3; k++) { p[k][0].copy(goal[k][0]); for (let i = 1; i < N; i++) { a.subVectors(p[k][i], p[k][i - 1]); const l = a.length() || 1e-6, r = this.down[k][i - 1]; if (l > r * 1.02) p[k][i].addScaledVector(a, r * 1.02 / l - 1); } }
  }
  air = V(); across = V(); open = 0; upright = 1; back = [{ at: V(), n: V() }, { at: V(), n: V() }];
  update(dt, snap) {
    if (!this.body.group.visible) { this.fresh = true; return; }
    this.aim(); const G = this.goal[1][0], far = G.distanceTo(this.last); this.last.copy(G);
    if (this.fresh || snap || far > 2.5) { this.fresh = false; this.reset(); for (let i = 0; i < 50; i++) this.step(1 / 60); this.left = 0; } else if (dt > 0) { this.left = Math.min(this.left + dt, .05); let n = 0; while (this.left >= STEP && n++ < 6) { this.left -= STEP; this.step(STEP); } }
    const g = this.body.group; inv.copy(g.matrixWorld).invert(); qi.setFromRotationMatrix(inv);
    for (let k = 0; k < 3; k++) for (let i = 0; i < N - 1; i++) {
      const o = this.bones[k][i]; o.position.copy(this.p[k][i]).applyMatrix4(inv);
      frame(a.subVectors(this.p[k][i + 1], this.p[k][i]), b.subVectors(this.p[2][i], this.p[0][i]), q).premultiply(qi); o.quaternion.copy(q).multiply(this.turn[k][i]);
    }
  }
}
