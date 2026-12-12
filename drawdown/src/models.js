// DRAWDOWN — every unit, building and prop is modelled here in code from simple solids,
// merged by material so the renderer can draw each type in a handful of draw calls.
const T = window.THREE;

// ---------- a tiny mesh builder ----------
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3();
export class Kit {
  constructor() { this.parts = {}; }
  add(geo, mat, color, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], g = 'base' } = {}) {
    _e.set(r[0], r[1], r[2]); _q.setFromEuler(_e); _m.compose(_v.set(p[0], p[1], p[2]), _q, _s.set(s[0], s[1], s[2]));
    geo = geo.index ? geo : geo; geo.applyMatrix4(_m);
    const c = new T.Color(color), n = geo.attributes.position.count, col = new Float32Array(n * 3);
    const k = mat === 'glow' ? 2.6 : 1;
    for (let i = 0; i < n; i++) { col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k; }
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const key = g + '|' + mat; (this.parts[key] || (this.parts[key] = [])).push(geo);
    return this;
  }
  box(w, h, d, mat, color, o) { return this.add(new T.BoxGeometry(w, h, d), mat, color, o); }
  cyl(rt, rb, h, mat, color, o, seg = 12) { return this.add(new T.CylinderGeometry(rt, rb, h, seg), mat, color, o); }
  sph(r, mat, color, o, ws = 12, hs = 8) { return this.add(new T.SphereGeometry(r, ws, hs), mat, color, o); }
  tor(r, t, mat, color, o, seg = 16) { return this.add(new T.TorusGeometry(r, t, 6, seg), mat, color, o); }
  wheel(r, w, x, y, z, g = 'base') { this.cyl(r, r, w, 'std', 0x1d1b19, { p: [x, y, z], r: [Math.PI / 2, 0, 0], g }, 14); this.cyl(r * 0.55, r * 0.55, w * 1.04, 'met', 0x9a958c, { p: [x, y, z], r: [Math.PI / 2, 0, 0], g }, 10); return this; }
  build() {
    const out = {};
    for (const key in this.parts) {
      const [g, mat] = key.split('|');
      (out[g] || (out[g] = {}))[mat] = mergeGeos(this.parts[key]);
    }
    return out;
  }
}
export function mergeGeos(list) {
  let nv = 0, ni = 0;
  for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  let ov = 0, oi = 0;
  for (const g of list) {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array.subarray(0, n * 3), ov * 3);
    if (!g.attributes.normal) g.computeVertexNormals();
    nor.set(g.attributes.normal.array.subarray(0, n * 3), ov * 3);
    col.set(g.attributes.color.array.subarray(0, n * 3), ov * 3);
    if (g.index) { const I = g.index.array; for (let i = 0; i < I.length; i++) idx[oi++] = I[i] + ov; }
    else for (let i = 0; i < n; i++) idx[oi++] = i + ov;
    ov += n; g.dispose();
  }
  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.BufferAttribute(pos, 3));
  out.setAttribute('normal', new T.BufferAttribute(nor, 3));
  out.setAttribute('color', new T.BufferAttribute(col, 3));
  out.setIndex(new T.BufferAttribute(idx, 1));
  out.computeBoundingSphere();
  return out;
}

// ---------- shared palette ----------
const C = {
  skin: 0xb07a55, denim: 0x2f3b4f, boot: 0x2a221c, hat: 0xf2efe6, rust: 0x8a4b2a, rust2: 0xa36a3d, steel: 0x8b8f93, dark: 0x2a2c2f,
  sand: 0xc9b48a, wood: 0x8b6a45, wood2: 0x6e5236, canvas: 0xb9a57d, olive: 0x6b6a3e, yellow: 0xd9a92c, conc: 0xb8b2a6, tire: 0x1d1b19,
  white: 0xeef1f4, white2: 0xd6dbe1, grey: 0x9aa3ad, glowB: 0x56d6ff, glowG: 0x7dffc8, glowW: 0xffc77a, glass: 0x1f3a52, gold: 0xd8b25a, glowR: 0xff5a3a,
};

