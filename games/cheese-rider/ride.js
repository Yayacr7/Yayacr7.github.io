// How the cheese rolls, steers, bounces and jumps. Centimetres; X forward, Y right, Z up.
const PI = Math.PI, { sin, cos, exp, abs, min, max, sqrt, hypot } = Math;
export const clamp = (v, a, b) => min(b, max(a, v)), sat = v => clamp(v, 0, 1), mix = (a, b, t) => a + (b - a) * t;
const toward = (v, g, s) => v < g ? min(g, v + s) : max(g, v - s), ease = (v, g, r, d) => g + (v - g) * exp(-r * d);
// ---- the course: a line of things to hop on. Same place and seed, same course. ----
// Trains and traffic run straight (side = how far they stray left and right), rooftops bend and climb. fall = how far below a pad counts as falling off.
export const PLACES = { subway: { side: 55, rise: 18, fall: 70 }, street: { side: 120, rise: 25, fall: 225 }, bridge: { side: 120, rise: 25, fall: 225 }, roof: { side: 0, rise: 0, fall: 450 } };
export let PADS = [], END = 0, PLACE = PLACES.roof;
let seed = 7, last, boxes = [], tough = 0, twist = {};
// start: how many pads in it already feels. mixin: what this mission is about, each 0 to 1:
// long (gaps that need a held hop), weave (pads swing side to side), steps (up and down), tiny (longer runs of little pads).
export function begin(place = 'roof', s = 7, count = 0, start = 0, mixin = {}) { // count 0 = endless
  tough = start; twist = mixin;
  PLACE = PLACES[place]; seed = s; END = count ? count - 1 : 1e9; PADS = []; boxes = []; last = { x: 0, y: 0, top: 0, yaw: 0, len: 900, wide: place === 'subway' ? 420 : 560, small: false }; respawn(0);
}
const rnd = (a, b) => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return a + (b - a) * (seed >>> 8) / 16777216; };
function nextPad() {
  const i = PADS.length; if (!i) return last;
  const far = max(0, i + tough - 45), hard = sat((i + tough) / 45), more = END > 1e6 ? sat(far / 130) : 0, { long = 0, weave = 0, steps = 0, tiny = 0 } = twist, L = max(long, more), W = max(weave, more), Z = max(steps, more), run = 5 - Math.round(2 * max(tiny, more)); // endless keeps growing past pad 45
  const small = i % 8 >= run, extra = rnd(-30, 60), pick = rnd(0, 1), up = rnd(-1, 1), turn = rnd(-1, 1), quick = small || last.small; // three little pads in every eight, for quick hops
  const len = small ? mix(330, 262, hard) : mix(620, 440, hard) + extra, wide = small ? mix(340, 270, hard) : mix(480, 320, hard), leap = !quick && L && (i % 8 === 2 || i % 8 === 4) ? 170 * L : 0, gap = min(395, quick ? mix(150, 205, hard) + 45 * L * pick : mix(150, mix(230, 400, hard), pick) + leap); // never further than a full hop from standing still
  const flip = (i >> 1) % 2 ? 1 : -1, sway = W ? flip * W * (.55 + .45 * abs(turn)) : 0;
  if (PLACE.side) { const s = PLACE.side * (1 + .55 * W), z = PLACE.rise + 60 * Z; return { x: last.x + last.len / 2 + gap + len / 2, y: small ? clamp(last.y + (last.small ? sway * 60 : 0), -s, s) : clamp(last.y * .4 * (1 - W) + mix(turn, sway / max(W, .01), W) * s, -s, s), top: i < 4 || (quick && !Z) ? last.top : clamp(last.top + up * z * (quick ? .5 : 1), -z, z), yaw: 0, len, wide, small }; }
  const rise = i < 4 || quick ? 0 : clamp(up * mix(35, 110, hard) * (1 + .35 * Z) - last.top * .15, -130, 130), yaw = small ? last.yaw : clamp(last.yaw * .8 + (W ? mix(turn, sway / W, .6 * W) : turn) * mix(3, 15, hard) * PI / 180, -.7, .7);
  const l = last.len / 2, a = gap + len / 2; return { x: last.x + cos(last.yaw) * l + cos(yaw) * a, y: last.y + sin(last.yaw) * l + sin(yaw) * a, top: last.top + rise, yaw, len, wide, small };
}
export function pad(i) { while (PADS.length <= i) PADS.push(last = nextPad()); return PADS[i]; }
const box = i => boxes[i] ||= (p => ({ c: [p.x, p.y, p.top - 30], h: [p.len / 2, p.wide / 2, 30], ax: [[cos(p.yaw), sin(p.yaw), 0], [-sin(p.yaw), cos(p.yaw), 0], [0, 0, 1]] }))(pad(i));
const R = 55, BRAKE = 980, BACK = 480;
// Four cheeses. g: pull, hop to full: how hard he jumps, low: speed of a hop from standing, top and walk: speed, bite: the second hop, max: bites he can carry, tip: how easily it falls over, aim: size of the sweet spot.
// Whatever the numbers, a full hop from standing has to clear the longest gap (395), and stays that way.
export const WHEELS = {
  cheddar: { g: 1960, hop: 400, full: 1060, low: 420, top: 900, walk: 700, bite: 640, max: 3, tip: 1, aim: 1 },
  swiss: { g: 1560, hop: 380, full: 960, low: 395, top: 860, walk: 640, bite: 600, max: 3, tip: 1.4, aim: 1.15 },
  parmesan: { g: 2150, hop: 420, full: 1110, low: 455, top: 1000, walk: 880, bite: 640, max: 2, tip: .35, aim: 1 },
  mozzarella: { g: 1960, hop: 440, full: 1060, low: 420, top: 880, walk: 700, bite: 900, max: 3, tip: 1.15, aim: .78 } };
