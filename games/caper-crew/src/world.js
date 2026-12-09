// Caper Crew world: the museum map, collision, line of sight and paths.
// Pure data and maths (no drawing), so the logic tests can run it in Node.
// 1 grid cell = 1 metre. x grows east, z grows south.

export const GW = 52;
export const GH = 40;

export const ROOMS = [
  { id: 'gallery', name: 'Gem Gallery', x: 2, z: 2, w: 14, h: 12, floor: [0x9a6cf0, 0x8a5ce0], accent: 0xffd84a },
  { id: 'vault', name: 'Vault', x: 19, z: 2, w: 14, h: 10, floor: [0x6f8fbf, 0x6383b3], accent: 0xffc93a },
  { id: 'dino', name: 'Dino Hall', x: 36, z: 2, w: 14, h: 12, floor: [0xf0cf8e, 0xe6c27c], accent: 0x6fdc8c },
  { id: 'security', name: 'Security Room', x: 2, z: 19, w: 10, h: 8, floor: [0x4a5a86, 0x42517b], accent: 0x3fe0ff },
  { id: 'art', name: 'Art Wing', x: 40, z: 19, w: 10, h: 11, floor: [0xffb0c8, 0xf5a2bc], accent: 0xff6fa8 },
  { id: 'lobby', name: 'Lobby', x: 18, z: 22, w: 16, h: 12, floor: [0xfff1d6, 0x63d6c6], accent: 0xff8a3d },
  { id: 'dock', name: 'Loading Dock', x: 2, z: 31, w: 14, h: 7, floor: [0x8d93a3, 0x858b9b], accent: 0xffd23f },
];
export const HALL_NAME = 'Hallway';

// Halls and doorways joining the rooms.
export const LINKS = [
  { x: 2, z: 15, w: 48, h: 3 }, // the long hallway
  { x: 8, z: 14, w: 3, h: 1 }, // gallery door
  { x: 24, z: 12, w: 4, h: 3 }, // vault door
  { x: 41, z: 14, w: 3, h: 1 }, // dino door
  { x: 5, z: 18, w: 3, h: 1 }, // security door
  { x: 43, z: 18, w: 3, h: 1 }, // art door
  { x: 24, z: 18, w: 4, h: 4 }, // lobby door
  { x: 5, z: 27, w: 3, h: 4 }, // security to dock
  { x: 16, z: 32, w: 2, h: 3 }, // dock to lobby
];

// Furniture that blocks walking. Cells are x, z, w, h.
export const PROPS = [
  { type: 'bigGem', x: 8, z: 7, w: 2, h: 2 },
  { type: 'pedestal', x: 4, z: 4, w: 1, h: 1 }, { type: 'pedestal', x: 8, z: 3, w: 1, h: 1 },
  { type: 'pedestal', x: 13, z: 4, w: 1, h: 1 }, { type: 'pedestal', x: 4, z: 10, w: 1, h: 1 },
  { type: 'pedestal', x: 13, z: 10, w: 1, h: 1 },
  { type: 'vaultDoor', x: 24, z: 2, w: 4, h: 1 },
  { type: 'gold', x: 20, z: 3, w: 2, h: 2 }, { type: 'gold', x: 30, z: 3, w: 2, h: 2 },
  { type: 'bags', x: 20, z: 8, w: 1, h: 1 }, { type: 'bags', x: 31, z: 8, w: 1, h: 1 },
  { type: 'dino', x: 40, z: 4, w: 6, h: 4 },
  { type: 'plant', x: 36, z: 2, w: 1, h: 1 }, { type: 'plant', x: 49, z: 2, w: 1, h: 1 },
  { type: 'plant', x: 36, z: 13, w: 1, h: 1 }, { type: 'plant', x: 49, z: 13, w: 1, h: 1 },
  { type: 'monitors', x: 3, z: 19, w: 6, h: 1 },
  { type: 'desk', x: 4, z: 20, w: 4, h: 1 },
  { type: 'panel', x: 10, z: 19, w: 1, h: 1 },
  { type: 'statue', x: 44, z: 23, w: 2, h: 2 },
  { type: 'bench', x: 41, z: 27, w: 3, h: 1 },
  { type: 'easel', x: 49, z: 21, w: 1, h: 2 },
  { type: 'table', x: 25, z: 27, w: 2, h: 2 },
  { type: 'blueprint', x: 20, z: 26, w: 2, h: 2 },
  { type: 'bench', x: 19, z: 32, w: 3, h: 1 }, { type: 'bench', x: 30, z: 32, w: 3, h: 1 },
  { type: 'plant', x: 18, z: 22, w: 1, h: 1 }, { type: 'plant', x: 33, z: 22, w: 1, h: 1 },
  { type: 'plant', x: 33, z: 33, w: 1, h: 1 },
  { type: 'van', x: 3, z: 32, w: 5, h: 3 },
  { type: 'crates', x: 12, z: 32, w: 2, h: 2 }, { type: 'crates', x: 14, z: 36, w: 1, h: 1 },
  { type: 'laserBox', x: 30, z: 15, w: 1, h: 1 },
];

