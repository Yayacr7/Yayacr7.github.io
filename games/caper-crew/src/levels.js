// Caper Crew: the five heists of the story, the daily heist, and the
// "who swapped the gems?" case. Pure data and maths (no drawing).
import { scalePoint, S } from './world.js';

// Every heist happens in the same museum building; each one adds a new trick.
export const LEVELS = [
  {
    n: 1, name: 'Sunny Hills Museum', sky: 'sunset', guards: [0, 2],
    trick: 'Learn the ropes: two guards, and a gem camera that only looks when you grab.',
    gemRoom: 'gallery', sweep: false, vaultHack: false, logAll: true,
  },
  {
    n: 2, name: 'Moonlight Museum', sky: 'night', guards: [0, 1, 2, 3],
    trick: 'Night shift: more guards, in the Lobby and the east hall.',
    gemRoom: 'gallery', sweep: false, vaultHack: false, logAll: true,
  },
  {
    n: 3, name: 'The Watching Eye', sky: 'dawn', guards: [0, 1, 2, 3],
    trick: 'The gem camera sweeps the Gem Gallery. Walk in while it is on and it sees you.',
    gemRoom: 'gallery', sweep: true, vaultHack: false, logAll: false,
  },
  {
    n: 4, name: 'Double Lock', sky: 'night', guards: [0, 1, 2, 3],
    trick: 'The Vault has two locks: Pip picks it, then Byte hacks its keypad.',
    gemRoom: 'gallery', sweep: true, vaultHack: true, logAll: false, fastGuards: true,
  },
  {
    n: 5, name: 'The Golden Vault', sky: 'storm', guards: [0, 1, 2, 3, 4],
    trick: 'The final heist: the gems are in the double-locked Vault, with its own guard and camera.',
    gemRoom: 'vault', sweep: true, vaultHack: true, logAll: false, fastGuards: true,
  },
];

// The museum staff. One of them swapped the real gem with candy fakes.
export const SUSPECTS = [
  { id: 'gus', name: 'Gus', job: 'night guard', color: 0x3d5aa8, hat: 'cap', noMask: true },
  { id: 'cleo', name: 'Cleo', job: 'cleaner', color: 0x2fbf8a, hat: 'beanie', noMask: true },
  { id: 'theo', name: 'Theo', job: 'tour guide', color: 0xff9a3c, hat: 'tophat', noMask: true },
  { id: 'raven', name: 'Raven', job: 'rival thief', color: 0x4a3a6a, hat: 'cat', noMask: false },
];
// Their lines: Gus is sleepy, Cleo talks to her mop, Theo gives tours, Raven shows off.
export const SUSPECT_LINES = [
  ['Zzz... huh? I was guarding the {r}. With my eyes shut.', 'The {r}! My flashlight saw it all. It was off.', 'Snore... I mean, I was in the {r}!'],
  ['Me and Moppy were in the {r}. Moppy says hi!', 'The {r}. I mopped it so shiny. Say cheese!', 'Moppy and I were in the {r}. Right, Moppy?'],
  ['On your left: me! In the {r}! All night!', 'Fun fact: I was in the {r}. Tours start at nine!', 'Welcome to the {r}! That is where I was!'],
  ['Me? The {r}, obviously. Too fancy for candy.', 'I was in the {r}. Posing. Someone has to.', 'The {r}. I only steal the spotlight.'],
];
// Each one's cartoon voice: base pitch (Hz) and wave.
export const SUSPECT_VOICES = [{ f: 140, w: 'triangle' }, { f: 420, w: 'sine' }, { f: 300, w: 'square' }, { f: 230, w: 'sawtooth' }];
// Where the suspects wait (the middle of the Lobby).
export const SUSPECT_SPOTS = [{ x: 23.2, z: 24.9 }, { x: 28.8, z: 24.9 }, { x: 23.2, z: 29.3 }, { x: 28.8, z: 29.3 }].map(scalePoint);
export const CASE_ROOMS = ['Gem Gallery', 'Vault', 'Dino Hall', 'Art Wing'];

// Build the case: each suspect says which room they were in at 9 pm (all
// different). The swapper lied: the camera log shows their room was empty.
// Log pages: with logAll the Security computer prints the whole log; else it
// prints one page and the other three pages are tucked in with the clue notes.
export function makeCase(r, level) {
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rooms = shuffle(CASE_ROOMS.slice());
  const culprit = Math.floor(r() * SUSPECTS.length);
  // each staff member says it their own silly way (the room is the clue; the
  // line is picked from the level number, so the random numbers stay the same)
  const claims = SUSPECTS.map((s, i) => ({ who: i, room: rooms[i], text: SUSPECT_LINES[i][(level.n || 1) % SUSPECT_LINES[i].length].replace('{r}', rooms[i]) }));
  const entries = rooms.map((room, i) => ({ room, empty: i === culprit }));
  const order = shuffle(entries.slice());
  const pages = level.logAll ? [order] : order.map((e) => [e]);
  // page 0 comes from the Security computer; pages 1..3 sit with clue notes 0..2
  return { culprit, claims, pages };
}
export function logLine(e) { return `Camera log, 9 pm: the ${e.room} was ${e.empty ? 'EMPTY' : 'busy (someone was there)'}.`; }

