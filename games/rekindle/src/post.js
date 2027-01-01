// The camera and the ink: everything that happens to the picture after the city is drawn.
import * as T from 'three/webgpu';
import * as TSL from 'three/tsl';
import {
  Fn, acesFilmicToneMapping, cameraPosition, dot, float, floor, fract, interleavedGradientNoise, length, max, metalness, min, mix, mrt, normalView, normalize, output, pass, pow, renderOutput, roughness, saturate, screenCoordinate, screenSize, screenUV,
  select, sin, smoothstep, sqrt, step, uniform, uniformArray, vec2, vec3, vec4, velocity, packNormalToRGB, unpackRGBToNormal, sample, getViewPosition, rtt, convertToTexture, atan, exp, texture,
} from 'three/tsl';
import { N8AONode } from 'n8ao-webgpu';
import { duskAt } from './clouds.js';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { dof } from 'three/addons/tsl/display/DepthOfFieldNode.js';
import { fxaa } from 'three/addons/tsl/display/FXAANode.js';
import { ssr } from 'three/addons/tsl/display/SSRNode.js';
import { traa } from 'three/addons/tsl/display/TRAANode.js';
import { U, memoryAt, pulseAt } from './surface.js';
import { moonDir, SUN } from './sky.js';
import { godrays } from 'three/addons/tsl/display/GodraysNode.js';
import { bilateralBlur } from 'three/addons/tsl/display/BilateralBlurNode.js';
const sunDir = uniform(SUN);
export const RAYS = { rgb: uniform(new T.Color(1, .6, .3)), power: uniform(.4) };

export const LOOK = {
  style: uniform(.1), freeze: uniform(0), accent: uniform(new T.Color(.12, .55, 1)), focus: uniform(5), blur: uniform(0), fringe: uniform(0), fade: uniform(0), grain: uniform(.03), exposure: uniform(1), calm: uniform(0), hurt: uniform(0), speed: uniform(0), figure: uniform(new T.Vector4()), clean: uniform(0),
};
const V = (n) => Array.from({ length: n }, () => new T.Vector4());
/** Lamps for the haze: position + reach, colour + room. */
export const GLOW = { at: uniformArray(V(6)), rgb: uniformArray(V(6)) };

