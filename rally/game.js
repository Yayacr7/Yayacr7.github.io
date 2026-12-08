/* Skyforge Rally: an original arcade kart racer.
   Plain JavaScript + the cut-down three.js r187 build already in ../vendor/three/.
   Ideas borrowed (not code) from the libraries Yaya pasted:
     Terrain3D      -> sculpted heightmap terrain, painted by height/slope, road carved in
     Effekseer      -> GPU particle effects (sparks, flames, dust, confetti)
     ozz-animation  -> drivers posed by a small rig with blended poses
     Jolt Physics   -> arcade kart physics: grip, drift slide, gravity, jumps, walls, bumps
     meshoptimizer / bgfx -> all scenery merged into a few big meshes (few draw calls)  */
(() => {
'use strict';
const T = window.THREE;
const $ = id => document.getElementById(id);
function fail(msg) { const e = $('err'); e.textContent = msg; e.classList.remove('hide'); }
if (!T) { fail('The 3D engine file did not load. Check your connection and reload.'); return; }

// ------------------------------------------------------------------ helpers
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const wrapA = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
let SEED = 20261208;
const srnd = () => (SEED = (Math.imul(SEED, 1664525) + 1013904223) >>> 0) / 4294967296;
const rnd = Math.random;
const lin = c => Math.pow(c, 2.2);
function hash2(x, z) { let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function vn(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
  return (a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz) * 2 - 1;
}
const fmt = t => { if (!isFinite(t)) return '--:--.--'; const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); };
const ord = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const store = { get(k, d) { try { const v = localStorage.getItem('rally.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('rally.' + k, JSON.stringify(v)); } catch (e) {} } };

// ------------------------------------------------------------------ track
const CP = [[0,0,-260],[120,0,-262],[220,6,-225],[272,14,-135],[245,20,-40],[282,12,50],[252,3,150],[165,0,205],[95,4,140],
  [22,9,190],[-60,13,250],[-160,8,232],[-242,2,162],[-205,0,72],[-262,-1,-18],[-232,4,-120],[-150,9,-150],[-100,5,-232]];
const HALF = 9, WALL = 24, CELL = 40;
let N, L, STEP, X, Y, Z, TX, TZ, RX, RZ, CURV;
const HASH = new Map();
const hkey = (cx, cz) => (cx + 200) * 1000 + (cz + 200);
function cr(a, b, c, d, t) { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3); }
function buildTrack() {
  const n = CP.length, dense = [];
  for (let i = 0; i < n; i++) {
    const p0 = CP[(i - 1 + n) % n], p1 = CP[i], p2 = CP[(i + 1) % n], p3 = CP[(i + 2) % n];
    for (let k = 0; k < 80; k++) { const t = k / 80; dense.push([cr(p0[0],p1[0],p2[0],p3[0],t), cr(p0[1],p1[1],p2[1],p3[1],t), cr(p0[2],p1[2],p2[2],p3[2],t)]); }
  }
  const m = dense.length, cum = new Float64Array(m + 1);
  for (let i = 1; i <= m; i++) { const a = dense[i - 1], b = dense[i % m]; cum[i] = cum[i - 1] + Math.hypot(b[0] - a[0], b[2] - a[2]); }
  L = cum[m]; N = Math.round(L / 2); STEP = L / N;
  X = new Float32Array(N); Y = new Float32Array(N); Z = new Float32Array(N);
  TX = new Float32Array(N); TZ = new Float32Array(N); RX = new Float32Array(N); RZ = new Float32Array(N); CURV = new Float32Array(N);
  let j = 0;
  for (let i = 0; i < N; i++) {
    const s = i * STEP; while (j < m - 1 && cum[j + 1] < s) j++;
    const t = (s - cum[j]) / (cum[j + 1] - cum[j]), a = dense[j], b = dense[(j + 1) % m];
    X[i] = lerp(a[0], b[0], t); Y[i] = lerp(a[1], b[1], t); Z[i] = lerp(a[2], b[2], t);
  }
  for (let i = 0; i < N; i++) {
    const a = (i - 1 + N) % N, b = (i + 1) % N, dx = X[b] - X[a], dz = Z[b] - Z[a], l = Math.hypot(dx, dz);
    TX[i] = dx / l; TZ[i] = dz / l; RX[i] = -TZ[i]; RZ[i] = TX[i];
  }
  for (let i = 0; i < N; i++) { const b = (i + 12) % N; CURV[i] = wrapA(Math.atan2(TX[b], TZ[b]) - Math.atan2(TX[i], TZ[i])); }
  for (let i = 0; i < N; i++) { const k = hkey(Math.floor(X[i] / CELL), Math.floor(Z[i] / CELL)); if (!HASH.has(k)) HASH.set(k, []); HASH.get(k).push(i); }
}
function projSeg(a, x, z, o) {
  const b = (a + 1) % N, vx = X[b] - X[a], vz = Z[b] - Z[a];
  const t = clamp(((x - X[a]) * vx + (z - Z[a]) * vz) / (vx * vx + vz * vz), 0, 1);
  const px = X[a] + vx * t, pz = Z[a] + vz * t, d2 = (x - px) * (x - px) + (z - pz) * (z - pz);
  o.a = a; o.t = t; o.px = px; o.pz = pz; o.d2 = d2; return o;
}
const _pA = {}, _pB = {};
function trackInfo(x, z, o) {
  const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); let best = -1, bd = 1e18;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const arr = HASH.get(hkey(cx + a, cz + b)); if (!arr) continue;
    for (let q = 0; q < arr.length; q++) { const i = arr[q], dx = X[i] - x, dz = Z[i] - z, d = dx * dx + dz * dz; if (d < bd) { bd = d; best = i; } }
  }
  if (best < 0) { o.ok = false; return o; }
  projSeg(best, x, z, _pA); projSeg((best - 1 + N) % N, x, z, _pB);
  const p = _pA.d2 <= _pB.d2 ? _pA : _pB, a = p.a, b = (a + 1) % N;
  o.ok = true; o.i = a; o.s = (a + p.t) * STEP; o.y = lerp(Y[a], Y[b], p.t);
  o.tx = TX[a]; o.tz = TZ[a]; o.rx = RX[a]; o.rz = RZ[a];
  o.lat = (x - p.px) * RX[a] + (z - p.pz) * RZ[a]; o.dist = Math.sqrt(p.d2);
  return o;
}
function frameAt(s, o) {
  s = ((s % L) + L) % L; const f = s / STEP, a = Math.floor(f) % N, b = (a + 1) % N, t = f - Math.floor(f);
  o.x = lerp(X[a], X[b], t); o.y = lerp(Y[a], Y[b], t); o.z = lerp(Z[a], Z[b], t);
  o.tx = TX[a]; o.tz = TZ[a]; o.rx = RX[a]; o.rz = RZ[a]; o.i = a; return o;
}
const sDiff = (a, b) => { let d = a - b; if (d > L / 2) d -= L; if (d < -L / 2) d += L; return d; }; // a - b along the loop

// ------------------------------------------------------------------ terrain height (Terrain3D idea)
function natural(x, z) {
  let h = -1 + 11 * vn(x / 150 + 3.1, z / 150 + 7.7) + 5 * vn(x / 55 + 11, z / 55 + 5) + 1.4 * vn(x / 16, z / 16);
  const r = Math.hypot(x, z); h += Math.max(0, r - 330) * 0.42 * (0.7 + 0.6 * vn(x / 70 + 20, z / 70 - 4));
  h -= 16 * smooth(140, 55, Math.hypot(x - 20, z));
  return h;
}
function roadBlend(x, z, o) {
  const nat = natural(x, z); if (!o.ok) return nat;
  const d = Math.abs(o.lat); if (d <= HALF + 1) return o.y;
  return lerp(o.y, nat, smooth(HALF + 1, HALF + 30, d));
}
let RAMP = null; // {s0, len, h}
function rampLift(o) {
  if (!RAMP || !o.ok || Math.abs(o.lat) > HALF + 0.5) return 0;
  const d = sDiff(o.s, RAMP.s0); return d >= 0 && d <= RAMP.len ? RAMP.h * d / RAMP.len : 0;
}
function groundKart(x, z, o) { trackInfo(x, z, o); return roadBlend(x, z, o) + rampLift(o); }

// ------------------------------------------------------------------ renderer + scene
let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas: $('game'), antialias: !matchMedia('(pointer: coarse)').matches, powerPreference: 'high-performance' });
} catch (e) { fail('Your browser could not start 3D graphics (WebGL). Try another browser or turn on hardware acceleration.'); return; }
const mobile = matchMedia('(pointer: coarse)').matches;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
const scene = new T.Scene();
const FOG = new T.Color('#cfe4f7');
scene.fog = new T.Fog(FOG, 240, 950);
const camera = new T.PerspectiveCamera(68, 1, 0.3, 2600);
scene.add(new T.HemisphereLight(0xd7ecff, 0x5b6b3a, 1.15));
const SUN = new T.Vector3(-0.45, 0.62, -0.64).normalize();
const sunLight = new T.DirectionalLight(0xfff0d8, 1.9); sunLight.position.copy(SUN).multiplyScalar(100); scene.add(sunLight);
let aniso = 1; try { aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()); } catch (e) {}

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso;
  if (repeat) { t.wrapS = 1000; t.wrapT = 1000; } // RepeatWrapping
  return t;
}

// sky (gradient + sun), drawn with raw sRGB colours
const sky = new T.Mesh(new T.SphereGeometry(1800, 32, 16), new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false, fog: false,
  uniforms: { uSun: { value: SUN } },
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `varying vec3 vD; uniform vec3 uSun;
    void main(){ float y = max(vD.y, 0.0);
      vec3 hor = vec3(0.812,0.894,0.969), zen = vec3(0.16,0.47,0.86);
      vec3 c = mix(hor, zen, pow(y, 0.55));
      float s = max(dot(normalize(vD), uSun), 0.0);
      c += vec3(1.0,0.85,0.55) * pow(s, 18.0) * 0.35 + vec3(1.0,0.97,0.88) * smoothstep(0.9975, 0.999, s);
      gl_FragColor = vec4(c, 1.0); }`
}));
sky.renderOrder = -1; scene.add(sky);

