// Caper Crew rules test. Checks the gem puzzle on thousands of seeds, the
// door / laser / vent gating (with control cases), each gadget, the gem
// camera, fake gems, guards, the van win, and plays many whole heists with
// a simulated player that swaps between the three kids.
// Usage: node tests/logic-test.mjs
import { readFileSync } from 'node:fs';
import { Heist, makeGems, candidates } from '../src/crew.js';
import {
  DOORS, CLUE_SPOTS, TERMINAL, VENTS, VAN, SPAWNS, GEM_SPOTS, findPath, free, sees, resetWorld, setDoor, setLasers, rng,
} from '../src/world.js';
import * as P from '../src/progress.js';
import { bot } from './bot.mjs';

let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { if (ok) pass++; else { fail++; console.log('FAIL', name, extra); } };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// ---------- 1. The gem puzzle ----------
{
  let unique = 0, allNeeded = 0, noGiveaway = 0, trueForReal = 0, distinct = 0;
  const N = 3000;
  for (let s = 1; s <= N; s++) {
    // Arrange
    const g = makeGems(rng(s));
    // Act
    const all = candidates(g.gems, g.clues, [true, true, true]);
    // Assert
    if (all.length === 1 && all[0] === g.real) unique++;
    if ([0, 1, 2].every((i) => candidates(g.gems, g.clues, [0, 1, 2].map((j) => j !== i)).length > 1)) allNeeded++;
    if ([0, 1, 2].every((i) => candidates(g.gems, g.clues, [0, 1, 2].map((j) => j === i)).length > 1)) noGiveaway++;
    if (g.clues.every((c) => c.test(g.gems[g.real]))) trueForReal++;
    if (new Set(g.gems.map((x) => x.color.id)).size === 4 && new Set(g.gems.map((x) => x.stand.id)).size === 4) distinct++;
  }
  check('three clues always leave exactly the real gem', unique === N, `${unique}/${N}`);
  check('every clue is needed (drop any one and 2+ gems fit)', allNeeded === N, `${allNeeded}/${N}`);
  check('no single clue gives the answer away', noGiveaway === N, `${noGiveaway}/${N}`);
  check('every clue is true about the real gem', trueForReal === N);
  check('four different colours and four different stands each heist', distinct === N);
  const reals = new Set(); for (let s = 1; s < 200; s++) reals.add(makeGems(rng(s)).real);
  check('the real gem can be on any of the four stands', reals.size === 4);
}

// ---------- 2. Gating: what each kid can reach (soft-lock check) ----------
{
  resetWorld();
  const van = SPAWNS[0];
  const reach = (p) => !!findPath(van.x, van.z, p.x, p.z);
  const art = CLUE_SPOTS[1], vault = CLUE_SPOTS[0], dino = CLUE_SPOTS[2];
  check('locked: the gems are out of reach at the start', !reach(GEM_SPOTS[0]));
  check('locked: the Vault clue is out of reach at the start', !reach(vault));
  check('locked: the Security computer is out of reach at the start', !reach(TERMINAL));
  check('lasers: the Dino Hall is out of reach at the start', !reach(dino));
  check('control: every door spot is reachable at the start', DOORS.every((d) => reach(d.spot)));
  check('control: the Lobby vent is reachable at the start', reach(VENTS[2]));
  setDoor('security', true);
  check('Security door open: the computer is reachable', reach(TERMINAL));
  check('Security door open: Dino Hall still blocked by lasers', !reach(dino));
  setLasers(false);
  check('lasers off: Dino Hall is reachable', reach(dino));
  setDoor('vault', true); setDoor('gallery', true);
  check('vault open: its clue is reachable', reach(vault));
  check('gallery open: all four gems are reachable', GEM_SPOTS.every(reach));
  check('the Art Wing is never reachable on foot (only Mini\'s vent)', !reach(art));
  check('from the Art Wing vent, the Art clue is reachable', !!findPath(VENTS[3].x, VENTS[3].z, art.x, art.z));
  check('vent spots stand on open floor', VENTS.every((v) => free(v.x, v.z)));
  check('clue, computer and spawn spots stand on open floor', [...CLUE_SPOTS, TERMINAL, ...SPAWNS].every((p) => free(p.x, p.z)));
  // closed doors block a guard's sight; open doors do not
  resetWorld();
  const outside = { x: 9.5, z: 16.5 }, inside = { x: 9.5, z: 12.5 };
  check('a closed door blocks sight', !sees(outside.x, outside.z, inside.x, inside.z));
  setDoor('gallery', true);
  check('control: an open door lets guards see through', sees(outside.x, outside.z, inside.x, inside.z));
  resetWorld();
}

