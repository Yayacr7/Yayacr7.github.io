// Low-poly, toy-like dioramas. Every landmark is simplified shapes merged into
// one mesh with vertex colours (one draw call), so islands stay cheap.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const C = {
  stone: 0xd9cdb4, sand: 0xe8d29a, white: 0xf4f1ea, cream: 0xefe3c8, iron: 0x7b6a5c, red: 0xc8463d,
  orange: 0xe8742e, gold: 0xf2c14e, green: 0x6bbf59, dark: 0x4a4f5c, wood: 0x8a5a3b, roof: 0x3d6f8f,
  copper: 0x7fc4a8, glass: 0x9cc9e0, snow: 0xffffff, rock: 0x9a8a7a, redrock: 0xc8643c, pink: 0xe7a68f,
  grass: 0x7cc86a, water: 0x4fb3d9, brick: 0xb8654a, jade: 0x4caf8a, mud: 0xb98a5a, concrete: 0xc9c6c0,
};

function colorize(geo, hex) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  const c = new THREE.Color(hex), n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
// a small builder that collects coloured, placed shapes
export class Kit {
  constructor() { this.parts = []; this.foot = []; this.moving = []; }
  // a piece that moves on its own: built by fn round its own pivot point
  piece(kind, x, y, z, fn) { const k = new Kit(); fn(k); this.moving.push({ kind, x, y, z, geometry: k.merged() }); return this; }
  add(geo, hex, x = 0, y = 0, z = 0, o) {
    o = o || {};
    const g = colorize(geo, hex);
    g.applyMatrix4(new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)),
      new THREE.Vector3(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1, o.sz ?? o.s ?? 1)));
    this.parts.push(g);
    return this;
  }
  box(w, h, d, hex, x, y, z, o) { return this.add(new THREE.BoxGeometry(w, h, d), hex, x, y + h / 2, z, o); }
  cyl(rt, rb, h, hex, x, y, z, seg = 8, o) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), hex, x, y + h / 2, z, o); }
  cone(r, h, hex, x, y, z, seg = 8, o) { return this.add(new THREE.ConeGeometry(r, h, seg), hex, x, y + h / 2, z, o); }
  sph(r, hex, x, y, z, o, w = 8, hs = 6) { return this.add(new THREE.SphereGeometry(r, w, hs), hex, x, y, z, o); }
  dome(r, hex, x, y, z, o) { return this.add(new THREE.SphereGeometry(r, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), hex, x, y, z, o); }
  block(x, z, r) { this.foot.push({ x, z, r }); return this; }
  merged() { return mergeGeometries(this.parts); }
}