// ------------------------------------------------------------------ merge helper (meshoptimizer/bgfx idea: few draw calls)
function mergeParts(parts) {
  let count = 0; const gs = [];
  for (const p of parts) { const g = p.g.index ? p.g.toNonIndexed() : p.g.clone(); g.applyMatrix4(p.m); gs.push(g); count += g.attributes.position.count; }
  const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), col = new Float32Array(count * 3); let o = 0;
  gs.forEach((g, k) => {
    const n = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
    const c = parts[k].c; for (let i = 0; i < n; i++) { col[(o + i) * 3] = c[0]; col[(o + i) * 3 + 1] = c[1]; col[(o + i) * 3 + 2] = c[2]; }
    o += n; g.dispose();
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
  return geo;
}
const M4 = new T.Matrix4(), Q = new T.Quaternion(), V1 = new T.Vector3(), V2 = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
function mat(x, y, z, rotY, sx, sy, sz) { Q.setFromAxisAngle(UP, rotY); return new T.Matrix4().compose(V1.set(x, y, z), Q, V2.set(sx, sy, sz)); }

// ------------------------------------------------------------------ world building
const TI = {}; // scratch
let itemRows = [], pads = [];
function trackStrip(s0, len, lat0, lat1, yOff, material, vRep, rise) {
  const seg = Math.max(2, Math.ceil(len / 1.5)), pos = [], uv = [], idx = [], f = {};
  for (let k = 0; k <= seg; k++) {
    const u = k / seg; frameAt(s0 + len * u, f); const y = f.y + yOff + (rise ? rise(u) : 0);
    pos.push(f.x + f.rx * lat0, y, f.z + f.rz * lat0, f.x + f.rx * lat1, y, f.z + f.rz * lat1);
    uv.push(0, u * vRep, 1, u * vRep);
    if (k < seg) { const a = k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, material); scene.add(m); return m;
}
function decalMat(opts) { return new T.MeshLambertMaterial(Object.assign({ side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, opts)); }

function buildWorld() {
  // terrain
  const SIZE = 1100, SEG = mobile ? 160 : 220;
  const tg = new T.PlaneGeometry(SIZE, SIZE, SEG, SEG); tg.rotateX(-Math.PI / 2);
  const pos = tg.attributes.position, cols = new Float32Array(pos.count * 3);
  for (let v = 0; v < pos.count; v++) {
    const x = pos.getX(v), z = pos.getZ(v); trackInfo(x, z, TI);
    let h = roadBlend(x, z, TI); const d = TI.ok ? Math.abs(TI.lat) : 999; if (d < HALF + 0.6) h -= 0.35;
    pos.setY(v, h);
    const n = vn(x / 9, z / 9) * 0.5 + 0.5, n2 = vn(x / 60 + 5, z / 60) * 0.5 + 0.5;
    let r = lerp(0.33, 0.50, n2) + n * 0.05, g = lerp(0.60, 0.74, n2) + n * 0.06, b = lerp(0.22, 0.30, n);
    const dirt = smooth(HALF + 6, HALF + 1.5, d); r = lerp(r, 0.62, dirt); g = lerp(g, 0.52, dirt); b = lerp(b, 0.36, dirt);
    const sand = smooth(-3, -5.5, h); r = lerp(r, 0.88, sand); g = lerp(g, 0.80, sand); b = lerp(b, 0.58, sand);
    const rock = smooth(26, 40, h); r = lerp(r, 0.52, rock); g = lerp(g, 0.50, rock); b = lerp(b, 0.50, rock);
    const snow = smooth(70, 95, h + n * 10); r = lerp(r, 0.96, snow); g = lerp(g, 0.97, snow); b = lerp(b, 1.0, snow);
    cols[v * 3] = lin(r); cols[v * 3 + 1] = lin(g); cols[v * 3 + 2] = lin(b);
  }
  tg.setAttribute('color', new T.BufferAttribute(cols, 3)); tg.computeVertexNormals();
  scene.add(new T.Mesh(tg, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })));

  // lake
  const water = new T.Mesh(new T.CircleGeometry(150, 48), new T.MeshLambertMaterial({ color: 0x3fa6e0, transparent: true, opacity: 0.86 }));
  water.rotation.x = -Math.PI / 2; water.position.set(20, -5, 0); scene.add(water); G.water = water;

  // road + kerbs + barriers
  const roadTex = canvasTex(256, 512, (c, w, h) => {
    c.fillStyle = '#3b3f47'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = 50 + Math.random() * 40 | 0; c.fillStyle = `rgba(${v},${v},${v + 6},.55)`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    c.fillStyle = '#f2f2f2'; c.fillRect(8, 0, 7, h); c.fillRect(w - 15, 0, 7, h);
    c.fillStyle = '#f5d34a'; c.fillRect(w / 2 - 4, 0, 8, 150); c.fillRect(w / 2 - 4, 256, 8, 150);
  }, true);
  trackStrip(0, L, -HALF, HALF, 0.05, new T.MeshLambertMaterial({ map: roadTex, side: T.DoubleSide }), Math.round(L / 24));
  const kerbTex = canvasTex(16, 64, (c, w, h) => { c.fillStyle = '#e23b2e'; c.fillRect(0, 0, w, h / 2); c.fillStyle = '#f7f7f7'; c.fillRect(0, h / 2, w, h / 2); }, true);
  const kerbMat = decalMat({ map: kerbTex });
  trackStrip(0, L, HALF, HALF + 1.4, 0.1, kerbMat, Math.round(L / 4));
  trackStrip(0, L, -HALF - 1.4, -HALF, 0.1, kerbMat, Math.round(L / 4));
  const wallTex = canvasTex(64, 128, (c, w, h) => {
    c.fillStyle = '#1d63ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.fillRect(0, h * 0.5, w, h * 0.5);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6);
  }, true);
  const wallMat = new T.MeshLambertMaterial({ map: wallTex, side: T.DoubleSide });
  for (const side of [-1, 1]) {
    const seg = Math.ceil(L / 3), p = [], uv = [], idx = [], f = {};
    for (let k = 0; k <= seg; k++) {
      frameAt(L * k / seg, f); const lat = side * WALL, x = f.x + f.rx * lat, z = f.z + f.rz * lat;
      trackInfo(x, z, TI); const base = Math.min(roadBlend(x, z, TI), f.y + 6) - 0.6;
      p.push(x, base, z, x, base + 1.7, z); uv.push(0, k * 0.5, 1, k * 0.5);
      if (k < seg) { const a = k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    scene.add(new T.Mesh(g, wallMat));
  }

  // start / finish line + arch
  const checker = canvasTex(64, 16, (c, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(i * 4, j * 4, 4, 4); } });
  const sl = trackStrip(-1.6, 3.2, -HALF, HALF, 0.07, decalMat({ map: checker }), 1);
  sl.geometry.attributes.uv.array.forEach((v, i, arr) => {}); // uv already fine (u across, v along)
  const f0 = frameAt(0, {}), arch = new T.Group(); arch.position.set(f0.x, f0.y, f0.z); arch.rotation.y = Math.atan2(f0.tx, f0.tz); scene.add(arch);
  const pil = new T.MeshToonMaterial({ color: 0x2a2f45 }), beamM = new T.MeshToonMaterial({ color: 0xc9ff3a });
  for (const sx of [-1, 1]) { const m = new T.Mesh(new T.BoxGeometry(1.4, 11, 1.4), pil); m.position.set(sx * (HALF + 3), 5.5, 0); arch.add(m); }
  const beam = new T.Mesh(new T.BoxGeometry(2 * HALF + 7.4, 2.6, 1.2), beamM); beam.position.y = 11; arch.add(beam);
  const banner = canvasTex(1024, 128, (c, w, h) => {
    c.fillStyle = '#0d1630'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9ff3a'; c.font = 'italic 900 84px Arial Black, Arial, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SKYFORGE RALLY', w / 2, h / 2 + 4);
  });
  for (const face of [-1, 1]) {
    const p = new T.Mesh(new T.PlaneGeometry(2 * HALF + 6, 2.2), new T.MeshBasicMaterial({ map: banner }));
    p.position.set(0, 11, face * 0.62); if (face < 0) p.rotation.y = Math.PI; arch.add(p);
  }

  // ramp: on the straightest part of the middle of the lap
  let bestI = 0, bestC = 1e9;
  for (let i = Math.floor(N * 0.28); i < Math.floor(N * 0.68); i++) { let c = 0; for (let k = -10; k < 30; k++) c += Math.abs(CURV[(i + k) % N]) + Math.abs(Y[(i + k + 1) % N] - Y[(i + k) % N]) * 0.5; if (c < bestC) { bestC = c; bestI = i; } }
  RAMP = { s0: bestI * STEP, len: 8, h: 1.6 };
  const rampTex = canvasTex(64, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ff5a36' : '#ffd23a'; c.fillRect(0, i * 8, w, 8); } }, true);
  trackStrip(RAMP.s0, RAMP.len, -HALF, HALF, 0.06, new T.MeshLambertMaterial({ map: rampTex, side: T.DoubleSide }), 2, u => RAMP.h * u);
  { // ramp front face
    const f = frameAt(RAMP.s0 + RAMP.len, {}), m = new T.Mesh(new T.PlaneGeometry(2 * HALF, RAMP.h), new T.MeshLambertMaterial({ color: 0x8a2c1a, side: T.DoubleSide }));
    m.position.set(f.x, f.y + RAMP.h / 2 + 0.05, f.z); m.rotation.y = Math.atan2(f.tx, f.tz); scene.add(m);
  }

  // boost pads
  const padTex = canvasTex(64, 128, (c, w, h) => {
    c.fillStyle = '#ff8a00'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe14d';
    for (let k = 0; k < 2; k++) { c.beginPath(); const y = k * 64; c.moveTo(6, y + 50); c.lineTo(32, y + 18); c.lineTo(58, y + 50); c.lineTo(58, y + 62); c.lineTo(32, y + 30); c.lineTo(6, y + 62); c.fill(); }
  }, true);
  G.padTex = padTex;
  const padMat = new T.MeshBasicMaterial({ map: padTex, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const padSpots = [[0.2, -4], [0.2, 4], [sDiff(RAMP.s0 - 30, 0) / L, 0], [0.71, -3.5], [0.9, 3.5]];
  for (const [fr, lat] of padSpots) {
    const s0 = ((fr * L) % L + L) % L; pads.push({ s0, len: 7, lat, w: 2.4 });
    trackStrip(s0, 7, lat - 2.4, lat + 2.4, 0.08, padMat, 2);
  }

  // item crystal rows
  const crystalGeo = new T.SphereGeometry(1.0, 4, 2); G.crystalMat = new T.MeshBasicMaterial({ color: 0x66e0ff, transparent: true, opacity: 0.9 });
  const coreMat = new T.MeshBasicMaterial({ color: 0xffffff });
  for (const fr of [0.1, 0.46, 0.8]) {
    const s = fr * L;
    for (const lat of [-6, -2, 2, 6]) {
      const f = frameAt(s, {}), m = new T.Group(); m.position.set(f.x + f.rx * lat, f.y + 1.6, f.z + f.rz * lat);
      const c = new T.Mesh(crystalGeo, G.crystalMat); c.scale.set(1, 1.35, 1); m.add(c);
      const core = new T.Mesh(new T.SphereGeometry(0.32, 8, 6), coreMat); m.add(core);
      scene.add(m); itemRows.push({ mesh: m, x: m.position.x, y: m.position.y, z: m.position.z, off: 0, phase: srnd() * 6 });
    }
  }

  // scenery: trees + rocks merged into one mesh
  const pine = new T.ConeGeometry(2.6, 6, 7), pine2 = new T.ConeGeometry(1.9, 4.5, 7), trunk = new T.CylinderGeometry(0.4, 0.55, 2.4, 6);
  const round = new T.SphereGeometry(2.6, 7, 5), rock = new T.SphereGeometry(1.6, 6, 4);
  const parts = [];
  let placed = 0, tries = 0;
  const want = mobile ? 520 : 900;
  while (placed < want && tries < 20000) {
    tries++; const x = (srnd() * 2 - 1) * 520, z = (srnd() * 2 - 1) * 520; trackInfo(x, z, TI);
    if (TI.ok && TI.dist < WALL + 5) continue;
    const h = roadBlend(x, z, TI); if (h < -3.6 || h > 58) continue;
    const s = 0.75 + srnd() * 0.8, ry = srnd() * 6.28, tint = srnd() * 0.12;
    parts.push({ g: trunk, m: mat(x, h + 1.1 * s, z, ry, s, s, s), c: [lin(0.42), lin(0.28), lin(0.17)] });
    if (srnd() < 0.62) {
      parts.push({ g: pine, m: mat(x, h + 4.6 * s, z, ry, s, s, s), c: [lin(0.13 + tint), lin(0.44 + tint), lin(0.24)] });
      parts.push({ g: pine2, m: mat(x, h + 7.4 * s, z, ry, s, s, s), c: [lin(0.16 + tint), lin(0.5 + tint), lin(0.27)] });
    } else {
      parts.push({ g: round, m: mat(x, h + 4.2 * s, z, ry, s, s * 0.9, s), c: [lin(0.36 + tint), lin(0.64 + tint * 0.5), lin(0.22)] });
    }
    placed++;
  }
  for (let i = 0; i < 160; i++) {
    const x = (srnd() * 2 - 1) * 480, z = (srnd() * 2 - 1) * 480; trackInfo(x, z, TI); if (TI.ok && TI.dist < WALL + 3) continue;
    const h = roadBlend(x, z, TI), s = 0.6 + srnd() * 1.6, g = 0.5 + srnd() * 0.15;
    parts.push({ g: rock, m: mat(x, h + 0.3 * s, z, srnd() * 6, s * 1.3, s * 0.75, s), c: [lin(g), lin(g), lin(g + 0.03)] });
  }
  scene.add(new T.Mesh(mergeParts(parts), new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })));

  // clouds
  const cloudTex = canvasTex(256, 128, (c, w, h) => {
    for (let i = 0; i < 14; i++) { const x = 40 + Math.random() * 176, y = 50 + Math.random() * 40, r = 22 + Math.random() * 30;
      const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }
  });
  G.clouds = [];
  for (let i = 0; i < 26; i++) {
    const sp = new T.Sprite(new T.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false, opacity: 0.9 }));
    const a = srnd() * 6.28, r = 250 + srnd() * 700; sp.position.set(Math.cos(a) * r, 120 + srnd() * 110, Math.sin(a) * r);
    const s = 120 + srnd() * 160; sp.scale.set(s, s * 0.5, 1); scene.add(sp); G.clouds.push(sp);
  }
  // hot-air balloons
  G.balloons = [];
  const bColors = [0xff5a36, 0xc9ff3a, 0x46b4ff, 0xff4f9a, 0xffd23a];
  for (let i = 0; i < 5; i++) {
    const b = new T.Group(), env = new T.Mesh(new T.SphereGeometry(7, 14, 10), new T.MeshToonMaterial({ color: bColors[i] }));
    env.scale.y = 1.2; b.add(env);
    const stripe = new T.Mesh(new T.CylinderGeometry(7.05, 7.05, 2.2, 14, 1, true), new T.MeshToonMaterial({ color: 0xffffff })); stripe.position.y = 1; b.add(stripe);
    const basket = new T.Mesh(new T.BoxGeometry(2.4, 2, 2.4), new T.MeshToonMaterial({ color: 0x8a5a2b })); basket.position.y = -11.5; b.add(basket);
    const a = i / 5 * 6.28 + 0.4, r = 120 + srnd() * 250; b.position.set(Math.cos(a) * r, 60 + srnd() * 50, Math.sin(a) * r);
    scene.add(b); G.balloons.push({ g: b, y: b.position.y, ph: srnd() * 6 });
  }
}

// ------------------------------------------------------------------ particles (Effekseer idea)
class Particles {
  constructor(max, additive) {
    this.max = max; this.n = 0;
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 3); this.size = new Float32Array(max); this.alpha = new Float32Array(max);
    this.vel = new Float32Array(max * 3); this.life = new Float32Array(max); this.maxLife = new Float32Array(max); this.grav = new Float32Array(max);
    this.drag = new Float32Array(max); this.grow = new Float32Array(max); this.a0 = new Float32Array(max);
    const g = new T.BufferGeometry();
    this.aPos = new T.BufferAttribute(this.pos, 3); this.aCol = new T.BufferAttribute(this.col, 3); this.aSize = new T.BufferAttribute(this.size, 1); this.aAlpha = new T.BufferAttribute(this.alpha, 1);
    g.setAttribute('position', this.aPos); g.setAttribute('pcol', this.aCol); g.setAttribute('size', this.aSize); g.setAttribute('alpha', this.aAlpha);
    g.setDrawRange(0, 0); this.geo = g;
    this.mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending,
      uniforms: { uScale: { value: 500 } },
      vertexShader: `attribute float size; attribute float alpha; attribute vec3 pcol; varying float vA; varying vec3 vC; uniform float uScale;
        void main(){ vA = alpha; vC = pcol; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = min(size * uScale / max(-mv.z, 0.5), 220.0); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vA; varying vec3 vC; void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p); if (d > 0.5) discard;
        gl_FragColor = vec4(vC, vA * smoothstep(0.5, 0.12, d)); }`
    });
    this.points = new T.Points(g, this.mat); this.points.frustumCulled = false; scene.add(this.points);
  }
  spawn(x, y, z, vx, vy, vz, r, g, b, size, life, grav = 0, drag = 0, grow = 0, a = 1) {
    if (this.n >= this.max) return; const i = this.n++, i3 = i * 3;
    this.pos[i3] = x; this.pos[i3 + 1] = y; this.pos[i3 + 2] = z; this.vel[i3] = vx; this.vel[i3 + 1] = vy; this.vel[i3 + 2] = vz;
    this.col[i3] = r; this.col[i3 + 1] = g; this.col[i3 + 2] = b; this.size[i] = size; this.life[i] = this.maxLife[i] = life;
    this.grav[i] = grav; this.drag[i] = drag; this.grow[i] = grow; this.a0[i] = a; this.alpha[i] = a;
  }
  update(dt) {
    for (let i = 0; i < this.n; i++) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) { // swap with last
        const j = --this.n; if (i !== j) {
          for (let k = 0; k < 3; k++) { this.pos[i * 3 + k] = this.pos[j * 3 + k]; this.vel[i * 3 + k] = this.vel[j * 3 + k]; this.col[i * 3 + k] = this.col[j * 3 + k]; }
          this.size[i] = this.size[j]; this.life[i] = this.life[j]; this.maxLife[i] = this.maxLife[j]; this.grav[i] = this.grav[j]; this.drag[i] = this.drag[j]; this.grow[i] = this.grow[j]; this.a0[i] = this.a0[j];
        }
        i--; continue;
      }
      const i3 = i * 3, dr = Math.exp(-this.drag[i] * dt);
      this.vel[i3 + 1] -= this.grav[i] * dt; this.vel[i3] *= dr; this.vel[i3 + 1] *= dr; this.vel[i3 + 2] *= dr;
      this.pos[i3] += this.vel[i3] * dt; this.pos[i3 + 1] += this.vel[i3 + 1] * dt; this.pos[i3 + 2] += this.vel[i3 + 2] * dt;
      this.size[i] += this.grow[i] * dt; const f = this.life[i] / this.maxLife[i]; this.alpha[i] = this.a0[i] * Math.min(1, f * 2.2);
    }
    this.geo.setDrawRange(0, this.n);
    this.aPos.needsUpdate = this.aCol.needsUpdate = this.aSize.needsUpdate = this.aAlpha.needsUpdate = true;
  }
  clear() { this.n = 0; this.geo.setDrawRange(0, 0); }
}
const FX = new Particles(mobile ? 1800 : 3500, true);   // sparks, flames, glows
const SMOKE = new Particles(mobile ? 900 : 1600, false); // dust, smoke, confetti

