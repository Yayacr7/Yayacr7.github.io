// Loopline: a time-loop heist. Each loop lasts a few seconds; every earlier loop
// replays beside you, exactly as you played it. Stack up to 8 of yourself.
import { og } from '@opengamehq/sdk';
import manifest from '../opengame.json';
import {
  ROOMS, MAX_LOOPS, IDLE, TPS, parseRoom, Run, recordEcho, buildEchoes, worldState,
  encodeReplay, decodeReplay, roomScore, inputCode,
} from './sim.js';
import { View, ECHO_COLORS, LIVE_COLOR } from './view.js';
import { Sound } from './audio.js';

const $ = (id) => document.getElementById(id);
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const DT = 1 / TPS;
// Attract-mode demo on the title screen: a 3-loop solve of Laser Hall.
const DEMO_CODE = 'LL1-AQEDAgAHDgUcAwAHVQUOB0gKAAdVBQ4HSAUrBAEDHAEqAw4BZAUj4w';

// ---------------- Save ----------------
const SAVE_KEY = 'loopline.v1';
const save = loadSave();
function loadSave() {
  const base = { best: {}, settings: { quality: 'auto', volume: 0.7, reducedMotion: false, showFps: false }, seenOffScript: false };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const data = JSON.parse(raw);
    return { ...base, ...data, settings: { ...base.settings, ...(data.settings || {}) } };
  } catch { return base; }
}
function writeSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* storage blocked: progress lasts this visit */ }
}
if (matchMedia('(prefers-reduced-motion: reduce)').matches && !localStorage.getItem?.(SAVE_KEY)) save.settings.reducedMotion = true;

// ---------------- Platform ----------------
let sdkOk = false;
const sdkReady = (async () => {
  try {
    await Promise.race([og.init({ manifest }), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 5000))]);
    sdkOk = true;
    og.onPause((p) => { game.hostPaused = p; });
    og.audio.onHostMute((m) => sound.setHostMuted(m));
  } catch (e) {
    console.info('[loopline] OpenGame services unavailable:', e && e.message);
  }
})();
function track(name, props) { if (sdkOk) { try { og.track(name, props); } catch { /* ignore */ } } }
async function unlock(id) {
  if (!sdkOk) return;
  try { const r = await og.achievements.unlock(id); if (r.ok && r.value.firstUnlock) toast('Achievement: ' + manifest.achievements.find((a) => a.id === id)?.title, 'gold'); } catch { /* ignore */ }
}

// ---------------- Core objects ----------------
const canvas = $('game');
const view = new View(canvas);
const sound = new Sound();
const soundOut = sound;
sound.setVolume(save.settings.volume);
view.reducedMotion = save.settings.reducedMotion;
const rooms = ROOMS.map(parseRoom);

const game = {
  mode: 'boot', // title | play | rewind | win | replay
  menu: null, // open overlay panel id, or null
  hostPaused: false,
  roomIndex: 0,
  room: null,
  echoes: [],
  run: null,
  started: false,
  acc: 0,
  hist: null,
  rewind: null,
  replayLists: null,
  replayFrom: null, // 'win' | 'code' | 'title'
  lastWin: null,
  slowmo: 0,
};

// ---------------- Input ----------------
const keys = new Set();
// Keys pressed since the last frame, so a tap shorter than a frame still moves you.
const tapped = new Set();
const pressedOnce = new Set();
let touchDir = [0, 0];
let padPrev = [];
let padState = null;
addEventListener('keydown', (e) => {
  sound.unlock();
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  const k = e.code;
  if (game.menu && !['Escape', 'KeyP'].includes(k)) {
    if (k === 'ArrowDown' || k === 'ArrowUp') { moveFocus(k === 'ArrowDown' ? 1 : -1); e.preventDefault(); }
    return;
  }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(k) && !game.menu) e.preventDefault();
  if (!keys.has(k)) pressedOnce.add(k);
  keys.add(k);
  tapped.add(k);
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); if (game.mode === 'play' && !game.menu) openPause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && game.mode === 'play' && !game.menu) openPause(); });
addEventListener('pointerdown', () => sound.unlock(), { capture: true });

function keyDir() {
  let dx = 0, dz = 0;
  const on = (k) => keys.has(k) || tapped.has(k);
  if (on('ArrowLeft') || on('KeyA')) dx -= 1;
  if (on('ArrowRight') || on('KeyD')) dx += 1;
  if (on('ArrowUp') || on('KeyW')) dz -= 1;
  if (on('ArrowDown') || on('KeyS')) dz += 1;
  if (!dx && !dz) { dx = touchDir[0]; dz = touchDir[1]; }
  if (!dx && !dz && padState) { dx = padState.dx; dz = padState.dz; }
  return inputCode(dx, dz);
}
function took(...codes) {
  for (const c of codes) if (pressedOnce.has(c)) return true;
  return false;
}

