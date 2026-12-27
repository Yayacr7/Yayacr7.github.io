// Builds assets/nav.bin from the solid city: node tools/nav.mjs
import fs from 'node:fs';
import * as T from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { ModelFile, solidWorld } from '../src/load.js';
import { CELL, NX, NZ, X0, Z0, SLOTS, WAYS, Nav } from '../src/nav.js';

const city = await ModelFile.open(fs.readFileSync('assets/city.bin')), solid = await ModelFile.open(fs.readFileSync('assets/solid.bin'));
const [p, i] = solidWorld(solid, city.info.world.layout), g = new T.BufferGeometry();
g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex(new T.BufferAttribute(i, 1));
console.time('bvh'); const bvh = new MeshBVH(g); console.timeEnd('bvh');
const ray = new T.Ray(new T.Vector3(), new T.Vector3(0, -1, 0)), side = new T.Ray(), R = .24, box = new T.Box3(), eye = new T.Matrix4();
const clear = (x, y, z) => { box.min.set(x - R, y + .42, z - R); box.max.set(x + R, y + 1.75, z + R); return !bvh.intersectsBox(box, eye); };
const first = new Uint32Array(NX * NZ + 1), ys = [];
for (let c = 0; c < NX * NZ; c++) {
  first[c] = ys.length;
  const x = X0 + (c % NX + .5) * CELL, z = Z0 + (Math.floor(c / NX) + .5) * CELL; let top = 62;
  for (let k = 0; k < 40; k++) {
    ray.origin.set(x, top, z); const h = bvh.raycastFirst(ray, T.DoubleSide); if (!h) break;
    const y = h.point.y; top = y - .02;
    if (y < -.5) break;
    if (Math.abs(h.face.normal.y) > .6 && (ys.length === first[c] || ys[ys.length - 1] - y > .3) && clear(x, y, z)) ys.push(y);
  }
}
first[NX * NZ] = ys.length;
const to = new Int32Array(ys.length * SLOTS).fill(-1), used = new Uint8Array(ys.length); let links = 0, lost = 0;
for (let c = 0; c < NX * NZ; c++) for (let a = first[c]; a < first[c + 1]; a++) WAYS.forEach(([dx, dz], k) => {
  const cx = c % NX + dx, cz = Math.floor(c / NX) + dz; if (cx < 0 || cz < 0 || cx >= NX || cz >= NZ) return;
  for (let b = first[cz * NX + cx]; b < first[cz * NX + cx + 1]; b++) {
    if (Math.abs(ys[b] - ys[a]) > (k & 1 ? .62 : .52)) continue;
    // Nothing thin (a pane of glass, a railing) between the two spots.
    const x = X0 + (c % NX + .5) * CELL, z = Z0 + (Math.floor(c / NX) + .5) * CELL, L = Math.hypot(dx, dz) * CELL; let ok = true;
    for (const h of [.62, 1.1, 1.6]) { side.origin.set(x, Math.max(ys[a], ys[b]) + h, z); side.direction.set(dx * CELL / L, 0, dz * CELL / L); const q = bvh.raycastFirst(side, T.DoubleSide); if (q && q.distance < L) ok = false; }
    if (ok) { if (used[a] < SLOTS) { to[a * SLOTS + used[a]++] = b; links++; } else lost++; }
  }
});
const n = ys.length, buf = new ArrayBuffer(4 + (NX * NZ + 1 + n + n * SLOTS) * 4);
new Uint32Array(buf, 0, 1)[0] = n; new Uint32Array(buf, 4, NX * NZ + 1).set(first); new Float32Array(buf, 4 + (NX * NZ + 1) * 4, n).set(ys); new Int32Array(buf, 4 + (NX * NZ + 1 + n) * 4, n * SLOTS).set(to);
const { gzipSync } = await import('node:zlib'), z = gzipSync(Buffer.from(buf), { level: 9 });
fs.writeFileSync('assets/nav.bin', z); console.log(n, 'spots', links, 'links', lost, 'lost', (z.length / 1e6).toFixed(2), 'MB');
const nav = Nav.load(buf), P = city.info.world.places;
const pts = Object.entries(P).map(([k, v]) => [k, [v[0], v[2], -v[1]]]);
for (const [k, a] of pts) console.log(k.padEnd(12), pts.map(([, b]) => { const w = nav.path(a, b, 1e6); return w ? String(w.length).padStart(4) : '   -'; }).join(' '));
