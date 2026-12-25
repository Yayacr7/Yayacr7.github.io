// Cheese Rider: draws the ride and reads the controls. Game space (X forward, Y right, Z up) becomes three.js (y, z, -x).
import * as T from 'three';
import { S, pad, respawn, step, sat, mix } from './ride.js';
import { makeMouse, makeCheese } from './mouse.js';
const $ = id => document.getElementById(id), say = $('say'), R = 55, at = (x, y, z) => new T.Vector3(y, z, -x), ease = (r, d) => 1 - Math.exp(-r * d);
const renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: true }), scene = new T.Scene(), camera = new T.PerspectiveCamera(60, 1, 10, 9000);
renderer.shadowMap.enabled = true; scene.background = new T.Color('#8fd3ee'); scene.fog = new T.Fog('#8fd3ee', 2600, 6500); scene.add(new T.HemisphereLight('#fff6e6', '#e0b890', 2.1));
const sun = new T.DirectionalLight('#fff0d2', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = 2;
Object.assign(sun.shadow.camera, { left: -700, right: 700, top: 700, bottom: -700, near: 100, far: 3200 }); scene.add(sun, sun.target);
const resize = () => { renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
addEventListener('resize', resize); resize();

// ---- controls ----
const keys = {}, touch = { x: 0, y: 0, jump: false }, stick = $('stick'), knob = stick.querySelector('i'), jump = $('jump'); let finger = null;
addEventListener('keydown', e => { if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.code === 'KeyR' && !e.repeat) restart(); keys[e.code] = true; });
addEventListener('keyup', e => { keys[e.code] = false; });
const letGo = () => { for (const k in keys) keys[k] = false; touch.x = touch.y = 0; touch.jump = false; knob.style.transform = ''; }; addEventListener('blur', letGo); document.addEventListener('visibilitychange', letGo);
const drag = e => {
  if (e.pointerId !== finger) return; const b = stick.getBoundingClientRect(), m = b.width / 2; let x = (e.clientX - b.left - m) / (m * .75), y = (e.clientY - b.top - m) / (m * .75); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l;
  knob.style.transform = `translate(${x * m * .6}px,${y * m * .6}px)`; const dead = v => Math.abs(v) < .22 ? 0 : Math.sign(v) * (Math.abs(v) - .22) / .78; touch.x = dead(x); touch.y = Math.max(-1, Math.min(1, dead(-y) * 1.35));
};
stick.addEventListener('pointerdown', e => { finger = e.pointerId; stick.setPointerCapture(finger); drag(e); }); stick.addEventListener('pointermove', drag);
jump.addEventListener('pointerdown', e => { e.preventDefault(); jump.setPointerCapture(e.pointerId); touch.jump = true; });
for (const t of ['pointerup', 'pointercancel']) { stick.addEventListener(t, () => { finger = null; touch.x = touch.y = 0; knob.style.transform = ''; }); jump.addEventListener(t, () => { touch.jump = false; }); }
addEventListener('contextmenu', e => e.preventDefault());
const down = (...k) => k.some(c => keys[c]) ? 1 : 0, unit = v => Math.max(-1, Math.min(1, v));
const controls = () => [unit(down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') + touch.y), unit(down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + touch.x), !!down('Space') || touch.jump];

// ---- pads: 16 blocks that keep moving to the front of the line ----
const looks = [['#ff8d7d', '#f26b5b'], ['#ffd35c', '#f7b733'], ['#5cc9c0', '#2fa7a0'], ['#a58be0', '#7a5bc4']].map(([a, b]) => {
  const c = document.createElement('canvas'); c.width = c.height = 2; const g = c.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 2, 2); g.fillStyle = b; g.fillRect(0, 0, 1, 1); g.fillRect(1, 1, 1, 1);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return { t, side: new T.MeshStandardMaterial({ color: b, roughness: .75 }) };
});
const POOL = 16, blocks = Array.from({ length: POOL }, () => { const o = new T.Mesh(new T.BoxGeometry(1, 1, 1), []); o.castShadow = o.receiveShadow = true; o.pad = -1; scene.add(o); return o; });
function layPads() {
  for (let i = Math.max(0, S.on - 3); i < Math.max(0, S.on - 3) + POOL; i++) {
    const o = blocks[i % POOL]; if (o.pad === i) continue; const p = pad(i), l = looks[i % 4], top = new T.MeshStandardMaterial({ map: l.t.clone(), roughness: .75 });
    if (o.top) { o.top.map.dispose(); o.top.dispose(); } o.top = top; top.map.repeat.set(p.wide / 220, p.len / 220); o.material = [l.side, l.side, top, l.side, l.side, l.side];
    o.pad = i; o.position.copy(at(p.x, p.y, p.top - 30)); o.scale.set(p.wide, 60, p.len); o.rotation.y = -p.yaw;
  }
}
const orb = new T.IcosahedronGeometry(1, 3), cloud = new T.MeshStandardMaterial({ color: '#fff', roughness: 1, emissive: '#dfeaf2', emissiveIntensity: .35 });
const sky = new T.Group(); scene.add(sky); // the clouds travel along with him
for (const [x, y, z, s] of [[2600, -2600, -500, 260], [4600, 1900, -300, 320], [900, 2500, -700, 240], [-500, -2300, -800, 300], [5200, -1100, 500, 250]])
  for (const [a, b, k] of [[0, 0, 1], [1.05, .1, .7], [-1, .05, .75], [.4, .35, .8]]) { const c = new T.Mesh(orb, cloud); c.position.copy(at(x, y + a * s, z + b * s)); c.scale.set(s * k, s * k * .72, s * k * .8); sky.add(c); }

// ---- rider ----
const mouse = makeMouse(), cheese = makeCheese(), rider = new T.Group(), lean = new T.Group(), wheel = new T.Group(), seat = new T.Group();
mouse.group.traverse(o => { o.castShadow = true; }); cheese.castShadow = cheese.receiveShadow = true; scene.add(rider); rider.add(lean); lean.add(wheel, seat); wheel.add(cheese); seat.add(mouse.group);
const dust = Array.from({ length: 26 }, () => { const m = new T.Mesh(orb, new T.MeshBasicMaterial({ color: '#fffaf0', transparent: true, opacity: 0, depthWrite: false })); m.life = 0; m.v = new T.Vector3(); scene.add(m); return m; }); let next = 0;
const puff = (n, power) => { for (let i = 0; i < n; i++) { const d = dust[next++ % 26], a = Math.random() * 6.3; d.position.copy(rider.position); d.v.set(Math.cos(a) * power, 40 + Math.random() * 50, Math.sin(a) * power); d.life = 1; d.size = 7 + Math.random() * 9; } };

// ---- play ----
const eye = new T.Vector3(), look = new T.Vector3(), tell = t => { if (t) say.textContent = t; say.style.opacity = t ? 1 : 0; }, touchy = !matchMedia('(hover:hover) and (pointer:fine)').matches; let quiet = 0, camYaw = 0, kick = 0, snap = true, tip = 0, spare = 0, camZ = 55;
const tips = touchy ? ['Tap Hop to hop. Hold it longer to jump further', 'Keep hopping! Use the stick to steer'] : ['Tap Space to hop. Hold it longer to jump further', 'Keep hopping! A and D steer, W walks'];
let hops = 0, best = 0; try { best = +localStorage.getItem('cheese-best') || 0; } catch {}
function score(n) { hops = n; if (n > best) { best = n; try { localStorage.setItem('cheese-best', best); } catch {} } $('hops').firstChild.data = n; $('best').textContent = 'Best ' + best; if (n) { $('hops').classList.remove('pop'); void $('hops').offsetWidth; $('hops').classList.add('pop'); } }
function restart() { respawn(); snap = true; score(0); }
function draw(dt, input) {
  let jumped = false, landed = 0, bonk = 0; for (spare += dt; spare >= 1 / 120; spare -= 1 / 120) { if (step(...input, 1 / 120)) { snap = true; tell(hops > 1 ? 'Splat! ' + hops + ' hops in a row' : 'Whoops! Try again'); quiet = 1.8; score(0); } if (S.fresh) score(hops + S.fresh); jumped ||= S.jumped; landed = Math.max(landed, S.landed); bonk = Math.max(bonk, S.bonk); }
  const [x, y, z] = S.p, round = 1 - S.squash, fast = sat(Math.abs(S.speed) / 900); layPads(); sky.position.copy(at(x, y * .6, 0));
  rider.position.copy(at(x, y, z - R)); rider.rotation.y = -S.heading; lean.rotation.z = -S.lean; wheel.position.y = R * round; wheel.rotation.x = -S.roll; wheel.scale.set(1 + S.squash * .45, round, round);
  seat.position.y = 2 * R * round; seat.rotation.y = Math.PI - S.facing; mouse.pose(S.w, S.ph);
  if (jumped) puff(7, 130); if (landed > 250) puff(9, 90 + landed * .12); if (S.ground && fast > .55 && Math.random() < dt * 14) puff(1, 35);
  for (const d of dust) if (d.life > 0) { d.life -= dt * 2.1; d.position.addScaledVector(d.v, dt); d.v.multiplyScalar(1 - 2.5 * dt); d.scale.setScalar(d.size * (1.7 - d.life)); d.material.opacity = Math.max(0, d.life) * .6; }
  kick = Math.max(kick * Math.exp(-9 * dt), sat(Math.max(landed, bonk) / 1000)); camYaw = snap ? S.heading : camYaw + (S.heading - camYaw) * ease(5, dt);
  camZ = snap ? pad(S.on).top + 55 : mix(camZ, pad(S.on).top + 55, ease(4, dt)); const tall = sat((1.2 - camera.aspect) / .7), back = mix(440, 540, fast) - 60 * S.charge + 20 * tall, fx = Math.cos(camYaw), fy = Math.sin(camYaw);
  eye.lerp(at(x - fx * back, y - fy * back, mix(z, camZ, .55) + 270 - 25 * S.charge + 45 * tall), snap ? 1 : ease(9, dt)); look.lerp(at(x + fx * 260, y + fy * 260, mix(z, camZ, .55) + 10 - 30 * tall), snap ? 1 : ease(14, dt)); snap = false;
  camera.position.copy(eye); camera.position.y -= 14 * kick; camera.lookAt(look); camera.fov = mix(52, 60, fast) + 8 * tall; camera.updateProjectionMatrix();
  sun.target.position.copy(rider.position); sun.position.copy(rider.position).add(new T.Vector3(-170, 1250, 150)); jump.style.setProperty('--c', S.charge.toFixed(3));
  if (quiet > 0 && (quiet -= dt) <= 0) tell(tip < 2 ? tips[tip] : ''); else if (quiet <= 0) { if (tip === 0 && hops >= 2) tell(tips[tip = 1]); else if (tip === 1 && hops >= 6) { tip = 2; tell(''); } }
  renderer.render(scene, camera);
}
restart(); tell(tips[0]); $('again').addEventListener('click', e => { restart(); e.currentTarget.blur(); });
let last = performance.now(), auto = true; renderer.setAnimationLoop(now => { if (!auto) return; const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; draw(dt, controls()); });
window.cheeseTest = { step(seconds, pedal = 0, steer = 0, hop = 0) { auto = false; for (let t = 0; t < seconds - 1e-6; t += 1 / 30) draw(1 / 30, [pedal, steer, !!hop]); return S; } };
