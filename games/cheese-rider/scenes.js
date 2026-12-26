// Plays the talking scenes in story.json: cameras, walking, lines, mouths. The Unreal project plays the same file.
import * as T from 'three';
import { Actor } from './cast.js';
import { sfx, speak, ready, hush } from './sound.js';
const at = (x, y, z) => new T.Vector3(y, z, -x), rad = Math.PI / 180, ez = t => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), R = 55;
const near = (a, b) => { const d = (b - a) % 360; return a + (d > 180 ? d - 360 : d < -180 ? d + 360 : d); };
class Player { // one actor on the stage
  constructor(o, actor, p) { this.o = o; this.actor = actor; [this.x, this.y, this.z, this.yaw, this.base] = p; this.base ||= 'Idle'; o.visible = p[5] !== false; this.roll = 0; this.move = this.spin = null; this.riding = false; if (actor) { actor.now = null; actor.mixer.stopAllAction(); actor.play(this.base, 0); actor.mixer.setTime(Math.abs(p[0] * 7.3 + p[1]) % 2); } }
}
export class Scenes {
  constructor(world) { Object.assign(this, world); this.group = new T.Group(); this.scene.add(this.group); this.actors = {}; this.on = false; }
  open(id, story, voices) {
    this.id = id; this.s = story.scenes[id]; this.v = voices; this.story = story; this.on = true; this.origin = this.s.at; this.i = -1; this.shake = 0; this.who = {}; this.line = null; this.later = []; this.talker = null; this.group.visible = true; for (const n in this.actors) this.actors[n].group.visible = false; if (this.slice) this.slice.visible = false;
    this.s.beats.forEach((b, i) => { if (b.say) ready(this.key(i)); });
    for (const n in this.s.actors) {
      const p = this.s.actors[n]; let o, a = null;
      if (n === 'wheel') { o = this.wheel ||= (() => { const g = new T.Group(), m = this.cheese.clone(); g.add(m); g.spin = m; this.group.add(g); return g; })(); }
      else if (n === 'slice') { o = this.slice ||= (() => { const m = this.piece('CheeseSlice'); m.scale.setScalar(.55); this.group.add(m); return m; })(); }
      else { a = this.actors[n]; if (!a) { const c = story.cast[n]; a = this.actors[n] = new Actor(this.kit, c.model, { scale: c.scale, tint: c.tint, shadow: true }); this.group.add(a.group); } o = a.group; }
      this.who[n] = new Player(o, a, p);
    }
    this.next();
  }
  close() { this.on = false; this.group.visible = false; for (const n in this.actors) this.actors[n].group.visible = false; hush(); this.show(null); }
  key(i) { return `${this.id}_${String(i).padStart(2, '0')}`; }
  next() {
    for (const n in this.who) { const w = this.who[n]; if (w.move) this.arrive(w); if (w.spin) { w.yaw = w.spin.b; w.spin = null; } } if (this.later) for (const l of this.later) this.act(l.slice(2));
    if (++this.i >= this.s.beats.length) { this.i--; this.done(); return; }
    const b = this.beat = this.s.beats[this.i], v = b.say && this.v[this.key(this.i)]; this.t = 0; this.later = []; this.len = Math.max(b.t || 0, v ? v[0] + (b.gap ?? .4) : 1.6); this.v0 = v; this.talker = b.say ? this.who[b.say[0]] : null;
    for (const w of Object.values(this.who)) if (w.actor && !w.move) w.actor.play(w.base);
    for (const d of b.do || []) d[0] === 'later' ? this.later.push(d) : this.act(d);
    if (b.say) { speak(this.key(this.i)); this.show(this.story.cast[b.say[0]], b.say[1], v ? v[0] : 2); this.talker.actor.play(b.act || 'Talk'); } else this.show(null); this.caption(b.cap);
  }
  act([what, n, a, sec, up]) {
    const w = this.who[n];
    if (what === 'clip') { w.base = a; w.actor?.play(a); } else if (what === 'show') w.o.visible = true; else if (what === 'hide') w.o.visible = false; else if (what === 'sound') sfx(n, .45); else if (what === 'shake') this.shake = n; else if (what === 'ride') w.riding = true;
    else if (what === 'turn') w.spin = { a: w.yaw, b: near(w.yaw, a), t: 0 }; else if (what === 'at') { [w.x, w.y, w.z, w.yaw] = a; w.riding = false; }
    else if (what === 'go') { const d = Math.atan2(a[1] - w.y, a[0] - w.x) / rad, far = Math.hypot(a[1] - w.y, a[0] - w.x); w.move = { a: [w.x, w.y, w.z], b: [a[0], a[1], w.z + (up || 0)], end: a[2], dir: near(w.yaw, d), from: w.yaw, t: 0, sec, far, rise: 0 }; w.spin = null; if (w.actor) w.actor.play(up ? 'Flap' : n === 'duchess' ? 'Prowl' : far / sec > 170 ? 'Run' : 'Walk'); }
    else if (what === 'hop') { w.move = { a: [w.x, w.y, w.z], b: a.slice(0, 3), end: a[3], dir: near(w.yaw, a[3]), from: w.yaw, t: 0, sec, far: n === 'wheel' ? Math.hypot(a[1] - w.y, a[0] - w.x) : 0, rise: 60 }; w.actor?.play('Air', .1); }
  }
  arrive(w) { const m = w.move; [w.x, w.y, w.z] = m.b; w.yaw = near(m.dir, m.end ?? m.dir); if (w.roll !== undefined && m.far) w.roll = m.r0 !== undefined ? m.r0 + m.far / R : w.roll; w.move = null; if (w.actor) w.actor.play(w === this.talker ? (this.beat.act || 'Talk') : w.base); }
  update(dt, camera, aspect) {
    this.t += dt; const b = this.beat; this.later = this.later.filter(l => { if (this.t < l[1]) return true; this.act(l.slice(2)); return false; });
    const v = this.v0, e = v ? v[1] : '', q = Math.floor((this.t + .02) * 25), wide = q >= 0 && q < e.length ? +e[q] / 9 : 0; if (this.talker && v && this.t > v[0] + .1 && this.talker.actor && !this.talker.move) { this.talker.actor.play(this.talker.base, .35); }
    for (const n in this.who) {
      const w = this.who[n], o = this.origin; let hop = 0, dip = 0;
      if (w.move) { const m = w.move; m.r0 ??= w.roll; m.t += dt; const k = clamp(m.t / m.sec, 0, 1), s = m.rise ? k : ez(k); w.x = m.a[0] + (m.b[0] - m.a[0]) * s; w.y = m.a[1] + (m.b[1] - m.a[1]) * s; w.z = m.a[2] + (m.b[2] - m.a[2]) * s + m.rise * 4 * k * (1 - k); if (n === 'wheel') w.roll = m.r0 + m.far * s / R; else { w.yaw = m.from + (m.dir - m.from) * clamp(m.t * 5, 0, 1); if (n === 'duchess') hop = Math.abs(Math.sin(k * Math.PI * Math.max(1, Math.round(m.far / 130)))) * 26; } if (k >= 1) this.arrive(w); }
      if (w.spin) { const s = w.spin; s.t += dt; const k = clamp(s.t / .3, 0, 1); w.yaw = s.a + (s.b - s.a) * ez(k); if (k >= 1) w.spin = null; }
      if (w.riding) { const c = this.who.wheel; w.x = c.x; w.y = c.y; w.z = c.z + 2 * R; w.yaw = c.move ? c.move.dir : c.yaw; if (c.move) w.actor.play('Run', .1); }
      w.o.position.copy(at(o[0] + w.x, o[1] + w.y, o[2] + w.z + hop + (n === 'wheel' ? R : 0))); w.o.rotation.y = n === 'slice' ? Math.PI / 2 - w.yaw * rad : n === 'wheel' ? -(w.move && w.move.far ? w.move.dir : w.yaw) * rad : Math.PI - w.yaw * rad; if (n === 'wheel') w.o.spin.rotation.x = -w.roll;
      if (w.actor && w.o.visible) w.actor.update(dt, w === this.talker ? wide : 0);
    }
    const k = ez(clamp(this.t / this.len, 0, 1)), A = b.cam, Z = b.to || [A[0].map((q, i) => q + (A[1][i] - q) * .06), A[1], A[2]], m = (p, q) => p + (q - p) * k, o = this.origin, wob = this.shake * Math.exp(-3 * this.t);
    const p = A[0].map((q, i) => m(q, Z[0][i]) + o[i] + Math.sin(this.t * (31 + i * 9)) * wob + Math.sin(performance.now() / 1000 * (.5 + i * .13)) * .5), l = A[1].map((q, i) => m(q, Z[1][i]) + o[i]);
    camera.position.copy(at(...p)); camera.lookAt(at(...l)); const tall = clamp(1.3 / aspect, 1, 1.9); camera.fov = 2 * Math.atan(Math.tan(m(A[2], Z[2]) * rad / 2) * tall) / rad; camera.updateProjectionMatrix(); this.focus = l; this.shake = wob < .1 ? 0 : this.shake;
    if (this.t >= this.len) this.next();
  }
}
