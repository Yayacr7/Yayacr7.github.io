// Caper Crew world: the museum map, doors, vents, collision, sight and paths.
// Pure data and maths (no drawing), so the logic tests can run it in Node.
// 1 grid cell = 1 metre. x grows east, z grows south.
// The museum was first laid out on a 52 x 40 grid; S scales that layout up
// (players asked for more room to move). Rooms, halls and doors grow; furniture
// keeps its size and moves with its room; spots next to things keep their offset.
export const S = 1.75;
const sc = (v) => Math.round(v * S);
const rect = (r) => ({ ...r, x: sc(r.x), z: sc(r.z), w: sc(r.x + r.w) - sc(r.x), h: sc(r.z + r.h) - sc(r.z) });
const prop = (p) => ({ ...p, x: Math.round((p.x + p.w / 2) * S - p.w / 2), z: Math.round((p.z + p.h / 2) * S - p.h / 2) });
const pt = (p) => ({ ...p, x: +(p.x * S).toFixed(2), z: +(p.z * S).toFixed(2) });
// keep a spot's offset from the middle of the thing it belongs to
const near = (orig, now, p) => ({ ...p, x: +(now.x + now.w / 2 + p.x - (orig.x + orig.w / 2)).toFixed(2), z: +(now.z + now.h / 2 + p.z - (orig.z + orig.h / 2)).toFixed(2) });
export const GW = sc(52);
export const GH = sc(40);

const ROOMS0 = [
  { id: 'gallery', name: 'Gem Gallery', x: 2, z: 2, w: 14, h: 12, floor: [0x9a6cf0, 0x8a5ce0], accent: 0xffd84a },
  { id: 'vault', name: 'Vault', x: 19, z: 2, w: 14, h: 10, floor: [0x6f8fbf, 0x6383b3], accent: 0xffc93a },
  { id: 'dino', name: 'Dino Hall', x: 36, z: 2, w: 14, h: 12, floor: [0xf0cf8e, 0xe6c27c], accent: 0x6fdc8c },
  { id: 'security', name: 'Security Room', x: 2, z: 19, w: 10, h: 8, floor: [0x4a5a86, 0x42517b], accent: 0x3fe0ff },
  { id: 'art', name: 'Art Wing', x: 40, z: 19, w: 10, h: 11, floor: [0xffb0c8, 0xf5a2bc], accent: 0xff6fa8 },
  { id: 'lobby', name: 'Lobby', x: 18, z: 22, w: 16, h: 12, floor: [0xfff1d6, 0x63d6c6], accent: 0xff8a3d },
  { id: 'dock', name: 'Loading Dock', x: 2, z: 31, w: 14, h: 7, floor: [0x8d93a3, 0x858b9b], accent: 0xffd23f },
];
export const ROOMS = ROOMS0.map(rect);
export const HALL_NAME = 'Hallway';

// Halls and doorways joining the rooms. The Art Wing's hall door is jammed
// (only Mini gets in, through the vent), and Security has no back door to the
// dock any more: Mini's vent goes there instead.
export const LINKS = ([
  { x: 2, z: 15, w: 48, h: 3 }, // the long hallway
  { x: 8, z: 14, w: 3, h: 1 }, // gallery door (locked)
  { x: 24, z: 12, w: 4, h: 3 }, // vault door (locked)
  { x: 41, z: 14, w: 3, h: 1 }, // dino door
  { x: 9, z: 18, w: 2, h: 1 }, // security door (locked)
  { x: 24, z: 18, w: 4, h: 4 }, // lobby door
  { x: 16, z: 32, w: 2, h: 3 }, // dock to lobby
]).map(rect);

