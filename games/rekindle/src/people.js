// People: the Blender bodies on a skeleton, moved by where hands, feet, hips and eyes need to be.
// Each bone is placed directly (no parent chain), so a foot can stay planted and a fist can land on a jaw.
import * as T from 'three/webgpu';
import { makeSurface } from './surface.js';
import { geometryOf, SHADOW_LAYER } from './world.js';
import { BROWS, blinkAt, glanceAt, mouthAt } from './speech.js';
import { clamp01, smooth } from './memory.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), UP = V(0, 1, 0);
let file, mat, faceMat; const bodies = {};
export function setPeople(f) { file = f; mat = makeSurface({ living: true, side: T.DoubleSide }); faceMat = mat; }

function build(who) {
  if (bodies[who]) return bodies[who];
  const { rigs, bones, keys } = file.info, rig = rigs[who], body = geometryOf(file, who + '_body'), face = geometryOf(file, who + '_face'), mb = file.meshes[who + '_body'], mf = file.meshes[who + '_face'];
  // Skinning needs real metres, so the packed positions are opened here.
  for (const [g, m, off] of [[body, mb, [0, 0, 0]], [face, mf, rig.eyes]]) {
    const p = g.attributes.position.array, out = new Float32Array(m.n * 3); for (let i = 0; i < m.n; i++) for (let j = 0; j < 3; j++) out[i * 3 + j] = p[i * 4 + j] / 65535 * m.span + m.lo[j] + off[j];
    g.setAttribute('position', new T.BufferAttribute(out, 3)); g.boundingSphere = new T.Sphere(V(0, 1, 0), 2.4); g.boundingBox = null;
  }
  const wide = (a) => Uint16Array.from(a);
  body.setAttribute('skinIndex', new T.BufferAttribute(wide(file.read(mb.joints, mb.n, Uint8Array)), 4)); body.setAttribute('skinWeight', new T.BufferAttribute(file.read(mb.weights, mb.n, Uint8Array), 4, true));
  // The face turns with the head; the skin of the neck stays with the collar.
  const pos = face.attributes.position.array, si = new Uint16Array(mf.n * 4), sw = new Float32Array(mf.n * 4), H = bones.indexOf('head'), N = bones.indexOf('neck');
  for (let i = 0; i < mf.n; i++) { const w = smooth((pos[i * 3 + 1] - rig.eyes[1] + .165) / .08); si.set([H, N, 0, 0], i * 4); sw.set([w, 1 - w, 0, 0], i * 4); }
  face.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); face.setAttribute('skinWeight', new T.BufferAttribute(sw, 4));
  if (mf.morph) {
    face.morphAttributes.position = mf.morph.map((s) => { const q = file.read(s, mf.n, Int16Array), o = new Float32Array(mf.n * 3), k = mf.morphScale / 2047; for (let i = 0; i < mf.n; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = q[i * 4 + j] * k; return new T.BufferAttribute(o, 3); });
    face.morphTargetsRelative = true;
  }
  return bodies[who] = { rig, body, face, bones, keys: mf.morph ? keys : null };
}

/** Where the parts of a body want to be. Lengths are shares of the person's height; hands are measured from the shoulder, feet from the spot under the hip. x is forward, z is to the right. */
export const POSE = () => ({ hip: [0, 0, 0], turn: [0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0], hl: [.02, -.40, -.05], hr: [.02, -.40, .05], el: [-.35, 0, -.5], er: [-.35, 0, .5], fl: [0, 0, -.01], fr: [0, 0, .01], tl: 0, tr: 0, kl: [1, 0, -.12], kr: [1, 0, .12] });
export function blend(out, a, b, k) { for (const n in out) { if (typeof out[n] === 'number') out[n] = a[n] + (b[n] - a[n]) * k; else for (let i = 0; i < 3; i++) out[n][i] = a[n][i] + (b[n][i] - a[n][i]) * k; } return out; }

const q = new T.Quaternion(), q2 = new T.Quaternion(), e = new T.Euler(), m1 = new T.Matrix4(), t1 = V(), t2 = V(), t3 = V(), X = V(), Y = V(), Z = V();
/** Rotation whose y axis is `along` and whose x axis leans toward `front`. */
function frame(along, front, out) { Y.copy(along).normalize(); Z.crossVectors(front, Y); if (Z.lengthSq() < 1e-6) Z.crossVectors(V(0, 0, 1), Y); Z.normalize(); X.crossVectors(Y, Z); return out.setFromRotationMatrix(m1.makeBasis(X, Y, Z)); }
function elbow(a, b, la, lb, hint, out) {
  t1.subVectors(b, a); let d = t1.length(); const most = (la + lb) * .999; if (d > most) { b.copy(a).addScaledVector(t1, most / d); t1.subVectors(b, a); d = most; } d = Math.max(d, Math.abs(la - lb) + .01); t1.normalize();
  const x = (la * la - lb * lb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, la * la - x * x)); t2.copy(hint).addScaledVector(t1, -hint.dot(t1)); if (t2.lengthSq() < 1e-6) t2.set(0, 0, 1); t2.normalize();
  return out.copy(a).addScaledVector(t1, x).addScaledVector(t2, h);
}

