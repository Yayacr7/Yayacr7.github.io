// What there is to do on each island besides the sign (pure data and rules, no drawing).
//  - a "wonder": step on the glowing pad and the landmark comes alive (fx in extras.js)
//  - a friend: a toy animal that lives there
//  - three keepsakes (stars) hidden round the island
import { SIGN, SPAWN, MAILBOX, isBlocked } from './models.js';

const W = (verb, fx, o = {}) => ({ verb, fx, ...o });
const A = (animal, name) => ({ animal, name });
export const ISLAND_PLAY = {
  eiffel: [W('Light it up', 'sparkle', { sky: 'night', colors: [0xffe9a8, 0xffffff] }), A('poodle', 'Coco')],
  bigben: [W('Ring the bell', 'rings', { sound: 'bell' }), A('corgi', 'Biscuit')],
  towerbridge: [W('Raise the bridge', 'lift', { sound: 'whoosh' }), A('fox', 'Rusty')],
  colosseum: [W('Hear the crowd', 'confetti', { colors: [0xd1495b, 0xf2c14e, 0xffffff] }), A('cat', 'Luna')],
  pisa: [W('Give it a push', 'lean', { sound: 'boing' }), A('pigeon', 'Pippo')],
  sagrada: [W('Let the colours in', 'sparkle', { colors: [0xff5f6d, 0xffc371, 0x47c9af, 0x5b8def, 0xb66dff] }), A('lizard', 'Gala')],
  parthenon: [W('Watch the sunset', 'sun', { sky: 'warm' }), A('owl', 'Sophia')],
  stonehenge: [W('Call the sunrise', 'sun', { sky: 'warm' }), A('sheep', 'Pebble')],
  neuschwanstein: [W('Start the fireworks', 'fireworks', { sky: 'night' }), A('swan', 'Elsa')],
  brandenburg: [W('Light the gate', 'sparkle', { sky: 'night', colors: [0xffd27a, 0xfff3d0] }), A('bear', 'Bruno')],
  stbasil: [W('Let it snow', 'snow'), A('cat', 'Misha')],
  montstmichel: [W('Call the tide', 'tide', { sound: 'wave' }), A('sheep', 'Marin')],
  hoankiem: [W('Float the lanterns', 'lanterns', { sky: 'night' }), A('turtle', 'Rùa')],
  goldenbridge: [W('Bring the clouds', 'mist', { sound: 'wave' }), A('monkey', 'Bao')],
  halong: [W('Sail the boat', 'sail', { sound: 'wave' }), A('crab', 'Snip')],
  greatwall: [W('Light the beacons', 'lanterns', { sky: 'night' }), A('panda', 'Bamboo')],
  forbidden: [W('Light the lanterns', 'lanterns', { sky: 'night' }), A('cat', 'Ginger')],
  fuji: [W('Bring the blossoms', 'petals'), A('monkey', 'Yuki')],
  fushimi: [W('Ring the shrine bell', 'rings', { sound: 'bell' }), A('fox', 'Kiko')],
  taj: [W('Wait for sunrise', 'sun', { sky: 'warm' }), A('elephant', 'Moti')],
  angkor: [W('Call the sunrise', 'sun', { sky: 'warm' }), A('monkey', 'Dara')],
  petronas: [W('Light the towers', 'sparkle', { sky: 'night', colors: [0xffffff, 0xbfe6ff] }), A('hornbill', 'Beaky')],
  marinabay: [W('Start the light show', 'fireworks', { sky: 'night' }), A('otter', 'Splash')],
  burj: [W('Start the fountain', 'splash', { sound: 'wave' }), A('camel', 'Dune')],
  petra: [W('Light the candles', 'sparkle', { sky: 'night', colors: [0xffb45a, 0xffd98a], low: true }), A('camel', 'Rosie')],
  giza: [W('Bring out the stars', 'stars', { sky: 'night' }), A('camel', 'Cairo')],
  victoria: [W('Find the rainbow', 'rainbow', { sound: 'wave' }), A('elephant', 'Tembo')],
  kilimanjaro: [W('Let it snow', 'snow'), A('giraffe', 'Twiga')],
  tablemtn: [W('Lay the cloud cloth', 'mist', { sound: 'wave' }), A('penguin', 'Waddle')],
  djenne: [W('Call the birds', 'birds', { sound: 'chirp' }), A('goat', 'Kola')],
  liberty: [W('Light the torch', 'sparkle', { sky: 'night', colors: [0xffd27a, 0xffffff] }), A('squirrel', 'Nutmeg')],
  goldengate: [W('Roll in the fog', 'mist', { sound: 'wave' }), A('sealion', 'Barker')],
  grandcanyon: [W('Shout hello', 'rings', { sound: 'echo' }), A('bighorn', 'Clip')],
  cntower: [W('Light the tower', 'sparkle', { sky: 'night', colors: [0xff5f6d, 0xffffff, 0x5b8def] }), A('raccoon', 'Bandit')],
  niagara: [W('Find the rainbow', 'rainbow', { sound: 'wave' }), A('beaver', 'Maple')],
  chichen: [W('Clap for an echo', 'rings', { sound: 'chirp' }), A('lizard', 'Sol')],
  christ: [W('Start the carnival', 'confetti', { colors: [0x2f9e57, 0xffd23f, 0x3d8bff, 0xff5fb0] }), A('toucan', 'Tuca')],
  machupicchu: [W('Call the clouds', 'mist', { sound: 'wave' }), A('llama', 'Paco')],
  moai: [W('Bring out the stars', 'stars', { sky: 'night' }), A('horse', 'Vai')],
  iguazu: [W('Find the rainbow', 'rainbow', { sound: 'wave' }), A('toucan', 'Mango')],
  sydneyopera: [W('Light the sails', 'sparkle', { sky: 'night', colors: [0xff5fb0, 0x47c9ff, 0xb66dff, 0xffd23f] }), A('cockatoo', 'Kiki')],
  uluru: [W('Watch it glow', 'sun', { sky: 'warm' }), A('kangaroo', 'Joey')],
  milford: [W('Sail the boat', 'sail', { sound: 'wave' }), A('penguin', 'Tawa')],
};
export const wonderOf = (id) => ISLAND_PLAY[id][0];
export const friendOf = (id) => ISLAND_PLAY[id][1];

