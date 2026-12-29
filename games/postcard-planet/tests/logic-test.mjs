// Checks the data, the scoring and every island without a browser.
// Usage: node tests/logic-test.mjs
import { readFileSync } from 'node:fs';
import { LANDMARKS, CONTINENTS, RANKS } from '../src/data.js';
import { isLand } from '../src/land.js';
import { distanceKm, rankFor, mysteryFor, mysteryClues, mysteryScore, dayKey, fold, searchLandmarks, nextLandmark, latLonToXYZ, xyzToLatLon } from '../src/geo.js';
import { buildIsland, KINDS, SIGN, SPAWN, isBlocked } from '../src/models.js';

let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { if (ok) pass++; else { fail++; console.log('FAIL', name, extra); } };

// ---------- data ----------
check('43 landmarks', LANDMARKS.length === 43, LANDMARKS.length);
check('ids unique', new Set(LANDMARKS.map((l) => l.id)).size === LANDMARKS.length);
const need = ['id', 'name', 'place', 'country', 'continent', 'lat', 'lon', 'kind', 'fact', 'c1', 'c2'];
for (const l of LANDMARKS) {
  check(`${l.id}: every field`, need.every((k) => l[k] !== undefined && l[k] !== ''));
  check(`${l.id}: continent known`, CONTINENTS.includes(l.continent), l.continent);
  check(`${l.id}: kind has a builder`, KINDS.includes(l.kind), l.kind);
  check(`${l.id}: lat/lon in range`, Math.abs(l.lat) <= 90 && Math.abs(l.lon) <= 180);
  const all = `${l.name} ${l.place} ${l.country} ${l.fact} ${l.c1} ${l.c2}`;
  check(`${l.id}: no Cyrillic look-alike letters`, !/[Ѐ-ӿ]/.test(all));
  check(`${l.id}: fact is short enough to read`, l.fact.length >= 40 && l.fact.length <= 200, l.fact.length);
  // clues must not give the answer away
  const words = l.name.toLowerCase().split(/[^a-zÀ-ɏ]+/).filter((w) => w.length > 4 && !['tower', 'falls', 'mount', 'great', 'house', 'temple', 'bridge', 'palace', 'statue', 'liberty', 'castle', 'towers', 'mountain', 'canyon'].includes(w));
  for (const c of [l.c1, l.c2]) {
    check(`${l.id}: clue does not name the country`, !c.toLowerCase().includes(l.country.toLowerCase()), c);
    check(`${l.id}: clue does not name the place`, !c.toLowerCase().includes(l.place.toLowerCase()), c);
    check(`${l.id}: clue does not use the name`, !words.some((w) => c.toLowerCase().includes(w)), `${words} | ${c}`);
  }
  // the pin must sit on land or right on a coast (half a degree)
  let near = false;
  for (let a = -1; a <= 1 && !near; a++) for (let b = -1; b <= 1 && !near; b++) near = isLand(l.lat + a * 0.5, l.lon + b * 0.5);
  // Rapa Nui is about 25 km across, too small for the half-degree land map, so it is drawn as sea there
  check(`${l.id}: on land or a coast`, near || l.id === 'moai');
}
const per = Object.fromEntries(CONTINENTS.map((c) => [c, LANDMARKS.filter((l) => l.continent === c).length]));
check('every continent has landmarks', Object.values(per).every((n) => n >= 3), JSON.stringify(per));
check('the three named in the brief are there', ['eiffel', 'hoankiem', 'goldenbridge'].every((id) => LANDMARKS.some((l) => l.id === id)));
check('Hoàn Kiếm keeps its accents', LANDMARKS.find((l) => l.id === 'hoankiem').name.includes('Hoàn Kiếm'));

// ---------- land map control test (known land and known sea) ----------
for (const [n, la, lo] of [['Paris', 48.86, 2.35], ['Sahara', 23, 10], ['Sydney', -33.8, 150.9], ['Moscow', 55.75, 37.6], ['Brasília', -15.8, -47.9]]) check(`land map: ${n} is land`, isLand(la, lo));
for (const [n, la, lo] of [['mid Atlantic', 30, -40], ['mid Pacific', 0, -150], ['Indian Ocean', -20, 75]]) check(`land map: ${n} is sea`, !isLand(la, lo));

