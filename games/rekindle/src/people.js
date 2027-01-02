// People: the Blender bodies on a skeleton, moved by where hands, feet, hips and eyes need to be.
// Each bone is placed directly (no parent chain), so a foot can stay planted and a fist can land on a jaw.
import * as T from 'three/webgpu';
import { ModelFile } from './load.js';
import { loadSheet, makeFlesh } from './skin.js';
import { SHADOW_LAYER } from './world.js';
import { BROWS, blinkAt, glanceAt, mouthAt } from './speech.js';
import { clamp01, smooth } from './memory.js';
import { Motion } from './motion.js';
import { Cape } from './cape.js';
import { LITE } from './lite.js';
import { LipsyncEn } from '@met4citizen/talkinghead/modules/lipsync-en.mjs';
const reader = new LipsyncEn(), read = {};
/** When a line has no recording, its spelling still says what the mouth does: TalkingHead's English reader (MIT) turns words into mouth shapes. */
function spelled(text, share) { const r = read[text] ??= reader.wordsToVisemes(reader.preProcessText(text)), n = r.visemes.length, end = n ? r.times[n - 1] + r.durations[n - 1] : 0, t = share * end; const o = {}; for (let i = 0; i < n; i++) { const mid = r.times[i] + r.durations[i] / 2, k = 1 - Math.abs(t - mid) / (r.durations[i] * .5 + .55); if (k > 0) for (const [s, v] of Object.entries(VISEME[r.visemes[i]] ?? {})) o[s] = Math.max(o[s] ?? 0, v * smooth(k)); } return o; }
const TAU = Math.PI * 2, lr = (n, v) => ({ [n + 'Left']: v, [n + 'Right']: v }), VISEME = { aa: { jawOpen: .52, ...lr('mouthLowerDown', .2) }, E: { jawOpen: .28, ...lr('mouthStretch', .3), ...lr('mouthUpperUp', .15) }, I: { jawOpen: .18, ...lr('mouthStretch', .4), ...lr('mouthUpperUp', .2) }, O: { jawOpen: .38, mouthFunnel: .55 }, U: { jawOpen: .15, mouthPucker: .7, mouthFunnel: .2 }, PP: { mouthClose: .06, ...lr('mouthPress', .6), mouthRollLower: .3, mouthRollUpper: .2 }, FF: { jawOpen: .05, mouthRollLower: .5, ...lr('mouthUpperUp', .3) }, TH: { jawOpen: .15, tongueOut: .25 }, DD: { jawOpen: .14, ...lr('mouthLowerDown', .2) }, kk: { jawOpen: .2, ...lr('mouthStretch', .1) }, CH: { jawOpen: .1, mouthFunnel: .5 }, SS: { jawOpen: .05, ...lr('mouthStretch', .35), ...lr('mouthLowerDown', .25) }, nn: { jawOpen: .14, ...lr('mouthLowerDown', .15) }, RR: { jawOpen: .14, mouthPucker: .4 } };

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const sheetsOf = (who) => files[who].sheets;
export const CAST = ['MICAH', 'MICAHC', 'NADIA', 'CRANE', 'HAMID', 'POSY', 'THEO', 'CIVILIAN1', 'CIVILIAN2', 'CIVILIAN3', 'CIVILIAN4'];
/** People whose roots, brows and lids are painted and carded for close-ups (lead=True in cast.py). */
const LEADS = new Set(['MICAH', 'MICAHC', 'NADIA', 'CRANE', 'HAMID', 'POSY', 'THEO']), DARK = new Set(['MICAH', 'MICAHC', 'NADIA']), files = {}, bodies = {};
/** Where the camera is and how much it magnifies, so far-off people can use lighter models. */
export const VIEW = { p: V(), k: 1 };

/** Fetches one person: the model and the four pictures. */
export async function loadPerson(who, get, small, face = !small) { // face: the sharp skin and the close-up hair, even when the clothes are the light ones (tablets)
  const end = (n) => (n.startsWith('skin') ? !face : small) && !who.startsWith('CIV') ? '_s' : '', pic = (n) => loadSheet(`assets/${who === 'MICAHC' && n.startsWith('skin') ? 'MICAH' : who}_${n}${end(n)}.webp`, n.endsWith('C'));
  const lite = LITE.on, [file, skinC, skinN, wearC, wearN] = await Promise.all([get(`assets/${who}${lite && who.startsWith('CIV') ? '_lite' : ''}.bin`).then((b) => ModelFile.open(b)), ...['skin_C', 'skin_N', 'wear_C', 'wear_N'].map((n) => lite && n.endsWith('N') ? null : pic(n))]);
  files[who] = { file, sheets: { skinC, skinN, wearC, wearN, suit: who === 'MICAH', groomed: LEADS.has(who), dark: DARK.has(who) }, hero: null };
  if (LEADS.has(who) && face) files[who].hero = await ModelFile.open(await get(`assets/${who === 'MICAHC' ? 'MICAH' : who}_hero.bin`)); // the close-up set, for scenes
}

