// Caper Crew progression: XP, levels, unlocks and badges. Saved on this
// device only (localStorage), versioned, and safe if storage is blocked.

export const XP = { task: 10, fix: 15, report: 5, catchMole: 60, escape: 50, win: 40, play: 15, noWrongVote: 20 };

// XP needed to go from level n to n+1 grows slowly so early levels come fast.
export function xpForLevel(n) { return 80 + (n - 1) * 40; }
export function levelFromXp(xp) {
  let lv = 1, need = xpForLevel(1), left = xp;
  while (left >= need && lv < 30) { left -= need; lv++; need = xpForLevel(lv); }
  return { level: lv, into: left, need };
}

// What each level unlocks. Level 1 starts with 4 colours and 2 hats.
export const UNLOCKS = [
  { level: 1, colors: ['red', 'blue', 'green', 'yellow'], hats: ['beanie', 'cap'] },
  { level: 2, colors: ['pink'], hats: ['cat'] },
  { level: 3, colors: ['orange'], hats: ['headphones'] },
  { level: 4, colors: ['purple'], hats: [] },
  { level: 5, colors: [], hats: ['tophat'] },
  { level: 6, colors: ['cyan'], hats: [] },
  { level: 7, colors: [], hats: ['propeller'] },
];
export const TITLES = [
  { level: 1, name: 'Rookie' }, { level: 3, name: 'Sneaky' }, { level: 5, name: 'Detective' },
  { level: 7, name: 'Mastermind' }, { level: 10, name: 'Legend' },
];
export function titleFor(level) { let t = TITLES[0].name; for (const x of TITLES) if (level >= x.level) t = x.name; return t; }
export function unlockedAt(level) {
  const colors = [], hats = [];
  for (const u of UNLOCKS) if (level >= u.level) { colors.push(...u.colors); hats.push(...u.hats); }
  return { colors, hats };
}
export function unlockLevel(kind, id) {
  for (const u of UNLOCKS) if (u[kind].includes(id)) return u.level;
  return 99;
}

// Work out the XP lines for one finished round.
export function roundXp(h) {
  const r = h.result, lines = [];
  lines.push(['Played a heist', XP.play]);
  if (h.stats.tasks) lines.push([`${h.stats.tasks} task${h.stats.tasks > 1 ? 's' : ''}`, h.stats.tasks * XP.task]);
  if (h.playerFixes) lines.push([`Fixed the alarm${h.playerFixes > 1 ? ' x' + h.playerFixes : ''}`, h.playerFixes * XP.fix]);
  if (h.playerReports) lines.push(['Reported a bubble', h.playerReports * XP.report]);
  if (r && r.crewWins) {
    if (r.kind === 'caught') lines.push(['Caught the Mole', XP.catchMole]);
    if (r.kind === 'escaped') lines.push(['Got away in the van', XP.escape]);
    lines.push(['Crew wins', XP.win]);
    if (!h.stats.wrongVotes) lines.push(['No wrong votes', XP.noWrongVote]);
  }
  return { lines, total: lines.reduce((s, l) => s + l[1], 0) };
}

const KEY = 'capercrew.save.v1';
const DEFAULT = { v: 1, xp: 0, wins: 0, plays: 0, molesCaught: 0, escapes: 0, color: 'orange', hat: 'beanie', skin: null, seenIntro: false, settings: { volume: 0.7, gfx: 'auto', reduced: null, fps: false, difficulty: 'easy' } };

export function load(storage = safeStorage()) {
  try {
    const raw = storage && storage.getItem(KEY);
    if (!raw) return clone(DEFAULT);
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object' || typeof d.xp !== 'number') return clone(DEFAULT);
    const out = { ...clone(DEFAULT), ...d, settings: { ...DEFAULT.settings, ...(d.settings || {}) } };
    out.xp = Math.max(0, Math.min(1e7, Math.floor(out.xp)));
    return out;
  } catch { return clone(DEFAULT); }
}
export function save(data, storage = safeStorage()) {
  try { storage && storage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; }
}
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function safeStorage() { try { return window.localStorage; } catch { return null; } }
