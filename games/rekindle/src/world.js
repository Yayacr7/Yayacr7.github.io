// Puts the Blender city together: 1,200-odd placed pieces, two levels of detail, lights, traffic and solid ground.
import * as T from 'three/webgpu';
import { float, mix, positionWorld, step, uniform } from 'three/tsl';
import { MeshBVH } from 'three-mesh-bvh';
import { solidWorld } from './load.js';
import { U, makeSkyline, makeSurface } from './surface.js';
import { smooth } from './memory.js';

export const SHADOW_LAYER = 2;
const RAD = Math.PI / 180;

export function geometryOf(file, name) {
  const m = file.meshes[name], g = new T.BufferGeometry(), p = file.read(m.pos, m.n, Uint16Array), id = new Uint32Array(m.n);
  for (let i = 0; i < m.n; i++) { id[i] = p[i * 4 + 3]; p[i * 4 + 3] = 0; }
  g.setAttribute('position', new T.BufferAttribute(p, 4, true));
  g.setAttribute('normal', new T.BufferAttribute(file.read(m.nor, m.n, Int8Array), 4, true));
  g.setAttribute('uv', new T.BufferAttribute(file.read(m.uv, m.n, Float32Array), 2));
  g.setAttribute('mat', new T.BufferAttribute(id, 1));
  g.setIndex(new T.BufferAttribute(m.n < 65536 ? new Uint16Array(file.index(m)) : file.index(m), 1));
  g.boundingBox = new T.Box3(new T.Vector3(0, 0, 0), new T.Vector3(...m.hi.map((v, i) => (v - m.lo[i]) / m.span)));
  g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere());
  /** Packed 0-1 positions back to metres. */
  g.userData.unpack = new T.Matrix4().makeScale(m.span, m.span, m.span).setPosition(...m.lo);
  return g;
}

/** All copies of one model. Near ones are drawn in full, far ones light; shadows always use the light one. */
class Kind {
  constructor(name, near, far, mats, spots, { reach, scene }) {
    this.name = name; this.reach = reach; this.n = spots.length;
    this.at = spots.map(([, x, y, z, yaw]) => ({ p: new T.Vector3(x, z, -y), yaw: yaw * RAD }));
    const glass = name.endsWith('_Glass'), mat = glass ? mats.glass : mats.solid, size = near.userData.unpack;
    this.size = size; this.far = far?.userData.unpack ?? size;
    const box = this.box = near.boundingBox.clone().applyMatrix4(size); this.room = /Flat|Office|Lobby/.test(name); this.mid = box.getCenter(new T.Vector3()); this.r = box.getSize(new T.Vector3()).length() / 2;
    const put = (g, m, layer) => { const o = new T.InstancedMesh(g, m, this.n); o.frustumCulled = false; o.layers.set(layer); o.receiveShadow = layer === 0; o.castShadow = layer !== 0; o.count = 0; o.name = name; scene.add(o); return o; };
    this.a = put(near, mat, 0); if (far) this.b = put(far, mat, 0);
    if (!glass) this.s = put(far ?? near, mats.solid, SHADOW_LAYER);
    if (glass) this.a.renderOrder = 5;
    this.dirty = true;
  }
  matrix(i, size, out) { const { p, yaw } = this.at[i]; return out.makeRotationY(yaw).setPosition(p).multiply(size); }
  update(eye, frustum, scale, sphere = tmpS, m = tmpM) {
    let a = 0, b = 0, s = 0; const reach = this.reach * scale;
    for (let i = 0; i < this.n; i++) {
      const { p, yaw } = this.at[i], c = Math.cos(yaw), q = Math.sin(yaw);
      sphere.center.set(p.x + this.mid.x * c + this.mid.z * q, p.y + this.mid.y, p.z - this.mid.x * q + this.mid.z * c); sphere.radius = this.r + .3;
      // How far the eye is from the real box, not from a ball round it: a long building is only "near" at its own wall.
      const ex = eye.x - p.x, ez = eye.z - p.z, B = this.box, lx = ex * c - ez * q, ly = eye.y - p.y, lz = ex * q + ez * c, gap = (x, l, h) => Math.max(l - x, 0, x - h), d = Math.hypot(gap(lx, B.min.x, B.max.x), gap(ly, B.min.y, B.max.y), gap(lz, B.min.z, B.max.z));
      if (this.s && d < (this.room ? 10 : scale < 1 ? 45 : 70)) this.s.setMatrixAt(s++, this.matrix(i, this.far, m));
      if (!frustum.intersectsSphere(sphere)) continue;
      if (this.b && d > reach) this.b.setMatrixAt(b++, this.matrix(i, this.far, m)); else if (this.b || d < (this.room ? 30 : Math.max(60, reach))) this.a.setMatrixAt(a++, this.matrix(i, this.size, m));
    }
    for (const [o, n] of [[this.a, a], [this.b, b], [this.s, s]]) if (o) { o.count = n; o.visible = n > 0; if (n) o.instanceMatrix.needsUpdate = true; }
  }
}
const tmpS = new T.Sphere(), tmpM = new T.Matrix4(), tmpF = new T.Frustum(), tmpP = new T.Matrix4(), v = new T.Vector3();

