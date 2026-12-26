// Turn too hard for too long and the cheese tips over. The wheel falls like a real coin: it tips under its own weight, slams down,
// then rattles around its edge faster and faster until it lies flat. Nico keeps going and lands on his belly. Centimetres and radians.
const { PI, sin, cos, sqrt, abs, min, hypot } = Math, sat = v => min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t, fade = (r, d) => 1 / (1 + r * d), R = 55, W = 17, G = 1960;
export const steady = () => ({ tip: 0, side: 1, phase: 0 });
/** strict: 0 never falls, 1 is normal. True the moment he goes over. */
export function balance(b, steer, fast, ground, strict, d) {
  const hard = sat(abs(steer)) * mix(.75, 1.25, fast) * (ground ? 1 : .35), way = steer < 0 ? -1 : 1; b.phase = (b.phase + d * 1.7) % 1;
  if (hard > .42 && (way === b.side || b.tip < .02)) { b.side = way; b.tip += (hard - .42) * 2.4 * strict * d; } else b.tip -= (hard > .42 ? 4 : 1.8) * d; // steering back the other way saves him quickly
  b.tip = sat(b.tip); return strict > 0 && ground && b.tip >= 1;
}
export const tipLean = b => b.side * b.tip * b.tip * .42 + sin(b.phase * 2 * PI) * .13 * sat((b.tip - .25) * 1.6);
function keep(p, x, y, edge) { const c = cos(p.yaw), n = sin(p.yaw), dx = x - p.x, dy = y - p.y, hl = Math.max(0, p.len / 2 - edge), hw = Math.max(0, p.wide / 2 - edge), a = min(hl, Math.max(-hl, dx * c + dy * n)), b = min(hw, Math.max(-hw, dy * c - dx * n)); return [p.x + a * c - b * n, p.y + a * n + b * c]; }
export function tumble(p, x, y, heading, speed, lean, side) {
  const t = { p, time: 0, floor: p.top, x, y, heading, side, tilt: PI / 2 - min(abs(lean), .6), tiltVel: -1.4, axis: 0, rattle: -1, swing: 0, footX: x, footY: y, go: speed, n: [x, y, 2 * R - 6], v: [0, 0, 330], flip: 0, down: -1, slam: false, splat: false };
  const fx = cos(heading), fy = sin(heading), sx = -fy * side, sy = fx * side, w = keep(p, x + fx * speed * .33 + sx * R, y + fy * speed * .33 + sy * R, R + 4); t.flight = (330 + sqrt(330 * 330 + 2 * G * t.n[2])) / G;
  const l = speed * t.flight * .8 + 60; let q = keep(p, x + fx * l - sx * 50, y + fy * l - sy * 50, 42);
  for (const [a, b] of [[fx, fy], [-sx, -sy], [-fx, -fy], [fx - sx, fy - sy], [-fx - sx, -fy - sy]]) { if (hypot(q[0] - w[0], q[1] - w[1]) >= 104) break; const k = 112 / hypot(a, b); q = keep(p, w[0] + a * k, w[1] + b * k, 42); } // not on top of the cheese
  t.v[0] = (q[0] - x) / t.flight; t.v[1] = (q[1] - y) / t.flight; return t;
}
export function fall(t, d) {
  t.slam = t.splat = false; t.time += d; const fx = cos(t.heading), fy = sin(t.heading), sx = -fy * t.side, sy = fx * t.side; t.footX += fx * t.go * d; t.footY += fy * t.go * d; t.go *= fade(t.rattle < 0 ? 1.8 : 6, d);
  if (t.rattle < 0) { t.tiltVel -= G / (1.5 * R) * cos(t.tilt) * d; t.tilt += t.tiltVel * d; if (t.tilt <= 0) { t.tilt = 0; t.rattle = 0; t.swing = .36; t.slam = true; } }
  else { t.rattle += d; t.swing = t.swing < .012 ? 0 : t.swing * fade(2.5, d); t.axis += (t.swing > 0 ? 5.5 / sqrt(t.swing) : 0) * d; t.tilt = t.swing * sat(t.rattle / .09); } // the flatter it gets, the faster it goes round
  const c = R * cos(t.rattle < 0 ? t.tilt : 0);[t.x, t.y] = keep(t.p, t.footX + sx * c, t.footY + sy * c, R + 4);
  if (t.down < 0) { t.v[2] -= G * d; for (let i = 0; i < 3; i++) t.n[i] += t.v[i] * d; t.flip = 2 * PI * sat(t.time / t.flight); if (t.n[2] <= 0 && t.v[2] < 0) { t.n[2] = 0; t.flip = 0; t.down = 0; t.splat = true; t.v[0] *= .3; t.v[1] *= .3; } }
  else { t.down += d; t.n[0] += t.v[0] * d; t.n[1] += t.v[1] * d; const f = fade(8, d); t.v[0] *= f; t.v[1] *= f;[t.n[0], t.n[1]] = keep(t.p, t.n[0], t.n[1], 34); }
}
export const height = t => W * cos(t.tilt) + R * sin(t.tilt), still = t => t.rattle > 0 && t.swing <= 0 && t.down > .3;
