// A photographer's studio for faces: the game's own people and materials, plain light, nothing else. Used by tools/heads.mjs, not part of the game.
import * as T from 'three/webgpu';
import { Person, VIEW, loadPerson } from './people.js';
import { U, loadLayers, makeTable, shareMemory } from './surface.js';
import { ModelFile } from './load.js';
import { Memory } from './memory.js';
import { SHADOW_LAYER } from './world.js';
import { GLINT } from './skin.js';
import { loadMoves } from './motion.js';
const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return new Uint8Array(await r.arrayBuffer()); };
/** key, fill, rim: [direction from the face (x toward the lens, y up, z to the right), strength, colour]; sky and ground: the light from everywhere else */
const LIGHTS = {
  studio: { key: [[.8, .75, -.55], 2.6, 0xfff6ea], fill: [[.9, .1, .9], .75, 0xeaf1ff], rim: [[-.9, .9, .5], 1.6, 0xffffff], sky: [.62, .65, .70], ground: [.26, .25, .24], back: 0x6d7277 },
  day: { key: [[.45, .75, -.70], 3.4, 0xfff0dc], fill: [[.9, .1, .9], .35, 0xdce8ff], rim: [[-.9, .6, .6], .8, 0xffffff], sky: [.55, .66, .84], ground: [.20, .19, .17], back: 0x9fb0c2 },
  night: { key: [[.7, .55, .75], 1.7, 0xffc78e], fill: [[.8, .2, -.9], .30, 0x7c9cff], rim: [[-.8, .7, -.7], 2.0, 0x9db8ff], sky: [.045, .055, .085], ground: [.030, .024, .020], back: 0x0c0e14 },
};
const canvas = document.querySelector('canvas'), people = {};
let r, scene, cam, lamps, envs = {};
function env(name) {
  if (envs[name]) return envs[name]; const L = LIGHTS[name], s = new T.Scene(), w = 32, h = 16, d = new Float32Array(w * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const up = j / (h - 1) * 2 - 1, k = Math.min(1, Math.max(0, up * 1.6 + .5)), a = (i / w) * Math.PI * 2, box = up > .15 && up < .8 && Math.cos(a - 2.2) > .93 ? 5 : 1, o = (j * w + i) * 4; for (let c = 0; c < 3; c++) d[o + c] = (L.ground[c] * (1 - k) + L.sky[c] * k) * box; d[o + 3] = 1; }
  const t = new T.DataTexture(d, w, h, T.RGBAFormat, T.FloatType); t.mapping = T.EquirectangularReflectionMapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; s.background = t; return envs[name] = new T.PMREMGenerator(r).fromScene(s).texture;
}
window.ready = (async () => {
  r = new T.WebGPURenderer({ canvas, antialias: true, forceWebGL: true, preserveDrawingBuffer: true }); await r.init(); r.toneMapping = T.AgXToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const w = (await ModelFile.open(await get('assets/city_far.bin').catch(() => get('assets/city.bin')))).info.world ?? (await ModelFile.open(await get('assets/city.bin'))).info.world; makeTable(w.materials, w.layers); await loadLayers(['assets/surfaces_C_s.webp', 'assets/surfaces_N_s.webp'], w.layers.length + 1, 512, r); const m = new Memory(w.rooms); m.all = 1; shareMemory(m, 0); U.indoor.value = 1;
  scene = new T.Scene(); cam = new T.PerspectiveCamera(20, 1, .05, 50); lamps = ['key', 'fill', 'rim'].map((n) => { const l = new T.DirectionalLight(0xffffff, 1); if (n === 'key') { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.camera.layers.set(SHADOW_LAYER); Object.assign(l.shadow.camera, { left: -.45, right: .45, top: .45, bottom: -.45, near: .1, far: 6 }); l.shadow.bias = -.0006; l.shadow.normalBias = .004; l.shadow.radius = 3; } scene.add(l, l.target); return l; }); await loadMoves(get); return true;
})();
/** turn: how far the head is turned from the lens; face: shapes; size: metres across the picture; look: [side, up] of the eyes; up: raises the camera's aim; lamp and sky: turn key, fill, rim or the sky down to see which one makes a mark */
window.shoot = async ({ who, turn = 0, face = {}, light = 'studio', size = .34, up = 0, look = [0, 0], side = 0, quality = 'high', tilt = 0, only = null, lamp = [1, 1, 1], sky = 1 }) => {
  if (!people[who]) { await loadPerson(who, get, quality === 'low'); if (who === 'MICAHC' && !people.MICAH) await loadPerson('MICAH', get, false); people[who] = new Person(who, scene, 3); }
  const L = LIGHTS[light], o = people[who]; for (const q of Object.values(people)) q.visible = q === o; scene.background = new T.Color(L.back); scene.environment = env(light); scene.environmentIntensity = sky; GLINT.value = .5; r.setSize(innerWidth, innerHeight, false);
  VIEW.p.set(1, o.h, 0); VIEW.k = 1; o.yaw = 0; o.filmed = true; if (o.cape) o.cape.update = () => {}; o.position.set(0, 0, 0); o.pose.turn[1] = o.want.turn[1] = turn; o.group.updateMatrixWorld(true); o.act = () => {}; o.clock = 0; o.update(1 / 60, true); o.detail();
  const w = { ...face }; o.lips(w); for (const [m, keys] of o.faces) for (let i = 0; i < keys.length; i++) m.morphTargetInfluences[i] = w[keys[i]] ?? 0;
  for (const s of 'LR') o.B['eye' + s].quaternion.copy(o.B.head.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, look[0], look[1], 'YXZ')));
  o.group.updateMatrixWorld(true); const e = o.headAt.clone(); e.y += up - .012; const dist = 1.5, a = new T.Vector3(e.x + dist, e.y + tilt, e.z + side); cam.position.copy(a); cam.fov = 2 * Math.atan(size / 2 / dist) * 180 / Math.PI; cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.lookAt(e); cam.updateMatrixWorld(true);
  ['key', 'fill', 'rim'].forEach((n, i) => { const [d, k, c] = L[n]; lamps[i].position.copy(e).add(new T.Vector3(...d).normalize().multiplyScalar(3)); lamps[i].target.position.copy(e); lamps[i].intensity = k * lamp[i]; lamps[i].color.set(c); });
  if (only) o.group.traverse((m) => { if (m.isMesh) m.visible = only.includes(m.name); });
  r.render(scene, cam); await new Promise((f) => setTimeout(f, 30)); r.render(scene, cam); return o.faces.map(([m, k]) => [m.name, k.length]);
};
