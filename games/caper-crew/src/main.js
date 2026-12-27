// Caper Crew: The Real Gem. Screens, input, crew swapping, cutscenes,
// progression and the OpenGame connection. The rules live in crew.js.
import { og } from '@opengamehq/sdk';
import manifest from '../opengame.json';
import { Heist, COLORS, HATS, HAT_NAMES, VAN_R, DASH, SKILL } from './crew.js';
import { GW, GH, walk, findPath, DOORS, CLUE_SPOTS, TERMINAL, VENTS, VAN, GEM_SPOTS, KEYPAD, S, free as freeAt, sees } from './world.js';
// cutscene camera spots were placed on the first (smaller) layout
const W3 = (a) => [a[0] * S, a[1] > 20 ? a[1] * S : a[1], a[2] * S]; // high overview shots also rise
import { SUSPECT_VOICES } from './levels.js';
import { LEVELS, SUSPECTS, SUSPECT_SPOTS, logLine, dayKey, dailySeed, dailyLevel, challengesFor, rivalAbove, rankOf, rankedSetup, rankPar, addRp, rollSeason, seasonKey, seasonNumber, seasonDaysLeft, seasonPoints, RP_DIV, LEGEND, HEIST_CHALLENGES, CH_TOTAL, CH_REWARD, heistScore, medalFor, nextMedal, GADGETS, MAX_SLOTS, LOOT_NAMES, TWISTS } from './levels.js';
import { SPEAKERS, BRIEFING, NOTES, CONFESS, FINALE, CHATTER, notesFound } from './story.js';
import { View } from './view.js';
import { Sound } from './audio.js';
import { openMinigame } from './minigames.js';
import * as P from './progress.js';

const $ = (id) => document.getElementById(id);
const sound = new Sound();
const save = P.load();
const mql = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
const reduced = () => (save.settings.reduced ?? (mql ? mql.matches : false));
const colorOpen = (id) => P.unlockedAt(P.levelFromXp(save.xp).level).colors.includes(id) || (id === 'gold' && P.goldSuit(save));
if (!colorOpen(save.color)) save.color = 'red';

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
const PANELS = ['shop', 'loading', 'title', 'play', 'accuse', 'ending', 'style', 'howto', 'settings', 'pause', 'over'];
let backTo = 'title';
function show(id) {
  for (const p of PANELS) $(p).hidden = p !== id;
  $('overlay').classList.toggle('hidden', !id);
  $('overlay').classList.toggle('dim', !!id && app.mode !== 'title' && app.mode !== 'loading');
  if (id) setTimeout(() => { const b = $(id).querySelector('button, select, input'); if (b) b.focus({ preventScroll: true }); }, 20);
}
let toastT = 0;
let toastBig = 0; // an important (red) message holds this long before a minor one may replace it
function toast(text, cls = '', secs = 2.6) {
  const t = $('toast');
  const big = /\bred\b/.test(cls);
  if (!big && toastBig > 0) return;
  toastBig = big ? 1.5 : 0;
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
const STREAK_BADGES = [3, 7, 14];
const nearGuard = (h, c, want) => { let bi = -1, bd = 1e9; h.guards.forEach((g, i) => { if (want && !want(g)) return; const d = Math.hypot(g.x - c.x, g.z - c.z); if (d < bd) { bd = d; bi = i; } }); return bi; };
const colorOf = (i) => '#' + app.h.chars[i].color.toString(16).padStart(6, '0');
const nameOf = (i) => app.h.chars[i].name;
const WHO = { lock: 'Pip', hack: 'Byte', vent: 'Mini' };
const KEYOF = { lock: 1, hack: 2, vent: 3 };

// ---------------- Title, profile, looks ----------------
function renderProfile() {
  const lv = P.levelFromXp(save.xp);
  $('profile').innerHTML = `<span class="lv">Level ${lv.level} · ${P.titleFor(lv.level)} · ${rankOf(save.ranked.div, save.ranked.rp).full}</span>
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
    const open = colorOpen(c.id);
    const lockTxt = c.id === 'gold' ? `${P.challengeCount(save)}/${CH_TOTAL}` : `Lv ${P.unlockLevel('colors', c.id)}`;
    b.className = 'sw' + (open ? '' : ' locked') + (save.color === c.id ? ' sel' : '');
    b.style.setProperty('--c', '#' + c.hex.toString(16).padStart(6, '0'));
    b.setAttribute('aria-label', `${c.name}${open ? '' : c.id === 'gold' ? `, unlocks when all ${CH_TOTAL} heist challenges are done` : ', unlocks at level ' + P.unlockLevel('colors', c.id)}`);
    b.setAttribute('aria-pressed', save.color === c.id);
    if (!open) b.innerHTML = `<span class="lock">${lockTxt}</span>`;
    b.onclick = () => { if (!open) { toast(c.id === 'gold' ? `Finish all ${CH_TOTAL} heist challenges to unlock the Gold suit (${P.challengeCount(save)} done).` : `Reach level ${P.unlockLevel('colors', c.id)} to unlock ${c.name}.`); return; } save.color = c.id; P.save(save); sound.play('click'); renderStyle(); };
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
  view.setGhost(false);
  view.setGuards([]);
  view.setHeist(null);
  document.body.classList.remove('cinema');
  $('hud').classList.add('hidden');
  renderProfile();
  show('title');
}

// ---------------- Starting a heist ----------------
// ---------------- Ranked heists ----------------
function startRanked() {
  rollSeason(save.ranked);
  const st = rankedSetup(save.ranked.div, save.ranked.rp);
  const level = st.levels[Math.floor(Math.random() * st.levels.length)];
  startHeist(st.diff, level, false, st);
}
// the next rank tier that adds a new trick, and its name
function nextTwist(div) { const tier = Math.floor(Math.min(div, LEGEND) / 3); const t = TWISTS.find((x) => x.tier > tier); return t ? { t, at: rankOf(t.tier * 3).full } : null; }
function rankBadge(div, into = 0) { const r = rankOf(div, into); return `<span class="rank ${r.id}">${r.full}</span>`; }
function renderRanked() {
  const box = $('ranked-box'); if (!box) return;
  const rk = save.ranked; rollSeason(rk); P.save(save);
  const open = !!save.campaign[1];
  const st = rankedSetup(rk.div, rk.rp), r = rankOf(rk.div, rk.rp);
  const pct = rk.div >= LEGEND ? (rk.rp % RP_DIV) : rk.rp;
  const past = Object.entries(rk.badges).sort().map(([k, d]) => `<span class="badge">S${seasonNumber(k)}: ${rankOf(d).full}</span>`).join(' ');
  box.innerHTML = `<h3>Ranked heists · Season ${seasonNumber(rk.season)}</h3>
    <p class="rank-row">${rankBadge(rk.div, rk.rp)} <span class="muted small">${rk.div >= LEGEND ? 'Legend never ends: every 100 RP is one more star.' : `${rk.rp} / ${RP_DIV} RP to ${rankOf(rk.div + 1).full}`}</span></p>
    <div class="xpbar rp"><i style="width:${pct}%"></i></div>
    <p class="muted small">Every ranked heist gives rank points (RP): more the better you play. Beat the par score (${rankPar(rk.div)}) to climb faster. Higher ranks mean harder museums: ${st.diff === 'easy' ? 'Easy' : 'Tricky'}${st.boost ? `, guards see ${(st.boost * 0.35).toFixed(1)} m further and walk ${Math.round(st.boost * 3)}% faster` : ''}. Season ends in ${seasonDaysLeft()} day${seasonDaysLeft() === 1 ? '' : 's'}, then everyone drops 6 divisions and climbs again.</p>
    <p class="muted small twists">${st.twists.length ? `Tricks at your rank: ${st.twists.map((id) => `<b>${TWISTS.find((t) => t.id === id).name}</b>`).join(', ')}.` : 'No extra tricks yet.'}${nextTwist(rk.div) ? ` Next at ${nextTwist(rk.div).at}: <b>${nextTwist(rk.div).t.name}</b> (${nextTwist(rk.div).t.what})` : ''}</p>
    ${past ? `<p class="badges">Past seasons: ${past}</p>` : ''}
    <button id="btn-ranked" class="primary" type="button" ${open ? '' : 'disabled'}>${open ? 'Play ranked' : 'Finish heist 1 to play ranked'}</button>`;
  $('btn-ranked').onclick = () => { if (!open) return; sound.unlock(); sound.play('click'); startRanked(); };
}

// Heist N opens once heist N-1 has been finished (any stars).
const unlocked = (n) => n === 1 || !!save.campaign[n - 1];
const DIFF_NOTE = {
  easy: 'Easy: slower guards that see less and give up fast. Caught a lot? They get a little slower to react.',
  normal: 'Tricky: guards see further, react faster, and search for you after they lose you.',
  expert: 'Expert: one more guard. They see even further, look behind them and search for you. +20 coins.',
};
function renderPlay() {
  const diff = save.settings.difficulty || 'easy';
  for (const b of document.querySelectorAll('.diff')) b.setAttribute('aria-pressed', b.dataset.diff === diff);
  $('diff-note').textContent = DIFF_NOTE[diff] || DIFF_NOTE.easy;
  const nf = notesFound(save), last = [5, 4, 3, 2, 1].find((n) => save.notes[n]);
  $('story-line').textContent = nf ? `The Candy Mystery: ${nf} of 5 notes found. Latest: "${NOTES[last].text}"` : 'The Candy Mystery: who is swapping the gems for candy? Finish a heist to find the first note.';
  renderLoadout();
  const list = $('heist-list'); list.innerHTML = '';
  for (const L of LEVELS) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'heist'; b.dataset.level = L.n;
    const st = save.campaign[L.n] || 0;
    const open = unlocked(L.n);
    b.disabled = !open;
    const best = (save.heistBest || {})[L.n], med = best != null ? medalFor(best) : null;
    const ducks = ((save.goldDucks || {})[String(L.n)] || []).filter(Boolean).length;
    b.innerHTML = `<span class="num">${L.n}</span><span><b></b><small></small></span><span class="stars">${open ? `<i class="duckct" title="Golden ducks found">Ducks ${ducks}/3</i>` : ''}${open ? '★'.repeat(st) + '☆'.repeat(3 - st) : 'Locked'}${best != null ? `<em class="medal ${med ? med.id : 'none'}">${med ? med.name : 'Best'} · ${best}</em>` : ''}</span>`;
    b.querySelector('b').textContent = L.name;
    b.querySelector('small').textContent = open ? L.trick : `Finish heist ${L.n - 1} to open this one.`;
    if (open) {
      const done = save.heistCh[L.n] || [], row = document.createElement('span');
      row.className = 'chips';
      for (const c of HEIST_CHALLENGES[L.n]) { const ch = document.createElement('i'); const ok = done.includes(c.id); ch.className = 'chip' + (ok ? ' ok' : ''); ch.textContent = (ok ? '✓ ' : '') + c.short; ch.title = c.text; row.append(ch); }
      b.querySelector('small').after(row);
      if (save.ghosts[L.n]) { const gt = Math.round(save.ghosts[L.n].t), gc = document.createElement('i'); gc.className = 'chip ghost'; gc.title = 'Your fastest escape. Its ghost races you.'; gc.textContent = `Fastest ${Math.floor(gt / 60)}:${String(gt % 60).padStart(2, '0')}`; row.append(gc); }
    }
    b.setAttribute('aria-label', `Heist ${L.n}: ${L.name}. ${open ? st + ' of 3 stars. Challenges ' + (save.heistCh[L.n] || []).length + ' of 3.' : 'Locked.'}${best != null ? ` Best score ${best}${med ? ', ' + med.name + ' medal' : ''}.` : ''}`);
    b.onclick = () => { sound.unlock(); sound.play('click'); startHeist(diff, L.n, false); };
    list.append(b);
  }
  const key = dayKey();
  if (save.daily.key !== key) save.daily = { key, done: [], played: false };
  const dl = dailyLevel(key);
  const box = $('daily-box');
  box.innerHTML = `<h3>Daily heist · ${key}</h3><p class="muted small">Everyone gets the same heist today: <b></b>, with the same gems, clues and swapper. New one tomorrow (UTC).</p><ul></ul><button id="btn-daily" class="primary" type="button">Play the daily heist</button>`;
  box.querySelector('b').textContent = `${dl.name}`;
  const st = save.streak, today = st.last === key, alive = today || st.last === dayKey(new Date(Date.now() - 864e5));
  const sl = document.createElement('p'); sl.className = 'streak-line';
  sl.textContent = alive && st.n ? `Streak: ${st.n} day${st.n > 1 ? 's' : ''}${today ? ' (done today!)' : ' (play today to keep it!)'}` : 'Play daily heists on days in a row to build a streak!';
  box.insertBefore(sl, box.querySelector('ul'));
  if (st.badges.length) { const bd = document.createElement('p'); bd.className = 'badges'; bd.innerHTML = st.badges.map((b) => `<span class="badge">${b}-day</span>`).join(' '); box.insertBefore(bd, box.querySelector('ul')); }
  const ul = box.querySelector('ul');
  for (const c of challengesFor(key)) {
    const li = document.createElement('li');
    const done = save.daily.done.includes(c.id);
    li.className = done ? 'done' : '';
    li.textContent = `${c.text} (+${P.XP.challenge} XP)${done ? ' ✓' : ''}`;
    ul.append(li);
  }
  $('btn-daily').onclick = () => { sound.unlock(); sound.play('click'); startHeist(diff, dl.n, true); };
  renderRanked();
}

// ---------------- Crew Shop and loadout ----------------
const GNAME = Object.fromEntries(GADGETS.map((g) => [g.id, g.name]));
function renderLoadout() {
  const bring = save.loadout.map((id) => GNAME[id] + (save.gear[id] > 1 ? ' II' : ''));
  $('loadout-text').textContent = `Gadgets: ${bring.length ? bring.join(' + ') : 'none yet'} · ${save.coins} coins`;
}
function renderShop() {
  $('shop-coins').textContent = save.coins;
  const list = $('shop-list'); list.innerHTML = '';
  for (const g of GADGETS) {
    const lv = save.gear[g.id] || 0, cost = P.nextCost(save, g.id), on = save.loadout.includes(g.id);
    const d = document.createElement('div');
    d.className = 'gadget' + (on ? ' on' : '');
    d.innerHTML = `<b></b><p></p><span class="lv"></span><button class="buy" type="button"></button><button class="bring" type="button"></button>`;
    d.querySelector('b').textContent = g.name + (g.active ? '' : ' (always on)');
    d.querySelector('p').textContent = lv >= 1 ? `${g.what} Upgrade: ${g.lv2}` : g.what;
    d.querySelector('.lv').textContent = lv === 0 ? 'Not owned yet' : lv === 1 ? 'Owned' : 'Owned · upgraded (max)';
    const b = d.querySelector('.buy');
    b.textContent = cost === null ? 'Maxed' : `${lv === 0 ? 'Buy' : 'Upgrade'} · ${cost} coins`;
    b.disabled = cost === null || save.coins < cost;
    b.dataset.id = g.id;
    b.onclick = () => { if (P.buy(save, g.id)) { P.save(save); sound.play('levelup'); toast(`${lv === 0 ? 'Bought' : 'Upgraded'}: ${g.name}!`, 'green', 1.8); renderShop(); } };
    const t = d.querySelector('.bring');
    t.hidden = lv === 0;
    t.dataset.id = g.id;
    t.setAttribute('aria-pressed', on);
    t.textContent = on ? 'Bringing it ✓' : 'Leave at home';
    t.onclick = () => {
      if (!P.toggleLoadout(save, g.id)) { toast(`You can bring ${MAX_SLOTS} gadgets. Leave one at home first.`, '', 2.2); return; }
      P.save(save); sound.play('click'); renderShop();
    };
    list.append(d);
  }
}
$('btn-shop').onclick = () => { sound.unlock(); sound.play('click'); renderShop(); show('shop'); };
$('btn-shop-back').onclick = () => { sound.play('click'); renderPlay(); show('play'); };

function buildGearBar() {
  const h = app.h, bar = $('gear-bar');
  bar.innerHTML = '';
  const db = document.createElement('button');
  db.type = 'button'; db.id = 'btn-dash'; db.className = 'dash';
  db.innerHTML = '<span class="key">Shift</span><span class="name">Dash</span><i></i>';
  db.setAttribute('aria-label', 'Dash: a quick burst of speed, key Shift');
  db.onclick = () => doDash();
  bar.append(db);
  let k = 0;
  for (const id of Object.keys(h.gear)) {
    const g = GADGETS.find((x) => x.id === id);
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.id = id;
    if (g.active) {
      const key = ['G', 'H'][k++];
      b.dataset.key = key;
      b.innerHTML = `<span class="key">${key}</span><span class="name"></span><span class="n"></span>`;
      b.querySelector('.name').textContent = g.name + (id === 'duck' && h.loanDuck ? ' (free)' : '');
      b.onclick = () => useGadget(id);
    } else {
      b.className = 'pas'; b.disabled = false;
      b.innerHTML = '<span class="name"></span>';
      b.querySelector('.name').textContent = g.name + ' on';
      b.tabIndex = -1;
    }
    bar.append(b);
  }
  updateGearBar();
}
function updateGearBar() {
  const h = app.h;
  if (!h) return;
  for (const b of document.querySelectorAll('#gear-bar button[data-key]')) {
    const n = h.uses[b.dataset.id] || 0;
    b.querySelector('.n').textContent = `×${n}`;
    b.disabled = n <= 0;
    b.setAttribute('aria-label', `${GNAME[b.dataset.id]}: ${n} left, key ${b.dataset.key}`);
  }
}
function useGadget(id) {
  const h = app.h;
  if (app.mode !== 'play' || !h) return;
  sound.unlock();
  if (!h.useGadget(id)) { toast(`No ${GNAME[id]} left this heist.`, '', 1.6); return; }
  handleEvents();
}
function doDash() {
  const h = app.h;
  if (app.mode !== 'play' || !h) return;
  sound.unlock();
  if (h.dash()) handleEvents();
}
// the Dash button fills up again while it recharges
function updateDash() {
  const b = $('btn-dash'), h = app.h;
  if (!b || !h) return;
  const left = h.dashCool || 0;
  b.classList.toggle('cool', left > 0);
  b.querySelector('i').style.width = `${Math.round((1 - left / DASH.cool) * 100)}%`;
}
function gadgetKey(key) {
  const b = document.querySelector(`#gear-bar button[data-key="${key}"]`);
  if (b) useGadget(b.dataset.id);
}

function startHeist(diff, level = 1, daily = false, ranked = null) {
  if (!ranked) save.settings.difficulty = diff;
  P.save(save);
  // ?seed=N replays the same heist (same gems and clues) for sharing and testing
  const qs = new URLSearchParams(location.search).get('seed');
  const seed = daily ? dailySeed(dayKey()) : qs && /^\d{1,9}$/.test(qs) ? +qs : undefined;
  const h = new Heist({ difficulty: diff, color: save.color, hat: save.hat, seed, level, daily, gear: P.gearFor(save), ranked: !!ranked, boost: ranked ? ranked.boost : 0, twists: ranked ? ranked.twists : [] });
  app.last = { diff, level, daily, ranked: !!ranked };
  app.h = h;
  app.baseLight = null; app.lightK = 1; app.tickT = 0; $('dark-veil').style.opacity = 0;
  const dk = (save.goldDucks || {})[String(level)] || [];
  h.goldDucks.forEach((d, i) => { d.got = !!dk[i]; });
  view.setCrew(h.chars);
  view.setGuards(h.guards);
  view.setHeist(h);
  view.yaw = 0;
  buildCrewBar();
  buildGearBar();
  renderGoal();
  aimAlongPath();
  setFollowButton();
  track('heist_start', { difficulty: diff, level });
  view.setGuests([]);
  app.chat = {}; radioEnd();
  playIntro();
}

function buildCrewBar() {
  const bar = $('crew-bar'); bar.innerHTML = '';
  app.h.chars.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'crew-card';
    b.dataset.i = i;
    b.style.setProperty('--c', colorOf(i));
    b.innerHTML = `<span class="dot">${i + 1}</span><span>${c.name}<small>${c.gadgetName}${SKILL_TAG[c.gadget] ? ' · ' + SKILL_TAG[c.gadget] : ''}</small></span>`;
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
    b.classList.toggle('netted', h.chars[i].nabbed > 0);
    b.setAttribute('aria-pressed', i === h.active);
  }
}
function setFollowButton() {
  const on = !!(app.h && app.h.followOn);
  $('btn-follow').classList.toggle('on', on);
  $('follow-text').textContent = on ? 'Crew: follow me' : 'Crew: wait here';
}