// Gamepad: stick or d-pad moves; A ends a loop / confirms, B undoes / backs out,
// X retries the loop, Start pauses. Presses are turned into the same key codes.
function readPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const p = pads && [...pads].find((g) => g && g.connected);
  if (!p) return null;
  const b = (i) => !!(p.buttons[i] && p.buttons[i].pressed);
  const map = { 0: 'PadA', 1: 'PadB', 2: 'PadX', 9: 'PadStart', 12: 'PadUp', 13: 'PadDown' };
  for (const i in map) {
    if (b(+i) && !padPrev[i]) {
      if (!game.menu || map[i] === 'PadStart') pressedOnce.add(map[i]);
      sound.unlock();
      if (game.menu && (map[i] === 'PadUp' || map[i] === 'PadDown')) moveFocus(map[i] === 'PadDown' ? 1 : -1);
      if (game.menu && map[i] === 'PadA' && document.activeElement && document.activeElement.click) document.activeElement.click();
      if (game.menu && map[i] === 'PadB') { if (game.menu === 'pause') closeMenu(); else backOut(); }
    }
    padPrev[i] = b(+i);
  }
  let dx = 0, dz = 0;
  const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
  if (Math.hypot(ax, ay) > 0.4) {
    const a = Math.atan2(ay, ax);
    const oct = Math.round(a / (Math.PI / 4));
    dx = Math.round(Math.cos(oct * Math.PI / 4));
    dz = Math.round(Math.sin(oct * Math.PI / 4));
  }
  if (b(14)) dx = -1; if (b(15)) dx = 1; if (b(12)) dz = -1; if (b(13)) dz = 1;
  return { dx, dz };
}

// Touch: drag on the left half to move; buttons on the right.
const isTouch = matchMedia('(pointer: coarse)').matches;
if (isTouch) document.body.classList.add('touch');
{
  const zone = $('stick-zone');
  const knob = $('stick');
  let id = null, ox = 0, oy = 0;
  zone.addEventListener('pointerdown', (e) => {
    id = e.pointerId; ox = e.clientX; oy = e.clientY;
    zone.setPointerCapture(id);
    knob.style.display = 'block';
    knob.style.left = ox + 'px'; knob.style.top = oy + 'px';
  });
  zone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - ox, dy = e.clientY - oy;
    if (Math.hypot(dx, dy) < 14) { touchDir = [0, 0]; return; }
    const a = Math.atan2(dy, dx);
    const oct = Math.round(a / (Math.PI / 4));
    touchDir = [Math.round(Math.cos(oct * Math.PI / 4)), Math.round(Math.sin(oct * Math.PI / 4))];
  });
  const end = (e) => { if (e.pointerId !== id) return; id = null; touchDir = [0, 0]; knob.style.display = 'none'; };
  zone.addEventListener('pointerup', end);
  zone.addEventListener('pointercancel', end);
  $('t-end').addEventListener('click', () => pressedOnce.add('Space'));
  $('t-undo').addEventListener('click', () => pressedOnce.add('KeyZ'));
  $('t-pause').addEventListener('click', () => pressedOnce.add('Escape'));
}

// ---------------- HUD ----------------
let toastTimer = 0;
const toastOut = (...a) => toast(...a);
function toast(text, kind = '') {
  const t = $('toast');
  t.textContent = text;
  t.className = 'show ' + kind;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = ''; }, 2600);
}
function setText(el, text) { if (el.textContent !== text) el.textContent = text; }

function buildLanes() {
  const lanes = $('lanes');
  lanes.innerHTML = '';
  const n = game.mode === 'replay' ? game.run.runners.length : game.echoes.length + 1;
  for (let i = 0; i < n; i++) {
    const live = game.mode !== 'replay' && i === n - 1;
    const c = document.createElement('div');
    c.className = 'lane' + (live ? ' live' : '');
    c.style.setProperty('--c', hex(live ? LIVE_COLOR : ECHO_COLORS[i % ECHO_COLORS.length]));
    c.textContent = live ? 'YOU' : String(i + 1);
    c.title = live ? 'This loop' : `Loop ${i + 1}`;
    lanes.appendChild(c);
  }
  // Plate-press markers from each past loop's recording, on the time bar.
  const marks = $('marks');
  marks.innerHTML = '';
  const room = game.room;
  game.echoes.forEach((e, i) => {
    let prev = null;
    for (let t = 0; t < room.loopTicks; t++) {
      const x = Math.floor(e.positions[t * 2] / 1000), z = Math.floor(e.positions[t * 2 + 1] / 1000);
      const on = room.plates.find((p) => p.x === x && p.z === z);
      const key = on ? on.letter : null;
      if (key && key !== prev) {
        const m = document.createElement('div');
        m.className = 'mark';
        m.style.left = (t / room.loopTicks * 100) + '%';
        m.style.setProperty('--c', hex(ECHO_COLORS[i % ECHO_COLORS.length]));
        m.title = `Loop ${i + 1} steps on ${key.toUpperCase()}`;
        marks.appendChild(m);
      }
      prev = key;
    }
  });
}