export class Person {
  constructor(who, scene, seed = 1) {
    const b = this.model = build(who), r = b.rig, j = r.joints; this.who = who; this.h = r.height; this.seed = seed; this.group = new T.Group(); this.group.name = who; scene.add(this.group);
    this.J = Object.fromEntries(Object.entries(j).map(([k, v]) => [k, V(...v)])); const J = this.J;
    this.spine = J.chest.clone().lerp(J.hip, .55);
    const heads = { hips: J.hip, spine: this.spine, chest: J.chest, neck: J.neck, head: J.head.clone().setY(J.neck.y + (J.head.y - J.neck.y) * .35) };
    heads.head.x = J.neck.x; this.skull = heads.head;
    for (const s of 'LR') Object.assign(heads, { ['upper' + s]: J['shoulder' + s], ['fore' + s]: J['elbow' + s], ['hand' + s]: J['wrist' + s], ['thigh' + s]: J['hip' + s], ['shin' + s]: J['knee' + s], ['foot' + s]: J['foot' + s] });
    for (const t of ['BL', 'BR', 'FL', 'FR']) heads['tail' + t] = V(J.hip.x + (t[0] === 'B' ? -.05 : .06), J.hip.y + .01, t[1] === 'L' ? -.08 : .08);
    this.bones = b.bones.map((n) => { const o = new T.Bone(); o.name = n; o.position.copy(heads[n]); this.group.add(o); return o; }); this.B = Object.fromEntries(this.bones.map((o) => [o.name, o]));
    this.bind = heads; const inv = b.bones.map((n) => new T.Matrix4().makeTranslation(heads[n].clone().negate())), skel = new T.Skeleton(this.bones, inv);
    this.meshes = [b.body, b.face].map((g) => { const m = new T.SkinnedMesh(g, mat); m.frustumCulled = false; m.receiveShadow = m.castShadow = true; m.layers.enable(SHADOW_LAYER); m.bind(skel, new T.Matrix4()); this.group.add(m); return m; });
    this.face = this.meshes[1]; if (b.keys) this.K = Object.fromEntries(b.keys.map((k, i) => [k, i]));
    // Bind directions, so a bone knows how it was turned when the clothes were sewn on.
    this.rest = {}; const F = V(1, 0, 0), set = (n, a, c, front) => { this.rest[n] = frame(t3.subVectors(c, a), front, new T.Quaternion()).invert(); };
    this.len = {}; for (const s of 'LR') {
      const sh = J['shoulder' + s], el = J['elbow' + s], wr = J['wrist' + s], hp = J['hip' + s], kn = J['knee' + s], ft = J['foot' + s];
      set('upper' + s, sh, el, F); set('fore' + s, el, wr, F); set('thigh' + s, hp, kn, F); set('shin' + s, kn, ft, F);
      this.len[s] = [sh.distanceTo(el), el.distanceTo(wr), hp.distanceTo(kn), kn.distanceTo(ft)];
    }
    this.pose = POSE(); this.want = POSE(); this.vel = V(); this.tail = [0, 0]; this.tailV = [0, 0]; this.look = null; this.gaze = [0, 0]; this.mood = 'calm'; this.line = null; this.expr = new Float64Array(8); this.yawNow = 0; this.headAt = V();
    this.clock = seed * 7.3; this.talk = 0; this.rate = 12;
  }
  get position() { return this.group.position; }
  set yaw(v) { this.group.rotation.y = v; }
  get yaw() { return this.group.rotation.y; }
  set visible(v) { this.group.visible = v; }
  get visible() { return this.group.visible; }
  /** Eye position in the world. */
  eyes(out = V()) { return out.copy(this.headAt); }

