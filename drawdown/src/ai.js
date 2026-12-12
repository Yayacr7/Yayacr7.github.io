// DRAWDOWN — computer opponents. They play by the same rules as you: same costs, same build times, no free water.
// Hard plays faster and smarter, it does not cheat. (Missions can give a side a head start; the briefing says so.)
import { CELL, UNITS, BUILDINGS, FACTIONS, ABILITIES, WEAPONS } from './data.js';

const LEVELS = {
  easy:   { think: 2.0, attackAt: 7, grow: 1, maxRef: 2, maxFac: 1, towers: 1, techAt: 600, micro: 0.2, firstAttack: 330 },
  normal: { think: 1.0, attackAt: 9, grow: 2, maxRef: 3, maxFac: 1, towers: 2, techAt: 300, micro: 0.6, firstAttack: 240 },
  hard:   { think: 0.5, attackAt: 10, grow: 3, maxRef: 3, maxFac: 2, towers: 3, techAt: 200, micro: 1.0, firstAttack: 200 },
};

export class AI {
  constructor(game, pid, level = 'normal', opts = {}) {
    this.g = game; this.pid = pid; this.L = LEVELS[level] || LEVELS.normal; this.level = level;
    this.opts = { build: true, attack: true, ...opts };
    this.t = 0; this.wave = 0; this.lastAttack = 0; this.attacking = false; this.target = null;
    this.rng = game.rng;
  }
  get p() { return this.g.players[this.pid]; }
  tick(dt) {
    const g = this.g, p = this.p; if (!p.alive || g.over) return;
    this.t -= dt;
    this.microTick(dt);
    if (this.t > 0) return;
    this.t = this.L.think;
    if (this.opts.build && !p.noBuild) { this.economy(); this.placeReady(); }
    this.army();
    this.support();
    this.harvesters();
  }
  // unarmed helpers (Pallet, Menders) trail the army on the side nearest home, so they repair instead of leading the charge
  support() {
    const g = this.g, helpers = this.mine(u => !UNITS[u.type].weapon && !UNITS[u.type].harvester);
    if (!helpers.length) return;
    const army = this.mine(u => UNITS[u.type].weapon && !UNITS[u.type].harvester && !u.deployed);
    const base = this.base();
    if (!army.length) { const ids = helpers.filter(u => Math.hypot(u.x - base.x, u.z - base.z) > 14).map(u => u.id); if (ids.length) g.cmd({ p: this.pid, t: 'move', ids, x: base.x, z: base.z }); return; }
    let cx = 0, cz = 0; for (const u of army) { cx += u.x; cz += u.z; } cx /= army.length; cz /= army.length;
    const dx = base.x - cx, dz = base.z - cz, d = Math.hypot(dx, dz) || 1, back = Math.min(8, d);
    const tx = cx + dx / d * back, tz = cz + dz / d * back;
    const ids = helpers.filter(u => Math.hypot(u.x - tx, u.z - tz) > 6).map(u => u.id);
    if (ids.length) g.cmd({ p: this.pid, t: 'move', ids, x: tx, z: tz });
  }
  mine(fn) { return this.g.units.filter(u => !u.dead && u.owner === this.pid && (!fn || fn(u))); }
  myB(role) { return this.g.blds.filter(b => !b.dead && b.owner === this.pid && (!role || b.role === role)); }
  base() { const hq = this.myB('hq')[0] || this.myB()[0]; return hq || this.p.start || { x: this.g.S / 2, z: this.g.S / 2 }; }