const MIDDLE = new T.Vector3();
/** Normals of every face shape, so a smile catches the light like a smile. Points that share a place share a normal. */
function morphNormals(pos, index, moves, normal) {
  const n = pos.length / 3, seen = new Map(), key = new Uint32Array(n); let m = 0;
  for (let i = 0; i < n; i++) { const k = `${Math.round(pos[i * 3] * 2e4)},${Math.round(pos[i * 3 + 1] * 2e4)},${Math.round(pos[i * 3 + 2] * 2e4)}`; let v = seen.get(k); if (v === undefined) seen.set(k, v = m++); key[i] = v; }
  const face = (a, b, c, p, o) => { const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; o[0] = uy * vz - uz * vy; o[1] = uz * vx - ux * vz; o[2] = ux * vy - uy * vx; };
  const all = (p) => { const s = new Float32Array(m * 3), o = [0, 0, 0]; for (let i = 0; i < index.length; i += 3) { face(index[i] * 3, index[i + 1] * 3, index[i + 2] * 3, p, o); for (let k = 0; k < 3; k++) { const q = key[index[i + k]] * 3; s[q] += o[0]; s[q + 1] += o[1]; s[q + 2] += o[2]; } } for (let i = 0; i < m * 3; i += 3) { const l = Math.hypot(s[i], s[i + 1], s[i + 2]) || 1; s[i] /= l; s[i + 1] /= l; s[i + 2] /= l; } return s; };
  const rest = all(pos), p = new Float32Array(pos.length);
  return moves.map((d) => { for (let i = 0; i < p.length; i++) p[i] = pos[i] + d[i]; const s = all(p), out = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) out[i * 3 + j] = s[key[i] * 3 + j] - rest[key[i] * 3 + j]; return out; });
}

