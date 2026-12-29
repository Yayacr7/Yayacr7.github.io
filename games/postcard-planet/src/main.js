// Postcard Planet: a cozy travel journal on a toy globe.
import * as THREE from 'three';
import { og } from '@opengamehq/sdk';
import manifest from '../opengame.json';
import { LANDMARKS, CONTINENTS } from './data.js';
import { rankFor, dayKey, mysteryFor, mysteryClues, mysteryScore, searchLandmarks, nextLandmark, distanceKm, latLonToXYZ } from './geo.js';
import { makeGlobe, R } from './globe.js';
import { buildIsland, Kit, SIGN, SPAWN, MAILBOX, DESERT, groundY, isBlocked } from './models.js';
import { wonderOf, friendOf, walkCells, findRoute, lineClear, placePlay, islandDone } from './play.js';
import { Effects, Trail, makeIcons, animalGeometry, starGeometry } from './extras.js';
import { Music } from './music.js';

const $ = (id) => document.getElementById(id);
const byId = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));
const CONT_COLOR = { Europe: '#d1495b', Asia: '#e07a1f', Africa: '#8a6d1d', 'North America': '#2f7fb5', 'South America': '#2f9e57', Oceania: '#7b5cff' };

// ---------------- save (device only) ----------------
const SAVE_KEY = 'postcardplanet.save.v1';
let storageOk = true;
function freshSave() { return { v: 1, stamps: {}, play: {}, guide: 0, mystery: {}, cards: [], settings: { gfx: 'auto', calm: false, musicVol: 60, soundVol: 80, fps: false }, welcomed: false, lastId: null }; }
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshSave();
    const s = JSON.parse(raw), f = freshSave();
    if (!s || typeof s !== 'object') return f;
    const set = { ...f.settings, ...(s.settings || {}) };
    if (s.settings && s.settings.sound === false) { set.musicVol = 0; set.soundVol = 0; } // muted before there were sliders
    delete set.sound;
    for (const k of ['musicVol', 'soundVol']) set[k] = Number.isFinite(+set[k]) ? Math.max(0, Math.min(100, +set[k])) : f.settings[k];
    const play = s.play && typeof s.play === 'object' ? s.play : {};
    // travellers from before the guide existed already know the way
    const guide = Number.isInteger(s.guide) ? s.guide : s.welcomed ? 99 : 0;
    return { ...f, ...s, settings: set, play, guide, stamps: s.stamps || {}, mystery: s.mystery || {}, cards: Array.isArray(s.cards) ? s.cards : [] };
  } catch { storageOk = false; return freshSave(); }
}
const save = loadSave();
function persist() {
  if (!storageOk) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); }
  catch {
    // full storage: drop the oldest postcards first, then give up quietly
    while (save.cards.length > 0) { save.cards.pop(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); return; } catch { /* keep trimming */ } }
    storageOk = false; toast('This browser is not keeping progress, so stamps last until you close the page.');
  }
}
const stampCount = () => Object.keys(save.stamps).filter((id) => byId[id]).length;

// ---------------- OpenGame ----------------
let sdkOk = false;
const sdkReady = (async () => {
  try {
    await Promise.race([og.init({ manifest }), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 5000))]);
    sdkOk = true;
    og.onPause((p) => { S.hostPaused = p; sound.rest(p || document.hidden); });
    og.audio.onHostMute((m) => { sound.hostMuted = m; sound.level(); });
  } catch { sdkOk = false; }
})();
function track(name, props) { if (sdkOk) { try { og.track(name, props); } catch { /* ignore */ } } }
async function unlock(id) { if (!sdkOk) return; try { await og.achievements.unlock(id); } catch { /* ignore */ } }

// ---------------- sound (tiny synth, no files) ----------------
const TONES = { stamp: [523, 659, 784, 1047], click: [880], whoosh: [220, 330], rank: [523, 659, 784, 988, 1175], snap: [1400, 900], guess: [392, 523], pick: [784, 1175], pet: [659, 880, 784], chime: [784, 988, 1175, 1568], boing: [196, 294, 247, 330], done: [523, 659, 784, 1047, 1319], echo: [440, 554], chirp: [1760, 2093, 1865] };
const sound = {
  ctx: null, hostMuted: false, music: null,
  ensure() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const lim = this.ctx.createDynamicsCompressor(); lim.threshold.value = -12; lim.connect(this.ctx.destination);
        this.master = this.ctx.createGain(); this.master.connect(lim);
        this.sfx = this.ctx.createGain(); this.sfx.connect(this.master);
        this.mus = this.ctx.createGain(); this.mus.connect(this.master);
        this.music = new Music(this.ctx, this.mus);
        // soft waves round the islands: slow, quiet, filtered noise
        const n = this.ctx.sampleRate * 4, buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        this.noise = buf;
        const src = this.ctx.createBufferSource(), lp = this.ctx.createBiquadFilter(), swell = this.ctx.createOscillator(), depth = this.ctx.createGain(), g = this.ctx.createGain();
        src.buffer = buf; src.loop = true; lp.type = 'lowpass'; lp.frequency.value = 420; g.gain.value = 0.022; swell.frequency.value = 0.11; depth.gain.value = 0.014;
        this.sea = this.ctx.createGain(); this.sea.gain.value = 0;
        swell.connect(depth).connect(g.gain); src.connect(lp).connect(g).connect(this.sea).connect(this.sfx); src.start(); swell.start();
        this.level(); this.tune();
      } catch { this.ctx = null; return; }
    }
    if (this.ctx.state === 'suspended' && !document.hidden && !S.hostPaused) this.ctx.resume();
  },
  level() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, v = (x) => (x / 100) ** 1.6;
    this.master.gain.setTargetAtTime(this.hostMuted ? 0 : 1, t, 0.05);
    this.sfx.gain.setTargetAtTime(v(save.settings.soundVol) * 1.3, t, 0.05); this.mus.gain.setTargetAtTime(v(save.settings.musicVol) * 1.7, t, 0.1);
  },
  // the right song for where you are
  tune() { if (!this.ctx) return; this.music.set(S.mode === 'island' ? S.lm.continent : 'globe'); this.sea.gain.setTargetAtTime(S.mode === 'island' ? 1 : 0, this.ctx.currentTime, 0.8); },
  rest(on) { if (this.ctx) { if (on) this.ctx.suspend(); else this.ctx.resume(); } },
  tone(type, f, s, len, vol, attack = 0.01) { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + attack); g.gain.exponentialRampToValueAtTime(0.0006, s + len); o.connect(g).connect(this.sfx); o.start(s); o.stop(s + len + 0.05); },
  play(kind) {
    if (!this.ctx || !save.settings.soundVol) return;
    const t = this.ctx.currentTime;
    if (kind === 'bell') { for (const k of [0, 1.9]) for (const [m, v, l] of [[1, 0.16, 3.4], [2.02, 0.08, 2.4], [2.76, 0.06, 1.8], [5.4, 0.025, 0.8]]) this.tone('sine', 165 * m, t + k, l, v, 0.004); return; }
    if (kind === 'wave') { const src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); src.buffer = this.noise; f.type = 'lowpass'; f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(1100, t + 1.4); f.frequency.linearRampToValueAtTime(250, t + 3.6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 1.3); g.gain.linearRampToValueAtTime(0, t + 3.7); src.connect(f).connect(g).connect(this.sfx); src.start(t); src.stop(t + 3.8); return; }
    const soft = kind === 'whoosh', reps = kind === 'echo' ? [1, 0.5, 0.25, 0.12] : kind === 'chirp' ? [1, 0.45, 0.2] : [1];
    reps.forEach((v, k) => (TONES[kind] || [660]).forEach((f, i) => this.tone(soft || kind === 'pet' ? 'sine' : 'triangle', f, t + k * 0.7 + i * (kind === 'click' ? 0 : 0.08), soft ? 0.5 : 0.35, 0.12 * v)));
  },
};
setInterval(() => { if (sound.ctx && sound.ctx.state === 'running' && save.settings.musicVol) sound.music.tick(); }, 150);
document.addEventListener('visibilitychange', () => sound.rest(document.hidden || S.hostPaused));

// ---------------- renderer ----------------
const canvas = $('game');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch { $('loading').querySelector('span').textContent = 'This browser could not start 3D graphics (WebGL). Try another browser or turn on hardware acceleration.'; throw new Error('no webgl'); }
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const gradient = (() => { const t = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 190, 190, 190, 255, 235, 235, 235, 255, 255, 255, 255, 255]), 4, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();

const S = {
  mode: 'globe', lm: null, selected: null, filterCont: null, unstampedOnly: false, photo: false, filter: 'Original',
  guessing: false, pendingGuess: null, hostPaused: false, quality: 1, shadows: true,
};

// ---------------- globe scene ----------------
const gScene = new THREE.Scene();
gScene.background = new THREE.Color(0x1b2a4a);
const gCam = new THREE.PerspectiveCamera(38, 1, 0.5, 700);
const globe = makeGlobe(gradient);
gScene.add(globe.group);
gScene.add(new THREE.HemisphereLight(0xffffff, 0x5a6aa0, 1.3));
const gSun = new THREE.DirectionalLight(0xfff1dc, 2.2); gScene.add(gSun);
const orbit = { lat: 30, lon: 5, dist: 32, vlat: 0, vlon: 0 };
let fly = null;

function placeGlobeCam() {
  const [x, y, z] = latLonToXYZ(orbit.lat, orbit.lon, orbit.dist);
  gCam.position.set(x, y, z); gCam.up.set(0, 1, 0); gCam.lookAt(0, 0, 0);
  const right = new THREE.Vector3().crossVectors(gCam.position, gCam.up).normalize();
  gSun.position.copy(gCam.position).add(gCam.up.clone().multiplyScalar(14)).add(right.multiplyScalar(-10));
}

