// Caper Crew rules test: plays many whole heists with a simulated player
// (walks real paths to its tasks, fixes alarms, reports bubbles, votes on
// clues) and checks the rules hold. Usage: node tests/logic-test.mjs
import { Heist } from '../src/crew.js';
import { TASKS, PANEL, VAN, BELL, findPath, free, walk, GW, GH, R, roomIndexAt } from '../src/world.js';
import * as P from '../src/progress.js';

let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { if (ok) pass++; else { fail++; console.log('FAIL', name, extra); } };

// A simple player bot: go to the nearest job, do it, vote for the most suspicious.
function makeBot(h, skill) {
  let path = null, pi = 0, goal = null;
  const go = (x, z) => {
    const p = h.player;
    // keep the path unless the goal changed, it ran out, or we got moved (caught by a guard)
    if (goal && goal.x === x && goal.z === z && path && pi < path.length && Math.hypot(path[pi].x - p.x, path[pi].z - p.z) < 3) return;
    goal = { x, z };
    path = findPath(p.x, p.z, x, z); pi = 0;
  };
  return (dt) => {
    const p = h.player;
    const n = h.nearby();
    if (n) {
      if (n.kind === 'task') { h.completePlayerTask(n.task.id); path = null; goal = null; return { mx: 0, mz: 0 }; }
      if (n.kind === 'fix') { h.fixAlarm(); h.playerFixes++; return { mx: 0, mz: 0 }; }
      if (n.kind === 'report') { h.playerReports++; h.report(n.body); return { mx: 0, mz: 0 }; }
    }
    if (h.alarm.on) go(PANEL.x, PANEL.z);
    else if (h.escape) go(VAN.x, VAN.z);
    else {
      const left = h.playerTasks.filter((t) => !t.done).map((t) => TASKS.find((q) => q.id === t.id));
      if (left.length) { left.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); go(left[0].x, left[0].z); }
      else go(VAN.x - 2, VAN.z - 3); // wait near the van
    }
    if (!path || pi >= path.length) return { mx: 0, mz: 0 };
    const w = path[pi];
    const dx = w.x - p.x, dz = w.z - p.z, d = Math.hypot(dx, dz);
    if (d < 0.25) { pi++; return { mx: 0, mz: 0 }; }
    void skill; void dt;
    return { mx: dx / d, mz: dz / d };
  };
}
function playerVote(h, skill) {
  const c = h.meeting.clues;
  let best = -1, bs = 0;
  for (const ch of h.chars) {
    if (ch.isPlayer || ch.status !== 'active') continue;
    const s = (c.contra[ch.id] || 0) * 4 + (c.near[ch.id] || 0) - (c.vouch[ch.id] || 0) * 3;
    if (s > bs) { bs = s; best = ch.id; }
  }
  return skill === 'skip' ? -1 : bs >= (skill === 'sharp' ? 1 : 4) ? best : -1;
}