function updateHud() {
  const room = game.room;
  if (!room || !game.run) return;
  const run = game.run;
  const left = Math.max(0, room.loopTicks - run.tick) / TPS;
  setText($('timer'), left.toFixed(1));
  $('timer').classList.toggle('low', left <= 3 && game.started);
  $('bar-fill').style.transform = `scaleX(${(run.tick / room.loopTicks).toFixed(4)})`;
  if (game.mode === 'replay') {
    setText($('loopinfo'), `Replay · ${run.runners.length} loops`);
  } else {
    setText($('loopinfo'), `Loop ${game.echoes.length + 1} / ${MAX_LOOPS} · Par ${room.par}`);
  }
  const lanes = $('lanes').children;
  for (let i = 0; i < lanes.length; i++) {
    const r = run.runners[i];
    if (!r) continue;
    lanes[i].classList.toggle('off', !!r.offScript);
    lanes[i].classList.toggle('carry', run.carrier === i);
  }
  let hint = '';
  if (game.mode === 'replay') hint = 'Replay · Press Esc or B to stop';
  else if (!game.started) hint = game.echoes.length ? `Move to start loop ${game.echoes.length + 1}. Your past loops replay with you.` : 'Move to start the loop.';
  else hint = isTouch ? '' : 'Space: end loop here · Z: undo last loop · R: retry · Esc: pause';
  setText($('hint'), hint);
}

function showHud(on) { $('hud').classList.toggle('hidden', !on); document.body.classList.toggle('playing', on); }

// ---------------- Menus ----------------
const panels = ['title', 'rooms', 'settings', 'pause', 'win', 'codebox', 'howto', 'board'];
function openMenu(id) {
  for (const p of panels) $(p).classList.toggle('open', p === id);
  game.menu = id;
  $('overlay').classList.toggle('open', !!id);
  if (id) {
    const first = $(id).querySelector('button:not([disabled]), input, select');
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 0);
  }
}
function closeMenu() { openMenu(null); }
function moveFocus(d) {
  if (!game.menu) return;
  const items = [...$(game.menu).querySelectorAll('button:not([disabled]), input, select, textarea')].filter((el) => el.offsetParent);
  if (!items.length) return;
  const i = items.indexOf(document.activeElement);
  items[(i + d + items.length) % items.length].focus();
}
function backOut() {
  sound.play('ui');
  if (game.menu === 'pause') { closeMenu(); return; }
  if (game.menu === 'title') return;
  if (['rooms', 'settings', 'codebox', 'howto', 'board'].includes(game.menu)) {
    if ((game.menuBack || 'title') === 'title') { if (game.mode === 'title') openMenu('title'); else goTitle(); } else openMenu(game.menuBack);
    return;
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) sound.play('ui');
});

function goTitle() {
  game.mode = 'title';
  showHud(false);
  openMenu('title');
  startDemo();
  refreshTitle();
}
function refreshTitle() {
  const done = rooms.filter((r) => save.best[r.id]).length;
  $('btn-play').textContent = done === 0 ? 'Play' : done >= rooms.length ? 'Play again' : 'Continue';
  $('progress').textContent = done ? `${done} of ${rooms.length} rooms cracked` : 'Three vaults. One crew. All of them you.';
}
function nextRoomIndex() {
  const i = rooms.findIndex((r) => !save.best[r.id]);
  return i < 0 ? 0 : i;
}
function openRooms(back) {
  game.menuBack = back;
  const list = $('room-list');
  list.innerHTML = '';
  rooms.forEach((r, i) => {
    const best = save.best[r.id];
    const unlocked = i === 0 || save.best[rooms[i - 1].id];
    const b = document.createElement('button');
    b.className = 'room-card';
    b.disabled = !unlocked;
    const medal = best ? (best.loops <= r.par ? 'gold' : best.loops <= r.par + 1 ? 'silver' : 'bronze') : '';
    b.innerHTML = `<span class="rn">${i + 1}</span><span class="rt"><b>${r.name}</b><small>${unlocked ? (best ? `Best: ${best.loops} loops · ${best.score} pts` : `Par ${r.par} loops`) : 'Locked: crack the room before'}</small></span>${medal ? `<span class="medal ${medal}">${medal}</span>` : ''}`;
    b.addEventListener('click', () => { closeMenu(); startRoom(i); });
    list.appendChild(b);
  });
  openMenu('rooms');
}
function openSettings(back) {
  game.menuBack = back;
  $('set-quality').value = save.settings.quality;
  $('set-volume').value = Math.round(save.settings.volume * 100);
  $('set-motion').checked = save.settings.reducedMotion;
  $('set-fps').checked = save.settings.showFps;
  $('set-effective').textContent = qualityLine();
  openMenu('settings');
}
function openPause() {
  if (game.mode !== 'play' && game.mode !== 'rewind') return;
  openMenu('pause');
}