// ---------------- island scene ----------------
const iScene = new THREE.Scene();
const SKY = 0xa8dcf5, SKY_DRY = 0xf3d9a8;
iScene.background = new THREE.Color(SKY);
iScene.fog = new THREE.Fog(SKY, 45, 120);
const iCam = new THREE.PerspectiveCamera(50, 1, 0.3, 300);
const iHemi = new THREE.HemisphereLight(0xffffff, 0x88aa77, 1.5); iScene.add(iHemi);
const iSun = new THREE.DirectionalLight(0xfff0d8, 2.2);
iSun.position.set(12, 22, 9); iSun.castShadow = true;
iSun.shadow.mapSize.set(1024, 1024);
Object.assign(iSun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 60 });
iSun.shadow.bias = -0.0008; iSun.shadow.normalBias = 0.03;
iScene.add(iSun, iSun.target);
const water = new THREE.Mesh(new THREE.CircleGeometry(140, 48).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: 0x55b8e0, gradientMap: gradient }));
water.position.y = -0.55; water.receiveShadow = true; iScene.add(water);
const islandMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradient });
let islandMesh = null, foot = [], cells = new Map(), land = null;
const icons = makeIcons();
for (const k of ['sign', 'wonder', 'friend']) iScene.add(icons[k]);
icons.sign.position.set(SIGN.x, 3, SIGN.z);
const padMesh = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.9, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.9 })); iScene.add(padMesh);
const stars = new THREE.InstancedMesh(starGeometry(), new THREE.MeshToonMaterial({ color: 0xffc93c, gradientMap: gradient, emissive: 0x7a4a00 }), 3); stars.frustumCulled = false; iScene.add(stars);
const friendMesh = new THREE.Mesh(new THREE.BufferGeometry(), islandMat); friendMesh.castShadow = true; iScene.add(friendMesh);
const fx = new Effects(iScene, islandMat), trail = new Trail(iScene);
const world = { sky: iScene.background, fog: iScene.fog.color, base: SKY, sun: iSun, hemi: iHemi, water, yaw: 0 };
// this visit: where things are, and the friend's little life
const V = { pad: { x: 0, z: 5 }, keeps: [], got: 0, friend: { x: 0, z: 0 } };
const F = { x: 0, z: 0, face: 0, route: null, wait: 1, hop: 0, follow: false, met: false };

// the traveller: one merged body plus two legs that swing
const player = new THREE.Group();
{
  const k = new Kit();
  k.add(new THREE.CapsuleGeometry(0.36, 0.5, 4, 10), 0x2f9e8f, 0, 1.05, 0);
  k.sph(0.36, 0xf2c39b, 0, 1.78, 0, null, 14, 10);
  k.sph(0.05, 0x2c2a3a, -0.12, 1.82, 0.32).sph(0.05, 0x2c2a3a, 0.12, 1.82, 0.32);
  k.add(new THREE.TorusGeometry(0.07, 0.018, 4, 10, Math.PI), 0x8a3b3b, 0, 1.69, 0.33, { rz: Math.PI });
  k.sph(0.06, 0xff9ea6, -0.2, 1.72, 0.28, { sz: 0.4 }).sph(0.06, 0xff9ea6, 0.2, 1.72, 0.28, { sz: 0.4 });
  k.cyl(0.62, 0.62, 0.05, 0xf2c14e, 0, 2.02, 0, 16).cyl(0.3, 0.36, 0.3, 0xf2c14e, 0, 2.05, 0, 14).cyl(0.37, 0.37, 0.08, 0xff6b5e, 0, 2.06, 0, 14);
  k.box(0.56, 0.62, 0.3, 0xc8643c, 0, 0.82, -0.42).box(0.4, 0.2, 0.32, 0xe08a4c, 0, 1.2, -0.42);
  k.add(new THREE.CapsuleGeometry(0.1, 0.42, 3, 6), 0x2f9e8f, -0.45, 1.05, 0, { rz: 0.25 });
  k.add(new THREE.CapsuleGeometry(0.1, 0.42, 3, 6), 0x2f9e8f, 0.45, 1.05, 0, { rz: -0.25 });
  const body = new THREE.Mesh(k.merged(), islandMat); body.castShadow = true; player.add(body);
  for (const x of [-0.17, 0.17]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.38, 3, 6).translate(0, -0.3, 0), new THREE.MeshToonMaterial({ color: 0x3d4a6b, gradientMap: gradient }));
    leg.position.set(x, 0.62, 0); leg.castShadow = true; player.add(leg);
  }
}
iScene.add(player);
const P = { x: 0, z: 0, face: Math.PI, walk: 0, route: null, auto: null, stuck: 0 };
const cam = { yaw: 0, yawV: 0, dist: 16, pitch: 0.5, x: 0, y: 6, z: 12, wide: 0, intro: 0, lx: 0, ly: 0, lz: 0 };

// ---------------- sizing + quality ----------------
const PIXEL_BUDGET = 1920 * 1080;
function applySize() {
  const w = window.innerWidth, h = window.innerHeight;
  const want = save.settings.gfx === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  const pr = Math.min(want * S.quality, Math.sqrt(PIXEL_BUDGET / (w * h)));
  renderer.setPixelRatio(Math.max(0.5, pr));
  renderer.setSize(w, h, false);
  gCam.aspect = iCam.aspect = w / h; gCam.updateProjectionMatrix(); iCam.updateProjectionMatrix();
  const sh = save.settings.gfx !== 'low' && S.shadows;
  renderer.shadowMap.enabled = sh; iSun.castShadow = sh;
}
window.addEventListener('resize', applySize);
const perf = { acc: 0, n: 0, t: 0, fpsT: 0, fpsN: 0 };
function autoQuality(dt) {
  if (save.settings.gfx !== 'auto' || S.photo) return;
  perf.acc += dt; perf.n++;
  if (perf.acc < 2.5) return;
  const ms = (perf.acc / perf.n) * 1000; perf.acc = 0; perf.n = 0;
  if (ms > 24) {
    if (S.quality > 0.6) { S.quality = Math.max(0.6, S.quality * 0.85); applySize(); }
    else if (S.shadows) { S.shadows = false; applySize(); }
  } else if (ms < 14 && S.quality < 1) { S.quality = Math.min(1, S.quality * 1.1); applySize(); }
}

// ---------------- UI helpers ----------------
let toastT = 0;
function toast(msg, ms = 2600) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let modalOnClose = null, lastFocus = null;
function openModal(title, html, onClose) {
  lastFocus = document.activeElement;
  $('modal-title').textContent = title; $('modal-body').innerHTML = html; $('modal').hidden = false;
  modalOnClose = onClose || null;
  const f = $('modal-body').querySelector('[autofocus]') || $('modal-x'); f.focus();
  keys.clear();
}
function closeModal() {
  if ($('modal').hidden) return;
  $('modal').hidden = true; const cb = modalOnClose; modalOnClose = null; if (cb) cb();
  if (lastFocus && lastFocus.focus && document.body.contains(lastFocus)) lastFocus.focus(); else canvas.focus();
}
$('modal-x').onclick = closeModal;
$('modal').addEventListener('pointerdown', (e) => { if (e.target === $('modal')) closeModal(); });
const modalOpen = () => !$('modal').hidden;

function updateHud() {
  const n = stampCount(), { rank, next, toNext } = rankFor(n);
  $('rank-dot').style.background = rank.color; $('rank-name').textContent = rank.name;
  $('rank-count').textContent = `${n} / ${LANDMARKS.length}`;
  $('rank').title = next ? `${toNext} more stamp${toNext === 1 ? '' : 's'} to ${next.name}` : 'Every stamp collected';
  const onIsland = S.mode === 'island';
  $('place').hidden = !onIsland; $('turn').hidden = !onIsland; $('btn-globe').hidden = !onIsland;
  if (onIsland) { $('place-name').textContent = S.lm.name; $('place-sub').textContent = `${S.lm.place}, ${S.lm.country}`; }
  const c = (keys, word) => `<span>${keys.map((x) => `<kbd>${x}</kbd>`).join('')} ${word}</span>`;
  let hint;
  if (onIsland) hint = c(['W', 'A', 'S', 'D'], 'or click to walk') + c(['E'], 'use') + c(['Q', 'R'], 'turn') + c(['N'], 'next') + c(['P'], 'photo');
  else if (S.guessing) hint = '<span>Click the globe where you think it is</span>' + c(['M'], 'clues');
  else hint = '<span>Drag to spin</span><span>Scroll to zoom</span><span>Click a pin</span>' + c(['N'], 'next') + (S.filterCont ? `<span>Showing ${S.filterCont} only (F to change)</span>` : '');
  $('hint').innerHTML = hint; $('hint').hidden = guideOn();
  updateTodo();
  paintPins();
}
function shownSet() {
  if (S.guessing) return new Set();
  return new Set(searchLandmarks('', S.filterCont).filter((l) => !S.unstampedOnly || !save.stamps[l.id]).map((l) => l.id));
}
const TODO_ICON = {
  stamp: '<svg viewBox="0 0 24 24"><path d="M4 5h7v14H4zM13 5h7v14h-7z"/></svg>',
  wonder: '<svg viewBox="0 0 24 24"><path d="m12 2 2.9 6.6 7.1.7-5.4 4.7 1.6 7L12 17.300l-6.200 3.700 1.600-7L2 9.300l7.100-.7z"/></svg>',
  friend: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="16" rx="5.500" ry="4.500"/><ellipse cx="4.800" cy="10.800" rx="2.200" ry="2.800"/><ellipse cx="9.200" cy="6" rx="2.200" ry="2.900"/><ellipse cx="14.800" cy="6" rx="2.200" ry="2.900"/><ellipse cx="19.200" cy="10.800" rx="2.200" ry="2.800"/></svg>',
  keeps: '<svg viewBox="0 0 24 24"><path d="M12 3a7 7 0 0 1 7 7c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 7-7z"/></svg>',
};
// four small pictures: what is left to do on this island
function updateTodo() {
  const on = S.mode === 'island'; $('todo').hidden = !on; if (!on) return;
  const d = islandDone(save, S.lm.id), w = wonderOf(S.lm.id).verb, f = friendOf(S.lm.id);
  const one = (k, ok, label, extra = '') => `<i class="td-${k}${ok ? ' ok' : ''}" role="img" aria-label="${esc(label)}: ${ok ? 'done' : 'to do'}" title="${esc(label)}">${TODO_ICON[k]}${extra}</i>`;
  $('todo').innerHTML = one('stamp', d.stamp, 'Passport stamp') + one('wonder', d.wonder, w) + one('friend', d.friend, `Meet ${f.name}`) + one('keeps', d.keeps === 3, 'Keepsakes', `<b>${d.keeps}/3</b>`);
  $('todo').classList.toggle('all', d.all);
}
let pinZoom = 1;
function paintPins() { globe.paint(save.stamps, shownSet(), S.selected?.id, pinZoom); }

// ---------------- globe interaction ----------------
function selectPin(lm) {
  S.selected = lm;
  if (!lm) { $('pin-card').hidden = true; paintPins(); return; }
  $('pc-name').textContent = lm.name;
  $('pc-sub').textContent = `${lm.place}, ${lm.country} · ${lm.continent}`;
  $('pc-stamp').hidden = !save.stamps[lm.id];
  $('pin-card').hidden = false; paintPins(); sound.play('click');
}
$('pc-go').onclick = () => S.selected && flyTo(S.selected);
$('pc-close').onclick = () => selectPin(null);

