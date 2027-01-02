// The rest of Manhattan: rivers, piers, bridges, parks and fifty thousand buildings (Tools/Blender/manhattan.py). One small number for each
// building says which shape it uses; its place, size and stone are looked up on the graphics card. Near ones are full shapes, far ones plain boxes.
import * as T from 'three/webgpu';
import {
  Discard, Fn, abs, attribute, cameraPosition, clamp, dot, exp, float, floor, fract, fwidth, int, ivec2, max, min, mix, normalize, normalLocal, normalWorldGeometry, positionLocal, positionWorld, pow, reflect, saturate, select, sin, smoothstep, step,
  texture, textureLoad, uniform, uniformArray, varying, vec2, vec3, vec4,
} from 'three/tsl';
import { ModelFile } from './load.js';
import { U, hash } from './surface.js';
import { duskAt } from './clouds.js';
import { LITE } from './lite.js';

const SUN = vec3(-.8612, .2353, .4506).normalize(), MOON = vec3(-.45, .62, .64).normalize(), SEA = -3, W = 256, CELL = 420;
export const HORIZON = { sun: uniform(new T.Vector3(1, .63, .39)), power: uniform(0) };
// stone, steel and glass:         colour          bay  floor wide  high | how much glass shines, how rough the colour varies
const STYLE = [[.16, .19, .22, 1.7, 3.8, .90, .84, 1, .3], [.47, .40, .315, 2.7, 3.6, .46, .56, .55, 1], [.22, .135, .105, 2.6, 3.3, .42, .52, .45, 1], [.42, .41, .39, 3.4, 3.5, .66, .48, .6, .8], [.055, .06, .068, 1.6, 3.9, .80, .78, .9, .3], [.42, .305, .205, 2.5, 3.4, .44, .54, .5, 1], [.56, .54, .50, 2.2, 3.7, .60, .60, .7, .6]];
const S1 = uniformArray(STYLE.map((s) => new T.Vector4(s[0], s[1], s[2], s[7]))), S2 = uniformArray(STYLE.map((s) => new T.Vector4(...s.slice(3, 7))));
const boats = uniformArray(Array.from({ length: 7 }, () => new T.Vector4())); // x, z, and which way it is going
let lay, use, chart; // shadow and height; street, pavement, grass or path

const spot = (P) => P.xz.sub(chart.xy).div(chart.z), on = (s) => step(0, s.x).mul(step(0, s.y)).mul(step(s.x, 1)).mul(step(s.y, 1));
/** 1 in the evening sun, 0 in the long shadow of the towers to the west. */
const sunlit = (P) => { const s = spot(P); return mix(1, smoothstep(-1.5, 2.5, P.y.sub(texture(lay, s).level(0).r.mul(510))), on(s)); };
const sky = (d) => duskAt(vec3(d.x, max(d.y, .02), d.z)).mul(vec3(1.6, 1.75, 2.1));
/** The light on anything out here, by night and in the evening. */
const light = (P, N, sun) => {
  const up = N.y.mul(.5).add(.5), deep = smoothstep(-10, 120, P.y).mul(.72).add(.28), night = vec3(.020, .030, .052).mul(saturate(dot(N, MOON)).mul(2.6).add(.30)).add(vec3(.055, .032, .014).mul(U.share).mul(smoothstep(60, 0, P.y)));
  const bounce = vec3(.30, .17, .10).mul(smoothstep(-.2, .9, dot(N, vec3(.8, 0, -.5)))).mul(.55);
  return mix(night, HORIZON.sun.mul(HORIZON.power).mul(saturate(dot(N, SUN))).mul(sun).div(2.3).add(mix(vec3(.15, .125, .13), vec3(.24, .285, .39), up).mul(.92).add(bounce).mul(deep)), U.dusk);
};
/** Dead and grey until the city remembers. */
const asleep = (c) => { const l = dot(c, vec3(.2126, .7152, .0722)); return mix(mix(vec3(l).mul(vec3(.72, .82, 1)), c, .25), c, max(max(U.share, U.all), U.dusk)); };
/** Share of the pixel covered by [a, b] of a repeating cell, with a soft edge the size of one pixel. */
const bar = (x, half, w) => { const d = fract(x).sub(.5).abs(), e = max(w, .02); return smoothstep(half.add(e.mul(.5)), half.sub(e.mul(.5)), d); };

