// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is learning a new rule in each dream (and using it to reach the fragments) fun?
// Date: 2026-12-11
// Dreamrunner: a third-person dream adventure. Original world, hero, creatures and names.
// Mood references (not copied): a pastel stair-and-water dream, and a golden floating-island
// sandstorm dream. Every shape, texture and sound is made in code.
'use strict';
(function () {
const params = new URLSearchParams(location.search);
const tune = new Proxy({}, { get: (_, k) => (CONFIG[k] && typeof CONFIG[k] === 'object') ? CONFIG[k].value : CONFIG[k] });
const STEP = 1 / 60;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

// ---- Seeded random (gameplay and level dressing) ------------------------------------------
let seed = (Number(params.get('seed')) || CONFIG.seed) >>> 0;
function rng() { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const rr = (a, b) => a + (b - a) * rng();
function hash3(x, y, z) { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); }

// ---- Renderer -----------------------------------------------------------------------------
const touchDevice = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
let quality = params.get('q') || localStorage.getItem('dreamrunner.q') || (touchDevice ? 'low' : 'high');
const canvas = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 2000);
let composer = null, bloom = null;

function applyQuality() {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality === 'high' ? 2 : 1.5));
  renderer.shadowMap.enabled = quality === 'high';
  composer = null;
  if (quality === 'high' && THREE.EffectComposer && params.get('post') !== '0') {
    composer = new THREE.EffectComposer(renderer);
    composer.addPass(new THREE.RenderPass(scene, camera));
    bloom = new THREE.UnrealBloomPass(new THREE.Vector2(512, 512), 0.5, 0.6, 0.82);
    composer.addPass(bloom);
    composer.addPass(new THREE.OutputPass());
  }
  scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  document.getElementById('bQuality').textContent = quality === 'high' ? 'High' : 'Low';
  resize();
}
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w < h ? 75 : 62; camera.updateProjectionMatrix();
  if (composer) { composer.setSize(w, h); }
}
addEventListener('resize', resize);

// ---- Textures made in code ----------------------------------------------------------------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const softTex = canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w); });
const smokeTex = canvasTex(128, 128, (g) => {
  let s = 7; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 46; i++) { const x = 64 + (R() - .5) * 60, y = 64 + (R() - .5) * 60, r = 14 + R() * 30;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } });
const cloudTex = canvasTex(256, 256, (g) => {
  let s = 3; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 70; i++) { const x = 128 + (R() - .5) * 150, y = 140 + (R() - .5) * 70 - (R() * 30), r = 22 + R() * 48;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.42)'); gr.addColorStop(0.6, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } });
const floorTex = canvasTex(256, 256, (g, w) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, w);
  g.strokeStyle = 'rgba(120,90,170,.18)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, w); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,170,210,.12)'; g.fillRect(((i * 3) % 4) * 64 + 2, ((i * 5) % 4) * 64 + 2, 60, 60); } });
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(7, 7);
const waterTex = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#9fd8ff'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + (i % 5) * 0.08})`; const y = (i * 37) % h, x = (i * 23) % w;
    g.fillRect(x, y, 4 + (i % 4) * 5, 2 + (i % 3) * 8); } });
waterTex.wrapS = waterTex.wrapT = THREE.RepeatWrapping;
const sandTex = canvasTex(128, 128, (g, w) => { g.fillStyle = '#c9975a'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 900; i++) { const v = 150 + ((i * 97) % 90); g.fillStyle = `rgba(${v},${v * 0.72 | 0},${v * 0.42 | 0},.35)`;
    g.fillRect((i * 53) % w, (i * 31 + (i >> 3)) % w, 2, 1); } });
sandTex.wrapS = sandTex.wrapT = THREE.RepeatWrapping;

// ---- Materials ----------------------------------------------------------------------------
const matCache = new Map();
function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.82, metalness: 0 }, opts)));
  return matCache.get(key);
}
const FRAG_TAIL = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() },
      sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, sunSize: { value: 1 } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 top, mid, bot, sunCol, sunDir; uniform float sunSize; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float h = d.y;
        vec3 c = h > 0. ? mix(mid, top, pow(h, .55)) : mix(mid, bot, pow(-h, .45));
        float s = max(dot(d, normalize(sunDir)), 0.);
        c += sunCol * (pow(s, 6.) * .35 + pow(s, 60.) * .6 + smoothstep(.9985, .9995, s) * 3. * sunSize);
        gl_FragColor = vec4(c, 1.);` + FRAG_TAIL });
}
function portalMaterial(c1, c2) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide,
    uniforms: { t: { value: 0 }, c1: { value: new THREE.Color(c1) }, c2: { value: new THREE.Color(c2) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float t; uniform vec3 c1, c2; varying vec2 vUv;
      void main(){ vec2 p = vUv - .5; p.y *= 1.5; float r = length(p); float a = atan(p.y, p.x);
        float s = sin(a * 3. + r * 16. - t * 2.4) * .5 + .5;
        vec3 col = mix(c1, c2, s) * (1.6 - r * 1.6) + vec3(1.) * pow(max(0., .25 - r), 2.) * 12.;
        gl_FragColor = vec4(col, 1.);` + FRAG_TAIL });
}

// ---- Worlds ---------------------------------------------------------------------------------
// Collision: boxes (solid, top walkable), discs (round floating islands, top walkable), all in
// metres. Stairs are rows of small boxes, so you walk up them like real steps.
function newWorld(id) {
  const w = { id, group: new THREE.Group(), boxes: [], discs: [], waters: [], doors: [], gates: [], hollows: [], frags: [],
    anchors: [], stones: [], occluders: [], anim: [], killY: -20, start: new THREE.Vector3(), startYaw: 0, gravity: 24 };
  w.group.visible = false; scene.add(w.group);
  return w;
}
function addBox(w, x0, y0, z0, x1, y1, z1, color, opts = {}) {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  const m = new THREE.Mesh(g, opts.material || mat(color));
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.castShadow = m.receiveShadow = true;
  w.group.add(m);
  if (opts.solid !== false) { w.boxes.push({ min: [x0, y0, z0], max: [x1, y1, z1], safe: opts.safe !== false }); w.occluders.push(m); }
  return m;
}
// Stairs that rise from (y0) to (y1) going in direction dir ('+x','-x','+z','-z') over the footprint.
function addStairs(w, x0, x1, z0, z1, dir, y0, y1, color) {
  const n = Math.ceil((y1 - y0) / 0.34), along = dir[1] === 'x';
  const len = along ? x1 - x0 : z1 - z0;
  for (let i = 0; i < n; i++) {
    const top = y0 + (y1 - y0) * (i + 1) / n;
    let a = len * i / n, b = len * (i + 1) / n;
    if (dir[0] === '-') { const t = len - b; b = len - a; a = t; }
    if (along) addBox(w, x0 + a, y0 - 0.01, z0, x0 + b, top, z1, color, { safe: false });
    else addBox(w, x0, y0 - 0.01, z0 + a, x1, top, z0 + b, color, { safe: false });
  }
}
// A rocky floating island, top flat at y=0 of the returned group.
function rockGeo(r, depth, k) {
  const g = new THREE.ConeGeometry(r, depth, 10, 5, false);
  g.rotateX(Math.PI); g.translate(0, -depth / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y < -0.05) { const n1 = hash3(Math.round(x * 10), Math.round(y * 10), Math.round(z * 10)), n2 = hash3(Math.round(z * 10), Math.round(x * 10), 3);
      p.setXYZ(i, x + (n1 - .5) * r * k, y + (n2 - .5) * depth * 0.18, z + (n2 - .5) * r * k); }
  }
  g.computeVertexNormals(); return g;
}
function addIsland(w, x, y, z, r, rock, top, opts = {}) {
  const grp = new THREE.Group(); grp.position.set(x, y, z);
  const depth = opts.depth || r * 1.6;
  const rm = new THREE.Mesh(rockGeo(r * 1.04, depth, 0.32), mat(rock, { flatShading: true, roughness: 0.95 }));
  rm.position.y = -0.4; rm.castShadow = rm.receiveShadow = true; grp.add(rm);
  const tm = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.02, 0.45, 28), opts.topMat || mat(top));
  tm.position.y = -0.225; tm.castShadow = tm.receiveShadow = true; grp.add(tm);
  w.group.add(grp);
  if (opts.solid !== false) {
    const d = { x, z, r, baseY: y, y, bob: opts.bob || 0, phase: opts.phase || 0, speed: opts.speed || 0.5, depth: depth, mesh: grp, safe: true };
    w.discs.push(d); w.occluders.push(tm);
  }
  return grp;
}
function addFragment(w, x, y, z, idx) {
  const grp = new THREE.Group(); grp.position.set(x, y, z);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: 0xb8e4ff, emissiveIntensity: 1.6, roughness: 0.15, metalness: 0.3 }));
  gem.scale.y = 1.45; grp.add(gem);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0xd9b8ff, transparent: true, opacity: .8,
    blending: THREE.AdditiveBlending, depthWrite: false })); halo.scale.setScalar(2.6); grp.add(halo);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.4, 14, 8, 1, true), new THREE.MeshBasicMaterial({
    color: 0xcfe8ff, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 7; grp.add(beam);
  w.group.add(grp);
  const f = { pos: new THREE.Vector3(x, y, z), grp, gem, idx, got: false, base: y };
  w.frags.push(f); return f;
}
function addDoor(w, x, y, z, nx, nz, color, frame, pair) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = Math.atan2(nx, nz);
  const fm = mat(frame);
  const l = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.5, 0.3), fm); l.position.set(-0.71, 1.25, 0); grp.add(l);
  const r = l.clone(); r.position.x = 0.71; grp.add(r);
  const t = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.24, 0.3), fm); t.position.set(0, 2.5, 0); grp.add(t);
  const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.3, 20, 1, false, -Math.PI / 2, Math.PI), fm);
  arch.rotation.x = Math.PI / 2; arch.rotation.z = Math.PI / 2; arch.position.set(0, 2.55, 0); arch.scale.set(1, 1, 0.55); grp.add(arch);
  const pm = portalMaterial(color, '#ffffff');
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.38), pm); p.position.set(0, 1.19, 0.02); grp.add(p);
  [l, r, t, arch].forEach(m => { m.castShadow = true; });
  w.group.add(grp);
  const d = { pos: new THREE.Vector3(x, y, z), n: new THREE.Vector3(nx, 0, nz).normalize(), pair, mat: pm, grp, color };
  w.doors.push(d); w.anim.push(t2 => { pm.uniforms.t.value = t2; });
  return d;
}
function addGate(w, x, y, z, yaw, c1, c2, target, label) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = yaw;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.14, 12, 48), new THREE.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 1.2 }));
  ring.position.y = 1.7; grp.add(ring);
  const pm = portalMaterial(c1, c2);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.42, 48), pm); disc.position.y = 1.7; grp.add(disc);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.25, 24), mat('#e9e2ff')); base.position.y = 0.12; grp.add(base);
  w.group.add(grp);
  const g = { pos: new THREE.Vector3(x, y, z), target, grp, ring, disc, mat: pm, open: true, label, c1 };
  w.gates.push(g); w.anim.push(t2 => { pm.uniforms.t.value = t2; ring.rotation.z = t2 * 0.3; });
  return g;
}
function addHollow(w, x, y, z, eye) {
  const grp = new THREE.Group(); grp.position.set(x, y, z);
  const puffs = [];
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x140a1e, transparent: true, opacity: 0.85, depthWrite: false }));
    s.position.set(rr(-.35, .35), rr(-.3, .5), rr(-.35, .35)); const k = rr(1.1, 1.9); s.scale.set(k, k, 1);
    s.material.rotation = rr(0, TAU); grp.add(s); puffs.push(s);
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), new THREE.MeshBasicMaterial({ color: 0x07030c }));
  grp.add(core);
  const eyeM = new THREE.MeshBasicMaterial({ color: eye });
  const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), eyeM); e1.position.set(-0.15, 0.1, 0.38); e1.scale.y = 0.6;
  const e2 = e1.clone(); e2.position.x = 0.15; grp.add(e1, e2);
  w.group.add(grp);
  const h = { pos: grp.position, home: new THREE.Vector3(x, y, z), grp, puffs, eyeM, eyeColor: new THREE.Color(eye), alive: true, dying: 0,
    seen: false, moving: false, phase: rr(0, TAU) };
  w.hollows.push(h); return h;
}
function addParticles(w, count, spread, center, color, size, opacity) {
  const g = new THREE.BufferGeometry(), a = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { a[i * 3] = center.x + rr(-spread.x, spread.x); a[i * 3 + 1] = center.y + rr(-spread.y, spread.y); a[i * 3 + 2] = center.z + rr(-spread.z, spread.z); }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ map: softTex, color, size, transparent: true, opacity, depthWrite: false,
    blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  w.group.add(p); return p;
}
function addSky(w, top, mid, bot, sunDir, sunCol, sunSize) {
  const m = skyMaterial(); m.uniforms.top.value.set(top); m.uniforms.mid.value.set(mid); m.uniforms.bot.value.set(bot);
  m.uniforms.sunDir.value.copy(sunDir).normalize(); m.uniforms.sunCol.value.set(sunCol); m.uniforms.sunSize.value = sunSize;
  const s = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), m); s.renderOrder = -1; s.frustumCulled = false;
  w.group.add(s); w.sky = s; return s;
}
function addLights(w, hemiSky, hemiGround, hemiI, sunColor, sunI, sunDir, shadowSize) {
  const hemi = new THREE.HemisphereLight(hemiSky, hemiGround, hemiI); w.group.add(hemi);
  const sun = new THREE.DirectionalLight(sunColor, sunI); sun.position.copy(sunDir).normalize().multiplyScalar(60);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  const c = sun.shadow.camera; c.left = c.bottom = -shadowSize; c.right = c.top = shadowSize; c.near = 1; c.far = 160;
  w.group.add(sun); w.group.add(sun.target); w.sun = sun; w.sunDir = sunDir.clone().normalize(); w.shadowSize = shadowSize;
}