// The next step, in plain words and short, and where it is (for the ! markers
// and the glowing trail). `who` is the kid who does it (0 Pip, 1 Byte, 2 Mini).
// The staff case is a bonus: it is never a step you must do.
function nextGoal(h) {
  const left = h.clueSpots.map((c, i) => (h.found[i] ? null : c.room)).filter(Boolean);
  if (h.carrier) return { step: 'Last step', text: 'You have the real gem! Run to the van with your crew.', marks: [VAN] };
  if (!h.doors.security) return { step: 'Step 1', text: 'Open the Security door.', who: 0, marks: [DOORS[2].spot] };
  if (h.lasersOn) return { step: 'Step 2', text: 'Hack the Security computer. It turns off the lasers and the gem camera.', who: 1, marks: [TERMINAL] };
  const vaultIn = h.level.gemRoom === 'vault';
  const needVault = left.includes('vault') || vaultIn;
  if (needVault && !h.doors.vault) {
    if (h.vaultPicked) return { step: 'Step 3', text: 'Double lock! Hack the keypad next to the Vault door.', who: 1, marks: [KEYPAD] };
    return { step: 'Step 3', text: 'Open the Vault door.' + (h.level.vaultHack ? ' It has two locks.' : ''), who: 0, marks: [DOORS[1].spot] };
  }
  if (left.length) {
    const marks = [];
    let who;
    if (left.includes('gallery') && !h.doors.gallery) { marks.push(DOORS[0].spot); who = 0; }
    if (left.includes('art')) { marks.push(VENTS[2]); if (left.length === 1) who = 2; }
    h.clueSpots.forEach((c, i) => { if (!h.found[i] && c.room !== 'art' && (c.room !== 'gallery' || h.doors.gallery)) marks.push(c); });
    const found = 3 - left.length;
    return { step: 'Clues', text: `Find the blue ? clue notes (${found} of 3 found). They tell you which gem is real.` + (left.includes('art') ? ' One is in the Art Wing: only Mini fits through the Lobby vent.' : ''), who, marks };
  }
  if (!vaultIn && !h.doors.gallery) return { step: 'Almost there', text: 'Open the Gem Gallery door.', who: 0, marks: [DOORS[0].spot] };
  const one = h.candidates.length === 1 ? h.gems[h.candidates[0]] : null;
  return { step: 'Grab it', text: one ? `Grab gem ${one.num}: it is the only one that fits all three clues.` : 'Grab the gem that fits all three clues.', marks: h.candidates.map((i) => h.gemSpots[i]) };
}
function renderGoal() {
  const h = app.h;
  const g = nextGoal(h);
  app.goal = g;
  const doer = g.who !== undefined ? h.chars[g.who] : null;
  const key = JSON.stringify([g.text, g.who, h.active, h.found, h.candidates, h.talked, h.pagesFound]);
  const ul = $('task-list');
  if (ul.dataset.key === key) return;
  ul.dataset.key = key;
  $('goal-step').textContent = g.step;
  $('goal-text').textContent = g.text;
  const who = $('goal-who');
  who.hidden = !doer;
  if (doer) {
    const mine = g.who === h.active;
    who.textContent = mine ? `${doer.name} can do this. Follow the glowing arrows.` : `${doer.name}'s job: walk there and press E, ${doer.name} steps in. (Or press ${g.who + 1}.)`;
  } else who.textContent = '';
  ul.innerHTML = '';
  const anyClue = h.found.some(Boolean);
  if (anyClue) {
    h.clues.forEach((c, i) => {
      if (!h.found[i]) return;
      const li = document.createElement('li');
      li.className = 'clue done-clue';
      li.textContent = c.text;
      ul.append(li);
    });
    // picture board: the 4 gems, crossed out as each clue rules them out (easier than reading)
    const board = document.createElement('li');
    board.className = 'gem-board';
    board.setAttribute('aria-hidden', 'true');
    const hex = (n) => '#' + n.toString(16).padStart(6, '0');
    for (const g of h.gems) {
      const out = h.clues.some((c, i) => h.found[i] && !c.test(g));
      const chip = document.createElement('span');
      chip.className = 'gem-chip' + (out ? ' out' : '') + (h.candidates.length === 1 && h.candidates[0] === g.i ? ' real' : '');
      chip.style.setProperty('--gem', hex(g.color.hex));
      chip.style.setProperty('--stand', hex(g.stand.hex));
      chip.textContent = g.num;
      board.append(chip);
    }
    ul.append(board);
    const fits = h.candidates.map((i) => `${h.gems[i].num} (${h.gems[i].color.name}, ${h.gems[i].stand.name})`);
    const li = document.createElement('li');
    li.className = 'fits';
    li.textContent = h.candidates.length === 1 ? `The real gem: ${fits[0]}` : `Gems that still fit: ${fits.join(', ')}`;
    ul.append(li);
  }
  const asked = h.talked.filter(Boolean).length;
  const cs = document.createElement('li');
  cs.className = 'bonus';
  cs.textContent = asked ? `Bonus case: ${asked} of 4 staff asked · ${h.pagesFound.filter(Boolean).length} of ${h.pagesFound.length} camera log page${h.pagesFound.length > 1 ? 's' : ''}` : 'Bonus: the 4 staff in the Lobby know who swapped the gems.';
  ul.append(cs);
}