function wall(info) {
  const m = new T.MeshBasicNodeMaterial(), who = attribute('who', 'uint').toInt(), px = ivec2(who.mod(W), who.div(W)), A = textureLoad(info, px.mul(ivec2(1, 2))).toVar(), B = textureLoad(info, px.mul(ivec2(1, 2)).add(ivec2(0, 1))).toVar();
  const size = vec3(A.z, B.x, A.w), part = varying(attribute('mat', 'uint').toFloat()), a = varying(A).mul(2).add(.5).floor().div(2), b = varying(B).add(.5).floor(); // whole numbers again: a hair's difference across a wall would make its windows flicker
  // Water tanks and cooling plant come in metres, everything else is one unit wide.
  m.positionNode = positionLocal.mul(size).add(vec3(A.x, -.5, A.y));
  if (LITE.on) { // Safe graphics: stone, rows of windows, one look at the long shadows
    const s1 = varying(S1.element(B.y.add(.5).toInt())), s2 = varying(S2.element(B.y.add(.5).toInt())), own = varying(fract(sin(A.x.mul(.0131).add(A.y.mul(.0217)).add(B.z.div(255))).mul(4375.5)));
    m.colorNode = Fn(() => {
      const P = positionWorld, N = normalWorldGeometry, seed = b.z.div(255), along = mix(P.x.sub(a.x).add(a.z.mul(.5)), P.z.sub(a.y).add(a.w.mul(.5)), step(N.z.abs(), N.x.abs())), u = along.div(s2.x), y = P.y.div(s2.y), wx = fwidth(u), wy = fwidth(y), fine = smoothstep(.9, .3, max(wx, wy)), up = step(.5, N.y.abs());
      const pane = mix(s2.z.mul(s2.w), bar(u, s2.z.mul(.5), wx).mul(bar(y, s2.w.mul(.5), wy)), fine).mul(up.oneMinus()).mul(step(part, .5)).toVar(), stone = mix(s1.rgb, vec3(.24, .23, .215), up).mul(seed.mul(.5).add(.72)).mul(light(P, N, sunlit(P.add(N.mul(2.5))))), r0 = hash(vec3(floor(u), floor(y), seed.mul(91.7)));
      const awake = max(saturate(U.share.mul(1.08).sub(own).mul(14)), U.all), lit = mix(float(.24), step(r0, .28), fine).mul(awake).mul(mix(1.15, .38, U.dusk)), glass = mix(vec3(.008, .012, .020), mix(vec3(.13, .10, .09), vec3(.34, .25, .21), smoothstep(0, 180, P.y)).mul(s1.w.mul(.6).add(.5)), U.dusk).add(vec3(1, .64, .33).mul(lit).mul(r0.mul(2).add(.5)));
      return vec4(asleep(mix(stone, glass, pane)), 1);
    })(); return m;
  }
  m.colorNode = Fn(() => {
    const P = positionWorld, N = normalWorldGeometry, seed = b.z.div(255).toVar(), k = int(b.y.add(.5)), s1 = S1.element(k).toVar(), s2 = S2.element(k).toVar();
    const side = step(N.z.abs(), N.x.abs()), wide = mix(a.z, a.w, side), along = mix(P.x.sub(a.x), P.z.sub(a.y), side), slope = N.y.abs(), up = step(.5, slope);
    const cols = max(1, floor(wide.div(s2.x.mul(seed.mul(.4).add(.85))).add(.5))), rise = s2.y.mul(fract(seed.mul(7.3)).mul(.18).add(.92)), u = along.div(wide).add(.5).mul(cols), y = P.y.div(rise), w = vec2(fwidth(u), fwidth(y)), id = vec2(floor(u), floor(y));
    const fine = smoothstep(.75, .25, max(w.x, w.y)).toVar(), hw = s2.z.mul(.5), hh = s2.w.mul(.5), shop = smoothstep(5.2, 4.6, P.y).mul(step(s1.w, .9));
    const glassAt = mix(bar(u, hw, w.x).mul(bar(y, hh, w.y)), bar(u.mul(.5), float(.42), w.x).mul(smoothstep(4.0, 3.6, P.y)).mul(smoothstep(.2, .5, P.y)), shop), mean = s2.z.mul(s2.w), u3 = vec2(u.div(3), y.div(4)), w3 = vec2(fwidth(u3.x), fwidth(u3.y)), mid = smoothstep(.8, .3, max(w3.x, w3.y)), broad = mix(mean, bar(u3.x, float(.34), w3.x).mul(bar(y.div(9), float(.44), fwidth(y.div(9)))).mul(mean.mul(1.75).min(.95)).mul(hash(vec3(floor(u3), seed.mul(41))).mul(.5).add(.75)), mid), pane = mix(broad, glassAt, fine).mul(up.oneMinus()).mul(step(part, .5).add(step(1.5, part).mul(step(part, 2.5)).mul(.35))).toVar();
    // Piers, sills and the ledges every few floors, weather running down from them
    const r0 = hash(vec3(id, seed.mul(91.7))), band = bar(y.div(floor(seed.mul(5).add(4))), float(.06), w.y.div(6)).mul(fine), streak = hash(vec3(floor(u.mul(2)), seed.mul(17), 2)).mul(fine).mul(.10), tone = seed.mul(.5).add(.72).toVar();
    const base = s1.rgb.mul(tone).mul(mix(vec3(1), vec3(1.08, .98, .88), fract(seed.mul(13)))).mul(float(1).sub(streak)).mul(mix(1, 1.28, band)).mul(mix(.55, 1, smoothstep(0, 9, P.y))).toVar();
    const wp = floor(P.xz.div(3.1)), roof = mix(vec3(.10, .098, .095), vec3(.40, .385, .36), step(.45, fract(seed.mul(5.7)))).mul(hash(vec3(wp, seed.mul(3))).mul(.22).add(.86)).mul(mix(1, .8, smoothstep(.42, .5, max(P.x.sub(a.x).div(a.z).abs(), P.z.sub(a.y).div(a.w).abs()))));
    const crown = mix(base.mul(1.15), mix(vec3(.20, .30, .26), vec3(.45, .34, .20), step(.5, fract(seed.mul(3.1)))), step(.62, fract(seed.mul(9.1)))), dark = vec3(.12, .115, .11).mul(tone);
    const flat = select(part.greaterThan(2.5), dark, select(part.greaterThan(1.5), crown, select(up.greaterThan(.5), roof, base)));
    const sun = sunlit(P.add(N.mul(2.5))).toVar(), V = normalize(P.sub(cameraPosition)), wob = hash(vec3(id, seed)).sub(.5).mul(.035).mul(fine), R = normalize(reflect(V, normalize(N.add(vec3(wob, wob.mul(.6), wob))))).toVar(), F = pow(saturate(dot(V, N).negate()).oneMinus(), 4).mul(.75).add(.12).mul(s1.w.mul(.6).add(.5)).toVar();
    // What the panes show: the sky over the roofs opposite, and the towers below that line.
    const over = smoothstep(-.02, .10, R.y.sub(hash(vec3(floor(P.x.add(P.z).add(R.x.mul(70)).div(23)), 1, seed)).mul(.26)).add(P.y.mul(.0011))), city = vec3(.17, .13, .12).mul(.7), glint = pow(saturate(dot(R, SUN)), 90).mul(9).mul(sun);
    const mirrored = mix(city, sky(R), over).add(HORIZON.sun.mul(glint)), inside = vec3(.020, .022, .026).mul(r0.add(.5)), blind = step(.72, fract(r0.mul(5.1))).mul(.16).mul(fine);
    const L = light(P, N, sun).toVar(), wallC = flat.mul(L).toVar(), paneNight = vec3(.006, .009, .016).add(vec3(.02, .03, .05).mul(F)), paneC = mix(paneNight, mix(inside.add(vec3(.8, .7, .55).mul(blind).mul(L)), mirrored, saturate(F)), U.dusk);
    // Lamps behind the panes, once that building has remembered
    const own = fract(sin(a.x.mul(.0131).add(a.y.mul(.0217)).add(seed)).mul(4375.5)), awake = max(saturate(U.share.mul(1.08).sub(own).mul(14)), U.all), floorOn = hash(vec3(id.y, seed.mul(91), 1.3)), lit = mix(float(.24), step(r0, floorOn.mul(mix(.34, .16, U.dusk)).add(mix(.24, .01, U.dusk))), fine).mul(awake).mul(mix(1.15, .38, U.dusk)).add(shop.mul(awake).mul(.8));
    const lamp = mix(vec3(1, .62, .30), vec3(.78, .86, 1), step(.76, fract(r0.mul(7)))).mul(lit).mul(r0.mul(.7).add(.5));
    return vec4(asleep(mix(wallC, paneC.add(lamp), pane)), 1);
  })();
  return m;
}

