// A simulated player for the rules tests: it swaps between the kids, walks
// real paths with joystick-style input, uses each gadget and the follow
// command, reads the clues before grabbing, and (when careful) waits rather
// than step into a patrolling guard's light.
import { DOORS, CLUE_SPOTS, TERMINAL, VENTS, VAN, GEM_SPOTS, findPath } from '../src/world.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// The bot swaps kids, walks real paths with joystick input, uses each gadget
// and the follow command, and reads the clues before grabbing.
export function bot(h, careful = true) {
  let path = null, pi = 0, goal = null, step = 0, wait = 0;
  const go = (x, z, near = 0.6) => {
    const p = h.player;
    if (dist(p, { x, z }) < near) return true;
    if (!goal || goal.x !== x || goal.z !== z || !path || pi >= path.length || dist(path[Math.min(pi, path.length - 1)], p) > 3) {
      goal = { x, z }; path = findPath(p.x, p.z, x, z); pi = 0;
    }
    return false;
  };
  const steps = [
    () => { h.switchTo(0); return go(DOORS[2].spot.x, DOORS[2].spot.z) && h.unlock('security'); },
    () => { h.switchTo(1); return go(TERMINAL.x, TERMINAL.z) && h.hack(); },
    () => { h.switchTo(0); return go(DOORS[1].spot.x, DOORS[1].spot.z) && h.unlock('vault'); },
    () => go(CLUE_SPOTS[0].x, CLUE_SPOTS[0].z) && h.readClue(0),
    () => go(CLUE_SPOTS[2].x, CLUE_SPOTS[2].z) && h.readClue(2),
    () => { h.switchTo(2); if (dist(h.player, VENTS[3]) < 0.5 || dist(h.player, CLUE_SPOTS[1]) < 4) return true; return go(VENTS[2].x, VENTS[2].z, 0.5) && h.crawl('lobby'); },
    () => go(CLUE_SPOTS[1].x, CLUE_SPOTS[1].z) && h.readClue(1),
    () => go(VENTS[3].x, VENTS[3].z, 0.5) && h.crawl('art'),
    () => { h.switchTo(0); return go(DOORS[0].spot.x, DOORS[0].spot.z) && h.unlock('gallery'); },
    () => { const c = h.candidates[0]; return go(GEM_SPOTS[c].x, GEM_SPOTS[c].z, 0.5) && h.grab(c) === 'real'; },
    () => { if (!h.followOn) h.toggleFollow(); return go(VAN.x + 0.6, VAN.z + 1.2, 0.5); },
    () => { wait += 1 / 30; return false; },
  ];
  const think = () => {
    const p = h.player;
    // redo the grab or the clue steps if a guard caught someone holding the gem
    if (step >= 10 && !h.carrier) step = 9;
    if (steps[step]()) { step++; path = null; goal = null; return { mx: 0, mz: 0 }; }
    if (!path || pi >= path.length) return { mx: 0, mz: 0 };
    const w = path[pi];
    const dx = w.x - p.x, dz = w.z - p.z, d = Math.hypot(dx, dz);
    if (d < 0.25) { pi++; return { mx: 0, mz: 0 }; }
    // like a careful player: wait if stepping ahead would walk into a guard's light
    const chased = h.guards.some((g) => g.state === 'chase' && g.target === p.id);
    if (careful && !chased) {
      const threat = h.danger(p, 1.6);
      if (threat) {
        // back away from a guard that is about to see us
        const ax = p.x - threat.x, az = p.z - threat.z, ad = Math.hypot(ax, az) || 1;
        path = null;
        return { mx: ax / ad, mz: az / ad };
      }
      const ahead = { ...p, x: p.x + (dx / d) * 1.2, z: p.z + (dz / d) * 1.2, moving: true };
      if (h.guards.some((g) => g.state === 'patrol' && h.spots(g, ahead))) return { mx: 0, mz: 0 };
    }
    return { mx: dx / d, mz: dz / d };
  };
  think.step = () => step;
  return think;
}
