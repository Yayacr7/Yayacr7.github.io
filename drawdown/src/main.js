// DRAWDOWN — the game shell: main loop, input, HUD, sidebar, minimap, events.
import { CELL, TICK, UNITS, BUILDINGS, FACTIONS, ABILITIES, BUILD_ORDER, TEAM_COLORS, WEAPONS } from './data.js';
import { builtinMap, MAP_SPECS, heightAt, PAINT, mapSize } from './maps.js';
import { Game, applySnapshot } from './sim.js';
import { AI } from './ai.js';
import { View } from './render.js';
import { UNIT_MODELS, BUILDING_MODELS } from './models.js';
import { Audio } from './audio.js';
import { MISSIONS, CAST, missionSetup, populate, MissionRun } from './campaign.js';
import * as Screens from './screens.js';

const $ = (id) => document.getElementById(id);
export const app = {
  save: loadSave(), audio: new Audio(), view: null, icons: {},
  game: null, ais: [], mission: null, pid: 0, mode: null, paused: false, speed: 1, acc: 0,
  sel: new Set(), tab: 'struct', placing: null, abMode: null, amove: false, groups: {}, net: null, demo: false,
  keys: new Set(), mouse: { x: 0, y: 0, in: false }, drag: null, lastAlert: null, missionId: null, onEnd: null, boxMode: false,
};
window.DRAWDOWN = app; // for tests

function loadSave() {
  let s = null; try { s = JSON.parse(localStorage.getItem('drawdown-v1') || 'null'); } catch (e) {}
  const isTouch = matchMedia('(pointer: coarse)').matches;
  return Object.assign({ flags: {}, done: {}, settings: { quality: isTouch ? 'low' : 'high', sound: true, edge: !isTouch, diff: 'normal' }, maps: [], last: {} }, s || {});
}
export function persist() { try { localStorage.setItem('drawdown-v1', JSON.stringify(app.save)); } catch (e) {} }

// ---------- start-up ----------
function init() {
  if (!window.THREE) { $('loading').textContent = 'Could not load the 3D engine (three.js).'; return; }
  try { app.view = new View($('view'), { quality: app.save.settings.quality }); }
  catch (e) { $('loading').innerHTML = 'This browser could not start 3D graphics (WebGL).<br>Try another browser or turn on hardware acceleration.'; return; }
  app.audio.setOn(app.save.settings.sound);
  const list = [];
  for (const t in UNITS) list.push({ key: 'u:' + t, fn: UNIT_MODELS[t], color: UNITS[t].f === 'union' ? TEAM_COLORS[0] : TEAM_COLORS[1] });
  for (const f of ['union', 'halcyon']) for (const r of BUILD_ORDER) list.push({ key: 'b:' + f + ':' + r, fn: BUILDING_MODELS[f][r], color: f === 'union' ? TEAM_COLORS[0] : TEAM_COLORS[1] });
  app.icons = View.makeIcons(list);
  addEventListener('resize', () => app.view.resize());
  bindInput();
  $('loading').remove();
  startDemo();
  Screens.showMain();
  requestAnimationFrame(frame);
}

// a live battle behind the menus
export function startDemo() {
  const m = builtinMap(['cooling', 'aquifer', 'coyote'][Math.floor(Math.random() * 3)]);
  const n = m.starts.length;
  const players = []; for (let i = 0; i < n; i++) players.push({ faction: i % 2 ? 'halcyon' : 'union', ai: 'normal' });
  const g = new Game(m, { players, seed: (Math.random() * 1e9) | 0, fog: false });
  // fast-forward so there is something to see
  const ais = players.map((p, i) => new AI(g, i, 'hard'));
  for (let i = 0; i < 20 * 150; i++) { for (const a of ais) a.tick(TICK); g.step(); g.events.length = 0; }
  setGame(g, -1, ais, 'demo');
  app.demo = true;
  app.view.camState.tdist = 80;
}

export function setGame(g, pid, ais, mode) {
  app.game = g; app.pid = pid; app.ais = ais || []; app.mode = mode; app.paused = false; app.acc = 0; app.sel.clear(); app.groups = {};
  app.placing = null; app.abMode = null; app.amove = false; app.demo = mode === 'demo'; app.speed = 1; app.lastAlert = null;
  app.view.setGame(g, Math.max(0, pid)); app.view.pid = pid < 0 ? 0 : pid;
  if (pid < 0) g.fogOn = false;
  app.view.selection = app.sel;
  $('hud').classList.toggle('hide', mode === 'demo' || mode === 'editor');
  $('radio').innerHTML = '';
  Minimap.reset();
  app.tab = 'struct';
  buildSidebar(); refreshHUD(true);
}

// ---------- main loop ----------
let last = performance.now(), hudT = 0, snapT = 0, fpsAcc = 0, fpsN = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const g = app.game;
  fpsAcc += dt; fpsN++; if (fpsAcc > 1) { app.fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  let alpha = 1;
  if (g && !app.paused && app.mode !== 'editor') {
    if (app.net && app.net.role === 'guest') {
      alpha = Math.min(1, (now - (app.net.snapAt || now)) / 100);
      if ((app.net.visT = (app.net.visT || 0) + dt) > 0.25) { app.net.visT = 0; g.updateVision(); }
    } else {
      app.acc += dt * app.speed;
      let steps = 0;
      while (app.acc >= TICK && steps < 10) {
        for (const a of app.ais) a.tick(TICK);
        g.step();
        if (app.mission) app.mission.tick(TICK);
        const evs = g.events; g.events = [];
        if (app.net && app.net.role === 'host') app.net.outbox.push(...evs.filter(e => e.t !== 'say' || e.owner === 1));
        handleEvents(evs);
        app.acc -= TICK; steps++;
      }
      if (steps >= 10) app.acc = 0;
      alpha = app.acc / TICK;
      if (app.net && app.net.role === 'host' && (snapT += dt) > 0.1) { snapT = 0; app.net.sendSnap(); }
    }
  }
  if (app.demo) { app.view.rotate(dt * 0.05); const c = app.view.camState; c.tx += (g.S / 2 - c.tx) * dt * 0.2; c.tz += (g.S / 2 - c.tz) * dt * 0.2; }
  else scrollCamera(dt);
  if (app.editor) app.editor.frame(dt);
  app.view.render(dt, alpha);
  if (g && app.mode !== 'demo' && app.mode !== 'editor') {
    drawOverlay();
    if ((hudT += dt) > 0.15) { hudT = 0; refreshHUD(); Minimap.draw(); }
  }
}