// ---------------- Cutscenes ----------------
// A cutscene is a list of shots: camera position, where it looks, a caption.
function runCut(shots, done) {
  app.mode = 'cut';
  app.cut = { shots, i: -1, t: 0, done };
  // nothing from the heist stays on top of the story
  coachEnd(); radioEnd(); toastT = 0; toastBig = 0; $('toast').classList.remove('show');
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
  const cap = $('caption'), sp = SPEAKERS[s.who];
  cap.textContent = s.text || '';
  cap.classList.toggle('talk', !!sp || !!s.name);
  if (sp || s.name) { const n = document.createElement('b'); n.textContent = s.name || sp.name; n.style.background = s.tag || sp.color; cap.prepend(n); }
  cap.classList.toggle('note', !!s.note);
  cap.classList.toggle('show', !!s.text);
  if (sp) { sound.voice(sp.f, sp.w, s.text.split(' ').length); const v = speakerView(s.who); view.talk(v, Math.min(s.dur - 0.4, 0.5 + s.text.length * 0.045)); }
}
// How long a line stays up: time to read it (a slow reader's pace), never a blink.
const readTime = (text) => Math.max(2.2, Math.min(4.6, 1.1 + text.length * 0.05));
const KID = { pip: 0, byte: 1, mini: 2 };
function speakerView(who) { return who in KID ? view.chars[KID[who]] : who === 'opal' ? (view.guests || [])[0] : who === 's' ? (view.guests || [])[1] : null; }
// A close-up of someone at (x, z): from their front if the camera can stand
// there and see them, else the nearest angle where it can.
function faceShot(x, z, heading, small = false, dist = 3.2) {
  // someone else standing in the way of the camera does not count as a clear view
  const inWay = (cx, cz) => app.h.chars.some((c) => {
    if (Math.hypot(c.x - x, c.z - z) < 0.3) return false;
    const vx = x - cx, vz = z - cz, t = Math.max(0, Math.min(1, ((c.x - cx) * vx + (c.z - cz) * vz) / (vx * vx + vz * vz)));
    return Math.hypot(cx + vx * t - c.x, cz + vz * t - c.z) < 0.75;
  });
  const pass = (strict) => {
    for (let k = 0; k < 16; k++) {
      const a = heading + 0.3 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.39;
      const cx = x + Math.sin(a) * dist, cz = z + Math.cos(a) * dist;
      if (freeAt(cx, cz, 0.35) && sees(cx, cz, x, z) && !(strict && inWay(cx, cz))) return { pos: [cx, small ? 1.35 : 1.75, cz], look: [x, small ? 0.72 : 1.05, z], fov: 42 };
    }
    return null;
  };
  const best = pass(true) || pass(false);
  if (best) return best;
  return { pos: [x + Math.sin(heading) * dist, 3.4, z + Math.cos(heading) * dist], look: [x, 1.1, z], fov: 42 };
}
// Tap, click, E or Space: on to the next line (a double tap cannot skip two).
function nextLine() { if (app.cut && app.cut.t > 0.25) nextShot(); }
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

function playIntro() {
  const h = app.h;
  const p = h.player;
  const L = h.level;
  // the talk plays the first time you do each story heist (after that, the short intro)
  const long = !h.daily && !h.ranked && !save.briefed[L.n];
  const behind = [p.x + Math.sin(view.yaw) * 7, 4.6, p.z + Math.cos(view.yaw) * 7];
  // a low shot of the crew from the front-ish side: the first angle whose camera
  // spot is open floor with a clear view of the kids (fixed spots ended up
  // inside walls and roofs once the map grew)
  let crewPos = behind;
  for (let k = 0; k < 16; k++) {
    const a = view.yaw + Math.PI + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.39;
    const x = p.x + Math.sin(a) * 4.2, z = p.z + Math.cos(a) * 4.2;
    if (freeAt(x, z, 0.4) && sees(x, z, p.x, p.z)) { crewPos = [x, 2.3, z]; break; }
  }
  // the guard shot looks down on a real guard from in front (routes vary each
  // heist), high enough that no wall gets between, so its light shows on the floor
  const g0 = h.guards[0];
  const guardPos = g0 ? [g0.x + Math.sin(g0.heading) * 3.6, 7.5, g0.z + Math.cos(g0.heading) * 3.6] : W3([24, 5, 12.5]);
  const guardLook = g0 ? [g0.x - Math.sin(g0.heading) * 0.8, 0.6, g0.z - Math.cos(g0.heading) * 0.8] : W3([30, 1, 16.5]);
  const gemShot = L.gemRoom === 'vault' ? { pos: W3([25, 3.2, 12.2]), look: W3([25.5, 1.3, 6.5]) } : { pos: W3([8.5, 3.2, 10.5]), look: W3([8.5, 1.3, 4.5]) };
  // everyone turns to the camera while they talk, then back to the job
  const faces = h.chars.map((c) => c.heading);
  const toCam = Math.atan2(crewPos[0] - p.x, crewPos[2] - p.z);
  const camOf = (l) => {
    if (l.shot === 'city') return { pos: W3([26, 34, 66]), look: W3([26, 0, 20]), rate: 1 };
    if (l.shot === 'gems') return { ...gemShot, rate: 1.2 };
    if (l.shot === 'guard') return { pos: guardPos, look: guardLook };
    if (l.shot === 'crew' || !(l.who in KID)) return { pos: crewPos, look: [p.x, 1.0, p.z], rate: 1.4 };
    const c = h.chars[KID[l.who]];
    return faceShot(c.x, c.z, toCam, c.small);
  };
  const shots = long && BRIEFING[L.n] ? [
    ...BRIEFING[L.n].map((l) => ({ ...camOf(l), who: l.who, text: l.text, dur: readTime(l.text), snap: true, on: () => { for (const c of h.chars) c.heading = toCam; } })),
    { pos: behind, look: [p.x, 1.3, p.z], text: L.n === 1 ? 'Find the clues, take the real gem, and get everyone to the van. Go, crew!' : L.trick, dur: 2.8, snap: true, rate: 2.5, on: () => h.chars.forEach((c, i) => { c.heading = faces[i]; }) },
  ] : [
    { pos: W3([26, 30, 62]), look: W3([26, 0, 20]), text: `${h.daily ? 'Daily heist' : 'Heist ' + L.n}: ${L.name}.`, dur: 2.2, snap: true, rate: 1.2 },
    { ...gemShot, text: L.trick, dur: 3.0, snap: true, rate: 1.4 },
    { pos: behind, look: [p.x, 1.3, p.z], text: '', dur: 0.9, rate: 3 },
  ];
  shots.forEach((s) => { s.pos = shotPos({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }); });
  runCut(shots, () => { h.chars.forEach((c, i) => { c.heading = faces[i]; }); save.seenIntro2 = true; if (long) save.briefed[L.n] = 1; P.save(save); beginPlay(); });
}

function beginPlay() {
  app.mode = 'play';
  view.camMode = 'chase';
  view.camSnap = true; // a skipped intro would otherwise glide through the walls on the bigger map
  $('hud').classList.remove('hidden');
  show(null);
  minimapStatic = null;
  coachEnd();
  const h0 = app.h; coach.sx = h0.player.x; coach.sz = h0.player.z;
  app.ghostRec = { p: [], next: 0, gem: null };
  app.ghost = !h0.daily && !h0.ranked && save.settings.ghost !== false ? save.ghosts[h0.level.n] || null : null;
  view.setGhost(!!app.ghost);
  if (h0.ranked) banner(`RANKED · ${rankOf(save.ranked.div, save.ranked.rp).full} · Par ${rankPar(save.ranked.div)}${h0.twists.size ? ` · ${[...h0.twists].map((id) => TWISTS.find((t) => t.id === id).name).join(' + ')}` : ''}`);
  else if (!h0.daily) { const b = (save.heistBest || {})[h0.level.n], nx = nextMedal(b != null ? b : 0); if (nx) banner(b != null ? `Your best ${b}. Beat it: ${nx.name} at ${nx.at}!` : 'Escape with the real gem! Gold medal at 4000.'); }
  if (coachShow('move', touchy() ? '<b>Drag on the left side</b> of the screen to walk.' : '<b>Walk with WASD</b> or the arrow keys.', 12)) return;
  if (h0.loanDuck) toast('A guard stands watch in the Dino Hall. You get a free Decoy Duck for this heist!', 'gold', 4);
  else toast(`Follow the glowing arrows on the floor. ${document.body.classList.contains('touch') ? 'Tap' : 'Press E or tap'} the big button when it shows.`, 'gold', 4);
}