export class Post {
  static async open(renderer, scene, camera, key, q) { // the denoiser is WebGPU only (compute shaders), so it is a file of its own that other browsers never load
    let clean = null; if (q.ssr && renderer.backend.isWebGPUBackend) try { globalThis.rekindleThree = { webgpu: T, tsl: TSL }; clean = (await import(new URL('denoise.js', location.href).href)).default; q.traa = true; } catch (e) { console.info('reflections without the denoiser:', e.message); }
    return new Post(renderer, scene, camera, key, q, clean);
  }
  constructor(renderer, scene, camera, key, q, clean) {
    this.renderer = renderer; this.camera = camera; this.q = q; this.parts = [];
    const proj = this.invP = uniform(new T.Matrix4()), view = this.invV = uniform(new T.Matrix4()); this.eye = uniform(new T.Vector3());
    const main = this.main = pass(scene, camera, { samples: 0 }); const layers = { output, normal: vec4(packNormalToRGB(normalView), output.a) };
    if (q.ssr) layers.metalrough = vec2(metalness, roughness); if (q.traa) layers.velocity = velocity;
    main.setMRT(mrt(layers)); main.getTexture('normal').type = T.UnsignedByteType; if (q.ssr) main.getTexture('metalrough').type = T.UnsignedByteType;
    const colour = main.getTextureNode('output'), depth = main.getTextureNode('depth'), z = main.getViewZNode(), normalTex = main.getTextureNode('normal'), normals = sample((st) => unpackRGBToNormal(normalTex.sample(st).rgb));
    let lit = colour.rgb;

    // Where the picture is remembered: every effect below leans on this, so the whole look arrives with the wave, not at once.
    const where = (st) => view.mul(vec4(getViewPosition(st, depth.sample(st).r, proj), 1)).xyz;
    let wake = U.share; if (q.wake) { const w = rtt(Fn(() => vec4(memoryAt(where(screenUV)), 0, 1))()); w.setResolutionScale?.(.5); wake = w.sample(screenUV).r; }
    // N8AO: contact shadow under every car, sill and shoe. Faint in the blackout, deep where the city has come back.
    if (q.ao) {
      const n8 = new Contact({ beautyNode: colour, beautyTexture: main.getTexture('output'), depthNode: depth, depthTexture: main.getTexture('depth'), normalNode: null, normalTexture: null, scene, camera }, !renderer.backend.isWebGPUBackend), C = n8.configuration;
      Object.assign(C, { transparencyAware: false, gammaCorrection: false, halfRes: true, aoSamples: q.ao, denoiseSamples: 6, denoiseRadius: 10, aoRadius: 1.7, distanceFalloff: 1, intensity: 4, biasOffset: .025, renderMode: 1 }); this.n8 = n8; this.parts.push(n8);
      const shade = n8.getTextureNode().sample(screenUV).r; lit = lit.mul(mix(1, shade, mix(.55, 1, wake))); if (/look=ao/.test(location.search)) lit = vec3(shade).mul(.4);
    }
    // True reflections of the street in the water on it.
    if (q.ssr) {
      const mr = main.getTextureNode('metalrough'), smooth = smoothstep(.92, .6, mr.g).mul(step(.02, mr.g)); // the far city writes nothing here (0): it draws its own reflections
      const r = ssr(colour, depth, normals, { metalnessNode: smoothstep(.42, .06, mr.g).mul(step(.02, mr.g)), roughnessNode: mr.g, reflectNonMetals: true, camera });
      r.maxDistance.value = 26; r.thickness.value = .6; r.quality.value = .45; r.resolutionScale = .5; r.intensity.value = 1; this.parts.push(r);
      if (clean) { const c = clean(r.getTextureNode(), { camera, depth, normal: normalTex, normalSpace: 'view', normalEncoding: 'packed', velocity: main.getTextureNode('velocity'), roughness: mr.g }); this.parts.push(c); this.clean = c; lit = lit.add(c.rgb.mul(mix(.26, .62, wake)).mul(smooth)); }
      else { const soft = bilateralBlur(r.getTextureNode()); this.parts.push(soft); const s = soft.getTextureNode().sample(screenUV); lit = lit.add(s.rgb.mul(s.a).mul(mix(.26, .62, wake)).mul(smooth)); }
    }

    // Air: haze that settles in the canyon, and light you can see on its way from every lamp.
    const air = Fn(() => {
      const st = screenUV, d = depth.sample(st).r, vp = getViewPosition(st, d, proj), far = step(.999999, d), wp = view.mul(vec4(vp, 1)).xyz.toVar(), eye = this.eye, ray = wp.sub(eye), L = length(ray).toVar(), dir = ray.div(L);
      const inRoom = memoryAt(eye).y.greaterThan(.5).select(1, 0).toVar(), len = min(L, 900), k = float(.034);
      // exponential height fog, solved along the ray
      const dy = dir.y.mul(k), thick = exp(eye.y.mul(k).negate()).mul(select(dy.abs().lessThan(1e-4), len, exp(dy.mul(len).negate()).oneMinus().div(dy)));
      const near = q.wake ? Array.from({ length: q.wake }, (_, i) => memoryAt(eye.add(dir.mul(min(L, 46).mul((i + .6) / q.wake)))).x).reduce((a, b) => a.add(b)).div(q.wake) : U.share, wake = max(U.share.mul(.6), near).toVar(), moon = pow(saturate(dir.dot(moonDir)), 8), dens = mix(float(.0042), .0032, wake).mul(mix(1, .5, U.dusk)).mul(mix(1, .25, inRoom));
      const fog = saturate(exp(thick.mul(dens).negate()).oneMinus()).mul(mix(1, .55, far)).mul(mix(.92, .8, U.dusk));
      const night = mix(vec3(.020, .029, .050), vec3(.075, .050, .037), wake.mul(.75)).add(vec3(.05, .065, .095).mul(moon)), hue = mix(night, duskAt(normalize(vec3(dir.x, max(dir.y, .03), dir.z))).mul(1.5).add(vec3(.10, .065, .07)).add(vec3(.6, .27, .09).mul(pow(saturate(dir.dot(sunDir)), 6))), U.dusk);
      const glow = vec3(0).toVar();
      for (let i = 0; i < q.glow; i++) {
        const l = GLOW.at.element(i), c = GLOW.rgb.element(i), q0 = l.xyz.sub(eye), t = q0.dot(dir), h = sqrt(max(q0.dot(q0).sub(t.mul(t)), .015)), end = min(L, 60);
        // light gathered along the ray from a point lamp: the airlight integral
        const seen = atan(end.sub(t).div(h)).sub(atan(t.negate().div(h))).div(h), cone = mix(.35, 1, smoothstep(.4, -.2, eye.add(dir.mul(t.clamp(0, end))).y.sub(l.y)));
        glow.addAssign(c.rgb.mul(seen).mul(cone).mul(smoothstep(l.w.mul(1.1), 0, h)));
      }
      // The wave, hanging in the air as a thin shell of light.
      const o = eye.sub(U.pulse.xyz), b = o.dot(dir), cc = o.dot(o).sub(U.pulse.w.mul(U.pulse.w)), disc = b.mul(b).sub(cc), root = sqrt(max(disc, 0)), t1 = b.negate().add(root), t0 = b.negate().sub(root);
      const rim = pow(saturate(float(1).sub(root.div(max(U.pulse.w, .5)))), 3), shell = step(0, disc).mul(rim).mul(step(0, t1).mul(step(t1, L)).add(step(0, t0).mul(step(t0, L)))).mul(U.pulseOn);
      glow.addAssign(U.accent.mul(shell).mul(.55));
      // Remembered air is gold: the dust the wave lifted, lit by lamps that were not there a second ago.
      const gold = vec3(1, .60, .26).mul(near).mul(min(L, 46).div(46)).mul(exp(max(wp.y, 0).mul(-.045))).mul(mix(1, .3, inRoom)).mul(U.dusk.oneMinus()).mul(.016);
      // The whole depth of the city: thin air over miles, bluer by night, gold toward the evening sun.
      const miles = exp(min(L, 9000).mul(-1.5e-4).mul(exp(eye.y.mul(-.0011)).mul(.6).add(.4))).oneMinus().mul(smoothstep(200, 4200, L)).mul(far.oneMinus()).mul(mix(.30, 1, U.dusk)), veil = fog.oneMinus().mul(miles.oneMinus()).oneMinus();
      const gild = mix(hue, vec3(.50, .34, .235).mul(saturate(dir.dot(sunDir)).mul(.7).add(.5)), U.dusk.mul(miles).mul(.8)); return vec4(gild.mul(veil).add(gold).add(glow.mul(.0060)), veil.oneMinus());
    })();
    const airTex = rtt(air); this.airTex = airTex; airTex.setResolutionScale?.(q.airScale);
    const a = airTex.sample(screenUV); lit = lit.mul(a.a).add(a.rgb);
    // Sun or moon between the towers and through the blinds: the shadow map says which air is lit.
    if (q.rays) {
      const g = this.rays = godrays(depth, camera, key); g.raymarchSteps.value = q.rays; g.resolutionScale = .5; g.density.value = .85; g.maxDensity.value = .8; g.distanceAttenuation.value = 1.2; this.parts.push(g);
      const soft = bilateralBlur(g.getTextureNode()); this.parts.push(soft); lit = lit.add(RAYS.rgb.mul(soft.getTextureNode().sample(screenUV).r).mul(RAYS.power));
    }
    let picture = vec4(max(lit, 0), 1);
    if (q.traa) { const t = traa(convertToTexture(picture), depth, main.getTextureNode('velocity'), camera); this.parts.push(t); picture = t; }
    const sharp = convertToTexture(picture);
    if (q.dof) { const f = dof(sharp, z, LOOK.focus, LOOK.focus.mul(.42).add(.12), LOOK.blur); this.parts.push(f); picture = f; } else picture = sharp;
    const pictureTex = convertToTexture(picture), b = bloom(pictureTex, .34, .62, 1.0); b.smoothWidth.value = .6; this.parts.push(b); this.bloom = b;

    // ---- tone, then ink
    const finish = Fn(() => {
      const st = screenUV, mid = st.sub(.5), off = mid.mul(LOOK.fringe.mul(dot(mid, mid)).mul(.05)), blurs = LOOK.speed.mul(smoothstep(.12, .7, length(mid)));
      let c = vec3(pictureTex.sample(st.add(off)).r, pictureTex.sample(st).g, pictureTex.sample(st.sub(off)).b).toVar();
      if (q.speed) { const j = interleavedGradientNoise(screenCoordinate); for (let i = 1; i < 5; i++) c.addAssign(pictureTex.sample(st.sub(mid.mul(blurs.mul(.035).mul(j.add(i)).div(4)))).rgb.mul(step(.001, blurs))); c.divAssign(step(.001, blurs).mul(4).add(1)); }
      c.addAssign(b.getTextureNode().sample(st).rgb);
      c.assign(acesFilmicToneMapping(c, LOOK.exposure));
      // cool shadows, warm lights, a little contrast
      const l0 = dot(c, vec3(.299, .587, .114)); c.assign(mix(c, c.mul(vec3(.93, .985, 1.10)), smoothstep(.35, 0, l0).mul(step(z.negate(), LOOK.clean).mul(-.8).add(1)))); c.assign(mix(c, c.mul(vec3(1.05, 1.0, .93)), smoothstep(.35, 1, l0)));
      c.assign(pow(max(c, 0), vec3(1 / 2.2)));
      const luma = dot(c, vec3(.299, .587, .114)), S = LOOK.style, px = vec2(1).div(screenSize), scale = screenSize.y.div(1080), D = z.negate(), near = saturate(D.sub(15).div(70)).oneMinus().mul(smoothstep(LOOK.clean, LOOK.clean.add(.5), D)); // no ink on a face in close-up
      const g = screenCoordinate.div(scale), r = vec2(g.x.mul(.927).sub(g.y.mul(.375)), g.x.mul(.375).add(g.y.mul(.927))).div(7), q2 = fract(r).sub(.5), rad = length(q2);
      const zAt = (x, y) => main.getViewZNode().negate() && viewDepth(depth, st.add(px.mul(vec2(x, y))), camera), print = S.mul(near).mul(saturate(S.sub(.12).mul(3)));
      // Halftone in the shadows only.
      const dots = saturate(saturate(luma.div(.30).oneMinus()).mul(.62).sub(rad).mul(6)); c.assign(mix(c, c.mul(vec3(.30, .26, .44)), dots.mul(print).mul(.85)));
      const dl = zAt(-1.3, 0), dr = zAt(1.3, 0), du = zAt(0, 1.3), dd = zAt(0, -1.3), d0 = max(D, .5), edge = max(max(dl.sub(D).abs(), dr.sub(D).abs()), max(du.sub(D).abs(), dd.sub(D).abs())).div(d0);
      const n = (x, y) => normals.sample(st.add(px.mul(vec2(x, y)))), dx = n(1.3, 0).sub(n(-1.3, 0)), dy = n(0, 1.3).sub(n(0, -1.3)), crease = dot(dx, dx).add(dot(dy, dy)), line = saturate(max(edge.sub(.05).mul(14), crease.sub(.7).mul(1.4)));
      c.assign(mix(c, vec3(.02, .015, .035), line.mul(print).mul(.9)));
      const rim = saturate(viewDepth(depth, st.add(px.mul(vec2(-5, 2))), camera).sub(D).div(d0).sub(.10).mul(5)).mul(saturate(S.sub(.12).mul(1.8))); c.addAssign(LOOK.accent.mul(rim).mul(.5).mul(near));
      const l2 = dot(c, vec3(.299, .587, .114)); c.assign(mix(vec3(l2), c, S.mul(.35).add(1)));
      // A name lands: the person stays filmed, the world behind them turns to two printed colours.
      const person = step(D, LOOK.figure.w).mul(step(LOOK.figure.z, D)), fd = saturate(luma.oneMinus().mul(.74).sub(rad).mul(7)); c.assign(mix(c, mix(mix(LOOK.accent.mul(.95).add(.05), vec3(.03, .02, .05), fd), c, person), LOOK.freeze));
      c.addAssign(interleavedGradientNoise(screenCoordinate.add(U.time.mul(61.7).fract().mul(97))).sub(.5).mul(LOOK.grain).mul(luma.oneMinus().mul(.7).add(.3)));
      const vig = smoothstep(.95, .25, length(mid.mul(vec2(1.05, .95)))); c.mulAssign(mix(.62, 1, vig)); c.assign(mix(c, vec3(.5, .02, .05), LOOK.hurt.mul(vig.oneMinus()).mul(.8)));
      return vec4(max(c, 0).mul(LOOK.fade.oneMinus()), 1);
    })();
    const p = this.pipe = new T.RenderPipeline(renderer); p.outputColorTransform = false; p.outputNode = q.traa ? finish : fxaa(convertToTexture(finish));
  }
  render() { this.invP.value.copy(this.camera.projectionMatrixInverse); this.invV.value.copy(this.camera.matrixWorld); this.eye.value.setFromMatrixPosition(this.camera.matrixWorld); this.pipe.render(); }
  dispose() { this.pipe.dispose(); for (const p of this.parts) p.dispose?.(); this.main.dispose(); }
}
/** N8AO writes depth the way WebGPU does (0 to 1). On WebGL depth in clip space runs -1 to 1, so its projection is moved over first. */
class Contact extends N8AONode {
  constructor(input, gl) { super(input); this.gl = gl; }
  /** The half-size depth and normal pass. The package returns its two pictures from inside a function, which three r187 no longer compiles; here they are handed over side by side. */
  configureDownsamplePass() {
    const size = this.fullResolutionNode, D = this.depthNode, inv = this.projectionMatrixInverseNode;
    const pick = Fn(() => { // nearest and furthest of the four pixels, in turn, so thin things survive
      const c = floor(TSL.uv().mul(size).div(2)).mul(2), st = (x, y) => c.add(vec2(x + .5, y + .5)).div(size), a = D.sample(st(0, 0)).r, b = D.sample(st(1, 0)).r, e = D.sample(st(0, 1)).r, f = D.sample(st(1, 1)).r, want = select(floor(screenCoordinate.x).add(floor(screenCoordinate.y)).mod(2).greaterThan(.5), max(max(a, b), max(e, f)), min(min(a, b), min(e, f))).toVar();
      return vec3(select(b.equal(want), st(1, 0), select(e.equal(want), st(0, 1), select(f.equal(want), st(1, 1), st(0, 0)))), want); });
    const face = Fn(([o]) => { const at = (x, y) => { const q = o.xy.add(vec2(x, y).div(size)); return getViewPosition(q, D.sample(q).r, inv); }, c = getViewPosition(o.xy, o.z, inv).toVar(), l = c.sub(at(-1, 0)).toVar(), r = at(1, 0).sub(c).toVar(), u = c.sub(at(0, -1)).toVar(), d = at(0, 1).sub(c).toVar(); const n = normalize(TSL.cross(select(l.z.abs().lessThan(r.z.abs()), l, r), select(u.z.abs().lessThan(d.z.abs()), u, d))); return n.mul(select(n.dot(c).greaterThan(0), -1, 1)); });
    const [a, b] = this.depthDownsampleTarget.textures; this.downsampleMaterial.fragmentNode = mrt({ [a.name]: vec4(pick().z, 0, 0, 1), [b.name]: vec4(face(pick()), 0) }); this.downsampleMaterial.needsUpdate = true;
  }
  syncConfigurationUniforms() { super.syncConfigurationUniforms(); if (this.gl) this.projectionMatrixNode.value = (this.moved ??= new T.Matrix4()).copy(this.camera.projectionMatrix).premultiply(HALF); }
}
const HALF = new T.Matrix4().set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, .5, .5, 0, 0, 0, 1);
import { cameraFar, cameraNear, perspectiveDepthToViewZ } from 'three/tsl';
function viewDepth(tex, st) { return perspectiveDepthToViewZ(tex.sample(st).r, cameraNearU, cameraFarU).negate(); }
export const cameraNearU = uniform(.05), cameraFarU = uniform(9500);
