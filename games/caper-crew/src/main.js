// Caper Crew: Who's the Mole? Screens, input, meetings, cutscenes,
// progression and the OpenGame connection. The rules live in crew.js.
import { og } from '@opengamehq/sdk';
import manifest from '../opengame.json';
import { Heist, COLORS, HATS, HAT_NAMES } from './crew.js';
import { TASKS, GW, GH, walk, PANEL, BELL, VAN, SPAWNS, roomIndexAt, roomName } from './world.js';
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

const app = { mode: 'loading', h: null, paused: false, hostPaused: false, cut: null, meeting: null, over: null, busy: false };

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
const nameOf = (i) => (i === 0 ? 'You' : app.h.chars[i].name);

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
  document.body.classList.remove('cinema');
  $('hud').classList.add('hidden');
  $('meeting').hidden = true;
  renderProfile();
  show('title');
}

// ---------------- Starting a heist ----------------
function startHeist(diff) {
  save.settings.difficulty = diff;
  P.save(save);
  // ?seed=N replays the same heist (same Mole, same bot plans) for sharing and testing
  const qs = new URLSearchParams(location.search).get('seed');
  const h = new Heist({ difficulty: diff, color: save.color, hat: save.hat, seed: qs && /^\d{1,9}$/.test(qs) ? +qs : undefined });
  h.playerFixes = 0; h.playerReports = 0;
  app.h = h;
  view.setCrew(h.chars);
  view.setGuards(h.guards);
  view.yaw = h.player.heading + Math.PI;
  $('meeting').hidden = true;
  buildTaskList();
  track('heist_start', { difficulty: diff });
  playIntro(!save.seenIntro);
}

function buildTaskList() {
  const ul = $('task-list'); ul.innerHTML = '';
  for (const pt of app.h.playerTasks) {
    const t = TASKS.find((x) => x.id === pt.id);
    const li = document.createElement('li');
    li.dataset.id = pt.id;
    li.innerHTML = `<span>${t.name} <small>· ${roomName(roomIndexAt(t.x, t.z))}</small></span>`;
    ul.append(li);
  }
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
    { pos: [4, 4.5, 3.5], look: [9, 1.6, 8], text: '...and full of shiny loot. Like the Starlight Gem!', dur: 3.2, snap: true, rate: 1.2 },
    { pos: [26, 7, 19], look: [26, 1, 26], text: 'Do tasks to fill the Heist Meter, then get to the van.', dur: 3.2, snap: true, rate: 1.4 },
    { pos: [12, 5, 12.8], look: [24, 1, 16.5], text: 'Robot guards patrol the halls. Stay out of their light!', dur: 3.2, snap: true },
    { pos: [BELL.x, 4.5, BELL.z + 6], look: [BELL.x, 1.2, BELL.z], text: 'But one of your crew is secretly THE MOLE...', dur: 3.4, snap: true, rate: 1.6 },
    { pos: behind, look: [p.x, 1.3, p.z], text: 'Find the Mole. Or finish the job. Go, crew!', dur: 2.4, rate: 2.5 },
  ] : [
    { pos: [BELL.x, 9, BELL.z + 10], look: [BELL.x, 1, BELL.z], text: 'One of the crew is the Mole. Watch closely!', dur: 2.6, snap: true, rate: 1.5 },
    { pos: behind, look: [p.x, 1.3, p.z], text: '', dur: 0.9, rate: 3 },
  ];
  shots.forEach((s) => { s.pos = shotPos({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }); });
  runCut(shots, () => { save.seenIntro = true; P.save(save); beginPlay(); });
}

function beginPlay() {
  app.mode = 'play';
  view.camMode = 'chase';
  $('hud').classList.remove('hidden');
  show(null);
  minimapStatic = null;
  toast('Find your tasks! Look for the yellow !', 'gold', 3);
}

