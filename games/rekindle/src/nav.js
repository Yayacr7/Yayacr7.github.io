// The walk map: a navigation mesh of the street, the alleys, the rooms, the stairs and the roofs (navcat, MIT). Built from the solid city by tools/nav.mjs.
import { DEFAULT_QUERY_FILTER as ALL, addTile, buildTile, createFindNearestPolyResult, createNavMesh, findNearestPoly, findPath, raycast } from 'navcat';
const MAX = 6, cut = (v) => Math.round(v * 1000) / 1000;

export class Nav {
  constructor(mesh) { this.mesh = mesh; this.hit = createFindNearestPolyResult(); }
  /** Tiles travel as plain data; the links between them are made again here. */
  static load(buf) {
    const b = new Uint8Array(buf), n = new DataView(b.buffer, b.byteOffset).getUint32(0, true), d = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), m = createNavMesh(); Object.assign(m, d.head);
    for (const t of d.tiles) addTile(m, buildTile(t)); return new Nav(m);
  }
  /** The closest place to stand: { p: [x, y, z], ref }, or null when there is none within reach metres. */
  at(x, y, z, reach = 1.5) { const h = findNearestPoly(this.hit, this.mesh, [x, y, z], [reach, 1.6, reach], ALL); return h.success && Math.abs(h.position[1] - y) < 2.2 ? { p: [...h.position], ref: h.nodeRef } : null; }
  /** Corners of the shortest way as [x, y, z], or null when it cannot be walked. */
  path(a, b) {
    const s = this.at(...a) ?? this.at(...a, 3), e = this.at(...b) ?? this.at(...b, 3); if (!s || !e) return null; const r = findPath(this.mesh, s.p, e.p, [1, 1.6, 1], ALL); if (!r.success || !r.path.length) return null;
    const last = r.path.at(-1).position; if (Math.hypot(last[0] - e.p[0], last[2] - e.p[2]) > .8 || Math.abs(last[1] - e.p[1]) > 1.2) return null; return r.path.map((q) => [...q.position]);
  }
  /** Metres to walk, or Infinity. */
  far(a, b) { const w = this.path(a, b); let d = w ? 0 : Infinity; for (let i = 1; w && i < w.length; i++) d += Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1], w[i][2] - w[i - 1][2]); return d; }
  /** A straight walk along the ground, with nothing in between. */
  straight(a, b) { const s = this.at(...a); if (!s) return false; const r = raycast(this.mesh, s.ref, s.p, b, ALL); return r.t >= 1; }
}
export { ALL, MAX, cut };
