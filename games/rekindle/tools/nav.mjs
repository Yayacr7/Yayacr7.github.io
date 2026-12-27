// Builds assets/nav.bin, the walk map, from the solid city: node tools/nav.mjs
import fs from 'node:fs'; import { gzipSync } from 'node:zlib';
import { generateTiledNavMesh, floodFillNavMesh } from 'navcat/blocks';
import { ModelFile, solidWorld } from '../src/load.js';
import { Nav } from '../src/nav.js';
const city = await ModelFile.open(fs.readFileSync('assets/city.bin')), solid = await ModelFile.open(fs.readFileSync('assets/solid.bin'));
const [p, i] = solidWorld(solid, city.info.world.layout);
// The block and its roofs, not the far towers.
const keep = [], X = 62, Z = 44; for (let t = 0; t < i.length; t += 3) { const v = (a) => [0, 1, 2].map((k) => p[i[t + k] * 3 + a]), x = v(0), z = v(2); if (Math.min(...x) < X && Math.max(...x) > -X && Math.min(...z) < Z && Math.max(...z) > -Z) keep.push(i[t], i[t + 1], i[t + 2]); }
const cs = .11, ch = .06, radius = .28, tile = 96, t0 = Date.now(), R = generateTiledNavMesh({ positions: p, indices: keep }, { cellSize: cs, cellHeight: ch, tileSizeVoxels: tile, tileSizeWorld: tile * cs, walkableRadiusVoxels: Math.ceil(radius / cs), walkableRadiusWorld: radius, walkableClimbVoxels: Math.ceil(.46 / ch), walkableClimbWorld: .46, walkableHeightVoxels: Math.ceil(1.72 / ch), walkableHeightWorld: 1.72, walkableSlopeAngleDegrees: 50, borderSize: Math.ceil(radius / cs) + 3, minRegionArea: 40, mergeRegionArea: 120, maxSimplificationError: 1.1, maxEdgeLength: 70, maxVerticesPerPoly: 5, detailSampleDistance: 6 * cs, detailSampleMaxError: ch * 2 });
const m = R.navMesh, q = (v) => Math.round(v * 1000) / 1000, tiles = Object.values(m.tiles).filter((t) => t.polys.length).map(({ id, sequence, polyNodes, bvTree, ...t }) => ({ ...t, vertices: t.vertices.map(q), detailVertices: t.detailVertices.map(q) }));
const head = { origin: m.origin, tileWidth: m.tileWidth, tileHeight: m.tileHeight }, js = Buffer.from(JSON.stringify({ head, tiles })), n = Buffer.alloc(4); n.writeUInt32LE(js.length); const raw = Buffer.concat([n, js]), z = gzipSync(raw, { level: 9 }); fs.writeFileSync('assets/nav.bin', z);
console.log(tiles.length, 'tiles', tiles.reduce((a, t) => a + t.polys.length, 0), 'polygons', (z.length / 1e6).toFixed(2), 'MB', ((Date.now() - t0) / 1000).toFixed(0) + 's');
const nav = Nav.load(raw), pts = Object.entries(city.info.world.places).map(([k, v]) => [k, [v[0], v[2], -v[1]]]);
for (const [k, a] of pts) console.log(k.padEnd(12), nav.at(...a)?.p.map(q).join(' ').padEnd(24), pts.map(([, b]) => { const d = nav.far(a, b); return d < 1e9 ? String(Math.round(d)).padStart(4) : '   -'; }).join(' '));
