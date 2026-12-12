// Loopline simulation. Pure, deterministic and integer-only, so a loop replays
// exactly the same on every machine and at every frame rate.
// 1 tile = 1000 units. The game steps this at a fixed 60 ticks a second.

export const TILE = 1000;
export const TPS = 60;
export const HALF = 300; // half-size of a runner's square body
export const SPEED = 70; // units per tick (4.2 tiles a second)
export const DIAG = 49; // per-axis speed on a diagonal (70 * 0.707, rounded)
export const MAX_LOOPS = 8;
export const IDLE = 4; // input code for "no movement"

// Input code = (dx + 1) * 3 + (dz + 1), with dx and dz in -1, 0, 1.
export function inputCode(dx, dz) { return (dx + 1) * 3 + (dz + 1); }
export function codeDir(code) { return [Math.floor(code / 3) - 1, (code % 3) - 1]; }

// Map legend:
//  #  wall          .  floor        S  start        X  exit pad      $  loot
//  A-D doors (closed unless a plate opens them)
//  K   shutter (open unless a plate closes it)
//  E-H laser grids (live unless a plate switches them off)
//  a-h plates (step on to press; held only while someone stands on it)
export const ROOMS = [
  {
    id: 'lobby',
    name: 'The Lobby',
    loopSeconds: 10,
    par: 2,
    brief: 'Hold the plate to open the vault door. A past you can do it for you.',
    map: [
      '###############',
      '#.....#.......#',
      '#.S...#...$...#',
      '#.....A.......#',
      '#.a...#.......#',
      '#.....#.......#',
      '#XX...#########',
      '###############',
    ],
    links: { a: { open: ['A'] } },
  },
  {
    id: 'laser-hall',
    name: 'Laser Hall',
    loopSeconds: 12,
    par: 3,
    brief: 'The laser plate is behind the door. Stack your loops: door, laser, loot.',
    map: [
      '#################',
      '#S......#.......#',
      '#.......A...e...#',
      '#.a.....#.......#',
      '#.......####E####',
      '#XX.....#...$...#',
      '#################',
    ],
    links: { a: { open: ['A'] }, e: { off: ['E'] } },
  },
  {
    id: 'vault',
    name: 'The Vault',
    loopSeconds: 14,
    par: 3,
    brief: 'The vault plate opens V but locks the hall door and the shutter. Time it.',
    map: [
      '###################',
      '#S....#..e.....v..#',
      '#.....A...........#',
      '#.a...#...........#',
      '#.....#####V#######',
      '#XX...#.E..$......#',
      '#.....K.E.........#',
      '###################',
    ],
    links: {
      a: { open: ['A'] },
      e: { off: ['E'] },
      v: { open: ['V'], close: ['A', 'K'] },
    },
  },
];

// Doors that start closed vs open. Letters not listed here are closed doors.
const SHUTTERS = new Set(['K']);
const isDoorChar = (c) => /[A-DKV]/.test(c);
const isLaserChar = (c) => /[E-H]/.test(c);
const isPlateChar = (c) => /[a-hv]/.test(c);

export function parseRoom(room) {
  const h = room.map.length;
  const w = room.map[0].length;
  const grid = new Uint8Array(w * h); // 0 floor, 1 wall
  const doors = []; // {letter, x, z, shutter}
  const lasers = []; // {letter, x, z}
  const plates = []; // {letter, x, z}
  const exits = [];
  let start = null;
  let loot = null;
  for (let z = 0; z < h; z++) {
    for (let x = 0; x < w; x++) {
      const c = room.map[z][x];
      const i = z * w + x;
      if (c === '#') grid[i] = 1;
      else if (c === 'S') start = { x, z };
      else if (c === 'X') exits.push({ x, z });
      else if (c === '$') loot = { x, z };
      else if (isDoorChar(c)) doors.push({ letter: c, x, z, shutter: SHUTTERS.has(c) });
      else if (isLaserChar(c)) lasers.push({ letter: c, x, z });
      else if (isPlateChar(c)) plates.push({ letter: c, x, z });
    }
  }
  return { ...room, w, h, grid, doors, lasers, plates, exits, start, loot, loopTicks: room.loopSeconds * TPS };
}

