// Cheese Rider: a New York story. Game space (X forward, Y right, Z up, centimetres) becomes three.js (y, z, -x).
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { S, END, begin, pad, respawn, step, sat, mix } from './ride.js';
import { cell, skin, fan, skyline, STEP } from './layout.js';
import { Actor, rim, glowEdge } from './cast.js';
import { Scenes } from './scenes.js';
import * as snd from './sound.js';
import { opt, touchy, buildSettings, askTilt } from './settings.js';
import { steady, balance, tipLean, tumble, fall, height } from './topple.js';
import { Missions } from './missions.js';
import { Props, Springs, Crumbs, Jiggle } from './physics.js';
const $ = id => document.getElementById(id), R = 55, at = (x, y, z) => new T.Vector3(y, z, -x), rad = Math.PI / 180, ease = (r, d) => 1 - Math.exp(-r * d), say = $('say');
const renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }), scene = new T.Scene(), camera = new T.PerspectiveCamera(60, 1, 8, 24000);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping; const sharp = () => Math.min(devicePixelRatio, opt.quality === 'low' ? 1 : opt.quality === 'high' ? 2 : touchy ? 1.75 : 2); let ratio = sharp();
const resize = () => { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener('resize', resize); resize();

// ---- light and sky ----
const hemi = new T.HemisphereLight('#fff', '#888', 1), sun = new T.DirectionalLight('#fff', 1), fill = new T.PointLight('#ffd9a0', 1, 1100, 0); sun.castShadow = true; sun.shadow.mapSize.set(...(touchy ? [1024, 1024] : [2048, 2048])); sun.shadow.bias = -.0008; sun.shadow.normalBias = 3; Object.assign(sun.shadow.camera, { left: -750, right: 750, top: 750, bottom: -750, near: 100, far: 4200 }); scene.add(hemi, sun, sun.target, fill); const lamps = [0, 1, 2].map(() => { const l = new T.PointLight('#ffb866', 0, 1000, 0); scene.add(l); return l; }); scene.fog = new T.Fog('#000', 1000, 9000);
{ const p = new T.PMREMGenerator(renderer); scene.environment = p.fromScene(new RoomEnvironment(), .04).texture; p.dispose(); }
const skyU = { a: { value: new T.Color() }, b: { value: new T.Color() }, c: { value: new T.Color() }, s: { value: new T.Vector3(0, .2, -1) }, g: { value: new T.Color() }, stars: { value: 1 } };
const sky = new T.Mesh(new T.SphereGeometry(20000, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: skyU, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 a,b,c,s,g;uniform float stars;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
  void main(){vec3 n=normalize(d);float y=n.y;vec3 k=mix(c,b,smoothstep(-.06,.16,y));k=mix(k,a,smoothstep(.1,.62,y));float q=max(0.,dot(n,normalize(s)));k+=g*(pow(q,9.)*.35+pow(q,90.)*.5+smoothstep(.9975,.9984,q)*1.6);
  vec3 p=n*95.,f=floor(p);float r=h(f);float t=length(fract(p)-.5);k+=stars*step(.985,r)*smoothstep(.22,.0,t)*smoothstep(.05,.4,y)*(.4+.6*h(f+3.));gl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
const C = h => new T.Color(h), LOOK = { // sky top, middle, horizon; fog and its reach; sky light, ground light, strength; sun colour, strength, direction (forward, right, up); edge light; fill; glow; stars
  subway: ['#05070d', '#0a0e18', '#131a26', '#141d29', 1500, 6200, '#f2f8ff', '#8a7c66', 1.75, '#fff3dc', 2.1, [-.15, .12, 1], '#8fb6ff', .5, '#000000', 0, .9],
  street: ['#0a1038', '#2a2b6e', '#7a4a86', '#3a3468', 1900, 9500, '#a9b4ff', '#e0a878', 1.75, '#c8d4ff', 2.3, [-.45, -.25, 1], '#9fb4ff', .85, '#5a4a80', 1, .85],
  bridge: ['#0a1444', '#28407f', '#6f6fa8', '#3c4c80', 3200, 15500, '#a9b9ff', '#8f8aa8', 1.8, '#d0dcff', 2.5, [-.5, -.3, 1], '#a9bcff', .8, '#4a5a90', 1, .9],
  night: ['#0b1140', '#2f2f7c', '#8a5590', '#4a3f7c', 3000, 15000, '#b2bdff', '#a98aa0', 1.85, '#d0daff', 2.6, [-.4, -.35, 1], '#a9bcff', .8, '#5a4a80', 1, .85],
  dawn: ['#3b4f9c', '#c77f9d', '#ffb877', '#d99a96', 3400, 17000, '#ffe2d8', '#c79a92', 1.75, '#ffca94', 3.1, [.8, .45, .42], '#ffd3a8', .35, '#ff9a4a', .12, .95],
  day: ['#2f7fd0', '#86c4ee', '#d8eef6', '#b8dcec', 4200, 19000, '#e8f4ff', '#d8bb9c', 1.8, '#fff1d6', 3, [-.35, -.3, 1], '#ffffff', .1, '#fff2cc', 0, .95],
  dusk: ['#2a2f78', '#b0588e', '#ff8f5e', '#b56f86', 3300, 16500, '#eccfff', '#bd8a8c', 1.7, '#ffa878', 2.7, [.7, -.6, .4], '#ffc0b0', .5, '#ff6a3a', .35, .95] };
let glowing = 1;
function light(A, B = A, k = 0) {
  const L = LOOK[A], M = LOOK[B], c = i => C(L[i]).lerp(C(M[i]), k), n = i => mix(L[i], M[i], k); skyU.a.value.copy(c(0)); skyU.b.value.copy(c(1)); skyU.c.value.copy(c(2)); scene.fog.color.copy(c(3)); scene.fog.near = n(4); scene.fog.far = n(5); hemi.color.copy(c(6)); hemi.groundColor.copy(c(7)); hemi.intensity = n(8); sun.color.copy(c(9)); sun.intensity = n(10);
  const d = L[11].map((v, i) => mix(v, M[11][i], k)); sun.dir = at(...d).normalize(); skyU.s.value.copy(at(d[0], d[1], Math.max(.05, d[2] * .55))); rim.value.copy(c(12)); fill.intensity = n(13); skyU.g.value.copy(c(14)); skyU.stars.value = n(15); glowing = mix(1.25, .35, 1 - Math.min(1, n(15) + (A === 'subway' ? 1 : 0))); renderer.toneMappingExposure = 1.22 * opt.bright; scene.environmentIntensity = A === 'day' || B === 'day' ? .45 : .36; if (cityMat) cityMat.emissiveIntensity = 1.5 * glowing;
}

const near = new T.Vector3(); let bulbs = [];
function glowLamps(spot) { // the three nearest street or station lamps really light him
  const on = opt.quality !== 'low'; bulbs = []; if (on && (theme === 'street' || theme === 'subway' || theme === 'bridge')) for (const e of shown.values()) for (const o of e) if (o.name === 'Lamp') bulbs.push(near.set(0, 500, 140).applyEuler(o.rotation).add(o.position).clone()); else if (o.name === 'Station') for (const x of [-300, 300]) for (const y of [-560, 560]) bulbs.push(new T.Vector3(o.position.x + y, 520, o.position.z + x));
  bulbs.sort((a, b) => a.distanceToSquared(spot) - b.distanceToSquared(spot)); lamps.forEach((l, i) => { const b = bulbs[i]; if (!b) { l.intensity = 0; return; } l.position.copy(b); l.color.set(theme === 'subway' ? '#e4efff' : '#ffb866'); l.intensity = (theme === 'subway' ? .9 : 2.1) * sat((1150 - b.distanceTo(spot)) / 500); });
}

// ---- load everything ----
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), tex = new T.TextureLoader(), kit = {}, geo = {}; let cityMat, story, voices, loaded = 0, total = 23; const tick = p => p.then(v => { $('bar').style.width = Math.round(++loaded / total * 100) + '%'; return v; });
const image = (n, colour = true) => tick(tex.loadAsync(`assets/${n}.webp`)).then(t => { t.flipY = false; if (colour) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }), model = n => tick(loader.loadAsync(`assets/${n}.glb`)), json = n => tick(fetch(`${n}.json`).then(r => r.json()));
const names = ['nico', 'nonna', 'pip', 'bram', 'sal', 'duchess'], got = await Promise.all([json('story'), json('voices'), model('city'), image('city'), image('glow'), image('bump', false), model('cheese'), image('cheese'), ...names.map(model), ...names.map(n => image(n))]).catch(e => { say.textContent = 'The game could not load. Check your connection and try again.'; say.style.opacity = 1; throw e; });
[story, voices] = got; got[2].scene.traverse(o => { if (o.isMesh) geo[o.name] = o.geometry; });
cityMat = new T.MeshStandardMaterial({ map: got[3], emissiveMap: got[4], emissive: '#ffffff', emissiveIntensity: 1.5, normalMap: got[5], normalScale: new T.Vector2(.8, .8), vertexColors: true, roughness: .8, metalness: .05 });
names.forEach((n, i) => { kit[n] = { scene: got[8 + i].scene, clips: got[8 + i].animations, map: got[14 + i] }; }); kit.nonna.clips = kit.pip.clips = kit.bram.clips = kit.nico.clips;
let wheelGeo; got[6].scene.traverse(o => { if (o.isMesh) wheelGeo = o.geometry; }); const cheese = new T.Mesh(wheelGeo, glowEdge(new T.MeshStandardMaterial({ map: got[7], roughness: .5 }), .25)); cheese.castShadow = cheese.receiveShadow = true;

// ---- New York: pieces are reused as he moves along ----
const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, '#ffffff88'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
const GLOW = { Lamp: [[0, -140, 515, 330, '#ffb45a']], PadTaxi: [[405, -140, -205, 150, '#ffe9b0'], [405, 140, -205, 150, '#ffe9b0']], PadBus: [[335, -140, -205, 150, '#ffe9b0'], [335, 140, -205, 150, '#ffe9b0']], PadTruck: [[410, -120, -205, 140, '#ffe9b0'], [410, 120, -205, 140, '#ffe9b0']], TrafficLight: [[-34, 0, 446, 150, '#ff5040']], Station: [[-300, 560, 585, 520, '#dfeeff'], [300, 560, 585, 520, '#dfeeff'], [-300, -560, 585, 520, '#dfeeff'], [300, -560, 585, 520, '#dfeeff']], SubwaySign: [[0, 0, 240, 240, '#4dff9a']], Billboard: [[0, -60, 300, 700, '#ffd08a']] }, flares = {};
const flare = c => flares[c] ||= new T.SpriteMaterial({ map: dot, color: c, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false, fog: true });
const spare = {}, shown = new Map(), city = new T.Group(); scene.add(city);
function take(n) { const o = spare[n]?.pop(); if (o) { o.visible = true; return o; } const m = new T.Mesh(geo[n], cityMat); m.name = n; m.receiveShadow = true; m.castShadow = !/Station|Street|Tower|Bridge|Span|Water/.test(n); for (const [x, y, z, s, c] of GLOW[n] || []) { const f = new T.Sprite(flare(c)); f.position.set(x, z, -y); f.scale.setScalar(s); m.add(f); } city.add(m); return m; }
function put(o, [, x, y, z, yaw, sx, sy, sz]) { o.home = undefined; o.position.copy(at(x, y, z)); o.rotation.y = Math.PI / 2 - yaw * rad; o.scale.set(sx, sz, sy); return o; }
const soft = new Springs(); const keep = (key, make) => { let e = shown.get(key); if (!e) { e = make().map(p => put(take(p[0]), p)); shown.set(key, e); } e.fresh = true; };
const horizon = new T.Group(); scene.add(horizon); let theme = '', fans = [], props = null;
function wipe() { for (const [k, e] of shown) { for (const o of e) { o.visible = false; (spare[o.name] ||= []).push(o); } shown.delete(k); } }
function enter(t) { // move to another part of the city
  wipe(); if (t !== theme) { horizon.clear(); if (t !== 'subway') { const m = new T.MeshStandardMaterial({ map: got[3], emissiveMap: got[4], emissive: '#fff', emissiveIntensity: 1.1, roughness: 1, vertexColors: true }); horizon.mat = m; for (const p of skyline(t === 'street' || t === 'bridge' ? t : 'roof')) horizon.add(put(new T.Mesh(geo[p[0]], m), p)); } }
  soft.clear(); props?.enter(t); theme = t; for (const f of fans) { f.i = -1; f.a.group.visible = false; } snd.song(t === 'home' ? 'dawn' : 'night');
}
function build(focus, staged) {
  const roof = theme === 'roof' || theme === 'home', [x, y] = focus; for (const e of shown.values()) e.fresh = false;
  if (roof) { if (staged) keep('c-1', () => cell('roof', -1)); else for (let i = Math.max(0, S.on - 5); i < S.on + 15; i++) keep('c' + i, () => cell('roof', i)); }
  else { const w = STEP[theme], m = Math.floor(x / w); for (let i = m - (theme === 'bridge' ? 1 : theme === 'subway' ? 2 : 3); i < m + (theme === 'bridge' ? 4 : theme === 'subway' ? 6 : 10); i++) keep('c' + i, () => cell(theme, i, i * w < -1500 && i * w > -5200)); }
  if (!staged) for (let i = Math.max(0, S.on - 3); i <= Math.min(END, Math.max(0, S.on - 3) + 14); i++) keep('p' + i, () => [skin(theme, i)]);
  if (staged) keep('s' + play.id, () => play.s.props.map(([n, a, b, c, w, sx, sy = sx, sz = sx]) => [n, a + play.origin[0], b + play.origin[1], c + play.origin[2], w, sx, sy, sz]));
  for (const [k, e] of shown) if (!e.fresh) { for (const o of e) { o.visible = false; (spare[o.name] ||= []).push(o); } shown.delete(k); }
  horizon.position.copy(at(x, y, 0)); sky.position.copy(camera.position); if (horizon.mat) horizon.mat.emissiveIntensity = 1.2 * glowing;
}
// ---- the crowd along the way ----
for (const w of ['nonna', 'sal', 'pip', 'bram', 'sal', 'pip', 'nonna']) { const a = new Actor(kit, w, { scale: { nonna: 1.25, sal: 1.35, pip: .95, bram: 1.4 }[w], tint: fans.length > 3 ? ['e6dcff', 'ffd9b8', 'c9d6e6'][fans.length - 4] : null, shadow: false }); a.group.visible = false; scene.add(a.group); fans.push({ a, w, i: -1 }); }
let barked = 0, barkT = 0, barkE = '';
function crowd(dt) {
  const want = []; for (let i = Math.max(1, S.on - 1); i < S.on + (touchy ? 6 : 9); i++) { const f = fan(theme, i); if (f) want.push([i, f]); } for (const f of fans) if (f.i >= 0 && !want.some(w => w[0] === f.i)) { f.i = -1; f.a.group.visible = false; }
  for (const [i, p] of want) { if (fans.some(f => f.i === i)) continue; const f = fans.find(f => f.i < 0 && f.w === p[0]); if (!f) continue; f.i = i; f.a.group.visible = true; f.a.group.position.copy(at(p[1], p[2], p[3])); f.a.group.rotation.y = Math.PI - p[4] * rad; f.a.play('Cheer', 0); }
  barkT += dt; const q = Math.floor(barkT * 25); for (const f of fans) if (f.i >= 0) f.a.update(dt, f.talk && q < barkE.length ? +barkE[q] / 9 : 0);
}
function bark(kind, k) { const list = story[kind + 's'], n = k % list.length, key = `${kind}_${String(n).padStart(2, '0')}`; snd.speak(key); subtitle(story.cast[list[n][0]], list[n][1], voices[key][0]); quietSub = voices[key][0] + .8; tell(''); quiet = quietSub; barkT = 0; barkE = voices[key][1]; for (const f of fans) f.talk = kind === 'bark' && f.w === list[n][0] && f.i >= S.on - 1 && f.i <= S.on + 3; }

// ---- rider ----
const RIDE = ['Idle', 'Walk', 'Run', 'Hug', 'Charge', 'Air', 'Wobble'], nico = new Actor(kit, 'nico'), jiggle = new Jiggle(nico), crumbs = new Crumbs(scene), flung = new T.Group(), flip = new T.Group(), rider = new T.Group(), lean = new T.Group(), wheel = new T.Group(), seat = new T.Group(), ball = cheese.clone(); scene.add(rider); rider.add(lean); lean.add(wheel, seat); wheel.add(ball); seat.add(nico.group); flung.add(flip); flip.position.y = 32; scene.add(flung); flung.visible = false; props = new Props(scene, geo, cityMat, v => snd.sfx('bump', v));
const orb = new T.IcosahedronGeometry(1, 2), dust = Array.from({ length: 30 }, () => { const m = new T.Mesh(orb, new T.MeshBasicMaterial({ color: '#fff3dc', transparent: true, opacity: 0, depthWrite: false })); m.life = 0; m.v = new T.Vector3(); scene.add(m); return m; }); let next = 0;
const puff = (n, power) => { for (let i = 0; i < n; i++) { const d = dust[next++ % 30], a = Math.random() * 6.3; d.position.copy(rider.position); d.v.set(Math.cos(a) * power, 40 + Math.random() * 50, Math.sin(a) * power); d.life = 1; d.size = 7 + Math.random() * 9; } };
const goal = new T.Group(), slice = new T.Mesh(geo.CheeseSlice, new T.MeshStandardMaterial({ map: got[3], vertexColors: true, emissive: '#7a4a00', roughness: .5 })), beam = new T.Mesh(new T.CylinderGeometry(90, 90, 900, 24, 1, true), new T.MeshBasicMaterial({ color: '#ffc648', transparent: true, opacity: .2, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false, alphaMap: (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, '#000'); r.addColorStop(1, '#fff'); g.fillStyle = r; g.fillRect(0, 0, 4, 64); return new T.CanvasTexture(c); })() })), halo = new T.Sprite(flare('#ffc648')); halo.scale.setScalar(420); halo.position.y = 170; slice.scale.setScalar(1.7); beam.position.y = 450; goal.add(slice, beam, halo); scene.add(goal);

const task = new Missions({ scene, kit, geo, city: cityMat, cheese: slice.material, flare, at, sfx: snd.sfx, puff, head: nico.head });

// ---- controls: a stick that appears under the thumb, arrows, or tilting the phone. Tap anywhere on the other side to hop ----
const keys = {}, touch = { x: 0, y: 0, jump: false }, stick = $('stick'), knob = stick.querySelector('i'), jump = $('jump'), steerZone = $('steer'), hopZone = $('hop'), arrows = $('arrows'); let finger = null, hopper = null, tilt = 0, paused = false;
addEventListener('keydown', e => { if (document.body.classList.contains('boarding')) { if (e.code === 'Escape') board(false); return; } if (paused) { if (e.code === 'Escape') settings(false); return; } if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.repeat) return; document.body.classList.add('typing'); if (mode === 'scene' && /^(Space|Enter)$/.test(e.code)) play.next(); else if (mode === 'scene' && e.code === 'Escape') skip(); else if (mode === 'ride' && (e.code === 'Escape' || e.code === 'KeyP')) settings(true); else if (e.code === 'KeyR' && mode === 'ride') again(); keys[e.code] = true; });
addEventListener('keyup', e => { keys[e.code] = false; });
const restStick = () => { finger = null; touch.x = touch.y = 0; knob.style.transform = ''; stick.style.cssText = ''; stick.classList.remove('held'); }, letGo = () => { for (const k in keys) keys[k] = false; touch.jump = false; hopper = null; for (const b of arrows.children) b.classList.remove('held'); restStick(); }; addEventListener('blur', letGo); document.addEventListener('visibilitychange', letGo);
let home = [0, 0]; const drag = e => { if (e.pointerId !== finger) return; const m = stick.offsetWidth / 2; let x = (e.clientX - home[0]) / (m * .72), y = (e.clientY - home[1]) / (m * .72); const l = Math.hypot(x, y); if (l > 1.25) { const k = (l - 1.25) * m * .72 / l; home[0] += x * k; home[1] += y * k; home[0] = Math.max(m + 4, Math.min(innerWidth - m - 4, home[0])); home[1] = Math.max(m + 4, Math.min(innerHeight - m - 4, home[1])); stick.style.left = home[0] - m + 'px'; stick.style.top = home[1] - m + 'px'; } if (l > 1) { x /= l; y /= l; } // the base follows a thumb that slides away
  knob.style.transform = `translate(${x * m * .56}px,${y * m * .56}px)`; const soften = (v, d) => Math.abs(v) < d ? 0 : Math.sign(v) * Math.pow((Math.abs(v) - d) / (1 - d), 1.45); touch.x = soften(x, .13); touch.y = opt.walk === 'on' ? (y > .62 ? -1 : y < -.55 ? 1 : 0) : Math.max(-1, Math.min(1, soften(-y, .2) * 1.5)); };