function pinAt(sx, sy) {
  const shown = shownSet(), v = new THREE.Vector3(), camDir = gCam.position.clone().normalize();
  let best = null, bestD = 26 * 26;
  LANDMARKS.forEach((lm, i) => {
    if (!shown.has(lm.id)) return;
    const h = globe.pinPos[i].head;
    if (h.clone().normalize().dot(camDir) < 0.15) return;
    v.copy(h).project(gCam);
    const x = (v.x + 1) / 2 * window.innerWidth, y = (1 - v.y) / 2 * window.innerHeight, d = (x - sx) ** 2 + (y - sy) ** 2;
    if (d < bestD) { bestD = d; best = lm; }
  });
  return best;
}
function shortLon(from, to) { let d = ((to - from + 540) % 360) - 180; return from + d; }
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function flyTo(lm) {
  if (!lm) return;
  if (save.guide === 5 && S.mode === 'island') { save.guide = 99; save.welcomed = true; }
  closeModal(); exitPhoto(); S.guessing = false; S.pendingGuess = null; globe.setGuess(null); $('guess-bar').hidden = true;
  selectPin(null);
  if (S.mode === 'island') { leaveIsland(true); }
  const ang = distanceKm(orbit.lat, orbit.lon, lm.lat, lm.lon);
  fly = { t: 0, dur: save.settings.calm ? 0.6 : 1.2 + Math.min(1, ang / 12000), lat0: orbit.lat, lon0: orbit.lon, lat1: Math.max(-70, Math.min(70, lm.lat)), lon1: shortLon(orbit.lon, lm.lon), d0: orbit.dist, d1: 15.5, bump: Math.min(10, ang / 1200), lm };
  S.mode = 'flying'; sound.play('whoosh'); updateHud();
}
function landFlight(lm) {
  $('fade').classList.add('on');
  setTimeout(() => { enterIsland(lm); requestAnimationFrame(() => $('fade').classList.remove('on')); }, save.settings.calm ? 60 : 360);
}
function goNext() {
  const from = S.lm?.id || S.selected?.id || save.lastId;
  const nx = nextLandmark(from, save.stamps);
  if (!nx) { toast('You have a stamp from every landmark. Wonderful trip!'); openPassport(); return; }
  flyTo(nx);
}

// ---------------- island ----------------
function seeded(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
function clearIsland() {
  if (!islandMesh) return;
  fx.stop(land);
  for (const m of [islandMesh, land.mesh, ...land.moving.map((x) => x.mesh)]) { iScene.remove(m); m.geometry.dispose(); }
}
function enterIsland(lm, warm = false) {
  clearIsland();
  const rng = seeded([...lm.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
  const built = buildIsland(lm, rng);
  const add = (geo) => { const m = new THREE.Mesh(geo, islandMat); m.castShadow = m.receiveShadow = true; iScene.add(m); return m; };
  islandMesh = add(built.geometry);
  land = { mesh: add(built.landmark), moving: built.moving.map((p) => { const mesh = add(p.geometry); mesh.position.set(p.x, p.y, p.z); return { ...p, mesh }; }) };
  foot = built.foot; cells = walkCells(foot);
  Object.assign(V, placePlay(foot, cells, rng)); V.got = (save.play[lm.id]?.k) || 0;
  padMesh.position.set(V.pad.x, 0.09, V.pad.z); icons.wonder.position.set(V.pad.x, 2.3, V.pad.z);
  friendMesh.geometry.dispose(); friendMesh.geometry = animalGeometry(friendOf(lm.id).animal);
  Object.assign(F, { x: V.friend.x, z: V.friend.z, face: Math.atan2(SPAWN.x - V.friend.x, SPAWN.z - V.friend.z), route: null, wait: 1.5, hop: 0, follow: false, met: false });
  world.base = DESERT.has(lm.kind) ? SKY_DRY : SKY; fx.mood = 0;
  S.lm = lm; S.mode = 'island';
  if (warm) return;
  save.lastId = lm.id; persist();
  P.x = SPAWN.x; P.z = SPAWN.z; P.face = Math.PI; P.route = null; P.auto = null;
  // arrive with the whole landmark in view, then come down to the traveller
  cam.yaw = 0; cam.yawV = 0; cam.dist = 14.5; cam.pitch = 0.5; cam.intro = save.settings.calm ? 0 : 1.7; cam.wide = save.settings.calm ? 0 : 1; snapCam();
  updateHud(); sound.tune(); track('visit', { level: lm.id });
  canvas.focus();
}
function leaveIsland(silent) {
  if (S.mode !== 'island') return;
  const lm = S.lm;
  orbit.lat = Math.max(-70, Math.min(70, lm.lat)); orbit.lon = lm.lon; orbit.dist = 18;
  S.mode = 'globe'; S.lm = null; P.route = null; fx.stop(land); sound.tune();
  if (!silent) { $('fade').classList.add('on'); setTimeout(() => $('fade').classList.remove('on'), 60); selectPin(lm); }
  updateHud();
}
const blocked = (x, z) => isBlocked(foot, x, z);
function moveBy(dx, dz) {
  let moved = false;
  if (!blocked(P.x + dx, P.z + dz)) { P.x += dx; P.z += dz; moved = true; }
  else if (!blocked(P.x + dx, P.z)) { P.x += dx; moved = true; }
  else if (!blocked(P.x, P.z + dz)) { P.z += dz; moved = true; }
  return moved;
}
// where the camera wants to be: behind you, or further back to see the whole landmark
function camGoal() {
  const w = cam.wide * cam.wide * (3 - 2 * cam.wide), mix = (a, b) => a + (b - a) * w, narrow = Math.max(1, 1.25 / iCam.aspect);
  const tx = mix(P.x, 0), ty = mix(groundY(P.x, P.z) + 1.3, 4.3), tz = mix(P.z, 0), dist = mix(cam.dist * Math.min(1.45, narrow), 21 * narrow), pitch = mix(cam.pitch, 0.27);
  return { tx, ty, tz, x: tx + Math.sin(cam.yaw) * Math.cos(pitch) * dist, y: ty + Math.sin(pitch) * dist, z: tz + Math.cos(cam.yaw) * Math.cos(pitch) * dist };
}
function snapCam() {
  const g = camGoal(); Object.assign(cam, { x: g.x, y: g.y, z: g.z, lx: g.tx, ly: g.ty, lz: g.tz });
  iCam.position.set(g.x, g.y, g.z); iCam.lookAt(g.tx, g.ty, g.tz);
}
function nearest() {
  const near = (p, r) => Math.hypot(P.x - p.x, P.z - p.z) / r;
  const list = [
    [near(SIGN, 2.4), { kind: 'sign', text: save.stamps[S.lm.id] ? 'Read the sign again' : 'Read the sign' }],
    [near(MAILBOX, 2.2), { kind: 'mail', text: 'Open your postcards' }],
    [P.z > 11.9 && Math.abs(P.x) < 1.2 ? 0.5 : 9, { kind: 'dock', text: 'Back to the globe' }],
    [fx.on ? 9 : near(V.pad, 1.7), { kind: 'wonder', text: wonderOf(S.lm.id).verb }],
    [F.met ? 9 : near(F, 2.2), { kind: 'friend', text: `Pet ${friendOf(S.lm.id).name}` }],
  ].sort((a, b) => a[0] - b[0])[0];
  return list[0] < 1 ? list[1] : null;
}
function interact() {
  if (S.mode !== 'island' || modalOpen() || S.photo) return;
  const n = nearest();
  if (!n) return;
  ({ sign: readSign, mail: () => openPassport('cards'), dock: () => leaveIsland(false), wonder: doWonder, friend: petFriend })[n.kind]();
}
$('action').onclick = interact;

// ---------------- things to do on an island ----------------
const playOf = (id) => (save.play[id] ||= {});
const doneCount = (k) => Object.entries(save.play).filter(([id, p]) => byId[id] && p[k]).length;
// after anything new: save it, refresh the pictures, and celebrate a finished island
function progress(before) {
  persist(); updateHud();
  const id = S.lm.id, name = S.lm.name, d = islandDone(save, id);
  if (d.all && !before.all) { setTimeout(() => { sound.play('done'); toast(`${name}: everything found! Gold stamp.`, 3600); }, 900); unlock('island_complete'); }
}
function doWonder() {
  const w = wonderOf(S.lm.id), before = islandDone(save, S.lm.id);
  if (fx.on) return;
  P.route = null; fx.start(w, land, save.settings.calm); sound.play(w.sound || 'chime');
  P.face = Math.PI + Math.atan2(P.x, P.z);
  playOf(S.lm.id).w = 1; unlock('first_wonder'); track('wonder', { level: S.lm.id }); progress(before);
}
function petFriend() {
  const f = friendOf(S.lm.id), before = islandDone(save, S.lm.id);
  F.met = true; F.follow = true; F.route = null; F.hop = 1.2; F.wait = 1.4;
  F.face = Math.atan2(P.x - F.x, P.z - F.z); P.face = F.face + Math.PI; P.route = null;
  fx.love(F.x, 1.3, F.z); sound.play('pet');
  toast(before.friend ? `${f.name} remembers you!` : `New friend: ${f.name} the ${ANIMAL_NAME[f.animal] || f.animal}!`);
  playOf(S.lm.id).f = 1; unlock('first_friend'); if (doneCount('f') >= 10) unlock('ten_friends'); track('friend', { level: S.lm.id }); progress(before);
}
const ANIMAL_NAME = { sealion: 'sea lion', bighorn: 'bighorn sheep' };
function takeKeeps() {
  V.keeps.forEach((k, i) => {
    if (V.got & (1 << i) || Math.hypot(P.x - k.x, P.z - k.z) > 0.95) return;
    const before = islandDone(save, S.lm.id);
    V.got |= 1 << i; playOf(S.lm.id).k = V.got; sound.play('pick'); fx.love(k.x, 0.8, k.z); progress(before);
    toast(`Keepsake ${islandDone(save, S.lm.id).keeps} of 3`, 1500);
  });
}
function goTo(p, auto) { P.route = findRoute(foot, cells, P, p); P.stuck = 0; P.auto = auto; }
// the friend wanders about; once you are friends it trots after you
function updateFriend(dt, t) {
  F.wait -= dt; F.hop = Math.max(0, F.hop - dt);
  const d = Math.hypot(P.x - F.x, P.z - F.z);
  if (F.follow) {
    if (d < 1.9) F.route = null;
    else if (d > 2.6 && F.wait <= 0) { F.route = findRoute(foot, cells, F, P); F.wait = 0.5; }
  } else if (!F.route && F.wait <= 0 && d > 2.6) {
    const all = [...cells.values()].filter((c) => Math.hypot(c.x - V.friend.x, c.z - V.friend.z) < 2.6 && lineClear(foot, F, c));
    if (all.length) F.route = [all[Math.floor(Math.random() * all.length)]];
    F.wait = 2.5 + Math.random() * 3;
  } else if (!F.follow && d < 2.6) { F.route = null; turn(F, Math.atan2(P.x - F.x, P.z - F.z), dt * 5); } // it notices you
  let moving = false;
  if (F.route && F.route.length) {
    const n = F.route[0], dx = n.x - F.x, dz = n.z - F.z, l = Math.hypot(dx, dz), v = (F.follow ? 4.4 : 1.3) * dt;
    if (l < 0.15 + v) { F.route.shift(); if (!F.route.length) F.route = null; }
    else { F.x += dx / l * v; F.z += dz / l * v; turn(F, Math.atan2(dx, dz), dt * 9); moving = true; }
  }
  const calm = save.settings.calm, hop = calm ? 0 : F.hop > 0 ? Math.abs(Math.sin(F.hop * 9)) * 0.4 : moving ? Math.abs(Math.sin(t * 9)) * 0.1 : 0;
  friendMesh.position.set(F.x, groundY(F.x, F.z) + hop, F.z); friendMesh.rotation.y = F.face;
  friendMesh.scale.y = calm ? 1 : 1 + Math.sin(t * 2.6) * 0.015;
}
function turn(o, want, k) { const d = ((want - o.face + Math.PI * 3) % (Math.PI * 2)) - Math.PI; o.face += d * Math.min(1, k); }

function readSign() {
  const doneBefore = islandDone(save, S.lm.id);
  const lm = S.lm, isNew = !save.stamps[lm.id], before = rankFor(stampCount()).rank;
  if (isNew) { save.stamps[lm.id] = dayKey(); persist(); sound.play('stamp'); }
  const after = rankFor(stampCount()), rankUp = after.rank.name !== before.name;
  if (rankUp) setTimeout(() => sound.play('rank'), 500);
  const date = save.stamps[lm.id];
  const html = `<p class="muted">${esc(lm.place)}, ${esc(lm.country)} · ${esc(lm.continent)}</p>
    <p class="fact">${esc(lm.fact)}</p>
    <div class="big-stamp ${isNew ? 'anim' : ''}" style="border-color:${CONT_COLOR[lm.continent]};color:${CONT_COLOR[lm.continent]}">${esc(lm.name)}<br><small>${esc(date)}</small></div>
    <p style="text-align:center">${isNew ? '<b>Stamped!</b> ' : 'Already in your passport. '}${rankUp ? `You are now <b>${esc(after.rank.name)}</b>! ` : ''}${after.next ? `${after.toNext} more to ${esc(after.next.name)}.` : 'Your passport is complete.'}</p>
    <div class="row" style="justify-content:center">${islandDone(save, lm.id).all ? '<button type="button" class="primary" id="sg-next" autofocus>Next landmark (N)</button><button type="button" id="sg-stay">Keep exploring</button>' : '<button type="button" class="primary" id="sg-stay" autofocus>Keep exploring</button><button type="button" id="sg-next">Next landmark (N)</button>'}</div>`;
  openModal(lm.name, html);
  $('sg-next').onclick = goNext; $('sg-stay').onclick = closeModal;
  if (isNew) {
    progress(doneBefore); track('stamp', { level: lm.id, score: stampCount() });
    const n = stampCount();
    unlock('first_stamp');
    for (const [need, id] of [[5, 'rank_bronze'], [12, 'rank_silver'], [22, 'rank_gold'], [32, 'rank_platinum'], [43, 'rank_diamond']]) if (n >= need) unlock(id);
    if (CONTINENTS.every((c) => LANDMARKS.some((l) => l.continent === c && save.stamps[l.id]))) unlock('six_continents');
  }
}

// ---------------- input ----------------
const keys = new Set();
const typing = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'SELECT' || a.tagName === 'TEXTAREA'); };
window.addEventListener('keydown', (e) => {
  sound.ensure();
  if (e.key === 'Escape') { e.preventDefault(); onEscape(); return; }
  if (typing()) return;
  if (modalOpen()) { if (e.code === 'KeyN' && S.mode === 'island') { e.preventDefault(); goNext(); } return; }
  const c = e.code;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(c)) e.preventDefault();
  keys.add(c);
  if (e.repeat) return;
  if (c === 'KeyE' || (c === 'Enter' && S.mode === 'island')) interact();
  else if (c === 'Enter' && S.mode === 'globe' && S.selected) flyTo(S.selected);
  else if (c === 'KeyN') goNext();
  else if (c === 'KeyP') togglePhoto();
  else if (c === 'KeyM') openMystery();
  else if (c === 'KeyF' || e.key === '/') { e.preventDefault(); openExplore(); }
  else if (c === 'KeyB') openPassport();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());
function onEscape() {
  if (modalOpen()) return closeModal();
  if (S.photo) return exitPhoto();
  if (S.pendingGuess) { S.pendingGuess = null; globe.setGuess(null); $('guess-bar').hidden = true; return; }
  if (S.guessing) { S.guessing = false; updateHud(); toast('Mystery paused. Press M to come back to it.'); return; }
  if (S.mode === 'island') return leaveIsland(false);
  if (S.selected) selectPin(null);
}
for (const b of document.querySelectorAll('[data-act]')) {
  const act = b.dataset.act;
  if (act === 'turnL' || act === 'turnR') {
    const code = act === 'turnL' ? 'KeyQ' : 'KeyR';
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); keys.add(code); });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => keys.delete(code));
    continue;
  }
  b.addEventListener('click', () => {
    sound.ensure();
    ({ explore: openExplore, passport: () => openPassport(), mystery: openMystery, photo: togglePhoto, next: goNext, globe: () => leaveIsland(false), settings: openSettings })[act]();
  });
}
$('rank').onclick = () => openPassport();

