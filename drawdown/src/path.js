// DRAWDOWN — grid pathfinding (A* with 8 directions, no corner cutting) and line-of-sight smoothing.

export class PathFinder {
  constructor(n, isFree) {
    this.n = n; this.isFree = isFree;
    const N = n * n;
    this.g = new Float32Array(N); this.f = new Float32Array(N);
    this.from = new Int32Array(N); this.stamp = new Uint32Array(N); this.closed = new Uint32Array(N);
    this.heap = new Int32Array(N * 2); this.cur = 1;
  }
  nearestFree(c, maxR = 12) {
    const n = this.n; if (this.isFree(c)) return c;
    const cx = c % n, cz = (c / n) | 0;
    for (let r = 1; r <= maxR; r++) {
      let best = -1, bd = 1e9;
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const x = cx + dx, z = cz + dz; if (x < 0 || z < 0 || x >= n || z >= n) continue;
        const k = z * n + x; if (this.isFree(k)) { const d = dx * dx + dz * dz; if (d < bd) { bd = d; best = k; } }
      }
      if (best >= 0) return best;
    }
    return -1;
  }
  // returns array of cell indices from start to goal (inclusive), or null
  find(s, t, maxNodes = 12000) {
    const n = this.n;
    t = this.nearestFree(t); if (t < 0) return null;
    if (!this.isFree(s)) { const s2 = this.nearestFree(s, 3); if (s2 < 0) return null; s = s2; }
    if (s === t) return [t];
    const st = ++this.cur, g = this.g, f = this.f, from = this.from, stamp = this.stamp, closed = this.closed, heap = this.heap;
    const tx = t % n, tz = (t / n) | 0;
    const H = (c) => { const dx = Math.abs(c % n - tx), dz = Math.abs(((c / n) | 0) - tz); return (dx + dz) + (1.4142 - 2) * Math.min(dx, dz); };
    let hl = 0;
    const push = (c) => { let i = hl++; heap[i] = c; while (i > 0) { const p = (i - 1) >> 1; if (f[heap[p]] <= f[c]) break; heap[i] = heap[p]; i = p; } heap[i] = c; };
    const pop = () => { const top = heap[0], last = heap[--hl]; let i = 0; for (;;) { let l = 2 * i + 1; if (l >= hl) break; if (l + 1 < hl && f[heap[l + 1]] < f[heap[l]]) l++; if (f[heap[l]] >= f[last]) break; heap[i] = heap[l]; i = l; } heap[i] = last; return top; };
    stamp[s] = st; g[s] = 0; f[s] = H(s); from[s] = -1; push(s);
    let best = s, bestH = H(s), count = 0;
    while (hl > 0) {
      const c = pop(); if (closed[c] === st) continue; closed[c] = st;
      if (c === t) { best = t; break; }
      const hc = f[c] - g[c]; if (hc < bestH) { bestH = hc; best = c; }
      if (++count > maxNodes) break;
      const cx = c % n, cz = (c / n) | 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue;
        const x = cx + dx, z = cz + dz; if (x < 0 || z < 0 || x >= n || z >= n) continue;
        const k = z * n + x; if (closed[k] === st || !this.isFree(k)) continue;
        if (dx && dz && (!this.isFree(cz * n + x) || !this.isFree(z * n + cx))) continue;
        const ng = g[c] + (dx && dz ? 1.4142 : 1);
        if (stamp[k] !== st || ng < g[k]) { stamp[k] = st; g[k] = ng; f[k] = ng + H(k); from[k] = c; push(k); }
      }
    }
    const out = []; let c = best; let guard = 0;
    while (c !== -1 && guard++ < 100000) { out.push(c); c = from[c]; }
    out.reverse();
    return out.length ? out : null;
  }
  lineFree(a, b) {
    const n = this.n; let x0 = a % n, z0 = (a / n) | 0; const x1 = b % n, z1 = (b / n) | 0;
    const dx = Math.abs(x1 - x0), dz = Math.abs(z1 - z0), sx = x0 < x1 ? 1 : -1, sz = z0 < z1 ? 1 : -1;
    let err = dx - dz;
    for (;;) {
      if (!this.isFree(z0 * n + x0)) return false;
      if (x0 === x1 && z0 === z1) return true;
      const e2 = 2 * err;
      if (e2 > -dz && e2 < dx) { // diagonal step: both side cells must be free
        if (!this.isFree(z0 * n + x0 + sx) || !this.isFree((z0 + sz) * n + x0)) return false;
      }
      if (e2 > -dz) { err -= dz; x0 += sx; }
      if (e2 < dx) { err += dx; z0 += sz; }
    }
  }
  smooth(cells) {
    if (cells.length < 3) return cells;
    const out = [cells[0]]; let i = 0;
    while (i < cells.length - 1) {
      let j = Math.min(cells.length - 1, i + 36);
      while (j > i + 1 && !this.lineFree(cells[i], cells[j])) j--;
      out.push(cells[j]); i = j;
    }
    return out;
  }
}
