// The lively parts of an island: toy animals, wonder effects, floating icons and
// the footprint trail. A handful of shared meshes, so islands stay cheap to draw.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit } from './models.js';

// ---------------- toy animals (they face +z) ----------------
const EYE = 0x2c2a3a;
function quad(k, o) {
  const { body, belly = body, leg = 0.45, len = 1, r = 0.34, neck = 0, head = 0.28, snout = belly, ears = 'point', earC = body, tail = 'thin', tailC = body } = o;
  const y = leg + r * 0.8, hz = len * 0.5 + neck * 0.25, hy = y + r * 0.55 + neck;
  k.add(new THREE.CapsuleGeometry(r, len * 0.6, 3, 8), body, 0, y, 0, { rx: Math.PI / 2 });
  for (const x of [-r * 0.6, r * 0.6]) for (const z of [-len * 0.32, len * 0.32]) k.cyl(0.08, 0.09, leg + 0.1, o.legC ?? body, x, 0, z, 6);
  if (neck) k.add(new THREE.CapsuleGeometry(r * 0.42, neck, 3, 7), body, 0, y + neck * 0.5 + 0.1, len * 0.42, { rx: 0.2 });
  k.sph(head, o.face ?? body, 0, hy, hz, null, 10, 8);
  k.sph(head * 0.55, snout, 0, hy - head * 0.2, hz + head * 0.75, { sz: o.snoutLen ?? 1 }).sph(head * 0.16, EYE, 0, hy - head * 0.05, hz + head * (0.75 + 0.5 * (o.snoutLen ?? 1)));
  for (const s of [-1, 1]) {
    if (o.patch !== undefined) k.sph(head * 0.34, o.patch, s * head * 0.45, hy + head * 0.18, hz + head * 0.66, { sz: 0.6 });
    k.sph(head * 0.15, EYE, s * head * 0.45, hy + head * 0.2, hz + head * (o.patch !== undefined ? 0.95 : 0.85)); if (o.patch !== undefined) k.sph(head * 0.06, 0xffffff, s * head * 0.42, hy + head * 0.27, hz + head * 1.05);
    const ex = s * head * 0.62, ey = hy + head * 0.8;
    if (ears === 'point') k.cone(head * 0.34, head * 0.8, earC, ex, ey - 0.06, hz, 4);
    else if (ears === 'round') k.sph(head * 0.36, earC, ex, ey, hz, { sz: 0.5 });
    else if (ears === 'floppy') k.sph(head * 0.4, earC, s * head * 1.0, hy - 0.02, hz, { sx: 0.45, sy: 1.3 });
    else if (ears === 'big') k.sph(head * 0.95, earC, s * head * 1.35, hy + 0.05, hz - 0.12, { sz: 0.22 });
    else if (ears === 'tall') k.add(new THREE.CapsuleGeometry(head * 0.17, head * 0.7, 3, 6), earC, ex * 0.8, ey + head * 0.35, hz, { rz: -s * 0.15 });
    if (o.horn) k.add(new THREE.TorusGeometry(head * 0.6, head * 0.17, 5, 8, Math.PI * 1.3), o.horn, s * head * 0.85, hy + head * 0.35, hz - 0.08, { ry: Math.PI / 2 });
  }
  const tz = -len * 0.5 - r * 0.45;
  if (tail === 'bushy') k.sph(0.24, tailC, 0, y + 0.22, tz - 0.12, { sy: 1.5, rx: 0.5 }).sph(0.12, o.tip ?? tailC, 0, y + 0.52, tz - 0.22);
  else if (tail === 'puff') k.sph(0.13, tailC, 0, y + 0.12, tz + 0.06);
  else if (tail === 'flat') k.sph(0.24, tailC, 0, y - 0.15, tz - 0.2, { sy: 0.25, sz: 1.4 });
  else if (tail === 'thin') k.add(new THREE.CapsuleGeometry(0.05, 0.45, 2, 5), tailC, 0, y + 0.2, tz, { rx: 0.7 });
  return { y, hy, hz, head, r, len };
}
function bird(k, o) {
  const { body, belly = body, wing = body, beak = 0xf2a03d, s = 1, neck = 0, beakLen = 0.2 } = o, y = 0.5 * s, hy = y + 0.42 * s + neck, hz = 0.12 * s + neck * 0.3;
  k.sph(0.34 * s, body, 0, y, 0, { sy: o.tall ?? 1.05 }, 10, 8).sph(0.28 * s, belly, 0, y - 0.02, 0.11 * s, { sy: (o.tall ?? 1.05) }, 8, 7);
  if (neck) k.add(new THREE.CapsuleGeometry(0.1 * s, neck, 3, 7), body, 0, y + 0.2 + neck * 0.5, 0.2, { rx: 0.15 });
  k.sph(0.23 * s, o.face ?? body, 0, hy, hz, null, 10, 8);
  k.cone(0.09 * s, beakLen, beak, 0, hy - 0.03 - beakLen / 2, hz + 0.2 * s + beakLen * 0.4, 6, { rx: Math.PI / 2, s: o.beakFat ?? 1 });
  for (const x of [-1, 1]) {
    if (o.ring) k.sph(0.09 * s, o.ring, x * 0.11 * s, hy + 0.04, hz + 0.155 * s, { sz: 0.5 });
    k.sph(0.04 * s, EYE, x * 0.11 * s, hy + 0.04, hz + 0.2 * s);
    k.sph(0.22 * s, wing, x * 0.31 * s, y, -0.03, { sx: 0.35, sy: 1.2 });
    k.box(0.09 * s, 0.05, 0.18 * s, beak, x * 0.12 * s, 0, 0.06).cyl(0.025, 0.025, 0.2 * s, beak, x * 0.12 * s, 0.03, 0, 4);
  }
  k.box(0.2 * s, 0.05, 0.3 * s, wing, 0, y - 0.1, -0.4 * s);
  if (o.crest) for (let i = -1; i <= 1; i++) k.cone(0.045, 0.3, o.crest, i * 0.06, hy + 0.16 * s, hz - 0.06 + Math.abs(i) * 0.03, 4, { rx: -0.35, rz: -i * 0.3 });
}
const ANIMALS = {
  poodle(k) { quad(k, { body: 0xf4f1ea, ears: 'floppy', earC: 0xe2d6c4, tail: 'puff', len: 0.8, r: 0.3 }); k.sph(0.2, 0xf4f1ea, 0, 1.17, 0.38); },
  corgi(k) { quad(k, { body: 0xe39a4c, belly: 0xffffff, leg: 0.2, legC: 0xffffff, ears: 'point', tail: 'puff', len: 1, r: 0.32 }); },
  fox(k) { quad(k, { body: 0xe8742e, belly: 0xffffff, legC: 0x4a3a34, leg: 0.38, r: 0.27, ears: 'point', tail: 'bushy', tip: 0xffffff }); },
  cat(k) { quad(k, { body: 0xf0a24e, belly: 0xffe6c4, leg: 0.34, r: 0.25, len: 0.85, head: 0.26, ears: 'point', snoutLen: 0.6 }); },
  bear(k) { quad(k, { body: 0x9a6b45, belly: 0xd9b48c, leg: 0.32, r: 0.42, len: 1, head: 0.34, ears: 'round', tail: 'puff' }); },
  panda(k) { quad(k, { body: 0xffffff, legC: 0x2c2a3a, leg: 0.3, r: 0.42, len: 0.95, head: 0.36, ears: 'round', earC: 0x2c2a3a, patch: 0x2c2a3a, tail: 'puff', snoutLen: 0.6 }); },
  sheep(k) { quad(k, { body: 0xf6f1e6, face: 0x4a4038, belly: 0x4a4038, legC: 0x4a4038, leg: 0.36, r: 0.42, len: 0.9, head: 0.24, ears: 'floppy', earC: 0x4a4038, tail: 'puff' }); for (let i = 0; i < 8; i++) k.sph(0.2, 0xf6f1e6, Math.sin(i * 2.4) * 0.3, 0.85 + (i % 3) * 0.08, Math.cos(i * 1.7) * 0.42, null, 6, 5); },
  goat(k) { quad(k, { body: 0xe9e0d0, legC: 0x8a7a68, r: 0.3, neck: 0.15, ears: 'floppy', tail: 'puff' }); for (const x of [-0.12, 0.12]) k.cone(0.05, 0.35, 0x8a7a68, x, 1.28, 0.45, 5, { rx: -0.4 }); },
  bighorn(k) { quad(k, { body: 0xa9835c, belly: 0xf0e4d0, r: 0.34, neck: 0.12, ears: 'none', horn: 0xd9c39a, tail: 'puff', tailC: 0xffffff }); },
  monkey(k) { quad(k, { body: 0x9a7452, face: 0xf0c7a0, belly: 0xf0c7a0, leg: 0.34, r: 0.26, len: 0.75, head: 0.3, ears: 'round', earC: 0xf0c7a0, snoutLen: 0.7 }); k.sph(0.29, 0x9a7452, 0, 0.88, 0.3, { sz: 0.8 }); },
  elephant(k) { quad(k, { body: 0x9aa7b8, leg: 0.5, r: 0.55, len: 1.2, head: 0.42, ears: 'big', earC: 0xb7c2d0, snoutLen: 0.6 }); for (const [y, z, r] of [[0.95, 1.12, 0.14], [0.72, 1.2, 0.12], [0.5, 1.22, 0.1], [0.34, 1.3, 0.09]]) k.sph(r, 0x9aa7b8, 0, y, z); },
  camel(k) { quad(k, { body: 0xd9a860, leg: 0.8, r: 0.34, len: 1.2, neck: 0.55, head: 0.24, ears: 'round', tail: 'thin', snoutLen: 1.3 }); k.sph(0.34, 0xc99550, 0, 1.4, -0.05, { sy: 1.1 }).box(0.75, 0.1, 0.5, 0xd1495b, 0, 1.22, -0.05); },
  giraffe(k) { quad(k, { body: 0xf2c25e, leg: 1.0, r: 0.32, len: 1, neck: 1.3, head: 0.24, ears: 'round', snoutLen: 1.3 }); for (let i = 0; i < 14; i++) k.sph(0.09, 0xb5702c, (i % 2 ? 1 : -1) * (i < 8 ? 0.29 : 0.13), 1.15 + (i < 8 ? (i % 3) * 0.13 : (i - 8) * 0.22 + 0.35), i < 8 ? -0.4 + i * 0.11 : 0.45, { sx: 0.5 }, 5, 4); for (const x of [-0.08, 0.08]) k.cyl(0.03, 0.03, 0.22, 0xb5702c, x, 2.95, 0.8, 5); },
  llama(k) { quad(k, { body: 0xf3e6d2, leg: 0.6, r: 0.38, len: 0.95, neck: 0.6, head: 0.24, ears: 'tall', tail: 'puff' }); k.box(0.82, 0.08, 0.5, 0xd1495b, 0, 1.24, -0.05).box(0.83, 0.05, 0.16, 0x47c9af, 0, 1.27, -0.05); },
  horse(k) { quad(k, { body: 0x8a5a3b, leg: 0.8, r: 0.36, len: 1.25, neck: 0.5, head: 0.24, ears: 'point', tail: 'bushy', tailC: 0x3a2a22, snoutLen: 1.7 }); for (let i = 0; i < 5; i++) k.sph(0.12, 0x3a2a22, 0, 1.25 + i * 0.16, 0.32 + i * 0.04); },
  squirrel(k) { quad(k, { body: 0xb06f42, belly: 0xf3dcc0, leg: 0.22, r: 0.22, len: 0.6, head: 0.23, ears: 'round', tail: 'bushy', tailC: 0xc98656 }); },
  otter(k) { quad(k, { body: 0x7a5a42, belly: 0xe2cdb0, leg: 0.18, r: 0.25, len: 1.1, head: 0.25, ears: 'round', tail: 'thin' }); },
  beaver(k) { quad(k, { body: 0x8a5c3c, belly: 0xd9b48c, leg: 0.18, r: 0.36, len: 0.8, head: 0.28, ears: 'round', tail: 'flat', tailC: 0x4a3a34 }); k.box(0.1, 0.12, 0.04, 0xffffff, 0, 0.45, 0.9); },
  raccoon(k) { quad(k, { body: 0x9a9aa4, face: 0xc9c9d0, belly: 0xffffff, legC: 0x4a4a54, leg: 0.26, r: 0.29, len: 0.8, head: 0.28, ears: 'point', earC: 0x4a4a54, patch: 0x3a3a44, tail: 'none' }); for (let i = 0; i < 4; i++) k.sph(0.16, i % 2 ? 0x3a3a44 : 0xb4b4be, 0, 0.55 + i * 0.1, -0.6 - i * 0.12); },
  kangaroo(k) { k.sph(0.36, 0xc8814a, 0, 0.75, 0, { sy: 1.4 }).sph(0.27, 0xf0d3ae, 0, 0.7, 0.15, { sy: 1.3 }).sph(0.24, 0xc8814a, 0, 1.45, 0.14).sph(0.13, 0xf0d3ae, 0, 1.38, 0.36).sph(0.045, EYE, 0, 1.42, 0.49); for (const s of [-1, 1]) k.add(new THREE.CapsuleGeometry(0.07, 0.3, 3, 6), 0xc8814a, s * 0.1, 1.8, 0.1, { rz: -s * 0.15 }).sph(0.04, EYE, s * 0.12, 1.5, 0.34).sph(0.22, 0xc8814a, s * 0.26, 0.42, 0, { sy: 1.2 }).box(0.14, 0.1, 0.6, 0xb06f3c, s * 0.24, 0, 0.15).add(new THREE.CapsuleGeometry(0.05, 0.22, 2, 5), 0xc8814a, s * 0.2, 0.95, 0.34, { rx: 1 }); k.add(new THREE.CapsuleGeometry(0.1, 0.7, 3, 6), 0xc8814a, 0, 0.3, -0.55, { rx: 1.2 }); },
  turtle(k) { k.dome(0.6, 0x4e9a55, 0, 0.18, 0, { sy: 0.8 }).cyl(0.62, 0.6, 0.1, 0xb8d58a, 0, 0.12, 0, 12).sph(0.2, 0x9ccc7a, 0, 0.4, 0.72); for (const s of [-1, 1]) { k.sph(0.04, EYE, s * 0.1, 0.46, 0.88); for (const z of [-0.36, 0.38]) k.sph(0.15, 0x9ccc7a, s * 0.5, 0.12, z, { sy: 0.7 }); } for (let i = 0; i < 5; i++) k.sph(0.13, 0x3d7d45, Math.sin(i * 1.26) * 0.33, 0.53, Math.cos(i * 1.26) * 0.33, { sy: 0.5 }); },
  lizard(k) { k.add(new THREE.CapsuleGeometry(0.17, 0.7, 3, 8), 0x3fae8a, 0, 0.24, 0, { rx: Math.PI / 2 }).sph(0.2, 0x3fae8a, 0, 0.34, 0.6, { sz: 1.2 }); k.add(new THREE.ConeGeometry(0.13, 0.8, 6), 0x3fae8a, 0, 0.2, -0.85, { rx: -Math.PI / 2 }); for (const s of [-1, 1]) { k.sph(0.06, 0xffffff, s * 0.13, 0.46, 0.68).sph(0.035, EYE, s * 0.15, 0.48, 0.73); for (const z of [-0.3, 0.3]) k.box(0.3, 0.07, 0.1, 0x3fae8a, s * 0.28, 0.02, z); } for (let i = 0; i < 5; i++) k.sph(0.08, [0xf2c14e, 0xff6b5e, 0x5b8def][i % 3], 0, 0.42, -0.4 + i * 0.2); },
  crab(k) { k.sph(0.38, 0xe8543e, 0, 0.32, 0, { sy: 0.6, sz: 0.8 }); for (const s of [-1, 1]) { k.cyl(0.03, 0.03, 0.2, 0xe8543e, s * 0.13, 0.48, 0.18, 4).sph(0.07, 0xffffff, s * 0.13, 0.72, 0.2).sph(0.035, EYE, s * 0.13, 0.73, 0.26).sph(0.17, 0xff7a5e, s * 0.55, 0.42, 0.32, { sz: 0.6 }); for (let i = 0; i < 3; i++) k.box(0.32, 0.06, 0.06, 0xc8402e, s * 0.42, 0.08, -0.2 + i * 0.16, { rz: -s * 0.5 }); } },
  sealion(k) { k.sph(0.4, 0x7a6350, 0, 0.4, -0.15, { sz: 1.7 }).add(new THREE.CapsuleGeometry(0.23, 0.45, 3, 8), 0x7a6350, 0, 0.8, 0.4, { rx: 0.35 }).sph(0.25, 0x7a6350, 0, 1.2, 0.52).sph(0.13, 0xb39a80, 0, 1.14, 0.75).sph(0.05, EYE, 0, 1.18, 0.87); for (const s of [-1, 1]) k.sph(0.045, EYE, s * 0.12, 1.28, 0.71).sph(0.22, 0x5e4c3e, s * 0.45, 0.14, 0.25, { sy: 0.3, sz: 0.7 }).sph(0.17, 0x5e4c3e, s * 0.16, 0.14, -0.9, { sy: 0.3, sz: 1.3 }); },
  pigeon(k) { bird(k, { body: 0x9aa7b8, belly: 0xb9c3d1, wing: 0x7c8aa0, beak: 0xf28f8f, s: 0.9 }); },
  owl(k) { bird(k, { body: 0xa9835c, belly: 0xf0dcc0, wing: 0x8a6644, ring: 0xffffff, beakLen: 0.12, s: 1.1 }); for (const x of [-0.13, 0.13]) k.cone(0.06, 0.18, 0x8a6644, x, 1.2, 0.08, 4); },
  swan(k) { bird(k, { body: 0xffffff, neck: 0.45, beak: 0xf28a2e, tall: 0.8, s: 1.05 }); },
  hornbill(k) { bird(k, { body: 0x2c2a3a, belly: 0xffffff, wing: 0x3a3848, beak: 0xf2b23d, beakLen: 0.5, s: 1.05 }); k.sph(0.09, 0xe8543e, 0, 1.2, 0.3, { sz: 1.8 }); },
  toucan(k) { bird(k, { body: 0x2c2a3a, belly: 0xffffff, wing: 0x2c2a3a, ring: 0x5b8def, beak: 0xf28a2e, beakLen: 0.55, beakFat: 1.3 }); },
  cockatoo(k) { bird(k, { body: 0xffffff, wing: 0xf4f0e6, beak: 0x4a4a54, crest: 0xffd23f, beakLen: 0.14 }); },
  penguin(k) { bird(k, { body: 0x2f3448, belly: 0xffffff, wing: 0x2f3448, beak: 0xf2a03d, tall: 1.35, s: 1.05, beakLen: 0.16 }); },
};
export const ANIMAL_KINDS = Object.keys(ANIMALS);
export function animalGeometry(kind) { const k = new Kit(); ANIMALS[kind](k); return k.merged(); }