export let K = WHEELS.cheddar; export const BAG = { n: 0 }; // bites he is carrying
export const setWheel = n => { K = WHEELS[n] || WHEELS.cheddar; BAG.n = min(BAG.n, K.max); };
/** The sweet spot in the middle of a pad: half its length, half its width. */
export const sweet = p => [max(.13 * p.len, 44) * K.aim, max(.24 * p.wide, 58) * K.aim];
export let S;
export function respawn(i = 0) { // back on the last big pad, with room for a run-up
  while (pad(i).small) i--;
  const q = pad(i), b = q.len / 2 - 80;
  S = { on: i, floor: i, soon: 0, p: [q.x - cos(q.yaw) * b, q.y - sin(q.yaw) * b, q.top + 80], speed: 0, heading: q.yaw, vz: 0, ground: false, n: [0, 0, 1], air: 0, facing: 0, goal: 0, jumping: false, was: false, hug: 0, charge: 0, hold: 0, pedal: 0,
    roll: 0, lean: 0, squash: 0, sv: 0, steer: 0, airAmt: 0, w: [1, 0, 0, 0, 0, 0], ph: [0, 0, 0, 0, 0, 0], jumped: false, landed: 0, bonk: 0, press: 0, airTap: false, bit: false, fresh: 0, perfect: false };
}
function velocity() {
  const fx = cos(S.heading), fy = sin(S.heading); if (!S.ground) return [fx * S.speed, fy * S.speed, S.vz];
  const fz = -(S.n[0] * fx + S.n[1] * fy) / max(S.n[2], .2), k = S.speed / (1 + .5 * fz * fz); return [fx * k, fy * k, fz * k];
}
/** Will he touch down on something within t seconds anyway? Then a tap is for the next hop, not for eating. */
function landing(t) {
  for (let i = S.on; i <= min(END, S.on + 1); i++) { const p = pad(i), h = S.p[2] - p.top - R, q = S.vz * S.vz + 2 * K.g * h; if (h < 0 || q < 0) continue; const f = (S.vz + sqrt(q)) / K.g; if (f > t) continue; const x = S.p[0] + cos(S.heading) * S.speed * f - p.x, y = S.p[1] + sin(S.heading) * S.speed * f - p.y; if (abs(x * cos(p.yaw) + y * sin(p.yaw)) < p.len / 2 + 15 && abs(y * cos(p.yaw) - x * sin(p.yaw)) < p.wide / 2 + 10) return true; } return false;
}
/** How well he turns in the air. The stick makes this stronger. */
export const AIR = { turn: .45 };
/** Where he comes down: now, if he is in the air, or if he let go of the hop this instant. on: 2 the next pad, 1 this one, 0 nothing. */
export function lands() {
  const air = !S.ground && S.air > .1 || S.jumping, vz = air ? S.vz : mix(K.hop, K.full, S.charge), v = air ? S.speed : clamp(S.speed + mix(70, 230, S.charge), K.low, max(K.top, S.speed)); let miss = null;
  for (let i = min(END, S.on + 1); i >= S.on; i--) { const p = pad(i), q = vz * vz + 2 * K.g * (S.p[2] - p.top - R); if (q < 0) continue; const f = (vz + sqrt(q)) / K.g, x = S.p[0] + cos(S.heading) * v * f, y = S.p[1] + sin(S.heading) * v * f, a = x - p.x, b = y - p.y;
    const hit = { x, y, z: p.top, on: i > S.on ? 2 : 1 }; if (abs(a * cos(p.yaw) + b * sin(p.yaw)) < p.len / 2 + 8 && abs(b * cos(p.yaw) - a * sin(p.yaw)) < p.wide / 2 + 4) return hit; miss ||= { ...hit, on: 0 }; }
  return miss;
}
function think(pedal, steer, jump, d) {
  const { g: G, top: TOP, walk: WALK, hop: HOP, full: FULL } = K; S.bit = S.jumped = false; S.landed = S.bonk = 0; S.air = S.ground ? 0 : S.air + d; const push = S.air <= .1 && !S.jumping;
  if (jump && !S.was) { S.charge = 0; S.press = 0; S.airTap = !push; } if (jump) S.press += d;
  const hugging = jump || S.jumping || S.hold > 0; S.hold = max(0, S.hold - d); S.hug = toward(S.hug, hugging ? 1 : 0, d / .17);
  if (jump && push && S.hug > .6) S.charge = sat(S.charge + d / .75);
  const go = !jump && S.was; if (go && !push && S.airTap && S.press < .24 && BAG.n > 0 && !landing(.2)) { // a quick tap in the air: eat a bite, hop again
    BAG.n--; S.bit = true; S.vz = max(S.vz, 0) * .35 + K.bite; S.speed = clamp(S.speed + 60, K.low, max(TOP, S.speed)); S.jumping = true; S.air = 9; S.sv = -4.5; S.charge = S.soon = 0; S.was = false; } else
  S.soon = go && !push ? .16 : jump ? 0 : toward(S.soon, 0, d); // a tap just before landing still counts
  if (go || (S.soon > 0 && S.ground)) {
    if (push) {
      S.soon = 0; if (S.facing < PI / 2 && pedal > -.15) S.speed = S.speed > TOP ? S.speed : clamp(S.speed + mix(70, 230, S.charge), K.low, TOP); // every hop throws him forward
      S.vz = max(S.vz, 0) * .5 + mix(HOP, FULL, S.charge); S.jumping = S.jumped = true; S.ground = false; S.air = 9; S.sv = -3.2 - 3 * S.charge;
    }
    S.charge = 0;
  }
  S.was = jump; const stand = S.hug < .35;
  if (stand) { if (abs(pedal) > .15) S.goal = pedal > 0 ? 0 : PI; S.facing = toward(S.facing, S.goal, PI / .34 * d); }
  else S.facing = toward(S.facing, S.goal = S.facing > PI / 2 ? PI : 0, PI / .2 * d); // never hug the cheese sideways
  S.pedal = ease(S.pedal, stand ? abs(pedal) : 0, 12, d);
  if (S.ground) { // he pushes the way he faces, so braking only starts once he has turned around
    const f = stand ? cos(S.facing) * abs(pedal) : 0;
    if (f * S.speed < 0) S.speed += f * BRAKE * d; else { const u = abs(S.speed) / (f >= 0 ? TOP : BACK); if (u < 1) S.speed += f * WALK * (1 - u * u) * d; }
    S.speed += G * S.n[2] * (S.n[0] * cos(S.heading) + S.n[1] * sin(S.heading)) * .75 * d; S.speed -= S.speed * .16 * d;
    if (abs(pedal) < .1 && S.n[2] > .995) S.speed = toward(S.speed, 0, 14 * d);
  }
  S.speed = clamp(S.speed, -BACK * 1.6, TOP * 1.5); S.steer = ease(S.steer, steer, 9, d);
  S.heading += S.steer * mix(125, 78, sat(abs(S.speed) / TOP)) * PI / 180 * (S.ground ? mix(1, .7, S.hug) : AIR.turn) * d;
  if (!S.ground) S.vz -= G * d;
}
function wall(nx, ny) {
  const fx = cos(S.heading), fy = sin(S.heading), into = (fx * nx + fy * ny) * S.speed; if (into >= 0) return;
  const straight = abs(fx * nx + fy * ny); S.bonk = max(S.bonk, -into);
  if (straight > .72) S.speed *= -.38; else { S.heading += (fx * ny - fy * nx > 0 ? 1 : -1) * (S.speed >= 0 ? 1 : -1) * straight * .55; S.speed *= 1 - .45 * straight; }
  if (-into > 150) S.sv += sat(-into / 900) * 1.6;
}
function touch(b, p) {
  const d = p.map((v, i) => v - b.c[i]), o = [0, 0, 0];
  b.ax.forEach((a, i) => { const q = d[0] * a[0] + d[1] * a[1] + d[2] * a[2], e = q - clamp(q, -b.h[i], b.h[i]); for (let k = 0; k < 3; k++) o[k] += a[k] * e; });
  const l = hypot(...o); return l > R || l < 1e-4 ? null : { n: o.map(v => v / l), d: R - l };
}
function settle(on, n, d) {
  const TOP = K.top;
  if (on && (S.vz <= 1 || S.ground)) {
    if (!S.ground) { S.landed = -S.vz; S.sv += sat(-S.vz / 1000) * 5; if (S.jumping) S.hold = .1; S.jumping = false; }
    S.ground = true; S.n = n; S.vz = velocity()[2];
  } else { S.ground = false; S.n = [0, 0, 1]; }
  const fast = sat(abs(S.speed) / TOP), wrap = v => v - Math.floor(v); S.roll = (S.roll + S.speed / R * d) % (2 * PI);
  S.lean = ease(S.lean, S.steer * mix(.05, .34, fast) * (S.ground ? 1 : .6), 8, d);
  S.sv += ((.17 * S.charge - S.squash) * 420 - S.sv * 19) * d; S.squash = clamp(S.squash + S.sv * d, -.13, .24);
  S.airAmt = toward(S.airAmt, S.ground ? 0 : 1, d / .12);
  const move = S.ground ? (S.pedal > .08 ? mix(.3, 1, fast) * sat(S.pedal * 1.5) : fast * .7) : .25, a = sat(move / .22), r = sat((move - .5) / .28), h = S.hug, u = 1 - h;
  const air = h * S.airAmt, ch = (h - air) * sat(S.charge * 1.6); S.w = [u * (1 - a), u * a * (1 - r), u * a * r, h - air - ch, ch, air];
  const step = wrap(S.ph[1] + ((S.pedal > .08 ? 1.7 : .9) + 2.1 * fast) * d);
  S.ph = [wrap(S.ph[0] + d / 2.4), step, step, wrap(S.ph[3] + d / 1.6), wrap(S.ph[4] + d * mix(1.5, 3.2, S.charge)), wrap(S.ph[5] + d / .6)];
}
export function step(pedal, steer, jump, d) {
  think(pedal, steer, jump, d); let v = velocity(), on = false, gn = [0, 0, 1]; const was = S.ground, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  for (let k = 0; k < 4; k++) {
    S.p = S.p.map((q, i) => q + v[i] * d / 4);
    for (let i = max(0, S.on - 1); i < S.on + 4 && i <= END; i++) {
      const t = touch(box(i), S.p); if (!t) continue; S.p = S.p.map((q, k) => q + t.n[k] * t.d); const into = min(0, dot(v, t.n)), slide = () => { v = v.map((q, k) => q - t.n[k] * into); };
      if (t.n[2] >= .6) { if (!on || t.n[2] < gn[2]) gn = t.n; on = true; S.floor = i; if (!was) slide(); }
      else if (t.n[2] < -.5) { S.vz = min(S.vz, 0); v[2] = min(v[2], 0); }
      else { const l = hypot(t.n[0], t.n[1]); wall(t.n[0] / l, t.n[1] / l); slide(); }
    }
  }
  if (!on && was && !S.jumped) for (let drop = 1; drop <= 10 && !on; drop++) for (let i = max(0, S.on - 1); i < S.on + 4 && i <= END; i++) { // stay on the floor over small dips
    const t = touch(box(i), [S.p[0], S.p[1], S.p[2] - drop]); if (t && t.n[2] >= .6) { S.p[2] -= drop - 1; gn = t.n; on = true; break; }
  }
  settle(on && !S.jumped, gn, d); S.fresh = 0; S.perfect = false; if (S.ground && S.floor > S.on) { S.fresh = S.floor - S.on; S.on = S.floor; const p = pad(S.on), x = S.p[0] - p.x, y = S.p[1] - p.y, [a, b] = sweet(p); S.perfect = S.landed > 0 && abs(x * cos(p.yaw) + y * sin(p.yaw)) < a && abs(y * cos(p.yaw) - x * sin(p.yaw)) < b; }
  if (S.p[2] < pad(S.on).top - PLACE.fall) { respawn(S.on); return true; }
  return false;
}
begin();
