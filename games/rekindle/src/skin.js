// What people are made of: skin that light sinks into, wet eyes, hair in strands, woven cloth.
// Every person brings two sheets from Blender (skin and clothes): colour + alpha, and bumps + roughness.
import * as T from 'three/webgpu';
import {
  Fn, attribute, cameraViewMatrix, diffuseColor, dot, float, interleavedGradientNoise, max, mix, normalMap, normalView, normalWorld, normalViewGeometry, normalize, positionView, positionViewDirection, positionWorld, pow, roughness, saturate, screenCoordinate, select, smoothstep, step, texture, uniform, uv, varying, vec2, vec3, vec4,
} from 'three/tsl';
import { Surface, U, fabric, memoryAt } from './surface.js';
import { LITE, litAt, memoryLite, wake } from './lite.js';

/** 0 skin, 1 cloth, 2 hair, 3 eye, 4 mouth, 5 lash, 6 wet (see human/export.py) */
const is = (kind, n) => step(kind.sub(n).abs(), .5);
/** The glint a film crew puts in an actor's eye. */
export const GLINT = uniform(.5);
/** Bounce light on people while you play, so they stand out from a dark street. Scenes have their own film lamps and leave it at 0. */
export const BOUNCE = uniform(0);
const bounce = (c, ao) => c.mul(BOUNCE).mul(ao.mul(.7).add(.3)).mul(saturate(normalView.dot(positionViewDirection)).mul(.55).add(.45)).mul(vec3(1, .98, .72)); // warm, so plum stays plum

/** What a film crew adds to people in a scene. sky: how much of the night's own light reaches them, and its tint. fill: a soft light with no source, from `from`. eyes: light the cornea gathers onto the iris, so its colour shows in any light. */
export const FILM = { sky: uniform(new T.Vector3(1, 1, 1)), from: uniform(new T.Vector3(0, 0, 1)), fill: uniform(new T.Vector3()), eyes: uniform(new T.Vector3()) };
const filled = (c, ao, N) => c.mul(FILM.fill).mul(ao.mul(.75).add(.25)).mul(pow(saturate(dot(N, cameraViewMatrix.transformDirection(FILM.from)).add(.35).div(1.35)), 1.3));

class Flesh extends T.PhysicalLightingModel {
  constructor(w) { super(); this.w = w; }
  /** The sky is not mirrored inside a nostril, a mouth or a sleeve, nor through a lid in the eye behind it. */
  ambientOcclusion(builder) { super.ambientOcclusion(builder); const R = builder.context.reflectedLight; R.indirectDiffuse.mulAssign(FILM.sky); R.indirectSpecular.mulAssign(FILM.sky); if (this.w.mirror) builder.context.reflectedLight.indirectSpecular.mulAssign(this.w.mirror); }
  direct(given, builder) {
    const { skin, cloth, thin, open, mid } = this.w, input = { ...given, lightColor: given.lightColor.mul(open) };
    if (mid) { // the head itself stands in the way of a lamp behind it, even one that casts no shadow
      const out = normalize(positionView.sub(cameraViewMatrix.mul(vec4(mid.xyz, 1)).xyz)); input.lightColor = input.lightColor.mul(mix(1, smoothstep(-.38, .02, dot(out, given.lightDirection)), mid.w)); }
    // open: // lamps reach the inside of a mouth or a collar no better than the sky does
    const before = input.reflectedLight.directSpecular.toVar(); super.direct(input, builder);
    const { lightDirection, lightColor, reflectedLight } = input, nl = normalView.dot(lightDirection), smoothNl = normalViewGeometry.dot(lightDirection);
    if (skin) {
      // Red travels furthest under skin: it softens the bumps most and bleeds past the edge of the shadow. Blue stays where it lands.
      const wrap = vec3(.17, .095, .07), n = mix(vec3(nl), vec3(smoothNl), vec3(.65, .4, .25)), soft = pow(saturate(n.add(wrap).div(wrap.add(1))), wrap.mul(.9).add(1));
      reflectedLight.directDiffuse.addAssign(lightColor.mul(diffuseColor.rgb).mul(soft.sub(saturate(nl))).mul(skin.mul(1 / Math.PI)));
      if (thin) reflectedLight.directDiffuse.addAssign(lightColor.mul(diffuseColor.rgb).mul(vec3(.80, .42, .32)).mul(saturate(smoothNl.negate().mul(.8).add(.10))).mul(thin.mul(skin).mul(.030)));
      // the second, oilier layer of shine
      const h = normalize(lightDirection.add(positionViewDirection)), nh = saturate(normalView.dot(h)), f = pow(saturate(dot(positionViewDirection, h)).oneMinus(), 5).mul(.972).add(.028);
      reflectedLight.directSpecular.addAssign(lightColor.mul(saturate(nl)).mul(pow(nh, 90)).mul(f).mul(roughness.oneMinus()).mul(skin).mul(.9));
    }
    if (this.w.mirror) reflectedLight.directSpecular.assign(before.add(reflectedLight.directSpecular.sub(before).mul(this.w.mirror.max(this.w.glint ?? 0)))); // nor do lamps glint in there
    if (cloth) {
      const fuzz = pow(saturate(normalView.dot(positionViewDirection)).oneMinus(), 3).mul(saturate(nl.add(.35)));
      reflectedLight.directDiffuse.addAssign(lightColor.mul(diffuseColor.rgb.add(.012)).mul(fuzz).mul(cloth.mul(.30)));
    }
  }
}

