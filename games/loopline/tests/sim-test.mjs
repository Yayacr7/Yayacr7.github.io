// Loopline simulation tests: every room is solvable at par, replays are exact,
// replay codes round-trip, and the hook cases (alarm, off-script) really happen.
import {
  ROOMS, parseRoom, Run, buildEchoes, simulateAll, recordEcho, encodeReplay, decodeReplay,
  inputCode, IDLE, TILE, SPEED, roomScore,
} from '../src/sim.js';

let pass = 0, fail = 0;
function check(name, ok, extra = '') {
  if (ok) pass++; else { fail++; console.log('FAIL', name, extra); }
}

// Tile path that ignores doors and lasers (they are timing, not layout).
function tilePath(room, from, to) {
  const key = (x, z) => z * room.w + x;
  const prev = new Map([[key(from.x, from.z), null]]);
  const q = [from];
  while (q.length) {
    const c = q.shift();
    if (c.x === to.x && c.z === to.z) break;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = { x: c.x + dx, z: c.z + dz };
      if (room.grid[key(n.x, n.z)]) continue;
      if (prev.has(key(n.x, n.z))) continue;
      prev.set(key(n.x, n.z), c);
      q.push(n);
    }
  }
  const out = [];
  let c = to;
  while (c) { out.unshift(c); c = prev.get(key(c.x, c.z)); }
  return out.slice(1);
}

// Drive the live runner through a script: ['go', x, z] walks there (waiting at
// closed doors), ['wait', tick] stands still until that tick, ['end'] idles.
function playScript(room, echoes, script) {
  const run = new Run(room, echoes);
  let si = 0;
  let path = null;
  while (!run.done) {
    const r = run.live;
    let code = IDLE;
    const s = script[si];
    if (s && s[0] === 'go') {
      if (!path) path = tilePath(room, { x: Math.floor(r.x / TILE), z: Math.floor(r.z / TILE) }, { x: s[1], z: s[2] });
      while (path.length) {
        const t = path[0];
        const tx = t.x * TILE + 500, tz = t.z * TILE + 500;
        if (Math.abs(tx - r.x) < SPEED && Math.abs(tz - r.z) < SPEED) { path.shift(); continue; }
        const dx = Math.abs(tx - r.x) < SPEED ? 0 : Math.sign(tx - r.x);
        const dz = Math.abs(tz - r.z) < SPEED ? 0 : Math.sign(tz - r.z);
        code = inputCode(dx, dz);
        break;
      }
      if (!path.length) { si++; path = null; }
    } else if (s && s[0] === 'wait') {
      if (run.tick >= s[1]) si++;
    }
    run.step(code);
  }
  return run;
}

function solve(roomIndex, scripts) {
  const room = parseRoom(ROOMS[roomIndex]);
  const echoes = [];
  let run = null;
  for (const script of scripts) {
    run = playScript(room, echoes, script);
    if (run.won || run.alarm >= 0) break;
    echoes.push(recordEcho(run));
  }
  return { room, run, echoes };
}

// ---- Par solutions ----
const SOLUTIONS = [
  [
    [['go', 2, 4], ['end']],
    [['go', 10, 2], ['go', 2, 6]],
  ],
  [
    [['go', 2, 3], ['end']],
    [['go', 12, 2], ['end']],
    [['go', 12, 5], ['go', 2, 5]],
  ],
  [
    [['go', 2, 3], ['end']],
    // Waits for the carrier to reach the vault door, holds v, then runs to e.
    [['go', 15, 1], ['wait', 245], ['go', 14, 1], ['go', 9, 1], ['end']],
    [['go', 11, 3], ['go', 11, 6], ['go', 10, 6], ['wait', 335], ['go', 2, 5]],
  ],
];

for (let i = 0; i < ROOMS.length; i++) {
  const { room, run } = solve(i, SOLUTIONS[i]);
  check(`room ${i} solved`, run.won, `alarm=${run.alarm} tick=${run.tick}`);
  check(`room ${i} at par`, SOLUTIONS[i].length === room.par);
  if (run.won) console.log(`room ${i} ${room.name}: won at tick ${run.wonTick}/${room.loopTicks}, score ${roomScore(room, SOLUTIONS[i].length, run.wonTick)}`);
}

