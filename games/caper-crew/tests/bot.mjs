// A simulated player for the rules tests: it swaps between the kids, walks
// real paths with joystick-style input, uses each gadget (and the Vault
// keypad on double-lock heists), talks to the suspects, reads the clues
// before grabbing, uses the follow command, and (when careful) backs away
// from or waits for a patrolling guard instead of stepping into its light.
import { DOORS, TERMINAL, VENTS, VAN, KEYPAD, S, findPath, sees, free } from '../src/world.js';
import { SUSPECT_SPOTS, DUCK } from '../src/levels.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// Like a person watching the light cones: keep a margin of 1.5 m past the real sight range.
function wary(h, g, c) {
  const dx = c.x - g.x, dz = c.z - g.z, d = Math.hypot(dx, dz);
  if (d > h.sight() + 1.5) return false;
  const ang = Math.atan2(dx, dz) - g.heading;
  return (Math.abs(Math.atan2(Math.sin(ang), Math.cos(ang))) < 0.9 || d < 2) && sees(g.x, g.z, c.x, c.z);
}
// Where a duck thrown this way would land (the same wall check as the game).
function landing(p, heading) {
  let x = p.x, z = p.z;
  for (let d = 0.25; d <= DUCK.range; d += 0.25) {
    const nx = p.x + Math.sin(heading) * d, nz = p.z + Math.cos(heading) * d;
    if (!free(nx, nz, 0.2)) break;
    x = nx; z = nz;
  }
  return { x, z };
}
function threatTo(h, c, secs) {
  for (const g of h.guards) {
    if ((g.state === 'investigate' || g.state === 'search') && wary(h, g, c)) return g;
    if (g.state !== 'patrol') continue;
    const w = g.route[g.wi];
    const wx = w.x - g.x, wz = w.z - g.z, wd = Math.hypot(wx, wz) || 1;
    for (let t = 0; t <= secs; t += 0.4) {
      const k = Math.min(wd, h.patrolSpeed() * t);
      if (wary(h, { x: g.x + (wx / wd) * k, z: g.z + (wz / wd) * k, heading: g.post ? h.postHeading(g, h.t + t) : wd > 0.2 ? Math.atan2(wx, wz) : g.heading }, c)) return g;
    }
  }
  return null;
}