/** Skin under hair is not bare: roots and shade fill the gaps between the strands. Marks every point of the head by how much hair grows round it. */
function scalp(geo, sheet, under) {
  const H = geo.hair ?? geo.hairfar; if (!H) return; const R = .013, key = (x, y, z) => (Math.floor(x / R) + 512) * 1048576 + (Math.floor(y / R) + 512) * 1024 + Math.floor(z / R) + 512, cells = new Map(), p = H.attributes.position.array, V_ = H.attributes.uv.array;
  for (let i = 0; i < p.length; i += 3) { const v = V_[i / 3 * 2 + 1]; if (Math.min(Math.abs(v - .25), Math.abs(v - .75)) > .11) continue; /* roots only: a fringe that hangs over a brow is not growing there */ const k = key(p[i], p[i + 1], p[i + 2]), c = cells.get(k); if (c) c.push(i); else cells.set(k, [i]); }
  for (const name of ['face', 'facefar']) { const g = geo[name]; if (!g) continue; const a = g.attributes.position.array, info = g.attributes.info.array;
    for (let i = 0; i < a.length / 3; i++) { if (info[i * 4] !== 0) continue; const x = a[i * 3], y = a[i * 3 + 1], z = a[i * 3 + 2]; let n = 0; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++) for (const j of cells.get(key(x + dx * R, y + dy * R, z + dz * R)) ?? []) { const d = (p[j] - x) ** 2 + (p[j + 1] - y) ** 2 + (p[j + 2] - z) ** 2; if (d < R * R) n += 1 - d / (R * R); } info[i * 4 + 3] = 255 * clamp01((n - 2) / 9); } }
  // the colour of the hair itself, read off its own sheet
  const c = new OffscreenCanvas(256, 256).getContext('2d', { willReadFrequently: true }); c.drawImage(sheet.image, 0, 0, 256, 256); const q = c.getImageData(0, 0, 256, 256).data, uv = H.attributes.uv.array, sum = [0, 0, 0]; let n = 0; for (let i = 0; i < uv.length; i += 14) { const o = (Math.min(255, Math.max(0, Math.floor(uv[i + 1 - i % 2] * 256))) * 256 + Math.min(255, Math.max(0, Math.floor(uv[i - i % 2] * 256)))) * 4; if (q[o + 3] > 150) { for (let k = 0; k < 3; k++) sum[k] += (q[o + k] / 255) ** 2.2; n++; } }
  if (n) under.value.setRGB(...sum.map((v) => v / n * .75));
}
/** Two more shapes for the tongue (up to the roof of the mouth, drawn back), made from the one that puts it out. */
function tongue(names, moves, n, info) {
  const o = moves[names.indexOf('tongueOut')], j = moves[names.indexOf('jawOpen')], up = new Float32Array(n * 3), back = new Float32Array(n * 3); if (!o) return;
  for (let i = 0; i < n; i++) { const d = [0, 1, 2].map((k) => o[i * 3 + k] - .35 * j[i * 3 + k]), r = Math.hypot(...d), l = r - .0015; if (info[i * 4] !== 4 || l < 0) continue; /* the lips, gums and teeth stay where they are */ up[i * 3 + 1] = l * .30; for (let k = 0; k < 3; k++) back[i * 3 + k] = d[k] / r * l * -.22; }
  moves.push(up, back); if (!names.includes('tongueUp')) names.push('tongueUp', 'tongueBack');
}
/** Safe graphics: one light model of each part, and the full face only, because it is the one that can talk. */
const used = (name, file) => name === 'face' || name.endsWith('far') || !file.meshes[name + 'far'] && !/^(wet|lash)/.test(name);
function build(who) {
  if (bodies[who]) return bodies[who];
  const { file, sheets, hero } = files[who], { rig, bones, keys } = file.info, mats = makeFlesh(sheets), geo = {}, parts = [file, hero], suit = who === 'MICAHC' && hero ? files.MICAH.file.info.rig.joints : null; // in his everyday clothes he borrows only the hair of the close-up set, moved from one head to the other
  for (const [file, name, m] of parts.flatMap((f) => f ? Object.entries(f.meshes).map(([n, m]) => [f, n, m]) : [])) { const f0 = file; if (suit && f0 === hero && name !== 'hairhero' || LITE.on && !used(name, file)) continue;
    const g = geo[name] = new T.BufferGeometry(), n = m.n, p = file.read(m.pos, n, Uint16Array), q = file.read(m.nor, n, Int8Array), pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), info = new Uint8Array(n * 4), index = file.index(m), J = rig.joints, grow = suit && f0 === hero ? Math.hypot(...J.eyeL.map((v, k) => v - J.eyeR[k])) / Math.hypot(...suit.eyeL.map((v, k) => v - suit.eyeR[k])) : 0;
    for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { pos[i * 3 + j] = p[i * 4 + j] / 65535 * m.span + m.lo[j]; nor[i * 4 + j] = q[i * 4 + j]; } info[i * 4] = p[i * 4 + 3] & 255; info[i * 4 + 1] = p[i * 4 + 3] >> 8; info[i * 4 + 2] = q[i * 4 + 3] * 2; }
    if (grow) for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) pos[i * 3 + j] = (pos[i * 3 + j] - suit.eyes[j]) * grow + J.eyes[j];
    // The light model throws the shadow, so it stays just inside the full one.
    if (!LITE.on && (name === 'bodyfar' || name === 'facefar')) { const d = name === 'bodyfar' ? .011 : .004; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) pos[i * 3 + j] -= nor[i * 4 + j] / 127 * d; }
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 4, true)); g.setAttribute('info', new T.BufferAttribute(info, 4, true)); g.setAttribute('uv', new T.BufferAttribute(file.read(m.uv, n, Float32Array), 2));
    g.setAttribute('skinIndex', new T.BufferAttribute(Uint16Array.from(file.read(m.joints, n, Uint8Array)), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(file.read(m.weights, n, Uint8Array), 4, true));
    g.setIndex(new T.BufferAttribute(n < 65536 ? new Uint16Array(index) : index, 1)); g.boundingSphere = new T.Sphere(V(0, 1, 0), 2.4);
    if (m.morph) {
      const moves = m.morph.map((s) => { const r = file.read(s, n, Int16Array), o = new Float32Array(n * 3), k = m.morphScale / 2047; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = r[i * 4 + j] * k; return o; });
      if (name === 'face') tongue(keys.face, moves, n, info); // before the shapes go into the mesh
      if (LITE.on) { g.userData.talk = { moves, rest: pos.slice() }; g.attributes.position.setUsage(T.DynamicDrawUsage); continue; } // the face is moved here, a few shapes at a time, instead of all 52 for every point on the graphics card
      g.morphAttributes.position = moves.map((o) => new T.BufferAttribute(o, 3)); g.morphTargetsRelative = true;
      if (name === 'face') g.morphAttributes.normal = morphNormals(pos, index, moves, q).map((o) => new T.BufferAttribute(o, 3));
    }
  }
  if (!sheets.dark) scalp(geo, sheets.skinC, mats.under); // their roots are painted in Blender
  return bodies[who] = { rig, bones, geo, mats, keys };
}