// ---------------- where you can walk ----------------
const STEP = 0.5;
const key = (i, j) => i * 1000 + j;
// every spot you can reach on foot from the dock, on a half-metre grid
export function walkCells(foot) {
  const cells = new Map(), i0 = Math.round(SPAWN.x / STEP), j0 = Math.round(SPAWN.z / STEP), q = [[i0, j0]];
  cells.set(key(i0, j0), { x: i0 * STEP, z: j0 * STEP });
  while (q.length) {
    const [i, j] = q.pop();
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = key(i + a, j + b), x = (i + a) * STEP, z = (j + b) * STEP;
      if (cells.has(k) || isBlocked(foot, x, z)) continue;
      cells.set(k, { x, z }); q.push([i + a, j + b]);
    }
  }
  return cells;
}
export function lineClear(foot, a, b) {
  const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.15);
  for (let i = 1; i <= n; i++) if (isBlocked(foot, a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false;
  return true;
}
function nearCell(cells, p) {
  let best = null, bd = 1e9;
  for (const [k, c] of cells) { const d = (c.x - p.x) ** 2 + (c.z - p.z) ** 2; if (d < bd) { bd = d; best = k; } }
  return best;
}
// a walkable way from a to b (or to the closest spot you can reach): a list of points
export function findRoute(foot, cells, a, b) {
  if (lineClear(foot, a, b)) return [{ x: b.x, z: b.z }];
  const s = nearCell(cells, a), t = nearCell(cells, b), from = new Map([[s, null]]);
  let q = [s];
  while (q.length && !from.has(t)) {
    const nq = [];
    for (const k of q) for (const d of [1000, -1000, 1, -1]) if (cells.has(k + d) && !from.has(k + d)) { from.set(k + d, k); nq.push(k + d); }
    q = nq;
  }
  const pts = [];
  for (let k = t; k !== null && k !== undefined; k = from.get(k)) pts.unshift(cells.get(k));
  // pull the string tight, so it is not a staircase
  const out = []; let at = a, i = 0;
  while (i < pts.length) {
    let j = pts.length - 1;
    while (j > i && !lineClear(foot, at, pts[j])) j--;
    out.push(pts[j]); at = pts[j]; i = j + 1;
  }
  return out;
}
const far = (p, q, d) => Math.hypot(p.x - q.x, p.z - q.z) > d;
// where the pad, the friend and the three keepsakes go
export function placePlay(foot, cells, rng) {
  // the pad: as close to the landmark's front as you can walk
  let pad = { x: 0, z: 6.5 };
  for (let z = 6.5; z >= 4.4 && !isBlocked(foot, 0, z); z -= 0.1) pad = { x: 0, z };
  const list = [...cells.values()].filter((c) => far(c, SIGN, 3) && far(c, MAILBOX, 3) && far(c, pad, 2.6) && c.z < 9
    && !isBlocked(foot, c.x + 0.4, c.z) && !isBlocked(foot, c.x - 0.4, c.z) && !isBlocked(foot, c.x, c.z + 0.4) && !isBlocked(foot, c.x, c.z - 0.4));
  const taken = [];
  const pick = (ok) => {
    const free = list.filter((c) => taken.every((t) => far(c, t, 3))), good = free.filter(ok), l = good.length ? good : free;
    const c = l[Math.floor(rng() * l.length)]; taken.push(c); return { x: c.x, z: c.z };
  };
  const keeps = [pick((c) => c.z < -6), pick((c) => c.x < -6.5 && c.z > -4), pick((c) => c.x > 6.5 && c.z > -4)];
  const friend = pick((c) => Math.abs(c.x) > 3.5 && Math.abs(c.x) < 8 && c.z > 2.5);
  return { pad, keeps, friend };
}

// ---------------- progress ----------------
export function islandDone(save, id) {
  const p = (save.play && save.play[id]) || {}, keeps = [0, 1, 2].filter((i) => (p.k || 0) & (1 << i)).length;
  return { stamp: !!save.stamps[id], wonder: !!p.w, friend: !!p.f, keeps, all: !!save.stamps[id] && !!p.w && !!p.f && keeps === 3 };
}
