// Caper Crew: the five heists of the story, the daily heist, and the
// "who swapped the gems?" case. Pure data and maths (no drawing).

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
// Where the suspects wait (the middle of the Lobby).
export const SUSPECT_SPOTS = [{ x: 23.2, z: 24.9 }, { x: 28.8, z: 24.9 }, { x: 23.2, z: 29.3 }, { x: 28.8, z: 29.3 }];
export const CASE_ROOMS = ['Gem Gallery', 'Vault', 'Dino Hall', 'Art Wing'];

// Build the case: each suspect says which room they were in at 9 pm (all
// different). The swapper lied: the camera log shows their room was empty.
// Log pages: with logAll the Security computer prints the whole log; else it
// prints one page and the other three pages are tucked in with the clue notes.
export function makeCase(r, level) {
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rooms = shuffle(CASE_ROOMS.slice());
  const culprit = Math.floor(r() * SUSPECTS.length);
  const claims = SUSPECTS.map((s, i) => ({ who: i, room: rooms[i], text: `I was in the ${rooms[i]} all night. Ask anyone!` }));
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

// Score for the leaderboard (0-5000): stars, the case, and speed.
export function heistScore(r) {
  const speed = Math.round(Math.max(0, Math.min(1, (600 - r.time) / 540)) * 1000);
  return r.stars * 1000 + (r.solved ? 1000 : 0) + speed;
}