// ===== The Threshold (hub) ===================================================================
function buildHub() {
  const w = newWorld('hub'); w.name = 'The Threshold'; w.gravity = 22; w.killY = -30;
  w.fog = new THREE.FogExp2('#2a1d52', 0.012); w.bg = '#1a1236';
  addSky(w, '#0d0a2a', '#4a2f7d', '#1a0f33', new THREE.Vector3(-0.3, 0.25, -1), '#ff9ad5', 0.6);
  addLights(w, '#bca8ff', '#2b1a48', 1.1, '#ffd8f0', 1.6, new THREE.Vector3(-0.4, 1, 0.5), 20);
  addIsland(w, 0, 0, 0, 10, '#4b3a78', '#d8cff5', { depth: 14 });
  // Ring of low steps
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 0.6), mat('#efe9ff'));
    m.position.set(Math.cos(a) * 9.4, 0.09, Math.sin(a) * 9.4); m.rotation.y = -a + Math.PI / 2; m.receiveShadow = true; w.group.add(m); }
  // The Dream Well
  const well = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.1, 0.8, 32), mat('#efe9ff')); well.position.y = 0.4; well.castShadow = true; w.group.add(well);
  w.boxes.push({ min: [-1.6, 0, -1.6], max: [1.6, 0.8, 1.6], safe: false });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.55, 32), portalMaterial('#3b2a8a', '#9be7ff')); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.81; w.group.add(pool);
  w.anim.push(t => { pool.material.uniforms.t.value = t * 0.6; });
  w.wellGems = [];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xc8e8ff, emissiveIntensity: 0.05, transparent: true, opacity: 0.25 }));
    g.scale.y = 1.5; w.group.add(g); w.wellGems.push(g);
  }
  w.anim.push(t => { w.wellGems.forEach((g, i) => { const a = t * 0.4 + i / 6 * TAU; g.position.set(Math.cos(a) * 1.15, 1.6 + Math.sin(t * 1.3 + i) * 0.12, Math.sin(a) * 1.15); g.rotation.y = t + i; }); });
  // Gates
  w.lilacGate = addGate(w, -5.2, 0, -5.2, Math.PI / 4, '#ff9ccc', '#b7a6ff', 'lilac', 'The Lilac Stair');
  w.amberGate = addGate(w, 5.2, 0, -5.2, -Math.PI / 4, '#ffb45a', '#7fb6ff', 'amber', 'The Amber Drift');
  w.faultGate = addGate(w, 0, 0, -7.6, 0, '#2a1440', '#ff4fa3', 'fault', 'The Fault');
  // Floating pieces of other dreams drifting by
  for (let i = 0; i < 14; i++) {
    const a = rr(0, TAU), d = rr(22, 60), y = rr(-12, 18), r = rr(1, 3.5);
    const isl = addIsland(w, Math.cos(a) * d, y, Math.sin(a) * d, r, i % 2 ? '#5b4590' : '#7a4a7a', i % 3 ? '#f2c6e0' : '#c8b8ff', { solid: false });
    if (i % 3 === 0) { const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.7, 0.12), mat('#8fa8ff')); door.position.y = 0.85; isl.add(door); }
    const sp = rr(0.02, 0.06), ph = rr(0, TAU); w.anim.push(t => { isl.position.y = y + Math.sin(t * 0.3 + ph) * 1.2; isl.rotation.y = t * sp; });
  }
  // Stars
  const g = new THREE.BufferGeometry(), a = new Float32Array(1500 * 3);
  for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3(rr(-1, 1), rr(-0.3, 1), rr(-1, 1)).normalize().multiplyScalar(rr(300, 600)); a.set([v.x, v.y, v.z], i * 3); }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  w.group.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.8, fog: false })));
  w.motes = addParticles(w, 220, new THREE.Vector3(18, 8, 18), new THREE.Vector3(0, 5, 0), 0xffc8ef, 0.25, 0.7);
  w.start.set(0, 0, 6.5); w.startYaw = 0;
  w.rules = ['A quiet place between dreams.', 'Step through a gate to enter a dream.'];
  return w;
}

