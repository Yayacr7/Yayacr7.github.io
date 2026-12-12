// Caper Crew: The Real Gem. Screens, input, crew swapping, cutscenes,
// progression and the OpenGame connection. The rules live in crew.js.
import { og } from '@opengamehq/sdk';
import manifest from '../opengame.json';
import { Heist, COLORS, HATS, HAT_NAMES, VAN_R } from './crew.js';
import { GW, GH, walk, DOORS, CLUE_SPOTS, TERMINAL, VENTS, VAN, GEM_SPOTS } from './world.js';
import { View } from './view.js';
import { Sound } from './audio.js';
import { openMinigame } from './minigames.js';
import * as P from './progress.js';

const $ = (id) => document.getElementById(id);
const sound = new Sound();
const save = P.load();
const mql = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
const reduced = () => (save.settings.reduced ?? (mql ? mql.matches : false));
if (!P.unlockedAt(P.levelFromXp(save.xp).level).colors.includes(save.color)) save.color = 'red';

const app = { mode: 'loading', h: null, paused: false, hostPaused: false, cut: null, over: null, busy: false };

// ---------------- OpenGame ----------------
let sdkOk = false;
const sdkReady = (async () => {
  try {
    await Promise.race([og.init({ manifest }), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 5000))]);
    sdkOk = true;
    og.onPause((p) => { app.hostPaused = p; if (p && app.mode === 'play') openPause(); });
    og.audio.onHostMute((m) => sound.setHostMuted(m));
  } catch (e) {
    console.info('[caper-crew] OpenGame services unavailable:', e && e.message);
  }
})();
function track(name, props) { if (sdkOk) { try { og.track(name, props); } catch { /* ignore */ } } }
async function achieve(id) {
  if (!sdkOk) return;
  try {
    const r = await og.achievements.unlock(id);
    if (r.ok && r.value.firstUnlock) toast('Achievement: ' + manifest.achievements.find((a) => a.id === id)?.title, 'gold');
  } catch { /* not on OpenGame */ }
}

// ---------------- View ----------------
let view;
try {
  view = new View($('game'));
} catch (e) {
  document.body.innerHTML = '<div style="font:20px sans-serif;padding:40px;text-align:center">Caper Crew needs 3D graphics (WebGL), and this browser or device has them turned off.<br>Try a newer browser, or turn on hardware acceleration.</div>';
  throw e;
}
view.reducedMotion = reduced();

// ---------------- UI helpers ----------------
const PANELS = ['loading', 'title', 'play', 'style', 'howto', 'settings', 'pause', 'over'];
let backTo = 'title';
function show(id) {
  for (const p of PANELS) $(p).hidden = p !== id;
  $('overlay').classList.toggle('hidden', !id);
  $('overlay').classList.toggle('dim', !!id && app.mode !== 'title' && app.mode !== 'loading');
  if (id) setTimeout(() => { const b = $(id).querySelector('button, select, input'); if (b) b.focus({ preventScroll: true }); }, 20);
}
let toastT = 0;
function toast(text, cls = '', secs = 2.6) {
  const t = $('toast');
  t.textContent = text;
  t.className = 'show ' + cls;
  toastT = secs;
}
function flash(a = 0.6) {
  if (reduced()) a *= 0.35;
  const f = $('flash');
  f.style.transition = 'none'; f.style.opacity = a;
  requestAnimationFrame(() => { f.style.transition = 'opacity 0.45s'; f.style.opacity = 0; });
}
const colorOf = (i) => '#' + app.h.chars[i].color.toString(16).padStart(6, '0');
const nameOf = (i) => app.h.chars[i].name;
const WHO = { lock: 'Pip', hack: 'Byte', vent: 'Mini' };
const KEYOF = { lock: 1, hack: 2, vent: 3 };

// ---------------- Title, profile, looks ----------------
function renderProfile() {
  const lv = P.levelFromXp(save.xp);
  $('profile').innerHTML = `<span class="lv">Level ${lv.level} · ${P.titleFor(lv.level)}</span>
    <div class="xpbar"><i style="width:${Math.round((lv.into / lv.need) * 100)}%"></i></div>
    <span class="muted small">${lv.into} / ${lv.need} XP to level ${lv.level + 1} · ${save.wins} win${save.wins === 1 ? '' : 's'}</span>`;
}
function renderStyle() {
  const lv = P.levelFromXp(save.xp).level;
  const un = P.unlockedAt(lv);
  const cBox = $('sw-colors'); cBox.innerHTML = '';
  for (const c of COLORS) {
    const b = document.createElement('button');
    b.type = 'button';
    const open = un.colors.includes(c.id);
    b.className = 'sw' + (open ? '' : ' locked') + (save.color === c.id ? ' sel' : '');
    b.style.setProperty('--c', '#' + c.hex.toString(16).padStart(6, '0'));
    b.setAttribute('aria-label', `${c.name}${open ? '' : ', unlocks at level ' + P.unlockLevel('colors', c.id)}`);
    b.setAttribute('aria-pressed', save.color === c.id);
    if (!open) b.innerHTML = `<span class="lock">Lv ${P.unlockLevel('colors', c.id)}</span>`;
    b.onclick = () => { if (!open) { toast(`Reach level ${P.unlockLevel('colors', c.id)} to unlock ${c.name}.`); return; } save.color = c.id; P.save(save); sound.play('click'); renderStyle(); };
    cBox.append(b);
  }
  const hBox = $('sw-hats'); hBox.innerHTML = '';
  for (const h of HATS) {
    const b = document.createElement('button');
    b.type = 'button';
    const open = un.hats.includes(h);
    b.className = 'sw hat' + (open ? '' : ' locked') + (save.hat === h ? ' sel' : '');
    b.textContent = HAT_NAMES[h];
    b.setAttribute('aria-pressed', save.hat === h);
    if (!open) b.innerHTML += `<span class="lock">Lv ${P.unlockLevel('hats', h)}</span>`;
    b.onclick = () => { if (!open) { toast(`Reach level ${P.unlockLevel('hats', h)} to unlock the ${HAT_NAMES[h]}.`); return; } save.hat = h; P.save(save); sound.play('click'); renderStyle(); };
    hBox.append(b);
  }
}
function toTitle() {
  app.mode = 'title';
  app.h = null;
  view.cut = null;
  view.camMode = 'orbit';
  view.setCrew([]);
  view.setGuards([]);
  view.setHeist(null);
  document.body.classList.remove('cinema');
  $('hud').classList.add('hidden');
  renderProfile();
  show('title');
}

