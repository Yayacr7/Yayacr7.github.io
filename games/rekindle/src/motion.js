// Real motion. The clip library (mocap/<rig>.glb, made by tools/mocap.py) plays on a hidden skeleton through three.js's AnimationMixer;
// what that skeleton does is read off as a pose (see POSE in people.js), so feet still stand on stairs, eyes still follow people and a fist still lands on a jaw.
import * as T from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { unzip } from './load.js';
import { POSE } from './people.js';
import INFO from '../mocap/clips.json';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), lib = {}, OWN = ['MICAH', 'NADIA', 'CRANE'], X = V(1, 0, 0), c01 = (x) => Math.max(0, Math.min(1, x));
export const IDLES = ['idle_loose', 'idle_pocket', 'idle_crossed', 'idle_hips', 'idle_alert'];
export async function loadMoves(get) {
  await Promise.all(OWN.map(async (who) => { let b = await get(`assets/moves_${who}.bin`); b = b[0] === 0x1f && b[1] === 0x8b ? await unzip(b) : b; const g = await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), ''); lib[who] = { scene: g.scene, clips: Object.fromEntries(g.animations.map((a) => [a.name, a])) }; }));
}
export const clips = (who = 'MICAH') => lib[who].clips, about = (name, who = 'MICAH') => INFO[who][name];
/** glTF faces +z; the game faces +x. */
const turnQ = (q, o) => o.set(q.z, q.y, -q.x, q.w), turnV = (v, o) => o.set(v.z, v.y, -v.x);
const e = new T.Euler(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), a = V(), b = V(), c = V(), d = V(), line = V();
const angles = (q, out) => { e.setFromQuaternion(q, 'YXZ'); out[0] = e.x; out[1] = e.y; out[2] = -e.z; };
const GAITS = ['walk', 'jog', 'run', 'sprint'], AT = [1.35, 2.7, 4.6, 8.5];

