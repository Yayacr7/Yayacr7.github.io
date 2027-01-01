// Turns the raw Blender export (unreal/rekindle/Tools/Blender/web_export.py) into small files for the browser.
//   node tools/pack.mjs RAW_DIR
import { MeshoptSimplifier as S, MeshoptEncoder as E } from 'meshoptimizer';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import sharp from 'sharp';

const raw = process.argv[2], out = 'assets', only = process.argv[3];
await Promise.all([S.ready, E.ready]);
fs.mkdirSync(out, { recursive: true });
const TYPES = { float32: Float32Array, uint8: Uint8Array, uint32: Uint32Array, int32: Int32Array };

function load(name, info) {
  const b = fs.readFileSync(path.join(raw, name + '.raw')), d = {};
  for (const [k, [at, type, n]] of Object.entries(info.parts)) {
    const T = TYPES[type]; d[k] = new T(b.buffer.slice(b.byteOffset + at, b.byteOffset + at + n * T.BYTES_PER_ELEMENT));
  }
  return d;
}

/** Fewer triangles, never more than `error` metres away from the full model. */
function simplify(d, error, ratio = 0, { permissive = false, prune = false, weight = .35, lock = null } = {}) {
  const n = d.pos.length / 3, at = new Float32Array(n * 5);
  for (let i = 0; i < n; i++) {
    at.set([d.nor[i * 3], d.nor[i * 3 + 1], d.nor[i * 3 + 2], d.uv[i * 2] * .3, d.uv[i * 2 + 1] * .3], i * 5);
  }
  const flags = ['ErrorAbsolute']; if (permissive) flags.push('Permissive'); if (prune) flags.push('Prune');
  const w = weight * error * 2;
  const [idx] = S.simplifyWithAttributes(d.index, d.pos, 3, at, 5, [w, w, w, w * .5, w * .5], lock, Math.floor(d.index.length * ratio / 3) * 3, error, flags);
  return { ...d, index: idx };
}

/** Drops unused vertices and orders the rest for the graphics card. */
function tidy(d) {
  const idx = new Uint32Array(d.index);
  const [remap, unique] = E.reorderMesh(idx, true, true), n = d.pos.length / 3, r = { index: idx };
  for (const [k, w] of [['pos', 3], ['nor', 3], ['uv', 2], ['mat', 1], ['joints', 4], ['weights', 4], ['thin', 1]]) {
    if (!d[k]) continue;
    const a = r[k] = new d[k].constructor(unique * w);
    for (let i = 0; i < n; i++) if (remap[i] !== 0xffffffff) for (let j = 0; j < w; j++) a[remap[i] * w + j] = d[k][i * w + j];
  }
  if (d.morph) {
    const K = d.morph.length / (n * 3); r.morph = new Float32Array(unique * 3 * K);
    for (let k = 0; k < K; k++) for (let i = 0; i < n; i++) if (remap[i] !== 0xffffffff) for (let j = 0; j < 3; j++) r.morph[(k * unique + remap[i]) * 3 + j] = d.morph[(k * n + i) * 3 + j];
  }
  return r;
}

