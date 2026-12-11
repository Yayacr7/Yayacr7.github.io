// DRAWDOWN — the 3D view: sky, terrain, wells, props, units (instanced), buildings, effects, fog of war, camera.
import { CELL, UNITS, BUILDINGS, WEAPONS } from './data.js';
import { heightAt, mapSize, makeNoise, PAINT } from './maps.js';
import { UNIT_MODELS, BUILDING_MODELS, PROP_MODELS, buildModel } from './models.js';

const T = window.THREE;
const TAU = Math.PI * 2;
const UNIT_SCALE = 1.3; // units are drawn a little larger than life so they read from the RTS camera
const lerpAng = (a, b, t) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * t; };

// ---------- procedural textures ----------
function canvasTex(size, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); draw(x, size);
  const t = new T.CanvasTexture(c); if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; } t.anisotropy = 4; return t;
}
function heightToNormal(size, hfn, strength) {
  return canvasTex(size, (x, S) => {
    const img = x.createImageData(S, S), H = new Float32Array(S * S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) H[j * S + i] = hfn(i / S, j / S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const l = H[j * S + (i - 1 + S) % S], r = H[j * S + (i + 1) % S], u = H[((j - 1 + S) % S) * S + i], d = H[((j + 1) % S) * S + i];
      let nx = (l - r) * strength, ny = (u - d) * strength, nz = 1; const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L;
      const k = (j * S + i) * 4; img.data[k] = (nx * 0.5 + 0.5) * 255; img.data[k + 1] = (ny * 0.5 + 0.5) * 255; img.data[k + 2] = (nz * 0.5 + 0.5) * 255; img.data[k + 3] = 255;
    }
    x.putImageData(img, 0, 0);
  });
}
function tileNoise(seed) {
  const nz = makeNoise(seed), P = 8;
  return (u, v, f) => { // tileable by blending 4 samples
    const a = nz(u * f, v * f), b = nz((u - 1) * f, v * f), c = nz(u * f, (v - 1) * f), d = nz((u - 1) * f, (v - 1) * f);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  };
}