function land() {
  const m = new T.MeshBasicNodeMaterial();
  m.colorNode = Fn(() => {
    const P = positionWorld, N = normalWorldGeometry, s = spot(P), k = textureLoad(use, ivec2(s.mul(chart.w))).r.mul(255).toVar(), known = on(s).toVar(), part = varying(attribute('mat', 'uint').toFloat());
    const n1 = hash(floor(P.mul(.5))), n2 = sin(P.x.mul(.047)).mul(sin(P.z.mul(.061))).mul(.5).add(.5), n3 = hash(floor(P.div(3))), far = smoothstep(1400, 300, P.distance(cameraPosition));
    const street = vec3(.075, .073, .074).mul(n1.mul(.07).mul(far).add(.96)), pave = vec3(.33, .31, .285).mul(n3.mul(.05).mul(far).add(.96)), grass = mix(vec3(.095, .125, .035), vec3(.20, .165, .045), n2).mul(n1.mul(.35).mul(far).add(.8)), path = vec3(.30, .265, .22);
    // Cars and cabs on the streets seen from the air, a speck each.
    const q = vec2(P.x.div(7.5), P.z.div(3.4)), c = hash(vec3(floor(q), 7)), f = fract(q), car = step(.80, c).mul(step(.18, f.x)).mul(step(f.x, .80)).mul(step(.22, f.y)).mul(step(f.y, .78)).mul(far), paint = select(c.greaterThan(.945), vec3(.75, .42, .03), mix(vec3(.05), vec3(.62), fract(c.mul(31))));
    const downtown = select(k.lessThan(32), mix(street, paint, car), select(k.lessThan(96), pave, select(k.lessThan(160), grass, path)));
    const uptown = mix(mix(street, pave, .5), grass, step(.5, part)), top = mix(uptown, downtown, known.mul(step(part, 1.5))), rock = vec3(.24, .215, .19).mul(n3.mul(.4).add(.7)).mul(smoothstep(-3.2, -1.2, P.y).mul(.65).add(.35));
    const pool = fract(P.xz.div(vec2(27, 18))).sub(.5).mul(vec2(27, 18)); // round pools under the street lamps
    const L = light(P, N, sunlit(P.add(vec3(0, .6, 0)))), lamps = vec3(1, .58, .26).mul(.16).mul(U.share).mul(step(k, 96)).mul(U.dusk.oneMinus()).mul(exp(dot(pool, pool).mul(-.018)).mul(1.5).add(.12));
    return vec4(asleep(mix(rock, top, step(.5, N.y)).mul(L).add(lamps.mul(step(.5, N.y)))), 1);
  })();
  return m;
}