// pointer: drag spins the globe or turns the island camera; a click picks or walks
const ptrs = new Map();
let drag = null, pinch = null;
canvas.tabIndex = 0;
canvas.addEventListener('pointerdown', (e) => {
  sound.ensure(); canvas.focus();
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  canvas.setPointerCapture?.(e.pointerId);
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; drag = null; return; }
  drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, t: performance.now() };
});
canvas.addEventListener('pointermove', (e) => {
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && ptrs.size === 2) {
    const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
    zoom((pinch.d - d) * 3); pinch.d = d; return;
  }
  if (!drag) {
    if (S.mode === 'globe' && !S.guessing) canvas.style.cursor = pinAt(e.clientX, e.clientY) ? 'pointer' : 'grab';
    return;
  }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
  if (!drag.moved) return;
  drag.x = e.clientX; drag.y = e.clientY;
  if (S.mode === 'globe') {
    const k = 0.22 * (orbit.dist / 32);
    orbit.lon -= dx * k; orbit.lat = Math.max(-80, Math.min(80, orbit.lat + dy * k));
    orbit.vlon = -dx * k * 60; orbit.vlat = dy * k * 60;
    canvas.style.cursor = 'grabbing';
  } else if (S.mode === 'island') { cam.yaw -= dx * 0.008; cam.pitch = Math.max(0.25, Math.min(1.1, cam.pitch + dy * 0.004)); }
});
function endPtr(e) {
  ptrs.delete(e.pointerId);
  if (ptrs.size < 2) pinch = null;
  if (!drag || ptrs.size) { if (!ptrs.size) drag = null; return; }
  const d = drag; drag = null;
  if (e.type === 'pointercancel' || d.moved) return;
  tap(e.clientX, e.clientY);
}
canvas.addEventListener('pointerup', endPtr);
canvas.addEventListener('pointercancel', endPtr);
canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoom(e.deltaY); }, { passive: false });
function zoom(dy) {
  if (S.mode === 'globe') orbit.dist = Math.max(14.5, Math.min(44, orbit.dist * (1 + dy * 0.001)));
  else if (S.mode === 'island') cam.dist = Math.max(7, Math.min(24, cam.dist * (1 + dy * 0.001)));
}
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function tap(x, y) {
  ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
  if (S.mode === 'globe') {
    if (S.guessing) {
      ray.setFromCamera(ndc, gCam);
      const ll = globe.pick(ray.ray);
      if (ll) { S.pendingGuess = ll; globe.setGuess(ll.lat, ll.lon); $('guess-bar').hidden = false; sound.play('click'); }
      return;
    }
    if (S.photo) return;
    selectPin(pinAt(x, y));
  } else if (S.mode === 'island' && !S.photo) {
    ray.setFromCamera(ndc, iCam);
    const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
    if (!hit) return;
    let tx = hit.x, tz = hit.z;
    const r = Math.hypot(tx, tz); cam.intro = 0;
    if (r > 12 && !(tz > 11.5 && Math.abs(tx) < 1)) { tx *= 12 / r; tz *= 12 / r; }
    // tapping a thing (or just above it) walks there and uses it
    const v = new THREE.Vector3(), hitOn = (p, h, px) => { v.set(p.x, h, p.z).project(iCam); return v.z < 1 && Math.hypot((v.x + 1) / 2 * window.innerWidth - x, (1 - v.y) / 2 * window.innerHeight - y) < px; };
    const on = (p, h) => Math.hypot(tx - p.x, tz - p.z) < 1.3 || hitOn(p, h, 34);
    if (!F.met && on(F, 0.8)) goTo(F, 'friend');
    else if (on(SIGN, 1.7) || hitOn(SIGN, 3, 34)) goTo({ x: SIGN.x - 0.7, z: SIGN.z + 1.3 }, 'sign');
    else if (!fx.on && (on(V.pad, 0.1) || hitOn(V.pad, 2.3, 34))) goTo(V.pad, 'wonder');
    else goTo({ x: tx, z: tz }, null);
  }
}

// gamepad: left stick walks/spins, A uses, B back, LB/RB turn, Y next, X photo, View mystery, Menu passport
const padPrev = {};
function pollPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const p = [...pads].find(Boolean);
  if (!p) return { x: 0, y: 0 };
  const btn = (i) => !!p.buttons[i]?.pressed, edge = (i) => { const v = btn(i), was = padPrev[i]; padPrev[i] = v; return v && !was; };
  if (!modalOpen()) {
    if (edge(0)) { if (S.mode === 'island') interact(); else if (S.selected) flyTo(S.selected); }
    if (edge(3)) goNext();
    if (edge(2)) togglePhoto();
    if (edge(8)) openMystery();
    if (edge(9)) openPassport();
  } else { [0, 2, 3, 8, 9].forEach(edge); }
  if (edge(1)) onEscape();
  const dz = (v) => (Math.abs(v) < 0.18 ? 0 : v);
  return { x: dz(p.axes[0] || 0), y: dz(p.axes[1] || 0), turn: (btn(4) ? 1 : 0) - (btn(5) ? 1 : 0) };
}