// ---------------- Starting a heist ----------------
function startHeist(diff) {
  save.settings.difficulty = diff;
  P.save(save);
  // ?seed=N replays the same heist (same gems and clues) for sharing and testing
  const qs = new URLSearchParams(location.search).get('seed');
  const h = new Heist({ difficulty: diff, color: save.color, hat: save.hat, seed: qs && /^\d{1,9}$/.test(qs) ? +qs : undefined });
  app.h = h;
  view.setCrew(h.chars);
  view.setGuards(h.guards);
  view.setHeist(h);
  view.yaw = 0;
  buildCrewBar();
  renderGoal();
  setFollowButton();
  track('heist_start', { difficulty: diff });
  playIntro(!save.seenIntro2);
}

function buildCrewBar() {
  const bar = $('crew-bar'); bar.innerHTML = '';
  app.h.chars.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'crew-card';
    b.dataset.i = i;
    b.style.setProperty('--c', colorOf(i));
    b.innerHTML = `<span class="dot">${i + 1}</span><span>${c.name}<small>${c.gadgetName}</small></span>`;
    b.setAttribute('aria-label', `${c.name}: ${c.can}. Key ${i + 1}.`);
    b.onclick = () => { sound.unlock(); if (app.mode === 'play' && app.h.switchTo(i)) handleEvents(); };
    bar.append(b);
  });
  markCrew();
}
function markCrew() {
  const h = app.h;
  for (const b of $('crew-bar').children) {
    const i = +b.dataset.i;
    b.classList.toggle('on', i === h.active);
    b.classList.toggle('gem', !!h.chars[i].carrying);
    b.setAttribute('aria-pressed', i === h.active);
  }
}
function setFollowButton() {
  const on = !!(app.h && app.h.followOn);
  $('btn-follow').classList.toggle('on', on);
  $('follow-text').textContent = on ? 'Crew: follow me' : 'Crew: wait here';
}

// The next step, in plain words, and where it is (for the ! markers).
function nextGoal(h) {
  const left = CLUE_SPOTS.map((c, i) => (h.found[i] ? null : c.room)).filter(Boolean);
  if (h.carrier) return { text: `${h.carrier.name} has the real gem! Get all three kids to the van. Press F so the crew follows you.`, marks: [VAN] };
  if (!h.doors.security) return { text: 'Pip (1): pick the lock on the Security door, at the west end of the hallway.', marks: [DOORS[2].spot] };
  if (h.lasersOn) return { text: 'Byte (2): hack the Security computer. It turns off the lasers and the gem camera.', marks: [TERMINAL] };
  if (left.length) {
    const tips = { vault: 'the Vault (Pip opens it)', dino: 'the Dino Hall', art: 'the Art Wing (only Mini, through the Lobby vent)' };
    const marks = [];
    if (left.includes('vault') && !h.doors.vault) marks.push(DOORS[1].spot);
    if (left.includes('art')) marks.push(VENTS[2]);
    return { text: `Find the blue ? clue notes: ${left.map((r) => tips[r]).join(', ')}.`, marks };
  }
  if (!h.doors.gallery) return { text: 'Pip (1): pick the Gem Gallery door. Then grab the gem that fits every clue.', marks: [DOORS[0].spot] };
  return { text: 'Grab the gem that fits all three clues!', marks: h.candidates.map((i) => GEM_SPOTS[i]) };
}
function renderGoal() {
  const h = app.h;
  const g = nextGoal(h);
  app.goal = g;
  $('goal-text').textContent = g.text;
  const ul = $('task-list');
  const key = JSON.stringify([g.text, h.found, h.candidates]);
  if (ul.dataset.key === key) return;
  ul.dataset.key = key;
  ul.innerHTML = '';
  h.clues.forEach((c, i) => {
    const li = document.createElement('li');
    li.className = 'clue' + (h.found[i] ? ' done-clue' : '');
    li.textContent = h.found[i] ? c.text : 'Clue ' + (i + 1) + ': not found yet';
    if (!h.found[i]) li.style.color = 'var(--muted)';
    ul.append(li);
  });
  const fits = h.candidates.map((i) => {
    const g2 = h.gems[i];
    return `${g2.num} (${g2.color.name}, ${g2.stand.name})`;
  });
  const li = document.createElement('li');
  li.className = 'fits';
  li.textContent = `Gems that still fit: ${fits.join(', ')}`;
  ul.append(li);
}