export class World {
  constructor(scene, near, far, solid, quality) {
    this.scene = scene; this.info = near.info.world; this.near = near; this.far = far; this.quality = quality;
    const mats = this.mats = { solid: makeSurface(), glass: makeSurface({ glass: true }) }, spots = {};
    for (const e of this.info.layout) (spots[e[0]] ??= []).push(e);
    this.moving = this.info.traffic.map(([m, x, y, d], i) => { const e = [m, x, y, -.16, d > 0 ? 0 : 180]; (spots[m] ??= []).push(e); return { m, i: spots[m].length - 1, x, z: -y, d, v: 0, want: 7 + (i * 37 % 10) * .35, len: m === 'SM_Bus' ? 12 : 4.8, wake: 0 }; });
    this.kinds = {};
    const sky = makeSkyline();
    for (const [name, list] of Object.entries(spots)) {
      if (name.startsWith('SM_Skyline')) { const g = geometryOf(near, name), o = new T.Mesh(g, sky); o.applyMatrix4(g.userData.unpack); o.frustumCulled = false; scene.add(o); continue; }
      const building = /Fill|WalkupA|StoneB|GlassC/.test(name), tower = /Tower/.test(name), flat = /Flat/.test(name);
      this.kinds[name] = new Kind(name, geometryOf(near, name), far.meshes[name] ? geometryOf(far, name) : null, mats, list, { reach: tower ? 60 : building ? (quality.shadows > 1 ? quality.tex < 2048 ? 14 : 22 : 9) : /Car|Cab|Bus|Cart/.test(name) ? 20 : flat ? 12 : 16, scene });
    }
    // Something to walk on and bump into.
    const [p, i] = solidWorld(solid, this.info.layout), g = this.ground = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex(new T.BufferAttribute(i, 1));
    this.bvh = new MeshBVH(g, { maxLeafSize: 8 });
    this.makeLights(quality);
    this.driving = false; this.eye = new T.Vector3(1e9, 0, 0);
  }