// ---------------- Game over ----------------
function banner(text) {
  const b = $('banner'); if (!b) return;
  b.textContent = text; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  app.bannerT = 2.3; // counted in game time (tick), so a frame-stepped recording shows it for its full length
}
// ---------------- First-time coach ----------------
// One big tip at a time, each shown the first time it is needed and then never
// again (remembered on the device). The daily heist never shows them.
const coach = { cur: null, t: 0, sx: 0, sz: 0 };
const touchy = () => document.body.classList.contains('touch');
function coachShow(id, html, secs = 5) {
  const h = app.h;
  if (!h || h.daily || coach.cur) return false;
  save.coach = save.coach || {};
  if (save.coach[id]) return false;
  save.coach[id] = 1; P.save(save);
  coach.cur = id; coach.t = secs;
  const el = $('coach'); el.innerHTML = html; el.classList.add('show');
  return true;
}
function coachEnd() { coach.cur = null; coach.t = 0; $('coach').classList.remove('show'); }
function coachTick(dt) {
  const h = app.h;
  if (coach.cur === 'move' && h && Math.hypot(h.player.x - coach.sx, h.player.z - coach.sz) > 2.5) coach.t = Math.min(coach.t, 0.4);
  if (coach.cur) { coach.t -= dt; if (coach.t <= 0) coachEnd(); }
  if (!coach.cur && h && save.coach && save.coach.move && !save.coach.arrows) coachShow('arrows', '<b>Follow the glowing arrows</b> on the floor. They always lead to your next step.', 4.5);
}
function gameOver(res) {
  app.mode = 'ending';
  const shots = [
    { pos: [VAN.x + 8.5, 4.4, VAN.z - 4.5], look: [VAN.x + 1, 1.0, VAN.z], text: '', dur: 2.4, snap: true, on: () => { sound.play('cheer'); view.dance(2.4); banner('HEIST COMPLETE!'); } },
    { pos: [VAN.x + 7, 3.2, VAN.z - 3], look: [VAN.x - 2, 1.2, VAN.z], text: 'Everyone into the van!', dur: 2.2, snap: true, on: () => { sound.play('van'); for (const v of view.chars) v.wave = 2; } },
    { pos: [VAN.x + 9, 5, VAN.z + 6], look: [VAN.x - 10, 1, VAN.z], text: 'The crew got away with the real gem!', dur: 2.6, on: () => { app.vanDrive = 0; } },
  ];
  runCut(shots.map((s) => ({ ...s, pos: shotPos({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }) })), () => showAccuse(res));
}

// After the getaway: name the gem swapper from the case notes.
function showAccuse(res) {
  const h = app.h;
  app.mode = 'accuse';
  app.vanDrive = undefined;
  view.van.position.copy(view.vanHome);
  const notes = $('case-notes'); notes.innerHTML = '';
  const said = document.createElement('div');
  said.innerHTML = '<b>What the staff said</b><ul></ul>';
  h.suspects.forEach((sp, i) => {
    const li = document.createElement('li');
    li.textContent = h.talked[i] ? `${sp.name} (${sp.job}): "I was in the ${h.case.claims[i].room}."` : `${sp.name} (${sp.job}): you did not ask.`;
    said.querySelector('ul').append(li);
  });
  const log = document.createElement('div');
  log.innerHTML = '<b>Camera log pages you found</b><ul></ul>';
  let any = false;
  h.case.pages.forEach((page, i) => {
    if (!h.pagesFound[i]) return;
    for (const e of page) {
      any = true;
      const li = document.createElement('li');
      li.textContent = logLine(e);
      if (e.empty) li.className = 'empty-room';
      log.querySelector('ul').append(li);
    }
  });
  if (!any) log.querySelector('ul').innerHTML = '<li>None found. (Byte prints one when hacking the Security computer; others are with the clue notes.)</li>';
  const missing = h.pagesFound.filter((x) => !x).length;
  if (any && missing) { const li = document.createElement('li'); li.className = 'muted'; li.textContent = `${missing} page${missing > 1 ? 's' : ''} not found.`; log.querySelector('ul').append(li); }
  notes.append(said, log);
  const list = $('suspect-list'); list.innerHTML = '';
  h.suspects.forEach((sp, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'suspect';
    b.innerHTML = '<span></span><small></small>';
    b.firstChild.textContent = sp.name; b.lastChild.textContent = sp.job;
    b.onclick = () => accuse(i);
    list.append(b);
  });
  $('accuse-result').textContent = '';
  $('btn-accuse-next').hidden = true;
  $('btn-accuse-skip').hidden = false;
  show('accuse');
}
function accuse(i) {
  const h = app.h;
  if (h.accused >= 0) return;
  const solved = h.accuse(i);
  const c = h.case.culprit, who = h.suspects[c];
  const room = h.case.claims[c].room;
  for (const [k, b] of [...$('suspect-list').children].entries()) { b.disabled = true; if (k === c) b.classList.add('right'); else if (k === i) b.classList.add('wrong'); }
  $('accuse-result').textContent = solved
    ? `Case closed! ${who.name} said they were in the ${room}, but the camera log shows it was empty. ${who.name} hands back the real gems.`
    : `Not this time. It was ${who.name}: they said they were in the ${room}, but the camera log shows it was empty. ${h.suspects[i].name} was telling the truth.`;
  sound.play(solved ? 'escape' : 'click');
  if (solved) flash(0.3);
  handleEvents();
  $('btn-accuse-skip').hidden = true;
  $('btn-accuse-next').hidden = false;
  $('btn-accuse-next').focus({ preventScroll: true });
}
$('btn-accuse-skip').onclick = () => { sound.play('click'); playNote(app.h.result); };
$('btn-accuse-next').onclick = () => { sound.play('click'); playNote(app.h.result); };

// In the Lobby after the case: the swapper owns up (if you named the right one),
// and in a story heist the crew finds the next note from S (once per heist).
const LOBBY_Z = 30.5 * S; // in front of the Lobby table, so it hides nobody
function lobbyCrew() {
  app.h.chars.forEach((c, i) => { c.x = (24.9 + i * 1.1) * S; c.z = LOBBY_Z; c.heading = 0; c.moving = false; c.carrying = false; c.nabbed = 0; const v = view.chars[i]; if (v) { v.dance = v.hop = v.wave = v.work = 0; v.heading = 0; } });
}
function playNote(res) {
  const h = app.h, n = h.level.n, note = NOTES[n];
  const story = !res.daily && !res.ranked && !save.notes[n];
  const shots = [];
  if (res.solved) {
    const c = h.case.culprit, sp = h.suspects[c], vo = SUSPECT_VOICES[c];
    // in front of them they turn to face the kid you play, so the camera stands on that side
    const at = Math.atan2(26 * S - sp.x, 27.1 * S - sp.z);
    shots.push({ ...faceShot(sp.x, sp.z, at), name: sp.name, tag: '#' + sp.color.toString(16).padStart(6, '0'), text: CONFESS[c], dur: readTime(CONFESS[c]), snap: true, on: () => { h.player.x = sp.x + Math.sin(at) * 2.2; h.player.z = sp.z + Math.cos(at) * 2.2; app.hideCrew = true; sound.voice(vo.f, vo.w, 8); view.talk(view.suspects[c], 2.2); } });
  }
  if (story && note) {
    const [who, line] = note.say, i = KID[who], x = (24.9 + i * 1.1) * S, z = LOBBY_Z;
    shots.push({ pos: [26 * S, 2.6, LOBBY_Z + 5.2], look: [26 * S, 1.1, LOBBY_Z], note: true, text: `\u201c${note.text}\u201d`, dur: readTime(note.text) + 0.8, snap: true, on: () => { app.hideCrew = false; lobbyCrew(); sound.play('sparkle'); } });
    shots.push({ ...faceShot(x, z, 0, h.chars[i].small), who, text: line, dur: readTime(line), snap: true, on: () => { app.hideCrew = false; lobbyCrew(); } });
  }
  const done = () => { app.hideCrew = false; if (story) { save.notes[n] = 1; P.save(save); } showOver(res); };
  if (!shots.length) { done(); return; }
  runCut(shots.map((s) => ({ ...s, pos: shotPos({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }) })), done);
}