/** Where the parts of a body want to be. Lengths are shares of the person's height; hands are measured from the shoulder, feet from the spot under the hip. x is forward, z is to the right. gl, gr: how closed each hand is (0 flat, 1 a fist). */
export const POSE = () => ({ hip: [0, 0, 0], turn: [0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0], hl: [.02, -.40, -.05], hr: [.02, -.40, .05], el: [-.35, 0, -.5], er: [-.35, 0, .5], fl: [0, 0, -.01], fr: [0, 0, .01], tl: 0, tr: 0, kl: [1, 0, -.12], kr: [1, 0, .12], gl: .34, gr: .34 });
export function blend(out, a, b, k) { for (const n in out) { if (typeof out[n] === 'number') out[n] = a[n] + (b[n] - a[n]) * k; else for (let i = 0; i < 3; i++) out[n][i] = a[n][i] + (b[n][i] - a[n][i]) * k; } return out; }

const q = new T.Quaternion(), q2 = new T.Quaternion(), e = new T.Euler(), m1 = new T.Matrix4(), t1 = V(), t2 = V(), t3 = V(), X = V(), Y = V(), Z = V();
/** Rotation whose y axis is `along` and whose x axis leans toward `front`. */
/** Speech is small. A jaw stops at a third of what it can do, and lips cannot be pushed far forward while it hangs open. */
function soft(n, v, jaw) { return n === 'jawOpen' ? .34 * Math.tanh(v / .34) : n === 'mouthPucker' ? Math.min(v, .62) * (1 - .9 * Math.min(jaw, .6)) : n.startsWith('mouthLowerDown') ? .42 * Math.tanh(v / .42) : v; }
function frame(along, front, out) { Y.copy(along).normalize(); Z.crossVectors(front, Y); if (Z.lengthSq() < 1e-6) Z.crossVectors(V(0, 0, 1), Y); Z.normalize(); X.crossVectors(Y, Z); return out.setFromRotationMatrix(m1.makeBasis(X, Y, Z)); }
function elbow(a, b, la, lb, hint, out) {
  t1.subVectors(b, a); let d = t1.length(); const most = (la + lb) * .999; if (d > most) { b.copy(a).addScaledVector(t1, most / d); t1.subVectors(b, a); d = most; } d = Math.max(d, Math.abs(la - lb) + .01); t1.normalize();
  const x = (la * la - lb * lb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, la * la - x * x)); t2.copy(hint).addScaledVector(t1, -hint.dot(t1)); if (t2.lengthSq() < 1e-6) t2.set(0, 0, 1); t2.normalize();
  return out.copy(a).addScaledVector(t1, x).addScaledVector(t2, h);
}