steerZone.addEventListener('pointerdown', e => { e.preventDefault(); if (opt.style !== 'stick' || finger !== null) return; finger = e.pointerId; steerZone.setPointerCapture(finger); const m = stick.offsetWidth / 2; home = [Math.max(m + 8, Math.min(innerWidth - m - 8, e.clientX)), Math.min(innerHeight - m - 8, e.clientY)]; stick.classList.add('held'); stick.style.left = home[0] - m + 'px'; stick.style.top = home[1] - m + 'px'; stick.style.right = stick.style.bottom = 'auto'; drag(e); }); steerZone.addEventListener('pointermove', drag);
for (const t of ['pointerup', 'pointercancel']) steerZone.addEventListener(t, e => { if (e.pointerId === finger) restStick(); });
for (const z of [hopZone, jump]) { z.addEventListener('pointerdown', e => { e.preventDefault(); if (hopper !== null) return; hopper = e.pointerId; z.setPointerCapture(hopper); touch.jump = true; }); for (const t of ['pointerup', 'pointercancel']) z.addEventListener(t, e => { if (e.pointerId === hopper) { hopper = null; touch.jump = false; } }); }
{ const held = new Map(), read = () => { const v = [...held.values()]; const l = v.includes(-1), r = v.includes(1); touch.x = (r ? 1 : 0) - (l ? 1 : 0); touch.y = l && r ? -1 : 0; arrows.children[0].classList.toggle('held', l); arrows.children[1].classList.toggle('held', r); }; // both together brakes
  [...arrows.children].forEach((b, i) => { b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); held.set(e.pointerId, i ? 1 : -1); read(); }); b.addEventListener('pointermove', e => { if (!held.has(e.pointerId)) return; const q = arrows.getBoundingClientRect(); held.set(e.pointerId, e.clientX > q.left + q.width / 2 ? 1 : -1); read(); }); for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, e => { held.delete(e.pointerId); read(); }); }); }