// ------------------------------------------------------------------ sound (Web Audio, made in code)
const SND = {
  ctx: null, muted: store.get('muted', false),
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC(); this.master = c.createGain(); this.master.gain.value = this.muted ? 0 : 0.5; this.master.connect(c.destination);
    const o1 = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o1.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0;
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(this.master); o1.start(); o2.start(); this.eng = { o1, o2, f, g };
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noiseBuf = b;
    const ns = c.createBufferSource(), nf = c.createBiquadFilter(), ng = c.createGain(); ns.buffer = b; ns.loop = true; nf.type = 'bandpass'; nf.frequency.value = 2200; nf.Q.value = 4; ng.gain.value = 0;
    ns.connect(nf); nf.connect(ng); ng.connect(this.master); ns.start(); this.skid = { nf, ng };
  },
  setMuted(m) { this.muted = m; store.set('muted', m); if (this.master) this.master.gain.value = m ? 0 : 0.5; },
  engine(speed, boost, on) {
    if (!this.ctx) return; const t = this.ctx.currentTime, f = 48 + Math.abs(speed) * 2.4 + (boost ? 30 : 0);
    this.eng.o1.frequency.setTargetAtTime(f, t, 0.05); this.eng.o2.frequency.setTargetAtTime(f * 0.5 + 1, t, 0.05);
    this.eng.f.frequency.setTargetAtTime(380 + Math.abs(speed) * 20 + (boost ? 700 : 0), t, 0.08); this.eng.g.gain.setTargetAtTime(on ? 0.07 : 0, t, 0.12);
  },
  skidSet(v, tier) { if (!this.ctx) return; const t = this.ctx.currentTime; this.skid.ng.gain.setTargetAtTime(v * 0.05, t, 0.05); this.skid.nf.frequency.setTargetAtTime(1800 + tier * 500, t, 0.1); },
  blip(f, dur, type = 'square', vol = 0.12, f2) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, freq = 900) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur + 0.05);
  }
};

// ------------------------------------------------------------------ karts + drivers (ozz-animation idea: rig + blended poses)
const ROSTER = [
  { name: 'Nova', body: 0x19b6c9, acc: 0xffffff, suit: 0x24324a, helm: 0xffffff },
  { name: 'Blaze', body: 0xff6a1f, acc: 0x2b2b2b, suit: 0x3a2b22, helm: 0xffd23a },
  { name: 'Kiko', body: 0xff4f9a, acc: 0xffe14d, suit: 0x5a2a49, helm: 0xffe14d },
  { name: 'Rook', body: 0x7a4dff, acc: 0xc9ff3a, suit: 0x2a2355, helm: 0xc9ff3a },
  { name: 'Juno', body: 0xffd23a, acc: 0x1d63ff, suit: 0x2c3a66, helm: 0x1d63ff },
  { name: 'Taz', body: 0x2fcf62, acc: 0xffffff, suit: 0x1f3b2a, helm: 0xffffff },
  { name: 'Echo', body: 0xe8333a, acc: 0xffffff, suit: 0x3b1f22, helm: 0x22252b },
  { name: 'Frost', body: 0xdfe8f2, acc: 0x3aa0ff, suit: 0x34404f, helm: 0x3aa0ff }
];
const toon = c => new T.MeshToonMaterial({ color: c });
const DARK = toon(0x23262d), METAL = toon(0xb9c2cf), SKIN = toon(0xf0c49e), TYRE = toon(0x1b1c20);
const G_WHEEL = new T.CylinderGeometry(0.52, 0.52, 0.5, 14); G_WHEEL.rotateZ(Math.PI / 2);
const G_RWHEEL = new T.CylinderGeometry(0.6, 0.6, 0.62, 14); G_RWHEEL.rotateZ(Math.PI / 2);
const G_HUB = new T.CylinderGeometry(0.25, 0.25, 0.54, 8); G_HUB.rotateZ(Math.PI / 2);
const G_EXH = new T.CylinderGeometry(0.15, 0.18, 0.7, 8); G_EXH.rotateX(Math.PI / 2);
const blobTex = canvasTex(64, 64, (c, w) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });

