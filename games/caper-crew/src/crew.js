// Caper Crew game logic: a crew of three kids with different gadgets, robot
// guards, locked doors, vents, lasers, a gem camera and the "which gem is
// real?" clue puzzle. No drawing here, so tests can play whole heists in Node.
import {
  DOORS, GEM_SPOTS, VAULT_GEM_SPOTS, GEM_COLORS, STANDS, CLUE_SPOTS, GALLERY_CLUE, TERMINAL, VENTS, VAN, SPAWNS, GUARD_ROUTES, POSTS,
  GALLERY_CAM, VAULT_CAM, CAM_RANGE, KEYPAD, resetWorld, setDoor, setLasers, moveBody, sees, findPath, free, rng, R, roomIndexAt, ROOMS, S,
} from './world.js';
import { LEVELS, SUSPECTS, SUSPECT_SPOTS, makeCase, makeLoot, GADGETS, MAX_SLOTS, DUCK, SMOKE, socksCut } from './levels.js';

export const SHOOK_COINS = 10;

// Three golden rubber ducks hidden in corners of each museum (the same spots
// every time you play that heist, so you can come back and find the rest).
// Picked by the heist number, not the heist's random numbers.
export function goldDuckSpots(n) {
  let st = (n * 2654435761) >>> 0;
  const rnd = () => { st = (st + 0x6d2b79f5) >>> 0; let t = st; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const cands = [];
  for (let z = 1; z < 60; z++) for (let x = 1; x < 78; x++) {
    const px = x + 0.5, pz = z + 0.5;
    if (!free(px, pz, 1.0) || Math.hypot(px - VAN.x, pz - VAN.z) < 9) continue; // a metre clear of walls, so no roof edge hides it
    let walls = 0;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!free(px + dx * 1.8, pz + dz * 1.8, 0.3)) walls++;
    if (walls >= 2) cands.push({ x: px, z: pz });
  }
  const out = [];
  for (let k = 0; k < 400 && out.length < 3 && cands.length; k++) {
    const c = cands[Math.floor(rnd() * cands.length)];
    if (out.every((o) => Math.hypot(o.x - c.x, o.z - c.z) > 14)) out.push({ x: c.x, z: c.z, got: false });
  }
  return out;
}
export const GOLD_DUCK_REACH = 1.0;
export const SHOOK_MAX = 3;

export const COLORS = [
  { id: 'red', name: 'Red', hex: 0xff4b4b },
  { id: 'blue', name: 'Blue', hex: 0x3d8bff },
  { id: 'green', name: 'Green', hex: 0x36d66b },
  { id: 'yellow', name: 'Yellow', hex: 0xffd23f },
  { id: 'pink', name: 'Pink', hex: 0xff6fcf },
  { id: 'orange', name: 'Orange', hex: 0xff8a2a },
  { id: 'purple', name: 'Purple', hex: 0x9b6bff },
  { id: 'cyan', name: 'Cyan', hex: 0x2fd8e0 },
  { id: 'gold', name: 'Gold', hex: 0xe8b923 }, // all 15 heist challenges
];
export const HATS = ['beanie', 'cap', 'cat', 'headphones', 'tophat', 'propeller'];
export const HAT_NAMES = { beanie: 'Beanie', cap: 'Cap', cat: 'Cat ears', headphones: 'Headphones', tophat: 'Top hat', propeller: 'Propeller' };
const SKINS = [0xffd9b8, 0xf1c27d, 0xc68642, 0x8d5524, 0xe0ac69, 0xffe0c4];

// The crew. Pip wears the player's chosen suit and hat.
export const CREW = [
  { name: 'Pip', gadget: 'lock', gadgetName: 'Lock picks', can: 'opens locked doors', prefer: null },
  { name: 'Byte', gadget: 'hack', gadgetName: 'Hacker tablet', can: 'hacks the Security computer', prefer: ['blue', 'cyan', 'purple'] },
  { name: 'Mini', gadget: 'vent', gadgetName: 'Small enough', can: 'crawls through vents', prefer: ['green', 'yellow', 'pink'] },
];

// the museum is 1.5x bigger than the first layout, so everyone moves a bit faster
export const SPEED = 6.6;
const FOLLOW_SPEED = 5.7;
const MINI_SPEED = 6.6;
const ACCEL = 48; // m/s each second: full speed in about 0.1 s
const BRAKE = 140; // letting go or turning round brakes hard: you stop in 2 frames (about 9 cm), good for sneaking
// Dash: a short burst of speed to get out of a guard's light. Then it recharges.
export const DASH = { time: 0.28, cool: 2.2, mult: 2.2 };
// A guard that sees you first stops and stares ("?!") for a moment: break its line
// of sight in time (hide, Dash, smoke) and it shrugs and walks on.
export const NOTICE = { normal: 0.6, easy: 0.85, expert: 0.5 };
// How long the stare lasts depends on how close you are: right in front of a
// guard it is much shorter, at the edge of its light much longer (so a glimpse
// from far away is a scare, not a catch). `near` metres and closer counts as close.
export const STARE = { near: 1.5, close: 0.65, far: 1.5 };
// Tricky and Expert: a guard that loses you goes to the last place it saw you
// and looks around for `look` seconds before it walks back to its route.
export const SEARCH = { look: 2.6, max: 8 };
// Easy only: from the 2nd catch in a heist on, guards stare a bit longer each time.
export const MERCY = { step: 0.2, max: 3 };
// Expert: one more guard, and guards that see further, walk faster and look behind them.
export const EXPERT = { boost: 2, twists: ['lookback', 'double'], coins: 20 };
// A kid caught by a guard is "nabbed": stuck in a net where they were caught for
// NAB.time seconds. Any free crewmate who reaches them sets them free; if nobody
// does, they are sent back to the van. Only the kid you play can do it (go back on
// purpose), by standing next to the net for NAB.hold seconds; a kid netted again
// within NAB.again seconds of a rescue goes straight back to the van.
export const NAB = { time: 8, reach: 1.4, hold: 1.5, again: 15 };
export const ALERT_TIME = 12;
// Each kid's sneaking skill, on top of their gadget: Pip's dash comes back faster,
// guards stare longer at Byte before they chase (more time to hide), Mini is small
// and quick (seen 0.8 m later, walks 6.6 m/s).
export const SKILL = { pipDashCool: 1.3, byteStare: 1.6 };
// One surprise a heist, picked from the seed (so the daily heist is the same for
// everyone): the lights go out (guards see less for a while) or the guards change
// shift (they turn round and walk their route the other way).
export const SURPRISE = { dark: 7, darkCut: 2.6, from: 35, span: 45 };
// grabbing the real gem rings the museum alarm until the crew reaches the van
export const GEM_ALARM = { sight: 0.9, speed: 1.1 };
// A posted guard's rhythm (seconds): watch the way in, turn, look away, turn back.
// The turn is slow enough to see coming; looking away is the moment to slip past.
export const POST = { watch: 4.5, turn: 0.6, away: 3.2 };
export const POST_CYCLE = POST.watch + POST.turn * 2 + POST.away;
// Look-back guards (a ranked twist): every now and then a patrolling guard
// stops (pause: the warning), turns round, looks behind it, then walks on.
// A guard hears a kid who walks close behind it (within `hear` m, outside its
// light): its next look-back comes `heard` times sooner, so tailing a guard is risky.
export const LOOKBACK = { every: [12, 18], jumpy: [7, 10], pause: 0.45, turn: 0.3, hold: 1.2, hear: 4.5, heard: 6 };
export const LOOKBACK_LEN = LOOKBACK.pause + LOOKBACK.turn * 2 + LOOKBACK.hold;
export const VAN_R = 4.2; // how close to the van counts as "in the van" // seconds guards stay extra alert after a fake gem