  /** Moves toward this.want and places every bone. */
  update(dt, snap = false) {
    this.clock += dt; const h = this.h, J = this.J, B = this.B, p = blend(this.pose, this.pose, this.want, snap ? 1 : 1 - Math.exp(-dt * this.rate));
    const breath = Math.sin(this.clock * 1.55), hip = t3.clone().set(J.hip.x + p.hip[0] * h, J.hip.y + p.hip[1] * h + breath * .0012, J.hip.z + p.hip[2] * h);
    const Q = (r) => new T.Quaternion().setFromEuler(e.set(r[0], r[1], r[2], 'YXZ')); // [roll about forward, yaw, pitch back/forward about right]
    const qh = Q([p.turn[0], p.turn[1], -p.turn[2]]), qc = qh.clone().multiply(Q([p.chest[0], p.chest[1], -p.chest[2] + breath * .006])), qs = qh.clone().slerp(qc, .5);
    const at = (a, from, r, base) => a.clone().sub(from).applyQuaternion(r).add(base);
    const spine = at(this.spine, J.hip, qh, hip), chest = at(J.chest, this.spine, qs, spine), neck = at(J.neck, J.chest, qc, chest);
    B.hips.position.copy(hip); B.hips.quaternion.copy(qh); B.spine.position.copy(spine); B.spine.quaternion.copy(qs); B.chest.position.copy(chest); B.chest.quaternion.copy(qc);
    // Head: the pose, plus whatever it is looking at, never further than a neck can go.
    let hy = p.head[1], hp = p.head[2], gx = 0, gy = 0;
    if (this.look) {
      const l = this.group.worldToLocal(t1.copy(this.look)).sub(t2.copy(neck).setY(neck.y + .12 * h)), body = p.turn[1] + p.chest[1], yaw = Math.atan2(-l.z, l.x) - body, pitch = Math.atan2(l.y, Math.hypot(l.x, l.z)), w = Math.atan2(Math.sin(yaw), Math.cos(yaw));
      const hw = Math.max(-1.1, Math.min(1.1, w * .82)), hv = Math.max(-.55, Math.min(.5, pitch * .7)); hy += hw; hp += -hv; gx = Math.max(-1, Math.min(1, (w - hw) * 2.2)); gy = Math.max(-1, Math.min(1, (pitch - hv) * 2.6));
    }
    const k = snap ? 1 : 1 - Math.exp(-dt * 5.5); this.lookNow ??= [0, 0]; this.lookNow[0] += (hy - this.lookNow[0]) * k; this.lookNow[1] += (hp - this.lookNow[1]) * k;
    const nod = this.talk * (Math.sin(this.clock * 3.1) * .022 + Math.sin(this.clock * 7.3 + this.seed) * .012), sway = Math.sin(this.clock * .7 + this.seed) * .012;
    const qk = qc.clone().slerp(qh, -.0), qn = qk.clone().multiply(Q([p.head[0] * .4, this.lookNow[0] * .4, -(this.lookNow[1] + nod) * .4])), qhd = qk.clone().multiply(Q([p.head[0] + sway, this.lookNow[0], -(this.lookNow[1] + nod)])).multiply(q.setFromEuler(e.set(0, 0, p.chest[2] * .6 + p.turn[2] * .55)));
    B.neck.position.copy(neck); B.neck.quaternion.copy(qn); B.head.position.copy(at(this.skull, J.neck, qn, neck)); B.head.quaternion.copy(qhd);
    this.headAt.copy(J.eyes).sub(this.skull).applyQuaternion(qhd).add(B.head.position).applyMatrix4(this.group.matrixWorld);
    // Arms and legs
    for (const s of 'LR') {
      const l = s === 'L', [ua, fa, ul, ll] = this.len[s], sh = at(J['shoulder' + s], J.chest, qc, chest), hand = (l ? p.hl : p.hr), hint = t2.fromArray(l ? p.el : p.er).applyQuaternion(qc).clone();
      const wr = V(...hand).multiplyScalar(h).applyQuaternion(qc).add(sh); if (this.grab?.[s]) wr.copy(this.group.worldToLocal(this.grab[s].clone())).lerp(V(...hand).multiplyScalar(h).applyQuaternion(qc).add(sh), 1 - this.grab.k);
      const el = elbow(sh, wr, ua, fa, hint, V()), front = t2.copy(hint).negate().clone();
      B['upper' + s].position.copy(sh); B['upper' + s].quaternion.copy(frame(t1.subVectors(el, sh), front, q)).multiply(this.rest['upper' + s]);
      B['fore' + s].position.copy(el); B['fore' + s].quaternion.copy(frame(t1.subVectors(wr, el), front, q)).multiply(this.rest['fore' + s]);
      B['hand' + s].position.copy(wr); B['hand' + s].quaternion.copy(B['fore' + s].quaternion);
      const hj = at(J['hip' + s], J.hip, qh, hip), foot = l ? p.fl : p.fr, kh = V(...(l ? p.kl : p.kr)).applyQuaternion(q2.setFromEuler(e.set(0, p.turn[1] * .7, 0)));
      const an = V(J['hip' + s].x + foot[0] * h, J['foot' + s].y + foot[1] * h, J['hip' + s].z * 1.05 + foot[2] * h), pitch = l ? p.tl : p.tr; // ankle over the floor
      const kn = elbow(hj, an, ul, ll, kh, V());
      B['thigh' + s].position.copy(hj); B['thigh' + s].quaternion.copy(frame(t1.subVectors(kn, hj), kh, q)).multiply(this.rest['thigh' + s]);
      B['shin' + s].position.copy(kn); B['shin' + s].quaternion.copy(frame(t1.subVectors(an, kn), kh, q)).multiply(this.rest['shin' + s]);
      B['foot' + s].position.copy(an); B['foot' + s].quaternion.setFromEuler(e.set(0, Math.atan2(-kh.z, kh.x) * .8, -pitch));
    }
    // The coat hangs from four bones: legs push it, speed lifts it, a spring keeps it swinging.
    const drive = [-this.vel.x * .11 + p.turn[2] * .5, this.vel.z * .08]; for (let i = 0; i < 2; i++) { const f = (drive[i] - this.tail[i]) * 90 - this.tailV[i] * 7; this.tailV[i] += f * Math.min(dt, .03); this.tail[i] = Math.max(-1.1, Math.min(1.1, this.tail[i] + this.tailV[i] * Math.min(dt, .03))); }
    for (const t of ['BL', 'BR', 'FL', 'FR']) {
      const o = B['tail' + t], s = t[1], th = t1.subVectors(B['shin' + s].position, B['thigh' + s].position).normalize(), leg = Math.atan2(th.x, -th.y), front = t[0] === 'F'; // how far the thigh is forward
      const swing = front ? Math.max(leg * .85, this.tail[0] * .35) : Math.min(leg * .75, this.tail[0]), flap = Math.sin(this.clock * 13 + (s === 'L' ? 0 : 1.9)) * Math.min(.13, this.vel.length() * .012);
      o.position.copy(at(this.bind['tail' + t], J.hip, qh, hip)); o.quaternion.setFromEuler(e.set(this.tail[1] + flap, p.turn[1], swing + flap * .7, 'YXZ'));
    }
    this.act(dt, gx, gy, snap);
  }