// ---------------- explore (search + continent filter) ----------------
function openExplore() {
  if (S.photo) exitPhoto();
  const chips = [null, ...CONTINENTS].map((c) => `<button type="button" data-c="${c || ''}" aria-pressed="${S.filterCont === c}">${c || 'All'}</button>`).join('');
  openModal('Explore', `<input type="search" id="ex-q" placeholder="Search a landmark, city or country" aria-label="Search" autofocus autocomplete="off">
    <div class="chips" id="ex-chips">${chips}</div>
    <label class="row muted"><input type="checkbox" id="ex-un" ${S.unstampedOnly ? 'checked' : ''}> Only places without a stamp</label>
    <div class="list" id="ex-list"></div>
    <p class="muted">The globe shows only the pins that match the continent you pick. Pick a place to fly there.</p>`, updateHud);
  const draw = () => {
    const list = searchLandmarks($('ex-q').value, S.filterCont).filter((l) => !S.unstampedOnly || !save.stamps[l.id]);
    $('ex-list').innerHTML = list.length ? list.map((l) => `<button type="button" data-id="${l.id}"><span><b>${esc(l.name)}</b><small>${esc(l.place)}, ${esc(l.country)}</small></span>${save.stamps[l.id] ? '<span class="tick">✓ stamped</span>' : ''}</button>`).join('') : '<p class="muted">No landmark matches that. Try another word.</p>';
    for (const b of $('ex-list').querySelectorAll('button')) b.onclick = () => flyTo(byId[b.dataset.id]);
  };
  $('ex-q').oninput = draw;
  for (const b of $('ex-chips').querySelectorAll('button')) b.onclick = () => {
    S.filterCont = b.dataset.c || null;
    for (const o of $('ex-chips').querySelectorAll('button')) o.setAttribute('aria-pressed', String(o === b));
    draw(); paintPins();
  };
  $('ex-un').onchange = (e) => { S.unstampedOnly = e.target.checked; draw(); paintPins(); };
  draw();
}

// ---------------- passport ----------------
function openPassport(tab = 'stamps') {
  if (S.photo) exitPhoto();
  const n = stampCount(), { rank, next, toNext } = rankFor(n);
  const head = `<div class="row"><b style="color:${rank.color};font-size:20px">${esc(rank.name)}</b><span class="muted">${n} of ${LANDMARKS.length} stamps${next ? ` · ${toNext} more to ${esc(next.name)}` : ' · complete'}</span></div>
    <div class="bar"><i style="width:${(n / LANDMARKS.length) * 100}%"></i></div>
    <p class="muted">Ranks: Bronze 5 · Silver 12 · Gold 22 · Platinum 32 · Diamond 43</p>`;
  const tabs = `<div class="tabs" role="tablist"><button type="button" role="tab" data-t="stamps" aria-selected="${tab === 'stamps'}">Stamps</button><button type="button" role="tab" data-t="cards" aria-selected="${tab === 'cards'}">Postcards (${save.cards.length})</button><button type="button" role="tab" data-t="friends" aria-selected="${tab === 'friends'}">Friends (${doneCount('f')})</button></div>`;
  let body = '';
  if (tab === 'stamps') {
    body = CONTINENTS.map((c) => `<div class="cont">${c}</div><div class="stamps">${LANDMARKS.filter((l) => l.continent === c).map((l, i) => {
      const got = save.stamps[l.id];
      return got ? `<button type="button" class="stamp got${islandDone(save, l.id).all ? ' gold' : ''}" data-id="${l.id}" style="--c:${CONT_COLOR[c]};--r:${(i % 5) * 4 - 8}deg" title="Fly to ${esc(l.name)}${islandDone(save, l.id).all ? ' (everything found)' : ''}">${esc(l.name)}<small>${esc(got)}</small></button>`
        : `<button type="button" class="stamp" data-id="${l.id}" title="Fly to ${esc(l.name)}">${esc(l.name)}</button>`;
    }).join('')}</div>`).join('');
  } else if (tab === 'friends') {
    body = `<div class="friends">${LANDMARKS.map((l) => { const f = friendOf(l.id), met = save.play[l.id]?.f; return `<button type="button" class="friend${met ? ' met' : ''}" data-id="${l.id}" title="Fly to ${esc(l.name)}">${TODO_ICON.friend}<b>${met ? esc(f.name) : '?'}</b><small>${met ? esc(ANIMAL_NAME[f.animal] || f.animal) : esc(l.place)}</small></button>`; }).join('')}</div>
      <p class="muted">Every island has a toy animal to meet. Finish everything on an island and its stamp turns gold.</p>`;
  } else {
    body = save.cards.length ? `<div class="cards">${save.cards.map((c, i) => `<figure><img src="${c.img}" alt="Postcard from ${esc(c.name)}"><figcaption><span>${esc(c.name)} · ${esc(c.date)}</span><span><a href="${c.img}" download="postcard-${i + 1}.jpg">Save</a> · <a href="#" data-del="${i}">Remove</a></span></figcaption></figure>`).join('')}</div>
      <p class="muted">Small copies are kept on this device. Use “Download” right after making a postcard for the full-size picture.</p>`
      : '<p>No postcards yet. Press <b>P</b> anywhere for photo mode, pick a filter and make one.</p>';
  }
  openModal('Passport', head + tabs + body);
  for (const b of $('modal-body').querySelectorAll('[data-t]')) b.onclick = () => openPassport(b.dataset.t);
  for (const b of $('modal-body').querySelectorAll('.stamp, .friend')) b.onclick = () => flyTo(byId[b.dataset.id]);
  for (const a of $('modal-body').querySelectorAll('[data-del]')) a.onclick = (e) => { e.preventDefault(); save.cards.splice(+a.dataset.del, 1); persist(); openPassport('cards'); };
}

// ---------------- daily mystery ----------------
function mysteryToday() {
  const key = dayKey(), lm = mysteryFor(key);
  save.mystery[key] ||= { start: Date.now(), clues: 1 };
  // keep only the last 30 days
  const days = Object.keys(save.mystery).sort();
  while (days.length > 30) delete save.mystery[days.shift()];
  persist();
  return { key, lm, m: save.mystery[key] };
}
function untilTomorrow() {
  const now = new Date(), t = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - now.getTime();
  const h = Math.floor(t / 3600000), m = Math.floor((t % 3600000) / 60000);
  return `${h} h ${m} min`;
}
function openMystery() {
  if (S.photo) exitPhoto();
  if (S.mode === 'island') leaveIsland(true);
  if (S.mode === 'flying') return;
  const { key, lm, m } = mysteryToday();
  if (m.done) return showMysteryResult();
  const clues = mysteryClues(lm);
  const html = `<p class="muted">${esc(key)} · the same secret place for everyone today</p>
    ${clues.slice(0, m.clues).map((c, i) => `<div class="clue"><b>Clue ${i + 1}.</b> ${esc(c)}</div>`).join('')}
    ${m.clues < 3 ? `<button type="button" id="my-more">Show clue ${m.clues + 1} (−500 points)</button>` : ''}
    <p>Spin the globe and click where you think it is. Closer guesses score more, and guessing within 2 minutes of opening adds a small speed bonus. You get one guess a day. Pins are hidden while you guess.</p>
    <div class="row"><button type="button" class="primary" id="my-go" autofocus>Place my guess</button></div>`;
  openModal('Daily Mystery Destination', html);
  $('my-go').onclick = () => { S.guessing = true; selectPin(null); closeModal(); updateHud(); toast('Click the globe where you think it is.'); };
  if ($('my-more')) $('my-more').onclick = () => { m.clues = Math.min(3, m.clues + 1); persist(); openMystery(); };
}
$('guess-move').onclick = () => { S.pendingGuess = null; globe.setGuess(null); $('guess-bar').hidden = true; };
$('guess-ok').onclick = lockGuess;
function lockGuess() {
  if (!S.pendingGuess) return;
  const { lm, m } = mysteryToday(), g = S.pendingGuess;
  const km = Math.round(distanceKm(g.lat, g.lon, lm.lat, lm.lon)), secs = Math.max(0, (Date.now() - m.start) / 1000);
  const sc = mysteryScore(km, secs, m.clues);
  m.done = { km, secs: Math.round(secs), lat: g.lat, lon: g.lon, ...sc };
  persist();
  S.guessing = false; S.pendingGuess = null; $('guess-bar').hidden = true;
  globe.setArc(g, lm); sound.play('guess');
  fly = { t: 0, dur: save.settings.calm ? 0.3 : 1.4, lat0: orbit.lat, lon0: orbit.lon, lat1: Math.max(-70, Math.min(70, (g.lat + lm.lat) / 2)), lon1: shortLon(orbit.lon, lm.lon), d0: orbit.dist, d1: Math.min(40, 20 + km / 900), bump: 0, lm: null };
  S.mode = 'flying'; updateHud();
  track('mystery', { score: sc.total, result: km < 500 ? 'close' : 'far' });
  unlock('mystery_first'); if (km < 500) unlock('mystery_close');
  if (sdkOk) og.leaderboard('mystery_best').submit(sc.total, { label: dayKey() }).catch(() => {});
  setTimeout(showMysteryResult, save.settings.calm ? 350 : 1500);
}
function showMysteryResult() {
  const { lm, m } = mysteryToday(), d = m.done;
  globe.setGuess(d.lat, d.lon); globe.setArc(d, lm);
  const hist = Object.entries(save.mystery).filter(([, v]) => v.done).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 7);
  const html = `<p>It was <b>${esc(lm.name)}</b> in ${esc(lm.place)}, ${esc(lm.country)}.</p>
    <div class="row"><span class="score-big">${d.total.toLocaleString()}</span><span class="muted">points · your guess was ${d.km.toLocaleString()} km away</span></div>
    <p class="muted">Accuracy ${d.accuracy} · speed bonus ${d.speed} · clues −${d.cluePenalty}</p>
    <div class="row"><button type="button" class="primary" id="my-visit" autofocus>Visit ${esc(lm.name)}</button></div>
    <p class="muted">Next mystery in ${untilTomorrow()} (midnight UTC).</p>
    <h3>Leaderboard</h3><div id="lb">Loading…</div>
    <h3>Your last days</h3><table class="lb">${hist.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(byId[mysteryFor(k).id].name)}</td><td>${v.done.km.toLocaleString()} km</td><td>${v.done.total.toLocaleString()}</td></tr>`).join('')}</table>`;
  openModal('Daily Mystery: result', html);
  $('my-visit').onclick = () => flyTo(lm);
  loadBoard();
}
async function loadBoard() {
  const box = () => $('lb');
  await sdkReady;
  if (!sdkOk) { if (box()) box().innerHTML = '<p class="muted">The global leaderboard shows when you play Postcard Planet on OpenGame. Your own scores are kept on this device.</p>'; return; }
  try {
    const b = og.leaderboard('mystery_best'), [top, me] = await Promise.all([b.top({ limit: 10 }), b.me()]);
    if (!box()) return;
    if (!top.ok) { box().innerHTML = top.error === 'unavailable' ? '<p class="muted">The global leaderboard shows when you play Postcard Planet on OpenGame. Your own scores are kept on this device.</p>' : '<p class="muted">The leaderboard could not load just now. Try again later.</p>'; return; }
    const rows = top.value.entries.map((e) => `<tr class="${e.isMe ? 'me' : ''}"><td>#${e.rank}</td><td>${esc(e.name || 'Traveller')}</td><td>${e.score.toLocaleString()}</td></tr>`).join('');
    const mine = me.ok && me.value && !top.value.entries.some((e) => e.isMe) ? `<tr class="me"><td>#${me.value.rank}</td><td>You</td><td>${me.value.score.toLocaleString()}</td></tr>` : '';
    box().innerHTML = rows || mine ? `<table class="lb">${rows}${mine}</table><p class="muted">Each traveller's best single-day mystery score. Scores are sent by the game, not checked by a referee.</p>` : '<p class="muted">No scores yet. Yours could be first.</p>';
  } catch { if (box()) box().innerHTML = '<p class="muted">The leaderboard could not load just now.</p>'; }
}