// ---------- 3. Gadgets: only the right kid can use each one ----------
{
  const h = new Heist({ seed: 11 });
  h.switchTo(1);
  check('Byte cannot pick a lock', h.unlock('security') === false && !h.doors.security);
  h.switchTo(2);
  check('Mini cannot pick a lock', h.unlock('security') === false);
  h.switchTo(0);
  check('Pip picks the Security lock', h.unlock('security') === true && h.doors.security);
  check('Pip cannot hack', h.hack() === false && h.lasersOn);
  check('Pip cannot crawl through vents', h.crawl('lobby') === false);
  h.switchTo(1);
  check('Byte hacks: lasers and camera go off', h.hack() === true && !h.lasersOn && !h.cameraOn);
  h.switchTo(2);
  const m = h.player;
  check('Mini crawls from the Lobby vent to the Art Wing vent', h.crawl('lobby') && dist(m, VENTS[3]) < 0.01);
  check('all three gadgets counted as used', h.gadgetsUsed.size === 3);
  check('switching is counted', h.stats.swaps === 5);
  check('switching to the same kid does nothing', h.switchTo(2) === false);
  // the action button says who can do it
  const h2 = new Heist({ seed: 12 });
  const pip = h2.player; pip.x = DOORS[2].spot.x; pip.z = DOORS[2].spot.z;
  check('at a locked door, Pip sees "you can do this"', h2.nearby()?.kind === 'lock' && h2.nearby().ok === true);
  h2.switchTo(1); h2.player.x = pip.x; h2.player.z = pip.z;
  check('at a locked door, Byte is told someone else can', h2.nearby()?.kind === 'lock' && h2.nearby().ok === false);
}

// ---------- 4. Gems: camera, fakes, the real one ----------
{
  const h = new Heist({ seed: 21 });
  h.unlock('gallery');
  const p = h.player;
  Object.assign(p, { x: GEM_SPOTS[0].x, z: GEM_SPOTS[0].z });
  check('grabbing with the camera on sends the kid back to the van', h.grab(h.realGem) === 'camera' && dist(p, SPAWNS[0]) < 0.01 && !p.carrying);
  check('the camera catch is counted', h.stats.caught === 1);
  h.cameraOn = false;
  const fake = [0, 1, 2, 3].find((i) => i !== h.realGem);
  check('a fake gem is candy: it vanishes and the guards go on alert', h.grab(fake) === 'fake' && h.gems[fake].gone && h.alertT > 0);
  check('a fake grab is counted', h.stats.wrongGrabs === 1);
  check('the real gem is carried', h.grab(h.realGem) === 'real' && p.carrying && h.carrier === p);
  check('nobody can grab a second gem while carrying one', h.grab([0, 1, 2, 3].find((i) => i !== h.realGem && !h.gems[i].gone)) === null);
  h.catchKid(p, 'guard');
  check('a caught carrier drops the gem back on its stand', !p.carrying && !h.gems[h.realGem].gone && !h.carrier);
  check('the alert wears off', (() => { h.update(13); return h.alertT === 0; })());
}

// ---------- 5. The van: the gem plus all three kids ----------
{
  const h = new Heist({ seed: 31 });
  h.guards.length = 0; // no guards for this check
  h.chars[0].carrying = true;
  h.chars.forEach((c) => { c.x = VAN.x + 0.5; c.z = VAN.z + 1.5; });
  h.chars[2].x = 30; h.chars[2].z = 25;
  h.update(0.1);
  check('two kids at the van with the gem is not a win yet', h.phase === 'play');
  h.chars[2].x = VAN.x; h.chars[2].z = VAN.z + 2;
  h.update(0.1);
  check('all three at the van with the gem wins', h.phase === 'over' && h.result.crewWins);
  const h2 = new Heist({ seed: 32 });
  h2.guards.length = 0;
  h2.update(0.1);
  check('control: all three at the van without the gem is not a win', h2.phase === 'play');
  check('stars: 3 for no catches and no fakes', h.result.stars === 3);
}

// ---------- 6. Guards: hiding on Easy, spotted on Tricky ----------
{
  for (const [diff, expect] of [['easy', false], ['normal', true]]) {
    const h = new Heist({ seed: 41, difficulty: diff });
    const g = h.guards[0];
    g.x = 12; g.z = 16.5; g.heading = Math.PI / 2; // facing east down the hall
    const waiting = h.chars[1];
    waiting.x = 15; waiting.z = 16.5; waiting.moving = false;
    h.chars[0].x = SPAWNS[0].x; h.chars[0].z = SPAWNS[0].z;
    check(`${diff}: a crewmate standing still in the light is ${expect ? 'spotted' : 'hidden'}`, h.spots(g, waiting) === expect);
    const me = h.player; me.x = 15; me.z = 16.5;
    check(`${diff}: the kid you control is spotted in the light`, h.spots(g, me) === true);
    me.x = 9; // behind the guard
    check(`${diff}: a kid behind a guard is not seen`, h.spots(g, me) === false);
  }
}