$('btn-play').addEventListener('click', () => { closeMenu(); startRoom(nextRoomIndex()); });
$('btn-rooms').addEventListener('click', () => openRooms('title'));
$('btn-code').addEventListener('click', () => { game.menuBack = 'title'; $('code-in').value = ''; $('code-msg').textContent = ''; $('code-play').hidden = true; $('rp-room').textContent = ''; openMenu('codebox'); });
$('btn-settings').addEventListener('click', () => openSettings('title'));
$('btn-howto').addEventListener('click', () => { game.menuBack = 'title'; openMenu('howto'); });
$('btn-board').addEventListener('click', () => { game.menuBack = 'title'; openBoard(); });
for (const b of document.querySelectorAll('[data-back]')) b.addEventListener('click', backOut);
$('code-go').addEventListener('click', () => {
  const d = decodeReplay($('code-in').value);
  if (!d) { $('code-msg').textContent = 'That code does not look right. Check it was copied whole.'; return; }
  closeMenu();
  startReplay(d.roomIndex, d.lists, 'code');
});
$('code-play').addEventListener('click', () => { closeMenu(); startRoom(game.roomIndex); });
$('p-resume').addEventListener('click', closeMenu);
$('p-retry').addEventListener('click', () => { closeMenu(); retryLoop(); });
$('p-restart').addEventListener('click', () => { closeMenu(); startRoom(game.roomIndex); });
$('p-rooms').addEventListener('click', () => openRooms('pause'));
$('p-settings').addEventListener('click', () => openSettings('pause'));
$('p-menu').addEventListener('click', goTitle);
$('w-next').addEventListener('click', () => { closeMenu(); startRoom(Math.min(rooms.length - 1, game.roomIndex + 1)); });
$('w-replay').addEventListener('click', () => { closeMenu(); startReplay(game.roomIndex, game.lastWin.lists, 'win'); });
$('w-retry').addEventListener('click', () => { closeMenu(); startRoom(game.roomIndex); });
$('w-menu').addEventListener('click', goTitle);
$('w-copy').addEventListener('click', async () => {
  const code = game.lastWin && game.lastWin.code;
  if (!code) return;
  let ok = false;
  try { await navigator.clipboard.writeText(code); ok = true; } catch { /* clipboard blocked */ }
  $('w-code').value = code;
  $('w-code').hidden = false;
  if (!ok) { $('w-code').select(); }
  toast(ok ? 'Replay code copied' : 'Select the code and copy it', '');
});
$('set-quality').addEventListener('change', (e) => { save.settings.quality = e.target.value; writeSave(); applyQuality('setting'); $('set-effective').textContent = qualityLine(); });
$('set-volume').addEventListener('input', (e) => { save.settings.volume = e.target.value / 100; sound.setVolume(save.settings.volume); writeSave(); });
$('set-motion').addEventListener('change', (e) => { save.settings.reducedMotion = e.target.checked; view.reducedMotion = e.target.checked; writeSave(); });
$('set-fps').addEventListener('change', (e) => { save.settings.showFps = e.target.checked; $('fps').hidden = !e.target.checked; writeSave(); });

async function openBoard() {
  openMenu('board');
  const list = $('board-list');
  list.innerHTML = '<li class="muted">Loading…</li>';
  await sdkReady;
  let res = null;
  try { res = sdkOk ? await og.leaderboard('heist_score').top({ limit: 10 }) : null; } catch { res = null; }
  if (!res || !res.ok) {
    list.innerHTML = '<li class="muted">The leaderboard shows when the game is played on OpenGame.</li>';
    return;
  }
  const entries = res.value.entries || [];
  if (!entries.length) { list.innerHTML = '<li class="muted">No scores yet. Crack all three rooms to post one.</li>'; return; }
  list.innerHTML = '';
  for (const e of entries) {
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = `${e.rank}. ${e.player?.handle || e.handle || 'Guest'}`;
    const sc = document.createElement('b');
    sc.textContent = String(e.score);
    li.append(name, sc);
    list.appendChild(li);
  }
}

// ---------------- Rooms and loops ----------------
function loadRoom(i) {
  game.roomIndex = i;
  game.room = rooms[i];
  view.setRoom(game.room);
}

function startRoom(i) {
  loadRoom(i);
  game.echoes = [];
  game.mode = 'play';
  showHud(true);
  newLoop();
  const room = game.room;
  $('brief-title').textContent = `${i + 1}. ${room.name}`;
  $('brief-text').textContent = room.brief;
  const br = $('brief');
  br.classList.remove('show');
  void br.offsetWidth;
  br.classList.add('show');
  track('level_start', { level: i + 1 });
}

function newLoop() {
  const room = game.room;
  game.run = new Run(room, game.echoes);
  game.started = false;
  game.acc = 0;
  const n = game.run.runners.length;
  game.hist = {
    pos: game.run.runners.map(() => new Int32Array(room.loopTicks * 2 + 2)),
    plates: new Uint16Array(room.loopTicks + 1),
    carrier: new Int8Array(room.loopTicks + 1).fill(-1),
  };
  recordHist(0);
  view.setRunners(n, game.echoes);
  buildLanes();
  updateHud();
}