/** Light on a strand runs along it: a pale shine near the root side, a coloured one further down, and a glow from behind. */
class Strands extends T.PhysicalLightingModel {
  constructor(w) { super(); this.w = w; }
  ambientOcclusion(builder) { super.ambientOcclusion(builder); builder.context.reflectedLight.indirectSpecular.mulAssign(FILM.sky.mul(.18)); builder.context.reflectedLight.indirectDiffuse.mulAssign(FILM.sky); } // the lobes below are the shine of hair; a grey sheen from the whole sky is not
  direct({ lightDirection: L, lightColor, reflectedLight }) {
    const V = positionViewDirection, N = normalViewGeometry, H = normalize(L.add(V)), { along, jitter, shine } = this.w, nl = dot(N, L);
    const lobe = (shift, p) => { const t = normalize(along.add(N.mul(shift.add(jitter)))), th = dot(t, H), s = max(float(1).sub(th.mul(th)), 0).sqrt(); return smoothstep(-1, 0, th).mul(pow(s, p)); };
    const lit = saturate(nl.add(.30).div(1.30)), tone = diffuseColor.rgb;
    reflectedLight.directDiffuse.addAssign(lightColor.mul(tone).mul(lit).mul(.30));
    reflectedLight.directSpecular.addAssign(lightColor.mul(lobe(float(-.10), 70).mul(.006).add(lobe(float(.12), 20).mul(tone.add(.006)).mul(.30))).mul(lit).mul(shine));
    const back = pow(saturate(dot(V, L.negate())), 6);
    reflectedLight.directDiffuse.addAssign(lightColor.mul(tone.add(.004)).mul(back).mul(.22));
  }
}

/** A knit of tiny hexagons, felt more than seen; it melts away before it can shimmer. */
const hexes = (st) => {
  const c = vec2(1, 1.7321), p = st, a = p.mod(c).sub(c.mul(.5)), b = p.add(c.mul(.5)).mod(c).sub(c.mul(.5)), g = select(dot(a, a).lessThan(dot(b, b)), a, b).toVar();
  const d = max(g.x.abs(), g.x.abs().mul(.5).add(g.y.abs().mul(.866))), k = smoothstep(.30, .47, d), near = float(1).sub(smoothstep(.25, .75, max(p.dFdx().length(), p.dFdy().length())));
  return { bump: g.mul(2).mul(k).mul(near), tone: float(1).sub(k.mul(near).mul(.22)) };
};

class Person extends Surface { static get type() { return 'RekindlePerson'; } setupLightingModel() { return this.userData.model(); } }

const bumps = (N, st, k = 1) => { const t = texture(N, st).xy.mul(2).sub(1).toVar(); return normalMap(vec3(t.mul(.5).add(.5), max(float(1).sub(dot(t, t)), .05).sqrt().mul(.5).add(.5)), vec2(k)); };

