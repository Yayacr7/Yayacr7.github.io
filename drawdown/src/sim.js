// DRAWDOWN — the simulation: players, units, buildings, orders, combat, harvesting, power, abilities, vision.
// Runs without any graphics so it can be tested in Node and run by the online host.
import { CELL, TICK, DMG, WATER_VS_MACHINE, WEAPONS, ABILITIES, UNITS, BUILDINGS, FACTIONS, ECON, TEAM_COLORS } from './data.js';
import { computeBlock, heightAt, mapSize, mulberry } from './maps.js';
import { PathFinder } from './path.js';

const TAU = Math.PI * 2;
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export class Game {
  // setup: { players:[{faction, team, ai, name, color, water, start}], seed, fog:true, buildBases:true }
  constructor(map, setup) {
    this.map = map; this.n = map.n; this.S = mapSize(map);
    this.rng = mulberry(setup.seed || 1234);
    this.terrainBlock = computeBlock(map);
    this.occ = new Int32Array(this.n * this.n);
    this.path = new PathFinder(this.n, (c) => !this.terrainBlock[c] && !this.occ[c]);
    this.ents = new Map(); this.units = []; this.blds = []; this.nextId = 1;
    this.time = 0; this.tickN = 0; this.events = []; this.projectiles = []; this.zones = [];
    this.wells = map.wells.map((w, i) => ({ id: i, x: w.x, z: w.z, amt: w.amt, max: w.amt }));
    this.over = false; this.winnerTeam = -1; this.paused = false;
    this.fogOn = setup.fog !== false;
    this.hashSize = 8; this.hashN = Math.ceil(this.S / this.hashSize); this.hash = new Array(this.hashN * this.hashN);
    this.players = setup.players.map((p, i) => ({
      id: i, faction: p.faction, team: p.team ?? i, ai: p.ai || null, name: p.name || FACTIONS[p.faction].name,
      color: p.color ?? TEAM_COLORS[i % 4], water: p.water ?? ECON.startWater, alive: true,
      powerProd: 0, powerUse: 0, low: false, queues: { struct: [], inf: [], veh: [] }, ready: null,
      vis: new Uint8Array(this.n * this.n), explored: new Uint8Array(this.n * this.n),
      stats: { built: 0, trained: 0, lost: 0, killed: 0, water: 0 }, lastAlert: -99, lastLowPower: -99, start: p.start, noBuild: !!p.noBuild,
      sightBonus: 0, buildSpeed: p.buildSpeed || 1, income: p.income || 1,
    }));
    if (setup.buildBases !== false) {
      this.players.forEach((p, i) => {
        const s = p.start || map.starts[i % Math.max(1, map.starts.length)];
        if (!s) return;
        p.start = s;
        if (setup.players[i].startKit === false) return;
        this.placeStartKit(p, s);
      });
    }
    this.updatePower(); this.updateVision(true);
  }

  // ---------- creation ----------
  placeStartKit(p, s) {
    const f = FACTIONS[p.faction];
    const c = this.cellOf(s.x, s.z), cx = c % this.n, cz = (c / this.n) | 0;
    const hq = this.addBuilding(p.id, 'hq', cx - 2, cz - 2, true);
    if (!hq) return;
    const toward = this.toCenter(s);
    const kit = p.faction === 'union' ? ['lineman', 'lineman', 'lineman', 'pipefitter', 'buggy'] : ['courtesy', 'courtesy', 'courtesy', 'arbiter', 'drone'];
    kit.forEach((t, i) => { const a = Math.atan2(toward.z, toward.x) + (i - 2) * 0.35; this.addUnit(p.id, t, s.x + Math.cos(a) * 12, s.z + Math.sin(a) * 12); });
    this.addUnit(p.id, f.harvester, s.x - toward.x * 9, s.z - toward.z * 9);
  }
  toCenter(s) { const dx = this.S / 2 - s.x, dz = this.S / 2 - s.z, l = Math.hypot(dx, dz) || 1; return { x: dx / l, z: dz / l }; }
  cellOf(x, z) { const n = this.n; return Math.max(0, Math.min(n - 1, Math.floor(z / CELL))) * n + Math.max(0, Math.min(n - 1, Math.floor(x / CELL))); }
  cellCenter(c) { return { x: (c % this.n + 0.5) * CELL, z: (((c / this.n) | 0) + 0.5) * CELL }; }
  heightAt(x, z) { return heightAt(this.map, x, z); }
  faction(owner) { return this.players[owner].faction; }
  bdef(b) { return BUILDINGS[b.faction][b.role]; }
  enemies(a, b) { return this.players[a].team !== this.players[b].team; }

  addUnit(owner, type, x, z, rot) {
    const d = UNITS[type]; if (!d) return null;
    let c = this.cellOf(x, z);
    if (!this.path.isFree(c)) { const c2 = this.path.nearestFree(c, 10); if (c2 >= 0) { const p = this.cellCenter(c2); x = p.x; z = p.z; } }
    const u = { id: this.nextId++, kind: 'u', type, owner, x, z, px: x, pz: z, rot: rot ?? (this.rng() * TAU), tur: 0, hp: d.hp, maxHp: d.hp,
      order: { t: 'idle' }, path: null, pi: 0, target: 0, cd: 0, guard: { x, z }, scan: this.rng() * 0.4,
      deployed: false, dep: 0, abCd: 0, buff: {}, cargo: 0, hs: 'seek', hwell: -1, hTimer: 0, idleT: 0, stuck: 0, lastProg: 0, vx: 0, vz: 0, moving: false, tag: null, fired: 0 };
    this.ents.set(u.id, u); this.units.push(u);
    if (d.harvester) u.order = { t: 'harvest' };
    return u;
  }
  addBuilding(owner, role, cx, cz, instant) {
    const p = this.players[owner], def = BUILDINGS[p.faction][role]; if (!def) return null;
    const s = def.size, n = this.n;
    if (cx < 1 || cz < 1 || cx + s > n - 1 || cz + s > n - 1) return null;
    const b = { id: this.nextId++, kind: 'b', role, type: role, faction: p.faction, owner, cx, cz, size: s,
      x: (cx + s / 2) * CELL, z: (cz + s / 2) * CELL, hp: def.hp, maxHp: def.hp, rise: instant ? 1 : 0,
      cutUntil: 0, rally: null, cd: 0, target: 0, tur: 0, repairing: false, expires: def.temp ? 0 : 0, scan: 0, tag: null };
    b.px = b.x; b.pz = b.z; b.rot = 0;
    for (let z = cz; z < cz + s; z++) for (let x = cx; x < cx + s; x++) this.occ[z * n + x] = b.id;
    this.ents.set(b.id, b); this.blds.push(b);
    // push units out of the footprint
    for (const u of this.units) {
      const c = this.cellOf(u.x, u.z);
      if (this.occ[c] === b.id) { const c2 = this.path.nearestFree(c, 8); if (c2 >= 0) { const q = this.cellCenter(c2); u.x = u.px = q.x; u.z = u.pz = q.z; u.path = null; } }
    }
    if (!instant) this.ev({ t: 'place', id: b.id, owner });
    return b;
  }
  removeBuilding(b) {
    const n = this.n;
    for (let z = b.cz; z < b.cz + b.size; z++) for (let x = b.cx; x < b.cx + b.size; x++) if (this.occ[z * n + x] === b.id) this.occ[z * n + x] = 0;
  }
  ev(e) { this.events.push(e); }
  say(owner, text, who) { this.ev({ t: 'say', owner, text, who }); }

  // ---------- queries ----------
  get(id) { const e = this.ents.get(id); return e && !e.dead ? e : null; }
  has(owner, role) { return this.blds.some(b => !b.dead && b.owner === owner && b.role === role && b.rise >= 1); }
  count(owner, role) { let k = 0; for (const b of this.blds) if (!b.dead && b.owner === owner && b.role === role && b.rise >= 1) k++; return k; }
  unitCount(owner, type) { let k = 0; for (const u of this.units) if (!u.dead && u.owner === owner && u.type === type) k++; return k; }
  canBuild(owner, role) {
    const p = this.players[owner], def = BUILDINGS[p.faction][role];
    if (!def || role === 'hq' || def.temp || p.noBuild) return false;
    if (!this.has(owner, 'hq')) return false;
    return !def.needs || this.has(owner, def.needs);
  }
  canTrain(owner, type) {
    const d = UNITS[type], p = this.players[owner]; if (!d || d.f !== p.faction) return false;
    if (!this.has(owner, d.from)) return false;
    if (d.needs && !this.has(owner, d.needs)) return false;
    if (d.hero) { if (this.unitCount(owner, type) > 0) return false; if (p.queues.veh.some(q => q.type === type)) return false; }
    return true;
  }
  placeOk(owner, role, cx, cz) {
    const p = this.players[owner], def = BUILDINGS[p.faction][role]; if (!def) return false;
    const s = def.size, n = this.n;
    if (cx < 1 || cz < 1 || cx + s > n - 1 || cz + s > n - 1) return false;
    for (let z = cz; z < cz + s; z++) for (let x = cx; x < cx + s; x++) { const c = z * n + x; if (this.terrainBlock[c] || this.occ[c]) return false; }
    const x0 = cx * CELL, z0 = cz * CELL, x1 = (cx + s) * CELL, z1 = (cz + s) * CELL;
    for (const w of this.wells) { const qx = Math.max(x0, Math.min(w.x, x1)), qz = Math.max(z0, Math.min(w.z, z1)); if (Math.hypot(qx - w.x, qz - w.z) < 5) return false; }
    for (const u of this.units) if (!u.dead && this.enemies(owner, u.owner) && u.x > x0 - 1 && u.x < x1 + 1 && u.z > z0 - 1 && u.z < z1 + 1) return false;
    // close to own base
    const reach = 9 * CELL;
    return this.blds.some(b => !b.dead && b.owner === owner && !this.bdef(b).temp &&
      x0 - reach < b.x + b.size * CELL / 2 && x1 + reach > b.x - b.size * CELL / 2 && z0 - reach < b.z + b.size * CELL / 2 && z1 + reach > b.z - b.size * CELL / 2);
  }

  // ---------- commands (from the local player, AI or the network) ----------
  cmd(c) {
    if (this.over) return;
    const p = this.players[c.p]; if (!p || !p.alive) return;
    const mine = (c.ids || []).map(id => this.get(id)).filter(e => e && e.owner === c.p);
    const units = mine.filter(e => e.kind === 'u');
    switch (c.t) {
      case 'move': case 'amove': this.groupMove(units, c.x, c.z, c.t, c.q); break;
      case 'attack': {
        const t = this.get(c.target); if (!t) break;
        for (const u of units) { if (!UNITS[u.type].weapon) { this.groupMove([u], t.x, t.z, 'move'); continue; } this.undeployForMove(u, false); u.order = { t: 'attack', target: t.id }; u.target = t.id; u.path = null; u.pendingAb = null; }
        break;
      }
      case 'stop': for (const u of units) { u.order = { t: 'idle' }; u.path = null; u.target = 0; u.pendingAb = null; u.guard = { x: u.x, z: u.z }; } break;
      case 'harvest': for (const u of units) if (UNITS[u.type].harvester) { u.order = { t: 'harvest' }; u.hs = 'seek'; u.hwell = c.well ?? -1; u.path = null; } break;
      case 'ability': for (const u of units) this.useAbility(u, c); break;
      case 'queue': this.queue(p, c.kind, c.type, c.n || 1); break;
      case 'cancel': this.cancelQueue(p, c.kind, c.type); break;
      case 'place': {
        if (!p.ready || p.ready.role !== c.role) break;
        if (!this.placeOk(c.p, c.role, c.cx, c.cz)) break;
        const b = this.addBuilding(c.p, c.role, c.cx, c.cz, false);
        if (b) { p.ready = null; p.stats.built++; this.onBuilt(b); }
        break;
      }
      case 'sell': for (const b of mine) if (b.kind === 'b' && b.role !== 'hq' && !this.bdef(b).temp) {
        const def = this.bdef(b); p.water += Math.floor((def.cost || 0) * ECON.sellBack * b.hp / b.maxHp); this.kill(b, null, true); } break;
      case 'repair': for (const b of mine) if (b.kind === 'b') b.repairing = !b.repairing; break;
      case 'rally': for (const b of mine) if (b.kind === 'b') b.rally = { x: c.x, z: c.z }; break;
    }
  }
  undeployForMove(u, keep) {
    if (u.deployed || u.dep) { u.deployed = false; u.dep = 0; this.ev({ t: 'deploy', id: u.id, on: false }); }
  }
  groupMove(units, x, z, t, queued) {
    if (!units.length) return;
    let cx = 0, cz = 0; for (const u of units) { cx += u.x; cz += u.z; } cx /= units.length; cz /= units.length;
    const spread = Math.sqrt(units.length) * 2.2;
    for (const u of units) {
      let ox = u.x - cx, oz = u.z - cz; const l = Math.hypot(ox, oz);
      if (l > spread) { ox *= spread / l; oz *= spread / l; }
      if (units.length === 1) { ox = 0; oz = 0; }
      this.undeployForMove(u);
      const tx = Math.max(2, Math.min(this.S - 2, x + ox)), tz = Math.max(2, Math.min(this.S - 2, z + oz));
      u.order = { t, x: tx, z: tz }; u.target = 0; u.path = null; u.pendingAb = null; u.guard = { x: tx, z: tz };
      if (UNITS[u.type].harvester) u.manual = this.time;
    }
  }
  queue(p, kind, type, k) {
    const q = p.queues[kind]; if (!q) return;
    for (let i = 0; i < k; i++) {
      if (q.length >= 9) return;
      if (kind === 'struct') {
        if (q.length || p.ready || !this.canBuild(p.id, type)) return;
        q.push({ type, prog: 0, paid: 0, cost: BUILDINGS[p.faction][type].cost, time: BUILDINGS[p.faction][type].time });
      } else {
        if (!this.canTrain(p.id, type)) return;
        const d = UNITS[type]; if ((kind === 'inf') !== !!d.inf) return;
        q.push({ type, prog: 0, paid: 0, cost: d.cost, time: d.time });
        if (d.hero) return;
      }
    }
  }
  cancelQueue(p, kind, type) {
    if (kind === 'struct' && p.ready && p.ready.role === type) { p.water += p.ready.cost; p.ready = null; return; }
    const q = p.queues[kind]; if (!q) return;
    for (let i = q.length - 1; i >= 0; i--) if (q[i].type === type) { p.water += q[i].paid; q.splice(i, 1); return; }
  }

  // ---------- abilities ----------
  useAbility(u, c) {
    const d = UNITS[u.type], key = d.ability; if (!key) return;
    const A = ABILITIES[key];
    if (A.target === 'toggle') {
      if (u.abCd > 0) return;
      if (key === 'deploy' || key === 'nest') { u.order = { t: 'idle' }; u.path = null; if (u.deployed || u.dep) { u.deployed = false; u.dep = 0; } else u.dep = 1.5; u.abCd = A.cd; this.ev({ t: 'deploy', id: u.id, on: !u.deployed && u.dep > 0 }); }
      return;
    }
    if (u.abCd > 0) return;
    if (A.target === 'self') { this.fireAbility(u, key, null); return; }
    if (A.target === 'unit' || A.target === 'building') {
      const t = this.get(c.target); if (!t || !this.enemies(u.owner, t.owner)) return;
      if (A.target === 'unit' && (t.kind !== 'u' || (key === 'tos' && UNITS[t.type].hero))) return;
      if (A.target === 'building' && t.kind !== 'b') return;
      u.pendingAb = { key, target: t.id }; u.order = { t: 'ability' }; u.path = null;
      return;
    }
    if (A.target === 'ground') { u.pendingAb = { key, x: c.x, z: c.z }; u.order = { t: 'ability' }; u.path = null; }
  }
  fireAbility(u, key, tgt) {
    const A = ABILITIES[key]; u.abCd = A.cd;
    const owner = u.owner, T = this.time;
    switch (key) {
      case 'cutline': tgt.cutUntil = T + A.dur; this.ev({ t: 'fx', k: 'cut', x: tgt.x, z: tgt.z, id: tgt.id }); this.updatePower(); break;
      case 'nitro': u.buff.nitro = T + A.dur; this.ev({ t: 'fx', k: 'nitro', id: u.id }); break;
      case 'flood': this.zones.push({ k: 'flood', x: tgt.x, z: tgt.z, r: A.radius, until: T + A.dur, owner }); this.ev({ t: 'fx', k: 'flood', x: tgt.x, z: tgt.z, r: A.radius, dur: A.dur }); break;
      case 'crates': {
        const dx = tgt.x - u.x, dz = tgt.z - u.z, l = Math.hypot(dx, dz) || 1, px = -dz / l, pz = dx / l;
        for (let i = -2; i <= 2; i++) {
          const c = this.cellOf(tgt.x + px * i * CELL, tgt.z + pz * i * CELL), cx = c % this.n, cz = (c / this.n) | 0;
          if (this.terrainBlock[c] || this.occ[c]) continue;
          if (this.units.some(o => !o.dead && this.cellOf(o.x, o.z) === c)) continue;
          const b = this.addBuilding(owner, 'crate', cx, cz, false); if (b) { b.expires = T + A.dur; b.rise = 0.6; }
        }
        break;
      }
      case 'hold': tgt.buff.hold = T + A.dur; tgt.path = null; this.ev({ t: 'fx', k: 'hold', id: tgt.id }); break;
      case 'shield': this.zones.push({ k: 'shield', x: u.x, z: u.z, r: A.radius, until: T + A.dur, owner, team: this.players[owner].team }); this.ev({ t: 'fx', k: 'shield', x: u.x, z: u.z, r: A.radius, dur: A.dur }); break;
      case 'ping': this.zones.push({ k: 'ping', x: tgt.x, z: tgt.z, r: A.radius, until: T + A.dur, owner }); this.ev({ t: 'fx', k: 'ping', x: tgt.x, z: tgt.z, r: A.radius, owner }); break;
      case 'overclock': u.buff.oc = T + A.dur; this.damage(u, u.maxHp * 0.1, null, null); this.ev({ t: 'fx', k: 'oc', id: u.id }); break;
      case 'restore':
        for (const o of this.units) if (!o.dead && !this.enemies(owner, o.owner) && UNITS[o.type].f === 'halcyon' && dist(o, u) < A.radius) o.hp = Math.min(o.maxHp, o.hp + 200);
        this.ev({ t: 'fx', k: 'restore', x: u.x, z: u.z, r: A.radius }); break;
      case 'tos': {
        tgt.owner = owner; tgt.order = { t: 'idle' }; tgt.path = null; tgt.target = 0; tgt.pendingAb = null; tgt.guard = { x: tgt.x, z: tgt.z };
        if (UNITS[tgt.type].harvester) tgt.order = { t: 'harvest' };
        this.ev({ t: 'fx', k: 'tos', id: tgt.id }); this.ev({ t: 'convert', id: tgt.id, owner });
        break;
      }
    }
    this.ev({ t: 'ability', id: u.id, key });
  }

  // ---------- production & power ----------
  updatePower() {
    for (const p of this.players) { p.powerProd = 0; p.powerUse = 0; }
    for (const b of this.blds) {
      if (b.dead || b.rise < 1) continue;
      const p = this.players[b.owner], pw = this.bdef(b).power || 0;
      if (b.cutUntil > this.time) continue;
      if (pw > 0) p.powerProd += pw * (b.role === 'hq' ? 1 : (0.35 + 0.65 * b.hp / b.maxHp)); else p.powerUse -= pw;
    }
    for (const p of this.players) {
      const low = p.powerUse > p.powerProd;
      if (low && !p.low && this.time - p.lastLowPower > 20) { p.lastLowPower = this.time; this.say(p.id, FACTIONS[p.faction].voice.lowPower, 'radio'); }
      p.low = low;
    }
  }
  producers(owner, role) { return this.blds.filter(b => !b.dead && b.owner === owner && b.role === role && b.rise >= 1); }
  tickProduction(dt) {
    for (const p of this.players) {
      if (!p.alive) continue;
      const slow = p.low ? ECON.lowPowerSlow : 1;
      for (const kind of ['struct', 'inf', 'veh']) {
        const q = p.queues[kind]; if (!q.length) continue;
        const role = kind === 'struct' ? 'hq' : kind === 'inf' ? 'barracks' : 'factory';
        const prods = this.producers(p.id, role).filter(b => b.cutUntil <= this.time);
        if (!prods.length) continue;
        if (kind === 'struct' && p.ready) continue;
        const item = q[0];
        const speed = slow * Math.min(2, 1 + 0.5 * (prods.length - 1)) * p.buildSpeed;
        const want = item.cost * Math.min(1, item.prog + dt * speed / item.time);
        const pay = Math.min(want - item.paid, p.water);
        if (pay < want - item.paid - 1e-6) { // out of water: progress only as far as paid
          item.paid += pay; p.water -= pay; item.prog = item.cost ? item.paid / item.cost : item.prog;
          if (!item.warned) { item.warned = true; if (p.water < 1) this.ev({ t: 'nowater', owner: p.id }); }
          continue;
        }
        p.water -= pay; item.paid += pay; item.prog = Math.min(1, item.prog + dt * speed / item.time);
        if (item.prog >= 1) {
          q.shift();
          if (kind === 'struct') { p.ready = { role: item.type, cost: item.cost }; this.ev({ t: 'ready', owner: p.id, role: item.type }); }
          else this.spawnFrom(p, prods[0], item.type);
        }
      }
    }
  }
  spawnFrom(p, b, type) {
    const s = b.size * CELL / 2;
    const u = this.addUnit(p.id, type, b.x, b.z + s + 1.5, Math.PI / 2);
    if (!u) return;
    p.stats.trained++;
    this.ev({ t: 'trained', owner: p.id, id: u.id, type });
    if (UNITS[type].harvester) return;
    const r = b.rally || { x: b.x + (this.rng() - .5) * 6, z: b.z + s + 6 + this.rng() * 4 };
    this.groupMove([u], r.x, r.z, 'amove');
  }
  onBuilt(b) {
    const p = this.players[b.owner];
    if (b.role === 'refinery') {
      const f = FACTIONS[p.faction];
      const u = this.addUnit(b.owner, f.harvester, b.x, b.z + b.size * CELL / 2 + 2);
      if (u) u.order = { t: 'harvest' };
    }
    this.updatePower();
  }

  // ---------- spatial hash ----------
  rebuildHash() {
    const H = this.hash, hs = this.hashSize, hn = this.hashN;
    for (let i = 0; i < H.length; i++) H[i] = null;
    for (const u of this.units) {
      if (u.dead) continue;
      const k = Math.min(hn - 1, Math.max(0, (u.z / hs) | 0)) * hn + Math.min(hn - 1, Math.max(0, (u.x / hs) | 0));
      (H[k] || (H[k] = [])).push(u);
    }
  }
  near(x, z, r, fn) {
    const hs = this.hashSize, hn = this.hashN;
    const x0 = Math.max(0, ((x - r) / hs) | 0), x1 = Math.min(hn - 1, ((x + r) / hs) | 0);
    const z0 = Math.max(0, ((z - r) / hs) | 0), z1 = Math.min(hn - 1, ((z + r) / hs) | 0);
    for (let zz = z0; zz <= z1; zz++) for (let xx = x0; xx <= x1; xx++) { const L = this.hash[zz * hn + xx]; if (L) for (const u of L) fn(u); }
  }
  // nearest enemy (unit or building) in range r
  findEnemy(e, r, preferUnits = true) {
    let best = null, bd = 1e9; const owner = e.owner;
    this.near(e.x, e.z, r, (u) => {
      if (u.dead || !this.enemies(owner, u.owner)) return;
      const d = dist(u, e); if (d > r) return;
      const w = d - (UNITS[u.type].weapon ? 4 : 0);
      if (w < bd) { bd = w; best = u; }
    });
    if (best && preferUnits) return best;
    for (const b of this.blds) {
      if (b.dead || !this.enemies(owner, b.owner) || b.role === 'crate' && !best) continue;
      const d = this.distTo(e, b); if (d <= r && d + 6 < bd) { bd = d + 6; best = b; }
    }
    return best;
  }
  distTo(a, b) { // distance from a point entity to entity b (edge of building)
    if (b.kind === 'b') { const h = b.size * CELL / 2; const qx = Math.max(b.x - h, Math.min(a.x, b.x + h)), qz = Math.max(b.z - h, Math.min(a.z, b.z + h)); return Math.hypot(a.x - qx, a.z - qz); }
    return dist(a, b) - (UNITS[b.type].radius || 0.5) * 0.5;
  }

  // ---------- main tick ----------
  step() {
    if (this.over || this.paused) return;
    const dt = TICK; this.time += dt; this.tickN++; this.pathBudget = 40;
    for (const u of this.units) { u.px = u.x; u.pz = u.z; u.prot = u.rot; u.ptur = u.tur; }
    this.rebuildHash();
    if (this.tickN % 10 === 0) this.updatePower();
    this.tickProduction(dt);
    this.zones = this.zones.filter(z => z.until > this.time);
    for (const u of this.units) if (!u.dead) this.tickUnit(u, dt);
    this.separate(dt);
    for (const b of this.blds) if (!b.dead) this.tickBuilding(b, dt);
    this.tickProjectiles(dt);
    // cleanup
    if (this.tickN % 20 === 0) { this.units = this.units.filter(u => !u.dead); this.blds = this.blds.filter(b => !b.dead); for (const [id, e] of this.ents) if (e.dead && this.time - e.deadAt > 3) this.ents.delete(id); }
    if (this.fogOn && this.tickN % 5 === 0) this.updateVision();
    if (this.tickN % 10 === 0) this.checkDefeat();
    if (this.onTick) this.onTick(this);
  }

  speedOf(u) {
    const d = UNITS[u.type]; let s = d.speed;
    if (u.buff.nitro > this.time) s *= 2;
    for (const z of this.zones) if (z.k === 'flood' && this.enemies(z.owner, u.owner) && Math.hypot(u.x - z.x, u.z - z.z) < z.r) { s *= 0.4; break; }
    if (u.cargo > 0 && d.harvester) s *= 0.85;
    return s;
  }

  tickUnit(u, dt) {
    const d = UNITS[u.type], T = this.time;
    if (u.abCd > 0) u.abCd -= dt;
    if (u.cd > 0) u.cd -= dt * (u.buff.oc > T ? 1.5 : 1);
    if (u.dep > 0) { u.dep -= dt; if (u.dep <= 0) { u.dep = 0; u.deployed = true; } }
    if (d.repair) this.repairAura(u, d.repair, dt);
    if (u.buff.hold > T) { u.moving = false; return; }
    u.moving = false;
    if (u.channel) { // terms of service, cut the line
      const t = this.get(u.channel.target);
      if (!t || t.owner === u.owner || this.distTo(u, t) > ABILITIES[u.channel.key].range + 3) { u.channel = null; u.order = { t: 'idle' }; }
      else if (T >= u.channel.until) { const k = u.channel.key; u.channel = null; this.fireAbility(u, k, t); u.order = { t: 'idle' }; u.pendingAb = null; }
      else { u.rot = this.turnTo(u.rot, Math.atan2(t.z - u.z, t.x - u.x), 8 * dt); }
      if (u.channel || u.order.t === 'idle') return;
    }
    const o = u.order;
    if (o.t === 'ability' && u.pendingAb) { this.tickAbilityOrder(u, dt); return; }
    if (d.harvester && o.t === 'harvest') { this.tickHarvest(u, dt); return; }
    if (d.harvester && o.t === 'idle' && T - (u.manual || 0) > 4) { u.order = { t: 'harvest' }; u.hs = 'seek'; return; }

    const w = d.weapon && WEAPONS[d.weapon];
    const range = w ? w.range + (u.deployed && d.ability === 'nest' ? 5 : 0) : 0;
    // target selection
    if (w) {
      let t = u.target ? this.get(u.target) : null;
      if (t && !this.enemies(u.owner, t.owner)) t = null;
      if (o.t === 'attack') { t = this.get(o.target); if (!t || !this.enemies(u.owner, t.owner)) { u.order = { t: 'idle' }; u.guard = { x: u.x, z: u.z }; t = null; } }
      else {
        u.scan -= dt;
        if (u.scan <= 0) {
          u.scan = 0.4 + this.rng() * 0.2;
          const look = o.t === 'amove' ? d.sight : (o.t === 'move' ? range : range + 3);
          if (!t || this.distTo(u, t) > range) { const nt = this.findEnemy(u, look, true); if (nt) t = nt; }
          if (o.t === 'idle' && t && dist(t, u.guard) > range + 10) t = null;
        }
        if (t && this.distTo(u, t) > d.sight + 4) t = null;
      }
      u.target = t ? t.id : 0;
      if (t) {
        const dd = this.distTo(u, t);
        const needDeploy = w.deployed;
        if (w.min && dd < w.min) { if (o.t === 'attack') this.moveToward(u, u.x - (t.x - u.x), u.z - (t.z - u.z), dt); }
        else if (dd <= range) {
          if (needDeploy && !u.deployed) { if (!u.dep) { u.dep = 1.5; this.ev({ t: 'deploy', id: u.id, on: true }); } }
          else this.aimAndFire(u, t, w, dt);
          if (o.t === 'move') this.followOrder(u, dt);
          return;
        } else if (o.t !== 'move' && !(u.deployed && (d.ability === 'nest' || d.ability === 'deploy'))) {
          if (o.t === 'attack' || o.t === 'amove' || dist(u, u.guard) < 14) { this.chase(u, t, dt); return; }
        }
      }
    }
    this.followOrder(u, dt);
  }
  followOrder(u, dt) {
    const o = u.order;
    if (o.t === 'move' || o.t === 'amove') {
      if (u.deployed || u.dep) { u.deployed = false; u.dep = 0; }
      if (this.moveToward(u, o.x, o.z, dt)) { u.order = { t: 'idle' }; u.guard = { x: u.x, z: u.z }; }
    } else if (o.t === 'idle') {
      // drift back to guard if pushed far
      if (!u.deployed && dist(u, u.guard) > 6 && !UNITS[u.type].harvester) { if (this.moveToward(u, u.guard.x, u.guard.z, dt)) u.guard = { x: u.x, z: u.z }; }
    }
  }
  chase(u, t, dt) {
    if (u.deployed || u.dep) { u.deployed = false; u.dep = 0; }
    if (!u.chaseAt || this.time - u.chaseAt > 1 || !u.path) { u.chaseAt = this.time; u.path = null; }
    this.moveToward(u, t.x, t.z, dt, true);
  }
  tickAbilityOrder(u, dt) {
    const pa = u.pendingAb, A = ABILITIES[pa.key];
    let tx = pa.x, tz = pa.z, t = null;
    if (pa.target) { t = this.get(pa.target); if (!t || !this.enemies(u.owner, t.owner)) { u.pendingAb = null; u.order = { t: 'idle' }; return; } tx = t.x; tz = t.z; }
    const dd = t ? this.distTo(u, t) : Math.hypot(tx - u.x, tz - u.z);
    if (dd <= A.range) {
      u.path = null;
      if (u.abCd > 0) return;
      if (A.channel || pa.key === 'cutline') { u.channel = { key: pa.key, target: t.id, until: this.time + (A.channel || 1.5) }; this.ev({ t: 'fx', k: 'channel', id: u.id, target: t.id, key: pa.key, dur: A.channel || 1.5 }); return; }
      this.fireAbility(u, pa.key, t || { x: tx, z: tz }); u.pendingAb = null; u.order = { t: 'idle' }; u.guard = { x: u.x, z: u.z };
    } else this.moveToward(u, tx, tz, dt, !!t);
  }
  repairAura(u, rate, dt) {
    if (this.tickN % 5) return;
    const R = 8, k = rate * dt * 5;
    let did = false;
    this.near(u.x, u.z, R, (o) => { if (!o.dead && o !== u && !this.enemies(u.owner, o.owner) && !UNITS[o.type].inf && o.hp < o.maxHp && dist(o, u) < R) { o.hp = Math.min(o.maxHp, o.hp + k); did = true; } });
    for (const b of this.blds) if (!b.dead && !this.enemies(u.owner, b.owner) && b.hp < b.maxHp && this.distTo(u, b) < R) { b.hp = Math.min(b.maxHp, b.hp + k); did = true; }
    u.repairing = did;
  }

  // ---------- harvesting ----------
  tickHarvest(u, dt) {
    const d = UNITS[u.type], p = this.players[u.owner];
    if (u.hs === 'seek') {
      let best = -1, bd = 1e9;
      for (const w of this.wells) {
        if (w.amt <= 0) continue;
        let crowd = 0; for (const o of this.units) if (!o.dead && o !== u && o.hwell === w.id && o.hs !== 'seek') crowd++;
        const ref = this.nearestRefinery(u.owner, w);
        const dd = Math.hypot(w.x - u.x, w.z - u.z) + crowd * 22 + (ref ? this.distTo(w, ref) * 0.6 : 400);
        if (u.hwell === w.id && this.wells[w.id].amt > 0) { best = w.id; break; }
        if (dd < bd) { bd = dd; best = w.id; }
      }
      if (best < 0) { if (u.cargo > 0) u.hs = 'return'; else { u.order = { t: 'idle' }; u.manual = this.time + 30; } return; }
      u.hwell = best; u.hs = 'go'; u.path = null;
    }
    if (u.hs === 'go') {
      const w = this.wells[u.hwell];
      if (!w || w.amt <= 0) { u.hs = 'seek'; u.hwell = -1; return; }
      if (Math.hypot(w.x - u.x, w.z - u.z) < 4.5 || this.moveToward(u, w.x, w.z, dt)) { u.hs = 'pump'; u.path = null; }
      return;
    }
    if (u.hs === 'pump') {
      const w = this.wells[u.hwell];
      if (!w || w.amt <= 0) { u.hs = u.cargo > 0 ? 'return' : 'seek'; return; }
      const take = Math.min(ECON.harvestRate * dt, w.amt, ECON.capacity - u.cargo);
      w.amt -= take; u.cargo += take; u.pumping = true;
      if (w.amt <= 0) this.ev({ t: 'dry', well: w.id });
      if (u.cargo >= ECON.capacity - 0.01) { u.hs = 'return'; u.pumping = false; u.path = null; }
      return;
    }
    u.pumping = false;
    if (u.hs === 'return') {
      const r = this.nearestRefinery(u.owner, u);
      if (!r) { u.order = { t: 'idle' }; u.manual = this.time + 6; return; }
      u.hRef = r.id;
      const dock = { x: r.x, z: r.z + r.size * CELL / 2 + 1.6 };
      if (Math.hypot(dock.x - u.x, dock.z - u.z) < 3 || this.moveToward(u, dock.x, dock.z, dt)) { u.hs = 'unload'; u.hTimer = ECON.unload; u.path = null; }
      return;
    }
    if (u.hs === 'unload') {
      const r = this.get(u.hRef); if (!r) { u.hs = 'return'; return; }
      u.rot = this.turnTo(u.rot, -Math.PI / 2, 3 * dt);
      u.hTimer -= dt;
      if (u.hTimer <= 0) { const got = Math.round(u.cargo * p.income); p.water += got; p.stats.water += got; u.cargo = 0; u.hs = 'seek'; this.ev({ t: 'unload', id: u.id, owner: u.owner, amt: got }); }
    }
  }
  nearestRefinery(owner, pt) {
    let best = null, bd = 1e9;
    for (const b of this.blds) if (!b.dead && b.owner === owner && b.role === 'refinery' && b.rise >= 1) { const d = dist(b, pt); if (d < bd) { bd = d; best = b; } }
    return best;
  }

  // ---------- movement ----------
  turnTo(a, b, max) { const d = angDiff(a, b); return a + Math.max(-max, Math.min(max, d)); }
  // returns true when arrived
  moveToward(u, tx, tz, dt, chasing) {
    const d = UNITS[u.type];
    if (u.deployed && (d.ability === 'deploy' || d.ability === 'nest')) return false;
    const goalDist = Math.hypot(tx - u.x, tz - u.z);
    if (goalDist < (chasing ? 1 : 0.9 + d.radius * 0.3)) return true;
    if (!u.path || u.pathGoalX !== tx || u.pathGoalZ !== tz) {
      if (this.pathBudget <= 0 && u.path) { /* keep old */ } else {
        this.pathBudget--;
        const cells = this.path.find(this.cellOf(u.x, u.z), this.cellOf(tx, tz));
        if (!cells) { u.order = { t: 'idle' }; return true; }
        const sm = this.path.smooth(cells);
        u.path = sm.map(c => this.cellCenter(c)); u.pi = 1;
        const last = u.path[u.path.length - 1];
        if (this.path.isFree(this.cellOf(tx, tz))) { last.x = tx; last.z = tz; }
        u.pathGoalX = tx; u.pathGoalZ = tz; u.lastProg = this.time; u.bestD = 1e9;
      }
    }
    const path = u.path; if (!path) return true;
    if (u.pi >= path.length) { u.path = null; return true; }
    const wp = path[u.pi];
    const dx = wp.x - u.x, dz = wp.z - u.z, dd = Math.hypot(dx, dz);
    const last = u.pi === path.length - 1;
    // reach a waypoint early only if the way on to the next one is clear (a unit pushed off its line must not cut into a wall)
    if (dd < (last ? 0.6 : 1.6) && (last || dd < 0.5 || this.path.lineFree(this.cellOf(u.x, u.z), this.cellOf(path[u.pi + 1].x, path[u.pi + 1].z)))) { u.pi++; if (u.pi >= path.length) { u.path = null; return true; } return false; }
    const want = Math.atan2(dz, dx);
    const turnRate = d.inf ? 12 : d.hover ? 6 : 3.2;
    u.rot = this.turnTo(u.rot, want, turnRate * dt);
    const align = d.inf || d.hover ? 1 : Math.max(0, Math.cos(angDiff(u.rot, want)));
    const sp = this.speedOf(u) * (0.25 + 0.75 * align) * dt;
    const mx = d.hover || d.inf ? dx / dd : Math.cos(u.rot), mz = d.hover || d.inf ? dz / dd : Math.sin(u.rot);
    const step = Math.min(sp, dd);
    this.tryMove(u, mx * step, mz * step);
    u.moving = true;
    // stuck detection
    if (goalDist < u.bestD - 0.5) { u.bestD = goalDist; u.lastProg = this.time; }
    else if (this.time - u.lastProg > 2.5) { u.path = null; u.lastProg = this.time; u.bestD = 1e9; u.stuck++; if (u.stuck > 3 && goalDist < 8) { u.stuck = 0; return true; } }
    return false;
  }
  tryMove(u, mx, mz) {
    const nx = u.x + mx, nz = u.z + mz;
    if (this.path.isFree(this.cellOf(nx, nz))) { u.x = nx; u.z = nz; return true; }
    if (this.path.isFree(this.cellOf(nx, u.z))) { u.x = nx; return true; }
    if (this.path.isFree(this.cellOf(u.x, nz))) { u.z = nz; return true; }
    return false;
  }
  separate(dt) {
    for (const u of this.units) {
      if (u.dead) continue;
      const ru = UNITS[u.type].radius;
      this.near(u.x, u.z, 4, (o) => {
        if (o === u || o.dead || o.id < u.id) return;
        const ro = UNITS[o.type].radius, dx = o.x - u.x, dz = o.z - u.z, d2 = dx * dx + dz * dz, R = ru + ro;
        if (d2 >= R * R || d2 < 1e-6) { if (d2 < 1e-6) { o.x += 0.05; } return; }
        const dd = Math.sqrt(d2), push = (R - dd) * 0.5 * Math.min(1, dt * 12);
        const nx = dx / dd, nz = dz / dd;
        const wu = u.deployed ? 0 : (u.moving && !o.moving ? 0.3 : 1), wo = o.deployed ? 0 : (o.moving && !u.moving ? 0.3 : 1);
        const sum = wu + wo || 1;
        this.tryMove(u, -nx * push * 2 * wu / sum, -nz * push * 2 * wu / sum);
        this.tryMove(o, nx * push * 2 * wo / sum, nz * push * 2 * wo / sum);
      });
      // never stand inside a blocked cell
      const c = this.cellOf(u.x, u.z);
      if (!this.path.isFree(c)) { const c2 = this.path.nearestFree(c, 6); if (c2 >= 0) { const q = this.cellCenter(c2); u.x += (q.x - u.x) * 0.3; u.z += (q.z - u.z) * 0.3; } }
    }
  }

  // ---------- combat ----------
  aimAndFire(u, t, w, dt) {
    const d = UNITS[u.type];
    const want = Math.atan2(t.z - u.z, t.x - u.x);
    let aimed;
    if (d.turret) { const world = u.rot + u.tur; const nw = this.turnTo(world, want, 5 * dt); u.tur = angDiff(u.rot, nw); aimed = Math.abs(angDiff(nw, want)) < 0.15; }
    else { u.rot = this.turnTo(u.rot, want, (d.inf ? 10 : 4) * dt); aimed = Math.abs(angDiff(u.rot, want)) < 0.2; }
    if (aimed && u.cd <= 0) { u.cd = w.rof * (0.95 + this.rng() * 0.1); this.fire(u, t, w); }
  }
  fire(src, t, w) {
    src.fired = this.time;
    const sy = src.kind === 'b' ? 5 : (UNITS[src.type].inf ? 1.2 : 1.8);
    if (w.speed) {
      let tx = t.x, tz = t.z;
      if (w.type === 'explosive' && w.splash) { tx += (this.rng() - .5) * 2.5; tz += (this.rng() - .5) * 2.5; }
      const L = Math.hypot(tx - src.x, tz - src.z);
      this.projectiles.push({ x: src.x, z: src.z, sx: src.x, sz: src.z, tx, tz, target: t.id, w, owner: src.owner, t: 0, dur: Math.max(0.15, L / w.speed), src: src.id });
      this.ev({ t: 'shot', id: src.id, x: src.x, z: src.z, tx, tz, fx: w.fx, dur: Math.max(0.15, L / w.speed), y: sy, target: t.id, color: w.color });
    } else {
      const miss = t.kind === 'u' && UNITS[t.type].inf && this.rng() < 0.12;
      if (!miss) this.damage(t, w.dmg, w.type, src);
      this.ev({ t: 'shot', id: src.id, x: src.x, z: src.z, tx: t.x + (miss ? (this.rng() - .5) * 3 : 0), tz: t.z + (miss ? (this.rng() - .5) * 3 : 0), fx: w.fx, y: sy, target: t.id, color: w.color });
    }
  }
  tickProjectiles(dt) {
    const keep = [];
    for (const pr of this.projectiles) {
      pr.t += dt;
      if (pr.t < pr.dur) { keep.push(pr); continue; }
      const w = pr.w;
      if (w.splash) {
        this.near(pr.tx, pr.tz, w.splash + 2, (o) => { if (o.dead || !this.enemies(pr.owner, o.owner)) return; const d = Math.hypot(o.x - pr.tx, o.z - pr.tz); if (d < w.splash) this.damage(o, w.dmg * (1 - 0.6 * d / w.splash), w.type, this.get(pr.src) || { owner: pr.owner }); });
        for (const b of this.blds) if (!b.dead && this.enemies(pr.owner, b.owner) && this.distTo({ x: pr.tx, z: pr.tz }, b) < w.splash * 0.6) this.damage(b, w.dmg * 0.8, w.type, { owner: pr.owner });
      } else {
        const t = this.get(pr.target);
        if (t && this.distTo({ x: pr.tx, z: pr.tz }, t) < 3.5) this.damage(t, w.dmg, w.type, this.get(pr.src) || { owner: pr.owner });
      }
      this.ev({ t: 'impact', x: pr.tx, z: pr.tz, fx: w.fx, big: !!w.splash });
    }
    this.projectiles = keep;
  }
  damage(t, amt, type, src) {
    if (t.dead) return;
    let m = 1;
    if (type) {
      const cls = t.kind === 'b' ? 'bld' : UNITS[t.type].cls;
      m = DMG[type][cls];
      const fac = t.kind === 'b' ? t.faction : UNITS[t.type].f;
      if (type === 'water' && fac === 'halcyon') m *= WATER_VS_MACHINE;
      if (t.kind === 'u' && t.deployed && UNITS[t.type].ability === 'nest') m *= 0.6;
      for (const z of this.zones) if (z.k === 'shield' && z.team === this.players[t.owner].team && Math.hypot(t.x - z.x, t.z - z.z) < z.r) { m *= 0.75; break; }
    }
    t.hp -= amt * m;
    t.hitAt = this.time;
    if (src && src.owner !== undefined && src.owner !== t.owner) {
      t.lastAttacker = src.id || 0;
      // fight back if idle
      if (t.kind === 'u' && t.order.t === 'idle' && !t.target && src.kind && this.get(src.id)) t.target = src.id;
      const p = this.players[t.owner];
      if (this.time - p.lastAlert > 15 && (t.kind === 'b' || UNITS[t.type].harvester)) { p.lastAlert = this.time; this.ev({ t: 'alert', owner: t.owner, x: t.x, z: t.z }); }
    }
    if (t.hp <= 0) this.kill(t, src);
  }
  kill(e, src, sold) {
    if (e.dead) return;
    e.dead = true; e.deadAt = this.time; e.hp = 0;
    if (e.kind === 'b') { this.removeBuilding(e); this.updatePower(); }
    const p = this.players[e.owner];
    if (!(e.kind === 'b' && this.bdef(e).temp)) p.stats.lost++;
    if (src && src.owner !== undefined && this.players[src.owner] && src.owner !== e.owner) this.players[src.owner].stats.killed++;
    this.ev({ t: 'die', id: e.id, kind: e.kind, type: e.type, owner: e.owner, x: e.x, z: e.z, sold: !!sold, size: e.kind === 'b' ? e.size : (UNITS[e.type].inf ? 0 : 1) });
    if (this.onKill) this.onKill(e, src);
  }
  tickBuilding(b, dt) {
    const def = this.bdef(b), p = this.players[b.owner];
    if (b.rise < 1) { b.rise = Math.min(1, b.rise + dt / 1.6); if (b.rise >= 1 && !def.temp) { this.ev({ t: 'built', id: b.id, owner: b.owner, role: b.role }); this.updatePower(); } return; }
    if (def.temp && b.expires && this.time > b.expires) { this.kill(b, null, true); return; }
    if (b.repairing) {
      if (b.hp >= b.maxHp) b.repairing = false;
      else { const cost = (def.cost || 600) * ECON.repairRate * dt / 10; if (p.water >= cost) { p.water -= cost; b.hp = Math.min(b.maxHp, b.hp + b.maxHp * dt / 10); } }
    }
    if (def.weapon) {
      if (p.low || b.cutUntil > this.time) return;
      const w = WEAPONS[def.weapon];
      if (b.cd > 0) b.cd -= dt;
      b.scan -= dt;
      let t = b.target ? this.get(b.target) : null;
      if (t && this.distTo(b, t) > w.range) t = null;
      if (!t && b.scan <= 0) { b.scan = 0.4; t = this.findEnemy(b, w.range + 1, true); }
      b.target = t ? t.id : 0;
      if (t) {
        const want = Math.atan2(t.z - b.z, t.x - b.x); b.tur = this.turnTo(b.tur, want, 4 * dt);
        if (Math.abs(angDiff(b.tur, want)) < 0.15 && b.cd <= 0) { b.cd = w.rof; this.fire(b, t, w); }
      }
    }
  }

  // ---------- vision ----------
  updateVision(all) {
    const n = this.n;
    const teams = new Map();
    for (const p of this.players) { if (!teams.has(p.team)) teams.set(p.team, new Uint8Array(n * n)); }
    const stamp = (vis, x, z, r) => {
      const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), rc = Math.ceil(r / CELL), r2 = (r / CELL) * (r / CELL);
      for (let dz = -rc; dz <= rc; dz++) { const zz = cz + dz; if (zz < 0 || zz >= n) continue; for (let dx = -rc; dx <= rc; dx++) { const xx = cx + dx; if (xx < 0 || xx >= n) continue; if (dx * dx + dz * dz <= r2) vis[zz * n + xx] = 1; } }
    };
    for (const u of this.units) if (!u.dead) stamp(teams.get(this.players[u.owner].team), u.x, u.z, UNITS[u.type].sight + this.players[u.owner].sightBonus);
    for (const b of this.blds) if (!b.dead) stamp(teams.get(this.players[b.owner].team), b.x, b.z, this.bdef(b).sight + b.size);
    for (const z of this.zones) if (z.k === 'ping') stamp(teams.get(this.players[z.owner].team), z.x, z.z, z.r);
    for (const p of this.players) {
      const v = teams.get(p.team); p.vis.set(v);
      for (let i = 0; i < v.length; i++) if (v[i]) p.explored[i] = 1;
    }
  }
  visibleTo(pid, e) {
    if (!this.fogOn) return true;
    const p = this.players[pid]; if (!p) return true;
    if (!this.enemies(pid, e.owner)) return true;
    if (e.kind === 'b') {
      for (let z = e.cz; z < e.cz + e.size; z++) for (let x = e.cx; x < e.cx + e.size; x++) if (p.explored[z * this.n + x]) return true;
      return false;
    }
    return !!p.vis[this.cellOf(e.x, e.z)];
  }

  // ---------- defeat / victory ----------
  checkDefeat() {
    for (const p of this.players) {
      if (!p.alive || p.immortal) continue;
      const hasB = this.blds.some(b => !b.dead && b.owner === p.id && !this.bdef(b).temp);
      const hasU = this.units.some(u => !u.dead && u.owner === p.id);
      if (!hasB && !hasU) { p.alive = false; this.ev({ t: 'defeated', owner: p.id }); }
    }
    if (this.customVictory) return;
    const teams = new Set(this.players.filter(p => p.alive && !p.neutral).map(p => p.team));
    if (teams.size <= 1) { this.over = true; this.winnerTeam = teams.size ? [...teams][0] : -1; this.ev({ t: 'over', team: this.winnerTeam }); }
  }
  end(winnerTeam, reason) { if (this.over) return; this.over = true; this.winnerTeam = winnerTeam; this.ev({ t: 'over', team: winnerTeam, reason }); }

  // ---------- online snapshot ----------
  snapshot(forPid) {
    const U = [], B = [];
    for (const u of this.units) if (!u.dead) U.push([u.id, u.type, u.owner, +u.x.toFixed(2), +u.z.toFixed(2), +u.rot.toFixed(2), +u.tur.toFixed(2), Math.ceil(u.hp),
      (u.deployed ? 1 : 0) | (u.dep ? 2 : 0) | (u.moving ? 4 : 0) | (u.pumping ? 8 : 0) | (u.buff.hold > this.time ? 16 : 0) | (u.repairing ? 32 : 0) | (u.channel ? 64 : 0),
      u.cargo | 0, u.abCd > 0 ? +u.abCd.toFixed(1) : 0, u.target || 0, u.order.t, u.hs]);
    for (const b of this.blds) if (!b.dead) B.push([b.id, b.role, b.owner, b.cx, b.cz, Math.ceil(b.hp), +b.rise.toFixed(2), +b.tur.toFixed(2), b.cutUntil > this.time ? 1 : 0, b.repairing ? 1 : 0, b.faction, b.target || 0]);
    const me = this.players[forPid];
    return { t: 'snap', time: +this.time.toFixed(2), U, B, W: this.wells.map(w => Math.round(w.amt)),
      P: this.players.map(p => ({ water: Math.floor(p.water), pp: Math.round(p.powerProd), pu: Math.round(p.powerUse), alive: p.alive, low: p.low })),
      Q: { queues: me.queues, ready: me.ready }, Z: this.zones.map(z => [z.k, +z.x.toFixed(1), +z.z.toFixed(1), z.r, z.owner, +(z.until - this.time).toFixed(1)]),
      over: this.over, win: this.winnerTeam };
  }
}