function showOver(res) {
  const h = app.h;
  $('dark-veil').style.opacity = 0;
  if (app.baseLight) { view.hemi.intensity = app.baseLight.hemi; view.sun.intensity = app.baseLight.sun; app.lightK = 1; }
  app.mode = 'over';
  app.vanDrive = undefined;
  view.van.position.copy(view.vanHome);
  const beforeLv = P.levelFromXp(save.xp).level;
  const { lines, total: base } = P.roundXp(h);
  let total = base;
  if (res.solved) { lines.push(['Named the gem swapper', P.XP.solved]); total += P.XP.solved; save.solved = (save.solved || 0) + 1; }
  // daily challenges (each counts once per day)
  const key = dayKey();
  if (save.daily.key !== key) save.daily = { key, done: [], played: false };
  if (res.daily) save.daily.played = true;
  // daily streak: finish the daily heist on days in a row (badges at 3, 7 and 14 days)
  let streakNote = '';
  if (res.daily) {
    const st = save.streak;
    const yest = dayKey(new Date(Date.now() - 864e5));
    if (st.last !== key) {
      st.n = st.last === yest ? st.n + 1 : 1;
      st.last = key; st.best = Math.max(st.best || 0, st.n);
      for (const b of STREAK_BADGES) if (st.n >= b && !st.badges.includes(b)) { st.badges.push(b); streakNote = ` New badge: ${b}-day streak!`; }
      lines.push([`Daily streak: ${st.n} day${st.n > 1 ? 's' : ''}`, P.XP.challenge]); total += P.XP.challenge;
      if (st.n >= 3) achieve('streak_three');
    }
  }
  app.streakNote = streakNote;
  for (const c of challengesFor(key)) {
    if (!save.daily.done.includes(c.id) && c.test(res)) { save.daily.done.push(c.id); lines.push([`Daily challenge: ${c.text}`, P.XP.challenge]); total += P.XP.challenge; }
  }
  // the story: stars per heist, and the ending after heist 5
  const firstBeat = res.level === 5 && !save.beat && !res.ranked;
  if (!res.ranked) save.campaign[res.level] = Math.max(save.campaign[res.level] || 0, res.stars);
  if (firstBeat) save.beat = true;
  // heist challenges: each pays once, ever; all 15 unlock the Gold suit
  const goldBefore = P.goldSuit(save);
  const newCh = res.ranked ? [] : P.claimChallenges(save, res.level, res);
  for (const c of newCh) { lines.push([`Challenge: ${c.text}`, CH_REWARD.xp]); total += CH_REWARD.xp; }
  const chCoins = newCh.length * CH_REWARD.coins;
  app.chNote = newCh.length ? `Challenge${newCh.length > 1 ? 's' : ''} done: ${newCh.map((c) => c.short).join(', ')} (+${chCoins} coins).` + (!goldBefore && P.goldSuit(save) ? ` ALL ${CH_TOTAL} CHALLENGES! The Gold suit is yours (Style).` : '') : '';
  // the ghost: keep this run if it is your fastest escape on this heist
  view.setGhost(false);
  const oldGhost = res.daily || res.ranked ? null : save.ghosts[res.level];
  const run = app.ghostRec ? { t: res.time, gem: app.ghostRec.gem, p: app.ghostRec.p } : null;
  app.ghostNote = !res.daily && !res.ranked && run && P.keepGhost(save, res.level, run)
    ? (oldGhost ? `New fastest run, ${(oldGhost.t - res.time).toFixed(1)} s quicker! Your ghost will race you next time.` : 'Your ghost will race you on this heist next time.')
    : oldGhost ? `${(res.time - oldGhost.t).toFixed(1)} s slower than your fastest run.` : '';
  app.ghostRec = null;
  save.coins = (save.coins || 0) + (res.coins || 0) + chCoins;
  app.lastCoins = (res.coins || 0) + chCoins;
  const score = heistScore(res);
  save.bestScore = Math.max(save.bestScore || 0, score);
  // medals: a best score for each story heist
  save.heistBest = save.heistBest || {};
  const prevBest = res.daily || res.ranked ? null : save.heistBest[res.level];
  const heistNewBest = !res.daily && !res.ranked && (prevBest == null || score > prevBest);
  if (heistNewBest) save.heistBest[res.level] = score;
  app.medal = { score, prev: prevBest, newBest: heistNewBest, daily: res.daily || res.ranked, best: res.daily || res.ranked ? score : save.heistBest[res.level] };
  // ranked: rank points for this heist (always some, more above the par score)
  app.rank = null;
  if (res.ranked) { rollSeason(save.ranked); const par = rankPar(save.ranked.div); app.rank = { ...addRp(save.ranked, score), par, score }; }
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
  $('over-title').innerHTML = 'Heist done! <span class="star-row"></span>';
  [...stars].forEach((ch, k) => { const sp = document.createElement('span'); sp.className = 'star-pop' + (ch === '★' ? ' on' : ''); sp.textContent = ch; sp.style.animationDelay = (0.25 + k * 0.35) + 's'; $('over-title').querySelector('.star-row').append(sp); if (ch === '★') setTimeout(() => sound.play('good'), 250 + k * 350); });
  const m = Math.floor(time / 60), sec = String(time % 60).padStart(2, '0');
  const notes = [];
  notes.push(res.wrongGrabs ? `${res.wrongGrabs} candy gem${res.wrongGrabs > 1 ? 's' : ''} grabbed by mistake` : 'Real gem on the first try');
  notes.push(res.caught ? `${res.caught} catch${res.caught > 1 ? 'es' : ''} by guards or the camera` : 'nobody got caught');
  $('over-text').textContent = `${res.ranked ? 'Ranked heist' : res.daily ? 'Daily heist' : 'Heist ' + res.level}: ${h.level.name}. Time ${m}:${sec}. ${notes.join(', ')}.${newBest ? ' New best!' : ''}${app.streakNote || ''}`;
  const chList = res.daily || res.ranked ? [] : HEIST_CHALLENGES[res.level] || [];
  const chDone = save.heistCh[res.level] || [];
  $('over-ch').innerHTML = chList.length ? `<b>Heist challenges ${chDone.length}/3</b> · all heists ${P.challengeCount(save)}/${CH_TOTAL}` + chList.map((c) => `<span class="chip${chDone.includes(c.id) ? ' ok' : ''}${newCh.includes(c) ? ' new' : ''}">${chDone.includes(c.id) ? '✓ ' : ''}${c.text}</span>`).join('') + (app.chNote ? `<p class="ch-note">${app.chNote}</p>` : '') + (app.ghostNote ? `<p class="muted small">${app.ghostNote}</p>` : '') : '';
  if (app.rank) { const k = app.rank, rk = save.ranked; $('over-ch').innerHTML = `<div class="rank-res"><b>Ranked: +${k.gain} RP</b> (score ${k.score}, par ${k.par}${k.score > k.par ? ', beat it!' : ''}) ${rankBadge(rk.div, rk.rp)} <span class="muted">${rk.div >= LEGEND ? `${rk.rp % RP_DIV} / ${RP_DIV} RP to the next Legend star` : `${rk.rp} / ${RP_DIV} RP to ${rankOf(rk.div + 1).full}`}</span><div class="xpbar rp"><i style="width:${rk.div >= LEGEND ? rk.rp % RP_DIV : rk.rp}%"></i></div>${k.up ? `<p class="lvup">RANK UP! ${k.before.full} → ${k.after.full}</p>` : ''}</div>`; if (k.up) setTimeout(() => sound.play('levelup'), 900); }
  $('over-coins').textContent = `Coins: +${(res.coins || 0) + chCoins} (loot ${res.loot || 0} from ${res.lootFound || 0} of ${h.loot.length} pieces, plus ${res.stars * 10} for your stars${res.shook ? `, plus ${Math.min(res.shook, 3) * 10} for shaking off ${res.shook === 1 ? 'a chase' : res.shook + ' chases'}` : ''}${chCoins ? `, plus ${chCoins} for challenges` : ''}). You have ${save.coins}. Spend them in the Crew Shop.`;
  $('over-case').textContent = h.accused < 0 ? 'Case: you did not name the swapper.' : res.solved ? 'Case: closed! You named the gem swapper.' : 'Case: wrong person named this time.';
  // too easy or too hard? offer the other level for the next heist (never forced)
  const lv = app.last.diff, to = res.ranked || res.daily ? null : res.caught === 0 && lv === 'easy' ? 'normal' : res.caught === 0 && lv === 'normal' ? 'expert' : res.caught >= 4 && lv === 'expert' ? 'normal' : res.caught >= 4 && lv === 'normal' ? 'easy' : null;
  $('over-diff').hidden = !to;
  if (to) {
    const up = res.caught === 0, name = { easy: 'Easy', normal: 'Tricky', expert: 'Expert' }[to];
    $('over-diff').innerHTML = '<span></span> <button type="button"></button>';
    $('over-diff').firstChild.textContent = up ? 'Nobody got caught! Want smarter guards?' : 'Tough guards! Want a calmer heist?';
    const b = $('over-diff').lastChild; b.textContent = `Play on ${name}`;
    b.onclick = () => { sound.play('click'); app.next.diff = to; b.textContent = `${name} is on`; b.disabled = true; $('btn-again').focus({ preventScroll: true }); };
  }
  const nextOpen = res.level < 5 && !res.daily && !res.ranked;
  $('btn-again').textContent = res.ranked ? 'Next ranked heist' : nextOpen ? `Next heist (${res.level + 1})` : 'Play again';
  app.next = nextOpen ? { ...app.last, level: res.level + 1, daily: false } : { ...app.last };
  showBoard(score);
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
  if (firstBeat) { app.afterEnding = true; playEnding(); } else { show('over'); $('btn-again').focus({ preventScroll: true }); }
  achieve('first_heist');
  if (res.solved) achieve('case_closed');
  if (firstBeat) achieve('beat_game');
  if (res.daily) achieve('daily_done');
  if (!res.wrongGrabs) achieve('sharp_eyes');
  if (!res.caught) achieve('ghost_crew');
  if (res.gadgets >= 3) achieve('full_toolkit');
  track('heist_end', { result: 'escaped', score, level: res.level, duration_ms: Math.round(res.time * 1000) });
}

// The leaderboard: your best heist score (stars, the case and speed), on OpenGame only.
async function showBoard(score) {
  const box = $('over-board');
  const md = app.medal || {}, won = medalFor(score), nx = nextMedal(md.best != null ? md.best : score);
  const medalLine = md.daily ? '' : `<p class="medal-line">${won ? `<em class="medal ${won.id}">${won.name} medal</em> ` : ''}${md.newBest ? (md.prev == null ? 'First score on this heist!' : `New best on this heist (was ${md.prev})!`) : `Best on this heist: ${md.best}.`} ${nx ? `Next: <b>${nx.name}</b> at ${nx.at} (${nx.at - (md.best != null ? md.best : score)} more points).` : 'Top medal: Diamond!'}</p>`;
  const mine = `<p><b>Score ${score}</b> of 5000 (stars x 1000, the case 1000, speed up to 1000). Your best: ${save.bestScore}.</p>` + medalLine;
  if (!sdkOk) { box.innerHTML = mine + '<p class="muted small">The global leaderboard shows when you play Caper Crew on OpenGame. Your scores stay on this device.</p>'; return; }
  box.innerHTML = mine + '<p class="muted small">Loading the leaderboard...</p>';
  try {
    if (res0Ranked()) { try { await og.leaderboard('season_rp').submit(seasonPoints(save.ranked)).catch(() => {}); } catch {} }
    const b = og.leaderboard('heist_best');
    await b.submit(score).catch(() => {});
    const top = await b.top({ limit: 5 });
    if (!top.ok) { box.innerHTML = mine + '<p class="muted small">' + (top.error === 'unavailable' ? 'The global leaderboard shows when you play Caper Crew on OpenGame.' : 'The leaderboard could not load just now.') + '</p>'; return; }
    const rows = (top.value.entries || top.value || []).slice(0, 5);
    const ol = document.createElement('ol');
    for (const r of rows) { const li = document.createElement('li'); li.textContent = `${r.name || r.displayName || 'Player'}: ${r.score}`; ol.append(li); }
    box.innerHTML = mine + '<b>Top crews</b>';
    box.append(ol);
    try { const me = await b.me(); const r = me && me.ok && me.value; if (r && r.rank) { const p = document.createElement('p'); p.className = 'rank-line'; p.innerHTML = `You are <b>#${r.rank}</b> in the world with ${r.score}. ${r.rank > 1 ? 'Play again to climb!' : 'Top crew!'}`; box.append(p);
      if (r.rank > 1) { const ar = await b.around().catch(() => null); const rv = rivalAbove(ar && ar.ok ? (ar.value.entries || ar.value || []) : [], r); if (rv) { const q = document.createElement('p'); q.className = 'rival-line'; q.innerHTML = `Next rival: <b></b> (#${rv.rank}) with ${rv.score}. Beat them by <b>${rv.score - r.score + 1}</b> points!`; q.querySelector('b').textContent = rv.name || rv.displayName || 'a crew'; box.append(q); } }
    } } catch {}
  } catch { box.innerHTML = mine + '<p class="muted small">The leaderboard could not load just now.</p>'; }
}

const res0Ranked = () => !!(app.h && app.h.ranked);

// The ending (first time heist 5 is done): a party in the Lobby, then the credits.
function playEnding() {
  app.mode = 'ending';
  lobbyCrew();
  const h = app.h, cx = 26 * S, cz = LOBBY_Z;
  // Opal and the Professor stand facing the crew's camera, one on each side
  view.setGuests([
    { name: 'Opal', color: 0x8a5cff, skin: 0x8d5524, hat: 'headphones', noMask: true, x: cx - 3.4, z: cz - 0.3, heading: 0.45 },
    { name: 'Sprinkle', color: 0xff5fb0, skin: 0xffd9b8, hat: 'tophat', noMask: true, x: cx + 3.4, z: cz - 0.3, heading: -0.45 },
  ]);
  const wide = { pos: [cx, 2.9, cz + 5.5], look: [cx, 1.1, cz], fov: 58 };
  const camOf = (l) => {
    if (l.shot || !l.who) return wide;
    if (l.who in KID) { const c = h.chars[KID[l.who]]; return faceShot(c.x, c.z, 0, c.small); }
    return l.who === 'opal' ? faceShot(cx - 3.4, cz - 0.3, 0.15) : faceShot(cx + 3.4, cz - 0.3, -0.75);
  };
  const shots = FINALE.map((l) => ({ ...camOf(l), who: l.who, text: l.text, dur: readTime(l.text) + (l.shot === 'party' ? 1 : 0), snap: true, on: () => {
    if (!l.party) return;
    view.dance(5); sound.play(l.shot === 'party' ? 'cheer' : 'levelup');
    for (const col of [0xff8ad8, 0xffd23f, 0x7fe7ff]) view.spark(cx, 2.4, cz + 0.6, col, 24, 4, 1.6);
  } }));
  runCut(shots.map((s) => ({ ...s, pos: shotPos({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }) })), () => { app.mode = 'over'; show('ending'); });
}
$('btn-ending-ok').onclick = () => { sound.play('click'); show('over'); };

