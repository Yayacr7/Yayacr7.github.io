// Every surface in the city and on the people, in two materials. What a point is made of comes from a small table,
// so a whole building is one draw. World Memory is part of the surface: dark, grey and dead until a surge reaches it.
import * as T from 'three/webgpu';
import {
  Fn, If, attribute, cameraPosition, color, diffuseColor, dot, float, floor, fract, int, ivec2, max, min, mix, normalMap, normalView, normalWorldGeometry, positionViewDirection, positionWorld,
  pow, saturate, select, sin, smoothstep, step, texture, textureLoad, uniform, uniformArray, uv, varying, vec2, vec3, vec4, roughness, metalness,
} from 'three/tsl';
import { SURGE } from './memory.js';

const V4 = (n) => Array.from({ length: n }, () => new T.Vector4());
export const U = {
  mem: uniformArray(V4(8)), roomLo: uniformArray(V4(8)), roomHi: uniformArray(V4(8)), roomWave: uniformArray(V4(8)),
  all: uniform(1), share: uniform(0), pulse: uniform(new T.Vector4()), pulseOn: uniform(0), time: uniform(0), dusk: uniform(0), indoor: uniform(0),
  accent: uniform(new T.Color(.12, .55, 1)), wet: uniform(1),
};

/** Copies the state of a Memory into the shaders. */
export function shareMemory(m, time) {
  m.field.spheres.forEach((s, i) => U.mem.array[i].set(...s.p, s.r));
  for (let i = m.field.spheres.length; i < 8; i++) U.mem.array[i].set(0, -999, 0, 0);
  m.rooms.rooms.forEach((r, i) => { U.roomLo.array[i].set(...r.lo, 1); U.roomHi.array[i].set(...r.hi, r.leak); U.roomWave.array[i].set(...r.from, r.awake ? r.r : 0); });
  U.all.value = m.all; U.share.value = Math.max(m.share, m.all); U.time.value = time;
  const p = m.pulse; if (p) { U.pulse.value.set(...p.p, p.r); U.pulseOn.value = (1 - p.r / (SURGE.radius * 1.9)) ** 1.2; } else U.pulseOn.value = 0;
}

const inside = (P, i) => { const a = U.roomLo.element(i), b = U.roomHi.element(i); return a.w.mul(step(a.x, P.x)).mul(step(a.y, P.y)).mul(step(a.z, P.z)).mul(step(P.x, b.x)).mul(step(P.y, b.y)).mul(step(P.z, b.z)); };
const soft = (r, d) => { const t = saturate(r.sub(d).div(SURGE.soft)); return t.mul(t).mul(float(3).sub(t.mul(2))); };
/** x: remembered 0-1, y: which room (0 = outdoors, 1-8). */
export const memoryAt = Fn(([P]) => {
  const m = float(0).toVar(), room = float(0).toVar(), rm = float(0).toVar();
  for (let i = 0; i < 8; i++) { const s = U.mem.element(i); m.assign(max(m, soft(s.w, P.distance(s.xyz)).mul(step(.001, s.w)))); }
  for (let i = 0; i < 8; i++) {
    const w = U.roomWave.element(i), k = inside(P, i);
    room.assign(mix(room, float(i + 1), k)); rm.assign(mix(rm, soft(w.w, P.distance(w.xyz)).mul(step(.001, w.w)), k));
  }
  return vec2(max(U.all, select(room.greaterThan(.5), rm, m)), room);
});

/** The travelling edge of a surge, drawn: a hard line, printed dots behind it, and scattered ink ahead. */
export const pulseAt = Fn(([P]) => {
  const d = P.distance(U.pulse.xyz).sub(U.pulse.w), line = pow(saturate(d.abs().mul(-7).add(1)), 2).mul(2.2);
  const g = P.mul(3.2), q = fract(g).sub(.5).length(), trail = saturate(d.add(4).div(4)).mul(step(d, 0));
  const dots = smoothstep(trail.mul(.62), trail.mul(.62).sub(.09), q).mul(trail);
  return line.add(dots.mul(.55)).mul(U.pulseOn);
});

