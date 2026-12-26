// People and animals: loads a Blender model, puts weapons in its hands and plays the Blender movements.
import { E, THREE, V3, clamp, damp, model, dress, json, bin, flat } from './engine.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

const EYES = { cassia: 'green', bastian: 'blue', nilo: 'brown', valerius: 'ice', lucan: 'green', titus: 'blue', zaria: 'brownlight', azan: 'amber', nyra: 'amber', ishan: 'ice', brann: 'ice' };
export const HI = Object.keys(EYES).concat('ferrox'), LO = ['murmillo', 'secutor', 'thraex', 'retiarius', 'hoplo', 'archer', 'amazon', 'guard', 'wolf', 'nomad', 'seer', 'brute', 'golem'];
let D, M, RIG, props = {}, NB; const proto = {}, IDX = {};
const RX = new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), Math.PI / 2), BAS = new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -Math.PI / 2);
const strip = n => n.replace(/_\d+$/, '');
export async function loadMoves() {
  const [m, b, r] = await Promise.all([json('anims.json'), bin('anims.bin'), json('rigs.json')]); M = m; RIG = r; const i = new Int16Array(b); D = new Float32Array(i.length); NB = m.bones.length; const w = NB * 4 + 3; for (let k = 0; k < i.length; k++) D[k] = i[k] / (k % w < NB * 4 ? 32767 : 16000); m.bones.forEach((n, k) => IDX[n] = k); M.w = w;
}
export const clipLen = n => M.clips[n][2];
export async function loadProps() { const s = await dress(await model('props')); for (const o of s.children) props[o.name] = o; for (const n of ['horse_rig', 'lion_rig']) if (!props[n]) props[n] = s.getObjectByName(n); }
export const propParts = {};
export function prop(name) { const p = propParts[name] ||= flat(props[name]); const g = new THREE.Group(); for (const q of p) { const m = new THREE.Mesh(q.geo, q.mat); m.castShadow = m.receiveShadow = true; g.add(m); } g.name = name; return g; }
export async function loadPerson(n) { return proto[n] ||= (async () => { const s = await dress(await model(n), n, EYES[n]); s.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = /skin|gear/.test(o.userData.mat); o.receiveShadow = true; } }); return proto[n] = s; })(); }
const UP = new Set('spine1 spine2 chest neck head eyeL eyeR clavL clavR uarmL uarmR farmL farmR handL handR fingAL fingAR fingBL fingBR thumbL thumbR gripL gripR'.split(' '));
let upMask; const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), frus = new THREE.Frustum(), pm = new THREE.Matrix4(), sph = new THREE.Sphere(V3(), 1.6);
function sample(out, name, t) {
  const c = M.clips[name], f = c[1]; let x = c[3] ? ((t / c[2]) % 1 + 1) % 1 * (f - 1) : clamp(t / c[2]) * (f - 1); const i = Math.min(f - 2, Math.floor(x)), k = x - i, w = M.w, a = c[0] + i * w, b = a + w; for (let j = 0; j < w; j++) out[j] = D[a + j] + (D[b + j] - D[a + j]) * k; return out;
}
function mixTo(A, B, k, mask) { if (k <= 0) return; for (let i = 0; i < NB; i++) { if (mask && !mask[i]) continue; const o = i * 4, s = A[o] * B[o] + A[o + 1] * B[o + 1] + A[o + 2] * B[o + 2] + A[o + 3] * B[o + 3] < 0 ? -k : k, r = 1 - k; A[o] = A[o] * r + B[o] * s; A[o + 1] = A[o + 1] * r + B[o + 1] * s; A[o + 2] = A[o + 2] * r + B[o + 2] * s; A[o + 3] = A[o + 3] * r + B[o + 3] * s; } if (!mask) { const o = NB * 4; for (let j = o; j < o + 3; j++) A[j] += (B[j] - A[j]) * k; } }
export class Person {
  constructor(name, held = {}) {
    this.name = name; this.root = clone(proto[name]); this.root.rotation.order = 'YXZ'; this.bones = {}; this.faces = []; this.rig = RIG[name]; this.scale = 1;
    this.root.traverse(o => { if (o.isBone) this.bones[strip(o.name)] = o; if (o.isMesh && o.morphTargetInfluences) { this.faces.push(o); } }); this.list = M.bones.map(b => this.bones[b]); this.hip = this.bones.hips; this.hip0 = this.hip.position.clone();
    this.clip = 'stand'; this.t = Math.random() * 3; this.rate = 1; this.fade = 1; this.A = new Float32Array(M.w); this.P = new Float32Array(M.w); this.B = new Float32Array(M.w); this.over = null; this.ow = 0; this.twist = 0; this.look = 0; this.lookY = 0; this.face = {}; this.fw = {}; this.talking = 0; this.blink = 2 + Math.random() * 3; this.held = {}; this.bs = Math.random() * 9; if (!upMask) { upMask = M.bones.map(b => UP.has(b)); }
    for (const S in held) this.hold(S, held[S]); E.scene.add(this.root); this.sample(0);
  }
  hold(S, name) { if (this.held[S]) { this.held[S].removeFromParent(); delete this.held[S]; } if (!name) return null; const o = prop(name), sh = /parma|scutum|aspis/.test(name); o.quaternion.fromArray(this.rig[S + (sh ? 's' : '')]).multiply(RX); if (name === 'bow') o.quaternion.fromArray(this.rig[S]).multiply(RX); this.bones['grip' + S].add(o); this.held[S] = o; o.userData.n = name; return o; }
  play(clip, o = {}) { if (!M.clips[clip]) throw new Error('no clip ' + clip); if (this.clip === clip && !o.again) { this.rate = o.rate ?? this.rate; return; } this.P.set(this.A); this.clip = clip; this.t = o.t || 0; this.rate = o.rate ?? 1; this.fade = 0; this.fadeT = o.fade ?? .16; }
  overlay(clip, o = {}) { if (!clip) { this.oOff = true; return; } if (this.over !== clip || o.again) { this.over = clip; this.ot = 0; } this.or = o.rate ?? 1; this.oOff = false; this.oOnce = o.once; }
  get done() { return this.t >= clipLen(this.clip) && !M.clips[this.clip][3]; }
  sample(dt) {
    sample(this.A, this.clip, this.t); if (this.fade < 1) { this.fade = Math.min(1, this.fade + dt / Math.max(.001, this.fadeT)); if (this.fade < 1) mixTo(this.A, this.P, 1 - this.fade * this.fade * (3 - 2 * this.fade)); }
    if (this.over) { this.ot += dt * this.or; if (this.oOnce && this.ot > clipLen(this.over)) this.oOff = true; this.ow = clamp(this.ow + (this.oOff ? -dt : dt) / .14); sample(this.B, this.over, this.ot); mixTo(this.A, this.B, this.ow, upMask); if (this.oOff && !this.ow) this.over = null; }
    const A = this.A, L = this.list; for (let i = 0; i < NB; i++) { const b = L[i]; if (!b) continue; const o = i * 4; b.quaternion.set(A[o], A[o + 1], A[o + 2], A[o + 3]).normalize(); }
    this.hip.quaternion.premultiply(BAS); const o = NB * 4, h = this.rig.h; this.hip.position.set(this.hip0.x + A[o] * h, this.hip0.y + A[o + 2] * h, this.hip0.z - A[o + 1] * h);
    const Z = V3(0, 0, 1); if (this.twist) this.bones.spine1.quaternion.premultiply(q1.setFromAxisAngle(Z, this.twist * .5)), this.bones.chest.quaternion.premultiply(q1.setFromAxisAngle(Z, this.twist * .5));
    if (this.look || this.lookY) { this.bones.head.quaternion.premultiply(q1.setFromAxisAngle(Z, this.look)).multiply(q2.setFromAxisAngle(V3(1, 0, 0), this.lookY)); }
  }
  update(dt) {
    this.t += dt * this.rate; this.root.scale.setScalar(this.scale); sph.center.copy(this.root.position); sph.center.y += 1; const v = this.always || frus.intersectsSphere(sph); this.root.visible = v && !this.hidden; if (!v) { if (this.fade < 1) this.fade = 1; return; } this.sample(dt);
    if (this.faces.length) { const w = this.fw, f = this.face; this.blink -= dt; if (this.blink < -.14) this.blink = 1.6 + Math.random() * 3.4; const bl = this.blink < 0 ? 1 - Math.abs(this.blink + .07) / .07 : 0; let op = f.open || 0; if (this.talking) { const t = E.time * 11 + this.bs; op = Math.max(op, .12 + .42 * Math.abs(Math.sin(t) * Math.sin(t * .37 + 1))); }
      for (const k of ['angry', 'smile', 'sad', 'shock']) w[k] = damp(w[k] || 0, f[k] || 0, 7, dt); w.open = damp(w.open || 0, op, 20, dt); w.blink = Math.max(bl, f.blink || 0); for (const m of this.faces) for (const k in w) { const i = m.morphTargetDictionary?.[k]; if (i !== undefined) m.morphTargetInfluences[i] = w[k]; } }
  }
  tip(S, len, out) { const o = this.held[S]; if (!o) return out.copy(this.root.position).setY(1); o.updateWorldMatrix(true, false); return out.set(0, len, 0).applyMatrix4(o.matrixWorld); }
  bonePos(n, out) { const b = this.bones[n]; b.updateWorldMatrix(true, false); return out.setFromMatrixPosition(b.matrixWorld); }
  dispose() { this.root.removeFromParent(); this.root.traverse(o => o.isSkinnedMesh && o.skeleton.dispose()); }
}
export function cullSetup() { E.cam.updateMatrixWorld(); frus.setFromProjectionMatrix(pm.multiplyMatrices(E.cam.projectionMatrix, E.cam.matrixWorldInverse)); }
// ---------------------------------------------------------------- horses and lions, moved by rules instead of clips
const X = V3(1, 0, 0), Zb = V3(0, 0, 1), s = Math.sin, c = Math.cos;
export class Beast {
  constructor(kind) { this.kind = kind; this.root = clone(props[kind + '_rig']); this.root.position.set(0, 0, 0); this.bones = {}; this.root.traverse(o => { if (o.isBone) this.bones[strip(o.name)] = o; if (o.isMesh) { o.frustumCulled = false; o.castShadow = o.receiveShadow = true; } }); this.y0 = this.bones.root.position.y; this.ph = Math.random() * 6; this.gait = 0; this.pose = {}; this.roar = 0; this.crouch = 0; this.leap = 0; this.rate = 1; E.scene.add(this.root); }
  r(b, a, z = 0) { const o = this.bones[b]; if (!o) return; o.quaternion.setFromAxisAngle(X, a); if (z) o.quaternion.multiply(q1.setFromAxisAngle(Zb, z)); }
  update(dt, speed) { // speed in m/s
    const cp = E.cam.position, rp = this.root.position; this.root.visible = Math.hypot(cp.x - rp.x, cp.z - rp.z) > 1.9 || cp.y > rp.y + 3.2 || !!this.always;
    const H = this.kind === 'horse', g = this.gait = damp(this.gait, clamp(speed / (H ? 9 : 6)), 6, dt); this.ph += dt * (speed > .2 ? (H ? 5 + speed * .72 : 4.5 + speed * 1.05) : 0) * this.rate; const p = this.ph, run = clamp(g * 1.6 - .5), am = clamp(speed / 2) * (.38 + .42 * g), t = E.time + this.ph * .01, L = this.leap;
    const off = run > .4 ? { fL: 0, fR: .7, hL: 3.3, hR: 3.9 } : { fL: 0, fR: 3.14, hL: 2.2, hR: 5.3 }, R = this.bones.root; R.position.y = this.y0 + run * .09 * s(p * 1 + .6) * (H ? 1.2 : 1) - this.crouch * .16; R.quaternion.setFromAxisAngle(X, run * .10 * s(p + 2) - L * .35).premultiply(BAS);
    for (const S of ['L', 'R']) { const f = p + off['f' + S], h = p + off['h' + S], fs = s(f), hs = s(h), fl = Math.max(0, c(f)), hl = Math.max(0, c(h)); this.r('fu' + S, -fs * am - .05 * am - this.crouch * .5 - L * 1.0); this.r('fl' + S, fl * am * 1.9 + this.crouch * 1.0 + L * .2); this.r('ff' + S, fl * am * 1.0 - this.crouch * .5); this.r('hu' + S, -hs * am * .95 - this.crouch * .6 + L * .9); this.r('hl' + S, hl * am * 1.2 + this.crouch * 1.1 - L * .2); this.r('hf' + S, -hl * am * .9 - this.crouch * .5); }
    const b = s(t * 1.6) * .02; this.r('spine', run * .12 * s(p + 1) + b + this.crouch * .1 + L * .15); this.r('neck', (H ? .12 * run - .10 * run * s(p + .5) + .05 * s(t * .9) : -.05 * run * s(p)) - this.roar * .25, H ? 0 : .06 * s(t * .7)); this.r('head', (H ? -.10 * run + .04 * s(t * 1.3) : .1 * run) - this.roar * .3); this.r('jaw', this.roar * .62 + (H ? 0 : .04 + .06 * run)); this.r('tail1', -.35 * run + .06 * s(t * 1.4), .16 * s(t * 1.9)); this.r('tail2', -.25 * run + .1 * s(t * 1.4 - 1), .25 * s(t * 1.9 - .8));
    if (this.fallen) { this.root.rotation.z = damp(this.root.rotation.z, 1.45, 5, dt); }
  }
  dispose() { this.root.removeFromParent(); this.root.traverse(o => o.isSkinnedMesh && o.skeleton.dispose()); }
}
