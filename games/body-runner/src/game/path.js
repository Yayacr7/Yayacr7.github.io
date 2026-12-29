// The vessel's centre line: sampled once every unit, with a twist-free frame and a radius.
// Pure maths, no graphics: the rules and the renderer both read the same table.
export const STEP = 1;
const smooth = t => t * t * (3 - 2 * t);
export function profile(keys, s) { // piecewise smooth curve through [s, value]
  if (s <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (s < keys[i][0]) { const [a, v] = keys[i - 1], [b, w] = keys[i]; return v + (w - v) * smooth((s - a) / (b - a)); }
  return keys[keys.length - 1][1];
}
export class Path {
  constructor({ length, radius, bend = 1, seed = 1 }) {
    this.length = length; const n = this.n = Math.ceil(length / STEP) + 1; this.radiusKeys = radius;
    const P = this.P = new Float32Array(n * 3), T = this.T = new Float32Array(n * 3), N = this.N = new Float32Array(n * 3), B = this.B = new Float32Array(n * 3), R = this.R = new Float32Array(n);
    let x = 0, y = 0, z = 0, nx = 1, ny = 0, nz = 0;
    for (let i = 0; i < n; i++) {
      const s = i * STEP, k = Math.min(1, s / 120) * bend, a = seed * 1.7;
      const yaw = k * (.62 * Math.sin(s * .0125 + a) + .30 * Math.sin(s * .031 + a * 2)), pit = k * (.34 * Math.sin(s * .0171 + a * 3) + .16 * Math.sin(s * .041 + a));
      const tx = Math.sin(yaw) * Math.cos(pit), ty = Math.sin(pit), tz = -Math.cos(yaw) * Math.cos(pit);
      // carry the side vector along, keeping it square to the direction of travel
      const d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      P.set([x, y, z], i * 3); T.set([tx, ty, tz], i * 3); N.set([nx, ny, nz], i * 3);
      B.set([ny * tz - nz * ty, nz * tx - nx * tz, nx * ty - ny * tx], i * 3); R[i] = profile(radius, s); // x right, y up, travel = -z: B = N x T... flipped to point up
      x += tx * STEP; y += ty * STEP; z += tz * STEP;
    }
    if (B[1] < 0) for (let i = 0; i < B.length; i++) B[i] = -B[i];
  }
  radius(s) { const f = Math.max(0, Math.min(this.n - 1.001, s / STEP)), i = f | 0, t = f - i; return this.R[i] * (1 - t) + this.R[i + 1] * t; }
  vec(A, s, out) { const f = Math.max(0, Math.min(this.n - 1.001, s / STEP)), i = (f | 0) * 3, t = f - (f | 0); for (let k = 0; k < 3; k++) out[k] = A[i + k] * (1 - t) + A[i + 3 + k] * t; return out; }
  /** world position of vessel coordinates (s along, x right, y up) */
  at(s, x, y, out = [0, 0, 0]) { const p = this.vec(this.P, s, [0, 0, 0]), n = this.vec(this.N, s, [0, 0, 0]), b = this.vec(this.B, s, [0, 0, 0]), over = s < 0 ? s : s > this.length ? s - this.length : 0, t = over ? this.vec(this.T, s, [0, 0, 0]) : null; for (let k = 0; k < 3; k++) out[k] = p[k] + n[k] * x + b[k] * y + (t ? t[k] * over : 0); return out; }
}