export const hash = Fn(([p]) => fract(sin(dot(p, vec3(127.1, 311.7, 74.7))).mul(43758.5453)));

// ---- the table: one column for each material in kit.py
const KIND = { plain: 0, skin: 1, cloth: 2, hair: 3, eye: 4, road: 5, paint: 6, screen: 7 };
let table, layersC, layersN, maxLayer;
export function makeTable(materials, layers) {
  const n = materials.length, px = new Float32Array(n * 4 * 4), all = [...layers, 'Paper'];
  materials.forEach(([name, col, rough, metal, emi, power, tex, metres], i) => {
    const people = /Skin|Lips|Eye|Hair|Pupil|Teeth/.test(name);
    const cloth = /Denim|Coat(Olive|Black)$|Hoodie|Knit|Shirt|Trouser|Jacket|Linen|Upholst|Awning/.test(name);
    const kind = /Skin|Lips/.test(name) ? 'skin' : /Hair/.test(name) ? 'hair' : /Eye|Pupil/.test(name) ? 'eye' : cloth ? 'cloth' : /Asphalt|Sidewalk/.test(name) ? 'road' : /Car|Cab|^MI_White$/.test(name) ? 'paint' : 'plain';
    const layer = kind === 'skin' ? all.indexOf('Plaster') : all.indexOf(tex);
    const at = (r) => (r * n + i) * 4;
    px.set([...col, rough], at(0));
    px.set([...(emi ?? [0, 0, 0]).map((v) => v * Math.min(power, 12)), metal], at(1));
    // layer, extra tiling, normal strength, how much of the texture's colour shows
    px.set(kind === 'skin' ? [layer, 26, .05, .14] : [layer, 1, layer < 0 ? 0 : cloth ? .8 : 1, layer < 0 ? 0 : 1], at(2));
    px.set([KIND[kind], people ? 1 : 0, 0, 0], at(3));
  });
  table = new T.DataTexture(px, n, 4, T.RGBAFormat, T.FloatType); table.needsUpdate = true;
}

/** Cuts the texture sheet into the layers of an array texture. */
export async function loadLayers(urls, count, size, renderer) {
  const make = async (url, srgb) => {
    const img = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none' });
    const cv = new OffscreenCanvas(size, size), g = cv.getContext('2d', { willReadFrequently: true }), all = new Uint8Array(size * size * 4 * count), s = img.width / 4;
    for (let i = 0; i < count; i++) { g.drawImage(img, (i % 4) * s, (i >> 2) * s, s, s, 0, 0, size, size); all.set(g.getImageData(0, 0, size, size).data, i * size * size * 4); }
    img.close();
    const t = new T.DataArrayTexture(all, size, size, count);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.flipY = false;
    t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t;
  };
  [layersC, layersN] = await Promise.all([make(urls[0], true), make(urls[1], false)]); maxLayer = count - 1;
}

/** Light through skin and fuzz on cloth, on top of the normal physical model. */
class LivingModel extends T.PhysicalLightingModel {
  constructor(kind) { super(); this.kind = kind; }
  direct(input, builder) {
    super.direct(input, builder);
    const { lightDirection, lightColor, reflectedLight } = input, nl = normalView.dot(lightDirection), nv = saturate(normalView.dot(positionViewDirection));
    const skin = this.kind.equal(KIND.skin).select(1, 0), cloth = this.kind.equal(KIND.cloth).select(1, 0), hair = this.kind.equal(KIND.hair).select(1, 0);
    // Red travels furthest under skin, so the edge of a shadow on a face is warm.
    const wrap = vec3(.34, .14, .08), lit = saturate(vec3(nl).add(wrap).div(wrap.add(1))).sub(saturate(nl));
    reflectedLight.directDiffuse.addAssign(lightColor.mul(diffuseColor.rgb).mul(lit).mul(skin.mul(.11)));
    const fuzz = pow(nv.oneMinus(), 3).mul(saturate(nl.add(.35)));
    reflectedLight.directDiffuse.addAssign(lightColor.mul(diffuseColor.rgb.add(.02)).mul(fuzz).mul(cloth.mul(.35)));
    const through = pow(saturate(positionViewDirection.negate().dot(lightDirection)), 4).mul(hair);
    reflectedLight.directDiffuse.addAssign(lightColor.mul(diffuseColor.rgb.add(.01)).mul(through).mul(.22));
  }
}