// ---- Fewer loops than par fail with the obvious attempts ----
{
  const { run } = solve(1, [[['go', 2, 3], ['end']], [['go', 12, 5], ['go', 2, 5]]]);
  check('laser hall: skipping the laser plate trips the alarm', !run.won && run.alarm >= 0);
}
{
  const { run } = solve(0, [[['go', 10, 2], ['go', 2, 6]]]);
  check('lobby: one loop alone cannot pass the door', !run.won && run.alarm < 0);
}

// ---- Off-script: a later loop that presses v early locks a past loop out ----
{
  const room = parseRoom(ROOMS[2]);
  const echoes = [];
  echoes.push(recordEcho(playScript(room, echoes, [['go', 2, 3], ['end']])));
  // Loop 2 waits a while in the start room, then walks to e (through A).
  echoes.push(recordEcho(playScript(room, echoes, [['wait', 150], ['go', 9, 1], ['end']])));
  // Loop 3 rushes to v and holds it, which closes A before loop 2 gets there.
  const run = playScript(room, echoes, [['go', 15, 1], ['end']]);
  check('vault: an early press of v sends a past loop off-script', run.runners[1].offScript);
}

// ---- Determinism: replaying all loops matches the live result tick for tick ----
for (let i = 0; i < ROOMS.length; i++) {
  const { room, run, echoes } = solve(i, SOLUTIONS[i]);
  const lists = [...echoes.map((e) => e.inputs), run.live.inputs];
  const replay = simulateAll(room, lists);
  check(`room ${i} replay wins on the same tick`, replay.won && replay.wonTick === run.wonTick, `${replay.wonTick} vs ${run.wonTick}`);
  // ---- Replay codes ----
  const code = encodeReplay(i, lists);
  const back = decodeReplay(code);
  check(`room ${i} replay code decodes`, !!back && back.roomIndex === i);
  if (back) {
    const r2 = simulateAll(room, back.lists);
    check(`room ${i} decoded replay wins on the same tick`, r2.won && r2.wonTick === run.wonTick);
  }
  check(`room ${i} replay code is short`, code.length < 400, `${code.length} chars`);
  console.log(`room ${i} code (${code.length} chars): ${code}`);
}
check('bad code refused', decodeReplay('LL1-hello') === null);
check('empty code refused', decodeReplay('') === null);
{
  const { run, echoes } = solve(0, SOLUTIONS[0]);
  const code = encodeReplay(0, [...echoes.map((e) => e.inputs), run.live.inputs]);
  const broken = code.slice(0, -3) + (code.endsWith('A') ? 'B' : 'A') + code.slice(-2);
  check('damaged code refused', decodeReplay(broken) === null);
}

// ---- Echoes do not change when rebuilt (positions are stable) ----
{
  const { echoes } = solve(2, SOLUTIONS[2]);
  const rebuilt = buildEchoes(parseRoom(ROOMS[2]), echoes.map((e) => e.inputs));
  let same = true;
  for (let k = 0; k < echoes.length; k++) {
    for (let j = 0; j < echoes[k].positions.length; j++) if (echoes[k].positions[j] !== rebuilt[k].positions[j]) same = false;
  }
  check('rebuilt echoes match recorded positions', same);
}

// ---- Walls hold: running into a wall for a whole loop never leaves the map ----
for (let i = 0; i < ROOMS.length; i++) {
  const room = parseRoom(ROOMS[i]);
  for (let c = 0; c < 9; c++) {
    const run = new Run(room, []);
    while (!run.done) run.step(c);
    const r = run.live;
    const tx = Math.floor(r.x / TILE), tz = Math.floor(r.z / TILE);
    check(`room ${i} input ${c} stays on floor`, !room.grid[tz * room.w + tx]);
  }
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
