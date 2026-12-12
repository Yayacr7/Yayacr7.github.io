// Postcard Planet: a cozy travel journal on a toy globe.
import * as THREE from 'three';
import { og } from '@opengamehq/sdk';
import manifest from '../opengame.json';
import { LANDMARKS, CONTINENTS } from './data.js';
import { rankFor, dayKey, mysteryFor, mysteryClues, mysteryScore, searchLandmarks, nextLandmark, distanceKm, latLonToXYZ } from './geo.js';
import { makeGlobe, R } from './globe.js';
import { buildIsland, Kit, SIGN, SPAWN, DESERT, groundY, isBlocked } from './models.js';

const $ = (id) => document.getElementById(id);
const byId = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));
const CONT_COLOR = { Europe: '#d1495b', Asia: '#e07a1f', Africa: '#8a6d1d', 'North America': '#2f7fb5', 'South America': '#2f9e57', Oceania: '#7b5cff' };
const MAILBOX = { x: -SIGN.x, z: SIGN.z + 0.4 };

// ---------------- save (device only) ----------------
const SAVE_KEY = 'postcardplanet.save.v1';
let storageOk = true;
function freshSave() { return { v: 1, stamps: {}, mystery: {}, cards: [], settings: { gfx: 'auto', calm: false, sound: true, fps: false }, welcomed: false, lastId: null }; }
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshSave();
    const s = JSON.parse(raw), f = freshSave();
    if (!s || typeof s !== 'object') return f;
    return { ...f, ...s, settings: { ...f.settings, ...(s.settings || {}) }, stamps: s.stamps || {}, mystery: s.mystery || {}, cards: Array.isArray(s.cards) ? s.cards : [] };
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
    og.onPause((p) => { S.hostPaused = p; });
    og.audio.onHostMute((m) => { sound.hostMuted = m; });
  } catch { sdkOk = false; }
})();
function track(name, props) { if (sdkOk) { try { og.track(name, props); } catch { /* ignore */ } } }
async function unlock(id) { if (!sdkOk) return; try { await og.achievements.unlock(id); } catch { /* ignore */ } }