// ===== Dream 1: The Lilac Stair ==============================================================
// Rule: doors never lead where they seem. The Hollows only move while you are not looking.
const P = { pink: '#f4a9c4', rose: '#ee8fb0', lav: '#bba6ea', lavL: '#d9ccf6', blue: '#93b4ec', blueL: '#bcd2f6', peach: '#f8bb93', cream: '#fde8f0', mint: '#a9e4d2', deep: '#7e6fc4' };
function windowsOn(w, x, y, z, nx, nz, count, gap, wid, hei, color) {
  // Arched dark windows along a wall face (decor only)
  const tx = -nz, tz = nx;
  for (let i = 0; i < count; i++) {
    const o = (i - (count - 1) / 2) * gap;
    const m = new THREE.Mesh(new THREE.BoxGeometry(wid, hei, 0.08), mat(color));
    m.position.set(x + tx * o + nx * 0.03, y, z + tz * o + nz * 0.03); m.rotation.y = Math.atan2(nx, nz); w.group.add(m);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(wid / 2, 16, 0, Math.PI), mat(color)); cap.position.copy(m.position); cap.position.y += hei / 2;
    cap.position.x += nx * 0.01; cap.position.z += nz * 0.01; cap.rotation.y = m.rotation.y; w.group.add(cap);
  }
}
function buildLilac() {
  const w = newWorld('lilac'); w.name = 'The Lilac Stair'; w.gravity = tune.lilac_gravity; w.killY = -14;
  w.fog = new THREE.FogExp2('#eebad6', 0.0085); w.bg = '#eebad6'; w.exposure = 0.78;
  addSky(w, '#9fb5ef', '#f7c8de', '#e9a9cb', new THREE.Vector3(0.6, 0.55, -0.6), '#fff1e0', 1);
  addLights(w, '#ffe6f3', '#9f8ae0', 1.15, '#fff0dc', 2.1, new THREE.Vector3(0.7, 1.1, 0.55), 26);
  // Base plinth floating in the pink sky
  const floorM = new THREE.MeshStandardMaterial({ map: floorTex, color: '#cdb9f0', roughness: 0.85 });
  addBox(w, -14, -2.5, -14, 14, 0, 14, P.lavL, { material: [mat(P.lav), mat(P.lav), floorM, mat(P.lav), mat(P.lav), mat(P.lav)] });
  addBox(w, -14.3, -2.5, -14.3, 14.3, -1.9, 14.3, P.lav, { solid: false });
  const under = new THREE.Mesh(rockGeo(17, 16, 0.12), mat(P.deep, { flatShading: true })); under.position.y = -2.5; under.rotation.y = Math.PI / 4; w.group.add(under);
  // Tower A (rose) with a turret
  addBox(w, -8, 0, -8, -2, 8, -2, P.pink);
  addBox(w, -8.2, 7.6, -8.2, -1.8, 8, -1.8, P.cream, { solid: false });
  addBox(w, -8, 8, -8, -6, 11, -6, P.peach);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.2, 4), mat(P.blue)); roof.position.set(-7, 12.1, -7); roof.rotation.y = Math.PI / 4; roof.castShadow = true; w.group.add(roof);
  windowsOn(w, -5, 4.6, -2, 0, 1, 2, 2.2, 0.55, 1.1, P.deep);
  windowsOn(w, -2, 5.2, -5, 1, 0, 2, 2.2, 0.55, 1.1, P.deep);
  windowsOn(w, -7, 9.6, -6, 0, 1, 1, 1, 0.45, 0.9, P.deep);
  // Block B (lavender) with stairs and a water channel
  addBox(w, 1, 0, -9, 9, 4, -1, P.lav);
  addBox(w, 0.8, 3.75, -9.2, 9.2, 4, -0.8, P.lavL, { solid: false });
  addStairs(w, 6.4, 8.6, -1, 5, '-z', 0, 4, P.peach);
  windowsOn(w, 3, 2, -1, 0, 1, 2, 1.8, 0.6, 1.4, P.deep);
  // channel on B: flows west, pours off as a waterfall, then runs south along the ground
  const water = new THREE.MeshStandardMaterial({ map: waterTex, color: 0xcdeeff, roughness: 0.15, metalness: 0.1, emissive: 0x3a6a9a, emissiveIntensity: 0.25, transparent: true, opacity: 0.92 });
  const ch1 = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.6).rotateX(-Math.PI / 2), water.clone()); ch1.material.map = waterTex.clone(); ch1.material.map.needsUpdate = true;
  ch1.material.map.repeat.set(3, 1); ch1.position.set(5, 4.03, -8.2); w.group.add(ch1);
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 4), water.clone()); fall.material.map = waterTex.clone(); fall.material.map.needsUpdate = true;
  fall.rotation.y = -Math.PI / 2; fall.position.set(0.97, 2, -8.2); w.group.add(fall);
  const ch2 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 22).rotateX(-Math.PI / 2), water.clone()); ch2.material.map = waterTex.clone(); ch2.material.map.needsUpdate = true;
  ch2.material.map.repeat.set(1, 6); ch2.position.set(0.2, 0.03, 2.2); w.group.add(ch2);
  const fall2 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 9), water.clone()); fall2.material.map = waterTex.clone(); fall2.material.map.needsUpdate = true;
  fall2.position.set(0.2, -4.5, 14.03); w.group.add(fall2);
  w.anim.push((t, dt) => { ch1.material.map.offset.x += dt * 0.6; fall.material.map.offset.y += dt * 1.6; ch2.material.map.offset.y += dt * 0.35; fall2.material.map.offset.y += dt * 1.6; });
  w.waters.push({ x0: 1, x1: 9, z0: -9, z1: -7.4, y: 4, dx: -1, dz: 0 });
  w.waters.push({ x0: -0.6, x1: 1.0, z0: -9, z1: 13.2, y: 0, dx: 0, dz: 1 });
  w.waterSplash = addParticles(w, 60, new THREE.Vector3(0.7, 0.6, 0.6), new THREE.Vector3(0.6, 0.4, -8.2), 0xffffff, 0.28, 0.8);
  // Small house blocks and an impossible stair to nowhere (decor + walkable)
  addBox(w, -12, 0, 4, -8, 3, 9, P.blueL);
  addBox(w, -12.2, 2.8, 3.8, -7.8, 3.05, 9.2, P.cream, { solid: false });
  windowsOn(w, -8, 1.4, 6.5, 1, 0, 2, 2, 0.6, 1.3, P.deep);
  addStairs(w, -8, -5.8, 4.5, 8.5, '-x', 0, 3, P.rose);    // up the blue house
  addBox(w, 9.5, 0, 6, 13, 2, 12, P.peach);                // low terrace east
  addStairs(w, 9.5, 13, 3, 6, '+z', 0, 2, P.lav);
  // a stair that climbs into the sky and stops (decor; you can stand on it)
  for (let i = 0; i < 9; i++) addBox(w, 10.2, 2 + i * 0.34 - 0.34, 10 - i * 0.7 - 0.7, 12.4, 2 + i * 0.34, 10 - i * 0.7, P.blueL, { safe: false });
  // Mint decoy door pair: B top <-> behind tower A (a loop)
  addDoor(w, 8.95, 4, -4.6, -1, 0, P.mint, P.cream, 'mint-b');
  addBox(w, -13, 0, -13, -11, 2.8, -11, P.blue);
  addDoor(w, -10.95, 0, -12, 1, 0, P.mint, P.cream, 'mint-a');
  // Rose pair: tower A ground door -> floating isle I1
  addDoor(w, -5, 0, -1.95, 0, 1, '#ff7fb3', P.cream, 'rose-b');
  addIsland(w, 13, 7, -14, 3.6, P.deep, P.cream, { depth: 7 });
  addDoor(w, 13, 7, -16.8, 0, 1, '#ff7fb3', P.cream, 'rose-a');
  // Sky pair: isle I1 -> top of tower A
  addDoor(w, 15.9, 7, -14, -1, 0, '#7fb2ff', P.cream, 'sky-b');
  addDoor(w, -4.6, 8, -7.95, 0, 1, '#7fb2ff', P.cream, 'sky-a');
  const tree = (x, y, z, c) => { const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.2, 6), mat('#9b7fb8')); tr.position.set(x, y + 0.6, z); w.group.add(tr);
    const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 1), mat(c, { flatShading: true })); cr.position.set(x, y + 1.6, z); cr.castShadow = true; w.group.add(cr); };
  tree(11.6, 7, -12.6, P.peach); tree(-12, 3, 8, P.pink); tree(11, 0, -3, P.rose); tree(-11, 0, -1, P.blueL);
  // Flowers on long stems
  const flower = (x, z, c) => { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.6, 5), mat('#7f9bd0')); st.position.set(x, 0.8, z); w.group.add(st);
    const bud = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.45, 6, 1, true), mat(c, { side: THREE.DoubleSide })); bud.rotation.x = Math.PI; bud.position.set(x, 1.75, z); w.group.add(bud); };
  flower(-3, 11, P.rose); flower(4, 11.5, P.peach); flower(12.5, 1, P.rose); flower(-12.5, -6, P.peach); flower(-6.5, 12, P.pink);
  // Floating cubes and islands far around (decor)
  for (let i = 0; i < 22; i++) {
    const a = rr(0, TAU), d = rr(24, 70), y = rr(-10, 26);
    const c = [P.pink, P.lav, P.blue, P.peach][i % 4];
    let o;
    if (i % 3 === 0) { o = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).scale(rr(1, 3), rr(1, 3), rr(1, 3)), mat(c)); o.position.set(Math.cos(a) * d, y, Math.sin(a) * d); w.group.add(o); }
    else { o = addIsland(w, Math.cos(a) * d, y, Math.sin(a) * d, rr(1.2, 3.4), P.deep, c, { solid: false });
      if (i % 2) { const tw = new THREE.Mesh(new THREE.BoxGeometry(1, 2.4, 1), mat(P.cream)); tw.position.y = 1.2; o.add(tw);
        const rf = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1, 4), mat(c)); rf.position.y = 2.9; rf.rotation.y = Math.PI / 4; o.add(rf); } }
    const ph = rr(0, TAU), sp = rr(0.1, 0.3); w.anim.push(t => { o.position.y = y + Math.sin(t * sp + ph) * 1.0; o.rotation.y += 0.0008; });
  }
  // Tall distant towers to make the space feel endless
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + 0.3, d = rr(90, 140), hgt = rr(30, 80);
    const tw = new THREE.Mesh(new THREE.BoxGeometry(rr(6, 12), hgt, rr(6, 12)), mat([P.pink, P.lav, P.blue, P.peach][i % 4]));
    tw.position.set(Math.cos(a) * d, hgt / 2 - 30, Math.sin(a) * d); w.group.add(tw);
  }
  w.motes = addParticles(w, 260, new THREE.Vector3(30, 14, 30), new THREE.Vector3(0, 8, 0), 0xffffff, 0.35, 0.85);
  addFragment(w, 1.9, 5, -8.2, 0);   // at the waterfall's lip: the current pushes you toward the edge
  addFragment(w, 12, 8, -13, 1);     // on the floating isle (rose door)
  addFragment(w, -3, 9, -3, 2);      // on top of the tower (sky door)
  addHollow(w, -4, 1.3, 5, '#ff4fa3');
  addHollow(w, 4.5, 5.3, -4.5, '#ff4fa3');
  addHollow(w, -9, 1.3, -10, '#ff4fa3');
  w.start.set(-4, 0, 10.5); w.startYaw = 0;
  w.rules = ['Doors never lead where they seem.', 'The Hollows only move when you are not looking at them.'];
  w.voice = ['This dream folds back on itself.', 'Doors here are liars. Walk through and see where they really go.', 'Something is breathing behind you. Keep your eyes on the dark ones.'];
  return w;
}