addEventListener('deviceorientation', e => { const a = (screen.orientation?.angle ?? window.orientation ?? 0), v = Math.abs(a) === 90 || a === 270 ? (a === 90 ? e.beta : -e.beta) : a === 180 ? -e.gamma : e.gamma; const q = (v || 0) / 24; tilt += ((Math.abs(q) < .1 ? 0 : Math.sign(q) * Math.min(1, (Math.abs(q) - .1) / .9)) - tilt) * .4; });
addEventListener('contextmenu', e => e.preventDefault()); for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false }); document.addEventListener('touchmove', e => { if (!e.target.closest?.('#panel')) e.preventDefault(); }, { passive: false });
const wakeUp = () => { snd.wake(); if (opt.style === 'tilt' && !wakeUp.asked) { wakeUp.asked = true; askTilt(); } }; addEventListener('pointerup', wakeUp, true); addEventListener('pointerdown', () => snd.wake(), true); addEventListener('keydown', () => snd.wake(), true); for (const z of ['view', 'sub']) $(z).addEventListener('pointerdown', () => { if (mode === 'scene' && play.t > .25) play.next(); });
const down = (...k) => k.some(c => keys[c]) ? 1 : 0, unit = v => Math.max(-1, Math.min(1, v)); let calm = false, waiting = 0;
/** Walk, steer and hop, with as much help as the settings ask for. */
function controls(dt) {
  let y = unit(down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') + touch.y), x = unit(down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + (opt.style === 'tilt' && touchy ? tilt : touch.x)) * opt.turn; const hop = !!down('Space') || touch.jump;
  if (mode !== 'ride' || tum) return [0, 0, false]; if (x || y || hop) calm = false; const p = pad(S.on), n = pad(Math.min(S.on + 1, END)), last = S.on >= END;
  if (opt.walk === 'on' && !y && !calm && !last) y = S.speed < 560 ? 1 : 0;
  if (opt.help !== 'off' && !last && S.speed > 60) { const g = mode === 'ride' && task.aim(Math.min(S.on + 1, END)) || [n.x, n.y], e = Math.atan2(g[1] - S.p[1], g[0] - S.p[0]) - S.heading, k = opt.help === 'lots' ? .85 : .45; x += unit(Math.atan2(Math.sin(e), Math.cos(e)) * 3) * k * (1 - Math.min(1, Math.abs(x))); }
  const room = p.len / 2 - ((S.p[0] - p.x) * Math.cos(p.yaw) + (S.p[1] - p.y) * Math.sin(p.yaw)); waiting = 0;
  if (opt.edge === 'on' && S.ground && !hop && !last && room < 62 && room > -40 && S.speed > -20 && Math.cos(S.heading - p.yaw) > .5) { S.speed *= Math.exp(-26 * dt); if (y > 0) y = 0; waiting = 1; } // he waits at the edge for the hop
  return [y, x, hop];
}

// ---- words on screen ----
let quietSub = 0, typed = null; const sub = $('sub'); 
function subtitle(who, text, sec) { if (!who) { sub.classList.remove('on'); typed = null; return; } sub.querySelector('b').textContent = who.name; sub.style.setProperty('--who', '#' + who.color); const p = sub.querySelector('p'); p.replaceChildren(...text.split(' ').map(w => { const s = document.createElement('span'); s.textContent = w + ' '; return s; })); typed = { p, n: text.length, sec, t: 0 }; sub.classList.add('on'); }
function type(dt) { if (!typed) return; typed.t += dt; let c = 0; for (const s of typed.p.children) { s.style.opacity = c <= typed.n * typed.t / (typed.sec * .92) ? 1 : 0; c += s.textContent.length; } }
const tell = t => { if (t) say.textContent = t; say.style.opacity = t ? 1 : 0; }, fade = (on, fast) => { $('fade').style.transition = fast ? 'none' : ''; $('fade').style.opacity = on ? 1 : 0; }, ui = m => { document.body.dataset.mode = m; };

// ---- settings ----
const applySettings = k => { snd.volumes(opt); const b = document.body.classList; for (const v of ['stick', 'arrows', 'tilt']) b.toggle('by-' + v, opt.style === v); b.toggle('swap', opt.side === 'left'); b.toggle('subs-off', opt.subs === 'off'); b.toggle('subs-big', opt.subs === 'big'); b.toggle('touchy', touchy); document.body.style.setProperty('--size', opt.size); if (k === 'quality' || k === 'all' || !k) { ratio = sharp(); resize(); sun.castShadow = opt.quality !== 'low'; const m = opt.quality === 'high' ? 2048 : touchy ? 1024 : 2048; if (sun.shadow.mapSize.x !== m) { sun.shadow.mapSize.set(m, m); sun.shadow.map?.dispose(); sun.shadow.map = null; } } if (k === 'bright' || k === 'all' || !k) renderer.toneMappingExposure = 1.22 * opt.bright; if (k === 'balance') bal = steady(); }; let bal = steady(), tum = null;
function settings(on) { if (on === paused) return; paused = on; letGo(); document.body.classList.toggle('setting', on); if (on) $('panel').scrollTop = 0; (on ? $('done') : $('gear')).focus({ preventScroll: true }); }

// ---- the story ----
const LIST = story.chapters.flatMap((q, c) => q.missions.map((x, m) => ({ ...x, c, m }))), tries = [];
const save = (() => { try { const v = JSON.parse(localStorage.getItem('cheese-missions')); if (v) return v; const old = JSON.parse(localStorage.getItem('cheese-story')) || {}; return old.at ? { at: [0, 5, 10, 15, 20, 22, 25][Math.min(6, old.at)], done: old.at >= 6 && !!old.done } : {}; } catch { return {}; } })(), keepSave = () => { try { localStorage.setItem('cheese-missions', JSON.stringify(save)); } catch {} }; // saves from before there were missions carry over
let mode = 'title', chapter = 0, endless = false, hops = 0, falls = 0, best = 0, clock = 0, snap = true, camYaw = 0, kick = 0, camZ = 55, wait = 0, quiet = 0, tip = 0, spareT = 0, then = null; try { best = +localStorage.getItem('cheese-best') || 0; } catch {}
const play = new Scenes({ scene, kit, cheese, piece: n => { const m = new T.Mesh(geo[n], cityMat); m.castShadow = m.receiveShadow = true; return m; }, show: subtitle, caption: t => { $('cap').textContent = t || ''; $('cap').style.opacity = t ? 1 : 0; }, done: () => { if (!then) return; const f = then; then = null; swap(f); } }); 
function swap(f) { fade(true); wait = .55; mode = 'swap'; swap.f = f; }
function film(id, after) { $('card').classList.remove('go'); task.close(); const s = story.scenes[id]; begin('roof'); enter(s.theme); s.theme === 'home' ? light('dawn') : light(s.theme === 'roof' ? 'night' : s.theme, 'dawn', s.sky || 0); mode = 'scene'; ui('scene'); rider.visible = goal.visible = false; then = after; play.open(id, story, voices); fade(false); }
const skip = () => { if (mode === 'scene' && then) { const f = then; then = null; swap(f); } };
/** How good he is getting, 0 to 1. Clean runs push it up, bad ones pull it down, and the next course is built to match. */
const skill = () => opt.level === 'easy' ? 0 : opt.level === 'hard' ? .9 : save.skill ?? .35, learn = won => { const n = task.falls, d = won ? n === 0 ? .08 : n <= 2 ? .04 : n <= 4 ? 0 : -.05 : -.08; save.skill = Math.round(Math.max(0, Math.min(1, (save.skill ?? .35) + d)) * 100) / 100; };
const push = t => { const o = {}; for (const k in t || {}) o[k] = Math.max(.1, Math.min(1.25, t[k] + .6 * (skill() - .35))); return o; };
function ride(c, isEndless) {
  play.close(); $('cap').style.opacity = 0; endless = isEndless; begin(c.theme, c.seed, c.pads || 0, isEndless ? 0 : Math.max(0, (c.hard || 0) + (skill() - .35) * 40), push(c.twist)); enter(c.theme); light(c.theme === 'roof' ? 'night' : c.theme, 'dawn', c.theme === 'roof' ? 0 : c.sky || 0); mode = 'ride'; ui('ride'); rider.visible = true; goal.visible = END < 1e6; if (goal.visible) { const p = pad(END); goal.position.copy(at(p.x, p.y, p.top)); }
  nico.free(); if (tum) stand(); calm = true; bal = steady(); snap = true; falls = 0; barked = 0; task.open(isEndless ? null : c, tries[chapter] || 0, skill()); props.plain = c.kind === 'crumbs'; score(0); $('card').querySelector('small').textContent = isEndless ? '' : `Chapter ${c.c + 1}, mission ${c.m + 1}`; $('card').querySelector('strong').textContent = c.name; $('card').querySelector('p').textContent = isEndless ? c.goal : task.goal(); $('card').classList.remove('go'); void $('card').offsetWidth; $('card').classList.add('go'); tip = isEndless || chapter ? 9 : 0; quiet = 2.6; tell(''); fade(false); letGo();
}
function startChapter(n) { chapter = n; const c = LIST[n]; swap(() => { film(c.before, () => ride(c, false)); }); }
function startEndless() { swap(() => ride(story.endless, true)); }
function again() { if (mode !== 'ride') return; if (tum) stand(); calm = true; bal = steady(); respawn(0); snap = true; falls = 0; task.open(endless ? null : LIST[chapter], tries[chapter] || 0, skill()); score(0); }
/** Out of time, caught, or dropped too often: the same mission again, a little kinder each time. */
function lose(why) { if (mode !== 'ride') return; if (tum) stand(); mode = 'lose'; wait = 2; learn(false); keepSave(); tries[chapter] = (tries[chapter] || 0) + 1; snd.sfx('fall', .4); quiet = 0; if (task.c.kind === 'chase' || task.c.who === 'duchess') bark('taunt', tries[chapter] - 1); else { if (quietSub > 0) { quietSub = 0; subtitle(null); } tell(why); } }
function retry() { tell(''); ride(LIST[chapter], false); }
function win() { mode = 'win'; wait = 2.1; snd.sfx('goal', .6); snd.sfx('cheer', .35); tries[chapter] = 0; quiet = quietSub = 0; subtitle(null); const c = LIST[chapter]; tell(c.m === 4 ? `Chapter ${c.c + 1} done!` : `Mission done! ${4 - c.m} to go`); learn(true); save.at = Math.max(save.at || 0, chapter + 1); keepSave(); }
function afterWin() { tell(''); const x = LIST[chapter].after; if (x && !afterWin.seen) { afterWin.seen = true; film(x, () => afterWin()); return; } afterWin.seen = false; if (chapter + 1 < LIST.length) { chapter++; const c = LIST[chapter]; film(c.before, () => ride(c, false)); } else film(story.ending, () => { save.done = true; keepSave(); title(true); }); }
function title(end) { play.close(); task.close(); begin('roof', 7, 0); enter(end ? 'home' : 'roof'); end ? light('dawn') : light('night'); if (tum) stand(); mode = 'title'; ui('title'); rider.visible = true; goal.visible = false; nico.free(); snap = true; $('the').textContent = end ? 'The End. Endless mode is all yours.' : 'A rat, a wheel of cheese, and eight million people'; const n = Math.min(save.at || 0, LIST.length - 1); $('story').textContent = save.done ? 'Play the story again' : n ? `Continue: ${LIST[n].c + 1}.${LIST[n].m + 1} ${LIST[n].name}` : 'Play the story'; $('best2').textContent = best ? `Best ${best}` : ''; fade(false); }
function board(on) { // every mission, chapter by chapter
  document.body.classList.toggle('boarding', on); if (!on) { $('list').focus({ preventScroll: true }); return; } const make = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }, now = Math.min(save.at || 0, LIST.length - 1);
  $('picks').replaceChildren(...story.chapters.map((q, k) => { const part = make('section'); part.append(make('h3', '', `Chapter ${k + 1}: ${q.name}`)); LIST.forEach((c, i) => { if (c.c !== k) return; const did = save.done || i < (save.at || 0), b = make('button', 'pick' + (did ? ' did' : i === now ? ' now' : '')), w = make('span', '', c.name); b.type = 'button'; w.append(make('small', '', c.goal.replace(' in {s} seconds', ' in time'))); b.append(make('b', '', c.m + 1), w, make('em', '', did ? 'Done' : i === now ? 'Next' : 'Locked')); b.disabled = !did && i !== now; b.onclick = () => { board(false); startChapter(i); }; part.append(b); }); return part; }));
  $('board').scrollTop = 0; const next = $('picks').querySelector('.now'); if (next && now > 3) $('board').scrollTop = next.offsetTop - $('board').clientHeight * .4; $('shut').focus({ preventScroll: true });
}
$('list').onclick = () => board(true); $('shut').onclick = () => board(false);
$('story').onclick = () => startChapter(save.done ? 0 : Math.min(save.at || 0, LIST.length - 1)); $('endless').onclick = startEndless; $('skip').onclick = skip; $('again').onclick = e => { again(); e.currentTarget.blur(); }; $('home').onclick = () => { if (mode === 'ride') swap(() => title()); }; buildSettings($('rows'), k => { applySettings(k); if (['music', 'voice', 'fx'].includes(k)) snd.sfx('tap', .6); }); applySettings(); $('gear').onclick = $('gear2').onclick = () => settings(true); $('done').onclick = () => settings(false); $('shade').onclick = () => { settings(false); if (document.body.classList.contains('boarding')) board(false); };
function score(n) { hops = n; if (endless && n > best) { best = n; try { localStorage.setItem('cheese-best', best); } catch {} } if (endless) { $('best').textContent = 'Best ' + best; $('num').className = ''; $('num').textContent = n; $('road').className = ''; $('road').style.setProperty('--p', 0); } else task.show(); if (n) { $('hops').classList.remove('pop'); void $('hops').offsetWidth; $('hops').classList.add('pop'); } }