// ---------- units ----------
function human(k, { vest, pants = C.denim, hat = C.hat, scale = 1 }) {
  const s = scale;
  k.box(0.22 * s, 0.8 * s, 0.24 * s, 'std', pants, { p: [0, 0.4 * s, -0.14 * s] }).box(0.22 * s, 0.8 * s, 0.24 * s, 'std', pants, { p: [0, 0.4 * s, 0.14 * s] });
  k.box(0.32 * s, 0.12 * s, 0.24 * s, 'std', C.boot, { p: [0.04 * s, 0.06 * s, -0.14 * s] }).box(0.32 * s, 0.12 * s, 0.24 * s, 'std', C.boot, { p: [0.04 * s, 0.06 * s, 0.14 * s] });
  k.box(0.36 * s, 0.7 * s, 0.6 * s, 'team', vest, { p: [0, 1.15 * s, 0] });
  k.box(0.16 * s, 0.62 * s, 0.16 * s, 'std', pants, { p: [0.1 * s, 1.15 * s, -0.38 * s], r: [0, 0, -0.5] }).box(0.16 * s, 0.62 * s, 0.16 * s, 'std', pants, { p: [0.18 * s, 1.15 * s, 0.38 * s], r: [0, 0, -0.9] });
  k.sph(0.17 * s, 'std', C.skin, { p: [0, 1.66 * s, 0] }, 10, 8);
  k.cyl(0.2 * s, 0.24 * s, 0.14 * s, 'std', hat, { p: [0, 1.8 * s, 0] }, 10); k.cyl(0.3 * s, 0.3 * s, 0.03 * s, 'std', hat, { p: [0.04 * s, 1.74 * s, 0] }, 12);
}
function bot(k, { body = C.white, accent = C.glowB, scale = 1, bulky = false }) {
  const s = scale, w = bulky ? 1.35 : 1;
  k.box(0.2 * s, 0.85 * s, 0.2 * s, 'met', C.grey, { p: [0, 0.45 * s, -0.15 * s] }).box(0.2 * s, 0.85 * s, 0.2 * s, 'met', C.grey, { p: [0, 0.45 * s, 0.15 * s] });
  k.box(0.34 * s, 0.14 * s, 0.26 * s, 'std', body, { p: [0.05 * s, 0.07 * s, -0.15 * s] }).box(0.34 * s, 0.14 * s, 0.26 * s, 'std', body, { p: [0.05 * s, 0.07 * s, 0.15 * s] });
  k.sph(0.38 * s * w, 'std', body, { p: [0, 1.2 * s, 0], s: [0.8, 1.05, 1] }, 14, 10);
  k.box(0.1 * s, 0.3 * s, 0.62 * s * w, 'team', 0xffffff, { p: [0, 1.32 * s, 0] });
  k.sph(0.2 * s, 'std', body, { p: [0.02 * s, 1.74 * s, 0], s: [1, 0.85, 1] }, 12, 8);
  k.box(0.06 * s, 0.07 * s, 0.3 * s, 'glow', accent, { p: [0.18 * s, 1.76 * s, 0] });
  k.box(0.12 * s, 0.55 * s, 0.12 * s, 'met', C.grey, { p: [0.12 * s, 1.1 * s, -0.4 * s * w], r: [0, 0, -0.6] }).box(0.12 * s, 0.55 * s, 0.12 * s, 'met', C.grey, { p: [0.18 * s, 1.1 * s, 0.4 * s * w], r: [0, 0, -0.9] });
}
function tracks(k, L, W, h, z, g = 'base') {
  for (const sgn of [-1, 1]) {
    k.box(L, h, W, 'std', C.tire, { p: [0, h / 2 + 0.05, sgn * z], g });
    for (let i = 0; i < 4; i++) k.cyl(h * 0.42, h * 0.42, W * 1.05, 'met', 0x55524c, { p: [-L / 2 + L * (i + 0.5) / 4, h * 0.45, sgn * z], r: [Math.PI / 2, 0, 0], g }, 10);
  }
}
function hoverPads(k, L, W) {
  for (const [x, z] of [[L / 3, W / 2], [-L / 3, W / 2], [L / 3, -W / 2], [-L / 3, -W / 2]]) {
    k.cyl(0.38, 0.45, 0.2, 'met', C.grey, { p: [x, 0.45, z] }, 14); k.cyl(0.3, 0.3, 0.05, 'glow', C.glowB, { p: [x, 0.33, z] }, 14);
  }
}