// ---------------- Meetings ----------------
function startMeeting() {
  const h = app.h;
  const m = h.meeting;
  app.mode = 'meeting';
  sound.play('bell');
  // everyone gathers around the bell for the talk
  let i = 0;
  for (const c of h.chars) {
    if (c.status === 'home') continue;
    if (c.status === 'bubbled' && !c.isPlayer) continue;
    const s = SPAWNS[i++ % SPAWNS.length];
    c.x = s.x; c.z = s.z; c.moving = false; c.working = false;
    c.heading = Math.atan2(BELL.x - s.x, BELL.z - s.z);
  }
  view.camMode = 'meeting';
  view.camSnap = true;
  flash(0.5);
  $('hud').classList.add('hidden');
  $('meeting').hidden = false;
  $('m-title').textContent = m.reason === 'body' ? 'Bubble found! Huddle!' : 'Huddle Bell!';
  $('m-chat').innerHTML = '';
  $('m-vote').hidden = true;
  $('m-result').hidden = true;
  $('m-next').hidden = false;
  $('m-next').textContent = 'Next';
  app.meeting = { lines: m.lines.slice(), shown: 0, t: 0.4, stage: 'talk', choice: null };
  $('m-next').focus();
}
function addLine(l) {
  const h = app.h;
  const div = document.createElement('div');
  div.className = 'line' + (l.who < 0 ? ' sys' : '') + (/Wait!|saw|clean/.test(l.text) ? ' clue' : '');
  if (l.who >= 0) {
    div.style.setProperty('--c', colorOf(l.who));
    div.innerHTML = `<span class="dot"></span><span><span class="who">${nameOf(l.who)}:</span> <span class="txt"></span></span>`;
    div.querySelector('.txt').textContent = l.text;
    const v = view.chars[l.who];
    if (v) v.wave = 1.2;
  } else {
    div.innerHTML = '<span class="txt"></span>';
    div.querySelector('.txt').textContent = l.text;
  }
  $('m-chat').append(div);
  const card = $('m-chat').parentNode;
  card.scrollTop = card.scrollHeight; // scroll only the card, never the page
  sound.play('click');
  void h;
}
function meetingTick(dt) {
  const M = app.meeting;
  if (!M || M.stage !== 'talk') return;
  M.t -= dt;
  if (M.t <= 0 && M.shown < M.lines.length) {
    addLine(M.lines[M.shown++]);
    M.t = reduced() ? 0.6 : 1.1;
    if (M.shown >= M.lines.length) $('m-next').textContent = 'Vote';
  }
}
function meetingNext() {
  const M = app.meeting;
  if (!M) return;
  sound.unlock();
  if (M.stage === 'talk') {
    if (M.shown < M.lines.length) { while (M.shown < M.lines.length) addLine(M.lines[M.shown++]); $('m-next').textContent = 'Vote'; return; }
    openVote();
  } else if (M.stage === 'result') {
    finishMeeting();
  }
}
function openVote() {
  const h = app.h, M = app.meeting;
  M.stage = 'vote';
  $('m-next').hidden = true;
  $('m-vote').hidden = false;
  const box = $('m-choices'); box.innerHTML = '';
  for (const c of h.chars) {
    if (c.isPlayer || c.status !== 'active') continue;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'vote';
    b.style.setProperty('--c', colorOf(c.id));
    const claim = h.meeting.claims[c.id];
    b.innerHTML = `<span class="dot"></span><span>${c.name}<small>${claim === undefined || claim === -3 ? 'said nothing' : 'said: ' + roomName(claim)}</small></span>`;
    b.onclick = () => castVote(c.id);
    box.append(b);
  }
  $('m-skip').onclick = () => castVote(-1);
  const f = box.querySelector('button'); if (f) f.focus();
}
function castVote(id) {
  const h = app.h, M = app.meeting;
  if (M.stage !== 'vote') return;
  sound.play('vote');
  const r = h.vote(id);
  M.stage = 'result';
  M.result = r;
  $('m-vote').hidden = true;
  const res = $('m-result');
  res.hidden = false;
  const tally = [];
  r.votes.forEach((n, i) => { if (n) tally.push(`${nameOf(i)}: ${n}`); });
  if (r.skip) tally.push(`Skipped: ${r.skip}`);
  let head;
  if (r.ejected < 0) head = 'No one got enough votes. The heist goes on!';
  else if (r.wasMole) head = `${h.chars[r.ejected].name} WAS the Mole!`;
  else head = `${h.chars[r.ejected].name} was NOT the Mole... uh oh.`;
  res.innerHTML = `<div></div><div class="tally"></div>`;
  res.firstChild.textContent = head;
  res.lastChild.textContent = 'Votes: ' + tally.join(' · ');
  $('m-next').hidden = false;
  $('m-next').textContent = r.wasMole ? 'Reveal!' : 'Back to the heist';
  $('m-next').focus();
  if (r.ejected >= 0) {
    const c = h.chars[r.ejected];
    view.cut = { pos: shotPos({ x: c.x + Math.sin(c.heading) * 4.2, y: 2.4, z: c.z + Math.cos(c.heading) * 4.2 }), look: vec([c.x, 1.4, c.z]), fov: 45, rate: 3 };
    sound.play(r.wasMole ? 'reveal' : 'fail');
    if (r.wasMole) view.spark(c.x, 2, c.z, 0xffd23f, 40, 4, 1.2);
    track('vote', { ejected: r.ejected >= 0, wasMole: r.wasMole });
  }
}
function finishMeeting() {
  const h = app.h;
  $('meeting').hidden = true;
  view.cut = null;
  app.meeting = null;
  h.endMeeting();
  if (h.phase === 'over') { handleEvents(); return; }
  app.mode = 'play';
  view.camMode = 'chase';
  view.yaw = h.player.heading + Math.PI;
  view.camSnap = true;
  $('hud').classList.remove('hidden');
}