function iron() {
  const m = new T.MeshBasicNodeMaterial(), part = varying(attribute('mat', 'uint').toFloat()), tint = uniform(new T.Color()).onObjectUpdate(({ object }) => object.userData.tint);
  m.colorNode = Fn(() => { const P = positionWorld, N = normalWorldGeometry, course = hash(floor(P.div(vec3(2.6, 1.1, 2.6)))).mul(.25).add(.82), c = select(part.greaterThan(2.5), vec3(.13, .125, .12), select(part.greaterThan(1.5), vec3(.22, .215, .21), select(part.greaterThan(.5), vec3(.16, .155, .15), tint.mul(course)))); return vec4(asleep(c.mul(light(P, N, sunlit(P.add(N))))), 1); })();
  return m;
}

function leaves(info) {
  const m = new T.MeshBasicNodeMaterial(), t = attribute('tree', 'vec4'), part = varying(attribute('mat', 'uint').toFloat()), seed = varying(t.w), id = t.w.mul(2.4), sway = sin(U.time.mul(1.1).add(id)).mul(.09).mul(smoothstep(2, 9, positionLocal.y)), c = id.cos(), s = id.sin(), p = positionLocal.mul(t.z);
  m.positionNode = vec3(p.x.mul(c).add(p.z.mul(s)).add(t.x).add(sway), p.y.sub(.5), p.z.mul(c).sub(p.x.mul(s)).add(t.y));
  const n = varying(vec3(normalLocal.x.mul(c).add(normalLocal.z.mul(s)), normalLocal.y, normalLocal.z.mul(c).sub(normalLocal.x.mul(s)))), a = seed.div(255);
  m.colorNode = Fn(() => {
    const P = positionWorld, near = smoothstep(260, 60, P.distance(cameraPosition)).toVar(), h3 = (k) => hash(floor(P.mul(k).add(sin(P.zxy.mul(k * 1.9)).mul(.6)))), cl = h3(1.3).mul(.45).add(h3(3.7).mul(.5)).mul(near).add(mix(.82, .42, near)), N = normalize(n.add(vec3(h3(2.1), h3(2.9), h3(3.3)).sub(.5).mul(near).mul(1.5))), kind = fract(a.mul(7.7));
    // Close to, a crown is leaves with sky between them: more gaps toward its edge.
    const face = dot(normalize(n), normalize(cameraPosition.sub(P))).abs(); Discard(near.mul(part.lessThan(.5).select(1, 0)).mul(smoothstep(.75, .1, face).mul(.8).add(.10)).greaterThan(h3(4.6)));
    const col = select(kind.lessThan(.34), vec3(.25, .20, .045), select(kind.lessThan(.46), vec3(.27, .145, .04), select(kind.lessThan(.50), vec3(.19, .07, .03), vec3(.125, .145, .04)))).mul(a.mul(.5).add(.75)).mul(cl), sun = sunlit(P.add(vec3(0, 1, 0)));
    const V = normalize(P.sub(cameraPosition)), through = pow(saturate(dot(V, SUN)), 3).mul(sun).mul(U.dusk).mul(1.5); // light coming through the leaves
    return vec4(asleep(select(part.greaterThan(.5), vec3(.09, .07, .055), col).mul(light(P, N, sun).mul(smoothstep(1, 7, P.y).mul(.6).add(.4)).add(HORIZON.sun.mul(through)))), 1);
  })();
  return m;
}