function makeKartModel(r) {
  const root = new T.Group(), body = new T.Group(); root.add(body); root.rotation.order = 'YXZ';
  const main = toon(r.body), acc = toon(r.acc), suit = toon(r.suit), helm = toon(r.helm);
  const box = (w, h, d, m, x, y, z, parent = body) => { const me = new T.Mesh(new T.BoxGeometry(w, h, d), m); me.position.set(x, y, z); parent.add(me); return me; };
  box(1.9, 0.45, 3.2, main, 0, 0.58, 0);
  box(1.3, 0.38, 1.1, main, 0, 0.62, 1.95);
  box(2.4, 0.24, 0.5, acc, 0, 0.46, 2.45);
  box(0.5, 0.5, 1.7, acc, 1.08, 0.62, -0.1); box(0.5, 0.5, 1.7, acc, -1.08, 0.62, -0.1);
  box(1.25, 0.9, 0.25, DARK, 0, 1.1, -0.95);
  box(1.05, 0.55, 0.75, METAL, 0, 0.95, -1.4);
  box(0.12, 0.65, 0.12, DARK, 0.6, 1.25, -1.6); box(0.12, 0.65, 0.12, DARK, -0.6, 1.25, -1.6);
  box(2.3, 0.13, 0.75, acc, 0, 1.62, -1.65);
  box(0.12, 0.4, 0.8, main, 1.12, 1.72, -1.65); box(0.12, 0.4, 0.8, main, -1.12, 1.72, -1.65);
  for (const sx of [-1, 1]) { const e = new T.Mesh(G_EXH, METAL); e.position.set(sx * 0.42, 0.82, -1.95); body.add(e); }
  const wheels = [], steer = [];
  for (const [sx, sz, front] of [[1, 1.25, true], [-1, 1.25, true], [1, -1.15, false], [-1, -1.15, false]]) {
    const holder = new T.Group(); holder.position.set(sx * (front ? 1.12 : 1.18), front ? 0.52 : 0.6, sz); body.add(holder);
    const w = new T.Mesh(front ? G_WHEEL : G_RWHEEL, TYRE); holder.add(w); const hub = new T.Mesh(G_HUB, acc); w.add(hub);
    wheels.push(w); if (front) steer.push(holder);
  }
  const col = box(0.12, 0.12, 0.6, DARK, 0, 1.0, 0.85); col.rotation.x = -0.7;
  const wheelG = new T.Group(); wheelG.position.set(0, 1.2, 0.55); wheelG.rotation.x = -0.75; body.add(wheelG);
  const sw = new T.Mesh(new T.TorusGeometry(0.34, 0.07, 6, 14), DARK); wheelG.add(sw); box(0.5, 0.08, 0.08, DARK, 0, 0, 0, wheelG);
  // driver rig
  const driver = new T.Group(); driver.position.set(0, 0.85, -0.38); body.add(driver);
  const torso = new T.Group(); driver.add(torso);
  box(0.9, 0.85, 0.6, suit, 0, 0.45, 0, torso); box(0.92, 0.18, 0.62, acc, 0, 0.62, 0, torso);
  const head = new T.Group(); head.position.set(0, 1.12, 0); torso.add(head);
  const helmet = new T.Mesh(new T.SphereGeometry(0.45, 14, 10), helm); helmet.scale.set(1, 1.02, 1.08); head.add(helmet);
  box(0.62, 0.22, 0.14, DARK, 0, 0.0, 0.42, head);
  const crest = box(0.1, 0.3, 0.7, main, 0, 0.36, -0.02, head); crest.rotation.x = 0.15;
  const arms = [];
  for (const sx of [1, -1]) {
    const sh = new T.Group(); sh.position.set(sx * 0.5, 0.72, 0.05); torso.add(sh);
    box(0.22, 0.22, 0.52, suit, 0, 0, 0.24, sh);
    const el = new T.Group(); el.position.set(0, 0, 0.5); sh.add(el);
    box(0.2, 0.2, 0.46, suit, 0, 0, 0.22, el);
    const hand = new T.Mesh(new T.SphereGeometry(0.13, 8, 6), DARK); hand.position.set(0, 0, 0.47); el.add(hand);
    arms.push({ sh, el, side: sx });
  }
  // shield bubble
  const shield = new T.Mesh(new T.SphereGeometry(2.7, 18, 12), new T.MeshBasicMaterial({ color: 0x66e0ff, transparent: true, opacity: 0.22, depthWrite: false }));
  shield.position.y = 1.0; shield.visible = false; root.add(shield);
  // name tag for rivals
  const blob = new T.Mesh(new T.PlaneGeometry(4.2, 5.2), new T.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; scene.add(blob);
  scene.add(root);
  return { root, body, wheels, steer, wheelG, driver, torso, head, arms, shield, blob };
}

// ------------------------------------------------------------------ game state
const G = window.__rallyG = {
  mode: 'menu', demo: true, paused: false, time: 0, raceTime: 0, count: 0, laps: 3, diff: 1, driver: store.get('driver', 0),
  karts: [], player: null, bolts: [], oils: [], camMode: 0, timeScale: 1, autopilot: false, finishOrder: [], finishWait: 0,
  shake: 0, msgT: 0, camTarget: null, camYaw: 0, demoSwitch: 0, results: false
};
const DIFF_SPEED = [32.5, 36.5, 39.2];
const PLAYER_MAX = 40;

function newKart(idx, roster) {
  const m = makeKartModel(roster);
  return { idx, name: roster.name, color: roster.body, m, pos: new T.Vector3(), yaw: 0, moveYaw: 0, speed: 0, velY: 0, grounded: true,
    driftDir: 0, driftT: 0, driftTier: 0, boost: 0, spin: 0, spinAng: 0, shield: 0, item: null, roll: 0, rollItem: null,
    progress: 0, sPrev: 0, lapDone: -1, lapStart: 0, lapTimes: [], finished: false, finishTime: 0, rank: 1,
    ctl: { throttle: 0, steer: 0, drift: false, item: false }, prevDrift: false, prevItem: false, ti: {}, ai: { lane: 0, laneT: 0, holdItem: 0, react: 0 },
    maxSpeed: 40, accel: 30, isPlayer: false, steerVis: 0, squash: 0, pitch: 0, roll: 0, wrongT: 0, onRamp: false, offroad: false,
    pose: { steer: 0, hit: 0, cheer: 0, boost: 0 }, firstGas: -1, immune: 0, lastS: 0 };
}
function setupKarts() {
  G.karts.forEach(k => { scene.remove(k.m.root); scene.remove(k.m.blob); });
  G.karts = [];
  for (let i = 0; i < 8; i++) G.karts.push(newKart(i, ROSTER[i]));
}
function placeOnGrid() {
  const order = G.karts.slice(); // player starts in 5th place
  if (G.player) { order.splice(order.indexOf(G.player), 1); order.splice(4, 0, G.player); }
  order.forEach((k, slot) => {
    const row = Math.floor(slot / 2), col = slot % 2, s = L - 9 - row * 7.5 - col * 2.5, lat = col ? 4.6 : -4.6, f = frameAt(s, {});
    k.pos.set(f.x + f.rx * lat, 0, f.z + f.rz * lat); k.pos.y = groundKart(k.pos.x, k.pos.z, k.ti);
    k.yaw = k.moveYaw = Math.atan2(f.tx, f.tz); k.speed = 0; k.velY = 0; k.grounded = true; k.driftDir = 0; k.driftT = 0; k.driftTier = 0;
    k.boost = 0; k.spin = 0; k.spinAng = 0; k.shield = 0; k.item = null; k.roll = 0; k.progress = s - L; k.sPrev = s; k.lapDone = -1; k.lapTimes = [];
    k.lapStart = 0; k.finished = false; k.finishTime = 0; k.firstGas = -1; k.immune = 0; k.wrongT = 0; k.ai.lane = lat; k.ai.holdItem = 0; k.squash = 0;
    k.lastS = s; k.stall = 0; k.airBig = false; k.onRamp = false;
  });
}
function startRace(demo) {
  G.demo = demo; G.mode = 'countdown'; G.count = demo ? 0.01 : 3.0; G.raceTime = 0; G.finishOrder = []; G.finishWait = 0; G.results = false;
  G.bolts.forEach(b => scene.remove(b.mesh)); G.oils.forEach(o => scene.remove(o.mesh)); G.bolts = []; G.oils = [];
  itemRows.forEach(r => { r.off = 0; r.mesh.visible = true; });
  FX.clear(); SMOKE.clear();
  G.player = demo ? null : G.karts[G.driver];
  G.laps = demo ? 999 : G.laps;
  const others = G.karts.filter(k => k !== G.player);
  G.karts.forEach(k => { k.isPlayer = k === G.player; k.maxSpeed = k.isPlayer ? PLAYER_MAX : DIFF_SPEED[G.diff] + (rnd() * 2 - 1) * 1.1; k.accel = k.isPlayer ? 31 : 28 + rnd() * 3; k.ai.skill = 0.5 + rnd() * 0.5; });
  // fair spread: the best rival is always a bit faster than average
  if (!demo) { others.sort((a, b) => b.maxSpeed - a.maxSpeed); others[0].maxSpeed = DIFF_SPEED[G.diff] + 1.2; }
  placeOnGrid();
  G.camTarget = G.player || G.karts[0]; G.camYaw = G.camTarget.yaw; G.demoSwitch = 9;
  const f = G.camTarget; camera.position.set(f.pos.x - Math.sin(f.yaw) * 30, f.pos.y + 14, f.pos.z - Math.cos(f.yaw) * 30);
  G.lastCount = 4;
  $('hud').classList.toggle('hide', demo); $('topbtns').classList.toggle('hide', demo); $('touch').classList.toggle('hide', demo || !G.touch);
  $('results').classList.add('hide'); $('pause').classList.add('hide'); G.paused = false;
  $('menu').classList.toggle('hide', !demo);
  showMsg('', 0); drawItemSlot(null);
}

// ------------------------------------------------------------------ input
const keys = {};
addEventListener('keydown', e => {
  if (e.repeat && !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) { keys[e.code] = true; return; }
  keys[e.code] = true; SND.init();
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && G.mode !== 'menu' && !G.demo) e.preventDefault();
  if (G.demo) { if (e.code === 'Enter') startFromMenu(); return; }
  if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
  if (e.code === 'KeyM') toggleMute();
  if (e.code === 'KeyC') G.camMode = (G.camMode + 1) % 2;
  if (e.code === 'KeyR' && G.player && !G.paused) respawn(G.player);
  if (e.code === 'Enter' && G.results) startRace(false);
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; if (G.mode === 'race' && !G.demo && !G.paused) togglePause(); });
const touch = { left: false, right: false, drift: false, item: false, brake: false };
function bindTouch(id, key) {
  const el = $(id);
  const on = e => { e.preventDefault(); touch[key] = true; el.classList.add('on'); SND.init(); try { el.setPointerCapture(e.pointerId); } catch (_) {} };
  const off = e => { touch[key] = false; el.classList.remove('on'); };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
}
[['tLeft', 'left'], ['tRight', 'right'], ['tDrift', 'drift'], ['tItem', 'item'], ['tBrake', 'brake']].forEach(a => bindTouch(a[0], a[1]));
G.touch = matchMedia('(pointer: coarse)').matches;
addEventListener('touchstart', () => { if (!G.touch) { G.touch = true; document.body.classList.add('touch'); if (!G.demo) $('touch').classList.remove('hide'); } }, { passive: true });
if (G.touch) document.body.classList.add('touch');

function playerControls(k) {
  const c = k.ctl;
  const left = keys.ArrowLeft || keys.KeyA || touch.left, right = keys.ArrowRight || keys.KeyD || touch.right;
  const gas = keys.ArrowUp || keys.KeyW || (G.touch && !touch.brake), brake = keys.ArrowDown || keys.KeyS || touch.brake;
  c.throttle = gas && !brake ? 1 : brake ? -1 : 0;
  c.steer = (right ? 1 : 0) - (left ? 1 : 0);
  c.drift = !!(keys.Space || keys.ShiftLeft || keys.ShiftRight || touch.drift);
  c.item = !!(keys.KeyE || keys.KeyX || keys.ControlLeft || touch.item);
}

// ------------------------------------------------------------------ AI
function aiControls(k, dt) {
  const c = k.ctl, ai = k.ai, ti = k.ti;
  if (!ti.ok) { c.throttle = 1; c.steer = 0; c.drift = false; return; }
  ai.laneT -= dt;
  if (ai.laneT <= 0) { ai.laneT = 2 + rnd() * 4; ai.lane = clamp((rnd() * 2 - 1) * 5.5, -6, 6); }
  // dodge oil ahead
  let lane = ai.lane;
  for (const o of G.oils) { trackInfo(o.x, o.z, TI); const d = sDiff(TI.s, ti.s); if (d > 0 && d < 28 && Math.abs(TI.lat - lane) < 3.2) lane = TI.lat + (TI.lat > 0 ? -4.5 : 4.5); }
  const s = ti.s, look = 9 + Math.max(0, k.speed) * 0.42, f = frameAt(s + look, TI);
  // racing line: cut toward the inside of bends
  const bend = CURV[(f.i + 6) % N]; lane = clamp(lane + clamp(-bend * 9, -5, 5), -7, 7);
  const tx = f.x + f.rx * lane, tz = f.z + f.rz * lane, want = Math.atan2(tx - k.pos.x, tz - k.pos.z);
  const diff = wrapA(want - k.yaw);
  c.steer = clamp(-diff * 2.6, -1, 1);
  const ahead = Math.abs(CURV[(ti.i + Math.round(18 / STEP)) % N]);
  c.throttle = 1; if (ahead > 0.85 && k.speed > 30 && !k.driftDir) c.throttle = 0.2;
  // drifting
  const minT = [0.95, 1.95, 2.95][G.diff] * (k.ai.skill > 0.8 ? 1 : 0.6);
  if (!k.driftDir) { c.drift = ahead > 0.42 && k.speed > 23 && Math.abs(c.steer) > 0.3 && k.grounded; }
  else c.drift = !(ahead < 0.2 && k.driftT > 0.95) && !(k.driftT > minT + 0.4) && !(Math.abs(diff) > 1.1 && Math.sign(-diff) !== k.driftDir);
  // items
  c.item = false;
  if (k.item && G.mode === 'race') {
    ai.holdItem += dt;
    if (ai.holdItem > 0.6) {
      let use = false;
      if (k.item === 'turbo') use = ahead < 0.3 && !k.offroad;
      else if (k.item === 'bolt') use = !!findTarget(k, 55) || ai.holdItem > 9;
      else if (k.item === 'oil') use = G.karts.some(o => o !== k && sDiff(o.progress % L, k.progress % L) < 0 && k.progress - o.progress < 22 && k.progress - o.progress > 3) || ai.holdItem > 12;
      else if (k.item === 'shield') use = G.bolts.some(b => b.owner !== k && b.pos.distanceTo(k.pos) < 35) || ai.holdItem > 6 + k.idx;
      c.item = use;
    }
  }
}
function findTarget(k, range) {
  let best = null, bd = range;
  for (const o of G.karts) { if (o === k || o.finished) continue; const d = o.progress - k.progress; if (d > 2 && d < bd) { bd = d; best = o; } }
  return best;
}