// ===== Dream 2: The Amber Drift ==============================================================
// Rule: the storm breathes. Low gravity, gusts every few seconds; shelter behind storm stones
// or hold your tether. The Hollows here are made of sand: they only move with the wind.
function buildAmber() {
  const w = newWorld('amber'); w.name = 'The Amber Drift'; w.gravity = tune.amber_gravity; w.killY = -26;
  w.fog = new THREE.FogExp2('#d9a160', 0.0038); w.bg = '#d9a160'; w.exposure = 0.85;
  const sunDir = new THREE.Vector3(-0.55, 0.16, -1);
  addSky(w, '#3f6fb4', '#f0b56a', '#8a5229', sunDir, '#ffd39a', 1.0);
  addLights(w, '#ffe1b5', '#6b4128', 1.0, '#ffcf8f', 3.1, new THREE.Vector3(-0.6, 0.45, -1), 30);
  const rock = '#5c3e2b', sand = '#c99a5e';
  const topMat = new THREE.MeshStandardMaterial({ map: sandTex, color: 0xffffff, roughness: 0.95 });
  sandTex.repeat.set(3, 3);
  const isl = [ // x, y, z, r, bob
    [0, 0, 0, 7, 0], [0, 1.5, -14, 4, 0.5], [8, 3, -22, 4, 0.7], [-4, 2, -31, 5, 0.4],
    [-4, 6, -52, 5, 0], [4, 7.5, -58.5, 2.6, 0.4], [12, 9, -64.5, 4, 0.5], [0, 14, -82, 6.5, 0]];
  w.isl = isl.map((a, i) => addIsland(w, a[0], a[1], a[2], a[3], rock, sand, { topMat, bob: a[4], phase: i * 1.7, speed: 0.55, depth: a[3] * 1.9 }));
  // Storm stones: tall leaning pillars you can hide behind (wind blows toward -x)
  const stone = (x, y, z, h) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.95, h, 7), mat('#4a3020', { flatShading: true }));
    m.position.set(x, y + h / 2, z); m.castShadow = true; w.group.add(m);
    const glyph = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 6, 20), new THREE.MeshBasicMaterial({ color: 0x8fd0ff }));
    glyph.position.set(x - 0.9, y + h * 0.6, z); glyph.rotation.y = Math.PI / 2; w.group.add(glyph);
    w.stones.push({ x, z, y, h, r: 0.8 }); w.discs.push({ x, z, r: 0.75, baseY: y + h, y: y + h, bob: 0, phase: 0, speed: 0, depth: h * 2, safe: false }); };
  stone(3.2, 0, -1.5, 4); stone(-1, 2, -29.5, 4.5); stone(-2, 6, -50.5, 4.2); stone(2.5, 14, -80, 5);
  // Tether anchors: blue crystals on far islands
  const anchor = (x, y, z) => { const grp = new THREE.Group(); grp.position.set(x, y, z);
    const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), new THREE.MeshStandardMaterial({ color: 0x9fd8ff, emissive: 0x3d8bff, emissiveIntensity: 2.2, roughness: 0.2 }));
    c.scale.y = 1.8; c.position.y = 2.2; grp.add(c);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 1, 6), mat('#4a3020', { flatShading: true })); ped.position.y = 0.5; grp.add(ped);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0x5aa8ff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.position.y = 2.2; halo.scale.setScalar(4); grp.add(halo);
    w.group.add(grp); const a = { pos: new THREE.Vector3(x, y + 2.2, z), base: y, grp, crystal: c }; w.anchors.push(a);
    w.anim.push(t => { c.rotation.y = t; }); return a; };
  anchor(-4, 6, -50); anchor(-1, 14, -80); anchor(8, 3, -20.5);
  // Fragments
  addFragment(w, -5.5, 3.2, -33, 0);
  addFragment(w, 13, 10.2, -65.5, 1);
  addFragment(w, 0, 15.3, -84.5, 2);
  // Hollows made of sand
  addHollow(w, -3, 3.4, -28, '#ffb347');
  addHollow(w, -6, 7.4, -54, '#ffb347');
  addHollow(w, 2, 15.4, -79, '#ffb347');
  // Sand sea far below and rock spires
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ color: '#b37b45', roughness: 1 }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -60; w.group.add(sea);
  for (let i = 0; i < 40; i++) {
    const x = rr(-220, 220), z = rr(-320, 120); if (Math.abs(x) < 30 && z > -110 && z < 20) continue;
    const h = rr(15, 60); const m = new THREE.Mesh(new THREE.ConeGeometry(rr(4, 14), h, 7), mat('#7a5034', { flatShading: true }));
    m.position.set(x, -60 + h / 2, z); w.group.add(m);
  }
  // Floating islands in the distance, some with ruined towers
  for (let i = 0; i < 26; i++) {
    const x = rr(-160, 160), z = rr(-260, 60), y = rr(-15, 45); if (Math.abs(x) < 26 && z > -100 && z < 15) continue;
    const r = rr(3, 12); const g = addIsland(w, x, y, z, r, rock, sand, { solid: false, depth: r * 1.7 });
    if (i % 3 === 0) { const t = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.12, r * 0.22, r * 1.6, 6), mat('#3e2a1e')); t.position.y = r * 0.8; g.add(t);
      const sp = new THREE.Mesh(new THREE.ConeGeometry(r * 0.16, r * 0.9, 6), mat('#3e2a1e')); sp.position.y = r * 2; g.add(sp); }
    const ph = rr(0, TAU); w.anim.push(t => { g.position.y = y + Math.sin(t * 0.25 + ph) * 1.5; });
  }
  // The spired citadel on the horizon (original: a crown of needles and fan-shaped vanes)
  const cit = new THREE.Group(); cit.position.set(-40, -10, -230); w.group.add(cit);
  const dark = mat('#2f2018');
  const core = new THREE.Mesh(new THREE.CylinderGeometry(9, 16, 70, 10), dark); core.position.y = 35; cit.add(core);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, h = rr(30, 60); const sp = new THREE.Mesh(new THREE.ConeGeometry(rr(2, 3.5), h, 6), dark);
    sp.position.set(Math.cos(a) * 7, 70 + h / 2, Math.sin(a) * 7); cit.add(sp); }
  const mainSp = new THREE.Mesh(new THREE.ConeGeometry(4, 80, 6), dark); mainSp.position.y = 110; cit.add(mainSp);
  for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 9; i++) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.6, 30, 1.2), dark); v.position.set(s * 12, 52, 0); v.rotation.z = s * (0.25 + i * 0.12);
    v.translateY(14); cit.add(v); }
  addIsland(w, -40, -14, -230, 34, rock, sand, { solid: false, depth: 50 });
  // The sandstorm wall (east), many turning sprites
  w.storm = [];
  for (let i = 0; i < 70; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: new THREE.Color().setHSL(0.075, 0.6, rr(0.42, 0.6)), transparent: true, opacity: rr(0.7, 1), depthWrite: false, fog: false }));
    const k = rr(90, 170); s.scale.set(k, k, 1); s.position.set(rr(80, 200), rr(-50, 120), rr(-300, 60)); s.material.rotation = rr(0, TAU);
    w.group.add(s); w.storm.push({ s, spin: rr(-0.04, 0.04), x0: s.position.x });
  }
  // Sunlit clouds high in the sky
  for (let i = 0; i < 26; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: new THREE.Color().setHSL(0.1, 0.5, rr(0.82, 0.95)), transparent: true, opacity: rr(0.6, 0.95), depthWrite: false, fog: false }));
    const k = rr(80, 180); s.scale.set(k * 1.6, k * 0.8, 1); s.position.set(rr(-250, 120), rr(110, 220), rr(-450, -60)); w.group.add(s);
  }
  // Blowing sand: points that stream with the wind during a gust
  w.dust = addParticles(w, 900, new THREE.Vector3(40, 12, 50), new THREE.Vector3(0, 6, -40), 0xffe2b0, 0.45, 0.0);
  w.dust.material.blending = THREE.NormalBlending;
  w.motes = addParticles(w, 160, new THREE.Vector3(40, 15, 55), new THREE.Vector3(0, 8, -40), 0xfff0c8, 0.3, 0.6);
  // Small lightning in the storm
  w.bolt = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 12 }, () => new THREE.Vector3())),
    new THREE.LineBasicMaterial({ color: 0xc9a0ff, transparent: true, opacity: 0, fog: false }));
  w.bolt.frustumCulled = false; w.group.add(w.bolt);
  w.start.set(0, 0, 4); w.startYaw = 0;
  w.wind = new THREE.Vector3(-1, 0, 0);
  w.rules = ['The storm breathes: every few seconds a gust blows west.', 'Shelter behind a storm stone or hold your tether (E) to a blue crystal.', 'The sand Hollows only move with the wind.'];
  w.voice = ['Here, you are lighter than you remember.', 'Listen to the storm. Jump between its breaths.', 'Blue crystals answer your light. Press E to reach them.'];
  return w;
}

// ---- Player ---------------------------------------------------------------------------------
const player = {
  pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, grounded: false, airTime: 0, lucidity: 5, hurtT: 0,
  pulseT: 0, safe: new THREE.Vector3(), safeYaw: 0, tether: null, ground: null, walkPhase: 0, doorCd: 0, jumpHeld: false, sheltered: false,
};
const hero = new THREE.Group(); scene.add(hero);
(function buildHero() {
  const coat = mat('#3b3a7a', { roughness: 0.7 }), trim = mat('#f5d7a8'), skin = mat('#f2d0bf', { roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.05, 14, 1, true), coat); body.position.y = 0.78; hero.add(body);
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 6, 20), trim); hem.rotation.x = Math.PI / 2; hem.position.y = 0.28; hero.add(hem);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), coat); chest.position.y = 1.18; chest.scale.set(1, 0.9, 0.85); hero.add(chest);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), skin); head.position.y = 1.45; hero.add(head);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.235, 18, 14, 0, TAU, 0, Math.PI * 0.62), coat); hood.position.set(0, 1.47, -0.03); hood.rotation.x = -0.35; hero.add(hood);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 10), coat); tip.position.set(0, 1.62, -0.24); tip.rotation.x = -1.1; hero.add(tip);
  const eyeM = new THREE.MeshBasicMaterial({ color: 0x2a2040 });
  const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), eyeM); e1.position.set(-0.07, 1.47, 0.18); const e2 = e1.clone(); e2.position.x = 0.07; hero.add(e1, e2);
  const legM = mat('#262448');
  hero.legs = [-1, 1].map(s => { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.32, 4, 8), legM); l.position.set(s * 0.13, 0.22, 0); l.geometry.translate(0, -0.12, 0); l.position.y = 0.36; hero.add(l); return l; });
  hero.arms = [-1, 1].map(s => { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.38, 4, 8), coat); a.geometry.translate(0, -0.2, 0); a.position.set(s * 0.27, 1.25, 0); hero.add(a); return a; });
  // the dream lantern at the hip
  const lan = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), new THREE.MeshBasicMaterial({ color: 0xbff0ff }));
  lan.position.set(0.32, 0.72, 0.08); hero.add(lan); hero.lantern = lan;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0x9be7ff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.setScalar(0.9); lan.add(glow);
  hero.light = new THREE.PointLight(0xa8e6ff, 2.2, 7, 2); hero.light.position.set(0.32, 0.9, 0.2); hero.add(hero.light);
  hero.traverse(o => { if (o.isMesh) o.castShadow = true; });
})();
// Glowing scarf: a ribbon that trails behind
const SCARF_N = 14;
const scarfPts = Array.from({ length: SCARF_N }, () => new THREE.Vector3());
const scarfGeo = new THREE.BufferGeometry(); scarfGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SCARF_N * 2 * 3), 3));
const scarfIdx = []; for (let i = 0; i < SCARF_N - 1; i++) { const a = i * 2; scarfIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } scarfGeo.setIndex(scarfIdx);
const scarf = new THREE.Mesh(scarfGeo, new THREE.MeshBasicMaterial({ color: 0x7ff0e0, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }));
scarf.frustumCulled = false; scene.add(scarf);
function updateScarf(dt) {
  const anchor = new THREE.Vector3(0, 1.3, -0.12).applyAxisAngle(new THREE.Vector3(0, 1, 0), player.yaw).add(player.pos);
  scarfPts[0].copy(anchor);
  const wind = (world && world.id === 'amber' && gustState() === 2) ? world.wind.clone().multiplyScalar(0.06) : new THREE.Vector3();
  for (let i = 1; i < SCARF_N; i++) {
    const p = scarfPts[i]; p.y -= 0.004; p.add(wind);
    p.x += Math.sin(simT * 5 + i * 0.7) * 0.004;
    const d = p.clone().sub(scarfPts[i - 1]); const L = d.length(); const seg = 0.11;
    if (L > seg || L === 0) { if (L === 0) d.set(0, -1, 0); else d.multiplyScalar(1 / L); p.copy(scarfPts[i - 1]).addScaledVector(d, seg); }
  }
  const a = scarfGeo.attributes.position.array, side = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  for (let i = 0; i < SCARF_N; i++) { const wdt = 0.09 * (1 - i / SCARF_N * 0.6);
    a.set([scarfPts[i].x - side.x * wdt, scarfPts[i].y, scarfPts[i].z - side.z * wdt, scarfPts[i].x + side.x * wdt, scarfPts[i].y, scarfPts[i].z + side.z * wdt], i * 6); }
  scarfGeo.attributes.position.needsUpdate = true;
}
function resetScarf() { for (const p of scarfPts) p.set(player.pos.x, player.pos.y + 1.3, player.pos.z); }