// ---------- the landmark builders (centred near 0,0; the island is ~13 wide) ----------
const B = {
  lattice(k) { // Eiffel-style tapering iron tower
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.add(new THREE.CylinderGeometry(0.18, 0.32, 4, 4), C.iron, sx * 1.3, 2, sz * 1.3, { rz: sx * 0.28, rx: -sz * 0.28 });
    k.box(3.2, 0.35, 3.2, C.iron, 0, 3.8, 0).cyl(0.55, 0.9, 4, C.iron, 0, 4.1, 0, 4).box(1.5, 0.25, 1.5, C.iron, 0, 8, 0).cyl(0.18, 0.45, 3.6, C.iron, 0, 8.2, 0, 4).cyl(0.04, 0.08, 0.9, C.dark, 0, 11.8, 0, 4);
    k.add(new THREE.TorusGeometry(1.1, 0.12, 4, 12, Math.PI), C.iron, 0, 2.2, 1.55);
    k.block(0, 0, 2.2);
  },
  clocktower(k) {
    k.box(2.2, 7, 2.2, C.cream, 0, 0, 0).box(2.5, 2.4, 2.5, C.cream, 0, 7, 0);
    for (const r of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) k.add(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 14), C.white, Math.sin(r) * 1.27, 8.2, Math.cos(r) * 1.27, { rx: Math.PI / 2, rz: r ? 0 : 0, ry: r });
    for (const r of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) k.box(0.08, 0.6, 0.08, C.dark, Math.sin(r) * 1.35, 8.1, Math.cos(r) * 1.35);
    k.cone(1.8, 3, C.roof, 0, 9.4, 0, 4, { ry: Math.PI / 4 }).cyl(0.05, 0.05, 1, C.gold, 0, 12.4, 0, 4);
    k.box(6, 2, 2.4, C.cream, -3.6, 0, 0.6);
    k.block(0, 0, 1.8).block(-3.6, 0.6, 1.8);
  },
  liftbridge(k) {
    k.box(14, 0.3, 4, C.water, 0, -0.25, 0);
    for (const x of [-3, 3]) { k.box(2, 6, 2, C.stone, x, 0, 0); for (const sx of [-0.8, 0.8]) for (const sz of [-0.8, 0.8]) k.cone(0.25, 1.2, C.roof, x + sx, 6, sz, 4); }
    k.piece('liftL', -2, 1.75, 0, (q) => q.box(2, 0.3, 1.6, C.roof, 1, -0.15, 0)).piece('liftR', 2, 1.75, 0, (q) => q.box(2, 0.3, 1.6, C.roof, -1, -0.15, 0));
    k.box(4, 0.4, 0.6, C.roof, 0, 5, 0.6).box(4, 0.4, 0.6, C.roof, 0, 5, -0.6);
    k.box(3, 0.3, 1.6, C.roof, -5.5, 1.5, 0).box(3, 0.3, 1.6, C.roof, 5.5, 1.5, 0);
    k.block(-3, 0, 1.6).block(3, 0, 1.6).block(0, 0, 1.4);
  },
  arena(k) {
    const n = 18;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, h = i < 12 ? 4 : 2.4;
      k.box(1.25, h, 0.7, C.stone, Math.sin(a) * 4.2, 0, Math.cos(a) * 3.4, { ry: a });
      if (i < 12) for (const y of [0.4, 1.8, 3.1]) k.box(0.55, 0.8, 0.75, 0x8a7a64, Math.sin(a) * 4.25, y, Math.cos(a) * 3.45, { ry: a });
    }
    k.cyl(3.2, 3.2, 0.2, C.sand, 0, 0, 0, 16, { sz: 0.8 });
    k.block(0, 0, 4.4);
  },
  leaning(k) {
    const tilt = 0.08;
    for (let i = 0; i < 7; i++) k.cyl(1.2, 1.2, 1, i % 2 ? C.white : C.cream, Math.sin(tilt) * i, i * 1.05, 0, 12, { rz: -tilt });
    k.cyl(0.9, 0.9, 0.9, C.white, Math.sin(tilt) * 7.3, 7.3, 0, 12, { rz: -tilt });
    k.box(5, 1.6, 3, C.white, -4.5, 0, 1.5).cone(1.6, 1, C.red, -4.5, 1.6, 1.5, 4, { ry: Math.PI / 4, sx: 1.6 });
    k.block(0.3, 0, 1.6).block(-4.5, 1.5, 2.4);
  },
  spires(k) {
    k.box(6, 3, 3, C.sand, 0, 0, 0);
    const sp = [[-2.2, 1, 7], [-0.8, 1, 8], [0.8, 1, 8], [2.2, 1, 7], [0, -0.6, 10]];
    for (const [x, z, h] of sp) { k.cyl(0.35, 0.55, h, C.sand, x, 0, z, 6); k.cone(0.45, 1.6, 0x9bd06a, x, h, z, 6); k.sph(0.25, C.orange, x, h + 1.7, z); }
    k.block(0, 0, 3.4);
  },
  temple(k) {
    k.box(7, 0.6, 4, C.stone, 0, 0, 0).box(6.6, 0.3, 3.6, C.stone, 0, 0.6, 0);
    for (let i = 0; i < 8; i++) for (const z of [-1.6, 1.6]) k.cyl(0.22, 0.25, 2.8, C.white, -2.9 + i * 0.83, 0.9, z, 8);
    for (const x of [-2.9, 2.9]) for (const z of [-0.5, 0.5]) k.cyl(0.22, 0.25, 2.8, C.white, x, 0.9, z, 8);
    k.box(6.8, 0.5, 3.8, C.stone, 0, 3.7, 0).add(new THREE.CylinderGeometry(2, 2, 6.8, 3, 1), C.stone, 0, 4.5, 0, { rz: Math.PI / 2, sy: 1, sx: 0.4 });
    k.block(0, 0, 3.8);
  },
  stones(k) {
    const n = 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      k.box(0.8, 2.6, 0.5, C.rock, Math.sin(a) * 3.2, 0, Math.cos(a) * 3.2, { ry: a });
      if (i % 2 === 0) k.box(1.9, 0.45, 0.55, C.rock, Math.sin(a + 0.31) * 3.2, 2.6, Math.cos(a + 0.31) * 3.2, { ry: a + 0.31 + Math.PI / 2 });
    }
    k.box(0.9, 3.2, 0.6, C.rock, -0.6, 0, 0).box(0.9, 3.2, 0.6, C.rock, 0.6, 0, 0).box(2.2, 0.5, 0.65, C.rock, 0, 3.2, 0);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; k.block(Math.sin(a) * 3.2, Math.cos(a) * 3.2, 0.6); }
    k.block(0, 0, 1.3);
  },
  castle(k) {
    k.box(5, 4, 3, C.white, 0, 0, 0).cone(2.6, 2, C.roof, 0, 4, 0, 4, { ry: Math.PI / 4, sz: 0.65 });
    for (const [x, z, h] of [[-2.6, 1.2, 6], [2.6, 1.2, 5], [1.2, -1.6, 7.5], [-1.5, -1.4, 4.5]]) { k.cyl(0.7, 0.7, h, C.white, x, 0, z, 10); k.cone(0.85, 2, C.roof, x, h, z, 10); }
    k.box(0.9, 1.4, 0.2, C.wood, 0, 0, 1.55);
    k.block(0, 0, 3.4);
  },
  gate(k) {
    k.box(9, 0.5, 2.6, C.stone, 0, 0, 0);
    for (let i = 0; i < 6; i++) k.cyl(0.32, 0.36, 4, C.stone, -3.6 + i * 1.44, 0.5, 0, 10);
    k.box(9, 1.2, 2.6, C.stone, 0, 4.5, 0).box(2.2, 0.5, 1, C.copper, 0, 5.7, 0);
    for (let i = 0; i < 4; i++) k.box(0.32, 0.9, 0.7, C.copper, -0.75 + i * 0.5, 6.2, 0);
    k.box(0.6, 0.9, 1, C.copper, 0.9, 6.2, 0);
    for (const x of [-3.6, -2.16, -0.72, 0.72, 2.16, 3.6]) k.block(x, 0, 0.6);
  },
  onion(k) {
    k.box(4, 3, 4, C.brick, 0, 0, 0);
    const d = [[0, 0, 7, C.gold, 1], [-1.6, -1.6, 4.4, C.green, 0.8], [1.6, -1.6, 4.4, C.red, 0.8], [-1.6, 1.6, 4.4, C.roof, 0.8], [1.6, 1.6, 4.4, 0xe0b23c, 0.8]];
    for (const [x, z, h, col, r] of d) {
      k.cyl(r * 0.7, r * 0.8, h, C.brick, x, 0, z, 8);
      k.sph(r, col, x, h + r * 0.7, z, { sy: 1.2 }); k.cone(r * 0.55, r * 1.1, col, x, h + r * 1.4, z, 8); k.cyl(0.04, 0.04, 0.6, C.gold, x, h + r * 2.4, z, 4);
    }
    k.block(0, 0, 3);
  },
  abbeyisle(k) {
    k.add(new THREE.ConeGeometry(4.6, 5, 9), C.rock, 0, 2.5, 0);
    k.box(2.8, 1.5, 2, C.stone, 0, 3.2, 0).cyl(0.4, 0.5, 2.5, C.stone, 0, 4.6, 0, 6).cone(0.5, 2.2, C.dark, 0, 7.1, 0, 6).sph(0.15, C.gold, 0, 9.4, 0);
    for (let i = 0; i < 6; i++) { const a = i * 1.05; k.box(0.9, 0.9, 0.9, C.cream, Math.sin(a) * 2.7, 1.2, Math.cos(a) * 2.7).cone(0.7, 0.6, C.roof, Math.sin(a) * 2.7, 2.1, Math.cos(a) * 2.7, 4); }
    k.block(0, 0, 4.4);
  },
  lake(k) { // Hoan Kiem: a lake with the Turtle Tower on a little island and a red bridge
    k.cyl(4.6, 4.6, 0.12, C.water, 0, 0.02, -0.5, 18, { sx: 1.1 });
    k.cyl(0.9, 1.1, 0.4, C.grass, 0.8, 0, -1, 8).box(0.9, 1.2, 0.9, C.cream, 0.8, 0.4, -1).box(0.7, 0.8, 0.7, C.cream, 0.8, 1.6, -1).cone(0.6, 0.5, C.roof, 0.8, 2.4, -1, 4, { ry: Math.PI / 4 });
    for (let i = 0; i < 7; i++) k.box(0.55, 0.25, 0.9, C.red, -3.6 + i * 0.5, 0.2 + Math.sin(i / 6 * Math.PI) * 0.7, 2.6);
    k.cyl(0.25, 0.3, 2.4, C.wood, -2.6, 0, -3).sph(1.1, C.green, -2.6, 2.8, -3);
    k.block(-2.6, -3, 0.4);
    k.block(0, -0.5, 4.6);
  },
  handbridge(k) {
    for (const x of [-2.4, 2.4]) {
      k.box(1.6, 3, 1.6, 0x8a8f86, x, 0, 0);
      for (let f = 0; f < 4; f++) k.add(new THREE.CapsuleGeometry(0.22, 1.2, 3, 6), 0x8a8f86, x - 0.55 + f * 0.37, 3.7, 0.6, { rx: 0.5 });
      k.add(new THREE.CapsuleGeometry(0.24, 0.8, 3, 6), 0x8a8f86, x + (x < 0 ? 0.9 : -0.9), 3.2, 0.2, { rz: x < 0 ? -0.8 : 0.8 });
    }
    const n = 14;
    for (let i = 0; i < n; i++) { const a = -0.7 + (i / (n - 1)) * 1.4; k.box(0.9, 0.18, 1.3, C.gold, Math.sin(a) * 5, 4.3, Math.cos(a) * 5 - 5, { ry: a }); }
    for (const [x, z] of [[-4, -2], [3.6, -2.5], [0, -3.6]]) { k.cyl(0.25, 0.3, 1.6, C.wood, x, 0, z); k.sph(1, C.green, x, 2.2, z); k.block(x, z, 0.4); }
    k.block(-2.4, 0, 1.3).block(2.4, 0, 1.3);
  },
  karst(k) {
    k.cyl(5, 5, 0.1, 0x3fa58f, 0, 0.02, 0, 16);
    for (const [x, z, h, r] of [[-2.5, -1, 5, 1.2], [1, -2, 6.5, 1.3], [3, 1, 4, 1], [-0.5, 1.6, 3.2, 0.9], [-3.4, 2, 2.6, 0.7]]) {
      k.cyl(r * 0.8, r, h, C.rock, x, 0, z, 7); k.dome(r * 0.85, C.green, x, h, z, { sy: 0.6 });
    }
    k.piece('sail', 1.5, 0.1, 3.4, (q) => q.box(1.4, 0.4, 0.6, C.wood, 0, 0, 0).box(0.08, 1.8, 0.08, C.wood, 0, 0.4, 0).box(0.9, 1.1, 0.05, C.red, 0.1, 0.8, 0).box(0.6, 0.8, 0.05, C.red, -0.6, 0.7, 0));
    k.block(0, 0, 4.4);
  },
  wall(k) {
    const pts = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([-6 + t * 12, Math.sin(t * Math.PI * 2) * 2.4, 0.4 + Math.sin(t * Math.PI) * 1.6]); }
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, z1, y1] = pts[i], [x2, z2, y2] = pts[i + 1];
      const len = Math.hypot(x2 - x1, z2 - z1), a = Math.atan2(z2 - z1, x2 - x1);
      k.box(len + 0.1, 1.3 + Math.max(y1, y2), 1, C.stone, (x1 + x2) / 2, 0, (z1 + z2) / 2, { ry: -a });
      k.foot.push({ x: (x1 + x2) / 2, z: (z1 + z2) / 2, r: 0.8 });
    }
    for (const i of [3, 9, 15]) { const [x, z, y] = pts[i]; k.box(1.8, 3.2 + y, 1.8, C.stone, x, 0, z).cone(1.4, 0.8, C.dark, x, 3.2 + y, z, 4, { ry: Math.PI / 4 }); }
  },
  palace(k) {
    k.box(9, 0.6, 5, C.white, 0, 0, 0).box(8, 0.5, 4.4, C.white, 0, 0.6, 0).box(7, 2.2, 3.4, C.red, 0, 1.1, 0);
    k.add(new THREE.CylinderGeometry(0.1, 5.3, 1.8, 4, 1), C.gold, 0, 4.2, 0, { ry: Math.PI / 4, sz: 0.62 });
    k.add(new THREE.CylinderGeometry(0.1, 4.2, 1.2, 4, 1), C.gold, 0, 5.4, 0, { ry: Math.PI / 4, sz: 0.62 });
    k.box(4.2, 2, 0.6, C.red, -3.4, 0, 4.2).box(4.2, 2, 0.6, C.red, 3.4, 0, 4.2).box(2.8, 0.7, 0.8, C.gold, 0, 2, 4.2).box(0.4, 2, 0.6, C.red, -1.2, 0, 4.2).box(0.4, 2, 0.6, C.red, 1.2, 0, 4.2);
    k.block(0, 0, 4.4);
    for (const x of [-5, -4, -3, -2, -1.2, 1.2, 2, 3, 4, 5]) k.block(x, 4.2, 0.55);
  },
  volcano(k) {
    k.add(new THREE.ConeGeometry(5.5, 7, 12), 0x7a8a9a, 0, 3.5, -1);
    k.add(new THREE.ConeGeometry(2.4, 3, 12), C.snow, 0, 5.65, -1);
    k.cyl(0.6, 0.6, 0.1, 0x9aa3ad, 0, 7.1, -1, 12);
    for (const [x, z] of [[-4, 3], [-2.6, 4.2], [4, 3.4]]) { k.cyl(0.2, 0.25, 1, C.wood, x, 0, z); k.cone(0.9, 1.4, 0xf2a7c3, x, 1, z, 7); k.block(x, z, 0.5); }
    k.block(0, -1, 5.2);
  },
  torii(k) {
    for (let i = 0; i < 8; i++) {
      const z = 3 - i * 1.0, y = i * 0.35;
      k.box(0.25, 3, 0.25, C.orange, -1.2, y, z).box(0.25, 3, 0.25, C.orange, 1.2, y, z).box(3.3, 0.28, 0.4, C.orange, 0, y + 3, z).box(3.7, 0.22, 0.45, C.dark, 0, y + 3.3, z).box(2.6, 0.2, 0.25, C.orange, 0, y + 2.4, z);
      k.box(2.2, 0.35, 0.95, C.stone, 0, y, z);
      k.foot.push({ x: -1.2, z, r: 0.3 }, { x: 1.2, z, r: 0.3 });
    }
    k.add(new THREE.ConeGeometry(5, 4, 8), C.green, 0, 2, -6.5);
    for (const x of [-2, 2]) k.box(0.5, 1, 0.5, C.stone, x, 0, 4.2).sph(0.35, C.white, x, 1.25, 4.2);
  },
  tajdome(k) {
    k.box(7, 0.6, 7, C.white, 0, 0, 0).box(4.2, 3.6, 4.2, C.white, 0, 0.6, 0);
    for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) k.dome(0.6, C.white, x, 4.2, z).cyl(0.5, 0.5, 0.4, C.white, x, 4.2, z, 8);
    k.cyl(1.5, 1.5, 0.8, C.white, 0, 4.2, 0, 12).sph(1.8, C.white, 0, 5.8, 0, { sy: 1.15 }, 12, 8).cone(0.3, 1.2, C.gold, 0, 7.6, 0, 8);
    for (const [x, z] of [[-3.1, -3.1], [3.1, -3.1], [-3.1, 3.1], [3.1, 3.1]]) k.cyl(0.25, 0.32, 5.5, C.white, x, 0.6, z, 8).dome(0.35, C.white, x, 6.1, z);
    k.box(0.9, 0.05, 5, C.water, 0, 0.02, 6.5);
    k.block(0, 0, 3.6);
  },
  angkor(k) {
    k.box(8, 1, 8, 0x9a8f78, 0, 0, 0).box(6, 1, 6, 0x9a8f78, 0, 1, 0).box(4, 1, 4, 0x9a8f78, 0, 2, 0);
    const tw = [[0, 0, 4], [-2.5, -2.5, 2.4], [2.5, -2.5, 2.4], [-2.5, 2.5, 2.4], [2.5, 2.5, 2.4]];
    for (const [x, z, h] of tw) { const base = x === 0 ? 3 : 2; k.cyl(0.5, 0.9, h, 0x8a8068, x, base, z, 8); k.sph(0.75, 0x8a8068, x, base + h, z, { sy: 1.5 }); k.cone(0.35, 1, 0x8a8068, x, base + h + 0.6, z, 8); }
    k.cyl(6, 6, 0.08, C.water, 0, 0.02, 0, 16, { sx: 1.05 });
    k.block(0, 0, 5.4);
  },
  twin(k) {
    for (const x of [-1.6, 1.6]) {
      for (let i = 0; i < 6; i++) k.cyl(0.95 - i * 0.12, 1 - i * 0.12, 1.8, i % 2 ? C.glass : C.concrete, x, i * 1.8, 0, 8);
      k.cone(0.3, 2.2, C.concrete, x, 10.8, 0, 8).cyl(0.03, 0.03, 1, C.dark, x, 13, 0, 4);
    }
    k.box(2.2, 0.35, 0.5, C.concrete, 0, 5.2, 0);
    k.block(-1.6, 0, 1.1).block(1.6, 0, 1.1);
  },
  skyship(k) {
    for (const x of [-2.6, 0, 2.6]) k.add(new THREE.BoxGeometry(1.4, 7, 1.6), C.concrete, x, 3.5, 0, { rz: x * 0.02 });
    k.box(8.6, 0.45, 1.8, C.white, 0.6, 7, 0).box(1.4, 0.5, 1.4, C.green, -1, 7.45, 0).box(3, 0.1, 1.2, C.water, 1.8, 7.45, 0);
    k.add(new THREE.ConeGeometry(0.9, 1.6, 4), C.white, 5.1, 7.25, 0, { rz: -Math.PI / 2, sy: 1, sx: 0.5 });
    k.block(-2.6, 0, 1.1).block(0, 0, 1.1).block(2.6, 0, 1.1);
  },
  needle(k) {
    const tiers = [[1.4, 3], [1.15, 3], [0.9, 3], [0.65, 2.5], [0.42, 2]];
    let y = 0;
    for (const [r, h] of tiers) { k.cyl(r * 0.85, r, h, C.glass, 0, y, 0, 6); k.cyl(r * 0.5, r * 0.6, h, C.concrete, r * 0.8, y, 0, 6); y += h; }
    k.cyl(0.05, 0.25, 3.2, C.concrete, 0, y, 0, 6);
    k.block(0, 0, 1.6);
  },
  carved(k) {
    k.box(9, 9, 2.4, C.pink, 0, 0, -2);
    k.box(5.4, 0.3, 0.4, 0xd08f78, 0, 3.2, -0.6).add(new THREE.CylinderGeometry(0.1, 2.9, 1.1, 3, 1), 0xd08f78, 0, 3.9, -0.6, { ry: Math.PI / 2, sz: 0.15 });
    for (let i = 0; i < 6; i++) k.cyl(0.22, 0.25, 3.2, 0xd8a08a, -2.2 + i * 0.88, 0, -0.6, 8);
    k.box(1.2, 2.6, 0.2, 0x7a4a3a, 0, 0, -0.75);
    k.cyl(0.6, 0.6, 1.6, 0xd8a08a, 0, 4.8, -0.6, 10).cone(0.6, 0.7, 0xd8a08a, 0, 6.4, -0.6, 10);
    for (const x of [-1.9, 1.9]) k.box(1.2, 1.6, 0.4, 0xd8a08a, x, 4.6, -0.6);
    k.box(3, 9, 6, C.pink, -6, 0, 0).box(3, 9, 6, C.pink, 6, 0, 0);
    k.block(0, -2.2, 1.6).block(-3, -2.2, 1.6).block(3, -2.2, 1.6).block(-6, 0, 2.5).block(6, 0, 2.5);
  },
  pyramids(k) {
    for (const [x, z, s] of [[-1.5, -1, 6], [3.5, -3.2, 4.8], [-4.8, 2.4, 2.8]]) k.add(new THREE.ConeGeometry(s * 0.72, s * 0.85, 4), C.sand, x, s * 0.425, z, { ry: Math.PI / 4 });
    k.box(0.8, 1.3, 2.4, C.sand, 3.6, 0, 3).box(0.9, 0.9, 0.8, C.sand, 3.6, 1, 4).box(0.95, 0.4, 0.5, 0x3c6fb0, 3.6, 1.6, 3.85);
    k.block(-1.5, -1, 4).block(3.5, -3.2, 3.3).block(-4.8, 2.4, 2).block(3.6, 3.4, 1);
  },
  falls(k) {
    k.box(12, 4, 3, C.rock, 0, 0, -3).box(12, 0.2, 2.4, C.water, 0, 4, -3);
    for (let i = 0; i < 5; i++) k.box(1.6, 4, 0.2, 0xd6f1fb, -4.4 + i * 2.2, 0, -1.4);
    k.cyl(5.5, 5.5, 0.1, C.water, 0, 0.02, 1, 16, { sz: 0.45 });
    for (let i = 0; i < 6; i++) k.sph(0.6, 0xffffff, -5 + i * 2, 0.6, -0.8, { sy: 0.6 });
    for (const [x, z] of [[-5, -3], [-2.4, -3.4], [1.5, -3], [4.4, -3.4]]) { k.cyl(0.15, 0.2, 1, C.wood, x, 4, z); k.sph(0.8, C.green, x, 5.4, z); }
    k.block(-4, -2.5, 2).block(0, -2.5, 2).block(4, -2.5, 2).block(0, 0.6, 2.2);
  },
  snowpeak(k) {
    k.add(new THREE.ConeGeometry(6, 6, 9), 0x8a7a68, 0, 3, -1.5).add(new THREE.CylinderGeometry(1.6, 2.6, 1.4, 9), C.snow, 0, 5.3, -1.5).add(new THREE.CylinderGeometry(1.6, 1.6, 0.1, 9), C.snow, 0, 6, -1.5);
    for (const [x, z] of [[-4, 3], [3.6, 3.6], [-1, 4.6]]) { k.cyl(0.18, 0.25, 1.6, C.wood, x, 0, z); k.cyl(1.4, 0.2, 0.5, 0x7fae4f, x, 1.6, z, 7); k.block(x, z, 0.5); }
    k.block(0, -1.5, 5.6);
  },
  mesa(k) {
    k.add(new THREE.CylinderGeometry(5.2, 6.4, 4.5, 10), 0x8a7f6a, 0, 2.25, -2, { sx: 1.3, sz: 0.6 });
    k.add(new THREE.CylinderGeometry(5.6, 5.4, 0.7, 10), 0xf6f6f6, 0, 4.6, -2, { sx: 1.3, sz: 0.6 });
    for (let i = 0; i < 4; i++) k.box(0.7, 1.3, 0.2, 0xf6f6f6, -3 + i * 2, 3.4, 1.4);
    for (const [x, z] of [[-3, 3], [2, 3.6], [4, 2.4]]) k.box(0.9, 0.7, 0.9, C.white, x, 0, z).cone(0.8, 0.5, C.red, x, 0.7, z, 4).block(x, z, 0.7);
    k.block(0, -2, 5.6);
  },
  mudmosque(k) {
    k.box(8, 3.5, 4, C.mud, 0, 0, 0);
    for (const x of [-2.6, 0, 2.6]) { k.box(1.4, 6, 1.4, C.mud, x, 0, 1.4); k.cone(0.7, 1.1, C.mud, x, 6, 1.4, 4, { ry: Math.PI / 4 }); k.sph(0.25, 0xf4ebd6, x, 7.3, 1.4); for (let y = 1; y < 6; y += 1.1) k.box(1.8, 0.1, 0.1, C.wood, x, y, 1.6); }
    for (let i = 0; i < 9; i++) k.box(0.4, 4.2, 0.4, C.mud, -3.8 + i * 0.95, 0, -2);
    k.block(0, 0, 4.2);
  },
  liberty(k) {
    k.box(3.6, 1.6, 3.6, C.stone, 0, 0, 0).box(2.2, 2.6, 2.2, C.stone, 0, 1.6, 0);
    k.cyl(0.6, 1, 3.4, C.copper, 0, 4.2, 0, 8).sph(0.55, C.copper, 0, 8.1, 0);
    for (let i = 0; i < 7; i++) k.cone(0.09, 0.5, C.copper, Math.cos(i * 0.5 - 1.5) * 0.55, 8.5, Math.sin(i * 0.5 - 1.5) * 0.15, 4, { rz: -(i * 0.5 - 1.5) * 0.6 });
    k.add(new THREE.CylinderGeometry(0.16, 0.2, 2.2, 6), C.copper, 0.75, 8.6, 0, { rz: -0.15 }).cone(0.25, 0.5, C.gold, 0.95, 9.7, 0, 8).sph(0.25, 0xffd27a, 0.95, 10.3, 0);
    k.box(0.5, 0.9, 0.25, C.copper, -0.75, 6, 0.4, { rz: 0.3 });
    k.block(0, 0, 2.6);
  },
  suspension(k) {
    k.box(16, 0.3, 4, C.water, 0, -0.25, 0);
    k.box(16, 0.3, 1.5, C.orange, 0, 1.8, 0);
    for (const x of [-4, 4]) { for (const z of [-0.6, 0.6]) k.box(0.4, 7, 0.4, C.orange, x, 0, z); k.box(0.4, 0.4, 1.6, C.orange, x, 4, 0).box(0.4, 0.4, 1.6, C.orange, x, 6.5, 0); }
    for (const z of [-0.6, 0.6]) {
      const seg = 20;
      for (let i = 0; i < seg; i++) {
        const xa = -8 + (i / seg) * 16, xb = -8 + ((i + 1) / seg) * 16;
        const ya = cable(xa), yb = cable(xb);
        k.add(new THREE.CylinderGeometry(0.06, 0.06, Math.hypot(xb - xa, yb - ya), 4), C.orange, (xa + xb) / 2, (ya + yb) / 2, z, { rz: Math.PI / 2 + Math.atan2(yb - ya, xb - xa) });
        if (i % 2 === 0) k.box(0.04, Math.max(0.1, ya - 2.1), 0.04, C.orange, xa, 2.1, z);
      }
    }
    function cable(x) { const ax = Math.abs(x); return ax <= 4 ? 2.4 + 4.6 * (ax / 4) ** 2 : 7 - (ax - 4) * 1.1; }
    k.block(-4, 0, 0.9).block(4, 0, 0.9);
  },
  canyon(k) {
    const layers = [0xc8643c, 0xe08a4c, 0xb2543a, 0xe8a060, 0xa04a34];
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) k.box(5 - i * 0.5, 1, 9, layers[i], side * (3.6 + i * 0.25), i, -1);
    k.box(2, 0.1, 9, C.water, 0, 0.05, -1);
    k.add(new THREE.CylinderGeometry(0.9, 1.4, 3.5, 6), 0xd07040, 0, 1.75, -3).add(new THREE.CylinderGeometry(1.1, 0.9, 0.5, 6), 0xe8a060, 0, 3.75, -3);
    k.block(-4.4, -1, 2.6).block(4.4, -1, 2.6).block(-4.4, -4, 2.6).block(4.4, -4, 2.6).block(-4.4, 2, 2.6).block(4.4, 2, 2.6).block(0, -3, 1.4);
  },
  cntower(k) {
    k.add(new THREE.CylinderGeometry(0.25, 0.6, 8, 3), C.concrete, 0, 4, 0);
    k.cyl(1.2, 0.9, 0.9, C.concrete, 0, 7.6, 0, 12).cyl(1.3, 1.3, 0.5, C.glass, 0, 8.1, 0, 12).cyl(0.5, 0.5, 0.6, C.concrete, 0, 9.4, 0, 8).cyl(0.06, 0.2, 3.2, C.white, 0, 10, 0, 6).sph(0.12, C.red, 0, 13.3, 0);
    k.block(0, 0, 1.1);
  },
  steppyramid(k) {
    for (let i = 0; i < 9; i++) k.box(8 - i * 0.75, 0.6, 8 - i * 0.75, i % 2 ? 0xc9b48c : 0xbfa77a, 0, i * 0.6, 0);
    k.box(2.2, 1.6, 2.2, 0xb39a6c, 0, 5.4, 0).box(1, 1, 0.2, C.dark, 0, 5.4, 1.12);
    k.box(1.6, 5.4, 1.4, 0xd1bd94, 0, 0, 3.4, { rx: -0.62 });
    k.sph(0.4, C.jade, -0.6, 0.4, 4.3).sph(0.4, C.jade, 0.6, 0.4, 4.3);
    k.block(0, 0, 4.8);
  },
  armsout(k) {
    k.add(new THREE.ConeGeometry(5, 4, 9), C.green, 0, 2, -1);
    k.box(1.2, 1.2, 1.2, C.stone, 0, 4, -1).cyl(0.5, 0.75, 3.2, C.white, 0, 5.2, -1, 8).box(4.6, 0.55, 0.5, C.white, 0, 7.6, -1).sph(0.38, C.white, 0, 8.6, -1);
    k.block(0, -1, 4.6);
  },
  terraces(k) {
    for (let i = 0; i < 5; i++) k.box(10 - i * 1.6, 0.7, 7 - i * 1.0, i % 2 ? 0x8cc06a : 0x78b45a, 0, i * 0.7, -1);
    for (const [x, z, y] of [[-2.4, -1.6, 2.1], [-1, -1.8, 2.8], [1, -1, 2.8], [2.6, -0.4, 2.1], [0, 0.4, 2.1]]) k.box(0.9, 0.7, 0.9, C.stone, x, y, z).cone(0.75, 0.6, 0xc9a24a, x, y + 0.7, z, 4, { ry: Math.PI / 4 });
    k.add(new THREE.ConeGeometry(2.6, 8, 7), 0x5a8a4a, 2.2, 4, -5.4).add(new THREE.ConeGeometry(0.8, 1.4, 7), 0x6a9a5a, 2.2, 8.5, -5.4);
    k.block(0, -1, 4.6);
  },
  moai(k) {
    k.box(9, 0.8, 2, C.rock, 0, 0, -1);
    for (let i = 0; i < 5; i++) {
      const x = -3.4 + i * 1.7, h = 2.6 + (i % 2) * 0.4;
      k.box(1.1, h, 0.9, 0x6e6458, x, 0.8, -1).box(1.2, 0.5, 1.2, 0x6e6458, x, 0.8 + h - 0.1, -0.85).box(0.35, 0.8, 0.35, 0x5e554a, x, 0.8 + h * 0.55, -0.45);
      if (i === 2) k.cyl(0.55, 0.55, 0.5, C.redrock, x, 0.8 + h + 0.4, -1, 8);
    }
    k.block(0, -1, 4.6);
  },
  shells(k) {
    k.box(9, 1, 5, 0xd4a07a, 0, 0, 0);
    const sh = [[-2.6, 0.9, 4.5], [-0.4, 0.9, 5.4], [1.8, 0.9, 4.8], [3.6, 0.9, 3.4]];
    for (const [x, y, h] of sh) {
      k.add(new THREE.ConeGeometry(1.7, h, 3, 1, false, 0, Math.PI), C.white, x, y + h / 2, 0.4, { rx: 0.25, ry: Math.PI / 2 + 0.2 });
      k.add(new THREE.ConeGeometry(1.4, h * 0.8, 3, 1, false, 0, Math.PI), 0xece7da, x - 0.9, y + h * 0.4, 0.4, { rx: 0.25, ry: -Math.PI / 2 + 0.2 });
    }
    k.box(14, 0.12, 3, C.water, 0, 0.02, 4);
    k.block(0, 0, 4.6);
  },
  rock(k) {
    k.add(new THREE.SphereGeometry(4, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), C.redrock, 0, 0, -1, { sx: 1.6, sy: 0.85 });
    for (let i = 0; i < 6; i++) k.box(0.15, 2.8, 0.05, 0xa8502e, -4 + i * 1.6, 0.1, 2.7 - Math.abs(i - 2.5) * 0.5, { ry: (i - 2.5) * 0.18 });
    for (const [x, z] of [[-6, 3], [5.6, 2.6], [-3, 4.8]]) k.sph(0.6, 0x9aa36a, x, 0.4, z, { sy: 0.6 });
    k.block(0, -1, 5.6).block(-3.5, -1, 4).block(3.5, -1, 4);
  },
  fiord(k) {
    k.cyl(5, 5, 0.1, 0x2f8fb0, 0, 0.02, 0.5, 16, { sx: 0.7 });
    for (const side of [-1, 1]) { k.add(new THREE.ConeGeometry(3.6, 9, 6), 0x3f7a4a, side * 4.6, 4.5, -2, { sx: 0.8 }); k.add(new THREE.ConeGeometry(1, 1.6, 6), C.snow, side * 4.6, 8.3, -2); }
    k.add(new THREE.ConeGeometry(2.8, 7, 6), 0x4a8a56, 0, 3.5, -5);
    k.box(0.5, 6, 0.1, 0xd6f1fb, -2.6, 0.1, -1.5, { rz: 0.15 }).box(0.4, 5, 0.1, 0xd6f1fb, 2.8, 0.1, -1.2, { rz: -0.15 });
    k.piece('sail', 0.6, 0.1, 1.9, (q) => q.box(1.6, 0.4, 0.6, C.white, 0, 0, 0).box(0.6, 0.4, 0.5, C.red, 0, 0.4, 0));
    k.block(-4.6, -2, 3).block(4.6, -2, 3).block(0, -5, 2.6).block(0, 0.5, 2.4);
  },
};
export const KINDS = Object.keys(B);
export const DESERT = new Set(['pyramids', 'carved', 'rock', 'canyon', 'needle', 'mudmosque']);

