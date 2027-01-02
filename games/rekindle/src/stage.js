// The stage: renderer, sun and moon, sky, city and camera effects. Story and play happen on top of it.
import { loadMoves } from './motion.js';
import * as T from 'three/webgpu';
import { uniform } from 'three/tsl';
import { ModelFile } from './load.js';
import { U, loadLayers, makeTable, shareMemory } from './surface.js';
import { Memory } from './memory.js';
import { HORIZON, Island } from './island.js';
import { World, SHADOW_LAYER } from './world.js';
import { CAST, VIEW, loadPerson } from './people.js';
import { MOON, SUN, makeEnv, makeSky } from './sky.js';
import { Clouds } from './clouds.js';
import { Pace } from './guard.js';
import { GLOW, LOOK, Post, RAYS } from './post.js';
import { LITE, LitePost, shareLamps } from './lite.js';

export const QUALITY = {
  // For a computer with no graphics card, or one whose graphics crashed: light models, no shadows, one pass (lite.js). Everything you can do is the same.
  safe: { name: 'safe', lite: true, tex: 256, lamps: 4, shadows: 0, sun: 1024, ao: 0, wake: 0, ssr: false, traa: false, dof: false, glow: 4, airScale: .4, rays: 0, speed: false, detail: .5, most: 640 * 360 },
  low: { name: 'low', tex: 512, lamps: 3, shadows: 1, sun: 1024, ao: 0, wake: 0, ssr: false, traa: false, dof: true, glow: 4, airScale: .4, rays: 0, speed: false, detail: .5, most: 1280 * 720 },
  medium: { name: 'medium', tex: 512, lamps: 5, shadows: 2, sun: 2048, ao: 10, wake: 2, ssr: true, traa: false, dof: true, glow: 6, airScale: .5, rays: 24, speed: true, detail: 1, most: 1600 * 900 },
  high: { name: 'high', tex: 1024, lamps: 8, shadows: 2, sun: 4096, ao: 16, wake: 3, ssr: true, traa: true, dof: true, glow: 6, airScale: .5, rays: 40, speed: true, detail: 1.6, most: 2560 * 1440 },
};
const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return new Uint8Array(await r.arrayBuffer()); };

