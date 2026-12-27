// The camera and the ink: everything that happens to the picture after the city is drawn.
import * as T from 'three/webgpu';
import {
  Fn, acesFilmicToneMapping, cameraPosition, dot, float, floor, fract, interleavedGradientNoise, length, max, metalness, min, mix, mrt, normalView, normalize, output, pass, pow, renderOutput, roughness, saturate, screenCoordinate, screenSize, screenUV,
  select, sin, smoothstep, sqrt, step, uniform, uniformArray, vec2, vec3, vec4, velocity, packNormalToRGB, unpackRGBToNormal, sample, getViewPosition, rtt, convertToTexture, atan, exp, texture,
} from 'three/tsl';
import { ao } from 'three/addons/tsl/display/GTAONode.js';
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
  style: uniform(.1), freeze: uniform(0), accent: uniform(new T.Color(.12, .55, 1)), focus: uniform(5), blur: uniform(0), fringe: uniform(0), fade: uniform(0), grain: uniform(.03), exposure: uniform(1), calm: uniform(0), hurt: uniform(0), speed: uniform(0), figure: uniform(new T.Vector4()),
};
const V = (n) => Array.from({ length: n }, () => new T.Vector4());
/** Lamps for the haze: position + reach, colour + room. */
export const GLOW = { at: uniformArray(V(6)), rgb: uniformArray(V(6)) };

export class Post {
  constructor(renderer, scene, camera, key, q) {
    this.renderer = renderer; this.camera = camera; this.q = q; this.parts = [];
    const proj = this.invP = uniform(new T.Matrix4()), view = this.invV = uniform(new T.Matrix4()); this.eye = uniform(new T.Vector3());
    const main = this.main = pass(scene, camera, { samples: 0 }); const layers = { output, normal: packNormalToRGB(normalView) };
    if (q.ssr) layers.metalrough = vec2(metalness, roughness); if (q.traa) layers.velocity = velocity;
    main.setMRT(mrt(layers)); main.getTexture('normal').type = T.UnsignedByteType; if (q.ssr) main.getTexture('metalrough').type = T.UnsignedByteType;
    const colour = main.getTextureNode('output'), depth = main.getTextureNode('depth'), z = main.getViewZNode(), normalTex = main.getTextureNode('normal'), normals = sample((st) => unpackRGBToNormal(normalTex.sample(st).rgb));
    let lit = colour.rgb;

    // Contact shadow in every crease.
    if (q.ao) { const g = ao(depth, normals, camera); g.resolutionScale = .5; g.radius.value = .55; g.thickness.value = .8; g.samples.value = q.ao; this.parts.push(g); lit = lit.mul(mix(1, g.getTextureNode().sample(screenUV).r, .92)); }
    // True reflections of the street in the water on it.
    if (q.ssr) {
      const mr = main.getTextureNode('metalrough');
      const r = ssr(colour, depth, normals, { metalnessNode: smoothstep(.42, .06, mr.g), roughnessNode: mr.g, reflectNonMetals: true, camera });
      r.maxDistance.value = 26; r.thickness.value = .6; r.quality.value = .45; r.resolutionScale = .5; r.intensity.value = 1; this.parts.push(r);
      lit = lit.add(r.rgb.mul(.42).mul(r.a));
    }

    // Air: haze that settles in the canyon, and light you can see on its way from every lamp.
    const air = Fn(() => {
      const st = screenUV, d = depth.sample(st).r, vp = getViewPosition(st, d, proj), far = step(.999999, d), wp = view.mul(vec4(vp, 1)).xyz.toVar(), eye = this.eye, ray = wp.sub(eye), L = length(ray).toVar(), dir = ray.div(L);
      const inRoom = memoryAt(eye).y.greaterThan(.5).select(1, 0).toVar(), len = min(L, 900), k = float(.034);
      // exponential height fog, solved along the ray
      const dy = dir.y.mul(k), thick = exp(eye.y.mul(k).negate()).mul(select(dy.abs().lessThan(1e-4), len, exp(dy.mul(len).negate()).oneMinus().div(dy)));
      const wake = U.share, moon = pow(saturate(dir.dot(moonDir)), 8), dens = mix(float(.0042), .0032, wake).mul(mix(1, .25, inRoom));
      const fog = saturate(exp(thick.mul(dens).negate()).oneMinus()).mul(mix(1, .55, far)).mul(mix(.92, .8, U.dusk));
      const night = mix(vec3(.020, .029, .050), vec3(.075, .050, .037), wake.mul(.75)).add(vec3(.05, .065, .095).mul(moon)), hue = mix(night, vec3(.62, .33, .20).add(vec3(.7, .32, .1).mul(pow(saturate(dir.dot(sunDir)), 6))), U.dusk);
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
      return vec4(hue.mul(fog).add(glow.mul(.0060)).add(glow.mul(0)), fog.oneMinus());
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
      const l0 = dot(c, vec3(.299, .587, .114)); c.assign(mix(c, c.mul(vec3(.93, .985, 1.10)), smoothstep(.35, 0, l0))); c.assign(mix(c, c.mul(vec3(1.05, 1.0, .93)), smoothstep(.35, 1, l0)));
      c.assign(pow(max(c, 0), vec3(1 / 2.2)));
      const luma = dot(c, vec3(.299, .587, .114)), S = LOOK.style, px = vec2(1).div(screenSize), scale = screenSize.y.div(1080), D = z.negate(), near = saturate(D.sub(15).div(70)).oneMinus();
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
import { cameraFar, cameraNear, perspectiveDepthToViewZ } from 'three/tsl';
function viewDepth(tex, st) { return perspectiveDepthToViewZ(tex.sample(st).r, cameraNearU, cameraFarU).negate(); }
export const cameraNearU = uniform(.05), cameraFarU = uniform(9500);