// ---------------- photo mode ----------------
const FILTERS = {
  Original: { css: 'none', px: null },
  Warm: { css: 'sepia(.25) saturate(1.25) hue-rotate(-8deg)', px: (r, g, b) => [r * 1.08 + 10, g * 1.02 + 4, b * 0.88] },
  Cool: { css: 'saturate(.9) hue-rotate(12deg) brightness(1.04)', px: (r, g, b) => [r * 0.9, g * 1.0 + 4, b * 1.1 + 12] },
  Vintage: { css: 'sepia(.55) contrast(.9) brightness(1.06)', px: (r, g, b) => { const l = r * 0.3 + g * 0.59 + b * 0.11; return [l * 0.6 + r * 0.4 + 28, l * 0.6 + g * 0.4 + 16, l * 0.6 + b * 0.4 - 4]; } },
  Mono: { css: 'grayscale(1) contrast(1.1)', px: (r, g, b) => { const l = (r * 0.3 + g * 0.59 + b * 0.11 - 128) * 1.1 + 128; return [l, l, l]; } },
  Vivid: { css: 'saturate(1.6) contrast(1.08)', px: (r, g, b) => { const l = r * 0.3 + g * 0.59 + b * 0.11; return [l + (r - l) * 1.6, l + (g - l) * 1.6, l + (b - l) * 1.6]; } },
  Dream: { css: 'saturate(1.3) brightness(1.1) contrast(.9)', px: (r, g, b) => { const l = r * 0.3 + g * 0.59 + b * 0.11; return [(l + (r - l) * 1.3) * 0.9 + 32, (l + (g - l) * 1.3) * 0.9 + 24, (l + (b - l) * 1.3) * 0.9 + 40]; } },
};
$('filters').innerHTML = Object.keys(FILTERS).map((f) => `<button type="button" role="radio" data-f="${f}" aria-checked="${f === 'Original'}">${f}</button>`).join('');
for (const b of $('filters').querySelectorAll('button')) b.onclick = () => setFilter(b.dataset.f);
function setFilter(f) {
  S.filter = f; canvas.style.filter = S.photo ? FILTERS[f].css : '';
  for (const b of $('filters').querySelectorAll('button')) b.setAttribute('aria-checked', String(b.dataset.f === f));
}
function togglePhoto() { if (S.photo) exitPhoto(); else enterPhoto(); }
function enterPhoto() {
  if (S.mode === 'flying' || modalOpen()) return;
  S.photo = true; $('hud').classList.add('hidden'); $('photo-bar').hidden = false; setFilter(S.filter);
  $('snap').focus();
}
function exitPhoto() {
  if (!S.photo) return;
  S.photo = false; $('hud').classList.remove('hidden'); $('photo-bar').hidden = true; canvas.style.filter = '';
}
$('photo-close').onclick = exitPhoto;
$('snap').onclick = snap;
function drawPostcard(W, H) {
  renderNow();
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), m = Math.round(W * 0.024), ph = Math.round(H * 0.78);
  x.fillStyle = '#fffaf0'; x.fillRect(0, 0, W, H);
  // cover-crop the game view into the photo window
  const sw = canvas.width, sh = canvas.height, pw = W - m * 2, ar = pw / ph;
  let cw = sw, chh = sw / ar; if (chh > sh) { chh = sh; cw = sh * ar; }
  x.drawImage(canvas, (sw - cw) / 2, (sh - chh) / 2, cw, chh, m, m, pw, ph);
  const fx = FILTERS[S.filter].px;
  if (fx) {
    const img = x.getImageData(m, m, pw, ph), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const [r, g, b] = fx(d[i], d[i + 1], d[i + 2]); d[i] = r; d[i + 1] = g; d[i + 2] = b; }
    x.putImageData(img, m, m);
  }
  x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = 2; x.strokeRect(m, m, pw, ph);
  const lm = S.mode === 'island' ? S.lm : null, name = lm ? lm.name : 'Planet Earth', sub = lm ? `${lm.place}, ${lm.country}` : 'Seen from space';
  const ty = m + ph, rest = H - ty, fs = Math.round(H * 0.06);
  x.fillStyle = '#2c2a3a'; x.textBaseline = 'middle';
  x.font = `italic ${Math.round(fs * 0.45)}px Georgia, serif`; x.fillText('Greetings from', m + 6, ty + rest * 0.27);
  x.font = `800 ${fs}px ui-rounded, "Segoe UI", system-ui, sans-serif`;
  let size = fs; while (x.measureText(name).width > W * 0.62 && size > 16) { size -= 2; x.font = `800 ${size}px ui-rounded, "Segoe UI", system-ui, sans-serif`; }
  x.fillStyle = lm ? CONT_COLOR[lm.continent] : '#3f97cf'; x.fillText(name, m + 4, ty + rest * 0.56);
  x.fillStyle = '#6a6474'; x.font = `${Math.round(fs * 0.38)}px ui-rounded, system-ui, sans-serif`; x.fillText(sub, m + 6, ty + rest * 0.83);
  // postmark
  const cx = W - m - rest * 1.25, cy = ty + rest * 0.5, r = rest * 0.36;
  x.strokeStyle = 'rgba(123,92,255,.75)'; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(cx, cy, r * 0.78, 0, Math.PI * 2); x.stroke();
  x.fillStyle = 'rgba(123,92,255,.85)'; x.textAlign = 'center'; x.font = `700 ${Math.round(r * 0.26)}px ui-rounded, system-ui, sans-serif`;
  x.fillText('POSTCARD', cx, cy - r * 0.25); x.fillText('PLANET', cx, cy + r * 0.05); x.font = `${Math.round(r * 0.22)}px ui-monospace, monospace`; x.fillText(dayKey(), cx, cy + r * 0.38);
  for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(cx + r * 1.1, cy - r * 0.5 + i * r * 0.33); x.bezierCurveTo(cx + r * 1.5, cy - r * 0.7 + i * r * 0.33, cx + r * 1.7, cy - r * 0.3 + i * r * 0.33, cx + r * 2.1, cy - r * 0.5 + i * r * 0.33); x.stroke(); }
  x.textAlign = 'left';
  return c;
}
function snap() {
  sound.play('snap');
  const big = drawPostcard(1200, 800), small = drawPostcard(480, 320);
  const png = big.toDataURL('image/png'), thumb = small.toDataURL('image/jpeg', 0.78);
  const name = S.mode === 'island' ? S.lm.name : 'Planet Earth';
  save.cards.unshift({ name, date: dayKey(), img: thumb });
  save.cards = save.cards.slice(0, 12); persist();
  unlock('first_postcard'); track('postcard', { level: S.lm?.id || 'globe', mode: S.filter });
  exitPhoto();
  const file = `postcard-${(S.lm?.id || 'planet')}-${dayKey()}.png`;
  openModal('Your postcard', `<img id="post-img" alt="Your postcard from ${esc(name)}" src="${png}">
    <div class="row" style="margin-top:10px"><a class="dl" href="${png}" download="${file}"><button type="button" class="primary" tabindex="-1">Download</button></a><button type="button" id="pc-again">Take another</button></div>
    <p class="muted">A small copy is saved in your passport, on this device only.</p>`);
  $('pc-again').onclick = () => { closeModal(); enterPhoto(); };
}