class Surface extends T.MeshStandardNodeMaterial {
  static get type() { return 'RekindleSurface'; }
  constructor(p) { super(p); }
  setupLightingModel() { return this.userData.living ? new LivingModel(this.userData.kind) : super.setupLightingModel(); }
  setupOutput(builder, out) {
    const { mem, person, isDrawn } = this.userData, C = out.rgb, luma = C.dot(vec3(.2126, .7152, .0722));
    // Blackout: moonlit, not flat grey. A third of the colour stays, and the shadows lean blue.
    const dark = mix(vec3(luma), C, mix(.34, .8, U.dusk)).mul(mix(vec3(.70, .80, .98), vec3(1, .95, .92), U.dusk));
    const m = saturate(mem.x.add(person.mul(.6)));
    return super.setupOutput(builder, vec4(mix(dark, C, m).add(isDrawn ? U.accent.mul(pulseAt(positionWorld)).mul(3) : 0), out.a));
  }
}

const cell = (id, row) => textureLoad(table, ivec2(id, int(row)));
/** opts: living (people), glass */
export function makeSurface({ living = false, glass = false, side = T.FrontSide } = {}) {
  const id = varying(int(attribute('mat', 'uint')).toFloat().add(.01)).toInt().toVar();
  const m = new Surface({ side }), a = cell(id, 0).toVar(), b = cell(id, 1).toVar(), c = cell(id, 2).toVar(), d = cell(id, 3).toVar();
  const P = positionWorld, at = memoryAt(P).toVar(), mem = at.x;
  const layer = int(c.x.clamp(0, maxLayer)), st = uv().mul(c.y), pic = texture(layersC, st).depth(layer).rgb, bump = texture(layersN, st).depth(layer).rgb;
  // Dirt and age at the scale of a wall, so nothing looks tiled.
  const flat = normalWorldGeometry.y.abs().greaterThan(.6), W = select(flat, P.xz, vec2(P.x.add(P.z), P.y)), grime = texture(layersC, W.mul(.083)).depth(int(3)).r, big = texture(layersC, W.mul(.021).add(.37)).depth(int(3)).r;
  const outdoors = at.y.lessThan(.5).select(1, 0);
  let base = mix(a.rgb, a.rgb.mul(2).min(1).mul(pic), c.w), rough = a.w, metal = b.w;
  if (!living) {
    base = base.mul(mix(.80, 1.16, saturate(grime.add(big).mul(.95).sub(.1)))).mul(mix(1, smoothstep(-.2, 1.1, P.y.add(grime.mul(.9))).mul(.35).add(.65), outdoors));
    // Damp streets: standing water in the low patches, a sheen in between.
    const road = d.x.equal(KIND.road).select(1, 0).mul(outdoors).mul(U.wet).mul(select(flat, 1, 0));
    const water = smoothstep(.50, .60, texture(layersC, P.xz.mul(.031)).depth(int(3)).r.mul(.6).add(texture(layersC, P.zx.mul(.11)).depth(int(0)).r.mul(.4))).mul(road).toVar();
    rough = mix(rough.mul(mix(1, .62, road)), .045, water); base = base.mul(mix(1, .45, water)); m.userData.water = water;
    const steep = float(1).sub(water.mul(.93));
    m.normalNode = normalMap(vec3(bump.x, bump.y.oneMinus(), bump.z), vec2(c.z.mul(steep)));
  } else m.normalNode = normalMap(vec3(bump.x, bump.y.oneMinus(), bump.z), vec2(c.z));
  // Metal skies: car paint is a dark coat under a clear one.
  const paint = d.x.equal(KIND.paint).select(1, 0);
  rough = mix(rough, .16, paint); if (living) rough = mix(rough, max(rough, .56), d.x.equal(KIND.skin).select(1, 0));
  const dead = float(1).sub(mem).mul(d.y.oneMinus());
  m.colorNode = vec4(base.mul(mix(1, .74, dead)), 1);
  m.roughnessNode = mix(rough, max(rough, .5), dead.mul(.75).mul(m.userData.water ? m.userData.water.oneMinus() : 1)).clamp(.04, 1);
  m.metalnessNode = metal;
  // How much open sky a point sees: little at the bottom of a canyon, almost none in a room.
  m.aoNode = mix(mix(.34, 1, smoothstep(0, 60, P.y)), U.indoor, outdoors.oneMinus());
  // Lamps come back one by one, with a stutter, as the wave goes past.
  const seed = hash(floor(P.div(vec3(2.4, 3.2, 2.4)))), stutter = step(.45, hash(vec3(seed.mul(91), floor(U.time.mul(17)), 3))), warm = smoothstep(.35, .95, mem);
  m.emissiveNode = b.rgb.mul(warm).mul(mix(stutter, 1, smoothstep(.8, 1, mem)));
  Object.assign(m.userData, { living, kind: d.x, mem: at, person: d.y, isDrawn: true });
  if (glass) {
    m.transparent = true; m.depthWrite = false; m.side = T.DoubleSide;
    const f = pow(saturate(normalView.dot(positionViewDirection).abs()).oneMinus(), 4);
    m.colorNode = vec4(vec3(.012, .016, .018), mix(.10, .8, f)); m.roughnessNode = float(.05); m.metalnessNode = float(0); m.emissiveNode = vec3(0);
  }
  return m;
}