function common(m, extra) {
  const at = memoryAt(positionWorld).toVar(), out = at.y.lessThan(.5).select(1, 0), info = varying(attribute('info', 'vec4')), ao = info.y;
  m.aoNode = mix(mix(.34, 1, smoothstep(0, 60, positionWorld.y)), U.indoor, out.oneMinus()).mul(ao); m.metalnessNode = float(0);
  Object.assign(m.userData, { mem: at, person: float(1), isDrawn: true, ...extra }); return { kind: info.x.mul(255), ao, thin: info.z, hairy: info.w };
}

/** A wet eye mirrors lamps, but small and tight: a wide glare hides the pupil and the look goes dead. */
class Wet extends T.PhysicalLightingModel { ambientOcclusion(builder) { super.ambientOcclusion(builder); builder.context.reflectedLight.indirectSpecular.mulAssign(float(.05)); } direct(given, builder) { super.direct({ ...given, lightColor: given.lightColor.mul(.10) }, builder); } }
/** People for Safe graphics: their own pictures, the film lights, and light that creeps a little round every edge. No bumps, no wet eyes, no loose strands. */
function plainFlesh(s) {
  const under = uniform(new T.Color(.02, .015, .012)), out = { under }, make = (look, side = T.FrontSide, cut) => {
    const m = new T.MeshBasicNodeMaterial({ side }), info = varying(attribute('info', 'vec4'));
    m.colorNode = Fn(() => {
      const P = positionWorld, N = normalize(normalWorld), at = memoryLite(P).toVar(), kind = info.x.mul(255), ao = info.y, c = look(kind, ao, info).toVar(), outdoors = step(at.y, .5), deep = mix(U.indoor.mul(1.5), mix(.5, 1, smoothstep(0, 60, P.y)), outdoors);
      const lit = litAt(P, N, float(.22), at.y, FILM.sky.mul(deep).mul(ao.mul(.7).add(.3))).mul(ao.mul(.55).add(.45)), fill = FILM.fill.mul(pow(saturate(dot(N, FILM.from).add(.35).div(1.35)), 1.3)).add(vec3(1, .98, .72).mul(BOUNCE));
      return vec4(wake(c.mul(lit.add(fill.mul(ao.mul(.7).add(.3)))).add(c.mul(FILM.eyes).mul(is(kind, 3)).mul(ao)), at.x, mix(.6, 1, U.close), P), 1);
    })();
    if (cut) m.maskNode = cut; return m;
  };
  const skinPic = texture(s.skinC, uv()), wearPic = texture(s.wearC, uv());
  out.face = make((kind, ao, info) => { const roots = (s.dark ? float(1).sub(smoothstep(.022, .055, skinPic.r)) : info.w).mul(is(kind, 0)); return mix(skinPic.rgb, s.dark ? vec3(.010, .008, .008) : under, roots).mul(mix(1, ao.mul(.8).add(.1), is(kind, 4))); });
  out.body = make(() => wearPic.rgb, T.DoubleSide); out.cape = make(() => wearPic.rgb); /* two layers of cloth: each is only ever seen from its own side */
  out.hair = make((kind, ao) => (s.dark ? skinPic.rgb.min(vec3(.05)).mul(.62) : skinPic.rgb).mul(ao.mul(.6).add(.4)), T.DoubleSide, skinPic.a.greaterThan(.34));
  return out;
}
/** sheets: { skinC, skinN, wearC, wearN } */
export function makeFlesh(s) {
  if (LITE.on) return plainFlesh(s);
  const st = uv(), out = {};
  { // face, ears, neck, eyeballs, mouth
    const under = out.under = uniform(new T.Color(.02, .015, .012)), m = out.face = new Person({ side: T.FrontSide }), { kind, ao: baked, thin, hairy } = common(m), eye = is(kind, 3), ao = mix(baked, baked.mul(.55).add(.45), eye) /* the lids shade the eye, they do not black it out */, mouth = is(kind, 4), skin = is(kind, 0), bare = texture(s.skinC, st).rgb, roots = s.dark ? float(1).sub(smoothstep(.022, .055, bare.r)).mul(skin) : hairy.mul(skin) /* scalp under hair: never shiny */, pic = s.groomed ? mix(mix(bare, bare.mul(vec3(.96, .85, .74)), skin), s.dark ? vec3(.010, .008, .008) : bare.mul(.42), roots).mul(mix(vec3(1), vec3(.92, .84, .78), mouth)) : mix(bare, under.mul(bare.g.mul(.8).add(.75)), smoothstep(.05, .8, hairy.add(bare.r.sub(bare.g).mul(.2))).mul(skin).mul(.92));
    // creases: a second look at the shade baked in Blender, redder in skin than in air
    const wide = out.wide = uniform(0), mid = out.mid = uniform(new T.Vector4()), inside = ao.mul(wide.mul(.72).add(.28)); // in a mouth: how deep the point lies (baked) and how far the lips are apart (set by the face)
    m.colorNode = vec4(pic.mul(pow(max(ao, mouth.max(.07)), vec3(.36, .44, .47))).mul(mix(1, .82, eye)), 1);
    m.aoNode = m.aoNode.mul(mix(1, wide.mul(.72).add(.28), mouth)).mul(mix(1, ao.div(baked.max(.02)), eye));
    m.emissiveNode = bounce(m.colorNode.rgb, ao).add(filled(m.colorNode.rgb, ao.mul(mix(1, inside, mouth)), normalView)).add(pic.mul(FILM.eyes).mul(eye).mul(ao).mul(smoothstep(.25, .5, pic.g).mul(-.8).add(1))).mul(mix(1, .35, mouth)).add(m.colorNode.rgb.mul(mouth).mul(inside).mul(.008)); // a little light passes from tooth to tooth
    m.normalNode = select(kind.lessThan(.5), bumps(s.skinN, st, .9), normalViewGeometry); m.roughnessNode = mix(mix(texture(s.skinN, st).b.add(skin.mul(.07)), 1, roots), .5, mouth).clamp(.2, 1);
    m.userData.model = () => new Flesh({ mid, skin, thin: thin.mul(smoothstep(.30, .80, baked)) /* an ear glows, the inside of a nostril does not */, mirror: mix(mix(smoothstep(.15, .75, ao), .04, eye), inside.mul(.3), mouth), glint: mix(eye.mul(.03), inside.mul(.8), mouth) /* lamps glint on the cornea, never on the iris behind it: that was a grey haze over the colour */, open: mix(smoothstep(.06, .46, ao), inside, mouth).mul(s.groomed ? mix(1, s.dark ? .12 : .7, roots) : 1) });
  }
  { // hands and clothes
    const m = out.body = new Person({ side: T.DoubleSide }), { kind, ao: raw } = common(m), cloth = is(kind, 1), ao = mix(raw, raw.mul(.62).add(.38), cloth), /* cloth lets light through a collar */ skin = is(kind, 0), pic = texture(s.wearC, st).rgb, f = s.suit ? hexes(st.mul(560)) : fabric(st.mul(vec2(46, 46 * s.wearC.image.height / s.wearC.image.width)));
    m.colorNode = vec4(pic.mul(pow(ao, .45)).mul(mix(1, f.tone, cloth)).mul(s.groomed ? mix(vec3(1), vec3(.96, .85, .74), skin) : 1) /* the same skin as the face above it */, 1); const t = texture(s.wearN, st).xy.mul(2).sub(1).mul(1.25), w = t.add(f.bump.mul(cloth).mul(.55)).toVar();
    m.aoNode = m.aoNode.mul(ao.div(raw.max(.02))); m.emissiveNode = bounce(m.colorNode.rgb, ao).add(filled(m.colorNode.rgb, ao, normalView));
    m.normalNode = normalMap(vec3(w.mul(.5).add(.5), max(float(1).sub(dot(w, w)), .05).sqrt().mul(.5).add(.5)), vec2(1)); m.roughnessNode = s.suit ? texture(s.wearN, st).b.max(.50) : texture(s.wearN, st).b;
    m.userData.model = () => new Flesh({ skin, cloth, mirror: smoothstep(.1, .7, raw), open: smoothstep(.0, .40, ao) });
  }
  { // a cloak: plum outside, grey lining inside, heavy weave
    const m = out.cape = new Person({ side: T.FrontSide /* two layers of cloth: each is only ever seen from its own side */, shadowSide: T.DoubleSide }), { ao } = common(m), f = fabric(st.mul(150)), pic = texture(s.wearC, st).rgb, t = texture(s.wearN, st).xy.mul(2).sub(1).mul(1.1).add(f.bump.mul(.7)).toVar();
    m.colorNode = vec4(pic.mul(f.tone).mul(ao.mul(.3).add(.7)), 1);
    m.emissiveNode = bounce(m.colorNode.rgb, ao).add(filled(m.colorNode.rgb, ao, normalView));
    m.normalNode = normalMap(vec3(t.mul(.5).add(.5), max(float(1).sub(dot(t, t)), .05).sqrt().mul(.5).add(.5)), vec2(1)); m.roughnessNode = float(.76);
    m.userData.model = () => new Flesh({ skin: null, cloth: float(1), open: float(1) });
  }
  for (const name of ['hair', 'soft', 'lash']) { // cards cut out by their alpha, each strand with its own direction. soft: the thin edges of the same strands, blended over close up, so hair ends in wisps and not in steps
    const fine = name === 'lash', wisp = name === 'soft', m = out[name] = new Person({ side: T.DoubleSide, transparent: fine || wisp, depthWrite: !fine && !wisp }), { ao, kind } = common(m), pic = texture(s.skinC, st), dp1 = positionView.dFdx(), dp2 = positionView.dFdy(), d1 = st.dFdx(), d2 = st.dFdy();
    const along = normalize(dp2.mul(d1.x).sub(dp1.mul(d2.x)).mul(d1.x.mul(d2.y).sub(d2.x.mul(d1.y)).sign()).add(1e-6)).toVar();
    m.colorNode = vec4((s.dark ? pic.rgb.min(vec3(.05)).mul(is(kind, 5).select(.42, .62)) : pic.rgb).mul(mix(s.dark && !fine ? .22 : .45, 1, ao)), fine ? (s.groomed ? smoothstep(.04, .62, pic.a).mul(.94) : smoothstep(.04, .62, pic.a)) : wisp ? smoothstep(.03, .50, pic.a).mul(.85) : 1); m.normalNode = normalViewGeometry; m.roughnessNode = float(.62); if (!fine) m.aoNode = m.aoNode.mul(ao.mul(ao).mul(.62).add(.10)); // little of the sky gets in between the strands
    // Far away the strands of a card melt together, so the cut moves with distance and hair never thins out.
    const far = saturate(positionView.z.negate().sub(1.5).div(9)); m.maskNode = fine || wisp ? pic.a.greaterThan(.04) : pic.a.greaterThan(mix(.46, .20, far).add(interleavedGradientNoise(screenCoordinate).sub(.5).mul(mix(.08, .30, far))));
    const lash = is(kind, 5), near = smoothstep(1.2, 4.5, positionView.z.negate()).oneMinus(); /* close up, black hair needs each strand to catch the light by itself */ m.userData.model = () => new Strands({ along, jitter: s.dark ? st.x.mul(5200).sin().add(st.x.mul(3130).add(st.y.mul(14)).sin()).mul(.055).mul(near) : pic.g.sub(.2).mul(.35), shine: fine ? float(0) : s.dark ? lash.oneMinus().mul(ao.mul(ao).mul(1.5)).mul(mix(1, pic.g.div(.011).clamp(.15, 2.2), near)) : lash.oneMinus() });
  }
  { // cornea and tears: nothing but reflection
    const m = out.wet = new Person({ side: T.FrontSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending }); common(m, { isDrawn: false }); m.aoNode = float(.10);
    m.colorNode = vec4(0, 0, 0, 1); m.roughnessNode = float(.06); m.normalNode = normalViewGeometry;
    const r = positionViewDirection.negate().reflect(normalViewGeometry), g = (x, y, p) => pow(saturate(dot(r, vec3(x, y, .72).normalize())), p);
    m.emissiveNode = vec3(1, .96, .9).mul(g(-.42, .52, 420)).add(vec3(.8, .82, .85).mul(g(.5, .18, 260)).mul(.05)).mul(GLINT);
    m.userData.model = () => new Wet();
  }
  return out;
}

export async function loadSheet(url, srgb) {
  const img = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none', imageOrientation: 'flipY' }), t = new T.Texture(img);
  t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = LITE.on ? 1 : 8; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t;
}