// ---------------- Crew chatter ----------------
// A short line from one of the kids at the big moments, bottom left, each at
// most once a heist. It never covers the messages that tell you what to do.
function chatter(beat, wait = 0) {
  const list = CHATTER[beat];
  if (!list || !app.chat || app.chat[beat] || window.innerHeight < 520) return; // no room for it on a sideways phone
  app.chat[beat] = 1;
  const [who, text] = list[app.h.level.n % list.length];
  app.radio = { who, text, wait, t: readTime(text) };
}
function radioEnd() { app.radio = null; $('radio').classList.remove('show'); }
function radioTick(dt) {
  const r = app.radio; if (!r) return;
  if (r.wait > 0) { r.wait -= dt; return; }
  if (!r.on) {
    r.on = true;
    const sp = SPEAKERS[r.who], el = $('radio');
    el.innerHTML = '<b></b><span></span>'; el.firstChild.textContent = sp.name; el.firstChild.style.background = sp.color; el.lastChild.textContent = r.text;
    el.classList.add('show'); sound.voice(sp.f, sp.w, r.text.split(' ').length);
  }
  r.t -= dt; if (r.t <= 0) radioEnd();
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
        if (!e.forced) toast(`Now playing ${c.name}: ${c.can}.`, '', 2);
        markCrew();
        break;
      }
      case 'stepin': break;
      case 'follow': setFollowButton(); toast(e.on ? 'Crew: follow me!' : 'Crew: wait here.', '', 1.6); sound.play('click'); break;
      case 'unlocked': sound.play('fixed'); view.addShake(0.15); toast(`Click! ${DOORS.find((d) => d.id === e.id).name.replace(' door', '')} is open!`, 'green'); { const d = DOORS.find((x) => x.id === e.id); view.spark(d.x + d.w / 2, 1.4, d.z + 0.5, 0xffd23f, 26, 3, 1); } break;
      case 'hacked': chatter('hacked', 2.5); sound.play('fixed'); flash(0.25); toast('Hacked! Lasers and camera OFF. Log: ' + e.page.map(logLine).join(' ').replace('Camera log, 9 pm: ', ''), 'green', 4.5); view.spark(TERMINAL.x, 1.5, TERMINAL.z - 1, 0x3fe0ff, 30, 3, 1); break;
      case 'picked': sound.play('fixed'); toast('Pip picked the first lock. Double lock! Byte (2) must hack the keypad next to the door.', 'gold', 3.6); break;
      case 'talk': {
        const sp = h.suspects[e.who];
        sound.play('pop');
        view.say(e.who, e.text, 4);
        const vo = SUSPECT_VOICES[e.who] || SUSPECT_VOICES[0];
        sound.voice(vo.f, vo.w, e.text.split(' ').length);
        app.lastSay = e.text; // the bubble says it; no message box on top of it
        break;
      }
      case 'accused': break;
      case 'vent': sound.play('pop'); toast('Mini made it through!', 'green', 1.4); view.camSnap = true; break;
      case 'clue': if (h.found.every(Boolean)) chatter('clues', 2.5); coachShow('clue', '<b>Clue found!</b> Each clue crosses out gems. Find all 3: the gem left over is the real one.', 5); sound.play('task'); view.spark(h.player.x, 1.6, h.player.z, 0x7fe7ff, 24, 2.6, 1); toast('Clue: ' + e.text + (e.page ? ' Also a log page: ' + e.page.map(logLine).join(' ').replace('Camera log, 9 pm: ', '') : ''), 'gold', e.page ? 5 : 4); break;
      case 'fake': {
        const g = h.gemSpots[e.i];
        sound.play('boing'); flash(0.25); view.addShake(0.3);
        for (const col of [0xff8ad8, 0xffd23f, 0x7fe7ff, 0x9bff7a]) view.spark(g.sx, 1.4, g.sz, col, 14, 3.8, 1.3);
        toast('BOING! Candy! Yum. The guards heard that: sneak!', 'gold', 3);
        break;
      }
      case 'real': {
        chatter('real', 1.2);
        const g = h.gemSpots[e.i];
        sound.play('escape'); sound.play('sparkle'); flash(0.5); view.addShake(0.45);
        view.gemShow(e.i, g.sx, g.sz);
        view.spark(g.sx, 1.5, g.sz, 0xffd23f, 50, 4, 1.4);
        view.cheer(1.3);
        app.slowT = reduced() ? 0 : 0.7;
        setTimeout(() => sound.play('cheer'), 350);
        toast('The REAL gem! Now run to the van!', 'gold', 3.5);
        if (app.ghostRec) app.ghostRec.gem = h.t;
        if (app.ghost && app.ghost.gem) { const d = h.t - app.ghost.gem; banner(d < 0 ? `${Math.abs(d).toFixed(1)} s AHEAD of your best run!` : `${d.toFixed(1)} s behind your best run. Hurry!`); }
        markCrew();
        break;
      }
      case 'loot': {
        const c = h.chars[e.who];
        sound.play('pop');
        view.spark(c.x, 1.0, c.z, 0xffd23f, 22, 2.6, 0.9);
        view.lootTaken(e.i);
        toast(`${LOOT_NAMES[e.kind]}! +${e.value} coins${e.value >= 25 ? ' (risky!)' : ''}`, 'gold', 2);
        break;
      }
      case 'gadget': {
        updateGearBar();
        if (e.id === 'duck') { sound.play('pop'); view.addDuck(e.x, e.z); toast(e.lured ? `Squeak! ${e.lured} guard${e.lured > 1 ? 's' : ''} went to stare at the duck.` : 'Squeak! No guard was close enough to hear it.', e.lured ? 'green' : '', 2); }
        else { sound.play('swipe'); view.addSmoke(e.x, e.z); toast('Poof! Guards cannot see into or through the smoke.', 'green', 2); }
        break;
      }
      case 'notice': { sound.play('notice'); sound.play('spin'); view.addShake(0.12); const gi = nearGuard(h, h.chars[e.who], (g) => g.state === 'notice'); view.guardFx(gi, 'spin'); toast(`?! Hide or Dash, quick!`, 'red', 1.4); coachShow('notice', `<b>A guard saw you!</b> Get out of its light, or ${touchy() ? 'tap Dash' : 'press Shift to dash'}. Then it gives up.`, 5); break; }
      case 'surprise': {
        if (e.kind === 'dark') { sound.play('reveal'); toast('Lights out! The guards can barely see: sneak NOW!', 'gold', 3); }
        else { sound.play('bell'); toast('Shift change! The guards turned around!', 'gold', 3); }
        break;
      }
      case 'lookback': { sound.play('huh'); coachShow('lookback', '<b>A guard slowed down: it is about to look behind it!</b> Do not walk right behind guards: they hear you.', 5); break; }
      case 'phew': { sound.play('huh'); view.guardFx(nearGuard(h, h.chars[e.who]), 'huh'); toast(`Phew! "Huh? Must be the wind."`, 'green', 1.6); break; }
      case 'rescued': {
        sound.play('shook'); const c = h.chars[e.who];
        view.spark(c.x, 1.2, c.z, 0x5cff8a, 26, 3, 1);
        toast(`${nameOf(e.by)} set ${nameOf(e.who)} free!`, 'green', 2.2); markCrew(); break;
      }
      case 'sent': toast(`Nobody came in time: ${nameOf(e.who)} was sent back to the van.`, 'red', 2.6); markCrew(); break;
      case 'netted': chatter('caught', 2); coachShow('net', `<b>${nameOf(e.who)} got netted!</b> Walk back and stand next to the net to set them free.`, 5); toast(`${nameOf(e.who)} is stuck in a net. Walk over and stand next to them to set them free.`, 'red', 2.4); break;
      case 'spotted': sound.play('spotted'); view.addShake(0.3); flash(0.2); toast(`A guard spotted ${nameOf(e.who)}! Run! Break their line of sight to shake them off.`, 'red', 2.2); break;
      case 'dash': { sound.play('click'); const c = h.chars[e.who]; view.spark(c.x, 0.3, c.z, 0xffffff, 10, 2, 0.5); view.addShake(0.05); break; }
      case 'gaveup': break;
      case 'shook': {
        sound.play('shook');
        const c = h.chars[e.who];
        view.spark(c.x, 1.2, c.z, 0x6ee7ff, 24, 3, 1);
        view.guardFx(nearGuard(h, c), 'huh'); setTimeout(() => sound.play('huh'), 250);
        toast(e.coins ? `Shook them off! ${nameOf(e.who)} got away. +${e.coins} coins${h.easy ? '' : '. It is still looking: hide!'}` : `Shook them off! ${nameOf(e.who)} got away.`, 'green', 2.2);
        break;
      }
      case 'caught': {
        sound.play('caught'); flash(0.45); view.addShake(0.55);
        if (e.by === 'guard') { view.guardFx(nearGuard(h, h.chars[e.who]), 'yay'); setTimeout(() => sound.play('beep'), 300); }
        const who = nameOf(e.who);
        const why = e.by === 'camera' ? `The gem camera saw ${who}! Byte should hack the Security computer first.`
          : e.nabbed ? `Netted! ${e.you ? `Now you're ${nameOf(h.active)}. ` : ''}Stand by ${who} to set them free.`
          : e.again ? `Caught again so soon! ${who} was sent back to the van.` : `Caught! ${who} was sent back to the van.`;
        toast(why + (e.dropped ? ' The gem went back on its stand.' : '') + (e.lost ? ` They dropped ${e.lost} coins of loot.` : ''), 'red', 3.6);
        view.lootBack(h.loot);
        if (e.who === h.active) view.camSnap = true;
        markCrew();
        break;
      }
      case 'goldduck': {
        const d = h.goldDucks[e.i];
        sound.play('squeak'); sound.play('sparkle');
        view.spark(d.x, 0.8, d.z, 0xffe36a, 34, 3, 1.1);
        const key = String(h.level.n);
        const got = (save.goldDucks[key] = save.goldDucks[key] || [false, false, false]);
        got[e.i] = true; P.save(save);
        const n = got.filter(Boolean).length;
        toast(n === 3 ? 'Golden duck! You found all 3 here!' : `Golden duck! ${n} of 3 in this museum.`, 'gold', 2.4);
        if (n === 3) achieve('duck_hunter');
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
    const g = near.kind === 'lock' ? 'lock' : near.kind === 'hack' || near.kind === 'keypad' ? 'hack' : 'vent';
    // the right kid is close by: they step in and do it
    if (h.handOff(KEYOF[g] - 1)) {
      handleEvents();
      toast(`${WHO[g]} steps in!`, '', 1.4);
      near = h.nearby();
      if (!near || !near.ok) return;
    } else {
      const what = { lock: 'can pick this lock', hack: 'can hack this computer', vent: 'is small enough for vents' }[g];
      toast(`Only ${WHO[g]} ${what}. ${WHO[g]} is too far away: press ${KEYOF[g]} to switch, or F so the crew follows you.`, '', 3.2);
      sound.play('click');
      return;
    }
  }
  const mg = { lock: { name: 'Pick the lock', game: 'dial' }, vent: { name: 'Crawl through the vent', game: 'vent' }, hack: { name: 'Hack the computer', game: 'wires' }, keypad: { name: 'Hack the keypad', game: 'simon' }, gem: { name: 'Grab the gem', game: 'claw' } }[near.kind];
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
  else if (near.kind === 'keypad') h.keypad();
  else if (near.kind === 'talk') h.talk(near.who);
  else if (near.kind === 'vent') h.crawl(near.vent.id);
  else if (near.kind === 'clue') h.readClue(near.i);
  else if (near.kind === 'gem') h.grab(near.gem.i);
  handleEvents();
}

