// The walk map: every spot a person can stand, half a metre apart, and which spots connect.
export const CELL = .5, X0 = -56, Z0 = -40, NX = 224, NZ = 160, SLOTS = 12;

export class Nav {
  /** heights: spot heights, column by column. first[c]..first[c+1] are the spots of column c. to: SLOTS links a spot, -1 when unused. */
  constructor({ first, y, to }) { Object.assign(this, { first, y, to }); this.n = y.length; this.g = new Float32Array(this.n); this.from = new Int32Array(this.n); this.mark = new Uint32Array(this.n); this.run = 0;
    this.col = new Uint32Array(this.n); for (let c = 0; c < NX * NZ; c++) for (let i = first[c]; i < first[c + 1]; i++) this.col[i] = c; }
  static load(buf) {
    const h = new Uint32Array(buf, 0, 1)[0];
    return new Nav({ first: new Uint32Array(buf, 4, NX * NZ + 1), y: new Float32Array(buf, 4 + (NX * NZ + 1) * 4, h), to: new Int32Array(buf, 4 + (NX * NZ + 1 + h) * 4, h * SLOTS) });
  }
  x(i) { return X0 + (this.col[i] % NX + .5) * CELL; }
  z(i) { return Z0 + (Math.floor(this.col[i] / NX) + .5) * CELL; }
  /** The nearest spot to a point, or -1. */
  at(x, y, z, reach = 3) {
    const cx = Math.floor((x - X0) / CELL), cz = Math.floor((z - Z0) / CELL); let best = -1, far = 1e9;
    for (let dz = -reach; dz <= reach; dz++) for (let dx = -reach; dx <= reach; dx++) {
      const a = cx + dx, b = cz + dz; if (a < 0 || b < 0 || a >= NX || b >= NZ) continue;
      for (let i = this.first[b * NX + a]; i < this.first[b * NX + a + 1]; i++) {
        const d = Math.hypot(this.x(i) - x, (this.y[i] - y) * 2, this.z(i) - z);
        if (d < far && Math.abs(this.y[i] - y) < 2.2) { far = d; best = i; }
      }
    }
    return best;
  }
  /** Way from one point to another as a list of [x, y, z], or null when there is none. */
  path(a, b, most = 60000) {
    const s = this.at(...a), e = this.at(...b); if (s < 0 || e < 0) return null;
    const { g, from, mark } = this, run = ++this.run, ex = this.x(e), ey = this.y[e], ez = this.z(e), heap = [], cost = [];
    const push = (i, f) => { let k = heap.length; heap.push(i); cost.push(f); while (k) { const p = (k - 1) >> 1; if (cost[p] <= f) break; heap[k] = heap[p]; cost[k] = cost[p]; k = p; } heap[k] = i; cost[k] = f; };
    const pop = () => { const top = heap[0], i = heap.pop(), f = cost.pop(), n = heap.length; if (n) { let k = 0; for (;;) { let c = k * 2 + 1; if (c >= n) break; if (c + 1 < n && cost[c + 1] < cost[c]) c++; if (cost[c] >= f) break; heap[k] = heap[c]; cost[k] = cost[c]; k = c; } heap[k] = i; cost[k] = f; } return top; };
    g[s] = 0; from[s] = -1; mark[s] = run; push(s, 0);
    while (heap.length && most--) {
      const i = pop();
      if (i === e) { const out = []; for (let k = i; k >= 0; k = from[k]) out.push([this.x(k), this.y[k], this.z(k)]); return out.reverse(); }
      for (let k = 0; k < SLOTS; k++) {
        const j = this.to[i * SLOTS + k]; if (j < 0) break;
        const d = g[i] + Math.hypot(this.x(j) - this.x(i), this.z(j) - this.z(i)) + Math.abs(this.y[j] - this.y[i]);
        if (mark[j] !== run || d < g[j] - 1e-4) { mark[j] = run; g[j] = d; from[j] = i; push(j, d + Math.hypot(this.x(j) - ex, this.y[j] - ey, this.z(j) - ez)); }
      }
    }
    return null;
  }
}
export const WAYS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