// forward is +x. returns { base:{mat:geo}, turret?:{...}, turretY, scale }
export const UNIT_MODELS = {
  lineman(k) { human(k, { vest: 0xffffff, hat: C.hat }); k.box(1.0, 0.1, 0.08, 'met', C.dark, { p: [0.42, 1.2, 0.3] }); k.box(0.1, 0.5, 0.1, 'met', C.steel, { p: [-0.25, 1.0, 0.33] }); return { s: 1.25 }; },
  pipefitter(k) { human(k, { vest: 0xffffff, hat: 0xe2c14a }); k.cyl(0.13, 0.13, 1.5, 'met', C.olive, { p: [0.05, 1.55, -0.3], r: [0, 0, Math.PI / 2 - 0.08] }); k.box(0.3, 0.5, 0.5, 'std', C.olive, { p: [-0.3, 1.1, 0] }); return { s: 1.25 }; },
  buggy(k) {
    k.box(2.6, 0.35, 1.3, 'team', 0xffffff, { p: [0, 0.75, 0] }); k.box(0.9, 0.3, 1.2, 'std', C.rust2, { p: [1.1, 0.75, 0], r: [0, 0, -0.25] });
    for (const z of [-0.55, 0.55]) { k.box(1.6, 0.08, 0.08, 'met', C.dark, { p: [0, 1.6, z] }); k.box(0.08, 0.9, 0.08, 'met', C.dark, { p: [0.75, 1.2, z], r: [0, 0, -0.4] }); k.box(0.08, 0.9, 0.08, 'met', C.dark, { p: [-0.75, 1.2, z], r: [0, 0, 0.3] }); }
    k.box(0.5, 0.3, 0.5, 'std', C.canvas, { p: [0.2, 1.05, 0] });
    for (const [x, z] of [[0.95, 0.85], [-0.95, 0.85], [0.95, -0.85], [-0.95, -0.85]]) k.wheel(0.5, 0.4, x, 0.5, z);
    k.box(0.3, 0.3, 0.3, 'met', C.dark, { g: 'turret', p: [0, 0, 0] }); k.box(0.9, 0.08, 0.08, 'met', C.dark, { g: 'turret', p: [0.5, 0.05, 0] });
    return { ty: 1.75, tx: -0.6, s: 1.15 };
  },
  jack(k) {
    tracks(k, 3.8, 0.7, 0.8, 1.05); k.box(3.6, 0.8, 1.6, 'std', C.yellow, { p: [0, 1.0, 0] }); k.box(1.0, 0.5, 1.5, 'std', C.yellow, { p: [1.6, 0.9, 0], r: [0, 0, -0.5] });
    k.box(3.6, 0.12, 2.5, 'std', C.rust, { p: [0, 1.35, 0] });
    k.box(1.8, 0.7, 1.6, 'team', 0xffffff, { g: 'turret', p: [0, 0.35, 0] }); k.box(1.0, 0.6, 1.3, 'std', C.rust, { g: 'turret', p: [-1.1, 0.35, 0] });
    k.cyl(0.13, 0.16, 2.6, 'met', C.dark, { g: 'turret', p: [2.0, 0.45, 0], r: [0, 0, Math.PI / 2] }); k.cyl(0.2, 0.2, 0.4, 'met', C.dark, { g: 'turret', p: [3.2, 0.45, 0], r: [0, 0, Math.PI / 2] });
    k.cyl(0.3, 0.3, 0.2, 'met', C.steel, { g: 'turret', p: [-0.3, 0.8, 0.4] });
    return { ty: 1.4, tx: -0.2, s: 1.15 };
  },
  rig(k) {
    for (const [x, z] of [[1.4, 0.95], [-0.4, 0.95], [-1.3, 0.95], [1.4, -0.95], [-0.4, -0.95], [-1.3, -0.95]]) k.wheel(0.5, 0.45, x, 0.5, z);
    k.box(3.8, 0.3, 1.7, 'std', C.dark, { p: [0, 0.75, 0] }); k.box(1.1, 1.1, 1.8, 'std', C.rust2, { p: [1.4, 1.4, 0] }); k.box(0.1, 0.5, 1.5, 'std', C.glass, { p: [1.96, 1.6, 0] });
    k.cyl(0.85, 0.85, 2.4, 'team', 0xffffff, { p: [-0.6, 1.65, 0], r: [0, 0, Math.PI / 2] }, 16);
    k.cyl(0.3, 0.3, 0.5, 'met', C.steel, { g: 'turret' }); k.cyl(0.09, 0.14, 1.8, 'met', C.steel, { g: 'turret', p: [0.9, 0.15, 0], r: [0, 0, Math.PI / 2 - 0.15] });
    return { ty: 2.55, tx: -0.4, s: 1.1 };
  },
  mortar(k) {
    tracks(k, 3.2, 0.6, 0.7, 0.95); k.box(3.0, 0.7, 1.4, 'std', C.olive, { p: [0, 0.95, 0] }); k.box(2.6, 0.15, 2.0, 'team', 0xffffff, { p: [0, 1.32, 0] });
    for (const [x, z] of [[1.3, 1.3], [-1.3, 1.3], [1.3, -1.3], [-1.3, -1.3]]) k.box(0.15, 0.9, 0.15, 'met', C.dark, { p: [x, 0.8, z], r: [z > 0 ? 0.5 : -0.5, 0, 0] });
    k.cyl(0.5, 0.6, 0.4, 'met', C.dark, { g: 'turret' }); k.cyl(0.25, 0.3, 2.2, 'met', C.dark, { g: 'turret', p: [0.5, 0.9, 0], r: [0, 0, -0.75] });
    return { ty: 1.5, tx: -0.5, s: 1.1 };
  },
  truck(k) {
    for (const [x, z] of [[1.6, 1.0], [-0.6, 1.0], [-1.6, 1.0], [1.6, -1.0], [-0.6, -1.0], [-1.6, -1.0]]) k.wheel(0.55, 0.5, x, 0.55, z);
    k.box(4.4, 0.35, 1.9, 'std', C.dark, { p: [0, 0.85, 0] }); k.box(1.2, 1.3, 2.0, 'team', 0xffffff, { p: [1.7, 1.6, 0] }); k.box(0.1, 0.55, 1.7, 'std', C.glass, { p: [2.31, 1.85, 0] });
    k.cyl(0.95, 0.95, 2.9, 'met', 0xb9bcbd, { p: [-0.6, 1.9, 0], r: [0, 0, Math.PI / 2] }, 18);
    for (const x of [-1.6, -0.6, 0.4]) k.cyl(0.98, 0.98, 0.12, 'std', C.rust, { p: [x, 1.9, 0], r: [0, 0, Math.PI / 2] }, 18);
    k.cyl(0.35, 0.35, 0.3, 'met', C.steel, { p: [-0.6, 2.95, 0] });
    return { s: 1.1 };
  },
  pallet(k) {
    for (const [x, z] of [[0.7, 0.75], [-0.8, 0.75], [0.7, -0.75], [-0.8, -0.75]]) k.wheel(0.42, 0.35, x, 0.42, z);
    k.box(2.0, 0.9, 1.4, 'std', C.yellow, { p: [-0.1, 0.95, 0] }); k.box(0.6, 0.5, 1.42, 'std', 0x222222, { p: [-0.8, 1.15, 0] });
    for (let i = 0; i < 6; i++) k.box(0.05, 0.12, 1.44, 'std', i % 2 ? C.dark : C.yellow, { p: [-0.75 + i * 0.1, 0.55, 0] });
    k.box(0.12, 2.6, 0.12, 'met', C.steel, { p: [1.0, 1.7, 0.45] }).box(0.12, 2.6, 0.12, 'met', C.steel, { p: [1.0, 1.7, -0.45] }).box(0.1, 0.12, 1.0, 'met', C.steel, { p: [1.0, 2.95, 0] });
    k.box(1.1, 0.08, 0.18, 'met', C.dark, { p: [1.55, 0.5, 0.35] }).box(1.1, 0.08, 0.18, 'met', C.dark, { p: [1.55, 0.5, -0.35] });
    k.cyl(0.05, 0.05, 0.8, 'met', C.dark, { p: [-0.2, 1.75, 0] });
    k.sph(0.48, 'team', 0xffffff, { p: [-0.2, 2.25, 0], s: [0.9, 0.8, 1.05] }, 14, 10);
    k.sph(0.12, 'glow', 0x9fffd8, { p: [0.18, 2.3, 0.17] }, 8, 6).sph(0.12, 'glow', 0x9fffd8, { p: [0.18, 2.3, -0.17] }, 8, 6);
    k.box(0.04, 0.3, 0.04, 'met', C.dark, { p: [-0.25, 2.75, 0.2], r: [0.3, 0, 0] }); k.sph(0.07, 'glow', C.glowR, { p: [-0.25, 2.92, 0.25] }, 6, 4);
    return { s: 1.2 };
  },
  courtesy(k) { bot(k, {}); k.box(0.9, 0.12, 0.12, 'std', C.white2, { p: [0.45, 1.2, 0.35] }); k.box(0.1, 0.06, 0.06, 'glow', C.glowB, { p: [0.92, 1.2, 0.35] }); return { s: 1.25 }; },
  arbiter(k) { bot(k, { bulky: true, scale: 1.05 }); k.cyl(0.2, 0.26, 1.2, 'std', C.white2, { p: [0.45, 1.2, 0.55], r: [0, 0, Math.PI / 2] }); k.tor(0.22, 0.05, 'glow', 0x9fb4ff, { p: [1.0, 1.2, 0.55], r: [0, Math.PI / 2, 0] }); return { s: 1.3 }; },
  drone(k) {
    k.sph(0.6, 'std', C.white, { p: [0, 1.6, 0], s: [1.3, 0.6, 1] }, 16, 10); k.box(0.3, 0.12, 0.7, 'team', 0xffffff, { p: [0, 1.85, 0] });
    for (const [x, z] of [[0.8, 0.8], [-0.8, 0.8], [0.8, -0.8], [-0.8, -0.8]]) { k.box(Math.hypot(x, z) * 0.9, 0.08, 0.1, 'met', C.grey, { p: [x / 2, 1.6, z / 2], r: [0, -Math.atan2(z, x), 0] }); k.tor(0.42, 0.05, 'std', C.white2, { p: [x, 1.65, z], r: [Math.PI / 2, 0, 0] }); k.cyl(0.36, 0.36, 0.02, 'glow', 0x2a6c86, { p: [x, 1.65, z] }, 14); }
    k.sph(0.18, 'glow', C.glowB, { p: [0.55, 1.45, 0] }, 8, 6);
    return { s: 1.1 };
  },
  sentinel(k) {
    hoverPads(k, 3.2, 2.0);
    const sh = new T.Shape(); sh.moveTo(-1.8, -0.2); sh.lineTo(1.9, -0.2); sh.lineTo(1.5, 0.45); sh.lineTo(-1.6, 0.55); sh.lineTo(-1.8, -0.2);
    k.add(new T.ExtrudeGeometry(sh, { depth: 2.1, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 }), 'std', C.white, { p: [0, 0.95, -1.05] });
    k.box(3.2, 0.06, 0.08, 'glow', C.glowB, { p: [0, 1.05, 1.17] }).box(3.2, 0.06, 0.08, 'glow', C.glowB, { p: [0, 1.05, -1.17] });
    k.sph(0.85, 'team', 0xffffff, { g: 'turret', p: [0, 0.2, 0], s: [1.3, 0.55, 1] }, 16, 10);
    for (const z of [-0.3, 0.3]) { k.box(1.9, 0.16, 0.16, 'std', C.white2, { g: 'turret', p: [1.2, 0.25, z] }); k.box(0.12, 0.12, 0.12, 'glow', C.glowB, { g: 'turret', p: [2.15, 0.25, z] }); }
    return { ty: 1.65, tx: -0.3, s: 1.1 };
  },
  mender(k) {
    k.sph(0.7, 'std', C.white, { p: [0, 1.8, 0], s: [1, 0.7, 1] }, 16, 10); k.tor(1.0, 0.08, 'team', 0xffffff, { p: [0, 1.8, 0], r: [Math.PI / 2, 0, 0] }, 24);
    k.box(0.12, 0.5, 0.12, 'glow', C.glowG, { p: [0, 2.3, 0] }).box(0.12, 0.12, 0.5, 'glow', C.glowG, { p: [0, 2.3, 0] });
    k.cyl(0.4, 0.2, 0.3, 'glow', 0x2d8a6a, { p: [0, 1.25, 0] }, 14);
    return { s: 1.1 };
  },
  heatsink(k) {
    k.box(2.2, 0.8, 1.6, 'std', C.white, { p: [0, 2.0, 0] }); k.box(2.0, 0.12, 1.4, 'team', 0xffffff, { p: [0, 2.45, 0] });
    for (const [x, z] of [[0.9, 0.9], [-0.9, 0.9], [0.9, -0.9], [-0.9, -0.9]]) { k.box(0.2, 1.4, 0.2, 'met', C.grey, { p: [x * 1.2, 1.1, z * 1.2], r: [z > 0 ? -0.35 : 0.35, 0, x > 0 ? 0.3 : -0.3] }); k.box(0.4, 0.15, 0.4, 'std', C.white2, { p: [x * 1.45, 0.1, z * 1.45] }); }
    for (let i = 0; i < 5; i++) k.box(0.06, 0.5, 1.4, 'met', C.grey, { p: [-0.9 + i * 0.12, 2.6, 0] });
    k.cyl(0.4, 0.5, 0.4, 'std', C.white2, { g: 'turret' }); k.cyl(0.22, 0.28, 1.8, 'std', C.white, { g: 'turret', p: [0.5, 0.7, 0], r: [0, 0, -0.85] }); k.tor(0.26, 0.05, 'glow', 0xff9a5a, { g: 'turret', p: [1.15, 1.25, 0], r: [0, Math.PI / 2 - 0.85, 0] });
    return { ty: 2.7, tx: 0.3, s: 1.1 };
  },
  tanker(k) {
    hoverPads(k, 3.6, 2.0);
    k.box(4.0, 0.4, 2.0, 'std', C.white2, { p: [0, 0.85, 0] }); k.box(1.0, 1.0, 1.9, 'team', 0xffffff, { p: [1.6, 1.5, 0] }); k.box(0.1, 0.4, 1.6, 'glow', C.glowB, { p: [2.11, 1.65, 0] });
    k.add(new T.CapsuleGeometry(0.85, 1.9, 6, 16), 'std', C.white, { p: [-0.5, 1.9, 0], r: [0, 0, Math.PI / 2] });
    k.box(2.6, 0.06, 0.06, 'glow', C.glowB, { p: [-0.5, 1.9, 0.87] }).box(2.6, 0.06, 0.06, 'glow', C.glowB, { p: [-0.5, 1.9, -0.87] });
    return { s: 1.1 };
  },
  concierge(k) {
    bot(k, { body: 0xf6f2ea, scale: 1.25, accent: 0xffd27c });
    k.tor(0.42, 0.05, 'glow', 0xffd27c, { p: [-0.05, 2.7, 0], r: [Math.PI / 2, 0, 0] }, 24);
    k.cyl(0.35, 0.65, 1.0, 'std', C.gold, { p: [0, 0.9, 0] }, 14);
    k.box(0.6, 0.12, 0.12, 'std', C.gold, { p: [0.4, 1.5, 0.45] });
    return { s: 1.25 };
  },
};

