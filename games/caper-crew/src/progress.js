// Caper Crew progression: XP, levels, unlocks and badges. Saved on this
// device only (localStorage), versioned, and safe if storage is blocked.

import { GADGETS, MAX_SLOTS } from './levels.js';

// ---------------- The Crew Shop ----------------
// What the next step for a gadget costs: buy (level 0 -> 1) or upgrade (1 -> 2).
export function nextCost(save, id) {
  const g = GADGETS.find((x) => x.id === id);
  const lv = save.gear[id] || 0;
  return !g || lv >= 2 ? null : lv === 0 ? g.price : g.up;
}
// Buy or upgrade. A gadget you buy goes into a free slot by itself.
export function buy(save, id) {
  const cost = nextCost(save, id);
  if (cost === null || save.coins < cost) return false;
  save.coins -= cost;
  save.gear[id] = (save.gear[id] || 0) + 1;
  if (save.gear[id] === 1 && save.loadout.length < MAX_SLOTS) save.loadout.push(id);
  return true;
}
// Bring it or leave it at home (at most 2). Returns false if both slots are full.
export function toggleLoadout(save, id) {
  if (!save.gear[id]) return false;
  const i = save.loadout.indexOf(id);
  if (i >= 0) { save.loadout.splice(i, 1); return true; }
  if (save.loadout.length >= MAX_SLOTS) return false;
  save.loadout.push(id);
  return true;
}
export function gearFor(save) { return Object.fromEntries(save.loadout.filter((id) => save.gear[id]).map((id) => [id, save.gear[id]])); }

export const XP = { play: 15, clue: 10, gadget: 10, escape: 50, firstTry: 25, noCatch: 20, solved: 40, challenge: 30 };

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
  { level: 7, name: 'Mastermind' }, { level: 10, name: 'Legend' }, { level: 14, name: 'Gem Whisperer' },
  { level: 18, name: 'Grand Legend' },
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

// Work out the XP lines for one finished heist.
export function roundXp(h) {
  const r = h.result, lines = [];
  lines.push(['Played a heist', XP.play]);
  const clues = h.found.filter(Boolean).length;
  if (clues) lines.push([`${clues} clue${clues > 1 ? 's' : ''} found`, clues * XP.clue]);
  const g = h.gadgetsUsed.size;
  if (g) lines.push([`${g} gadget${g > 1 ? 's' : ''} used`, g * XP.gadget]);
  if (r && r.crewWins) {
    lines.push(['Got away with the real gem', XP.escape]);
    if (!r.wrongGrabs) lines.push(['Real gem on the first try', XP.firstTry]);
    if (!r.caught) lines.push(['Nobody got caught', XP.noCatch]);
  }
  return { lines, total: lines.reduce((s, l) => s + l[1], 0) };
}

const KEY = 'capercrew.save.v1';
const DEFAULT = { v: 1, coins: 0, gear: {}, loadout: [], xp: 0, wins: 0, plays: 0, escapes: 0, best: null, campaign: {}, heistBest: {}, beat: false, solved: 0, bestScore: 0, daily: { key: '', done: [], played: false }, streak: { last: '', n: 0, best: 0, badges: [] }, goldDucks: {}, color: 'orange', hat: 'beanie', skin: null, seenIntro: false, settings: { volume: 0.7, gfx: 'auto', reduced: null, fps: false, difficulty: 'easy', music: true } };

export function load(storage = safeStorage()) {
  try {
    const raw = storage && storage.getItem(KEY);
    if (!raw) return clone(DEFAULT);
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object' || typeof d.xp !== 'number') return clone(DEFAULT);
    const out = { ...clone(DEFAULT), ...d, settings: { ...DEFAULT.settings, ...(d.settings || {}) } };
    out.xp = Math.max(0, Math.min(1e7, Math.floor(out.xp)));
    if (!out.campaign || typeof out.campaign !== 'object') out.campaign = {};
    if (!out.heistBest || typeof out.heistBest !== 'object') out.heistBest = {};
    for (const k of Object.keys(out.heistBest)) { const v = Math.floor(out.heistBest[k]); if (!(v >= 0 && v <= 5000)) delete out.heistBest[k]; else out.heistBest[k] = v; }
    if (!out.daily || typeof out.daily !== 'object' || !Array.isArray(out.daily.done)) out.daily = clone(DEFAULT.daily);
    if (!out.streak || typeof out.streak !== 'object' || !Array.isArray(out.streak.badges)) out.streak = clone(DEFAULT.streak);
    out.streak.n = Math.max(0, Math.floor(out.streak.n) || 0);
    if (!out.goldDucks || typeof out.goldDucks !== 'object') out.goldDucks = {};
    out.coins = Number.isFinite(out.coins) ? Math.max(0, Math.min(1e6, Math.floor(out.coins))) : 0;
    const gear = {};
    if (out.gear && typeof out.gear === 'object') for (const g of GADGETS) { const lv = Math.floor(out.gear[g.id]); if (lv >= 1) gear[g.id] = Math.min(2, lv); }
    out.gear = gear;
    out.loadout = Array.isArray(out.loadout) ? [...new Set(out.loadout)].filter((id) => gear[id]).slice(0, MAX_SLOTS) : [];
    return out;
  } catch { return clone(DEFAULT); }
}
export function save(data, storage = safeStorage()) {
  try { storage && storage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; }
}
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function safeStorage() { try { return window.localStorage; } catch { return null; } }
