// Pure helpers with no three.js or DOM, so tests can run them in Node.
import { LANDMARKS, RANKS } from './data.js';

const D2R = Math.PI / 180;
export const EARTH_KM = 6371;

// great-circle distance in km (haversine)
export function distanceKm(lat1, lon1, lat2, lon2) {
  const dLat = (lat2 - lat1) * D2R, dLon = (lon2 - lon1) * D2R;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * D2R) * Math.cos(lat2 * D2R) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

// unit-sphere position for a lat/lon. +Y is north, lon 0 faces +Z.
export function latLonToXYZ(lat, lon, r = 1) {
  const phi = lat * D2R, lam = lon * D2R;
  return [r * Math.cos(phi) * Math.sin(lam), r * Math.sin(phi), r * Math.cos(phi) * Math.cos(lam)];
}
export function xyzToLatLon(x, y, z) {
  const r = Math.hypot(x, y, z) || 1;
  return { lat: Math.asin(Math.max(-1, Math.min(1, y / r))) / D2R, lon: Math.atan2(x, z) / D2R };
}

// ---------- ranks ----------
export function rankFor(stamps) {
  let r = RANKS[0];
  for (const k of RANKS) if (stamps >= k.need) r = k;
  const next = RANKS[RANKS.indexOf(r) + 1] || null;
  return { rank: r, next, toNext: next ? next.need - stamps : 0 };
}

// ---------- daily mystery ----------
// Everyone gets the same secret landmark on the same UTC day, with no server:
// the day number is hashed into a landmark index.
export function dayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return h >>> 0;
}
export function mysteryFor(key) {
  return LANDMARKS[hash('postcard-planet:' + key) % LANDMARKS.length];
}
export function mysteryClues(lm) {
  return [lm.c1, lm.c2, `It is in ${lm.country}.`];
}
// Score: up to 5,000 for accuracy (falls off with distance), up to 1,000 for
// speed (only while the clock is under 2 minutes), minus 500 for each extra
// clue opened. Never below zero. Nobody fails: every guess scores something
// unless it is on the other side of the world.
export function mysteryScore(km, seconds, cluesUsed) {
  const accuracy = Math.round(5000 * Math.exp(-km / 1500));
  const speed = accuracy > 0 ? Math.round(1000 * Math.max(0, 1 - seconds / 120) * Math.min(1, accuracy / 2500)) : 0;
  const cluePenalty = 500 * Math.max(0, cluesUsed - 1);
  return { accuracy, speed, cluePenalty, total: Math.max(0, accuracy + speed - cluePenalty) };
}

// ---------- search ----------
export function fold(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}
export function searchLandmarks(query, continent) {
  const q = fold(query.trim());
  return LANDMARKS.filter((l) => (!continent || l.continent === continent) &&
    (!q || fold(`${l.name} ${l.place} ${l.country} ${l.continent}`).includes(q)));
}
// next landmark to visit: the nearest one you have not stamped yet
export function nextLandmark(fromId, stamps) {
  const from = LANDMARKS.find((l) => l.id === fromId);
  const left = LANDMARKS.filter((l) => !stamps[l.id] && l.id !== fromId);
  if (!left.length) return null;
  if (!from) return left[0];
  left.sort((a, b) => distanceKm(from.lat, from.lon, a.lat, a.lon) - distanceKm(from.lat, from.lon, b.lat, b.lon));
  return left[0];
}