// ---------------- settings + welcome ----------------
function openSettings() {
  const s = save.settings;
  openModal('Settings', `<div class="set">
    <label>Graphics <select id="st-gfx"><option value="auto">Auto (keeps it smooth)</option><option value="high">High</option><option value="low">Low (fastest)</option></select></label>
    <label>Calm motion (shorter flights, no stamp bounce) <input type="checkbox" id="st-calm" ${s.calm ? 'checked' : ''}></label>
    <label>Music <input type="range" id="st-music" min="0" max="100" step="5" value="${s.musicVol}"></label>
    <label>Sounds <input type="range" id="st-sound" min="0" max="100" step="5" value="${s.soundVol}"></label>
    <label>Show frame rate <input type="checkbox" id="st-fps" ${s.fps ? 'checked' : ''}></label>
    <div class="row"><button type="button" id="st-help">How to play</button><button type="button" id="st-reset">Reset progress</button></div>
    <p class="muted">Your stamps, mystery scores and postcards stay in this browser on this device. Nothing is uploaded, except your daily mystery score when you play on OpenGame, which goes to OpenGame's leaderboard (OpenGame's own privacy policy applies there). Everything else works offline.</p>
    <p class="muted">Map outlines from Natural Earth (public domain). Landmarks are simple toy models, not exact copies. Facts were checked against general knowledge.</p></div>`);
  $('st-gfx').value = s.gfx;
  $('st-gfx').onchange = (e) => { s.gfx = e.target.value; S.quality = 1; S.shadows = true; persist(); applySize(); };
  $('st-calm').onchange = (e) => { s.calm = e.target.checked; document.body.classList.toggle('calm', s.calm); persist(); };
  for (const [id, k] of [['st-music', 'musicVol'], ['st-sound', 'soundVol']]) { $(id).oninput = (e) => { s[k] = +e.target.value; sound.ensure(); sound.level(); }; $(id).onchange = () => { persist(); if (k === 'soundVol') sound.play('pick'); }; }
  $('st-fps').onchange = (e) => { s.fps = e.target.checked; $('fps').hidden = !s.fps; persist(); };
  $('st-help').onclick = openHelp;
  let armed = false;
  $('st-reset').onclick = (e) => {
    if (!armed) { armed = true; e.target.textContent = 'Tap again to erase everything'; return; }
    const keep = save.settings; Object.assign(save, freshSave(), { settings: keep, welcomed: true, guide: 99 }); persist();
    V.got = 0; F.met = F.follow = false; closeModal(); updateHud(); toast('Progress reset. A fresh passport!');
  };
}
const PIC = {
  spin: '<svg viewBox="0 0 90 60"><circle cx="45" cy="28" r="20" fill="#3f97cf"/><path d="M31 20q8-8 15-3t-2 9-13 2zM48 32q9-3 12 2t-9 8z" fill="#7cc86a"/><g class="a-drag"><use href="#hand" x="34" y="24"/></g></svg>',
  pin: '<svg viewBox="0 0 90 60"><path d="M45 50V26" stroke="#2c2a3a" stroke-width="3"/><circle cx="45" cy="18" r="9" fill="#ff6b5e"/><circle class="a-ring" cx="45" cy="18" r="13" fill="none" stroke="#ff6b5e" stroke-width="3"/><g class="a-tap"><use href="#hand" x="42" y="18"/></g></svg>',
  walk: '<svg viewBox="0 0 90 60"><g class="a-keys"><use href="#cap" x="35" y="6"/><use href="#cap" x="13" y="28"/><use href="#cap" x="35" y="28"/><use href="#cap" x="57" y="28"/></g><g fill="#2c2a3a" font-size="12" font-weight="800" text-anchor="middle"><text x="45" y="20">W</text><text x="23" y="42">A</text><text x="45" y="42">S</text><text x="67" y="42">D</text></g></svg>',
  tapwalk: '<svg viewBox="0 0 90 60"><ellipse cx="45" cy="44" rx="34" ry="11" fill="#7cc86a"/><ellipse class="a-ring" cx="52" cy="42" rx="11" ry="4" fill="none" stroke="#ff6b5e" stroke-width="3"/><g class="a-tap"><use href="#hand" x="49" y="40" transform="translate(0,-2)"/></g><circle cx="24" cy="30" r="5" fill="#f2c14e"/><path d="M20 36h8v9h-8z" fill="#2f9e8f"/></svg>',
  sign: '<svg viewBox="0 0 90 60"><path d="M45 56V34" stroke="#8a5a3b" stroke-width="5"/><rect x="24" y="10" width="42" height="26" rx="3" fill="#f6e7c1" stroke="#8a5a3b" stroke-width="3"/><path d="M31 18h28M31 24h28M31 30h16" stroke="#c9b48c" stroke-width="3"/><circle class="a-pop" cx="68" cy="38" r="11" fill="none" stroke="#d1495b" stroke-width="3" stroke-dasharray="4 2"/></svg>',
  wonder: '<svg viewBox="0 0 90 60"><path d="M45 6 60 54H30z" fill="#7b6a5c"/><ellipse cx="45" cy="54" rx="26" ry="5" fill="none" stroke="#f2a81d" stroke-width="3"/><g class="a-twinkle" fill="#f2c14e"><circle cx="22" cy="18" r="4"/><circle cx="68" cy="14" r="5"/><circle cx="74" cy="36" r="3.500"/><circle cx="16" cy="38" r="3.500"/><circle cx="45" cy="24" r="4"/></g></svg>',
  friend: '<svg viewBox="0 0 90 60"><ellipse cx="42" cy="40" rx="17" ry="11" fill="#e8742e"/><circle cx="59" cy="29" r="10" fill="#e8742e"/><path d="m51 22 2-9 6 6zM61 19l6-6 1 9z" fill="#e8742e"/><circle cx="62" cy="28" r="1.800" fill="#2c2a3a"/><path d="M30 46v9M40 48v7M52 46v9" stroke="#4a3a34" stroke-width="4"/><path d="M26 38q-14-4-10-18 8 4 14 14z" fill="#e8742e"/><path class="a-pop" d="M78 14c-3-6-11-2-6 4l6 6 6-6c5-6-3-10-6-4z" fill="#ff6b8a"/></svg>',
  keeps: '<svg viewBox="0 0 90 60"><g class="a-pop" fill="#f2c14e" stroke="#c98a12" stroke-width="1.500"><path id="st" d="m22 20 3 7 7 .500-5.500 4.500 2 7-6.500-4-6.500 4 2-7L12 27.500l7-.500z"/><path d="m45 10 3 7 7 .500-5.500 4.500 2 7-6.500-4-6.500 4 2-7L35 17.500l7-.500z"/><path d="m68 20 3 7 7 .500-5.500 4.500 2 7-6.500-4-6.500 4 2-7L58 27.500l7-.500z"/></g></svg>',
  next: '<svg viewBox="0 0 90 60"><path d="M12 46Q45 2 78 40" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 5"/><circle cx="12" cy="46" r="6" fill="#f2c14e"/><circle cx="78" cy="42" r="6" fill="#ff6b5e"/><path class="a-fly" d="m36 22 20-6-7 18-4-8z" fill="#7b5cff"/></svg>',
};
const TOUCH = matchMedia('(pointer: coarse)').matches;
function openHelp() {
  const t = (pic, word) => `<figure class="how">${PIC[pic]}<figcaption>${word}</figcaption></figure>`;
  openModal('How to play', `<div class="hows">${t('spin', 'Spin')}${t('pin', 'Pick a place')}${t(TOUCH ? 'tapwalk' : 'walk', 'Walk')}${t('sign', 'Read, get a stamp')}${t('wonder', 'Bring it to life')}${t('friend', 'Make a friend')}${t('keeps', 'Find 3 keepsakes')}${t('next', 'Next trip')}</div>
    <p class="muted">No timer and no way to fail. Keys: E use, Q/R turn, N next, P photo, M mystery, F search, B passport.</p>
    <div class="row"><button type="button" class="primary" id="hp-ok" autofocus>Got it</button><button type="button" id="hp-guide">Show me around</button></div>`);
  $('hp-ok').onclick = closeModal; $('hp-guide').onclick = () => { guideSpin = 0; guideStart = orbit.lon; closeModal(); guideStep(S.mode === 'island' ? 2 : 0); };
}

// ---------------- the guide: pictures and pointing, hardly any words ----------------
// 0 spin, 1 pick a pin, 2 read the sign, 3 bring the landmark to life, 4 meet the friend, 5 next trip
const GUIDE = [['spin', 'Spin the globe'], ['pin', 'Pick a place'], ['walk', 'Follow the footprints'], ['wonder', 'Bring it to life'], ['friend', 'Say hello'], ['next', 'Next trip']];
let guideT = 0, guideRoute = null, guideKey = '', guidePin = null, guideSpin = 0, guideStart = 0;
function guideOn() { return save.guide < GUIDE.length && !S.guessing; }
function guideStep(n) { save.guide = n; guideT = 0; guideRoute = null; guidePin = null; persist(); if (n >= GUIDE.length) { save.welcomed = true; persist(); } updateHud(); }
$('guide-skip').onclick = () => { guideStep(99); canvas.focus(); };
function updateGuide(dt, now) {
  const on = guideOn() && !modalOpen() && !S.photo && S.mode !== 'flying';
  $('guide').hidden = !on; const pt = $('point'), hide = () => { pt.hidden = true; };
  if (!on) { hide(); trail.show(null); return; }
  guideT += dt;
  let g = save.guide;
  // what you do always moves the guide along, in any order
  if (g < 2 && S.mode === 'island') { guideStep(2); g = 2; }
  if (g >= 2 && g < 5) {
    if (S.mode === 'globe') g = 1; // back on the globe: pick a place again
    else { const d = islandDone(save, S.lm.id), want = !d.stamp ? 2 : !d.wonder ? 3 : fx.on ? -1 : !d.friend ? 4 : 5; if (want !== g && want > 0) { guideStep(want); g = want; } if (want < 0) { $('guide').hidden = true; hide(); trail.show(null); return; } }
  }
  if (g === 0) { guideSpin += Math.abs(orbit.lon - guideStart) < 40 && (drag?.moved || keys.size) ? Math.abs(orbit.lon - guideStart) : 0; guideStart = orbit.lon; if (guideSpin > 25) { guideStep(1); g = 1; } }
  const near = S.mode === 'island' ? nearest() : null, use = near && near.kind === ['', '', 'sign', 'wonder', 'friend'][g];
  const key = `${g}|${use}|${S.selected ? 1 : 0}`;
  if (key !== guideKey) {
    guideKey = key;
    const [pic, word] = GUIDE[g];
    $('guide-pic').innerHTML = use ? PIC[pic === 'walk' ? 'sign' : pic] : PIC[pic === 'walk' && TOUCH ? 'tapwalk' : pic];
    $('guide-word').textContent = g === 1 && S.selected ? 'Fly there' : use ? (g === 2 ? 'Read it' : word) : word;
    $('guide-dots').innerHTML = GUIDE.map((_, i) => `<i class="${i < g ? 'ok' : i === g ? 'now' : ''}"></i>`).join('');
  }
  $('pc-go').classList.toggle('pulse', g === 1 && !!S.selected); $('action').classList.toggle('pulse', !!use);
  document.querySelector('[data-act="next"]').classList.toggle('pulse', g === 5);
  // the pointing hand: over the globe, a pin or the thing to use
  const at = (x, y, cls) => { pt.hidden = false; pt.className = cls; pt.style.left = `${x}px`; pt.style.top = `${y}px`; };
  if (g === 0) at(window.innerWidth / 2, window.innerHeight * 0.52, 'drag');
  else if (g === 1 && !S.selected) {
    const dir = gCam.position.clone().normalize(), front = (i) => globe.pinPos[i].head.clone().normalize().dot(dir), shown = shownSet();
    const inside = (i) => { const q = globe.pinPos[i].head.clone().project(gCam); return Math.abs(q.x) < 0.8 && Math.abs(q.y) < 0.6; };
    if (guidePin === null || front(guidePin) < 0.72 || !inside(guidePin) || !shown.has(LANDMARKS[guidePin].id)) { let b = -1; LANDMARKS.forEach((l, i) => { if (shown.has(l.id) && (b < 0 || front(i) > front(b))) b = i; }); guidePin = b < 0 ? null : b; }
    if (guidePin === null) hide(); else { const v = globe.pinPos[guidePin].head.clone().project(gCam); at((v.x + 1) / 2 * window.innerWidth, (1 - v.y) / 2 * window.innerHeight, 'tap'); }
  } else hide();
  // footprints to the next thing
  const goal = g === 2 ? { x: SIGN.x - 0.7, z: SIGN.z + 1.2 } : g === 3 ? V.pad : g === 4 ? F : null;
  if (goal && !use && cam.wide < 0.5) {
    if (!guideRoute || guideT > 0.4) { guideRoute = findRoute(foot, cells, P, goal); guideT = 0; }
    trail.show([{ x: P.x, z: P.z }, ...guideRoute], save.settings.calm ? 0 : now / 1000);
  } else trail.show(null);
}

