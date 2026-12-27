// Caper Crew 3D view: chunky cartoon museum at sunset, toon-shaded crew with
// outlines, guards, sparkles and the camera. Drawing only: crew.js decides.
// Built for a steady frame rate on ordinary laptops: the whole building is a
// few merged meshes, one fixed light set, every shader warmed before play,
// and a pixel budget instead of raw device pixel ratio.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { GW, GH, ROOMS, PROPS, DOORS, LASERS, JAMMED, GEM_SPOTS, GALLERY_CAM, VAULT_CAM, CLUE_SPOTS, GALLERY_CLUE, KEYPAD, TERMINAL, VENTS, VAN, VAN_HOME, LINKS, CAM_RANGE, S, walk, roomOf } from './world.js';
import { SUSPECTS, LOOT_SPOTS, SMOKE } from './levels.js';

const SKY_LOOKS = {
  sunset: { tint: 0xffffff, fog: 0xffb592, hemi: 0xfff0e0, ground: 0x7a6a9a, hemiI: 1.25, sun: 0xffd7a8, sunI: 1.9, disc: 0xfff0b0 },
  night: { tint: 0x5a64a8, fog: 0x4a4f8a, hemi: 0xc8d0ff, ground: 0x4a4070, hemiI: 1.05, sun: 0xb8c8ff, sunI: 1.25, disc: 0xe8f0ff },
  dawn: { tint: 0xd8e8ff, fog: 0xf3d2c8, hemi: 0xffffff, ground: 0x8a8aa8, hemiI: 1.3, sun: 0xfff0d0, sunI: 1.7, disc: 0xffffe0 },
  storm: { tint: 0x8890a8, fog: 0x7a7f98, hemi: 0xd8dcf0, ground: 0x5a5a72, hemiI: 1.15, sun: 0xd0d8ff, sunI: 1.35, disc: 0xc0c8e0 },
};
const STARE_RED = new THREE.Color(0xff3a3a);
const SUSPECT_SKIN = [0xf1c27d, 0x8d5524, 0xffd9b8, 0xc68642];
const SKY_FOG = 0xffb592;
const WALL_H = 3;

