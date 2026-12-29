// Shared look: light through wet tissue, glowing plasma fog, the bending vessel, and the film pass.
import * as THREE from 'three';
export const U = {   // one set of uniforms for every living material
  uTime: { value: 0 }, uSunV: { value: new THREE.Vector3(0, 0, -1) }, uFogA: { value: new THREE.Color('#2a0410') }, uFogB: { value: new THREE.Color('#ff7a3c') }, uFogD: { value: .017 }, uFogPow: { value: 5 },
  uPulseS: { value: -999 }, uPulseK: { value: 0 }, uPath: { value: null }, uPathN: { value: 1 }, uBack: { value: new THREE.Color('#ff9a5c') }, uBackK: { value: 1.2 }, uCamS: { value: 0 },
};
export const quality = { high: true };
const FOG = `
  vec3 vr = normalize(-vViewPosition); float fd = length(vViewPosition); float ff = 1. - exp(-pow(fd * uFogD, 1.6)); float fs = pow(max(dot(vr, uSunV), 0.), uFogPow);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(uFogA, uFogB, fs), ff); if (!(dot(gl_FragColor.rgb, vec3(1.)) < 900.)) gl_FragColor.rgb = vec3(0.);
  gl_FragColor.rgb = clamp(gl_FragColor.rgb, 0., 40.);`;
const PATHFN = `
  uniform sampler2D uPath; uniform float uPathN; uniform float uPulseS; uniform float uPulseK;
  vec4 pth(float s, float row) { float f = clamp(s, 0., uPathN - 1.01), i = floor(f); return mix(texelFetch(uPath, ivec2(int(i), int(row)), 0), texelFetch(uPath, ivec2(int(i) + 1, int(row)), 0), f - i); }`;