// ------------------------------------------------------------------ kart physics (Jolt idea, arcade tuned)
const GRAV = 34;
function respawn(k) {
  const ti = k.ti, s = ti.ok ? ti.s : k.lastS, f = frameAt(s, {});
  k.pos.set(f.x, f.y + 3, f.z); k.yaw = k.moveYaw = Math.atan2(f.tx, f.tz); k.speed = 0; k.velY = 0; k.grounded = false;
  k.driftDir = 0; k.driftT = 0; k.driftTier = 0; k.spin = 0; k.immune = 1.2;
  SMOKE_puff(k.pos.x, k.pos.y, k.pos.z, 14, 1);
}
function spinOut(k, by) {
  if (k.immune > 0 || k.spin > 0) return;
  if (k.shield > 0) { k.shield = 0; burst(k.pos.x, k.pos.y + 1, k.pos.z, 40, [0.4, 0.9, 1]); if (k.isPlayer) SND.blip(900, 0.25, 'triangle', 0.15, 300); return; }
  k.spin = 1.15; k.speed *= 0.35; k.driftDir = 0; k.driftT = 0; k.driftTier = 0; k.boost = 0;
  burst(k.pos.x, k.pos.y + 1.4, k.pos.z, 30, [1, 0.9, 0.3]);
  if (k.isPlayer) { G.shake = Math.min(1, G.shake + 0.7); SND.noise(0.4, 0.3, 600); showMsg(by ? 'Hit by ' + by.name + '!' : 'Spun out!', 1.2, true); }
  if (by && by.isPlayer) { SND.blip(660, 0.12, 'square', 0.1, 990); showMsg('Hit ' + k.name + '!', 1, true); }
}
function updateKart(k, dt) {
  const c = k.ctl, ti = k.ti, racing = G.mode === 'race';
  k.immune = Math.max(0, k.immune - dt);
  if (k.spin > 0) { k.spin -= dt; k.spinAng += dt * 13; if (k.spin <= 0) k.spinAng = 0; }
  if (k.shield > 0) k.shield -= dt;
  let throttle = racing && k.spin <= 0 ? c.throttle : 0, steer = k.spin > 0 ? 0 : c.steer;
  if (k.stall > 0) { k.stall -= dt; throttle = 0; }
  k.offroad = ti.ok && Math.abs(ti.lat) > HALF + 1.4 && k.grounded;
  let maxS = k.maxSpeed * (k.offroad && k.boost <= 0 ? 0.55 : 1);
  if (k.boost > 0) { maxS = k.maxSpeed * 1.3; k.boost -= dt; }
  if (k.boost > 0 && racing) { if (k.speed < maxS) k.speed = Math.min(maxS, k.speed + 70 * dt); }
  else if (throttle > 0) { if (k.speed < maxS) k.speed += throttle * k.accel * (1 - 0.55 * Math.max(0, k.speed) / maxS) * dt; }
  else if (throttle < 0) k.speed -= (k.speed > 0 ? 40 : 14) * dt;
  else k.speed = damp(k.speed, 0, 0.6, dt);
  if (k.speed > maxS) k.speed = damp(k.speed, maxS, k.offroad ? 3 : 1.4, dt);
  if (k.speed < -11) k.speed = -11;
  // drift start / release
  const driftPress = c.drift && !k.prevDrift; k.prevDrift = c.drift;
  if (c.drift && !k.driftDir && k.grounded && k.speed > 16 && Math.abs(steer) > 0.25 && k.spin <= 0 && racing && (driftPress || !k.isPlayer || k.hopReady)) {
    k.driftDir = Math.sign(steer); k.driftT = 0; k.driftTier = 0; k.velY = 4.2; k.grounded = false; k.hopReady = false;
    if (k.isPlayer) SND.blip(220, 0.08, 'triangle', 0.08, 330);
  }
  if (driftPress) k.hopReady = true; if (!c.drift) k.hopReady = false;
  if (k.driftDir && (!c.drift || k.speed < 10 || k.spin > 0)) {
    if (k.spin <= 0 && k.driftTier > 0) {
      k.boost = Math.max(k.boost, [0, 0.55, 0.95, 1.45][k.driftTier]);
      const cc = TIER_COL[k.driftTier]; burst(k.pos.x - Math.sin(k.yaw) * 1.8, k.pos.y + 0.6, k.pos.z - Math.cos(k.yaw) * 1.8, 26, cc);
      if (k.isPlayer) { SND.blip(300, 0.35, 'sawtooth', 0.1, 900); showMsg(['', 'Boost!', 'Super boost!', 'ULTRA BOOST!'][k.driftTier], 0.8, true); G.shake = Math.min(1, G.shake + 0.15); }
    }
    k.driftDir = 0; k.driftT = 0; k.driftTier = 0;
  }
  let yawRate;
  if (k.driftDir) {
    const s = steer * k.driftDir; yawRate = k.driftDir * (1.5 + 0.85 * s) * clamp(k.speed / 20, 0.6, 1);
    if (k.grounded) { k.driftT += dt * (0.75 + 0.5 * Math.max(0, s)); const tier = k.driftT > 2.9 ? 3 : k.driftT > 1.9 ? 2 : k.driftT > 0.9 ? 1 : 0;
      if (tier > k.driftTier) { k.driftTier = tier; if (k.isPlayer) SND.blip(500 + tier * 200, 0.12, 'triangle', 0.09); } }
  } else {
    const sf = clamp(Math.abs(k.speed) / 12, 0, 1) * (k.speed < 0 ? -1 : 1);
    yawRate = steer * 2.25 * sf * (1 - 0.22 * clamp(k.speed / 45, 0, 1));
  }
  if (!k.grounded) yawRate *= 0.65;
  k.yaw = wrapA(k.yaw - yawRate * dt);
  const grip = k.driftDir ? 3.3 : (k.grounded ? 15 : 1.5);
  k.moveYaw = wrapA(k.moveYaw + wrapA(k.yaw - k.moveYaw) * (1 - Math.exp(-grip * dt)));
  k.pos.x += Math.sin(k.moveYaw) * k.speed * dt; k.pos.z += Math.cos(k.moveYaw) * k.speed * dt;
  // ground
  const wasRamp = k.onRamp;
  let g = groundKart(k.pos.x, k.pos.z, ti); k.onRamp = rampLift(ti) > 0;
  if (!ti.ok) { respawn(k); return; }
  if (k.grounded) {
    if (k.pos.y - g < 0.6 && g - k.pos.y < 2.5) { k.velY = clamp((g - k.pos.y) / dt, -25, 25); k.pos.y = g; }
    else k.grounded = false;
    if (wasRamp && !k.onRamp && sDiff(ti.s, RAMP.s0) > 0) { k.velY = Math.max(k.velY, 9 + k.speed * 0.13); k.grounded = false; k.airBig = true; if (k.isPlayer) SND.blip(180, 0.3, 'sawtooth', 0.08, 420); }
  }
  if (!k.grounded) {
    k.velY -= GRAV * dt; k.pos.y += k.velY * dt;
    if (k.pos.y <= g) {
      const impact = -k.velY; k.pos.y = g; k.velY = 0; k.grounded = true; k.squash = clamp(impact / 40, 0, 0.32);
      if (impact > 9) { SMOKE_puff(k.pos.x, g, k.pos.z, Math.min(24, impact | 0), 0.8); if (k.isPlayer && impact > 14) { G.shake = Math.min(1, G.shake + 0.25); SND.noise(0.18, 0.15, 400); } }
      if (k.airBig) { k.airBig = false; if (k.isPlayer || rnd() < 0.5) k.boost = Math.max(k.boost, 0.45); } // landing trick boost
    }
  }
  // walls
  const lim = WALL - 1.4;
  if (Math.abs(ti.lat) > lim) {
    const sg = Math.sign(ti.lat), push = Math.abs(ti.lat) - lim; k.pos.x -= ti.rx * push * sg; k.pos.z -= ti.rz * push * sg;
    const into = (Math.sin(k.moveYaw) * ti.rx + Math.cos(k.moveYaw) * ti.rz) * sg * Math.sign(k.speed || 1);
    if (into > 0.05) {
      const ty = Math.atan2(ti.tx, ti.tz) + (k.speed < 0 ? Math.PI : 0), d = wrapA(ty - k.moveYaw) * Math.min(1, into * 1.4);
      k.moveYaw = wrapA(k.moveYaw + d); k.yaw = wrapA(k.yaw + d * 0.8); k.speed *= 1 - 0.55 * into;
      if (into > 0.25) { burst(k.pos.x + ti.rx * sg * 1.2, k.pos.y + 0.6, k.pos.z + ti.rz * sg * 1.2, 12, [1, 0.8, 0.4]); if (k.isPlayer) { G.shake = Math.min(1, G.shake + into * 0.5); SND.noise(0.15, 0.2, 1200); } }
    }
  }
  if (k.pos.y < -40) respawn(k);
  k.lastS = ti.s;
  // boost pads
  if (k.grounded) for (const p of pads) { const d = sDiff(ti.s, p.s0); if (d >= 0 && d <= p.len && Math.abs(ti.lat - p.lat) < p.w + 0.6) { if (k.boost < 0.9 && k.isPlayer) SND.blip(400, 0.3, 'sawtooth', 0.09, 1100); k.boost = Math.max(k.boost, 1.0); } }
  // progress + laps
  const ds = sDiff(ti.s, k.sPrev); if (Math.abs(ds) > Math.abs(k.speed) * dt * 1.6 + 1.5) G.jumps = (G.jumps || 0) + 1; k.progress += ds; k.sPrev = ti.s;
  if (k.isPlayer && racing) {
    const fw = Math.sin(k.yaw) * ti.tx + Math.cos(k.yaw) * ti.tz;
    k.wrongT = fw < -0.25 && Math.abs(k.speed) > 4 ? k.wrongT + dt : 0;
  }
  const lap = Math.floor(k.progress / L);
  if (lap > k.lapDone && !k.finished) {
    if (k.lapDone >= 0 && racing) { k.lapTimes.push(G.raceTime - k.lapStart); k.lapStart = G.raceTime; }
    k.lapDone = lap;
    if (racing && k.lapDone >= G.laps) finishKart(k);
    else if (k.isPlayer && k.lapDone >= 1) { if (k.lapDone === G.laps - 1) { showMsg('FINAL LAP!', 1.6); SND.blip(660, 0.15); setTimeout(() => SND.blip(880, 0.3), 160); } else showMsg('Lap ' + (k.lapDone + 1), 1.2); }
  }
}
function finishKart(k) {
  k.finished = true; k.finishTime = G.raceTime; G.finishOrder.push(k);
  if (k.isPlayer) {
    const place = G.finishOrder.length; showMsg(place === 1 ? 'YOU WIN!' : ord(place) + ' place!', 3);
    SND.blip(523, 0.15); setTimeout(() => SND.blip(659, 0.15), 150); setTimeout(() => SND.blip(784, 0.4), 300);
    for (let i = 0; i < 160; i++) confetti(k.pos);
    G.finishWait = 0.01;
    const best = store.get('best', null), bl = store.get('bestLap', null), myBestLap = Math.min(...k.lapTimes);
    if (G.laps === 3 && (best == null || k.finishTime < best)) { store.set('best', k.finishTime); G.newBest = true; } else G.newBest = false;
    if (isFinite(myBestLap) && (bl == null || myBestLap < bl)) store.set('bestLap', myBestLap);
  }
}
const TIER_COL = [[1, 1, 1], [0.35, 0.82, 1], [1, 0.6, 0.15], [0.85, 0.35, 1]];