// Pulse ring and tether beam
const pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 64), new THREE.MeshBasicMaterial({ color: 0xcff6ff, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
pulseRing.rotation.x = -Math.PI / 2; scene.add(pulseRing);
const pulseSphere = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
scene.add(pulseSphere);
let tetherMesh = null;
const tetherMat = new THREE.MeshBasicMaterial({ color: 0x8fc4ff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
const tetherCore = new THREE.MeshBasicMaterial({ color: 0xffffff });

// ---- Game state -----------------------------------------------------------------------------
const SAVE_KEY = 'dreamrunner.v1';
let save = { lilac: [false, false, false], amber: [false, false, false], time: 0, ended: false };
let storageOk = true;
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && s.lilac && s.amber) save = Object.assign(save, s); } catch (e) { storageOk = false; }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { storageOk = false; } }
const fragCount = () => save.lilac.filter(Boolean).length + save.amber.filter(Boolean).length;

const worlds = { hub: buildHub(), lilac: buildLilac(), amber: buildAmber() };
let world = null, mode = 'title', simT = 0, dreamT = 0, events = [];
const keys = new Set();
const input = { x: 0, z: 0, jump: false, pulse: false, tether: false };
let camYaw = 0, camPitch = 0.32, camDist = tune.cam_dist;
const camTarget = new THREE.Vector3();

function setWorld(id, opts = {}) {
  if (world) world.group.visible = false;
  world = worlds[id]; world.group.visible = true;
  scene.fog = world.fog; scene.background = new THREE.Color(world.bg);
  world.gravity = id === 'lilac' ? tune.lilac_gravity : id === 'amber' ? tune.amber_gravity : 22;
  // restore fragments and hollows
  if (world.frags.length) world.frags.forEach((f, i) => { f.got = save[id][i]; f.grp.visible = !f.got; });
  world.hollows.forEach(h => { h.alive = true; h.dying = 0; h.pos.copy(h.home); h.grp.visible = true; h.grp.scale.setScalar(1); });
  world.wake = null; if (world.wakeGate) { world.group.remove(world.wakeGate.grp); world.wakeGate = null; }
  player.pos.copy(opts.pos || world.start); player.vel.set(0, 0, 0);
  camYaw = opts.yaw != null ? opts.yaw : world.startYaw; player.yaw = camYaw + Math.PI; camPitch = 0.3; player.tether = null; player.grounded = false; player.doorCd = 0.5;
  player.safe.copy(player.pos); player.safeYaw = player.yaw; player.lucidity = tune.lucidity; player.hurtT = 0;
  dreamT = 0; resetScarf(); voiceQ = []; voiceT = Math.min(voiceT, 0.6);
  renderer.toneMappingExposure = world.exposure || 1;
  if (world.sun) { world.sun.shadow.camera.updateProjectionMatrix(); }
  document.getElementById('dreamName').textContent = world.name;
  document.getElementById('tTether').style.display = (touchDevice && id === 'amber') ? 'flex' : 'none';
  const rule = document.getElementById('rule');
  rule.innerHTML = '<b>Dream rule</b>' + world.rules.map(r => esc(r)).join('<br>'); rule.style.display = mode === 'title' ? 'none' : 'block';
  if (id === 'hub') updateHubGates();
  updateHud(); audioDream(id);
  camTarget.copy(player.pos).add(new THREE.Vector3(0, tune.cam_height, 0));
  events.push({ t: simT, e: 'world', id });
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function updateHubGates() {
  const w = worlds.hub, n = fragCount();
  w.wellGems.forEach((g, i) => { const on = i < n; g.material.opacity = on ? 1 : 0.25; g.material.emissiveIntensity = on ? 1.6 : 0.05; });
  const done = save.lilac.every(Boolean), done2 = save.amber.every(Boolean);
  w.lilacGate.ring.material.emissiveIntensity = done ? 0.4 : 1.4; w.amberGate.ring.material.emissiveIntensity = done2 ? 0.4 : 1.4;
  const open = n >= 6; w.faultGate.open = open;
  w.faultGate.disc.visible = open; w.faultGate.ring.material.color.set(open ? '#ff4fa3' : '#3a2a50'); w.faultGate.ring.material.emissive.set(open ? '#ff4fa3' : '#000000');
}
function updateHud() {
  const pips = document.getElementById('pips'); const n = tune.lucidity;
  if (pips.children.length !== n) { pips.innerHTML = ''; for (let i = 0; i < n; i++) { const d = document.createElement('div'); d.className = 'pip'; pips.appendChild(d); } }
  [...pips.children].forEach((d, i) => d.classList.toggle('off', i >= player.lucidity));
  const ft = document.getElementById('fragText');
  if (world && world.frags.length) ft.textContent = `${save[world.id].filter(Boolean).length} / 3 in this dream · ${fragCount()} / 6`;
  else ft.textContent = `${fragCount()} / 6 Dream Fragments`;
}

// ---- Messages ---------------------------------------------------------------------------------
let voiceQ = [], voiceT = 0;
function say(text, hold = 3.6) { voiceQ.push({ text, hold }); }
function updateVoice(dt) {
  const el = document.getElementById('voice');
  if (voiceT > 0) { voiceT -= dt; if (voiceT <= 0.6) el.style.opacity = 0; return; }
  if (voiceQ.length) { const v = voiceQ.shift(); el.textContent = v.text; el.style.opacity = 1; voiceT = v.hold; }
}
let fadeT = 0;
function flash(color, t = 0.5) { const f = document.getElementById('fade'); f.style.background = color; f.style.transition = 'none'; f.style.opacity = 0.9;
  requestAnimationFrame(() => { f.style.transition = `opacity ${t}s`; f.style.opacity = 0; }); }
function showPanel(id, on) { document.getElementById(id).classList.toggle('show', on); }

// ---- Collision ---------------------------------------------------------------------------------
function groundAt(x, z, maxY) {
  let g = -Infinity, ref = null; const e = 0.18;
  for (const b of world.boxes) {
    if (x >= b.min[0] - e && x <= b.max[0] + e && z >= b.min[2] - e && z <= b.max[2] + e && b.max[1] <= maxY && b.max[1] > g) { g = b.max[1]; ref = b; }
  }
  for (const d of world.discs) {
    const dx = x - d.x, dz = z - d.z;
    if (dx * dx + dz * dz <= (d.r + e) * (d.r + e) && d.y <= maxY && d.y > g) { g = d.y; ref = d; }
  }
  return { y: g, ref };
}
function pushWalls(p) {
  const R = tune.radius, H = 1.6, step = tune.step_up;
  for (const b of world.boxes) {
    if (b.max[1] <= p.y + step || b.min[1] >= p.y + H) continue;
    const cx = clamp(p.x, b.min[0], b.max[0]), cz = clamp(p.z, b.min[2], b.max[2]);
    const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= R * R) continue;
    if (d2 > 1e-9) { const d = Math.sqrt(d2); p.x = cx + dx / d * R; p.z = cz + dz / d * R; }
    else { const l = p.x - b.min[0], r = b.max[0] - p.x, n = p.z - b.min[2], f = b.max[2] - p.z, m = Math.min(l, r, n, f);
      if (m === l) p.x = b.min[0] - R; else if (m === r) p.x = b.max[0] + R; else if (m === n) p.z = b.min[2] - R; else p.z = b.max[2] + R; }
  }
  for (const d of world.discs) {
    if (d.y <= p.y + step || d.y - d.depth * 0.5 >= p.y + H) continue;
    const dx = p.x - d.x, dz = p.z - d.z, L = Math.hypot(dx, dz), min = d.r + R;
    if (L < min) { const k = L > 1e-6 ? min / L : 0; if (k) { p.x = d.x + dx * k; p.z = d.z + dz * k; } else p.x = d.x + min; }
  }
}

// ---- Gusts (Amber) --------------------------------------------------------------------------------
// 0 calm, 1 warning, 2 gust
function gustState() {
  if (!world || world.id !== 'amber') return 0;
  const c = tune.gust_every, t = (dreamT + 6) % c;
  if (t > c - tune.gust_length) return 2;
  if (t > c - tune.gust_length - tune.gust_warn) return 1;
  return 0;
}
function isSheltered(p) {
  if (player.tether) return true;
  for (const s of world.stones) {
    if (p.y < s.y - 0.5 || p.y > s.y + s.h) continue;
    // wind blows toward world.wind; you are sheltered when the stone is upwind and close
    const dx = s.x - p.x, dz = s.z - p.z; const up = -(dx * world.wind.x + dz * world.wind.z);
    const lat = Math.abs(dx * world.wind.z - dz * world.wind.x);
    if (up > 0 && up < 4.5 && lat < 1.4) return true;
  }
  return false;
}

// ---- Simulation step -------------------------------------------------------------------------------
const tmpV = new THREE.Vector3();
function step(dt) {
  simT += dt; dreamT += dt;
  // moving islands
  for (const d of world.discs) { const ny = d.baseY + (d.bob ? Math.sin(simT * d.speed + d.phase) * d.bob : 0); d.dy = ny - d.y; d.y = ny; if (d.mesh) d.mesh.position.y = ny; }
  for (const a of world.anchors) { const d = world.discs.find(dd => Math.hypot(dd.x - a.grp.position.x, dd.z - a.grp.position.z) < dd.r && dd.bob); if (d) { a.grp.position.y = a.base + (d.y - d.baseY); a.pos.y = a.grp.position.y + 2.2; } }
  if (mode !== 'play') return;
  const gs = gustState(); const gusting = gs === 2;
  player.sheltered = world.id === 'amber' && isSheltered(player.pos);
  // input → wished velocity, relative to camera
  let ix = input.x, iz = input.z;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1; if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iz += 1; if (keys.has('KeyS') || keys.has('ArrowDown')) iz -= 1;
  const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; }
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
  const wx = (fx * iz + rx * ix) * tune.walk_speed, wz = (fz * iz + rz * ix) * tune.walk_speed;
  if (il > 0.1) { const target = Math.atan2(wx, wz); let d = target - player.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); player.yaw += d * Math.min(1, dt * 12); }
  const p = player.pos, v = player.vel;
  if (player.tether) {
    // zip toward the anchor
    const a = player.tether.pos; tmpV.copy(a).sub(p); tmpV.y -= 1.2; const L = tmpV.length();
    if (L < 1.6 || !input.tether && !keys.has('KeyE') && player.tetherT > 0.25) { player.tether = null; v.multiplyScalar(0.6); v.y = Math.max(v.y, 4); events.push({ t: simT, e: 'tether-end' }); }
    else { v.copy(tmpV.multiplyScalar(tune.tether_speed / L)); player.tetherT += dt; }
  } else {
    const acc = player.grounded ? tune.ground_accel : tune.air_accel;
    const dvx = wx - v.x, dvz = wz - v.z, dl = Math.hypot(dvx, dvz), mx = acc * dt;
    if (dl > mx) { v.x += dvx / dl * mx; v.z += dvz / dl * mx; } else { v.x = wx; v.z = wz; }
    v.y -= world.gravity * dt;
    if (v.y < -40) v.y = -40;
  }
  // jump (with coyote time)
  player.airTime = player.grounded ? 0 : player.airTime + dt;
  const wantJump = keys.has('Space') || input.jump;
  if (wantJump && !player.jumpHeld && !player.tether && player.airTime < tune.coyote) { v.y = tune.jump_speed; player.grounded = false; player.airTime = 1; sfx('jump'); events.push({ t: simT, e: 'jump' }); }
  player.jumpHeld = wantJump;
  // outside pushes: water current, wind
  let ex = 0, ez = 0;
  if (player.grounded) for (const wa of world.waters) if (p.x > wa.x0 && p.x < wa.x1 && p.z > wa.z0 && p.z < wa.z1 && Math.abs(p.y - wa.y) < 0.2) { ex += wa.dx * tune.water_push; ez += wa.dz * tune.water_push; }
  if (gusting && !player.sheltered && !player.tether) {
    if (player.grounded) { ex += world.wind.x * tune.wind_ground; ez += world.wind.z * tune.wind_ground; }
    else { v.x += world.wind.x * tune.wind_air * dt; v.z += world.wind.z * tune.wind_air * dt; }
  }
  const prevY = p.y;
  p.x += (v.x + ex) * dt; p.z += (v.z + ez) * dt; p.y += v.y * dt;
  pushWalls(p);
  // ground
  const wasGrounded = player.grounded;
  const g = groundAt(p.x, p.z, Math.max(prevY, p.y) + tune.step_up + (wasGrounded ? 0.0 : 0));
  if (v.y <= 0 && (p.y <= g.y + 0.001 || (wasGrounded && p.y - g.y < tune.step_up + 0.05))) {
    if (!wasGrounded && v.y < -12) { sfx('land'); }
    p.y = g.y; v.y = 0; player.grounded = true; player.ground = g.ref;
    if (g.ref && g.ref.safe && !gusting) {
      // remember a safe spot a little inside the surface
      const s = player.safe; s.copy(p);
      if (g.ref.min) { s.x = clamp(s.x, g.ref.min[0] + 0.7, g.ref.max[0] - 0.7); s.z = clamp(s.z, g.ref.min[2] + 0.7, g.ref.max[2] - 0.7); }
      else { const dx = s.x - g.ref.x, dz = s.z - g.ref.z, L = Math.hypot(dx, dz), m = Math.max(0, g.ref.r - 1.2); if (L > m) { s.x = g.ref.x + dx / L * m; s.z = g.ref.z + dz / L * m; } }
      player.safeYaw = player.yaw;
    }
  } else { player.grounded = false; player.ground = null; }
  // ceilings (simple): bump your head on the underside of boxes
  if (v.y > 0) for (const b of world.boxes) if (p.x > b.min[0] && p.x < b.max[0] && p.z > b.min[2] && p.z < b.max[2] && p.y + 1.6 > b.min[1] && prevY + 1.6 <= b.min[1] + 0.01) { p.y = b.min[1] - 1.6; v.y = 0; }
  // fell out of the dream
  if (p.y < world.killY) fallOut();
  // doors (Lilac)
  player.doorCd -= dt;
  if (player.doorCd <= 0) for (const d of world.doors) {
    tmpV.copy(p).sub(d.pos); const a = tmpV.x * d.n.x + tmpV.z * d.n.z, lat = tmpV.x * d.n.z - tmpV.z * d.n.x;
    const into = v.x * d.n.x + v.z * d.n.z;
    if (Math.abs(lat) < 0.62 && a > -0.35 && a < 0.62 && p.y > d.pos.y - 0.3 && p.y < d.pos.y + 1.4 && into < -0.5) { goThroughDoor(d); break; }
  }
  // fragments
  for (const f of world.frags) if (!f.got && p.distanceTo(f.pos) < 1.35 + 0.8 && Math.abs(p.y + 0.8 - f.pos.y) < 1.6) collect(f);
  // gates
  for (const gt of world.gates) if (gt.open && Math.hypot(p.x - gt.pos.x, p.z - gt.pos.z) < 1.1 && Math.abs(p.y - gt.pos.y) < 1) { enterGate(gt); break; }
  if (world.wakeGate && Math.hypot(p.x - world.wakeGate.pos.x, p.z - world.wakeGate.pos.z) < 1.2 && Math.abs(p.y - world.wakeGate.pos.y) < 1.2) { enterGate({ target: 'hub' }); }
  // pulse
  player.pulseT -= dt;
  if ((keys.has('KeyF') || input.pulse || mouseRight) && player.pulseT <= 0) doPulse();
  // tether
  if ((keys.has('KeyE') || input.tether) && !player.tether && world.id === 'amber') tryTether();
  // hollows
  updateHollows(dt, gs);
  // hurt timer
  player.hurtT -= dt;
  // walk animation phase
  const sp = Math.hypot(v.x, v.z); if (player.grounded) player.walkPhase += sp * dt * 2.1;
}
function fallOut() {
  events.push({ t: simT, e: 'fall' });
  player.pos.copy(player.safe); player.pos.y += 0.05; player.vel.set(0, 0, 0); player.tether = null; player.yaw = player.safeYaw;
  flash(world.id === 'amber' ? '#f3d29c' : '#fbe3f0', 0.6); sfx('fall'); resetScarf();
  if (!fellOnce) { fellOnce = true; say('You fell out of the dream... and back in. Falling only costs you time.', 3.4); }
}
let fellOnce = false;
function goThroughDoor(d) {
  const other = world.doors.find(o => o !== d && o.pair[0] === d.pair[0] && o.pair.split('-')[0] === d.pair.split('-')[0]);
  if (!other) return;
  const ang = v => Math.atan2(v.x, v.z);
  const delta = ang(other.n) - ang(d.n.clone().negate());
  const rot = (vx, vz) => [vx * Math.cos(delta) + vz * Math.sin(delta), -vx * Math.sin(delta) + vz * Math.cos(delta)];
  const [vx, vz] = rot(player.vel.x, player.vel.z); player.vel.x = vx; player.vel.z = vz;
  player.pos.set(other.pos.x + other.n.x * 1.15, other.pos.y + 0.02, other.pos.z + other.n.z * 1.15);
  player.yaw += delta; camYaw += delta; player.doorCd = 0.7; resetScarf();
  camTarget.copy(player.pos).add(new THREE.Vector3(0, tune.cam_height, 0));
  flash('#ffffff', 0.45); sfx('door'); events.push({ t: simT, e: 'door', from: d.pair, to: other.pair });
  if (!doorTold) { doorTold = true; say('That was not the room behind the wall.', 3); }
}
let doorTold = false;
function collect(f) {
  f.got = true; f.grp.visible = false; save[world.id][f.idx] = true; persist();
  sfx('frag'); flash('#e9d8ff', 0.7); events.push({ t: simT, e: 'fragment', world: world.id, idx: f.idx });
  player.lucidity = Math.min(tune.lucidity, player.lucidity + 1);
  const n = save[world.id].filter(Boolean).length;
  const lines = world.id === 'lilac'
    ? ['A Dream Fragment. It hums like a held breath.', 'Another one. In it, a door opens onto a door.', 'The last piece of this dream. A way out is opening.']
    : ['A Dream Fragment, warm as sand at noon.', 'This one shows the same storm... from inside a different dream.', 'The storm falls quiet for a moment. A way out is opening.'];
  say(lines[n - 1] || lines[0]);
  if (n === 3) spawnWakeGate();
  updateHud();
}
function spawnWakeGate() {
  // a gate back to the Threshold appears just ahead of you, on solid ground
  const fwd = new THREE.Vector3(Math.sin(player.yaw), 0, Math.cos(player.yaw));
  let pos = player.pos.clone().addScaledVector(fwd, 3);
  const g = groundAt(pos.x, pos.z, player.pos.y + 0.5); if (!isFinite(g.y) || Math.abs(g.y - player.pos.y) > 0.6) pos = player.pos.clone().addScaledVector(fwd, -2.5);
  const gg = groundAt(pos.x, pos.z, player.pos.y + 0.5); if (!isFinite(gg.y) || Math.abs(gg.y - player.pos.y) > 0.6) pos = player.pos.clone().add(new THREE.Vector3(0.01, 0, 0.01));
  const tmp = { gates: [], anim: world.anim, group: world.group };
  const gate = addGate(tmp, pos.x, player.pos.y, pos.z, Math.atan2(fwd.x, fwd.z) + Math.PI, '#ffffff', world.id === 'lilac' ? '#ff9ccc' : '#ffb45a', 'hub', 'Back to the Threshold');
  world.wakeGate = gate; player.doorCd = 1;
  if (pos.distanceTo(player.pos) < 0.5) { player.pos.addScaledVector(fwd, -2); }
}
function enterGate(g) {
  if (g.target === 'fault') { mode = 'ending'; save.ended = true; persist(); showEnding(); return; }
  flash('#ffffff', 0.8); sfx('gate');
  const from = world.id;
  if (g.target === 'hub') {
    const gate = from === 'lilac' ? worlds.hub.lilacGate : from === 'amber' ? worlds.hub.amberGate : null;
    const pos = gate ? gate.pos.clone().multiplyScalar(0.62) : worlds.hub.start;
    setWorld('hub', { pos, yaw: gate ? Math.atan2(gate.pos.x, gate.pos.z) : 0 });
    const n = fragCount();
    say(n >= 6 ? 'All six fragments. The dark gate is open now.' : `The Dream Well holds ${n} of 6 fragments.`);
  } else {
    setWorld(g.target); showRuleCard();
  }
}