// Task spots: where a crewmate stands to do the job (metres).
export const TASKS = [
  { id: 'gem', room: 'gallery', x: 9.0, z: 10.0, game: 'claw', name: 'Grab the giant gem' },
  { id: 'safe', room: 'vault', x: 26.0, z: 4.2, game: 'dial', name: 'Crack the vault safe' },
  { id: 'bag', room: 'vault', x: 22.0, z: 9.0, game: 'claw', name: 'Fill the loot bag' },
  { id: 'bones', room: 'dino', x: 43.0, z: 9.2, game: 'simon', name: 'Unlock the T-Rex case' },
  { id: 'wires', room: 'security', x: 6.0, z: 21.6, game: 'wires', name: 'Cut the camera wires' },
  { id: 'paint', room: 'art', x: 48.0, z: 22.0, game: 'simon', name: 'Swap the painting' },
  { id: 'blueprint', room: 'lobby', x: 22.8, z: 27.0, game: 'wires', name: 'Check the blueprint' },
  { id: 'load', room: 'dock', x: 9.2, z: 36.2, game: 'claw', name: 'Load the getaway van' },
  { id: 'lasers', room: null, x: 30.5, z: 16.6, game: 'dial', name: 'Turn off the hall lasers' },
];

export const ALARM_BOXES = [
  { x: 14.5, z: 3.0 }, { x: 48.5, z: 28.5 }, { x: 37.0, z: 8.0 },
];
export const PANEL = { x: 10.5, z: 20.6 }; // fix the alarm here
export const BELL = { x: 26.0, z: 28.0 }; // Huddle Bell on the lobby table
export const VAN = { x: 8.8, z: 33.4 }; // getaway spot
export const CAUGHT_SPOT = { x: 10.5, z: 35.5 };

export const SPAWNS = (() => {
  const out = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    out.push({ x: BELL.x + Math.cos(a) * 2.6, z: BELL.z + Math.sin(a) * 2.6 });
  }
  return out;
})();

export const GUARD_ROUTES = [
  [{ x: 4, z: 16.5 }, { x: 48, z: 16.5 }],
  [{ x: 19.2, z: 23.5 }, { x: 32.5, z: 23.5 }, { x: 32.5, z: 30.5 }, { x: 19.2, z: 30.5 }],
];

// ---------------- Grids ----------------
export const walk = new Uint8Array(GW * GH); // floor (rooms and halls)
export const open = new Uint8Array(GW * GH); // floor with no furniture: where bodies can stand
export const roomOf = new Int8Array(GW * GH).fill(-1);

function fill(r, fn) {
  for (let z = r.z; z < r.z + r.h; z++) for (let x = r.x; x < r.x + r.w; x++) fn(z * GW + x);
}
ROOMS.forEach((r, i) => fill(r, (c) => { walk[c] = 1; roomOf[c] = i; }));
LINKS.forEach((r) => fill(r, (c) => { walk[c] = 1; }));
open.set(walk);
PROPS.forEach((p) => fill(p, (c) => { open[c] = 0; }));