  // ---- light
  makeLights(quality) {
    this.lamps = this.info.lights.map(([x, y, z, lm, r, g, b, reach]) => ({ p: new T.Vector3(x, z, -y), c: new T.Vector3(r, g, b).multiplyScalar(lm / 230), reach: reach * 1.15, room: 0, on: 0, seed: x * 3.7 + z }));
    this.pool = Array.from({ length: quality.lamps }, () => {
      const l = new T.PointLight(0xffffff, 1, 10, 1.8), rgb = uniform(new T.Vector3()), room = uniform(0);
      const here = U_room(positionWorld), same = float(1).sub(step(.5, here.sub(room).abs())), apart = step(.5, here).mul(step(.5, room));
      l.colorNode = rgb.mul(mix(mix(float(.10), float(0), apart), float(1), same)); l.userData = { rgb, room }; this.scene.add(l); return l;
    });
    // The nearest big lamp throws a real shadow.
    const k = this.key = new T.SpotLight(0xffffff, 1, 24, 1.22, .55, 1.6); k.castShadow = quality.shadows > 1; k.shadow.mapSize.set(1024, 1024); k.shadow.camera.near = .25; k.shadow.camera.far = 24; k.shadow.bias = -.0012; k.shadow.normalBias = .03; k.shadow.radius = 5; k.shadow.camera.layers.set(SHADOW_LAYER);
    const rgb = uniform(new T.Vector3()), room = uniform(0), any = uniform(0), here = U_room(positionWorld);
    const lit = rgb.mul(mix(any, float(1), float(1).sub(step(.5, here.sub(room).abs())))); k.colorNode = Object.assign(() => lit, { getCacheKey: (f) => lit.getCacheKey(f) }); k.userData = { rgb, room, any, lamp: null, fade: 0 };
    this.scene.add(k, k.target);
    // One more light belongs to him: the surge itself.
    const s = this.flash = new T.PointLight(0xffffff, 1, 34, 1.5); this.flashRgb = uniform(new T.Vector3()); s.colorNode = this.flashRgb; this.scene.add(s);
    // Films put a second light behind the actor, so a dark coat still has an edge.
    const r = this.rim = new T.PointLight(0xffffff, 1, 5.5, 1.4); this.rimRgb = uniform(new T.Vector3()); r.colorNode = this.rimRgb; this.scene.add(r);
  }
  roomOf(memory, p) { return memory.rooms.in([p.x, p.y, p.z], .05) + 1; }
  updateLights(eye, focus, memory, dt, time) {
    for (const l of this.lamps) {
      if (l.known !== true) { l.room = this.roomOf(memory, l.p); l.known = true; }
      const m = memory.at([l.p.x, l.p.y, l.p.z]), want = smooth((m - .3) / .5), flick = want > .02 && want < .97 ? (Math.sin(time * 61 + l.seed) + Math.sin(time * 23 + l.seed * 2) > -.4 ? 1 : .12) : 1;
      l.on = Math.max(0, Math.min(1, l.on + Math.sign(want - l.on) * Math.min(Math.abs(want - l.on), dt * 5))); l.now = l.on * flick; l.d = l.p.distanceTo(focus);
    }
    const here = this.roomOf(memory, focus), rank = (l) => l.d + (l.room && l.room !== here ? 9 : 0) - (l.room && l.room === here ? 6 : 0);
    const best = [...this.lamps].sort((a, b) => rank(a) - rank(b)), edge = rank(best[this.pool.length] ?? { d: 60 });
    // the shadow lamp changes hands only in the dark: fade out, move, fade in
    const k = this.key.userData, big = best.find((l) => l.room === here && l.p.y > focus.y + 1.2 && l.reach > 10) ?? null;
    // In the dark the same light is the torch in his hand, and everything it touches throws a shadow.
    const torch = this.torch, held = torch?.on && (torch.film || !(big && big.now > .4)); if (torch?.film) { k.fade = 0; k.beam = 1; }
    if (!torch && k.held) k.beam = 0;
    if (held || k.held) {
      k.beam = Math.max(0, Math.min(1, (k.beam ?? 0) + dt * (held && k.fade <= 0 ? 5 : held ? 0 : -6))); if (k.fade > 0 && !k.held) { k.fade = Math.max(0, k.fade - dt * 6); } else {
        k.held = k.beam > 0 && !!torch; if (k.held) { const L = this.key; L.position.copy(torch.p); L.target.position.copy(torch.p).addScaledVector(torch.dir, 6); L.distance = 26; L.angle = torch.angle ?? .5; L.penumbra = .9; L.decay = torch.film ? 1.2 : .8; k.any.value = 1; k.lamp = null; if (torch.film) k.rgb.value.copy(torch.rgb); else k.rgb.value.set(1, .90, .74).multiplyScalar(4.6 * k.beam); } else { this.key.angle = 1.22; this.key.penumbra = .55; this.key.decay = 1.6; k.any.value = 0; k.rgb.value.setScalar(0); }
      }
    }
    if (k.held) { /* the torch has it */ } else if (k.lamp !== big && k.fade <= 0) { k.lamp = big; if (big) { this.key.position.copy(big.p); this.key.target.position.set(big.p.x, big.p.y - 4, big.p.z + .01); this.key.distance = big.reach * 1.25; k.room.value = big.room; } }
    if (!k.held) k.fade = Math.max(0, Math.min(1, k.fade + dt * (k.lamp === big && big && !held ? 3 : -3)));
    if (k.held) { /* set above */ } else if (k.lamp) k.rgb.value.copy(k.lamp.c).multiplyScalar(k.lamp.now * k.fade * 1.15); else k.rgb.value.setScalar(0);
    this.pool.forEach((o, i) => {
      const l = best[i]; if (!l) { o.userData.rgb.value.setScalar(0); return; }
      o.position.copy(l.p); o.distance = l.reach; o.userData.room.value = l.room;
      const share = l === k.lamp ? 1 - .8 * k.fade : 1; o.userData.rgb.value.copy(l.c).multiplyScalar(l.now * share * smooth((edge - rank(l)) / 5));
    });
  }