// ------------------------------------------------------------------ items
const ITEM_INFO = {
  turbo: { name: 'Turbo', svg: '<svg viewBox="0 0 48 48"><path d="M8 34l12-10L8 14h8l12 10-12 10z" fill="#ff8a00"/><path d="M22 34l12-10-12-10h8l12 10-12 10z" fill="#ffd23a"/></svg>' },
  bolt: { name: 'Spark Bolt', svg: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#2a2355"/><path d="M27 6L12 27h10l-3 15 17-23H26z" fill="#ffe14d"/></svg>' },
  oil: { name: 'Oil Slick', svg: '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="34" rx="19" ry="7" fill="#1c1c22"/><path d="M24 6c6 9 11 15 11 21a11 11 0 01-22 0c0-6 5-12 11-21z" fill="#2c2c36"/><path d="M19 26c0 4 2 6 5 7" stroke="#9fe0ff" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>' },
  shield: { name: 'Shield', svg: '<svg viewBox="0 0 48 48"><path d="M24 5l16 6v11c0 11-7 18-16 21C15 40 8 33 8 22V11z" fill="#46b4ff"/><path d="M24 11l10 4v8c0 7-4 12-10 14z" fill="#bff0ff"/></svg>' }
};
const ITEM_KEYS = Object.keys(ITEM_INFO);
function rollItem(k) {
  const r = k.rank, w = r <= 2 ? [1, 2, 4, 3] : r <= 5 ? [3, 3, 2, 2] : [6, 3, 1, 1];
  let t = rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < 4; i++) { t -= w[i]; if (t <= 0) return ITEM_KEYS[i]; } return 'turbo';
}
function useItem(k) {
  const it = k.item; if (!it) return; k.item = null; k.ai.holdItem = 0;
  const fx = Math.sin(k.yaw), fz = Math.cos(k.yaw);
  if (it === 'turbo') { k.boost = Math.max(k.boost, 1.5); burst(k.pos.x - fx * 2, k.pos.y + 0.8, k.pos.z - fz * 2, 30, [1, 0.6, 0.15]); if (k.isPlayer) { SND.blip(200, 0.5, 'sawtooth', 0.12, 1200); G.shake = Math.min(1, G.shake + 0.2); } }
  else if (it === 'bolt') {
    const mesh = new T.Group(); mesh.add(new T.Mesh(new T.SphereGeometry(0.7, 10, 8), new T.MeshBasicMaterial({ color: 0xfff3a0 })));
    const halo = new T.Mesh(new T.SphereGeometry(1.25, 10, 8), new T.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.35, depthWrite: false })); mesh.add(halo);
    scene.add(mesh);
    G.bolts.push({ mesh, pos: new T.Vector3(k.pos.x + fx * 3, k.pos.y + 1, k.pos.z + fz * 3), yaw: k.yaw, speed: Math.max(72, k.speed + 34), owner: k, life: 4, lane: k.ti.ok ? clamp(k.ti.lat, -7, 7) : 0, ti: {} });
    if (k.isPlayer) SND.blip(1200, 0.25, 'square', 0.08, 500);
  } else if (it === 'oil') {
    const x = k.pos.x - fx * 3.4, z = k.pos.z - fz * 3.4, gy = groundKart(x, z, TI);
    const mesh = new T.Mesh(new T.CircleGeometry(2.2, 20), new T.MeshBasicMaterial({ map: oilTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, gy + 0.12, z); scene.add(mesh);
    G.oils.push({ mesh, x, z, y: gy, life: 20, owner: k, ownerT: 0.8 });
    if (k.isPlayer) SND.noise(0.25, 0.12, 300);
  } else if (it === 'shield') { k.shield = 8; if (k.isPlayer) SND.blip(500, 0.3, 'triangle', 0.1, 1000); }
}
const oilTex = canvasTex(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(20,20,28,.95)'); g.addColorStop(0.75, 'rgba(25,25,35,.9)'); g.addColorStop(1, 'rgba(25,25,35,0)');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128); c.strokeStyle = 'rgba(140,220,255,.55)'; c.lineWidth = 4; c.beginPath(); c.arc(58, 60, 26, 3.6, 5.4); c.stroke();
  c.strokeStyle = 'rgba(255,120,220,.45)'; c.beginPath(); c.arc(70, 66, 30, 0.3, 1.6); c.stroke();
});
function updateItems(dt) {
  // crystal pickups
  for (const r of itemRows) {
    if (r.off > 0) { r.off -= dt; if (r.off <= 0) { r.mesh.visible = true; burst(r.x, r.y, r.z, 10, [0.6, 0.9, 1]); } continue; }
    for (const k of G.karts) {
      const dx = k.pos.x - r.x, dz = k.pos.z - r.z;
      if (dx * dx + dz * dz < 5.3 && Math.abs(k.pos.y + 1 - r.y) < 3) {
        r.off = 3; r.mesh.visible = false; burst(r.x, r.y, r.z, 24, [0.5, 0.9, 1]);
        if (!k.item && k.roll <= 0 && G.mode === 'race') { k.roll = 1.1; k.rollItem = rollItem(k); if (k.isPlayer) SND.blip(880, 0.1, 'triangle', 0.08, 1320); }
        break;
      }
    }
  }
  for (const k of G.karts) {
    if (k.roll > 0) { k.roll -= dt; if (k.roll <= 0) { k.item = k.rollItem; k.ai.holdItem = 0; if (k.isPlayer) SND.blip(1320, 0.12, 'triangle', 0.1); } }
    const press = k.ctl.item && !k.prevItem; k.prevItem = k.ctl.item;
    if (press && k.item && k.spin <= 0 && G.mode === 'race') useItem(k);
  }
  // bolts
  for (let i = G.bolts.length - 1; i >= 0; i--) {
    const b = G.bolts[i]; b.life -= dt; trackInfo(b.pos.x, b.pos.z, b.ti);
    const tgt = findTarget(b.owner, 400); let aimX, aimZ;
    if (tgt && tgt.pos.distanceTo(b.pos) < 38) { aimX = tgt.pos.x; aimZ = tgt.pos.z; }
    else if (b.ti.ok) { const f = frameAt(b.ti.s + 14, TI); aimX = f.x + f.rx * b.lane; aimZ = f.z + f.rz * b.lane; }
    if (aimX !== undefined) b.yaw = wrapA(b.yaw + clamp(wrapA(Math.atan2(aimX - b.pos.x, aimZ - b.pos.z) - b.yaw), -6 * dt, 6 * dt));
    b.pos.x += Math.sin(b.yaw) * b.speed * dt; b.pos.z += Math.cos(b.yaw) * b.speed * dt;
    b.pos.y = damp(b.pos.y, groundKart(b.pos.x, b.pos.z, TI) + 1.1, 12, dt);
    b.mesh.position.copy(b.pos);
    let dead = b.life <= 0 || !b.ti.ok || Math.abs(b.ti.lat) > WALL;
    if (!dead) for (const k of G.karts) { if (k === b.owner && b.life > 3.6) continue; if (k.pos.distanceTo(b.pos) < 2.6) { spinOut(k, b.owner); dead = true; break; } }
    if (dead) { burst(b.pos.x, b.pos.y, b.pos.z, 26, [1, 0.9, 0.4]); scene.remove(b.mesh); G.bolts.splice(i, 1); }
  }
  // oils
  for (let i = G.oils.length - 1; i >= 0; i--) {
    const o = G.oils[i]; o.life -= dt; o.ownerT -= dt; let dead = o.life <= 0;
    if (!dead) for (const k of G.karts) {
      if (k === o.owner && o.ownerT > 0) continue; if (!k.grounded) continue;
      const dx = k.pos.x - o.x, dz = k.pos.z - o.z; if (dx * dx + dz * dz < 6.2) { spinOut(k, o.owner); dead = true; break; }
    }
    if (o.life < 1) o.mesh.material.opacity = o.life;
    if (dead) { scene.remove(o.mesh); G.oils.splice(i, 1); }
  }
}

// ------------------------------------------------------------------ effects helpers
function burst(x, y, z, n, c) { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, u = rnd() * 2 - 1, s = 6 + rnd() * 12, h = Math.sqrt(1 - u * u);
  FX.spawn(x, y, z, Math.cos(a) * h * s, u * s + 4, Math.sin(a) * h * s, c[0], c[1], c[2], 0.35 + rnd() * 0.4, 0.4 + rnd() * 0.4, 18, 1.5); } }
function SMOKE_puff(x, y, z, n, a = 0.7) { for (let i = 0; i < n; i++) { const an = rnd() * 6.28, s = 2 + rnd() * 5;
  SMOKE.spawn(x + Math.cos(an), y + 0.3, z + Math.sin(an), Math.cos(an) * s, 1 + rnd() * 2, Math.sin(an) * s, 0.82, 0.76, 0.66, 1.2 + rnd(), 0.8 + rnd() * 0.6, -1, 2, 2.5, a); } }
function confetti(p) { const cs = [[1, 0.35, 0.2], [0.79, 1, 0.23], [0.27, 0.7, 1], [1, 0.31, 0.6], [1, 0.82, 0.23]], c = cs[(rnd() * 5) | 0];
  SMOKE.spawn(p.x + (rnd() - 0.5) * 4, p.y + 4 + rnd() * 3, p.z + (rnd() - 0.5) * 4, (rnd() - 0.5) * 14, 6 + rnd() * 10, (rnd() - 0.5) * 14, c[0], c[1], c[2], 0.35, 2.4 + rnd(), 9, 1.4, 0, 1); }

// ------------------------------------------------------------------ collisions between karts
function kartCollisions() {
  const ks = G.karts;
  for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
    const a = ks[i], b = ks[j], dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d2 = dx * dx + dz * dz;
    if (d2 > 9 || d2 < 1e-6 || Math.abs(a.pos.y - b.pos.y) > 2) continue;
    const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, ov = 3 - d;
    let wa = 0.5, wb = 0.5;
    if (a.boost > 0 && !(b.boost > 0)) { wa = 0.15; wb = 0.85; } else if (b.boost > 0 && !(a.boost > 0)) { wa = 0.85; wb = 0.15; }
    a.pos.x -= nx * ov * wa; a.pos.z -= nz * ov * wa; b.pos.x += nx * ov * wb; b.pos.z += nz * ov * wb;
    // whoever runs into the other loses a little speed
    const fa = Math.sin(a.moveYaw) * nx + Math.cos(a.moveYaw) * nz, fb = -(Math.sin(b.moveYaw) * nx + Math.cos(b.moveYaw) * nz);
    if (fa > 0.3) a.speed *= 0.985; if (fb > 0.3) b.speed *= 0.985;
    if ((a.isPlayer || b.isPlayer) && ov > 0.4) { G.shake = Math.min(1, G.shake + 0.08); if (rnd() < 0.3) SND.noise(0.08, 0.1, 1500); }
    if (ov > 0.3) FX.spawn((a.pos.x + b.pos.x) / 2, a.pos.y + 0.7, (a.pos.z + b.pos.z) / 2, (rnd() - 0.5) * 8, 4, (rnd() - 0.5) * 8, 1, 0.85, 0.4, 0.3, 0.3, 15);
  }
}

// ------------------------------------------------------------------ ranking
function rankKarts() {
  const order = G.karts.slice().sort((a, b) => {
    const fa = a.finished ? G.finishOrder.indexOf(a) : 99, fb = b.finished ? G.finishOrder.indexOf(b) : 99;
    if (fa !== fb) return fa - fb; return b.progress - a.progress;
  });
  order.forEach((k, i) => k.rank = i + 1); return order;
}