/** The harbour. Reflections walk through the height map, so the towers stand in the water upside down where they should. */
function sea(steps) {
  if (LITE.on) { // Safe graphics: ripples, the sky, and the path of the sun
    const o = new T.MeshBasicNodeMaterial(); o.colorNode = Fn(() => {
      const P = positionWorld, eye = P.sub(cameraPosition), L = eye.length(), V = eye.div(L), t = U.time, calm = smoothstep(4200, 150, L).mul(.10).add(.012), a = P.x.mul(.11).add(P.z.mul(.07)).add(t.mul(.5)), b = P.z.mul(.16).sub(P.x.mul(.05)).add(t.mul(.7)), N = normalize(vec3(a.sin().add(b.mul(2.3).sin().mul(.5)).mul(calm), 1, b.cos().add(a.mul(1.9).cos().mul(.5)).mul(calm))), R = reflect(V, N).toVar(); R.y.assign(R.y.abs().add(.004));
      const F = pow(saturate(dot(V, N).negate()).oneMinus(), 5).mul(.9).add(.05), above = mix(vec3(.012, .019, .040), sky(R), U.dusk), path = pow(saturate(dot(R, SUN)), 120).mul(6).mul(U.dusk), deep = mix(vec3(.0025, .005, .009), vec3(.026, .046, .052), U.dusk);
      return vec4(asleep(mix(deep, above, F).add(HORIZON.sun.mul(path).mul(F.add(.1)))), 1);
    })(); return o;
  }
  const m = new T.MeshBasicNodeMaterial(), noise = (p) => { const i = floor(p), f = fract(p), u = f.mul(f).mul(f.mul(-2).add(3)), h = (x, y) => fract(sin(dot(i.add(vec2(x, y)), vec2(127.1, 311.7))).mul(43758.5453)); return mix(mix(h(0, 0), h(1, 0), u.x), mix(h(0, 1), h(1, 1), u.x), u.y); };
  m.colorNode = Fn(() => {
    const P = positionWorld, eye = P.sub(cameraPosition), L = eye.length().toVar(), V = eye.div(L).toVar(), t = U.time, calm = smoothstep(5200, 200, L).mul(.88).add(.12), foam = float(0).toVar(), tilt = vec2(0).toVar();
    const wave = (p) => noise(p.mul(.055).add(vec2(t.mul(.10), t.mul(.05)))).mul(1.5).add(noise(p.mul(.21).sub(vec2(t.mul(.27), t.mul(.12)))).mul(.55)).add(noise(p.mul(.83).add(vec2(t.mul(.6), 0))).mul(.17));
    const e = max(L.mul(.0016), .25), h0 = wave(P.xz), hx = wave(P.xz.add(vec2(e, 0))), hz = wave(P.xz.add(vec2(0, e))); tilt.assign(vec2(hx.sub(h0), hz.sub(h0)).div(e).mul(.42));
    for (let i = 0; i < 7; i++) { // wakes: two arms and a churned track that slowly closes
      const b = boats.element(i), d = P.xz.sub(b.xy), back = dot(d, b.zw).negate(), off = d.x.mul(b.w).sub(d.y.mul(b.z)), big = select(int(i).lessThan(2), float(1), float(.42)), len = big.mul(760), k = back.div(len), arm = off.abs().sub(back.mul(.20).add(big.mul(5))), live = step(0, back).mul(saturate(k.oneMinus()));
      const track = exp(off.div(big.mul(6).add(back.mul(.022))).pow(2).negate()), edge = exp(arm.div(big.mul(2.4).add(back.mul(.02))).pow(2).negate()); foam.addAssign(track.mul(.75).add(edge.mul(.7)).mul(live).mul(live).mul(noise(P.xz.mul(.5)).mul(.7).add(.4))); tilt.addAssign(vec2(b.w, b.z.negate()).mul(edge.mul(live).mul(.35).mul(sin(arm.mul(.8)))));
    }
    const N = normalize(vec3(tilt.x.mul(calm).negate(), 1, tilt.y.mul(calm).negate())).toVar(), R = reflect(V, N).toVar(); R.y.assign(R.y.abs().add(.004)); R.assign(normalize(R));
    const F = pow(saturate(dot(V, N).negate()).oneMinus(), 5).mul(.94).add(.035).toVar(), hit = float(0).toVar(), high = float(0).toVar(), at = vec3(0).toVar();
    for (let i = 0; i < steps; i++) { const d = float(24 * 1.62 ** (i * 14 / steps)).mul(hash(vec3(P.xz.mul(.3).floor(), i)).mul(.22).add(.9)), Q = P.add(R.mul(d)), s = spot(Q), h = texture(lay, s).level(0).g.mul(510).mul(on(s)), is = smoothstep(-1, 4, h.sub(Q.y).sub(3)).mul(hit.oneMinus()); at.assign(mix(at, Q, is)); high.assign(mix(high, h, is)); hit.assign(max(hit, is)); }
    const shade = sunlit(at.add(vec3(-3, 0, 2))).mul(.55), tower = mix(vec3(.008, .011, .018).add(vec3(.10, .06, .028).mul(U.share)), vec3(.17, .145, .14).add(HORIZON.sun.mul(HORIZON.power).mul(.055).mul(shade)), U.dusk);
    const mu = saturate(dot(R, SUN)), path = pow(mu, 420).mul(26).add(pow(mu, 40).mul(.9)).mul(hit.oneMinus()).mul(sunlit(P.add(vec3(0, 3, 0)))), moon = pow(saturate(dot(R, MOON)), 160).mul(.5).mul(hit.oneMinus());
    const above = mix(vec3(.012, .019, .040), sky(R), U.dusk), sheen = mix(above, tower, hit).add(HORIZON.sun.mul(path).mul(U.dusk)).add(vec3(.5, .65, 1).mul(moon).mul(U.dusk.oneMinus()));
    const deep = mix(vec3(.0025, .005, .009), vec3(.020, .040, .046).add(vec3(.02, .015, .008).mul(h0)), U.dusk), c = mix(deep, sheen, F), white = light(P, vec3(0, 1, 0), sunlit(P)).mul(.62);
    return vec4(asleep(mix(c, white, saturate(foam.mul(.8)))), 1);
  })();
  return m;
}