// ---------------- Cutscenes ----------------
// A cutscene is a list of shots: camera position, where it looks, a caption.
function runCut(shots, done) {
  app.mode = 'cut';
  app.cut = { shots, i: -1, t: 0, done };
  document.body.classList.add('cinema');
  $('hud').classList.add('hidden');
  $('skip').hidden = false;
  show(null);
  nextShot();
}
function nextShot() {
  const c = app.cut;
  c.i++; c.t = 0;
  if (c.i >= c.shots.length) { endCut(); return; }
  const s = c.shots[c.i];
  view.cut = { pos: s.pos.clone ? s.pos : vec(s.pos), look: vec(s.look), fov: s.fov || 50, rate: s.rate || 2.4 };
  if (s.snap) view.camSnap = true;
  if (s.on) s.on();
  const cap = $('caption');
  cap.textContent = s.text || '';
  cap.classList.toggle('show', !!s.text);
}
function endCut() {
  const c = app.cut;
  if (!c) return;
  app.cut = null;
  view.cut = null;
  $('caption').classList.remove('show');
  $('skip').hidden = true;
  document.body.classList.remove('cinema');
  if (c.done) c.done();
}
function vec(a) { return { x: a[0], y: a[1], z: a[2], clone() { return this; } }; }
function shotPos(s) { const v = new (view.camPos.constructor)(); v.set(s.x, s.y, s.z); return v; }

function playIntro(long) {
  const h = app.h;
  const p = h.player;
  const behind = [p.x + Math.sin(view.yaw) * 7, 4.6, p.z + Math.cos(view.yaw) * 7];
  const shots = long ? [
    { pos: [26, 34, 66], look: [26, 0, 20], text: 'Tonight: the Sunny Hills Museum. Closed for the night...', dur: 3.4, snap: true, rate: 1 },
    { pos: [8.5, 3.2, 10.5], look: [8.5, 1.3, 4.5], text: '...with FOUR shiny gems. Only one is real. The others are candy!', dur: 3.4, snap: true, rate: 1.2 },
    { pos: [12, 4, 19.5], look: [10, 1.2, 16.5], text: 'Pip picks locks. Byte hacks computers. Little Mini fits through vents.', dur: 3.4, snap: true, rate: 1.4 },
    { pos: [30, 3.2, 20], look: [35, 1, 16.5], text: 'Lasers block the hall and a camera watches the gems. Byte can switch them off.', dur: 3.4, snap: true },
    { pos: [24, 5, 12.5], look: [30, 1, 16.5], text: 'Robot guards only see what is in their light. Stay out of it!', dur: 3.0, snap: true },
    { pos: behind, look: [p.x, 1.3, p.z], text: 'Find the clues, take the real gem, and get everyone to the van. Go, crew!', dur: 2.8, rate: 2.5 },
  ] : [
    { pos: [8.5, 3.2, 10.5], look: [8.5, 1.3, 4.5], text: 'Four gems. One is real. Find the clues!', dur: 2.4, snap: true, rate: 1.5 },
    { pos: behind, look: [p.x, 1.3, p.z], text: '', dur: 0.9, rate: 3 },
  ];
  shots.forEach((s) => { s.pos = shotPos({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }); });
  runCut(shots, () => { save.seenIntro2 = true; P.save(save); beginPlay(); });
}

function beginPlay() {
  app.mode = 'play';
  view.camMode = 'chase';
  $('hud').classList.remove('hidden');
  show(null);
  minimapStatic = null;
  toast('Follow the goal at the top left. Switch kids with 1, 2 and 3.', 'gold', 3.6);
}

// ---------------- Game over ----------------
function gameOver(res) {
  app.mode = 'ending';
  const shots = [
    { pos: [VAN.x + 7, 3.2, VAN.z - 3], look: [VAN.x - 2, 1.2, VAN.z], text: 'Everyone into the van!', dur: 2.2, snap: true, on: () => { sound.play('van'); for (const v of view.chars) v.wave = 2; } },
    { pos: [VAN.x + 9, 5, VAN.z + 6], look: [VAN.x - 10, 1, VAN.z], text: 'The crew got away with the real gem!', dur: 2.6, on: () => { app.vanDrive = 0; } },
  ];
  runCut(shots.map((s) => ({ ...s, pos: shotPos({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }) })), () => showOver(res));
}

