// Builds the mouse and the cheese from soft shapes, and poses him. Same measurements as the Blender file.
// Here he faces -Y with Z up, and z = 0 is the top of the cheese.
import * as T from 'three';
const { sin, cos, exp, abs, min, max, sqrt, hypot, PI } = Math, TAU = 2 * PI, V = (x, y, z) => new T.Vector3(x, y, z), rad = d => d * PI / 180;
const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, hex = h => new T.Color('#' + h).toArray();
const [FUR, DARK, CREAM, PINK, ROSE, GOLD, RIND, HOLE] = ['9fa6bd', '7c84a0', 'fff3e2', 'ffb3b8', 'f08c98', 'ffcb45', 'f39a28', 'ee9322'].map(hex);
const rot = (x = 0, y = 0, z = 0) => new T.Matrix4().makeRotationFromEuler(new T.Euler(rad(x), rad(y), rad(z), 'ZYX'));

// ---- bones: start, end, parent ----
const B = { root: [[0, 0, 0], [0, 0, 6]], pelvis: [[0, 1, 15], [0, .5, 21], 'root'], spine: [[0, .5, 21], [0, 0, 26], 'pelvis'], chest: [[0, 0, 26], [0, -.5, 32], 'spine'], head: [[0, -.5, 32], [0, -1.5, 54], 'chest'] };
for (const [s, x] of [['l', 1], ['r', -1]]) Object.assign(B, {
  ['ear' + s]: [[x * 9.5, 1, 51], [x * 17, 1.5, 64], 'head'], ['eye' + s]: [[x * 6.6, -12.4, 42.5], [x * 6.6, -17, 42.5], 'head'],
  ['arm' + s]: [[x * 7, 0, 28.5], [x * 14.5, 0, 24], 'chest'], ['fore' + s]: [[x * 14.5, 0, 24], [x * 21.5, 0, 19.5], 'arm' + s], ['hand' + s]: [[x * 21.5, 0, 19.5], [x * 25.5, 0, 17], 'fore' + s],
  ['thigh' + s]: [[x * 6, .5, 13], [x * 6.8, 0, 7.5], 'pelvis'], ['calf' + s]: [[x * 6.8, 0, 7.5], [x * 7, .8, 2.6], 'thigh' + s], ['foot' + s]: [[x * 7, .8, 2.6], [x * 7.4, -7, 2], 'calf' + s] });
const TAIL = [[0, 9, 11], [0, 17, 9], [0, 25, 11], [0, 31, 17], [0, 33, 25], [0, 30, 32]];
for (let i = 0; i < 5; i++) B['tail' + i] = [TAIL[i], TAIL[i + 1], i ? 'tail' + (i - 1) : 'pelvis'];
const NAMES = Object.keys(B), ID = Object.fromEntries(NAMES.map((n, i) => [n, i])), HEAD = {}, DIR = {};
for (const n of NAMES) { HEAD[n] = V(...B[n][0]); DIR[n] = V(...B[n][1]).sub(HEAD[n]); }