// ---------- geo helpers ----------
const pl = distanceKm(48.8566, 2.3522, 51.5074, -0.1278);
check('Paris to London is about 344 km', Math.abs(pl - 344) < 5, pl);
check('opposite points are half the Earth apart', Math.abs(distanceKm(0, 0, 0, 180) - 20015) < 5);
for (const [la, lo] of [[0, 0], [45, 90], [-33, -70], [80, 179]]) {
  const back = xyzToLatLon(...latLonToXYZ(la, lo));
  check(`lat/lon round trip ${la},${lo}`, Math.abs(back.lat - la) < 1e-9 && Math.abs(back.lon - lo) < 1e-9);
}

// ---------- ranks ----------
check('ranks go up', RANKS.every((r, i) => i === 0 || r.need > RANKS[i - 1].need));
check('Bronze to Diamond in the brief', ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'].every((n) => RANKS.some((r) => r.name === n)));
check('Diamond needs every stamp', RANKS.at(-1).need === LANDMARKS.length);
check('0 stamps is Traveller', rankFor(0).rank.name === 'Traveller' && rankFor(0).toNext === 5);
check('5 stamps is Bronze', rankFor(5).rank.name === 'Bronze');
check('43 stamps is Diamond, nothing next', rankFor(43).rank.name === 'Diamond' && rankFor(43).next === null);

// ---------- daily mystery ----------
check('same day, same mystery', mysteryFor('2026-12-10').id === mysteryFor('2026-12-10').id);
check('dayKey is the UTC date', dayKey(new Date(Date.UTC(2026, 11, 10, 23, 30))) === '2026-12-10');
const seen = new Set();
let repeats = 0, prev = null;
for (let d = 0; d < 365; d++) {
  const id = mysteryFor(dayKey(new Date(Date.UTC(2027, 0, 1 + d)))).id;
  seen.add(id); if (id === prev) repeats++; prev = id;
}
check('a year of mysteries visits most landmarks', seen.size >= 38, seen.size);
check('the same place rarely comes two days running', repeats <= 15, repeats);
for (const l of LANDMARKS) { const c = mysteryClues(l); check(`${l.id}: three clues, the third is the country`, c.length === 3 && c[2].includes(l.country)); }
const best = mysteryScore(0, 0, 1);
check('a perfect fast guess scores 6,000 (the board maximum)', best.total === 6000, best.total);
check('scores fall with distance', mysteryScore(100, 30, 1).total > mysteryScore(1000, 30, 1).total && mysteryScore(1000, 30, 1).total > mysteryScore(5000, 30, 1).total);
check('slow guesses lose only the bonus', mysteryScore(0, 600, 1).total === 5000);
check('each extra clue costs 500', mysteryScore(0, 600, 1).total - mysteryScore(0, 600, 3).total === 1000);
check('never below zero', mysteryScore(20000, 999, 3).total === 0);
let maxSeen = 0;
for (let km = 0; km <= 20000; km += 250) for (const s of [0, 30, 119, 500]) for (const c of [1, 2, 3]) { const t = mysteryScore(km, s, c).total; maxSeen = Math.max(maxSeen, t); if (t < 0 || t > 6000) check('score in 0..6000', false, `${km} ${s} ${c} ${t}`); }
check('no score above 6,000 anywhere', maxSeen <= 6000);
const manifest = JSON.parse(readFileSync(new URL('../opengame.json', import.meta.url)));
const board = manifest.leaderboards.find((b) => b.key === 'mystery_best');
check('the leaderboard holds every possible score', board && board.min === 0 && board.max >= 6000 && board.order === 'desc');

// ---------- search + route ----------
check('fold drops accents', fold('Hoàn Kiếm Đà Nẵng') === 'hoan kiem da nang');
check('search without accents finds Hoàn Kiếm', searchLandmarks('hoan kiem', null).some((l) => l.id === 'hoankiem'));
check('search finds the Golden Bridge by city', searchLandmarks('da nang', null).some((l) => l.id === 'goldenbridge'));
check('search by country', searchLandmarks('france', null).length >= 2);
for (const c of CONTINENTS) check(`filter ${c}`, searchLandmarks('', c).length === per[c] && searchLandmarks('', c).every((l) => l.continent === c));
check('empty search lists all', searchLandmarks('', null).length === 43);
check('next from Eiffel is a near, unstamped place', ['bigben', 'towerbridge', 'montstmichel', 'stonehenge'].includes(nextLandmark('eiffel', {}).id), nextLandmark('eiffel', {}).id);
check('next skips stamped places', nextLandmark('eiffel', { bigben: 1, towerbridge: 1 }).id !== 'bigben');
check('nothing next when all are stamped', nextLandmark('eiffel', Object.fromEntries(LANDMARKS.map((l) => [l.id, 1]))) === null);

// ---------- islands: every sign and mailbox can be reached on foot ----------
function reachable(foot, from, to, near) {
  const step = 0.25, key = (x, z) => `${Math.round(x / step)},${Math.round(z / step)}`;
  const q = [[from.x, from.z]], seenCells = new Set([key(from.x, from.z)]);
  while (q.length) {
    const [x, z] = q.shift();
    if (Math.hypot(x - to.x, z - to.z) < near) return true;
    for (const [dx, dz] of [[step, 0], [-step, 0], [0, step], [0, -step]]) {
      const nx = x + dx, nz = z + dz, k = key(nx, nz);
      if (seenCells.has(k) || isBlocked(foot, nx, nz)) continue;
      seenCells.add(k); q.push([nx, nz]);
    }
  }
  return false;
}
for (const l of LANDMARKS) {
  const { geometry: ground, landmark, moving, foot } = buildIsland(l, () => 0.5);
  const geometry = { attributes: { color: ground.attributes.color && landmark.attributes.color, position: { count: [ground, landmark, ...moving.map((m) => m.geometry)].reduce((n, g) => n + g.attributes.position.count, 0) } } };
  check(`${l.id}: island has colours`, !!geometry.attributes.color && geometry.attributes.position.count > 300);
  const tris = geometry.attributes.position.count / 3;
  check(`${l.id}: island stays light (under 8,000 triangles)`, tris < 8000, tris);
  check(`${l.id}: spawn is free`, !isBlocked(foot, SPAWN.x, SPAWN.z));
  check(`${l.id}: the sign can be reached`, reachable(foot, SPAWN, SIGN, 2.3));
  check(`${l.id}: the mailbox can be reached`, reachable(foot, SPAWN, { x: -SIGN.x, z: SIGN.z + 0.4 }, 2.1));
  check(`${l.id}: the dock can be reached`, reachable(foot, SPAWN, { x: 0, z: 12.5 }, 0.6));
}
// control: the reachability check must fail when the sign is walled in
{
  const wall = [];
  for (let a = 0; a < Math.PI * 2; a += 0.2) wall.push({ x: SIGN.x + Math.cos(a) * 2.8, z: SIGN.z + Math.sin(a) * 2.8, r: 0.5 });
  check('control: a walled-in sign is reported unreachable', !reachable(wall, SPAWN, SIGN, 2.3));
}

// ---------- wonders, friends and keepsakes (Dec 29) ----------
{
  const { ISLAND_PLAY, wonderOf, friendOf, walkCells, placePlay, findRoute, lineClear, islandDone } = await import('../src/play.js');
  const { animalGeometry, ANIMAL_KINDS } = await import('../src/extras.js');
  const { MAILBOX } = await import('../src/models.js');
  check('every landmark has a wonder and a friend, and nothing else does', LANDMARKS.every((l) => ISLAND_PLAY[l.id]) && Object.keys(ISLAND_PLAY).length === 43);
  const FX = ['sparkle', 'rings', 'lift', 'confetti', 'lean', 'sun', 'fireworks', 'snow', 'tide', 'lanterns', 'mist', 'sail', 'petals', 'splash', 'stars', 'rainbow', 'birds'];
  const extras = readFileSync(new URL('../src/extras.js', import.meta.url), 'utf8');
  check('every wonder uses an effect that is really drawn', LANDMARKS.every((l) => FX.includes(wonderOf(l.id).fx)) && FX.every((f) => extras.includes(`'${f}'`)));
  check('button words stay short (22 letters or less)', LANDMARKS.every((l) => wonderOf(l.id).verb.length <= 22));
  check('friend names are all different', new Set(LANDMARKS.map((l) => friendOf(l.id).name)).size === 43);
  for (const k of new Set(LANDMARKS.map((l) => friendOf(l.id).animal))) {
    const g = ANIMAL_KINDS.includes(k) && animalGeometry(k); if (g) g.computeBoundingBox(); const b = g && g.boundingBox;
    check(`the ${k} stands on the ground and is light`, !!g && b.min.y > -0.12 && b.min.y < 0.12 && b.max.y > 0.4 && b.max.y < 3.3 && g.attributes.position.count / 3 < 3500, g && `${b.min.y.toFixed(2)}..${b.max.y.toFixed(2)} ${g.attributes.position.count / 3}`);
  }
  const seeded = (seed) => { let q = seed >>> 0 || 1; return () => { q ^= q << 13; q ^= q >>> 17; q ^= q << 5; return (q >>> 0) / 4294967296; }; };
  const d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  for (const l of LANDMARKS) {
    const rng = seeded([...l.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)); // the same seed the game uses
    const { foot, moving } = buildIsland(l, rng), cells = walkCells(foot), v = placePlay(foot, cells, rng), spots = [v.pad, v.friend, ...v.keeps];
    check(`${l.id}: pad, friend and keepsakes can all be reached`, spots.every((q) => !isBlocked(foot, q.x, q.z) && reachable(foot, SPAWN, q, 0.6)));
    check(`${l.id}: they are apart from each other, the sign and the mailbox`, spots.every((q, i) => spots.every((r, j) => i === j || d(q, r) > 2) && d(q, SIGN) > 2 && d(q, MAILBOX) > 2));
    const ways = spots.map((q) => findRoute(foot, cells, SPAWN, q));
    check(`${l.id}: tapping them finds a clear way there`, ways.every((w, i) => d(w[w.length - 1], spots[i]) < 0.6 && w.every((q, j) => j === 0 || lineClear(foot, w[j - 1], q))));
    if (['lift', 'sail'].includes(wonderOf(l.id).fx)) check(`${l.id}: has the pieces that move`, moving.length >= 1);
  }
  { // control: with the back of the island walled off, the way there must not go through the wall
    const wall = []; for (let x = -13; x <= 13; x += 0.4) wall.push({ x, z: -2, r: 0.4 });
    const cells = walkCells(wall), w = findRoute(wall, cells, SPAWN, { x: 0, z: -8 });
    check('control: a route never crosses a wall', w[w.length - 1].z > -2 && [...cells.values()].every((c) => c.z > -2));
  }
  const full = islandDone({ stamps: { eiffel: 'x' }, play: { eiffel: { w: 1, f: 1, k: 7 } } }, 'eiffel'), part = islandDone({ stamps: { eiffel: 'x' }, play: { eiffel: { w: 1, f: 1, k: 5 } } }, 'eiffel');
  check('an island is finished only with everything found', !islandDone({ stamps: {}, play: {} }, 'eiffel').all && full.all && !part.all && part.keeps === 2);
  const { TUNES } = await import('../src/music.js');
  check('every continent has its own tune, and so does the globe', ['globe', ...CONTINENTS].every((c) => TUNES[c]) && new Set(Object.values(TUNES).map((t) => `${t.root}/${t.bpm}/${t.seed}`)).size === 7);
}

// ---------- manifest ----------
check('description 40-500 characters', manifest.description.length >= 40 && manifest.description.length <= 500, manifest.description.length);
check('controls are allowed values', manifest.controls.every((c) => ['keyboard', 'mouse', 'gamepad'].includes(c)));
const src = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const used = [...src.matchAll(/unlock\('([a-z_]+)'\)/g)].map((m) => m[1]).concat([...src.matchAll(/\[\d+, '([a-z_]+)'\]/g)].map((m) => m[1]));
const declared = new Set(manifest.achievements.map((a) => a.id));
for (const id of new Set(used)) check(`achievement ${id} is declared`, declared.has(id));
for (const id of declared) check(`achievement ${id} is used`, used.includes(id));
check('no CozyPlay server or IP collection in the code', !/cozyplay/i.test(src));
check('no outside URLs in the game code', !/https?:\/\/(?!www\.w3\.org)/.test(src));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