function plateMask(run) {
  let m = 0;
  run.room.plates.forEach((p, i) => { if (run.pressed.has(p.letter)) m |= 1 << i; });
  return m;
}
function recordHist(t) {
  const run = game.run;
  run.runners.forEach((r, k) => { game.hist.pos[k][t * 2] = r.x; game.hist.pos[k][t * 2 + 1] = r.z; });
  game.hist.plates[t] = plateMask(run);
  game.hist.carrier[t] = run.carrier;
}

function handleEvents(events) {
  const room = game.room;
  // The title screen's demo stays silent and says nothing.
  const sound = game.mode === 'title' ? { play() {} } : soundOut;
  const toast = game.mode === 'title' ? () => {} : toastOut;
  for (const ev of events) {
    switch (ev.type) {
      case 'plateDown': {
        sound.play('plateDown');
        const p = view.plateMeshes[ev.plate];
        if (p) view.pulse(p.x, p.z, p.color, 1);
        break;
      }
      case 'plateUp': sound.play('plateUp'); break;
      case 'doorOpen': sound.play('doorOpen'); break;
      case 'doorClose': sound.play('doorClose'); break;
      case 'laserOff': sound.play('laserOff'); break;
      case 'laserOn': sound.play('laserOn'); break;
      case 'pickup': {
        sound.play('pickup');
        view.pulse(room.loot.x + 0.5, room.loot.z + 0.5, 0xffc23f, 1.4);
        view.addShake(0.25);
        const who = ev.runner === game.run.runners.length - 1 && game.mode !== 'replay' ? 'You have' : `Loop ${ev.runner + 1} has`;
        if (game.mode !== 'replay') toast(`${who} the loot. Get it to the exit.`, 'gold');
        break;
      }
      case 'offScript': {
        view.setOffScript(ev.runner, true);
        sound.play('offScript');
        if (game.mode !== 'replay') {
          toast(`Paradox! Loop ${ev.runner + 1} was blocked and is off-script.`, 'bad');
          if (!save.seenOffScript) { save.seenOffScript = true; writeSave(); }
          unlock('paradox');
        }
        break;
      }
      case 'alarm': {
        sound.play('alarm');
        view.addShake(0.6);
        flash('alarm');
        break;
      }
      case 'win': {
        sound.play('win');
        view.addShake(0.4);
        const ex = room.exits[0];
        view.pulse(ex.x + 1, ex.z + 0.5, 0x35ff9a, 2);
        break;
      }
      default: break;
    }
  }
}

function flash(kind) {
  const f = $('flash');
  f.className = '';
  void f.offsetWidth;
  f.className = kind;
}

function stepTick(code) {
  const run = game.run;
  const events = run.step(code);
  if (game.hist) recordHist(run.tick);
  handleEvents(events);
  if (game.mode === 'play' && run.tick > 0) {
    const left = run.room.loopTicks - run.tick;
    if (left > 0 && left <= 180 && left % 60 === 0) sound.play('tick');
  }
}

function endLoop(reason) {
  const run = game.run;
  const room = game.room;
  if (reason === 'won') {
    const lists = [...game.echoes.map((e) => e.inputs), run.live.inputs.slice()];
    const loops = lists.length;
    const score = roomScore(room, loops, run.wonTick);
    const code = encodeReplay(game.roomIndex, lists);
    const prev = save.best[room.id];
    const isBest = !prev || score > prev.score;
    if (isBest) save.best[room.id] = { loops, tick: run.wonTick, score, code };
    writeSave();
    game.lastWin = { lists, loops, score, code, isBest, tick: run.wonTick };
    track('level_complete', { level: game.roomIndex + 1, score, duration_ms: Math.round(run.wonTick / TPS * 1000), result: 'completed' });
    unlock('first_heist');
    afterWinPlatform();
    game.mode = 'win';
    game.slowmo = 1;
    setTimeout(showWin, save.settings.reducedMotion ? 300 : 1300);
    return;
  }
  if (reason === 'alarm') {
    const who = run.alarm === run.runners.length - 1 ? 'You tripped' : `Loop ${run.alarm + 1} tripped`;
    toast(`${who} a laser. This loop starts again.`, 'bad');
    beginRewind(() => newLoop(), 900);
    return;
  }
  if (reason === 'retry') { beginRewind(() => newLoop(), 450); return; }
  if (reason === 'undo') {
    game.echoes.pop();
    sound.play('undo');
    toast(`Loop ${game.echoes.length + 1} erased.`);
    beginRewind(() => newLoop(), 450);
    return;
  }
  // Time ran out, or the player ended the loop early: this loop becomes an echo.
  if (game.echoes.length + 1 >= MAX_LOOPS) {
    toast('That was your last loop. Undo a loop (Z) or retry this one.', 'bad');
    beginRewind(() => newLoop(), 700);
    return;
  }
  const echo = recordEcho(run);
  game.echoes.push(echo);
  toast(`Loop ${game.echoes.length} recorded. It will replay with you.`);
  beginRewind(() => newLoop(), 750);
}