// ---- Light pulse, tether, Hollows ----------------------------------------------------------------
let pulseAnim = 0;
function doPulse() {
  player.pulseT = tune.pulse_cooldown; pulseAnim = 0.001; sfx('pulse'); events.push({ t: simT, e: 'pulse' });
  for (const h of world.hollows) if (h.alive && h.pos.distanceTo(tmpV.copy(player.pos).setY(player.pos.y + 0.9)) < tune.pulse_radius) {
    h.alive = false; h.dying = 0.001; events.push({ t: simT, e: 'hollow-gone' });
  }
}
function tryTether() {
  let best = null, bs = -1;
  camera.getWorldDirection(tmpV);
  for (const a of world.anchors) {
    const d = a.pos.clone().sub(player.pos); const L = d.length(); if (L > tune.tether_range || L < 2.5) continue;
    const facing = d.normalize().dot(tmpV); const s = facing - L / 200;
    if (facing > 0.55 && s > bs) { bs = s; best = a; }
  }
  if (best) { player.tether = best; player.tetherT = 0; sfx('tether'); events.push({ t: simT, e: 'tether' }); if (!tetherTold) { tetherTold = true; say('Hold E (or the button) and the light carries you.', 3); } }
}
let tetherTold = false;
function nearestAnchorInView() {
  if (!world.anchors.length) return null; camera.getWorldDirection(tmpV);
  for (const a of world.anchors) { const d = a.pos.clone().sub(player.pos); const L = d.length(); if (L <= tune.tether_range && L > 2.5 && d.normalize().dot(tmpV) > 0.55) return a; }
  return null;
}
const ndc = new THREE.Vector3();
function updateHollows(dt, gs) {
  for (const h of world.hollows) {
    if (!h.alive) {
      if (h.dying > 0) { h.dying += dt; const k = h.dying / 0.7; h.grp.scale.setScalar(1 + k * 1.6); h.puffs.forEach(s => s.material.opacity = Math.max(0, 0.85 * (1 - k)));
        h.eyeM.color.setScalar(Math.max(0, 1 - k)); if (k >= 1) { h.dying = 0; h.grp.visible = false; } }
      continue;
    }
    const target = tmpV.copy(player.pos); target.y += 0.9;
    const dist = h.pos.distanceTo(target);
    // the rule decides when a Hollow may move
    let canMove;
    if (world.id === 'lilac') {
      ndc.copy(h.pos).project(camera);
      h.seen = ndc.z < 1 && Math.abs(ndc.x) < 0.95 && Math.abs(ndc.y) < 0.95 && dist < 45;
      canMove = !h.seen;
    } else { h.seen = false; canMove = gs === 2; }
    h.moving = canMove && dist < 20;
    if (h.moving) {
      const sp = world.id === 'lilac' ? tune.hollow_speed_lilac : tune.hollow_speed_amber;
      const d = target.clone().sub(h.pos); d.y *= 0.7; const L = d.length();
      if (L > 0.01) h.pos.addScaledVector(d, Math.min(1, sp * dt / L));
    } else if (!h.seen) { h.pos.y += Math.sin(simT * 1.5 + h.phase) * 0.003; }
    // look
    h.grp.lookAt(player.pos.x, h.pos.y, player.pos.z);
    const jit = h.seen ? 0.02 : 0;
    h.puffs.forEach((s, i) => { s.material.rotation += dt * (h.moving ? 1.2 : 0.25) * (i % 2 ? 1 : -1); s.position.x += (Math.sin(simT * 30 + i) * jit); });
    h.eyeM.color.copy(h.eyeColor).multiplyScalar(h.moving ? 1.4 : 0.55);
    // touch
    if (dist < 1.05 && player.hurtT <= 0) hurt(h);
  }
}
function hurt(h) {
  player.lucidity -= 1; player.hurtT = tune.hurt_time; sfx('hurt'); events.push({ t: simT, e: 'hurt', left: player.lucidity });
  const k = player.pos.clone().sub(h.pos).setY(0).normalize().multiplyScalar(7); player.vel.x = k.x; player.vel.z = k.z; player.vel.y = 5; player.grounded = false;
  const el = document.getElementById('hurt'); el.style.opacity = 1; setTimeout(() => el.style.opacity = 0, 280);
  if (!hurtTold) { hurtTold = true; say(world.id === 'lilac' ? 'They move when you look away. Turn and face them, then use your light (F).' : 'The sand ones ride the gusts. Light them up (F) before the wind does.', 4); }
  updateHud();
  if (player.lucidity <= 0) { mode = 'woke'; showPanel('woke', true); events.push({ t: simT, e: 'woke' }); releasePointer(); }
}
let hurtTold = false;