// ---------------- The gem puzzle ----------------
// Every clue is a true statement about the real gem. Three clues together
// leave exactly one gem; no single clue gives it away.
const CLUE_KINDS = [
  (g) => g.map((x) => ({ text: `The real gem is NOT ${x.color.name}.`, test: (y) => y.color.id !== x.color.id, about: x.color.id })),
  (g) => g.map((x) => ({ text: `The real gem is NOT on the ${x.stand.name} stand.`, test: (y) => y.stand.id !== x.stand.id, about: x.stand.id })),
  () => [
    { text: 'The real gem\'s stand has an EVEN number.', test: (y) => y.num % 2 === 0, about: 'even' },
    { text: 'The real gem\'s stand has an ODD number.', test: (y) => y.num % 2 === 1, about: 'odd' },
    { text: 'The real gem\'s stand number is bigger than 2.', test: (y) => y.num > 2, about: 'big' },
    { text: 'The real gem\'s stand number is 2 or less.', test: (y) => y.num <= 2, about: 'small' },
  ],
];
export function makeGems(r, spots = GEM_SPOTS) {
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cols = shuffle(GEM_COLORS.slice()), stands = shuffle(STANDS.slice());
  const gems = spots.map((s, i) => ({ i, num: i + 1, color: cols[i], stand: stands[i], x: s.x, z: s.z, sx: s.sx, sz: s.sz, gone: false }));
  const real = Math.floor(r() * 4);
  const pool = [];
  for (const k of CLUE_KINDS) for (const c of k(gems)) if (c.test(gems[real])) pool.push(c);
  const left = (cs) => gems.filter((g) => cs.every((c) => c.test(g))).length;
  const triples = [];
  for (let a = 0; a < pool.length; a++) for (let b = a + 1; b < pool.length; b++) for (let c = b + 1; c < pool.length; c++) {
    const t = [pool[a], pool[b], pool[c]];
    if (left(t) !== 1 || t.some((x) => left([x]) < 2)) continue;
    // every clue counts: drop any one and more than one gem is left
    const needed = t.every((_, i) => left(t.filter((__, j) => j !== i)) > 1);
    triples.push({ t, needed });
  }
  const best = triples.filter((x) => x.needed);
  const list = best.length ? best : triples;
  const pick = list[Math.floor(r() * list.length)].t;
  return { gems, real, clues: shuffle(pick.slice()).map((c) => ({ text: c.text, test: c.test })) };
}
// Which gems still fit the clues found so far (for the HUD and the tests).
export function candidates(gems, clues, found) {
  return gems.filter((g) => !g.gone && clues.every((c, i) => !found[i] || c.test(g))).map((g) => g.i);
}

// the follower's place in the wide V behind the leader (slot 1 left, 2 right),
// or null when that place, or the line from the leader to it, is blocked
export const V_BACK = 1.3, V_SIDE = 1.15;
export function formationSpot(lead, slot) {
  const side = slot % 2 === 1 ? -1 : 1, row = Math.ceil(slot / 2);
  const sx = Math.sin(lead.heading), cz = Math.cos(lead.heading);
  const x = lead.x - sx * V_BACK * row + cz * V_SIDE * side * row;
  const z = lead.z - cz * V_BACK * row - sx * V_SIDE * side * row;
  for (let t = 0.25; t <= 1.001; t += 0.25) {
    if (!free(lead.x + (x - lead.x) * t, lead.z + (z - lead.z) * t)) return null;
  }
  return { x, z };
}