// Which letters are open/off this tick, from which plates are pressed.
export function worldState(room, pressed) {
  const doorOpen = {};
  const laserOff = {};
  for (const d of room.doors) {
    let open = d.shutter;
    let forcedClosed = false;
    for (const p of pressed) {
      const link = room.links[p];
      if (!link) continue;
      if (link.open && link.open.includes(d.letter)) open = true;
      if (link.close && link.close.includes(d.letter)) forcedClosed = true;
    }
    doorOpen[d.letter] = open && !forcedClosed;
  }
  for (const l of room.lasers) {
    let off = false;
    for (const p of pressed) {
      const link = room.links[p];
      if (link && link.off && link.off.includes(l.letter)) off = true;
    }
    laserOff[l.letter] = off;
  }
  return { doorOpen, laserOff };
}

function tileOf(v) { return Math.floor(v / TILE); }

// Is the tile solid right now (wall, or a closed door)?
function solidAt(room, doorAt, doorOpen, tx, tz) {
  if (tx < 0 || tz < 0 || tx >= room.w || tz >= room.h) return true;
  const i = tz * room.w + tx;
  if (room.grid[i]) return true;
  const d = doorAt[i];
  if (d && !doorOpen[d]) return true;
  return false;
}

function overlapsSolid(room, doorAt, doorOpen, x, z, ignore) {
  const x0 = tileOf(x - HALF), x1 = tileOf(x + HALF - 1);
  const z0 = tileOf(z - HALF), z1 = tileOf(z + HALF - 1);
  for (let tz = z0; tz <= z1; tz++) {
    for (let tx = x0; tx <= x1; tx++) {
      if (ignore && ignore.has(tz * room.w + tx)) continue;
      if (solidAt(room, doorAt, doorOpen, tx, tz)) return true;
    }
  }
  return false;
}

function coveredTiles(room, x, z) {
  const s = new Set();
  const x0 = tileOf(x - HALF), x1 = tileOf(x + HALF - 1);
  const z0 = tileOf(z - HALF), z1 = tileOf(z + HALF - 1);
  for (let tz = z0; tz <= z1; tz++) for (let tx = x0; tx <= x1; tx++) s.add(tz * room.w + tx);
  return s;
}

// A run of one room loop. `echoes` are earlier loops (each an array of input
// codes and the positions they were recorded at); the live runner is added last.
export class Run {
  constructor(room, echoes) {
    this.room = room;
    this.doorAt = {};
    for (const d of room.doors) this.doorAt[d.z * room.w + d.x] = d.letter;
    this.laserAt = {};
    for (const l of room.lasers) this.laserAt[l.z * room.w + l.x] = l.letter;
    this.plateAt = {};
    for (const p of room.plates) this.plateAt[p.z * room.w + p.x] = p.letter;
    this.exitSet = new Set(room.exits.map((e) => e.z * room.w + e.x));
    const sx = room.start.x * TILE + TILE / 2;
    const sz = room.start.z * TILE + TILE / 2;
    this.runners = [];
    for (const e of echoes) this.runners.push(this.newRunner(sx, sz, e));
    this.runners.push(this.newRunner(sx, sz, null));
    this.tick = 0;
    this.carrier = -1; // index of runner holding the loot, -1 if on the floor
    this.lootGone = false;
    this.alarm = -1; // index of the runner that tripped a laser
    this.won = false;
    this.wonTick = -1;
    this.pressed = new Set();
    this.state = worldState(room, this.pressed);
    this.events = []; // per tick events for sound and effects
  }

  newRunner(x, z, echo) {
    return {
      x, z, px: x, pz: z,
      echo,
      inputs: echo ? echo.inputs : [],
      rec: echo ? echo.positions : null,
      offScript: false,
      offTick: -1,
      lastCode: IDLE,
    };
  }

  get live() { return this.runners[this.runners.length - 1]; }