/** Towers out to eight kilometres. Each has its own moment to wake: the skyline is the progress bar. */
export function makeSkyline() {
  const m = new T.MeshBasicNodeMaterial(), P = positionWorld, N = normalWorldGeometry, centre = uv().mul(1000);
  const id = fract(sin(centre.x.mul(.131).add(centre.y.mul(.217))).mul(4375.5453)), awake = max(saturate(U.share.mul(1.08).sub(id).mul(14)), U.all);
  const u = select(N.x.abs().greaterThan(N.z.abs()), P.z, P.x), k = vec2(floor(u.div(3.4)), floor(P.y.div(3.9))), f = vec2(fract(u.div(3.4)), fract(P.y.div(3.9)));
  const r = hash(vec3(k, id.mul(37.7))), row = hash(vec3(k.y, id.mul(91.7), 1.3)), far = smoothstep(500, 1600, P.distance(cameraPosition));
  const glass = step(.22, f.x).mul(step(f.x, .78)).mul(step(.30, f.y)).mul(step(f.y, .82)), on = step(r, row.mul(.30).add(.30)), wall = step(N.y.abs(), .5);
  // Too far away to see one window: the same light, spread.
  const lit = mix(glass.mul(on).mul(r.mul(.9).add(.5)), float(.10), far).mul(wall).mul(awake);
  const moon = saturate(N.dot(vec3(-.45, .62, .64))), body = vec3(.020, .026, .040).mul(moon.mul(1.7).add(.55)).mul(id.mul(.7).add(.65)).mul(mix(1, glass.mul(.5).oneMinus(), far.oneMinus()));
  const evening = vec3(.34, .17, .10).mul(saturate(N.dot(vec3(-.93, .22, -.2))).mul(1.1).add(.12));
  m.colorNode = vec4(mix(body, evening, U.dusk).add(mix(vec3(1, .66, .34), vec3(.72, .85, 1), step(.72, fract(r.mul(7)))).mul(lit).mul(1.5)), 1);
  return m;
}
export { mix, saturate, smoothstep };
