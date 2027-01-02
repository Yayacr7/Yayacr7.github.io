// Makes the light models of Safe graphics from the ones the game already has: node tools/lite.mjs
//   city_lite.bin      what stands near you      (from city_far.bin, a hand's width of error)
//   city_lite_far.bin  everything further off    (half a metre of error: nobody sees it from there)
//   CIVILIANn_lite.bin the crowd
// Run it again after tools/pack.mjs has made a new city or new people.
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path';
import { MeshoptSimplifier as S, MeshoptEncoder as E } from 'meshoptimizer';
import { ModelFile } from '../src/load.js';
await Promise.all([S.ready, E.ready]);
const A = path.resolve(import.meta.dirname, '../assets'), open = (n) => ModelFile.open(new Uint8Array(fs.readFileSync(`${A}/${n}.bin`)));
const STREAMS = ['pos', 'nor', 'uv', 'joints', 'weights'];

class Pack {
  constructor() { this.blobs = []; this.at = 0; this.book = {}; }
  put(b) { const o = [this.at, b.length]; this.blobs.push(Buffer.from(b)); this.at += b.length; return o; }
  /** One model with fewer triangles: every stream keeps its own form, only the points nobody uses any more go. */
  add(name, file, m, error, flags = ['Prune', 'Permissive']) {
    const n = m.n, q = file.read(m.pos, n, Uint16Array), P = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) P[i * 3 + j] = q[i * 4 + j] / 65535 * m.span + m.lo[j];
    let idx = file.index(m);
    if (error && flags.includes('Permissive') && !m.joints) { // walls: the way a face points and the place of its bricks count as much as its shape, or ledges melt into each other
      const nr = file.read(m.nor, n, Int8Array), uv = file.read(m.uv, n, Float32Array), at = new Float32Array(n * 5); for (let i = 0; i < n; i++) at.set([nr[i * 4] / 127, nr[i * 4 + 1] / 127, nr[i * 4 + 2] / 127, uv[i * 2] * .4, uv[i * 2 + 1] * .4], i * 5);
      const w = error * (name.includes('Tower') ? .05 : name.includes('GlassC') ? .15 : .35); [idx] = S.simplifyWithAttributes(idx, P, 3, at, 5, [w, w, w, w, w], null, 0, error, ['ErrorAbsolute', ...flags]);
    } else if (error) [idx] = S.simplify(idx, P, 3, 0, error, ['ErrorAbsolute', ...flags]);
    idx = new Uint32Array(idx); const [remap, count] = E.reorderMesh(idx, true, true), b = { ...m, n: count, tris: idx.length / 3 }; delete b.morph;
    const pick = ([at, len, size]) => { const d = file.read([at, len, size], n, Uint8Array), o = new Uint8Array(count * size); for (let i = 0; i < n; i++) if ((remap[i] ?? 0xffffffff) !== 0xffffffff) o.set(d.subarray(i * size, i * size + size), remap[i] * size); return [...this.put(E.encodeVertexBuffer(o, count, size)), size]; };
    for (const s of STREAMS) if (m[s]) b[s] = pick(m[s]); if (m.morph) b.morph = m.morph.map(pick);
    b.index = this.put(E.encodeIndexBuffer(new Uint8Array(idx.buffer, idx.byteOffset, idx.byteLength), idx.length, 4)); this.book[name] = b; return b.tris;
  }
  save(file, extra = {}) { const head = Buffer.from(JSON.stringify({ meshes: this.book, ...extra })), len = Buffer.alloc(4); len.writeUInt32LE(head.length); const z = zlib.gzipSync(Buffer.concat([len, head, ...this.blobs]), { level: 9 }); fs.writeFileSync(`${A}/${file}`, z); console.log(file, (z.length / 1e6).toFixed(2), 'MB', Object.values(this.book).reduce((a, b) => a + b.tris, 0), 'triangles'); }
}

const near = await open('city'), far = await open('city_far'), a = new Pack(), b = new Pack();
for (const name of Object.keys(near.meshes)) {
  if (name.startsWith('SM_Skyline')) continue; // the island stands there now
  const f = far.meshes[name] ? far : near, m = f.meshes[name], room = /Flat|Office|Lobby/.test(name), tower = /Tower/.test(name), fill = /Fill/.test(name), house = /WalkupA|StoneB|GlassC/.test(name);
  const big = tower || fill || house || room, small = name === 'SM_Tree' || !/Car|Cab|Bus/.test(name); // a hydrant has nothing to spare
  a.add(name, f, m, tower ? .4 : fill ? .2 : house ? .08 : /MicahFlat/.test(name) ? .005 : room ? .012 : 0);
  b.add(name, f, m, tower ? .9 : fill ? .45 : house ? .35 : room ? .1 : small ? 0 : .06, big ? undefined : []);
}
a.save('city_lite.bin', { world: near.info.world }); b.save('city_lite_far.bin');
for (let i = 1; i < 5; i++) { const f = await open(`CIVILIAN${i}`), p = new Pack(); for (const [n, m] of Object.entries(f.meshes)) if (!/^(lash|wet)/.test(n)) p.add(n, f, m, n.startsWith('hair') ? .006 : .0035, n.startsWith('hair') ? [] : ['Permissive']); const { meshes, ...rest } = f.info; p.save(`CIVILIAN${i}_lite.bin`, rest); }