  /** The face: words, mood, blinks, and eyes that never sit still. */
  act(dt, gx, gy, snap) {
    if (!this.K) return; const f = this.face.morphTargetInfluences, K = this.K, set = (n, v) => { f[K[n]] = v; }, both = (n, v) => { set(n + 'Left', v); set(n + 'Right', v); };
    const goal = BROWS[this.mood] ?? BROWS.calm, r = snap ? 1 : 1 - Math.exp(-dt * 5); for (let i = 0; i < 8; i++) this.expr[i] += (goal[i] - this.expr[i]) * r; const [iu, dn, ou, sm, fr, ch, sq, sn] = this.expr;
    const L = this.line, M = L ? mouthAt(L.text, L.share) : null, loud = L ? (this.mood === 'shout' ? 1.25 : 1) : 0; this.talk += ((L ? 1 : 0) - this.talk) * (1 - Math.exp(-dt * 8));
    set('jawOpen', (M ? M[0] * .8 * loud : 0) + this.gasp()); set('mouthPucker', M ? M[1] : 0); set('mouthFunnel', M ? M[2] : 0); both('mouthStretch', M ? M[3] * .7 : 0); both('mouthPress', M ? M[4] * .8 : 0); both('mouthLowerDown', M ? M[5] : 0); both('mouthUpperUp', M ? M[6] : 0);
    const beat = this.talk * Math.max(0, Math.sin(this.clock * 2.3 + this.seed)) * .22; set('browInnerUp', iu + beat); both('browDown', dn); both('browOuterUp', ou + beat * .6); both('mouthSmile', sm); both('mouthFrown', fr); both('cheekSquint', ch); both('noseSneer', sn);
    const bl = blinkAt(this.clock, this.seed); both('eyeBlink', Math.max(bl, this.shut ?? 0)); both('eyeSquint', sq * (1 - bl)); both('eyeWide', this.wide ?? 0);
    const [sx, sy] = glanceAt(this.clock, this.seed), x = Math.max(-1, Math.min(1, gx + sx)), y = Math.max(-1, Math.min(1, gy + sy)); set('gazeLeft', Math.max(0, x)); set('gazeRight', Math.max(0, -x)); set('gazeUp', Math.max(0, y)); set('gazeDown', Math.max(0, -y));
  }
  gasp() { return this.open ?? 0; }
  dispose() { this.group.removeFromParent(); }
}