// ---------------- Game over ----------------
function gameOver(res) {
  const h = app.h;
  app.mode = 'ending';
  const m = h.mole;
  // bring the Mole back for the reveal even if they were sent home
  if (m.status === 'home') { m.status = 'active'; m.x = BELL.x; m.z = BELL.z + 1.5; m.heading = 0; }
  const shots = [];
  if (res.crewWins && res.kind === 'escaped') {
    shots.push({ pos: [VAN.x + 7, 3.2, VAN.z - 3], look: [VAN.x - 2, 1.2, VAN.z], text: 'Everyone into the van!', dur: 2.2, snap: true, on: () => sound.play('van') });
    shots.push({ pos: [VAN.x + 9, 5, VAN.z + 6], look: [VAN.x - 10, 1, VAN.z], text: 'The crew got away with the loot!', dur: 2.6, on: () => { app.vanDrive = 0; } });
  }
  shots.push({ pos: [m.x + Math.sin(m.heading) * 3.6, 2.2, m.z + Math.cos(m.heading) * 3.6], look: [m.x, 1.5, m.z], snap: true, rate: 2,
    text: res.kind === 'caught' ? `Busted! ${m.name} was the Mole all along.` : `The Mole was... ${m.name}!`, dur: 3,
    on: () => { const v = view.chars[m.id]; if (v) { v.group.visible = true; v.wave = 3; } view.spark(m.x, 2.2, m.z, 0xff5fa8, 36, 3.5, 1.2); sound.play('reveal'); } });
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
  if (res.crewWins) save.wins++;
  if (res.kind === 'caught') save.molesCaught++;
  if (res.kind === 'escaped') save.escapes++;
  P.save(save);
  const after = P.levelFromXp(save.xp);
  sound.play(res.crewWins ? 'win' : 'lose');
  const titles = {
    caught: ['Mole caught!', 'You voted out the Mole. Great detective work!'],
    escaped: ['Clean getaway!', 'The meter was full and the crew made it to the van.'],
    alarm: ['The alarm won...', 'Nobody fixed the alarm in time. Next time, run to the Security panel!'],
    outnumbered: ['The Mole wins...', 'Too many crewmates got bubbled or sent home.'],
  };
  const [t1, t2] = titles[res.kind] || ['Heist over', ''];
  $('over-title').textContent = t1;
  $('over-text').textContent = `${t2} The Mole was ${h.mole.name}.`;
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
  if (res.kind === 'caught') achieve('mole_catcher');
  if (res.kind === 'escaped') achieve('getaway');
  if (res.crewWins && !h.stats.wrongVotes) achieve('sharp_eyes');
  track('heist_end', { kind: res.kind, crewWins: res.crewWins, time: Math.round(res.time), tasks: h.stats.tasks });
}

