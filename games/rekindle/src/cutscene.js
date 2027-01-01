// Plays a scene from story.json: people on their marks, a moving camera with a real lens, focus, words on lips and the drawn layer.
import * as T from 'three/webgpu';
import { LOOK } from './post.js';
import { VIEW } from './people.js';
import * as poses from './poses.js';
import { smooth } from './memory.js';
import { FILM } from './skin.js';
import { U } from './surface.js';
import { Film } from './film.js';
import { IDLES } from './motion.js';
const at = (p, o = new T.Vector3()) => o.set(p[0] / 100, p[2] / 100, p[1] / 100), RAD = Math.PI / 180, SENSOR = 13.365;
const c0 = new T.Vector3(), v = new T.Vector3();
export const hexColor = (h) => new T.Color(h);

export class Cutscene {
  constructor(game, scene) { Object.assign(this, { game, sc: scene, t: 0, done: false, fired: new Set(), cast: {}, shot: null, film3: Film.of(scene.id) }); this.look = Object.fromEntries(game.story.characters.map((c) => [c.id, c])); }
  async start() {
    const { game: g, sc } = this, st = g.stage;
    for (const m of sc.cast) { const p = this.cast[m.who] = g.person(m.who === 'MICAH' && g.plain ? 'MICAHC' : m.who); p.visible = true; p.hold = null; at(m.pos, p.position); p.yaw = m.yaw * -RAD; p.vel.set(0, 0, 0); p.act0 = m.pose; p.base = m.pose; p.walk = 0; p.mood = 'calm'; p.line = null; p.look = null; p.rate = 7; }
    this.air = null; this.dusk = sc.id === 'S8' ? .9 : { dusk: 1 }[sc.sky] ?? g.night(); st.setDusk(this.dusk); if (sc.id === 'S0' || sc.id === 'S8') st.memory.all = 1;
    LOOK.accent.value.set(0x1f8bff); this.step(0, true); if (sc.art.some((a) => a.type === 'split')) this.wantPanels = true;
  }
  /** Out of his everyday clothes and into the suit, on a cut. */
  dress() { const g = this.game, a = this.cast.MICAH; g.wear(false); const b = g.person('MICAH'); if (a === b) return; a.visible = false; b.visible = true; b.hold = null; b.position.copy(a.position); b.yaw = a.yaw; b.vel.set(0, 0, 0); b.act0 = b.base = a.act0; b.walk = 0; b.mood = 'calm'; b.line = null; b.look = null; b.rate = 7; this.cast.MICAH = b; }
  end() { this.game.audio.hush(); const w = this.game.stage.world; w.torch = null; this.game.stage.soften = null; w.rimRgb.value.setScalar(0); for (const p of Object.values(this.cast)) { p.line = null; p.look = null; p.mood = 'calm'; p.rate = 12; } LOOK.blur.value = 0; LOOK.freeze.value = 0; LOOK.fade.value = 0; LOOK.clean.value = 0; FILM.sky.value.setScalar(1); FILM.fill.value.setScalar(0); FILM.eyes.value.setScalar(0); U.close.value = 0; unscrim(this); this.done = true; }
  /** Where someone stands at time t, and how fast they walk. */
  place(who, t) {
    const m = this.sc.cast.find((c) => c.who === who); let p = m.pos, yaw = m.yaw, v = 0;
    for (const q of this.sc.moves) if (q.who === who && t >= q.start) { const k = Math.min(1, (t - q.start) / Math.max(q.end - q.start, .01)), far = Math.hypot(q.pos[0] - p[0], q.pos[1] - p[1]) / 100; if (k < 1) { const way = far > .2 ? Math.atan2(q.pos[1] - p[1], q.pos[0] - p[0]) / RAD : q.yaw, turn = (a, b, s) => a + ((((b - a) % 360) + 540) % 360 - 180) * s; v = far / (q.end - q.start); yaw = k < .8 ? turn(yaw, way, smooth(k * 5)) : turn(way, q.yaw, smooth((k - .8) * 5)); p = p.map((x, i) => x + (q.pos[i] - x) * k); break; } p = q.pos; yaw = q.yaw; }
    return { p, yaw, v };
  }
  step(dt, first = false) {
    const { game: g, sc } = this, st = g.stage, cam = st.camera; let t = this.t += dt; if (t >= sc.duration) { this.end(); return; }
    const sh = sc.shots.find((s) => t >= s.start && t < s.end) ?? sc.shots[sc.shots.length - 1], cut = sh !== this.shot; if (cut) { this.shot = sh; st.cut = true; }
    const line = sc.lines.find((l) => t >= l.start && t < l.end); this.line = line; if (line && !this.fired.has(line.id)) { this.fired.add(line.id); this.voice = first ? null : g.audio.speak(sc.id, line.who, line.text, { radio: !this.cast[line.who], from: t - line.start, room: .25 }); }
    if (line && this.voice) { const s = this.voice.time; if (s !== null && s < this.voice.secs + .3) { const late = s - (t - line.start); if (late > .05) t = this.t += Math.min(late, .12); } this.voice.face(t - line.start); } // the picture follows the sound
    this.crew0 = this.film3.at(t).p; for (const [who, p] of Object.entries(this.cast)) {
      const { p: q, yaw, v } = this.place(who, t); at(q, p.position); p.yaw = yaw * -RAD; for (const c of sc.poses) if (c.who === who && t >= c.t) p.act0 = c.pose;
      const talking = line?.who === who; p.line = talking ? { text: line.text, share: (t - line.start) / (line.end - line.start), voice: this.voice } : null; if (talking) p.mood = line.mood; else if (line && p.mood !== 'calm' && t - line.start > 1) p.mood = 'calm';
      p.walk = (p.walk + dt * v / 1.35) % 1; p.vel.set(v, 0, 0); let w; const a = p.act0, seed = p.seed;
      const act = sc.acts?.findLast((a) => a.who === who && t >= a.start && t < a.end), M = p.motion, stage = this.crew0?.[who]; let turn = 0; p.rate = 7; p.quick = false;
      if (act && !poses.GESTURES.includes(act.clip)) { if (p.doing !== act) M.play(act.clip, { fade: first ? 0 : /impact|fall/.test(act.clip) ? .08 : .25, again: true }); w = M.step(dt); p.rate = 26; } else if (v > .1 && a !== 'sit' && a !== 'kneel') { w = M.go(v, dt, .3).step(dt); p.rate = 24; } else if (a === 'sit') w = poses.sit(p.clock, seed); else if (a === 'kneel') w = poses.kneel(p.clock, seed);
      else { // Which of Yahya's idles, and the snaps of the head, are on the Theatre.js timeline; people without a part stand as the recorded people stood.
        const i = stage ? Math.round(stage.idle) : -1, open = talking && i === 2; if (i >= 0) M.play(open ? 'idle_loose' : IDLES[i], { fade: first ? 0 : i === 4 ? .35 : .8 }); else M.play(['wait_a', 'wait_b', 'wait_c'][(seed | 0) % 3], { fade: first ? 0 : .6 }); w = M.step(dt); if (i === 4) w.head[1] *= .12; else if (line) w.head[1] *= .3; p.rate = 22; turn = stage?.turn ?? 0; }
      if (act && poses.GESTURES.includes(act.clip)) poses.hands(w, act.clip, smooth((t - act.start) / 1.1) * smooth((act.end - t) / .7)); else if (poses.GESTURES.includes(a)) poses.hands(w, a, 1); else if (talking && v < .1) { const beat = Math.floor((t - line.start) / 2.1), k = smooth(Math.sin(((t - line.start) / 2.1 % 1) * Math.PI) * 1.4), kind = p.mood === 'hard' || p.mood === 'shout' ? ['point', 'one', 'open'] : p.mood === 'hurt' ? ['chest', 'rest', 'one'] : ['one', 'open', 'rest']; poses.hands(w, kind[(beat + line.id.length + line.text.length) % 3], k * (a === 'sit' ? .5 : .85)); w.chest[1] += Math.sin(p.clock * 1.3) * .04; }
      if (who === 'MICAH') { const flying = act && /^(fly|air_fall)/.test(act.clip) && act.clip !== 'fly_land', dir = act?.clip === 'fly_dive' ? -1 : 1, up1 = (this.high === undefined || dt <= 0 ? 0 : (p.position.y - this.high) / dt); this.high = p.position.y; const fast = flying && Math.abs(up1) > 12; // straight up or down: the body points the way it goes
        p.spin = (p.spin ?? 0) + ((fast ? (dir > 0 ? -.95 : .55) : 0) - (p.spin ?? 0)) * (first ? 1 : 1 - Math.exp(-dt * 6)); if (flying) { const A = this.air ??= { v: new T.Vector3(), floor: null }; A.v.set(0, Math.max(-60, Math.min(60, up1)), 0); A.floor = st.world.floor(v1.copy(p.position), .4, 12); } else this.air = null; }
      p.doing = act; p.want = w;
      // Eyes go to whoever is speaking; the speaker looks at the person they came to talk to, and sometimes away.
      const other = line && !talking && this.cast[line.who] ? this.cast[line.who] : Object.values(this.cast).filter((o) => o !== p).sort((x, y) => x.position.distanceTo(p.position) - y.position.distanceTo(p.position))[0];
      if (other && other.position.distanceTo(p.position) < 14) p.look = (p.look ?? new T.Vector3()).copy(other.eyes(v0)); else p.look = null; if (act && !poses.GESTURES.includes(act.clip)) p.look = null; if (Math.abs(turn) > .04) { p.look = null; p.quick = true; w.head[1] = turn; } // a sound: he looks there before he thinks
      p.group.updateMatrixWorld(true); p.update(dt, first || cut && dt === 0); if (first) p.update(0, true);
    }
    // The timeline (Theatre.js) says where the camera is, how long the lens, how nervous the hand.
    const crew = this.film3.at(t), C = crew.c; cam.position.copy(C.pos); aim.copy(C.aim); const hand = (g.calm ? 0 : 1) * C.hand * .75, n = t * .9; v.set(Math.sin(n * 1.7) + Math.sin(n * 3.1) * .5 + Math.sin(n * 7.9) * .12, Math.sin(n * 2.3) + Math.sin(n * 1.1) + Math.sin(n * 6.7) * .14, Math.sin(n * 1.3) * .6).multiplyScalar(.0022 * hand * aim.distanceTo(cam.position)); aim.add(v); cam.up.set(0, 1, 0); cam.lookAt(aim);
    const fov = 2 * Math.atan(SENSOR / 2 / C.lens) / RAD; if (Math.abs(cam.fov - fov) > .005) { cam.fov = fov; cam.updateProjectionMatrix(); }
    // The operator: a close shot keeps its eyes on the upper third, whoever is standing there and however tall they are.
    const star = !sh.path && /CLOSE|EXTREME|OVER/.test(sh.size) && this.cast[sh.focus]; if (star) { cam.updateMatrixWorld(true); const e = v.copy(star.eyes(v0)).applyMatrix4(cam.matrixWorldInverse), h = Math.tan(fov * RAD / 2), x = Math.atan2(e.x, -e.z), y = Math.atan2(e.y, -e.z), X = Math.atan(h * cam.aspect), keep = (a, lo, hi) => Math.max(0, a - hi) + Math.min(0, a - lo), dx = keep(x / X, -.42, .42) * X, dy = keep(y / (fov * RAD / 2), sh.size === 'EXTREME' ? .02 : .10, sh.size === 'EXTREME' ? .26 : .36) * fov * RAD / 2; const N = this.nudge ??= [0, 0], s = cut || first ? 1 : 1 - Math.exp(-dt * 2.2); N[0] += (dx - N[0]) * s; N[1] += (dy - N[1]) * s; cam.rotateY(-N[0]); cam.rotateX(N[1]); } if (C.roll && !g.calm) cam.rotateZ(C.roll * RAD); LOOK.fade.value = crew.l.fade;
    VIEW.p.copy(cam.position); VIEW.k = .577 / Math.tan(cam.fov * Math.PI / 360); for (const p of Object.values(this.cast)) { p.filmed = true; p.detail(); } // a cut never shows the light model for a frame
    // Focus rides on the eyes of the person the shot is about.
    const who = this.cast[sh.focus], dir = cam.getWorldDirection(c0), deep = (p) => p.sub(cam.position).dot(dir), R = crew.f; let d = Math.max(.25, who ? deep(who.eyes(v0)) : aim.distanceTo(cam.position));
    // Pulled focus: from the one the shot is about to the one who has just started to speak, or to the thing he is looking at.
    if (R.rack > .001) { const o = this.cast[sc.cast[R.who]?.who], e = o ? o.eyes(v0) : v0.copy(R.to), x = project(v.copy(e), cam), far = deep(v0.copy(o ? o.eyes(v) : R.to)); if (x.front && Math.abs(x.sx) < 1.05 && Math.abs(x.sy) < 1.05 && far > .3) d = 1 / (1 / d + (1 / far - 1 / d) * R.rack); }
    LOOK.focus.value += (d - LOOK.focus.value) * (cut || first ? 1 : 1 - Math.exp(-dt * (R.rack > .001 ? 14 : 5)));
    LOOK.blur.value = Math.min(3.2, (C.lens / 50) ** 2 * (2.8 / C.fstop) * 1.5); this.focusPoint = who?.position ?? aim;
    for (const e of sc.events) if (t >= e.t && !this.fired.has(e)) { this.fired.add(e); if (e.type === 'surge') { const m = this.cast.MICAH ?? who, p = m?.position ?? cam.position; g.surgeAt([p.x, p.y + 1, p.z], true); } else if (e.type === 'wear') this.dress(); else if (e.type === 'slam') g.power.slam(this.cast.MICAH.position, .75); else if (e.type === 'blackout') { st.memory.all = 0; g.audio?.play('power_down'); g.look.peak = .8; } else g.audio?.play(e.name, e); }
    this.film(st, who, cut || first); LOOK.freeze.value = 0; for (const a of sc.art) if (a.type === 'freeze' && t >= a.start && t < a.end) { const p = this.cast[a.who[0]], q = p ? p.eyes(v0).sub(cam.position).dot(cam.getWorldDirection(c0)) : 3; LOOK.freeze.value = smooth((t - a.start) / .1) * smooth((a.end - t) / .12); LOOK.figure.value.set(0, 0, q - .75, q + .55); }
  }
  /** The lights a camera crew would bring: a key from the side of the face away from the lens, and a rim behind. */
  film(st, who, cut) {
    const seen = Object.values(this.cast).filter((o) => o.position.distanceTo(st.camera.position) < 16), far0 = who ? who.position.distanceTo(st.camera.position) : 9;
    if (seen.length && far0 > 2.6) { const c = new T.Vector3(); for (const o of seen) c.add(o.position); c.divideScalar(seen.length); const up1 = st.world.ray(v0.copy(c).setY(c.y + 1.2), up, 3.2); c.y += up1 ? 1.2 + Math.max(.3, up1.distance - .35) : 3.8; const m = st.memory.at([c.x, c.y, c.z]); st.soften = { p: c, rgb: new T.Vector3(.60, .74, 1).lerp(new T.Vector3(1, .78, .54), Math.max(m, st.dusk)).multiplyScalar((6.5 - 4 * m) / Math.max(.5, LOOK.exposure.value)) }; } else st.soften = null;
    const w = st.world, cam = st.camera; const p = who ?? Object.values(this.cast).filter((o) => o.position.distanceTo(cam.position) < 9).sort((a, b) => a.position.distanceTo(cam.position) - b.position.distanceTo(cam.position))[0]; if (!p) { w.torch = null; w.rimRgb.value.setScalar(0); FILM.sky.value.setScalar(1); FILM.fill.value.setScalar(0); FILM.eyes.value.setScalar(0); U.close.value = 0; unscrim(this); LOOK.clean.value = 0; return; }
    const e = p.eyes(new T.Vector3()), to = new T.Vector3().subVectors(cam.position, e).setY(0).normalize(), face = new T.Vector3(1, 0, 0).applyAxisAngle(up, p.yaw), side = cut || !this.side ? (this.side = Math.sign(to.x * face.z - to.z * face.x) || 1) : this.side, m = st.memory.at([e.x, e.y - .3, e.z]), ex = 1 / Math.max(.5, LOOK.exposure.value), far = Math.min(3, 1.4 + e.distanceTo(cam.position) * .3);
    const put = (angle, high, d) => { const v = to.clone().applyAxisAngle(up, angle * side); v.y = high; v.normalize(); const h = w.ray(e, v, d + .3); return e.clone().addScaledVector(v, h ? Math.max(.5, h.distance - .25) : d); };
    // Room for the lamp: try the best angle first, then others, and keep the one with the most air. Its strength follows its distance.
    const others = Object.values(this.cast).filter((o) => o !== p).map((o) => o.eyes(new T.Vector3()));
    const best = (list, d) => { let o = null, m = 0; for (const [a, h] of list) { const p = put(a, h, d), q = p.distanceTo(e) * Math.min(1, ...others.map((o) => o.distanceTo(p) / 1.5)); if (q > d * .85) return p; if (q > m) { m = q; o = p; } } return o; };
    if (cut || !this.keyAt) { this.keyAt = best([[-1.0, .55], [-.72, .5], [-1.0, .3], [-1.35, .6], [.8, .55], [-.45, .75], [1.1, .4], [-.3, .3]], far).sub(e); this.rimAt = best([[2.35, .7], [2.7, .9], [2.0, .5], [-2.5, .8], [-2.1, .5], [1.7, 1.2]], 1.7).sub(e); }
    const k = this.keyAt.clone().add(e), r = this.rimAt.clone().add(e), fall = Math.min(1, (this.keyAt.length() / far) ** 1.7), back = Math.min(1, (this.rimAt.length() / 1.7) ** 1.9), t = w.torch?.film ? w.torch : w.torch = { film: true, on: true, p: k, dir: new T.Vector3(), rgb: new T.Vector3(), angle: .7 }, s = cut ? 1 : .06; t.p.lerp(k, s); t.dir.subVectors(e, t.p).setY(e.y - .12 - t.p.y).normalize();
    const L = { fillBy: 1, ...(this.film3.l ?? { key: 1, rim: 1, warm: 0, flick: 0 }) }, T1 = this.t, flick = g0() ? 1 : 1 - L.flick * (.5 + .5 * Math.sin(T1 * 41) * Math.sin(T1 * 17.3)) * (Math.sin(T1 * 5.1) > -.2 ? 1 : .25), warm = new T.Vector3(1, .88, .74), cool = new T.Vector3(.80, .88, 1); t.rgb.copy(cool).lerp(warm, Math.max(m, st.dusk > .5 ? 1 : st.dusk, L.warm)).multiplyScalar(L.key * (METER[p.who] ?? 1) * flick * (5.0 + 1.6 * Math.max(m, st.dusk)) * ex * fall * Math.max(.6, far / 2)); w.rim.position.copy(r); w.rimRgb.value.copy(warm).lerp(cool, Math.max(m, .1)).multiplyScalar(5.0 * back * ex * L.rim * flick);
    // In close-up the light of the night itself steps back, and loses its blue: it comes from everywhere at once and flattens a face. What is left is key, a quieter fill from the other side in the opposite tint, and the rim.
    const near = 1 - smooth((e.distanceTo(cam.position) / VIEW.k - 1.2) / 3.2), dark = 1 - Math.max(m, st.dusk), F = FILM.fill.value; FILM.sky.value.set(1, 1, 1).lerp(v0.set(.52, .44, .36).lerp(v1.set(.52, .50, .48), 1 - dark), near); if (st.soften) st.soften.rgb.multiplyScalar(1 - .7 * near);
    FILM.from.value.copy(to).applyAxisAngle(up, .75 * side).setY(.12).normalize(); F.copy(t.rgb).multiplyScalar((.030 + .010 * dark) * near * L.fillBy); { const y = F.x * .3 + F.y * .59 + F.z * .11; F.lerp(v0.set(y * .86, y * .97, y * 1.22), .55); }
    const g = t.rgb.x * .3 + t.rgb.y * .59 + t.rgb.z * .11; FILM.eyes.value.set(g, g * .90, g * .76).multiplyScalar(.16); st.pale = near * .8; st.scrim = (1 - near * (1 - .62 * (METER[p.who] ?? 1) ** .8)); /* and a scrim over the moon or the sun */ U.close.value = near * .75; LOOK.clean.value = near > .25 ? e.distanceTo(cam.position) + .9 : 0;
  }
  /** Stills for the split panels, one camera for each person. */
  async shootPanels(art) {
    const g = this.game, st = g.stage, cam = st.camera, keep = [cam.position.clone(), cam.quaternion.clone(), cam.fov, LOOK.focus.value, LOOK.blur.value], a = this.sc.art.find((x) => x.type === 'split'); art.panels = [];
    for (const who of a.who) { const p = this.cast[who] ?? g.person(who), e = p.eyes(new T.Vector3()), f = new T.Vector3(1, 0, 0).applyAxisAngle(up, p.yaw); cam.position.copy(e).addScaledVector(f, 1.15).add(new T.Vector3(f.z, .02, -f.x).multiplyScalar(.35)); cam.lookAt(e.clone().setY(e.y - .06)); cam.fov = 26; cam.updateProjectionMatrix(); LOOK.focus.value = 1.2; LOOK.blur.value = 1.6; st.cut = true; this.film(st, p, true); for (let i = 0; i < 2; i++) st.frame(.016, p.position); art.panels.push(await createImageBitmap(st.renderer.domElement)); }
    cam.position.copy(keep[0]); cam.quaternion.copy(keep[1]); cam.fov = keep[2]; cam.updateProjectionMatrix(); [LOOK.focus.value, LOOK.blur.value] = [keep[3], keep[4]]; this.wantPanels = false;
  }
  draw(art) {
    const t = this.t, cam = this.game.stage.camera, calm = this.game.calm, w = this.look[this.shot?.focus]?.color ?? '#1f8bff';
    this.sc.art.forEach((a, i) => {
      if (t < a.start || t >= a.end) return; const q = t - a.start, L = a.end - a.start, col = a.type === 'title' || a.type === 'hud' ? '#2a9bff' : this.look[a.who?.[0]]?.color ?? w, c = hexColor(col), acc = [c.r, c.g, c.b, 1], up2 = (s) => s.toUpperCase(), seed = i * 7 + this.sc.id.charCodeAt(1);
      if (a.type === 'title') art.title(q, L, acc, up2(a.text), up2(a.sub), String(a.number)); else if (a.type === 'freeze') art.freeze(q, L, acc, up2(a.text), up2(a.sub), seed); else if (a.type === 'word') art.word(q, L, acc, up2(a.text), a.sub, seed, calm); else if (a.type === 'split') art.split(q, L, acc, a.who.length);
      else if (a.type === 'wipe') { const k = q / L; art.wipe(k < .5 ? k * 2 : 2 - k * 2, a.text === 'slash', acc, seed); } else if (a.type === 'burst') { const p = (this.cast.MICAH ?? {}).position, s = p ? project(v0.copy(p).setY(p.y + 1), cam) : { x: 960, y: 540 }; art.burst(q, L, acc, s.x, s.y, seed, 1, calm); }
      else if (a.type === 'hud') art.lens(q, L, acc, (a.tags ?? []).filter((g) => t >= g.at && t < g.until).map((g) => ({ ...project(at(g.pos, v0), cam), age: t - g.at, text: up2(g.text), sub: up2(g.sub) })));
    });
  }
}
/** How much key light each face takes, as a cameraman would meter it: pale skin less, deep skin more. */
const METER = { CRANE: .58, THEO: .85, POSY: 1.55, HAMID: 1.15, NADIA: 1.05 };
const unscrim = (s) => { if (s.game) Object.assign(s.game.stage, { scrim: 1, pale: 0 }); };
const g0 = () => window.rekindle?.calm; // no flicker for people who asked for calm
const aim = new T.Vector3(), v0 = new T.Vector3(), v1 = new T.Vector3(), up = new T.Vector3(0, 1, 0);
/** World point to the 1920 x 1080 page. The page covers the screen, so a wider or taller screen is allowed for. */
export function project(p, cam) { v.copy(p).applyMatrix4(cam.matrixWorldInverse); const front = v.z < 0; v.applyMatrix4(cam.projectionMatrix); const a = cam.aspect, page = 16 / 9, kx = a > page ? 1 : a / page, ky = a > page ? page / a : 1; return { x: front ? 960 + v.x * 960 * kx : -999, y: 540 - v.y * 540 * ky, front, sx: v.x, sy: v.y }; }