// ---------- 7. Whole heists with a simulated player (tests/bot.mjs) ----------
{
  const catchesBy = {};
  for (const diff of ['easy', 'normal']) {
    let wins = 0, times = [], caught = 0, walls = 0, firstTry = 0;
    const N = 60;
    for (let s = 1; s <= N; s++) {
      // Arrange
      const h = new Heist({ seed: 1000 + s, difficulty: diff });
      const think = bot(h);
      // Act
      for (let i = 0; i < 30 * 900 && h.phase === 'play'; i++) {
        h.update(1 / 30, think());
        for (const c of h.chars) if (!free(c.x, c.z, 0.2)) walls++;
      }
      // Assert (collected)
      if (h.phase === 'over') { wins++; times.push(h.t); if (!h.result.wrongGrabs) firstTry++; }
      caught += h.stats.caught;
    }
    times.sort((a, b) => a - b);
    console.log(`${diff}: ${wins}/${N} heists finished, median ${times.length ? times[times.length >> 1].toFixed(0) : '-'} s, ${caught} catches`);
    check(`${diff}: the simulated player finishes every heist`, wins === N, `${wins}/${N}`);
    check(`${diff}: reading all three clues means the first grab is real`, firstTry === wins);
    check(`${diff}: no kid ever stands inside a wall`, walls === 0, String(walls));
    catchesBy[diff] = caught;
  }
  check('Easy guards catch the crew less often than Tricky ones', catchesBy.easy < catchesBy.normal, JSON.stringify(catchesBy));
}

// ---------- 8. The same seed replays the same heist ----------
{
  const a = new Heist({ seed: 77 }), b = new Heist({ seed: 77 });
  const ta = bot(a), tb = bot(b);
  for (let i = 0; i < 30 * 120; i++) { a.update(1 / 30, ta()); b.update(1 / 30, tb()); }
  check('same seed: same gems, same clues, same positions', a.realGem === b.realGem && a.clues.map((c) => c.text).join() === b.clues.map((c) => c.text).join() && a.chars.every((c, i) => c.x === b.chars[i].x && c.z === b.chars[i].z));
}

// ---------- 9. Progress ----------
{
  const h = new Heist({ seed: 5 });
  h.found = [true, true, false]; h.gadgetsUsed = new Set(['lock', 'hack']);
  h.result = { crewWins: true, wrongGrabs: 0, caught: 1 };
  const r = P.roundXp(h);
  check('XP: play + 2 clues + 2 gadgets + escape + first try (no "nobody caught" with a catch)', r.total === P.XP.play + 2 * P.XP.clue + 2 * P.XP.gadget + P.XP.escape + P.XP.firstTry, String(r.total));
  check('levels: 0 XP is level 1', P.levelFromXp(0).level === 1);
  check('levels: 80 XP is level 2', P.levelFromXp(80).level === 2);
  check('unlocks: level 7 opens every colour and hat', P.unlockedAt(7).colors.length === 8 && P.unlockedAt(7).hats.length === 6);
  const bad = { getItem: () => '{not json', setItem() {} };
  check('a damaged save loads as a fresh one', P.load(bad).xp === 0);
}

// ---------- 10. The page and manifest match the new game ----------
{
  const man = JSON.parse(readFileSync(new URL('../opengame.json', import.meta.url)));
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
  const crew = readFileSync(new URL('../src/crew.js', import.meta.url), 'utf8');
  const used = [...main.matchAll(/achieve\('([a-z_]+)'\)/g)].map((m) => m[1]);
  check('every achievement the game unlocks is in the manifest', used.every((id) => man.achievements.some((a) => a.id === id)), used.join());
  check('every manifest achievement can be unlocked', man.achievements.every((a) => used.includes(a.id)));
  check('manifest description is 40-500 characters', man.description.length >= 40 && man.description.length <= 500);
  check('manifest controls are allowed values', man.controls.every((c) => ['keyboard', 'mouse', 'gamepad'].includes(c)));
  // the redesign removed the traitor, meetings and voting everywhere players can see
  for (const [name, text] of [['index.html', html], ['main.js', main], ['crew.js', crew], ['opengame.json', JSON.stringify(man)]]) {
    check(`${name}: no Mole, meeting or vote left`, !/\bMole\b|\bmeeting|\bvote/i.test(text), (text.match(/.{20}(\bMole\b|\bmeeting|\bvote).{20}/i) || [''])[0]);
  }
  check('no outside URLs in the game code', !/https?:\/\//.test(main + crew));
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
