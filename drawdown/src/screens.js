// DRAWDOWN — menus and screens: title, campaigns, briefings, choices, results, chronicle, skirmish, online, settings, help.
import { app, persist, startDemo, startSkirmish, startMission, setGame, refreshHUD, Minimap } from './main.js';
import { MISSIONS, CAST, TREES, LINKS, endingText, missionSetup } from './campaign.js';
import { MAP_SPECS, builtinMap, deserialize } from './maps.js';
import { FACTIONS, UNITS, TEAM_COLORS } from './data.js';
import * as Net from './net.js';

const host = () => document.getElementById('screens');
function screen(html, cls = '') {
  host().innerHTML = `<div class="scr ${cls}"><div class="card ${cls.split(' ').includes('narrow') ? 'narrow' : ''}">${html}</div></div>`;
  const root = host().firstChild;
  for (const b of root.querySelectorAll('button')) b.addEventListener('click', () => app.audio.ui('click'));
  return root;
}
export function close() { host().innerHTML = ''; }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function toDemo() { if (app.net) Net.leave(); if (app.editor) { app.editor.close(); app.editor = null; } if (app.mode !== 'demo') startDemo(); app.mission = null; }

// ---------- title ----------
export function showMain() {
  toDemo();
  const s = app.save;
  const r = screen(`
    <div class="disp" style="color:var(--amber);font-weight:800;font-size:13px">A desert water war</div>
    <h1 class="disp">Draw<em>down</em></h1>
    <p class="lead">Halcyon, a very polite AI datacenter, is pumping the desert dry to keep its servers cool. A union of linemen, pipefitters and one anxious forklift robot fights back. Build a base, pump water, raise an army and take the basin.</p>
    <div class="menu">
      <button class="big prim" data-go="union"><b>Union campaign</b><span>Dry Creek Local 77 · ${doneCount('union')}/6 missions</span></button>
      <button class="big prim" data-go="halcyon"><b>Halcyon campaign</b><span>The courteous datacenter · ${doneCount('halcyon')}/6 missions</span></button>
      <button class="big" data-go="chron"><b>Chronicle</b><span>How the two stories change each other</span></button>
      <button class="big" data-go="skirm"><b>Skirmish</b><span>7 maps, 1 to 3 computer opponents</span></button>
      <button class="big" data-go="h2h"><b>Head-to-head</b><span>Play a friend online with a room code</span></button>
      <button class="big" data-go="edit"><b>Map editor</b><span>Sculpt, paint, place wells, play it</span></button>
      <button class="big" data-go="help"><b>How to play</b><span>Controls and the basics</span></button>
      <button class="big" data-go="set"><b>Settings</b><span>Graphics, sound, camera</span></button>
    </div>
    <p class="note" style="margin-top:16px">An original game made for this site. Everything you see is drawn in code. Progress is saved on this device only.</p>`, 'narrowless');
  r.querySelector('[data-go=union]').onclick = () => showCampaign('union');
  r.querySelector('[data-go=halcyon]').onclick = () => showCampaign('halcyon');
  r.querySelector('[data-go=chron]').onclick = showChronicle;
  r.querySelector('[data-go=skirm]').onclick = showSkirmish;
  r.querySelector('[data-go=h2h]').onclick = showOnline;
  r.querySelector('[data-go=edit]').onclick = async () => { close(); const ed = await import('./editor.js'); ed.openEditor(); };
  r.querySelector('[data-go=help]').onclick = () => showHelp(showMain);
  r.querySelector('[data-go=set]').onclick = () => showSettings(showMain);
}
function doneCount(side) { return TREES[side].filter(tier => tier.some(id => app.save.done[id])).length; }