// ---------- shared helpers ----------
const gradientMap = (() => {
  const t = new THREE.DataTexture(new Uint8Array([90, 160, 220, 255]), 4, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

// Characters get gentler steps so a face is never split by a dark band.
const charGradient = (() => {
  const t = new THREE.DataTexture(new Uint8Array([165, 212, 242, 255]), 4, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();
const MASK = 0x2b2248, CHEEK = 0xff8fa6, SMILE = 0x3a2240;

// Walls and tall props between the camera and you sink to waist height, like a
// cutaway diorama: the vertices are lowered, so every block keeps a solid top
// and nothing needs transparency sorting or a dotted dissolve.
const fadeU = { uFadeOn: { value: 0 }, uFadeA: { value: new THREE.Vector3() }, uFadeB: { value: new THREE.Vector3() } };
const SINK_GLSL = `
  if (uFadeOn > 0.5) {
    vec4 sw = modelMatrix * vec4(transformed, 1.0);
    if (sw.y > 1.04) {
      vec3 ab = uFadeB - uFadeA;
      float t = clamp(dot(sw.xyz - uFadeA, ab) / dot(ab, ab), 0.0, 1.0);
      float d = length((sw.xyz - (uFadeA + ab * t)).xz);
      float r = mix(3.2, 1.6, t);
      float keep = max(smoothstep(r, r + 0.9, d), smoothstep(0.9, 0.97, t));
      transformed.y += (mix(1.04, sw.y, keep) - sw.y) / max(modelMatrix[1][1], 1e-3);
    }
  }`;
function addFade(mat) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, fadeU);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uFadeOn;\nuniform vec3 uFadeA;\nuniform vec3 uFadeB;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>' + SINK_GLSL);
  };
  mat.customProgramCacheKey = () => 'sink';
  return mat;
}

function prep(geo, hex) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  const c = new THREE.Color(hex);
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
// add a coloured, placed copy of geo to a list
function put(list, geo, hex, x, y, z, o = {}) {
  const g = prep(geo, hex);
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)),
    new THREE.Vector3(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1, o.sz ?? o.s ?? 1),
  );
  g.applyMatrix4(m);
  if (o.bone !== undefined) {
    const n = g.attributes.position.count;
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { si[i * 4] = o.bone; sw[i * 4] = 1; }
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  }
  list.push(g);
  return g;
}
// Detail of round shapes. The museum and city are seen from a camera several
// metres away, so they are built at lower detail (LOD < 1) than the characters.
let LOD = 1;
const seg = (n, min = 5) => Math.max(min, Math.round(n * LOD));
const G = {
  box: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  // a box with only some of its sides (+x -x +y -y +z -z = 0..5): sides that are
  // never seen (a block's underside, a floor tile's edges) are not drawn at all
  boxSides: (w, h, d, keep) => {
    const b = new THREE.BoxGeometry(w, h, d), idx = [];
    for (const gr of b.groups) if (keep.includes(gr.materialIndex)) for (let i = gr.start; i < gr.start + gr.count; i++) idx.push(b.index.array[i]);
    b.setIndex(idx); b.clearGroups();
    return b;
  },
  rbox: (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, LOD < 1 ? 1 : 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)),
  cyl: (rt, rb, h, s = 16) => new THREE.CylinderGeometry(rt, rb, h, seg(s)),
  sph: (r, w = 16, h = 12) => new THREE.SphereGeometry(r, seg(w), seg(h, 4)),
  hemi: (r) => new THREE.SphereGeometry(r, seg(18), seg(9, 4), 0, Math.PI * 2, 0, Math.PI / 2),
  cone: (r, h, s = 12) => new THREE.ConeGeometry(r, h, seg(s)),
  torus: (r, t, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, seg(8, 4), seg(24, 8), arc),
  cap: (r, l) => new THREE.CapsuleGeometry(r, l, seg(4, 2), seg(10)),
  oct: (r) => new THREE.OctahedronGeometry(r, 0),
};

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function glowTexture() {
  return canvasTex(64, 64, (x) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  });
}
export function labelSprite(text, color = '#ffffff', size = 1) {
  const t = canvasTex(256, 64, (x, w, h) => {
    x.font = '900 40px ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = 10; x.strokeStyle = 'rgba(30,20,50,0.92)'; x.lineJoin = 'round';
    x.strokeText(text, w / 2, h / 2 + 2);
    x.fillStyle = color; x.fillText(text, w / 2, h / 2 + 2);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
  s.scale.set(2.2 * size, 0.55 * size, 1);
  return s;
}
// A white speech bubble with up to 3 lines of big, easy text.
export function bubbleSprite(text) {
  const words = String(text).split(' '); const lines = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > 22 && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
  if (cur) lines.push(cur);
  const L = lines.slice(0, 3);
  const t = canvasTex(512, 300, (x, w, h) => {
    const top = 14, bh = 50 + L.length * 52;
    x.fillStyle = '#ffffff'; x.strokeStyle = '#241a3e'; x.lineWidth = 8;
    const r = 34, x0 = 12, x1 = w - 12, y0 = top, y1 = top + bh;
    x.beginPath(); x.moveTo(x0 + r, y0); x.arcTo(x1, y0, x1, y1, r); x.arcTo(x1, y1, x0, y1, r);
    x.lineTo(w / 2 + 22, y1); x.lineTo(w / 2, y1 + 34); x.lineTo(w / 2 - 22, y1);
    x.arcTo(x0, y1, x0, y0, r); x.arcTo(x0, y0, x1, y0, r); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#241a3e'; x.font = '800 40px ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    L.forEach((ln, i) => x.fillText(ln, w / 2, top + 50 + i * 52));
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, fog: false }));
  sp.scale.set(2.6, 1.52, 1); sp.renderOrder = 10;
  return sp;
}
const hexCss = (h) => '#' + h.toString(16).padStart(6, '0');

// ---------- the view ----------
export class View {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(SKY_FOG);
    this.scene.fog = new THREE.Fog(SKY_FOG, 75, 240);
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.3, 420);
    this.pixelBudget = 1920 * 1080;
    this.renderScale = 1;
    this.shadows = true;
    this.reducedMotion = false;
    this.time = 0;
    this.shake = 0;
    this.yaw = 0; // chase camera angle, set by the game
    this.camMode = 'orbit';
    this.camPos = new THREE.Vector3(GW / 2, 30, GH + 20);
    this.camLook = new THREE.Vector3(GW / 2, 0, GH / 2);
    this.camSnap = true;
    this.cut = null; // {pos, look} for cutscenes
    this.glowTex = glowTexture();

    this.hemi = new THREE.HemisphereLight(0xfff0e0, 0x7a6a9a, 1.25);
    this.sun = new THREE.DirectionalLight(0xffd7a8, 1.9);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 120;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.hemiSky = this.hemi.color.clone();

    this.toonMat = addFade(new THREE.MeshToonMaterial({ vertexColors: true, gradientMap }));
    this.glowMat = addFade(new THREE.MeshBasicMaterial({ vertexColors: true }));
    this.buildSky();
    LOD = 0.55; // the building and the city: less detail where nobody can see it
    this.buildCity();
    this.buildMuseum();
    LOD = 1;
    this.buildFx();
    this.chars = [];
    this.guards = [];
  }

  // ---------- sky and city ----------
  buildSky() {
    const geo = new THREE.SphereGeometry(380, 32, 16);
    const pos = geo.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const stops = [[-0.2, new THREE.Color(0xffc49a)], [0.0, new THREE.Color(0xffa070)], [0.12, new THREE.Color(0xff8aa0)], [0.35, new THREE.Color(0xb07ad8)], [1, new THREE.Color(0x3c46b8)]];
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 380;
      let k = 0;
      while (k < stops.length - 2 && y > stops[k + 1][0]) k++;
      const [y0, c0] = stops[k], [y1, c1] = stops[k + 1];
      c.copy(c0).lerp(c1, THREE.MathUtils.clamp((y - y0) / (y1 - y0), 0, 1));
      col.set([c.r, c.g, c.b], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const sky = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    sky.renderOrder = -2;
    this.sky = sky;
    this.scene.add(sky);
    const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: 0xfff0b0, fog: false, depthWrite: false, transparent: true }));
    sunDisc.scale.set(150, 150, 1);
    sunDisc.position.set(-250, 40, 120);
    sunDisc.renderOrder = -1;
    this.sunDisc = sunDisc;
    this.sunDisc = sunDisc;
    this.scene.add(sunDisc);
  }

  buildCity() {
    const parts = [];
    // street, sidewalk and the museum's stone base
    put(parts, G.box(600, 0.2, 600), 0x6d6a8a, GW / 2, -0.7, GH / 2);
    put(parts, G.box(GW + 14, 0.2, GH + 14), 0xc9bcd8, GW / 2, -0.55, GH / 2);
    put(parts, G.box(GW + 2, 0.5, GH + 2), 0xe9dcc8, GW / 2, -0.26, GH / 2);
    // road stripes
    for (let x = -60; x < GW + 70; x += 6) {
      put(parts, G.box(3, 0.02, 0.3), 0xfff1a8, x, -0.58, GH + 13);
      put(parts, G.box(3, 0.02, 0.3), 0xfff1a8, x, -0.58, -13);
    }
    // trees on the sidewalk
    for (let x = -4; x <= GW + 4; x += 7) for (const z of [-5, GH + 5]) {
      put(parts, G.cyl(0.18, 0.24, 1.6, 8), 0x8a5a3c, x, 0.2, z);
      put(parts, G.sph(1.3, 10, 8), 0x4fc46a, x, 1.9, z, { sy: 1.1 });
    }
    const ground = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshToonMaterial({ vertexColors: true, gradientMap }));
    ground.receiveShadow = true;
    this.scene.add(ground);

    // skyline: one instanced draw, windows from a small canvas texture
    const win = canvasTex(64, 128, (x, w, h) => {
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
      for (let r = 0; r < 16; r++) for (let q = 0; q < 6; q++) {
        const lit = Math.random() < 0.45;
        x.fillStyle = lit ? (Math.random() < 0.5 ? '#fff2b0' : '#ffd38a') : '#5a5a86';
        x.fillRect(4 + q * 10, 4 + r * 7.8, 6, 4.5);
      }
    });
    const emi = canvasTex(64, 128, (x, w, h) => {
      x.drawImage(win.image, 0, 0);
      const d = x.getImageData(0, 0, w, h);
      for (let i = 0; i < d.data.length; i += 4) { const lit = d.data[i + 2] < 200 && d.data[i] > 200; if (!lit) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 0; } }
      x.putImageData(d, 0, 0);
    });
    const geo = new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, 0.5, 0);
    const mat = new THREE.MeshLambertMaterial({ map: win, emissiveMap: emi, emissive: 0xffffff, emissiveIntensity: 0.85 });
    const spots = [];
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 320 && spots.length < 150; i++) {
      const x = -90 + rnd() * (GW + 180), z = -90 + rnd() * (GH + 170);
      if (x > -22 && x < GW + 22 && z > -22 && z < GH + 22) continue;
      spots.push([x, z]);
    }
    const city = new THREE.InstancedMesh(geo, mat, spots.length);
    const m = new THREE.Matrix4(), col = new THREE.Color();
    const tints = [0x8f7ad6, 0x6f8fd8, 0xd682b0, 0x7d6ab8, 0x9fb0e0, 0xc07ad0];
    spots.forEach(([x, z], i) => {
      const far = Math.hypot(x - GW / 2, z - GH / 2);
      const h = 8 + rnd() * 26 + (far > 70 ? rnd() * 30 : 0);
      const w = 6 + rnd() * 7, d = 6 + rnd() * 7;
      m.compose(new THREE.Vector3(x, -0.6, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d));
      city.setMatrixAt(i, m);
      city.setColorAt(i, col.setHex(tints[i % tints.length]));
    });
    this.scene.add(city);
  }

  // ---------- the museum ----------
  buildMuseum() {
    const toon = [], glow = [];
    const W = (x, z) => x >= 0 && z >= 0 && x < GW && z < GH && walk[z * GW + x] === 1;
    // floors
    const HALL = [0xdfe4f4, 0xd2d8ec];
    for (let z = 0; z < GH; z++) for (let x = 0; x < GW; x++) {
      if (!W(x, z)) continue;
      const ri = roomOf[z * GW + x];
      const pal = ri >= 0 ? ROOMS[ri].floor : HALL;
      put(toon, G.boxSides(1, 0.1, 1, [2]), pal[(x + z) & 1], x + 0.5, -0.05, z + 0.5); // only the top is ever seen
    }
    // hall stripe
    const HL = LINKS[0];
    put(glow, G.box(HL.w - 2, 0.02, 0.12), 0xffd23f, HL.x + HL.w / 2, 0.028, HL.z + HL.h / 2);
    // walls: every non-floor cell that touches floor, merged into runs
    const isWallCell = (x, z) => {
      if (W(x, z)) return false;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (W(x + dx, z + dz)) return true;
      return false;
    };
    const accentFor = (x, z) => {
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, zz = z + dz;
        if (W(xx, zz) && roomOf[zz * GW + xx] >= 0) return ROOMS[roomOf[zz * GW + xx]].accent;
      }
      return 0x7fb8ff;
    };
    // one block per cell, so a wall can sink smoothly where the camera looks through it
    for (let z = -1; z <= GH; z++) for (let x = -1; x <= GW; x++) {
      if (!isWallCell(x, z)) continue;
      const acc = accentFor(x, z);
      // no undersides: they sit on the floor or on the block below
      put(toon, G.boxSides(1, 1.0, 1, [0, 1, 2, 4, 5]), 0xd9c3a5, x + 0.5, 0.5, z + 0.5);
      put(toon, G.boxSides(1, WALL_H - 1.0, 1, [0, 1, 2, 4, 5]), new THREE.Color(0xfff3e2).lerp(new THREE.Color(acc), 0.1).getHex(), x + 0.5, 1.0 + (WALL_H - 1) / 2, z + 0.5);
      put(toon, G.boxSides(1.02, 0.18, 1.04, [0, 1, 2, 4, 5]), acc, x + 0.5, WALL_H + 0.09, z + 0.5);
    }
    // furniture
    const art = [];
    for (const p of PROPS) this.addProp(p, toon, glow, art);
    this.decorate(toon, glow, art, W, isWallCell);
    // alarm beacons on the wall tops (shown while the guards are on alert)
    const beacons = [];
    for (const b0 of [{ x: 12, z: 15 }, { x: 40, z: 15 }, { x: 18, z: 22 }, { x: 34, z: 34 }, { x: 15, z: 2 }, { x: 49, z: 29 }, { x: 37, z: 8 }]) {
      const b = { x: Math.round(b0.x * S), z: Math.round(b0.z * S) };
      put(beacons, G.cyl(0.22, 0.28, 0.35, 10), 0xff2a40, b.x, WALL_H + 0.35, b.z);
    }
    // vents: floor grates
    for (const v of VENTS) {
      put(toon, G.rbox(1.1, 0.06, 1.1, 0.02), 0x5a6078, v.x, 0.03, v.z);
      for (let i = 0; i < 4; i++) put(toon, G.box(0.9, 0.05, 0.08), 0x2a2e44, v.x, 0.07, v.z - 0.33 + i * 0.22);
    }
    // the jammed Art Wing door, drawn on the hallway side of the wall
    put(toon, G.rbox(JAMMED.w - 0.2, 2.4, 0.12, 0.04), 0xb8865a, JAMMED.x + JAMMED.w / 2, 1.2, JAMMED.z - 0.02);
    for (const [y, rz] of [[0.8, 0.35], [1.7, -0.3]]) put(toon, G.box(JAMMED.w + 0.2, 0.22, 0.08), 0x8a5a3c, JAMMED.x + JAMMED.w / 2, y, JAMMED.z - 0.1, { rz });
    // the Security computer Byte hacks, and the clue notes on little stands
    put(toon, G.rbox(1.0, 0.1, 0.6, 0.03), 0x2a3150, TERMINAL.x, 1.0, TERMINAL.z - 0.75);
    put(glow, G.box(0.8, 0.5, 0.03), 0x3fe0ff, TERMINAL.x, 1.35, TERMINAL.z - 1.0, { rx: -0.3 });
    const vc = [];
    CLUE_SPOTS.forEach((c, i) => {
      const list = i === 0 ? vc : toon; // the Vault's note stand is hidden when the gems move into the Vault
      put(list, G.cyl(0.06, 0.08, 1.0, 8), 0x6a4a3a, c.x, 0.5, c.z - 0.7);
      put(list, G.box(0.55, 0.42, 0.04), 0xfff8e0, c.x, 1.12, c.z - 0.68, { rx: -0.35 });
    });
    this.vaultClue = new THREE.Mesh(mergeGeometries(vc), this.toonMat);
    this.scene.add(this.vaultClue);
    // the gem camera (on the gallery's south wall, or the vault's in heist 5)
    const camParts = [];
    put(camParts, G.rbox(0.5, 0.36, 0.7, 0.08), 0xf2f2fa, 0, 0, 0, { rx: 0.35 });
    put(camParts, G.cyl(0.14, 0.14, 0.2, 12), 0x2a2240, 0, -0.1, -0.42, { rx: Math.PI / 2 + 0.35 });
    this.camBody = new THREE.Mesh(mergeGeometries(camParts), this.toonMat);
    this.camBody.position.set(GALLERY_CAM.x, GALLERY_CAM.y, GALLERY_CAM.z);
    this.scene.add(this.camBody);
    // the Vault keypad (double-lock heists) and the extra clue stand in the gallery (heist 5)
    const kp = [];
    put(kp, G.rbox(0.42, 0.6, 0.1, 0.04), 0x2a3150, 0, 0, 0);
    put(kp, G.box(0.3, 0.2, 0.02), 0x3fe0ff, 0, 0.12, 0.06);
    for (let i = 0; i < 6; i++) put(kp, G.box(0.07, 0.05, 0.02), 0xffd23f, -0.08 + (i % 3) * 0.08, -0.07 - Math.floor(i / 3) * 0.08, 0.06);
    this.keypad = new THREE.Mesh(mergeGeometries(kp), this.toonMat);
    this.keypad.position.set(KEYPAD.x + 0.7, 1.4, LINKS[0].z - 0.92);
    this.keypad.visible = false;
    this.scene.add(this.keypad);
    const gc = [];
    put(gc, G.cyl(0.06, 0.08, 1.0, 8), 0x6a4a3a, 0, 0.5, -0.7);
    put(gc, G.box(0.55, 0.42, 0.04), 0xfff8e0, 0, 1.12, -0.68, { rx: -0.35 });
    this.galleryClue = new THREE.Mesh(mergeGeometries(gc), this.toonMat);
    this.galleryClue.position.set(GALLERY_CLUE.x, 0, GALLERY_CLUE.z);
    this.galleryClue.visible = false;
    this.scene.add(this.galleryClue);
    const museum = new THREE.Mesh(mergeGeometries(toon), this.toonMat);
    museum.castShadow = true; museum.receiveShadow = true;
    this.scene.add(museum);
    this.scene.add(new THREE.Mesh(mergeGeometries(glow), this.glowMat));
    this.beacons = new THREE.Mesh(mergeGeometries(beacons), new THREE.MeshBasicMaterial({ vertexColors: true }));
    this.beacons.visible = false;
    this.scene.add(this.beacons);

    // paintings: one atlas texture, one draw
    const atlas = canvasTex(512, 256, (x) => paintAtlas(x));
    const quads = [];
    const uvq = (u0, v0, u1, v1, w, h) => {
      const g = new THREE.PlaneGeometry(w, h);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) ? u1 : u0, uv.getY(i) ? v1 : v0);
      return g;
    };
    for (const a of art) {
      const g = uvq(a.i * 0.25, 0, a.i * 0.25 + 0.25, 1, a.w, a.h);
      g.rotateY(a.ry); g.translate(a.x, a.y, a.z);
      quads.push(g);
    }
    if (quads.length) this.scene.add(new THREE.Mesh(mergeGeometries(quads), addFade(new THREE.MeshBasicMaterial({ map: atlas }))));

    // room signs: they fade out when the camera is close, so a name never
    // fills the screen or gets cut off at the edge
    this.roomSigns = [];
    for (const r of ROOMS) {
      const s = labelSprite(r.name.toUpperCase(), hexCss(r.accent), 1.1);
      s.position.set(r.x + r.w / 2, WALL_H + 1.4, r.z + r.h / 2);
      this.scene.add(s);
      this.roomSigns.push(s);
    }

    // the four gems and their stands (colours change every heist)
    this.gems = GEM_SPOTS.map((g, i) => {
      const stand = new THREE.Mesh(G.rbox(0.82, 1.0, 0.82, 0.08), addFade(new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap })));
      stand.position.set(g.sx, 0.5, g.sz);
      stand.castShadow = true; stand.receiveShadow = true;
      const mat = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap, emissive: 0x000000 });
      const gem = new THREE.Mesh(G.oct(0.32), mat);
      gem.position.set(g.sx, 1.42, g.sz);
      gem.castShadow = true;
      const num = labelSprite(String(i + 1), '#ffffff', 0.9);
      num.scale.multiplyScalar(0.7);
      num.position.set(g.sx, 0.5, g.sz + 0.47);
      this.scene.add(stand, gem, num);
      return { stand, gem, mat, num };
    });
    this.carried = new THREE.Mesh(G.oct(0.3), new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap, emissive: 0x333333 }));
    this.carried.visible = false;
    this.scene.add(this.carried);
    this.buildLoot(gradientMap);
    // doors (hidden once Pip picks them)
    this.doors = {};
    for (const d of DOORS) {
      const parts = [];
      const cx = d.x + d.w / 2, cz = d.z + d.h / 2;
      put(parts, G.rbox(d.w - 0.05, 2.6, 0.3, 0.05), 0xe0503a, cx, 1.3, cz);
      put(parts, G.rbox(d.w * 0.8, 0.12, 0.34, 0.03), 0xffc93a, cx, 1.9, cz);
      put(parts, G.rbox(d.w * 0.8, 0.12, 0.34, 0.03), 0xffc93a, cx, 0.7, cz);
      put(parts, G.rbox(0.5, 0.6, 0.4, 0.1), 0xffd23f, cx, 1.25, cz);
      put(parts, G.torus(0.16, 0.06), 0xffd23f, cx, 1.62, cz, { rx: 0 });
      const m = new THREE.Mesh(mergeGeometries(parts), this.toonMat);
      m.castShadow = true;
      this.scene.add(m);
      this.doors[d.id] = m;
    }
    // the laser gate across the hallway
    const lz = [], lg = [];
    for (const side of [LASERS.z + 0.15, LASERS.z + LASERS.h - 0.15]) {
      put(lz, G.rbox(0.5, 2.2, 0.3, 0.06), 0x3a3a5a, LASERS.x + 1, 1.1, side);
    }
    for (let i = 0; i < 4; i++) put(lg, G.box(0.06, 0.06, LASERS.h - 0.4), 0xff2a40, LASERS.x + 1, 0.4 + i * 0.5, LASERS.z + LASERS.h / 2);
    this.scene.add(new THREE.Mesh(mergeGeometries(lz), this.toonMat));
    this.lasers = new THREE.Mesh(mergeGeometries(lg), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.scene.add(this.lasers);
    // the gem camera's view cone
    this.camCone = new THREE.Mesh(new THREE.ConeGeometry(3.2 * S, CAM_RANGE - 1.3, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xff5a6a, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    this.camCone.position.set(GALLERY_CAM.x, 1.9, GALLERY_CAM.z - (CAM_RANGE - 1.3) / 2);
    this.camCone.rotation.x = Math.PI / 2 + 0.18;
    this.scene.add(this.camCone);
    // getaway van (its own mesh so the ending can drive it away)
    const van = [];
    put(van, G.rbox(4.6, 1.9, 2.4, 0.35), 0x2fd0c8, 0, 1.25, 0);
    put(van, G.rbox(4.62, 0.3, 2.42, 0.1), 0xffffff, 0, 1.0, 0);
    put(van, G.rbox(1.2, 0.8, 2.3, 0.2), 0x2a3a5a, 1.7, 1.75, 0);
    put(van, G.rbox(2.2, 0.6, 2.42, 0.1), 0x2a3a5a, -0.6, 1.8, 0);
    for (const [wx, wz] of [[-1.5, -1.15], [1.5, -1.15], [-1.5, 1.15], [1.5, 1.15]]) put(van, G.cyl(0.45, 0.45, 0.35, 16), 0x22223a, wx, 0.45, wz, { rx: Math.PI / 2 });
    put(van, G.box(0.1, 0.25, 0.5), 0xfff4b0, 2.32, 1.0, 0.75);
    put(van, G.box(0.1, 0.25, 0.5), 0xfff4b0, 2.32, 1.0, -0.75);
    this.van = new THREE.Mesh(mergeGeometries(van), this.toonMat);
    this.vanHome = new THREE.Vector3(VAN_HOME.x, 0, VAN_HOME.z);
    this.van.position.copy(this.vanHome);
    this.van.castShadow = true;
    this.scene.add(this.van);
    this.vanBeam = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 4, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x5dff9a, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    this.vanBeam.position.set(VAN.x, 2, VAN.z);
    this.vanBeam.visible = false;
    this.scene.add(this.vanBeam);
  }

  // ---------- finishing touches (drawing only; nothing here blocks walking) ----------
  // Roofs over the solid parts, wall trim, lamps, rugs, framed art, soft contact
  // shadows, the museum front and a dressed street. Everything merges into the
  // existing museum and glow meshes, plus one shadow mesh and one light mesh.
  decorate(toon, glow, art, W, isWallCell) {
    const shade = [], light = [];
    let seed = 11;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const solid = (x, z) => x >= 0 && z >= 0 && x < GW && z < GH && !W(x, z) && !isWallCell(x, z);
    // a flat quad from (x0,z0)-(x1,z1) at height y, v=0 at the first edge
    const flat = (list, cx, cz, ux, uz, vx, vz, y, col = 0xffffff) => {
      const p = [cx - ux, y, cz - uz, cx + ux, y, cz + uz, cx + ux + vx, y, cz + uz + vz, cx - ux + vx, y, cz - uz + vz];
      const g = new THREE.BufferGeometry();
      const idx = [0, 2, 1, 0, 3, 2];
      const pos = [], uv = [], c = new THREE.Color(col), cl = [];
      const U = [0, 1, 1, 0], V = [0, 0, 1, 1];
      for (const i of idx) { pos.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); uv.push(U[i], V[i]); cl.push(c.r, c.g, c.b); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      list.push(g);
    };
    // a glow card standing up (light on a wall), centred at x,y,z facing (nx,nz)
    const card = (list, x, y, z, nx, nz, w, h, col) => {
      const g = new THREE.PlaneGeometry(w, h);
      g.rotateY(Math.atan2(nx, nz));
      g.translate(x, y, z);
      const c = new THREE.Color(col), n = g.attributes.position.count, cl = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) cl.set([c.r, c.g, c.b], i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(cl, 3));
      g.deleteAttribute('normal');
      list.push(g.index ? g.toNonIndexed() : g);
    };

    // roofs: the solid parts of the building get a roof at wall height, so the
    // museum reads as one building with cut-open rooms, not boxes on a slab
    for (let z = 0; z < GH; z++) for (let x = 0; x < GW; x++) {
      if (!solid(x, z)) continue;
      put(toon, G.boxSides(1, WALL_H, 1, [0, 1, 2, 4, 5]), 0xf3e4cc, x + 0.5, WALL_H / 2, z + 0.5);
      put(toon, G.boxSides(1, 0.06, 1, [2]), 0xa99cc0, x + 0.5, WALL_H + 0.03, z + 0.5); // a thin roof sheet: just its top
    }
    // roof clutter: air units, vents and skylights where there is room
    for (let z = 0; z < GH - 2; z += 2) for (let x = 0; x < GW - 2; x += 2) {
      if (!(solid(x, z) && solid(x + 1, z) && solid(x, z + 1) && solid(x + 1, z + 1))) continue;
      const r = rnd();
      if (r < 0.16) {
        put(toon, G.box(1.3, 0.7, 1.0), 0xd8dce8, x + 1, WALL_H + 0.41, z + 1, { ry: rnd() < 0.5 ? 0 : Math.PI / 2 });
        put(toon, G.cyl(0.32, 0.32, 0.05, 16), 0x4a4e66, x + 1, WALL_H + 0.78, z + 1);
      } else if (r < 0.28) {
        put(toon, G.cyl(0.14, 0.14, 0.6, 8), 0xc4c8d6, x + 0.7, WALL_H + 0.36, z + 1.2);
        put(toon, G.cyl(0.22, 0.14, 0.14, 8), 0xc4c8d6, x + 0.7, WALL_H + 0.7, z + 1.2);
      } else if (r < 0.4) {
        put(toon, G.box(1.5, 0.12, 1.1), 0xeef0f8, x + 1, WALL_H + 0.1, z + 1);
        put(glow, G.box(1.3, 0.03, 0.9), 0x9fd8ff, x + 1, WALL_H + 0.16, z + 1);
      }
    }

    // inside walls: skirting, dado rail, crown moulding, pilasters, lamps, and
    // a soft shadow on the floor along every wall (cheap ambient occlusion)
    for (let z = -1; z <= GH; z++) for (let x = -1; x <= GW; x++) {
      if (!isWallCell(x, z)) continue;
      for (const [dx, dz] of D4) {
        const fx = x + dx, fz = z + dz;
        if (!W(fx, fz)) continue;
        const ry = dx !== 0 ? Math.PI / 2 : 0;
        const ox = x + 0.5 + dx * 0.5, oz = z + 0.5 + dz * 0.5; // the face's middle
        const at = (n) => [ox + dx * n, oz + dz * n];
        let [bx, bz] = at(0.03);
        put(toon, G.box(1.0, 0.2, 0.06), 0x6e4e3e, bx, 0.1, bz, { ry });
        [bx, bz] = at(0.035);
        put(toon, G.box(1.0, 0.07, 0.07), 0xc9a77a, bx, 1.0, bz, { ry });
        [bx, bz] = at(0.05);
        put(toon, G.box(1.0, 0.16, 0.1), 0xfffaf0, bx, WALL_H - 0.1, bz, { ry });
        const along = dx !== 0 ? z : x;
        if (along % 4 === 0) {
          [bx, bz] = at(0.06);
          put(toon, G.box(0.34, WALL_H - 0.28, 0.12), 0xfffdf6, bx, (WALL_H - 0.28) / 2 + 0.02, bz, { ry });
        }
        if (along % 6 === 3) {
          // a brass wall lamp with its light on the wall and the floor
          [bx, bz] = at(0.1);
          put(toon, G.box(0.14, 0.36, 0.1), 0xc89b3c, bx, 2.05, bz, { ry });
          [bx, bz] = at(0.24);
          put(glow, G.sph(0.13, 10, 8), 0xffe6a8, bx, 2.3, bz);
          [bx, bz] = at(0.02);
          card(light, bx, 2.1, bz, dx, dz, 1.9, 1.9, 0x7a5a2c);
          const px = ox + dx * 1.1, pz = oz + dz * 1.1;
          const pool = new THREE.PlaneGeometry(2.6, 2.6); pool.rotateX(-Math.PI / 2); pool.translate(px, 0.035, pz);
          const pc = new THREE.Color(0x5a4224), pn = pool.attributes.position.count, pcl = new Float32Array(pn * 3);
          for (let i = 0; i < pn; i++) pcl.set([pc.r, pc.g, pc.b], i * 3);
          pool.setAttribute('color', new THREE.BufferAttribute(pcl, 3)); pool.deleteAttribute('normal');
          light.push(pool.toNonIndexed());
        }
        // contact shadow strip on the floor, dark at the wall
        const ux = dz !== 0 ? 0.5 : 0, uz = dx !== 0 ? 0.5 : 0;
        flat(shade, ox, oz, ux, uz, dx * 0.75, dz * 0.75, 0.024);
      }
    }

    // rugs and runners (thin, under the arrows and the ring)
    const rug = (x0, z0, w, h, edge, mid, inner) => {
      x0 *= S; z0 *= S; w *= S; h *= S;
      put(toon, G.box(w, 0.02, h), edge, x0 + w / 2, 0.01, z0 + h / 2);
      put(toon, G.box(w - 0.4, 0.022, h - 0.4), mid, x0 + w / 2, 0.011, z0 + h / 2);
      if (inner) put(toon, G.box(w - 1.2, 0.024, h - 1.2), inner, x0 + w / 2, 0.012, z0 + h / 2);
    };
    rug(3, 15.45, 46.5, 2.1, 0x8a2840, 0xc8445c);
    rug(21, 24.5, 10, 7.5, 0x2a8c84, 0xfff4dc, 0xf2a65a);
    rug(4, 7, 10, 5.5, 0x5a2a8a, 0x7a3cb8, 0x9a5ad8);
    rug(42, 25.4, 6.5, 3.6, 0xd8406a, 0xffe2ec);
    rug(22, 4, 8, 5, 0x3a4a78, 0x5068a0);

    // more framed art in the hall, gallery, lobby and dino hall
    const room = (id) => ROOMS.find((r) => r.id === id);
    const HA = LINKS[0], gal = room('gallery'), lob = room('lobby'), dino = room('dino');
    for (const x of [5, 16.5, 20.5, 31, 37.5, 47]) art.push({ i: (x | 0) % 4, x: x * S, y: 1.95, z: HA.z + 0.04, w: 1.7, h: 1.25, ry: 0 });
    for (const x of [5, 14.5, 20, 31.5, 39.5, 47]) art.push({ i: ((x | 0) + 1) % 4, x: x * S, y: 1.95, z: HA.z + HA.h - 0.04, w: 1.7, h: 1.25, ry: Math.PI });
    for (const z of [6, 12]) art.push({ i: z === 6 ? 0 : 2, x: gal.x + 0.04, y: 1.9, z: gal.z + z, w: 2.0, h: 1.5, ry: Math.PI / 2 });
    for (const z of [6, 12]) art.push({ i: z === 6 ? 3 : 1, x: gal.x + gal.w - 0.04, y: 1.9, z: gal.z + z, w: 2.0, h: 1.5, ry: -Math.PI / 2 });
    art.push({ i: 2, x: lob.x + 4.5, y: 1.9, z: lob.z + 0.04, w: 2.0, h: 1.5, ry: 0 });
    art.push({ i: 1, x: lob.x + 0.04, y: 1.9, z: lob.z + 9.75, w: 2.0, h: 1.5, ry: Math.PI / 2 });
    art.push({ i: 0, x: dino.x + dino.w - 6, y: 1.9, z: dino.z + dino.h - 0.04, w: 2.0, h: 1.5, ry: Math.PI });
    // a frame, a little name plate and a gallery light for every painting
    for (const a of art) {
      if (a.flat) continue;
      const nx = Math.sin(a.ry), nz = Math.cos(a.ry);
      put(toon, G.box(a.w + 0.26, a.h + 0.26, 0.07), 0xb8862e, a.x - nx * 0.03, a.y, a.z - nz * 0.03, { ry: a.ry });
      put(toon, G.box(0.46, 0.15, 0.03), 0xfff8e0, a.x, a.y - a.h / 2 - 0.32, a.z, { ry: a.ry });
      put(toon, G.box(0.5, 0.06, 0.24), 0x3a3450, a.x + nx * 0.12, a.y + a.h / 2 + 0.34, a.z + nz * 0.12, { ry: a.ry });
      card(light, a.x + nx * 0.015, a.y + 0.1, a.z + nz * 0.015, nx, nz, a.w + 1.0, a.h + 1.2, 0x6a5232);
    }

    // the museum's outside: plinth, cornice, pilasters and lit windows
    const ring = (y, h, t, col) => {
      put(toon, G.box(GW + t * 2, h, t), col, GW / 2, y, -t / 2);
      put(toon, G.box(GW + t * 2, h, t), col, GW / 2, y, GH + t / 2);
      put(toon, G.box(t, h, GH), col, -t / 2, y, GH / 2);
      put(toon, G.box(t, h, GH), col, GW + t / 2, y, GH / 2);
    };
    ring(0.3, 0.6, 0.22, 0xcbb69a);
    ring(WALL_H + 0.05, 0.32, 0.34, 0xfff4e2);
    ring(WALL_H - 0.28, 0.12, 0.2, 0xe8d2b0);
    const facade = (x, z, nx, nz) => {
      const ry = Math.atan2(nx, nz);
      put(toon, G.box(0.5, WALL_H - 0.4, 0.22), 0xfffaf0, x + nx * 0.1, (WALL_H - 0.4) / 2 + 0.2, z + nz * 0.1, { ry });
    };
    const windows = (x, z, nx, nz) => {
      const ry = Math.atan2(nx, nz);
      put(toon, G.box(1.1, 1.75, 0.08), 0x6e5a4a, x + nx * 0.03, 1.65, z + nz * 0.03, { ry });
      put(glow, G.box(0.9, 1.55, 0.06), 0xffd68a, x + nx * 0.06, 1.65, z + nz * 0.06, { ry });
      put(toon, G.box(0.9, 0.06, 0.1), 0x6e5a4a, x + nx * 0.08, 1.95, z + nz * 0.08, { ry });
      put(toon, G.box(1.3, 0.1, 0.22), 0xfff4e2, x + nx * 0.1, 0.78, z + nz * 0.1, { ry });
    };
    const ENTRY0 = Math.round(20 * S), ENTRY1 = Math.round(32 * S);
    for (let x = 0; x <= GW; x += 4) { facade(x, 0, 0, -1); facade(x, GH, 0, 1); }
    for (let z = 4; z < GH; z += 4) { facade(0, z, -1, 0); facade(GW, z, 1, 0); }
    for (let x = 2; x < GW; x += 4) { windows(x, 0, 0, -1); if (x < ENTRY0 || x > ENTRY1) windows(x, GH, 0, 1); }
    for (let z = 2; z < GH; z += 4) { windows(0, z, -1, 0); windows(GW, z, 1, 0); }
    // the grand entrance: steps, columns, a pediment and the museum's name
    for (let i = 0; i < 3; i++) put(toon, G.box(ENTRY1 - ENTRY0 + 2 - i * 0.6, 0.18, 2.4 - i * 0.7), 0xf1e6d4, (ENTRY0 + ENTRY1) / 2, -0.46 + i * 0.18, GH + 1.2 - i * 0.35);
    for (let x = ENTRY0 + 1; x <= ENTRY1 - 1; x += 2) {
      put(toon, G.cyl(0.32, 0.36, WALL_H + 0.2, 16), 0xfffaf0, x, (WALL_H + 0.2) / 2 - 0.1, GH + 1.35);
      put(toon, G.box(0.85, 0.18, 0.85), 0xf1e6d4, x, WALL_H + 0.08, GH + 1.35);
      put(toon, G.box(0.85, 0.18, 0.85), 0xf1e6d4, x, 0.0, GH + 1.35);
    }
    put(toon, G.box(ENTRY1 - ENTRY0 + 1.2, 0.6, 2.2), 0xfff4e2, (ENTRY0 + ENTRY1) / 2, WALL_H + 0.45, GH + 1.0);
    const ped = new THREE.CylinderGeometry(1, 1, 1, 3, 1);
    ped.rotateZ(Math.PI / 2); ped.rotateX(Math.PI / 2); ped.rotateY(Math.PI / 2);
    put(toon, ped, 0xfff4e2, (ENTRY0 + ENTRY1) / 2, WALL_H + 1.1, GH + 1.0, { sx: (ENTRY1 - ENTRY0) / 2 + 0.6, sy: 0.9, sz: 1.1 });
    put(toon, G.rbox(3.2, 2.6, 0.2, 0.06), 0x6e4e3e, (ENTRY0 + ENTRY1) / 2, 1.3, GH + 0.08);
    put(glow, G.box(2.8, 2.3, 0.05), 0xffd68a, (ENTRY0 + ENTRY1) / 2, 1.25, GH + 0.2);
    const name = canvasTex(512, 96, (c, w, h) => {
      c.fillStyle = '#fff4e2'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#3a2a4a'; c.font = '900 54px ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CITY MUSEUM', w / 2, h / 2 + 3);
    });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.2), new THREE.MeshBasicMaterial({ map: name }));
    plate.position.set((ENTRY0 + ENTRY1) / 2, WALL_H + 0.45, GH + 2.12);
    this.scene.add(plate);
    // banners hanging on the front
    for (const [x, col] of [[ENTRY0 - 1.2, 0xff6fa8], [ENTRY1 + 1.2, 0x3fb8ff], [8 * S, 0xffc93a], [44 * S, 0x6fdc8c]]) {
      put(toon, G.box(0.06, 0.06, 0.5), 0x5a4a3a, x, WALL_H - 0.2, GH + 0.25);
      put(toon, G.box(1.1, 2.2, 0.05), col, x, WALL_H - 1.35, GH + 0.45);
      put(toon, G.box(0.6, 0.6, 0.06), 0xffffff, x, WALL_H - 1.1, GH + 0.48, { rz: Math.PI / 4 });
    }

    // the street: curbs, lamp posts with light pools, parked cars, crossings
    const curb = (cx, cz, w, d) => put(toon, G.box(w, 0.18, d), 0xe8e0f0, cx, -0.54, cz);
    curb(GW / 2, -7.6, GW + 16, 0.3); curb(GW / 2, GH + 7.6, GW + 16, 0.3);
    curb(-7.6, GH / 2, 0.3, GH + 15.5); curb(GW + 7.6, GH / 2, 0.3, GH + 15.5);
    const lamp = (x, z) => {
      put(toon, G.cyl(0.08, 0.12, 3.6, 8), 0x3a3450, x, 1.2, z);
      put(toon, G.cyl(0.2, 0.25, 0.2, 10), 0x3a3450, x, -0.5, z);
      put(toon, G.cyl(0.26, 0.12, 0.3, 10), 0x3a3450, x, 3.1, z);
      put(glow, G.sph(0.2, 10, 8), 0xffe6a8, x, 2.88, z);
      const pool = new THREE.PlaneGeometry(4.2, 4.2); pool.rotateX(-Math.PI / 2); pool.translate(x, -0.43, z);
      const pc = new THREE.Color(0x6a5030), pn = pool.attributes.position.count, pcl = new Float32Array(pn * 3);
      for (let i = 0; i < pn; i++) pcl.set([pc.r, pc.g, pc.b], i * 3);
      pool.setAttribute('color', new THREE.BufferAttribute(pcl, 3)); pool.deleteAttribute('normal');
      light.push(pool.toNonIndexed());
    };
    for (let x = -4; x <= GW + 4; x += 9) { lamp(x + 2, -6.6); lamp(x + 2, GH + 6.6); }
    for (let z = 4; z <= GH - 2; z += 9) { lamp(-6.6, z); lamp(GW + 6.6, z); }
    const car = (x, z, ry, col) => {
      const c = [];
      put(c, G.rbox(3.6, 0.7, 1.7, 0.2), col, 0, 0.55, 0);
      put(c, G.rbox(2.0, 0.6, 1.5, 0.2), col, -0.2, 1.1, 0);
      put(c, G.box(2.04, 0.42, 1.36), 0x2a3150, -0.2, 1.12, 0);
      for (const [wx, wz] of [[-1.15, -0.8], [1.15, -0.8], [-1.15, 0.8], [1.15, 0.8]]) put(c, G.cyl(0.34, 0.34, 0.26, 12), 0x22223a, wx, 0.34, wz, { rx: Math.PI / 2 });
      const m = new THREE.Matrix4().compose(new THREE.Vector3(x, -0.6, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1));
      for (const g of c) { g.applyMatrix4(m); toon.push(g); }
    };
    const CARS = [0xff5a5a, 0x3fb8ff, 0xffd23f, 0x6fdc8c, 0xffffff, 0xb07aff, 0xff9a3c];
    let ci = 0;
    for (const x of [-2, 9, 15, 37, 46, 55]) car(x * S, GH + 9.6, 0, CARS[ci++ % CARS.length]);
    for (const x of [3, 18, 30, 41, 50]) car(x * S, -9.6, Math.PI, CARS[ci++ % CARS.length]);
    for (let i = 0; i < 6; i++) put(toon, G.box(0.7, 0.02, 4.5), 0xfff6e8, (ENTRY0 + ENTRY1) / 2 - 2.75 + i * 1.1, -0.58, GH + 12.6);

    // one mesh of soft shadows, one of warm light
    const shadeTex = canvasTex(4, 64, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#737373'); g.addColorStop(1, '#000000');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    });
    shadeTex.colorSpace = THREE.NoColorSpace;
    const sm = new THREE.Mesh(mergeGeometries(shade), new THREE.MeshBasicMaterial({ color: 0x2a1e48, alphaMap: shadeTex, transparent: true, opacity: 0.42, depthWrite: false }));
    sm.renderOrder = 1;
    this.scene.add(sm);
    if (light.length) {
      const lm = new THREE.Mesh(mergeGeometries(light), addFade(new THREE.MeshBasicMaterial({ map: this.glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2 })));
      lm.renderOrder = 2;
      this.lightCards = lm;
      this.scene.add(lm);
    }
  }

  addProp(p, toon, glow, art) {
    const cx = p.x + p.w / 2, cz = p.z + p.h / 2;
    switch (p.type) {
      case 'stand': break; // drawn on their own (their colours change every heist)
      case 'bigGem':
        put(toon, G.cyl(0.95, 1.05, 0.9, 24), 0xfdf6ff, cx, 0.45, cz);
        put(toon, G.cyl(0.98, 0.98, 0.1, 24), 0xffd23f, cx, 0.92, cz);
        for (const [dx, dz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) {
          put(toon, G.cyl(0.07, 0.09, 1.0, 8), 0xffc93a, cx + dx, 0.5, cz + dz);
          put(toon, G.sph(0.12, 8, 6), 0xffd95a, cx + dx, 1.05, cz + dz);
        }
        for (const [x, z, ry] of [[cx, cz - 1.6, 0], [cx, cz + 1.6, 0], [cx - 1.6, cz, Math.PI / 2], [cx + 1.6, cz, Math.PI / 2]]) put(toon, G.box(3.2, 0.08, 0.08), 0xe0304a, x, 0.85, z, { ry });
        break;
      case 'vaultDoor':
        put(toon, G.cyl(1.7, 1.7, 0.45, 32), 0xb8c4d8, cx, 1.55, cz + 0.45, { rx: Math.PI / 2 });
        put(toon, G.torus(1.25, 0.12), 0xffc93a, cx, 1.55, cz + 0.72);
        put(toon, G.torus(0.45, 0.08), 0xffc93a, cx, 1.55, cz + 0.75);
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; put(toon, G.box(0.1, 0.9, 0.1), 0xffd95a, cx + Math.cos(a) * 0.4, 1.55 + Math.sin(a) * 0.4, cz + 0.78, { rz: a + Math.PI / 2 }); }
        for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; put(toon, G.sph(0.09, 8, 6), 0x8090a8, cx + Math.cos(a) * 1.5, 1.55 + Math.sin(a) * 1.5, cz + 0.7); }
        break;
      case 'gold':
        for (let l = 0; l < 3; l++) for (let i = 0; i < 3 - l; i++) for (let j = 0; j < 2; j++) put(toon, G.rbox(0.55, 0.22, 0.3, 0.04), 0xffc93a, cx - 0.55 + i * 0.58 + l * 0.29, 0.11 + l * 0.23, cz - 0.3 + j * 0.62);
        break;
      case 'bags':
        put(toon, G.sph(0.42, 12, 10), 0xd8b47a, cx, 0.4, cz, { sy: 0.95 });
        put(toon, G.cyl(0.12, 0.2, 0.2, 10), 0xc9a066, cx, 0.82, cz);
        put(toon, G.torus(0.13, 0.04), 0x3cc86a, cx, 0.78, cz, { rx: Math.PI / 2 });
        break;
      case 'dino': {
        const B = 0xfff3d6;
        put(toon, G.rbox(6, 0.45, 4, 0.1), 0xc9a066, cx, 0.22, cz);
        for (let i = 0; i < 7; i++) put(toon, G.sph(0.32 - i * 0.015, 10, 8), B, cx - 1.6 + i * 0.5, 3.0 - Math.abs(i - 2) * 0.12, cz);
        for (let i = 0; i < 6; i++) put(toon, G.torus(0.75 - Math.abs(i - 2.5) * 0.08, 0.06, Math.PI), B, cx - 1.3 + i * 0.42, 2.85, cz, { ry: Math.PI / 2, rz: Math.PI });
        put(toon, G.rbox(1.3, 0.75, 0.8, 0.2), B, cx + 2.25, 3.35, cz); // skull
        put(toon, G.rbox(1.0, 0.22, 0.6, 0.08), B, cx + 2.35, 2.85, cz, { rz: -0.25 }); // jaw
        put(toon, G.sph(0.13, 8, 6), 0x3a2a50, cx + 2.5, 3.5, cz + 0.4);
        put(toon, G.sph(0.13, 8, 6), 0x3a2a50, cx + 2.5, 3.5, cz - 0.4);
        for (let i = 0; i < 6; i++) put(toon, G.sph(0.25 - i * 0.03, 8, 6), B, cx - 2.1 - i * 0.35, 2.75 - i * 0.28, cz);
        for (const s of [-1, 1]) {
          put(toon, G.cap(0.16, 1.1), B, cx - 0.4, 1.6, cz + s * 0.55, { rz: 0.2 });
          put(toon, G.cap(0.13, 0.9), B, cx - 0.2, 0.85, cz + s * 0.55, { rz: -0.3 });
          put(toon, G.rbox(0.6, 0.15, 0.3, 0.05), B, cx + 0.05, 0.52, cz + s * 0.55);
          put(toon, G.cap(0.07, 0.45), B, cx + 1.3, 2.4, cz + s * 0.35, { rz: 1.2 });
        }
        break;
      }
      case 'plant':
        put(toon, G.cyl(0.35, 0.26, 0.6, 12), 0xe07a4a, cx, 0.3, cz);
        put(toon, G.sph(0.5, 10, 8), 0x4fc46a, cx, 1.0, cz);
        put(toon, G.sph(0.36, 10, 8), 0x6fdc7c, cx + 0.2, 1.35, cz - 0.1);
        break;
      case 'monitors':
        put(toon, G.rbox(p.w, 2.0, 0.5, 0.06), 0x2a3150, cx, 1.4, cz);
        for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) put(glow, G.box(0.85, 0.7, 0.02), [0x3fe0ff, 0x6fff9a, 0x8fa0ff, 0xff7ad0][(i + j * 2) % 4], p.x + 0.5 + i, 0.95 + j * 0.85, cz + 0.27);
        break;
      case 'desk':
        put(toon, G.rbox(p.w, 0.12, 0.9, 0.04), 0xa8754a, cx, 0.8, cz);
        put(toon, G.box(0.1, 0.8, 0.8), 0x8a5a3c, p.x + 0.15, 0.4, cz);
        put(toon, G.box(0.1, 0.8, 0.8), 0x8a5a3c, p.x + p.w - 0.15, 0.4, cz);
        put(toon, G.rbox(0.5, 0.35, 0.3, 0.04), 0x3a3a5a, cx - 0.8, 1.04, cz);
        break;
      case 'panel':
        put(toon, G.rbox(0.9, 1.4, 0.5, 0.08), 0xf2f2fa, cx, 0.9, cz);
        put(glow, G.cyl(0.12, 0.12, 0.05, 12), 0xff3048, cx - 0.2, 1.2, cz + 0.26, { rx: Math.PI / 2 });
        put(glow, G.cyl(0.12, 0.12, 0.05, 12), 0x3cff7a, cx + 0.2, 1.2, cz + 0.26, { rx: Math.PI / 2 });
        put(glow, G.box(0.6, 0.25, 0.02), 0x3fe0ff, cx, 0.8, cz + 0.26);
        break;
      case 'statue':
        put(toon, G.rbox(1.6, 0.8, 1.6, 0.08), 0xfdf6ff, cx, 0.4, cz);
        put(toon, G.sph(0.55, 14, 10), 0xff6fa8, cx, 1.35, cz);
        put(toon, G.torus(0.45, 0.14), 0xffc93a, cx, 2.15, cz, { rx: 0.4 });
        put(toon, G.cone(0.35, 0.7, 10), 0x6fb8ff, cx, 2.75, cz);
        break;
      case 'bench':
        put(toon, G.rbox(p.w, 0.15, p.h * 0.7, 0.05), 0xc08a5a, cx, 0.5, cz);
        put(toon, G.box(0.15, 0.45, p.h * 0.6), 0x6a4a3a, p.x + 0.3, 0.22, cz);
        put(toon, G.box(0.15, 0.45, p.h * 0.6), 0x6a4a3a, p.x + p.w - 0.3, 0.22, cz);
        break;
      case 'easel':
        put(toon, G.box(0.08, 2.2, 0.08), 0x8a5a3c, cx - 0.1, 1.1, cz - 0.6, { rx: 0.1 });
        put(toon, G.box(0.08, 2.2, 0.08), 0x8a5a3c, cx - 0.1, 1.1, cz + 0.6, { rx: -0.1 });
        put(toon, G.box(0.1, 1.3, 1.6), 0xffffff, cx - 0.2, 1.55, cz);
        art.push({ i: 2, x: cx - 0.26, y: 1.55, z: cz, w: 1.45, h: 1.15, ry: -Math.PI / 2 });
        break;
      case 'table':
        put(toon, G.cyl(1.1, 1.1, 0.12, 24), 0xa8754a, cx, 0.95, cz);
        put(toon, G.cyl(0.18, 0.3, 0.9, 12), 0x6a4a3a, cx, 0.45, cz);
        break;
      case 'blueprint':
        put(toon, G.rbox(p.w, 0.1, p.h, 0.04), 0xa8754a, cx, 0.85, cz);
        put(toon, G.box(0.12, 0.8, 0.12), 0x6a4a3a, p.x + 0.2, 0.4, p.z + 0.2);
        put(toon, G.box(0.12, 0.8, 0.12), 0x6a4a3a, p.x + p.w - 0.2, 0.4, p.z + p.h - 0.2);
        art.push({ i: 3, x: cx, y: 0.91, z: cz, w: 1.7, h: 1.4, ry: 0, flat: true });
        break;
      case 'van': break; // drawn on its own
      case 'crates':
        for (let i = 0; i < p.w; i++) for (let j = 0; j < p.h; j++) {
          put(toon, G.rbox(0.92, 0.92, 0.92, 0.04), 0xd09a5a, p.x + i + 0.5, 0.46, p.z + j + 0.5);
          if ((i + j) % 2 === 0) put(toon, G.rbox(0.8, 0.8, 0.8, 0.04), 0xe0b070, p.x + i + 0.5, 1.32, p.z + j + 0.5, { ry: 0.3 });
        }
        break;
      case 'laserBox':
        put(toon, G.rbox(0.8, 1.6, 0.6, 0.08), 0x3a3a5a, cx, 1.0, cz);
        put(glow, G.sph(0.1, 8, 6), 0xff3048, cx - 0.2, 1.5, cz + 0.32);
        put(glow, G.sph(0.1, 8, 6), 0xffd23f, cx + 0.2, 1.5, cz + 0.32);
        break;
      default: break;
    }
    // paintings in the Art Wing and lobby (on walls; not furniture)
    if (p.type === 'statue') {
      art.push({ i: 0, x: 49.96, y: 1.8, z: 26, w: 2.2, h: 1.6, ry: -Math.PI / 2 });
      art.push({ i: 1, x: 40.04, y: 1.8, z: 21.5, w: 2.0, h: 1.6, ry: Math.PI / 2 });
      art.push({ i: 3, x: 40.04, y: 1.8, z: 26.5, w: 2.0, h: 1.6, ry: Math.PI / 2 });
      art.push({ i: 1, x: 46, y: 1.8, z: 29.96, w: 2.2, h: 1.6, ry: Math.PI });
      art.push({ i: 0, x: 30, y: 1.9, z: 22.04, w: 2.4, h: 1.7, ry: 0 });
    }
  }

  // ---------- effects ----------
  buildFx() {
    const N = 400;
    this.fxN = N;
    const geo = new THREE.BufferGeometry();
    this.fxPos = new Float32Array(N * 3).fill(-999);
    this.fxCol = new Float32Array(N * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(this.fxPos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.fxCol, 3));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(26, 0, 20), 400);
    this.fx = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.45, map: this.glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    this.scene.add(this.fx);
    this.fxVel = new Float32Array(N * 3);
    this.fxLife = new Float32Array(N);
    this.fxBase = new Float32Array(N * 3);
    this.fxNext = 0;
    // objective markers
    this.markers = [];
    for (let i = 0; i < 8; i++) {
      const s = labelSprite('!', '#ffd23f', 1.3);
      s.scale.set(1.1, 1.1, 1);
      s.visible = false;
      this.scene.add(s);
      this.markers.push(s);
    }
    // the glowing arrow trail on the floor from you to the next step
    {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0.62); sh.lineTo(0.5, -0.06); sh.lineTo(0.2, -0.06); sh.lineTo(0.2, -0.5);
      sh.lineTo(-0.2, -0.5); sh.lineTo(-0.2, -0.06); sh.lineTo(-0.5, -0.06); sh.closePath();
      const g = new THREE.ShapeGeometry(sh);
      g.rotateX(-Math.PI / 2); // face up; the tip now points to -z
      g.rotateY(Math.PI); // tip to +z, the way the path goes
      this.trailMax = 16;
      this.trail = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }), this.trailMax);
      this.trail.count = 0;
      this.trail.frustumCulled = false;
      this.trail.renderOrder = 2;
      this.scene.add(this.trail);
      this.trailM = new THREE.Matrix4(); this.trailQ = new THREE.Quaternion(); this.trailS = new THREE.Vector3(); this.trailP = new THREE.Vector3(); this.trailUp = new THREE.Vector3(0, 1, 0);
    }
    this.clueMarks = CLUE_SPOTS.map((c) => {
      const m = labelSprite('?', '#7fe7ff', 1.3);
      m.scale.set(1.1, 1.1, 1);
      m.position.set(c.x, 2.4, c.z - 0.6);
      m.userData.home = c;
      this.scene.add(m);
      return m;
    });
    // a ring under the kid you control
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 32), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.8, depthWrite: false }));
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.visible = false;
    this.scene.add(this.ring);
  }

  spark(x, y, z, hex, count = 16, speed = 2.5, life = 0.9) {
    const c = new THREE.Color(hex);
    for (let k = 0; k < count; k++) {
      const i = this.fxNext++ % this.fxN;
      this.fxPos.set([x, y, z], i * 3);
      const a = Math.random() * Math.PI * 2, u = Math.random();
      this.fxVel.set([Math.cos(a) * speed * u, speed * (0.6 + Math.random() * 0.8), Math.sin(a) * speed * u], i * 3);
      this.fxBase.set([c.r, c.g, c.b], i * 3);
      this.fxLife[i] = life * (0.6 + Math.random() * 0.6);
    }
  }

  updateFx(dt) {
    for (let i = 0; i < this.fxN; i++) {
      if (this.fxLife[i] <= 0) continue;
      this.fxLife[i] -= dt;
      const j = i * 3;
      if (this.fxLife[i] <= 0) { this.fxPos[j + 1] = -999; continue; }
      this.fxVel[j + 1] -= 4.5 * dt;
      this.fxPos[j] += this.fxVel[j] * dt; this.fxPos[j + 1] += this.fxVel[j + 1] * dt; this.fxPos[j + 2] += this.fxVel[j + 2] * dt;
      if (this.fxPos[j + 1] < 0.05) { this.fxPos[j + 1] = 0.05; this.fxVel[j + 1] *= -0.4; }
      const k = Math.min(1, this.fxLife[i] * 2);
      this.fxCol[j] = this.fxBase[j] * k; this.fxCol[j + 1] = this.fxBase[j + 1] * k; this.fxCol[j + 2] = this.fxBase[j + 2] * k;
    }
    this.fx.geometry.attributes.position.needsUpdate = true;
    this.fx.geometry.attributes.color.needsUpdate = true;
  }

  // ---------- characters ----------
  setCrew(chars) {
    for (const c of this.chars) { this.scene.remove(c.group); c.mesh.geometry.dispose(); c.outline.geometry.dispose(); }
    this.chars = chars.map((c) => this.makeChar(c));
    // nets for caught kids: a see-through dome with a rope grid and a timer ring
    if (!this.nets) {
      const dome = new THREE.SphereGeometry(0.95, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
      const ropeM = new THREE.MeshBasicMaterial({ color: 0xffd23f, wireframe: true, transparent: true, opacity: 0.9 });
      const fillM = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.14, depthWrite: false });
      this.nets = [0, 1, 2].map(() => {
        const g = new THREE.Group();
        const rope = new THREE.Mesh(dome, ropeM); rope.scale.y = 1.9;
        const fill = new THREE.Mesh(dome, fillM); fill.scale.y = 1.9;
        const ring = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.25, 40, 1, 0, Math.PI * 2), new THREE.MeshBasicMaterial({ color: 0x5cff8a, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
        ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05;
        const help = labelSprite('HELP!', '#ffd23f', 1); help.scale.set(1.6, 0.8, 1); help.position.y = 2.6;
        g.add(rope, fill, ring, help); g.visible = false; g.userData = { ring, help };
        this.scene.add(g);
        return g;
      });
    }
  }

  makeChar(c) {
    const parts = [];
    const suit = c.color, dark = new THREE.Color(suit).multiplyScalar(0.62).getHex();
    const B = { root: 0, armL: 1, armR: 2, legL: 3, legR: 4, head: 5, eyes: 6 };
    // legs and shoes
    for (const [s, b] of [[-1, B.legL], [1, B.legR]]) {
      put(parts, G.rbox(0.27, 0.5, 0.3, 0.1), 0x2f2f52, s * 0.17, 0.36, 0, { bone: b });
      put(parts, G.rbox(0.32, 0.15, 0.42, 0.07), 0xffffff, s * 0.17, 0.08, 0.05, { bone: b });
    }
    // body, belt, backpack
    put(parts, G.rbox(0.8, 0.66, 0.54, 0.2), suit, 0, 0.94, 0, { bone: B.root });
    put(parts, G.rbox(0.82, 0.09, 0.56, 0.04), 0x2a2240, 0, 0.66, 0, { bone: B.root });
    put(parts, G.rbox(0.2, 0.08, 0.04, 0.02), 0xffd23f, 0, 0.66, 0.28, { bone: B.root });
    // backpack: a soft pack shaped to the back (not a box stuck on), with a front
    // pocket, zips, a grab handle and straps that go over the shoulders to the chest.
    // Thin parts go in `gear`, which (like the face) gets no ink outline.
    const gear = [], strap = 0x2a2240, pocket = new THREE.Color(dark).multiplyScalar(0.85).getHex();
    put(parts, G.rbox(0.52, 0.56, 0.16, 0.07), dark, 0, 0.97, -0.33, { bone: B.root });
    put(parts, G.rbox(0.38, 0.22, 0.07, 0.03), pocket, 0, 0.86, -0.43, { bone: B.root });
    put(gear, G.box(0.4, 0.014, 0.01), strap, 0, 1.13, -0.411, { bone: B.root });
    put(gear, G.box(0.3, 0.012, 0.01), strap, 0, 0.945, -0.466, { bone: B.root });
    put(gear, G.rbox(0.035, 0.06, 0.02, 0.008), 0xffd23f, 0.14, 1.11, -0.418, { bone: B.root });
    put(gear, G.rbox(0.035, 0.06, 0.02, 0.008), 0xffd23f, 0.1, 0.925, -0.473, { bone: B.root });
    put(gear, G.torus(0.07, 0.018, Math.PI), strap, 0, 1.25, -0.33, { bone: B.root });
    for (const s of [-1, 1]) {
      const x = s * 0.17;
      put(gear, G.rbox(0.088, 0.29, 0.044, 0.015), strap, x, 0.925, 0.282, { bone: B.root });
      put(gear, G.torus(0.212, 0.022, Math.PI / 2), strap, x, 1.07, 0.07, { bone: B.root, ry: -Math.PI / 2, sz: 2 });
      put(gear, G.rbox(0.088, 0.044, 0.16, 0.015), strap, x, 1.282, 0, { bone: B.root });
      put(gear, G.torus(0.212, 0.022, Math.PI / 2), strap, x, 1.07, -0.07, { bone: B.root, ry: Math.PI / 2, sz: 2 });
    }
    put(gear, G.rbox(0.3, 0.035, 0.025, 0.01), strap, 0, 1.0, 0.296, { bone: B.root });
    put(gear, G.rbox(0.07, 0.06, 0.03, 0.01), 0xffd23f, 0, 1.0, 0.304, { bone: B.root });
    // arms and gloves (hang from the shoulders)
    for (const [s, b] of [[-1, B.armL], [1, B.armR]]) {
      put(parts, G.cap(0.12, 0.3), suit, s * 0.52, 0.92, 0, { bone: b });
      put(parts, G.sph(0.14, 10, 8), 0xffffff, s * 0.52, 0.66, 0.02, { bone: b });
    }
    // big friendly head with a bandit mask. Face details go in their own list:
    // the ink outline is drawn round the body and head only, never round an eye,
    // cheek or the smile, so the face stays clean.
    const face = [];
    put(parts, G.sph(0.44, 24, 18), c.skin, 0, 1.68, 0, { bone: B.head });
    // the mask hugs the head (a band of a sphere, no flat ends) and ties at the back
    if (!c.noMask) {
      put(face, new THREE.SphereGeometry(0.452, 32, 6, 0, Math.PI * 2, 1.2, 0.47), MASK, 0, 1.68, 0, { bone: B.head });
      put(parts, G.sph(0.07, 10, 8), MASK, 0, 1.75, -0.45, { bone: B.head, sx: 1.3 });
      // two flat ribbon tails that hang down from the knot (they used to stick out sideways)
      for (const s of [-1, 1]) put(face, G.rbox(0.075, 0.2, 0.02, 0.009), MASK, s * 0.045, 1.64, -0.468, { bone: B.head, rz: s * 0.22, rx: 0.12 });
    } else {
      // no mask: little eyebrows instead, so the face still reads from far away
      for (const s of [-1, 1]) put(face, G.cap(0.02, 0.09), 0x3a2a24, s * 0.16, 1.86, 0.39, { bone: B.head, rz: Math.PI / 2 + s * 0.15, ry: s * 0.36 });
    }
    for (const s of [-1, 1]) {
      // eyes sit in the mask: white, pupil looking a little inward, one shine
      put(face, G.sph(0.105, 18, 14), 0xffffff, s * 0.16, 1.74, 0.405, { bone: B.eyes, sz: 0.3, ry: s * 0.36 });
      put(face, G.sph(0.06, 16, 12), 0x1a1430, s * 0.15, 1.735, 0.436, { bone: B.eyes, sz: 0.3, ry: s * 0.34 });
      put(face, G.sph(0.019, 8, 6), 0xffffff, s * 0.15 + 0.022, 1.758, 0.458, { bone: B.eyes, sz: 0.5 });
      // rosy cheeks laid flat on the face
      put(face, G.sph(0.062, 14, 10), CHEEK, s * 0.215, 1.56, 0.362, { bone: B.head, sz: 0.22, ry: s * 0.53 });
    }
    // a thin, tidy smile
    put(face, G.torus(0.082, 0.024, Math.PI), SMILE, 0, 1.555, 0.42, { bone: B.head, rz: Math.PI, rx: 0.4 });
    // hat
    const h = c.hat;
    if (h === 'beanie') {
      put(parts, G.hemi(0.46), dark, 0, 1.82, 0, { bone: B.head, sy: 0.85 });
      put(parts, G.torus(0.44, 0.07), suit, 0, 1.865, 0, { bone: B.head, rx: Math.PI / 2 });
      put(parts, G.sph(0.12, 10, 8), 0xffffff, 0, 2.25, 0, { bone: B.head });
    } else if (h === 'cap') {
      put(parts, G.hemi(0.46), dark, 0, 1.8, 0, { bone: B.head, sy: 0.75 });
      put(parts, G.cyl(0.22, 0.22, 0.045, 18), dark, 0, 1.87, 0.4, { bone: B.head, sz: 0.95, rx: -0.28 });
      put(parts, G.sph(0.06, 8, 6), suit, 0, 2.15, 0, { bone: B.head });
    } else if (h === 'cat') {
      for (const s of [-1, 1]) {
        put(parts, G.cone(0.15, 0.32, 8), dark, s * 0.26, 2.06, 0, { bone: B.head, rz: -s * 0.25 });
        put(parts, G.cone(0.08, 0.18, 8), 0xff9ab0, s * 0.255, 2.03, 0.06, { bone: B.head, rz: -s * 0.25 });
      }
    } else if (h === 'headphones') {
      put(parts, G.torus(0.46, 0.05, Math.PI), 0x2a2240, 0, 1.7, 0, { bone: B.head });
      for (const s of [-1, 1]) put(parts, G.cyl(0.16, 0.16, 0.14, 14), dark, s * 0.46, 1.68, 0, { bone: B.head, rz: Math.PI / 2 });
    } else if (h === 'tophat') {
      put(parts, G.cyl(0.46, 0.46, 0.05, 20), 0x2a2240, 0, 2.04, 0, { bone: B.head });
      put(parts, G.cyl(0.3, 0.3, 0.5, 20), 0x2a2240, 0, 2.3, 0, { bone: B.head });
      put(parts, G.cyl(0.305, 0.305, 0.1, 20), suit, 0, 2.12, 0, { bone: B.head });
    } else {
      put(parts, G.hemi(0.46), suit, 0, 1.8, 0, { bone: B.head, sy: 0.8 });
      put(parts, G.cyl(0.03, 0.03, 0.22, 6), 0x2a2240, 0, 2.25, 0, { bone: B.head });
      put(parts, G.box(0.7, 0.03, 0.12), 0xffd23f, 0, 2.36, 0, { bone: B.head, ry: 0.4 });
      put(parts, G.sph(0.05, 8, 6), 0xff4b4b, 0, 2.38, 0, { bone: B.head });
    }
    const geo = mergeGeometries([...parts, ...gear, ...face]);
    const outlineGeo = mergeGeometries(parts);
    // bones
    const root = new THREE.Bone();
    const armL = new THREE.Bone(); armL.position.set(-0.5, 1.12, 0);
    const armR = new THREE.Bone(); armR.position.set(0.5, 1.12, 0);
    const legL = new THREE.Bone(); legL.position.set(-0.17, 0.62, 0);
    const legR = new THREE.Bone(); legR.position.set(0.17, 0.62, 0);
    const head = new THREE.Bone(); head.position.set(0, 1.28, 0);
    const eyes = new THREE.Bone(); eyes.position.set(0, 0.46, 0.4);
    root.add(armL, armR, legL, legR, head);
    head.add(eyes);
    const bones = [root, armL, armR, legL, legR, head, eyes];
    const group = new THREE.Group();
    const mesh = new THREE.SkinnedMesh(geo, this.charMat || (this.charMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: charGradient })));
    mesh.add(root);
    group.add(mesh);
    mesh.updateMatrixWorld(true);
    const skeleton = new THREE.Skeleton(bones);
    mesh.bind(skeleton);
    const outline = new THREE.SkinnedMesh(outlineGeo, this.outlineMat || (this.outlineMat = makeOutlineMat()));
    outline.bind(skeleton, mesh.bindMatrix);
    group.add(outline);
    mesh.castShadow = true;
    mesh.frustumCulled = outline.frustumCulled = false;
    const tag = labelSprite(c.name, hexCss(c.color), 0.8);
    tag.position.y = 2.75;
    group.add(tag);
    if (c.small) { group.scale.setScalar(0.74); tag.scale.multiplyScalar(1 / 0.74); }
    group.position.set(c.x, 0, c.z);
    this.scene.add(group);
    return { group, mesh, outline, tag, bones: { root, armL, armR, legL, legR, head, eyes }, phase: Math.random() * 6, heading: c.heading, blink: 2 + Math.random() * 3, wave: 0, mood: 0 };
  }

  // The ghost of your fastest run on this heist: a see-through blue kid that
  // replays where you walked. Pure picture: guards and rules never see it.
  setGhost(on) {
    if (on && !this.ghost) {
      const v = this.makeChar({ name: 'Your best', color: 0x7fd4ff, skin: 0xffd9b8, hat: 'beanie', x: 0, z: 0, heading: 0 });
      v.mesh.material = new THREE.MeshBasicMaterial({ color: 0x8fdcff, transparent: true, opacity: 0.55, depthWrite: false });
      v.mesh.castShadow = false;
      v.outline.visible = false;
      v.group.renderOrder = 5;
      this.ghost = v;
    }
    if (this.ghost) this.ghost.group.visible = !!on;
  }
  ghostPose(p, dt) {
    const v = this.ghost;
    if (!v) return;
    v.group.visible = !p.done;
    if (p.done) return;
    v.group.position.set(p.x, 0, p.z);
    if (p.moving) {
      let d = p.heading - v.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
      v.heading += d * Math.min(1, dt * 12);
      v.phase += dt * 11;
    }
    v.group.rotation.y = v.heading;
    const sn = Math.sin(v.phase), w = p.moving ? 1 : 0, b = v.bones;
    b.legL.rotation.x = sn * 0.75 * w; b.legR.rotation.x = -sn * 0.75 * w;
    b.armL.rotation.set(-sn * 0.8 * w, 0, 0.12); b.armR.rotation.set(sn * 0.8 * w, 0, -0.12);
    b.root.position.y = w * Math.abs(Math.sin(v.phase)) * 0.06;
  }

  setGuards(guards) {
    for (const g of this.guards) this.scene.remove(g.group);
    this.guards = guards.map(() => {
      const parts = [];
      put(parts, G.cyl(0.55, 0.62, 0.3, 18), 0x3a3a5a, 0, 0.2, 0);
      put(parts, G.sph(0.6, 18, 14), 0xf4f6ff, 0, 0.85, 0, { sy: 1.05 });
      put(parts, G.cyl(0.62, 0.62, 0.14, 18), 0x3d8bff, 0, 0.62, 0);
      put(parts, G.cyl(0.12, 0.16, 0.22, 10), 0x2a2a4a, 0, 1.5, 0);
      put(parts, G.rbox(0.62, 0.3, 0.2, 0.08), 0x1d1f38, 0, 1.0, 0.5);
      const group = new THREE.Group();
      const body = new THREE.Mesh(mergeGeometries(parts), this.toonMat);
      body.castShadow = true;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0x3fe0ff }));
      eye.position.set(0, 1.0, 0.6);
      eye.scale.set(1.6, 0.7, 0.4);
      const siren = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3fe0ff }));
      siren.position.y = 1.68;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(2.4, 6.5, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2a0, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      cone.rotation.x = -Math.PI / 2 - 0.12;
      cone.position.set(0, 0.7, 3.35);
      const alert = labelSprite('!', '#ff4b4b', 1.4);
      alert.scale.set(1.2, 1.2, 1);
      alert.position.y = 2.6;
      alert.visible = false;
      const huh = labelSprite('?!', '#ff9a3c', 1.4);
      huh.scale.set(1.5, 1.5, 1); huh.position.y = 2.7; huh.visible = false;
      const ask = labelSprite('?', '#ffd23f', 1.4);
      ask.scale.set(1.1, 1.1, 1);
      ask.position.y = 2.6;
      ask.visible = false;
      // silly reactions: "Huh?" when it loses you, "Beep boop!" when it nets someone
      const lost = labelSprite('Huh?', '#ffe36a', 1.3); lost.position.y = 2.7; lost.visible = false;
      const yay = labelSprite('Beep boop!', '#7fe7ff', 1.2); yay.position.y = 2.7; yay.visible = false;
      group.add(body, eye, siren, cone, alert, ask, huh, lost, yay);
      this.scene.add(group);
      return { group, body, eye, siren, cone, alert, ask, huh, lost, yay, fx: null, fxT: 0 };
    });
  }

  // ---------- loot, ducks and smoke (the depth layer) ----------
  buildLoot(gradientMap) {
    const shapes = {
      coins: () => { const p = []; for (let i = 0; i < 3; i++) put(p, G.cyl(0.2, 0.2, 0.07, 18), 0xffc93a, (i - 1) * 0.12, 0.05 + i * 0.075, 0); put(p, G.cyl(0.2, 0.2, 0.07, 18), 0xffe27a, 0.05, 0.28, 0.02); return p; },
      pearl: () => { const p = []; put(p, G.rbox(0.5, 0.12, 0.5, 0.05), 0xff6fa8, 0, 0.06, 0); put(p, G.sph(0.19, 18, 12), 0xfdf6ff, 0, 0.3, 0); return p; },
      statue: () => { const p = []; put(p, G.rbox(0.36, 0.12, 0.36, 0.04), 0xa8754a, 0, 0.06, 0); put(p, G.cyl(0.1, 0.14, 0.32, 12), 0xffc93a, 0, 0.28, 0); put(p, G.sph(0.11, 14, 10), 0xffc93a, 0, 0.52, 0); return p; },
    };
    const mats = {};
    this.lootMeshes = LOOT_SPOTS.map((sp) => {
      const m = new THREE.Mesh(mergeGeometries(shapes[sp.kind]()), mats.toon || (mats.toon = addFade(new THREE.MeshToonMaterial({ vertexColors: true, gradientMap, emissive: 0x3a2a00 }))));
      m.position.set(sp.x, 0, sp.z);
      m.castShadow = true;
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex || (this.glowTex = glowTexture()), color: 0xffd23f, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
      glow.scale.set(1.3, 1.3, 1);
      glow.position.y = 0.35;
      m.add(glow);
      m.visible = false;
      this.scene.add(m);
      return m;
    });
    // ducks and smoke clouds come from small pools
    const dk = [];
    put(dk, G.sph(0.26, 16, 12), 0xffd23f, 0, 0.26, 0);
    put(dk, G.sph(0.17, 14, 10), 0xffd23f, 0, 0.55, 0.15);
    put(dk, G.cone(0.08, 0.18, 10), 0xff8a3d, 0, 0.53, 0.34, { rx: Math.PI / 2 });
    put(dk, G.sph(0.035, 8, 6), 0x241a36, 0.08, 0.6, 0.27); put(dk, G.sph(0.035, 8, 6), 0x241a36, -0.08, 0.6, 0.27);
    const duckGeo = mergeGeometries(dk);
    this.ducks = [0, 1].map(() => { const m = new THREE.Mesh(duckGeo, this.toonMat); m.castShadow = true; m.visible = false; this.scene.add(m); return m; });
    // golden ducks: the hidden collectibles (three a museum)
    const gk = [];
    put(gk, G.sph(0.26, 16, 12), 0xffc21a, 0, 0.26, 0);
    put(gk, G.sph(0.17, 14, 10), 0xffc21a, 0, 0.55, 0.15);
    put(gk, G.cone(0.08, 0.18, 10), 0xff7a1a, 0, 0.53, 0.34, { rx: Math.PI / 2 });
    put(gk, G.sph(0.035, 8, 6), 0x241a36, 0.08, 0.6, 0.27); put(gk, G.sph(0.035, 8, 6), 0x241a36, -0.08, 0.6, 0.27);
    const goldGeo = mergeGeometries(gk);
    this.goldDucks = [0, 1, 2].map(() => { const m = new THREE.Mesh(goldGeo, this.toonMat); m.castShadow = true; m.visible = false; m.scale.setScalar(1.25); this.scene.add(m); return m; });
    const puffGeo = new THREE.SphereGeometry(1, 14, 10);
    this.smokes = [0, 1].map(() => {
      const g = new THREE.Group();
      const mat = new THREE.MeshToonMaterial({ color: 0xb98cff, gradientMap, transparent: true, opacity: 0.8, depthWrite: false });
      for (let i = 0; i < 7; i++) {
        const b = new THREE.Mesh(puffGeo, mat);
        const a = (i / 7) * Math.PI * 2, r = i ? 1.3 : 0;
        b.position.set(Math.sin(a) * r, 0.9 + (i % 3) * 0.35, Math.cos(a) * r);
        b.userData.base = 0.9 + (i % 2) * 0.35;
        g.add(b);
      }
      g.userData.mat = mat;
      g.visible = false;
      this.scene.add(g);
      return g;
    });
  }
  // the heist's 6 loot pieces (the rest of the spots stay hidden)
  showLoot(loot) {
    const on = new Set(loot.filter((l) => !l.gone).map((l) => l.i));
    this.lootMeshes.forEach((m, i) => { m.visible = on.has(i); });
  }
  lootTaken(i) { if (this.lootMeshes[i]) this.lootMeshes[i].visible = false; }
  lootBack(loot) { this.showLoot(loot); }
  addDuck(x, z) {}
  addSmoke(x, z) {}
  drawGadgets(h) {
    const t = this.time;
    this.ducks.forEach((m, i) => {
      const d = h && h.ducks[i];
      m.visible = !!d;
      if (d) { m.position.set(d.x, Math.abs(Math.sin(t * 8)) * 0.12, d.z); m.rotation.y = t * 2; m.scale.setScalar(1 + Math.sin(t * 16) * 0.05); }
    });
    this.smokes.forEach((g, i) => {
      const m = h && h.smokes[i];
      g.visible = !!m;
      if (!m) return;
      g.position.set(m.x, 0, m.z);
      const k = m.r / 2.6;
      const life = m.t; // seconds left
      g.scale.setScalar(k * Math.min(1, (SMOKE.time - life) * 4 + 0.3));
      g.userData.mat.opacity = Math.min(0.82, life * 0.6);
      g.children.forEach((b, j) => { b.position.y = b.userData.base + Math.sin(t * 1.3 + j) * 0.15; b.scale.setScalar(1.15 + Math.sin(t * 0.9 + j * 1.7) * 0.12); });
    });
    this.goldDucks.forEach((m, i) => {
      const d = h && h.goldDucks && h.goldDucks[i];
      m.visible = !!d && !d.got;
      if (m.visible) {
        m.position.set(d.x, 0.1 + Math.abs(Math.sin(t * 3 + i)) * 0.15, d.z); m.rotation.y = t * 1.5 + i;
        if (Math.floor(t * 2.5 + i) !== Math.floor((t - 0.016) * 2.5 + i)) this.spark(d.x, 0.9, d.z, 0xffe36a, 2, 0.6, 0.6);
      }
    });
    if (h) this.lootMeshes.forEach((m, i) => { if (m.visible) { m.rotation.y = t * 1.2 + i; m.position.y = 0.05 + Math.sin(t * 2.4 + i) * 0.05; } });
  }

  // ---------- frame ----------
  resize(w, h) {
    this.width = w; this.height = h;
    const dpr = window.devicePixelRatio || 1;
    // the pixel budget caps big screens; renderScale then lowers the real
    // pixel count on any screen (it did nothing below 1920x1080 before)
    const ratio = Math.max(0.35, Math.min(dpr, Math.sqrt(this.pixelBudget / Math.max(1, w * h))) * Math.sqrt(this.renderScale));
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  setShadows(on) {
    if (this.shadows === on) return;
    this.shadows = on;
    this.sun.castShadow = on;
    this.renderer.shadowMap.enabled = on;
    this.scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
  }

  // Colour the gems and stands for a new heist.
  setHeist(h) {
    const spots = h ? h.gemSpots : GEM_SPOTS;
    this.gems.forEach((v, i) => {
      const sp = spots[i];
      v.stand.position.set(sp.sx, 0.5, sp.sz);
      v.gem.position.set(sp.sx, 1.42, sp.sz);
      v.num.position.set(sp.sx, 0.5, sp.sz + 0.47);
      const g = h ? h.gems[i] : null;
      v.stand.material.color.setHex(g ? g.stand.hex : 0xfdf6ff);
      v.mat.color.setHex(g ? g.color.hex : 0x7ff6ff);
      v.mat.emissive.setHex(new THREE.Color(g ? g.color.hex : 0x7ff6ff).multiplyScalar(0.35).getHex());
    });
    if (h) this.carried.material.color.setHex(h.gems[h.realGem].color.hex);
    const cam = h ? h.cam : GALLERY_CAM;
    this.camBody.position.set(cam.x, cam.y, cam.z);
    this.keypad.visible = !!(h && h.level.vaultHack);
    const clues = h ? h.clueSpots : CLUE_SPOTS;
    this.clueMarks.forEach((m, i) => { m.userData.home = clues[i]; m.position.set(clues[i].x, 2.4, clues[i].z - 0.6); });
    this.galleryClue.visible = !!(h && h.clueSpots[0] === GALLERY_CLUE);
    this.vaultClue.visible = !this.galleryClue.visible;
    this.setSky(h ? h.level.sky : 'sunset');
    this.showLoot(h ? h.loot : []);
    this.setSuspects(h ? h.suspects : []);
  }

  // Each heist has its own time of day. Only colours change: no extra lights or passes.
  setSky(kind) {
    if (this.skyKind === kind) return;
    this.skyKind = kind;
    const K = SKY_LOOKS[kind] || SKY_LOOKS.sunset;
    this.sky.material.color.setHex(K.tint);
    this.scene.background.setHex(K.fog);
    this.scene.fog.color.setHex(K.fog);
    this.hemi.color.setHex(K.hemi); this.hemi.groundColor.setHex(K.ground);
    this.hemi.intensity = K.hemiI;
    this.sun.color.setHex(K.sun); this.sun.intensity = K.sunI;
    this.hemiSky = this.hemi.color.clone();
    if (this.sunDisc) this.sunDisc.material.color.setHex(K.disc);
  }

  // ---------- fun moments (called by main on game events) ----------
  // a speech bubble over a staff member's head
  say(i, text, secs = 4) {
    const v = this.suspects && this.suspects[i];
    if (!v) return;
    if (v.bubble) { v.group.remove(v.bubble); v.bubble.material.map.dispose(); v.bubble.material.dispose(); }
    v.bubble = bubbleSprite(text); v.bubble.position.y = 3.05; v.group.add(v.bubble); v.bubbleT = secs; v.talkT = secs;
  }
  // a guard's silly reaction: 'spin' (it saw you), 'huh' (it lost you), 'yay' (it netted someone)
  guardFx(i, kind) { const v = this.guards[i]; if (!v) return; v.fx = kind; v.fxT = kind === 'spin' ? 0.5 : 1.6; }
  // the real gem floats up, spins and bursts into rainbow sparkles
  gemShow(i, x, z) { this.gemFx = { i, x, z, t: 0 }; }
  // the whole crew jumps for joy, or dances at the van
  cheer(secs = 1.2) { for (const v of this.chars) v.hop = secs; }
  dance(secs = 2.4) { for (const v of this.chars) v.dance = secs; }

  // The four museum suspects wait in the Lobby (drawn with the same character kit).
  setSuspects(list) {
    for (const v of this.suspects || []) { this.scene.remove(v.group); v.mesh.geometry.dispose(); v.outline.geometry.dispose(); }
    this.suspects = list.map((sp) => {
      const v = this.makeChar({ ...sp, skin: SUSPECT_SKIN[sp.i % SUSPECT_SKIN.length] });
      v.group.rotation.y = sp.heading;
      v.heading = sp.heading;
      v.tag.visible = true;
      return v;
    });
  }

  // Two people only the ending needs: Director Opal and Professor Sprinkle.
  setGuests(list) {
    for (const v of this.guests || []) { this.scene.remove(v.group); v.mesh.geometry.dispose(); v.outline.geometry.dispose(); }
    this.guests = list.map((c) => { const v = this.makeChar(c); v.group.position.set(c.x, 0, c.z); v.group.rotation.y = c.heading; v.tag.visible = false; return v; });
  }
  // someone talks in a cutscene: the head nods and a hand waves about
  talk(v, secs) { if (v) v.talkT = secs; }
  talkPose(v, dt) {
    if (!(v.talkT > 0)) return;
    v.talkT -= dt;
    if (this.reducedMotion) return;
    const t = this.time, b = v.bones;
    b.head.rotation.x = Math.sin(t * 20) * 0.07;
    b.armR.rotation.set(-1.2 + Math.sin(t * 8) * 0.4, 0, -0.3);
  }

  // h: the Heist (or null on the title), opts: {marks}
  draw(h, dt, opts = {}) {
    this.time += dt;
    const t = this.time;
    if (h) this.drawCrew(h, dt, opts);
    this.drawGadgets(h);
    this.gems.forEach((v, i) => {
      if (this.gemFx && this.gemFx.i === i) return;
      const gone = h ? h.gems[i].gone : false;
      v.gem.visible = !gone;
      v.gem.rotation.y = t * 0.9 + i;
      v.gem.position.y = 1.42 + Math.sin(t * 1.7 + i) * 0.07;
    });
    for (const d of DOORS) this.doors[d.id].visible = !h || !h.doors[d.id];
    this.lasers.visible = !h || h.lasersOn;
    if (this.lasers.visible) this.lasers.material.opacity = 0.65 + Math.sin(t * 9) * 0.25;
    this.camCone.visible = !this.keyArt && (!h || h.cameraOn);
    if (this.camCone.visible) {
      // the cone points where the game's camera looks (it sweeps in heists 3-5)
      const cam = h ? h.cam : GALLERY_CAM;
      const a = h ? h.camAngle() : Math.PI + Math.sin(t * 0.7) * 0.3;
      const sweep = !!(h && h.level.sweep);
      const yaw = sweep ? a : Math.PI + Math.sin(t * 0.7) * 0.25;
      this.camCone.position.set(cam.x + Math.sin(yaw) * 4.0, 1.9, cam.z + Math.cos(yaw) * 4.0);
      this.camCone.rotation.set(0, 0, 0);
      this.camCone.rotateY(yaw);
      this.camCone.rotateX(-Math.PI / 2 - 0.18);
      this.camBody.rotation.y = yaw - Math.PI;
      this.camCone.material.color.setHex(sweep ? 0xff3a50 : 0xff5a6a);
      this.camCone.material.opacity = (sweep ? 0.17 : 0.1) + Math.sin(t * 3) * 0.03;
    }
    this.clueMarks.forEach((m, i) => { m.visible = !this.keyArt && !!h && !h.found[i]; m.position.y = 2.4 + Math.sin(t * 3 + i) * 0.15; });
    // suspects: a gentle idle bob, and they turn to face a kid who comes close
    if (this.suspects) this.suspects.forEach((v, i) => {
      const sp = h && h.suspects[i];
      if (!sp) return;
      const b = v.bones;
      let face = sp.heading;
      if (h) { const p = h.player; if (Math.hypot(p.x - sp.x, p.z - sp.z) < 3) face = Math.atan2(p.x - sp.x, p.z - sp.z); }
      const d = Math.atan2(Math.sin(face - v.heading), Math.cos(face - v.heading));
      v.heading += d * Math.min(1, dt * 6);
      v.group.rotation.y = v.heading;
      b.root.position.y = this.reducedMotion ? 0 : Math.abs(Math.sin(t * 1.6 + i)) * 0.03;
      b.head.rotation.z = this.reducedMotion ? 0 : Math.sin(t * 0.9 + i * 2) * 0.06;
      b.armL.rotation.x = Math.sin(t * 1.2 + i) * 0.08; b.armR.rotation.x = -b.armL.rotation.x;
      v.blink -= dt;
      b.eyes.scale.y = v.blink < 0.12 ? 0.15 : 1;
      if (v.blink < 0) v.blink = 2.5 + ((i * 1.7) % 2);
      v.tag.visible = !this.keyArt && !!h && Math.hypot(h.player.x - sp.x, h.player.z - sp.z) < 9 && !(v.bubbleT > 0);
      if (v.bubble) {
        v.bubbleT -= dt;
        v.bubble.visible = v.bubbleT > 0;
        const pop = Math.min(1, (4 - v.bubbleT) * 6);
        v.bubble.scale.set(2.6 * pop, 1.52 * pop, 1);
      }
      if (v.talkT > 0) { v.talkT -= dt; if (!this.reducedMotion) { b.head.rotation.x = Math.sin(t * 22) * 0.08; b.armR.rotation.set(-1.2 + Math.sin(t * 9) * 0.4, 0, -0.3); } }
    });
    if (this.guests) this.guests.forEach((v, i) => {
      const b = v.bones;
      b.head.rotation.set(0, 0, this.reducedMotion ? 0 : Math.sin(t * 0.9 + i * 2) * 0.05);
      b.armL.rotation.x = Math.sin(t * 1.2 + i) * 0.08; b.armR.rotation.set(-b.armL.rotation.x, 0, 0);
      v.blink -= dt; b.eyes.scale.y = v.blink < 0.12 ? 0.15 : 1; if (v.blink < 0) v.blink = 2.4 + i;
      this.talkPose(v, dt);
    });
    // the real-gem moment
    if (this.gemFx) {
      const f = this.gemFx; f.t += dt;
      const gv = this.gems[f.i];
      if (gv) {
        gv.gem.visible = f.t < 1.6;
        const k = Math.min(1, f.t / 0.9);
        gv.gem.position.y = 1.42 + k * 1.6;
        gv.gem.rotation.y += dt * (6 + 14 * (1 - k));
        gv.gem.scale.setScalar(Math.max(0.01, 1 + k * 0.8 - Math.max(0, f.t - 1.3) * 3));
        if (Math.floor(f.t * 12) !== Math.floor((f.t - dt) * 12)) {
          const cols = [0xff4b5c, 0xffd23f, 0x3cd070, 0x3d8bff, 0xb98cff];
          this.spark(f.x, 1.42 + k * 1.6, f.z, cols[Math.floor(f.t * 12) % cols.length], 10, 3.2, 1.1);
        }
      }
      if (f.t > 1.6) { if (gv) gv.gem.scale.setScalar(1); this.gemFx = null; }
    }
    // guards on alert after a fake gem: red lights
    const alarm = h && h.alertT > 0;
    this.beacons.visible = !!alarm;
    if (alarm) {
      const p = (Math.sin(t * 8) + 1) / 2;
      this.hemi.color.copy(this.hemiSky).lerp(new THREE.Color(0xff5060), 0.2 + p * 0.25);
    } else this.hemi.color.copy(this.hemiSky);
    this.vanBeam.visible = !!(h && h.carrier);
    if (this.vanBeam.visible) this.vanBeam.material.opacity = 0.2 + Math.sin(t * 5) * 0.08;
    const marks = opts.marks || [];
    this.markers.forEach((m, i) => {
      const tk = marks[i];
      m.visible = !!tk;
      if (tk) m.position.set(tk.x, 2.6 + Math.sin(t * 3 + i) * 0.18, tk.z);
    });
    this.drawTrail(opts.trail, t);
    this.updateFx(dt);
    this.updateCamera(h, dt, opts);
    this.renderer.render(this.scene, this.camera);
  }

  // Arrows every 1.2 m along the path (skipping the first metre under your
  // feet), pointing the way, with a soft wave running toward the goal.
  drawTrail(pts, t) {
    const tr = this.trail;
    let n = 0;
    if (pts && pts.length > 1) {
      const step = 1.5;
      let carry = 1.6;
      for (let i = 1; i < pts.length && n < this.trailMax; i++) {
        const a = pts[i - 1], b = pts[i];
        const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
        if (len < 1e-3) continue;
        const yaw = Math.atan2(dx, dz);
        let d = carry;
        while (d <= len && n < this.trailMax) {
          const wave = this.reducedMotion ? 1 : 0.8 + 0.28 * Math.max(0, Math.sin(t * 5 - n * 0.7));
          this.trailP.set(a.x + (dx * d) / len, 0.06, a.z + (dz * d) / len);
          this.trailQ.setFromAxisAngle(this.trailUp, yaw);
          this.trailS.set(wave, 1, wave);
          tr.setMatrixAt(n++, this.trailM.compose(this.trailP, this.trailQ, this.trailS));
          d += step;
        }
        carry = d - len;
      }
    }
    tr.count = n;
    tr.visible = n > 0 && !this.keyArt;
    if (n) tr.instanceMatrix.needsUpdate = true;
  }

  drawCrew(h, dt, opts) {
    h.chars.forEach((c, i) => {
      const v = this.chars[i];
      if (!v) return;
      const g = v.group;
      g.visible = !opts.hideCrew;
      if (!g.visible) return;
      g.position.set(c.x, 0, c.z);
      const diff = Math.atan2(Math.sin(c.heading - v.heading), Math.cos(c.heading - v.heading));
      const turn = diff * Math.min(1, dt * 16);
      v.heading += turn;
      g.rotation.y = v.heading;
      const b = v.bones;
      const reduce = this.reducedMotion;
      // walk amount blends smoothly with real speed, so starting, stopping and
      // slowing down never snap the legs between two poses
      const want = c.moving ? Math.min(1, (c.speed ?? 5) / 5) : 0;
      v.walk = (v.walk || 0) + (want - (v.walk || 0)) * Math.min(1, dt * 14);
      const w = v.walk;
      // lean into the turn and forward with speed (none with reduce motion)
      const turnRate = dt > 0 ? turn / dt : 0;
      v.lean = (v.lean || 0) + ((reduce ? 0 : THREE.MathUtils.clamp(-turnRate * 0.035 * w, -0.16, 0.16)) - (v.lean || 0)) * Math.min(1, dt * 10);
      if (v.work > 0 && w < 0.3) {
        v.phase += dt * 14;
        b.legL.rotation.x = b.legR.rotation.x = 0;
        b.armL.rotation.set(-1.3 + Math.sin(v.phase) * 0.25, 0, 0.2);
        b.armR.rotation.set(-1.3 - Math.sin(v.phase) * 0.25, 0, -0.2);
        b.root.position.y = 0; b.root.rotation.set(0, 0, 0);
        b.head.rotation.x = 0.25;
      } else {
        v.phase += dt * (c.small ? 14 : 11) * Math.max(0.45, w);
        v.idle = (v.idle || 0) + dt * 2;
        const sn = Math.sin(v.phase), id = Math.sin(v.idle);
        const wave = v.wave > 0 && w < 0.5 ? Math.sin(this.time * 14) : 0;
        b.legL.rotation.x = sn * 0.75 * w; b.legR.rotation.x = -sn * 0.75 * w;
        const carryL = c.carrying ? -2.7 : 0, carryR = c.carrying ? -2.6 : 0;
        b.armL.rotation.set(c.carrying ? carryL : -sn * 0.8 * w, 0, 0.12 + id * 0.04 * (1 - w));
        b.armR.rotation.set(wave ? -2.6 : c.carrying ? carryR : sn * 0.8 * w, 0, wave ? -0.4 + wave * 0.3 : -0.12 - id * 0.04 * (1 - w));
        b.root.position.y = Math.abs(Math.cos(v.phase)) * 0.08 * w + (reduce ? 0 : id * 0.02 * (1 - w));
        b.root.rotation.set(0.1 * w, 0, v.lean);
        b.head.rotation.x = 0; b.head.rotation.z = sn * 0.05 * w - v.lean * 0.5;
      }
      this.talkPose(v, dt);
      // jump for joy, dance at the van
      if (v.hop > 0) {
        v.hop -= dt;
        b.root.position.y += reduce ? 0 : Math.abs(Math.sin(v.hop * Math.PI * 2.5)) * 0.55;
        b.armL.rotation.set(-2.8, 0, 0.3); b.armR.rotation.set(-2.8, 0, -0.3);
      }
      if (v.dance > 0) {
        v.dance -= dt;
        const dp = this.time * 9 + i * 1.3;
        b.root.position.y += reduce ? 0 : Math.abs(Math.sin(dp)) * 0.35;
        b.root.rotation.z = Math.sin(dp) * 0.25;
        b.armL.rotation.set(-2.6 + Math.sin(dp) * 0.6, 0, 0.5); b.armR.rotation.set(-2.6 - Math.sin(dp) * 0.6, 0, -0.5);
        b.legL.rotation.x = Math.sin(dp) * 0.5; b.legR.rotation.x = -Math.sin(dp) * 0.5;
        if (!reduce) g.rotation.y = v.heading + Math.sin(this.time * 2.2 + i) * 0.9;
      }
      // squash and stretch: stretch on a dash, squash when stopping fast
      const dashing = i === h.active && h.dashT > 0;
      if (dashing && !v.wasDash) v.sqV = (v.sqV || 0) - 4;
      if (v.wasMoving && !c.moving && (v.walk || 0) > 0.6) v.sqV = (v.sqV || 0) + 3.2;
      v.wasDash = dashing; v.wasMoving = c.moving;
      v.sq = (v.sq || 0) + (v.sqV || 0) * dt;
      v.sqV = ((v.sqV || 0) - v.sq * 220 * dt) * Math.max(0, 1 - 12 * dt);
      const sq = reduce ? 0 : THREE.MathUtils.clamp(v.sq, -0.22, 0.22);
      const base = c.small ? 0.74 : 1;
      g.scale.set(base * (1 + sq * 0.6), base * (1 - sq), base * (1 + sq * 0.6));
      // little dust puffs at the feet when running
      if (w > 0.7 && !reduce) {
        const st = Math.floor(v.phase / Math.PI);
        if (st !== v.stepN) { v.stepN = st; this.spark(c.x, 0.12, c.z, 0x8a7a6a, 2, 0.6, 0.35); }
      }
      v.wave = Math.max(0, v.wave - dt);
      v.work = Math.max(0, (v.work || 0) - dt);
      v.blink -= dt;
      const closed = v.blink < 0.12 && v.blink > 0;
      if (v.blink <= 0) v.blink = 2 + Math.random() * 3.5;
      b.eyes.scale.y = closed ? 0.1 : 1;
      v.tag.visible = !this.keyArt && !opts.noTags && (i !== h.active || !!opts.showYou);
      if (c.carrying) {
        const s = c.small ? 0.74 : 1;
        this.carried.position.set(c.x, 2.35 * s + 0.35 + Math.sin(this.time * 4) * 0.06, c.z);
        this.carried.rotation.y = this.time * 2;
      }
    });
    this.carried.visible = !!h.carrier && !opts.hideCrew;
    if (this.nets) h.chars.forEach((c, i) => {
      const n = this.nets[i]; const on = c.nabbed > 0 && !opts.hideCrew;
      n.visible = on;
      if (!on) return;
      n.position.set(c.x, 0, c.z);
      // the ring shrinks as the net timer runs out; it fills green while you free them
      const left = Math.max(0.02, c.nabbed / 8), fr = (c.freeT || 0) / 1.5;
      n.userData.ring.geometry.dispose();
      n.userData.ring.geometry = new THREE.RingGeometry(1.05, 1.25, 40, 1, 0, Math.PI * 2 * (fr > 0 ? fr : left));
      n.userData.ring.material.color.setHex(fr > 0 ? 0x5cff8a : 0xffd23f);
      n.userData.help.position.y = 2.6 + (this.reducedMotion ? 0 : Math.sin(this.time * 6) * 0.1);
    });
    const me = h.chars[h.active];
    this.ring.visible = !this.keyArt && !opts.hideCrew && !opts.showYou;
    this.ring.position.set(me.x, 0.03, me.z);
    this.ring.material.opacity = 0.55 + Math.sin(this.time * 5) * 0.25;
    h.guards.forEach((gd, i) => {
      const v = this.guards[i];
      if (!v) return;
      v.group.position.set(gd.x, Math.sin(this.time * 4 + i) * 0.05, gd.z);
      v.group.rotation.y = gd.heading;
      const chasing = gd.state === 'chase';
      const alert = h.alertT > 0;
      v.eye.material.color.setHex(chasing ? 0xff3048 : 0x3fe0ff);
      v.siren.material.color.setHex(chasing || alert ? (Math.sin(this.time * 14) > 0 ? 0xff3048 : 0x3d8bff) : 0x3fe0ff);
      v.cone.material.color.setHex(chasing ? 0xff6a6a : alert ? 0xffb070 : 0xfff2a0);
      // the stare: the light turns from yellow to red as the guard makes up its mind
      if (gd.state === 'notice' && gd.stare > 0) v.cone.material.color.lerp(STARE_RED, Math.min(1, gd.stare));
      const k = h.sight();
      v.cone.scale.set(k / 6.5, k / 6.5, k / 6.5);
      v.cone.position.z = 3.35 * (k / 6.5);
      v.alert.visible = (gd.alert > 0 || chasing) && gd.state !== 'investigate';
      // "?" over a guard checking a duck, or slowing down to look behind it (the warning)
      v.ask.visible = gd.state === 'investigate' || (gd.state === 'search' && !(v.fx === 'huh' && v.fxT > 0)) || (gd.lookT !== undefined && gd.lookT < 0.75);
      // "?!": it has just seen you and is staring; get out of its light now
      v.huh.visible = gd.state === 'notice';
      if (v.huh.visible) { const k = 1.1 + Math.min(1, gd.stare || 0) * 0.8 + (this.reducedMotion ? 0 : Math.sin(this.time * 18) * 0.15); v.huh.scale.set(k, k, 1); }
      if (gd.state === 'notice') v.alert.visible = false;
      if (v.ask.visible) v.ask.position.y = 2.6 + Math.sin(this.time * 6) * 0.12;
      if (v.alert.visible) v.alert.position.y = 2.6 + Math.sin(this.time * 10) * 0.1;
      // silly reactions
      v.lost.visible = v.fx === 'huh' && v.fxT > 0;
      v.yay.visible = v.fx === 'yay' && v.fxT > 0;
      v.body.rotation.set(0, 0, 0);
      if (v.fxT > 0) {
        v.fxT -= dt;
        const r = this.reducedMotion;
        if (v.fx === 'spin' && !r) v.group.rotation.y = gd.heading + (1 - v.fxT / 0.5) * Math.PI * 2;
        if (v.fx === 'huh') { v.body.rotation.z = r ? 0.15 : Math.sin(this.time * 5) * 0.25; v.lost.position.y = 2.7 + Math.sin(this.time * 4) * 0.08; }
        if (v.fx === 'yay' && !r) { v.body.rotation.z = Math.sin(this.time * 16) * 0.2; v.group.position.y += Math.abs(Math.sin(this.time * 12)) * 0.25; }
        if (v.fx === 'spin' || v.fx === 'yay') { v.alert.visible = false; v.huh.visible = v.fx === 'spin'; }
      }
    });
  }

  updateCamera(h, dt, opts) {
    const want = new THREE.Vector3(), look = new THREE.Vector3();
    let fov = 55, rate = 6;
    const mode = this.cut ? 'cut' : this.camMode;
    const player = h && h.chars[opts.focus ?? h.active];
    if (mode === 'cut') {
      want.copy(this.cut.pos); look.copy(this.cut.look); fov = this.cut.fov || 50; rate = this.cut.rate || 2.2;
    } else if (mode === 'chase' && player) {
      const d = 7.2, pitch = 0.5;
      want.set(player.x + Math.sin(this.yaw) * d * Math.cos(pitch), 1.2 + d * Math.sin(pitch), player.z + Math.cos(this.yaw) * d * Math.cos(pitch));
      // look a little ahead of where you are walking, so you see what is coming
      const la = this.lookAhead || (this.lookAhead = new THREE.Vector2());
      const ax = this.reducedMotion ? 0 : (player.vx || 0) * 0.22, az = this.reducedMotion ? 0 : (player.vz || 0) * 0.22;
      la.x += (ax - la.x) * Math.min(1, dt * 3); la.y += (az - la.y) * Math.min(1, dt * 3);
      want.x += la.x * 0.6; want.z += la.y * 0.6;
      look.set(player.x - Math.sin(this.yaw) * 1.6 + la.x, 1.3, player.z - Math.cos(this.yaw) * 1.6 + la.y);
      rate = 9;
    } else {
      const a = this.time * 0.05;
      want.set(GW / 2 + Math.sin(a) * 46 * S, 30 * S, GH / 2 + Math.cos(a) * 46 * S); look.set(GW / 2, 0, GH / 2 - 1); fov = 50; rate = 2;
    }
    const k = this.camSnap || this.reducedMotion && mode !== 'chase' ? 1 : 1 - Math.exp(-dt * rate);
    // long trips glide slower, like a camera crane
    const far = this.camPos.distanceTo(want) > 12 && !this.camSnap ? 0.35 : 1;
    this.camPos.lerp(want, Math.min(1, k * far));
    this.camLook.lerp(look, Math.min(1, k * far));
    this.camSnap = false;
    this.camera.fov += (fov - this.camera.fov) * Math.min(1, dt * 4);
    this.camera.updateProjectionMatrix();
    this.shake = Math.max(0, this.shake - dt * 1.6);
    const s = this.reducedMotion ? 0 : this.shake * this.shake * 0.3;
    this.camera.position.set(this.camPos.x + s * Math.sin(this.time * 41), this.camPos.y + s * Math.sin(this.time * 33 + 1), this.camPos.z);
    this.camera.lookAt(this.camLook);
    // dissolve walls between camera and you
    fadeU.uFadeOn.value = mode === 'chase' && player ? 1 : 0;
    if (player) { fadeU.uFadeA.value.copy(this.camera.position); fadeU.uFadeB.value.set(player.x, 1.2, player.z); }
    // sun shadow follows the view, snapped to whole texels so it does not crawl
    const tx = Math.round(this.camLook.x), tz = Math.round(this.camLook.z);
    this.sun.target.position.set(tx, 0, tz);
    this.sun.position.set(tx - 26, 34, tz + 20);
    this.sky.position.copy(this.camera.position);
    for (const sg of this.roomSigns) {
      const d = this.camera.position.distanceTo(sg.position);
      const o = THREE.MathUtils.clamp((d - 11) / 7, 0, 1);
      sg.material.opacity = o;
      sg.visible = o > 0.02;
    }
  }

  addShake(a) { this.shake = Math.min(1, this.shake + a); }

  // Draw everything once before play so no shader is built mid-game.
  warm(h) {
    const hidden = [];
    this.scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } });
    const on = fadeU.uFadeOn.value;
    this.renderer.compile(this.scene, this.camera);
    this.renderer.render(this.scene, this.camera);
    for (const o of hidden) o.visible = false;
    fadeU.uFadeOn.value = on;
  }
}

