// DRAWDOWN — map editor: sculpt height, paint ground, place wells, start points and props; save, export, import, test.
import { app, setGame, startSkirmish, persist, Minimap } from './main.js';
import { Game } from './sim.js';
import { emptyMap, builtinMap, MAP_SPECS, serialize, deserialize, forVerts, forCells, flatten, computeBlock, cloneMap, PAINT, heightAt, makeNoise, mapSize } from './maps.js';
import { CELL } from './data.js';
import * as Screens from './screens.js';

const TOOLS = [
  ['raise', 'Raise'], ['lower', 'Lower'], ['flat', 'Flatten'], ['smooth', 'Smooth'],
  ['p0', 'Sand'], ['p1', 'Rock'], ['p2', 'Salt flat'], ['p3', 'Dry mud'], ['p4', 'Road'],
  ['well', 'Well'], ['start', 'Start point'], ['rock', 'Boulders'], ['cactus', 'Cactus'], ['shrub', 'Shrub'], ['pylon', 'Power pylon'], ['erase', 'Erase objects'],
];

export function openEditor(fromMap) {
  Screens.close();
  const m = fromMap ? cloneMap(fromMap) : builtinMap('saltbrush');
  const ed = new Editor(m);
  app.editor = ed;
  ed.load(m);
}