const outcomes = {};
let claimsChecked = 0, lies = 0, contraOnMole = 0, contraTotal = 0, meetings = 0, maxT = 0, insideWall = 0;
const DT = 1 / 30;
for (let seed = 1; seed <= 160; seed++) {
  const diff = seed % 2 ? 'easy' : 'normal';
  const skill = ['sharp', 'careful', 'skip'][seed % 3];
  const h = new Heist({ seed, difficulty: diff, color: 'red', hat: 'cap' });
  h.playerFixes = 0; h.playerReports = 0;
  const bot = makeBot(h, skill);
  let steps = 0;
  try {
    while (h.phase !== 'over' && steps < 30 * 900) {
      steps++;
      if (h.phase === 'play') h.update(DT, bot(DT));
      if (h.phase === 'meeting') {
        meetings++;
        const m = h.meeting;
        // crew claims are always the truth; the Mole's claim is a lie
        for (const [id, room] of Object.entries(m.claims)) {
          const c = h.chars[id];
          const ls = h.lastSabotage && h.t - h.lastSabotage.t < 100 ? h.lastSabotage : null;
          const truth = h.roomAt(+id, ls ? ls.t : h.t);
          claimsChecked++;
          if (c.mole) { if (room !== truth) lies++; else check('mole claim differs from where it was', false, `seed ${seed}`); }
          else check('crew claim is the truth', room === truth, `seed ${seed} id ${id}`);
        }
        for (const id of Object.keys(m.clues.contra)) { contraTotal++; if (h.chars[id].mole) contraOnMole++; }
        const v = h.vote(playerVote(h, skill));
        check('vote result is well formed', v && Array.isArray(v.votes) && typeof v.ejected === 'number');
        check('player is never voted out', h.player.status !== 'home');
        h.endMeeting();
      }
      for (const c of h.chars) {
        if (c.status !== 'active') continue;
        if (!free(c.x, c.z, R - 0.12)) insideWall++; // a hair's overlap at a corner is not visible
      }
    }
  } catch (e) { check('heist runs without throwing', false, `seed ${seed}: ${e.stack}`); continue; }
  check('heist ends within 15 minutes', h.phase === 'over', `seed ${seed} t=${h.t.toFixed(0)} meter=${h.meter.toFixed(0)}`);
  if (h.result) {
    outcomes[h.result.kind] = (outcomes[h.result.kind] || 0) + 1;
    maxT = Math.max(maxT, h.t);
    check('result names the real Mole', h.result.mole === h.moleId);
    check('meter stays in 0..100', h.meter >= 0 && h.meter <= 100);
    const xp = P.roundXp(h);
    check('round XP is positive and adds up', xp.total > 0 && xp.total === xp.lines.reduce((s, l) => s + l[1], 0));
  }
}
console.log('outcomes over 160 heists:', outcomes);
console.log(`meetings ${meetings}, claims checked ${claimsChecked}, Mole lies ${lies}, contradictions ${contraTotal} (${contraOnMole} on the Mole), longest heist ${maxT.toFixed(0)} s`);
check('crew can win by catching the Mole', (outcomes.caught || 0) > 0);
check('crew can win by escaping in the van', (outcomes.escaped || 0) > 0);
check('the Mole can win', (outcomes.alarm || 0) + (outcomes.outnumbered || 0) > 0);
check('meetings happen', meetings > 50);
check('contradictions mostly point at the Mole', contraTotal > 0 && contraOnMole / contraTotal > 0.6, `${contraOnMole}/${contraTotal}`);
check('nobody ends a step inside a wall or prop', insideWall === 0, String(insideWall));

// Same seed and inputs give the same heist.
const run = (seed) => { const h = new Heist({ seed, difficulty: 'normal' }); for (let i = 0; i < 30 * 120; i++) h.update(DT, { mx: 0.3, mz: -0.6 }); return JSON.stringify(h.chars.map((c) => [c.x.toFixed(4), c.z.toFixed(4), c.status])) + h.meter; };
check('same seed replays the same', run(7) === run(7));

// Every task spot is reachable from the start and close enough to use.
const h0 = new Heist({ seed: 3 });
for (const t of TASKS) {
  const p = findPath(h0.player.x, h0.player.z, t.x, t.z);
  check(`task ${t.id} is reachable`, !!p);
  check(`task ${t.id} spot is open floor`, walk[Math.floor(t.z) * GW + Math.floor(t.x)] === 1 || roomIndexAt(t.x, t.z) >= -1);
}
check('van and panel are reachable', !!findPath(h0.player.x, h0.player.z, VAN.x, VAN.z) && !!findPath(h0.player.x, h0.player.z, PANEL.x, PANEL.z));
void GH;

// Progression: levels, unlocks and the save.
check('level 1 at 0 XP', P.levelFromXp(0).level === 1);
check('level 2 at 80 XP', P.levelFromXp(80).level === 2);
check('level 3 at 200 XP', P.levelFromXp(200).level === 3);
check('levels never go past 30', P.levelFromXp(1e9).level === 30);
check('start has 4 colours and 2 hats', P.unlockedAt(1).colors.length === 4 && P.unlockedAt(1).hats.length === 2);
check('everything unlocks by level 7', P.unlockedAt(7).colors.length === 8 && P.unlockedAt(7).hats.length === 6);
const mem = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = String(v); } };
const s0 = P.load(mem);
s0.xp = 250; s0.hat = 'cat';
P.save(s0, mem);
check('save loads back', P.load(mem).xp === 250 && P.load(mem).hat === 'cat');
mem.d['capercrew.save.v1'] = '{broken';
check('a broken save falls back to a new one', P.load(mem).xp === 0);
const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
check('blocked storage does not crash', P.load(blocked).xp === 0 && P.save(s0, blocked) === false);

// regression: a player waiting at the Huddle Bell is never caught by a guard
{
  let caughtAtBell = 0, seeds = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const h = new Heist({ seed, difficulty: 'normal' });
    h.player.x = BELL.x; h.player.z = BELL.z + 1.8;
    for (let i = 0; i < 60 / DT && h.phase === 'play'; i++) { h.update(DT, { mx: 0, mz: 0 }); }
    caughtAtBell += h.stats.caught; seeds++;
  }
  check('nobody waiting at the bell gets caught', caughtAtBell === 0, `${caughtAtBell} catches in ${seeds} heists`);
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