// Doors and the laser gate block walking (and doors block sight) until opened.
const DOORS0 = [
  { id: 'gallery', name: 'Gem Gallery door', x: 8, z: 14, w: 3, h: 1, by: 'lock', spot: { x: 9.5, z: 15.9 } },
  { id: 'vault', name: 'Vault door', x: 24, z: 13, w: 4, h: 1, by: 'lock', spot: { x: 26.0, z: 15.4 } },
  { id: 'security', name: 'Security door', x: 9, z: 18, w: 2, h: 1, by: 'lock', spot: { x: 10.0, z: 16.9 } },
];
// the spot to stand on keeps its distance from the door, inside the (wider) hall
export const DOORS = DOORS0.map((d) => { const r = rect(d); return { ...r, spot: near(d, r, d.spot) }; });
export const LASERS = rect({ x: 34, z: 15, w: 2, h: 3 }); // across the hallway, east of the lobby door
export const JAMMED = (() => { const r = rect({ x: 43, z: 18, w: 3, h: 1 }); return { x: r.x, z: r.z, w: r.w }; })(); // the Art Wing's stuck door (a wall now)

// Furniture that blocks walking. Cells are x, z, w, h.
const PROPS0 = [
  { type: 'stand', x: 4, z: 4, w: 1, h: 1 }, { type: 'stand', x: 7, z: 4, w: 1, h: 1 },
  { type: 'stand', x: 10, z: 4, w: 1, h: 1 }, { type: 'stand', x: 13, z: 4, w: 1, h: 1 },
  { type: 'vaultDoor', x: 24, z: 2, w: 4, h: 1 },
  { type: 'gold', x: 20, z: 3, w: 2, h: 2 }, { type: 'gold', x: 30, z: 3, w: 2, h: 2 },
  { type: 'bags', x: 20, z: 8, w: 1, h: 1 }, { type: 'bags', x: 31, z: 8, w: 1, h: 1 },
  { type: 'dino', x: 40, z: 4, w: 6, h: 4 },
  { type: 'plant', x: 36, z: 2, w: 1, h: 1 }, { type: 'plant', x: 49, z: 2, w: 1, h: 1 },
  { type: 'plant', x: 36, z: 13, w: 1, h: 1 }, { type: 'plant', x: 49, z: 13, w: 1, h: 1 },
  { type: 'monitors', x: 3, z: 19, w: 6, h: 1 },
  { type: 'desk', x: 4, z: 20, w: 4, h: 1 },
  { type: 'panel', x: 11, z: 22, w: 1, h: 1 },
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
];
// the four gem stands are spaced evenly across the bigger Gem Gallery
const STAND_X = [7, 11, 15, 19], STAND_Z = 6;
export const PROPS = PROPS0.filter((p) => p.type !== 'stand').map(prop)
  .concat(STAND_X.map((x) => ({ type: 'stand', x, z: STAND_Z, w: 1, h: 1 })))
  // extra furniture for the bigger rooms (kept clear of paths, doors and pick-up spots)
  .concat([
    { type: 'plant', x: 3, z: 3, w: 1, h: 1 }, { type: 'plant', x: 23, z: 3, w: 1, h: 1 }, { type: 'plant', x: 3, z: 20, w: 1, h: 1 }, { type: 'plant', x: 23, z: 20, w: 1, h: 1 },
    { type: 'bench', x: 16, z: 13, w: 3, h: 1 },
    { type: 'bench', x: 56, z: 18, w: 3, h: 1 }, { type: 'bench', x: 70, z: 18, w: 3, h: 1 },
    { type: 'plant', x: 60, z: 29, w: 1, h: 1 }, { type: 'plant', x: 74, z: 44, w: 1, h: 1 },
    { type: 'plant', x: 3, z: 40, w: 1, h: 1 },
  ]);
const VAN0 = PROPS0.find((p) => p.type === 'van'), VANP = PROPS.find((p) => p.type === 'van');
const DESK0 = PROPS0.find((p) => p.type === 'desk'), DESKP = PROPS.find((p) => p.type === 'desk');