export class Island {
  static async open(get, scene, q) {
    const f = await ModelFile.open(await get('assets/island.bin')), s = new Island(), I = s.info = f.info, blob = ([a, n], Type) => new Type(f.bytes.slice(a, a + n).buffer), M = I.map;
    s.near = { safe: 110, low: 420, medium: 750, high: 1300 }[q.name] ?? 750; s.scene = scene;
    const img = await createImageBitmap(new Blob([await get('assets/island.webp')]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), n = s.n = img.width, cv = new OffscreenCanvas(n, n), g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const px = g.getImageData(0, 0, n, n).data, two = new Uint8Array(n * n * 2), one = new Uint8Array(n * n); s.tall = new Uint8Array(n * n);
    for (let i = 0; i < n * n; i++) { two[i * 2] = px[i * 4]; two[i * 2 + 1] = s.tall[i] = px[i * 4 + 1]; one[i] = px[i * 4 + 2]; }
    lay = new T.DataTexture(two, n, n, T.RGFormat); lay.magFilter = lay.minFilter = T.LinearFilter; lay.unpackAlignment = 1; lay.needsUpdate = true; use = new T.DataTexture(one, n, n, T.RedFormat); use.unpackAlignment = 1; use.needsUpdate = true; chart = vec4(M.x, M.z, M.size, n);
    // every building: x, z, width, depth / height, stone, seed, shape
    const at = blob(I.blobs.b_at, Int16Array), is = blob(I.blobs.b_is, Uint8Array), N = s.count = I.buildings, rows = Math.ceil(N / W), data = new Float32Array(W * rows * 2 * 4); s.at = at; s.is = is;
    for (let i = 0; i < N; i++) { const a = ((i / W | 0) * 2 * W + i % W) * 4, b = a + W * 4; data.set([at[i * 2] / 2, at[i * 2 + 1] / 2, is[i * 6], is[i * 6 + 1]], a); data.set([is[i * 6 + 2] * 2, is[i * 6 + 4], is[i * 6 + 5], is[i * 6 + 3]], b); }
    const info = new T.DataTexture(data, W, rows * 2, T.RGBAFormat, T.FloatType); info.needsUpdate = true;
    const shape = (name) => { const m = f.meshes[name], p = f.read(m.pos, m.n, Uint16Array), nr = f.read(m.nor, m.n, Int8Array), pos = new Float32Array(m.n * 3), nor = new Float32Array(m.n * 3), mat = new Uint32Array(m.n); for (let i = 0; i < m.n; i++) { for (let j = 0; j < 3; j++) { pos[i * 3 + j] = p[i * 4 + j] / 65535 * m.span + m.lo[j]; nor[i * 3 + j] = nr[i * 4 + j] / 127; } mat[i] = p[i * 4 + 3]; } const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('mat', new T.BufferAttribute(mat, 1)); g.setIndex(new T.BufferAttribute(f.index(m), 1)); return g; };
    const box = new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), plain = new T.InstancedBufferGeometry(); { const idx = [...box.index.array].filter((_, i) => (i / 6 | 0) !== 3); plain.setIndex(new T.BufferAttribute(new Uint16Array(idx), 1)); plain.setAttribute('position', box.attributes.position); plain.setAttribute('normal', box.attributes.normal); plain.setAttribute('mat', new T.BufferAttribute(new Uint32Array(box.attributes.position.count), 1)); }
    const mat = wall(info), put = (g, m, name) => { const o = new T.Mesh(g, m); o.frustumCulled = false; o.name = name; scene.add(o); (s.all ??= []).push(o); return o; };
    s.kinds = [...I.kit.map(shape), plain].map((g, i) => { const most = i < I.kit.length ? 6000 : N, a = new T.InstancedBufferAttribute(new Uint32Array(most), 1); a.setUsage(T.DynamicDrawUsage); g.setAttribute('who', a); g.instanceCount = 0; return { a, g, n: 0, most, o: put(g, mat, 'island') }; });
    const cells = new Map(); for (let i = 0; i < N; i++) { const x = at[i * 2] / 2, z = at[i * 2 + 1] / 2, k = Math.floor(x / CELL) + ',' + Math.floor(z / CELL); let c = cells.get(k); if (!c) cells.set(k, c = { x: (Math.floor(x / CELL) + .5) * CELL, z: (Math.floor(z / CELL) + .5) * CELL, h: 0, list: [] }); c.h = Math.max(c.h, is[i * 6 + 2] * 2); c.list.push(i); } s.cells = [...cells.values()];
    // land, bridges, piers
    const ground = land(), metal = iron(); for (const name of ['L_island', 'L_far']) { const o = put(plainOf(shape(name)), ground, name); o.renderOrder = 1; } put(plainOf(shape('L_piers')), metal, 'piers').userData.tint = new T.Color(.26, .22, .18);
    for (const [name, c] of [['X_stone', [.46, .37, .27]], ['X_steel', [.22, .30, .38]], ['X_truss', [.40, .33, .34]]]) put(plainOf(shape(name)), metal, name).userData.tint = new T.Color(...c);
    // trees
    const ta = blob(I.blobs.t_at, Int16Array), ti = blob(I.blobs.t_is, Uint8Array); s.trees = Array.from({ length: I.trees }, (_, i) => [ta[i * 2] / 2, ta[i * 2 + 1] / 2, ti[i * 2] / 100, ti[i * 2 + 1]]); const leaf = leaves(); s.woods = ['T_tree', 'T_far'].map((n) => { const g = shape(n), a = new T.InstancedBufferAttribute(new Float32Array(I.trees * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute('tree', a); g.instanceCount = 0; return { a, g, n: 0, o: put(g, leaf, 'trees') }; });
    // water
    const w = put(new T.PlaneGeometry(24000, 24000).rotateX(-Math.PI / 2), sea({ low: 6, medium: 10, high: 16 }[q.name] ?? 10), 'water'); w.position.y = SEA; w.renderOrder = 2;
    // boats go up and down their own lanes
    const lanes = [[[-1250, 2300], [-1330, -2600], 7], [[1050, 2500], [340, 1060], 6], [[-1080, -1900], [-1010, 1900], 11], [[1160, 330], [1900, -420], 8], [[-300, 1500], [900, 1800], 9], [[-1500, 900], [-300, 2400], 10], [[-1450, -500], [-1500, 1600], 9]]; const G = [plainOf(shape('B_ferry')), plainOf(shape('B_launch'))];
    s.boats = lanes.map(([a, b, v], i) => { const o = put(G[i < 2 ? 0 : 1], metal, 'boat'); o.userData.tint = new T.Color(...(i < 2 ? [.72, .36, .10] : [.75, .74, .70])); o.position.y = SEA; return { o, a, b, v, len: Math.hypot(b[0] - a[0], b[1] - a[1]), i }; });
    s.eye = new T.Vector3(1e9, 0, 0); s.way = new T.Vector3(); return s;
  }
  /** Roof height here (0 on the ground, sea level on the water). For flying and landing out there. */
  roof(x, z) { const M = this.info.map, i = Math.floor((x - M.x) / M.size * this.n), j = Math.floor((z - M.z) / M.size * this.n); return i < 0 || j < 0 || i >= this.n || j >= this.n ? 0 : this.tall[j * this.n + i] * 2; }
  update(cam, time) {
    for (const { o, a, b, v, len, i } of this.boats) { const t = (time * v / len + i * .37) % 2, k = t < 1 ? t : 2 - t, d = t < 1 ? 1 : -1, x = (b[0] - a[0]) / len * d, z = (b[1] - a[1]) / len * d; o.position.set(a[0] + (b[0] - a[0]) * k, SEA + Math.sin(time * .9 + i) * .12, a[1] + (b[1] - a[1]) * k); o.rotation.y = Math.atan2(-z, x); boats.array[i].set(o.position.x, o.position.z, x, z); }
    const e = cam.position, way = cam.getWorldDirection(tv); if (e.distanceToSquared(this.eye) < 20 * 20 && way.dot(this.way) > .9993 && cam.fov === this.fov) return; this.eye.copy(e); this.way.copy(way); this.fov = cam.fov;
    // The list is made for a slightly wider view than the lens, so turning the head does not need a new one each frame.
    const wide = tc.copy(cam); wide.fov = Math.min(140, cam.fov + 9); wide.near = 1; wide.updateProjectionMatrix(); wide.updateMatrixWorld(); tf.setFromProjectionMatrix(tm.multiplyMatrices(wide.projectionMatrix, wide.matrixWorldInverse));
    const { at, is, kinds, near } = this, K = kinds.length - 1; for (const k of kinds) k.n = 0; const low = e.y < 60;
    for (const c of this.cells) {
      const far = Math.max(0, Math.hypot(c.x - e.x, c.z - e.z) - CELL * .75); ts.center.set(c.x, c.h / 2, c.z); ts.radius = Math.hypot(CELL * .75, c.h / 2); if (!tf.intersectsSphere(ts)) continue;
      for (const i of c.list) {
        const h = is[i * 6 + 2] * 2, x = at[i * 2] / 2 - e.x, z = at[i * 2 + 1] / 2 - e.z, d = Math.hypot(x, z);
        if (low && far > 260 && Math.abs(at[i * 2 + 1]) > 260 && (h - e.y) / d < .055) continue; // from the street, the near roofs hide it
        if (LITE.on && h / d < (low ? .03 : .018) && d > 500) continue; // too small to miss
        const k = d < near + h * h * .09 ? is[i * 6 + 3] : K, o = kinds[k].n < kinds[k].most ? kinds[k] : kinds[K]; o.a.array[o.n++] = i;
      }
    }
    for (const k of kinds) { k.g.instanceCount = k.n; k.o.visible = k.n > 0; k.a.clearUpdateRanges(); k.a.addUpdateRange(0, k.n); k.a.needsUpdate = true; }
    const [A, B] = this.woods; A.n = B.n = 0; for (const t of this.trees) { const d = Math.hypot(t[0] - e.x, t[1] - e.z); if (d > (LITE.on ? 1100 : 6500) || (low && d > (LITE.on ? 200 : 500))) continue; ts.center.set(t[0], 5, t[1]); ts.radius = 9; if (!tf.intersectsSphere(ts)) continue; const o = d < near * .6 ? A : B; o.a.array.set(t, o.n++ * 4); }
    for (const o of [A, B]) { o.g.instanceCount = o.n; o.o.visible = o.n > 0; o.a.clearUpdateRanges(); o.a.addUpdateRange(0, o.n * 4); o.a.needsUpdate = true; }
  }
}
const plainOf = (g) => { const o = new T.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); return o; };
const tc = new T.PerspectiveCamera(), tf = new T.Frustum(), tm = new T.Matrix4(), ts = new T.Sphere(), tv = new T.Vector3();
