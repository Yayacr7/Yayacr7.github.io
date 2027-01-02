// Solid things (Rapier 3D, Apache-2.0): Micah's body, the city it stands on, cars, and the loose things on the pavement that get shoved, kicked and thrown by a surge.
import RAPIER from '@dimforge/rapier3d-compat';
import * as T from 'three/webgpu';
import { unzip } from './load.js';
export const LOOSE = { SM_TrashCan: 16, SM_NewsBox: 42, SM_TrashBags: 13 }; // kilograms
const RAD = .30, GAP = .015, G = -13.72, v = new T.Vector3(), CITY = 0x0001ffff, THINGS = 0x0002ffff, BODY = 0x0004ffff;
export class Physics {
  static async open(positions, triangles, kinds) {
    globalThis.rapierCode ??= await unzip(new Uint8Array(await (await fetch('assets/rapier.bin')).arrayBuffer())); await RAPIER.init(); return new Physics(positions, triangles, kinds);
  }
  constructor(positions, triangles, kinds) {
    const w = this.w = new RAPIER.World({ x: 0, y: G, z: 0 }); w.createCollider(RAPIER.ColliderDesc.trimesh(positions, triangles, RAPIER.TriMeshFlags.FIX_INTERNAL_EDGES).setFriction(.8).setCollisionGroups(CITY));
    this.shape = RAPIER.ColliderDesc.capsule(.59, RAD).setCollisionGroups(BODY); this.man = w.createCollider(this.shape, w.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased())); this.half = .59;
    const c = this.legs = w.createCharacterController(GAP); c.enableAutostep(.44, .10, false); c.enableSnapToGround(.42); c.setMaxSlopeClimbAngle(52 * Math.PI / 180); c.setMinSlopeSlideAngle(52 * Math.PI / 180); c.setApplyImpulsesToDynamicBodies(true); c.setCharacterMass(84); c.setSlideEnabled(true);
    this.cars = []; this.loose = []; this.left = 0; this.touch = { ground: false, wall: null, ceil: false };
    for (const [name, kg] of Object.entries(LOOSE)) { const k = kinds[name]; if (!k) continue; const box = k.box, s = box.getSize(new T.Vector3()).multiplyScalar(.5), mid = box.getCenter(new T.Vector3());
      k.at.forEach((a, i) => { const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), a.yaw), home = { p: a.p.clone().setY(a.p.y + .02), q }, b = w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setCanSleep(true).setLinearDamping(.25).setAngularDamping(.7)); w.createCollider((name === 'SM_TrashCan' ? RAPIER.ColliderDesc.cylinder(s.y, Math.min(s.x, s.z)) : RAPIER.ColliderDesc.cuboid(s.x, s.y, s.z)).setTranslation(mid.x, mid.y, mid.z).setMass(kg).setFriction(.65).setRestitution(name === 'SM_TrashCan' ? .35 : .1).setCollisionGroups(THINGS), b); a.q = q.clone(); this.loose.push({ b, a, home, kg, mid }); }); }
    this.reset();
  }
  /** Everything back where the street had it. */
  reset() { for (const o of this.loose) { o.b.setTranslation(o.home.p, true); o.b.setRotation(o.home.q, true); o.b.setLinvel({ x: 0, y: 0, z: 0 }, false); o.b.setAngvel({ x: 0, y: 0, z: 0 }, false); o.a.p.copy(o.home.p); o.a.q.copy(o.home.q); o.b.sleep(); } this.w.step(); }
  /** Cars are moving walls you can stand on. */
  traffic(list) {
    list.forEach((c, i) => { const bus = c.m === 'SM_Bus', b = this.cars[i] ??= (() => { const b = this.w.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(c.x, 0, c.z)); this.w.createCollider(RAPIER.ColliderDesc.cuboid(c.len / 2, bus ? 1.5 : .69, .95).setTranslation(0, bus ? 1.5 : .69, 0).setCollisionGroups(CITY), b); return b; })(); const was = b.translation().x; if (Math.abs(was - c.x) > 5) b.setTranslation({ x: c.x, y: 0, z: c.z }, true); else if (Math.abs(was - c.x) > 1e-4) b.setNextKinematicTranslation({ x: c.x, y: 0, z: c.z }); });
  }
  /** One tick of the loose things. */
  step(dt) {
    this.left = Math.min(.05, this.left + dt); if (this.left < 1 / 120) return; this.w.timestep = this.left; this.left = 0; this.w.step();
    for (const o of this.loose) if (!o.b.isSleeping()) { const p = o.b.translation(), q = o.b.rotation(); o.a.p.set(p.x, p.y, p.z); o.a.q.set(q.x, q.y, q.z, q.w); }
  }
  /** A surge, a hard landing or a body throws what is close. */
  blast(p, reach, power) { let n = 0; for (const o of this.loose) { v.copy(o.a.p).add(o.mid).sub(p); const d = v.length(); if (d > reach) continue; v.normalize(); v.y = Math.max(v.y, .25) + .3; const k = power * (1 - d / reach) * Math.min(o.kg, 24); o.b.applyImpulse({ x: v.x * k, y: v.y * k, z: v.z * k }, true); o.b.applyTorqueImpulse({ x: v.z * k * .12, y: k * .05, z: -v.x * k * .12 }, true); n++; } return n; }
  /** Moves an upright body from its feet p by the way d, along walls, up kerbs and stairs. Writes p; returns what it touched. */
  move(p, d, tall, keep) {
    const half = tall / 2 - RAD, T0 = this.touch; if (Math.abs(half - this.half) > .001) { this.man.setHalfHeight(half); this.half = half; } const up = half + RAD + GAP, L = this.legs; keep ? L.enableSnapToGround(.42) : L.disableSnapToGround();
    this.man.setTranslation({ x: p.x, y: p.y + up, z: p.z }); this.man.parent().setNextKinematicTranslation({ x: p.x, y: p.y + up, z: p.z });
    L.computeColliderMovement(this.man, d, undefined, BODY); let m = L.computedMovement();
    // Resting a hair too close to a surface, the solver can answer "nowhere". Lift him a centimetre and ask again.
    const want = Math.hypot(d.x, d.z); if (want > .004 && Math.hypot(m.x, m.z) < want * .9 && !this.steep()) { this.man.setTranslation({ x: p.x, y: p.y + up + .012, z: p.z }); L.computeColliderMovement(this.man, { x: d.x, y: 0, z: d.z }, undefined, BODY); m = L.computedMovement(); m.y += .012; }
    // Caught on the end of a rail or the edge of a door: if there is a way past within a hand's width, step round it.
    if (keep && want > .004 && m.x * d.x + m.z * d.z < want * want * .35) { const ground = L.computedGrounded(), nx = -d.z / want, nz = d.x / want, fx = d.x / want, fz = d.z / want, go = (o, x, y, z) => { this.man.setTranslation({ x: p.x + o.x, y: p.y + up + .012 + o.y, z: p.z + o.z }); L.computeColliderMovement(this.man, { x, y, z }, undefined, BODY); const r = L.computedMovement(); return { x: r.x, y: r.y, z: r.z }; }, none = { x: 0, y: 0, z: 0 };
      for (const o of [.12, -.12, .25, -.25]) { const side = go(none, nx * o, 0, nz * o); if (Math.abs(side.x * nx + side.z * nz) < Math.abs(o) * .8) continue; const on = go(side, fx * .16, 0, fz * .16); if (on.x * fx + on.z * fz < .11) continue; const k = Math.min(1, want / Math.abs(o)) * .8; T0.ground = ground; T0.wall = null; T0.ceil = T0.car = false; p.x += side.x * k; p.y += Math.max(0, side.y * k); p.z += side.z * k; return T0; } go(none, d.x, 0, d.z); m = L.computedMovement(); }
    T0.ground = L.computedGrounded(); T0.wall = null; T0.ceil = false; T0.car = false;
    for (let i = 0; i < L.numComputedCollisions(); i++) { const c = L.computedCollision(i), n = c.normal1; if (n.y < -.6) T0.ceil = true; else if (Math.abs(n.y) < .3) (T0.wall ??= new T.Vector3()).set(n.x, 0, n.z).normalize(); }
    // Inside something solid, where no way leads anywhere: up and out.
    if (want > .004 && Math.hypot(m.x, m.z) < 1e-4 && !this.room(p, tall)) for (let h = .1; h < 2; h += .1) if (this.room(v.copy(p).setY(p.y + h), tall)) { p.y += h; return T0; }
    p.x += m.x; p.y += m.y; p.z += m.z; return T0;
  }
  /** Did the last move meet anything he cannot stand on? */
  steep() { for (let i = 0; i < this.legs.numComputedCollisions(); i++) if (this.legs.computedCollision(i).normal1.y < .62) return true; return false; }
  /** Is there room to stand up here? */
  room(p, tall) { const s = new RAPIER.Capsule(tall / 2 - RAD, RAD - .03); return !this.w.intersectionWithShape({ x: p.x, y: p.y + tall / 2 + .05, z: p.z }, { x: 0, y: 0, z: 0, w: 1 }, s, undefined, BODY, this.man); }
}
