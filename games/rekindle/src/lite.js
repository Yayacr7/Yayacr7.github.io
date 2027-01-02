// Safe graphics: the same city for a computer with no graphics card, or a weak one. One picture and one sum of lamps for each point, no shadows,
// no second passes. The lamps are the very ones the full picture uses, so a street that is lit there is lit here.
import * as T from 'three/webgpu';
import { Fn, If, Loop, acesFilmicToneMapping, dot, float, int, interleavedGradientNoise, length, max, mix, pass, pow, saturate, screenCoordinate, screenUV, smoothstep, step, uniform, uniformArray, vec2, vec3, vec4 } from 'three/tsl';
import { LOOK } from './post.js';
import { U } from './surface.js';
import { SURGE } from './memory.js';

/** Set once, before anything is made. */
export const LITE = { on: false };
const LAMPS = 7, V4 = () => Array.from({ length: LAMPS }, () => new T.Vector4());
const L = {
  n: uniform(0, 'int'), at: uniformArray(V4()), rgb: uniformArray(V4()), // place + reach, colour + how it fades
  beam: uniform(new T.Vector4(0, -1, 0, -2)), edge: uniform(1), // the first lamp is the one with a direction: a torch, or a lamp on a pole
  sun: uniform(new T.Vector3(0, 1, 0)), sunRgb: uniform(new T.Vector3()), up: uniform(new T.Vector3()), down: uniform(new T.Vector3()),
};

const M = { n: uniform(0, 'int'), rooms: uniform(0, 'int'), at: uniformArray(Array.from({ length: 8 }, () => new T.Vector4())), lo: uniform(new T.Vector3()), hi: uniform(new T.Vector3()) };
/** Only the surges that are out there, and one box round all the rooms: most of a street is outside it and is done after one look. */
export function shareMemoryLite(m) {
  const S = m.field.spheres, R = m.rooms.rooms; S.forEach((s, i) => M.at.array[i].set(...s.p, s.r)); M.n.value = S.length; M.rooms.value = R.length;
  M.lo.value.set(...[0, 1, 2].map((k) => Math.min(...R.map((r) => r.lo[k])))); M.hi.value.set(...[0, 1, 2].map((k) => Math.max(...R.map((r) => r.hi[k]))));
}
const soft = (r, d) => { const t = saturate(r.sub(d).div(SURGE.soft)); return t.mul(t).mul(float(3).sub(t.mul(2))); };
/** The same answer as memoryAt in surface.js, for less work. x: remembered 0-1, y: which room (0 outdoors). */
export const memoryLite = Fn(([P]) => {
  const out = vec2(0, 0).toVar();
  If(U.all.lessThan(1), () => { Loop({ start: int(0), end: M.n, type: 'int', condition: '<' }, ({ i }) => { const s = M.at.element(i); out.x.assign(max(out.x, soft(s.w, P.distance(s.xyz)).mul(step(.001, s.w)))); }); });
  If(P.greaterThanEqual(M.lo).all().and(P.lessThanEqual(M.hi).all()), () => { Loop({ start: int(0), end: M.rooms, type: 'int', condition: '<' }, ({ i }) => {
    If(P.greaterThanEqual(U.roomLo.element(i).xyz).all().and(P.lessThanEqual(U.roomHi.element(i).xyz).all()), () => { const w = U.roomWave.element(i); out.assign(vec2(soft(w.w, P.distance(w.xyz)).mul(step(.001, w.w)), float(i).add(1))); }); }); });
  return vec2(max(out.x, U.all), out.y);
});

/** Light on a matt surface. N: which way it faces. soft: how far light creeps round an edge (skin, cloth). room: which room it is in, 0 outdoors. */
export const litAt = Fn(([P, N, soft, room, open]) => {
  const wrap = (d) => saturate(d.add(soft).div(soft.add(1))), sum = mix(L.down, L.up, N.y.mul(.5).add(.5)).mul(open).toVar();
  sum.addAssign(L.sunRgb.mul(wrap(dot(N, L.sun))).mul(mix(1, .10, step(.5, room)))); // no shadow map here, so a roof simply keeps the sun out
  Loop({ start: int(0), end: L.n, type: 'int', condition: '<' }, ({ i }) => {
    const a = L.at.element(i), c = L.rgb.element(i), to = a.xyz.sub(P), d = max(length(to), .05), w = to.div(d), cut = saturate(float(1).sub(pow(d.div(a.w), 4))), fall = pow(d, c.w.negate()).mul(cut.mul(cut));
    const cone = mix(1, smoothstep(L.beam.w, L.edge, dot(w.negate(), L.beam.xyz)), step(float(i), .5)); sum.addAssign(c.rgb.mul(fall).mul(wrap(dot(N, w))).mul(cone));
  });
  return sum.div(Math.PI);
});