export class View {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.quality = opts.quality || 'high';
    const hi = this.quality === 'high';
    this.r = new T.WebGLRenderer({ canvas, antialias: !hi, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve });
    this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, hi ? 1.75 : 1.25));
    this.r.outputColorSpace = T.SRGBColorSpace;
    this.r.toneMapping = T.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.05;
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFShadowMap;
    this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(38, 1, 1, 3000);
    this.camState = { x: 0, z: 0, dist: 58, yaw: -Math.PI / 4, pitch: 0.7, tx: 0, tz: 0, tdist: 58, tyaw: -Math.PI / 4, shake: 0 };
    this.time = 0; this.pid = 0; this.g = null;
    this.sunDir = new T.Vector3(-0.55, 0.62, 0.42).normalize();
    this.buildSky();
    this.buildMaterials();
    this.fx = new FX(this);
    this.unitMeshes = {}; this.bldViews = new Map(); this.overlay = opts.overlay;
    this.selection = new Set(); this.hoverId = 0;
    this.resize();
  }
  setQuality(q) { this.quality = q; this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, q === 'high' ? 1.75 : 1.0)); this.r.shadowMap.enabled = true; this.sun.shadow.mapSize.set(q === 'high' ? 2048 : 1024, q === 'high' ? 2048 : 1024); if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; } this.makeComposer(); this.resize(); }

  // ---------- sky, light, environment ----------
  buildSky() {
    const sc = this.scene;
    this.skyCol = { zen: new T.Color(0x3d76b8), hor: new T.Color(0xf0cfa2), gnd: new T.Color(0xc9a77a) };
    const skyMat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { zen: { value: this.skyCol.zen }, hor: { value: this.skyCol.hor }, gnd: { value: this.skyCol.gnd }, sun: { value: this.sunDir } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }',
      fragmentShader: `uniform vec3 zen; uniform vec3 hor; uniform vec3 gnd; uniform vec3 sun; varying vec3 vD;
        void main(){ float h = vD.y; vec3 c = mix(hor, zen, pow(clamp(h,0.0,1.0), 0.55));
          c = mix(c, gnd, clamp(-h*6.0,0.0,1.0));
          float s = max(dot(normalize(vD), sun), 0.0);
          c += vec3(1.0,0.82,0.55) * (pow(s, 900.0) * 18.0 + pow(s, 12.0) * 0.35 + pow(s,3.0)*0.08);
          gl_FragColor = vec4(c, 1.0); }`,
    });
    this.sky = new T.Mesh(new T.SphereGeometry(1500, 32, 16), skyMat); this.sky.renderOrder = -10; this.sky.frustumCulled = false; sc.add(this.sky);
    sc.fog = new T.Fog(0xe7cba3, 160, 900);
    this.hemi = new T.HemisphereLight(0xbcd6ff, 0xb08a5e, 0.75); sc.add(this.hemi);
    this.sun = new T.DirectionalLight(0xfff0d8, 2.6); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(this.quality === 'high' ? 2048 : 1024, this.quality === 'high' ? 2048 : 1024);
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.6;
    const sc2 = this.sun.shadow.camera; sc2.left = -70; sc2.right = 70; sc2.top = 70; sc2.bottom = -70; sc2.near = 10; sc2.far = 400;
    sc.add(this.sun); sc.add(this.sun.target);
    // environment reflections from a copy of the sky
    const pm = new T.PMREMGenerator(this.r), es = new T.Scene();
    es.add(new T.Mesh(new T.SphereGeometry(100, 32, 16), skyMat.clone()));
    const g = new T.Mesh(new T.CircleGeometry(100, 24), new T.MeshBasicMaterial({ color: 0xb8936a })); g.rotation.x = -Math.PI / 2; g.position.y = -2; es.add(g);
    this.env = pm.fromScene(es, 0.04).texture; sc.environment = this.env; sc.environmentIntensity = 0.55;
    pm.dispose();
  }
  buildMaterials() {
    const env = this.env;
    this.mats = {
      std: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.08 }),
      met: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.75 }),
      glass: new T.MeshStandardMaterial({ color: 0x14283a, roughness: 0.06, metalness: 0.9, envMapIntensity: 1.6 }),
      glow: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    };
    this.teamMats = new Map();
    this.ghostMat = new T.MeshBasicMaterial({ color: 0x7dffb0, transparent: true, opacity: 0.35, depthWrite: false });
  }
  teamMat(color, inst) {
    const key = color + (inst ? 'i' : '');
    if (!this.teamMats.has(key)) this.teamMats.set(key, new T.MeshStandardMaterial({ color: inst ? 0xffffff : color, roughness: 0.42, metalness: 0.25, vertexColors: false }));
    return this.teamMats.get(key);
  }

  // ---------- world ----------
  setGame(g, pid) {
    this.clearWorld();
    this.g = g; this.pid = pid; this.map = g.map; this.S = mapSize(g.map);
    this.world = new T.Group(); this.scene.add(this.world);
    this.fx.reset();
    this.mapGroup = new T.Group(); this.world.add(this.mapGroup);
    this.buildTerrain(); this.buildOuter(); this.buildHorizon(); this.buildWells(); this.buildProps();
    this.buildUnitMeshes(); this.buildMarkers();
    const s = g.players[pid]?.start || { x: this.S / 2, z: this.S / 2 };
    this.focus(s.x, s.z, true);
    this.makeComposer();
  }
  refreshMap() {
    this.world.remove(this.mapGroup); this.mapGroup.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    this.mapGroup = new T.Group(); this.world.add(this.mapGroup);
    this.buildTerrain(); this.buildOuter(); this.buildWells(); this.buildProps();
  }
  clearWorld() {
    if (this.world) { this.scene.remove(this.world); this.world.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    this.bldViews.clear(); this.unitMeshes = {};
  }
  buildTerrain() {
    const m = this.map, n = m.n, S = this.S, R = n * 2, W = R + 1;
    const nz = makeNoise(m.n * 31 + 7);
    const geo = new T.PlaneGeometry(S, S, R, R); geo.rotateX(-Math.PI / 2); geo.translate(S / 2, 0, S / 2);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
    const pal = { [PAINT.sand]: new T.Color(0xd8b98a), [PAINT.rock]: new T.Color(0xa8684a), [PAINT.salt]: new T.Color(0xece6d8), [PAINT.mud]: new T.Color(0xa88e6c), [PAINT.road]: new T.Color(0x9a8e7c) };
    const c = new T.Color(), tmp = new T.Color();
    const paintAt = (x, z) => { const cx = Math.max(0, Math.min(n - 1, Math.floor(x / CELL))), cz = Math.max(0, Math.min(n - 1, Math.floor(z / CELL))); return m.paint[cz * n + cx]; };
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      let h = heightAt(m, x, z) + (nz.fbm(x * 0.35, z * 0.35, 2) - 0.5) * 0.18;
      pos.setY(i, h);
      // colour: blend paint of 4 neighbours for soft edges
      c.setRGB(0, 0, 0);
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]) c.add(pal[paintAt(x + dx * 1.1, z + dz * 1.1)] || pal[0]);
      c.multiplyScalar(0.2);
      const slope = Math.abs(heightAt(m, x + 1, z) - heightAt(m, x - 1, z)) + Math.abs(heightAt(m, x, z + 1) - heightAt(m, x, z - 1));
      tmp.set(0x9a5a3e); c.lerp(tmp, Math.min(1, Math.max(0, (slope - 0.9) * 0.6)));
      if (h > 7) { tmp.set(0xb87d58); c.lerp(tmp, Math.min(0.6, (h - 7) * 0.1)); }
      // strata on cliffs
      if (slope > 1.4) { const band = Math.sin(h * 2.6) * 0.5 + 0.5; c.multiplyScalar(0.85 + band * 0.22); }
      const v = 0.9 + nz.fbm(x * 0.05, z * 0.05, 3) * 0.2; c.multiplyScalar(v);
      // damp sand around wells
      for (const w of m.wells) { const d = Math.hypot(w.x - x, w.z - z); if (d < 9) { tmp.set(0x7f6a50); c.lerp(tmp, (1 - d / 9) * 0.55); } }
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 7, pos.getZ(i) / 7);
    geo.computeVertexNormals();
    const tn = tileNoise(5);
    if (!this.sandNormal) this.sandNormal = heightToNormal(256, (u, v) => Math.sin((u * 6 + tn(u, v, 4) * 1.6) * TAU) * 0.6 + tn(u, v, 24) * 0.8, 2.2);
    this.fogData = new Uint8Array(n * n * 4); this.fogTex = new T.DataTexture(this.fogData, n, n, T.RGBAFormat); this.fogTex.magFilter = T.LinearFilter; this.fogTex.minFilter = T.LinearFilter; this.fogTex.needsUpdate = true;
    this.fogShown = new Float32Array(n * n * 2); this.fogShown.fill(0);
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0, normalMap: this.sandNormal, normalScale: new T.Vector2(0.55, 0.55) });
    const fogU = { value: this.fogTex }, inv = { value: 1 / S };
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.fogTex = fogU; sh.uniforms.mapInv = inv;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed,1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform sampler2D fogTex; uniform float mapInv;')
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n vec4 fv = texture2D(fogTex, vWp.xz * mapInv); float lit = mix(0.07, mix(0.45, 1.0, smoothstep(0.1, 0.9, fv.r)), smoothstep(0.05, 0.8, fv.g)); gl_FragColor.rgb *= lit;');
    };
    this.terrainMat = mat;
    const mesh = new T.Mesh(geo, mat); mesh.receiveShadow = true; this.mapGroup.add(mesh); this.terrain = mesh;
  }
  buildOuter() {
    const S = this.S, m = this.map, nz = makeNoise(99), N = 120, span = S * 5;
    const geo = new T.PlaneGeometry(span, span, N, N); geo.rotateX(-Math.PI / 2); geo.translate(S / 2, 0, S / 2);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new T.Color(0xc8a77c);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const ex = Math.max(0, Math.max(-x, x - S)), ez = Math.max(0, Math.max(-z, z - S)), out = Math.hypot(ex, ez);
      const base = heightAt(m, Math.max(1, Math.min(S - 1, x)), Math.max(1, Math.min(S - 1, z)));
      let h = out <= 0 ? base - 1.2 : base * Math.max(0, 1 - out / 60) + (nz.fbm(x * 0.01, z * 0.01, 4) * 18 - 4) * Math.min(1, out / 80) + nz.fbm(x * 0.05, z * 0.05, 2) * 2 * Math.min(1, out / 20);
      pos.setY(i, h);
      const k = 0.6 + 0.25 * nz.fbm(x * 0.02, z * 0.02, 2);
      col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k;
    }
    geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, normalMap: this.sandNormal, normalScale: new T.Vector2(0.4, 0.4) }));
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 7, pos.getZ(i) / 7);
    mesh.receiveShadow = true; this.mapGroup.add(mesh);
  }
  buildHorizon() {
    const S = this.S, cx = S / 2, cz = S / 2, nz = makeNoise(5);
    // distant mountain ring
    const seg = 180, R = 1100, pos = [], col = [], idx = [];
    const cA = new T.Color(0x9c7f8e), cB = new T.Color(0xd7b49a);
    for (let i = 0; i <= seg; i++) {
      const a = i / seg * TAU, h = 40 + nz.fbm(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + 5, 4) * 150 + Math.max(0, Math.sin(a * 3 + 1)) * 40;
      pos.push(cx + Math.cos(a) * R, -20, cz + Math.sin(a) * R, cx + Math.cos(a) * R * 0.98, h, cz + Math.sin(a) * R * 0.98);
      col.push(cB.r, cB.g, cB.b, cA.r, cA.g, cA.b);
      if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const mm = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide })); this.world.add(mm);
    // Halcyon's main campus on the horizon, glowing, with steam
    const camp = new T.Group(), a0 = -Math.PI * 0.62, D = 620;
    camp.position.set(cx + Math.cos(a0) * D, 0, cz + Math.sin(a0) * D); camp.lookAt(cx, 0, cz);
    const wm = new T.MeshStandardMaterial({ color: 0xe8ecf0, roughness: 0.5 }), gm = new T.MeshBasicMaterial({ color: new T.Color(0x56d6ff).multiplyScalar(2.2), toneMapped: false });
    for (let i = 0; i < 9; i++) {
      const w = 30 + (i % 3) * 14, h = 18 + (i % 4) * 9, b = new T.Mesh(new T.BoxGeometry(w, h, 26), wm);
      b.position.set((i - 4) * 42, h / 2, (i % 2) * 30); camp.add(b);
      const s = new T.Mesh(new T.BoxGeometry(w + 0.4, 0.8, 26.4), gm); s.position.set((i - 4) * 42, h * 0.7, (i % 2) * 30); camp.add(s);
    }
    const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new T.Vector2(22 - 10 * Math.sin(t * Math.PI * 0.85) + t * 2, t * 70)); }
    for (const x of [-150, -110, 120, 165]) { const tw = new T.Mesh(new T.LatheGeometry(pts, 20), wm); tw.position.set(x, 0, -30); camp.add(tw); this.fx.addPlume(camp, x, 72, -30); }
    this.world.add(camp); this.campus = camp;
  }
  buildWells() {
    this.wellViews = [];
    const tn = tileNoise(9);
    if (!this.waterNormal) this.waterNormal = heightToNormal(128, (u, v) => tn(u, v, 6) + tn(u, v, 13) * 0.5, 3.0);
    if (!this.waterMat) this.waterMat = new T.MeshPhysicalMaterial({ color: 0x1f7f9c, roughness: 0.05, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.08, normalMap: this.waterNormal, normalScale: new T.Vector2(0.35, 0.35), envMapIntensity: 1.4, transparent: true, opacity: 0.92 });
    const rimMat = new T.MeshStandardMaterial({ color: 0x8e8577, roughness: 0.9 });
    for (const w of this.g.wells) {
      const grp = new T.Group(); const y = heightAt(this.map, w.x, w.z);
      grp.position.set(w.x, y, w.z);
      const pool = new T.Mesh(new T.CircleGeometry(4.6, 40), this.waterMat); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.12; pool.receiveShadow = true;
      grp.add(pool);
      const mud = new T.Mesh(new T.CircleGeometry(5.6, 40), new T.MeshStandardMaterial({ color: 0x5e4a36, roughness: 0.75, metalness: 0.0, transparent: true, opacity: 0.85, depthWrite: false })); mud.rotation.x = -Math.PI / 2; mud.position.y = 0.06; grp.add(mud);
      // a few stones and reeds
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + (w.x % 1); const s = new T.Mesh(new T.DodecahedronGeometry(0.35 + (i % 3) * 0.15), rimMat); s.position.set(Math.cos(a) * 5.4, 0.1, Math.sin(a) * 5.4); s.castShadow = true; grp.add(s); }
      const reed = new T.MeshStandardMaterial({ color: 0x7a8a4a, roughness: 0.8 });
      for (let i = 0; i < 14; i++) { const a = i * 2.39, r = 4.6 + (i % 3) * 0.4; const rd = new T.Mesh(new T.ConeGeometry(0.06, 1.2 + (i % 4) * 0.3, 4), reed); rd.position.set(Math.cos(a) * r, 0.6, Math.sin(a) * r); rd.rotation.z = (i % 5 - 2) * 0.1; grp.add(rd); }
      this.mapGroup.add(grp); this.wellViews.push({ grp, pool, w, glint: 0 });
    }
  }
  buildProps() {
    const byType = {};
    for (const p of this.map.props) (byType[p.t] || (byType[p.t] = [])).push(p);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3();
    for (const t in byType) {
      if (!PROP_MODELS[t]) continue;
      const { geos } = buildModel(PROP_MODELS[t]);
      for (const mk in geos.base) {
        const list = byType[t];
        const im = new T.InstancedMesh(geos.base[mk], this.mats[mk] || this.mats.std, list.length);
        list.forEach((p, i) => {
          const y = heightAt(this.map, p.x, p.z) - (t === 'rock' ? 0.3 : 0);
          e.set(0, p.r || 0, 0); q.setFromEuler(e); const sc = p.s || 1; m4.compose(v.set(p.x, y, p.z), q, s.set(sc, t === 'pylon' ? 1 : sc, sc)); im.setMatrixAt(i, m4);
        });
        im.castShadow = true; im.receiveShadow = true; this.mapGroup.add(im);
      }
    }
    // wires between pylons
    const lines = {};
    for (const p of this.map.props) if (p.t === 'pylon' && p.line) (lines[p.line] || (lines[p.line] = [])).push(p);
    const pts = [];
    for (const id in lines) {
      const L = lines[id];
      for (let i = 0; i < L.length - 1; i++) {
        const a = L[i], b = L[i + 1], ya = heightAt(this.map, a.x, a.z), yb = heightAt(this.map, b.x, b.z);
        for (const off of [-2.8, 2.8, -1.8, 1.8]) {
          const yo = Math.abs(off) > 2 ? 10.3 : 11.7, ra = a.r || 0, rb = b.r || 0;
          const ax = a.x + Math.cos(ra) * off, az = a.z - Math.sin(ra) * off, bx = b.x + Math.cos(rb) * off, bz = b.z - Math.sin(rb) * off;
          const seg = 10; let px = ax, py = ya + yo, pz = az;
          for (let k = 1; k <= seg; k++) { const t = k / seg, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = ya + yo + (yb - ya) * t - Math.sin(t * Math.PI) * 2.2; pts.push(px, py, pz, x, y, z); px = x; py = y; pz = z; }
        }
      }
    }
    if (pts.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); this.mapGroup.add(new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x2b2a28, transparent: true, opacity: 0.8 }))); }
  }

  // ---------- units (instanced per type) ----------
  buildUnitMeshes() {
    this.unitMeshes = {};
    for (const type in UNITS) {
      const { geos, meta } = buildModel(UNIT_MODELS[type]);
      const entry = { meta, groups: [] };
      for (const g in geos) for (const mk in geos[g]) {
        const cap = 96;
        const mat = mk === 'team' ? this.teamMat(0xffffff, true) : this.mats[mk];
        const im = new T.InstancedMesh(geos[g][mk], mat, cap); im.count = 0; im.castShadow = true; im.receiveShadow = false; im.frustumCulled = false;
        if (mk === 'team') { im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3); }
        this.world.add(im); entry.groups.push({ g, mk, im, cap });
      }
      this.unitMeshes[type] = entry;
    }
    this.m4 = new T.Matrix4(); this.m4b = new T.Matrix4(); this.q = new T.Quaternion(); this.e = new T.Euler(0, 0, 0, 'YXZ'); this.v = new T.Vector3(); this.sv = new T.Vector3(); this.col = new T.Color();
  }
  growGroup(gr) {
    const cap = gr.cap * 2, im = new T.InstancedMesh(gr.im.geometry, gr.im.material, cap);
    im.count = 0; im.castShadow = true; im.frustumCulled = false;
    if (gr.mk === 'team') im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    this.world.remove(gr.im); gr.im.dispose(); this.world.add(im); gr.im = im; gr.cap = cap;
  }
  buildMarkers() {
    const ringG = new T.RingGeometry(0.92, 1.0, 40); ringG.rotateX(-Math.PI / 2);
    this.rings = new T.InstancedMesh(ringG, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false }), 400);
    this.rings.instanceColor = new T.InstancedBufferAttribute(new Float32Array(400 * 3), 3); this.rings.count = 0; this.rings.frustumCulled = false; this.rings.renderOrder = 2; this.world.add(this.rings);
    const sh = new T.CircleGeometry(1, 20); sh.rotateX(-Math.PI / 2);
    this.blobs = new T.InstancedMesh(sh, new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }), 600); this.blobs.count = 0; this.blobs.frustumCulled = false; this.world.add(this.blobs);
    const bag = new T.TorusGeometry(1.1, 0.32, 5, 10); bag.rotateX(Math.PI / 2);
    this.bags = new T.InstancedMesh(bag, new T.MeshStandardMaterial({ color: 0xb59a6a, roughness: 0.95 }), 64); this.bags.count = 0; this.bags.frustumCulled = false; this.bags.castShadow = true; this.world.add(this.bags);
    this.domes = []; this.floods = [];
    this.placeGhost = null;
    this.rallyLine = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]), new T.LineDashedMaterial({ color: 0x9dff7a, dashSize: 1, gapSize: 0.6 })); this.rallyLine.visible = false; this.world.add(this.rallyLine);
    this.moveMark = new T.Mesh(new T.RingGeometry(0.6, 1.0, 24), new T.MeshBasicMaterial({ color: 0x9dff7a, transparent: true, depthWrite: false, toneMapped: false })); this.moveMark.rotation.x = -Math.PI / 2; this.moveMark.visible = false; this.world.add(this.moveMark); this.moveMarkT = 0;
  }
  markMove(x, z, color = 0x9dff7a) { this.moveMark.position.set(x, heightAt(this.map, x, z) + 0.2, z); this.moveMark.material.color.set(color); this.moveMark.visible = true; this.moveMarkT = 0; }

  // ---------- buildings ----------
  bldView(b) {
    let v = this.bldViews.get(b.id); if (v) return v;
    const grp = new T.Group();
    const { geos, meta } = buildModel(BUILDING_MODELS[b.faction][b.role]);
    const color = this.g.players[b.owner].color;
    let turret = null;
    for (const g in geos) {
      const holder = g === 'turret' ? (turret = new T.Group()) : grp;
      for (const mk in geos[g]) {
        const mesh = new T.Mesh(geos[g][mk], mk === 'team' ? this.teamMat(color) : this.mats[mk]);
        mesh.castShadow = mk !== 'glow'; mesh.receiveShadow = true; holder.add(mesh);
      }
    }
    if (turret) { turret.position.y = meta.ty || 4; grp.add(turret); }
    const y = this.footY(b);
    grp.position.set(b.x, y, b.z);
    this.world.add(grp);
    v = { grp, turret, meta, owner: b.owner, smoke: 0, b, y };
    if (meta.steam) this.fx.addPlume(grp, 0, meta.steam, 0, true);
    this.bldViews.set(b.id, v);
    return v;
  }
  footY(b) { let s = 0, k = 0, mn = 1e9; const h = b.size * CELL / 2; for (const [dx, dz] of [[-h, -h], [h, -h], [-h, h], [h, h], [0, 0]]) { const y = heightAt(this.map, b.x + dx, b.z + dz); s += y; k++; mn = Math.min(mn, y); } return Math.max(mn + 0.3, s / k - 0.2); }

  // ---------- picking ----------
  groundAt(sx, sy) {
    const rect = this.canvas.getBoundingClientRect();
    const ndc = new T.Vector2(((sx - rect.left) / rect.width) * 2 - 1, -((sy - rect.top) / rect.height) * 2 + 1);
    const ray = new T.Raycaster(); ray.setFromCamera(ndc, this.cam);
    const o = ray.ray.origin, d = ray.ray.direction;
    let t = 0, prevAbove = true;
    for (let i = 0; i < 400; i++) {
      const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
      const h = (x >= 0 && z >= 0 && x <= this.S && z <= this.S) ? heightAt(this.map, x, z) : 0;
      if (y < h) { // refine
        let a = t - 2, b = t;
        for (let k = 0; k < 8; k++) { const m = (a + b) / 2, yy = o.y + d.y * m, xx = o.x + d.x * m, zz = o.z + d.z * m; if (yy < heightAt(this.map, xx, zz)) b = m; else a = m; }
        return { x: o.x + d.x * b, z: o.z + d.z * b };
      }
      t += 2;
    }
    if (d.y < 0) { const tt = -o.y / d.y; return { x: o.x + d.x * tt, z: o.z + d.z * tt }; }
    return null;
  }
  toScreen(x, y, z) {
    this.v.set(x, y, z).project(this.cam);
    const rect = this.canvas.getBoundingClientRect();
    return { x: (this.v.x * 0.5 + 0.5) * rect.width + rect.left, y: (-this.v.y * 0.5 + 0.5) * rect.height + rect.top, behind: this.v.z > 1 };
  }
  unitY(u) { const d = UNITS[u.type]; return heightAt(this.map, u.x, u.z) + (d.hover ? 0.5 : 0); }
  pickEntity(sx, sy) {
    const g = this.g; let best = null, bd = 1e9;
    for (const u of g.units) {
      if (u.dead || !g.visibleTo(this.pid, u)) continue;
      const d = UNITS[u.type], sc = this.toScreen(u.x, this.unitY(u) + (d.inf ? 1.1 : 1.2), u.z);
      const r = (d.inf ? 14 : 24) * Math.min(1.6, 70 / this.camState.dist);
      const dd = Math.hypot(sc.x - sx, sc.y - sy); if (dd < r && dd < bd) { bd = dd; best = u; }
    }
    if (best) return best;
    const p = this.groundAt(sx, sy); if (!p) return null;
    const c = g.cellOf(p.x, p.z), id = g.occ[c];
    if (id) { const b = g.get(id); if (b && g.visibleTo(this.pid, b)) return b; }
    // tall buildings: test screen distance to building top centre
    for (const b of g.blds) {
      if (b.dead || !g.visibleTo(this.pid, b)) continue;
      const sc = this.toScreen(b.x, this.footY(b) + 3, b.z), r = b.size * 9 * Math.min(1.6, 70 / this.camState.dist);
      const dd = Math.hypot(sc.x - sx, sc.y - sy); if (dd < r && dd < bd) { bd = dd; best = b; }
    }
    return best;
  }
  wellAt(x, z) { for (const w of this.g.wells) if (Math.hypot(w.x - x, w.z - z) < 5.5 && w.amt > 0) return w; return null; }
  unitsInRect(x0, y0, x1, y1) {
    const out = [], g = this.g;
    for (const u of g.units) {
      if (u.dead || u.owner !== this.pid) continue;
      const sc = this.toScreen(u.x, this.unitY(u) + 1, u.z);
      if (sc.x >= x0 && sc.x <= x1 && sc.y >= y0 && sc.y <= y1) out.push(u);
    }
    return out;
  }

  // ---------- camera ----------
  focus(x, z, snap) { const c = this.camState; c.tx = x; c.tz = z; if (snap) { c.x = x; c.z = z; } }
  pan(dx, dz) { const c = this.camState, cs = Math.cos(c.yaw), sn = Math.sin(c.yaw); c.tx += dx * cs - dz * sn; c.tz += dx * sn + dz * cs; this.clampCam(); }
  clampCam() { const c = this.camState, S = this.S; c.tx = Math.max(-10, Math.min(S + 10, c.tx)); c.tz = Math.max(-10, Math.min(S + 10, c.tz)); }
  zoom(f) { const c = this.camState; c.tdist = Math.max(22, Math.min(140, c.tdist * f)); }
  rotate(a) { this.camState.tyaw += a; }
  shake(k) { this.camState.shake = Math.min(1, this.camState.shake + k); }
  updateCamera(dt) {
    const c = this.camState, k = 1 - Math.exp(-dt * 10);
    c.x += (c.tx - c.x) * k; c.z += (c.tz - c.z) * k; c.dist += (c.tdist - c.dist) * k; c.yaw = lerpAng(c.yaw, c.tyaw, k);
    const pitch = c.pitch + Math.max(0, (c.dist - 22) / 118) * 0.32; // steeper when zoomed out
    const ty = this.map ? heightAt(this.map, Math.max(0, Math.min(this.S, c.x)), Math.max(0, Math.min(this.S, c.z))) : 0;
    const back = c.dist * Math.cos(pitch), up = c.dist * Math.sin(pitch);
    // forward direction for yaw: camera looks along (cos yaw, sin yaw)
    let sx = 0, sy = 0;
    if (c.shake > 0.001) { const s = c.shake * c.shake * 0.9; sx = (Math.sin(this.time * 47) + Math.sin(this.time * 29)) * s * 0.5; sy = Math.cos(this.time * 41) * s * 0.5; c.shake = Math.max(0, c.shake - dt * 1.6); }
    this.cam.position.set(c.x - Math.cos(c.yaw) * back + sx, ty + up + sy, c.z - Math.sin(c.yaw) * back);
    this.cam.lookAt(c.x + sx, ty, c.z);
    // shadows follow the view
    const sd = this.sun.shadow.camera, span = Math.min(110, 30 + c.dist * 0.75);
    sd.left = -span; sd.right = span; sd.top = span; sd.bottom = -span; sd.updateProjectionMatrix();
    const fx = c.x + Math.cos(c.yaw) * c.dist * 0.15, fz = c.z + Math.sin(c.yaw) * c.dist * 0.15;
    this.sun.target.position.set(fx, ty, fz); this.sun.position.set(fx + this.sunDir.x * 200, ty + this.sunDir.y * 200, fz + this.sunDir.z * 200);
  }

  // ---------- post-processing ----------
  makeComposer() {
    this.composer = null;
    if (this.quality !== 'high' || !T.EffectComposer) return;
    const size = this.r.getDrawingBufferSize(new T.Vector2());
    const rt = new T.WebGLRenderTarget(size.x, size.y, { type: T.HalfFloatType, samples: 4 });
    const comp = new T.EffectComposer(this.r, rt);
    comp.addPass(new T.RenderPass(this.scene, this.cam));
    this.bloom = new T.UnrealBloomPass(new T.Vector2(size.x / 2, size.y / 2), 0.55, 0.5, 0.92); comp.addPass(this.bloom);
    this.grade = new T.ShaderPass({
      uniforms: { tDiffuse: { value: null }, time: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `uniform sampler2D tDiffuse; uniform float time; varying vec2 vUv;
        void main(){ vec2 uv = vUv;
          vec4 c = texture2D(tDiffuse, uv);
          float lum = dot(c.rgb, vec3(0.299,0.587,0.114));
          c.rgb = mix(c.rgb, c.rgb * vec3(1.06,1.0,0.9), smoothstep(0.2,0.9,lum));
          c.rgb = mix(c.rgb, c.rgb * vec3(0.92,0.98,1.08), 1.0 - smoothstep(0.0,0.35,lum));
          vec2 d = uv - 0.5; c.rgb *= 1.0 - dot(d,d) * 0.55;
          gl_FragColor = c; }`,
    });
    comp.addPass(this.grade);
    comp.addPass(new T.OutputPass());
    this.composer = comp;
  }
  resize() {
    const w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight;
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    if (this.composer) { this.composer.setSize(w, h); }
  }

  // ---------- per frame ----------
  render(dt, alpha) {
    this.time += dt;
    this.updateCamera(dt);
    if (this.g) this.updateWorld(dt, alpha);
    this.fx.update(dt);
    if (this.waterNormal) { this.waterNormal.offset.x += dt * 0.02; this.waterNormal.offset.y += dt * 0.013; }
    if (this.composer) { this.grade.uniforms.time.value = this.time; this.composer.render(); }
    else this.r.render(this.scene, this.cam);
  }
  updateFog(dt) {
    const g = this.g, n = g.n, p = g.players[this.pid], D = this.fogData, S = this.fogShown;
    const k = Math.min(1, dt * 6);
    for (let i = 0; i < n * n; i++) {
      const tv = !g.fogOn || !p ? 1 : p.vis[i], te = !g.fogOn || !p ? 1 : p.explored[i];
      S[i * 2] += (tv - S[i * 2]) * k; S[i * 2 + 1] += (te - S[i * 2 + 1]) * k;
    }
    // soften the edges with a small blur so the fog has no stair steps
    for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) {
      let a = 0, b = 0, w = 0;
      for (let dz = -1; dz <= 1; dz++) { const zz = z + dz; if (zz < 0 || zz >= n) continue; for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx < 0 || xx >= n) continue; const q = (dx || dz) ? ((dx && dz) ? 0.5 : 1) : 2; const j = (zz * n + xx) * 2; a += S[j] * q; b += S[j + 1] * q; w += q; } }
      const i = z * n + x; D[i * 4] = a / w * 255; D[i * 4 + 1] = b / w * 255;
    }
    this.fogTex.needsUpdate = true;
  }
  updateWorld(dt, alpha) {
    const g = this.g;
    this.fogT = (this.fogT || 0) - dt; if (this.fogT <= 0) { this.fogT = 0.05; this.updateFog(0.05); }
    // wells shrink as they drain
    for (const wv of this.wellViews) {
      const f = wv.w.max ? Math.max(0, wv.w.amt / wv.w.max) : 0, s = f > 0 ? 0.25 + 0.75 * Math.sqrt(f) : 0.001;
      wv.pool.scale.setScalar(s); wv.pool.visible = f > 0;
    }
    // units
    const counts = {}; for (const t in this.unitMeshes) { counts[t] = 0; for (const gr of this.unitMeshes[t].groups) gr.im.count = 0; }
    let rc = 0, bc = 0, bagc = 0;
    const { m4, m4b, q, e, v, sv, col } = this;
    const time = this.time;
    for (const u of g.units) {
      if (u.dead) continue;
      if (!g.visibleTo(this.pid, u)) continue;
      const d = UNITS[u.type], ent = this.unitMeshes[u.type]; if (!ent) continue;
      const x = u.px + (u.x - u.px) * alpha, z = u.pz + (u.z - u.pz) * alpha;
      const rot = lerpAng(u.prot ?? u.rot, u.rot, alpha), tur = lerpAng(u.ptur ?? u.tur, u.tur, alpha);
      let y = heightAt(this.map, x, z), pitch = 0, roll = 0;
      if (!d.inf) {
        const L = 1.6, fx = Math.cos(rot), fz = Math.sin(rot);
        const hf = heightAt(this.map, x + fx * L, z + fz * L), hb = heightAt(this.map, x - fx * L, z - fz * L);
        const hl = heightAt(this.map, x - fz * L, z + fx * L), hr = heightAt(this.map, x + fz * L, z - fx * L);
        pitch = Math.atan2(hf - hb, 2 * L); roll = Math.atan2(hl - hr, 2 * L);
        y = Math.max(y, (hf + hb) / 2);
      }
      if (d.hover) y += 0.55 + Math.sin(time * 2.2 + u.id) * 0.12;
      if (u.type === 'drone' || u.type === 'mender') y += 1.2;
      if (d.inf && u.moving) y += Math.abs(Math.sin(time * 9 + u.id)) * 0.12;
      const sc = (ent.meta.s || 1) * UNIT_SCALE;
      e.set(0, 0, 0); q.setFromEuler(e);
      // three: model forward is +x; yaw = -rot around y
      e.set(roll, -rot, pitch, 'YXZ'); q.setFromEuler(e);
      m4.compose(v.set(x, y, z), q, sv.set(sc, sc, sc));
      const idx = counts[u.type]++;
      for (const gr of ent.groups) {
        if (idx >= gr.cap) this.growGroup(gr);
        if (gr.g === 'turret') {
          e.set(0, -tur, 0, 'YXZ'); q.setFromEuler(e); m4b.compose(v.set(ent.meta.tx || 0, ent.meta.ty || 1.5, 0), q, sv.set(1, 1, 1));
          const kick = u.fired && g.time - u.fired < 0.12 ? -0.15 : 0; if (kick) m4b.elements[12] += kick;
          gr.im.setMatrixAt(idx, m4.clone().multiply(m4b));
        } else gr.im.setMatrixAt(idx, m4);
        if (gr.mk === 'team') { col.set(g.players[u.owner].color); gr.im.setColorAt(idx, col); }
        gr.im.count = idx + 1;
      }
      // blob shadow under hovering things
      if (d.hover && bc < 600) { m4.compose(v.set(x, heightAt(this.map, x, z) + 0.05, z), q.identity(), sv.set(d.radius * 1.6, 1, d.radius * 1.6)); this.blobs.setMatrixAt(bc++, m4); }
      if (u.deployed && d.ability === 'nest' && bagc < 64) { m4.compose(v.set(x, heightAt(this.map, x, z) + 0.2, z), q.identity(), sv.set(1, 1, 1)); this.bags.setMatrixAt(bagc++, m4); }
      // selection ring
      const sel = this.selection.has(u.id), hov = this.hoverId === u.id;
      if ((sel || hov) && rc < 400) {
        const r = (d.inf ? 0.9 : d.radius * 1.3) * UNIT_SCALE;
        m4.compose(v.set(x, heightAt(this.map, x, z) + 0.15, z), q.identity(), sv.set(r, 1, r)); this.rings.setMatrixAt(rc, m4);
        col.set(u.owner === this.pid ? 0x9dff7a : g.enemies(this.pid, u.owner) ? 0xff5a4a : 0xffd84a); if (hov && !sel) col.multiplyScalar(0.6); this.rings.setColorAt(rc++, col);
      }
      // continuous effects
      if (u.pumping && Math.random() < dt * 6) this.fx.splash(x, heightAt(this.map, x, z) + 0.5, z, 1);
      if (d.hover && Math.random() < dt * 3) this.fx.dust(x, heightAt(this.map, x, z), z, 0.6);
      if (!d.hover && !d.inf && u.moving && Math.random() < dt * 8) this.fx.dust(x - Math.cos(rot) * 1.5, y, z - Math.sin(rot) * 1.5, 1);
      if (u.buff.hold > g.time && Math.random() < dt * 10) this.fx.spark(x, y + 2.4, z, 0x6fe3ff, 0.6);
      if (u.repairing && Math.random() < dt * 4) this.fx.spark(x, y + 2, z, 0x9fffd8, 0.5);
      if (u.hp < u.maxHp * 0.35 && !d.inf && Math.random() < dt * 5) this.fx.smoke(x, y + 1.5, z, 0.8, true);
    }
    for (const t in this.unitMeshes) for (const gr of this.unitMeshes[t].groups) { gr.im.instanceMatrix.needsUpdate = true; if (gr.im.instanceColor) gr.im.instanceColor.needsUpdate = true; }
    // buildings
    const live = new Set();
    for (const b of g.blds) {
      if (b.dead) continue;
      live.add(b.id);
      const vis = g.visibleTo(this.pid, b);
      const v2 = this.bldView(b);
      v2.grp.visible = vis;
      if (v2.owner !== b.owner) { this.bldViews.delete(b.id); this.world.remove(v2.grp); continue; }
      const rise = b.rise < 1 ? Math.max(0.04, b.rise) : 1;
      v2.grp.scale.set(1, rise * rise * (3 - 2 * rise), 1);
      if (b.rise < 1 && Math.random() < dt * 20) this.fx.dust(b.x + (Math.random() - .5) * b.size * 2, v2.y, b.z + (Math.random() - .5) * b.size * 2, 1.5);
      if (v2.turret) v2.turret.rotation.y = -b.tur;
      const hpf = b.hp / b.maxHp;
      if (vis && hpf < 0.6 && Math.random() < dt * (hpf < 0.3 ? 10 : 4)) this.fx.smoke(b.x + (Math.random() - .5) * b.size, v2.y + 3, b.z + (Math.random() - .5) * b.size, 1.6, true);
      if (vis && hpf < 0.3 && Math.random() < dt * 8) this.fx.fire(b.x + (Math.random() - .5) * b.size * 1.5, v2.y + 2, b.z + (Math.random() - .5) * b.size * 1.5, 1);
      if (vis && b.cutUntil > g.time && Math.random() < dt * 6) this.fx.spark(b.x, v2.y + 4, b.z, 0x9fd8ff, 0.8);
      const sel = this.selection.has(b.id) || this.hoverId === b.id;
      if (sel && vis && rc < 400) {
        const r = b.size * CELL * 0.75;
        m4.compose(v.set(b.x, v2.y + 0.25, b.z), q.identity(), sv.set(r, 1, r)); this.rings.setMatrixAt(rc, m4);
        col.set(b.owner === this.pid ? 0x9dff7a : g.enemies(this.pid, b.owner) ? 0xff5a4a : 0xffd84a); this.rings.setColorAt(rc++, col);
      }
    }
    for (const [id, v2] of this.bldViews) if (!live.has(id)) { this.world.remove(v2.grp); this.bldViews.delete(id); }
    this.rings.count = rc; this.rings.instanceMatrix.needsUpdate = true; if (this.rings.instanceColor) this.rings.instanceColor.needsUpdate = true;
    this.blobs.count = bc; this.blobs.instanceMatrix.needsUpdate = true;
    this.bags.count = bagc; this.bags.instanceMatrix.needsUpdate = true;
    // zones
    this.syncZones();
    if (this.moveMark.visible) { this.moveMarkT += dt; const s = 1 + this.moveMarkT * 2; this.moveMark.scale.setScalar(s); this.moveMark.material.opacity = Math.max(0, 1 - this.moveMarkT * 2); if (this.moveMarkT > 0.5) this.moveMark.visible = false; }
  }
  syncZones() {
    const g = this.g, want = g.zones.filter(z => z.k === 'shield' || z.k === 'flood');
    while (this.domes.length < want.length) {
      const m = new T.Mesh(new T.SphereGeometry(1, 32, 16, 0, TAU, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: 0x8fd8ff, transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
      this.world.add(m); this.domes.push(m);
    }
    this.domes.forEach((m, i) => {
      const z = want[i]; m.visible = !!z; if (!z) return;
      const y = heightAt(this.map, z.x, z.z);
      if (z.k === 'shield') { m.scale.set(z.r, z.r * 0.8, z.r); m.material.color.set(0x8fd8ff); m.material.opacity = 0.16 + Math.sin(this.time * 6) * 0.03; m.position.set(z.x, y, z.z); }
      else { m.scale.set(z.r, 0.04, z.r); m.material.color.set(0x3fa6d8); m.material.opacity = 0.45; m.position.set(z.x, y + 0.1, z.z); if (Math.random() < 0.3) this.fx.splash(z.x + (Math.random() - .5) * z.r * 1.4, y + 0.3, z.z + (Math.random() - .5) * z.r * 1.4, 0.6); }
    });
  }
  // ---------- placement ghost ----------
  showGhost(faction, role, cx, cz, ok) {
    const key = faction + role;
    if (!this.placeGhost || this.placeGhost.key !== key) {
      if (this.placeGhost) this.world.remove(this.placeGhost.grp);
      const grp = new T.Group(); const { geos } = buildModel(BUILDING_MODELS[faction][role]);
      for (const g in geos) for (const mk in geos[g]) { const m = new T.Mesh(geos[g][mk], this.ghostMat); if (g === 'turret') m.position.y = 5; grp.add(m); }
      const size = BUILDINGS[faction][role].size;
      const foot = new T.Mesh(new T.PlaneGeometry(size * CELL, size * CELL), new T.MeshBasicMaterial({ color: 0x7dffb0, transparent: true, opacity: 0.35, depthWrite: false })); foot.rotation.x = -Math.PI / 2; foot.position.y = 0.15; grp.add(foot);
      this.world.add(grp); this.placeGhost = { grp, key, foot, size };
    }
    const G = this.placeGhost, s = G.size, x = (cx + s / 2) * CELL, z = (cz + s / 2) * CELL;
    G.grp.visible = true; G.grp.position.set(x, this.footY({ x, z, size: s }), z);
    const c = ok ? 0x7dffb0 : 0xff5a4a; this.ghostMat.color.set(c); G.foot.material.color.set(c);
  }
  hideGhost() { if (this.placeGhost) this.placeGhost.grp.visible = false; }

  // ---------- events from the simulation ----------
  onEvent(e) {
    const g = this.g, fx = this.fx;
    const visAt = (x, z) => !g.fogOn || !g.players[this.pid] || g.players[this.pid].vis[g.cellOf(x, z)];
    switch (e.t) {
      case 'shot': {
        if (!visAt(e.x, e.z) && !visAt(e.tx, e.tz)) return;
        const src = g.get(e.id), y0 = (src && src.kind === 'u') ? this.unitY(src) + e.y : heightAt(this.map, e.x, e.z) + e.y;
        const tgt = g.get(e.target), y1 = tgt ? (tgt.kind === 'u' ? this.unitY(tgt) + (UNITS[tgt.type].inf ? 1.1 : 1.3) : this.footY(tgt) + 2) : heightAt(this.map, e.tx, e.tz) + 1;
        fx.shot(e, y0, y1);
        break;
      }
      case 'impact': if (visAt(e.x, e.z)) fx.impact(e.x, heightAt(this.map, e.x, e.z), e.z, e.fx, e.big); break;
      case 'die': {
        if (!visAt(e.x, e.z)) return;
        const y = heightAt(this.map, e.x, e.z);
        if (e.kind === 'b') { fx.explode(e.x, y + 2, e.z, e.sold ? 0.8 : 1.6 + e.size * 0.4, !e.sold); if (!e.sold) { this.shake(0.5); fx.scorch(e.x, y, e.z, e.size * 2); } }
        else if (e.size) { fx.explode(e.x, y + 1, e.z, 1.2, true); fx.scorch(e.x, y, e.z, 2); this.shake(0.15); }
        else fx.puff(e.x, y + 0.8, e.z);
        break;
      }
      case 'place': { const b = g.get(e.id); if (b) { const y = this.footY(b); for (let i = 0; i < 24; i++) fx.dust(b.x + (Math.random() - .5) * b.size * 2.2, y, b.z + (Math.random() - .5) * b.size * 2.2, 2); } break; }
      case 'fx': {
        const u = e.id ? g.get(e.id) : null;
        if (e.k === 'cut' && visAt(e.x, e.z)) { for (let i = 0; i < 30; i++) fx.spark(e.x, heightAt(this.map, e.x, e.z) + 4, e.z, 0x9fd8ff, 1.5); }
        if (e.k === 'flood') for (let i = 0; i < 60; i++) fx.splash(e.x + (Math.random() - .5) * e.r * 2, heightAt(this.map, e.x, e.z) + 0.5, e.z + (Math.random() - .5) * e.r * 2, 2);
        if (e.k === 'restore') for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, r = Math.random() * e.r; fx.spark(e.x + Math.cos(a) * r, heightAt(this.map, e.x, e.z) + 1, e.z + Math.sin(a) * r, 0x7dffc8, 1.2); }
        if (e.k === 'ping' && g.players[e.owner] && !g.enemies(this.pid, e.owner)) fx.ping(e.x, heightAt(this.map, e.x, e.z), e.z, e.r);
        if (u && (e.k === 'nitro' || e.k === 'oc')) for (let i = 0; i < 16; i++) fx.spark(u.x, this.unitY(u) + 1.5, u.z, e.k === 'oc' ? 0x7cf0ff : 0xffa040, 1);
        if (u && e.k === 'tos') for (let i = 0; i < 40; i++) fx.spark(u.x, this.unitY(u) + 1.5, u.z, 0xffd27c, 1.4);
        if (u && e.k === 'channel') { const t = g.get(e.target); if (t) fx.beam(u.x, this.unitY(u) + 2, u.z, t.x, (t.kind === 'u' ? this.unitY(t) : this.footY(t)) + 2, t.z, e.key === 'tos' ? 0xffd27c : 0x9fd8ff, e.dur, 0.5); }
        break;
      }
      case 'unload': { const u = g.get(e.id); if (u && u.owner === this.pid) this.fx.floatText?.(u.x, u.z, '+' + e.amt); break; }
    }
  }

  // ---------- icons for the build sidebar ----------
  static makeIcons(list) {
    const out = {}; const size = 96;
    let rr;
    try { rr = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { return out; }
    rr.setSize(size, size); rr.outputColorSpace = T.SRGBColorSpace; rr.toneMapping = T.ACESFilmicToneMapping;
    const sc = new T.Scene(); sc.add(new T.HemisphereLight(0xdde8ff, 0x8a6a4a, 1.6)); const dl = new T.DirectionalLight(0xffffff, 2.4); dl.position.set(-3, 6, 4); sc.add(dl);
    const cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
    const mats = { std: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), met: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.6 }), glass: new T.MeshStandardMaterial({ color: 0x24405a, roughness: 0.1, metalness: 0.5 }), glow: new T.MeshBasicMaterial({ vertexColors: true }) };
    for (const it of list) {
      const grp = new T.Group(); const { geos, meta } = buildModel(it.fn);
      for (const g in geos) for (const mk in geos[g]) {
        const m = new T.Mesh(geos[g][mk], mk === 'team' ? new T.MeshStandardMaterial({ color: it.color, roughness: 0.45 }) : mats[mk]);
        if (g === 'turret') { m.position.set(meta.tx || 0, meta.ty || 1.5, 0); }
        grp.add(m);
      }
      grp.rotation.y = -0.6; sc.add(grp);
      const box = new T.Box3().setFromObject(grp), c = box.getCenter(new T.Vector3()), r = box.getSize(new T.Vector3()).length() * 0.55;
      cam.position.set(c.x + r * 1.5, c.y + r * 1.2, c.z + r * 1.9); cam.lookAt(c);
      rr.setClearColor(0x000000, 0); rr.render(sc, cam);
      out[it.key] = rr.domElement.toDataURL();
      sc.remove(grp); grp.traverse(o => o.geometry && o.geometry.dispose());
    }
    rr.dispose(); rr.forceContextLoss?.();
    return out;
  }
}

