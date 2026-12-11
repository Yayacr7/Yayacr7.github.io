// Headless AI-vs-AI games on every map: checks that bases get built, water flows, fights happen and games end.
import { Game } from '../src/sim.js';
import { AI } from '../src/ai.js';
import { MAP_SPECS, builtinMap } from '../src/maps.js';
const only = process.argv[2];
const maxMin = +(process.argv[3] || 30);
let fails = 0;
for (const spec of MAP_SPECS) {
  if (only && spec.id !== only) continue;
  const m = builtinMap(spec.id);
  const np = spec.players;
  const players = []; for (let i = 0; i < np; i++) players.push({ faction: i % 2 ? 'halcyon' : 'union', ai: 'normal' });
  const g = new Game(m, { players, seed: 7 });
  const ais = players.map((p, i) => new AI(g, i, i % 2 ? 'hard' : 'normal'));
  const t0 = Date.now(); let maxB = 0, maxU = 0, ticks = 0;
  while (!g.over && g.time < maxMin * 60) { for (const a of ais) a.tick(1 / 20); g.step(); g.events.length = 0; ticks++; maxB = Math.max(maxB, g.blds.length); maxU = Math.max(maxU, g.units.length); }
  const ms = (Date.now() - t0) / ticks;
  const st = g.players.map(p => `${p.faction[0]}:${p.alive ? 'alive' : 'dead'} w${Math.round(p.water)} got${p.stats.water} b${p.stats.built} t${p.stats.trained} k${p.stats.killed}`).join(' | ');
  console.log(`${spec.id.padEnd(10)} ${(g.time / 60).toFixed(1)}min over=${g.over} win=${g.winnerTeam} maxB=${maxB} maxU=${maxU} ${ms.toFixed(2)}ms/tick\n   ${st}`);
  for (const p of g.players) if (p.stats.built < 4 || p.stats.water < 2000) { console.log('   FAIL: weak economy for', p.id); fails++; }
}
process.exit(fails ? 1 : 0);
