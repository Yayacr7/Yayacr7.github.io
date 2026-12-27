// Caper Crew progression: XP, levels, unlocks and badges. Saved on this
// device only (localStorage), versioned, and safe if storage is blocked.

import { GADGETS, MAX_SLOTS, HEIST_CHALLENGES, CH_TOTAL } from './levels.js';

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
const DEFAULT = { v: 1, coins: 0, gear: {}, loadout: [], xp: 0, wins: 0, plays: 0, escapes: 0, best: null, campaign: {}, notes: {}, briefed: {}, heistBest: {}, beat: false, solved: 0, bestScore: 0, daily: { key: '', done: [], played: false }, streak: { last: '', n: 0, best: 0, badges: [] }, goldDucks: {}, heistCh: {}, ghosts: {}, ranked: { season: '', div: 0, rp: 0, peak: 0, played: 0, badges: {} }, color: 'orange', hat: 'beanie', skin: null, seenIntro: false, settings: { volume: 0.7, gfx: 'auto', reduced: null, fps: false, difficulty: 'easy', music: true } };

export function load(storage = safeStorage()) {
  try {
    const raw = storage && storage.getItem(KEY);
    if (!raw) return clone(DEFAULT);
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object' || typeof d.xp !== 'number') return clone(DEFAULT);
    const out = { ...clone(DEFAULT), ...d, settings: { ...DEFAULT.settings, ...(d.settings || {}) } };
    out.xp = Math.max(0, Math.min(1e7, Math.floor(out.xp)));
    if (!out.campaign || typeof out.campaign !== 'object') out.campaign = {};
    for (const k of ['notes', 'briefed']) if (!out[k] || typeof out[k] !== 'object') out[k] = {};
    if (!out.heistBest || typeof out.heistBest !== 'object') out.heistBest = {};
    for (const k of Object.keys(out.heistBest)) { const v = Math.floor(out.heistBest[k]); if (!(v >= 0 && v <= 5000)) delete out.heistBest[k]; else out.heistBest[k] = v; }
    if (!out.daily || typeof out.daily !== 'object' || !Array.isArray(out.daily.done)) out.daily = clone(DEFAULT.daily);
    if (!out.streak || typeof out.streak !== 'object' || !Array.isArray(out.streak.badges)) out.streak = clone(DEFAULT.streak);
    out.streak.n = Math.max(0, Math.floor(out.streak.n) || 0);
    if (!out.goldDucks || typeof out.goldDucks !== 'object') out.goldDucks = {};
    const ch = {};
    if (out.heistCh && typeof out.heistCh === 'object') for (const [k, v] of Object.entries(out.heistCh)) if (HEIST_CHALLENGES[k] && Array.isArray(v)) ch[k] = [...new Set(v.filter((id) => HEIST_CHALLENGES[k].some((c) => c.id === id)))];
    out.heistCh = ch;
    const gh = {};
    if (out.ghosts && typeof out.ghosts === 'object') for (const [k, v] of Object.entries(out.ghosts)) { const g = cleanGhost(v); if (HEIST_CHALLENGES[k] && g) gh[k] = g; }
    out.ghosts = gh;
    const rk = out.ranked && typeof out.ranked === 'object' ? out.ranked : {};
    const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(Number(v)) || 0));
    const badges = {};
    if (rk.badges && typeof rk.badges === 'object') for (const [k, v] of Object.entries(rk.badges)) if (/^\d{4}-\d{2}$/.test(k)) badges[k] = int(v, 0, 16);
    out.ranked = { season: typeof rk.season === 'string' && /^\d{4}-\d{2}$/.test(rk.season) ? rk.season : '', div: int(rk.div, 0, 16), rp: int(rk.rp, 0, 1e6), peak: int(rk.peak, 0, 16), played: int(rk.played, 0, 1e6), badges };
    if (out.ranked.div < 16) out.ranked.rp = Math.min(out.ranked.rp, 99);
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

// ---------------- Heist challenges ----------------
export function challengeCount(save) { return Object.values(save.heistCh || {}).reduce((s, l) => s + l.length, 0); }
export function goldSuit(save) { return challengeCount(save) >= CH_TOTAL; }
// Mark the challenges this run completed (each counts once, ever). Returns the new ones.
export function claimChallenges(save, level, res) {
  const list = HEIST_CHALLENGES[level];
  if (!list || res.daily) return [];
  const have = (save.heistCh[level] = save.heistCh[level] || []);
  const got = list.filter((c) => !have.includes(c.id) && c.test(res));
  for (const c of got) have.push(c.id);
  return got;
}

// ---------------- Ghost of your fastest run ----------------
// A ghost is { t: escape time, gem: when the real gem was grabbed (or null),
// p: [x0*10, z0*10, x1*10, z1*10, ...] one point every GHOST_DT seconds }.
export const GHOST_DT = 0.25;
const GHOST_MAX = 2 * Math.ceil(900 / GHOST_DT);
export function cleanGhost(g) {
  if (!g || typeof g !== 'object' || !Array.isArray(g.p) || !(g.t > 0 && g.t < 900)) return null;
  if (g.p.length < 4 || g.p.length > GHOST_MAX || g.p.length % 2 || !g.p.every((v) => Number.isInteger(v) && Math.abs(v) < 10000)) return null;
  return { t: +g.t, gem: g.gem > 0 && g.gem < g.t ? +g.gem : null, p: g.p };
}
// Keep the run as the ghost if it is the first or the fastest escape on this heist.
export function keepGhost(save, level, run) {
  if (!HEIST_CHALLENGES[level] || !run) return false;
  const g = cleanGhost(run); if (!g) return false;
  const old = save.ghosts[level];
  if (old && old.t <= g.t) return false;
  save.ghosts[level] = g;
  return true;
}
// Where the ghost is at time t (straight line between samples).
export function ghostAt(g, t) {
  const n = g.p.length / 2, f = Math.max(0, t / GHOST_DT), i = Math.min(n - 1, Math.floor(f)), j = Math.min(n - 1, i + 1), k = Math.min(1, f - i);
  const x0 = g.p[i * 2] / 10, z0 = g.p[i * 2 + 1] / 10, x1 = g.p[j * 2] / 10, z1 = g.p[j * 2 + 1] / 10;
  return { x: x0 + (x1 - x0) * k, z: z0 + (z1 - z0) * k, moving: Math.hypot(x1 - x0, z1 - z0) > 0.05, heading: Math.atan2(x1 - x0, z1 - z0), done: f >= n - 1 };
}