// ---- turning too much: the cheese tips over, in slow motion ----
const dizzy = [0, 1, 2].map(() => { const m = new T.Mesh(geo.CheeseSlice, slice.material); m.scale.setScalar(.17); m.visible = false; scene.add(m); return m; }); let warned = 0;
function topple() {
  const back = S.speed < 0; tum = tumble(pad(S.on), S.p[0], S.p[1], S.heading + (back ? Math.PI : 0), Math.min(700, Math.abs(S.speed)), S.lean + tipLean(bal), bal.side * (back ? -1 : 1)); tum.real = 0; tum.roll = S.roll; tum.yaw = S.heading + S.facing; tum.out = 0; tum.fresh = touch.jump || !!keys.Space; falls++;
  flip.add(nico.group); nico.group.position.y = -32; flung.visible = true; nico.free(); nico.play('Tumble', .1); tell(''); quiet = 0; document.body.classList.add('cine'); snd.sfx('squeak', .5); snd.sfx('fall', .25, .7); snd.duck(true); kick = 0; seeTumble(true);
}
function stand() { tum = null; bal = steady(); seat.add(nico.group); nico.group.position.set(0, 0, 0); flung.visible = false; flip.rotation.x = 0; nico.free(); lean.quaternion.identity(); wheel.scale.setScalar(1); for (const d of dizzy) d.visible = false; document.body.classList.remove('cine'); snd.duck(false); jiggle.p = null; }
const eyeT = new T.Vector3(), lookT = new T.Vector3(), up = new T.Vector3(0, 1, 0), fwd = new T.Vector3(0, 0, 1), qa = new T.Quaternion(), qb = new T.Quaternion();
function seeTumble(cut) { // a low camera in front of the fall, so they come down toward us
  const t = tum, fx = Math.cos(t.heading), fy = Math.sin(t.heading), sx = -fy * t.side, sy = fx * t.side, tall = sat((1.2 - camera.aspect) / .7), far = (1 + .45 * tall) * (1 - .1 * sat(t.real / 3)), mx = (t.x + t.n[0]) / 2, my = (t.y + t.n[1]) / 2, w = t.down > .5 ? .72 : .5;
  eyeT.copy(at(mx + (fx * 250 + sx * 170) * far, my + (fy * 250 + sy * 170) * far, t.floor + (theme === 'street' || theme === 'bridge' ? 128 : 66) + 34 * tall)); lookT.copy(at(mix(t.x, t.n[0], w), mix(t.y, t.n[1], w), t.floor + mix(mix(height(t), t.n[2], .5) + 12, 26, sat(t.time * 1.6)))); if (cut) { eye.copy(eyeT); look.copy(lookT); }
}
function drawTumble(dt, hop) {
  const t = tum; t.real += dt; const slow = t.real < 1 ? .34 : mix(.34, 1, sat((t.real - 1) / .5)); let slam = false, splat = false; for (t.spare = (t.spare || 0) + dt * slow; t.spare >= 1 / 120; t.spare -= 1 / 120) { fall(t, 1 / 120); slam ||= t.slam; splat ||= t.splat; }
  const h = height(t), side = t.side; rider.position.copy(at(t.x, t.y, t.floor + h)); rider.rotation.y = -t.heading; t.roll += t.go / R * dt * slow * (t.rattle < 0 ? 1 : 0); wheel.position.y = 0; wheel.rotation.x = -t.roll; wheel.scale.setScalar(1);
  qa.setFromAxisAngle(up, t.axis); qb.setFromAxisAngle(fwd, side * t.tilt); lean.quaternion.copy(qa).multiply(qb).multiply(qa.invert()).multiply(qb.setFromAxisAngle(fwd, -side * Math.PI / 2));
  flung.position.copy(at(t.n[0], t.n[1], t.floor + t.n[2])); flung.rotation.y = Math.PI - t.yaw; flip.rotation.x = t.flip;
  if (slam) { snd.sfx('slam', .8); snd.sfx('rattle', .7); crumbs.burst(16, rider.position, 190, t.floor); for (let i = 0; i < 8; i++) { const d = dust[next++ % 30], a = i / 8 * 6.3; d.position.copy(rider.position); d.v.set(Math.cos(a) * 210, 30, Math.sin(a) * 210); d.life = 1; d.size = 11; } soft.hit(S.on, skin(theme, S.on)[0], 900); kick = opt.shake === 'on' ? 1 : 0; }
  if (splat) { snd.sfx('splat', .7); nico.play('Splat', .05); for (let i = 0; i < 6; i++) { const d = dust[next++ % 30], a = i / 6 * 6.3; d.position.copy(flung.position); d.v.set(Math.cos(a) * 130, 24, Math.sin(a) * 130); d.life = 1; d.size = 8; } kick = opt.shake === 'on' ? .7 : 0; if (falls % 3 === 1) t.taunt = 1.1; }
  if (t.taunt && (t.taunt -= dt) <= 0) { t.taunt = 0; bark('taunt', (falls - 1) / 3); }
  jiggle.before(); nico.update(dt * slow); jiggle.after(dt * slow); flung.updateWorldMatrix(true, true); const see = t.down > 1.35; dizzy.forEach((d, i) => { d.visible = see; if (see) { const a = clock * 4.4 + i * 2.1; nico.head.getWorldPosition(d.position); d.position.x += Math.cos(a) * 27; d.position.z += Math.sin(a) * 27; d.position.y += 33 + Math.sin(a * 1.5) * 2; d.rotation.set(.4, clock * 3 + i, .3); d.scale.setScalar(.17 * Math.min(1, (t.down - 1.35) * 4)); } });
  seeTumble(false); eye.lerp(eyeT, ease(2.4, dt)); look.lerp(lookT, ease(5, dt)); kick *= Math.exp(-7 * dt); camera.position.copy(eye); camera.position.y += Math.sin(clock * 70) * 7 * kick; camera.up.set(.07 * side * (1 - sat(t.real / 2.4)), 1, 0); camera.lookAt(look); camera.up.set(0, 1, 0); camera.fov = mix(44, 37, sat(t.real / 2.5)) + 9 * sat((1.2 - camera.aspect) / .7); camera.updateProjectionMatrix();
  if (!hop) t.fresh = false; if (!t.out && (t.down > 2.5 || (t.real > .8 && hop && !t.fresh))) { t.out = .001; fade(true); } if (t.out && (t.out += dt) > .5) { stand(); respawn(S.on); calm = true; snap = true; score(0); fade(false); letGo(); }
}