  // Advance one tick. `liveCode` is the live runner's input this tick.
  step(liveCode) {
    const room = this.room;
    const t = this.tick;
    this.events.length = 0;
    // 1. Plates from positions at the start of the tick.
    const pressed = new Set();
    for (const r of this.runners) {
      const i = tileOf(r.z) * room.w + tileOf(r.x);
      const p = this.plateAt[i];
      if (p) pressed.add(p);
    }
    for (const p of pressed) if (!this.pressed.has(p)) this.events.push({ type: 'plateDown', plate: p });
    for (const p of this.pressed) if (!pressed.has(p)) this.events.push({ type: 'plateUp', plate: p });
    const prevState = this.state;
    this.pressed = pressed;
    this.state = worldState(room, pressed);
    for (const d of room.doors) {
      if (prevState.doorOpen[d.letter] !== this.state.doorOpen[d.letter]) {
        this.events.push({ type: this.state.doorOpen[d.letter] ? 'doorOpen' : 'doorClose', letter: d.letter });
      }
    }
    for (const l of room.lasers) {
      if (prevState.laserOff[l.letter] !== this.state.laserOff[l.letter]) {
        this.events.push({ type: this.state.laserOff[l.letter] ? 'laserOff' : 'laserOn', letter: l.letter });
      }
    }
    // 2. Move every runner, in order.
    const n = this.runners.length;
    for (let k = 0; k < n; k++) {
      const r = this.runners[k];
      r.px = r.x; r.pz = r.z;
      const code = k === n - 1 ? liveCode : (t < r.inputs.length ? r.inputs[t] : IDLE);
      if (k === n - 1) r.inputs.push(code);
      r.lastCode = code;
      const [dx, dz] = codeDir(code);
      const sp = dx !== 0 && dz !== 0 ? DIAG : SPEED;
      const ignore = coveredTiles(room, r.x, r.z);
      if (dx) {
        const nx = r.x + dx * sp;
        if (!overlapsSolid(room, this.doorAt, this.state.doorOpen, nx, r.z, ignore)) r.x = nx;
        else {
          // Slide flush against the obstacle.
          let lo = 0, hi = sp;
          while (lo < hi) {
            const mid = (lo + hi + 1) >> 1;
            if (!overlapsSolid(room, this.doorAt, this.state.doorOpen, r.x + dx * mid, r.z, ignore)) lo = mid; else hi = mid - 1;
          }
          r.x += dx * lo;
        }
      }
      if (dz) {
        const nz = r.z + dz * sp;
        if (!overlapsSolid(room, this.doorAt, this.state.doorOpen, r.x, nz, ignore)) r.z = nz;
        else {
          let lo = 0, hi = sp;
          while (lo < hi) {
            const mid = (lo + hi + 1) >> 1;
            if (!overlapsSolid(room, this.doorAt, this.state.doorOpen, r.x, r.z + dz * mid, ignore)) lo = mid; else hi = mid - 1;
          }
          r.z += dz * lo;
        }
      }
      // A past loop that no longer matches its recording has gone off-script.
      if (r.rec && !r.offScript && t < r.rec.length / 2) {
        if (r.rec[t * 2] !== r.x || r.rec[t * 2 + 1] !== r.z) {
          r.offScript = true;
          r.offTick = t;
          this.events.push({ type: 'offScript', runner: k });
        }
      }
    }
    // 3. Lasers, loot and the exit.
    for (let k = 0; k < n; k++) {
      const r = this.runners[k];
      const i = tileOf(r.z) * room.w + tileOf(r.x);
      const l = this.laserAt[i];
      if (l && !this.state.laserOff[l] && this.alarm < 0) {
        this.alarm = k;
        this.events.push({ type: 'alarm', runner: k });
      }
    }
    if (this.carrier < 0 && !this.lootGone) {
      const lx = room.loot.x * TILE + TILE / 2;
      const lz = room.loot.z * TILE + TILE / 2;
      for (let k = 0; k < n; k++) {
        const r = this.runners[k];
        if (Math.abs(r.x - lx) < 600 && Math.abs(r.z - lz) < 600) {
          this.carrier = k;
          this.events.push({ type: 'pickup', runner: k });
          break;
        }
      }
    }
    if (this.carrier >= 0 && !this.won) {
      const r = this.runners[this.carrier];
      if (this.exitSet.has(tileOf(r.z) * room.w + tileOf(r.x))) {
        this.won = true;
        this.wonTick = t;
        this.events.push({ type: 'win', runner: this.carrier });
      }
    }
    this.tick++;
    return this.events;
  }

  get done() { return this.won || this.alarm >= 0 || this.tick >= this.room.loopTicks; }
}

// Turn a finished live runner into an echo record (inputs padded to a full loop).
export function recordEcho(run) {
  const room = run.room;
  const inputs = run.live.inputs.slice(0, room.loopTicks);
  while (inputs.length < room.loopTicks) inputs.push(IDLE);
  // Re-simulate to capture the exact positions this echo takes with the world
  // as it is now (earlier echoes included).
  const echoes = run.runners.slice(0, -1).map((r) => r.echo);
  const positions = replayPositions(room, echoes, inputs);
  return { inputs, positions };
}

export function replayPositions(room, echoes, inputs) {
  const run = new Run(room, echoes);
  const positions = new Int32Array(room.loopTicks * 2);
  for (let t = 0; t < room.loopTicks; t++) {
    run.step(inputs[t]);
    positions[t * 2] = run.live.x;
    positions[t * 2 + 1] = run.live.z;
  }
  return positions;
}