class Pack {
  constructor() { this.blobs = []; this.at = 0; this.book = {}; }
  put(bytes) { const o = [this.at, bytes.length]; this.blobs.push(Buffer.from(bytes)); this.at += bytes.length; return o; }
  stream(typed, n, size) { return [...this.put(E.encodeVertexBuffer(new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength), n, size)), size]; }
  mesh(name, d) {
    d = tidy(d);
    const n = d.pos.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n * 3; i++) { lo[i % 3] = Math.min(lo[i % 3], d.pos[i]); hi[i % 3] = Math.max(hi[i % 3], d.pos[i]); }
    const span = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2], 1e-3);
    const p = new Uint16Array(n * 4), q = new Int8Array(n * 4);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 3; j++) { p[i * 4 + j] = Math.round((d.pos[i * 3 + j] - lo[j]) / span * 65535); q[i * 4 + j] = Math.round(d.nor[i * 3 + j] * 127); } if (d.thin) q[i * 4 + 3] = d.thin[i];
      p[i * 4 + 3] = d.mat[i];
    }
    const b = this.book[name] = { n, tris: d.index.length / 3, lo, hi, span, pos: this.stream(p, n, 8), nor: this.stream(q, n, 4), uv: this.stream(d.uv, n, 8), index: this.put(E.encodeIndexBuffer(new Uint8Array(d.index.buffer), d.index.length, 4)) };
    if (d.joints) { b.joints = this.stream(d.joints, n, 4); b.weights = this.stream(d.weights, n, 4); }
    if (d.morph) {
      const K = d.morph.length / (n * 3), most = d.morph.reduce((a, v) => Math.max(a, Math.abs(v)), 1e-6), m = new Int16Array(n * 4);
      b.morphScale = most; b.morph = [];
      for (let k = 0; k < K; k++) { m.fill(0); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) m[i * 4 + j] = Math.round(d.morph[(k * n + i) * 3 + j] / most * 2047); b.morph.push(this.stream(m, n, 8)); }
    }
    return b;
  }
  /** Positions only, for walking on and bumping into. */
  shape(name, d) {
    const seen = new Map(), pos = [], idx = [];
    for (let i = 0; i < d.index.length; i += 3) {
      const t = [0, 1, 2].map((k) => {
        const v = d.index[i + k] * 3, key = [0, 1, 2].map((j) => Math.round(d.pos[v + j] * 500)).join();
        if (!seen.has(key)) { seen.set(key, pos.length / 3); pos.push(d.pos[v], d.pos[v + 1], d.pos[v + 2]); }
        return seen.get(key);
      });
      if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) idx.push(...t);
    }
    const n = pos.length / 3;
    this.book[name] = { n, tris: idx.length / 3, pos: this.stream(new Float32Array(pos), n, 12), index: this.put(E.encodeIndexBuffer(new Uint8Array(new Uint32Array(idx).buffer), idx.length, 4)) };
  }
  save(file, extra) {
    const head = Buffer.from(JSON.stringify({ meshes: this.book, ...extra })), len = Buffer.alloc(4); len.writeUInt32LE(head.length);
    const z = zlib.gzipSync(Buffer.concat([len, head, ...this.blobs]), { level: 9 });
    fs.writeFileSync(path.join(out, file), z);
    this.book && console.log(Object.values(this.book).reduce((a, b) => a + b.tris, 0), 'triangles'); console.log(file, (z.length / 1e6).toFixed(2), 'MB');
  }
}