export const cellAt = (x, z) => Math.floor(z) * GW + Math.floor(x);
export function inGrid(x, z) { return x >= 0 && z >= 0 && x < GW && z < GH; }
export function isWalk(x, z) { return inGrid(x, z) && walk[cellAt(x, z)] === 1; }
export function isOpen(x, z) { return inGrid(x, z) && open[cellAt(x, z)] === 1; }

export function roomIndexAt(x, z) { return inGrid(x, z) ? roomOf[cellAt(x, z)] : -1; }
export function roomName(i) { return i >= 0 ? ROOMS[i].name : HALL_NAME; }

// A body is a square of half-size R. Is it free of walls and furniture?
export const R = 0.34;
export function free(x, z, r = R) {
  return isOpen(x - r, z - r) && isOpen(x + r, z - r) && isOpen(x - r, z + r) && isOpen(x + r, z + r);
}

// Move with sliding along walls (each axis on its own).
export function moveBody(b, dx, dz) {
  if (dx && free(b.x + dx, b.z)) b.x += dx;
  else if (dx) { const s = Math.sign(dx) * 0.02; for (let i = 0; i < 12 && free(b.x + s, b.z); i++) b.x += s; }
  if (dz && free(b.x, b.z + dz)) b.z += dz;
  else if (dz) { const s = Math.sign(dz) * 0.02; for (let i = 0; i < 12 && free(b.x, b.z + s); i++) b.z += s; }
}

// Line of sight: walls block it, furniture does not.
export function sees(ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az);
  const n = Math.ceil(d / 0.25);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (!isWalk(ax + (bx - ax) * t, az + (bz - az) * t)) return false;
  }
  return true;
}

// Paths: breadth-first search over open cells (8 ways, no corner cutting),
// then pulled tight with line-of-sight checks against furniture too.
const prev = new Int32Array(GW * GH);
const queue = new Int32Array(GW * GH);
function clearLine(ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az);
  const n = Math.ceil(d / 0.2);
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    if (!free(ax + (bx - ax) * t, az + (bz - az) * t, R + 0.04)) return false;
  }
  return true;
}
function nearestOpen(x, z) {
  const c = cellAt(x, z);
  if (inGrid(x, z) && open[c]) return c;
  for (let r = 1; r < 4; r++) {
    for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      const cx = Math.floor(x) + dx, cz = Math.floor(z) + dz;
      if (cx >= 0 && cz >= 0 && cx < GW && cz < GH && open[cz * GW + cx]) return cz * GW + cx;
    }
  }
  return -1;
}
export function findPath(ax, az, bx, bz) {
  const s = nearestOpen(ax, az), g = nearestOpen(bx, bz);
  if (s < 0 || g < 0) return null;
  prev.fill(-1);
  prev[s] = s;
  let head = 0, tail = 0;
  queue[tail++] = s;
  while (head < tail) {
    const c = queue[head++];
    if (c === g) break;
    const cx = c % GW, cz = (c / GW) | 0;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const nx = cx + dx, nz = cz + dz;
      if (nx < 0 || nz < 0 || nx >= GW || nz >= GH) continue;
      const n = nz * GW + nx;
      if (!open[n] || prev[n] !== -1) continue;
      if (dx && dz && (!open[cz * GW + nx] || !open[nz * GW + cx])) continue;
      prev[n] = c;
      queue[tail++] = n;
    }
  }
  if (prev[g] === -1) return null;
  const cells = [];
  for (let c = g; c !== s; c = prev[c]) cells.push(c);
  cells.reverse();
  const pts = cells.map((c) => ({ x: (c % GW) + 0.5, z: ((c / GW) | 0) + 0.5 }));
  pts[pts.length - 1] = { x: bx, z: bz };
  // pull tight
  const out = [];
  let from = { x: ax, z: az };
  let i = 0;
  while (i < pts.length) {
    let j = pts.length - 1;
    while (j > i && !clearLine(from.x, from.z, pts[j].x, pts[j].z)) j--;
    out.push(pts[j]);
    from = pts[j];
    i = j + 1;
  }
  return out;
}

// Seeded random numbers, so a round can be replayed in tests.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