  // ---- traffic: dead where it stopped, until the street remembers
  updateTraffic(dt, memory, people) {
    if (memory.share > .22 || memory.all > .5) this.driving = true;
    for (const c of this.moving) {
      const m = memory.at([c.x, 1, c.z]); c.wake = m > .6 ? c.wake + dt : 0;
      let want = this.driving && c.wake > 1.2 + (c.i % 5) * .5 ? c.want : 0;
      for (const o of this.moving) if (o !== c && o.z === c.z) { const gap = (o.x - c.x) * c.d - (o.len + c.len) / 2; if (gap > -2 && gap < 9) want = Math.min(want, Math.max(0, (gap - 1.6) * 1.1)); }
      for (const p of people) if (Math.abs(p.z - c.z) < 1.7 && p.y < 2.5) { const gap = (p.x - c.x) * c.d - c.len / 2; if (gap > -1 && gap < 11) want = Math.min(want, Math.max(0, (gap - 2.2) * 1.2)); }
      c.v += Math.max(-9 * dt, Math.min(2.6 * dt, want - c.v)); c.x += c.v * c.d * dt;
      if (c.x * c.d > 205) c.x = -205 * c.d;
      this.kinds[c.m].at[c.i].p.x = c.x;
    }
  }

  // ---- solid
  /** Pushes an upright capsule out of the walls. p is the feet. Returns what it touched. */
  collide(p, r, h) {
    let ground = false, wall = null, ceil = false;
    seg.start.set(p.x, p.y + r, p.z); seg.end.set(p.x, p.y + h - r, p.z);
    box.setFromPoints([seg.start, seg.end]).expandByScalar(r + .02);
    this.bvh.shapecast({
      intersectsBounds: (b) => b.intersectsBox(box),
      intersectsTriangle: (t) => {
        const d = t.closestPointToSegment(seg, a, b); if (d >= r) return;
        n.subVectors(b, a); if (d > 1e-5) n.divideScalar(d); else { t.getNormal(n); }
        if (n.y > .55) { ground = true; const up = (r - d) / Math.max(n.y, .3); seg.start.y += up; seg.end.y += up; return; }
        if (n.y < -.6) ceil = true; else if (Math.abs(n.y) < .3) wall = (wall ?? new T.Vector3()).copy(n);
        if (n.y > 0 && n.y < .55) { n.y = 0; n.normalize(); }
        seg.start.addScaledVector(n, r - d); seg.end.addScaledVector(n, r - d);
      },
    });
    p.set(seg.start.x, seg.start.y - r, seg.start.z);
    for (const c of this.moving) { // moving cars are boxes
      const dx = p.x - c.x, dz = p.z - c.z, hx = c.len / 2 + r, hz = .95 + r, top = c.m === 'SM_Bus' ? 3.0 : 1.38; if (Math.abs(dx) > hx || Math.abs(dz) > hz || p.y > top) continue;
      if (p.y > top - .45) { p.y = top; ground = true; continue; }
      if (hx - Math.abs(dx) < hz - Math.abs(dz)) p.x = c.x + Math.sign(dx) * hx; else p.z = c.z + Math.sign(dz || 1) * hz;
    }
    return { ground, wall, ceil };
  }
  /** First thing hit from a point along a direction: { distance, point, normal } or null. */
  ray(from, dir, far = 100) {
    ray.origin.copy(from); ray.direction.copy(dir).normalize(); const h = this.bvh.raycastFirst(ray, T.DoubleSide, 0, far); if (!h) return null;
    const nn = h.face.normal.clone(); if (nn.dot(ray.direction) > 0) nn.negate(); return { distance: h.distance, point: h.point, normal: nn };
  }
  clear(from, to) { v.subVectors(to, from); const d = v.length(); return !this.ray(from, v, d - .05); }
  floor(p, up = 1.2, down = 60) { const h = this.ray(v2.set(p.x, p.y + up, p.z), DOWN, up + down); return h ? h.point.y : null; }

  /** Which copies to draw, and how. */
  update(camera) {
    camera.updateMatrixWorld(); tmpF.setFromProjectionMatrix(tmpP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem);
    camera.getWorldPosition(this.eye); for (const k of Object.values(this.kinds)) k.update(this.eye, tmpF, this.quality.detail);
  }
}
const DOWN = new T.Vector3(0, -1, 0), v2 = new T.Vector3(), seg = new T.Line3(), box = new T.Box3(), a = new T.Vector3(), b = new T.Vector3(), n = new T.Vector3(), ray = new T.Ray();

import { memoryAt } from './surface.js';
/** Which room a point is in, as a shader number. */
function U_room(P) { return memoryAt(P).y; }