function beginRewind(done, ms) {
  sound.play('rewind');
  flash('rewind');
  game.mode = 'rewind';
  game.rewind = { from: game.run.tick, t: 0, dur: save.settings.reducedMotion ? 0.2 : ms / 1000, done };
  // Quality changes that recompile wait for a rewind, so they never hitch play.
  if (pendingShadowsOff) { pendingShadowsOff = false; view.setShadows(false); toast('Shadows off to keep it smooth.'); logQuality('auto: shadows off'); }
}

function retryLoop() { if (game.mode === 'play' && game.run.tick > 0) endLoop('retry'); else if (game.mode === 'play') newLoop(); }

function showWin() {
  const w = game.lastWin;
  const room = game.room;
  const medal = w.loops <= room.par ? 'gold' : w.loops <= room.par + 1 ? 'silver' : 'bronze';
  $('w-title').textContent = 'Heist complete';
  $('w-room').textContent = `${game.roomIndex + 1}. ${room.name}`;
  $('w-loops').textContent = `${w.loops}`;
  $('w-par').textContent = `${room.par}`;
  $('w-time').textContent = `${(w.tick / TPS).toFixed(2)}s`;
  $('w-score').textContent = `${w.score}`;
  $('w-medal').className = 'medal big ' + medal;
  $('w-medal').textContent = medal;
  $('w-note').textContent = w.isBest ? 'New best for this room.' : `Best: ${save.best[room.id].score}`;
  if (w.loops > room.par) $('w-note').textContent += ` Par is ${room.par} loops: can you do it in fewer?`;
  $('w-next').hidden = game.roomIndex >= rooms.length - 1;
  $('w-code').hidden = true;
  showHud(false);
  openMenu('win');
}

async function afterWinPlatform() {
  const all = rooms.every((r) => save.best[r.id]);
  if (all) {
    unlock('all_rooms');
    if (rooms.every((r) => save.best[r.id].loops <= r.par)) unlock('all_gold');
    const total = rooms.reduce((a, r) => a + save.best[r.id].score, 0);
    if (sdkOk) {
      try {
        const res = await og.leaderboard('heist_score').submit(total);
        if (res && res.ok === false) console.info('[loopline] score not saved', res.error);
      } catch { /* not on OpenGame */ }
    }
  }
}

// ---------------- Replays ----------------
function startReplay(roomIndex, lists, from) {
  loadRoom(roomIndex);
  game.replayLists = lists;
  game.replayFrom = from;
  game.echoes = buildEchoes(game.room, lists.slice(0, -1));
  game.mode = from === 'title' ? 'title' : 'replay';
  const run = new Run(game.room, game.echoes);
  game.run = run;
  game.started = true;
  game.acc = 0;
  game.hist = null;
  view.setRunners(run.runners.length, [...game.echoes, { positions: new Int32Array(0) }]);
  // In a replay the last loop is drawn like the others, not as "you".
  const last = view.runners[run.runners.length - 1];
  last.tag.visible = true;
  if (from !== 'title') { showHud(true); buildLanes(); updateHud(); }
}
function replayInput() {
  const last = game.replayLists[game.replayLists.length - 1];
  return game.run.tick < last.length ? last[game.run.tick] : IDLE;
}
function endReplay() {
  if (game.replayFrom === 'title') { startDemo(); return; }
  if (game.replayFrom === 'win') { showHud(false); game.mode = 'win'; openMenu('win'); return; }
  // From a code: offer to play the room.
  showHud(false);
  game.mode = 'win';
  game.lastWin = null;
  $('rp-room').textContent = `${game.roomIndex + 1}. ${game.room.name}`;
  game.menuBack = 'title';
  openMenu('codebox');
  $('code-play').hidden = false;
  $('code-msg').textContent = game.run.won ? `Replay finished: the heist worked in ${game.replayLists.length} loops.` : 'Replay finished: that heist did not get out.';
}
function startDemo() {
  const d = decodeReplay(DEMO_CODE);
  if (d) startReplay(d.roomIndex, d.lists, 'title');
}