// Build echo records for a list of input arrays, each recorded on top of the
// ones before it, as play does.
export function buildEchoes(room, inputLists) {
  const echoes = [];
  for (const inputs of inputLists) {
    const padded = inputs.slice(0, room.loopTicks);
    while (padded.length < room.loopTicks) padded.push(IDLE);
    echoes.push({ inputs: padded, positions: replayPositions(room, echoes, padded) });
  }
  return echoes;
}

// Run all echoes together with no live input (a replay of a finished heist).
export function simulateAll(room, inputLists) {
  const echoes = buildEchoes(room, inputLists.slice(0, -1));
  const last = inputLists[inputLists.length - 1];
  const run = new Run(room, echoes);
  while (!run.done) run.step(run.tick < last.length ? last[run.tick] : IDLE);
  return run;
}

// ---- Replay codes: room index + each loop's inputs, run-length encoded. ----
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export function encodeReplay(roomIndex, inputLists) {
  const bytes = [1, roomIndex, inputLists.length];
  for (const inputs of inputLists) {
    // Trim trailing idle, then (code, run) pairs; runs up to 255.
    let end = inputs.length;
    while (end > 0 && inputs[end - 1] === IDLE) end--;
    const pairs = [];
    let i = 0;
    while (i < end) {
      const c = inputs[i];
      let n = 1;
      while (i + n < end && inputs[i + n] === c && n < 255) n++;
      pairs.push(c, n);
      i += n;
    }
    bytes.push(pairs.length / 2 & 255, (pairs.length / 2) >> 8, ...pairs);
  }
  let sum = 0;
  for (const b of bytes) sum = (sum + b) & 255;
  bytes.push(sum);
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i], b = bytes[i + 1] ?? 0, c = bytes[i + 2] ?? 0;
    const v = (a << 16) | (b << 8) | c;
    out += B64[(v >> 18) & 63] + B64[(v >> 12) & 63];
    out += i + 1 < bytes.length ? B64[(v >> 6) & 63] : '';
    out += i + 2 < bytes.length ? B64[v & 63] : '';
  }
  return 'LL1-' + out;
}

export function decodeReplay(code) {
  const s = String(code || '').trim().replace(/^LL1-/, '');
  if (!/^[A-Za-z0-9_-]+$/.test(s)) return null;
  const vals = [...s].map((ch) => B64.indexOf(ch));
  const bytes = [];
  for (let i = 0; i < vals.length; i += 4) {
    const v = (vals[i] << 18) | ((vals[i + 1] ?? 0) << 12) | ((vals[i + 2] ?? 0) << 6) | (vals[i + 3] ?? 0);
    bytes.push((v >> 16) & 255);
    if (i + 2 < vals.length) bytes.push((v >> 8) & 255);
    if (i + 3 < vals.length) bytes.push(v & 255);
  }
  if (bytes.length < 4) return null;
  let sum = 0;
  for (let i = 0; i < bytes.length - 1; i++) sum = (sum + bytes[i]) & 255;
  if (sum !== bytes[bytes.length - 1]) return null;
  if (bytes[0] !== 1) return null;
  const roomIndex = bytes[1];
  const count = bytes[2];
  if (roomIndex >= ROOMS.length || count < 1 || count > MAX_LOOPS) return null;
  const room = parseRoom(ROOMS[roomIndex]);
  const lists = [];
  let p = 3;
  for (let k = 0; k < count; k++) {
    if (p + 2 > bytes.length - 1) return null;
    const npairs = bytes[p] | (bytes[p + 1] << 8);
    p += 2;
    const inputs = [];
    for (let j = 0; j < npairs; j++) {
      const c = bytes[p], n = bytes[p + 1];
      p += 2;
      if (c === undefined || n === undefined || c > 8) return null;
      for (let m = 0; m < n; m++) inputs.push(c);
    }
    if (inputs.length > room.loopTicks) return null;
    while (inputs.length < room.loopTicks) inputs.push(IDLE);
    lists.push(inputs);
  }
  if (p !== bytes.length - 1) return null;
  return { roomIndex, lists };
}

// Room score: fewer loops first, then time left in the winning loop.
export function roomScore(room, loops, wonTick) {
  const left = Math.max(0, room.loopTicks - wonTick);
  return (MAX_LOOPS + 1 - loops) * 1000 + Math.floor((left * 999) / room.loopTicks);
}
