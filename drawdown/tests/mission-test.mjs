// Headless run of every campaign mission. The player side is played by the AI plus a simple
// script that walks tagged units to "reach" goals and sends the army to "hold" points.
// Checks: every tag the mission needs exists, nothing throws, objectives move, and each mission ends.
// Usage: node tests/mission-test.mjs [missionId] [maxMinutes]
import { Game } from '../src/sim.js';
import { AI } from '../src/ai.js';
import { UNITS } from '../src/data.js';
import { MISSIONS, LINKS, missionSetup, populate, MissionRun } from '../src/campaign.js';

const only = process.argv[2];
const maxMin = +(process.argv[3] || 25);
let fails = 0;
const fail = (id, msg) => { console.log('   FAIL', id + ':', msg); fails++; };

// flag sets to try: none, and every flag any mission can set (to exercise the campaign links)
const allFlags = {};
for (const def of Object.values(MISSIONS)) Object.assign(allFlags, def.flagsOnWin || {});
const flagSets = [{}, allFlags];

for (const [id, def] of Object.entries(MISSIONS)) {
  if (only && id !== only) continue;
  for (const flags of flagSets) {
    const label = id + (Object.keys(flags).length ? ' +flags' : '');
    let g, run, notes;
    try {
      const s = missionSetup(def, flags); notes = s.notes;
      g = new Game(s.map, { players: s.players, seed: 1000 + def.n * 17, fog: true });
      const tags = populate(g, s.d);
      for (const o of [...s.d.objectives, ...(s.d.lose || [])]) if (o.tag && !tags[o.tag]) fail(label, 'missing tag ' + o.tag);
      const ais = s.d.players.map((p, i) => i !== s.d.me && s.players[i].ai ? new AI(g, i, s.players[i].ai, p.ai || {}) : null).filter(Boolean);
      // the stand-in player: a hard AI with attacks on
      const escort = s.d.objectives.some(o => o.type === 'reach');
      const me = new AI(g, s.d.me, 'hard', { attack: !escort, build: !s.players[s.d.me].noBuild, attackAt: s.players[s.d.me].noBuild ? 3 : undefined });
      run = new MissionRun(g, def, s.d, tags, { say() {}, alert() {} });
      let ticks = 0, nextOrder = 0; const t0 = Date.now();
      while (!g.over && g.time < maxMin * 60) {
        me.tick(1 / 20); for (const a of ais) a.tick(1 / 20);
        if (g.time >= nextOrder) {
          nextOrder = g.time + 5;
          for (const o of run.objectives) {
            if (o.done) continue;
            if (o.type === 'reach') { // escort: the army leads, the hero follows behind it
              const e = run.tagEnt(o.tag); if (!e) continue;
              const army = g.units.filter(u => !u.dead && u.owner === s.d.me && u !== e && !UNITS[u.type].harvester);
              if (army.length) g.cmd({ p: s.d.me, t: 'amove', ids: army.map(u => u.id), x: o.u * g.S, z: o.v * g.S });
              const cx = army.length ? army.reduce((a, u) => a + u.x, 0) / army.length : o.u * g.S, cz = army.length ? army.reduce((a, u) => a + u.z, 0) / army.length : o.v * g.S;
              if (Math.hypot(cx - o.u * g.S, cz - o.v * g.S) < 25) g.cmd({ p: s.d.me, t: 'move', ids: [e.id], x: o.u * g.S, z: o.v * g.S }); // the AI keeps the hero behind the army until then
            }
            if (o.type === 'hold') { const ids = g.units.filter(u => !u.dead && u.owner === s.d.me && !UNITS[u.type].harvester).map(u => u.id); if (ids.length) g.cmd({ p: s.d.me, t: 'amove', ids, x: o.u * g.S, z: o.v * g.S }); }
          }
        }
        g.step(); run.tick(1 / 20); g.events.length = 0; ticks++;
        if (process.env.DBG && ticks % 400 === 0) { const mine = g.units.filter(u => !u.dead && u.owner === s.d.me); console.log('  t' + g.time.toFixed(0), mine.map(u => u.type[0] + Math.round(u.x) + ',' + Math.round(u.z) + u.order.t[0]).join(' ')); }
      }
      const ms = (Date.now() - t0) / Math.max(1, ticks);
      const obj = run.objectives.map(o => `${o.type}${o.done ? '✓' : '·'}`).join(' ');
      const res = run.result ? (run.result.win ? 'WON' : 'lost: ' + run.result.text) : 'no result';
      console.log(`${label.padEnd(10)} ${(g.time / 60).toFixed(1)}min ${res}  [${obj}] notes:${notes.length} ${ms.toFixed(2)}ms/tick`);
      if (!g.over) fail(label, 'did not end in ' + maxMin + ' minutes');
    } catch (e) { fail(label, e.stack); }
  }
}
// campaign links point to real missions
for (const l of LINKS) for (const k of Object.values(l)) if (typeof k === 'string' && /^[UH]\d/.test(k) && !MISSIONS[k]) fail('LINKS', 'unknown mission ' + k);
for (const [id, def] of Object.entries(MISSIONS)) for (const k of [def.next?.win, ...(def.next?.choice || []).map(c => c.id || c.to || c)].filter(Boolean)) if (!MISSIONS[k]) fail(id, 'next points to unknown ' + k);
console.log(fails ? fails + ' failure(s)' : 'all missions ran');
process.exit(fails ? 1 : 0);