  economy() {
    const g = this.g, p = this.p, L = this.L, B = (r) => this.myB(r).length + (p.ready?.role === r ? 1 : 0) + (p.queues.struct[0]?.type === r ? 1 : 0);
    if (p.queues.struct.length || p.ready) return;
    const margin = p.powerProd - p.powerUse;
    const want = [];
    const minutes = g.time / 60;
    if (margin < 15 || (B('power') < 1)) want.push('power');
    else if (B('refinery') < 1) want.push('refinery');
    else if (B('barracks') < 1) want.push('barracks');
    else if (B('factory') < 1) want.push('factory');
    else if (B('refinery') < Math.min(L.maxRef, 1 + Math.floor(minutes / 3))) want.push('refinery');
    else if (B('tower') < Math.min(L.towers, Math.floor(minutes / 2))) want.push('tower');
    else if (B('tech') < 1 && g.time > L.techAt) want.push('tech');
    else if (B('factory') < L.maxFac && minutes > 6) want.push('factory');
    else if (B('barracks') < 2 && minutes > 8 && this.level !== 'easy') want.push('barracks');
    for (const r of want) {
      const def = BUILDINGS[p.faction][r];
      if (g.canBuild(this.pid, r) && p.water >= Math.min(def.cost, 300)) { g.cmd({ p: this.pid, t: 'queue', kind: 'struct', type: r }); return; }
    }
  }
  placeReady() {
    const g = this.g, p = this.p; if (!p.ready) return;
    const role = p.ready.role, s = BUILDINGS[p.faction][role].size, base = this.base();
    const enemy = this.enemyBase();
    let dirx = 0, dirz = 0; if (enemy) { const l = Math.hypot(enemy.x - base.x, enemy.z - base.z) || 1; dirx = (enemy.x - base.x) / l; dirz = (enemy.z - base.z) / l; }
    let best = null, bd = 1e9;
    for (let i = 0; i < 160; i++) {
      const a = this.rng() * Math.PI * 2, r = 8 + this.rng() * 22;
      let x = base.x + Math.cos(a) * r, z = base.z + Math.sin(a) * r;
      if (role === 'tower' && enemy) { x = base.x + dirx * (18 + this.rng() * 8) + (this.rng() - .5) * 20; z = base.z + dirz * (18 + this.rng() * 8) + (this.rng() - .5) * 20; }
      const cx = Math.round(x / CELL - s / 2), cz = Math.round(z / CELL - s / 2);
      if (!g.placeOk(this.pid, role, cx, cz)) continue;
      // keep a gap between buildings so units can pass
      let crowd = false;
      for (let zz = cz - 1; zz <= cz + s && !crowd; zz++) for (let xx = cx - 1; xx <= cx + s; xx++) { if (zz < 0 || xx < 0 || zz >= g.n || xx >= g.n) continue; if (g.occ[zz * g.n + xx]) { crowd = true; break; } }
      if (crowd) continue;
      let score = Math.hypot(x - base.x, z - base.z);
      if (role === 'refinery') { let wd = 1e9; for (const w of g.wells) if (w.amt > 0) wd = Math.min(wd, Math.hypot(w.x - x, w.z - z)); score = wd; }
      if (score < bd) { bd = score; best = { cx, cz }; }
    }
    if (best) g.cmd({ p: this.pid, t: 'place', role, cx: best.cx, cz: best.cz });
  }
  enemyBase() {
    const g = this.g; let best = null, bd = 1e9; const me = this.base();
    for (const b of g.blds) if (!b.dead && g.enemies(this.pid, b.owner) && !g.bdef(b).temp && !g.players[b.owner].neutral) { const d = Math.hypot(b.x - me.x, b.z - me.z) + (b.role === 'hq' ? -10 : 0); if (d < bd) { bd = d; best = b; } }
    if (!best) for (const u of g.units) if (!u.dead && g.enemies(this.pid, u.owner)) { const d = Math.hypot(u.x - me.x, u.z - me.z); if (d < bd) { bd = d; best = u; } }
    return best;
  }
  harvesters() {
    const g = this.g, p = this.p, f = FACTIONS[p.faction];
    const refs = this.myB('refinery').length; if (!refs || !this.opts.build) return;
    const hv = this.mine(u => UNITS[u.type].harvester).length + p.queues.veh.filter(q => UNITS[q.type].harvester).length;
    const wellsLeft = g.wells.filter(w => w.amt > 0).length;
    if (hv < Math.min(refs * 2, wellsLeft + 1) && (p.water > 1100 || hv === 0) && g.canTrain(this.pid, f.harvester)) g.cmd({ p: this.pid, t: 'queue', kind: 'veh', type: f.harvester });
  }
  army() {
    const g = this.g, p = this.p, f = FACTIONS[p.faction], L = this.L;
    // no harvester left: save every drop for a new one before buying more army
    const broke = this.myB('refinery').length && g.wells.some(w => w.amt > 0) && !this.mine(u => UNITS[u.type].harvester).length && !p.queues.veh.some(q => UNITS[q.type].harvester) && g.canTrain(this.pid, f.harvester);
    if (this.opts.build && !broke) {
      // keep queues going
      const inf = f.units.filter(t => UNITS[t].inf), veh = f.units.filter(t => !UNITS[t].inf && !UNITS[t].harvester);
      if (p.queues.inf.length < 2 && g.has(this.pid, 'barracks') && p.water > 150) {
        const t = this.rng() < 0.6 ? inf[0] : inf[1];
        if (g.canTrain(this.pid, t)) g.cmd({ p: this.pid, t: 'queue', kind: 'inf', type: t });
      }
      if (p.queues.veh.length < 2 && g.has(this.pid, 'factory') && p.water > 500) {
        const opts = veh.filter(t => g.canTrain(this.pid, t) && (!UNITS[t].hero || this.level !== 'easy'));
        const weights = opts.map(t => UNITS[t].hero ? 0.4 : t === 'mender' ? 0.5 : (t === 'buggy' || t === 'drone') ? 0.6 : (UNITS[t].ability === 'deploy' ? 0.8 : 1.6));
        let r = this.rng() * weights.reduce((a, b) => a + b, 0), pick = opts[0];
        for (let i = 0; i < opts.length; i++) { r -= weights[i]; if (r <= 0) { pick = opts[i]; break; } }
        if (pick) g.cmd({ p: this.pid, t: 'queue', kind: 'veh', type: pick });
      }
    }
    const army = this.mine(u => !UNITS[u.type].harvester && UNITS[u.type].weapon);
    const base = this.base();
    // defend: enemies near our buildings
    let threat = null;
    for (const u of g.units) {
      if (u.dead || !g.enemies(this.pid, u.owner)) continue;
      for (const b of this.myB()) if (Math.hypot(u.x - b.x, u.z - b.z) < 26) { threat = u; break; }
      if (threat) break;
    }
    if (threat) {
      const def = army.filter(u => u.order.t === 'idle' || (u.order.t === 'amove' && Math.hypot(u.x - base.x, u.z - base.z) < 45));
      // a mission garrison (no attacks) answers with the units near the alarm, so outposts are fought one at a time
      if (!this.opts.attack) for (let i = def.length - 1; i >= 0; i--) if (Math.hypot(def[i].x - threat.x, def[i].z - threat.z) > 40) def.splice(i, 1);
      const ids = def.filter(u => !u.deployed).map(u => u.id);
      if (ids.length) g.cmd({ p: this.pid, t: 'amove', ids, x: threat.x, z: threat.z });
      return;
    }
    if (!this.opts.attack) return;
    const need = (this.opts.attackAt ?? L.attackAt) + this.wave * L.grow;
    const idle = army.filter(u => u.order.t === 'idle');
    if (this.attacking) {
      const busy = army.filter(u => u.order.t !== 'idle').length;
      if (busy < 2 || g.time - this.lastAttack > 150) { this.attacking = false; }
      else if (g.time - this.lastAttack > 6 && idle.length) {
        const tgt = this.enemyBase(); if (tgt) g.cmd({ p: this.pid, t: 'amove', ids: idle.map(u => u.id), x: tgt.x, z: tgt.z });
      }
      return;
    }
    if (army.length >= need && g.time > L.firstAttack * (this.opts.firstAttackMul || 1)) {
      const tgt = this.enemyBase(); if (!tgt) return;
      this.attacking = true; this.wave++; this.lastAttack = g.time;
      for (const u of army) if (u.deployed) g.cmd({ p: this.pid, t: 'ability', ids: [u.id] });
      g.cmd({ p: this.pid, t: 'amove', ids: army.map(u => u.id), x: tgt.x, z: tgt.z });
    } else if (idle.length) {
      // gather in front of base
      const e = this.enemyBase();
      if (e) {
        const l = Math.hypot(e.x - base.x, e.z - base.z) || 1, gx = base.x + (e.x - base.x) / l * 22, gz = base.z + (e.z - base.z) / l * 22;
        const far = idle.filter(u => Math.hypot(u.x - gx, u.z - gz) > 14);
        if (far.length) g.cmd({ p: this.pid, t: 'move', ids: far.map(u => u.id), x: gx, z: gz });
      }
    }
  }
  // abilities and artillery handling, a little each tick
  microTick(dt) {
    const g = this.g, T = g.time;
    if (this.rng() > this.L.micro * 0.25) return;
    for (const u of this.mine()) {
      const d = UNITS[u.type]; if (!d.ability || u.abCd > 0) continue;
      const A = ABILITIES[d.ability];
      const e = g.findEnemy(u, (A.range || 12) + 2, true);
      switch (d.ability) {
        case 'deploy': {
          const t = g.findEnemy(u, WEAPONS[d.weapon].range, false);
          if (t && !u.deployed && !u.dep && u.order.t !== 'move' && g.distTo(u, t) > (WEAPONS[d.weapon].min || 0)) g.cmd({ p: this.pid, t: 'ability', ids: [u.id] });
          break;
        }
        case 'nest': { // dig in when an enemy is in range; any later move or attack-move order digs it out again
          const t = g.findEnemy(u, WEAPONS[d.weapon].range, false);
          if (t && !u.deployed && !u.dep && u.order.t !== 'move' && !u.channel) g.cmd({ p: this.pid, t: 'ability', ids: [u.id] });
          break;
        }
        case 'nitro': if (u.hp < u.maxHp * 0.4 && e) g.cmd({ p: this.pid, t: 'ability', ids: [u.id] }); break;
        case 'overclock': if (e && u.hp > u.maxHp * 0.5 && u.target) g.cmd({ p: this.pid, t: 'ability', ids: [u.id] }); break;
        case 'shield': if (e && u.target && !g.zones.some(z => z.k === 'shield' && z.owner === this.pid && Math.hypot(z.x - u.x, z.z - u.z) < z.r)) g.cmd({ p: this.pid, t: 'ability', ids: [u.id] }); break;
        case 'restore': { let hurt = 0; g.near(u.x, u.z, 8, (o) => { if (o.owner === this.pid && o.hp < o.maxHp * 0.6) hurt++; }); if (hurt >= 2) g.cmd({ p: this.pid, t: 'ability', ids: [u.id] }); break; }
        case 'hold': if (e && e.kind === 'u' && !UNITS[e.type].inf) g.cmd({ p: this.pid, t: 'ability', ids: [u.id], target: e.id }); break;
        case 'tos': if (e && e.kind === 'u' && !UNITS[e.type].hero && UNITS[e.type].cost >= 700) g.cmd({ p: this.pid, t: 'ability', ids: [u.id], target: e.id }); break;
        case 'flood': if (e && e.kind === 'u') g.cmd({ p: this.pid, t: 'ability', ids: [u.id], x: e.x, z: e.z }); break;
        case 'cutline': { const b = g.findEnemy(u, 9, false); if (b && b.kind === 'b' && (b.role === 'tower' || b.role === 'power')) g.cmd({ p: this.pid, t: 'ability', ids: [u.id], target: b.id }); break; }
        case 'ping': break;
        case 'crates': break;
      }
    }
  }
}