if (only === 'island') { // the rest of Manhattan (Tools/Blender/manhattan.py)
  const { meshes, ...rest } = JSON.parse(fs.readFileSync(path.join(raw, 'island.json'))), pack = new Pack(), blobs = {};
  for (const [name, info] of Object.entries(meshes)) pack.mesh(name, load(name, info));
  for (const n of ['b_at.i16', 'b_is.u8', 't_at.i16', 't_is.u8']) blobs[n.split('.')[0]] = pack.put(fs.readFileSync(path.join(raw, n)));
  pack.save('island.bin', { ...rest, blobs }); await sharp(path.join(raw, 'island.png')).webp({ lossless: true, effort: 6 }).toFile(`${out}/island.webp`); console.log('island.webp', fs.statSync(`${out}/island.webp`).size); process.exit(0);
}
const world = only === 'people' ? null : JSON.parse(fs.readFileSync(path.join(raw, 'world.json')));
if (!only || only === 'city') {
  const book = JSON.parse(fs.readFileSync(path.join(raw, 'city.json'))), pack = new Pack(), small = new Pack(), solid = new Pack();
  for (const [name, info] of Object.entries(book)) {
    const d = load(name, info);
    if (name === 'SM_Street') solid.shape(name, d);
    if (/Skyline|SM_Street$/.test(name)) { const a = pack.mesh(name, d); console.log(name, info.tris, a.tris); continue; }
    const tower = /SM_Tower/.test(name), room = /Flat|Micah/.test(name), near = tower ? .04 : room ? .0018 : /Fill|StoneB|GlassC|WalkupA/.test(name) ? .006 : .004;
    const lods = [simplify(d, near, .03, tower ? { permissive: true, prune: true } : {})];
    if (!room && !tower) lods.push(simplify(d, .05, .01, { permissive: true, prune: true, weight: .15 }));
    if (tower) lods.push(simplify(d, .15, .01, { permissive: true, prune: true, weight: .1 }));
    if (!tower) {
      const big = room || /Fill|StoneB|GlassC|WalkupA|Scaffold|Subway/.test(name);
      const c = big ? simplify(d, room ? .02 : .03, .005, { permissive: true, prune: true, weight: .02 }) : simplify(d, .06, .005, { permissive: true, prune: true, weight: .02 });
      solid.shape(name, c);
    }
    const got = lods.map((l, i) => (i ? small : pack).mesh(name, l).tris);
    console.log(name, info.tris, '->', got.join(' / '));
  }
  pack.save('city.bin', { world });
  small.save('city_far.bin', {});
  solid.save('solid.bin', {});
}
if (!only || only === 'people') {
  // One file and four pictures for each person (unreal/rekindle/Tools/Blender/human/export.py).
  for (const f of fs.readdirSync(raw).filter((f) => /^[A-Z0-9]+\.json$/.test(f) && (!process.argv[4] || f.startsWith(process.argv[4])))) {
    const who = f.slice(0, -5), civ = who.startsWith('CIV'), { meshes, rig, bones } = JSON.parse(fs.readFileSync(path.join(raw, f))), pack = new Pack(), hero = new Pack(), keys = {}, log = [];
    for (const [name, info] of Object.entries(meshes)) {
      const d = load(name, info), kind = name.split('_')[1]; for (let i = 0; i < d.uv.length; i++) d.uv[i] = Math.round(d.uv[i] * 8192) / 8192;
      d.mat = Uint16Array.from(d.mat, (m, i) => m | d.ao[i] << 8);
      const put = (n, r) => { const b = pack.mesh(n, r); if (r.morph) keys[n] = info.keys; log.push(n + ' ' + b.tris); }, plain = () => { const o = { ...d }; delete o.morph; return o; };
      if (kind === 'hairhero') { log.push(kind + ' ' + hero.mesh(kind, d).tris); continue; }
      if (kind === 'body' && who === 'MICAH') log.push('bodyhero ' + hero.mesh('bodyhero', simplify(d, .00022, .02, { weight: .8 })).tris); // seams and panels as real shapes, for close shots
      if (/^(hair|hairfar|lash|wet)$/.test(kind)) { put(kind, d); continue; }
      if (kind === 'cape') { put(kind, simplify(d, .0013, .56, { weight: .3 })); put('capefar', simplify(plain(), .006, .02, { permissive: true, weight: .2 })); continue; }
      let fine = civ ? (kind === 'face' ? .0009 : .0018) : kind === 'face' ? .00016 : .0007, got; do got = simplify(d, fine, .02, { weight: civ ? .4 : .6 }); while (kind === 'face' && !civ && got.index.length / 3 > (who.startsWith('MICAH') ? 25000 : 25600) && (fine *= 1.04)); put(kind, got); // as fine as the budget allows
      if (!civ) put(kind + 'far', simplify(plain(), kind === 'face' ? .0014 : .0035, .02, { permissive: true, weight: .2 }));
    }
    pack.save(`${who}.bin`, { rig, bones, keys }); if (hero.blobs.length) hero.save(`${who}_hero.bin`, {}); console.log(who, log.join(', '));
    for (const tag of ['skin', 'wear']) for (const k of ['C', 'N']) {
      const src = path.join(raw, `${who}_${tag}_${k}.png`), w = (await sharp(src).metadata()).width;
      for (const [size, end] of civ ? [[w, '']] : [[Math.min(w, 2048), ''], [Math.min(w, 2048) / 2, '_s']]) {
        let im = sharp(src); if (size !== w) im = im.resize(size); if (tag === 'wear' || k === 'N') im = im.removeAlpha();
        await im.webp({ quality: k === 'N' ? 88 : 86, alphaQuality: 90, smartSubsample: true }).toFile(`${out}/${who}_${tag}_${k}${end}.webp`);
      }
    }
  }
}
if (!only || only === 'textures') {
  const art = '../../unreal/rekindle/Art/Textures', layers = [...world.layers, 'Paper'];
  for (const [kind, q] of [['C', 82], ['N', 86]]) for (const [size, tag] of [[1024, ''], [512, '_s']]) {
    const strip = await Promise.all(layers.map(async (l, i) => ({ input: await sharp(`${art}/T_${l}_${kind}.jpg`).resize(size, size).toBuffer(), left: (i % 4) * size, top: (i >> 2) * size })));
    const f = `${out}/surfaces_${kind}${tag}.webp`;
    await sharp({ create: { width: size * 4, height: size * Math.ceil(layers.length / 4), channels: 3, background: '#8080ff' } }).composite(strip).webp({ quality: q }).toFile(f);
    console.log(f, (fs.statSync(f).size / 1e6).toFixed(2), 'MB', layers.length);
  }
}