// ---- Visual update (every frame) ------------------------------------------------------------------
const camRay = new THREE.Raycaster();
function updateVisuals(dt) {
  const t = simT;
  world.anim.forEach(f => f(t, dt));
  // hero
  hero.position.copy(player.pos); hero.rotation.y = player.yaw;
  const sp = Math.hypot(player.vel.x, player.vel.z);
  const swing = player.grounded ? Math.sin(player.walkPhase) * Math.min(1, sp / 4) * 0.8 : 0.5;
  hero.legs[0].rotation.x = swing; hero.legs[1].rotation.x = player.grounded ? -swing : -0.3;
  hero.arms[0].rotation.x = -swing * 0.8; hero.arms[1].rotation.x = swing * 0.8;
  hero.arms[0].rotation.z = player.grounded ? 0.12 : 0.6; hero.arms[1].rotation.z = player.grounded ? -0.12 : -0.6;
  if (player.tether) { hero.arms[1].rotation.x = -2.4; }
  hero.visible = !(player.hurtT > 0 && Math.floor(player.hurtT * 14) % 2 === 0);
  hero.light.intensity = 2.2 + Math.sin(t * 3) * 0.3 + (pulseAnim > 0 ? 6 * (1 - pulseAnim / 0.5) : 0);
  updateScarf(dt);
  // fragments
  for (const f of world.frags) if (!f.got) { f.gem.rotation.y = t * 1.4; f.grp.position.y = f.base + Math.sin(t * 1.6 + f.idx) * 0.18; f.pos.y = f.grp.position.y; }
  // pulse
  if (pulseAnim > 0) { pulseAnim += dt; const k = pulseAnim / 0.5; const r = tune.pulse_radius * Math.min(1, k * 1.2);
    pulseRing.position.set(player.pos.x, player.pos.y + 0.1, player.pos.z); pulseRing.scale.setScalar(Math.max(0.01, r)); pulseRing.material.opacity = Math.max(0, 1 - k);
    pulseSphere.position.set(player.pos.x, player.pos.y + 0.9, player.pos.z); pulseSphere.scale.setScalar(Math.max(0.01, r * 0.8)); pulseSphere.material.opacity = Math.max(0, 0.35 * (1 - k));
    if (k >= 1) { pulseAnim = 0; pulseRing.material.opacity = 0; pulseSphere.material.opacity = 0; } }
  // tether beam: a crackling tube from the hand to the crystal
  if (tetherMesh) { scene.remove(tetherMesh); tetherMesh.geometry.dispose(); tetherMesh = null; }
  if (player.tether && mode === 'play') {
    const a = new THREE.Vector3(0.3, 1.4, 0.3).applyAxisAngle(new THREE.Vector3(0, 1, 0), player.yaw).add(player.pos), b = player.tether.pos;
    const pts = []; for (let i = 0; i <= 16; i++) { const k = i / 16; const pnt = a.clone().lerp(b, k); const j = Math.sin(k * Math.PI) * 0.35;
      pnt.x += Math.sin(t * 40 + i * 2.1) * j; pnt.y += Math.cos(t * 37 + i * 1.7) * j; pnt.z += Math.sin(t * 33 + i * 3.1) * j; pts.push(pnt); }
    const curve = new THREE.CatmullRomCurve3(pts);
    tetherMesh = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.09, 6, false), tetherMat); const inner = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.03, 4, false), tetherCore);
    tetherMesh.add(outer, inner); tetherMesh.geometry = { dispose() { outer.geometry.dispose(); inner.geometry.dispose(); } }; scene.add(tetherMesh);
  }
  // world specifics
  if (world.motes) { world.motes.rotation.y = t * 0.01; world.motes.position.y = Math.sin(t * 0.2) * 0.6; }
  if (world.waterSplash) { const a = world.waterSplash.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * (1.5 + (i % 5) * 0.4); if (y < 0.05) y = 4; a.setY(i, y); } a.needsUpdate = true; }
  if (world.id === 'amber') {
    const gs = gustState();
    world.storm.forEach(s => { s.s.material.rotation += dt * s.spin * (gs === 2 ? 4 : 1); s.s.position.x = s.x0 + Math.sin(t * 0.05 + s.spin * 100) * 6 - (gs === 2 ? 4 : 0); });
    const d = world.dust; d.material.opacity = damp(d.material.opacity, gs === 2 ? 0.75 : gs === 1 ? 0.18 : 0.04, 3, dt);
    const a = d.geometry.attributes.position; const spd = gs === 2 ? 26 : 3;
    for (let i = 0; i < a.count; i++) { let x = a.getX(i) + world.wind.x * spd * dt * (0.7 + (i % 7) * 0.08); if (x < player.pos.x - 40) x += 80; if (x > player.pos.x + 40) x -= 80; a.setX(i, x);
      a.setZ(i, (a.getZ(i) - player.pos.z + 50 + 100) % 100 - 50 + player.pos.z); a.setY(i, a.getY(i)); }
    a.needsUpdate = true; d.position.y = player.pos.y - 6;
    scene.fog.density = damp(scene.fog.density, gs === 2 ? 0.0095 : 0.0038, 2, dt);
    const st = document.getElementById('storm'); const stTxt = gs === 1 ? 'The storm breathes in' : gs === 2 ? (player.sheltered ? 'Sheltered' : 'The storm exhales') : '';
    st.style.opacity = stTxt ? 1 : 0; if (stTxt) st.textContent = stTxt;
    // lightning flicker deep in the storm
    const bl = world.bolt; if (bl.material.opacity > 0) bl.material.opacity -= dt * 3;
    if (rngVis() < dt * 0.25) { const p0 = new THREE.Vector3(70 + rngVis() * 60, 80, -120 + rngVis() * 160); const arr = bl.geometry.attributes.position;
      for (let i = 0; i < 12; i++) { arr.setXYZ(i, p0.x + (rngVis() - .5) * 8, p0.y - i * 9, p0.z + (rngVis() - .5) * 8); } arr.needsUpdate = true; bl.material.opacity = 1; }
  }
  // prompt
  const prompt = document.getElementById('prompt'); let ptxt = '';
  if (mode === 'play' && world.id === 'amber' && !player.tether && nearestAnchorInView()) ptxt = touchDevice ? 'Tether: reach the blue crystal' : 'E: tether to the blue crystal';
  if (mode === 'play' && world.id === 'hub' && worlds.hub.faultGate && !worlds.hub.faultGate.open && player.pos.distanceTo(worlds.hub.faultGate.pos) < 3) ptxt = 'Sealed. It needs all six fragments.';
  prompt.style.display = ptxt ? 'block' : 'none'; prompt.textContent = ptxt;
  // shadows follow the player
  if (world.sun) { world.sun.position.copy(player.pos).addScaledVector(world.sunDir, 60); world.sun.target.position.copy(player.pos); }
  if (world.sky) world.sky.position.copy(camera.position);
  // camera
  const tgt = tmpV.copy(player.pos); tgt.y += tune.cam_height;
  camTarget.x = damp(camTarget.x, tgt.x, 14, dt); camTarget.z = damp(camTarget.z, tgt.z, 14, dt); camTarget.y = damp(camTarget.y, tgt.y, 9, dt);
  if (mode === 'title') { camYaw += dt * 0.05; }
  const dir = new THREE.Vector3(Math.sin(camYaw) * Math.cos(camPitch), Math.sin(camPitch), Math.cos(camYaw) * Math.cos(camPitch));
  let want = tune.cam_dist * (mode === 'title' ? 1.9 : 1);
  camRay.set(camTarget, dir); camRay.far = want;
  const hit = camRay.intersectObjects(world.occluders, false)[0];
  if (hit) want = Math.max(1.2, hit.distance - 0.3);
  camDist = want < camDist ? want : damp(camDist, want, 4, dt);
  camera.position.copy(camTarget).addScaledVector(dir, camDist);
  camera.lookAt(camTarget);
  if (bloom) bloom.strength = world.id === 'amber' ? 0.42 : world.id === 'hub' ? 0.75 : 0.38;
}
let visSeed = 99; function rngVis() { visSeed = (visSeed * 16807) % 2147483647; return visSeed / 2147483647; } // visual-only flicker

