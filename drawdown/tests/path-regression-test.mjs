// Regression: a unit pushed slightly off its path next to a wall used to skip its corrective
// waypoint and push into the wall forever (found in Old Pump Canyon, mission U5a).
import { Game } from '../src/sim.js';
import { MISSIONS, missionSetup } from '../src/campaign.js';

// Arrange: the exact spot and order from the bug report, no enemies around
const s = missionSetup(MISSIONS.U5a, {});
const g = new Game(s.map, { players: [{ faction: 'union', startKit: false }, { faction: 'halcyon', startKit: false }], seed: 1, fog: false });
g.players[0].immortal = g.players[1].immortal = true; // keep the game running with nobody else on the map
const u = g.addUnit(0, 'pipefitter', 123.86, 175.45);
const x0 = u.x, z0 = u.z;

// Act: order it east along the canyon and run 20 seconds
g.cmd({ p: 0, t: 'amove', ids: [u.id], x: 235.52, z: 128 });
for (let i = 0; i < 20 * 20; i++) { g.step(); g.events.length = 0; }

// Assert: it made real progress (it walks about 3.8 m/s)
const moved = Math.hypot(u.x - x0, u.z - z0);
console.log(`unit moved ${moved.toFixed(1)} m in 20 s`);
if (moved < 30) { console.log('FAIL: unit is stuck against the wall'); process.exit(1); }
console.log('ok: unit walks around the corner');