// ---------- buildings (size in cells; 1 cell = 2 m) ----------
function plinth(k, w, col = C.conc) { k.box(w, 1.2, w, 'std', col, { p: [0, -0.4, 0] }); }
function lights(k, x0, x1, y, z, n, col = C.glowW) { for (let i = 0; i <= n; i++) k.sph(0.09, 'glow', col, { p: [x0 + (x1 - x0) * i / n, y - Math.sin(i / n * Math.PI) * 0.4, z] }, 6, 4); }
function ribs(k, w, h, d, x, y, z, n, col) { for (let i = 0; i < n; i++) k.box(0.06, h, d + 0.04, 'met', col, { p: [x - w / 2 + w * (i + 0.5) / n, y, z] }); }

export const BUILDING_MODELS = {
  union: {
    hq(k) {
      plinth(k, 7.8);
      k.box(6.8, 3.4, 5.0, 'met', 0x9c8f7c, { p: [0.4, 1.7, 0.2] }); ribs(k, 6.8, 3.4, 5.0, 0.4, 1.7, 0.2, 18, 0x7d7262);
      const roof = new T.CylinderGeometry(2.7, 2.7, 7.0, 3, 1); k.add(roof, 'met', C.rust, { p: [0.4, 3.75, 0.2], r: [0, 0, Math.PI / 2], s: [1, 1, 0.55] });
      k.box(2.2, 2.2, 0.1, 'std', C.dark, { p: [0.4, 1.1, 2.72] });
      k.box(2.4, 1.3, 0.08, 'team', 0xffffff, { p: [0.4, 3.0, 2.75] });
      // water tower
      for (const [x, z] of [[-2.9, -2.9], [-1.7, -2.9], [-2.9, -1.7], [-1.7, -1.7]]) k.box(0.15, 4.4, 0.15, 'std', C.wood, { p: [x, 2.2, z] });
      k.cyl(1.0, 1.0, 1.6, 'std', C.wood2, { p: [-2.3, 5.1, -2.3] }, 14); k.cyl(0.1, 1.15, 0.6, 'std', C.rust, { p: [-2.3, 6.2, -2.3] }, 14);
      k.cyl(0.05, 0.05, 6.5, 'met', C.steel, { p: [3.4, 3.2, 3.2] }); k.box(0.05, 0.9, 1.3, 'team', 0xffffff, { p: [3.4, 6.0, 3.85] });
      lights(k, -2.8, 3.6, 3.4, 2.85, 10);
      return { s: 1 };
    },
    power(k) {
      plinth(k, 3.8);
      k.box(3.0, 1.6, 1.8, 'std', 0x4f6b4a, { p: [0, 0.8, 0.4] }); ribs(k, 3.0, 1.6, 1.8, 0, 0.8, 0.4, 8, 0x3e563b);
      k.box(3.0, 0.15, 0.9, 'team', 0xffffff, { p: [0, 1.65, -0.3] });
      k.cyl(0.14, 0.14, 1.6, 'met', C.dark, { p: [1.0, 2.2, 0.0] }); k.cyl(0.14, 0.14, 1.6, 'met', C.dark, { p: [0.4, 2.2, 0.0] });
      k.cyl(0.55, 0.55, 2.4, 'std', C.rust2, { p: [-0.4, 0.55, -1.2], r: [0, 0, Math.PI / 2] }, 14);
      k.box(0.25, 0.25, 0.05, 'glow', 0x9dff6a, { p: [-1.2, 1.2, 1.32] });
      return {};
    },
    refinery(k) {
      plinth(k, 5.8);
      k.box(2.4, 2.2, 2.4, 'met', 0x9c8f7c, { p: [-1.4, 1.1, -1.2] }); ribs(k, 2.4, 2.2, 2.4, -1.4, 1.1, -1.2, 8, 0x7d7262);
      k.box(2.6, 0.12, 2.6, 'met', C.rust, { p: [-1.4, 2.25, -1.2], r: [0.1, 0, 0] });
      k.cyl(1.4, 1.4, 2.8, 'team', 0xffffff, { p: [1.3, 1.4, -0.9] }, 20); k.cyl(1.45, 1.45, 0.15, 'met', C.steel, { p: [1.3, 2.85, -0.9] }, 20);
      k.cyl(0.18, 0.18, 4.4, 'met', C.steel, { p: [0, 0.4, 1.6], r: [0, 0, Math.PI / 2] }); k.cyl(0.18, 0.18, 1.6, 'met', C.steel, { p: [-2.1, 0.9, 1.6] });
      k.box(0.2, 1.8, 0.2, 'met', C.dark, { p: [1.8, 0.9, 1.8] }); k.box(2.0, 0.25, 0.3, 'std', C.yellow, { p: [1.8, 1.9, 1.8], r: [0, 0, 0.25] }); k.box(0.5, 0.6, 0.4, 'std', C.dark, { p: [0.95, 2.1, 1.8] });
      k.cyl(0.6, 0.6, 0.05, 'glow', 0x3fb8ff, { p: [0, 0.22, 2.4] }, 16);
      return {};
    },
    barracks(k) {
      plinth(k, 5.8);
      const tent = new T.CylinderGeometry(2.4, 2.4, 4.6, 12, 1, false, 0, Math.PI); k.add(tent, 'std', C.canvas, { p: [0, 0.3, 0], r: [Math.PI / 2, Math.PI / 2, 0], s: [1, 1, 1] });
      k.box(4.7, 0.6, 0.1, 'team', 0xffffff, { p: [0, 1.6, 2.25] });
      k.box(1.2, 1.6, 0.1, 'std', C.dark, { p: [0, 0.8, 2.32] });
      for (const [x, z] of [[2.4, 2.2], [2.0, 2.4], [-2.4, 2.3]]) k.box(0.7, 0.6, 0.7, 'std', C.wood, { p: [x, 0.3, z], r: [0, x, 0] });
      lights(k, -2.2, 2.2, 2.6, 2.4, 8);
      return {};
    },
    factory(k) {
      plinth(k, 7.8);
      k.box(7.0, 0.3, 6.0, 'met', C.rust, { p: [0, 4.0, -0.2] });
      for (const [x, z] of [[-3.3, -3], [3.3, -3], [-3.3, 2.6], [3.3, 2.6], [0, 2.6], [0, -3]]) k.box(0.3, 4.0, 0.3, 'met', C.dark, { p: [x, 2.0, z] });
      k.box(7.0, 3.6, 0.2, 'met', 0x9c8f7c, { p: [0, 1.8, -3.1] }); ribs(k, 7.0, 3.6, 0.2, 0, 1.8, -3.1, 20, 0x7d7262);
      k.box(7.2, 0.7, 0.12, 'team', 0xffffff, { p: [0, 3.6, 2.8] });
      k.box(2.2, 0.15, 1.0, 'std', C.yellow, { p: [-1.6, 0.9, 0] }); k.box(0.2, 0.9, 0.2, 'met', C.steel, { p: [-1.6, 0.45, 0] });
      for (let i = 0; i < 5; i++) k.tor(0.38, 0.16, 'std', C.tire, { p: [2.8, 0.18 + i * 0.3, -2.2], r: [Math.PI / 2, 0, 0] });
      lights(k, -3.3, 3.3, 3.9, 2.9, 12);
      return {};
    },
    tower(k) {
      plinth(k, 3.8);
      for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) k.box(0.22, 4.8, 0.22, 'std', C.wood, { p: [x * 0.85, 2.4, z * 0.85], r: [z * 0.06, 0, -x * 0.06] });
      k.box(2.8, 0.25, 2.8, 'std', C.wood2, { p: [0, 4.7, 0] });
      for (const [x, z, r] of [[0, 1.3, 0], [0, -1.3, 0], [1.3, 0, 1], [-1.3, 0, 1]]) k.box(2.6, 0.7, 0.4, 'std', C.canvas, { p: [x, 5.15, z], r: [0, r * Math.PI / 2, 0] });
      k.box(2.2, 0.12, 2.2, 'team', 0xffffff, { p: [0, 6.5, 0] }); k.box(0.1, 1.4, 0.1, 'std', C.wood, { p: [1, 5.8, 1] }).box(0.1, 1.4, 0.1, 'std', C.wood, { p: [-1, 5.8, -1] });
      k.box(0.5, 0.4, 0.4, 'met', C.dark, { g: 'turret' }); k.box(1.2, 0.1, 0.1, 'met', C.dark, { g: 'turret', p: [0.7, 0.05, 0] });
      return { ty: 5.4 };
    },
    tech(k) {
      plinth(k, 5.8);
      k.box(5.0, 2.8, 4.0, 'met', 0x8e8a82, { p: [0, 1.4, 0.3] }); ribs(k, 5.0, 2.8, 4.0, 0, 1.4, 0.3, 14, 0x6e6a62);
      for (let i = 0; i < 3; i++) k.box(1.7, 0.9, 4.1, 'met', C.rust, { p: [-1.7 + i * 1.7, 3.1, 0.3], r: [0, 0, 0.45] });
      k.box(0.3, 5.0, 0.3, 'met', C.yellow, { p: [-2.3, 2.5, -2.3] }); k.box(4.0, 0.25, 0.25, 'met', C.yellow, { p: [-0.6, 4.9, -2.3] }); k.cyl(0.03, 0.03, 2.0, 'met', C.dark, { p: [1.2, 3.9, -2.3] });
      k.box(2.0, 0.5, 0.1, 'team', 0xffffff, { p: [0, 2.5, 2.33] }); k.box(1.6, 1.8, 0.1, 'glow', 0xffa860, { p: [0, 0.9, 2.31], s: [1, 1, 1] });
      return {};
    },
    crate(k) { k.box(1.7, 1.4, 1.7, 'std', C.wood, { p: [0, 0.7, 0] }); k.box(1.74, 0.12, 1.74, 'std', C.wood2, { p: [0, 0.4, 0] }); k.box(1.2, 0.9, 1.2, 'std', C.wood, { p: [0.1, 1.85, 0], r: [0, 0.3, 0] }); return {}; },
  },
  halcyon: {
    hq(k) {
      plinth(k, 7.8, 0xd5d9de);
      k.box(6.6, 4.4, 5.2, 'std', C.white, { p: [0, 2.2, 0] }); k.box(6.7, 0.2, 5.3, 'std', C.white2, { p: [0, 4.4, 0] });
      for (let i = 0; i < 5; i++) k.box(6.62, 0.06, 0.06, 'glow', C.glowB, { p: [0, 0.7 + i * 0.8, 2.62] });
      k.box(0.06, 4.2, 5.22, 'glass', 0x0, { p: [3.31, 2.2, 0] });
      for (const x of [-2.2, 0, 2.2]) { k.cyl(0.8, 0.8, 0.6, 'met', C.grey, { p: [x, 4.8, -1.2] }, 16); k.cyl(0.7, 0.7, 0.04, 'met', C.dark, { p: [x, 5.11, -1.2] }, 16); }
      k.tor(1.1, 0.12, 'glow', C.glowB, { p: [0, 2.6, 2.66] }, 28); k.box(0.1, 1.4, 2.6, 'team', 0xffffff, { p: [-3.31, 2.6, 0] });
      k.box(2.0, 0.08, 0.6, 'team', 0xffffff, { p: [0, 4.55, 1.8] });
      return {};
    },
    power(k) {
      plinth(k, 3.8, 0xd5d9de);
      for (const x of [-0.9, 0.9]) for (const z of [-0.9, 0.9]) {
        k.box(0.1, 0.8, 0.1, 'met', C.grey, { p: [x, 0.4, z] });
        k.box(1.6, 0.06, 1.6, 'glass', 0x0, { p: [x, 0.85, z], r: [0, 0, 0.45] }); k.box(1.62, 0.04, 0.05, 'met', C.white, { p: [x, 0.89, z + 0.78], r: [0, 0, 0.45] });
      }
      k.box(0.5, 0.5, 0.5, 'team', 0xffffff, { p: [0, 0.25, 0] }); k.box(0.1, 0.1, 0.1, 'glow', C.glowB, { p: [0, 0.55, 0] });
      return {};
    },
    refinery(k) {
      plinth(k, 5.8, 0xd5d9de);
      k.sph(1.6, 'std', C.white, { p: [-1.0, 0.6, -0.9], s: [1, 0.9, 1] }, 20, 12); k.sph(1.2, 'std', C.white, { p: [1.4, 0.4, -1.3], s: [1, 0.9, 1] }, 18, 10);
      k.tor(1.62, 0.07, 'glow', C.glowB, { p: [-1.0, 0.8, -0.9], r: [Math.PI / 2, 0, 0] }, 30);
      k.box(4.6, 1.2, 1.4, 'std', C.white2, { p: [0, 0.6, 1.6] }); k.box(4.6, 0.08, 0.08, 'glow', C.glowB, { p: [0, 1.0, 2.32] });
      k.box(1.2, 0.5, 0.1, 'team', 0xffffff, { p: [-1.5, 0.7, 2.32] });
      k.cyl(0.25, 0.25, 3.0, 'met', C.grey, { p: [1.4, 1.6, 0.3], r: [Math.PI / 2, 0, 0] });
      k.cyl(0.6, 0.6, 0.05, 'glow', 0x3fb8ff, { p: [0, 0.22, 2.6] }, 16);
      return {};
    },
    barracks(k) {
      plinth(k, 5.8, 0xd5d9de);
      k.add(new T.CylinderGeometry(2.3, 2.3, 4.6, 24, 1, false, 0, Math.PI), 'std', C.white, { p: [0, 0.3, 0], r: [Math.PI / 2, Math.PI / 2, 0] });
      k.box(1.6, 1.8, 0.1, 'glow', 0x6fd8ff, { p: [0, 0.9, 2.3] }); k.box(4.62, 0.3, 0.1, 'team', 0xffffff, { p: [0, 2.15, 2.0] });
      for (let i = -2; i <= 2; i++) k.box(0.04, 0.04, 4.62, 'glow', C.glowB, { p: [i * 0.9, 0.3 + Math.sqrt(Math.max(0, 5.3 - (i * 0.9) ** 2)), 0] });
      return {};
    },
    factory(k) {
      plinth(k, 7.8, 0xd5d9de);
      k.box(6.8, 4.0, 5.6, 'std', C.white, { p: [0, 2.0, -0.4] }); k.box(4.0, 3.0, 0.1, 'glow', 0x3b7fa0, { p: [0, 1.5, 2.42] });
      k.box(7.0, 0.3, 0.6, 'team', 0xffffff, { p: [0, 4.15, 2.3] });
      for (const x of [-3.2, 3.2]) k.box(0.4, 5.0, 0.4, 'met', C.grey, { p: [x, 2.5, 2.8] }); k.box(7.0, 0.4, 0.4, 'met', C.grey, { p: [0, 5.0, 2.8] });
      for (let i = 0; i < 6; i++) k.box(0.06, 0.06, 5.62, 'glow', C.glowB, { p: [-3 + i * 1.2, 4.02, -0.4] });
      return {};
    },
    tower(k) {
      plinth(k, 3.8, 0xd5d9de);
      k.cyl(0.4, 0.9, 5.0, 'std', C.white, { p: [0, 2.5, 0] }, 16); k.tor(0.7, 0.08, 'team', 0xffffff, { p: [0, 1.2, 0], r: [Math.PI / 2, 0, 0] }, 20);
      k.cyl(0.65, 0.65, 0.3, 'std', C.white2, { p: [0, 5.1, 0] }, 16);
      k.sph(0.45, 'std', C.white, { g: 'turret' }); k.add(new T.OctahedronGeometry(0.32), 'glow', 0x7cf0ff, { g: 'turret', p: [0.5, 0.05, 0], s: [1.6, 0.7, 0.7] });
      return { ty: 5.7 };
    },
    tech(k) {
      plinth(k, 5.8, 0xd5d9de);
      const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new T.Vector2(2.4 - 1.1 * Math.sin(t * Math.PI * 0.85) + t * 0.2, t * 7.5)); }
      k.add(new T.LatheGeometry(pts, 24), 'std', 0xe6e8ea, { p: [0, 0, 0] });
      k.tor(2.15, 0.1, 'team', 0xffffff, { p: [0, 1.0, 0], r: [Math.PI / 2, 0, 0] }, 30); k.tor(1.6, 0.06, 'glow', C.glowB, { p: [0, 7.3, 0], r: [Math.PI / 2, 0, 0] }, 30);
      return { steam: 7.6 };
    },
    crate(k) { return BUILDING_MODELS.union.crate(k); },
  },
};