// the island the landmark stands on, with a path, a sign and some cheerful decoration
export function buildIsland(lm, rng = Math.random) {
  const k = new Kit();
  const desert = DESERT.has(lm.kind), snowy = lm.lat > 54;
  const top = desert ? 0xe8c98a : snowy ? 0xa9d58c : C.grass;
  k.add(new THREE.CylinderGeometry(13, 11.5, 2.4, 22), desert ? 0xc9a46a : 0x8a6a4a, 0, -1.4, 0);
  k.add(new THREE.CylinderGeometry(13.6, 13, 0.5, 22), C.sand, 0, -0.42, 0);
  k.add(new THREE.CylinderGeometry(12.6, 12.6, 0.3, 22), top, 0, -0.15, 0);
  // path from the dock to the sign
  for (let i = 0; i < 6; i++) k.add(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 7), 0xe8dcc0, 0.6 + Math.sin(i) * 0.3, 0.02, 11 - i * 1.3);
  // dock
  k.box(2, 0.25, 3, C.wood, 0, -0.05, 13.6);
  for (const x of [-0.8, 0.8]) for (const z of [12.6, 14.8]) k.cyl(0.12, 0.12, 1.2, C.wood, x, -0.9, z, 5);
  // the sign (read it for the stamp)
  k.cyl(0.1, 0.1, 1.5, C.wood, SIGN.x, 0, SIGN.z, 5).box(1.6, 0.9, 0.12, 0xf6e7c1, SIGN.x, 1.2, SIGN.z, { ry: -0.4 }).box(1.75, 0.08, 0.16, C.wood, SIGN.x, 2.1, SIGN.z, { ry: -0.4 });
  // mailbox for postcards
  k.cyl(0.08, 0.08, 1, C.wood, -SIGN.x, 0, SIGN.z + 0.4, 5).box(0.5, 0.45, 0.7, C.red, -SIGN.x, 1, SIGN.z + 0.4);
  // trees, rocks and flowers round the rim, never on the path or the landmark
  const deco = [];
  for (let i = 0; i < 26; i++) {
    const a = rng() * Math.PI * 2, r = 9.4 + rng() * 2.6;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (z > 7 && Math.abs(x) < 3.5) continue;
    deco.push([x, z]);
    const t = rng();
    if (t < 0.45) {
      if (desert) { k.cyl(0.25, 0.3, 1.6, 0x6aa04a, x, 0, z, 6).cyl(0.15, 0.15, 0.7, 0x6aa04a, x + 0.35, 0.6, z, 5); }
      else if (snowy) { k.cyl(0.12, 0.15, 0.6, C.wood, x, 0, z, 5).cone(0.8, 1.8, 0x3f7a4a, x, 0.5, z, 6).cone(0.4, 0.5, C.snow, x, 2.0, z, 6); }
      else { k.cyl(0.14, 0.18, 0.9, C.wood, x, 0, z, 5).add(new THREE.IcosahedronGeometry(0.9, 0), rng() < 0.5 ? 0x5fae4e : 0x7cc062, x, 1.5, z); }
      k.block(x, z, 0.6);
    } else if (t < 0.65) { k.add(new THREE.DodecahedronGeometry(0.4 + rng() * 0.3, 0), 0xb8b0a4, x, 0.2, z); }
    else { for (let f = 0; f < 3; f++) k.sph(0.12, [0xff8fa6, 0xffd166, 0xffffff, 0xb39ddb][(i + f) % 4], x + f * 0.25, 0.15, z + (f % 2) * 0.2, null, 5, 4); }
  }
  const L = new Kit(); // the landmark itself: its own mesh, so it can come alive
  B[lm.kind](L); k.foot.push(...L.foot);
  k.block(SIGN.x, SIGN.z, 0.5).block(-SIGN.x, SIGN.z + 0.4, 0.5);
  return { geometry: k.merged(), landmark: L.merged(), moving: L.moving, foot: k.foot };
}
export const SIGN = { x: 2.6, z: 7.2 };
export const MAILBOX = { x: -SIGN.x, z: SIGN.z + 0.4 };
export const SPAWN = { x: 0.4, z: 10.8 };
export const ISLAND_R = 12;

// walking rules, shared by the game and the tests
export function groundY(x, z) { return z > 12.1 && Math.abs(x) < 1 ? 0.2 : 0; }
export function isBlocked(foot, x, z) {
  const onDock = z > 11.5 && z < 15 && Math.abs(x) < 0.95;
  if (!onDock && Math.hypot(x, z) > 12.3) return true;
  for (const f of foot) if ((x - f.x) ** 2 + (z - f.z) ** 2 < (f.r + 0.35) ** 2) return true;
  return false;
}