// Which suspects are proven to have lied, from what has been found so far.
export function liars(cs, talked, pagesFound) {
  const empty = new Set();
  cs.pages.forEach((p, i) => { if (pagesFound[i]) for (const e of p) if (e.empty) empty.add(e.room); });
  return cs.claims.filter((c) => talked[c.who] && empty.has(c.room)).map((c) => c.who);
}

// The daily heist: the same for everyone on the same day (UTC), no server.
export function dayKey(d = new Date()) { return d.toISOString().slice(0, 10); }
export function dailySeed(key) {
  let h = 2166136261;
  for (const ch of 'caper-daily:' + key) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function dailyLevel(key) { return LEVELS[1 + (dailySeed(key) % 4)]; } // one of heists 2-5

// Three challenges a day, the same for everyone.
export const CHALLENGES = [
  { id: 'ghost', text: 'Finish a heist without anyone getting caught', test: (r) => r.caught === 0 },
  { id: 'eyes', text: 'Grab the real gem on the first try', test: (r) => r.wrongGrabs === 0 },
  { id: 'case', text: 'Name the gem swapper correctly', test: (r) => r.solved },
  { id: 'quick', text: 'Finish a heist in under 4 minutes', test: (r) => r.time < 240 },
  { id: 'tricky', text: 'Finish a heist on Tricky', test: (r) => r.tricky },
  { id: 'daily', text: 'Finish the daily heist', test: (r) => r.daily },
  { id: 'vents', text: 'Use Mini\'s vents 3 times in one heist', test: (r) => r.vents >= 3 },
];
export function challengesFor(key) {
  let s = dailySeed(key);
  const pool = CHALLENGES.slice(), out = [];
  while (out.length < 3) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; out.push(pool.splice(s % pool.length, 1)[0]); }
  return out;
}

// Heist challenges: three for each story heist, kept forever once done.
// Each pays CH_REWARD coins and XP once; all 15 unlock the Gold suit.
// Checked against the test bot: every one has been done by a bot run.
export const CH_REWARD = { coins: 40, xp: 30 };
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const C = {
  loot6: { short: 'All 6 loot', text: 'Grab all 6 loot pieces and escape', test: (r) => r.lootFound >= 6 },
  loot80: { short: '80+ loot', text: 'Bring home 80 or more coins of loot', test: (r) => r.loot >= 80 },
  speed: (s) => ({ short: `Under ${mmss(s)}`, text: `Escape in under ${mmss(s)}`, test: (r) => r.time < s }),
  shook: (n) => ({ short: n > 1 ? `Shake off ${n}` : 'Shake one off', text: n > 1 ? `Shake off ${n} chasing guards` : 'Shake off a chasing guard', test: (r) => r.shook >= n }),
  case: { short: 'Case closed', text: 'Name the gem swapper', test: (r) => r.solved },
  tricky: { short: 'On Tricky', text: 'Escape on Tricky', test: (r) => r.tricky },
  stars: { short: '3 stars', text: 'Get all 3 stars (nobody caught, real gem first try)', test: (r) => r.stars === 3 },
};
const ids = (n, list) => list.map(([id, c]) => ({ ...c, id: `${n}.${id}` }));
export const HEIST_CHALLENGES = {
  1: ids(1, [['loot6', C.loot6], ['speed', C.speed(180)], ['shook', C.shook(1)]]),
  2: ids(2, [['loot80', C.loot80], ['case', C.case], ['speed', C.speed(180)]]),
  3: ids(3, [['loot6', C.loot6], ['tricky', C.tricky], ['stars', C.stars]]),
  4: ids(4, [['shook2', C.shook(2)], ['speed', C.speed(180)], ['case', C.case]]),
  5: ids(5, [['loot80', C.loot80], ['speed', C.speed(150)], ['stars', C.stars]]),
};
export const CH_TOTAL = Object.values(HEIST_CHALLENGES).reduce((s, l) => s + l.length, 0);

// Score for the leaderboard (0-5000): stars, the case, and speed.
export function heistScore(r) {
  const speed = Math.round(Math.max(0, Math.min(1, (600 - r.time) / 540)) * 1000);
  return r.stars * 1000 + (r.solved ? 1000 : 0) + speed;
}

// Medals: each heist keeps your best score, and the score earns a medal.
// Diamond needs 3 stars, the case solved and a fast getaway.
export const MEDALS = [
  { id: 'bronze', name: 'Bronze', at: 2000 }, { id: 'silver', name: 'Silver', at: 3000 },
  { id: 'gold', name: 'Gold', at: 4000 }, { id: 'diamond', name: 'Diamond', at: 4600 },
];
export function medalFor(score) { let m = null; for (const x of MEDALS) if (score >= x.at) m = x; return m; }
export function nextMedal(score) { return MEDALS.find((x) => score < x.at) || null; }