// ---------------- floating icons ----------------
function icon(draw, ring) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#fffaf0'; x.strokeStyle = ring; x.lineWidth = 10; x.beginPath(); x.arc(64, 58, 48, 0, 7); x.fill(); x.stroke();
  x.fillStyle = ring; x.beginPath(); x.moveTo(50, 106); x.lineTo(78, 106); x.lineTo(64, 126); x.fill();
  draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const star = (x, cx, cy, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); };
export function makeIcons() {
  const make = (tex, s = 1.25) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true })); m.scale.setScalar(s); return m; };
  return {
    sign: make(icon((x) => { x.fillStyle = '#ff6b5e'; x.fillRect(36, 38, 26, 38); x.fillRect(66, 38, 26, 38); x.fillStyle = '#fffaf0'; for (const X of [41, 71]) for (const Y of [46, 55, 64]) x.fillRect(X, Y, 16, 4); }, '#ff6b5e')),
    wonder: make(icon((x) => { x.fillStyle = '#f2a81d'; star(x, 64, 58, 32); }, '#f2a81d')),
    friend: make(icon((x) => { x.fillStyle = '#2f9e8f'; x.beginPath(); x.ellipse(64, 70, 18, 14, 0, 0, 7); x.fill(); for (const [a, b] of [[41, 55], [55, 40], [73, 40], [87, 55]]) { x.beginPath(); x.ellipse(a, b, 7, 9, 0, 0, 7); x.fill(); } }, '#2f9e8f')),
  };
}