// The four gems (one is real) sit on the stands; you grab from in front.
export const GEM_SPOTS = STAND_X.map((x) => ({ x: x + 0.5, z: STAND_Z + 1.9, sx: x + 0.5, sz: STAND_Z + 0.5 }));
// In the final heist the gems sit in the Vault instead.
const VSTAND_X = [33, 37, 41, 45], VSTAND_Z = 9;
export const VAULT_GEM_SPOTS = VSTAND_X.map((x) => ({ x: x + 0.5, z: VSTAND_Z + 1.9, sx: x + 0.5, sz: VSTAND_Z + 0.5 }));
export const VAULT_STANDS = VSTAND_X.map((x) => ({ x, z: VSTAND_Z, w: 1, h: 1 }));
export const GEM_COLORS = [
  { id: 'red', name: 'red', hex: 0xff4b6a }, { id: 'blue', name: 'blue', hex: 0x4b9bff },
  { id: 'green', name: 'green', hex: 0x3fe08a }, { id: 'purple', name: 'purple', hex: 0xb06bff },
];
export const STANDS = [
  { id: 'gold', name: 'gold', hex: 0xffc93a }, { id: 'silver', name: 'silver', hex: 0xd6dce8 },
  { id: 'wood', name: 'wooden', hex: 0xa8754a }, { id: 'stone', name: 'stone', hex: 0x8d93a3 },
];
// the gem cameras sit on the room's south wall, in the middle, looking north
const GAL = ROOMS.find((r) => r.id === 'gallery'), VLT = ROOMS.find((r) => r.id === 'vault');
export const GALLERY_CAM = { x: GAL.x + GAL.w / 2, y: 3.3, z: GAL.z + GAL.h - 1.6, room: 'gallery' };
export const VAULT_CAM = { x: VLT.x + VLT.w / 2, y: 3.3, z: VLT.z + VLT.h - 0.6, room: 'vault' };
export const CAM_RANGE = 9.5 * S; // how far a gem camera sees
// the Vault's second lock (double-lock heists), in the hall just east of the Vault door
const VDOOR = DOORS.find((d) => d.id === 'vault');
export const KEYPAD = { x: VDOOR.x + VDOOR.w + 0.6, z: LINKS[0].z + 0.4 };

// Clue notes, one per gadget-gated room.
export const CLUE_SPOTS = [
  { room: 'vault', x: 22.0, z: 9.2 },
  { room: 'art', x: 47.6, z: 22.0 },
  { room: 'dino', x: 43.0, z: 9.2 },
].map(pt);
export const TERMINAL = near(DESK0, DESKP, { x: 6.0, z: 21.6 }); // Byte hacks this in the Security Room

// Vents: only Mini fits. Each pair links two rooms.
export const VENTS = [
  { id: 'dock', x: 10.5, z: 31.6, to: 'security' }, { id: 'security', x: 10.5, z: 25.4, to: 'dock' },
  { id: 'lobby', x: 33.3, z: 25.5, to: 'art' }, { id: 'art', x: 40.7, z: 25.5, to: 'lobby' },
].map(pt);

export const VAN = near(VAN0, VANP, { x: 8.8, z: 33.6 }); // getaway spot
export const VAN_HOME = { x: VANP.x + VANP.w / 2, z: VANP.z + VANP.h / 2 };
export const SPAWNS = [{ x: 9.4, z: 35.4 }, { x: 10.9, z: 35.8 }, { x: 8.0, z: 36.1 }].map((p) => near(VAN0, VANP, p));

