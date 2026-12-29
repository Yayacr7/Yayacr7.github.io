// A living character: poses, feelings, eyes that look, a mouth that talks, and a body that squashes.
import * as THREE from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { flesh } from './gfx.js';
// Lip-sync clips baked into the character's glb (one per spoken line, 30 fps morph weights made with Audio2Face-3D; see voice/README.md)
function clipsOf(gltf) { if (gltf.lipsync) return gltf.lipsync; const m = gltf.lipsync = new Map(); for (const a of gltf.animations || []) { const c = { dur: a.duration, tr: {} }; for (const t of a.tracks) { const n = t.name.split('.')[0]; if (t.name.endsWith('.morphTargetInfluences')) c.tr[n] = { n: t.values.length / t.times.length, len: t.times.length, v: t.values }; } m.set(a.name, c); } return m; }
const at = (t, i, f) => { const a = Math.min(t.len - 1, f | 0), b = Math.min(t.len - 1, a + 1), k = Math.min(1, f - a); return t.v[a * t.n + i] * (1 - k) + t.v[b * t.n + i] * k; };
const KEEP = { open: .06, oh: .06, wide: .10, smile: .6, frown: .6, side: .3 };   // how much of a feeling's mouth stays while the lips are speaking
const D = Math.PI / 180, q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), e1 = new THREE.Euler(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), m1 = new THREE.Matrix4();
// lids: 0 = shut, 1 = wide. brow: height, tilt (+ worried, - cross). mouth: shape-key weights.
export const FEEL = {
  calm: { u: .72, d: .78, b: 0, t: 0, m: { smile: .25 }, g: .5 }, happy: { u: .8, d: .55, b: .35, t: 2, m: { smile: .95 }, g: .9 }, joy: { u: .86, d: .45, b: .6, t: 4, m: { wide: .85 }, g: 1.3 },
  wonder: { u: 1.02, d: .95, b: .8, t: 6, m: { oh: .55 }, g: 1 }, shock: { u: 1.12, d: 1.08, b: 1.1, t: 8, m: { open: .9, oh: .2 }, g: 1.2 }, sad: { u: .55, d: .75, b: .1, t: 20, m: { frown: .85 }, g: .18 },
  worry: { u: .85, d: .85, b: .35, t: 17, m: { frown: .45, side: .3 }, g: .35 }, cross: { u: .55, d: .6, b: -.55, t: -18, m: { frown: .6 }, g: .6 }, strain: { u: .28, d: .3, b: -.4, t: -12, m: { side: .6, frown: .4 }, g: .8 },
  wry: { u: .52, d: .72, b: .1, t: -3, m: { side: .85, smile: .2 }, g: .5 }, soft: { u: .58, d: .62, b: .25, t: 9, m: { smile: .5 }, g: .7 }, shut: { u: 0, d: 0, b: 0, t: 0, m: { smile: .15 }, g: .3 }, tired: { u: .38, d: .8, b: -.1, t: 6, m: {}, g: .3 },
};
// rotations in degrees about the character's own axes: x = tip forward, y = turn, z = lean. Left limb given; R mirrors unless set.
export const POSE = {
  idle: { armL: [0, -8, -30], foreL: [0, -14, -10] }, limp: { armL: [0, -14, -42], foreL: [0, -10, -8], head: [8, 0, 0] }, fly: { armL: [10, 38, 4], foreL: [0, 20, 0], spine: [16, 0, 0], legL: [38, 0, 0], head: [-14, 0, 0] },
  swim: { armL: [0, -52, 22], foreL: [0, -24, 0], spine: [12, 0, 0], legL: [30, 0, 0], head: [-10, 0, 0] }, dash: { armL: [0, 62, -22], foreL: [0, 20, -10], spine: [26, 0, 0], legL: [52, 0, 0], head: [-22, 0, 0] },
  hands: { armL: [0, -62, 0], foreL: [0, -26, 6], handL: [-20, 0, 0], head: [16, 0, 0] }, hold: { armL: [0, -66, 8], foreL: [0, -40, 6], head: [6, 0, 0] }, reach: { armL: [0, -84, 48], foreL: [0, -8, 6], spine: [12, 0, 0] },
  up: { armL: [0, -20, 88], foreL: [0, 0, 20], head: [-8, 0, 0] }, shrug: { armL: [0, -30, 34], foreL: [0, -20, 48], handL: [0, 0, 20], head: [0, 0, 9] }, push: { armL: [0, -88, 22], foreL: [0, -4, 0], spine: [18, 0, 0], legL: [16, 0, 0], legR: [-22, 0, 0] },
  splat: { armL: [0, 12, 62], foreL: [0, 0, 24], legL: [0, 0, 34], legR: [0, 0, -34] }, hips: { armL: [0, 6, -34], foreL: [0, -30, -62] }, point: { armL: [0, -78, 26], foreL: [0, -4, 0], armR: [0, 0, 14] }, chin: { armR: [0, 70, -34], foreR: [0, 48, -66], armL: [0, 0, -16], head: [4, 0, -6] },
  sit: { legL: [-82, 0, 0], armL: [0, -14, -26], foreL: [0, -24, -10], spine: [8, 0, 0] }, flail: { armL: [0, -20, 70], foreL: [0, 20, 40], legL: [-30, 0, 14], legR: [34, 0, -14], head: [-10, 0, 0] }, flex: { armL: [0, 0, 14], foreL: [0, 0, 66] }, open: { armL: [0, -46, 6], foreL: [0, -14, 14], handL: [0, 0, 16] }, tuck: { armL: [0, -64, -10], foreL: [0, -58, 20], legL: [-62, 0, 0], spine: [22, 0, 0], head: [22, 0, 0] },
};
export class Actor {
  constructor(gltf, look) {
    this.obj = new THREE.Group(); const root = this.model = clone(gltf.scene); this.obj.add(root); this.bones = {}; this.meshes = {}; this.clips = clipsOf(gltf); this.sp = null; this.spK = 0; this.mats = []; const cache = new Map();
    root.updateMatrixWorld(true);
    root.traverse(o => {
      if (o.isBone) this.bones[o.name] = { b: o, rest: o.quaternion.clone(), pos: o.position.clone(), P: o.parent.getWorldQuaternion(new THREE.Quaternion()), a: new THREE.Vector3(), v: new THREE.Vector3(), add: new THREE.Vector3(), mv: new THREE.Vector3() };
      if (o.name === 'a2fDrivers') { o.visible = false; this.drv = o.morphTargetDictionary; return; }
      if (o.isMesh) {
        const mn = o.material.name, k = mn === 'eye' || mn === 'mouthIn' || mn === 'facekit' || mn === 'nucleus' || mn === 'organelle' ? mn : 'body'; let m = cache.get(mn);
        if (!m) { const L = { eye: { coat: 1, coatR: .04, rough: .15, sssK: .12, rimK: .06, env: 1.15 }, mouthIn: { sssK: .1, rimK: 0, coat: .3 }, facekit: { ...look.face }, nucleus: { rough: .5, sssK: .8, rimK: .2, emissive: '#ff8a2a', glow: .0 }, organelle: { sssK: .5, rimK: .2 }, body: look.body }[k]; m = flesh(o.material, L); cache.set(mn, m); this.mats.push(m); m.userData.kind = k; }
        o.material = m; o.frustumCulled = false; (this.meshes[k] ||= []).push(o); if (k === 'nucleus' || k === 'organelle') o.renderOrder = -1; if (look.body.alpha && k !== 'body' && k !== 'nucleus' && k !== 'organelle') o.renderOrder = 2; if (o.isSkinnedMesh) o.castShadow = k === 'body';
      }
    });
    this.mouths = [...(this.meshes.mouthIn || []), ...(this.meshes.facekit || [])].filter(o => o.morphTargetDictionary && Object.keys(o.morphTargetDictionary).length); this.nuc = cache.get('nucleus'); this.bodyMat = this.mats.find(m => m.userData.kind === 'body');
    this.own = look.poses || {}; this.feel = { ...FEEL.calm, m: { smile: .25, frown: 0, open: 0, wide: 0, oh: 0, side: 0 } }; this.want = FEEL.calm; this.poseW = this.own.idle || POSE.idle; this.stiff = 90; this.t = Math.random() * 9; this.blink = 1 + Math.random() * 3; this.bl = 0; this.talk = 0; this.lookAt = null; this.lx = this.ly = 0; this.sq = 1; this.sqv = 0; this.wob = look.wob ?? 1; this.sleepy = look.sleepy || 0; this.breathe = 1; this.prev = new THREE.Vector3(); this.pv = new THREE.Vector3(); this.acc = new THREE.Vector3(); this.glow = 1; this.lidBias = look.lid || 0; this.wave = 0;
  }
  emote(n) { this.want = FEEL[n] || FEEL.calm; return this; }
  pose(n, stiff = 90) { this.poseW = typeof n === 'string' ? this.own[n] || POSE[n] || POSE.idle : n; this.stiff = stiff; return this; }
  /** move the lips with a baked clip; clock() gives the sound's own time when it is really playing */
  speak(id, clock) { const c = this.clips.get(id); if (!c) return false; this.sp = { c, t: 0, clock }; this.talk = 0; return true; }
  hush() { this.sp = null; this.talk = 0; return this; }
  say(sec) { this.talk = Math.max(this.talk, sec); return this; }
  squash(v) { this.sqv += v; return this; }
  look(t) { this.lookAt = t; return this; }   // Vector3, Actor, or null
  headPos(out = new THREE.Vector3()) { const h = this.bones.head; return h ? h.b.getWorldPosition(out) : this.obj.getWorldPosition(out); }
  update(dt) {
    dt = Math.min(dt, .05); this.t += dt; const t = this.t, F = this.feel, W = this.want, k = 1 - Math.exp(-dt * 11);
    for (const c of ['u', 'd', 'b', 't', 'g']) F[c] += (W[c] - F[c]) * k; this.talk = Math.max(0, this.talk - dt);
    const syl = this.talk > 0 ? Math.max(0, Math.sin(t * 17) * .6 + Math.sin(t * 27.3 + 1) * .5) * Math.min(1, this.talk * 5) : 0, sy2 = this.talk > 0 ? Math.max(0, Math.sin(t * 11.7 + 2)) : 0;
    for (const key in F.m) { let w = W.m[key] || 0; if (this.talk > 0) { if (key === 'open') w = w * .4 + syl * .62; else if (key === 'oh') w = w * .3 + sy2 * .35 * (1 - syl); else w *= .6; } F.m[key] += (w - F.m[key]) * (1 - Math.exp(-dt * (this.talk > 0 ? 24 : 12))); }
    const sp = this.sp; let sf = 0, jaw = 0; if (sp) { sp.t += dt; const c = sp.clock?.(); if (c != null && Math.abs(c - sp.t) > .045) sp.t = Math.max(0, c); sf = sp.t * 30; if (sp.t > sp.c.dur + .12) this.sp = null; } this.spK += ((this.sp ? 1 : 0) - this.spK) * (1 - Math.exp(-dt * 26));
    for (const o of this.mouths) { const I = o.morphTargetInfluences, tr = this.sp?.c.tr[o.name]; for (const key in F.m) I[o.morphTargetDictionary[key]] = F.m[key] * (1 - this.spK * (1 - KEEP[key])); if (o.morphTargetDictionary.jawOpen === undefined) continue; const n = I.length; for (let i = 6; i < n; i++) I[i] = tr ? at(tr, i, sf) * this.spK : I[i] * (1 - Math.min(1, dt * 22)); }
    const X = this.drive ||= { up: 0, out: 0, down: 0, blink: 0, squint: 0, wide: 0, ex: 0, ey: 0 }, dt2 = this.drv && this.sp?.c.tr.a2fDrivers, dv = n => at(dt2, this.drv[n], sf); if (dt2) { X.up = dv('browInnerUp'); X.out = dv('browOuterUp'); X.down = dv('browDown'); X.blink = dv('eyeBlink'); X.squint = dv('eyeSquint'); X.wide = dv('eyeWide'); X.ex = dv('eyeRight') - dv('eyeLeft'); X.ey = dv('eyeDown') - dv('eyeUp'); jaw = dv('jaw'); } else for (const n in X) X[n] *= 1 - Math.min(1, dt * 14);
    this.blink -= dt; if (this.blink < 0) { this.blink = 1.6 + Math.random() * 3.4; this.bl = 1; } this.bl = Math.max(0, this.bl - dt * 6.5); const bk = 1 - Math.sin(Math.min(1, this.bl) * Math.PI) * .98;
    // where the eyes and head want to go
    let yaw = Math.sin(t * .37) * 4, pit = Math.sin(t * .53) * 2; if (this.lookAt) { const p = this.lookAt.headPos ? this.lookAt.headPos(v1) : v1.copy(this.lookAt); this.headPos(v2); p.sub(v2); this.obj.getWorldQuaternion(q1); p.applyQuaternion(q1.invert()); yaw = Math.atan2(p.x, Math.max(.05, p.z)) / D; pit = -Math.atan2(p.y, Math.hypot(p.x, p.z)) / D; } const ey = 1 - Math.exp(-dt * 10); this.lx += (Math.max(-75, Math.min(75, yaw)) - this.lx) * ey; this.ly += (Math.max(-45, Math.min(45, pit)) - this.ly) * ey;
    // body follow-through from how it is being moved
    this.obj.getWorldPosition(v3); v2.copy(v3).sub(this.prev).divideScalar(Math.max(dt, .004)); if (v2.lengthSq() > 3600) v2.setLength(0); this.acc.copy(v2).sub(this.pv).multiplyScalar(.5); this.pv.lerp(v2, .4); this.prev.copy(v3); this.obj.getWorldQuaternion(q1); this.acc.applyQuaternion(q1.invert()).clampLength(0, 5);
    this.sqv += ((1 - this.sq) * 190 - this.sqv * 11) * dt; this.sq = Math.max(.45, Math.min(1.6, this.sq + this.sqv * dt)); const br = 1 + Math.sin(t * 2.1) * .012 * this.breathe, h = this.sq * br; this.model.scale.set(1 / Math.sqrt(h), h, 1 / Math.sqrt(h));
    const P = this.poseW, bob = Math.sin(t * 2.1), B = this.bones, st = this.stiff;
    for (const n in B) {
      const o = B[n], side = n.at(-1), base = n.slice(0, -1); let p = P[n]; if (!p && side === 'R' && P[base + 'L']) { const l = P[base + 'L']; p = [l[0], -l[1], -l[2]]; } let x = p ? p[0] : 0, y = p ? p[1] : 0, z = p ? p[2] : 0, stf = st, damp = 2 * Math.sqrt(st) * .72; const sg = side === 'L' ? 1 : -1;
      if (base === 'arm') { z += sg * (bob * 3 + 2) * this.wob; y += Math.sin(t * 1.3 + sg) * 3 * this.wob; if (this.wave && side === 'R') { z += -60; } } else if (base === 'fore') { z += sg * Math.sin(t * 2.1 - .7) * 4 * this.wob; if (this.wave && side === 'R') z += Math.sin(t * 13) * 26 * this.wave; } else if (base === 'hand') z += sg * Math.sin(t * 2.1 - 1.3) * 5 * this.wob;
      if (n === 'head') { y += this.lx * .42; x += this.ly * .4 + (this.talk > 0 ? syl * -3 : 0) - jaw * 5 - X.up * 3 + X.down * 3; z += Math.sin(t * .9) * 1.4; } if (n === 'spine') { x += bob * .8; z += Math.sin(t * .7) * 1.2; }
      if (n === 'hook1' || n === 'hook2') { x = this.acc.z * -5 + bob * 2; z = this.acc.x * 5 + Math.sin(t * 1.7 + (n === 'hook2' ? 1 : 0)) * 3; stf = 130; damp = 5; } if (n.startsWith('tail')) { const i = +n[4]; x = Math.sin(t * 9 - i * 1.1) * 15; y = Math.cos(t * 9 - i * 1.1) * 15; }
      if (base === 'eye') { y = Math.max(-26, Math.min(26, this.lx * .62)) + X.ex * 20; x = Math.max(-18, Math.min(18, this.ly * .62)) + X.ey * 20; stf = 500; damp = 42; }
      if (base === 'lidU') { const u = Math.max(0, (F.u + this.lidBias - (side === 'L' ? this.sleepy : 0) + X.wide * .25 - X.squint * .18) * bk * (1 - X.blink * .9)); x = -60 * u + this.ly * .22; z = -sg * F.t * .35; stf = 900; damp = 55; } if (base === 'lidD') { x = 58 * Math.max(0, F.d - X.squint * .35) * bk; stf = 900; damp = 55; }
      if (base === 'brow') { z = sg * -(F.t + X.up * 16 - X.down * 16); stf = 200; damp = 22; const s = this.browS ||= (this.bones.browL ? Math.abs(this.bones.browL.pos.length()) * .16 + .03 : .05); v1.set(0, Math.min(1.15, F.b + X.up * .7 + X.out * .7 - X.down * .8) * s, 0).applyQuaternion(q3.copy(o.P).invert()); o.mv.lerp(v1, k); o.b.position.copy(o.pos).add(o.mv); }
      const n2 = Math.max(1, Math.ceil(dt / .012)), hdt = dt / n2; for (let i = 0; i < n2; i++) { v1.set(x, y, z).sub(o.a).multiplyScalar(stf); o.v.addScaledVector(v1, hdt).multiplyScalar(Math.exp(-damp * hdt)); o.a.addScaledVector(o.v, hdt); }
      q2.setFromEuler(e1.set(o.a.x * D, o.a.y * D, o.a.z * D, 'YXZ')); q3.copy(o.P); o.b.quaternion.copy(q3).invert().multiply(q2).multiply(q3).multiply(o.rest);
    }
    if (this.nuc) { this.nuc.emissiveIntensity = (.25 + F.g * 1.5) * this.glow * (1 + .12 * Math.sin(t * 6)); }
  }
}
export const LOOKS = {
  bit: { body: { alpha: [.74, 1], sss: '#3fe8cc', sssK: .7, rim: '#b8fff0', rimK: .7, coat: 1, coatR: .08, env: 1, emissive: '#1f8f80', glow: .16 }, face: { sss: '#8ffff0', sssK: .5, rim: '#d8fff4', rimK: .35, coat: .7, emissive: '#1f8f80', glow: .14 } },
  ferra: { body: { emissive: '#a01408', glow: .22, sss: '#ff3a1e', sssK: 1, rim: '#ff9a6a', rimK: .7, coat: .8, coatR: .16 }, face: { sss: '#ff4a2a', sssK: .6, rim: '#ff9a6a', rimK: .3 }, sleepy: .16, lid: -.12, wob: .7 },
  gran: { body: { sss: '#ff8ad0', sssK: .7, rim: '#ffc890', rimK: .7, coat: .7, coatR: .2 }, face: { sss: '#ff9ad0', sssK: .4, rim: '#ffc890', rimK: .3 }, lid: -.18, wob: .5, poses: { idle: { armL: [0, 0, -4] }, open: { armL: [0, 26, 4], foreL: [0, 34, 8], handL: [0, 10, 14] }, reach: { armL: [0, -8, 14], foreL: [0, 20, 16], spine: [8, 0, 0] }, push: { armL: [0, -6, 10], foreL: [0, 26, 10], spine: [14, 0, 0] }, point: { armL: [0, 0, 10], foreL: [0, 30, 10], armR: [0, 0, 4] } } },
  platelet: { body: { sss: '#ffb020', sssK: 1, rim: '#ffe6a0', rimK: .7 }, face: { sss: '#ffb020', sssK: .5, rimK: .2 }, wob: 1 },
  tissue: { body: { sss: '#ff9a6a', sssK: .5, rim: '#ffd8b0', rimK: .4 }, face: { sssK: .3, rimK: .2 }, wob: 0 },
  bacteria: { body: { sss: '#c8ff30', sssK: .8, rim: '#e8ff90', rimK: .6 }, face: { sss: '#c8ff30', sssK: .4, rimK: .2 }, wob: 0, lid: -.1 },
};