// ---------------- effects ----------------
const N = 110, RAINBOW = [0xff5f6d, 0xff9f43, 0xffe066, 0x5ed17f, 0x4aa8ff, 0x9b6bff];
const SEA = 0x55b8e0;
const SKIES = { night: { sky: 0x27325f, sea: 0x24507e, sun: 0.7, hemi: 0.75 }, warm: { sky: 0xffb98a, sea: 0x6f9fc4, sun: 2.5, hemi: 1.15 } };
export class Effects {
  constructor(scene, mat) {
    const inst = (geo, n) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ fog: false }), n); m.frustumCulled = false; for (let i = 0; i < n; i++) m.setColorAt(i, new THREE.Color(1, 1, 1)); m.visible = false; scene.add(m); return m; };
    this.dots = inst(new THREE.IcosahedronGeometry(0.5, 1), N);
    this.rings = inst(new THREE.TorusGeometry(1, 0.035, 5, 40).rotateX(Math.PI / 2), 5);
    const bows = RAINBOW.map((c, i) => { const k = new Kit(); k.add(new THREE.TorusGeometry(6.6 - i * 0.32, 0.17, 5, 36, Math.PI), c); return k.merged(); });
    this.bow = new THREE.Mesh(mergeGeometries(bows), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, fog: false })); this.bow.visible = false; scene.add(this.bow);
    this.sun = new THREE.Mesh(new THREE.CircleGeometry(3.4, 28), new THREE.MeshBasicMaterial({ color: 0xffe3a0, fog: false })); this.sun.visible = false; scene.add(this.sun);
    // hearts for a new friend
    const sh = new THREE.Shape(); sh.moveTo(0, -0.5); sh.bezierCurveTo(-0.9, 0.1, -0.45, 0.75, 0, 0.3); sh.bezierCurveTo(0.45, 0.75, 0.9, 0.1, 0, -0.5);
    this.hearts = inst(new THREE.ShapeGeometry(sh, 6), 7); for (let i = 0; i < 7; i++) this.hearts.setColorAt(i, new THREE.Color(i % 2 ? 0xff6b8a : 0xff9fb4)); this.hearts.material.side = THREE.DoubleSide; this.hearts.material.depthTest = false; this.hearts.renderOrder = 5;
    this.heartT = 9; this.t = 0; this.len = 0; this.play = null; this.mood = 0; this.o = new THREE.Object3D(); this.c = new THREE.Color(); this.mat = mat;
  }
  get on() { return !!this.play; }
  warm(on) { for (const m of [this.dots, this.rings, this.bow, this.sun, this.hearts]) m.visible = on; }
  // land: { mesh, moving } from the island; points: spots on the landmark that can shine
  start(w, land, calm) {
    this.stop(land); this.play = w; this.t = 0; this.len = w.fx === 'lift' ? 9 : 8; this.calm = calm;
    const pos = land.mesh.geometry.attributes.position, pts = [], n = pos.count;
    let top = 0; for (let i = 0; i < n; i += 3) top = Math.max(top, pos.getY(i));
    this.top = top;
    // spots spread evenly from bottom to top: pick a height, then a triangle that crosses it
    for (let g = 0; pts.length < N && g < 60000; g++) {
      const want = 0.4 + ((pts.length * 0.618) % 1) * ((w.low ? Math.min(3, top) : top) - 0.4), i = Math.floor(Math.random() * n / 3) * 3;
      let a = Math.random(), b = Math.random(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
      const at = (f) => pos[f](i) * (1 - a - b) + pos[f](i + 1) * a + pos[f](i + 2) * b, y = at('getY');
      if (Math.abs(y - want) < 0.25) pts.push([at('getX') * 1.03, y, at('getZ') * 1.03 + 0.05]);
    }
    while (pts.length < N) pts.push([0, 2, 0]);
    const cols = w.colors || { petals: [0xffc4dc, 0xff9ec4, 0xffffff], lanterns: [0xffb347, 0xff8a4c, 0xffd27a], stars: [0xffffff, 0xfff0b8], fireworks: RAINBOW, birds: [0x4a4f5c, 0x6b7080], splash: [0xbfeaff, 0xffffff] }[w.fx] || [0xffffff];
    this.p = pts.map((q, i) => { this.dots.setColorAt(i, this.c.setHex(cols[(w.fx === 'fireworks' ? Math.floor(i / 22) : i) % cols.length])); return { q, a: Math.random() * 6.283, b: Math.random(), d: Math.random() }; });
    this.dots.instanceColor.needsUpdate = true;
  }
  stop(land) { this.play = null; this.dots.visible = this.rings.visible = this.bow.visible = this.sun.visible = false; if (land) { land.mesh.scale.set(1, 1, 1); land.mesh.rotation.set(0, 0, 0); for (const m of land.moving) { m.mesh.position.set(m.x, m.y, m.z); m.mesh.rotation.set(0, 0, 0); } } this.tide = 0; }
  love(x, y, z) { this.heartT = 0; this.hp = { x, y, z }; }
  put(m, i, x, y, z, s, ry = 0, sy = s) { const o = this.o; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(s, sy, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
  update(dt, land, world) {
    // hearts
    if (this.heartT < 1.6) {
      this.heartT += dt; this.hearts.visible = this.heartT < 1.6;
      for (let i = 0; i < 7; i++) { const k = Math.max(0, Math.min(1, this.heartT / 1.5 - i * 0.05)); this.put(this.hearts, i, this.hp.x + Math.sin(i * 2.3) * 0.7 * k, this.hp.y + k * 1.7 + (i % 3) * 0.2, this.hp.z + Math.cos(i * 1.9) * 0.2, 0.42 * Math.sin(k * Math.PI), world.yaw); }
      this.hearts.instanceMatrix.needsUpdate = true;
    }
    const w = this.play; let want = 0;
    if (w) {
      this.t += dt; const t = this.t, L = this.len, fade = Math.min(1, t / 0.8, Math.max(0, (L - t) / 1.2));
      want = w.sky && t < L - 1.5 ? 1 : 0; if (w.sky) this.skyKind = w.sky;
      // the toy landmark gives a little jump
      if (!this.calm) { const j = Math.exp(-t * 3.2) * Math.sin(t * 13) * 0.07; land.mesh.scale.set(1 - j * 0.6, 1 + j, 1 - j * 0.6); }
      const D = this.dots, P = this.p; let dots = true, scaleAll = fade;
      switch (w.fx) {
        case 'sparkle': P.forEach((p, i) => this.put(D, i, p.q[0], p.q[1], p.q[2], 0.32 * scaleAll * Math.min(1, Math.max(0, t * 1.3 - p.b * 2)) * (0.45 + 0.55 * Math.abs(Math.sin(t * (2 + p.d * 2) + p.a))))); break;
        case 'stars': P.forEach((p, i) => { const r = 26 + p.b * 6, e = 0.04 + p.d * 0.42, z = world.yaw + Math.PI + (p.a / Math.PI - 1) * 0.95; this.put(D, i, Math.sin(z) * r * Math.cos(e), Math.sin(e) * r, Math.cos(z) * r * Math.cos(e), (0.28 + p.b * 0.3) * scaleAll * (0.6 + 0.4 * Math.sin(t * 3 + p.a * 5))); }); break;
        case 'fireworks': P.forEach((p, i) => {
          const g = Math.floor(i / 22), t0 = 0.3 + g * 1.25, u = t - t0, cx = Math.sin(g * 2.4) * 5, cy = Math.min(this.top + 1, 7.5) + (g % 2) * 1.2;
          if (u < 0 || u > 2.6) return this.put(D, i, 0, -9, 0, 0.001);
          if (u < 0.7) return this.put(D, i, cx, cy * (u / 0.7), -2, i % 22 ? 0.001 : 0.3);
          const v = u - 0.7, e = Math.acos(1 - 2 * p.b), R = 4.2 * (1 - Math.exp(-v * 2.4));
          this.put(D, i, cx + Math.sin(e) * Math.cos(p.a) * R, cy + Math.cos(e) * R - v * v * 0.7, -2 + Math.sin(e) * Math.sin(p.a) * R, 0.6 * Math.max(0, 1 - v / 1.9));
        }); break;
        case 'snow': case 'petals': case 'confetti': P.forEach((p, i) => { const sp = w.fx === 'snow' ? 1.6 : w.fx === 'petals' ? 1.3 : 2.4, y = 13 - ((t * sp + p.b * 13) % 13), r = 11 * Math.sqrt(p.d); this.put(D, i, Math.sin(p.a) * r + Math.sin(t * 1.3 + p.a * 3) * 0.7, y, Math.cos(p.a) * r, 0.27 * scaleAll, t * 2 + p.a, w.fx === 'snow' ? 0.27 * scaleAll : 0.1 * scaleAll); }); break;
        case 'lanterns': P.forEach((p, i) => { if (i > 45) return this.put(D, i, 0, -9, 0, 0.001); const r = 2.5 + p.d * 8, u = Math.max(0, t - p.b * 2.5); this.put(D, i, Math.sin(p.a) * r + Math.sin(t + p.a) * 0.3, 0.4 + u * (1 + p.d * 0.7), Math.cos(p.a) * r, 0.55 * scaleAll * Math.min(1, u * 2), 0, 0.75 * scaleAll * Math.min(1, u * 2)); }); break;
        case 'mist': P.forEach((p, i) => { if (i > 60) return this.put(D, i, 0, -9, 0, 0.001); const x = -14 + ((p.b * 28 + t * 2.1) % 28), e = Math.max(0, 1 - Math.abs(x) / 13); this.put(D, i, x, 0.6 + p.d * this.top * 0.45, -5 + Math.cos(p.a) * 5.5, (1.2 + p.d * 1.5) * e * scaleAll, 0, (0.55 + p.d * 0.6) * e * scaleAll); }); break;
        case 'splash': case 'rainbow': P.forEach((p, i) => { const u = (t * 0.55 + p.b) % 1, up = w.fx === 'splash', x = up ? Math.sin(p.a) * (1.2 + p.d) + Math.sin(p.a) * u * 1.6 : -5 + p.b * 10; this.put(D, i, x, up ? 7.5 * 4 * u * (1 - u) * (0.5 + p.d * 0.5) : 4.2 * u * (1 - u) * (0.4 + p.d), up ? 2.6 + Math.cos(p.a) * u * 1.4 : 0.3 + p.d * 1.6 * u, 0.24 * scaleAll * (1 - u * 0.5)); });
          if (w.fx === 'rainbow') { this.bow.visible = true; this.bow.position.set(0, 0.2, 1); this.bow.material.opacity = 0.85 * Math.min(1, t / 1.6) * Math.min(1, Math.max(0, (L - t) / 1.2)); } break;
        case 'birds': P.forEach((p, i) => { if (i > 23) return this.put(D, i, 0, -9, 0, 0.001); const a = t * 0.8 + p.a * 0.3 + Math.floor(i / 8) * 2.1, r = 5.5 + p.d * 3, fl = Math.sin(t * 12 + p.a); this.put(D, i, Math.sin(a) * r, 5.5 + p.b * 3.5 + Math.sin(t + p.a) * 0.4 + Math.abs(fl) * 0.1, Math.cos(a) * r, 0.6 * scaleAll, a, (0.12 + 0.25 * Math.abs(fl)) * scaleAll); }); break;
        default: dots = false;
      }
      D.visible = dots; if (dots) D.instanceMatrix.needsUpdate = true;
      if (w.fx === 'rings') { this.rings.visible = true; for (let i = 0; i < 5; i++) { const u = (t - i * 0.9) / 2.8, s = u > 0 && u < 1 ? 1 + u * 11 : 0.001; this.put(this.rings, i, 0, this.top * 0.72, 0, s, 0, s * (1 - u) * 1.6); this.rings.setColorAt(i, this.c.setHex(i % 2 ? 0xffd27a : 0xffffff)); } this.rings.instanceMatrix.needsUpdate = true; this.rings.instanceColor.needsUpdate = true; }
      if (w.fx === 'sun') { this.sun.visible = true; const u = Math.min(1, t / 3.5), e = 1 - (1 - u) ** 2; this.sun.position.set(-Math.sin(world.yaw) * 30 - 5 * Math.cos(world.yaw), -4 + e * 13, -Math.cos(world.yaw) * 30 + 5 * Math.sin(world.yaw)); this.sun.rotation.y = world.yaw; }
      if (w.fx === 'lean') { const e = Math.exp(-t * 0.5); land.mesh.rotation.z = this.calm ? 0 : -Math.sin(t * 3) * 0.13 * e; }
      if (w.fx === 'tide') this.tide = 0.42 * Math.sin(Math.min(1, t / L) * Math.PI);
      for (const m of land.moving) {
        const e = Math.min(1, t / 2, Math.max(0, (L - t) / 2)), s = e * e * (3 - 2 * e);
        if (w.fx === 'lift') m.mesh.rotation.z = (m.kind === 'liftL' ? 1 : -1) * s * 1.05;
        if (w.fx === 'sail') { m.mesh.position.x = m.x + Math.sin(Math.min(1, t / L) * Math.PI * 2) * -2.2; m.mesh.position.y = m.y + Math.sin(t * 2.4) * 0.06; m.mesh.rotation.z = Math.sin(t * 2.1) * 0.06; }
      }
      if (t >= L) this.stop(land);
    }
    // the sky follows
    this.mood += (want - this.mood) * (1 - Math.exp(-dt * 2.2)); if (this.mood < 0.004 && !want) this.mood = 0;
    const S = SKIES[this.skyKind] || SKIES.night, k = this.mood;
    world.sky.setHex(world.base).lerp(this.c.setHex(S.sky), k); world.fog.copy(world.sky);
    world.sun.intensity = 2.2 + (S.sun - 2.2) * k; world.hemi.intensity = 1.5 + (S.hemi - 1.5) * k;
    world.water.material.color.setHex(SEA).lerp(this.c.setHex(S.sea), k);
    world.water.position.y = -0.55 + (this.tide || 0);
  }
}

// ---------------- the footprint trail (shows the way during the guide) ----------------
export class Trail {
  constructor(scene) {
    const foot = (x, z) => { const g = new THREE.CircleGeometry(0.13, 8).rotateX(-Math.PI / 2).scale(0.75, 1, 1.35).translate(x, 0, z); return g; };
    this.n = 14; this.m = new THREE.InstancedMesh(mergeGeometries([foot(-0.14, 0.1), foot(0.14, -0.12)]), new THREE.MeshBasicMaterial({ color: 0xff6b5e, transparent: true, opacity: 0.9 }), this.n);
    this.m.frustumCulled = false; this.m.visible = false; this.o = new THREE.Object3D(); scene.add(this.m);
  }
  // pts: the route, starting at the player
  show(pts, t) {
    if (!pts || pts.length < 2) { this.m.visible = false; return; }
    let left = 1.1 + ((t * 0.9) % 0.95), n = 0, i = 0; const o = this.o;
    while (i < pts.length - 1 && n < this.n) {
      const a = pts[i], b = pts[i + 1], d = Math.hypot(b.x - a.x, b.z - a.z);
      if (left > d) { left -= d; i++; continue; }
      const k = left / d; o.position.set(a.x + (b.x - a.x) * k, 0.12, a.z + (b.z - a.z) * k); o.rotation.set(0, Math.atan2(b.x - a.x, b.z - a.z), 0); o.updateMatrix(); this.m.setMatrixAt(n++, o.matrix); left += 0.95;
    }
    this.m.count = n; this.m.visible = n > 0; this.m.instanceMatrix.needsUpdate = true;
  }
}
export function starGeometry() {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.17 : 0.38; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }).translate(0, 0, -0.06);
}