/** turn a glTF material into tissue */
export function flesh(src, o = {}) {
  const P = { name: src.name, map: src.map || null, color: o.color ?? (src.map ? 0xffffff : src.color), normalMap: src.normalMap || null, roughnessMap: src.roughnessMap || null, metalnessMap: src.metalnessMap || null, aoMap: src.metalnessMap || null, aoMapIntensity: 1.1, roughness: o.rough ?? (src.roughnessMap ? 1 : src.roughness ?? .4), metalness: 0, vertexColors: !!src.vertexColors || !!o.vcol, transparent: !!o.alpha, side: o.side ?? THREE.FrontSide, envMapIntensity: o.env ?? .8 };
  if (src.normalMap) P.normalScale = new THREE.Vector2(o.nrm ?? 1, o.nrm ?? 1);
  const m = quality.high ? new THREE.MeshPhysicalMaterial({ ...P, clearcoat: o.coat ?? .7, clearcoatRoughness: o.coatR ?? .13 }) : new THREE.MeshStandardMaterial(P); if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.glow ?? 1; }
  const X = m.userData.x = { uSSS: { value: new THREE.Color(o.sss ?? '#ff5a3a') }, uSSSK: { value: o.sssK ?? .8 }, uRim: { value: new THREE.Color(o.rim ?? '#ff8a5a') }, uRimK: { value: o.rimK ?? .5 }, uTint: { value: new THREE.Color(o.tint ?? '#ffffff') }, uAl: { value: new THREE.Vector2(...(o.alpha || [1, 1])) }, uGlow: { value: new THREE.Color(0, 0, 0) }, uSpec: { value: o.spec ?? .6 } };
  m.defines = { ...(m.defines || {}), ...(o.vessel ? { VESSEL: 1 } : {}), ...(o.alpha ? { ALPHAF: 1 } : {}), ...(o.detail ? { DETAIL: o.detail.toFixed(1) } : {}) };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, X);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      #ifdef VESSEL
      attribute vec4 aMod; varying float vS; ${PATHFN}
      #endif
      #ifdef DETAIL
      varying vec3 vObj;
      #endif`);
    if (o.vessel) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', `
      float mz = position.z / 4.; float S = aMod.x + mz * aMod.y; vS = S; vec4 pp = pth(S, 0.), pn = pth(S, 1.), pb = pth(S, 2.); vec3 pt = normalize(cross(pb.xyz, pn.xyz));
      float ca = cos(aMod.z), sa = sin(aMod.z); mat2 rot = mat2(ca, sa, -sa, ca); vec2 cs = rot * position.xy; vec2 cn = rot * normal.xy;
      vec3 objectNormal = normalize(-pn.xyz * cn.x + pb.xyz * cn.y + pt * normal.z * .4);
      float bulge = 1. + .045 * exp(-pow((S - uPulseS) / 9., 2.)) * uPulseK; vec3 bent = pp.xyz + (-pn.xyz * cs.x + pb.xyz * cs.y) * pp.w * bulge;`).replace('#include <begin_vertex>', 'vec3 transformed = bent;');
    if (o.detail) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vObj = position;');
    if (o.wobble) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', `#include <begin_vertex>\n { float ph = uTime * 2.2; #ifdef USE_INSTANCING\n ph += instanceMatrix[3].x * .7 + instanceMatrix[3].z * .3; #endif\n transformed += normal * ${o.wobble.toFixed(3)} * sin(position.x * 2.6 + ph) * cos(position.z * 2.1 - ph * .8); transformed.y += ${(o.wobble * 1.6).toFixed(3)} * position.x * position.z * sin(ph * .6); }`.replace(/ #/g, '\n#').replace(/\n /g, '\n'));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec3 uSunV, uFogA, uFogB, uSSS, uRim, uTint, uGlow, uBack; uniform float uFogD, uFogPow, uSSSK, uRimK, uBackK, uTime, uSpec; uniform vec2 uAl;
      #ifdef VESSEL
      varying float vS; uniform float uPulseS, uPulseK;
      #endif
      #ifdef DETAIL
      varying vec3 vObj; 
      float h3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      #endif`)
      .replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= uTint;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      #ifdef DETAIL
      { vec3 q = vObj * DETAIL; float d0 = n3(q) + .5 * n3(q * 2.3), dx = dFdx(d0), dy = dFdy(d0); vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); vec3 r1 = cross(py, normal), r2 = cross(normal, px); float dt = dot(px, r1); float fade = exp(-length(vViewPosition) * .06);
        normal = normalize(abs(dt) * normal - sign(dt) * .12 * fade * (dx * r1 + dy * r2)); float big = n3(q * .16 + 3.); diffuseColor.rgb *= (.66 + .42 * d0) * mix(vec3(.62, .34, .42), vec3(1.08, 1., .95), smoothstep(.25, .7, big + d0 * .12)); }
      #endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.directSpecular = min(reflectedLight.directSpecular, vec3(6.)) * uSpec;
      #ifdef USE_CLEARCOAT
      clearcoatSpecularDirect = min(clearcoatSpecularDirect, vec3(8.)) * uSpec;
      #endif`)
      .replace('#include <opaque_fragment>', `
      float thin = .55;
      #ifdef USE_METALNESSMAP
      thin = texture2D(metalnessMap, vMetalnessMapUv).b;
      #endif
      { vec3 V = normalize(vViewPosition); float nv = clamp(dot(normal, V), 0., 1.), nl = dot(normal, uSunV);
        float wrap = clamp((nl + .6) / 1.6, 0., 1.) - clamp(nl, 0., 1.);                       // soft terminator: light bleeding under the skin
        float back = pow(clamp(dot(V, -normalize(uSunV + normal * .35)), 0., 1.), 2.5);          // light coming straight through toward us
        outgoingLight += (diffuseColor.rgb * .35 + uSSS * .65) * uBack * uBackK * uSSSK * (wrap * .22 + back * thin * .9 + thin * thin * .10);
        float fr = pow(1. - nv, 3.2); outgoingLight += uRim * uRimK * fr * (.35 + .65 * clamp(nl * .5 + .6, 0., 1.)); outgoingLight += uGlow * (.45 + .55 * nv);
      #ifdef ALPHAF
        diffuseColor.a = mix(uAl.x, uAl.y, pow(1. - nv, 1.6)); float spec = max(max(reflectedLight.directSpecular.r, reflectedLight.directSpecular.g), reflectedLight.directSpecular.b); diffuseColor.a = clamp(diffuseColor.a + spec, 0., 1.);
      #endif
      #ifdef VESSEL
        float w = exp(-pow((vS - uPulseS) / 5., 2.)) * uPulseK; outgoingLight += vec3(1., .42, .20) * w * (.10 + .55 * pow(1. - nv, 1.5)) + diffuseColor.rgb * w * .6;
      #endif
      }
      #include <opaque_fragment>`)
      .replace('#include <fog_fragment>', FOG);
  };
  m.customProgramCacheKey = () => [o.vessel ? 1 : 0, o.alpha ? 1 : 0, o.detail || 0, o.wobble || 0, quality.high].join();
  return m;
}
/** big dome painted with the same fog, so nothing ever ends in a hard edge */
export function dome() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 vViewPosition; void main(){ vec4 p = viewMatrix * vec4(position + cameraPosition, 1.); vViewPosition = -p.xyz; gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w * .99999; }',
    fragmentShader: 'varying vec3 vViewPosition; uniform vec3 uSunV, uFogA, uFogB; uniform float uFogPow; void main(){ vec3 vr = normalize(-vViewPosition); gl_FragColor = vec4(mix(uFogA, uFogB, pow(max(dot(vr, uSunV), 0.), uFogPow)), 1.); }' });
  const d = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), m); d.frustumCulled = false; d.renderOrder = -10; return d;
}
export function pathTexture(path) {
  const n = path.n, d = new Float32Array(n * 3 * 4); for (let i = 0; i < n; i++) { d.set([path.P[i * 3], path.P[i * 3 + 1], path.P[i * 3 + 2], path.R[i]], i * 4); d.set([path.N[i * 3], path.N[i * 3 + 1], path.N[i * 3 + 2], 0], (n + i) * 4); d.set([path.B[i * 3], path.B[i * 3 + 1], path.B[i * 3 + 2], 0], (2 * n + i) * 4); }
  const t = new THREE.DataTexture(d, n, 3, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; U.uPath.value = t; U.uPathN.value = n; return t;
}
/** a small lit room, blurred: what wet surfaces reflect */
export function envMap(renderer) {
  const s = new THREE.Scene(), add = (c, k, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 p; void main(){ gl_FragColor = vec4(mix(vec3(.10,.012,.03), vec3(.55,.20,.12), smoothstep(-.6, 1., p.y)), 1.); }' })));
  add('#ffe8d0', 14, -5, 8, 3, 5, 3); add('#ff9a60', 9, 2, 3, -10, 6, 6); add('#ff6a70', 4, 9, 1, 2, 2, 8); add('#a8d8ff', 3.5, -9, -1, 5, 2, 6); const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, .025).texture; g.dispose(); return t;
}

const QV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export class Film {   // HDR scene -> glow pyramid -> light shafts -> grade
  constructor(renderer) {
    this.r = renderer; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.quad);
    const mk = (f, u) => new THREE.ShaderMaterial({ vertexShader: QV, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
    this.down = mk(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float th; vec3 S(vec2 o){ return min(texture2D(t, vUv + o * px).rgb, vec3(24.)); } void main(){ vec3 c = S(vec2(0.)) * .25 + (S(vec2(1.,1.)) + S(vec2(-1.,1.)) + S(vec2(1.,-1.)) + S(vec2(-1.,-1.))) * .125 + (S(vec2(2.,0.)) + S(vec2(-2.,0.)) + S(vec2(0.,2.)) + S(vec2(0.,-2.))) * .0625; float l = max(c.r, max(c.g, c.b)); c *= th > 0. ? smoothstep(th * .55, th * 1.6, l) : 1.; gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.up = mk(`varying vec2 vUv; uniform sampler2D t, b; uniform vec2 px; uniform float k; void main(){ vec3 c = vec3(0.); for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) c += texture2D(t, vUv + vec2(i, j) * px).rgb * (i == 0 ? 2. : 1.) * (j == 0 ? 2. : 1.); gl_FragColor = vec4(texture2D(b, vUv).rgb + c / 16. * k, 1.); }`, { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: .8 } });
    this.end = mk(`varying vec2 vUv; uniform sampler2D t, g; uniform vec2 sun; uniform float rays, bloom, speed, time, fade, vig, sat, exposure, grain, flash, cold; uniform vec3 fadeC;
      vec3 aces(vec3 v){ v = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777) * v; vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .4329510) + .238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602) * (a / b), 0., 1.); }
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + time) * 43758.5453); }
      void main(){ vec2 d = vUv - .5; vec3 c; 
        if (speed > .01) { c = vec3(0.); float j = h(vUv * 731.) * .5; vec2 dd = d * speed * smoothstep(.12, .75, length(d)); for (int i = 0; i < 6; i++) { float f = (float(i) + j) / 6.; vec2 u = vUv - dd * f; c += vec3(texture2D(t, u - dd * .05).r, texture2D(t, u).g, texture2D(t, u + dd * .05).b); } c /= 6.; } else c = texture2D(t, vUv).rgb;
        c += texture2D(g, vUv).rgb * bloom;
        if (rays > .001) { vec3 s = vec3(0.); vec2 q = vUv, st = (sun - vUv) / 14.; q += st * h(vUv * 517.); float w = 1.; for (int i = 0; i < 12; i++) { s += texture2D(g, q).rgb * w; q += st; w *= .9; } c += s / 12. * rays; }
        c *= exposure; c = mix(c, vec3(dot(c, vec3(.3, .55, .15))) * vec3(.62, .82, 1.15), cold); c = aces(c); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, sat); c = mix(c, c * c * (3. - 2. * c), .22);
        c *= 1. - vig * smoothstep(.25, .95, length(d * vec2(1.05, 1.15))); c = pow(max(c, 0.), vec3(1. / 2.2)); c += (h(vUv * 911.) - .5) * grain; c = mix(c, vec3(1., .93, .85), flash); c = mix(c, fadeC, fade); gl_FragColor = vec4(c, 1.); }`,
      { t: { value: null }, g: { value: null }, sun: { value: new THREE.Vector2(.5, .5) }, rays: { value: .35 }, bloom: { value: .5 }, speed: { value: 0 }, time: { value: 0 }, fade: { value: 0 }, fadeC: { value: new THREE.Color(0, 0, 0) }, vig: { value: .55 }, sat: { value: 1.08 }, exposure: { value: 1 }, grain: { value: .022 }, flash: { value: 0 }, cold: { value: 0 } });
    this.u = this.end.uniforms;
  }
  size(w, h) { [this.rt, ...(this.mips || [])].forEach(t => t?.dispose()); const o = { type: THREE.HalfFloatType, samples: quality.high ? 4 : 0 }; this.rt = new THREE.WebGLRenderTarget(w, h, o); this.mips = []; const n = quality.high ? 6 : 4; let a = w >> 1, b = h >> 1; for (let i = 0; i < n * 2 - 1; i++) { const k = i < n ? i : 2 * n - 2 - i; this.mips.push(new THREE.WebGLRenderTarget(Math.max(2, w >> (k + 1)), Math.max(2, h >> (k + 1)), { type: THREE.HalfFloatType, depthBuffer: false })); } this.n = n; }
  pass(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  render(scene, camera) {
    const { r, n, mips: M } = this; r.setRenderTarget(this.rt); r.render(scene, camera); let src = this.rt; const D = this.down.uniforms;
    for (let i = 0; i < n; i++) { D.t.value = src.texture; D.px.value.set(1 / src.width, 1 / src.height); D.th.value = i === 0 ? .85 : 0; this.pass(this.down, M[i]); src = M[i]; }
    const Q = this.up.uniforms; for (let i = n - 2; i >= 0; i--) { const dst = M[2 * n - 2 - i]; Q.t.value = src.texture; Q.b.value = M[i].texture; Q.px.value.set(1 / src.width, 1 / src.height); this.pass(this.up, dst); src = dst; }
    this.u.t.value = this.rt.texture; this.u.g.value = src.texture; this.pass(this.end, null);
  }
}
