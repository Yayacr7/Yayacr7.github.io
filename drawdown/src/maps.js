// DRAWDOWN — seeded random numbers, noise, the map format and the 7 built-in maps.
import { CELL } from './data.js';

export function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// value noise
export function makeNoise(seed) {
  const r = mulberry(seed), P = new Float32Array(512);
  for (let i = 0; i < 512; i++) P[i] = r();
  const h = (x, y) => P[((x * 73856093) ^ (y * 19349663)) & 511];
  const s = t => t * t * (3 - 2 * t);
  const n2 = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    const u = s(xf), v = s(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  n2.fbm = (x, y, o = 4) => { let t = 0, a = 0.5, f = 1, w = 0; for (let i = 0; i < o; i++) { t += a * n2(x * f, y * f); w += a; a *= 0.5; f *= 2.03; } return t / w; };
  return n2;
}

export const PAINT = { sand: 0, rock: 1, salt: 2, mud: 3, road: 4 };
export const PROP_BLOCKS = { rock: 1, ruin: 1, tank: 1 };

export function emptyMap(n = 96, name = 'New map') {
  const m = {
    v: 1, name, desc: '', n,
    h: new Float32Array((n + 1) * (n + 1)), paint: new Uint8Array(n * n),
    wells: [], starts: [], props: [],
  };
  return m;
}
export function mapSize(m) { return m.n * CELL; }

export function heightAt(m, x, z) {
  const n = m.n, gx = Math.max(0, Math.min(n - 0.001, x / CELL)), gz = Math.max(0, Math.min(n - 0.001, z / CELL));
  const ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz, w = n + 1;
  const a = m.h[iz * w + ix], b = m.h[iz * w + ix + 1], c = m.h[(iz + 1) * w + ix], d = m.h[(iz + 1) * w + ix + 1];
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

// which cells can be driven on (terrain only; buildings are added by the sim)
export function computeBlock(m) {
  const n = m.n, w = n + 1, b = new Uint8Array(n * n);
  for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) {
    const a = m.h[z * w + x], bb = m.h[z * w + x + 1], c = m.h[(z + 1) * w + x], d = m.h[(z + 1) * w + x + 1];
    const mx = Math.max(a, bb, c, d), mn = Math.min(a, bb, c, d);
    if (mx - mn > 1.5) b[z * n + x] = 1;
    if (x === 0 || z === 0 || x === n - 1 || z === n - 1) b[z * n + x] = 1;
  }
  for (const p of m.props) if (PROP_BLOCKS[p.t]) {
    const r = Math.max(1, Math.round((p.s || 1) * (p.t === 'rock' ? 1.2 : 1.6)));
    const cx = Math.floor(p.x / CELL), cz = Math.floor(p.z / CELL);
    for (let dz = -r + 1; dz < r; dz++) for (let dx = -r + 1; dx < r; dx++) {
      const X = cx + dx, Z = cz + dz;
      if (X >= 0 && Z >= 0 && X < n && Z < n && dx * dx + dz * dz < r * r) b[Z * n + X] = 1;
    }
  }
  return b;
}

// ---------- shaping helpers (used by the generator and the editor) ----------
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function forVerts(m, cx, cz, r, fn) {
  const n = m.n, w = n + 1;
  const x0 = Math.max(0, Math.floor((cx - r) / CELL)), x1 = Math.min(n, Math.ceil((cx + r) / CELL));
  const z0 = Math.max(0, Math.floor((cz - r) / CELL)), z1 = Math.min(n, Math.ceil((cz + r) / CELL));
  for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
    const d = Math.hypot(x * CELL - cx, z * CELL - cz);
    if (d <= r) fn(z * w + x, d / r, x * CELL, z * CELL);
  }
}
export function forCells(m, cx, cz, r, fn) {
  const n = m.n;
  const x0 = Math.max(0, Math.floor((cx - r) / CELL)), x1 = Math.min(n - 1, Math.ceil((cx + r) / CELL));
  const z0 = Math.max(0, Math.floor((cz - r) / CELL)), z1 = Math.min(n - 1, Math.ceil((cz + r) / CELL));
  for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
    const d = Math.hypot((x + .5) * CELL - cx, (z + .5) * CELL - cz);
    if (d <= r) fn(z * n + x, d / r);
  }
}
export function flatten(m, cx, cz, r, to) {
  const target = to ?? heightAt(m, cx, cz);
  forVerts(m, cx, cz, r, (i, t) => { const k = 1 - sstep(0.6, 1, t); m.h[i] += (target - m.h[i]) * k; });
}
function mesa(m, nz, cx, cz, r, hgt, rough = 0.25) {
  forVerts(m, cx, cz, r * 1.5, (i, t, x, z) => {
    const ang = Math.atan2(z - cz, x - cx);
    const edge = 1 + rough * (nz.fbm(Math.cos(ang) * 2 + cx * .01, Math.sin(ang) * 2 + cz * .01, 3) - 0.5) * 2;
    const d = t * 1.5 / edge;
    const k = 1 - sstep(0.82, 1.0, d);
    const top = hgt * (1 + 0.06 * (nz.fbm(x * .08, z * .08, 2) - .5));
    m.h[i] = Math.max(m.h[i], m.h[i] * (1 - k) + top * k);
  });
  forCells(m, cx, cz, r * 1.15, (i) => { m.paint[i] = PAINT.rock; });
}
function ridge(m, nz, ax, az, bx, bz, w, hgt) {
  const L = Math.hypot(bx - ax, bz - az), steps = Math.ceil(L / 3);
  for (let s = 0; s <= steps; s++) {
    const t = s / steps, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
    const ww = w * (0.8 + 0.5 * nz(x * .05, z * .05));
    mesa(m, nz, x, z, ww, hgt * (0.85 + 0.3 * nz(x * .03 + 9, z * .03)), 0.35);
  }
}
function wash(m, nz, pts, w, depth) {
  const samples = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const L = Math.hypot(bx - ax, bz - az), steps = Math.ceil(L / 2);
    for (let s = 0; s <= steps; s++) { const t = s / steps; samples.push([ax + (bx - ax) * t + (nz(t * 3 + i, 4) - .5) * 6, az + (bz - az) * t + (nz(4, t * 3 + i) - .5) * 6]); }
  }
  const n = m.n, W = n + 1, R = w * 2.8;
  const dmin = new Float32Array(W * W).fill(1e9);
  for (const [x, z] of samples) forVerts(m, x, z, R, (k, d) => { if (d * R < dmin[k]) dmin[k] = d * R; });
  for (let k = 0; k < dmin.length; k++) if (dmin[k] < R) { const q = 1 - sstep(w * 0.5, R, dmin[k]); const v = m.h[k] * (1 - q) - depth * q; if (v < m.h[k]) m.h[k] = v; }
  for (const [x, z] of samples) forCells(m, x, z, w * 0.9, (k) => { m.paint[k] = PAINT.mud; });
}
function salt(m, nz, cx, cz, r) {
  forCells(m, cx, cz, r * 1.2, (k, d) => { if (d < 0.8 + 0.4 * nz((k % m.n) * .2, ((k / m.n) | 0) * .2) - 0.2) m.paint[k] = PAINT.salt; });
  forVerts(m, cx, cz, r, (k, d) => { m.h[k] *= 0.2 + 0.8 * sstep(0.5, 1, d); });
}
function road(m, pts, w = 3) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const L = Math.hypot(bx - ax, bz - az), steps = Math.ceil(L / 2);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps; forCells(m, ax + (bx - ax) * t, az + (bz - az) * t, w, (k) => { if (m.paint[k] !== PAINT.rock) m.paint[k] = PAINT.road; });
    }
  }
}

