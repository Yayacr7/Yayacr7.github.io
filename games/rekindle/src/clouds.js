// Real volume in the clouds: light marched through takram's cloud shapes into a map of the sky, a strip each frame, so it costs almost nothing.
// The map keeps four things apart (light from sun or moon, light from the city below, light from the sky, what shows through), so the clouds answer a surge at once.
import * as T from 'three/webgpu';
import { Fn, Loop, clamp, dot, exp, float, max, min, mix, normalize, pow, saturate, smoothstep, texture, texture3D, uniform, uv, vec2, vec3, vec4, atan, asin, sqrt, renderOutput } from 'three/tsl';
import { unzip } from './load.js';
import { LITE } from './lite.js';

let SIZE = 640; const STRIPS = 20, dot3 = (n, f, w, d, h) => { const t = d ? new T.Data3DTexture(f, w, w, d) : new T.DataTexture(f, w, h); t.format = T.RedFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; t.name = n; return t; };
const target = () => { const r = new T.RenderTarget(SIZE, SIZE, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); r.texture.generateMipmaps = false; return r; };
let one, two, blend = uniform(0), duskMap;
const NO = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); NO.needsUpdate = true;
const mapA = texture(NO), mapB = texture(NO);
const toMap = (d) => d.xz.div(d.y.max(0).add(1)).mul(.5).add(.5);
/** x: lit by the sun or moon, y: lit by the city, z: lit by the sky, w: how much sky shows through. */
export const cloudsAt = (d) => { const st = toMap(d); if (LITE.on) return mapB.sample(st).level(0); return [[.6, 1.7], [-1.7, .6], [-.6, -1.7], [1.7, -.6]].map(([x, y]) => { const p = st.add(vec2(x / SIZE, y / SIZE)); return mix(mapA.sample(p).level(0), mapB.sample(p).level(0), blend); }).reduce((a, b) => a.add(b)).mul(.25); }; // four looks, or the grain of the march shows
const duskTex = texture(NO);
/** The evening sky, from takram's atmosphere. 1 = the brightest part, round the sun. */
export const duskAt = (d) => { const e = asin(d.y.clamp(0, 1)).div(1.5707963); return duskTex.sample(vec2(atan(d.z, d.x).div(6.2831853).add(.5), sqrt(e).clamp(.008, .992))).level(0).rgb; };