/** Moves the points of a face by the shapes that are in use. */
function talk(g, { moves, rest }, keys, w) {
  const a = g.attributes.position, p = a.array; p.set(rest);
  for (let i = 0; i < keys.length; i++) { const k = clamp01(w[keys[i]] ?? 0); if (k < .01) continue; const d = moves[i]; for (let j = 0; j < p.length; j++) p[j] += d[j] * k; }
  a.needsUpdate = true;
}
export class Person {
  constructor(who, scene, seed = 1) {
    const b = this.model = build(who), r = b.rig, j = r.joints; this.who = who; this.h = r.height; this.seed = seed; this.group = new T.Group(); this.group.name = who; scene.add(this.group);
    this.J = Object.fromEntries(Object.entries(j).map(([k, v]) => [k, V(...v)])); const J = this.J;
    this.spine = J.chest.clone().lerp(J.hip, .55);
    const heads = { hips: J.hip, spine: this.spine, chest: J.chest, neck: J.neck, head: J.skull }; this.skull = J.skull;
    for (const s of 'LR') Object.assign(heads, { ['upper' + s]: J['shoulder' + s], ['fore' + s]: J['elbow' + s], ['hand' + s]: J['wrist' + s], ['thigh' + s]: J['hip' + s], ['shin' + s]: J['knee' + s], ['foot' + s]: J['foot' + s], ['eye' + s]: J['eye' + s], ['fingA' + s]: J['fingA' + s], ['fingB' + s]: J['fingB' + s], ['thumb' + s]: J['thumb' + s] });
    for (const n of b.bones) if (n.startsWith('cape')) heads[n] = J[n];
    // A hand closes round the line of its knuckles, toward the palm.
    this.curl = {}; for (const s of 'LR') { const palm = J['palm' + s].clone().normalize(), n = V().crossVectors(palm, J['knuckle' + s]).normalize().multiplyScalar(s === 'L' ? 1 : -1); this.curl[s] = [V().crossVectors(palm, n).normalize(), V().crossVectors(J['thumb' + s].clone().sub(J['wrist' + s]).normalize(), n).normalize()]; }
    this.bones = b.bones.map((n) => { const o = new T.Bone(); o.name = n; o.position.copy(heads[n]); this.group.add(o); return o; }); this.B = Object.fromEntries(this.bones.map((o) => [o.name, o]));
    this.bind = heads; const inv = b.bones.map((n) => new T.Matrix4().makeTranslation(heads[n].clone().negate())), skel = new T.Skeleton(this.bones, inv);
    // Close up: the full models. Far away, and for every shadow: the light ones.
    this.near = []; this.far = []; this.best = []; this.faces = []; const crowd = this.crowd = !b.geo.facefar;
    for (const [name, g] of Object.entries(b.geo)) {
      const light = name.endsWith('far'), best = name.endsWith('hero'), m = new T.SkinnedMesh(g, b.mats[name.replace(/(far|hero)$/, '')]); m.name = name; m.frustumCulled = false; m.receiveShadow = name !== 'wet'; m.bind(skel, new T.Matrix4()); this.group.add(m); if (name === 'wet') m.renderOrder = 2; if (name === 'lash') m.renderOrder = 3;
      if ((light || crowd && name !== 'hair') && name !== 'wet') { m.castShadow = true; m.layers.enable(SHADOW_LAYER); }
      if (best) { m.visible = false; this.best.push(m); if (name === 'hairhero') m.layers.enable(SHADOW_LAYER); } else if (light) { if (!LITE.on || name === 'facefar') this.far.push(m); } else if ((!crowd || name === 'wet') && !(name === 'lash' && g.index.count > 30000)) this.near.push(m); if (name === 'hair' && !LITE.on && sheetsOf(who).groomed || name === 'hairhero') { const w = new T.SkinnedMesh(g, b.mats.soft); w.name = name + 'soft'; w.frustumCulled = false; w.receiveShadow = true; w.renderOrder = 1; w.visible = false; w.bind(skel, new T.Matrix4()); this.group.add(w); (this.wisps ??= []).push([m, w]); }
      if (g.morphAttributes.position || g.userData.talk) this.faces.push([m, b.keys[name]]);
    }
    this.isNear = null; if (this.faces.length) this.K = Object.fromEntries(b.keys.face.map((k, i) => [k, i])); this.face = this.faces[0]?.[0];
    // Bind directions, so a bone knows how it was turned when the clothes were sewn on.
    this.rest = {}; const F = V(1, 0, 0), set = (n, a, c, front) => { this.rest[n] = frame(t3.subVectors(c, a), front, new T.Quaternion()).invert(); };
    this.len = {}; for (const s of 'LR') {
      const sh = J['shoulder' + s], el = J['elbow' + s], wr = J['wrist' + s], hp = J['hip' + s], kn = J['knee' + s], ft = J['foot' + s];
      set('upper' + s, sh, el, F); set('fore' + s, el, wr, F); set('thigh' + s, hp, kn, F); set('shin' + s, kn, ft, F);
      this.len[s] = [sh.distanceTo(el), el.distanceTo(wr), hp.distanceTo(kn), kn.distanceTo(ft)];
    }
    if (J.capeL1) this.cape = new Cape(this);
    this.pose = POSE(); this.want = POSE(); this.vel = V(); this.look = null; this.gaze = [0, 0]; this.mood = 'calm'; this.line = null; this.expr = new Float64Array(8); this.yawNow = 0; this.headAt = V();
    this.clock = seed * 7.3; this.talk = 0; this.rate = 12;
  }
  /** What this body has learned from real people: see motion.js. */
  get motion() { return this.moves ??= new Motion(this.who, ['MICAH', 'NADIA', 'CRANE'].includes(this.who) ? this.model.rig : bodies.MICAH?.rig ?? build('MICAH').rig, this.seed); }
  get position() { return this.group.position; }
  set yaw(v) { this.group.rotation.y = v; }
  get yaw() { return this.group.rotation.y; }
  set visible(v) { this.group.visible = v; }
  get visible() { return this.group.visible; }
  /** Eye position in the world. */
  eyes(out = V()) { return out.copy(this.headAt); }