function showOver(res) {
  const h = app.h;
  app.mode = 'over';
  app.vanDrive = undefined;
  view.van.position.copy(view.vanHome);
  const beforeLv = P.levelFromXp(save.xp).level;
  const { lines, total } = P.roundXp(h);
  save.xp += total;
  save.plays++;
  save.wins++;
  save.escapes++;
  const time = Math.round(res.time);
  const newBest = !save.best || res.stars > save.best.stars || (res.stars === save.best.stars && time < save.best.time);
  if (newBest) save.best = { stars: res.stars, time };
  P.save(save);
  const after = P.levelFromXp(save.xp);
  sound.play('win');
  const stars = '★'.repeat(res.stars) + '☆'.repeat(3 - res.stars);
  $('over-title').textContent = `Heist done! ${stars}`;
  const m = Math.floor(time / 60), sec = String(time % 60).padStart(2, '0');
  const notes = [];
  notes.push(res.wrongGrabs ? `${res.wrongGrabs} candy gem${res.wrongGrabs > 1 ? 's' : ''} grabbed by mistake` : 'Real gem on the first try');
  notes.push(res.caught ? `${res.caught} catch${res.caught > 1 ? 'es' : ''} by guards or the camera` : 'nobody got caught');
  $('over-text').textContent = `Time ${m}:${sec}. ${notes.join(', ')}.${newBest ? ' New best!' : ''}`;
  const ul = $('over-xp'); ul.innerHTML = '';
  for (const [label, xp] of lines) { const li = document.createElement('li'); li.innerHTML = `<span></span><b>+${xp} XP</b>`; li.firstChild.textContent = label; ul.append(li); }
  const lvBox = $('over-level');
  lvBox.innerHTML = `<div class="muted">Level ${after.level} · ${after.into} / ${after.need} XP</div><div class="xpbar"><i style="width:${Math.round((after.into / after.need) * 100)}%"></i></div>`;
  if (after.level > beforeLv) {
    const got = [];
    for (const u of P.UNLOCKS) if (u.level > beforeLv && u.level <= after.level) {
      got.push(...u.colors.map((c) => COLORS.find((x) => x.id === c).name + ' suit'), ...u.hats.map((x) => HAT_NAMES[x]));
    }
    const d = document.createElement('div');
    d.className = 'lvup';
    d.textContent = `LEVEL UP! You're level ${after.level}: ${P.titleFor(after.level)}.` + (got.length ? ` Unlocked: ${got.join(', ')}.` : '');
    lvBox.append(d);
    setTimeout(() => sound.play('levelup'), 600);
    if (after.level >= 5) achieve('level_five');
  }
  show('over');
  achieve('first_heist');
  if (!res.wrongGrabs) achieve('sharp_eyes');
  if (!res.caught) achieve('ghost_crew');
  if (res.gadgets >= 3) achieve('full_toolkit');
  track('heist_end', { result: 'escaped', score: res.stars, duration_ms: Math.round(res.time * 1000) });
}

// ---------------- Events from the heist ----------------
function handleEvents() {
  const h = app.h;
  if (!h) return;
  for (const e of h.takeEvents()) {
    switch (e.type) {
      case 'swap': {
        const c = h.chars[e.who];
        sound.play('click');
        view.yaw = c.heading + Math.PI;
        view.camSnap = !!reduced();
        toast(`Now playing ${c.name}: ${c.can}.`, '', 2);
        markCrew();
        break;
      }
      case 'follow': setFollowButton(); toast(e.on ? 'Crew: follow me!' : 'Crew: wait here.', '', 1.6); sound.play('click'); break;
      case 'unlocked': sound.play('fixed'); view.addShake(0.15); toast(`Click! The ${DOORS.find((d) => d.id === e.id).name.replace(' door', '')} door is open.`, 'green'); { const d = DOORS.find((x) => x.id === e.id); view.spark(d.x + d.w / 2, 1.4, d.z + 0.5, 0xffd23f, 26, 3, 1); } break;
      case 'hacked': sound.play('fixed'); flash(0.25); toast('Hacked! The lasers and the gem camera are off.', 'green', 3); view.spark(TERMINAL.x, 1.5, TERMINAL.z - 1, 0x3fe0ff, 30, 3, 1); break;
      case 'vent': sound.play('pop'); toast('Mini crawls through the vent...', '', 1.6); view.camSnap = true; break;
      case 'clue': sound.play('task'); view.spark(h.player.x, 1.6, h.player.z, 0x7fe7ff, 24, 2.6, 1); toast('Clue: ' + e.text, 'gold', 4.5); break;
      case 'fake': {
        const g = GEM_SPOTS[e.i];
        sound.play('swipe'); flash(0.35); view.addShake(0.35);
        view.spark(g.sx, 1.4, g.sz, 0xff8ad8, 40, 3.5, 1.2);
        toast('Oops! That gem was candy. The guards are on alert!', 'red', 3.6);
        break;
      }
      case 'real': {
        const g = GEM_SPOTS[e.i];
        sound.play('escape'); flash(0.4); view.addShake(0.25);
        view.spark(g.sx, 1.5, g.sz, 0xffd23f, 50, 4, 1.4);
        toast('That\'s the REAL gem! Now get the whole crew to the van!', 'gold', 4);
        markCrew();
        break;
      }
      case 'spotted': sound.play('spotted'); toast(`A guard spotted ${nameOf(e.who)}! Run!`, 'red', 1.8); break;
      case 'caught': {
        sound.play('caught'); flash(0.45);
        const who = nameOf(e.who);
        const why = e.by === 'camera' ? `The gem camera saw ${who}! Byte should hack the Security computer first.` : `Caught! ${who} was sent back to the van.`;
        toast(why + (e.dropped ? ' The gem went back on its stand.' : ''), 'red', 3.6);
        if (e.who === h.active) view.camSnap = true;
        markCrew();
        break;
      }
      case 'over': gameOver(e); break;
      default: break;
    }
  }
  if (app.mode === 'play') renderGoal();
}