// ---- Sound (made in code) -------------------------------------------------------------------------
let ac = null, master = null, padNodes = [], windGain = null, muted = params.get('mute') === '1';
function audioInit() {
  if (ac || muted) return;
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = tune.volume * 0.6; master.connect(ac.destination);
  const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = ac.createBufferSource(); n.buffer = buf; n.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = 0.6;
  windGain = ac.createGain(); windGain.gain.value = 0; n.connect(f); f.connect(windGain); windGain.connect(master); n.start();
  audioDream(world ? world.id : 'hub');
}
function audioDream(id) {
  if (!ac) return; const now = ac.currentTime;
  padNodes.forEach(o => { o.g.gain.setTargetAtTime(0, now, 0.6); o.o.stop(now + 3); }); padNodes = [];
  const chords = { hub: [110, 164.8, 220, 277.2], lilac: [261.6, 329.6, 392, 493.9], amber: [98, 146.8, 196, 233.1] };
  (chords[id] || chords.hub).forEach((fr, i) => { const o = ac.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = fr; o.detune.value = (i - 1.5) * 6;
    const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.035 / (1 + i * 0.4), now, 1.5); o.connect(g); g.connect(master); o.start(); padNodes.push({ o, g }); });
}
function tone(freq, dur, type = 'sine', vol = 0.15, slide = 0) {
  if (!ac) return; const now = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(freq, now);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), now + dur);
  g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.0001, now + dur); o.connect(g); g.connect(master); o.start(now); o.stop(now + dur + 0.05);
}
function sfx(k) {
  if (!ac) return;
  if (k === 'jump') tone(420, 0.16, 'sine', 0.06, 1.6);
  else if (k === 'land') tone(120, 0.12, 'sine', 0.08, 0.6);
  else if (k === 'frag') [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => tone(f, 0.6, 'sine', 0.08), i * 90));
  else if (k === 'door') { tone(300, 0.5, 'triangle', 0.08, 2.5); tone(600, 0.4, 'sine', 0.05, 0.5); }
  else if (k === 'gate') [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.9, 'triangle', 0.06), i * 70));
  else if (k === 'pulse') { tone(900, 0.45, 'sine', 0.09, 0.3); tone(1800, 0.3, 'sine', 0.03, 0.5); }
  else if (k === 'hurt') { tone(90, 0.4, 'sawtooth', 0.09, 0.5); }
  else if (k === 'fall') tone(500, 0.7, 'sine', 0.07, 0.25);
  else if (k === 'tether') tone(200, 0.5, 'sawtooth', 0.05, 4);
}

// ---- Input ------------------------------------------------------------------------------------------
let mouseRight = false, locked = false;
addEventListener('keydown', e => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.repeat) { keys.add(e.code); return; }
  keys.add(e.code); audioInit();
  if ((e.code === 'Escape' || e.code === 'KeyP') && mode === 'play') pause(true);
  else if ((e.code === 'KeyP') && mode === 'paused') pause(false);
  else if (mode === 'rule' && (e.code === 'Enter' || e.code === 'Space')) closeRuleCard();
  else if (mode === 'title' && e.code === 'Enter') startGame();
  if (e.code === 'KeyM') { muted = !muted; if (master) master.gain.value = muted ? 0 : tune.volume * 0.6; }
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); if (mode === 'play') pause(true); });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('mousedown', e => {
  audioInit();
  if (mode !== 'play') return;
  if (!locked && !touchDevice && canvas.requestPointerLock) { try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (err) {} }
  if (e.button === 2) mouseRight = true;
});
addEventListener('mouseup', e => { if (e.button === 2) mouseRight = false; });
document.addEventListener('pointerlockchange', () => { const was = locked; locked = document.pointerLockElement === canvas; if (was && !locked && mode === 'play') pause(true); });
let dragging = false, lastMX = 0, lastMY = 0;
canvas.addEventListener('mousemove', e => {
  if (mode !== 'play' && mode !== 'title') return;
  if (locked) { camYaw -= e.movementX * tune.mouse_sens; camPitch = clamp(camPitch + e.movementY * tune.mouse_sens, -0.35, 1.2); }
  else if (e.buttons & 1 && !touchDevice) { camYaw -= (e.clientX - lastMX) * tune.mouse_sens * 1.4; camPitch = clamp(camPitch + (e.clientY - lastMY) * tune.mouse_sens * 1.4, -0.35, 1.2); }
  lastMX = e.clientX; lastMY = e.clientY;
});
function releasePointer() { if (document.exitPointerLock && locked) document.exitPointerLock(); }
// touch: stick on the left, drag anywhere else to look
const stick = document.getElementById('stick'), knob = document.getElementById('knob');
let stickId = null, lookId = null, lookX = 0, lookY = 0;
stick.addEventListener('touchstart', e => { e.preventDefault(); audioInit(); const t = e.changedTouches[0]; stickId = t.identifier; moveStick(t); }, { passive: false });
function moveStick(t) { const r = stick.getBoundingClientRect(); let dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2); const L = Math.hypot(dx, dy), m = r.width / 2;
  if (L > m) { dx *= m / L; dy *= m / L; } input.x = dx / m; input.z = -dy / m; knob.style.transform = `translate(${dx}px,${dy}px)`; }
addEventListener('touchmove', e => { for (const t of e.changedTouches) { if (t.identifier === stickId) moveStick(t);
  else if (t.identifier === lookId) { camYaw -= (t.clientX - lookX) * tune.touch_sens; camPitch = clamp(camPitch + (t.clientY - lookY) * tune.touch_sens, -0.35, 1.2); lookX = t.clientX; lookY = t.clientY; } } }, { passive: true });
addEventListener('touchend', e => { for (const t of e.changedTouches) { if (t.identifier === stickId) { stickId = null; input.x = input.z = 0; knob.style.transform = ''; } if (t.identifier === lookId) lookId = null; } });
addEventListener('touchcancel', () => { stickId = lookId = null; input.x = input.z = 0; knob.style.transform = ''; });
canvas.addEventListener('touchstart', e => { audioInit(); const t = e.changedTouches[0]; if (lookId === null) { lookId = t.identifier; lookX = t.clientX; lookY = t.clientY; } }, { passive: true });
const holdBtn = (id, key) => { const el = document.getElementById(id);
  el.addEventListener('touchstart', e => { e.preventDefault(); audioInit(); input[key] = true; }, { passive: false });
  el.addEventListener('touchend', e => { e.preventDefault(); input[key] = false; }, { passive: false }); };
holdBtn('tJump', 'jump'); holdBtn('tPulse', 'pulse'); holdBtn('tTether', 'tether');
document.getElementById('tPause').addEventListener('touchstart', e => { e.preventDefault(); if (mode === 'play') pause(true); }, { passive: false });

// ---- Screens ---------------------------------------------------------------------------------------
function startGame() {
  audioInit(); showPanel('title', false); mode = 'play';
  document.getElementById('hud').style.display = 'block';
  document.getElementById('rule').style.display = 'block';
  if (touchDevice) { document.getElementById('touch').style.display = 'block'; document.body.classList.add('touch'); }
  setWorld('hub');
  say(fragCount() ? `Welcome back. The Dream Well holds ${fragCount()} of 6 fragments.` : 'You are standing between dreams. They are breaking apart.', 4);
  if (!fragCount()) { say('Two gates are still open. Pick one and step through.', 3.6); }
  events.push({ t: simT, e: 'start' });
}
function showRuleCard() {
  mode = 'rule'; releasePointer();
  document.getElementById('rcName').textContent = world.name;
  document.getElementById('rcLines').innerHTML = world.rules.map(r => `<div class="ruleLine">${esc(r)}</div>`).join('');
  showPanel('ruleCard', true);
}
function closeRuleCard() { showPanel('ruleCard', false); mode = 'play'; (world.voice || []).forEach(v => say(v, 3.8)); }
function pause(on) {
  if (on) { if (mode !== 'play') return; mode = 'paused'; releasePointer(); document.getElementById('pauseRule').innerHTML = world.rules.map(esc).join('<br>'); showPanel('pause', true); keys.clear(); }
  else { mode = 'play'; showPanel('pause', false); }
}
function showEnding() {
  releasePointer(); const m = Math.floor(save.time / 60), s = Math.floor(save.time % 60);
  document.getElementById('endTime').textContent = `Time dreaming: ${m} min ${s} s`;
  showPanel('ending', true); sfx('gate'); events.push({ t: simT, e: 'ending' });
}
function resetSave() { save = { lilac: [false, false, false], amber: [false, false, false], time: 0, ended: false }; persist(); fellOnce = doorTold = tetherTold = hurtTold = false; }
document.getElementById('bStart').onclick = startGame;
document.getElementById('bNew').onclick = () => { resetSave(); startGame(); };
document.getElementById('bRule').onclick = closeRuleCard;
document.getElementById('bResume').onclick = () => pause(false);
document.getElementById('bHub').onclick = () => { showPanel('pause', false); mode = 'play'; enterGate({ target: 'hub' }); };
document.getElementById('bQuality').onclick = () => { quality = quality === 'high' ? 'low' : 'high'; try { localStorage.setItem('dreamrunner.q', quality); } catch (e) {} applyQuality(); };
document.getElementById('bRetry').onclick = () => { showPanel('woke', false); mode = 'play'; const id = world.id; setWorld(id); say('Again. Slower this time.', 2.5); };
document.getElementById('bEndHub').onclick = () => { showPanel('ending', false); mode = 'play'; setWorld('hub'); };
document.getElementById('bEndNew').onclick = () => { showPanel('ending', false); resetSave(); mode = 'play'; setWorld('hub'); updateHubGates(); say('A new night. The dreams are breaking again.'); };
if (fragCount() > 0) { document.getElementById('bStart').textContent = 'Continue'; document.getElementById('bNew').style.display = ''; }
if (touchDevice) document.getElementById('keyList').innerHTML = '<span>Left stick</span><span>move</span><span>Drag</span><span>look</span><span>Jump · Light</span><span>jump · light pulse</span><span>Tether</span><span>in the Amber Drift</span>';

// ---- Loop ------------------------------------------------------------------------------------------
let last = performance.now() / 1000, acc = 0;
function frame() {
  const now = performance.now() / 1000; let dt = Math.min(0.1, now - last); last = now;
  if (mode === 'play' || mode === 'title' || mode === 'rule') { acc += dt; while (acc >= STEP) { step(STEP); acc -= STEP; if (mode === 'play') save.time += STEP; } }
  else acc = 0;
  updateVoice(dt);
  updateVisuals(mode === 'paused' || mode === 'woke' ? 0 : dt);
  if (composer) composer.render(); else renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
setInterval(() => { if (mode === 'play') persist(); }, 5000);
setWorld(params.get('world') && worlds[params.get('world')] ? params.get('world') : 'lilac');
camYaw = 0.6; camPitch = 0.38;
applyQuality();
requestAnimationFrame(frame);

// ---- Hooks for checks ------------------------------------------------------------------------------
window.game = {
  get mode() { return mode; }, get world() { return world.id; }, player, get save() { return save; }, events, worlds, keys, input,
  start: startGame, closeRule: closeRuleCard, setWorld: (id, opts) => setWorld(id, opts), enter: (id) => enterGate({ target: id }),
  step: (n = 1) => { for (let i = 0; i < n; i++) step(STEP); updateVisuals(STEP); },
  render: () => { updateVisuals(STEP); if (composer) composer.render(); else renderer.render(scene, camera); },
  teleport: (x, y, z, yaw) => { player.pos.set(x, y, z); player.vel.set(0, 0, 0); if (yaw != null) { player.yaw = yaw + Math.PI; camYaw = yaw; } camTarget.set(x, y + tune.cam_height, z); resetScarf(); },
  cam: (yaw, pitch) => { camYaw = yaw; if (pitch != null) camPitch = pitch; },
  get camYaw() { return camYaw; }, gust: () => gustState(), get dreamT() { return dreamT; }, set dreamT(v) { dreamT = v; },
  fragCount, reset: resetSave, quality: () => quality, storageOk: () => storageOk,
};
})();