// ------------------------------------------------------------------ simulation step
function step(dt) {
  G.time += dt;
  if (G.mode === 'countdown') {
    G.count -= dt;
    if (G.player) { const p = G.player; const gas = keys.ArrowUp || keys.KeyW || G.touch; if (gas && p.firstGas < 0) p.firstGas = G.count; if (!gas && !G.touch) p.firstGas = -1; }
    const n = Math.ceil(G.count);
    if (n !== G.lastCount && n > 0 && !G.demo) { G.lastCount = n; showMsg(String(n), 1); SND.blip(440, 0.18, 'square', 0.12); }
    if (G.count <= 0) {
      G.mode = 'race';
      if (!G.demo) { showMsg('GO!', 0.9); SND.blip(880, 0.45, 'square', 0.14); }
      for (const k of G.karts) {
        if (k.isPlayer) {
          if (G.touch) { if (k.firstGas >= 0) k.boost = 0.4; }
          else if (k.firstGas >= 0 && k.firstGas <= 0.75) { k.boost = 1.1; showMsg('ROCKET START!', 1.2, true); SND.blip(300, 0.5, 'sawtooth', 0.12, 1200); }
        } else if (rnd() < [0.2, 0.4, 0.6][G.diff]) k.boost = 0.9;
      }
    }
  } else if (G.mode === 'race') G.raceTime += dt;
  for (const k of G.karts) {
    const auto = !k.isPlayer || G.autopilot || k.finished;
    if (auto) aiControls(k, dt); else playerControls(k);
    // gentle catch-up for rivals in a real race (never for the player)
    if (!k.isPlayer && G.player && !G.demo && !k.finished) {
      const gap = G.player.progress - k.progress; k.maxSpeedNow = k.maxSpeed * (1 + clamp(gap / 500, -0.07, 0.09));
      const base = k.maxSpeed; k.maxSpeed = k.maxSpeedNow; updateKart(k, dt); k.maxSpeed = base;
    } else updateKart(k, dt);
  }
  kartCollisions();
  updateItems(dt);
  rankKarts();
  if (!G.demo && G.finishWait > 0) {
    G.finishWait += dt;
    const allDone = G.karts.every(k => k.finished);
    if ((allDone || G.finishWait > 7) && !G.results) showResults();
  }
}

// ------------------------------------------------------------------ visuals per frame
const tmpV = new T.Vector3(), lookV = new T.Vector3();
function updateVisuals(dt) {
  const t = G.time;
  for (const k of G.karts) {
    const m = k.m, ti = k.ti;
    // ground tilt
    const fx = Math.sin(k.yaw), fz = Math.cos(k.yaw), rx = -fz, rz = fx;
    let pitch = 0, roll = 0;
    if (k.grounded) {
      const hf = groundKart(k.pos.x + fx * 1.4, k.pos.z + fz * 1.4, TI), hb = groundKart(k.pos.x - fx * 1.4, k.pos.z - fz * 1.4, TI);
      const hr = groundKart(k.pos.x + rx * 1.1, k.pos.z + rz * 1.1, TI), hl = groundKart(k.pos.x - rx * 1.1, k.pos.z - rz * 1.1, TI);
      pitch = Math.atan2(hf - hb, 2.8); roll = Math.atan2(hl - hr, 2.2);
    } else pitch = clamp(k.velY * 0.025, -0.4, 0.4);
    k.pitch = damp(k.pitch, pitch, 14, dt); k.roll = damp(k.roll, roll, 14, dt);
    m.root.position.copy(k.pos);
    const driftVis = k.driftDir ? -k.driftDir * 0.32 : 0;
    m.root.rotation.set(-k.pitch, k.yaw + k.spinAng + driftVis * 0.4, k.roll);
    // body motion: lean, squash, bounce
    k.steerVis = damp(k.steerVis, k.spin > 0 ? 0 : k.ctl.steer, 10, dt);
    k.squash = damp(k.squash, 0, 7, dt);
    const sp = clamp(k.speed / 45, 0, 1);
    m.body.rotation.z = -k.steerVis * sp * 0.07 + (k.driftDir ? -k.driftDir * 0.06 : 0);
    m.body.rotation.x = k.boost > 0 ? -0.06 : 0;
    m.body.position.y = Math.sin(t * 38 + k.idx) * 0.02 * (0.3 + sp) + (k.offroad ? Math.sin(t * 25 + k.idx * 3) * 0.06 : 0);
    m.body.scale.set(1 + k.squash * 0.5, 1 - k.squash, 1 + k.squash * 0.4);
    for (const w of m.wheels) w.rotation.x += k.speed * dt / 0.55;
    for (const s of m.steer) s.rotation.y = -k.steerVis * 0.45;
    m.wheelG.children[0].rotation.z = k.steerVis * 1.3; m.wheelG.children[1].rotation.z = k.steerVis * 1.3;
    // driver pose blend
    const P = k.pose, finished = k.finished && !G.demo;
    P.steer = damp(P.steer, k.steerVis, 12, dt); P.hit = damp(P.hit, k.spin > 0 ? 1 : 0, 10, dt);
    P.cheer = damp(P.cheer, finished ? 1 : 0, 4, dt); P.boost = damp(P.boost, k.boost > 0 ? 1 : 0, 8, dt);
    m.torso.rotation.z = P.steer * 0.17 * (1 - P.hit);
    m.torso.rotation.x = -0.18 * P.boost + Math.sin(t * 20) * 0.04 * P.hit;
    m.head.rotation.y = -P.steer * 0.45 + Math.sin(t * 9) * 0.6 * P.hit + Math.sin(t * 2.5) * 0.4 * P.cheer;
    m.head.rotation.z = Math.sin(t * 14) * 0.25 * P.hit;
    for (const a of m.arms) {
      const drive = 0.48 - a.side * P.steer * 0.35, up = -2.7, wave = -2.5 + Math.sin(t * 11 + a.side) * 0.35;
      const cheerArm = a.side > 0 ? wave : drive;
      a.sh.rotation.x = lerp(lerp(drive, up, P.hit), cheerArm, P.cheer);
      a.sh.rotation.y = -a.side * 0.18 * (1 - P.hit);
      a.sh.rotation.z = a.side * 0.5 * P.hit + (a.side > 0 ? 0.3 * P.cheer : 0);
      a.el.rotation.x = lerp(0.25, -0.3, Math.max(P.hit, P.cheer));
    }
    m.shield.visible = k.shield > 0; if (k.shield > 0) { const s = 1 + Math.sin(t * 8) * 0.04; m.shield.scale.set(s, s, s); m.shield.material.opacity = k.shield < 1.5 ? 0.12 + 0.12 * Math.sin(t * 30) : 0.22; }
    // blob shadow
    const gy = ti.ok ? roadBlend(k.pos.x, k.pos.z, ti) + rampLift(ti) : k.pos.y; const hgt = Math.max(0, k.pos.y - gy);
    m.blob.position.set(k.pos.x, gy + 0.14, k.pos.z); m.blob.rotation.z = k.yaw; const bs = 1 / (1 + hgt * 0.15); m.blob.scale.set(bs, bs, 1); m.blob.material.opacity = bs;
    // emitters
    const bx = k.pos.x - fx * 2.05, bz = k.pos.z - fz * 2.05, ey = k.pos.y + 0.82;
    if (k.boost > 0) for (let i = 0; i < 3; i++) { const side = i % 2 ? 0.42 : -0.42;
      FX.spawn(bx + rx * side, ey, bz + rz * side, -fx * 10 + (rnd() - 0.5) * 3, 1 + rnd() * 2, -fz * 10 + (rnd() - 0.5) * 3, 1, 0.45 + rnd() * 0.35, 0.1, 0.55 + rnd() * 0.3, 0.18 + rnd() * 0.12, -2, 2, -1.2); }
    else if (rnd() < 0.25 && G.mode !== 'menu') SMOKE.spawn(bx, ey, bz, -fx * 2, 1.2, -fz * 2, 0.55, 0.55, 0.58, 0.35, 0.6, -1, 1, 1.4, 0.35);
    if (k.driftDir && k.grounded) {
      const c = TIER_COL[k.driftTier], n = k.driftTier ? 3 : 1;
      for (let i = 0; i < n; i++) for (const side of [-1, 1]) {
        const wx = k.pos.x - fx * 1.2 + rx * side * 1.2, wz = k.pos.z - fz * 1.2 + rz * side * 1.2;
        FX.spawn(wx, k.pos.y + 0.2, wz, (rnd() - 0.5) * 6 - fx * 4, 2 + rnd() * 4, (rnd() - 0.5) * 6 - fz * 4, c[0], c[1], c[2], k.driftTier ? 0.32 : 0.18, 0.25 + rnd() * 0.15, 20, 1);
      }
      if (rnd() < 0.5) SMOKE.spawn(k.pos.x - fx * 1.6, k.pos.y + 0.3, k.pos.z - fz * 1.6, -fx * 3, 1.5, -fz * 3, 0.9, 0.9, 0.92, 0.9, 0.7, -1, 1.5, 3, 0.4);
    }
    if (k.offroad && Math.abs(k.speed) > 8 && rnd() < 0.6) SMOKE.spawn(k.pos.x - fx * 1.8, k.pos.y + 0.3, k.pos.z - fz * 1.8, -fx * 4 + (rnd() - 0.5) * 3, 2 + rnd() * 2, -fz * 4 + (rnd() - 0.5) * 3, 0.66, 0.55, 0.38, 0.8, 0.8, 3, 1.4, 2.2, 0.6);
    if (k.spin > 0 && rnd() < 0.5) FX.spawn(k.pos.x + Math.cos(t * 12) * 1.2, k.pos.y + 3.1, k.pos.z + Math.sin(t * 12) * 1.2, 0, 0.5, 0, 1, 0.9, 0.3, 0.45, 0.3, 0, 0, 0);
  }
  for (const b of G.bolts) { b.mesh.children[1].scale.setScalar(1 + Math.sin(t * 40) * 0.18); for (let i = 0; i < 3; i++) FX.spawn(b.pos.x, b.pos.y, b.pos.z, (rnd() - 0.5) * 5, (rnd() - 0.5) * 5, (rnd() - 0.5) * 5, 1, 0.85, 0.25, 0.5, 0.3, 0, 2, -1); }
  // crystals spin + colour cycle
  G.crystalMat.color.setHSL((t * 0.15) % 1, 0.85, 0.65);
  for (const r of itemRows) if (r.mesh.visible) { r.mesh.rotation.y = t * 1.6 + r.phase; r.mesh.position.y = r.y + Math.sin(t * 2.4 + r.phase) * 0.25; }
  G.padTex.offset.y = (G.padTex.offset.y - dt * 1.6) % 1;
  for (const b of G.balloons) { b.g.position.y = b.y + Math.sin(t * 0.4 + b.ph) * 3; b.g.rotation.y += dt * 0.05; }
  for (const c of G.clouds) { c.position.x += dt * 2; if (c.position.x > 950) c.position.x = -950; }
  // boost speed streaks around the camera
  const p = G.player;
  if (p && p.boost > 0 && G.camMode === 0) for (let i = 0; i < 2; i++) {
    const a = rnd() * 6.28, r = 3 + rnd() * 3, fx = Math.sin(G.camYaw), fz = Math.cos(G.camYaw);
    FX.spawn(camera.position.x + fx * 18 + Math.cos(a) * r * -fz, camera.position.y + Math.sin(a) * r * 0.7, camera.position.z + fz * 18 + Math.cos(a) * r * fx,
      -fx * 70, 0, -fz * 70, 0.9, 0.95, 1, 0.12, 0.28, 0, 0, 0, 0.7);
  }
  FX.update(dt); SMOKE.update(dt);
  updateCamera(dt);
  if (G.water) G.water.material.color.setHSL(0.56, 0.68, 0.53 + Math.sin(t * 0.8) * 0.02);
}