// ---------- particles, beams, projectiles, explosions ----------
class FX {
  constructor(view) {
    this.v = view; this.scene = view.scene;
    this.add = this.makePoints(4000, true); this.alpha = this.makePoints(4000, false);
    this.beams = []; this.lineMax = 1200;
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(this.lineMax * 6), 3)); lg.setAttribute('color', new T.BufferAttribute(new Float32Array(this.lineMax * 6), 3));
    this.lines = new T.LineSegments(lg, new T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); this.lines.frustumCulled = false; this.scene.add(this.lines);
    this.shells = []; this.plumes = [];
    const dg = new T.BoxGeometry(0.3, 0.3, 0.3);
    this.debris = new T.InstancedMesh(dg, new T.MeshStandardMaterial({ color: 0x3a3530, roughness: 0.8 }), 300); this.debris.count = 0; this.debris.frustumCulled = false; this.debris.castShadow = true; this.scene.add(this.debris);
    this.debrisList = [];
    const sg = new T.CircleGeometry(1, 16); sg.rotateX(-Math.PI / 2);
    this.scorchMesh = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ color: 0x1a120c, transparent: true, opacity: 0.5, depthWrite: false }), 200); this.scorchMesh.count = 0; this.scorchMesh.frustumCulled = false; this.scene.add(this.scorchMesh);
    this.scorches = []; this.pings = [];
    const pg = new T.SphereGeometry(0.22, 8, 6);
    this.projMesh = new T.InstancedMesh(pg, new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 300); this.projMesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(900), 3); this.projMesh.count = 0; this.projMesh.frustumCulled = false; this.scene.add(this.projMesh);
    this.m4 = new T.Matrix4(); this.q = new T.Quaternion(); this.vv = new T.Vector3(); this.sv = new T.Vector3(); this.c = new T.Color();
  }
  reset() { this.beams = []; this.shells = []; this.debrisList = []; this.scorches = []; this.add.n = 0; this.alpha.n = 0; for (const p of [this.add, this.alpha]) p.life.fill(0); this.plumes = []; }
  makePoints(N, additive) {
    const g = new T.BufferGeometry();
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 4), size = new Float32Array(N);
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('pcolor', new T.BufferAttribute(col, 4)); g.setAttribute('psize', new T.BufferAttribute(size, 1));
    const mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending, fog: false,
      uniforms: { scale: { value: 600 } },
      vertexShader: `attribute vec4 pcolor; attribute float psize; varying vec4 vC; uniform float scale;
        void main(){ vC = pcolor; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = psize * scale / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec4 vC; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d,d)*4.0; if (r > 1.0) discard; float a = (1.0 - r); a *= a; gl_FragColor = vec4(vC.rgb, vC.a * a); }`,
    });
    const pts = new T.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = additive ? 5 : 4; this.scene.add(pts);
    return { pts, g, pos, col, size, N, n: 0, life: new Float32Array(N), max: new Float32Array(N), vel: new Float32Array(N * 3), c0: new Float32Array(N * 3), s0: new Float32Array(N), s1: new Float32Array(N), a0: new Float32Array(N), grav: new Float32Array(N), next: 0 };
  }
  emit(P, x, y, z, vx, vy, vz, life, color, s0, s1, a0, grav = 0) {
    const i = P.next; P.next = (P.next + 1) % P.N;
    P.pos[i * 3] = x; P.pos[i * 3 + 1] = y; P.pos[i * 3 + 2] = z; P.vel[i * 3] = vx; P.vel[i * 3 + 1] = vy; P.vel[i * 3 + 2] = vz;
    P.life[i] = life; P.max[i] = life; this.c.set(color); P.c0[i * 3] = this.c.r; P.c0[i * 3 + 1] = this.c.g; P.c0[i * 3 + 2] = this.c.b; P.s0[i] = s0; P.s1[i] = s1; P.a0[i] = a0; P.grav[i] = grav;
  }
  stepPoints(P, dt, hdr) {
    for (let i = 0; i < P.N; i++) {
      if (P.life[i] <= 0) { P.size[i] = 0; continue; }
      P.life[i] -= dt; const t = 1 - Math.max(0, P.life[i]) / P.max[i];
      P.vel[i * 3 + 1] -= P.grav[i] * dt; const damp = Math.exp(-dt * 1.2);
      P.vel[i * 3] *= damp; P.vel[i * 3 + 2] *= damp;
      P.pos[i * 3] += P.vel[i * 3] * dt; P.pos[i * 3 + 1] += P.vel[i * 3 + 1] * dt; P.pos[i * 3 + 2] += P.vel[i * 3 + 2] * dt;
      P.size[i] = P.s0[i] + (P.s1[i] - P.s0[i]) * t;
      const a = P.a0[i] * (hdr ? (1 - t) : (t < 0.1 ? t * 10 : 1 - (t - 0.1) / 0.9));
      P.col[i * 4] = P.c0[i * 3] * (hdr ? 3 : 1); P.col[i * 4 + 1] = P.c0[i * 3 + 1] * (hdr ? 3 : 1); P.col[i * 4 + 2] = P.c0[i * 3 + 2] * (hdr ? 3 : 1); P.col[i * 4 + 3] = a;
    }
    P.g.attributes.position.needsUpdate = true; P.g.attributes.pcolor.needsUpdate = true; P.g.attributes.psize.needsUpdate = true;
  }
  dust(x, y, z, s = 1) { this.emit(this.alpha, x, y + 0.3, z, (Math.random() - .5) * 2, 0.6 + Math.random(), (Math.random() - .5) * 2, 1.2 + Math.random(), 0xcfb084, 0.8 * s, 3 * s, 0.35); }
  smoke(x, y, z, s = 1, dark) { this.emit(this.alpha, x, y, z, (Math.random() - .5) * 1.2 + 1.2, 2 + Math.random() * 1.5, (Math.random() - .5) * 1.2 + 0.6, 2.5 + Math.random() * 1.5, dark ? 0x2b2622 : 0x8f8478, 1 * s, 5 * s, 0.5); }
  fire(x, y, z, s = 1) { this.emit(this.add, x, y, z, (Math.random() - .5), 2 + Math.random() * 2, (Math.random() - .5), 0.5 + Math.random() * 0.4, 0xff7a2a, 1.6 * s, 0.4 * s, 0.8); }
  spark(x, y, z, color, s = 1) { this.emit(this.add, x, y, z, (Math.random() - .5) * 6 * s, Math.random() * 5 * s, (Math.random() - .5) * 6 * s, 0.4 + Math.random() * 0.3, color, 0.35, 0.1, 1, 9); }
  splash(x, y, z, s = 1) { this.emit(this.alpha, x, y, z, (Math.random() - .5) * 3 * s, 2 + Math.random() * 3 * s, (Math.random() - .5) * 3 * s, 0.7 + Math.random() * 0.4, 0xbfe8ff, 0.5 * s, 1.2 * s, 0.6, 9); }
  puff(x, y, z) { for (let i = 0; i < 6; i++) this.dust(x, y - 0.5, z, 0.7); for (let i = 0; i < 5; i++) this.spark(x, y, z, 0xff9050, 0.5); }
  explode(x, y, z, s = 1, debris = true) {
    for (let i = 0; i < 3; i++) this.emit(this.add, x, y, z, 0, 0, 0, 0.18, 0xfff0c0, 4 * s, 9 * s, 1);
    for (let i = 0; i < 26 * s; i++) { const a = Math.random() * TAU, sp = 3 + Math.random() * 7; this.emit(this.add, x, y, z, Math.cos(a) * sp * s * 0.6, 2 + Math.random() * 6 * s, Math.sin(a) * sp * s * 0.6, 0.5 + Math.random() * 0.5, Math.random() < 0.5 ? 0xff8a2a : 0xffc15a, 2.2 * s, 0.6, 0.9, 2); }
    for (let i = 0; i < 18 * s; i++) this.emit(this.alpha, x + (Math.random() - .5) * 2 * s, y, z + (Math.random() - .5) * 2 * s, (Math.random() - .5) * 4, 2 + Math.random() * 3, (Math.random() - .5) * 4, 2.5 + Math.random() * 2, 0x2e2925, 2 * s, 7 * s, 0.55);
    for (let i = 0; i < 18 * s; i++) this.spark(x, y, z, 0xffd080, 1.6 * s);
    if (debris) for (let i = 0; i < 6 * s && this.debrisList.length < 300; i++) { const a = Math.random() * TAU; this.debrisList.push({ x, y, z, vx: Math.cos(a) * (3 + Math.random() * 6), vy: 6 + Math.random() * 8, vz: Math.sin(a) * (3 + Math.random() * 6), r: Math.random() * 6, life: 3, s: 0.6 + Math.random() * s }); }
  }
  scorch(x, y, z, r) { this.scorches.push({ x, y: y + 0.08, z, r: r * (0.8 + Math.random() * 0.4), life: 40 }); if (this.scorches.length > 200) this.scorches.shift(); }
  impact(x, y, z, kind, big) {
    if (kind === 'spray') { for (let i = 0; i < 8; i++) this.splash(x, y + 1, z, 1); return; }
    if (kind === 'lob' || kind === 'plasma' || big) { this.explode(x, y + 0.5, z, 1, false); this.scorch(x, y, z, 2.2); this.v.shake(0.08); if (kind === 'plasma') for (let i = 0; i < 12; i++) this.spark(x, y + 1, z, 0xff9a5a, 1.5); return; }
    if (kind === 'rocket' || kind === 'shell') { this.explode(x, y + 0.6, z, 0.55, false); return; }
  }
  shot(e, y0, y1) {
    const fx = e.fx, x0 = e.x, z0 = e.z, x1 = e.tx, z1 = e.tz;
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, mx = x0 + dx / L * 1.5, mz = z0 + dz / L * 1.5;
    const col = e.color || 0xffd28a;
    if (fx === 'tracer') { this.beam(mx, y0, mz, x1, y1, z1, 0xffd28a, 0.06, 1); this.emit(this.add, mx, y0, mz, 0, 0, 0, 0.06, 0xffc070, 0.8, 0.2, 1); if (Math.random() < 0.5) this.spark(x1, y1, z1, 0xffd28a, 0.4); }
    else if (fx === 'beam') { this.beam(mx, y0, mz, x1, y1, z1, col, 0.12, 1); this.spark(x1, y1, z1, col, 0.5); }
    else if (fx === 'beamHeavy') { this.beam(mx, y0, mz, x1, y1, z1, col, 0.22, 1); this.beam(mx, y0 + 0.08, mz, x1, y1 + 0.08, z1, col, 0.18, 1); for (let i = 0; i < 6; i++) this.spark(x1, y1, z1, col, 0.8); this.emit(this.add, x1, y1, z1, 0, 0, 0, 0.15, col, 2.4, 0.5, 1); }
    else if (fx === 'arc') { const n = 6; let px = mx, py = y0, pz = mz; for (let i = 1; i <= n; i++) { const t = i / n, x = mx + (x1 - mx) * t + (i < n ? (Math.random() - .5) * 1.2 : 0), y = y0 + (y1 - y0) * t + (i < n ? (Math.random() - .5) * 1.2 : 0), z = mz + (z1 - mz) * t + (i < n ? (Math.random() - .5) * 1.2 : 0); this.beam(px, py, pz, x, y, z, col, 0.15, 1); px = x; py = y; pz = z; } for (let i = 0; i < 8; i++) this.spark(x1, y1, z1, col, 0.8); }
    else if (fx === 'spray') { this.shells.push({ kind: 'spray', x0: mx, y0, z0: mz, x1, y1, z1, t: 0, dur: 0.3 }); }
    else this.shells.push({ kind: fx, x0: mx, y0, z0: mz, x1, y1: fx === 'lob' || fx === 'plasma' ? y1 - 1 : y1, z1, t: 0, dur: e.dur || 0.3, arc: fx === 'lob' || fx === 'plasma' ? Math.min(30, L * 0.5) : fx === 'rocket' ? 1.5 : 0.3 });
    if (fx !== 'spray' && fx !== 'beam' && fx !== 'arc') this.emit(this.add, mx, y0, mz, 0, 0, 0, 0.08, 0xffc070, 1.6, 0.4, 1);
  }
  beam(x0, y0, z0, x1, y1, z1, color, life, a) { this.beams.push({ x0, y0, z0, x1, y1, z1, color, life, max: life, a }); }
  ping(x, y, z, r) { this.pings.push({ x, y, z, r, t: 0 }); }
  addPlume(parent, x, y, z, local) { this.plumes.push({ parent, x, y, z, acc: 0, local: !!local }); }
  update(dt) {
    // projectiles
    const m4 = this.m4, q = this.q, v = this.vv, s = this.sv;
    let pc = 0; const keep = [];
    for (const sh of this.shells) {
      sh.t += dt; const t = Math.min(1, sh.t / sh.dur);
      const x = sh.x0 + (sh.x1 - sh.x0) * t, z = sh.z0 + (sh.z1 - sh.z0) * t, y = sh.y0 + (sh.y1 - sh.y0) * t + Math.sin(t * Math.PI) * (sh.arc || 0);
      if (sh.kind === 'spray') { for (let i = 0; i < 3; i++) this.emit(this.alpha, x, y, z, (Math.random() - .5) * 2, Math.random() * 2, (Math.random() - .5) * 2, 0.5, 0xcfeeff, 0.5, 1.4, 0.7, 6); }
      else {
        if (pc < 300) { m4.compose(v.set(x, y, z), q.identity(), s.setScalar(sh.kind === 'plasma' ? 2.2 : sh.kind === 'shell' ? 0.8 : 1.2)); this.projMesh.setMatrixAt(pc, m4); this.c.set(sh.kind === 'plasma' ? 0xff9a5a : 0xffd890).multiplyScalar(3); this.projMesh.setColorAt(pc++, this.c); }
        if (sh.kind === 'rocket' || sh.kind === 'lob') this.emit(this.alpha, x, y, z, 0, 0.5, 0, 0.8, 0xbdb3a4, 0.4, 1.6, 0.45);
        if (sh.kind === 'plasma') this.emit(this.add, x, y, z, 0, 0, 0, 0.3, 0xff8a4a, 1.2, 0.2, 0.8);
      }
      if (t < 1) keep.push(sh);
    }
    this.shells = keep; this.projMesh.count = pc; this.projMesh.instanceMatrix.needsUpdate = true; if (this.projMesh.instanceColor) this.projMesh.instanceColor.needsUpdate = true;
    // beams
    const P = this.lines.geometry.attributes.position.array, Cc = this.lines.geometry.attributes.color.array; let li = 0;
    this.beams = this.beams.filter(b => (b.life -= dt) > 0);
    for (const b of this.beams) {
      if (li >= this.lineMax) break; const k = (b.life / b.max) * b.a * 2.5; this.c.set(b.color);
      P.set([b.x0, b.y0, b.z0, b.x1, b.y1, b.z1], li * 6); Cc.set([this.c.r * k, this.c.g * k, this.c.b * k, this.c.r * k, this.c.g * k, this.c.b * k], li * 6); li++;
    }
    this.lines.geometry.setDrawRange(0, li * 2); this.lines.geometry.attributes.position.needsUpdate = true; this.lines.geometry.attributes.color.needsUpdate = true;
    // debris
    let dc = 0; const map = this.v.map;
    this.debrisList = this.debrisList.filter(d => (d.life -= dt) > 0);
    for (const d of this.debrisList) {
      d.vy -= 20 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.r += dt * 8;
      const gy = map ? heightAt(map, d.x, d.z) + 0.1 : 0; if (d.y < gy) { d.y = gy; d.vy *= -0.3; d.vx *= 0.6; d.vz *= 0.6; }
      if (Math.random() < dt * 10 && d.life > 2) this.emit(this.alpha, d.x, d.y, d.z, 0, 0.5, 0, 0.8, 0x2e2925, 0.3, 1.2, 0.4);
      m4.compose(v.set(d.x, d.y, d.z), q.setFromAxisAngle(this.vv.set(0.6, 0.8, 0).normalize(), d.r), s.setScalar(d.s)); v.set(d.x, d.y, d.z); m4.setPosition(d.x, d.y, d.z); this.debris.setMatrixAt(dc++, m4);
    }
    this.debris.count = dc; this.debris.instanceMatrix.needsUpdate = true;
    // scorch marks
    let sc = 0;
    for (const s2 of this.scorches) { s2.life -= dt; m4.compose(v.set(s2.x, s2.y, s2.z), q.identity(), s.set(s2.r, 1, s2.r)); this.scorchMesh.setMatrixAt(sc++, m4); }
    this.scorches = this.scorches.filter(s2 => s2.life > 0);
    this.scorchMesh.count = sc; this.scorchMesh.instanceMatrix.needsUpdate = true;
    // pings
    this.pings = this.pings.filter(p => (p.t += dt) < 1.2);
    for (const p of this.pings) for (let i = 0; i < 6; i++) { const a = Math.random() * TAU, r = p.r * p.t / 1.2; this.emit(this.add, p.x + Math.cos(a) * r, p.y + 0.5, p.z + Math.sin(a) * r, 0, 0.3, 0, 0.4, 0x6fe3ff, 0.8, 0.3, 0.8); }
    // steam plumes
    this.plumes = this.plumes.filter(pl => pl.parent.parent);
    for (const pl of this.plumes) {
      if (!pl.parent.visible) continue;
      pl.acc += dt; const rate = pl.local ? 0.12 : 0.25;
      while (pl.acc > rate) {
        pl.acc -= rate; v.set(pl.x, pl.y, pl.z); pl.parent.localToWorld(v);
        const sc2 = pl.local ? 1 : 8;
        this.emit(this.alpha, v.x + (Math.random() - .5) * sc2, v.y, v.z + (Math.random() - .5) * sc2, (1 + Math.random()) * sc2 * 0.3, (1.5 + Math.random()) * sc2 * 0.35, (Math.random() - .5) * sc2 * 0.2, 5 + Math.random() * 3, 0xf4f1ec, 2 * sc2, 7 * sc2, 0.35);
      }
    }
    // ambient dust devils
    if (this.v.g && Math.random() < dt * 0.05) this.devil = { x: Math.random() * this.v.S, z: Math.random() * this.v.S, t: 0, a: Math.random() * TAU };
    if (this.devil) {
      const d = this.devil; d.t += dt; d.x += Math.cos(d.a) * dt * 3; d.z += Math.sin(d.a) * dt * 3;
      if (d.t > 14) this.devil = null;
      else { const y = heightAt(this.v.map, d.x, d.z); for (let i = 0; i < 3; i++) { const h = Math.random() * 14, a = this.v.time * 6 + h, r = 0.5 + h * 0.25; this.emit(this.alpha, d.x + Math.cos(a) * r, y + h, d.z + Math.sin(a) * r, -Math.sin(a) * 4, 1, Math.cos(a) * 4, 1.2, 0xcfb084, 1, 2.2, 0.25 * Math.min(1, d.t, 14 - d.t)); } }
    }
    this.stepPoints(this.add, dt, true); this.stepPoints(this.alpha, dt, false);
    const h = this.v.r.domElement.height || 800;
    this.add.pts.material.uniforms.scale.value = h * 0.9; this.alpha.pts.material.uniforms.scale.value = h * 0.9;
  }
}