// ---------------- The action button ----------------
let near = null;
async function doAction() {
  const h = app.h;
  if (app.mode !== 'play' || !h || app.busy) return;
  sound.unlock();
  near = h.nearby();
  if (!near) return;
  if (!near.ok) {
    const g = near.kind === 'lock' ? 'lock' : near.kind === 'hack' ? 'hack' : 'vent';
    const what = { lock: 'can pick this lock', hack: 'can hack this computer', vent: 'is small enough for vents' }[g];
    toast(`Only ${WHO[g]} ${what}. Press ${KEYOF[g]} to switch.`, '', 2.6);
    sound.play('click');
    return;
  }
  const mg = { lock: { name: 'Pick the lock', game: 'dial' }, hack: { name: 'Hack the computer', game: 'wires' }, gem: { name: 'Grab the gem', game: 'claw' } }[near.kind];
  if (mg && !(near.kind === 'gem' && near.camera)) {
    app.busy = true;
    app.mode = 'minigame';
    const v = view.chars[h.active];
    if (v) v.work = 99;
    const ok = await openMinigame(mg, { sound, reduced: reduced() });
    if (v) v.work = 0;
    app.busy = false;
    if (app.mode !== 'minigame') return;
    app.mode = 'play';
    if (!ok) return;
  }
  if (near.kind === 'lock') h.unlock(near.door.id);
  else if (near.kind === 'hack') h.hack();
  else if (near.kind === 'vent') h.crawl(near.vent.id);
  else if (near.kind === 'clue') h.readClue(near.i);
  else if (near.kind === 'gem') h.grab(near.gem.i);
  handleEvents();
}

function updateHud(dt) {
  const h = app.h;
  $('alarm-box').hidden = !(h.alertT > 0);
  if (h.alertT > 0) $('alarm-time').textContent = Math.ceil(h.alertT);
  let status = '';
  if (h.carrier) {
    const missing = h.chars.filter((c) => Math.hypot(c.x - VAN.x, c.z - VAN.z) >= VAN_R).map((c) => c.name);
    status = missing.length ? `To the van! Still missing: ${missing.join(', ')}` : '';
  }
  $('status-box').hidden = !status;
  $('status-box').textContent = status;
  near = h.nearby();
  const a = $('action');
  a.hidden = !near;
  if (near) {
    const k = near.kind;
    let label;
    if (!near.ok) label = { lock: 'Locked: Pip', hack: 'Byte\'s job', vent: 'Only Mini fits' }[k];
    else label = { lock: 'Pick lock', hack: 'Hack', vent: 'Crawl in', clue: 'Read clue', gem: near.camera ? `Grab ${near.gem.num} (camera ON!)` : `Grab gem ${near.gem.num}` }[k];
    $('action-text').textContent = label;
    a.className = !near.ok ? 'off' : k === 'gem' && near.camera ? 'fix' : '';
  }
  mapT -= dt;
  if (mapT <= 0) { mapT = 0.1; drawMinimap(); }
}

// ---------------- Minimap ----------------
let minimapStatic = null, mapT = 0;
function drawMinimap() {
  const cv = $('minimap'), x = cv.getContext('2d');
  const W = cv.width, H = cv.height, s = Math.min(W / GW, H / GH), ox = (W - GW * s) / 2, oz = (H - GH * s) / 2;
  if (!minimapStatic) {
    minimapStatic = document.createElement('canvas');
    minimapStatic.width = W; minimapStatic.height = H;
    const m = minimapStatic.getContext('2d');
    m.fillStyle = '#c9b8e8';
    for (let z = 0; z < GH; z++) for (let xx = 0; xx < GW; xx++) if (walk[z * GW + xx]) m.fillRect(ox + xx * s, oz + z * s, s + 0.5, s + 0.5);
    m.fillStyle = '#5a6078';
    for (const v of VENTS) m.fillRect(ox + v.x * s - 3, oz + v.z * s - 3, 6, 6);
  }
  const h = app.h;
  x.clearRect(0, 0, W, H);
  x.drawImage(minimapStatic, 0, 0);
  const dot = (px, pz, r, col, ring) => { x.beginPath(); x.arc(ox + px * s, oz + pz * s, r, 0, 7); x.fillStyle = col; x.fill(); if (ring) { x.lineWidth = 2; x.strokeStyle = '#241a3e'; x.stroke(); } };
  for (const d of DOORS) if (!h.doors[d.id]) { x.fillStyle = '#e0503a'; x.fillRect(ox + d.x * s, oz + d.z * s, d.w * s, Math.max(2, d.h * s)); }
  if (h.lasersOn) { x.fillStyle = '#ff2a40'; x.fillRect(ox + 34.6 * s, oz + 15 * s, 2, 3 * s); }
  CLUE_SPOTS.forEach((c, i) => { if (!h.found[i]) dot(c.x, c.z, 3.5, '#7fe7ff', true); });
  for (const m of (app.goal && app.goal.marks) || []) dot(m.x, m.z, 4, '#ffcf3a', true);
  if (h.carrier) dot(VAN.x, VAN.z, 6, '#2fbf62', true);
  h.chars.forEach((c, i) => {
    if (i === h.active) return;
    dot(c.x, c.z, 3.5, colorOf(i), true);
  });
  const p = h.player;
  x.save();
  x.translate(ox + p.x * s, oz + p.z * s);
  x.rotate(-p.heading + Math.PI);
  x.beginPath(); x.moveTo(0, -7); x.lineTo(5, 5); x.lineTo(-5, 5); x.closePath();
  x.fillStyle = colorOf(h.active); x.fill(); x.lineWidth = 2; x.strokeStyle = '#241a3e'; x.stroke();
  x.restore();
}

