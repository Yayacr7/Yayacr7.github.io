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
const $ = id => document.getElementById(id), R = 55, at = (x, y, z) => new T.Vector3(y, z, -x), rad = Math.PI / 180, ease = (r, d) => 1 - Math.exp(-r * d), say = $('say');
const touchy = !matchMedia('(hover:hover) and (pointer:fine)').matches;
const renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }), scene = new T.Scene(), camera = new T.PerspectiveCamera(60, 1, 8, 24000);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping; let ratio = Math.min(devicePixelRatio, touchy ? 1.75 : 2);
const resize = () => { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener('resize', resize); resize();

// ---- light and sky ----
const hemi = new T.HemisphereLight('#fff', '#888', 1), sun = new T.DirectionalLight('#fff', 1), fill = new T.PointLight('#ffd9a0', 1, 1100, 0); sun.castShadow = true; sun.shadow.mapSize.set(...(touchy ? [1024, 1024] : [2048, 2048])); sun.shadow.bias = -.0008; sun.shadow.normalBias = 3; Object.assign(sun.shadow.camera, { left: -750, right: 750, top: 750, bottom: -750, near: 100, far: 4200 }); scene.add(hemi, sun, sun.target, fill); scene.fog = new T.Fog('#000', 1000, 9000);
{ const p = new T.PMREMGenerator(renderer); scene.environment = p.fromScene(new RoomEnvironment(), .04).texture; p.dispose(); }
const skyU = { a: { value: new T.Color() }, b: { value: new T.Color() }, c: { value: new T.Color() }, s: { value: new T.Vector3(0, .2, -1) }, g: { value: new T.Color() }, stars: { value: 1 } };
const sky = new T.Mesh(new T.SphereGeometry(20000, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: skyU, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 a,b,c,s,g;uniform float stars;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
  void main(){vec3 n=normalize(d);float y=n.y;vec3 k=mix(c,b,smoothstep(-.06,.16,y));k=mix(k,a,smoothstep(.1,.62,y));float q=max(0.,dot(n,normalize(s)));k+=g*(pow(q,9.)*.35+pow(q,90.)*.5+smoothstep(.9975,.9984,q)*1.6);
  vec3 p=n*95.,f=floor(p);float r=h(f);float t=length(fract(p)-.5);k+=stars*step(.985,r)*smoothstep(.22,.0,t)*smoothstep(.05,.4,y)*(.4+.6*h(f+3.));gl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
const C = h => new T.Color(h), LOOK = { // sky top, middle, horizon; fog and its reach; sky light, ground light, strength; sun colour, strength, direction (forward, right, up); edge light; fill; glow; stars
  subway: ['#05070d', '#0a0e18', '#131a26', '#141d29', 1500, 6200, '#eaf4ff', '#5d5446', 1.15, '#fff3dc', 1.5, [-.15, .12, 1], '#8fb6ff', .5, '#000000', 0, .9],
  street: ['#0a1038', '#2a2b6e', '#7a4a86', '#3a3468', 1900, 9500, '#8f9dff', '#c98a5c', 1.05, '#b9c8ff', 1.5, [-.45, -.25, 1], '#9fb4ff', .85, '#5a4a80', 1, .85],
  night: ['#0b1140', '#2f2f7c', '#8a5590', '#4a3f7c', 3000, 15000, '#9dabff', '#8f6a86', 1.15, '#c3d0ff', 1.7, [-.4, -.35, 1], '#a9bcff', .8, '#5a4a80', 1, .85],
  dawn: ['#3b4f9c', '#c77f9d', '#ffb877', '#d99a96', 3400, 17000, '#ffd9cf', '#a87a78', 1.35, '#ffc48a', 2.5, [.8, .45, .42], '#ffd3a8', .35, '#ff9a4a', .12, .95],
  day: ['#2f7fd0', '#86c4ee', '#d8eef6', '#b8dcec', 4200, 19000, '#e8f4ff', '#c9a98a', 1.6, '#fff1d6', 2.7, [-.35, -.3, 1], '#ffffff', .1, '#fff2cc', 0, .95],
  dusk: ['#2a2f78', '#b0588e', '#ff8f5e', '#b56f86', 3300, 16500, '#e6c2ff', '#9b6a70', 1.25, '#ff9d6b', 2.1, [.7, -.6, .4], '#ffc0b0', .5, '#ff6a3a', .35, .95] };
let glowing = 1;
function light(A, B = A, k = 0) {
  const L = LOOK[A], M = LOOK[B], c = i => C(L[i]).lerp(C(M[i]), k), n = i => mix(L[i], M[i], k); skyU.a.value.copy(c(0)); skyU.b.value.copy(c(1)); skyU.c.value.copy(c(2)); scene.fog.color.copy(c(3)); scene.fog.near = n(4); scene.fog.far = n(5); hemi.color.copy(c(6)); hemi.groundColor.copy(c(7)); hemi.intensity = n(8); sun.color.copy(c(9)); sun.intensity = n(10);
  const d = L[11].map((v, i) => mix(v, M[11][i], k)); sun.dir = at(...d).normalize(); skyU.s.value.copy(at(d[0], d[1], Math.max(.05, d[2] * .55))); rim.value.copy(c(12)); fill.intensity = n(13); skyU.g.value.copy(c(14)); skyU.stars.value = n(15); glowing = mix(1.25, .35, 1 - Math.min(1, n(15) + (A === 'subway' ? 1 : 0))); renderer.toneMappingExposure = 1.12; scene.environmentIntensity = A === 'day' || B === 'day' ? .4 : .28; if (cityMat) cityMat.emissiveIntensity = 1.5 * glowing;
}

// ---- load everything ----
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), tex = new T.TextureLoader(), kit = {}, geo = {}; let cityMat, story, voices, loaded = 0, total = 21; const tick = p => p.then(v => { $('bar').style.width = Math.round(++loaded / total * 100) + '%'; return v; });
const image = (n, colour = true) => tick(tex.loadAsync(`assets/${n}.webp`)).then(t => { t.flipY = false; if (colour) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }), model = n => tick(loader.loadAsync(`assets/${n}.glb`)), json = n => tick(fetch(`${n}.json`).then(r => r.json()));
const names = ['nico', 'nonna', 'pip', 'sal', 'duchess'], got = await Promise.all([json('story'), json('voices'), model('city'), image('city'), image('glow'), image('bump', false), model('cheese'), image('cheese'), ...names.map(model), ...names.map(n => image(n))]).catch(e => { say.textContent = 'The game could not load. Check your connection and try again.'; say.style.opacity = 1; throw e; });
[story, voices] = got; got[2].scene.traverse(o => { if (o.isMesh) geo[o.name] = o.geometry; });
cityMat = new T.MeshStandardMaterial({ map: got[3], emissiveMap: got[4], emissive: '#ffffff', emissiveIntensity: 1.5, normalMap: got[5], normalScale: new T.Vector2(.8, .8), vertexColors: true, roughness: .8, metalness: .05 });
names.forEach((n, i) => { kit[n] = { scene: got[8 + i].scene, clips: got[8 + i].animations, map: got[13 + i] }; }); kit.nonna.clips = kit.pip.clips = kit.nico.clips;
let wheelGeo; got[6].scene.traverse(o => { if (o.isMesh) wheelGeo = o.geometry; }); const cheese = new T.Mesh(wheelGeo, glowEdge(new T.MeshStandardMaterial({ map: got[7], roughness: .5 }), .25)); cheese.castShadow = cheese.receiveShadow = true;

// ---- New York: pieces are reused as he moves along ----
const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, '#ffffff88'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
const GLOW = { Lamp: [[0, -140, 515, 330, '#ffb45a']], PadTaxi: [[405, -140, -205, 150, '#ffe9b0'], [405, 140, -205, 150, '#ffe9b0']], PadBus: [[335, -140, -205, 150, '#ffe9b0'], [335, 140, -205, 150, '#ffe9b0']], PadTruck: [[410, -120, -205, 140, '#ffe9b0'], [410, 120, -205, 140, '#ffe9b0']], TrafficLight: [[-34, 0, 446, 150, '#ff5040']], Station: [[-300, 560, 585, 520, '#dfeeff'], [300, 560, 585, 520, '#dfeeff'], [-300, -560, 585, 520, '#dfeeff'], [300, -560, 585, 520, '#dfeeff']], SubwaySign: [[0, 0, 240, 240, '#4dff9a']], Billboard: [[0, -60, 300, 700, '#ffd08a']] }, flares = {};
const flare = c => flares[c] ||= new T.SpriteMaterial({ map: dot, color: c, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false, fog: true });
const spare = {}, shown = new Map(), city = new T.Group(); scene.add(city);
function take(n) { const o = spare[n]?.pop(); if (o) { o.visible = true; return o; } const m = new T.Mesh(geo[n], cityMat); m.name = n; m.receiveShadow = true; m.castShadow = !/Station|Street|Tower|Bridge/.test(n); for (const [x, y, z, s, c] of GLOW[n] || []) { const f = new T.Sprite(flare(c)); f.position.set(x, z, -y); f.scale.setScalar(s); m.add(f); } city.add(m); return m; }
function put(o, [, x, y, z, yaw, sx, sy, sz]) { o.position.copy(at(x, y, z)); o.rotation.y = Math.PI / 2 - yaw * rad; o.scale.set(sx, sz, sy); return o; }
const keep = (key, make) => { let e = shown.get(key); if (!e) { e = make().map(p => put(take(p[0]), p)); shown.set(key, e); } e.fresh = true; };
const horizon = new T.Group(); scene.add(horizon); let theme = '', fans = [];
function wipe() { for (const [k, e] of shown) { for (const o of e) { o.visible = false; (spare[o.name] ||= []).push(o); } shown.delete(k); } }
function enter(t) { // move to another part of the city
  wipe(); if (t !== theme) { horizon.clear(); if (t !== 'subway') { const m = new T.MeshStandardMaterial({ map: got[3], emissiveMap: got[4], emissive: '#fff', emissiveIntensity: 1.1, roughness: 1, vertexColors: true }); horizon.mat = m; for (const p of skyline(t === 'street' ? 'street' : 'roof')) horizon.add(put(new T.Mesh(geo[p[0]], m), p)); } }
  theme = t; for (const f of fans) { f.i = -1; f.a.group.visible = false; } snd.song(t === 'home' ? 'dawn' : 'night');
}
function build(focus, staged) {
  const roof = theme === 'roof' || theme === 'home', [x, y] = focus; for (const e of shown.values()) e.fresh = false;
  if (roof) { if (staged) keep('c-1', () => cell('roof', -1)); else for (let i = Math.max(0, S.on - 5); i < S.on + 15; i++) keep('c' + i, () => cell('roof', i)); }
  else { const w = STEP[theme], m = Math.floor(x / w); for (let i = m - (theme === 'subway' ? 2 : 3); i < m + (theme === 'subway' ? 6 : 10); i++) keep('c' + i, () => cell(theme, i, i * w < -1500 && i * w > -5200)); }
  if (!staged) for (let i = Math.max(0, S.on - 3); i <= Math.min(END, Math.max(0, S.on - 3) + 14); i++) keep('p' + i, () => [skin(theme, i)]);
  if (staged) keep('s' + play.id, () => play.s.props.map(([n, a, b, c, w, sx, sy = sx, sz = sx]) => [n, a + play.origin[0], b + play.origin[1], c + play.origin[2], w, sx, sy, sz]));
  for (const [k, e] of shown) if (!e.fresh) { for (const o of e) { o.visible = false; (spare[o.name] ||= []).push(o); } shown.delete(k); }
  horizon.position.copy(at(x, y, 0)); sky.position.copy(camera.position); if (horizon.mat) horizon.mat.emissiveIntensity = 1.2 * glowing;
}
// ---- the crowd along the way ----
for (const w of ['nonna', 'sal', 'pip', 'nonna', 'sal', 'pip']) { const a = new Actor(kit, w, { scale: { nonna: 1.25, sal: 1.35, pip: .95 }[w], tint: fans.length > 2 ? ['c9d6e6', 'e6dcff', 'ffd9b8'][fans.length - 3] : null, shadow: false }); a.group.visible = false; scene.add(a.group); fans.push({ a, w, i: -1 }); }
let barked = 0, barkT = 0, barkE = '';
function crowd(dt) {
  const want = []; for (let i = Math.max(1, S.on - 1); i < S.on + (touchy ? 6 : 9); i++) { const f = fan(theme, i); if (f) want.push([i, f]); } for (const f of fans) if (f.i >= 0 && !want.some(w => w[0] === f.i)) { f.i = -1; f.a.group.visible = false; }
  for (const [i, p] of want) { if (fans.some(f => f.i === i)) continue; const f = fans.find(f => f.i < 0 && f.w === p[0]); if (!f) continue; f.i = i; f.a.group.visible = true; f.a.group.position.copy(at(p[1], p[2], p[3])); f.a.group.rotation.y = Math.PI - p[4] * rad; f.a.play('Cheer', 0); }
  barkT += dt; const q = Math.floor(barkT * 25); for (const f of fans) if (f.i >= 0) f.a.update(dt, f.talk && q < barkE.length ? +barkE[q] / 9 : 0);
}
function bark(kind, k) { const list = story[kind + 's'], n = k % list.length, key = `${kind}_${String(n).padStart(2, '0')}`; snd.speak(key); subtitle(story.cast[list[n][0]], list[n][1], voices[key][0]); quietSub = voices[key][0] + .8; tell(''); quiet = quietSub; barkT = 0; barkE = voices[key][1]; for (const f of fans) f.talk = kind === 'bark' && f.w === list[n][0] && f.i >= S.on - 1 && f.i <= S.on + 3; }

// ---- rider ----
const RIDE = ['Idle', 'Walk', 'Run', 'Hug', 'Charge', 'Air'], nico = new Actor(kit, 'nico'), rider = new T.Group(), lean = new T.Group(), wheel = new T.Group(), seat = new T.Group(), ball = cheese.clone(); scene.add(rider); rider.add(lean); lean.add(wheel, seat); wheel.add(ball); seat.add(nico.group);
const orb = new T.IcosahedronGeometry(1, 2), dust = Array.from({ length: 30 }, () => { const m = new T.Mesh(orb, new T.MeshBasicMaterial({ color: '#fff3dc', transparent: true, opacity: 0, depthWrite: false })); m.life = 0; m.v = new T.Vector3(); scene.add(m); return m; }); let next = 0;
const puff = (n, power) => { for (let i = 0; i < n; i++) { const d = dust[next++ % 30], a = Math.random() * 6.3; d.position.copy(rider.position); d.v.set(Math.cos(a) * power, 40 + Math.random() * 50, Math.sin(a) * power); d.life = 1; d.size = 7 + Math.random() * 9; } };
const goal = new T.Group(), slice = new T.Mesh(geo.CheeseSlice, new T.MeshStandardMaterial({ map: got[3], vertexColors: true, emissive: '#7a4a00', roughness: .5 })), beam = new T.Mesh(new T.CylinderGeometry(90, 90, 900, 24, 1, true), new T.MeshBasicMaterial({ color: '#ffc648', transparent: true, opacity: .2, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false, alphaMap: (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, '#000'); r.addColorStop(1, '#fff'); g.fillStyle = r; g.fillRect(0, 0, 4, 64); return new T.CanvasTexture(c); })() })), halo = new T.Sprite(flare('#ffc648')); halo.scale.setScalar(420); halo.position.y = 170; slice.scale.setScalar(1.7); beam.position.y = 450; goal.add(slice, beam, halo); scene.add(goal);

// ---- controls ----
const keys = {}, touch = { x: 0, y: 0, jump: false }, stick = $('stick'), knob = stick.querySelector('i'), jump = $('jump'); let finger = null;
addEventListener('keydown', e => { if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (mode === 'scene' && /^(Space|Enter)$/.test(e.code)) play.next(); else if (mode === 'scene' && e.code === 'Escape') skip(); else if (e.code === 'KeyR' && mode === 'ride') again(); keys[e.code] = true; });
addEventListener('keyup', e => { keys[e.code] = false; }); const letGo = () => { for (const k in keys) keys[k] = false; touch.x = touch.y = 0; touch.jump = false; knob.style.transform = ''; }; addEventListener('blur', letGo); document.addEventListener('visibilitychange', letGo);
const drag = e => { if (e.pointerId !== finger) return; const b = stick.getBoundingClientRect(), m = b.width / 2; let x = (e.clientX - b.left - m) / (m * .75), y = (e.clientY - b.top - m) / (m * .75); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; knob.style.transform = `translate(${x * m * .6}px,${y * m * .6}px)`; const dead = v => Math.abs(v) < .22 ? 0 : Math.sign(v) * (Math.abs(v) - .22) / .78; touch.x = dead(x); touch.y = Math.max(-1, Math.min(1, dead(-y) * 1.35)); };
stick.addEventListener('pointerdown', e => { finger = e.pointerId; stick.setPointerCapture(finger); drag(e); }); stick.addEventListener('pointermove', drag); jump.addEventListener('pointerdown', e => { e.preventDefault(); jump.setPointerCapture(e.pointerId); touch.jump = true; });
for (const t of ['pointerup', 'pointercancel']) { stick.addEventListener(t, () => { finger = null; touch.x = touch.y = 0; knob.style.transform = ''; }); jump.addEventListener(t, () => { touch.jump = false; }); }
addEventListener('contextmenu', e => e.preventDefault()); addEventListener('pointerdown', () => snd.wake(), true); addEventListener('keydown', () => snd.wake(), true); $('view').addEventListener('pointerdown', () => { if (mode === 'scene' && play.t > .25) play.next(); }); $('sub').addEventListener('pointerdown', () => { if (mode === 'scene' && play.t > .25) play.next(); });
const down = (...k) => k.some(c => keys[c]) ? 1 : 0, unit = v => Math.max(-1, Math.min(1, v)), controls = () => [unit(down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') + touch.y), unit(down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + touch.x), !!down('Space') || touch.jump];

// ---- words on screen ----
let quietSub = 0, typed = null; const sub = $('sub'); 
function subtitle(who, text, sec) { if (!who) { sub.classList.remove('on'); typed = null; return; } sub.querySelector('b').textContent = who.name; sub.style.setProperty('--who', '#' + who.color); const p = sub.querySelector('p'); p.replaceChildren(...text.split(' ').map(w => { const s = document.createElement('span'); s.textContent = w + ' '; return s; })); typed = { p, n: text.length, sec, t: 0 }; sub.classList.add('on'); }
function type(dt) { if (!typed) return; typed.t += dt; let c = 0; for (const s of typed.p.children) { s.style.opacity = c <= typed.n * typed.t / (typed.sec * .92) ? 1 : 0; c += s.textContent.length; } }
const tell = t => { if (t) say.textContent = t; say.style.opacity = t ? 1 : 0; }, fade = (on, fast) => { $('fade').style.transition = fast ? 'none' : ''; $('fade').style.opacity = on ? 1 : 0; }, ui = m => { document.body.dataset.mode = m; };

// ---- the story ----
const save = (() => { try { return JSON.parse(localStorage.getItem('cheese-story')) || {}; } catch { return {}; } })(), keepSave = () => { try { localStorage.setItem('cheese-story', JSON.stringify(save)); } catch {} };
let mode = 'title', chapter = 0, endless = false, hops = 0, falls = 0, best = 0, clock = 0, snap = true, camYaw = 0, kick = 0, camZ = 55, wait = 0, quiet = 0, tip = 0, spareT = 0, then = null; try { best = +localStorage.getItem('cheese-best') || 0; } catch {}
const play = new Scenes({ scene, kit, cheese, show: subtitle, caption: t => { $('cap').textContent = t || ''; $('cap').style.opacity = t ? 1 : 0; }, done: () => { if (!then) return; const f = then; then = null; swap(f); } }); 
function swap(f) { fade(true); wait = .55; mode = 'swap'; swap.f = f; }
function film(id, after) { $('card').classList.remove('go'); const s = story.scenes[id]; begin('roof'); enter(s.theme); s.theme === 'home' ? light('dawn') : light(s.theme === 'roof' ? 'night' : s.theme); mode = 'scene'; ui('scene'); rider.visible = goal.visible = false; then = after; play.open(id, story, voices); fade(false); }
const skip = () => { if (mode === 'scene' && then) { const f = then; then = null; swap(f); } };
function ride(c, isEndless) { play.close(); $('cap').style.opacity = 0; endless = isEndless; begin(c.theme, c.seed, c.pads); enter(c.theme); light(c.theme === 'roof' ? 'night' : c.theme); mode = 'ride'; ui('ride'); rider.visible = true; goal.visible = !isEndless; if (!isEndless) { const p = pad(END); goal.position.copy(at(p.x, p.y, p.top)); } nico.free(); snap = true; falls = 0; barked = 0; score(0); $('card').querySelector('small').textContent = isEndless ? '' : `Chapter ${chapter + 1}`; $('card').querySelector('strong').textContent = c.name; $('card').querySelector('p').textContent = c.goal; $('card').classList.remove('go'); void $('card').offsetWidth; $('card').classList.add('go'); tip = isEndless || chapter ? 9 : 0; quiet = 2.6; tell(''); fade(false); letGo(); }
function startChapter(n) { chapter = n; const c = story.chapters[n]; swap(() => { film(c.before, () => ride(c, false)); }); }
function startEndless() { swap(() => ride(story.endless, true)); }
function again() { if (mode !== 'ride') return; respawn(0); snap = true; score(0); }
function win() { mode = 'win'; wait = 2.1; snd.sfx('goal', .6); snd.sfx('cheer', .35); tell('Made it!'); save.at = Math.max(save.at || 0, chapter + 1); keepSave(); }
function afterWin() { tell(''); if (chapter + 1 < story.chapters.length) { chapter++; const c = story.chapters[chapter]; film(c.before, () => ride(c, false)); } else film(story.ending, () => { save.done = true; keepSave(); title(true); }); }
function title(end) { play.close(); begin('roof', 7, 0); enter(end ? 'home' : 'roof'); end ? light('dawn') : light('night'); mode = 'title'; ui('title'); rider.visible = true; goal.visible = false; nico.free(); snap = true; $('the').textContent = end ? 'The End. Endless mode is all yours.' : 'A rat, a wheel of cheese, and eight million people'; const n = Math.min(save.at || 0, 2); $('story').textContent = save.done ? 'Play the story again' : n ? `Continue: ${story.chapters[n].name}` : 'Play the story'; $('best2').textContent = best ? `Best ${best}` : ''; $('picks').replaceChildren(...story.chapters.map((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = i + 1; b.title = c.name; b.setAttribute('aria-label', `Chapter ${i + 1}: ${c.name}`); b.disabled = !save.done && i > (save.at || 0); b.onclick = () => startChapter(i); return b; })); fade(false); }
$('story').onclick = () => startChapter(save.done ? 0 : Math.min(save.at || 0, 2)); $('endless').onclick = startEndless; $('skip').onclick = skip; $('again').onclick = e => { again(); e.currentTarget.blur(); }; $('home').onclick = () => { if (mode === 'ride') swap(() => title()); }; $('mute').onclick = e => { save.mute = !save.mute; keepSave(); snd.mute(save.mute); e.currentTarget.textContent = save.mute ? 'Sound off' : 'Sound on'; e.currentTarget.blur(); }; if (save.mute) { snd.mute(true); $('mute').textContent = 'Sound off'; }
function score(n) { hops = n; if (endless && n > best) { best = n; try { localStorage.setItem('cheese-best', best); } catch {} } $('num').textContent = n; $('best').textContent = endless ? 'Best ' + best : ''; $('road').style.setProperty('--p', endless ? 0 : S.on / END); if (n) { $('hops').classList.remove('pop'); void $('hops').offsetWidth; $('hops').classList.add('pop'); } }

// ---- every frame ----
let paint = true; const eye = new T.Vector3(), look = new T.Vector3(), tips = touchy ? ['Tap Hop to hop. Hold it longer to jump further', 'Keep hopping! Use the stick to steer'] : ['Tap Space to hop. Hold it longer to jump further', 'Keep hopping! A and D steer, W walks'];
function roll(dt, input) { // the ride itself
  let jumped = false, landed = 0, bonk = 0;
  for (spareT += dt; spareT >= 1 / 120; spareT -= 1 / 120) { if (step(...input, 1 / 120)) { snap = true; snd.sfx('fall', .4); falls++; if (falls % 3 === 1) bark('taunt', (falls - 1) / 3); else { tell(hops > 1 ? 'Splat! ' + hops + ' hops in a row' : 'Whoops! Try again'); quiet = 1.8; } score(0); } if (S.fresh) score(hops + S.fresh); jumped ||= S.jumped; landed = Math.max(landed, S.landed); bonk = Math.max(bonk, S.bonk); }
  if (jumped) { puff(7, 130); snd.sfx('hop', .35, .92 + Math.random() * .2); } if (landed > 250) { puff(9, 90 + landed * .12); snd.sfx('land', Math.min(.7, landed / 1200)); } if (S.ground && Math.abs(S.speed) > 500 && Math.random() < dt * 14) puff(1, 35); kick = Math.max(kick, sat(Math.max(landed, bonk) / 1000)); return jumped;
}
function pose(dt) {
  const [x, y, z] = S.p, round = 1 - S.squash; rider.position.copy(at(x, y, z - R)); rider.rotation.y = -S.heading; lean.rotation.z = -S.lean; wheel.position.y = R * round; wheel.rotation.x = -S.roll; wheel.scale.set(1 + S.squash * .45, round, round); seat.position.y = 2 * R * round; seat.rotation.y = Math.PI - S.facing;
  if (mode === 'win') { nico.play('Cheer', .15); nico.update(dt); } else nico.pose(RIDE, S.w, S.ph);
  for (const d of dust) if (d.life > 0) { d.life -= dt * 2.1; d.position.addScaledVector(d.v, dt); d.v.multiplyScalar(1 - 2.5 * dt); d.scale.setScalar(d.size * (1.7 - d.life)); d.material.opacity = Math.max(0, d.life) * .55; }
}
function chase(dt) {
  const [x, y, z] = S.p, fast = sat(Math.abs(S.speed) / 900); kick *= Math.exp(-9 * dt); camYaw = snap ? S.heading : camYaw + (S.heading - camYaw) * ease(5, dt); camZ = snap ? pad(S.on).top + 55 : mix(camZ, pad(S.on).top + 55, ease(4, dt));
  const tall = sat((1.2 - camera.aspect) / .7), low = theme === 'subway' ? 1 : 0, back = mix(430, 530, fast) - 60 * S.charge + 10 * tall, fx = Math.cos(camYaw), fy = Math.sin(camYaw), cz = mix(z, camZ, .55);
  eye.lerp(at(x - fx * back, y - fy * back, cz + 235 - 25 * S.charge + 45 * tall - 20 * low), snap ? 1 : ease(9, dt)); look.lerp(at(x + fx * 300, y + fy * 300, cz + 20 - 25 * tall), snap ? 1 : ease(14, dt)); snap = false; camera.position.copy(eye); camera.position.y -= 14 * kick; camera.lookAt(look); camera.fov = mix(54, 63, fast) + 8 * tall; camera.updateProjectionMatrix();
}
function draw(dt, input) {
  clock += dt; type(dt); if (quietSub > 0 && mode !== 'scene' && (quietSub -= dt) <= 0) subtitle(null); let spot; if (mode !== 'title' && camera.view?.enabled) camera.clearViewOffset();
  if (mode === 'swap' && (wait -= dt) <= 0) { const f = swap.f; f(); }
  if (mode === 'scene' || (mode === 'swap' && play.on)) { if (mode === 'scene') play.update(dt, camera, camera.aspect); if (play.on && mode === 'scene') { spot = at(...play.focus); build([play.origin[0], play.origin[1]], true); } }
  if (mode === 'title') { roll(dt, [0, 0, false]); pose(dt); const a = clock * .07 + 2.7, t = sat((1.2 - camera.aspect) / .7), h = at(S.p[0], S.p[1], 90); camera.position.set(h.x + Math.sin(a) * (300 + 190 * t), h.y + 50 + 15 * t, h.z + Math.cos(a) * (300 + 190 * t)); camera.fov = 48; const wide = innerWidth > innerHeight; camera.setViewOffset(innerWidth, innerHeight, wide ? -innerWidth * .17 : 0, 0, innerWidth, innerHeight); h.y += 8; camera.lookAt(h); spot = rider.position; build(S.p, false); }
  if (mode === 'ride' || mode === 'win') {
    if (mode === 'ride') { roll(dt, input); if (!endless && S.on >= END && S.ground) win(); if (hops && hops % 5 === 3 && barked !== hops && !endless && theme !== 'roof') { barked = hops; bark('bark', Math.floor(hops / 5) + chapter * 2); } } else { roll(dt, [0, 0, false]); S.speed *= Math.exp(-5 * dt); if ((wait -= dt) <= 0) swap(afterWin); }
    pose(dt); chase(dt); spot = rider.position; if (theme === 'roof') { const q = endless ? S.on / 22 : S.on / END * .85, L = ['night', 'dawn', 'day', 'dusk'], i = Math.floor(q); light(L[i % 4], L[(i + 1) % 4], q % 1); } build(S.p, false); crowd(dt); goal.children[0].rotation.y = clock * 1.6; goal.children[0].position.y = 130 + 14 * Math.sin(clock * 2.4); if (mode === 'win') goal.visible = false;
    if (quiet > 0 && (quiet -= dt) <= 0) tell(tip < 2 ? tips[tip] : ''); else if (quiet <= 0 && mode === 'ride') { if (tip === 0 && hops >= 2) tell(tips[tip = 1]); else if (tip === 1 && hops >= 6) { tip = 2; tell(''); } }
    jump.style.setProperty('--c', S.charge.toFixed(3));
  }
  if (spot) { sun.target.position.copy(spot); sun.position.copy(spot).addScaledVector(sun.dir, 1700); fill.position.copy(camera.position).lerp(spot, .35); fill.position.y += 120; sky.position.copy(camera.position); }
  if (paint) renderer.render(scene, camera);
}
document.body.classList.add('ready'); title(); let last = performance.now(), auto = true, slow = 0, frames = 0;
renderer.setAnimationLoop(now => { if (!auto) return; const real = now - last, dt = Math.max(0, Math.min(.05, real / 1000)); last = now; if (real < 200) { slow += real; if (++frames >= 90) { if (slow / frames > 25 && ratio > .9) { ratio = Math.max(.85, ratio * .8); resize(); } slow = frames = 0; } } draw(dt, controls()); });
window.cheeseTest = { S: () => S, mode: () => mode, info: () => renderer.info.render, play, film: (id) => film(id, () => title()), ride: n => { chapter = n; ride(n < 3 ? story.chapters[n] : story.endless, n > 2); }, stop: () => { auto = false; }, paint: v => { paint = v; }, tick(d, a = 0, b = 0, c = false) { auto = false; draw(d, [a, b, c]); }, step(seconds, pedal = 0, steer = 0, hop = 0) { auto = false; for (let t = 0; t < seconds - 1e-6; t += 1 / 30) draw(1 / 30, [pedal, steer, !!hop]); return S; } };