/** What a scrim makes of the evening sun on a face: warm, not orange. */
const PALE = new T.Color(1, .80, .62);
export class Stage {
  static async open(canvas, { quality = 'medium', forceWebGL = false, tablet = false, onLoad = () => {}, onLost = () => {} } = {}) {
    const s = new Stage(), q = s.quality = { ...(QUALITY[quality] ?? QUALITY.medium) }, lite = LITE.on = !!q.lite, small3 = lite || quality === 'low'; let done = 0; const tick = (x) => { onLoad(++done / 8); return x; };
    s.renderer = new T.WebGPURenderer({ canvas, antialias: false, forceWebGL, powerPreference: 'high-performance' }); s.renderer.onDeviceLost = (e) => { console.warn('The graphics stopped:', e?.message ?? e); s.renderer._isDeviceLost = true; onLost(); }; await s.renderer.init(); s.gl = s.renderer.backend.gl ?? null; s.pace = new Pace(s.gl); tick();
    s.webgpu = !!s.renderer.backend.isWebGPUBackend;
    s.renderer.shadowMap.enabled = !lite; s.renderer.shadowMap.type = T.PCFShadowMap; s.renderer.toneMapping = T.NoToneMapping;
    const [near, far, solid] = await Promise.all([...[lite ? 'city_lite' : 'city', lite ? 'city_lite_far' : 'city_far', 'solid'].map((n) => get(`assets/${n}.bin`).then((b) => ModelFile.open(b)).then(tick)), Promise.all(CAST.map((w, i) => loadPerson(w, get, small3, !small3 || tablet && !lite && i < 3))).then(tick), loadMoves(get)]);
    const w = near.info.world, small = q.tex < 1024 ? '_s' : ''; s.info = w; s.near = near;
    makeTable(w.materials, w.layers); await loadLayers([`assets/surfaces_C${small}.webp`, `assets/surfaces_N${small}.webp`], w.layers.length + 1, q.tex, s.renderer); tick();
    s.scene = new T.Scene(); s.camera = new T.PerspectiveCamera(60, 16 / 9, .05, 9500);
    s.memory = new Memory(w.rooms); s.world = new World(s.scene, near, far, solid, q); await s.world.open(); s.island = await Island.open(get, s.scene, q); tick();
    s.clouds = await Clouds.open(get); s.scene.add(s.sky = makeSky()); s.light(); s.post = lite ? new LitePost(s.renderer, s.scene, s.camera) : await Post.open(s.renderer, s.scene, s.camera, s.key, q); s.time = 0; s.setDusk(0); tick();
    if (lite) { s.sky.renderOrder = 1000; s.island.all.forEach((o) => { o.renderOrder = o.name === 'water' ? 960 : o.name.startsWith('L_') ? 950 : 940; }); }
    return s;
  }
  light() {
    const l = this.key = new T.DirectionalLight(0xffffff, 1), q = this.quality; l.castShadow = !q.lite; l.shadow.mapSize.set(q.sun, q.sun); l.shadow.camera.layers.set(SHADOW_LAYER);
    Object.assign(l.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 260 }); l.shadow.bias = -.0006; l.shadow.normalBias = .05; l.shadow.radius = 2.5; this.scene.add(l, l.target);
    this.fill = new T.HemisphereLight(0x6f8fc8, 0x1a1512, .2); this.scene.add(this.fill); this.dir = new T.Vector3(); this.envs = {};
  }
  surgeLight(p, gentle) { this.popAt = new T.Vector3(p[0], p[1] + .6, p[2]); this.pop = 1; this.gentle = gentle; }
  /** 0 = night, 1 = the sun is on the horizon at the end of the avenue. */
  setDusk(d) {
    this.dusk = d; U.dusk.value = d; const k = Math.min(1, d * 1.6);
    this.dir.copy(d > .08 ? SUN : MOON).normalize(); const night = 1 - Math.min(1, d / .08);
    this.key.color.setRGB(...(d > .08 ? [1, .40 + .23 * d, .17 + .22 * d] : [.52, .68, 1])); this.key.intensity = d > .08 ? .9 + 7.7 * k : 4.4 * night + .2;
    this.bright = this.key.intensity; this.sunRgb = this.key.color.clone(); this.fill.intensity = this.soft = 1.75 - .8 * d; RAYS.rgb.value.copy(this.key.color); HORIZON.sun.value.set(this.key.color.r, this.key.color.g, this.key.color.b); HORIZON.power.value = this.bright;
  }
  setEnv() { if (LITE.on) return; // reflections follow the light; rebuilt only when it changed a lot
    const k = `${Math.round(this.dusk * 3)}-${Math.round(U.share.value * 3)}`; if (k === this.envNow) return; this.envNow = k;
    this.scene.environment = this.envs[k] ??= makeEnv(this.renderer, U.share.value, this.dusk); this.scene.environmentIntensity = 1;
  }
  resize(w, h, ratio = 1) {
    const r = Math.min(ratio, Math.sqrt(this.quality.most / (w * h))) * (this.scale ?? 1); this.renderer.setPixelRatio(r); this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }
  /** focus: the point the shadows and lamps gather round. */
  frame(dt, focus) {
    this.time += dt; shareMemory(this.memory, this.time); this.clouds.draw(this.renderer, dt, this.dir); this.setEnv(); const c = this.camera, w = this.world, close = Math.min(.5, Math.max(.05, (c.position.y - 40) / 160)); if (Math.abs(c.near - close) > .02) { c.near = close; c.updateProjectionMatrix(); } c.updateMatrixWorld(); VIEW.p.copy(c.position); VIEW.k = .577 / Math.tan(c.fov * Math.PI / 360);
    w.update(c); this.island.update(c, this.time); w.updateLights(c.position, focus, this.memory, dt, this.time);
    this.key.color.copy(this.sunRgb).lerp(PALE, this.pale ?? 0); this.key.intensity = this.bright * (this.scrim ?? 1) * (this.memory.rooms.in([focus.x, focus.y, focus.z]) >= 0 && this.dusk < .08 ? .3 : 1);
    this.fill.intensity = this.soft * (this.memory.rooms.in([focus.x, focus.y, focus.z]) >= 0 ? 1.35 : 1);
    // The surge lights the street from where he stands. In a wide shot the same lamp is the soft light a film crew hangs overhead.
    const F = w.flashRgb.value; this.pop = Math.max(0, (this.pop ?? 0) - dt / .75); if (this.pop > 0 && this.popAt) { w.flash.position.copy(this.popAt); w.flash.position.y += 1.7; F.set(.30, .62, 1).multiplyScalar(60 * this.pop ** 2 * (this.gentle ? .25 : 1) / Math.max(.5, LOOK.exposure.value)); } else if (this.soften) { w.flash.position.copy(this.soften.p); F.copy(this.soften.rgb); } else F.setScalar(0);
    // shadow box moves in whole texels, so edges stay still
    const inside = this.memory.rooms.in([focus.x, focus.y, focus.z]) >= 0, size = inside ? 11 : 42, sc = this.key.shadow.camera; if (sc.right !== size) { Object.assign(sc, { left: -size, right: size, top: size, bottom: -size }); sc.near = inside ? 119 : 1; sc.updateProjectionMatrix(); }
    const step = size * 2 / this.quality.sun, t = this.key.target.position; snap.copy(focus); this.dirNow ??= this.dir.clone(); this.dirNow.copy(this.dir); if (inside && this.dusk > .08) this.dirNow.set(-.50, .34, .79).normalize(); if (!inside) { c.getWorldDirection(fwd); snap.addScaledVector(fwd.setY(0).normalize(), 20); }
    basis.lookAt(this.dirNow, zero, up); inv.copy(basis).invert(); snap.applyMatrix4(inv); snap.x = Math.round(snap.x / step) * step; snap.y = Math.round(snap.y / step) * step; snap.applyMatrix4(basis); t.copy(snap); this.key.position.copy(snap).addScaledVector(this.dirNow, 130);
    const g = w.pool; GLOW.at.array.forEach((v, i) => { const l = g[i]; if (!l) { GLOW.rgb.array[i].set(0, 0, 0, 0); return; } v.set(l.position.x, l.position.y, l.position.z, l.distance); const q = l.userData.rgb.value; GLOW.rgb.array[i].set(q.x, q.y, q.z, 0); });
    if (this.post.rays) { this.post.rays.density.value = inside ? 13 : 1.1; RAYS.power.value = 1 / (1 + (Math.max(0, c.position.y - 20) / 70) ** 2) * (this.dusk > .08 ? (inside ? .16 : .32) * Math.min(1, this.dusk * 1.6) : inside ? .02 : .05); }
    U.indoor.value = .19 + .22 * this.dusk; const wide = this.dusk * Math.max(0, Math.min(1, Math.max((c.position.y - 28) / 40, (Math.abs(c.position.x) - 68) / 40, (Math.abs(c.position.z) - 56) / 30))), m = Math.max(wide, this.memory.at([c.position.x, c.position.y, c.position.z])), want = ((inside ? 2.55 : 3.25) - (inside ? 1.45 : 2.15) * m) * (1 - (inside ? .1 : .18) * this.dusk) * (inside ? 1.45 - .3 * m : 1); LOOK.exposure.value += (want - LOOK.exposure.value) * Math.min(1, dt * 2 + (this.cut ? 1 : 0)); this.cut = false;
    this.sky.position.copy(c.position); if (LITE.on) shareLamps(this); this.post.render();
  }
}
const snap = new T.Vector3(), fwd = new T.Vector3(), zero = new T.Vector3(), up = new T.Vector3(0, 1, 0), basis = new T.Matrix4(), inv = new T.Matrix4();
export { LOOK, U };