function scatter(m, nz, r, count, fn) {
  const S = mapSize(m), blk = computeBlock(m);
  let tries = 0, made = 0;
  while (made < count && tries++ < count * 20) {
    const x = 6 + r() * (S - 12), z = 6 + r() * (S - 12);
    const c = Math.floor(z / CELL) * m.n + Math.floor(x / CELL);
    if (blk[c]) continue;
    if (m.starts.some(s => Math.hypot(s.x - x, s.z - z) < 26)) continue;
    if (m.wells.some(s => Math.hypot(s.x - x, s.z - z) < 8)) continue;
    const p = fn(x, z, m.paint[c]); if (p) { m.props.push(p); made++; }
  }
}

// ---------- the generator ----------
// spec: { name, desc, n, seed, starts:[[u,v]], wells:[[u,v,amount]], mesas:[[u,v,r,h]], ridges:[[u1,v1,u2,v2,w,h]],
//         washes:[[[u,v],...]], salts:[[u,v,r]], roads:[[[u,v],...]], lines:[[[u,v],...]], ruins:[[u,v,r]], dunes:amp, rocks, cacti }
export function generate(spec) {
  const m = emptyMap(spec.n, spec.name); m.desc = spec.desc || '';
  const S = mapSize(m), U = v => v * S, nz = makeNoise(spec.seed), r = mulberry(spec.seed * 7 + 3), w = m.n + 1;
  const dunes = spec.dunes ?? 1.6;
  for (let z = 0; z <= m.n; z++) for (let x = 0; x <= m.n; x++) {
    const X = x * CELL, Z = z * CELL;
    const ridged = 1 - Math.abs(nz.fbm(X * .012 + 3, Z * .02, 3) * 2 - 1);
    m.h[z * w + x] = dunes * (ridged * ridged * 1.4 + nz.fbm(X * .03, Z * .03, 3) * 0.8) + nz.fbm(X * .004, Z * .004, 2) * 2.5;
  }
  for (const [u, v, rr] of spec.salts || []) salt(m, nz, U(u), U(v), U(rr));
  for (const pts of spec.washes || []) wash(m, nz, pts.map(([u, v]) => [U(u), U(v)]), 7, 1.6);
  for (const [u, v, rr, h] of spec.mesas || []) mesa(m, nz, U(u), U(v), U(rr), h);
  for (const [u1, v1, u2, v2, ww, h] of spec.ridges || []) ridge(m, nz, U(u1), U(v1), U(u2), U(v2), ww, h);
  m.starts = (spec.starts || []).map(([u, v]) => ({ x: U(u), z: U(v) }));
  for (const s of m.starts) flatten(m, s.x, s.z, 30);
  m.wells = (spec.wells || []).map(([u, v, a]) => ({ x: U(u), z: U(v), amt: a || 6000 }));
  for (const wl of m.wells) { flatten(m, wl.x, wl.z, 9); forCells(m, wl.x, wl.z, 7, (k) => { if (m.paint[k] === PAINT.rock) m.paint[k] = PAINT.sand; }); }
  for (const pts of spec.roads || []) road(m, pts.map(([u, v]) => [U(u), U(v)]));
  for (const [u, v, rr] of spec.ruins || []) {
    const cx = U(u), cz = U(v), R = U(rr);
    flatten(m, cx, cz, R * 1.2);
    for (let i = 0; i < 10; i++) { const a = r() * 6.28, d = R * (0.3 + r() * 0.7); m.props.push({ t: 'ruin', x: cx + Math.cos(a) * d, z: cz + Math.sin(a) * d, r: Math.round(r() * 4) * Math.PI / 2, s: 1 + r() }); }
    for (let i = 0; i < 4; i++) m.props.push({ t: 'tank', x: cx + (r() - .5) * R * 1.6, z: cz + (r() - .5) * R * 1.6, r: 0, s: 1 + r() * .6 });
  }
  let lineId = 0;
  for (const pts of spec.lines || []) {
    lineId++;
    for (let i = 0; i < pts.length - 1; i++) {
      const ax = U(pts[i][0]), az = U(pts[i][1]), bx = U(pts[i + 1][0]), bz = U(pts[i + 1][1]);
      const L = Math.hypot(bx - ax, bz - az), k = Math.max(1, Math.round(L / 34));
      for (let j = (i === 0 ? 0 : 1); j <= k; j++) { const t = j / k; m.props.push({ t: 'pylon', x: ax + (bx - ax) * t, z: az + (bz - az) * t, r: Math.atan2(bx - ax, bz - az), s: 1, line: lineId }); }
    }
  }
  const nRocks = spec.rocks ?? 60, nCacti = spec.cacti ?? 70;
  scatter(m, nz, r, nRocks, (x, z, p) => ({ t: 'rock', x, z, r: r() * 6.28, s: 0.6 + r() * 1.3 }));
  scatter(m, nz, r, nCacti, (x, z, p) => p === PAINT.salt ? null : ({ t: r() < 0.45 ? 'cactus' : 'shrub', x, z, r: r() * 6.28, s: 0.7 + r() * 0.6 }));
  scatter(m, nz, r, spec.wrecks ?? 5, (x, z) => ({ t: 'wreck', x, z, r: r() * 6.28, s: 1 }));
  return m;
}