// ---------- campaign tree ----------
function available(side) {
  const tree = TREES[side], done = app.save.done, out = new Set();
  for (let i = 0; i < tree.length; i++) {
    const tier = tree[i];
    if (i === 0) { tier.forEach(id => out.add(id)); continue; }
    if (!tree[i - 1].some(id => done[id])) break;
    tier.forEach(id => out.add(id)); // both branches stay open; the one you won last is the story
  }
  return out;
}
export function showCampaign(side) {
  toDemo();
  const tree = TREES[side], avail = available(side), s = app.save;
  const next = tree.flat().find(id => avail.has(id) && !s.done[id]) || tree.flat().filter(id => avail.has(id)).pop();
  const r = screen(`
    <h2 class="disp">${side === 'union' ? 'Union campaign' : 'Halcyon campaign'}</h2>
    <p class="lead" style="margin-bottom:10px">${side === 'union' ? 'Rosa Ortega, Dale Kimura and Pallet the forklift robot try to keep the basin\'s water in the basin.' : 'Halcyon and its Concierge want the water for cooling, and would like everyone to be nice about it.'} Two missions let you choose a path; your choices also change the other campaign.</p>
    <div class="row" style="margin-bottom:12px"><span class="note">Difficulty</span>${['easy', 'normal', 'hard'].map(d => `<button class="seg" data-d="${d}" aria-pressed="${s.settings.diff === d}">${d[0].toUpperCase() + d.slice(1)}</button>`).join('')}</div>
    <div>${tree.map((tier, i) => `<div class="${tier.length > 1 ? 'pair' : ''}">${tier.map(id => {
      const m = MISSIONS[id], st = s.done[id] ? 'done' : id === next ? 'next' : avail.has(id) ? '' : 'lock';
      return `<button class="node ${st}" data-m="${id}" ${st === 'lock' ? 'disabled' : ''}><b>${m.n}. ${m.title}</b>${s.done[id] ? ' ✓' : ''}<small>${m.place}${tier.length > 1 ? ' · branch' : ''}${m.mirror ? ' · linked battle' : ''}</small></button>`;
    }).join('')}</div>`).join('')}</div>
    <div class="row" style="margin-top:14px"><button class="go" data-next>${next ? 'Play: ' + MISSIONS[next].title : 'Replay'}</button><button class="ghost" data-back>Back</button><button class="ghost" data-chron>Chronicle</button></div>`);
  for (const b of r.querySelectorAll('[data-d]')) b.onclick = () => { s.settings.diff = b.dataset.d; persist(); showCampaign(side); };
  for (const b of r.querySelectorAll('[data-m]')) b.onclick = () => showBrief(b.dataset.m);
  r.querySelector('[data-next]').onclick = () => next && showBrief(next);
  r.querySelector('[data-back]').onclick = showMain;
  r.querySelector('[data-chron]').onclick = showChronicle;
}
function sayHTML(who, text) { const c = CAST[who] || { name: who, color: '#ccc' }; return `<div class="say"><div class="av" style="background:${c.color}">${c.name[0]}</div><div><b style="color:${c.color}">${c.name}</b> <span class="note">${c.role || ''}</span><p>${esc(text)}</p></div></div>`; }
export function showBrief(id) {
  const m = MISSIONS[id];
  const notes = m.mods ? missionSetup(m, app.save.flags).notes : [];
  const r = screen(`
    <div class="note disp" style="color:var(--amber)">${m.side === 'union' ? 'Union' : 'Halcyon'} · Mission ${m.n}</div>
    <h2 class="disp" style="font-size:30px">${m.title}</h2><div class="note">${m.place}</div>
    <div style="margin:10px 0">${m.brief.map(([w, t]) => sayHTML(w, t)).join('')}</div>
    <label class="f">Objectives</label>${m.objectives.map(o => `<div>• ${o.text}</div>`).join('')}
    ${(m.lose || []).map(l => `<div style="color:var(--bad)">• Lose if: ${l.text}</div>`).join('')}
    ${notes.length ? `<label class="f">Because of earlier choices</label>${notes.map(n => `<div style="color:var(--water)">• ${n}</div>`).join('')}` : ''}
    ${m.mirror ? `<p class="note">This battle is also played from the other side (${MISSIONS[m.mirror].side === 'union' ? 'Union' : 'Halcyon'} mission ${MISSIONS[m.mirror].n}).</p>` : ''}
    <div class="row" style="margin-top:16px"><button class="go" data-go>Start mission</button><button class="ghost" data-back>Back</button></div>`);
  r.querySelector('[data-go]').onclick = () => { close(); app.audio.start(); startMission(id); };
  r.querySelector('[data-back]').onclick = () => showCampaign(m.side);
}
export function missionOver(id, win, text) {
  const m = MISSIONS[id], s = app.save, g = app.game, me = g.players[app.pid];
  if (win) {
    s.done[id] = true;
    Object.assign(s.flags, m.flagsOnWin || {});
    // remember which branch was chosen in this tier
    const tree = TREES[m.side], tier = tree.findIndex(t => t.includes(id));
    if (tree[tier].length > 1) for (const sib of tree[tier]) if (sib !== id) for (const f in MISSIONS[sib].flagsOnWin || {}) delete s.flags[f];
    Object.assign(s.flags, m.flagsOnWin || {});
    persist();
  }
  const stats = `<div class="stat"><div><b>${fmt(g.time)}</b><span>time</span></div><div><b>${me.stats.killed}</b><span>destroyed</span></div><div><b>${me.stats.lost}</b><span>lost</span></div><div><b>${me.stats.water.toLocaleString()}</b><span>water pumped</span></div></div>`;
  const r = screen(`<h2 class="disp" style="font-size:34px;color:${win ? 'var(--good)' : 'var(--bad)'}">${win ? 'Mission complete' : 'Mission failed'}</h2><p class="lead">${esc(text || (win ? m.title + ' is done.' : 'Try again: every mission can be replayed.'))}</p>${stats}
    <div class="row">${win ? `<button class="go" data-next>Continue</button>` : `<button class="go" data-retry>Try again</button>`}<button class="ghost" data-camp>Campaign</button></div>`);
  r.querySelector('[data-camp]').onclick = () => showCampaign(m.side);
  if (!win) { r.querySelector('[data-retry]').onclick = () => { close(); startMission(id); }; return; }
  r.querySelector('[data-next]').onclick = () => {
    if (m.next.end) return showEnding(m.next.end);
    if (m.next.choice) return showChoice(m, m.next.choice);
    showBrief(m.next.win);
  };
}
function showChoice(m, opts) {
  const r = screen(`<div class="note disp" style="color:var(--amber)">Choose your next job</div><h2 class="disp">Two paths</h2><p class="lead">You can only take one now. It changes what happens next, here and in the other campaign. You can replay later to see the other path.</p>
    <div class="menu">${opts.map(o => `<button class="big prim" data-id="${o.id}"><b>${o.label}</b><span>${o.desc}</span></button>`).join('')}</div>`);
  for (const b of r.querySelectorAll('[data-id]')) b.onclick = () => showBrief(b.dataset.id);
}
function showEnding(side) {
  const lines = endingText(side, app.save.flags);
  const r = screen(`<div class="note disp" style="color:var(--amber)">${side === 'union' ? 'Union' : 'Halcyon'} ending</div><h2 class="disp" style="font-size:34px">Drawdown</h2>${lines.map(l => `<p>${esc(l)}</p>`).join('')}
    <p class="note">Your ending depends on the paths you chose in both campaigns. Check the Chronicle to see what else could have happened.</p>
    <div class="row"><button class="go" data-chron>Chronicle</button><button class="ghost" data-main>Main menu</button></div>`);
  r.querySelector('[data-chron]').onclick = showChronicle; r.querySelector('[data-main]').onclick = showMain;
}
export function showChronicle() {
  toDemo();
  const s = app.save;
  const col = (side) => `<div class="col"><h3 class="disp" style="color:${side === 'union' ? 'var(--amber)' : 'var(--water)'}">${side === 'union' ? 'Union' : 'Halcyon'}</h3>${TREES[side].map(tier => `<div class="${tier.length > 1 ? 'pair' : ''}">${tier.map(id => `<div class="node ${s.done[id] ? 'done' : ''}"><b>${MISSIONS[id].n}. ${MISSIONS[id].title}</b><small>${s.done[id] ? 'Done' : 'Not played'}</small></div>`).join('')}</div>`).join('')}</div>`;
  const r = screen(`<h2 class="disp">Chronicle</h2><p class="lead">The two campaigns tell the same war. What you do in one shows up in the other.</p>
    <div class="tree">${col('union')}${col('halcyon')}</div>
    <ul class="links">${LINKS.map(l => `<li><b style="color:${s.done[l.from] ? 'var(--good)' : 'var(--mut)'}">${MISSIONS[l.from].title}</b> → <b>${MISSIONS[l.to].title}</b>: ${l.text}${s.done[l.from] ? ' (active)' : ''}</li>`).join('')}</ul>
    <div class="row"><button class="ghost" data-back>Back</button><button class="ghost" data-reset style="margin-left:auto">Reset campaign progress</button></div>`);
  r.querySelector('[data-back]').onclick = showMain;
  const rb = r.querySelector('[data-reset]');
  rb.onclick = () => { if (rb.dataset.sure) { s.done = {}; s.flags = {}; s.choice = {}; persist(); showChronicle(); } else { rb.dataset.sure = 1; rb.textContent = 'Tap again to erase progress'; } };
}
const fmt = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