// ---------------- sound (tiny synth, no files) ----------------
const sound = {
  ctx: null, hostMuted: false,
  ensure() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* none */ } } if (this.ctx?.state === 'suspended') this.ctx.resume(); },
  play(kind) {
    if (!save.settings.sound || this.hostMuted || !this.ctx) return;
    const t = this.ctx.currentTime, notes = { stamp: [523, 659, 784, 1047], click: [880], whoosh: [220, 330], rank: [523, 659, 784, 988, 1175], snap: [1400, 900], guess: [392, 523] }[kind] || [660];
    notes.forEach((f, i) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = kind === 'whoosh' ? 'sine' : 'triangle'; o.frequency.value = f;
      const s = t + i * (kind === 'click' ? 0 : 0.08);
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.12, s + 0.01); g.gain.exponentialRampToValueAtTime(0.001, s + (kind === 'whoosh' ? 0.5 : 0.35));
      o.connect(g).connect(this.ctx.destination); o.start(s); o.stop(s + 0.6);
    });
  },
};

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
iScene.add(new THREE.HemisphereLight(0xffffff, 0x88aa77, 1.5));
const iSun = new THREE.DirectionalLight(0xfff0d8, 2.2);
iSun.position.set(12, 22, 9); iSun.castShadow = true;
iSun.shadow.mapSize.set(1024, 1024);
Object.assign(iSun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 60 });
iSun.shadow.bias = -0.0008; iSun.shadow.normalBias = 0.03;
iScene.add(iSun, iSun.target);
const water = new THREE.Mesh(new THREE.CircleGeometry(140, 48).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: 0x55b8e0, gradientMap: gradient }));
water.position.y = -0.55; water.receiveShadow = true; iScene.add(water);
const islandMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradient });
let islandMesh = null, foot = [];
const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshToonMaterial({ color: 0xff6b5e, gradientMap: gradient, emissive: 0x552010 }));
marker.position.set(SIGN.x, 3, SIGN.z); iScene.add(marker);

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
const P = { x: 0, z: 0, face: Math.PI, walk: 0, target: null, stuck: 0, autoRead: false };
const cam = { yaw: 0, yawV: 0, dist: 16, pitch: 0.5, x: 0, y: 6, z: 12 };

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
  let hint;
  if (S.mode === 'island') hint = 'WASD/arrows walk · click the ground to walk there · E use · Q/R turn camera · N next · P photo';
  else if (S.guessing) hint = 'Mystery: click the globe where you think the secret place is · M for the clues';
  else hint = `Drag to spin · wheel to zoom · click a pin · N next landmark · M mystery${S.filterCont ? ` · showing ${S.filterCont} only (F to change)` : ''}`;
  $('hint').textContent = hint;
  paintPins();
}
function shownSet() {
  if (S.guessing) return new Set();
  return new Set(searchLandmarks('', S.filterCont).filter((l) => !S.unstampedOnly || !save.stamps[l.id]).map((l) => l.id));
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
function enterIsland(lm, warm = false) {
  if (islandMesh) { iScene.remove(islandMesh); islandMesh.geometry.dispose(); }
  const seed = [...lm.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
  const built = buildIsland(lm, seeded(seed));
  islandMesh = new THREE.Mesh(built.geometry, islandMat); islandMesh.castShadow = true; islandMesh.receiveShadow = true;
  iScene.add(islandMesh); foot = built.foot;
  const dry = DESERT.has(lm.kind);
  iScene.background.setHex(dry ? SKY_DRY : SKY); iScene.fog.color.setHex(dry ? SKY_DRY : SKY);
  S.lm = lm; S.mode = 'island';
  if (warm) return;
  save.lastId = lm.id; persist();
  P.x = SPAWN.x; P.z = SPAWN.z; P.face = Math.PI; P.target = null;
  cam.yaw = 0; cam.yawV = 0; cam.dist = 14.5; cam.pitch = 0.5; snapCam();
  marker.visible = !save.stamps[lm.id];
  updateHud(); track('visit', { level: lm.id });
  canvas.focus();
}
function leaveIsland(silent) {
  if (S.mode !== 'island') return;
  const lm = S.lm;
  orbit.lat = Math.max(-70, Math.min(70, lm.lat)); orbit.lon = lm.lon; orbit.dist = 18;
  S.mode = 'globe'; S.lm = null; P.target = null;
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
function snapCam() {
  const tx = P.x, ty = groundY(P.x, P.z) + 1.3, tz = P.z;
  cam.x = tx + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist; cam.y = ty + Math.sin(cam.pitch) * cam.dist; cam.z = tz + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist;
  iCam.position.set(cam.x, cam.y, cam.z); iCam.lookAt(tx, ty, tz);
}
function nearest() {
  const dS = Math.hypot(P.x - SIGN.x, P.z - SIGN.z), dM = Math.hypot(P.x - MAILBOX.x, P.z - MAILBOX.z);
  if (dS < 2.4) return { kind: 'sign', text: save.stamps[S.lm.id] ? 'Read the sign again' : 'Read the sign' };
  if (dM < 2.2) return { kind: 'mail', text: 'Open your postcards' };
  if (P.z > 11.9 && Math.abs(P.x) < 1.2) return { kind: 'dock', text: 'Back to the globe' };
  return null;
}
function interact() {
  if (S.mode !== 'island' || modalOpen() || S.photo) return;
  const n = nearest();
  if (!n) return;
  if (n.kind === 'sign') readSign();
  else if (n.kind === 'mail') openPassport('cards');
  else if (n.kind === 'dock') leaveIsland(false);
}
$('action').onclick = interact;

function readSign() {
  const lm = S.lm, isNew = !save.stamps[lm.id], before = rankFor(stampCount()).rank;
  if (isNew) { save.stamps[lm.id] = dayKey(); persist(); marker.visible = false; sound.play('stamp'); }
  const after = rankFor(stampCount()), rankUp = after.rank.name !== before.name;
  if (rankUp) setTimeout(() => sound.play('rank'), 500);
  const date = save.stamps[lm.id];
  const html = `<p class="muted">${esc(lm.place)}, ${esc(lm.country)} · ${esc(lm.continent)}</p>
    <p class="fact">${esc(lm.fact)}</p>
    <div class="big-stamp ${isNew ? 'anim' : ''}" style="border-color:${CONT_COLOR[lm.continent]};color:${CONT_COLOR[lm.continent]}">${esc(lm.name)}<br><small>${esc(date)}</small></div>
    <p style="text-align:center">${isNew ? '<b>Stamped!</b> ' : 'Already in your passport. '}${rankUp ? `You are now <b>${esc(after.rank.name)}</b>! ` : ''}${after.next ? `${after.toNext} more to ${esc(after.next.name)}.` : 'Your passport is complete.'}</p>
    <div class="row" style="justify-content:center"><button type="button" class="primary" id="sg-next" autofocus>Next landmark (N)</button><button type="button" id="sg-stay">Keep exploring</button></div>`;
  openModal(lm.name, html);
  $('sg-next').onclick = goNext; $('sg-stay').onclick = closeModal;
  if (isNew) {
    updateHud(); track('stamp', { level: lm.id, score: stampCount() });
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
    const r = Math.hypot(tx, tz);
    if (r > 12 && !(tz > 11.5 && Math.abs(tx) < 1)) { tx *= 12 / r; tz *= 12 / r; }
    P.target = { x: tx, z: tz }; P.stuck = 0;
    P.autoRead = Math.hypot(tx - SIGN.x, tz - SIGN.z) < 1.6;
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
  const tabs = `<div class="tabs" role="tablist"><button type="button" role="tab" data-t="stamps" aria-selected="${tab === 'stamps'}">Stamps</button><button type="button" role="tab" data-t="cards" aria-selected="${tab === 'cards'}">Postcards (${save.cards.length})</button></div>`;
  let body = '';
  if (tab === 'stamps') {
    body = CONTINENTS.map((c) => `<div class="cont">${c}</div><div class="stamps">${LANDMARKS.filter((l) => l.continent === c).map((l, i) => {
      const got = save.stamps[l.id];
      return got ? `<button type="button" class="stamp got" data-id="${l.id}" style="--c:${CONT_COLOR[c]};--r:${(i % 5) * 4 - 8}deg" title="Fly to ${esc(l.name)}">${esc(l.name)}<small>${esc(got)}</small></button>`
        : `<button type="button" class="stamp" data-id="${l.id}" title="Fly to ${esc(l.name)}">${esc(l.name)}</button>`;
    }).join('')}</div>`).join('');
  } else {
    body = save.cards.length ? `<div class="cards">${save.cards.map((c, i) => `<figure><img src="${c.img}" alt="Postcard from ${esc(c.name)}"><figcaption><span>${esc(c.name)} · ${esc(c.date)}</span><span><a href="${c.img}" download="postcard-${i + 1}.jpg">Save</a> · <a href="#" data-del="${i}">Remove</a></span></figcaption></figure>`).join('')}</div>
      <p class="muted">Small copies are kept on this device. Use “Download” right after making a postcard for the full-size picture.</p>`
      : '<p>No postcards yet. Press <b>P</b> anywhere for photo mode, pick a filter and make one.</p>';
  }
  openModal('Passport', head + tabs + body);
  for (const b of $('modal-body').querySelectorAll('[data-t]')) b.onclick = () => openPassport(b.dataset.t);
  for (const b of $('modal-body').querySelectorAll('.stamp')) b.onclick = () => flyTo(byId[b.dataset.id]);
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
    <label>Sound <input type="checkbox" id="st-sound" ${s.sound ? 'checked' : ''}></label>
    <label>Show frame rate <input type="checkbox" id="st-fps" ${s.fps ? 'checked' : ''}></label>
    <div class="row"><button type="button" id="st-help">How to play</button><button type="button" id="st-reset">Reset progress</button></div>
    <p class="muted">Your stamps, mystery scores and postcards stay in this browser on this device. Nothing is uploaded, except your daily mystery score when you play on OpenGame, which goes to OpenGame's leaderboard (OpenGame's own privacy policy applies there). Everything else works offline.</p>
    <p class="muted">Map outlines from Natural Earth (public domain). Landmarks are simple toy models, not exact copies. Facts were checked against general knowledge.</p></div>`);
  $('st-gfx').value = s.gfx;
  $('st-gfx').onchange = (e) => { s.gfx = e.target.value; S.quality = 1; S.shadows = true; persist(); applySize(); };
  $('st-calm').onchange = (e) => { s.calm = e.target.checked; document.body.classList.toggle('calm', s.calm); persist(); };
  $('st-sound').onchange = (e) => { s.sound = e.target.checked; persist(); };
  $('st-fps').onchange = (e) => { s.fps = e.target.checked; $('fps').hidden = !s.fps; persist(); };
  $('st-help').onclick = openWelcome;
  let armed = false;
  $('st-reset').onclick = (e) => {
    if (!armed) { armed = true; e.target.textContent = 'Tap again to erase everything'; return; }
    const keep = save.settings; Object.assign(save, freshSave(), { settings: keep, welcomed: true }); persist();
    marker.visible = true; closeModal(); updateHud(); toast('Progress reset. A fresh passport!');
  };
}
function openWelcome() {
  openModal('Welcome to Postcard Planet', `<p>Spin the toy globe and fly to 43 famous landmarks. Each one is a little island you can walk around.</p>
    <ul><li><b>Read the sign</b> on each island to learn a fact and get a passport stamp.</li>
    <li>Collect stamps to rank up: Bronze, Silver, Gold, Platinum and Diamond.</li>
    <li><b>Daily Mystery</b> (M): one secret place for everyone, three clues, one guess.</li>
    <li><b>Photo mode</b> (P): pick a filter and make a postcard.</li></ul>
    <p class="muted">Drag to spin, wheel or pinch to zoom, click pins and the ground. WASD or arrows walk, E uses, Q/R turn the camera, N goes to the next landmark. There is no timer while you explore and no way to fail.</p>
    <div class="row"><button type="button" class="primary" id="wl-go" autofocus>Start exploring</button></div>`, () => { save.welcomed = true; persist(); });
  $('wl-go').onclick = closeModal;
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
  renderNow();
  autoQuality(dt);
  perf.fpsT += dt; perf.fpsN++;
  if (perf.fpsT > 0.5) { if (save.settings.fps) $('fps').textContent = `${Math.round(perf.fpsN / perf.fpsT)} fps · ${renderer.info.render.calls} draws`; perf.fpsT = 0; perf.fpsN = 0; }
  if (firstFrame) { firstFrame = false; $('loading').classList.add('gone'); $('hud').classList.remove('hidden'); sdkReady.then(() => { if (sdkOk) og.ready(); }); if (!save.welcomed) openWelcome(); if (!storageOk) toast('This browser is not keeping progress, so stamps last until you close the page.', 4000); }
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
    if (!drag && !S.selected && !S.guessing && !kx && !ky && Math.abs(orbit.vlon) < 0.5 && !save.settings.calm) orbit.lon += dt * 2.5; // a gentle idle spin
  }
  const z = Math.max(0.5, Math.min(1, orbit.dist / 30));
  if (Math.abs(z - pinZoom) > 0.03) { pinZoom = z; paintPins(); }
  globe.clouds.rotation.y += dt * (save.settings.calm ? 0.004 : 0.012);
  placeGlobeCam();
}
function updateIsland(dt, pad, now) {
  const mod = modalOpen();
  // camera turn (Q/R or bumpers)
  const turn = (keys.has('KeyQ') ? 1 : 0) - (keys.has('KeyR') ? 1 : 0) + (pad.turn || 0);
  if (!mod && turn) cam.yaw += turn * 1.9 * dt;
  let ix = 0, iy = 0;
  if (!mod && !(S.photo && false)) {
    ix = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) + pad.x;
    iy = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - pad.y;
  }
  let mx = 0, mz = 0;
  if (ix || iy) {
    P.target = null;
    const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
    mx = ix * Math.cos(cam.yaw) - iy * Math.sin(cam.yaw); mz = -ix * Math.sin(cam.yaw) - iy * Math.cos(cam.yaw);
  } else if (P.target && !mod) {
    const dx = P.target.x - P.x, dz = P.target.z - P.z, d = Math.hypot(dx, dz);
    const stopAt = P.autoRead ? 1.8 : 0.25;
    if (d < stopAt) { P.target = null; if (P.autoRead) { P.autoRead = false; if (nearest()?.kind === 'sign') readSign(); } }
    else { mx = dx / d; mz = dz / d; }
  }
  const speed = 5;
  if (mx || mz) {
    const ok = moveBy(mx * speed * dt, mz * speed * dt);
    if (!ok && P.target) { P.stuck += dt; if (P.stuck > 0.6) { P.target = null; P.autoRead = false; } }
    const want = Math.atan2(mx, mz);
    let dA = ((want - P.face + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    P.face += dA * Math.min(1, dt * 12);
    P.walk += dt * 10;
  } else P.walk = 0;
  const y = groundY(P.x, P.z);
  player.position.set(P.x, y + (P.walk ? Math.abs(Math.sin(P.walk)) * 0.08 : 0), P.z);
  player.rotation.y = P.face;
  const sw = P.walk ? Math.sin(P.walk) * 0.6 : 0;
  player.children[1].rotation.x = sw; player.children[2].rotation.x = -sw;
  // follow camera
  const tx = P.x, ty = y + 1.3, tz = P.z;
  const wx = tx + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist, wy = ty + Math.sin(cam.pitch) * cam.dist, wz = tz + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist;
  const k = 1 - Math.exp(-dt * 8);
  cam.x += (wx - cam.x) * k; cam.y += (wy - cam.y) * k; cam.z += (wz - cam.z) * k;
  iCam.position.set(cam.x, cam.y, cam.z); iCam.lookAt(tx, ty, tz);
  marker.position.y = 3 + (save.settings.calm ? 0 : Math.sin(now / 400) * 0.18); marker.rotation.y += dt * 1.5;
  const n = !mod && !S.photo ? nearest() : null;
  $('action').hidden = !n; if (n) $('action-text').textContent = n.text;
}

// ---------------- start ----------------
document.body.classList.toggle('calm', !!save.settings.calm);
$('fps').hidden = !save.settings.fps;
applySize(); placeGlobeCam(); updateHud();
if (save.lastId && byId[save.lastId]) { orbit.lat = Math.max(-70, Math.min(70, byId[save.lastId].lat)); orbit.lon = byId[save.lastId].lon; }
// compile every shader once behind the loading screen so the first flight does not hitch
enterIsland(LANDMARKS[0], true); snapCam(); renderer.render(iScene, iCam);
S.mode = 'globe'; S.lm = null; globe.warm(true); renderer.render(gScene, gCam); globe.warm(false); updateHud();
requestAnimationFrame(frame);

// test hook (used by tests/browser-test.mjs)
window.__pp = {
  get state() { return { mode: S.mode, lm: S.lm?.id || null, selected: S.selected?.id || null, x: P.x, z: P.z, stamps: stampCount(), photo: S.photo, guessing: S.guessing, modal: modalOpen() ? $('modal-title').textContent : null, quality: S.quality, shadows: S.shadows, orbit: { ...orbit } }; },
  sign: SIGN, spawn: SPAWN,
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
  enter(id) { closeModal(); enterIsland(byId[id]); },
};