// ---------------- Events from the heist ----------------
function handleEvents() {
  const h = app.h;
  if (!h) return;
  const p = h.player;
  for (const e of h.takeEvents()) {
    switch (e.type) {
      case 'task':
        if (e.mine) { view.spark(e.x, 1.4, e.z, 0xffd23f, 30, 3.2, 1.1); view.addShake(0.2); markTasks(); }
        else if (Math.hypot(e.x - p.x, e.z - p.z) < 14) { view.spark(e.x, 1.4, e.z, 0x9dff6a, 10, 2, 0.8); sound.play('botTask'); }
        break;
      case 'allTasks': toast('All your tasks are done! Help the crew, or hunt the Mole.', 'green', 3.4); break;
      case 'alarm': sound.play('alarm'); flash(0.35); view.addShake(0.35); toast(`ALARM in the ${roomName(e.room)}! Fix it at the Security panel!`, 'red', 3.6); break;
      case 'fixed': sound.play('fixed'); toast(e.who === 0 ? 'You fixed the alarm. Hero!' : `${nameOf(e.who)} fixed the alarm!`, 'green'); break;
      case 'bubble': {
        const b = h.chars[e.who];
        const seen = Math.hypot(b.x - p.x, b.z - p.z) < 14;
        sound.play('bubble');
        toast(seen ? `Uh oh! ${b.name} got trapped in bubble gum!` : 'Pop! Someone got trapped in bubble gum somewhere...', 'pink', 3);
        break;
      }
      case 'playerBubbled': sound.play('bubble'); view.addShake(0.4); toast(`${h.chars[e.by].name} bubbled you! You'll pop free soon. Remember who did it!`, 'pink', 4); break;
      case 'popped': sound.play('pop'); toast('Pop! You\'re free!', 'green', 1.6); break;
      case 'swipe': sound.play('swipe'); toast('Someone swiped loot from the van! Meter down.', 'red', 3); break;
      case 'spotted': sound.play('spotted'); toast('A guard spotted you! Run!', 'red', 1.8); break;
      case 'caught': sound.play('caught'); flash(0.5); toast('Caught! The guard sent you back to the Loading Dock.', 'red', 2.8); view.camSnap = true; break;
      case 'escape': sound.play('escape'); flash(0.4); toast('Heist Meter full! RUN TO THE VAN!', 'gold', 4); break;
      case 'meeting': startMeeting(); break;
      case 'over': gameOver(e); break;
      default: break;
    }
  }
}
function markTasks() {
  for (const pt of app.h.playerTasks) {
    const li = $('task-list').querySelector(`[data-id="${pt.id}"]`);
    if (li) li.classList.toggle('done', pt.done);
  }
}

// ---------------- The action button ----------------
let near = null;
async function doAction() {
  const h = app.h;
  if (app.mode !== 'play' || !h || app.busy) return;
  sound.unlock();
  near = h.nearby();
  if (!near) return;
  if (near.kind === 'task') {
    app.busy = true;
    app.mode = 'minigame';
    const ok = await openMinigame(near.task, { sound, reduced: reduced() });
    app.busy = false;
    if (app.mode !== 'minigame') return;
    app.mode = 'play';
    if (ok) h.completePlayerTask(near.task.id);
    $('game').focus && $('game').blur();
  } else if (near.kind === 'fix') {
    if (h.fixAlarm()) h.playerFixes++;
  } else if (near.kind === 'report') {
    h.playerReports++;
    h.report(near.body);
  } else if (near.kind === 'bell') {
    if (!h.ringBell()) toast(h.escape ? 'No time for talk. Get to the van!' : `The bell needs ${Math.ceil(h.bellCooldown)} more seconds.`);
  }
  handleEvents();
}