// ---------------- Input ----------------
const keys = new Set();
const stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
let drag = null;
let usingTouch = false;
function moveInput() {
  let ix = 0, iy = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iy += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) iy -= 1;
  if (stick.id !== null) { ix += stick.x; iy -= stick.y; }
  const gp = pad();
  if (gp) {
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    if (Math.hypot(ax, ay) > 0.2) { ix += ax; iy -= ay; }
  }
  const len = Math.hypot(ix, iy);
  if (len > 1) { ix /= len; iy /= len; }
  const y = view.yaw;
  // forward is away from the camera; right is the camera's right
  return { mx: ix * Math.cos(y) - iy * Math.sin(y), mz: -ix * Math.sin(y) - iy * Math.cos(y) };
}
function pad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const g of pads) if (g && g.connected) return g;
  return null;
}
const padPrev = [];
function pollPad(dt) {
  const g = pad();
  if (!g) return;
  const rx = g.axes[2] || 0;
  if (Math.abs(rx) > 0.2 && app.mode === 'play') view.yaw -= rx * dt * 2.6;
  const pressed = (i) => g.buttons[i] && g.buttons[i].pressed;
  const edge = (i) => { const p = pressed(i), was = padPrev[i]; padPrev[i] = p; return p && !was; };
  if (edge(0)) { if (app.mode === 'play') doAction(); else if (app.mode === 'cut') endCut(); else { const f = document.activeElement; if (f && f.click && f !== document.body) f.click(); } }
  if (edge(9)) { if (app.mode === 'play') openPause(); else if (app.mode === 'paused') resume(); }
  if (edge(1) && app.mode === 'paused') resume();
  if (edge(12) || edge(13)) moveFocus(edge(13) || pressed(13) ? 1 : -1);
  if (app.mode === 'play' && app.h) {
    if (edge(4)) { app.h.cycle(-1); handleEvents(); }
    if (edge(5)) { app.h.cycle(1); handleEvents(); }
    if (edge(3)) { app.h.toggleFollow(); handleEvents(); }
  }
}
function moveFocus(d) {
  const all = [...document.querySelectorAll('#overlay section:not([hidden]) button')].filter((b) => b.offsetParent);
  if (!all.length) return;
  const i = all.indexOf(document.activeElement);
  all[(i + d + all.length) % all.length].focus();
}

window.addEventListener('keydown', (e) => {
  sound.unlock();
  if (!$('mg').hidden) return; // mini-game has its own keys
  const k = e.code;
  if (app.mode === 'play') {
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyQ', 'KeyE', 'Space'].includes(k)) e.preventDefault();
    if (k === 'Tab') e.preventDefault();
    if ((k === 'KeyE' || k === 'Space' || k === 'Enter') && !e.repeat) { doAction(); return; }
    if (!e.repeat && (k === 'Digit1' || k === 'Digit2' || k === 'Digit3')) { app.h.switchTo(+k.slice(5) - 1); handleEvents(); return; }
    if (!e.repeat && k === 'Tab') { app.h.cycle(e.shiftKey ? -1 : 1); handleEvents(); return; }
    if (!e.repeat && k === 'KeyF') { app.h.toggleFollow(); handleEvents(); return; }
    if (k === 'Escape' || k === 'KeyP') { openPause(); return; }
  } else if (app.mode === 'paused' && (k === 'Escape' || k === 'KeyP')) { resume(); return; }
  else if (app.mode === 'cut' && (k === 'Escape' || k === 'Enter' || k === 'Space')) { e.preventDefault(); endCut(); return; }
  keys.add(k);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => { keys.clear(); if (app.mode === 'play') openPause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && app.mode === 'play') openPause(); });