export class Clouds {
  static async open(get) {
    const [c, d] = await Promise.all(['clouds', 'dusk'].map(async (n) => unzip(await get(`assets/${n}.bin`)))), f = new Float32Array(128 * 64 * 4), h = new Uint16Array(f.length); for (let i = 0; i < 128 * 64; i++) { const s = 2 ** (d[i * 4 + 3] - 128) / 255; for (let k = 0; k < 3; k++) h[i * 4 + k] = T.DataUtils.toHalfFloat(d[i * 4 + k] * s); h[i * 4 + 3] = T.DataUtils.toHalfFloat(1); }
    duskMap = new T.DataTexture(h, 128, 64, T.RGBAFormat, T.HalfFloatType); duskMap.wrapS = T.RepeatWrapping; duskMap.magFilter = duskMap.minFilter = T.LinearFilter; duskMap.needsUpdate = true; duskTex.value = duskMap;
    const n = 64 ** 3; return new Clouds(dot3('shape', c.slice(0, n), 64, 64), dot3('detail', c.slice(n, n + 32768), 32, 32), dot3('weather', c.slice(n + 32768), 256, 0, 256));
  }
  constructor(shape, detail, weather) {
    if (LITE.on) SIZE = 256; // drawn once for each sky, not a strip each frame
    this.light = uniform(new T.Vector3(0, 1, 0)); this.drift = uniform(0); this.cover = uniform(.5); this.strip = 0; this.time = 0;
    const LOW = 900, TOP = 2000, S = texture3D(shape), D = texture3D(detail), W = texture(weather);
    const density = (p, fine) => { const h = saturate(p.y.sub(LOW).div(TOP - LOW)), q = p.add(vec3(this.drift, 0, this.drift.mul(.4))), w = W.sample(q.xz.div(26000)).level(0).r.mul(.45).add(W.sample(q.xz.div(61000).add(.31)).level(0).r.mul(.75)), cover = smoothstep(this.cover.oneMinus(), this.cover.oneMinus().add(.42), w);
      const round = smoothstep(0, .12, h).mul(smoothstep(1, .35, h)), s = S.sample(q.div(4300)).level(0).r.sub(.49).mul(1.96); let d = saturate(s.sub(cover.mul(round).oneMinus()).div(max(cover, .08))); if (fine) d = saturate(d.sub(D.sample(q.div(620)).level(0).r.oneMinus().mul(.42).mul(d.oneMinus()))); return d.mul(cover); };
    const m = this.mat = new T.NodeMaterial(); m.depthTest = m.depthWrite = false;
    m.fragmentNode = Fn(() => {
      // R: the far side of the map is the horizon, the middle is straight up
      const p = uv().sub(.5).mul(2).toVar(), r2 = dot(p, p), dir = normalize(vec3(p.x.mul(2), r2.oneMinus(), p.y.mul(2))).toVar(), up = max(dir.y, .035), a = float(LOW).div(up), b = min(float(TOP).div(up), a.add(9000)), len = b.sub(a), n = LITE.on ? 16 : 30, ds = len.div(n);
      const seen = float(1).toVar(), sun = float(0).toVar(), city = float(0).toVar(), sky = float(0).toVar(), t = a.add(ds.mul(fractNoise(p))).toVar(), mu = dot(dir, this.light), hg = (g) => float(1 - g * g).div(pow(float(1 + g * g).sub(mu.mul(2 * g)), 1.5)).mul(.0796), phase = hg(.72).mul(.55).add(hg(-.15).mul(.55)).add(hg(.93).mul(.10));
      Loop(n, () => {
        const q = dir.mul(t), d = density(q, true).toVar(), k = d.mul(.011).mul(ds), h = saturate(q.y.sub(LOW).div(TOP - LOW)), thick = float(0).toVar();
        for (const s of [60, 170, 420]) thick.addAssign(density(q.add(this.light.mul(s)), false).mul(s * .85)); const T0 = exp(thick.mul(-.011)), soft = max(T0, exp(thick.mul(-.0028)).mul(.45)), step1 = exp(k.negate()).oneMinus().mul(seen);
        sun.addAssign(step1.mul(soft).mul(phase).mul(mix(1, exp(d.mul(-7)).oneMinus(), .6))); city.addAssign(step1.mul(pow(h.oneMinus(), 2.2))); sky.addAssign(step1.mul(h.mul(.75).add(.25))); seen.mulAssign(exp(k.negate())); t.addAssign(ds);
      });
      const far = smoothstep(.03, .16, dir.y); return vec4(sun.mul(far), city.mul(far), sky.mul(far), mix(1, seen, far));
    })();
    this.quad = new T.QuadMesh(m); one = target(); two = target(); this.now = target();
  }
  /** Draw a strip; when the map is whole, start to blend towards it. all: at once (a cut, a new hour). */
  draw(renderer, dt, light, all) {
    this.time += dt; const jump = this.light.value.distanceToSquared(light) > .01; if (jump || !this.ready) all = true; if (LITE.on && !all) return; if (all) { this.strip = 0; this.light.value.copy(light); }
    if (this.strip === 0) { this.drift.value = this.time * 14; this.light.value.copy(light); } const keep = renderer.getRenderTarget(), clear = renderer.autoClear, h = all ? SIZE : SIZE / STRIPS; renderer.autoClear = false;
    this.now.scissorTest = true; this.now.scissor.set(0, all ? 0 : this.strip * h, SIZE, h); renderer.setRenderTarget(this.now); this.quad.render(renderer); renderer.setRenderTarget(keep); renderer.autoClear = clear;
    this.strip = all ? 0 : this.strip + 1; blend.value = Math.min(1, blend.value + 1 / STRIPS); if (all || this.strip >= STRIPS) { const old = one; one = two; two = this.now; this.now = old; mapA.value = one.texture; mapB.value = two.texture; blend.value = 0; this.strip = 0; if (all) { mapA.value = two.texture; blend.value = 1; } } this.ready = true;
  }
}
const fractNoise = (p) => dot(p.mul(SIZE / 2), vec2(.06711056, .00583715)).fract().mul(52.9829189).fract();
