// Things that move by themselves: loose boxes and bags, pads that give under his weight, cheese crumbs, and springy ears and tail.
import * as T from 'three';
import { pad, END } from './ride.js';
const at = (x, y, z) => new T.Vector3(y, z, -x), hash = (a, b) => { let h = Math.imul(a + 911, 374761393) ^ Math.imul(b + 77, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// ---- loose props: a real rigid body engine, in metres ----
const KIND = { PizzaBox: [.45, .5], CheeseSlice: [.8, .5], Crate: [.36, 3], TrashBag: [.5, 1.2], TrashCan: [.42, 2] }, SETS = { subway: ['PizzaBox', 'TrashBag', 'Crate', 'CheeseSlice'], street: ['PizzaBox', 'TrashCan', 'Crate', 'TrashBag'], bridge: ['PizzaBox', 'TrashCan', 'Crate', 'TrashBag'], roof: ['PizzaBox', 'Crate', 'CheeseSlice', 'PizzaBox'] };
export class Props {
  constructor(scene, geo, mat, sound) { Object.assign(this, { scene, geo, mat, sound }); this.items = []; this.floors = new Map(); import('cannon-es').then(C => { this.C = C; this.start(); }).catch(() => {}); } // no engine, no props: the game goes on
  start() {
    const C = this.C, w = this.world = new C.World({ gravity: new C.Vec3(0, -19.6, 0) }); w.allowSleep = true; w.broadphase = new C.SAPBroadphase(w); w.defaultContactMaterial.friction = .45; w.defaultContactMaterial.restitution = .22;
    this.wheel = new C.Body({ mass: 0, type: C.Body.KINEMATIC, shape: new C.Sphere(.56) }); this.wheel.allowSleep = false; w.addBody(this.wheel); if (this.theme) this.enter(this.theme);
  }
  enter(theme) { this.theme = theme; if (!this.world) return; for (const i of this.items) this.drop(i); this.items = []; for (const f of this.floors.values()) this.world.removeBody(f); this.floors.clear(); this.done = -1; }
  drop(i) { this.world.removeBody(i.body); this.scene.remove(i.o); }
  floor(i) { const C = this.C, p = pad(i), b = new C.Body({ mass: 0, shape: new C.Box(new C.Vec3(p.wide / 200, .5, p.len / 200)) }), v = at(p.x, p.y, p.top - 50); b.position.set(v.x / 100, v.y / 100, v.z / 100); b.quaternion.setFromEuler(0, -p.yaw, 0); this.world.addBody(b); this.floors.set(i, b); }
  add(name, x, y, z, yaw) {
    const C = this.C, g = this.geo[name], [s, m] = KIND[name]; g.boundingBox || g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new T.Vector3()).multiplyScalar(s), h = b.getSize(new T.Vector3()).multiplyScalar(s / 200);
    const o = new T.Group(), mesh = new T.Mesh(g, this.mat); mesh.scale.setScalar(s); mesh.position.copy(c).negate(); mesh.castShadow = mesh.receiveShadow = true; o.add(mesh); this.scene.add(o);
    const body = new C.Body({ mass: m, shape: new C.Box(new C.Vec3(Math.max(.02, h.x), Math.max(.02, h.y), Math.max(.02, h.z))), linearDamping: .08, angularDamping: .12, sleepSpeedLimit: .25, sleepTimeLimit: .4 }), v = at(x, y, z); body.position.set(v.x / 100, v.y / 100 + h.y + .01, v.z / 100); body.quaternion.setFromEuler(0, yaw, 0);
    body.addEventListener('collide', e => { if (e.body === this.wheel && (this.quiet || 0) < performance.now()) { this.quiet = performance.now() + 180; this.sound(Math.min(.5, Math.abs(e.contact.getImpactVelocityAlongNormal()) / 14)); } }); this.world.addBody(body); return { o, body };
  }
  fill(i) { const p = pad(i); if (p.small || i < 1 || i >= END) return; const set = SETS[this.theme === 'home' ? 'roof' : this.theme], c = Math.cos(p.yaw), n = Math.sin(p.yaw); for (let k = 0; k < 3; k++) { const mid = k === 0, name = mid ? (hash(i, 9) < .5 ? 'PizzaBox' : 'CheeseSlice') : set[Math.floor(hash(i, k) * 4)], a = (hash(i, k + 20) - .5) * p.len * .6, b = mid ? (hash(i, 31) - .5) * 130 : (k === 1 ? -1 : 1) * (p.wide / 2 - 42); const it = this.add(this.plain && name === 'CheeseSlice' ? 'TrashBag' : name, p.x + a * c - b * n, p.y + a * n + b * c, p.top + 1, hash(i, k + 40) * 6.3); it.pad = i; this.items.push(it); } }
  /** where: middle of the wheel in game space; on: the pad he is on; thump: how hard he just landed. */
  update(dt, where, on, thump) {
    if (!this.world || !dt) return; for (let i = Math.max(0, on - 1); i <= Math.min(END, on + 5); i++) if (!this.floors.has(i)) { this.floor(i); if (i > this.done) { this.fill(i); this.done = i; } }
    for (const [i, b] of this.floors) if (i < on - 2) { this.world.removeBody(b); this.floors.delete(i); }
    const v = at(...where).divideScalar(100), w = this.wheel; if (this.last && this.last.distanceTo(v) < .6) w.velocity.set((v.x - this.last.x) / dt, (v.y - this.last.y) / dt, (v.z - this.last.z) / dt); else w.velocity.set(0, 0, 0); (this.last ||= new T.Vector3()).copy(v); w.position.set(v.x - w.velocity.x * dt, v.y - w.velocity.y * dt, v.z - w.velocity.z * dt);
    if (thump > 250) for (const i of this.items) { const d = Math.hypot(i.body.position.x - v.x, i.body.position.z - v.z); if (d < 3.2 && Math.abs(i.body.position.y - v.y) < 1.2) { i.body.wakeUp(); i.body.velocity.y += thump / 1000 * 2.6 * (1 - d / 4); i.body.angularVelocity.set((Math.random() - .5) * 4, (Math.random() - .5) * 2, (Math.random() - .5) * 4); } }
    this.world.step(1 / 60, dt, 3); this.items = this.items.filter(i => { if (i.body.position.y * 100 < pad(on).top - 900 || i.pad < on - 4) { this.drop(i); return false; } i.o.position.copy(i.body.interpolatedPosition).multiplyScalar(100); i.o.quaternion.copy(i.body.interpolatedQuaternion); return true; });
  }
}

// ---- pads give a little when he lands, like a taxi on its springs ----
const SOFT = { PadTaxi: 1, PadBus: .8, PadTruck: .8, PadTrain: .5, PadDumpster: .55, PadCrates: .3 };
export class Springs { constructor() { this.m = new Map(); } hit(i, name, v) { const k = SOFT[name]; if (k) { const s = this.m.get(i) || { y: 0, v: 0 }; s.v -= Math.min(1, v / 1000) * 190 * k; this.m.set(i, s); } } step(dt) { for (const [i, s] of this.m) { for (let n = 0; n < 2; n++) { s.v += (-s.y * 260 - s.v * 9) * dt / 2; s.y += s.v * dt / 2; } if (Math.abs(s.y) + Math.abs(s.v) < .05) this.m.delete(i); } } at(i) { return this.m.get(i)?.y || 0; } clear() { this.m.clear(); } }

// ---- crumbs ----
export class Crumbs {
  constructor(scene, n = 36) { const g = new T.DodecahedronGeometry(1, 0), m = new T.MeshStandardMaterial({ color: '#ffc648', roughness: .6 }); this.all = Array.from({ length: n }, () => { const o = new T.Mesh(g, m); o.visible = false; o.v = new T.Vector3(); o.life = 0; scene.add(o); return o; }); this.k = 0; }
  burst(n, pos, power, floor) { for (let i = 0; i < n; i++) { const o = this.all[this.k++ % this.all.length], a = Math.random() * 6.3, p = power * (.4 + Math.random() * .8); o.position.copy(pos); o.v.set(Math.cos(a) * p, 120 + Math.random() * power * 1.3, Math.sin(a) * p); o.life = 1.6 + Math.random(); o.floor = floor; o.size = 2 + Math.random() * 4.5; o.visible = true; } }
  step(dt) { for (const o of this.all) if (o.life > 0) { o.life -= dt; o.v.y -= 1960 * dt; o.position.addScaledVector(o.v, dt); o.rotation.x += o.v.z * dt * .05; o.rotation.z -= o.v.x * dt * .05; if (o.position.y < o.floor + o.size && o.v.y < 0) { o.position.y = o.floor + o.size; o.v.y *= -.38; o.v.x *= .7; o.v.z *= .7; } o.scale.setScalar(o.size * Math.min(1, o.life * 3)); if (o.life <= 0) o.visible = false; } }
}

// ---- ears and tail on springs. They lag behind whatever he does ----
const PARTS = [['ear_l', 210, 15, .0021], ['ear_r', 210, 15, .0021], ['tail_01', 120, 9, .0009], ['tail_02', 100, 8, .0011], ['tail_03', 85, 7, .0013], ['tail_04', 70, 6, .0015]], q = new T.Quaternion(), r = new T.Quaternion(), e = new T.Euler(), A = new T.Vector3(), V = new T.Vector3(), P = new T.Vector3();
export class Jiggle {
  constructor(actor) { this.a = actor; this.b = PARTS.map(([n, k, c, g]) => ({ o: actor.body.getObjectByName(n), k, c, g, x: 0, z: 0, vx: 0, vz: 0, raw: null })).filter(b => b.o); this.p = null; this.v = new T.Vector3(); this.f = new T.Vector3(); }
  before() { for (const b of this.b) if (b.raw) b.o.quaternion.copy(b.raw); } // give the animation its own pose back
  after(dt, on = true) {
    const g = this.a.group; g.updateWorldMatrix(true, true); g.getWorldPosition(P); if (!dt) dt = 1 / 60; if (!this.p || this.p.distanceTo(P) > 130) { this.p = P.clone(); this.v.set(0, 0, 0); this.f.set(0, 0, 0); }
    V.copy(P).sub(this.p).divideScalar(dt); A.copy(V).sub(this.v).divideScalar(dt).clampLength(0, 9000); this.v.copy(V); this.p.copy(P); this.f.lerp(A, 1 - Math.exp(-30 * dt)); g.getWorldQuaternion(q).invert(); A.copy(this.f).applyQuaternion(q); // his own forward is z, up is y
    for (const b of this.b) {
      const tail = b.o.name[0] === 't', gx = (-A.z * (tail ? 0 : 1) + A.y * (tail ? -.9 : .5)) * b.g, gz = A.x * b.g * (tail ? 0 : 1), gy = tail ? A.x * b.g : 0; const n = 2; for (let i = 0; i < n; i++) { b.vx += ((gx - b.x) * b.k - b.vx * b.c) * dt / n; b.x += b.vx * dt / n; b.vz += ((gz + gy - b.z) * b.k - b.vz * b.c) * dt / n; b.z += b.vz * dt / n; } b.x = Math.max(-.7, Math.min(.7, b.x)); b.z = Math.max(-.6, Math.min(.6, b.z));
      (b.raw ||= new T.Quaternion()).copy(b.o.quaternion); if (!on) continue; e.set(b.x, tail ? b.z : 0, tail ? 0 : b.z); r.setFromEuler(e); b.o.parent.getWorldQuaternion(q); const gq = g.getWorldQuaternion(new T.Quaternion()).invert().multiply(q); b.o.quaternion.premultiply(gq.clone().invert().multiply(r).multiply(gq)); // turned about his own axes, not the bone's
    }
  }
}