// ---- soft shapes ----
function ball(x, y, z, a, b, c) { const k = hypot(x / a, y / b, z / c), m = hypot(x / a / a, y / b / b, z / c / c) + 1e-9; return k * (k - 1) / m; }
const egg = (c, r) => (x, y, z) => ball(x - c[0], y - c[1], z - c[2], ...r);
function rod(a, b, r, q) {
  const d = b.map((v, i) => v - a[i]), l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
  return (x, y, z) => { x -= a[0]; y -= a[1]; z -= a[2]; const t = min(1, max(0, (x * d[0] + y * d[1] + z * d[2]) / l)); return hypot(x - t * d[0], y - t * d[1], z - t * d[2]) - r - (q - r) * t; };
}
const earTurn = x => rot(0, x * 30).multiply(rot(-6)).multiply(rot(0, 0, x * 14)).elements;
const earSpace = (e, s, x, y, z) => { x -= s * 15.5; y -= 1.2; z -= 58.5; return [x * e[0] + y * e[1] + z * e[2], x * e[4] + y * e[5] + z * e[6], x * e[8] + y * e[9] + z * e[10]]; };
const EARS = { 1: earTurn(1), '-1': earTurn(-1) };
const ear = s => (x, y, z) => { const [a, b, c] = earSpace(EARS[s], s, x, y, z), o = ball(a, b, c, 11.6, 2.7, 12.2), d = -ball(a, b + 4.6, c - .3, 9, 4.2, 9.6), h = max(1.4 - abs(d - o), 0) / 1.4; return max(o, d) + h * h * .35; };
const P = [[egg([0, .5, 16.5], [11.6, 10.6, 11]), 1, 'pelvis', FUR], [egg([0, 0, 23], [9.6, 8.8, 8]), 5, 'spine', FUR], [egg([0, 0, 28], [8, 7.2, 6]), 4, 'chest', FUR], [egg([0, -1.5, 42.5], [16.4, 14, 13.4]), 3, 'head', FUR],
  [egg([7.6, -7, 37.2], [8, 7, 6.4]), 5, 'head', FUR], [egg([-7.6, -7, 37.2], [8, 7, 6.4]), 5, 'head', FUR], [egg([0, -13.6, 37.4], [6, 6.8, 4.8]), 5, 'head', CREAM]];
for (const [s, x] of [['l', 1], ['r', -1]]) {
  P.push([ear(x), 2.5, 'ear' + s, FUR], [rod(B['arm' + s][0], B['fore' + s][0], 3.1, 2.6), 2.5, 'arm' + s, FUR], [rod(B['fore' + s][0], B['hand' + s][0], 2.6, 2.3), 1, 'fore' + s, FUR], [egg([x * 23.3, -.2, 18.4], [3.1, 2.9, 2.7]), 1, 'hand' + s, PINK]);
  for (const [y, z] of [[-2.1, .5], [0, -.4], [1.9, .3]]) P.push([rod([x * 24, y * .8, 18 + z], [x * 26.6, y * 1.25, 16.4 + z], 1.25, 1.1), .8, 'hand' + s, PINK]);
  P.push([rod(B['thigh' + s][0], B['calf' + s][0], 4.6, 3.7), 3, 'thigh' + s, FUR], [rod(B['calf' + s][0], B['foot' + s][0], 3.5, 2.7), 1.2, 'calf' + s, FUR], [egg([x * 7.4, -2.6, 2.3], [4.1, 6.6, 2.5]), 1.2, 'foot' + s, PINK]);
  for (const d of [-2.4, 0, 2.4]) P.push([egg([x * 7.6 + d, -8.2 + abs(d) * .35, 1.9], [1.5, 2.1, 1.6]), .9, 'foot' + s, PINK]);
}
const curve = new T.CatmullRomCurve3(TAIL.map(p => V(...p)));
for (let i = 0; i < 15; i++) P.push([rod(curve.getPoint(i / 15).toArray(), curve.getPoint((i + 1) / 15).toArray(), 2.3 - .1 * i, 2.2 - .1 * i), i ? .5 : 2, 'tail' + (i / 3 | 0), PINK]);
const body = (x, y, z) => { let d = 99; for (const p of P) { const q = p[0](x, y, z), h = max(p[1] - abs(d - q), 0) / p[1]; d = min(d, q) - h * h * p[1] * .25; } return d; };