// ---------------- main loop ----------------
let last = performance.now(), firstFrame = true;
function renderNow() { renderer.render(S.mode === 'island' ? iScene : gScene, S.mode === 'island' ? iCam : gCam); }
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (S.hostPaused) return;
  const pad = pollPad();
  if (S.mode === 'globe' || S.mode === 'flying') updateGlobe(dt, pad);
  else updateIsland(dt, pad, now);
  updateGuide(dt, now);
  renderNow();
  autoQuality(dt);
  perf.fpsT += dt; perf.fpsN++;
  if (perf.fpsT > 0.5) { if (save.settings.fps) $('fps').textContent = `${Math.round(perf.fpsN / perf.fpsT)} fps · ${renderer.info.render.calls} draws`; perf.fpsT = 0; perf.fpsN = 0; }
  if (firstFrame) { firstFrame = false; $('loading').classList.add('gone'); $('hud').classList.remove('hidden'); sdkReady.then(() => { if (sdkOk) og.ready(); }); if (!storageOk) toast('This browser is not keeping progress, so stamps last until you close the page.', 4000); }
}
function updateGlobe(dt, pad) {
  if (fly) {
    fly.t = Math.min(1, fly.t + dt / fly.dur);
    const e = ease(fly.t);
    orbit.lat = fly.lat0 + (fly.lat1 - fly.lat0) * e; orbit.lon = fly.lon0 + (fly.lon1 - fly.lon0) * e;
    orbit.dist = fly.d0 + (fly.d1 - fly.d0) * e + Math.sin(e * Math.PI) * fly.bump;
    if (fly.t >= 1) { const lm = fly.lm; fly = null; S.mode = 'globe'; if (lm) landFlight(lm); else updateHud(); }
  } else if (!modalOpen()) {
    const kx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) + pad.x;
    const ky = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - pad.y;
    if (kx || ky) { orbit.lon += kx * 70 * dt * (orbit.dist / 32); orbit.lat = Math.max(-80, Math.min(80, orbit.lat + ky * 50 * dt * (orbit.dist / 32))); orbit.vlon = orbit.vlat = 0; }
    if (!drag) { orbit.lon += orbit.vlon * dt; orbit.lat = Math.max(-80, Math.min(80, orbit.lat + orbit.vlat * dt)); const k = Math.exp(-dt * 4); orbit.vlon *= k; orbit.vlat *= k; }
    if (!drag && !S.selected && !S.guessing && !(save.guide === 1) && !kx && !ky && Math.abs(orbit.vlon) < 0.5 && !save.settings.calm) orbit.lon += dt * 2.5; // a gentle idle spin
  }
  const z = Math.max(0.5, Math.min(1, orbit.dist / 30));
  if (Math.abs(z - pinZoom) > 0.03) { pinZoom = z; paintPins(); }
  globe.clouds.rotation.y += dt * (save.settings.calm ? 0.004 : 0.012);
  placeGlobeCam();
}
const tmpO = new THREE.Object3D();
function updateIsland(dt, pad, now) {
  const mod = modalOpen();
  // camera turn (Q/R or bumpers)
  const turnBy = (keys.has('KeyQ') ? 1 : 0) - (keys.has('KeyR') ? 1 : 0) + (pad.turn || 0);
  if (!mod && turnBy) cam.yaw += turnBy * 1.9 * dt;
  let ix = 0, iy = 0;
  if (!mod && !(S.photo && false)) {
    ix = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) + pad.x;
    iy = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - pad.y;
  }
  let mx = 0, mz = 0;
  if (ix || iy) {
    P.route = null; P.auto = null; cam.intro = 0;
    const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
    mx = ix * Math.cos(cam.yaw) - iy * Math.sin(cam.yaw); mz = -ix * Math.sin(cam.yaw) - iy * Math.cos(cam.yaw);
  } else if (P.route && !mod) {
    const goal = P.auto === 'friend' ? F : null; // the friend may have wandered on
    const n = P.route[0], dx = n.x - P.x, dz = n.z - P.z, d = Math.hypot(dx, dz);
    if (goal && Math.hypot(goal.x - P.x, goal.z - P.z) < 1.7) P.route = null;
    else if (d < Math.max(0.2, 5 * dt)) { P.route.shift(); if (!P.route.length) P.route = null; }
    else { mx = dx / d; mz = dz / d; }
    if (!P.route) { const want = P.auto; P.auto = null; if (want && nearest()?.kind === want) interact(); }
  }
  const speed = 5;
  if (mx || mz) {
    const ok = moveBy(mx * speed * dt, mz * speed * dt);
    if (!ok && P.route) { P.stuck += dt; if (P.stuck > 0.6) { P.route = null; P.auto = null; } }
    if (!ok && ix === 0 && iy === 0 && !P.route) P.walk = 0;
    const want = Math.atan2(mx, mz);
    turn(P, want, dt * 12);
    P.walk += dt * 10;
  } else P.walk = 0;
  const y = groundY(P.x, P.z);
  player.position.set(P.x, y + (P.walk ? Math.abs(Math.sin(P.walk)) * 0.08 : 0), P.z);
  player.rotation.y = P.face;
  const sw = P.walk ? Math.sin(P.walk) * 0.6 : 0;
  player.children[1].rotation.x = sw; player.children[2].rotation.x = -sw;
  if (!mod && !S.photo) takeKeeps();
  const t = now / 1000, still = save.settings.calm;
  updateFriend(dt, t);
  // camera: wide on arrival and while the landmark comes alive, close otherwise
  cam.intro = Math.max(0, cam.intro - dt);
  const wide = cam.intro > 0 || (fx.on && !P.walk && !S.photo) ? 1 : 0; cam.wide += Math.sign(wide - cam.wide) * Math.min(Math.abs(wide - cam.wide), dt * (wide ? 1.3 : 1.1));
  const goal = camGoal(), k = 1 - Math.exp(-dt * 8);
  cam.x += (goal.x - cam.x) * k; cam.y += (goal.y - cam.y) * k; cam.z += (goal.z - cam.z) * k;
  cam.lx = goal.tx; cam.ly = goal.ty; cam.lz = goal.tz;
  iCam.position.set(cam.x, cam.y, cam.z); iCam.lookAt(cam.lx, cam.ly, cam.lz);
  world.yaw = cam.yaw; fx.update(dt, land, world);
  // floating icons only over what is left to do; none in photos
  const d = islandDone(save, S.lm.id), show = !S.photo, bob = still ? 0 : Math.sin(now / 400) * 0.14;
  icons.sign.visible = show && !d.stamp; icons.sign.position.y = 3 + bob;
  icons.wonder.visible = show && !d.wonder && !fx.on; icons.wonder.position.y = 2.3 + bob;
  icons.friend.visible = show && !d.friend && !F.met; friendMesh.geometry.boundingBox || friendMesh.geometry.computeBoundingBox(); icons.friend.position.set(F.x, friendMesh.geometry.boundingBox.max.y + 0.95 + bob, F.z);
  padMesh.visible = show && !fx.on; padMesh.scale.setScalar(still ? 1 : 1 + Math.sin(now / 300) * 0.07); padMesh.position.y = 0.09;
  let left = 0;
  V.keeps.forEach((p, i) => { const on = !(V.got & (1 << i)); if (on) left++; tmpO.position.set(p.x, 0.85 + (still ? 0 : Math.sin(now / 500 + i) * 0.1), p.z); tmpO.rotation.set(0, still ? 0 : t * 1.6 + i, 0); tmpO.scale.setScalar(on ? 1.25 : 0.0001); tmpO.updateMatrix(); stars.setMatrixAt(i, tmpO.matrix); });
  stars.visible = left > 0; stars.instanceMatrix.needsUpdate = true;
  const n = !mod && !S.photo ? nearest() : null;
  $('action').hidden = !n; if (n) $('action-text').textContent = n.text;
}

// ---------------- start ----------------
document.body.classList.toggle('calm', !!save.settings.calm);
$('fps').hidden = !save.settings.fps;
applySize(); placeGlobeCam(); updateHud();
if (save.lastId && byId[save.lastId]) { orbit.lat = Math.max(-70, Math.min(70, byId[save.lastId].lat)); orbit.lon = byId[save.lastId].lon; }
// compile every shader once behind the loading screen so the first flight does not hitch
enterIsland(LANDMARKS[0], true); snapCam();
fx.warm(true); trail.m.visible = true; renderer.render(iScene, iCam); fx.warm(false); trail.m.visible = false;
S.mode = 'globe'; S.lm = null; globe.warm(true); renderer.render(gScene, gCam); globe.warm(false); updateHud();
requestAnimationFrame(frame);

// test hook (used by tests/browser-test.mjs)
window.__pp = {
  get state() { return { mode: S.mode, lm: S.lm?.id || null, selected: S.selected?.id || null, x: P.x, z: P.z, stamps: stampCount(), photo: S.photo, guessing: S.guessing, modal: modalOpen() ? $('modal-title').textContent : null, quality: S.quality, shadows: S.shadows, orbit: { ...orbit } }; },
  sign: SIGN, spawn: SPAWN, touch: TOUCH,
  get play() { return { pad: V.pad, keeps: V.keeps, got: V.got, friend: { x: F.x, z: F.z, met: F.met, follow: F.follow }, fx: fx.on ? fx.play.fx : null, wide: cam.wide, mood: fx.mood, trail: trail.m.visible, guide: save.guide, route: !!P.route, done: S.lm ? islandDone(save, S.lm.id) : null }; },
  audio: () => ({ on: !!sound.ctx, state: sound.ctx?.state || null, tune: sound.music?.name || null, bar: sound.music?.bar || 0, music: sound.mus?.gain.value, sfx: sound.sfx?.gain.value, master: sound.master?.gain.value }),
  Music,
  mystery: () => mysteryFor(dayKey()).id,
  progs: () => renderer.info.programs.map((p) => p.name + ':' + p.cacheKey.length),
  info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, programs: renderer.info.programs?.length || 0 }),
  pinScreen(id) { const i = LANDMARKS.findIndex((l) => l.id === id), v = globe.pinPos[i].head.clone().project(gCam); return { x: (v.x + 1) / 2 * window.innerWidth, y: (1 - v.y) / 2 * window.innerHeight }; },
  lookAt(lat, lon) { orbit.lat = lat; orbit.lon = lon; orbit.vlat = orbit.vlon = 0; },
  screenOf(lat, lon) { const v = new THREE.Vector3(...latLonToXYZ(lat, lon, R + 0.1)).project(gCam); return { x: (v.x + 1) / 2 * window.innerWidth, y: (1 - v.y) / 2 * window.innerHeight }; },
  groundScreen(x, z) { const v = new THREE.Vector3(x, 0, z).project(iCam); return { x: (v.x + 1) / 2 * window.innerWidth, y: (1 - v.y) / 2 * window.innerHeight }; },
  sdk: () => sdkOk,
  board: async () => { const b = og.leaderboard('mystery_best'); return { top: await b.top({ limit: 10 }), me: await b.me() }; },
  shown: () => shownSet().size,
  cards: () => save.cards.length,
  enter(id) { closeModal(); enterIsland(byId[id]); cam.intro = 0; cam.wide = 0; snapCam(); },
  near() { cam.dist = 7; snapCam(); }, // close-up, for pictures
  wonder() { doWonder(); }, put(x, z) { P.x = x; P.z = z; P.route = null; }, fxTime(t) { fx.t = t; cam.wide = 1; snapCam(); },
};
