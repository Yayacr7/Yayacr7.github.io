// The stage: renderer, camera, light, sky, model and picture loading, final film look.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export { THREE };
export const E = { quality: 'high', time: 0, focus: new THREE.Vector3(), shake: 0, sun: null, fade: 0 };
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const wrap = a => { a = (a + Math.PI) % (Math.PI * 2); return a < 0 ? a + Math.PI : a - Math.PI; };
export const dampA = (a, b, k, dt) => a + wrap(b - a) * (1 - Math.exp(-k * dt));
export const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const ease = t => t * t * (3 - 2 * t);
const A = './assets/';

export function initEngine(canvas) {
  const r = E.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.info.autoReset = false;
  const s = E.scene = new THREE.Scene(); E.cam = new THREE.PerspectiveCamera(55, 1, .08, 1800);
  E.sun = new THREE.DirectionalLight(0xffffff, 3); E.sun.castShadow = true; E.sun.shadow.bias = -.0004; E.sun.shadow.normalBias = .035; s.add(E.sun, E.sun.target);
  E.fill = new THREE.DirectionalLight(0xffe2c4, .3); s.add(E.fill, E.fill.target); E.hemi = new THREE.HemisphereLight(0xbfd4ff, 0xa07850, .7); s.add(E.hemi); s.fog = new THREE.Fog(0xd8c4a0, 90, 900);
  E.sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sun: { value: V3(0, 1, 0) }, sunc: { value: new THREE.Color() }, au: { value: .3 }, mo: { value: .5 }, cl: { value: .5 }, st: { value: 0 }, dk: { value: 0 }, t: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 top, mid, low, sun, sunc; uniform float cl, st, t, dk, au, mo; varying vec3 d;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fb(vec2 p){ float a = .5, s = 0.; for(int i=0;i<5;i++){ s += a*n(p); p = p*2.03 + 7.; a *= .5; } return s; }
      void main(){ vec3 v = normalize(d); float y = max(v.y, 0.); vec3 c = mix(low, mid, smoothstep(0., .22, y)); c = mix(c, top, smoothstep(.15, .85, y)); float s = max(dot(v, normalize(sun)), 0.);
        c += sunc * (pow(s, 900.) * 9. + pow(s, 60.) * .35 + pow(s, 8.) * .16); if(v.y > .02){ vec2 q = v.xz / (v.y + .18) * 1.3 + t * .004; float k = smoothstep(.62 - cl * .32, .95, fb(q)); c = mix(c, mix(mix(low, vec3(1.), .35) * (.72 + .4 * pow(s, 3.)), mix(low * .8, vec3(.13, .11, .15), smoothstep(.15, .8, k)), dk), k * (1. + dk * .3) * .75 * smoothstep(.02, .2, v.y)); if(st > 0.){ vec2 g = floor(v.xz / (v.y + .3) * 260.); c += st * step(.9975, h(g)) * h(g + 3.) * (1. - k); } }
        if(au > 0. && v.y > .03){ vec2 q = v.xz / (v.y + .28); float w = fb(q * .8 + vec2(t * .012, 0.)) * 2.4, b = sin(q.x * 1.7 + q.y * .9 + w * 2.2 + t * .05), r = pow(max(0., b), 7.) * (.45 + .55 * n(q * 9. + t * .25)); r += .55 * pow(max(0., sin(q.y * 2.1 - q.x * .5 + w * 1.7 + 2.)), 9.); c += au * r * smoothstep(.03, .3, v.y) * mix(vec3(.08, .95, .62), vec3(.55, .22, 1.), smoothstep(.25, .8, v.y + .18 * w - .15)); }
        for(int i=0;i<2;i++){ vec3 m = i == 0 ? normalize(vec3(-.30, .46, .84)) : normalize(vec3(.42, .72, -.55)); float R = i == 0 ? .135 : .05, a = acos(clamp(dot(v, m), -1., 1.)); if(a < R * 2.6){ vec3 X = normalize(cross(vec3(0.,1.,0.), m)), Y = cross(m, X); vec2 p = vec2(dot(v, X), dot(v, Y)) / R; float e = dot(p, p), z = sqrt(max(0., 1. - e)), l = max(0., dot(vec3(p, z), normalize(vec3(-.65, .5, .55)))), cr = fb(p * 2.6 + float(i) * 9.) * .7 + fb(p * 7.) * .3; vec3 g = mix(i == 0 ? vec3(1., .86, .62) : vec3(.62, .8, 1.), vec3(.34, .27, .36), smoothstep(.3, .62, cr)) * (.04 + l * .78); float k = smoothstep(1., .97, e); c = mix(c, c * .55 + g * (.35 + mo * .9), k * (.45 + .5 * mo)); c += (i == 0 ? vec3(1., .75, .45) : vec3(.5, .7, 1.)) * mo * .16 * exp(-max(0., a / R - 1.) * 2.6) * (1. - k); } }
        gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); E.sky.frustumCulled = false; E.sky.renderOrder = -10; s.add(E.sky);
  const C = E.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); C.addPass(new RenderPass(s, E.cam)); E.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .22, .5, .92); { const m = E.bloom.materialHighPassFilter, a = 'texture2D( tDiffuse, vUv );'; if (!m.fragmentShader.includes(a)) console.error('glow guard not applied'); m.fragmentShader = m.fragmentShader.replace(a, a + ' if (!(texel.r + texel.g + texel.b < 1e4)) texel = vec4(0.);'); m.needsUpdate = true; } C.addPass(E.bloom); C.addPass(new OutputPass());
  E.grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, fade: { value: 0 }, sat: { value: 1.08 }, con: { value: 1.08 }, warm: { value: .03 }, vig: { value: .5 }, hurt: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `uniform sampler2D tDiffuse; uniform float fade, sat, con, warm, vig, hurt, t; varying vec2 u; void main(){ vec3 c = texture2D(tDiffuse, u).rgb; float l = dot(c, vec3(.3,.59,.11)); c = mix(vec3(l), c, sat * (1. - hurt * .5)); c = (c - .5) * con + .5; c += warm * vec3(1., .25, -.9) * (l * .9 + .1); c += vec3(-.018, .004, .034) * (1. - smoothstep(0., .5, l)) * smoothstep(0., .06, l); vec2 q = u - .5; float d = dot(q, q); c *= 1. - vig * d * 1.3; c = mix(c, vec3(.35, .02, .0), hurt * smoothstep(.12, .55, d)); c += (fract(sin(dot(u + t, vec2(12.98, 78.2))) * 43758.5) - .5) * .014; gl_FragColor = vec4(c * (1. - fade), 1.); }` }); C.addPass(E.grade);
  addEventListener('resize', resize); setQuality(E.quality); return E;
}
export function setQuality(q) {
  E.quality = q; const hi = q === 'high', m = E.sun.shadow; m.mapSize.set(hi ? 2048 : 1024, hi ? 2048 : 1024); if (m.map) { m.map.dispose(); m.map = null; } const d = E.shadowR = hi ? 26 : 18; Object.assign(m.camera, { left: -d, right: d, top: d, bottom: -d, near: 1, far: 190 }); m.camera.updateProjectionMatrix(); E.scale = 1; resize(); E.onQuality?.(q);
}
export function resize() {
  const w = innerWidth, h = innerHeight, r = E.renderer; if (!w || !h) return; const cap = E.quality === 'high' ? 1.5 : 1.15; let pr = Math.min(devicePixelRatio || 1, cap); const px = w * h * pr * pr, max = E.quality === 'high' ? 2.6e6 : 1.3e6; if (px > max) pr *= Math.sqrt(max / px); pr *= E.scale || 1;
  r.setPixelRatio(pr); r.setSize(w, h, false); E.composer.setPixelRatio(pr); E.composer.setSize(w, h); E.cam.aspect = w / h; E.cam.updateProjectionMatrix();
}
const MOODS = {
  day:   { au: .10, mo: .35, top: 0x1f5fb8, mid: 0x86b4e4, low: 0xf0dcb4, sun: [-.42, .78, .5], sc: 0xffe6bd, si: 3.6, hi: .75, hs: 0xcfe0ff, hg: 0xb98f60, fog: 0xe2cfa8, cl: .45, ex: .92, env: .5 },
  gold:  { au: .22, mo: .5, top: 0x2a4f96, mid: 0xd59a72, low: 0xffc27a, sun: [-.62, .52, .5], sc: 0xffbe78, si: 4.1, hi: .62, hs: 0xffd9b8, hg: 0x9a6a44, fog: 0xecb880, cl: .6, ex: .95, env: .5 },
  dusk:  { au: .45, mo: .7, dk: .88, top: 0x4a5878, mid: 0xe0583a, low: 0xff9440, sun: [-.8, .2, -.42], sc: 0xff9a58, si: 2.7, hi: 1.4, hs: 0xb8b4d0, hg: 0x8a8078, fog: 0xb86a4c, cl: 1.0, ex: .95, env: .35 },
  storm: { au: .5, mo: .55, top: 0x2b3444, mid: 0x6d6f78, low: 0xc98a5a, sun: [.5, .6, .52], sc: 0xffb98a, si: 2.6, hi: .8, hs: 0xaab8d0, hg: 0x7c6048, fog: 0xa98d74, cl: 1.15, ex: 1.0, env: .5 },
  sea:   { au: .16, mo: .4, top: 0x2561a0, mid: 0x93bdd8, low: 0xe6e8dc, sun: [.45, .72, .5], sc: 0xfff0d6, si: 3.3, hi: .9, hs: 0xd0e6ff, hg: 0x6f8a86, fog: 0xc8d6d6, cl: .7, ex: .92, env: .65 },
  night: { au: .85, mo: 1, top: 0x050914, mid: 0x122040, low: 0x33304a, sun: [-.35, .8, .5], sc: 0xa9c0ff, si: 2.1, hi: .8, hs: 0x5a72b0, hg: 0x4a3324, fog: 0x1d2036, cl: .5, ex: 1.15, env: .16, st: 1 },
};
let pmrem, envs = {};
export function mood(name) {
  const m = MOODS[name], u = E.sky.material.uniforms; E.mood = name; glowAt(); u.top.value.set(m.top); u.mid.value.set(m.mid); u.low.value.set(m.low); u.sun.value.fromArray(m.sun); u.sunc.value.set(m.sc); u.cl.value = m.cl; u.st.value = m.st || 0; u.dk.value = m.dk || 0; u.au.value = m.au; u.mo.value = m.mo;
  E.sunDir = V3(...m.sun).normalize(); E.sun.color.set(m.sc); E.sun.intensity = m.si; E.hemi.intensity = m.hi; E.hemi.color.set(m.hs); E.hemi.groundColor.set(m.hg); E.scene.fog.color.set(m.fog); E.renderer.toneMappingExposure = m.ex;
  if (!envs[name]) { pmrem ||= new THREE.PMREMGenerator(E.renderer); const s = new THREE.Scene(), g = new THREE.SphereGeometry(50, 24, 16), c = [], p = g.attributes.position, t = new THREE.Color(m.top), l = new THREE.Color(m.low), md = new THREE.Color(m.mid), gr = new THREE.Color(m.hg).multiplyScalar(.75), q = new THREE.Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 50; y < -.02 ? q.copy(gr) : y < .35 ? q.copy(l).lerp(md, y / .35) : q.copy(md).lerp(t, (y - .35) / .65); c.push(q.r, q.g, q.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }))); const b = new THREE.Mesh(new THREE.SphereGeometry(6, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(m.sc).multiplyScalar(name === 'night' ? 2 : 14) })); b.position.copy(E.sunDir).multiplyScalar(40); s.add(b); envs[name] = pmrem.fromScene(s, .02).texture; }
  E.scene.environment = envs[name]; E.scene.environmentIntensity = m.env; E.onMood?.(name);
}
// ---------------------------------------------------------------- files
const gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), tl = new THREE.TextureLoader(), models = {}, texs = {}, mats = {};
export const json = f => fetch(A + f).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
export const bin = f => fetch(A + f).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); });
export const tex = (f, srgb = true) => texs[f] ||= tl.loadAsync(A + 'tex/' + f + '.webp').then(t => { t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; });
export const model = f => models[f] ||= gl.loadAsync(A + f + '.glb').then(g => g.scene);
// The torch light behind the arches: bright at dusk and at night, nearly out by day.
function glowAt() { const k = { night: 1.15, dusk: 1.7, storm: .3, gold: .1 }[E.mood] ?? .035; E.glow?.color.setScalar(k); }
export async function material(name, who = '', eye = 'brown') {
  const k = name + (/skin|hair|brow/.test(name) ? who : name === 'eyes' ? eye : ''); if (mats[k]) return mats[k];
  return mats[k] = (async () => { const S = o => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
    if (name === 'gear') { const [m, n, o] = await Promise.all([tex('gear_color'), tex('gear_normal', false), tex('gear_orm', false)]); return S({ map: m, normalMap: n, roughnessMap: o, metalnessMap: o, metalness: 1, roughness: 1, normalScale: new THREE.Vector2(.9, .9) }); }
    if (name === 'glow') { const m = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); E.glow = m; glowAt(); return m; }
    if (name === 'rune') { E.rune = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); E.rune.color.setScalar(2); return E.rune; }
    if (name === 'stone' || name === 'sand' || name === 'brick') { const [m, n] = await Promise.all([tex(name + '_color'), tex(name + '_normal', false)]); return S({ map: m, normalMap: n, roughness: .9, normalScale: new THREE.Vector2(name === 'sand' ? .7 : 1, name === 'sand' ? .7 : 1) }); }
    if (name === 'skin') return S({ map: await tex('skin_' + who), roughness: .52, envMapIntensity: .8 });
    if (name === 'hair') return S({ map: await tex('hair_' + who), roughness: .6, alphaTest: .38, side: THREE.DoubleSide, alphaToCoverage: true });
    if (name === 'brow') return S({ map: await tex('brow_' + who), roughness: .9, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
    if (name === 'lash') return S({ map: await tex('lash'), roughness: .9, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    if (name === 'teeth') return S({ map: await tex('teeth'), roughness: .35 });
    if (name === 'eyes') return S({ map: await tex('eyes_' + eye), roughness: .12, envMapIntensity: 1.4 }); return S({}); })();
}
export async function dress(root, who, eye) { const j = []; root.traverse(o => { if (o.isMesh) j.push(material(o.material.name, who, eye).then(m => { o.userData.mat = o.material.name; o.material = m; })); }); await Promise.all(j); return root; }
// Turns a loaded node into one plain geometry in metres (for props and instancing).
export function flat(node) {
  node.updateMatrixWorld(true); const inv = node.matrixWorld.clone().invert(), out = [];
  node.traverse(o => { if (!o.isMesh) return; const g = o.geometry, m = inv.clone().multiply(o.matrixWorld), q = new THREE.BufferGeometry(), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = g.attributes.color, N = p.count, P = new Float32Array(N * 3), Q = new Float32Array(N * 3), U = new Float32Array(N * 2), C = new Float32Array(N * 3).fill(1), v = V3(), nm = new THREE.Matrix3().getNormalMatrix(m), ut = o.material.map?.isTexture && o.material.userData?.ut;
    for (let i = 0; i < N; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(P, i * 3); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(Q, i * 3); if (u) { U[i * 2] = u.getX(i); U[i * 2 + 1] = u.getY(i); } if (c) { C[i * 3] = c.getX(i); C[i * 3 + 1] = c.getY(i); C[i * 3 + 2] = c.getZ(i); } }
    q.setAttribute('position', new THREE.BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); q.setAttribute('uv', new THREE.BufferAttribute(U, 2)); q.setAttribute('color', new THREE.BufferAttribute(C, 3)); if (g.index) q.setIndex(g.index.clone()); out.push({ geo: q, mat: o.material }); }); return out;
}
// ---------------------------------------------------------------- frame
const f0 = V3(), sv = V3(), up = V3(0, 1, 0);
export function render(dt) {
  if (E.skip) return; const lf = E.quality === 'high' ? 0 : E.fade; if (lf !== E.lf) { E.lf = lf; const v = document.getElementById('veil'); if (v) v.style.opacity = lf; } const hv = E.quality === 'high' ? 0 : E.hurt || 0; if (hv !== E.hv) { E.hv = hv; document.body.classList.toggle('hurt', !!hv); }
  const u = E.grade.uniforms; E.sky.material.uniforms.t.value = E.time; E.sky.position.set(0, 0, 0);
  if (E.shake > .001) { const k = E.shake * E.shake * (E.calm ? .25 : 1), t = E.time * 34; E.cam.position.x += Math.sin(t * 1.1) * k * .22; E.cam.position.y += Math.sin(t * 1.37 + 2) * k * .2; E.cam.rotateZ(Math.sin(t * .9 + 1) * k * .03); E.shake = Math.max(0, E.shake - dt * 1.7); }
  E.fill.position.copy(E.cam.position).y += 1.5; E.fill.target.position.copy(f0.set(0, -.1, -10).applyQuaternion(E.cam.quaternion).add(E.cam.position)); E.fill.target.updateMatrixWorld(); E.fill.intensity = (E.film ? 1.5 * (E.fk || 1) : .55) * (E.mood === 'night' ? .55 : 1);
  const sn = E.shadowR * 2 / E.sun.shadow.mapSize.x, f = E.focus; E.sun.target.position.set(Math.round(f.x / sn) * sn, f.y, Math.round(f.z / sn) * sn); E.sun.position.copy(E.sun.target.position).addScaledVector(E.sunDir, 95); E.sun.target.updateMatrixWorld();
  u.fade.value = E.fade; u.hurt.value = damp(u.hurt.value, E.hurt || 0, 6, dt); u.t.value = E.time % 7; E.renderer.info.reset();
  if (E.quality === 'high') E.composer.render(dt); else E.renderer.render(E.scene, E.cam);
}
export const bump = a => { E.shake = Math.min(1, Math.max(E.shake, a)); };