function updateHud(dt) {
  const h = app.h;
  $('meter-fill').style.width = h.meter.toFixed(1) + '%';
  $('meter-fill').classList.toggle('full', h.meter >= 100);
  $('meter-num').textContent = Math.floor(h.meter) + '%';
  $('alarm-box').hidden = !h.alarm.on;
  if (h.alarm.on) $('alarm-time').textContent = Math.ceil(h.alarm.left);
  const p = h.player;
  let status = '';
  if (p.status === 'bubbled') status = `Stuck in bubble gum! Popping in ${Math.ceil(h.playerBubbleT)}...`;
  else if (h.escape) status = 'Run to the getaway van at the Loading Dock!';
  $('status-box').hidden = !status;
  $('status-box').textContent = status;
  near = h.nearby();
  const a = $('action');
  const labels = { task: 'Do task', fix: 'Fix alarm', report: 'Report', bell: 'Ring bell' };
  a.hidden = !near;
  if (near) {
    $('action-text').textContent = labels[near.kind];
    a.className = near.kind === 'report' ? 'report' : near.kind === 'fix' ? 'fix' : near.kind === 'bell' && !near.ready ? 'off' : '';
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
  }
  const h = app.h;
  x.clearRect(0, 0, W, H);
  x.drawImage(minimapStatic, 0, 0);
  const dot = (px, pz, r, col, ring) => { x.beginPath(); x.arc(ox + px * s, oz + pz * s, r, 0, 7); x.fillStyle = col; x.fill(); if (ring) { x.lineWidth = 2; x.strokeStyle = '#241a3e'; x.stroke(); } };
  for (const pt of h.playerTasks) if (!pt.done) { const t = TASKS.find((q) => q.id === pt.id); dot(t.x, t.z, 4, '#ffcf3a', true); }
  dot(BELL.x, BELL.z, 3, '#ff8a2a');
  if (h.alarm.on && Math.sin(view.time * 10) > 0) dot(PANEL.x, PANEL.z, 6, '#ff4b5c', true);
  if (h.escape) dot(VAN.x, VAN.z, 6, '#2fbf62', true);
  const p = h.player;
  x.save();
  x.translate(ox + p.x * s, oz + p.z * s);
  x.rotate(-p.heading + Math.PI);
  x.beginPath(); x.moveTo(0, -7); x.lineTo(5, 5); x.lineTo(-5, 5); x.closePath();
  x.fillStyle = colorOf(0); x.fill(); x.lineWidth = 2; x.strokeStyle = '#241a3e'; x.stroke();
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
  if (edge(0)) { if (app.mode === 'play') doAction(); else if (app.mode === 'meeting') meetingNext(); else if (app.mode === 'cut') endCut(); else { const f = document.activeElement; if (f && f.click && f !== document.body) f.click(); } }
  if (edge(9)) { if (app.mode === 'play') openPause(); else if (app.mode === 'paused') resume(); }
  if (edge(1) && app.mode === 'paused') resume();
  if (edge(12) || edge(13)) moveFocus(edge(13) || pressed(13) ? 1 : -1);
}
function moveFocus(d) {
  const all = [...document.querySelectorAll('#overlay section:not([hidden]) button, #meeting:not([hidden]) button:not([hidden])')].filter((b) => b.offsetParent);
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
    if ((k === 'KeyE' || k === 'Space' || k === 'Enter') && !e.repeat) { doAction(); return; }
    if (k === 'Escape' || k === 'KeyP') { openPause(); return; }
  } else if (app.mode === 'paused' && (k === 'Escape' || k === 'KeyP')) { resume(); return; }
  else if (app.mode === 'cut' && (k === 'Escape' || k === 'Enter' || k === 'Space')) { e.preventDefault(); endCut(); return; }
  else if (app.mode === 'meeting' && k === 'Escape') return;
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
$('m-next').onclick = meetingNext;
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
  } else if (app.mode === 'meeting') meetingTick(dt);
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
    myTasks: h && app.mode !== 'meeting' ? h.playerTasks.filter((p) => !p.done).map((p) => TASKS.find((t) => t.id === p.id)) : [],
    nearBell: near && near.kind === 'bell',
    showYou: app.mode === 'meeting' || app.mode === 'cut',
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
  get meter() { return app.h ? app.h.meter : 0; },
  get player() { const p = app.h && app.h.player; return p ? { x: p.x, z: p.z, status: p.status } : null; },
  get near() { return app.h ? app.h.nearby() : null; },
  get tasks() { return app.h ? app.h.playerTasks.map((t) => ({ ...t, ...TASKS.find((q) => q.id === t.id) })) : []; },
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
  view.camMode = 'chase';
  view.draw(warmH, 0.016, { myTasks: TASKS.slice(0, 5) });
  view.setShadows(false); view.warm();
  view.setShadows(true); view.warm();
  view.camMode = 'orbit';
  view.camSnap = true;
  $('load-fill').style.width = '100%';
  toTitle();
  requestAnimationFrame(frame);
}
boot();