// Turns a soft shape into triangles: one point per grid cell that the surface crosses, then slid exactly onto it.
function skin(f, lo, hi, s) {
  const [nx, ny, nz] = lo.map((l, i) => Math.ceil((hi[i] - l) / s) + 1), at = (i, j, k) => (i * ny + j) * nz + k, F = new Float32Array(nx * ny * nz), cell = new Int32Array(nx * ny * nz).fill(-1), pos = [], tri = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) F[at(i, j, k)] = f(lo[0] + i * s, lo[1] + j * s, lo[2] + k * s);
  for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) {
    let n = 0, x = 0, y = 0, z = 0; const c = m => F[at(i + (m & 1), j + (m >> 1 & 1), k + (m >> 2))];
    for (let m = 0; m < 8; m++) for (const b of [1, 2, 4]) if (!(m & b)) { const p = c(m), q = c(m | b); if (p < 0 !== q < 0) { const t = p / (p - q); n++; x += (m & 1) + (b === 1 ? t : 0); y += (m >> 1 & 1) + (b === 2 ? t : 0); z += (m >> 2) + (b === 4 ? t : 0); } }
    if (n) { cell[at(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / n) * s, lo[1] + (j + y / n) * s, lo[2] + (k + z / n) * s); }
  }
  const quad = (a, b, c, d, flip) => flip ? tri.push(a, c, b, a, d, c) : tri.push(a, b, c, a, c, d);
  for (let i = 1; i < nx - 1; i++) for (let j = 1; j < ny - 1; j++) for (let k = 1; k < nz - 1; k++) {
    const a = F[at(i, j, k)] < 0, g = (x, y, z) => cell[at(i - x, j - y, k - z)];
    if (a !== F[at(i + 1, j, k)] < 0) quad(g(0, 1, 1), g(0, 0, 1), g(0, 0, 0), g(0, 1, 0), !a);
    if (a !== F[at(i, j + 1, k)] < 0) quad(g(1, 0, 1), g(1, 0, 0), g(0, 0, 0), g(0, 0, 1), !a);
    if (a !== F[at(i, j, k + 1)] < 0) quad(g(1, 1, 0), g(0, 1, 0), g(0, 0, 0), g(1, 0, 0), !a);
  }
  const nor = new Array(pos.length), e = .4;
  for (let r = 0; r < 3; r++) for (let i = 0; i < pos.length; i += 3) {
    const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]], a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hypot(a, b, c) + 1e-9, d = r < 2 ? f(x, y, z) : 0;
    nor[i] = a / l; nor[i + 1] = b / l; nor[i + 2] = c / l; pos[i] -= nor[i] * d; pos[i + 1] -= nor[i + 1] * d; pos[i + 2] -= nor[i + 2] * d;
  }
  return { pos, nor, tri };
}
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function furColour(x, y, z) {
  const d = P.map(p => p[0](x, y, z)), m = min(...d); let c = [0, 0, 0], sum = 0; d.forEach((v, i) => { const w = exp((m - v) / .55); sum += w; c = c.map((q, k) => q + w * P[i][3][k]); }); c = c.map(v => v / sum);
  if (abs(x) < 11 && z < 31 && z > 7) c = blend(c, CREAM, (1 - smooth(.86, 1.02, hypot(x / 8.2, (z - 17.5) / 10.5))) * smooth(2, 4.5, -y));
  if (z > 28 && z < 46) c = blend(c, CREAM, (1 - smooth(.86, 1.04, hypot(x / 12.5, (z - 34.2) / 6.6))) * smooth(4, 7, -y));
  for (const s of [1, -1]) {
    if (y < -5 && z > 30) { c = blend(c, PINK, .75 * (1 - smooth(.3, 1.05, hypot((x - s * 11.6) / 3.4, (z - 37.4) / 2.4)))); c = blend(c, CREAM, .8 * (1 - smooth(.6, 1.05, hypot((x - s * 6.4) / 1.9, (z - 49.4) / 1.2)))); }
    if (s * x > 5 && z > 46) { const [a, b, q] = earSpace(EARS[s], s, x, y, z); if (b < .4) c = blend(c, PINK, 1 - smooth(.86, 1, hypot(a / 8.9, (q - .3) / 9.5))); }
  }
  return blend(c, DARK, .7 * (1 - smooth(1.5, 4.2, abs(x))) * smooth(50, 55, z));
}
function mesh(d, material, skeleton) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(d.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(d.nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(d.col, 3)); g.setIndex(d.tri);
  if (!skeleton) return new T.Mesh(g, material);
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(d.si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(d.sw, 4));
  const m = new T.SkinnedMesh(g, material); m.bindMode = 'detached'; m.bind(skeleton, new T.Matrix4()); m.frustumCulled = false; return m;
}
export function makeMouse() {
  const fur = skin(body, [-31, -24, -2], [31, 37, 73], 1.15), shiny = { pos: [], nor: [], tri: [] }; for (const d of [fur, shiny]) { d.col = []; d.si = []; d.sw = []; }
  for (let i = 0; i < fur.pos.length; i += 3) {
    const [x, y, z] = fur.pos.slice(i, i + 3), d = P.map(p => p[0](x, y, z)), m = min(...d), w = new Map(); d.forEach((v, k) => { const b = ID[P[k][2]]; w.set(b, (w.get(b) || 0) + exp((m - v) / 1.5)); });
    const best = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = best.reduce((a, b) => a + b[1], 0); while (best.length < 4) best.push([0, 0]);
    fur.si.push(...best.map(b => b[0])); fur.sw.push(...best.map(b => b[1] / sum)); fur.col.push(...furColour(x, y, z));
  }
  const add = (d, g, bone, colour, p = [0, 0, 0], s = [1, 1, 1], r = rot()) => { // a hard part that follows one bone
    g.applyMatrix4(new T.Matrix4().setPosition(...p).multiply(r).multiply(new T.Matrix4().makeScale(...s))); const at = d.pos.length / 3, n = g.attributes.position.count;
    d.pos.push(...g.attributes.position.array); d.nor.push(...g.attributes.normal.array); d.tri.push(...[...g.index.array].map(i => i + at)); for (let i = 0; i < n; i++) { d.col.push(...hex(colour)); d.si.push(ID[bone], 0, 0, 0); d.sw.push(1, 0, 0, 0); }
  };
  const orb = () => new T.SphereGeometry(1, 24, 16), tube = (pts, r) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), 12, r, 6);
  for (const [s, x] of [['l', 1], ['r', -1]]) {
    const r = rot(0, 0, x * 20).multiply(rot(-6)), e = 'eye' + s; add(shiny, orb(), e, '17121c', [x * 6.7, -13.3, 42.6], [3.5, 2.3, 4.4], r);
    add(shiny, orb(), e, 'ffffff', [x * 6.7 - 1, -15.45, 44.3], [1.25, .6, 1.45], r); add(shiny, orb(), e, 'ffffff', [x * 6.7 + 1.3, -15.2, 41], [.6, .35, .7], r);
    add(fur, new T.BoxGeometry(1.7, .7, 2.7), 'head', 'fffbef', [x * .95, -18.2, 33.4]);
    for (const [z, l] of [[2.2, 14], [.2, 15], [-1.8, 13]]) add(fur, tube([0, .35, .7, 1].map(u => [x * (4.6 + l * u), -16.6 + 2.5 * u * u + u, 37.4 + z * .55 + 2 * z * u - 2.4 * u * u]), .13), 'head', 'f4f1f6');
  }
  add(shiny, orb(), 'head', 'f08c98', [0, -20.3, 39.2], [2.3, 1.7, 1.7]); add(fur, tube([[-4.2, -17, 34.9], [-2.6, -18.6, 34.2], [0, -19.7, 35.5], [2.6, -18.6, 34.2], [4.2, -17, 34.9]], .3), 'head', '6b4754');
  add(fur, new T.TorusGeometry(9, 2, 12, 40), 'chest', 'f2503b', [0, -.3, 30.3], [1.02, .95, 1.1]); add(fur, orb(), 'chest', 'f2503b', [-7, -7.6, 29.2], [2.5, 2.2, 2.3]);
  add(fur, orb(), 'chest', 'f2503b', [-8.6, -8.3, 24.8], [2.3, 1, 4.6], rot(0, 14)); add(fur, orb(), 'chest', 'c93428', [-5.8, -9.4, 24.6], [2, .9, 4], rot(0, -10));
  const bones = NAMES.map(() => new T.Bone()), skeleton = new T.Skeleton(bones, NAMES.map(() => new T.Matrix4())), look = r => new T.MeshStandardMaterial({ vertexColors: true, roughness: r });
  const group = new T.Group(); group.add(mesh(fur, look(.85), skeleton), mesh(shiny, look(.12), skeleton)); group.rotation.x = -PI / 2;
  return { group, pose(weights, phases) { // mix the six poses by weight
    const sum = NAMES.map(() => new Float64Array(16)); weights.forEach((w, i) => { if (w < .002) return; const D = CLIPS[i](phases[i]).D; NAMES.forEach((n, b) => { for (let k = 0; k < 16; k++) sum[b][k] += w * D[n].elements[k]; }); });
    bones.forEach((b, i) => b.matrixWorld.fromArray(sum[i]));
  } };
}