// each kid's sneaking skill, shown on their crew button
const SKILL_TAG = { lock: 'quick dash', hack: 'hides fast', vent: 'small + quick' };
const MEDAL_COL = { bronze: '#b8733a', silver: '#7a8796', gold: '#c99700', diamond: '#2bb5d8' };
function updateHud(dt) {
  const h = app.h;
  const box = $('alarm-box');
  box.hidden = !(h.alertT > 0 || h.gemAlarm);
  box.classList.toggle('gem', !!h.gemAlarm && !(h.alertT > 0));
  if (h.alertT > 0) box.innerHTML = `<b>GUARDS ON ALERT!</b> They see further for <span id="alarm-time">${Math.ceil(h.alertT)}</span>s`;
  else if (h.gemAlarm) box.innerHTML = '<b>ALARM!</b> The gem is gone: get to the van!';
  // the gem alarm ticks like a clock all the way to the van
  if (h.gemAlarm && h.phase === 'play') { app.tickT = (app.tickT || 0) - dt; if (app.tickT <= 0) { app.tickT = 0.5; sound.tone(1600, 0.03, { type: 'square', gain: 0.05 }); } }
  // lights out: the room dims, then comes back
  if (!app.baseLight) app.baseLight = { hemi: view.hemi.intensity, sun: view.sun.intensity };
  const want = h.darkT > 0 ? 0.32 : 1;
  app.lightK = (app.lightK ?? 1) + (want - (app.lightK ?? 1)) * Math.min(1, dt * 3);
  if (Math.abs(app.lightK - 1) > 0.002 || h.darkT > 0) { view.hemi.intensity = app.baseLight.hemi * app.lightK; view.sun.intensity = app.baseLight.sun * app.lightK; }
  $('dark-veil').style.opacity = ((1 - app.lightK) / 0.68).toFixed(3);
  // medal pace: the score you would get if you reached the van right now (the bonus case not counted)
  const starsNow = 1 + (h.stats.caught === 0 ? 1 : 0) + (h.stats.wrongGrabs === 0 ? 1 : 0);
  const paceScore = heistScore({ stars: starsNow, solved: false, time: h.t });
  const pm = medalFor(paceScore), speed = paceScore - starsNow * 1000;
  const pb = $('pace-box'); pb.hidden = false;
  pb.style.setProperty('--medal', pm ? MEDAL_COL[pm.id] : 'var(--muted)');
  pb.innerHTML = `${pm ? `On <b>${pm.name}</b> pace` : '<b>Keep going!</b>'}<br><small>Speed bonus ${speed}</small>`;
  let status = '';
  if (h.carrier) {
    const missing = h.chars.filter((c) => Math.hypot(c.x - VAN.x, c.z - VAN.z) >= VAN_R).map((c) => c.name);
    status = missing.length ? `To the van! Still missing: ${missing.join(', ')}` : '';
  }
  const bag = h.chars.reduce((s, c) => s + h.bag(c), 0);
  $('loot-box').hidden = !bag;
  if (bag) $('loot-box').textContent = `Loot: ${bag} coins`;
  $('status-box').hidden = !status;
  $('status-box').textContent = status;
  near = h.nearby();
  const a = $('action');
  a.hidden = !near;
  if (near) coachShow('action', touchy() ? '<b>Tap the yellow button</b> to do it. The right kid steps in by themselves.' : '<b>Press E</b> (or click the yellow button) to do it. The right kid steps in by themselves.', 5);
  // the first time you come near a posted guard: how to get past it
  const post = h.guards.find((g) => g.post && Math.hypot(g.x - h.player.x, g.z - h.player.z) < 11);
  if (post) coachShow('post', `<b>This guard stands watch.</b> Wait until it turns to look at the wall, or throw a Decoy Duck (${touchy() ? 'tap the duck button' : 'press ' + (document.querySelector('#gear-bar button[data-id="duck"]')?.dataset.key || 'G')}) to pull it off its post.`, 6);
  if (h.carrier) coachShow('gem', '<b>You have the real gem!</b> The alarm is ringing: run to the van with your crew!', 4.5);
  if (near) {
    const k = near.kind;
    let label;
    // each label is worked out only for the kind that is near (a gem label
    // needs near.gem, a talk label needs near.who)
    if (!near.ok) {
      const g = k === 'lock' ? 'lock' : k === 'vent' ? 'vent' : 'hack';
      const kid = h.chars[KEYOF[g] - 1];
      const close = Math.hypot(kid.x - h.player.x, kid.z - h.player.z) <= 6;
      label = close ? { lock: 'Pip: pick lock', hack: 'Byte: hack', keypad: 'Byte: hack keypad', vent: 'Mini: crawl in' }[k] : { lock: 'Locked: Pip', hack: 'Byte\'s job', keypad: 'Byte\'s job', vent: 'Only Mini fits' }[k];
      near.close = close;
    }
    else if (k === 'talk') label = `Ask ${h.suspects[near.who].name}${near.again ? ' again' : ''}`;
    else if (k === 'gem') label = near.camera ? `Grab ${near.gem.num} (camera ON!)` : `Grab gem ${near.gem.num}`;
    else label = { lock: 'Pick lock', hack: 'Hack', keypad: 'Hack keypad', vent: 'Crawl in', clue: 'Read clue' }[k];
    $('action-text').textContent = label;
    a.className = !near.ok && !near.close ? 'off' : k === 'gem' && near.camera ? 'fix' : '';
  }
  mapT -= dt;
  if (mapT <= 0) { mapT = 0.1; drawMinimap(); }
}

// Point the camera down the walkable path to the first goal, so a new player
// who presses W walks along the glowing arrows (they used to face a wall).
function aimAlongPath() {
  const h = app.h, p = h && h.player, marks = (app.goal && app.goal.marks) || [];
  let best = null, bestLen = Infinity;
  for (const m of marks) {
    const path = findPath(p.x, p.z, m.x, m.z);
    if (!path || !path.length) continue;
    let len = 0, prev = p;
    for (const q of path) { len += Math.hypot(q.x - prev.x, q.z - prev.z); prev = q; }
    if (len < bestLen) { bestLen = len; best = path; }
  }
  if (!best) return;
  // a point about 4 m along the path
  let walked = 0, prev = { x: p.x, z: p.z }, aim = best[best.length - 1];
  for (const q of best) { walked += Math.hypot(q.x - prev.x, q.z - prev.z); prev = q; if (walked >= 4) { aim = q; break; } }
  const dx = aim.x - p.x, dz = aim.z - p.z;
  if (Math.hypot(dx, dz) < 0.5) return;
  view.yaw = Math.atan2(-dx, -dz);
  view.camSnap = true;
}

// ---------------- The arrow trail ----------------
// A walkable path from the kid you control to the nearest next-step marker,
// worked out 4 times a second (the map is small, so this is cheap).
let trailT = 0;
function updateTrail(dt) {
  trailT -= dt;
  if (trailT > 0) return;
  trailT = 0.25;
  const h = app.h, p = h.player, marks = (app.goal && app.goal.marks) || [];
  let best = null, bestLen = Infinity;
  for (const m of marks) {
    if (Math.hypot(m.x - p.x, m.z - p.z) < 1.6) continue; // already there
    const path = findPath(p.x, p.z, m.x, m.z);
    if (!path) continue;
    let len = 0, prev = p;
    for (const q of path) { len += Math.hypot(q.x - prev.x, q.z - prev.z); prev = q; }
    if (len < bestLen) { bestLen = len; best = [{ x: p.x, z: p.z }, ...path]; }
  }
  app.trail = best;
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
  h.clueSpots.forEach((c, i) => { if (!h.found[i]) dot(c.x, c.z, 3.5, '#7fe7ff', true); });
  h.suspects.forEach((sp, i) => { if (!h.talked[i]) dot(sp.x, sp.z, 2.5, '#ffffff', true); });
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
  const b1 = edge(1); // read once: edge() remembers the button
  if (b1 && app.mode === 'paused') resume();
  if (edge(12) || edge(13)) moveFocus(edge(13) || pressed(13) ? 1 : -1);
  if (app.mode === 'play' && app.h) {
    if (edge(4)) { app.h.cycle(-1); handleEvents(); }
    if (edge(5)) { app.h.cycle(1); handleEvents(); }
    if (edge(3)) { app.h.toggleFollow(); handleEvents(); }
    if (edge(2)) gadgetKey('G');
    if (b1) gadgetKey('H');
    if (edge(6) || edge(7)) doDash();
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
    if (!e.repeat && (k === 'KeyG' || k === 'KeyH')) { gadgetKey(k.slice(3)); return; }
    if (!e.repeat && (k === 'ShiftLeft' || k === 'ShiftRight')) { doDash(); return; }
    if (k === 'Escape' || k === 'KeyP') { openPause(); return; }
  } else if (app.mode === 'paused' && (k === 'Escape' || k === 'KeyP')) { resume(); return; }
  else if (app.mode === 'cut' && k === 'Escape') { e.preventDefault(); endCut(); return; }
  else if (app.mode === 'cut' && (k === 'Enter' || k === 'Space' || k === 'KeyE')) { if (document.activeElement === $('skip') && k !== 'KeyE') return; e.preventDefault(); if (!e.repeat) nextLine(); return; }
  keys.add(k);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => { keys.clear(); if (app.mode === 'play') openPause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && app.mode === 'play') openPause(); });

const canvas = $('game');
function onDown(e) {
  sound.unlock();
  if (e.pointerType === 'touch' && !usingTouch) { usingTouch = true; document.body.classList.add('touch'); }
  if (app.mode === 'cut') { nextLine(); return; }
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
  $('set-music').checked = save.settings.music !== false;
  $('set-ghost').checked = save.settings.ghost !== false;
  $('set-fps').checked = !!save.settings.fps;
  show('settings');
}
$('set-vol').oninput = (e) => { save.settings.volume = +e.target.value; sound.setVolume(save.settings.volume); P.save(save); };
$('set-gfx').onchange = (e) => { save.settings.gfx = e.target.value; applyGfx(); P.save(save); };
$('set-ghost').onchange = (e) => { save.settings.ghost = e.target.checked; P.save(save); };
$('set-music').onchange = (e) => { save.settings.music = e.target.checked; sound.setMusic(save.settings.music); P.save(save); };
$('set-reduced').onchange = (e) => { save.settings.reduced = e.target.checked; view.reducedMotion = reduced(); P.save(save); };
$('set-fps').onchange = (e) => { save.settings.fps = e.target.checked; $('fps').hidden = !e.target.checked; P.save(save); };

for (const b of document.querySelectorAll('.back')) b.onclick = () => { sound.play('click'); show(backTo); if (backTo === 'title') renderProfile(); };
$('btn-play').onclick = () => {
  sound.unlock(); sound.play('click'); backTo = 'title';
  // a brand-new player goes straight into heist 1 on Easy: no menus to read first
  if (!save.plays && !save.seenIntro2 && !(save.coach && save.coach.quick)) { save.coach = save.coach || {}; save.coach.quick = 1; P.save(save); startHeist('easy', 1, false); return; }
  renderPlay(); show('play');
};
for (const b of document.querySelectorAll('.diff')) b.onclick = () => { sound.play('click'); save.settings.difficulty = b.dataset.diff; P.save(save); renderPlay(); b.focus({ preventScroll: true }); };
$('btn-style').onclick = () => { sound.play('click'); backTo = 'title'; renderStyle(); show('style'); };
$('btn-howto').onclick = () => { sound.play('click'); backTo = 'title'; show('howto'); };
$('btn-settings').onclick = () => { sound.play('click'); openSettings('title'); };
$('btn-resume').onclick = resume;
$('btn-pause').onclick = () => openPause();
$('btn-pause-howto').onclick = () => { backTo = 'pause'; show('howto'); };
$('btn-pause-settings').onclick = () => openSettings('pause');
$('btn-quit').onclick = () => { track('heist_quit', {}); toTitle(); };
$('btn-again').onclick = () => { sound.play('click'); const n = app.next || { diff: save.settings.difficulty || 'easy', level: 1, daily: false }; if (n.ranked) startRanked(); else startHeist(n.diff, n.level, n.daily); };
$('btn-menu').onclick = () => toTitle();
$('skip').onclick = () => endCut();