function makeOutlineMat() {
  const m = new THREE.MeshBasicMaterial({ color: 0x241a3e, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normal * 0.035;');
  };
  m.customProgramCacheKey = () => 'outline';
  return m;
}

// Four original paintings drawn in code.
function paintAtlas(x) {
  const W = 128, H = 256;
  const frame = (i, bg) => { x.fillStyle = '#c89b3c'; x.fillRect(i * W, 0, W, H); x.fillStyle = bg; x.fillRect(i * W + 10, 10, W - 20, H - 20); };
  // 0: sunset over hills
  frame(0, '#ffb07a');
  x.fillStyle = '#ffe08a'; x.beginPath(); x.arc(64, 110, 34, 0, 7); x.fill();
  x.fillStyle = '#7a5ad8'; x.beginPath(); x.moveTo(10, 200); x.quadraticCurveTo(50, 120, 118, 190); x.lineTo(118, 246); x.lineTo(10, 246); x.fill();
  x.fillStyle = '#4fc46a'; x.beginPath(); x.moveTo(10, 230); x.quadraticCurveTo(70, 170, 118, 220); x.lineTo(118, 246); x.lineTo(10, 246); x.fill();
  // 1: bold shapes
  frame(1, '#fff6e8');
  x.fillStyle = '#ff4b4b'; x.fillRect(W + 24, 30, 50, 80);
  x.fillStyle = '#3d8bff'; x.beginPath(); x.arc(W + 80, 150, 30, 0, 7); x.fill();
  x.fillStyle = '#ffd23f'; x.beginPath(); x.moveTo(W + 20, 230); x.lineTo(W + 70, 170); x.lineTo(W + 110, 230); x.fill();
  // 2: a smiling cat
  frame(2, '#9fd8ff');
  x.fillStyle = '#ff9a3c'; x.beginPath(); x.arc(2 * W + 64, 140, 40, 0, 7); x.fill();
  x.beginPath(); x.moveTo(2 * W + 30, 115); x.lineTo(2 * W + 38, 80); x.lineTo(2 * W + 58, 105); x.fill();
  x.beginPath(); x.moveTo(2 * W + 98, 115); x.lineTo(2 * W + 90, 80); x.lineTo(2 * W + 70, 105); x.fill();
  x.fillStyle = '#231d38'; x.beginPath(); x.arc(2 * W + 50, 135, 5, 0, 7); x.arc(2 * W + 78, 135, 5, 0, 7); x.fill();
  x.strokeStyle = '#231d38'; x.lineWidth = 3; x.beginPath(); x.arc(2 * W + 64, 150, 12, 0.2, Math.PI - 0.2); x.stroke();
  // 3: the heist blueprint
  frame(3, '#2f6fd8');
  x.strokeStyle = '#d8ecff'; x.lineWidth = 3;
  x.strokeRect(3 * W + 22, 30, 84, 70); x.strokeRect(3 * W + 22, 110, 40, 60); x.strokeRect(3 * W + 66, 110, 40, 60);
  x.beginPath(); x.moveTo(3 * W + 22, 200); x.lineTo(3 * W + 106, 200); x.stroke();
  x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(3 * W + 64, 65, 9, 0, 7); x.fill();
  x.font = 'bold 18px sans-serif'; x.fillStyle = '#d8ecff'; x.fillText('X', 3 * W + 58, 232);
}