// ---- poses: every bone's movement away from standing still ----
const FRONT = V(0, -1, 0), UP = V(0, 0, 1), frame = (d, r) => { d = d.clone().normalize(); const s = d.clone().cross(r).normalize(); return new T.Matrix4().makeBasis(s, d, s.clone().cross(d)); };
const surf = y => sqrt(max(3025 - y * y, 0)) - 55;
class Pose {
  constructor() { this.D = {}; }
  fk(n, r = rot(), move = [0, 0, 0], scale) { const h = HEAD[n], p = B[n][2], m = p ? this.D[p].clone() : new T.Matrix4(); m.multiply(new T.Matrix4().setPosition(h.x + move[0], h.y + move[1], h.z + move[2])).multiply(r); if (scale) m.multiply(new T.Matrix4().makeScale(...scale)); this.D[n] = m.multiply(new T.Matrix4().setPosition(-h.x, -h.y, -h.z)); }
  aim(n, at, d, ref) { const h = HEAD[n]; this.D[n] = new T.Matrix4().setPosition(at).multiply(frame(d, ref)).multiply(frame(DIR[n], n.startsWith('foot') ? UP : FRONT).transpose()).multiply(new T.Matrix4().setPosition(-h.x, -h.y, -h.z)); }
  limb(a, b, c, goal, pole, ref, endDir, endRef) { // two-part limb that reaches for a point, stretching like a cartoon if it must
    const s = HEAD[a].clone().applyMatrix4(this.D[B[a][2]]), l = HEAD[b].distanceTo(HEAD[a]), m = HEAD[c].distanceTo(HEAD[b]), v = goal.clone().sub(s), d = max(v.length(), .01), k = max(1, d / (l + m) * 1.001), p = l * k, q = m * k;
    const co = min(1, max(-1, (p * p + d * d - q * q) / (2 * p * d))), n = v.normalize(), side = pole.clone().addScaledVector(n, -pole.dot(n)).normalize(), e = s.clone().addScaledVector(n, p * co).addScaledVector(side, p * sqrt(1 - co * co));
    this.aim(a, s, e.clone().sub(s), ref); this.aim(b, e, goal.clone().sub(e), ref); this.aim(c, goal, endDir, endRef);
  }
  face(open, wide, back, l = 0, r = 0) { for (const s of 'lr') this.fk('eye' + s, rot(), [0, 0, 0], [wide, 1, max(open, .07) * wide]); this.fk('earl', rot(l - back)); this.fk('earr', rot(r - back)); }
  tail(lift, sway, ph, curl) { for (let i = 0; i < 5; i++) this.fk('tail' + i, rot(i ? curl + 3 * sin(ph - i * .8) : lift, 0, sway * sin(ph - i * .75))); }
  stand({ x = 0, z = 0, pitch = 0, roll = 0, yaw = 0, spine = 0, twist = 0, head }) { this.fk('root'); this.fk('pelvis', rot(pitch, roll, yaw), [x, 0, z]); this.fk('spine', rot(spine, 0, -yaw * .6)); this.fk('chest', rot(0, 0, twist)); this.fk('head', rot(...head)); }
  arms(f, bend, walking) { const c = this.D.chest, turn = v => v.transformDirection(c); for (const [s, x] of [['l', 1], ['r', -1]]) this.limb('arm' + s, 'fore' + s, 'hand' + s, V(...f(x)).applyMatrix4(c), turn(V(x * bend[0], bend[1], bend[2])), turn(V(0, -1, 0)), turn(walking ? V(x * .25, -.9, -.1) : V(x * .8, 0, -.6)), turn(walking ? V(0, 0, 1) : V(0, -1, 0))); }
  foot(s, x, y, z, pitch, w) {
    const n = V(0, y / 55, 1).normalize(), f = V(0, -n.z, n.y), a = rad(pitch), d = f.clone().multiplyScalar(cos(a)).addScaledVector(n, sin(a)), u = n.clone().multiplyScalar(cos(a)).addScaledVector(f, -sin(a));
    this.limb('thigh' + s, 'calf' + s, 'foot' + s, V(x * w, y, surf(y) + z).addScaledVector(n, 2.6), V(x * .25, -1, 0), FRONT, d.add(V(x * .06, 0, 0)).addScaledVector(u, -.08), u);
  }
}
const blink = (t, at) => { const d = t - at + .5; return min(1, abs(d - Math.floor(d) - .5) / .035); };
function idle(t) {
  const a = TAU * t, p = new Pose(), s = sin(a), w = sin(2 * a); p.stand({ z: -1 + .45 * w, roll: 2.6 * s, x: .8 * s, spine: 1.5 * w, head: [-3 - 2 * w, -3.5 * s, 5 * sin(a + .6)] });
  p.face(min(blink(t, .32), blink(t, .42), blink(t, .86)), 1, 2 * w, t > .55 && t < .75 ? 9 * max(0, sin(5 * a)) : 0); p.arms(x => [x * (20.2 - .6 * w), -1, 21.5 + 2.4 * x * s + .8 * w], [0, .3, -1]);
  p.foot('l', 1, -.6, 0, 0, 6.4); p.foot('r', -1, .6, 0, 0, 6.4); p.tail(6, 12, a, 2); return p;
}
const gait = (A, H, lean, bob, swing, z0, nod, duty, back, tl) => t => {
  const a = TAU * t, p = new Pose(), s = sin(a); p.stand({ z: z0 + bob * cos(2 * a), pitch: lean, roll: 3.2 * s, yaw: 7 * s, spine: lean * .35, head: [nod - 2.5 * cos(2 * a + .6), -2.2 * s, 0], twist: -9 * s, x: .9 * s });
  p.face(1, 1, back + 6 * sin(2 * a + 1)); p.arms(x => [x * (13.6 + 1.2 * abs(s)), -5.5 - swing * s * x, 22 + .35 * swing * s * x], [.35, .9, -.3], true);
  for (const [q, x, o] of [['l', 1, 0], ['r', -1, .5]]) {
    const u = (t + o) % 1; let k = u / duty, y = -A + 2 * A * k, z = 0, h = -10 * max(0, k - .7) / .3;
    if (u >= duty) { k = (u - duty) / (1 - duty); y = A - 2 * A * k * k * (3 - 2 * k); z = H * sin(PI * k); h = (k < .77 ? -34 * sin(PI * min(1, k * 1.3)) : 0) + (k > .5 ? 18 * sin(PI * k) : 0); }
    p.foot(q, x, y - 1, z, h, 5.6);
  }
  p.tail(tl[0], tl[1], a, tl[2]); return p;
};
function cling(squash, tight, lift, nod, wig, shake, tl, ph, eye, back, wide = 1) { // on his belly, arms and legs round the cheese
  const p = new Pose(); p.fk('root'); p.fk('pelvis', rot(91 - lift * 2, 0, wig), [shake, 6.5 + squash * .3, -5.4 - squash + lift]); p.fk('spine', rot(-2 + lift)); p.fk('chest', rot(-6 - squash * .6 + lift * 1.4, 0, -wig * .7)); p.fk('head', rot(-nod, shake * 2, -wig * .4), [0, 0, -1.5]);
  p.face(eye, wide, back, shake * 3, -shake * 3);
  for (const [s, x] of [['l', 1], ['r', -1]]) {
    const h = -13 - tight * 1.5, f = 17 + tight; p.limb('arm' + s, 'fore' + s, 'hand' + s, V(x * (19.6 - tight * .5), h, surf(h) - 4.6 - tight * 2.2 + lift * .25), V(x, -.25, .9), V(x * .75, 0, .65), V(-x * .12, -.35, -1), V(x, 0, 0));
    p.limb('thigh' + s, 'calf' + s, 'foot' + s, V(x * (19.4 - tight * .4), f, surf(f) - 1.6 - tight * 1.6 + lift * .25), V(x, .1, .8), V(x * .75, 0, .65), V(0, .75, -.7), V(x, 0, 0));
  }
  p.tail(tl, 11, ph, -4); return p;
}
const CLIPS = [idle, gait(6.2, 4.2, 5, .7, 5.5, -1.3, -6, .58, 3, [4, 13, 2]), gait(9.5, 7.5, 17, 1.5, 9.5, -1, -17, .42, 16, [16, 9, -3]),
  t => { const a = TAU * t; return cling(.7 + .35 * sin(a), .15, 0, 70, 3 * sin(a), 0, -28, a, blink(t, .6), 8 + 3 * sin(a)); },
  t => { const a = TAU * t; return cling(3 + .25 * sin(2 * a), 1, 0, 60, 0, .42 * sin(3 * a), -8 + 3 * sin(2 * a), 2 * a, .5, 46 + 2 * sin(3 * a)); },
  t => { const a = TAU * t; return cling(-.3, .3, 1.7 + .5 * sin(a), 74, 2 * sin(a), 0, -44 + 5 * sin(a), a, 1, -16 + 7 * sin(2 * a), 1.1); }];