// opts.gadgets: use the gadgets the heist brought (smoke when chased, the duck
// thrown over a guard that blocks the way); opts.greedy: detour for every loot piece.
export function bot(h, careful = true, opts = {}) {
  let path = null, pi = 0, goal = null, step = 0, waited = 0;
  const go = (x, z, near = 0.6) => {
    const p = h.player;
    if (dist(p, { x, z }) < near) return true;
    if (!goal || goal.x !== x || goal.z !== z || !path || pi >= path.length || dist(path[Math.min(pi, path.length - 1)], p) > 3) {
      goal = { x, z }; path = findPath(p.x, p.z, x, z); pi = 0;
    }
    return false;
  };
  const as = (i) => { if (h.active !== i) h.switchTo(i); return true; };
  const C = h.clueSpots, G = h.gemSpots;
  const steps = [
    () => as(0) && go(DOORS[2].spot.x, DOORS[2].spot.z) && h.unlock('security'),
    () => as(1) && go(TERMINAL.x, TERMINAL.z) && h.hack(),
    () => as(0) && go(DOORS[1].spot.x, DOORS[1].spot.z) && h.unlock('vault'),
    () => !h.level.vaultHack || (as(1) && go(KEYPAD.x, KEYPAD.z) && h.keypad()),
    () => as(0) && go(DOORS[0].spot.x, DOORS[0].spot.z) && h.unlock('gallery'),
    () => go(C[0].x, C[0].z) && h.readClue(0),
    () => go(C[2].x, C[2].z) && h.readClue(2),
    ...SUSPECT_SPOTS.map((s, i) => () => go(s.x, s.z + (s.z < 27 * S ? 1.0 : -1.0), 0.6) && h.talk(i)),
    () => { as(2); if (dist(h.player, VENTS[3]) < 0.5 || dist(h.player, C[1]) < 4) return true; return go(VENTS[2].x, VENTS[2].z, 1.1) && h.crawl('lobby'); },
    () => go(C[1].x, C[1].z) && h.readClue(1),
    () => go(VENTS[3].x, VENTS[3].z, 1.1) && h.crawl('art'),
    () => {
      if (!opts.greedy) return true;
      const left = h.loot.filter((l) => !l.gone && findPath(h.player.x, h.player.z, l.x, l.z));
      if (!left.length) return true;
      left.sort((a, b) => dist(a, h.player) - dist(b, h.player));
      go(left[0].x, left[0].z, 0.3);
      return false;
    },
    () => { as(0); const c = h.candidates[0]; return go(G[c].x, G[c].z, 0.5) && h.grab(c) === 'real'; },
    () => { if (!h.followOn) h.toggleFollow(); return go(VAN.x + 0.6, VAN.z + 1.2, 0.5); },
    () => false,
  ];
  const GRAB = steps.length - 3;
  const think = () => {
    const p = h.player;
    // go back for the gem if a guard caught whoever was carrying it
    if (step > GRAB && !h.carrier) step = GRAB;
    // like a person: a netted crewmate comes first, go and set them free
    const net = h.chars.find((c) => c.nabbed > 0 && c !== p);
    if (net) { go(net.x, net.z, 0.9); }
    else if (steps[step]()) { step++; path = null; goal = null; return { mx: 0, mz: 0 }; }
    // already in the goal's grid cell (an empty path): step straight to it
    if (path && !path.length && goal) path = [goal];
    if (!path || pi >= path.length) return { mx: 0, mz: 0 };
    // like a player holding the stick, steer straight on to the next point
    // instead of letting go at every corner of the path
    while (pi < path.length - 1 && Math.hypot(path[pi].x - p.x, path[pi].z - p.z) < 0.25) pi++;
    const w = path[pi];
    const dx = w.x - p.x, dz = w.z - p.z, d = Math.hypot(dx, dz);
    if (d < 0.25) { pi++; return { mx: 0, mz: 0 }; }
    // like a person seeing "?!": dash away from the guard that is staring at you
    const starer = h.guards.find((g) => g.state === 'notice' && g.target === p.id);
    if (starer) {
      const ax = p.x - starer.x, az = p.z - starer.z, al = Math.hypot(ax, az) || 1;
      if (opts.dash !== false) h.dash();
      path = null;
      return { mx: ax / al, mz: az / al };
    }
    const chased = h.guards.some((g) => g.state === 'chase' && g.target === p.id);
    // like a person: one cloud at a time, not both at once
    if (opts.gadgets && chased && h.uses.smoke > 0 && h.smokes.length === 0) h.useGadget('smoke');
    // and then, like a person, wait inside the cloud until no guard is hunting nearby
    if (opts.gadgets && h.smokes.some((m) => Math.hypot(m.x - p.x, m.z - p.z) < m.r - 0.6)
      && h.guards.some((g) => g.state === 'chase' && dist(g, p) < 9)) return { mx: 0, mz: 0 };
    if (careful && !chased) {
      const threat = threatTo(h, p, 1.6);
      if (threat && threat.state === 'patrol' && opts.gadgets && h.uses.duck > 0 && dist(threat, p) < 6.5) {
        // like a person aiming: throw it where the guard can hear it but far from
        // the rest of my route, so the guard walks off and stares away from me
        const route = path.slice(pi, pi + 10);
        let best = null, bs = -1;
        for (let k = 0; k < 16; k++) {
          const hd = (k / 16) * Math.PI * 2, l = landing(p, hd);
          if (dist(l, threat) > DUCK.hear - 1) continue;
          const sc = Math.min(dist(l, p), ...route.map((q) => dist(l, q)));
          if (sc > bs) { bs = sc; best = hd; }
        }
        if (best !== null && bs > 3) { p.heading = best; h.useGadget('duck'); }
      }
      if (threat) {
        const ax = p.x - threat.x, az = p.z - threat.z, ad = Math.hypot(ax, az) || 1;
        path = null;
        return { mx: ax / ad, mz: az / ad };
      }
      const ahead = { ...p, x: p.x + (dx / d) * 1.2, z: p.z + (dz / d) * 1.2, moving: true };
      // a person waits for the light to pass, but not for ever: after 6 s they make a run for it
      if (h.guards.some((g) => (g.state === 'patrol' || g.state === 'investigate' || g.state === 'search') && wary(h, g, ahead))) {
        waited += 1 / 30;
        if (waited < 6) return { mx: 0, mz: 0 };
        h.dash();
      } else waited = 0;
      // and never walk into the sweeping camera
      if (h.level.sweep && h.cameraOn && h.camSees(ahead)) return { mx: 0, mz: 0 };
    }
    return { mx: dx / d, mz: dz / d };
  };
  think.step = () => step;
  return think;
}
