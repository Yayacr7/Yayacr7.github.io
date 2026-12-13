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
const mobile = matchMedia('(pointer: coarse)').matches;
const HIGH = store.get('gfx', mobile ? 'low' : 'high') === 'high';
let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas: $('game'), antialias: !HIGH && !mobile, powerPreference: 'high-performance' });
} catch (e) { fail('Your browser could not start 3D graphics (WebGL). Try another browser or turn on hardware acceleration.'); return; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene();
const HORIZON = [0.86, 0.92, 0.98];
const FOG = new T.Color().setRGB(HORIZON[0], HORIZON[1], HORIZON[2], T.SRGBColorSpace);
scene.fog = new T.Fog(FOG, 260, 1050);
const camera = new T.PerspectiveCamera(68, 1, 0.3, 2600);
const SUN = new T.Vector3(-0.5, 0.58, -0.64).normalize();
const hemi = new T.HemisphereLight(0xcfe6ff, 0x6b7a45, 0.9); scene.add(hemi);
const sunLight = new T.DirectionalLight(0xfff1dc, 3.1);
sunLight.castShadow = true; const SH = HIGH ? 75 : 50;
sunLight.shadow.mapSize.set(HIGH ? 2048 : 1024, HIGH ? 2048 : 1024);
Object.assign(sunLight.shadow.camera, { left: -SH, right: SH, top: SH, bottom: -SH, near: 1, far: 420 });
sunLight.shadow.bias = -0.0004; sunLight.shadow.normalBias = 0.05;
scene.add(sunLight); scene.add(sunLight.target);
let aniso = 1; try { aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()); } catch (e) {}

function canvasTex(w, h, draw, repeat, linear) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); if (!linear) t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso;
  if (repeat) { t.wrapS = T.RepeatWrapping; t.wrapT = T.RepeatWrapping; }
  return t;
}
const std = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.8, metalness: 0 }, o));

// sky: gradient + sun halo + sun disc (HDR, so the bloom catches it)
const SKY_FRAG = `varying vec3 vD; uniform vec3 uSun; uniform float uDisc;
  vec3 L(vec3 c){ return pow(c, vec3(2.2)); }
  void main(){ vec3 d = normalize(vD); float y = d.y;
    vec3 zen = L(vec3(0.15,0.42,0.84)), mid = L(vec3(0.42,0.68,0.96)), hor = L(vec3(${HORIZON.join(',')})), gnd = L(vec3(0.66,0.74,0.76));
    vec3 c = y > 0.0 ? mix(hor, mix(mid, zen, smoothstep(0.12, 0.85, y)), smoothstep(0.0, 0.22, y)) : mix(hor, gnd, smoothstep(0.0, -0.25, y));
    float s = max(dot(d, uSun), 0.0);
    c += L(vec3(1.0,0.8,0.55)) * pow(s, 6.0) * 0.22 + vec3(1.0,0.88,0.68) * pow(s, 90.0) * 0.8 + vec3(14.0,12.5,10.0) * uDisc * smoothstep(0.9992, 0.9996, s);
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
function skyMesh(r, disc = 1) {
  const m = new T.Mesh(new T.SphereGeometry(r, 40, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: { uSun: { value: SUN }, uDisc: { value: disc } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: SKY_FRAG }));
  m.frustumCulled = false; return m;
}
const sky = skyMesh(1800); sky.renderOrder = -1; scene.add(sky);
// reflections: the environment map is made from this same sky, so glossy paint reflects the real sky
{
  const pm = new T.PMREMGenerator(renderer), es = new T.Scene(); es.add(skyMesh(50, 0.04));
  const g = new T.Mesh(new T.CircleGeometry(48, 24), new T.MeshBasicMaterial({ color: 0x6f7468 })); g.rotation.x = -Math.PI / 2; g.position.y = -2; es.add(g);
  scene.environment = pm.fromScene(es, 0.02, 0.1, 200).texture; scene.environmentIntensity = 0.75; pm.dispose();
}

// post-processing (High): bloom for glowing things + a soft vignette
let composer = null, bloom = null;
if (HIGH) {
  try {
    const rt = new T.WebGLRenderTarget(16, 16, { type: T.HalfFloatType, samples: 4 });
    composer = new T.EffectComposer(renderer, rt);
    composer.addPass(new T.RenderPass(scene, camera));
    bloom = new T.UnrealBloomPass(new T.Vector2(256, 256), 0.42, 0.55, 1.02); composer.addPass(bloom);
    composer.addPass(new T.OutputPass());
    composer.addPass(new T.ShaderPass({
      uniforms: { tDiffuse: { value: null }, uAmt: { value: 0.28 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform sampler2D tDiffuse; uniform float uAmt; varying vec2 vUv;
        void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = (vUv - 0.5) * vec2(1.0, 0.85); float v = smoothstep(0.78, 0.2, length(d));
          c.rgb *= mix(1.0 - uAmt, 1.0, v); gl_FragColor = c; }` }));
  } catch (e) { composer = null; }
}

// ------------------------------------------------------------------ merge helper (meshoptimizer/bgfx idea: few draw calls)
function mergeGeos(items, withColor) { // items: [{g, m (Matrix4), c?}]
  let count = 0; const gs = [];
  for (const p of items) { const g = p.g.index ? p.g.toNonIndexed() : p.g.clone(); g.applyMatrix4(p.m); gs.push(g); count += g.attributes.position.count; }
  const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), uv = new Float32Array(count * 2), col = withColor ? new Float32Array(count * 3) : null; let o = 0;
  gs.forEach((g, k) => {
    const n = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
    if (col) { const c = items[k].c; for (let i = 0; i < n; i++) { col[(o + i) * 3] = c[0]; col[(o + i) * 3 + 1] = c[1]; col[(o + i) * 3 + 2] = c[2]; } }
    o += n; g.dispose();
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
  if (col) geo.setAttribute('color', new T.BufferAttribute(col, 3));
  return geo;
}
const M4 = new T.Matrix4(), Q = new T.Quaternion(), V1 = new T.Vector3(), V2 = new T.Vector3(), UP = new T.Vector3(0, 1, 0), E = new T.Euler();
function mat(x, y, z, rotY, sx, sy, sz) { Q.setFromAxisAngle(UP, rotY); return new T.Matrix4().compose(V1.set(x, y, z), Q, V2.set(sx, sy, sz)); }
// merge the static meshes directly inside a group into one mesh per material
function mergeStatic(group) {
  const byMat = new Map();
  for (const ch of group.children.slice()) if (ch.isMesh && !ch.userData.keep) { ch.updateMatrix(); if (!byMat.has(ch.material)) byMat.set(ch.material, []); byMat.get(ch.material).push(ch); }
  for (const [m, list] of byMat) {
    if (list.length < 2) continue;
    const g = mergeGeos(list.map(me => ({ g: me.geometry, m: me.matrix })));
    list.forEach(me => group.remove(me)); const nm = new T.Mesh(g, m); nm.castShadow = list.some(me => me.castShadow); nm.receiveShadow = list.some(me => me.receiveShadow); group.add(nm);
  }
}

// ------------------------------------------------------------------ world building
const TI = {}; // scratch
let itemRows = [], pads = [], windMats = [], flags = [], crowd = null, startLights = [];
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
  const m = new T.Mesh(g, material); m.receiveShadow = true; scene.add(m); return m;
}
const decal = (o) => std(Object.assign({ side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, o));
// wind sway for grass (vertex shader tweak shared by instanced meshes)
const WIND = { value: 0 };
function windify(m, amt) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uWind = WIND;
    sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x * 0.21 + instanceMatrix[3].z * 0.17;
      #else
        float ph = 0.0;
      #endif
      float sw = (sin(uWind * 1.9 + ph) + 0.4 * sin(uWind * 4.3 + ph * 2.1)) * ${amt.toFixed(3)} * position.y;
      transformed.x += sw; transformed.z += sw * 0.6;`);
  };
  return m;
}
function textBoard(w, h, bg, fg, text, font) {
  return canvasTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.font = font || `italic 900 ${Math.round(h * 0.62)}px Arial Black, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + h * 0.04); });
}
function gantry(s, text, color, withLights) {
  const f = frameAt(s, {}), g = new T.Group(); g.position.set(f.x, f.y, f.z); g.rotation.y = Math.atan2(f.tx, f.tz); scene.add(g);
  const pil = std({ color: 0x23283a, roughness: 0.45, metalness: 0.6 }), beamM = std({ color, roughness: 0.4, metalness: 0.2 });
  for (const sx of [-1, 1]) {
    const m = new T.Mesh(new T.BoxGeometry(1.2, 12, 1.2), pil); m.position.set(sx * (HALF + 3), 6 - 0.5, 0); m.castShadow = true; g.add(m);
    const foot = new T.Mesh(new T.BoxGeometry(2, 0.6, 2), pil); foot.position.set(sx * (HALF + 3), 0.1, 0); g.add(foot);
  }
  const beam = new T.Mesh(new T.BoxGeometry(2 * HALF + 7.4, 2.6, 1.3), beamM); beam.position.y = 11; beam.castShadow = true; g.add(beam);
  const tex = textBoard(1024, 128, '#0d1630', '#' + new T.Color(color).getHexString(), text);
  for (const face of [-1, 1]) {
    const p = new T.Mesh(new T.PlaneGeometry(2 * HALF + 6, 2.2), new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.5 }));
    p.position.set(0, 11, face * 0.67); if (face < 0) p.rotation.y = Math.PI; g.add(p);
  }
  if (withLights) { // five start lights facing the grid
    for (let i = 0; i < 5; i++) {
      const housing = new T.Mesh(new T.BoxGeometry(1.5, 1.5, 0.5), std({ color: 0x111318, roughness: 0.6 })); housing.position.set((i - 2) * 2.2, 13.1, -0.2); g.add(housing);
      const lm = new T.MeshStandardMaterial({ color: 0x220808, emissive: 0x000000, emissiveIntensity: 4, roughness: 0.3 });
      const l = new T.Mesh(new T.CircleGeometry(0.55, 20), lm); l.position.set((i - 2) * 2.2, 13.1, -0.47); l.rotation.y = Math.PI; g.add(l); startLights.push(lm);
    }
  }
  return g;
}

