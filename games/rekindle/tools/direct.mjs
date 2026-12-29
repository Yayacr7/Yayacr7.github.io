// Directs the film: turns the shot list into Theatre.js timelines (story/film.json), then adds what a crew adds: pulled focus, light cues, a breathing hand, a tilted head.
// node tools/direct.mjs        To change a scene by hand: node build.mjs studio, open studio.html, edit, export the project over story/film.json. Running this file again starts over.
import fs from 'node:fs'; import { shotAt } from '../src/shots.js';
const st = JSON.parse(fs.readFileSync('story/story.json')), sheets = {}, q = (v) => Math.round(v * 1e5) / 1e5; let id = 0, count = 0;
// Cues by hand. [time, value, how] - how: 's' ease (default), 'h' hold until the next one. An empty flat, a tape, a man who fixes radios; then the lights go.
const CUES = {
  S0: { fade: [[0, 1], [2.4, 0]], warm: [[0, 1]], key: [[0, .85], [30.36, .85], [31.9, 1], [42, 1], [42.5, .72], [46.4, 1], [57.5, 1], [65.6, 1], [67, .82], [72, .7]], rim: [[0, 1], [41.9, 1], [42.6, 1.7], [46.4, 1.2], [65.6, 1.5]], flick: [[0, 0], [53.4, 0], [54.2, .35], [57, .2], [59.4, .25], [60.4, .6], [65.4, .45], [66.2, .1], [70, 0]], hand: [[0, .35], [30.4, .8], [41.9, 1.3], [46.4, 2.4], [48.9, 1.2], [65.6, .7]], roll: [[0, 0], [41.9, 0, 'h'], [41.91, -1.2], [46.42, -.4, 'h'], [46.43, 0], [65.56, 0, 'h'], [65.57, .9], [72.2, 0]] },
  S1: { warm: [[0, 1], [18.88, 1, 'h'], [18.9, 0]], key: [[0, 1], [18.88, 1, 'h'], [18.91, .05], [19.5, .10], [23.5, .62], [38, .8], [43, .74], [59, .60]], rim: [[0, .9], [18.88, .9, 'h'], [18.91, .15], [21, .9], [30.9, 1.5], [43, 1.3], [59, 1.7]], flick: [[0, 0], [17.7, 0], [18.3, .9], [18.88, 1, 'h'], [18.91, 0]], hand: [[0, .5], [18.85, .5, 'h'], [18.91, 3.2], [21, 1.6], [28.6, 1.4], [43, .8], [59, .35]], fade: [[0, 0]], roll: [[0, 0], [30.88, 0, 'h'], [30.9, 1.4], [33.08, 1.4, 'h'], [33.1, 0]] },
  // Alone in the dark: the only warm light is the one his own hand wakes, for five seconds.
  N1: { key: [[0, .62], [9.9, .55], [11.0, .5, 'h'], [11.1, .9], [11.9, .45], [12.5, 1.5], [15.6, 1.6], [16.68, 1.6, 'h'], [16.72, .22], [21.3, .4]], warm: [[0, 0], [11.0, 0, 'h'], [11.1, 1], [16.68, 1, 'h'], [16.72, 0]], flick: [[0, 0], [11.0, 0, 'h'], [11.1, .9], [12.6, .25], [14.5, .05], [16.0, .5], [16.72, 0]], rim: [[0, 1.4], [16.7, 1.1], [21.3, 1.5]], hand: [[0, .55]], roll: [[0, 0]], fade: [[0, 1], [1.2, 0], [20.4, 0], [21.2, .8]] },
  N2: { key: [[0, .8]], warm: [[0, .55]], rim: [[0, 1.3], [13.5, 1.3, 'h'], [13.51, 2.1]], hand: [[0, .5], [13.5, .5, 'h'], [13.51, .25]], roll: [[0, 0]], fade: [[0, 1], [.8, 0]] },
  N3: { key: [[0, .8], [12.3, .8, 'h'], [12.31, 1.1]], warm: [[0, 0], [4.2, .3]], rim: [[0, 1.6], [12.3, 2]], hand: [[0, .6], [6.8, .6, 'h'], [6.81, 2.4], [9.4, 1.6], [12.3, .4], [24.1, .4, 'h'], [24.11, 2]], roll: [[0, 0], [9.4, 0, 'h'], [9.41, -4], [12.29, 2, 'h'], [12.3, 0], [24.1, 0, 'h'], [24.11, 3], [27.7, -5]], fade: [[0, 0]] },
};
/** Scenes that grew a silent opening: every cue, pull and piece of acting below was timed from the first word, so it moves along with it. */
const LATE = {S3: 13.25, S5: 8.2, S8: 8.8}, late = (id, list) => list.map(([t, ...r]) => [t ? t + (LATE[id] ?? 0) : 0, ...r]);
/** Focus pulls by hand: from, to (seconds), and a spot in centimetres or a person. The flat's window behind Micah's shoulder; the photo in his hand; Posy's machine. */
const PULLS = { S0: [[36.0, 36.6, 38.0, 38.6, [-3260, -1530, 860]], [75.0, 76.0, 77.17, 77.17, [-3260, -1530, 840]]], S1: [[31.3, 31.8, 32.5, 32.9, [-3060, -1790, 1070]]] };
/** Acting by hand. idle: [second, which of the five stances] (0 loose, 1 hand at the pocket, 2 arms crossed, 3 hands on hips, 4 alert). turn: [second, radians], + is left. A snap takes a sixth of a second, a settle most of one. */
const snap = (t, ...looks) => { const L = [[t, 0]]; let at = t; for (const [v, hold] of looks) { L.push([at + .16, v], [at + .16 + hold, v]); at += .16 + hold; } L.push([at + .7, 0]); return L; };
const ACTING = {
  N1: { MICAH: { idle: [[0, 0], [8.4, 4], [18, 0]], turn: [[0, 0], [2.2, 0], [2.9, .45], [4.2, .45], [4.8, 0], [12.2, 0], [12.6, -.35], [14.6, -.35], [15.4, .1]] } },
  N2: { MICAH: { idle: [[0, 0], [13.5, 4], [23.1, 3]] } }, N3: { MICAH: { idle: [[0, 4], [4.2, 0]], turn: snap(1.0, [.6, .5], [-.5, .4]) } },
  S0: { MICAH: { idle: [[0, 0], [9.2, 1], [30.2, 0], [42.2, 2], [52.8, 0], [54, 4], [60.6, 3], [65.4, 4], [68.8, 1]], turn: [...snap(53.9, [.72, .55], [-.6, .8]), ...snap(65.5, [-.7, .45])] } },
  S3: { MICAH: { idle: [[0, 4], [6.8, 0], [29.5, 1], [47.4, 0]], turn: snap(2.9, [.55, .3]) }, NADIA: { idle: [[0, 4], [20, 2], [47.4, 3], [62.8, 0], [72, 3], [83.2, 2]] } },
  S6: { MICAH: { idle: [[0, 4], [15.8, 0], [78.9, 4]], turn: [...snap(3.35, [.75, .30], [-.65, .45]), ...snap(80.6, [.7, .4])] } },
  S7: { MICAH: { idle: [[0, 4], [15.6, 0]] }, NADIA: { idle: [[0, 4], [22, 0], [63.8, 2]] } },
  S8: { MICAH: { idle: [[0, 1], [25.2, 0], [28.4, 1], [38.6, 4]], turn: snap(38.7, [.6, .5]) }, NADIA: { idle: [[0, 3], [14.4, 2], [28.2, 3], [38.6, 0]], turn: snap(38.85, [.55, .7]) } },
  S2: { MICAH: { idle: [[0, 0]] } }, S1: { MICAH: { idle: [[0, 0]] } }, S5: { MICAH: { idle: [[0, 0]] } },
};
const kf = (position, value, handles, on = true) => ({ id: 'k' + (id++).toString(36), position: q(position), connectedRight: on, handles: handles.map(q), type: 'bezier', value: q(value) });
for (const sc of st.scenes) {
  const T = {}, put = (obj, path, list) => { ((T[obj] ??= {})[JSON.stringify(path)] ??= []).push(...list); count += list.length; }, hold = (obj, p, list) => { const L = []; for (const [t, v] of list) if (!L.length || L.at(-1)[1] !== v) L.push([t, v]); put(obj, [p], L.map(([t, v]) => kf(t, v, [.5, 1, .5, 0], false))); };
  // camera
  for (const sh of sc.shots) {
    const a = sh.start, z = sh.end - .001, long = z - a, still = !sh.path && JSON.stringify([sh.cam, sh.aim]) === JSON.stringify([sh.cam_end, sh.aim_end]), n = still ? 0 : sh.path ? Math.max(2, Math.ceil(long / (sh.path.some((p) => Math.abs(p[2] - sh.path[0][2]) > 1000) ? .2 : .8))) : 1, h = 1e-3, at = (t) => shotAt(sh, t).flat();
    const times = Array.from({ length: n + 1 }, (_, i) => a + long * (n ? i / n : 0)), val = times.map(at), slope = times.map((t) => { const u = Math.max(a, t - h), v = Math.min(sh.end, t + h), x = at(u), y = at(v); return x.map((_, i) => (y[i] - x[i]) / (v - u)); });
    ['pos', 'aim'].forEach((name, o) => ['x', 'y', 'z'].forEach((ax, j) => { const c = o * 3 + j, dt = n ? long / n : 1; put('Camera', [name, ax], times.map((t, i) => { const L = [1 / 3, 1 / 3], hs = [.667, .667, .333, .333]; if (i > 0) { const d = val[i][c] - val[i - 1][c]; hs[0] = 2 / 3; hs[1] = Math.abs(d) < 1e-6 ? 2 / 3 : 1 - slope[i][c] * dt / 3 / d; } if (i < n) { const d = val[i + 1][c] - val[i][c]; hs[2] = L[0]; hs[3] = Math.abs(d) < 1e-6 ? L[1] : slope[i][c] * dt / 3 / d; } return kf(t, val[i][c], hs, i < n); })); }));
    // The lens breathes: a slow three percent closer on a held face, wider as the two of them drift apart.
    const grow = sh.size === 'EXTREME' ? 1.045 : /CLOSE/.test(sh.size) && still ? 1.03 : sc.id === 'S1' && sh.start === 43 ? .90 : 1; put('Camera', ['lens'], grow === 1 ? [kf(a, sh.lens, [.5, 1, .5, 0], false)] : [kf(a, sh.lens, [.667, 1, .333, .1]), kf(z, sh.lens * grow, [.667, .9, .5, 0], false)]);
  }
  hold('Camera', 'fstop', sc.shots.map((s) => [s.start, s.fstop]));
  // focus: rack 0 = the person the shot is about, 1 = whoever or whatever "who" / "to" names (who -1 = the spot)
  const F = [], W = []; const names = sc.cast.map((c) => c.who), pull = (t0, t1, t2, t3, x) => { W.push([t0, x]); F.push([t0, 0], [t1, 1], [t2, 1], [t3, 0]); };
  for (const sh of sc.shots) for (const p of (PULLS[sc.id] ?? []).map((p) => LATE[sc.id] ? [...p.slice(0, 4).map((t) => t + LATE[sc.id]), p[4]] : p)) if (p[0] >= sh.start && p[0] < sh.end) pull(p[0], p[1], p[2], Math.min(p[3], sh.end - .002), p[4]);
  for (const sh of sc.shots) if (/TWO|OVER|MEDIUM/.test(sh.size)) { let run = null; const say = sc.lines.filter((l) => l.start < sh.end - .5 && l.end > sh.start + .3); for (const l of say) { const other = names.includes(l.who) && l.who !== sh.focus; if (other && run && run.who === l.who) run.end = l.end; else if (other) { if (run) pull(...run.t()); run = { who: l.who, a: Math.max(sh.start + .001, l.start - .18), end: l.end, t() { const b = Math.min(this.end + .1, sh.end - .5); return [this.a, this.a + .42, Math.max(this.a + .43, b), Math.min(Math.max(this.a + .9, b + .45), sh.end - .002), this.who]; } }; } else if (run) { pull(...run.t()); run = null; } } if (run) pull(...run.t()); }
  F.sort((x, y) => x[0] - y[0]); W.sort((x, y) => x[0] - y[0]); const E = [[0, 0]]; for (const f of F) if (f[0] > E.at(-1)[0] + .004) E.push(f); else E.at(-1)[1] = f[1]; put('Focus', ['rack'], E.map(([t, v]) => kf(t, v, [.55, 1, .45, 0])));
  hold('Focus', 'who', [[0, -1], ...W.map(([t, x]) => [t, typeof x === 'string' ? names.indexOf(x) : -1])]); const spots = W.filter(([, x]) => typeof x !== 'string'); if (spots.length) ['x', 'y', 'z'].forEach((ax, j) => put('Focus', ['to', ax], spots.map(([t, p]) => kf(t, [p[0], p[2], p[1]][j] / 100, [.5, 1, .5, 0], false))));
  // light, hand and horizon
  const C = Object.fromEntries(Object.entries(CUES[sc.id] ?? {}).map(([k, l]) => [k, late(sc.id, l)])); if (!CUES[sc.id]) { // the anger and the hurt in a line are lit, not only acted
    C.key = [[0, 1]]; C.rim = [[0, 1]]; C.hand = [[0, .7]]; C.roll = [[0, 0]]; for (const sh of sc.shots) { const L = sc.lines.filter((l) => l.start < sh.end && l.end > sh.start), hard = L.some((l) => /hard|shout/.test(l.mood)), hurt = L.some((l) => l.mood === 'hurt'), tight = /EXTREME|CLOSE/.test(sh.size), z = sh.end - .002; const set = (k, v, w = v) => C[k].push([sh.start + .001, v], [z, w, 'h']);
      set('key', hard ? .86 : hurt ? .92 : 1, hurt && tight ? .70 : hard ? .8 : 1); set('rim', hard ? 1.6 : hurt ? 1.25 : 1, hurt && tight ? 1.7 : hard ? 1.8 : 1); set('hand', hard ? 1.7 : sh.size === 'EXTREME' ? .5 : .7); set('roll', hard && tight ? (sh.focus === 'CRANE' ? -1.6 : 1.1) : 0); } }
  for (const [k, list] of Object.entries(C)) { const L = []; for (const e of list) if (!L.length || e[0] > L.at(-1)[0] + 1e-4) L.push(e); put(k === 'hand' || k === 'roll' ? 'Camera' : 'Light', [k], L.map(([t, v, how]) => kf(t, v, [.667, 1, .333, 0], how !== 'h'))); }
  for (const [who, A] of Object.entries(ACTING[sc.id] ?? {})) { hold(who, 'idle', late(sc.id, A.idle)); if (A.turn) put(who, ['turn'], late(sc.id, A.turn).map(([t, v]) => kf(t, v, [.5, 1, .3, 0]))); }
  const tracks = {}; for (const [o, ps] of Object.entries(T)) { tracks[o] = { trackData: {}, trackIdByPropPath: {} }; for (const [p, keyframes] of Object.entries(ps)) { const t = 't' + (id++).toString(36); tracks[o].trackData[t] = { type: 'BasicKeyframedTrack', __debugName: `${o}:${p}`, keyframes: keyframes.sort((a, b) => a.position - b.position) }; tracks[o].trackIdByPropPath[p] = t; } }
  sheets[sc.id] = { staticOverrides: { byObject: {} }, sequence: { subUnitsPerUnit: 30, length: sc.duration, type: 'PositionalSequence', tracksByObject: tracks } };
}
fs.writeFileSync('story/film.json', JSON.stringify({ sheetsById: sheets, definitionVersion: '0.4.0', revisionHistory: ['rekindle-film-1'] })); console.log(count, 'keyframes', (fs.statSync('story/film.json').size / 1024).toFixed(0) + ' KB');