const canvas = $('game');
function onDown(e) {
  sound.unlock();
  if (e.pointerType === 'touch' && !usingTouch) { usingTouch = true; document.body.classList.add('touch'); }
  if (app.mode !== 'play') return;
  if (e.pointerType === 'touch' && e.clientX < window.innerWidth * 0.5 && stick.id === null) {
    stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.x = stick.y = 0;
    const s = $('stick'); s.style.display = 'block'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px';
    s.style.setProperty('--sx', '0px'); s.style.setProperty('--sy', '0px');
    return;
  }
  if (!drag) drag = { id: e.pointerId, x: e.clientX };
}
function onMove(e) {
  if (e.pointerId === stick.id) {
    const dx = e.clientX - stick.ox, dy = e.clientY - stick.oy, r = 50, l = Math.hypot(dx, dy), k = l > r ? r / l : 1;
    stick.x = (dx * k) / r; stick.y = (dy * k) / r;
    const s = $('stick'); s.style.setProperty('--sx', dx * k + 'px'); s.style.setProperty('--sy', dy * k + 'px');
  } else if (drag && e.pointerId === drag.id) {
    view.yaw -= (e.clientX - drag.x) * 0.006;
    drag.x = e.clientX;
  }
}
function onUp(e) {
  if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; $('stick').style.display = 'none'; }
  if (drag && e.pointerId === drag.id) drag = null;
}
canvas.addEventListener('pointerdown', onDown);
$('stick-zone').addEventListener('pointerdown', onDown);
window.addEventListener('pointermove', onMove);
window.addEventListener('pointerup', onUp);
window.addEventListener('pointercancel', onUp);
document.addEventListener('pointerdown', (e) => { sound.unlock(); if (e.pointerType === 'touch' && !usingTouch) { usingTouch = true; document.body.classList.add('touch'); } }, true);
$('action').addEventListener('click', () => doAction());
$('btn-follow').addEventListener('click', () => { sound.unlock(); if (app.mode === 'play' && app.h) { app.h.toggleFollow(); handleEvents(); } });

// ---------------- Pause and settings ----------------
function openPause() {
  if (app.mode !== 'play') return;
  app.mode = 'paused';
  keys.clear();
  backTo = 'pause';
  show('pause');
}
function resume() {
  if (app.mode !== 'paused') return;
  app.mode = 'play';
  show(null);
}
function openSettings(from) {
  backTo = from;
  $('set-vol').value = save.settings.volume;
  $('set-gfx').value = save.settings.gfx;
  $('set-reduced').checked = reduced();
  $('set-fps').checked = !!save.settings.fps;
  show('settings');
}
$('set-vol').oninput = (e) => { save.settings.volume = +e.target.value; sound.setVolume(save.settings.volume); P.save(save); };
$('set-gfx').onchange = (e) => { save.settings.gfx = e.target.value; applyGfx(); P.save(save); };
$('set-reduced').onchange = (e) => { save.settings.reduced = e.target.checked; view.reducedMotion = reduced(); P.save(save); };
$('set-fps').onchange = (e) => { save.settings.fps = e.target.checked; $('fps').hidden = !e.target.checked; P.save(save); };

for (const b of document.querySelectorAll('.back')) b.onclick = () => { sound.play('click'); show(backTo); if (backTo === 'title') renderProfile(); };
$('btn-play').onclick = () => { sound.unlock(); sound.play('click'); backTo = 'title'; show('play'); };
$('btn-style').onclick = () => { sound.play('click'); backTo = 'title'; renderStyle(); show('style'); };
$('btn-howto').onclick = () => { sound.play('click'); backTo = 'title'; show('howto'); };
$('btn-settings').onclick = () => { sound.play('click'); openSettings('title'); };
for (const b of document.querySelectorAll('.choice')) b.onclick = () => { sound.unlock(); sound.play('click'); startHeist(b.dataset.diff); };
$('btn-resume').onclick = resume;
$('btn-pause').onclick = () => openPause();
$('btn-pause-howto').onclick = () => { backTo = 'pause'; show('howto'); };
$('btn-pause-settings').onclick = () => openSettings('pause');
$('btn-quit').onclick = () => { track('heist_quit', {}); toTitle(); };
$('btn-again').onclick = () => { sound.play('click'); startHeist(save.settings.difficulty || 'easy'); };
$('btn-menu').onclick = () => toTitle();
$('skip').onclick = () => endCut();

// ---------------- Graphics quality ----------------
const perf = { acc: 0, n: 0, good: 0, worst: 0 };
function applyGfx() {
  const g = save.settings.gfx;
  if (g === 'high') { view.renderScale = 1; view.setShadows(true); }
  else if (g === 'low') { view.renderScale = 0.6; view.setShadows(false); }
  else { view.renderScale = 1; view.setShadows(true); }
  resize();
}
function autoQuality(ms) {
  perf.acc += ms; perf.n++;
  if (perf.n < 90) return;
  const avg = perf.acc / perf.n;
  perf.acc = 0; perf.n = 0;
  if (save.settings.gfx !== 'auto' || app.mode !== 'play') return;
  if (avg > 21) {
    perf.good = 0;
    if (view.renderScale > 0.62) { view.renderScale = Math.max(0.6, view.renderScale - 0.15); resize(); }
    else if (view.shadows) view.setShadows(false);
  } else if (avg < 12.5) {
    perf.good++;
    if (perf.good >= 4 && view.renderScale < 1) { view.renderScale = Math.min(1, view.renderScale + 0.1); resize(); perf.good = 0; }
  }
}
function resize() { view.resize(window.innerWidth, window.innerHeight); }
window.addEventListener('resize', resize);