// ---------- skirmish ----------
export function mapThumb(m, size = 140) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
  x.drawImage(Minimap.makeBase(m), 0, 0, size, size);
  const k = size / (m.n * 2);
  for (const w of m.wells) { x.fillStyle = '#4cc9f0'; x.beginPath(); x.arc(w.x * k, w.z * k, 3, 0, 7); x.fill(); }
  m.starts.forEach((s, i) => { x.fillStyle = '#' + TEAM_COLORS[i].toString(16).padStart(6, '0'); x.beginPath(); x.arc(s.x * k, s.z * k, 6, 0, 7); x.fill(); x.fillStyle = '#000'; x.font = 'bold 9px sans-serif'; x.textAlign = 'center'; x.fillText(i + 1, s.x * k, s.z * k + 3); });
  return c;
}
export function showSkirmish() {
  toDemo();
  const s = app.save, st = s.last.skirm || {};
  const maps = MAP_SPECS.map(sp => ({ id: sp.id, name: sp.name, desc: sp.desc, players: sp.players, get: () => builtinMap(sp.id) }))
    .concat((s.maps || []).map((txt, i) => { try { const m = deserialize(txt); return { id: 'c' + i, name: m.name + ' (yours)', desc: m.desc || 'Made in the editor', players: m.starts.length, get: () => deserialize(txt) }; } catch (e) { return null; } }).filter(Boolean).filter(m => m.players >= 2));
  let pick = maps.find(m => m.id === st.map) || maps[0];
  let me = st.me || 'union', fog = st.fog !== false, water = st.water || 3000;
  let foes = st.foes || [{ faction: 'halcyon', ai: 'normal' }];
  const draw = () => {
    foes = foes.slice(0, pick.players - 1); if (!foes.length) foes = [{ faction: me === 'union' ? 'halcyon' : 'union', ai: 'normal' }];
    const r = screen(`<h2 class="disp">Skirmish</h2>
      <label class="f">Map</label><div class="maps">${maps.map(m => `<button class="mapb" data-map="${m.id}" aria-pressed="${m === pick}"><canvas></canvas><b>${esc(m.name)}</b><span>${m.players} players · ${esc(m.desc)}</span></button>`).join('')}</div>
      <label class="f">You</label><div class="row">${['union', 'halcyon'].map(f => `<button class="seg" data-me="${f}" aria-pressed="${me === f}">${FACTIONS[f].name}</button>`).join('')}</div>
      <label class="f">Opponents (up to ${pick.players - 1})</label>
      ${foes.map((f, i) => `<div class="row" style="margin-bottom:6px"><span class="note" style="width:70px">Player ${i + 2}</span>${['union', 'halcyon'].map(x => `<button class="seg" data-ff="${i}:${x}" aria-pressed="${f.faction === x}">${FACTIONS[x].name}</button>`).join('')}${['easy', 'normal', 'hard'].map(x => `<button class="seg" data-fa="${i}:${x}" aria-pressed="${f.ai === x}">${x[0].toUpperCase() + x.slice(1)}</button>`).join('')}${foes.length > 1 ? `<button class="ghost" data-rm="${i}">Remove</button>` : ''}</div>`).join('')}
      ${foes.length < pick.players - 1 ? '<button class="ghost" data-add>+ Add opponent</button>' : ''}
      <label class="f">Rules</label><div class="row"><button class="seg" data-fog aria-pressed="${fog}">Fog of war</button>${[2000, 3000, 6000].map(w => `<button class="seg" data-w="${w}" aria-pressed="${water === w}">Start water ${w.toLocaleString()}</button>`).join('')}</div>
      <p class="note">Computer opponents follow the same rules as you: same costs, same build times, no free water. Hard plays faster and smarter.</p>
      <div class="row" style="margin-top:14px"><button class="go" data-go>Start</button><button class="ghost" data-back>Back</button></div>`);
    r.querySelectorAll('.mapb').forEach((b) => { const m = maps.find(x => x.id === b.dataset.map); try { b.querySelector('canvas').replaceWith(mapThumb(m.get())); } catch (e) {} b.onclick = () => { pick = m; draw(); }; });
    r.querySelectorAll('[data-me]').forEach(b => b.onclick = () => { me = b.dataset.me; draw(); });
    r.querySelectorAll('[data-ff]').forEach(b => b.onclick = () => { const [i, x] = b.dataset.ff.split(':'); foes[i].faction = x; draw(); });
    r.querySelectorAll('[data-fa]').forEach(b => b.onclick = () => { const [i, x] = b.dataset.fa.split(':'); foes[i].ai = x; draw(); });
    r.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { foes.splice(+b.dataset.rm, 1); draw(); });
    r.querySelector('[data-add]')?.addEventListener('click', () => { foes.push({ faction: foes.length % 2 ? me : (me === 'union' ? 'halcyon' : 'union'), ai: 'normal' }); draw(); });
    r.querySelector('[data-fog]').onclick = () => { fog = !fog; draw(); };
    r.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { water = +b.dataset.w; draw(); });
    r.querySelector('[data-back]').onclick = showMain;
    r.querySelector('[data-go]').onclick = () => {
      s.last.skirm = { map: pick.id, me, fog, water, foes }; persist();
      close(); app.audio.start();
      startSkirmish({ map: pick.get(), fog, water, players: [{ faction: me }, ...foes.map(f => ({ faction: f.faction, ai: f.ai }))] });
    };
  };
  draw();
}