function updateCamera(dt) {
  let k = G.camTarget;
  if (G.demo) {
    G.demoSwitch -= dt;
    if (G.demoSwitch <= 0) { G.demoSwitch = 8; const pick = G.karts[(rnd() * 8) | 0]; G.camTarget = k = pick; G.camYaw = pick.yaw; G.demoAngle = rnd() * 6.28; }
    G.demoAngle = (G.demoAngle || 0) + dt * 0.25;
    const a = k.yaw + Math.PI + Math.sin(G.demoAngle) * 1.1, d = 13 + Math.sin(G.demoAngle * 0.7) * 3;
    tmpV.set(k.pos.x + Math.sin(a) * d, k.pos.y + 4.5 + Math.sin(G.demoAngle * 0.5) * 1.5, k.pos.z + Math.cos(a) * d);
    camera.position.lerp(tmpV, 1 - Math.exp(-3 * dt)); lookV.set(k.pos.x, k.pos.y + 1.2, k.pos.z); camera.lookAt(lookV);
    camera.fov = damp(camera.fov, 60, 2, dt); camera.updateProjectionMatrix(); return;
  }
  if (!k) return;
  const portrait = innerHeight > innerWidth;
  if (k.finished || G.results) {
    G.orbit = (G.orbit || 0) + dt * 0.35;
    tmpV.set(k.pos.x + Math.sin(G.orbit) * 10, k.pos.y + 3.6, k.pos.z + Math.cos(G.orbit) * 10);
    camera.position.lerp(tmpV, 1 - Math.exp(-2.5 * dt)); lookV.set(k.pos.x, k.pos.y + 1.4, k.pos.z); camera.lookAt(lookV);
  } else {
    const blend = wrapA(k.moveYaw - k.yaw) * 0.5;
    G.camYaw = wrapA(G.camYaw + wrapA(k.yaw + blend - G.camYaw) * (1 - Math.exp(-5 * dt)));
    const far = G.camMode === 1, back = (far ? 14 : 9) * (portrait ? 1.25 : 1) + (k.boost > 0 ? 1.2 : 0), up = far ? 6.5 : 3.9;
    const fx = Math.sin(G.camYaw), fz = Math.cos(G.camYaw);
    tmpV.set(k.pos.x - fx * back, k.pos.y + up, k.pos.z - fz * back);
    const gy = groundKart(tmpV.x, tmpV.z, TI); if (tmpV.y < gy + 1.6) tmpV.y = gy + 1.6;
    camera.position.x = damp(camera.position.x, tmpV.x, 12, dt); camera.position.z = damp(camera.position.z, tmpV.z, 12, dt);
    camera.position.y = damp(camera.position.y, tmpV.y, 7, dt);
    lookV.set(k.pos.x + fx * 5, k.pos.y + 1.5, k.pos.z + fz * 5); camera.lookAt(lookV);
  }
  // game feel: shake + speed fov
  G.shake = Math.max(0, G.shake - dt * 1.8);
  if (G.shake > 0 && !reduceMotion) { const s = G.shake * G.shake * 0.7; camera.position.x += (rnd() - 0.5) * s; camera.position.y += (rnd() - 0.5) * s; camera.position.z += (rnd() - 0.5) * s; }
  const fov = (portrait ? 78 : 66) + clamp(k.speed, 0, 60) * 0.17 + (k.boost > 0 ? 7 : 0);
  camera.fov = damp(camera.fov, fov, 4, dt); camera.updateProjectionMatrix();
  const scale = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
  FX.mat.uniforms.uScale.value = SMOKE.mat.uniforms.uScale.value = scale;
}
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------------ HUD
const hud = { pos: $('pos'), lap: $('lap'), time: $('time'), laps: $('laps'), item: $('item'), itemName: $('itemName'), kmh: $('kmh'), drift: $('drift').firstElementChild, msg: $('msg'), wrong: $('wrong'), map: $('map') };
const last = {};
function setText(el, key, v) { if (last[key] !== v) { last[key] = v; el.innerHTML = v; } }
function showMsg(text, dur, small) { hud.msg.textContent = text; hud.msg.classList.toggle('small', !!small); hud.msg.style.opacity = text ? 1 : 0; hud.msg.style.transform = 'scale(1.25)'; requestAnimationFrame(() => hud.msg.style.transform = 'scale(1)'); G.msgT = dur; }
function drawItemSlot(key, rolling) {
  const v = (rolling ? 'r' : '') + (key || '');
  if (last.item === v) return; last.item = v;
  hud.item.innerHTML = key ? ITEM_INFO[key].svg : ''; hud.item.classList.toggle('rolling', !!rolling);
  hud.itemName.textContent = key && !rolling ? ITEM_INFO[key].name + (G.touch ? '' : '  ·  E') : '';
}
let mapImg = null, mapT = null;
function buildMap() {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < N; i++) { x0 = Math.min(x0, X[i]); x1 = Math.max(x1, X[i]); z0 = Math.min(z0, Z[i]); z1 = Math.max(z1, Z[i]); }
  const W = hud.map.width, pad = 22, sc = (W - pad * 2) / Math.max(x1 - x0, z1 - z0), ox = (W - (x1 - x0) * sc) / 2, oz = (W - (z1 - z0) * sc) / 2;
  mapT = (x, z) => [ox + (x - x0) * sc, oz + (z - z0) * sc];
  const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round';
  for (const [w, col] of [[18, 'rgba(0,0,0,.45)'], [11, '#e9eef7']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= N; i += 3) { const p = mapT(X[i % N], Z[i % N]); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.closePath(); g.stroke(); }
  const s = mapT(X[0], Z[0]); g.fillStyle = '#c9ff3a'; g.fillRect(s[0] - 7, s[1] - 7, 14, 14);
  mapImg = c;
}
function updateHUD(dt) {
  const p = G.player; if (!p || G.demo) return;
  if (G.msgT > 0) { G.msgT -= dt; if (G.msgT <= 0) hud.msg.style.opacity = 0; }
  setText(hud.pos, 'pos', '<b>' + ord(p.rank) + '</b><small>/ 8</small>');
  setText(hud.lap, 'lap', 'Lap ' + clamp(p.lapDone + 1, 1, G.laps) + ' / ' + G.laps);
  setText(hud.time, 'time', fmt(p.finished ? p.finishTime : G.raceTime));
  setText(hud.laps, 'laps', p.lapTimes.map((t, i) => 'L' + (i + 1) + ' ' + fmt(t)).join('<br>'));
  setText(hud.kmh, 'kmh', String(Math.max(0, Math.round(p.speed * 3.2))));
  const dp = p.driftDir ? clamp(p.driftT / 2.9, 0, 1) : 0; hud.drift.style.width = (dp * 100).toFixed(0) + '%';
  hud.drift.style.background = ['#ffffff', '#5ad1ff', '#ff9a26', '#d95bff'][p.driftTier];
  if (p.roll > 0) drawItemSlot(ITEM_KEYS[Math.floor(G.time * 14) % 4], true); else drawItemSlot(p.item, false);
  hud.wrong.classList.toggle('hide', !(p.wrongT > 1));
  // minimap
  const g = hud.map.getContext('2d'), W = hud.map.width; g.clearRect(0, 0, W, W); if (mapImg) g.drawImage(mapImg, 0, 0);
  for (const k of G.karts.slice().sort((a, b) => b.rank - a.rank)) {
    const q = mapT(k.pos.x, k.pos.z); g.beginPath(); g.arc(q[0], q[1], k.isPlayer ? 10 : 7, 0, 6.29);
    g.fillStyle = '#' + k.color.toString(16).padStart(6, '0'); g.fill(); g.lineWidth = k.isPlayer ? 4 : 2; g.strokeStyle = k.isPlayer ? '#fff' : 'rgba(0,0,0,.6)'; g.stroke();
  }
}

// ------------------------------------------------------------------ menus
function buildMenu() {
  const d = $('drivers');
  ROSTER.forEach((r, i) => {
    const b = document.createElement('button'); b.className = 'drv'; b.type = 'button';
    const hex = c => '#' + c.toString(16).padStart(6, '0');
    b.innerHTML = `<i style="background:${hex(r.body)};--h:${hex(r.helm)}"></i>${r.name}`;
    b.onclick = () => { G.driver = i; store.set('driver', i); syncMenu(); SND.init(); }; d.appendChild(b);
  });
  $('diffs').querySelectorAll('button').forEach(b => b.onclick = () => { G.diff = +b.dataset.d; store.set('diff', G.diff); syncMenu(); });
  $('lapsSel').querySelectorAll('button').forEach(b => b.onclick = () => { G.menuLaps = +b.dataset.l; store.set('laps', G.menuLaps); syncMenu(); });
  G.diff = store.get('diff', 1); G.menuLaps = store.get('laps', 3);
  $('startBtn').onclick = startFromMenu;
  $('resumeBtn').onclick = togglePause; $('restartBtn').onclick = () => { G.laps = G.menuLaps; startRace(false); };
  $('quitBtn').onclick = toMenu; $('menuBtn').onclick = toMenu; $('againBtn').onclick = () => { G.laps = G.menuLaps; startRace(false); };
  $('bPause').onclick = togglePause; $('bCam').onclick = () => G.camMode = (G.camMode + 1) % 2; $('bMute').onclick = toggleMute;
  syncMenu();
}
function syncMenu() {
  $('drivers').querySelectorAll('.drv').forEach((b, i) => b.setAttribute('aria-pressed', i === G.driver));
  $('diffs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === G.diff));
  $('lapsSel').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.l === G.menuLaps));
  const best = store.get('best', null), bl = store.get('bestLap', null);
  $('best').textContent = best != null || bl != null ? 'Your best on this device: ' + (best != null ? '3-lap race ' + fmt(best) : '') + (bl != null ? (best != null ? ' · ' : '') + 'lap ' + fmt(bl) : '') : '';
  $('bMute').textContent = SND.muted ? 'OFF' : 'SND';
}
function startFromMenu() { SND.init(); G.laps = G.menuLaps; startRace(false); }
function toMenu() { G.laps = G.menuLaps; startRace(true); syncMenu(); }
function togglePause() {
  if (G.demo || G.results) return; G.paused = !G.paused; $('pause').classList.toggle('hide', !G.paused);
  if (SND.ctx) G.paused ? SND.ctx.suspend() : SND.ctx.resume();
}
function toggleMute() { SND.init(); SND.setMuted(!SND.muted); syncMenu(); }
function showResults() {
  G.results = true; const order = rankKarts(), p = G.player;
  // rivals still racing get a time worked out from their own average speed so far (marked "est.")
  const rows = order.map(k => {
    let t = k.finishTime, est = false;
    if (!k.finished) { const done = Math.max(1, k.progress); t = G.raceTime + (G.laps * L - k.progress) / (done / G.raceTime); est = true; }
    return `<tr class="${k.isPlayer ? 'me' : ''}"><td>${ord(k.rank)}</td><td>${k.name}${k.isPlayer ? ' (you)' : ''}</td><td class="t">${fmt(t)}${est ? ' est.' : ''}</td></tr>`;
  });
  $('resTable').innerHTML = rows.join('');
  $('resTitle').textContent = p.rank === 1 ? 'YOU WIN!' : p.rank <= 3 ? ord(p.rank) + ' PLACE!' : 'FINISHED ' + ord(p.rank);
  const bl = Math.min(...p.lapTimes);
  $('resNote').textContent = 'Best lap ' + fmt(bl) + (G.newBest ? ' · New best 3-lap time on this device!' : '') + ' · "est." = still racing, time worked out from their speed so far.';
  $('results').classList.remove('hide'); $('touch').classList.add('hide');
}

// ------------------------------------------------------------------ main loop
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => { if (document.hidden && SND.ctx) SND.ctx.suspend(); else if (SND.ctx && !G.paused) SND.ctx.resume(); });
let lastT = performance.now(), fpsAcc = 0, fpsN = 0;
G.perf = { fps: 0, jsMs: 0 };
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  fpsAcc += dt; fpsN++; if (fpsAcc > 1) { G.perf.fps = Math.round(fpsN / fpsAcc); fpsAcc = 0; fpsN = 0; }
  if (G.paused || document.hidden) { return; }
  const t0 = performance.now();
  dt *= G.timeScale;
  const steps = Math.max(1, Math.ceil(dt / (1 / 60))), h = dt / steps;
  for (let i = 0; i < steps; i++) step(h);
  updateVisuals(dt); updateHUD(dt);
  const p = G.player;
  if (p && !G.demo) { SND.engine(p.speed, p.boost > 0, !G.results); SND.skidSet(p.driftDir && p.grounded ? 1 : 0, p.driftTier); } else SND.engine(0, false, false);
  G.perf.jsMs = G.perf.jsMs * 0.95 + (performance.now() - t0) * 0.05;
  renderer.render(scene, camera);
}

// ------------------------------------------------------------------ boot
buildTrack();
buildWorld();
buildMap();
setupKarts();
buildMenu();
resize();
camera.position.set(0, 60, -200);
startRace(true);
requestAnimationFrame(frame);

// small hooks for automated tests (harmless for players)
window.__rally = {
  G, L: () => L, N: () => N,
  start(opts = {}) { if (opts.driver != null) G.driver = opts.driver; if (opts.diff != null) G.diff = opts.diff; G.menuLaps = opts.laps || 3; startFromMenu(); },
  minSeparation() { // smallest distance between two parts of the track that are far apart along the loop
    let best = 1e9; for (let i = 0; i < N; i += 2) for (let j = i + 60; j < N; j += 2) { if (N - (j - i) < 60) continue; const d = Math.hypot(X[i] - X[j], Z[i] - Z[j]); if (d < best) best = d; } return best; }
};
})();