// ---------------- Main loop ----------------
let last = performance.now(), fpsT = 0, fpsN = 0, firstFrame = true;
const cpu = { update: 0, draw: 0, n: 0 };
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000;
  last = now;
  const dt = Math.min(0.05, raw);
  const t0 = performance.now();
  pollPad(dt);
  const h = app.h;
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('show'); }
  if (app.mode === 'play' && h && !app.hostPaused) {
    if (keys.has('KeyQ')) view.yaw += dt * 2.2;
    if (keys.has('KeyR')) view.yaw -= dt * 2.2;
    const inp = moveInput();
    let left = dt;
    while (left > 1e-6 && h.phase === 'play') { const s = Math.min(1 / 30, left); h.update(s, inp); left -= s; }
    handleEvents();
    if (app.mode === 'play') updateHud(dt);
  }
  if (app.mode === 'cut' && app.cut) {
    const c = app.cut;
    c.t += dt;
    const s = c.shots[c.i];
    if (s && c.t >= s.dur) nextShot();
  }
  if (app.vanDrive !== undefined) {
    app.vanDrive += dt;
    const k = Math.max(0, app.vanDrive - 0.4);
    view.van.position.x = view.vanHome.x - k * k * 5;
  }
  const t1 = performance.now();
  view.draw(h, dt, {
    marks: h && app.mode === 'play' && app.goal ? app.goal.marks : [],
    showYou: app.mode === 'cut' || app.mode === 'ending',
    hideCrew: app.vanDrive !== undefined && app.vanDrive > 0.3,
  });
  const t2 = performance.now();
  cpu.update += t1 - t0; cpu.draw += t2 - t1; cpu.n++;
  autoQuality(raw * 1000);
  fpsT += raw; fpsN++;
  if (fpsT >= 0.5) { $('fps').textContent = `${Math.round(fpsN / fpsT)} fps · ${view.renderer.info.render.calls} draws · ${Math.round(view.renderScale * 100)}%`; fpsT = 0; fpsN = 0; }
  if (firstFrame) { firstFrame = false; sdkReady.then(() => { if (sdkOk) og.ready(); }); }
}

// Read-only hook for automated checks (never changes the game).
window.__capercrew = {
  get mode() { return app.mode; },
  get phase() { return app.h ? app.h.phase : null; },
  get active() { return app.h ? app.h.active : -1; },
  get crew() { return app.h ? app.h.chars.map((c) => ({ name: c.name, gadget: c.gadget, x: c.x, z: c.z, carrying: c.carrying })) : []; },
  get player() { const p = app.h && app.h.player; return p ? { x: p.x, z: p.z, name: p.name } : null; },
  get near() { const n = app.h ? app.h.nearby() : null; return n ? { kind: n.kind, ok: n.ok, gem: n.gem ? n.gem.i : undefined, camera: n.camera } : null; },
  get state() {
    const h = app.h;
    if (!h) return null;
    return { doors: { ...h.doors }, lasersOn: h.lasersOn, cameraOn: h.cameraOn, found: h.found.slice(), candidates: h.candidates, real: h.realGem, alertT: h.alertT, followOn: h.followOn, stats: { ...h.stats }, gems: h.gems.map((g) => ({ gone: g.gone })) };
  },
  get goal() { return app.goal ? app.goal.text : ''; },
  get yaw() { return view.yaw; },
  get result() { return app.h ? app.h.result : null; },
  get save() { return JSON.parse(JSON.stringify(save)); },
  get draws() { return view.renderer.info.render.calls; },
  get triangles() { return view.renderer.info.render.triangles; },
  get programs() { return view.renderer.info.programs ? view.renderer.info.programs.length : 0; },
  get quality() { return { scale: view.renderScale, shadows: view.shadows, pixelRatio: view.renderer.getPixelRatio() }; },
  cpu() { const r = { updateMs: cpu.update / Math.max(1, cpu.n), drawMs: cpu.draw / Math.max(1, cpu.n), frames: cpu.n }; cpu.update = cpu.draw = cpu.n = 0; return r; },
};

// ---------------- Boot ----------------
function boot() {
  $('fps').hidden = !save.settings.fps;
  sound.setVolume(save.settings.volume);
  resize();
  applyGfx();
  $('load-fill').style.width = '60%';
  // build every shader now (with a full crew, guards and effects showing) so play never stalls
  const warmH = new Heist({ seed: 1, color: save.color, hat: save.hat });
  view.setCrew(warmH.chars);
  view.setGuards(warmH.guards);
  view.setHeist(warmH);
  warmH.alertT = 5;
  view.camMode = 'chase';
  view.draw(warmH, 0.016, { marks: GEM_SPOTS.concat(CLUE_SPOTS, [TERMINAL, VAN]) });
  view.setShadows(false); view.warm();
  view.setShadows(true); view.warm();
  view.camMode = 'orbit';
  view.camSnap = true;
  $('load-fill').style.width = '100%';
  toTitle();
  requestAnimationFrame(frame);
}
boot();