// ---------- props ----------
function rockGeo(seed, s) {
  const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position;
  let a = seed;
  const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  const map = new Map();
  for (let i = 0; i < p.count; i++) {
    const key = p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3);
    let k = map.get(key); if (k === undefined) { k = 0.75 + rnd() * 0.5; map.set(key, k); }
    p.setXYZ(i, p.getX(i) * k * 1.2, Math.max(-0.3, p.getY(i) * k * 0.8), p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}
export const PROP_MODELS = {
  rock(k) { k.add(rockGeo(3, 1), 'std', 0x9a6b4c, { p: [0, 0.3, 0], s: [1.6, 1.4, 1.5] }); k.add(rockGeo(7, 1), 'std', 0x8a5f43, { p: [1.3, 0.1, 0.6], s: [0.8, 0.7, 0.9] }); return {}; },
  cactus(k) {
    k.cyl(0.28, 0.32, 3.2, 'std', 0x5d7a3c, { p: [0, 1.6, 0] }, 8); k.sph(0.28, 'std', 0x5d7a3c, { p: [0, 3.2, 0] }, 8, 6);
    k.cyl(0.18, 0.18, 0.8, 'std', 0x5d7a3c, { p: [0.45, 1.6, 0], r: [0, 0, Math.PI / 2] }, 8); k.cyl(0.18, 0.18, 1.0, 'std', 0x5d7a3c, { p: [0.8, 2.1, 0] }, 8); k.sph(0.18, 'std', 0x5d7a3c, { p: [0.8, 2.6, 0] }, 8, 6);
    k.cyl(0.16, 0.16, 0.6, 'std', 0x5d7a3c, { p: [-0.4, 2.0, 0], r: [0, 0, Math.PI / 2] }, 8); k.cyl(0.16, 0.16, 0.8, 'std', 0x5d7a3c, { p: [-0.68, 2.4, 0] }, 8);
    return {};
  },
  shrub(k) { for (let i = 0; i < 5; i++) k.sph(0.45 + (i % 3) * 0.12, 'std', i % 2 ? 0x8a8a52 : 0x787a45, { p: [Math.cos(i * 1.3) * 0.5, 0.3, Math.sin(i * 1.3) * 0.5], s: [1, 0.6, 1] }, 7, 5); return {}; },
  pylon(k) {
    for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) k.box(0.14, 12.5, 0.14, 'met', 0x6f7377, { p: [x * 0.6, 6.0, z * 0.6], r: [z * 0.07, 0, -x * 0.07] });
    for (let i = 0; i < 5; i++) { const y = 1.5 + i * 2.3, w = 2.0 - i * 0.28; k.box(w, 0.08, 0.08, 'met', 0x6f7377, { p: [0, y, w / 2] }).box(w, 0.08, 0.08, 'met', 0x6f7377, { p: [0, y, -w / 2] }).box(0.08, 0.08, w, 'met', 0x6f7377, { p: [w / 2, y, 0] }).box(0.08, 0.08, w, 'met', 0x6f7377, { p: [-w / 2, y, 0] }); }
    k.box(0.12, 0.12, 6.0, 'met', 0x6f7377, { p: [0, 11.0, 0] }); k.box(0.12, 0.12, 4.0, 'met', 0x6f7377, { p: [0, 12.4, 0] });
    for (const z of [-2.8, 2.8, -1.8, 1.8]) k.cyl(0.08, 0.08, 0.6, 'std', 0x3b4a52, { p: [0, Math.abs(z) > 2 ? 10.6 : 12.0, z] }, 6);
    return {};
  },
  ruin(k) { k.box(3.0, 1.2, 0.4, 'std', 0xb4ada0, { p: [0, 0.6, 0] }); k.box(0.4, 2.6, 0.4, 'std', 0xa8a194, { p: [1.3, 1.3, 0] }); k.box(1.4, 0.3, 1.6, 'std', 0xa8a194, { p: [-0.6, 0.15, 0.9], r: [0.1, 0.3, 0] }); k.box(0.06, 1.2, 0.06, 'met', C.rust, { p: [-1.2, 1.6, 0] }); return {}; },
  tank(k) { k.cyl(1.8, 1.8, 3.2, 'met', C.rust, { p: [0, 1.6, 0] }, 18); k.cyl(1.85, 1.85, 0.15, 'met', 0x6e3b22, { p: [0, 3.2, 0] }, 18); for (let i = 0; i < 3; i++) k.cyl(1.83, 1.83, 0.08, 'met', 0x6e3b22, { p: [0, 0.8 + i * 0.8, 0] }, 18); return {}; },
  wreck(k) { k.box(3.6, 0.8, 1.7, 'met', 0x7a4a2e, { p: [0, 0.5, 0], r: [0, 0, 0.06] }); k.box(1.8, 0.7, 1.5, 'met', 0x6a3e26, { p: [-0.3, 1.2, 0] }); k.box(0.6, 0.2, 1.5, 'met', 0x40342a, { p: [1.6, 0.25, 0] }); return {}; },
};

export function buildModel(fn) { const k = new Kit(); const meta = fn(k) || {}; return { geos: k.build(), meta }; }