export class Motion {
  /** rig: joints of the body the library was baked on (its own, or Micah's for everybody without one: a pose is counted in shares of height, so it fits anyone). */
  constructor(who, rig, seed = 1) {
    this.who = OWN.includes(who) ? who : 'MICAH'; const L = lib[this.who]; this.info = INFO[this.who]; this.root = L.scene.clone(true); this.mixer = new T.AnimationMixer(this.root); this.actions = {}; this.L = L; this.h = rig.height; this.out = POSE(); this.phase = (seed * .37) % 1; this.idleAt = -1; this.seed = seed; this.used = 0;
    this.side = {}; // clips laid beside the one that plays, each by its own share (the banks, in flight)
    this.J = Object.fromEntries(Object.entries(rig.joints).map(([k, v]) => [k, V(...v)])); this.N = {}; this.list = [];
    this.root.traverse((o) => { if (this.info && o.name in { hips: 1, spine: 1, chest: 1, neck: 1, head: 1 } || /^(upper|fore|hand|fingA|thigh|shin|foot)[LR]$/.test(o.name)) { const up = this.N[o.parent.name] ?? null, n = this.N[o.name] = { o, up, w: new T.Quaternion(), r: new T.Quaternion(), g: new T.Quaternion() }; n.w.copy(up ? up.w : q1.identity()).multiply(o.quaternion); n.r.copy(n.w).invert(); this.list.push(n); } }); this.home = this.N.hips.o.position.clone();
  }
  action(n) { let x = this.actions[n]; if (!x) { const k = this.L.clips[n]; if (!k) throw Error('no clip ' + n); x = this.actions[n] = this.mixer.clipAction(k); const once = !this.info[n]?.loop; x.setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity); x.clampWhenFinished = true; } return x; }
  len(n) { return this.info[n].seconds; }
  /** Bring a clip in over `fade` seconds. `at`: hold it at this second (a blow keeps the fight's own time); otherwise it runs by itself. */
  play(n, { fade = .2, at = null, rate = 1, again = false } = {}) {
    const x = this.action(n), was = this.now; if (x !== was || again) {
      const old = this.gait ? GAITS.map((g) => this.action(g)) : was ? [was] : []; for (const o of old) if (o !== x && o.enabled) { o.weight = o.getEffectiveWeight(); o.stopFading(); }
      x.reset(); x.weight = 1; x.play(); if (at === null && !this.gait && was && this.info[n].loop && again === false) x.time = 0;
      let first = true; for (const o of old) if (o !== x) { if (fade <= 0) o.stop(); else if (first && o.weight > 0) { o.crossFadeTo(x, fade, false); first = false; } else o.fadeOut(fade); }
      this.now = x; this.gait = false; this.name = n; this.since = 0;
    }
    if (at !== null) { x.paused = false; x.enabled = true; x.timeScale = 0; x.time = Math.max(0, Math.min(this.len(n) - 1e-3, at)); } else x.timeScale = rate; return this;
  }
  /** Mix a share of another looping clip into the one that plays. It has to be asked for every frame, or it fades away by itself. */
  beside(n, share) { const s = this.side[n] ??= { now: 0 }; s.to = c01(share); }
  /** Walk, jog, run and sprint, mixed by speed and kept in step with each other. */
  go(v, dt, fade = .18) {
    if (!this.gait) { const was = this.now; let first = true; for (const g of GAITS) { const x = this.action(g); x.reset(); x.timeScale = 0; x.play(); if (was) { if (first) { was.weight = was.getEffectiveWeight(); was.stopFading(); was.crossFadeTo(x, fade, false); first = false; } else x.fadeIn(fade); } } this.gait = true; this.now = null; this.name = 'gait'; this.since = 0; }
    let i = 0; while (i < 2 && v > AT[i + 1]) i++; const k = c01((v - AT[i]) / (AT[i + 1] - AT[i])), w = [0, 0, 0, 0]; w[i] = 1 - k; w[i + 1] = k; const stride = GAITS.reduce((s, g, j) => s + this.info[g].stride * w[j], 0), steps = v < 1.4 ? .95 : v < 4.6 ? .95 + (v - 1.4) * .125 : Math.min(2.05, 1.35 + (v - 4.6) * .075);
    this.reach = Math.max(.6, Math.min(1.32, v / (stride * steps))); this.phase = (this.phase + dt * v / (stride * this.reach)) % 1; GAITS.forEach((g, j) => { const x = this.action(g); x.weight = w[j]; x.enabled = true; x.time = this.phase * this.info[g].seconds; }); return this;
  }
  /** Standing about: Yahya's five idles, one after another, each for one or two rounds. mode 'alert' stays with the first of them. */
  idle(mode = 'calm', fade = .7) {
    const n = mode === 'alert' ? 'idle_alert' : typeof mode === 'number' ? IDLES[mode] : null; if (n) { this.play(n, { fade: mode === 'alert' ? .35 : fade }); return this; }
    const mine = IDLES.includes(this.name) && !this.gait; if (!mine || this.name === 'idle_alert' && this.since > this.len('idle_alert') || this.since > this.len(this.name) * (1 + (this.idleAt + this.seed) % 2)) { this.idleAt++; const deck = [0, 1, 0, 2, 4, 3], to = IDLES[deck[(this.idleAt + (this.seed | 0)) % deck.length]]; if (to !== this.name) this.play(to, { fade: mine ? .9 : .35 }); else this.since = 0; } return this;
  }
  fading(x) { return !!x._weightInterpolant; }
  /** Moves time on and returns the pose. */
  step(dt) {
    this.since = (this.since ?? 0) + dt;
    let rest = 1; for (const n in this.side) { const s = this.side[n], x = this.action(n); s.now += ((s.to ?? 0) - s.now) * (1 - Math.exp(-dt * 9)); s.to = 0; if (s.now < .01) { s.now = 0; if (this.now !== x && x.enabled && x.isRunning() && !this.fading(x)) x.stop(); continue; } if (this.now === x) continue; if (!x.isRunning()) { x.reset(); x.play(); } x.enabled = true; x.weight = s.now; rest -= s.now; } if (this.now && Object.keys(this.side).length) this.now.weight = Math.max(.001, rest);
    this.mixer.update(dt); const N = this.N, J = this.J, h = this.h, p = this.out; for (const n of this.list) { if (n.up) n.w.multiplyQuaternions(n.up.w, n.o.quaternion); else n.w.copy(n.o.quaternion); turnQ(q1.multiplyQuaternions(n.w, n.r), n.g); }
    turnV(a.copy(N.hips.o.position).sub(this.home), b); const hip = d.copy(b).add(J.hip); p.hip[0] = b.x / h; p.hip[1] = b.y / h; p.hip[2] = b.z / h; const qh = N.hips.g, qc = N.chest.g, inC = q2.copy(qc).invert(); angles(qh, p.turn); angles(q1.copy(qh).invert().multiply(qc), p.chest); angles(q1.copy(inC).multiply(N.head.g), p.head);
    for (const s of 'LR') {
      const l = s === 'L', H = l ? p.hl : p.hr, E = l ? p.el : p.er, u = a.subVectors(J['elbow' + s], J['shoulder' + s]).applyQuaternion(N['upper' + s].g), ua = u.length(), f = b.subVectors(J['wrist' + s], J['elbow' + s]).applyQuaternion(N['fore' + s].g).add(u); line.copy(f).normalize(); c.copy(u).addScaledVector(line, -u.dot(line)).multiplyScalar(1.6 / ua).addScaledVector(X1.copy(X).applyQuaternion(N['upper' + s].g), -.18).applyQuaternion(inC).normalize(); c.toArray(E); f.applyQuaternion(inC).divideScalar(h).toArray(H);
      const F = l ? p.fl : p.fr, K = l ? p.kl : p.kr, at = X1.subVectors(J['hip' + s], J.hip).applyQuaternion(qh).add(hip), t = a.subVectors(J['knee' + s], J['hip' + s]).applyQuaternion(N['thigh' + s].g), tl = t.length(), w = b.subVectors(J['foot' + s], J['knee' + s]).applyQuaternion(N['shin' + s].g).add(t); line.copy(w).normalize(); at.add(w); F[0] = (at.x - J['hip' + s].x) / h; F[1] = (at.y - J['foot' + s].y) / h; F[2] = (at.z - J['hip' + s].z * 1.05) / h;
      c.copy(t).addScaledVector(line, -t.dot(line)).multiplyScalar(1.4 / tl).addScaledVector(X1.copy(X).applyQuaternion(N['thigh' + s].g), .22).applyQuaternion(q1.setFromEuler(e.set(0, -p.turn[1] * .7, 0))).normalize().toArray(K); const toe = X1.copy(X).applyQuaternion(N['foot' + s].g), pitch = -Math.asin(Math.max(-1, Math.min(1, toe.y))), curl = 2 * Math.acos(Math.min(1, Math.abs(q1.copy(N['hand' + s].g).invert().multiply(N['fingA' + s].g).w))) / 1.45; if (l) { p.tl = pitch; p.gl = c01(curl); } else { p.tr = pitch; p.gr = c01(curl); }
    }
    if (this.gait) { const k = this.reach; p.fl[0] *= k; p.fr[0] *= k; } return p;
  }
}
const X1 = V();