  /** Moves toward this.want and places every bone. */
  update(dt, snap = false) {
    this.clock += dt; const h = this.h, J = this.J, B = this.B; for (let i = 0; i < 3; i++) { const d = this.want.turn[i] - this.pose.turn[i]; if (Math.abs(d) > Math.PI) this.pose.turn[i] += Math.round(d / TAU) * TAU; } const p = blend(this.pose, this.pose, this.want, snap ? 1 : 1 - Math.exp(-dt * this.rate));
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
    const k = snap ? 1 : 1 - Math.exp(-dt * (this.quick ? 17 : 5.5)); this.lookNow ??= [0, 0]; this.lookNow[0] += (hy - this.lookNow[0]) * k; this.lookNow[1] += (hp - this.lookNow[1]) * k;
    const S0 = this.line?.voice?.neck, N0 = this.neckNow ??= [0, 0, 0]; for (let i = 0; i < 3; i++) N0[i] += ((S0?.[i] ?? 0) - N0[i]) * (snap ? 1 : 1 - Math.exp(-dt * 16)); // the nods and tilts that belong to the words
    const nod = N0[0] * 1.15 + (S0 ? .25 : 1) * this.talk * (Math.sin(this.clock * 3.1) * .022 + Math.sin(this.clock * 7.3 + this.seed) * .012), sway = Math.sin(this.clock * .7 + this.seed) * .012;
    const qk = qc.clone().slerp(qh, -.0), qn = qk.clone().multiply(Q([p.head[0] * .4 + N0[2] * .4, (this.lookNow[0] + N0[1]) * .4, -(this.lookNow[1] + nod) * .4])), qhd = qk.clone().multiply(Q([p.head[0] + sway + N0[2], this.lookNow[0] + N0[1], -(this.lookNow[1] + nod)])).multiply(q.setFromEuler(e.set(0, 0, p.chest[2] * .6 + p.turn[2] * .55)));
    B.neck.position.copy(neck); B.neck.quaternion.copy(qn); B.head.position.copy(at(this.skull, J.neck, qn, neck)); B.head.quaternion.copy(qhd);
    this.headAt.copy(J.eyes).sub(this.skull).applyQuaternion(qhd).add(B.head.position).applyMatrix4(this.group.matrixWorld);
    if (!this.crowd && this.model.mats.mid) { const c = MIDDLE.set(-.085, -.02, 0).applyQuaternion(qhd).applyQuaternion(this.group.quaternion).add(this.headAt); this.model.mats.mid.value.set(c.x, c.y, c.z, 1); } // the middle of the skull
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
    // Eyes turn first, the head follows. Each eye sits in the head and swings on its own centre.
    const [ax, ay] = glanceAt(this.clock, this.seed), E0 = this.line?.voice?.eyes, own = this.ownEyes = (this.ownEyes ?? 1) + ((E0 ? 0 : 1) - (this.ownEyes ?? 1)) * (snap ? 1 : 1 - Math.exp(-dt * 10)); if (E0) { this.dart ??= [0, 0]; this.dart[0] = E0[0] * Math.PI / 180 / .5; this.dart[1] = -E0[1] * Math.PI / 180 / .36; } // while he speaks, the small darts of his eyes come with the voice
    const sx = ax * own + (this.dart?.[0] ?? 0) * (1 - own), sy = ay * own + (this.dart?.[1] ?? 0) * (1 - own); this.eyeX = Math.max(-1, Math.min(1, gx + sx)); this.eyeY = Math.max(-1, Math.min(1, gy + sy));
    for (const s of 'LR') { B['eye' + s].position.copy(at(J['eye' + s], this.skull, qhd, B.head.position)); B['eye' + s].quaternion.copy(qhd).multiply(q.setFromEuler(e.set(0, this.eyeX * .50, this.eyeY * .36, 'YXZ'))); }
    for (const s of 'LR') { // fingers
      const g = s === 'L' ? p.gl : p.gr, hq = B['hand' + s].quaternion, hp = B['hand' + s].position, [fa, ta] = this.curl[s], base = J['wrist' + s], a = B['fingA' + s], b2 = B['fingB' + s], th = B['thumb' + s];
      a.position.copy(at(J['fingA' + s], base, hq, hp)); a.quaternion.copy(hq).multiply(q.setFromAxisAngle(fa, g * 1.45)); b2.position.copy(at(J['fingB' + s], J['fingA' + s], a.quaternion, a.position)); b2.quaternion.copy(a.quaternion).multiply(q.setFromAxisAngle(fa, g * 1.65));
      th.position.copy(at(J['thumb' + s], base, hq, hp)); th.quaternion.copy(hq).multiply(q.setFromAxisAngle(ta, g * .75));
    }
    if (this.spin) { const c = V(J.hip.x, .30 * h + p.hip[1] * h * .5, 0), r = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), -this.spin); for (const o of this.bones) { o.position.sub(c).applyQuaternion(r).add(c); o.quaternion.premultiply(r); } } // head over heels
    if (this.cape) this.hovers = this.motion?.name === 'fly_hover' || this.doing?.clip === 'fly_hover' || this.doing === 'fly_hover'; this.cape?.update(dt, snap);
    if (this.detail() || snap || this.filmed) this.act(dt, gx, gy, snap);
  }

  /** The full model close to the lens, the light one further off. */
  detail() {
    const close = this.group.position.distanceTo(VIEW.p) / VIEW.k < (this.crowd ? 5 : LITE.on ? this.filmed ? 3.2 : 0 : this.filmed ? 11 : 6.5); if (close !== this.isNear) { this.isNear = close; for (const m of this.near) m.visible = close; this.isBest = null; for (const m of this.far) close ? m.layers.disable(0) : m.layers.enable(0); }
    // The close-up set: every strand and every seam, only while the camera is near enough to see them.
    if (this.best.length) { const best = close && this.group.position.distanceTo(VIEW.p) / VIEW.k < (this.isBest ? 3.4 : 3); if (best !== this.isBest) { this.isBest = best; for (const m of this.best) { m.visible = best; if (m.name === 'hairhero') { m.castShadow = best; for (const f of this.far) if (f.name === 'hairfar') f.castShadow = !best; } } /* up close a lock's shadow comes from the lock you see, not from the wide card that stands in for it */ for (const m of this.near) if (this.best.some((b) => b.name === m.name + 'hero')) m.visible = close && !best; } }
    if (this.wisps) { const near = close && this.group.position.distanceTo(VIEW.p) / VIEW.k < 3.4; for (const [m, w] of this.wisps) w.visible = near && m.visible; }
    return close;
  }

  /** The face: words, mood, blinks, and eyes that never sit still. 52 ARKit shapes, so a recorded performance can drive the same names. */
  act(dt, gx, gy, snap) {
    if (!this.K) return; const w = this.shape ??= {}, set = (n, v) => { w[n] = v; }, both = (n, v, tilt = 0) => { w[n + 'Left'] = v * (1 + tilt); w[n + 'Right'] = v * (1 - tilt); };
    const goal = BROWS[this.mood] ?? BROWS.calm, r = snap ? 1 : 1 - Math.exp(-dt * 5); for (let i = 0; i < 8; i++) this.expr[i] += (goal[i] - this.expr[i]) * r; const [iu, dn, ou, sm, fr, ch, sq, sn] = this.expr;
    const L = this.line, M = L ? mouthAt(L.text, L.share) : null, loud = L ? (this.mood === 'shout' ? 1.25 : 1) : 0, lean = Math.sin(this.seed * 3.7) * .18, c = this.clock; this.talk += ((L ? 1 : 0) - this.talk) * (1 - Math.exp(-dt * 8));
    const jaw = (M ? M[0] * .62 * loud : 0) + this.gasp(), press = M ? M[4] : 0; set('jawOpen', jaw); set('mouthClose', jaw * press * .9); set('mouthPucker', M ? M[1] * .8 : 0); set('mouthFunnel', M ? M[2] * .8 : 0); both('mouthStretch', M ? M[3] * .45 : 0); both('mouthPress', press * .7); both('mouthLowerDown', M ? M[5] * .8 : 0); both('mouthUpperUp', M ? M[6] * .7 : 0, lean); set('mouthRollLower', M ? M[6] * .35 : 0); set('tongueOut', M ? clamp01(M[3] - M[4]) * .10 * M[0] : 0);
    // small things a real face does by itself: brows that work with the words, a corner of the mouth, a jaw that sets
    const beat = this.talk * Math.max(0, Math.sin(c * 2.3 + this.seed)) * .22, stir = Math.sin(c * .83 + this.seed) * Math.sin(c * .37), set1 = Math.max(0, Math.sin(c * .41 + this.seed * 2) - .86) * 3 * (1 - this.talk);
    set('browInnerUp', iu + beat); both('browDown', dn + Math.max(0, stir) * .08, lean); both('browOuterUp', ou + beat * .6, lean * 1.5); both('mouthSmile', sm + Math.max(0, stir) * .03, lean); both('mouthFrown', fr); both('mouthDimple', set1 * .25, lean * 2); both('cheekSquint', ch); both('noseSneer', sn); set('jawForward', dn * .10 + set1 * .05); set('mouthShrugUpper', fr * .15); set('mouthShrugLower', fr * .3 + set1 * .1);
    const bl = blinkAt(c, this.seed), x = this.eyeX, y = this.eyeY; both('eyeBlink', Math.max(bl, this.shut ?? 0, (.05 - Math.min(0, y) * .2) * (1 - (this.wide ?? 0)))); both('eyeSquint', sq * (1 - bl)); both('eyeWide', this.wide ?? 0);
    set('eyeLookOutLeft', Math.max(0, x)); set('eyeLookInRight', Math.max(0, x)); set('eyeLookOutRight', Math.max(0, -x)); set('eyeLookInLeft', Math.max(0, -x)); both('eyeLookUp', Math.max(0, y)); both('eyeLookDown', Math.max(0, -y));
    // A recorded voice brings its own face (NVIDIA Audio2Face-3D, made beforehand by tools/a2f; already fitted to our lips, so it is used as it comes): the mouth is all its own, brows and cheeks add to the mood; where he looks and when he blinks stay ours; the voice adds the small darts.
    const T0 = L?.voice?.out ?? (L ? spelled(L.text, L.share) : null), hush = this.quiet = (this.quiet ?? 0) + ((T0 ? 1 : 0) - (this.quiet ?? 0)) * (snap ? 1 : 1 - Math.exp(-dt * 14)); if (T0) { this.lastFace = T0; this.lastRaw = !!L.voice?.raw; } const raw = this.lastRaw;
    if (hush > .01 && this.lastFace) for (const n in this.lastFace) { const v = raw ? this.lastFace[n] : soft(n, this.lastFace[n], this.lastFace.jawOpen ?? 0); if (/^(jaw|mouth|tongue)/.test(n)) w[n] = (w[n] ?? 0) * (1 - hush) + (v * (raw ? 1 : L?.voice ? 1.12 : loud || 1) + (/Smile|Frown|Dimple/.test(n) ? (w[n] ?? 0) * .6 : 0)) * hush; else if (/^(brow|cheek|nose)/.test(n)) w[n] = (w[n] ?? 0) + v * .8 * hush; else if (n.startsWith('eyeWide') || n.startsWith('eyeSquint')) w[n] = Math.max(w[n] ?? 0, v * .8 * hush); }
    this.lips();
    for (const [m, keys] of this.faces) { const K = m.geometry.userData.talk; if (K) { if (m.visible) talk(m.geometry, K, keys, w); continue; } const f = m.morphTargetInfluences; for (let i = 0; i < keys.length; i++) f[i] = clamp01(w[keys[i]] ?? 0); }
  }
  /** How far the lips are apart decides how much light gets into the mouth. */
  lips(w = this.shape) { const u = this.model.mats.wide; if (u) u.value = clamp01(((w.jawOpen ?? 0) - (w.mouthClose ?? 0)) * 3.2 + ((w.mouthUpperUpLeft ?? 0) + (w.mouthUpperUpRight ?? 0) + (w.mouthLowerDownLeft ?? 0) + (w.mouthLowerDownRight ?? 0)) * .35 + ((w.mouthSmileLeft ?? 0) + (w.mouthSmileRight ?? 0)) * .1); }
  gasp() { return this.open ?? 0; }
  dispose() { this.group.removeFromParent(); }
}