function buildWorld() {
  // ---- terrain: smooth, painted by height + slope, with a fine detail texture
  const SIZE = 1100, SEG = mobile ? 170 : 230;
  const tg = new T.PlaneGeometry(SIZE, SIZE, SEG, SEG); tg.rotateX(-Math.PI / 2);
  const pos = tg.attributes.position, cols = new Float32Array(pos.count * 3);
  for (let v = 0; v < pos.count; v++) {
    const x = pos.getX(v), z = pos.getZ(v); trackInfo(x, z, TI);
    let h = roadBlend(x, z, TI); const d = TI.ok ? Math.abs(TI.lat) : 999; if (d < HALF + 0.6) h -= 0.35;
    pos.setY(v, h);
    const n = vn(x / 9, z / 9) * 0.5 + 0.5, n2 = vn(x / 60 + 5, z / 60) * 0.5 + 0.5, n3 = vn(x / 23 - 7, z / 23 + 2) * 0.5 + 0.5;
    let r = lerp(0.36, 0.55, n2) + n * 0.04, g = lerp(0.62, 0.78, n2) + n * 0.05, b = lerp(0.20, 0.27, n);
    r = lerp(r, 0.72, n3 * n3 * 0.35); g = lerp(g, 0.80, n3 * n3 * 0.25); // sunny patches
    const dirt = smooth(HALF + 5, HALF + 1.5, d); r = lerp(r, 0.6, dirt); g = lerp(g, 0.5, dirt); b = lerp(b, 0.36, dirt);
    const sand = smooth(-3.2, -5.6, h); r = lerp(r, 0.9, sand); g = lerp(g, 0.82, sand); b = lerp(b, 0.62, sand);
    const rock = smooth(24, 40, h + n * 6); r = lerp(r, 0.55, rock); g = lerp(g, 0.53, rock); b = lerp(b, 0.52, rock);
    const snow = smooth(68, 92, h + n * 10); r = lerp(r, 0.95, snow); g = lerp(g, 0.97, snow); b = lerp(b, 1.0, snow);
    cols[v * 3] = lin(r); cols[v * 3 + 1] = lin(g); cols[v * 3 + 2] = lin(b);
  }
  tg.setAttribute('color', new T.BufferAttribute(cols, 3)); tg.computeVertexNormals();
  const detail = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = 'rgb(232,232,232)'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = 200 + Math.random() * 55 | 0; c.strokeStyle = `rgba(${v},${v},${v},.7)`; c.lineWidth = 1 + Math.random(); const x = Math.random() * w, y = Math.random() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (Math.random() - 0.5) * 3, y - 2 - Math.random() * 5); c.stroke(); }
  }, true, true);
  detail.repeat.set(150, 150);
  const terrain = new T.Mesh(tg, std({ vertexColors: true, map: detail, roughness: 0.95 }));
  terrain.receiveShadow = true; scene.add(terrain);

  // ---- lake: animated waves, sky reflection at grazing angles, sun glints
  const water = new T.Mesh(new T.CircleGeometry(160, 64), new T.ShaderMaterial({
    transparent: true, fog: false,
    uniforms: { uT: { value: 0 }, uSun: { value: SUN }, uFog: { value: FOG }, uNear: { value: scene.fog.near }, uFar: { value: scene.fog.far } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vW; uniform float uT; uniform vec3 uSun, uFog; uniform float uNear, uFar;
      vec3 L(vec3 c){ return pow(c, vec3(2.2)); }
      void main(){ vec2 p = vW.xz; float t = uT;
        float dx = 0.35*cos(p.x*0.21+t*1.3)*0.21 + 0.2*cos((p.x+p.y)*0.37-t*1.9)*0.37 + 0.08*cos(p.x*1.1+t*2.7)*1.1;
        float dz = 0.35*cos(p.y*0.18-t*1.1)*0.18 + 0.2*cos((p.x+p.y)*0.37-t*1.9)*0.37 + 0.08*cos(p.y*1.3-t*2.3)*1.3;
        vec3 n = normalize(vec3(-dx, 1.0, -dz)); vec3 V = normalize(cameraPosition - vW);
        float fr = pow(1.0 - max(dot(n, V), 0.0), 4.0);
        vec3 col = mix(L(vec3(0.05,0.36,0.5)), L(vec3(0.72,0.86,0.97)), 0.15 + 0.75 * fr);
        float sp = pow(max(dot(reflect(-uSun, n), V), 0.0), 220.0); col += vec3(6.0,5.6,5.0) * sp;
        float f = smoothstep(uNear, uFar, length(vW - cameraPosition)); col = mix(col, uFog, f);
        gl_FragColor = vec4(col, 0.92);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  water.rotation.x = -Math.PI / 2; water.position.set(20, -5, 0); scene.add(water); G.water = water;

  // ---- road, kerbs
  const roadTex = canvasTex(512, 1024, (c, w, h) => {
    c.fillStyle = '#3a3d44'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = 44 + Math.random() * 40 | 0; c.fillStyle = `rgba(${v},${v},${v + 5},.6)`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
    const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, 'rgba(0,0,0,.12)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(0.7, 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h); // darker worn racing lines
    c.fillStyle = '#eef0f2'; c.fillRect(14, 0, 12, h); c.fillRect(w - 26, 0, 12, h);
    c.fillStyle = 'rgba(255,255,255,.55)'; for (let y = 0; y < h; y += 256) c.fillRect(w / 2 - 4, y, 8, 110);
  }, true);
  trackStrip(0, L, -HALF, HALF, 0.05, std({ map: roadTex, roughness: 0.82, side: T.DoubleSide }), Math.round(L / 24));
  const kerbTex = canvasTex(16, 64, (c, w, h) => { c.fillStyle = '#e0342a'; c.fillRect(0, 0, w, h / 2); c.fillStyle = '#f5f5f5'; c.fillRect(0, h / 2, w, h / 2); }, true);
  const kerbMat = decal({ map: kerbTex, roughness: 0.55 });
  trackStrip(0, L, HALF, HALF + 1.4, 0.1, kerbMat, Math.round(L / 4), u => 0);
  trackStrip(0, L, -HALF - 1.4, -HALF, 0.1, kerbMat, Math.round(L / 4));

  // ---- barriers with ad boards (made-up game sponsors only)
  const words = ['SKYFORGE', 'RALLY', 'DRIFT', 'BOOST', 'NOVA', 'TURBO', 'SPARK', 'GO GO GO'];
  const cols8 = ['#c9ff3a', '#1d63ff', '#ff5a36', '#ffffff', '#7a4dff', '#ffd23a', '#19b6c9', '#ff4f9a'];
  const wallTex = canvasTex(2048, 96, (c, w, h) => {
    const pw = w / 8;
    for (let i = 0; i < 8; i++) {
      const bg = cols8[i], dark = bg === '#ffffff' || bg === '#c9ff3a' || bg === '#ffd23a';
      c.fillStyle = bg; c.fillRect(i * pw, 0, pw, h); c.fillStyle = dark ? '#0d1630' : '#ffffff';
      c.font = 'italic 900 52px Arial Black, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(words[i], i * pw + pw / 2, h / 2 + 3);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(i * pw, 0, 3, h);
    }
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6);
  }, true);
  const wallMat = std({ map: wallTex, roughness: 0.55, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: wallTex, emissiveIntensity: 0.12 });
  const capMat = std({ color: 0xd9dde3, roughness: 0.7 });
  for (const side of [-1, 1]) {
    const seg = Math.ceil(L / 3), p = [], uv = [], idx = [], cp = [], cidx = [], f = {};
    for (let k = 0; k <= seg; k++) {
      const s = L * k / seg; frameAt(s, f); const lat = side * WALL, x = f.x + f.rx * lat, z = f.z + f.rz * lat;
      trackInfo(x, z, TI); const base = Math.min(roadBlend(x, z, TI), f.y + 6) - 0.6;
      p.push(x, base, z, x, base + 1.8, z); uv.push(s / 48, 0, s / 48, 1);
      // a rounded top cap rail
      const ox = f.rx * side * 0.25, oz = f.rz * side * 0.25; cp.push(x - ox, base + 1.8, z - oz, x + ox, base + 1.8, z + oz, x + ox * 1.2, base + 1.6, z + oz * 1.2);
      if (k < seg) { const a = k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); const q = k * 3; cidx.push(q, q + 3, q + 1, q + 1, q + 3, q + 4, q + 1, q + 4, q + 2, q + 2, q + 4, q + 5); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const wm = new T.Mesh(g, wallMat); wm.receiveShadow = true; wm.castShadow = HIGH; scene.add(wm);
    const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(cp, 3)); cg.setIndex(cidx); cg.computeVertexNormals();
    scene.add(new T.Mesh(cg, std({ color: 0xe8ebef, roughness: 0.5, side: T.DoubleSide })));
  }

  // ---- start line, gantries
  const checker = canvasTex(64, 16, (c) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(i * 4, j * 4, 4, 4); } });
  trackStrip(-1.6, 3.2, -HALF, HALF, 0.07, decal({ map: checker, roughness: 0.6 }), 1);
  gantry(0, 'SKYFORGE RALLY', 0xc9ff3a, true);

  // ramp on the straightest part of the middle of the lap
  let bestI = 0, bestC = 1e9;
  for (let i = Math.floor(N * 0.28); i < Math.floor(N * 0.68); i++) { let c = 0; for (let k = -10; k < 30; k++) c += Math.abs(CURV[(i + k) % N]) + Math.abs(Y[(i + k + 1) % N] - Y[(i + k) % N]) * 0.5; if (c < bestC) { bestC = c; bestI = i; } }
  RAMP = { s0: bestI * STEP, len: 8, h: 1.6 };
  const rampTex = canvasTex(64, 64, (c, w) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ff5a36' : '#ffd23a'; c.fillRect(0, i * 8, w, 8); } }, true);
  trackStrip(RAMP.s0, RAMP.len, -HALF, HALF, 0.06, std({ map: rampTex, roughness: 0.5, side: T.DoubleSide }), 2, u => RAMP.h * u);
  { const f = frameAt(RAMP.s0 + RAMP.len, {}), m = new T.Mesh(new T.PlaneGeometry(2 * HALF, RAMP.h), std({ color: 0x8a2c1a, side: T.DoubleSide }));
    m.position.set(f.x, f.y + RAMP.h / 2 + 0.05, f.z); m.rotation.y = Math.atan2(f.tx, f.tz); scene.add(m); }
  gantry(RAMP.s0 - 34, 'BIG AIR  >>>', 0xff5a36, false);
  // drift zone before the tightest bend
  let tight = 0, tv = 0; for (let i = 0; i < N; i++) { const s = i * STEP; if (Math.abs(sDiff(s, RAMP.s0)) < 150 || s < 120 || s > L - 60) continue; if (Math.abs(CURV[i]) > tv) { tv = Math.abs(CURV[i]); tight = i; } }
  gantry(tight * STEP - 45, 'DRIFT ZONE', 0x46b4ff, false);

  // ---- boost pads (glow, so the bloom picks them up)
  const padTex = canvasTex(64, 128, (c, w, h) => {
    c.fillStyle = '#ff7a00'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff07a';
    for (let k = 0; k < 2; k++) { c.beginPath(); const y = k * 64; c.moveTo(6, y + 50); c.lineTo(32, y + 18); c.lineTo(58, y + 50); c.lineTo(58, y + 62); c.lineTo(32, y + 30); c.lineTo(6, y + 62); c.fill(); }
  }, true);
  G.padTex = padTex;
  const padMat = new T.MeshStandardMaterial({ map: padTex, emissiveMap: padTex, emissive: 0xffffff, emissiveIntensity: 1.6, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const padSpots = [[0.2, -4], [0.2, 4], [sDiff(RAMP.s0 - 30, 0) / L, 0], [0.71, -3.5], [0.9, 3.5]];
  for (const [fr, lat] of padSpots) { const s0 = ((fr * L) % L + L) % L; pads.push({ s0, len: 7, lat, w: 2.4 }); trackStrip(s0, 7, lat - 2.4, lat + 2.4, 0.08, padMat, 2); }

  // ---- item crystals: glassy shell + glowing core
  const crystalGeo = new T.OctahedronGeometry(1.05, 0);
  G.crystalMat = new T.MeshPhysicalMaterial({ color: 0x9fe8ff, emissive: 0x2aa8ff, emissiveIntensity: 0.9, roughness: 0.05, metalness: 0.1, transmission: 0, transparent: true, opacity: 0.8, clearcoat: 1 });
  const coreMat = new T.MeshBasicMaterial({ color: new T.Color(3, 3, 3) });
  for (const fr of [0.1, 0.46, 0.8]) {
    const s = fr * L;
    for (const lat of [-6, -2, 2, 6]) {
      const f = frameAt(s, {}), m = new T.Group(); m.position.set(f.x + f.rx * lat, f.y + 1.7, f.z + f.rz * lat);
      const c = new T.Mesh(crystalGeo, G.crystalMat); c.scale.set(1, 1.35, 1); c.castShadow = true; m.add(c);
      m.add(new T.Mesh(new T.SphereGeometry(0.3, 10, 8), coreMat));
      scene.add(m); itemRows.push({ mesh: m, x: m.position.x, y: m.position.y, z: m.position.z, off: 0, phase: srnd() * 6 });
    }
  }

  // ---- grandstands with a crowd + waving flags along the start straight
  const crowdItems = [];
  const standMat = std({ color: 0xd5dae2, roughness: 0.7 }), roofMat = std({ color: 0x1d63ff, roughness: 0.4, metalness: 0.3 }), steel = std({ color: 0x3a4152, roughness: 0.4, metalness: 0.7 });
  for (const [s0, side] of [[38, 1], [-48, 1], [10, -1]]) {
    const f = frameAt(s0, {}), lat = side * (WALL + 4.5), g = new T.Group();
    g.position.set(f.x + f.rx * lat, f.y - 0.6, f.z + f.rz * lat); g.rotation.y = Math.atan2(f.tx, f.tz); scene.add(g);
    const out = -side; // local x direction away from the track
    for (let t = 0; t < 5; t++) {
      const step = new T.Mesh(new T.BoxGeometry(1.6, 0.9 + t * 0.9, 34), standMat);
      step.position.set(out * (t * 1.6), (0.9 + t * 0.9) / 2, 0); step.castShadow = step.receiveShadow = true; g.add(step);
      for (let z = -16; z <= 16; z += 1.15) if (srnd() < 0.82) crowdItems.push({ g, x: out * (t * 1.6) + (srnd() - 0.5) * 0.3, y: 0.9 + t * 0.9, z: z + (srnd() - 0.5) * 0.3 });
    }
    const back = new T.Mesh(new T.BoxGeometry(0.4, 8, 34), standMat); back.position.set(out * 7.6, 4, 0); back.castShadow = true; g.add(back);
    const roof = new T.Mesh(new T.BoxGeometry(9.5, 0.35, 36), roofMat); roof.position.set(out * 3.6, 8.6, 0); roof.rotation.z = out * -0.08; roof.castShadow = true; g.add(roof);
    for (const z of [-16, 0, 16]) { const p = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 8.6, 8), steel); p.position.set(out * -0.6, 4.3, z); g.add(p); }
    mergeStatic(g);
  }
  if (crowdItems.length) {
    const body = new T.CapsuleGeometry(0.3, 0.55, 4, 8); body.translate(0, 0.6, 0);
    crowd = new T.InstancedMesh(body, std({ roughness: 0.6 }), crowdItems.length); crowd.castShadow = false;
    const shirt = ['#ff5a36', '#c9ff3a', '#46b4ff', '#ffd23a', '#ff4f9a', '#ffffff', '#7a4dff', '#2fcf62', '#0d1630'], cc = new T.Color();
    crowdItems.forEach((it, i) => { cc.set(shirt[(srnd() * shirt.length) | 0]); crowd.setColorAt(i, cc); it.ph = srnd() * 6; it.wp = new T.Vector3(); });
    crowd.userData.items = crowdItems; crowd.frustumCulled = false; scene.add(crowd);
    G.crowdUpdate = (t, excite) => {
      const it = crowd.userData.items;
      for (let i = 0; i < it.length; i++) { const c = it[i], hop = Math.max(0, Math.sin(t * (5 + excite * 4) + c.ph)) * (0.08 + excite * 0.35);
        V1.set(c.x, c.y + hop, c.z); c.g.localToWorld(V1); M4.makeTranslation(V1.x, V1.y, V1.z); crowd.setMatrixAt(i, M4); }
      crowd.instanceMatrix.needsUpdate = true;
    };
    crowdItems.forEach(c => c.g.updateMatrixWorld());
  }
  const flagCols = [0xc9ff3a, 0xff5a36, 0x46b4ff, 0xffd23a, 0xff4f9a, 0x7a4dff];
  for (let i = 0; i < 10; i++) {
    const s = -70 + i * 9, f = frameAt(s, {}), lat = -(WALL + 1.5), x = f.x + f.rx * lat, z = f.z + f.rz * lat; trackInfo(x, z, TI);
    const gy = roadBlend(x, z, TI), pole = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 8, 6), steel); pole.position.set(x, gy + 4, z); scene.add(pole);
    const fg = new T.PlaneGeometry(3.2, 1.9, 12, 3); fg.translate(1.6, 0, 0);
    const flag = new T.Mesh(fg, std({ color: i === 0 || i === 9 ? 0xffffff : flagCols[i % 6], map: i === 0 || i === 9 ? checker : null, side: T.DoubleSide, roughness: 0.75 }));
    flag.position.set(x, gy + 7, z); flag.rotation.y = Math.atan2(f.tx, f.tz) + Math.PI / 2 + 0.3; flag.castShadow = HIGH; scene.add(flag);
    flags.push({ mesh: flag, base: fg.attributes.position.array.slice(), ph: i * 0.7 });
  }

  // ---- trees + rocks merged into one mesh (low-poly look, real light and shadow)
  const pine = new T.ConeGeometry(2.6, 5, 8), pine2 = new T.ConeGeometry(2.0, 4.2, 8), pine3 = new T.ConeGeometry(1.3, 3.4, 8), trunk = new T.CylinderGeometry(0.35, 0.55, 2.6, 7);
  const blob = new T.IcosahedronGeometry(2.4, 1), blob2 = new T.IcosahedronGeometry(1.7, 1), rock = new T.DodecahedronGeometry(1.5, 0);
  const parts = [];
  let placed = 0, tries = 0; const want = mobile ? 520 : 950;
  while (placed < want && tries < 25000) {
    tries++; const x = (srnd() * 2 - 1) * 520, z = (srnd() * 2 - 1) * 520; trackInfo(x, z, TI);
    if (TI.ok && TI.dist < WALL + 5) continue;
    const h = roadBlend(x, z, TI); if (h < -3.6 || h > 58) continue;
    const s = 0.75 + srnd() * 0.85, ry = srnd() * 6.28, tint = srnd() * 0.1, autumn = srnd() < 0.12;
    parts.push({ g: trunk, m: mat(x, h + 1.2 * s, z, ry, s, s, s), c: [lin(0.40), lin(0.27), lin(0.17)] });
    if (srnd() < 0.6) {
      const c1 = [lin(0.12 + tint), lin(0.40 + tint), lin(0.24)], c2 = [lin(0.15 + tint), lin(0.47 + tint), lin(0.27)];
      parts.push({ g: pine, m: mat(x, h + 4.4 * s, z, ry, s, s, s), c: c1 });
      parts.push({ g: pine2, m: mat(x, h + 6.6 * s, z, ry + 0.4, s, s, s), c: c2 });
      parts.push({ g: pine3, m: mat(x, h + 8.6 * s, z, ry + 0.8, s, s, s), c: c2 });
    } else {
      const c = autumn ? [lin(0.92), lin(0.55 + tint), lin(0.18)] : [lin(0.34 + tint), lin(0.62 + tint * 0.5), lin(0.22)];
      parts.push({ g: blob, m: mat(x, h + 4.4 * s, z, ry, s, s * 0.95, s), c });
      parts.push({ g: blob2, m: mat(x + 1.4 * s, h + 3.6 * s, z + 0.6 * s, ry, s, s, s), c: [c[0] * 0.9, c[1] * 0.92, c[2]] });
      parts.push({ g: blob2, m: mat(x - 1.1 * s, h + 5.4 * s, z - 0.8 * s, ry, s * 0.9, s * 0.9, s * 0.9), c: [c[0] * 1.05, c[1] * 1.05, c[2]] });
    }
    placed++;
  }
  for (let i = 0; i < 190; i++) {
    const x = (srnd() * 2 - 1) * 480, z = (srnd() * 2 - 1) * 480; trackInfo(x, z, TI); if (TI.ok && TI.dist < WALL + 3) continue;
    const h = roadBlend(x, z, TI), s = 0.6 + srnd() * 1.7, g = 0.5 + srnd() * 0.15;
    parts.push({ g: rock, m: mat(x, h + 0.35 * s, z, srnd() * 6, s * 1.3, s * 0.8, s), c: [lin(g), lin(g), lin(g + 0.03)] });
  }
  const trees = new T.Mesh(mergeGeos(parts, true), std({ vertexColors: true, flatShading: true, roughness: 0.85 }));
  trees.castShadow = HIGH; trees.receiveShadow = true; scene.add(trees);

  // ---- grass tufts + flowers (instanced, swaying in the wind)
  const tuft = (() => { const p = [], c = [], n = 5;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI + srnd() * 0.3, w = 0.12, hgt = 0.7 + srnd() * 0.6, lean = 0.15 + srnd() * 0.2, dx = Math.cos(a), dz = Math.sin(a), ox = (srnd() - 0.5) * 0.4, oz = (srnd() - 0.5) * 0.4;
      p.push(ox - dx * w, 0, oz - dz * w, ox + dx * w, 0, oz + dz * w, ox + dz * lean, hgt, oz - dx * lean);
      c.push(0.25, 0.42, 0.12, 0.25, 0.42, 0.12, 1, 1, 0.75); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
    const nr = g.attributes.normal; for (let i = 0; i < nr.count; i++) nr.setXYZ(i, 0, 1, 0); // light it like the ground
    return g; })();
  const grassCount = HIGH ? 14000 : 4000, flowerCount = HIGH ? 2600 : 800;
  const grass = new T.InstancedMesh(tuft, windify(std({ vertexColors: true, side: T.DoubleSide, roughness: 0.9 }), 0.22), grassCount);
  const flower = new T.InstancedMesh(new T.IcosahedronGeometry(0.16, 0).translate(0, 0.55, 0), windify(std({ roughness: 0.6 }), 0.2), flowerCount);
  const fc = ['#ffffff', '#ffe14d', '#ff7ab0', '#b48cff', '#ff8a3d'], cc = new T.Color();
  const place = (mesh, count, near, isFlower) => {
    let i = 0, tries2 = 0;
    while (i < count && tries2 < count * 8) {
      tries2++;
      let x, z;
      if (srnd() < near) { const f = frameAt(srnd() * L, TI), side = srnd() < 0.5 ? -1 : 1, lat = side * (HALF + 1.8 + srnd() * (WALL - HALF - 2.6) + (srnd() < 0.4 ? WALL - HALF + srnd() * 25 : 0)); x = f.x + f.rx * lat; z = f.z + f.rz * lat; }
      else { x = (srnd() * 2 - 1) * 330; z = (srnd() * 2 - 1) * 330; }
      trackInfo(x, z, TI); if (TI.ok && Math.abs(TI.lat) < HALF + 1.6) continue;
      const h = roadBlend(x, z, TI); if (h < -3.4 || h > 26) continue;
      const s = 0.8 + srnd() * 0.9; Q.setFromAxisAngle(UP, srnd() * 6.28); M4.compose(V1.set(x, h - 0.05, z), Q, V2.set(s, s * (0.8 + srnd() * 0.5), s)); mesh.setMatrixAt(i, M4);
      if (isFlower) cc.set(fc[(srnd() * fc.length) | 0]); else cc.setHSL(0.22 + srnd() * 0.08, 0.55 + srnd() * 0.2, 0.38 + srnd() * 0.18);
      mesh.setColorAt(i, cc); i++;
    }
    mesh.count = i; mesh.receiveShadow = true; scene.add(mesh);
  };
  place(grass, grassCount, 0.75, false); place(flower, flowerCount, 0.6, true);

  // ---- clouds + hot-air balloons
  const cloudTex = canvasTex(256, 128, (c, w, h) => {
    for (let i = 0; i < 18; i++) { const x = 40 + Math.random() * 176, y = 52 + Math.random() * 36, r = 20 + Math.random() * 32;
      const gr = c.createRadialGradient(x, y - r * 0.2, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.6, 'rgba(244,247,252,.7)'); gr.addColorStop(1, 'rgba(230,238,248,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }
  });
  G.clouds = [];
  for (let i = 0; i < 30; i++) {
    const sp = new T.Sprite(new T.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false, opacity: 0.92 }));
    const a = srnd() * 6.28, r = 250 + srnd() * 700; sp.position.set(Math.cos(a) * r, 130 + srnd() * 120, Math.sin(a) * r);
    const s = 130 + srnd() * 180; sp.scale.set(s, s * 0.48, 1); scene.add(sp); G.clouds.push(sp);
  }
  G.balloons = [];
  const bColors = [0xff5a36, 0xc9ff3a, 0x46b4ff, 0xff4f9a, 0xffd23a];
  for (let i = 0; i < 5; i++) {
    const b = new T.Group(), env = new T.Mesh(new T.SphereGeometry(7, 20, 14), std({ color: bColors[i], roughness: 0.55 }));
    env.scale.y = 1.2; b.add(env);
    const stripe = new T.Mesh(new T.CylinderGeometry(7.05, 7.05, 2.2, 20, 1, true), std({ color: 0xffffff, roughness: 0.55 })); stripe.position.y = 1; b.add(stripe);
    const basket = new T.Mesh(new T.CylinderGeometry(1.3, 1.1, 1.8, 10), std({ color: 0x8a5a2b })); basket.position.y = -11.5; b.add(basket);
    const a = i / 5 * 6.28 + 0.4, r = 120 + srnd() * 250; b.position.set(Math.cos(a) * r, 60 + srnd() * 50, Math.sin(a) * r);
    scene.add(b); G.balloons.push({ g: b, y: b.position.y, ph: srnd() * 6 });
  }

  // ---- skid marks (ring buffer of dark quads)
  const skidGeo = new T.PlaneGeometry(0.42, 1).rotateX(-Math.PI / 2);
  G.skid = new T.InstancedMesh(skidGeo, new T.MeshBasicMaterial({ color: 0x0b0b0e, transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), HIGH ? 1400 : 600);
  G.skid.count = 0; G.skid.frustumCulled = false; G.skidN = 0; scene.add(G.skid);
}
function addSkid(x, y, z, yaw, len) {
  const sk = G.skid, i = G.skidN % sk.instanceMatrix.count; G.skidN++;
  Q.setFromAxisAngle(UP, yaw); M4.compose(V1.set(x, y + 0.11, z), Q, V2.set(1, 1, len)); sk.setMatrixAt(i, M4);
  sk.count = Math.min(G.skidN, sk.instanceMatrix.count); sk.instanceMatrix.needsUpdate = true;
}

// ------------------------------------------------------------------ particles (Effekseer idea)
const dotTex = null;
class Particles {
  constructor(max, additive, glow) {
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
      uniforms: { uScale: { value: 500 }, uGlow: { value: glow } },
      vertexShader: `attribute float size; attribute float alpha; attribute vec3 pcol; varying float vA; varying vec3 vC; uniform float uScale, uGlow;
        void main(){ vA = alpha; vC = pow(pcol, vec3(2.2)) * uGlow; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = min(size * uScale / max(-mv.z, 0.5), 260.0); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vA; varying vec3 vC; void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p); if (d > 0.5) discard;
        gl_FragColor = vec4(vC, vA * smoothstep(0.5, 0.08, d));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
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
      if (this.life[i] <= 0) {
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
const FX = new Particles(mobile ? 1800 : 3500, true, HIGH ? 2.2 : 1.2);  // sparks, flames, glows (bright enough to bloom)
const SMOKE = new Particles(mobile ? 900 : 1600, false, 1.0);             // dust, smoke, confetti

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
const DARK = std({ color: 0x1d2027, roughness: 0.55, metalness: 0.2 });
const CHROME = std({ color: 0xe8edf3, roughness: 0.12, metalness: 1 });
const TYRE_TEX = canvasTex(64, 16, (c, w, h) => { c.fillStyle = '#1b1c20'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b2d33'; for (let i = 0; i < w; i += 6) c.fillRect(i, 0, 3, h); }, true);
TYRE_TEX.repeat.set(4, 1);
const TYRE = std({ color: 0xffffff, map: TYRE_TEX, roughness: 0.92 });
const VISOR = new T.MeshPhysicalMaterial({ color: 0x0e1320, metalness: 0.9, roughness: 0.06, clearcoat: 1 });
const TAIL = new T.MeshStandardMaterial({ color: 0x400606, emissive: 0xff2a2a, emissiveIntensity: 2.2 });
const HEAD = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d6, emissiveIntensity: 1.6 });
const G_WHEEL = new T.CylinderGeometry(0.52, 0.52, 0.52, 22); G_WHEEL.rotateZ(Math.PI / 2);
const G_RWHEEL = new T.CylinderGeometry(0.62, 0.62, 0.66, 22); G_RWHEEL.rotateZ(Math.PI / 2);
const G_RIM = new T.CylinderGeometry(0.3, 0.3, 0.56, 14); G_RIM.rotateZ(Math.PI / 2);
const G_RRIM = new T.CylinderGeometry(0.36, 0.36, 0.7, 14); G_RRIM.rotateZ(Math.PI / 2);
const G_EXH = new T.CylinderGeometry(0.13, 0.17, 0.75, 12); G_EXH.rotateX(Math.PI / 2);
const blobTex = canvasTex(64, 64, (c, w) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
// smooth kart body: a side profile, extruded and bevelled
const BODY_GEO = (() => {
  const s = new T.Shape();
  s.moveTo(-1.75, 0.32); s.lineTo(2.0, 0.32); s.quadraticCurveTo(2.55, 0.34, 2.5, 0.56); s.quadraticCurveTo(2.35, 0.74, 1.6, 0.8);
  s.lineTo(0.78, 0.92); s.quadraticCurveTo(0.56, 0.95, 0.46, 0.72); s.lineTo(-0.95, 0.72); s.quadraticCurveTo(-1.2, 0.74, -1.36, 0.96);
  s.lineTo(-1.74, 0.99); s.lineTo(-1.86, 0.6); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: 1.36, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.15, bevelSegments: 4, curveSegments: 10 });
  g.translate(0, 0, -0.68); g.rotateY(-Math.PI / 2); g.computeVertexNormals(); return g;
})();

function makeKartModel(r, number) {
  const root = new T.Group(), body = new T.Group(); root.add(body); root.rotation.order = 'YXZ';
  const paint = new T.MeshPhysicalMaterial({ color: r.body, metalness: 0.35, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.07 });
  const acc = new T.MeshPhysicalMaterial({ color: r.acc, metalness: 0.2, roughness: 0.35, clearcoat: 0.6 });
  const suit = std({ color: r.suit, roughness: 0.75 }), helm = new T.MeshPhysicalMaterial({ color: r.helm, metalness: 0.15, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 });
  const add = (geo, m, x, y, z, parent = body) => { const me = new T.Mesh(geo, m); me.position.set(x, y, z); parent.add(me); return me; };
  const box = (w, h, d, m, x, y, z, parent) => add(new T.BoxGeometry(w, h, d), m, x, y, z, parent);
  add(BODY_GEO, paint, 0, 0, 0);
  box(0.34, 0.05, 2.7, acc, 0, 0.98, 1.0).rotation.x = 0.07;                    // racing stripe
  for (const sx of [-1, 1]) { const pod = add(new T.CapsuleGeometry(0.3, 1.3, 6, 12), acc, sx * 1.08, 0.56, -0.05); pod.rotation.x = Math.PI / 2; }
  const bump = add(new T.CapsuleGeometry(0.16, 1.9, 4, 10), DARK, 0, 0.4, 2.55); bump.rotation.z = Math.PI / 2;
  box(1.15, 0.85, 0.22, DARK, 0, 1.12, -0.98).rotation.x = -0.12;               // seat back
  add(new T.CylinderGeometry(0.42, 0.46, 0.5, 16), CHROME, 0, 1.08, -1.38);        // engine
  box(0.9, 0.18, 0.5, DARK, 0, 0.84, -1.38);
  for (const sx of [-1, 1]) { add(G_EXH, CHROME, sx * 0.4, 0.92, -1.95); box(0.1, 0.62, 0.1, DARK, sx * 0.62, 1.28, -1.62); }
  box(2.35, 0.1, 0.78, acc, 0, 1.62, -1.66); for (const sx of [-1, 1]) box(0.08, 0.42, 0.9, paint, sx * 1.17, 1.62, -1.66);
  for (const sx of [-1, 1]) { box(0.3, 0.14, 0.06, TAIL, sx * 0.72, 0.72, -1.93); add(new T.SphereGeometry(0.11, 10, 8), HEAD, sx * 0.5, 0.66, 2.5); }
  // number plate on the nose
  const numTex = canvasTex(128, 128, (c) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 60, 0, 6.29); c.fill(); c.fillStyle = '#0d1630'; c.font = 'italic 900 78px Arial Black, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(number), 64, 70); });
  const plate = add(new T.CircleGeometry(0.34, 24), std({ map: numTex, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0.83, 1.95); plate.rotation.x = -Math.PI / 2 + 0.12; plate.userData.keep = true;
  const wheels = [], steer = [];
  for (const [sx, sz, front] of [[1, 1.42, true], [-1, 1.42, true], [1, -1.15, false], [-1, -1.15, false]]) {
    const holder = new T.Group(); holder.position.set(sx * (front ? 1.12 : 1.2), front ? 0.52 : 0.62, sz); body.add(holder);
    const w = new T.Mesh(front ? G_WHEEL : G_RWHEEL, TYRE); holder.add(w); w.add(new T.Mesh(front ? G_RIM : G_RRIM, CHROME));
    wheels.push(w); if (front) steer.push(holder);
  }
  box(0.1, 0.1, 0.62, DARK, 0, 1.0, 0.85).rotation.x = -0.7;
  const wheelG = new T.Group(); wheelG.position.set(0, 1.2, 0.58); wheelG.rotation.x = -0.75; body.add(wheelG);
  wheelG.add(new T.Mesh(new T.TorusGeometry(0.34, 0.065, 8, 20), DARK)); box(0.5, 0.07, 0.07, DARK, 0, 0, 0, wheelG);
  mergeStatic(body);
  // driver rig
  const driver = new T.Group(); driver.position.set(0, 0.78, -0.38); body.add(driver);
  const torso = new T.Group(); driver.add(torso);
  add(new T.CapsuleGeometry(0.4, 0.42, 6, 12), suit, 0, 0.5, 0, torso).scale.set(1.1, 1, 0.78);
  box(0.95, 0.16, 0.62, acc, 0, 0.72, 0, torso);
  const head = new T.Group(); head.position.set(0, 1.18, 0); torso.add(head);
  add(new T.SphereGeometry(0.45, 22, 16), helm, 0, 0, 0, head).scale.set(1, 1.02, 1.1);
  const visor = add(new T.SphereGeometry(0.43, 22, 12, Math.PI / 2 - 0.9, 1.8, 1.15, 0.75), VISOR, 0, 0.0, 0.035, head); visor.scale.set(1.04, 1.04, 1.14);
  add(new T.CapsuleGeometry(0.06, 0.5, 4, 8), paint, 0, 0.3, -0.05, head).rotation.x = Math.PI / 2 - 0.4;
  const arms = [];
  for (const sx of [1, -1]) {
    const sh = new T.Group(); sh.position.set(sx * 0.5, 0.72, 0.05); torso.add(sh);
    add(new T.CapsuleGeometry(0.11, 0.32, 4, 8), suit, 0, 0, 0.24, sh).rotation.x = Math.PI / 2;
    const el = new T.Group(); el.position.set(0, 0, 0.5); sh.add(el);
    add(new T.CapsuleGeometry(0.1, 0.3, 4, 8), suit, 0, 0, 0.22, el).rotation.x = Math.PI / 2;
    add(new T.SphereGeometry(0.13, 10, 8), DARK, 0, 0, 0.47, el);
    arms.push({ sh, el, side: sx });
  }
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
  const shield = new T.Mesh(new T.SphereGeometry(2.7, 24, 16), new T.MeshPhysicalMaterial({ color: 0x66e0ff, emissive: 0x2aa8ff, emissiveIntensity: 0.6, transparent: true, opacity: 0.25, roughness: 0.05, clearcoat: 1, depthWrite: false }));
  shield.position.y = 1.0; shield.visible = false; shield.castShadow = false; root.add(shield);
  const blob = new T.Mesh(new T.PlaneGeometry(4.2, 5.4), new T.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.6 }));
  blob.rotation.x = -Math.PI / 2; scene.add(blob);
  scene.add(root);
  return { root, body, wheels, steer, wheelG, driver, torso, head, arms, shield, blob };
}

// ------------------------------------------------------------------ game state
const G = window.__rallyG = {
  mode: 'menu', demo: true, paused: false, time: 0, raceTime: 0, count: 0, laps: 3, diff: 1, driver: store.get('driver', 0),
  karts: [], player: null, bolts: [], oils: [], camMode: 0, timeScale: 1, autopilot: false, finishOrder: [], finishWait: 0,
  shake: 0, msgT: 0, camTarget: null, camYaw: 0, demoSwitch: 0, results: false, help: store.get('help', true), autoResets: 0
};
const DIFF_SPEED = [32.5, 36.5, 39.2];
const PLAYER_MAX = 40;

function newKart(idx, roster) {
  const m = makeKartModel(roster, idx + 1);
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
    const row = Math.floor(slot / 2), col = slot % 2, s = L - 9 - row * 10 - col * 3, lat = col ? 4.6 : -4.6, f = frameAt(s, {});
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
const touch = { steer: 0, drift: false, item: false, brake: false };
function bindTouch(id, key) {
  const el = $(id);
  const on = e => { e.preventDefault(); touch[key] = true; el.classList.add('on'); SND.init(); try { el.setPointerCapture(e.pointerId); } catch (_) {} };
  const off = e => { touch[key] = false; el.classList.remove('on'); };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
}
[['tDrift', 'drift'], ['tItem', 'item'], ['tBrake', 'brake']].forEach(a => bindTouch(a[0], a[1]));
// steering pad: put your thumb anywhere on it and slide; how far from the middle = how hard you turn
(function steerPad() {
  const pad = $('tSteer'), knob = $('tKnob'); let id = null;
  const read = e => {
    const r = pad.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), full = r.width * 0.3, dead = r.width * 0.04;
    const a = Math.abs(dx) <= dead ? 0 : Math.min(1, (Math.abs(dx) - dead) / (full - dead));
    touch.steer = Math.sign(dx) * a;
    knob.style.transform = `translateX(${clamp(dx, -r.width * 0.36, r.width * 0.36).toFixed(0)}px)`;
    pad.classList.toggle('l', touch.steer < -0.05); pad.classList.toggle('r', touch.steer > 0.05);
  };
  const end = e => { if (e.pointerId !== id) return; id = null; touch.steer = 0; knob.style.transform = ''; pad.classList.remove('l', 'r', 'on'); };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); if (id !== null) return; id = e.pointerId; SND.init(); pad.classList.add('on'); try { pad.setPointerCapture(id); } catch (_) {} read(e); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === id) read(e); });
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end); pad.addEventListener('lostpointercapture', end);
})();
G.touch = matchMedia('(pointer: coarse)').matches;
addEventListener('touchstart', () => { if (!G.touch) { G.touch = true; document.body.classList.add('touch'); if (!G.demo) $('touch').classList.remove('hide'); } }, { passive: true });
if (G.touch) document.body.classList.add('touch');

// gamepad (standard layout): left stick or d-pad steers, A / right trigger gas, B / left trigger brake,
// X / right bumper drift, Y / left bumper item, Start pause, Back camera
const pad = { steer: 0, gas: 0, brake: 0, drift: false, item: false, on: false, prev: [] };
function readPad() {
  pad.on = false; pad.steer = 0; pad.gas = 0; pad.brake = 0; pad.drift = false; pad.item = false;
  const list = navigator.getGamepads ? navigator.getGamepads() : [];
  let gp = null; for (const g of list || []) if (g && g.connected && g.buttons.length >= 10) { gp = g; break; }
  if (!gp) return;
  const b = i => gp.buttons[i] ? gp.buttons[i].value || (gp.buttons[i].pressed ? 1 : 0) : 0, press = i => b(i) > 0.5 && !(pad.prev[i] > 0.5);
  const x = gp.axes[0] || 0, dead = 0.15, ax = Math.abs(x);
  pad.steer = ax <= dead ? 0 : Math.sign(x) * Math.pow(Math.min(1, (ax - dead) / (1 - dead)), 1.4);
  if (b(14) > 0.5) pad.steer = -1; if (b(15) > 0.5) pad.steer = 1;
  pad.gas = Math.max(b(0), b(7)); pad.brake = Math.max(b(1), b(6)); pad.drift = b(2) > 0.5 || b(5) > 0.5; pad.item = b(3) > 0.5 || b(4) > 0.5;
  pad.on = true;
  if (press(9)) { if (G.demo) startFromMenu(); else togglePause(); }
  if (press(0) && (G.demo || G.results) && !G.paused) startFromMenu();
  if (press(8) && !G.demo) G.camMode = (G.camMode + 1) % 2;
  for (let i = 0; i < gp.buttons.length; i++) pad.prev[i] = b(i);
}

function playerControls(k, dt) {
  const c = k.ctl;
  const kl = keys.ArrowLeft || keys.KeyA, kr = keys.ArrowRight || keys.KeyD, keyAim = (kr ? 1 : 0) - (kl ? 1 : 0);
  const gas = keys.ArrowUp || keys.KeyW || (G.touch && !touch.brake) || pad.gas > 0.3, brake = keys.ArrowDown || keys.KeyS || touch.brake || pad.brake > 0.3;
  c.throttle = gas && !brake ? Math.max(pad.gas > 0.3 ? pad.gas : 0, keys.ArrowUp || keys.KeyW || G.touch ? 1 : 0) : brake ? -1 : 0;
  const ks = keyAim; // keys act at once: easing them in was tested and made beginners swing wider
  const analog = Math.abs(touch.steer) > Math.abs(pad.steer) ? touch.steer : pad.steer; // touch pad and stick are already smooth
  c.steer = clamp(Math.abs(analog) > Math.abs(ks) ? analog : ks, -1, 1);
  c.drift = !!(keys.Space || keys.ShiftLeft || keys.ShiftRight || touch.drift || pad.drift);
  c.item = !!(keys.KeyE || keys.KeyX || keys.ControlLeft || touch.item || pad.item);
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
// steering help (player only, can be switched off in the menu)
const HF = {};
function steerHelp(k, steer, dt) {
  const ti = k.ti, roadYaw = Math.atan2(ti.tx, ti.tz), hd = wrapA(roadYaw - k.moveYaw);
  if (Math.abs(hd) > 1.3) return; // facing the wrong way: leave it to the player (or back on track)
  // 1) heading off the road: pull the slide and the nose back toward the road direction
  const latV = Math.sin(k.moveYaw) * ti.rx + Math.cos(k.moveYaw) * ti.rz, out = Math.sign(latV) === Math.sign(ti.lat) ? Math.abs(latV) : 0;
  const dr = k.driftDir ? 1 : 0, e = smooth(HALF - 2.5 - dr, HALF + 3, Math.abs(ti.lat));
  if (e > 0 && out > 0.02) {
    const amt = clamp(e * (2 + out * 4) * dt * (dr ? 2.2 : 1), 0, 0.25); // firmer while sliding: drifts were what carried beginners off the road
    k.moveYaw = wrapA(k.moveYaw + hd * amt); k.yaw = wrapA(k.yaw + wrapA(roadYaw - k.yaw) * amt * 0.7);
  }
  // 2) not steering: follow the road ahead (gentle, the player still steers the real bends)
  if (Math.abs(steer) < 0.08 && !k.driftDir && k.grounded) {
    const f = frameAt(ti.s + 7 + k.speed * 0.25, HF), lat = clamp(ti.lat, -(HALF - 2), HALF - 2);
    const want = Math.atan2(f.x + f.rx * lat - k.pos.x, f.z + f.rz * lat - k.pos.z), d = wrapA(want - k.yaw);
    k.yaw = wrapA(k.yaw + clamp(d * 3 * dt, -0.6 * dt, 0.6 * dt));
  }
}
function updateKart(k, dt) {
  const c = k.ctl, ti = k.ti, racing = G.mode === 'race';
  k.immune = Math.max(0, k.immune - dt);
  if (k.spin > 0) { k.spin -= dt; k.spinAng += dt * 13; if (k.spin <= 0) k.spinAng = 0; }
  if (k.shield > 0) k.shield -= dt;
  let throttle = racing && k.spin <= 0 ? c.throttle : 0, steer = k.spin > 0 ? 0 : c.steer;
  if (k.stall > 0) { k.stall -= dt; throttle = 0; }
  k.offroad = ti.ok && Math.abs(ti.lat) > HALF + 1.4 && k.grounded;
  const help = k.isPlayer && G.help && !G.autopilot;
  let maxS = k.maxSpeed * (k.offroad && k.boost <= 0 ? (help ? 0.7 : 0.55) : 1);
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
    const s = steer * k.driftDir; yawRate = k.driftDir * (k.isPlayer ? 1.4 + 1.05 * s : 1.5 + 0.85 * s) * clamp(k.speed / 20, 0.6, 1);
    if (k.grounded) { k.driftT += dt * (0.75 + 0.5 * Math.max(0, s)); const tier = k.driftT > 2.9 ? 3 : k.driftT > 1.9 ? 2 : k.driftT > 0.9 ? 1 : 0;
      if (tier > k.driftTier) { k.driftTier = tier; if (k.isPlayer) SND.blip(500 + tier * 200, 0.12, 'triangle', 0.09); } }
  } else {
    const sf = clamp(Math.abs(k.speed) / 12, 0, 1) * (k.speed < 0 ? -1 : 1);
    yawRate = steer * 2.25 * sf * (1 - 0.22 * clamp(k.speed / 45, 0, 1));
  }
  if (!k.grounded) yawRate *= 0.65;
  k.yaw = wrapA(k.yaw - yawRate * dt);
  const grip = k.driftDir ? (k.isPlayer ? 4.4 : 3.3) : (k.grounded ? 15 : 1.5);
  k.moveYaw = wrapA(k.moveYaw + wrapA(k.yaw - k.moveYaw) * (1 - Math.exp(-grip * dt)));
  if (help && racing && ti.ok && k.spin <= 0 && k.speed > 2) steerHelp(k, steer, dt);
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
      const ty = Math.atan2(ti.tx, ti.tz) + (k.speed < 0 ? Math.PI : 0), d = wrapA(ty - k.moveYaw) * Math.min(1, into * (help ? 2.4 : 1.4));
      k.moveYaw = wrapA(k.moveYaw + d); k.yaw = wrapA(k.yaw + d * (help ? 0.95 : 0.8)); k.speed *= 1 - (help ? 0.3 : 0.55) * into;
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
    if (help && !k.finished) {
      k.stuckT = k.spin <= 0 && Math.abs(k.speed) < 3 && c.throttle > 0 ? (k.stuckT || 0) + dt : 0;
      if (k.stuckT > 2 || k.wrongT > 2.5) { respawn(k); k.stuckT = 0; k.wrongT = 0; G.autoResets++; showMsg('Back on track', 1.1, true); }
    }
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
    if (G.player) { const p = G.player; const gas = keys.ArrowUp || keys.KeyW || G.touch || pad.gas > 0.3; if (gas && p.firstGas < 0) p.firstGas = G.count; if (!gas && !G.touch) p.firstGas = -1; }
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
    if (auto) aiControls(k, dt); else playerControls(k, dt);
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
    // skid marks while drifting or braking hard on the road
    if (k.grounded && !k.offroad && (k.driftDir || (k.ctl.throttle < 0 && k.speed > 15) || k.spin > 0)) {
      k.skidAcc = (k.skidAcc || 0) + Math.abs(k.speed) * dt;
      if (k.skidAcc > 0.9) { for (const side of [-1, 1]) addSkid(k.pos.x - fx * 1.15 + rx * side * 1.18, k.pos.y, k.pos.z - fz * 1.15 + rz * side * 1.18, k.moveYaw, k.skidAcc + 0.1); k.skidAcc = 0; }
    } else k.skidAcc = 0;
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
  if (G.water) G.water.material.uniforms.uT.value = t;
  WIND.value = t;
  for (const f of flags) { // waving flags
    const p = f.mesh.geometry.attributes.position, b = f.base;
    for (let i = 0; i < p.count; i++) { const x = b[i * 3], k = x / 3.2; p.setZ(i, Math.sin(x * 2.2 - t * 7 + f.ph) * 0.32 * k + Math.sin(b[i * 3 + 1] * 2 + t * 5) * 0.06 * k); }
    p.needsUpdate = true; f.mesh.geometry.computeVertexNormals();
  }
  if (G.crowdUpdate && (G.frameN = (G.frameN || 0) + 1) % 2 === 0) { const near = G.camTarget ? Math.hypot(G.camTarget.pos.x - X[0], G.camTarget.pos.z - Z[0]) < 120 : false; G.crowdUpdate(t, G.mode === 'countdown' || (near && G.mode === 'race') ? 1 : 0.15); }
  // start lights: red, red, red ... green
  if (startLights.length) {
    const lit = G.mode === 'countdown' && !G.demo ? Math.min(5, Math.floor((3 - G.count) / 0.6) + 1) : 0, green = G.mode === 'race' && G.raceTime < 3 && !G.demo;
    startLights.forEach((m, j) => { const i = 4 - j; if (green) { m.emissive.setRGB(0.1, 1, 0.3); m.color.setRGB(0.05, 0.3, 0.1); } else if (i < lit) { m.emissive.setRGB(1, 0.08, 0.05); m.color.setRGB(0.4, 0.04, 0.04); } else { m.emissive.setRGB(0, 0, 0); m.color.setRGB(0.13, 0.03, 0.03); } });
  }
  // shadows follow the action
  const ct = G.camTarget; if (ct) { const sx = Math.round(ct.pos.x), sz = Math.round(ct.pos.z); sunLight.target.position.set(sx, ct.pos.y, sz); sunLight.position.set(sx + SUN.x * 200, ct.pos.y + SUN.y * 200, sz + SUN.z * 200); }
}

function updateCamera(dt) {
  let k = G.camTarget;
  if (G.demo) {
    // showroom: the menu camera circles the driver you picked while they race
    const pick = G.karts[G.driver] || G.karts[0];
    if (G.camTarget !== pick) { G.camTarget = k = pick; G.snapCam = true; }
    G.demoAngle = (G.demoAngle || 0) + dt * 0.22;
    const a = k.yaw + Math.PI + Math.sin(G.demoAngle) * 1.25, d = 9.5 + Math.sin(G.demoAngle * 0.7) * 2;
    tmpV.set(k.pos.x + Math.sin(a) * d, k.pos.y + 2.6 + Math.sin(G.demoAngle * 0.5) * 0.9, k.pos.z + Math.cos(a) * d);
    const gy = groundKart(tmpV.x, tmpV.z, TI); if (tmpV.y < gy + 1.2) tmpV.y = gy + 1.2;
    if (G.snapCam) { camera.position.copy(tmpV); G.snapCam = false; } else camera.position.lerp(tmpV, 1 - Math.exp(-4 * dt));
    lookV.set(k.pos.x, k.pos.y + 1.1, k.pos.z); camera.lookAt(lookV);
    const wide = innerWidth >= 1100 && innerWidth > innerHeight;
    if (wide) camera.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.2, 0, innerWidth, innerHeight); else camera.clearViewOffset();
    camera.fov = damp(camera.fov, 52, 2, dt); camera.updateProjectionMatrix(); setPointScale(); return;
  }
  if (!k) return;
  if (camera.view && camera.view.enabled) camera.clearViewOffset();
  const portrait = innerHeight > innerWidth;
  if (k.finished || G.results) {
    G.orbit = (G.orbit || 0) + dt * 0.35;
    tmpV.set(k.pos.x + Math.sin(G.orbit) * 10, k.pos.y + 3.6, k.pos.z + Math.cos(G.orbit) * 10);
    camera.position.lerp(tmpV, 1 - Math.exp(-2.5 * dt)); lookV.set(k.pos.x, k.pos.y + 1.4, k.pos.z); camera.lookAt(lookV);
  } else {
    const blend = wrapA(k.moveYaw - k.yaw) * 0.5;
    G.camYaw = wrapA(G.camYaw + wrapA(k.yaw + blend - G.camYaw) * (1 - Math.exp(-5 * dt)));
    const far = G.camMode === 1, back = (far ? 14 : 9) * (portrait ? 1.25 : 1) + (k.boost > 0 ? 1.2 : 0), up = far ? 6.5 : 4.5;
    const fx = Math.sin(G.camYaw), fz = Math.cos(G.camYaw);
    tmpV.set(k.pos.x - fx * back, k.pos.y + up, k.pos.z - fz * back);
    const gy = groundKart(tmpV.x, tmpV.z, TI); if (tmpV.y < gy + 1.6) tmpV.y = gy + 1.6;
    camera.position.x = damp(camera.position.x, tmpV.x, 12, dt); camera.position.z = damp(camera.position.z, tmpV.z, 12, dt);
    camera.position.y = damp(camera.position.y, tmpV.y, 7, dt);
    lookV.set(k.pos.x + fx * 6, k.pos.y + 1.9, k.pos.z + fz * 6); camera.lookAt(lookV);
  }
  // game feel: shake + speed fov
  G.shake = Math.max(0, G.shake - dt * 1.8);
  if (G.shake > 0 && !reduceMotion) { const s = G.shake * G.shake * 0.7; camera.position.x += (rnd() - 0.5) * s; camera.position.y += (rnd() - 0.5) * s; camera.position.z += (rnd() - 0.5) * s; }
  const fov = (portrait ? 78 : 66) + clamp(k.speed, 0, 60) * 0.17 + (k.boost > 0 ? 7 : 0);
  camera.fov = damp(camera.fov, fov, 4, dt); camera.updateProjectionMatrix();
  setPointScale();
}
function setPointScale() { const scale = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360)); FX.mat.uniforms.uScale.value = SMOKE.mat.uniforms.uScale.value = scale; }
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
  $('gfxSel').querySelectorAll('button').forEach(b => b.onclick = () => { if ((b.dataset.g === 'high') === HIGH) return; store.set('gfx', b.dataset.g); location.reload(); });
  $('helpSel').querySelectorAll('button').forEach(b => b.onclick = () => { G.help = b.dataset.h === '1'; store.set('help', G.help); syncMenu(); });
  G.diff = store.get('diff', 1); G.menuLaps = store.get('laps', 3);
  $('startBtn').onclick = startFromMenu;
  $('resumeBtn').onclick = togglePause; $('restartBtn').onclick = () => { G.laps = G.menuLaps; startRace(false); };
  $('quitBtn').onclick = toMenu; $('menuBtn').onclick = toMenu; $('againBtn').onclick = () => { G.laps = G.menuLaps; startRace(false); };
  $('bPause').onclick = togglePause; $('bCam').onclick = () => G.camMode = (G.camMode + 1) % 2; $('bMute').onclick = toggleMute;
  $('bBack').onclick = () => { if (G.player && !G.paused && !G.results && G.mode === 'race') respawn(G.player); };
  syncMenu();
}
function syncMenu() {
  $('drivers').querySelectorAll('.drv').forEach((b, i) => b.setAttribute('aria-pressed', i === G.driver));
  $('diffs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === G.diff));
  $('lapsSel').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.l === G.menuLaps));
  $('gfxSel').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.g === 'high') === HIGH));
  $('helpSel').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.h === '1') === G.help));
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
  if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); }
}
addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => { if (document.hidden && SND.ctx) SND.ctx.suspend(); else if (SND.ctx && !G.paused) SND.ctx.resume(); });
let lastT = performance.now(), fpsAcc = 0, fpsN = 0;
G.perf = { fps: 0, jsMs: 0 };
// slow device? draw fewer pixels first; if High is still slow, suggest Low once
const maxPR = renderer.getPixelRatio(); let slowCount = 0;
function adaptQuality(fps) {
  if (document.hidden || G.paused) return;
  let pr = renderer.getPixelRatio();
  if (fps < 40 && pr > 0.75) { pr = Math.max(0.75, pr - 0.25); renderer.setPixelRatio(pr); resize(); }
  else if (fps > 57 && pr < maxPR) { pr = Math.min(maxPR, pr + 0.25); renderer.setPixelRatio(pr); resize(); }
  G.perf.pixelRatio = pr;
  if (HIGH && fps < 25 && pr <= 0.75 && !G.demo && G.mode === 'race') { if (++slowCount === 3 && !store.get('slowTip', false)) { store.set('slowTip', true); showMsg('Running slow? Pick Graphics: Low in the menu', 4, true); } }
}
function frame(now) {
  requestAnimationFrame(frame);
  const realDt = (now - lastT) / 1000; let dt = Math.min(0.05, realDt); lastT = now;
  fpsAcc += realDt; fpsN++; if (fpsAcc > 2) { G.perf.fps = Math.round(fpsN / fpsAcc); fpsAcc = 0; fpsN = 0; adaptQuality(G.perf.fps); }
  readPad();
  if (G.paused || document.hidden) { return; }
  const t0 = performance.now();
  dt *= G.timeScale;
  const steps = Math.max(1, Math.ceil(dt / (1 / 60))), h = dt / steps;
  for (let i = 0; i < steps; i++) step(h);
  updateVisuals(dt); updateHUD(dt);
  const p = G.player;
  if (p && !G.demo) { SND.engine(p.speed, p.boost > 0, !G.results); SND.skidSet(p.driftDir && p.grounded ? 1 : 0, p.driftTier); } else SND.engine(0, false, false);
  G.perf.jsMs = G.perf.jsMs * 0.95 + (performance.now() - t0) * 0.05;
  if (composer) composer.render(); else renderer.render(scene, camera);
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
$('loading').remove();

// small hooks for automated tests (harmless for players)
window.__rally = {
  G, dbg: { sunLight, renderer, camera, scene }, L: () => L, N: () => N,
  input: { keys, touch }, HALF, WALL, frameAt: s => frameAt(s, {}), respawn: () => respawn(G.player), readPad, curv: i => CURV[((i % N) + N) % N],
  // run the race without drawing (fast tests): cb(dt) runs before every 1/60 s step
  sim(sec, cb) { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) { if (cb && cb(1 / 60) === false) return i / 60; step(1 / 60); } return sec; },
  start(opts = {}) { if (opts.driver != null) G.driver = opts.driver; if (opts.diff != null) G.diff = opts.diff; G.menuLaps = opts.laps || 3; startFromMenu(); },
  minSeparation() { // smallest distance between two parts of the track that are far apart along the loop
    let best = 1e9; for (let i = 0; i < N; i += 2) for (let j = i + 60; j < N; j += 2) { if (N - (j - i) < 60) continue; const d = Math.hypot(X[i] - X[j], Z[i] - Z[j]); if (d < best) best = d; } return best; }
};
})();