// ---- the cheese ----
export function makeCheese() {
  let seed = 11; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; }, holes = [], want = (c, r) => { if (holes.every(h => hypot(c[0] - h[0], c[1] - h[1], c[2] - h[2]) > r + h[3] + 2.5)) holes.push([...c, r]); };
  for (let i = 0; i < 400 && holes.length < 27; i++) { const a = rnd(0, TAU), r = rnd(3.2, 8.5), q = rnd(9, 42), s = rnd(0, 1) < .5 ? -1 : 1; want([s * (17 + r * .25), q * cos(a), q * sin(a)], r); }
  for (let i = 0; i < 400 && holes.length < 45; i++) { const a = rnd(0, TAU), r = rnd(3, 6.2), q = 55 + r * .35; want([rnd(-9, 9), q * cos(a), q * sin(a)], r); }
  const solid = (x, y, z) => { const a = abs(x) - 12.5, b = hypot(y, z) - 50.5; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - 4.5; };
  const f = (x, y, z) => { let d = solid(x, y, z); for (const h of holes) { const s = h[3] - hypot(x - h[0], y - h[1], z - h[2]), k = max(1.6 - abs(d - s), 0) / 1.6; d = max(d, s) + k * k * .4; } return d; };
  const d = skin(f, [-21, -59, -59], [21, 59, 59], 1.9); d.col = [];
  for (let i = 0; i < d.pos.length; i += 3) { const [x, y, z] = d.pos.slice(i, i + 3); d.col.push(...blend(blend(GOLD, RIND, smooth(50.5, 52.4, hypot(y, z))), HOLE, .75 * smooth(.7, 3, -solid(x, y, z)))); }
  const m = mesh(d, new T.MeshStandardMaterial({ vertexColors: true, roughness: .5 })); m.rotation.x = -PI / 2; return m;
}