// apply a host snapshot to a guest's copy of the game (no simulation on the guest)
export function applySnapshot(g, s) {
  g.time = s.time;
  const seen = new Set();
  for (const a of s.U) {
    const [id, type, owner, x, z, rot, tur, hp, fl, cargo, abCd, target, ot, hs] = a; seen.add(id);
    let u = g.ents.get(id);
    if (!u || u.kind !== 'u') { u = g.addUnit(owner, type, x, z, rot); g.ents.delete(u.id); u.id = id; g.ents.set(id, u); g.nextId = Math.max(g.nextId, id + 1); u.px = x; u.pz = z; u.prot = rot; }
    u.px = u.x; u.pz = u.z; u.prot = u.rot; u.ptur = u.tur;
    u.type = type; u.owner = owner; u.x = x; u.z = z; u.rot = rot; u.tur = tur; u.hp = hp; u.dead = false;
    u.deployed = !!(fl & 1); u.dep = fl & 2 ? 1 : 0; u.moving = !!(fl & 4); u.pumping = !!(fl & 8); u.buff.hold = fl & 16 ? g.time + 0.2 : 0; u.repairing = !!(fl & 32); u.channel = fl & 64 ? {} : null;
    u.cargo = cargo; u.abCd = abCd; u.target = target; u.order = { t: ot }; u.hs = hs;
  }
  for (const u of g.units) if (!seen.has(u.id) && !u.dead) { u.dead = true; u.deadAt = g.time; }
  g.units = g.units.filter(u => !u.dead);
  const seenB = new Set();
  for (const a of s.B) {
    const [id, role, owner, cx, cz, hp, rise, tur, cut, rep, faction, target] = a; seenB.add(id);
    let b = g.ents.get(id);
    if (!b || b.kind !== 'b') { b = g.addBuilding(owner, role, cx, cz, true); if (!b) continue; g.ents.delete(b.id); g.removeBuilding(b); b.id = id; g.ents.set(id, b); for (let z = cz; z < cz + b.size; z++) for (let x = cx; x < cx + b.size; x++) g.occ[z * g.n + x] = id; g.nextId = Math.max(g.nextId, id + 1); }
    b.owner = owner; b.hp = hp; b.rise = rise; b.tur = tur; b.cutUntil = cut ? g.time + 1 : 0; b.repairing = !!rep; b.target = target; b.dead = false;
  }
  for (const b of g.blds) if (!seenB.has(b.id) && !b.dead) { b.dead = true; b.deadAt = g.time; g.removeBuilding(b); }
  g.blds = g.blds.filter(b => !b.dead);
  s.W.forEach((a, i) => { if (g.wells[i]) g.wells[i].amt = a; });
  s.P.forEach((p, i) => { const q = g.players[i]; if (!q) return; q.water = p.water; q.powerProd = p.pp; q.powerUse = p.pu; q.alive = p.alive; q.low = p.low; });
  g.zones = s.Z.map(([k, x, z, r, owner, left]) => ({ k, x, z, r, owner, until: g.time + left, team: g.players[owner]?.team }));
  g.over = s.over; g.winnerTeam = s.win;
}