export class Heist {
  constructor(opts = {}) {
    this.seed = opts.seed ?? ((Date.now() ^ (Math.random() * 1e9)) >>> 0);
    this.r = rng(this.seed);
    this.easy = opts.difficulty === 'easy';
    this.expert = opts.difficulty === 'expert';
    this.level = LEVELS.find((l) => l.n === opts.level) || LEVELS[0];
    this.daily = !!opts.daily;
    this.ranked = !!opts.ranked;
    this.boost = Math.max(0, Math.min(3, opts.boost || (this.expert ? EXPERT.boost : 0))); // ranked: guards see further and walk faster
    this.twists = new Set([...(Array.isArray(opts.twists) ? opts.twists : []), ...(this.expert ? EXPERT.twists : [])]); // ranked tricks: lookback, double, artpost, jumpy
    this.t = 0;
    this.phase = 'play'; // play | over
    this.events = [];
    this.result = null;
    const L = this.level;
    resetWorld(L.gemRoom === 'vault');
    this.gemSpots = L.gemRoom === 'vault' ? VAULT_GEM_SPOTS : GEM_SPOTS;
    this.clueSpots = L.gemRoom === 'vault' ? [GALLERY_CLUE, CLUE_SPOTS[1], CLUE_SPOTS[2]] : CLUE_SPOTS;
    this.cam = L.gemRoom === 'vault' ? VAULT_CAM : GALLERY_CAM;
    this.camRoom = ROOMS.findIndex((r) => r.id === this.cam.room);
    this.vaultPicked = false; // double lock: Pip picked it, Byte still has to hack the keypad
    this.doors = Object.fromEntries(DOORS.map((d) => [d.id, false]));
    this.lasersOn = true;
    this.cameraOn = true;
    this.alertT = 0;
    this.darkT = 0;
    this.gemAlarm = false;
    { // from the seed only, so the gems, clues and routes drawn from this.r() do not change
      const h = Math.imul((this.seed ^ 0x9e3779b9) >>> 0, 2654435761) >>> 0;
      this.surprise = { kind: (h >>> 3) % 2 ? 'dark' : 'shift', at: SURPRISE.from + ((h >>> 8) % SURPRISE.span), done: false };
      // double surprise (ranked): the other kind comes 25-35 s later
      this.surprise2 = this.twists.has('double') ? { kind: this.surprise.kind === 'dark' ? 'shift' : 'dark', at: this.surprise.at + 25 + ((h >>> 16) % 11), done: false } : null;
    }
    this.active = 0;
    this.followOn = true; // the crew follows you from the start (F makes them wait)

    const pick = COLORS.find((c) => c.id === opts.color) || COLORS[5];
    const used = new Set([pick.id]);
    const skins = SKINS.slice();
    for (let i = skins.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [skins[i], skins[j]] = [skins[j], skins[i]]; }
    this.chars = CREW.map((k, i) => {
      let col = pick;
      if (i > 0) { col = COLORS.find((c) => k.prefer.includes(c.id) && !used.has(c.id)); used.add(col.id); }
      const s = SPAWNS[i];
      return {
        id: i, name: k.name, gadget: k.gadget, gadgetName: k.gadgetName, can: k.can,
        colorId: col.id, color: col.hex, small: k.gadget === 'vent',
        hat: i === 0 ? (opts.hat || 'beanie') : i === 1 ? 'headphones' : 'cap',
        skin: i === 0 ? (opts.skin ?? skins[0]) : skins[i],
        isPlayer: i === 0, status: 'active', carrying: false,
        x: s.x, z: s.z, heading: Math.PI, moving: false, working: false, path: null, pi: 0, repath: 0,
      };
    });
    const g = makeGems(this.r, this.gemSpots);
    this.gems = g.gems; this.realGem = g.real; this.clues = g.clues;
    this.found = [false, false, false];
    // the case: who swapped the gems?
    this.case = makeCase(this.r, L);
    this.suspects = SUSPECTS.map((sp, i) => ({ ...sp, i, x: SUSPECT_SPOTS[i].x, z: SUSPECT_SPOTS[i].z, heading: Math.atan2(26 * S - SUSPECT_SPOTS[i].x, 27 * S - SUSPECT_SPOTS[i].z) }));
    this.talked = [false, false, false, false];
    this.pagesFound = this.case.pages.map(() => false);
    this.accused = -1;
    this.vents = 0;
    this.gadgetsUsed = new Set();
    this.stats = { caught: 0, wrongGrabs: 0, swaps: 0 };
    // Bonus loot (seeded, so the daily heist has the same loot for everyone)
    this.loot = makeLoot(this.r, L.guards.map((gi) => GUARD_ROUTES[gi]), (x, z) => { const i = roomIndexAt(x, z); return i >= 0 ? ROOMS[i].id : null; });
    // Gadgets brought from the Crew Shop: { id: level }, at most 2
    this.gear = {};
    for (const [id, lv] of Object.entries(opts.gear || {})) {
      if (Object.keys(this.gear).length >= MAX_SLOTS) break;
      if (GADGETS.some((g) => g.id === id) && lv >= 1) this.gear[id] = Math.min(2, Math.floor(lv));
    }
    this.uses = {};
    for (const g of GADGETS) if (g.active && this.gear[g.id]) this.uses[g.id] = this.gear[g.id];
    this.ducks = []; // { x, z, t }
    this.goldDucks = goldDuckSpots(L.n); // main marks the ones already found

    this.shook = 0; // chases escaped (pays SHOOK_COINS each, at most SHOOK_MAX a heist)
    this.smokes = []; // { x, z, r, t }
    // every heist (and every daily) the guards start at a different point of their
    // route and some walk it the other way round, so a replay is not a copy
    const extra = this.expert ? GUARD_ROUTES.findIndex((_, i) => !L.guards.includes(i)) : -1; // Expert: one more patrol
    this.guards = (extra >= 0 ? [...L.guards, extra] : L.guards).map((gi) => {
      let r = GUARD_ROUTES[gi].slice();
      if (opts.fixedRoutes !== true) {
        if (this.r() < 0.5) r.reverse();
        const k = Math.floor(this.r() * r.length);
        r = r.slice(k).concat(r.slice(0, k));
      }
      return r;
    }).map((route) => ({
      x: route[0].x, z: route[0].z, route, wi: 1 % route.length, heading: Math.atan2(route[1 % route.length].x - route[0].x, route[1 % route.length].z - route[0].z),
      state: 'patrol', target: -1, chaseT: 0, lostT: 0, cool: 0, path: null, pi: 0, repath: 0, alert: 0,
    }));
    // Posted guards (after the patrols, and from the seed hash only, so the gems,
    // clues, loot and routes of a seed stay the same)
    const hp = Math.imul((this.seed ^ 0x51ed270b) >>> 0, 2246822519) >>> 0;
    const posts = [];
    if (L.post) posts.push('dino');
    if (this.twists.has('artpost')) posts.push('art');
    posts.forEach((id, k) => {
      const P0 = POSTS[id];
      const look = (q) => Math.atan2(q.x - P0.x, q.z - P0.z);
      this.guards.push({
        x: P0.x, z: P0.z, route: [{ x: P0.x, z: P0.z }], wi: 0, heading: look(P0.watch),
        post: { id, watch: look(P0.watch), away: look(P0.away), phase: ((hp >>> (k * 8)) % 89) / 10 },
        state: 'patrol', target: -1, chaseT: 0, lostT: 0, cool: 0, path: null, pi: 0, repath: 0, alert: 0,
      });
    });
    // Look-back twist: each patrolling guard's first look comes at a different time
    if (this.twists.has('lookback')) {
      const [a, b] = this.twists.has('jumpy') ? LOOKBACK.jumpy : LOOKBACK.every;
      this.guards.forEach((g, i) => { if (!g.post) { g.lookEvery = [a, b]; g.lookSeed = ((hp >>> (i * 5)) & 31) / 31; g.lookIn = a + g.lookSeed * (b - a); } });
    }
    // A heist with a posted guard lends you a Decoy Duck if you did not bring one
    // (it teaches the trick; a duck pulls the guard off its post)
    this.loanDuck = false;
    if (posts.length && !this.gear.duck) { this.gear.duck = 1; this.uses.duck = 1; this.loanDuck = true; }
  }