// ---------------- Loot and gadgets (the depth layer) ----------------
// Bonus loot: 6 pieces a heist, picked by the heist's seed from these spots.
// A piece pays more the riskier it is: 25 near a guard's route in this heist,
// 15 behind a lock or a vent, 10 anywhere else. A caught kid drops what they
// carry (it goes back to its spot); loot counts only when the crew escapes.
export const LOOT_SPOTS = [
  { x: 6.0, z: 16.5, kind: 'coins' }, { x: 21.0, z: 16.8, kind: 'pearl' }, { x: 45.5, z: 16.5, kind: 'coins' },
  { x: 21.0, z: 25.0, kind: 'statue' }, { x: 30.5, z: 29.2, kind: 'coins' }, { x: 13.5, z: 34.6, kind: 'coins' },
  { x: 8.5, z: 24.6, kind: 'pearl' }, { x: 38.0, z: 10.5, kind: 'statue' }, { x: 47.5, z: 10.0, kind: 'coins' },
  { x: 42.0, z: 21.0, kind: 'pearl' }, { x: 47.0, z: 28.5, kind: 'statue' }, { x: 3.5, z: 9.5, kind: 'coins' },
  { x: 14.5, z: 8.5, kind: 'pearl' }, { x: 28.5, z: 9.5, kind: 'statue' },
].map(scalePoint);
export const LOOT_NAMES = { coins: 'gold coins', pearl: 'a giant pearl', statue: 'a tiny gold statue' };
const LOCKED_ROOMS = ['gallery', 'vault', 'security', 'art'];
function segDist(px, pz, a, b) {
  const vx = b.x - a.x, vz = b.z - a.z, l2 = vx * vx + vz * vz || 1;
  const t = Math.max(0, Math.min(1, ((px - a.x) * vx + (pz - a.z) * vz) / l2));
  return Math.hypot(px - (a.x + vx * t), pz - (a.z + vz * t));
}
// routes: the guard routes active in this heist; roomIdAt(x, z): the room id there (or null)
export function lootValue(s, routes, roomIdAt) {
  for (const r of routes) for (let i = 0; i < r.length; i++) {
    if (r.length === 2 && i === 1) break;
    if (segDist(s.x, s.z, r[i], r[(i + 1) % r.length]) < 2.6 * S) return 25;
  }
  return LOCKED_ROOMS.includes(roomIdAt(s.x, s.z)) ? 15 : 10;
}
export function makeLoot(r, routes, roomIdAt) {
  const spots = LOOT_SPOTS.map((s, i) => ({ ...s, i, value: lootValue(s, routes, roomIdAt) }));
  for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  // always at least 2 risky pieces when the heist has them
  const risky = spots.filter((s) => s.value === 25), rest = spots.filter((s) => s.value !== 25);
  const pick = [...risky.slice(0, 2), ...rest.slice(0, 4)];
  while (pick.length < 6 && risky.length > pick.filter((s) => s.value === 25).length) pick.push(risky[pick.filter((s) => s.value === 25).length]);
  return pick.slice(0, 6).map((s) => ({ ...s, gone: false, by: -1 }));
}

// Gadgets bought in the Crew Shop with loot coins. You bring at most 2.
// Level 2 is the upgrade. Prices are in coins (a careful heist earns 40-70).
export const GADGETS = [
  { id: 'duck', name: 'Decoy Duck', price: 50, up: 150, active: true,
    what: 'Throw a squeaky duck. Guards who hear it walk over and stare at it for a few seconds.',
    lv2: 'Two ducks per heist.' },
  { id: 'smoke', name: 'Smoke Puff', price: 110, up: 150, active: true,
    what: 'Pop a cloud of purple smoke. Guards cannot see into it or through it, so a chase loses you.',
    lv2: 'Two puffs per heist.' },
  { id: 'socks', name: 'Sneaky Socks', price: 140, up: 150, active: false,
    what: 'Always on: guards spot the whole crew from 1 m closer.',
    lv2: 'Even quieter: 1.6 m closer.' },
];
export const MAX_SLOTS = 2;
export const DUCK = { range: 9, hear: 13, time: 7 }; // throw distance, hearing radius, seconds it squeaks
export const SMOKE = { r: 3.2, time: 6 };
export function socksCut(level) { return level >= 2 ? 1.6 : level >= 1 ? 1.0 : 0; }

// The player just above you on the board (the next one to beat).
export function rivalAbove(entries, me) {
  let best = null;
  for (const e of entries || []) if (e && e.rank < me.rank && e.score > me.score && (!best || e.rank > best.rank)) best = e;
  return best;
}