// ---------- events from the simulation ----------
export function handleEvents(evs) {
  const g = app.game, pid = app.pid, v = app.view;
  for (const e of evs) {
    v.onEvent(e);
    if (app.demo) continue;
    switch (e.t) {
      case 'shot': { const s = soundAt(e.x, e.z); app.audio.shot(e.fx, s.v, s.pan); break; }
      case 'impact': if (e.big) { const s = soundAt(e.x, e.z); app.audio.boom(0.5, s.v, s.pan); } break;
      case 'die': { if (e.kind === 'b' || e.size) { const s = soundAt(e.x, e.z); app.audio.boom(e.kind === 'b' ? 2 : 1, s.v, s.pan); } app.sel.delete(e.id); if (e.owner === pid && e.kind === 'u' && UNITS[e.type]?.hero) radio('radio', FACTIONS[g.players[pid].faction].name + ': our hero is down!'); break; }
      case 'say': if (e.owner === pid) radio(e.who || 'radio', e.text); break;
      case 'ready': if (e.owner === pid) { app.audio.ui('ready'); radio('radio', FACTIONS[g.players[pid].faction].voice.built.replace(/job finished|your structure is ready/i, (m) => m) + ' Place it near your base.'); refreshHUD(true); } break;
      case 'built': if (e.owner === pid) { refreshHUD(true); } break;
      case 'place': if (e.owner === pid) app.audio.ui('place'); break;
      case 'trained': if (e.owner === pid) { if (app.audio.throttle('trained', 2500)) radio('radio', FACTIONS[g.players[pid].faction].voice.unit); refreshHUD(true); } break;
      case 'alert': if (e.owner === pid) { app.lastAlert = { x: e.x, z: e.z }; app.audio.ui('alert'); radio('radio', FACTIONS[g.players[pid].faction].voice.attacked + ' (Space to look)'); Minimap.ping(e.x, e.z); } break;
      case 'nowater': if (e.owner === pid && app.audio.throttle('nowater', 8000)) radio('radio', FACTIONS[g.players[pid].faction].voice.noWater); break;
      case 'convert': if (app.sel.has(e.id) && e.owner !== pid) app.sel.delete(e.id); break;
      case 'ability': { const u = g.get(e.id); if (u && u.owner === pid) app.audio.ui('ability'); break; }
      case 'defeated': if (g.players[e.owner] && e.owner !== pid && pid >= 0) radio('radio', g.players[e.owner].name + ' (' + teamName(e.owner) + ') has been defeated.'); break;
      case 'over': setTimeout(() => endGame(), 1800); break;
    }
  }
}
function teamName(p) { return ['Orange', 'Blue', 'Green', 'Gold'][p % 4]; }
function soundAt(x, z) {
  const c = app.view.camState, d = Math.hypot(x - c.x, z - c.z);
  const v = Math.max(0, 1 - d / (60 + c.dist)) * (40 / Math.max(40, c.dist));
  const yaw = c.yaw, rx = -Math.sin(yaw), rz = Math.cos(yaw);
  const pan = Math.max(-1, Math.min(1, ((x - c.x) * rx + (z - c.z) * rz) / 40));
  return { v, pan };
}
export function radio(who, text) {
  const box = $('radio'), c = CAST[who];
  const el = document.createElement('div'); el.className = 'msg';
  if (c) { el.style.borderLeftColor = c.color; el.innerHTML = `<b style="color:${c.color}">${c.name}</b>`; }
  el.appendChild(document.createTextNode(text));
  box.appendChild(el); while (box.children.length > 4) box.firstChild.remove();
  app.audio.ui('radio');
  setTimeout(() => { el.style.transition = 'opacity .6s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 700); }, c ? 11000 : 7000);
}
function banner(text, ms = 2000) { const b = $('banner'); b.textContent = text; b.style.opacity = 1; clearTimeout(banner.t); banner.t = setTimeout(() => b.style.opacity = 0, ms); }
export { banner };

function endGame() {
  const g = app.game; if (!g || app.mode === 'demo' || app.ended === g) return;
  app.ended = g;
  const me = g.players[app.pid];
  const win = me && g.winnerTeam === me.team;
  app.audio.ui(win ? 'win' : 'lose');
  if (app.onEnd) app.onEnd(win, app.mission?.result?.text);
}

// ---------- camera control ----------
function scrollCamera(dt) {
  const v = app.view, k = app.keys, sp = v.camState.dist * 1.1 * dt;
  let dx = 0, dz = 0;
  if (k.has('ArrowUp') || k.has('KeyW') && app.keysAsCam) dx += 1;
  if (k.has('ArrowDown')) dx -= 1;
  if (k.has('ArrowLeft')) dz -= 1;
  if (k.has('ArrowRight')) dz += 1;
  if (app.save.settings.edge && app.mouse.in && !app.drag && !document.querySelector('.scr')) {
    const m = app.mouse, W = innerWidth, H = innerHeight, e = 6;
    if (m.x < e) dz -= 1; if (m.x > W - e) dz += 1; if (m.y < e) dx += 1; if (m.y > H - e) dx -= 1;
  }
  if (k.has('KeyZ')) v.rotate(-dt * 1.6); if (k.has('KeyX')) v.rotate(dt * 1.6);
  if (dx || dz) v.pan(dx * sp, dz * sp);
}

// ---------- selection & commands ----------
const mine = () => [...app.sel].map(id => app.game.get(id)).filter(e => e && e.owner === app.pid);
const AB_KEYS = ['Q', 'W', 'D']; // ability keys, in the order the buttons appear
const myUnits = () => mine().filter(e => e.kind === 'u');
export function cmd(c) {
  c.p = app.pid;
  if (app.net && app.net.role === 'guest') app.net.send({ t: 'cmd', c });
  else app.game.cmd(c);
}
function select(list, add) {
  if (!add) app.sel.clear();
  for (const e of list) app.sel.add(e.id);
  if (list.length) app.audio.ui('select');
  refreshHUD(true);
}
function clickAt(sx, sy, shift, dbl) {
  const v = app.view, g = app.game;
  const e = v.pickEntity(sx, sy);
  if (e && e.owner === app.pid && dbl && e.kind === 'u') {
    const same = g.units.filter(u => !u.dead && u.owner === app.pid && u.type === e.type && onScreen(u));
    return select(same, shift);
  }
  if (e) {
    if (shift && e.owner === app.pid && e.kind === 'u') { if (app.sel.has(e.id)) app.sel.delete(e.id); else app.sel.add(e.id); refreshHUD(true); return; }
    return select([e], false);
  }
  if (!shift) { app.sel.clear(); refreshHUD(true); }
}
function onScreen(u) { const p = app.view.toScreen(u.x, 1, u.z); return p.x > 0 && p.y > 0 && p.x < innerWidth && p.y < innerHeight && !p.behind; }
function command(sx, sy, forceAttackMove) {
  const v = app.view, g = app.game, units = myUnits();
  const pt = v.groundAt(sx, sy); if (!pt) return;
  const tgt = v.pickEntity(sx, sy);
  if (!units.length) {
    const b = mine().filter(e => e.kind === 'b' && (e.role === 'barracks' || e.role === 'factory'));
    if (b.length) { cmd({ t: 'rally', ids: b.map(x => x.id), x: pt.x, z: pt.z }); v.markMove(pt.x, pt.z, 0xffd84a); app.audio.ui('order'); }
    return;
  }
  const ids = units.map(u => u.id);
  if (tgt && g.enemies(app.pid, tgt.owner)) { cmd({ t: 'attack', ids, target: tgt.id }); v.markMove(tgt.x, tgt.z, 0xff5a4a); app.audio.ui('order'); return; }
  const well = v.wellAt(pt.x, pt.z);
  const hv = units.filter(u => UNITS[u.type].harvester);
  if (well && hv.length) cmd({ t: 'harvest', ids: hv.map(u => u.id), well: well.id });
  if (tgt && tgt.kind === 'b' && tgt.owner === app.pid && tgt.role === 'refinery' && hv.length) cmd({ t: 'harvest', ids: hv.map(u => u.id) });
  const rest = (well || (tgt && tgt.role === 'refinery')) ? units.filter(u => !UNITS[u.type].harvester) : units;
  if (rest.length) cmd({ t: forceAttackMove ? 'amove' : 'move', ids: rest.map(u => u.id), x: pt.x, z: pt.z });
  v.markMove(pt.x, pt.z, forceAttackMove ? 0xff9a4a : 0x9dff7a); app.audio.ui('order');
}
function useAbilityAt(sx, sy) {
  const v = app.view, g = app.game, m = app.abMode; if (!m) return;
  const A = ABILITIES[m.key];
  const ids = myUnits().filter(u => UNITS[u.type].ability === m.key && u.abCd <= 0).map(u => u.id);
  const pt = v.groundAt(sx, sy), tgt = v.pickEntity(sx, sy);
  if (A.target === 'ground' && pt) { cmd({ t: 'ability', ids: ids.slice(0, m.key === 'crates' ? 1 : ids.length), x: pt.x, z: pt.z }); v.markMove(pt.x, pt.z, 0x6fe3ff); }
  else if ((A.target === 'unit' || A.target === 'building') && tgt && g.enemies(app.pid, tgt.owner) && (A.target === 'unit' ? tgt.kind === 'u' : tgt.kind === 'b')) { cmd({ t: 'ability', ids: ids.slice(0, 1), target: tgt.id }); }
  else { app.audio.ui('error'); return; }
  app.abMode = null; app.audio.ui('order'); refreshHUD(true);
}
export function triggerAbility(key) {
  const A = ABILITIES[key]; if (!A) return;
  const us = myUnits().filter(u => UNITS[u.type].ability === key);
  if (!us.length) return;
  if (A.target === 'self' || A.target === 'toggle') { cmd({ t: 'ability', ids: us.map(u => u.id) }); app.audio.ui('order'); return; }
  app.abMode = { key }; app.placing = null; app.amove = false;
  refreshHUD(true);
}
function tryPlace(sx, sy) {
  const g = app.game, v = app.view, p = app.placing; if (!p) return false;
  const pt = v.groundAt(sx, sy); if (!pt) return false;
  const s = BUILDINGS[g.players[app.pid].faction][p.role].size;
  const cx = Math.round(pt.x / CELL - s / 2), cz = Math.round(pt.z / CELL - s / 2);
  if (!g.placeOk(app.pid, p.role, cx, cz)) { app.audio.ui('error'); return true; }
  cmd({ t: 'place', role: p.role, cx, cz });
  app.placing = null; v.hideGhost(); refreshHUD(true);
  return true;
}

// ---------- input ----------
function bindInput() {
  const cv = $('view');
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('mousedown', (e) => {
    app.audio.start();
    if (!app.game || app.mode === 'demo') return;
    if (app.mode === 'editor') return app.editor?.down(e);
    if (e.button === 1) { app.rot = { x: e.clientX, yaw: app.view.camState.tyaw }; e.preventDefault(); return; }
    if (e.button === 2) {
      if (app.placing || app.abMode || app.amove) { app.placing = null; app.abMode = null; app.amove = false; app.view.hideGhost(); refreshHUD(true); return; }
      app.rdown = { x: e.clientX, y: e.clientY, t: performance.now() }; return;
    }
    if (e.button !== 0) return;
    if (app.placing) { tryPlace(e.clientX, e.clientY); return; }
    if (app.abMode) { useAbilityAt(e.clientX, e.clientY); return; }
    if (app.amove) { command(e.clientX, e.clientY, true); app.amove = false; refreshHUD(true); return; }
    app.drag = { x0: e.clientX, y0: e.clientY, x1: e.clientX, y1: e.clientY, shift: e.shiftKey };
  });
  addEventListener('mousemove', (e) => {
    app.mouse.x = e.clientX; app.mouse.y = e.clientY; app.mouse.in = true;
    if (app.mode === 'editor') return app.editor?.move(e);
    if (app.rot) { app.view.camState.tyaw = app.rot.yaw + (e.clientX - app.rot.x) * 0.008; return; }
    if (app.drag) { app.drag.x1 = e.clientX; app.drag.y1 = e.clientY; }
    if (app.game && app.mode !== 'demo' && e.target === cv) hover(e.clientX, e.clientY);
  });
  addEventListener('mouseout', (e) => { if (!e.relatedTarget) app.mouse.in = false; });
  addEventListener('mouseup', (e) => {
    if (app.mode === 'editor') return app.editor?.up(e);
    if (e.button === 1) { app.rot = null; return; }
    if (e.button === 2 && app.rdown) { const r = app.rdown; app.rdown = null; if (Math.hypot(e.clientX - r.x, e.clientY - r.y) < 8 && app.game) command(e.clientX, e.clientY, false); return; }
    if (e.button !== 0 || !app.drag) return;
    const d = app.drag; app.drag = null;
    if (Math.abs(d.x1 - d.x0) > 6 || Math.abs(d.y1 - d.y0) > 6) {
      const list = app.view.unitsInRect(Math.min(d.x0, d.x1), Math.min(d.y0, d.y1), Math.max(d.x0, d.x1), Math.max(d.y0, d.y1));
      const army = list.filter(u => !UNITS[u.type].harvester);
      select(army.length ? army : list, d.shift);
    } else {
      const now = performance.now(), dbl = app.lastClick && now - app.lastClick < 320; app.lastClick = now;
      clickAt(e.clientX, e.clientY, d.shift, dbl);
    }
  });
  cv.addEventListener('wheel', (e) => { e.preventDefault(); if (app.mode === 'demo') return; app.view.zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  addEventListener('keydown', onKey);
  addEventListener('keyup', (e) => app.keys.delete(e.code));
  addEventListener('blur', () => app.keys.clear());
  bindTouch(cv);
  // sidebar
  for (const t of document.querySelectorAll('.tab')) t.onclick = () => { app.tab = t.dataset.k; buildSidebar(); app.audio.ui('click'); };
  $('menuBtn').onclick = () => Screens.showPause();
  $('mini').addEventListener('mousedown', Minimap.down); $('mini').addEventListener('mousemove', (e) => { if (e.buttons & 1) Minimap.down(e); });
  $('mini').addEventListener('contextmenu', (e) => { e.preventDefault(); Minimap.command(e); });
  $('mini').addEventListener('touchstart', (e) => { const t = e.touches[0]; Minimap.down({ clientX: t.clientX, clientY: t.clientY, button: 0 }); e.preventDefault(); }, { passive: false });
  $('tBox').onclick = () => { app.boxMode = !app.boxMode; $('tBox').classList.toggle('on', app.boxMode); };
  $('tAll').onclick = () => { if (!app.game) return; select(app.game.units.filter(u => !u.dead && u.owner === app.pid && !UNITS[u.type].harvester), false); };
  if (matchMedia('(pointer: coarse)').matches) $('touchBar').classList.remove('hide');
}
function hover(sx, sy) {
  const v = app.view, g = app.game;
  if (app.placing) {
    const pt = v.groundAt(sx, sy); if (!pt) return;
    const f = g.players[app.pid].faction, s = BUILDINGS[f][app.placing.role].size;
    const cx = Math.round(pt.x / CELL - s / 2), cz = Math.round(pt.z / CELL - s / 2);
    v.showGhost(f, app.placing.role, cx, cz, g.placeOk(app.pid, app.placing.role, cx, cz));
    v.hoverId = 0; return;
  }
  const e = v.pickEntity(sx, sy); v.hoverId = e ? e.id : 0;
  $('view').style.cursor = app.abMode ? 'crosshair' : app.amove ? 'crosshair' : (e && g.enemies(app.pid, e.owner) && myUnits().length) ? 'crosshair' : 'default';
}
function onKey(e) {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  app.keys.add(e.code);
  app.audio.start();
  if (app.mode === 'editor') return app.editor?.key(e);
  if (!app.game || app.mode === 'demo') return;
  if (document.querySelector('.scr')) { if (e.code === 'Escape' && app.paused) Screens.resume(); return; }
  const g = app.game;
  if (e.code === 'Escape') { if (app.placing || app.abMode || app.amove) { app.placing = null; app.abMode = null; app.amove = false; app.view.hideGhost(); refreshHUD(true); } else Screens.showPause(); return; }
  if (e.code === 'F10' || e.code === 'KeyP') { Screens.showPause(); e.preventDefault(); return; }
  const d = e.code.match(/^Digit([0-9])$/);
  if (d) {
    const k = d[1];
    if (e.ctrlKey || e.metaKey) { app.groups[k] = [...app.sel]; e.preventDefault(); banner('Group ' + k + ' set', 900); return; }
    const ids = (app.groups[k] || []).filter(id => g.get(id) && g.get(id).owner === app.pid);
    if (ids.length) { const now = performance.now(); if (app.lastGroup === k && now - app.lastGroupT < 400) { const u = g.get(ids[0]); app.view.focus(u.x, u.z); } app.lastGroup = k; app.lastGroupT = now; select(ids.map(id => g.get(id)), e.shiftKey); }
    return;
  }
  switch (e.code) {
    case 'KeyA': if (myUnits().length) { app.amove = true; app.abMode = null; refreshHUD(true); } break;
    case 'KeyS': if (myUnits().length) { cmd({ t: 'stop', ids: myUnits().map(u => u.id) }); app.audio.ui('order'); } break;
    case 'KeyQ': case 'KeyW': case 'KeyD': { const types = [...new Set(myUnits().map(u => UNITS[u.type].ability).filter(Boolean))]; const i = AB_KEYS.indexOf(e.code.slice(3)); if (types[i]) triggerAbility(types[i]); break; }
    case 'KeyH': { const hq = g.blds.find(b => !b.dead && b.owner === app.pid && b.role === 'hq') || g.units.find(u => !u.dead && u.owner === app.pid); if (hq) app.view.focus(hq.x, hq.z); break; }
    case 'Space': if (app.lastAlert) app.view.focus(app.lastAlert.x, app.lastAlert.z); e.preventDefault(); break;
    case 'Delete': case 'Backspace': { const b = mine().filter(x => x.kind === 'b'); if (b.length) cmd({ t: 'sell', ids: b.map(x => x.id) }); break; }
    case 'KeyR': { const b = mine().filter(x => x.kind === 'b'); if (b.length) cmd({ t: 'repair', ids: b.map(x => x.id) }); break; }
    case 'Tab': { const tabs = ['struct', 'inf', 'veh']; app.tab = tabs[(tabs.indexOf(app.tab) + 1) % 3]; buildSidebar(); e.preventDefault(); break; }
    case 'Equal': case 'NumpadAdd': app.view.zoom(0.85); break;
    case 'Minus': case 'NumpadSubtract': app.view.zoom(1.18); break;
    default: {
      // sidebar hotkeys
      const btn = document.querySelector(`.bb[data-hk="${e.key.toUpperCase()}"]`);
      if (btn && !btn.disabled && /^[A-Z]$/i.test(e.key) && !['A', 'S', 'Q', 'D', 'H', 'R', 'Z', 'X', 'P', 'W'].includes(e.key.toUpperCase())) btn.click();
    }
  }
}
function bindTouch(cv) {
  let t0 = null, pinch = null, moved = false, holdT = null;
  cv.addEventListener('touchstart', (e) => {
    app.audio.start(); e.preventDefault();
    if (!app.game || app.mode === 'demo') return;
    if (app.mode === 'editor') { const t = e.touches[0]; if (e.touches.length === 1) app.editor?.down({ clientX: t.clientX, clientY: t.clientY, button: 0, touch: true }); else app.editor?.up({}); }
    if (e.touches.length === 2) {
      const [a, b] = e.touches; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 }; t0 = null; app.drag = null; return;
    }
    const t = e.touches[0]; t0 = { x: t.clientX, y: t.clientY, time: performance.now() }; moved = false;
    if (app.boxMode && app.mode !== 'editor') app.drag = { x0: t.clientX, y0: t.clientY, x1: t.clientX, y1: t.clientY };
  }, { passive: false });
  cv.addEventListener('touchmove', (e) => {
    e.preventDefault(); if (!app.game) return;
    if (pinch && e.touches.length === 2) {
      const [a, b] = e.touches, d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x = (a.clientX + b.clientX) / 2, y = (a.clientY + b.clientY) / 2;
      app.view.zoom(pinch.d / d); const k = app.view.camState.dist / 700; app.view.pan((y - pinch.y) * k * 1.6, -(x - pinch.x) * k * 1.6);
      pinch = { d, x, y }; return;
    }
    const t = e.touches[0]; if (!t0) return;
    if (app.mode === 'editor') { app.editor?.move({ clientX: t.clientX, clientY: t.clientY }); return; }
    if (Math.hypot(t.clientX - t0.x, t.clientY - t0.y) > 10) moved = true;
    if (app.drag) { app.drag.x1 = t.clientX; app.drag.y1 = t.clientY; return; }
    if (moved) { const k = app.view.camState.dist / 700; app.view.pan((t.clientY - t0.y) * k * 1.6, -(t.clientX - t0.x) * k * 1.6); t0.x = t.clientX; t0.y = t.clientY; }
    if (app.placing) hover(t.clientX, t.clientY);
  }, { passive: false });
  cv.addEventListener('touchend', (e) => {
    e.preventDefault(); if (!app.game) return;
    if (app.mode === 'editor') { app.editor?.up({}); return; }
    if (e.touches.length === 0) pinch = null;
    if (app.drag) { const d = app.drag; app.drag = null; const list = app.view.unitsInRect(Math.min(d.x0, d.x1), Math.min(d.y0, d.y1), Math.max(d.x0, d.x1), Math.max(d.y0, d.y1)); if (list.length) select(list, false); app.boxMode = false; $('tBox').classList.remove('on'); return; }
    if (!t0 || moved) { t0 = null; return; }
    const x = t0.x, y = t0.y; t0 = null;
    if (app.placing) { hover(x, y); tryPlace(x, y); return; }
    if (app.abMode) { useAbilityAt(x, y); return; }
    if (app.amove) { command(x, y, true); app.amove = false; refreshHUD(true); return; }
    // tap: own thing selects; otherwise command the selection
    const ent = app.view.pickEntity(x, y);
    if (ent && ent.owner === app.pid) { const now = performance.now(), dbl = app.lastTap && now - app.lastTap < 350; app.lastTap = now; clickAt(x, y, false, dbl); return; }
    if (myUnits().length) { command(x, y, false); return; }
    if (mine().some(b => b.kind === 'b' && (b.role === 'barracks' || b.role === 'factory'))) { command(x, y, false); return; }
    clickAt(x, y, false, false);
  }, { passive: false });
}

// ---------- sidebar ----------
const HOTKEYS = { struct: ['G', 'E', 'B', 'F', 'T', 'Y'], inf: ['E', 'F', 'G', 'T'], veh: ['B', 'E', 'F', 'G', 'T', 'Y', 'U', 'I'] };
function sideItems() {
  const g = app.game, p = g.players[app.pid]; if (!p) return [];
  const f = p.faction;
  if (app.tab === 'struct') return BUILD_ORDER.map(r => ({ kind: 'struct', type: r, def: BUILDINGS[f][r], icon: app.icons['b:' + f + ':' + r] }));
  const list = FACTIONS[f].units.filter(t => (app.tab === 'inf') === !!UNITS[t].inf);
  return list.map(t => ({ kind: app.tab, type: t, def: UNITS[t], icon: app.icons['u:' + t] }));
}
function buildSidebar() {
  for (const t of document.querySelectorAll('.tab')) t.setAttribute('aria-pressed', t.dataset.k === app.tab);
  const grid = $('grid'); grid.innerHTML = '';
  if (!app.game || app.pid < 0) return;
  sideItems().forEach((it, i) => {
    const b = document.createElement('button'); b.className = 'bb'; b.dataset.type = it.type; b.dataset.kind = it.kind;
    const hk = HOTKEYS[it.kind][i] || ''; b.dataset.hk = hk;
    b.innerHTML = `<div class="pr" style="transform:scaleY(0)"></div><span class="hk">${hk}</span><span class="qn"></span>${it.icon ? `<img alt="" src="${it.icon}">` : '<div style="height:64px"></div>'}<span class="nm">${it.def.name}</span><span class="co num">${it.def.cost}</span>`;
    b.onclick = () => sideClick(it);
    b.oncontextmenu = (e) => { e.preventDefault(); cmd({ t: 'cancel', kind: it.kind, type: it.type }); app.audio.ui('click'); };
    b.onmouseenter = (e) => showTip(it, b); b.onmouseleave = () => $('tip').classList.add('hide');
    grid.appendChild(b);
  });
  refreshHUD(true);
}
function sideClick(it) {
  const g = app.game, p = g.players[app.pid];
  app.audio.ui('click');
  if (it.kind === 'struct') {
    if (p.ready && p.ready.role === it.type) { app.placing = { role: it.type }; app.abMode = null; banner('Click near your base to place it', 1600); return; }
    if (p.ready) { radio('radio', 'Place the finished ' + BUILDINGS[p.faction][p.ready.role].name + ' first.'); return; }
    if (p.queues.struct.length) { radio('radio', 'One structure at a time.'); return; }
  }
  cmd({ t: 'queue', kind: it.kind, type: it.type });
}
function needsText(it) {
  const g = app.game, p = g.players[app.pid];
  if (it.kind === 'struct') { if (p.noBuild) return 'Building is not possible in this mission'; if (!g.has(app.pid, 'hq')) return 'Needs a ' + BUILDINGS[p.faction].hq.name; const n = it.def.needs; return n && !g.has(app.pid, n) ? 'Needs: ' + BUILDINGS[p.faction][n].name : ''; }
  const d = it.def; if (!g.has(app.pid, d.from)) return 'Needs: ' + BUILDINGS[p.faction][d.from].name;
  if (d.needs && !g.has(app.pid, d.needs)) return 'Needs: ' + BUILDINGS[p.faction][d.needs].name;
  if (d.hero && g.unitCount(app.pid, it.type) > 0) return 'Only one at a time';
  return '';
}
function showTip(it, el) {
  const d = it.def, tip = $('tip'), need = needsText(it);
  const w = d.weapon ? WEAPONS[d.weapon] : null;
  const ab = d.ability ? ABILITIES[d.ability] : null;
  tip.innerHTML = `<b>${d.name}</b><span>${d.role || d.desc || ''}</span><br>Cost <b style="display:inline;color:var(--water)">${d.cost}</b> water · ${d.time}s${d.power ? ' · power ' + (d.power > 0 ? '+' : '') + d.power : ''}`
    + (d.hp ? `<br>Health ${d.hp}${w ? ' · range ' + w.range + ' m' : ''}` : '')
    + (ab ? `<br><b style="display:inline">${ab.name}</b> <span>(Q): ${ab.desc}</span>` : '')
    + (d.desc && d.role ? `<br><span>${d.desc}</span>` : '')
    + (need ? `<br><span style="color:var(--bad)">${need}</span>` : '');
  tip.classList.remove('hide');
  const r = el.getBoundingClientRect();
  tip.style.left = Math.max(8, r.left - 250) + 'px'; tip.style.top = Math.min(innerHeight - 160, r.top) + 'px';
}

// ---------- HUD ----------
export function refreshHUD(full) {
  const g = app.game; if (!g || app.pid < 0) return;
  const p = g.players[app.pid]; if (!p) return;
  $('waterV').textContent = Math.floor(p.water).toLocaleString();
  $('powV').textContent = Math.round(p.powerProd - p.powerUse);
  $('powV').style.color = p.low ? 'var(--bad)' : '';
  const pb = $('powBar').firstChild; pb.style.width = Math.min(100, p.powerProd ? (p.powerUse / p.powerProd) * 100 : 100) + '%'; pb.style.background = p.low ? 'var(--bad)' : 'var(--good)';
  for (const b of document.querySelectorAll('.bb')) {
    const it = { kind: b.dataset.kind, type: b.dataset.type, def: b.dataset.kind === 'struct' ? BUILDINGS[p.faction][b.dataset.type] : UNITS[b.dataset.type] };
    const need = needsText(it);
    b.disabled = !!need;
    const q = p.queues[it.kind] || [];
    const mineQ = q.filter(x => x.type === it.type);
    const cur = q[0] && q[0].type === it.type ? q[0] : null;
    b.querySelector('.pr').style.transform = `scaleY(${cur ? cur.prog : 0})`;
    b.querySelector('.qn').textContent = it.kind !== 'struct' && mineQ.length ? mineQ.length : '';
    const ready = it.kind === 'struct' && p.ready && p.ready.role === it.type;
    b.classList.toggle('ready', !!ready);
    b.querySelector('.co').textContent = ready ? 'PLACE' : cur ? Math.round(cur.prog * 100) + '%' : it.def.cost;
  }
  $('sideHint').textContent = app.placing ? 'Click near your base to place. Right-click to cancel.' : p.ready ? 'Ready: click the glowing button, then the ground.' : p.low ? 'Low power: building is slower and towers stop. Build a ' + BUILDINGS[p.faction].power.name + '.' : '';
  // objectives & clock
  if (app.mission) {
    const o = $('obj'); o.classList.remove('hide');
    o.innerHTML = '<h4 class="disp">Objectives</h4>' + app.mission.objectives.map(x => {
      let t = x.text;
      if (x.type === 'survive') t += ` (${fmt(Math.max(0, x.sec - g.time))} left)`;
      if (x.type === 'destroyRole' && x.count > 1) t += ` (${x.prog}/${x.count})`;
      if (x.type === 'collect') t += ` (${Math.floor(x.prog).toLocaleString()}/${x.amount.toLocaleString()})`;
      if (x.type === 'hold') t += ` (${fmt(x.prog)}/${fmt(x.sec)}${x.contested ? ', contested' : ''})`;
      return `<div class="${x.done ? 'done' : ''}">${x.done ? '✓' : '•'} ${t}</div>`;
    }).join('') + (app.mission.d.lose || []).filter(l => l.type === 'timeOver').map(l => `<div style="color:var(--amber)">Time left: ${fmt(Math.max(0, l.sec - g.time))}</div>`).join('');
  } else $('obj').classList.add('hide');
  $('clock').classList.remove('hide'); $('clock').textContent = fmt(g.time) + (app.speed !== 1 ? '  ×' + app.speed : '') + (app.net ? '  · online' : '');
  if (full || (hudSelT = (hudSelT + 1) % 2) === 0) refreshSel();
  $('modeHint').textContent = app.abMode ? ABILITIES[app.abMode.key].name + ': ' + (ABILITIES[app.abMode.key].target === 'ground' ? 'click the ground' : 'click an enemy ' + ABILITIES[app.abMode.key].target) + ' (right-click cancels)' : app.amove ? 'Attack-move: click where to go (fights along the way)' : '';
}
let hudSelT = 0;
const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function refreshSel() {
  const g = app.game, card = $('selCard'), cmds = $('cmds');
  const ents = [...app.sel].map(id => g.get(id)).filter(Boolean);
  for (const id of [...app.sel]) if (!g.get(id)) app.sel.delete(id);
  if (!ents.length) { card.classList.add('hide'); cmds.innerHTML = ''; app.selKey = ''; return; }
  card.classList.remove('hide');
  const e0 = ents[0], own = e0.owner === app.pid;
  if (ents.length === 1) {
    const isU = e0.kind === 'u', d = isU ? UNITS[e0.type] : g.bdef(e0);
    const owner = g.players[e0.owner];
    let extra = '';
    if (isU && d.harvester) extra = `Carrying ${Math.floor(e0.cargo)} / 220 water · ${({ seek: 'looking for a well', go: 'driving to a well', pump: 'pumping', return: 'heading home', unload: 'unloading' })[e0.hs] || 'idle'}`;
    else if (isU && e0.deployed) extra = 'Deployed';
    else if (!isU && e0.cutUntil > g.time) extra = 'Power cut!';
    else if (!isU && e0.repairing) extra = 'Repairing';
    card.innerHTML = `<h3>${d.name}</h3><p>${isU ? d.role : (d.desc || '')}${own ? '' : ' · ' + (owner?.name || '')}</p>${extra ? `<p style="color:var(--amber)">${extra}</p>` : ''}<div class="hpbar"><i style="width:${Math.max(0, e0.hp / e0.maxHp * 100)}%;background:${hpCol(e0.hp / e0.maxHp)}"></i></div><p class="num">${Math.ceil(e0.hp)} / ${e0.maxHp}</p>`;
  } else {
    const counts = {}; for (const e of ents) counts[e.type] = (counts[e.type] || 0) + 1;
    card.innerHTML = `<h3>${ents.length} selected</h3><div id="selIcons">${Object.entries(counts).map(([t, n]) => `<span data-t="${t}">${(UNITS[t] || {}).name || t} ×${n}</span>`).join('')}</div>`;
    for (const s of card.querySelectorAll('#selIcons span')) s.onclick = () => select(ents.filter(e => e.type === s.dataset.t), false);
  }
  if (!own) { cmds.innerHTML = ''; app.selKey = ''; return; }
  // command buttons
  const units = ents.filter(e => e.kind === 'u'), blds = ents.filter(e => e.kind === 'b');
  const abilities = [...new Set(units.map(u => UNITS[u.type].ability).filter(Boolean))];
  const key = units.length + '|' + blds.length + '|' + abilities.join(',') + '|' + (app.abMode?.key || '') + app.amove + blds.map(b => b.repairing).join();
  if (key !== app.selKey) {
    app.selKey = key; cmds.innerHTML = '';
    const mk = (label, sub, fn, on, data) => { const b = document.createElement('button'); b.className = 'cmd' + (on ? ' on' : ''); b.innerHTML = `${label}<small>${sub}</small><div class="cd" style="transform:scaleX(0)"></div>`; b.onclick = () => { app.audio.ui('click'); fn(); }; if (data) b.dataset.ab = data; cmds.appendChild(b); return b; };
    if (units.length) {
      mk('Attack', 'A, then click', () => { app.amove = true; refreshHUD(true); }, app.amove);
      mk('Stop', 'S', () => cmd({ t: 'stop', ids: units.map(u => u.id) }));
      for (const [ai, k] of abilities.entries()) {
        const A = ABILITIES[k];
        const b = mk(A.name, AB_KEYS[ai] || '', () => triggerAbility(k), app.abMode?.key === k, k);
        b.onmouseenter = () => { const tip = $('tip'); tip.innerHTML = `<b>${A.name}</b><span>${A.desc}</span>`; tip.classList.remove('hide'); const r = b.getBoundingClientRect(); tip.style.left = r.left + 'px'; tip.style.top = (r.top - 70) + 'px'; };
        b.onmouseleave = () => $('tip').classList.add('hide');
      }
      if (units.some(u => UNITS[u.type].harvester)) mk('Harvest', 'auto', () => cmd({ t: 'harvest', ids: units.filter(u => UNITS[u.type].harvester).map(u => u.id) }));
    }
    if (blds.length) {
      if (blds.some(b => b.role !== 'hq' && b.role !== 'crate')) mk('Sell', 'Del · 50%', () => cmd({ t: 'sell', ids: blds.map(b => b.id) }));
      mk('Repair', 'R · costs water', () => cmd({ t: 'repair', ids: blds.map(b => b.id) }), blds.some(b => b.repairing));
      if (blds.some(b => b.role === 'barracks' || b.role === 'factory')) { const s = document.createElement('div'); s.className = 'note'; s.style.alignSelf = 'center'; s.textContent = 'Right-click the ground to set a rally point'; cmds.appendChild(s); }
    }
  }
  // cooldown overlays
  for (const b of cmds.querySelectorAll('[data-ab]')) {
    const us = units.filter(u => UNITS[u.type].ability === b.dataset.ab);
    const best = Math.min(...us.map(u => u.abCd > 0 ? u.abCd / ABILITIES[b.dataset.ab].cd : 0));
    b.querySelector('.cd').style.transform = `scaleX(${Math.max(0, best)})`;
  }
}
const hpCol = (f) => f > 0.6 ? '#9dff7a' : f > 0.3 ? '#ffd84a' : '#ff5a4a';

// ---------- overlay: health bars, drag box ----------
const ov = $('ov'), octx = ov.getContext('2d');
function drawOverlay() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  if (ov.width !== innerWidth * dpr || ov.height !== innerHeight * dpr) { ov.width = innerWidth * dpr; ov.height = innerHeight * dpr; }
  octx.setTransform(dpr, 0, 0, dpr, 0, 0); octx.clearRect(0, 0, innerWidth, innerHeight);
  const g = app.game, v = app.view;
  const zoomK = Math.min(1.4, Math.max(0.6, 70 / v.camState.dist));
  for (const u of g.units) {
    if (u.dead) continue;
    const sel = app.sel.has(u.id), hov = v.hoverId === u.id;
    if (!sel && !hov && u.hp >= u.maxHp && !(UNITS[u.type].harvester && u.owner === app.pid && u.cargo > 0)) continue;
    if (!g.visibleTo(app.pid, u)) continue;
    const d = UNITS[u.type], p = v.toScreen(u.x, v.unitY(u) + (d.inf ? 2.6 : 3.6), u.z); if (p.behind) continue;
    const w = (d.inf ? 22 : 34) * zoomK;
    bar(p.x - w / 2, p.y, w, 4, u.hp / u.maxHp, hpCol(u.hp / u.maxHp));
    if (d.harvester && u.owner === app.pid) bar(p.x - w / 2, p.y + 5, w, 3, u.cargo / 220, '#4cc9f0');
    if (u.channel && u.channel.until) bar(p.x - w / 2, p.y - 6, w, 3, 1 - (u.channel.until - g.time) / 3, '#ffd27c');
  }
  for (const b of g.blds) {
    if (b.dead) continue;
    const sel = app.sel.has(b.id), hov = v.hoverId === b.id;
    if (!sel && !hov && b.hp >= b.maxHp) continue;
    if (!g.visibleTo(app.pid, b)) continue;
    const p = v.toScreen(b.x, v.footY(b) + 7, b.z); if (p.behind) continue;
    const w = b.size * 16 * zoomK; bar(p.x - w / 2, p.y, w, 5, b.hp / b.maxHp, hpCol(b.hp / b.maxHp));
    if (sel && b.rally && b.owner === app.pid) { const r = v.toScreen(b.rally.x, heightAt(g.map, b.rally.x, b.rally.z), b.rally.z); octx.strokeStyle = 'rgba(255,216,74,.8)'; octx.setLineDash([5, 5]); octx.beginPath(); octx.moveTo(p.x, p.y + 20); octx.lineTo(r.x, r.y); octx.stroke(); octx.setLineDash([]); }
  }
  if (app.drag) {
    const d = app.drag, x = Math.min(d.x0, d.x1), y = Math.min(d.y0, d.y1), w = Math.abs(d.x1 - d.x0), h = Math.abs(d.y1 - d.y0);
    if (w > 6 || h > 6) { octx.fillStyle = 'rgba(157,255,122,.08)'; octx.fillRect(x, y, w, h); octx.strokeStyle = 'rgba(157,255,122,.9)'; octx.lineWidth = 1; octx.strokeRect(x + .5, y + .5, w, h); }
  }
}
function bar(x, y, w, h, f, col) { octx.fillStyle = 'rgba(0,0,0,.6)'; octx.fillRect(x - 1, y - 1, w + 2, h + 2); octx.fillStyle = col; octx.fillRect(x, y, w * Math.max(0, Math.min(1, f)), h); }

// ---------- minimap ----------
export const Minimap = {
  base: null, pings: [],
  reset() { this.base = null; this.pings = []; },
  makeBase(m) {
    const n = m.n, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), img = x.createImageData(n, n);
    const pal = { 0: [216, 185, 138], 1: [168, 104, 74], 2: [236, 230, 216], 3: [168, 142, 108], 4: [154, 142, 124] };
    const w = n + 1;
    for (let z = 0; z < n; z++) for (let i = 0; i < n; i++) {
      const h = m.h[z * w + i], h2 = m.h[z * w + i + 1], col = pal[m.paint[z * n + i]] || pal[0], sh = 1 + (h - h2) * 0.08 + h * 0.012;
      const k = (z * n + i) * 4; img.data[k] = col[0] * sh; img.data[k + 1] = col[1] * sh; img.data[k + 2] = col[2] * sh; img.data[k + 3] = 255;
    }
    x.putImageData(img, 0, 0); return c;
  },
  draw() {
    const g = app.game, cv = $('mini'); if (!g) return;
    const ctx = cv.getContext('2d'), W = cv.width, n = g.n, S = g.S, k = W / S;
    if (!this.base) this.base = this.makeBase(g.map);
    ctx.imageSmoothingEnabled = true; ctx.drawImage(this.base, 0, 0, W, W);
    const p = g.players[app.pid];
    if (g.fogOn && p) {
      if (!this.fog) { this.fog = document.createElement('canvas'); }
      const f = this.fog; f.width = f.height = n; const fx = f.getContext('2d'), img = fx.createImageData(n, n);
      for (let i = 0; i < n * n; i++) img.data[i * 4 + 3] = p.explored[i] ? (p.vis[i] ? 0 : 120) : 235;
      fx.putImageData(img, 0, 0); ctx.drawImage(f, 0, 0, W, W);
    }
    for (const w of g.wells) if (w.amt > 0) { ctx.fillStyle = '#4cc9f0'; ctx.beginPath(); ctx.arc(w.x * k, w.z * k, 2 + 2 * Math.sqrt(w.amt / w.max), 0, 7); ctx.fill(); }
    for (const b of g.blds) { if (b.dead || !g.visibleTo(app.pid, b)) continue; ctx.fillStyle = '#' + g.players[b.owner].color.toString(16).padStart(6, '0'); const s = b.size * CELL * k; ctx.fillRect(b.x * k - s / 2, b.z * k - s / 2, s, s); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeRect(b.x * k - s / 2, b.z * k - s / 2, s, s); }
    for (const u of g.units) { if (u.dead || !g.visibleTo(app.pid, u)) continue; ctx.fillStyle = app.sel.has(u.id) ? '#fff' : '#' + g.players[u.owner].color.toString(16).padStart(6, '0'); ctx.fillRect(u.x * k - 1.5, u.z * k - 1.5, 3, 3); }
    const t = performance.now();
    this.pings = this.pings.filter(pg => t - pg.t < 3000);
    for (const pg of this.pings) { const a = (t - pg.t) / 3000; ctx.strokeStyle = `rgba(255,90,74,${1 - a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(pg.x * k, pg.z * k, 4 + a * 18, 0, 7); ctx.stroke(); }
    // camera view
    const v = app.view, r = v.canvas.getBoundingClientRect(), side = $('side').offsetWidth;
    const pts = [[0, 0], [r.width - side, 0], [r.width - side, r.height], [0, r.height]].map(([x, y]) => v.groundAt(x, y));
    if (pts.every(Boolean)) { ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q.x * k, q.z * k) : ctx.moveTo(q.x * k, q.z * k)); ctx.closePath(); ctx.stroke(); }
  },
  pos(e) { const cv = $('mini'), r = cv.getBoundingClientRect(), S = app.game.S; return { x: (e.clientX - r.left) / r.width * S, z: (e.clientY - r.top) / r.height * S }; },
  down(e) { if (!app.game) return; if (e.button === 2) return; const p = Minimap.pos(e); app.view.focus(p.x, p.z); },
  command(e) { if (!app.game) return; const p = Minimap.pos(e); const units = myUnits(); if (units.length) { cmd({ t: 'move', ids: units.map(u => u.id), x: p.x, z: p.z }); app.audio.ui('order'); } },
  ping(x, z) { this.pings.push({ x, z, t: performance.now() }); },
};

// ---------- starting games ----------
export function startSkirmish(opts) {
  // opts: { map (object), players:[{faction, ai, team}], fog, water }
  const g = new Game(opts.map, { players: opts.players.map((p, i) => ({ ...p, water: opts.water, start: opts.map.starts[i] })), seed: (Math.random() * 1e9) | 0, fog: opts.fog });
  const ais = opts.players.map((p, i) => p.ai ? new AI(g, i, p.ai) : null).filter(Boolean);
  app.mission = null;
  setGame(g, 0, ais, 'skirmish');
  app.onEnd = (win) => Screens.showResult({ win, title: win ? 'Victory' : 'Defeat', text: win ? 'The basin is yours, for now.' : 'Your base has fallen.', retry: () => startSkirmish(opts) });
  banner(g.map.name, 2200);
}
export function startMission(id) {
  const def = MISSIONS[id], flags = app.save.flags;
  const { d, map, players, notes } = missionSetup(def, flags);
  const diff = app.save.settings.diff || 'normal';
  const shift = { easy: { easy: 'easy', normal: 'easy', hard: 'normal' }, normal: { easy: 'easy', normal: 'normal', hard: 'hard' }, hard: { easy: 'normal', normal: 'hard', hard: 'hard' } }[diff];
  players.forEach((p, i) => { if (p.ai) p.ai = shift[p.ai] || p.ai; });
  const g = new Game(map, { players, seed: 1000 + def.n * 17, fog: true });
  const tags = populate(g, d);
  const waveK = diff === 'easy' ? 0.7 : diff === 'hard' ? 1.3 : 1;
  for (const s of d.script || []) if (s.spawn) s.spawn.units = s.spawn.units.map(([t, n]) => [t, Math.max(1, Math.round(n * waveK))]);
  const ais = d.players.map((p, i) => (i !== d.me && players[i].ai) ? new AI(g, i, players[i].ai, p.ai || {}) : null).filter(Boolean);
  setGame(g, d.me, ais, 'campaign');
  app.missionId = id;
  app.mission = new MissionRun(g, def, d, tags, { say: (who, text) => radio(who, text), alert: (x, z) => Minimap.ping(x, z) });
  const hero = g.units.find(u => u.owner === d.me && u.tag) || g.units.find(u => u.owner === d.me) || g.blds.find(b => b.owner === d.me);
  if (hero) app.view.focus(hero.x, hero.z, true);
  if (!g.blds.some(b => b.owner === d.me && b.role === 'hq')) app.tab = 'inf';
  buildSidebar();
  banner(def.title, 2400);
  app.onEnd = (win, text) => Screens.missionOver(id, win, text);
}

let started = false;
function boot() { if (started) return; started = true; init(); }
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', boot); else boot();