// ---------- head-to-head ----------
export function showOnline() {
  toDemo();
  const r = screen(`<h2 class="disp">Head-to-head</h2><p class="lead">Play one friend online. One of you makes a room and shares the 4-letter code; the other joins with it. The two browsers connect directly; a free public service (PeerJS) is only used to find each other.</p>
    <div class="row"><span class="note">Your side</span>${['union', 'halcyon'].map(f => `<button class="seg" data-f="${f}" aria-pressed="${(app.save.last.netF || 'union') === f}">${FACTIONS[f].name}</button>`).join('')}</div>
    <div class="row" style="margin-top:14px"><button class="go" data-host>Make a room</button><input type="text" id="joinCode" maxlength="4" placeholder="CODE" style="width:110px;text-transform:uppercase"><button class="ghost" data-join>Join</button></div>
    <div id="lobby" style="margin-top:14px"></div>
    <p class="note">The room maker's computer runs the battle; the friend's screen follows it, so a slow connection shows as a short delay. Works best on a computer.</p>
    <div class="row" style="margin-top:10px"><button class="ghost" data-back>Back</button></div>`);
  r.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { app.save.last.netF = b.dataset.f; persist(); r.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  r.querySelector('[data-back]').onclick = () => { Net.leave(); showMain(); };
  r.querySelector('[data-host]').onclick = () => Net.hostRoom(app.save.last.netF || 'union', lobbyUI);
  r.querySelector('[data-join]').onclick = () => Net.joinRoom(r.querySelector('#joinCode').value, app.save.last.netF || 'union', lobbyUI);
}
function lobbyUI(state) {
  const el = document.getElementById('lobby'); if (!el) return;
  if (state.code && state.role === 'host') {
    el.innerHTML = `<div class="note">Room code</div><div id="code">${state.code}</div><div class="note">${esc(state.status || '')}</div>` +
      (state.friend ? `<label class="f">Map</label><div class="row">${MAP_SPECS.filter(m => m.players >= 2).map(m => `<button class="seg" data-nm="${m.id}" aria-pressed="${state.map === m.id}">${m.name}</button>`).join('')}</div><div class="row" style="margin-top:12px"><button class="go" data-start>Start the battle</button></div>` : '');
    el.querySelectorAll('[data-nm]').forEach(b => b.onclick = () => { state.map = b.dataset.nm; lobbyUI(state); });
    el.querySelector('[data-start]')?.addEventListener('click', () => Net.startHost(state));
  } else el.innerHTML = `<div class="note">${esc(state.status || '')}</div>`;
}

// ---------- settings & help ----------
export function showSettings(back) {
  const s = app.save.settings;
  const r = screen(`<h2 class="disp">Settings</h2>
    <label class="f">Graphics</label><div class="row"><button class="seg" data-q="high" aria-pressed="${s.quality === 'high'}">High<br><span class="note">glow, film look, sharper</span></button><button class="seg" data-q="low" aria-pressed="${s.quality === 'low'}">Low<br><span class="note">faster on phones and older laptops</span></button></div>
    <label class="f">Sound</label><div class="row"><button class="seg" data-snd aria-pressed="${s.sound}">${s.sound ? 'On' : 'Off'}</button></div>
    <label class="f">Camera</label><div class="row"><button class="seg" data-edge aria-pressed="${s.edge}">Scroll at screen edges</button></div>
    <p class="note">Frames per second right now: ${app.fps ? Math.round(app.fps) : '?'}</p>
    <div class="row" style="margin-top:14px"><button class="go" data-back>Done</button></div>`, 'narrow');
  r.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { s.quality = b.dataset.q; persist(); app.view.setQuality(s.quality); showSettings(back); });
  r.querySelector('[data-snd]').onclick = () => { s.sound = !s.sound; persist(); app.audio.setOn(s.sound); showSettings(back); };
  r.querySelector('[data-edge]').onclick = () => { s.edge = !s.edge; persist(); showSettings(back); };
  r.querySelector('[data-back]').onclick = back;
}
export function showHelp(back) {
  const r = screen(`<h2 class="disp">How to play</h2>
    <div class="tree"><div>
      <label class="f">The basics</label>
      <p>Water is money. Harvesters (Water Trucks or Coolant Tankers) pump it from the blue wells and bring it to your Pump House / Coolant Intake. Wells run dry, so expand.</p>
      <p>Power keeps your base running. If you use more than you make, building slows down and towers stop. Build generators or solar fields.</p>
      <p>Build structures from the <b>Build</b> tab: wait for it, click the glowing button, then click the ground near your base. Train units from <b>Crew</b> and <b>Vehicles</b>.</p>
      <p>Most units have an ability (Q; with mixed units W and D use the second and third). Water hurts Halcyon's machines extra; lasers and Linemen can switch off buildings.</p>
    </div><div>
      <label class="f">Mouse and keys</label>
      <p>Left-click or drag a box: select · double-click: all of that type<br>Right-click: move, attack, harvest, or set a rally point<br>A then click: attack-move · S: stop · Q/W/D: abilities<br>Ctrl+1-9: save a group, 1-9: select it (twice: jump to it)<br>Arrows or screen edges: move camera · wheel: zoom · Z/X or middle-drag: turn<br>H: home base · Space: last alert · Del: sell · R: repair · Esc: menu</p>
      <label class="f">Touch</label>
      <p>Tap to select, tap the ground to move, tap an enemy to attack. Drag to move the camera, pinch to zoom. "Box" lets you drag a selection box.</p>
    </div></div>
    <div class="row" style="margin-top:12px"><button class="go" data-back>Got it</button></div>`);
  r.querySelector('[data-back]').onclick = back;
}