const v = new T.Vector3();
/** Copies the lamps of the stage into the shaders. */
export function shareLamps(stage) {
  const w = stage.world, inside = (l) => l.userData.room?.value, here = w.roomOf(stage.memory, stage.camera.position), list = [], k = w.key, K = k.userData.rgb.value;
  const put = (l, c, room) => { const e = Math.max(c.x, c.y, c.z); if (e < .002 || (room !== undefined && room !== here)) return; list.push([l, c, e / Math.max(.3, l.position.distanceTo(stage.camera.position)) ** 2]); };
  for (const l of w.pool) put(l, l.userData.rgb.value, inside(l)); put(w.flash, w.flashRgb.value); put(w.rim, w.rimRgb.value); list.sort((a, b) => b[2] - a[2]);
  const at = L.at.array, rgb = L.rgb.array, on = Math.max(K.x, K.y, K.z) > .002; at[0].set(...k.position.toArray(), k.distance || 24); rgb[0].set(K.x, K.y, K.z, k.decay); if (!on) rgb[0].set(0, 0, 0, 1);
  v.subVectors(k.target.position, k.position).normalize(); L.beam.value.set(v.x, v.y, v.z, Math.cos(k.angle)); L.edge.value = Math.cos(k.angle * (1 - k.penumbra));
  let n = 1; for (const [l, c] of list.slice(0, LAMPS - 1)) { at[n].set(l.position.x, l.position.y, l.position.z, l.distance || 30); rgb[n].set(c.x, c.y, c.z, l.decay); n++; } L.n.value = n;
  const s = stage.key; v.subVectors(s.position, s.target.position).normalize(); L.sun.value.copy(v); L.sunRgb.value.set(s.color.r, s.color.g, s.color.b).multiplyScalar(s.intensity * .62); // some of it would have been in shadow
  const f = stage.fill, sky = .9 + .9 * stage.dusk; L.up.value.set(f.color.r, f.color.g, f.color.b).multiplyScalar(f.intensity * sky); L.down.value.set(f.groundColor.r, f.groundColor.g, f.groundColor.b).multiplyScalar(f.intensity * 2.2).addScaledVector(L.sunRgb.value, .05);
}

/** Dark, grey and blue until a surge has been here; the thin bright edge of the wave as it goes by. */
export const wake = (c, mem, person, P) => {
  const l = dot(c, vec3(.2126, .7152, .0722)), dead = mix(vec3(l), c, mix(.20, .8, U.dusk)).mul(mix(vec3(.70, .80, .98), vec3(1, .95, .92), U.dusk)), d = P.distance(U.pulse.xyz).sub(U.pulse.w);
  return mix(dead, c, saturate(mem.add(person))).add(U.accent.mul(pow(saturate(d.abs().mul(-3).add(1)), 2)).mul(U.pulseOn).mul(3.5));
};

/** One pass and one sheet of glass over it: exposure, film curve, a dark corner, a hit, a fade. */
export class LitePost {
  constructor(renderer, scene, camera) {
    this.renderer = renderer; this.scene = scene; this.camera = camera; const main = this.main = pass(scene, camera, { samples: 0 }), tex = main.getTextureNode('output'), z = main.getViewZNode().negate();
    const p = this.pipe = new T.RenderPipeline(renderer); p.outputColorTransform = false;
    p.outputNode = Fn(() => {
      const st = screenUV, mid = st.sub(.5), fog = mix(vec3(.020, .029, .050), vec3(.34, .235, .185), U.dusk).add(vec3(.05, .032, .018).mul(U.share)), thick = z.div(-900).exp().oneMinus().mul(step(z, 8000)).mul(.72);
      let c = acesFilmicToneMapping(mix(tex.sample(st).rgb, fog, thick), LOOK.exposure).toVar(); c.assign(pow(max(c, 0), vec3(1 / 2.2)));
      const l = dot(c, vec3(.299, .587, .114)); c.assign(mix(vec3(l), c, LOOK.style.mul(.35).add(1.04)));
      const near = step(z, LOOK.figure.w).mul(step(LOOK.figure.z, z)); c.assign(mix(c, mix(mix(LOOK.accent.mul(.95).add(.05), vec3(.03, .02, .05), step(.4, l)), c, near), LOOK.freeze));
      const vig = smoothstep(.95, .25, length(mid)); c.mulAssign(mix(.66, 1, vig)); c.assign(mix(c, vec3(.5, .02, .05), LOOK.hurt.mul(vig.oneMinus()).mul(.8)));
      c.addAssign(interleavedGradientNoise(screenCoordinate.add(U.time.mul(61.7).fract().mul(97))).sub(.5).mul(.02)); return vec4(max(c, 0).mul(LOOK.fade.oneMinus()), 1);
    })();
  }
  render() { this.pipe.render(); }
  dispose() { this.pipe.dispose(); this.main.dispose(); }
}