// ---------------- Quality and frame stats ----------------
const frameTimes = new Float32Array(240);
let frameCount = 0;
let pendingShadowsOff = false;
let autoTimer = 0;
let fastTimer = 0;
function qualityLine() {
  const el = view.renderer.domElement;
  return `Running: ${view.shadows ? 'shadows on' : 'shadows off'} · ${el.width}×${el.height} pixels · scale ${(view.renderScale * 100).toFixed(0)}%`;
}
function logQuality(reason) { console.info('[loopline] quality', reason, '|', save.settings.quality, '|', qualityLine()); }
function applyQuality(reason) {
  const q = save.settings.quality;
  view.pixelBudget = q === 'low' ? 1280 * 720 : 1920 * 1080;
  view.renderScale = 1;
  view.setShadows(q !== 'low');
  resize();
  logQuality(reason);
}
function frameStats() {
  const n = Math.min(frameCount, frameTimes.length);
  if (n < 30) return null;
  const a = Array.from(frameTimes.slice(0, n)).sort((x, y) => x - y);
  const median = a[Math.floor(n / 2)];
  const p99 = a[Math.floor(n * 0.99)];
  const worst1 = a.slice(Math.floor(n * 0.99));
  const low1 = 1000 / (worst1.reduce((s, v) => s + v, 0) / worst1.length);
  return { median, p99, fps: 1000 / median, low1 };
}
function autoQuality(dt) {
  if (save.settings.quality !== 'auto' || game.menu || document.hidden) return;
  autoTimer += dt;
  if (autoTimer < 2) return;
  autoTimer = 0;
  const s = frameStats();
  if (!s) return;
  if (s.median > 19) {
    fastTimer = 0;
    if (view.renderScale > 0.56) {
      view.renderScale = Math.max(0.55, view.renderScale * 0.8);
      resize();
      logQuality('auto: lower resolution');
    } else if (view.shadows) {
      pendingShadowsOff = true;
    }
  } else if (s.median < 11 && view.renderScale < 1) {
    fastTimer += 2;
    if (fastTimer >= 8) { fastTimer = 0; view.renderScale = Math.min(1, view.renderScale * 1.2); resize(); logQuality('auto: raise resolution'); }
  }
}

function resize() {
  view.resize(innerWidth, innerHeight);
}
addEventListener('resize', resize);

// ---------------- Frame ----------------
const frame = { runners: [], state: null, pressed: null, carrier: -1, alarm: false, focus: undefined, zoom: 0 };
for (let i = 0; i < MAX_LOOPS; i++) frame.runners.push({ x: 0, z: 0, vx: 0, vz: 0, scale: 1 });
let last = performance.now();
let readySent = false;
let fpsTimer = 0;

function fillFrameFromRun(alpha) {
  const run = game.run;
  frame.runners.length = run.runners.length;
  for (let i = 0; i < run.runners.length; i++) {
    const r = run.runners[i];
    const f = frame.runners[i] || (frame.runners[i] = { x: 0, z: 0, vx: 0, vz: 0, scale: 1 });
    f.x = r.px + (r.x - r.px) * alpha;
    f.z = r.pz + (r.z - r.pz) * alpha;
    f.vx = r.x - r.px;
    f.vz = r.z - r.pz;
    f.scale = 1;
  }
  frame.state = run.state;
  frame.pressed = run.pressed;
  frame.carrier = run.carrier;
  frame.alarm = run.alarm >= 0;
  frame.focus = game.mode === 'replay' || game.mode === 'title' ? run.carrier >= 0 ? run.carrier : run.runners.length - 1 : undefined;
}

function fillFrameFromHist(t) {
  const run = game.run;
  const room = game.room;
  const ti = Math.max(0, Math.min(run.tick, Math.floor(t)));
  const tn = Math.max(0, ti - 1);
  frame.runners.length = run.runners.length;
  for (let k = 0; k < run.runners.length; k++) {
    const p = game.hist.pos[k];
    const f = frame.runners[k] || (frame.runners[k] = { x: 0, z: 0, vx: 0, vz: 0, scale: 1 });
    f.x = p[ti * 2]; f.z = p[ti * 2 + 1];
    f.vx = p[tn * 2] - p[ti * 2];
    f.vz = p[tn * 2 + 1] - p[ti * 2 + 1];
    f.scale = 1;
  }
  const mask = game.hist.plates[ti];
  const pressed = new Set();
  room.plates.forEach((p, i) => { if (mask & (1 << i)) pressed.add(p.letter); });
  frame.pressed = pressed;
  frame.state = worldState(room, pressed);
  frame.carrier = game.hist.carrier[ti];
  frame.alarm = false;
}