// ---------------- Graphics quality ----------------
const perf = { acc: 0, n: 0, good: 0, worst: 0, skip: 60, steps: 0 };
function applyGfx() {
  const g = save.settings.gfx;
  if (g === 'high') { view.renderScale = 1; view.setShadows(true); }
  else if (g === 'low') { view.renderScale = 0.6; view.setShadows(false); }
  else { view.renderScale = 1; view.setShadows(true); }
  resize();
}
function autoQuality(ms) {
  // ignore the first second of play (loading hitches) and one-off spikes
  // (a tab switch or a pause), so only steady slowness lowers the quality
  if (app.mode !== 'play') { perf.acc = 0; perf.n = 0; perf.skip = 60; return; }
  if (perf.skip > 0) { perf.skip--; return; }
  perf.acc += Math.min(ms, 100); perf.n++;
  if (perf.n < (perf.steps ? 90 : 45)) return;
  perf.steps = (perf.steps || 0) + 1;
  const avg = perf.acc / perf.n;
  perf.acc = 0; perf.n = 0;
  if (save.settings.gfx !== 'auto' || app.mode !== 'play') return;
  if (avg > 21) {
    perf.good = 0;
    if (view.renderScale > 0.62) { view.renderScale = Math.max(0.6, view.renderScale - 0.15); resize(); }
    else if (view.shadows) view.setShadows(false);
    else if (view.renderScale > 0.5) { view.renderScale = 0.5; resize(); }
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
// Film mode (only in the separate capture build, tests/film): the page draws a
// frame only when the capture script asks, with a fixed time step, so a slow
// test machine still records smooth 30 fps video.
const FILM = typeof window !== 'undefined' && !!window.__CC_FILM;
function frame(now) {
  requestAnimationFrame(frame);
  if (FILM) return;
  const raw = (now - last) / 1000;
  last = now;
  tick(Math.min(0.05, raw), raw);
}
function tick(dt, raw) {
  const t0 = performance.now();
  pollPad(dt);
  const h = app.h;
  if (toastBig > 0) toastBig -= dt;
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('show'); }
  if (app.bannerT > 0) { app.bannerT -= dt; if (app.bannerT <= 0) { const b = $('banner'); if (b) b.classList.remove('show'); } }
  if (app.mode === 'play' && h && !app.hostPaused) {
    // the camera turn eases in and out instead of starting and stopping dead
    const turnWant = (keys.has('KeyQ') ? 2.4 : 0) - (keys.has('KeyR') ? 2.4 : 0);
    app.yawV = (app.yawV || 0) + (turnWant - (app.yawV || 0)) * Math.min(1, dt * 18);
    if (Math.abs(app.yawV) < 0.01) app.yawV = 0;
    view.yaw += app.yawV * dt;
    const inp = app.filmInp ? app.filmInp(h) : moveInput();
    let left = dt;
    // the real-gem moment plays in slow motion for a blink
    if (app.slowT > 0) { app.slowT -= dt; left *= 0.35; }
    while (left > 1e-6 && h.phase === 'play') { const s = Math.min(1 / 30, left); h.update(s, inp); left -= s; }
    const gr = app.ghostRec;
    if (gr) while (gr.next <= h.t && gr.p.length < 7200) { gr.p.push(Math.round(h.player.x * 10), Math.round(h.player.z * 10)); gr.next += P.GHOST_DT; }
    if (app.ghost) view.ghostPose(P.ghostAt(app.ghost, h.t), dt);
    handleEvents();
    if (app.mode === 'play') { updateHud(dt); updateDash(); coachTick(dt); radioTick(dt); }
  }
  // heist music: tiptoe while sneaking, a chase beat the moment any guard is running after you
  const inHeist = h && h.phase === 'play' && (app.mode === 'play' || app.mode === 'minigame') && !app.hostPaused;
  sound.music(!inHeist ? 'off' : (h.gemAlarm || h.guards.some((g) => g.state === 'chase')) ? 'chase' : 'sneak');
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
  // while a mini-game is open the 3D scene behind it is drawn only every 4th
  // frame, so the mini-game itself stays smooth on a weak laptop
  app.mgSkip = app.mode === 'minigame' ? ((app.mgSkip || 0) + 1) % 4 : 0;
  if (h && app.mode === 'play') updateTrail(dt); else app.trail = null;
  if (app.mgSkip === 0) view.draw(h, dt, {
    marks: h && app.mode === 'play' && app.goal ? app.goal.marks : [],
    trail: app.trail,
    showYou: app.mode === 'cut' || app.mode === 'ending',
    hideCrew: app.hideCrew || (app.vanDrive !== undefined && app.vanDrive > 0.3),
    noTags: app.mode === 'cut' && !!app.cut && !!(app.cut.shots[app.cut.i] || {}).who,
  });
  const t2 = performance.now();
  cpu.update += t1 - t0; cpu.draw += t2 - t1; cpu.n++;
  if (!FILM) autoQuality(raw * 1000);
  fpsT += raw; fpsN++;
  if (fpsT >= 0.5) { $('fps').textContent = `${Math.round(fpsN / fpsT)} fps · ${view.renderer.info.render.calls} draws · ${Math.round(view.renderScale * 100)}%`; fpsT = 0; fpsN = 0; }
  if (firstFrame) { firstFrame = false; sdkReady.then(() => { if (sdkOk) og.ready(); }); }
}

// Read-only hook for automated checks (never changes the game).
window.__capercrew = {
  filmTick(dt = 1 / 30) { tick(dt, dt); },
  get cutLine() { const c = app.cut, s = c && c.shots[c.i]; return s ? { i: c.i, n: c.shots.length, who: s.who || s.name || null, text: s.text || '' } : null; },
  get radio() { return app.radio && app.radio.on ? app.radio.text : ''; },
  testStory(kind) { if (kind === 'ending') playEnding(); },
  get lastSay() { return app.lastSay || ''; },
  filmDrive(fn) { app.filmInp = fn; },
  get app() { return FILM ? app : undefined; },
  get mode() { return app.mode; },
  get phase() { return app.h ? app.h.phase : null; },
  get music() { return sound.mode; },
  get active() { return app.h ? app.h.active : -1; },
  get crew() { return app.h ? app.h.chars.map((c) => ({ name: c.name, gadget: c.gadget, x: c.x, z: c.z, carrying: c.carrying })) : []; },
  get player() { const p = app.h && app.h.player; return p ? { x: p.x, z: p.z, name: p.name } : null; },
  get near() { const n = app.h ? app.h.nearby() : null; return n ? { kind: n.kind, ok: n.ok, gem: n.gem ? n.gem.i : undefined, camera: n.camera, who: n.who } : null; },
  get state() {
    const h = app.h;
    if (!h) return null;
    return { doors: { ...h.doors }, lasersOn: h.lasersOn, cameraOn: h.cameraOn, found: h.found.slice(), candidates: h.candidates, real: h.realGem, alertT: h.alertT, followOn: h.followOn, stats: { ...h.stats }, gems: h.gems.map((g) => ({ gone: g.gone })), level: h.level.n, daily: h.daily, talked: h.talked.slice(), pagesFound: h.pagesFound.slice(), vaultPicked: h.vaultPicked };
  },
  // for the browser test's long whole-heist walk only: guards stop seeing (stealth is checked in the rules tests)
  // for tests: open one mini-game on its own and report whether it was won
  openMinigameForTest(game) { app.mgTest = null; openMinigame({ name: { dial: 'Pick the lock', wires: 'Hack the computer', simon: 'Hack the keypad', claw: 'Grab the gem' }[game] || 'Test', game }, { sound, reduced: reduced() }).then((ok) => { app.mgTest = ok; }); },
  get mgTest() { return app.mgTest; },
  get depth() { const h = app.h; return { coins: save.coins, gear: { ...save.gear }, loadout: save.loadout.slice(), uses: h ? { ...h.uses } : {}, loot: h ? h.loot.map((l) => ({ i: l.i, x: l.x, z: l.z, value: l.value, gone: l.gone })) : [], bag: h ? h.chars.reduce((s, c) => s + h.bag(c), 0) : 0, ducks: h ? h.ducks.length : 0, smokes: h ? h.smokes.length : 0, lastCoins: app.lastCoins }; },
  calmGuards(on = true) { if (app.h) app.h.testCalm = !!on; },
  // for screenshots and look checks: put the crew at a spot and face the camera a way
  // for the game page's key art: a fixed camera, and the crew turned a way
  testShot(pos, look, fov = 45) { view.keyArt = !!pos; view.ring.visible = false; view.cut = pos ? { pos: { x: pos[0], y: pos[1], z: pos[2] }, look: { x: look[0], y: look[1], z: look[2] }, fov, rate: 50 } : null; view.camSnap = true; },
  testFace(heading) { const h = app.h; if (!h) return; h.chars.forEach((c) => { c.heading = heading; }); },
  // test helper: net the kid you play (you take over a crewmate) and make a guard stare at you
  testNet() { const h = app.h; if (!h) return; const a = h.player; h.catchKid(a, 'guard'); const me = h.player; const spot = [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].find(([dx, dz]) => freeAt(a.x + dx, a.z + dz)) || [0, 0]; me.x = a.x + spot[0]; me.z = a.z + spot[1]; const g = h.guards[0]; g.x = me.x + 4; g.z = me.z; g.state = 'notice'; g.target = me.id; g.noticeT = 30; view.camSnap = true; },
  // test helper: triangles drawn per kind of thing (to find what to make cheaper)
  testTris() { const out = {}; view.scene.traverse((o) => { if (!o.isMesh || !o.visible || !o.geometry) return; let p = o, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (!vis) return; const g = o.geometry; const t = (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); const k = (o.name || o.parent?.name || g.type) + (o.isInstancedMesh ? ' (inst)' : '') + (t > 3000 ? ' #' + o.id + ' mat:' + (o.material.name || o.material.type) + ' col:' + (o.material.color ? o.material.color.getHexString() : '') + ' vc:' + !!g.attributes.color : ''); out[k] = (out[k] || 0) + t; }); return Object.entries(out).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => k + ' ' + Math.round(v)); },
  // test helper: finish the heist now (all loot taken, quick), for the results screen
  testWin() { const h = app.h; if (!h || h.phase !== 'play') return; h.loot.forEach((l) => { l.gone = true; }); h.t = Math.min(h.t, 170); h.end(); handleEvents(); },
  get ghostOn() { return !!(view.ghost && view.ghost.group.visible); },
  testClues(n = 2) { const h = app.h; if (!h) return; for (let i = 0; i < n; i++) h.readClue(i); },
  testPlace(x, z, yaw = 0) { const h = app.h; if (!h) return; h.chars.forEach((c, i) => { c.x = x + (i - 1) * 0.9; c.z = z + (i === 1 ? 0 : 0.6); c.vx = c.vz = 0; }); view.yaw = yaw; view.camSnap = true; },
  testChase() { const h = app.h; if (!h) return; const g = h.guards[0]; g.state = 'chase'; g.target = h.active; g.chaseT = 0; g.lostT = 0; g.cool = 0; g.path = null; },
  get guards() { return app.h ? { calm: !!app.h.testCalm, sight: app.h.sight(), list: app.h.guards.map((g) => ({ x: g.x, z: g.z, heading: g.heading, state: g.state })) } : null; },
  get goal() { return app.goal ? app.goal.text : ''; },
  get goalWho() { return app.goal ? app.goal.who : undefined; },
  get trail() { return app.trail ? app.trail.length : 0; },
  get trailArrows() { return view.trail.count; },
  // how well the first floor arrow points along the path (1 = exactly, -1 = backwards)
  get trailAim() {
    const t = app.trail; if (!t || view.trail.count < 1) return null;
    const m = new view.trail.instanceMatrix.array.constructor(16); m.set(view.trail.instanceMatrix.array.subarray(0, 16));
    // the arrow's tip (its point furthest from the middle), turned into the world
    const pos = view.trail.geometry.attributes.position;
    let tx = 0, tz = 0, best = -1;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), d = x * x + z * z; if (d > best) { best = d; tx = x; tz = z; } }
    const fx = m[0] * tx + m[8] * tz, fz = m[2] * tx + m[10] * tz, fl = Math.hypot(fx, fz) || 1;
    const a = t[0], b = t[1], dl = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    return (fx / fl) * ((b.x - a.x) / dl) + (fz / fl) * ((b.z - a.z) / dl);
  },
  get yaw() { return view.yaw; },
  set yaw(v) { if (FILM) view.yaw = v; }, // only the capture build may turn the camera from outside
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
  sound.setMusic(save.settings.music !== false);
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
  view.draw(warmH, 0.016, { marks: GEM_SPOTS.concat(CLUE_SPOTS, [TERMINAL, VAN]), trail: [{ x: VAN.x, z: VAN.z }, { x: VAN.x + 6, z: VAN.z }] });
  view.setShadows(false); view.warm();
  view.setShadows(true); view.warm();
  view.camMode = 'orbit';
  view.camSnap = true;
  $('load-fill').style.width = '100%';
  toTitle();
  requestAnimationFrame(frame);
}
boot();