export const GUARD_ROUTES = [
  [{ x: 4, z: 16.5 }, { x: 32.5, z: 16.5 }],
  [{ x: 19.2, z: 23.5 }, { x: 31.8, z: 23.5 }, { x: 31.8, z: 30.5 }, { x: 19.2, z: 30.5 }],
  [{ x: 3.2, z: 11.2 }, { x: 14.8, z: 11.2 }],
  [{ x: 37, z: 16.5 }, { x: 48.5, z: 16.5 }],
  [{ x: 20.6, z: 10.2 }, { x: 31.2, z: 10.2 }], // inside the Vault (final heist)
].map((r) => r.map(pt));
// Posted guards stand still and look round on a steady rhythm: they watch the
// way in, then turn to check the wall behind them. watch/away: where they look
// (a point in the room); the Dino Hall post guards its clue note (heists 2-5),
// the Art Wing post is a ranked twist (Diamond and up).
export const POSTS = {
  dino: { ...pt({ x: 40.3, z: 11.1 }), watch: pt({ x: 43.4, z: 11.4 }), away: pt({ x: 36.5, z: 11.1 }) },
  art: { ...pt({ x: 44.6, z: 20.9 }), watch: pt({ x: 48.0, z: 22.3 }), away: pt({ x: 40.6, z: 20.9 }) },
};
// In the final heist the Vault clue note moves to the Gem Gallery.
export const GALLERY_CLUE = pt({ room: 'gallery', x: 9.0, z: 9.5 });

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
const baseOpen = open.slice();
export const shut = new Uint8Array(GW * GH); // 1 = a closed door here (blocks sight too)

// Put every door and the lasers back to closed (start of a heist).
export function resetWorld(gemsInVault = false) {
  open.set(baseOpen);
  shut.fill(0);
  // the gem stands are furniture: four in the gallery, or four in the vault
  if (gemsInVault) { for (const p of PROPS) if (p.type === 'stand') fill(p, (c) => { open[c] = 1; }); for (const p of VAULT_STANDS) fill(p, (c) => { open[c] = 0; }); }
  for (const d of DOORS) setDoor(d.id, false);
  setLasers(true);
}
export function setDoor(id, isOpen) {
  const d = DOORS.find((x) => x.id === id);
  fill(d, (c) => { open[c] = isOpen ? baseOpen[c] : 0; shut[c] = isOpen ? 0 : 1; });
}
export function setLasers(on) { fill(LASERS, (c) => { open[c] = on ? 0 : baseOpen[c]; }); }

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
  // a body already pressed a little into a wall (path steps allow a small
  // overlap) is checked with that same small allowance, so it can step out
  const r = free(b.x, b.z) ? R : R - 0.1;
  if (dx && free(b.x + dx, b.z, r)) b.x += dx;
  else if (dx) { const s = Math.sign(dx) * 0.02; for (let i = 0; i < 12 && free(b.x + s, b.z, r); i++) b.x += s; }
  if (dz && free(b.x, b.z + dz, r)) b.z += dz;
  else if (dz) { const s = Math.sign(dz) * 0.02; for (let i = 0; i < 12 && free(b.x, b.z + s, r); i++) b.z += s; }
  // corner help: walking straight into the edge of a wall or table slips you
  // round it, if a small side-step (up to 0.35 m) would clear the way
  const step = Math.hypot(dx, dz);
  if (step > 1e-4) {
    const bz = Math.abs(dz) > Math.abs(dx) * 2 && !free(b.x, b.z + Math.sign(dz) * 0.03, r);
    const bx = Math.abs(dx) > Math.abs(dz) * 2 && !free(b.x + Math.sign(dx) * 0.03, b.z, r);
    if (bz || bx) {
      for (let off = 0.05; off <= 0.35; off += 0.05) {
        for (const sgn of [1, -1]) {
          const ox = bz ? sgn * off : 0, oz = bx ? sgn * off : 0;
          const ax = bz ? 0 : Math.sign(dx) * 0.03, az = bz ? Math.sign(dz) * 0.03 : 0;
          if (free(b.x + ox, b.z + oz, r) && free(b.x + ox + ax, b.z + oz + az, r)) {
            const k = Math.min(off, step) / off; // slide sideways at walking speed
            b.x += ox * k; b.z += oz * k;
            return;
          }
        }
      }
    }
  }
}

// Line of sight: walls and closed doors block it, furniture does not.
export function sees(ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az);
  const n = Math.ceil(d / 0.25);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = ax + (bx - ax) * t, z = az + (bz - az) * t;
    if (!isWalk(x, z) || shut[cellAt(x, z)]) return false;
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

// for other modules' hand-placed spots (cutscene cameras, staff, loot)
export { pt as scalePoint };