// ---- every frame ----
let paint = true; const eye = new T.Vector3(), look = new T.Vector3(), tips = () => touchy && !document.body.classList.contains('typing') ? ['Tap the ' + (opt.style === 'tilt' ? 'screen' : opt.side + ' side') + ' to hop. Hold it longer to jump further', opt.style === 'tilt' ? 'Keep hopping! Tilt to steer' : opt.style === 'arrows' ? 'Keep hopping! Use the arrows to steer' : 'Keep hopping! Slide your ' + (opt.side === 'left' ? 'right' : 'left') + ' thumb to steer'] : ['Tap Space to hop. Hold it longer to jump further', 'Keep hopping! A and D steer, W walks'];
let thump = 0;
function roll(dt, input) { // the ride itself
  let jumped = false, landed = 0, bonk = 0;
  for (spareT += dt; spareT >= 1 / 120; spareT -= 1 / 120) { if (step(...input, 1 / 120)) { snap = true; snd.sfx('fall', .4); falls++; if (falls % 3 === 1) bark('taunt', (falls - 1) / 3); calm = true; bal = steady(); if (falls % 3 !== 1) { tell(hops > 1 ? 'Splat! ' + hops + ' hops in a row' : 'Whoops! Try again'); quiet = 1.8; } score(0); } if (S.fresh) score(hops + S.fresh); jumped ||= S.jumped; landed = Math.max(landed, S.landed); bonk = Math.max(bonk, S.bonk); if (mode === 'ride' && S.on < END && balance(bal, S.steer, sat(Math.abs(S.speed) / 900), S.ground, { off: 0, easy: .72, normal: 1, hard: 1.7 }[opt.balance], 1 / 120)) { topple(); return false; } }
  if (bal.tip > .4 && warned < clock) { warned = clock + 1.1; snd.sfx('wobble', .5); if (bal.tip > .5) { tell('Steady! Steer the other way'); quiet = .8; } }
  if (jumped) { puff(7, 130); snd.sfx('hop', .35, .92 + Math.random() * .2); } if (landed > 250) { soft.hit(S.on, skin(theme, S.on)[0], landed); thump = landed; if (landed > 700) crumbs.burst(5, rider.position, 120, pad(S.on).top); puff(9, 90 + landed * .12); snd.sfx('land', Math.min(.7, landed / 1200)); } if (S.ground && Math.abs(S.speed) > 500 && dt && Math.random() < dt * 14) puff(1, 35); kick = Math.max(kick, sat(Math.max(landed, bonk) / 1000)); return jumped;
}
function pose(dt) {
  const [x, y, z] = S.p, round = 1 - S.squash; rider.position.copy(at(x, y, z - R + (S.ground ? soft.at(S.on) : 0))); rider.rotation.y = -S.heading; lean.rotation.set(0, 0, -S.lean - tipLean(bal)); wheel.position.y = R * round; wheel.rotation.x = -S.roll; wheel.scale.set(1 + S.squash * .45, round, round); seat.position.y = 2 * R * round; seat.rotation.y = Math.PI - S.facing;
  if (mode === 'win' || mode === 'lose') { nico.play(mode === 'win' ? 'Cheer' : 'Sad', .15); nico.update(dt); } else { jiggle.before(); const w = waiting && !S.hug ? .75 : sat((bal.tip - .3) / .35) * (1 - S.hug); nico.pose(RIDE, [...S.w.map(v => v * (1 - w)), w], [...S.ph, clock * 1.5 % 1]); jiggle.after(dt); }
}
function blowDust(dt) {
  for (const d of dust) if (d.life > 0) { d.life -= dt * 2.1; d.position.addScaledVector(d.v, dt); d.v.multiplyScalar(1 - 2.5 * dt); d.scale.setScalar(d.size * (1.7 - d.life)); d.material.opacity = Math.max(0, d.life) * .55; }
}
function chase(dt) {
  const [x, y, z] = S.p, fast = sat(Math.abs(S.speed) / 900); kick *= Math.exp(-9 * dt); camYaw = snap ? S.heading : camYaw + (S.heading - camYaw) * ease(5, dt); camZ = snap ? pad(S.on).top + 55 : mix(camZ, pad(S.on).top + 55, ease(4, dt));
  const tall = sat((1.2 - camera.aspect) / .7), low = theme === 'subway' ? 1 : 0, back = (mix(430, 530, fast) - 60 * S.charge + 10 * tall) * opt.far, fx = Math.cos(camYaw), fy = Math.sin(camYaw), cz = mix(z, camZ, .55);
  eye.lerp(at(x - fx * back, y - fy * back, cz + (235 - 25 * S.charge + 45 * tall - 20 * low) * mix(1, opt.far, .8)), snap ? 1 : ease(9, dt)); look.lerp(at(x + fx * 300, y + fy * 300, cz + 20 - 25 * tall), snap ? 1 : ease(14, dt)); snap = false; camera.position.copy(eye); camera.position.y -= opt.shake === 'on' ? 14 * kick : 0; camera.lookAt(look); camera.fov = mix(54, 63, fast) + 8 * tall; camera.updateProjectionMatrix();
}
function draw(dt, input) {
  clock += dt; type(dt); if (quietSub > 0 && mode !== 'scene' && (quietSub -= dt) <= 0) subtitle(null); let spot; if (mode !== 'title' && camera.view?.enabled) camera.clearViewOffset();
  if (mode === 'swap' && (wait -= dt) <= 0) { const f = swap.f; f(); }
  if (mode === 'scene' || (mode === 'swap' && play.on)) { if (mode === 'scene') play.update(dt, camera, camera.aspect); if (play.on && mode === 'scene') { spot = at(...play.focus); build([play.origin[0], play.origin[1]], true); } }
  if (mode === 'title') { roll(dt, [0, 0, false]); pose(dt); const a = clock * .07 + 2.7, t = sat((1.2 - camera.aspect) / .7), h = at(S.p[0], S.p[1], 90); camera.position.set(h.x + Math.sin(a) * (300 + 265 * t), h.y + 50 + 15 * t, h.z + Math.cos(a) * (300 + 265 * t)); camera.fov = 48; const wide = innerWidth > innerHeight; camera.setViewOffset(innerWidth, innerHeight, wide ? -innerWidth * .17 : 0, 0, innerWidth, innerHeight); h.y += 8 - 16 * t; camera.lookAt(h); spot = rider.position; build(S.p, false); }
  if (mode === 'ride' || mode === 'win' || mode === 'lose') {
    if (tum) { drawTumble(dt, input[2]); if (!tum && mode === 'ride' && !endless) { const v = task.step(0, true, falls, hops); if (v && v !== 'win') lose(v); } } else if (mode === 'ride') { roll(dt, input); if (tum) drawTumble(0, input[2]); else if (mode === 'ride' && !endless) { const v = task.step(dt, calm, falls, hops); if (v === 'win') win(); else if (v) lose(v); } if (hops && hops % 5 === 3 && barked !== hops && !endless && theme !== 'roof') { barked = hops; bark('bark', Math.floor(hops / 5) + chapter * 2); } } else { roll(dt, [0, 0, false]); S.speed *= Math.exp(-5 * dt); if ((wait -= dt) <= 0) swap(mode === 'win' ? afterWin : retry); }
    if (!tum) { pose(dt); chase(dt); } spot = tum ? look : rider.position; props.update(dt, tum ? [tum.x, tum.y, tum.floor + height(tum)] : S.p, S.on, tum?.slam ? 800 : thump); thump = 0; if (theme === 'roof') { const q = endless ? S.on / 22 : mix(...(LIST[chapter].sky || [0, .85]), task.far()), L = ['night', 'dawn', 'day', 'dusk'], i = Math.floor(q); light(L[i % 4], L[(i + 1) % 4], q % 1); } build(S.p, false); crowd(dt); goal.children[0].rotation.y = clock * 1.6; goal.children[0].position.y = 130 + 14 * Math.sin(clock * 2.4); if (mode === 'win') goal.visible = false; task.draw(dt, tum);
    if (tum) tell(''); else if (quiet > 0 && (quiet -= dt) <= 0) tell(tip < 2 ? tips()[tip] : ''); else if (quiet <= 0 && mode === 'ride') { if (tip === 0 && hops >= 2) tell(tips()[tip = 1]); else if (tip === 1 && hops >= 6) { tip = 2; tell(''); } }
    jump.style.setProperty('--c', S.charge.toFixed(3));
  }
  blowDust(dt); soft.step(dt); crumbs.step(dt); for (const [k, e] of shown) if (k[0] === 'p' && e[0]) { const o = e[0]; o.home ??= o.position.y; o.position.y = o.home + soft.at(+k.slice(1)); }
  if (spot) { glowLamps(spot); sun.target.position.copy(spot); sun.position.copy(spot).addScaledVector(sun.dir, 1700); fill.position.copy(camera.position).lerp(spot, .35); fill.position.y += 120; sky.position.copy(camera.position); }
  if (paint) renderer.render(scene, camera);
}
document.body.classList.add('ready'); title(); let last = performance.now(), auto = true, slow = 0, frames = 0;
let resting = false;
export const rest = on => { resting = on; letGo(); snd.hold(on); }, mute = snd.mute;
renderer.setAnimationLoop(now => { if (!auto || resting) { last = now; return; } const real = now - last, dt = Math.max(0, Math.min(.05, real / 1000)); last = now; if (real < 200) { slow += real; if (++frames >= 90) { if (opt.quality === 'auto' && slow / frames > 25 && ratio > .9) { ratio = Math.max(.85, ratio * .8); resize(); } slow = frames = 0; } } draw(paused ? 0 : dt, controls(dt)); });
window.cheeseTest = { thumb(d, x, y, hop) { auto = false; touch.x = x; touch.y = y; touch.jump = hop; draw(d, controls(d)); }, S: () => S, tum: () => tum, bal: () => bal, opt, controls, settings, apply: applySettings, props: () => props, topple: s => { bal.side = s || 1; topple(); }, mode: () => mode, info: () => renderer.info.render, play, film: (id) => film(id, () => title()), ride: n => { chapter = n; ride(LIST[n] || story.endless, !LIST[n]); }, task, LIST, board, save, skill, stop: () => { auto = false; }, paint: v => { paint = v; }, tick(d, a = 0, b = 0, c = false) { auto = false; draw(d, [a, b, c]); }, step(seconds, pedal = 0, steer = 0, hop = 0) { auto = false; for (let t = 0; t < seconds - 1e-6; t += 1 / 30) draw(1 / 30, [pedal, steer, !!hop]); return S; } };