// ---------- serialise (editor save / export) ----------
function b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
function unb64(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
export function serialize(m) {
  const hi = new Int16Array(m.h.length); for (let i = 0; i < m.h.length; i++) hi[i] = Math.round(m.h[i] * 100);
  return JSON.stringify({ v: 1, game: 'drawdown', name: m.name, desc: m.desc, n: m.n, h: b64(new Uint8Array(hi.buffer)), paint: b64(m.paint),
    wells: m.wells.map(w => ({ x: +w.x.toFixed(1), z: +w.z.toFixed(1), amt: w.amt })), starts: m.starts.map(s => ({ x: +s.x.toFixed(1), z: +s.z.toFixed(1) })),
    props: m.props.map(p => ({ ...p, x: +p.x.toFixed(1), z: +p.z.toFixed(1), r: +(p.r || 0).toFixed(2), s: +(p.s || 1).toFixed(2) })) });
}
export function deserialize(txt) {
  const o = typeof txt === 'string' ? JSON.parse(txt) : txt;
  if (!o || o.game !== 'drawdown' || ![64, 80, 96, 112, 128].includes(o.n)) throw new Error('This is not a DRAWDOWN map.');
  const m = emptyMap(o.n, String(o.name || 'Map').slice(0, 40)); m.desc = String(o.desc || '').slice(0, 200);
  const hb = unb64(o.h); if (hb.length !== m.h.length * 2) throw new Error('The map heights are damaged.');
  const hi = new Int16Array(hb.buffer); for (let i = 0; i < hi.length; i++) m.h[i] = hi[i] / 100;
  const pb = unb64(o.paint); if (pb.length !== m.paint.length) throw new Error('The map paint is damaged.'); m.paint.set(pb);
  const S = mapSize(m), ok = (x) => typeof x === 'number' && isFinite(x) && x >= 0 && x <= S;
  m.wells = (o.wells || []).filter(w => ok(w.x) && ok(w.z)).slice(0, 40).map(w => ({ x: w.x, z: w.z, amt: Math.max(500, Math.min(20000, w.amt | 0 || 6000)) }));
  m.starts = (o.starts || []).filter(s => ok(s.x) && ok(s.z)).slice(0, 4).map(s => ({ x: s.x, z: s.z }));
  m.props = (o.props || []).filter(p => ok(p.x) && ok(p.z) && typeof p.t === 'string').slice(0, 3000);
  return m;
}

// ---------- the seven skirmish maps ----------
export const MAP_SPECS = [
  { id: 'saltbrush', name: 'Saltbrush Flats', players: 2, desc: 'Open salt flats around a dying town well. Fast and direct.',
    n: 96, seed: 11, dunes: 1.2,
    starts: [[0.18, 0.2], [0.82, 0.8]],
    wells: [[0.3, 0.12, 5000], [0.12, 0.36, 5000], [0.7, 0.88, 5000], [0.88, 0.64, 5000], [0.5, 0.5, 9000], [0.3, 0.7, 4000], [0.7, 0.3, 4000]],
    salts: [[0.5, 0.5, 0.22]], mesas: [[0.33, 0.48, 0.05, 9], [0.67, 0.52, 0.05, 9], [0.5, 0.2, 0.04, 7], [0.5, 0.8, 0.04, 7]],
    roads: [[[0.05, 0.5], [0.5, 0.5], [0.95, 0.5]]], lines: [[[0.04, 0.6], [0.96, 0.4]]] },
  { id: 'coyote', name: 'Coyote Wash', players: 2, desc: 'A dry riverbed cuts the map. Its wells are rich but low and exposed.',
    n: 112, seed: 23, dunes: 1.6,
    starts: [[0.15, 0.82], [0.85, 0.18]],
    wells: [[0.3, 0.9, 5000], [0.08, 0.62, 5000], [0.7, 0.1, 5000], [0.92, 0.38, 5000], [0.42, 0.46, 8000], [0.58, 0.54, 8000]],
    washes: [[[0.0, 0.25], [0.3, 0.38], [0.5, 0.5], [0.7, 0.62], [1.0, 0.78]]],
    mesas: [[0.25, 0.55, 0.06, 11], [0.75, 0.45, 0.06, 11], [0.5, 0.25, 0.05, 10], [0.5, 0.75, 0.05, 10], [0.12, 0.12, 0.07, 13], [0.88, 0.88, 0.07, 13]],
    lines: [[[0.05, 0.95], [0.4, 0.62], [0.6, 0.38], [0.95, 0.05]]] },
  { id: 'mesa', name: 'Mesa Verdict', players: 2, desc: 'Tall mesas split the field into three lanes.',
    n: 112, seed: 37, dunes: 1.4,
    starts: [[0.5, 0.12], [0.5, 0.88]],
    wells: [[0.25, 0.16, 5000], [0.75, 0.16, 5000], [0.25, 0.84, 5000], [0.75, 0.84, 5000], [0.12, 0.5, 7000], [0.88, 0.5, 7000], [0.5, 0.5, 6000]],
    ridges: [[0.3, 0.36, 0.3, 0.64, 9, 13], [0.7, 0.36, 0.7, 0.64, 9, 13]],
    mesas: [[0.5, 0.33, 0.04, 10], [0.5, 0.67, 0.04, 10], [0.08, 0.2, 0.05, 12], [0.92, 0.8, 0.05, 12]],
    roads: [[[0.5, 0.05], [0.5, 0.95]]] },
  { id: 'cooling', name: 'The Cooling Fields', players: 4, desc: 'Four corners around the ruins of an old cooling plant.',
    n: 128, seed: 41, dunes: 1.3,
    starts: [[0.15, 0.15], [0.85, 0.85], [0.85, 0.15], [0.15, 0.85]],
    wells: [[0.3, 0.1, 5000], [0.1, 0.3, 5000], [0.7, 0.9, 5000], [0.9, 0.7, 5000], [0.7, 0.1, 5000], [0.9, 0.3, 5000], [0.1, 0.7, 5000], [0.3, 0.9, 5000],
            [0.4, 0.5, 7000], [0.6, 0.5, 7000], [0.5, 0.38, 6000], [0.5, 0.62, 6000]],
    ruins: [[0.5, 0.5, 0.07]], mesas: [[0.3, 0.3, 0.05, 9], [0.7, 0.7, 0.05, 9], [0.7, 0.3, 0.05, 9], [0.3, 0.7, 0.05, 9]],
    roads: [[[0.15, 0.15], [0.5, 0.5], [0.85, 0.85]], [[0.85, 0.15], [0.5, 0.5], [0.15, 0.85]]], lines: [[[0.0, 0.5], [1.0, 0.5]]] },
  { id: 'glass', name: 'Glass Canyon', players: 2, desc: 'Two canyon walls with three narrow passes. Hold the gaps.',
    n: 112, seed: 53, dunes: 1.2,
    starts: [[0.12, 0.5], [0.88, 0.5]],
    wells: [[0.14, 0.2, 6000], [0.14, 0.8, 6000], [0.86, 0.2, 6000], [0.86, 0.8, 6000], [0.5, 0.15, 8000], [0.5, 0.85, 8000], [0.5, 0.5, 6000]],
    ridges: [[0.36, 0.02, 0.36, 0.24, 8, 15], [0.36, 0.38, 0.36, 0.62, 8, 15], [0.36, 0.76, 0.36, 0.98, 8, 15],
             [0.64, 0.02, 0.64, 0.24, 8, 15], [0.64, 0.38, 0.64, 0.62, 8, 15], [0.64, 0.76, 0.64, 0.98, 8, 15]],
    salts: [[0.5, 0.5, 0.1]], lines: [[[0.5, 0.0], [0.5, 1.0]]] },
  { id: 'aquifer', name: 'Aquifer Ring', players: 4, desc: 'A ring of mesas guards the richest wells in the basin.',
    n: 128, seed: 67, dunes: 1.5,
    starts: [[0.12, 0.5], [0.88, 0.5], [0.5, 0.12], [0.5, 0.88]],
    wells: [[0.1, 0.32, 5000], [0.9, 0.68, 5000], [0.68, 0.1, 5000], [0.32, 0.9, 5000], [0.46, 0.46, 9000], [0.54, 0.54, 9000], [0.54, 0.46, 9000], [0.46, 0.54, 9000]],
    mesas: [[0.33, 0.33, 0.07, 12], [0.67, 0.67, 0.07, 12], [0.67, 0.33, 0.07, 12], [0.33, 0.67, 0.07, 12], [0.12, 0.12, 0.06, 10], [0.88, 0.88, 0.06, 10], [0.88, 0.12, 0.06, 10], [0.12, 0.88, 0.06, 10]],
    salts: [[0.5, 0.5, 0.12]] },
  { id: 'dustdevil', name: 'Dust Devil Crossing', players: 2, desc: 'A long road through big dunes and an old power-line corridor.',
    n: 128, seed: 79, dunes: 2.6,
    starts: [[0.1, 0.12], [0.9, 0.88]],
    wells: [[0.24, 0.1, 5000], [0.08, 0.3, 5000], [0.76, 0.9, 5000], [0.92, 0.7, 5000], [0.35, 0.45, 7000], [0.65, 0.55, 7000], [0.2, 0.75, 6000], [0.8, 0.25, 6000]],
    washes: [[[0.0, 0.62], [0.4, 0.7], [0.7, 0.95]]],
    mesas: [[0.5, 0.5, 0.06, 12], [0.3, 0.25, 0.04, 9], [0.7, 0.75, 0.04, 9], [0.55, 0.15, 0.05, 11], [0.45, 0.85, 0.05, 11]],
    roads: [[[0.1, 0.12], [0.35, 0.3], [0.65, 0.7], [0.9, 0.88]]], lines: [[[0.0, 0.05], [0.3, 0.35], [0.7, 0.65], [1.0, 0.95]]], rocks: 80, cacti: 90 },
];

const cache = {};
export function builtinMap(id) {
  const spec = MAP_SPECS.find(s => s.id === id) || MAP_SPECS[0];
  if (!cache[spec.id]) cache[spec.id] = generate(spec);
  return cloneMap(cache[spec.id]);
}
export function cloneMap(m) {
  return { ...m, h: new Float32Array(m.h), paint: new Uint8Array(m.paint), wells: m.wells.map(w => ({ ...w })), starts: m.starts.map(s => ({ ...s })), props: m.props.map(p => ({ ...p })) };
}