  // Where a posted guard looks at heist time t: watch, turn, away, turn back.
  postHeading(g, t = this.t) {
    const P1 = g.post;
    let u = (t + P1.phase) % POST_CYCLE, f;
    if (u < POST.watch) f = 0;
    else if ((u -= POST.watch) < POST.turn) f = u / POST.turn;
    else if ((u -= POST.turn) < POST.away) f = 1;
    else f = 1 - (u - POST.away) / POST.turn;
    f = f * f * (3 - 2 * f); // ease in and out
    // always turn the same way round (through the back of the room, so the turn
    // never sweeps across the way in)
    const d = (((P1.away - P1.watch) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    return P1.watch + d * f;
  }
  // Is the kid you play walking close behind this guard (where it can hear, not see)?
  behind(g) {
    const c = this.player;
    if (!c.moving || c.nabbed > 0 || c.small) return false;
    const dx = c.x - g.x, dz = c.z - g.z, d = Math.hypot(dx, dz);
    if (d > LOOKBACK.hear) return false;
    const a = Math.atan2(dx, dz) - g.heading;
    return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > 1.6 && sees(g.x, g.z, c.x, c.z);
  }
  // Is this posted guard looking away right now (or will it be for at least `secs`)?
  postAway(g, t = this.t) {
    const u = (t + g.post.phase) % POST_CYCLE;
    return u >= POST.watch + POST.turn && u < POST.watch + POST.turn + POST.away;
  }

  emit(type, data = {}) { this.events.push({ type, ...data }); }
  takeEvents() { const e = this.events; this.events = []; return e; }
  get player() { return this.chars[this.active]; }
  get carrier() { return this.chars.find((c) => c.carrying) || null; }
  get candidates() { return candidates(this.gems, this.clues, this.found); }

  // ---------------- Per frame ----------------
  update(dt, input = { mx: 0, mz: 0 }) {
    if (this.phase !== 'play') return;
    this.t += dt;
    for (let i = 0; i < this.goldDucks.length; i++) {
      const d = this.goldDucks[i];
      if (!d.got && Math.hypot(d.x - this.player.x, d.z - this.player.z) < GOLD_DUCK_REACH) { d.got = true; this.emit('goldduck', { i }); }
    }
    this.alertT = Math.max(0, this.alertT - dt);
    this.darkT = Math.max(0, this.darkT - dt);
    if (!this.surprise.done && this.t >= this.surprise.at) this.doSurprise();
    if (this.surprise2 && !this.surprise2.done && this.t >= this.surprise2.at) this.doSurprise(this.surprise2);
    const p = this.player;
    // Movement with a little weight: about 0.1 s to reach full speed, a short glide
    // when you let go, and a fast turn-around (pushing against your own motion
    // brakes harder than speeding up). Speed comes from what really happened, so
    // walking into a wall stops the walk instead of running in place.
    const len = Math.hypot(input.mx, input.mz);
    this.dashT = Math.max(0, (this.dashT || 0) - dt);
    this.dashCool = Math.max(0, (this.dashCool || 0) - dt);
    const dashing = this.dashT > 0;
    const sp = (p.small ? MINI_SPEED : SPEED) * (dashing ? DASH.mult : 1);
    const k = len > 0.05 ? Math.min(1, len) : 0;
    const tx = k ? (input.mx / len) * k * sp : 0, tz = k ? (input.mz / len) * k * sp : 0;
    const vx0 = p.vx || 0, vz0 = p.vz || 0;
    const dvx = tx - vx0, dvz = tz - vz0, dv = Math.hypot(dvx, dvz);
    const braking = !k || tx * vx0 + tz * vz0 < 0;
    const rate = (braking ? BRAKE : dashing ? ACCEL * 3 : ACCEL) * dt;
    const f = dv > rate ? rate / dv : 1;
    let vx = vx0 + dvx * f, vz = vz0 + dvz * f;
    if (Math.hypot(vx, vz) > 1e-3) {
      const x0 = p.x, z0 = p.z;
      moveBody(p, vx * dt, vz * dt);
      // keep only the speed that really moved you (a wall eats the rest)
      const ax = (p.x - x0) / dt, az = (p.z - z0) / dt;
      if (Math.abs(ax) < Math.abs(vx) * 0.5) vx = ax;
      if (Math.abs(az) < Math.abs(vz) * 0.5) vz = az;
    } else { vx = 0; vz = 0; }
    p.vx = vx; p.vz = vz;
    const v = Math.hypot(vx, vz);
    p.speed = v;
    if (k) p.heading = Math.atan2(tx, tz);
    else if (v > 0.5) p.heading = Math.atan2(vx, vz);
    p.moving = v > 0.4;
    p.path = null;
    this.updateNabbed(dt);
    if (this.followOn) this.updateFollowers(dt);
    else for (const c of this.chars) if (c !== p) c.moving = false;
    for (const d of this.ducks) d.t -= dt;
    for (const m of this.smokes) m.t -= dt;
    this.ducks = this.ducks.filter((d) => d.t > 0);
    this.smokes = this.smokes.filter((m) => m.t > 0);
    this.pickLoot();
    this.updateGuards(dt);
    if (this.level.sweep && this.cameraOn && this.camSees(this.player)) this.catchKid(this.player, 'camera');
    if (this.carrier && this.chars.every((c) => Math.hypot(c.x - VAN.x, c.z - VAN.z) < VAN_R)) this.end();
  }

  // Dash in the direction you are going (or facing). Returns false while it recharges.
  doSurprise(sp = this.surprise) {
    sp.done = true;
    if (sp.kind === 'dark') this.darkT = SURPRISE.dark;
    else for (const g of this.guards) {
      // shift change: every patrolling guard turns round and walks its route the other way
      if (g.state !== 'patrol' || g.post) continue;
      const n = g.route.length; g.route = g.route.slice().reverse(); g.wi = (n - 1 - g.wi + n) % n;
      g.heading += Math.PI;
    }
    this.emit('surprise', { kind: sp.kind });
  }

  dash() {
    if (this.phase !== 'play' || (this.dashCool || 0) > 0) return false;
    this.dashT = DASH.time; this.dashCool = this.player.gadget === 'lock' ? SKILL.pipDashCool : DASH.cool;
    const p = this.player;
    if (Math.hypot(p.vx || 0, p.vz || 0) < 0.5) { p.vx = Math.sin(p.heading) * 2; p.vz = Math.cos(p.heading) * 2; }
    this.dashes = (this.dashes || 0) + 1;
    this.emit('dash', { who: p.id });
    return true;
  }

  updateFollowers(dt) {
    const lead = this.player;
    let slot = 0;
    for (const c of this.chars) {
      if (c === lead) continue;
      if (c.nabbed > 0) { c.moving = false; continue; }
      slot++;
      // when the leader is at the van, everyone climbs in at the van door
      // (a spot behind the leader can be just outside the getaway zone)
      const atVan = Math.hypot(lead.x - VAN.x, lead.z - VAN.z) < VAN_R;
      const seat = SPAWNS[c.id];
      // wide V: one follower behind-left, one behind-right of the leader, so the
      // crew walks side by side in open rooms; in a doorway or a narrow hall the
      // V spot is inside a wall and they fall back to a line behind the leader
      const vSpot = formationSpot(lead, slot);
      const d = atVan ? Math.hypot(seat.x - c.x, seat.z - c.z) : Math.hypot(lead.x - c.x, lead.z - c.z);
      const dv = vSpot ? Math.hypot(vSpot.x - c.x, vSpot.z - c.z) : Infinity;
      if (atVan ? d < 0.4 : (dv < 0.45 || d < 1.1 || (!vSpot && d < 1.2 + slot * 0.3))) { c.path = null; c.moving = false; continue; }
      c.repath -= dt;
      if (c.repath <= 0 || !c.path || c.atVan !== atVan) {
        c.repath = 0.45; c.atVan = atVan;
        const bx = lead.x - Math.sin(lead.heading) * 1.2 * slot, bz = lead.z - Math.cos(lead.heading) * 1.2 * slot;
        c.path = atVan ? findPath(c.x, c.z, seat.x, seat.z)
          : (vSpot && findPath(c.x, c.z, vSpot.x, vSpot.z)) || (free(bx, bz) && findPath(c.x, c.z, bx, bz)) || findPath(c.x, c.z, lead.x, lead.z);
        c.pi = 0;
      }
      if (!c.path || !c.path.length) { c.path = null; c.moving = false; continue; }
      // followers are careful: they wait rather than step into a guard's light
      const q = c.path[Math.min(c.pi, c.path.length - 1)];
      const qd = Math.hypot(q.x - c.x, q.z - c.z) || 1;
      const ahead = { x: c.x + ((q.x - c.x) / qd) * 1.2, z: c.z + ((q.z - c.z) / qd) * 1.2, moving: true, small: c.small };
      const threat = this.guards.find((g) => (g.state === 'notice' || g.state === 'chase') && g.target === c.id) || this.danger(c, 1.6);
      if (threat) { this.flee(c, threat, dt); c.hiding = true; continue; }
      if (this.guards.some((g) => g.state === 'patrol' && this.spots(g, ahead))) { c.moving = false; c.hiding = true; continue; }
      c.hiding = false;
      // a follower that has fallen more than 3 m behind jogs to catch up
      this.followPath(c, dt, d > 3 ? SPEED * 1.15 : FOLLOW_SPEED);
    }
  }

  followPath(c, dt, speed) {
    if (!c.path) return true;
    let step = speed * dt;
    while (step > 0 && c.pi < c.path.length) {
      const q = c.path[c.pi];
      const dx = q.x - c.x, dz = q.z - c.z, d = Math.hypot(dx, dz);
      if (d <= step) { this.stepTo(c, q.x, q.z); c.pi++; step -= d; continue; }
      this.stepTo(c, c.x + (dx / d) * step, c.z + (dz / d) * step);
      c.heading = Math.atan2(dx, dz);
      step = 0;
    }
    c.moving = c.pi < c.path.length;
    if (!c.moving) { c.path = null; return true; }
    return false;
  }
  stepTo(c, x, z) {
    if (free(x, z, R - 0.1) || !free(c.x, c.z, R - 0.1)) { c.x = x; c.z = z; } else moveBody(c, x - c.x, z - c.z);
  }

  // A patrolling guard that will see this kid within `secs` (guessing it keeps walking its route).
  danger(c, secs) {
    const probe = { x: c.x, z: c.z, moving: true, small: c.small };
    for (const g of this.guards) {
      if (g.state !== 'patrol') continue;
      const w = g.route[g.wi];
      const wx = w.x - g.x, wz = w.z - g.z, wd = Math.hypot(wx, wz) || 1;
      for (let t = 0; t <= secs; t += 0.4) {
        const k = Math.min(wd, this.patrolSpeed() * t);
        const ghost = { x: g.x + (wx / wd) * k, z: g.z + (wz / wd) * k, heading: g.post ? this.postHeading(g, this.t + t) : wd > 0.2 ? Math.atan2(wx, wz) : g.heading };
        if (this.spots(ghost, probe)) return g;
      }
    }
    return null;
  }
  // Step away from a guard, sliding along walls.
  flee(c, g, dt) {
    const dx = c.x - g.x, dz = c.z - g.z, d = Math.hypot(dx, dz) || 1;
    const sp = FOLLOW_SPEED * dt;
    const bx = c.x, bz = c.z;
    moveBody(c, (dx / d) * sp, (dz / d) * sp);
    c.moving = Math.hypot(c.x - bx, c.z - bz) > 1e-4;
    if (c.moving) c.heading = Math.atan2(c.x - bx, c.z - bz);
    c.path = null;
  }

  // The sweeping gem camera (heists 3-5): where it points, and who it sees.
  camAngle() { return Math.PI + Math.sin(this.t * 0.7) * 0.3; }
  camSees(c) {
    if (roomIndexAt(c.x, c.z) !== this.camRoom) return false;
    const dx = c.x - this.cam.x, dz = c.z - this.cam.z, d = Math.hypot(dx, dz);
    if (d > CAM_RANGE) return false;
    const a = Math.atan2(dx, dz) - this.camAngle();
    return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.36;
  }

  // How far a guard's light reaches right now.
  sight() { return (this.easy ? 5.2 : 7.5) + (this.alertT > 0 ? 1.6 : 0) + (this.gemAlarm ? GEM_ALARM.sight : 0) - (this.darkT > 0 ? SURPRISE.darkCut : 0) - socksCut(this.gear.socks || 0) + this.boost * 0.35; }
  patrolSpeed() { return (this.easy ? 2.2 : 2.6) * (this.alertT > 0 ? 1.15 : 1) * (this.gemAlarm ? GEM_ALARM.speed : 1) * (this.level.fastGuards ? 1.12 : 1) * (1 + this.boost * 0.03); }

  // How much longer (or shorter) a stare lasts at this distance: 0.65x close up, 1.5x at the edge.
  stareAt(d) {
    const k = Math.max(0, Math.min(1, (d - STARE.near) / Math.max(0.5, this.sight() - STARE.near)));
    return STARE.close + (STARE.far - STARE.close) * k;
  }
  // The stare before a chase, for this kid, before distance counts.
  stareBase(c) {
    const mercy = this.easy ? 1 + MERCY.step * Math.max(0, Math.min(MERCY.max, this.stats.caught - 1)) : 1;
    return (this.easy ? NOTICE.easy : this.expert ? NOTICE.expert : NOTICE.normal) * (c.gadget === 'hack' ? SKILL.byteStare : 1) * mercy;
  }

  // Can this guard see this kid right now?
  spots(g, c) {
    if (this.phase !== 'play' || this.testCalm) return false; // testCalm: only the browser test's whole-heist walk sets it
    // (only the kid you play can be seen: see below)
    // Only the kid you play can be seen: the other two copy your sneaking, so every
    // catch comes from your own choices (players found follower catches unfair)
    if (c !== this.player || c.nabbed > 0) return false;
    const range = this.sight() - (c.small ? 0.8 : 0);
    const dx = c.x - g.x, dz = c.z - g.z, d = Math.hypot(dx, dz);
    if (d > range) return false;
    const ang = Math.atan2(dx, dz) - g.heading;
    const diff = Math.abs(Math.atan2(Math.sin(ang), Math.cos(ang)));
    return (diff < 0.75 || d < 1.4) && sees(g.x, g.z, c.x, c.z) && !this.smoked(g, c);
  }

  // Is the kid inside a smoke cloud, or is a cloud between the guard and the kid?
  smoked(g, c) {
    for (const m of this.smokes) {
      if (Math.hypot(c.x - m.x, c.z - m.z) < m.r) return true;
      const vx = c.x - g.x, vz = c.z - g.z, l2 = vx * vx + vz * vz || 1;
      const t = Math.max(0, Math.min(1, ((m.x - g.x) * vx + (m.z - g.z) * vz) / l2));
      if (Math.hypot(m.x - (g.x + vx * t), m.z - (g.z + vz * t)) < m.r * 0.85) return true;
    }
    return false;
  }

  // Bonus loot: any kid who walks over a piece picks it up and carries it.
  pickLoot() {
    for (const l of this.loot) {
      if (l.gone) continue;
      for (const c of this.chars) {
        if (Math.hypot(c.x - l.x, c.z - l.z) < 0.85) {
          l.gone = true; l.by = c.id;
          this.emit('loot', { who: c.id, value: l.value, kind: l.kind, i: l.i });
          break;
        }
      }
    }
  }
  bag(c) { return this.loot.reduce((s, l) => s + (l.gone && l.by === c.id ? l.value : 0), 0); }

  // Use a gadget (G or H). Returns true if it was used.
  useGadget(id) {
    if (this.phase !== 'play' || !(this.uses[id] > 0)) return false;
    const p = this.player;
    if (id === 'duck') {
      // the duck flies forward until it would hit a wall
      let x = p.x, z = p.z;
      const sx = Math.sin(p.heading), sz = Math.cos(p.heading);
      for (let d = 0.25; d <= DUCK.range; d += 0.25) {
        const nx = p.x + sx * d, nz = p.z + sz * d;
        if (!free(nx, nz, 0.2)) break;
        x = nx; z = nz;
      }
      this.ducks.push({ x, z, t: DUCK.time });
      let lured = 0;
      for (const g of this.guards) {
        if (g.state === 'chase' || Math.hypot(g.x - x, g.z - z) > DUCK.hear) continue;
        g.state = 'investigate'; g.duck = this.ducks[this.ducks.length - 1]; g.path = null; g.repath = 0; g.arrived = false;
        lured++;
      }
      this.emit('gadget', { id, x, z, lured });
    } else if (id === 'smoke') {
      this.smokes.push({ x: p.x, z: p.z, r: SMOKE.r, t: SMOKE.time });
      this.emit('gadget', { id, x: p.x, z: p.z });
    } else return false;
    this.uses[id]--;
    this.gadgetsUsed.add(id);
    return true;
  }

  updateGuards(dt) {
    for (const g of this.guards) {
      g.cool = Math.max(0, g.cool - dt);
      g.alert = Math.max(0, g.alert - dt);
      if (g.state !== 'patrol' && g.lookT !== undefined) { g.lookT = undefined; g.lookIn = Math.max(g.lookIn, 3); }
      if ((g.state === 'patrol' || g.state === 'investigate' || g.state === 'search') && g.cool <= 0) {
        let best = -1, bd = 99;
        for (const c of this.chars) {
          if (!this.spots(g, c)) continue;
          const d = Math.hypot(c.x - g.x, c.z - g.z);
          if (d < bd) { bd = d; best = c.id; }
        }
        if (best >= 0) { g.duck = null; g.state = 'notice'; g.target = best; g.noticeBase = this.stareBase(this.chars[best]); g.stare = 0; g.noticeT = g.noticeBase * this.stareAt(bd); g.path = null; this.emit('notice', { who: best }); }
      }
      if (g.state === 'notice') {
        const c = this.chars[g.target];
        g.heading = Math.atan2(c.x - g.x, c.z - g.z); // it turns to stare
        // `stare` fills from 0 to 1, faster the closer you are (the light turns red as it fills)
        const base = g.noticeBase || g.noticeT || 0.6, len = base * (this.spots(g, c) ? this.stareAt(Math.hypot(c.x - g.x, c.z - g.z)) : 1);
        if (g.noticeBase) { g.stare += dt / len; g.noticeT = (1 - g.stare) * len; } else g.noticeT -= dt;
        if (c.nabbed > 0) { g.state = 'return'; g.path = null; }
        else if (g.noticeT <= 0) {
          if (this.spots(g, c)) { g.state = 'chase'; g.chaseT = 0; g.lostT = 0; g.alert = 1.2; g.seenX = undefined; g.wasHid = false; this.emit('spotted', { who: c.id }); }
          else { g.state = 'return'; g.path = null; g.cool = 1; this.emit('phew', { who: c.id }); }
        }
      }
      const fast = this.alertT > 0 ? 1.15 : 1;
      if (g.state === 'chase' && this.chars[g.target].nabbed > 0) { g.state = 'return'; g.path = null; g.cool = 2; }
      if (g.state === 'chase') {
        const c = this.chars[g.target];
        const d = Math.hypot(c.x - g.x, c.z - g.z);
        g.chaseT += dt;
        const hid = this.smoked(g, c);
        g.lostT = this.spots(g, c) || (d < 6 && sees(g.x, g.z, c.x, c.z) && !hid) ? 0 : g.lostT + dt; // smoke hides you even mid-chase
        // in smoke the guard no longer knows where you are: it heads for the last place it saw you
        if (!hid || g.seenX === undefined) { g.seenX = c.x; g.seenZ = c.z; }
        if (g.lostT === 0) { g.lastX = c.x; g.lastZ = c.z; }
        if (g.lostT > 1.2 || g.chaseT > 5.5) {
          // Easy guards just give up; the others go and look where they last saw you
          g.state = !this.easy && !g.post && g.lastX !== undefined ? 'search' : 'return'; g.searchT = 0; g.searchAt = undefined;
          g.path = null; g.cool = 2; // it gives up for a moment, so getting away really counts
          // A chase you get away from is a moment worth paying for (capped, so it can't be farmed).
          const pay = this.shook < SHOOK_MAX ? SHOOK_COINS : 0;
          this.shook++;
          this.emit('shook', { who: c.id, coins: pay });
        }
        else {
          g.repath -= dt;
          if (hid && !g.wasHid) g.path = null;
          g.wasHid = hid;
          if (g.repath <= 0 || !g.path) { g.repath = 0.4; g.path = hid ? findPath(g.x, g.z, g.seenX, g.seenZ) : findPath(g.x, g.z, c.x, c.z); g.pi = 0; }
          // a guard inside the cloud coughs and gropes about at half speed
          const cough = this.smokes.some((m) => Math.hypot(g.x - m.x, g.z - m.z) < m.r) ? 0.5 : 1;
          this.followPath(g, dt, (this.easy ? 4.25 : 5.2) * fast * cough); // slower than a kid (6.6), so you can get away
          if (d < 0.85 && !hid) { this.catchKid(c, 'guard'); g.state = 'return'; g.path = null; g.cool = 3; }
        }
      }
      if (g.state === 'investigate') {
        const dk = g.duck;
        if (!dk || dk.t <= 0) { g.state = 'return'; g.path = null; g.duck = null; }
        else {
          const dd = Math.hypot(dk.x - g.x, dk.z - g.z);
          if (dd > 1.5 && !g.arrived) {
            if (!g.path) { g.path = findPath(g.x, g.z, dk.x, dk.z); g.pi = 0; }
            if (!g.path) { g.state = 'return'; g.duck = null; }
            else if (this.followPath(g, dt, this.patrolSpeed() * 1.3)) { g.path = null; g.arrived = true; }
          } else {
            // stare at the duck (its light points at the duck, away from your path)
            const target = Math.atan2(dk.x - g.x, dk.z - g.z);
            const da = Math.atan2(Math.sin(target - g.heading), Math.cos(target - g.heading));
            g.heading += da * Math.min(1, dt * 6);
          }
        }
      }
      if (g.state === 'search') {
        g.searchT += dt;
        if (g.searchAt === undefined) {
          if (!g.path) { g.path = findPath(g.x, g.z, g.lastX, g.lastZ); g.pi = 0; }
          if (!g.path || this.followPath(g, dt, this.patrolSpeed() * 1.2)) { g.searchAt = g.searchT; g.searchH = g.heading; g.path = null; }
        } else {
          // look left, then right
          const u = (g.searchT - g.searchAt) / SEARCH.look;
          g.heading = g.searchH + Math.sin(Math.min(1, u) * Math.PI * 2) * 1.1;
          if (u >= 1) g.state = 'return';
        }
        if (g.searchT > SEARCH.max) g.state = 'return';
        if (g.state === 'return') { g.path = null; this.emit('gaveup', { g: this.guards.indexOf(g) }); }
      }
      if (g.state === 'return') {
        if (!g.path) {
          const w = g.route[g.wi];
          g.path = findPath(g.x, g.z, w.x, w.z); g.pi = 0;
          if (!g.path) { g.x = w.x; g.z = w.z; g.state = 'patrol'; }
        }
        if (g.path && this.followPath(g, dt, 2.6)) g.state = 'patrol';
      }
      if (g.state === 'patrol' && g.post) {
        const w = g.route[0];
        if (Math.hypot(w.x - g.x, w.z - g.z) > 0.15) { g.state = 'return'; g.path = null; }
        else g.heading = this.postHeading(g);
      } else if (g.state === 'patrol') {
        // Look-back twist: the guard slows (the warning), looks behind it for a
        // moment while still walking its route, then looks ahead again
        if (g.lookEvery && g.lookT === undefined && (g.lookIn -= dt * (this.behind(g) ? LOOKBACK.heard : 1)) <= 0) {
          g.lookT = 0; g.walkH = g.heading; this.emit('lookback', { g: this.guards.indexOf(g) });
        }
        const looking = g.lookT !== undefined;
        let base = looking ? g.walkH : g.heading;
        const w = g.route[g.wi];
        const wx = w.x - g.x, wz = w.z - g.z, wd = Math.hypot(wx, wz);
        const s = this.patrolSpeed() * dt * (!looking ? 1 : g.lookT < LOOKBACK.pause ? 0.35 : 0.6);
        if (wd <= s) { g.x = w.x; g.z = w.z; g.wi = (g.wi + 1) % g.route.length; }
        else {
          g.x += (wx / wd) * s; g.z += (wz / wd) * s;
          const target = Math.atan2(wx, wz);
          const da = Math.atan2(Math.sin(target - base), Math.cos(target - base));
          base += da * Math.min(1, dt * 5);
        }
        if (looking) {
          g.lookT += dt;
          const L2 = LOOKBACK, u = g.lookT - L2.pause;
          const f = u <= 0 ? 0 : u < L2.turn ? u / L2.turn : u < L2.turn + L2.hold ? 1 : u < L2.turn * 2 + L2.hold ? 1 - (u - L2.turn - L2.hold) / L2.turn : 0;
          g.walkH = base; g.heading = base + Math.PI * f;
          if (g.lookT >= LOOKBACK_LEN) {
            g.lookT = undefined; g.heading = base;
            g.lookN = (g.lookN || 0) + 1; g.lookIn = g.lookEvery[0] + ((g.lookN * 0.618 + g.lookSeed) % 1) * (g.lookEvery[1] - g.lookEvery[0]);
          }
        } else g.heading = base;
      }
    }
  }

  // A caught kid is sent back to the van. A carried gem goes back on its stand.
  catchKid(c, by) {
    // a guard nets you where you stand, so a crewmate can come and set you free;
    // if the whole crew would be stuck, or a camera saw you, it is straight back to the van
    const free3 = this.chars.filter((k) => k !== c && !(k.nabbed > 0));
    const again = c.rescuedAt !== undefined && this.t - c.rescuedAt < NAB.again;
    const nab = by === 'guard' && free3.length > 0 && !again;
    if (nab) {
      c.nabbed = NAB.time; c.freeT = 0; c.path = null; c.moving = false; c.vx = c.vz = 0;
    } else this.sendHome(c);
    this.stats.caught++;
    const dropped = c.carrying;
    c.carrying = false;
    if (dropped) this.gems[this.realGem].gone = false;
    let lost = 0;
    for (const l of this.loot) if (l.gone && l.by === c.id) { l.gone = false; l.by = -1; lost += l.value; }
    this.emit('caught', { who: c.id, by, dropped, lost, nabbed: nab, again, you: c === this.player });
    // caught while you were playing them: you take over the nearest free crewmate
    if (nab && c === this.player) {
      const next = free3.sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0];
      this.active = next.id; this.stats.swaps++;
      this.emit('swap', { who: next.id, forced: true });
    }
  }
  sendHome(c) {
    const s = SPAWNS[c.id];
    c.x = s.x; c.z = s.z; c.path = null; c.moving = false; c.heading = Math.PI; c.nabbed = 0; c.freeT = 0; c.vx = c.vz = 0;
  }
  // Netted kids: a free crewmate who reaches them sets them free; otherwise the net
  // timer runs out and they are sent back to the van.
  updateNabbed(dt) {
    for (const c of this.chars) {
      if (!(c.nabbed > 0)) continue;
      const me = this.player;
      if (me !== c && Math.hypot(me.x - c.x, me.z - c.z) < NAB.reach) {
        c.freeT = (c.freeT || 0) + dt;
        if (c.freeT >= NAB.hold) { c.nabbed = 0; c.freeT = 0; c.rescuedAt = this.t; this.rescues = (this.rescues || 0) + 1; this.emit('rescued', { who: c.id, by: me.id }); continue; }
      } else c.freeT = 0;
      c.nabbed -= dt;
      if (c.nabbed <= 0) { this.sendHome(c); this.emit('sent', { who: c.id }); }
    }
  }

  // ---------------- Crew controls ----------------
  switchTo(i) {
    if (this.phase !== 'play' || i === this.active || i < 0 || i > 2) return false;
    if (this.chars[i].nabbed > 0) { this.emit('netted', { who: i }); return false; }
    this.chars[this.active].moving = false;
    this.active = i;
    this.stats.swaps++;
    this.emit('swap', { who: i });
    return true;
  }
  // "Step in": the kid who has the right gadget swaps places with you and
  // you control them, if they are close by (following you). Returns true if
  // it worked. The two spots swapped are both places a kid already stands.
  handOff(i, reach = 6) {
    if (this.phase !== 'play' || i === this.active || !this.chars[i] || this.chars[i].nabbed > 0) return false;
    const p = this.player, k = this.chars[i];
    if (Math.hypot(k.x - p.x, k.z - p.z) > reach) return false;
    const px = p.x, pz = p.z, ph = p.heading;
    p.x = k.x; p.z = k.z;
    k.x = px; k.z = pz; k.heading = ph;
    k.path = null; p.path = null;
    if (!this.switchTo(i)) return false;
    this.emit('stepin', { who: i });
    return true;
  }
  cycle(d = 1) { return this.switchTo((this.active + d + 3) % 3); }
  toggleFollow() {
    this.followOn = !this.followOn;
    for (const c of this.chars) { c.path = null; c.repath = 0; }
    this.emit('follow', { on: this.followOn });
    return this.followOn;
  }

  // What the kid you control can do here. `ok: false` means "someone else can".
  nearby() {
    if (this.phase !== 'play') return null;
    const p = this.player;
    const d = (o) => Math.hypot(o.x - p.x, o.z - p.z);
    // Nearest locked door: two door spots can be only 1.1 m apart.
    let door = null;
    for (const dr of DOORS) {
      if (this.doors[dr.id] || (dr.id === 'vault' && this.vaultPicked)) continue;
      if (d(dr.spot) < 1.9 && (!door || d(dr.spot) < d(door.spot))) door = dr;
    }
    if (door) return { kind: 'lock', door, ok: p.gadget === 'lock' };
    if (this.vaultPicked && !this.doors.vault && d(KEYPAD) < 1.5) return { kind: 'keypad', ok: p.gadget === 'hack' };
    if (this.lasersOn || this.cameraOn) if (d(TERMINAL) < 1.7) return { kind: 'hack', ok: p.gadget === 'hack' };
    for (const v of VENTS) if (d(v) < 1.3) return { kind: 'vent', vent: v, ok: p.gadget === 'vent' };
    for (let i = 0; i < this.clueSpots.length; i++) if (!this.found[i] && d(this.clueSpots[i]) < 1.7) return { kind: 'clue', i, ok: true };
    for (const sp of this.suspects) if (d(sp) < 1.8) return { kind: 'talk', who: sp.i, ok: true, again: this.talked[sp.i] };
    if (!this.carrier) {
      let best = null;
      for (const g of this.gems) if (!g.gone && d(g) < 1.25 && (!best || d(g) < d(best))) best = g;
      if (best) return { kind: 'gem', gem: best, ok: true, camera: this.cameraOn };
    }
    return null;
  }

  unlock(id) {
    const p = this.player;
    if (p.gadget !== 'lock' || this.doors[id] === undefined || this.doors[id]) return false;
    this.gadgetsUsed.add('lock');
    if (id === 'vault' && this.level.vaultHack) {
      if (this.vaultPicked) return false;
      this.vaultPicked = true;
      this.emit('picked', { id });
      return true;
    }
    this.doors[id] = true;
    setDoor(id, true);
    this.emit('unlocked', { id });
    return true;
  }
  // Double lock: Byte hacks the Vault keypad after Pip picks the lock.
  keypad() {
    if (this.player.gadget !== 'hack' || !this.vaultPicked || this.doors.vault) return false;
    this.doors.vault = true;
    setDoor('vault', true);
    this.gadgetsUsed.add('hack');
    this.emit('unlocked', { id: 'vault' });
    return true;
  }
  hack() {
    if (this.player.gadget !== 'hack' || (!this.lasersOn && !this.cameraOn)) return false;
    this.lasersOn = false; this.cameraOn = false;
    setLasers(false);
    this.gadgetsUsed.add('hack');
    this.pagesFound[0] = true;
    this.emit('hacked', { page: this.case.pages[0] });
    return true;
  }
  crawl(ventId) {
    const p = this.player;
    const v = VENTS.find((x) => x.id === ventId);
    if (p.gadget !== 'vent' || !v) return false;
    const to = VENTS.find((x) => x.id === v.to);
    p.x = to.x; p.z = to.z; p.path = null;
    this.gadgetsUsed.add('vent');
    this.vents++;
    this.emit('vent', { from: v.id, to: to.id });
    return true;
  }
  readClue(i) {
    if (this.found[i] === undefined || this.found[i]) return false;
    this.found[i] = true;
    // the other camera log pages are tucked in with the clue notes
    const page = this.case.pages[i + 1];
    if (page) this.pagesFound[i + 1] = true;
    this.emit('clue', { i, text: this.clues[i].text, page });
    return true;
  }
  talk(i) {
    if (!this.suspects[i]) return false;
    const first = !this.talked[i];
    this.talked[i] = true;
    this.emit('talk', { who: i, text: this.case.claims[i].text, first });
    return true;
  }
  // After the getaway: name the gem swapper (no penalty for a wrong guess).
  accuse(i) {
    if (this.phase !== 'over' || this.accused >= 0 || !this.suspects[i]) return null;
    this.accused = i;
    const solved = i === this.case.culprit;
    this.result.solved = solved;
    this.emit('accused', { who: i, solved });
    return solved;
  }
  // Grab a gem. Returns 'camera' (spotted and sent back), 'fake' or 'real'.
  grab(i) {
    const g = this.gems[i], p = this.player;
    if (!g || g.gone || this.carrier || this.phase !== 'play') return null;
    if (this.cameraOn) { this.catchKid(p, 'camera'); return 'camera'; }
    if (i !== this.realGem) {
      g.gone = true;
      this.stats.wrongGrabs++;
      this.alertT = ALERT_TIME;
      for (const gd of this.guards) gd.alert = 1.5;
      this.emit('fake', { i });
      return 'fake';
    }
    p.carrying = true;
    g.gone = true;
    this.gemAlarm = true;
    this.emit('real', { i });
    return 'real';
  }

  shookCoins() { return Math.min(this.shook, SHOOK_MAX) * SHOOK_COINS; }

  end() {
    this.phase = 'over';
    const stars = 1 + (this.stats.caught === 0 ? 1 : 0) + (this.stats.wrongGrabs === 0 ? 1 : 0);
    this.result = {
      crewWins: true, kind: 'escaped', time: this.t, stars, caught: this.stats.caught, wrongGrabs: this.stats.wrongGrabs,
      loot: this.chars.reduce((s, c) => s + this.bag(c), 0), lootFound: this.loot.filter((l) => l.gone).length,
      coins: this.chars.reduce((s, c) => s + this.bag(c), 0) + stars * 10 + this.shookCoins() + (this.expert ? EXPERT.coins : 0), // loot + 10 a star + chases shaken off
      shook: this.shook,
      gadgets: this.gadgetsUsed.size, level: this.level.n, daily: this.daily, ranked: this.ranked, tricky: !this.easy, expert: this.expert, vents: this.vents, solved: false,
    };
    this.emit('over', this.result);
  }
}