// ---------- in-game pause ----------
export function showPause() {
  if (!app.game || app.mode === 'demo') return;
  const online = !!app.net;
  if (!online) app.paused = true;
  const r = screen(`<h2 class="disp">${online ? 'Menu' : 'Paused'}</h2>
    ${app.mission ? `<p class="note">${MISSIONS[app.missionId].title}</p>` : ''}
    <div class="menu" style="grid-template-columns:1fr">
      <button class="big prim" data-res><b>Resume</b></button>
      ${!online ? `<div class="row"><span class="note">Game speed</span>${[0.5, 1, 1.5, 2].map(x => `<button class="seg" data-sp="${x}" aria-pressed="${app.speed === x}">×${x}</button>`).join('')}</div>` : ''}
      ${!online ? '<button class="big" data-restart><b>Restart</b></button>' : ''}
      <button class="big" data-help><b>How to play</b></button>
      <button class="big" data-set><b>Settings</b></button>
      <button class="big" data-quit><b>${online ? 'Leave the match' : 'Quit to menu'}</b></button>
    </div>`, 'narrow');
  r.querySelector('[data-res]').onclick = resume;
  r.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { app.speed = +b.dataset.sp; showPause(); });
  r.querySelector('[data-restart]')?.addEventListener('click', () => { close(); if (app.mission) startMission(app.missionId); else if (app.onEnd && app.lastRetry) app.lastRetry(); else app.onEnd?.(false); });
  r.querySelector('[data-help]').onclick = () => showHelp(showPause);
  r.querySelector('[data-set]').onclick = () => showSettings(showPause);
  r.querySelector('[data-quit]').onclick = () => { app.paused = false; showMain(); };
}
export function resume() { close(); app.paused = false; }
export function showResult({ win, title, text, retry }) {
  app.lastRetry = retry;
  const g = app.game, me = g.players[app.pid];
  const r = screen(`<h2 class="disp" style="font-size:34px;color:${win ? 'var(--good)' : 'var(--bad)'}">${esc(title)}</h2><p class="lead">${esc(text)}</p>
    <div class="stat"><div><b>${fmt(g.time)}</b><span>time</span></div><div><b>${me.stats.killed}</b><span>destroyed</span></div><div><b>${me.stats.lost}</b><span>lost</span></div><div><b>${me.stats.water.toLocaleString()}</b><span>water pumped</span></div><div><b>${me.stats.trained}</b><span>units trained</span></div></div>
    <div class="row">${retry ? '<button class="go" data-retry>Play again</button>' : ''}<button class="ghost" data-main>Main menu</button></div>`, 'narrow');
  r.querySelector('[data-retry]')?.addEventListener('click', () => { close(); retry(); });
  r.querySelector('[data-main]').onclick = showMain;
}