const cpu = { update: 0, draw: 0, n: 0 };
function loop(now) {
  const c0 = performance.now();
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  frameTimes[frameCount % frameTimes.length] = dt * 1000;
  frameCount++;

  padState = readPad();
  // Global keys.
  if (took('Escape', 'KeyP', 'PadStart')) {
    if (game.menu === 'pause') closeMenu();
    else if (game.menu && game.menu !== 'title' && game.menu !== 'win') backOut();
    else if (game.mode === 'play' || game.mode === 'rewind') openPause();
    else if (game.mode === 'replay') endReplay();
  }
  if (game.mode === 'replay' && took('PadB', 'Backspace')) endReplay();

  const paused = !!game.menu && game.mode !== 'title' || game.hostPaused;
  let alpha = 1;

  if ((game.mode === 'play') && !paused) {
    const code = keyDir();
    if (!game.started && code !== IDLE) { game.started = true; sound.play('start'); }
    if (took('KeyZ', 'Backspace', 'PadB') && game.echoes.length) endLoop('undo');
    else if (took('KeyR', 'PadX')) retryLoop();
    else if (game.started && took('Space', 'Enter', 'PadA')) endLoop('ended');
    else if (game.started) {
      game.acc += dt;
      let steps = 0;
      while (game.acc >= DT && steps < 6) {
        stepTick(keyDir());
        tapped.clear(); // a released tap counts for one tick only
        game.acc -= DT;
        steps++;
        if (game.run.done) break;
      }
      if (game.run.done) {
        endLoop(game.run.won ? 'won' : game.run.alarm >= 0 ? 'alarm' : 'timeout');
      }
      alpha = game.mode === 'play' ? Math.min(1, game.acc / DT) : 1;
    }
    if (game.mode === 'play' || game.mode === 'win') fillFrameFromRun(alpha);
    else if (game.mode === 'rewind') fillFrameFromHist(game.run.tick);
  } else if (game.mode === 'rewind' && !paused) {
    const rw = game.rewind;
    rw.t += dt / rw.dur;
    const e = Math.min(1, rw.t);
    const eased = 1 - (1 - e) * (1 - e);
    fillFrameFromHist(rw.from * (1 - eased));
    if (e >= 1) { game.mode = 'play'; rw.done(); fillFrameFromRun(1); }
  } else if ((game.mode === 'replay' || game.mode === 'title') && game.run && !(paused && game.mode === 'replay')) {
    game.acc += dt;
    let steps = 0;
    while (game.acc >= DT && steps < 6 && !game.run.done) {
      stepTick(replayInput());
      game.acc -= DT;
      steps++;
    }
    alpha = Math.min(1, game.acc / DT);
    fillFrameFromRun(game.run.done ? 1 : alpha);
    if (game.run.done) {
      game.replayHold = (game.replayHold || 0) + dt;
      if (game.replayHold > 1.6) { game.replayHold = 0; endReplay(); }
    }
  } else if (game.mode === 'win') {
    fillFrameFromRun(1);
  } else if (game.run) {
    fillFrameFromRun(1);
  }

  // Slow zoom-in after a win.
  if (game.mode === 'win') {
    game.slowmo = Math.max(0, game.slowmo - dt * 0.8);
    frame.zoom = save.settings.reducedMotion ? 0 : -(1 - game.slowmo) * 1.5;
  } else frame.zoom = 0;

  pressedOnce.clear();
  tapped.clear();
  if (game.run && (game.mode === 'play' || game.mode === 'rewind' || game.mode === 'replay')) updateHud();
  const c1 = performance.now();
  if (game.room) view.draw(frame, dt);
  const c2 = performance.now();
  cpu.update += c1 - c0; cpu.draw += c2 - c1; cpu.n++;

  if (!readySent && game.mode === 'title') {
    readySent = true;
    sdkReady.then(() => { if (sdkOk) og.ready(); });
  }
  if (save.settings.showFps) {
    fpsTimer += dt;
    if (fpsTimer > 0.5) {
      fpsTimer = 0;
      const s = frameStats();
      if (s) {
        const el = $('fps');
        setText(el, `${s.fps.toFixed(0)} fps · 1% low ${s.low1.toFixed(0)}`);
        el.classList.toggle('slow', s.fps < 55);
      }
    }
  }
  if (game.mode === 'play' && !paused) autoQuality(dt);
}

// Read-only hook for automated checks (never changes the game).
window.__loopline = {
  get mode() { return game.mode; },
  get menu() { return game.menu; },
  get room() { return game.room && game.room.id; },
  get loop() { return game.echoes.length + 1; },
  get tick() { return game.run ? game.run.tick : 0; },
  get started() { return game.started; },
  get won() { return !!(game.run && game.run.won); },
  get stats() { return frameStats(); },
  cpu() { const r = { updateMs: cpu.update / Math.max(1, cpu.n), drawMs: cpu.draw / Math.max(1, cpu.n), frames: cpu.n }; cpu.update = cpu.draw = cpu.n = 0; return r; },
  get draws() { return view.renderer.info.render.calls; },
  get triangles() { return view.renderer.info.render.triangles; },
  get programs() { return view.renderer.info.programs ? view.renderer.info.programs.length : 0; },
  get quality() { return qualityLine(); },
  get live() { const r = game.run && game.run.live; return r ? { x: r.x, z: r.z } : null; },
  get world() { const r = game.run; return r ? { pressed: [...r.pressed], doors: r.state.doorOpen, lasers: r.state.laserOff, runners: r.runners.map((q) => [q.x, q.z, q.offScript]) } : null; },
  get best() { return JSON.parse(JSON.stringify(save.best)); },
};

// ---------------- Boot ----------------
function boot() {
  $('fps').hidden = !save.settings.showFps;
  applyQuality('boot');
  // Build every room once behind the cover so no shader compiles in play.
  for (let i = rooms.length - 1; i >= 0; i--) { loadRoom(i); view.warm(); }
  startDemo();
  goTitle();
  $('cover').classList.add('gone');
  view.renderer.setAnimationLoop(loop);
}
try {
  boot();
} catch (e) {
  console.error(e);
  $('cover').innerHTML = '<p>Loopline could not start 3D graphics on this device. Try an up-to-date Chrome, Edge, Firefox or Safari with hardware acceleration on.</p>';
}