class Editor {
  constructor(m) {
    this.tool = 'raise'; this.size = 8; this.strength = 0.5; this.painting = false; this.dirty = false; this.rebuildT = 0;
    this.ui();
  }
  load(m) {
    this.m = m;
    const g = new Game(m, { players: [{ faction: 'union' }], buildBases: false, fog: false });
    setGame(g, 0, [], 'editor');
    app.view.focus(mapSize(m) / 2, mapSize(m) / 2, true); app.view.camState.tdist = 110;
    this.markers();
    this.refreshInfo();
  }
  ui() {
    const el = document.createElement('div'); el.id = 'ed';
    el.innerHTML = `<div class="chip"><b class="disp">Map editor</b>
        <input type="text" id="edName" maxlength="40" style="width:100%;margin-top:6px">
        <div class="tools" style="margin-top:8px">${TOOLS.map(([k, n]) => `<button data-t="${k}" aria-pressed="${k === this.tool}">${n}</button>`).join('')}</div>
        <label class="f">Brush size</label><input type="range" id="edSize" min="2" max="24" value="${this.size}">
        <label class="f">Strength</label><input type="range" id="edStr" min="0.1" max="1.5" step="0.1" value="${this.strength}">
        <div id="edInfo" class="note" style="margin-top:6px"></div></div>
      <div class="chip"><div class="tools">
        <button data-a="new">New</button><button data-a="open">Open built-in</button>
        <button data-a="save">Save</button><button data-a="mine">My maps</button>
        <button data-a="export">Export file</button><button data-a="import">Import file</button>
        <button data-a="check">Check map</button><button data-a="play">Test play</button>
        <button data-a="quit" style="grid-column:span 2">Exit editor</button></div>
        <div id="edMsg" class="note" style="margin-top:6px">Left-drag to use the tool. Right-drag or arrows to move, wheel to zoom.</div></div>`;
    document.body.appendChild(el); this.el = el;
    el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { this.tool = b.dataset.t; el.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    el.querySelector('#edSize').oninput = (e) => this.size = +e.target.value;
    el.querySelector('#edStr').oninput = (e) => this.strength = +e.target.value;
    el.querySelector('#edName').oninput = (e) => { this.m.name = e.target.value || 'Untitled'; };
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => this.action(b.dataset.a));
    const file = document.createElement('input'); file.type = 'file'; file.accept = '.json,application/json'; file.style.display = 'none'; el.appendChild(file); this.file = file;
    file.onchange = async () => { const f = file.files[0]; if (!f) return; try { const m = deserialize(await f.text()); this.load(m); this.msg('Imported "' + m.name + '".'); } catch (e) { this.msg('Could not import: ' + e.message); } file.value = ''; };
  }
  close() { this.el?.remove(); }
  msg(t) { this.el.querySelector('#edMsg').textContent = t; }
  refreshInfo() {
    this.el.querySelector('#edName').value = this.m.name;
    this.el.querySelector('#edInfo').textContent = `${this.m.n * CELL} m square · ${this.m.starts.length} start points · ${this.m.wells.length} wells · ${this.m.props.length} objects`;
  }
  action(a) {
    app.audio.ui('click');
    if (a === 'new') { const sizes = [64, 96, 128]; const n = sizes[(sizes.indexOf(this.m.n) + 1) % 3]; const m = emptyMap(n, 'New map'); const nz = makeNoise(n); const w = n + 1; for (let z = 0; z <= n; z++) for (let x = 0; x <= n; x++) m.h[z * w + x] = nz.fbm(x * 0.06, z * 0.06, 3) * 1.6; this.load(m); this.msg('New ' + n * CELL + ' m map. Press New again for another size.'); }
    if (a === 'open') { this.pickBuiltin(); }
    if (a === 'save') { const txt = serialize(this.m); const list = app.save.maps || (app.save.maps = []); const i = list.findIndex(t => { try { return JSON.parse(t).name === this.m.name; } catch (e) { return false; } }); if (i >= 0) list[i] = txt; else list.push(txt); try { persist(); localStorage.getItem('drawdown-v1'); this.msg('Saved "' + this.m.name + '" on this device. It appears in Skirmish.'); } catch (e) { this.msg('Could not save (storage full?). Use Export file.'); } }
    if (a === 'mine') this.pickMine();
    if (a === 'export') { const blob = new Blob([serialize(this.m)], { type: 'application/json' }); const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = (this.m.name || 'map').replace(/[^a-z0-9 _-]/gi, '') + '.drawdown.json'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); this.msg('Downloaded the map file.'); }
    if (a === 'import') this.file.click();
    if (a === 'check') this.msg(this.check().text);
    if (a === 'play') { const c = this.check(); if (!c.ok) { this.msg(c.text); return; } const m = cloneMap(this.m); this.close(); app.editor = null; startSkirmish({ map: m, fog: true, water: 3000, players: [{ faction: 'union' }, { faction: 'halcyon', ai: 'normal' }].concat(m.starts.length > 2 ? [] : []) }); const back = app.onEnd; app.onEnd = (win) => { Screens.showResult({ win, title: win ? 'Victory' : 'Defeat', text: 'Test game on your map.', retry: () => openEditor(m) }); }; }
    if (a === 'quit') { this.close(); app.editor = null; Screens.showMain(); }
  }
  pickBuiltin() {
    const r = this.el.querySelector('#edMsg');
    r.innerHTML = MAP_SPECS.map(s => `<button class="seg" data-b="${s.id}" style="margin:2px">${s.name}</button>`).join('');
    r.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const m = builtinMap(b.dataset.b); m.name = m.name + ' (edit)'; this.load(m); this.msg('Opened a copy. Built-in maps are never changed.'); });
  }
  pickMine() {
    const r = this.el.querySelector('#edMsg'), list = app.save.maps || [];
    if (!list.length) { this.msg('No saved maps yet.'); return; }
    r.innerHTML = list.map((t, i) => { let n = '?'; try { n = JSON.parse(t).name; } catch (e) {} return `<span style="display:inline-flex;gap:2px;margin:2px"><button class="seg" data-o="${i}">${n.replace(/</g, '')}</button><button class="seg" data-d="${i}" title="Delete">×</button></span>`; }).join('');
    r.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { try { this.load(deserialize(list[+b.dataset.o])); this.msg('Opened.'); } catch (e) { this.msg('That map is damaged: ' + e.message); } });
    r.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { list.splice(+b.dataset.d, 1); persist(); this.pickMine(); });
  }
  // every start point must reach every other start point and at least 2 wells
  check() {
    const m = this.m, n = m.n, b = computeBlock(m);
    if (m.starts.length < 2) return { ok: false, text: 'Add at least 2 start points.' };
    if (m.wells.length < 2) return { ok: false, text: 'Add at least 2 wells.' };
    const cell = (p) => Math.floor(p.z / CELL) * n + Math.floor(p.x / CELL);
    const seen = new Uint8Array(n * n), q = [cell(m.starts[0])]; seen[q[0]] = 1;
    while (q.length) { const c = q.pop(), x = c % n, z = (c / n) | 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= n || Z >= n) continue; const k = Z * n + X; if (!seen[k] && !b[k]) { seen[k] = 1; q.push(k); } } }
    const near = (p) => { const c = cell(p); for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) { const k = c + dz * n + dx; if (k >= 0 && k < n * n && seen[k]) return true; } return false; };
    const badS = m.starts.filter(s => !near(s)).length, okW = m.wells.filter(w => near(w)).length;
    if (badS) return { ok: false, text: badS + ' start point(s) cannot be reached from start 1. Lower a cliff or remove rocks.' };
    if (okW < 2) return { ok: false, text: 'Fewer than 2 wells can be reached by land.' };
    return { ok: true, text: 'Looks playable: all start points connect, ' + okW + ' of ' + m.wells.length + ' wells reachable.' };
  }
  // ---------- painting ----------
  down(e) {
    if (e.button === 2 || e.button === 1) { this.pan = { x: e.clientX, y: e.clientY }; return; }
    this.painting = true; this.apply(e, true);
  }
  move(e) {
    if (this.pan && e.clientX !== undefined) { const k = app.view.camState.dist / 700; app.view.pan((e.clientY - this.pan.y) * k * 1.6, -(e.clientX - this.pan.x) * k * 1.6); this.pan = { x: e.clientX, y: e.clientY }; return; }
    this.cursor = app.view.groundAt(e.clientX, e.clientY);
    if (this.painting) this.apply(e, false);
  }
  up() { this.painting = false; this.pan = null; }
  key(e) { if (e.code === 'Escape') this.action('quit'); }
  apply(e, first) {
    const p = app.view.groundAt(e.clientX, e.clientY); if (!p) return;
    const m = this.m, t = this.tool, r = this.size, k = this.strength;
    if (t === 'raise' || t === 'lower') forVerts(m, p.x, p.z, r, (i, d) => { m.h[i] = Math.max(-6, Math.min(24, m.h[i] + (t === 'raise' ? 1 : -1) * k * 0.6 * (1 - d * d))); });
    else if (t === 'flat') { if (first) this.flatTo = heightAt(m, p.x, p.z); flatten(m, p.x, p.z, r, this.flatTo); }
    else if (t === 'smooth') { const w = m.n + 1, src = new Float32Array(m.h); forVerts(m, p.x, p.z, r, (i) => { const x = i % w, z = (i / w) | 0; let s = 0, c = 0; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X > m.n || Z > m.n) continue; s += src[Z * w + X]; c++; } m.h[i] += (s / c - m.h[i]) * Math.min(1, k); }); }
    else if (t[0] === 'p' && t.length === 2) forCells(m, p.x, p.z, r, (i) => { m.paint[i] = +t[1]; });
    else if (!first) return;
    else if (t === 'well') { if (m.wells.length >= 30) return this.msg('30 wells is the limit.'); m.wells.push({ x: p.x, z: p.z, amt: 6000 }); flatten(m, p.x, p.z, 9); }
    else if (t === 'start') { if (m.starts.length >= 4) m.starts.shift(); m.starts.push({ x: p.x, z: p.z }); flatten(m, p.x, p.z, 24); }
    else if (t === 'erase') { const R = r; m.props = m.props.filter(o => Math.hypot(o.x - p.x, o.z - p.z) > R); m.wells = m.wells.filter(o => Math.hypot(o.x - p.x, o.z - p.z) > R); m.starts = m.starts.filter(o => Math.hypot(o.x - p.x, o.z - p.z) > R); }
    else { const lines = m.props.filter(o => o.t === 'pylon').map(o => o.line || 0); m.props.push({ t, x: p.x, z: p.z, r: Math.random() * 6.28, s: t === 'pylon' ? 1 : 0.8 + Math.random() * 0.6, line: t === 'pylon' ? (lines.length ? Math.max(...lines) : 1) : undefined }); }
    this.dirty = true; this.refreshInfo();
  }
  frame(dt) {
    this.rebuildT -= dt;
    if (this.dirty && this.rebuildT <= 0) {
      this.rebuildT = 0.25; this.dirty = false;
      const g = app.game; g.wells = this.m.wells.map((w, i) => ({ id: i, x: w.x, z: w.z, amt: w.amt, max: w.amt }));
      app.view.refreshMap();
      this.markers();
    }
    if (this.ring && this.cursor) { this.ring.position.set(this.cursor.x, heightAt(this.m, this.cursor.x, this.cursor.z) + 0.3, this.cursor.z); this.ring.scale.setScalar(this.size); }
  }
  markers() {
    const T = window.THREE, w = app.view.mapGroup;
    this.ring = new T.Mesh(new T.RingGeometry(0.95, 1, 48), new T.MeshBasicMaterial({ color: 0xffd84a, transparent: true, depthWrite: false, toneMapped: false })); this.ring.rotation.x = -Math.PI / 2; w.add(this.ring);
    this.m.starts.forEach((s, i) => {
      const c = [0xe8742c, 0x48b7ff, 0x8fd14f, 0xe0c33a][i];
      const pole = new T.Mesh(new T.CylinderGeometry(0.4, 0.4, 14, 8), new T.MeshBasicMaterial({ color: c, toneMapped: false })); pole.position.set(s.x, heightAt(this.m, s.x, s.z) + 7, s.z); w.add(pole);
      const disc = new T.Mesh(new T.RingGeometry(20, 22, 48), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.6, depthWrite: false })); disc.rotation.x = -Math.PI / 2; disc.position.set(s.x, heightAt(this.m, s.x, s.z) + 0.3, s.z); w.add(disc);
    });
  }
}
